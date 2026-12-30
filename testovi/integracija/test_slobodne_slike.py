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
import urllib.error
import urllib.parse

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
import red
import slobodne_slike
import uparivanje_slika
import zapis


TACKA = {'lat': 44.0, 'lng': 20.0}


BLIZU, KILOMETAR, DALEKO = [44.0002, 20.0], [44.009, 20.0], [44.2, 20.0]


def spomenik(naziv='Spomenik palim borcima', mesto='Ripanj', vrsta='spomenik', drzava='Serbia', **dodatno):
    return {'naziv': naziv, 'mesto': mesto, 'vrsta': vrsta, 'drzava': drzava, 'koordinate': TACKA, **dodatno}


BISTA = spomenik('Milan Blagojević', 'Gornji Milanovac', 'bista')


def sanse(zapisi, naslov, izvori=(), tacka=None):
    """Šansa svakog zapisa da je baš on na slici."""
    [ocene] = uparivanje_slika.sanse(zapisi, {f'File:{naslov}.jpg': {'opis': '', 'izvori': list(izvori), 'tacka': tacka}}).values()
    po_zapisu = {n: p for p, n in ocene}
    return [po_zapisu.get(n, 0) for n in range(len(zapisi))]


class UparivanjeTest(unittest.TestCase):
    def nudi(self, *a, **k):
        self.assertGreaterEqual(sanse(*a, **k)[0], .1, a[1])

    def ne_nudi(self, *a, **k):
        self.assertLess(sanse(*a, **k)[0], .1, a[1])

    def test_opsti_naziv_padez_i_spojene_reci(self):
        self.nudi([spomenik()], 'Spomenik palim borcima, Ripanj')
        self.nudi([spomenik('Spomenik ustanku', 'Konjic')], 'KonjicSpomenikUstanka')
        for mesto, tekst in (('Čačak', 'u Čačku'), ('Pula', 'u Puli'), ('Rijeka', 'u Rijeci'), ('Požarevac', 'u Požarevcu'), ('Bajina Bašta', 'u Bajinoj Bašti')):
            self.nudi([spomenik(mesto=mesto)], 'Spomenik palim borcima ' + tekst)

    def test_ime_mesto_i_tacka_snimka(self):
        self.nudi([BISTA], 'Bista Milana Blagojevića, Gornji Milanovac')
        self.nudi([BISTA], 'Milan Blagojević', tacka=BLIZU)
        self.ne_nudi([BISTA], 'Milan Blagojević', tacka=DALEKO)
        self.ne_nudi([BISTA], 'Pogled na reku', tacka=DALEKO)

    def test_kod_priblizne_lokacije_sama_blizina_ne_vredi(self):
        priblizna = {**BISTA, 'priblizno': True}
        self.nudi([priblizna], 'Milan Blagojević, Gornji Milanovac', tacka=KILOMETAR)
        self.ne_nudi([priblizna], 'Pogled na reku', tacka=BLIZU)

    def test_drugi_predmet_u_istom_mestu(self):
        self.ne_nudi([spomenik(mesto='Kula Norinska')], 'Bista Stjepana Radića, Kula Norinska')
        sused, tacan = sanse([BISTA, spomenik(mesto='Gornji Milanovac')], 'Spomenik palim borcima, Gornji Milanovac')
        self.assertLess(sused, tacan / 2)

    def test_isto_ime_mesta_u_drugoj_drzavi(self):
        ovde, tamo = spomenik(mesto='Trnava'), spomenik(mesto='Trnava', drzava='Croatia', koordinate={'lat': 45.4, 'lng': 18.4})
        a, b = sanse([ovde, tamo], 'Spomenik palim borcima Trnava', izvori=['World War II memorials in Croatia'])
        self.assertLess(a, .1)
        self.assertGreater(b, .1)

    def test_isti_pridev_ne_spaja_razlicita_mesta(self):
        self.ne_nudi([spomenik(mesto='Donja Rečica')], 'Spomenik palim borcima, Donja Trnava')
        self.ne_nudi([spomenik(mesto='Novi Sad')], 'Spomenik palim borcima, Novi Pazar')
        self.nudi([spomenik(mesto='Novi Sad')], 'Spomenik palim borcima, Novi Sad')

    def test_ono_sto_smo_trazili_nije_opis_slike(self):
        self.ne_nudi([BISTA], 'DSC 0123', izvori=['intitle:"Milan Blagojević" Gornji Milanovac'])
        self.nudi([BISTA], 'DSC 0123', izvori=['Bust of Milan Blagojević in Gornji Milanovac'])


class SlobodneSlikeTest(unittest.TestCase):
    def test_nepoznat_autor_sa_commonsa(self):
        ii = {'extmetadata': {'Artist': {'value': 'Unknown author<span style="display: none;">Unknown author</span>'}}}
        self.assertEqual(slobodne_slike.cist(ii, 'Artist'), 'Nepoznat autor')

    def test_prvo_odbijanje_prekida_rad_i_kad_server_dozvoljava_ponavljanje(self):
        odbijeno = urllib.error.HTTPError('https://primer.org', 429, 'Too Many Requests', {'Retry-After': '1'}, None)
        with patch.object(slobodne_slike.time, 'sleep'), patch.object(slobodne_slike, 'zabelezi') as belezi, \
                patch.object(slobodne_slike.urllib.request, 'urlopen', side_effect=odbijeno) as poziv:
            with self.assertRaises(SystemExit):
                slobodne_slike.zahtev({'titles': 'File:A.jpg'}, 0)
        self.assertEqual(poziv.call_count, 1)
        self.assertEqual(belezi.call_args.args[1], 'HTTP 429, Retry-After: 1')

    def test_razliciti_oblici_adrese_slike_daju_isto(self):
        oblici = ['https://commons.wikimedia.org/wiki/File:Spomenik_Šumarice.jpg',
                  'https://commons.wikimedia.org/wiki/File:Spomenik%20%C5%A0umarice.jpg',
                  'https://commons.wikimedia.org/wiki/File:Spomenik_%C5%A0umarice.jpg/']
        self.assertEqual({slobodne_slike.strana_slike(v) for v in oblici},
                         {'https://commons.wikimedia.org/wiki/File:Spomenik Šumarice.jpg'})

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
            slobodne_slike.skupi(SimpleNamespace(skup=putanja, kategorije=[], trazi=[], naslov=['Spomenik pal'], fajl=[], dubina=0))
            skup = slobodne_slike.ucitaj_skup(putanja)
        self.assertEqual(zahtev.call_args.args[0]['gaiprefix'], 'Spomenik pal')
        self.assertEqual(skup['gotovo'], ['naslov:Spomenik pal'])
        self.assertEqual(skup['fajlovi']['File:Spomenik palim.jpg']['autor'], 'Autor')

    def test_poznati_fajlovi_idu_zajedno_i_samo_jednom(self):
        skup = {'fajlovi': {'File:Stari.jpg': {}}}
        with tempfile.TemporaryDirectory() as folder:
            spisak = Path(folder) / 'spisak.txt'
            spisak.write_text('Stari.jpg\nFile:Novi 0.jpg\n' + '\n'.join(f'Novi {i}.jpg' for i in range(60)), encoding='utf-8')
            grupe = slobodne_slike.grupe_fajlova([f'@{spisak}', 'Novi 1.jpg'], skup)
        self.assertEqual([len(g) for g in grupe], [50, 10])
        self.assertEqual(grupe[0][0], 'File:Novi 0.jpg')

    def test_greska_umanjene_slike_ponavlja_zahtev_bez_sirine(self):
        odgovori = [{'error': {'code': 'urlparamnormal'}}, {'query': {'pages': []}}]
        with patch.object(slobodne_slike.time, 'sleep') as pauza, patch.object(slobodne_slike, 'zabelezi'), \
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

    def upisi(self, id, **dodatno):
        zapis.upisi_json('posao.json', {'odluka': 'proba', 'slike': {id: {'fajl': 'File:Cesma.jpg', 'dokaz': 'Isti natpis.', **dodatno}}})
        with patch.object(slobodne_slike, 'preuzmi'), contextlib.redirect_stdout(io.StringIO()), \
             patch.object(slobodne_slike.subprocess, 'run', side_effect=lambda naredba, **_: Path(naredba[-1]).write_bytes(b'slika')), \
             patch.object(slobodne_slike.subprocess, 'check_output', return_value=b'400 300'):
            slobodne_slike.upisi(SimpleNamespace(skup='skup.json', posao='posao.json'))

    def test_dnevna_granica_i_odbijanje_zatvaraju_server(self):
        slika = 'https://upload.wikimedia.org/a.jpg'
        with patch.dict(slobodne_slike.GRANICE, {'upload.wikimedia.org': 2}):
            for _ in range(2):
                slobodne_slike.zabelezi(slika)
            with self.assertRaisesRegex(SystemExit, 'dnevna granica'):
                slobodne_slike.zabelezi(slika)
        slobodne_slike.zabelezi(slika)
        slobodne_slike.zabelezi(slika, 'HTTP 429')
        with self.assertRaisesRegex(SystemExit, 'nalog'):
            slobodne_slike.zabelezi(slika)
        slobodne_slike.zabelezi('https://live.staticflickr.com/b.jpg')

    def test_odbijen_par_se_vise_ne_nudi(self):
        def ponudjeni():
            with contextlib.redirect_stdout(io.StringIO()) as ispis:
                slobodne_slike.upari(SimpleNamespace(skup='skup.json', vrsta=None, slabi=False))
            return ispis.getvalue()
        self.assertIn('Cesma.jpg', ponudjeni())
        zapis.upisi_json('posao.json', {'odluka': 'proba', 'odbijeno': {'File:Cesma.jpg': {'cesma': 'druga česma'}}})
        with contextlib.redirect_stdout(io.StringIO()):
            slobodne_slike.upisi(SimpleNamespace(skup='skup.json', posao='posao.json'))
        self.assertNotIn('Cesma.jpg', ponudjeni())
        self.assertEqual(json.loads(Path(slobodne_slike.ODLUKE).read_text(encoding='utf-8')), [])

    def test_uparuje_samo_cesme_i_ploce_koje_jos_stoje(self):
        with contextlib.redirect_stdout(io.StringIO()) as ispis:
            slobodne_slike.upari(SimpleNamespace(skup='skup.json', vrsta=None, slabi=False))
        zaglavlja = [red for red in ispis.getvalue().splitlines() if ' | Rudo | ' in red]
        self.assertEqual([red.split(' | ')[0] for red in zaglavlja], ['cesma'])
        self.assertTrue(zaglavlja[0].endswith('(arhiva)'))

    def spomenici_sa_slikom(self):
        spomenik = {k: v for k, v in self.ZAPIS.items() if k != 'stanje'} | {'naziv': 'Milanu Blagojeviću', 'vrsta': 'spomenik', 'slikaOdnos': 1.333}
        return [{**spomenik, 'id': id, 'slika': f'slike/spomenici/{id}.webp', 'slikaPotpis': potpis}
                for id, potpis in (('neslobodna', 'Autor, sajt.rs'), ('trazena', 'Imgur'), ('slobodna', 'Autor, CC0'))]

    def test_uparuje_i_spomenike_sa_neslobodnom_slikom(self):
        with patch.object(slobodne_slike, 'zapisi_za_slike', return_value=self.spomenici_sa_slikom()), contextlib.redirect_stdout(io.StringIO()) as ispis:
            slobodne_slike.upari(SimpleNamespace(skup='skup.json', vrsta=None, slabi=False))
        self.assertEqual([r.split(' | ')[0] for r in ispis.getvalue().splitlines() if ' | Rudo | ' in r], ['neslobodna', 'trazena'])

    def test_slobodna_slika_po_licenci_u_potpisu(self):
        for potpis in ('A, CC BY 4.0', 'A, CC BY-SA 3.0 rs', 'A, CC BY-NC 2.0', 'CC0', 'A, Public domain', '1970-e, javno vlasništvo', 'A, GFDL 1.2+', 'A, CC BY 4.0 (2023)'):
            self.assertTrue(zapis.slobodna_slika({'slika': 'x', 'slikaPotpis': potpis}), potpis)
        for potpis in ('Imgur', 'A, Flickr', 'Google Maps', 'Wikimedia Commons', 'A, ccn-images.hr', ''):
            self.assertFalse(zapis.slobodna_slika({'slika': 'x', 'slikaPotpis': potpis}), potpis)
        self.assertFalse(zapis.slobodna_slika({'slikaPotpis': 'A, CC0'}))

    def test_pokrivenost_broji_svaki_spomenik_jednom(self):
        zapisi = [{**s, 'drzava': 'Serbia'} for s in self.spomenici_sa_slikom()] + [{**self.ZAPIS, 'vrsta': 'bista', 'drzava': 'Croatia'}]
        redovi = {naziv: brojevi for naziv, *brojevi in red.pokrivenost(zapisi)}
        self.assertEqual((redovi['ukupno'], redovi['Serbia'], redovi['Croatia']), ([1, 2, 1], [1, 2, 0], [0, 0, 1]))

    def test_red_trazi_slobodnu_sliku_dok_ne_dobije_uslov(self):
        beleske = {'trazena': {'uslov': 'nov izvor slika'}}
        with patch.object(red, 'ucitaj_bazu', return_value=self.spomenici_sa_slikom()), patch.object(red, 'ucitaj_bez_lokacije', return_value=[]), \
             patch.object(red, 'beleske', return_value=beleske), patch.object(red, 'evidencija', side_effect=lambda ids: {i: [] for i in ids}):
            stavke = [(s['id'], sta) for _, s, sta in red.red_slika(lambda s: '')]
        self.assertEqual(stavke, [('neslobodna', ['slobodna slika'])])

    def test_slika_vraca_zapis_na_mapu(self):
        self.upisi('cesma')
        [vracen] = zapis.ucitaj_bazu()
        self.assertEqual((vracen['id'], vracen['slika'], vracen['priblizno']), ('cesma', 'slike/spomenici/cesma.webp', True))
        self.assertNotIn('stanje', vracen)
        self.assertEqual({s['id'] for s in zapis.ucitaj_arhivu()}, {'srusena', 'bista'})
        self.assertEqual(json.loads(Path(zapis.IZVORI).read_text(encoding='utf-8')), {'cesma': 'https://primer.rs/cesma'})

    def test_neslobodna_slika_popunjava_prazno_mesto_ali_ne_menja_postojecu(self):
        skup = json.loads(Path('skup.json').read_text(encoding='utf-8'))
        def licenca(naziv):
            skup['fajlovi']['File:Cesma.jpg']['licenca'] = naziv
            zapis.upisi_json('skup.json', skup)
        potpis = lambda: zapis.ucitaj_bazu()[0]['slikaPotpis']
        licenca('Flickr')
        self.upisi('cesma')
        self.assertEqual(potpis(), 'Autor, Flickr')
        with self.assertRaisesRegex(SystemExit, 'samo slobodna'):
            self.upisi('cesma', zameni=True)
        licenca('CC BY 4.0')
        self.upisi('cesma', zameni=True)
        self.assertEqual(potpis(), 'Autor, CC BY 4.0')

    def test_uz_google_fotografiju_stoji_samo_autor(self):
        self.assertEqual(slobodne_slike.potpis({'autor': 'Autor', 'licenca': 'Google Maps'}), 'Autor')
        self.assertEqual(slobodne_slike.potpis({'autor': 'Autor', 'licenca': 'CC BY 4.0'}), 'Autor, CC BY 4.0')

    def test_uklonjen_zapis_se_ne_vraca(self):
        with self.assertRaises(SystemExit):
            self.upisi('srusena')
        self.assertEqual(zapis.ucitaj_bazu(), [])


if __name__ == '__main__':
    unittest.main()
