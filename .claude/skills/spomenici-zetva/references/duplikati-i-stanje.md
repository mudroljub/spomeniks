# Duplikati, opstanak i izbor spiska

Da li su dva zapisa isti spomenik, da li spomenik još stoji i gde zapis zato ide: na mapu, u spisak bez lokacije ili u arhivu.

## Gde zapis ide

Presuđuje iskustvo putnika: mapa ne sme da ga vodi ka nečemu što ne može da nađe ili što mu ništa ne znači. Aplikacija arhivu ne učitava, pa link ka arhiviranom zapisu ne radi.

| Spomenik | Gde |
| --- | --- |
| očuvan, oštećen ili obnovljen | po [grupi lokacije](lociranje.md#grupe-lokacije): mapa ili spisak bez lokacije |
| premešten | mapa, na potvrđenoj današnjoj tački; stara samo u evidenciji, bez drugog markera |
| srušen, sa ostacima i tačnom tačkom | mapa, `stanje: rusevine` |
| srušen, sa približnom tačkom ili bez nje | arhiva, osim čuvenih: bez tačke ostatke niko ne nađe |
| uklonjen ili u depou: `spomen-park`, `muzej`, `spomenik` ili poznata statua sa tačnom tačkom i izvorom o rušenju (Stjepan Filipović u Opuzenu, prvi partizanski tenk u Kraljevu; korisnik, 2026-10-20 i 2026-12-26) | mapa, `stanje: uklonjen`, uz opis šta se desilo |
| ostali uklonjeni (biste, manje poznate statue, obeležja, ploče, groblja) | arhiva, jer putnik nema šta da vidi |
| već na mapi sa tačnom tačkom, pa se ispostavi da je uklonjen | ostaje na mapi, `stanje: uklonjen`, jer link i pretraga moraju da ga otvore (korisnik, 2026-12-31) |
| bitna bista ili statua skoro ukradena ili uklonjena, a može se vratiti (Boško Buha na Jabuci; korisnik, 2026-12-24) | mapa, `stanje: nepoznato`, sa objašnjenjem u opisu |
| zatvoren muzej ili spomen-soba (korisnik, 2026-12-26) | mapa, `zatvoren`, ako će se ponovo otvoriti ili na mestu ima šta da se vidi (ploča, bista, mozaik, čuvena kuća); trajno zatvoren bez toga i zatvoren bez tačke idu u arhivu |
| u kasarni ili drugom zatvorenom krugu (korisnik, 2026-12-26) | mapa, `nepristupacan`: postoji i neko može da dođe do njega |
| zgrada možda više ne stoji, ili nema dovoljno dokaza o mestu | spisak bez lokacije; ne označavati kao srušeno |
| sitan i neodređen zapis bez vrednosti za putnika; česma ili ploča bez slike i natpisa; prenamenjen spomenik | arhiva, po [obuhvatu](standard.md#obuhvat) |

Dokaz stanja ide u `stanjeIzvor` ([pravila](standard.md#stanje)). Pre odluke da zapis ide sa mape prvo traži na mreži. Arhivirani zapis vraćaj samo uz potvrdu da postoji. Ploče se pri proveri opstanka preskaču, osim veoma bitnih.

## Traženje duplikata

Poređenje radi `alati/pretraga.py` (blizina tačke, mesto, zajedničke osnove reči), kroz mapu, spisak bez lokacije i arhivu, umesto novog skripta. Potvrdi vrstu, posvetu, natpis, izgled i mikrolokaciju: naziv naselja i opšta posveta nisu dovoljan par, a ista osoba može imati bistu, ploču i grob u istom mestu.

- **Ne zahtevaj istu godinu, vrstu ili naziv.** Kombinuj naziv, mesto i opštinu, posvetu, autora, fotografiju, blizinu i izvor. Približne tačke u centru sela nisu dokaz istog objekta, a velika razlika tačaka može biti greška lokacije.
- **Isti autor u krugu od 7 km** najbrže otkriva dvojnike: uporedi parove u kojima je bar jedan zapis bez slike, bez tačke ili sa približnom tačkom. Mesto se često razlikuje, jer knjiga navodi jedno selo, a Google susedno ili zaselak. Par je samo kandidat: isti vajar je radio za susedna sela i iste godine (Bač i Selenča), pa presuđuje katalog ili slika.
- **Prvo čitaj kataloge i Partisan Memorials Wiki.** Isti izvor može imati istorijski i noviji red istog objekta, ili različitu godinu u zaglavlju i u tekstu. Wiki koji prepisuje katalog nije nezavisna potvrda. Različite posvete, kuće, jame i delovi naselja mogu potvrditi zasebne objekte uprkos istom naslovu.
- **Blizina nije duplikat:** ista tačka male celine može pripadati kosturnici i bisti, a park i delo u njemu su različiti zapisi. Zabeleži razlog zadržavanja.
- **Preseljenje, zamena i dve celine** nisu isto. Preseljen predmet nema dva aktuelna zapisa. Raniji objekat i njegova zamena ne dele automatski godinu, autora, sliku ni lokaciju.
- **Različite godine:** kad korisnik potvrdi duplikat, ne vraćaj zaključak na „verovatan“ zbog godina (korisnik, 2026-10-20). Novija godina obično znači renoviranje, premeštanje, dogradnju ili zamenu, pa se zadržava starija, a ostale idu u evidenciju odluka. Bez dokaza ne izmišljaj šta se desilo novije godine (Brnjik: jedan zapis, 1953, uz trag o 1983).

## Spajanje

1. Pripremi mapu uklonjeni ID → zadržani ID i očekivane stare vrednosti. Pod jednom bravom ponovo učitaj spiskove i povezane metapodatke.
2. Zadrži potvrđenu tačku i postojeći ID; prenesi nedostajuće podatke, sva potvrđena imena autora, izvor, izvor stanja i provere. Nesaglasne podatke sačuvaj uz dokaz odluke. Ne vraćaj polja uklonjena iz tipova.
3. Preusmeri aktivne `cilj` i `radniId` veze iz knjiga i izveštaja; istorijske ID-jeve i snimke ne prepravljaj. Ako se menjaju oba spiska, završni upis mape prati konačan sastav spiska bez lokacije.
4. Kod istorijskih verzija iste ploče ili obeležja u opisu zadrži godine i istoriju zamene; uklanjanje ranije ploče ne prenosi se kao stanje cele sačuvane celine.
5. Izaberi jednu fotografiju sa njenim potpisom, a za korisnu alternativu upiši javni link u odluku. Sliku i njenu malu verziju ukloni tek kad ih nijedan zapis ne koristi.
6. Primeni [proveru podataka i veza](../../spomenici-provera/SKILL.md#veze-radnih-zapisa-i-knjiga).

## Sporni identiteti

Pre lociranja, spajanja ili vraćanja zapisa pročitaj pitanja i upozorenja za to mesto: `python -I alati/red.py slucajevi --trazi <mesto, ID ili reč>` i isto sa `upozorenja`. Ne mešaju se (korisnik, 2026-12-29); polja su ista: `mesta`, `beleska`, `ids` kad je zapis poznat, `dokazi`.

- `data/provere/slucajevi.json`: samo otvorena pitanja koja treba rešiti, sa dokazom koji nedostaje. Razrešeno se briše.
- `data/provere/upozorenja.json`: ono što se ne rešava, a štiti od greške: šta nije isti objekat, šta ne unositi, ne spajati i ne tražiti ponovo.

Više otvorenih pitanja rešavaj ovim redom:

1. **Sva pitanja prvo kroz naše podatke:** oba spiska, arhiva, snimci iz popisa slika sa beleškama i strana kataloga iz koga zapis potiče. Stranu skenirane knjige pogledaj kao sliku: da li mesto ima jedan red ili dva obično odlučuje da li su zapisi isti spomenik. Tek preostala idu na mrežu, po grupama koje ispisuje alat.
2. **Rešeno upiši odmah**, pre sledećeg pitanja, a napredak javljaj brojem rešenih.
3. Kad ni naši podaci ni jedna ciljana pretraga ne daju odgovor, premesti u `upozorenja.json` ono što čuva od greške. Pitanje ostaje otvoreno samo ako se zna koji dokaz nedostaje i gde bi mogao da bude; to upiši u belešku.

Stavku koja ima i pitanje i upozorenje podeli na dve. U oba fajla ide samo ono što se iz baze ne vidi.

## Opstanak

- **Razlikuj datume:** godinu podizanja, datum opisanog stanja, datum fotografije ili obilaska i godinu izdanja izvora. Noviji sajt koji prenosi vodič iz 1978. nije noviji dokaz od Hrženjaka (2002).
- **Nije potvrda da spomenik danas stoji:** nedatirana fotografija, aktivan marker na karti, OSM objekat, kataloško „postoji“, izostanak iz popisa srušenih, najava radova. Kasnija fotografija potvrđuje postojanje tada.
- **Kasniji dokaz** je datiran obilazak, fotografija konkretnog objekta sa potvrđenim mestom, izveštaj o obnovi ili komemoraciji ili konzervatorski, odnosno muzejski izvor.
- **Hronologija:** složi podizanje, oštećenje ili uklanjanje, obnovu ili premeštanje i poslednji datirani dokaz. Poznata kasnija obnova ima prednost nad starim oštećenjem. Bez dokaza ostavi zaključak neizvestan.
- **Fizičko oštećenje** nije isto što i promena simbola ili opšta oznaka oskvrnuća.

**Hrvatska:** približno pola spomenika NOB je uništeno, najviše 1990–2000, pa popisi pre 1991. ne govore da spomenik još stoji. To nije dokaz rušenja pojedinačnog spomenika.

- Pre nego što zapis dobije tačku, uporedi mesto i posvetu sa srušenima, miniranim i uklonjenim u `data/knjige/hrzenjak-2002.json` (`stanjeIzKnjige`), i pod nazivom opštine („Senj, Krasno“). Isti spomenik često već ima tačku pod imenom susednog sela.
- Hrženjakov nalaz o rušenju ili uklanjanju ima prednost nad starijim opisom; menja ga samo konkretan dokaz obnove ili premeštanja posle 2002 (šta, kada, gde).
- Odlučujući nalaz pročitaj na skenu, sa brojem strane. Proveri legendu oznaka i dodatke sa ispravkama; indeks i opis istog objekta su jedan dokaz.
- Dozvoljeni obim provere ispisuje `python -I alati/red.py izvori --trazi opstan`.

**BiH:** prvo otvori tabelu opštine na spomenicinob.info: kolona „Still Exists“ kaže da li spomenik stoji, je premešten ili uklonjen, a „Date Mapped“ kada je obiđen. Jedna strana tako rešava sve spomenike opštine. Ostalo proveri [snimkom ulice](../../spomenici-lociranje-online/SKILL.md) sa datumom.

Provera opstanka ne odobrava izmene van dogovorenog obima.

## Evidencija

Postojeći `izvor` ne zamenjuj URL-om nove fotografije ili kasnije provere; prazan se može dopuniti. Dokaze, datume, prethodni zapis i obrazloženje čuvaj u `data/provere/`: pojedinačnu odluku kao novi zapis u `odluke.json` (polje `odluka` je kratko ime), a zbirni prolaz kao nov ključ u fajlu svoje vrste. U `docs/` i skilove ne upisuj stanje ni dokaze.

Stavke bez lokacije prebacuj alatom `alati/prebaci.py`, koji čuva ID, pa knjiške veze i radni ID-jevi ostaju tačni.
