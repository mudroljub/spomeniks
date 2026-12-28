# Spomeniks

Yugoslav WWII monuments travel app.

Visit: [mudroljub.github.io/spomeniks](https://mudroljub.github.io/spomeniks/)

[![](screen.png)](https://mudroljub.github.io/spomeniks/)

## Development

```
live-server   # osvežava stranicu posle svake izmene
npm start     # bez automatskog osvežavanja, http://localhost:8000
```

## Dopuna podataka

Alat [prijave.py](alati/prijave.py) upisuje podatke i fotografije iz mejlova preuzetih u Downloads.

1. U Gmailu otvori mejl „Dopuna podataka“, pa tri tačke → „Preuzmi poruku“.
2. Pokreni `npm run prijave`, uporedi staro i novo i potvrdi sa `d`.

Folder Downloads nalazi sam. Ako je mejl sačuvan drugde, dodaj putanju foldera ili fajla, npr. `npm run prijave -- "D:/Mejlovi"`.

## TODO

PRED OBJAVLJIVANJE
- ručno postaviti `devMode` na `false`, pokrenuti `node alati/otisak.mjs` i proveriti rad bez interneta pre objave na GitHub Pages-u

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)); izdanje je odobreno za zatvoreno testiranje, dalje:
  1. sačekati da se bar 12 testera prijavi preko poslatog linka i ostane prijavljeno 14 dana
  2. uključiti rad bez interneta (korak „Pred objavljivanje“) i u opis na Play-u dodati „Works offline once loaded“
  3. Dashboard → Apply for production, upitnik o testiranju, pregled
- objaviti crveni logo na sajtu i uključiti ga u sledeće Android izdanje. [Beleška o logotipu](docs/ANDROID_APLIKACIJA.md#početni-ekran)

SPOMENIČKE CELINE
- razdvojiti zbirne zapise na pojedinačne spomenike ([spisak celina](data/provere/zbirni-zapisi.md))
- detaljno obraditi spomen-parkove, najvažnije prvo ([postupak](.claude/skills/spomenici-zetva/references/spomen-park.md))
