"""Mreža znanja projekta: ljudi, jedinice, događaji i organizacije iz NOB-a, sa datumima i vezama, bez interneta.

    python -I alati/znanje.py <ime ili Q-id>        # sve što znamo, povezane stavke i naši spomenici
    python -I alati/znanje.py dopuni [Q-id …]       # preuzima navedene stavke i posvete kojih u mreži nema (Wikidata, Vikipedija)

Podaci su u data/izvori/znanje.json, po Wikidata oznaci. Naziv i link stavke koja je posveta nekog spomenika čuva samo
data/posvete.json, jer ih prikazuje aplikacija. `veze` se čuvaju na jednoj strani, a čitaju u oba smera."""
import argparse, collections, json, os, re, sys, time, urllib.parse, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored alata
from pretraga import norm
from zapis import ucitaj_arhivu, ucitaj_bazu, ucitaj_bez_lokacije, upisi_json, zakljucani_podaci

ZNANJE, POSVETE = 'data/izvori/znanje.json', 'data/posvete.json'
VRSTE = ('čovek', 'jedinica', 'događaj', 'organizacija', 'mesto', 'pojam')
REDOSLED = ('naziv', 'vrsta', 'opis', 'od', 'do', 'heroj', 'clanci', 'veze')
DATUM = re.compile(r'\d{4}(-\d\d(-\d\d)?)?')
JEZICI = ('sh', 'sr', 'hr', 'bs', 'sl', 'mk', 'en')
ORDEN_NARODNOG_HEROJA = 'Q1262166'
# izvor bez podataka ili sa očiglednom greškom; važi i posle ponovnog preuzimanja
ISPRAVKE = {
    'Q110045570': {'vrsta': 'čovek'}, 'Q110045285': {'vrsta': 'čovek'}, 'Q110045286': {'vrsta': 'čovek'},  # Wikidata stavke bez ijednog podatka
    'Q134367603': {'od': '1921-04-14', 'do': None},  # Blaže Džunov: datum rođenja upisan kao datum smrti
}
UA = {'User-Agent': 'spomeniks/1.0 (https://mudroljub.github.io/spomeniks)'}
CIRILICA = dict(zip('абвгдђежзијклљмнњопрстћуфхцчџшѓќѕѐѝ',
                    ['a', 'b', 'v', 'g', 'd', 'đ', 'e', 'ž', 'z', 'i', 'j', 'k', 'l', 'lj', 'm', 'n', 'nj', 'o', 'p', 'r', 's', 't',
                     'ć', 'u', 'f', 'h', 'c', 'č', 'dž', 'š', 'gj', 'kj', 'dz', 'e', 'i']))
# prvo naziv, jer Wikidata istu vrstu jedinice ili događaja opisuje na desetine načina
PO_NAZIVU = [
    ('jedinica', r'brigad|odred|diviz|korpus|bataljon|\bčet[ae]\b|mornarica|štab'),
    ('događaj', r'\bbitk|\bboj\b|\bborb[ae] (na|za|kod)\b|masak|pokolj|\bustan|\bvstaj|\bracij|str[ij]*eljanj|operacij|desant|\bmarš|pohod|zas[ij]*edanj|'
                r'savetovanj|savjetovanj|ofanziv|proboj|^oslobo|front\b|štrajk|demonstracij|transport|deportacij|žrtve|predaja|\bzbor\b|poboj|nesreć|kongres'),
    ('mesto', r'logor|taborišč|zatvor|bolni|pisker|tvrđav|štampari|tiskarn|strelišt|šupe|garavice'),
    ('organizacija', r'savez|partij|komitet|skupštin|sobranj|vijeć|veće|fronta|organizacij|služba|\btigr\b|skoj|zveza|vjesnik|radio'),
]


def latinica(tekst):
    def slovo(z):
        z = z[0]
        lat = CIRILICA.get(z.lower(), z)
        return lat if z.islower() or z not in z.upper() or lat == z else lat[0].upper() + lat[1:]
    return re.sub('[Ѐ-џ]', slovo, tekst or '')


def datum(vrednosti):
    """Datum koji podržavaju sve vrednosti istog ranga: kad se dan razlikuje, ostaju mesec ili samo godina."""
    rang = [v for v in vrednosti if v[2] == 'p'] or vrednosti
    tacni = [v[0].lstrip('+')[:{11: 10, 10: 7, 9: 4}[v[1]]] for v in rang if v[1] in (9, 10, 11) and v[0][0] == '+']
    if not tacni: return None
    najtacniji = max(map(len, tacni))
    delovi = [d.split('-') for d in set(tacni) if len(d) == najtacniji]
    zajednicki = []
    for deo in zip(*delovi):
        if len(set(deo)) > 1: break
        zajednicki.append(deo[0])
    return '-'.join(zajednicki) or None


def bez_sablona(tekst):
    tekst = re.sub(r'(?s)<!--.*?-->|<ref[^>/]*/>|<ref.*?</ref>', '', tekst)
    while (kraci := re.sub(r'(?s)\{\{[^{}]*\}\}|\{\|(?:(?!\{\|).)*?\|\}', '', tekst)) != tekst: tekst = kraci
    return re.sub(r'\[\[[^\]|:]+:[^\]]*\.(?:jpe?g|png|svg|gif|tiff?)[^\n]*', '', tekst, flags=re.I)


def opis_iz_uvoda(tekst):
    """Ko je ili šta je to, iz prve rečenice članka: deo posle imena i datuma u zagradi."""
    # red koji počinje uspravnom crtom je ostatak tabele čiji šablon nije pravilno zatvoren
    m = re.search(r"^(?![|{!]|.*\|\w+ *=)[^\n]*?'''.+?'''(.*)", bez_sablona(tekst), re.S | re.M)
    if not m: return None
    r = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', m[1].split('\n\n')[0])
    r = re.sub(r"'{2,}|<[^>]+>|\[https?:\S+ ?|\]", '', r)
    while (kraci := re.sub(r'\([^()]*\)', '', r)) != r: r = kraci
    r = re.sub(r'\s+([,.;])', r'\1', re.sub(r'\s+', ' ', r)).strip()
    r = re.sub(r'^\([^()]*?[–—][^,()]*, ', '', r)  # zagrada sa datumima koju članak nije zatvorio
    r = re.split(r'(?<=[^\d\s.]{3})[.;](?: |$)', r)[0].strip(' ,.–—-')
    r = re.sub(r'^(?:je|bila?|bio|su|bili|sum|was|is|were|are|je bila?|je bio)\b(?: (?:je|bila?|bio|bili|su)\b)? ?', '', latinica(r)).strip(' ,–—-')
    if len(r) > 160: r = r[:160].rsplit(' ', 1)[0].rstrip(' ,–—-') + ' …'
    r = re.sub(r"^\W+", "", r) if not r.startswith("„") else r
    return r if len(r) > 5 else None


def heroj_po_uvodu(tekst):
    """Wikidata orden ima upisan tek kod trećine narodnih heroja, a uvod ga skoro uvek pominje."""
    t = latinica(re.sub(r"'{2,}|\[\[(?:[^\]|]*\|)?|\]\]", '', bez_sablona(tekst)))
    return bool(re.search(r'(?<!orden )(?<!ordenot )\bnarod(?:ni|en|na) heroj(?:ina)?\b|\bza narodnog heroja\b', t, re.I))


def vrsta_stavke(tvrdnje, naziv, ratni_dogadjaj=False):
    if any(v[0] == 'Q5' for v in tvrdnje.get('P31', [])) or 'P569' in tvrdnje or 'P21' in tvrdnje: return 'čovek'
    if ratni_dogadjaj: return 'događaj'
    return next((vrsta for vrsta, izraz in PO_NAZIVU if re.search(izraz, naziv, re.I)), 'pojam')


def linkovi(tekst):
    return {re.sub(r'[\s_]+', ' ', t).strip() for t in re.findall(r'\[\[([^\]|#]+)', re.sub(r'(?s)<!--.*?-->', '', tekst))}


def sazmi(q, stavka, uvod, posveta, po_clanku):
    """Zapis mreže iz preuzete Wikidata stavke i uvoda članka [jezik, tekst]. `posveta` je njen zapis iz posvete.json ili None."""
    t, clanci = stavka['c'], {j: stavka['s'][j] for j in JEZICI if j in stavka['s']}
    naziv = posveta['naziv']['sh'] if posveta else latinica(re.sub(r' \([^)]*\)$', '', next(iter(clanci.values()), '')))
    ispravka = ISPRAVKE.get(q, {})
    z = {'vrsta': ispravka.get('vrsta') or vrsta_stavke(t, naziv, bool(posveta and posveta.get('ratniDogadjaj')))}
    if not posveta: z['naziv'] = naziv
    covek = z['vrsta'] == 'čovek'
    for polje, svojstva in (('od', ('P569',) if covek else ('P580', 'P585', 'P571')), ('do', ('P570',) if covek else ('P582', 'P576'))):
        d = next((d for p in svojstva if p in t and (d := datum(t[p]))), None)
        if d: z[polje] = d
    if covek and (any(v[0] == ORDEN_NARODNOG_HEROJA for v in t.get('P166', [])) or uvod and heroj_po_uvodu(uvod[1])): z['heroj'] = True
    if clanci: z['clanci'] = clanci
    if uvod and (opis := opis_iz_uvoda(uvod[1])): z['opis'] = opis
    veze = {v[0] for p, vrednosti in t.items() if p != 'P1889' for v in vrednosti}
    if uvod: veze |= {po_clanku.get((uvod[0], n[:1].upper() + n[1:])) for n in linkovi(uvod[1])}
    z['veze'] = veze
    z.update(ispravka)
    return {k: z[k] for k in REDOSLED if z.get(k) is not None}


def spisak_imenjaka(stavka):
    """Strana koja samo nabraja imenjake: posveta sa njom ne vodi ka osobi ili jedinici."""
    return any(v[0] == 'Q4167410' for v in stavka['c'].get('P31', []))


def sredi_veze(mreza):
    """Veza ostaje samo ka stavci iz mreže, na jednoj strani: na onoj čiji je izvor pominje, a kad obe, na prvoj."""
    for q, z in mreza.items():
        veze = sorted((v for v in set(z.get('veze', ())) if v != q and v in mreza), key=lambda v: int(v[1:]))
        z['veze'] = [v for v in veze if not (int(v[1:]) < int(q[1:]) and q in mreza[v].get('veze', ()))]
        if not z['veze']: del z['veze']
    return dict(sorted(mreza.items(), key=lambda p: int(p[0][1:])))


def neispravno(mreza, posvete):
    """Greške u mreži: [(oznaka, šta ne valja)]. Prazna mreža se ne proverava, da alat radi i bez nje."""
    if not mreza: return []
    greske = [(q, 'posveta nije u mreži: python -I alati/znanje.py dopuni') for q in posvete if q not in mreza]
    for q, z in mreza.items():
        if visak := set(z) - set(REDOSLED): greske.append((q, f'nepoznata polja {sorted(visak)}'))
        if z.get('vrsta') not in VRSTE: greske.append((q, f"nepoznata vrsta {z.get('vrsta')}"))
        if (q in posvete) == ('naziv' in z): greske.append((q, f'naziv se čuva samo na jednom mestu, ovde ili u posvete.json: python -I alati/znanje.py dopuni {q}'))
        if any(p in z and not DATUM.fullmatch(z[p]) for p in ('od', 'do')): greske.append((q, 'datum nije GGGG, GGGG-MM ili GGGG-MM-DD'))
        elif 'od' in z and 'do' in z and z['do'][:len(z['od'])] < z['od'][:len(z['do'])]: greske.append((q, 'kraj pre početka'))
        if z.get('heroj', True) is not True or 'heroj' in z and z.get('vrsta') != 'čovek': greske.append((q, 'heroj je samo čovek, i samo true'))
        if any(v == q or v not in mreza or q in mreza[v].get('veze', ()) for v in z.get('veze', ())): greske.append((q, 'veza ka sebi, van mreže ili upisana na obe strane'))
    return greske


def _pozovi(domen, **upit):
    podaci = urllib.parse.urlencode({'format': 'json', 'formatversion': '2', **upit}).encode()
    with urllib.request.urlopen(urllib.request.Request(f'https://{domen}/w/api.php', data=podaci, headers=UA), timeout=60) as r:
        return json.load(r)


def _po_pedeset(spisak, pauza):
    for k in range(0, len(spisak), 50):
        if k: time.sleep(pauza)
        yield spisak[k:k + 50]


def preuzmi(oznake):
    """Stavke i uvodi članaka, po pedeset u zahtevu. Na grešku servera staje, bez ponavljanja."""
    stavke, uvodi = {}, {}
    for deo in _po_pedeset(oznake, 10):
        for q, e in _pozovi('www.wikidata.org', action='wbgetentities', ids='|'.join(deo), props='claims|sitelinks')['entities'].items():
            t = collections.defaultdict(list)
            for p, tvrdnje in e.get('claims', {}).items():
                for x in tvrdnje:
                    v = x['mainsnak'].get('datavalue', {}).get('value')
                    if x['rank'] != 'deprecated' and isinstance(v, dict) and ('time' in v or v.get('entity-type') == 'item'):
                        t[p].append([v.get('id') or v['time'], v.get('precision'), x['rank'][0]])
            stavke[q] = {'c': dict(t), 's': {j: e['sitelinks'][f'{j}wiki']['title'] for j in JEZICI if f'{j}wiki' in e.get('sitelinks', {})}}
    po_jeziku = collections.defaultdict(list)
    for q, s in stavke.items():
        if s['s']: po_jeziku[next(iter(s['s']))].append((q, next(iter(s['s'].values()))))
    for jezik, clanci in po_jeziku.items():
        for deo in _po_pedeset(clanci, 4):
            strane = _pozovi(f'{jezik}.wikipedia.org', action='query', prop='revisions', rvprop='content', rvslots='main', rvsection='0',
                             titles='|'.join(t for _, t in deo))['query']['pages']
            tekst = {s['title']: s['revisions'][0]['slots']['main']['content'] for s in strane if s.get('revisions')}
            uvodi.update({q: [jezik, tekst[t]] for q, t in deo if t in tekst})
    return stavke, uvodi


def ucitaj(putanja):
    if not os.path.exists(putanja): return {}
    with open(putanja, encoding='utf-8') as f:
        return json.load(f)


def upisi(stavke, uvodi):
    """Dodaje ili osvežava stavke u mreži; ostale čuva, a vezama između starih i novih dodaje samo ono što novi izvori pominju."""
    for q in [q for q, s in stavke.items() if spisak_imenjaka(s)]:
        print(f'{q} je spisak imenjaka, a ne članak o jednoj stavci: nađi pravi članak ili ukloni posvetu.')
        stavke = {k: s for k, s in stavke.items() if k != q}
    with zakljucani_podaci():
        mreza, posvete = ucitaj(ZNANJE), ucitaj(POSVETE)
        po_clanku = {(j, n): q for q, z in mreza.items() for j, n in z.get('clanci', {}).items()}
        po_clanku.update({(j, n): q for q, s in stavke.items() for j, n in s['s'].items()})
        for q, s in stavke.items(): mreza[q] = sazmi(q, s, uvodi.get(q), posvete.get(q), po_clanku)
        for q, z in mreza.items():
            if q in posvete: z.pop('naziv', None)
        upisi_json(ZNANJE, sredi_veze(mreza))
    return len(stavke)


class Mreza:
    def __init__(self):
        self.znanje, posvete = ucitaj(ZNANJE), ucitaj(POSVETE)
        self.stavke = {q: {**z, 'naziv': posvete[q]['naziv']['sh'] if q in posvete else z['naziv']} for q, z in self.znanje.items()}
        self.veze = collections.defaultdict(set)
        for q, z in self.stavke.items():
            for v in z.get('veze', ()):
                self.veze[q].add(v); self.veze[v].add(q)
        self.spomenici = collections.defaultdict(list)
        for skup, spisak in (('', ucitaj_bazu()), ('bez lokacije', ucitaj_bez_lokacije()), ('arhiva', ucitaj_arhivu())):
            for s in spisak:
                for q in s['posveta'] if isinstance(s.get('posveta'), list) else (): self.spomenici[q].append((skup, s))

    def trazi(self, tekst):
        if tekst in self.stavke: return [tekst]
        reci = norm(tekst).split()
        polja = {q: norm(' '.join([z['naziv'], *z.get('clanci', {}).values()])) for q, z in self.stavke.items()}
        return [q for q, p in polja.items() if all(r in p for r in reci)]

    def red(self, q):
        z = self.stavke[q]
        vreme = '–'.join(z.get(p, '?') for p in ('od', 'do')) if 'do' in z else z.get('od', '')
        return f"{z['naziv']} [{q}] {z['vrsta']}{', narodni heroj' if z.get('heroj') else ''}{f', {vreme}' if vreme else ''}"

    def ispisi(self, q):
        z = self.stavke[q]
        print(self.red(q))
        if z.get('opis'): print('  ', z['opis'])
        if z.get('clanci'): print('   članci:', ', '.join(f'{j}: {n}' for j, n in z['clanci'].items()))
        for v in sorted(self.veze[q], key=lambda v: (VRSTE.index(self.stavke[v]['vrsta']), self.stavke[v]['naziv'])): print('   veza:', self.red(v))
        for skup, s in self.spomenici[q]: print('   spomenik:', s['naziv'], '|', s['mesto'], '|', s['id'], f'({skup})' if skup else '')


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('tekst', nargs='*'); p.add_argument('--broj', type=int, default=15)
    a = p.parse_args()
    if a.tekst[:1] == ['dopuni']:
        oznake = list(dict.fromkeys([q for q in a.tekst[1:] if re.fullmatch(r'Q\d+', q)] + [q for q in ucitaj(POSVETE) if q not in ucitaj(ZNANJE)]))
        return print('Dopunjeno:', upisi(*preuzmi(oznake)) if oznake else 0)
    m = Mreza()
    if a.tekst:
        nadjeni = m.trazi(' '.join(a.tekst))
        for q in nadjeni[:a.broj]: m.ispisi(q)
        if len(nadjeni) > a.broj: print(f'… još {len(nadjeni) - a.broj}; suzi pretragu ili zadaj --broj')
        if not nadjeni: print('Nema u mreži. Oznaku nađi na Wikidati, pa: python -I alati/znanje.py dopuni Q…')
    else: print({v: sum(z['vrsta'] == v for z in m.stavke.values()) for v in VRSTE}, 'veza', sum(len(v) for v in m.veze.values()) // 2)


if __name__ == '__main__':
    main()
