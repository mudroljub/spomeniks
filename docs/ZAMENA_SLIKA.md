# Prelazak na slobodne slike

Zamena slika nepoznatog porekla i slika sa tuđim žigom slobodnim fotografijama.

**Stanje:** 📋 čeka · 🔄 u toku · ✅ gotovo · ⛔ blokirano

| # | ID | Korak | Stanje |
|---|---|---|---|
| 1 | [S-01](#s-01) | Imgur kao izvor | ✅ |
| 2 | [S-02](#s-02) | Ukloniti nađene slike sa žigom | ✅ |
| 3 | [S-03](#s-03) | Alatke da vide Imgur slike kao slike za zamenu | ✅ |
| 4 | [S-04](#s-04) | Zamene za uklonjene slike | 🔄 |
| 5 | [S-05](#s-05) | Zamene za Imgur slike | ✅ |
| 6 | [S-06](#s-06) | Pregled ostalih slika bez licence na žig | ⛔ čeka O-1 |

| # | ID | Odluka korisnika | Predlog | Razlog |
|---|---|---|---|---|
| 1 | O-1 | Pregledati na žig i ostale slike bez slobodne licence | da, posle S-04 | Na žig su pregledane samo slike sa starim potpisom „Wikimedia Commons“; ostalih je oko 3.000. |

## Obim

- **Ulazi:** slike sa potpisom „Imgur“ i slike sa tuđim žigom ili potpisom na samoj fotografiji.
- **Ne ulazi:** zamena Google slika i slika sa blogova, iz knjiga i sa lokalnih sajtova. Za njih i dalje važe [pravila za fotografije](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md), osim ako S-06 na njima nađe žig.
- **Slobodna slika** je ona sa CC licencom, CC0 ili u javnom dobru, potvrđenom na strani same fotografije.
- **Flickr i bez slobodne licence** (korisnik, 2026-12-29): kad slobodne slike nema, uzima se fotografija sa Flickr-a, sa autorom i linkom, po [pravilu za Flickr](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md#izbor-i-upis).
- **Commons je dozvoljen za ovaj plan** (korisnik, 2026-12-29), ali samo po [veštini za slobodne slike](../.claude/skills/spomenici-slike/SKILL.md): isključivo kroz `alati/slobodne_slike.py`, sa njenim pauzama, bez novih skripti i ručnih upita. Na prvi odgovor 429 rad ka Commons-u staje i javlja se korisniku; ponovo se počinje samo na njegov nalog.
- **Zahtevi se štede** (korisnik, 2026-12-29): i na Commons-u i na Flickr-u slika se prvo traži preko Google-a, kao posrednika. Alatka se zatim poziva samo za nađene fajlove, radi autora, licence i preuzimanja, i nikad dvaput za isti fajl. Kategorija se čita samo kad je Google nađe i kad je posvećena baš tom spomeniku; šire kategorije se ne obilaze.

## Kako se radi

- Korake redom radi jedan agent. Sledeći korak počinje na korisnikov nalog.
- Korak je gotov kad je ispunjeno „Gotovo kad“. Tada se menja stanje u tabeli; spiskovi i brojevi se ne prepisuju ovde, nego se čitaju iz podataka i alata.
- Upisi idu pod bravom, po [AGENTS.md](../AGENTS.md#upis-zajedničkih-podataka). Preuzimanje i obrada slika završavaju se pre zaključavanja.
- Posle svakog upisa: `python -I -B alati/integritet.py`, `node testovi/pokreni.mjs` i `git diff --check`.
- Procene trajanja nema: zavisi od pauza prema spoljnim sajtovima i od toga koliko zamena postoji.
- Kad su svi koraci gotovi, brišu se ovaj dokument i njegova stavka u README-u.

## Koraci

Kod je proveren na komitu `100a51cb`.

<a id="s-01"></a>

### S-01 · Imgur kao izvor

- **Urađeno:** nedokazan potpis „Wikimedia Commons“, ili prazan, zamenjen je potpisom „Imgur“ i proverenim linkom. Spisak i stari potpisi su u `data/provere/odluke.json`, odluka `imgur-izvor-fotografija-2026-12-29`.

<a id="s-02"></a>

### S-02 · Ukloniti nađene slike sa žigom

- **Spisak:** `ids` iz odluke `pogresan-potpis-commons-2026-12-29`, bez `vrbas` (slobodna licenca) i `drca-vrhnika` (nema žiga), uz `kumrovec` i `podgorica-mausoleum-partisans` (odsečen tuđi potpis). Ukupno 22.
- **Šta:**
  1. U jednoj bravi iz svakog zapisa ukloniti `slika`, `slikaOdnos`, `slikaPotpis` i `slikaIzvor`, a stare vrednosti upisati u `pre` nove odluke `uklonjene-slike-sa-zigom`. Zapis kome se potpis u međuvremenu promenio preskočiti i ponovo pogledati.
  2. Posle upisa obrisati `slike/spomenici/<id>.webp` i `slike/male/<id>.webp`.
  3. U pravila za fotografije, odeljak „Izbor i upis“, dodati: slika sa tuđim žigom se ne objavljuje, ni kad je žig isečen, a spomenik do zamene ostaje bez slike.
- **Izuzetak:** šest slika iz odluke `vracene-slike-sa-potpisom-autora-2026-12-29` vraćeno je po nalogu korisnika, neisečeno i sa imenom autora ili sajta; slobodna slika ih zamenjuje čim se nađe.
- **Gotovo kad:** nijedan od ostalih 16 zapisa nema uklonjenu sliku, njihova oba fajla su obrisana, `integritet.py` ne prijavljuje „slika koju niko ne koristi“, a [Kumrovec](http://localhost:8000/#kumrovec) se otvara bez slike i bez praznog okvira.
- **Paziti:**
  - Slika nosi jedan bod ocene (`alati/bodovanje.py:134`), pa ocene ovih spomenika padaju za jedan. `podgorica-mausoleum-partisans` i `otesevo` i dalje ostaju čuveni.
  - Sa javnog sajta slike nestaju tek posle objave, a u istoriji projekta na GitHubu ostaju.

<a id="s-03"></a>

### S-03 · Alatke da vide Imgur slike kao slike za zamenu

- **Zašto:** obe alatke sada preskaču spomenik koji već ima sliku, pa Imgur slike ne bi ušle u red.
- **Šta:**
  1. `alati/red.py`, `red_slika`: potpis „Imgur“ računati kao privremenu sliku. Izostaviti spomenik koji u `fotografije-otvoreno` ima `uslov`.
  2. `alati/slobodne_slike.py`, `upari` (red 163): preskakati samo spomenike čija slika nije sa Imgura.
  3. Uslov „slika sa Imgura“ napisati na jednom mestu, koje koriste obe alatke.
- **Gotovo kad:** `python -I alati/red.py slike --broj 1000` ispisuje i Imgur slike kao „slobodna slika“ i uklonjene kao „slika“, a novi testovi u `testovi/integracija/` pokrivaju oba uslova i padaju bez izmene.

<a id="s-04"></a>

### S-04 · Zamene za uklonjene slike

- **Šta:** za svaki spomenik iz S-02 proći izvore ovim redom i stati kod prve dobre slobodne slike:
  1. linkovi u `data/provere/` i `data/izvori/` i ranije sačuvani skupovi slika (`skup.json` u privremenim folderima, najveći ima oko 3.200 slika sa autorom i licencom);
  2. Commons: Google pretraga po mestu i nazivu, ograničena na `commons.wikimedia.org`, pa za nađen fajl `slobodne_slike.py skupi <skup.json> --naslov "<naziv fajla>"`, ili `skupi <skup.json> "<kategorija spomenika>"`, i `pregled`;
  3. Partizanstvo (CC BY 4.0), za Sloveniju i Hrvatsku, po [postupku za galeriju](../.claude/skills/spomenici-zetva/references/pretrage-i-fotografije.md#partizanstvo-zbirni-sloj-pa-pojedinačni-opis);
  4. Flickr: Google pretraga ograničena na `flickr.com`, pa `node alati/flickr.mjs <skup.json> foto <autor>/<id>` samo za izabrane, jer bez pročitane licence upis nije moguć;
  5. fajlovi samo na sr, sh, hr, bs, mk i sl Vikipediji, pretragom sa prefiksom `local:`.
- **Izbor:** natpis, oblik ili tačka snimka potvrđuju da je to baš taj spomenik. Bira se najbolja slika, ne prva.
- **Upis:** Commons i Flickr preko `slobodne_slike.py upisi`, uz tačan `ishod` u odluci; ostalo pod bravom, sa autorom, licencom i linkom na stranu fotografije.
- **Kad je nema:** u `fotografije-otvoreno` upisati pregledane izvore i datum, a kad su pregledani svi izvori i `uslov` („nov izvor slika“), pa spomenik ispada iz reda.
- **Gotovo kad:** svaki od 22 spomenika ima slobodnu sliku, sliku sa Flickr-a, vraćenu sliku iz S-02 ili takvu belešku.

<a id="s-05"></a>

### S-05 · Zamene za Imgur slike

- **Redosled:** prvo čuveni spomenici, pa slike sa tragovima snimka ekrana (`gornje-caradje`, `godinje`, `brestanica`, `kupresko-polje`, `prijedor-partisan-cemetery`), pa ostale redom iz `red.py slike`.
- **Šta:** izvori, izbor i upis su isti kao u S-04, ali se sačuvani skupovi i spisak Partizanstva uparuju sa svim spomenicima odjednom. Zatim se nazivi fajlova uzimaju iz članaka i spiskova „Списак споменика НОБ у …“ (sr) i „Popis antifašističkih spomenika …“ (hr) na Vikipediji, a podaci za njih opcijom `skupi --fajl`, po 50 u zahtevu. Isto se koriste engleski spiskovi i Commons kategorije posvećene jednom spomeniku. Preko Google-a se traže samo oni koji posle toga ostanu bez zamene.
- **Ishod za svaku sliku:**

  | Nađeno | Upis |
  |---|---|
  | ista fotografija, slobodna | slika ostaje, menjaju se potpis i link |
  | druga slobodna fotografija istog stanja | zamenjuje Imgur sliku (`"zameni": true`) |
  | nema slobodne, ali ima na Flickr-u | zamenjuje Imgur sliku, uz potpis „Autor, Flickr“ i link |
  | samo autor, bez slobodne licence, na drugom sajtu | „Autor, izvor“ i link; u `fotografije-otvoreno` polje `privremena` sa tim potpisom, da ostane u redu |
  | ništa | Imgur slika ostaje |

- **Gotovo kad:** nađene zamene su upisane, a pregledani izvori su u `data/izvori/evidencija.json`. Imgur slika sme da ostane tamo gde zamene nema (korisnik, 2026-12-29); posebna beleška za svaku nije potrebna.

<a id="s-06"></a>

### S-06 · Pregled ostalih slika bez licence na žig

- **Uslov:** odobrena O-1.
- **Šta:** napraviti preglede po 36 slika za sve sa potpisom bez slobodne licence, uvećati sumnjive i nađene ukloniti kao u S-02, pa im tražiti zamenu kao u S-04.
- **Trošak:** oko 85 pregleda, najskuplji korak plana po potrošnji.
- **Gotovo kad:** svi pregledi su pogledani, a nijedna objavljena slika nema tuđi žig, osim onih koje je korisnik odobrio.

## Rizici

| Rizik | Posledica | Zaštita |
|---|---|---|
| Commons uvede blokadu (429) | staje ceo projekat, ne samo ovaj plan | samo alatka i njene pauze; prekid na prvi 429 |
| Slična fotografija drugog spomenika | pogrešna slika na mapi | potvrda natpisom, oblikom ili tačkom; bez nje se ne upisuje |
| Flickr korisnik okačio tuđu sliku kao svoju | lažno slobodna slika | proveriti žig i ostale slike tog autora |
| Drugi agent istovremeno menja iste zapise | izgubljena izmena | brava i poređenje sa očekivanim starim potpisom |
