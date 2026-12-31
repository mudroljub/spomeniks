"""Slike koje čuvamo, a aplikacija ih ne prikazuje, grupisane po spomeniku.

Slike su u slike/neprikazane/<ID spomenika>/<godina>-<redni broj>.webp, a potpis i izvor svake u SPISAK, po istom ID-ju.
Sve slike jednog spomenika: python -I alati/neprikazane.py <deo ID-ja>
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zapis import upisi_json, zakljucani_podaci

FOLDER = 'slike/neprikazane'
SPISAK = 'data/izvori/neprikazane-slike.json'
GODINA = r'(19|20)\d\d(-ih)?'
POLJA = {'slika', 'godina', 'potpis', 'izvor', 'prikazuje'}


def ucitaj():
    if not os.path.exists(SPISAK): return {}
    with open(SPISAK, encoding='utf8') as f:
        return json.load(f)


def skloni(id_spomenika, fajl, potpis, godina=None, izvor=None, prikazuje=None):
    """Premesti sliku u folder njenog spomenika i upiši odakle je; vraća novu putanju."""
    with zakljucani_podaci():
        spisak = ucitaj()
        osnova = f"{FOLDER}/{id_spomenika}/{(godina or 'bez-godine').replace('-ih', 'ih')}"
        n = 1
        while os.path.exists(f'{osnova}-{n}.webp'): n += 1
        slika = f'{osnova}-{n}.webp'
        podaci = {'slika': slika, 'godina': godina, 'potpis': potpis, 'izvor': izvor, 'prikazuje': prikazuje}
        os.makedirs(os.path.dirname(slika), exist_ok=True)
        os.replace(fajl, slika)
        spisak.setdefault(id_spomenika, []).append({k: v for k, v in podaci.items() if v})
        upisi_json(SPISAK, dict(sorted(spisak.items())))
        return slika


def neispravne(ids):
    """Slike bez podataka, podaci bez slike, nepoznat spomenik i pogrešan folder."""
    lose, upisane = [], set()
    for i, slike in ucitaj().items():
        if i not in ids: lose.append((i, 'nepoznat spomenik'))
        for s in slike:
            putanja = s.get('slika', '')
            upisane.add(putanja)
            if not (os.path.exists(putanja) and os.path.dirname(putanja) == f'{FOLDER}/{i}' and s.get('potpis')
                    and set(s) <= POLJA and re.fullmatch(GODINA, s.get('godina', '1941'))): lose.append((i, putanja))
    na_disku = {f'{koren}/{f}'.replace('\\', '/') for koren, _, fajlovi in os.walk(FOLDER) for f in fajlovi}
    return lose + [(f, 'nije u spisku') for f in sorted(na_disku - upisane)]


if __name__ == '__main__':
    for i, slike in ucitaj().items():
        if sys.argv[1:] and sys.argv[1] in i:
            for s in slike: print(' | '.join(s[k] for k in ('slika', 'godina', 'potpis', 'prikazuje', 'izvor') if k in s))
