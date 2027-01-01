# Bodovanje spomenika

Poeni i pragovi se menjaju samo u kodu; tabelu poena i razloga odatle upisuje alat, a ispod nje su odluke kojih u kodu nema. Ocenu računa [bodovanje.py](../alati/bodovanje.py) pri svakom čuvanju podataka, a od kog se zuma spomenik vidi određuje [vaznost.js](../src/utils/vaznost.js). Čuven je spomenik čija ocena dostigne `PRAG_CUVENIH`. Posle promene poena ili spiskova `python -I alati/bodovanje.py` ponovo ocenjuje sve i osvežava tabelu. Ručno se dodeljuju samo [urednički bodovi](#urednički-izbor) i bodovi [ruševina](#ruševine).

## Algoritam

<!-- tabela poena: upisuje je alati/bodovanje.py -->

| Grupa | Merilo | Bodovi |
| --- | --- | ---: |
| **Vrsta** | Mala razlika, jer vrsta može biti pogrešno upisana |  |
|  | Spomen-park, spomenik, muzej, statua, spomen-groblje | 2 |
|  | Biste, bista, spomen-kuća, spomen-obeležje, reljef, freska | 1 |
|  | Spomen-česma, groblje, spomen-ploča | 0 |
| **Lakoća posete** | Nosi malo, jer meri naš zapis, a ne značaj spomenika |  |
|  | Tačna lokacija | 1 |
|  | Fotografija | 1 |
|  | Približna lokacija | −1 |
|  | Nepristupačno mesto (umesto ostalih bodova za posetu) | −2 |
| **Poznatost** | Nosi najviše, jer putnici žele spomenike poznate u svetu |  |
|  | Izložba u MoMA ili Kempenaersova serija (ne sabiraju se) | 3 |
|  | Strana na sajtu Spomenik Database (jednom u celini) | 2 |
|  | Vikipedija na stranim jezicima, dodatno: 3 i više | 2 |
|  | Članak na Vikipediji (jednom u celini) | 1 |
|  | Vikipedija na stranim jezicima, dodatno: 1–2 | 1 |
| **Vodiči i knjige** | Jokićeva autokarta iz 1986 (samo najvažnija mesta) | 3 |
|  | Jokićev vodič iz 1986 (ne sabira se sa autokartom) | 2 |
|  | U starim knjigama: 2 i više | 1 |
|  | U starim knjigama: 1 | 0,5 |
| **Posveta** | Ratni događaj | 1 |
| **Ruševina** | Upečatljivi ostaci, vredi doći | 0 |
|  | Spomenik se još prepoznaje (zid, ploče, stub, grobnica) | −1 |
|  | Hrpa kamenja, spomenik se ne prepoznaje | −2 |
|  | Srušen, nemamo snimak ostataka | −2 |
| **Urednički izbor** | Odluka korisnika | 2 ili 1 ili −1 |
| **Nema šta da se obiđe** | Uklonjen, ili zatvoren bez `vrediSpolja` | ukupno 0 |

<!-- kraj tabele poena -->

- **Stare knjige** su „Jugoslavija: spomenici revoluciji“ (1968), „Revolucionarno kiparstvo“ (1977) i „Spomenici revolucije“ (1978). Katalozi vajara i regionalne knjige se ne računaju, jer nabrajaju sva dela jednog autora ili kraja. Novijem spomeniku, kog u njima ne može biti, po potrebi pomaže urednički izbor.

### Posveta

Bod nosi samo posveta događaju iz Drugog svetskog rata koji ima svoje vreme i mesto: Prijepoljska bitka, masakr u Dragincu. Ne nose ga logori, zatvori i stratišta na kojima se ubijalo više puta, uopštene posvete (ustanak, NOB, revolucija, pali borci, Holokaust), ljudi, jedinice ni zasedanja.

Takva posveta ima `ratniDogadjaj: true` u [posvete.json](../data/posvete.json), a spomenik događaju bez članka ide u [dogadjaji-bez-clanka.json](../data/izvori/dogadjaji-bez-clanka.json).

### Ruševine

Boduje se samo ono što je danas na mestu, ne koliko je spomenik bio važan ni koliko je ljudi stradalo. Primeri od najboljih do najslabijih ostataka su skelet na Makljenu, blok sa imenima u Lozovcu i razbijeni blokovi u Čapljini.

Bodovi se upisuju u [rusevine.json](../data/izvori/rusevine.json) posle pregleda današnje fotografije ili opisa sa terena. Kad je ostalo samo golo postolje, spomenik nije ruševina nego `uklonjen`.

### Urednički izbor

Korisnik dodaje bodove kad ostala merila ne vide koliko je spomenik bitan, a oduzima kad ga precenjuju. U [urednicki-izbor.json](../data/izvori/urednicki-izbor.json) idu samo njegove odluke; agent ih ne dodeljuje sam.

### Celine

Celina na mapi preuzima zum i redosled svog najbitnijeg dela, a ocena u podacima ostaje njena. Delovi se ne sabiraju, jer bi mnogo bista i ploča preteklo remek-dela. U prozoru celine delovi se ređaju od najvažnijeg.

## Raspored ikonica

Ocena određuje od kog zuma spomenik sme da se pojavi, a raspored ([vidljivost.js](../src/utils/vidljivost.js)) koliko ih stane. Pragovi su isti za tačne i približne lokacije.

- **Preklapanje:** manje važna ikonica čeka slobodan prostor. Prednost imaju izabrani spomenik i stanice ture, pa korisničke oznake. Koordinate se ne menjaju.
- **Celina** izdaleka predstavlja svoje delove, sa njihovim brojem. Deo dobija svoju ikonicu čim je na ekranu dovoljno daleko od nje ili kad se izabere.
- **Filter:** kad u kadru ostane mesta, prikazuju se i niže ocenjeni pre svog zuma.
- **Na najvećem zumu** vide se sve ikonice, a memorijalne celine su obavezan minimum (korisnik, 2026-12-31). Najvažnija i stanice ture ostaju na svojoj tački, a ostale se razmiču oko njih.
- **Na računaru** je broj ikonica u svakom delu mape ograničen dok se mapa ne približi, da ih ne bude previše i da pri pomeranju ne nestaju. Zato i lokalni spomenici dolaze kasnije nego na telefonu.
- **Na telefonu** se ikonice ne dodiruju ni ivicama, a sitne dobijaju i prostor za dodir. Na početnoj mapi se slažu gušće.
