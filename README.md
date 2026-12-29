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

SLIKE
- naći slobodne zamene za slike sa tuđim žigom, pa na žig pregledati ostale slike bez slobodne licence ([plan](docs/ZAMENA_SLIKA.md))

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)):
  1. sačekati da 12 prijavljenih testera ostane 14 dana, do oko 6. 1. 2027.
  2. uključiti rad bez interneta (korak „Pred objavljivanje“) i u opis na Play-u dodati „Works offline once loaded“
  3. Dashboard → Apply for production, upitnik o testiranju, pregled
