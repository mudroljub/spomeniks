# Izvori

Koji su izvori obrađeni, dokle, šta ostaje i kada ima smisla ponoviti. Dokazi i prinosi su u [`data/provere/`](../data/provere/README.md), a ranije verzije u gitu. Ključ naveden bez fajla je odluka u [`odluke.json`](../data/provere/odluke.json).

**Kako čitati obrađenost:** „obrađeno“ važi samo za navedeni skup, ne za ceo sajt. Preuzimanje knjige nije obrada, a potpun prepis nije potvrda lokacija ili opstanka. Datum je poslednja provera.

## Prioriteti

Kandidati bez fotografije su u [zasebnoj listi](FOTOGRAFIJE_PRIORITETI.md).

- **Najviši prioritet — zvanični registri i stručne evidencije** (korisnik, 2026-10-21): za žetvu, ali i za proveru i ispravke postojećih zapisa. [Plan po državama](#plan-stručnih-evidencija) ima prednost nad tabelom ispod; protivrečnosti razrešava [standard](../.claude/skills/spomenici-zetva/references/standard.md#zvanični-registri-kao-osnova-kvaliteta).
- **Prinos:** računaju se i potvrđeni i ispravljeni postojeći podaci. Prednost imaju važniji spomenici, a zbirni izvori idu pre pojedinačnih članaka.
- **Prag za fotografije** (korisnik, 2026-10-20): prednost imaju parkovi, muzeji, spomenici, statue, biste i sadržajne grobljanske celine. Spomen-grobovi, obeležja i ploče su niži prioritet. Zapis vrste `spomen-groblje` prvo razvrstati prema opisu i fotografiji.
- **Proba pre celine:** iz novog izvora prvo 20 stavki uporediti sa bazom.
- **Samo javni izvori** (korisnik, 2026-10-19): štampana izdanja, registri na zahtev i bibliografski tragovi bez teksta se ne upisuju.

| # | Izvor | Prinos | Šta ostaje | Prvi korak |
|---|---|---|---|---|
| 1 | Galerije Partizanstva (`api/get_images`) | visok, fotografije | 59 zapisa bez jasnog kandidata, 63 spomen-ploče, 36 Google slika sa više kandidata i hrvatski sloj bez jedinstvenog para | Pregled svih kandidata u galeriji uz staru sliku (`izvori/pretrage/partizanstvo-google-izbor-2026-10-20.json`) |
| 2 | spomenicinob.info, opštinski PDF izveštaji (24 opštine BiH) | nizak | Obrađeni svi objavljeni; fotografije iz 2019–2020, bez koordinata ([Doboj](../data/provere/izvori.json#spomenicinob-pdf-doboj-2026-10-20), [ostale](../data/provere/izvori.json#spomenicinob-pdf-opstine-2026-10-20)) | Novi izveštaji: `izvori/pretrage/spomenicinob-pdf-upisi.py`; fotografije isecati sa strane iscrtane `pdftoppm`-om, jer pdfimages ne primenjuje rotaciju |
| 3 | Trajkovski, *Преглед на спомениците… во СР Македонија*, 1986 | nizak za tačke | Grobni deo osim listova 52–55 i ostala poglavlja | Samo za konkretne sporne identitete, posebno prenos iz stare aleje u Kavadarcima i sa Lopušnika |
| 4 | Wikidata P4245 / Wiki Loves Monuments Srbija | srednji–nizak | Oko 20–30 mogućih novih (kuće heroja sa obeležjem, spomen-park u Bojniku, Stevanske livade) | `izvori/pretrage/wlm-srbija-2026-10-19/nob-uparivanje.json` |
| 5 | [Titomenik](https://repositum.tuwien.at/handle/20.500.12708/5261?mode=full), Furbach, TU Wien 2017 | nizak | Pregledan uzorak od 20 kartona, bez novih tačaka | Samo za konkretan nerešen predmet, uz proveru tačke |
| 6 | Partisan Memorials Wiki, preostali propusti | nizak za nove | Oko 260 nepovezanih članaka sa našim zapisom do 3 km; oko 170 autorovih snimaka za niže vrste | `izvori/pretrage/wiki-propusti-2026-10-18/kandidati.json`, bez pregledanih iz `data/provere/wiki.json` (`wiki-propusti*`); `nastavak-pregled.py` prebaciti na `ucitaj_bazu()` |
| 7 | [ZZSK Niš / HeritagePhotogrammetry](https://sketchfab.com/HeritagePhotogrammetry), Sketchfab (CC BY) | nizak | Samo dvosmisleni modeli (`odbaceno` u `data/provere/sketchfab.json`) | Novi modeli profila, prema `izvori/pretrage/wlm-srbija-2026-10-19/sketchfab-uparivanje.json` |
| 8 | [Spomeniki NOB na Ptujskem](https://www.kamra.si/digitalne-zbirke/spomeniki-nob-na-ptujskem/), Kamra | nizak, dopune | Fotografije i identiteti u 16 opština | Uzorak podstranica protiv RNPD |
| 9 | [Krasniqi, Fushë Kosovë](https://www.researchgate.net/publication/369588174_RIKUALIFIKIMI_I_PEIZAZHIT_URBAN_HISTORIK_TE_FUSHE_KOSOVES), master 2022 | jedna fotografija | Slika 4 (str. 14): spomenik partizanima i civilima u Kosovu Polju | Proveriti par sa postojećim zapisom |
| 10 | [Živanović, grobovi crvenoarmejaca](https://interaffairs.ru/jauthor/material/2650), 2022 | bez novih markera | Povezivanje starih grobova sa odredišnim kosturnicama | Samo za konkretne sporne grobove |

Zatvoreno: Commons kategorije svih republika, Vikipedija na sr, sh, hr, mk, sl i en, direktni slikovni linkovi iz Wikija, Crna Gora (odluka korisnika), slovenački zvanični izvori, Baranja i Dimitrovgrad.

## Plan stručnih evidencija

Razlikovati studiju sa pojedinačnim kartonima, službeni registar, prostorni plan i stručni pregledni rad: nemaju istu dokaznu vrednost za lokaciju i stanje. Upis u registar nije današnja terenska potvrda opstanka.

| Oblast | Izvor | Stanje | Šta ostaje |
|---|---|---|---|
| Srbija — Leskovac | **Evidencija i pregled ratnih memorijala**, ZZSK Niš, 2023 — [PDF](https://digitalizacija-zzsknis.rs/wp-content/uploads/2025/02/Memorijali_Leskovac.pdf) | Obrađeni svi kartoni NOB bista i autorskih spomenika; studija od 482 strane nije čitana cela. Ključevi `zvanicne-evidencije-leskovac-koprivnica-2026-10-21`, `zvanicna-evidencija-leskovac-sela-prvi-paket-2026-10-21`, `zvanicna-evidencija-leskovac-sela-drugi-paket-2026-10-21`. | Česme i ploče samo sa posebnim umetničkim ili istorijskim značajem (korisnik, 21.10.2026). Miroševce/Petrovac i Barje/Dušanovo/Slatina nisu spojeni bez dokaza identiteta. |
| Srbija — jug i istok | [Ratni memorijali](https://digitalizacija-zzsknis.rs/ratni-memorijali/), ZZSK Niš | 11 opštinskih stranica vodi na već pregledani Sketchfab, ne na PDF studije. | Tražiti zasebne objavljene studije. |
| Srbija — republički obuhvat | RZZSK: [Centralni registar](https://heritage.gov.rs/latinica/nepokretna_kulturna_dobra.php) i [digitalna izdanja / Saopštenja](https://www.heritage.gov.rs/latinica/biblioteka_i_izdavacka_delatnost_sva_izdanja_zavoda.php); [nasledje.gov.rs](https://nasledje.gov.rs/media/) | Registar i spiskovi slika i odluka na nasledje.gov.rs upoređeni. Ključevi `rs-registar-kuce-narodnih-heroja-2026-10-22`, `rs-nasledje-glavne-slike-kuce-heroja-2026-10-22`. | Sadržaji izdanja; heritage.gov.rs i aplikacija nasledje.gov.rs nisu radili 22.10. |
| Srbija — Vojvodina | PZZSK Petrovaradin, [Spomenici NOB-a – kultura sećanja](https://pzzzsk.rs/sr-latn/spomenici-nob-a-kultura-secanja/) | Stručni tekst, bez regionalnog kataloga; spisak NKD daje samo zbir. | Konzervatorski izveštaji. Projekat obnove nije potvrda izvedene obnove. |
| Srbija — srednji Banat | ZZSK Zrenjanin, [Ratni memorijali (Drugi svetski rat)](http://www.zrenjaninheritage.com/ratni-memorijali/javni-spomenici-drugi-svetski-rat) | Obrađeno, `zrenjanin-zavod-ratni-memorijali-2026-10-22`. | Karađorđev park nije uparen. Sloj kulturnih dobara na [opendata.geosrbija.rs](https://opendata.geosrbija.rs/) traži prijavu. |
| Hrvatska — nacionalno | [Registar kulturnih dobara RH](https://registar.kulturnadobra.hr/) | NOB stavke obrađene preko API-ja `/api/kulturno-dobro/search`, `registar-kulturnih-dobara-hr-2026-10-21`. | Šest starih upisa bez fotografije ili datuma: Donje Kusonje, Donji Meljani, Obradovci, Stražeman, Donja Pištana, Lokva Rogoznica. |
| Hrvatska — Koprivnica | **Konzervatorska podloga**, 2022 — [PDF](https://koprivnica.hr/wp-content/uploads/2024/03/Konzervatorska-podloga-GKC.pdf) | Memorijalni odeljci obrađeni, `zvanicne-evidencije-leskovac-koprivnica-2026-10-21`. | Grobljanski memorijali bez pojedinačnog opisa traže drugi izvor. Izvidnica je premeštena 1991, ne 1992. |
| Hrvatska — Ilok i Šarengrad | [izmene prostornog plana, 2019](https://www.ilok.hr/baza-podataka/dokumenti/uploads/akti-gv/2020-02-28/III_ID_PPUG_Ilok_ODLUKA_2019.pdf) | Obrađeno, `ilok-ppug-2019-2026-10-22`. | Različita izdanja istog plana su jedan izvor. |
| Hrvatska — Beli Manastir | [PDF](https://www.beli-manastir.hr/wp-content/uploads/2024/02/Evidencija-komunalne-infrastrukture.pdf) **Evidencija komunalne infrastrukture** | NOB jedinice obrađene, `prilep-beli-manastir-kastela-registri-2026-10-22`. | Tri biste su na istoj parceli 1828 i ostaju približne. |
| Hrvatska — Kaštela | **Strategija upravljanja imovinom 2023–2032**, [usvojeno izdanje, Službeni glasnik 44/2024](https://kastela.hr/wp-content/uploads/datoteke/dokumenti/sluzbeni-glasnici/2024/sluzbeni-glasnik-broj-44.pdf) | Parcele upoređene preko DGU WMS-a, `kastela-tri-parcele-luksic-obnova-2026-10-22`. | Nije potvrđeno da su ostaci iz gomiličke kosturnice preneti (predlog iz 2011). |
| BiH — Tuzlanski kanton | **Dobra iz evidencije Zavoda** — [ulazni portal](https://bastina.ba/), [PDF-ovi ispod](#tuzlanski-kanton--konkretne-datoteke); [Elaborat Gradačac](https://bastina.ba/wp-content/uploads/2011/02/izdavastvo_20141110_Elaborat_Gradacac.pdf), [stručnog zbornika Zavoda](https://bastina.ba/wp-content/uploads/2011/02/sadrzaj_2011_zbornik_radova.pdf), [pregled Grada Gračanica, januar 2023](https://gracanica.gov.ba/wp-content/uploads/2023/01/Informacija-o-stanju-spomenika-u-Gradu-Gracanica-1.pdf) | Pregledani svi popisi i važniji kartoni; ključevi `tk-*`, `kladanj-*`, `slana-banja-*`, `tuzla-gradacac-*`, `kalesija-banovici-*`. | Otvoreno: mesec Kobićeve smrti (oktobar ili novembar 1941); bista Hasana Kikića 1952/1958, ne ponavljati bez inventarne karte ili dokaza prenosa; Zelinja (prazno postolje); Bučik (premeštanje na k.č. 813 Lugavije); brojevi na Monju; godina obnove Gornje Orahovice; formiranje Kladanjskog odreda i ploča Titove pećine. |
| BiH — nacionalno | KONS: [službeni indeks](https://www.kons.gov.ba/sitemap/?lang=hr), [aplikacija odluka](http://aplikacija.kons.gov.ba/kons/public/nacionalnispomenici), [odluke o odbijanju](https://www.kons.gov.ba/Content/Read/odluke-o-odbijanju) | NOB odluke obrađene, `kons-nacionalni-spomenici-nob-2026-10-21`; izvoz preko `nacionalnispomenici/download`. | Odbijanje zaštite ne znači da spomenik ne postoji. |
| BiH — Sarajevo | Kantonalni zavod, **Katalog obnove 2000–2010** (ISBN 978-9958-9056-1-2, 207 strana) — [javni izvod](https://spomenici-sa.ba/wp-content/uploads/2018/12/katalog2000-2010_izvod.pdf); [lista dobara pod prethodnom zaštitom 2025](https://www.spomenici-sa.ba/wp-content/uploads/2025/02/Za-web-LISTA-DOBARA-POD-PRETHODNOM-ZA%C5%A0TITOM.pdf) | Javno je samo devet strana. Puna knjiga nije nađena ni po naslovu, ISBN-u i vezama izdavača (10.11.2026); ne ponavljati bez novog traga. Vraca: `vraca-kons-i-strucna-provera-2026-10-22`. | Pojedinačni elaborati ostalih memorijala; potpun sarajevski registar nije pribavljen. |
| BiH — istorijski obuhvat | **Naše starine** — [digitalizovani broj III](https://fmks.gov.ba/hr/nase-starine-iii-1956/), [stručna obrada spomenika Jajca](https://fmks.gov.ba/download/zzs/1958/7-1958.pdf) | Obrađeni brojevi su u [literaturi za spomen-groblja](#literatura-za-spomen-groblja). | Sadržaji ostalih brojeva; koristiti za identitet i izvornu izvedbu, ne za današnje stanje. |
| Slovenija — nacionalno | [Register kulturne dediščine](https://www.gov.si/teme/register-kulturne-dediscine/), [otvoreni podaci RNPD](https://podatki.gov.si/dataset/register-nepremicne-kulturne-dediscine), [pojedinačni kartoni EID](https://eid.gov.si/) | Obrađeno, vidi [RNPD](#registri-i-osm). | Samo nove verzije i detaljniji regionalni elaborati. |
| Slovenija — Jesenice, Dolenjske Toplice | [Službeni list 58/2006, sa stručnim osnovama za Jesenice](https://www.uradni-list.si/_pdf/2006/Ur/u2006058.pdf); [opštinska odluka za Dolenjske Toplice, 2018](https://www.uradni-list.si/glasilo-uradni-list-rs/vsebina/2018-01-1947/odlok-o-razglasitvi-nepremicnih-kulturnih-spomenikov-lokalnega-pomena-na-obmocju-obcine-dolenjske-toplice) | Nije upoređeno. | Samo detalji kojih nema u RNPD-u; ključ je EŠD. Šoštanj i Slovenska Bistrica na portalu Situla vraćali su 502. |
| Slovenija — autorska dela | MGML, [Plečnikovi spomeniki NOB](https://mgml.si/sl/plecnikova-hisa/razstave/607/plecnikovi-spomeniki-nob/) | Nije obrađeno. | Ciljane dopune važnih dela. |
| Crna Gora | Herceg Novi, Budva, Danilovgrad: [Crna Gora](#crna-gora); [PDF Skupštine, 85 str.](https://zakoni.skupstina.me/zakoni/web/dokumenta/sjednice-skupstine/15/301-.pdf) | Nacionalni spisak obrađen, `cg-registar-kulturnih-dobara-2026-10-21`. | Javni registri ostalih opština; opštu žetvu ne pokretati. |
| Crna Gora — Tivat | [službena objava i DOCX prilog](https://opstinativat.me/registar-spomenika-i-spomen-obiljeja/); [PDF na sajtu TO](https://tivat.travel/wp-content/uploads/2020/06/KATALOG-1.pdf) | Važniji kartoni obrađeni, `tivat-katalog-i-opstinski-registar-2026-10-22`, `dub-kavac-identitet-i-fotografija-2026-10-22`. | Lepetanska kasarna: opis i GPS nisu usklađeni. Ploče i grobovi nisu obrađeni. |
| Makedonija — Kriva Palanka | [otvoreni podaci](https://www.krivapalanka.gov.mk/otvoreni-podatoci), [CSV registra](https://www.krivapalanka.gov.mk/wp-content/uploads/2022/02/registar-na-memorijalni-spomenici-i-spomen-obelezja.csv) | Obrađeno, `registar-kriva-palanka-2026-10-21`. | Tačka biste Vere Jocić. |
| Makedonija — Skoplje, Gazi Baba | [ilustrovani PDF registar](https://data.gov.mk/dataset/pernctap-ha-memopnjajihn-cttomehnun-n-cttomeh-obejiexja), [CSV/XLSX skup](https://data.gov.mk/dataset/pernctap-ha-memopnjajihn-cttomehnun-n-cttomeh-obejiexja-ha-ottwtnha-ra3n-baba) | PDF obrađen, `registar-gazi-baba-2026-10-21`. | CSV/XLSX istog registra nije posebno pregledan. |
| Makedonija — Karpoš, Demir Hisar, Gevgelija, Kruševo | [data.gov.mk](https://data.gov.mk/) | Obrađeno, `datagovmk-opstinski-registri-2026-10-21`. Koordinate Kruševa su pogrešne, oko 15 km južno. | Ponoviti CKAN pretragu kad druge opštine objave registre. |
| Makedonija — Prilep | [stranica otvorenih podataka](https://www.prilep.gov.mk/otvoreni-podatoczi/), [CSV](https://www.prilep.gov.mk/wp-content/uploads/2022/03/spomen-obelezhja-opshtina-prilep.csv) | Obrađeno, `prilep-beli-manastir-kastela-registri-2026-10-22`. | Registar ne sadrži sve prilepske memorijale. |
| Makedonija — Kumanovo | [Spomenici kulture u kumanovskom regionu](https://kumanovomuseum.com/post/spomenici-na-kultura-vo-kumanovski-re) | Obrađeno 21.10.2026. | Fotografije strane nisu dostupne. |
| Kosovo | MKRS, [službeni indeks lista kulturne baštine pod privremenom zaštitom](https://www.mkrs-ks.org/?page=1%2C153) | Pristup vraća 403; NOB katalog nije pribavljen, `kosovo-izvori-2026-10-21`. | **Otvorena praznina:** javni primerci kod regionalnih ustanova i opština. |
| Italija — Furlanija-Julijska krajina | ERPAC: [primer stručnog kartona](https://patrimonioculturale.regione.fvg.it/opera/?s_id=459645), [izdavaštvo](https://patrimonioculturale.regione.fvg.it/pubblicazioni/) | OSM prolaz obrađen, `italija-trst-gorica-osm-2026-10-21`. | Regionalna pretraga Trsta, Gorice i Udina; *Epigrafi murarie del comune di Udine* (1983) nije preuzet. Ne širiti na celu Italiju. |

**Nedostupno:** novosadski katalog ZIMUS (`pretraga.zzzskgns.rs/zimus/index.php`) ulazi u petlju preusmeravanja; beogradski `beogradskonasledje.rs/kd/zavod/` postoji samo u Internet arhivi. Izveštaj sarajevskog Fonda memorijala pominje bazu NOB/NOR/OOR, ali javni kartoni nisu nađeni.

### Tuzlanski kanton — konkretne datoteke

| Opština / grad | PDF | Strana |
|---|---|---:|
| Banovići | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_DOBARA_BANOVICI.pdf) | 3 |
| Čelić | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_Celic.pdf) | 3 |
| Doboj Istok | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_Doboj_ISTOK.pdf) | 1 |
| Gračanica | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_GRACANICA.pdf) | 4 |
| Gradačac | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_GRADACAC.pdf) | 5 |
| Kalesija | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_KALESIJA.pdf) | 3 |
| Kladanj | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_KLADANJ.pdf) | 5 |
| Lukavac | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_Zavoda_-_Lukavac.pdf) | 5 |
| Sapna | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_SAPNA.pdf) | 3 |
| Teočak | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_TEOCAK.pdf) | 2 |
| Tuzla | [Registar](https://bastina.ba/wp-content/uploads/2021/04/Registar_dobara_Tuzla.pdf) | 5 |
| Živinice | [Evidencija](https://bastina.ba/wp-content/uploads/2024/01/Evidencija-dobara-ZIVINICE.pdf) | 5 |

Tuzlanski PDF obuhvata samo dobra **I kategorije**. Srebrenik nema povezan dokument. Lukavac nema prednost nad važnijim odredištima (korisnik).

### Kako nastaviti pronalaženje

1. **Po nadležnosti:** nacionalni zavod ili ministarstvo, zatim regionalni zavodi, gradski muzeji i službe. Iz menija i sadržaja odmah izvući sve veze.
2. **Prvo zbirni kanali:** biblioteke zavoda, CKAN, portali prostornih planova i službena glasila, pa ciljana pretraga po domenu.
3. **Na jeziku izvora, latinicom i ćirilicom:** Srbija/BiH/CG „evidencija“, „registar“, „studija zaštite“, „ratni memorijali“, „spomenici NOB/NOR“; Hrvatska i „konzervatorska podloga“, „memorijalna baština“, „javna plastika“, „Evidencija komunalne infrastrukture“; Slovenija „strokovne zasnove“, „memorialna dediščina“, „Varstvo spomenikov“; Makedonija „регистар на меморијални споменици“, „спомен обележја“, „отворени податоци“; Kosovo i „trashëgimi kulturore“, „inventar“, „lapidar“, „Lufta Nacionalçlirimtare“; Italija „catalogo“, „scheda“, „monumenti ai partigiani“, „Resistenza“, „lapidi“.
4. **Proveriti stvarni dokument:** izdavača, datum izdanja i terena, teritoriju i nekoliko kartona. Link na `.pdf` može vratiti zaštitnu HTML stranicu, a najava studije nije studija.
5. **Meriti po podatku:** parcela ili granica kompleksa nije tačka skulpture; prvobitnu godinu odvojiti od obnove i premeštanja; stanje vezati za datiran nalaz.

| Država | Sledeće ustanove i oblasti |
|---|---|
| Srbija | Zavodi za Beograd i Vojvodinu, zatim Kragujevac, Kraljevo, Valjevo, Smederevo, Niš i jug/istok. |
| Hrvatska | Konzervatorske službe i muzeji Zagreba, Karlovca, Siska, Rijeke, Istre, Osijeka/Slavonije i Dalmacije. |
| BiH | Sarajevo, Mostar/Hercegovina, Banja Luka/Krajina, Bihać/USK, Zenica i srednja Bosna. |
| Slovenija | Regionalne jedinice ZVKDS, samo elaborati koji dopunjuju RNPD. |
| Crna Gora | Podgorica, Cetinje, Nikšić, Kotor, Bar/Ulcinj i sever; elaborati Uprave za zaštitu kulturnih dobara. |
| Makedonija | Skoplje po opštinama, Bitolj, Tetovo/Gostivar, Ohrid/Resen, Veles, Štip/Kočani i Strumica. |
| Kosovo | Regionalne ustanove i muzeji za Prištinu, Prizren, Peć, Mitrovicu i Gnjilane. |
| Italija | ERPAC i lokalne ustanove Trsta, Gorice i Udina. |

## Gde su lokalne datoteke

Preuzeti izvori su u **`izvori/`**, van gita: knjige, registri, skenovi, OCR i sačuvani odgovori. Pre novog preuzimanja proveriti [pregled lokalnih kopija](../izvori/README.md); `izvori/KONSOLIDACIJA.json` povezuje stare putanje sa novim. Stručne evidencije su u `izvori/pretrage/strucne-evidencije-2026-10-21/` i `izvori/pretrage/novi-registri-2026-10-22/`, a leskovačka studija u `izvori/pretrage/preostali-opisi-2026-10-21/leskovac.pdf`. Obrađeni prepisi su u `data/knjige/`.

## Registri i OSM

| Izvor | Obrađeno | Ostaje / kada ponoviti |
|---|---|---|
| [Center for Jewish Art, Hebrew University — Holocaust Memorial Monuments](https://cja.huji.ac.il/hmm/browser.php?id=40125&mode=set) | Samo karton 40125, Mirogoj | Drugi konkretni memorijali; proveriti identitet, GPS i datum. |
| OSM, `spomenici_osm.json`, `biste_osm.json`, `tri_vrste_osm.json`, `brigade_osm.json` | Izdvojeni kandidati; obim poslednja dva nije sačuvan | Novi OSM podaci ili konkretan nejasan objekat. |
| OSM Srbija, Kosovo, S. Makedonija i Slovenija, `izvori/osm/{RS,XK,MK,SI}-spomen-obelezja.json` | Svi objekti sa pomenom NOB-a dalje od 250 m od naših zapisa | Novo preuzimanje. Kosovo nije u srpskom izvozu; okviri XK i MK obuhvataju i susedne države. OSM čvor streljanim partizanima na Zlatiboru je 2,7 km od našeg zapisa. |
| Slovenački RNPD, CSV sa podatki.gov.si | Izbor NOB iz „memorialna dediščina“ i sve dostupne fotografije | Nov izvoz ili dokaz za izostavljena nejasna dela i autore parkova. |
| Popović-Žuma, *Spomenici NOB i revolucije SR Srbije 1941–45* ([PDF](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf)) | Ceo OCR (`izvori/knjige/popovic-zuma-1981/`), uvoz bez ploča; `popovic-zuma-1981-uvoz`, `popovic-zuma-godine-autori-2026-11-11` | Oznaka „ima“ iz uvoza nije potvrda identiteta: pre upisa uporediti vrstu i predmet iz knjige sa našim nazivom. „Projektant B. Cvetković“ (Vranje) i „Vajar S. Cvetković“ su različite osobe. [Sporni unosi](DOPUNA_PODATAKA.md#popović-žuma-sporni-unosi). |
| M. Vulović, *Spomenici i spomen-obeležja NO rata čačanskog kraja* ([deo 1](https://zbornik.cacakmuzej.org.rs/files/zbornik/3/ZRNMC_03_13.pdf), [deo 2](https://zbornik.cacakmuzej.org.rs/files/zbornik/6/ZRNMC_06_16.pdf)) | Oba dela, `izvori/knjige/vulovic-cacak/`; bez ploča | Opisi mogu dati tačnije mesto približnim zapisima. |
| M. Vulović, *… Dragačevo*, Zbornik 4 (1974), [originalni muzejski PDF](https://zbornik.cacakmuzej.org.rs/files/zbornik/4/ZRNMC_04_14.pdf) | Samo str. 276–277 (Gornji Dubac) | Ostale jedinice nisu obrađene. |
| *Putovima revolucije – Hrvatska* (1979), [PDF sa Spomenik Database](https://www.spomenikdatabase.org/_files/ugd/e73a14_7fba66f19ca54085a6c69a5894212ce3.pdf) | Ceo OCR, `izvori/knjige/putovima-revolucije-1979/` | Ne ponavljati. Svinjica nepotvrđena. |
| S. Makedonija, registar UZKN ([PDF, nov. 2024](http://uzkn.gov.mk/mk/wp-content/uploads/2024/11/REGISTRIRANO-NEDVIZNO-KULTURNO-NASLEDSTVO-2024-za-web-%D1%84%D0%B8%D0%BD%D0%B0%D0%BB.pdf); [spisak na mk.wikipedia](https://mk.wikipedia.org/wiki/Список_на_културно_наследство_на_Македонија)) | Preko wiki spiska, `uzkn-registar-makedonija` | Tačno mesto za Butel, Veles, Gostivar, Kozle i Glumovo. |
| **Saopštenja RZZSK X (1974)**, M. Sokolović, str. 245–250 ([PDF članka](https://www.heritage.gov.rs/cirilica/Download/Saopstenja/Saopstenje-X-1974/Saopstenje_X_1974_Prilog_evidenciji_spomenika_posvecenih_u_Srbiji_1941.pdf)) | Ceo NOB članak, [dokazi](../data/provere/izvori.json#saopstenja-x-1974-primena-2026-10-19) | Ostali prilozi nisu čitani. [Železnik, Topola i Vučje](LOCIRANJE_SPOMENIKA.md#beograd-vojvodina-i-srbija-otvoreno-i-razrešeno). |
| Srpski registar, data.gov.rs / opendata.geosrbija.rs; SANU „Споменици културе у Србији“ | Dobra velikog i izuzetnog značaja; sva NOB dobra već su u bazi | Samo novi sadržaj. |
| Wiki Loves Monuments Srbija (Wikidata P4245) | Ceo registar upoređen, [izveštaj](../data/provere/fotografije.json#fotografije-sketchfab-wikidata-2026-10-19) | [Prioritet 4](#prioriteti). Rodne kuće bez obeležja nisu cilj. |
| Hrvatski registar, CSV data.gov.hr | Ceo izvoz | Bez tačke su tada ostali Gornje Dubrave, Požega, Lipovljani, Noskovačka Dubrava, Kamanje i Kordun. |

## Vikipedija, Wikidata i tematski sajtovi

Vikipedijini spiskovi i kategorije su obrađeni 19–21.10.2026; ponoviti samo za nove članke ili redove. Kopije su u `izvori/pretrage/`, a razlike sa bazom u navedenim odlukama.

| Izvor | Evidencija | Otvoreno |
|---|---|---|
| [sr spisak spomenika NOB u Srbiji](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%A1%D1%80%D0%B1%D0%B8%D1%98%D0%B8) | `srwiki-spisak-spomenika-nob-srbija-2026-10-20`, `srwiki-spisak-spomenika-nob-srbija-ponovo-2026-10-21` | — |
| [sr spisak spomenika NOB u Vojvodini](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%92%D0%BE%D1%98%D0%B2%D0%BE%D0%B4%D0%B8%D0%BD%D0%B8) | `srwiki-spisak-spomenika-nob-vojvodina-2026-10-21` | — |
| [sr spisak spomenika NOB na Kosovu i Metohiji](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D0%BD%D0%B0_%D0%9A%D0%BE%D1%81%D0%BE%D0%B2%D1%83_%D0%B8_%D0%9C%D0%B5%D1%82%D0%BE%D1%85%D0%B8%D1%98%D0%B8) | `srwiki-spisak-spomenika-nob-kosovo-2026-10-21` | — |
| [sr spisak spomenika NOB u Hrvatskoj](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%A5%D1%80%D0%B2%D0%B0%D1%82%D1%81%D0%BA%D0%BE%D1%98) | `srwiki-spisak-spomenika-nob-hrvatska-2026-10-21`, `hrvatska-dileme-sr-spisak-2026-10-21` | — |
| [sr spisak spomenika NOB u Crnoj Gori](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%A6%D1%80%D0%BD%D0%BE%D1%98_%D0%93%D0%BE%D1%80%D0%B8) | `srwiki-spisak-spomenika-nob-crna-gora-2026-10-21` | Bijela Gora kod Ulcinja bez tačke. |
| [sr spisak spomenika NOB u Bosni i Hercegovini](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%91%D0%BE%D1%81%D0%BD%D0%B8_%D0%B8_%D0%A5%D0%B5%D1%80%D1%86%D0%B5%D0%B3%D0%BE%D0%B2%D0%B8%D0%BD%D0%B8) | `srwiki-spisak-spomenika-nob-bih-2026-10-20`, `srwiki-spisak-spomenika-nob-bih-dopuna-2026-10-21` | — |
| [sr spisak spomenika NOB u Makedoniji](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%9C%D0%B0%D0%BA%D0%B5%D0%B4%D0%BE%D0%BD%D0%B8%D1%98%D0%B8) | `srwiki-spisak-spomenika-nob-makedonija-2026-10-21` | — |
| [sr spisak spomenika NOB u Sloveniji](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%A1%D0%BB%D0%BE%D0%B2%D0%B5%D0%BD%D0%B8%D1%98%D0%B8) | `srwiki-spisak-spomenika-nob-slovenija-2026-10-21` | — |
| [hr Popis antifašističkih spomenika u Hrvatskoj](https://hr.wikipedia.org/wiki/Dodatak:Popis_antifa%C5%A1isti%C4%8Dkih_spomenika_u_Hrvatskoj) i šest županijskih spisaka | `hrwiki-popis-antifasistickih-spomenika-2026-10-21` | Ostalih 15 županijskih stranica ne postoji. |
| mk kategorije „Споменици од НОБ во Македонија“, „Спомен-костурници во Македонија“, „Партизански гробишта“ | `mkwiki-kategorije-nob-2026-10-21` | Udovo, Kriva Palanka i Gornji Manastirec (raniji ratovi) su van obuhvata. |
| sl kategorija „Grobišča NOB“ i pretraga naslova | `slwiki-spomeniki-nob-2026-10-21` | — |
| [sh članak „Spomenici Narodnooslobodilačkoj borbi“](https://sh.wikipedia.org/wiki/Spomenici_Narodnooslobodila%C4%8Dkoj_borbi) | `shwiki-spomenici-nob-autori-2026-10-20`, `shwiki-spomenici-nob-ponovo-2026-10-21`, `srwiki-spomenici-nob-ponovo-2026-10-21` | — |
| [sh lista antifašističkih spomenika u Zagrebu](https://sh.wikipedia.org/wiki/Lista_antifa%C5%A1isti%C4%8Dkih_spomenika_u_Zagrebu) | `shwiki-lista-antifasistickih-spomenika-zagreb-ponovo-2026-10-21` | Nesaglasan autor u Dotrščini. |
| sr kategorija „Споменици и музеји Народноослободилачке борбе“, sa svim potkategorijama | [Svi članci](../data/provere/wiki.json#kategorija-spomenici-muzeji-nob-2026-10-19) i `wiki.json`, ključevi `kategorija-*` | Bista Koste Stamenkovića (Hisar); Spomenik srpsko-makedonsko-bugarskog prijateljstva (Crnoštica; koordinata članka je pogrešna); kosturnica crvenoarmejaca na Brdu mira 1956/1962; stara grobnica u Velikom parku u Sarajevu i „Spomen-grobnica 8 narodnih heroja“ su verovatno isti objekat. Novo groblje u Banjoj Luci nije partizansko. |
| en spiskovi: [en.wikipedia: List of People's Heroes of Yugoslavia monuments in Serbia](https://en.wikipedia.org/wiki/List_of_People%27s_Heroes_of_Yugoslavia_monuments_in_Serbia), [North Macedonia](https://en.wikipedia.org/wiki/List_of_People%27s_Heroes_of_Yugoslavia_monuments_in_North_Macedonia), [BiH](https://en.wikipedia.org/wiki/List_of_People%27s_Heroes_of_Yugoslavia_monuments_in_Bosnia_and_Herzegovina) i Hrvatska | `enwiki-spisak-spomenika-heroja-*-ponovo-2026-10-21`, `enwiki-spisak-spomenika-heroja-bih-2026-10-21`, `enwiki-spisak-ww2-spomenika-2026-10-21` | — |

| Izvor | Obrađeno | Ostaje / kada ponoviti |
|---|---|---|
| [Partisan Memorials Wiki](https://www.xiwl.com/w/index.php/Main_Page) | Ceo izvor u `izvori/xiwl/`; uvoz, 12 paketa propusta, autori, godine i stanja. `autori-godine-xiwl-cela-baza-2026-11-11`, `stanje-xiwl-2026-11-11`, `provera-xiwl-upisa-2026-11-11` | [Prioritet 6](#prioriteti); preskočiti [pregledane](LOCIRANJE_SPOMENIKA.md#evidencija-provera). Metapodaci slika su u `izvori/xiwl/slike-meta.json`; slike sa `Software: Google` se ne koriste. |
| [Kladuša je naša](https://kladusajenasa.org/spomenici-nob-a/) | Svih 20 odeljaka, [ishodi](../data/provere/izvori.json#kladusa-je-nasa-poredjenje-2026-11-10) | Grobnica u Podzvizdu, pojedinačne biste, konferencijska ploča i ploča u Grahovu/Barakama. HTML i API vraćaju 406; slike traže standardni User-Agent i Referer. Nije zvanični registar. |
| [HeritagePhotogrammetry](https://sketchfab.com/HeritagePhotogrammetry), Sketchfab | Svi modeli, `data/provere/sketchfab.json` | [Prioritet 7](#prioriteti). Model nije dokaz današnjeg stanja, a autor modela nije autor spomenika. |
| [Ulice istorije (Pansej, Pančevo i Kovin)](https://uliceistorije.rs/sr/spomenici) | Nije obrađeno: [uslovi korišćenja](https://uliceistorije.rs/sr/uslovi-koriscenja) zabranjuju automatsko prikupljanje bez saglasnosti udruženja „Pansej“ | 87 spomenika sa koordinatama. [Ciljani pregled](../data/provere/odluke.json#ulice-istorije-provera-dopuna-pancevo-2026-12-23). |
| Wikidata, spomen-obeležja sa koordinatama | Upit za sedam država | Za Bor, Obrenovac, Zlatibor i Valjevo/Filipovića tačke odstupaju 1–4 km; ne prepisivati ih. |
| Narodni heroji — Wikidata i wiki kategorije | Oko 800 imena; potpunost spiska nije potvrđena | [Otvorene posvete](DOPUNA_PODATAKA.md#posvete). |
| spomenicinob.info, BiH | Svih 4.324 reda; `spomenicinob-*` i [godine](../data/provere/sredjivanje.json#godine-paket50-2026-10-19) | Samo uz novu adresu ili tačku. Proveriti izvorni red, ne samo rezultat pretrage: keširani popis ponegde ima tačniju godinu. |
| Spomenik Database | Pojedinačne stranice; od [stranica gradova](https://www.spomenikdatabase.org/skopje) samo Skoplje | Odeljak „Others of Note“ za ostale gradove: pouzdan za tačke, slabiji za godine. Čitati pojedinačno, sajt blokira brze zahteve. |
| [Hronologija izlaganja skulpture u Srbiji](https://skulptura-hronologijaizlaganja.rs/category/spomenicka-skulptura/) | Cela kategorija i imenik umetnika, [rezultati](../data/provere/izvori.json#skulptura-hronologija-2026-10-18); kopije u `izvori/skulptura-hronologija/` | Obnova na Voždovcu i Mitrićevo delo u Užicu. Veza Miše Popovića pogrešno vodi na Slavoljuba Stankovića. |
| [Spisak ULUS-a](https://ulus.rs/wp-content/uploads/2021/10/Spiskovi-novih-clanova-od-1958.pdf) | Puna imena autora, [promene](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) | Preostali nepotpuni autori. |

## Commons i fotografije

**Fotografije sa Google mapa više se ne preuzimaju** (korisnik, 20.10.2026), ni preko posredničkih sajtova. Fotografije sa potpisom „HeritagePhotogrammetry“ su sličice 3D modela; prava fotografija ih zamenjuje.

Pregledane ID-jeve i odbijene kadrove preskočiti; ponavljanje ima smisla uz bolju fotografiju ili nov izvor. Dokazi su u [`fotografije.json`](../data/provere/fotografije.json) i [`wiki.json`](../data/provere/wiki.json).

| Obrađen skup | Evidencija | Otvoreno |
|---|---|---|
| Commons, Srbija: [Commons: Monuments to the Yugoslav Partisans in Serbia](https://commons.wikimedia.org/wiki/Category:Monuments_to_the_Yugoslav_Partisans_in_Serbia), Busts in Serbia, svi gradovi | [Izveštaj](../data/provere/fotografije.json#fotografije-commons-partizani-srbija-2026-10-19), `commons-kategorije-srbija-*` | Ploče, pojedinačni grobovi i fotografije bez opisa mesta. |
| [Commons: Monuments to the People's Heroes of Yugoslavia](https://commons.wikimedia.org/wiki/Category:Monuments_to_the_People%27s_Heroes_of_Yugoslavia) | [Izveštaj](../data/provere/fotografije.json#fotografije-commons-heroji-2026-10-19) | — |
| Commons, Hrvatska: [Commons: Monuments to the Yugoslav Partisans in Croatia](https://commons.wikimedia.org/wiki/Category:Monuments_to_the_Yugoslav_Partisans_in_Croatia), World War II memorials i Busts | [Izveštaj](../data/provere/fotografije.json#fotografije-commons-partizani-hrvatska-2026-10-19), `commons-*hrvatska*` | Potomje, Kuna Konavoska, Vojakovački Osijek. Bleiburg i Gvozdansko su van obuhvata. |
| Commons, BiH: partizani, World War II memorials, Bela Crkva | [Izveštaj](../data/provere/wiki.json#commons-partizani-bih-2026-10-19), `commons-kategorije-bih-2026-10-20`, `commons-bela-crkva-2026-10-20` | Resanovci, Medeno Polje i Ržani Do; Dubica i Rudo bez lokacije. U Bileći su postolja bista prazna. |
| [Commons: World War II memorials in North Macedonia](https://commons.wikimedia.org/wiki/Category:World_War_II_memorials_in_North_Macedonia) | `commons-kategorije-makedonija-2026-10-21`, `commons-makedonija-mesta-po-kategorijama-2026-10-21` | Ploče, Pusta Kula i Vešala. |
| Commons, Kosovo i koren World War II memorials in Yugoslavia | Obrađeno 20.10.2026. | Soko 522 (dilema). |
| BiH, spomen-parkovi bez slike | [Dokazi](../data/provere/fotografije.json#fotografije-bih-parkovi-2026-10-20) | Dobojski logor upućuje na Prvi svetski rat. |
| Makedonija, zapisi iznad praga važnosti | [Dokazi](../data/provere/fotografije.json#fotografije-makedonija-2026-10-20) | Velgošti, Pokrvenik, Tri Češmi, Bituše i kuća NOB-a u Kičevu. |
| Slikovni linkovi iz Wikija | `fotografije.json`, ključevi `fotografije-paket*`, `fotografije-wiki-2026-10-18`, `fotografije-spoljne-2026-10-18*`; Commons snimci u `fotografije-commons-xiwl-2026-12-24` | Neuspešne linkove ne ponavljati bez promene uslova. |
| Galerije Partizanstva | [Više kandidata](../data/provere/fotografije.json#fotografije-partizanstvo-visestruki-2026-10-20), [galerije](../data/provere/fotografije.json#fotografije-partizanstvo-galerije-2026-10-20), [zamena Google slika](../data/provere/fotografije.json#fotografije-partizanstvo-google-2026-10-19) | [Prioritet 1](#prioriteti). Gramozna jama: obelisk nije Kalinova skulptura, a godina 1957/1967 je otvorena. |
| Geotagovane fotografije, EŠD šabloni, geosearch i napredna Commons pretraga | Sačuvani rezultati u `izvori/pretrage/` | Prinos oko 2%; ne ponavljati iste skupove. Upit oko Kraljeva (43.7113, 20.6924) nije uspeo. |
| [Spomeniki, blog Primoža Šmajdeka](https://spomeniki.blogspot.com/) | Ceo blog u `izvori/spomeniki-blog/objave.json`; `slovenija-fotografije-blog-2026-12-24` | Autori, godine i adrese za zapise sa slikom; spomenici čiji se naziv razlikuje od naslova na blogu. |
| Commons, autor [Sunce Niš](https://commons.wikimedia.org/wiki/Special:ListFiles/Sunce_Niš) | `pretrage/nis-2026-12-24/sunce.json` | Obrađena okolina Niša, Aleksinca i Kruševca. |
| Commons, serija „Wiki Šumadija“ autora Ванилица | `pretrage/kragujevac-2026-12-24/wiki-sumadija.json` | Rača, Topola, Jagodina i drugi delovi Šumadije. |

Izvorni HTTP linkovi konzulata u Vukovaru i `hajduk.free.fr` radili su kad HTTPS varijante nisu. Datum objave nije datum snimanja.

## Obrada knjiga

Čitanje knjiga A–E je završeno; F je delimično. Sirove oznake u prepisima („bez lokacije“, „sporno“) nisu današnji broj preostalih zadataka.

| Knjiga i izvor | Obrađeno | Ostaje / ograničenje |
|---|---|---|
| A — [Zagreb 1981](https://znaci.org/00003/679.pdf) | Svih 537 strana, [237 zapisa](../data/knjige/zagreb-1981.json) | Sporne adrese, identiteti i zaštitne kategorije. |
| B — [Jokić, Jugoslavija 1986](https://znaci.org/00003/920.pdf) | Svih 454 strana, [615 pomena](../data/knjige/jokic-1986.json) | Sporni pomeni; pomen nije jedinstven objekat. |
| C — [Hrženjak 2002, drugo izdanje](https://znaci.org/00003/736.php) | Svih 436 skenova, [2.724 zapisa/pomena](../data/knjige/hrzenjak-2002.json) | Šira provera opstanka je obustavljena. |
| D — [Kozina, Krapina 1966](https://znaci.org/00003/667.pdf) | Svih 50 strana, [35 zapisa](../data/knjige/krapina-1966.json) | Današnji položaj stavki bez lokacije. |
| E — [Šibenik 1980](https://znaci.org/00003/905.pdf) | Svih 471 strana, [199 zapisa](../data/knjige/sibenik-1980.json) | Devet spornih pomena. |
| F — [Trajkovski, Преглед на спомениците и спомен-обележјата во СР Македонија, 1986](https://afterart.org/wp-content/uploads/2018/09/gjorg-trajkovski_pregled-na-spomenitsite-vo-sr-makedonija.pdf) | Sken u `izvori/knjige/makedonija-1986/`; celo poglavlje spomenika i 20 grobnih jedinica | [Prioritet 3](#prioriteti) i [otvoreni parovi](LOCIRANJE_SPOMENIKA.md#makedonija-otvoreni-kataloški-parovi). Popis je uglavnom zaključen 1975. |
| [Jokić, Drvar grad-heroj 1977](https://www.spomenikdatabase.org/_files/ugd/e73a14_f171986de235469fba6dc6d9688bc8ef.pdf) | Str. 26–28; `izvori/knjige/jokic-drvar-1977/` | [Ista serija](https://www.spomenikdatabase.org/tourist-guides) ima još oko 25 neobrađenih vodiča: Bihać 1981, Jajce 1978, Kosovo 1978, Rudo, Titovo Užice, Šekovići, Kozara, Grmeč, Sutjeska, Petrova gora. Pročitati pre dopune tog grada. |
| Gradiška, SUBNOR, 2022, *Spomen-obilježja gradiškim žrtvama*, [javni PDF](https://www.gradgradiska.com/wp-content/uploads/2025/09/Knjiga-SUBNOR-B5-finalna-verzija.pdf) | `spomenicinob-redom-gradiska-2026-10-20` | Fotografije uz str. 90/91 su zamenjene. |
| [Ustanička Fruška gora, Turistička organizacija Grada Novog Sada, karta 2023](https://novisad.travel/wp-content/uploads/2024/04/Mapa-Ustanicka-Fruska-gora-LAT-2023-1.pdf) i [PDF](https://novisad.travel/wp-content/uploads/2024/12/Mapa-Ustanicka-Fruska-gora-CIR-2024.pdf) | Obe karte; [proba](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-6-elaborati) | Šematski položaji nisu tačke. Nisu nađeni: biste Đorđa Šundukovića (Zmajevac) i Sime Relića (Bešenovački Prnjavor), grob Lazara Nedeljkovića Keraše (Pletena Anta), obeležje Ignjatu Pavlasu (Pavlasov čot), spomenici na Hajdučkom bregu, Iriškom kamenu, u Krušedol Selu i Mihajlu Zaharoviću Galanovu (Stara Bingula). Spomenik u Bukovcu (br. 25) je verovatno spomen-park kod škole. |
| [Sandeva, Despot, Dimoska i Mitanoska, Analiza na kompozicijata… vo parkot Mogila – Prilep, UGD](https://eprints.ugd.edu.mk/3973/1/12.Analysis%20of%20the%20composition%20and%20decorative%20monumental%20sculpture%20in%20the%20park%20.pdf) | Svih šest strana; [dokazi](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-6-elaborati) | Autor i godina parka ne prenose se na svaku bistu. |

### Šta sačuvati pri ciljanom povratku u knjige

- **Zagreb:** Rade Končar ima više obeležja kod tvornice i u Voltinom naselju (2.1.30–32); sjedeći Moša Pijade (2.1.35, Proleterskih brigada 68) nije potvrđen par sa `zagreb-pijade`. Za 15 ploča nije pouzdano pročitana zaštitna kategorija; obične ploče ostaju van izbora. Preimenovane ulice ograničavaju lociranje po adresama iz 1981.
- **Krapina:** Jesenje iz knjige (obelisk, 1952, pred zadružnim domom) nije `cerje-jesenjsko` (skulptura, 1973). Nominativ „Nede Grdenić“ nije potvrđen; nejasni Šemnica, Krničar/str. 34 i natpis Marinaca ostaju u sirovim zapisima. Vinagora: 1946 je stradanje, 1962 podizanje. Istorijska zbirka u Krapini nije potvrđena kao današnja postavka; prvi Overpass pokušaj nije uspeo.
- **Jokić:** proveriti konkretne sporne zapise, posebno faze Kadinjače, godine Batine/Grahova, muzejske namene i generičke opise Skoplja, Tetova, Drežnice i Topole. Kapino polje je poređeno sa `niksic-aerodrom` i dopunjen je Vukajlović; 1969/1971 ostaje nerazrešeno. Osnivanje ustanove nije datum podizanja dela.
- **Šibenik:** devet spornih pomena uključuje Pisak/Dubravu, TEF u Crnici, tri objekta u Bilicama, Podorljak, Račiće, Zablaće i školsku ploču na Žirju. Autorski oblici „Alojz Kogavšek“ i „Stevo Bodnarev“ nisu proširivani. Vodice 1965/1971 i monolit/park Šubićevac 1961/1962 nisu izjednačeni. `natpisPotpun: false` nije ceo pročitan natpis.
- **Hrženjak:** štampana strana 346 nedostaje; skenovi 23/24 ponavljaju str. 1, 118/119 str. 95, do štampane 345 pomeraj je +24, a od skena 370/str. 347 +23. Indeks je na skenovima 377–414, dodatak 419–436; koristiti stvarni `scanBroj`. Iz indeksa je izdvojeno 2.119 redova naspram uvodnih 2.120; razlika nije razrešena. Dodatak sadrži 39 ispravki, uključujući Makarsku i Ivana Ribara; stanje glavnog teksta ne prenositi bez dodatka.

Lastovo ima dokaz opstanka iz 2014. Posedarje i Pijavičino imaju protivrečne istorijske nalaze.

## Literatura za spomen-groblja

[Strategija i otvoreni slučajevi](LOCIRANJE_SPOMENIKA.md#spomen-groblja-strategija-dobavljanja-podataka). Kopije su u `izvori/knjige/groblja-literatura/`.

| Izvor | Pročitano | Korist i ograničenje |
|---|---|---|
| S. Tihić, „Dovršena akcija na poslovima terenske evidencije…“, *Naše starine* XIV–XV, 1981, str. 253–256 — [PDF Zavoda / FMKS](https://fmks.gov.ba/wp-content/uploads/2025/07/Nase-starine-14-15.pdf) | Ceo članak | Zbirni pregled 176 grobalja i 300 grobnica, bez pojedinačnog kataloga; putokaz ka kartonima Zavoda. |
| A. Čusto, „Kolektivna memorija grada – Vječna vatra i Spomen park Vraca“, *Historijska traganja* 1, 2008 — [institucionalni PDF](https://iis.unsa.ba/wp-content/uploads/2019/02/historijska_traganja_1.pdf) | Sažetak i str. 117 | Prenos kosturnice iz Velikog parka na Vraca. |
| Š. Bešlagić, *Naše starine* V (1958) — [PDF FMKS](https://fmks.gov.ba/download/zzs/1958/7-1958.pdf) | Ceo članak | Jajce je pokriveno; barake Vrhovnog štaba obnovljene 1948. i uklonjene oko 1953. |
| *Naše starine* XIII (1972) | Sadržaj | Nema upotrebljivog kataloga grobalja. |
| E. Duranović i H. Karčić, [Memorijalizacija zločina nad Bošnjacima Jajca, Jezera i Šipova](https://www.iitb.ba/wp-content/uploads/2017/09/MEMORIJALIZACIJA-ZLO%C4%8CINA-NAD-BO%C5%A0NJACIMA-JAJCA-JEZERA-I-%C5%A0IPOVA.pdf), 2017 | Str. 341–342 i 381 | Tačke za Divičane i Vinac nisu potvrđene. |
| [Službeni glasnik Dervente 5/2013](https://arhiva.derventa.ba/derventa/public/00000003351%20lat.pdf) | Trag kosturnice u Kalenderovcima, k.č. 1785 | Parcela nije tačka; razlikovati kosturnicu iz 1953. i grobnicu iz 1974. |
| [Popis Foče](https://www.spomenicinob.info/foca) i [regionalni vodič Sutjeske](https://www.spomenikdatabase.org/sutjeska-monuments) | Relevantni odeljci | Ostaju Rataj, Ocrkavlje, Zavait/Humić i Tjentište. |
| [Muzej Kozare: Urije](https://muzejkozare.org/lokacija-urije/) | Identitet grobnice na jevrejskom groblju | Nije partizansko groblje preko puta. |

## Crna Gora

**Žetva je zatvorena po odluci korisnika.** [Identiteti i sačuvani tragovi](LOCIRANJE_SPOMENIKA.md#crna-gora-identiteti-i-sačuvani-tragovi); kopije u `izvori/cg/`.

| Izvor | Obrađeno | Ostaje / ograničenje |
|---|---|---|
| [Registar Herceg Novog, 2016](https://www.hercegnovi.me/downloads/Kultura/REGISTAR%20SPOMEN%20OB%20O%20HN.pdf) | Svih 64 upisa (`herceg-novi-registar.json`) | Baošići. |
| [Studija zaštite kulturnih dobara Opštine Herceg Novi, 2018](https://www.hercegnovi.me/files/plans/studija%20KD%20OHN_mape%20POTPISANO20192019%20%281%29.pdf) | Kartoni 67–89 (`herceg-novi-studija-zastite-spomen-obiljezja-2026-10-21`) i [uzorak ostalih](../data/provere/lociranje.json#herceg-novi-studija-uzorak20-2026-11-10) | Uzorak ne opravdava dalju obradu. |
| [Danilovgrad 2017, Šaletić i Knežević (priredili)](https://www.spomenikdatabase.org/_files/ugd/e73a14_0bc2984a2f72446b9f40641ff26a558f.pdf) | Svi naslovi, bez ploča; [izveštaj](../data/provere/lociranje.json#lociranje-danilovgrad-2026-10-18) | Zapisi bez lokacije. |
| [Registar Budve, 2014/2015](https://api.budva.me/media/files/PDF/Informacije/spomen_obiljezja-2023.pdf) | Svih 29 upisa | Nema fotografija; 2023 u URL-u nije datum popisa. |
| [EXPEDITIO, Spomenici II svjetskog rata u Crnoj Gori](https://www.shop.expeditio.org/wp-content/uploads/2020/06/KNJIGA-NOR-za-sajt.pdf), 2020 | Odlomak od 17 strana | Cela knjiga nije pribavljena. |
| [Plan razvoja MZ Vražegrmci, nacrt 2023](https://mzvrazegrmci.me/wp-content/uploads/2023/12/Plan-Razvoja-MZ-Vrazegrmci-za-stampu.pdf) i [Danilovgrad: program privremenih objekata 2025](https://s3.eu-central-1.amazonaws.com/danilovgrad-media/files/1741938942-program-privremenih-objekata-2025.pdf) | Ciljano, str. 15 i karta na str. 195 | Plan nije potvrda izvršenih radova; simboli karte nisu tačke. |
| [Spomenici – Partisan Memorials Wiki, Danilovgrad](https://www.xiwl.com/w/index.php/Danilovgrad) | 43 stranice | Kosturnice, Bare Šumanovića, Bandići i Pažići imaju procenjene tačke. |
| [Narodni heroji Crne Gore, katalog](https://www.narodniheroji.me/index.php/istrazi/spomenici) | Svih 115 zapisa | Većina tačaka su centri opština. |
| [Knightlab StoryMap, mapa NOB](https://uploads.knightlab.com/storymapjs/d68e44a5a6fd5fe5aa97d31f7b027ae3/mapa-spomenika-narodnooslobodilacke-borbe/index.html) | Svih 28 tačaka | Tačke su približne; Stravče nepotvrđeno. |
| [Tragovima maršala, Crna Gora](https://tragovimamarsala.rs/crna-gora/), [CdM forum „Spomenici NOB“](https://forum.cdm.me/showthread.php?203141-Spomenici-Narodnooslobodila%C4%8Dke-borbe/page2) | Svi crnogorski spomenici | — |
| OSM (`izvori/osm/cg-spomen-obelezja.json`), Commons kategorije i Google mape (32 mesta) | Završeno | Većina OSM objekata nema ime. |
| [Facebook „Spomenici NOB u Crnoj Gori“](https://www.facebook.com/spomenicinobucrnojgori/) | Dostavljene objave, ne cela arhiva; fotografije u `izvori/cg/facebook/` | [Odbijene godine](DOPUNA_PODATAKA.md#godine). |
| Park zaslužnih Pljevljaka, Pljevlja | Pregledano | Više epoha; nije NOB skup. |
| Registar spomen-obilježja Podgorice, knjiga II (2015–2018), `http://stari.podgorica.me/wp-content/uploads/2018/12/REGISTAR-spomen-obilje%C5%BEja-knjiga-II_2015-18.-g..pdf` | Nije pročitan: server i Internet Archive nisu odgovarali 24.12.2026. | Najbolji poznat izvor za podgoričke biste i ploče bez lokacije; probati ponovo ili tražiti kopiju od Glavnog grada. |

## Akademski portali i regionalni katalozi

Objavljivanje na akademskom portalu ne potvrđuje recenziju ili tačnost svakog podatka. Kopije su u `izvori/knjige/`, osim gde je navedeno. Ploče nisu unošene.

| Izvor | Obrađeno | Ostaje / ograničenje |
|---|---|---|
| L. Šakaja i I. Crljenko, **Periferni gradski tekst**, 2017 — [ResearchGate, autorski puni tekst](https://www.researchgate.net/publication/322004578_Periferni_gradski_tekst_Ulicno_nazivlje_i_spomenici_zagrebacke_Dubrave_u_semiotickoj_perspektivi), [Hrčak PDF](https://hrcak.srce.hr/clanak/282005) | Deo o spomenicima Dubrave | Bista Janka Gredelja i spomenik Dubrave su upisani bez tačke. |
| M. Šimunković i D. Delač, **Sjećanje je borba** (Zagreb, 2014) — [Academia.edu](https://www.academia.edu/49450889/Sje%C4%87anje_je_borba_Spomen_obilje%C5%BEja_Narodnooslobodila%C4%8Dke_borbe_i_revolucionarnog_pokreta_na_podru%C4%8Dju_grada_Zagreba) | Ceo katalog, `dopuna-zagreb-2026-12-23` | Crven naslov znači da obeležje postoji, crn da je uklonjeno. Kućni broj je tačno, a ulica, groblje i naselje približno. |
| M. Šimunković, **Naslijeđe revolucije** (Zaprešić, 2019), `zapresic-naslijede-revolucije/` | Svih 45 obeležja | Ruševno stanje spomenika u Luci nije upisano, jer vodič nema javni link. |
| J. Nedić, **Spomenici NOB na području Baranje**, 2022 — [puni PDF](https://mab.hr/wp-content/uploads/2023/09/spomen-6x-0610-2022-2.pdf) | Sve jedinice, [nastavak](../data/provere/izvori.json#baranja-2022-nastavak-2026-10-18) | Ploče u Zelenom Polju; Zmajevac/Petrik (nesaglasno stanje); skinute ploče iz Luča i Novog Nevesinja. |
| M. Anđelković, **Spomeničko nasleđe dimitrovgradskog kraja**, 2023 — [puni PDF](https://scindeks-clanci.ceon.rs/data/pdf/0554-1956/2023/0554-19562348073A.pdf) | Svih 16 obeležja, [ograničenja](../data/provere/izvori.json#dimitrovgrad-2023-2026-10-19) | Gojin Do (godina), Senokos, nestala Kamenica. |
| J. Raković, **Memorijalni spomenici NOB-e u Rijeci i okolici**, 2015 — [institucionalni fajl](https://repository.ffri.uniri.hr/theses/ffri%3A53/show-file/0) | Jednoznačni redovi tabela 1, 6 i 7 | Kolone tabele 7 su ispremeštane: Cernik (Ivo Lola Ribar), Krnjevo 1952. i 1986, Torpedo. Bista i spomenik Marka Lenca bez tačke. |
| UABA Liburnije, [galerija](https://uaba-liburnije.com/spomenici/) | `izvori/pretrage/rijeka-2026-12-24/uaba/` | Bez tačke: Grdi žleb, bolnica „Ljubica“ u Vodičkim grižama i spomenik kraj Pećine. |
| J. Kraljic, **CroatianHistory.net**, [deo 1](http://www.croatianhistory.net/kraljic/kraljic_ChapterOne_PartOne.html) i [deo 2](http://www.croatianhistory.net/kraljic/kraljic_ChapterOne_PartTwo.html) | Rijeka i okolina | Ostatak županije nije pregledan. |
| T. Kosanović, **Kultura sjećanja Gorskog kotara**, 2016 — [trajna poveznica](https://urn.nsk.hr/urn:nbn:hr:186:328719) | Glavni spomenici | Bez tačke: Javornica, diverzija kod Moravica, bista Ivanke Trohar. |
| N. Starčić, **Antifašistički spomenici na području Vodnjanštine**, 2023 — [trajna poveznica](https://urn.nsk.hr/urn:nbn:hr:186:974771) | Svih sedam spomenika | Bez tačke: Dom mladih u Vodnjanu, Spinuza, Barbariga. |
| M. Kolumbić i M. Petrić, **Spomenici NOB-e na otoku Hvaru**, 1982 — [Hrčak](https://hrcak.srce.hr/126460) | Sve osim ploča, `hvar-ppoh/` | Svirče 1981/1982; bista Đurina u Gdinju (ime nejasno). |
| A. Glavičić, **Sjećanja u kamen uklesana I–III** (Senj) — [I](https://hrcak.srce.hr/137716), [II](https://hrcak.srce.hr/clanak/201390), [III](https://hrcak.srce.hr/128313) | Sve osim ploča, `senj-glavicic/` | Piramida u Krivom Putu (1952) je možda srušeni zapis iz Hrženjaka. Jablanački Alan bez tačke. |
| M. Balić, **Spomenici… na području općine Osijek** (oko 1987) — sken od korisnika, `osijek-balic/` | Sve osim ploča | Javnog primerka nema. Koprivna bez tačke. |
| B. Duranci, **Spomenici revolucije u Vojvodini**, 1988 — [PDF](https://skulptura-hronologijaizlaganja.rs/h-content/uploads/1988/05/Bela-Duranci-Spomenici-revolucije-u-Vojvodini-1988-hronologijaizlaganja.pdf) | Svih 30 spomenika | Razlike u godini: Novi Kneževac 1964/1965, Adaševci 1987/1988, Ruma 1975/1971, novosadsko groblje 1984/1987. |
| V. Puškar, **Javni spomenici… u novosadskoj opštini** (1994) i **Spomenici u Novom Sadu** (2014) | Nije nađen digitalni primerak | **Otvoreno:** biblioteka ili sken; tačna mesta, autori i godine za grad i prigradska sela. |
| Forum vojvodina.cafe, [Naša spomen-obeležja](https://www.vojvodina.cafe/showthread.php/10753-Naša-spomen-obeležja) | Okolina Novog Sada | Ostala mesta u Vojvodini. |
| V. Vuklis, istorija spomenika Banjaluke, 2024, [PDF](https://hrcak.srce.hr/file/477106) | Biste i sudbina spomenika posle 1990. | Karte 20 obeležja u dodatku. |
| *Ratna kronika Splita 1941–1945*, [spomen-obilježja](https://ratnakronikasplita.vedra.hr/prilozi/spomenici) | Spomenici, poprsja, mozaici i reljefi | 75 spomen-ploča. |
| Kino klub Split, [karta antifašističke ture](https://kinoklubsplit.hr/wp-content/uploads/2024/08/Mapa-ture.pdf) (2024); E. Šegvić, „Kip“, 2007, [PDF](https://hrcak.srce.hr/file/100080) | Ciljano, Split | — |
| [Partizansko spomen-groblje](https://partizansko.info/), Mostar | Mesto, stanje i datumi bista | Biografije boraca. |
| Turistička organizacija Kragujevca, [spomenici](https://gtokg.org.rs/spomenici) | Svi NOB spomenici | — |
| EXPEDITIO, [procena posleratnih spomenika na Kosovu](https://issuu.com/expeditiokotor/docs/individual_assesment-kosovo-eng) (RCC, 2019) | Nije pribavljen | Analize spomenika u Mitrovici, Prištini, Kosovu Polju i Štrpcu. |
| S. Horvatinčić: *Stepenice bez završetka* (Dotrščina); *Formalna heterogenost…* (2011); *Footprints of Resistance*; *Memorial Sculpture and Architecture* (MoMA 2018) — `literatura-horvatincic/` | Dostupno | Ciljano za autore i godine; nema kataloga. |
| *Žena nakon borbe*, u *Pojavnost moderne skulpture u Hrvatskoj* | Slab OCR | Autorke spomenika; nizak prioritet. |
| A. Bede, **Visions and Narratives… Socialist Vojvodina**, 2024, [DOI](https://doi.org/10.61892/AGG20240290B) — `vojvodina-bede-2024/` | Dostupno | Vojvođanski kompleksi; ciljano za autore i godine. |

## Održavanje evidencije

Posle rada izmeniti postojeći red: šta je obrađeno, šta ostaje i kada ponoviti. Prinosi i tok prolaza idu u `data/provere/`, ne ovde. Izvor bez preostalog posla ukloniti iz [prioriteta](#prioriteti).

Postupci pretrage, mrežni limiti, fotografije i provera knjige su u [skilu žetve](../.claude/skills/spomenici-zetva/SKILL.md) i njegovim [referencama](../.claude/skills/spomenici-zetva/references/pretrage-i-fotografije.md).
