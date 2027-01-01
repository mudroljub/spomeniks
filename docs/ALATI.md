# Alati (fascikla `alati/`)

Pokreću se iz korena repozitorijuma: Python sa `python -I alati/<alat>.py`, a Node sa `node alati/<alat>.mjs`.

| Alat | Namena |
|---|---|
| `integritet.py` | Provera spomenika na mapi (oba fajla, i da je svaki zapis u pravom): polja, pismo, slike, mogući duplikati na istom mestu; i spiska bez lokacije: jedinstveni ID-jevi u oba spiska i veze iz knjiga i izveštaja koje se razrešavaju. Pokreće se posle svake izmene podataka. |
| `prebaci.py <ulaz.json>` | Prebacuje stavke iz `data/van-mape/bez_lokacije.json` na mapu po ID-ju (`[{id, lat, lng, priblizno}]`); stavka zadržava ID, pa veze iz knjiga i izveštaja ostaju tačne. |
| `pretraga.py` | Pronalaženje naših zapisa sa mape, iz spiska bez lokacije i iz arhive: po blizini tačke, po mestu i po zajedničkim osnovama reči u nazivu (ćirilica, latinica i OCR tekst se porede posle normalizacije). Modul za skripte uparivanja i komanda: `python -I alati/pretraga.py blizu <lat> <lng> [m]`, `mesto <mesto> [država]`, `naziv <tekst>`. |
| `red.py podaci\|slike\|lokacije` | Redovi za rad: važniji spomenici bez opisa, godine ili autora, bez fotografije, odnosno bez tačne lokacije, po važnosti i tragu, sa beleškama i ključevima ranijih provera. Računaju se iz baze; pravila su u [skilu za dopunu](../.claude/skills/spomenici-zetva/references/autori-i-posvete.md#red-za-dopunu), [IZVORI.md](IZVORI.md#fotografije) i [skilu za lociranje](../.claude/skills/spomenici-zetva/references/lociranje-i-stanje.md#šansa-prema-tragu). |
| `red.py celine [--grupe\|--spisak]` | Spomenici viših vrsta koje treba pregledati zbog podele na delove, bliske grupe koje nisu povezane, odnosno nađene celine koje čekaju podelu. Računa ih `celine.py`, a ishodi pregleda su u `data/provere/sredjivanje.json#slozene-celine`; pravilo je u [obradi spomen-parka](../.claude/skills/spomenici-zetva/references/spomen-park.md#šta-je-celina). |
| `red.py autori` | Autori po broju dela, sa spiskom dela bez fotografije; `--trazi` za jednog autora. Plan potrage je u `red.py izvori --trazi "glavnih autora"`. |
| `red.py slucajevi\|upozorenja\|izvori` | Otvorena pitanja iz `data/provere/slucajevi.json`, grupisana po državi i najbližem većem gradu da se srodna rešavaju zajedno, trajna upozorenja iz `data/provere/upozorenja.json`, odnosno obrađenost izvora iz `data/izvori/evidencija.json`; `--trazi` filtrira po mestu, ID-ju ili reči. Pravila su u [skilu za lociranje](../.claude/skills/spomenici-zetva/references/lociranje-i-stanje.md#sporni-identiteti) i [IZVORI.md](IZVORI.md#održavanje-evidencije). |
| `znanje.py <ime>\|dopuni [Q…]` | Mreža znanja iz `data/izvori/znanje.json`: ljudi, jedinice i događaji sa datumima, vrstama odnosa i našim spomenicima, bez interneta. `dopuni` jednom preuzima ono što nedostaje; pravila su u [autorima i posvetama](../.claude/skills/spomenici-zetva/references/autori-i-posvete.md#mreža-znanja). |
| `zapis.py` | Čitanje i upis podataka, zajednički za sve alate: `ucitaj_bazu` i `sacuvaj_bazu` za spomenike na mapi (raspoređuje ih u `data/spomenici-istaknuti.json` i `data/spomenici-ostali.json`), `sacuvaj_bez_lokacije`, `ucitaj_arhivu` i `sacuvaj_arhivu` za `data/van-mape/arhiva.json` (zapisi koje aplikacija ne prikazuje), redosled polja (`poredaj`); polje `izvor` premeštaju u `data/izvori/izvori.json`. U Node-u isto čita `baza.mjs`. |
| `bodovanje.py` | Ocena spomenika za redosled i zum na mapi (polja `ocena` i `prednost`), koju `zapis.py` računa pri svakom čuvanju. Pokreće se samo posle promene merila ili spiskova (npr. `data/izvori/stari-pregledi.json`), da ponovo oceni sve i upiše tabelu poena (`tabela_bodova.py`) u [BODOVANJE.md](BODOVANJE.md), gde su i pravila. |
| `jezici_clanaka.py [--sve]` | Broj stranih jezika na kojima postoji članak o spomeniku, za ocenu; upisuje ga u `data/izvori/jezici-clanaka.json`. Pokreće se posle dodavanja linkova ka Vikipediji i broji samo nove članke; `--sve` ponovo broji sve. |
| `commons_dodaj.py <spisak.json> <fajlovi.json>` | Dodaje spomenike ili fotografije sa Commons-a: preuzima sliku, pravi webp, potpis i mesto iz najbližeg naselja. |
| `slobodne_slike.py skupi\|upari\|novi\|pregled\|upisi <skup.json> …` | Slobodne slike za spomenike koji ih nemaju: skuplja Commons kategorije i pretrage, uparuje ih sa zapisima (i sa arhiviranim česmama i pločama, koje se uz sliku vraćaju na mapu), ispisuje slike spomenika koje nemamo, pravi montažu i upisuje izabrane sa potpisom, linkom i dokazom. Uparivanje računa `uparivanje_slika.py`; odbijene parove pamti `data/provere/pogledane-slike.json`, a dnevni broj zahteva `data/provere/zahtevi.json`. Postupak je u [skilu za slobodne slike](../.claude/skills/spomenici-slike/SKILL.md). |
| `popisi_slika.py mesto <mesto ili id>\|beleske\|zabelezi\|plan\|tacke\|oznaci` | Pretraga popisa slobodnih slika u projektu (`data/izvori/slobodne-slike-*.json`), bez interneta: snimci iz mesta, redosled pregleda sa najmanje zahteva i moguće tačke spomenika bez tačne lokacije. `oznaci` slikama upisuje mesto i vrstu, a `zabelezi` šta je na njima viđeno i koji je to naš spomenik; `beleske` to pretražuje. |
| `flickr.mjs <skup.json> trazi\|grupa\|foto …` | Dodaje Flickr slike u isti skup, kroz Chrome bez prozora: pretraga slobodnih licenci, grupa ili licenca, datum i tačka izabranih fotografija. |
| `proveri.py <link>` | Iz Google linka čita ime, koordinate i id i nalazi najbliže spomenike u bazi. |
| `upisi_cid.py <id> <link>` | Upisuje Google id i lokaciju postojećem spomeniku. |
| `dodaj_google.py <vrsta> <link> <naziv> …` | Dodaje nove spomenike sa Google linkova. |
| `google_mesta.mjs oblasti <broj> [--ocena 5] [--upit tekst]` | Google mape u jednom prolazu: čita spisak mesta u najvrednijim oblastima, uparuje ih sa našim spomenicima (`google_uparivanje.mjs`) i otvara samo mesta koja rešavaju sliku, približnu lokaciju ili nejasan par. Pročitano čuva u `data/provere/google-mesta.json`, pa se ništa ne otvara dva puta. |
| `google_mesta.mjs mesta <cid> ...` | Otvara samo navedena mesta, ako već nisu pročitana. |
| `google_mesta.mjs pregled <izlaz.json>` | Parovi iz pročitanih mesta, bez interneta. |
| `prijave.py [folder ili fajl.eml]` | Dopune čitalaca iz mejla (`npm run prijave`): čita „Dopuna podataka“ poruke preuzete iz Gmaila (podrazumevano iz Downloads), nalazi spomenik po linku i posle potvrde upisuje fotografiju, natpis, godinu i autora. Postupak je u [skilu žetve](../.claude/skills/spomenici-zetva/SKILL.md#prijave-čitalaca). |
| `neprikazane.py` | Slike koje čuvamo a ne prikazujemo, po spomeniku: `skloni` premešta sliku u njegov folder i upisuje potpis i izvor, a `python -I alati/neprikazane.py <ID>` ih ispisuje. |
| `bez_metapodataka.py`, `male_slike.py`, `slike_odnos.py` | Čišćenje metapodataka, male slike i odnos širine/visine; redosled i komande su u [skilu provere](../.claude/skills/spomenici-provera/SKILL.md#obrada-novih-slika). |
| `ruski.py [prevodi.json \| --proveri]` | Usklađuje ruske prevode sa bazom i ispisuje šta nije prevedeno; imena i mesta transkribuje `transkripcija.py`. Postupak je u [ruski.md](../.claude/skills/spomenici-nazivi/references/ruski.md#dopuna). |
| `naselja_osm.json` | Naselja iz OSM-a, za polje `mesto`. |
| `server.py` | Lokalni server za razvoj bez automatskog osvežavanja (`npm start`). |
| `snimi.mjs <izlaz.png> [js] [ms]` | Snimak aplikacije na ekranu telefona. |
| `merenje.mjs [url]` | Brzina aplikacije na sporom telefonu i sporoj vezi. |
| `pregledac.mjs` | Zajednički kod za upravljanje Chrome-om, za `snimi.mjs`, `merenje.mjs` i e2e testove. Chrome traži na uobičajenim mestima, a drugu putanju prima iz promenljive `CHROME`. |

## Testovi (fascikla `testovi/`)

`node testovi/pokreni.mjs [unit|integracija|e2e|sve] [deo naziva testa]`; bez argumenta pokreće unit i integraciju (par sekundi), a deo naziva bira samo odgovarajuće testove (npr. `e2e pretraga`). Isto preko `npm test`, `npm run test:e2e` i `npm run test:sve` (`package.json` ima samo skripte, bez paketa).

| Grupa | Sadržaj |
|---|---|
| `unit/` | Funkcije iz `src/utils/` bez pregledača: pretraga (`indeks.js`: MiniSearch iz `lib/minisearch/`, uz osnove reči i ijekavicu iz `padezi.js`) i HTML, jezik i padeži, ruta i oznake na uređaju, raspored oznaka, izbor spomenika koji se vide na datom zumu (`vidljivost.js`), ikonice, prijava, članci, ture i važnost; odluke `sw.js` o kešu, sa lažnim kešom i mrežom. `okruzenje.mjs` daje `localStorage` i `navigator`. |
| `integracija/` | Stvarni podaci sa kodom (linkovi članaka, ture iz `data/ture.json`, slike markera, nazivi država i stanja); pokrivenost ruskih prevoda; `test_prijave.py` (dopuna čitaoca od `.eml` fajla do upisa), `test_zapis.py` (zaključavanje između procesa, atomaran upis) i `test_integritet.py` (izlazni status `integritet.py` na izolovanim podacima). |
| `e2e/` | Glavni tokovi aplikacije u Chrome-u bez prozora, na ekranu telefona; sam pokreće server. |

Pri paralelnom radu obuhvati čitanje i upis blokom `with zakljucani_podaci():` iz `zapis.py`; pravila i primer su u [AGENTS.md](../AGENTS.md). Samo zaključavanje završnog upisa ne sprečava prepisivanje novijih podataka starom kopijom.

## Objavljivanje aplikacije i offline keš

U razvoju je uključen `devMode` u `src/utils/podesavanja.js`, pa aplikacija ne registruje worker i integritet preskače proveru otiska. Pred objavu pokreni `npm run izdanje`. Komanda uključuje offline režim, računa otisak i pokreće proveru integriteta koja obuhvata i otisak. Ako provera padne, komanda vraća prethodnu postavku i otisak. Posle uspešne pripreme proveri rad bez interneta pre objave na GitHub Pages-u.

Otisak se računa iz sadržaja svih resursa sa spiska u `sw.js` i samog workera, uz isti rezultat za LF i CRLF. Zasebna provera je dostupna preko `npm run otisak:provera`.

Instalacija unapred preuzima komplet resursa u zaseban nepromenljiv keš izdanja. Dok je aplikacija na ekranu, novo izdanje čeka; kada ode u pozadinu (`visibilitychange`), worker prvo sačuva vezu svakog starog klijenta sa njegovim izdanjem, zatim se aktivira i traži ponovno učitavanje svih kartica. Stara kartica, čak i ako odloži ponovno učitavanje, dobija stare resurse; nova navigacija dobija novo izdanje. Stari keš se briše tek kad više nema njegovih klijenata. Ne dodavati bezuslovni `skipWaiting()` ili `clients.claim()`. Prva migracija sa izdanja koja još nemaju ovu poruku zahteva zatvaranje starih kartica jednom.

Fotografije imaju poseban keš: sačuvana slika se prikazuje odmah. Mrežna provera se ponavlja tek posle roka `rokSlike` ili novog izdanja; vreme provere ostaje sačuvano i kad se worker ugasi. Posle uspešne provere ažurirana slika se koristi pri sledećem učitavanju, dok neuspešna provera zadržava postojeću. Isto važi za male slike. Granice za pločice i slike (`najviseUnosa` u `sw.js`) primenjuju se pri svakom upisu i aktivaciji, nezavisno od broja zahteva pre gašenja workera.

Pločice mape (`src/klase/mapa.js`) izdaleka daje Esri NatGeo atlas, a izbliza [Stadia Maps](https://stadiamaps.com), Stamen Terrain; OSM se ne koristi, jer njegova [pravila](https://operations.osmfoundation.org/policies/tiles/) zabranjuju rad bez signala. Stadia ovlašćuje po domenu (`mudroljub.github.io` je dodat u Stadia nalogu), pa ključ ne ide u kod, a `localhost` radi bez ovlašćenja. Besplatni plan ima 200.000 pločica mesečno, samo za nekomercijalnu upotrebu. Stadia pločice su u posebnom kešu `spomenici-mapa-izbliza`: pločica u dvostrukoj rezoluciji ima do oko 140 KB, pa njihov broj u `najviseUnosa` drži keš ispod 100 MB, koliko [uslovi](https://stadiamaps.com/terms-of-service/) dozvoljavaju mobilnoj aplikaciji za rad bez signala. Pločice ostaju u kešu dok ih novije ne istisnu, iako je rok iz zaglavlja 6 sati; odluka korisnika (2026-10-27).
