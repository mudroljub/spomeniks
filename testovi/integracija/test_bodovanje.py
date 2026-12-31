"""Merila iz docs/BODOVANJE.md, svako posebno, i spiskovi ID-jeva na kojima počivaju."""
import contextlib
import io
import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

KOREN = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(KOREN / 'alati'))
import jezici_clanaka  # noqa: E402
from bodovanje import AUTOKARTA_1986, KEMPENAERS, MOMA_2018, PRAG_CUVENIH, VREDNOST_VRSTE, Znaci, cuven, oceni, strana_na_spomenik_database  # noqa: E402

SR, EN = 'https://sr.wikipedia.org/wiki/A', 'https://en.wikipedia.org/wiki/A'
BISTA = {'id': 'a', 'vrsta': 'bista', 'koordinate': {'lat': 44, 'lng': 20}, 'slika': 'slike/a.webp'}


def procitaj(fajl):
    return json.loads((KOREN / 'data' / fajl).read_text(encoding='utf8'))


class BodovanjeTest(unittest.TestCase):
    def proveri(self, slucajevi, izvor='', znaci=Znaci()):
        for izmena, ocena in slucajevi:
            with self.subTest(izmena=izmena): self.assertEqual(oceni({**BISTA, **izmena}, izvor, znaci)['ocena'], ocena)

    def test_vrsta_i_lakoca_posete(self):
        self.assertEqual({v: VREDNOST_VRSTE[v] for v in ('spomen-park', 'spomenik', 'muzej', 'statua', 'spomen-groblje')}, dict.fromkeys(('spomen-park', 'spomenik', 'muzej', 'statua', 'spomen-groblje'), 2))
        self.proveri([({}, 3), ({'vrsta': 'spomenik'}, 4), ({'vrsta': 'spomen-ploca'}, 2), ({'slika': None}, 2), ({'priblizno': True}, 1),
                      ({'priblizno': True, 'polozaj': 'Kod škole'}, 1), ({'priblizno': True, 'vrsta': 'spomen-ploca', 'slika': None}, 0), ({'koordinate': None}, 2)])

    def test_autor_godina_i_opis_ne_nose_bodove(self):
        self.proveri([({'autor': 'Bogdan Bogdanović', 'godina': '1961', 'opis': {'sh': 'a', 'en': 'b'}}, 3)])

    def test_uklonjen_i_zatvoren_nemaju_ocenu(self):
        self.proveri([({'stanje': 'ostecen'}, 3), ({'stanje': 'nepoznato'}, 3), ({'stanje': 'uklonjen'}, 0),
                      ({'id': 'kozara', 'stanje': 'uklonjen'}, 0), ({'stanje': 'zatvoren'}, 0), ({'stanje': 'zatvoren', 'vrediSpolja': True}, 3)])

    def test_rusevina_gubi_do_dva_boda_prema_ostacima(self):
        self.proveri([({'stanje': 'rusevine'}, 2), ({'stanje': 'rusevine', 'priblizno': True, 'slika': None, 'vrsta': 'spomen-ploca'}, 0)])
        znaci = Znaci(rusevine={'a': 0, 'b': -1, 'c': -2})
        self.proveri([({'id': i, 'stanje': 'rusevine'}, ocena) for i, ocena in (('a', 3), ('b', 2), ('c', 1), ('d', 2))]
                     + [({'id': 'c'}, 3), ({'id': 'c', 'stanje': 'rusevine', 'vrsta': 'spomen-ploca', 'priblizno': True}, 0)], znaci=znaci)
        self.assertLessEqual(set(procitaj('izvori/rusevine.json').values()), {0, -1, -2})

    def test_clanak_i_strani_jezici(self):
        self.proveri([({'wiki': SR}, 4), ({'wikiEn': EN}, 5), ({'wiki': SR, 'wikiEn': EN}, 5), ({'wiki': 'https://opstina.rs/?u=wikipedia.org'}, 3)])
        for jezika, ocena in ((0, 4), (1, 5), (2, 5), (3, 6), (12, 6)):
            self.proveri([({'wiki': SR}, ocena)], znaci=Znaci(jezici={SR: jezika}))

    def test_strana_na_spomenik_database(self):
        baza = 'https://www.spomenikdatabase.org/a'
        self.proveri([({'wiki': baza}, 5)])
        self.proveri([({}, 5), ({'wiki': baza}, 5), ({'wiki': SR}, 6)], izvor=baza)
        self.proveri([({}, 3)], izvor='https://www.spomenikdatabase.org/_files/ugd/a.pdf#page=80')
        # strana o autoru nije strana o spomeniku; autor sam ne menja ocenu
        self.proveri([({'autor': 'Marko Mušič'}, 3), ({'autor': 'Drugi Autor & Marko Mušič'}, 3), ({'autor': 'Drugi Autor'}, 5)],
                     izvor='https://www.spomenikdatabase.org/marko-music')

    def test_vodic_autokarta_i_svetski_spiskovi(self):
        self.proveri([({}, 5)], znaci=Znaci(vodic=frozenset({'a'})))
        self.assertIn('kozara', AUTOKARTA_1986 & MOMA_2018 & KEMPENAERS)
        self.proveri([({'id': 'kozara'}, 9), ({'id': 'kosmaj'}, 6), ({'id': 'popina'}, 6), ({'id': 'batina'}, 6)])

    def test_posveta_nosi_jedan_bod_samo_ratnom_dogadjaju(self):
        znaci = Znaci(ratni_dogadjaji=frozenset({'Q1', 'Q2'}), dogadjaji=frozenset({'bitka'}))
        self.proveri([({'posveta': ['Q1']}, 4), ({'posveta': ['Q3', 'Q2', 'Q1']}, 4), ({'posveta': ['Q3']}, 3), ({'posveta': 'Q1'}, 3),
                      ({'id': 'bitka'}, 4), ({'id': 'bitka', 'posveta': ['Q1']}, 4)], znaci=znaci)

    def test_urednicki_izbor(self):
        znaci = Znaci(izbor={'a': 2, 'b': 1})
        self.proveri([({}, 5), ({'id': 'b'}, 4), ({'id': 'c'}, 3), ({'stanje': 'uklonjen'}, 0)], znaci=znaci)
        self.assertLessEqual(set(procitaj('izvori/urednicki-izbor.json').values()), {1, 2})

    def test_stari_pregledi_nose_po_pola_boda_a_zajedno_najvise_jedan(self):
        znaci = Znaci(pregledi=({'a', 'b', 'c'}, {'a', 'b'}, {'a'}))
        self.proveri([({'id': 'd'}, 3), ({'id': 'c'}, 3.5), ({'id': 'b'}, 4), ({'id': 'a'}, 4)], znaci=znaci)
        self.assertEqual(json.dumps(oceni({**BISTA, 'id': 'b'}, znaci=znaci)), json.dumps({'ocena': 4, 'prednost': 644}))

    def test_najvisa_ocena_i_prednost(self):
        s = {**BISTA, 'id': 'kozara', 'vrsta': 'spomenik', 'wiki': SR, 'autor': 'Autor', 'opis': {'sh': 'a', 'en': 'b'}, 'posveta': ['Q1']}
        sve = oceni(s, 'https://www.spomenikdatabase.org/a', Znaci(frozenset({'kozara'}), frozenset({'Q1'}), jezici={SR: 3}, izbor={'kozara': 2}, pregledi=({'kozara'},) * 3))
        self.assertEqual(sve, {'ocena': 21, 'prednost': 743})

    def test_redosled_pri_istoj_oceni(self):
        """Položaj je ispred opstanka, pa autor, vrednost mesta i opis."""
        jaci = [{}, {'priblizno': True, 'polozaj': 'Kod škole'}, {'priblizno': True}, {'priblizno': True, 'stanje': 'nepoznato', 'autor': 'Autor'},
                {'priblizno': True, 'stanje': 'nepoznato', 'vrsta': 'spomenik'}, {'priblizno': True, 'stanje': 'nepoznato', 'opis': {'sh': 'a', 'en': 'b'}},
                {'priblizno': True, 'stanje': 'nepoznato'}]
        prednosti = [oceni({**BISTA, **izmena})['prednost'] for izmena in jaci]
        self.assertEqual(prednosti, sorted(set(prednosti), reverse=True))

    def test_prag_cuvenih_je_isti_u_aplikaciji(self):
        self.assertEqual([cuven({'ocena': PRAG_CUVENIH - 1}), cuven({'ocena': PRAG_CUVENIH}), cuven({})], [False, True, False])
        self.assertIn(f'export const pragCuvenih = {PRAG_CUVENIH}\n', (KOREN / 'src/utils/vaznost.js').read_text(encoding='utf8'))

    def test_spiskovi_pokazuju_na_postojece_spomenike(self):
        svi = {s['id'] for f in ('spomenici-istaknuti', 'spomenici-ostali', 'van-mape/bez_lokacije', 'van-mape/arhiva') for s in procitaj(f + '.json')}
        self.assertEqual([len(AUTOKARTA_1986), len(MOMA_2018), len(KEMPENAERS)], [47, 17, 25])
        for spisak in (AUTOKARTA_1986, MOMA_2018, KEMPENAERS, set(procitaj('izvori/dogadjaji-bez-clanka.json')), set(procitaj('izvori/urednicki-izbor.json')), set(procitaj('izvori/rusevine.json')), set().union(*procitaj('izvori/stari-pregledi.json').values())):
            self.assertEqual(sorted(spisak - svi), [])

    def test_knjiga_ne_istiskuje_stranu_na_spomenik_database(self):
        """Knjiga kao izvor umesto strane na sajtu oduzela bi spomeniku dva boda."""
        izvori = procitaj('izvori/izvori.json')
        svi = {s['id'] for f in ('spomenici-istaknuti', 'spomenici-ostali') for s in procitaj(f + '.json')}
        clanci = procitaj('detalji.json')
        ciljevi = set()
        for knjiga in (KOREN / 'data' / 'knjige').glob('*.json'):
            for z in procitaj(knjiga):
                if isinstance(z, dict) and strana_na_spomenik_database({}, z.get('prethodniIzvor')):
                    ciljevi.add((z.get('upareno') or z['uparivanje'])['cilj'])
        self.assertIn('vukovar', ciljevi)
        izgubljeni = [c for c in sorted(ciljevi & svi) if not strana_na_spomenik_database(clanci.get(c, {}), izvori.get(c))]
        self.assertEqual(izgubljeni, [])


class JeziciClanakaTest(unittest.TestCase):
    def test_broji_strane_jezike_kroz_preusmerenja_i_vise_odgovora(self):
        sh = 'https://sh.wikipedia.org/wiki/'
        odgovori = [
            {'query': {'normalized': [{'from': 'staro ime', 'to': 'Staro ime'}], 'redirects': [{'from': 'Staro ime', 'to': 'Novo ime'}],
                       'pages': [{'title': 'Novo ime', 'langlinks': [{'lang': 'sr'}, {'lang': 'de'}]}, {'title': 'Domaći'}, {'title': 'Nema', 'missing': True}]},
             'continue': {'llcontinue': 'x'}},
            {'query': {'pages': [{'title': 'Novo ime', 'langlinks': [{'lang': 'fr'}, {'lang': 'simple'}]}, {'title': 'Domaći'}, {'title': 'Nema', 'missing': True}]}},
        ]
        pauze = []
        broj = jezici_clanaka.prebroj_paket('sh', [sh + 'staro_ime', sh + 'Doma%C4%87i', sh + 'Nema'], lambda jezik, p: odgovori.pop(0), pauze.append)
        self.assertEqual(broj, {sh + 'staro_ime': 2, sh + 'Doma%C4%87i': 0})
        self.assertEqual((odgovori, len(pauze)), ([], 1))

    def test_prvo_odbijanje_prekida_i_ostale_jezike(self):
        baza = [{'link': 'https://sr.wikipedia.org/wiki/A'}, {'link': 'https://hr.wikipedia.org/wiki/B'}]
        with patch.multiple(jezici_clanaka, ucitaj_bazu=lambda: baza, ucitaj_bez_lokacije=lambda: [], clanci=lambda s: [s['link']],
                            procitaj_json=lambda *a: {}, upisi_json=lambda *a: None, zakljucani_podaci=contextlib.nullcontext), \
                patch.object(jezici_clanaka, 'prebroj_paket', side_effect=jezici_clanaka.Odbijeno('429')) as poziv, \
                patch.object(jezici_clanaka.time, 'sleep'), patch.object(sys, 'argv', ['x']), \
                patch.object(sys, 'stdout', io.TextIOWrapper(io.BytesIO())):
            self.assertTrue(jezici_clanaka.main())
        self.assertEqual(poziv.call_count, 1)


if __name__ == '__main__': unittest.main()
