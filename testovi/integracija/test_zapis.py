"""Izolovane provere upisa i saradnje procesa, bez menjanja projektnih podataka."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
import zapis
from bodovanje import Znaci


FAJLOVI_PODATAKA = ('ISTAKNUTI', 'OSTALI', 'BEZ_LOKACIJE', 'ARHIVA', 'IZVORI', 'IZVORI_STANJA', 'PROVERE_SPOMENIKA', 'PREVODI_EN', 'OPISI_EN', 'DETALJI', 'NATPISI',
                    'PREVODI_RU_NAZIVI', 'PREVODI_RU_DETALJI', 'PREVODI_RU_NATPISI')


class ZapisTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.folder = Path(self.tmp.name)
        self.lock = str(self.folder / 'test.lock')
        self.patcher = patch.object(zapis, 'BRAVA_PODATAKA', self.lock)
        self.patcher.start()
        self.addCleanup(self.patcher.stop)

    def proces(self, kod):
        uvod = ('import sys, time, os, json\n'
                f'sys.path.insert(0, {str(Path(zapis.__file__).parent)!r})\n'
                'import zapis\n'
                f'zapis.BRAVA_PODATAKA = {self.lock!r}\n')
        p = subprocess.Popen([sys.executable, '-I', '-B', '-c', uvod + kod],
                             stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        self.addCleanup(lambda: self.zaustavi(p))
        return p

    @staticmethod
    def zaustavi(p):
        if p.poll() is None:
            p.kill()
        p.communicate()

    def zavrsi(self, p, kod=0):
        stdout, stderr = p.communicate(timeout=15)
        self.assertEqual(p.returncode, kod, stderr or stdout)

    def izolovana_baza(self):
        # bez vodiča i posveta iz pravih podataka, da ocene u testu zavise samo od zapisa
        return patch.multiple(zapis, ucitaj_znake=Znaci, **{k: str(self.folder / (k + '.json')) for k in FAJLOVI_PODATAKA})

    def test_izolacija_pokriva_sve_fajlove_podataka(self):
        # fajl koji izolacija ne zameni, test bi upisao u prave podatke
        u_zapisu = {k for k, v in vars(zapis).items() if isinstance(v, str) and v.startswith('data/') and v.endswith('.json')}
        self.assertEqual(u_zapisu, set(FAJLOVI_PODATAKA))

    def test_dva_procesa_ne_gube_izmene(self):
        put = self.folder / 'broj.json'
        zapis.upisi_json(put, {'broj': 0})
        kod = (f'put = {str(put)!r}\n'
               'for _ in range(20):\n'
               '    with zapis.zakljucani_podaci():\n'
               '        with open(put) as f: podatak = json.load(f)\n'
               '        time.sleep(0.005)\n'
               '        podatak["broj"] += 1\n'
               '        zapis.upisi_json(put, podatak)\n')
        a, b = self.proces(kod), self.proces(kod)
        self.zavrsi(a)
        self.zavrsi(b)
        self.assertEqual(json.loads(put.read_bytes()), {'broj': 40})

    def test_istek_cekanja_i_oslobadjanje_posle_pada(self):
        # Roditelj drži bravu, pa dete mora odustati umesto da upiše preko njega.
        with zapis.zakljucani_podaci():
            p = self.proces('try:\n'
                            '    with zapis.zakljucani_podaci(cekaj=0.1): pass\n'
                            'except TimeoutError: sys.exit(7)\n')
            self.zavrsi(p, 7)
        p = self.proces('with zapis.zakljucani_podaci(): os._exit(0)\n')
        self.zavrsi(p)
        with zapis.zakljucani_podaci(cekaj=0.2):
            pass

    def test_atomaran_upis_format_i_greska(self):
        put = self.folder / 'podaci.json'
        with zapis.zakljucani_podaci():
            zapis.upisi_json(put, {'autor': 'Đurović'})
        original = put.read_bytes()
        self.assertEqual(original, '{\r\n  "autor": "Đurović"\r\n}\r\n'.encode())
        with patch.object(zapis.os, 'replace', side_effect=OSError('simuliran prekid')):
            with self.assertRaises(OSError):
                zapis.upisi_json(put, {'autor': 'drugi'})
        self.assertEqual(put.read_bytes(), original)
        self.assertEqual(list(self.folder.glob('.zapis-*.tmp')), [])

    def test_cuvanje_oba_spiska_i_izdvojenih_podataka(self):
        putanje = {k: str(self.folder / (k + '.json')) for k in FAJLOVI_PODATAKA}
        with patch.multiple(zapis, **putanje), zapis.zakljucani_podaci():
            provera = {'datum': '2026-10-19', 'izvor': 'https://example.org', 'ishod': 'test'}
            zapis.sacuvaj_bez_lokacije([{'id': 'a', 'vrsta': 'spomenik', 'proveraLokacije': provera}])
            bez = zapis.ucitaj_bez_lokacije()
            self.assertNotIn('proveraLokacije', bez[0])
            zapis.sacuvaj_bazu(bez)
            zapis.sacuvaj_bez_lokacije([])
            self.assertEqual(zapis.ucitaj_bazu(), [{'id': 'a', 'vrsta': 'spomenik', 'ocena': 2, 'prednost': 132}])
            self.assertEqual(json.loads(Path(zapis.PROVERE_SPOMENIKA).read_bytes()),
                             {'a': {'proveraLokacije': provera}})

    def test_detalji_i_engleski_naziv_su_u_zasebnim_fajlovima_a_ucitava_se_ceo_zapis(self):
        ceo = {'id': 'a', 'koordinate': {'lat': 44, 'lng': 20}, 'googleCid': '1', 'mesto': 'Grad', 'naziv': 'Spomenik', 'nazivEn': 'Monument',
               'opis': {'sh': 'Opis', 'en': 'Description'}, 'godina': '1961', 'autor': 'Autor', 'vrsta': 'spomenik', 'ocena': 3, 'prednost': 709, 'drzava': 'Serbia'}
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bazu([dict(ceo)])
            self.assertEqual(zapis._ucitaj_spisak(zapis.OSTALI),
                             [{'id': 'a', 'koordinate': {'lat': 44, 'lng': 20}, 'mesto': 'Grad', 'naziv': 'Spomenik', 'vrsta': 'spomenik', 'ocena': 3, 'prednost': 709, 'drzava': 'Serbia'}])
            self.assertEqual(json.loads(Path(zapis.DETALJI).read_bytes()),
                             {'a': {'googleCid': '1', 'opis': {'sh': 'Opis'}, 'godina': '1961', 'autor': 'Autor'}})
            self.assertEqual(json.loads(Path(zapis.PREVODI_EN).read_bytes()), {'a': 'Monument'})
            self.assertEqual(json.loads(Path(zapis.OPISI_EN).read_bytes()), {'a': 'Description'})
            self.assertEqual(zapis.ucitaj_bazu(), [ceo])
            # polje uklonjeno iz zapisa nestaje i iz zasebnog fajla
            zapis.sacuvaj_bazu([{k: v for k, v in ceo.items() if k not in ('opis', 'nazivEn')}])
            self.assertNotIn('opis', json.loads(Path(zapis.DETALJI).read_bytes())['a'])
            self.assertEqual(json.loads(Path(zapis.PREVODI_EN).read_bytes()), {})
            self.assertEqual(json.loads(Path(zapis.OPISI_EN).read_bytes()), {})

    def test_tekst_natpisa_je_van_detalja_a_ucitava_se_uz_zapis(self):
        ceo = {'id': 'a', 'natpis': 'PALIM BORCIMA\n1961', 'vrsta': 'spomenik', 'ocena': 2, 'prednost': 132}
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bazu([dict(ceo)])
            self.assertEqual(json.loads(Path(zapis.DETALJI).read_bytes()), {'a': {'natpis': True}})
            self.assertEqual(json.loads(Path(zapis.NATPISI).read_bytes()), {'a': ceo['natpis']})
            self.assertEqual(zapis.ucitaj_bazu(), [ceo])
            zapis.sacuvaj_bazu([{'id': 'a', 'vrsta': 'spomenik'}])
            self.assertEqual(json.loads(Path(zapis.NATPISI).read_bytes()), {})

    def test_baza_se_cita_posle_prekida_izmedju_natpisa_i_detalja(self):
        upisi = zapis.upisi_json
        stari = {'id': 'a', 'vrsta': 'spomenik', 'natpis': 'STARI'}
        novi = {'id': 'b', 'vrsta': 'spomenik', 'natpis': 'NOVI'}
        with self.izolovana_baza():
            zapis.sacuvaj_bazu([dict(stari)])

            def prekid_pre_detalja(putanja, podaci):
                if putanja == zapis.DETALJI:
                    raise OSError('prekid pre detalja')
                return upisi(putanja, podaci)

            with patch.object(zapis, 'upisi_json', prekid_pre_detalja):
                with self.assertRaisesRegex(OSError, 'prekid pre detalja'):
                    zapis.sacuvaj_bazu([dict(novi)])
            self.assertEqual(zapis.ucitaj_bazu()[0]['natpis'], 'STARI')
            self.assertEqual(json.loads(Path(zapis.NATPISI).read_bytes()), {'a': 'STARI', 'b': 'NOVI'})

            def prekid_pre_brisanja(putanja, podaci):
                if putanja == zapis.NATPISI:
                    raise OSError('prekid pre brisanja')
                return upisi(putanja, podaci)

            with patch.object(zapis, 'upisi_json', prekid_pre_brisanja):
                with self.assertRaisesRegex(OSError, 'prekid pre brisanja'):
                    zapis.sacuvaj_bazu([dict(novi)])
            self.assertNotIn('natpis', zapis.ucitaj_bazu()[0])

            zapis.sacuvaj_bazu([dict(novi)])
            self.assertEqual(zapis.ucitaj_bazu()[0]['natpis'], 'NOVI')
            self.assertEqual(json.loads(Path(zapis.NATPISI).read_bytes()), {'b': 'NOVI'})

    def test_promenjen_tekst_brise_svoj_ruski_prevod(self):
        a = {'id': 'a', 'vrsta': 'spomenik', 'naziv': 'Spomenik NOB', 'natpis': 'PALIM', 'opis': {'sh': 'Opis', 'en': 'Text'}, 'posveta': 'Borcima'}
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bazu([dict(a), {**a, 'id': 'b'}])
            zapis.upisi_json(zapis.PREVODI_RU_NAZIVI, {'a': 'Памятник', 'b': 'Памятник'})
            zapis.upisi_json(zapis.PREVODI_RU_NATPISI, {'a': 'ПАВШИМ', 'b': 'ПАВШИМ'})
            zapis.upisi_json(zapis.PREVODI_RU_DETALJI, {'opisi': {'a': 'Текст', 'b': 'Текст'}, 'spomenici': {'a': {'posveta': 'Бойцам'}, 'b': {'posveta': 'Бойцам'}}})
            novi = {**a, 'naziv': 'Spomenik bataljonu', 'natpis': 'PALIMA', 'opis': {'sh': 'Nov', 'en': 'Text'}, 'posveta': 'Kuririma'}
            zapis.sacuvaj_bazu([novi, {**a, 'id': 'b'}])
            procitaj = lambda p: json.loads(Path(p).read_bytes())
            self.assertEqual(procitaj(zapis.PREVODI_RU_NAZIVI), {'b': 'Памятник'})
            self.assertEqual(procitaj(zapis.PREVODI_RU_NATPISI), {'b': 'ПАВШИМ'})
            self.assertEqual(procitaj(zapis.PREVODI_RU_DETALJI), {'opisi': {'b': 'Текст'}, 'spomenici': {'a': {}, 'b': {'posveta': 'Бойцам'}}})

    def test_fajl_mape_je_zapisan_po_poljima_i_vraca_iste_zapise(self):
        zapisi = [{'id': 'a', 'koordinate': {'lat': 44.1, 'lng': 20}, 'vrsta': 'bista', 'ocena': 0}, {'id': 'b', 'vrsta': 'bista', 'priblizno': True}]
        with self.izolovana_baza():
            zapis.upisi_json(zapis.OSTALI, zapisi)
            self.assertEqual(json.loads(Path(zapis.OSTALI).read_bytes()), {
                'id': ['a', 'b'], 'lat': [44.1, None], 'lng': [20, None], 'vrsta': ['bista', 'bista'], 'ocena': [0, None], 'priblizno': [None, True]})
            self.assertEqual(zapis._ucitaj_spisak(zapis.OSTALI), zapisi)
            zapis.upisi_json(zapis.OSTALI, [])
            self.assertEqual(zapis._ucitaj_spisak(zapis.OSTALI), [])

    def test_standardna_putanja_slike_se_ne_upisuje(self):
        spomenici = [{'id': 'a', 'vrsta': 'spomenik', 'slika': 'slike/spomenici/a.webp', 'slikaOdnos': 1.5},
                     {'id': 'b', 'vrsta': 'bista', 'slika': 'slike/drugo/b.webp', 'slikaOdnos': 1}]
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bazu(spomenici)
            sirovo = zapis._ucitaj_spisak(zapis.ISTAKNUTI) + zapis._ucitaj_spisak(zapis.OSTALI)
            self.assertEqual({s['id']: s.get('slika') for s in sirovo}, {'a': None, 'b': 'slike/drugo/b.webp'})
            self.assertEqual({s['id']: s['slika'] for s in zapis.ucitaj_bazu()}, {'a': 'slike/spomenici/a.webp', 'b': 'slike/drugo/b.webp'})

    def test_prvi_fajl_mape_cine_tacno_locirani_cuveni_i_njihove_celine(self):
        mesto, clanak = {'koordinate': {'lat': 44, 'lng': 20}}, 'https://en.wikipedia.org/wiki/A'
        # spomenik na tačnom mestu 3, autokarta 3, članak na stranom jeziku 2: baš prag 8
        cuven = {'id': 'batina', 'vrsta': 'spomenik', 'wikiEn': clanak, 'celina': 'park', **mesto}
        spomenici = [cuven, {'id': 'park', 'vrsta': 'spomen-ploca', **mesto}, {'id': 'bista', 'vrsta': 'bista', 'celina': 'park', **mesto},
                     {**cuven, 'id': 'podgora', 'celina': 'daleki', 'priblizno': True, 'izvor': 'https://www.spomenikdatabase.org/b'}, {'id': 'daleki', 'vrsta': 'bista', **mesto},
                     {'id': 'ispod-praga', 'vrsta': 'spomenik', 'wikiEn': clanak, 'izvor': 'https://www.spomenikdatabase.org/a', **mesto}]
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bazu(spomenici)
            self.assertEqual([s['id'] for s in zapis._ucitaj_spisak(zapis.ISTAKNUTI)], ['batina', 'park'])
            self.assertEqual([s['id'] for s in zapis._ucitaj_spisak(zapis.OSTALI)], ['bista', 'podgora', 'daleki', 'ispod-praga'])
            self.assertEqual({s['id']: s['ocena'] for s in zapis.ucitaj_bazu() if s['vrsta'] == 'spomenik'}, {'batina': 8, 'podgora': 8, 'ispod-praga': 7})

    def test_dopuna_i_brisanje_ne_gube_izvore_drugog_spiska(self):
        stanje = {'naziv': 'Izvestaj', 'godina': 2002, 'url': 'https://example.org/stanje'}
        provera = {'datum': '2026-10-19', 'izvor': 'https://example.org', 'ishod': 'provereno'}
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bazu([{'id': 'mapa', 'vrsta': 'bista', 'izvor': 'https://example.org/mapa'}])
            zapis.sacuvaj_bez_lokacije([{'id': 'radni', 'vrsta': 'bista', 'izvor': 'https://example.org/radni',
                                         'stanjeIzvor': stanje, 'proveraLokacije': provera}])
            mapa = zapis.ucitaj_bazu()
            mapa[0]['autor'] = 'Puno ime'
            zapis.sacuvaj_bazu(mapa)
            self.assertEqual(json.loads(Path(zapis.IZVORI).read_bytes()),
                             {'mapa': 'https://example.org/mapa', 'radni': 'https://example.org/radni'})
            radni = zapis.ucitaj_bez_lokacije()
            radni[0]['proveraOpstanka'] = {'ishod': 'nova provera'}
            zapis.sacuvaj_bez_lokacije(radni)
            self.assertEqual(json.loads(Path(zapis.PROVERE_SPOMENIKA).read_bytes())['radni'],
                             {'proveraLokacije': provera, 'proveraOpstanka': {'ishod': 'nova provera'}})
            zapis.sacuvaj_bazu([])
            self.assertEqual(json.loads(Path(zapis.IZVORI).read_bytes()), {'radni': 'https://example.org/radni'})
            self.assertEqual(json.loads(Path(zapis.IZVORI_STANJA).read_bytes()), {'radni': stanje})
            zapis.sacuvaj_bez_lokacije([])
            for put in (zapis.IZVORI, zapis.IZVORI_STANJA, zapis.PROVERE_SPOMENIKA):
                self.assertEqual(json.loads(Path(put).read_bytes()), {})

    def test_izvor_stanja_koji_nije_recnik_se_odbija_pre_upisa(self):
        zapisi = [{'id': 'a', 'izvor': 'https://example.org', 'stanjeIzvor': 'https://example.org/stanje'}]
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            with self.assertRaisesRegex(ValueError, 'stanjeIzvor'):
                zapis._izdvoj_izvore(zapisi, set())
            self.assertFalse(Path(zapis.IZVORI).exists())
            self.assertFalse(Path(zapis.IZVORI_STANJA).exists())

    def test_ocena_se_racuna_pri_cuvanju(self):
        zapisi = [{'id': 'zastareo', 'ocena': 1, 'prednost': 1}, {'id': 'sa-izvorom', 'izvor': 'https://www.spomenikdatabase.org/a'}]
        for sacuvaj, ucitaj in ((zapis.sacuvaj_bazu, zapis.ucitaj_bazu), (zapis.sacuvaj_bez_lokacije, zapis.ucitaj_bez_lokacije)):
            with self.subTest(sacuvaj=sacuvaj.__name__), self.izolovana_baza(), zapis.zakljucani_podaci():
                sacuvaj([{'vrsta': 'spomenik', 'autor': 'Autor', **s} for s in zapisi])
                self.assertEqual({s['id']: (s['ocena'], s['prednost']) for s in ucitaj()}, {'zastareo': (2, 196), 'sa-izvorom': (4, 200)})
                if ucitaj is zapis.ucitaj_bazu:  # mapa crta pre detalja, pa joj ocena treba u osnovnom fajlu
                    self.assertEqual([('autor' in s, s['ocena']) for s in zapis._ucitaj_spisak(zapis.OSTALI)], [(False, 2), (False, 4)])
                sacuvaj([])

    def test_prelazak_na_mapu_cuva_id_izvor_i_stanje(self):
        stanje = {'naziv': 'Hrzenjak', 'godina': 2002, 'url': 'https://example.org/knjiga'}
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bez_lokacije([{'id': 'isti-id', 'vrsta': 'spomenik', 'stanje': 'uklonjen',
                                         'izvor': 'https://example.org/izvor', 'stanjeIzvor': stanje}])
            radni = zapis.ucitaj_bez_lokacije()
            radni[0]['koordinate'] = {'lat': 45.1, 'lng': 16.1}
            zapis.sacuvaj_bazu(radni)
            zapis.sacuvaj_bez_lokacije([])
            self.assertEqual(zapis.ucitaj_bez_lokacije(), [])
            self.assertEqual(zapis.ucitaj_bazu(), [{'id': 'isti-id', 'koordinate': {'lat': 45.1, 'lng': 16.1},
                                                    'vrsta': 'spomenik', 'stanje': 'uklonjen', 'stanjeGodina': 2002, 'ocena': 0, 'prednost': 644}])
            self.assertEqual(json.loads(Path(zapis.IZVORI).read_bytes()), {'isti-id': 'https://example.org/izvor'})
            self.assertEqual(json.loads(Path(zapis.IZVORI_STANJA).read_bytes()), {'isti-id': stanje})

    def test_arhiviranje_cuva_ceo_zapis_izvore_i_provere(self):
        stanje = {'naziv': 'Hrzenjak', 'godina': 2002, 'url': 'https://example.org/knjiga'}
        provera = {'datum': '2026-10-20', 'izvor': 'https://example.org', 'ishod': 'uklonjena'}
        ceo = {'id': 'bista', 'koordinate': {'lat': 45.5, 'lng': 18.7}, 'mesto': 'Grad', 'naziv': 'Bista', 'autor': 'Autor',
               'stanje': 'uklonjen', 'vrsta': 'bista', 'drzava': 'Croatia'}
        with self.izolovana_baza(), zapis.zakljucani_podaci():
            zapis.sacuvaj_bazu([{**ceo, 'izvor': 'https://example.org/izvor', 'stanjeIzvor': stanje, 'proveraOpstanka': provera}])
            mapa = zapis.ucitaj_bazu()
            zapis.sacuvaj_arhivu(mapa)
            zapis.sacuvaj_bazu([])
            self.assertEqual(zapis.ucitaj_bazu(), [])
            self.assertEqual(zapis.ucitaj_arhivu(), [ceo])
            self.assertEqual(json.loads(Path(zapis.IZVORI).read_bytes()), {'bista': 'https://example.org/izvor'})
            self.assertEqual(json.loads(Path(zapis.IZVORI_STANJA).read_bytes()), {'bista': stanje})
            self.assertEqual(json.loads(Path(zapis.PROVERE_SPOMENIKA).read_bytes()), {'bista': {'proveraOpstanka': provera}})
            zapis.sacuvaj_bez_lokacije([])
            self.assertEqual(json.loads(Path(zapis.IZVORI).read_bytes()), {'bista': 'https://example.org/izvor'})


if __name__ == '__main__':
    unittest.main()
