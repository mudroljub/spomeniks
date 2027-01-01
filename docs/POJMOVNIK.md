# Pojmovnik

Izrazi koje koristimo u radu na projektu **Spomeniks**. Linkovi vode do potpunih pravila.

## Spomenik i njegovo mesto

| Izraz | Značenje |
| --- | --- |
| **obuhvat** | NOB i Drugi svetski rat u vezi sa Jugoslavijom. Presudna je posveta spomenika. Godina podizanja je zaseban podatak. |
| **zapis** | sve što čuvamo o jednom spomeniku |
| **ID** (link) | trajna oznaka zapisa na kraju linka, na primer `#kosmaj`. Menja se samo [kad navodi pogrešno mesto ili je nečitljiva](../.claude/skills/spomenici-zetva/references/standard.md#zapis-i-id), a stari link tada više ne radi. |
| **vrsta** | šta zapis predstavlja, na primer statuu, bistu ili spomen-park. Vrsta „freska“ obuhvata i mural i zidni mozaik. [Spisak vrsta](../.claude/skills/spomenici-zetva/references/standard.md#vrsta) |
| **celina** (kompleks) | park, groblje ili kompleks sa više spomenika. To je mesto, a ne njegov glavni spomenik. Izdaleka ih predstavlja ikonica celine. |
| **deo** | pojedinačni spomenik ili delo u celini, sa zasebnim zapisom i linkom. Slika dela prikazuje baš to delo, a slika celine daje pregled mesta. |
| **zbirne biste** | jedan zapis za više bisti postavljenih zajedno, na primer aleju. Svaka bista je njegov deo, a ikonica nosi ukupan broj. |
| **tačna lokacija** | potvrđen položaj dovoljno precizan da putnik lako nađe spomenik. [Lociran mali park može biti dovoljan.](../.claude/skills/spomenici-zetva/references/lociranje.md#dovoljna-preciznost) |
| **približna lokacija** | tačka na mapi koja vodi u potvrđenu okolinu spomenika, uz oznaku da je položaj približan |
| **bez lokacije** | zapis za koji znamo samo naselje. U aplikaciji se vidi uz filter „Nepoznata“. |
| **Google mesto** (g link) | stranica spomenika na Google mapama. Mesto sa puno ocena potvrđuje lokaciju i ima prednost nad drugim kartama. |

## Stanje

| Izraz | Značenje |
| --- | --- |
| **očuvan** | podrazumevana oznaka za zapis bez posebnog stanja |
| **oštećen** | stoji, ali je zapušten, devastiran ili bez nekog dela |
| **ruševina** | srušen spomenik čiji su ostaci na mestu. Gubi bodove prema tome [šta ima da se vidi](BODOVANJE.md#ruševine). |
| **uklonjen** | na mestu je ostalo samo golo postolje ili ništa. Značajan zapis može ostati dostupan preko linka, pretrage ili filtera po stanju. |
| **zatvoren** | muzej ili kuća u koju se ne može ući |
| **nepristupačan** | do mesta se ne može slobodno doći, na primer u vojnom krugu. Oduzima bodove. Nije isto što i „zatvoren“, jer se zatvoren muzej može videti spolja. |
| **nepoznato** | postoji razlog za sumnju da spomenik još stoji. Ovo je oznaka stanja. |

## Tekst u prozoru

| Izraz | Značenje |
| --- | --- |
| **opis** | jedna ili dve rečenice o spomeniku i onome što obeležava |
| **natpis** | tekst koji piše na samom spomeniku |
| **posveta** | osoba, jedinica ili događaj kome je spomenik posvećen. Kad postoji odgovarajući članak, veza može biti upisana preko Wikidata oznake, na primer `Q4087316`. |
| **uopštena posveta** | ustanak, NOB, revolucija ili pali borci. Ne donosi bod, za razliku od posvete događaju koji ima [svoje vreme i mesto](BODOVANJE.md#posveta). |
| **imenjak** | druga osoba ili jedinica istog imena. Osobu razlikuju godine, mesto, ratno ime ili uloga, a jedinicu kraj u kome je delovala, [pa se članak ne povezuje samo po imenu](../.claude/skills/spomenici-zetva/references/autori-i-posvete.md#ličnosti-bez-članka). |
| **autor** | osoba koja je oblikovala spomenik. „(?)“ iza imena znači da nije potpuno siguran. Uz fotografiju se navodi **fotograf**. |
| **Više** | link uz naslov koji vodi na članak o spomeniku |

## Fotografije

| Izraz | Značenje |
| --- | --- |
| **glavna slika** | fotografija zapisa koja se koristi u traci i u prozoru. Za prozor prednost ima slika koja pokazuje sadašnje stanje. |
| **Nekad / Sad** | dugmad za prelazak između dve fotografije istog spomenika. Prozor se otvara na „Sad“ kad postoji noviji kadar. Jedina stara slika uklonjenog ili srušenog spomenika može nositi samo oznaku „Nekad“. |
| **arhivska fotografija** | stari snimak koji dokumentuje nastanak, otkrivanje ili raniji izgled spomenika |
| **snimak** | fotografija kao dokaz, i kad je ne prikazujemo: pokazuje izgled, stanje, natpis, delove celine, a nekad i mesto |
| **serija** (prizor) | snimci istog autora na istom mestu. Gledaju se zajedno, a za karticu se bira jedan kadar. |
| **neprikazane slike** | dodatne slike koje čuvamo uz zapis sa potpisom i izvorom, van prozora aplikacije |
| **potpis slike** | tekst ispod fotografije sa imenom fotografa ili izvorom i oznakom licence kad je poznata. Uz staru sliku stoje godina i, po potrebi, kratak opis kadra. Knjiga se ne navodi, a sajt Hronologija da: „1951 · Hronologija“. |
| **izvor slike** | link uz potpis koji vodi na stranicu konkretne fotografije ili na galeriju ili članak u kojem je objavljena |
| **slobodna slika** | fotografija sa potvrđenom licencom koja odgovara projektu ili je u javnom dobru. U pokrivenost neprofitne mape računaju se i NC (nekomercijalno) i ND (bez objave prerade). [Pravila o licencama](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md#licenca-i-datum) |
| **privremena slika** | fotografija koju trenutno koristimo i za koju slobodna licenca nije potvrđena. Ostaje kandidat za zamenu. |
| **nedostaje slika** | zapis je bez glavne fotografije. Izveštaj računa po jednu glavnu sliku po zapisu i daje tri broja – slobodne, privremene i zapise bez slike. [Izveštaj o slikama](IZVORI.md#fotografije) |
| **krop / isečak** | isecanje kadra da spomenik bude jasniji u prozoru i u donjoj traci. Podatak o obradi čuva se u evidenciji fotografije. |
| **žig** (logo) | oznaka sajta ili autora utisnuta u sliku. Takva slika prva čeka zamenu. |
| **razmera slike** | odnos širine i visine kadra, na primer 4:3 |

## Aplikacija

| Izraz | Značenje |
| --- | --- |
| **prozor** (info prozor, kartica) | detalji koji se otvore kada se izabere spomenik |
| **stranica autora, stranica posvete** | spisak svih spomenika jednog autora, odnosno svih posvećenih istoj osobi, jedinici ili događaju, sa uvodom i slobodnom slikom sa Vikipedije i istim spomenicima na mapi. Otvara je ime u prozoru. |
| **traka** (slajder) | niz malih slika spomenika na dnu ekrana |
| **ikonica** (marker) | znak spomenika na mapi. Kad nema mesta za sve, manje važne čekaju veći zum, a na najvećem se vide sve, [razmaknute](BODOVANJE.md#raspored-ikonica). |
| **legenda** | objašnjenje ikonica, vrsta i oznaka na mapi |
| **filteri** | izbor onoga što se vidi na mapi: vrsta, autor, država, lokacija, period, stanje i moje posete |
| **Yu / Post-Yu** | period podizanja. Post-Yu je spomenik podignut od 1992; svi ostali, i oni bez poznate godine, vode se kao Yu. |
| **moje posete** | putnikove oznake „Želim posetiti“ i „Posećeno“ |
| **ocena** (bodovi) | važnost spomenika za putnika. Određuje od kog zuma sme da se pojavi na mapi. [Bodovanje](BODOVANJE.md) |
| **čuven** | spomenik sa visokom [ocenom](BODOVANJE.md), predviđen za prikaz od početnog zuma |
| **važan** | u izveštaju o slikama posebna grupa po vrsti spomenika, posle čuvenih |
| **urednički izbor** (urednički bod) | [bodovi](BODOVANJE.md#urednički-izbor) koje dodeljuješ ili oduzimaš samo ti |
| **važniji** | spomenici kojima se podaci i lokacije prvo dopunjuju: čuveni i vrste iz `VAZNOST` u [alati/red.py](../alati/red.py). Biste i ploče nisu među njima. |
| **tura** | u aplikaciji putovanje sa više stanica. Pri lociranju je to [dogovoren broj](../.claude/skills/spomenici-zetva/references/lociranje.md#ture) pregledanih predmeta, svaki sa zabeleženim ishodom. |

## Rad na podacima

| Izraz | Značenje |
| --- | --- |
| **žetva** | vađenje svih korisnih podataka i slika iz jednog izvora |
| **prinos** | koliko je novog žetva stvarno donela |
| **izvor** | sajt, knjiga ili registar iz kog potiče podatak o spomeniku. Konkretna fotografija može imati sopstveni izvor. [Pravila o izvorima](IZVORI.md) |
| **Spomenik Database** (database) | sajt [spomenikdatabase.org](https://www.spomenikdatabase.org/) o najpoznatijim spomenicima. Strana o spomeniku donosi bodove. |
| **Jokić** | turistički vodič i autokarta Gojka Jokića iz 1986. Oba donose bodove, jer su pisani za putnike, ali se ne sabiraju. |
| **Commons** | Wikimedia Commons, zbirka slika sa stranicom za svaki fajl na kojoj se proveravaju autor i licenca |
| **Knöki** | autor najvećeg albuma partizanskih spomenika na Flickr-u i, uz Commons, najvažniji izvor slobodnih slika. Na Partisan Memorials Wiki potpisan je kao Knoken. |
| **popis slika** | [lokalni spisak](../.claude/skills/spomenici-slike/SKILL.md#popisi-slika-u-projektu) slobodnih slika sa mestom, vrstom i autorom, u kome se traži bez interneta |
| **beleška** | šta je viđeno na snimku i šta još treba proveriti, da se isti snimak ne gleda dvaput |
| **Hronologija** | sajt [Hronologija izlaganja skulpture](https://skulptura-hronologijaizlaganja.rs/), izvor starih slika i knjiga |
| **arhiva** | sačuvani zapisi izvan aplikacije. [Šta ide u arhivu](../.claude/skills/spomenici-zetva/references/duplikati-i-stanje.md#gde-zapis-ide). Zapis se vraća na mapu kad se nađe ono što mu je nedostajalo, na primer slika ploče. |
| **kandidat** | pronađena fotografija ili podatak koji tek treba proveriti ili odabrati za upis |
| **dokaz** | konkretna strana, fotografija, natpis ili drugi trag koji potvrđuje podatak |
| **otvoreni slučaj** (sporno, otvoreno pitanje) | izvori se ne slažu ili nema potvrde, pa čeka nov dokaz. Slučajevi se rešavaju po grupama bliskih mesta. [Spisak](../data/provere/slucajevi.json) |
| **upozorenje** | trajna zabrana ili oprez, na primer da dva slična spomenika nisu isti. Ne čeka rešenje. [Spisak](../data/provere/upozorenja.json) |
| **dvojnik** (duplikat) | isti spomenik upisan dvaput, često pod imenom susednog sela. Spaja se u jedan zapis. |
| **mreža znanja** | [lokalna zbirka](../data/izvori/znanje.json) podataka o ljudima, jedinicama, događajima i organizacijama, povezana sa zapisima spomenika |
| **plan** | privremeni dokument za veći posao. Briše se kad je posao gotov, a pravila i nerešeno prelaze na stalno mesto. |
| **skil** (veština) | uputstvo po kome agent radi jednu vrstu posla, na primer nazive ili slike |
| **pouka** | pravilo izvučeno iz ispravke ili uspešnog postupka, upisano na jedno mesto gde će se sledeći put pročitati |

## Kratki nalozi

| Kad kažeš | Uradim |
| --- | --- |
| **nađi bolju sliku** | pronađem i pokažem bolji kadar istog spomenika, sa izvorom i proverom licence |
| **preuzmi** | skinem izabranu sliku i upišem je sa potpisom i izvorom |
| **stavi** ili **zameni** sliku | postavim izabranu fotografiju na karticu, ažuriram sličicu u traci i upišem potpis i izvor |
| **izbaci** ili **skloni** sliku | sklonim je iz prozora i sačuvam među neprikazanim slikama |
| **izbaci** `kosmaj: 1, 2` | sklonim stare slike tog spomenika pod tim rednim brojevima |
| **kropuj** ili **proširi** | isečem kadar bliže spomeniku ili vratim deo koji je isečen |
| **obriši** | brišem trajno |
| **odvoj** ili **razdvoj** delove | svaki deo dobija svoj zapis u celini |
| **reši otvorene slučajeve** | prolazim ih po grupama, prvo kroz naše podatke, i svaki rešen odmah upisujem |
| **pronađi delove** | pregledam slike i izvore celine i popišem [šta sve sadrži](../.claude/skills/spomenici-zetva/references/spomen-park.md) |
| **prebaci u nekad** | slika prelazi pod tab „Nekad“ |
| **u arhivu** | spomenik nestaje iz aplikacije, a podaci ostaju |
| **imamo li** ili **proveri** + link | uporedim ga sa našim zapisima. Google link spomenika koji imamo upišem odmah. |
| **dodaj bod** | upišem urednički bod za taj spomenik |
| **izvuci pouke** | ažuriram sve što treba: pravila u skilovima i `docs/`, izraze ovde, izvore u evidenciji, mrežu znanja i memoriju agenta |
| **dalje** | prelazim na sledeću stavku |
| **nastavi** ili **kreni** | radim dogovoreni posao |
| **samostalno** | radim ceo plan bez pitanja, sporno upisujem, a izveštaj dajem na kraju |
| **šta dalje** | predložim jedan sledeći posao i čekam |
| **nešto drugo** | predložim drugi posao umesto tog |
| **stani** ili **zaustavi** | prekidam odmah, i poslove u pozadini |
| **pripremi komit** | pregledam izmene, pokrenem provere i napišem poruku, a komit praviš ti |
| **komituj** | odmah napravim komit svih izmena, i onih drugih agenata, bez provera i bez slanja na GitHub |
| **objavi** | pripremim javno izdanje prema [postupku objavljivanja](OBJAVLJIVANJE.md) |
