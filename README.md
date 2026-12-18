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
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)); čeka se 12 testera (npr. objava u Facebook grupama o spomenicima, razmena na r/AndroidClosedTesting), pa:
  1. adrese njihovih Google naloga upisati u Play Console → Closed testing - testeri → Testers → email lista
  2. Review release → Start rollout i sačekati Google-ov pregled
  3. isključiti `devMode` i objaviti sajt (PRED OBJAVLJIVANJE iznad)
  4. testerima poslati link za prijavu sa kartice Testers; oni instaliraju aplikaciju i drže je 14 dana
  5. SHA-256 iz Setup → App signing dodati u `assetlinks.json`
  6. Dashboard → Apply for production, upitnik o testiranju, pregled
