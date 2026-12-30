# Diplomski i seminarski radovi

Izvlačenje podataka i fotografija iz studentskih radova za bazu Spomenici.

**Stanje:** 📋 čeka · 🔄 u toku · ✅ gotovo · ⛔ blokirano

| # | ID | Korak | Zahtevi | Stanje |
|---|---|---|---|---|
| 1 | [R-03](#r-03) | Proba na poznatim radovima i merenje prinosa | do 5 novih PDF-ova | 📋 TODO |
| 2 | [R-01](#r-01) | Zbirni spisak prema ishodu probe | zbirni upiti | 📋 TODO |
| 3 | [R-02](#r-02) | Izbor radova prema prazninama u bazi | nijedan | 📋 TODO |
| 4 | [R-04](#r-04) | Podaci i fotografije u jednom prolazu po radu | po jedan PDF | 📋 TODO |
| 5 | [R-06](#r-06) | Ciljana pretraga seminarskih radova, po potrebi | do 20 upita u probi | 📋 TODO |

## Pravila

- Obuhvat su spomenici NOB-a i Drugog svetskog rata iz javno dostupnih radova, uključujući dopune za mapu, spisak bez lokacije i arhivu. Posle probe, prvo se pregledaju naslov, sažetak i ključne reči, pa se otvaraju PDF-ovi izabranih radova.
- Terenski nalaz iz diplomskog, master ili doktorskog rada može da potkrepi podatak uz tačnu stranu i datum ako je naveden. Kad rad prenosi podatak iz knjige ili arhive, sačuvaj vezu do prvobitnog izvora i proveri ga kad je dostupan. Dva rada koja prenose istu tvrdnju iz iste knjige računaju se kao jedan dokaz. Nalaz iz seminarskog rada upisuje se kad ga potvrdi drugi izvor.
- Za svaki kadar proveri fotografa, poreklo i primenljivu licencu. Kod tuđih ilustracija proveri licencu izvornog kadra. Fotografija s poznatim autorom bez potvrđene licence može da bude privremena prva slika po [pravilima za fotografije](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md#izbor-i-upis).
- Koristi jedan proces po serveru i pauzu između zahteva. Prvo odbijanje zaustavlja rad na tom serveru. [Pravila prema serverima](../.claude/skills/spomenici-zetva/SKILL.md#pravila-prema-serverima)
- Pre preuzimanja proveri prethodni rad komandom `python -I alati/red.py izvori --trazi "<autor, naslov ili mesto>"`, sa jednim pojmom po pozivu. Upis obima i ishoda ide u [evidenciju izvora](IZVORI.md#održavanje-evidencije), grupa „Akademski portali i regionalni katalozi“. U postojećim proverama čuvaju se dokazi i brojke.

## Redosled i procena

Procene su radni sati bez čekanja na pristup. Obuhvataju probu, prvi pregled izvora i prvu turu do pet radova iz reda za obradu. Procenu narednih tura ažuriraj prema izmerenom vremenu i prinosu.

| Redosled | Koraci | Sati (najmanje / očekivano / najviše) | Rezultat |
|---|---|---:|---|
| Proba | R-03 | 3 / 6 / 10 | Prinos po radu i prioriteti za pretragu |
| Pretraga i izbor | R-01, R-02 | 1,5 / 3 / 6 | Red radova koji pokrivaju poznate praznine |
| Prva tura obrade | R-04 | 3 / 6 / 12 | Potvrđene dopune i pregledani kandidati za slike |
| **Ukupno** | | **7,5 / 15 / 28** | |
| Seminarski radovi, uslovno | R-06 | 1 / 2 / 4 | Dodatni izvori za preostale praznine |

Postupak upisa proveren prema reviziji `445c8f3e` i važećim pravilima u [AGENTS.md](../AGENTS.md#upis-zajedničkih-podataka). Za objedinjene zapise koristi se `ucitaj_bazu()` iz [zapis.py](../alati/zapis.py#L184), a za poređenje i spisak bez lokacije i arhiva iz istog modula.

## Koraci

<a id="r-03"></a>
### R-03 · Proba na poznatim radovima · 3 / 6 / 10 h · Istraživanje

Izaberi do pet neobrađenih radova sa javno dostupnim punim tekstom i izglednim nalazima. Uvrsti različite vrste građe kad su dostupne, recimo regionalni popis, rad o jednoj celini, rad o vajaru ili doktorat s katalogom. Početni kandidati su rad Katarine Čižić o Vojinu Bakiću, rad Ane-Emanuele Babac o Petrovoj gori i doktorat Sanje Horvatinčić o spomenicima socijalizma u Hrvatskoj. Pre izbora proveri koliko je već obrađeno i da li PDF ima priloge. Rad o javnim spomenicima u Celju posle 1991. ulazi u probu ako sadrži konkretne spomenike NOB-a iz našeg obuhvata.

- **Kontrolni primer.** Rad Tamare Kosanović o Gorskom kotaru već je obrađen. Ako je dostupan lokalno, proveri na jednom njegovom nalazu da uparivanje prepoznaje postojećeg spomenika i postojeći podatak.
- **Delimično obrađen rad.** Tekst i tabele Jasmine Raković o Rijeci već su obrađeni. Fotografije čekaju dostupan PDF jer je repozitorijum tražio proveru pristupa. Uvrsti samo preostali deo ako korisnik dostavi PDF ili postoji drugi javno dostupan primerak sa dozvoljenim pristupom. [Evidencija izvora](../data/izvori/evidencija.json)

Za svaki izabrani rad primeni postupak iz [R-04](#r-04). Izmeri utrošeno vreme i zabeleži broj potvrđenih novih spomenika, dopuna postojećih zapisa i spornih nalaza. Za fotografije odvojeno broji prve slike s prihvaćenom licencom, prve privremene slike, zamene privremenih slika i potvrđene licence postojećih kadrova. Nalaz koji baza već ima ne ulazi u prinos.

**Gotovo kad** svaki izabrani rad ima ishod i brojke u postojećoj evidenciji provera, a njihov odnos prema vremenu pokazuje kojim vrstama radova i kojim prazninama dati prednost u zbirnoj pretrazi.

<a id="r-01"></a>
### R-01 · Zbirni spisak · 1 / 2 / 4 h · Istraživanje

Za grupe koje su se pokazale korisnim u probi koristi CORE i OpenAIRE. Zbirni spisak dopuni ciljanim upitima u pojedinačnim repozitorijumima kad sažeci i metapodaci ne pokrivaju relevantne ustanove ili krajeve. Zabeleži autora, naslov, godinu, ustanovu, vrstu rada, sažetak, trajnu vezu, dostupnost celog PDF-a i licencu ako je navedena. Odsutan podatak označi kao nepoznat.

Isti rad u više repozitorijuma prepoznaj najpre po DOI-u, URN-u ili drugom trajnom identifikatoru rada. Kad ga nema, uporedi normalizovani naslov, autora, godinu i ustanovu. Sačuvaj trajnu vezu i vezu do dostupnog punog teksta.

Upite sastavi po jeziku i pismu, prema rezultatima probe:

- **Vrsta:** spomenik, spomen-park, spomen-područje, spomen-dom, partizansko groblje, споменици, спомен, uz NOB, NOR, revolucija, partizanski ili antifašistički.
- **Tema:** memorijalna arhitektura, socijalistički modernizam, kultura sećanja ili sjećanja, javna plastika, rušenje spomenika, konzervacija betona.
- **Engleski:** Yugoslav memorials, socialist monument, People's Liberation Struggle, partisan monument.
- **Autor ili mesto:** Bakić, Bogdanović, Džamonja, Živković, Augustinčić, Grabuloski, Ravnikar i drugi vajari, ili mesto s poznatom prazninom u bazi, uz reč „spomenik“.

**Gotovo kad** je spisak spreman za sito i u evidenciji je navedeno koje su grupe upita pregledane. Grupu završi kad dve uzastopne dopune upita ne daju nov relevantan rad.

<a id="r-02"></a>
### R-02 · Sito prema prazninama u bazi · 0,5 / 1 / 2 h · Istraživanje

Iz naslova i sažetka izdvoji mesta, autore spomenika i konkretne predmete. Uporedi ih s mapom, spiskom bez lokacije i arhivom preko [alati/pretraga.py](../alati/pretraga.py). Prednost imaju radovi koji pokrivaju više praznina, potvrđuju lokaciju važnog spomenika ili sadrže terenske snimke i arhivsku građu. Rad o jednom vajaru ulazi u obradu ako otvara konkretan slučaj, bez obzira na prosečan prinos svoje grupe.

**Gotovo kad** svaki kandidat ima ishod „obraditi“, „rezerva“ ili „odbačen“, uz kratak razlog. Uz rad izabran za obradu navedi očekivane dopune i vezu do dostupnog PDF-a.

<a id="r-04"></a>
### R-04 · Podaci i fotografije iz jednog PDF-a · 3 / 6 / 12 h · Istraživanje

1. Iskoristi lokalni primerak ili preuzmi PDF jednom. Proveri impresum, sadržaj, poslednju dostupnu stranu, tabele, priloge i spisak ilustracija. Tekst izvuci lokalno pomoću `pdftotext -enc UTF-8 -layout`. Za skenirane strane primeni OCR na relevantnim delovima i presudne nalaze proveri na skenu. [Provera PDF-a](../.claude/skills/spomenici-zetva/references/pretrage-i-fotografije.md#proveri-knjigu-ne-samo-opis-kataloga)
2. U istom prolazu pripremi predloge za podatke i slike. Za svaki nalaz zabeleži ID ili kandidata za uparivanje, podatak i vrstu dokaza, vezu do izvora, štampanu stranu kad postoji i broj strane u PDF-u za vezu `…pdf#page=N`. Uporedi mesto, posvetu, natpis, oblik i okolinu kad su potrebni za identitet. Datum snimka ili obilaska zabeleži odvojeno od godine podizanja i od današnjeg stanja spomenika.
3. Za fotografiju zabeleži broj ilustracije ili položaj na strani, fotografa, poreklo kadra, licencu i gde je potvrđena. Pregledaj po [postupku za slike iz knjiga](../.claude/skills/spomenici-slike/SKILL.md#stare-knjige). Prednost imaju prve slike, pa zamene privremenih. Za isti kadar s potvrđenom licencom dopuni potpis i izvor postojećeg WebP-a. Uslove licence proveri pre izrezivanja.
4. Pripremi proverene izmene po ID-ju i očekivanoj staroj vrednosti. Nejasan identitet ili protivrečan podatak zabeleži u `data/provere/slucajevi.json`, uz stranu i razlog. Ishod za slike sačuvaj u postojećoj evidenciji fotografija. Upiši potvrđene izmene kroz `alati/zapis.py` pod bravom preko celog ciklusa čitanja, izmene i upisa. Posle upisa proveri promenjene ID-jeve, pokreni `python -I -B alati/integritet.py` i `git diff --check`.

**Gotovo kad** svaki rad u turi ima potvrđene dopune i slike ili zabeležen razlog za otvorene i odbijene kandidate. Evidencija obuhvata pregledani deo teksta, pregledani deo ilustracija i brojke po istim merilima kao u probi. Ponovi postupak s preostalim izabranim radovima po izmerenom prinosu.

<a id="r-06"></a>
### R-06 · Seminarski radovi · 1 / 2 / 4 h · uslovno · Istraživanje

Pokreni samo kad posle obrade izabranih radova ostane konkretna praznina u bazi za koju postoji trag po mestu, vajaru ili jedinici. Traži izraz „seminarski rad“ uz taj trag preko pretraživača i javnih stranica fakulteta, Academia.edu ili Scribd-a. Koristi javno dostupan sadržaj bez naloga i plaćanja. Iz spiska literature izdvoji prvobitne izvore i proveri ih pre upisa.

**Gotovo kad** je u evidenciji ishod do 20 ciljanih upita i naveden svaki pronađeni upotrebljiv izvor. Korak se zatvara ako proba nema nijedan potvrđen podatak ni nov upotrebljiv izvor.

## Gde se traži

| Izvor | Pokriva | Kako |
|---|---|---|
| **CORE** (`api.core.ac.uk/v3/search/works`) | više repozitorijuma odjednom; proba je vratila Zagreb, Rijeku i Maribor | bez naloga, do 10 zahteva u minutu; bez punog teksta; naslovi su često na engleskom |
| **OpenAIRE** (`api.openaire.eu/search/publications`) | evropski repozitorijumi, dopuna za CORE | bez naloga, po ključnim rečima |
| **Dabar i ZIR** (`dabar.srce.hr/oai`, `zir.nsk.hr/oai`) | Hrvatska | zbirni spisak (OAI-PMH); samo skupovi filozofskih, umetničkih i arhitektonskih fakulteta, nikad ceo |
| **DKUM** (`dk.um.si/oai/oai2.php`) i portal **openscience.si** | Slovenija | OAI-PMH, odnosno pretraga na portalu |
| **NaRDUS** (`nardus.mpn.gov.rs/oai/request`), **Phaidra** | Srbija; NaRDUS ima samo doktorate | OAI-PMH, odnosno pretraga |
| **UGD** (`eprints.ugd.edu.mk/cgi/oai2`) | Makedonija (Štip) | OAI-PMH |
| **Sajtovi fakulteta** | BiH i Crna Gora, npr. `ff.unsa.ba/files/zavDipl/` | pretraživač, uz ograničenje na domen |

Ljubljanski repozitorijum `repozitorij.uni-lj.si` je 2026-12-30 odbio prvi zahtev (403). Njegove radove traži preko CORE-a i openscience.si. Skopski `repository.ukim.mk` na očekivanoj adresi nema zbirni spisak.
