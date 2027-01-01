# Plan: strana posvete

Red „Posvećeno“ vidi se uvek kad je posveta poznata, a ime vodi na stranu osobe, jedinice ili događaja: naslov, uvod i slika sa Vikipedije, spomenici na mapi i njihov spisak, isto kao kod autora. Plan nije sproveden. Kad se sprovede, pravila prelaze u [standard](../.claude/skills/spomenici-zetva/references/standard.md) i [pojmovnik](POJMOVNIK.md), a ovaj fajl se briše.

| # | Korak | Status |
| --- | --- | --- |
| 1 | [Zajednička strana za autora i posvetu](#1-zajednička-strana) | 📋 TODO |
| 2 | [Strana posvete](#2-strana-posvete) | 📋 TODO |
| 3 | [Red i linkovi u prozoru](#3-prozor-spomenika) | 📋 TODO |
| 4 | [Opisi bez ponavljanja](#4-opisi) | 📋 TODO |
| 5 | [Pravila i provera](#5-pravila-i-provera) | 📋 TODO |

## Polazišta

Izmereno 1. 1. 2027, mapa i spisak bez lokacije zajedno:

- 3.180 spomenika ima posvetu povezanu sa člankom. Kod 1.644 red se danas ne vidi, jer imaju opis.
- 628 ima posvetu samo kao tekst, bez članka. Red ostaje kakav je, bez linka: skoro svaki tekst je jedinstven, pa bi strana imala samo taj spomenik.
- Ostali nemaju upisanu posvetu, pa ni red. Uopštena posveta (pali borci) ostaje u opisu.
- Od 1.448 korišćenih posveta 717 ima dva ili više spomenika, a najviše Tito (67). Strana sa jednim spomenikom i dalje vredi zbog uvoda.
- Svi podaci za spisak već su u aplikaciji: `posveta` u `data/detalji.json`, nazivi i članci u `data/posvete.json`. Novih fajlova sa podacima nema. Sa mreže dolaze samo uvod i slika, tek kad se strana otvori.

## 1. Zajednička strana

Strana autora postaje strana entiteta, bez druge kopije koda. Autor posle ovog koraka radi isto kao pre.

- Preimenovati `prikazAutora.js`, `StranicaAutora.js` i `wikiProfilAutora.js` u `prikazEntiteta.js`, `StranicaEntiteta.js` i `wikiProfil.js`, zajedno sa klasama u `src/style.css`, pozivima u `src/klase/mapa.js`, `src/main.js`, `src/komponente/Jezik.js` i spiskom u `sw.js`.
- Strana dobija naslov, poruku za prazan spisak, spomenike i link članka. Ne zna da li prikazuje autora ili posvetu.
- Razliku drži jedno mesto u `src/main.js`: za `autor` i `posveta` po jedan opis kako se dobijaju naslov, spomenici i link.
- `autorIzAdrese()` postaje `entitetIzAdrese()` i vraća vrstu i ključ. Stare adrese `?autor=…` rade i dalje.

## 2. Strana posvete

- Adresa je `?posveta=Q9161`, pa link može da se podeli i otvori direktno. `adresaMape()` uklanja i taj parametar.
- Spomenik pripada strani kad je oznaka u njegovom spisku `posveta`, i bez lokacije, kao kod autora. Tekstualna posveta se ne poredi.
- Naslov je naziv iz `posvete.json` na jeziku interfejsa. Pri direktnom otvaranju pojavljuje se kad se taj fajl učita.
- Link članka bira se kao danas: engleski za en i ru kad postoji, inače domaći.
- Uvod sa srpske Vikipedije je ćirilicom, a na nju vodi 904 od 1.598 posveta. Zahtev sa `variant=sr-el` vraća latinicu (provereno); koristi se za sh i en, a dobijaju ga i autori.
- Slika se prikazuje samo kad je slobodna, kao kod autora. U uzorku od 40 narodnih heroja slobodnu ima 15, pa će strana često biti bez slike.
- 36 posveta nema članak na Vikipediji, nego uglavnom stranu na Wikidati: njihova strana ima naslov i spomenike, bez uvoda.

## 3. Prozor spomenika

Izmene su u `src/komponente/Detalji.js`.

- `praviPosvetu()` više ne zavisi od opisa. Zvanje narodnog heroja ostaje ispred imena.
- Ime u redu i link u opisu otvaraju stranu posvete u istom tabu. Novi tab radi srednjim klikom, kao kod autora. Do Vikipedije vodi „wiki“ na strani.
- Kad je naziv isti kao posveta (bista), red se ipak prikazuje.
- Osam eksponata i ostataka iz `NIJE_POSVECENO` (`alati/integritet.py`) ima posvetu samo radi linka u opisu, npr. jedrilica iz desanta na Drvar. Red „Posvećeno“ bi kod njih bio netačan, pa im se `posveta` uklanja, a link u opisu ostaje. Pre upisa proveriti da li neki time gubi bod za ratni događaj.

## 4. Opisi

Danas prva rečenica opisa zamenjuje red „Posvećeno“. Kad se red vidi uvek, kod 421 opisa ta rečenica samo ponavlja ime: „Posvećeno narodnom heroju Borisu Kidriču.“

- Ta rečenica se uklanja iz tih opisa, na sva tri jezika (korisnik, 2027-01-01), tek posle [koraka 3](#3-prozor-spomenika): bez reda „Posvećeno“ prozor ne bi rekao kome je spomenik posvećen. Skripta priprema izmene, a svaka se pročita pre upisa, jer se nastavak nekad oslanja na nju („ostalo troje ubili su četnici“). Ako posle toga ne ostane ništa (11 opisa), opis se briše.
- Ostali opisi se ne diraju, jer u istoj rečenici kažu nešto novo: dužnost, mesto ili datum pogibije.
- Ruski prevod se menja u istom upisu, da ga promena domaćeg opisa ne obriše.

## 5. Pravila i provera

- **Pravilo:** u standardu zameniti stavku „Opis i posveta“, a uskladiti [autore i posvete](../.claude/skills/spomenici-zetva/references/autori-i-posvete.md), komentare u `data/tipovi.d.ts` i pojmovnik.
- **Provera podataka:** `losa_posveta_u_opisu` u `alati/integritet.py` više ne traži početak „Posvećeno“, zvanje ni link. Umesto toga prijavljuje opis čija prva rečenica samo ponavlja posvetu.
- **Postojeći testovi koji se menjaju:** red samo bez opisa, link posvete u novom tabu i ruska kartica sa opisom bez reda.
- **Novi testovi:** red uz opis; klik na posvetu, pa povratak na isti spomenik i isti prikaz mape; direktna adresa `?posveta=…`; nepoznata oznaka; spomenik sa više posveta; latinični uvod; spisak i bez mreže; stara adresa autora.
- Na kraju svi testovi, `integritet.py` i pregled na telefonu i računaru.

## Van plana

Filter i pretraga po posveti, ličnosti iz mreže znanja koje nemaju naš spomenik i veze između entiteta (borac i njegova jedinica).
