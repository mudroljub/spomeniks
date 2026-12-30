# Što više slobodnih slika

Potpuna pokrivenost slobodnim slikama je ideal kome težimo, a ne uslov: 100% nije realno (korisnik, 2026-12-29). Posao je gotov kad su poznati izvori iscrpljeni, prvo za važnije spomenike.

**Stanje:** 📋 čeka · 🔄 u toku · ✅ gotovo · ⛔ blokirano

| # | ID | Korak | Stanje |
|---|---|---|---|
| 1 | [S-03](#s-03) | Čuveni i važni bez slike ili sa neslobodnom slikom | 🔄 |
| 2 | [S-01](#s-01) | Skupno uparivanje već poznatih slobodnih slika | ⛔ |
| 3 | [S-04](#s-04) | Obeležja, biste, groblja i česme | 📋 |
| 4 | [S-02](#s-02) | Zamena loših slobodnih slika čuvenih spomenika | 📋 |

## Pravila

- **Prioritet fotografija** (korisnik, 2026-12-30) ide ovim redom
  1. Spomenici bez slike.
  2. Spomenici sa slikom bez potvrđene slobodne licence.
  3. Spomenici sa slobodnom slikom lošeg kvaliteta.
  U svakoj grupi prvo idu čuveni, pa važni, pa ostali. Za prve dve grupe koristi `python -I alati/red.py slike`. Usput se uzima ono što izađe iz istog upita.
- **Slobodna slika** je ona sa CC licencom, CC0 ili u javnom dobru, potvrđenom na strani same fotografije. Slike sa oznakom NC ili ND računaju se u pokrivenost, ali ih potpuno slobodna zamenjuje kad se usput nađe.
- **Sve neslobodne slike su privremene** (korisnik, 2026-12-29), jednako sa Flickr-a, Imgura i drugih sajtova: uzimaju se samo za spomenik bez slike, kad potraga za slobodnom ne uspe, po [pravilu za neslobodne slike](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md#izbor-i-upis). Ostaju dok se ne nađe slobodna i nikad se ne menjaju drugom neslobodnom, ni boljom. Bez zamene se uklanja samo slika sa zaštićenim žigom, po pravilu za žig na istom mestu.
- **Commons je zatvoren do novog naloga korisnika:** 2026-12-30 je dva puta odbio zahtev (429), drugi put već posle 18 sličica, pa mu se ne šalje ništa, ni sličice. Kad ga korisnik ponovo otvori, tura je najviše desetak sličica dnevno i traje do prvog odbijanja; dozvoljeni su pojedinačni fajlovi i čitanje spiskova kategorija (naziv, opis, autor i licenca, bez slika). Samo kroz `alati/slobodne_slike.py`, sa njenim pauzama, po [veštini za slobodne slike](../.claude/skills/spomenici-slike/SKILL.md), bez novih skripti i ručnih upita.
- **Zahtevi se štede** (korisnik, 2026-12-29): kategorija se čita jednom, u isti sačuvan skup, a preuzimaju se samo sličice izglednih kandidata i nikad dvaput. Ono čega nema u kategorijama, i sve sa Flickr-a, traži se preko Google-a kao posrednika, pa se alatka poziva samo za nađene fajlove.
- **Google mape nisu deo ovog plana:** privremene fotografije posetilaca uzima [prolaz kroz Google mape](../.claude/skills/spomenici-zetva/SKILL.md), zajedno sa linkom i lokacijom, da se isto mesto ne otvara dva puta. Ovaj plan traži samo slobodne slike koje će ih zameniti.
- Upisi idu pod bravom, po [AGENTS.md](../AGENTS.md#upis-zajedničkih-podataka); posle svakog se rade provere navedene tamo.
- Spiskovi i brojevi se čitaju iz podataka i alata, ne prepisuju se ovde. Završen korak se briše; kad su svi gotovi, brišu se ovaj dokument i njegova stavka u README-u.

## Postupak za svaki spomenik

Važi za S-02, S-03 i S-04.

- **Izvori** se pregledaju ovim redom:
  1. linkovi u `data/provere/` i `data/izvori/` i ranije sačuvani skupovi slika (`skup.json` u privremenim folderima, najveći ima oko 3.200 slika sa autorom i licencom);
  2. Commons: Google pretraga po mestu i nazivu, ograničena na `commons.wikimedia.org`, pa za nađen fajl `slobodne_slike.py skupi <skup.json> --naslov "<naziv fajla>"`, ili `skupi <skup.json> "<kategorija spomenika>"`, i `pregled`;
  3. Partizanstvo (CC BY 4.0), za Sloveniju i Hrvatsku, po [postupku za galeriju](../.claude/skills/spomenici-zetva/references/pretrage-i-fotografije.md#partizanstvo-zbirni-sloj-pa-pojedinačni-opis);
  4. Flickr: Google pretraga ograničena na `flickr.com`, pa `node alati/flickr.mjs <skup.json> foto <autor>/<id>` samo za izabrane, jer bez pročitane licence upis nije moguć;
  5. fajlovi samo na sr, sh, hr, bs, mk i sl Vikipediji, preko Google-a; same Vikipedije su odbile zahteve, pa se ne pitaju do korisnikovog naloga.
- **Izbor:** pregledaju se izgledni kandidati iz tekućeg izvora. Natpis, oblik ili tačka snimka potvrđuju da je to baš taj spomenik. Izabere se najbolja potvrđena slobodna slika. Na sledeći izvor prelazi se ako takve slike nema.
- **Upis:** Commons i Flickr preko `slobodne_slike.py upisi`, uz tačan `ishod` u odluci, a za postojeću sliku i `"zameni": true`; ostalo pod bravom, sa autorom, licencom i linkom na stranu fotografije.
- **Kad je nema:** u `fotografije-otvoreno` (`data/provere/fotografije.json`) upisati pregledane izvore i datum, a kad su pregledani svi i `uslov` („nov izvor slika“), pa spomenik ispada iz reda dok se ne pojavi nova slika.

## Koraci

<a id="s-01"></a>

### S-01 · Skupno uparivanje već poznatih slobodnih slika

- **Šta ostaje:** Commons fajlovi zapisani uz spomenike u `fotografije-otvoreno` („nepregledani su …“), kad korisnik ponovo otvori Commons. Sačuvani skupovi, Partizanstvo, Flickr popis Knöki i spiskovi Commons kategorija su upareni i ne ponavljaju se; stanje je u `data/izvori/evidencija.json`.
- **Pregled kandidata** prati prioritet fotografija iz pravila. Predmeti kojima je slika uklonjena pripadaju grupi bez slike.
- **Gotovo kad:** svaki uparen kandidat je pogledan i upisan ili odbijen, a pregledani izvori su u `data/izvori/evidencija.json`.

<a id="s-02"></a>

### S-02 · Zamena loših slobodnih slika čuvenih spomenika

- **Spisak** (korisnik, 2026-12-30): čuveni spomenici čija je postojeća slobodna fotografija lošeg kvaliteta. Ovaj pregled dolazi posle spomenika bez slike i spomenika sa neslobodnom slikom.
- **Šta:** postupak iznad, sa više naziva u pretrazi (domaći, engleski, ime autora dela). Kandidat se poredi sa našom slikom uporedo; menja se samo kad je vidno bolji (ceo spomenik, svetlo, oštrina, kadar) i slobodan.
- **Provereni izvori za pregled u S-02**
  - **Donald Niebyl / Spomenik Database** nudi fotografije Podgarića, Petrove Gore, Ilirske Bistrice, Obadovog Brijega i Ostre u visokoj rezoluciji za članke i druge publikacije, uz potpis `Donald Niebyl/Spomenik Database`. Za prikaz na mapi proveriti obuhvat dozvole kod autora. [Press kit](https://www.spomenikdatabase.org/press-info) · [Kontakt](https://www.spomenikdatabase.org/contact-me)
  - **Đorđe Tomić / Fotokratija** objavio je fotografije spomenika Neznanom junaku na Avali i Starog sajmišta pod licencom **CC BY-SA 4.0**. [Avala](https://commons.wikimedia.org/wiki/File:Avala,_Spomenik_Neznanom_Junaku_2023_%C2%A9.jpg) · [Staro sajmište](https://commons.wikimedia.org/wiki/File:BGD_Staro_sajmiste_spomenik_foto_Djordje_Tomic_%C2%A9.jpg)
  - **Michael Kötter** dopušta nekomercijalnu upotrebu većine svojih fotografija uz potpis. Za fotografiju Tjentišta potvrđena je licenca **CC BY-NC-SA 2.0**. [Profil autora](https://www.flickr.com/people/cmdrcord/) · [Tjentište](https://www.flickr.com/photos/cmdrcord/15302374700)
  - **Petar Milošević i Sándor Bordás** imaju licencirane fotografije Kamenog cveta u Jasenovcu (**CC BY-SA 4.0**) i spomenika na Petrovoj Gori (**CC BY-SA 3.0**). Milošević navodi da bi cenio obaveštenje o upotrebi van Vikipedije. [Jasenovac](https://commons.wikimedia.org/wiki/File:Logor_Jasenovac.JPG) · [Petrova Gora](https://commons.wikimedia.org/wiki/File:19.08.2010._Petrova_Gora_-_panoramio.jpg)
- **Šta ostaje:** poređenje sa Knöki popisom je završeno (odluke `slobodne-slike-flickr-cuveni-2026-12-30` i `cuveni-uporedjeni-nasa-slika-bolja-2026-12-30`). Commons fajlovi izabrani za naše najslabije slike čuvenih zapisani su u `data/izvori/evidencija.json`, uz Commons, i čekaju da se Commons otvori.
- **Gotovo kad:** za svaki je najbolja nađena slobodna slika upisana ili je zabeleženo da je naša bolja.

<a id="s-03"></a>

### S-03 · Čuveni i važni spomenici bez slike ili sa neslobodnom slikom

- **Prvo bez slike**, pa sa neslobodnom slikom. Unutar svake grupe prvo idu čuveni, pa važni.
- **Među poznatim slučajevima** su:
  - bez slike, iz odluka `uklonjene-slike-sa-zigom-2026-12-29` i `pregled-slika-na-zig-2026-12-29` (Krnica, Badžula, Plavno, Han Pijesak, Rohalj baze, Rotimlja);
  - sa poljem `privremena` u `fotografije-otvoreno`, među njima Ulcinj, Travnik, Pula, Bihać i Kaštel Kambelovac.
- **Ture po deset** biraju se iz `red.py slike` prema prioritetu fotografija. U drugu grupu spadaju i privremene slike sa Imgura. Posle svake ture upisuju se i proveravaju ishodi.
- **Posle zamene privremene slike:** iz `fotografije-otvoreno` se briše `privremena`, zajedno sa rečenicom o problematičnoj slici.
- **Gotovo kad:** u redu nema čuvenog ni važnog spomenika bez slobodne slike i bez beleške o pregledanim izvorima.

<a id="s-04"></a>

### S-04 · Obeležja, biste, groblja i česme

- **Prvo bez slike**, pa sa neslobodnom slikom, kao u S-03. Slike istog autora ili sajta traže se zajedno (N. Glišić, SOinfo, NKD, Bljesak.info); Nenad Glišić neke svoje slike objavljuje i na Commons-u, pod slobodnom licencom. Za obe biste u Novom Priboju i njihovu celinu dovoljna je jedna slika. Za seoske česme istočne Srbije slobodne slike verovatno nema.
- **Zatim ostali**, grupisani po izvoru sadašnje slike i po opštini. Potpis i link menjaju se skupno za fotografije za koje je potvrđeno da ih izvor pokriva slobodnom licencom. Ako izvor ima mešovite licence, licenca se proverava za svaku fotografiju pre izmene.
- **Biste** se traže po imenu ličnosti u kategorijama narodnih heroja, a ne po mestu.
- **Gotovo kad:** poznati izvori su iscrpljeni, a preostali spomenici imaju `uslov`.

## Rizici

| Rizik | Posledica | Zaštita |
|---|---|---|
| Commons uvede blokadu (429) | staje ceo projekat, ne samo ovaj plan | samo alatka i njene pauze; prekid na prvi 429 |
| Slična fotografija drugog spomenika | pogrešna slika na mapi | potvrda natpisom, oblikom ili tačkom; bez nje se ne upisuje |
| Flickr korisnik okačio tuđu sliku kao svoju | lažno slobodna slika | proveriti žig i ostale slike tog autora |
| Drugi agent istovremeno menja iste zapise | izgubljena izmena | brava i poređenje sa očekivanim starim potpisom |
