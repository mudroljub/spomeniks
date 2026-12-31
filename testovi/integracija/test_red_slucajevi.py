"""Otvoreni slučajevi se grupišu po državi i najbližem većem gradu, a nijedan se ne gubi."""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'alati'))
import red


def zapis(id, drzava, mesto, lat, lng, polje='koordinate'):
    return {'id': id, 'drzava': drzava, 'mesto': mesto, polje: {'lat': lat, 'lng': lng}}


class Grupisanje(unittest.TestCase):
    def setUp(self):
        veliki = lambda drzava, mesto, lat, lng: [zapis(f'{mesto}-{i}', drzava, mesto, lat, lng) for i in range(red.VECI_GRAD)]
        self.zapisi = [*veliki('Serbia', 'Užice', 43.86, 19.84), *veliki('Serbia', 'Niš', 43.32, 21.9), *veliki('Croatia', 'Osijek', 45.55, 18.69),
                       zapis('kosjeric', 'Serbia', 'Kosjerić', 44.0, 19.91), zapis('arilje', 'Serbia', 'Arilje', 43.75, 20.1, 'naselje')]

    def test_blisko_ide_zajedno(self):
        a, b = {'mesta': ['Kosjerić'], 'ids': ['kosjeric']}, {'mesta': ['Arilje'], 'ids': ['arilje']}
        self.assertEqual(red.grupisi_po_mestima([a, b], self.zapisi), [(('Serbia', 'Užice'), [a, b])])

    def test_bez_id_vazi_mesto_a_nepoznato_ide_na_kraj(self):
        nepoznato, poznato = {'mesta': ['Nigde']}, {'mesta': ['Arilje']}
        self.assertEqual(red.grupisi_po_mestima([nepoznato, poznato], self.zapisi),
                         [(('Serbia', 'Užice'), [poznato]), (('', 'mesto nije u bazi'), [nepoznato])])


if __name__ == '__main__':
    unittest.main()
