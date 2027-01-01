---
name: spomenici-zetva
description: Dobavljanje podataka za projekat Spomeniks iz spoljnih izvora — novi spomenici, lokacije, fotografije, autori, godine i posvete sa Google mapa, Commons-a, OSM-a (Overpass, Nominatim), Vikipedije i Wikidate, registara i sajtova. Pravila prema serverima, postupci koji rade, pregled fotografija i obuhvat (samo NOB i Drugi svetski rat). Koristi ga uvek kad korisnik pošalje link ili članak o spomeniku, prosledi mejl čitaoca („Dopuna podataka: …“, „Dodaj spomenik“), traži „dodaj“, „nađi sliku“, „nađi lokaciju“, „dopuni“, „posvećen je…“, traži duplikate ili ispravku podataka, ili kad prolaziš kroz `data/van-mape/bez_lokacije.json` ili neki spisak spomenika.
---

# Žetva podataka

Standard zapisa (polja, nazivi, vrste, obuhvat) je u `references/standard.md`. Nazive određuje skil `spomenici-nazivi`, a posle svake izmene proveru radi skil `spomenici-provera`. Obrađeni izvori i nalazi se zapisuju u beleške projekta, da se posao ne ponavlja.

**Prvo zvanični registri i stručne evidencije:** najviši prioritet imaju i za nove unose i za proveru/ispravku postojećih, prema [pravilu kvaliteta](references/standard.md#zvanični-registri-kao-osnova-kvaliteta). Mali broj novih markera nije razlog da se preskoči korisna provera podataka iz registra.

**Usput prepoznaj vredan izvor:** kada pojedinačni pogodak otkrije lokalni popis, galeriju ili stručnu evidenciju koja može rešiti više naših zapisa, proceni i zabeleži izvor odmah, bez čekanja korisnikovog podsećanja. Primeni [prepoznavanje i procenu izvora](references/pretrage-i-fotografije.md#prepoznavanje-vrednog-izvora); širu obradu nastavi samo u okviru odobrenog posla.

## Rad sa podacima

Na istim fajlovima istovremeno radi više agenata, pa se podaci čitaju i upisuju samo zajedničkim funkcijama iz `alati/zapis.py`, nikad ručnim `json.dump` u fajlove podataka:

- **Spomenici na mapi** su u `data/spomenici-istaknuti.json` (tačno locirani, vidljivi na početnom zumu) i `data/spomenici-ostali.json`; `data/spomeniks.json` više ne postoji. Detalji za prozor, pretragu i filtere su u `data/detalji.json`, engleski nazivi u `data/prevodi-en.json`, engleski opisi u `data/opisi-en.json`, a natpisi u `data/natpisi.json`; zajedničke funkcije ih spajaju i razdvajaju same. Ceo spisak daje `ucitaj_bazu()`, a `sacuvaj_bazu(spisak)` sam stavlja svaki zapis u pravi fajl. U Node-u čita `ucitajBazu()` iz `alati/baza.mjs`.
- **Spisak bez lokacije** (`data/van-mape/bez_lokacije.json`) upisuje `sacuvaj_bez_lokacije(spisak)`. Svaka stavka ima trajan `id`, jedinstven zajedno sa mapom, koji zadržava kad pređe na mapu (`alati/prebaci.py`); veze iz knjiga i izveštaja (`cilj`, `radniId`) pokazuju na taj ID i ne pomeraju se. Obavezno je i `naselje`, tačka naselja za prikaz uz filter „Nepoznata lokacija“; [pravilo](references/standard.md).
- **Arhiva** (`data/van-mape/arhiva.json`) čuva cele zapise koje aplikacija ne prikazuje, sa istim trajnim ID-jem, izvorima i proverama; čita je `ucitaj_arhivu()`, a upisuje `sacuvaj_arhivu(spisak)`. Aplikacija je ne učitava; služi za proveru podataka i da se arhivirano ne unese ponovo, pa je `alati/pretraga.py` pretražuje zajedno sa mapom i spiskom bez lokacije.
- **Izvor** zapisa se ne čuva u zapisu: alati ga upišu u polje `izvor`, a funkcije za upis ga premeste u `data/izvori/izvori.json` (ID → URL). Link upisan pravo u taj fajl posle čuvanja baze ostavlja pogrešnu ocenu, jer se ona tada već izračunala bez njega.
- **Zamke pri upisu:** `sacuvaj_bazu` i ostale funkcije za čuvanje izdvajaju `izvor` i `stanjeIzvor` iz prosleđenih zapisa (menjaju ih), pa te vrednosti pročitaj pre upisa; pre pravljenja slike `slike/spomenici/<id>.webp` proveri da zapis već nema sliku, da se postojeća ne pregazi. Pri prebacivanju između mape, spiska bez lokacije i arhive prvo sačuvaj odredište, pa polazište: upis briše izdvojene izvore i provere za ID koji tada nije ni u jednom spisku.
- **Paralelan rad:** prati projektni `AGENTS.md`. Ceo ciklus čitanje–izmena–upis radi unutar `with zakljucani_podaci():` iz `alati/zapis.py`; za spisak bez lokacije koristi `ucitaj_bez_lokacije()`. Učitaj svežu bazu tek unutar brave, proveri očekivane stare vrednosti i primeni samo pripremljene izmene po ID-ju. Mreža i obrada slika idu pre zaključavanja; stara kopija cele baze se ne upisuje.
- **Posle upisa** proveri da su sopstveni dodati i izmenjeni zapisi i dalje tu, pa pokreni integritet. Nestanak bez odluke znači da je neko upisao stariju kopiju; vrati zapise i javi korisniku.
- **Poređenje sa našim zapisima** (da li već postoji, šta je blizu) radi `alati/pretraga.py`, za oba spiska odjednom, umesto novog skripta. Pre dodavanja proveri i blizinu tačke, ne samo naziv i mesto: isti spomenik često ima drugačiji ID, naziv ili oblik mesta.

Obrađenost izvora ispisuje `python -I alati/red.py izvori`, otvorena pitanja `python -I alati/red.py slucajevi`, a upozorenja šta ne spajati i ne unositi `python -I alati/red.py upozorenja`, sve uz `--trazi <mesto ili naziv>`. Pravila su u [IZVORI.md](../../../docs/IZVORI.md), [lociranju](references/lociranje-i-stanje.md) i [dopuni podataka](references/autori-i-posvete.md). Obrađene i sledeće gradove, redom, ispisuje `python -I alati/red.py izvori --trazi gradovi`. Šta sledeće raditi ispisuje `python -I alati/red.py podaci|slike|lokacije`. Preuzeti izvori (knjige, registri, skenovi) su samo radni materijal u privremenom folderu, van projekta: u podatke odmah prenesi sve što izvor daje, a kao dokaz upiši javni link. Ranije jednokratne skripte su u `~/.claude/projects/<putanja repozitorijuma>/nazivi-alati`; otvori samo temu potrebnu za zadatak. Naziv dokumentacionog Markdown fajla prati naslov; pri promeni naslova preimenuj fajl i ažuriraj veze. Ponovljive postupke čitaj po potrebi:

- [Detaljna obrada spomen-parka](references/spomen-park.md): uvek kad se dodaje ili dopunjuje spomen-park, spomen-područje ili memorijalni kompleks; šta sve dobija svoj zapis, redosled izvora i izbor slika.
- [Dopuna jednog grada](references/dopuna-grada.md): kad korisnik traži da se dopune spomenici celog grada ili opštine (slike, lokacije, stanje, duplikati); redosled rada od popisa do provere.
- [Lociranje, identitet i stanje](references/lociranje-i-stanje.md): pre prebacivanja radnog unosa na mapu ili razrešavanja starih podataka; pri traženju i spajanju duplikata, naročito sa različitim godinama; odeljak o literaturi pri traženju knjiga, monografija i podataka o grobljima.
- [Zbirne pretrage](references/pretrage-i-fotografije.md): pri radu sa Partizanstvo API-jem, hrvatskim registrom, wikijem, knjigama i drugim izvorima.
- [Autori i posvete](references/autori-i-posvete.md): pri dopunjavanju autora i povezivanju sa Wikidatom.

**Pri nastavku lociranja** prvo proveri [pouke iz deset lokacija](references/lociranje-i-stanje.md#pouke-iz-provere-deset-lokacija-9112026): primenu novog kriterijuma na stare ishode, razliku parka i celog kompleksa i izbor odredišta van zgrada. Identitet slike proverava se i po natpisu, ne samo po naslovu Commons fajla; [primer pogrešnog uparivanja](../spomenici-slike/references/pravila-za-fotografije.md#identitet).

**Izbor paketa za lociranje:** spomenici i memorijalne celine imaju prednost nad bistama; važnost se kombinuje sa konkretnim izgledima za nalaženje. Ne biraj novi paket bisti samo radi lakšeg rezultata dok postoje izgledni važniji kandidati; [pravilo prioriteta](references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke).

**Obim ture lociranja** (korisnik, 9.11.2026): broj pregledanih predmeta je u [AGENTS.md](../../../AGENTS.md), a biraju se prema dogovorenom prioritetu. Za svaki upiši potvrđen nalaz ili razlog nerešenog ishoda; završi proveru i izveštaj za celu turu, bez prekidanja nakon nekoliko lakih predmeta. Broj uspešnih lociranja nije unapred zadat.

## Pravila prema serverima

- **Zahtevi:**
  - šalju se jedan po jedan, sa pauzom od najmanje 3 s (Wikidata `wbgetentities` 10 s, skripte koje same otvaraju Google mape 8 s). Kad agent u ugrađenom pregledaču gleda jedan po jedan snimak ili mesto na Google mapama, nema posebne pauze: čeka samo da se strana učita, obično 2–3 s (korisnik, 2027-01-01);
  - nose User-Agent `spomeniks/1.0 (https://mudroljub.github.io/spomeniks)`;
  - kad postoji zbirni upit, koristi se on: Wikimedia `titles=` i Commons `prop=coordinates|imageinfo` do 50 naslova; duge liste idu POST-om, jer GET vraća 414.
- **Prvo odbijanje je kraj** (korisnik, 2026-12-29), za svaki server bez izuzetka:
  - na 401, 403, 429, `ratelimited`, `maxlag`, prijavu ili captcha tom serveru se ne šalje više nijedan zahtev: ni ponovo, ni posle pauze, ni drugim upitom, jezikom, alatkom ili agentom. Javi korisniku; nastavlja se samo na njegov nalog;
  - sve jezičke Vikipedije i Vikipodaci su jedan server: odbijanje sa jedne važi za sve;
  - na 5xx ili istek vremena dozvoljen je jedan ponovljen pokušaj, a druga greška zaredom prekida rad.
- **Svaka skripta, i jednokratna, prekida se na prvo odbijanje** (`sys.exit`, uz sačuvano dotadašnje). `except` koji ispiše grešku i pređe na sledeći upit je zabranjen. Pre pokretanja proveri to mesto u kodu i prebroj zahteve.
- **Jednom serveru u svakom trenutku pristupa samo jedan proces.** Agenti kojima je delegirana pretraga koriste samo WebSearch i lokalne fajlove; API-je i preuzimanja radi isključivo glavni agent. Tu zabranu napiši u nalogu svakom agentu, za sve sajtove, ne samo za Commons.
- **Više od oko 500 zahteva** ka istom serveru traži pitanje korisniku.
- **`robots.txt` nije prepreka** (korisnik, 2026-12-28): sajt se čita i kad ga `robots.txt` zatvara za automate, uz iste pauze i pravi User-Agent. Kad server sam odbije zahtev, važi prvo odbijanje: ne zaobilazi se drugim User-Agentom, proksijem ni drugim putem.
- **spomenikdatabase.org** blokira posle oko 70 brzih zahteva, pa se čita samo pojedinačna stranica, kroz pregledač; PDF fajlovi njegove biblioteke preuzimaju se jedan po jedan, sa pauzom od bar 15 s. Galerija u HTML-u ima samo prve i poslednju sliku; ceo spisak je u JSON-u sa `siteassets.parastorage.com`, čiju adresu daje strana (zameni samo `&amp;`, jer `&reg…` u njoj nije entitet).
- **Overpass:**
  - `overpass-api.de` često vraća 502 ili 504;
  - rezerva je `overpass.kumi.systems`;
  - posle takve greške probaj ponovo samo jednom.
  - kad oba ne rade, za pojedinačna sela uzmi mali isečak sa zvaničnog API-ja (`api.openstreetmap.org/api/0.6/map?bbox=`, oko 1–2 km, jedan po jedan) i iz njega izdvoji groblja, škole i spomenike; nije za cele oblasti.
- **Nominatim:** najviše jedan zahtev u sekundi. Upit sa ćirilicom ili slovima č, ć, š, ž, đ šalji iz Pythona (`urllib.parse.urlencode`), ne kao argument za `curl` u Git Bash-u: tamo se slova pretvore u upitnike, pa prazan odgovor lažno znači „nije nađeno“. Dobar je za ulicu, trg ili selo, ali tačka trga nije tačka spomenika.

## Prijave čitalaca

Radni tok bez AI (korisnik, 2026-12-28): korisnik u Gmailu na mejlu izabere „Preuzmi poruku“ i pokrene `npm run prijave`. [Alat](../../../alati/prijave.py) sam nađe `.eml` u Downloads, prepozna spomenik po linku i posle potvrde upiše fotografiju i polja „Natpis“, „Godina podizanja“ i „Autor spomenika“ iz mejla, bez sečenja slike i prekucavanja. Mejl ima link na spomenik i uvek sva polja, prazna, jer i podatak koji već imamo može biti pogrešan. Popunjeno polje ili nova slika zamenjuju naš podatak, jer čovek na terenu ima bolji uvid (korisnik, 2026-12-28); alat pokaže staro i novo, pita jednom, a staru vrednost čuva u evidenciji odluka. Tekst iz „Ostalo“ samo ispiše. Oznake polja čita iz `src/utils/jezik.js`, pa se menjaju samo tamo. Alat ne upisuje opis, naziv, vrstu, tačku ni spomenike bez lokacije.

Kad korisnik umesto toga nalepi mejl čitaoca ili pošalje `.eml`, to je nalog agentu za upis, bez dodatnog pitanja. Mejl sastavlja `src/utils/prijava.js`:

- **„Dopuna podataka: <naziv>“** („Monument update“) dolazi sa dugmeta u prozoru spomenika, pa zapis već postoji: ID je u linku `spomeniks/#<id>`. Mejl iz starijeg izdanja umesto toga ima Google link sa koordinatama prepisanim iz našeg zapisa: po njima nađi zapis, ali to nije nov podatak o lokaciji; to je tek link koji čitalac sam doda.
- **„Dodaj spomenik“** („Add a monument“) je nov predlog: prvo proveri blizinu i naziv u svim spiskovima, pa obuhvat.

Postupak agenta za dopunu:

1. Pogledaj fotografiju i uvećaj natpis. Imena, godine i tekst uporedi sa porukom; kad se razlikuju, važi ono što se jasno vidi na ploči, a zaklonjeno se dopunjuje iz poruke.
2. Pročitaj postojeći zapis, njegov izvor i susedne spomenike u istom mestu, da fotografija ne ode pogrešnom.
3. Dopuni sve što prijava daje: sliku, `natpis`, `opis` na oba jezika, `polozaj`, konkretniji `naziv` i `nazivEn` umesto opšteg, a tačku samo iz novog linka čitaoca. Proveri i `vrsta` prema slici.
4. Potpis slike je „Ime Prezime, fotografija iz korisničke prijave“, bez mejl adrese pošiljaoca bilo gde u projektu.
5. U `data/provere/odluke.json` dodaj odluku sa starim i novim vrednostima, SHA-256 fotografije i granicama: šta je poznato samo iz prijave, a šta se ne vidi na slici.
6. Obradi sliku i proveri podatke po [skilu provere](../spomenici-provera/SKILL.md#obrada-novih-slika).

## Postupci koji rade

- **Nalaz se odmah upisuje, bez pitanja** (korisnik, 2026-10-19): svrha projekta je dodavanje podataka. Kad provera izvora nađe nove spomenike, nepovezane članke, fotografije ili druge pouzdane dopune, upiši ih odmah i javi šta je urađeno. Ne pitaj „da dodam?“ ni „da povežem?“. Pitaj samo kad je identitet ili izvor zaista sporan, ili kad posao prelazi pravila prema serverima i potrošnji.
- **Potvrđen nalaz vodi do ispravke** (korisnik, 2026-10-20): u okviru odobrene provere podataka ispravi potvrđene greške i spoji potvrđene duplikate; spisak nalaza nije zamena za izvršenu ispravku. Ako korisnik izričito traži samo analizu ili predloge, poštuj taj obim. Otvorene kandidate odvoji od potvrđenih, a korisniku kratko javi šta je stvarno izmenjeno. Dokaze i nesaglasne stare vrednosti dopuni u postojećoj evidenciji odluka; u beleškama ostavi nerešene slučajeve, bez novog opširnog izveštaja za svaki prolaz.
- **Svaki nov podatak se čuva, i kad je delimičan** (korisnik, 2026-10-19): slagalica se vremenom sklapa iz više izvora. Spomenik koji nemamo upisuje se sa onim što izvor daje (naziv, mesto, fotografija, posveta, adresa); bez tačke ide u `data/van-mape/bez_lokacije.json`, a selo u izvoru daje približnu tačku. Nedostatak lokacije, godine ili autora nije razlog da se nalaz odbaci.
- **Dilema se razrešava pretragom na mreži, pa upisuje, ne preskače** (korisnik, 2026-10-20): kad je nalaz sporan (moguć duplikat, nepotvrđena veza sa NOB-om, nejasno mesto), prvo je razreši pretragom na mreži (latinica i ćirilica, Vikipedija, sajt škole ili opštine, lokalne vesti). Ako dilema ostane, upiši nalaz i opiši dilemu u polju `dilema` njegove stavke u `data/provere/odluke.json`. Preskače se samo ono što izvor jasno isključuje (drugi rat, druga ličnost, fotografija koja ne prolazi pregled).
- **Jedan prolaz, svi podaci** (korisnik, 2027-01-01): kad god se spomenik otvori, na slici, snimku ulice ili stranici izvora, iz tog otvaranja se uzima i ažurira sve što se vidi, bez izuzetka i bez obzira na povod: `vrsta`, `naziv`, `natpis`, `godina`, `autor`, `opis`, `polozaj`, `stanje`, slika, tačka i susedna obeležja. Sve ide u jedan upis, a u evidenciju ono što se nije moglo pročitati, da se na istu lokaciju ne vraća zbog jednog podatka.
- **Iz izvora se uzima svaki podatak, i za spomenike koje već imamo** (korisnik, 2026-10-21): fotografija, lokacija, naziv, autor, godina, posveta (članak o ličnosti ili događaju daje Q-id), adresa i stanje. Postojeći zapis dobija ono što mu nedostaje, a različita vrednost se upisuje kao dilema u evidenciji odluka; „već imamo“ nije razlog da se red preskoči. Pri prolazu se popravljaju i greške koje izvor otkrije (duplikati iz ranijeg uvoza, pogrešna putanja slike).

- **Autor se upisuje punim imenom i prezimenom** (korisnik, 2026-10-19): inicijal („M. Ribnikar“) ili samo prezime je nepotpun podatak, a pronalaženje punog imena je prioritet. Kad izvor daje inicijal, prvo traži puno ime (isti autor u bazi, članak, registar), uz potvrdu da je to ista osoba; postupak je u [autorima i posvetama](references/autori-i-posvete.md#autori).
- **Hronologija izlaganja skulpture u Srbiji ima prednost** (korisnik, 2026-10-18): [ovaj akademski izvor](https://skulptura-hronologijaizlaganja.rs/category/spomenicka-skulptura/) ima prednost nad drugim izvorima za podatke o istom spomeniku, uključujući autora, godinu i naziv. Razlikuj godinu nastanka dela od postavljanja odlivka, pojedinačno delo od celine i različite spomenike u istom mestu; prednost izvora ne znači da su to isti objekti. Sačuvaj izvorni `izvor`, a dopunski dokaz i ranije razlike zabeleži u izveštaju.
- **Jedna strana izvora sa više dela:** svako delo proveri u bazi posebno i, ako ga nemamo, dodaj ga kao svoj zapis. Beleška da drugo delo „nije koautorstvo“ ili „nije dodato“ nije kraj posla, jer delo tako ostaje van mape.
- **Pre izveštaja „nema dovoljno podataka“, i pre odluke da zapis ide sa mape, prvo traži na mreži** (korisnik, 2026-10-18; 2026-10-20): članak na Vikipediji, vesti, sajt opštine ili muzeja, Google mape, OSM i Commons. Korisniku se javlja nalaz, ili tek posle te pretrage šta je traženo i nije nađeno, uz linkove pregledanih izvora.
- **Izvor koji ima tačke odmah se meri i preuzima zbirno** (korisnik, 2026-10-18): kad izvor da tačnu tačku makar jednom spomeniku, odmah proveri koliko je velik (npr. MediaWiki `meta=siteinfo&siprop=statistics`) i da li se može preuzeti ceo (API, izvoz, sloj mape). Ne koristi ga samo za mesto zbog kog je nađen. Tako je Partisan Memorials Wiki (xiwl.com, hiljade članaka sa tačkama, uglavnom BiH) ostao neiskorišćen posle žetve za Danilovgrad.
- **Komentari sa Twittera (X) imaju prednost** (korisnik, 2026-10-18): to su zapažanja i fotografije ljudi sa terena. Njihov podatak (mesto, stanje, autor, godina, fotografija) ima prednost nad starijim katalogom ili bazom; tvit se čita preko `https://cdn.syndication.twimg.com/tweet-result?id=<id>&token=a`, a fotografija ide uz potpis „Ime (@nalog), X“.
- **Google mesto sa puno ocena je dokaz tačne lokacije** (korisnik, 2026-12-30): mnogo putnika je tamo zaista stiglo. Ima prednost nad tačkom iz OSM-a, wikija i kataloga, pa se igla stavlja na njega. Kad druga tačka pokazuje drugi deo iste celine, taj deo se navodi u opisu, sa udaljenošću i smerom, a Google se ne proglašava netačnim. Pre upisa samo proveri da je to isti spomenik.
- **Google link od korisnika:**
  - Kad poslati spomenik već imamo, njegovo Google mesto se obavezno upisuje, bez pitanja, i kad je korisnik samo pitao „imamo li ga“ (korisnik, 2026-12-30);
  - `alati/proveri.py` iz linka čita ime, koordinate i id (heksadecimalni CID posle `0x…:0x`) i nalazi najbliže naše spomenike;
  - `alati/upisi_cid.py` i `alati/dodaj_google.py` upisuju podatke.
  - Kratak link `maps.app.goo.gl` se otvara sa `curl -s -o /dev/null -w "%{redirect_url}"`. Proveri da li link vodi na traženi spomenik: zna da pokazuje na drugi.
- **Google mape po oblasti** (korisnik, 2026-12-30): za više spomenika odjednom `node alati/google_mesta.mjs oblasti <broj> --ocena 5`, pa `pregled`; ne otvara se mesto po mesto. Pročitano ostaje u `data/provere/google-mesta.json` i tamo se gleda pre svakog novog otvaranja.
  - Siguran par traži isto ime, ili opšti naziv sa izričitim pomenom NOB-a do 25 m. Ostalo odlučuje fotografija, uporedo sa našom, a natpis se čita uvećan.
  - Naša tačka ostaje, osim kad je približna ili kad mesto sa puno ocena pokazuje drugde.
  - Mesto koje nosi ime parka upisuje se i zapisu parka i njegovom glavnom spomeniku (korisnik, 2027-01-01); ostalim delovima parka ne, da dugme sa svakog ne vodi na istu tačku.
  - Google bez prijave daje samo glavnu fotografiju. Kad zatraži proveru, staje se do naloga korisnika.
  - Snimak ulice gledaj samo u browseru: direktno preuzimanje sa `streetviewpixels-pa.googleapis.com` vraća 403, a to prekida rad sa Google mapama.
  - Čuven spomenik koji spisak ne da traži se jednom, po imenu. Sitni se povezuju samo usput, jer prolaz donosi uglavnom linkove.
- **Google mape bez linka:** samo preko Chrome-a bez prozora (CDP), jer bez pregledača pretraga nema rezultata.
  - `maps?cid=<id>` otvara mesto, a `maps/search/<naziv, mesto>` pretragu;
  - kad pretraga vodi pravo na `/maps/place/`, koordinate su posle `!3d` i `!4d`;
  - fotografija sa Google mapa preuzima se samo uz ime autora i za spomenik bez slike ([pravilo](../spomenici-slike/references/pravila-za-fotografije.md#google-mape));
  - istoimena mesta su česta (Trg mladih u Ćićevcu i u drugom mestu), pa proveri koordinate;
  - NOB spomenik koji pretraga usput vrati, a nemamo ga, dodaje se odmah (korisnik, 2026-10-18), i kad nije onaj koji se traži; ostali pogoci iz pretrage proveravaju se protiv približnih zapisa u istom selu.
- **Commons i Flickr:** traženje i upis slika su u [skilu za slobodne slike](../spomenici-slike/SKILL.md); [kada GPS slike potvrđuje mesto](../spomenici-slike/references/pravila-za-fotografije.md#tačka-sa-fotografije).
- **Wikipedija i Wikidata:**
  - Q-id članka daje `prop=pageprops` (`wikibase_item`);
  - nazive i linkove daje `wbgetentities` sa `props=labels|sitelinks/urls`, po 50 id-ova;
  - `P31 = Q5` znači da je članak o osobi.
- **Dopuna nedostajućih podataka ide po važnosti, najbitnije prvo** (korisnik, 2026-10-19): fotografije, lokacije i ostala polja dopunjuju se prvo čuvenim spomenicima, pa po vrsti redom iz `vrstePoVaznosti` u `src/utils/vaznost.js`; srušeni i uklonjeni dolaze poslednji. Verovatnoća uspeha određuje redosled samo unutar iste grupe. Kad izvor nema kandidate važnijih vrsta, javi to i predloži izvor za njih, umesto da se tiho nastavi sa manje važnim.
- **Prolaz kroz `data/van-mape/bez_lokacije.json`:** obavezno po verovatnoći uspeha, ne redom. Prednost imaju konkretni objekti (muzej, škola, dom), savremene adrese i precizne tačke; uklonjeni i srušeni dolaze poslednji.
- **Opstanak, posebno u Hrvatskoj** (mnogo je srušeno i uklonjeno 1990–2000):
  - razlikuj godinu podizanja, datum opisanog stanja, datum fotografije ili obilaska i godinu izdanja izvora; noviji sajt koji prenosi vodič iz 1978. nije noviji dokaz od Hrženjaka (2002, `data/knjige/hrzenjak-2002.json`);
  - Hrženjakov nalaz o rušenju ili uklanjanju ima prednost nad starijim opisom; promeniti ga može samo konkretan kasniji dokaz obnove ili premeštanja (šta, kada, gde). Izostanak iz Hrženjaka ne znači da spomenik stoji;
  - nedatirana fotografija, aktivan marker na karti i OSM objekat ne potvrđuju da spomenik danas postoji;
  - izvorni `izvor` zapisa se čuva; kasniji dokaz opstanka ne zamenjuje ga.
- **Dovoljno precizna lokacija u parku** (korisnik, 9.11.2026): potvrđen spomenik u konkretnom lociranom malom parku nema oznaku `priblizno`; podnožje ne mora biti posebno izmereno. Veliki park poput Šumarica zahteva uži položaj. Merilo je da putnik lako pronađe objekat, bez proizvoljnog praga površine ili metara; [detalji i GPS fotografa](references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke).
- **Tri grupe lokacije** (korisnik, 2026-12-28), iste kao u filteru:
  - „Tačna lokacija“: potvrđena tačka;
  - „Približna lokacija“ (na mapi, `priblizno`): nema tačke, ali postoji fotografija ili konkretan `polozaj` po kome putnik nalazi spomenik (kod škole, ispred doma, groblje, ulica); `opis` to nije;
  - „Nepoznata lokacija“ (`data/van-mape/bez_lokacije.json`): zna se samo naselje; aplikacija je prikazuje tek kad se uključi u filteru.

  `polozaj` se piše latinicom, prema [jeziku zapisa po državi](../spomenici-nazivi/SKILL.md#jezik-po-državi). Vlastita imena ulica i ustanova ostaju u izvornom obliku. Nekadašnja privatna kuća bez adrese, „u ataru naselja“ i „tačan položaj nije poznat“ nisu položaj.
- **Približna tačka** (korisnik, 2026-10-18; gradovi 2026-10-20): kad znamo samo naselje, spomenik ide u centar naselja iz `alati/naselja_osm.json`, sa `priblizno: true`, ali samo ako ima fotografiju, opis mesta u `polozaj` ili opis po kome ga putnik može prepoznati. Bez toga ide u `data/van-mape/bez_lokacije.json` (korisnik, 2026-12-26: takav marker je putniku bez vrednosti i navodi ga na pogrešan trag), a vraća se kad se nađe mesto. Pre premeštanja pročitaj samu stranu izvora, ne samo indeks knjige: ona često daje uže mesto ili sliku. Važi i za gradove (kao bista Ive Lole Ribara u Mladenovcu); ploče dolaze poslednje. Isto ime sela nije dokaz: selo mora biti u opštini iz izvora (npr. „Dubica“ na spomenicinob.info je Kozarska Dubica, a ne istoimeno selo 75 km dalje), a imena se upoređuju samo unutar iste države. Kad se nađe prava tačka, `priblizno` se briše. Za približne tačke prvo se uparuju zbirni izvori (Partisan Memorials Wiki, OSM), preuzeti jednim prolazom, pa tek onda Google, i to po opštini ili po spomeniku iz grupe najvišeg prioriteta (redosled je u README TODO), nikad pretraga po svakom zapisu. Pravila prikaza su u [proveri aplikacije](../spomenici-provera/SKILL.md#prikaz-i-prijave-korisnika).
- **Lokacija bez Google id-a**, redom:
  1. GPS fotografije na Commons-u, ili iz metapodataka bilo koje fotografije spomenika (preuzeti original: `magick identify -format '%[EXIF:GPSLatitude]'`; MediaWiki fajl: `prop=imageinfo&iiprop=metadata`, bez preuzimanja);
  2. jedan Overpass upit oko sela iz `alati/naselja_osm.json`, i za `historic~"memorial|monument"` i za `tourism=artwork` (biste, statue i skulpture su često samo umetnička dela, sa `subject:wikidata` ličnosti, bez oznake `historic`), npr. `nwr(around:2000,lat,lon)[historic~"memorial|monument"]; nwr(around:2000,lat,lon)[tourism=artwork];`;
  3. uparivanje po imenu;
  4. sajt opštine ili lokalne vesti često imaju godinu, autora i tačno mesto („ispred biblioteke“).

## Fotografije

Izvori, alatke, izbor slike, licence i potpis su u [skilu za slobodne slike](../spomenici-slike/SKILL.md) i njegovim [pravilima za fotografije](../spomenici-slike/references/pravila-za-fotografije.md). Spomenik se ne dodaje bez fotografije ako ona postoji.

## Posvete

- Prvo pitaj [mrežu znanja](references/autori-i-posvete.md#mreža-znanja): `python -I alati/znanje.py <ime>` daje oznaku, datume, članke, veze i naše spomenike bez interneta.
- Spomeniku posvećenom događaju, logoru, bici ili ličnosti upisuje se Q-id u `posveta`, a stavka u `data/posvete.json`:
  - `naziv.sh` je naslov sh članka;
  - `naziv.en` je engleski naziv sa Wikidate, kad se razlikuje;
  - `wiki` i `wikiEn` su linkovi;
  - `ratniDogadjaj: true` dobija samo događaj koji ima svoje vreme i mesto, a ne i logor ili stratište, jer takva posveta nosi [bod](../../../docs/BODOVANJE.md#posveta).
- Bez odgovarajućeg članka u isto polje `posveta` upiši kratak tekst o tome kome je spomenik posvećen, prema potvrđenom opisu ili natpisu. Tekst je običan string, bez HTML-a i bez novog unosa u `posvete.json`; povezane posvete ostaju spisak Q-id oznaka. Ne mešaj opis i Q-id oznake u istom spisku.
- Posle nove stavke pokreni `python -I alati/znanje.py dopuni`, da uđe i u mrežu znanja; bez toga pada integritet.
- Stavka iz `posvete.json` koju više nijedan spomenik ne koristi kao povezanu posvetu briše se iz tog spiska, a u mreži znanja ostaje: `python -I alati/znanje.py dopuni Q…`.
- Opšte posvete („palim borcima“, Drugi svetski rat) se ne upisuju.

## Obuhvat u praksi

- Pre dodavanja proveri rat. Ovo nije bilo NOB:
  - Mojkovačka bitka (1916);
  - Neznani junak na Avali (Prvi svetski rat);
  - železničke nesreće;
  - manastiri, iako su nekad mesto događaja (Prohor Pčinjski; tu važi Memorijalni centar ASNOM-a u Pelincu).
- Spomenik posvećen svim ratovima, sa delom za NOB, ostaje (Trubjela).
- **Prenamenjeni spomenici** (korisnik, 2026-12-26): spomenik NOB pretvoren u spomenik Domovinskog rata, na kome od NOB obeležja nije ostalo ništa, ide u arhivu, jer putnik očekuje spomenik NOB, a zatekne drugi. Ako je NOB deo sačuvan (skulptura, imena poginulih u Drugom svetskom ratu), ostaje na mapi, a promena se navodi u opisu.
- **Srušeni, uklonjeni i deponovani spomenici** (korisnik, 2026-10-18; arhiva 2026-10-20): srušeni i ruševine sa ostacima idu na mapu kad im je poznata tačna tačka, sa `stanje`; srušeni koji nisu čuveni, a imaju samo približnu tačku ili nijednu, idu u arhivu, jer bez tačke ostatke niko ne nađe. Uklonjeni idu na mapu samo kad su `spomen-park`, `muzej` ili `spomenik`, i kad su poznate statue sa tačnom tačkom i izvorom o rušenju (korisnik, 2026-12-26; npr. Stjepan Filipović u Opuzenu), uz opis šta se desilo; ostali uklonjeni (biste, manje poznate statue, obeležja, ploče, groblja) idu u arhivu, jer putnik nema šta da vidi. Spomenik koji je već na mapi, sa tačnom tačkom, ne prelazi u arhivu kad se ispostavi da je uklonjen: dobija `stanje: uklonjen`, jer link i pretraga moraju da ga otvore (korisnik, 2026-12-31), a aplikacija arhivu ne učitava. Izuzetak (korisnik, 2026-12-24): bitna bista ili statua se ne sklanja olako. Ako je skoro ukradena ili uklonjena, a može biti vraćena ili obnovljena, ostaje na mapi sa `stanje: nepoznato` i objašnjenjem u opisu (npr. bista Boška Buhe na Jabuci). Dokaz se čuva u `data/izvori/izvori-stanja.json`, po pravilima za `stanjeIzvor` u standardu. Isto važi za zatvorene muzeje i spomen-sobe: bez tačke idu u arhivu, jer putnik nema šta da nađe.
- Mesto u polju `mesto` uzima se iz samog izvora ili iz OSM-a, a ne iz najbližeg sela u alatu: tako je česma u Rakovici bila upisana kao Pinosava.
