"""Lokalna pretraga popisa slobodnih slika: prepoznavanje mesta, snimci iz mesta i moguće tačke."""
import contextlib
import io
from pathlib import Path
import sys
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
import popisi_slika
from popisi_slika import Mesta

KRUPA, DALEKO = {'lat': 44.88, 'lng': 16.15}, {'lat': 42.0, 'lng': 21.4}
STRANA = 'https://www.flickr.com/photos/91998646@N00/'


def zapis(mesto, koordinate=KRUPA, drzava='Bosnia and Herzegovina', **dodatno):
    return {'id': mesto.lower().replace(' ', '-'), 'naziv': 'Spomenik palim borcima', 'mesto': mesto, 'vrsta': 'spomenik', 'drzava': drzava, 'koordinate': koordinate, **dodatno}


def slika(opis='', izvori=(), broj=1, **dodatno):
    return {'opis': opis, 'izvori': list(izvori), 'autor': 'Autor', 'licenca': 'CC BY 4.0', 'strana': f'{STRANA}{broj}/', **dodatno}


class MestaTest(unittest.TestCase):
    def mesta(self, naslov, *imena, **polja):
        return Mesta([m if isinstance(m, dict) else zapis(m) for m in imena]).slike(f'File:{naslov}.jpg', slika(**polja))

    def test_skraceno_i_spojeno_ime(self):
        for naslov in ('2023_Balkan_0920_017_BosKrupa_DomKulture', '2021_Balkan_Dag26_0923_057_BKrupaSpomenikDomKulture', 'BosanskaKrupa_Bust', 'Spomenik u Bosanskoj Krupi'):
            self.assertEqual(self.mesta(naslov, 'Bosanska Krupa', 'Krupa'), ['Bosanska Krupa'], naslov)
        self.assertEqual(self.mesta('Krupa spomenik', 'Bosanska Krupa', 'Krupa'), ['Krupa'])

    def test_selo_i_opstina_ostaju_oba(self):
        self.assertEqual(self.mesta('Poljna_Trstenik_SpomenikPalimBorcima', 'Poljna', 'Trstenik'), ['Poljna', 'Trstenik'])

    def test_tacno_ime_ima_prednost_nad_slicnim(self):
        self.assertEqual(self.mesta('Leskovac_SpomenikPionira', 'Leskovac', 'Leskovec'), ['Leskovac'])

    def test_deo_grada_vodi_na_grad(self):
        self.assertEqual(self.mesta('Batajnica_SpomenikNOB', 'Beograd (Batajnica)'), ['Beograd'])

    def test_prezime_nije_sigurno_mesto(self):
        self.assertEqual(self.mesta('Споменик Тодора Панића у Добоју', 'Panik', 'Doboj'), ['Doboj'])

    def test_tacka_iskljucuje_isto_ime_i_sama_odredjuje_mesto(self):
        blizu, daleko = [KRUPA['lat'], KRUPA['lng']], [DALEKO['lat'], DALEKO['lng']]
        self.assertEqual(self.mesta('Spomenik, Krupa', 'Krupa', tacka=blizu), ['Krupa'])
        self.assertEqual(self.mesta('Spomenik, Krupa', 'Krupa', tacka=daleko), [])
        self.assertEqual(self.mesta('DSC 0123', 'Krupa', tacka=blizu), ['Krupa'])

    def test_opis_i_kategorija_pomazu_kad_naslov_nema_mesto(self):
        self.assertEqual(self.mesta('DSC 0123', 'Trebinje', opis='Spomenik u Trebinju'), ['Trebinje'])
        self.assertEqual(self.mesta('DSC 0123', 'Trebinje', izvori=['World War II memorials in Trebinje']), ['Trebinje'])
        self.assertEqual(self.mesta('DSC 0123', 'Trebinje', izvori=['intitle:spomenik Trebinje']), [])


class PretragaTest(unittest.TestCase):
    DOM = 'Flickr:2023_Balkan_0920_017_BosKrupa_DomKulture [1]'

    def pokreni(self, radnja, zapisi, slike, vec=None, **a):
        mesta = Mesta(zapisi)
        slike = {t: {**f, 'mesto': mesta.slike(t, f), 'vrsta': popisi_slika.vrste_slike(t, f)} for t, f in slike.items()}
        with patch.object(popisi_slika, 'POPISI', ('popis',)), patch.object(popisi_slika, 'ucitaj_skup', return_value={'fajlovi': slike}), \
                patch.object(popisi_slika, 'svi_zapisi', return_value=zapisi), patch.object(popisi_slika, 'zapisi_za_slike', return_value=zapisi), patch.object(popisi_slika, 'ucitaj_arhivu', return_value=[]), \
                patch.object(popisi_slika, 'pogledane', return_value=vec or {}), patch.object(popisi_slika, 'NEPRIKAZANE', 'nema.json'), contextlib.redirect_stdout(io.StringIO()) as ispis:
            radnja(SimpleNamespace(**{'vrsta': None, 'slabi': False, 'izvor': '', 'broj': 100, **a}))
        return ispis.getvalue()

    def test_bista_se_nalazi_i_kad_naslov_ima_samo_skraceno_mesto_i_zgradu(self):
        safet = zapis('Bosanska Krupa', id='bosanska-krupa-safet-krupic', naziv='Safet Krupić', vrsta='bista')
        slike = {self.DOM: slika(), 'File:Trebinje.jpg': slika(broj=2)}
        self.assertIn(self.DOM, self.pokreni(popisi_slika.mesto, [safet, zapis('Trebinje')], slike, mesto=safet['id'], vrsta='bista'))
        ispis = self.pokreni(popisi_slika.plan, [safet], slike)
        self.assertIn('bosanska-krupa-safet-krupic', ispis)
        self.assertIn('BosKrupa DomKulture (×1)', ispis)

    def test_iskoriscene_i_odbacene_slike_se_ne_nude(self):
        bez, sa = zapis('Bosanska Krupa'), zapis('Bosanska Krupa', id='druga', slika='x.webp', slikaIzvor=STRANA + '1/')
        self.assertNotIn(self.DOM, self.pokreni(popisi_slika.plan, [bez, sa], {self.DOM: slika()}))
        for razlog in ({'*': 'drugi rat'}, {bez['id']: 'drugi spomenik'}):
            self.assertNotIn(self.DOM, self.pokreni(popisi_slika.plan, [bez], {self.DOM: slika()}, vec={self.DOM: razlog}))

    def test_neoznacene_slike_traze_oznacavanje(self):
        with patch.object(popisi_slika, 'POPISI', ('popis',)), patch.object(popisi_slika, 'ucitaj_skup', return_value={'fajlovi': {self.DOM: slika()}}), \
                patch.object(popisi_slika, 'pogledane', return_value={}), self.assertRaisesRegex(SystemExit, 'oznaci'):
            popisi_slika.popis()

    def test_serija_trazi_samo_jednu_slicicu(self):
        serija = {f'Flickr:2023_Balkan_0920_{i:03d}_BosKrupa_Spomenik [{i}]': slika(broj=i) for i in range(1, 6)}
        ispis = self.pokreni(popisi_slika.plan, [zapis('Bosanska Krupa')], serija)
        self.assertEqual(ispis.count('flickr.com'), 1)
        self.assertIn('(×5)', ispis)
        prva = next(iter(serija))
        self.assertIn('flickr.com', self.pokreni(popisi_slika.plan, [zapis('Bosanska Krupa')], serija, vec={prva: {'*': 'mutno'}}))
        self.assertNotIn('flickr.com', self.pokreni(popisi_slika.plan, [zapis('Bosanska Krupa')], serija, vec={prva: {'*': 'cela serija: ptica'}}))

    def test_kip_i_kamen_u_naslovu_nisu_sela(self):
        zapisi = [zapis('Kip'), zapis('Kamen')]
        slike = {'File:Kip slobode.jpg': slika(), 'File:Kamen spavač.jpg': slika(broj=2)}
        self.assertNotIn('File:', self.pokreni(popisi_slika.plan, zapisi, slike))

    def test_prvo_vazniji_spomenik_pa_slika_koja_donosi_novo(self):
        zapisi = [zapis('Trebinje', ocena=1), zapis('Knin', ocena=8), zapis('Rudo', ocena=9, slika='x.webp', slikaPotpis='Autor, CC0')]
        slike = {f'File:Spomenik palim borcima {m}.jpg': slika(broj=i) for i, m in enumerate(('Trebinje', 'Knin', 'Rudo', 'Knin iz blizine'))}
        redovi = [r.split(' | ')[0] for r in self.pokreni(popisi_slika.plan, zapisi, slike).splitlines() if r[:1].isdigit() and '. ' in r[:4]]
        self.assertEqual(redovi[0], '1. Knin')
        self.assertNotIn('Rudo', ' '.join(redovi))

    def test_spomenik_sa_svojom_serijom_ustupa_mesto_ostalima(self):
        knin = [zapis('Knin', id='poznat', slika='x.webp', slikaIzvor=STRANA + '1/'), zapis('Knin', id='nepoznat')]
        slike = {'File:Knin tvrđava spomenik.jpg': slika(), 'File:Knin groblje spomenik.jpg': slika(broj=2)}
        svi = {(('Knin',), t): [(t, {**f, 'mesto': ['Knin'], 'vrsta': ['spomenik']})] for t, f in slike.items()}
        bez, sa = (popisi_slika.sanse_prizora(knin, svi, nase)[('Knin',), 'File:Knin groblje spomenik.jpg'] for nase in ({}, {popisi_slika.strana_slike(STRANA + '1/'): {0}}))
        self.assertGreater(sa[1], bez[1])

    def test_tacka_prelazi_samo_sa_snimka_istog_autora_iz_istog_trenutka(self):
        ima = slika(datum='2024-05-19 10:24:40', tacka=[44.0, 20.0])
        fajlovi = {'ima': ima, 'odmah': slika(datum='2024-05-19 10:25:40'), 'kasnije': slika(datum='2024-05-19 10:44:40'),
                   'drugi autor': slika(datum='2024-05-19 10:24:41', autor='Drugi'), 'bez vremena': slika(datum='2024-05-19'), 'ponoć': slika(datum='2024-05-19 00:00:00')}
        self.assertEqual(popisi_slika.tacke_suseda(fajlovi), {'odmah': [44.0, 20.0]})

    def test_drugi_rat_i_neslobodna_licenca_ne_trose_zahtev(self):
        slike = {'File:Spomenik palim borcima 1912-1918 Trebinje.jpg': slika(), 'File:Spomenik palim borcima Trebinje.jpg': slika(broj=2, licenca='Flickr')}
        self.assertNotIn('File:', self.pokreni(popisi_slika.plan, [zapis('Trebinje')], slike))

    def test_tacka_sa_slike_je_predlog_samo_za_spomenik_bez_tacne_lokacije(self):
        slike = {'File:Spomenik palim borcima Trebinje.jpg': slika(tacka=[42.71, 18.34])}
        priblizan = zapis('Trebinje', {'lat': 42.72, 'lng': 18.35}, priblizno=True)
        self.assertIn('42.71, 18.34', self.pokreni(popisi_slika.tacke, [priblizan], slike))
        self.assertNotIn('42.71', self.pokreni(popisi_slika.tacke, [zapis('Trebinje', {'lat': 42.71, 'lng': 18.34})], slike))
        bez = {k: v for k, v in priblizan.items() if k not in ('koordinate', 'priblizno')}
        self.assertIn('bez lokacije', self.pokreni(popisi_slika.tacke, [bez], slike))

    def test_nasa_potvrdjena_slika_daje_najbolju_tacku(self):
        priblizan = zapis('Trebinje', priblizno=True, slika='x.webp', slikaIzvor=STRANA + '1/')
        self.assertIn('naša slika | 42.71, 18.34', self.pokreni(popisi_slika.tacke, [priblizan], {'File:DSC 1.jpg': slika(tacka=[42.71, 18.34])}))


class BeleskeTest(unittest.TestCase):
    """Ono što je jednom viđeno na snimku nalazi se po mestu, spomeniku i reči."""
    ALBUM = popisi_slika.ALBUM

    def zabelezi(self, tekst, fajlovi):
        skupovi = {p: {'fajlovi': fajlovi if p == self.ALBUM else {}} for p in popisi_slika.POPISI}
        with tempfile.TemporaryDirectory() as folder, patch.object(popisi_slika, 'ucitaj_skup', skupovi.get), patch.object(popisi_slika, 'sacuvaj_skup') as upis, \
                patch.object(popisi_slika, 'zakljucani_podaci', contextlib.nullcontext), patch.object(popisi_slika, 'svi_zapisi', return_value=[zapis('Elemir')]), \
                patch.object(popisi_slika, 'ucitaj_arhivu', return_value=[]), contextlib.redirect_stdout(io.StringIO()):
            putanja = Path(folder) / 'beleske.txt'
            putanja.write_text(tekst, encoding='utf-8')
            try:
                popisi_slika.zabelezi(SimpleNamespace(beleske=str(putanja)))
            finally:
                self.upisano = upis.called
        return skupovi[self.ALBUM]

    def serija(self):
        return {f'Flickr:2017_Balkan_Dag05_{i:03d}_Elemir [{100000 + i}]': slika(broj=i, mesto=['Elemir'], vrsta=[]) for i in (1, 2, 3, 11)}

    def test_raspon_vezuje_snimke_a_tekst_ide_na_prvi(self):
        skup = self.zabelezi('2017_Balkan_Dag05 | 001-003 | elemir | mozaik | deo celine\n2017_Balkan_Dag05 | *\n', self.serija())
        f = list(skup['fajlovi'].values())
        self.assertEqual([x.get('spomenici') for x in f], [['elemir']] * 3 + [None])
        self.assertEqual([x.get('vidi') for x in f], ['mozaik', None, None, None])
        self.assertEqual(f[0]['dalje'], 'deo celine')
        self.assertEqual(skup['pregledano'], ['2017_Balkan_Dag05'])

    def test_nepoznat_snimak_ili_zapis_ne_upisuje_nista(self):
        for red in ('2017_Balkan_Dag05 | 004 | elemir | x', '2017_Balkan_Dag05 | 001 | nema-ga | x'):
            with self.assertRaises(ValueError):
                self.zabelezi(red, self.serija())
            self.assertFalse(self.upisano)

    def test_ispravka_skida_vezu_i_tekst(self):
        skup = self.zabelezi('2017_Balkan_Dag05 | 001 | elemir | mozaik | posao\n2017_Balkan_Dag05 | 001 | -elemir | - | -\n', self.serija())
        self.assertFalse({'spomenici', 'vidi', 'dalje'} & skup['fajlovi']['Flickr:2017_Balkan_Dag05_001_Elemir [100001]'].keys())

    def test_pretraga_po_reci(self):
        fajlovi = self.zabelezi(' | 100002 | elemir | veliki mozaik\n | 100011 | | česma | koja je', self.serija())['fajlovi']
        for upit, otvoreno, ima, nema in (('mozaik', False, 'veliki mozaik', 'česma'), (None, True, 'česma', 'veliki mozaik'), ('elemir', False, 'veliki mozaik', 'nema')):
            with patch.object(popisi_slika, 'popis', return_value=fajlovi), patch.object(popisi_slika, 'ucitaj_skup', return_value={'fajlovi': fajlovi}), contextlib.redirect_stdout(io.StringIO()) as ispis:
                popisi_slika.beleske(SimpleNamespace(rec=upit, otvoreno=otvoreno))
            self.assertIn(ima, ispis.getvalue())
            self.assertNotIn(nema + ' ', ispis.getvalue().replace('Dani albuma koji nisu', ''))


if __name__ == '__main__':
    unittest.main()
