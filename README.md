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

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)); testeri su upisani, izdanje je na Google-ovom pregledu; posle odobrenja:
  1. isključiti `devMode` i objaviti sajt (PRED OBJAVLJIVANJE iznad)
  2. testerima poslati link za prijavu sa kartice Testers; oni instaliraju aplikaciju i drže je 14 dana
  3. SHA-256 iz Setup → App signing dodati u `assetlinks.json`
  4. Dashboard → Apply for production, upitnik o testiranju, pregled
