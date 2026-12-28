---
name: spomenici-zetva
description: Dobavljanje podataka za projekat Spomenici iz spoljnih izvora — novi spomenici, lokacije, fotografije, autori, godine i posvete sa Google mapa, Commons-a, OSM-a (Overpass, Nominatim), Vikipedije i Wikidate, registara i sajtova. Pravila prema serverima, postupci koji rade, pregled fotografija i obuhvat (samo NOB i Drugi svetski rat). Koristi ga uvek kad korisnik pošalje link ili članak o spomeniku, traži „dodaj“, „nađi sliku“, „nađi lokaciju“, „dopuni“, „posvećen je…“, traži duplikate ili ispravku podataka, ili kad prolaziš kroz `data/van-mape/bez_lokacije.json` ili neki spisak spomenika.
---

# Žetva podataka

Standard zapisa (polja, nazivi, vrste, obuhvat) je u `references/standard.md`. Nazive određuje skil `spomenici-nazivi`, a posle svake izmene proveru radi skil `spomenici-provera`. Obrađeni izvori i nalazi se zapisuju u beleške projekta, da se posao ne ponavlja.

**Prvo zvanični registri i stručne evidencije:** najviši prioritet imaju i za nove unose i za proveru/ispravku postojećih, prema [pravilu kvaliteta](references/standard.md#zvanični-registri-kao-osnova-kvaliteta). Mali broj novih markera nije razlog da se preskoči korisna provera podataka iz registra.

**Usput prepoznaj vredan izvor:** kada pojedinačni pogodak otkrije lokalni popis, galeriju ili stručnu evidenciju koja može rešiti više naših zapisa, proceni i zabeleži izvor odmah, bez čekanja korisnikovog podsećanja. Primeni [prepoznavanje i procenu izvora](references/pretrage-i-fotografije.md#prepoznavanje-vrednog-izvora); širu obradu nastavi samo u okviru odobrenog posla.

## Rad sa podacima

Na istim fajlovima istovremeno radi više agenata, pa se podaci čitaju i upisuju samo zajedničkim funkcijama iz `alati/zapis.py`, nikad ručnim `json.dump` u fajlove podataka:

- **Spomenici na mapi** su u `data/spomenici-istaknuti.json` (tačno locirani, vidljivi na početnom zumu 7) i `data/spomenici-ostali.json`; `data/spomeniks.json` više ne postoji. Detalji za prozor, pretragu i filtere su u `data/detalji.json`, a engleski nazivi u `data/prevodi-en.json`; zajedničke funkcije ih spajaju i razdvajaju same. Ceo spisak daje `ucitaj_bazu()`, a `sacuvaj_bazu(spisak)` sam stavlja svaki zapis u pravi fajl. U Node-u čita `ucitajBazu()` iz `alati/baza.mjs`.
- **Spisak bez lokacije** (`data/van-mape/bez_lokacije.json`) upisuje `sacuvaj_bez_lokacije(spisak)`. Svaka stavka ima trajan `id`, jedinstven zajedno sa mapom, koji zadržava kad pređe na mapu (`alati/prebaci.py`); veze iz knjiga i izveštaja (`cilj`, `radniId`) pokazuju na taj ID i ne pomeraju se. Obavezno je i `naselje`, tačka naselja za prikaz uz filter „Bez lokacije i slike“; [pravilo](references/standard.md).
- **Arhiva** (`data/van-mape/arhiva.json`) čuva cele zapise koje aplikacija ne prikazuje, sa istim trajnim ID-jem, izvorima i proverama; čita je `ucitaj_arhivu()`, a upisuje `sacuvaj_arhivu(spisak)`. Aplikacija je ne učitava; služi za proveru podataka i da se arhivirano ne unese ponovo, pa je `alati/pretraga.py` pretražuje zajedno sa mapom i spiskom bez lokacije.
- **Izvor** zapisa se ne čuva u zapisu: alati ga upišu u polje `izvor`, a funkcije za upis ga premeste u `data/izvori/izvori.json` (ID → URL).
- **Zamke pri upisu:** `sacuvaj_bazu` i ostale funkcije za čuvanje izdvajaju `izvor` i `stanjeIzvor` iz prosleđenih zapisa (menjaju ih), pa te vrednosti pročitaj pre upisa; pre pravljenja slike `slike/spomenici/<id>.webp` proveri da zapis već nema sliku, da se postojeća ne pregazi. Pri prebacivanju između mape, spiska bez lokacije i arhive prvo sačuvaj odredište, pa polazište: upis briše izdvojene izvore i provere za ID koji tada nije ni u jednom spisku.
- **Paralelan rad:** prati projektni `AGENTS.md`. Ceo ciklus čitanje–izmena–upis radi unutar `with zakljucani_podaci():` iz `alati/zapis.py`; za spisak bez lokacije koristi `ucitaj_bez_lokacije()`. Učitaj svežu bazu tek unutar brave, proveri očekivane stare vrednosti i primeni samo pripremljene izmene po ID-ju. Mreža i obrada slika idu pre zaključavanja; stara kopija cele baze se ne upisuje.
- **Posle upisa** proveri da su sopstveni dodati i izmenjeni zapisi i dalje tu, pa pokreni integritet. Nestanak bez odluke znači da je neko upisao stariju kopiju; vrati zapise i javi korisniku.
- **Poređenje sa našim zapisima** (da li već postoji, šta je blizu) radi `alati/pretraga.py`, za oba spiska odjednom, umesto novog skripta. Pre dodavanja proveri i blizinu tačke, ne samo naziv i mesto: isti spomenik često ima drugačiji ID, naziv ili oblik mesta.

Obrađenost izvora ispisuje `python -I alati/red.py izvori`, a sporne identitete i otvorena pitanja `python -I alati/red.py slucajevi`, oba uz `--trazi <mesto ili naziv>`. Pravila su u [IZVORI.md](../../../docs/IZVORI.md), [lociranju](references/lociranje-i-stanje.md) i [dopuni podataka](references/autori-i-posvete.md). Obrađene i sledeće gradove, redom, ispisuje `python -I alati/red.py izvori --trazi gradovi`. Šta sledeće raditi ispisuje `python -I alati/red.py podaci|slike|lokacije`. Preuzeti izvori (knjige, registri, skenovi) su samo radni materijal u privremenom folderu, van projekta: u podatke odmah prenesi sve što izvor daje, a kao dokaz upiši javni link. Ranije jednokratne skripte su u `~/.claude/projects/<putanja repozitorijuma>/nazivi-alati`; otvori samo temu potrebnu za zadatak. Naziv dokumentacionog Markdown fajla prati naslov; pri promeni naslova preimenuj fajl i ažuriraj veze. Ponovljive postupke čitaj po potrebi:

- [Dopuna jednog grada](references/dopuna-grada.md): kad korisnik traži da se dopune spomenici celog grada ili opštine (slike, lokacije, stanje, duplikati); redosled rada od popisa do provere.
- [Lociranje, identitet i stanje](references/lociranje-i-stanje.md): pre prebacivanja radnog unosa na mapu ili razrešavanja starih podataka; pri traženju i spajanju duplikata, naročito sa različitim godinama; odeljak o literaturi pri traženju knjiga, monografija i podataka o grobljima.
- [Zbirne pretrage i fotografije](references/pretrage-i-fotografije.md): pri radu sa Partizanstvo API-jem, drugim izvorima, licencama i poreklom koordinata ili datumom snimka.
- [Autori i posvete](references/autori-i-posvete.md): pri dopunjavanju autora i povezivanju sa Wikidatom.

**Pri nastavku lociranja** prvo proveri [pouke iz deset lokacija](references/lociranje-i-stanje.md#pouke-iz-provere-deset-lokacija-9112026): primenu novog kriterijuma na stare ishode, razliku parka i celog kompleksa i izbor odredišta van zgrada. Identitet slike proverava se i po natpisu, ne samo po naslovu Commons fajla; [primer pogrešnog uparivanja](references/pretrage-i-fotografije.md#identitet-fotografije-pre-preuzimanja-tačke).

**Izbor paketa za lociranje:** spomenici i memorijalne celine imaju prednost nad bistama; važnost se kombinuje sa konkretnim izgledima za nalaženje. Ne biraj novi paket bisti samo radi lakšeg rezultata dok postoje izgledni važniji kandidati; [pravilo prioriteta](references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke).

**Obim ture lociranja** (korisnik, 9.11.2026): po 10 pregledanih predmeta prema dogovorenom prioritetu. Za svaki upiši potvrđen nalaz ili razlog nerešenog ishoda; završi proveru i izveštaj za celu turu, bez prekidanja nakon nekoliko lakih predmeta. Broj uspešnih lociranja nije unapred zadat.

## Pravila prema serverima

- **Zahtevi:**
  - šalju se jedan po jedan, sa pauzom od najmanje 3 s (Wikidata `wbgetentities` 10 s, Google mape 8 s);
  - nose User-Agent `spomeniks/1.0 (https://mudroljub.github.io/spomeniks)`;
  - kad postoji zbirni upit, koristi se on: Wikimedia `titles=` i Commons `prop=coordinates|imageinfo` do 50 naslova; duge liste idu POST-om, jer GET vraća 414.
- **Greške:** na 429, 504 ili captcha odmah stani. Nastavi tek posle duže pauze, sporije, ili lakšim upitom (npr. po državama).
- **Više od oko 500 zahteva** ka istom serveru traži pitanje korisniku.
- **Nov sajt:** pre prvog automatskog zahteva pročitaj `robots.txt` u zasebnom koraku. Ako zabranjuje Claude ili putanju koja treba, ne preuzimaj; korisniku predloži da od vlasnika zatraži izvoz ili dozvolu.
- **spomenikdatabase.org** blokira posle oko 70 brzih zahteva, pa se čita samo pojedinačna stranica.
- **Overpass:**
  - `overpass-api.de` često vraća 502 ili 504;
  - rezerva je `overpass.kumi.systems`;
  - posle greške probaj ponovo samo jednom.
  - kad oba ne rade, za pojedinačna sela uzmi mali isečak sa zvaničnog API-ja (`api.openstreetmap.org/api/0.6/map?bbox=`, oko 1–2 km, jedan po jedan) i iz njega izdvoji groblja, škole i spomenike; nije za cele oblasti.
- **Commons pretraga** (geosearch, cirrussearch) zna da vrati „too busy“; zbirni upiti preko `titles` rade.
- **Nominatim:** najviše jedan zahtev u sekundi. Upit sa ćirilicom ili slovima č, ć, š, ž, đ šalji iz Pythona (`urllib.parse.urlencode`), ne kao argument za `curl` u Git Bash-u: tamo se slova pretvore u upitnike, pa prazan odgovor lažno znači „nije nađeno“. Dobar je za ulicu, trg ili selo, ali tačka trga nije tačka spomenika.

## Postupci koji rade

- **Nalaz se odmah upisuje, bez pitanja** (korisnik, 2026-10-19): svrha projekta je dodavanje podataka. Kad provera izvora nađe nove spomenike, nepovezane članke, fotografije ili druge pouzdane dopune, upiši ih odmah i javi šta je urađeno. Ne pitaj „da dodam?“ ni „da povežem?“. Pitaj samo kad je identitet ili izvor zaista sporan, ili kad posao prelazi pravila prema serverima i potrošnji.
- **Potvrđen nalaz vodi do ispravke** (korisnik, 2026-10-20): u okviru odobrene provere podataka ispravi potvrđene greške i spoji potvrđene duplikate; spisak nalaza nije zamena za izvršenu ispravku. Ako korisnik izričito traži samo analizu ili predloge, poštuj taj obim. Otvorene kandidate odvoji od potvrđenih, a korisniku kratko javi šta je stvarno izmenjeno. Dokaze i nesaglasne stare vrednosti dopuni u postojećoj evidenciji odluka; u beleškama ostavi nerešene slučajeve, bez novog opširnog izveštaja za svaki prolaz.
- **Svaki nov podatak se čuva, i kad je delimičan** (korisnik, 2026-10-19): slagalica se vremenom sklapa iz više izvora. Spomenik koji nemamo upisuje se sa onim što izvor daje (naziv, mesto, fotografija, posveta, adresa); bez tačke ide u `data/van-mape/bez_lokacije.json`, a selo u izvoru daje približnu tačku. Nedostatak lokacije, godine ili autora nije razlog da se nalaz odbaci.
- **Dilema se razrešava pretragom na mreži, pa upisuje, ne preskače** (korisnik, 2026-10-20): kad je nalaz sporan (moguć duplikat, nepotvrđena veza sa NOB-om, nejasno mesto), prvo je razreši pretragom na mreži (latinica i ćirilica, Vikipedija, sajt škole ili opštine, lokalne vesti). Ako dilema ostane, upiši nalaz i opiši dilemu u polju `dilema` njegove stavke u `data/provere/odluke.json`. Preskače se samo ono što izvor jasno isključuje (drugi rat, druga ličnost, fotografija koja ne prolazi pregled).
- **Iz izvora se uzima svaki podatak, i za spomenike koje već imamo** (korisnik, 2026-10-21): fotografija, lokacija, naziv, autor, godina, posveta (članak o ličnosti ili događaju daje Q-id), adresa i stanje. Postojeći zapis dobija ono što mu nedostaje, a različita vrednost se upisuje kao dilema u evidenciji odluka; „već imamo“ nije razlog da se red preskoči. Pri prolazu se popravljaju i greške koje izvor otkrije (duplikati iz ranijeg uvoza, pogrešna putanja slike).

- **Autor se upisuje punim imenom i prezimenom** (korisnik, 2026-10-19): inicijal („M. Ribnikar“) ili samo prezime je nepotpun podatak, a pronalaženje punog imena je prioritet. Kad izvor daje inicijal, prvo traži puno ime (isti autor u bazi, članak, registar), uz potvrdu da je to ista osoba; postupak je u [autorima i posvetama](references/autori-i-posvete.md#autori).
- **Hronologija izlaganja skulpture u Srbiji ima prednost** (korisnik, 2026-10-18): [ovaj akademski izvor](https://skulptura-hronologijaizlaganja.rs/category/spomenicka-skulptura/) ima prednost nad drugim izvorima za podatke o istom spomeniku, uključujući autora, godinu i naziv. Razlikuj godinu nastanka dela od postavljanja odlivka, pojedinačno delo od celine i različite spomenike u istom mestu; prednost izvora ne znači da su to isti objekti. Sačuvaj izvorni `izvor`, a dopunski dokaz i ranije razlike zabeleži u izveštaju.
- **Pre izveštaja „nema dovoljno podataka“, i pre odluke da zapis ide sa mape, prvo traži na mreži** (korisnik, 2026-10-18; 2026-10-20): članak na Vikipediji, vesti, sajt opštine ili muzeja, Google mape, OSM i Commons. Korisniku se javlja nalaz, ili tek posle te pretrage šta je traženo i nije nađeno, uz linkove pregledanih izvora.
- **Izvor koji ima tačke odmah se meri i preuzima zbirno** (korisnik, 2026-10-18): kad izvor da tačnu tačku makar jednom spomeniku, odmah proveri koliko je velik (npr. MediaWiki `meta=siteinfo&siprop=statistics`) i da li se može preuzeti ceo (API, izvoz, sloj mape). Ne koristi ga samo za mesto zbog kog je nađen. Tako je Partisan Memorials Wiki (xiwl.com, oko 8.300 članaka sa tačkama, uglavnom BiH) ostao neiskorišćen posle žetve za Danilovgrad.
- **Komentari sa Twittera (X) imaju prednost** (korisnik, 2026-10-18): to su zapažanja i fotografije ljudi sa terena. Njihov podatak (mesto, stanje, autor, godina, fotografija) ima prednost nad starijim katalogom ili bazom; tvit se čita preko `https://cdn.syndication.twimg.com/tweet-result?id=<id>&token=a`, a fotografija ide uz potpis „Ime (@nalog), X“.
- **Google link od korisnika:**
  - `alati/proveri.py` iz linka čita ime, koordinate i id (heksadecimalni CID posle `0x…:0x`) i nalazi najbliže naše spomenike;
  - `alati/upisi_cid.py` i `alati/dodaj_google.py` upisuju podatke.
  - Kratak link `maps.app.goo.gl` se otvara sa `curl -s -o /dev/null -w "%{redirect_url}"`. Proveri da li link vodi na traženi spomenik: zna da pokazuje na drugi.
- **Google mape bez linka:** samo preko Chrome-a bez prozora (CDP), jer bez pregledača pretraga nema rezultata.
  - `maps?cid=<id>` otvara mesto, a `maps/search/<naziv, mesto>` pretragu;
  - kad pretraga vodi pravo na `/maps/place/`, koordinate su posle `!3d` i `!4d`;
  - fotografije se sa Google mapa **ne preuzimaju** (vidi [Fotografije](#fotografije)); mesto služi samo za tačku, naziv i id;
  - istoimena mesta su česta (Trg mladih u Ćićevcu i u drugom mestu), pa proveri koordinate;
  - NOB spomenik koji pretraga usput vrati, a nemamo ga, dodaje se odmah (korisnik, 2026-10-18), i kad nije onaj koji se traži; ostali pogoci iz pretrage proveravaju se protiv približnih zapisa u istom selu.
- **Commons:**
  - **kategorije su prioritet, ne lokacija** (korisnik, 2026-10-20): većina fotografija spomenika nema GPS, nego je u kategoriji spomenika ili kompleksa (npr. Category:Spomen kompleks Bela Crkva), gde su često i biste, muzej i grobnica sa opisima. Polazi od korenskih kategorija NOB spomenika po državi i spuštaj se kroz potkategorije (`list=categorymembers`, `cmtype=subcat`, pa fajlovi zbirno sa `generator=categorymembers`); svaka potkategorija je obično jedan spomenik i uparuje se sa našim zapisima po imenu, mestu i opisu fajlova. Ulazne tačke su „World War II memorials in <država>“, „Monuments to the Yugoslav Partisans in <država>“ i „Busts in <grad>“; kategorije pojedinih heroja uglavnom sadrže portrete i daju malo. Obilazi stranice kategorija redom, kao čovek (korisnik, 2026-10-20), ne nasumičnim pretragama. Postupak koji je radio (20.10): spisak naziva fajlova sa stranica kategorija → uparivanje bez mreže po ličnosti i mestu sa mapom, spiskom bez lokacije i arhivom (prezime u bilo kom mestu, da se ne napravi duplikat) → stranica fajla samo za par ili nov spomenik (opis, autor, licenca, GPS) → pregled u montaži → upis. Najveći prinos su novi spomenici, posebno biste; GPS ima mali deo fajlova, pa je tačka snimka približna, a bez nje centar mesta uz adresu iz opisa. Sličica se dobija bez API-ja: `upload.wikimedia.org/wikipedia/commons/thumb/<md5[0]>/<md5[:2]>/<ime>/500px-<ime>` (dozvoljene su samo standardne širine, npr. 500). Za zapis sa Wikidatom kategoriju daje P373. Geosearch i `prop=coordinates` nalaze samo manji deo i nisu glavni put;
  - GPS fotografije dolaze preko `prop=coordinates`, `coprimary=all` i `imageinfo` (autor, licenca, `iiurlwidth=640`);
  - `alati/commons_dodaj.py` traži naslove sa prefiksom `File:`;
  - GPS fotografije je tačka snimka, ne objekta; kategorija fajla (npr. „AVNOJ Museum, Jajce“) i adresa iz izvora potvrđuju mesto.
- **Wikipedija i Wikidata:**
  - Q-id članka daje `prop=pageprops` (`wikibase_item`);
  - nazive i linkove daje `wbgetentities` sa `props=labels|sitelinks/urls`, po 50 id-ova;
  - `P31 = Q5` znači da je članak o osobi.
- **Dopuna nedostajućih podataka ide po važnosti, najbitnije prvo** (korisnik, 2026-10-19): fotografije, lokacije i ostala polja dopunjuju se prvo istaknutim spomenicima, pa po vrsti redom iz `vrstePoVaznosti` u `src/utils/vaznost.js` (u Pythonu `ZUM_VRSTE` iz `alati/zapis.py`); srušeni i uklonjeni dolaze poslednji. Verovatnoća uspeha određuje redosled samo unutar iste grupe. Kad izvor nema kandidate važnijih vrsta, javi to i predloži izvor za njih, umesto da se tiho nastavi sa manje važnim.
- **Prolaz kroz `data/van-mape/bez_lokacije.json`:** obavezno po verovatnoći uspeha, ne redom. Prednost imaju konkretni objekti (muzej, škola, dom), savremene adrese i precizne tačke; uklonjeni i srušeni dolaze poslednji.
- **Opstanak, posebno u Hrvatskoj** (mnogo je srušeno i uklonjeno 1990–2000):
  - razlikuj godinu podizanja, datum opisanog stanja, datum fotografije ili obilaska i godinu izdanja izvora; noviji sajt koji prenosi vodič iz 1978. nije noviji dokaz od Hrženjaka (2002, `data/knjige/hrzenjak-2002.json`);
  - Hrženjakov nalaz o rušenju ili uklanjanju ima prednost nad starijim opisom; promeniti ga može samo konkretan kasniji dokaz obnove ili premeštanja (šta, kada, gde). Izostanak iz Hrženjaka ne znači da spomenik stoji;
  - nedatirana fotografija, aktivan marker na karti i OSM objekat ne potvrđuju da spomenik danas postoji;
  - izvorni `izvor` zapisa se čuva; kasniji dokaz opstanka ne zamenjuje ga.
- **Dovoljno precizna lokacija u parku** (korisnik, 9.11.2026): potvrđen spomenik u konkretnom lociranom malom parku nema oznaku `priblizno`; podnožje ne mora biti posebno izmereno. Veliki park poput Šumarica zahteva uži položaj. Merilo je da putnik lako pronađe objekat, bez proizvoljnog praga površine ili metara; [detalji i GPS fotografa](references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke).
- **Kada približna tačka ide na mapu** (korisnik, 2026-10-20): dovoljan je jedan od dva uslova:
  - vrsta je bista ili važnija (prag važnosti `bista` iz `src/utils/vaznost.js`), i bez fotografije;
  - postoji dokaz po kome putnik prepoznaje ili nalazi spomenik: fotografija ili konkretna `polozaj` (kod škole, ispred doma, groblje, ulica); `opis` to nije.

  Ostali (spomen-kuće, obeležja, groblja, ploče) bez toga ostaju u `data/van-mape/bez_lokacije.json`.
- **Približna tačka** (korisnik, 2026-10-18; gradovi 2026-10-20): kad znamo samo naselje, spomenik ide u centar naselja iz `alati/naselja_osm.json`, sa `priblizno: true`, ali samo ako ima fotografiju, opis mesta u `polozaj` ili opis po kome ga putnik može prepoznati. Bez toga ide u `data/van-mape/bez_lokacije.json` (korisnik, 2026-12-26: takav marker je putniku bez vrednosti i navodi ga na pogrešan trag), a vraća se kad se nađe mesto. Pre premeštanja pročitaj samu stranu izvora, ne samo indeks knjige: ona često daje uže mesto ili sliku. Važi i za gradove (kao bista Ive Lole Ribara u Mladenovcu); ploče dolaze poslednje. Isto ime sela nije dokaz: selo mora biti u opštini iz izvora (npr. „Dubica“ na spomenicinob.info je Kozarska Dubica, a ne istoimeno selo 75 km dalje), a imena se upoređuju samo unutar iste države. Kad se nađe prava tačka, `priblizno` se briše. Za približne tačke prvo se uparuju zbirni izvori (Partisan Memorials Wiki, OSM), preuzeti jednim prolazom, pa tek onda Google, i to po opštini ili po spomeniku iz grupe najvišeg prioriteta (redosled je u README TODO), nikad pretraga po svakom zapisu. Pravila prikaza su u [proveri aplikacije](../spomenici-provera/SKILL.md#prikaz-i-prijave-korisnika).
- **Lokacija bez Google id-a**, redom:
  1. GPS fotografije na Commons-u, ili iz metapodataka bilo koje fotografije spomenika (preuzeti original: `magick identify -format '%[EXIF:GPSLatitude]'`; MediaWiki fajl: `prop=imageinfo&iiprop=metadata`, bez preuzimanja);
  2. jedan Overpass upit oko sela iz `alati/naselja_osm.json`, i za `historic~"memorial|monument"` i za `tourism=artwork` (biste, statue i skulpture su često samo umetnička dela, sa `subject:wikidata` ličnosti, bez oznake `historic`), npr. `nwr(around:2000,lat,lon)[historic~"memorial|monument"]; nwr(around:2000,lat,lon)[tourism=artwork];`;
  3. uparivanje po imenu;
  4. sajt opštine ili lokalne vesti često imaju godinu, autora i tačno mesto („ispred biblioteke“).

## Fotografije

- **Commons je podrazumevani izvor slika** (korisnik, 2026-12-26), i za glavnu sliku i za `poredjenje`: prvo traži na Commons-u, pa među slobodnim fajlovima na sh, sr, hr i en Vikipediji. Slika sa Spomenik Database ili drugog sajta bez slobodne licence uzima se samo kad slobodne nema. Postojeće se ne menjaju masovno, nego pojedinačno, na zahtev korisnika ili usput kad se nađe slobodna slika istog spomenika iz istog vremena.
- **Google mape nisu dozvoljen izvor fotografija** (korisnik, 2026-10-20; potvrđeno 2026-10-21): fotografije korisnika Google mapa nemaju licencu za ponovnu objavu i više se ne preuzimaju, ni direktno ni preko sajtova koji ih prenose. Postojeće Google fotografije menjaju se slobodnom zamenom kad se ona nađe, a tek onda se stara uklanja; spomenik ne ostavljaj bez slike tokom zamene. **Izuzetak: Beograd i okolina** (korisnik, 2026-12-22): kad nema slobodne slike, uzmi malu (400 px) i sa Google mapa ili lokalnog sajta kao privremenu poštenu upotrebu, sa imenom autora u `slikaPotpis`, linkom u `slikaIzvor` i osnovom u `odluke.json`. Ime autora je obavezno za svaku novu Google sliku („Ime, Google Maps“; korisnik, 2026-12-23); za ranije slike sa potpisom „Google Maps“ autori se ne traže bez novog naloga.
- **Prioritet dopune fotografija** (korisnik, 2026-10-20): prednost imaju umetnička dela i sadržajne memorijalne celine: `spomen-park`, `muzej`, `spomenik`, `statua`, `bista` i prethodno potvrđena sadržajna spomen-groblja sa značajnim spomenicima, skulpturama ili bistama. Obična groblja, jednostavni grobovi, `spomen-obelezje` i `spomen-ploca` ostaju niži prioritet. Postojeća vrsta `spomen-groblje` sama po sebi nije dokaz važnosti: prvo proveri da li zapis predstavlja celu memorijalnu celinu, konkretno umetničko delo ili jednostavan grob, po standardu zapisa. Ne prelazi automatski na niže vrste kada se iscrpe važnije.
- Svaka nova fotografija prolazi pregled u montaži:
  `magick montage -label '%t' <fajlovi> -tile 5x3 -geometry 220x165+3+3 pregled.png`, pa pogledaj sliku.
- **Odbacuje se:**
  - fotografija bez vidljivog spomenika (pejzaž, zgrada, crkva, automobil, životinje);
  - kolaž;
  - fotografija sa čovekom u prvom planu;
  - drugo mesto;
  - natpis koji pokazuje drugi rat, npr. ploča udruženja solunskih dobrovoljaca.
- Grafiti nisu razlog za odbacivanje: nisu ozbiljno oštećenje i lako se čiste (korisnik, 2026-10-21).
- **Posle nalaska slike proveri vrstu** (korisnik, 2026-12-28): uporedi ono što se na slici vidi sa [definicijama vrsta](references/standard.md) i odmah ispravi `vrsta`, u oba smera; naziv iz knjige („Spomenik…“) nije dokaz vrste. Po potrebi uskladi i naziv.
- **Obrada posle upisa:** prati [zajednički redosled iz skila provere](../spomenici-provera/SKILL.md#obrada-novih-slika).
- **Fotografija se uvek kopira kod nas, nikad samo link** (korisnik, 2026-10-17): u `slike/spomenici/<id>.webp`, sa `slikaPotpis` i `slikaOdnos`; original se ne čuva.
- **Fotografija spomenika koji nemamo nikad se ne ignoriše** (korisnik, 2026-10-19): ona je dovoljan povod za nov zapis, makar bez lokacije, sa nazivom i mestom iz opisa fotografije ili kategorije. Izuzetak su spomen-ploče: one su ispod praga značaja. Pojedinačan grob prelazi prag samo kad ima statuu ili spomenik, a ne samo nadgrobnu ploču. Grob sa bistom u groblju koje već imamo na mapi (npr. Novo groblje i Aleja narodnih heroja) ne dobija poseban marker; samostalan grob sa bistom van takvog groblja dobija.
- **Spomenik se nikad ne dodaje bez fotografije ako fotografija postoji** (korisnik, 2026-10-17). Uzima se i kad licenca nije poznata (čitaoci novina, forum, knjiga, sajt): mala rezolucija (400 px) uz navođenje izvora je poštena upotreba. Potpis je „Autor, licenca“, a bez poznate licence „Autor, izvor“ (npr. „Čitalac Vijesti, StoryMap Mapa spomenika NOB“); bez posebnih fajlova sa licencama.
- Prazno nebo i višak se seku pre umanjivanja na 400 px.
- **Sličica 3D modela je zamena dok nema fotografije** (korisnik, 2026-10-19): slike sa potpisom „HeritagePhotogrammetry, CC BY 4.0“ su prikazi modela sa Sketchfab-a, ne fotografije. Prava fotografija spomenika ima prednost i zamenjuje sličicu modela čim se nađe.

## Posvete

- Spomeniku posvećenom događaju, logoru, bici ili ličnosti upisuje se Q-id u `posveta`, a stavka u `data/posvete.json`:
  - `naziv.sh` je naslov sh članka;
  - `naziv.en` je engleski naziv sa Wikidate, kad se razlikuje;
  - `wiki` i `wikiEn` su linkovi.
- Bez odgovarajućeg članka u isto polje `posveta` upiši kratak tekst o tome kome je spomenik posvećen, prema potvrđenom opisu ili natpisu. Tekst je običan string, bez HTML-a i bez novog unosa u `posvete.json`; povezane posvete ostaju spisak Q-id oznaka. Ne mešaj opis i Q-id oznake u istom spisku.
- Stavka iz `posvete.json` koju više nijedan spomenik ne koristi kao povezanu posvetu briše se iz tog spiska.
- Opšte posvete („palim borcima“, Drugi svetski rat) se ne upisuju.

## Obuhvat u praksi

- Pre dodavanja proveri rat. Ovo nije bilo NOB:
  - Mojkovačka bitka (1916);
  - Neznani junak na Avali (Prvi svetski rat);
  - železničke nesreće;
  - manastiri, iako su nekad mesto događaja (Prohor Pčinjski; tu važi Memorijalni centar ASNOM-a u Pelincu).
- Spomenik posvećen svim ratovima, sa delom za NOB, ostaje (Trubjela).
- **Prenamenjeni spomenici** (korisnik, 2026-12-26): spomenik NOB pretvoren u spomenik Domovinskog rata, na kome od NOB obeležja nije ostalo ništa, ide u arhivu, jer putnik očekuje spomenik NOB, a zatekne drugi. Ako je NOB deo sačuvan (skulptura, imena poginulih u Drugom svetskom ratu), ostaje na mapi, a promena se navodi u opisu.
- **Srušeni, uklonjeni i deponovani spomenici** (korisnik, 2026-10-18; arhiva 2026-10-20): srušeni i ruševine sa ostacima idu na mapu kad im je poznata tačna tačka, sa `stanje`; srušeni koji nisu istaknuti, a imaju samo približnu tačku ili nijednu, idu u arhivu, jer bez tačke ostatke niko ne nađe. Uklonjeni idu na mapu samo kad su istaknuti, `spomen-park`, `muzej` ili `spomenik`, i kad su poznate statue sa tačnom tačkom i izvorom o rušenju (korisnik, 2026-12-26; npr. Stjepan Filipović u Opuzenu), uz opis šta se desilo; ostali uklonjeni (biste, manje poznate statue, obeležja, ploče, groblja) idu u arhivu, jer putnik nema šta da vidi. Izuzetak (korisnik, 2026-12-24): bitna bista ili statua se ne sklanja olako. Ako je skoro ukradena ili uklonjena, a može biti vraćena ili obnovljena, ostaje na mapi sa `stanje: nepoznato` i objašnjenjem u opisu (npr. bista Boška Buhe na Jabuci). Dokaz se čuva u `data/izvori/izvori-stanja.json`, po pravilima za `stanjeIzvor` u standardu. Bez tačke ostaju u `data/van-mape/bez_lokacije.json`, takođe sa stanjem i izdvojenim izvorom.
- Mesto u polju `mesto` uzima se iz samog izvora ili iz OSM-a, a ne iz najbližeg sela u alatu: tako je česma u Rakovici bila upisana kao Pinosava.
