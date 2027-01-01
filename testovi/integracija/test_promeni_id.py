import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
from promeni_id import greske_u_parovima, zameni_u_podacima, zameni_u_spiskovima  # noqa: E402

PAROVI = {'podgrad': 'gornja-radgona-spomenik-nob'}


class PromenaIdTest(unittest.TestCase):
    def test_menja_kljuceve_vrednosti_putanje_i_linkove(self):
        for pre, posle in (
            ('{"podgrad":{"autor":"A"}}', '{"gornja-radgona-spomenik-nob":{"autor":"A"}}'),
            ('{"podgrad": -1}', '{"gornja-radgona-spomenik-nob": -1}'),
            ('{"podgrad": "podgrad"}', '{"gornja-radgona-spomenik-nob": "gornja-radgona-spomenik-nob"}'),
            ('{"celina": "podgrad"}', '{"celina": "gornja-radgona-spomenik-nob"}'),
            ('["podgrad","ada"]', '["gornja-radgona-spomenik-nob","ada"]'),
            ('"slike/spomenici/podgrad.webp"', '"slike/spomenici/gornja-radgona-spomenik-nob.webp"'),
            ('"slike/poredjenje/podgrad-1.webp"', '"slike/poredjenje/gornja-radgona-spomenik-nob-1.webp"'),
            ('"slike/neprikazane/podgrad/1950.webp"', '"slike/neprikazane/gornja-radgona-spomenik-nob/1950.webp"'),
            ('"vidi spomeniks/#podgrad."', '"vidi spomeniks/#gornja-radgona-spomenik-nob."'),
        ):
            with self.subTest(pre=pre): self.assertEqual(zameni_u_podacima(pre, PAROVI), posle)

    def test_ne_dira_druge_spomenike_i_obican_tekst(self):
        for tekst in ('"podgrad-2"', '"stari-podgrad"', '"slike/spomenici/podgrad-2.webp"', '"slike/poredjenje/podgrad-2-1.webp"', '"/#podgrad-2"',
                      '{"opstina": "podgrad"}', '{"opstine": {"ada": 1, "podgrad": 46}}', '"selo podgrad kod Radgone"', '"https://example.org/podgrad"'):
            with self.subTest(tekst=tekst): self.assertEqual(zameni_u_podacima(tekst, PAROVI), tekst)

    def test_u_kodu_menja_samo_spiskove(self):
        kod = 'X = frozenset("""\nada podgrad podgrad-2\n""".split())\nY = "podgrad"'
        self.assertEqual(zameni_u_spiskovima(kod, PAROVI), kod.replace('ada podgrad ', 'ada gornja-radgona-spomenik-nob '))

    def test_odbija_pogresne_parove(self):
        tekstovi = {'data/ture.json': '["kozara"]', 'data/prevodi-ru-ui.json': '{}', 'data/a.json': '{"zauzet": 1}'}
        postojeci = {'podgrad', 'kozara', 'groblje'}
        for parovi in ({'nema': 'novi'}, {'podgrad': 'Novi ID'}, {'podgrad': 'zauzet'}, {'kozara': 'novi'}, {'groblje': 'novi'}):
            with self.subTest(parovi=parovi): self.assertEqual(len([*greske_u_parovima(parovi, postojeci, tekstovi)]), 1)
        self.assertEqual([*greske_u_parovima(PAROVI, postojeci, tekstovi)], [])


if __name__ == '__main__': unittest.main()
