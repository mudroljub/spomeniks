# Lociranje

Kada je lokacija dovoljno precizna, šta se prvo traži i kako se potvrđuje. Metode pretrage na mreži su u skilu [spomenici-lociranje-online](../../spomenici-lociranje-online/SKILL.md), rad sa Google mapama u [Google mapama](google-mape.md), a duplikati, opstanak i izbor spiska u [duplikatima i stanju](duplikati-i-stanje.md).

## Grupe lokacije

Tri grupe (korisnik, 2026-12-28), iste kao u filteru aplikacije:

| Grupa | Kada | Gde |
| --- | --- | --- |
| **tačna** | potvrđena tačka po kojoj putnik lako nađe spomenik | mapa |
| **približna** | nema tačke, ali postoji fotografija ili konkretan `polozaj` po kome putnik nalazi spomenik (kod škole, ispred doma, ulica) | mapa, `priblizno: true` |
| **nepoznata** | zna se samo naselje | `data/van-mape/bez_lokacije.json`, polje `naselje` |

- **Šta nije položaj:** `opis`, nekadašnja privatna kuća bez adrese, „u ataru naselja“ i „tačan položaj nije poznat“. Takav marker je putniku bez vrednosti i navodi ga na pogrešan trag (korisnik, 2026-12-26).
- **Stavka sa slikom** ne ostaje bez lokacije, nego ide na mapu kao približna. Za česme i ploče važi i [uslov za mapu](standard.md#obuhvat).
- **Približna tačka** je centar naselja iz `alati/naselja_osm.json`, i u gradu. Selo mora biti u opštini iz izvora: „Dubica“ na spomenicinob.info je Kozarska Dubica, a ne istoimeno selo 75 km dalje. Imena se porede samo unutar iste države.
- Pre premeštanja sa mape pročitaj samu stranu izvora, ne samo indeks knjige: ona često daje uže mesto ili sliku.

### Dovoljna preciznost

Merilo je da putnik lako pronađe spomenik, bez proizvoljnog praga površine ili metara (korisnik, 2026-11-09).

- **Mali park:** kad je potvrđeno da je spomenik u konkretnom lociranom malom parku, to je tačna lokacija i bez podnožja statue. U velikom parku poput Šumarica potreban je uži položaj.
- **Ustanova:** kad je spomenik potvrđen u današnjoj školi, klinici ili muzeju, dovoljan je njen položaj; nije dovoljna istoimena ili nekadašnja ustanova. Navedi da li je u dvorištu ili unutra.
- **Odredište mora pomoći putniku:** centroid parka može pasti u zgradu. Kad podnožje nije poznato, izaberi potvrđen prilaz ili ucrtanu stazu unutar parka i zabeleži da je to odredište za park. Ne izmišljaj ulaz ni prohodnost koju karta ne potvrđuje.
- **GPS fotografa** podržava lociranje malog parka samo kad fotografija i drugi izvor potvrđuju i spomenik i park.
- **Nije dokaz tačke:** centar sela, neimenovan OSM čvor, ulaz u groblje, prilaz ili parking, GPS fotografa van male celine i Wiki procena („exact location unknown“, „roughly“). Kataloška oznaka „na mapi“ takođe ne znači da je tačka precizna.
- Koordinate sa srpske Vikipedije i Wikidate umeju da promaše i oko dva kilometra: bez potvrde u OSM-u, na snimku ili u adresi su samo kandidat. Kad se dva nova izvora slažu, a naša tačka je drugde, proveri da li je spomenik premešten.
- Ako tačka nije potvrđena, sačuvaj kandidata i razlog u evidenciji.

### Odakle tačka, redom

1. GPS iz metapodataka fotografije, sa Commons-a ili druge: za MediaWiki fajl `prop=imageinfo&iiprop=metadata`, bez preuzimanja, a inače original i `magick identify -format '%[EXIF:GPSLatitude]'`. [Kada GPS potvrđuje mesto](../../spomenici-slike/references/pravila-za-fotografije.md#tačka-sa-fotografije).
2. Jedan Overpass upit oko sela iz `alati/naselja_osm.json`, i za `historic` i za `tourism=artwork`, jer su biste i skulpture često samo umetnička dela, sa `subject:wikidata` ličnosti: `nwr(around:2000,lat,lon)[historic~"memorial|monument"]; nwr(around:2000,lat,lon)[tourism=artwork];`.
3. Uparivanje po imenu sa zbirnim izvorima (Partisan Memorials Wiki, OSM), preuzetim jednim prolazom.
4. Sajt opštine ili lokalne vesti, koje često imaju i godinu, autora i tačno mesto („ispred biblioteke“).
5. Google mape, po opštini ili po spomeniku iz grupe najvišeg prioriteta, nikad pretraga po svakom zapisu.

OSM objekat sa oznakom `panoramax` ili `image` potvrđuje tačku i daje slobodnu fotografiju. Snimci iz vožnje kroz selo bez takvog objekta skoro nikad ne pokažu spomenik.

## Prioritet

**Važnost i šansa zajedno, spomenici pre bisti** (korisnik, 2026-11-09). Najpre izgledni važniji spomenici, statue i memorijalne celine (`vrstePoVaznosti` u `src/utils/vaznost.js`), pa unutar grupe konkretan trag i šansa nalaženja. Lakše lociranje ili veći broj bisti iz jednog izvora nije razlog da potisnu izgledan važniji spomenik; biste dolaze posle njih ili kao usputna dopuna istog izvora. Predmet bez novog traga se ne ponavlja unedogled. Iz spiska bez lokacije prvo se traže statue i spomenici (korisnik, 2026-12-27). Uklonjeni i srušeni dolaze poslednji, a i oni dobijaju tačku kad je poznata.

Red ispisuje `python -I alati/red.py lokacije` (`--drzava`, `--broj`). Procenu šanse i belešku o tragu i prepreci upiši u `data/provere/lociranje.json#lociranje-otvoreno`. Predmet koji tu već ima belešku ponovi samo uz nov karton, kartu, fotografiju ili terenski dokaz, ili kad se na njega primenjuje novo pravilo.

### Šansa prema tragu

| Trag | Šansa | Proveriti pre promene |
|---|---|---|
| Mala celina već potvrđena, nedostaje samo podnožje | najviša | Da se dokaz odnosi na taj objekat i da je tačka u toj celini. |
| Imenovan park, trg ili ustanova, uz fotografiju dela | visoka do srednja | Današnji položaj i obuhvat. |
| Tačka baš tog spomenika u stručnom popisu (npr. mapa baze S. Horvatinčić) | visoka do srednja | Šta se na njoj vidi na snimku ulice; na njoj ume da bude samo šuma ili prazna parcela. |
| Zvanični karton sa parcelom ili kućnim brojem | srednja do visoka | Da parcela važi za isti predmet; široka parcela nije tačka. |
| Fotografija bez korisne adrese | srednja uz GPS ili susedne zgrade | Original, metapodaci i natpis; susedne Commons fotografije istog autora, snimljene minut ranije ili kasnije, često pokažu zgradu. |
| Poznat autor ili opis „u parku“, „na trgu“, bez tačke i fotografije | niska | To govori o važnosti, ne o mestu. Prvo uporedi autora sa spomenicima na mapi u istom mestu: često je duplikat sa drugom godinom ili posvetom. |
| Samo naselje ili ranije odbijen kandidat | niska | Tek uz nov stručni karton ili terensku fotografiju. |
| Uklonjen, zatvoren, preseljen ili nejasnog identiteta | najniža | Prvo šta putnik danas može da nađe. |

Prolaze označene kao zatvorene ne ponavljaj, naročito masovnu Google pretragu po nazivu (korisnik, 2026-10-20): `python -I alati/red.py izvori --trazi "prolazi lociranja"`.

## Ture

Radi se u turama od po 10 predmeta, izabranih prema prioritetu (korisnik, 2026-11-09). Deset je broj pregledanih predmeta, ne obaveznih uspeha: svaki dobija potvrđenu izmenu ili obrazložen nerešen ishod, pa se proverava i prijavljuje cela tura, bez prekida posle nekoliko lakih.

- **Prag je najmanje 50% potvrđenih lokacija** (korisnik, 2026-11-09), ali on sam ne dokazuje efikasnost: u napor uračunaj i preliminarne pretrage, neuspele zahteve i vreme. Odvojeno beleži potvrđene lokacije, kandidate, razrešene identitete i sklonjene pogrešne oznake.
- **Plan prethodi pretrazi:** za kandidata navedi važnost, konkretan izvor položaja, raniji ishod i zašto sada ima bolju šansu. Prednost imaju registarski broj ili EŠD, imenovana današnja ustanova i već potvrđena mala celina; prvo predmeti odloženi samo zbog neizmerenog podnožja. Ne izmišljaj procente pouzdanosti.
- **Ne popravljaj skor promenom imenitelja:** čuvaj prvobitni izbor. Ako menjaš izbor ili metod, zabeleži zašto i dotad utrošen napor.
- **Tura se ne širi usput:** susedno obeležje koje se vidi iz istog otvaranja upiši odmah, a ostale spomenike iz istog izvora ostavi u evidenciji za posle.
- **Menjaj izvor čim se pokaže prepreka:** kad nema GPS-a, ustanova nije ista ili je satelitski detalj zaklonjen, pređi na adresu, registarski karton ili plan. Više opštih upita i preuzetih slika nije napredak bez novog podatka o položaju.
- **Isti naziv nije isti prostor:** mali Park skulptura nije ceo Muzej Jugoslavije, a nov park iz 2022. ne locira statuu iz 2002.
- **Svež OSM može rešiti stari promašaj:** ako raniji izvod nije imao imenovan objekat, pre široke pretrage proveri nov ograničen isečak i u dokaz upiši ID i verziju.

Primeri i granice: `data/provere/lociranje.json#izbor-deset-prag-polovina-2026-11-09` i `data/provere/lociranje.json#deset-prioriteta-novi-kriterijum-2026-11-09`. Hrvatski registar ima [svoj postupak](pretrage-i-fotografije.md#hrvatski-registar-karton-i-geometrija).

## Muzeji i nekadašnje postavke

- Za staru muzejsku adresu proveri današnju ustanovu i postavku. Ime zgrade ili njen centroid ne potvrđuju da je u njoj i dalje muzej NOB-a.
- Istorijska uloga zgrade sama ne potvrđuje muzej, spomen-kuću ni ploču, a `muzej` se ne određuje samo po nekadašnjoj postavci.
- Ako je postavka preneta, sačuvaj to u opisu sa datumom dokaza, bez pretpostavke da se unutrašnjost može obići (Donja Trnova, spomen-kuća „Oslobođenje“: postavka je 2023. bila u depou Muzeja Semberije).

## Literatura i grobni objekti

Za više nerešenih lokacija biraj izvore po verovatnoći da daju upotrebljiv položaj i po broju otvorenih objekata koje pokrivaju. Prednost imaju regionalni evidencioni kartoni, konzervatorski elaborati, karte i katastarski prilozi; lokalne monografije i zbornici pomažu kad daju mikrotoponime, opis sahrane ili preseljenja. Ne obrađuj redom stotine stranica ratne istorije bez podataka o mestu.

- Pre preuzimanja proveri `python -I alati/red.py izvori`. Razlikuj bibliografski zapis, preglednik i stvarno dostupan pun tekst; zabeleži šta je pročitano, a šta samo pronađeno ili preuzeto.
- Najpre pregledaj sadržaj, registar i dodatke jednog dokumenta koji pokriva izglednu grupu. Tekst izdvoji jednom, pa pretražuj nazive mesta, stare administrativne granice, imena i korene `groblj`, `kosturn`, `grobn`, `ekshum`, `prenes`, `premješt`, `ukop`, `sahran`, `parcela`. Presudan nalaz proveri na skenu.
- Iz jednog izvora izdvoji sve otvorene objekte uz stranu, opis položaja, fotografiju ili kartu i datum opisanog stanja. Popis poginulih i mesto pogibije nisu popis današnjih grobova.
- U dokazima sačuvaj stvarni oblik: groblje, kosturnica, zajednička ili pojedinačna grobnica. Razlikuj ceo kompleks, pojedinačni grob i istorijskog prethodnika; kod prenosa ostataka poveži staro i novo mesto, ne pravi duplikat.
- Zbirna tabela potvrđuje obuhvat istorijske evidencije, ne pojedinačne lokacije ni današnji broj objekata.
- Posle probnog dokumenta odvojeno izmeri nove tačke, razrešene identitete i kandidate. Ako nema opisa položaja ili prenosa, promeni izvor; preuzete strane nisu rezultat lociranja.

Obrađenost izvora ostaje u `data/izvori/evidencija.json`, a rezultati u `data/provere/`; njihove brojke ne kopiraj u skil. Integritet pokreni po završenom paketu, ne za svaki unos.
