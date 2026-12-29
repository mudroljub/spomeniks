# Bodovanje spomenika

Redosled i zum spomenika na mapi određuje ocena iz odeljka [Algoritam](#algoritam). Računa je [bodovanje.py](../alati/bodovanje.py) pri svakom čuvanju podataka, a primenjuje [vaznost.js](../src/utils/vaznost.js). Posle promene merila ili spiskova `python -I alati/bodovanje.py` ponovo ocenjuje sve spomenike. Ocena se ne upisuje ručno, a nema ni ručno izabranih spomenika: **čuven je svaki sa ocenom 8 i više**.

Aplikacija služi planiranju avantura i istraživanju kraja kroz spomenike. Putnici pre svega žele glavne spomenike poznate u svetu, pa takvi znaci nose najviše bodova.

## Algoritam

Ocena od 0 do 18 je zbir ovih bodova:

| Merilo | Bodovi | Izvor |
| --- | ---: | --- |
| Vrsta: spomen-park, spomenik, muzej, statua i spomen-groblje 2; bista, spomen-kuća, spomen-obeležje, reljef i spomen-česma 1; groblje i spomen-ploča 0 | 0–2 | `vrsta` |
| Lakoća posete: koordinate bez `priblizno` 1, fotografija 1 | 0–2 | polja zapisa |
| Strana na sajtu Spomenik Database | 2 | `wiki` ili `data/izvori/izvori.json` |
| Članak na bilo kojoj Vikipediji | 1 | `wiki`, `wikiEn` |
| Članak na stranim jezicima, dodatno | 1 za 1–2 jezika, 2 za 3 i više | [jezici-clanaka.json](../data/izvori/jezici-clanaka.json) |
| U vodiču Gojka Jokića iz 1986. | 2 | [jokic-1986.json](../data/knjige/jokic-1986.json) |
| Na Jokićevoj turističkoj autokarti iz 1986, dodatno | 3 | spisak u [bodovanje.py](../alati/bodovanje.py) |
| Poznat u svetu: na izložbi u MoMA ili u Kempenaersovoj seriji | 3, i kad je na oba spiska | spiskovi u [bodovanje.py](../alati/bodovanje.py) |
| Posveta događaju koji se pamti ili mestu stradanja | 1 | [posveta](#posveta) |

**Ukupna ocena je 0** kad je spomenik uklonjen, ili zatvoren bez oznake `vrediSpolja`. Uklonjeni i oni nepoznatog stanja se ni na jednom zumu ne prikazuju sami, nego kroz pretragu, filter po stanju ili link.

**Pri istoj oceni** redom odlučuju: položaj (tačna tačka, pa opis položaja), opstanak koji nije sporan (stanje nije `nepoznato`), upisan autor, vrednost mesta, opis i ID. Spomenici kojima se zna samo naselje dolaze posle svih.

### Zašto baš ova merila

- **Vodič i autokarta** su pisani za turiste. Autokarta izdvaja najvažnija mesta, pa nosi više.
- **Strani jezici** mere slavu, a ne sama engleska Vikipedija, koja nema članke o nekim od najpoznatijih spomenika. Članci na `sh`, `sr`, `hr` i `bs` često su prepisani jedan od drugog, pa se domaći jezici (i `sl`, `mk`, `sq`) ne broje. Broj osvežava [jezici_clanaka.py](../alati/jezici_clanaka.py); bez njega ocena radi, a članak donosi samo jedan bod.
- **Svetski spiskovi** su zatvoreni: izložba [„Toward a Concrete Utopia: Architecture in Yugoslavia, 1948–1980“](https://www.moma.org/calendar/exhibitions/3931) (MoMA, Njujork, 2018) i serija fotografa Jana Kempenaersa [„Spomenik“](https://www.jankempenaers.info/works/1/) (2006–2009). Govore isto, da je spomenik poznat u svetu, pa se ne sabiraju.
- **Vrsta i lakoća posete** nose najviše po 2 boda. Lakoća posete meri koliko je dobar naš zapis, a ne koliko je spomenik važan, a pogrešno upisana vrsta donosi najviše jedan bod viška.
- **Autor** odlučuje samo pri istoj oceni, jer se lakše sazna za poznatije spomenike i zavisi od popisa. Spisak poznatih autora ne postoji, jer bi bio proizvoljan.

### Posveta

Spomenik postoji da bi se pamtilo ono što se desilo. Bod nosi posveta:

- događaju iz Drugog svetskog rata koji se pamti i ima svoje vreme i mesto: Prijepoljska bitka, masakr u Dragincu;
- mestu dugotrajnog stradanja: logor Jasenovac, strelište u Jajincima.

Bod ne nose uopštene posvete (ustanak, NOB, revolucija, pali borci), ljudi, jedinice ni zasedanja: posvećen je neko skoro svakom spomeniku.

Takva posveta ima `pamtiSe: true` u [posvete.json](../data/posvete.json); nova dobija oznaku kad se prvi put upiše. Kad događaj nema svoj članak, ID spomenika sa kratkim opisom događaja ide u [dogadjaji-bez-clanka.json](../data/izvori/dogadjaji-bez-clanka.json).

### Celine

Spomenik sa poljem `celina` izdaleka predstavlja ikonica celine, sa brojem spomenika koje zamenjuje. Celina na mapi preuzima zum i redosled svog najbitnijeg dela; ocena u podacima ostaje njena. Delovi se ne sabiraju i njihov broj ne donosi bodove, jer bi mnogo bista i ploča preteklo remek-dela.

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

Obične ploče su spomen-ploče sa ocenom do 2. Pragovi su isti za tačne i za približne lokacije. Na računaru lokalni spomenici dolaze kasnije, jer bi na velikom ekranu pragovi za telefon doneli stotine ikonica odjednom.

## Raspored ikonica

Kad nema mesta za sve ikonice, manje važan spomenik čeka veći zum, a od zuma 15 vide se svi. Od zuma 10 spomenici sa ocenom 5 i više ne čekaju, nego se pomeraju u stranu, do 48 piksela na računaru i 80 na telefonu; ako ni tu nema mesta, i oni čekaju. Spomenik iz celine se ne pomera, jer ga već predstavlja njena ikonica. Izabran i označen spomenik, stanica ture i malo rezultata pretrage vide se uvek. Ikonice približnih iscrtavaju se ispod tačnih, a od zuma 13 se sklanjaju tačnima umesto da čekaju.

Kad je uključen filter pa u kadru ostane mesta, dopuna dodaje i niže ocenjene pre njihovog zuma, istim redosledom, dok ih ne bude koliko i inače.

**Na telefonu** ekran do zuma 11 obično ima 15–25 ikonica, a najviše oko 40:

- Razmak oko ikonice je 4 piksela na zumu 6 i 7, a 10 od zuma 8 i u pretrazi.
- Na zumu 6 i 7 skriven spomenik ne čuva svoje mesto, da na početnoj mapi ne ostanu praznine.
- Ništa ne nestaje pri uvećanju: prvo se raspoređuju oni sa prethodnog zuma, pa tek onda novi po važnosti.
- Svaka ikonica ima nevidljivu površinu za dodir od bar 24 piksela, jer je obelisk izdaleka širok oko 10.
