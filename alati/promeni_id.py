# python -I alati/promeni_id.py <stari>=<novi> ...: menja ID spomenika, a time i njegov link, kad se ispostavi pogrešnim
# ID menja u svim podacima i proverama, u spiskovima u bodovanje.py i u nazivima slika; stari link se ne preusmerava
# mesta van podataka (kod, testovi, dokumenti) samo ispisuje, jer tamo ista reč ne mora biti ID
import glob, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored alata
from bodovanje import VREDNOST_VRSTE
from zapis import _zameni, ucitaj_arhivu, ucitaj_bazu, ucitaj_bez_lokacije, zakljucani_podaci

TUDJI_NAZIVI = ('data/ture.json', 'data/prevodi-ru-ui.json')  # ture i tekstovi interfejsa imaju svoje ID-jeve
NISU_ID = ('opstina', 'opis', 'oblik')
SPISKOVI = 'alati/bodovanje.py'
SLIKE = ('slike/spomenici/{}.webp', 'slike/male/{}.webp', 'slike/bez-lokacije/{}.webp', 'slike/arhiva/{}.webp', 'slike/neprikazane/{}')


def _jedan_od(idjevi):
    return '(' + '|'.join(map(re.escape, idjevi)) + ')'


def zameni_u_podacima(tekst, parovi):
    """Menja samo cele JSON vrednosti i ključeve, putanje slika i linkove ka spomeniku, pa ostali tekst i oblik fajla ostaju isti."""
    i = _jedan_od(parovi)
    tekst = re.sub(rf'("(\w+)":\s*)?"{i}"', lambda m: m[0] if m[2] in NISU_ID else f'{m[1] or ""}"{parovi[m[3]]}"', tekst)
    return re.sub(rf'(slike/(?:spomenici|male|bez-lokacije|arhiva)/(?={i}\.webp)|slike/poredjenje/(?={i}-\d+\.webp)|slike/neprikazane/(?={i}/)|/#(?={i}(?![\w-]))){i}',
                  lambda m: m[1] + parovi[m[m.lastindex]], tekst)


def zameni_u_spiskovima(kod, parovi):
    rec = re.compile(rf'(?<!\S){_jedan_od(parovi)}(?!\S)')
    return re.sub(r'frozenset\("""(.*?)"""', lambda m: rec.sub(lambda r: parovi[r[0]], m[0]), kod, flags=re.S)


def greske_u_parovima(parovi, postojeci, tekstovi):
    for star, nov in parovi.items():
        if star not in postojeci: yield f'nema spomenika: {star}'
        if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', nov): yield f'neispravan ID: {nov}'
        if star in VREDNOST_VRSTE or any(f'"{star}"' in tekstovi[p] for p in TUDJI_NAZIVI): yield f'{star} je i naziv vrste, ture ili teksta interfejsa; promeni ručno'
        if zauzeto := [p for p, t in tekstovi.items() if f'"{nov}"' in t]: yield f'{nov} već postoji: {zauzeto}'
    if len(set(parovi.values())) < len(parovi): yield 'dva spomenika ne mogu dobiti isti ID'


def _procitaj(putanja):
    with open(putanja, encoding='utf-8', newline='') as f: return f.read()


def _upisi(putanja, tekst):
    with open(putanja + '.tmp', 'w', encoding='utf-8', newline='') as f: f.write(tekst)
    _zameni(putanja + '.tmp', putanja)


def _slike(star, nov):
    for oblik in SLIKE: yield oblik.format(star), oblik.format(nov)
    for slika in glob.glob(f'slike/poredjenje/{star}-*.webp'):
        if m := re.fullmatch(rf'{re.escape(star)}(-\d+\.webp)', os.path.basename(slika)): yield slika, f'slike/poredjenje/{nov}{m[1]}'


def promeni(parovi):
    with zakljucani_podaci():
        tekstovi = {p.replace('\\', '/'): _procitaj(p) for p in glob.glob('data/**/*.json', recursive=True)}
        postojeci = {s['id'] for s in ucitaj_bazu() + ucitaj_bez_lokacije() + ucitaj_arhivu()}
        premestanja = [(a, b) for par in parovi.items() for a, b in _slike(*par) if os.path.exists(a)]
        greske = [*greske_u_parovima(parovi, postojeci, tekstovi), *(f'već postoji: {b}' for _, b in premestanja if os.path.exists(b))]
        if greske: sys.exit('\n'.join(greske))
        novi = {p: zameni_u_podacima(t, parovi) for p, t in tekstovi.items() if p not in TUDJI_NAZIVI}
        tekstovi[SPISKOVI] = _procitaj(SPISKOVI)
        novi[SPISKOVI] = zameni_u_spiskovima(tekstovi[SPISKOVI], parovi)
        for a, b in premestanja: _zameni(a, b)
        for p, t in novi.items():
            if t != tekstovi[p]: _upisi(p, t)
    subprocess.run([sys.executable, '-I', SPISKOVI], check=True)  # ponovo ređa podatke po ID-ju i računa ocene sa novim spiskovima


def pomeni_van_podataka(parovi):
    rec = re.compile(rf'(?<![\w/.-]){_jedan_od(parovi)}(?![\w/.-])|/#{_jedan_od(parovi)}(?![\w-])')
    fajlovi = subprocess.run(['git', 'ls-files', '-co', '--exclude-standard', 'src', 'alati', 'testovi', 'docs', '.claude', '*.md', '*.html'], capture_output=True, encoding='utf-8', check=True).stdout.splitlines()
    for p in fajlovi:
        if not p.endswith(('.js', '.mjs', '.py', '.md', '.html')) or not os.path.exists(p): continue
        for n, red in enumerate(_procitaj(p).splitlines(), 1):
            if rec.search(red): yield f'{p}:{n}: {red.strip()[:160]}'


if __name__ == '__main__':
    parovi = dict(par.split('=') for par in sys.argv[1:])
    if not parovi: sys.exit('upotreba: python -I alati/promeni_id.py <stari>=<novi> ...')
    promeni(parovi)
    print(*(f'{a} -> {b}' for a, b in parovi.items()), sep='\n')
    if pomeni := [*pomeni_van_podataka(parovi)]: print('proveri ručno:', *pomeni, sep='\n  ')
