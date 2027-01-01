# Izvori slobodnih slika

Gde koje slike ima i kako se svaki izvor pretražuje. Redosled pretrage je u [kako tražimo](kako-trazimo.md), a alatke i pauze u [skilu](../SKILL.md).

## Pregled

Redosled je od slobodnih ka slikama bez licence; [šta sme bez licence](pravila-za-fotografije.md#izbor-i-upis).

| Izvor | Šta daje |
| --- | --- |
| **Commons** | najviše slika, uz autora, licencu i često GPS; ima i arhivu ugašenog Panoramija |
| **Partizanstvo** | najviše slika posle Commons-a, za Sloveniju i Hrvatsku, CC BY 4.0; [galerija preko API-ja](../../spomenici-zetva/references/pretrage-i-fotografije.md#partizanstvo-zbirni-sloj-pa-pojedinačni-opis) |
| **Flickr** | malo slika, ali spomenika kojih drugde nema, posebno sa ostrva i iz manjih mesta |
| **Partisan Memorials Wiki** | BiH; za biste kreni od strane grada, koja imenuje svaku bistu i vodi na objave sa slikom; slike autora Knoken često su i na Flickr-u, pod imenom Knöki, sa licencom; uz [proveru porekla slike](../../spomenici-zetva/references/pretrage-i-fotografije.md#partisan-memorials-wiki-preuzimanje-i-uparivanje) |
| **Topohvar** (topohvar.at) | svi spomenici i ploče ostrva Hvar, uz tačku, natpis, godinu i autora; strane daje `wp-json/wp/v2/pages?search=Spomenik&per_page=100`; bez licence, mala rezolucija |
| **Srpski spomenici** (srpskispomenici.rs) | kuće narodnih heroja, baze i štamparije u Srbiji, sa fotografijom zvaničnog registra; spisak daje `sitemap.xml`; neke tačke su približne; bez licence, mala rezolucija |
| **DERLA** (gams.uni-graz.at) | spomenici žrtvama nacizma u Austriji, za Korušku; CC BY-NC 4.0 |
| **Komoot** | parkovi i mesta uz planinarske staze, uz opis, godinu i autora dela; slike svih posetilaca sa imenom autora daje `https://api.komoot.de/v007/highlights/<id>/images/`; bez slobodne licence, mala rezolucija |
| **Spomeniki blog**, **spomenicinob.info**, blogovi na Blogspot-u, Wikiloc | bez slobodne licence, mala rezolucija |
| **Lokalni i stručni sajtovi** | lpbr-prnjavor.info (spomenici NOR po selima opštine Prnjavor), derventskilist.net, kozarski.com i gradprijedor.com (WordPress vesti sa komemoracija, za Derventu i Prijedor), subnor.org.rs (vesti sa komemoracija, za biste u Srbiji), PV Informer (skoro sve biste u Pljevljima), Pirotski kraj, UABA Liburnije, Antifašistički vjesnik, CroatianHistory.net, nasledje.gov.rs, Registar kulturnih dobara RH, Muzej Kozare, bljesak.info (rubrika „Putujte s nama“, galerije po gradovima BiH), soinfo.org (Sombor i okolna sela, CC BY-NC-SA 4.0), krug.rs (Kraljevo i okolina), dusanstamenkovic.com (Ćuprija, i uklonjeni spomenici), zrenjaninheritage.com (Zrenjanin), cdm.me, vijesti.me i etv.me (Crna Gora: na Google slikama traži „SOBNOR položili cvijeće <mesto>“, a za biste naziv škole) |
| **Stare knjige i katalozi** | spomenici kojih na mreži nema i izgled pre rušenja |

Google pretraga slika sa filterom slobodnih licenci vraća samo kopije sa Commons-a i Flickr-a (PICRYL, SnappyGoat, Mapcarta) i slike bez veze sa spomenicima. Traži direktno na Flickr-u, a na Commons-u [polako](#commons). Bez tog filtera, uz mesto i ime spomenika, dobro nalazi slike u lokalnim vestima i na sajtovima zavoda, a ne troši zahteve ka izvorima: slika se bira među sličicama, pa se otvara samo strana izabrane.

Na WordPress sajtovima (subnor.org.rs, lokalne vesti) umanjena slika ima veličinu u imenu (`dulene-1-113x150.jpg`); bez tog dodatka (`dulene-1.jpg`) obično je original, na kome se čita i natpis. Pregledaj i starije članke o istom mestu, jer svake godine imaju druge slike. Ceo sajt se ne preuzima: `/wp-json/wp/v2/posts?search=<koren reči>&per_page=100` vraća samo članke sa pogotkom (za SUBNOR ćirilicom, „бист“), koji se ukrste sa spomenicima bez slike, a galerija se čita iz strane članka. Pre upisa slike uporedi je sa slikama susednih zapisa istog mesta. Opštinski borački odbori retko imaju sajt: njihove obilaske prenose lokalni portali, pa se ovako pretražuje portal, a ime mesta traži samo uz reč „spomen“ i u području tog portala. Pretraženi portali su u evidenciji izvora.

Kad sajt van tabele da upotrebljivu sliku našeg spomenika, dodaj ga ovde; neproveren sajt ide samo u evidenciju izvora.

## Commons

**Commons se koristi polako, kao čovek a ne kao bot** (korisnik, 2026-12-31): bez dnevne granice, alatkom `alati/slobodne_slike.py`, koja pravi neravnomerne pauze, ili u browseru. Nazive, tačke, autore i licence i dalje prvo traži u našem popisu i u [javnoj kopiji Commons-a](kopija-commonsa.md), bez ijednog zahteva ka njemu.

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

`skupi … --naslov "Spomenik palim"` lista sve fajlove čiji naziv tako počinje. Ne zavisi od pretrage, a nalazi slike van kategorija. Početak razlikuje pismo i jezik: `Spomenik`, `Споменик`, `Spomen`, `Спомен`, `Bista`, `Биста`, `Partizansk`. Ceo „Spomenik“ ima hiljade fajlova, pa prvo uži počeci.

- Parovi po imenu mesta često su spomenici iz drugih ratova: pre upisa pročitaj natpis u punoj veličini.
- Vajar se u nazivu fajla skoro nikad ne navodi, pa traženje po vajaru ovde ne daje rezultate.

## Flickr

- `trazi` čita Flickr-ovu pretragu sa filterom slobodnih licenci, bez naloga i ključa. Korisno: `antifašistički spomenik`, `spomenik palim borcima`, `partisan memorial <ostrvo ili oblast>`, `spomenik ww2 yugoslavia`.
- `grupa 907256@N24` lista grupu posvećenu partizanskim spomenicima, bez obzira na licencu.
- **Autor pre mesta.** Kad slika odgovara, pregledaj sve spomenike istog autora (`autor <ime iz adrese>`): ko snima jednu oblast, ima i one kojih drugde nema, često sa natpisom, vajarom i godinom. Upiti „<mesto> spomenik“ skoro uvek vraćaju nulu. Pregledani profili su u evidenciji izvora. Kad celina već ima sliku sa Flickr-a, a delovi nemaju, prvo otvori autorove slike istog mesta (`https://www.flickr.com/search/?text=<mesto>&user_id=<NSID>`): isti obilazak obično pokriva i biste i sporedne delove. Za Knökija to daje `popisi_slika.py mesto`, bez pretrage na Flickr-u.
- Naslove i opise za sve licence, bez pregledača, daje strana `https://www.flickr.com/search/?text=<upit>&page=<n>`, a za jednog autora uz `&user_id=<NSID>`: u HTML-u je `modelExport` sa po 25 slika. Pauza je kao i [za svaki server](../../spomenici-zetva/SKILL.md#pravila-prema-serverima). Tačka i datum snimka su u HTML-u strane fotografije (`latitude`, `dateTaken`).
- Za već poznate ID-jeve ne otvaraj strane: `https://www.flickr.com/services/oembed/?format=json&url=<strana fotografije>` jednim lakim zahtevom, bez ključa, daje naslov, autora, licencu i sliku širine 1024 px. Datum i tačku daje samo `foto`.
- Naziv mesta u naslovu ume da bude pogrešan ili tuđ (`Mazera` je Mareza, `Perucice` su Pečurice, `Polaca` je naš Kijevo). Pre novog zapisa pretraži bazu po okolini i po natpisu, ne samo po imenu.
- Nula pogodaka za park ponovi sa imenom šire oblasti ili planine: snimci Mrakovice su pod „Kozara“.
- Za fotografiju bez slobodne licence važi [pravilo za neslobodne slike](pravila-za-fotografije.md#izbor-i-upis).

## Stare knjige

Slike iz knjiga i kataloga su rezerva, zbog male rezolucije. U `slikaPotpis` glavne slike idu knjiga i godina („Spomenici NOB na području Baranje (2022)“), a uz „Nekad“ se [knjiga ne prikazuje](../../spomenici-zetva/references/standard.md#nekad-i-sad). Prepisi su u `data/knjige/`, a pregledana izdanja u evidenciji izvora. Pregledaj ih i po slikama, ne samo po tekstu. Fotografije iz knjiga izdatih u SFRJ su slobodne za korišćenje (korisnik, 2026-12-30); kod novijih knjiga prvo proveri čija je fotografija.

- Kreni od zapisa bez slike: `data/izvori/izvori.json` za njih čuva link `…pdf#page=N`, pa se zna na kojim stranama knjige treba gledati. Knjiga ranije obrađena po tekstu može imati desetine neiskorišćenih fotografija.
- Skenirana knjiga daje celu stranu kao jednu sliku. Strane sa fotografijama nađi na umanjenim prikazima (`pdftoppm -scale-to 260 -gray`): na njima je bar 4% površine mnogo tamnije od papira. Fotografiju zatim iseci sa strane u punoj veličini.
- Potpis ispod slike često ima samo ime mesta. Kad mesto ima više spomenika, par potvrđuju natpis na slici ili opis na istoj strani; bez toga slika ostaje neupisana.
- Slike iz PDF-a vadi sa `pdfimages -png` po strani; pozadine strana su iste veličine i odbacuju se. Pre upisa pregledaj sve u jednoj montaži, a natpise čitaj iz uvećanog isečka. Nečitljiv deo natpisa se ne dopunjuje. Redni broj izvađene slike ne prati red potpisa na strani: pre upisa stavi sliku pored cele strane i potvrdi koji je potpis njen, a posle upisa je pogledaj i u aplikaciji.
- Digitalni PDF sa numerisanim slikama („Figure 16b“) uparuj zbirno: `pdftohtml -xml` daje položaj svake slike, pa n-ta slika na strani odgovara n-tom potpisu (visina zna da bude negativna). Iseci je sa strane iscrtane `pdftoppm`-om, jer izvađeni fajlovi nemaju rotaciju; fotografe često navodi spisak na kraju. Pre upisa proveri da ista strana nije već dokaz za drugi zapis.
- „Obrađen“ izvor proveri i po slikama: automatski prolaz upisuje samo jednoznačne parove, a ostale slike ostaju neiskorišćene.
- Stara knjiga ne dokazuje da spomenik još stoji; [pravilo o opstanku](../../spomenici-zetva/references/duplikati-i-stanje.md#opstanak).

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
