"""Transkripcija ličnih imena i mesta na ruski, po pravilima koja ruski koristi za južnoslovenske jezike."""
import re

CIRILICA = dict(zip('абвгдежзијклмнопрстуфхцчшђћ', 'abvgdežzijklmnoprstufhcčšđć')) | {
    'љ': 'lj', 'њ': 'nj', 'џ': 'dž', 'ѓ': 'ǵ', 'ќ': 'ḱ', 'ѕ': 'dz'}
SLOVA = {
    'a': 'а', 'b': 'б', 'v': 'в', 'g': 'г', 'd': 'д', 'đ': 'дж', 'e': 'е', 'ž': 'ж', 'z': 'з', 'i': 'и', 'j': 'й', 'k': 'к',
    'l': 'л', 'm': 'м', 'n': 'н', 'o': 'о', 'p': 'п', 'r': 'р', 's': 'с', 't': 'т', 'ć': 'ч', 'u': 'у', 'f': 'ф', 'h': 'х',
    'c': 'ц', 'č': 'ч', 'š': 'ш', 'w': 'в', 'y': 'и', 'x': 'кс', 'q': 'к', 'ö': 'ё', 'ü': 'ю', 'ä': 'е', 'ë': 'е', 'á': 'а',
    'é': 'е', 'í': 'и', 'ó': 'о', 'ú': 'у', 'ő': 'ё', 'ű': 'ю', 'è': 'е', 'à': 'а', 'ì': 'и', 'ò': 'о', 'ù': 'у', 'â': 'а',
    'ê': 'е', 'ç': 'ч', 'ň': 'нь', 'ř': 'рж', 'ý': 'и', 'ě': 'е', 'ľ': 'ль', 'ß': 'с'}
MEKI = {'lj': 'л', 'nj': 'н', 'ǵ': 'г', 'ḱ': 'к'}
POSLE_MEKOG = {'a': 'я', 'e': 'е', 'i': 'и', 'o': 'ьо', 'u': 'ю'}
POSLE_J = {'a': 'я', 'e': 'е', 'i': 'и', 'o': 'йо', 'u': 'ю'}
SAMOGLASNICI = 'aeiou'
# oblici koji su u ruskom odavno ustaljeni drugačije nego što pravilo daje
USTALJENO = {
    'josip': 'Иосип', 'josif': 'Иосиф', 'stjepan': 'Степан', 'valter': 'Вальтер', 'viktor': 'Виктор', 'dr': 'д-р', 'mr': 'м-р',
    'filip': 'Филипп', 'beograd': 'Белград', 'trst': 'Триест', 'solun': 'Салоники', 'beč': 'Вена', 'gorica': 'Горица',
    'viljem': 'Вильем', 'in': 'и'}
PREDLOZI = {'na', 'nad', 'ob', 'od', 'pod', 'pri', 'kod', 'kraj', 'u', 'v', 'z', 'i', 'in', 'de', 'на', 'код', 'под', 'у', 'и'}


def _rec(rec):
    if re.fullmatch('[IVX]{2,}', rec): return rec  # rimski broj
    mala = rec.lower()
    mala = ''.join(CIRILICA.get(z, z) for z in mala)
    if mala in USTALJENO:
        rusko = USTALJENO[mala]
        return rusko if rec[0].isupper() else rusko.lower()
    izlaz, i = '', 0
    while i < len(mala):
        prethodno, dva, z = mala[i - 1] if i else '', mala[i:i + 2], mala[i]
        meko = dva if dva in MEKI else z if z in MEKI else ''
        if meko:
            i += len(meko)
            sledece = mala[i:i + 1]
            izlaz += MEKI[meko] + POSLE_MEKOG.get(sledece, '' if sledece == 'j' else 'ь')
            i += sledece in SAMOGLASNICI and bool(sledece)
        elif dva == 'dž':
            izlaz += 'дж'; i += 2
        elif dva == 'šč':
            izlaz += 'щ'; i += 2
        elif z == 'j':
            sledece = mala[i + 1:i + 2]
            iza_suglasnika = bool(prethodno) and prethodno not in SAMOGLASNICI
            if sledece and sledece in SAMOGLASNICI:
                izlaz += ('ь' + ('о' if sledece == 'o' else POSLE_J[sledece])) if iza_suglasnika else POSLE_J[sledece]
                i += 2
            else:
                izlaz += 'ь' if iza_suglasnika else 'й'
                i += 1
        elif z == 'e' and (not prethodno or prethodno in 'ao'):
            izlaz += 'э'; i += 1
        else:
            izlaz += SLOVA.get(z, z); i += 1
    if rec.isupper() and len(rec) > 1: return izlaz.upper()
    return izlaz[:1].upper() + izlaz[1:] if rec[0].isupper() else izlaz


RECI = re.compile(r"[^\W\d_]+(?:\u0301)?")


def _tekst(tekst):
    tekst = RECI.sub(lambda m: _rec(m[0]), tekst)
    return re.sub(r'[„“"]([^„“”"]+)[“”"]', r'«\1»', tekst)


def ime(tekst):
    """Lično ime. Pridevska prezimena dobijaju ruski nastavak."""
    tekst = _tekst(tekst)
    tekst = re.sub(r'(?<=[а-я]{2})л(ск[иа])\b', r'ль\1', tekst)
    tekst = re.sub(r'(?<=[а-яь]{2}[сц]к)и\b', 'ий', tekst)
    return re.sub(r'(?<=[а-яь]{2}[сц]к)а\b', 'ая', tekst)


def mesto(tekst):
    """Ime naselja; ruski više reči jednog imena spaja crticom."""
    tekst = RECI.sub(lambda m: m[0] if m[0] in PREDLOZI else m[0][0].upper() + m[0][1:], tekst)
    return re.sub(r'(?<=[^\W\d_]) (?=[^\W\d_])(?![IVX]+\b)', '-', _tekst(tekst))
