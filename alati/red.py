"""Redovi za rad na podacima: šta važnijim spomenicima nedostaje i kojim redom to tražiti.

    python -I alati/red.py podaci    [--polje opis|godina|autor|"puno ime autora"]   # bez opisa, godine ili autora
    python -I alati/red.py slike                                                      # pokrivenost slobodnim slikama i spomenici bez slobodne slike
    python -I alati/red.py lokacije                                                   # približni i bez lokacije
    zajedničko: [--drzava Serbia] [--broj 30]
    python -I alati/red.py celine    [--grupe | --spisak]   # spomenici viših vrsta koje treba pregledati za podelu na delove
    python -I alati/red.py autori    [--trazi Logo] [--broj 60]   # autori po broju dela, sa delima bez slike
    python -I alati/red.py slucajevi [--trazi Topola]    # otvorena pitanja, grupisana po državi i najbližem većem gradu; traži po mestu, ID-ju ili reči
    python -I alati/red.py upozorenja [--trazi Topola]   # trajna upozorenja: šta ne spajati, ne unositi i ne tražiti ponovo
    python -I alati/red.py izvori    [--trazi Makedonija]  # šta je od izvora obrađeno i šta ostaje; prvo prioriteti

Red se svaki put računa iz baze, pa rešen predmet sam ispada. Ručno se čuvaju samo beleške po ID-ju (BELESKE): šta je već
utvrđeno i kolika je šansa. Slučajevi i upozorenja se ispisuju i uz spomenike na koje se odnose.
Predmet sa poljem `uslov`, odnosno polje iz `polja`, izostavlja se dok se uslov ne ispuni.
Pravila: .claude/skills/spomenici-zetva/references/ (autori-i-posvete.md, lociranje.md, duplikati-i-stanje.md) i docs/IZVORI.md."""
import argparse, collections, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored alata
import celine
from bodovanje import cuven
from pretraga import Zapisi, norm, udaljenost
from zapis import IZVORI, slobodna_slika, ucitaj_bazu, ucitaj_bez_lokacije

BELESKE = {'podaci': ('sredjivanje.json', 'dopuna-nereseno'), 'slike': ('fotografije.json', 'fotografije-otvoreno'),
           'lokacije': ('lociranje.json', 'lociranje-otvoreno')}
ISHODI_CELINA = ('sredjivanje.json', 'slozene-celine')
PO_MESTU = {'slucajevi': 'data/provere/slucajevi.json', 'upozorenja': 'data/provere/upozorenja.json'}
EVIDENCIJA_IZVORA = 'data/izvori/evidencija.json'
STATUSI = ('delimično', 'nije obrađeno', 'zatvoreno')
VAZNOST = {'spomen-park': 8, 'muzej': 8, 'spomenik': 8, 'spomen-groblje': 7, 'statua': 7, 'reljef': 6, 'freska': 6, 'spomen-kuca': 5}
VAZNOST_CUVENOG = 10
VECI_GRAD = 20  # toliko spomenika ima mesto oko koga se grupišu otvoreni slučajevi
DELA = {'spomenik', 'statua', 'reljef', 'freska'}  # pojedinačna dela: za podatke samo čuvena, sa autorom ili sa člankom
PRVI_ZA_LOCIRANJE = {'spomenik', 'statua'}
STRUCNI_IZVORI = ('hrcak.srce.hr', 'academia.edu', 'registar.kulturnadobra.hr', 'eid.gov.si', 'uzkn.gov.mk', 'nasledje.gov.rs')
IZVORI_SLIKA = ('spomenikdatabase.org', 'partizanstvo.si', 'commons.wikimedia.org')
POGRESNI_AUTORI = {'poginulim', 'i', '■palim', 'ipoginulim', 'autentično'}  # ostaci pogrešnog prepisa
INICIJAL = re.compile(r'(^|& )[A-ZČĆŠĐŽ]\. ?\w')
POLJA = ('opis', 'godina', 'autor', 'puno ime autora')
SANSE = ('viša', 'srednja', 'nije procenjena', 'niža', 'vrlo niska')


def ucitaj(putanja):
    with open(putanja, encoding='utf-8') as f:
        return json.load(f)


def beleske(posao):
    fajl, kljuc = BELESKE[posao]
    return ucitaj(f'data/provere/{fajl}')[kljuc]['predmeti']


def autor(s):
    return '' if s.get('autor') in POGRESNI_AUTORI else s.get('autor', '')


def clanak(s):
    return s.get('wiki') or s.get('wikiEn')


def vazan(s):
    return cuven(s) or s['vrsta'] in VAZNOST


def za_podatke(s):
    return cuven(s) or vazan(s) and (s['vrsta'] not in DELA or bool(autor(s) or clanak(s)))


def grupa_vrste(s):
    return 2 if s['vrsta'] == 'spomen-kuca' else 1  # spomen-kuća je manje važna od ostalih vrsta u redu


def vaznost(s):
    return (VAZNOST_CUVENOG if cuven(s) else VAZNOST[s['vrsta']]) + bool(autor(s))


def nedostaje(s):
    polja = [p for p in ('opis', 'godina') if not s.get(p)]
    if s['vrsta'] in DELA:
        if not autor(s): polja.append('autor')
        elif INICIJAL.search(autor(s)): polja.append('puno ime autora')
    return polja


def trag_podatka(s, polja, izvor):
    if 'opis' in polja and (s.get('posveta') or s.get('natpis')): return 4
    if any(domen in izvor for domen in STRUCNI_IZVORI): return 3
    if clanak(s): return 1 if 'autor' in polja else 2
    return 1 if izvor else 0


def trag_slike(s, izvor):
    if any(domen in f'{izvor} {clanak(s)}' for domen in IZVORI_SLIKA): return 3
    return 2 if clanak(s) else 1 if izvor else 0


# Svaki red daje (ključ redosleda, zapis, šta se traži).
def red_podataka(izvori):
    zabelezeno = beleske('podaci')
    for s in ucitaj_bazu():
        if not za_podatke(s): continue
        polja = [p for p in nedostaje(s) if p not in zabelezeno.get(s['id'], {}).get('polja', ())]
        if polja:
            bodovi = (5 * vaznost(s) + 6 * trag_podatka(s, polja, izvori(s))
                      - 3 * (s.get('stanje') in ('uklonjen', 'zatvoren', 'rusevine')) - bool(s.get('priblizno')))
            yield -bodovi, s, polja


def red_slika(izvori):
    zabelezeno = beleske('slike')
    zapisi = ucitaj_bazu() + [s for s in ucitaj_bez_lokacije() if vazan(s)]
    kandidati = [s for s in zapisi if not slobodna_slika(s) and 'uslov' not in zabelezeno.get(s['id'], {})]
    provere = evidencija({s['id'] for s in kandidati})
    for s in kandidati:
        osnov = 4 if cuven(s) else 3 if autor(s) else 2
        grupa = 0 if cuven(s) else grupa_vrste(s) if vazan(s) else 3
        tacna = 'koordinate' in s and not s.get('priblizno')
        trazeno = any(p.startswith('fotografije.json#') for p in provere[s['id']])
        bodovi = (3 * osnov + 3 * trag_slike(s, izvori(s)) + 2 * tacna - 2 * trazeno
                  - (s.get('stanje') in ('uklonjen', 'rusevine')))
        ima_sliku = bool(s.get('slika'))
        yield (ima_sliku, grupa, -bodovi, -osnov), s, ['slobodna slika' if ima_sliku else 'slika']


def pokrivenost(zapisi):
    """Broj spomenika sa slobodnom slikom, sa neslobodnom i bez slike: ukupno, po važnosti i po državi."""
    redovi = collections.defaultdict(lambda: [0, 0, 0])
    for s in zapisi:
        stanje = 0 if slobodna_slika(s) else 1 if s.get('slika') else 2
        for naziv in ('ukupno', 'čuveni' if cuven(s) else 'važni' if vazan(s) else 'ostali', s['drzava']): redovi[naziv][stanje] += 1
    prvi = ('ukupno', 'čuveni', 'važni', 'ostali')
    return [(naziv, *redovi[naziv]) for naziv in (*filter(redovi.__contains__, prvi), *sorted(set(redovi) - set(prvi), key=lambda d: -sum(redovi[d])))]


def red_lokacija(izvori):
    zabelezeno = beleske('lokacije')
    for skup, zapisi in (('približna tačka', [s for s in ucitaj_bazu() if s.get('priblizno')]), ('bez lokacije', ucitaj_bez_lokacije())):
        for s in zapisi:
            if not vazan(s): continue
            b = zabelezeno.get(s['id'])
            yield (0 if s['vrsta'] in PRVI_ZA_LOCIRANJE else grupa_vrste(s), SANSE.index(b['sansa'] if b else 'nije procenjena'), not b, -vaznost(s)), s, [skup]


def evidencija(ids):
    """ID -> ključevi ranijih provera koje ga pominju, npr. odluke.json#dopuna-nis-i-okolina-2026-12-24."""
    nadjeno = collections.defaultdict(list)

    def pomenuti(o):
        if isinstance(o, dict):
            for k, v in o.items():
                yield k
                yield from pomenuti(v)
        elif isinstance(o, list):
            for v in o: yield from pomenuti(v)
        elif isinstance(o, str):
            yield o

    for putanja in sorted(glob.glob('data/provere/*.json')):
        fajl, podaci = os.path.basename(putanja), ucitaj(putanja)
        if fajl == 'provere-spomenika.json' or putanja.replace(os.sep, '/') in PO_MESTU.values(): continue  # nisu izveštaji sa ključem
        for kljuc, sadrzaj in podaci.items() if isinstance(podaci, dict) else ((o.get('odluka'), o) for o in podaci):
            if (fajl, kljuc) in (*BELESKE.values(), ISHODI_CELINA): continue
            for i in ids & set(pomenuti(sadrzaj)): nadjeno[i].append(f'{fajl}#{kljuc}')
    return nadjeno


def red(posao):
    sacuvani = ucitaj(IZVORI)
    def izvori(s):
        izvor = s.get('izvor') or sacuvani.get(s['id'], '')
        return izvor if isinstance(izvor, str) else ' '.join(map(str, izvor))
    posao = {'podaci': red_podataka, 'slike': red_slika, 'lokacije': red_lokacija}[posao]
    return [(s, trazi, izvori(s)) for _, s, trazi in sorted(posao(izvori), key=lambda x: (x[0], x[1]['id']))]


def beleske_po_mestu(s, posao, stavke):
    """Beleške vezane za ID, a za stavke bez ID-ja iz istog mesta samo njihov broj."""
    vezani = [x['beleska'] for x in stavke if s['id'] in x.get('ids', ())]
    ostali = sum('ids' not in x and s.get('mesto') in x['mesta'] for x in stavke)
    return vezani + ([f'bez ID-ja za ovo mesto: {ostali} (red.py {posao} --trazi "{s['mesto']}")'] if ostali else [])


def grupisi_po_mestima(stavke, zapisi):
    """Grupe (država, najbliži veći grad) sa stavkama: pitanja iz istog kraja rešavaju se zajedno, iz istih izvora."""
    def tacka(s): return s.get('koordinate') or s.get('naselje')
    po_id, po_mestu, broj = {s['id']: s for s in zapisi}, collections.defaultdict(list), collections.Counter()
    for s in zapisi:
        if tacka(s):
            po_mestu[s.get('mesto')].append(s)
            if '(' not in s.get('mesto', '('): broj[s['drzava'], s['mesto']] += 1
    gradovi = [(drzava, mesto, tacka(po_mestu[mesto][0])) for (drzava, mesto), n in broj.items() if n >= VECI_GRAD]
    grupe = collections.defaultdict(list)
    for x in stavke:
        s = next((po_id[i] for i in x.get('ids', ()) if i in po_id and tacka(po_id[i])), None) or next((po_mestu[m][0] for m in x['mesta'] if m in po_mestu), None)
        if not s:
            grupe['', 'mesto nije u bazi'].append(x)
            continue
        t = tacka(s)
        blizu = [g for g in gradovi if g[0] == s['drzava']]
        grad = min(blizu, key=lambda g: udaljenost(t['lat'], t['lng'], g[2]['lat'], g[2]['lng']))[1] if blizu else s['mesto']
        grupe[s['drzava'], grad].append(x)
    return sorted(grupe.items(), key=lambda g: (not g[0][0], g[0]))


def ispisi_spisak(posao, trazi):
    stavke = ucitaj({**PO_MESTU, 'izvori': EVIDENCIJA_IZVORA}[posao])
    if trazi: stavke = [x for x in stavke if norm(trazi) in norm(json.dumps(x, ensure_ascii=False))]
    if posao == 'izvori':
        stavke.sort(key=lambda x: (x.get('prioritet', 99), STATUSI.index(x['status'])))
        print(f'Ukupno {len(stavke)}: ' + ', '.join(f'{k} {n}' for k, n in collections.Counter(x['status'] for x in stavke).items()))
    else:
        print(f'Ukupno {len(stavke)}')
    naslovi = {}
    if posao == 'slucajevi':
        grupe = grupisi_po_mestima(stavke, ucitaj_bazu() + ucitaj_bez_lokacije())
        stavke = [x for _, g in grupe for x in g]
        naslovi = {id(g[0]): f"{', '.join(filter(None, kljuc))} ({len(g)})" for kljuc, g in grupe}
    for x in stavke:
        if id(x) in naslovi: print(f'\n== {naslovi[id(x)]} ==')
        if posao in PO_MESTU:
            print(f"\n{', '.join(x['mesta'])}: {x['beleska']}")
            polja = (('ID', ', '.join(x.get('ids', ()))),)
        else:
            print(f"\n{x['naziv']} [{', '.join(filter(None, (x.get('oblast', x['grupa']), x['status'], 'prioritet ' + str(x['prioritet']) if 'prioritet' in x else '')))}]")
            polja = (('prinos', x.get('prinos')), ('obrađeno', x.get('obradjeno')), ('ostaje', x.get('ostaje')), ('prvi korak', x.get('prviKorak')),
                     ('napomena', x.get('napomena')), *((l['naziv'], l['url']) for l in x.get('linkovi', ())))
        for naziv, vrednost in (*polja, ('dokazi', ', '.join(x.get('dokazi', ())))):
            if vrednost: print(f'    {naziv}: {vrednost}')


def ispisi_autore(trazi, broj):
    dela = collections.defaultdict(list)
    for s in ucitaj_bazu() + ucitaj_bez_lokacije():
        for ime in filter(None, autor(s).split(' & ')): dela[ime].append(s)
    izabrani = [x for x in dela.items() if not trazi or norm(trazi) in norm(x[0])]
    for ime, spisak in sorted(izabrani, key=lambda x: (-len(x[1]), x[0]))[:broj]:
        bez_slike = [s for s in spisak if not s.get('slika')]
        print(f'\n{ime}: dela {len(spisak)}, bez slike {len(bez_slike)}')
        for s in sorted(bez_slike, key=lambda s: (s['drzava'], s.get('mesto', ''))):
            print('    ' + ' — '.join(filter(None, (s['id'], s.get('mesto'), s.get('polozaj'), s.get('stanje')))))


def ispisi_celine(broj, drzava, kao_grupe, kao_spisak):
    fajl, kljuc = ISHODI_CELINA
    baza, ishodi = ucitaj_bazu(), ucitaj(f'data/provere/{fajl}')[kljuc]
    po_id = {s['id']: s for s in baza}
    if kao_spisak:
        spisak = [x for x in celine.nadjene(baza, ishodi) if not drzava or po_id[x[0]]['drzava'] == drzava]
        print(f'Ukupno {len(spisak)} nepodeljenih celina')
        for i, p in spisak[:broj]:
            print(f"\n{i}\n    {po_id[i]['naziv']} — {po_id[i].get('mesto', '?')}; {p.get('dokaz', '')}")
            for d in p.get('delovi', ()): print('    - ' + ' | '.join(filter(None, (d['naziv'], d['vrsta'], d.get('id'), d.get('slika'), d.get('ceka')))))
        return
    if kao_grupe:
        grupe = [g for g in celine.grupe(baza, ishodi) if not drzava or g[0]['drzava'] == drzava]
        print(f'Ukupno {len(grupe)} grupa')
        for g in grupe[:broj]:
            print(f"\n{g[0].get('mesto', '?')}")
            for s in g: print('    ' + ' | '.join(filter(None, (s['id'], s['naziv'], s['vrsta'], s.get('celina') and f"u celini {s['celina']}"))))
        return
    spisak = [s for s in celine.red(baza, ishodi) if not drzava or s['drzava'] == drzava]
    print(f'Ukupno {len(spisak)}: ' + ', '.join(f'{v} {n}' for v, n in collections.Counter(s['vrsta'] for s in spisak).most_common()))
    zapisi, provere = Zapisi(), evidencija({s['id'] for s in spisak[:broj]})
    for s in spisak[:broj]:
        susedi = [f"{x['naziv']} ({x['vrsta']}, {m} m)" for m, x in zapisi.blizu(*s['koordinate'].values(), celine.BLIZU) if x['id'] != s['id'] and x['skup'] == 'mapa']
        van_mape = [f"{x['naziv']} ({x['vrsta']})" for x in zapisi.mesto(s.get('mesto'), s['drzava']) if x['skup'] != 'mapa' and x['vrsta'] in celine.VREDNA_DELA]
        print(f"\n{s['id']}\n    {s['naziv']} — {s.get('mesto', '?')} ({s['vrsta']})")
        for naziv, vrednost in (('opis', (s.get('opis') or {}).get('sh')), ('susedi', '; '.join(susedi)), ('van mape', '; '.join(van_mape)), ('članak', clanak(s)), ('provere', ', '.join(provere[s['id']]))):
            if vrednost: print(f'    {naziv}: {vrednost}')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('posao', choices=(*BELESKE, 'celine', 'autori', *PO_MESTU, 'izvori'))
    a.add_argument('--polje', choices=POLJA, help='samo uz podaci')
    a.add_argument('--drzava', help='kao u bazi, npr. Serbia')
    a.add_argument('--broj', type=int, default=30, help='koliko predmeta ispisati (podrazumevano 30)')
    a.add_argument('--trazi', help='samo uz autori, slucajevi, upozorenja i izvori')
    prikaz = a.add_mutually_exclusive_group()
    prikaz.add_argument('--grupe', action='store_true', help='samo uz celine: spomenici na manje od 100 m koji nisu povezani')
    prikaz.add_argument('--spisak', action='store_true', help='samo uz celine: nađene celine sa delovima, koje čekaju podelu')
    a = a.parse_args()
    if a.posao == 'celine':
        ispisi_celine(a.broj, a.drzava, a.grupe, a.spisak)
        sys.exit()
    if a.posao == 'autori':
        ispisi_autore(a.trazi, a.broj)
        sys.exit()
    if a.posao not in BELESKE:
        ispisi_spisak(a.posao, a.trazi)
        sys.exit()
    izabrano = [x for x in red(a.posao) if (not a.polje or a.polje in x[1]) and (not a.drzava or x[0]['drzava'] == a.drzava)]
    print(f'Ukupno {len(izabrano)}: ' + ', '.join(f'{p} {n}' for p, n in collections.Counter(p for x in izabrano for p in x[1]).most_common()))
    if a.posao == 'slike':
        print('\nNa mapi: slobodna slika / neslobodna / bez slike')
        for naziv, slobodna, neslobodna, bez in pokrivenost([s for s in ucitaj_bazu() if not a.drzava or s['drzava'] == a.drzava]):
            print(f'    {naziv}: {slobodna} / {neslobodna} / {bez} ({slobodna / (slobodna + neslobodna + bez):.0%} slobodnih)')
    zabelezeno, provere = beleske(a.posao), evidencija({x[0]['id'] for x in izabrano[:a.broj]})
    po_mestu = {posao: ucitaj(putanja) for posao, putanja in PO_MESTU.items()}
    for s, trazi, izvor in izabrano[:a.broj]:
        b = zabelezeno.get(s['id'], {})
        print(f"\n{s['id']}\n    {s['naziv']} — {s.get('mesto', '?')} ({', '.join(filter(None, (s['vrsta'], autor(s), s.get('stanje'))))})")
        for naziv, vrednost in (('sada' if a.posao == 'lokacije' else 'nedostaje', ', '.join(trazi)), ('potpis slike', a.posao == 'slike' and s.get('slikaPotpis')), ('šansa', b.get('sansa')), ('beleška', b.get('beleska')),
                                ('slučaj', ' / '.join(beleske_po_mestu(s, 'slucajevi', po_mestu['slucajevi']))),
                                ('upozorenje', ' / '.join(beleske_po_mestu(s, 'upozorenja', po_mestu['upozorenja']))), ('članak', clanak(s)),
                                ('izvor', izvor), ('provere', ', '.join(provere[s['id']]))):
            if vrednost: print(f'    {naziv}: {vrednost}')
