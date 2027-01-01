---
name: spomenici-zetva
description: Dobavljanje podataka za projekat Spomeniks iz spoljnih izvora — novi spomenici, lokacije, autori, godine i posvete sa Google mapa, Commons-a, OSM-a (Overpass, Nominatim), Vikipedije i Wikidate, registara, knjiga i sajtova. Pravila prema serverima, standard zapisa, obuhvat (samo NOB i Drugi svetski rat), duplikati i stanje. Koristi ga uvek kad korisnik pošalje link ili članak o spomeniku, prosledi mejl čitaoca („Dopuna podataka: …“, „Dodaj spomenik“), traži „dodaj“, „nađi lokaciju“, „dopuni“, „posvećen je…“, traži duplikate ili ispravku podataka, ili kad prolaziš kroz `data/van-mape/bez_lokacije.json` ili neki spisak spomenika.
---

# Žetva podataka

Nazive određuje skil [spomenici-nazivi](../spomenici-nazivi/SKILL.md), slike [spomenici-slike](../spomenici-slike/SKILL.md), a posle svake izmene proveru radi [spomenici-provera](../spomenici-provera/SKILL.md). Otvori samo temu potrebnu za zadatak:

| Kad radiš | Čitaj |
| --- | --- |
| svaki upis: šta ulazi, polja, vrste, stanje, opis | [standard zapisa](references/standard.md) |
| lokaciju: šta je tačno, šta približno, šta prvo tražiti | [lociranje](references/lociranje.md) |
| duplikate, srušene, uklonjene i zatvorene; mapa, spisak bez lokacije ili arhiva | [duplikati i stanje](references/duplikati-i-stanje.md) |
| Google link ili Google mape | [Google mape](references/google-mape.md) |
| autore, godine, posvete i mrežu znanja | [autori i posvete](references/autori-i-posvete.md) |
| knjige, registre, Partizanstvo, Partisan Memorials Wiki, studentske radove | [pretrage izvora](references/pretrage-i-fotografije.md) |
| spomen-park, groblje ili drugu celinu sa delovima | [spomen-park](references/spomen-park.md) |
| ceo grad ili opštinu | [dopuna grada](references/dopuna-grada.md) |
| mejl čitaoca | [prijave čitalaca](references/prijave-citalaca.md) |

## Šta već imamo

Pre mreže, uvek lokalno:

| Pitanje | Komanda |
| --- | --- |
| Imamo li taj spomenik, šta je blizu | `python -I alati/pretraga.py blizu\|mesto\|naziv …` |
| Ko je ličnost, jedinica ili događaj | `python -I alati/znanje.py <ime>` |
| Šta je od izvora ili grada obrađeno | `python -I alati/red.py izvori --trazi <naziv, grad ili „gradovi“>` |
| Otvorena pitanja i šta ne spajati | `python -I alati/red.py slucajevi` i `upozorenja`, uz `--trazi` |
| Šta sledeće raditi | `python -I alati/red.py podaci\|slike\|lokacije` |

Pre dodavanja proveri i blizinu tačke, ne samo naziv i mesto: isti spomenik često ima drugačiji ID, naziv ili oblik mesta. Pravila za izvore su u [IZVORI.md](../../../docs/IZVORI.md).

## Upis

Na istim fajlovima istovremeno radi više agenata, pa se čita i piše samo funkcijama iz `alati/zapis.py`, u celini pod bravom, po [AGENTS.md](../../../AGENTS.md#upis-zajedničkih-podataka). Zamke:

- **`izvor` i `stanjeIzvor`** upiši u sam zapis, a ne pravo u `data/izvori/`: link dodat posle čuvanja ostavlja pogrešnu ocenu. Funkcije za čuvanje ih uklanjaju iz prosleđenih zapisa, pa te vrednosti pročitaj pre upisa.
- **Prebacivanje između spiskova:** prvo sačuvaj odredište, pa polazište. Upis briše izdvojene izvore i provere za ID koji tada nije ni u jednom spisku.
- **Slika:** pre pravljenja `slike/spomenici/<id>.webp` proveri da zapis već nema sliku.
- **Posle upisa** proveri da su tvoji zapisi i dalje tu. Nestanak bez odluke znači da je neko upisao stariju kopiju; vrati ih i javi korisniku.

## Pravila prema serverima

- **Ko je već odbio:** pre rada pogledaj polje `odbijeno` u `data/provere/zahtevi.json`; važi i za browser. Takvom serveru se ne šalje ništa do korisnikovog naloga. Novo odbijanje upiši tamo odmah, sa datumom i povodom.
- **Prvo odbijanje je kraj** (korisnik, 2026-12-29), za svaki server bez izuzetka:
  - na 401, 403, 429, `ratelimited`, `maxlag`, prijavu ili captcha tom serveru se ne šalje više nijedan zahtev: ni ponovo, ni posle pauze, ni drugim upitom, jezikom, alatkom ili agentom. Javi korisniku; nastavlja se samo na njegov nalog;
  - sve jezičke Vikipedije i Vikipodaci su jedan server: odbijanje sa jedne važi za sve;
  - na 5xx ili istek vremena dozvoljen je jedan ponovljen pokušaj, a druga greška zaredom prekida rad.
- **Zahtevi:**
  - šalju se jedan po jedan, sa pauzom od najmanje 3 s; Vikipedija i Vikipodaci traže 10 s, a skripte koje same otvaraju Google mape 8 s. Kad agent u ugrađenom pregledaču gleda jedan po jedan snimak ili mesto na Google mapama, nema posebne pauze: čeka samo da se strana učita (korisnik, 2027-01-01);
  - nose User-Agent `spomeniks/1.0 (https://mudroljub.github.io/spomeniks)`;
  - kad postoji zbirni upit, koristi se on: Wikimedia `titles=` i Commons `prop=coordinates|imageinfo` do 50 naslova; duge liste idu POST-om, jer GET vraća 414.
- **Svaka skripta, i jednokratna, prekida se na prvo odbijanje** (`sys.exit`, uz sačuvano dotadašnje). `except` koji ispiše grešku i pređe na sledeći upit je zabranjen. Pre pokretanja proveri to mesto u kodu i prebroj zahteve.
- **Jednom serveru u svakom trenutku pristupa samo jedan proces.** Agenti kojima je delegirana pretraga koriste samo WebSearch i lokalne fajlove; API-je i preuzimanja radi isključivo glavni agent. Tu zabranu napiši u nalogu svakom agentu, za sve sajtove.
- **Više od oko 500 zahteva** ka istom serveru traži pitanje korisniku.
- **`robots.txt` nije prepreka** (korisnik, 2026-12-28): sajt se čita i kad ga `robots.txt` zatvara za automate, uz iste pauze i pravi User-Agent. Kad server sam odbije zahtev, to se ne zaobilazi drugim User-Agentom, proksijem ni drugim putem.

Posebnosti:

- **spomenikdatabase.org** blokira posle oko 70 brzih zahteva, pa se čita samo pojedinačna stranica, kroz pregledač; PDF fajlovi njegove biblioteke preuzimaju se jedan po jedan, sa pauzom od bar 15 s. Galerija u HTML-u ima samo prve i poslednju sliku; ceo spisak je u JSON-u sa `siteassets.parastorage.com`, čiju adresu daje strana (zameni samo `&amp;`, jer `&reg…` u njoj nije entitet).
- **Overpass:** kad `overpass-api.de` vrati 502 ili 504, rezerva je `overpass.kumi.systems`. Kad oba ne rade, za pojedinačna sela uzmi mali isečak sa zvaničnog API-ja (`api.openstreetmap.org/api/0.6/map?bbox=`, oko 1–2 km, jedan po jedan) i iz njega izdvoji groblja, škole i spomenike; nije za cele oblasti.
- **Nominatim:** dobar je za ulicu, trg ili selo, ali tačka trga nije tačka spomenika. Upit sa ćirilicom ili slovima č, ć, š, ž, đ šalji iz Pythona (`urllib.parse.urlencode`), ne kao argument za `curl` u Git Bash-u: tamo se slova pretvore u upitnike, pa prazan odgovor lažno znači „nije nađeno“.
- **Vikipedija i Wikidata:** Q-id članka daje `prop=pageprops` (`wikibase_item`), nazive i linkove `wbgetentities` sa `props=labels|sitelinks/urls`, po 50; `P31 = Q5` znači da je članak o osobi.

## Šta se radi sa nalazom

- **Upisuje se odmah, bez pitanja** (korisnik, 2026-10-19 i 2026-10-20): nov spomenik, članak, fotografija, ispravka potvrđene greške ili spajanje potvrđenog duplikata. Ne pitaj „da dodam?“ ni „da povežem?“; spisak nalaza nije zamena za ispravku. Pitaj samo kad je identitet ili izvor zaista sporan, ili kad posao prelazi pravila prema serverima i potrošnji. Ako korisnik izričito traži samo analizu, poštuj taj obim.
- **Jedan prolaz, svi podaci** (korisnik, 2026-10-21 i 2027-01-01): kad god se spomenik otvori, na slici, snimku ulice ili stranici izvora, iz tog otvaranja se ažurira sve što se vidi, bez obzira na povod: `vrsta`, `naziv`, `natpis`, `godina`, `autor`, `opis`, `polozaj`, `stanje`, slika, tačka, [Google mesto](references/google-mape.md), posveta i susedna obeležja. „Već imamo“ nije razlog da se preskoči. Sve ide u jedan upis, a u evidenciju ono što se nije moglo pročitati.
- **Čuva se i delimičan podatak** (korisnik, 2026-10-19): slagalica se sklapa iz više izvora. Spomenik koji nemamo upisuje se sa onim što izvor daje, a bez lokacije ide u [spisak koji joj odgovara](references/lociranje.md#grupe-lokacije). Različita vrednost postojećeg podatka ide u `dilema`.
- **Dilema se razrešava pretragom na mreži, ne preskače** (korisnik, 2026-10-20): latinica i ćirilica, Vikipedija, sajt škole ili opštine, lokalne vesti. Ako ostane, upiši nalaz i opiši je u polju `dilema` njegove stavke u `data/provere/odluke.json`. Preskače se samo ono što izvor jasno isključuje (drugi rat, druga ličnost).
- **„Nema podataka“ tek posle pretrage** (korisnik, 2026-10-18; 2026-10-20), i pre odluke da zapis ide sa mape: Vikipedija, vesti, sajt opštine ili muzeja, Google mape, OSM i Commons. Korisniku se javlja šta je traženo i nije nađeno, uz linkove pregledanih izvora.
- **Jedna strana izvora sa više dela:** svako delo proveri posebno i, ako ga nemamo, dodaj kao svoj zapis. Beleška da „nije dodato“ nije kraj posla.
- **Najbitnije prvo** (korisnik, 2026-10-19): dopunjuju se prvo čuveni, pa po vrsti redom iz `vrstePoVaznosti` u `src/utils/vaznost.js`; srušeni i uklonjeni dolaze poslednji. Verovatnoća uspeha određuje redosled samo unutar iste grupe. Kad izvor nema kandidate važnijih vrsta, javi to i predloži izvor za njih.

## Kom izvoru verovati

- **Zvanični registri i stručne evidencije** su prvi izbor, po [pravilu kvaliteta](references/standard.md#zvanični-registri-kao-osnova-kvaliteta).
- **Hronologija izlaganja skulpture u Srbiji** (korisnik, 2026-10-18): [ovaj akademski izvor](https://skulptura-hronologijaizlaganja.rs/category/spomenicka-skulptura/) ima prednost nad drugima za isti spomenik, uključujući autora, godinu i naziv. Razlikuj nastanak dela od postavljanja odlivka i pojedinačno delo od celine.
- **Ljudi sa terena:** komentari sa Twittera (X) imaju prednost nad starijim katalogom ili bazom (korisnik, 2026-10-18). Tvit se čita preko `https://cdn.syndication.twimg.com/tweet-result?id=<id>&token=a`, a fotografija ide uz potpis „Ime (@nalog), X“. Isto važi za [prijave čitalaca](references/prijave-citalaca.md).
- **Izvor koji ima tačke odmah se meri i preuzima zbirno** (korisnik, 2026-10-18): kad da tačnu tačku makar jednom spomeniku, proveri koliko je velik (npr. MediaWiki `meta=siteinfo&siprop=statistics`) i da li se može preuzeti ceo.
- **Vredan izvor prepoznat usput** (popis, galerija, stručna evidencija) proceni i zabeleži odmah, po [ovom postupku](references/pretrage-i-fotografije.md#prepoznavanje-vrednog-izvora); širu obradu nastavi samo u okviru odobrenog posla.
