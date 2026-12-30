"""Mreža znanja: čitanje datuma i uvoda članaka, vrste, veze u oba smera i provera podataka."""
from pathlib import Path
import sys
import unittest

KOREN = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(KOREN / 'alati'))
from znanje import datum, heroj_po_uvodu, latinica, neispravno, opis_iz_uvoda, sazmi, spisak_imenjaka, sredi_veze, vrsta_stavke  # noqa: E402

COVEK = {'P31': [['Q5', None, 'n']]}


class ZnanjeTest(unittest.TestCase):
    def test_datum_cuva_samo_ono_sto_svi_izvori_potvrdjuju(self):
        dan = lambda d, rang='n': [f'+{d}T00:00:00Z', 11, rang]
        self.assertEqual(datum([dan('1941-08-04')]), '1941-08-04')
        self.assertEqual(datum([dan('1941-08-04'), ['+1941-00-00T00:00:00Z', 9, 'n']]), '1941-08-04')
        self.assertEqual(datum([dan('1941-08-04'), dan('1941-08-09')]), '1941-08')
        self.assertEqual(datum([dan('1941-08-04'), dan('1941-10-09')]), '1941')
        self.assertIsNone(datum([dan('1941-08-04'), dan('1942-08-04')]))
        self.assertEqual(datum([dan('1941-08-04', 'p'), dan('1942-08-04')]), '1941-08-04')
        self.assertIsNone(datum([['+1900-00-00T00:00:00Z', 7, 'n']]))

    def test_opis_je_prva_recenica_bez_imena_i_zagrade(self):
        self.assertEqual(opis_iz_uvoda("{{Info|a={{b}}}}\n'''Раде Кончар''' ([[Кончарев Крај]], [[6. 8.]] [[1911]] — [[Шибеник]], 22. 5. 1942), организатор "
                                       "устанка у [[Хрватска|Хрватској]] и [[народни херој]].<ref>x</ref> Био је"), 'organizator ustanka u Hrvatskoj i narodni heroj')
        self.assertEqual(opis_iz_uvoda("'''Bitka na Sutjesci''' je bila bitka vođena od 15. maja do 15. juna 1943. godine. Druga"),
                         'bitka vođena od 15. maja do 15. juna 1943. godine')
        self.assertEqual(opis_iz_uvoda("{{Heroj M\n|smrt=1986. ('''73''' god.)\n|rat={ NOB\n}}\n'''Danilo Lekić''' (Kralje, 1913 — Beograd, narodni heroj, komandant."),
                         'narodni heroj, komandant')
        self.assertIsNone(opis_iz_uvoda('bez podebljanog imena'))

    def test_heroj_po_uvodu(self):
        for tekst, heroj in [('борац и [[народни херој Југославије|народни херој]].', True), ('Za narodnog heroja proglašen je 1951.', True), ('партизан и народен херој.', True),
                             ('Ne bil nositel na ordenot naroden heroj.', False), ('komandant i komesar, obojica narodni heroji.', False), ('sahranjen u Aleji narodnih heroja', False)]:
            with self.subTest(tekst=tekst): self.assertEqual(heroj_po_uvodu(tekst), heroj)

    def test_vrsta(self):
        for naziv, vrsta in [('Prvi splitski partizanski odred', 'jedinica'), ('Bitka na Kozari', 'događaj'), ('Koncentracijski logor Rab', 'mesto'),
                             ('Osvobodilna fronta', 'organizacija'), ('Partizanska željeznica', 'pojam')]:
            with self.subTest(naziv=naziv): self.assertEqual(vrsta_stavke({}, naziv), vrsta)
        self.assertEqual(vrsta_stavke(COVEK, 'Milan Rustanbeg'), 'čovek')

    def test_sazimanje_i_veze(self):
        stavka = {'c': {**COVEK, 'P569': [['+1911-08-06T00:00:00Z', 11, 'n']], 'P166': [['Q1262166', None, 'n']], 'P607': [['Q9', None, 'n']]},
                  's': {'sr': 'Раде Кончар (револуционар)'}}
        z = sazmi('Q7', stavka, ['sr', "'''Раде Кончар''', борац [[Прва бригада|прве бригаде]]."], None, {('sr', 'Прва бригада'): 'Q8'})
        self.assertEqual({**z, 'veze': None}, {'naziv': 'Rade Končar', 'vrsta': 'čovek', 'opis': 'borac prve brigade', 'od': '1911-08-06',
                                               'heroj': True, 'clanci': {'sr': 'Раде Кончар (револуционар)'}, 'veze': None})
        self.assertLessEqual({'Q8', 'Q9'}, z['veze'])
        mreza = sredi_veze({'Q9': {'vrsta': 'događaj', 'veze': ['Q7']}, 'Q7': z, 'Q8': {'vrsta': 'jedinica'}})
        self.assertEqual([(q, m.get('veze')) for q, m in mreza.items()], [('Q7', ['Q8', 'Q9']), ('Q8', None), ('Q9', None)])

    def test_spisak_imenjaka(self):
        self.assertTrue(spisak_imenjaka({'c': {'P31': [['Q4167410', None, 'n']]}}))
        self.assertFalse(spisak_imenjaka({'c': COVEK}))

    def test_latinica(self):
        self.assertEqual(latinica('Љубо Шерцер, Џемал и НОБ'), 'Ljubo Šercer, Džemal i NOB')

    def test_neispravna_mreza(self):
        dobra = {'Q1': {'vrsta': 'čovek', 'od': '1911', 'do': '1942-05', 'heroj': True, 'veze': ['Q2']}, 'Q2': {'naziv': 'Bitka', 'vrsta': 'događaj'}}
        posvete = {'Q1': {'naziv': {'sh': 'A'}}}
        self.assertEqual(neispravno(dobra, posvete), [])
        self.assertEqual(neispravno({}, posvete), [])
        for izmena in ({'vrsta': 'heroj'}, {'od': '4.8.1911'}, {'od': '1950'}, {'heroj': False}, {'veze': ['Q3']}, {'veze': ['Q1']}, {'naziv': 'A'}, {'visak': 1}):
            with self.subTest(izmena=izmena): self.assertEqual({q for q, _ in neispravno({**dobra, 'Q1': {**dobra['Q1'], **izmena}}, posvete)}, {'Q1'})
        self.assertEqual([q for q, _ in neispravno({**dobra, 'Q2': {**dobra['Q2'], 'veze': ['Q1']}}, posvete)], ['Q1', 'Q2'])
        self.assertEqual([q for q, _ in neispravno(dobra, {**posvete, 'Q5': {}})], ['Q5'])


if __name__ == '__main__':
    unittest.main()
