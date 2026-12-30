# Što više slobodnih slika

Kako do slobodnih slika uz što manje zahteva: od gotovih spiskova fotografija ka našim spomenicima, a ne spomenik po spomenik.

**Stanje:** 📋 čeka · 🔄 u toku · ✅ gotovo · ⛔ blokirano

| # | ID | Korak | Zahtevi | Stanje |
|---|---|---|---|---|
| 1 | [S-03](#s-03) | Slobodne slike za čuvene i važne spomenike | po predmetu | 🔄 |
| 2 | [S-01](#s-01) | Poznati kandidati sa Commons-a, po važnosti | po jedan | ⛔ |
| 3 | [S-04](#s-04) | Ostali spomenici, zbirno | po izvoru | 📋 |
| 4 | [S-02](#s-02) | Zamena loših slobodnih slika čuvenih spomenika | po predmetu | 📋 |

Važnost određuje red rada, a među kandidatima istog prioriteta prvo se koriste izvori koji traže manje zahteva. Posao je gotov kad su poznati izvori iscrpljeni (korisnik, 2026-12-29).

## Kako tražimo

Lestvica izvora, izbor po državi, sito pre svake sličice, zaobilazni putevi i budžet zahteva su u [veštini](../.claude/skills/spomenici-slike/references/kako-trazimo.md).

## Pravila

- **Najpre slobodna slika za čuvene i važne spomenike** (korisnik, 2026-12-30). Po važnosti idu čuveni, važni, pa ostali. Unutar svakog nivoa prvo idu zapisi bez slike, pa oni sa privremenom slikom. Zamena privremene slike važnog spomenika ima prednost nad prvom slikom za manje važan spomenik.
- **Izbor ture.** `python -I alati/red.py slike` daje kandidate i postojeće tragove. Alatka trenutno na vrh stavlja zapise bez slike, pa pri izboru ture primeni redosled važnosti iz plana. Prelazak na ostale ima smisla kad za čuvene i važne nema dostupnog novog traga. Slobodne slike slabog kvaliteta dolaze na red posle dopune pokrivenosti.
- **Slobodna slika** je ona sa CC licencom, CC0 ili u javnom dobru, potvrđenom na strani same fotografije ili publikacije. Slike sa oznakom NC ili ND računaju se u pokrivenost, ali ih potpuno slobodna zamenjuje kad se usput nađe.
- **Sve neslobodne slike su privremene** (korisnik, 2026-12-29): uzimaju se samo za spomenik bez slike, po [pravilu za neslobodne slike](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md#izbor-i-upis), i menja ih samo slobodna. Slika sa zaštićenim žigom uklanja se i bez zamene.
- **Commons je zatvoren dok ga korisnik ne otvori:** otvara se nalogom za određen broj sličica. Tura od 20, sa pauzom od 10 s, prolazi bez odbijanja. Kad ga otvori, važi: samo poznati kandidati, samo `alati/slobodne_slike.py` ([veština](../.claude/skills/spomenici-slike/SKILL.md)), do prvog odbijanja.
- **Google mape nisu deo ovog plana:** privremene fotografije posetilaca uzima [prolaz kroz Google mape](../.claude/skills/spomenici-zetva/SKILL.md), zajedno sa linkom i lokacijom.
- Mapillary traži nalog i dodaje svoj logo uz sliku, pa za njega prvo treba odluka korisnika.
- Već iscrpljeni izvori za ovu pretragu su Panoramax, Openverse, KartaView, Google filter za CC licence, Europeana, Geograph i YouTube.
- Bez pogleda na sliku nema upisa. Upisi idu pod bravom, po [AGENTS.md](../AGENTS.md#upis-zajedničkih-podataka), a posle svakog se rade provere navedene tamo.
- Spiskovi i brojevi se čitaju iz podataka. Završen korak se briše; kad su svi gotovi, brišu se ovaj dokument, `data/provere/kandidati-slika.json` i stavka u README-u.

## Koraci

Kandidati za S-01 su u `data/provere/kandidati-slika.json`. Za svaku turu izaberi ih po važnosti spomenika.

<a id="s-01"></a>

### S-01 · Poznati kandidati, po jedna sličica

- **Sledeća Commons tura čeka odobrenje.** Po odobrenju iz postojećeg spiska prvo odaberi fajlove za čuvene i važne spomenike bez slobodne slike. Preuzmi jednu sličicu po odabranom kandidatu, do veličine odobrene ture i dnevne granice iz alatke. Jedna slika može da razreši više sličnih kandidata iz istog mesta.
- **Pogledani parovi** koji ne valjaju upisuju se u `data/provere/pogledane-slike.json`, preko polja `odbijeno` u poslu za `upisi`.
- **Gotovo kad:** `spomenici` je prazan, a svaki kandidat upisan ili odbijen sa razlogom.

<a id="s-03"></a>

### S-03 · Slobodne slike za čuvene i važne spomenike

- **Ture po deset** biraj među čuvenim i važnim spomenicima bez prihvaćene licence. Prvo biraj čuvene sa izglednim tragom, pa važne. Trag može biti ispravljena tačka, novi naziv ili dosad nepregledan izvor.
- **Poznati slučajevi** u toj grupi obuhvataju uklonjene slike sa žigom (odluke `uklonjene-slike-sa-zigom-2026-12-29` i `pregled-slika-na-zig-2026-12-29`), predmete sa poljem `privremena` i slike sa CCN Images, za koje je potrebna pisana saglasnost. Za privremenu sliku najpre proveri licencu postojećeg kadra, pa traži drugi kadar ako treba.
- **Kad slike nema:** u `fotografije-otvoreno` (`data/provere/fotografije.json`) upisati pregledane izvore i datum, a kad su pregledani svi i `uslov`, pa spomenik ispada iz reda.
- **Posle zamene privremene slike** iz `fotografije-otvoreno` se briše `privremena`, zajedno sa rečenicom o problematičnoj slici.
- **Gotovo kad** svaki čuveni i važni spomenik ima slobodnu sliku ili zabeležen ishod svih dostupnih tragova.

<a id="s-04"></a>

### S-04 · Ostali spomenici, zbirno

- **Red dolazi kad za čuvene i važne više nema dostupnih tragova.** Ostale spomenike, uključujući obeležja, biste, groblja i česme, obradi zbirno po autoru, mestu ili sajtu.
- **Biste** se traže po imenu ličnosti i po nazivu škole ili ustanove, jer fajl često nosi samo ime zgrade.
- **Slike istog autora ili sajta** traže se zajedno; Nenad Glišić neke svoje slike objavljuje i na Commons-u. Za obe biste u Novom Priboju i njihovu celinu dovoljna je jedna slika.
- **Gotovo kad:** poznati izvori su iscrpljeni, a preostali spomenici imaju `uslov`.

<a id="s-02"></a>

### S-02 · Zamena loših slobodnih slika čuvenih spomenika

- **Spisak** (korisnik, 2026-12-30): čuveni spomenici čija je postojeća slobodna fotografija lošeg kvaliteta.
- **Šta:** kandidat se poredi sa našom slikom uporedo; menja se samo kad je vidno bolji (ceo spomenik, svetlo, oštrina, kadar) i slobodan.
- **Izabrani Commons fajlovi** za najslabije slike su u `data/izvori/evidencija.json`, uz Commons.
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
