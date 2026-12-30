# python -I alati/commons_dodaj.py <spisak.json> <fajlovi.json>: dodaje spomenike sa geotagovanih fotografija na Commons-u
# spisak: [{fajl, naziv, vrsta, drzava, [id], [nazivEn], [mesto], [stanje], [odrednica]}] ili [{fajl, postojeci}] za fotografiju postojecem spomeniku
# bez id-a pravi ga od naslova i naziva; naslov dela grada je „Grad (deo)“
# zahtevi: imageinfo zbirno po 50, pa po jedna umanjena slika sa pauzom od 3 s
import json, math, os, re, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path
from tempfile import TemporaryDirectory
sys.stdout.reconfigure(encoding='utf-8')
SPISAK, FAJLOVI = sys.argv[1:]
A = os.path.dirname(os.path.abspath(__file__))  # naselja_osm.json i zapis.py su pored alata
sys.path.insert(0, A)
from id_spomenika import latinica, novi_id
from zapis import sacuvaj_bazu, ucitaj_bazu, zakljucani_podaci, zauzeti_idjevi
UA = {'User-Agent': 'spomenici-wiki/1.0 (https://mudroljub.github.io/spomeniks)'}

spisak = json.load(open(SPISAK, encoding='utf8'))
fajlovi = json.load(open(FAJLOVI, encoding='utf8'))
naselja = [(e['lat'], e['lon'], e['tags'].get('name:sr-Latn') or latinica(e['tags']['name']), e['tags']['place']) for e in json.load(open(A + '/naselja_osm.json', encoding='utf8'))['elements']
           if e.get('tags', {}).get('name') and e['tags'].get('place') in ('city', 'town', 'village', 'suburb', 'hamlet', 'neighbourhood', 'quarter')]
gradovi = [n for n in naselja if n[3] in ('city', 'town')]
dist = lambda a, b, c, e: math.hypot((a - c) * 111000, (b - e) * 111000 * math.cos(math.radians(a)))

def naslov(a, b):
    n = min(naselja, key=lambda n: dist(a, b, n[0], n[1]))
    if n[3] not in ('suburb', 'neighbourhood', 'quarter'):
        return n[2]
    g = min(gradovi, key=lambda g: dist(a, b, g[0], g[1]))
    return f'{g[2]} ({n[2]})' if dist(a, b, g[0], g[1]) < 15000 else n[2]

def strana(fajl):
    return 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(fajl.replace(' ', '_'), safe=':/')

polja_slike = ('slika', 'slikaPotpis', 'slikaIzvor')
postojeci = {s['postojeci'] for s in spisak if s.get('postojeci')}
ocekivane_slike = {s['id']: tuple(s.get(p) for p in polja_slike) for s in ucitaj_bazu() if s['id'] in postojeci}
if nedostaju := postojeci - ocekivane_slike.keys():
    raise ValueError(f'Zapisi nisu na mapi: {", ".join(sorted(nedostaju))}')

info = {}
naslovi = [s['fajl'] for s in spisak]
for k in range(0, len(naslovi), 50):
    time.sleep(3)
    data = urllib.parse.urlencode({'action': 'query', 'titles': '|'.join(naslovi[k:k + 50]), 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|user', 'iiurlwidth': 640, 'format': 'json', 'formatversion': 2}).encode()
    for p in json.loads(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php', data=data, headers=UA), timeout=90).read())['query']['pages']:
        ii = p['imageinfo'][0]; m = ii['extmetadata']
        autor = re.sub(r'<[^>]+>', '', m.get('Artist', {}).get('value', '')).strip() or ii['user']
        info[p['title']] = (ii['thumburl'], f"{autor[:60]}, {m.get('LicenseShortName', {}).get('value', '')}")

slike = Path('slike/spomenici')
with TemporaryDirectory(dir=slike.parent) as privremeni:
    pripremljeni = []
    for br, s in enumerate(spisak):
        url, potpis = info[s['fajl']]
        slika = Path(privremeni) / f'{br}.webp'
        time.sleep(3)
        sirovo = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()
        subprocess.run(['magick', '-', '-resize', '400x', '-quality', '75', str(slika)], input=sirovo, check=True)
        podaci = {'slikaPotpis': potpis, 'slikaIzvor': strana(s['fajl'])}
        if not s.get('postojeci'):
            a, b = fajlovi[s['fajl']]['k']
            podaci.update(koordinate={'lat': round(a, 7), 'lng': round(b, 7)},
                          mesto=s.get('mesto') or naslov(a, b), izvor=podaci['slikaIzvor'],
                          naziv=s['naziv'], vrsta=s['vrsta'], drzava=s['drzava'])
            podaci.update({k: s[k] for k in ('nazivEn', 'stanje') if s.get(k)})
        pripremljeni.append((s, podaci, slika))

    with zakljucani_podaci():
        d = ucitaj_bazu()
        po_id = {s['id']: s for s in d}
        zauzeti = zauzeti_idjevi(d)
        for sid, ocekivana in ocekivane_slike.items():
            if sid not in po_id or tuple(po_id[sid].get(p) for p in polja_slike) != ocekivana:
                raise ValueError(f'Zapis ili slika su promenjeni tokom preuzimanja: {sid}')
        for s, _, _ in pripremljeni:
            if not s.get('postojeci') and (sid := s.get('id')):
                if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', sid) or sid in zauzeti:
                    raise ValueError(f'ID je neispravan ili zauzet: {sid}')
                zauzeti.add(sid)

        prenosi = []
        for s, podaci, slika in pripremljeni:
            sid = s.get('postojeci') or s.get('id')
            if not sid:
                sid = novi_id(podaci['mesto'], podaci['naziv'], zauzeti, s.get('odrednica') or '')
                zauzeti.add(sid)
            cilj = slike / f'{sid}.webp'
            podaci['slika'] = cilj.as_posix()
            if s.get('postojeci'):
                po_id[sid].update(podaci)
            else:
                if cilj.exists():
                    raise FileExistsError(cilj)
                d.append({'id': sid, **podaci})
            prenosi.append((slika, cilj))

        for slika, cilj in prenosi:
            slika.replace(cilj)
        sacuvaj_bazu(d)
    for _, cilj in prenosi:
        print(cilj.as_posix(), flush=True)
