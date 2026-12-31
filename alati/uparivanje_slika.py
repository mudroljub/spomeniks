"""Kom našem spomeniku odgovara fotografija, po nazivu, opisu, kategorijama i tački snimka. Koristi ga slobodne_slike.py.

Za svaki fajl se nadmeću svi zapisi, i oni koji već imaju sliku: šansa je velika samo kad je jedan zapis jasno bolji od ostalih
i od mogućnosti da slika ne prikazuje nijedan naš spomenik. Težine su izmerene na slikama čiji je spomenik potvrđen pregledom.
"""
import collections, functools, math, re
from pretraga import norm, udaljenost

UPIT = re.compile(r'intitle:|insource:|deepcat:|hastemplate:|nearcoord:|^fajl$|^kandidati$|^Flickr ')  # izvor koji kaže šta smo tražili, a ne šta je na slici
SPOJENO = re.compile(r'(?<=[a-zčćđšžа-шђљњћџѓќѕј])(?=[A-ZČĆĐŠŽА-ШЂЉЊЋЏЃЌЅЈ])')
PRAZNE = set('jpg jpeg png tif i u na za od do iz sa se je su the of in at to and on a an by with from kod pri v z ai der die das im di de la del al ob ter kaj that which was were are is this '
             'wiki wikimedia commons file foto photo photograph slika fotografija image img dsc dscn panoramio flickr picture view town village city near'.split())
PRIDEV = re.compile(r'(?:donj|gornj|dolnj|dolenj|zgornj|spodnj|srednj|velik|mal|nov|star|svet)[a-z]{0,3}$')  # „Donja Trnava“ i „Donja Rečica“ nisu isto mesto
# reči o predmetu ili povodu: ne govore da je na slici neko ili nešto drugo
OPSTE = re.compile(r'(?:spom|monum|memor|obel|obil|znam|bist|bust|poprs|doprs|statu|sculp|skulp|ploc|plos|plaq|tabl|cesm|fount|grob|grav|cem|kostur|tomb|maus|muze|museum|relj|relief|park|kompl|compl|kuc|hous|dom|'
                   r'narod|hero|pal[ei]|palim|palih|padl|padn|fall|kill|pogin|strelj|vict|zrt|bor[ab]?c|bork|bor[be]|fight|partiz|partis|fas|antif|teror|nob|nor$|nov[ij]?$|svet|svjet|world|war|rat|drug|second|oslob|osvob|liber|revol|ustan|'
                   r'yugos|jugos|peopl|mest|mjest|sel[aou]?$|villag|center|centar|central|ulic|street|trg|squar|skol|school|build|wiki|exped|ekspe|vikieksp|sumad|vojvod|rasin|panoram|small|large|old|new|front|left|right|detail|detalj)')
VRSTE = {k: re.compile(v) for k, v in {
    'bista': 'bist|bust|poprs|doprs', 'ploca': 'ploc|plos[ck]|plaq|tabl[aeiou]$', 'cesma': 'cesm|fount', 'grob': 'grob|grav[e]?s?$|cemet|kostur|ossuar|tomb|mauz|maus|nekrop|necrop', 'muzej': 'muze|museum',
    'reljef': 'reljef|relief', 'freska': 'fresk|fresc|mural', 'park': 'park|kompleks|complex', 'kuca': 'kuc[aeiu]$|kukj|hous|dom[au]?$', 'statua': 'statu|skulp|sculp'}.items()}
NASE_VRSTE = {'bista': 'bista', 'biste': 'bista', 'spomen-ploca': 'ploca', 'spomen-cesma': 'cesma', 'groblje': 'grob', 'spomen-groblje': 'grob', 'muzej': 'muzej', 'reljef': 'reljef', 'freska': 'freska', 'spomen-park': 'park', 'spomen-kuca': 'kuca', 'statua': 'statua'}
DRZAVE = {k: re.compile(v) for k, v in {
    'Serbia': 'serbi|srbij|vojvodin', 'Croatia': 'croat|hrvat', 'Bosnia and Herzegovina': 'bosn|herceg|herzeg', 'Slovenia': 'sloven', 'Macedonia': 'maced|maked', 'Montenegro': 'montenegr', 'Kosovo': 'kosov', 'Austria': 'austri', 'Italy': 'ital'}.items()}
ZAMENE = (('dj', 'd'), ('gj', 'd'), ('kj', 'c'), ('sch', 's'), ('sh', 's'), ('ch', 'c'), ('zh', 'z'), ('ph', 'f'), ('y', 'j'), ('w', 'v'), ('x', 'ks'), ('q', 'k'))  # strana prepisivanja naših imena
NASTAVCI = ('ima', 'ama', 'oga', 'omu', 'om', 'em', 'og', 'eg', 'oj', 'im', 'ih')

TEZINE = {'do30m': 4.8, 'mesto_naslov': 3.8, 'mesto_opis': 3.8, 'mesto_kat': 2.4, 'do100m': 1.7, 'reci': 1.5, 'vrsta_ista': .7, 'drzava_ista': .2,
          'neobjasnjeno': -1.2, 'pridev_fali': -1.4, 'vrsta_druga': -1.4, 'drzava_druga': -2.8, 'daleko': -3.3}
NIJEDAN = 5.7  # koliko tragova treba da slika uopšte prikazuje neki naš spomenik


def reci(tekst):
    """Mala slova bez kvačica, isto za ćirilicu i latinicu; „SpomenikUstanka“ su dve reči."""
    return re.findall(r'[a-z]+|[0-9]+', norm(SPOJENO.sub(' ', tekst or '')))


@functools.lru_cache(maxsize=None)
def osnova(rec):
    """Isti oblik za sve padeže: Rijeka i Rijeci, Čačak i Čačku, Kovačević i Kovačevića."""
    r = rec
    for a, b in ZAMENE:
        r = r.replace(a, b)
    if r.isdigit() or len(r) < 4:
        return r
    for n in NASTAVCI:
        if r.endswith(n) and len(r) - len(n) >= 3:
            r = r[:-len(n)]
            break
    else:
        k = r.rstrip('aeiou')
        r = k if len(k) >= 3 else r[:-1]
    if len(r) > 3 and r[-2] in 'ae' and r[-1] in 'cklnrt' and r[-3] not in 'aeiou':  # nepostojano a
        r = r[:-2] + r[-1]
    return r[:-1] + {'k': 'c', 'g': 'z', 'h': 's'}.get(r[-1], r[-1])


def osnove(tekst):
    return {osnova(r) for r in reci(tekst) if r not in PRAZNE and len(r) > 1}


def pogodjene(obrasci, tekst):
    return {k for k, v in obrasci.items() if any(v.match(r) for r in reci(tekst))}


def opis_fajla(naziv, f):
    kat = ' '.join(i for i in f.get('izvori', ()) if not UPIT.search(i))
    naslov, opis = re.sub(r'\.\w{3,4}$', '', naziv.split(':', 1)[-1]), f.get('opis', '')
    svoje = {osnova(r) for r in reci(naslov) if len(r) > 2 and not r.isdigit() and r not in PRAZNE and not OPSTE.match(r) and not pogodjene(DRZAVE, r)}
    return {'naslov': osnove(naslov), 'opis': osnove(opis), 'kat': osnove(kat), 'svoje': svoje - osnove(f.get('autor', '')),
            'vrste': pogodjene(VRSTE, naslov) or pogodjene(VRSTE, opis) or pogodjene(VRSTE, kat), 'drzave': pogodjene(DRZAVE, kat) or pogodjene(DRZAVE, opis + ' ' + naslov), 'tacka': f.get('tacka')}


def opis_zapisa(s):
    glavno, _, deo = s['mesto'].partition('(')
    m = [r for r in reci(glavno) if r not in PRAZNE and len(r) > 1]
    mesto = {osnova(r) for r in [r for r in m if not PRIDEV.match(r)] or m}  # „Novi Sad“ nema drugu jaku reč osim „Sad“, a „Novska“ nijednu
    naziv, k = s['naziv'] + ' ' + s.get('nazivEn', ''), s.get('koordinate') or s.get('naselje')
    return {'mesto': mesto, 'pridevi': {osnova(r) for r in m} - mesto, 'reci': osnove(' '.join([naziv, deo, s.get('polozaj', ''), s.get('autor', '')])) - mesto,
            'ime': {osnova(r) for r in reci(naziv) if not OPSTE.match(r) and r not in PRAZNE and len(r) > 2} - mesto,
            'vrste': ({NASE_VRSTE[s['vrsta']]} if s.get('vrsta') in NASE_VRSTE else set()) | pogodjene(VRSTE, s['naziv']), 'drzava': s.get('drzava'),
            'tacka': (k['lat'], k['lng']) if k else None, 'priblizno': bool(s.get('priblizno') or not s.get('koordinate'))}


def retkost(zapisi, fajlovi):
    """Koliko reč vredi: ime ili selo oko 10, „spomenik“ oko 1. Mali skup ne sme da obezvredi reč koja mu je zajednička."""
    z, f = (collections.Counter(x for o in opisi for polje in polja for x in o[polje]) for opisi, polja in ((zapisi, ('reci', 'mesto')), (fajlovi, ('naslov', 'opis'))))
    n, m = max(len(zapisi), 10000), max(len(fajlovi), 1000)
    return collections.defaultdict(lambda: math.log2(n), {x: -math.log2(max(z[x] / n, f[x] / m)) for x in z.keys() | f.keys()})


def bodovi(z, f, R):
    b, svuda = 0, f['naslov'] | f['opis'] | f['kat']
    for polje in ('naslov', 'opis', 'kat'):
        if z['mesto'] and z['mesto'] <= f[polje]:
            b += TEZINE['mesto_' + polje] * min(14, sum(R[x] for x in z['mesto'])) / 10 + (0 if z['pridevi'] <= svuda else TEZINE['pridev_fali'])
            break
    b += TEZINE['reci'] * min(40, sum(R[x] for x in z['reci'] & svuda)) / 10
    b += TEZINE['neobjasnjeno'] * min(40, sum(R[x] for x in f['svoje'] - z['reci'] - z['mesto'] - z['pridevi'])) / 10
    if f['vrste'] & z['vrste']:
        b += TEZINE['vrsta_ista']
    elif f['vrste'] and not z['ime'] & (f['naslov'] | f['opis']):
        b += TEZINE['vrsta_druga']
    if f['drzave']:
        b += TEZINE['drzava_ista' if z['drzava'] in f['drzave'] else 'drzava_druga']
    if f['tacka'] and z['tacka']:
        d = udaljenost(*f['tacka'], *z['tacka'])
        if d > 10000 or (d > 1000 and not z['priblizno']):
            b += TEZINE['daleko']
        elif d < 100 and not z['priblizno']:
            b += TEZINE['do30m' if d < 30 else 'do100m']
    return b


def sanse(zapisi, fajlovi):
    """{fajl: [(šansa, redni broj zapisa), …]}, od najveće. Porede se samo zapisi koji sa fajlom dele retku reč ili okolinu od oko kilometra."""
    Z, F = [opis_zapisa(s) for s in zapisi], {t: opis_fajla(t, f) for t, f in fajlovi.items()}
    R, po_reci, po_tacki = retkost(Z, list(F.values())), collections.defaultdict(set), collections.defaultdict(set)
    polje = lambda lat, lng: (int(lat * 100), int(lng * 100))
    for n, z in enumerate(Z):
        for x in z['mesto'] | z['ime']:
            po_reci[x].add(n)
        if z['tacka']:
            po_tacki[polje(*z['tacka'])].add(n)
    ishod = {}
    for t, f in F.items():
        kandidati = set().union(*(po_reci[x] for x in f['naslov'] | f['opis'] | f['kat'] if x in po_reci and len(po_reci[x]) < 2000))
        if f['tacka']:
            a, b = polje(*f['tacka'])
            kandidati |= set().union(*(po_tacki.get((a + i, b + j), set()) for i in (-1, 0, 1) for j in (-1, 0, 1)))
        v = {n: math.exp(bodovi(Z[n], f, R) - NIJEDAN) for n in kandidati}
        zbir = 1 + sum(v.values())
        ishod[t] = sorted(((x / zbir, n) for n, x in v.items()), reverse=True)
    return ishod
