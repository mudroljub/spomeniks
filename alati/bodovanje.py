"""Ocena spomenika od 0 do 21: vrednost mesta (vrsta i značaj) i lakoća posete.

Pravila su u docs/BODOVANJE.md. Ocenu upisuju funkcije za čuvanje iz zapis.py, jer aplikacija autora, opis i članak dobija tek posle prvog crtanja mape.
Posle promene merila, spiskova ili broja jezika pokreni `python -I alati/bodovanje.py`, koji ponovo računa sve ocene."""
import json, os, re, sys, unicodedata
from typing import NamedTuple
from urllib.parse import urlparse

PRAG_CUVENIH = 8  # od ove ocene spomenik se vidi od početnog zuma; isti broj je u src/utils/vaznost.js

# Turistička autokarta spomenika revolucije Jugoslavije (Gojko Jokić, 1986): mesta koja je izdvojila kao najvažnija.
# Uparivanje je u data/provere/sredjivanje.json#istaknuti-karta-1986-2026-10-19.
AUTOKARTA_1986 = frozenset("""
1st-avnoj-session-museum batina battle-of-neretva-museum baza-20-secret-partisan-base bela-crkva-start-uprising belgrade
beograd-kuca-cveca bosko-buha-memorial-site brstica dotrscina franja-partisan-hospital glamoc grmec jajce jasenica jasenovac
kadinjaca kolasin korenica kozara kragujevac-sumarice-park kraljevo-resistance-torment krusevo-makedonium landovica
ljubljana-grobnica-narodnih-herojev makarska-vila-irena-party-school-museum makljen mostar-partisan-cemetery mrkonjic-grad
musem-of-old-herzegovina nis novi-sad petrova-gora podgora prilep pristina-prishtine-brotherhood-unity rudo samac
sarajevo-vraca-park skopje-liberators-skopje tito-s-birthplace-museum tito-s-cave-museum-at-drvar tjentiste uzice-national-museum
vis-island vukovar zabljak
""".split())

# Zatvoreni spiskovi spomenika poznatih u svetu; ko je na oba, dobija iste bodove kao ko je na jednom.
MOMA_2018 = frozenset("""
belgrade-cemetery history-museum-of-bih ilirska-bistrica jasenovac kampor-spomen-groblje-logor-kampor kolasin kozara krusevac
krusevo-makedonium mitrovica-mitrovice mostar-partisan-cemetery petrova-gora popina prilep tjentiste vlasotince vukovar
""".split())  # izložba „Toward a Concrete Utopia: Architecture in Yugoslavia, 1948–1980“
KEMPENAERS = frozenset("""
brezovica-brezovice grmec ilirska-bistrica jasenovac kadinjaca kamenska knin kolasin korenica kosmaj kosute kozara
krusevo-makedonium makljen mitrovica-mitrovice niksic-fallen-fighters nis ostra petrova-gora podgaric sanski-most sinj sisak
tjentiste zenica
""".split())  # fotografska serija „Spomenik“, 2006–2009
POZNATI_U_SVETU = MOMA_2018 | KEMPENAERS

VODIC_1986, POSVETE = 'data/knjige/jokic-1986.json', 'data/posvete.json'
DOGADJAJI_BEZ_CLANKA, JEZICI_CLANAKA = 'data/izvori/dogadjaji-bez-clanka.json', 'data/izvori/jezici-clanaka.json'
UREDNICKI_IZBOR = 'data/izvori/urednicki-izbor.json'  # ID -> 1 ili 2 boda koje dodeljuje urednik
RUSEVINE = 'data/izvori/rusevine.json'  # ID ruševine -> 0, -1 ili -2, prema tome šta je ostalo da se vidi
STARI_PREGLEDI = 'data/izvori/stari-pregledi.json'  # godina knjige -> ID-jevi spomenika koje prikazuje
# članci na ovim jezicima često su prepisani jedan od drugog, pa ne govore da je spomenik poznat u svetu; „simple“ je opet engleski
DOMACI_JEZICI = {'sh', 'sr', 'hr', 'bs', 'sl', 'mk', 'sq', 'simple'}


class Znaci(NamedTuple):
    """Znaci značaja koji nisu u zapisu spomenika."""
    vodic: frozenset = frozenset()  # ID-jevi iz Jokićevog vodiča
    ratni_dogadjaji: frozenset = frozenset()  # posvete (Q-id) događaju koji ima svoje vreme i mesto
    dogadjaji: frozenset = frozenset()  # ID-jevi spomenika takvom događaju koji nema svoj članak
    jezici: dict = {}  # link članka -> broj stranih jezika
    izbor: dict = {}  # ID -> urednički bodovi
    pregledi: tuple = ()  # po jedan skup ID-jeva za svaku knjigu
    rusevine: dict = {}  # ID -> bodovi ruševine


def procitaj_json(putanja, prazno):
    if not os.path.exists(putanja): return prazno
    with open(putanja, encoding='utf-8') as f:
        return json.load(f)


def ucitaj_znake():
    vodic = (z.get('upareno') or {} for z in procitaj_json(VODIC_1986, []))
    return Znaci(frozenset(u['cilj'] for u in vodic if u.get('cilj') and not u.get('ciljNepouzdan')),
                 frozenset(q for q, p in procitaj_json(POSVETE, {}).items() if p.get('ratniDogadjaj')),
                 frozenset(procitaj_json(DOGADJAJI_BEZ_CLANKA, {})), procitaj_json(JEZICI_CLANAKA, {}),
                 procitaj_json(UREDNICKI_IZBOR, {}), tuple(map(frozenset, procitaj_json(STARI_PREGLEDI, {}).values())),
                 procitaj_json(RUSEVINE, {}))


def _na_sajtu(link, domen):
    host = urlparse(link).hostname or ''
    return host == domen or host.endswith('.' + domen)


def clanci(s):
    """Linkovi ka Vikipediji; polje `wiki` može da vodi i na lokalni sajt, koji nije znak važnosti."""
    return [s[polje] for polje in ('wiki', 'wikiEn') if _na_sajtu(str(s.get(polje, '')), 'wikipedia.org')]


def jezik_clanka(link):
    return urlparse(link).hostname.split('.')[0]


def strani_jezici(s, jezici):
    """Broj stranih jezika na kojima postoji članak; dok se ne prebroje, računa se bar jezik samog linka."""
    return max((jezici.get(link, int(jezik_clanka(link) not in DOMACI_JEZICI)) for link in clanci(s)), default=0)


def adrese_autora(s):
    """Strana o autoru na sajtu Spomenik Database zove se po njemu: Marko Mušič -> marko-music."""
    imena = unicodedata.normalize('NFKD', s.get('autor', '').lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()
    return {ime.strip().replace(' ', '-') for ime in imena.split('&')}


def strana_na_spomenik_database(s, izvor):
    """Uz članak na Vikipediji strana je samo u izvoru. Njihov PDF katalog, blog i strane o autorima pominju i sporedne spomenike,
    pa se ne računaju."""
    strane = (re.fullmatch(r'/([\w-]+)/?', urlparse(link).path) for link in (str(s.get('wiki', '')), str(izvor))
              if _na_sajtu(link, 'spomenikdatabase.org'))
    return any(strana and strana[1] not in adrese_autora(s) for strana in strane)


def nema_sta_da_se_obidje(s):
    return s.get('stanje') == 'uklonjen' or s.get('stanje') == 'zatvoren' and not s.get('vrediSpolja')


VREDNOST_VRSTE = {
    'spomen-park': 2, 'spomenik': 2, 'muzej': 2, 'statua': 2, 'spomen-groblje': 2, 'biste': 1, 'bista': 1, 'spomen-kuca': 1,
    'spomen-obelezje': 1, 'reljef': 1, 'freska': 1, 'spomen-cesma': 1, 'groblje': 0, 'spomen-ploca': 0,
}


def posvecen_dogadjaju(s, znaci):
    posveta = s.get('posveta')
    return s.get('id') in znaci.dogadjaji or isinstance(posveta, list) and not znaci.ratni_dogadjaji.isdisjoint(posveta)


def bodovi_pregleda(i, znaci):
    """Knjige su birale među istim spomenicima, pa zajedno ne vrede više od jednog boda."""
    return {0: 0, 1: 0.5}.get(sum(i in pregled for pregled in znaci.pregledi), 1)


def znacaj(s, izvor, znaci):
    i, jezika = s.get('id'), strani_jezici(s, znaci.jezici)
    return (2 * strana_na_spomenik_database(s, izvor) + bool(clanci(s)) + (jezika >= 1) + (jezika >= 3)
            + 2 * (i in znaci.vodic) + 3 * (i in AUTOKARTA_1986) + 3 * (i in POZNATI_U_SVETU) + posvecen_dogadjaju(s, znaci)
            + znaci.izbor.get(i, 0) + bodovi_pregleda(i, znaci))


def vrednost_mesta(s, izvor, znaci):
    return VREDNOST_VRSTE.get(s.get('vrsta'), 0) + znacaj(s, izvor, znaci)


def tacno_locirano(s):
    return bool(s.get('koordinate')) and not s.get('priblizno')


def bodovi_polozaja(s):
    """Samo za redosled među jednako ocenjenima; u oceni tačno mesto nosi jedan bod."""
    return 2 if tacno_locirano(s) else int(bool(s.get('polozaj')))


def lakoca_posete(s):
    return tacno_locirano(s) + bool(s.get('slika')) - bool(s.get('priblizno'))


def bodovi_rusevine(s, znaci):
    """Ruševina za koju ne znamo šta je ostalo gubi jedan bod."""
    return znaci.rusevine.get(s.get('id'), -1) if s.get('stanje') == 'rusevine' else 0


def oceni(s, izvor='', znaci=Znaci()):
    """Pri istoj oceni redom odlučuju položaj, opstanak koji nije sporan, upisan autor, vrednost mesta i opis."""
    vrednost = vrednost_mesta(s, izvor, znaci)
    # Vrednost (do 19) i opis zauzimaju najviše 39, a sve zajedno 743; vaznost.js računa na to da je manje od 1000, koliko tamo vredi pola boda.
    prednost = (256 * bodovi_polozaja(s) + 128 * (s.get('stanje') != 'nepoznato') + 64 * bool(s.get('autor'))
                + int(2 * vrednost) + bool(s.get('opis')))
    return {'ocena': 0 if nema_sta_da_se_obidje(s) else max(0, vrednost + lakoca_posete(s) + bodovi_rusevine(s, znaci)),
            'prednost': prednost}


def cuven(s):
    """Traži upisanu ocenu, pa radi na zapisima iz `ucitaj_bazu` i `ucitaj_bez_lokacije`."""
    return s.get('ocena', 0) >= PRAG_CUVENIH


def preracunaj():
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored ovog fajla, a uvozi ga
    from zapis import sacuvaj_bazu, sacuvaj_bez_lokacije, ucitaj_bazu, ucitaj_bez_lokacije, zakljucani_podaci
    with zakljucani_podaci():
        sacuvaj_bazu(ucitaj_bazu())
        sacuvaj_bez_lokacije(ucitaj_bez_lokacije())


if __name__ == '__main__': preracunaj()
