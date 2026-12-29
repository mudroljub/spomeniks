# Plan: čuveni spomenici po bodovanju

Ručnu oznaku `istaknut` zamenjuje ocena: od početnog zuma vide se mesta sa ocenom 8 i više. Plan nije sproveden; važeća pravila su u [BODOVANJE.md](BODOVANJE.md). Kad se sprovede, pravila prelaze tamo, a ovaj fajl se briše.

| # | Korak | Status |
| --- | --- | --- |
| 1 | [Podaci za nova merila](#1-podaci) | 🔄 Ostali broj jezika i oznaka važnih posveta |
| 2 | [Novo bodovanje](#2-bodovanje) | 📋 TODO |
| 3 | [Aplikacija bez oznake](#3-aplikacija) | 📋 TODO |
| 4 | [Brisanje oznake i pravila](#4-brisanje-oznake) | 📋 TODO |
| 5 | [Provera](#5-provera) | 📋 TODO |

## Polazišta

Odluke korisnika, 29.12.2026:

- Putnici pre svega žele glavne spomenike poznate u svetu, pa svetski znaci nose najviše bodova. Slavu meri broj jezika, a ne sama engleska Vikipedija: ona nema članke o Tjentištu, Kosmaju i Kolašinu. Članci na `sh`, `sr`, `hr` i `bs` često su prepisani jedan od drugog, pa se računaju kao jedan jezik.
- Jokićev vodič je pisan za turiste i zato je za nas među najvažnijim merilima, a njegova autokarta još više.
- Važna je i uloga spomenika da čuva sećanje, zato bod nosi [posveta](#posveta) onome što se pamti, a uopštena posveta ne.
- Poznat autor više nije merilo, jer je spisak od 28 imena bio proizvoljan. Upisan autor odlučuje samo pri istoj oceni: obeležje sa autorom jeste u proseku bitnije, ali se autor lakše sazna za poznatije spomenike, a zavisi i od popisa (21% obeležja u Sloveniji, 6% u Hrvatskoj).
- Lakoća posete nosi najviše 2 boda umesto 5, jer meri koliko je dobar naš zapis, a ne koliko je spomenik važan. Sva mesta na početnoj mapi imala su punih 5.
- Vrsta nosi najviše 2 boda umesto 3, da pogrešno upisana vrsta (običan kamen vođen kao spomenik) donese najviše jedan bod viška.
- Strana na Spomenik Database vredi manje, jer je imaju i manje poznati spomenici (ukupno 173).
- Celina vredi koliko njen najbitniji deo. Delovi se ne sabiraju i njihov broj ne donosi bodove, jer bi mnogo bista i ploča preteklo remek-dela.

## Nova ocena, od 0 do 18

| Merilo | Bodovi | Izvor |
| --- | ---: | --- |
| Vrsta: spomen-park, spomenik, muzej, statua i spomen-groblje 2; bista, spomen-kuća, spomen-obeležje, reljef i spomen-česma 1; groblje i spomen-ploča 0 | 0–2 | `vrsta` |
| Lakoća posete: koordinate bez `priblizno` 1, fotografija 1 | 0–2 | polja zapisa |
| Strana na sajtu Spomenik Database | 2 | `wiki` ili `data/izvori/izvori.json` |
| Članak na bilo kojoj Vikipediji; svi domaći zajedno su jedan | 1 | `wiki`, `wikiEn` |
| Članak na stranim jezicima, dodatno | 1 za 1–2 jezika, 2 za 3 i više | [broj jezika](#1-podaci) |
| U Jokićevom vodiču iz 1986. | 2 | [jokic-1986.json](../data/knjige/jokic-1986.json) |
| Na Jokićevoj turističkoj autokarti iz 1986, dodatno | 3 | [47 mesta](#jokićeva-autokarta) |
| Posveta događaju koji se pamti ili mestu stradanja | 1 | [posveta](#posveta) |
| Poznat u svetu: bio na izložbi u MoMA (Njujork, 2018) ili u seriji fotografa Jana Kempenaersa „Spomenik“ (2006–2009) | 3; ko je na oba spiska dobija isto 3, ne 6 | [spiskovi](#svetski-spiskovi) |

Bodovi se sabiraju bez današnje gornje granice od 4 za značaj. Uklonjen, i zatvoren bez `vrediSpolja`, i dalje imaju 0.

**Pri istoj oceni** prvo odlučuje položaj, zatim to što opstanak nije sporan (stanje nije `nepoznato`), upisan autor, vrednost mesta, opis i ID.

**Celine.** Ikonica celine se vidi od zuma svog najbitnijeg dela, a delovi u prozoru celine i na mapi idu po bitnosti. Tako radi i danas.

### Jokićeva autokarta

Karta izdvaja najvažnija mesta za turiste, pa vraća celine i muzeje koji nemaju poznatog autora ni stranu na Spomenik Database. Uparivanje je u `data/provere/sredjivanje.json#istaknuti-karta-1986-2026-10-19`, u polju `karta`. Pri sprovođenju ID-jevi idu na isto mesto kao svetski spiskovi.

### Posveta

Spomenik postoji da bi se pamtilo ono što se desilo. Bod nosi posveta:

- događaju iz Drugog svetskog rata koji se pamti i ima svoje vreme i mesto: Prijepoljska bitka, masakr u Dragincu;
- mestu dugotrajnog stradanja: logor Jasenovac, strelište u Jajincima.

Bod ne nose uopštene posvete (ustanak, NOB, revolucija, pali borci), ljudi, jedinice i zasedanja: posvećen je neko skoro svakom spomeniku, a samo bista je preko 860.

Danas su to 43 posvete i 119 spomenika, a biće ih više kad se [dopune podaci](#1-podaci). Obeležavaju se jednim poljem u `data/posvete.json`; nova dobija oznaku kad se prvi put upiše.

### Svetski spiskovi

Vrede zajedno jer se preklapaju: skoro svi Kempenaersovi spomenici i većina sa izložbe već imaju stranu na Spomenik Database. Oba su zatvorena, pa ID-jevi idu u [bodovanje.py](../alati/bodovanje.py), umesto spiska poznatih autora.

- **MoMA**, „Toward a Concrete Utopia: Architecture in Yugoslavia, 1948–1980“ ([strana izložbe](https://www.moma.org/calendar/exhibitions/3931), zvanični spisak eksponata u PDF-u): `belgrade-cemetery`, `history-museum-of-bih`, `ilirska-bistrica`, `jasenovac`, `kampor-spomen-groblje-logor-kampor`, `kolasin`, `kozara`, `krusevac`, `krusevo-makedonium`, `mitrovica-mitrovice`, `mostar-partisan-cemetery`, `petrova-gora`, `popina`, `prilep`, `tjentiste`, `vlasotince`, `vukovar`.
- **Kempenaers** ([26 fotografija sa 25 mesta](https://www.jankempenaers.info/works/1/)): `brezovica-brezovice`, `grmec`, `ilirska-bistrica`, `jasenovac`, `kadinjaca`, `kamenska`, `knin`, `kolasin`, `korenica`, `kosmaj`, `kosute`, `kozara`, `krusevo-makedonium`, `makljen`, `mitrovica-mitrovice`, `niksic-fallen-fighters`, `nis`, `ostra`, `petrova-gora`, `podgaric`, `sanski-most`, `sinj`, `sisak`, `tjentiste`, `zenica`.

### Pragovi zuma

Pragovi prate manje bodove za vrstu i lakoću posete, a lokalni spomenici dolaze ranije nego danas. Koliko ih od toga stane na ekran, određuje [raspored](#zum-na-telefonu). Tabela je za telefon; na računaru od zuma 10 važe [drugi pragovi](#zum-na-telefonu).

| Zum | Ocena danas | Zapisa danas | Ocena po planu | Zapisa po planu |
| --- | --- | ---: | --- | ---: |
| početni | istaknuti | 75 | 8 i više | 131 |
| 8 | 9–12 | 464 | 5–7 | 409 |
| 9 | 7–8 | 1507 | 4 | 1493 |
| 10 | – | 0 | 3 | 4753 |
| 11 | 6 | 3283 | 2, bez običnih ploča | 2624 |
| 12 | 5 | 2880 | 0–1, bez običnih ploča | 825 |
| 13 | – | 0 | obične ploče, ocena do 2 | 751 |
| 14 | 0–4 i obične ploče, ocena do 5 | 2767 | – | 0 |

## Zum na telefonu

Važi samo za telefon. Na računaru ocena 3 dolazi na zumu 11, ocena 2 na zumu 12, a ocena 0–1 i obične ploče na zumu 14, sa današnjim rasporedom: na velikom ekranu bi pragovi za telefon na zumu 10 doneli i preko 500 ikonica, a danas ih je najviše 280, na zumu 9.

Cilj je da ekran telefona do zuma 11 obično ima 15–25 ikonica, a nikad više od oko 40. Od zuma 12 ih je van gradova manje, jer je tu već sve prikazano. Šta sme da se pojavi određuje ocena, a koliko ih stane određuje razmak: gde je gužva, manje važan čeka sledeći zum.

| Zum | Putnik gleda | Prvi put se pojavljuju | Razmak | Ikonica na ekranu, obično (najviše) |
| ---: | --- | --- | ---: | ---: |
| 6 | celu zemlju | čuveni, ocena 8 i više | 4 px | 16 (23) |
| 7, početni | nekoliko republika | isti, više ih stane | 4 px | 19 (31) |
| 8 | pokrajinu | ocena 5–7 | 10 px | 16 (26) |
| 9 | okolinu grada | ocena 4 | 10 px | 17 (25) |
| 10 | dnevni izlet | ocena 3; čuveni se pomeraju u stranu umesto da čekaju | 10 px | 17 (36) |
| 11 | grad sa okolinom | ocena 2, bez običnih ploča | 10 px | 17 (38) |
| 12 | grad | ocena 0–1, bez običnih ploča | 10 px | 8 (28) |
| 13 | deo grada | obične ploče; približni se sklanjaju tačnima umesto da čekaju | 10 px | 3 (20) |
| 14 | kvart | niko nov, staju i oni koji su čekali | 10 px | 2 (17) |
| 15 i više | ulicu i park | svi, i delovi celina | bez čekanja | 2 (40) |

Šta se menja u odnosu na danas:

- **Zum 6 i 7 su punji.** Danas skriven spomenik i dalje čuva svoje mesto, pa na početnoj mapi ostaju praznine. Na ova dva zuma mesto više ne čuva, a razmak je manji: na zumu 7 vidi se 48 čuvenih mesta u celoj zemlji umesto 33 po planu sa današnjim rasporedom.
- **Zum 10 više nije prazan korak.** Danas na njemu nema novih, pa obično broj ikonica pada sa 17 na 11. Lokalni spomenici zato dolaze jedan zum ranije, sa 11 na 10, sa 12 na 11 i sa 14 na 12, a obične ploče sa 14 na 13.
- **Svi čuveni ne staju na početni ekran.** Podgarić, Kosmaj i Prilep dolaze na zumu 8, a Kozara na zumu 9, jer je blizu Jasenovca sa istom ocenom.
- **Ništa ne nestaje pri uvećanju.** Prvo se raspoređuju oni sa prethodnog zuma, pa tek onda novi po važnosti.
- **Dodir.** Uski obelisk je na zumu 7 širok oko 10 px, pa svaka ikonica dobija nevidljivu površinu za dodir od bar 24 px. Zato razmak nije manji od 4 px: uz njega su sredine susednih obeliska udaljene 23–25 px.

Ostaje kao danas: veličina ikonica po zumu, celine sa brojem i odvajanje delova, pomeranje do 80 px od zuma 10, i to što se izabran, označen i stanica ture uvek vide.

Gustina je izračunata na ekranu 390 × 700 px, za oko 480 mesta širom mape, i za današnje stanje upoređena sa aplikacijom u Chrome-u. Od zuma 13 brojevi su donja granica, jer su približni računati kao i ostali. Računar je računat na ekranu 1440 × 850 px. Test: na zumu 7–12 najviše 40 ikonica, i nijedna ikonica ne nestaje pri uvećanju.

## Šta se menja za putnika

Mereno 29.12.2026. po mestima, gde su celina i njeni spomenici jedno mesto: na početnoj mapi je 120 mesta, od toga 71 od današnjih 75. Na vrhu su Kozara, Jasenovac, Petrova gora, Kruševo, Tjentište, Makljen, Kadinjača, Prilep i Mostar. Poklapanje je delom očekivano, jer je današnji izbor nastao iz autokarte.

**Izlazi 4**, svi na zum 8:

- [Staro sajmište, Beograd (Staro sajmište)](https://mudroljub.github.io/spomeniks/#beograd-staro-sajmiste), ocena 7
- [Spomenik prosinačkim žrtvama, Zagreb](https://mudroljub.github.io/spomeniks/#zagreb-december-victims), ocena 7
- [Spomenik Titu, Velenje (Titov trg)](https://mudroljub.github.io/spomeniks/#tito-square-in-velenje), ocena 6
- [Aleja narodnih heroja, Beograd (Novo groblje)](https://mudroljub.github.io/spomeniks/#beograd-aleja-narodnih-heroja), ocena 5

**Ulazi 49:**

- [Spomenik žrtvama fašizma, Sanski Most](https://mudroljub.github.io/spomeniks/#sanski-most), ocena 13
- [Spomenik Šarplaninskom partizanskom odredu, Brezovica](https://mudroljub.github.io/spomeniks/#brezovica-brezovice), ocena 12
- [Historijski muzej Bosne i Hercegovine, Sarajevo](https://mudroljub.github.io/spomeniks/#history-museum-of-bih), ocena 12
- [Spomenik jevrejskim žrtvama fašizma, Beograd (Jevrejsko groblje)](https://mudroljub.github.io/spomeniks/#belgrade-cemetery), ocena 11
- [Partizanski spomenik iznad Knina, Knin](https://mudroljub.github.io/spomeniks/#knin), ocena 11
- [Spomen-park Kraljevački oktobar, Kraljevo](https://mudroljub.github.io/spomeniks/#kraljevo-park-14th-october), ocena 11
- [Спомен-костурница, Кавадарци](https://mudroljub.github.io/spomeniks/#kavadarci-ossuary-fallen-fighters), ocena 10
- [Partizanu borcu, Podgorica (Gorica)](https://mudroljub.github.io/spomeniks/#podgorica-mausoleum-partisans), ocena 10
- [Spomenik i kosturnica boraca Prvog splitskog partizanskog odreda, Sinj](https://mudroljub.github.io/spomeniks/#sinj), ocena 10
- [Partizansko groblje u Prištini, Velanija](https://mudroljub.github.io/spomeniks/#velanija-velanije), ocena 10
- [Grobnica narodnih heroja, Beograd (Kalemegdan)](https://mudroljub.github.io/spomeniks/#beograd-grobnica-narodnih-heroja), ocena 9
- [Spomenik Novosadskom partizanskom odredu, Čenej](https://mudroljub.github.io/spomeniks/#cenej), ocena 9
- [Spomen-kompleks Dola, Dola](https://mudroljub.github.io/spomeniks/#dola), ocena 9
- [Споменик на слободата, Гевгелија](https://mudroljub.github.io/spomeniks/#gevgelija), ocena 9
- [Spomenik Prvom splitskom partizanskom odredu, Košute](https://mudroljub.github.io/spomeniks/#kosute), ocena 9
- [Споменик на Револуцијата, Куманово](https://mudroljub.github.io/spomeniks/#kumanovo-revolution), ocena 9
- [Spomenik revolucije, Makarska](https://mudroljub.github.io/spomeniks/#makarska), ocena 9
- [Spomenik narodnoosvobodilnega boja, Maribor](https://mudroljub.github.io/spomeniks/#maribor-maribor-liberation), ocena 9
- [Преспанско советување, Отешево](https://mudroljub.github.io/spomeniks/#otesevo), ocena 9
- [Romski memorijalni centar Uštica, Uštica](https://mudroljub.github.io/spomeniks/#ustica), ocena 9
- [Spomen-kosturnica u Vogošći, Vogošća](https://mudroljub.github.io/spomeniks/#vogosca), ocena 9
- [Spomenik na Smetovima, Zenica](https://mudroljub.github.io/spomeniks/#zenica), ocena 9
- [Spomen-obeležje Sremski front, Adaševci](https://mudroljub.github.io/spomeniks/#adasevci), ocena 8
- [Spomen-park Knjaževac, Andrijevica](https://mudroljub.github.io/spomeniks/#andrijevica-spomen-park-knjazevac), ocena 8
- [Muzej Banjičkog logora, Beograd (Banjica)](https://mudroljub.github.io/spomeniks/#banjica-concen-camp-museum), ocena 8
- [Aleja streljanih rodoljuba, Beograd (Novo groblje)](https://mudroljub.github.io/spomeniks/#belgrade-s-new-cemetery), ocena 8
- [Spomenik obešenima na Terazijama, Beograd (Terazije)](https://mudroljub.github.io/spomeniks/#beograd-terazije), ocena 8
- [Spomen-kosturnica, Draginac](https://mudroljub.github.io/spomeniks/#draginac), ocena 8
- [Spomen-park Šobića glavica, Drvar](https://mudroljub.github.io/spomeniks/#drvar-spomen-park), ocena 8
- [Partizanska bolnišnica Jelendol, Jelendol](https://mudroljub.github.io/spomeniks/#jelendol), ocena 8
- [Спомен-парк Ваташа, Кавадарци](https://mudroljub.github.io/spomeniks/#kavadarci-spomen-park-vatasa), ocena 8
- [Спомен-костурница во Кичево, Кичево](https://mudroljub.github.io/spomeniks/#kicevo-ossuary), ocena 8
- [Споменик на слободата, Кочани](https://mudroljub.github.io/spomeniks/#kocani), ocena 8
- [Partizanska bolnišnica Zgornji Hrastnik, Komarna Vas](https://mudroljub.github.io/spomeniks/#komarna-vas), ocena 8
- [Спомен-костурница, Куманово](https://mudroljub.github.io/spomeniks/#kumanovo-ossuary), ocena 8
- [Spomenik Ivanu Goranu Kovačiću, Lukovdol](https://mudroljub.github.io/spomeniks/#lukovdol), ocena 8
- [Grobnica narodnih heroja u Zagrebu, Zagreb (Mirogoj)](https://mudroljub.github.io/spomeniks/#mirogoj-cemetery-tomb-people-s), ocena 8
- [Споменик на 50. Македонска партизанска дивизија, Митрашинци](https://mudroljub.github.io/spomeniks/#mitrasinci), ocena 8
- [Muzej Prve proleterske brigade, Rudo](https://mudroljub.github.io/spomeniks/#museum-to-1st-prolet-brigade), ocena 8
- [Muzej narodne osvoboditve Maribor, Maribor](https://mudroljub.github.io/spomeniks/#national-liberation-museum), ocena 8
- [Spomen-groblje boraca NOR-a u Novom Sadu, Novi Sad (Gradsko groblje)](https://mudroljub.github.io/spomeniks/#novi-sad-cemetery), ocena 8
- [Spomenik revoluciji, Peć](https://mudroljub.github.io/spomeniks/#peje-pec), ocena 8
- [Spomen-park Čačalica, Požarevac](https://mudroljub.github.io/spomeniks/#pozarevac-spomen-park-cacalica), ocena 8
- [Споменик на жените борци, Скопје](https://mudroljub.github.io/spomeniks/#skopje-women-fighters), ocena 8
- [Spomenik palim borcima NOVJ i žrtvama fašizma, Slabinja](https://mudroljub.github.io/spomeniks/#slabinja), ocena 8
- [Spomenik palim pomorcima, Split (svjetionik)](https://mudroljub.github.io/spomeniks/#split-lighthouse), ocena 8
- [Споменик на Револуцијата, Струга](https://mudroljub.github.io/spomeniks/#struga), ocena 8
- [Spomenik „Vešala“, Zaječar](https://mudroljub.github.io/spomeniks/#zajecar), ocena 8
- [Spomenik streljanim partizanima, Zlatibor](https://mudroljub.github.io/spomeniks/#zlatibor), ocena 8

Uklonjeni spomenici u Landovici i na Visu gube oznaku, a ostaju na mapi.

## Koraci

### 1. Podaci

- Lokalno: ID-jevi iz Jokićevog vodiča uzimaju se iz `upareno.cilj`, bez stavki sa `ciljNepouzdan`. Svi ciljevi postoje; 51 nije na mapi, nego u spisku bez lokacije ili u arhivi.
- `wikiEn` je upisan gde god je engleski članak nađen i govori baš o tom mestu. Staro sajmište ga nema, jer je engleski članak o naselju, a kompleks Mrakovica jer je članak o samom spomeniku.
- **Ostaje:** obeležiti 43 posvete u `data/posvete.json`.
- **Ostaje:** upisati posvetu spomenicima kojima događaj ili mesto stradanja piše samo u opisu, jer inače ostaju bez boda. Među čuvenima i tik ispod praga to su bar `vukovar` (Dudik), `krusevac` (Slobodište), `nis` (Bubanj), `bihac-garavice-park`, `dotrscina`, `beograd-terazije`, `zlatibor`, `kampor-spomen-groblje-logor-kampor`, `jabuka`, `sibenik-spomen-park-subicevac`, `rakov-potok`, `bitola-deported-jews`, `hostages-museum-park` i `zrenjanin-spomen-park-na-bagljasu`. Posle toga ponoviti merenje.
- **Ostaje:** za svaki zapis sa člankom upisati broj stranih jezika, u fajl u `data/izvori/`, jer aplikaciji ne treba. Domaći su `sh`, `sr`, `hr`, `bs`, `sl`, `mk` i `sq`; `simple` se ne broji. Broj se uzima iz veza među jezicima, u paketima od 50 članaka sa pauzom od bar 8 sekundi; posle drugog odbijanja (429) stati. Mali alat ga osvežava po potrebi, a ocena radi i bez mreže.

### 2. Bodovanje

- [bodovanje.py](../alati/bodovanje.py): nova merila; `oceni` uz izvor dobija i pripadnost vodiču i autokarti, broj stranih jezika i posvetu. Spisak poznatih autora se briše. Test proverava da svi ID-jevi sa autokarte i svetskih spiskova postoje. Prag 8 na jednom mestu, sa funkcijom koju koriste i ostali alati.
- `prednost`: skala danas računa sa vrednošću mesta do 7, a po planu ide do 16. Preračunati je po [novom redosledu](#nova-ocena-od-0-do-18), tako da zbir ostane manji od jednog boda ocene.
- [zapis.py](../alati/zapis.py): prvi fajl mape čine tačno locirani sa ocenom 8 i više i njihove celine. Ime fajla ostaje.
- [integritet.py](../alati/integritet.py) i [red.py](../alati/red.py): umesto oznake koriste ocenu.

### 3. Aplikacija

- [vaznost.js](../src/utils/vaznost.js): „Čuveni spomenik“ je ocena 8 i više. Dodatak od 2000 za istaknute nestaje, jer ocena sama daje redosled. Ostali pragovi zuma i najviša ocena obične ploče po [tabeli](#pragovi-zuma).
- [mapa.js](../src/klase/mapa.js): raspored po odeljku [Zum na telefonu](#zum-na-telefonu): razmak po zumu, skriven spomenik na zumu 6 i 7 ne čuva mesto, a prikazani sa prethodnog zuma raspoređuju se prvi.
- [Marker.js](../src/klase/Marker.js): površina za dodir od bar 24 px.
- Filter, legenda, tura „Jugoslavija u NOB“ i uvećana ikonica obeliska ostaju, po istom uslovu. Ključ `istaknut` ostaje u filterima i sačuvanom izboru korisnika.
- Opis ture „Remek-dela jugoslovenskog brutalizma“ uskladiti sa novim sastavom, jer u nju ulaze i muzeji i grobnice.

### 4. Brisanje oznake

- Ukloniti polje `istaknut` iz podataka, [tipova](../data/tipovi.d.ts), redosleda polja i provera.
- Uskladiti [BODOVANJE.md](BODOVANJE.md), `standard.md` i ostala pravila koja pominju istaknute: prioritet dopune podataka, arhivu i odluku o novom istaknutom.
- [Plan za ruski jezik](RUSKI_JEZIK.md) bira opise po oznaci i oceni 11–12, a skala se menja, pa mu ponovo izračunati obim.

### 5. Provera

- Testovi: svako merilo posebno, granica 7/8, pragovi i gustina na zumu 6–15, prvi fajl mape, tura i filter bez oznake.
- `python -I -B alati/integritet.py`, `node testovi/pokreni.mjs`, pa svi e2e.
- Snimak početne mape na telefonu pre i posle, i vreme prvog crtanja: početnih zapisa je 131 umesto 75. Proveriti i da ikonice na početnom zumu nisu prenatrpane.
