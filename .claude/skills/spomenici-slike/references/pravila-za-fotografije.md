# Pravila za fotografije

## Izbor i upis

- **Commons je podrazumevani izvor slika** (korisnik, 2026-12-26), i za glavnu sliku i za `poredjenje`: prvo traži na Commons-u, pa među slobodnim fajlovima na sh, sr, hr i en Vikipediji. Slika sa Spomenik Database ili drugog sajta bez slobodne licence uzima se samo kad slobodne nema. Postojeće se ne menjaju masovno, nego pojedinačno, na zahtev korisnika ili usput kad se nađe slobodna slika istog spomenika iz istog vremena.
- **Sve neslobodne slike su privremene** (korisnik, 2026-12-29), jednako sa Flickr-a, Imgura i drugih sajtova: uzimaju se samo za spomenik bez slike, kad slobodne nema. Postojeću sliku menja samo slobodna; neslobodna se nikad ne menja drugom neslobodnom, ni kad je druga bolja. Slika sa žigom preko fotografije se ne uzima. Pre upisa proveri autora i oznaku licence na originalnoj strani. U `slikaIzvor` upiši vezu ka toj strani, a u `slikaPotpis` autora i oznaku licence ako je navedena, inače „Autor, izvor“ (npr. „Autor, Flickr“).
- **Prioritet dopune fotografija** (korisnik, 2026-10-20): prednost imaju umetnička dela i sadržajne memorijalne celine: `spomen-park`, `muzej`, `spomenik`, `statua`, `bista` i prethodno potvrđena sadržajna spomen-groblja sa značajnim spomenicima, skulpturama ili bistama. Obična groblja, jednostavni grobovi, `spomen-obelezje` i `spomen-ploca` ostaju niži prioritet. Postojeća vrsta `spomen-groblje` sama po sebi nije dokaz važnosti: prvo proveri da li zapis predstavlja celu memorijalnu celinu, konkretno umetničko delo ili jednostavan grob, po standardu zapisa. Ne prelazi automatski na niže vrste kada se iscrpe važnije.
- **Bira se najbolja slika, ne prva upotrebljiva** (korisnik, 2026-12-29): slike nose aplikaciju, one su ono što korisnik vidi. Pre izbora otvori stranu cele kategorije na Commons-u u pregledaču i pogledaj sve sličice odjednom; naziv fajla ne govori kakva je slika. Dve-tri najbolje uporedi u punoj veličini i umanjene na [širinu za upis](../../spomenici-zetva/references/standard.md#pravila-zapisa). Dobra slika: spomenik je ceo, ničim zaklonjen, osvetljen i dovoljno velik u kadru, a okolina pokazuje gde stoji. Sliku koju je predložio korisnik uvek uvrsti u poređenje. Na kraju pogledaj sve slike celine jednu do druge i zameni najslabije.
- Svaka nova fotografija prolazi pregled u montaži:
  `magick montage -label '%t' <fajlovi> -tile 5x3 -geometry 220x165+3+3 pregled.png`, pa pogledaj sliku.
- **Odbacuje se:**
  - fotografija bez vidljivog spomenika (pejzaž, zgrada, crkva, automobil, životinje);
  - kolaž;
  - fotografija na kojoj se u prvom planu vide lica ljudi (korisnik, 2026-12-30); ljudske figure u daljini su u redu, a kad isečak skloni lice i ostavi ceo spomenik, uzima se isečak;
  - drugo mesto;
  - natpis koji pokazuje drugi rat, npr. ploča udruženja solunskih dobrovoljaca.
- Grafiti nisu razlog za odbacivanje: nisu ozbiljno oštećenje i lako se čiste (korisnik, 2026-10-21).
- **Posle nalaska slike proveri vrstu** (korisnik, 2026-12-28): uporedi ono što se na slici vidi sa [definicijama vrsta](../../spomenici-zetva/references/standard.md) i odmah ispravi `vrsta`, u oba smera; naziv iz knjige („Spomenik…“) nije dokaz vrste. Po potrebi uskladi i naziv.
- **Obrada posle upisa:** prati [zajednički redosled iz skila provere](../../spomenici-provera/SKILL.md#obrada-novih-slika).
- **Fotografija se uvek kopira kod nas, nikad samo link** (korisnik, 2026-10-17): u `slike/spomenici/<id>.webp`, sa `slikaPotpis` i `slikaOdnos`; original se ne čuva.
- **Fotografija spomenika koji nemamo nikad se ne ignoriše** (korisnik, 2026-10-19): ona je dovoljan povod za nov zapis, makar bez lokacije, sa nazivom i mestom iz opisa fotografije ili kategorije. Izuzetak su spomen-ploče: one su ispod praga značaja. Pojedinačan grob prelazi prag samo kad ima statuu ili spomenik, a ne samo nadgrobnu ploču. Svaka bista i svaki spomenik dobija svoj zapis (korisnik, 2026-12-28), i kad stoji na grobu, u groblju ili u kompleksu koji već imamo na mapi; takav zapis dobija polje [`celina`](../../spomenici-zetva/references/standard.md#pravila-zapisa).
- **Spomenik se nikad ne dodaje bez fotografije ako fotografija postoji** (korisnik, 2026-10-17). Uzima se i kad licenca nije poznata (čitaoci novina, forum, knjiga, sajt): mala rezolucija uz navođenje izvora je poštena upotreba. Potpis je „Autor, licenca“, a bez poznate licence „Autor, izvor“; kad je ime autora poznato, uvek stoji prvo (korisnik, 2026-12-28). Kod prenetih slika autora potraži u polju galerije, metapodacima i, po nazivu fajla, na Commons-u (npr. „Čitalac Vijesti, StoryMap Mapa spomenika NOB“); bez posebnih fajlova sa licencama.
- **Slika sa tuđim žigom ili potpisom na samoj fotografiji se ne objavljuje** (korisnik, 2026-12-29), ni kad se žig iseče. Spomenik do zamene ostaje bez slike. Izuzeci su slika čiju slobodnu licencu potvrđuje strana fotografije i slika koju korisnik izričito odobri: neisečena, sa malim potpisom autora ili sajta u uglu i istim imenom u `slikaPotpis`, a u `fotografije-otvoreno` sa poljem `privremena`, da ostane u redu za zamenu. Žig agencije ili prodavnice slika, žig preko cele slike i natpis „©“ ili „All rights reserved“ ne dolaze u obzir.
- Prazno nebo i višak se seku pre umanjivanja. Podatak o isečku ide u evidenciju fotografije, a vidljivi potpis prati uobičajeni oblik za autora, licencu i izvor (korisnik, 2026-12-31).
- **Sličica 3D modela je zamena dok nema fotografije** (korisnik, 2026-10-19): slike sa potpisom „HeritagePhotogrammetry, CC BY 4.0“ su prikazi modela sa Sketchfab-a, ne fotografije. Prava fotografija spomenika ima prednost i zamenjuje sličicu modela čim se nađe.
- `slikaIzvor` je link na stranu sa koje je baš ta fotografija (korisnik, 2026-12-29): strana fajla na Commons-u ili lokalnoj Vikipediji, strana fotografije na Flickr-u ili Google mapama, članak na drugom sajtu. Kad se ne zna ništa osim da je preuzeta sa Imgura, potpis je „Imgur“, a link njena adresa tamo. „Wikimedia Commons“ se ne upisuje bez strane fajla.

## Google mape

**Facebook grupa „Partizanski spomenici“** (korisnik, 2026-12-30): potpis je samo ime i prezime autora objave, bez naziva grupe, osim kad objava navodi drugog autora ili licencu; kod anonimne objave potpis je „Partizanski spomenici“. U `slikaIzvor` ide link na fotografiju u objavi. Konačan oblik potpisa korisnik bira kasnije, pa se autor uvek čuva.

**Google mape jesu izvor fotografija kada je autor naveden po imenu** (korisnik, 2026-12-30): to su ljudi koji telefonom slikaju spomenike i vole kad ih neko prenese. U `slikaPotpis` ide samo ime autora, bez naziva sajta, a u `slikaIzvor` link na tu fotografiju ili mesto na Google mapama; bez pročitanog imena autora slika se ne uzima. Fotografije nemaju slobodnu licencu, pa za njih važi pravilo za sve neslobodne slike: samo za spomenik bez slike, kad slobodne nema, privremeno i u maloj rezoluciji. Prednost ima fotografija posetioca; kad nje nema, privremeno se uzima i isečak snimka ulice na kome je spomenik ceo i nezaklonjen (korisnik, 2027-01-01), sa potpisom „Google Street View“ i linkom na taj snimak. Pogledaj i starije datume, jer na novijem spomenik ume da bude zaklonjen. Slika sa tuđim žigom se ne uzima. Mesta se otvaraju jedno po jedno uz pauzu, a kad Google zatraži proveru, staje se. Za ranije slike sa potpisom „Google Maps“ autori se ne traže bez novog naloga.

## Identitet

- Isti heroj ima biste u više mesta. Ime nije dovoljno: mesto mora biti u opisu ili natpisu, ili se slika slaže sa tačkom.
- Pre upisa uporedi sa drugim našim bistama iste ličnosti; slika možda pripada zapisu koji je već ima.
- Ime u nazivu fajla je često u genitivu, bez dijakritike i sa nadimkom („Grob Mase Ibrahimpasica“ je grob Mahmuta Ibrahimpašića Maše): ličnost potvrdi natpisom, pa tek onda napiši naziv.
- Portret heroja i rodna kuća nisu slika biste.
- **Studijski snimak rada istog vajara** nije dokaz da je to postavljena bista. Upisuje se samo kad korisnik to naloži, uz rečenicu u opisu da istovetnost nije potvrđena (korisnik, 2026-12-28).
- Blizina GPS-a ne potvrđuje identitet: mogu biti crkva, drugi rat ili susedno delo u parku.

Pouka iz Izbišta (9.11.2026): naslov Commons fajla i njegova kategorija mogu pogrešno navoditi NOB. Fotografije `Споменик на НОБ во Избишта.jpg` i `Споменик на НОБ во Избишта 2.jpg` imaju čitljiv natpis o borbi 31.1.1903. i Ilindenskom ustanku; njihova bliska GPS tačka nije dokaz položaja našeg NOB memorijala. Pre preuzimanja slike ili koordinata pogledaj delo i natpis, uporedi događaj, oblik i okolinu; ako se ne slažu, sačuvaj odbačeni par i razlog da se isti pogrešan trag ne ponavlja.

Jedna fotografija na dva zapisa ispravna je samo kad se na njoj vide oba spomenika (dve biste jedna do druge). Inače je dodeljena pogrešnom susedu ili su zapisi duplikat: uporedi nazive, natpis i tačke, pa ukloni sliku ili spoji zapise.

Proveri natpis, oblik i okolinu konkretnog objekta. GPS i ime fajla služe kao kandidati; nesaglasnost sa opisom znači da tačka još nije potvrđena. Ne preuzimaj automatski opis slike kao činjenicu.

## Tačka sa fotografije

GPS fotografije je tačka snimka, ne objekta; kategorija fajla (npr. „AVNOJ Museum, Jajce“) i adresa iz izvora potvrđuju mesto. Bez GPS-a tačka je centar mesta, uz opis položaja; [kad je dovoljna za tačku spomenika](../../spomenici-zetva/references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke).

Kod metapodataka razlikuj stvarne GPSLatitude/GPSLongitude od samog `GPSVersionID`, koji ne daje položaj. Više slika istog autora sa istom tačkom nije više nezavisnih merenja. Za ovakvu grupu koristi zbirni Commons upit za koordinate, opis i metapodatke, pa preuzmi samo potrebne snimke. Geografsko poreklo tačke i obuhvat prostora ocenjuju se prema [pravilima lociranja](../../spomenici-zetva/references/lociranje-i-stanje.md#prioritet-i-potvrda-tačke).

Koordinate fotografije često označavaju mesto fotografa, ne spomenika. Proveri poreklo koordinata: isti GPS prepisan iz EXIF-a na Commons i drugi sajt nije dva nezavisna dokaza; ni jednaka Wikidata/Commons tačka nije nužno nezavisna potvrda. Razlikuj potvrdu objekta i njegove namene od potvrde tačke i današnjeg opstanka.

## Licenca i datum

Pri zameni privremene slike prvo proveri licencu njenog izvora. Ako izvor potvrđuje isti kadar i licenca važi baš za njega, zadrži postojeći WebP i dopuni `slikaPotpis` i `slikaIzvor`. Tako je potvrđena slika iz Kljajićeva u [popisu SOinfo](https://www.soinfo.org/sombor/turizam/znamenitosti/spomenici/). Izjava o licenci celog sajta ili časopisa važi za fotografiju samo ako je obuhvata i nema izuzetka u potpisu slike ili kod prenetog materijala. U evidenciji sačuvaj i vezu do izjave o licenci ako je odvojena od fotografije.

Projekat je nekomercijalan, pa je slika sa oznakom NC slobodna kao i ostale CC slike i ne menja se zbog licence (korisnik, 2026-12-31). I oznaka ND se računa u pokrivenost mape. Prenesi punu oznaku licence u potpis i proveri njene uslove pre izrezivanja ili druge obrade.

Kod prenete galerije proveri autora i licencu u izvornom zapisu fotografije. Podrazumevana oznaka galerije ne nadjačava izvornu licencu: Partizanstvo ume da navede CC BY 4.0, a izvorni Commons CC BY-SA 3.0/4.0. Partizanstvo prenosi i slike sa žigom drugog sajta (Kamra, kraji.eu): njegova oznaka licence tu ne važi, pa posle skupnog upisa pregledaj uglove slika. Potpis i uslove prenesi iz izvora. Kad dozvola nije poznata, slika se ipak objavljuje u maloj rezoluciji uz navođenje izvora, po [pravilu iznad](#izbor-i-upis); nejasno poreklo (čija je fotografija, koji objekat prikazuje) treba razrešiti pre upisa.

Autor na strani Commons fajla može biti vajar, a ne fotograf, naročito kod slika prenetih sa Vikipedije. Kad se ime poklapa sa autorom spomenika, fotografa pročitaj iz dnevnika prvobitnog otpremanja na istoj strani i ispravi `autor` u `skup.json` pre `slobodne_slike.py upisi`, jer ga alatka prepisuje u potpis.

Datum učitavanja na Commons, izmene stranice ili metapodatka `updated` nije datum snimanja. Za Panoramax proveri izvorni zapis `/api/pictures/<id>`, `properties.datetime`, autora i licencu, pa tek onda fotografiju iz `assets`. Na Commons-u razlikuj datum fotografije od istorije učitavanja. Ako datum snimanja nije poznat, tako ga i zabeleži; EXIF je pomoćni, ne nepogrešiv dokaz.

Dokaz opstanka može ostati samo veza u izveštaju; nije potrebno objaviti svaku pregledanu fotografiju niti zameniti raniji izvor podataka.
