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

LOCIRANJE
- cilj: tačno locirati nelocirane spomenike gde god je moguće, po [pravilima lociranja](.claude/skills/spomenici-zetva/references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke)
- pouke dosadašnjih tura:
  - radi: imenovana ustanova ili mali park, registar sa parcelom, svež OSM sa imenom (naročito objekti sa slikom), zbirni izvor za ceo kraj, poređenje opšteg naziva („Skulptura“, „Reljef“) sa stranom knjige iz koje je unet, jer je često već na mapi
  - ne radi: Google po nazivu (1 od 90) i opšta pretraga redom po spisku (4 od 53), slobodne ulične slike za sela bez objekta na karti; to ne ponavljati bez novog traga
- ture po 10; svaki predmet završava tačkom ili razlogom u `lociranje-otvoreno`. Iz novog izvora prvo proba od 20 stavki; ako tura ne da bar pola tačaka, menjati izvor, ne ponavljati upite
- spomen-ploče samo kad ih isti izvor usput reši

IZVORI
- u folderu `izvori/` ostali su samo sloj Partizanstva i fotografije čitalaca
- traži odluku korisnika: brisanje izvora bez javnog primerka (`izvori/README.md`) i stavljanje ostatka u git (repo je javan, bez celih knjiga)
- Ulice istorije (Pančevo i Kovin): tek uz dozvolu udruženja „Pansej“

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)); izdanje je odobreno za zatvoreno testiranje, dalje:
  1. sačekati da se bar 12 testera prijavi preko poslatog linka i ostane prijavljeno 14 dana
  2. Dashboard → Apply for production, upitnik o testiranju, pregled
- objaviti crveni logo na sajtu i uključiti ga u sledeće Android izdanje. [Beleška o logotipu](docs/ANDROID_APLIKACIJA.md#početni-ekran)

## Utisci testera
