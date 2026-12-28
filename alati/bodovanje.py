"""Ocena spomenika od 0 do 12: vrednost mesta (vrsta i značaj) i lakoća posete.

Pravila su u docs/BODOVANJE.md. Ocenu upisuju funkcije za čuvanje iz zapis.py, jer aplikacija autora, opis i članak dobija tek posle prvog crtanja mape.
Posle promene merila pokreni `python -I alati/bodovanje.py`, koji ponovo računa sve ocene."""
import os, re, sys
from urllib.parse import urlparse

# vodeći jugoslovenski vajari i arhitekte; sam članak o autoru nije dovoljan, jer ga imaju i mnogi lokalni
POZNATI_AUTORI = {
    'Antun Augustinčić', 'Bogdan Bogdanović', 'Boris Kalin', 'Drago Tršar', 'Dušan Džamonja', 'Edvard Ravnikar', 'Frano Kršinić',
    'Iskra Grabul', 'Ivan Meštrović', 'Jakob Savinšek', 'Janez Lenassi', 'Jordan Grabul', 'Jovan Soldatović', 'Jože Plečnik',
    'Kosta Angeli Radovani', 'Lojze Dolinar', 'Miodrag Živković', 'Nandor Glid', 'Petar Mazev', 'Slavko Tihec', 'Sreten Stojanović',
    'Stojan Batič', 'Svetlana Kana Radević', 'Toma Rosandić', 'Vanja Radauš', 'Vida Jocić', 'Vojin Bakić', 'Vojin Stojić',
}


def _na_sajtu(link, domen):
    host = urlparse(link).hostname or ''
    return host == domen or host.endswith('.' + domen)


def poznat_autor(s):
    return not POZNATI_AUTORI.isdisjoint(str(s.get('autor', '')).split(' & '))


def clanak_na_vikipediji(s):
    """Bilo koji jezik, jednom; polje `wiki` može da vodi i na lokalni sajt, koji nije znak važnosti."""
    return any(_na_sajtu(str(s.get(polje, '')), 'wikipedia.org') for polje in ('wiki', 'wikiEn'))


def strana_na_spomenik_database(s, izvor):
    """Uz članak na Vikipediji strana je samo u izvoru. Njihov PDF katalog i blog pominju i sporedne spomenike, pa se ne računaju."""
    return any(_na_sajtu(link, 'spomenikdatabase.org') and re.fullmatch(r'/[\w-]+/?', urlparse(link).path)
               for link in (str(s.get('wiki', '')), str(izvor)))


def nema_sta_da_se_obidje(s):
    return s.get('stanje') == 'uklonjen' or s.get('stanje') == 'zatvoren' and not s.get('vrediSpolja')


VREDNOST_VRSTE = {
    'spomen-park': 3, 'spomenik': 3, 'muzej': 3, 'statua': 2, 'spomen-groblje': 2, 'bista': 1, 'spomen-kuca': 1,
    'spomen-obelezje': 1, 'reljef': 1, 'spomen-cesma': 1, 'groblje': 0, 'spomen-ploca': 0,
}
NAJVECI_ZNACAJ = 4


def znacaj(s, izvor):
    if s.get('istaknut') or strana_na_spomenik_database(s, izvor): return NAJVECI_ZNACAJ
    return min(NAJVECI_ZNACAJ, 2 * clanak_na_vikipediji(s) + 2 * poznat_autor(s))


def znaci_znacaja(s, izvor):
    """Bez gornje granice iz `znacaj`, da među jednako ocenjenim prednost ima poznatiji."""
    return clanak_na_vikipediji(s) + poznat_autor(s) + strana_na_spomenik_database(s, izvor)


def vrednost_mesta(s, izvor):
    return VREDNOST_VRSTE.get(s.get('vrsta'), 0) + znacaj(s, izvor)


def bodovi_polozaja(s):
    if s.get('koordinate') and not s.get('priblizno'):
        return 2
    return int(bool(s.get('polozaj')))


def lakoca_posete(s):
    opstanak_nije_sporan = s.get('stanje') != 'nepoznato'
    ima_podatke = any(s.get(polje) for polje in ('opis', 'godina', 'autor'))
    return bodovi_polozaja(s) + opstanak_nije_sporan + bool(s.get('slika')) + ima_podatke


def oceni(s, izvor=''):
    """Pri istoj oceni prvo odlučuje položaj, zatim vrednost, znaci značaja i opis."""
    vrednost = vrednost_mesta(s, izvor)
    # Vrednost (do 7), znaci značaja (do 3) i opis zajedno zauzimaju najviše 63.
    prednost = 64 * bodovi_polozaja(s) + 8 * vrednost + 2 * znaci_znacaja(s, izvor) + bool(s.get('opis'))
    return {'ocena': 0 if nema_sta_da_se_obidje(s) else vrednost + lakoca_posete(s),
            'prednost': prednost}


def preracunaj():
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored ovog fajla, a uvozi ga
    from zapis import sacuvaj_bazu, sacuvaj_bez_lokacije, ucitaj_bazu, ucitaj_bez_lokacije, zakljucani_podaci
    with zakljucani_podaci():
        sacuvaj_bazu(ucitaj_bazu())
        sacuvaj_bez_lokacije(ucitaj_bez_lokacije())


if __name__ == '__main__': preracunaj()
