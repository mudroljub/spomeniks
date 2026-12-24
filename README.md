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
- cilj: tačno locirati nelocirane spomenike gde god je moguće. Ture po 10; svaki predmet završava tačkom ili zapisanim razlogom. Redom:
  1. **Važniji sa tragom**: spomen-parkovi, muzeji, spomenici i statue iz `python -B alati/red.py lokacije`, prvo oni sa višom i srednjom šansom
  2. **Biste kod škola**: škola iz adrese → današnji naziv i zgrada u OSM-u → tačka škole. Srbija, BiH, Kosovo, Crna Gora, pa ostali; više bista u istom dvorištu rešava se odjednom
  3. **Biste u parkovima, na trgovima i kod ustanova**: isto, uz uslov da je park mali; u velikom parku tražiti uži položaj
  4. **Ostali sa adresom**: groblja, spomen-kuće, česme i obeležja opisani uz školu, crkvu, dom ili raskrsnicu
  5. **Bez adrese**: prvo naći opis mesta u vodičima „grad-heroj“ (Bihać, Jajce, Rudo, Šekovići, Kozara, Grmeč, Sutjeska, Petrova gora, Kosovo), za Kosovo i u EXPEDITIO (2019) i radu o Kosovu Polju (2022), pa kao gore
- spomen-ploče se ne traže posebno, samo kad ih isti izvor usput reši

IZVORI
- potpuno obraditi sve što je ostalo u folderu `izvori/` ([šta kome fali](data/izvori/evidencija.json)): izvući sve upotrebljivo, nerešivo zapisati sa razlogom, izvor zatvoriti u evidenciji i tek onda obrisati. Redom:
  1. zbirke koje daju tačke: Partisan Memorials Wiki (članci preskočeni kao nesigurni), Partizanstvo (manja obeležja koja nemamo), OSM. Brišu se poslednje, jer služe i za lociranje
  2. sporni slučajevi iz knjiga: Baranja, Hvar, Senj, Rijeka, Dimitrovgrad, Užice, Šibenik, Zagreb, Krapina, Jokić
  3. Popović–Žuma: natpisi za mesta sa više sličnih spomenika
  4. fotografije: Partisan Memorials Wiki za zapise bez slike; blog Spomeniki za autore navedene inicijalom
- traži odluku korisnika: slike sa sajta Partizanstva (preko 500 zahteva), brisanje izvora bez javnog primerka (`izvori/README.md`) i stavljanje preostalih zbirki u git (repo je javan, bez celih knjiga)
- Ulice istorije (Pančevo i Kovin): tek uz dozvolu udruženja „Pansej“

MOBILNA APLIKACIJA
- objaviti android aplikaciju na Play-u ([plan i stanje](docs/ANDROID_APLIKACIJA.md)); izdanje je odobreno za zatvoreno testiranje, dalje:
  1. sačekati da se bar 12 testera prijavi preko poslatog linka i ostane prijavljeno 14 dana
  2. Dashboard → Apply for production, upitnik o testiranju, pregled
- objaviti vraćeni zeleni logo na sajtu i koristiti zeleni logo u Android izdanjima do dalje odluke. [Beleška o logotipu](docs/ANDROID_APLIKACIJA.md#početni-ekran)

## Utisci testera
