# Pravila za fotografije

Fotografija se uvek kopira kod nas, nikad samo link (korisnik, 2026-10-17); original se ne čuva. Format, polja i slike „Nekad“ su u [standardu](../../spomenici-zetva/references/standard.md#slike).

## Izbor i upis

- **Spomenik se ne dodaje bez fotografije ako ona postoji** (korisnik, 2026-10-17). Prvo se traži slobodna, pa dolazi [neslobodna](#neslobodne-slike).
- **Bira se najbolja slika, ne prva upotrebljiva** (korisnik, 2026-12-29): slike nose aplikaciju. Otvori stranu cele kategorije u pregledaču i pogledaj sve sličice odjednom; naziv fajla ne govori kakva je slika. Dve-tri najbolje uporedi u punoj veličini i umanjene na [širinu za upis](../../spomenici-zetva/references/standard.md#slike). Sliku koju je predložio korisnik uvek uvrsti u poređenje. Na kraju pogledaj sve slike celine jednu do druge i zameni najslabije.
- **Dobra slika:** spomenik je ceo, ničim zaklonjen, osvetljen i dovoljno velik u kadru, a okolina pokazuje gde stoji. Grafiti nisu razlog za odbacivanje (korisnik, 2026-10-21).
- **Odbacuje se:**
  - fotografija bez vidljivog spomenika (pejzaž, zgrada, crkva, automobil, životinje), kolaž i drugo mesto;
  - fotografija na kojoj se u prvom planu vide lica ljudi (korisnik, 2026-12-30); ljudske figure u daljini su u redu, a kad isečak skloni lice i ostavi ceo spomenik, uzima se isečak;
  - natpis koji pokazuje drugi rat, npr. ploča udruženja solunskih dobrovoljaca.
- **Pregled u montaži** prolazi svaka nova fotografija: `magick montage -label '%t' <fajlovi> -tile 5x3 -geometry 220x165+3+3 pregled.png`.
- Prazno nebo i višak se seku pre umanjivanja, a podatak o isečku ide u evidenciju fotografije (korisnik, 2026-12-31). Zatim ide [zajednička obrada](../../spomenici-provera/SKILL.md#obrada-novih-slika).
- **Posle nalaska slike proveri vrstu** (korisnik, 2026-12-28): uporedi ono što se vidi sa [definicijama vrsta](../../spomenici-zetva/references/standard.md#vrsta) i odmah ispravi `vrsta`, u oba smera, a po potrebi i naziv.
- **Fotografija spomenika koji nemamo** dovoljan je povod za nov zapis (korisnik, 2026-10-19), makar bez lokacije, sa nazivom i mestom iz opisa ili kategorije. Svaka bista i svaki spomenik dobija svoj zapis (korisnik, 2026-12-28), i kad stoji na grobu, u groblju ili u kompleksu koji već imamo, uz polje `celina`. Obična ploča i grob samo sa nadgrobnom pločom su ispod praga.
- **Prioritet dopune** (korisnik, 2026-10-20): umetnička dela i sadržajne celine imaju prednost, po [pragu za fotografije](../../../../docs/IZVORI.md#prioriteti). Ne prelazi automatski na niže vrste kad se iscrpe važnije.
- Dokaz opstanka može ostati samo veza u izveštaju; ne objavljuje se svaka pregledana fotografija.

### Neslobodne slike

- **Commons je podrazumevani izvor** (korisnik, 2026-12-26), i za glavnu sliku i za `poredjenje`, pa slobodni fajlovi na sh, sr, hr i en Vikipediji.
- **Slika bez slobodne licence je privremena** (korisnik, 2026-12-29), sa bilo kog sajta: samo za spomenik bez slike, kad slobodne nema, u maloj rezoluciji i uz navođenje izvora. Nepoznata licenca nije prepreka, ali nejasno poreklo (čija je, koji objekat prikazuje) razreši pre upisa.
- **Menja je samo slobodna**, nikad druga neslobodna, ni kad je bolja. Postojeće se ne menjaju masovno, nego na zahtev korisnika ili usput.
- **Tuđi žig ili potpis na samoj fotografiji** (korisnik, 2026-12-29): slika se ne objavljuje, ni kad se žig iseče. Izuzeci su slika čiju slobodnu licencu potvrđuje strana fotografije i slika koju korisnik izričito odobri: neisečena, sa malim potpisom u uglu i istim imenom u `slikaPotpis`, a u `fotografije-otvoreno` sa poljem `privremena`. Žig agencije ili prodavnice slika, žig preko cele slike i „All rights reserved“ ne dolaze u obzir.
- **Sličica 3D modela** („HeritagePhotogrammetry, CC BY 4.0“) je zamena dok nema prave fotografije (korisnik, 2026-10-19).

### Potpis i izvor

- **slikaPotpis** je „Autor, licenca“, a bez poznate licence „Autor, izvor“ (npr. „Autor, Flickr“); kad je ime autora poznato, uvek stoji prvo (korisnik, 2026-12-28). Kod prenetih slika autora potraži u polju galerije, metapodacima i, po nazivu fajla, na Commons-u.
- **slikaIzvor** je strana sa koje je baš ta fotografija (korisnik, 2026-12-29): strana fajla na Commons-u ili lokalnoj Vikipediji, strana fotografije na Flickr-u ili Google mapama, članak na drugom sajtu. „Wikimedia Commons“ se ne upisuje bez strane fajla. Kad se zna samo da je sa Imgura, potpis je „Imgur“, a link njena adresa tamo.

### Google mape

- **Jesu izvor fotografija kad je autor naveden po imenu** (korisnik, 2026-12-30): to su ljudi koji telefonom slikaju spomenike i vole kad ih neko prenese. Bez pročitanog imena slika se ne uzima. Važi pravilo za [neslobodne slike](#neslobodne-slike).
- U `slikaPotpis` ide samo ime autora, bez naziva sajta, a u `slikaIzvor` link na fotografiju ili mesto.
- **Snimak ulice:** prednost ima fotografija posetioca; kad nje nema, privremeno se uzima isečak snimka na kome je spomenik ceo i nezaklonjen (korisnik, 2027-01-01), sa potpisom „Street View“ i linkom na taj snimak. Pogledaj i starije datume.
- Za ranije slike sa potpisom „Google Maps“ autori se ne traže bez novog naloga.

### Facebook grupa „Partizanski spomenici“

Potpis je samo ime i prezime autora objave, bez naziva grupe, osim kad objava navodi drugog autora ili licencu; kod anonimne objave potpis je „Partizanski spomenici“ (korisnik, 2026-12-30). U `slikaIzvor` ide link na fotografiju u objavi. Konačan oblik potpisa korisnik bira kasnije, pa se autor uvek čuva.

## Identitet

Proveri natpis, oblik i okolinu konkretnog objekta. GPS, ime fajla, kategorija i opis slike služe samo kao kandidati.

- **Ime nije dovoljno:** isti heroj ima biste u više mesta. Mesto mora biti u opisu ili natpisu, ili se slika slaže sa tačkom.
- Pre upisa uporedi sa drugim našim bistama iste ličnosti; slika možda pripada zapisu koji je već ima.
- Ime u nazivu fajla je često u genitivu, bez dijakritike i sa nadimkom („Grob Mase Ibrahimpasica“ je grob Mahmuta Ibrahimpašića Maše): ličnost potvrdi natpisom, pa tek onda napiši naziv.
- Portret heroja i rodna kuća nisu slika biste.
- **Studijski snimak rada istog vajara** nije dokaz da je to postavljena bista. Upisuje se samo kad korisnik to naloži, uz rečenicu u opisu da istovetnost nije potvrđena (korisnik, 2026-12-28).
- **Blizina GPS-a** ne potvrđuje identitet: mogu biti crkva, drugi rat ili susedno delo u parku.
- **Naslov i kategorija na Commons-u umeju da pogreše:** fotografije „Споменик на НОБ во Избишта“ imaju natpis o borbi 1903. i Ilindenskom ustanku. Odbačeni par i razlog sačuvaj, da se pogrešan trag ne ponavlja.
- **Jedna fotografija na dva zapisa** ispravna je samo kad se na njoj vide oba spomenika. Inače je dodeljena pogrešnom susedu ili su zapisi duplikat: uporedi nazive, natpis i tačke, pa ukloni sliku ili spoji zapise.

## Tačka sa fotografije

- **GPS fotografije je tačka snimka, ne objekta.** Kategorija fajla (npr. „AVNOJ Museum, Jajce“) i adresa iz izvora potvrđuju mesto; [kad je dovoljna za tačku spomenika](../../spomenici-zetva/references/lociranje.md#dovoljna-preciznost).
- Stvarne `GPSLatitude` i `GPSLongitude` nisu isto što i sam `GPSVersionID`, koji ne daje položaj.
- **Nezavisnost:** isti GPS prepisan sa Commons-a na drugi sajt ili Wikidatu nije drugi dokaz, a više slika istog autora sa istom tačkom nije više merenja.
- Za grupu slika koristi zbirni upit za koordinate, opis i metapodatke, pa preuzmi samo potrebne.
- Potvrda objekta i namene odvojena je od potvrde tačke i današnjeg opstanka.

## Licenca i datum

- **NC i ND se računaju kao slobodne** (korisnik, 2026-12-31), jer je projekat nekomercijalan; slika se ne menja zbog toga. Prenesi punu oznaku u potpis i proveri uslove pre izrezivanja ili druge obrade.
- **Pri zameni privremene slike prvo proveri licencu njenog izvora.** Ako on potvrđuje isti kadar i licenca važi baš za njega, zadrži postojeći WebP i dopuni `slikaPotpis` i `slikaIzvor`. Izjava o licenci celog sajta važi za fotografiju samo ako je obuhvata i nema izuzetka u potpisu; u evidenciji sačuvaj i vezu do nje.
- **Preneta galerija:** njena podrazumevana oznaka ne nadjačava izvornu licencu. Partizanstvo ume da navede CC BY 4.0, a izvorni Commons CC BY-SA. Prenosi i slike sa žigom drugog sajta (Kamra, kraji.eu), gde oznaka ne važi, pa posle skupnog upisa pregledaj uglove slika.
- **Autor na strani Commons fajla može biti vajar**, a ne fotograf, naročito kod slika prenetih sa Vikipedije. Kad se ime poklapa sa autorom spomenika, fotografa pročitaj iz dnevnika prvobitnog otpremanja i ispravi `autor` u `skup.json` pre `slobodne_slike.py upisi`.
- **Datum učitavanja, izmene stranice ili `updated` nije datum snimanja.** Za Panoramax proveri `/api/pictures/<id>`, `properties.datetime`, autora i licencu, pa tek onda fotografiju iz `assets`. Ako datum snimanja nije poznat, tako ga i zabeleži; EXIF je pomoćni dokaz.
