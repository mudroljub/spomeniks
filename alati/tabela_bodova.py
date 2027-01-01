"""Tabela poena u docs/BODOVANJE.md, napravljena iz bodovanje.py. Upisuje je `python -I alati/bodovanje.py`, pa se u dokumentu ne menja ručno."""
from itertools import groupby

from bodovanje import BODOVI, BODOVI_RUSEVINE, GRUPE_MERILA, NEPREGLEDANA_RUSEVINA, RAZLOZI_GRUPA, UREDNICKI_BODOVI, VREDNOST_VRSTE

DOKUMENT = 'docs/BODOVANJE.md'
POCETAK, KRAJ = '<!-- tabela poena: upisuje je alati/bodovanje.py -->', '<!-- kraj tabele poena -->'
NAZIVI_VRSTA = {'spomen-kuca': 'spomen-kuća', 'spomen-obelezje': 'spomen-obeležje', 'spomen-cesma': 'spomen-česma', 'spomen-ploca': 'spomen-ploča'}


def _broj(bodovi):
    return str(bodovi).replace('.', ',').replace('-', '−')


def _vrste():
    po_vrednosti = sorted(VREDNOST_VRSTE, key=VREDNOST_VRSTE.get, reverse=True)  # stabilno, pa vrste ostaju po redu iz koda
    for bodovi, vrste in groupby(po_vrednosti, key=VREDNOST_VRSTE.get):
        yield ', '.join(NAZIVI_VRSTA.get(vrsta, vrsta) for vrsta in vrste), bodovi


def _po_broju(opis, bodovi):
    """Merilo čiji poeni zavise od broja: po red za svaki raspon sa istim poenima, bez onih koji ne nose ništa."""
    for vrednost, grupa in groupby(range(len(bodovi)), key=lambda broj: bodovi[broj]):
        brojevi = list(grupa)
        raspon = f'{brojevi[0]} i više' if brojevi[-1] == len(bodovi) - 1 else '–'.join(map(str, dict.fromkeys((brojevi[0], brojevi[-1]))))
        if vrednost: yield f'{opis}: {raspon}', vrednost


def _merila(opisi):
    for merilo, opis in opisi.items():
        if isinstance(BODOVI[merilo], tuple): yield from _po_broju(opis, BODOVI[merilo])
        else: yield opis, BODOVI[merilo]


def _veliko(tekst):
    return tekst[0].upper() + tekst[1:]


def napravi():
    grupe = {
        'Vrsta': _vrste(),
        **{grupa: _merila(opisi) for grupa, opisi in GRUPE_MERILA.items()},
        'Ruševina': [*((opis, bodovi) for bodovi, opis in BODOVI_RUSEVINE.items()), ('srušen, nemamo snimak ostataka', NEPREGLEDANA_RUSEVINA)],
        'Urednički izbor': [('odluka korisnika', ' ili '.join(map(_broj, sorted(UREDNICKI_BODOVI, reverse=True))))],
        'Nema šta da se obiđe': [('uklonjen, ili zatvoren bez `vrediSpolja`', 'ukupno 0')],
    }
    redovi = ['| Grupa | Merilo | Bodovi |', '| --- | --- | ---: |']
    for grupa, merila in grupe.items():
        poredjano = sorted(merila, key=lambda red: red[1], reverse=True)
        if grupa in RAZLOZI_GRUPA: poredjano.insert(0, (RAZLOZI_GRUPA[grupa], ''))
        for i, (opis, bodovi) in enumerate(poredjano):
            redovi.append(f"| {'' if i else f'**{grupa}**'} | {_veliko(opis)} | {_broj(bodovi)} |")
    return '\n'.join(redovi)


def upisi(putanja=DOKUMENT):
    """Menja samo deo između oznaka; `index` pada ako ih u dokumentu nema, umesto da tabela tiho ostane stara."""
    with open(putanja, encoding='utf-8', newline='') as f: stari = f.read()
    kraj_reda = '\r\n' if '\r\n' in stari else '\n'
    od = stari.index(POCETAK) + len(POCETAK)
    novi = stari[:od] + f'\n\n{napravi()}\n\n'.replace('\n', kraj_reda) + stari[stari.index(KRAJ, od):]
    if novi != stari:
        with open(putanja, 'w', encoding='utf-8', newline='') as f: f.write(novi)
