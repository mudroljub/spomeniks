# Plan za ruski jezik

Prvo izdanje donosi ruski interfejs i prevedene podatke za pretragu i obilazak.

| # | Korak | Rad | Status |
|---|---|---|---|
| 1 | [RU-01](#ru-01) | Popis tekstova, formati i probni prevod | ✅ Done |
| 2 | [RU-06](#ru-06) | Priprema i pregled ruskih naziva | ✅ Done |
| 3 | [RU-07](#ru-07) | Prevod interfejsa i ostalog sadržaja | ✅ Done |
| 4 | [RU-09](#ru-09) | Prevod i pregled 214 opisa spomenika | ✅ Done |
| 5 | [RU-10](#ru-10) | Prevod opisa čuvenih spomenika koji nedostaju | 📋 TODO |
| 6 | [RU-02](#ru-02) | Izbor jezika i vraćanje stanja mape | 📋 TODO |
| 7 | [RU-03](#ru-03) | Ruski interfejs i odloženo učitavanje | 📋 TODO |
| 8 | [RU-04](#ru-04) | Prevedeni nazivi i pretraga | 📋 TODO |
| 9 | [RU-05](#ru-05) | Kartice, ture, natpisi i oflajn keš | 📋 TODO |
| 10 | [RU-08](#ru-08) | Završna provera na telefonu i merenje učitavanja | 📋 TODO |

## Obim

- Ruski obuhvata interfejs, filtere, pretragu, nazive spomenika, tekstualne podatke na karticama, posvete, ture i prevode natpisa. Uz prevod natpisa dostupan je original. Lokalne nazive zadržati u pretrazi i prikazati uz ruski naziv na kartici kad pomažu pri snalaženju.
- Prvo izdanje uključuje **214 prevedenih opisa** iz [paketa](../data/prevodi-ru-detalji.json) i opise svih [čuvenih spomenika](BODOVANJE.md) (ocena 8 i više) koji u njemu [još nedostaju](#ru-10). Naslov opisa u ruskom prikazu je „Описание“. Kad ruski prevod nedostaje, prikazuje se postojeći `sh` opis i kratka oznaka `SH` pored naslova. Kad zapisu nedostaje i `sh` opis, izostavlja se taj deo kartice. Nazive na samoj kartografskoj podlozi određuje dobavljač pločica.
- Ruski rečnik i ruski paketi podataka učitavaju se samo kad je aktivan `ru`. U zajedničkom kodu su izbor jezika i nazivi jezika u meniju. Podaci za markere, slike i pločice ostaju zajednički.

## Kako čitati plan

- Korak je završen kad su ispunjene njegove provere. Ovaj dokument priprema buduću implementaciju.
- Kodiranje počinje tek kad su završeni i pregledani svi prevodi iz obima prve verzije. Tako pripremljeni paketi su ulaz za implementaciju.
- Redosled je sekvencijalan. Svaka procena ima minimum, najverovatniju i maksimalnu vrednost. Jedan poen označava idealan radni dan, bez čekanja na pregled ili objavu.
- Procene za prevod su radne. U prvom koraku treba ih ažurirati prema brzini pregleda probnog uzorka, pre podele preostalog sadržaja u pakete.

## Polazno stanje

Provereno u projektu `spomeniks` na reviziji `8cf8a401` i u radnom stablu.

- [Izbor jezika](../src/utils/jezik.js#L4) čita `?jezik=`, sačuvani izbor i podešavanja pregledača. [Dugme za jezik](../src/komponente/Jezik.js#L4) danas prebacuje na drugi jezik, a promena ponovo učitava stranicu.
- [Početno učitavanje](../src/main.js#L234) dodaje engleske nazive posle prvog crtanja mape samo kad je aktivan `en`. [Pretraga](../src/komponente/Pretraga.js#L251) već koristi lokalne i engleske nazive. Ruski naziv treba uključiti u iste kriterijume podudaranja i važnosti.
- Broj u polju pretrage računa se iz skupa spomenika sa mape. Zapisi bez poznate lokacije ulaze u rezultate tek uz filter „Nepoznata lokacija“. Otvaranje filtera već pokreće učitavanje osnovnog spiska bez lokacije. Ruski prevodi tog spiska imaju svoj okidač. [Prikaz broja zapisa](../src/komponente/Pretraga.js#L378) · [Učitavanje osnovnog spiska](../src/komponente/Pretraga.js#L350)
- [Natpisi](../src/komponente/Detalji.js#L573) se već učitavaju na zahtev. [Service worker](../sw.js#L71) ima zaseban spisak resursa koji se čuvaju tek posle prvog zahteva.
- Na pripremljenim datotekama izmereno je oko **205 kB za nazive sa mape**, **36 kB za nazive bez poznate lokacije**, **252 kB za detalje** sa 214 opisa, mestima, autorima, posvetama i turama, **212 kB za natpise** i **3,5 kB za rečnik** uz gzip. Samih 214 opisa zauzima oko **17 kB** uz gzip. Stvarni mrežni prenos proveriti posle povezivanja paketa u aplikaciju.

## Pripremljeni paketi

- [Interfejs](../data/prevodi-ru-ui.json) sadrži ruske tekstove i nazive država. Dinamičke vrednosti su označene ključevima u dvostrukim vitičastim zagradama, a množina koristi kategorije `one`, `few`, `many` i `other`.
- [Nazivi sa mape](../data/prevodi-ru-nazivi.json) imaju **10.987** prevoda. [Nazivi bez poznate lokacije](../data/prevodi-ru-nazivi-bez-lokacije.json) imaju **1.724** prevoda. To su izmereni brojevi trenutnih paketa. Prikaz broja zapisa u aplikaciji računa se iz podataka koji se tada učitaju. [Detalji](../data/prevodi-ru-detalji.json) sadrže 214 opisa, kratka polja kartice, posvete, ture i ruske oblike mesta i autora. [Natpisi](../data/prevodi-ru-natpisi.json) pokrivaju **2.012** zapisa i zadržavaju ID i redove izvornika.
- Završen je prevod svih planiranih kategorija, osim [opisa čuvenih spomenika](#ru-10) koji nedostaju. Rečnik i 214 opisa pregledani su prema izvorniku. Dodatni pregled obuhvatio je **3.389** polja i redova natpisa uz lokalni jezički model i ručne ispravke. Sve označene stavke su razrešene. [Evidencija jezičke provere](../data/provere/ruski-prevodi.json)

## Procena i raspored

| Faza | Koraci | Radni dani, min. / najverovatnije / maks. | Provera na kraju faze |
|---|---|---|---|
| Prevod | RU-01, RU-06, RU-07, RU-09, RU-10 | 3,6 / 9,3 / 22,6 | Svaka stavka iz popisa prve verzije ima pregledan prevod, uključujući opise svih čuvenih spomenika. |
| Kodiranje | RU-02, RU-03, RU-04, RU-05 | 4 / 8,5 / 15 | Pripremljeni prevodi rade u interfejsu, pretrazi, karticama, turama i natpisima. `SH` i `EN` ne traže ruske fajlove, a prethodno učitani ruski paketi rade bez mreže. |
| Provera | RU-08 | 1 / 2 / 3 | Provereni su mobilni tokovi, postojeći jezici i stvarni mrežni zahtevi. |
| **Ukupno** | **10 koraka** | **8,6 / 19,8 / 40,6** | |

## Koraci

<a id="ru-01"></a>

### RU-01 · Popis i probni prevod · 0.5 / 1 / 2 p · Aplikacija

- Popisati tekstove u `src/utils/jezik.js`, turama, posvetama i karticama. Odrediti zasebne ruske pakete za rečnik, nazive i dodatne podatke, te poseban paket za natpise. Podatke povezati stabilnim ID-jevima spomenika, posveta i tura.
- Pripremiti uzorak koji uključuje različite vrste naziva, prelaz između pisama, nepoznatu i približnu lokaciju, više posveta, turu, natpis i opis. Izvesti i sačuvati polazni popis od 214 ID-jeva prema kriterijumu iz obima. Dogovoriti prenos ličnih i geografskih imena i termine za ratne i memorijalne pojmove.
- Korak je gotov kad je svaki tekst iz obima vezan za jedno mesto prevoda i poznato je šta se prikazuje kad ruska vrednost nedostaje. Ponovo izračunati procenu na osnovu probnog prevoda i provere.

<a id="ru-06"></a>

### RU-06 · Prevod naziva · 1 / 3 / 8 p · Aplikacija

- Prevesti nazive u manjim paketima, počev od čuvenih spomenika i naziva memorijalnih celina. Koristiti terminologiju iz probnog prevoda i postojeće nazive kao izvor. Imenu i lokalitetu dati prednost nad doslovnim prevodom kad pomažu putniku da prepozna isti spomenik na terenu.
- Pripremiti prevode po stabilnim ID-jevima. Uporediti glavni paket sa `ucitaj_bazu()`, a dodatni sa `ucitaj_bez_lokacije()`. Proveriti da nema preklapanja paketa, praznih prevoda ili izostavljenih ID-jeva iz popisa prve verzije. Kada zapis pređe na mapu, preneti postojeći prevod uz isti ID u glavni paket. Pregledati nedosledne nazive iz evidencije jezičke provere.

<a id="ru-07"></a>

### RU-07 · Prevod interfejsa, tura, kartica i natpisa · 1 / 3 / 8 p · Aplikacija

- Popuniti ruski rečnik interfejsa, filtera i pretrage, uključujući poruke sa brojem rezultata i promenljivim vrednostima. Prevesti ture, posvete, kratke tekstove iz kartica i natpise iz popisa. Zadržati imena autora fotografija, oznake licenci i vidljive praznine u natpisima gde utiču na smisao.
- Uporediti pripremljene prevode s izvornim tekstovima i proveriti da rečnik ima tražene poruke i njihove parametre, a da podaci imaju odgovarajuće ID-jeve. Provera se radi nad pripremljenim sadržajem pre izmena koda. Vizuelna provera na telefonu je deo RU-08.

<a id="ru-09"></a>

### RU-09 · Opisi 214 spomenika · 1 / 2 / 4 p · Aplikacija

- Prevesti oko 5.200 reči iz 214 postojećih opisa iz RU-01. Zadržati činjenice, imena i postojeće veze s posvetama po pravilima baze. Proveriti da ruski tekst zadovoljava postojeće ograničenje vidljive dužine opisa.
- Pripremiti paket ruskih opisa po ID-ju. Proveriti svih 214 prevoda prema izvornim opisima i potvrditi da paket pokriva tačno dogovoreni popis. Kodiranje u RU-02 počinje kad su završeni RU-06, RU-07, RU-09 i RU-10.

<a id="ru-10"></a>

### RU-10 · Opisi čuvenih spomenika · 0.1 / 0.3 / 0.6 p · Aplikacija

- Prevesti opise čuvenih spomenika kojih nema u paketu, po pravilima iz RU-09; 29.12.2026. ih je 30. Spisak dati funkcijom `cuven` iz [bodovanje.py](../alati/bodovanje.py) neposredno pre prevođenja, jer se menja sa ocenama.
- Proveriti da svaki čuveni spomenik sa `sh` opisom ima i ruski.

<a id="ru-02"></a>

### RU-02 · Meni i stanje mape · 1 / 2 / 3 p · Aplikacija

- Zadržati postojeće dugme. Ono prikazuje aktivni jezik `SH`, `EN` ili `RU`. Meni se otvara ispod dugmeta i nudi **Srpskohrvatski**, **English** i **Русский**, sa oznakom uz aktivni jezik. Meni se zatvara izborom, dodirom van njega ili tasterom `Escape`. Fokus se vraća na dugme.
- Primeni redosled važećeg `?jezik=` parametra, zapamćenog izbora i prvog podržanog jezika sa liste pregledača. Dostupne regionalne varijante svesti na podržane jezike. Engleski je rezerva. Izbor sačuvati postojećim mehanizmom, a URL koristiti kad skladište nije dostupno.
- Pre promene sačuvati centar i zum trenutne mape. Pri povratku zadržati otvoreni spomenik, aktivnu turu ili stranicu autora, uz postojeće duboke linkove. Ako se zadrži ponovno učitavanje, preneti trenutno stanje za taj prelaz i primeniti ga jednom.
- Proveriti izbor sva tri jezika na uskom ekranu i tastaturom, obnovu zapamćenog izbora i promenu jezika sa pomerenom mapom i otvorenim spomenikom.

<a id="ru-03"></a>

### RU-03 · Ruski interfejs na zahtev · 1 / 2 / 3 p · Aplikacija

- Povezati pripremljeni ruski rečnik kao zaseban resurs. Učitati ga pri pokretanju ruskog interfejsa, u paraleli sa početnim podacima mape. Povezati ruske poruke po broju rezultata, formate i nazive vrsta i država. Postaviti `lang` prema aktivnom prikazu.
- Ako rečnik zakaže, prikazati rezervne tekstove i ostaviti izbor jezika i mapu dostupnim. Proveriti i pokušaj prvog prelaska na ruski bez mreže.
- Korak je gotov kad na hladnom učitavanju `SH` i `EN` nemaju zahteve za ruske fajlove i kad ruski rečnik ne odlaže prvo crtanje mape. Proveriti porodicu ruskih oblika uz brojeve 1, 2, 5, 11 i 21.

<a id="ru-04"></a>

### RU-04 · Ruski nazivi i pretraga · 1 / 2 / 4 p · Aplikacija

- Povezati ruske nazive sa mape i učitati ih samo u ruskom načinu rada, nakon prvog crtanja. Paket naziva bez poznate lokacije tražiti pri izboru filtera „Nepoznata lokacija“ ili kad ruski prikaz otvori konkretan zapis iz tog spiska, na primer preko direktnog linka. Prikazati lokalne nazive dok stiže odgovarajući paket, pa osvežiti pretragu i prikaz. Osnovni detalji mogu se učitati nezavisno od naziva.
- U ruskom prikazu indeksirati ruske i lokalne nazive, uključujući postojeće poklapanje latinice i ćirilice. Sačuvati postojeći redosled rezultata po podudaranju, zatim po važnosti, i postojeći prikaz slika.
- Na probnim zapisima proveriti ruski i lokalni upit za isti spomenik, dva podjednako dobra tekstualna poklapanja različite važnosti i jedan zapis bez ruskog naziva. Proveriti da dolazak prevoda osvežava već otvorenu pretragu i da obična ruska pretraga i otvaranje filtera sami po sebi ne traže paket naziva bez poznate lokacije.

<a id="ru-05"></a>

### RU-05 · Kartice, ture i oflajn · 1 / 2.5 / 5 p · Aplikacija

- Povezati ruske položaje, posvete, ture i ostale tekstove iz obima. Učitati paket opisa uz detalje samo kad je aktivan ruski. Kad ruski opis nedostaje, prikazati `sh` tekst uz naslov „Описание“ i kratku oznaku `SH`. Čitač ekrana treba da dobije pun naziv jezika, a tekst domaćeg opisa odgovarajući atribut `lang`. Kad `sh` tekst nije dostupan, izostaviti odeljak opisa. Ruski prevod natpisa preuzeti pri otvaranju natpisa i zadržati pristup originalu.
- Dodati ruske resurse u spisak [učitavanja na zahtev](../sw.js#L71). Pokriti prvu onlajn posetu dok service worker još ne kontroliše stranicu i ponovljeno korišćenje bez mreže posle učitavanja paketa. Sačuvati postojeći tok verzionisanja. Pratiti [pravilo za otisak izdanja](ALATI.md#objavljivanje-aplikacije-i-offline-keš).
- Na isporučenim podacima proveriti da kartica bez natpisa ne preuzima ruski paket natpisa, da otvorena tura ima čitljive nazive stanica i da učitani ruski prevodi rade posle isključivanja mreže. Na prvom oflajn otvaranju sadržaja koji nije preuzet prikazati dostupni original ili postojeću poruku.

<a id="ru-08"></a>

### RU-08 · Završna provera · 1 / 2 / 3 p · Aplikacija

- Kad ruski proradi u aplikaciji, dodati testove pokrivenosti u `testovi/integracija`: svaki tekst interfejsa, vrsta, država, posveta, tura, naziv i natpis iz obima prvog izdanja i opis svakog čuvenog spomenika ima ruski prevod, a paket nema suvišnih ključeva. Test ispisuje šta nedostaje, pa svaki novi podatak bez prevoda pada pre objave.
- Pokrenuti `node testovi/pokreni.mjs`, `node testovi/pokreni.mjs e2e`, `python -I -B alati/integritet.py` i `git diff --check`.
- Na mobilnom ekranu proveriti izbor jezika, povratak na isti pogled mape, otvoreni spomenik, pretragu sa slikama i otvaranje ture. Proveriti jednu karticu sa ruskim opisom, jednu sa naslovom „Описание“ i oznakom `SH` pored njega i jednu bez odeljka opisa. Proveriti hladno učitavanje za sva tri jezika i ponovljeno rusko učitavanje oflajn u okruženju sa aktivnim service workerom.
- U mrežnom panelu zabeležiti zahteve i prenete bajtove na hladnom kešu. Za `SH` i `EN` očekuje se **nula ruskih fajlova**. U `RU` proveriti odvojeno prvo crtanje, običnu pretragu, otvaranje filtera, uključivanje „Nepoznata lokacija“ i otvaranje prvog natpisa. Mapa se crta pre čekanja na nazive. Paket bez lokacije stiže pri uključivanju filtera ili otvaranju zapisa iz tog spiska, a paket natpisa pri otvaranju natpisa.

## Rizici

| Rizik | Provera ili mera |
|---|---|
| Različiti prevodi istog mesta ili istorijskog pojma zbunjuju putnika. | U probnom uzorku ujednačiti terminologiju i proveravati nazive uz original. |
| Jezički paket ili promena jezika odlažu mapu. | Meriti na hladnom kešu i sporoj vezi. Ruske nazive učitati posle prvog crtanja i sačuvati centar i zum pri promeni jezika. |
| Greška postane vidljiva tek u verziji sa service workerom. | Posebno proveriti prvu onlajn posetu, ponovnu posetu bez mreže i prelaz sa starog izdanja na novo. |

