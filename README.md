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

## Documentation

- [AGENTS.md](AGENTS.md): pravila za rad i spisak svih uputstava
- [Pojmovnik](docs/POJMOVNIK.md): izrazi i kratki nalozi
- [Alati](docs/ALATI.md) i [objavljivanje](docs/OBJAVLJIVANJE.md)
- [Bodovanje](docs/BODOVANJE.md) i [izvori](docs/IZVORI.md)

## TODO

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)):
  1. sačekati kraj zatvorenog testiranja (broj testera i datum su u stanju)
  2. uključiti rad bez interneta ([objavljivanje](docs/OBJAVLJIVANJE.md)) i u opis na Play-u dodati „Works offline once loaded“
  3. Dashboard → Apply for production, upitnik o testiranju, pregled
