# Bodovanje spomenika

Redosled i zum spomenika na mapi određuje ocena iz odeljka [Algoritam](#algoritam). Računa je [bodovanje.py](../alati/bodovanje.py) pri svakom čuvanju podataka, a primenjuje [vaznost.js](../src/utils/vaznost.js). Posle promene merila ili spiskova `python -I alati/bodovanje.py` ponovo ocenjuje sve spomenike. Ocena se ne upisuje ručno; ručno se dodeljuju samo bodovi za [urednički izbor](#urednički-izbor). **Čuven je svaki spomenik sa ocenom 8 i više**.

Aplikacija služi planiranju avantura i istraživanju kraja kroz spomenike. Putnici pre svega žele glavne spomenike poznate u svetu, pa takvi znaci nose najviše bodova.

## Algoritam

Ocena od 0 do 21 je zbir ovih bodova:

| Merilo | Bodovi | Izvor |
| --- | ---: | --- |
| Vrsta: spomen-park, spomenik, muzej, statua i spomen-groblje 2; biste, bista, spomen-kuća, spomen-obeležje, reljef, freska i spomen-česma 1; groblje i spomen-ploča 0 | 0–2 | `vrsta` |
| Lakoća posete: tačna lokacija 1, približna (`priblizno`) −1, fotografija 1 | −1 do 2 | polja zapisa |
| [Ruševina](#ruševine): prema tome šta je ostalo da se vidi | −2 do 0 | [rusevine.json](../data/izvori/rusevine.json) |
| Strana o spomeniku na sajtu Spomenik Database; strana o autoru se ne računa | 2 | `wiki` ili `data/izvori/izvori.json` |
| Članak na bilo kojoj Vikipediji | 1 | `wiki`, `wikiEn` |
| Članak na stranim jezicima, dodatno | 1 za 1–2 jezika, 2 za 3 i više | [jezici-clanaka.json](../data/izvori/jezici-clanaka.json) |
| U vodiču Gojka Jokića iz 1986. | 2 | [jokic-1986.json](../data/knjige/jokic-1986.json) |
| Na Jokićevoj turističkoj autokarti iz 1986, dodatno | 3 | spisak u [bodovanje.py](../alati/bodovanje.py) |
| Poznat u svetu: na izložbi u MoMA ili u Kempenaersovoj seriji | 3, i kad je na oba spiska | spiskovi u [bodovanje.py](../alati/bodovanje.py) |
| Prikazan u starim pregledima spomenika: knjige iz 1968, 1977. i 1978. | po 0,5, zbirno najviše 1 | [stari-pregledi.json](../data/izvori/stari-pregledi.json) |
| Posveta događaju koji ima svoje vreme i mesto | 1 | [posveta](#posveta) |
| [Urednički izbor](#urednički-izbor) | 0–2 | [urednicki-izbor.json](../data/izvori/urednicki-izbor.json) |

Ocena nikad nije manja od 0. **Ukupna ocena je 0** kad je spomenik uklonjen, ili zatvoren bez oznake `vrediSpolja`. Uklonjeni i oni nepoznatog stanja se ni na jednom zumu ne prikazuju sami, nego kroz pretragu, filter po stanju ili link.

**Pri istoj oceni** redom odlučuju: položaj (tačna tačka, pa opis položaja), opstanak koji nije sporan (stanje nije `nepoznato`), upisan autor, vrednost mesta, opis i ID. Spomenici kojima se zna samo naselje dolaze posle svih.

### Zašto baš ova merila

- **Vodič i autokarta** su pisani za turiste. Autokarta izdvaja najvažnija mesta, pa nosi više.
- **Strani jezici** mere slavu, a ne sama engleska Vikipedija, koja nema članke o nekim od najpoznatijih spomenika. Članci na `sh`, `sr`, `hr` i `bs` često su prepisani jedan od drugog, pa se domaći jezici (i `sl`, `mk`, `sq`) ne broje. Broj osvežava [jezici_clanaka.py](../alati/jezici_clanaka.py); bez njega ocena radi, a članak donosi samo jedan bod.
- **Svetski spiskovi** su zatvoreni: izložba [„Toward a Concrete Utopia: Architecture in Yugoslavia, 1948–1980“](https://www.moma.org/calendar/exhibitions/3931) (MoMA, Njujork, 2018) i serija fotografa Jana Kempenaersa [„Spomenik“](https://www.jankempenaers.info/works/1/) (2006–2009). Govore isto, da je spomenik poznat u svetu, pa se ne sabiraju.
- **Stari pregledi** su tri knjige koje su birale spomenike iz cele Jugoslavije: „Jugoslavija: spomenici revoluciji“ (1968), „Revolucionarno kiparstvo“ (1977) i „Spomenici revolucije“ (1978). Svaka donosi pola boda, a sve tri zajedno najviše jedan, jer su birale među istim spomenicima. Računa se spomenik ili deo celine koji je u knjizi prikazan.
  - Katalozi vajara i regionalne knjige se ne računaju: nabrajaju sva dela jednog autora ili kraja, pa ne govore koliko je spomenik važan.
  - Spomenik podignut posle 1978. ne može da dobije ovaj bod, pa novijeg jednako važnog mogu da podignu Jokićev vodič iz 1986, svetski spiskovi i [urednički izbor](#urednički-izbor).
- **Vrsta i lakoća posete** nose najviše po 2 boda. Lakoća posete meri koliko je dobar naš zapis, a ne koliko je spomenik važan, a pogrešno upisana vrsta donosi najviše jedan bod viška.
- **Stanje**: neke ruševine vredi obići, a neke su samo hrpa kamenja, pa [gube od nula do dva boda](#ruševine). Kod uklonjenog nema šta da se obiđe, pa mu slava ne vredi i ocena je 0. Šta je ruševina, a šta uklonjen spomenik, određuje [standard zapisa](../.claude/skills/spomenici-zetva/references/standard.md).
- **Autor** odlučuje samo pri istoj oceni, jer se lakše sazna za poznatije spomenike i zavisi od popisa. Spisak poznatih autora ne postoji, jer bi bio proizvoljan.

### Posveta

Spomenik postoji da bi se pamtilo ono što se desilo. Bod nosi samo posveta događaju iz Drugog svetskog rata koji ima svoje vreme i mesto: Prijepoljska bitka, masakr u Dragincu.

Bod ne nose logori, zatvori i stratišta na kojima se ubijalo više puta, uopštene posvete (ustanak, NOB, revolucija, pali borci, Holokaust), ljudi, jedinice ni zasedanja.

Takva posveta ima `ratniDogadjaj: true` u [posvete.json](../data/posvete.json); nova dobija oznaku kad se prvi put upiše. Kad događaj nema svoj članak, ID spomenika sa kratkim opisom događaja ide u [dogadjaji-bez-clanka.json](../data/izvori/dogadjaji-bez-clanka.json).

### Ruševine

Nije svaka ruševina loša: neke su upečatljive baš takve, a kod nekih putnik nema šta da vidi. Boduje se samo ono što je danas na mestu, ne koliko je spomenik bio važan ni koliko je ljudi stradalo.

| Bodovi | Šta je ostalo | Primer |
| ---: | --- | --- |
| 0 | ostaci su sami po sebi upečatljivi i vredi doći zbog njih | armiranobetonski skelet na Makljenu |
| −1 | spomenik se još prepoznaje: zid, ploče sa imenima, stub, grobnica ili kuća | Lozovac, blok sa imenima |
| −2 | hrpa kamenja ili ostaci koje putnik ne prepoznaje kao spomenik | Čapljina, razbijeni betonski blokovi |

Bodovi su po ID-ju u [rusevine.json](../data/izvori/rusevine.json), a dodeljuju se posle pregleda današnje fotografije ili opisa sa terena. Ruševina koje tamo nema, jer ne znamo šta je ostalo, gubi jedan bod. Kad je ostalo samo golo postolje, spomenik nije ruševina nego `uklonjen`.

### Urednički izbor

Korisnik može spomeniku da doda jedan ili dva boda kad ostala merila ne vide koliko je bitan. U [urednicki-izbor.json](../data/izvori/urednicki-izbor.json) upisuju se samo njegove odluke, kao ID i broj bodova; agent ih ne dodeljuje sam. Uklonjenom spomeniku ocena i tada ostaje 0.

### Celine

Spomenik sa poljem `celina` izdaleka predstavlja ikonica celine, sa brojem spomenika koje zamenjuje. Celina na mapi preuzima zum i redosled svog najbitnijeg dela; ocena u podacima ostaje njena. Delovi se ne sabiraju i njihov broj ne donosi bodove, jer bi mnogo bista i ploča preteklo remek-dela.

U prozoru celine njeni delovi se uvek ređaju s leva na desno od najvažnijeg, istim redosledom kao na mapi.

Spomenik celine dobija svoju ikonicu čim je na ekranu bar 40 piksela od nje, ako to dozvoljavaju njegova ocena i mesto na mapi, a najkasnije na zumu 15. Spomenici celine koju filter isključi prikazuju se kao i ostali. Kad se izabere deo celine koji dotle nije imao ikonicu, ona se pojavi pored celine, a zatečene ikonice ostaju na mestu.

## Od kog se zuma šta vidi

Ocena određuje ko sme da se pojavi, a [raspored](#raspored-ikonica) koliko ih stane.

| Prikazuje se od zuma | Telefon (do 599 px) | Računar |
| --- | --- | --- |
| početnog | 8 i više | 8 i više |
| 8 | 5–7 | 5–7 |
| 9 | 4 | 4 |
| 10 | 3 | – |
| 11 | 2 | 3 |
| 12 | 0–1 | 2 |
| 13 | obične ploče | – |
| 14 | – | 0–1 i obične ploče |

Ocena između dva praga pripada nižem: 7,5 se vidi od zuma 8, kao i 7. Obične ploče su spomen-ploče sa ocenom do 2. Pragovi su isti za tačne i za približne lokacije. Na računaru lokalni spomenici dolaze kasnije, jer bi na velikom ekranu pragovi za telefon doneli stotine ikonica odjednom.

## Raspored ikonica

Ova pravila primenjuje [vidljivost.js](../src/utils/vidljivost.js). Ikonice ostaju na tačkama iz baze. Mapa uzima spomenike po važnosti i prikazuje svaku ikonicu koja staje bez preklapanja. Ako se dve ikonice preklapaju, manje važna čeka slobodan prostor. Isto pravilo važi u pretrazi. Izabrani spomenik i stanice ture imaju prednost, a korisničke oznake dolaze pre običnih. Kada se izabere skriveni deo memorijalne celine, njegova ikonica pojavljuje se neposredno uz ikonicu celine.

Kad je uključen filter pa u kadru ostane mesta, dopuna dodaje i niže ocenjene pre njihovog zuma, istim redosledom, dok ih ne bude koliko i inače.

**Na najvećem zumu (18)** moraju se prikazati sve ikonice, a memorijalne celine su obavezan minimum: nijedna ne sme ostati skrivena (korisnik, 2026-12-31). Najvažnija ostaje na svojoj tački, a one koje bi se sa njom preklopile razmiču se oko nje, na najbliže slobodno mesto; koordinate se ne menjaju. Tačno locirani imaju prednost nad približnim, a stanice ture ostaju na svojim tačkama.

**Na računaru** je do zuma 14 mapa podeljena na kvadrate od 256 piksela i u svakom su najviše četiri najvažnije ikonice, da ih na velikom ekranu ne bude previše i da pri pomeranju ne nestaju. Ostale se pojavljuju kad se mapa približi. Spomenici sa ocenom 5 i više, stanice ture, korisničke oznake i mali rezultat pretrage (do 30) prikazuju se i preko te granice.

**Na telefonu** pri rasporedu se računa i prostor za dodir:

- Razmak oko ikonice je 4 piksela na zumu 6 i 7, a 10 od zuma 8 i u pretrazi.
- Svaka ikonica ima nevidljivu površinu za dodir od bar 24 piksela, jer je obelisk izdaleka širok oko 10.
