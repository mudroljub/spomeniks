"""Merila iz docs/BODOVANJE.md, svako posebno, i spiskovi ID-jeva na kojima počivaju."""
import json
from pathlib import Path
import sys
import unittest

KOREN = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(KOREN / 'alati'))
import jezici_clanaka  # noqa: E402
from bodovanje import AUTOKARTA_1986, KEMPENAERS, MOMA_2018, PRAG_CUVENIH, VREDNOST_VRSTE, Znaci, cuven, oceni  # noqa: E402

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
        self.proveri([({}, 3), ({'vrsta': 'spomenik'}, 4), ({'vrsta': 'spomen-ploca'}, 2), ({'slika': None}, 2), ({'priblizno': True}, 2),
                      ({'priblizno': True, 'polozaj': 'Kod škole'}, 2), ({'koordinate': None}, 2)])

    def test_autor_godina_i_opis_ne_nose_bodove(self):
        self.proveri([({'autor': 'Bogdan Bogdanović', 'godina': '1961', 'opis': {'sh': 'a', 'en': 'b'}}, 3)])

    def test_uklonjen_i_zatvoren_nemaju_ocenu(self):
        self.proveri([({'stanje': 'rusevine'}, 3), ({'stanje': 'ostecen'}, 3), ({'stanje': 'nepoznato'}, 3), ({'stanje': 'uklonjen'}, 0),
                      ({'id': 'kozara', 'stanje': 'uklonjen'}, 0), ({'stanje': 'zatvoren'}, 0), ({'stanje': 'zatvoren', 'vrediSpolja': True}, 3)])

    def test_clanak_i_strani_jezici(self):
        self.proveri([({'wiki': SR}, 4), ({'wikiEn': EN}, 5), ({'wiki': SR, 'wikiEn': EN}, 5), ({'wiki': 'https://opstina.rs/?u=wikipedia.org'}, 3)])
        for jezika, ocena in ((0, 4), (1, 5), (2, 5), (3, 6), (12, 6)):
            self.proveri([({'wiki': SR}, ocena)], znaci=Znaci(jezici={SR: jezika}))

    def test_strana_na_spomenik_database(self):
        baza = 'https://www.spomenikdatabase.org/a'
        self.proveri([({'wiki': baza}, 5)])
        self.proveri([({}, 5), ({'wiki': baza}, 5), ({'wiki': SR}, 6)], izvor=baza)
        self.proveri([({}, 3)], izvor='https://www.spomenikdatabase.org/_files/ugd/a.pdf#page=80')

    def test_vodic_autokarta_i_svetski_spiskovi(self):
        self.proveri([({}, 5)], znaci=Znaci(vodic=frozenset({'a'})))
        self.assertIn('kozara', AUTOKARTA_1986 & MOMA_2018 & KEMPENAERS)
        self.proveri([({'id': 'kozara'}, 9), ({'id': 'kosmaj'}, 6), ({'id': 'popina'}, 6), ({'id': 'batina'}, 6)])

    def test_posveta_nosi_jedan_bod_samo_kad_se_pamti(self):
        znaci = Znaci(pamte_se=frozenset({'Q1', 'Q2'}), dogadjaji=frozenset({'strelište'}))
        self.proveri([({'posveta': ['Q1']}, 4), ({'posveta': ['Q3', 'Q2', 'Q1']}, 4), ({'posveta': ['Q3']}, 3), ({'posveta': 'Q1'}, 3),
                      ({'id': 'strelište'}, 4), ({'id': 'strelište', 'posveta': ['Q1']}, 4)], znaci=znaci)

    def test_najvisa_ocena_i_prednost(self):
        s = {**BISTA, 'id': 'kozara', 'vrsta': 'spomenik', 'wiki': SR, 'autor': 'Autor', 'opis': {'sh': 'a', 'en': 'b'}, 'posveta': ['Q1']}
        sve = oceni(s, 'https://www.spomenikdatabase.org/a', Znaci(frozenset({'kozara'}), frozenset({'Q1'}), jezici={SR: 3}))
        self.assertEqual(sve, {'ocena': 18, 'prednost': 737})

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
        for spisak in (AUTOKARTA_1986, MOMA_2018, KEMPENAERS, set(procitaj('izvori/dogadjaji-bez-clanka.json'))):
            self.assertEqual(sorted(spisak - svi), [])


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


if __name__ == '__main__': unittest.main()
