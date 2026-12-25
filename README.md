# Spomeniks

Yugoslav WWII monuments travel app.

Visit: [mudroljub.github.io/spomeniks](https://mudroljub.github.io/spomeniks/)

[![](screen.png)](https://mudroljub.github.io/spomeniks/)

## Development

```
live-server
```

## TODO

PRED OBJAVLJIVANJE
- ručno postaviti `devMode` na `false`, pokrenuti `node alati/otisak.mjs` i proveriti rad bez interneta pre objave na GitHub Pages-u

SAMOSTALAN RAD (kad korisnik kaže „nastavi sam“)

Koraci idu redom; nastavlja se od prvog nedovršenog. Stanje se ne upisuje ovde, nego ga ispisuje `python -X utf8 -I alati/red.py {lokacije,slike,podaci,slucajevi,izvori}`.

Svi koraci su jednom prošli i svaki nerešen zapis ima upisan razlog, pa se ponavljaju samo uz nov izvor ili trag:
1. **Bez tačne lokacije**: važniji spomenici, pa biste i reljefi.
2. **Sporni slučajevi**.
3. **Praznine kod važnijih**: fotografija, autor, godina, opis, tim redom.
4. **Stanje iz 2002. u Hrvatskoj**: noviji dokaz obnove ili rušenja; bez njega ostaje godina podatka.

Pravila:
- rad ide u grupama od 20 do 40 zapisa; posle svake se upisuju podaci, dokazi i razlozi, pa prekid ne gubi ništa
- potvrđeno se upisuje bez pitanja; sporno ide u `data/provere/slucajevi.json` i rad se nastavlja
- ako dve grupe zaredom daju manje od trećine rešenih, upisati ishod i preći na sledeći korak
- na 429, 504 ili captchu preći na korak koji ne koristi taj server; najviše 500 zahteva po serveru u jednom samostalnom radu
- posle svake grupe `alati/integritet.py` i `git diff --check`, uz poređenje pet nasumičnih upisa sa izvorom; greška u uzorku znači proveru cele grupe
- ne raditi bez korisnika: izmene aplikacije, trajno brisanje, objavu, slanje na GitHub i kontakt sa vlasnicima izvora
- izveštaj jednom, na kraju: šta je rešeno, šta nije i šta traži odluku

LOCIRANJE
- cilj: tačno locirati nelocirane spomenike gde god je moguće, po [pravilima lociranja](.claude/skills/spomenici-zetva/references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke)
- pouke dosadašnjih tura:
  - radi: imenovana ustanova ili mali park, registar sa parcelom, svež OSM sa imenom (naročito objekti sa slikom), zbirni izvor za ceo kraj, poređenje opšteg naziva („Skulptura“, „Reljef“) sa stranom knjige iz koje je unet, jer je često već na mapi
  - ne radi: Google po nazivu (1 od 90) i opšta pretraga redom po spisku (4 od 53), slobodne ulične slike za sela bez objekta na karti; to ne ponavljati bez novog traga
- ture po 10; svaki predmet završava tačkom ili razlogom u `lociranje-otvoreno`. Iz novog izvora prvo proba od 20 stavki; ako tura ne da bar pola tačaka, menjati izvor, ne ponavljati upite
- spomen-ploče samo kad ih isti izvor usput reši

IZVORI
- Ulice istorije (Pančevo i Kovin): tek uz dozvolu udruženja „Pansej“

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)); izdanje je odobreno za zatvoreno testiranje, dalje:
  1. sačekati da se bar 12 testera prijavi preko poslatog linka i ostane prijavljeno 14 dana
  2. Dashboard → Apply for production, upitnik o testiranju, pregled
- objaviti crveni logo na sajtu i uključiti ga u sledeće Android izdanje. [Beleška o logotipu](docs/ANDROID_APLIKACIJA.md#početni-ekran)

## Utisci testera
