# Pretrage izvora i fotografije

Slobodne slike, njihov identitet, licenca i datum su u [skilu za slobodne slike](../../spomenici-slike/SKILL.md).

## Prepoznavanje vrednog izvora

Pojedinačni uspeh može otkriti bolji izvor za ceo skup. Pri svakom novom korisnom pogotku pogledaj da li stranica ima popis, galeriju, mapu, povezane kartone ili bibliografiju za druge naše nerešene predmete; nemoj uzeti jednu sliku i prevideti zbirku iz koje dolazi.

- **Vrednost meri prema našim prazninama:** više imenovanih objekata, fotografije sa proverljivim mestom i posvetom, konkretne adrese/parcele, autori, datumi snimaka, preseljenja i razlike između istoimenih obeležja. Jedna dobra fotografija jeste povod za procenu, ali ne dokazuje visok prinos celog sajta.
- **Razdvoji vrednost i autoritet:** lokalno udruženje, muzej, inicijativa ili stranački sajt može imati jedinstvene terenske fotografije i precizne opise. Navedi izdavača i ograničenja; ne predstavljaj ga kao zvanični registar i ne odbacuj ga samo zato što nije državni. Proveri poreklo slika i teksta: prepis istog kataloga ili prenos Google fotografije nije novi nezavisan dokaz.
- **Proveri šta je zaista novo:** uporedi sa `python -I alati/red.py izvori --trazi <naziv>` i postojećim evidencijama u `data/provere/`. Novi naziv domena, preseljeni PDF i ranije obrađen izvod nisu nova neobrađena zbirka. Ako izvor već imamo, dopuni njegov unos umesto pravljenja paralelne evidencije.
- **Zabeleži ga odmah:** u `data/izvori/evidencija.json` upiši naziv, vezu, oblast, šta konkretno može dati, datum provere, dostupan i stvarno pročitan obim, dosadašnji prinos i uslov za ponavljanje. Za još neproverenu zbirku jasno napiši „prinos neproveren“; preuzimanje nije obrada. Pojedinačne dokaze i ishode čuvaj u postojećoj tematskoj evidenciji (`data/provere/izvori.json`, `fotografije.json` ili `lociranje.json`), po pravilima zajedničkog upisa.
- **Proceni širu korist bez gubljenja reda:** u okviru odobrene obrade izvora poredi [probni uzorak](../../../../docs/IZVORI.md), ili ceo izvor ako je manji, sa mapom, spiskom bez lokacije i arhivom. Prvo važnija autorska dela i memorijalne celine; fotografije i dopune iz istog odeljka mogu se obraditi zajedno. Broj odeljaka, osoba, slika i spomenika vodi odvojeno. Registruj i ispravke i potvrde, ne samo nove markere; arhivirane predmete ne vraćaj bez dokaza.
- **Ne širi nalog zbog dobrog nalaza:** pojedinačna pretraga dopušta kratku procenu i beleženje relevantnog izvora, ali ne znači da je odobrena žetva celog sajta, prelazak na niže prioritete ili ponavljanje zatvorene grane rada. Ako šira obrada nije obuhvaćena nalogom, sačuvaj konkretan predlog; nastavi odobreni paket. Završen pregled ne ostavljaj kao budući posao.
- **Sačuvaj rezultat i granice:** razdvoji nove fotografije, lokacije, dopune, ranije već obrađene parove i nerešene identitete. Blokiran HTML ili API nije dokaz odsustva; zabeleži šta je ostalo dostupno i proverljivo. Posle uzorka nastavi samo ako donosi korisne nove podatke; neuspehe ponavljaj uz konkretan nov trag, ne istim opštim upitima.

Primer: „Kladuša je naša“ otkrivena je tokom traženja fotografije Bosanske Bojne; lokalni popis je dao i druge imenovane snimke. Pouka je prepoznati zbirku i proveriti njeno preklapanje sa bazom, a ne zaključiti da su svi lokalni sajtovi jednako korisni; aktuelni obuhvat i rezultat tog izvora ostaju u `data/izvori/evidencija.json`.

## Prvo naši podaci, zatim zbirni upit

Pre nove mrežne pretrage pogledaj obrađene izvore, otvorena pitanja i upozorenja (`python -I alati/red.py izvori`, odnosno `slucajevi` i `upozorenja`, uz `--trazi <mesto>`). Raniji nalazi su u `data/`, a izvor se ponovo preuzima samo kad ima neiskorišćen ostatak. Zabeleženi prinos pretrage pomaže izboru sledećeg postupka; ne predstavlja pouzdanost svakog pogotka.

- Ako veliki Wikidata SPARQL upit ne prolazi, suzi ga na jednu državu i potrebna polja (`?item ?coord ?tip`). `wbgetentities` šalji zbirno, uz razmak iz [pravila prema serverima](../SKILL.md#pravila-prema-serverima).
- Wikidata tačke spomen-obeležja znaju da odstupaju i nekoliko kilometara; ne prepisuj ih bez druge potvrde.
- Pre ponavljanja nekog postupka pogledaj njegov zabeleženi prinos u evidenciji izvora; postupak slabog prinosa ponavljaj samo sa novim skupom ili razlogom.
- Adrese iz starih izvora često su na kasnije preimenovanim ulicama; OSM kućni broj tada ne potvrđuje par bez starog i novog imena ulice.
- Za Overpass, kada upit po administrativnoj oblasti ne radi, probaj manji pravougaonik ili sačuvani skup; poštuj pravilo zaustavljanja i najviše jednog ponavljanja posle greške iz glavnog skila.

## Hrvatski registar: karton i geometrija

Proveren postupak u turi `izbor-deset-prag-polovina-2026-11-09`; pre novog zahteva proveri sačuvane odgovore. Prazan odgovor na upit sa numeričkim ID-jem ne dokazuje da karton ne postoji.

1. Karton: `https://registar.kulturnadobra.hr/api/kulturno-dobro/detail/<registarski-broj>`; na primer `Z-7209` ili `ROS-0226-1971.`. Polje `kulturnoDobroId` je numerički ključ, različit od registarskog broja. Uporedi naziv, opis, fotografiju i katastarsku česticu.
2. Geometrija tog kartona: `https://geoportal.kulturnadobra.hr/api/kulturno-dobro/get-geometrija-by-kd-id/<kulturnoDobroId>`. Odgovor je JSON string sa WKT geometrijom. U proverenom geoportalu izvorni koordinatni sistem je EPSG:3765; pre ponovne upotrebe proveri konfiguraciju, ne tumači metre kao geografsku širinu i dužinu.
3. Po potrebi atributna pretraga: `https://geoportal.kulturnadobra.hr/api/kulturno-dobro/atributna?id=<registarski-broj>` ili `kdNaziv=<naziv>&gradOpcina=<matični-broj>`. `Geometrija: null` u ovom odgovoru nije konačan dokaz da nema geometrije: za nju postoji zaseban poziv iz prethodnog koraka.

Sačuvaj izvorni WKT, koordinatni sistem, način transformacije i rezultat u WGS84. Proveri obuhvat na karti: mala određena memorijalna celina može biti dovoljna po korisnikovom kriterijumu, a velika parcela zaštite nije automatski precizna lokacija spomenika. Ne tvrdi da je centroid podnožje, ulaz ili prohodna staza. Registar i stara konzervatorska fotografija nisu današnji terenski nalaz o opstanku.

## Partizanstvo: zbirni sloj, pa pojedinačni opis

- Slojevi su `https://partizanstvo.si/api/brief/partisanmemorial/` za slovenački i `https://partizanstvo.si/api/brief/croatianpartisanmemorial/` za hrvatski sloj. Brojevi preuzetih tačaka su istorija u dokumentaciji, ne očekivani današnji obim API-ja.
- Zbirni sloj uporedi lokalno sa mapom i radnim spiskom. Izdvoji NOB objekte i moguće duplikate; prag udaljenosti služi za izbor kandidata, ne potvrđuje različit identitet. Ne uvozi ceo sloj automatski.
- Za odabrane kandidate čitaj `api/full/partisanmemorial/<id>` ili `api/full/croatianpartisanmemorial/<id>`, redom, uz mrežna ograničenja glavnog skila. Proveri posvetu, opis položaja, galeriju i napomene o uklanjanju ili pogrešnim/približnim koordinatama.
- Partizanstvo ima fotografije za mnoge objekte; koristi ih za svaki naš spomenik bez slike koji ima potvrđen par. Galerija nije u `api/full` ni u HTML-u stranice, nego u `https://partizanstvo.si/api/get_images/?model_name=<sloj>&object_id=<id>` (sa kosom crtom pre `?`): `url`, `thumbnail_url`, `author`, `license` i `source` za svaku fotografiju. Početak imena fajla (npr. `2024_08_13_MK_…`) daje datum snimka i inicijale autora.
- Prihvati samo potvrđen identitet i tačku. Isti EŠD, naziv i izgled mogu razrešiti postojeći unos; nesaglasna tačka nije razlog da se postojeća koordinata zameni bez novog dokaza. Hrvatski objekat prolazi i proveru opstanka.
- Natpis, godinu i autora iz izvora upiši tek kad je i vrsta predmeta ista kao na našoj slici: u istom selu tekst ploče sa rodne kuće lako se pripiše obližnjem spomeniku, jer se poklapaju ime mesta i tačka.
- Sačuvaj odluku i razlog za svaki pregledani kandidat. Preuzeti, ali još nepročitani odgovori ostaju neobrađeni; sledeća tura prvo proverava njih i ranije odluke, umesto ponovnog preuzimanja.

## Partisan Memorials Wiki: preuzimanje i uparivanje

- Kad treba više od desetak stranica, preuzmi ceo wiki u privremeni folder: MediaWiki API, `generator=allpages` sa sadržajem, 50 stranica po zahtevu. Zaključana stranica obara ceo deo, pa je preskoči. Za jedno mesto dovoljne su pojedinačne stranice.
- Šablon `{{Spomenik` ili `{{Man-Made POI` daje `Name`, `Location` (selo), `Coords`, `Built`, `Reference` (često spomenicinob.info), a `Gmap Notes` i `Directions` kažu odakle je tačka: satelit, Street View, stara karta ili procena („Nothing indicated“, „roughly estimated“, „not traceable“).
- Par sa našim zapisom važi samo uz isto selo, istu vrstu (bista, groblje, česma, ploča, zgrada, spomenik), godinu koja se ne razlikuje i stranicu koja pripada samo jednom zapisu. Jak par: ista godina ili posebna reč naziva (osoba, jedinica, događaj). Opšti nazivi („Spomenik NOB“, „palim borcima“) bez godine nisu dovoljni ako u selu ima više takvih.
- Utvrđena tačka briše `priblizno`; procenjena tačka samo pomera zapis, a `priblizno` ostaje.
- **Preuzimanje polja (Designer, Built, Condition)** (11.11.2026): jedinstvena tačka do 50 m nije dovoljna. Pre upisa uporedi naslov stranice sa našim nazivom, vrstom i mestom; u prolazu za celu bazu 24 od 676 parova bila su pogrešna (kompleks umesto dela, drugi spomenik u mestu, ploča uparena sa česmom, spomenik iz Prvog svetskog rata). Godinu preskoči kad beleška pominje zamenu, premeštanje ili raniji spomenik, a autora kad je naveden inicijalom ili nesigurno; ime uskladi sa postojećim autorima samo kad je razlika očigledna greška kucanja ([provera](../../../../data/provere/odluke.json)).
- **Fotografije** (11.11.2026): wiki čuva slike i kad je polje `Image` prazno, pa spisak traži preko `list=allimages&aiprefix=<Mesto>` (imena prate naslov, npr. `Ludbreg_SpomenKosturnica1.jpg`, ponekad sa greškom, `SutjetskaMjestoRanjavanjaTita`). Stranice fajlova su zaključane, ali `prop=imageinfo&iiprop=metadata` radi. Poreklo određuju metapodaci: `Software: Google` znači snimak sa Google mapa i ne koristi se; `iiprop=comment` često daje tačnu vezu ka izvornoj objavi ili otkriva isečak iz Street View-a („Screenshot from google.com/maps“), koji metapodaci ne pokazuju; bez oba poreklo i autora traži preko `action=parse&page=<strana>&prop=externallinks`: spoljni linkovi strane vode na izvornu objavu (Facebook, lokalne vesti, ccn-images.hr), a ime autora se vidi na njoj i bez prijave; prefiks slike nekad je ime mesta bez razmaka (`VelikaLudina_`); sopstveni snimci autora wikija (Knoken, `NIKON COOLPIX A10` sa datumom) upotrebljivi su u maloj rezoluciji uz potpis „Knoken, Partisan Memorials Wiki“. Identitet proveri po opisu objekta na stranici, jer isti prefiks pokriva druge spomenike u mestu ([primer Petrova](../../../../data/provere/fotografije.json#fotografije-redom-xiwl-2026-11-11)).

## Proveri knjigu, ne samo opis kataloga

Pre obrade PDF-a proveri `pdfinfo`, `pdftotext -enc UTF-8 -layout` (bez `-enc UTF-8` nestaju ćirilica, ć i đ, pa natpisi izgledaju kao da ih nema u tekstu), naslovnicu, impresum i poslednju dostupnu stranu. Sadržaj koji navodi 60 strana ne dokazuje da javni PDF ima svih 60. Razlikuj sken, štampanu stranu i godinu samog dokumenta od datuma u URL-u ili rezultatu pretrage.

Autora i priređivača uzmi iz impresuma: osoba navedena „za izdavače“ nije automatski autor knjige. Pregled pronađenih izvora vodi u tematskoj belešci, sa dostupnošću punog teksta i ograničenjima; ne računaj bibliografski zapis kao preuzetu knjigu.

**Knjiga je obrađena tek kad je sa skena prepisano svako polje svakog predmeta**, i za ploče i česme: godina, autor, položaj, natpis, broj palih, datumi događaja. Uvoz samo naziva, tačaka ili fotografija ostavlja izvor „delimično“ obrađenim. Prepis prati i tabla čitljiva samo na fotografiji: njen natpis se vezuje za zapis kao i tekst strane, jer ga poređenje po tekstu preskoči.

Kad OCR ne daje pouzdan natpis, čitaj sken na najmanje 150 dpi. Fotografija natpisa ima prednost nad suprotnim štampanim prepisom; nečitka mesta označi u sirovim zapisima i ne objavljuj nepotpun natpis kao celovit. Proveri uzorak od 20 zapisa prema izvornim stranama; više od dve greške zahteva ispravku postupka i širu proveru pogođenog dela. Godina stradanja, osnivanja ustanove ili početka gradnje nije automatski godina podizanja spomenika.

Posle rada ažuriraj odgovarajući unos u [evidenciji izvora](../../../../docs/IZVORI.md#održavanje-evidencije): datum, tačno obrađen skup i vrstu posla, rezultat, preostali deo i uslov za ponavljanje. Razlikuj preuzet, delimično obrađen i završen prolaz; ako obim nije poznat, napiši to. Nemoj ponovo prepisivati ceo izvor radi nekoliko otvorenih identiteta.

## Kad knjige nema na poznatoj adresi

Mrtav ili zatvoren link nije kraj. Ovim redom, uz [pravila prema serverima](../SKILL.md#pravila-prema-serverima):

1. **Sajt autora ili izdavača**, i pod novim domenom: traži ime autora i naslov na jeziku knjige. Stari link je često vodio na goli broj servera, a autor knjigu i dalje sam objavljuje.
2. **Repozitorijum ustanove.** Strana rada u DSpace-u nudi `/bitstreams/<id>/download`, a sam fajl je na `/server/api/core/bitstreams/<id>/content`; prati preusmeravanje (`curl -L`) i proveri da je stigao PDF, a ne HTML.
3. **Internet arhiva po folderu, ne samo po adresi:** `https://web.archive.org/cdx/search/cdx?url=<sajt>/<folder>/*&output=json&collapse=urlkey` pokazuje šta je zaista sačuvano, uz tip i odgovor. Zapis sa odgovorom 301 ili 404 nije kopija.
4. **Drugi rad o istoj temi**, kad same knjige nema: članak u časopisu ili katalog o istom autoru.

Academia, ResearchGate i dokumen.tips odbijaju automatsko preuzimanje. To se ne zaobilazi: potraži isti rad na mestima iznad, a PDF koji korisnik sam preuzme obradi odmah. Iz paketa koji takav sajt napravi otvara se samo PDF, nikad priloženi program. Bibliografski zapis, prikaz ili odlomak izdavača nije kopija knjige.

Tekst starijeg makedonskog PDF-a ume da izađe latinicom sa znakovima umesto slova (`~` je č, `` ` `` ž, `{` š, `}` ć, `|` dž). Pre zaključka da knjiga ne pominje spomenike pogledaj uzorak teksta i traži i u tom obliku („spomen“, ne samo „спомен“).

## Studentski radovi

- **Najviše vrede radovi o jednom kraju i terenski popisi.** Radovi o čuvenim spomenicima i poznatim autorima uglavnom ponavljaju ono što imamo. Obrađene radove i ishode daje `python -I alati/red.py izvori --trazi "<autor, naslov ili mesto>"`.
- **PDF** se preuzima jednom u `izvori/studentski-radovi/` (van Gita) i briše posle obrade. Nalaz se beleži uz stranu, a podatak prenet iz knjige proverava u toj knjizi; dva rada sa istom tvrdnjom iz iste knjige su jedan dokaz. Nalaz iz seminarskog rada traži drugi izvor.
- **Fotografije iz radova** su bez potvrđene licence privremene i služe samo spomeniku bez slike.
- **Redosled:** sve republike i Kosovo, svi veći univerziteti; Slovenija na kraju i samo za konkretnu prazninu (korisnik, 2026-12-30).
- **Repozitorijumi:** Banja Luka `pub.unibl.org`, `eteze.unibl.org`; Srbija `phaidrabg.bg.ac.rs`, `cris.uns.ac.rs`, `phaidrani.ni.ac.rs`, `phaidrakg.kg.ac.rs`, a NaRDUS umesto PDF-a vraća stranu; Crna Gora `eteze.ucg.ac.me`; Priština `filozofiku.uni-pr.edu`; Makedonija `repository.ukim.mk`, `eprints.ugd.edu.mk`, `eprints.uklo.edu.mk`; zbirno OpenAIRE (`api.openaire.eu`), slab za ćirilicu i albanski. Ostali preko pretraživača, uz ograničenje na domen.
- **Upiti:** „spomenik“, „partizansko groblje“, „спомен-обележје“, „përmendore“, „lapidar“, „Lufta Nacionalçlirimtare“, uz mesto ili vajara.
- **Odbili zahtev 2026-12-30**, ne koriste se do korisnikovog naloga: CORE, `repozitorij.uni-lj.si` (umesto njega openscience.si), hrvatski repozitorijumi na platformi Dabar, `dspace.cuni.cz`, `mdpi.com`, `tracesofwar.com`, `ahnp.ub.uni-heidelberg.de`.
