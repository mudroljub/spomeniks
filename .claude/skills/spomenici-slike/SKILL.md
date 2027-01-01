---
name: spomenici-slike
description: Traženje, provera i upis slobodnih fotografija u projektu Spomeniks — mapa dokazano korisnih izvora (Wikimedia Commons sa Panoramiom, Flickr, Partizanstvo, wikiji i lokalni sajtovi, stare knjige), alatke alati/slobodne_slike.py i alati/flickr.mjs (skupljanje, uparivanje sa spomenicima bez slike, pregled, upis), pravila o licencama, potpisu i izboru slike, i pauze koje ne izazivaju blokadu. Koristi ga uvek kad treba slika, autor slike, licenca ili GPS sa fotografije, kad se traže slike za biste ili druge spomenike bez fotografije, zamena za neslobodnu sliku ili novi spomenici sa fotografija, ili kad Commons ili Flickr vrati 429 ili „too busy“.
---

# Slobodne slike

Od gotovih popisa ka našim spomenicima, pa tek onda na mrežu. Otvori samo temu potrebnu za zadatak:

| Kad radiš | Čitaj |
| --- | --- |
| izbor i upis slike: šta se uzima, licenca, potpis, identitet, tačka | [pravila za fotografije](references/pravila-za-fotografije.md), obavezno pre prvog upisa |
| redosled traženja, najbolji put po državi, sito pre svake sličice | [kako tražimo](references/kako-trazimo.md) |
| pretragu Commons-a, Flickr-a, knjiga, lokalnih sajtova, po autoru ili zgradi | [izvori slika](references/izvori-slika.md) |
| upite nad kopijom Commons-a i OSM-a, bez zahteva ka njima | [kopija Commons-a](references/kopija-commonsa.md) |

## Popisi slika u projektu

Dva najvažnija izvora slika, Commons i Knöki, popisana su u projektu i nisu iscrpljena (korisnik, 2026-12-31):

- [`slobodne-slike-commons.json`](../../../data/izvori/slobodne-slike-commons.json): Commons kategorije i pretrage, sa opisom, autorom, licencom i često tačkom;
- [`slobodne-slike-knoki.json`](../../../data/izvori/slobodne-slike-knoki.json): ceo Knökijev album sa Flickr-a, bez tačaka, jer ih autor ne upisuje;
- [`slobodne-slike-ostalo.json`](../../../data/izvori/slobodne-slike-ostalo.json): slike drugih autora sa Flickr-a, Partizanstva i Zenoda, iz ranijih pretraga.

Svaka slika nosi oznake `mesto` (kako ga piše naša baza; selo i opština ostaju oba) i `vrsta`, a slika bez tačke dobija `tackaSuseda` kad je isti autor u razmaku od dva minuta snimio nešto što je ima. `python -I alati/popisi_slika.py <komanda>` ih pretražuje bez ijednog zahteva:

- **`mesto <mesto ili id>`**: svi neiskorišćeni snimci iz mesta. **Mesto je dovoljno:** naslov često nema ime spomenika, a mesto je skraćeno ili spojeno (bista Safeta Krupića bila je pod `BosKrupa_DomKulture`), pa pregledaj celu seriju iz tog mesta.
- **`beleske [reč, mesto ili id] [--otvoreno]`**: šta je na snimku već viđeno (deo celine, natpis, stanje) i šta još traži posao; na kraju ispisuje dane Knökijevog albuma koji nisu pregledani. `mesto` prvo ispisuje te beleške.
- **`zabelezi <beleske.txt>`**: **sve što vidiš upiši odmah, vezano za broj snimka i naš spomenik** (korisnik, 2026-12-31), i kad sliku ne uzimaš, da se isto ne gleda dvaput. Oblik reda je uz funkciju `zabelezi`. Spomenik potvrdi poređenjem sa našom slikom, a ne po mestu iz naslova; nesigurno nosi „(?)“ i posao u poslednjem polju.
- **`plan [--izvor flickr|commons] [--broj 100]`**: koju sličicu prvo pogledati. Serija istog naslova iz istog mesta je jedan prizor i traži jednu sličicu; redosled računa važnost spomenika, šansu da je na slici i ono što su prethodni prizori već verovatno rešili. Spomenik koji već ima svoju seriju ustupa mesto ostalima. Blizina po redosledu snimanja i nadimci iz mreže znanja izmereni su na poznatim slikama i ne pomažu.
- **`tacke`**: spomenici bez tačne lokacije i slike sa tačkom koje im odgovaraju.
- **`oznaci`**: posle dopune popisa ili novih mesta u bazi. Mesto koje autor piše pogrešno ili na stranom jeziku dodaj u `DRUGA_IMENA`, kad ga potvrdi slika.

## Pregled po planu

U browseru, kao čovek:

1. Uzmi prvih 25 prizora iz plana, a po naslovu odmah preskoči ono što nije iz obuhvata (druge zemlje, drugi ratovi, crkve). Proveri i da li je server [već odbio zahtev](../spomenici-zetva/SKILL.md#pravila-prema-serverima). Za svaki prizor otvori u browseru celu seriju na jednoj strani, a ne sličicu po sličicu:
   - Flickr: `https://www.flickr.com/search/?user_id=<autor>&text=<deo naslova>&view_all=1`; ceo dan puta ide sa `text=2017_Balkan_Dag09`, i to je najjeftiniji pregled albuma; deo naslova bez dijakritike, jer sa njom nema rezultata (`Grmu`, ne `Grmuša`).
   - Commons: strana kategorije iz polja `izvori` u popisu.
2. **Važan snimak se ne preskače**, ni kad spomenik već ima sliku ni kad ne znaš šta je na njemu: snimak govori o izgledu, stanju, vrsti, mestu i delovima celine. Nepoznat predmet zabeleži sa pitanjem. Okom izaberi kadar na kome je ceo spomenik, oštar i bez ljudi, i eliminiši ostalo. Broj fotografije je u linku, a u popisu je u uglastoj zagradi. Između strana napravi pauzu od desetak sekundi; dva servisa mogu uporedo. Neslobodnu sliku uporedi sa našom lokalnom kopijom, bez novog zahteva.
3. **Ploču čitaj u browseru**, na strani fajla (`https://commons.wikimedia.org/wiki/File:…`), a ne skidanjem većih snimaka skriptom (korisnik, 2026-12-31): strana uz sliku daje i opis, datum, autora, licencu i tačku. Skriptom se skidaju samo slike koje se upisuju, jedna po jedna u privremeni folder, pa se u poslu navodi `preuzeto`: tako odbijanje usred serije ne poništava ono što je stiglo.
4. Iz serije reši sve što se vidi: sliku, zamenu, deo celine, natpis i lokaciju, i za susedne spomenike istog mesta. Prednost imaju reljefi, mozaici, freske, vitraži i skulpture; obična ploča se ne traži posebno. Reljef, ploča ili bista sa svojom upotrebljivom slikom dobija [svoj zapis kao deo celine](../spomenici-zetva/references/spomen-park.md#šta-je-celina). Ista serija može imati i drugi spomenik (stela pored zida u Gornjem Jelovcu), a isto ime mesta može biti u drugoj republici (Turjan u Sloveniji), pa pogledaj šta je autor slikao istog dana.
   - **Mesto potvrđuje natpis, a ne naslov fajla.** Isto ime ima više sela, pa zapis ume da stoji na drugom kraju zemlje; ploča obično navodi kraj, opštinu ili mesto borbe. Isti natpis otkriva i dvojnike: spomenik sa mape i zapis bez lokacije istog mesta.
   - **Nepoznat Knökijev snimak smešta putanja.** Brojevi u danu puta idu redom kojim se vozio, pa ga određuju prepoznati snimci pre i posle njega i naši spomenici duž tog puta.
   - Ista tačka na više različitih slika istog autora je opšta tačka mesta: takav zapis dobija `priblizno`. Deo celine uzima tačku celine, bez `priblizno` (to proverava integracioni test).
5. Ishod upiši odmah, i odbijene parove, pa plan pokreni ponovo: rešeno ispada, a redosled se menja.
6. Stani kad 25 prizora donese manje od pet slika, i na prvo odbijanje.

Popisi su u obliku `skup.json`, pa [koraci 3–7](#alatke-od-skupa-do-upisa) rade direktno nad njima, a nov popis iz privremenog foldera na kraju posla spoji sa njima. Posle novih spomenika i ispravljenih tačaka ili naziva ponovo ih upari. Nove kategorije sa Commons-a skupljaj u isti popis: završene se preskaču.

## Alatke: od skupa do upisa

Commons i Flickr idu preko dve alatke, ne preko novih skripti. Obe pune isti `skup.json` u privremenom folderu, van projekta, i posle prekida nastavljaju istom komandom.

1. **Šta je već obrađeno:** `python -I alati/red.py izvori --trazi Commons` (ili `Flickr`). Spomenike bez slike ispisuje `python -I alati/red.py slike`.
2. **Skupi:** `python -I alati/slobodne_slike.py skupi <skup.json> "Busts in Serbia" --dubina 1` ili `--trazi "intitle:…"`; za Flickr `node alati/flickr.mjs <skup.json> trazi "spomenik NOB"`. Jedan zahtev ka Commons-u daje opis, autora, licencu i GPS za 50 slika, pa strane fajlova ne otvaraj pojedinačno.
3. **Upari:** `slobodne_slike.py upari <skup.json> [--vrsta bista]`. Broj ispred fajla je šansa da slika prikazuje baš taj spomenik: za svaki fajl se nadmeću svi naši zapisi, pa ne nudi sliku koja bolje odgovara drugom. `--slabi` dodaje i slabije parove. Pravilo je u `alati/uparivanje_slika.py`; menjaj ga samo uz merenje na slikama čiji je spomenik potvrđen.
4. **Novi:** `slobodne_slike.py novi <skup.json>` ispisuje slike koje ne liče ni na jedan zapis sa mape, spiska bez lokacije ili arhive. Tu su i biste koje imamo bez slike, jer naziv fajla često ima samo selo i broj, a ime piše na postolju.
5. **Pregled:** `slobodne_slike.py pregled <skup.json> <folder> "File:…"` pravi `pregled.png`. Pogledaj svaku sliku i uvećaj postolje: natpis potvrđuje ličnost i ispravlja naše ime. Uporedi je sa našom sadašnjom slikom i sa slikama ostalih spomenika istog mesta: najčešća greška je drugi spomenik u istom mestu. Alatka broji zahteve po danu (`data/provere/zahtevi.json`), a posle odbijanja ne šalje više ništa tom serveru.
6. **Licenca sa Flickr-a:** `node alati/flickr.mjs <skup.json> foto <autor>/<id>` čita licencu, datum, opis i tačku. Pokreni samo za izabrane; bez toga ih `upisi` odbija.
7. **Upis:** `slobodne_slike.py upisi <skup.json> <posao.json>` upisuje sliku, potpis i link, prebacuje na mapu zapis sa spiska bez lokacije ili arhiviranu česmu i ploču i beleži dokaz u `odluke.json`.
   - Pre vraćanja iz arhive pročitaj zašto je zapis tamo: uklonjen ili tuđ se ne vraća zbog slike.
   - `isecak` se meri na slici koju alatka preuzima, a ne na originalu: na Commons-u je široka 500 px, na Flickr-u 1024 px (uspravna 768 px). Za sitan deo Commons slike preuzmi širinu 1920 px i daj je kao `preuzeto`. Posle upisa montažom pogledaj sve isečke.
   - Postojeću sliku (`zameni`) menja samo slobodna, neslobodnu alatka odbija; pri zameni ispravi `ishod` u odluci, jer alatka upisuje da slike nije bilo.
   - Pogledane slike koje ne valjaju navedi u `odbijeno` (fajl, naš id ili `*`, razlog), pa se više ne nude. Kad ništa u prizoru ne valja, razlog uz „*“ počinje sa „cela serija:“, pa ga plan više ne nudi.
   - Zatim [obrada novih slika](../spomenici-provera/SKILL.md#obrada-novih-slika) i [provera vrste](references/pravila-za-fotografije.md#izbor-i-upis).
8. **Evidencija:** obrađenu kategoriju ili upit upiši u `data/izvori/evidencija.json`, grupa „Commons i fotografije“.

Nov spomenik sa geotagovane slike dodaje `alati/commons_dodaj.py` (naslovi sa prefiksom `File:`).

## Pauze i greške

- **Uvek put sa manje zahteva i manjom potrošnjom** (korisnik, 2026-12-29). Za jednu celinu: strana kategorije i potkategorija otvorena jednom u browseru za izbor, jedan zbirni upit za autora i licencu izabranih slika, pa preuzimanje samo slika koje se upisuju, umanjenih na 960 px, nikad originala. Natpis se prvo čita na strani fajla u browseru. Što je već preuzeto ili popisano, koristi se ponovo. Pre rada prebroj zahteve i, kad dva puta daju isti ishod, uzmi lakši.
- Alatke same prave pauze (konstante `PAUZA…` u `slobodne_slike.py` i `flickr.mjs`). Ne pokreći dve alatke ka istom serveru istovremeno.
- [Pravila prema serverima](../spomenici-zetva/SKILL.md#pravila-prema-serverima) važe i ovde, pre svega prvo odbijanje. Alatke tada staju same, a urađeno je sačuvano; istu komandu ponovi samo na korisnikov nalog.
- Jednokratna skripta poštuje iste pauze kao alatke, a zahtevi se broje zajedno: pretraga, kategorije i slike opterećuju isti server. Broje se i zahtevi drugih agenata sa istog računara. Pre serije proveri koliko zahteva šalješ i suzi spisak, umesto da redom probaš nazive.
- „Too busy“ na pretrazi izgleda kao nula pogodaka: proveri polje `error`, pa pređi na `--naslov` ili kategorije.
- Registar može umesto fotografije poslati jednobojnu sliku; integritet je prijavljuje kao „prazna slika“.
