import os, sys, unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'alati'))
import ruski
from transkripcija import ime, mesto


class Transkripcija(unittest.TestCase):
    def test_imena(self):
        for izvor, prevod in {
            'Josip Broz Tito': 'Иосип Броз Тито', 'Đorđe Vajfert': 'Джордже Вайферт', 'Ljubo Čupić': 'Любо Чупич',
            'Njegoš Jovanović': 'Негош Йованович', 'Ilija Bijelić': 'Илия Биелич', 'Edvard Kardelj': 'Эдвард Кардель',
            'Mihajlo Apostolski': 'Михайло Апостольский', 'Ѓорче Петров': 'Гьорче Петров', 'Rade i Savo Jokić': 'Раде и Саво Йокич',
            'V. Perić „Valter“': 'В. Перич «Вальтер»',
        }.items(): self.assertEqual(ime(izvor), prevod)

    def test_mesta(self):
        for izvor, prevod in {
            'Beograd (Banovo Brdo)': 'Белград (Баново-Брдо)', 'Bjelovar': 'Бьеловар', 'Ajdovščina': 'Айдовщина', 'Скопје': 'Скопье',
            'Zasavica II': 'Засавица II', 'Petrovac na Mlavi': 'Петровац-на-Млави', 'Dobrla vas': 'Добрла-Вас', 'Кичево': 'Кичево',
        }.items(): self.assertEqual(mesto(izvor), prevod)


class Uskladjivanje(unittest.TestCase):
    A, B, C = ('n.json', 'a'), ('n.json', 'b'), ('n.json', 'c')

    def test_isti_tekst_i_transkripcija(self):
        popis = {self.A: ('Spomenik', None), self.B: ('Spomenik', None), self.C: ('Ivo', 'Иво')}
        prevodi, nedostaju = ruski.uskladi(popis, {self.A: 'Памятник', ('n.json', 'obrisan'): 'x'}, {}, {})
        self.assertEqual(prevodi, {self.A: 'Памятник', self.B: 'Памятник', self.C: 'Иво'})
        self.assertEqual(nedostaju, {})

    def test_novi_prevod_zamenjuje_stari_a_ostalo_se_prijavljuje(self):
        popis = {self.A: ('Spomenik', None), self.B: ('Ploča', None)}
        prevodi, nedostaju = ruski.uskladi(popis, {self.A: 'pogrešno'}, {'Spomenik': 'Памятник'}, {})
        self.assertEqual((prevodi, nedostaju), ({self.A: 'Памятник'}, {'Ploča': ''}))


if __name__ == '__main__': unittest.main()
