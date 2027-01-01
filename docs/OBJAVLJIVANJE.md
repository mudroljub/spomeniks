# Objavljivanje i rad bez interneta

## Postupak

U razvoju je uključen `devMode` u `src/utils/podesavanja.js`, pa aplikacija ne registruje worker i integritet preskače proveru otiska. Pred objavu pokreni `npm run izdanje`. Komanda uključuje offline režim, računa otisak i pokreće proveru integriteta koja obuhvata i otisak. Ako provera padne, komanda vraća prethodnu postavku i otisak. Posle uspešne pripreme proveri rad bez interneta pre objave na GitHub Pages-u.

## Otisak i keš izdanja

Otisak se računa iz sadržaja svih resursa sa spiska u `sw.js` i samog workera, uz isti rezultat za LF i CRLF. Zasebna provera je dostupna preko `npm run otisak:provera`.

Instalacija unapred preuzima komplet resursa u zaseban nepromenljiv keš izdanja. Dok je aplikacija na ekranu, novo izdanje čeka; kada ode u pozadinu (`visibilitychange`), worker prvo sačuva vezu svakog starog klijenta sa njegovim izdanjem, zatim se aktivira i traži ponovno učitavanje svih kartica. Stara kartica, čak i ako odloži ponovno učitavanje, dobija stare resurse; nova navigacija dobija novo izdanje. Stari keš se briše tek kad više nema njegovih klijenata. Ne dodavati bezuslovni `skipWaiting()` ili `clients.claim()`. Prva migracija sa izdanja koja još nemaju ovu poruku zahteva zatvaranje starih kartica jednom.

## Fotografije i pločice mape

Fotografije imaju poseban keš: sačuvana slika se prikazuje odmah. Mrežna provera se ponavlja tek posle roka `rokSlike` ili novog izdanja; vreme provere ostaje sačuvano i kad se worker ugasi. Posle uspešne provere ažurirana slika se koristi pri sledećem učitavanju, dok neuspešna provera zadržava postojeću. Isto važi za male slike. Granice za pločice i slike (`najviseUnosa` u `sw.js`) primenjuju se pri svakom upisu i aktivaciji, nezavisno od broja zahteva pre gašenja workera.

Pločice mape (`src/klase/mapa.js`) izdaleka daje Esri NatGeo atlas, a izbliza [Stadia Maps](https://stadiamaps.com), Stamen Terrain; OSM se ne koristi, jer njegova [pravila](https://operations.osmfoundation.org/policies/tiles/) zabranjuju rad bez signala. Stadia ovlašćuje po domenu (`mudroljub.github.io` je dodat u Stadia nalogu), pa ključ ne ide u kod, a `localhost` radi bez ovlašćenja. Besplatni plan ima 200.000 pločica mesečno, samo za nekomercijalnu upotrebu. Stadia pločice su u posebnom kešu `spomenici-mapa-izbliza`: pločica u dvostrukoj rezoluciji ima do oko 140 KB, pa njihov broj u `najviseUnosa` drži keš ispod 100 MB, koliko [uslovi](https://stadiamaps.com/terms-of-service/) dozvoljavaju mobilnoj aplikaciji za rad bez signala. Pločice ostaju u kešu dok ih novije ne istisnu, iako je rok iz zaglavlja 6 sati; odluka korisnika (2026-10-27).
