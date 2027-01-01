"""Merila iz docs/BODOVANJE.md, svako posebno, i spiskovi ID-jeva na kojima počivaju."""
import contextlib
import io
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

KOREN = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(KOREN / 'alati'))
import jezici_clanaka  # noqa: E402
import tabela_bodova  # noqa: E402
from bodovanje import AUTOKARTA_1986, BODOVI_RUSEVINE, KEMPENAERS, MOMA_2018, PRAG_CUVENIH, UREDNICKI_BODOVI, VREDNOST_VRSTE, Znaci, cuven, dodeli_strane, oceni, strane_na_spomenik_database  # noqa: E402

SR, EN = 'https://sr.wikipedia.org/wiki/A', 'https://en.wikipedia.org/wiki/A'
BISTA = {'id': 'a', 'vrsta': 'bista', 'koordinate': {'lat': 44, 'lng': 20}, 'slika': 'slike/a.webp'}


def procitaj(fajl):
    return json.loads((KOREN / 'data' / fajl).read_text(encoding='utf8'))


def na_mapi():
    return {i for f in ('istaknuti', 'ostali') for i in procitaj(f'spomenici-{f}.json')['id']}


class BodovanjeTest(unittest.TestCase):
    def proveri(self, slucajevi, izvor='', znaci=Znaci()):
        for izmena, ocena in slucajevi:
            with self.subTest(izmena=izmena): self.assertEqual(oceni({**BISTA, **izmena}, izvor, znaci)['ocena'], ocena)

    def test_vrsta_i_lakoca_posete(self):
        self.assertEqual({v: VREDNOST_VRSTE[v] for v in ('spomen-park', 'spomenik', 'muzej', 'statua', 'spomen-groblje')}, dict.fromkeys(('spomen-park', 'spomenik', 'muzej', 'statua', 'spomen-groblje'), 2))
        self.proveri([({}, 3), ({'vrsta': 'spomenik'}, 4), ({'vrsta': 'spomen-ploca'}, 2), ({'slika': None}, 2), ({'priblizno': True}, 1),
                      ({'priblizno': True, 'polozaj': 'Kod škole'}, 1), ({'priblizno': True, 'vrsta': 'spomen-ploca', 'slika': None}, 0), ({'koordinate': None}, 2)])

    def test_nepristupacno_mesto_gubi_bodove_bez_obzira_na_lokaciju_i_sliku(self):
        mesto = {'vrsta': 'spomenik', 'wiki': SR, 'nepristupacan': True}
        self.proveri([(mesto, 1), ({**mesto, 'priblizno': True, 'slika': None}, 1), ({'vrsta': 'spomen-ploca', 'nepristupacan': True}, 0)])

    def test_autor_godina_i_opis_ne_nose_bodove(self):
        self.proveri([({'autor': 'Bogdan Bogdanović', 'godina': '1961', 'opis': {'sh': 'a', 'en': 'b'}}, 3)])

    def test_uklonjen_i_zatvoren_nemaju_ocenu(self):
        self.proveri([({'stanje': 'ostecen'}, 3), ({'stanje': 'nepoznato'}, 3), ({'stanje': 'uklonjen'}, 0),
                      ({'id': 'kozara', 'stanje': 'uklonjen'}, 0), ({'stanje': 'zatvoren'}, 0), ({'stanje': 'zatvoren', 'vrediSpolja': True}, 3)])

    def test_rusevina_gubi_do_dva_boda_prema_ostacima(self):
        self.proveri([({'stanje': 'rusevine'}, 1), ({'stanje': 'rusevine', 'priblizno': True, 'slika': None, 'vrsta': 'spomen-ploca'}, 0)])
        znaci = Znaci(rusevine={'a': 0, 'b': -1, 'c': -2})
        self.proveri([({'id': i, 'stanje': 'rusevine'}, ocena) for i, ocena in (('a', 3), ('b', 2), ('c', 1), ('d', 1))]
                     + [({'id': 'c'}, 3), ({'id': 'c', 'stanje': 'rusevine', 'vrsta': 'spomen-ploca', 'priblizno': True}, 0)], znaci=znaci)
        self.assertLessEqual(set(procitaj('izvori/rusevine.json').values()), set(BODOVI_RUSEVINE))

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

    def test_stranu_u_celini_racuna_samo_najvazniji_zapis(self):
        park = {**BISTA, 'id': 'park', 'vrsta': 'spomen-park'}
        zapisi = [{**BISTA, 'id': 'deo', 'celina': 'park'}, park, {**BISTA, 'id': 'zaseban'}, {**BISTA, 'id': 'druga-strana', 'celina': 'park'}]
        izvori = {**dict.fromkeys(('park', 'deo', 'zaseban'), 'https://www.spomenikdatabase.org/a'), 'druga-strana': 'https://www.spomenikdatabase.org/b'}
        znaci = dodeli_strane(zapisi, izvori, Znaci())
        self.assertEqual({s['id']: oceni(s, izvori[s['id']], znaci)['ocena'] for s in zapisi}, {'deo': 3, 'park': 6, 'zaseban': 5, 'druga-strana': 5})

    def test_zajednicki_clanak_u_celini_racuna_samo_najvazniji_zapis(self):
        zapisi = [{**BISTA, 'id': 'park', 'wikiEn': EN}, {**BISTA, 'id': 'glavni', 'vrsta': 'spomenik', 'celina': 'park', 'wikiEn': EN},
                  {**BISTA, 'id': 'deo', 'celina': 'park', 'wiki': SR, 'wikiEn': EN}, {**BISTA, 'id': 'zaseban', 'wikiEn': EN}]
        znaci = dodeli_strane(zapisi, {}, Znaci())
        self.assertEqual({s['id']: oceni(s, znaci=znaci)['ocena'] for s in zapisi}, {'park': 3, 'glavni': 6, 'deo': 4, 'zaseban': 5})

    def test_vodic_autokarta_i_svetski_spiskovi(self):
        self.proveri([({}, 5)], znaci=Znaci(vodic=frozenset({'a'})))
        # bista na tačnom mestu sa slikom 3, autokarta 3; vodič uz autokartu ne dodaje ništa
        for vodic in (frozenset(), frozenset({'samac'})): self.proveri([({'id': 'samac'}, 6)], znaci=Znaci(vodic=vodic))
        self.assertIn('kozara', AUTOKARTA_1986 & MOMA_2018 & KEMPENAERS)
        self.proveri([({'id': 'kozara'}, 9), ({'id': 'kosmaj'}, 6), ({'id': 'popina'}, 6), ({'id': 'batina'}, 6)])

    def test_posveta_nosi_jedan_bod_samo_ratnom_dogadjaju(self):
        znaci = Znaci(ratni_dogadjaji=frozenset({'Q1', 'Q2'}), dogadjaji=frozenset({'bitka'}))
        self.proveri([({'posveta': ['Q1']}, 4), ({'posveta': ['Q3', 'Q2', 'Q1']}, 4), ({'posveta': ['Q3']}, 3), ({'posveta': 'Q1'}, 3),
                      ({'id': 'bitka'}, 4), ({'id': 'bitka', 'posveta': ['Q1']}, 4)], znaci=znaci)

    def test_urednicki_izbor(self):
        znaci = Znaci(izbor={'a': 2, 'b': 1, 'd': -1})
        self.proveri([({}, 5), ({'id': 'b'}, 4), ({'id': 'c'}, 3), ({'id': 'd'}, 2), ({'stanje': 'uklonjen'}, 0)], znaci=znaci)
        self.assertLessEqual(set(procitaj('izvori/urednicki-izbor.json').values()), set(UREDNICKI_BODOVI))

    def test_stari_pregledi_nose_po_pola_boda_a_zajedno_najvise_jedan(self):
        znaci = Znaci(pregledi=({'a', 'b', 'c'}, {'a', 'b'}, {'a'}))
        self.proveri([({'id': 'd'}, 3), ({'id': 'c'}, 3.5), ({'id': 'b'}, 4), ({'id': 'a'}, 4)], znaci=znaci)
        self.assertEqual(json.dumps(oceni({**BISTA, 'id': 'b'}, znaci=znaci)), json.dumps({'ocena': 4, 'prednost': 644}))

    def test_najvisa_ocena_i_prednost(self):
        s = {**BISTA, 'id': 'kozara', 'vrsta': 'spomenik', 'wiki': SR, 'autor': 'Autor', 'opis': {'sh': 'a', 'en': 'b'}, 'posveta': ['Q1']}
        sve = oceni(s, 'https://www.spomenikdatabase.org/a', Znaci(frozenset({'kozara'}), frozenset({'Q1'}), jezici={SR: 3}, izbor={'kozara': 2}, pregledi=({'kozara'},) * 3))
        self.assertEqual(sve, {'ocena': 19, 'prednost': 739})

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
        svi = na_mapi() | {s['id'] for f in ('bez_lokacije', 'arhiva') for s in procitaj(f'van-mape/{f}.json')}
        self.assertEqual([len(AUTOKARTA_1986), len(MOMA_2018), len(KEMPENAERS)], [47, 17, 25])
        for spisak in (AUTOKARTA_1986, MOMA_2018, KEMPENAERS, set(procitaj('izvori/dogadjaji-bez-clanka.json')), set(procitaj('izvori/urednicki-izbor.json')), set(procitaj('izvori/rusevine.json')), set().union(*procitaj('izvori/stari-pregledi.json').values())):
            self.assertEqual(sorted(spisak - svi), [])

    def test_knjiga_ne_istiskuje_stranu_na_spomenik_database(self):
        """Knjiga kao izvor umesto strane na sajtu oduzela bi spomeniku dva boda."""
        izvori = procitaj('izvori/izvori.json')
        svi = na_mapi()
        clanci = procitaj('detalji.json')
        ciljevi = set()
        for knjiga in (KOREN / 'data' / 'knjige').glob('*.json'):
            for z in procitaj(knjiga):
                if isinstance(z, dict) and strane_na_spomenik_database({}, z.get('prethodniIzvor')):
                    ciljevi.add((z.get('upareno') or z['uparivanje'])['cilj'])
        self.assertIn('vukovar', ciljevi)
        izgubljeni = [c for c in sorted(ciljevi & svi) if not strane_na_spomenik_database(clanci.get(c, {}), izvori.get(c))]
        self.assertEqual(izgubljeni, [])


class TabelaBodovaTest(unittest.TestCase):
    def upisi_u(self, tekst):
        with tempfile.TemporaryDirectory() as folder:
            dokument = Path(folder) / 'bodovanje.md'
            dokument.write_bytes(tekst.encode('utf8'))
            tabela_bodova.upisi(dokument)
            return dokument.read_bytes().decode('utf8')

    def test_menja_samo_deo_izmedju_oznaka(self):
        pre, posle = 'Uvod\r\n' + tabela_bodova.POCETAK, tabela_bodova.KRAJ + '\r\nRazlozi'
        novi = self.upisi_u(pre + '\r\nstara tabela\r\n' + posle)
        self.assertTrue(novi.startswith(pre) and novi.endswith(posle))
        self.assertNotIn('stara tabela', novi)
        self.assertEqual(novi.count('\n'), novi.count('\r\n'))
        self.assertEqual(self.upisi_u(novi), novi)

    def test_poen_iz_koda_stize_u_tabelu(self):
        with patch.dict(tabela_bodova.BODOVI, fotografija=-7.5):
            self.assertIn('| Fotografija | −7,5 |', tabela_bodova.napravi())

    def test_merilo_po_broju_ima_red_za_svaki_raspon(self):
        with patch.dict(tabela_bodova.BODOVI, strani_jezici=(0, 1, 1, 2)):
            redovi = [red for red in tabela_bodova.napravi().splitlines() if 'stranim jezicima' in red]
        self.assertEqual([red.split(': ')[1] for red in redovi], ['3 i više | 2 |', '1–2 | 1 |'])

    def test_svako_merilo_je_u_jednoj_grupi(self):
        merila = [merilo for opisi in tabela_bodova.GRUPE_MERILA.values() for merilo in opisi]
        self.assertEqual(sorted(merila), sorted(tabela_bodova.BODOVI))

    def test_bez_oznaka_se_prijavljuje(self):
        with self.assertRaises(ValueError): self.upisi_u('dokument bez tabele')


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
