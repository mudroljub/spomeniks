# Zajednički rad u projektu Spomeniks

Svaku odluku o podacima i aplikaciji meri iskustvom putnika (korisnik, 2026-10-20): mapa ne sme da ga vodi ka nečemu što ne može da nađe ili što mu ništa ne znači. Poznat i značajan spomenik sa tačnom lokacijom ostaje na mapi i kad je uklonjen, sa stanjem (npr. spomenik prvom partizanskom tenku u Kraljevu); sitni i neodređeni zapisi bez vrednosti za putnika čuvaju se u `data/van-mape/arhiva.json`.

**Dovoljna preciznost lokacije** (korisnik, 9.11.2026): ako je potvrđeno da se spomenik nalazi u konkretnom lociranom malom parku, to je dovoljno za preciznu lokaciju bez `priblizno`; nije potrebno potvrditi pojedinačno podnožje. Merilo je da putnik u tom prostoru lako pronađe spomenik. Za velike parkove poput Šumarica sam položaj parka nije dovoljan: potrebna je uža lokacija. Ne uvodi proizvoljan prag površine ili udaljenosti.

**Evidencija rada** (korisnik, 9.11.2026): ne praviti novi `TODO.md` za pakete provera. Stanje i ishode upisivati u postojeće JSON evidencije koje ispisuje `alati/red.py` (otvorena pitanja u `data/provere/slucajevi.json`, upozorenja koja se ne rešavaju u `data/provere/upozorenja.json`, obrađenost izvora u `data/izvori/evidencija.json`), a pojedinačne dokaze u postojećoj evidenciji provera; u `docs/` ostaju samo pravila; završeni paket ne ostavljati kao budući posao.

**Prioritet lociranja** (korisnik, 9.11.2026): važnost i šansu nalaženja ocenjuj zajedno, uz prednost spomenika nad bistama; iz spiska bez lokacije prvo se traže statue i spomenici (korisnik, 27.12.2026). Prvo biraj izgledne važnije spomenike, memorijalne celine i statue prema projektnoj važnosti, a unutar te grupe konkretan dokaz i verovatnoću uspeha. Ne prelazi na paket bisti samo zato što je lakši dok postoje izgledni važniji predmeti. Predmet bez novog traga ne ponavljaj unedogled; tada pređi na sledeći smislen kandidat. Biste se mogu usput dopuniti iz istog izvora.

**Ture lociranja** (korisnik, 9.11.2026): radi u turama od po 10 predmeta, izabranih prema važnosti i šansi nalaženja. Deset znači deset pregledanih predmeta, ne deset obaveznih uspeha: za svaki sačuvaj potvrđenu izmenu ili obrazložen nerešen ishod, pa proveri i prijavi celu turu. Ne završavaj turu nakon prva dva ili tri lakša slučaja.

**Mreža znanja, prvo lokalno** (korisnik, 30.12.2026): ljudi, jedinice, događaji i organizacije kojima su posvećeni naši spomenici, sa datumima, kratkim opisom, člancima i međusobnim vezama, čuvaju se u `data/izvori/znanje.json`. Pre traženja na mreži pitaj `python -I alati/znanje.py <ime>`: daje i naše spomenike te ličnosti, jedinice ili događaja. Ono što se sa mreže jednom preuzme ostaje u projektu, da se isti zahtev ne ponavlja: stavku koje nema dodaje `python -I alati/znanje.py dopuni Q…`. Pravila su u [autorima i posvetama](.claude/skills/spomenici-zetva/references/autori-i-posvete.md#mreža-znanja).

**Promenljiva vrednost stoji na jednom mestu** (korisnik, 2027-01-01): broj ili spisak koji određuje kod ili fajl sa podacima (poeni, pragovi, dužine, pauze, redosled polja, broj stavki) u dokumentima i skilovima se ne ponavlja, nego se navodi ime konstante ili link. Izuzetak je tabela koju alat sam upisuje iz koda, kao poeni u `docs/BODOVANJE.md`; ona se ne menja ručno. Pravilo koje ne postoji u kodu piše se u jednom dokumentu, a ostali vode na njega.

**Izrazi iz razgovora** (celina, prozor, žetva, „izbaci“…) objašnjeni su u [pojmovniku](docs/POJMOVNIK.md).

## Raspored podataka

U `data/` su samo fajlovi koje aplikacija učitava i njihovi tipovi. Sve ostalo ide u podfoldere: podaci van mape (arhiva i bez lokacije) u `data/van-mape/`, odakle aplikacija učitava samo spisak bez lokacije, za filter po lokaciji, izvori u `data/izvori/`, knjige u `data/knjige/`, a provere i beleške u `data/provere/`.

## Podela posla

- Pre izmene proveri `git status`, važeće tipove u `data/tipovi.d.ts` i pravila u `.claude/skills/spomenici-zetva/references/standard.md`.
- Ako radi više agenata, podelite izvore, ID-jeve ili fajlove. Istraživanje i pripremu izmena radite nezavisno; za zajedničke JSON fajlove prednost ima jedan dogovoreni agent koji upisuje rezultate.
- Promenu strukture podataka radi jedan agent; ostali sačekaju završetak pre upisa i zatim ponovo pročitaju tipove i alat za zapis. Ne vraćaj uklonjena polja iz starih skripti.
- Ne prepisuj, ne formatiraj i ne vraćaj tuđe izmene. Zajedničke dokumente ponovo pročitaj neposredno pre male, ciljane izmene. Ne resetuj i ne čisti radni direktorijum radi uklanjanja tuđeg rada.

## Upis zajedničkih podataka

Koristi `alati/zapis.py`. Zaključaj **ceo ciklus čitanje–izmena–upis**, ne samo završni upis:

```python
from zapis import zakljucani_podaci, ucitaj_bazu, sacuvaj_bazu

# Istraživanje, preuzimanje i obradu slika završi pre zaključavanja.
with zakljucani_podaci():
    spomenici = ucitaj_bazu()
    zapis = next(s for s in spomenici if s['id'] == ciljni_id)
    # Uporedi sa vrednošću na kojoj je zasnovana pripremljena izmena.
    if zapis.get('autor') != ocekivani_autor:
        raise RuntimeError('Zapis je promenjen; ponovo proveri predloženu izmenu.')
    zapis['autor'] = novi_autor
    sacuvaj_bazu(spomenici)
```

- Fajlove mape (`data/spomenici-istaknuti.json`, `data/spomenici-ostali.json`) nikad ne čitaj direktno (`json.load`, `JSON.parse`): u njima su samo polja za crtanje mape, a autor, godina, opis, posveta, natpis, linkovi, potpis slike i engleski naziv su u `data/detalji.json`, `data/natpisi.json` i `data/prevodi-en.json`, a engleski opis u `data/opisi-en.json`. Ceo zapis daju samo `ucitaj_bazu()` (u Node-u `ucitajBazu()` iz `alati/baza.mjs`), a `sacuvaj_bazu()` ga sam ponovo razdvaja.
- Za spisak bez lokacije koristi `ucitaj_bez_lokacije()` i `sacuvaj_bez_lokacije()`, a za arhivu `ucitaj_arhivu()` i `sacuvaj_arhivu()`, u istom bloku. Pri prebacivanju između spiskova drži jednu bravu preko oba čitanja i oba upisa.
- Pripremljene izmene veži za ID i očekivane stare vrednosti polja koja menjaš. Ako je vrednost promenjena ili zapis nestao, preskoči konflikt i ponovo ga istraži; ne prepisuj ga automatski.
- Ne čuvaj ceo spisak učitan tokom ranijeg istraživanja. Ponovo ga učitaj unutar brave i primeni samo nameravane izmene.
- Ostale zajedničke JSON fajlove takođe čitaj i menjaj unutar `zakljucani_podaci()`, a piši pomoću `upisi_json()`. Ne piši direktno preko `open(..., 'w')` ili `json.dump`.
- Pojedinačni pozivi funkcija za čuvanje automatski zaključavaju upis, ali sami ne štite od stare kopije pročitane pre zaključavanja. Brava ne sprečava direktne upise drugim alatima i ne važi između različitih checkouta ili računara.
- Ne drži bravu tokom mrežnih zahteva, obrade slika, čekanja odgovora korisnika ili testova. Posle isteka čekanja ne briši fajl brave; pokušaj ponovo sa svežim podacima. OS oslobađa bravu pri završetku ili padu procesa.
- Zamena pojedinačnog JSON fajla je atomarna; više povezanih fajlova nije jedna transakcija. Posle prekida proveri integritet pre nastavka.

## Provera

U razvoju (`devMode` u `src/utils/podesavanja.js`) ne pravi se novo izdanje: ne pokreći `node alati/otisak.mjs`; otisak se računa samo pred objavu (README, OBJAVLJIVANJE; opis u `docs/ALATI.md`).

Posle upisa proveri sopstvene ID-jeve i izmenjena polja i pokreni `python -I -B alati/integritet.py` i `git diff --check`. Za izmene koda ili alata za zapis pokreni `node testovi/pokreni.mjs` (unit i integracija); za promene interfejsa i `node testovi/pokreni.mjs e2e`. Svi e2e testovi traju oko minut i po, pa posle svake male izmene pokreni samo one za izmenjeni deo (`node testovi/pokreni.mjs e2e pretraga`, po delu naziva testa), a sve jednom, na kraju većeg posla.
