# Bodovanje spomenika

Redosled i zum spomenika na mapi određuje ocena iz odeljka [Algoritam](#algoritam). Računa je [bodovanje.py](../alati/bodovanje.py) pri svakom čuvanju podataka, a primenjuje [vaznost.js](../src/utils/vaznost.js). Posle promene težina `python -I alati/bodovanje.py` ponovo ocenjuje sve spomenike. Ocena se ne upisuje ručno.

Aplikacija služi planiranju avantura i istraživanju kraja kroz spomenike. Šumska staza, uspon, ambijent i pronalaženje mesta mogu biti deo vrednosti obilaska. Putnik pre polaska treba da zna šta će videti, odakle se kreće i kakav ga napor očekuje, da bi izabrao avanturu koja mu odgovara.

**Koliko vredi da putnik ode baš tamo, s obzirom na ono što može da vidi i trud potreban da stigne i pronađe spomenik?** Na to odgovara jedna ocena, izračunata iz podataka.

## Algoritam

Svaki spomenik dobija jednu ocenu od 0 do 12, izračunatu samo iz polja u bazi. Ista ocena određuje redosled na mapi, zum od kog se spomenik pojavljuje, dopunu kadra i redosled prihvatljivih stanica za ture.

**Ocena = vrednost mesta (0–7) + lakoća posete (0–5).** Vrednost mesta čine vrsta i značaj. Značaj može doprineti više od same vrste.

| Vrsta | Bodovi |
| --- | ---: |
| Spomen-park, spomenik, muzej | 3 |
| Statua, spomen-groblje | 2 |
| Bista, spomen-kuća, spomen-obeležje, reljef, spomen-česma | 1 |
| Groblje, spomen-ploča | 0 |

| Značaj, zajedno najviše 4 | Bodovi |
| --- | ---: |
| Istaknut ili ima stranu na sajtu Spomenik Database | 4 |
| Ima članak na Vikipediji | 2 |
| Delo poznatog autora sa [spiska](../alati/bodovanje.py) | 2 |

| Lakoća posete | Bodovi |
| --- | ---: |
| Koordinate bez oznake `priblizno` | 2 |
| Približna ili nepoznata tačka sa opisom položaja (`polozaj`) | 1 |
| Stanje bez sumnje u opstanak, uključujući oštećenje i ruševine | 1 |
| Ima fotografiju | 1 |
| Ima opis, godinu ili autora | 1 |

Spomenik sa stanjem `nepoznato` dobija 0 za stanje. **Ukupna ocena je 0** kad je spomenik uklonjen ili zatvoren bez oznake `vrediSpolja`. Zatvoreno mesto sa tom oznakom zadržava ocenu i može da uđe u automatsku turu.

**Redosled.** Prvo istaknuti sa ocenom većom od 0, zatim ostali po oceni. Pri istom zbiru prvo odlučuju bodovi za položaj, zatim vrednost mesta, broj znakova značaja (članak na Vikipediji, strana na Spomenik Database, poznat autor), prisustvo opisa i ID. Spomenici kojima se zna samo naselje dolaze posle svih. Ikonice približnih iscrtavaju se ispod tačnih.

| Ocena | Prikazuje se od zuma |
| --- | ---: |
| Istaknuti | početnog |
| 9–12 | 8 |
| 7–8 | 9 |
| 6 | 11 |
| 5 | 12 |
| 0–4 | 14 |

Spomen-ploče sa ocenom do 5 vide se tek od zuma 14, da ne prekriju gradove. Ostalim neistaknutim spomenicima ista ocena daje isti prag zuma, i za tačne i za približne lokacije. Kad je uključen filter pa u kadru ostane mesta, dopuna dodaje i niže ocenjene pre njihovog zuma, istim redosledom.

Kad nema mesta za sve ikonice, manje važan spomenik čeka veći zum. Od zuma 10 spomenik sa ocenom 9 i više ne čeka, nego se njegova ikonica pomera u stranu, do 48 piksela na računaru i 80 na telefonu; ako ni tu nema mesta, i on čeka. Stanica ture i označen spomenik ostaju na svom mestu. Spomenik iz celine se ne pomera, jer ga već predstavlja njena ikonica.

Spomenik sa poljem `celina` izdaleka predstavlja ikonica celine, sa brojem spomenika koje zamenjuje. Celina na mapi preuzima zum i redosled svog najvažnijeg spomenika, pa se vidi odakle bi se video i on; ocena u podacima ostaje njena.

Spomenik može da dobije svoju ikonicu čim je na ekranu bar 40 piksela od celine, ako to dozvoljavaju njegova ocena i mesto na mapi, a najkasnije na zumu 15. Mali park se tako otvara na zumu 15, a veliki, poput Šumarica, od zuma 13. Izabran ili označen spomenik, stanica ture i rezultat pretrage vide se uvek, a spomenici celine koju filter isključi prikazuju se kao i ostali. Kad se izabere spomenik celine koji dotle nije imao ikonicu, ona se pojavi pored celine, a zatečene ikonice ostaju na mestu.

Na primer, očuvana bista na tačnom mestu sa slikom i godinom dobija 1 + 5 = 6 i vidi se od zuma 11. Oštećen spomenik sa stranom na Spomenik Database, na tačnom mestu, sa slikom i opisom, dobija 7 + 5 = 12 i vidi se od zuma 8.

Doživljaj obilaska i prilaz nisu u podacima, pa ih algoritam ne procenjuje. Od ručno unetih podataka na ocenu utiču oznaka `istaknut`, oznaka `vrediSpolja` za zatvorena mesta i spisak poznatih autora.
