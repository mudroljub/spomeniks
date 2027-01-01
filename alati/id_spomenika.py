"""Čitljiv, trajan ID za novi spomenik."""

import re
import unicodedata


SLOVA = dict(zip(
    'абвгдђежзијклљмнњопрстћуфхцчџшѓќѕ',
    ['a', 'b', 'v', 'g', 'd', 'đ', 'e', 'ž', 'z', 'i', 'j', 'k', 'l', 'lj', 'm', 'n',
     'nj', 'o', 'p', 'r', 's', 't', 'ć', 'u', 'f', 'h', 'c', 'č', 'dž', 'š', 'gj', 'kj', 'dz'],
))
VRSTA_NA_POCETKU = re.compile(
    r'^(?:spomenik|spomen-obelezje|spomen-obiljezje|spomen-park|spominski-park|'
    r'spomen-ploca|spominska-plosca|spominsko-znamenje|monumento|monument)'
    r'(?:-(?:ai|a))?-'
)

VEZNICI_NA_KRAJU = re.compile(r'(?:-(?:i|u|na|za|od|iz|sa|s|o|kod|pri|in|v|je|ai|da|cez|koji|koja|koju|fasistickog|fasisticnega|fasisticke|ustaskog|cetnickog|narodnog|narodnom|prvog|prvom|drugog|drugom))+$')  # posle skraćivanja ne ostaje započet izraz


def latinica(tekst):
    return ''.join(SLOVA.get(c.lower(), c).capitalize() if c.isupper()
                   else SLOVA.get(c, c) for c in tekst)


def _slug(tekst):
    tekst = latinica(tekst).lower().translate(str.maketrans({'đ': 'dj', 'ł': 'l', 'ß': 'ss'}))
    tekst = unicodedata.normalize('NFKD', tekst)
    return re.sub(r'[^a-z0-9]+', '-', ''.join(c for c in tekst if not unicodedata.combining(c))).strip('-')


def novi_id(mesto, naziv, zauzeti, odrednica=''):
    """Vrati slobodan ID iz potvrđenog mesta i prepoznatljivog naziva."""
    cirilica = bool(re.search('[а-яѓќѕ]', naziv))
    mesto, naziv, odrednica = map(_slug, (mesto, naziv, odrednica))
    if not mesto or not naziv:
        raise ValueError('Za novi ID su potrebni mesto i naziv spomenika.')
    ime = VRSTA_NA_POCETKU.sub('', naziv) or naziv
    if cirilica: ime = ime.removeprefix('na-')  # u makedonskom „на“ pravi dativ, a drugde mesto („na mjestu pogibije“)
    ime = naziv if ime == mesto else ime.removeprefix(mesto + '-')
    osnova = f'{mesto}-{ime}'
    minimum = len(mesto) + 1 + len(ime.split('-', 1)[0])

    def sa_sufiksom(sufiks=''):
        granica = max(minimum, 50 - len(sufiks))
        if len(osnova) <= granica:
            return osnova + sufiks
        if osnova[granica] != '-':
            granica = osnova.rfind('-', 0, granica + 1)
        skraceno = osnova[:granica].rstrip('-')
        return (VEZNICI_NA_KRAJU.sub('', skraceno) if granica > minimum else skraceno) + sufiks

    kandidat = sa_sufiksom()
    if kandidat in zauzeti and odrednica:
        kandidat = sa_sufiksom('-' + odrednica)
    redni_broj = 2
    while kandidat in zauzeti:
        kandidat = sa_sufiksom(f'-{redni_broj}')
        redni_broj += 1
    return kandidat
