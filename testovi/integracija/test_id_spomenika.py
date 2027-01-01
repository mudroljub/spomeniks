import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'alati'))
from id_spomenika import novi_id  # noqa: E402


class NoviIdTest(unittest.TestCase):
    def test_pravi_citljiv_id(self):
        for mesto, naziv, id_ in (
            ('Vukovar', 'Dudik', 'vukovar-dudik'),
            ('Kraljevo', 'Spomenik streljanim radnicima Fabrike vagona', 'kraljevo-streljanim-radnicima-fabrike-vagona'),
            ('Gornja Vrela', 'Spomenik palim borcima i žrtvama fašističkog terora', 'gornja-vrela-palim-borcima-i-zrtvama'),  # ne staje kod „fašističkog“
            ('Кула', 'Споменик на паднатите борци', 'kula-padnatite-borci'),
            ('Kula', 'Spomenik na mestu pogibije Ise Sekickog', 'kula-na-mestu-pogibije-ise-sekickog'),
        ):
            with self.subTest(naziv=naziv): self.assertEqual(novi_id(mesto, naziv, set()), id_)

    def test_zauzet_dobija_odrednicu_pa_broj(self):
        self.assertEqual(novi_id('Kula', 'Spomenik NOB', {'kula-nob'}, 'Park'), 'kula-nob-park')
        self.assertEqual(novi_id('Kula', 'Spomenik NOB', {'kula-nob', 'kula-nob-park'}, 'Park'), 'kula-nob-2')
        self.assertEqual(novi_id('Kula', 'Spomenik NOB', {'kula-nob'}), 'kula-nob-2')


if __name__ == '__main__': unittest.main()
