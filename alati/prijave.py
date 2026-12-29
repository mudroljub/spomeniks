"""Dopune čitalaca iz mejla: python -I alati/prijave.py [folder ili fajl.eml ...] (podrazumevano Downloads)

U Gmailu na mejlu „Dopuna podataka: …“ izaberi „Preuzmi poruku“. Alat nađe takve .eml fajlove, prepozna spomenik po linku iz
mejla, pokaže staro i novo i posle jedne potvrde upiše fotografiju, natpis, godinu i autora. Podatak čitaoca zamenjuje naš, jer
čovek na terenu ima bolji uvid; stara vrednost ostaje u data/provere/odluke.json. Tekst iz „Ostalo“ i van polja samo ispisuje. Preuzete fajlove ne menja i ne briše.
"""
import datetime, email, email.policy, hashlib, json, math, os, re, shutil, subprocess, sys, tempfile
from html.parser import HTMLParser
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored alata
from zapis import putanja_slike, sacuvaj_bazu, ucitaj_bazu, ucitaj_bez_lokacije, upisi_json, zakljucani_podaci

ODLUKE = 'data/provere/odluke.json'
TEKSTOVI, RUSKI_TEKSTOVI = 'src/utils/jezik.js', 'data/prevodi-ru-ui.json'
LINK = r'https://mudroljub\.github\.io/spomeniks/#([a-z0-9-]+)'
# mejl iz starijeg izdanja aplikacije umesto linka na spomenik ima tačku
LINK_TACKE = r'maps\?q=(-?\d+(?:\.\d+)?)(?:,|%2C)(-?\d+(?:\.\d+)?)'
POLJA = {'natpis': 'prijavaNatpis', 'godina': 'prijavaGodina', 'autor': 'prijavaAutor'}
GODINA = r'\d{4}(-\d{4})?|(pre|posle|oko) \d{4}|\d{3}0-ih'
BEZ_ZATVARANJA = {'br', 'img', 'hr', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'base', 'source'}
BLOKOVI = {'div', 'p', 'li', 'ul', 'ol', 'tr', 'table', 'h1', 'h2', 'h3'}


def oznake(kljuc):
    """Tekst na svim jezicima, iz istih izvora iz kojih aplikacija sastavlja mejl."""
    with open(TEKSTOVI, encoding='utf-8') as f:
        nadjeno = re.search(rf"^  {kljuc}: {{sh: '([^']+)', en: '([^']+)'}}", f.read(), re.M)
    if not nadjeno: raise ValueError(f'{kljuc} nije u {TEKSTOVI}')
    with open(RUSKI_TEKSTOVI, encoding='utf-8') as f: return [*nadjeno.groups(), json.load(f)['tekstovi'][kljuc]]


class Tekst(HTMLParser):
    """Tekst HTML mejla sa pravim redovima, bez citirane prepiske i potpisa. Običan tekst mejla ne valja: Gmail u njemu prelama redove."""
    def __init__(self):
        super().__init__()
        self.tekst, self.preskoci = '', 0

    def novi_red(self):
        if self.tekst and not self.tekst.endswith('\n'): self.tekst += '\n'

    def handle_starttag(self, tag, atributi):
        if tag in BEZ_ZATVARANJA:
            if tag == 'br' and not self.preskoci: self.tekst += '\n'
            return
        klasa = dict(atributi).get('class') or ''
        if self.preskoci or tag in ('style', 'script', 'title', 'blockquote') or re.search('gmail_(quote|signature|attr)', klasa):
            self.preskoci += 1
        elif tag in BLOKOVI:
            self.novi_red()

    def handle_endtag(self, tag):
        if tag in BEZ_ZATVARANJA: return
        if self.preskoci: self.preskoci -= 1
        elif tag in BLOKOVI: self.novi_red()

    def handle_data(self, tekst):
        if not self.preskoci: self.tekst += re.sub(r'\s+', ' ', tekst)


def sredi(tekst):
    tekst = '\n'.join(' '.join(red.split()) for red in tekst.split('\n'))
    tekst = ''.join(z for z in tekst if z == '\n' or z.isprintable())
    return re.sub(r'\n{3,}', '\n\n', tekst).strip()


def tekst_poruke(poruka):
    deo = poruka.get_body(('html', 'plain'))
    if not deo: return ''
    if deo.get_content_type() == 'text/plain':
        return sredi('\n'.join(red for red in deo.get_content().splitlines() if not red.startswith('>')))
    citac = Tekst()
    citac.feed(deo.get_content())
    citac.close()
    return sredi(citac.tekst)


def vrsta_slike(b):
    """Po sadržaju, ne po imenu: iz tuđeg mejla ImageMagick dobija samo obične fotografije."""
    if b[:3] == b'\xff\xd8\xff': return 'jpeg'
    if b[:8] == b'\x89PNG\r\n\x1a\n': return 'png'
    if b[:4] == b'RIFF' and b[8:12] == b'WEBP': return 'webp'
    if b[4:8] == b'ftyp' and b[8:12] in (b'heic', b'heix', b'mif1', b'msf1'): return 'heic'


def fotografije(poruka):
    slike = []
    for deo in poruka.walk():
        if deo.is_multipart() or deo.get_content_maintype() == 'text': continue
        sadrzaj = deo.get_payload(decode=True) or b''
        # manje od 30 KB su ikonice iz potpisa
        if len(sadrzaj) > 30_000 and vrsta_slike(sadrzaj): slike.append(sadrzaj)
    return slike


def razdvoji(tekst):
    """Vrednosti polja i ostatak teksta. „Tekst:“ je isto što i natpis, jer ga čitaoci tako pišu."""
    pocetak = {o.casefold(): polje for polje, kljuc in {**POLJA, 'ostalo': 'prijavaOstalo'}.items() for o in oznake(kljuc)} | {'tekst': 'natpis'}
    sablon = [o.casefold() for kljuc in ('prijavaNaziv', 'prijavaLokacija', 'prijavaOpciono', 'prijavaDopunaUputstvo') for o in oznake(kljuc)]
    redovi, ostatak, polje = {p: [] for p in POLJA}, [], None
    for red in tekst.split('\n'):
        oznaka, dvotacka, vrednost = red.partition(':')
        if dvotacka and oznaka.strip().casefold() in pocetak:
            polje = pocetak[oznaka.strip().casefold()]
            if vrednost.strip(): (ostatak if polje == 'ostalo' else redovi[polje]).append(vrednost.strip())
        elif red.casefold().startswith(tuple(sablon)) or re.match(LINK, red) or red.startswith('https://www.google.com/maps?q='):
            polje = None
            continue
        elif polje == 'natpis':
            redovi[polje].append(red)
            continue
        else:
            ostatak.append(red)
            continue
        if polje != 'natpis': polje = None  # godina i autor su u jednom redu
    vrednosti = {p: sredi('\n'.join(r)) for p, r in redovi.items()}
    vrednosti['godina'] = vrednosti['godina'].rstrip('.').replace('–', '-')
    if vrednosti['godina'] and not re.fullmatch(GODINA, vrednosti['godina']):
        ostatak.append('Godina: ' + vrednosti.pop('godina'))
    return {p: v for p, v in vrednosti.items() if v}, sredi('\n'.join(ostatak))


def procitaj(putanja):
    """Prijava iz .eml fajla, ili None kad mejl nije dopuna."""
    with open(putanja, 'rb') as f: sirovo = f.read()
    poruka = email.message_from_bytes(sirovo, policy=email.policy.default)
    naslov = str(poruka['subject'] or '')
    dopuna = next((o for o in oznake('prijavaDopuna') if o in naslov), None)
    if not dopuna: return None
    tekst = tekst_poruke(poruka)
    deo = poruka.get_body(('html', 'plain'))
    # u odgovoru na raniji mejl link je samo u citatu
    ceo_tekst = tekst + '\n' + (deo.get_content() if deo else '')
    link, tacka = re.search(LINK, ceo_tekst), re.search(LINK_TACKE, ceo_tekst)
    adrese = poruka['from'].addresses if poruka['from'] else ()
    ime = sredi(adrese[0].display_name) if adrese else ''
    if '@' in ime: ime = ''
    vrednosti, ostatak = razdvoji(tekst)
    return {
        'sha256': hashlib.sha256(sirovo).hexdigest(),
        'id': link[1] if link else None,
        'tacka': (float(tacka[1]), float(tacka[2])) if tacka else None,
        'naziv': naslov.split(dopuna, 1)[1].lstrip(': ').strip(),
        'ime': (ime.title() if ime == ime.lower() else ime) or 'Čitalac',
        'datum': poruka['date'].datetime.date().isoformat() if poruka['date'] and poruka['date'].datetime else None,
        'vrednosti': vrednosti, 'ostatak': ostatak, 'slike': fotografije(poruka),
    }


def metara(tacka, k):
    return math.hypot((k['lat'] - tacka[0]) * 111_320, (k['lng'] - tacka[1]) * 111_320 * math.cos(math.radians(tacka[0])))


def nadji(prijava, zapisi, polje='koordinate'):
    """Spomenik iz mejla, po ID-ju; bez njega po tački, a pošto ona može biti starija, u krugu od 200 m odlučuje naziv."""
    if prijava['id']: return next((s for s in zapisi if s['id'] == prijava['id']), None)
    if not prijava['tacka']: return None
    isti_naziv = lambda s: prijava['naziv'] in (s.get('naziv'), s.get('mesto'))
    udaljeni = [(metara(prijava['tacka'], s[polje]), s) for s in zapisi if polje in s]
    na_tacki = [s for m, s in udaljeni if m < 1]
    if len(na_tacki) != 1:
        na_tacki = [s for s in na_tacki or [s for m, s in udaljeni if m < 200] if isti_naziv(s)]
    return na_tacki[0] if len(na_tacki) == 1 else None


def isto(a, b):
    """Razlika samo u veličini slova, znacima i razmacima nije nov podatak."""
    svedi = lambda t: re.sub(r'\W+', '', str(t).casefold().replace('đ', 'dj'))
    return svedi(a) == svedi(b)


def pripremi_sliku(sadrzaj, izlaz):
    """400 px širine, uspravno, bez metapodataka (u njima je i GPS čitaoca); ostaje samo ICC profil boja."""
    subprocess.run(['magick', vrsta_slike(sadrzaj) + ':-', '-auto-orient', '-resize', '400x>', '-quality', '75', '+profile', '!icc,*', 'webp:' + izlaz],
                   input=sadrzaj, check=True)
    sirina, visina = map(int, subprocess.check_output(['magick', 'identify', '-format', '%w %h', izlaz]).split())
    return round(sirina / visina, 3)


def upisi(id_, staro, novo, slika, prijava, sha_slike):
    with zakljucani_podaci():
        baza = ucitaj_bazu()
        zapis = next((s for s in baza if s['id'] == id_), None)
        if not zapis or any(zapis.get(p) != staro.get(p) for p in novo):
            raise RuntimeError(f'{id_}: zapis je u međuvremenu promenjen; pokreni alat ponovo.')
        with open(ODLUKE, encoding='utf-8') as f: odluke = json.load(f)
        if slika:
            shutil.copyfile(slika, putanja_slike(zapis))
            novo = {**novo, 'slikaIzvor': None}  # stari link vodi na staru fotografiju
        pre = {p: zapis.get(p) for p in novo if p != 'slikaOdnos' and zapis.get(p) != novo[p]}
        for polje, vrednost in novo.items():
            if vrednost is None: zapis.pop(polje, None)
            else: zapis[polje] = vrednost
        sacuvaj_bazu(baza)
        danas = datetime.date.today().isoformat()
        kljuc = f'{id_}-prijava-{danas}'
        ponovljeno = sum(str(o.get('odluka', '')).startswith(kljuc) for o in odluke)
        odluke.append({
            'odluka': kljuc + (f'-{ponovljeno + 1}' if ponovljeno else ''), 'datum': danas, 'ishod': 'dopunjen zapis',
            'izvori': [f"Prijava korisnika {prijava['datum'] or danas}"],
            'izmene': {id_: {'pre': pre, 'posle': {p: novo[p] for p in pre}}},
            'granice': 'Upisano iz prijave alatom prijave.py, uz potvrdu korisnika; licenca fotografije nije navedena.' if slika
                       else 'Upisano iz prijave alatom prijave.py, uz potvrdu korisnika.',
            'prijavaSha256': prijava['sha256'],
            **({'materijali': [{'sha256': sha_slike}]} if slika else {}),
        })
        upisi_json(ODLUKE, odluke)


def pitaj(pitanje):
    try: return input(pitanje + ' [d/n] ').strip().casefold() in ('d', 'da')
    except EOFError: return False


def otvori(slika):
    if sys.stdin.isatty() and hasattr(os, 'startfile'): os.startfile(os.path.abspath(slika))


def izaberi_sliku(slike, folder):
    """Priprema i otvara fotografije; vraća (putanja, odnos, sha256) izabrane."""
    pripremljene = []
    for i, sadrzaj in enumerate(slike, 1):
        izlaz = os.path.join(folder, f'{i}.webp')
        pripremljene.append((izlaz, pripremi_sliku(sadrzaj, izlaz), hashlib.sha256(sadrzaj).hexdigest()))
        otvori(izlaz)
    if len(pripremljene) == 1: return pripremljene[0]
    try: broj = input(f'  Koja fotografija (1-{len(pripremljene)}, prazno za nijednu)? ').strip()
    except EOFError: broj = ''
    return pripremljene[int(broj) - 1] if broj.isdigit() and 1 <= int(broj) <= len(pripremljene) else None


def obradi(prijava, spomenik, poznate_slike, folder):
    """Pokaže novo, pita i upiše. Vraća True kad je nešto upisano."""
    print(f"\n{spomenik['naziv']}, {spomenik.get('mesto', '')} ({spomenik['id']}), šalje {prijava['ime']}")
    if prijava['ostatak']: print('  Ostalo, ne upisuje se:\n    ' + prijava['ostatak'].replace('\n', '\n    '))
    novo = {}
    for polje, vrednost in prijava['vrednosti'].items():
        staro = spomenik.get(polje)
        if staro and isto(staro, vrednost): continue
        if staro: print(f'  {polje}, staro: ' + staro.replace('\n', '\n    '))
        print(f'  {polje}, novo: ' + vrednost.replace('\n', '\n    '))
        novo[polje] = vrednost
    slika = None
    nove_slike = [s for s in prijava['slike'] if hashlib.sha256(s).hexdigest() not in poznate_slike]
    if nove_slike and spomenik.get('slika'):
        otvori(spomenik['slika'])
        print(f"  slika, staro: {spomenik.get('slikaPotpis', 'bez potpisa')}")
    if nove_slike and (izabrana := izaberi_sliku(nove_slike, folder)):
        slika, odnos, sha_slike = izabrana
        novo |= {'slika': putanja_slike(spomenik), 'slikaOdnos': odnos, 'slikaPotpis': f"{prijava['ime']}, fotografija iz korisničke prijave"}
        print(f"  slika, novo: {novo['slikaPotpis']}")
    if not novo:
        print('  Nema ničeg novog za upis.')
        return False
    if not pitaj('  Upisati?'): return False
    upisi(spomenik['id'], spomenik, novo, slika, prijava, sha_slike if slika else None)
    return True


def folder_preuzimanja():
    """Downloads prijavljenog korisnika, i kad je premešten ili drugačije nazvan."""
    podrazumevan = os.path.expanduser('~/Downloads')
    if sys.platform == 'win32':
        import winreg
        try:
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r'Software\Microsoft\Windows\CurrentVersion\Explorer\User Shell Folders') as kljuc:
                return os.path.expandvars(winreg.QueryValueEx(kljuc, '{374DE290-123F-4565-9164-39C4925E467B}')[0])  # oznaka foldera Downloads
        except FileNotFoundError:  # nije premeštan
            return podrazumevan
    if shutil.which('xdg-user-dir'):
        return subprocess.check_output(['xdg-user-dir', 'DOWNLOAD'], text=True).strip() or podrazumevan
    return podrazumevan


def eml_fajlovi(putanje):
    for putanja in putanje:
        if os.path.isdir(putanja): yield from sorted(os.path.join(putanja, f) for f in os.listdir(putanja) if f.lower().endswith('.eml'))
        elif os.path.isfile(putanja): yield putanja


def main(putanje):
    sys.stdout.reconfigure(encoding='utf-8')
    upisano, prijava_ima, neuspeh = False, False, False
    putanje = putanje or [folder_preuzimanja()]
    for putanja in eml_fajlovi(putanje):
        prijava = procitaj(putanja)
        if not prijava: continue
        with open(ODLUKE, encoding='utf-8') as f: odluke = json.load(f)
        if any(o.get('prijavaSha256') == prijava['sha256'] for o in odluke): continue
        prijava_ima = True
        spomenik = nadji(prijava, ucitaj_bazu())
        if not spomenik:
            bez = nadji(prijava, ucitaj_bez_lokacije(), 'naselje')
            print(f"\n{prijava['naziv']}: " + (f"{bez['id']} nema lokaciju, pa se ne dopunjuje ovim alatom." if bez else 'spomenik nije nađen.') + f' ({putanja})')
            continue
        poznate = {m.get('sha256') for o in odluke for m in o.get('materijali') or [] if isinstance(m, dict)}
        with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as folder:
            try: upisano |= obradi(prijava, spomenik, poznate, folder)
            except (RuntimeError, subprocess.CalledProcessError) as e:  # jedna neispravna prijava ne zaustavlja ostale
                neuspeh = True
                print(f'  Nije upisano: {e}')
    if not prijava_ima:
        print(f"Nema novih prijava u: {', '.join(putanje)}\nAko je mejl sačuvan drugde, dodaj putanju: npm run prijave -- \"putanja\"")
    if not upisano: return int(neuspeh)
    alati = os.path.dirname(os.path.abspath(__file__))
    subprocess.run([sys.executable, '-I', os.path.join(alati, 'male_slike.py')], check=True, stdout=subprocess.DEVNULL)
    provera = subprocess.run([sys.executable, '-I', '-B', os.path.join(alati, 'integritet.py')], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if provera.returncode: print('\nIntegritet ne prolazi:\n' + provera.stdout + provera.stderr)
    return provera.returncode or int(neuspeh)


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
