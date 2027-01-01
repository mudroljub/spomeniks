# Google mape

Google mesto je bitno polje (`googleCid`): traži se za svaki obrađeni spomenik. Fotografije sa Google mapa imaju [svoje pravilo](../../spomenici-slike/references/pravila-za-fotografije.md#google-mape).

## Mesto kao dokaz

- **Mesto sa puno ocena je dokaz tačne lokacije** (korisnik, 2026-12-30): mnogo putnika je tamo zaista stiglo. Ima prednost nad tačkom iz OSM-a, wikija i kataloga, pa se igla stavlja na njega. Kad druga tačka pokazuje drugi deo iste celine, taj deo se navodi u opisu, sa udaljenošću i smerom.
- **Naziv mesta nije dokaz identiteta**, jer ga upisuju korisnici: pre upisa fotografija mora da pokazuje isti spomenik, a natpis se čita uvećan. Istoimena mesta su česta (Trg mladih u Ćićevcu i drugde), pa proveri i koordinate.
- **Siguran par** traži isto ime, ili opšti naziv sa izričitim pomenom NOB-a do 25 m. Ostalo odlučuje fotografija, uporedo sa našom.
- **Naša tačka ostaje**, osim kad je približna ili kad mesto sa puno ocena pokazuje drugde.
- **Park:** mesto koje nosi njegovo ime upisuje se zapisu parka i njegovom glavnom spomeniku (korisnik, 2027-01-01), a ostalim delovima ne, da dugme sa svakog ne vodi na istu tačku.

## Link od korisnika

Kad poslati spomenik već imamo, njegovo Google mesto se upisuje bez pitanja, i kad je korisnik samo pitao „imamo li ga“ (korisnik, 2026-12-30).

- `alati/proveri.py` iz linka čita ime, koordinate i id (heksadecimalni CID posle `0x…:0x`) i nalazi najbliže naše spomenike; `alati/upisi_cid.py` i `alati/dodaj_google.py` upisuju podatke.
- Kratak link `maps.app.goo.gl` otvara `curl -s -o /dev/null -w "%{redirect_url}"`. Proveri da li vodi na traženi spomenik: zna da pokazuje na drugi.

## Traženje mesta

- **Više spomenika odjednom** (korisnik, 2026-12-30): `node alati/google_mesta.mjs oblasti <broj> --ocena 5`, pa `pregled`; ne otvara se mesto po mesto. Pročitano ostaje u `data/provere/google-mesta.json` i tamo se gleda pre svakog novog otvaranja.
- **Oko poznate tačke:** `https://www.google.com/maps/search/spomenik/@LAT,LNG,18z` vraća i mesta bez ocena. Spisak se sam širi i na desetine kilometara, pa se čita udaljenost: kandidat je mesto na nekoliko metara. Pogodak dalje od tačke uporedi sa drugim našim zapisima bez `googleCid`, jer često pripada njima.
- **Čuven spomenik** koji spisak ne da traži se jednom: po imenu, pa pregledom okoline naše tačke, jer na Google mapama često ima drugo ime (korisnik, 2027-01-01). Sitni se povezuju samo usput, jer prolaz donosi uglavnom linkove.
- **Jedno mesto bez linka:** u pregledaču, jer bez njega pretraga nema rezultata. `maps?cid=<id>` otvara mesto, a `maps/search/<naziv, mesto>` pretragu; kad ona vodi pravo na `/maps/place/`, koordinate su posle `!3d` i `!4d`.
- **Usputni pogodak:** NOB spomenik koji pretraga vrati, a nemamo ga, dodaje se odmah (korisnik, 2026-10-18); ostali pogoci se porede sa približnim zapisima u istom selu.
- Google bez prijave daje samo glavnu fotografiju mesta.

## Snimak ulice

Gledaj ga samo u ugrađenom pregledaču: pregledač bez prozora javlja da snimaka nema i kad postoje, a direktno preuzimanje sa `streetviewpixels-pa.googleapis.com` vraća 403, što prekida rad sa Google mapama. Kako se njime nalazi spomenik, piše u [lociranju na mreži](../../spomenici-lociranje-online/SKILL.md#snimak-ulice-i-satelit).
