# Kako tražimo slobodne slike

Od gotovih spiskova fotografija ka našim spomenicima, a ne spomenik po spomenik. Prvo čuveni, pa važni, pa ostali spomenici; zamena neslobodne slike važnog spomenika ima prednost nad prvom slikom manje važnog (korisnik, 2026-12-30). Mapillary traži nalog i dodaje svoj logo, pa čeka odluku korisnika.

## Lestvica

Na sledeći stepenik prelazi se tek kad prethodni više ne daje ništa:

1. **Naši podaci i sačuvani spiskovi**, pre svega [popisi Commons-a i Knökijevog albuma](../SKILL.md#popisi-slika-u-projektu). Posle svake ispravljene tačke ili naziva stari spiskovi se ponovo uparuju; to ne košta ništa.
2. **Javna kopija ili izvoz** umesto samog servisa.
3. **Jedna strana ili PDF sa mnogo spomenika.**
4. **Tačna adresa** za koju već znamo da ima sliku.
5. **Jedna sličica** izabranog kandidata sa ograničenog servisa.
6. **Pojedinačna pretraga**, samo za čuvene i važne sa novim tragom. Za ostale skoro nikad ne daje slobodnu sliku.

## Gde šta tražimo

| Država | Najbolji put |
|---|---|
| Srbija | kopija Commons-a; za jug i istok 3D modeli sa Zenoda |
| Hrvatska | radovi sa slobodnom licencom, kopija Commons-a, fotografije na Panoramaxu koje OSM vezuje baš za spomenik (ulični snimci iz okoline ne vrede) |
| BiH i Crna Gora | [popis Knökijevog albuma](../../../../data/izvori/slobodne-slike-knoki.json); na Commons-u ih je malo, pa se tamo ne troše zahtevi. Prve slike daju lokalni sajtovi |
| Slovenija | samo nepregledane galerije Partizanstva, pa se izvor zatvara |
| Makedonija | kopija Commons-a |

Spomenici sa približnom lokacijom, uklonjeni i oni čije postojanje nije potvrđeno ne ulaze u ture dok se to ne razreši.

## Sito pre svake sličice

Kandidat mora da prođe sve provere, bez interneta:

1. Fajl nije već upotrebljen ni pogledan, i nijedan drugi naš zapis mu ne odgovara bolje.
2. Mesto i država se slažu; isto ime sela u drugom kraju se odbacuje.
3. Nije drugi rat: 1912–1918, devedesete, krajputaši i crkve se odbacuju.
4. Udaljenost snimka od naše tačke:

   | Snimak | Gleda se |
   |---|---|
   | do 30 m | kad naziv ima reč o spomeniku, a do 15 m i bez nje |
   | 30–100 m | samo kad naziv nosi ime baš tog predmeta |
   | preko 100 m | ne |
   | bez tačke | kad je naš spomenik jedini u mestu, ili opis ima još jedan prepoznatljiv podatak |

5. Vrsta predmeta odgovara našoj neslobodnoj slici, ako je imamo.
6. Iz serije istog autora uzima se jedan kadar; drugi tek kad je spomenik potvrđen, a kadar slab.

Ishod se upisuje odmah, po nazivu fajla. Ako slika prikazuje drugi predmet, prvo se proverava da li je to neki naš zapis u istom mestu.

## Zaobilazni putevi

| Umesto | Ide se preko |
|---|---|
| Commons pretrage i kategorija | [QLever kopije Commons-a](https://qlever.dev/wikimedia-commons): nazivi po mestu i autoru, tačke, licence i autori |
| Sketchfab-a | istih modela na [Zenodu](https://zenodo.org/communities/3dbigdataspace), sa gotovom slikom i licencom CC BY 4.0 |
| traženja nove slike | [provere licence postojećeg kadra](pravila-za-fotografije.md#licenca-i-datum) |
| otvaranja sajta | pretraživača ograničenog na taj sajt, pa samo strane sa pogotkom |
| mrtve adrese | nove adrese članka, `http` umesto `https`, pa Internet arhive |
| traženja po mestu | popisa svih fotografija autora koji tuda snima |
| više slika | jedne na kojoj se vide svi susedni spomenici, npr. niz bista |

Odbijanje se ne zaobilazi: nema lažnog predstavljanja, posrednika za skrivanje adrese, tuđih naloga ni rešavanja provere „nisam robot“.

## Budžet zahteva

Dnevne granice nema (korisnik, 2026-12-31): traži se polako, kao čovek a ne kao bot, u browseru ili preko API-ja. Različiti servisi mogu uporedo, a ka istom ide jedan zahtev po jedan. Kadar se bira u browseru, na strani cele serije ili kategorije, a skida se samo ono što se upisuje ([postupak](../SKILL.md#pregled-po-planu)).

| Server | Tempo |
|---|---|
| Commons, sličice | jedna po jedna, u neravnomernom razmaku koji pravi alatka |
| Commons, podaci | jedan zahtev za 50 izabranih fajlova, samo ako kopija nema autora ili licencu |
| QLever | po [pravilima kopije](kopija-commonsa.md) |
| Flickr | jedan proces, pauza koju pravi alatka, samo izabrane fotografije |
| Vikipedije, Zenodo, Panoramax, ostali sajtovi | pauza iz [pravila prema serverima](../../spomenici-zetva/SKILL.md#pravila-prema-serverima) |

- Ko je već odbio zahtev, i šta tada, piše u [pravilima prema serverima](../../spomenici-zetva/SKILL.md#pravila-prema-serverima).
- **Slab prinos je kraj:** izvor se zatvara posle deset pogledanih kandidata bez ijedne nove slike, ili posle 40 zahteva bez bar dve.
