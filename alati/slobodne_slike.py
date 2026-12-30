"""Slike sa slobodnom licencom (Commons, Flickr) za spomenike koji nemaju slobodnu sliku. Postupak i mapa izvora: skil spomenici-slike.

python -I alati/slobodne_slike.py skupi <skup.json> "Busts in Serbia" [...] [--dubina 1]   # Commons kategorije: opisi, autori, licence i GPS svih fajlova
python -I alati/slobodne_slike.py skupi <skup.json> --trazi "intitle:panoramio intitle:spomenik"   # Commons pretraga
python -I alati/slobodne_slike.py skupi <skup.json> --naslov "Spomenik palim" "Споменик"       # svi Commons fajlovi čiji naziv tako počinje; radi i kad je pretraga „too busy“
node alati/flickr.mjs <skup.json> trazi|grupa|autor|foto ...                                     # Flickr pretraga, grupa ili pojedinačne fotografije
python -I alati/slobodne_slike.py skupi <skup.json> --fajl "Naziv.jpg" @spisak.txt               # tačni nazivi, npr. iz članaka na Vikipediji; 50 u jednom zahtevu
python -I alati/slobodne_slike.py upari <skup.json> [--vrsta bista] [--slabi]              # spomenici bez slike ili sa neslobodnom slikom i fajlovi koji im odgovaraju
python -I alati/slobodne_slike.py novi <skup.json>                                         # fajlovi koji ne liče ni na jedan naš zapis
python -I alati/slobodne_slike.py pregled <skup.json> <folder> <fajl ili spisak.txt> [...] # umanjene slike i montaža pregled.png
python -I alati/slobodne_slike.py upisi <skup.json> <posao.json>                           # posao: {odluka, slike: {id: {fajl, dokaz, [zameni], [isecak], [preuzeto: slika iz foldera za pregled]}}, [tacke: {id: [lat, lng]}]}

Skup se dopunjuje i nastavlja posle prekida: završene kategorije i upiti se ne ponavljaju. „fajl“ je ključ iz skupa („File:…“ ili „Flickr:…“).
"""
import argparse, collections, datetime, html, json, os, re, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pretraga import norm, udaljenost
from zapis import poredaj, sacuvaj_arhivu, sacuvaj_bazu, sacuvaj_bez_lokacije, slobodna_slika, ucitaj_arhivu, ucitaj_bazu, ucitaj_bez_lokacije, upisi_json, zakljucani_podaci

ADRESA = 'https://commons.wikimedia.org/w/api.php'
ZAGLAVLJE = {'User-Agent': 'monument-photo-lookup/1.0'}
PAUZA, PAUZA_PRETRAGE, PAUZA_SLIKE = 6, 10, 3  # pretraga na 3 s vraća 429 posle osam upita
OSOBINE = {'prop': 'imageinfo|coordinates', 'coprimary': 'all', 'colimit': '500', 'iiprop': 'url|user|extmetadata', 'iiurlwidth': '500',
           'iiextmetadatafilter': 'Artist|LicenseShortName|ImageDescription|DateTimeOriginal'}
ODLUKE = 'data/provere/odluke.json'
OPSTE = re.compile('spom|monum|memor|bist|bust|doprs|popr|statu|narod|heroj|hero|pali|borc|bora|zrtv|fas|nob|nor|kuc|grob|ces|park|drug|svet|rat|partiz|jpg|jpeg|png|wiki|file|the|and|from')

PRIDEV = re.compile('(donj|gornj|srednj|velik|mal|nov|star|svet)[a-z]{0,3}$')  # „Donja Trnava“ i „Donja Rečica“ nisu isto mesto

def reci(tekst):
    return re.findall('[a-z0-9]+', norm(tekst))


def koren(rec):
    return rec[:max(4, len(rec) - 2)]  # „Kovačevića“ i „Kovačević“ imaju isti koren


def licna(tekst):
    return [koren(r) for r in reci(tekst) if len(r) > 3 and not OPSTE.match(r)]


def zahtev(parametri, pauza):
    podaci = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'formatversion': '2', **parametri}).encode()
    time.sleep(pauza)
    try:
        with urllib.request.urlopen(urllib.request.Request(ADRESA, podaci, ZAGLAVLJE), timeout=60) as odgovor:
            o = json.load(odgovor)
    except urllib.error.HTTPError as g:  # prvo odbijanje je kraj, i kad Retry-After dozvoljava ponavljanje
        sys.exit(f'HTTP {g.code}: sačuvano do sada; javi korisniku, nastavlja se samo na njegov nalog.')
    if o.get('error', {}).get('code') == 'urlparamnormal' and 'iiurlwidth' in parametri:  # jedan fajl bez umanjene slike obara celu grupu
        return zahtev({k: v for k, v in parametri.items() if k != 'iiurlwidth'}, pauza)
    if 'error' in o:
        sys.exit(f"Commons: {o['error'].get('code')} {o['error'].get('info')}")
    return o


def cist(ii, polje):
    tekst = re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', str(ii.get('extmetadata', {}).get(polje, {}).get('value', ''))))).strip()
    return re.sub(r'\bUnknown author( Unknown author)?\b', 'Nepoznat autor', tekst)  # šablon Commons-a ga ispisuje dvaput


def ucitaj_skup(putanja):
    return json.load(open(putanja, encoding='utf-8')) if os.path.exists(putanja) else {'gotovo': [], 'fajlovi': {}}


def sacuvaj_skup(putanja, skup):
    with open(putanja + '.tmp', 'w', encoding='utf-8') as f:
        json.dump(skup, f, ensure_ascii=False, indent=1)
    os.replace(putanja + '.tmp', putanja)


def grupe_fajlova(fajlovi, skup):
    """Poznati nazivi kojih još nema u skupu, po 50 u jednom zahtevu; `@spisak.txt` ima po jedan naziv u redu."""
    nazivi = [n.strip() for x in fajlovi for n in (open(x[1:], encoding='utf-8').read().splitlines() if x.startswith('@') else [x])]
    novi = [n for n in dict.fromkeys('File:' + n.removeprefix('File:') for n in nazivi if n) if n not in skup['fajlovi']]
    return [novi[i:i + 50] for i in range(0, len(novi), 50)]


def skupi(a):
    skup = ucitaj_skup(a.skup)
    red = collections.deque([('kat', k.removeprefix('Category:'), a.dubina) for k in a.kategorije] + [('upit', u, 0) for u in a.trazi] + [('naslov', n, 0) for n in a.naslov]
                            + [('fajlovi', '|'.join(grupa), 0) for grupa in grupe_fajlova(a.fajl, skup)])
    vidjeno = set()
    while red:
        vrsta, ime, dubina = red.popleft()
        if (vrsta, ime) in vidjeno:
            continue
        vidjeno.add((vrsta, ime))
        if dubina:
            nastavak = {}
            while nastavak is not None:
                o = zahtev({'list': 'categorymembers', 'cmtitle': 'Category:' + ime, 'cmtype': 'subcat', 'cmlimit': '500', **nastavak}, PAUZA)
                red.extend(('kat', p['title'].removeprefix('Category:'), dubina - 1) for p in o['query']['categorymembers'])
                nastavak = o.get('continue')
        if f'{vrsta}:{ime}' in skup['gotovo']:
            continue
        if vrsta == 'kat':
            izvor, pauza = {'generator': 'categorymembers', 'gcmtitle': 'Category:' + ime, 'gcmtype': 'file', 'gcmlimit': '50'}, PAUZA
        elif vrsta == 'fajlovi':
            izvor, pauza = {'titles': ime}, PAUZA
        elif vrsta == 'naslov':
            izvor, pauza = {'generator': 'allimages', 'gaiprefix': ime, 'gailimit': '50'}, PAUZA
        else:
            izvor, pauza = {'generator': 'search', 'gsrsearch': ime, 'gsrnamespace': '6', 'gsrlimit': '50'}, PAUZA_PRETRAGE
        nastavak, broj = {}, 0
        while nastavak is not None:
            o = zahtev({**izvor, **OSOBINE, **nastavak}, pauza)
            for p in o.get('query', {}).get('pages', []):
                f = skup['fajlovi'].setdefault(p['title'], {'izvori': []})
                if p.get('imageinfo'):
                    ii = p['imageinfo'][0]
                    f.update(opis=cist(ii, 'ImageDescription')[:500], autor=cist(ii, 'Artist')[:80] or ii.get('user', ''), licenca=cist(ii, 'LicenseShortName'),
                             datum=cist(ii, 'DateTimeOriginal')[:30], umanjena=ii.get('thumburl') or ii['url'], strana=ii['descriptionurl'])
                if p.get('coordinates'):
                    f['tacka'] = [p['coordinates'][0]['lat'], p['coordinates'][0]['lon']]
                poreklo = 'fajl' if vrsta == 'fajlovi' else ime
                if poreklo not in f['izvori']:
                    f['izvori'].append(poreklo)
                    broj += 1
            nastavak = o.get('continue')
        if vrsta != 'fajlovi':  # ponovljeni fajlovi se preskaču po skupu
            skup['gotovo'].append(f'{vrsta}:{ime}')
        sacuvaj_skup(a.skup, skup)
        print(broj, 'fajlova po nazivu' if vrsta == 'fajlovi' else ime, f"(ukupno {len(skup['fajlovi'])})", flush=True)


def strana_slike(veza):
    """Isti oblik za linkove koji se razlikuju samo po kodiranju ili crti na kraju."""
    return urllib.parse.unquote(veza).replace('_', ' ').rstrip('/')


def ima_koren(koreni, tekst):
    return all(any(r.startswith(k) for r in tekst) for k in koreni)


def neiskorisceni(skup, zapisi):
    iskorisceno = {strana_slike(s['slikaIzvor']) for s in zapisi if s.get('slikaIzvor')}
    return {t: (f, reci(t.split(':', 1)[1]) + reci(f['opis']) + reci(' '.join(f['izvori']))) for t, f in skup['fajlovi'].items() if 'strana' in f and strana_slike(f['strana']) not in iskorisceno}


def obelezja(s):
    """Po čemu se spomenik prepoznaje u opisu slike; računa se jednom, jer se poredi sa hiljadama fajlova."""
    osoba = licna(s['naziv'])
    mesto = reci(s['mesto'].split('(')[0])
    mesto = [koren(r) for r in [r for r in mesto if len(r) > 3 and not PRIDEV.match(r)][:1] or mesto]  # „Novi Sad“ i „Novska“ nemaju drugu reč, pa se traži ceo naziv
    return s, osoba[:1] + osoba[-1:], mesto


def oceni(obelezja_zapisa, f, tekst):
    """3: ime i mesto, 2: ime i tačka snimka, 1: samo ime ili samo tačka, 0: ništa."""
    s, osoba, mesto = obelezja_zapisa
    ime = bool(osoba) and ima_koren(osoba, tekst)
    k = s.get('koordinate')
    blizu = bool(k and f.get('tacka')) and udaljenost(*f['tacka'], k['lat'], k['lng']) < (3000 if s.get('priblizno') else 100)
    return 3 if ime and mesto and ima_koren(mesto, tekst) else 2 if ime and blizu else 1 if ime or (blizu and not s.get('priblizno')) else 0


def ceka_sliku(s):
    """Česma ili ploča iz arhive koja još stoji, a na mapi je nema samo zato što ne znamo kako izgleda."""
    return s['vrsta'] in ('spomen-cesma', 'spomen-ploca') and bool(s.get('koordinate')) and not s.get('slika') and s.get('stanje') not in ('uklonjen', 'rusevine', 'zatvoren')


def zapisi_za_slike():
    return ucitaj_bazu() + ucitaj_bez_lokacije() + [s for s in ucitaj_arhivu() if ceka_sliku(s)]


def upari(a):
    zapisi = zapisi_za_slike()
    arhiva = {s['id'] for s in ucitaj_arhivu()}
    fajlovi = neiskorisceni(ucitaj_skup(a.skup), zapisi)
    for s in zapisi:
        if slobodna_slika(s) or (a.vrsta and s['vrsta'] not in a.vrsta):
            continue
        po_cemu = obelezja(s)
        kandidati = sorted(((oceni(po_cemu, f, tekst), t, f) for t, (f, tekst) in fajlovi.items()), key=lambda x: (-x[0], x[1]))
        kandidati = [x for x in kandidati if x[0] >= (1 if a.slabi else 2)]
        if kandidati:
            print(f"\n{s['id']} | {s['naziv']} | {s['mesto']} | {s.get('polozaj', '-')}{' ≈' if s.get('priblizno') else ''}{' (bez lokacije)' if 'naselje' in s else ' (arhiva)' if s['id'] in arhiva else ''}")
            for ocena, t, f in kandidati[:8]:
                print(f"  {ocena} {t} | {f.get('opis', '')[:160]} | {f.get('tacka', '')}")


def novi(a):
    zapisi = ucitaj_bazu() + ucitaj_bez_lokacije()
    fajlovi = neiskorisceni(ucitaj_skup(a.skup), zapisi)
    zapisi = [obelezja(s) for s in zapisi + ucitaj_arhivu()]
    broj = 0
    for t, (f, tekst) in fajlovi.items():
        if not any(oceni(s, f, tekst) for s in zapisi):
            broj += 1
            print(f"{t} | {f.get('opis', '')[:160]} | {f.get('tacka', '')} | {f['izvori'][0]}")
    print(broj, 'od', len(fajlovi))


def pregled(a):
    skup = ucitaj_skup(a.skup)['fajlovi']
    imena = [i.strip() for x in a.fajlovi for i in (open(x, encoding='utf-8').read().splitlines() if x.endswith('.txt') else [x]) if i.strip()]
    os.makedirs(a.folder, exist_ok=True)
    slike, prethodna_pala = [], False
    for n, t in enumerate(imena):
        t = t if t.startswith(('File:', 'Flickr:')) else 'File:' + t
        f, cilj = skup[t], os.path.join(a.folder, f'{n:02d}.jpg')
        if not os.path.exists(cilj):
            try:
                preuzmi(f, cilj)
            except urllib.error.HTTPError as g:
                if g.code < 500 or prethodna_pala:  # jedan fajl može da nema umanjenu sliku; 429 i dve greške zaredom prekidaju rad
                    sys.exit(f'HTTP {g.code}: {t}; prekinuto; javi korisniku, nastavlja se samo na njegov nalog.')
                prethodna_pala = True
                print(f'{n:02d} {t} | preskočeno, HTTP {g.code}', flush=True)
                continue
        prethodna_pala = False
        slike.append(cilj)
        print(f"{n:02d} {t} | {f['autor']}, {f['licenca']} | {f['datum']} | {f.get('tacka', '')} | {f['opis'][:300]}", flush=True)
    subprocess.run(['magick', 'montage', '-label', '%t', *slike, '-tile', '5x', '-geometry', '300x280+3+3', os.path.join(a.folder, 'pregled.png')], check=True)


def preuzmi(f, cilj):
    time.sleep(PAUZA_SLIKE)
    with urllib.request.urlopen(urllib.request.Request(f['umanjena'], headers=ZAGLAVLJE), timeout=60) as odgovor, open(cilj, 'wb') as izlaz:
        izlaz.write(odgovor.read())


def potpis(f):
    """Uz fotografiju sa Google mapa stoji samo autor: licence nema, a na sajt vodi link."""
    return f['autor'] if f['licenca'] == 'Google Maps' else f"{f['autor']}, {f['licenca']}"


def upisi(a):
    skup, posao = ucitaj_skup(a.skup)['fajlovi'], json.load(open(a.posao, encoding='utf-8'))
    slike, tacke, odnosi = posao['slike'], posao.get('tacke', {}), {}
    pre = {s['id']: s.get('slika') for s in zapisi_za_slike()}
    for i, x in slike.items():
        if i not in pre or (pre[i] and not x.get('zameni')):
            sys.exit(f'{i}: ' + ('već ima sliku; za zamenu dodaj "zameni": true' if i in pre else 'nema takvog zapisa'))
        if not skup[x['fajl']]['licenca']:
            sys.exit(f"{i}: licenca nije pročitana; pokreni node alati/flickr.mjs {a.skup} foto {skup[x['fajl']]['strana'].split('/photos/')[1]}")
        if pre[i] and not slobodna_slika({'slika': pre[i], 'slikaPotpis': skup[x['fajl']]['licenca']}):
            sys.exit(f'{i}: postojeću sliku menja samo slobodna; neslobodna je dozvoljena samo za spomenik bez slike')
    with tempfile.TemporaryDirectory() as privremeni:
        for i, x in slike.items():
            sirova, webp = os.path.join(privremeni, i + '.jpg'), os.path.join(privremeni, i + '.webp')
            if x.get('preuzeto'):  # slika iz foldera za pregled se ne traži ponovo od servera
                shutil.copy(x['preuzeto'], sirova)
            else:
                preuzmi(skup[x['fajl']], sirova)
            subprocess.run(['magick', sirova, '-auto-orient', '-strip', *(['-crop', x['isecak'], '+repage'] if x.get('isecak') else []), '-resize', '400x>', '-quality', '80', webp], check=True)
            sirina, visina = map(int, subprocess.check_output(['magick', 'identify', '-format', '%w %h', webp]).split())
            odnosi[i] = round(sirina / visina, 3)
        with zakljucani_podaci():
            izvori = json.load(open('data/izvori/izvori.json', encoding='utf-8'))
            mapa, bez, arhiva = ucitaj_bazu(), ucitaj_bez_lokacije(), ucitaj_arhivu()
            vraceni = [s for s in arhiva if s['id'] in slike]
            po_id, premesteni = {s['id']: s for s in mapa + bez + vraceni}, {s['id'] for s in vraceni}
            for i in {**slike, **tacke}:
                s = po_id[i]
                if i in slike:
                    if s.get('slika') != pre[i]:
                        sys.exit(f'{i}: zapis je u međuvremenu promenjen')
                    f, putanja = skup[slike[i]['fajl']], f'slike/spomenici/{i}.webp'
                    with open(os.path.join(privremeni, i + '.webp'), 'rb') as ulaz, open(putanja, 'wb') as izlaz:
                        izlaz.write(ulaz.read())
                    s.update(slika=putanja, slikaOdnos=odnosi[i], slikaPotpis=potpis(f), slikaIzvor=f['strana'])
                if i in tacke:
                    s['koordinate'] = {'lat': tacke[i][0], 'lng': tacke[i][1]}
                    s.pop('priblizno', None)
                if 'naselje' in s:  # slika ili tačka vodi zapis sa spiska bez lokacije na mapu
                    naselje = s.pop('naselje')
                    if i not in tacke:
                        s.update(koordinate=naselje, priblizno=True)
                    s['izvor'] = izvori[i]
                    premesteni.add(i)
                if s in vraceni and s.get('stanje') == 'nepoznato':  # stanje je obavezno samo u arhivi
                    s.pop('stanje')
                uredjen = poredaj(s)
                s.clear()
                s.update(uredjen)
            sacuvaj_bazu(mapa + [s for s in bez if s['id'] in premesteni] + vraceni)
            if premesteni:
                sacuvaj_bez_lokacije([s for s in bez if s['id'] not in premesteni])
                sacuvaj_arhivu([s for s in arhiva if s['id'] not in premesteni])
            odluke = json.load(open(ODLUKE, encoding='utf-8'))
            dokazi = {i: f"{x['dokaz']} {skup[x['fajl']]['strana']}" for i, x in slike.items()}
            stavka = next((o for o in odluke if o.get('odluka') == posao['odluka']), None)
            if not stavka:
                stavka = {'odluka': posao['odluka'], 'datum': datetime.date.today().isoformat(), 'ishod': 'Slobodne slike za spomenike bez slike i umesto neslobodnih.', 'ids': [], 'dokaz': {}}
                odluke.append(stavka)
            stavka['ids'] += [i for i in dokazi if i not in stavka['ids']]
            stavka['dokaz'].update(dokazi)
            upisi_json(ODLUKE, odluke)
    print('slika', len(slike), 'na mapu', sorted(premesteni))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    komande = p.add_subparsers(dest='komanda', required=True)
    for ime, radnja in (('skupi', skupi), ('upari', upari), ('novi', novi), ('pregled', pregled), ('upisi', upisi)):
        k = komande.add_parser(ime)
        k.set_defaults(radnja=radnja)
        k.add_argument('skup')
        if ime == 'skupi':
            k.add_argument('kategorije', nargs='*')
            k.add_argument('--trazi', nargs='+', default=[])
            k.add_argument('--naslov', nargs='+', default=[])
            k.add_argument('--fajl', nargs='+', default=[])
            k.add_argument('--dubina', type=int, default=0)
        elif ime == 'upari':
            k.add_argument('--vrsta', nargs='+')
            k.add_argument('--slabi', action='store_true')
        elif ime == 'pregled':
            k.add_argument('folder')
            k.add_argument('fajlovi', nargs='+')
        elif ime == 'upisi':
            k.add_argument('posao')
    a = p.parse_args()
    a.radnja(a)
