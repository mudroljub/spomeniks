"""Prijava čitaoca od .eml fajla do upisa, na izolovanim podacima; mejl je složen kao iz Gmaila."""
from contextlib import ExitStack, redirect_stdout
from email.message import EmailMessage
import html
import io
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
import prijave
import zapis
from test_zapis import FAJLOVI_PODATAKA

NAZIV, LOKACIJA, OPCIONO, UPUTSTVO, NEMA_SLIKE, NATPIS, GODINA, AUTOR, OSTALO = (
    prijave.oznake('prijava' + k)[0] for k in ('Naziv', 'Lokacija', 'Opciono', 'DopunaUputstvo', 'NemaSlike', 'Natpis', 'Godina', 'Autor', 'Ostalo'))
SPOMENIK = {'id': 'makar-spomenik', 'koordinate': {'lat': 43.300417, 'lng': 17.029139}, 'mesto': 'Makar',
            'naziv': 'Spomenik NOB', 'vrsta': 'spomen-obelezje', 'drzava': 'Croatia'}


def sablon(natpis='', godina='', autor='', ostalo=''):
    return (f'https://mudroljub.github.io/spomeniks/#makar-spomenik\n\n{UPUTSTVO} {NEMA_SLIKE}\n\n'
            f'{NATPIS}: {natpis}\n{GODINA}: {godina}\n{AUTOR}: {autor}\n{OSTALO}: {ostalo}')


def stari_sablon(posle):
    """Mejl iz izdanja aplikacije pre linka na spomenik."""
    return f'{NAZIV}: Spomenik NOB\n{LOKACIJA}: https://www.google.com/maps?q=43.300417,17.029139\n\n{OPCIONO}\n\n{posle}'


def mejl(tekst, slike=(), naslov='Dopuna podataka: Spomenik NOB', dodatak=''):
    m = EmailMessage()
    m['Subject'], m['From'], m['Date'] = naslov, 'petar petrovic <citalac@example.com>', 'Mon, 28 Dec 2026 10:02:29 +0100'
    m.set_content('običan tekst sa prelomljenim redovima')
    redovi = ''.join(f'<div dir="auto">{html.escape(r) or "<br>"}</div>' for r in tekst.split('\n'))
    m.add_alternative(f'<div dir="auto">{redovi}</div>{dodatak}', subtype='html')
    for i, slika in enumerate(slike): m.add_attachment(slika, maintype='image', subtype='png', filename=f'../{i}.png')
    return m.as_bytes()


class PrijaveTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        zamene = ExitStack()
        self.addCleanup(zamene.close)
        zamene.enter_context(patch.object(zapis, 'BRAVA_PODATAKA', str(self.folder / 'test.lock')))
        zamene.enter_context(patch.multiple(zapis, **{k: str(self.folder / f'{k}.json') for k in FAJLOVI_PODATAKA}))
        zamene.enter_context(patch.object(prijave, 'ODLUKE', str(self.folder / 'odluke.json')))
        zamene.enter_context(patch.object(prijave, 'putanja_slike', lambda s: str(self.folder / f"{s['id']}.webp")))
        zapis.upisi_json(prijave.ODLUKE, [])

    def procitaj(self, sirovo):
        fajl = self.folder / 'poruka.eml'
        fajl.write_bytes(sirovo)
        return prijave.procitaj(fajl)

    def pokreni(self, sirovo, odgovori, spomenik=SPOMENIK):
        """Upiše bazu i mejl, pa pokrene alat sa datim odgovorima; provere celog projekta su zamenjene."""
        zapis.sacuvaj_bazu([dict(spomenik)])
        (self.folder / 'poruka.eml').write_bytes(sirovo)
        pravi_run = subprocess.run
        def run(komanda, *a, **k):
            if komanda[0] == sys.executable: return subprocess.CompletedProcess(komanda, 0, '', '')
            return pravi_run(komanda, *a, **k)
        izlaz = io.TextIOWrapper(io.BytesIO(), encoding='utf-8')
        with patch.object(prijave.subprocess, 'run', run), patch('builtins.input', side_effect=odgovori), \
                patch.object(prijave.os, 'startfile', create=True), redirect_stdout(izlaz):
            self.assertEqual(prijave.main([str(self.folder)]), 0)
        return zapis.ucitaj_bazu()[0], json.loads(Path(prijave.ODLUKE).read_text(encoding='utf-8'))

    @unittest.skipUnless(sys.platform == 'win32', 'čita Windows registar')
    def test_premesten_downloads(self):
        import winreg
        with patch.object(winreg, 'QueryValueEx', return_value=(r'%SystemDrive%\Preuzeto', winreg.REG_EXPAND_SZ)):
            self.assertRegex(prijave.folder_preuzimanja(), r'^[A-Z]:\\Preuzeto$')
        with patch.object(winreg, 'QueryValueEx', side_effect=FileNotFoundError):
            self.assertEqual(prijave.folder_preuzimanja(), str(Path.home() / 'Downloads').replace('\\Downloads', '/Downloads'))

    def test_kad_nema_mejla_ili_foldera_kaze_gde_je_trazio(self):
        for putanja in (self.folder, self.folder / 'ne-postoji'):
            izlaz = io.TextIOWrapper(io.BytesIO(), encoding='utf-8')
            with redirect_stdout(izlaz):
                self.assertEqual(prijave.main([str(putanja)]), 0)
            izlaz.seek(0)
            self.assertIn(f'Nema novih prijava u: {putanja}', izlaz.read())

    def test_polja_se_odvajaju_a_ostalo_ostaje_na_uvid(self):
        p = self.procitaj(mejl(sablon('Slobodu našu\nplatili ste\n\nMještani 1961.', '1961.', 'Ante Rožić', 'Pozdrav\niz Makra')))
        self.assertEqual(p['vrednosti'], {'natpis': 'Slobodu našu\nplatili ste\n\nMještani 1961.', 'godina': '1961', 'autor': 'Ante Rožić'})
        self.assertEqual((p['ostatak'], p['ime'], p['id']), ('Pozdrav\niz Makra', 'Petar Petrovic', 'makar-spomenik'))

    def test_prazna_polja_i_tekst_ispod_sablona(self):
        p = self.procitaj(mejl(sablon(ostalo='\nTekst: Neka se svi\nprekale')))
        self.assertEqual((p['vrednosti'], p['ostatak']), ({'natpis': 'Neka se svi\nprekale'}, ''))

    def test_mejl_iz_starijeg_izdanja_ima_tacku_umesto_id(self):
        p = self.procitaj(mejl(stari_sablon('Tekst: Neka se svi')))
        self.assertEqual((p['id'], p['tacka'], p['vrednosti'], p['ostatak']), (None, (43.300417, 17.029139), {'natpis': 'Neka se svi'}, ''))

    def test_neispravna_godina_se_ne_upisuje(self):
        p = self.procitaj(mejl(sablon(godina='negde šezdesetih')))
        self.assertEqual((p['vrednosti'], p['ostatak']), ({}, 'Godina: negde šezdesetih'))

    def test_citat_i_potpis_nisu_podatak_ali_link_iz_citata_vazi(self):
        citat = '<div class="gmail_quote"><blockquote>https://mudroljub.github.io/spomeniks/#makar-spomenik<br>Natpis: staro</blockquote></div>'
        p = self.procitaj(mejl('Natpis: novo', dodatak=citat, naslov='Re: Dopuna podataka: Spomenik NOB'))
        self.assertEqual((p['vrednosti'], p['id']), ({'natpis': 'novo'}, 'makar-spomenik'))

    def test_mejl_koji_nije_dopuna_se_preskace(self):
        self.assertIsNone(self.procitaj(mejl('bilo šta', naslov='Dodaj spomenik')))

    def test_spomenik_po_id_bez_obzira_na_tacku(self):
        p = {'id': 'makar-spomenik', 'tacka': None, 'naziv': 'Stari naziv'}
        self.assertEqual(prijave.nadji(p, [SPOMENIK])['id'], 'makar-spomenik')
        self.assertIsNone(prijave.nadji({**p, 'id': 'obrisan'}, [SPOMENIK]))

    def test_spomenik_po_tacki_a_kad_je_pomerena_po_nazivu(self):
        sused = {**SPOMENIK, 'id': 'sused', 'naziv': 'Spomen-grobnica', 'koordinate': {'lat': 43.300473, 'lng': 17.02857}}
        p = {'id': None, 'tacka': (43.300417, 17.029139), 'naziv': 'Spomenik NOB'}
        self.assertEqual(prijave.nadji(p, [sused, SPOMENIK])['id'], 'makar-spomenik')
        self.assertEqual(prijave.nadji({**p, 'tacka': (43.3005, 17.0291)}, [sused, SPOMENIK])['id'], 'makar-spomenik')
        self.assertIsNone(prijave.nadji({**p, 'naziv': 'Bista', 'tacka': (43.3005, 17.0291)}, [sused, SPOMENIK]))
        self.assertIsNone(prijave.nadji({**p, 'tacka': (45.0, 17.0)}, [sused, SPOMENIK]))

    def test_potvrda_upisuje_polja_sliku_i_dokaz_samo_jednom(self):
        slika = subprocess.run(['magick', '-size', '600x800', 'plasma:', 'png:-'], capture_output=True, check=True).stdout
        poruka = mejl(sablon('Slobodu našu', '1961', 'Ante Rožić'), [slika])
        s, odluke = self.pokreni(poruka, ['d'])
        self.assertEqual((s['natpis'], s['godina'], s['autor'], s['slikaOdnos']), ('Slobodu našu', '1961', 'Ante Rožić', 0.75))
        self.assertEqual(s['slikaPotpis'], 'Petar Petrovic, fotografija iz korisničke prijave')
        self.assertTrue((self.folder / 'makar-spomenik.webp').exists())
        self.assertEqual(len(odluke), 1)
        self.assertNotIn('example.com', json.dumps(odluke))
        self.assertEqual(self.pokreni(poruka, [])[1], odluke)

    def test_bez_potvrde_nista_se_ne_menja(self):
        s, odluke = self.pokreni(mejl(sablon('Slobodu našu')), ['n'])
        self.assertEqual((s.get('natpis'), odluke), (None, []))

    def test_podatak_citaoca_zamenjuje_nas_uz_jednu_potvrdu_a_stari_ostaje_u_evidenciji(self):
        slika = subprocess.run(['magick', '-size', '600x800', 'plasma:', 'png:-'], capture_output=True, check=True).stdout
        staro = {'godina': '1955', 'slika': str(self.folder / 'makar-spomenik.webp'), 'slikaOdnos': 1.5,
                 'slikaPotpis': 'Neko, CC BY 4.0', 'slikaIzvor': 'https://commons.wikimedia.org/wiki/File:Staro.jpg'}
        s, odluke = self.pokreni(mejl(sablon('Slobodu našu', '1961'), [slika]), ['d'], {**SPOMENIK, **staro})
        self.assertEqual((s['natpis'], s['godina'], s['slikaOdnos'], s.get('slikaIzvor')), ('Slobodu našu', '1961', 0.75, None))
        pre = odluke[0]['izmene']['makar-spomenik']['pre']
        self.assertEqual({k: pre[k] for k in ('godina', 'slikaPotpis', 'slikaIzvor')}, {k: staro[k] for k in ('godina', 'slikaPotpis', 'slikaIzvor')})

    def test_vec_upisana_polja_nisu_nova(self):
        poznato = {**SPOMENIK, 'godina': '1961', 'autor': 'Ante Rožić & Mirko Ostoja'}
        self.assertEqual(self.pokreni(mejl(sablon(godina='1961', autor='Ante Rožić & Mirko Ostoja')), [], poznato)[1], [])

    def test_ista_vrednost_drugacije_napisana_nije_nova(self):
        s, odluke = self.pokreni(mejl(sablon('Slobodu našu, Anđelo!')), [], {**SPOMENIK, 'natpis': 'SLOBODU NAŠU ANDJELO'})
        self.assertEqual((s['natpis'], odluke), ('SLOBODU NAŠU ANDJELO', []))


if __name__ == '__main__':
    unittest.main()
