"""Izlazni status alati/integritet.py na izolovanim podacima."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


ALAT = Path(__file__).resolve().parents[2] / 'alati' / 'integritet.py'
sys.path.insert(0, str(ALAT.parent))
from bodovanje import oceni  # noqa: E402
from zapis import vidljivi_na_pocetku  # noqa: E402


def spomenik(sid, lat=44, lng=20):
    return {'id': sid, 'koordinate': {'lat': lat, 'lng': lng}, 'mesto': 'Test',
            'naziv': 'Spomenik', 'vrsta': 'spomen-obelezje', 'drzava': 'Serbia'}


class IntegritetTest(unittest.TestCase):
    def proveri(self, zapisi, visak_slike=False, posvete=None, bez_lokacije=None, knjiga=None, razvrstaj=True, arhiva=None, slike_na_disku=()):
        with tempfile.TemporaryDirectory(prefix='spomenici-integritet-') as folder:
            koren = Path(folder)
            for f in ('data/knjige', 'data/provere', 'data/van-mape', 'data/izvori'):
                (koren / f).mkdir(parents=True)
            for f in ('slike/spomenici', 'slike/bez-lokacije', 'slike/poredjenje'):
                (koren / f).mkdir(parents=True)
            slike = koren / 'slike/spomenici'
            # zapis ide u fajl po pravilu iz zapis.py; bez razvrstavanja svi idu u čuvene, da se proveri greska
            # izvedeno polje upisuju funkcije za čuvanje; zadata vrednost ostaje, da se proveri greška
            zapisi, bez_lokacije = ([{**oceni(s), **s} for s in spisak or []] for spisak in (zapisi, bez_lokacije))
            na_pocetku = vidljivi_na_pocetku([s for s in zapisi if s.get('id')])
            cuveni = [s for s in zapisi if s.get('id') in na_pocetku or not razvrstaj]
            ostali = [s for s in zapisi if s not in cuveni]
            for ime, podaci in [('spomenici-istaknuti', cuveni), ('spomenici-ostali', ostali), ('ture', []), ('autori', {}), ('posvete', posvete or {}),
                                ('van-mape/bez_lokacije', bez_lokacije or []), ('van-mape/arhiva', arhiva or []), ('provere/provere-spomenika', {}), ('izvori/izvori-stanja', {})]:
                (koren / f'data/{ime}.json').write_text(json.dumps(podaci), encoding='utf8')
            if knjiga is not None:
                (koren / 'data/knjige/test.json').write_text(json.dumps(knjiga), encoding='utf8')
            for putanja in slike_na_disku:
                (koren / putanja).parent.mkdir(parents=True, exist_ok=True)
                (koren / putanja).write_bytes(b'0' * 1000)
            if visak_slike:
                (slike / 'visak.webp').write_bytes(b'')
            return subprocess.run([sys.executable, '-I', str(ALAT)], cwd=koren,
                                  capture_output=True, text=True, encoding='utf8')

    def test_ispravni_podaci(self):
        r = self.proveri([spomenik('test')])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_stvarna_greska(self):
        r = self.proveri([{**spomenik('test'), 'vrsta': 'greska'}])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('nepoznata vrsta', r.stdout)

    def test_celina(self):
        park, bista = spomenik('park'), {**spomenik('bista'), 'celina': 'park'}
        r = self.proveri([park, bista])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertNotIn('novi parovi', r.stdout)
        self.assertIn('novi parovi', self.proveri([park, spomenik('bista')]).stdout)
        for zapisi in ([bista], [{**park, 'celina': 'park'}], [park, bista, {**spomenik('treca'), 'celina': 'bista'}]):
            with self.subTest(zapisi=zapisi):
                r = self.proveri(zapisi)
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('celina: nema je na mapi', r.stdout)

    def test_ocena_i_oznake_pristupa(self):
        for izmena, poruka in (({'ocena': 15}, 'ocena se ne slaze'), ({'vrediSpolja': True}, 'vrediSpolja ide samo'),
                               ({'stanje': 'zatvoren', 'vrediSpolja': False}, 'vrediSpolja ide samo'),
                               ({'nepristupacan': False}, 'nepristupacan može biti samo true')):
            with self.subTest(izmena=izmena):
                r = self.proveri([{**spomenik('test'), **izmena}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn(poruka, r.stdout)
        r = self.proveri([{**spomenik('test'), 'stanje': 'zatvoren', 'vrediSpolja': True}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_staro_stanje_nije_glavna_slika(self):
        glavna, druga = 'slike/spomenici/test.webp', 'slike/poredjenje/test-1.webp'
        for stanje, kada, ispravno in (('rusevine', 'sad', False), ('rusevine', 'nekad', True), ('uklonjen', 'sad', True)):
            with self.subTest(stanje=stanje, kada=kada):
                r = self.proveri([{**spomenik('test'), 'stanje': stanje, 'slika': glavna, 'slikaOdnos': 1.5, 'slikaPotpis': 'Autor',
                                   'poredjenje': [{'slika': druga, 'odnos': 1.5, 'kada': kada, 'potpis': 'Autor'}]}],
                                 slike_na_disku=(glavna, 'slike/male/test.webp', druga))
                self.assertEqual(r.returncode, 0 if ispravno else 1, r.stdout + r.stderr)
                self.assertEqual('glavna slika prikazuje staro stanje' in r.stdout, not ispravno, r.stdout)

    def test_slika_nekad_samo_uz_uklonjen_ili_rusevine(self):
        glavna, druga = 'slike/spomenici/test.webp', 'slike/poredjenje/test-1.webp'
        for stanje, godina, ispravno in (('ostecen', True, False), ('uklonjen', True, True), ('uklonjen', '2000-ih', True), ('uklonjen', 'davno', False)):
            with self.subTest(stanje=stanje, godina=godina):
                r = self.proveri([{**spomenik('test'), 'stanje': stanje, 'slika': glavna, 'slikaOdnos': 1.5, 'slikaPotpis': 'Autor', 'slikaNekad': godina,
                                   'poredjenje': [{'slika': druga, 'odnos': 1.5, 'kada': 'nekad', 'potpis': 'Autor'}]}],
                                 slike_na_disku=(glavna, 'slike/male/test.webp', druga))
                self.assertEqual(r.returncode, 0 if ispravno else 1, r.stdout + r.stderr)
        r = self.proveri([{**spomenik('test'), 'stanje': 'rusevine', 'slika': glavna, 'slikaOdnos': 1.5, 'slikaPotpis': 'Autor', 'slikaNekad': True}],
                         slike_na_disku=(glavna, 'slike/male/test.webp'))
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_neprikazana_slika_bez_podataka(self):
        r = self.proveri([spomenik('test')], slike_na_disku=('slike/neprikazane/test/1970ih-1.webp',))
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('neprikazane slike', r.stdout)

    def test_wiki_van_vikipedije(self):
        r = self.proveri([{**spomenik('test'), 'wiki': 'https://example.com/spomenik'}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        for link in [42, '', 'javascript:alert(1)']:
            with self.subTest(link=link):
                r = self.proveri([{**spomenik('test'), 'wiki': link}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('los link', r.stdout)
                self.assertNotIn('Traceback', r.stderr)

    def test_vise_autora(self):
        for autor, ispravno in (('Dušan Džamonja & Eligio Legović', True), ('Mladen Marinkov (?)', True), ('Dušan Džamonja i Eligio Legović', False), ('Jovan Bikicki, Milutin Vraneš', False)):
            with self.subTest(autor=autor):
                r = self.proveri([{**spomenik('test'), 'autor': autor}])
                self.assertEqual(r.returncode, 0 if ispravno else 1, r.stdout + r.stderr)
                self.assertEqual('autori nisu spojeni' in r.stdout, not ispravno, r.stdout)

    def test_tekstualna_posveta(self):
        r = self.proveri([{**spomenik('test'), 'posveta': 'Omladincima strijeljanim 23. jula 1944.'}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_povezana_posveta(self):
        r = self.proveri([{**spomenik('test'), 'posveta': ['Q9161']}], posvete={'Q9161': {'naziv': {'sh': 'Josip Broz Tito'}}})
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    def test_opis_ima_oba_jezika(self):
        r = self.proveri([{**spomenik('test'), 'opis': {'sh': 'Opis', 'en': 'Description'}}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        for opis in ['Opis', {'sh': 'Opis'}, {'en': 'Description'}]:
            with self.subTest(opis=opis):
                r = self.proveri([{**spomenik('test'), 'opis': opis}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('opis nije {sh, en}', r.stdout)

    def test_duzina_opisa(self):
        posvete = {'Q9161': {'naziv': {'sh': 'Josip Broz Tito'}}}
        s = {**spomenik('test'), 'posveta': ['Q9161']}
        granica = 'Posvećeno [Tito](Q9161)' + 'a' * 174
        r = self.proveri([{**s, 'opis': {'sh': granica, 'en': 'Dedicated to [Tito](Q9161).'}}], posvete=posvete)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        predug = {**s, 'opis': {'sh': 'Posvećeno [Titu](Q9161), ovde.', 'en': 'Dedicated to [Tito](Q9161)' + 'a' * 172}}
        r = self.proveri([predug], posvete=posvete)
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('opis duzi od 188', r.stdout)

    def test_duzina_polozaja(self):
        r = self.proveri([{**spomenik('test'), 'polozaj': 'a' * 95}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        r = self.proveri([{**spomenik('test'), 'polozaj': 'a' * 96}])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('polozaj duzi od 95', r.stdout)

    def test_polozaj_na_latinici(self):
        r = self.proveri([{**spomenik('test'), 'polozaj': 'Градски парк'}])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('polozaj nije na latinici', r.stdout)

    def test_link_u_opisu(self):
        posvete = {'Q9161': {'naziv': {'sh': 'Josip Broz Tito'}}}
        dobar = {'sh': 'Posvećeno [Titu](Q9161), koji je ovde govorio.', 'en': 'Dedicated to [Tito](Q9161), who spoke here.'}
        r = self.proveri([{**spomenik('test'), 'posveta': ['Q9161'], 'opis': dobar}], posvete=posvete)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        for zapis in [{'opis': dobar}, {'posveta': ['Q9161'], 'opis': {'sh': dobar['sh'], 'en': 'Monument to Tito.'}}]:
            with self.subTest(zapis=zapis):
                r = self.proveri([{**spomenik('test'), **zapis}], posvete=posvete)
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('opis: link van posvete', r.stdout)

    def test_opis_pocinje_posvetom_sa_zvanjem_i_linkom(self):
        posvete = {'Q9161': {'naziv': {'sh': 'Josip Broz Tito'}, 'heroj': True}}
        dobar = {'sh': 'Posvećeno narodnom heroju [Titu](Q9161), koji je ovde govorio.', 'en': 'Dedicated to People’s Hero [Tito](Q9161), who spoke here.'}
        # ključ je deo poruke bez naših slova, jer ih konzola na Windowsu menja
        slucajevi = {
            'inje sa': {'sh': 'Ovde je govorio narodni heroj [Tito](Q9161).', 'en': 'People’s Hero [Tito](Q9161) spoke here.'},
            'nema zvanja': {'sh': 'Posvećeno [Titu](Q9161), koji je ovde govorio.', 'en': 'Dedicated to [Tito](Q9161), who spoke here.'},
            'posveta nije link': {'sh': 'Posvećeno narodnom heroju Titu, koji je ovde govorio.', 'en': 'Dedicated to People’s Hero Tito, who spoke here.'},
            'samo ponavlja posvetu': {'sh': 'Posvećeno narodnom heroju [Titu](Q9161).', 'en': 'Dedicated to People’s Hero [Tito](Q9161).'},
        }
        r = self.proveri([{**spomenik('test'), 'posveta': ['Q9161'], 'opis': dobar}], posvete=posvete)
        self.assertNotIn('opis ne kaze kome', r.stdout)
        for poruka, opis in slucajevi.items():
            with self.subTest(poruka=poruka):
                r = self.proveri([{**spomenik('test'), 'posveta': ['Q9161'], 'opis': opis}], posvete=posvete)
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('opis ne kaze kome je posveceno', r.stdout)
                self.assertIn(poruka, r.stdout)

    def test_opis_bez_tekstualne_posvete(self):
        r = self.proveri([{**spomenik('test'), 'posveta': 'Palim borcima.', 'opis': {'sh': 'Posvećeno palim borcima.', 'en': 'Dedicated to the fallen.'}}])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('opis i tekstualna posveta', r.stdout)

    def test_naziv_je_domaci_tekst(self):
        for naziv in [{'sh': 'Spomenik'}, '', None]:
            with self.subTest(naziv=naziv):
                r = self.proveri([{**spomenik('test'), 'naziv': naziv}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('bez naziva', r.stdout)
                self.assertNotIn('Traceback', r.stderr)

    def test_naziv_staje_u_dva_reda(self):
        r = self.proveri([{**spomenik('test'), 'naziv': 'a' * 55}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        r = self.proveri([{**spomenik('test'), 'naziv': 'a' * 56}])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('naziv duzi od 55 znakova', r.stdout)

    def test_engleski_naziv(self):
        r = self.proveri([{**spomenik('test'), 'nazivEn': 'Monument'}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        for nazivEn in ['Spomenik', '', {'en': 'Monument'}]:
            with self.subTest(nazivEn=nazivEn):
                r = self.proveri([{**spomenik('test'), 'nazivEn': nazivEn}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('los engleski naziv', r.stdout)

    def test_neispravne_posvete(self):
        for vrednost in ['', '  ', [], ['Q999999'], [None], {}, None, 42]:
            with self.subTest(posveta=vrednost):
                r = self.proveri([{**spomenik('test'), 'posveta': vrednost}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertNotIn('Traceback', r.stderr)

    def test_poznati_par_u_obrnutom_redosledu(self):
        r = self.proveri([spomenik('nis-spomen-park-bubanj'), spomenik('nis')])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        self.assertIn('manje od 30 m: 1', r.stdout)

    def test_novi_par_uz_poznati(self):
        r = self.proveri([spomenik('nis'), spomenik('nis-spomen-park-bubanj'), spomenik('novi')])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('novi parovi manje od 30 m: 2', r.stdout)

    def test_veza_knjige(self):
        stavka = {'id': 'test-bez', 'naziv': 'Spomenik', 'mesto': 'Test', 'naselje': {'lat': 44, 'lng': 20}, 'vrsta': 'spomen-obelezje', 'drzava': 'Serbia'}
        dobre = [{'oznaka': 'A', 'uparivanje': {'cilj': 'test'}},
                 {'oznaka': 'B', 'upareno': {'cilj': 'test-bez'}},
                 {'oznaka': 'C', 'uparivanje': {'cilj': None, 'ciljNepouzdan': True}}]
        r = self.proveri([spomenik('test')], bez_lokacije=[stavka], knjiga=dobre)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        for polje, los in [('uparivanje', {'cilj': 'nema'}), ('upareno', {'cilj': 0}), ('uparivanje', {'cilj': None})]:
            with self.subTest(veza=los):
                r = self.proveri([spomenik('test')], bez_lokacije=[stavka], knjiga=[{'oznaka': 'D', polje: los}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('knjiga: veza bez cilja', r.stdout)

    def test_id_bez_lokacije(self):
        stavka = {'naziv': 'Spomenik', 'mesto': 'Test', 'naselje': {'lat': 44, 'lng': 20}, 'vrsta': 'spomen-obelezje', 'drzava': 'Serbia'}
        for bez, poruka in [([stavka], 'bez lokacije: bez id'), ([{**stavka, 'id': 'test'}], 'bez lokacije: isti id'),
                            ([{**stavka, 'id': 'x'}, {**stavka, 'id': 'x'}], 'bez lokacije: isti id')]:
            with self.subTest(poruka=poruka, bez=bez):
                r = self.proveri([spomenik('test')], bez_lokacije=bez)
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn(poruka, r.stdout)

    def test_naselje_bez_lokacije(self):
        stavka = {'id': 'bez', 'naziv': 'Spomenik', 'mesto': 'Test', 'vrsta': 'spomen-obelezje', 'drzava': 'Serbia'}
        for naselje in ({}, {'naselje': {'lat': 44}}, {'naselje': {'lat': '44', 'lng': '20'}}):
            with self.subTest(naselje=naselje):
                r = self.proveri([spomenik('test')], bez_lokacije=[{**stavka, **naselje}])
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn('nema tacke naselja', r.stdout)

    def test_slika_bez_lokacije(self):
        stavka = {'id': 'bez', 'naziv': 'Spomenik', 'mesto': 'Test', 'naselje': {'lat': 44, 'lng': 20}, 'vrsta': 'spomen-obelezje', 'drzava': 'Serbia', 'slika': 'slike/spomenici/bez.webp'}
        r = self.proveri([spomenik('test')], bez_lokacije=[stavka])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('ima sliku, pa ide na mapu', r.stdout)

    def test_arhiva(self):
        arhiviran = {**spomenik('arhiviran', 45), 'stanje': 'uklonjen'}
        r = self.proveri([spomenik('test')], arhiva=[arhiviran], knjiga=[{'oznaka': 'A', 'uparivanje': {'cilj': 'arhiviran'}}])
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        for arhiva, poruka in [([{**arhiviran, 'id': 'test'}], 'arhiva: isti id'),
                               ([{k: v for k, v in arhiviran.items() if k != 'stanje'}], 'arhiva: bez poznatog stanja'),
                               ([{**arhiviran, 'izvor': 'https://example.org'}], 'arhiva: izdvojeni podaci')]:
            with self.subTest(poruka=poruka):
                r = self.proveri([spomenik('test')], arhiva=arhiva)
                self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
                self.assertIn(poruka, r.stdout)

    def test_zapis_u_pogresnom_fajlu(self):
        r = self.proveri([spomenik('test')], razvrstaj=False)
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('u čuvenima, a pripada ostalima', r.stdout)

    def test_izvori_odvojeno(self):
        r = self.proveri([{**spomenik('test'), 'izvor': 'https://example.com'}])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('izvor u bazi', r.stdout)
        stavka = {'id': 'bez', 'naziv': 'Spomenik', 'mesto': 'Test', 'naselje': {'lat': 44, 'lng': 20}, 'vrsta': 'spomen-obelezje', 'drzava': 'Serbia', 'izvor': 'https://example.com'}
        r = self.proveri([spomenik('test')], bez_lokacije=[stavka])
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('izvor u spisku bez lokacije', r.stdout)

    def test_nekoriscena_slika(self):
        r = self.proveri([spomenik('test')], visak_slike=True)
        self.assertEqual(r.returncode, 1, r.stdout + r.stderr)
        self.assertIn('slika koju niko ne koristi', r.stdout)


if __name__ == '__main__':
    unittest.main()
