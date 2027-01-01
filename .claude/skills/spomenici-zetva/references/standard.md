# Standard zapisa

Obavezno za svaki novi ili izmenjen spomenik. Redosled polja je `REDOSLED` u [zapis.py](../../../../alati/zapis.py), tipovi su u [tipovi.d.ts](../../../../data/tipovi.d.ts), a prazna polja se izostavljaju.

| Odeljak | Polja |
| --- | --- |
| [Obuhvat](#obuhvat) | šta ulazi u projekat |
| [Zapis i ID](#zapis-i-id) | `id`, `izvor`, `ocena`, `prednost`, `drzava` |
| [Mesto i lokacija](#mesto-i-lokacija) | `mesto`, `koordinate`, `priblizno`, `naselje`, `polozaj`, `celina`, `nepristupacan` |
| [Vrsta](#vrsta) | `vrsta`, `brojBisti` |
| [Naziv, natpis i opis](#naziv-natpis-i-opis) | `naziv`, `nazivEn`, `natpis`, `opis` |
| [Posveta, autor i godina](#posveta-autor-i-godina) | `posveta`, `autor`, `godina` |
| [Članci](#članci) | `wiki`, `wikiEn` |
| [Slike](#slike) | `slika`, `slikaPotpis`, `slikaIzvor`, `slikaOdnos`, `slikaNekad`, `poredjenje` |
| [Stanje](#stanje) | `stanje`, `stanjeIzvor`, `vrediSpolja` |

## Zvanični registri kao osnova kvaliteta

**Najviši prioritet izvora** (korisnik, 2026-10-21): zvanični registri i stručne evidencije nadležnih zavoda, ministarstava i lokalnih uprava prvi su izbor za žetvu, dopunu, proveru i ispravku postojećih podataka. Njihov prinos nije samo broj novih spomenika: računaju se i potvrđeni identiteti, razrešeni duplikati i ispravke polja. Unutar ove grupe važi redosled važnosti spomenika. Dostupne izvore i raniju obradu daju `python -I alati/red.py izvori` i [plan izvora](../../../../docs/IZVORI.md#plan-stručnih-evidencija).

Prvenstvo ne znači slepo prepisivanje:

- Proveri da karton govori o istom objektu i razdvoji datum izdanja, terena, podizanja i obnove.
- Dokumentovana greška u registru ili noviji konkretan dokaz imaju prednost; razliku i obrazloženje sačuvaj u evidenciji odluka.
- Odsustvo iz registra ne dokazuje nepostojanje ili uklanjanje, a upis ne potvrđuje današnji opstanak.
- Potvrđene precizne koordinate ne zamenjuj grubom tačkom registra.

## Obuhvat

Samo spomenici NOB-a i Drugog svetskog rata iz jugoslovenske perspektive. Presudna je posveta, a ne godina podizanja.

**Ne dodaju se:**

- Prvi svetski i stariji ratovi (Mojkovačka bitka 1916, Neznani junak na Avali), železničke nesreće i NATO bombardovanje;
- ratovi 1991–1999: branitelji, VRS, ARBiH, HVO, šehidi, „otadžbinski rat“;
- četnici i domobranci, „žrtve komunizma“ i posleratni pokolji (Bleiburg, Križni put, „zamolčane žrtve“);
- partizanske bolnice, tehnike, staze, domovi, bunkeri i ulice bez spomenika;
- manastiri, i kad su nekad bili mesto događaja (umesto Prohora Pčinjskog važi Memorijalni centar ASNOM-a u Pelincu).

**Granični slučajevi:**

- Spomenik posvećen svim ratovima, sa delom za NOB, ostaje (Trubjela).
- **Prenamenjen spomenik** (korisnik, 2026-12-26): kad od NOB obeležja nije ostalo ništa, ide u arhivu, jer putnik očekuje spomenik NOB, a zatekne drugi. Ako je NOB deo sačuvan (skulptura, imena poginulih), ostaje na mapi, a promena se navodi u opisu.
- **Van Jugoslavije** (korisnik, 2026-12-27) ulaze samo spomenici jugoslovenskim borcima i žrtvama Drugog svetskog rata, u granicama mape; grob ili groblje bez spomenika nije dovoljno.
- **Obeležja Holokausta** ulaze nezavisno od godine postavljanja (korisnik, 2026-11-09).
- **Spomen-česme i ploče** (korisnik, 2026-12-29) su na mapi samo ako imaju sliku ili poznat natpis. Autor, opis, godina ili adresa nisu dovoljni, ni kad naziv pominje heroja ili događaj. Ostale idu u arhivu i vraćaju se kad im se nađe fotografija.

**Različiti ratovi na istom mestu** (korisnik, 2026-12-30): u mnogim mestima jedan pored drugog stoje spomenici Prvog svetskog rata, NOB-a i ratova 1991–1999, i to je čest izvor grešaka. Blizina i opšti naziv („Spomenik“, „palim borcima“) zato nisu dokaz da su Google mesto, fotografija ili podatak o našem spomeniku. Potreban je izričit pomen NOB-a ili Drugog svetskog rata, ime sa spomenika ili fotografija koja se slaže sa našom.

Da li zapis iz obuhvata ide na mapu, u spisak bez lokacije ili u arhivu, određuje [jedna tabela](duplikati-i-stanje.md#gde-zapis-ide).

## Zapis i ID

- **Upis** ide uvek preko funkcija iz `alati/zapis.py`, koje same raspoređuju polja po fajlovima i čuvaju format (UTF-8, CRLF); pravila su u [AGENTS.md](../../../../AGENTS.md#upis-zajedničkih-podataka).
- **id** se dodeljuje jednom, pri unosu: `novi_id(mesto, naziv, zauzeti, odrednica='')` iz `alati/id_spomenika.py`, pod istom bravom kao upis, a `zauzeti_idjevi` iz `alati/zapis.py` obuhvata mapu, spisak bez lokacije i arhivu. Izvodi se iz domaćeg mesta i prepoznatljivog naziva, npr. `vukovar-dudik`: mala ASCII slova, cifre i crtice. Kod sudara koristi potvrđenu odrednicu ako je ima, zatim broj. Samo ime mesta (`kosmaj`) nosi jedino njegov najvažniji spomenik.
- **Promena ID-ja:** promene vrste, naziva ili položaja zadržavaju dodeljeni ID, osim kad on navodi pogrešno mesto ili ima iskvarenu, odsečenu ili englesku reč. Tada se menja, uvek alatom `python -I alati/promeni_id.py <stari>=<novi>`, nikad ručno. Stari link se ne preusmerava (korisnik, 2027-01-01).
- **izvor:** poreklo podataka (OSM, Commons, registar, knjiga). Alat ga piše u zapis, a funkcije za čuvanje ga premeštaju u `data/izvori/izvori.json` (ID → URL), zajednički za sve spiskove. Nikad se automatski ne koristi za dugme „Više“.
- **proveraLokacije, proveraOpstanka:** isto tako se izdvajaju, u `data/provere/provere-spomenika.json`. Polje `kandidati` ostaje uz stavku bez lokacije.
- **ocena, prednost:** izvedena polja koja računaju funkcije za čuvanje, po [pravilima bodovanja](../../../../docs/BODOVANJE.md#algoritam). Čuveni se ne biraju ručno.
- **drzava:** engleski naziv iz spiska `Drzava` u `data/tipovi.d.ts`.

## Mesto i lokacija

- **mesto:** domaći naziv mesta u svakoj državi, u obliku „Grad (deo grada)“, bez engleskih reči. Jezik i pismo su u [nazivima](../../spomenici-nazivi/SKILL.md#jezik-po-državi). Uzima se iz samog izvora ili iz OSM-a, a ne iz najbližeg sela u alatu: tako je česma u Rakovici bila upisana kao Pinosava.
- **koordinate:** 7 decimala.
- **priblizno:** `true` kad nema dovoljne potvrde mesta spomenika; kad se ona nađe, polje se briše. Šta je dovoljno precizno, a šta približno, određuju [grupe lokacije](lociranje.md#grupe-lokacije).
- **naselje:** `{lat, lng}`, obavezno za stavku bez lokacije umesto koordinata: centar naselja iz polja `mesto`, na kome je aplikacija prikazuje uz filter „Nepoznata lokacija“ (korisnik, 2026-12-28). Istoimena sela su česta, pa tačka mora biti u opštini iz izvora; kad naselja nema na OSM-u, uzima se sedište te opštine. Nije lokacija spomenika i ne prelazi u `koordinate`.
- **polozaj:** uputstvo putniku gde spomenik stoji, npr. „Ispred osnovne škole“, kratko (`NAJDUZI_POLOZAJ` u `integritet.py`), latinicom i [jezikom po državi](../../spomenici-nazivi/SKILL.md#jezik-po-državi); vlastita imena ulica i ustanova ostaju u izvornom obliku. U prozoru se vidi samo uz `priblizno`, jer do tačne lokacije vodi navigacija (korisnik, 2026-12-27). Katastarski brojevi, brojevi rešenja, pozivi na kataloge i „nije potvrđeno“ idu u evidenciju provera (korisnik, 2026-12-26). U evidencijama i prepisima knjiga isto polje se zove `adresa`.
- **celina:** `id` parka, groblja ili zbirnog zapisa u kome spomenik stoji (korisnik, 2026-12-28). Celina i svaki njen spomenik su zasebni zapisi, oba na mapi; celina sama nema ovo polje. Upisuje se tek kad izvor, natpis ili fotografija potvrdi pripadnost, nikad samo po blizini. Šta je celina, a šta njen deo, određuje [obrada spomen-parka](spomen-park.md#šta-je-celina). U turi je cela jedna stanica.
- **Deo celine bez tačne lokacije preuzima njenu lokaciju**, bez `priblizno`, osim kad se celina prostire na više kilometara ili je i sama približna (korisnik, 2026-12-29; proverava `podaci.test.mjs`).
- **nepristupacan:** `true`, ručno, kad izvor potvrđuje da se do mesta ne može doći slobodno (vojni krug, ulaz samo uz dozvolu); razlog piše u `opis` ili `polozaj`. Nekadašnja kasarna ili ograđeno podnožje nisu razlog.

## Vrsta

| Vrsta | Šta je |
| --- | --- |
| `spomen-park` | više objekata ili uređen prostor |
| `muzej` | muzeji i veće namenske muzejske celine, poput Spomen-kuće bitke na Sutjesci |
| `spomenik` | umetničko delo poznatog autora ili veći spomenik |
| `spomen-groblje` | prepoznatljivo oblikovana memorijalna grobljanska celina za obilazak, sa arhitekturom, skulpturama ili pejzažnim sadržajem (Groblje oslobodilaca Beograda, Partizansko groblje u Mostaru); i mala, ako je umetnički oblikovana |
| `statua` | cela figura čoveka ili grupa figura |
| `bista` | svako pojedinačno poprsje |
| `biste` | zbirni zapis za potvrđenu zajedničku postavku više bisti (korisnik, 2026-12-29); svaka je zaseban zapis sa poljem `celina`, a `brojBisti` navodi ukupan broj dok neki od njih nedostaju |
| `spomen-kuca` | spomen-kuće, rodne i nekadašnje stambene kuće uređene kao mesta sećanja, i mali muzeji u njima |
| `spomen-obelezje` | običan kamen, stela, zid ili obelisk sa pločom; podrazumevano za svaki zapis bez dovoljno podataka o izgledu, dok se ne dokaže važnija vrsta (korisnik, 2026-12-27) |
| `reljef` | reljefna kompozicija ili portret na zidu, ploči ili samostojećem bloku, i u unutrašnjosti zgrade (korisnik, 2026-10-20) |
| `freska` | prizor na zidu: freska, mural ili zidni mozaik, i u unutrašnjosti zgrade (korisnik, 2026-12-31) |
| `spomen-cesma` | cela česma, i kad ima portretni reljef (korisnik, 2026-10-21) |
| `groblje` | obična i lokalna partizanska groblja, delovi običnih grobalja, pojedinačni i zajednički grobovi; niži prioritet |
| `spomen-ploca` | ploča samo sa tekstom |

- **Vrstu određuje izgled, ne naslov** (korisnik, 2026-10-20): Partisan Memorials Wiki i mesto sa jednim kamenom zove „Spomen Park“, a knjige skoro sve zovu „spomenik“.
- **Glavno delo određuje vrstu:** bista, statua ili veliki autorski spomenik sa česmom nisu `spomen-cesma`, a ploča sa reljefom portreta je `reljef`. Mozaik kao ukras obeliska, kosturnice ili zgrade ne menja njihovu vrstu. Freske u muzeju ili domu dobijaju svoj zapis kad su samostalno delo poznatog autora.
- **Kosturnica** je podrazumevano `groblje`, i bez slike (korisnik, 2026-12-28). Izuzetak je kad je glavni deo figura (`statua`), reljef (`reljef`) ili veće oblikovano delo (`spomenik`), odnosno uređena celina za obilazak (`spomen-groblje`). `spomen-obelezje` se za kosturnice ne koristi.
- **`spomen-groblje` traži potvrdu** oblikovane celine. Redovi grobova, ograda, centralna ploča, veličina, broj sahranjenih, naziv i poznat autor nisu dovoljni. Nejasan zapis bez fotografije dobija `groblje`, bez dodatne pretrage na mreži (korisnik, 2026-10-20).
- **Delo na groblju** razvrstava se kao `bista`, `statua` ili `spomenik`; vrsta celog groblja ne menja se prema njegovom centralnom delu. Isto važi za park i grobnicu sa bistama: vrsta prati celinu koju zapis predstavlja.
- Stanje i ocena su odvojeni od vrste: oštećenje ne briše memorijalni karakter.

## Naziv, natpis i opis

- **naziv:** po [skilu za nazive](../../spomenici-nazivi/SKILL.md), koji određuje izvor naziva, jezik, pismo i oblike.
- **Kratki naslovi** (korisnik, 2026-10-20 i 2026-12-31): naziv imenuje objekat, osobu, jedinicu ili događaj i staje u oko dva reda na telefonu (`NAJDUZI_NAZIV` u `integritet.py`). Datumi, broj žrtava, adresa, materijal, spisak imena i raniji naziv idu u opis kad nisu neophodni za razlikovanje; prvo otpadaju datumi, „Spomenik“ i „Zajednička“. Prevodi imaju isti obuhvat. Greške OCR-a se razrešavaju prema izvoru, bez izmišljanja nastavka prekinutog teksta.
- **nazivEn:** samo kad se razlikuje od izvornog; aplikacija ga preuzima samo na engleskom.
- **natpis:** tekst sa spomenika, doslovno, sa fotografije ili iz knjige. Iz knjige samo tekst pod navodnicima ili najavljen kao natpis, jer je kurziv bez navodnika često biografija. Novi red (`\n`) samo gde ima smisla (potpis, datum, ime i godine, stih), prazan red (`\n\n`) između ploča.
- **opis:** `{sh, en}`, oba obavezna: jedna ili dve kratke rečenice po [uputstvu ispod](#kako-se-piše-opis), do `NAJDUZI_OPIS` u `integritet.py` po jeziku (korisnik, 2026-12-26). `sh` je latinicom, [jezikom po državi](../../spomenici-nazivi/SKILL.md#jezik-po-državi).

## Posveta, autor i godina

- **posveta:** spisak Wikidata stavki (ličnost, jedinica, događaj), npr. `["Q9161"]`, ili kratak tekst kad nema odgovarajućeg članka, npr. `"Za 52 omladinca strijeljana 23. jula 1944. na Lazinama."`; to dvoje se ne meša. Svaka oznaka mora postojati u `data/posvete.json`. Postupak, sadržaj stavke i tekstualne posvete su u [autorima i posvetama](autori-i-posvete.md#posvete).
- **autor:** puno ime i prezime, više autora spojeno sa „ & “, bez uloga projektanta, vajara ili klesara (odluka korisnika). Kad autor nije potpuno siguran, iza imena ide „ (?)“ (korisnik, 2026-12-29); kad se izvori ne slažu, upisuje se onaj sa jačim dokazom, a neslaganje ide u `slucajevi.json`. Park dobija autora samo ako su sva dela u njemu jednog autora.
- **godina:** godina prvobitnog podizanja, kao tekst: `1961`, `1958-1960`, `pre 1960`, `posle 1960`, `oko 1960` ili `1960-ih`. Kad stručni izvor (monografija, naučni rad) potvrđuje jednu od različitih godina, važi ona. Kad dilema ostane, pri spajanju duplikata ili neslaganju izvora, bira se starija, jer novija obično označava renoviranje, premeštanje ili dogradnju (korisnik, 2026-10-20, 2026-10-21); potvrđene kasnije faze navedi u opisu. [Koji se datumi ne mešaju](autori-i-posvete.md#godine).

## Članci

- **wiki / wikiEn:** domaći (redom sh, sr, hr, bs, pa jezik države) i engleski članak na Vikipediji o konkretnom spomeniku, muzeju ili spomen-celini. Ne upisuju se biografije, članci o posveti, ratnom događaju, logoru umesto spomeniku logora, naselju, regionalni spiskovi ni stranice fotografija.
- Bez domaćeg članka na Vikipediji `wiki` može biti i proveren članak o konkretnom spomeniku van nje (korisnik, 2026-10-20), npr. akademski tekst ili novinski članak. Mape, registri, galerije, društvene mreže, knjige i opšti pregledi ne spadaju ovde.
- Bez `wiki` i `wikiEn` dugme „Više“ se ne prikazuje; članak se ne izvodi automatski iz izvora ili naziva.
- Posle novih linkova `python -I alati/jezici_clanaka.py` broji strane jezike članka, za ocenu.

## Slike

Izbor, licenca, potpis i identitet slike su u [pravilima za fotografije](../../spomenici-slike/references/pravila-za-fotografije.md), a redosled obrade u [skilu provere](../../spomenici-provera/SKILL.md#obrada-novih-slika).

- **slika:** `slike/spomenici/<id>.webp`, širine 400 px, kvaliteta 75, posle pravilne orijentacije i isecanja (`magick - -resize 400x -quality 75 out.webp`). Standardna putanja se u fajlovima mape ne upisuje, jer sliku označava `slikaOdnos`; čitači je vraćaju sami.
- **slikaPotpis:** „Autor, licenca“, a kad licenca nije poznata „Autor, izvor“. **slikaIzvor:** strana baš te fotografije, na koju potpis vodi; pri zameni slike menja se ili briše.
- **slikaOdnos** i male slike prave alati.

### Nekad i Sad

**poredjenje** je slika istog spomenika iz drugog vremena, za prekidač „Nekad | Sad“, koji se otvara na „Sad“, da putnik zna šta ga čeka (korisnik, 2026-12-25 i 2026-12-29; slajder je odbijen 2026-12-31).

- **Kada:** gde se vidi promena (srušen, oštećen, obnovljen, premešten, uklonjen), a i uz neoštećen spomenik kad stara slika pokazuje izradu, podizanje, otkrivanje ili raniji izgled (korisnik, 2026-12-30). Slika koja ne pokazuje sam spomenik ili njegovo mesto se ne upisuje.
- **Koliko:** samo jedna slika za poređenje, dakle ukupno dve u prozoru (korisnik, 2026-12-31). Ostale se čuvaju neprikazane u `slike/neprikazane/<id>/`: upisuje ih `skloni` iz `alati/neprikazane.py`, a ispisuje `python -I alati/neprikazane.py <id>`.
- **Oblik:** `{slika, odnos, kada, godina, prikazuje, potpis, fotograf, izvor}`, gde je `slika` `slike/poredjenje/<id>-<redni broj>.webp`, iste širine kao glavna.
- **kada:** staro stanje ne sme biti glavna slika (korisnik, 2026-12-29), pa je vrednost uvek `nekad`. `sad` je dozvoljeno samo uz stanje `uklonjen`, kad današnja slika prikazuje mesto bez tog spomenika.
- **godina** je godina snimka, „1981“, ili okvirno „1970-ih“, npr. prema godini knjige; izostavlja se kad se ne zna ni decenija (korisnik, 2026-12-30).
- **prikazuje** je opis iz zatvorenog spiska (`slikaPrikazuje` u `src/utils/jezik.js`), samo kad to potvrđuje izvor ili sam snimak; za običan stariji izgled se izostavlja.
- **Potpis** (korisnik, 2026-12-31): knjiga ili katalog se ne prikazuje, nego samo godina, koja vodi na izvor; za sajt Hronologija izlaganja skulpture piše „1951 · Hronologija“. Ime se prikazuje samo uz `fotograf: true`, kad `potpis` navodi fotografa ili licencu.
- **slikaNekad:** kad ruševina ili uklonjen spomenik ima samo sliku iz vremena dok je bio ceo, ona ostaje glavna, a ovo polje nosi godinu snimka (`true` samo kad se ne zna), pa na slici stoji tab „Nekad“ (korisnik, 2026-12-31). Ne upisuje se kad slika već prikazuje ostatke.

## Stanje

Kad je spomenik očuvan ili o stanju nema podatka, polje se izostavlja. Naziv svakog stanja u aplikaciji je jedna reč (korisnik, 2026-12-24).

| `stanje` | Kada |
| --- | --- |
| `ostecen` | još stoji, a zapušten je, devastiran ili bez ploče ili dela; i dalje vredi obilaska, pa nikad nije `rusevine` (korisnik, 2026-12-29) |
| `rusevine` | srušen, a na mestu ima ostataka, makar i hrpa kamenja; koliko vrede kažu [bodovi ruševine](../../../../docs/BODOVANJE.md#ruševine) (korisnik, 2026-12-31) |
| `uklonjen` | ostalo je samo golo postolje ili ništa; i ukraden spomenik koji nije vraćen, uz krađu u opisu (korisnik, 2026-12-31) |
| `zatvoren` | muzej ili kuća u koju se ne može ući |
| `nepoznato` | konkretan razlog za sumnju da spomenik stoji, naveden u opisu, npr. ukraden je, a možda je vraćen (korisnik, 2026-12-24) |

- `nepoznato` dobija i svaka bista bez slike čiji je jedini izvor stariji od 40 godina (korisnik, 2026-12-29), bez opisa razloga; briše se kad se nađe slika ili noviji nezavisan izvor.
- „Ruined“ na Partisan Memorials Wiki ne prepisuj, nego odluči po belešci i fotografiji.
- `nepoznato` i `uklonjen` su u filteru podrazumevano sakriveni, a pretraga ih nalazi.
- **stanjeIzvor:** `{naziv, godina, url}`, npr. `{"naziv": "Hrženjak", "godina": 2002, "url": "https://znaci.org/..."}`; `godina` je godina izdanja izvora, ne obilaska. Funkcije za čuvanje ga premeštaju u `data/izvori/izvori-stanja.json`. Kad je izvor star (`STARO_STANJE_DO` u `zapis.py`), prozor uz stanje piše „podatak iz 2002“ (korisnik, 2026-12-25), pa noviji dokaz zamenjuje stari `stanjeIzvor`; `izvor` zapisa se ne menja.
- **vrediSpolja:** `true` samo uz `zatvoren`, ručno, kad mesto vredi videti i bez ulaska: primer jugoslovenske arhitekture ili istorijsko-spomenička celina, poput partizanske bolnice.

## Kako se piše opis

Dobar, sažet i informativan opis je umeće (korisnik, 2026-12-29). Merilo: šta putnik iz njega sazna, a ne vidi na slici ni u ostalim poljima? Ako ništa, opisa nema.

- **Redosled:** kome je posvećeno, zašto i kada (datum događaja, ne podizanja), pa šta je bilo sa spomenikom. Važnije ide prvo; svaka reč mora nešto da doda.
- **Opis i posveta** (korisnik, 2026-12-31): posveta se svuda čita isto, a ime je uvek link.
  - Kad je posveta poznata, prozor uvek sam ispisuje „Posvećeno: Narodni heroj [ime]“ (korisnik, 2027-01-01). Opis zato tu rečenicu ne ponavlja, nego počinje onim što je novo: „Poginuo je 3. februara 1943. kao komandant odreda.“ Rečenica „Posvećeno …“ sa imenom ostaje samo kad kaže i dužnost, mesto ili datum. Proverava `ponavlja_posvetu` u `integritet.py`.
  - Ko je iz `posveta` pomenut u opisu, povezan je kao `[tekst](Q-id)`, u oba jezika, sa zvanjem ispred linka, i za žene i za Tita. Ime i link vode na stranicu te osobe, jedinice ili događaja, sa svim njihovim spomenicima. Tekstualna posveta može da stoji uz opis.
  - Izloženo oružje, sačuvani objekti i murali nisu nikome posvećeni, pa nemaju `posveta`; njihov opis ipak sme da vodi na osobu ili događaj (`VEZA_BEZ_POSVETE`).
  - Iza „Posvećeno“ dolazi kome, a ne broj; kad je broj bitan, piše se „Spomenik u sećanje na više od 1.500 poginulih …“.
  - Spomen-kuće i muzeji kažu šta je mesto („Rodna kuća narodnog heroja [ime]“).
  - Kad članka nema, a naziv već kaže kome („Spomenik palim borcima“), rečenica se ne ponavlja, a kad ne znamo kome je posvećeno, ne izmišlja se.
- **Događaj uvek ima datum** (korisnik, 2026-12-30), i kad već stoji u natpisu: datum razlikuje istoriju od bajke. Bez tačnog dana ide mesec ili godina, a kad izvor ne daje ni to, datum se ne izmišlja. Datum prvo potraži u natpisu celine ili članku o njoj.
- **Bez ponavljanja** naziva, natpisa, autora i godine, koji se već prikazuju, i bez kataloškog jezika („katalog navodi“, „tačan položaj nije potvrđen“). Ne piše se ni šta na natpisu nedostaje (korisnik, 2026-12-28).
- **Figura se ne opisuje**, ni to da su na postolju imena palih. Broj palih, događaj i sudbina ljudi se pišu.
- **Apstraktno delo:** sme da se kaže šta predstavlja, jer se to ne vidi samo od sebe. I druga rečenica o izgledu ostaje kad daje kontekst.
- **Bez podatka nema popune:** ako izvor ne kaže više, bolje je bez opisa nego sa rečenicom reda radi.
- **Slovenački i makedonski naziv ima prevod u opisu** (korisnik, 2026-12-29): `opis.sh` kaže isto na srpskom, npr. „Padlim kurirjem“ → „Posvećeno palim kuririma.“ Zato takav spomenik ima opis i kad izvor ne daje ništa više, a kad naziv promeniš, uskladi i opis. Ne važi za lična imena, „Spomenik NOB“ i „Споменик на НОБ“. Ne važi ni kad isto već kaže red „Posvećeno“.
- **Oružje i vozila** (korisnik, 2026-12-29): samo čije je i kako je stiglo do partizana, bez tehničkih podataka i broja proizvedenih. Kad se za sam primerak ne zna, kaže se za taj tip, a pretpostavka ide u `dilema`.
- **Delo u zatvorenom prostoru** sa ograničenim pristupom: opis kaže gde je i ko može da ga vidi.
- **Večno, ne tekuće** (korisnik, 2026-12-29): izložbe, najave otvaranja, radovi i događaji ne idu u opis; zatvaranje ide kratko, uz `stanje`.
- **Zamenica sme da ima samo jedno značenje:** „ih“ i „them“ čitalac vezuje za poslednje pomenute, pa „Chetniks killed her … because she would not betray them“ znači da nije izdala četnike. Tada se ponavlja imenica: „for refusing to betray the wounded Partisans“.
- **Engleski opis** piše se kao da ga je sastavio izvorni govornik, ne reč po reč: rat „claims lives“, a ne ljude; bolnica „operated“, a ne „worked“; „Tu su …“ nije „Here are …“. Članovi se ne izostavljaju („Marks the site of the …“), a narodni heroj je uvek „People’s Hero“.

| | Opis | Zašto |
| --- | --- | --- |
| dobar | „Posvećeno meštanima Jabuke koje su italijanske snage ubile 7. decembra 1941.“ | kome, zašto i kada, u jednoj rečenici |
| dobar | „Šest mermernih stubova visokih 22 metra predstavlja šest jugoslovenskih republika.“ | objašnjava apstraktan oblik |
| loš | „Statua partizana na visokom stubu, koji podignutom rukom poziva narod Romanije na borbu.“ | sve se vidi na slici |
| loš | „Spomenik od kamena vajara Pavla Radovanovića u parku ispred Stefaneuma.“ | ponavlja autora i mesto |
