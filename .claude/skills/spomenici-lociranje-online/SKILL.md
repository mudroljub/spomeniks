---
name: spomenici-lociranje-online
description: Metoda za nalaženje tačne lokacije spomenika pretragom na mreži kad zbirni izvori (Partisan Memorials Wiki, OSM, Partizanstvo, spomenicinob, knjige) ne daju tačku — kuće heroja, spomen-domovi, seoski spomenici, srušeni i uklonjeni. Koristi ga uvek kad treba „detaljna online pretraga“ za spomenik ili spisak spomenika bez tačne lokacije (`priblizno`), kad korisnik traži „nađi gde je“, „potraži online“, ili kad Google mape po nazivu ne nađu mesto. Dopunjuje skil spomenici-zetva (pravila prema serverima, upis, fotografije).
---

# Lociranje spomenika na mreži

Cilj je tačka na karti sa izvorom, a ne lista linkova. Pretraga se meri prinosom: koliko stavki je dobilo tačku po broju upita.

## Pre mreže

Proveri šta već imamo: `data/provere/odluke.json` (raniji tragovi) i prepise knjiga u `data/knjige/`. Moguće tačke sa slobodnih slika ispisuje `python -I alati/popisi_slika.py tacke`, prvo one sa slike koju već koristimo; to je mesto fotografa, pa se položaj potvrđuje zasebno. Zatim zbirne izvore: Partisan Memorials Wiki (stranica spomenika i stranica sela sa opisom mesta), spomenicinob.info (adresa), OSM i knjige sa linkom u `python -I alati/red.py izvori`. Opis iz njih („ispred škole“, „u zaseoku X“) je često dovoljan za OSM korak ispod.

Stranice susednih zapisa su često bolje od same stavke: wiki stranica stele „pored doma“ ili groblja „ispred škole“ daje tačku i za dom ili školu. Pre mreže proveri sve stranice istog sela, ne samo onu o traženom objektu.

Ako pojedinačni pogodak otkrije koristan lokalni popis, galeriju ili stručnu zbirku, odmah proceni i evidentiraj njenu vrednost po [pravilu prepoznavanja izvora](../spomenici-zetva/references/pretrage-i-fotografije.md#prepoznavanje-vrednog-izvora). Nemoj prevideti podatke za druge otvorene predmete; odobrena tura i njen redosled ostaju granica rada.

Za groblja, kosturnice i grupe slabo opisanih zapisa prvo traži regionalnu evidenciju ili literaturu koja pokriva više otvorenih objekata. Prati [postupak za literaturu i grobne objekte](../spomenici-zetva/references/lociranje-i-stanje.md#literatura-i-grobni-objekti): probni dokument sa mikrolokacijama ima prednost nad ponavljanjem opštih upita za svaki grob. Dostupnost i obrađenost konkretnih knjiga proveri sa `python -I alati/red.py izvori --trazi <naziv ili mesto>`.

## Odakle se zna gde je

Spomenik se retko opisuje sam; o njemu piše ono čemu je posvećen. Redom:

1. **Članak o heroju, jedinici ili događaju** na sr, hr ili bs Vikipediji (i ćirilica i latinica): „rođen u zaseoku…“, „rodna kuća je danas…“, „spomenik je podignut kod…“. Q-id i povezane strane daju i Commons kategoriju.
2. **Commons**: prvo kategorija spomenika ili kompleksa (opisi fajlova često kažu gde stoji, npr. „ispred zgrade muzeja“), pa kategorija heroja ili sela; `geosearch` oko sela je dopuna; geotag fotografije daje kandidata, a položaj samog spomenika proverava se zasebno.
3. **Lokalne vesti sa komemoracija**: „položeni vijenci kod spomen-kuće u…“, „obilježena godišnjica…“ — opština, SUBNOR/SABA, lokalni portali.
4. **Sajt opštine, turističke zajednice, registri kulturnog nasleđa** (zavodi za zaštitu spomenika, komisije za nacionalne spomenike).
5. **Google mape na jeziku i pismu mesta** (CDP, kao u skilu žetve), sa varijantama imena.
6. **Sajt i monografija ustanove** za biste u školama, fakultetima i preduzećima: raniji naziv ustanove potvrđuje vezu, a strane monografije pregledaj i kao umanjene slike (`pdftoppm`, pa `magick montage`), jer se bista često vidi samo na fotografiji, bez pomena u tekstu.

## Upiti

- Tačna fraza u navodnicima, na jeziku i pismu mesta; za Srbiju, BiH (RS) i Crnu Goru i ćirilicu.
- Varijante: padeži („Mire Popare“, „Miro Popara“), nadimak, sa i bez „narodni heroj“, staro i novo ime mesta i ulice.
- `allowed_domains` na domaće sajtove kad opšti upit vraća strane izvore; `mode: "extended"` tek kad standardna pretraga ne vrati ništa upotrebljivo.
- Nekoliko upita za istu stavku šalji u istom potezu.
- Opšta pretraga slabo nalazi lokalni sadržaj (seoske kuće heroja, spomen-domovi): i tačne fraze na ćirilici sa domaćim sajtovima vraćaju uglavnom Vikipediju. Tada pređi na brošure i knjige sa znaci.org i na zbirne izvore pre nego što trošiš još upita.
- Pročitaj najviše dva-tri najbolja izvora (WebFetch sa pitanjem o mestu), ne sve rezultate.

## Od teksta do tačke

- Pre mreže uporedi opis sa tačnim zapisima iz istog sela, i kad se zovu uopšteno („Spomenik NOB“): ista godina, autor ili stavka kataloga znači duplikat, a „u partizanskom groblju“ ili „kod spomenika“ preuzima već potvrđenu tačku. Isto ime groblja nije dovoljno: Dubica ima dve kosturnice iz 1953, na pravoslavnom i na muslimanskom groblju.
- Za celu državu skini jednim Overpass upitom škole, domove, opštine, biblioteke, parkove, crkve i naselja, pa upari lokalno. U isti upit uključi i zatvorene i neoznačene zgrade: `building=school|civic|community_centre` bez `amenity`, `disused:amenity`, `abandoned:amenity`, `was:amenity`, i nazive sa „škola“, „dom kulture“, „društveni dom“, „zadružni dom“, „mjesna zajednica“ na oba pisma. Bez njih izostaju ugašene seoske škole, a baš uz njih su spomenici. Google mape koristi samo za ono što posle toga ostane. Vrati na mapu samo ono što katalog vodi kao postojeće („Still exists: Yes“).
- Opis mesta se pretvara u objekat: škola, dom, crkva, groblje, raskršće, zaselak — jedan zbirni Overpass upit za sve stavke, zatim Nominatim za adresu.
- Ulica u prisvojnom obliku je ista ulica kao zvanični naziv u genitivu (korisnik, 2026-11-09): „Visarionova 3“ je Episkopa Visariona 3, „Pupinova“ Bulevar Mihajla Pupina. Kad Nominatim ne nađe prisvojni oblik, traži osnovu imena (sa titulom ili imenom i prezimenom) i ne beleži to kao dilemu.
- Spomenik bez lokacije koji ima fotografiju prvo uporedi sa fotografijama zapisa na mapi u istom mestu i na istoj GPS tački, i pogledaj pozadinu tih fotografija: često je isti spomenik pod drugim imenom ili stoji odmah pored. Razlika u imenu, godini ili nazivu sela ne isključuje duplikat.
- Fotografija: GPS iz metapodataka (skil žetve) i poređenje sa Street View-om/Google fotografijama mesta.
  - Seoski spomenik sa fotografijom i opisom „u centru“ ili „kod škole“ traži pregledom snimaka ulice u ugrađenom pregledaču (`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=LAT,LNG&heading=H&fov=F`), pa uvećaj sumnjivi predmet. Okolo gledaj na istom učitanom snimku: prevlačenje mišem preko širine slike okreće pogled za oko 90° i traži sekund čekanja; novo otvaranje adrese za svaki pravac samo troši vreme. Kad ga zaklanja rastinje, otvori starije snimke istog mesta i satelitski prikaz na 80 m: krupan oblik se vidi odozgo. Pregledač bez prozora (`alati/pregledac.mjs`) za Google snimke ulice javlja da ih nema i kad postoje, pa za njih koristi samo ugrađeni pregledač.
- Tačka uz hrvatski zapis bez lokacije (polje `naselje`, iz popisa S. Horvatinčić) obično je sam spomenik, a ne središte naselja: odmah otvori snimak ulice na njoj i okreni ga na sve četiri strane. Kad ga nema, pregledaj celu glavnu ulicu do oko 100 m, pa starije snimke. Spomenik u parku bez snimaka ulice često se vidi u pozadini fotografija susednog mesta na Google mapama (vežbalište, igralište).
- Kućni broj, zid ili ograda na fotografiji spomenika potvrđuju mesto na snimku ulice i kad je tačka iz popisa pomerena.
- Pre pojedinačnih pretraga otvori satelitski prikaz celog sela na Google mapama (oko 1500 m): mesta poput „Spomen Park - NOB“ vide se na mapi i kad ih pretraga po nazivu ne vrati. Kad izvor daje samo ulicu, pređi je celu na oko 250 m: mesto često nosi lokalno ime (spomen-baza u Bačkoj Palanci je „Baza Stojaković“), pa ga pretraga po našem nazivu promaši.
  - Zatim ponovi upit „Spomenik NOB“ i „spomenik“ sa zumom na središte mesta (`https://www.google.com/maps/search/Spomenik+NOB/@LAT,LNG,400m`): Google tada vraća najbliže, i ono bez ocena, a važi i za park usred grada.
  - U tekstu mesta na Spomenik Database traži i susedna obeležja, jer opisuje i ona koja nemaju svoju stranicu.
- Približan spomenik uporedi i sa slikama tačno lociranih do 5 km dalje, jer izvor često navede najbliže veće mesto.
- Tačka je tačna kad opis jednoznačno pokazuje na jedan objekat; inače se zapis samo pomera bliže i `priblizno` ostaje.
- Za potvrđen konkretan predmet u lociranom malom parku ili današnjoj ustanovi primeni [važeći kriterijum preciznosti](../spomenici-zetva/references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke): pojedinačno podnožje nije uslov. Veliki park traži uži položaj. Bliski markeri zahtevaju proveru različitih predmeta; izuzetak integriteta ne potvrđuje lokaciju drugog zapisa niti opravdava spajanje po blizini.
- Naziv mesta na Google mapama ili u OSM-u nije dokaz identiteta: pre upisa otvori fotografije mesta i uporedi natpis ili oblik, jer korisnici pogrešno imenuju mesta (grobnica iz 1915–1918. na Mirogoju nosi naziv „talijanskim borcima u NOB-u“).
- Školu, dom ili ambulantu iz opisa koje OSM nema traži na Google mapama po selu. Prihvati samo ustanovu sa imenom iz opisa ili jedinu u tom selu, i proveri kom selu pripada: najbliži rezultat često je u susednom.
  - Red pretraga: OSM zbirno, kućni broj preko Nominatima, pa Google mape. Očekuj da Google reši oko petine preostalih, uglavnom u gradovima i većim selima.
  - Odbaci pogodak kad mesto ima više škola a opis ne daje ime, kad opis kaže „stara zgrada“ i kad je pogodak u drugom delu grada (Zamet i Drenova u Rijeci). „Škola sa njegovim imenom“ prihvati samo ako današnje ime odgovara; škole su često preimenovane.
  - Zvanični spisak osnovnih škola Srbije preuzima se jednim zahtevom (`POST https://opendata.mpn.gov.rs/srv/Oo/PodaciOLOPJSON?whereC=id_ustanove%3E0`, polja `nazivLokacije`, `ulica`, `mesto`). Nema koordinate, a seoska odeljenja vodi na adresi matične škole: koristi ga da potvrdiš koja škola postoji i kako se zove, i za adresu matične škole.
- Pre spajanja po istom mestu i godini pretraži oba ID-ja u `data/provere/slucajevi.json`, `upozorenja.json` i `lociranje.json`: par je možda već ispitan i razdvojen.
- Čim vidiš spomenik, uzmi sve podatke [u jednom prolazu](../spomenici-zetva/SKILL.md#postupci-koji-rade), ne samo tačku. Naročito uporedi `vrsta` i `naziv` sa slikom: popisi sve vode kao „spomenik“, a često je to statua ili reljef.
- Svaki trag, i neuspeh sa razlogom, upiši u `data/provere/odluke.json`, da se sledeći put ne ponavlja.

## Prinos

Pre izbora i tokom ture primenjuj [pravila izbora i cene potvrde](../spomenici-zetva/references/lociranje-i-stanje.md#izbor-ture-i-cena-potvrde): broj predmeta, prag potvrđenih lokacija i praćenje neuspešnih pokušaja i utrošenog napora. Prag ne opravdava dugo istraživanje radi dostizanja procenta niti promenu kriterijuma ili imenitelja.

Posle svakih 5 pojedinačnih pretraga, odnosno završenog probnog dokumenta pri obradi literature, proveri prinos. Odvojeno broji potvrđene tačke, razrešene identitete/duplikate i kandidate. Ako nema korisnog novog dokaza, promeni pristup ili izvor; ne nastavljaj istim putem i ne predstavljaj samo preuzimanje ili čitanje kao uspešno lociranje.
