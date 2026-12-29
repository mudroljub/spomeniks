"""Ruski paketi: python -I alati/ruski.py [prevodi.json | --proveri]

Bez argumenta usklađuje data/prevodi-ru-*.json sa bazom: uklanja prevode kojih u bazi više nema, isti tekst prevodi isto kao u drugim
zapisima, a mesta, autore i lična imena transkribuje (alati/transkripcija.py). Ono što ostane bez prevoda ispisuje kao JSON {izvor: ""}.
Taj JSON sa popunjenim ruskim tekstovima je argument: prevod se upisuje svuda gde se izvor pojavljuje, i preko postojećeg.
`--proveri` ništa ne upisuje, a pada ako nešto nije prevedeno ili paketi nisu usklađeni."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored alata
from bodovanje import cuven
from transkripcija import ime, mesto
from zapis import ucitaj_bazu, ucitaj_bez_lokacije, upisi_json, zakljucani_podaci

NAZIVI, NAZIVI_BEZ_LOKACIJE = 'data/prevodi-ru-nazivi.json', 'data/prevodi-ru-nazivi-bez-lokacije.json'
DETALJI, NATPISI = 'data/prevodi-ru-detalji.json', 'data/prevodi-ru-natpisi.json'


def ucitaj(putanja):
    with open(putanja, encoding='utf-8') as f:
        return json.load(f)


def licno(tekst):
    """Samo imena i prezimena, pa se ne prevodi nego transkribuje."""
    reci = re.findall(r'[^\W\d_]+', tekst)
    return bool(reci) and not re.search(r'\d', tekst) and all(r[0].isupper() or r in ('i', 'in', 'и') for r in reci)


def polja_kartice(s, bez_lokacije):
    """Tekstovi iz prozora spomenika koje treba prevesti; položaj se prikazuje samo uz približnu lokaciju."""
    polja = {}
    if s.get('polozaj') and (bez_lokacije or s.get('priblizno')): polja['polozaj'] = s['polozaj']
    if isinstance(s.get('posveta'), str) and s['posveta'].strip(): polja['posveta'] = s['posveta']
    if s.get('godina') and not re.fullmatch(r'\d{4}', s['godina']): polja['godina'] = s['godina']
    return polja


def izvori(baza, bez_lokacije):
    """{putanja u paketu: (domaći tekst, transkripcija ili None)}; to je potpun popis onoga što ruski prikaz prevodi."""
    popis = {}
    for fajl, spisak in ((NAZIVI, baza), (NAZIVI_BEZ_LOKACIJE, bez_lokacije)):
        for s in spisak:
            naziv = s.get('naziv')
            if naziv: popis[fajl, s['id']] = naziv, ime(naziv) if s['vrsta'] == 'bista' and licno(naziv) else None
            if s.get('mesto'): popis[DETALJI, 'mesta', s['mesto']] = s['mesto'], mesto(s['mesto'])
            for autor in filter(None, (s.get('autor') or '').split(' & ')): popis[DETALJI, 'autori', autor] = autor, ime(autor)
            for polje, tekst in polja_kartice(s, spisak is bez_lokacije).items():
                popis[DETALJI, 'spomenici', s['id'], polje] = tekst, ime(tekst) if polje == 'posveta' and licno(tekst) else None
            if s.get('natpis'): popis[NATPISI, s['id']] = s['natpis'], None
    for s in baza:
        if cuven(s) and (s.get('opis') or {}).get('sh'): popis[DETALJI, 'opisi', s['id']] = s['opis']['sh'], None
    for q, posveta in ucitaj('data/posvete.json').items():
        naziv = posveta['naziv']['sh']
        popis[DETALJI, 'posvete', q] = naziv, ime(naziv) if licno(naziv) else None
    for tura in ucitaj('data/ture.json'): popis[DETALJI, 'ture', tura['id']] = tura['naziv']['sh'], None
    return popis


def poravnaj(paket, *putanja):
    """Paket kao {putanja: tekst}."""
    for kljuc, vrednost in paket.items():
        if isinstance(vrednost, dict): yield from poravnaj(vrednost, *putanja, kljuc)
        else: yield (*putanja, kljuc), vrednost


def uskladi(popis, stari, novi, opisi):
    """Vraća (prevodi po putanji, izvori bez prevoda). `opisi` su domaći opisi po ID-ju: preveden opis ostaje i kad spomenik više nije čuven."""
    poznati = {}
    for putanja, (izvor, _) in popis.items():
        if putanja in stari: poznati.setdefault(izvor, stari[putanja])
    prevodi = {p: t for p, t in stari.items() if p[1] == 'opisi' and p[2] in opisi}
    nedostaju = {}
    for putanja, (izvor, transkripcija) in popis.items():
        prevod = novi.get(izvor) or stari.get(putanja) or transkripcija or poznati.get(izvor)
        if prevod: prevodi[putanja] = prevod
        else: nedostaju[izvor] = ''
    for putanja in list(prevodi):
        if putanja[1] == 'opisi' and opisi[putanja[2]] in novi: prevodi[putanja] = novi[opisi[putanja[2]]]
    return prevodi, nedostaju


def slozi(prevodi):
    paketi = {NAZIVI: {}, NAZIVI_BEZ_LOKACIJE: {}, DETALJI: {k: {} for k in ('opisi', 'spomenici', 'mesta', 'autori', 'posvete', 'ture')}, NATPISI: {}}
    for putanja in sorted(prevodi):
        cilj = paketi
        for deo in putanja[:-1]: cilj = cilj.setdefault(deo, {})
        cilj[putanja[-1]] = prevodi[putanja]
    return paketi


def main():
    proveri = sys.argv[1:] == ['--proveri']
    novi = ucitaj(sys.argv[1]) if len(sys.argv) > 1 and not proveri else {}
    with zakljucani_podaci():
        baza, bez_lokacije = ucitaj_bazu(), ucitaj_bez_lokacije()
        stari = {p: t for fajl in (NAZIVI, NAZIVI_BEZ_LOKACIJE, DETALJI, NATPISI) for p, t in poravnaj(ucitaj(fajl), fajl)}
        opisi = {s['id']: s['opis']['sh'] for s in baza + bez_lokacije if (s.get('opis') or {}).get('sh')}
        prevodi, nedostaju = uskladi(izvori(baza, bez_lokacije), stari, novi, opisi)
        izmenjeni = {fajl: paket for fajl, paket in slozi(prevodi).items() if paket != ucitaj(fajl)}
        if not proveri:
            for fajl, paket in izmenjeni.items(): upisi_json(fajl, paket)
    if nedostaju: print(json.dumps(nedostaju, ensure_ascii=False, indent=1))
    print(f'Prevedeno {len(prevodi)}, bez prevoda {len(nedostaju)} različitih tekstova.', file=sys.stderr)
    if proveri and (nedostaju or izmenjeni):
        sys.exit(f"Ruski paketi nisu usklađeni sa bazom: {', '.join(izmenjeni) or 'nedostaju prevodi'}. Pokreni python -I alati/ruski.py")


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
