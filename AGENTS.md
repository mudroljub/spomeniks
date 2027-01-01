# Zajednički rad u projektu Spomeniks

Svaku odluku o podacima i aplikaciji meri iskustvom putnika (korisnik, 2026-10-20): mapa ne sme da ga vodi ka nečemu što ne može da nađe ili što mu ništa ne znači.

## Gde šta piše

Svako pravilo stoji na jednom mestu, a ostali dokumenti vode na njega.

| Pitanje | Dokument |
| --- | --- |
| šta ulazi u projekat, polja, vrste, stanje, opis | [standard zapisa](.claude/skills/spomenici-zetva/references/standard.md) |
| kad je lokacija dovoljno precizna, prioritet i ture lociranja | [lociranje](.claude/skills/spomenici-zetva/references/lociranje.md) |
| duplikati, srušeni i uklonjeni; mapa, spisak bez lokacije ili arhiva | [duplikati i stanje](.claude/skills/spomenici-zetva/references/duplikati-i-stanje.md) |
| ljudi, jedinice i događaji: posvete, autori, mreža znanja | [autori i posvete](.claude/skills/spomenici-zetva/references/autori-i-posvete.md) |
| zahtevi ka serverima i šta se radi sa nalazom | [skil žetve](.claude/skills/spomenici-zetva/SKILL.md) |
| nazivi spomenika i tura, prevodi | [skil za nazive](.claude/skills/spomenici-nazivi/SKILL.md) |
| traženje i upis slika | [skil za slike](.claude/skills/spomenici-slike/SKILL.md) |
| pretraga na mreži za jedan spomenik bez tačke | [lociranje na mreži](.claude/skills/spomenici-lociranje-online/SKILL.md) |
| provera posle izmene | [skil provere](.claude/skills/spomenici-provera/SKILL.md) |
| alati i testovi | [ALATI.md](docs/ALATI.md) |
| izvori: prioriteti i evidencija | [IZVORI.md](docs/IZVORI.md) |
| ocena i raspored ikonica | [BODOVANJE.md](docs/BODOVANJE.md) |
| objava i rad bez interneta; Android | [OBJAVLJIVANJE.md](docs/OBJAVLJIVANJE.md), [ANDROID_APLIKACIJA.md](docs/ANDROID_APLIKACIJA.md) |
| izrazi i kratki nalozi iz razgovora (celina, žetva, „izbaci“…) | [pojmovnik](docs/POJMOVNIK.md) |

## Dokumenti i evidencija

- **U `docs/` i skilovima su samo pravila** (korisnik, 2026-11-09). Stanje i ishodi idu u postojeće JSON evidencije koje ispisuje `alati/red.py`: otvorena pitanja u `data/provere/slucajevi.json`, upozorenja koja se ne rešavaju u `data/provere/upozorenja.json`, obrađenost izvora u `data/izvori/evidencija.json`, a dokazi u ostale fajlove iz [`data/provere/`](data/provere/README.md). Ne pravi se novi `TODO.md` za pakete provera, a završen paket se ne ostavlja kao budući posao.
- **Promenljiva vrednost stoji na jednom mestu** (korisnik, 2027-01-01): broj ili spisak koji određuje kod ili fajl sa podacima (poeni, pragovi, dužine, pauze, redosled polja, broj stavki) u dokumentima i skilovima se ne ponavlja, nego se navodi ime konstante ili link. Izuzetak je tabela koju alat sam upisuje iz koda, kao poeni u `docs/BODOVANJE.md`; ona se ne menja ručno.
- **Prvo lokalno** (korisnik, 2026-12-30): pre traženja na mreži pitaj [ono što projekat već ima](.claude/skills/spomenici-zetva/SKILL.md#šta-već-imamo), a za ličnost, jedinicu ili događaj `python -I alati/znanje.py <ime>`. Što se sa mreže jednom preuzme ostaje u projektu, da se isti zahtev ne ponavlja.
- **Plan** za veći posao je privremen dokument u `docs/`. Kad je posao gotov, pravila prelaze na stalno mesto, a plan se briše.
- Naziv dokumenta prati njegov naslov; pri promeni ažuriraj veze.

## Raspored podataka

U `data/` su samo fajlovi koje aplikacija učitava i njihovi tipovi. Sve ostalo ide u podfoldere: podaci van mape (arhiva i bez lokacije) u `data/van-mape/`, odakle aplikacija učitava samo spisak bez lokacije, za filter po lokaciji, izvori u `data/izvori/`, knjige u `data/knjige/`, a provere i beleške u `data/provere/`.

## Podela posla

- Pre izmene proveri `git status`, važeće tipove u `data/tipovi.d.ts` i pravila u [standardu](.claude/skills/spomenici-zetva/references/standard.md).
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

U razvoju (`devMode` u `src/utils/podesavanja.js`) ne pravi se novo izdanje: ne pokreći `npm run izdanje` ni `node alati/otisak.mjs`; otisak se računa samo [pred objavu](docs/OBJAVLJIVANJE.md).

Posle upisa proveri sopstvene ID-jeve i izmenjena polja i pokreni `python -I -B alati/integritet.py` i `git diff --check`. Za izmene koda ili alata za zapis pokreni `node testovi/pokreni.mjs` (unit i integracija); za promene interfejsa i `node testovi/pokreni.mjs e2e`. Svi e2e testovi traju oko minut i po, pa posle svake male izmene pokreni samo one za izmenjeni deo (`node testovi/pokreni.mjs e2e pretraga`, po delu naziva testa), a sve jednom, na kraju većeg posla.
