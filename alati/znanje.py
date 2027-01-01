"""Mreža znanja projekta: ljudi, jedinice, događaji i organizacije iz NOB-a, sa datumima i vezama, bez interneta.

    python -I alati/znanje.py <ime ili Q-id>        # sve što znamo, povezane stavke i naši spomenici
    python -I alati/znanje.py dopuni [Q-id …]       # preuzima navedene stavke i posvete kojih u mreži nema (Wikidata, Vikipedija)

Podaci su u data/izvori/znanje.json, po Wikidata oznaci. Naziv i link stavke koja je posveta nekog spomenika čuva samo
data/posvete.json, jer ih prikazuje aplikacija. `veze` su [vrsta odnosa, oznaka] ili [vrsta, oznaka, od, do]; čuvaju se na
jednoj strani, a čitaju u oba smera."""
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
# vrsta odnosa: (čija je veza, ka čemu vodi, kako se čita odavde, kako se čita sa druge strane)
ODNOSI = {
    'komandant': (('čovek',), ('jedinica',), 'komandant jedinice', 'komandant'),
    'borac': (('čovek',), ('jedinica',), 'borac jedinice', 'borac'),
    'član': (('čovek',), ('organizacija', 'jedinica'), 'član', 'član'),
    'učesnik': (('čovek', 'jedinica'), ('događaj',), 'učesnik događaja', 'učesnik'),
    'zatočen': (('čovek',), ('mesto',), 'zatočen u', 'zatočen'),
    'umro': (('čovek',), ('mesto',), 'mesto smrti', 'tu umro'),
    'supružnik': (('čovek',), ('čovek',), 'supružnik', 'supružnik'),
    'brat ili sestra': (('čovek',), ('čovek',), 'brat ili sestra', 'brat ili sestra'),
    'roditelj': (('čovek',), ('čovek',), 'dete', 'roditelj'),
    'rođak': (('čovek',), ('čovek',), 'rođak', 'rođak'),
    'nazvan': (('jedinica',), ('čovek',), 'nosi ime', 'po njemu nazvana'),
    'deo': (VRSTE, VRSTE, 'deo', 'obuhvata'),
    'pominje': (VRSTE, VRSTE, 'pominje', 'pominje ga'),  # izvor jedne stavke pominje drugu, a odnos nije poznat
}
# par koji izvor netačno povezuje; ne vraća se ni posle ponovnog preuzimanja
POGRESNE_VEZE = {frozenset(('Q11117229', 'Q2347039'))}  # Kosmajski odred nije bio u Šestoj ličkoj diviziji
UZAJAMNI = ('supružnik', 'brat ili sestra', 'rođak')
# Wikidata svojstvo: (vrsta odnosa, da li je stavka čije je svojstvo na drugom kraju veze)
SVOJSTVA = {
    'P598': ('komandant', False), 'P4791': ('komandant', True), 'P7779': ('borac', False), 'P241': ('borac', False), 'P945': ('borac', False),
    'P463': ('član', False), 'P102': ('član', False),
    'P607': ('učesnik', False), 'P1344': ('učesnik', False), 'P710': ('učesnik', True), 'P2632': ('zatočen', False), 'P20': ('umro', False),
    'P26': ('supružnik', False), 'P3373': ('brat ili sestra', False), 'P1038': ('rođak', False),
    'P40': ('roditelj', False), 'P22': ('roditelj', True), 'P25': ('roditelj', True), 'P138': ('nazvan', False), 'P361': ('deo', False), 'P527': ('deo', True), 'P749': ('deo', False),
}
# kategorije srpske Vikipedije čiji se naziv ne poklapa sa nazivom članka o jedinici ili organizaciji
KATEGORIJE = {
    'Борци Треће пролетерске бригаде': ('borac', 'Трећа пролетерска санџачка ударна бригада'),
    'Борци Четврте пролетерске бригаде': ('borac', 'Четврта пролетерска црногорска ударна бригада'),
    'Борци Пете пролетерске бригаде': ('borac', 'Пета пролетерска црногорска ударна бригада'),
    'Борци Шесте пролетерске бригаде': ('borac', 'Шеста пролетерска источнобосанска ударна бригада'),
    'Чланови Врховног штаба НОВЈ': ('član', 'Врховни штаб НОВ и ПОЈ'),
    'Учесници Шпанског грађанског рата': ('učesnik', 'Шпански грађански рат'),
    'Учесници Априлског рата': ('učesnik', 'Априлски рат'),
    'Чланови Централног одбора АФЖ': ('član', 'Антифашистички фронт жена'),
    'Чланови Централног комитета КПЈ': ('član', 'Савез комуниста Југославије'),
    'Чланови Централног комитета СКЈ': ('član', 'Савез комуниста Југославије'),
    'Чланови Централног комитета КП/СК Србије': ('član', 'Савез комуниста Србије'),
    'Чланови Централног комитета КП/СК Словеније': ('član', 'Савез комуниста Словеније'),
    'Чланови Централног комитета КП/СК Црне Горе': ('član', 'Савез комуниста Црне Горе'),
    'Чланови Централног комитета КП/СК Босне и Херцеговине': ('član', 'Савез комуниста Босне и Херцеговине'),
    'Чланови Централног комитета КП/СК Хрватске': ('član', 'Савез комуниста Хрватске'),
    'Чланови Централног комитета КП/СК Македоније': ('član', 'Савез комуниста Македоније'),
    'Бањички логораши': ('zatočen', 'Логор Бањица'),
}
# izvor bez podataka ili sa očiglednom greškom; važi i posle ponovnog preuzimanja
ISPRAVKE = {
    'Q110045570': {'vrsta': 'čovek'}, 'Q110045285': {'vrsta': 'čovek'}, 'Q110045286': {'vrsta': 'čovek'},  # Wikidata stavke bez ijednog podatka
    'Q12757672': {'vrsta': 'događaj'}, 'Q8030830': {'vrsta': 'organizacija'}, 'Q12284195': {'vrsta': 'mesto'},  # naziv vara: pohod brigada, front žena, logor Krsto Pole
    'Q3541457': {'do': '1943-04-12'},  # Stjepan Abrlić: dan pogibije sa spomenika u Lisoviću, Wikidata ima samo godinu
    'Q135594466': {'do': '1944-07-04', 'opis': 'sudija iz Valjeva i politički komesar partizanskog bataljona'},  # Andra Savčić: ploča na spomeniku daje dan smrti, a Wikidata samo godinu
    'Q134367603': {'od': '1921-04-14', 'do': None},  # Blaže Džunov: datum rođenja upisan kao datum smrti
    # Wikidata ne kaže da je čovek; godine su sa naših spomenika i iz članaka
    'Q97215745': {'vrsta': 'čovek', 'od': '1924', 'do': '1944'},
    'Q85999571': {'vrsta': 'čovek', 'do': '1944-01-14'},
    'Q97216329': {'vrsta': 'čovek'},
    'Q135485818': {'vrsta': 'čovek'},
    'Q104436521': {'vrsta': 'čovek', 'od': '1913', 'do': '1942'},
    'Q124076203': {'vrsta': 'čovek', 'do': '1943'},
    'Q97216192': {'vrsta': 'čovek', 'od': '1922', 'do': '1942'},
    'Q85998102': {'vrsta': 'čovek'},
    # uvod članka je na makedonskom ili ne kaže ko je osoba
    'Q110135066': {'opis': 'makedonska radnica, organizatorka radničkog i omladinskog pokreta i borac Veleškog partizanskog odreda „Dimitar Vlahov“'},
    'Q12287800': {'opis': 'makedonski partizan i potpukovnik NOVJ'},
    'Q12290184': {'opis': 'jugoslovenski komunista poreklom iz Crne Gore, učesnik NOB-a u Makedoniji'},
    'Q16081219': {'opis': 'komunista i učesnik Narodnooslobodilačke borbe iz Tuzi'},
    'Q20310177': {'opis': 'učesnik Narodnooslobodilačke borbe i narodni heroj Jugoslavije'},
}
PAUZA_VIKIPEDIJE = 10  # na 3,5 s srpska Vikipedija posle dvadesetak zahteva vraća 429
UA = {'User-Agent': 'spomeniks/1.0 (https://mudroljub.github.io/spomeniks)'}
CIRILICA = dict(zip('абвгдђежзијклљмнњопрстћуфхцчџшѓќѕѐѝ',
                    ['a', 'b', 'v', 'g', 'd', 'đ', 'e', 'ž', 'z', 'i', 'j', 'k', 'l', 'lj', 'm', 'n', 'nj', 'o', 'p', 'r', 's', 't',
                     'ć', 'u', 'f', 'h', 'c', 'č', 'dž', 'š', 'gj', 'kj', 'dz', 'e', 'i']))
# prvo naziv, jer Wikidata istu vrstu jedinice ili događaja opisuje na desetine načina
PO_NAZIVU = [
    ('jedinica', r'brigad|odred|diviz|korpus|bataljon|\bčet[ae]\b|mornarica|štab|\barmija\b|oslobodilačka vojska'),
    ('događaj', r'\bbitk|\bboj\b|\bborb[ae] (na|za|kod)\b|masak|pokolj|\bustan|\bvstaj|\bracij|str[ij]*eljanj|operacij|desant|\bmarš|pohod|zas[ij]*edanj|'
                r'savetovanj|savjetovanj|ofanziv|proboj|^oslobo|front\b|štrajk|demonstracij|transport|deportacij|žrtve|predaja|\bzbor\b|poboj|nesreć|kongres|\bnapad|\brat\b|opsad|protivudar|forsiranj|\bprodor'),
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
    return bool(re.search(r'(?<!orden )(?<!ordenot )\bnarod(?:ni|en|na) hero(?:j|ina)\b|\bza narodnog heroja\b', t, re.I))


def vrsta_stavke(tvrdnje, naziv, ratni_dogadjaj=False):
    if any(v[0] == 'Q5' for v in tvrdnje.get('P31', [])) or 'P569' in tvrdnje or 'P21' in tvrdnje: return 'čovek'
    if ratni_dogadjaj: return 'događaj'
    return next((vrsta for vrsta, izraz in PO_NAZIVU if re.search(izraz, naziv, re.I)), 'pojam')


def linkovi(tekst):
    return {re.sub(r'[\s_]+', ' ', t).strip() for t in re.findall(r'\[\[([^\]|#]+)', re.sub(r'(?s)<!--.*?-->', '', tekst))}


def koreni(naziv, bez=()):
    return frozenset(r for r in (re.sub('[аеиоу]+$', '', w) for w in naziv.lower().split()) if r not in bez)


def veza_iz_kategorije(kategorija, po_clanku):
    """(vrsta odnosa, oznaka) iz kategorije srpske Vikipedije, npr. „Борци Прве далматинске бригаде“, ili None.
    Naziv jedinice mora da se poklopi ceo: „Друге пролетерске“ nije Druga dalmatinska proleterska."""
    if kategorija in KATEGORIJE:
        vrsta, clanak = KATEGORIJE[kategorija]
        return (vrsta, po_clanku[('sr', clanak)]) if ('sr', clanak) in po_clanku else None
    if not kategorija.startswith('Борци '): return None
    trazeni = koreni(kategorija[6:])
    # „пролетерска“ u nazivu članka sme da nedostaje samo kad kategorija ima i broj i kraj, npr. „Десете херцеговачке“
    for visak in (('ударн', 'новј'), ('ударн', 'новј', 'пролетерск'))[:1 + (len(trazeni) > 2)]:
        nadjene = {q for (j, n), q in po_clanku.items() if j == 'sr' and koreni(n, visak) == trazeni}
        if len(nadjene) == 1: return 'borac', nadjene.pop()
    return None


def veze_iz_izvora(q, stavka, uvod, po_clanku):
    """Veze [ko, vrsta, sa kim, od, do] iz Wikidata tvrdnji, uvoda članka i kategorija [jezik, tekst, kategorije]."""
    veze = []
    for p, vrednosti in stavka['c'].items():
        if p == 'P1889': continue  # „nije isto što i“
        vrsta, obrnuto = SVOJSTVA.get(p, ('pominje', False))
        for v in vrednosti:
            od, do = v[3] if len(v) > 3 else (None, None)
            veze.append([v[0], vrsta, q, od, do] if obrnuto else [q, vrsta, v[0], od, do])
    if uvod:
        veze += [[q, 'pominje', po_clanku.get((uvod[0], n[:1].upper() + n[1:])), None, None] for n in linkovi(uvod[1])]
        veze += [[q, *v, None, None] for k in (uvod[2] if len(uvod) > 2 else ()) if (v := veza_iz_kategorije(k, po_clanku))]
    return veze


def sazmi(q, stavka, uvod, posveta):
    """Zapis mreže, bez veza, iz preuzete Wikidata stavke i uvoda članka. `posveta` je njen zapis iz posvete.json ili None."""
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
    z.update(ispravka)
    return {k: z[k] for k in REDOSLED if z.get(k) is not None}


def spisak_imenjaka(stavka):
    """Strana koja samo nabraja imenjake: posveta sa njom ne vodi ka osobi ili jedinici."""
    return any(v[0] == 'Q4167410' for v in stavka['c'].get('P31', []))


def red_oznake(q):
    """Po broju sa Wikidate; stavke bez njenog broja idu na kraj, po abecedi."""
    return (0, int(q[1:]), q) if q[1:].isdigit() else (1, 0, q)


def sve_veze(mreza):
    return [[q, *v, *[None] * (4 - len(v))] for q, z in mreza.items() for v in z.get('veze', ())]


def sredi_veze(mreza, veze):
    """Upisuje veze u mrežu: svaku jednom, i samo ka stavci iz mreže. Odnos koji ne odgovara vrstama stavki postaje „pominje“,
    a „pominje“ otpada kad se za isti par zna pravi odnos ili kad je već upisano sa druge strane."""
    jedinstvene = {}
    for ko, vrsta, kome, od, do in veze:
        if ko == kome or ko not in mreza or kome not in mreza or frozenset((ko, kome)) in POGRESNE_VEZE: continue
        if mreza[ko]['vrsta'] not in ODNOSI[vrsta][0] or mreza[kome]['vrsta'] not in ODNOSI[vrsta][1]: vrsta = 'pominje'
        if vrsta in UZAJAMNI: ko, kome = sorted((ko, kome), key=red_oznake)
        kljuc = (ko, vrsta, kome)
        if od or do or kljuc not in jedinstvene: jedinstvene[kljuc] = (od, do)
    poznati = {frozenset((ko, kome)) for ko, vrsta, kome in jedinstvene if vrsta != 'pominje'}
    for z in mreza.values(): z.pop('veze', None)
    redosled = list(ODNOSI)
    for ko, vrsta, kome in sorted(jedinstvene, key=lambda k: (redosled.index(k[1]), red_oznake(k[2]))):
        if vrsta == 'pominje' and (frozenset((ko, kome)) in poznati or (kome, vrsta, ko) in jedinstvene and red_oznake(kome) < red_oznake(ko)): continue
        vreme = jedinstvene[ko, vrsta, kome]
        mreza[ko].setdefault('veze', []).append([vrsta, kome, *(vreme if any(vreme) else ())])
    return dict(sorted(mreza.items(), key=lambda p: red_oznake(p[0])))


def neispravna_veza(q, v, mreza):
    if len(v) not in (2, 4) or v[0] not in ODNOSI or v[1] == q or v[1] not in mreza: return True
    if any(d is not None and not DATUM.fullmatch(d) for d in v[2:]): return True
    ko, kome = ODNOSI[v[0]][:2]
    if mreza[q].get('vrsta') not in ko or mreza[v[1]].get('vrsta') not in kome: return True
    druga_strana = [x[0] for x in mreza[v[1]].get('veze', ()) if x[1] == q]
    if v[0] == 'pominje': return bool(druga_strana) or sum(x[1] == v[1] for x in mreza[q]['veze']) > 1
    return v[0] in druga_strana or sum(x[:2] == v[:2] for x in mreza[q]['veze']) > 1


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
        if q in posvete and posvete[q].get('heroj') != z.get('heroj'): greske.append((q, f'heroj nije isti ovde i u posvete.json: python -I alati/znanje.py dopuni {q}'))
        if z.get('heroj', True) is not True or 'heroj' in z and z.get('vrsta') != 'čovek': greske.append((q, 'heroj je samo čovek, i samo true'))
        if any(neispravna_veza(q, v, mreza) for v in z.get('veze', ())): greske.append((q, 'veza nepoznate vrste, ka sebi, van mreže, između pogrešnih vrsta stavki ili upisana dva puta'))
    return greske


def _pozovi(domen, **upit):
    podaci = urllib.parse.urlencode({'format': 'json', 'formatversion': '2', **upit}).encode()
    with urllib.request.urlopen(urllib.request.Request(f'https://{domen}/w/api.php', data=podaci, headers=UA), timeout=60) as r:
        return json.load(r)


def _po_pedeset(spisak, pauza):
    for k in range(0, len(spisak), 50):
        if k: time.sleep(pauza)
        yield spisak[k:k + 50]


def _vreme_tvrdnje(tvrdnja, svojstvo):
    return datum([[v['time'], v['precision'], 'n'] for x in tvrdnja.get('qualifiers', {}).get(svojstvo, ()) if (v := x.get('datavalue', {}).get('value'))] or [['', 0, 'n']])


def preuzmi(oznake):
    """Stavke, uvodi članaka i kategorije sa srpske Vikipedije, po pedeset u zahtevu. Na grešku servera staje, bez ponavljanja."""
    stavke, uvodi = {}, {}
    for deo in _po_pedeset(oznake, 10):
        for q, e in _pozovi('www.wikidata.org', action='wbgetentities', ids='|'.join(deo), props='claims|sitelinks')['entities'].items():
            t = collections.defaultdict(list)
            for p, tvrdnje in e.get('claims', {}).items():
                for x in tvrdnje:
                    v = x['mainsnak'].get('datavalue', {}).get('value')
                    if x['rank'] != 'deprecated' and isinstance(v, dict) and ('time' in v or v.get('entity-type') == 'item'):
                        vreme = [_vreme_tvrdnje(x, k) for k in ('P580', 'P582')]
                        t[p].append([v.get('id') or v['time'], v.get('precision'), x['rank'][0], *([vreme] if any(vreme) else ())])
            stavke[q] = {'c': dict(t), 's': {j: e['sitelinks'][f'{j}wiki']['title'] for j in JEZICI if f'{j}wiki' in e.get('sitelinks', {})}}
    po_jeziku = collections.defaultdict(list)
    for q, s in stavke.items():
        if s['s']: po_jeziku[next(iter(s['s']))].append((q, next(iter(s['s'].values()))))
    for jezik, clanci in po_jeziku.items():
        for deo in _po_pedeset(clanci, PAUZA_VIKIPEDIJE):
            tekst, kategorije, nastavak = {}, collections.defaultdict(list), {}
            while nastavak is not None:
                r = _pozovi(f'{jezik}.wikipedia.org', action='query', prop='revisions|categories' if jezik == 'sr' else 'revisions', rvprop='content',
                            rvslots='main', rvsection='0', cllimit='500', clshow='!hidden', titles='|'.join(t for _, t in deo), **nastavak)
                for s in r['query']['pages']:
                    if s.get('revisions'): tekst[s['title']] = s['revisions'][0]['slots']['main']['content']
                    kategorije[s['title']] += [k['title'].split(':', 1)[1] for k in s.get('categories', ())]
                if (nastavak := r.get('continue')) is not None: time.sleep(PAUZA_VIKIPEDIJE)
            uvodi.update({q: [jezik, tekst[t], kategorije[t]] for q, t in deo if t in tekst})
    return stavke, uvodi


def ucitaj(putanja):
    if not os.path.exists(putanja): return {}
    with open(putanja, encoding='utf-8') as f:
        return json.load(f)


def oznaci_heroje(posvete, mreza):
    """Aplikacija ne učitava mrežu, pa oznaku narodnog heroja prenosi u posvete. Vraća da li je nešto izmenjeno."""
    pre = [p.get('heroj') for p in posvete.values()]
    for q, p in posvete.items():
        p.pop('heroj', None)
        if mreza.get(q, {}).get('heroj'): p['heroj'] = True
    return pre != [p.get('heroj') for p in posvete.values()]


def upisi(stavke, uvodi):
    """Dodaje ili osvežava stavke u mreži. Postojeće veze ostaju, jer potiču i iz izvora druge stavke, a nove im se dodaju."""
    for q in [q for q, s in stavke.items() if spisak_imenjaka(s)]:
        print(f'{q} je spisak imenjaka, a ne članak o jednoj stavci: nađi pravi članak ili ukloni posvetu.')
        stavke = {k: s for k, s in stavke.items() if k != q}
    with zakljucani_podaci():
        mreza, posvete = ucitaj(ZNANJE), ucitaj(POSVETE)
        po_clanku = {(j, n): q for q, z in mreza.items() for j, n in z.get('clanci', {}).items()}
        po_clanku.update({(j, n): q for q, s in stavke.items() for j, n in s['s'].items()})
        veze = sve_veze(mreza) + [v for q, s in stavke.items() for v in veze_iz_izvora(q, s, uvodi.get(q), po_clanku)]
        for q, s in stavke.items():
            mreza[q] = sazmi(q, s, uvodi.get(q), posvete.get(q))
            if mreza[q]['vrsta'] == 'pojam': print(f'{q} je upisan kao pojam: ako je čovek, jedinica ili događaj, dodaj mu vrstu u ISPRAVKE.')
        for q, z in mreza.items():
            if q in posvete: z.pop('naziv', None)
        if oznaci_heroje(posvete, mreza): upisi_json(POSVETE, posvete)
        upisi_json(ZNANJE, sredi_veze(mreza, veze))
    return len(stavke)


class Mreza:
    def __init__(self):
        self.znanje, posvete = ucitaj(ZNANJE), ucitaj(POSVETE)
        self.stavke = {q: {**z, 'naziv': posvete[q]['naziv']['sh'] if q in posvete else z['naziv']} for q, z in self.znanje.items()}
        self.veze = collections.defaultdict(list)  # (vrsta odnosa, kako se čita sa ove strane, oznaka, vreme)
        for ko, vrsta, kome, *vreme in sve_veze(self.stavke):
            _, _, odavde, sa_druge = ODNOSI[vrsta]
            self.veze[ko].append((vrsta, odavde, kome, vreme)); self.veze[kome].append((vrsta, sa_druge, ko, vreme))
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
        redosled = list(ODNOSI)
        for _, odnos, v, vreme in sorted(self.veze[q], key=lambda v: (redosled.index(v[0]), v[1], self.stavke[v[2]]['naziv'])):
            print(f"   {odnos}: {self.red(v)}{' (' + '–'.join(d or '?' for d in vreme) + ')' if any(vreme) else ''}")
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
    else: print({v: sum(z['vrsta'] == v for z in m.stavke.values()) for v in VRSTE},
               'veze', dict(collections.Counter(v[0] for z in m.stavke.values() for v in z.get('veze', ())).most_common()))


if __name__ == '__main__':
    main()
