# Lociranje spomenika

Pravila, otvoreni slučajevi i razrešeni identiteti koje ne treba ponovo unositi. Aktuelni skup je u `data/van-mape/bez_lokacije.json` i približnim markerima mape. Dokazi su u [`data/provere/`](../data/provere/README.md), a tok ranijih tura u gitu. Ključ naveden bez fajla je odluka u [`odluke.json`](../data/provere/odluke.json).

Žetva Crne Gore i šira provera opstanka u Hrvatskoj zatvorene su po odluci korisnika. Beleške same ne otvaraju novi zadatak; prioriteti izvora su u [IZVORI.md](IZVORI.md#prioriteti).

## Pravila izbora i potvrde

- **Tri nivoa:** bez lokacije, približno i tačno. Približno je dozvoljeno za vrstu bista ili važniju, a za ostale samo uz fotografiju ili konkretnu adresu položaja (korisnik, 20.10.2026).
- **Redosled po vrsti** prati `vaznostVrste` iz [src/utils/vaznost.js](../src/utils/vaznost.js); ploče idu poslednje. Izgledni važniji spomenici idu pre bisti, a biste se dopunjuju usput iz istog izvora.
- **Ture od po 10 pregledanih predmeta, uz najmanje 50% potvrđenih lokacija** (korisnik, 9.11.2026). Pre ture proveriti ranije ishode i kvalitet traga. Ako dokazi ne obećavaju toliki prinos, menja se izvor ili izbor, a ne kriterijum potvrde. Ispravka identiteta, spajanje duplikata i povlačenje pogrešne oznake nisu potvrđene lokacije. Postupak je u [pravilima izbora ture](../.claude/skills/spomenici-zetva/references/lociranje-i-stanje.md#izbor-ture-i-cena-potvrde).
- **Šta je dovoljno:** potvrđen mali park, porta, plato ili današnja ustanova (škola, muzej, klinika) dovoljni su bez merenja podnožja. Za velike parkove potrebna je uža lokacija.
- **Šta nije dokaz:** centar sela, neimenovan OSM čvor, ulaz u groblje, prilaz ili parking, GPS fotografa van male celine i Wiki procena („exact location unknown“, „roughly“).
- **Prvo bez mreže:** uporediti sačuvane Wiki stranice, OSM objekte do 6 km od istoimenog naselja i zajedničke reči naziva. Zatim zbirni zahtevi, uz pitanje korisniku sa servisom i brojem zahteva. Pojedinačno istraživanje samo za parkove, muzeje, spomenike i statue.
- **Bista na trgu sa grupom bisti** pridružuje se grupnom markeru.

Šansa unutar slične važnosti:

| Trag | Šansa | Proveriti pre promene |
|---|---|---|
| Mala celina već potvrđena, nedostaje samo podnožje | najviša | Da je tačka u toj celini i da se dokaz odnosi na taj objekat. |
| Imenovan park, trg ili ustanova, uz fotografiju dela | visoka do srednja | Današnji položaj i obuhvat; razlikovati nekadašnju i današnju školu. |
| Zvanični karton sa parcelom ili kućnim brojem | srednja do visoka | Da parcela važi za isti predmet; široka parcela nije tačka. |
| Fotografija bez korisne adrese | srednja uz GPS ili susedne zgrade | Original, metapodaci, natpis i okolina. Susedne Commons fotografije istog autora, snimljene minut ranije ili kasnije, često pokažu zgradu. |
| Samo naselje ili ranije odbijen kandidat | niska | Tek uz nov stručni karton ili terensku fotografiju. |
| Uklonjen, zatvoren, preseljen ili nejasnog identiteta | najniža | Prvo šta putnik danas može da nađe. |

## Otvoreni važniji predmeti

Opšte pretrage su za sve ove predmete iscrpljene; ponoviti samo uz konkretan nov karton, kartu, fotografiju ili terenski dokaz. Pojedinačni ishodi: [53 predmeta](../data/provere/lociranje.json#lociranje-redom-53-2026-11-10), [strožija tura](../data/provere/lociranje.json#izbor-deset-prag-polovina-2026-11-09), [važnijih deset](../data/provere/lociranje.json#vazniji-deset-2026-11-09), [deset prioriteta](../data/provere/lociranje.json#deset-prioriteta-novi-kriterijum-2026-11-09).

| Predmet | Šansa | Trag i prepreka |
|---|---|---|
| Jagodnjak — Spomenik palim borcima NOR-a i žrtvama fašističkog terora, `jagodnjak-spomenik-palim-borcima` | viša | Katalog 2022 daje konkretnu raskrsnicu Borisa Kidriča i Branka Radičevića i fotografiju; proveriti isti objekat na toj raskrsnici. |
| Šibenik — Spomenik zdravstvenim radnicima poginulim u NOB, `sibenik-spomenik-zdravstvenim-radnicima-poginulim` | viša | Određena bolnica i njen polukružni ogradni zid daju ustanovu i prepoznatljiv deo objekta; proveriti današnju bolnicu. |
| Sarajevo (Grbavica) — Statua Boška Buhe, `sarajevo-grbavica-statua-boska-buhe` | viša | Imenovan Park pionira Boško Buha; proveriti obuhvat parka i prisustvo upravo ove statue, bez zahteva za pojedinačnim podnožjem ako je park mala celina. |
| Šibenik — Spomenik sudionicima revolucionarnog radničkog i oslobodilačkog pokreta, `sibenik-spomenik-sudionicima-revolucionarnog-radni` | viša | Kućni broj 73 i levo krilo suda su vrlo konkretni; stari naziv ulice prvo povezati sa današnjom adresom. |
| Jesenje — Spomenik NOB, `jesenje-spomenik-nob` | viša | Zadružni dom je konkretno sidro u naselju; prepreka je starost izvora i današnji identitet zgrade. |
| Велгошти — Споменик на Илинден и НОБ, `velgosti-spomenik-na-ilinden-i-nob` | viša | Školsko dvorište daje konkretnu ustanovu; tražiti knjišku bronzanu figuru, a ne poznato belo ilindensko obeležje. |
| Poljice — Spomenik palim borcima NOR-a, `poljice-spomenik-palim-borcima-nor-a` | srednja | Oko 70 m severno od bivše stanice je upotrebljiv odnos dva objekta; mora se potvrditi baš nekadašnja stanica. |
| Majške Međe — Spomenik Ferencu Kišu, `majske-medje-spomenik-ferencu-kisu` | srednja | Katalog daje poljski nastavak Ulice Jovana Jovanovića Zmaja, južno od sela; fotografija pomaže, ali to još nije potvrđena tačka. |
| Brvnik — Spomenik palim borcima i žrtvama fašističkog terora, `brvnik-spomenik-palim-borcima-i-zrtvama-fasisticko` | srednja | Položaj naspram crkve sužava prostor; prvo potvrditi odgovarajuću crkvu i noviji Baotićev spomenik. |
| Šipovo — Spomenik žrtvama streljanja na Plivi, `sipovo-spomenik-na-mjestu-masovnog-strijeljanja-zr` | srednja | Leva obala Plive i benzinska stanica daju dva sidra; nepoznata stanica i starost opisa ograničavaju šansu. |
| Lozovac — Spomenik palim radnicima Tvornice aluminija, `lozovac-spomenik-palim-radnicima-tvornice-aluminij` | srednja | Vrh Brine, Novo naselje i pravac ka slapovima su korisni tragovi, ali obuhvataju šire područje. |
| Gornji Milanovac — Spomenik Takovcima stradalim u Mauthauzenu, `gornji-milanovac-spomenik-takovcima-stradalim-u-mauthausenu` | srednja | Postoje fotografija i određen park Brdo mira; park ima više zasebnih dela, pa treba locirati baš stepenice sa rukama. |
| Popovac — Spomenik palim borcima NOR-a i žrtvama fašističkog terora, `popovac-baranja-spomenik-palim-borcima` | srednja | Katalog 2022 i fotografija daju identitet i noviji trag, ali samo središte sela nije dovoljno za tačnu lokaciju. |
| Bileća — Statua Moše Pijade, `bileca-statua-mose-pijade` | srednja | Kasarna sužava potragu na ustanovu, ali bez imena i današnjeg položaja statue nije gotova lokacija. |
| Brajinci — Obelisk formiranju Birčanske pionirske divizije, `brajinci-obelisk-u-spomen-na-formiranje-bircanske` | srednja | Brdo Krsta je konkretan toponim; položaj obeliska na brdu još nije određen. |
| Podgrab — Kosturnica palih partizanskih boraca, `podgrab-kosturnica-sa-posmrtnim-ostacima-101-palog` | srednja | Terenski izvor i karakteristična kosturnica daju identitet; približan marker sam nije dodatni dokaz mikrolokacije. |
| Krapje — Spomenik logoru II, `krapje-spomenik-logoru-ii` | srednja | Konkretno mesto logora II nudi smer ka stručnoj memorijalnoj evidenciji, ali postojeći zapis još nema određenu parcelu spomenika. |
| Jastrebac — Memorijalni kompleks, `jastrebac-memorijalni-kompleks` | niža | Imenovano Jasičje pomaže, ali šumski kompleks sa više elemenata i star knjiški opis traže uži položaj i prilaz. |
| Gornji Svilaj — Spomenik partizanskim borcima poginulim pri oslobođenju Odžaka, `gornji-svilaj-spomenik-partizanskim-borcima-poginu` | niža | Brdo Kadar je širi trag, a vajarski elementi su uništeni; treba prepoznati današnje ostatke, ne samo istorijsko mesto. |
| Ilok — Spomen-kosturnica, `ilok-spomen-kosturnica` | niža | Opis prepoznatljive kompozicije može pomoći uparivanju, ali u sačuvanom zapisu nema uže lokacije; SSL greška fotografije nije dokaz da je lokacija iscrpljena. |
| Daruvar — Spomen-grobnica, `daruvar-spomen-grobnica` | niža | Postoji prepoznatljiv arhitektonski opis, ali nedostaju groblje, parcela ili druga konkretna mikrolokacija. |
| Studenci — Spomen-kosturnica, `studenci-spomen-kosturnica` | niža | Reljef i figura pomažu vizuelnom prepoznavanju; zapis još nema određeni lokalitet u Studencima. |
| Šljivovica — Spomen-kosturnica, `sljivovica-spomen-kosturnica` | niža | Osobena geometrijska kompozicija pomaže identitetu, ali centar Šljivovice ne određuje kosturnicu. |
| Tuholj — Zajednička grobnica žrtava fašističkog terora, `tuholj-zajednicka-grobnica-zrtava-fasistickog-tero` | niža | Oblikovana grobnica ima opis, ali bez grobne parcele ili drugog užeg sidra. |
| Jablanac — Spomenik palim borcima, `jablanac-spomenik-palim-borcima` | niža | Postoji stručni članak i identitet statue, ali u postojećem zapisu nema konkretnog položaja u naselju. |
| Gornji Ribnik — Spomenik prvom grobu Ive Lole Ribara, `gornji-ribnik-spomenik-na-prvobitnom-mjestu-sahran` | niža | Prvo grobno mesto Ive Lole Ribara je prepoznatljiva tema; bez mikrolokacije ne koristiti tačku današnjeg groblja kao zamenu. |
| Pržići — Spomenik NOB, `przici-spomenik-nob` | niža | Poznato Ugljenovo delo i lokalni izvor daju identitet; bez uže lokacije ostaje potraga po naselju. |
| Komiža — Spomenik zajedništva, `komiza-spomenik-zajednistva` | niža | Naziv dela i autor daju identitet za knjigu ili katalog, ali postojeći zapis ne nudi prostorno sidro. |
| Ljubljana — Spomenik padlim pionirjem, `ljubljana-spomenik-padlim-pionirjem` | niža | Samo grad, autor i godina iz regionalnog spiska; prvo treba konkretan karton dela ili adresa. |
| Pađeni — Spomenik palim borcima i žrtvama fašističkog terora, `padjeni-spomenik-palim-borcima-i-zrtvama-fasistick` | niža | Poznati autori bez adrese; približan centar sela nije nezavisna potvrda položaja. |
| Veliko Palančište — Spomenik palim borcima NOR-a, `veliko-palanciste-spomenik-palim-borcima-nor-a` | niža | Naselje i autor bez mikrolokacije; potreban je lokalni karton ili jasno upariva fotografija. |
| Lovnica — Spomenik Šestoj proleterskoj istočnobosanskoj brigadi, `lovnica-spomenik-formiranju-seste-proleterske-isto` | niža | Posveta i autor bez uže lokacije; ne poistovećivati sa drugim memorijalnim objektima Lovnice. |
| Река Блаштица — Споменик на Димката Ангелов-Габерот и неговите борци, `blastica-spomenik-na-dimkata-angelov-i-borcite` | niža | Ušće Blaštice sužava oblast, ali obala jezera i mesto spomenika nisu isto; knjiški trag ne određuje prilaz ni podnožje. |
| Radonovci — Memorijalni kompleks „Žikica Jovanović“, `radonovci-memorijalni-kompleks-zikica-jovanovic` | niža | Opis navodi veoma prostran kompleks; bez određenog dela i današnjeg prilaza centar oblasti ne pomaže dovoljno. |
| Banjevci — Kašić — Spomenik palim borcima, `banjevci-kasic-spomenik-palim-borcima` | niža | Dva toponima i star knjiški unos bez mikrolokacije; prvo treba razjasniti u kom je prostoru delo. |
| Drvar — Spomen-staza Titovog odlaska iz Drvara, `drvar-spomen-staza-titovog-odlaska-iz-drvara` | vrlo niska | Severno od pećine određuje pravac, ali ne obuhvat staze niti odnos prema već unetom kompleksu. |
| Petrovo — Partizansko groblje, `petrovo-partizansko-groblje` | vrlo niska | Izvori razlikuju staro groblje u Lužanjku i noviju kosturnicu; bez razrešenog identiteta lako je locirati pogrešnu celinu. |
| Zaton — Spomenik NOB, `zaton-spomenik-borcima-narodne-revolucije-i-zrtvam` | vrlo niska | Stari naziv trga je trag, ali nedostaje dokaz opstanka; najpre proveriti isti objekat, bez šire provere hrvatskih spomenika. |
| Peć — Spomenik Bori Vukmiroviću, `pec-spomenik-bori-vukmirovicu` | vrlo niska | Moguća istovetnost sa grobnicom porodice Vukmirović; prvo razjasniti predmet, zatim njegovu lokaciju. |
| Kraljevo — Spomenik prvom partizanskom tenku, `kraljevo-spomenik-prvom-partizanskom-tenku` | vrlo niska | Spomenik je uklonjen; potrebna je nezavisna potvrda preciznog istorijskog mesta, bez današnjeg objekta za uparivanje. |
| Krapje — Spomen-kosturnica, `krapje-spomen-kosturnica` | vrlo niska | Uklonjena kompozicija bez potvrđene istorijske parcele; današnja fotografija ne može sama rešiti stari položaj. |
| Osijek (Donji grad) — Spomenik Josipu Brozu Titu, `osijek-spomenik-titu-memorijalni-park` | vrlo niska | Uklonjeno delo u nekadašnjem memorijalnom parku; istorijska ustanova i položaj dela moraju se odvojeno potvrditi. |
| Bolman — Spomen-soba Bolmanske bitke, `bolman-spomen-soba-bolmanske-bitke` | nije procenjena | Sprat Doma kulture (katalog 2022, PDF list 15); potvrditi današnju zgradu ili njenu adresu. |
| Zvornik — Statua Filipa Kljajića, `zvornik-skulptura-narodnog-heroja-filipa-kljajica` | nije procenjena | Preseljena 2023. na plato uz kosturnicu u Svetog Save; kandidat 44.384613, 19.102863. Ne vraćati tačku ispred hotela Drina niti spajati sa kosturnicom. |
| Prilep — Metodija Šatorov Šarlo, `prilep-spomenik-na-metodija-satorov-sarlo` | nije procenjena | Trg Metodije Andonova Čenta; upariti fotografiju baš Šarlove statue sa trgom. |
| Šumeće — palim borcima i žrtvama fašizma, `sumece-spomenik-palim-borcima-i-zrtvama-fasizma` | nije procenjena | Ispred osnovne škole ([karton](https://znaci.org/00003/736.php?broj=62)); uporediti sa druga dva slična zapisa u Šumeću. |
| Mrkonjić Grad — Muzej I zasjedanja ZAVNOBiH-a, `mrkonjic-grad-muzej-prvog-zasjedanja-zavnobih-a` | nije procenjena | Istorijska zgrada obnovljena 2022, bez postavke. Kulturni centar u Svetog Save 1 je drugi objekat. |
| Veles — Panko Brašnar, `veles-spomenik-na-panko-brasnar` | nije procenjena | Kružni plato uz garnizon; GPS fotografa na ulici nije uparen sa njim. |
| Veles — Kočo Racin, `veles-spomenik-na-koco-racin-2` | nije procenjena | Naspram sat-kule; druga statua je kod gimnazije. |
| Kočani / Ponikva — Vera Kotorka, `kocani-spomenik-na-vera-kotorka` | nije procenjena | Mesto Lokven na Ponikvi; ne vraćati u centar Kočana. |
| Vinorača — Milan Mijalković, `vinoraca-spomenik-milanu-mijalkovicu` | nije procenjena | Školski park u Jagodini je drugi spomenik. |
| Skoplje — Metodija Andonov Čento, `skopje-gazi-baba-spomenik-na-metodija-andonov-cento` | nije procenjena | Registar daje park i ulicu; fotografija treba da razreši koji je park. Park iz 2022. nije automatski park statue iz 2002. |
| Banatski Despotovac — Spomen-park, `banatski-despotovac-spomen-park` | nije procenjena | Potreban položaj zgrade kulturnog centra uz memorijal; dva bliska OSM parka nisu uparena. |
| Izbišta — Spomen-park, `izbista-spomen-park` | nije procenjena | Commons slike sa natpisom o 1903. nisu ovaj memorijal; traži se česma sa dve biste. |
| Donji Vrbljani — Spomen-kompleks, `donji-vrbljani-spomen-kompleks` | nije procenjena | Područna škola u Donjim Vrbljanima, ne centralna u Gornjem Ribniku. |
| Sarajevo (Vraca) — Grobnica narodnih heroja, `sarajevo-vraca-grobnica-narodnih-heroja` | nije procenjena | Istočni kraj gornjeg platoa; park i parking nisu tačka grobnice. |
| Babići — Spomen-kosturnica, `babici-spomen-kosturnica` | nije procenjena | Identitet potvrđen; škola i kosturnica nisu locirane. |
| Banovići — Murali u spomen na NOB, `banovici-murali-u-spomen-na-nob` | nije procenjena | Radnički dom u Alije Izetbegovića; izvori daju različite kućne brojeve. |
| Prždevo — Spomenik NOB na Prždevskim Lakima, `przdevo-przdevski-laki-spomenik-na-nob` | nije procenjena | Čelična kula uz magistralu, ne seoske česme. |

## Beograd, Vojvodina i Srbija: otvoreno i razrešeno

- **Beograd, bez potvrđene tačke:** biste Đure Strugara i Miloša Matijevića Mrše (preseljena, odnosno ugašena škola), Muzej saniteta NOB (zgrada nije identifikovana) i spomen-belezi na Batajničkom drumu, koji nisu poznati spomenik desetorici na Goveđem brodu. [Dokazi](../data/provere/lociranje.json#beograd-preostalih-trinaest-2026-11-09).
- **Železnik:** neimenovan OSM memorijal kod crkve u Starom Železniku je kandidat za bistu Ive Lole Ribara. OSM tačka uz današnji Dom kulture je kandidat za figuru Miše Popovića iz 1952, nekada ispred Zadružnog doma. Oba traže fotografiju. Mišu ne proširivati u Miodraga ili Miću.
- **Barajevo i okolina:** posveta spomenika u Šiljakovcu i Arnajevu nije potvrđena; vide se samo imena, odnosno pali 1912–1918. Ključ `dopuna-barajevo-i-okolina-2026-12-23`.
- **Pančevo i okolina:** približni ostaju biste ispred škola „Stevica Jovanović“ i „Borisav Petrov Braca“, Milan Premasunac (Kačarevo) i Veljko Đuričin (Kovačica). Ključ `dopuna-pancevo-i-okolina-2026-12-23`.
- **Topola:** Gržetićeve figure i četiri glave Milije Glišića su različita dela, oko 26 m razmaka; godina figura 1966. ili 1967. nije razrešena.
- **Valjevo:** Logov Dragojlo Dudić na Gradskom trgu i Vidin u parku su dva dela.
- **Voždovac:** Obnova je zasebno delo desno od ulaza, bez potvrđene posvete; ne dodavati je uz Borbu.
- **Vučje i Bučje:** Bakićeva veza sa Bučjem ne važi za Nikolićev spomenik u Vučju. Zapis palih boraca na Novom groblju u Beogradu ne spajati sa Alejom bez potvrde parcele.
- **Niš, Park heroja:** biste su zasebni zapisi na istoj maloj celini. Filip Filipović (1878–1938) nije heroj iz Drugog svetskog rata; otvoreno je da li njegova bista spada u obuhvat.
- **Leskovac:** kataloške koordinate iz studije 2023. nisu uvek koordinate biste. [Ishodi](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-2-leskovac).

[Dokazi za Saopštenja X](../data/provere/izvori.json#saopstenja-x-1974-primena-2026-10-19).

## Sporni identiteti

Petnaest zapisa sa spiska bez lokacije traži nov dokaz. [Ranije vrednosti i dileme](../data/provere/lociranje.json#identiteti-33-rs-mk-2026-10-26).

- **Selo Kosjerić, tri česme:** Dunjića kapija (1972), Lisa/Grbića glavica i Klupe na Crnokosi (1955) su različiti opisi. Lisa je jak kandidat za postojeću česmu Bara; pročitati ceo natpis ili potvrditi mikrotoponim.
- **Vezičevo, česma iz 1953:** nije potvrđeno kojoj od dve postojeće česme pripada natpis za 19 palih boraca.
- **Donji Milanovac:** staru zajedničku grobnicu povezati sa spomenikom iz 1983. samo uz dokaz prenosa ili zamene.
- **Međa kod Žitišta:** traži se park i spomenik dvanaestorici iz 1957; Wiki tačka leži u Banatskom Dvoru.
- **Kijevac kod Babušnice, 1982:** česma uz šumsku stazu; nije česma iz 1963. u centru sela ni ona iz 1981. kod Surdulice.
- **Mužinac:** spomenik Dušanki Spasić (1954) na mestu pogibije na Bukoviku; nije spomenik kod škole iz 1980.
- **Sige:** česma Jovanu Šerbanoviću (1951), oko 200 m severno od mesta pogibije; nije česma iz 1973.
- **Šarbanovac kod Knjaževca:** česma iz 1952; ne koristiti istoimeno selo kod Bora.
- **Gornjane:** česma iz 1977. sa dva krila i centralnim stubom; susedni blok uz crkvu nije njen duplikat.
- **Seone:** česma iz 1954. nije obelisk na Orešcu iz 1946.
- **Majur kod Jagodine:** česma iz 1955. nije potvrđeno povezana sa šumskom česmom iz 1950.
- **Brajići:** apstraktni spomenik ratnicima oba rata nije kosturnica iz 1951; Wiki tačka pokazuje zaseok.
- **Vrban:** spomenik iz 1977. za borbu 8.10.1942; procenjena tačka na Veterniku nije potvrđena.

**Ne spajati bez novog dokaza:**

- Tržačka Raštela (1956/1981), Sijekovac (1949/1961/1984) i Viljuša (1970/1975).
- Potočani kod Prnjavora: obeležja iz 1958. i 1982. stoje jedno pored drugog; stavka iz 1966. nije razrešena.
- Otrić: dva spomenika. Medeno Polje: betonski memorijal i stari spomenik od avionskog krila. Pištaline: sedam zapisa za različita stratišta. Gornje Gare: dve česme različitih posveta.
- `podgora-2` je Dolnja Straža (1964), a `podgora-3` Vavta vas (1951). Mostje: Zorčev spomenik u parku i starije obeležje kraj puta. Ribče i Kresniške Poljane su na suprotnim obalama Save.
- Hutovo (Hadžibegov bunar i Gradina), Kokori (Čivčije i Skakavci), Ražljevo (Dom kulture i Petkovača), Neštin (prelazi Dunava i palim meštanima).
- Sremski Mihaljevci: spomenik kod pošte i park pod Karlovčićem su različiti objekti; ne vraćati u park posvetu srpskom odredu Koče Popovića.
- Jajce, Ljubljana (Kardelj i Spomenik revolucije), Drvar (centralni spomenik i park Šobića glavica) i Pazin (centralni spomenik i biste): bliski, ali različiti predmeti.

Duplikati se ne traže po blizini, nego po posebnim rečima naziva, autoru i godini u istom mestu. Pregledani parovi i otvorena bista Ratka Mitrovića (Čačak/Jezdina): `duplikati-naziv-autor-godina-2026-11-11`. Raniji ishodi: `potvrdjeni-duplikati-ispravka-2026-10-20` i `preostali-sumnjivi-duplikati-2026-10-20`.

## Spomen-groblja: strategija dobavljanja podataka

Prednost imaju regionalne evidencije sa položajem, katastarski prilozi, fotografije objekta i opisi preseljenja. Literatura je u [izvorima](IZVORI.md#literatura-za-spomen-groblja).

1. Izdvojiti objekte, stranice, mikrotoponime i podatke o prenosu ostataka; porediti i sa drugim vrstama, jer je grobnica mogla biti uneta kao spomenik.
2. Mesto pogibije, stari grob, sadašnje groblje i susedni spomenik nisu zamenjive tačke.
3. Posle probnog dokumenta oceniti prinos; bez mikrolokacija ili podataka o preseljenju preći na bolji izvor.

| Otvoreni slučaj | Šta treba potvrditi | Dokazi |
|---|---|---|
| Teslić, zasebno groblje u Ulici Svetog Save; Borci kod Kotor Varoša, Prnjavor, Gornji Ribnik | Tačku grobova, umesto prilaza ili obližnjeg objekta. | [Prvi paket](../data/provere/lociranje.json#lociranje-groblja-2026-10-18), [drugi paket](../data/provere/lociranje.json#lociranje-groblja-drugi-2026-10-18). |
| Ljubljenica 1961/1988; Pećigrad 1959; Petrovo 1953; zasebna masovna grobnica u Ljeskarama | Razlikovati prethodnika, kasniji kompleks i zasebnu grobnicu. | [Drugi paket](../data/provere/lociranje.json#lociranje-groblja-drugi-2026-10-18), [preciziranje](../data/provere/groblja.json#groblja-preciziranje-2026-10-18). |
| Divičani, Vinac, Pljeva/Majevac | Tačku spomenika u Divičanima i grobnu parcelu u Vincu; za ostale nedostaje savremen izvor. Vinac ima i spomenik ratu 1992–1995. | [Jajce i literatura](../data/provere/groblja.json#groblja-jajce-literatura-2026-10-18). |
| Rataj, Ocrkavlje, Zavait/Humić, nekadašnja grobnica kod Hotela Sutjeska | Rataj: prenos ostataka; Ocrkavlje: grobnica nije spomenik brigadi; Zavait: parcela; Tjentište: grobnica uklonjena 1958. | [Foča](../data/provere/groblja.json#groblja-foca-2026-10-18). |
| Visoko, pojedinačni grob Filipa Kljajića | Tačku konkretnog groba. | [Gradske kosturnice](../data/provere/groblja.json#groblja-gradovi-2026-10-18). |
| Kalenderovci 1953, Rilić 1963, Korićani 1961, druga ilijaška grobnica iz 1969. | Razlikovati istorijske i sadašnje objekte. Kalenderovska grobnica iz 1974. je razrešena. | [Zbirni pregled](../data/provere/groblja.json#groblja-zbirni-pregled-2026-10-18), [gradovi](../data/provere/groblja.json#groblja-gradovi-2026-10-18). |
| Jelašinovci/Bojište, Husino, zasebna dobrljinska obeležja | Međusobni odnos; blizina i ista godina nisu dovoljni za spajanje. | [Preciziranje](../data/provere/groblja.json#groblja-preciziranje-2026-10-18). |

## Makedonija: otvoreni kataloški parovi

Poglavlje spomenika u katalogu iz 1986. pregledano je celo; ostala poglavlja nisu ([obrada knjiga](IZVORI.md#obrada-knjiga)). Pre rada proveriti zapis u bazi.

- **Канино:** česma uz prodavnicu je moguć par za 2/195; piramida 1/194 nema par. Kaninski obelisk nije česma.
- **Лабуништа, Старо Село, Дебреште, Подвис i obelisk na Ključu:** nisu pouzdano locirani.
- **Bez tačke:** Varnički kompleks, Bal Tepe, kvartovski spomenici Prilepa, nepoznati borac u Kočanima, flotacija u Probištipu, Slavej Planina na Karaormanu (nije selo Slavej), Pehčevo i dva bitoljska obeležja.
- **Samo tačka sela:** Podgorci, Oktisi, Radolišta, Zbaždi, Bosilovo, Brčevo, Drenok (Staro Nagoričane, ne Drenak u Kratovu), Dobrevo, Morani, Velebrdo, Trebište i Debreše kod Gostivara.
- **Ne spajati automatski:** misleševsku crkvenu ploču i česmu na trgu; vevčanski knjiški i današnji spomenik; radošku piramidu i česmu iz 1983; rudničku žensku figuru i obelisk; Stobi/Smesu i Palikuru; štipski spomenik rudarima i skulpturu pred Makedonkom; dve biste Vase Karajanova; dva obeležja na Karpošu. Karbunička česma nije postojeća skulptura, a dolanski spomenik je već unet pod Selcem.
- **Mogući duplikati:** Lavci (isti reljef, oko 100 m razlike), Štip, Isarski kompleks (oko 1 km) i Kočani, amfiteatar (oko 600 m).
- **Mala Crčorija:** III ili 17. brigada, nerazrešeno. Commons česma u Radolišti posvećena je 1913/1914.

Dokazi: [pilot](../data/provere/makedonija.json#makedonija-pilot-2026-10-18), [nastavak](../data/provere/makedonija.json#makedonija-nastavak-2026-10-19), [drugi paket](../data/provere/makedonija.json#makedonija-paket2-2026-10-19), [treći paket](../data/provere/makedonija.json#makedonija-paket3-2026-10-19), [opštinski registri](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-4-mk).

## Crna Gora: identiteti i sačuvani tragovi

Tragovi čekaju nov konkretan dokaz, bez automatskog nastavka pretrage.

- **Poznati identiteti:** Krstac na Goliji = `gornje-caradje`; Trijebač = `radevici`, mesto Rogami (Trijebač); Lazine = `jastreb`.
- **Herceg Novi:** Baošići imaju dva objekta u registru naspram jednog zapisa. Đurkovićev spomenik iz beleške razlikovati od biste. Za Milana Vukovića razjasniti bronzanu i gipsanu izvedbu u školskom holu. Karton Kameno daje GPS Ratiševine, a karton Sutorina/Mojdež ima protivrečan broj žrtava. [Uzorak studije](../data/provere/lociranje.json#herceg-novi-studija-uzorak20-2026-11-10).
- **OSM:** Lovćenski odred, n5519788722, naspram Google naziva „Lovćenska vila“; Jakub Kubur kod Boljanića, n8991363785, nepotvrđen identitet.
- **StoryMap:** „Voda Partizanka“ u Stravču nema potvrđenu tačku.
- **Danilovgrad:** dve gradske kosturnice imaju procenjene položaje; onu iz 1974. autor kataloga nije našao 2025. Ukradene ili pohranjene biste Miladina Pavličića i Vasilija-Žarka Đurovića ne vraćati na stare tačke.
- **Ulcinj:** „Spomenik palim borcima“ možda je postojeći Spomenik Pobjede.
- **Velika:** približno uz staru školu, po nalogu korisnika.

[Izvori CG](IZVORI.md#crna-gora), [Danilovgrad](../data/provere/lociranje.json#lociranje-danilovgrad-2026-10-18), [probna provera školskih bista](../data/provere/lociranje.json#lociranje-probni-2026-10-18). Fotografije dostavljene u razgovoru su u `izvori/cg/facebook/`.

## Preostale prepreke i koristan novi dokaz

Pre nastavka proveriti zapis po ID-ju i mestu: kasnija obrada je mogla razrešiti prepreku.

| Trag / problem | Potreban dokaz | Evidencija |
|---|---|---|
| Doli (Piva) | Položaj skulpture, umesto centroida kompleksa. Za Krvavec ne vraćati poznati pogrešni GPS. | [Kandidati](../data/provere/lociranje.json#lociranje-kandidati-2026-10-18). |
| Gornji Podgradci, Dom „Lepa Radić“ | Postojanje istorijske postavke i današnji pristup. | [Husino i otvoreni tragovi](../data/provere/lociranje.json#lociranje-husino-2026-10-16). |
| Gornja Rijeka | Nova tačka posle najavljenog preseljenja prema groblju. | [Odluke](../data/provere/odluke.json). |
| Podoška, Monj, Omladinska pruga u Nemili, Lušci Palanka, Suhopolje | Identitet i obuhvat kompleksa; za dom i memorijalna namena. | [Odloženi kompleksi](../data/provere/lociranje.json#lociranje-kompleksi-2026-10-16). |
| Pleterje, Dolenjske Toplice, Uršlja Gora i preostali slovenački kandidati | Tačka ili muzejska namena; na Uršljoj Gori razlikovati drugi objekat od ploče na domu. | [Husino](../data/provere/lociranje.json#lociranje-husino-2026-10-16). |
| Vučitrn, Cazin, Kneževo, Rakovačke Bare; Bogomila, Lazar Jauković | Položaj pravog objekta. Cazinski spomenik nije kuća Nurije Pozderca. | [Prioritetni prolaz](../data/provere/lociranje.json#lociranje-prioritet-2026-10-16). |
| Palisad, sporni zid u Bečeju, bista u Kamenici; Lipovac kod Aleksinca | Identitet obeležja; za Lipovac nije potvrđena veza sa belegom na Obloj glavi. | [Treći](../data/provere/wiki.json#wiki-propusti-paket3-2026-10-19) i [peti paket](../data/provere/wiki.json#wiki-propusti-paket5-2026-10-19). |
| Vučje, školski spomenik u Jablanici, Slatina kod Šapca | Preciznija tačka objekta. | [Nastavak](../data/provere/wiki.json#wiki-propusti-nastavak-2026-10-19), [treći](../data/provere/wiki.json#wiki-propusti-paket3-2026-10-19) i [četvrti paket](../data/provere/wiki.json#wiki-propusti-paket4-2026-10-19). |
| Unutrašnje delo Nebojše Mitrića u Užicu | Identitet i položaj; nije Anastasijevićev spomenik ispred muzeja. | [Hronologija skulpture](../data/provere/izvori.json#skulptura-hronologija-2026-10-18). |
| Sredgora, Palača, Šćitarjevo, Mali Izvor, Samoš | Sredgora: izričito procenjena tačka; Palača: odnos starog i novog objekta; Samoš: nesaglasne brojke žrtava. | [Deveti](../data/provere/wiki.json#wiki-propusti-paket9-2026-10-19) i [deseti paket](../data/provere/wiki.json#wiki-propusti-paket10-2026-10-19). |
| Darda, Padina, Pugled, Čukljenik, česma u Brodu | Darda: tačka pre preseljenja; Padina: moguć sudar biste i spomenika; Pugled: moguće dve celine; Čukljenik: NOB namena; Brod: Wiki povezuje model drugog objekta. | [Jedanaesti](../data/provere/wiki.json#wiki-propusti-paket11-2026-10-19) i [dvanaesti paket](../data/provere/wiki.json#wiki-propusti-paket12-2026-10-19). |
| Petrinja (tri kartona), Kamanje, Popadija | Registar daje zamenske slike, a Geoportal grešku ili preširok obuhvat. | [Hrvatski registar](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-1-hr). |
| Osijek, uklonjena dela | Istorijski položaji po Baliću: Park kulture na Bulevaru JNA, ulaz u Tvornicu šećera, uz Dravu, park donjogradskih kasarni. | [Ulice i parkovi](../data/provere/lociranje.json#lociranje-ulice-2026-10-20). |

## Korisne odluke o muzejima i složenim celinama

| Objekat | Razrešen identitet ili ograničenje |
|---|---|
| Pula, Slovenj Gradec, Vis | Današnji muzeji povezani sa ustanovama iz starog kataloga. Visov marker označava tvrđavu Gospina Baterija. |
| Makarska, Vila Irena | Potvrđen je izložbeni prostor, ne i kontinuitet memorijalne zbirke. Nekadašnji Muzej revolucije je u palači Tonoli, zatvoren. |
| Podgora, Spomen-dom | Istorijska lokacija, prenamenjena u turistički ured i kino. |
| Novi Sad, Vojislava Ilića 15 | Nekadašnji muzej štampe je u postojećoj Partizanskoj bazi; bez drugog markera. |
| Beograd, Banjički venac 12 / Rajka Mitića 12 | Muzej zatvoren 2000; zbirka u depou Muzeja grada Beograda. |
| Ljubljana, Tiskarna Podmornica | Cesta na Brdo 95; zbirka nije potvrđena kao aktivna. |
| Bugojno, Vila Gorica | Istorijski muzej „Tito u ovom kraju“, ruševine. |
| Prohor Pčinjski, ASNOM | Istorijska soba i uklonjene ploče; nije dokaz trajno očuvanog muzeja. |
| Jabuka kod Prijepolja | Zatvoreni muzej u kompleksu Boško Buha; zbirka u Muzeju u Prijepolju. |
| Mlinište | Muzej partizanske pruge u bivšoj stanici, približno; obris zgrade nije potvrđen. |
| Manastir Lovnica | Muzej NOB Birač pripada istom kompleksu i markeru spomen-groblja. |
| Trnovski gozd, bolnica Pavla | Povezana sa spomenikom na Hudem polju; ne vraćati radni duplikat. |
| Banja Luka, Trg palih boraca | Spomenik i grupa bisti su različiti objekti. Jovo Bijelić, Ante Jakić, Rade Ličina, Šefket i Vahida Maglajlić i Danko Mitrov su na grupnom markeru; Kasim Hadžić ima svoju tačku, a Mitrov u Vrbanji je drugi predmet. |
| Drvar, Korčanica, Garavice | Kompleksi su razrešeni; ne unositi ponovo. |

Dokazi: [Pula](../data/provere/lociranje.json#lociranje-muzej-pula-2026-10-18), [Slovenj Gradec](../data/provere/lociranje.json#lociranje-muzej-slovenj-gradec-2026-10-18), [Vis](../data/provere/lociranje.json#lociranje-muzej-vis-2026-10-18), [odluke](../data/provere/odluke.json).

## Hrvatska: rušenje i opstanak

- **Šira provera opstanka je obustavljena po nalogu korisnika**; nastavak traži novu odluku o obimu. Dokazi: [49 unosa](../data/provere/hrvatska.json#hrvatska-49-2026-10-16), [trijaža ostalih](../data/provere/hrvatska.json#hrvatska-ostali-2026-10-16), [70 povezanih](../data/provere/hrvatska.json#hrvatska-povezani-70-2026-10-16), [pilot 20](../data/provere/hrvatska.json#hrvatska-pilot-20-2026-10-16), [Hrženjakove preskočene stavke](../data/provere/hrvatska.json#hrzenjak-preskoceni-2026-10-20).
- Hrženjak 2002 (`data/knjige/hrzenjak-2002.json`): srušeni i uklonjeni bez tačne tačke su u arhivi. Proveru duplikata čeka 28 stavki sa našim spomenikom do 1,5 km (`hrzenjak-preskoceni-priblizni-2026-10-20`).
- Ne ponavljati rangiranje „ostatka 792“ bez knjiškog para ili dojave sa terena, ni izbor sela samo po jedinstvenom imenu bez provere države.

| Otvoren slučaj | Poslednje poznato | Šta nedostaje |
|---|---|---|
| Garešnica, `garesnica` | [Vest](https://www.garesnica.garesnica.hr/index.php/vijesti/2275-sa-skupstine-garesnickih-antifasista.html) 31.3.2025: premeštanje ploča kod Doma zdravlja, parkovski spomenik postaje pozornica. | Dokaz izvršenih radova i tačka ploča. |
| Krapanj, `krapanj` | Knjiga: rušenje 1992; [vest 2008](https://sabh.hr/wp-content/uploads/2021/05/Glas_broj_58.pdf): oštećena petokraka. | Datiran dokaz baš tog obeliska. |
| Borovo naselje, `djeletovci-spomenik-nob` | Povučen zbog pogrešne tačke; [OSM kandidat](https://www.openstreetmap.org/node/2988662336) nije saglasan sa ortofotom. | Nezavisna tačka postolja. |
| Vinkovci, `vinkovci`; Županja, `zupanja-bivsi-spomenik-nob` | Povučeni kao nepotvrđeni; Vinkovci su mešali dva spomenika. | Kasniji dokaz postojanja i tačke. |
| Zaton kod Šibenika | — | Dokaz opstanka. |

## Evidencija provera

Pregledane ID-jeve preskočiti dok nema novog dokaza.

| Obrađen skup | Izveštaji |
|---|---|
| Približno lociranje u sela | [Prebačeni i izuzeci](../data/provere/lociranje.json#priblizno-sela-2026-10-18), [selo po opštini](../data/provere/lociranje.json#lociranje-sela-opstina-2026-10-20), [zaseoci u BiH](../data/provere/lociranje.json#lociranje-zaseoci-geonames-2026-10-20), [ostale republike](../data/provere/lociranje.json#lociranje-sela-republike-2026-10-20). Gradovi nisu obuhvaćeni. |
| Sačuvane Wiki i OSM tačke | [Približni](../data/provere/lociranje.json#lociranje-priblizno-offline-2026-10-20) i [bez lokacije](../data/provere/lociranje.json#lociranje-bez-offline-2026-10-20); ponoviti tek posle novog preuzimanja. |
| Adrese sa jednim mestom, ulice, trgovi i parkovi | [Sidra iz adrese](../data/provere/lociranje.json#lociranje-sidra-2026-10-20), [ulice](../data/provere/lociranje.json#lociranje-ulice-2026-10-20). Otvoreno: Makedonija, jer Overpass nije odgovorio. Imena koja se poklapaju samo osnovom proveriti ručno. |
| Google pretraga po nazivu | Ne ponavljati (korisnik, 20.10.2026): 1 tačka na 90 bisti, odnosno 1 na 73 važnija predmeta. [Proba](../data/provere/lociranje.json#google-biste-srbija-2026-10-20). |
| Prioritetne grupe 23.10. | [Hrvatski registar](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-1-hr), [Leskovac](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-2-leskovac), [važniji](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-3-vazniji), [Makedonija](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-4-mk), [kuće heroja](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-5-kuce), [elaborati](../data/provere/lociranje.json#lociranje-prioriteti-2026-10-23-6-elaborati). |
| Raniji ciljani prolazi | [Završni](../data/provere/lociranje.json#lociranje-zavrsni-prolaz-2026-10-16), [prioritetni](../data/provere/lociranje.json#lociranje-prioritet-2026-10-16), [muzeji](../data/provere/lociranje.json#lociranje-muzeji-2026-10-16), [Husino](../data/provere/lociranje.json#lociranje-husino-2026-10-16), [kompleksi](../data/provere/lociranje.json#lociranje-kompleksi-2026-10-16). |
| Grobni zapisi | [Prvi](../data/provere/lociranje.json#lociranje-groblja-2026-10-18), [drugi](../data/provere/lociranje.json#lociranje-groblja-drugi-2026-10-18), [zbirni pregled](../data/provere/groblja.json#groblja-zbirni-pregled-2026-10-18), [preciziranje](../data/provere/groblja.json#groblja-preciziranje-2026-10-18), [gradovi](../data/provere/groblja.json#groblja-gradovi-2026-10-18). |
| Preskočeni Wiki parovi | Prvi uzorak, nastavak i paketi 3–12 u [`wiki.json`](../data/provere/wiki.json), ključevi `wiki-propusti*`. |
| Spisak bez lokacije naspram Wiki stranica i OSM-a | Ključevi `*-bez-lokacije-xiwl-tacke-*`, `hr-bez-lokacije-osm-tacke-2026-10-22` i `rs-mk-duplikati-xiwl-spojeni-2026-10-22`; srpski i makedonski sporni parovi su razrešavani u [33 identiteta](../data/provere/lociranje.json#identiteti-33-rs-mk-2026-10-26). |
| Izbor važnijih kandidata | [Kriterijumi i isključeni predmeti](../data/provere/lociranje.json#kriterijumi-vaznosti-bez-neuspelih-2026-11-10). |
| Identitet fotografija | [Provera sumnjivih parova](../data/provere/fotografije.json#fotografije-identitet-2026-10-26). Jasenak: datum druge akcije nije razrešen (ploča 15.9, bilten 16.9.1941). |

Za Dragočaj i Derventu proveriti zabeležene razloge odbijanja para. Titomenikova tačka Prilepa je u Berlinu.

## Održavanje

Postupci su u [žetvi](../.claude/skills/spomenici-zetva/SKILL.md), [identitetu i stanju](../.claude/skills/spomenici-zetva/references/lociranje-i-stanje.md) i [proveri trajnih veza](../.claude/skills/spomenici-provera/SKILL.md#veze-radnih-zapisa-i-knjiga). Posle rada izmeniti ili ukloniti odgovarajući otvoreni red; ishod ture i brojke idu u `data/provere/`, ne ovde.
