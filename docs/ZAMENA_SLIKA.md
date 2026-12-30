# Što više slobodnih slika

Kako do slobodnih slika uz što manje zahteva: od gotovih spiskova fotografija ka našim spomenicima, a ne spomenik po spomenik.

**Stanje:** 📋 čeka · 🔄 u toku · ✅ gotovo · ⛔ blokirano

| # | ID | Korak | Zahtevi | Stanje |
|---|---|---|---|---|
| 1 | [S-01](#s-01) | Poznati kandidati sa Commons-a, po jedna sličica | po jedan | ⛔ |
| 2 | [S-09](#s-09) | Proba javnog spiska Flickr-Geo | nekoliko | ⛔ |
| 3 | [S-03](#s-03) | Čuveni i važni, pojedinačno | po predmetu | 🔄 |
| 4 | [S-04](#s-04) | Obeležja, biste, groblja i česme | samo zbirno | 📋 |
| 5 | [S-02](#s-02) | Zamena loših slobodnih slika čuvenih spomenika | po predmetu | 📋 |

Koraci idu od jeftinijeg ka skupljem, a unutar svakog važi prioritet iz pravila. Potpuna pokrivenost je ideal, a ne uslov (korisnik, 2026-12-29): posao je gotov kad su poznati izvori iscrpljeni.

## Kako tražimo

Lestvica izvora, izbor po državi, sito pre svake sličice, zaobilazni putevi i budžet zahteva su u [veštini](../.claude/skills/spomenici-slike/references/kako-trazimo.md).

## Pravila

- **Prioritet fotografija** (korisnik, 2026-12-30) ide ovim redom:
  1. spomenici bez slike;
  2. spomenici sa slikom bez potvrđene slobodne licence;
  3. spomenici sa slobodnom slikom lošeg kvaliteta.

  U svakoj grupi prvo idu čuveni, pa važni, pa ostali. Za prve dve grupe koristi `python -I alati/red.py slike`.
- **Slobodna slika** je ona sa CC licencom, CC0 ili u javnom dobru, potvrđenom na strani same fotografije ili publikacije. Slike sa oznakom NC ili ND računaju se u pokrivenost, ali ih potpuno slobodna zamenjuje kad se usput nađe.
- **Sve neslobodne slike su privremene** (korisnik, 2026-12-29): uzimaju se samo za spomenik bez slike, po [pravilu za neslobodne slike](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md#izbor-i-upis), i menja ih samo slobodna. Slika sa zaštićenim žigom uklanja se i bez zamene.
- **Commons je zatvoren dok ga korisnik ne otvori:** otvara se nalogom za određen broj sličica. Tura od 20, sa pauzom od 10 s, prolazi bez odbijanja. Kad ga otvori, važi: samo poznati kandidati, samo `alati/slobodne_slike.py` ([veština](../.claude/skills/spomenici-slike/SKILL.md)), do prvog odbijanja.
- **Google mape nisu deo ovog plana:** privremene fotografije posetilaca uzima [prolaz kroz Google mape](../.claude/skills/spomenici-zetva/SKILL.md), zajedno sa linkom i lokacijom.
- Bez pogleda na sliku nema upisa. Upisi idu pod bravom, po [AGENTS.md](../AGENTS.md#upis-zajedničkih-podataka), a posle svakog se rade provere navedene tamo.
- Spiskovi i brojevi se čitaju iz podataka. Završen korak se briše; kad su svi gotovi, brišu se ovaj dokument, `data/provere/kandidati-slika.json` i stavka u README-u.

## Koraci

Kandidati za S-01 su u `data/provere/kandidati-slika.json`, poređani redom rada.

<a id="s-01"></a>

### S-01 · Poznati kandidati, po jedna sličica

- **Čeka Commons:** preostali kandidati su svi odatle, sa već pročitanim licencama za najvažnije. Kad ga korisnik ponovo otvori, uzima se po jedna sličica, do dnevne granice iz alatke. Grupa nejasnih spomenika istog mesta gleda se jednom slikom za sve.
- **Pogledani parovi** koji ne valjaju upisuju se u `data/provere/pogledane-slike.json`, preko polja `odbijeno` u poslu za `upisi`.
- **Gotovo kad:** `spomenici` je prazan, a svaki kandidat upisan ili odbijen sa razlogom.

<a id="s-09"></a>

### S-09 · Proba javnog spiska Flickr-Geo

- **Šta:** jedan deo spiska Flickr slika sa tačkom; čitač formata Parquet se instalira tek uz korisnikov pristanak.
- **Nastavlja se ako** procena za našu oblast daje bar 50 novih slobodnih slika.
- **Bez korisnikove odluke se ne otvara** Mapillary: traži nalog i svoj logo uz sliku.
- **Ne probati ponovo:** Panoramax, Openverse, KartaView, Google filter za CC licence, Europeana, Geograph, YouTube.
- **Gotovo kad:** ishod je u `data/izvori/evidencija.json`.

<a id="s-03"></a>

### S-03 · Čuveni i važni, pojedinačno

- **Ture po deset** iz `red.py slike`, prvo bez slike, pa sa neslobodnom. Uzima se samo predmet sa novim tragom: ispravljena tačka, novi naziv ili izvor koji nije pregledan.
- **Prvo su poznati slučajevi:** uklonjene slike sa žigom (odluke `uklonjene-slike-sa-zigom-2026-12-29` i `pregled-slika-na-zig-2026-12-29`), predmeti sa poljem `privremena`, pa slike sa CCN Images, koji traži pisanu saglasnost.
- **Kad slike nema:** u `fotografije-otvoreno` (`data/provere/fotografije.json`) upisati pregledane izvore i datum, a kad su pregledani svi i `uslov`, pa spomenik ispada iz reda.
- **Posle zamene privremene slike** iz `fotografije-otvoreno` se briše `privremena`, zajedno sa rečenicom o problematičnoj slici.
- **Gotovo kad:** u redu nema čuvenog ni važnog spomenika bez slobodne slike i bez beleške o pregledanim izvorima.

<a id="s-04"></a>

### S-04 · Obeležja, biste, groblja i česme

- **Samo zbirno:** ovi spomenici dobijaju slike iz koraka iznad; pojedinačno se ne traže.
- **Biste** se traže po imenu ličnosti i po nazivu škole ili ustanove, jer fajl često nosi samo ime zgrade.
- **Slike istog autora ili sajta** traže se zajedno; Nenad Glišić neke svoje slike objavljuje i na Commons-u. Za obe biste u Novom Priboju i njihovu celinu dovoljna je jedna slika.
- **Gotovo kad:** poznati izvori su iscrpljeni, a preostali spomenici imaju `uslov`.

<a id="s-02"></a>

### S-02 · Zamena loših slobodnih slika čuvenih spomenika

- **Spisak** (korisnik, 2026-12-30): čuveni spomenici čija je postojeća slobodna fotografija lošeg kvaliteta.
- **Šta:** kandidat se poredi sa našom slikom uporedo; menja se samo kad je vidno bolji (ceo spomenik, svetlo, oštrina, kadar) i slobodan.
- **Izabrani Commons fajlovi** za najslabije slike su u `data/izvori/evidencija.json`, uz Commons. Poređenje sa Knöki popisom je završeno.
- **Provereni izvori:**
  - **Donald Niebyl / Spomenik Database** nudi fotografije Podgarića, Petrove Gore, Ilirske Bistrice, Obadovog Brijega i Ostre u visokoj rezoluciji za članke i druge publikacije, uz potpis `Donald Niebyl/Spomenik Database`. Za prikaz na mapi proveriti obuhvat dozvole kod autora. [Press kit](https://www.spomenikdatabase.org/press-info) · [Kontakt](https://www.spomenikdatabase.org/contact-me)
  - **Đorđe Tomić / Fotokratija**, **CC BY-SA 4.0**: [Avala](https://commons.wikimedia.org/wiki/File:Avala,_Spomenik_Neznanom_Junaku_2023_%C2%A9.jpg) · [Staro sajmište](https://commons.wikimedia.org/wiki/File:BGD_Staro_sajmiste_spomenik_foto_Djordje_Tomic_%C2%A9.jpg)
  - **Michael Kötter** dopušta nekomercijalnu upotrebu većine fotografija uz potpis; za Tjentište je potvrđena **CC BY-NC-SA 2.0**. [Profil autora](https://www.flickr.com/people/cmdrcord/) · [Tjentište](https://www.flickr.com/photos/cmdrcord/15302374700)
  - **Petar Milošević i Sándor Bordás:** [Jasenovac](https://commons.wikimedia.org/wiki/File:Logor_Jasenovac.JPG) (**CC BY-SA 4.0**) i [Petrova Gora](https://commons.wikimedia.org/wiki/File:19.08.2010._Petrova_Gora_-_panoramio.jpg) (**CC BY-SA 3.0**). Milošević navodi da bi cenio obaveštenje o upotrebi van Vikipedije.
- **Gotovo kad:** za svaki je najbolja nađena slobodna slika upisana ili je zabeleženo da je naša bolja.

## Rizici

| Rizik | Zaštita |
|---|---|
| Commons uvede blokadu, pa staje ceo projekat | kopija umesto Commons-a, dnevna granica, prekid na prvi 429 |
| Slika drugog spomenika u istom mestu; to je najčešća greška | sito, pa natpis, oblik ili tačka; bez potvrde se ne upisuje |
| Kopija je nepotpuna ili kasni | nula pogodaka nije dokaz da slike nema |
| Tuđa slika objavljena kao svoja | proveriti žig i ostale slike tog autora |
| Drugi agent menja iste zapise | brava i poređenje sa očekivanim starim potpisom |
