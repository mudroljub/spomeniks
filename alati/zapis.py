"""Čitanje i upis podataka, zajedničko za sve alate.

Spomenici na mapi su u dva fajla koje aplikacija učitava redom: data/spomenici-istaknuti.json (tačno locirani spomenici
vidljivi na početnom zumu 7, pa se crtaju odmah) i data/spomenici-ostali.json. Alati rade sa celim spiskom (ucitaj_bazu),
a sacuvaj_bazu sam raspoređuje zapise. Fajlovi mape imaju samo ono što aplikacija treba za mapu, pretragu i filtere;
ono što se vidi samo u prozoru spomenika je u data/detalji.json, a engleski nazivi u data/prevodi-en.json i engleski opisi
u data/opisi-en.json (ID -> vrednost), jer ih aplikacija preuzima samo na engleskom.
Tekstovi natpisa su u data/natpisi.json, jer ih aplikacija preuzima tek kad korisnik otvori neki natpis; u detaljima je samo `natpis: true`.
Fajlovi mape su zapisani po poljima ({"id": [...], "naziv": [...]}, null je polje kog zapis nema), jer su tako sažeti manji za petinu.
ucitaj_bazu ih spaja u ceo zapis, a sacuvaj_bazu ih ponovo razdvaja, pa alati uvek rade sa celim zapisom.
Izvori (data/izvori/izvori.json) i izvori stanja (data/izvori/izvori-stanja.json) su samo za alate: alat ih privremeno drži u zapisu
(izvor, stanjeIzvor), a funkcije za čuvanje ih izdvajaju.
Provere lokacije i opstanka čuvaju se u data/provere/provere-spomenika.json, takođe po ID-ju.
Arhiva (data/van-mape/arhiva.json, ucitaj_arhivu / sacuvaj_arhivu) čuva cele zapise koje aplikacija ne prikazuje, sa istim
trajnim ID-jem, izvorima i proverama; ID je jedinstven u mapi, spisku bez lokacije i arhivi zajedno.
Tip polja je u data/tipovi.d.ts; novo polje se dodaje i u REDOSLED, inače ga integritet.py prijavi."""
import errno, hashlib, json, os, re, tempfile, threading, time
from contextlib import contextmanager
from pathlib import Path
from bodovanje import cuven, dodeli_strane, oceni, ucitaj_znake

_repo = os.path.normcase(os.path.realpath(os.path.join(os.path.dirname(__file__), '..')))
BRAVA_PODATAKA = os.path.join(tempfile.gettempdir(), 'spomenici-' + hashlib.sha256(_repo.encode()).hexdigest()[:20] + '.lock')
_brava_niti = threading.RLock()
_lokalno = threading.local()


@contextmanager
def zakljucani_podaci(cekaj=30):
    """Zaključaj ceo ciklus čitanje–izmena–upis; mreža i obrada slika idu pre ovog bloka.

    Brava važi za ovaj checkout i procese koji koriste ovaj alat. OS je oslobađa i pri padu procesa.
    Ugnježden poziv iste niti koristi postojeću bravu.
    """
    if not _brava_niti.acquire(timeout=cekaj):
        raise TimeoutError('Podatke menja druga nit; pokušaj ponovo sa svežim podacima.')
    try:
        if getattr(_lokalno, 'zakljucano', False):
            yield
            return
        with open(BRAVA_PODATAKA, 'a+b') as brava:
            if os.fstat(brava.fileno()).st_size == 0:
                brava.write(b'0')
                brava.flush()
            if os.name == 'nt':
                import msvcrt
                def zakljucaj():
                    brava.seek(0)
                    msvcrt.locking(brava.fileno(), msvcrt.LK_NBLCK, 1)
                def otkljucaj():
                    brava.seek(0)
                    msvcrt.locking(brava.fileno(), msvcrt.LK_UNLCK, 1)
            else:
                import fcntl
                def zakljucaj():
                    fcntl.flock(brava.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                def otkljucaj():
                    fcntl.flock(brava.fileno(), fcntl.LOCK_UN)
            kraj = time.monotonic() + cekaj
            while True:
                try:
                    zakljucaj()
                    break
                except OSError as e:
                    if e.errno not in (errno.EACCES, errno.EAGAIN, errno.EDEADLK):
                        raise
                    if time.monotonic() >= kraj:
                        raise TimeoutError('Podatke menja drugi proces; pokušaj ponovo sa svežim podacima.') from e
                    time.sleep(0.05)
            _lokalno.zakljucano = True
            try:
                yield
            finally:
                _lokalno.zakljucano = False
                otkljucaj()
    finally:
        _brava_niti.release()

REDOSLED = ['id', 'koordinate', 'priblizno', 'googleCid', 'mesto', 'polozaj', 'celina', 'brojBisti', 'izvor', 'wiki', 'wikiEn', 'slika', 'slikaOdnos', 'slikaPotpis', 'slikaIzvor', 'slikaNekad', 'poredjenje',
            'naziv', 'nazivEn', 'opis', 'godina', 'autor', 'natpis', 'posveta', 'stanje', 'vrediSpolja', 'nepristupacan', 'stanjeGodina',
            'vrsta', 'ocena', 'prednost', 'drzava']
# polja za prozor spomenika, pretragu i filtere, koja ne trebaju za crtanje mape; u fajlovima mape ih nema, nego su u DETALJI
POLJA_DETALJA = ('googleCid', 'polozaj', 'wiki', 'wikiEn', 'slikaPotpis', 'slikaIzvor', 'slikaNekad', 'poredjenje', 'opis', 'godina', 'autor', 'natpis', 'posveta', 'stanjeGodina')
ISTAKNUTI, OSTALI, BEZ_LOKACIJE, IZVORI = 'data/spomenici-istaknuti.json', 'data/spomenici-ostali.json', 'data/van-mape/bez_lokacije.json', 'data/izvori/izvori.json'
ARHIVA = 'data/van-mape/arhiva.json'
IZVORI_STANJA = 'data/izvori/izvori-stanja.json'
STARO_STANJE_DO = 2015  # stanje iz ovako starog izvora mozda vise ne vazi, pa se uz njega prikazuje godina podatka
PREVODI_EN, OPISI_EN, DETALJI, NATPISI = 'data/prevodi-en.json', 'data/opisi-en.json', 'data/detalji.json', 'data/natpisi.json'
PROVERE_SPOMENIKA = 'data/provere/provere-spomenika.json'
PREVODI_RU_NAZIVI, PREVODI_RU_DETALJI, PREVODI_RU_NATPISI = 'data/prevodi-ru-nazivi.json', 'data/prevodi-ru-detalji.json', 'data/prevodi-ru-natpisi.json'
POLJA_PROVERE = ('proveraLokacije', 'proveraOpstanka')


def poredaj(zapis):
    """Polja po REDOSLED-u; nepoznata polja ostaju na kraju, da ih integritet.py prijavi umesto da nestanu."""
    return {**{k: zapis[k] for k in REDOSLED if k in zapis}, **{k: v for k, v in zapis.items() if k not in REDOSLED}}


def vidljivi_na_pocetku(spomenici):
    """ID-jevi za prvi fajl, u kome je samo ono što se vidi na početnom zumu: čuveni i celine koje ih tada predstavljaju."""
    cuveni = [s for s in spomenici if cuven(s) and not s.get('priblizno')]
    return {s['id'] for s in cuveni} | {s['celina'] for s in cuveni if s.get('celina')}


@zakljucani_podaci()
def _zameni(privremeni, putanja):
    """Windows odbija zamenu dok drugi program (OneDrive, antivirus) kratko drži fajl; bez ponavljanja upis baze stane na pola."""
    for pauza in (0.2, 0.5, 1, 2, 4):
        try:
            return os.replace(privremeni, putanja)
        except PermissionError:
            time.sleep(pauza)
    os.replace(privremeni, putanja)


def po_poljima(zapisi):
    """Spisak zapisa kao {polje: [vrednost svakog zapisa]}; koordinate su dva polja, jer se slični brojevi bolje sažimaju zajedno."""
    ravni = [{k: v for polje, vrednost in s.items() for k, v in (vrednost if polje == 'koordinate' else {polje: vrednost}).items()} for s in zapisi]
    polja = dict.fromkeys(['id', *(k for s in ravni for k in s)])
    return {k: [s.get(k) for s in ravni] for k in polja}


def iz_polja(polja):
    zapisi = [{k: v for k, v in zip(polja, vrednosti) if v is not None} for vrednosti in zip(*polja.values())]
    for s in zapisi:
        if 'lat' in s: s['koordinate'] = {'lat': s.pop('lat'), 'lng': s.pop('lng')}
    return zapisi


def upisi_json(putanja, podaci):
    """Zameni kompletan JSON atomarno, uz UTF-8, CRLF i uvlačenje 2.

    Fajlovi koje aplikacija preuzima pišu se bez razmaka: detalji, natpisi, engleski nazivi i opisi jedan zapis po redu, a spiskovi
    mape po poljima, jedna vrednost po redu, da izmena u gitu pogodi samo promenjene vrednosti."""
    kratko = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    je = lambda *putanje: os.path.abspath(putanja) in map(os.path.abspath, putanje)
    u_redove = lambda redovi, zagrade: zagrade[0] + '\r\n' + ',\r\n'.join(redovi) + ('\r\n' if redovi else '') + zagrade[1]
    if je(ISTAKNUTI, OSTALI):
        polja = po_poljima(map(sazmi_sliku, podaci))
        tekst = u_redove([f'{kratko(k)}:{u_redove([kratko(v) for v in vrednosti], "[]")}' for k, vrednosti in polja.items()], '{}') + '\r\n'
    elif je(PREVODI_EN, OPISI_EN, DETALJI, NATPISI):
        tekst = u_redove([f'{kratko(k)}:{kratko(v)}' for k, v in podaci.items()], '{}') + '\r\n'
    else:
        tekst = json.dumps(podaci, ensure_ascii=False, indent=2).replace('\n', '\r\n') + '\r\n'
    fd, privremeni = tempfile.mkstemp(dir=os.path.dirname(os.path.abspath(putanja)), prefix='.zapis-', suffix='.tmp')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8', newline='') as f:
            f.write(tekst)
        _zameni(privremeni, putanja)
    finally:
        if os.path.exists(privremeni):
            os.unlink(privremeni)


def _ucitaj(putanja, prazno=None):
    if os.path.exists(putanja):
        with open(putanja, encoding='utf-8') as f:
            return json.load(f)
    return [] if prazno is None else prazno


def _ucitaj_spisak(putanja):
    podaci = _ucitaj(putanja)
    return iz_polja(podaci) if isinstance(podaci, dict) else podaci


# Slika na standardnoj putanji se u fajlovima mape ne upisuje: postoji kad postoji slikaOdnos, koji uvek ide uz nju.
# Ucitavanje vraca putanju, a upis je opet izostavlja (stariji oblik `true` se cita isto).
def putanja_slike(s):
    return f"slike/spomenici/{s['id']}.webp"


SLOBODNA_LICENCA = re.compile(r'\b(CC0|CC BY|Public domain|javno vlasništvo|GFDL)\b', re.I)


def slobodna_slika(s):
    """Spomenik ima sliku čija je licenca navedena u potpisu; svaku drugu slobodna zamenjuje čim se nađe."""
    return bool(s.get('slika') and SLOBODNA_LICENCA.search(s.get('slikaPotpis') or ''))


def rasiri_sliku(s):
    if s.get('slika') is True or ('slika' not in s and s.get('slikaOdnos')): s['slika'] = putanja_slike(s)
    return s


def sazmi_sliku(s):
    if s.get('slika') != putanja_slike(s) or not s.get('slikaOdnos'): return s
    return {k: v for k, v in s.items() if k != 'slika'}


@zakljucani_podaci()
def ucitaj_mapu(putanja):
    """Jedan od dva fajla mape, sa putanjama slika, detaljima i engleskim nazivima: ceo zapis."""
    detalji, prevodi, opisi_en, natpisi = (_ucitaj(p, {}) for p in (DETALJI, PREVODI_EN, OPISI_EN, NATPISI))
    def ceo(s):
        rasiri_sliku(s)
        s.update(detalji.get(s['id'], {}))
        if s.get('natpis') is True: s['natpis'] = natpisi[s['id']]
        if 'opis' in s and s['id'] in opisi_en: s['opis'] = {**s['opis'], 'en': opisi_en[s['id']]}
        if s['id'] in prevodi: s['nazivEn'] = prevodi[s['id']]
        return poredaj(s)
    return [ceo(s) for s in _ucitaj_spisak(putanja)]


@zakljucani_podaci()
def ucitaj_bazu():
    return ucitaj_mapu(ISTAKNUTI) + ucitaj_mapu(OSTALI)


@zakljucani_podaci()
def ucitaj_bez_lokacije():
    return _ucitaj(BEZ_LOKACIJE)


@zakljucani_podaci()
def ucitaj_arhivu():
    return _ucitaj(ARHIVA)


def _ids(*putanje):
    return {s['id'] for putanja in putanje for s in _ucitaj_spisak(putanja)}


@zakljucani_podaci()
def zauzeti_idjevi(spomenici):
    """Za dodelu novih ID-jeva pozvati unutar iste brave kao čitanje mape i upis."""
    return {s['id'] for s in spomenici} | _ids(BEZ_LOKACIJE, ARHIVA)


def godina_starog_stanja(s, izvori_stanja):
    godina = izvori_stanja.get(s['id'], {}).get('godina')
    return godina if s.get('stanje') and godina and godina <= STARO_STANJE_DO else None


# Izvori su samo za alate, pa su u zasebnim fajlovima (ID -> izvor). Putanje se citaju pri svakom pozivu,
# da izolovana proba (zamena putanja u testu) ne pise u prave podatke.
def _izdvoj_izvore(zapisi, ostali_ids):
    ids = {s['id'] for s in zapisi} | ostali_ids
    # provera pre prvog upisa, da greska ne ostavi izvore i mapu neusaglasene
    if lose := [s['id'] for s in zapisi if not isinstance(s.get('stanjeIzvor', {}), dict)]: raise ValueError(f'stanjeIzvor mora biti {{naziv, godina, url}}: {lose}')
    for s in zapisi:  # izvedena polja; ponovo ih racunaju funkcije za cuvanje
        for polje in ('stanjeGodina', 'ocena', 'prednost'): s.pop(polje, None)
    for polje, putanja in (('izvor', IZVORI), ('stanjeIzvor', IZVORI_STANJA)):
        izvori = _ucitaj(putanja, {})
        for s in zapisi:
            if polje in s:
                izvori[s['id']] = s.pop(polje)
        upisi_json(putanja, dict(sorted((i, u) for i, u in izvori.items() if i in ids)))


def _upisi_ocene(zapisi):
    izvori = _ucitaj(IZVORI, {})
    znaci = dodeli_strane(zapisi, izvori, ucitaj_znake())
    for s in zapisi:
        s.update(oceni(s, izvori.get(s['id'], ''), znaci))


def _skloni_zastarele_prevode(spomenici):
    """Ruski prevod važi samo za tekst sa kog je preveden: kad se tekst promeni, prevod se briše, pa ga alati/ruski.py opet traži."""
    stari = {s['id']: s for s in ucitaj_bazu()}
    nazivi, detalji, natpisi = (_ucitaj(p, {}) for p in (PREVODI_RU_NAZIVI, PREVODI_RU_DETALJI, PREVODI_RU_NATPISI))
    domaci = lambda s: (s.get('opis') or {}).get('sh')
    brisano = set()
    for s in spomenici:
        i, star = s['id'], stari.get(s['id'])
        if not star: continue
        if star.get('naziv') != s.get('naziv') and nazivi.pop(i, None): brisano.add(PREVODI_RU_NAZIVI)
        if star.get('natpis') != s.get('natpis') and natpisi.pop(i, None): brisano.add(PREVODI_RU_NATPISI)
        if domaci(star) != domaci(s) and detalji.get('opisi', {}).pop(i, None): brisano.add(PREVODI_RU_DETALJI)
        kartica = detalji.get('spomenici', {}).get(i, {})
        for polje in [p for p in kartica if star.get(p) != s.get(p)]:
            del kartica[polje]
            brisano.add(PREVODI_RU_DETALJI)
    for putanja, paket in ((PREVODI_RU_NAZIVI, nazivi), (PREVODI_RU_DETALJI, detalji), (PREVODI_RU_NATPISI, natpisi)):
        if putanja in brisano: upisi_json(putanja, paket)


@zakljucani_podaci()
def sacuvaj_bazu(spomenici):
    """Upisuje cele zapise mape: osnovu u dva fajla po važnosti, detalje, natpise i engleske nazive u svoje fajlove, a izvore posebno."""
    _skloni_zastarele_prevode(spomenici)
    ostali_ids = _ids(BEZ_LOKACIJE, ARHIVA)
    _izdvoj_izvore(spomenici, ostali_ids)
    _izdvoj_provere(spomenici, ostali_ids)
    izvori_stanja = _ucitaj(IZVORI_STANJA, {})
    for s in spomenici:
        if godina := godina_starog_stanja(s, izvori_stanja): s['stanjeGodina'] = godina
    _upisi_ocene(spomenici)
    osnove, detalji, prevodi, opisi_en, natpisi = [], {}, {}, {}, {}
    for s in map(poredaj, spomenici):
        detalj = {k: s[k] for k in POLJA_DETALJA if k in s}
        if 'natpis' in detalj:
            natpisi[s['id']] = detalj['natpis']
            detalj['natpis'] = True
        if 'en' in detalj.get('opis', {}):
            opisi_en[s['id']] = detalj['opis']['en']
            detalj['opis'] = {jezik: tekst for jezik, tekst in detalj['opis'].items() if jezik != 'en'}
        if detalj: detalji[s['id']] = detalj
        if 'nazivEn' in s: prevodi[s['id']] = s['nazivEn']
        osnove.append({k: v for k, v in s.items() if k not in POLJA_DETALJA and k != 'nazivEn'})
    stari_natpisi = _ucitaj(NATPISI, {})
    svi_natpisi = {**stari_natpisi, **natpisi}
    # Dok se detalji ne zamene, njihovim oznakama još trebaju stari tekstovi.
    if svi_natpisi != stari_natpisi or not os.path.exists(NATPISI):
        upisi_json(NATPISI, dict(sorted(svi_natpisi.items())))
    upisi_json(OPISI_EN, dict(sorted(opisi_en.items())))
    upisi_json(DETALJI, dict(sorted(detalji.items())))
    if natpisi != svi_natpisi:
        upisi_json(NATPISI, dict(sorted(natpisi.items())))
    upisi_json(PREVODI_EN, dict(sorted(prevodi.items())))
    na_pocetku = vidljivi_na_pocetku(osnove)
    upisi_json(ISTAKNUTI, [s for s in osnove if s['id'] in na_pocetku])
    upisi_json(OSTALI, [s for s in osnove if s['id'] not in na_pocetku])


@zakljucani_podaci()
def sacuvaj_bez_lokacije(zapisi):
    ostali_ids = _ids(ISTAKNUTI, OSTALI, ARHIVA)
    _izdvoj_izvore(zapisi, ostali_ids)
    _izdvoj_provere(zapisi, ostali_ids)
    _upisi_ocene(zapisi)
    upisi_json(BEZ_LOKACIJE, zapisi)


@zakljucani_podaci()
def sacuvaj_arhivu(zapisi):
    ostali_ids = _ids(ISTAKNUTI, OSTALI, BEZ_LOKACIJE)
    _izdvoj_izvore(zapisi, ostali_ids)
    _izdvoj_provere(zapisi, ostali_ids)
    upisi_json(ARHIVA, [poredaj(s) for s in zapisi])


def _izdvoj_provere(zapisi, ostali_ids):
    provere = _ucitaj(PROVERE_SPOMENIKA, {})
    for s in zapisi:
        for polje in POLJA_PROVERE:
            if polje in s:
                provere.setdefault(s['id'], {})[polje] = s.pop(polje)
    ids = {s['id'] for s in zapisi} | ostali_ids
    upisi_json(PROVERE_SPOMENIKA, dict(sorted((i, p) for i, p in provere.items() if i in ids)))
