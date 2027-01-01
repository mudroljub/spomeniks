# Alati (fascikla `alati/`)

Pokreću se iz korena repozitorijuma: Python sa `python -I alati/<alat>.py`, a Node sa `node alati/<alat>.mjs`.

## Podaci

| Alat | Namena |
|---|---|
| `zapis.py` | Čitanje i upis podataka, zajednički za sve alate: `ucitaj_bazu` i `sacuvaj_bazu` za spomenike na mapi (raspoređuje ih u `data/spomenici-istaknuti.json` i `data/spomenici-ostali.json`), `sacuvaj_bez_lokacije`, `ucitaj_arhivu` i `sacuvaj_arhivu` za `data/van-mape/arhiva.json` (zapisi koje aplikacija ne prikazuje), redosled polja (`poredaj`); polje `izvor` premeštaju u `data/izvori/izvori.json`. U Node-u isto čita `baza.mjs`. |
| `pretraga.py` | Pronalaženje naših zapisa sa mape, iz spiska bez lokacije i iz arhive: po blizini tačke, po mestu i po zajedničkim osnovama reči u nazivu (ćirilica, latinica i OCR tekst se porede posle normalizacije). Modul za skripte uparivanja i komanda: `python -I alati/pretraga.py blizu <lat> <lng> [m]`, `mesto <mesto> [država]`, `naziv <tekst>`. |
| `integritet.py` | Provera spomenika na mapi (oba fajla, i da je svaki zapis u pravom): polja, pismo, slike, mogući duplikati na istom mestu; i spiska bez lokacije: jedinstveni ID-jevi u oba spiska i veze iz knjiga i izveštaja koje se razrešavaju. Pokreće se posle svake izmene podataka. |
| `prebaci.py <ulaz.json>` | Prebacuje stavke iz `data/van-mape/bez_lokacije.json` na mapu po ID-ju (`[{id, lat, lng, priblizno}]`); stavka zadržava ID, pa veze iz knjiga i izveštaja ostaju tačne. |
| `promeni_id.py <stari>=<novi> ...` ili `<fajl.txt>` sa po jednim parom u redu | Menja pogrešan ID, a time i link spomenika, u svim podacima, proverama i nazivima slika, pa ponovo ocenjuje. Ništa ne upisuje ako je nov ID zauzet ili je stari i naziv vrste ili ture. Pomene u kodu i dokumentima samo ispiše. |
| `id_spomenika.py` | Modul: `novi_id` pravi ID novog zapisa iz mesta i naziva, po [standardu](../.claude/skills/spomenici-zetva/references/standard.md#zapis-i-id). |
| `bodovanje.py` | Ocena spomenika za redosled i zum na mapi (polja `ocena` i `prednost`), koju `zapis.py` računa pri svakom čuvanju. Pokreće se samo posle promene merila ili spiskova (npr. `data/izvori/stari-pregledi.json`), da ponovo oceni sve i upiše tabelu poena (`tabela_bodova.py`) u [BODOVANJE.md](BODOVANJE.md), gde su i pravila. |
| `jezici_clanaka.py [--sve]` | Broj stranih jezika na kojima postoji članak o spomeniku, za ocenu; upisuje ga u `data/izvori/jezici-clanaka.json`. Pokreće se posle dodavanja linkova ka Vikipediji i broji samo nove članke; `--sve` ponovo broji sve. |
| `ruski.py [prevodi.json \| --proveri]` | Usklađuje ruske prevode sa bazom i ispisuje šta nije prevedeno; imena i mesta transkribuje `transkripcija.py`. Postupak je u [ruski.md](../.claude/skills/spomenici-nazivi/references/ruski.md#dopuna). |
| `naselja_osm.json` | Naselja iz OSM-a, za polje `mesto`. |

## Redovi za rad i znanje

| Alat | Namena |
|---|---|
| `red.py podaci\|slike\|lokacije` | Redovi za rad: važniji spomenici bez opisa, godine ili autora, bez fotografije, odnosno bez tačne lokacije, po važnosti i tragu, sa beleškama i ključevima ranijih provera. Računaju se iz baze; pravila su u [skilu za dopunu](../.claude/skills/spomenici-zetva/references/autori-i-posvete.md#red-za-dopunu), [IZVORI.md](IZVORI.md#fotografije) i [skilu za lociranje](../.claude/skills/spomenici-zetva/references/lociranje.md#prioritet). |
| `red.py celine [--grupe\|--spisak]` | Spomenici viših vrsta koje treba pregledati zbog podele na delove, bliske grupe koje nisu povezane, odnosno nađene celine koje čekaju podelu. Računa ih `celine.py`, a ishodi pregleda su u `data/provere/sredjivanje.json#slozene-celine`; pravilo je u [obradi spomen-parka](../.claude/skills/spomenici-zetva/references/spomen-park.md#šta-je-celina). |
| `red.py autori` | Autori po broju dela, sa spiskom dela bez fotografije; `--trazi` za jednog autora. Plan potrage je u `red.py izvori --trazi "glavnih autora"`. |
| `red.py slucajevi\|upozorenja\|izvori` | Otvorena pitanja iz `data/provere/slucajevi.json`, grupisana po državi i najbližem većem gradu da se srodna rešavaju zajedno, trajna upozorenja iz `data/provere/upozorenja.json`, odnosno obrađenost izvora iz `data/izvori/evidencija.json`; `--trazi` filtrira po mestu, ID-ju ili reči. Pravila su u [skilu za lociranje](../.claude/skills/spomenici-zetva/references/duplikati-i-stanje.md#sporni-identiteti) i [IZVORI.md](IZVORI.md#održavanje-evidencije). |
| `znanje.py <ime>\|dopuni [Q…]` | Mreža znanja iz `data/izvori/znanje.json`: ljudi, jedinice i događaji sa datumima, vrstama odnosa i našim spomenicima, bez interneta. `dopuni` jednom preuzima ono što nedostaje; pravila su u [autorima i posvetama](../.claude/skills/spomenici-zetva/references/autori-i-posvete.md#mreža-znanja). |

## Slike

| Alat | Namena |
|---|---|
| `slobodne_slike.py skupi\|upari\|novi\|pregled\|upisi <skup.json> …` | Slobodne slike za spomenike koji ih nemaju: skuplja Commons kategorije i pretrage, uparuje ih sa zapisima (i sa arhiviranim česmama i pločama, koje se uz sliku vraćaju na mapu), ispisuje slike spomenika koje nemamo, pravi montažu i upisuje izabrane sa potpisom, linkom i dokazom. Uparivanje računa `uparivanje_slika.py`; odbijene parove pamti `data/provere/pogledane-slike.json`, a dnevni broj zahteva `data/provere/zahtevi.json`. Postupak je u [skilu za slobodne slike](../.claude/skills/spomenici-slike/SKILL.md). |
| `popisi_slika.py mesto <mesto ili id>\|beleske\|zabelezi\|plan\|tacke\|oznaci` | Pretraga popisa slobodnih slika u projektu (`data/izvori/slobodne-slike-*.json`), bez interneta: snimci iz mesta, redosled pregleda sa najmanje zahteva i moguće tačke spomenika bez tačne lokacije. `oznaci` slikama upisuje mesto i vrstu, a `zabelezi` šta je na njima viđeno i koji je to naš spomenik; `beleske` to pretražuje. |
| `flickr.mjs <skup.json> trazi\|grupa\|foto …` | Dodaje Flickr slike u isti skup, kroz Chrome bez prozora: pretraga slobodnih licenci, grupa ili licenca, datum i tačka izabranih fotografija. |
| `commons_dodaj.py <spisak.json> <fajlovi.json>` | Dodaje spomenike ili fotografije sa Commons-a: preuzima sliku, pravi webp, potpis i mesto iz najbližeg naselja. |
| `neprikazane.py` | Slike koje čuvamo a ne prikazujemo, po spomeniku: `skloni` premešta sliku u njegov folder i upisuje potpis i izvor, a `python -I alati/neprikazane.py <ID>` ih ispisuje. |
| `bez_metapodataka.py`, `male_slike.py`, `slike_odnos.py` | Čišćenje metapodataka, male slike i odnos širine/visine; redosled i komande su u [skilu provere](../.claude/skills/spomenici-provera/SKILL.md#obrada-novih-slika). |

## Google mape i prijave čitalaca

| Alat | Namena |
|---|---|
| `proveri.py <link>` | Iz Google linka čita ime, koordinate i id i nalazi najbliže spomenike u bazi. |
| `upisi_cid.py <id> <link>` | Upisuje Google id i lokaciju postojećem spomeniku. |
| `dodaj_google.py <vrsta> <link> <naziv> …` | Dodaje nove spomenike sa Google linkova. |
| `google_mesta.mjs oblasti <broj> [--ocena 5] [--upit tekst]` | Google mape u jednom prolazu: čita spisak mesta u najvrednijim oblastima, uparuje ih sa našim spomenicima (`google_uparivanje.mjs`) i otvara samo mesta koja rešavaju sliku, približnu lokaciju ili nejasan par. Pročitano čuva u `data/provere/google-mesta.json`, pa se ništa ne otvara dva puta. |
| `google_mesta.mjs mesta <cid> ...` | Otvara samo navedena mesta, ako već nisu pročitana. |
| `google_mesta.mjs pregled <izlaz.json>` | Parovi iz pročitanih mesta, bez interneta. |
| `prijave.py [folder ili fajl.eml]` | Dopune čitalaca iz mejla (`npm run prijave`): čita „Dopuna podataka“ poruke preuzete iz Gmaila (podrazumevano iz Downloads), nalazi spomenik po linku i posle potvrde upisuje fotografiju, natpis, godinu i autora. Postupak je u [skilu žetve](../.claude/skills/spomenici-zetva/references/prijave-citalaca.md). |

## Aplikacija

| Alat | Namena |
|---|---|
| `server.py` | Lokalni server za razvoj bez automatskog osvežavanja (`npm start`). |
| `snimi.mjs <izlaz.png> [js] [ms]` | Snimak aplikacije na ekranu telefona. |
| `merenje.mjs [url]` | Brzina aplikacije na sporom telefonu i sporoj vezi. |
| `pregledac.mjs` | Zajednički kod za upravljanje Chrome-om, za `snimi.mjs`, `merenje.mjs` i e2e testove. Chrome traži na uobičajenim mestima, a drugu putanju prima iz promenljive `CHROME`. |
| `izdanje.mjs`, `otisak.mjs` | Priprema izdanja za objavu i otisak resursa; kada se pokreću, piše u [objavljivanju](OBJAVLJIVANJE.md). |

## Testovi (fascikla `testovi/`)

`node testovi/pokreni.mjs [unit|integracija|e2e|sve] [deo naziva testa]`; bez argumenta pokreće unit i integraciju (par sekundi), a deo naziva bira samo odgovarajuće testove (npr. `e2e pretraga`). Isto preko `npm test`, `npm run test:e2e` i `npm run test:sve` (`package.json` ima samo skripte, bez paketa).

| Grupa | Sadržaj |
|---|---|
| `unit/` | Funkcije iz `src/utils/` bez pregledača: pretraga (`indeks.js`: MiniSearch iz `lib/minisearch/`, uz osnove reči i ijekavicu iz `padezi.js`) i HTML, jezik i padeži, ruta i oznake na uređaju, raspored oznaka, izbor spomenika koji se vide na datom zumu (`vidljivost.js`), ikonice, prijava, članci, ture i važnost; odluke `sw.js` o kešu, sa lažnim kešom i mrežom. `okruzenje.mjs` daje `localStorage` i `navigator`. |
| `integracija/` | Stvarni podaci sa kodom (linkovi članaka, ture iz `data/ture.json`, slike markera, nazivi država i stanja); pokrivenost ruskih prevoda; `test_prijave.py` (dopuna čitaoca od `.eml` fajla do upisa), `test_zapis.py` (zaključavanje između procesa, atomaran upis) i `test_integritet.py` (izlazni status `integritet.py` na izolovanim podacima). |
| `e2e/` | Glavni tokovi aplikacije u Chrome-u bez prozora, na ekranu telefona; sam pokreće server. |
