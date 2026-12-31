"""Red složenih celina: šta ulazi, šta ishod izbacuje i kada je grupa susednih spomenika kandidat."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
import celine  # noqa: E402

PRAZNO = {'predmeti': {}, 'pregledanaSlika': []}


def zapis(i, vrsta='spomenik', metara=0, **dodatno):
    return {'id': i, 'vrsta': vrsta, 'ocena': 4, 'koordinate': {'lat': 44 + metara / 111000, 'lng': 20.0}, **dodatno}


def idjevi(zapisi):
    return [s['id'] for s in zapisi]


class RedTest(unittest.TestCase):
    def test_podeljene_celine_i_nize_vrste_nisu_u_redu(self):
        baza = [zapis('park', 'spomen-park'), zapis('deo', celina='park'), zapis('sam'), zapis('bista', 'bista'), zapis('ploca', 'spomen-ploca')]
        self.assertEqual(idjevi(celine.red(baza, PRAZNO)), ['sam'])

    def test_ishod_izbacuje_spomenik_i_zapise_koje_navodi(self):
        baza = [zapis(i) for i in ('a', 'b', 'c', 'd', 'e')]
        ishodi = {'predmeti': {'a': {'ishod': 'celina', 'delovi': [{'naziv': 'B', 'vrsta': 'spomenik', 'id': 'b'}, {'naziv': 'nov', 'vrsta': 'reljef'}]},
                               'c': {'ishod': 'susedi', 'susedi': ['d']}}, 'pregledanaSlika': []}
        self.assertEqual(idjevi(celine.red(baza, ishodi)), ['e'])
        self.assertEqual(celine.red(baza, {**ishodi, 'pregledanaSlika': ['e']}), [])

    def test_najvazniji_je_prvi(self):
        self.assertEqual(idjevi(celine.red([zapis('a'), {**zapis('b'), 'ocena': 9}], PRAZNO)), ['b', 'a'])


class GrupeTest(unittest.TestCase):
    def test_grob_i_ploca_nisu_razlog_za_podelu(self):
        baza = [zapis('spomenik'), zapis('ploca', 'spomen-ploca', 20), zapis('groblje', 'groblje', 40)]
        self.assertEqual(celine.grupe(baza, PRAZNO), [])

    def test_bista_uz_spomenik_je_kandidat_dok_nema_ishoda(self):
        baza = [zapis('spomenik'), zapis('bista', 'bista', 60), zapis('daleko', 'bista', 400)]
        self.assertEqual([sorted(idjevi(g)) for g in celine.grupe(baza, PRAZNO)], [['bista', 'spomenik']])
        self.assertEqual(celine.grupe(baza, {'predmeti': {'spomenik': {'ishod': 'susedi', 'susedi': ['bista']}}, 'pregledanaSlika': []}), [])

    def test_nepovezano_delo_uz_postojecu_celinu(self):
        baza = [zapis('park', 'spomen-park'), zapis('deo', celina='park', metara=10), zapis('bista', 'bista', 50)]
        self.assertEqual(len(celine.grupe(baza, PRAZNO)), 1)
        self.assertEqual(celine.grupe([*baza[:2], {**baza[2], 'celina': 'park'}], PRAZNO), [])

    def test_priblizna_tacka_ne_pravi_grupu(self):
        self.assertEqual(celine.grupe([zapis('spomenik'), zapis('bista', 'bista', 10, priblizno=True)], PRAZNO), [])


class SpisakTest(unittest.TestCase):
    def test_podeljena_celina_ispada_sa_spiska(self):
        ishodi = {'predmeti': {'a': {'ishod': 'celina'}, 'b': {'ishod': 'celina', 'podeljeno': '2027-01-01'}, 'c': {'ishod': 'jedno-delo'}}, 'pregledanaSlika': []}
        self.assertEqual([i for i, _ in celine.nadjene([zapis('a'), zapis('b'), zapis('c')], ishodi)], ['a'])


if __name__ == '__main__':
    unittest.main()
