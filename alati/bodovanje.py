"""Ocena spomenika: vrednost mesta (vrsta i značaj) i lakoća posete.

Svi poeni su samo ovde, u VREDNOST_VRSTE, BODOVI i skalama ispod njih; zašto su baš ta merila piše u docs/BODOVANJE.md, gde je i tabela poena napravljena odavde. Ocenu upisuju funkcije za čuvanje iz zapis.py, jer aplikacija autora, opis i članak dobija tek posle prvog crtanja mape.
Posle promene poena, merila, spiskova ili broja jezika pokreni `python -I alati/bodovanje.py`, koji ponovo računa sve ocene i upisuje tabelu."""
import json, os, re, sys, unicodedata
from collections import defaultdict
from typing import NamedTuple
from urllib.parse import urlparse

PRAG_CUVENIH = 8  # od ove ocene spomenik se vidi od početnog zuma; isti broj je u src/utils/vaznost.js

VREDNOST_VRSTE = {
    'spomen-park': 2, 'spomenik': 2, 'muzej': 2, 'statua': 2, 'spomen-groblje': 2, 'biste': 1, 'bista': 1, 'spomen-kuca': 1,
    'spomen-obelezje': 1, 'reljef': 1, 'freska': 1, 'spomen-cesma': 0, 'groblje': 0, 'spomen-ploca': 0,
}

BODOVI = {
    'tacna_lokacija': 1,
    'priblizna_lokacija': -1,
    'fotografija': 1,
    'nepristupacan': -2,
    'spomenik_database': 2,
    'vikipedija': 1,
    'strani_jezici': (0, 1, 1, 2),  # engleska Vikipedija sama nema članke o nekim od najpoznatijih
    'vodic_1986': 2,
    'autokarta_1986': 3,  # izbor istog autora iz iste godine, pa se ne sabira sa vodičem
    'poznat_u_svetu': 3,
    'stari_pregledi': (0, 0.5, 1, 1),  # knjige su birale među istim spomenicima, pa nisu tri zasebna znaka
    'posveta_dogadjaju': 1,
}
# Opisi za tabelu u dokumentu, da stanu u jedan red. Merilo sa više vrednosti u njoj dobija red za svaku.
GRUPE_MERILA = {
    'Lakoća posete': {
        'tacna_lokacija': 'Tačna lokacija',
        'priblizna_lokacija': 'Približna lokacija',
        'fotografija': 'Fotografija',
        'nepristupacan': 'Nepristupačno mesto (umesto ostalih bodova za posetu)',
    },
    'Poznatost': {
        'poznat_u_svetu': 'Izložba u MoMA ili Kempenaersova serija (ne sabiraju se)',
        'spomenik_database': 'Strana na sajtu Spomenik Database (jednom u celini)',
        'vikipedija': 'Članak na Vikipediji (jednom u celini)',
        'strani_jezici': 'Vikipedija na stranim jezicima, dodatno',
    },
    'Vodiči i knjige': {
        'vodic_1986': 'Jokićev vodič iz 1986 (ne sabira se sa autokartom)',
        'autokarta_1986': 'Jokićeva autokarta iz 1986 (samo najvažnija mesta)',
        'stari_pregledi': 'U starim knjigama',
    },
    'Posveta': {
        'posveta_dogadjaju': 'Ratni događaj',
    },
}
RAZLOZI_GRUPA = {
    'Vrsta': 'Mala razlika, jer vrsta može biti pogrešno upisana',
    'Lakoća posete': 'Nosi malo, jer meri naš zapis, a ne značaj spomenika',
    'Poznatost': 'Nosi najviše, jer putnici žele spomenike poznate u svetu',
}
# Ručno dodeljeni bodovi, po ID-ju
UREDNICKI_BODOVI = (-1, 1, 2)
BODOVI_RUSEVINE = {
    0: 'upečatljivi ostaci, vredi doći',
    -1: 'spomenik se još prepoznaje (zid, ploče, stub, grobnica)',
    -2: 'hrpa kamenja, spomenik se ne prepoznaje',
}
NEPREGLEDANA_RUSEVINA = -2  # dok snimak ne pokaže da ostatke vredi obići

# Turistička autokarta spomenika revolucije Jugoslavije (Gojko Jokić, 1986): mesta koja je izdvojila kao najvažnija.
# Uparivanje je u data/provere/sredjivanje.json#istaknuti-karta-1986-2026-10-19.
AUTOKARTA_1986 = frozenset("""
bihac-muzej-prvog-zasjedanja-avnoj-a batina jablanica-bitka-na-neretvi kocevski-rog-baza-20 bela-crkva-simbolika-u-kamenu beograd-groblje-oslobodilaca
beograd-kuca-cveca jabuka-memorijalni-kompleks-bosko-buha brstica dotrscina dolenji-novaki-partizanska-bolnica-franja glamoc grmec jajce jasenica jasenovac
kadinjaca kolasin korenica-nob kozara kragujevac-sumarice-park kraljevo-spomenik-otpora-i-pobede krusevo-makedonium landovica
ljubljana-grobnica-narodnih-herojev makarska-vila-irena makljen mostar-partizansko-groblje mrkonjic-grad
foca-muzej-stare-hercegovine nis novi-sad petrova-gora podgora prilep pristina-bratstvu-i-jedinstvu rudo-spomenik-prve-proleterske-brigade samac
sarajevo-vraca-park skopje-osloboditeli-na-skopje kumrovec-muzej-staro-selo drvar-titova-pecina tjentiste uzice-narodni-muzej
vis-tudje-necemo-svoje-ne-damo vukovar zabljak
""".split())

# Zatvoreni spiskovi spomenika poznatih u svetu; ko je na oba, dobija iste bodove kao ko je na jednom.
MOMA_2018 = frozenset("""
beograd-jevrejskim-zrtvama-fasizma sarajevo-historijski-muzej ilirska-bistrica jasenovac kampor-spomen-groblje-logor-kampor kolasin kozara krusevac
krusevo-makedonium kosovska-mitrovica-palim-rudarima mostar-partizansko-groblje petrova-gora popina prilep tjentiste vlasotince vukovar
""".split())  # izložba „Toward a Concrete Utopia: Architecture in Yugoslavia, 1948–1980“, https://www.moma.org/calendar/exhibitions/3931
KEMPENAERS = frozenset("""
brezovica-brezovice grmec ilirska-bistrica jasenovac kadinjaca kamenska knin kolasin korenica-nob kosmaj kosute kozara
krusevo-makedonium makljen kosovska-mitrovica-palim-rudarima niksic-palim-borcima-pod-trebjesom nis ostra petrova-gora podgaric sanski-most sinj sisak
tjentiste zenica
""".split())  # fotografska serija „Spomenik“, 2006–2009, https://www.jankempenaers.info/works/1/
POZNATI_U_SVETU = MOMA_2018 | KEMPENAERS

VODIC_1986, POSVETE = 'data/knjige/jokic-1986.json', 'data/posvete.json'
DOGADJAJI_BEZ_CLANKA, JEZICI_CLANAKA = 'data/izvori/dogadjaji-bez-clanka.json', 'data/izvori/jezici-clanaka.json'
UREDNICKI_IZBOR = 'data/izvori/urednicki-izbor.json'  # ID -> jedan od UREDNICKI_BODOVI, koji dodeljuje urednik
RUSEVINE = 'data/izvori/rusevine.json'  # ID ruševine -> ključ iz BODOVI_RUSEVINE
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
    tudje_strane: frozenset = frozenset()  # (ID, strana ili članak) koji pripada važnijem zapisu iste celine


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


def strani_jezici(linkovi, jezici):
    """Broj stranih jezika na kojima postoji članak; dok se ne prebroje, računa se bar jezik samog linka."""
    return max((jezici.get(link, int(jezik_clanka(link) not in DOMACI_JEZICI)) for link in linkovi), default=0)


def adrese_autora(s):
    """Strana o autoru na sajtu Spomenik Database zove se po njemu: Marko Mušič -> marko-music."""
    imena = unicodedata.normalize('NFKD', s.get('autor', '').lower().replace('đ', 'd')).encode('ascii', 'ignore').decode()
    return {ime.strip().replace(' ', '-') for ime in imena.split('&')}


def strane_na_spomenik_database(s, izvor):
    """Uz članak na Vikipediji strana je samo u izvoru. Njihov PDF katalog, blog i strane o autorima pominju i sporedne spomenike,
    pa se ne računaju."""
    strane = (re.fullmatch(r'/([\w-]+)/?', urlparse(link).path) for link in (str(s.get('wiki', '')), str(izvor))
              if _na_sajtu(link, 'spomenikdatabase.org'))
    return {strana[1] for strana in strane if strana} - adrese_autora(s)


def nema_sta_da_se_obidje(s):
    return s.get('stanje') == 'uklonjen' or s.get('stanje') == 'zatvoren' and not s.get('vrediSpolja')


def posvecen_dogadjaju(s, znaci):
    posveta = s.get('posveta')
    return s.get('id') in znaci.dogadjaji or isinstance(posveta, list) and not znaci.ratni_dogadjaji.isdisjoint(posveta)


def bodovi_jokica(i, znaci):
    return max(BODOVI['vodic_1986'] * (i in znaci.vodic), BODOVI['autokarta_1986'] * (i in AUTOKARTA_1986))


def znacaj(s, izvor, znaci):
    i = s.get('id')
    sopstvene = lambda strane: [strana for strana in strane if (i, strana) not in znaci.tudje_strane]
    clanci_spomenika = sopstvene(clanci(s))
    return (BODOVI['spomenik_database'] * bool(sopstvene(strane_na_spomenik_database(s, izvor))) + BODOVI['vikipedija'] * bool(clanci_spomenika)
            + BODOVI['strani_jezici'][min(strani_jezici(clanci_spomenika, znaci.jezici), 3)] + bodovi_jokica(i, znaci) + BODOVI['poznat_u_svetu'] * (i in POZNATI_U_SVETU)
            + BODOVI['posveta_dogadjaju'] * posvecen_dogadjaju(s, znaci) + znaci.izbor.get(i, 0)
            + BODOVI['stari_pregledi'][sum(i in pregled for pregled in znaci.pregledi)])


def vrednost_mesta(s, izvor, znaci):
    return VREDNOST_VRSTE.get(s.get('vrsta'), 0) + znacaj(s, izvor, znaci)


def tacno_locirano(s):
    return bool(s.get('koordinate')) and not s.get('priblizno')


def bodovi_polozaja(s):
    """Samo za redosled među jednako ocenjenima."""
    return 2 if tacno_locirano(s) else int(bool(s.get('polozaj')))


def lakoca_posete(s):
    if s.get('nepristupacan'): return BODOVI['nepristupacan']
    return (BODOVI['tacna_lokacija'] * tacno_locirano(s) + BODOVI['priblizna_lokacija'] * bool(s.get('priblizno'))
            + BODOVI['fotografija'] * bool(s.get('slika')))


def bodovi_rusevine(s, znaci):
    return znaci.rusevine.get(s.get('id'), NEPREGLEDANA_RUSEVINA) if s.get('stanje') == 'rusevine' else 0


def oceni(s, izvor='', znaci=Znaci()):
    """Pri istoj oceni redom odlučuju položaj, opstanak koji nije sporan, upisan autor, vrednost mesta i opis."""
    vrednost = vrednost_mesta(s, izvor, znaci)
    # Vrednost (do 17) i opis zauzimaju najviše 35, a sve zajedno 739; vaznost.js računa na to da je manje od 1000, koliko tamo vredi pola boda.
    prednost = (256 * bodovi_polozaja(s) + 128 * (s.get('stanje') != 'nepoznato') + 64 * bool(s.get('autor'))
                + int(2 * vrednost) + bool(s.get('opis')))
    return {'ocena': 0 if nema_sta_da_se_obidje(s) else max(0, vrednost + lakoca_posete(s) + bodovi_rusevine(s, znaci)),
            'prednost': prednost}


def dodeli_strane(zapisi, izvori, znaci):
    """Strana na sajtu Spomenik Database ili članak često opisuju celo mesto, pa ih u celini računa samo najvažniji zapis.
    Zasebni spomenici sa iste strane je zadržavaju."""
    grupe = defaultdict(list)
    for s in zapisi:
        izvor = izvori.get(s['id'], '')
        if strane := {*strane_na_spomenik_database(s, izvor), *clanci(s)}:
            vaznost = (*oceni(s, izvor, znaci).values(), s['id'])
            for strana in strane: grupe[s.get('celina', s['id']), strana].append(vaznost)
    return znaci._replace(tudje_strane=frozenset((i, strana) for (_, strana), grupa in grupe.items() for *_, i in grupa if i != max(grupa)[-1]))


def cuven(s):
    """Traži upisanu ocenu, pa radi na zapisima iz `ucitaj_bazu` i `ucitaj_bez_lokacije`."""
    return s.get('ocena', 0) >= PRAG_CUVENIH


def preracunaj():
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored ovog fajla, a uvozi ga
    import tabela_bodova
    from zapis import sacuvaj_bazu, sacuvaj_bez_lokacije, ucitaj_bazu, ucitaj_bez_lokacije, zakljucani_podaci
    with zakljucani_podaci():
        tabela_bodova.upisi()
        sacuvaj_bazu(ucitaj_bazu())
        sacuvaj_bez_lokacije(ucitaj_bez_lokacije())


if __name__ == '__main__': preracunaj()
