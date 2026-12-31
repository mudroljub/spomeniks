"""Lokalna pretraga popisa slobodnih slika (Commons, Knökijev album i ostali izvori), bez ijednog zahteva ka mreži. Postupak: skil spomenici-slike.

python -I alati/popisi_slika.py oznaci                                   # svakoj slici upisuje oznake `mesto` i `vrsta`; ponoviti posle dopune popisa ili novih mesta u bazi
python -I alati/popisi_slika.py mesto "Bosanska Krupa" [--vrsta bista]   # neiskorišćene slike iz mesta; umesto mesta može id spomenika
python -I alati/popisi_slika.py beleske [mozaik] [--otvoreno]            # šta je viđeno na snimcima: po reči, mestu ili id-ju; --otvoreno samo ono što traži dalji posao
python -I alati/popisi_slika.py zabelezi <beleske.txt>                   # upisuje viđeno; oblik reda je uz funkciju `zabelezi`
python -I alati/popisi_slika.py plan [--izvor flickr] [--broj 100]       # koju sličicu prvo pogledati da sa najmanje zahteva dobijemo najviše slika
python -I alati/popisi_slika.py tacke [--slabi]                          # spomenici bez tačne lokacije i slike sa tačkom koje im odgovaraju

Naslov često ima samo mesto, i to skraćeno ili spojeno („BosKrupa_DomKulture“), pa se spomenik nalazi pregledom svih snimaka iz mesta.
"""
import argparse, collections, datetime, heapq, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pretraga import norm, udaljenost
from slobodne_slike import neiskorisceni, pogledane, sacuvaj_skup, strana_slike, ucitaj_skup, zapisi_za_slike
from uparivanje_slika import DRZAVE, NASE_VRSTE, OPSTE, PRAZNE, PRIDEV, UPIT, VRSTE, osnova, pogodjene, sanse
from zapis import slobodna_slika, ucitaj_arhivu, ucitaj_bazu, ucitaj_bez_lokacije, zakljucani_podaci

POPISI = ('data/izvori/slobodne-slike-commons.json', 'data/izvori/slobodne-slike-knoki.json', 'data/izvori/slobodne-slike-ostalo.json')
ALBUM = POPISI[1]
DAN = re.compile(r'Flickr:(\d{4}_\w*?Balkan(?:_?[A-Za-z]+)*?_(?:Dag\d+|\d{4})) ?_')  # dan puta; ponegde je iza njega razmak
VRSTE_SLIKA = {**VRSTE, 'spomenik': re.compile('spomen|monum|memor|obel|obil')}
# imena mesta kako ih piše Knöki, strana ili pogrešna, a potvrđena slikom ili zapisom
DRUGA_IMENA = {'belgrado': 'beograd', 'belgrade': 'beograd', 'trbovnje': 'trbovlje', 'trebjne': 'trebinje', 'pisejak': 'pijesak', 'sutjetska': 'tjentiste', 'sutjeska': 'tjentiste',
               'mazera': 'mareza', 'perucice': 'pecurice', 'polaca': 'kijevo', 'gubavac': 'gudavac', 'ljusani': 'ljusina', 'ljusnica': 'ljusina',
               'ilistra': 'ilirska', 'vrotce': 'vrtoce', 'bratsko': 'bravsko', 'pozerevac': 'pozarevac', 'kumare': 'kumane'}
NISU_MESTA = set('groblje partizani sela sveto svetinja svetinje trgovi ploce borci dolina bubanj krajisnik krajisnici krajisnika krajisnicima kamen kip'.split())  # kao mesto postoje, ali u naslovu znače nešto drugo
VAN_TEME = re.compile(r'\b(?:191[2-9]|199\d)\b|\bwwi\b|world war i\b|prv\w+ sve?t|prvi sv|први? св|првом св|branitelj|stolperst|roman bust', re.I)
NEPRIKAZANE = 'data/izvori/neprikazane-slike.json'
SPOJENO = re.compile(r'(?<=[^\W\d_A-ZČĆĐŠŽА-Я])(?=[A-ZČĆĐŠŽА-ЯЂЉЊЋЏЃЌЅЈ])|(?<=[A-ZČĆĐŠŽ])(?=[A-ZČĆĐŠŽ][a-zčćđšž])')  # BosKrupa, BKrupa
PREDLOZI = set('u v na vo kod pri kraj blizu iz in at near of'.split())
NAJVISE_MESTA = 4  # više od toga je spisak, a ne mesto snimka
PUT = re.compile(r'^\d{4}_[A-Za-z]+(_Dag\d+)?')  # početak Knökijevih naslova: godina, put i dan
OPSTIJE = {'spomenik', 'park', 'kuca', 'muzej'}  # naslov imenuje celinu, a na slici može biti i njen deo: bista ispred Doma kulture
SUSED = 120  # s: dva snimka istog autora u tom razmaku su u 94% slučajeva na manje od 100 m
BLIZU, DALEKO = 1000, 15000  # m: tačka sama određuje mesto; tačka isključuje mesto istog imena


def reci(tekst):
    """[(reč bez kvačica, da li počinje velikim slovom)]"""
    return [(DRUGA_IMENA.get(norm(r), norm(r)), r[0].isupper()) for r in re.findall(r'[^\W\d_]+', SPOJENO.sub(' ', tekst or ''))]


def glavno(mesto):
    """„Beograd (Zemun)“ i „Stari Jankovci, stanica“ su Beograd i Stari Jankovci."""
    return re.split(r'[(,/]', mesto)[0].strip()


class Mesta:
    """Prepoznaje naša mesta u naslovu, opisu i kategorijama slike."""

    def __init__(self, zapisi):
        self.po_poslednjoj, self.zapisi, self.mreza = collections.defaultdict(set), collections.defaultdict(list), collections.defaultdict(set)
        for s in zapisi:
            ime, k = glavno(s['mesto']), s.get('koordinate') or s.get('naselje')
            for naziv in (ime, *re.split(r'[,/]', s['mesto'].partition('(')[2].rstrip(') '))):  # „Beograd (Batajnica)“: i Batajnica je Beograd
                r = tuple(x for x, _ in reci(naziv))
                if r and len(r[-1]) > 2:
                    for kraj in {osnova(r[-1]), osnova(r[-1] + 'u')}:  # „Doboj“ i „u Doboju“ inače nemaju istu osnovu
                        self.po_poslednjoj[kraj].add((r, ime, naziv == ime))
                        if len(r) == 2 and PRIDEV.match(r[0]):  # „Palanciste“ može biti Veliko i Malo Palančište
                            self.po_poslednjoj[kraj].add((r[1:], ime, None))
            tacka = (k['lat'], k['lng']) if k else None
            self.zapisi[ime].append((s.get('drzava'), tacka))
            if tacka and s.get('koordinate') and not s.get('priblizno'):
                self.mreza[self._polje(*tacka)].add((tacka, ime))

    @staticmethod
    def _polje(lat, lng):
        return int(lat * 50), int(lng * 50)

    def u_tekstu(self, tekst, moguce=lambda ime: True):
        """(sigurna, moguća) mesta. Sigurno je ime napisano kao u bazi, skraćeno ispred poslednje reči ili u padežu iza predloga; ostali padeži
        mogu biti i prezimena („Panića“). Duže ime pokriva kraće: „Bosanska Krupa“ nije i „Krupa“."""
        r, pogoci = reci(tekst), collections.defaultdict(set)
        for i, (rec, veliko) in enumerate(r):
            if not veliko or len(rec) < 3:
                continue
            for mesto, ime, glavni in self.po_poslednjoj.get(osnova(rec), ()):
                od = i + 1 - len(mesto)
                if od < 0 or (len(mesto) == 1 and (rec in PRAZNE or rec in NISU_MESTA or (OPSTE.match(rec) and rec != mesto[0]))) or not moguce(ime):
                    continue
                if all(osnova(a) == osnova(b) or (v and b.startswith(a)) for (a, v), b in zip(r[od:i], mesto)):
                    sigurno = glavni is not None and (rec == mesto[-1] or len(mesto) > 1 or (od and r[od - 1][0] in PREDLOZI))
                    pogoci[len(mesto), rec == mesto[-1], bool(glavni), bool(sigurno), od].add(ime)
        ishod, zauzeto = (set(), set()), set()
        for (n, _, _, sigurno, od), imena in sorted(pogoci.items(), reverse=True):
            if not zauzeto & set(range(od, od + n)):
                zauzeto |= set(range(od, od + n))
                ishod[0 if sigurno else 1].update(imena if len(imena) <= 3 else ())
        return ishod

    def moguce(self, ime, drzave, tacka):
        return any((not drzave or d in drzave) and (not tacka or not t or udaljenost(*tacka, *t) < DALEKO) for d, t in self.zapisi[ime])

    def najblize(self, tacka):
        a, b = self._polje(*tacka)
        okolo = [(udaljenost(*tacka, *t), ime) for i in (-1, 0, 1) for j in (-1, 0, 1) for t, ime in self.mreza.get((a + i, b + j), ())]
        d, ime = min(okolo, default=(BLIZU, None))
        return {ime} if d < BLIZU else set()

    def slike(self, naziv, f):
        """Mesta na koja ukazuje slika, npr. selo i opština: najpre naslov, pa opis, kategorije i sama tačka."""
        naslov, kat = tekst_naslova(naziv), ' | '.join(i for i in f['izvori'] if not UPIT.search(i))
        drzave, tacka = pogodjene(DRZAVE, f'{kat} {f["opis"]} {naslov}'), f.get('tacka') or f.get('tackaSuseda')
        nalazi = [self.u_tekstu(tekst, lambda ime: self.moguce(ime, drzave, tacka)) for tekst in (naslov, f['opis'], kat)]
        for nadjena in [sigurna for sigurna, _ in nalazi] + [self.najblize(tacka) if tacka else set()] + [moguca for _, moguca in nalazi]:
            if nadjena:
                return sorted(nadjena) if len(nadjena) <= NAJVISE_MESTA else []
        return []


def tekst_naslova(naziv):
    return re.sub(r'\.\w{3,4}$| \[\d+\]$', '', naziv.split(':', 1)[-1])


def vrste_slike(naziv, f):
    for tekst in (tekst_naslova(naziv), f['opis'], ' '.join(i for i in f['izvori'] if not UPIT.search(i))):
        vrste = pogodjene(VRSTE_SLIKA, tekst.replace('_', ' '))
        if vrste:
            return sorted(vrste)
    return []


def tacke_suseda(fajlovi):
    """{fajl bez tačke: tačka najbližeg snimka istog autora}, kad su snimljeni u razmaku od najviše dva minuta."""
    po_autoru, ishod = collections.defaultdict(list), {}
    for t, f in fajlovi.items():
        vreme = re.match(r'(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d:\d\d)', f['datum'])
        if vreme and vreme[2] != '00:00:00' and not vreme[1].endswith('-00'):
            po_autoru[f['autor']].append((datetime.datetime.fromisoformat(f'{vreme[1]} {vreme[2]}'), t, f.get('tacka')))
    for snimci in po_autoru.values():
        sa_tackom = [(v, tacka) for v, _, tacka in snimci if tacka]
        for v, t, tacka in snimci:
            if not tacka and sa_tackom:
                razmak, sused = min((abs((v - w).total_seconds()), x) for w, x in sa_tackom)
                if razmak <= SUSED:
                    ishod[t] = sused
    return ishod


def svi_zapisi():
    return ucitaj_bazu() + ucitaj_bez_lokacije()


def popis(zapisi=None):
    """Slike iz svih popisa; uz `zapisi` samo one koje nijedan od njih ne koristi i koje nisu odbačene za sve."""
    slike = {}
    for putanja in POPISI:
        skup = ucitaj_skup(putanja)
        slike |= neiskorisceni(skup, zapisi) if zapisi else skup['fajlovi']
    if any('mesto' not in f for f in slike.values()):
        sys.exit('Popis je dopunjen, a nove slike nemaju oznake; pokreni: python -I alati/popisi_slika.py oznaci')
    vec = pogledane()
    return {t: f for t, f in slike.items() if not zapisi or '*' not in vec.get(t, {})}


def oznaci(a):
    mesta = Mesta(svi_zapisi() + ucitaj_arhivu())
    with zakljucani_podaci():
        for putanja in POPISI:
            skup = ucitaj_skup(putanja)
            susedi = tacke_suseda(skup['fajlovi'])
            for t, f in skup['fajlovi'].items():
                f.pop('tackaSuseda', None)
                if t in susedi:
                    f['tackaSuseda'] = susedi[t]
                f.update(mesto=mesta.slike(t, f), vrsta=vrste_slike(t, f))
            sacuvaj_skup(putanja, skup)
            print(putanja, len(skup['fajlovi']), 'slika, sa mestom', sum(bool(f['mesto']) for f in skup['fajlovi'].values()), 'i vrstom', sum(bool(f['vrsta']) for f in skup['fajlovi'].values()))


def serije(slike):
    """Uzastopni snimci istog predmeta u jednom redu: naslov bez brojeva -> nazivi fajlova."""
    grupe = collections.defaultdict(list)
    for t in slike:
        grupe[re.sub(r'[\W\d_]+', ' ', PUT.sub('', tekst_naslova(t))).strip()].append(t)
    return grupe


def po_mestu(slike, vrsta=None):
    izlaz = collections.defaultdict(dict)
    for t, f in slike.items():
        if not vrsta or not f['vrsta'] or {vrsta, *OPSTIJE} & set(f['vrsta']):
            for ime in f['mesto']:
                izlaz[norm(ime)][t] = f
    return izlaz


def mesto(a):
    zapisi = svi_zapisi()
    svi = zapisi + ucitaj_arhivu()
    ime = next((glavno(s['mesto']) for s in svi if s['id'] == a.mesto), a.mesto)
    u_mestu = {s['id'] for s in svi if norm(glavno(s['mesto'])) == norm(ime)}
    zabelezene = {t: f for t, f in popis().items() if u_mestu & set(f.get('spomenici', ())) or ('vidi' in f and norm(ime) in map(norm, f['mesto']))}
    ispisi_beleske({t: f for t, f in zabelezene.items() if a.mesto not in u_mestu or a.mesto in f.get('spomenici', ())})
    slike = po_mestu(popis(zapisi), a.vrsta)[norm(ime)]
    for naslov, fajlovi in sorted(serije(slike).items()):
        print(f'\n{naslov} ({len(fajlovi)})')
        for t in fajlovi:
            f = slike[t]
            print(f"  {t} | {f['licenca'] or 'licenca nije pročitana'} | {f['opis'][:120]} | {f.get('tacka', '')} | {f['strana']}")
    print(f'\n{ime}: {len(slike)} neiskorišćenih slika')


def ispisi_beleske(slike):
    """Jedan red po belešci; snimci istog spomenika bez svoje beleške samo se broje."""
    ostali = collections.defaultdict(list)
    for t, f in slike.items():
        if 'vidi' in f or 'dalje' in f:
            print(f"{', '.join(f['mesto']) or '?'} | {', '.join(f.get('spomenici', ())) or 'bez našeg zapisa'} | {f.get('vidi', '')}{' | DALJE: ' + f['dalje'] if 'dalje' in f else ''} | {t} | {f['strana']}")
        else:
            ostali[', '.join(f['spomenici'])].append(f['strana'])
    for ids, strane in sorted(ostali.items()):
        print(f"  {ids}: još {len(strane)} snimaka, npr. {strane[0]}")


def beleske(a):
    slike = {t: f for t, f in popis().items() if 'vidi' in f or 'dalje' in f}
    trazeno = norm(a.rec or '')
    ispisi_beleske({t: f for t, f in sorted(slike.items(), key=lambda x: (x[1]['mesto'], x[0]))
                    if (not a.otvoreno or 'dalje' in f) and trazeno in norm(' '.join((t, f.get('vidi', ''), f.get('dalje', ''), *f['mesto'], *f.get('spomenici', ()))))})
    skup = ucitaj_skup(ALBUM)
    ostali = sorted({m[1] for t in skup['fajlovi'] if (m := DAN.match(t))} - set(skup.get('pregledano', ())))
    print(f"\nDani albuma koji nisu pregledani u celini: {len(ostali)}{', prvi ' + ostali[0] if ostali else ''}")


def snimci_reda(dan, brojevi, fajlovi):
    """„011-030, 034“ su snimci tog dana, a `File:…` i broj fotografije važe i bez dana. Naziv fajla sa zarezom stoji sam u polju."""
    if brojevi in fajlovi:
        return [brojevi]
    izlaz = []
    for deo in filter(None, (x.strip() for x in brojevi.split(','))):
        if re.fullmatch(r'\d{1,3}(-\d{1,3})?', deo):
            od, do = (int(x) for x in (deo.split('-') * 2)[:2])
            nadjeni = [t for t in fajlovi if (m := re.match(rf'Flickr:{re.escape(dan)} ?_(?:\d{{4}}_)?0*(\d+)[_ ]', t)) and od <= int(m[1]) <= do]
        else:
            nadjeni = [t for t in fajlovi if t == deo or t.endswith(f'[{deo}]')]
        if not nadjeni:
            raise ValueError(f'nema snimka {dan} {deo}')
        izlaz += sorted(nadjeni)
    return list(dict.fromkeys(izlaz))


def upisi_polje(f, polje, vrednost):
    if vrednost:
        f[polje] = vrednost
    else:
        f.pop(polje, None)


def zabelezi(a):
    """Red: `dan | snimci | naši id-jevi | šta se vidi | šta dalje`. Id-jevi važe za sve navedene snimke, a tekst se upisuje na prvi.
    Crtica ispred id-ja skida pogrešnu vezu, a sama crtica umesto teksta briše tekst. `dan | *` beleži da je ceo dan pregledan. Za Commons je `dan` prazan, a snimak je naslov `File:…`; naslov sa zarezom ide sam u svoj red. Greška u bilo kom redu ne upisuje ništa."""
    poznati = {s['id'] for s in svi_zapisi() + ucitaj_arhivu()}
    with open(a.beleske, encoding='utf-8') as f:
        redovi = [r for r in f.read().splitlines() if r.strip() and not r.startswith('#')]
    with zakljucani_podaci():
        skupovi = {p: ucitaj_skup(p) for p in POPISI}
        fajlovi = {t: f for skup in skupovi.values() for t, f in skup['fajlovi'].items()}
        for red in redovi:
            dan, snimci, ids, vidi, dalje = (*(x.strip() for x in red.split('|')), '', '', '', '')[:5]
            if snimci == '*':
                skup = skupovi[ALBUM]
                skup['pregledano'] = sorted({*skup.get('pregledano', ()), dan})
                continue
            ids = {x.strip() for x in ids.split(',') if x.strip()}
            skinuti = {x[1:] for x in ids if x[0] == '-'}
            novi = {x for x in ids if x[0] != '-'}
            if nepoznati := (skinuti | novi) - poznati:
                raise ValueError(f'nema zapisa: {nepoznati} u redu „{red}“')
            navedeni = snimci_reda(dan, snimci, fajlovi)
            for t in navedeni if ids else ():
                upisi_polje(fajlovi[t], 'spomenici', sorted({*fajlovi[t].get('spomenici', ()), *novi} - skinuti))
            for polje, tekst in (('vidi', vidi), ('dalje', dalje)):
                if tekst:
                    upisi_polje(fajlovi[navedeni[0]], polje, tekst.strip('-') and tekst)
        for putanja, skup in skupovi.items():
            sacuvaj_skup(putanja, skup)
    print(sum('vidi' in f for f in fajlovi.values()), 'beleški,', sum('spomenici' in f for f in fajlovi.values()), 'snimaka vezanih za naš spomenik')


def potvrdjene(zapisi):
    """{strana slike: redni brojevi zapisa koje prikazuje}: glavne, stare i neprikazane slike."""
    nase, neprikazane = collections.defaultdict(set), json.load(open(NEPRIKAZANE, encoding='utf-8')) if os.path.exists(NEPRIKAZANE) else {}
    for n, s in enumerate(zapisi):
        for adresa in (s.get('slikaIzvor'), *(x.get('izvor') for x in (*s.get('poredjenje', ()), *neprikazane.get(s['id'], ())))):
            if adresa:
                nase[strana_slike(adresa)].add(n)
    return nase


def prizori(zapisi):
    """Serija snimaka istog naslova iz istog mesta je jedan prizor: jedna sličica govori za celu seriju."""
    izlaz = collections.defaultdict(list)
    for t, f in popis().items():
        if f['mesto'] and not VAN_TEME.search(f"{tekst_naslova(t)} {f['opis']}"):
            [naslov] = serije([t])
            izlaz[tuple(f['mesto']), naslov].append((t, f))
    return izlaz


def sanse_prizora(zapisi, svi, nase):
    """{prizor: {redni broj zapisa: šansa}}. Ime u naslovu odlučuje; ostatak dele zapisi istog mesta kojima vrsta odgovara, manje mesto više.
    Zapis koji je potvrđen u jednoj seriji retko je i u drugoj, pa ostatak pripada ostalima."""
    po_mestu_, tip = collections.defaultdict(list), [NASE_VRSTE.get(s['vrsta'], 'spomenik') for s in zapisi]
    for n, s in enumerate(zapisi):
        po_mestu_[norm(glavno(s['mesto']))].append(n)
    serije_zapisa = collections.defaultdict(set)
    for k, snimci in svi.items():
        for _, f in snimci:
            for n in nase.get(strana_slike(f['strana']), ()):
                serije_zapisa[n].add(k)
    kljucevi = list(svi)
    imena = sanse(zapisi, {f'File:{i} {svi[k][0][0].split(":", 1)[-1]}': svi[k][0][1] for i, k in enumerate(kljucevi)})
    ishod = {}
    for k, ocene in zip(kljucevi, imena.values()):
        vrste, p = set(svi[k][0][1]['vrsta']), {n: x for x, n in ocene if x >= .1}
        udeli = {}
        for ime in k[0]:
            u_mestu = po_mestu_[norm(ime)]
            for n in u_mestu:
                udeli[n] = (1 if tip[n] in vrste else .5 if not vrste else .3 if vrste & OPSTIJE else 0) / len(u_mestu) * (.1 if serije_zapisa[n] - {k} else 1)
        zbir, ostatak = sum(udeli.values()), 1 - sum(p.values())
        for n, x in udeli.items():
            if x:
                p[n] = p.get(n, 0) + ostatak * x / (zbir + .5)
        ishod[k] = p
    return ishod


def redosled(zapisi, izvor=''):
    """[(očekivana korist, prizor, uzorak, {zapis: šansa})]: svaki sledeći prizor donosi najviše preko onoga što su prethodni već verovatno rešili."""
    svi, nase, vec = prizori(zapisi), potvrdjene(zapisi), pogledane()
    vrednost = {n: (1 + max(s.get('ocena') or 0, 0)) * (.7 if s.get('slika') else 1) for n, s in enumerate(zapisi) if not slobodna_slika(s)}
    kandidati = {}
    for k, p in sanse_prizora(zapisi, svi, nase).items():
        if any(vec.get(t, {}).get('*', '').startswith('cela serija') for t, _ in svi[k]):
            continue
        poznati = set().union(*(nase.get(strana_slike(f['strana']), ()) for _, f in svi[k]))
        slobodni = [(t, f) for t, f in svi[k] if izvor in f['strana'] and strana_slike(f['strana']) not in nase and '*' not in vec.get(t, {}) and slobodna_slika({'slika': t, 'slikaPotpis': f['licenca']})]
        if not slobodni:
            continue
        odbijeni = {i for t, _ in svi[k] for i in vec.get(t, {})}
        # poznat prizor retko krije još nešto, ali krije: bista je bila u seriji Doma kulture
        p = {n: x * (.3 if poznati - {n} else 1) for n, x in p.items() if n in vrednost and zapisi[n]['id'] not in odbijeni}
        if p:
            kandidati[k] = (slobodni[len(slobodni) // 2], p)
    ostaje, izlaz = collections.defaultdict(lambda: 1), []
    korist = lambda k: sum(vrednost[n] * x * ostaje[n] for n, x in kandidati[k][1].items())
    gomila = [(-korist(k), k) for k in kandidati]
    heapq.heapify(gomila)
    while gomila:
        _, k = heapq.heappop(gomila)
        sada = korist(k)
        if gomila and sada < -gomila[0][0] - 1e-9:
            heapq.heappush(gomila, (-sada, k))
            continue
        uzorak, p = kandidati[k]
        izlaz.append((sum(x * ostaje[n] for n, x in p.items()), k, uzorak, p, len(svi[k])))
        for n, x in p.items():
            ostaje[n] *= 1 - x
    return izlaz


def plan(a):
    zapisi = zapisi_za_slike()
    red = redosled(zapisi, a.izvor)
    for i, (dobitak, (mesta, naslov), (t, f), p, broj) in enumerate(red[:a.broj], 1):
        print(f"\n{i}. {', '.join(mesta)} | {naslov} (×{broj}) | {t} | {f['strana']}")
        print('   ' + '; '.join(f"{zapisi[n]['id']} {x:.0%}{' neslobodna' if zapisi[n].get('slika') else ''}" for n, x in sorted(p.items(), key=lambda x: -x[1])[:5]))
    print(f'\n{len(red)} prizora; očekivano novih slika posle prvih: ' + ', '.join(f'{n} zahteva ~{sum(x[0] for x in red[:n]):.0f}' for n in (25, 50, 100, 200, 400, len(red)) if n <= len(red)))


def tacke(a):
    """I već iskorišćena slika vredi: ako je na njoj potvrđen spomenik, njena tačka je najbolji trag."""
    zapisi, slike = svi_zapisi(), {t: {**f, 'tacka': f.get('tacka') or f['tackaSuseda']} for t, f in popis().items() if f.get('tacka') or f.get('tackaSuseda')}
    nase = potvrdjene(zapisi)
    predlozi = collections.defaultdict(list)
    for t, ocene in sanse(zapisi, slike).items():
        potvrdjeni = nase.get(strana_slike(slike[t]['strana']), set())
        for p, n in [(1, n) for n in potvrdjeni] or [(p, n) for p, n in ocene if p >= (.03 if a.slabi else .1) and p >= ocene[0][0] / 2]:
            s = zapisi[n]
            if s.get('priblizno') or not s.get('koordinate'):
                predlozi[n].append((p, t))
    for n, kandidati in sorted(predlozi.items(), key=lambda x: (-max(p for p, _ in x[1]), zapisi[x[0]]['id'])):
        s, k = zapisi[n], zapisi[n].get('koordinate') or zapisi[n].get('naselje')
        print(f"\n{s['id']} | {s['naziv']} | {s['mesto']} | {'približno' if s.get('koordinate') else 'bez lokacije'}")
        for p, t in sorted(kandidati, key=lambda x: (-x[0], x[1]))[:5]:
            f = slike[t]
            dalje = f"{udaljenost(*f['tacka'], k['lat'], k['lng']) / 1000:.1f} km od sadašnje tačke" if k else ''
            print(f"  {'naša slika' if p == 1 else f'{p:.2f}'} | {f['tacka'][0]}, {f['tacka'][1]} | {dalje}{', tačka susednog snimka' if f.get('tackaSuseda') else ''} | {t} | {f['opis'][:120]}")
    print(f'\n{len(predlozi)} spomenika sa mogućom tačkom. Tačka pokazuje gde je stajao fotograf; upisuje se tek kad sliku i položaj potvrde snimak i mapa.')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    komande = p.add_subparsers(dest='komanda', required=True)
    for radnja in (oznaci, mesto, beleske, zabelezi, plan, tacke):
        k = komande.add_parser(radnja.__name__)
        k.set_defaults(radnja=radnja)
        if radnja is mesto:
            k.add_argument('mesto')
            k.add_argument('--vrsta', choices=sorted(VRSTE_SLIKA))
        if radnja is beleske:
            k.add_argument('rec', nargs='?')
            k.add_argument('--otvoreno', action='store_true')
        if radnja is zabelezi:
            k.add_argument('beleske')
        if radnja is plan:
            k.add_argument('--izvor', choices=('commons', 'flickr', 'partizanstvo'), default='')
            k.add_argument('--broj', type=int, default=100)
        if radnja is tacke:
            k.add_argument('--slabi', action='store_true')
    a = p.parse_args()
    a.radnja(a)
