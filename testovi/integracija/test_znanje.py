"""Mreža znanja: čitanje datuma i uvoda članaka, vrste, veze u oba smera i provera podataka."""
from pathlib import Path
import sys
import unittest
from unittest import mock

KOREN = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(KOREN / 'alati'))
import znanje  # noqa: E402
from znanje import datum, heroj_po_uvodu, latinica, neispravno, opis_iz_uvoda, oznaci_heroje, sazmi, spisak_imenjaka, sredi_veze, veza_iz_kategorije, veze_iz_izvora, vrsta_stavke  # noqa: E402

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
        for tekst, heroj in [('борац и [[народни херој Југославије|народни херој]].', True), ('Za narodnog heroja proglašen je 1951.', True), ('антифашисткиња и [[народна хероина Југославије]].', True), ('партизан и народен херој.', True),
                             ('Ne bil nositel na ordenot naroden heroj.', False), ('komandant i komesar, obojica narodni heroji.', False), ('sahranjen u Aleji narodnih heroja', False)]:
            with self.subTest(tekst=tekst): self.assertEqual(heroj_po_uvodu(tekst), heroj)

    def test_vrsta(self):
        for naziv, vrsta in [('Prvi splitski partizanski odred', 'jedinica'), ('Bitka na Kozari', 'događaj'), ('Koncentracijski logor Rab', 'mesto'),
                             ('Osvobodilna fronta', 'organizacija'), ('Partizanska željeznica', 'pojam')]:
            with self.subTest(naziv=naziv): self.assertEqual(vrsta_stavke({}, naziv), vrsta)
        self.assertEqual(vrsta_stavke(COVEK, 'Milan Rustanbeg'), 'čovek')

    def test_sazimanje(self):
        stavka = {'c': {**COVEK, 'P569': [['+1911-08-06T00:00:00Z', 11, 'n']], 'P166': [['Q1262166', None, 'n']]},
                  's': {'sr': 'Раде Кончар (револуционар)'}}
        z = sazmi('Q7', stavka, ['sr', "'''Раде Кончар''', борац [[Прва бригада|прве бригаде]]."], None)
        self.assertEqual(z, {'naziv': 'Rade Končar', 'vrsta': 'čovek', 'opis': 'borac prve brigade', 'od': '1911-08-06',
                                               'heroj': True, 'clanci': {'sr': 'Раде Кончар (револуционар)'}})

    def test_veze_iz_izvora(self):
        tvrdnje = {'P7779': [['Q8', None, 'n', ['1941-12', '1943']]], 'P22': [['Q5', None, 'n']], 'P1889': [['Q6', None, 'n']], 'P999': [['Q4', None, 'n']]}
        veze = veze_iz_izvora('Q7', {'c': tvrdnje}, ['sr', 'борац [[Прва бригада|прве бригаде]]', ['Борци Прве бригаде', 'Рођени 1911.']], {('sr', 'Прва бригада'): 'Q3'})
        self.assertEqual(veze, [['Q7', 'borac', 'Q8', '1941-12', '1943'], ['Q5', 'roditelj', 'Q7', None, None], ['Q7', 'pominje', 'Q4', None, None],
                                ['Q7', 'pominje', 'Q3', None, None], ['Q7', 'borac', 'Q3', None, None]])

    def test_kategorija_vodi_samo_ka_jedinici_istog_naziva(self):
        clanci = {('sr', 'Прва пролетерска ударна бригада'): 'Q1', ('sr', 'Друга далматинска пролетерска ударна бригада'): 'Q2',
                  ('sr', 'Четврта пролетерска црногорска ударна бригада'): 'Q4', ('sl', 'Прва бригада'): 'Q9'}
        for kategorija, veza in [('Борци Прве пролетерске бригаде', ('borac', 'Q1')), ('Борци Друге далматинске бригаде', ('borac', 'Q2')),
                                 ('Борци Четврте пролетерске бригаде', ('borac', 'Q4')), ('Борци Друге пролетерске бригаде', None), ('Борци Прве бригаде', None),
                                 ('Бањички логораши', None), ('Рођени 1911.', None)]:
            with self.subTest(kategorija=kategorija): self.assertEqual(veza_iz_kategorije(kategorija, clanci), veza)

    def test_sredi_veze(self):
        mreza = {'Q9': {'vrsta': 'događaj'}, 'Q7': {'vrsta': 'čovek'}, 'Q8': {'vrsta': 'jedinica'}, 'Q6': {'vrsta': 'čovek', 'veze': [['rođak', 'Q7']]}}
        veze = [['Q7', 'pominje', 'Q8'], ['Q7', 'borac', 'Q8'], ['Q7', 'borac', 'Q8', '1941', None],  # poznat odnos istiskuje pominjanje, a godine ostaju
                ['Q9', 'pominje', 'Q7'], ['Q7', 'pominje', 'Q9'],                                    # pominju se međusobno: jedna veza
                ['Q7', 'brat ili sestra', 'Q6'], ['Q6', 'brat ili sestra', 'Q7'],                    # uzajamna veza, na manjoj oznaci
                ['Q8', 'borac', 'Q9'], ['Q7', 'borac', 'Q5'], ['Q7', 'rođak', 'Q7']]                 # pogrešne vrste, van mreže, ka sebi
        mreza = sredi_veze(mreza, [[*v, None, None][:5] for v in veze])
        self.assertEqual({q: z.get('veze') for q, z in mreza.items()}, {
            'Q6': [['brat ili sestra', 'Q7']], 'Q7': [['borac', 'Q8', '1941', None], ['pominje', 'Q9']], 'Q8': [['pominje', 'Q9']], 'Q9': None})
        self.assertEqual(neispravno({q: {**z, 'naziv': q} for q, z in mreza.items()}, {}), [])

    def test_preuzimanje_spaja_nastavke_kategorija(self):
        strana = lambda **p: {'query': {'pages': [{'title': 'Раде Кончар', **p}]}}
        odgovori = [{'entities': {'Q7': {'claims': {'P7779': [{'rank': 'normal', 'mainsnak': {'datavalue': {'value': {'entity-type': 'item', 'id': 'Q8'}}},
                                                                'qualifiers': {'P580': [{'datavalue': {'value': {'time': '+1941-12-22T00:00:00Z', 'precision': 11}}}]}}]},
                                          'sitelinks': {'srwiki': {'title': 'Раде Кончар'}}}}},
                    {**strana(revisions=[{'slots': {'main': {'content': 'увод'}}}], categories=[{'title': 'Категорија:А'}]), 'continue': {'clcontinue': 'x'}},
                    strana(categories=[{'title': 'Категорија:Б'}])]
        with mock.patch.object(znanje, '_pozovi', side_effect=odgovori) as poziv, mock.patch.object(znanje.time, 'sleep'):
            stavke, uvodi = znanje.preuzmi(['Q7'])
        self.assertEqual(stavke['Q7']['c']['P7779'], [['Q8', None, 'n', ['1941-12-22', None]]])
        self.assertEqual(uvodi, {'Q7': ['sr', 'увод', ['А', 'Б']]})
        self.assertEqual(poziv.call_args.kwargs['clcontinue'], 'x')

    def test_spisak_imenjaka(self):
        self.assertTrue(spisak_imenjaka({'c': {'P31': [['Q4167410', None, 'n']]}}))
        self.assertFalse(spisak_imenjaka({'c': COVEK}))

    def test_latinica(self):
        self.assertEqual(latinica('Љубо Шерцер, Џемал и НОБ'), 'Ljubo Šercer, Džemal i NOB')

    def test_neispravna_mreza(self):
        dobra = {'Q1': {'vrsta': 'čovek', 'od': '1911', 'do': '1942-05', 'heroj': True, 'veze': [['učesnik', 'Q2']]}, 'Q2': {'naziv': 'Bitka', 'vrsta': 'događaj'}}
        posvete = {'Q1': {'naziv': {'sh': 'A'}, 'heroj': True}}
        self.assertEqual(neispravno(dobra, posvete), [])
        self.assertEqual(neispravno({}, posvete), [])
        bez_oznake = {'Q1': {'naziv': {'sh': 'A'}}}
        self.assertEqual([q for q, _ in neispravno(dobra, bez_oznake)], ['Q1'])
        self.assertTrue(oznaci_heroje(bez_oznake, dobra))
        self.assertEqual(bez_oznake, posvete)
        self.assertFalse(oznaci_heroje(bez_oznake, dobra))
        for izmena in ({'vrsta': 'heroj'}, {'od': '4.8.1911'}, {'od': '1950'}, {'heroj': False}, {'veze': [['učesnik', 'Q3']]}, {'veze': [['pominje', 'Q1']]}, {'veze': [['borac', 'Q2']]}, {'veze': [['drug', 'Q2']]},
                       {'veze': [['učesnik', 'Q2'], ['pominje', 'Q2']]}, {'veze': [['učesnik', 'Q2', '1941']]}, {'veze': [['učesnik', 'Q2', 'leto', None]]}, {'naziv': 'A'}, {'visak': 1}):
            with self.subTest(izmena=izmena): self.assertEqual({q for q, _ in neispravno({**dobra, 'Q1': {**dobra['Q1'], **izmena}}, posvete)}, {'Q1'})
        self.assertEqual([q for q, _ in neispravno({**dobra, 'Q2': {**dobra['Q2'], 'veze': [['pominje', 'Q1']]}}, posvete)], ['Q2'])
        self.assertEqual([q for q, _ in neispravno(dobra, {**posvete, 'Q5': {}})], ['Q5'])


if __name__ == '__main__':
    unittest.main()
