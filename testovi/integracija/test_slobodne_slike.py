"""Čiste funkcije alati/slobodne_slike.py; mreža i pauze su zamenjene."""
import contextlib
import io
import json
import os
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch
import urllib.parse

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
import slobodne_slike
import zapis


TACKA = {'lat': 44.0, 'lng': 20.0}


def ocena(mesto='Gornji Milanovac', opis='', tacka=None, naziv='Milan Blagojević', **dodatno):
    zapis = {'naziv': naziv, 'mesto': mesto, 'koordinate': TACKA, **dodatno}
    f = {'tacka': tacka} if tacka else {}
    return slobodne_slike.oceni(slobodne_slike.obelezja(zapis), f, slobodne_slike.reci(opis))


class SlobodneSlikeTest(unittest.TestCase):
    def test_razliciti_oblici_adrese_slike_daju_isto(self):
        oblici = ['https://commons.wikimedia.org/wiki/File:Spomenik_Šumarice.jpg',
                  'https://commons.wikimedia.org/wiki/File:Spomenik%20%C5%A0umarice.jpg',
                  'https://commons.wikimedia.org/wiki/File:Spomenik_%C5%A0umarice.jpg/']
        self.assertEqual({slobodne_slike.strana_slike(v) for v in oblici},
                         {'https://commons.wikimedia.org/wiki/File:Spomenik Šumarice.jpg'})

    def test_ocena_po_imenu_mestu_i_blizini(self):
        blizu, daleko = [44.0005, 20.0], [44.01, 20.0]
        ime = 'Milan Blagojević'
        self.assertEqual(ocena(opis=ime + ', Gornji Milanovac'), 3)
        self.assertEqual(ocena(opis='Bista Milana Blagojevića, Gornji Milanovac'), 3)
        self.assertEqual(ocena(opis=ime, tacka=blizu), 2)
        self.assertEqual(ocena(opis=ime, tacka=daleko), 1)
        self.assertEqual(ocena(opis='Pogled na reku', tacka=blizu), 1)
        self.assertEqual(ocena(opis='Pogled na reku', tacka=daleko), 0)
        self.assertEqual(ocena(opis='Pogled na reku'), 0)

    def test_priblizna_lokacija_siri_krug_ali_sama_blizina_ne_vredi(self):
        oko_kilometar = [44.01, 20.0]
        self.assertEqual(ocena(opis='Milan Blagojević', tacka=oko_kilometar, priblizno=True), 2)
        self.assertEqual(ocena(opis='Pogled na reku', tacka=oko_kilometar, priblizno=True), 0)

    def test_isti_pridev_ne_spaja_razlicita_mesta(self):
        opis = 'Milan Blagojević, Donja Trnava'
        self.assertEqual(ocena(mesto='Donja Rečica', opis=opis), 1)
        self.assertEqual(ocena(mesto='Donja Rečica', opis='Milan Blagojević, Donja Rečica'), 3)

    def test_mesto_iz_dve_reci_se_poklapa(self):
        self.assertEqual(ocena(mesto='Bajina Bašta', opis='Milan Blagojević u Bajinoj Bašti'), 3)

    def test_mesto_koje_je_samo_pridev_i_kratka_rec_trazi_se_celo(self):
        self.assertEqual(ocena(mesto='Novi Sad', opis='Milan Blagojević, Novi Sad'), 3)
        self.assertEqual(ocena(mesto='Novi Sad', opis='Milan Blagojević, Novi Pazar'), 1)
        self.assertEqual(ocena(mesto='Novska', opis='Milan Blagojević, Novska'), 3)

    def test_iskoriscena_slika_ispada(self):
        strana = 'https://commons.wikimedia.org/wiki/File:'
        fajl = {'opis': '', 'izvori': []}
        skup = {'fajlovi': {'File:Stara slika.jpg': {**fajl, 'strana': strana + 'Stara_slika.jpg'},
                            'File:Nova slika.jpg': {**fajl, 'strana': strana + 'Nova_slika.jpg'},
                            'File:Bez strane.jpg': fajl}}
        zapisi = [{'slikaIzvor': strana + 'Stara%20slika.jpg'}, {}]
        self.assertEqual(list(slobodne_slike.neiskorisceni(skup, zapisi)), ['File:Nova slika.jpg'])

    def test_skupljanje_po_pocetku_naziva(self):
        strana = {'title': 'File:Spomenik palim.jpg', 'imageinfo': [{'url': 'u', 'descriptionurl': 's', 'user': 'Autor'}]}
        with tempfile.TemporaryDirectory() as folder, patch.object(slobodne_slike, 'zahtev', return_value={'query': {'pages': [strana]}}) as zahtev:
            putanja = str(Path(folder) / 'skup.json')
            slobodne_slike.skupi(SimpleNamespace(skup=putanja, kategorije=[], trazi=[], naslov=['Spomenik pal'], dubina=0))
            skup = slobodne_slike.ucitaj_skup(putanja)
        self.assertEqual(zahtev.call_args.args[0]['gaiprefix'], 'Spomenik pal')
        self.assertEqual(skup['gotovo'], ['naslov:Spomenik pal'])
        self.assertEqual(skup['fajlovi']['File:Spomenik palim.jpg']['autor'], 'Autor')

    def test_greska_umanjene_slike_ponavlja_zahtev_bez_sirine(self):
        odgovori = [{'error': {'code': 'urlparamnormal'}}, {'query': {'pages': []}}]
        with patch.object(slobodne_slike.time, 'sleep') as pauza, \
             patch.object(slobodne_slike.urllib.request, 'urlopen',
                          side_effect=[io.BytesIO(json.dumps(o).encode()) for o in odgovori]) as mreza:
            self.assertEqual(slobodne_slike.zahtev({'titles': 'File:A.jpg', 'iiurlwidth': '500'}, 6), odgovori[1])
        prvi, drugi = (urllib.parse.parse_qs(poziv.args[0].data.decode()) for poziv in mreza.call_args_list)
        self.assertEqual(prvi['iiurlwidth'], ['500'])
        self.assertNotIn('iiurlwidth', drugi)
        self.assertEqual(drugi['titles'], ['File:A.jpg'])
        self.assertEqual([p.args for p in pauza.call_args_list], [(6,), (6,)])


class PovratakIzArhiveTest(unittest.TestCase):
    ZAPIS = {'mesto': 'Rudo', 'drzava': 'Bosnia and Herzegovina', 'koordinate': TACKA, 'priblizno': True, 'stanje': 'nepoznato'}

    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(os.chdir, os.getcwd())
        os.chdir(tmp.name)  # sve putanje podataka su relativne, pa test ne dira prave podatke
        for folder in ('data/van-mape', 'data/izvori', 'data/provere', 'slike/spomenici'):
            os.makedirs(folder)
        brava = patch.object(zapis, 'BRAVA_PODATAKA', os.path.join(tmp.name, 'test.lock'))
        brava.start()
        self.addCleanup(brava.stop)
        zapis.sacuvaj_arhivu([{**self.ZAPIS, 'id': 'cesma', 'naziv': 'Milanu Blagojeviću', 'vrsta': 'spomen-cesma', 'izvor': 'https://primer.rs/cesma'},
                              {**self.ZAPIS, 'id': 'srusena', 'naziv': 'Milanu Blagojeviću', 'vrsta': 'spomen-cesma', 'stanje': 'uklonjen'},
                              {**self.ZAPIS, 'id': 'bista', 'naziv': 'Milan Blagojević', 'vrsta': 'bista'}])
        zapis.upisi_json(slobodne_slike.ODLUKE, [])
        zapis.upisi_json('skup.json', {'gotovo': [], 'fajlovi': {'File:Cesma.jpg': {
            'opis': 'Česma Milana Blagojevića, Rudo', 'izvori': [], 'autor': 'Autor', 'licenca': 'CC0', 'strana': 'https://commons.wikimedia.org/wiki/File:Cesma.jpg'}}})

    def upisi(self, id):
        zapis.upisi_json('posao.json', {'odluka': 'proba', 'slike': {id: {'fajl': 'File:Cesma.jpg', 'dokaz': 'Isti natpis.'}}})
        with patch.object(slobodne_slike, 'preuzmi'), contextlib.redirect_stdout(io.StringIO()), \
             patch.object(slobodne_slike.subprocess, 'run', side_effect=lambda naredba, **_: Path(naredba[-1]).write_bytes(b'slika')), \
             patch.object(slobodne_slike.subprocess, 'check_output', return_value=b'400 300'):
            slobodne_slike.upisi(SimpleNamespace(skup='skup.json', posao='posao.json'))

    def test_uparuje_samo_cesme_i_ploce_koje_jos_stoje(self):
        with contextlib.redirect_stdout(io.StringIO()) as ispis:
            slobodne_slike.upari(SimpleNamespace(skup='skup.json', vrsta=None, slabi=False))
        zaglavlja = [red for red in ispis.getvalue().splitlines() if ' | Rudo | ' in red]
        self.assertEqual([red.split(' | ')[0] for red in zaglavlja], ['cesma'])
        self.assertTrue(zaglavlja[0].endswith('(arhiva)'))

    def test_slika_vraca_zapis_na_mapu(self):
        self.upisi('cesma')
        [vracen] = zapis.ucitaj_bazu()
        self.assertEqual((vracen['id'], vracen['slika'], vracen['priblizno']), ('cesma', 'slike/spomenici/cesma.webp', True))
        self.assertNotIn('stanje', vracen)
        self.assertEqual({s['id'] for s in zapis.ucitaj_arhivu()}, {'srusena', 'bista'})
        self.assertEqual(json.loads(Path(zapis.IZVORI).read_text(encoding='utf-8')), {'cesma': 'https://primer.rs/cesma'})

    def test_uklonjen_zapis_se_ne_vraca(self):
        with self.assertRaises(SystemExit):
            self.upisi('srusena')
        self.assertEqual(zapis.ucitaj_bazu(), [])


if __name__ == '__main__':
    unittest.main()
