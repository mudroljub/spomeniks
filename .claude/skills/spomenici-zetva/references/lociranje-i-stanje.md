# Lociranje, identitet i stanje

## Prioritet i potvrda tačke

**Važnost i šansa zajedno, spomenici pre bisti** (korisnik, 9.11.2026): pri izboru sledećeg paketa najpre traži izgledne važnije spomenike i memorijalne celine, prema važnosti iz `utils/vaznost.js`, pa ih poređaj po konkretnosti dokaza i šansi nalaženja. Lakše lociranje ili veći broj bisti iz jednog izvora nije razlog da potisnu izgledan važniji spomenik. Biste obrađuj posle izglednih važnijih kandidata ili kao usputnu dopunu istog izvora. Ovo ne zahteva iscrpljivanje svih nerešivih važnijih predmeta: ranije odbijen trag bez novog dokaza preskoči. Plan prioriteta treba da navede i važnost i konkretan trag, ne samo lakoću posla.

**Mali park je dovoljno precizna lokacija** (korisnik, 9.11.2026): kada je potvrđeno da je konkretan spomenik u lociranom malom parku, položaj tog parka dovoljan je bez oznake `priblizno`; ne traži se tačno podnožje statue. Merilo je da putnik lako pronađe objekat. U velikim parkovima poput Šumarica mora se potvrditi uži položaj, jer samo lociranje parka nije dovoljno. Ne postavljaj proizvoljnu granicu površine ili broja metara. GPS fotografa može podržati lociranje malog parka kada fotografija i drugi izvori potvrđuju objekat i park; sam GPS bez te veze nije potvrda. Ovo pravilo ima prednost nad starijim beleškama koje za male parkove zahtevaju podnožje (uključujući raniju proveru Botoša).

Radi po verovatnoći uspeha, ne redom kroz radni spisak: najpre konkretni objekti, savremene adrese i precizne tačke. Centar naselja ili opštine nije potvrda mesta spomenika. **Potvrđena ustanova** (korisnikov kriterijum primenjen 9.11.2026): kada je konkretan spomenik potvrđen u današnjoj školi, klinici ili muzeju, položaj te ustanove dovoljan je bez merenja podnožja ili zida; nije dovoljna samo istoimena ili nekadašnja ustanova. Navedi da li je predmet u dvorištu ili unutrašnjosti kada je to poznato. Kataloška oznaka „na mapi“ ne znači da je tačka precizna; proveri napomenu o njenom poreklu.

### Izbor ture i cena potvrde

- **Najmanje 50% je prag, ne dokaz efikasnosti** (korisnik, 9.11.2026): radi u [turama](../../../../AGENTS.md) i odvojeno beleži potvrđene lokacije, kandidate, razrešene identitete i sklonjene pogrešne oznake. U procenu napora uključi preliminarne pretrage, neuspele zahteve i vreme; poslednji prolaz nije merio sve te troškove, pa njegovih 5/10 ne dokazuje dobar odnos rezultata i vremena.
- **Plan prethodi detaljnoj pretrazi:** za kandidata navedi važnost, konkretan izvor položaja, raniji ishod i razlog zašto sada ima bolju šansu. Prednost imaju postojeći registarski broj/EŠD, imenovana današnja ustanova i već potvrđena mala celina. Sama fotografija bez GPS-a ili naziv „centar sela“ slabiji su tragovi; ne popunjavaj njima desetku radi broja. Ne izmišljaj procente pouzdanosti.
- **Ne popravljaj skor promenom imenitelja:** čuvaj prvobitni izbor i stvarno pregledane predmete. Ako menjaš izbor ili metod, zabeleži zašto i prethodno utrošen napor; neuspešni pokušaji ne nestaju iz izveštaja. Iscrpljene slučajeve ponovi samo uz novi dokaz ili jasno primenjivo novo pravilo.
- **Menjaj izvor čim se pokaže prepreka:** kada nema GPS-a, ustanova nije ista ili je satelitski detalj zaklonjen, pređi na konkretnu adresu, registarski karton ili plan. Više opštih upita i veći broj preuzetih slika nisu napredak bez novog podatka o položaju. Za više predmeta iz istog registra koristi isti provereni postupak, uz pojedinačnu proveru identiteta.

Primeri i ograničenja: `data/provere/lociranje.json#izbor-deset-prag-polovina-2026-11-09`. Klanjec je razrešen potvrđenom galerijom, Pazin malim imenovanim parkom, Ljubljana EŠD-om i adresom, a Vrbanja i Pučišća malom geometrijom konkretnog memorijala. GPS fotografa i obližnja pošta nisu razrešili ostale predmete. Postupak za [hrvatski geoportal](pretrage-i-fotografije.md#hrvatski-registar-karton-i-geometrija) čuva se na jednom mestu.

### Šansa prema tragu

Red ispisuje `python -I alati/red.py lokacije` (`--drzava`, `--broj`). Procenu šanse (`viša`, `srednja`, `nije procenjena`, `niža`, `vrlo niska`) i belešku o tragu i prepreci upiši u `data/provere/lociranje.json#lociranje-otvoreno`. Predmet koji tu već ima belešku ponovi samo uz nov karton, kartu, fotografiju ili terenski dokaz.

| Trag | Šansa | Proveriti pre promene |
|---|---|---|
| Mala celina već potvrđena, nedostaje samo podnožje | najviša | Da se dokaz odnosi na taj objekat i da je tačka u toj celini. |
| Imenovan park, trg ili ustanova, uz fotografiju dela | visoka do srednja | Današnji položaj i obuhvat. |
| Zvanični karton sa parcelom ili kućnim brojem | srednja do visoka | Da parcela važi za isti predmet; široka parcela nije tačka. |
| Fotografija bez korisne adrese | srednja uz GPS ili susedne zgrade | Original, metapodaci i natpis; susedne Commons fotografije istog autora, snimljene minut ranije ili kasnije, često pokažu zgradu. |
| Samo naselje ili ranije odbijen kandidat | niska | Tek uz nov stručni karton ili terensku fotografiju. |
| Uklonjen, zatvoren, preseljen ili nejasnog identiteta | najniža | Prvo šta putnik danas može da nađe. |

- **Nije dokaz tačke:** centar sela, neimenovan OSM čvor, ulaz u groblje, prilaz ili parking, GPS fotografa van male celine i Wiki procena („exact location unknown“, „roughly“).
- **Približna tačka** dozvoljena je za vrstu bista ili važniju, a za ostale samo uz fotografiju ili konkretnu adresu položaja (korisnik, 20.10.2026).
- **Bista na trgu sa grupom bisti** pridružuje se grupnom markeru.
- **Prolaze označene kao zatvorene ne ponavljaj**, naročito masovnu Google pretragu po nazivu (korisnik, 20.10.2026): `python -I alati/red.py izvori --trazi "prolazi lociranja"`. Wiki i OSM tačke poredi ponovo tek kad je izvor bitno dopunjen.

### Pouke iz provere deset lokacija 9.11.2026.

- **Novo pravilo menja red prioriteta:** prvo pregledaj predmete odložene samo zbog neizmerenog podnožja u već potvrđenoj maloj celini ili ustanovi. Ishod „bez nove potvrde“ po starom kriterijumu nije automatski nerešiv slučaj. Zadrži razliku između nove prihvaćene preciznosti i novog terenskog merenja.
- **Imenovani park je konkretan prostor:** razlikuj mali Park skulptura od celog Muzeja Jugoslavije, a zajedničku ogradu dveju kosturnica od celog Brda mira. Isti naziv ličnosti, ulice ili parka ne potvrđuje da je to prostor iz izvora. Novi park iz 2022. ne locira sam po sebi statuu iz 2002.
- **Odredište mora pomoći putniku:** centroid parka može pasti u zgradu (u ovom prolazu u Kuću cveća). Kad podnožje nije poznato, a mali park jeste dovoljan, izaberi potvrđen prilaz ili ucrtanu pešačku stazu unutar parka i van zgrada; zabeleži da je to odredište za park, ne podnožje statue. Ne izmišljaj ulaz ili prohodnost koju karta ne potvrđuje.
- **Aktuelni OSM može rešiti stari promašaj:** ako raniji izvod nije imao imenovan objekat, pre nove široke pretrage proveri svež ograničen isečak. U ovom prolazu imenovane tačke Kurira i „88 sadnica“ dale su upotrebljiv položaj; neimenovani objekti ostali su samo kandidati. Poštuj pravila prema serverima; u dokaz upiši ID i verziju.
- **Blizina nije duplikat:** ista prihvaćena tačka male celine može pripadati kosturnicama ili kompleksu i bisti. Upozorenje integriteta o maloj udaljenosti zahteva proveru identiteta, ne automatsko spajanje. Zabeleži razlog zadržavanja zasebnih predmeta.

Dokazi i granice ovih primera: `data/provere/lociranje.json#deset-prioriteta-novi-kriterijum-2026-11-09`. Ovo su pouke postupka, ne dozvola za automatsko uklanjanje oznake `priblizno` svim parkovima i školama.

Pre upisa uporedi spomenike na mapi i spisak bez lokacije (`data/van-mape/bez_lokacije.json`), alatom `alati/pretraga.py` (blizina tačke, isto mesto, zajedničke osnove reči), umesto novog skripta za poređenje. Naziv naselja i opšta posveta nisu dovoljan par. Potvrdi vrstu, posvetu, natpis, izgled i mikrolokaciju; ista osoba može imati zasebnu bistu, ploču i grob u istom mestu. Park i pojedinačno delo u njemu takođe mogu biti različiti zapisi.

**Potvrda duplikata i različite godine (korisnik, 20.10.2026):** kada korisnik potvrdi da su dva zapisa duplikat, prihvati tu potvrdu; ne vraćaj zaključak na „verovatan duplikat“ samo zbog različitih godina. Razlika u godini sama po sebi nije dokaz drugog objekta niti nužno greška izvora: novija godina obično označava renoviranje, premeštanje, dogradnju ili zamenu. Kod potvrđenih duplikata zadrži stariju godinu kao godinu prvobitnog podizanja, a ostale godine i njihovo poreklo sačuvaj u postojećoj evidenciji odluka. Potvrđene kasnije faze sačuvaj u dvojezičnom opisu; bez dokaza ne izmišljaj šta se desilo novije godine. Brnjik je primer korisnikove potvrde: jedan zapis, godina 1953, uz sačuvan trag o 1983.

Za staru muzejsku adresu proveri današnju ustanovu i postavku. Ime zgrade ili njen centroid ne potvrđuju da je u njoj i dalje muzej NOB-a. Razlikuj raniji objekat od zamene: godina, autor, slika i lokacija ne prenose se automatski na novo delo.

Istorijska uloga zgrade sama po sebi ne potvrđuje muzej, spomen-kuću ni spomen-ploču. Vrstu `muzej` ne određuj samo po nekadašnjoj postavci; potvrđena mala spomen-kuća prati vrstu `spomen-kuca` iz standarda. Ako je postavka preneta, sačuvaj to u opisu sa datumom dokaza, bez pretpostavke da se unutrašnjost može obići ili da ploča danas postoji (Donja Trnova, spomen-kuća „Oslobođenje“: reportaža iz 2023. potvrđuje prenos postavke u depo Muzeja Semberije).

Ako tačka nije potvrđena, sačuvaj kandidata i razlog u radnom zapisu. Uklonjene objekte traži poslednje; i oni se upisuju kad je tačka poznata. Hrvatske kandidate proveri po postupku opstanka ispod; dozvoljeni obim ispisuje `python -I alati/red.py izvori --trazi opstan`.

Koordinate iz spiskova kulturnih dobara na srpskoj Vikipediji i Wikidati mogu da promaše i oko dva kilometra: bez potvrde u OSM-u, na snimku ili u adresi su samo kandidat. Kad se dva nova izvora slažu, a naša tačka je drugde, proveri da li je spomenik premešten.

### Pre nego što zapis iz Hrvatske dobije tačku

- Uporedi mesto i posvetu sa srušenima, miniranim i uklonjenim u `data/knjige/hrzenjak-2002.json` (`stanjeIzKnjige`), i pod nazivom opštine („Senj, Krasno“). Popisi iz 1970-ih ne govore da spomenik još stoji.
- Isti spomenik često već ima tačku pod imenom susednog sela: proveri `alati/pretraga.py blizu` pre novog zapisa.
- OSM objekat sa oznakom `panoramax` ili `image` potvrđuje tačku i daje slobodnu fotografiju. Snimci iz vožnje kroz selo bez takvog objekta skoro nikad ne pokažu spomenik.

## Traženje i spajanje duplikata

- Poredi oba spiska preko zajedničkih čitača. Kombinuj normalizovan naziv, puno mesto i opštinu, posvetu, autora, fotografiju, blizinu i izvor; ne zahtevaj istu godinu, vrstu ili naziv. Širi poređenje i na različite nazive istog autora i iste posvete. Približne tačke u centru sela nisu dokaz istog objekta, a velika razlika tačaka može biti greška lokacije; istoimena sela proveri prema opštini izvora.
- **Isti autor u krugu od 7 km** najbrže otkriva dvojnike: uporedi parove iz oba spiska u kojima je bar jedan zapis bez slike, bez tačke ili sa približnom tačkom, a godine se ne isključuju. Mesto se često razlikuje, jer knjiga navodi jedno selo, a Google susedno ili zaselak. Par je samo kandidat: isti vajar je radio za susedna sela i iste godine (Bač i Selenča), pa presuđuje katalog ili slika.
- Prvo čitaj kataloge i Partisan Memorials Wiki. Isti izvor može imati istorijski i noviji red istog objekta, ili različitu godinu u zaglavlju i u tekstu. Wiki koji prepisuje katalog nije nezavisna potvrda; potraži izričitu vezu, isti natpis, broj žrtava, fotografiju ili adresu. Različite posvete, kuće, jame i delovi naselja mogu potvrditi zasebne objekte uprkos istom naslovu.
- Razlikuj preseljenje istog predmeta, zamenu na istom mestu i dve istovremeno postojeće celine. Potvrđeno preseljenje nema dva aktuelna zapisa. Kada se objedine istorijske verzije iste ploče ili obeležja, u opisu zadrži godine i istoriju zamene; uklanjanje ranije ploče ili pojedinačne statue ne prenosi se kao stanje čitave sačuvane celine. Park i samostalno delo u njemu ne spajaj samo zbog zajedničkog mesta.
- Pre upisa pripremi mapu uklonjeni ID → zadržani ID i očekivane stare vrednosti. Pod jednom bravom ponovo učitaj oba spiska i povezane metapodatke. Zadrži potvrđenu tačku i postojeći ID, prenesi nedostajuće podatke i sva potvrđena imena autora, izvor, izvor stanja i provere; nesaglasne podatke sačuvaj uz dokaz odluke. Ne vraćaj polja koja su uklonjena iz važećih tipova.
- Preusmeri aktivne `cilj` i `radniId` veze iz knjiga i izveštaja; istorijske ID-jeve i snimke ne prepravljaj. Sačuvaj poreklo obe stavke pre nego što zajednički upis očisti metapodatke uklonjenog ID-ja. Ako se menjaju oba spiska, završni upis mape mora da prati konačan sastav spiska bez lokacije, da ne ostanu izdvojeni detalji i prevodi obrisanih markera.
- Izaberi jednu postojeću fotografiju sa odgovarajućim potpisom. Za korisnu alternativu upiši javni link u odluku; uklonjenu sliku čuva istorija gita. Javnu sliku i njenu malu verziju ukloni tek kad proveriš da ih nijedan preostali zapis ne koristi. Posle spajanja primeni [proveru podataka i veza](../../spomenici-provera/SKILL.md#veze-radnih-zapisa-i-knjiga).

### Sporni identiteti

Pre lociranja, spajanja ili vraćanja zapisa pročitaj pitanja i upozorenja za to mesto: `python -I alati/red.py slucajevi --trazi <mesto, ID ili reč>` i isto sa `upozorenja`. Ne mešaju se (korisnik, 2026-12-29); polja su ista: `mesta`, `beleska`, `ids` kad je zapis poznat, `dokazi`.

- `data/provere/slucajevi.json`: samo otvorena pitanja koja treba rešiti, sa dokazom koji nedostaje. Razrešeno se briše.
- `data/provere/upozorenja.json`: ono što se ne rešava, a štiti od greške: šta nije isti objekat, šta ne unositi, ne spajati i ne tražiti ponovo.

Više otvorenih pitanja rešavaj ovim redom:

1. **Sva pitanja prvo kroz naše podatke:** oba spiska, arhiva, snimci iz popisa slika sa beleškama i strana kataloga iz koga zapis potiče. Stranu skenirane knjige pogledaj kao sliku: da li mesto ima jedan red ili dva obično odlučuje da li su zapisi isti spomenik. Tek preostala idu na mrežu, po grupama koje ispisuje alat.
2. **Rešeno upiši odmah**, pre sledećeg pitanja, a napredak javljaj brojem rešenih.
3. Kad ni naši podaci ni jedna ciljana pretraga ne daju odgovor, premesti u `upozorenja.json` ono što čuva od greške. Pitanje ostaje otvoreno samo ako se zna koji dokaz nedostaje i gde bi mogao da bude; to upiši u belešku.

Stavku koja ima i pitanje i upozorenje podeli na dve. U oba fajla ide samo ono što se iz baze ne vidi. Arhivirani objekat vraćaj samo uz potvrdu da postoji.

## Literatura i grobni objekti

Za više nerešenih lokacija biraj izvore po verovatnoći da daju upotrebljiv položaj i po broju otvorenih objekata koje pokrivaju. Prednost imaju regionalni evidencioni kartoni, konzervatorski elaborati, karte i katastarski prilozi; lokalne monografije i zbornici pomažu kada daju mikrotoponime, opis sahrane ili preseljenja. Ne obrađuj automatski redom radni spisak, dostupne knjige ili stotine stranica ratne istorije bez lokacijskog sadržaja.

- Pre preuzimanja proveri `python -I alati/red.py izvori` ([pravila](../../../../docs/IZVORI.md)). Razlikuj bibliografski zapis, dostupan preglednik i stvarno dostupan pun tekst. Proveri naslovnu stranu, sadržaj i dostupni raspon; broj PDF listova nije broj štampanih strana niti dokaz da nema praznina. Zabeleži šta je zaista pročitano, a šta samo pronađeno ili preuzeto.
- Najpre pregledaj sadržaj, registar i dodatke jednog dokumenta koji pokriva izglednu grupu. OCR/tekst izdvoji jednom, pa pretražuj sve relevantne nazive mesta, stare administrativne granice, imena posvećenih i korene `groblj`, `kosturn`, `grobn`, `ekshum`, `prenes`, `premješt`, `ukop`, `sahran`, `parcela`. Presudan nalaz proveri na skenu.
- Iz jednog izvora izdvoji sve relevantne otvorene objekte uz štampanu/PDF stranu, opis položaja, fotografiju/kartu i datum opisanog stanja. Pre lociranja uporedi glavnu bazu i radni skup. Popis poginulih i mesto pogibije nisu popis današnjih grobova.
- UI kategorija `spomen-groblje` može obuhvatati groblje, kosturnicu, zajedničku ili pojedinačnu grobnicu: u dokazima sačuvaj stvarni oblik. Razlikuj ceo kompleks, pojedinačni grob i istorijskog prethodnika; kod prenosa ostataka poveži staro i novo mesto, ne pravi duplikat.
- Zbirna tabela potvrđuje obuhvat istorijske evidencije, ne pojedinačne lokacije ili današnji broj objekata. Kataloško „postoji“ i datum unosa/objave nisu potvrda današnjeg stanja. Tačka ulaza u groblje, susednog objekta ili fotografa nije precizna tačka traženog groba; približne unose obrađuj po zasebnom pravilu žetve i ne računaj ih kao precizno locirane.
- Po završenom probnom dokumentu odvojeno izmeri nove potvrđene tačke, razrešene identitete/duplikate i nepotvrđene kandidate. Ako nema korisnih opisa položaja ili prenosa, promeni izvor; preuzete strane nisu rezultat lociranja. Ne ponavljaj neuspešan izvor bez novog razloga.

Naslovi, dostupnost i obrađenost ostaju u `data/izvori/evidencija.json`, red otvorenih predmeta ispisuje `python -I alati/red.py lokacije` (beleške su u `data/provere/lociranje.json#lociranje-otvoreno`), a rezultati u postojećim izveštajima u `data/provere/`; njihove promenljive brojke ne kopiraj u skil. Proveru integriteta podataka radi po završenom paketu, ne za svaki pojedinačni unos.

## Staro oštećenje i kasniji dokaz

**Hrvatska:** približno pola spomenika NOB u Hrvatskoj je uništeno. Pri žetvi izvora nastalih pre 1991. sačuvaj korisne istorijske podatke, ali proveri kasnije izvore, posebno Hrženjaka (2002), pre zaključka o opstanku. Stari opis ili fotografija nisu potvrda današnjeg postojanja; podatak o ukupnim razmerama uništavanja nije dokaz rušenja pojedinačnog spomenika.

Pročitaj odlučujući knjiški nalaz na originalnom skenu, sa štampanom stranom i brojem skena. Koristi već preuzete strane. Indeks i opis istog objekta računaj kao jedan dokaz. Proveri legendu oznaka i dodatke sa ispravkama; indeks, osnovni tekst i dodatak mogu opisivati različita stanja ili različite objekte.

Za kasniji dokaz koristi datiran obilazak, fotografiju konkretnog objekta sa potvrđenim mestom, izveštaj o obnovi ili komemoraciji ili konzervatorski/muzejski izvor. Kod rušenja ili uklanjanja iz Hrženjaka traži konkretan dokaz obnove ili preseljenja posle 2002.

Za BiH prvo otvori tabelu opštine na spomenicinob.info: kolona „Still Exists“ kaže da li spomenik stoji, je premešten ili uklonjen, a „Date Mapped“ kada je obiđen. Jedna strana tako rešava sve spomenike opštine. Ostalo proveri [snimkom ulice](../../spomenici-lociranje-online/SKILL.md) sa datumom.

Složi hronologiju: podizanje, zabeleženo oštećenje ili uklanjanje, kasnija obnova ili premeštanje, poslednji datirani dokaz. Kasnija fotografija potvrđuje postojanje tada, ne automatski danas. Najava radova ili preseljenja nije potvrda da su završeni; odsustvo iz popisa nije potvrda očuvanosti. Bez dokaza ostavi zaključak neizvestan.

Razlikuj fizičko oštećenje od promene simbola ili opšte oznake oskvrnuća. Poznata kasnija obnova ima prednost nad starim oštećenjem. Zatečeno stanje ne zamenjuj starijim nalazom; istorijski podatak prenosi samo u izričito odobrenom obimu, uz zaseban izvor i vidljivu godinu. Ograničeni prenos ili pilot ne odobrava širu proveru.

## Odluka u odobrenom obimu

| Ishod | Postupak |
|---|---|
| očuvano ili obnovljeno, na tačnoj tački | zadržati; dokaz i njegov datum u evidenciji |
| oštećeno, ali stoji | zadržati; `stanje: ostecen` samo uz dokaz o tom stanju |
| premešteno | potvrđena današnja tačka; stara samo u evidenciji, bez drugog markera |
| srušeno, uklonjeno ili u depou, bez dokaza povratka | ostaviti na mapi na poznatoj tački, sa `stanje` (`rusevine` ili `uklonjen`, po [standardu](standard.md)) i izvorom u `data/izvori/izvori-stanja.json`; uklonjeni koji nisu spomen-park, muzej, spomenik ni poznata statua i srušeni bez tačne tačke koji nisu čuveni idu u `data/van-mape/arhiva.json`; bez tačke u `data/van-mape/bez_lokacije.json` |
| nedovoljno dokaza | vratiti u `data/van-mape/bez_lokacije.json`; ne označavati kao srušeno |
| drugi objekat ili duplikat | razdvojiti ili spojiti, uz očuvanje porekla |

Ploče se preskaču osim veoma bitnih; dokaz da ploča postoji ne znači da ulazi u izbor. Sama provera ne odobrava nove promene izvan dogovorenog obima.

## Poreklo podataka i izveštaj

Postojeći `izvor` ne zamenjuj URL-om nove fotografije ili kasnije provere. Dopunske dokaze, stvarne datume, prethodni zapis, odluku i obrazloženje čuvaj mašinski čitljivo u `data/provere/`: pojedinačnu odluku kao novi zapis u zajedničkom `data/provere/odluke.json` (sa poljem `odluka`, kratkim imenom), a zbirni prolaz kroz mnogo stavki kao nov ključ u fajlu svoje vrste u `data/provere/`. U `docs/` ne upisuj stanje ni dokaze. Prazan izvor može se dopuniti potvrđenim izvorom.

Stavke bez lokacije prebacuj alatom `alati/prebaci.py`, koji čuva ID, pa knjiške veze i radni ID-jevi ostaju tačni; pri spajanju ih preusmeri po [skilu provere](../../spomenici-provera/SKILL.md#veze-radnih-zapisa-i-knjiga). Rezultate i brojke upiši u `data/provere/`, a [sporne identitete](#sporni-identiteti) u `slucajevi.json`. Postupke dopunjavaj ovde.
