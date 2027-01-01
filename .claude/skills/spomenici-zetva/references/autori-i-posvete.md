# Dopuna: autori, godine, opisi i posvete

Postupci dopune postojećih zapisa. Otvorena pitanja za mesto ili autora ispisuje `python -I alati/red.py slucajevi --trazi <mesto ili reč>`, izuzetke isto sa `upozorenja`, a ranije prolaze `python -I alati/red.py izvori --trazi "prolazi dopune"`. Format polja je u [standardu](standard.md#posveta-autor-i-godina).

## Red za dopunu

Red ispisuje `python -I alati/red.py podaci` (izbor: `--polje`, `--drzava`, `--broj`). Računa se iz baze, pa dopunjen predmet sam ispada; uz svaki stoje članak, izvor i ključevi ranijih provera, koje treba pročitati pre pretrage. Red nije nalog da se ceo spisak odmah obradi.

- **Ko ulazi:** čuveni predmeti, memorijalni parkovi, spomen-groblja, muzeji i spomen-kuće, a spomenici, statue i reljefi samo sa poznatim autorom ili člankom. Biste su sledeća grupa; obeležja, obična groblja i ploče nisu u redu.
- **Šta nije propust:** autor celog parka, `posveta` uz sadržajan opis, prazna `wiki`, `natpis` ili adresa.
- **Neuspeh:** polje koje se ne može razrešiti bez novog dokaza upisati, sa razlogom, u `data/provere/sredjivanje.json#dopuna-nereseno`; alat ga tada izostavlja. Dokazi i stare vrednosti idu u `data/provere/`.

## Godine

- **Različiti datumi se ne mešaju:** osnivanje ustanove, gradnja zgrade, izrada skulpture, otkrivanje, preseljenje, obnova, kao ni datum ploče ili prethodnika. Najpre razrešiti identitet objekta.
- **Registracija ili objava iz godine Y** dokazuje samo postojanje do tada, pa se upisuje „pre Y+1“.
- **Muzej i spomen-kuća** dobijaju godinu otvaranja postavke, ne gradnje kuće ni rešenja o zaštiti. Kad se traže godine na mreži, prvo idu oni (sajt muzeja, culture.si, hrcak.srce.hr, mdc.hr): opšta pretraga za seoske spomenike i kuće heroja ne daje skoro ništa.
- **Opis kuće heroja** daje knjiga „Narodni heroji Jugoslavije“ ([A–M](https://znaci.org/00003/977.pdf), [N–Ž](https://znaci.org/00003/978.pdf)): uloga u ratu i kako je stradao, jer „posvećeno heroju“ prozor već ispisuje. U tekstu PDF-a nema slova č, ć, š, ž i đ, a stupci su izmešani, pa se biografija traži po rodnom mestu i datumu rođenja, a kraj čita posebno.
- **Akademski izvor ima prednost** (odluka korisnika) nad Wikijem, društvenim mrežama i lokalnim objavama.

## Autori

- **Prioritet su puna imena i prezimena** (korisnik, 2026-10-19): inicijal („M. Ribnikar“) ili samo prezime je nepotpun podatak. Prvo razrešavati već upisane inicijale, preko istog autora u bazi, članka ili registra. Potvrditi osobu, zanimanje i period rada; isti inicijal i prezime nisu dovoljni ako postoji više kandidata. Sačuvati prethodni oblik i dokaz u `data/provere/`, a preostale slučajeve proveravati po važnosti spomenika.
- **Odluka o identitetu autora** (korisnik, 2026-10-20): „S. Cvetković“ je Stojan Cvetković, vajar iz Belanovca, i upisuje se punim imenom bez dodatne potvrde.
- Članak o autoru traži na sh, hr, sr (ćirilicom), sl, mk i en Wikipediji, zbirno po 50 naslova (`titles=`, pa `pageprops` za Q-id). Prihvati ga samo ako je na Wikidati P31 = Q5 i P106 umetnik, vajar ili arhitekta.
- **Sajt zaostavštine ili katalog izložbe vajara** daje spisak dela na javnim mestima sa godinama. Jednim prolazom uporedi ceo spisak sa svim našim zapisima tog autora i svim zapisima u tim mestima (mapa, spisak bez lokacije i arhiva): spomenik bez autora u istom mestu često je baš to delo, što potvrđuje natpis ili oblik na fotografiji. Katalog je dokaz za autora i godinu; kad se godina razlikuje od našeg izvora, stara ostaje, a razlika ide u `dilema`. Primer: [Atelje Soldatović](https://jovan.soldatovic.org/u-slobodnom-prostoru/). WordPress sajt čitaj ceo odjednom preko `/wp-json/wp/v2/pages?per_page=100` i `posts`.
- Dela autora na Wikidati traži preko P170/P84 sa koordinatama, a spiskove dela iz članaka preuzimaj zbirno po jeziku. Poznato ime autora u opisu ne dokazuje autorstvo svakog dela u parku.
- Slovenački padežni oblik u opisu sa rečima „delo“, „avtor“, „kipar“ ili „arhitekt“ koristi kao kandidata; potvrdi osobu i konkretno delo pre upisa.
- Park ima autora samo kada su sva dela u njemu jednog autora. Razlikuj autora celine i autora pojedinačnog spomenika; pojedinačna dela odvajaj tek kada su identitet i lokacija potvrđeni.
- Geopedia koordinate `_x…_y…` iz slovenačkih članaka su D48/GK, ne WGS84. Ne prepisuj te brojeve kao geografsku širinu i dužinu. Pretvaranje ide sa Helmert TOWGS84 `409.545,72.164,486.872,3.085957,5.469110,-11.020289,17.919665`, a rezultat se proverava na poznatoj tački (na Poljčama je odstupao 21 m).

## Mreža znanja

`data/izvori/znanje.json` čuva, po Wikidata oznaci, ljude, jedinice, događaje, organizacije i mesta kojima su posvećeni naši spomenici, i one koji su sa njima povezani. Svaki je jedna stavka, sa vrstom odnosa prema drugima (korisnik, 2026-12-31). Čita se bez interneta, i pre svake pretrage na mreži (korisnik, 2026-12-30).

- **Upit:** `python -I alati/znanje.py <ime ili Q-id>` ispisuje datume, opis, članke, odnose sa drugim stavkama i naše spomenike.
- **Polja:** `vrsta` (`čovek`, `jedinica`, `događaj`, `organizacija`, `mesto`, `pojam`), `od` i `do` (rođenje i smrt, odnosno početak i kraj ili osnivanje i ukidanje), `heroj`, `opis`, `clanci` po jeziku i `veze`. `naziv` se upisuje samo kad stavka nije u `posvete.json`.
- **Greška u izvoru** ispravlja se u `ISPRAVKE` u alatu, sa razlogom, da ostane i posle ponovnog preuzimanja. Posle dopune pregledaj nove stavke: čovek bez podataka na Wikidati upisuje se kao `pojam`, a uvod makedonskog ili slovenačkog članka kao nepreveden opis.
- **Datum je tačan onoliko koliko se izvori slažu:** `1941-08-04`, `1941-08` ili `1941`. Kad datuma nema, izvori se ne slažu ni o godini ili ga ne navode.
- **Veza je `[odnos, oznaka]`**, a kad se zna vreme `[odnos, oznaka, od, do]`. Odnosi su zatvoren spisak `ODNOSI` u alatu (borac, komandant, član, učesnik, zatočen, deo, srodstvo…), koji određuje i koje vrste stavki povezuju. Veza se upisuje jednom, na strani onoga ko je borac, komandant ili deo, a alat je čita i sa druge strane.
- **Odnos dolazi samo iz Wikidata svojstva ili kategorije srpske Vikipedije** („Борци Прве пролетерске бригаде“) ili spiska pripadnika u knjizi o jedinici, kad se ime jednoznačno poklapa, nikad iz pogađanja po tekstu. `pominje` znači da izvor jedne stavke pominje drugu, a odnos nije poznat: pre upisa u opis spomenika potvrdi ga u članku ili drugom izvoru.
- **Netačna veza iz izvora** ide u `POGRESNE_VEZE` u alatu, a kategorija čiji se naziv ne poklapa sa člankom u `KATEGORIJE`.
- **Opis je prva rečenica članka**, radi prepoznavanja osobe i imenjaka. Nije gotov opis spomenika i ne prepisuje se u njega.
- **Dopuna:** `python -I alati/znanje.py dopuni` preuzima posvete kojih u mreži nema, a `dopuni Q…` dodaje ili osvežava navedene stavke, po pedeset u zahtevu. Preuzimaju se samo podaci sa Wikidate, uvod i kategorije, ne čitavi članci (korisnik, 2026-12-30). Fajl ne menjaj ručno, jer sledeća dopuna prepisuje stavku. Članak koji nema stavku na Wikidati je izuzetak: u `posvete.json` i `znanje.json` upiši ga ručno, pod istim ključem od naziva (`mokrinski-partizanski-odred`), koji dopuna ne dira.

## Posvete

- **Povezana posveta** je spisak Wikidata oznaka. Stavka u `data/posvete.json` ima:
  - `naziv.sh`, naslov sh članka, i `naziv.en`, engleski naziv sa Wikidate, kad se razlikuje;
  - `wiki` i `wikiEn`, linkove; događaj bez članka vodi na svoju Commons kategoriju, ako je ima (korisnik, 2027-01-01);
  - `heroj: true` za narodnog heroja, što prenosi alat iz mreže znanja;
  - `ratniDogadjaj: true` samo za događaj koji ima svoje vreme i mesto, a ne i za logor ili stratište, jer takva posveta nosi [bod](../../../../docs/BODOVANJE.md#posveta).
- **Posle nove stavke** pokreni `python -I alati/znanje.py dopuni`, da uđe i u mrežu znanja; bez toga pada integritet. Stavka koju više nijedan spomenik ne koristi briše se iz `posvete.json`, a u mreži ostaje: `python -I alati/znanje.py dopuni Q…`.
- **Tekstualna posveta** je kratak običan tekst, bez HTML-a, kad odgovarajućeg članka nema; ne ide u `posvete.json`. Kad opisuje ratni događaj, ID spomenika ide i u `data/izvori/dogadjaji-bez-clanka.json`.
- **Opšte posvete** („palim borcima“, „žrtvama fašizma“, NOB, NOVJ, Drugi svetski rat, bratstvo i jedinstvo) bez konkretnijih podataka se ne upisuju.
- **Slovenačkom spomeniku** posveta se dodaje uvek kad članak postoji: link vodi na sh Vikipediju, a kad ga tamo nema, na sl (korisnik, 2026-12-30).
- Postojeće povezane posvete ne zamenjuj tekstom. Naziv jedinice po heroju nije posveta tom heroju, a članak o samom spomeniku nije njegova posveta.
- Kako se posveta vidi u prozoru i kako ulazi u opis, piše u [standardu](standard.md#kako-se-piše-opis).
- Kandidate traži preko OSM `subject:wikidata` i Wikidata P547. Uparivanje po OSM ID-ju ili blizini potvrdi nazivom, vrstom i posvetom: susedno obeležje može biti posvećeno drugoj osobi.
- Svaki narodni heroj ima članak: bista, spomenik, ploča i kuća heroja imaju posvetu sa člankom, prvo sa srpske Vikipedije (korisnik, 2026-12-31). Svi heroji iz njenih kategorija „Народни хероји“ su u `znanje.json`, pa se prvo pita alat, a ne mreža. Zvanje narodnog heroja je najviša počast, pa ga putnik uvek vidi (korisnik, 2026-12-31): bez opisa ga ispisuje prozor, prema oznaci `heroj` koju alat iz mreže prenosi u `posvete.json`, a uz opis stoji u [prvoj rečenici](standard.md#kako-se-piše-opis). Upisuje se uvek kad ga izvor navodi, i kad ga ploča ne pominje, i ispred imena heroja koji je u opisu samo pomenut. Bista često nosi nadimak ili skraćeno ime („Joca“, „Brana“), a članak puno; potvrđuju ih natpis, godine i mesto, a biografije su u knjizi „Narodni heroji Jugoslavije“ ([A–M](https://znaci.org/00003/977.pdf), [N–Ž](https://znaci.org/00003/978.pdf)). Imenjaka razdvajaju mesto, godine i ratno ime: Nikola Hećimović ubijen 1929. nije heroj Nikola Hećimović Bracija.
- Ličnosti koje nisu heroji traže se zbirno, po [postupku za ličnosti](#ličnosti-bez-članka). Pomažu i jezička stabla kategorija partizana; pripadnost kategoriji i slična osnova prezimena nisu dovoljan dokaz identiteta.
- Jedinice traži u kategorijama brigada, odreda, divizija i korpusa NOVJ, uz nazive i alijase. Veze P361/P749 same daju nepotpun spisak. Potvrdi vrstu jedinice, redni broj i puno ime: Gorenjski nije crnogorski, Kosovelova nije kosovska brigada, a ista brojka se javlja kod različitih jedinica. Bataljon ili četa dobija posvetu brigade/odreda samo kada je ona navedena u nazivu.
- Osnivanje jedinice upućuje na tu jedinicu. Kod ustanka potvrdi konkretan događaj i članak; „Poziv na ustanak“ kao naziv skulpture sam ne potvrđuje posvetu određenom ustanku.
  - Članci za ustanak su „Ustanak u Srbiji 1941.“, „Ustanak u Crnoj Gori 1941.“, „Ustanak u NDH“ za Hrvatsku/BiH i makedonski članak o ustanku 1941; za slovenačku „vstaju“ i opšte jugoslovenske godišnjice „Ustanak u okupiranoj Jugoslaviji“. Potvrdi da se konkretan natpis odnosi na taj događaj pre ponavljanja veze.
  - Ploče odborima i aktivistima Osvobodilne fronte poveži sa OF kada to potvrđuje posveta; razlikuj OF, VOS i osnivanje KPH kao zasebne organizacije/događaje.
- Bez odgovarajućeg članka prenesi konkretne podatke o posveti kao kratak tekst, prema potvrđenom izvoru. Tekst stoji iza „Posvećeno:“, pa je ličnost u nominativu, kao i kad ima link („Laza Stojanović“), a grupa, jedinica i događaj u dativu („borcima …“); nikad genitiv ni „na mjestu smrti …“. Kad se nominativ imena ne zna pouzdano (Savo ili Sava), ostaje dativ (korisnik, 2026-12-31).

### Ličnosti bez članka

Za više bista, ploča i grobova odjednom, umesto pretrage po jednom imenu:

1. **Prvo mreža znanja.** Ime iz naziva, posvete, opisa i natpisa uporedi sa svim ličnostima u `znanje.json`, u svim padežima i u oba pisma. Kad jedan spomenik dobije posvetu, istu dobijaju i svi drugi zapisi te osobe, na mapi, u spisku bez lokacije i u arhivi. To upiši, pa na mreži traži samo ono što ostane (korisnik, 2026-12-31).
2. **Zatim Wikidata, zbirno po imenima.** SPARQL upit sa spiskom imena u `VALUES`, latinicom (`sh`, `hr`, `sl`, `en`) i ćirilicom (`sr`, `mk`), preko `rdfs:label|skos:altLabel` i `P31 = Q5`, vraća samo tačna poklapanja. Datume, opise i linkove tih kandidata zatim daje `wbgetentities`. Upit po godini rođenja i SPARQL sa svim detaljima odjednom često isteknu.
3. **Isto ime nije dokaz.** Potrebno je i poklapanje bar jednog: godine smrti ili rođenja (korisnik, 2026-12-31), mesta, ratnog imena ili uloge. Stavka bez ijednog podatka osim imena se ne povezuje. Kad se godina smrti razlikuje, a sve ostalo slaže, posveta se upisuje, a razlika ide u `dilema`; drugačije mesto i okolnosti pogibije znače imenjaka. Odbijeni idu u `odbijeno` iste odluke, sa razlogom, da se ne traže ponovo.
4. **Opis i prevod prate posvetu.** Zapis sa opisom dobija link u prvoj rečenici na oba jezika, a čuvenom se obnavlja i [ruski opis](../../spomenici-nazivi/references/ruski.md#dopuna), jer ga promena domaćeg briše. Link se dodaje postojećem opisu, a ne zamenjuje ga: uporedi staru i novu verziju, da se ne izgubi ime, broj ili događaj koji je putnik već mogao da pročita.
5. **Kontrola posle upisa:** uz svaki izmenjen ID uporedi naziv zapisa i naziv posvete. ID se prenosi ceo, nikad skraćen iz ispisa, jer je početak jednog ID-ja često ceo ID drugog spomenika u istom mestu.

**Jedinice i bitke** se uparuju isto, po spiskovima iz kategorija Vikipedije: broj, kraj i vrsta jedinice moraju da se slože, a uz bitku i mesto i vreme. Jedinica bez broja se ne pogađa; četa i bataljon dobijaju posvetu brigade ili odreda samo kad je navedena. Automatski nađen članak pročitaj bar u uvodu: isto mesto može imati i četničku bitku. Isto ime nose i odredi iz različitih krajeva (Posavskih ima u Srbiji, Bosni i Hrvatskoj), pa kraj spomenika uporedi sa člankom; greške zbirno pokazuje spisak odreda čiji su spomenici u više država. Članak bez stavke na Wikidati povezuje se samo kad kaže više od opšte rečenice.

Prazan ishod ne znači da članka nema: može biti pod drugim oblikom imena ili nadimkom, pa se važnija ličnost proverava i pojedinačno.
