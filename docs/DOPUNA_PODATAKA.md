# Dopuna podataka

Šta je otvoreno pri dopuni autora, godina, opisa i posveta, i šta ne tražiti ponovo. Postupci su u [skilu](../.claude/skills/spomenici-zetva/references/autori-i-posvete.md), dokazi u [`data/provere/`](../data/provere/README.md), a tok ranijih prolaza u gitu. Ključ naveden bez fajla je odluka u [`odluke.json`](../data/provere/odluke.json).

## Obrađeno — ne ponavljati bez novog izvora

| Skup | Evidencija |
|---|---|
| Gradovi sa okolinom: Beograd, Pančevo, Zagreb, Novi Sad, Sarajevo, Ljubljana, Skoplje, Podgorica, Banja Luka, Split, Niš, Mostar, Kragujevac, Priština, Rijeka, Drvar, Cetinje, Prilep, Osijek, Tuzla, Zenica, Kruševac, Čačak, Subotica, Leskovac, Bitola, Brčko, Prijedor, Bijeljina, Bihać, Šibenik, Jagodina, Kraljevo, Požarevac, Bjelovar | Ključevi `dopuna-<grad>-i-okolina-<datum>`. Wiki, OSM, spomenicinob.info i Commons su za njih iscrpljeni. Najviše praznina: slike seoskih obeležja oko Bjelovara, Kraljeva i Jagodine i mesto bista u Šibeniku i Požarevcu. |
| Istaknuti lokaliteti | Pregledani svi; ključevi `istaknuti-*-2026-10-22`. |
| spomenicinob.info, svih 140 opština BiH | Ključevi `spomenicinob-redom-*`, `spomenicinob-brzi-prolaz-*` i `spomenicinob-detaljno-*`; [otvorene veze](#nerazrešene-veze-u-bih). |
| Autori, godine i stanja iz Partisan Memorials Wiki | `autori-godine-xiwl-cela-baza-2026-11-11`, `dopuna-autori-godine-xiwl-2026-11-11`, `stanje-xiwl-2026-11-11`. Odložene faze, inicijali i nesigurni navodi su u istim odlukama; stručni izvor ima prednost nad Wikijem. |
| Opisi iz postojećih posveta i članaka | `dopuna-opisi-postojeca-posveta-2026-11-11`, `opisi-iz-vikipedije-2026-10-21`, `*-sa-clankom-opisi-*-2026-10-21`. |
| Spomen-parkovi i muzeji | `spomen-parkovi-*-2026-10-21` i `muzeji-*-2026-10-21`; otvoreno je u poljima `dilema` i `otvoreno`. |
| Kratki naslovi | [Sažetak i razlozi zadržavanja](../data/provere/sredjivanje.json#naslovi-sredjivanje-2026-10-20). |
| Posvete iz naziva | [Sažetak](../data/provere/sredjivanje.json#posvete-iz-naziva-2026-10-19). |

Maribor, Zrenjanin, Zadar, Pula i Karlovac nisu rađeni: nedostaje im malo ili nema mnogo tragova.

## Red za dopunu

Red nije nalog da se ceo spisak odmah obradi, niti potvrda da se svako polje može popuniti.

- **Ko ulazi:** istaknuti predmeti, autorski spomenici, statue, reljefi, predmeti sa člankom, memorijalni parkovi, spomen-groblja, muzeji i spomen-kuće kojima nedostaje opis, godina ili autor pojedinačnog dela, ili je autor naveden inicijalima. Biste su sledeća grupa. Obeležja, obična groblja i ploče nisu u redu.
- **Šta nije propust:** autor celog parka, `posveta` uz sadržajan opis, prazna `wiki`, `natpis` ili adresa.
- **Godine ne mešati:** osnivanje ustanove, gradnja zgrade, izrada skulpture, otkrivanje, preseljenje i obnova su različiti datumi. Isti inicijali nisu dokaz identiteta autora.
- **Važnost:** istaknuti 10; park, muzej i spomenik 8; spomen-groblje i statua 7; reljef 6; spomen-kuća 5; imenovani autor +1.
- **Trag:** 4 za postojeću posvetu ili natpis kao osnov opisa, 3 za stručni izvor, 2 za članak (najviše 1 ako se traži autor), 1 za drugi izvor, 0 bez traga; ranije obrađen ID bez nove osnove −1.
- **Zbir** = 5 × važnost + 6 × trag, −3 za uklonjen, zatvoren ili srušen predmet, −1 za približnu tačku. To je redosled rada, ne verovatnoća uspeha.

Posle rada ukloniti razrešeno polje ili red. Neuspešan pokušaj upisati ispod, sa uslovom za ponavljanje. Dokazi i stare vrednosti idu u `data/provere/`.

### Nerešeno — samo uz nov dokaz za baš taj predmet

| Predmet | Pitanje | Šta se zna |
|---|---|---|
| `ogulin` | godina | Podaci o Galgama i Drežnici nisu datum ovog spomenika. |
| `sisak-caprag` | godina 1980/1981 | Profil Sisak daje 1980, baza 1981; potrebna datacija odlivka ili otkrivanja. |
| `gospic` | godina | Model je iz 1955, izvođenje iz 1961; potvrditi obuhvat našeg sklopa. |
| `beograd-dedinje-spomenik-josipu-brozu-titu` | godina | 1948. važi za model ili srodne primerke. |
| `kursumlija-drinka-pavlovic` | puno ime V. Stojnića | Identitet koautora nije potvrđen uz ovo delo. |
| `sarajevo-marijin-dvor-spomenik-josipu-brozu-titu` | godina | Istorija statue izričito navodi nepoznatu godinu; muzejski primerak iz 1967. je drugi predmet. |
| `valjevo-spanac` | godina | U Valjevu su dva spomenika Žikici Jovanoviću; 1987. nije dokaz za figuru Vide Jocić. |
| `tito-s-cave-museum-at-drvar` | godina | [Istaknuti muzeji](../data/provere/odluke.json#istaknuti-muzeji-drugi-paket-2026-10-22), [Drvar](../data/provere/odluke.json#spomenicinob-redom-drvar-2026-10-20). |
| `jakopovac` | posveta | Nije potvrđen čitljiv natpis; ne poistovećivati sa kosturnicom 40 boraca iz Hrženjaka. |

### Aktivni red

Polja: opis 313, godina 199, autor 16, puno ime autora 4. Ukupno 466 predmeta. Kolona „Osnova“ navodi vrstu traga; nijedan izvor ne potvrđuje unapred traženo polje.

| Red | Predmet i mesto | Šta dopuniti / proveriti | Važnost / trag / zbir | Osnova | Ranija evidencija |
|---|---|---|---|---|---|
| 6 | Споменик на Стефан Наумов — Битола<br>`bitola-stefan-naumov` | godina | 8 / 4 / 64 | posveta/natpis | [makedonija](../data/provere/makedonija.json#makedonija-paket3-2026-10-19); još 1 paketa |
| 8 | Споменик на Вера Јоциќ — Македонска Каменица<br>`makedonska-kamenica-vera-jocik` | godina | 8 / 4 / 64 | posveta/natpis ([izvor](https://commons.wikimedia.org/wiki/File:Vera-Jocic-statue.JPG)) | — |
| 15 | Spomenik palim borcima NOR-a — Brusje<br>`brusje-spomenik-palim-borcima-nor-a` | opis | 9 / 3 / 62 | [stručni izvor](https://hrcak.srce.hr/126460) | — |
| 16 | Spomenik Zagrepčanima poginulim u NOB 1941-1945 — Zagreb (Dotrščina)<br>`zagreb-dotrscina-spomenik-zagrepcanima-poginulim-u-nob` | opis | 9 / 3 / 62 | [stručni izvor](https://www.academia.edu/49450889/Sje%C4%87anje_je_borba_Spomen_obilje%C5%BEja_Narodnooslobodila%C4%8Dke_borbe_i_revolucionarnog_pokreta_na_podru%C4%8Dju_grada_Zagreba) | — |
| 17 | Spomenik palim borcima — Lokva Rogoznica<br>`lokva-rogoznica-spomenik-palim-borcima` | godina | 8 / 3 / 58 | [stručni izvor](https://registar.kulturnadobra.hr/#/details/130889) | — |
| 18 | Spomenik palim borcima — Pučišća<br>`pucisca-spomenik-palim-borcima` | opis | 8 / 3 / 58 | [stručni izvor](https://registar.kulturnadobra.hr/api/kulturno-dobro/detail/Z-7209) | — |
| 20 | Spomenik deci izbeglicama — Konarevo<br>`konarevo-spomenik-deci-izbeglicama` | godina | 9 / 2 / 57 | [članak](https://www.krug.rs/tajna-piramide-u-konarevu/) | — |
| 21 | Spomenik NOB u Sremskim Karlovcima — Sremski Karlovci<br>`sremski-karlovci` | godina | 9 / 2 / 57 | [članak](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA_%D0%9D%D0%9E%D0%91-%D1%83_%D1%83_%D0%A1%D1%80%D0%B5%D0%BC%D1%81%D0%BA%D0%B8%D0%BC_%D0%9A%D0%B0%D1%80%D0%BB%D0%BE%D0%B2%D1%86%D0%B8%D0%BC%D0%B0) | — |
| 23 | Spomenik palim borcima — Jablanac<br>`jablanac-spomenik-palim-borcima` | opis, godina | 8 / 3 / 57 | [stručni izvor](https://hrcak.srce.hr/clanak/201390) | — |
| 26 | Vojni muzej — Beograd<br>`beograd-vojni-muzej` | godina | 8 / 2 / 52 | [članak](https://sr.wikipedia.org/wiki/%D0%92%D0%BE%D1%98%D0%BD%D0%B8_%D0%BC%D1%83%D0%B7%D0%B5%D1%98_%D0%91%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D0%B4) | — |
| 27 | Spomenik palim borcima — Bogomolje<br>`bogomolje` | godina | 8 / 2 / 52 | [članak](https://sh.wikipedia.org/wiki/Spomenik_palim_borcima_Bogomolje) | — |
| 29 | Spomeniško območje NOB — Cerkno<br>`cerkno-spomenisko-obmocje-nob` | godina | 8 / 2 / 52 | [stručni izvor](https://eid.gov.si/S/4806) | [odluke](../data/provere/odluke.json#spomen-parkovi-prvi-paket-po-vaznosti-2026-10-21) |
| 31 | Žena u NOB — Gospić<br>`gospic-zena-u-nob-u` | godina, autor | 8 / 2 / 52 | [članak](https://sh.wikipedia.org/wiki/%C5%BDena_u_NOB-u) | — |
| 32 | Grobnica boraca NOVJ — Ilinci<br>`ilinci` | godina, autor | 8 / 2 / 52 | [članak](https://sr.wikipedia.org/wiki/%D0%93%D1%80%D0%BE%D0%B1%D0%BD%D0%B8%D1%86%D0%B0_%D0%B1%D0%BE%D1%80%D0%B0%D1%86%D0%B0_%D0%9D%D0%9E%D0%92%D0%88) | — |
| 33 | Spominski park — Koroška Bela<br>`koroska-bela-spominski-park` | godina | 8 / 2 / 52 | [stručni izvor](https://eid.gov.si/S/5376) | [odluke](../data/provere/odluke.json#spomen-parkovi-cetvrti-paket-po-vaznosti-2026-10-21) |
| 34 | Spomenik Tonetu Tomšiču — Ljubljana<br>`ljubljana-tone-tomsic` | godina | 8 / 2 / 52 | [članak](https://sl.wikipedia.org/wiki/Spomenik_Tonetu_Tom%C5%A1i%C4%8Du%2C_Ljubljana) | — |
| 35 | Spomenik svobode — Ljubljana (Šiška)<br>`ljubljana-siska` | godina | 8 / 2 / 52 | [članak](https://sl.wikipedia.org/wiki/Spomenik_Svobode%2C_%C5%A0i%C5%A1ka) | — |
| 36 | Spomenik v NOB padlim železničarjem — Ljubljana (Zalog)<br>`ljubljana-zalog` | autor | 8 / 2 / 52 | [članak](https://sl.wikipedia.org/wiki/Spomenik_v_NOB_padlim_%C5%BEelezni%C4%8Darjem_v_Zalogu) | — |
| 37 | Spomen-kosturnica u Lovreću — Lovreć<br>`lovrec` | godina, autor | 8 / 2 / 52 | [članak](https://hr.wikipedia.org/wiki/Spomen-kosturnica_u_Lovre%C4%87u) | — |
| 38 | Spomenik NOB in predvojnim žrtvam fašizma — Marezige<br>`marezige` | godina | 8 / 2 / 52 | [članak](https://sl.wikipedia.org/wiki/Spomenik_NOB_in_predvojnim_%C5%BErtvam_fa%C5%A1izma%2C_Marezige) | — |
| 39 | Spominski park pred Narodnim domom — Mežica<br>`mezica-spominski-park-pred-narodnim-domom` | godina | 8 / 2 / 52 | [stručni izvor](https://eid.gov.si/S/7722) | [odluke](../data/provere/odluke.json#spomen-parkovi-cetvrti-paket-po-vaznosti-2026-10-21) |
| 40 | Povijesno-memorijalna cjelina bivšeg koncentracijskog logora — Molat (Uvala Jazi)<br>`molat-memorijalna-cjelina-bivseg-logora` | godina | 8 / 2 / 52 | [stručni izvor](https://registar.kulturnadobra.hr/api/kulturno-dobro/detail/Z-7029) | [odluke](../data/provere/odluke.json#spomen-parkovi-sesti-paket-obuhvat-i-vrste-2026-10-21) |
| 41 | Park heroja NOB — Niš (Centar)<br>`nis-centar` | godina | 8 / 2 / 52 | [članak](https://sr.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%BA_%D1%85%D0%B5%D1%80%D0%BE%D1%98%D0%B0_%D0%9D%D0%9E%D0%91-%D0%B0_%D1%83_%D0%9D%D0%B8%D1%88%D1%83) | — |
| 42 | Vrt spominov in tovarištva — Petanjci<br>`petanjci-siftarjev-memorialni-park` | godina | 8 / 2 / 52 | [stručni izvor](https://eid.gov.si/S/8934) | [odluke](../data/provere/odluke.json#spomen-parkovi-cetvrti-paket-po-vaznosti-2026-10-21) |
| 43 | Centralna partizanska bolnica — Petrova gora<br>`petrova-gora-partisan-hospital` | godina | 8 / 2 / 52 | [članak](https://sh.wikipedia.org/wiki/Partizanska_bolnica_na_Petrovoj_gori) | — |
| 44 | Spominski park — Poljana<br>`poljana-spominski-park` | godina | 8 / 2 / 52 | [stručni izvor](https://eid.gov.si/S/4927) | [odluke](../data/provere/odluke.json#spomen-parkovi-cetvrti-paket-po-vaznosti-2026-10-21) |
| 45 | Spomenik „Plavo krilo“ — Ruma<br>`ruma-spomen-obelezje` | godina, autor | 8 / 2 / 52 | [članak](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA_%E2%80%9E%D0%9F%D0%BB%D0%B0%D0%B2%D0%BE_%D0%BA%D1%80%D0%B8%D0%BB%D0%BE%E2%80%9D) | — |
| 46 | Музеј на НОВ — Крушево<br>`krusevo-zgrada-na-muzejot-na-nov` | godina | 8 / 2 / 52 | [članak](https://mk.wikipedia.org/wiki/%D0%97%D0%B3%D1%80%D0%B0%D0%B4%D0%B0_%D0%BD%D0%B0_%D0%9C%D1%83%D0%B7%D0%B5%D1%98%D0%BE%D1%82_%D0%BD%D0%B0_%D0%9D%D0%9E%D0%92_%28%D0%9A%D1%80%D1%83%D1%88%D0%B5%D0%B2%D0%BE%29) | — |
| 47 | Spomenik palim borcima — Bački Petrovac<br>`backi-petrovac-spomenik-ljubomira-denkovica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Ba%C4%8Dki_Petrovac_-_Spomenik_Palim_Borcima) | — |
| 48 | Spomenik Pavlova gramada — Bajinci<br>`bajinci` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/920.pdf#page=386) | — |
| 49 | Spomen-kosturnica — Banja Luka<br>`banja-luka-spomen-kosturnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Banja_Luka_%28Drakuli%C4%87%29_-_Spomen_Kosturnica) | — |
| 50 | Spomenik NOB — Bojanja vas<br>`bojanja-vas` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/7721282788) | — |
| 51 | Kosturnica borcima Moslavine u Čazmi — Čazma<br>`cazma` | opis | 9 / 1 / 51 | [izvor](https://bljesak.info/magazin/putujte-s-nama/cazma-setnja-zrakom-biolosko-kupatilo-i-partizani-usred-srednjovjekovlja/504142) | — |
| 52 | Spomenik palim borcima i žrtvama fašističkog terora — Čestereg<br>`cestereg-spomenik-palim-borcima-i-zrtvama-fasistickog-terora` | opis | 9 / 1 / 51 | [izvor](https://commons.wikimedia.org/wiki/File:World_War_II_memorial_Čestereg.jpg) | — |
| 53 | Spomenik padlim borcem NOV in žrtvam fašističnega nasilja — Dobrova<br>`drazevnik` | opis | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/2555/) | — |
| 55 | Grob s spomenikom padlim — Dolž<br>`dolz-grob-s-spomenikom-padlim` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Dol%C5%BE_-_Grob_s_Spomenikom_Padlim) | — |
| 56 | Spomenik na Drči — Drča (Vrhnika)<br>`drca-vrhnika` | opis | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/929/) | — |
| 57 | Spomenik NOB u Driniću — Drinić<br>`drinic` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/petrovac) | — |
| 58 | Spomenik palim borcima i žrtvama fašističkog terora — Drivenik<br>`drivenik-spomenik-palim-borcima-i-zrtvama-fasizma` | opis | 9 / 1 / 51 | [izvor](https://hr-cro.com/croatia/drivenik-monument-spomenik-nob/slo) | — |
| 59 | Spomenik palim borcima i žrtvama fašističkog terora — Drvenik<br>`drvenik-spomenik-palim-borcima-i-zrtvama-fasistickog` | opis | 9 / 1 / 51 | [izvor](https://x.com/fotomesi/status/2111219456194331088) | — |
| 60 | Grob s spomenikom padlim — Gabrje pod Gorjanci<br>`gabrje-pod-gorjanci-grob-s-spomenikom-padlim` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Gabrje_pod_Gorjanci_-_Grob_s_Spomenikom_Padlim) | — |
| 61 | Grob s spomenikom padlim borcem NOB — Gorenje Gradišče pri Šentjerneju<br>`gorenje-gradisce-pri-sentjerneju-grob-s-spomenikom` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Gorenje_Gradi%C5%A1%C4%8De_pri_%C5%A0entjerneju_-_Grob_s_Spomenikom_Padlim_Borcem_NOB) | — |
| 62 | Spomenik NOB — Gornja Radgona<br>`podgrad` | opis | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/3216/) | — |
| 63 | Norveška kuća — Gornji Milanovac<br>`the-norwegian-house` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/920.pdf#page=392) | — |
| 64 | Spomenik borcem in žrtvam NOB — Hrastnik<br>`podkraj` | opis | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/725/) | — |
| 65 | Spomenik palim borcima i žrtvama fašističkog terora — Jakovlje<br>`jakovlje-spomenik-palim-borcima-i-zrtvama` | opis | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/hrvaskipartizanskispomenik/10/) | — |
| 66 | Spomen-kosturnica — Kosanica<br>`kosanica-spomen-kosturnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Kosanica_%28Pljevlja%29_-_Spomen_Kosturnica) | — |
| 67 | Spomen-kosturnica poginulim borcima NOR-a — Kotor Varoš<br>`kotor-varos` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/kotorvaros) | — |
| 68 | Spomen-grobnica — Kraljevica<br>`kraljevica-spomen-grobnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Kraljevica_-_Spomen_Grobnica) | — |
| 69 | Grobišče padlih borcev, talcev in žrtev fašizma — Kranj<br>`kranj-grobisce-padlih-borcev-talcev-in-zrtev` | opis | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/316/) | — |
| 70 | Spomenik palim borcima NOB — Laktaši<br>`laktasi` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/laktasi) | — |
| 71 | Grob padlih v NOB v Štepanji vasi — Ljubljana<br>`ljubljana-grob-padlih-v-nob-v-stepanji-vasi` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Ljubljana_-_Grob_Padlih_v_NOB_v_%C5%A0tepanji_Vasi) | — |
| 72 | Spomen-kosturnica — Ludbreg<br>`ludbreg-spomen-kosturnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Ludbreg_-_Spomen_Kosturnica) | — |
| 73 | Spomenik NOB — Lukićevo<br>`lukicevo-spomenik-nob` | opis | 9 / 1 / 51 | [izvor](https://commons.wikimedia.org/wiki/File%3ASpomenik_Luki%C4%87evo_01.jpg) | — |
| 74 | Spomenik palim borcima — Nikšić Aerodrom<br>`niksic-aerodrom` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/920.pdf#page=408) | — |
| 75 | Spomen-grobnica — Niš<br>`nis-spomen-grobnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Ni%C5%A1_-_Memorial_Ossuary_to_Bulgarian_Fighters) | — |
| 76 | Spomenik palim borcima — Okučani<br>`okucani` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/736.php?broj=52) | — |
| 77 | Spomenik palim borcima i žrtvama fašističkog terora — Petrovo<br>`petrovo-spomenik-palim-borcima-i-zrtvama` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/petrovo) | — |
| 78 | Spomenik palim borcima NOVJ i žrtvama fašizma — Pijavičino<br>`pijavicino` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/736.php?broj=75) | — |
| 79 | Grob s spomenikom NOB — Pišece<br>`pisece-grob-s-spomenikom-nob` | opis, godina | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Pi%C5%A1ece_-_Grob_s_Spomenikom_NOB) | — |
| 80 | Kostnica borcev NOB — Pivka<br>`pivka-kostnica-borcev-nob` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/9281590264) | — |
| 81 | Spomen-kosturnica Senjaku — Pljevlja<br>`pljevlja-spomen-kosturnica-senjaku` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Pljevlja_-_Spomen_Kosturnica_Senjaku) | — |
| 82 | Grobnica NOB — Porezen<br>`porezen-grobnica-nob` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/2973732723) | — |
| 83 | Spomen-kosturnica — Preševo<br>`presevo-spomen-kosturnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Pre%C5%A1evo_-_Spomen_Kosturnica) | — |
| 84 | Spomen-kosturnica — Račišće<br>`racisce-spomen-kosturnica` | opis, godina | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Ra%C4%8Di%C5%A1%C4%87e_%28Kor%C4%8Dula%29_-_Spomen_Kosturnica) | — |
| 85 | Spomenik dvanajstim talcem — Radlek<br>`radlek-spomenik-dvanajstim-talcem` | opis | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/4627/) | — |
| 86 | Palim borcima NOR-a — Rijeka (Trsat)<br>`rijeka-trsat-palim-borcima-nor-a` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/10330777795) | — |
| 87 | Kosturnica oslobodilaca Kruševa i Mostara — Selište<br>`seliste` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/mostar) | — |
| 88 | Monumento ai caduti nella lotta contro il nazifascismo — Sgonico (Gabrovizza)<br>`sgonico-gabrovizza-monumento-ai-caduti-nella-lotta-contro-il-nazifascismo` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/way/1219084010) | — |
| 89 | Spomen-kosturnica — Smoljana<br>`smoljana` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/bosanskipetrovac) | — |
| 90 | Spomenik osvoboditvi Primorske — Solkan<br>`solkan-spomenik-osvoboditvi-primorske` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/8954742972) | — |
| 91 | Spomen-kosturnica — Sošice<br>`sosice-spomen-kosturnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/So%C5%A1ice_-_Spomen_Kosturnica) | — |
| 92 | Spomenik palim borcima NOB — Srebrenik<br>`srebrenik` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/srebrenik) | — |
| 93 | Spomenik palim borcima — Stanari<br>`stanari` | opis | 9 / 1 / 51 | [izvor](https://www.spomenicinob.info/stanari) | — |
| 94 | Spomenik NOB — Šentanel<br>`sentanel-spomenik-nob` | opis, godina | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/1596/) | — |
| 95 | Grob s spomenikom padlim borcem in žrtvam NOB — Škocjan<br>`skocjan-grob-s-spomenikom-padlim-borcem-in-zrtvam` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/%C5%A0kocjan_-_Grob_s_Spomenikom_Padlim_Borcem_in_%C5%BDrtvam_NOB) | — |
| 96 | Spomenik žrtvama fašizma — Tenja<br>`tenja` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/736.php?broj=166) | — |
| 97 | Monumento ai Caduti nella Lotta di liberazione di Prosecco — Trieste (Prosecco)<br>`trieste-prosecco-monumento-ai-caduti-nella-lotta-di-liberazione` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/way/745995782) | — |
| 98 | 29.8.1944 Padli, ne umrli – Caduti, non morti — Trieste (Sottomonte)<br>`trieste-sottomonte-padli-ne-umrli` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/12143149705) | — |
| 99 | Spomenik palim borcima i žrtvama fašističkog terora — Trstenik Pušćanski<br>`trstenik-puscanski-spomenik-palim-borcima` | opis | 9 / 1 / 51 | `izvori/knjige/zapresic-naslijede-revolucije/` | — |
| 100 | Spomenik „Suza“ — Tuzla<br>`tuzla-spomenik-suza` | godina | 9 / 1 / 51 | [članak](https://tztz.ba/ba/u-tuzli-obiljezen-medunarodni-dan-sjecanja-na-zrtve-holokausta-imamovic-negatori-genocida-su-prijetnja-civilizaciji-rajner-holokaust-ne-pocinje-ubijanjem-nego-govorom-m/) | [odluke](../data/provere/odluke.json#tuzla-gradacac-deset-dopuna-2026-10-21) |
| 101 | Spomen-kosturnica — Ušće<br>`usce-spomen-kosturnica` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/U%C5%A1%C4%87e_%28Kraljevo%29_-_Spomen_Kosturnica) | — |
| 102 | Spomenik „Lomača“ — Užice<br>`uzice-spomenik-lomaca` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/1822422330) | — |
| 103 | Park Vide Jocić — Valjevo<br>`valjevo-park-vide-jocic` | godina | 9 / 1 / 51 | [članak](https://sr.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%BA_%D0%92%D0%B8%D0%B4%D0%B5_%D0%88%D0%BE%D1%86%D0%B8%D1%9B) | [odluke](../data/provere/odluke.json#spomen-parkovi-treci-paket-po-vaznosti-2026-10-21) |
| 104 | Spomenik palim borcima — Veliko Brdo<br>`veliki-brdo-spomenik-palim-borcima` | opis | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Veliki_Brdo_%28Makarska%29_-_Spomenik_Palim_Borcima) | — |
| 105 | Spomenik revolucije — Virpazar<br>`virpazar` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/920.pdf#page=440) | — |
| 106 | Spomenik palim borcima — Vitomirica<br>`vitomirica` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/920.pdf#page=413) | — |
| 107 | Spomenik borcima iz Drugog svjetskog rata — Vodice<br>`vodice` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/905.pdf#page=382) | — |
| 108 | Spomenik palim borcima NOR-a, Crvenoj armiji i žrtvama fašističkog terora — Vukovar (Šapudl)<br>`vukovar-sapudl-spomen-kosturnica-zrtava-fasizma` | opis | 9 / 1 / 51 | [izvor](https://www.openstreetmap.org/node/8047730375) | — |
| 109 | Spomen-kosturnica palim borcima NOR-a — Zaječar<br>`zajecar-spomen-kosturnica-palim-borcima-nor-a` | opis, godina | 9 / 1 / 51 | [izvor](https://www.xiwl.com/w/index.php/Zaje%C4%8Dar_-_Spomen-Kosturnica_Palim_Borcima_NOR-a) | — |
| 110 | Spomenik padlim za svobodo — Zreče<br>`zrece-padlim-za-svobodo` | opis, godina | 9 / 1 / 51 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/6034/) | — |
| 111 | Spomenik palim borcima i žrtvama fašizma — Žrnovnica<br>`zrnovnica` | opis | 9 / 1 / 51 | [izvor](https://www.antifasisticki-vjesnik.org/hr/spomenici/3/Spomenik_NOB_a_u_zrnovnici_isa/480/) | — |
| 112 | Споменик на партизанската болница — Слатино<br>`slatino` | opis | 9 / 1 / 51 | [izvor](https://znaci.org/00003/920.pdf#page=408) | — |
| 113 | Спомен-чешма на Првата македонско-косовска бригада — Сливово<br>`slivovo-spomen-cesma-na-prvata-brigada` | godina | 9 / 1 / 51 | [izvor](https://www.spomenikdatabase.org/botun) | — |
| 114 | Spomenik Takovcima stradalim u Mauthauzenu — Gornji Milanovac<br>`gornji-milanovac-spomenik-takovcima-stradalim-u-mauthausenu` | godina, autor | 8 / 2 / 51 | [članak](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA_%D0%A2%D0%B0%D0%BA%D0%BE%D0%B2%D1%86%D0%B8%D0%BC%D0%B0_%D1%81%D1%82%D1%80%D0%B0%D0%B4%D0%B0%D0%BB%D0%B8%D0%BC_%D1%83_%D0%9C%D0%B0%D1%83%D1%82%D1%85%D0%B0%D1%83%D0%B7%D0%B5%D0%BD%D1%83) | — |
| 115 | Spomen-kosturnica — Ilok<br>`ilok-spomen-kosturnica` | opis, godina | 9 / 1 / 50 | [izvor](https://www.xiwl.com/w/index.php/Ilok_-_Spomen_Kosturnica) | — |
| 116 | Spomenik palim borcima — Klana<br>`klana-spomenik-palim-borcima` | opis | 9 / 1 / 50 | [izvor](https://repository.ffri.uniri.hr/theses/ffri%3A53/show-file/0) | — |
| 117 | Spomenik palim borcima NOR-a i žrtvama fašističkog terora — Koprivna<br>`koprivna-spomenik-palim-borcima` | opis | 9 / 1 / 50 | `izvori/knjige/osijek-balic/` | — |
| 118 | Spomenik logoru II — Krapje<br>`krapje-spomenik-logoru-ii` | opis, godina | 9 / 1 / 50 | [izvor](https://znaci.org/00003/920.pdf#page=147) | — |
| 119 | Istorijski muzej Crne Gore — Cetinje<br>`nat-l-museum-of-montenegro` | godina | 8 / 2 / 49 | [članak](https://narodnimuzej.me/visit/) | — |
| 120 | Muzejska zbirka Partizansko Pohorje — Pohorje (Osankarica)<br>`pohorje-battalion-museum` | godina | 8 / 2 / 49 | [članak](https://www.pohorje-slovenija.si/pohodnistvo/dom-na-osankarici-z-muzejem-partizansko-pohorje-1192-m-nmv?l=hr) | — |
| 121 | Rodna kuća narodnog heroja Vere Miščević — Belegiš<br>`rodna-kuca-narodnog-heroja-vera-miscevic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211689)) | — |
| 122 | Kuća narodnog heroja Stanka Paunovića — Brestovac<br>`kuca-narodnog-heroja-stanko-paunovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211973)) | — |
| 123 | Kuća narodnog heroja Milice Pavlović — Čačak<br>`kuca-narodnog-heroja-milica-pavlovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q85995596)) | — |
| 124 | Kuća narodnog heroja Ratka Mitrovića — Čačak<br>`kuca-narodnog-heroja-ratko-mitrovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q72409505)) | — |
| 125 | Kuća narodnog heroja Jezdimira Lovića — Donje Lopiže<br>`kuca-narodnog-heroja-jezdimir-lovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211985)) | — |
| 126 | Kuća narodnog heroja Momira Pucarevića — Drmanovići<br>`kuca-narodnog-heroja-momir-pucarevic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108212067)) | — |
| 127 | Kuća narodnog heroja Vladimira Radovanovića — Godovik<br>`kuca-narodnog-heroja-vladimir-radovanovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q97176011)) | — |
| 128 | Kuća narodnog heroja Dragana Jevtića — Gornji Milanovac<br>`kuca-narodnog-heroja-dragan-jevtic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q69565769)) | — |
| 129 | Kuća narodnog heroja Anke Matić-Grozde — Irig<br>`kuca-narodnog-heroja-anka-matic-grozda` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211696)) | — |
| 130 | Kuća narodnog heroja Bogoljuba Čukića — Istočni Mojstir<br>`kuca-narodnog-heroja-bogoljub-cukic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q97275481)) | — |
| 131 | Rodna kuća narodnog heroja Save Munćana — Kruščica<br>`rodna-kuca-narodnog-heroja-sava-muncan` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q97467229)) | — |
| 132 | Rodna kuća narodnog heroja Slobodana Jovića — Kučevo<br>`rodna-kuca-narodnog-heroja-slobodan-jovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q20434906)) | — |
| 133 | Rodna kuća narodnog heroja Jovana Veselinova Žarka — Kumane<br>`rodna-kuca-narodnog-heroja-jovan-veselinov-zarko` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q85998427)) | — |
| 134 | Rodna kuća narodnog heroja Boška Vrebalova — Melenci<br>`rodna-kuca-narodnog-heroja-bosko-vrebalov` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q28497945)) | — |
| 136 | Kuća Save Kovačevića — Nudo<br>`nudo-kuca-save-kovacevica` | godina | 5 / 4 / 49 | posveta/natpis | — |
| 138 | Kuća narodnog heroja Milorada Bondžulića — Otanj<br>`kuca-narodnog-heroja-milorad-bondzulic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211821)) | — |
| 139 | Rodna kuća narodnog heroja Pap Pavla — Perlez<br>`rodna-kuca-narodnog-heroja-pavle-pap` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q28873131)) | — |
| 141 | Kuća narodnog heroja Stevana Čolovića — Radobuđa<br>`kuca-narodnog-heroja-stevan-colovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211815)) | — |
| 142 | Kuća narodnog heroja Darinke Radović — Rajkovac<br>`kuca-narodnog-heroja-darinka-radovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q48774242)) | — |
| 143 | Rodna kuća narodnog heroja Dobrosava Radosavljevića-Naroda — Salaš Noćajski<br>`rodna-kuca-narodnog-heroja-dobrosav-radosavljevic-narod` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211684)) | — |
| 144 | Kuća narodnog heroja Alekse Markišića — Sokobanja<br>`kuca-narodnog-heroja-aleksa-markisic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108212198)) | — |
| 145 | Rodna kuća narodnog heroja Stevana Petrovića-Brila — Stejanovci<br>`rodna-kuca-narodnog-heroja-stevan-petrovic-brile` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211688)) | — |
| 146 | Kuća narodnog heroja dr Milenka Hadžića — Svrljig<br>`kuca-narodnog-heroja-milenko-hadzic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q98094611)) | — |
| 147 | Kuća narodnog heroja Save Jovanovića Sirogojna — Trnava<br>`kuca-narodnog-heroja-sava-jovanovic-sirogojno` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q97179156)) | — |
| 149 | Rodna kuća narodnog heroja Stojana Ljubića — Vujanovo<br>`rodna-kuca-narodnog-heroja-stojan-ljubic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108212092)) | — |
| 150 | Kuća narodnog heroja Servo Mihalja — Zrenjanin<br>`kuca-narodnog-heroja-servo-mihalj` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q85995600)) | — |
| 151 | Rodna kuća narodnog heroja Stevice Jovanovića — Zrenjanin<br>`rodna-kuca-narodnog-heroja-stevica-jovanovic` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q28873130)) | — |
| 152 | Rodna kuća narodnog heroja Stevana Divninog Babe — Žabalj<br>`rodna-kuca-narodnog-heroja-stevan-divnin-baba` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211717)) | — |
| 153 | Спомен-куќа на Мите Богоевски — Болно<br>`bolno-spomen-kukja-na-mite-bogoevski` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://commons.wikimedia.org/wiki/File%3A%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD_%D0%BA%D1%83%D1%9C%D0%B0_%D0%BD%D0%B0_%D0%9C%D0%B8%D1%82%D0%B5_%D0%91%D0%BE%D0%B3%D0%BE%D0%B5%D0%B2%D1%81%D0%BA%D0%B8_%2801%29.jpg)) | — |
| 154 | Спомен куќа на Битолско-преспанскиот партизански одред „Даме Груев“ — Златари<br>`zlatari-spomen-kuca-odreda-dame-gruev` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://commons.wikimedia.org/wiki/File%3A%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD_%D0%BA%D1%83%D1%9C%D0%B0_%D0%BD%D0%B0_%D0%91%D0%B8%D1%82%D0%BE%D0%BB%D1%81%D0%BA%D0%BE-%D0%BF%D1%80%D0%B5%D1%81%D0%BF%D0%B0%D0%BD%D1%81%D0%BA%D0%B8%D0%BE%D1%82_%D0%BF%D0%B0%D1%80%D1%82%D0%B8%D0%B7%D0%B0%D0%BD%D1%81%D0%BA%D0%B8_%D0%BE%D0%B4%D1%80%D0%B5%D0%B4_%E2%80%9E%D0%94%D0%B0%D0%BC%D0%B5_%D0%93%D1%80%D1%83%D0%B5%D0%B2%E2%80%9C_%2801%29.jpg)) | [sredjivanje](../data/provere/sredjivanje.json#naslovi-sredjivanje-2026-10-20) |
| 155 | Спомен-куќа на Страшо Пинџур — Кавадарци (Ваташа)<br>`kavadarci-vatasa-spomen-kukja-na-straso-pindzur` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](https://commons.wikimedia.org/wiki/File%3A%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD-%D0%BA%D1%83%D1%9C%D0%B0_%D0%BD%D0%B0_%D0%A1%D1%82%D1%80%D0%B0%D1%88%D0%BE_%D0%9F%D0%B8%D0%BD%D1%9F%D1%83%D1%80_%D0%B2%D0%BE_%D0%92%D0%B0%D1%82%D0%B0%D1%88%D0%B0_3.jpg)) | — |
| 156 | Спомен-куќа на Ѓоце Стојчевски — Тетово<br>`tetovo-spomen-kukja-na-gjoce-stojcevski` | godina | 5 / 4 / 49 | posveta/natpis ([izvor](http://uzkn.gov.mk/mk/wp-content/uploads/2024/11/REGISTRIRANO-NEDVIZNO-KULTURNO-NASLEDSTVO-2024-za-web-%D1%84%D0%B8%D0%BD%D0%B0%D0%BB.pdf)) | — |
| 157 | Spomen-grobnica Strijeljanje talaca — Ogulin<br>`ogulin-spomen-grobnica-strijeljanje-talaca` | opis | 9 / 1 / 48 | [izvor](https://www.xiwl.com/w/index.php/Ogulin_-_Spomen-Grobnica_Strijeljanje_Talaca) | — |
| 158 | Spomenik palim borcima — Posedarje<br>`posedarje` | opis | 9 / 1 / 48 | [izvor](https://znaci.org/00003/736.php?broj=311) | — |
| 159 | Rodna kuća narodnog heroja Dimitrija Lazarova „Raše“ — Čerević<br>`rodna-kuca-narodnog-heroja-dimitrije-lazarov-rasa` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://www.wikidata.org/wiki/Q108211706)) | — |
| 160 | Rodna kuća narodnog heroja Radivoja Ćirpanova — Čurug<br>`rodna-kuca-narodnog-heroja-radivoj-cirpanov` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/glavna_slika/%C4%8Curug%2C%20Rodna%20ku%C4%87a%20NH%20Radivoja%20%C4%86irpanova%2C%2019.12.2017%2C%20snimio%20P.%20Marjanovi%C4%871.jpg)) | — |
| 161 | Kuća narodnog heroja Branka Krsmanovića — Donja Mutnica<br>`donja-mutnica-spomen-kuca-u-kojoj-je-1915` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=116)) | — |
| 162 | Rodna kuća narodnog heroja Žarka Zrenjanina — Izbište<br>`rodna-kuca-narodnog-heroja-zarko-zrenjanin` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/glavna_slika/Rodna%20kuca%20Zarka%20Zrenjanina%20%2C%20Izbiste.jpg)) | — |
| 163 | Kuća narodnog heroja Tihomira Matijevića — Lunjevica<br>`kuca-narodnog-heroja-tihomir-matijevic` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/odluka_o_utvrdjivanju/Re%C5%A1enje%20o%20za%C5%A1titi%20Ku%C4%87e%20Narodnog%20heroja%20Tihomira%20Matijevi%C4%87a%2C%20ZZNPSK%20Beograd%20br.%20433_50%20od%2013.4.1950.pdf)) | — |
| 164 | Rodna kuća narodnog heroja Vlade Aksentijevića — Obrenovac<br>`rodna-kuca-narodnog-heroja-vlada-aksentijevic` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/glavna_slika/%D0%9Au%C4%87a%20u%20kojoj%20se%20rodio%20NH%20Vlada%20Aksentijevi%C4%87%2C%20Obrenovac%2C%20uli%C4%8Dni%20izgled.JPG)) | — |
| 165 | Kuća narodnog heroja Petra Lekovića — Rečice<br>`kuca-narodnog-heroja-petar-lekovic` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/glavna_slika/%D0%9Au%C4%87a%20NH%20Petra%20Lekovi%C4%87a%2C%20Re%C4%8Dice%2C%20zapadni%20izgled%2C%20snimio%20P.Marjanovi%C4%87%2008.07.2021.JPG)) | — |
| 166 | Rodna kuća narodnog heroja Janka Čmelika — Stara Pazova<br>`rodna-kuca-narodnog-heroja-janko-cmelik` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/glavna_slika/Rodna%20ku%C4%87a%20narodnog%20heroja%20J.%20%C4%8Cmelika%2C%20Stara%20Pazova%2C%20snimio%20P.%20Marjanovi%C4%87%2030.06.2020%20%281%29.JPG)) | — |
| 167 | Kuća narodnog heroja Sime Pogačarevića — Vranje<br>`kuca-narodnog-heroja-sima-pogacarevic` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/glavna_slika/%D0%9Au%C4%87a%20narodnog%20heroja%20Sime%20Poga%C4%8Darevi%C4%87a%2C%20Vranje%2C%20izgled%2C%20snimio%20P.Marjanovi%C4%87%2004.10.2019.JPG)) | — |
| 168 | Rodna kuća narodnog heroja Đorđa Zličića — Đurđevo<br>`rodna-kuca-narodnog-heroja-djordje-zlicic` | godina | 5 / 4 / 48 | posveta/natpis ([izvor](https://nasledje.gov.rs/media/glavna_slika/Rodna%20kuca%20Zlicic%2C%20Djurdjevo%20-%20izgled.JPG)) | — |
| 169 | Spomen-kosturnica — Krapje<br>`krapje-spomen-kosturnica` | opis | 9 / 1 / 47 | [izvor](https://www.xiwl.com/w/index.php/Krapje_-_Spomen_Kosturnica) | — |
| 170 | Grobišče talcev — Begunje na Gorenjskem<br>`begunje-grobisce-talcev` | godina | 7 / 2 / 47 | [članak](https://sl.wikipedia.org/wiki/Grobi%C5%A1%C4%8De_talcev%2C_Begunje_na_Gorenjskem) | — |
| 171 | Aleja narodnih heroja — Beograd (Novo groblje)<br>`beograd-aleja-narodnih-heroja` | godina | 7 / 2 / 47 | [članak](https://sr.wikipedia.org/wiki/%D0%90%D0%BB%D0%B5%D1%98%D0%B0_%D0%BD%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%B8%D1%85_%D1%85%D0%B5%D1%80%D0%BE%D1%98%D0%B0_%D0%BD%D0%B0_%D0%9D%D0%BE%D0%B2%D0%BE%D0%BC_%D0%B3%D1%80%D0%BE%D0%B1%D1%99%D1%83_%D1%83_%D0%91%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D0%B4%D1%83) | — |
| 172 | Relief Poziv v boj — Kranj<br>`kranj-relief-poziv-v-boj` | opis, godina | 7 / 2 / 47 | [stručni izvor](https://eid.gov.si/S/25747) | [odluke](../data/provere/odluke.json#vrsta-reljef-iz-naziva-2026-10-20) |
| 173 | Партизански гробови — Крушево<br>`krusevo-partizanski-grobovi` | godina | 7 / 2 / 47 | [članak](https://sr.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D1%82%D0%B8%D0%B7%D0%B0%D0%BD%D1%81%D0%BA%D0%BE_%D0%B3%D1%80%D0%BE%D0%B1%D1%99%D0%B5_%D1%83_%D0%9A%D1%80%D1%83%D1%88%D0%B5%D0%B2%D1%83) | — |
| 174 | Spomenik palim borcima — Ada<br>`ada-spomenik-palim-borcima` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Ada_%28%C5%A0odolovci%29_-_Spomenik_Palim_Borcima) | — |
| 175 | Spomenik učenicima Šeste beogradske gimnazije — Beograd<br>`beograd-sesta-gimnazija` | autor | 8 / 1 / 46 | [članak](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA_%D1%83%D1%87%D0%B5%D0%BD%D0%B8%D1%86%D0%B8%D0%BC%D0%B0_%D0%A8%D0%B5%D1%81%D1%82%D0%B5_%D0%B1%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D0%B4%D1%81%D0%BA%D0%B5_%D0%B3%D0%B8%D0%BC%D0%BD%D0%B0%D0%B7%D0%B8%D1%98%D0%B5) | — |
| 176 | Spomen-groblje streljanih 1944 — Beograd<br>`beograd-spomen-groblje-streljanih-1944` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Beograd_-_Centralno_Groblje) | — |
| 177 | Kurir — Beograd (Dedinje)<br>`beograd-dedinje-kurir` | opis | 8 / 1 / 46 | [izvor](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%A1%D1%80%D0%B1%D0%B8%D1%98%D0%B8) | — |
| 178 | Ranjeni kurir — Beograd (Dedinje)<br>`beograd-dedinje-ranjeni-kurir` | opis | 8 / 1 / 46 | [izvor](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D0%B0%D0%BA_%D1%81%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA%D0%B0_%D0%9D%D0%9E%D0%91_%D1%83_%D0%A1%D1%80%D0%B1%D0%B8%D1%98%D0%B8) | — |
| 179 | Partizansko spomen-groblje — Bosanski Petrovac<br>`bosanski-petrovac-partisan-cemetery` | opis | 8 / 1 / 46 | [izvor](https://www.spomenicinob.info/bosanskipetrovac) | — |
| 180 | Partizansko spomen-groblje Breza — Breza<br>`breza` | opis | 8 / 1 / 46 | [izvor](https://znaci.org/00003/920.pdf#page=164) | — |
| 182 | Spomenik palim borcima Drugog svjetskog rata — Crikvenica<br>`crikvenica` | opis | 8 / 1 / 46 | [izvor](https://znaci.org/00003/736.php?broj=200) | — |
| 183 | Spomenik palim borcima — Čitluk<br>`citluk-spomenik-palim-borcima` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/%C4%8Citluk_%28Kru%C5%A1evac%29_-_Spomenik_Palim_Borcima) | — |
| 184 | Spomenik palim borcima Sv. Jelene — Dramalj<br>`dramalj` | godina | 8 / 1 / 46 | [izvor](http://spomeniki.blogspot.rs/2013/12/dramalj-spomenik-nob.html) | — |
| 185 | Spomenik NOB — Gaboš<br>`gabos-spomenik-nob` | opis, godina | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Gabo%C5%A1_-_Spomenik_NOB) | — |
| 187 | Spomenik palim borcima — Golubac<br>`golubac` | autor | 8 / 1 / 46 | [članak](https://recnaroda.co.rs/golubac-spomenik-palim-borcima-na-novoj-lokaciji/) | — |
| 188 | Spomenik — Gornja Podgora<br>`gornja-podgora-spomenik` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Podgora_-_Monument_to_Fallen_Partisan_Fighters) | — |
| 189 | Spomenik Bombaš — Gornji Matejevac<br>`gornji-matejevac-spomenik-bombas` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Gornji_Matejevac_-_Spomenik_Bomba%C5%A1) | — |
| 190 | Spomen-kosturnica — Han Pijesak<br>`han-pijesak` | opis | 8 / 1 / 46 | [izvor](https://www.spomenicinob.info/hanpijesak) | — |
| 191 | Spomenik poginulim borcima — Horvati<br>`horvati-spomenik-poginulim-borcima` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Horvati_-_Spomenik_Poginulim_Borcima) | — |
| 192 | Spomenik NOB — Ilandža<br>`ilandza-spomenik-nob` | opis, godina | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Iland%C5%BEa_-_Spomenik_Palim_NOB-a) | — |
| 193 | Spomenik žrtvama rata — Jamena<br>`jamena-spomenik-zrtvama-rata` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Jamena_-_Spomenik_%C5%BDrtvama_Rata) | — |
| 194 | Spomen-područje Jasenovac — Jasenovac<br>`jasenovac-spomen-podrucje-jasenovac` | godina | 8 / 1 / 46 | [članak](https://www.jusp-jasenovac.hr/Default.aspx?sid=5028) | [odluke](../data/provere/odluke.json#spomen-parkovi-drugi-paket-po-vaznosti-2026-10-21) |
| 195 | Spomenik palim borcima — Jelašnica<br>`jelasnica-spomenik-palim-borcima-2` | opis, godina | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Jela%C5%A1nica_%28Ni%C5%A1ka_Banja%29_-_Spomenik_Palim_1941-1945) | — |
| 196 | Spomen-grobnica — Klanjec<br>`klanjec-spomen-grobnica` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Klanjec_-_Spomen_Grobnica) | — |
| 197 | Partizanska bolnišnica Zgornji Hrastnik — Komarna Vas<br>`komarna-vas` | godina | 8 / 1 / 46 | [članak](https://sl.wikipedia.org/wiki/Partizanska_bolni%C5%A1nica_Zgornji_Hrastnik) | [odluke](../data/provere/odluke.json#spomen-parkovi-sesti-paket-obuhvat-i-vrste-2026-10-21) |
| 198 | Grobišče borcev talcev in žrtev NOB — Kostanjevica na Krki<br>`kostanjevica-na-krki-grobisce-borcev-talcev-in-zrt` | opis, godina | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Kostanjevica_na_Krki_-_Grobi%C5%A1%C4%8De_Borcev_Talcev_in_%C5%BDrtev_NOB) | — |
| 199 | Spomenik palim borcima — Lalić<br>`lalic-spomenik-palim-borcima` | opis | 8 / 1 / 46 | [izvor](https://commons.wikimedia.org/wiki/File%3ASpomenik_palim_borcima_u_Lali%C4%87u.JPG) | — |
| 200 | Spomenik žrtvama fašističkog terora — Leprovica<br>`leprovica-spomenik-zrtvama-fasistickog-terora` | opis, godina | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Leprovica_-_Spomenik_%C5%BDrtvama_Fa%C5%A1isti%C4%8Dkog_Terora) | — |
| 201 | Spomenik kulturnim delavcem, padlim v NOB — Ljubljana<br>`ljubljana-spomenik-kulturnim-delavcem-padlim-nob` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Ljubljana_-_Spomenik_Kulturnim_Delavcem%2C_Padlim_v_NOB) | — |
| 202 | Muzej novejše in sodobne zgodovine Slovenije — Ljubljana<br>`nat-l-museum-of-contemp-hist` | godina | 8 / 1 / 46 | [izvor](http://www.muzej-nz.si/en/) | — |
| 204 | Gradski muzej Makarska — Makarska<br>`makarska-muzej-revolucije` | godina | 8 / 1 / 46 | [članak](https://makarska.hr/tvrtke/gradski-muzej-makarska) | [odluke](../data/provere/odluke.json#lociranje-makarska-muzej-revolucije-2026-10-20) |
| 205 | Spomenik — Malča<br>`malca-spomenik` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Mal%C4%8Da_-_Observer_Memorial) | — |
| 206 | Grobišče neznanih borcev — Mozirje<br>`mozirje-grobisce-neznanih-borcev` | opis | 8 / 1 / 46 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/3534/) | — |
| 207 | Spomen-park — Natalinci<br>`natalinci-spomen-park` | godina | 8 / 1 / 46 | [članak](https://sr.wikipedia.org/wiki/Спомен-парк_у_Наталинцима) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 208 | Spomenik Nošenje ranjenika — Oroslavje<br>`oroslavje-spomenik-nosenje-ranjenika` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Oroslavje_-_Spomenik_No%C5%A1enje_Ranjenika) | — |
| 209 | Spomenik ustanku „Otpor“ — Perlez<br>`perlez-spomenik-ustanku-otpor` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Perlez_-_Spomenik_NOB) | — |
| 210 | Partizansko spomen-groblje — Petrovo<br>`petrovo` | opis | 8 / 1 / 46 | [izvor](https://www.spomenicinob.info/petrovo) | — |
| 211 | Park vojaške zgodovine Pivka — Pivka<br>`military-history-museum` | godina | 8 / 1 / 46 | [izvor](https://www.parkvojaskezgodovine.si/en/) | — |
| 212 | Spomen-park Rakov Potok — Rakov Potok<br>`rakov-potok` | godina | 8 / 1 / 46 | [članak](https://sh.wikipedia.org/wiki/Spomen-park_Rakov_Potok) | [odluke](../data/provere/odluke.json#spomen-parkovi-prvi-paket-po-vaznosti-2026-10-21) |
| 214 | Spomenik palim borcima — Sali<br>`sali-spomenik-palim-borcima` | opis, godina | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Sali_-_Spomenik_Palim_Borcima) | — |
| 215 | Spomenik palim borcima — Sisak<br>`sisak-spomenik-palim-borcima` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/Sisak_-_Monument_to_Fallen_Fighters) | — |
| 216 | Partizansko groblje — Sitneši Mali<br>`sitnesi-mali-partizansko-groblje` | opis | 8 / 1 / 46 | [izvor](https://www.openstreetmap.org/way/347370004) | — |
| 218 | Spomenik palim borcima Sremčice — Sremčica<br>`sremcica-spomenik-palim-borcima-sremcice` | autor | 8 / 1 / 46 | [članak](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA_%D0%BF%D0%B0%D0%BB%D0%B8%D0%BC_%D0%B1%D0%BE%D1%80%D1%86%D0%B8%D0%BC%D0%B0_%D0%A1%D1%80%D0%B5%D0%BC%D1%87%D0%B8%D1%86%D0%B5) | — |
| 220 | Kurir — Šabac<br>`sabac-kurir` | opis, godina | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/%C5%A0abac_-_Spomenik_Kurir) | — |
| 221 | Grobišče NOB na pokopališču — Šempeter pri Gorici<br>`sempeter-pri-gorici-grobisce-nob-na-pokopaliscu` | opis | 8 / 1 / 46 | [izvor](https://www.xiwl.com/w/index.php/%C5%A0empeter_pri_Gorici_-_Grobi%C5%A1%C4%8De_NOB_na_Pokopali%C5%A1%C4%8Du) | — |
| 222 | Risiera di San Sabba — Trieste (Valmaura)<br>`trieste-risiera-di-san-sabba` | godina | 8 / 1 / 46 | [izvor](https://www.openstreetmap.org/way/777763718) | — |
| 223 | Spomenik palim 1941-1945 — Trstenik<br>`trstenik-spomenik-palim-1941-1945` | opis | 8 / 1 / 46 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=57) | — |
| 225 | Romski memorijalni centar Uštica — Uštica<br>`ustica` | godina | 8 / 1 / 46 | [članak](https://sr.wikipedia.org/wiki/%D0%A0%D0%BE%D0%BC%D1%81%D0%BA%D0%B8_%D0%BC%D0%B5%D0%BC%D0%BE%D1%80%D0%B8%D1%98%D0%B0%D0%BB%D0%BD%D0%B8_%D1%86%D0%B5%D0%BD%D1%82%D0%B0%D1%80_%D0%A3%D1%88%D1%82%D0%B8%D1%86%D0%B0) | [odluke](../data/provere/odluke.json#spomen-parkovi-sesti-paket-obuhvat-i-vrste-2026-10-21) |
| 226 | Spomenik Dragojlu Dudiću — Valjevo<br>`valjevo-dragojlo-dudic-park-vide-jocic` | godina | 8 / 1 / 46 | [članak](https://www.kolubarske.rs/kolumne/izredakcije/kako-se-dragojlo-nasao-u-vidinom-parku) | [izvori](../data/provere/izvori.json#saopstenja-x-1974-primena-2026-10-19) |
| 230 | Spomenik palim borcima NOB — Vrbovsko<br>`vrbovsko-spomenik-palim-borcima` | opis, godina | 8 / 1 / 46 | [izvor](https://partizanstvo.si/sl/podrobno/hrvaskipartizanskispomenik/231/) | — |
| 231 | Ranjenik — Zagreb (Moderna galerija)<br>`zagreb-casualties` | opis, godina | 8 / 1 / 46 | [izvor](https://znaci.org/00003/679.pdf#page=275) | — |
| 232 | Spomenik palim partizanima iz Podsuseda — Zagreb (Podsused)<br>`zagreb-podsused` | godina | 8 / 1 / 46 | [izvor](https://znaci.org/00003/679.pdf#page=321) | — |
| 233 | Palim borcima u antifašističkoj borbi — Đurđevac<br>`djurdjevac` | opis | 8 / 1 / 46 | [izvor](https://commons.wikimedia.org/wiki/File:Spomenik_borcima-Djurdjevac01.jpg) | — |
| 234 | Споменик на востанието — Ботун<br>`botun` | godina, autor | 8 / 1 / 46 | [članak](https://www.spomenikdatabase.org/botun) | — |
| 235 | Куќа-музеј на Христијан Тодоровски Карпош — Куманово<br>`kumanovo-kuca-muzej-na-hristijan-todorovski-karpos` | godina | 8 / 1 / 46 | [izvor](https://kumanovomuseum.com/post/spomenici-na-kultura-vo-kumanovski-re) | — |
| 236 | Споменик на паднатите борци од НОБ — Свети Николе<br>`sveti-nikole-spomenik-na-padnatite-borci` | opis, godina | 8 / 1 / 46 | [izvor](https://www.spomenikdatabase.org/stip) | — |
| 237 | Меморијален комплекс Бутел — Скопје (Бутел)<br>`butel-cemetery-graveyard-fallen-fighters` | opis | 8 / 1 / 46 | [izvor](https://arhiva.zaum.mk/wp-content/uploads/2020/03/2006_06_29_Jordan_Grabuloski_Grabul_Omaz.pdf) | — |
| 238 | Spomenik „Baklja sećanja“ — Bajmok<br>`bajmok` | opis | 9 / 0 / 45 | — | — |
| 239 | Spomen-park streljanim rodoljubima „Katanac“ — Banatsko Aranđelovo<br>`banatsko-arandjelovo` | opis | 9 / 0 / 45 | — | — |
| 240 | Spomenik palim borcima — Bašaid<br>`basaid` | opis | 9 / 0 / 45 | — | — |
| 241 | Spomenik slobodi „Pobeda” — Bečej<br>`becej-freedom-victory` | opis | 9 / 0 / 45 | — | — |
| 242 | Spomenik na zajedničkoj grobnici — Bela Crkva (Mačva)<br>`bela-crkva-spomenik-na-zajednickoj-grobnici` | godina | 9 / 0 / 45 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=82) | [odluke](../data/provere/odluke.json#commons-bela-crkva-2026-10-20) |
| 243 | Spomenik palim borcima — Beoci<br>`beoci` | opis | 9 / 0 / 45 | — | — |
| 246 | Spomenik palim borcima — Blatna<br>`blatna` | opis | 9 / 0 / 45 | — | [odluke](../data/provere/odluke.json#spomenicinob-detaljno-2308-2762-2026-10-20) |
| 247 | Spomenik palim borcima — Brajići<br>`brajici` | opis | 9 / 0 / 45 | — | — |
| 248 | Spomenik žrtvama fašizma — Čakovec<br>`cakovec` | opis | 9 / 0 / 45 | — | — |
| 249 | Spomenik palim borcima NOB i žrtvama fašizma — Čepin<br>`cepin-spomenik-palim-borcima-i-zrtvama-fasizma` | opis | 9 / 0 / 45 | — | — |
| 250 | Spomenik palim borcima za slobodu protiv fašizma — Danilovgrad<br>`danilovgrad` | opis | 9 / 0 / 45 | [izvor](https://www.spomenikdatabase.org/_files/ugd/e73a14_0bc2984a2f72446b9f40641ff26a558f.pdf) | [odluke](../data/provere/odluke.json#danilovgrad-uskladjivanje) |
| 251 | Spomenik palim borcima — Donja Trepča<br>`donja-trepca` | opis | 9 / 0 / 45 | — | — |
| 252 | Spomenik palim borcima — Frutak<br>`frutak` | opis | 9 / 0 / 45 | — | — |
| 253 | Spomenik v Gonjačah — Gonjače<br>`gonjace` | opis | 9 / 0 / 45 | — | — |
| 254 | Spomenik „Bitka na Kozari“ — Gornji Podgradci<br>`gornji-podgradci-spomenik-bitka-na-kozari` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/gradiska) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno); [odluke](../data/provere/odluke.json#spomenicinob-redom-gradiska-2026-10-20) |
| 255 | Spomenik spaljenom Gradcu — Gradac Našički<br>`gradac-nasicki` | opis | 9 / 0 / 45 | — | — |
| 256 | Spomenik NOB — Ig<br>`ig` | opis | 9 / 0 / 45 | — | — |
| 257 | Spomenik oslobođenju Jajca — Jajce<br>`jajce-spomenik-oslobodjenju-jajca` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/jajce) | [odluke](../data/provere/odluke.json#spomenicinob-detaljno-1860-2307-2026-10-20); [odluke](../data/provere/odluke.json#xiwl-bez-lokacije-na-mapu) |
| 258 | Spomenik palim borcima i žrtvama fašističkog terora — Jezera<br>`jezera-spomenik-palim-borcima-i-zrtvama-fasisticko` | opis | 9 / 0 / 45 | [izvor](https://znaci.org/00003/905.pdf#page=189) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno) |
| 259 | Spomenik palim borcima i žrtvama fašističkog terora — Jošan<br>`josan` | opis | 9 / 0 / 45 | — | — |
| 260 | Kosturnica 15 partizanskih boraca — Jošava<br>`josava-kosturnica-15-partizanskih-boraca` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/doboj) | [odluke](../data/provere/odluke.json#xiwl-bez-lokacije-na-mapu) |
| 261 | Spomenik bratstvu i jedinstvu — Kakanj<br>`kakanj-spomenik-bratstvu-i-jedinstvu` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/kakanj) | [odluke](../data/provere/odluke.json#spomenicinob-detaljno-1860-2307-2026-10-20); [odluke](../data/provere/odluke.json#xiwl-bez-lokacije-na-mapu) |
| 262 | Spomenik koncentracijskom logoru Rab — Kampor (Rab)<br>`kampor-rab-island` | opis | 9 / 0 / 45 | — | — |
| 263 | Spomenik NOB — Kanal ob Soči<br>`kanal-ob-soci` | opis | 9 / 0 / 45 | — | — |
| 264 | Spomenik pobedi nad fašizmom — Klek<br>`klek` | opis | 9 / 0 / 45 | — | — |
| 265 | Spomenik borbi 1941. godine — Klobuk<br>`klobuk-spomenik-borbi-1941-godine` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/trebinje) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno); [odluke](../data/provere/odluke.json#spomenicinob-detaljno-3665-4103-2026-10-20) |
| 266 | Spomenik palim borcima — Kosovo Polje<br>`kosovo-polje-fushe-kosove` | opis | 9 / 0 / 45 | — | — |
| 267 | Partizanski spomenik — Kotor<br>`kotor` | opis | 9 / 0 / 45 | — | — |
| 268 | Spomenik NOB na Gmajni — Kozana<br>`kozana-spomenik-nob-na-gmajni` | opis | 9 / 0 / 45 | — | — |
| 269 | Spomenik streljanim radnicima Fabrike vagona — Kraljevo<br>`kraljevo-spomenik-streljanim-radnicima-fabrike-vag` | godina | 9 / 0 / 45 | [izvor](https://znaci.org/00003/920.pdf#page=186) | [odluke](../data/provere/odluke.json#priblizno-grupa-2-lokalni-izvori); [odluke](../data/provere/odluke.json#priblizno-spomenici-wiki-sela) |
| 270 | Spomenik NOB — Kremna<br>`kremna-spomen-kompleks` | opis | 9 / 0 / 45 | [izvor](https://www.xiwl.com/w/index.php/Kremna_%28U%C5%BEice%29_-_Spomen-Kompleks) | [odluke](../data/provere/odluke.json#xiwl-spomen-park-iz-naslova-2026-10-20) |
| 271 | Spomenik NOB — Kropa<br>`kropa` | opis | 9 / 0 / 45 | — | — |
| 272 | Dom kulture „Politika” — Krupanj<br>`krupanj` | opis | 9 / 0 / 45 | — | — |
| 273 | Spomenik borcem NOB — Kvasica<br>`kvasica` | opis | 9 / 0 / 45 | — | — |
| 274 | Spomenik rudaru borcu — Labin<br>`labin` | opis | 9 / 0 / 45 | — | — |
| 275 | Spomenik padlim borcem — Ljubljana (Vevče)<br>`vevce` | opis | 9 / 0 / 45 | — | [sredjivanje](../data/provere/sredjivanje.json#mesta-format-2026-10-18) |
| 276 | Spomenik internirancem in borcem NOB — Ljubljana (Žale)<br>`zale-cemetery-internees-nob-fighters` | opis | 9 / 0 / 45 | — | — |
| 277 | Spomenik padlim žrtvam — Ljutomer<br>`ljutomer` | opis | 9 / 0 / 45 | — | — |
| 278 | Spomenik padlim borcem — Logatec<br>`logatec` | opis | 9 / 0 / 45 | — | — |
| 279 | Spomenik palim borcima — Lunjevac<br>`lunjevac-spomenik-palim-borcima` | godina, puno ime autora | 9 / 0 / 45 | [izvor](https://www.xiwl.com/w/index.php/Lunjevac_-_Spomenik_Palim_Borcima) | [sredjivanje](../data/provere/sredjivanje.json#autori-dopuna-2026-10-20); [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 280 | Spomenik zmage — Murska Sobota<br>`murska-sobota` | opis | 9 / 0 / 45 | — | — |
| 281 | Spomenik padlim borcem — Nova Vas<br>`nova-vas` | opis | 9 / 0 / 45 | — | — |
| 282 | Spomenik „Majka partizanka“ — Novi Grad<br>`novi-grad` | opis | 9 / 0 / 45 | — | — |
| 284 | Spomen-kompleks Lazareti — Petrovac na Moru<br>`petrovac-na-moru` | godina | 9 / 0 / 45 | — | [odluke](../data/provere/odluke.json#spomen-parkovi-treci-paket-po-vaznosti-2026-10-21) |
| 285 | Spomenik bratstvu i jedinstvu — Pirot (Prvi Maj factory)<br>`pirot` | opis, godina | 9 / 0 / 45 | — | — |
| 286 | Spomenik palim borcima i žrtvama fašističkog terora — Pirovac<br>`pirovac-spomenik-palim-borcima-i-zrtvama-fasistick` | opis | 9 / 0 / 45 | [izvor](https://znaci.org/00003/905.pdf#page=269) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno) |
| 287 | Spomenik palim borcima NOR-a — Plane<br>`plane-spomenik-palim-borcima-nor-a` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/tuzla) | [odluke](../data/provere/odluke.json#priblizno-muzeji); [odluke](../data/provere/odluke.json#spomenicinob-detaljno-3665-4103-2026-10-20); još 1 paketa |
| 288 | Osrednji spomenik NOB — Plavški Rovt<br>`plavski-rovt` | opis | 9 / 0 / 45 | — | — |
| 289 | Spomenik NOB — Podljubelj<br>`podljubelj` | opis | 9 / 0 / 45 | — | — |
| 290 | Spomenik svobodi in miru — Poljana<br>`poljana-freedom-peace` | opis | 9 / 0 / 45 | — | — |
| 291 | Svobodi in miru — Poljana<br>`poljana-last-euro-battles` | opis | 9 / 0 / 45 | — | — |
| 292 | Spomenik NOB — Poljče<br>`poljce` | opis, godina | 9 / 0 / 45 | — | — |
| 293 | Spomenik streljanim rodoljubima — Požarevac (Čačalica)<br>`pozarevac-spomenik-streljanim-rodoljubima` | opis | 9 / 0 / 45 | — | — |
| 294 | Spomen-kosturnica — Pridjel Donji<br>`pridjel-donji-spomen-kosturnica` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/doboj) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno) |
| 295 | Masovna grobnica žrtava fašističkog terora, željezničara i građana Prijedora — Prijedor<br>`prijedor-masovna-grobnica-zrtava-fasistickog-teror` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/prijedor) | [odluke](../data/provere/odluke.json#priblizno-gps-fotografija); [odluke](../data/provere/odluke.json#xiwl-bez-lokacije-na-mapu) |
| 296 | Spomen-kosturnica — Prkos Lasinjski<br>`prkos-lasinjski-spomen-kosturnica` | opis, godina | 9 / 0 / 45 | — | — |
| 297 | Plečnikov spomenik NOB — Prnovše<br>`prnovse` | opis, godina | 9 / 0 / 45 | — | — |
| 298 | Spomenik palim borcima i žrtvama fašističkog terora i rata — Prvić Šepurine<br>`prvic-sepurine-spomenik-palim-borcima-i-zrtvama-fa` | opis | 9 / 0 / 45 | [izvor](https://znaci.org/00003/905.pdf#page=308) | [odluke](../data/provere/odluke.json#priblizno-grupa-2-lokalni-izvori) |
| 299 | Spomenik Roka – žrtvam požiga — Radovna<br>`radovna` | opis | 9 / 0 / 45 | — | — |
| 300 | Spomenik borcem NOB — Ravne na Koroškem<br>`ravne-na-koroskem` | opis | 9 / 0 / 45 | — | — |
| 301 | Spomenik palim borcima i žrtvama fašizma — Rijeka (Škurinje)<br>`rijeka-pehlin-spomenik-palim-borcima-i-zrtvama-fas` | opis | 9 / 0 / 45 | [izvor](https://www.openstreetmap.org/node/9452557561) | [odluke](../data/provere/odluke.json#duplikat-rijeka-skurinje-susanj-2026-10-20) |
| 302 | Spomenik riječkim rodoljubima — Rijeka (Trsat)<br>`rijeka-patriots-rijeka` | opis | 9 / 0 / 45 | — | — |
| 303 | Spomenik palim borcima — Rijeka Crnojevića<br>`rijeka-crnojevica` | opis | 9 / 0 / 45 | — | — |
| 304 | Palim borcima i žrtvama fašističkog terora — Rovinj<br>`rovinj` | opis | 9 / 0 / 45 | — | — |
| 305 | Spomenik palim borcima „Kameni klas” — Savino Selo<br>`savino-selo` | opis, godina | 9 / 0 / 45 | — | — |
| 307 | Spomenik žrtvama fašizma — Sirig<br>`sirig` | opis | 9 / 0 / 45 | — | — |
| 308 | Spomenik „Zastava” — Sisak (Viktorovac)<br>`viktorovac-cemetery` | opis | 9 / 0 / 45 | — | — |
| 309 | Spomen-kosturnica — Sjenica<br>`sjenica-spomen-kosturnica` | puno ime autora | 9 / 0 / 45 | [izvor](https://www.xiwl.com/w/index.php/Sjenica_-_Spomen_Kosturnica) | [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 311 | Spomenik padlim borcem — Spodnje Škofije<br>`spodnje-skofije` | opis | 9 / 0 / 45 | — | — |
| 312 | Spomenik članovima Kotarskog komiteta KPH Biograd i rukovodiocima NOP-a Vodica — Srima<br>`srima-spomenik-clanovima-kotarskog-komiteta-kph-bi` | opis | 9 / 0 / 45 | [izvor](https://znaci.org/00003/905.pdf#page=355) | [odluke](../data/provere/odluke.json#priblizno-spomenici-wiki-sela); [sredjivanje](../data/provere/sredjivanje.json#naslovi-sredjivanje-2026-10-20) |
| 314 | Grobnica in spomenik NOB — Stari Trg pri Ložu<br>`stari-trg-pri-lozu` | opis | 9 / 0 / 45 | — | — |
| 315 | Spomenik palim borcima — Stari Žednik<br>`stari-zednik` | opis | 9 / 0 / 45 | — | — |
| 316 | Spomenik Prozivka — Subotica<br>`subotica` | opis | 9 / 0 / 45 | — | — |
| 317 | Spomenik „Palih junaka” — Surdulica<br>`surdulica` | opis | 9 / 0 / 45 | — | — |
| 318 | Spomenik palim borcima — Sviloš<br>`svilos` | opis, godina | 9 / 0 / 45 | — | — |
| 319 | Spominsko znamenje NOB v Zobavi — Špitalič<br>`spitalic-spominsko-znamenje-nob-v-zobavi` | opis | 9 / 0 / 45 | — | — |
| 320 | Spomenik slobode — Temerin<br>`temerin` | opis | 9 / 0 / 45 | — | — |
| 321 | Spominski park NOB Trnovo — Trnovo<br>`trnovo` | opis | 9 / 0 / 45 | — | — |
| 322 | Spomenik posvećen Titu — Vanga (Brijuni)<br>`vanga-island` | opis | 9 / 0 / 45 | — | — |
| 323 | Spomenik palim borcima NOR-a — Vareš Majdan<br>`vares-majdan-spomenik-palim-borcima-nor-a` | opis | 9 / 0 / 45 | [izvor](https://www.spomenicinob.info/vares) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno); [odluke](../data/provere/odluke.json#spomenicinob-detaljno-3665-4103-2026-10-20) |
| 324 | Spomenik železničarjem — Vogar<br>`vogar` | opis | 9 / 0 / 45 | — | — |
| 325 | Spomen-kosturnica — Vršac<br>`vrsac-spomen-kosturnica` | opis | 9 / 0 / 45 | [izvor](https://www.xiwl.com/w/index.php/Vr%C5%A1ac_-_Spomen_Kosturnica) | [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 326 | Spomenik revoluciji — Vukosavci<br>`vukosavci` | opis | 9 / 0 / 45 | — | — |
| 327 | Spomenik žrtvama fašizma — Zagreb (Dotrščina)<br>`zagreb-dotrscina-ruzic` | opis | 9 / 0 / 45 | — | — |
| 328 | Spomenik Vešala — Zaječar<br>`zajecar` | opis | 9 / 0 / 45 | [izvor](http://www.spomenikdatabase.org/zajecar) | — |
| 330 | Споменик на НОБ — Будинарци<br>`budinarci-spomenik-na-nob` | opis, godina | 9 / 0 / 45 | [izvor](https://commons.wikimedia.org/wiki/File%3A%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D1%86%D0%B8_%D0%BD%D0%B0_%D0%9D%D0%9E%D0%91_%D0%B2%D0%BE_%D0%91%D1%83%D0%B4%D0%B8%D0%BD%D0%B0%D1%80%D1%86%D0%B8.jpg) | [makedonija](../data/provere/makedonija.json#makedonija-paket3-2026-10-19) |
| 332 | Споменик на НОБ — Кажани<br>`kazani-spomenik-na-nob` | opis | 9 / 0 / 45 | [izvor](https://www.xiwl.com/w/index.php/Ka%C5%BEani_-_Spomenik_NOB) | [makedonija](../data/provere/makedonija.json#makedonija-paket3-2026-10-19) |
| 333 | Споменик на НОБ — Лавци<br>`lavci-spomenik-na-nob` | opis, godina | 9 / 0 / 45 | [izvor](https://commons.wikimedia.org/wiki/File%3ASpomenik_od_NOB_-_Lavci.jpg) | [makedonija](../data/provere/makedonija.json#makedonija-paket3-2026-10-19) |
| 334 | Spomenik revolucionarnoj omladini Baranje — Darda<br>`darda-revolucionarna-omladina-baranje` | opis | 9 / 0 / 44 | [izvor](https://mab.hr/wp-content/uploads/2023/09/spomen-6x-0610-2022-2.pdf#page=18) | — |
| 335 | Spomenik palim borcima NOR-a i žrtvama fašističkog terora — Jagodnjak<br>`jagodnjak-spomenik-palim-borcima` | opis | 9 / 0 / 44 | [izvor](https://mab.hr/wp-content/uploads/2023/09/spomen-6x-0610-2022-2.pdf#page=21) | — |
| 336 | Spomenik palim borcima i žrtvama fašističkog terora — Pađeni<br>`padjeni-spomenik-palim-borcima-i-zrtvama-fasistick` | opis | 9 / 0 / 44 | [izvor](https://www.spomenicinob.info/bileca) | [odluke](../data/provere/odluke.json#spomenicinob-redom-bileca-2026-10-20) |
| 337 | Spomenik palim borcima NOR-a i žrtvama fašističkog terora — Popovac<br>`popovac-baranja-spomenik-palim-borcima` | opis | 9 / 0 / 44 | [izvor](https://mab.hr/wp-content/uploads/2023/09/spomen-6x-0610-2022-2.pdf#page=30) | — |
| 338 | Споменик на НОБ — Прждево<br>`przdevo-przdevski-laki-spomenik-na-nob` | godina | 9 / 0 / 44 | [izvor](https://afterart.org/wp-content/uploads/2018/09/gjorg-trajkovski_pregled-na-spomenitsite-vo-sr-makedonija.pdf#page=18) | [makedonija](../data/provere/makedonija.json#makedonija-paket3-2026-10-19) |
| 339 | Spomenik palim borcima i žrtvama fašističkog terora — Budaševo<br>`budasevo-spomenik-palim-borcima-i-zrtvama-fasistic` | opis | 8 / 1 / 43 | [izvor](https://www.xiwl.com/w/index.php/Buda%C5%A1evo_-_Spomenik_NOB) | — |
| 340 | Куќа на партизанската печатница „Гоце Делчев“ — Битуше<br>`bituse-kukja-na-partizanskata-pecatnica-goce-delcev` | opis, godina | 5 / 3 / 43 | [stručni izvor](http://uzkn.gov.mk/mk/wp-content/uploads/2024/11/REGISTRIRANO-NEDVIZNO-KULTURNO-NASLEDSTVO-2024-za-web-%D1%84%D0%B8%D0%BD%D0%B0%D0%BB.pdf) | — |
| 341 | Spomenik palim borcima — Gradac<br>`gradac` | opis | 9 / 0 / 42 | — | — |
| 342 | Spomenik „Čuvar slobode” — Klis<br>`klis` | opis | 9 / 0 / 42 | — | — |
| 343 | Spomenik palim borcima — Kukunjevac<br>`kukunjevac` | opis | 9 / 0 / 42 | — | — |
| 344 | Spomenik narodnim herojima, palim borcima i žrtvama fašizma — Vrginmost<br>`vrginmost-spomenik-narodnim-herojima-palim-borcima` | opis | 9 / 0 / 42 | [izvor](https://znaci.org/00003/920.pdf#page=261) | [odluke](../data/provere/odluke.json#priblizno-spomenici-wiki-sela); [sredjivanje](../data/provere/sredjivanje.json#naslovi-sredjivanje-2026-10-20) |
| 345 | Spomenik partizanskom logoru Gaćešin — Zrinska Gora<br>`zrinska-gora` | opis | 9 / 0 / 42 | — | — |
| 346 | Rodna kuća Miodraga Milovanovića Luneta — Lunovo Selo<br>`kuca-narodnog-heroja-vojimir-milovanovic` | godina | 5 / 3 / 42 | [stručni izvor](https://nasledje.gov.rs/media/glavna_slika/Ku%C4%87a%20nh%20Vojimira%20Milovanovi%C4%87a%20u%20Dobrom%20Dolu-Lunovo%20selo-Uzice%2C%20op%C5%A1ti%20izgled%2C%20slika9.JPG) | — |
| 347 | Spomenik prvom partizanskom tenku — Kraljevo<br>`kraljevo-spomenik-prvom-partizanskom-tenku` | opis | 9 / 0 / 41 | [izvor](https://znaci.org/00003/920.pdf#page=186) | [odluke](../data/provere/odluke.json#priblizno-grupa-2-lokalni-izvori) |
| 349 | Partizansko spomen-groblje — Buturović Polje<br>`buturovic-polje` | opis | 7 / 1 / 41 | [izvor](https://www.spomenicinob.info/konjic) | — |
| 350 | Spomen-groblje u Donjoj Trnovi — Donja Trnova<br>`donja-trnova-spomen-groblje` | opis, godina | 7 / 1 / 41 | [izvor](https://www.openstreetmap.org/way/210114160) | — |
| 351 | Partizansko groblje — Kaštel Lukšić<br>`kastel-luksic-partizansko-groblje` | opis, godina | 7 / 1 / 41 | [izvor](https://www.xiwl.com/w/index.php/Ka%C5%A1tel_Luk%C5%A1i%C4%87_-_Partizansko_Groblje) | — |
| 352 | Partizansko groblje na Musali — Konjic<br>`konjic` | opis | 7 / 1 / 41 | [izvor](https://www.spomenicinob.info/konjic) | — |
| 353 | Spomen-groblje poginulima u Drugom svetskom ratu — Lipovica<br>`lipovica-spomen-groblje-poginulima-u-drugom-svetsk` | godina | 7 / 1 / 41 | [izvor](https://www.xiwl.com/w/index.php/Lipovica_%28Barajevo%29_-_Spomen_Park) | — |
| 355 | Spomen-groblje žrtava terora u Drugom svetskom ratu — Mačvanska Mitrovica<br>`macvanska-mitrovica-spomen-groblje-zrtava-terora-u` | opis, godina | 7 / 1 / 41 | [izvor](https://www.xiwl.com/w/index.php/Ma%C4%8Dvanska_Mitrovica_-_Spomen_Groblje_%C5%BDrtava_Terora_u_Drugom_Svetskom_Ratu) | — |
| 356 | Partizansko spomen-groblje — Novi Bečej<br>`novi-becej-partizansko-spomen-groblje` | opis | 7 / 1 / 41 | [izvor](https://commons.wikimedia.org/wiki/File%3ANoviBecej_Groblje02.jpg) | — |
| 357 | Spomen-grobnica — Novi Sad<br>`novi-sad-spomen-grobnica` | opis, godina | 7 / 1 / 41 | [izvor](https://www.xiwl.com/w/index.php/Novi_Sad_-_Staro_Groblje_-_Partizan_Graves) | — |
| 358 | Partizansko groblje — Partizansko Groblje<br>`partizansko-groblje-partizansko-groblje` | opis, godina | 7 / 1 / 41 | [izvor](https://www.xiwl.com/w/index.php/Rado%C5%A1_%28Ilok%29_-_Partizansko_Groblje) | — |
| 359 | Spomen-groblje na brdu Trube — Pećigrad<br>`pecigrad` | opis | 7 / 1 / 41 | [izvor](https://www.spomenicinob.info/cazin) | — |
| 360 | Partizansko spomen-groblje — Potkozarje<br>`potkozarje` | opis | 7 / 1 / 41 | [izvor](https://www.spomenicinob.info/banjaluka) | — |
| 361 | Grobišče padlih borcev NOV — Ribnica (Hrovača)<br>`ribnica-hrovaca-grobisce-padlih-borcev-nov` | opis | 7 / 1 / 41 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/2412/) | — |
| 362 | Spomenik palim borcima i žrtvama fašističkog terora — Štrpci<br>`strpci-spomenik-palim-borcima-i-zrtvama-fasisticko` | opis, godina | 7 / 1 / 41 | [izvor](https://www.xiwl.com/w/index.php/%C5%A0trpci_-_Partizansko_Groblje) | — |
| 363 | Partizansko spomen-groblje — Veliko Palančište<br>`veliko-palanciste` | opis | 7 / 1 / 41 | [izvor](https://www.spomenicinob.info/prijedor) | — |
| 364 | Spomenik borcima revolucije — Arilje<br>`arilje` | opis | 8 / 0 / 40 | — | — |
| 365 | Spomenik palim borcima i žrtvama fašističkog terora — Bačko Gradište<br>`backo-gradiste` | opis | 8 / 0 / 40 | — | — |
| 366 | Spomen-park — Bečanj<br>`becanj-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Be%C4%8Danj_%28%C4%8Ca%C4%8Dak%29_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 367 | Spomenik pobedi — Bela Crkva (Banat)<br>`bela-crkva-victory` | opis | 8 / 0 / 40 | — | — |
| 368 | Muzej 7. juli 1941 — Bela Crkva (Mačva)<br>`bela-crkva-muzej-7-juli-1941` | godina | 8 / 0 / 40 | [izvor](https://commons.wikimedia.org/wiki/File:Spomenicki_kompleks_Bela_Crkva_Krupanj_Srbija_Znamenito_Mesto_Spomenik_Kulture_Zgrada_muzeja_i_tri_spomen_biste_pokretacima_antifasistickog_ustanka_u_Radjevini_Zapadna_Srbija.jpg) | [odluke](../data/provere/odluke.json#commons-bela-crkva-2026-10-20) |
| 369 | Park heroja — Bela Palanka<br>`bela-palanka-park-heroja` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Bela_Palanka_-_Park_Heroja) | [odluke](../data/provere/odluke.json#spomen-parkovi-sesti-paket-obuhvat-i-vrste-2026-10-21) |
| 371 | Spomen-park — Belica<br>`belica-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Belica_%28Jagodina%29_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 372 | Spomenik palim u oslobodilačkim ratovima — Beloljin<br>`beloljin` | godina | 8 / 0 / 40 | — | [odluke](../data/provere/odluke.json#spomen-parkovi-cetvrti-paket-po-vaznosti-2026-10-21) |
| 374 | Spomenik palim borcima i žrtvama fašizma — Beograd (Kumodraž)<br>`kumodraz-spomenik-palim-borcima-i-zrtvama-fasizma` | puno ime autora | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Kumodra%C5%BE_-_Spomenik_Palim_Borcima_i_%C5%BDrtvama_Fa%C5%A1izma) | [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19); [sredjivanje](../data/provere/sredjivanje.json#mesta-format-2026-10-18) |
| 375 | Partizansko spomen-groblje — Bihać<br>`bihac-partisan-cemetery` | opis | 8 / 0 / 40 | — | — |
| 376 | Poziv na ustanak — Bjelovar<br>`bjelovar` | opis | 8 / 0 / 40 | — | — |
| 377 | Spomenik palim borcima i žrtvama fašističkog terora — Botoš<br>`botos-skulptura` | opis | 8 / 0 / 40 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=131) | [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 378 | Partizansko spomen-groblje — Brčko<br>`brcko-partisan-cemetery` | opis | 8 / 0 / 40 | — | — |
| 379 | Spomen-park — Brusnik<br>`brusnik-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Brusnik_%28Zaje%C4%8Dar%29_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 380 | Spomenik vojni in miru — Celje (Gledališki trg)<br>`gledaliski-square` | opis | 8 / 0 / 40 | — | — |
| 381 | Memorijalni kompleks Ljubić — Čačak (Ljubić)<br>`cacak-memorijalni-kompleks-ljubic` | godina | 8 / 0 / 40 | [izvor](https://commons.wikimedia.org/wiki/File%3AMemorijalni_kompleks_Ljubic_kraj_Cacka_%282%29.jpg) | [odluke](../data/provere/odluke.json#spomen-parkovi-sesti-paket-obuhvat-i-vrste-2026-10-21) |
| 382 | Spomenik palim borcima NOB — Čalma<br>`calma` | opis | 8 / 0 / 40 | — | — |
| 383 | Spomen-park Pešaljevića gaj — Donja Trnova<br>`donja-trnova-spomen-park-pesaljevica-gaj` | godina | 8 / 0 / 40 | [izvor](https://www.spomenicinob.info/ugljevik) | [odluke](../data/provere/odluke.json#spomen-parkovi-prvi-paket-po-vaznosti-2026-10-21) |
| 384 | Spomen-park — Dragocvet<br>`dragocvet-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Dragocvet_-_Spomenik_Palim_Borcima) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 385 | Spomenik palim borcima i žrtvama fašizma — Drežnica<br>`dreznica` | opis | 8 / 0 / 40 | — | — |
| 386 | Spomenik „Nošenje ranjenika” — Gnjilane<br>`gjilan-gnjilane` | opis | 8 / 0 / 40 | — | — |
| 389 | Spomen-park Slobode — Gradiška<br>`gradiska-spomen-park-slobode` | godina | 8 / 0 / 40 | [izvor](https://www.spomenicinob.info/gradiska) | [odluke](../data/provere/odluke.json#spomenicinob-redom-gradiska-2026-10-20) |
| 390 | Spomenik palim borcima i žrtvama fašizma — Herceg Novi<br>`herceg-novi` | opis | 8 / 0 / 40 | [izvor](https://www.hercegnovi.me/downloads/Kultura/REGISTAR%20SPOMEN%20OB%20O%20HN.pdf) | [odluke](../data/provere/odluke.json#herceg-novi-autori) |
| 391 | Spomenik palim borcima i žrtvama rata — Ilinci<br>`ilinci-spomenik-palim-borcima-i-zrtvama-rata` | opis | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Ilinci_-_Spomenik_Palim_Borcima_i_%C5%BDrtvama_Rata) | [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 392 | Spomen-grobnica boraca Crvene armije — Ilok<br>`ilok-spomen-grobnica-boraca-crvene-armije` | opis | 8 / 0 / 40 | — | — |
| 393 | Spominski park pri pokopališču — Izola<br>`izola-spominski-park` | godina | 8 / 0 / 40 | [izvor](https://www.openstreetmap.org/node/9247783882) | [odluke](../data/provere/odluke.json#spomen-parkovi-cetvrti-paket-po-vaznosti-2026-10-21) |
| 394 | Mrtvi logoraš — Jasenovac<br>`jasenovac-mrtvi-logoras` | opis, godina | 8 / 0 / 40 | [izvor](https://znaci.org/00003/920.pdf#page=147) | [odluke](../data/provere/odluke.json#priblizno-grupa-2-lokalni-izvori) |
| 395 | Spomen-groblje - logor Kampor — Kampor<br>`kampor-spomen-groblje-logor-kampor` | opis | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Kampor_-_Spomen_Groblje_-_Logor_Kampor) | [odluke](../data/provere/odluke.json#hrzenjak-preskoceni-osm-2026-10-20) |
| 396 | Spomenik NOR-u – Posavski partizanski odred — Karlovčić<br>`sremski-mihaljevci` | godina | 8 / 0 / 40 | — | — |
| 397 | Spomen-park — Klajić<br>`klajic-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Klaji%C4%87_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 398 | Palim za slobodu i socijalizam — Knež (Iž)<br>`knez-on-iz-island` | opis | 8 / 0 / 40 | — | — |
| 399 | Spomenik palim borcima — Kraljevica<br>`kraljevica-spomenik-palim-borcima` | opis, godina | 8 / 0 / 40 | — | — |
| 400 | Biste narodnih heroja u Parku heroja — Kraljevo<br>`kraljevo-biste-narodnih-heroja-u-parku-heroja` | godina | 8 / 0 / 40 | [izvor](https://znaci.org/00003/920.pdf#page=186) | [odluke](../data/provere/odluke.json#spomen-parkovi-peti-paket-po-vaznosti-2026-10-21) |
| 401 | Spomenik delavskemu gibanju — Kranj (Slovenski trg)<br>`kranj-slovene-square` | opis | 8 / 0 / 40 | — | — |
| 402 | Spomenik pionirima — Leskovac<br>`leskovac-spomenik-pionirima` | opis | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Leskovac_-_Spomenik_Pionira) | [odluke](../data/provere/odluke.json#leskovac-znacajni-reljefi-gimnazija-mala-kopasnica-2026-10-21) |
| 403 | Spomenik ustanka i NOR-a — Ljubošina<br>`ljubosina-spomenik-ustanka-i-nor-a` | opis | 8 / 0 / 40 | [izvor](https://partizanstvo.si/sl/podrobno/hrvaskipartizanskispomenik/245/) | [odluke](../data/provere/odluke.json#priblizno-spomenici-wiki-sela) |
| 404 | Spomenik žrtvama fašizma — Lovćenac<br>`lovcenac` | opis | 8 / 0 / 40 | — | — |
| 405 | Spomenik osloboditeljima Cresa i Lošinja — Mali Lošinj<br>`mali-losinj` | opis | 8 / 0 / 40 | — | — |
| 406 | Spomenik palim borcima — Markovac<br>`markovac-spomenik-palim-borcima-2` | opis | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Markovac_%28Velika_Plana%29_-_Spomenik_Palim_Borcima) | [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 407 | Spomenik partizanskom aerodromu — Medeno Polje<br>`medeno-polje` | autor | 8 / 0 / 40 | [članak](https://sh.wikipedia.org/wiki/Spomenik_Aerodromu_u_Medenom_Polju) | [odluke](../data/provere/odluke.json#spomenicinob-redom-bosanskipetrovac-2026-10-20) |
| 408 | Spomenik palim borcima — Melenci<br>`melenci-fallen-fighters` | opis | 8 / 0 / 40 | — | — |
| 409 | Spomenik palim borcima — Milići<br>`milici` | opis | 8 / 0 / 40 | — | — |
| 410 | Spomenik žrtvama fašizma — Neštin<br>`nestin` | opis | 8 / 0 / 40 | — | — |
| 411 | Spomenik sovjetskim vojnicima stradalim u niškom incidentu — Niš<br>`nis-spomenik-sovjetskim-vojnicima-stradalim-u-nisk` | autor | 8 / 0 / 40 | [članak](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA_%D1%81%D0%BE%D0%B2%D1%98%D0%B5%D1%82%D1%81%D0%BA%D0%B8%D0%BC_%D0%B2%D0%BE%D1%98%D0%BD%D0%B8%D1%86%D0%B8%D0%BC%D0%B0_%D1%81%D1%82%D1%80%D0%B0%D0%B4%D0%B0%D0%BB%D0%B8%D0%BC_%D1%83_%D0%BD%D0%B8%D1%88%D0%BA%D0%BE%D0%BC_%D0%B8%D0%BD%D1%86%D0%B8%D0%B4%D0%B5%D0%BD%D1%82%D1%83) | [sredjivanje](../data/provere/sredjivanje.json#naslovi-sredjivanje-2026-10-20) |
| 412 | Spomenik NOB — Novi Vinodolski<br>`novi-vinodolski` | opis, godina | 8 / 0 / 40 | — | — |
| 413 | Spomen-kosturnica palim borcima — Oborovo<br>`oborovo` | opis | 8 / 0 / 40 | — | — |
| 414 | Spomen-park — Osečina<br>`osecina-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Ose%C4%8Dina_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 415 | Partizansko spomen-groblje — Osmaci<br>`osmaci` | opis | 8 / 0 / 40 | — | — |
| 416 | Spomenik palim borcima — Pakrac<br>`pakrac` | opis | 8 / 0 / 40 | — | [odluke](../data/provere/odluke.json#commons-ww2-memorials-yugoslavia-2026-10-20) |
| 417 | Spomen-kosturnica boraca s Pala — Pale<br>`pale-spomen-kosturnica-boraca-s-pala-i-okoline-sa` | puno ime autora | 8 / 0 / 40 | [izvor](https://www.spomenicinob.info/pale) | [odluke](../data/provere/odluke.json#xiwl-bez-lokacije-na-mapu); [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 419 | Spomen-park — Prhovo<br>`prhovo-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Prhovo_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-drugi-paket-po-vaznosti-2026-10-21) |
| 420 | Partizansko groblje sa 120 palih boraca — Radaslije<br>`radaslije-partizansko-groblje-sa-120-palih-boraca` | opis | 8 / 0 / 40 | [izvor](https://www.spomenicinob.info/glamoc) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno) |
| 421 | Spomen-park — Rajkovac<br>`rajkovac-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Rajkovac_%28Topola%29_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21); [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 422 | Oslobođenje Rijeke — Rijeka<br>`rijeka-liberation` | opis | 8 / 0 / 40 | — | — |
| 423 | Spomenik NOB — Ruski Krstur<br>`ruski-krstur-spomenik-nob` | opis | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Ruski_Krstur_-_Spomenik_NOB) | [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 424 | Spomenik palim borcima — Selevac<br>`selevac` | opis | 8 / 0 / 40 | — | — |
| 425 | Spomen-park — Sesvetski Kraljevec<br>`sesvetski-kraljevec-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Sesvetski_Kraljevec_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 426 | Spomen-groblje djece — Sisak (Viktorovac)<br>`sisak-djecje-groblje` | opis | 8 / 0 / 40 | — | — |
| 427 | Spomenik žrtvam — Slovenski Javornik<br>`slovenski-javornik` | opis, godina | 8 / 0 / 40 | — | — |
| 428 | Spomen-kosturnica boraca Romanije — Sokolac<br>`sokolac` | opis | 8 / 0 / 40 | [izvor](https://www.spomenicinob.info/sokolac) | [sredjivanje](../data/provere/sredjivanje.json#autori-dopuna-2026-10-20); [sredjivanje](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19) |
| 429 | Spomen-park — Sovljak<br>`sovljak-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Sovljak_%28Ub%29_-_Spomen_Park) | [odluke](../data/provere/odluke.json#priblizno-kompleksi-google); [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 430 | Spomenik „Sloboda” — Srbobran<br>`srbobran` | opis | 8 / 0 / 40 | — | — |
| 431 | Spomen-park na Menošu — Srpska Crnja<br>`srpska-crnja-spomen-park-u-ataru-naselja` | godina | 8 / 0 / 40 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=136) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 432 | Memorijalni kompleks „Nikodije Stojanović Tatko“ — Stara Božurna<br>`stara-bozurna-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Stara_Bo%C5%BEurna_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 433 | Spomenik palim borcima — Stari Grad<br>`stari-grad` | opis | 8 / 0 / 40 | — | — |
| 434 | Balada obešenih — Subotica (zgrada suda)<br>`subotica-courthouse` | opis | 8 / 0 / 40 | — | — |
| 435 | Spomen-park — Sutivan<br>`sutivan-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Sutivan_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-peti-paket-po-vaznosti-2026-10-21) |
| 436 | Spomenik „Susret kurira” — Šašinci<br>`sasinci` | opis | 8 / 0 / 40 | — | [odluke](../data/provere/odluke.json#popovic-zuma-pogresna-zaglavlja-i-skulpture) |
| 437 | Spomen-park — Šibošnica<br>`sibosnica-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/%C5%A0ibo%C5%A1nica_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomenicinob-redom-celic-2026-10-20); [odluke](../data/provere/odluke.json#tk-dvadeset-vaznijih-provera-2026-10-27) |
| 438 | Spomenik palim borcima NOB i žrtvama fašizma 1941-1945 — Tomići<br>`tomici` | opis | 8 / 0 / 40 | — | — |
| 439 | Spomenik revolucije — Trbovlje<br>`trbovlje` | opis | 8 / 0 / 40 | — | — |
| 440 | Spomenik palim borcima — Vela Luka<br>`vela-luka` | opis | 8 / 0 / 40 | — | — |
| 441 | Spomenik palim borcima i žrtvama fašističkog terora — Velika Grabovnica<br>`velika-grabovnica-spomenik-palim-borcima-i-zrtvama` | autor | 8 / 0 / 40 | [članak](https://sr.wikipedia.org/wiki/%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD%D0%B8%D0%BA_%D1%83_%D0%92%D0%B5%D0%BB%D0%B8%D0%BA%D0%BE%D1%98_%D0%93%D1%80%D0%B0%D0%B1%D0%BE%D0%B2%D0%BD%D0%B8%D1%86%D0%B8) | [odluke](../data/provere/odluke.json#zvanicna-evidencija-leskovac-sela-drugi-paket-2026-10-21); [odluke](../data/provere/odluke.json#zvanicna-evidencija-leskovac-sela-prvi-paket-2026-10-21) |
| 442 | Spomenik palim borcima — Velimlje<br>`velimlje` | opis, godina | 8 / 0 / 40 | — | — |
| 443 | Partizansko spomen-groblje — Verići<br>`verici` | opis | 8 / 0 / 40 | — | — |
| 444 | Spomenik palim borcima — Virovitica<br>`virovitica` | opis | 8 / 0 / 40 | — | — |
| 445 | Spomenik palim borcima NOB — Vlasenica<br>`vlasenica` | opis | 8 / 0 / 40 | — | — |
| 446 | Partizansko grobišče Vojščica — Vojsko<br>`vojsko` | opis | 8 / 0 / 40 | — | [odluke](../data/provere/odluke.json#commons-vojsko-groblje-2026-10-20) |
| 447 | Spomenik revoluciji — Vranje<br>`vranje` | opis | 8 / 0 / 40 | — | — |
| 448 | Nošenje ranjenika — Zagreb (Šalata)<br>`zagreb-nosenje-ranjenika` | opis | 8 / 0 / 40 | — | — |
| 450 | Спомен-парк на НОБ — Бистренци<br>`bistrenci-spomen-park-na-nob` | godina | 8 / 0 / 40 | [izvor](https://commons.wikimedia.org/wiki/File%3A%D0%A1%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD-%D0%BF%D0%B0%D1%80%D0%BA_%D0%B2%D0%BE_%D0%91%D0%B8%D1%81%D1%82%D1%80%D0%B5%D0%BD%D1%86%D0%B8.jpg) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 451 | Спомен-парк на НОБ — Бистрица<br>`bistrica-spomen-park-na-nob` | godina | 8 / 0 / 40 | [izvor](https://commons.wikimedia.org/wiki/File%3A%D0%9C%D0%B5%D0%BC%D0%BE%D1%80%D0%B8%D1%98%D0%B0%D0%BB%D0%B5%D0%BD_%D0%BF%D0%B0%D1%80%D0%BA_%D0%BD%D0%B0_%D0%9D%D0%9E%D0%91_%D0%B2%D0%BE_%D0%91%D0%B8%D1%81%D1%82%D1%80%D0%B8%D1%86%D0%B0_2.jpg) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 452 | Споменик на паднатите борци — Демир Хисар<br>`demir-hisar` | opis | 8 / 0 / 40 | — | [makedonija](../data/provere/makedonija.json#makedonija-paket3-2026-10-19) |
| 453 | Споменик на Револуцијата — Кавадарци<br>`kavadarci-revolution` | opis | 8 / 0 / 40 | — | — |
| 454 | Спомен парк Ваташа — Кавадарци<br>`kavadarci-spomen-park-vatasa` | godina | 8 / 0 / 40 | [izvor](https://www.openstreetmap.org/way/816538102) | [odluke](../data/provere/odluke.json#spomen-parkovi-treci-paket-po-vaznosti-2026-10-21) |
| 455 | Споменик на паднатите борци — Крива Паланка<br>`kriva-planaka` | opis | 8 / 0 / 40 | — | [makedonija](../data/provere/makedonija.json#makedonija-paket2-2026-10-19) |
| 456 | Мечкин Камен — Крушево<br>`krusevo-at-meckin-kamen` | opis | 8 / 0 / 40 | — | — |
| 457 | Стрелање — Леуново<br>`leunovo-strelanje` | opis, godina | 8 / 0 / 40 | [izvor](https://commons.wikimedia.org/wiki/File:Fusillade_Monument_in_Leunovo_(5).jpg) | — |
| 458 | Спомен-парк — Маврово<br>`mavrovo-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Mavrovo_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-sedmi-paket-22-zapisa-2026-10-21) |
| 459 | Споменик — Прилеп<br>`prilep-spomenik` | opis | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Prilep_-_Spomenik_Prvom_%C5%A0trajku_Duvanskih_Radnika_i_Duvanskim_Radnicima_Poginulim_u_NOB) | — |
| 460 | Спомен-парк — Стојаково<br>`stojakovo-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Stojakovo_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 461 | Спомен-парк — Три Чешми<br>`tri-cesmi-spomen-park` | godina | 8 / 0 / 40 | [izvor](https://www.xiwl.com/w/index.php/Tri_%C4%8Ce%C5%A1mi_-_Spomen_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 462 | Масакр во Беличица — Трница (Национален парк Маврово)<br>`trnica` | opis | 8 / 0 / 40 | — | — |
| 463 | Spomen-grobnica — Cačinci<br>`cacinci-spomen-grobnica` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=405) | — |
| 464 | Spomenik poginulim borcima — Donja Kupčina<br>`donja-kupcina-poginulim-borcima` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=323) | — |
| 465 | Spomen-grobnica petorice prvoboraca — Dunave<br>`dunave-spomen-grobnica-petorice-prvoboraca` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=71) | — |
| 466 | Spomen-kosturnica palih boraca — Margečan<br>`margecan-spomen-kosturnica-palih-boraca` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=274) | — |
| 467 | Kosturnica 42 pala borca i civilnih žrtava — Mikleuš<br>`mikleus-kosturnica-sa-spomenikom-na-pravoslavnom-g` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=289) | — |
| 468 | Spomenik palim borcima kraja — Pokupsko<br>`pokupsko-palim-borcima-kraja` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=336) | — |
| 469 | Spomenik s grobnicom boraca XII.divizije VI.korpusa — Ruševo<br>`rusevo-spomenik-s-grobnicom-boraca-xii-divizije-vi` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=191) | — |
| 470 | Grobnica sa spomenikom osloboditeljima i žrtvama — Semeljci<br>`semeljci-grobnica-sa-spomenikom-osloboditeljima-i` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=153) | — |
| 471 | Spomen-grob i spomenik Terezi Magdić — Sibinj<br>`sibinj-spomen-grob-i-spomenik-terezi-magdic` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=58) | — |
| 472 | Spomen-kosturnica palih boraca — Šemovci<br>`semovci-spomen-kosturnica-palih-boraca` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=110) | — |
| 473 | Spomenik palim borcima i civilnim žrtvama — Vinišće<br>`vinisce-palih-boraca-i-civilnih-zrtava` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=258) | — |
| 474 | Spomen-grobnica — Zeževica<br>`zezevica-spomen-grobnica` | opis, godina | 7 / 1 / 40 | [izvor](https://znaci.org/00003/736.php?broj=403) | — |
| 475 | Spomen-park — Banatski Despotovac<br>`banatski-despotovac-spomen-park` | godina | 8 / 0 / 39 | [izvor](https://commons.wikimedia.org/wiki/File:Banatski_Despotovac_spomenin_Narodnom_heroju_Dušanu_Ćubiću_okružen_zelenilom.jpg) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 476 | Memorijal poginulim borcima — Donja Kupčina<br>`donja-kupcina-spomenik-s-bistama-poginulih-boraca` | godina | 8 / 0 / 39 | [izvor](https://znaci.org/00003/736.php?broj=325) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 477 | Spomen-kompleks — Donji Vrbljani<br>`donji-vrbljani-spomen-kompleks` | godina | 8 / 0 / 39 | [izvor](https://www.spomenicinob.info/ribnik) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 478 | Spomen-park Jovana Šerbanovića — Ždrelo<br>`zdrelo-spomen-park-posvecen-jovanu-serbanovicu` | godina | 8 / 0 / 39 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=94) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 479 | Спомен-парк — Избишта<br>`izbista-spomen-park` | godina | 8 / 0 / 39 | [izvor](https://www.xiwl.com/w/index.php/Izbishta_-_Memorial_Park) | [odluke](../data/provere/odluke.json#spomen-parkovi-zavrsni-paket-21-i-novi-despotovac-2026-10-21) |
| 481 | Partizansko spomen-groblje — Lipljan<br>`lipljan-lipjani` | opis | 8 / 0 / 37 | — | — |
| 482 | Spomenik palim borcima — Paulin Dvor<br>`paulin-dvor` | opis | 8 / 0 / 37 | — | — |
| 483 | Spomen-dom Prvog mornaričkog odreda — Podgora<br>`podgora-muzej-prvog-mornarickog-odreda` | godina | 8 / 0 / 37 | [izvor](https://znaci.org/00003/920.pdf#page=225) | [odluke](../data/provere/odluke.json#lociranje-muzej-podgora-2026-10-18) |
| 484 | Muzej Trećeg zasjedanja ZAVNOH-a — Topusko<br>`topusko-3rd-session-zavnoh` | godina | 8 / 0 / 37 | — | — |
| 485 | Spomenik Vođeničkoj četi — Vođenica<br>`vodjenica` | autor | 8 / 0 / 37 | [članak](https://www.spomenikdatabase.org/vodjenica) | [odluke](../data/provere/odluke.json#spomenicinob-redom-bosanskipetrovac-2026-10-20) |
| 487 | Спомен-куќа на Кочо Рацин — Велес<br>`veles-spomen-kukja-na-koco-racin` | godina | 5 / 2 / 37 | [članak](https://mk.wikipedia.org/wiki/Спомен-куќа_на_Кочо_Рацин) | — |
| 488 | Spomen-muzej ASNOM-a — Prohor Pčinjski<br>`prohor-pcinjski-memorijalni-muzej-asnom` | godina | 8 / 0 / 36 | [izvor](https://znaci.org/00003/920.pdf#page=401) | [odluke](../data/provere/odluke.json#lociranje-asnom-memorijalni-muzej-prohor-pcinjski-2026-10-18) |
| 489 | Spomen-dom boraca NOB i omladine — Kumrovec<br>`kumrovec` | opis | 6 / 1 / 36 | [izvor](https://znaci.org/00003/920.pdf#page=201) | — |
| 490 | Spominski relief ustreljenim talcem — Celje<br>`celje-spominski-relief-ustreljenim-talcem` | opis | 7 / 0 / 35 | [izvor](https://partizanstvo.si/sl/podrobno/partizanskispomenik/7780/) | [odluke](../data/provere/odluke.json#vrsta-reljef-iz-naziva-2026-10-20) |
| 491 | Partizansko groblje — Čakalovac<br>`cakalovac-partizansko-groblje` | opis | 7 / 0 / 35 | [izvor](https://www.spomenicinob.info/maglaj) | [odluke](../data/provere/odluke.json#xiwl-bez-lokacije-na-mapu) |
| 492 | Spomenik palim žrtvama fašističkog terora — Grgurevci<br>`grgurevci` | autor | 7 / 0 / 35 | [članak](https://skulptura-hronologijaizlaganja.rs/spomenik-palim-zrtvama-fasistickog-terora-grgurevci/) | [izvori](../data/provere/izvori.json#skulptura-hronologija-2026-10-18); još 2 paketa |
| 493 | Partizansko groblje — Kneževo<br>`knezevo-partizansko-groblje` | opis | 7 / 0 / 35 | [izvor](https://www.spomenicinob.info/knezevo) | [odluke](../data/provere/odluke.json#xiwl-bez-lokacije-na-mapu) |
| 494 | Partizansko groblje — Naseobina Lišnja<br>`naseobina-lisnja-partizansko-groblje` | opis | 7 / 0 / 35 | [izvor](https://www.spomenicinob.info/prnjavor) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno) |
| 495 | Partizansko groblje — Veliki Radić<br>`veliki-radic-partizansko-groblje` | opis | 7 / 0 / 35 | [izvor](https://www.spomenicinob.info/bosanskakrupa) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno) |
| 496 | Spomen-reljef — Bihać<br>`bihac-spomen-reljef` | opis | 7 / 0 / 34 | [izvor](https://www.spomenicinob.info/bihac) | [odluke](../data/provere/odluke.json#vrsta-reljef-iz-naziva-2026-10-20) |
| 497 | Partizanska nekropola na brdu Čabrat — Đakovica<br>`djakovica-gjakova-partisan-necropolis-on` | opis | 7 / 0 / 32 | — | — |
| 498 | Spominska hiša ustanovnega kongresa KPS na Čebinah — Čebine<br>`slovene-com-party-museum` | opis, godina | 5 / 1 / 31 | [izvor](https://www.culture.si/en/Memorial_House_of_the_Founding_Congress_of_the_Communist_Party_of_Slovenia_in_%C4%8Cebine) | — |
| 499 | Spomen-dom — Dabovići<br>`dabovici-spomen-dom` | opis | 5 / 1 / 31 | [izvor](https://www.spomenikdatabase.org/_files/ugd/e73a14_0bc2984a2f72446b9f40641ff26a558f.pdf#page=60) | — |
| 500 | Memorijalni muzej Ivana Gorana Kovačića — Lukovdol<br>`lukovdol-memorijalni-muzej-ivana-gorana-kovacica` | godina | 5 / 1 / 31 | [izvor](https://www.openstreetmap.org/way/333577471) | — |
| 501 | Javerškova domačija — Podsreda<br>`podsreda-javerskova-domacija` | opis | 5 / 1 / 31 | [izvor](https://www.openstreetmap.org/way/1221559573) | — |
| 502 | Spomen-dom i spomen-muzej na Stevanskim livadama — Sikole<br>`sikole-spomen-dom-i-spomen-muzej-na-stevanskim-liv` | opis, godina | 5 / 1 / 31 | [izvor](https://commons.wikimedia.org/wiki/File%3ASpomen_dom_na_Stevanskim_livadama.jpg) | — |
| 503 | Меморијален музеј „Кузман Јосифоски-Питу“ — Прилеп<br>`prilep-memorijalen-muzej-kuzman-josifoski-pitu` | godina | 5 / 1 / 31 | [izvor](https://www.openstreetmap.org/way/1143774305) | — |
| 504 | Reljef Koste Nađa — Petrovaradin<br>`petrovaradin-reljef-koste-nadja` | autor | 6 / 0 / 30 | [članak](https://radiogornjigrad.blog/2022/09/21/kosta-nad-petrovaradin/) | [odluke](../data/provere/odluke.json#petrovaradin-reljef-koste-nadja-2026-11-09) |
| 505 | Spomen-kuća — Gornje Lopiže<br>`gornje-lopize-spomen-kuca` | opis, godina | 5 / 1 / 30 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=57) | — |
| 506 | Spomen-kuća — Kolovrat<br>`kolovrat-spomen-kuca` | opis, godina | 5 / 1 / 30 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=107) | — |
| 507 | Spomen-kuća u kojoj je rođen Milan Blagojević — Natalinci<br>`natalinci-spomen-kuca-u-kojoj-je-rodjen-milan-blag` | opis, godina | 5 / 1 / 30 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=121) | — |
| 508 | Spomen-kuća — Turija<br>`turija-spomen-kuca` | opis, godina | 5 / 1 / 30 | [izvor](https://afterart.files.wordpress.com/2017/05/spomenici-narodnooslobodilacke-borbe-i-revolucije-sr-srbije-1941-45_popovic-zuma.pdf#page=141) | — |
| 509 | Kuća Nurije Pozderca — Cazin<br>`cazin-kuca-nurije-pozderca` | godina | 5 / 0 / 25 | [izvor](https://www.spomenicinob.info/cazin) | [odluke](../data/provere/odluke.json#kuca-nurije-pozderca-stanje); [odluke](../data/provere/odluke.json#prepreke-sa-poznatim-objektom); još 1 paketa |
| 510 | Spomen-dom Pazin — Pazin<br>`pazin` | opis | 5 / 0 / 25 | — | — |
| 511 | Spomen-dom „Boro i Ramiz” — Priština<br>`pristina-prishtine-spomen-dom-boro` | opis | 5 / 0 / 25 | — | — |
| 512 | Spomen-muzej u kući Sekule i Desanke Bojinović — Robaje<br>`robaje-spomen-muzej-u-kuci-sekule-i-desanke-bojino` | opis | 5 / 0 / 25 | [izvor](https://znaci.org/00003/920.pdf#page=421) | [odluke](../data/provere/odluke.json#priblizno-xiwl-zbirno) |
| 513 | Spomen-kuća NOR-a — Sakar<br>`sakar-spomen-kuca-nor-a` | opis, godina | 5 / 0 / 25 | — | — |
| 514 | Spomen-muzej Prvog majevičkog partizanskog odreda — Vukosavci<br>`vukosavci-spomen-muzej-prvog-majevickog-partizansk` | godina | 5 / 0 / 25 | [izvor](https://znaci.org/00003/920.pdf#page=441) | [odluke](../data/provere/odluke.json#priblizno-muzeji); [sredjivanje](../data/provere/sredjivanje.json#naslovi-sredjivanje-2026-10-20) |
| 515 | Spomen-kuća Josipa Broza Tita — Drače<br>`drace-boraviste-josipa-broza-tita` | godina | 5 / 0 / 24 | [izvor](https://www.spomenicinob.info/foca) | [odluke](../data/provere/odluke.json#bosna-sistemska-provera-muzeji-i-memorijalne-kuce-2026-10-20) |
| 516 | Spomen-kuća Vrhovnog štaba i Tita — Plahovići<br>`plahovici-spomen-ploca-boravku-vrhovnog-staba-i-ti` | godina | 5 / 0 / 24 | [izvor](https://www.spomenicinob.info/kladanj) | [odluke](../data/provere/odluke.json#kladanj-datumi-i-autori-fotografija-2026-10-21); [odluke](../data/provere/odluke.json#kladanj-zivinice-deset-zapisa-2026-10-21); još 1 paketa |
| 517 | Spomen-soba partizanske bolnice — Teočak<br>`teocak-partizanska-bolnica` | godina | 5 / 0 / 24 | [izvor](https://www.spomenicinob.info/bihac) | [odluke](../data/provere/odluke.json#spomenicinob-redom-bihac-2026-10-20) |

## Autori

- **Ostaci pogrešnog prepisa u polju autora**, proveriti izvorni red: `bast-borcima-i-civilnim-zrtvama` i `vinkovacki-banovci-borcima-i-civilnim-zrtvama` („poginulim“), `strosinci-poginulim-borcima-proboja-na-srijemskom` („i“), `komic-spomenik-palim-borcima-i-zrtvama-fasizma` („■palim“), `velika-mlaka-borcima` („ipoginulim“), `cacinci-spomen-grobnica` („autentično“).
- **Puna imena:** [preostali zapisi sa nepotpunim autorima](../data/provere/sredjivanje.json#autori-puna-imena-2026-10-19). Ne širiti automatski `D. Nikolić`, `N. Janković`, `S. Stojanović`, `M. Tomić`, `M. Vuković` i `A. Vasiljević`. Prezime Gaiser u Markovcima nije razrešeno; podatak za ptujsku grobnicu sa obeliskom ne prenositi na zapis sa drugim oblikom spomenika.
- **Makedonija:** Boris Kačulački, ne Kačuljački. Radovan Rađenović je u knjizi Ratko. U Dabnici je Dimo Todorovski autor originala, a Sašo Poposki replike iz 2019. U Kočanima 1977. je završetak, a 1981. otkrivanje. [Drugi](../data/provere/makedonija.json#makedonija-paket2-2026-10-19) i [treći paket](../data/provere/makedonija.json#makedonija-paket3-2026-10-19).
- **Bez članka na Vikipediji** (ne tražiti ponovo bez novog izvora): Ante Kuduz, Belizar Bahorić, Lenko Pleština, Marijan Burger, Mirko Ostoja, Vuko Bombardelli i još desetak autora.
- **Sporni parovi autor–delo:** Erzelj (Svetinino delo je 2 km od našeg), Repče/Trebnje, Domžale 1975, Kovor, Rečica ob Savinji, Topola, Jesenice 1960, Našice, Grobnica herojev u Ljubljani (Mihevc ili Ravnikar), Kragujevac („Otpora i slobode“, „Crvena zastava“), Đurđevo, Božurnja, Podgradci i Križe. Na Žabljaku nije nezavisno potvrđeno Stankovićevo koautorstvo.
- Wikidata dela poznatih autora već su pregledana; nisu dala nova NOB dela.

## Godine

- **Registracija ili objava iz godine Y** dokazuje samo postojanje do tada, pa se upisuje „pre Y+1“. [Pregledanih 50 kandidata](../data/provere/sredjivanje.json#godine-paket50-2026-10-19) preskočiti bez novog dokaza.
- **Akademski izvor ima prednost** (odluka korisnika): tako su usklađeni Zlatibor 1962, Novi Kneževac 1965, Prijepolje 1954, Stara Pazova 1949, dedinjski „Poziv na ustanak“ 1949. i Raška (Nandor Glid, 1955). [Hronologija skulpture](../data/provere/izvori.json#skulptura-hronologija-2026-10-18).
- **Najpre razrešiti identitet:** Wiki česma „Međuvršje 2“ opisom vodi na Prokop kod Milićevaca. Dve piramide u Stevanovcu nisu uparene sa registrom. Ploča na Crvenim Prlima ne datira prikazanu rezbarenu skulpturu. U Bežđeđu, Lušcu, Tomislavgradu, Teočaku i Vukovskom ne mešati datum ploče, prethodnika ili zamene sa trenutnim objektom.
- Godine sa FB stranice za Danilovgrad (1963), Momišiće (1976) i Jasikovac (1972) ne preuzimati: jači izvori daju 1959, 1979 i 1977.
- **Otvoreno:** Kraljevo 1955/1959; Stolice, početak memorijalizacije pre uređenja 1980/1981.

## Nerazrešene veze u BiH

Slična posveta, godina ili zajednički centar sela nisu dovoljni za spajanje. Arhivirani objekat vraća se samo uz potvrdu da postoji. Ostali slučajevi su u poljima `otvoreno`, `dilema` i `dileme` odluka `spomenicinob-*`.

- **Banja Luka:** obuhvat školskog memorijala iz 1961. kod PMF-a; dve ploče Miloradu Umjenoviću u Gornjem Pervanu (1953/1971); kosturnica iz 1961. i grobnica iz 1988. u Ljubljenici.
- **Bijeljina:** grobnica 48 boraca u Puharama i zapis u Novom naselju; dva obeležja u Donjem Dragaljevcu.
- **Bileća:** dve rodne ploče Mire Popare u Fatnici; ploča iz 1962. kod Korićke jame. Obeležje na jami nije kosturnica u Koritima.
- **Bosanska Krupa:** spomenici Gornjih Petrovića; dve Safetove biste; stara i zamenska rodna ploča Dušana Košutića.
- **Bosanski Petrovac:** godina „Porodice“ Olge Jančić (1950, 1955, 1958 ili 1970); dva porodična obeležja na Galini; Zdeni Do/Gorinčani.
- **Bugojno i okolina:** Vileši, dva groba u Poriču i odlivci Bušatlijine biste.
- **Goražde i okolina:** dve biste Hasana Kikića, dve ploče NOO i Ostojina skulptura (1961 ili 1978).
- **Gradiška:** tačka biste Stevana Dukića u Rogoljama; dve ploče Bereka; delovi Turjaka; stariji unosi Mašića; Ustanak 1982. ili 1984. U Srednjoj Jurkovici knjiga ima zamenjene fotografije na str. 90/91: spomenik je iz 1982, ploča iz 1973.
- **Zavidovići:** autorstvo zamenskog spomenika.

## Popović-Žuma: sporni unosi

Izdvojeni tekst knjige meša susedne stupce i zaglavlja, pa mesto i autora proveriti na skenu strane. Dokazi: `popovic-zuma-str40-pomesani-unosi`, `popovic-zuma-pogresna-zaglavlja-i-skulpture`, `popovic-zuma-logicka-pretraga-sumnjivih`.

- Otvoreno uparivanje: Mladenovac (selo) i Markovac iz 1963, Vrdnik i Martinci. U Markovcu izvor razlikuje dva obeležja kod škole.
- Otvorena lokacija: beleg Emilu Šulentiću (samo opština Bogatić) i česma na Pašinoj ravni u Zarožju.
- Kod Beograda su otvoreni Deč, Belegiš, Vučak, Zvečka i Vodanj (`dopuna-okolina-beograda-obod-2026-12-22`).

## Spomen-parkovi

- Parkovi i pojedinačna dela razdvojeni su u Boriku, Jajincima, Dotrščini, Danici, Beloj Crkvi, Šubićevcu i Crnoj Ćupriji. Grahovo ostaje jedna Živkovićeva celina.
- Otvoreno: tačka „Vješala“ u Danici nije potvrđena (zapis stoji kod „Izvidnice“); Rajčetićev lokvanj u Crnoj Ćupriji nema lokaciju; Brdo mira i Jadovno imaju nejasan identitet slike i tačke.

## Muzeji

- Nije potvrđeno da li se danas mogu obići pojedini enterijeri (Bihać, Kolašin).

## Posvete

- Kad nema članka, `posveta` je kratak tekst; postojeće povezane posvete se ne zamenjuju tekstom. Naziv jedinice po heroju nije posveta tom heroju.
- Odbačena uparivanja: drugi Kovačič umesto Ivana Gorana Kovačića, slična slovenačka imena, istoimene ili drugačije numerisane jedinice, posvete susednih obeležja. Bakićev „Poziv na ustanak“ ne dobija automatski posvetu ustanku.
- Bez odgovarajućeg članka (ne tražiti ponovo bez novog izvora): neodređena divizija „Garibaldi“, Primorsko-goranska brigada bez broja, 9. makedonska brigada, Dragačevski bataljon, „XIV Brigata Trieste“, Kokrški, Loški, Škofjeloški i Kamniški odred, čete i VDV.
- Van obuhvata: Spomen-dom Razlovečkog ustanka (1876), „Ikarus“ u Novoj Gorici (Edvard Rusjan), grobnica civila iz Prvog svetskog rata u Blažuju i spomen-grobnica u Trnovcu (1878).
