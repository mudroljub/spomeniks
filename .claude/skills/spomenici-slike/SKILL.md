---
name: spomenici-slike
description: Traženje, provera i upis slobodnih fotografija u projektu Spomeniks — mapa dokazano korisnih izvora (Wikimedia Commons sa Panoramiom, Flickr, Partizanstvo, wikiji i lokalni sajtovi, stare knjige), alatke alati/slobodne_slike.py i alati/flickr.mjs (skupljanje, uparivanje sa spomenicima bez slike, pregled, upis), pravila o licencama, potpisu i izboru slike, i pauze koje ne izazivaju blokadu. Koristi ga uvek kad treba slika, autor slike, licenca ili GPS sa fotografije, kad se traže slike za biste ili druge spomenike bez fotografije, zamena za neslobodnu sliku ili novi spomenici sa fotografija, ili kad Commons ili Flickr vrati 429 ili „too busy“.
---

# Slobodne slike

Pre prvog upisa pročitaj [pravila za fotografije](references/pravila-za-fotografije.md): izbor slike, potpis, Google mape, identitet i datum snimka.

## Postupak

Pre traženja pročitaj [kako tražimo](references/kako-trazimo.md): redosled od besplatnog ka skupom, izvori po državi, sito pre svake sličice i tempo zahteva.

**Prvo naši popisi, pa mreža.** Dva najvažnija izvora slika, Commons i Knöki, popisana su u projektu i nisu iscrpljena (korisnik, 2026-12-31):

- [`slobodne-slike-commons.json`](../../../data/izvori/slobodne-slike-commons.json): Commons kategorije i pretrage, sa opisom, autorom, licencom i često tačkom;
- [`slobodne-slike-knoki.json`](../../../data/izvori/slobodne-slike-knoki.json): ceo Knökijev album sa Flickr-a, bez tačaka, jer ih autor ne upisuje;
- [`slobodne-slike-ostalo.json`](../../../data/izvori/slobodne-slike-ostalo.json): slike drugih autora sa Flickr-a, Partizanstva i Zenoda, iz ranijih pretraga.

Svaka slika nosi oznake `mesto` (kako ga piše naša baza; selo i opština ostaju oba) i `vrsta`, a slika bez tačke dobija `tackaSuseda` kad je isti autor u razmaku od dva minuta snimio nešto što je ima. Pretraga po njima ne šalje nijedan zahtev:

- `python -I alati/popisi_slika.py mesto <mesto ili id>`: svi neiskorišćeni snimci iz mesta. **Mesto je dovoljno:** naslov često nema ime spomenika, a mesto je skraćeno ili spojeno (bista Safeta Krupića bila je pod `BosKrupa_DomKulture`), pa pregledaj celu seriju iz tog mesta.
- `python -I alati/popisi_slika.py beleske [reč, mesto ili id] [--otvoreno]`: šta je na snimku već viđeno (deo celine, natpis, stanje) i šta još traži posao; na kraju ispisuje dane Knökijevog albuma koji nisu pregledani. `mesto` prvo ispisuje te beleške.
- `python -I alati/popisi_slika.py zabelezi <beleske.txt>`: **sve što vidiš upiši odmah, vezano za broj snimka i naš spomenik** (korisnik, 2026-12-31), i kad sliku ne uzimaš, da se isto ne gleda dvaput. Oblik reda je uz funkciju `zabelezi`. Spomenik potvrdi poređenjem sa našom slikom, a ne po mestu iz naslova; nesigurno nosi „(?)“ i posao u poslednjem polju.
- `python -I alati/popisi_slika.py plan [--izvor flickr|commons] [--broj 100]`: koju sličicu prvo pogledati. Serija istog naslova iz istog mesta je jedan prizor i traži jednu sličicu; redosled računa važnost spomenika, šansu da je na slici i ono što su prethodni prizori već verovatno rešili. Spomenik koji već ima svoju seriju ustupa mesto ostalima. Blizina po redosledu snimanja i nadimci iz mreže znanja izmereni su na poznatim slikama i ne pomažu.
- `python -I alati/popisi_slika.py tacke`: spomenici bez tačne lokacije i slike sa tačkom koje im odgovaraju.
- `python -I alati/popisi_slika.py oznaci`: posle dopune popisa ili novih mesta u bazi. Mesto koje autor piše pogrešno ili na stranom jeziku dodaj u `DRUGA_IMENA`, kad ga potvrdi slika.

**Pregled po planu, u browseru, kao čovek:**

1. Uzmi prvih 25 prizora iz plana, a po naslovu odmah preskoči ono što nije iz obuhvata (druge zemlje, drugi ratovi, crkve). Pre otvaranja proveri da server nema polje `odbijeno` u `data/provere/zahtevi.json`: ono važi i za browser. Za svaki prizor otvori u browseru celu seriju na jednoj strani, a ne sličicu po sličicu:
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

Popisi su u obliku `skup.json`, pa koraci 3–7 rade direktno nad njima, a nov popis iz privremenog foldera na kraju posla spoji sa njima. Posle novih spomenika i ispravljenih tačaka ili naziva ponovo ih upari. Nove kategorije sa Commons-a skupljaj u isti popis: završene se preskaču.

Commons i Flickr idu preko dve alatke, ne preko novih skripti. Za ostale pretrage obe pune isti `skup.json` u privremenom folderu, van projekta, i posle prekida nastavljaju istom komandom.

1. **Šta je već obrađeno:** `python -I alati/red.py izvori --trazi Commons` (ili `Flickr`). Spomenike bez slike ispisuje `python -I alati/red.py slike`.
2. **Skupi:** `python -I alati/slobodne_slike.py skupi <skup.json> "Busts in Serbia" --dubina 1` ili `--trazi "intitle:…"`; za Flickr `node alati/flickr.mjs <skup.json> trazi "spomenik NOB"`. Jedan zahtev ka Commons-u daje opis, autora, licencu i GPS za 50 slika, pa strane fajlova ne otvaraj pojedinačno.
3. **Upari:** `slobodne_slike.py upari <skup.json> [--vrsta bista]`. Broj ispred fajla je šansa da slika prikazuje baš taj spomenik: za svaki fajl se nadmeću svi naši zapisi, pa ne nudi sliku koja bolje odgovara drugom. `--slabi` dodaje i slabije parove. Pravilo je u `alati/uparivanje_slika.py`; menjaj ga samo uz merenje na slikama čiji je spomenik potvrđen.
4. **Novi:** `slobodne_slike.py novi <skup.json>` ispisuje slike koje ne liče ni na jedan zapis sa mape, spiska bez lokacije ili arhive. Tu su i biste koje imamo bez slike, jer naziv fajla često ima samo selo i broj, a ime piše na postolju.
5. **Pregled:** `slobodne_slike.py pregled <skup.json> <folder> "File:…"` pravi `pregled.png`. Pogledaj svaku sliku i uvećaj postolje: natpis potvrđuje ličnost i ispravlja naše ime. Uporedi je sa našom sadašnjom slikom i sa slikama ostalih spomenika istog mesta: najčešća greška je drugi spomenik u istom mestu. Alatka broji zahteve po danu (`data/provere/zahtevi.json`), a posle odbijanja ne šalje više ništa tom serveru.
6. **Licenca sa Flickr-a:** `node alati/flickr.mjs <skup.json> foto <autor>/<id>` čita licencu, datum, opis i tačku. Pokreni samo za izabrane; bez toga ih `upisi` odbija.
7. **Upis:** `slobodne_slike.py upisi <skup.json> <posao.json>` upisuje sliku, potpis i link, prebacuje na mapu zapis sa spiska bez lokacije ili arhiviranu česmu i ploču (pre toga pročitaj zašto je u arhivi: uklonjena ili tuđa se ne vraća zbog slike) i beleži dokaz u `odluke.json`. `isecak` se meri na slici koju alatka preuzima, a ne na originalu: na Commons-u je široka 500 px, na Flickr-u 1024 px (uspravna 768 px). Za sitan deo Commons slike preuzmi širinu 1920 px i daj je kao `preuzeto`. Posle upisa montažom pogledaj sve isečke. Postojeću sliku (`zameni`) menja samo slobodna, neslobodnu alatka odbija; pri zameni ispravi `ishod` u odluci, jer alatka upisuje da slike nije bilo. Kad ništa u prizoru ne valja, razlog uz „*“ počinje sa „cela serija:“, pa ga plan više ne nudi. Pogledane slike koje ne valjaju navedi u `odbijeno` (fajl, naš id ili `*`, razlog), pa se više ne nude. Zatim [obrada novih slika](../spomenici-provera/SKILL.md#obrada-novih-slika) i [provera vrste](references/pravila-za-fotografije.md#izbor-i-upis).
8. **Evidencija:** obrađenu kategoriju ili upit upiši u `data/izvori/evidencija.json`, grupa „Commons i fotografije“.

Nov spomenik sa geotagovane slike dodaje `alati/commons_dodaj.py` (naslovi sa prefiksom `File:`).

## Izvori

Redosled je od slobodnih ka slikama bez licence; [šta sme bez licence](references/pravila-za-fotografije.md#izbor-i-upis).

| Izvor | Šta daje |
| --- | --- |
| **Commons** | najviše slika, uz autora, licencu i često GPS; ima i arhivu ugašenog Panoramija |
| **Partizanstvo** | najviše slika posle Commons-a, za Sloveniju i Hrvatsku, CC BY 4.0; [galerija preko API-ja](../spomenici-zetva/references/pretrage-i-fotografije.md#partizanstvo-zbirni-sloj-pa-pojedinačni-opis) |
| **Flickr** | malo slika, ali spomenika kojih drugde nema, posebno sa ostrva i iz manjih mesta |
| **Partisan Memorials Wiki** | BiH; za biste kreni od strane grada, koja imenuje svaku bistu i vodi na objave sa slikom; slike autora Knoken često su i na Flickr-u, pod imenom Knöki, sa licencom; uz [proveru porekla slike](../spomenici-zetva/references/pretrage-i-fotografije.md#partisan-memorials-wiki-preuzimanje-i-uparivanje) |
| **Topohvar** (topohvar.at) | svi spomenici i ploče ostrva Hvar, uz tačku, natpis, godinu i autora; strane daje `wp-json/wp/v2/pages?search=Spomenik&per_page=100`; bez licence, 400 px |
| **Srpski spomenici** (srpskispomenici.rs) | kuće narodnih heroja, baze i štamparije u Srbiji, sa fotografijom zvaničnog registra; spisak daje `sitemap.xml`; neke tačke su približne; bez licence, 400 px |
| **DERLA** (gams.uni-graz.at) | spomenici žrtvama nacizma u Austriji, za Korušku; CC BY-NC 4.0 |
| **Komoot** | parkovi i mesta uz planinarske staze, uz opis, godinu i autora dela; slike svih posetilaca sa imenom autora daje `https://api.komoot.de/v007/highlights/<id>/images/`; bez slobodne licence, 400 px |
| **Spomeniki blog**, **spomenicinob.info**, blogovi na Blogspot-u, Wikiloc | bez slobodne licence, 400 px |
| **Lokalni i stručni sajtovi** | lpbr-prnjavor.info (spomenici NOR po selima opštine Prnjavor), derventskilist.net, kozarski.com i gradprijedor.com (WordPress vesti sa komemoracija, za Derventu i Prijedor), subnor.org.rs (vesti sa komemoracija, za biste u Srbiji), PV Informer (skoro sve biste u Pljevljima), Pirotski kraj, UABA Liburnije, Antifašistički vjesnik, CroatianHistory.net, nasledje.gov.rs, Registar kulturnih dobara RH, Muzej Kozare, bljesak.info (rubrika „Putujte s nama“, galerije po gradovima BiH), soinfo.org (Sombor i okolna sela, CC BY-NC-SA 4.0), krug.rs (Kraljevo i okolina), dusanstamenkovic.com (Ćuprija, i uklonjeni spomenici), zrenjaninheritage.com (Zrenjanin), cdm.me, vijesti.me i etv.me (Crna Gora: na Google slikama traži „SOBNOR položili cvijeće <mesto>“, a za biste naziv škole) |
| **Stare knjige i katalozi** | spomenici kojih na mreži nema i izgled pre rušenja |

Google pretraga slika sa filterom slobodnih licenci vraća samo kopije sa Commons-a i Flickr-a (PICRYL, SnappyGoat, Mapcarta) i slike bez veze sa spomenicima. Traži direktno na Flickr-u, a na Commons-u [polako](#commons). Bez tog filtera, uz mesto i ime spomenika, dobro nalazi slike u lokalnim vestima i na sajtovima zavoda, a ne troši zahteve ka izvorima: slika se bira među sličicama, pa se otvara samo strana izabrane.

Na WordPress sajtovima (subnor.org.rs, lokalne vesti) umanjena slika ima veličinu u imenu (`dulene-1-113x150.jpg`); bez tog dodatka (`dulene-1.jpg`) obično je original, na kome se čita i natpis. Pregledaj i starije članke o istom mestu, jer svake godine imaju druge slike. Ceo sajt se ne preuzima: `/wp-json/wp/v2/posts?search=<koren reči>&per_page=100` vraća samo članke sa pogotkom (za SUBNOR ćirilicom, „бист“), koji se ukrste sa spomenicima bez slike, a galerija se čita iz strane članka. Pre upisa slike uporedi je sa slikama susednih zapisa istog mesta. Opštinski borački odbori retko imaju sajt: njihove obilaske prenose lokalni portali, pa se ovako pretražuje portal, a ime mesta traži samo uz reč „spomen“ i u području tog portala. Pretraženi portali su u evidenciji izvora.

Kad sajt van tabele da upotrebljivu sliku našeg spomenika, dodaj ga ovde; neproveren sajt ide samo u evidenciju izvora.

## Commons

**Commons se koristi polako, kao čovek a ne kao bot** (korisnik, 2026-12-31): bez dnevne granice, alatkom `alati/slobodne_slike.py`, koja pravi neravnomerne pauze, ili u browseru. Prvo odbijanje prekida rad do korisnikovog naloga. Nazive, tačke, autore i licence i dalje prvo traži u našem popisu i u [javnoj kopiji Commons-a](references/kopija-commonsa.md), bez ijednog zahteva ka njemu.

### Kategorije

**Kategorije su prioritet, ne lokacija** (korisnik, 2026-10-20): većina slika nema GPS, nego je u kategoriji spomenika ili kompleksa (npr. `Spomen kompleks Bela Crkva`), gde su često i biste, muzej i grobnica sa opisima. Obilazi ih redom, kao čovek (korisnik, 2026-10-20), ne nasumičnim pretragama; potkategorija je obično jedan spomenik. Najveći prinos su novi spomenici, posebno biste.

Koren je `World War II memorials in Yugoslavia`; pod njim su države i dve zbirne kategorije.

| Ulaz | Šta daje |
| --- | --- |
| `Monuments to the People's Heroes of Yugoslavia` | biste i spomenici heroja iz svih republika; najveći prinos za biste |
| `Busts in <država>` | biste, i predratne i strane; pod njom gradovi |
| `Monuments to the Yugoslav Partisans in Serbia`, `… Croatia`, `… Bosnia and Herzegovina` | spomenici i celine; postoje samo za ove tri države |
| `Monuments to the Slovene Partisans`, `World War II memorials in Slovenia` | Slovenija |
| `World War II memorials in <država>` | sve države; za Makedoniju, Crnu Goru i Kosovo jedini ulaz osim bista |
| `Monuments to the Yugoslav Partisans outside Yugoslavia` | okolne države |
| `Statues in <država>`, `Statues of Josip Broz Tito` | statue; većina nije iz NOB |
| kategorija heroja (Wikidata P373) | uglavnom portreti; korisna samo kad ima „spomenik“ ili „bista“ u nazivu fajla |
| kategorija grada ili sela | slike koje niko nije svrstao u spomenike |

Za ime države koristi engleski naziv sa Commons-a: `Serbia`, `Croatia`, `Bosnia and Herzegovina`, `North Macedonia`, `Montenegro`, `Slovenia`, `Kosovo`. Pre nagađanja naziva proveri da kategorija postoji: prazan rezultat znači i pogrešno ime.

### Pretraga

Nalazi fajlove van kategorija. Ćirilica i latinica su odvojeni upiti, kao i padeži. Uz `skupi … --trazi`:

- `intitle:spomenik intitle:borcima`, `intitle:spomenik intitle:NOB`, `intitle:spomenik intitle:padlim`, `intitle:споменик intitle:НОБ`, `intitle:споменик intitle:борцима`, `intitle:споменик intitle:паднатите`;
- `intitle:"narodnog heroja"`, `intitle:"народном хероју"`, `intitle:"narodni heroj"`;
- Panoramio: `intitle:panoramio intitle:spomenik`; naslov je često pogrešan ili opšti, a GPS ima većina. Autora slike koje nema na Commons-u daje arhiva: `https://web.archive.org/web/2016id_/http://www.panoramio.com/photo/<broj>`, polje `rel="author"`; broj slike na mapio.net je isti;
- `intitle:bust Serbia`; za druge države ne daje skoro ništa. Samo `intitle:bista` ne pokreći: vraća hiljade stranih fajlova;
- Slovenija: `intitle:"doprsni kip"`, a po EŠD-u `hastemplate:"Cultural Heritage Slovenia" insource:/Heritage Slovenia\|(id1|id2|…)\}/`. EŠD je veza ka kandidatu, ne potvrda da slika prikazuje pravo delo;
- oblast bez kategorije: `deepcat:"World War II memorials in Slovenia"` sa `nearcoord:30km,lat,lng` i rečima za NOB. Mreža krugova troši manje upita nego spomenik po spomenik. Geosearch i `prop=coordinates` nalaze samo manji deo i nisu glavni put.

### Lokalne Vikipedije

Deo slika nikad nije prebačen na Commons. Na sr, sh, hr, bs i mk Vikipediji traži u prostoru fajlova (`list=search`, `srnamespace=6`) sa prefiksom `local:` (npr. `local: spomenik`); bez njega svi pogoci su sa Commons-a. Licencu proveri na strani fajla: poštena upotreba nije slobodna.

Za bistu bez slike pročitaj spisak slika u članku o ličnosti (`prop=images`): fajl nazvan samo imenom („Боге Велјановски.jpg“) često je baš bista, a nije u kategoriji bista.

Umanjenu sliku uzmi samo u standardnoj širini (`…/thumb/<x>/<xy>/<ime>/960px-<ime>`), a iz adrese koju daje `imageinfo` prvo skloni sve od `?`; inače server vraća 400, pa ubrzo 429.

### Naslovi po početku

`skupi … --naslov "Spomenik palim"` lista sve fajlove čiji naziv tako počinje. Ne zavisi od pretrage, a nalazi slike van kategorija. Početak razlikuje pismo i jezik: `Spomenik`, `Споменик`, `Spomen`, `Спомен`, `Bista`, `Биста`, `Partizansk`. Ceo „Spomenik“ ima oko 5.700 fajlova (115 zahteva), pa prvo uži počeci.

- Parovi po imenu mesta često su spomenici iz drugih ratova: pre upisa pročitaj natpis u punoj veličini.
- Vajar se u nazivu fajla skoro nikad ne navodi, pa traženje po vajaru ovde ne daje rezultate.

## Flickr

- `trazi` čita Flickr-ovu pretragu sa filterom slobodnih licenci, bez naloga i ključa. Korisno: `antifašistički spomenik`, `spomenik palim borcima`, `partisan memorial <ostrvo ili oblast>`, `spomenik ww2 yugoslavia`.
- `grupa 907256@N24` lista grupu posvećenu partizanskim spomenicima, bez obzira na licencu.
- **Autor pre mesta.** Kad slika odgovara, pregledaj sve spomenike istog autora (`autor <ime iz adrese>`): ko snima jednu oblast, ima i one kojih drugde nema, često sa natpisom, vajarom i godinom. Upiti „<mesto> spomenik“ skoro uvek vraćaju nulu. Pregledani profili su u evidenciji izvora. Kad celina već ima sliku sa Flickr-a, a delovi nemaju, prvo otvori autorove slike istog mesta (`https://www.flickr.com/search/?text=<mesto>&user_id=<NSID>`): isti obilazak obično pokriva i biste i sporedne delove. Za Knökija to daje `popisi_slika.py mesto`, bez pretrage na Flickr-u.
- Naslove i opise za sve licence, bez pregledača, daje strana `https://www.flickr.com/search/?text=<upit>&page=<n>`, a za jednog autora uz `&user_id=<NSID>`: u HTML-u je `modelExport` sa po 25 slika. Između strana pauza 2 s. Tačka i datum snimka su u HTML-u strane fotografije (`latitude`, `dateTaken`).
- Za već poznate ID-jeve ne otvaraj strane: `https://www.flickr.com/services/oembed/?format=json&url=<strana fotografije>` jednim lakim zahtevom, bez ključa, daje naslov, autora, licencu i sliku širine 1024 px. Datum i tačku daje samo `foto`.
- Naziv mesta u naslovu ume da bude pogrešan ili tuđ (`Mazera` je Mareza, `Perucice` su Pečurice, `Polaca` je naš Kijevo). Pre novog zapisa pretraži bazu po okolini i po natpisu, ne samo po imenu.
- Nula pogodaka za park ponovi sa imenom šire oblasti ili planine: snimci Mrakovice su pod „Kozara“.
- Za fotografiju bez slobodne licence važi [pravilo za neslobodne slike](references/pravila-za-fotografije.md#izbor-i-upis).

## Stare knjige

Slike iz knjiga i kataloga su rezerva: 400 px, a u potpisu knjiga i godina („Spomenici NOB na području Baranje (2022)“). Prepisi su u `data/knjige/`, a pregledana izdanja u evidenciji izvora. Pregledaj ih i po slikama, ne samo po tekstu. Fotografije iz knjiga izdatih u SFRJ su slobodne za korišćenje (korisnik, 2026-12-30); kod novijih knjiga prvo proveri čija je fotografija.

- Kreni od zapisa bez slike: `data/izvori/izvori.json` za njih čuva link `…pdf#page=N`, pa se zna na kojim stranama knjige treba gledati. Knjiga ranije obrađena po tekstu može imati desetine neiskorišćenih fotografija.
- Skenirana knjiga daje celu stranu kao jednu sliku. Strane sa fotografijama nađi na umanjenim prikazima (`pdftoppm -scale-to 260 -gray`): na njima je bar 4% površine mnogo tamnije od papira. Fotografiju zatim iseci sa strane u punoj veličini.
- Potpis ispod slike često ima samo ime mesta. Kad mesto ima više spomenika, par potvrđuju natpis na slici ili opis na istoj strani; bez toga slika ostaje neupisana.
- Slike iz PDF-a vadi sa `pdfimages -png` po strani; pozadine strana su iste veličine i odbacuju se. Pre upisa pregledaj sve u jednoj montaži, a natpise čitaj iz uvećanog isečka. Nečitljiv deo natpisa se ne dopunjuje. Redni broj izvađene slike ne prati red potpisa na strani: pre upisa stavi sliku pored cele strane i potvrdi koji je potpis njen, a posle upisa je pogledaj i u aplikaciji.
- Digitalni PDF sa numerisanim slikama („Figure 16b“) uparuj zbirno: `pdftohtml -xml` daje položaj svake slike, pa n-ta slika na strani odgovara n-tom potpisu (visina zna da bude negativna). Iseci je sa strane iscrtane `pdftoppm`-om, jer izvađeni fajlovi nemaju rotaciju; fotografe često navodi spisak na kraju. Pre upisa proveri da ista strana nije već dokaz za drugi zapis.
- „Obrađen“ izvor proveri i po slikama: automatski prolaz upisuje samo jednoznačne parove, a ostale slike ostaju neiskorišćene.
- Stara knjiga ne dokazuje da spomenik još stoji; [pravilo o opstanku](../spomenici-zetva/SKILL.md#postupci-koji-rade).

## Po autoru

Za spomenik bez slike kome znamo autora:

- **Članak o vajaru na sh, sr i hr Vikipediji**, sa galerijom: slike su često postavljene samo lokalno, bez Commons-a, a tekst opisuje mesto i spomenike koje nemamo. Galeriju i odeljke o delima čitaj celi.
- **Katalog izložbe i sajt vajara**: prikazuju i spomenike kojih više nema i one bez ijedne slike na mreži.

Pretraga Flickr-a i opšta pretraga mreže po imenu vajara nisu dale slike.

## Zgrade i reljefi

Za `muzej`, `spomen-kuca` i `reljef` slika se retko vodi pod imenom spomenika:

- Traži po mestu i zgradi, a ne po spomeniku: članak o događaju ili jedinici na bs, sh i sr Vikipediji, Commons fajlove čiji naziv počinje imenom mesta, reportažu o selu i današnji naziv zgrade (škola, dom, hotel).
- Opšta pretraga po imenu heroja vraća imenjake i oglase za nekretnine. Posle jednog praznog upita pređi na sledeći zapis.
- Zgrada je dobra slika samo kad je ona sama spomenik ili je u njoj bio muzej. Za reljef mora da se vidi reljef; fasada, prazno polje ili nečitka ploča nisu dovoljni.
- Reljefi u zgradama (škole, fakulteti, policija) skoro nikad nemaju sliku na mreži, pa ih ostavi za kraj.

## Pauze i greške

- **Uvek put sa manje zahteva i manjom potrošnjom** (korisnik, 2026-12-29). Za jednu celinu: strana kategorije i potkategorija otvorena jednom u browseru za izbor, jedan zbirni upit za autora i licencu izabranih slika, pa preuzimanje samo slika koje se upisuju, umanjenih na 960 px, nikad originala. Natpis se prvo čita na strani fajla u browseru. Što je već preuzeto ili popisano, koristi se ponovo. Pre rada prebroj zahteve i, kad dva puta daju isti ishod, uzmi lakši.
- Alatke same prave pauze: Commons 6 s između zahteva i 10 s između pretraga, 10–25 s između slika i 3 s između Flickr strana. Ne pokreći dve alatke ka istom serveru istovremeno.
- **Prvo odbijanje je kraj**, i za Vikipediju, Vikipodatke i Flickr, ne samo za Commons: [pravila prema serverima](../spomenici-zetva/SKILL.md#pravila-prema-serverima) važe i ovde. Alatke tada staju same, a urađeno je sačuvano; istu komandu ponovi samo na korisnikov nalog.
- Jednokratna skripta poštuje iste pauze kao alatke, a zahtevi se broje zajedno: pretraga, kategorije i slike opterećuju isti server. Broje se i zahtevi drugih agenata sa istog računara. Pre serije proveri koliko zahteva šalješ i suzi spisak, umesto da redom probaš nazive.
- „Too busy“ na pretrazi izgleda kao nula pogodaka: proveri polje `error`, pa pređi na `--naslov` ili kategorije.
- Registar može umesto fotografije poslati jednobojnu sliku; integritet je prijavljuje kao „prazna slika“.
