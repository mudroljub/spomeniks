# Spomeniks

Yugoslav WWII monuments travel app.

Visit: [mudroljub.github.io/spomeniks](https://mudroljub.github.io/spomeniks/)

[![](screen.png)](https://mudroljub.github.io/spomeniks/)

## Development

```
live-server   # osvežava stranicu posle svake izmene
npm start     # bez automatskog osvežavanja, http://localhost:8000
```

## TODO

PRED OBJAVLJIVANJE
- ručno postaviti `devMode` na `false`, pokrenuti `node alati/otisak.mjs` i proveriti rad bez interneta pre objave na GitHub Pages-u

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)); izdanje je odobreno za zatvoreno testiranje, dalje:
  1. sačekati da se bar 12 testera prijavi preko poslatog linka i ostane prijavljeno 14 dana
  2. uključiti rad bez interneta (korak „Pred objavljivanje“) i u opis na Play-u dodati „Works offline once loaded“
  3. Dashboard → Apply for production, upitnik o testiranju, pregled
- objaviti crveni logo na sajtu i uključiti ga u sledeće Android izdanje. [Beleška o logotipu](docs/ANDROID_APLIKACIJA.md#početni-ekran)

SLIKE ZA STATUE I SPOMENIKE BEZ LOKACIJE I SLIKE
- spisak je u aplikaciji: filteri „Bez lokacije i slike“ i vrste Statua i Spomenik; redosled potrage:
  1. strane knjiga koje su već izvor zapisa: Hrženjak, Jokić, Šibenik
  2. dela poznatih autora, prvo statue: Moša Pijade (Bileća) i Boško Buha (Grbavica), pa Pržići, Peć, Subotica, Šmrika, Brusje, Dol, Koritna, Piškorevci, Блаштица
  3. ostali, preko lokalnih vesti i sajtova opština: Ilok, Đakovica, Bijela Gora, Jabuka, Lješnica, Trijepac, i sve što nije nađeno u knjigama; poslednji Donje Bazije, Komić i Srinjine, gde je mreža već pretražena
- posle nalaska slike proveriti vrstu i prebaciti spomenik na mapu; gde slika nije nađena, zabeležiti gde je tražena ([pravila za fotografije](.claude/skills/spomenici-zetva/SKILL.md#fotografije))

## Utisci testera
