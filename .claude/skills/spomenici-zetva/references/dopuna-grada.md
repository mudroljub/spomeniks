# Dopuna spomenika jednog grada

Postupak za nalog „dopuni spomenike u gradu X“: slike, lokacije, godine, autori, natpisi, stanje, duplikati i novi zapisi u jednom prolazu. Pravila izvora, slika i spajanja su u [glavnom skilu](../SKILL.md) i [lociranju](lociranje-i-stanje.md); ovde je samo redosled i ono što se u gradu lako previdi.

## 1. Popis pre istraživanja

- Izlistaj zapise grada iz mape, spiska bez lokacije i arhive zajedno, sa poljima koja nedostaju. Biraj i po nazivu mesta i po pravougaoniku: prigradska sela nemaju ime grada u polju `mesto`, a bez tačke ih ni pravougaonik ne hvata, pa ih traži po spisku naselja grada.
- Sačuvaj polazni ispis `alati/integritet.py`, jer se završni poredi sa njim.

## 2. Lokalni izvori, pa mreža

1. **Gradska monografija ili katalog** nosi najveći prinos: jedna strana daje adresu, natpis, autora, stanje i fotografiju. Proveri `data/knjige/` i `python -I alati/red.py izvori --trazi <grad>`; ako grada nema, prvo traži takvu knjigu, pa tek onda pojedinačne spomenike. Raniji prolaz „obrađeno“ često je uzeo samo nove zapise, a ne slike i natpise za postojeće.
2. **Stanje može biti iskazano bojom, okvirom ili simbolom**, bez legende. Uporedi oznaku sa tekstom nekoliko strana, pa je tek onda primeni; prevlađuje izričit tekst i noviji datiran dokaz.
3. **Partisan Memorials Wiki** (xiwl.com) daje tačke, autora i godinu; čitaj i „Directions“ i „Notes“, jer tačka ponekad pokazuje na stanicu, a ne na spomenik.
4. **OSM**: spomen-obeležja i kućni brojevi grada, jednim upitom za ceo grad. Kućni broj odmah rešava većinu adresa iz knjige.
5. **Lokalni blog ili registar sa opisima** često ima zbirni izvoz (Blogger: `/feeds/posts/default?q=<mesto>&alt=json&max-results=150`): preuzmi sve objave grada odjednom i upari ih po nazivu, pa po tački.
6. **Nominatim** za ostatak: groblje, trg, škola. Za raskrsnicu traži ulicu sa `polygon_geojson=1` i proveri krajeve linije obrnutim upitom.

Memorijal bez imena u OSM-u je kandidat; postaje potvrda tek kad se slaže sa opisom mesta iz knjige (ulica, strana, susedni kućni broj).

## 3. Identitet

- **Natpis sa fotografije odlučuje** kad se ne slaže sa nazivom na Google mapama ili u OSM-u. Naziv na karti može poticati od starog imena ulice ili od pogrešno pročitane reči.
- **Zapis sa praznim nazivom vrste** („Споменик“, „Spomenik NOB“) često je već imenovan spomenik iz spiska bez lokacije ili registra; uporedi adresu i fotografiju pre nego što dodaš nov.
- Isti grad ima više spomenika istog naziva „palim borcima“. Uporedi fotografiju, natpis, autora i godinu; adresa, godina i tačka u jednom zapisu mogu poticati od dva različita spomenika.
- **Pre svake promene ili dodele tačke** pokreni `alati/pretraga.py blizu <nova tačka> 600`, i za postojeće zapise koje samo pomeraš. Bez toga pomeren zapis lako padne na spomenik koji već postoji.
- Mesto proveri prema natpisu i OSM-u: knjiga može imati pogrešan oblik imena sela.

## 4. Tačnost tačke

- Tačno: ispred poznate škole ili kućnog broja, mali trg ili park, raskrsnica iz opisa.
- `priblizno`: grobnica u groblju čiji položaj nije poznat (sredina groblja), broj koji nije u OSM-u, krug fabrike.
- Spomenik u kasarni ostaje na mapi: postoji i neko može da dođe do njega; ograničen pristup nije razlog za arhivu (korisnik, 2026-12-26).
- Zatvoren muzej ide na mapu sa `zatvoren` samo ako će se ponovo otvoriti ili na mestu ima šta da se vidi (ploča, bista, mozaik, čuvena kuća); trajno zatvoren bez toga ide u arhivu, jer ga putnik ne može obići (korisnik, 2026-12-26). Ako zgrada možda više ne stoji, zapis ostaje bez lokacije, sa kućnom tačkom u evidenciji odluka.

## 5. Slike

- Prvo slobodne: kategorija grada na Commons-u, zatim oznake `wikimedia_commons` i `panoramax` na OSM objektima. Slika iz knjige (400 px, sa potpisom) dolazi tek kad slobodne nema.
- Slike iz PDF-a vadi sa `pdfimages -png` po strani; pozadine strana su iste veličine i odbacuju se. Pre upisa pregledaj sve u jednoj montaži, a natpise čitaj iz uvećanog isečka. Nečitljiv deo natpisa se ne dopunjuje.

- Commons pretraga slobodnim tekstom vraća „too busy“ kao nula pogodaka; proveri polje `error`, pa pređi na kategorije i tačne naslove.
- Registar može umesto fotografije poslati jednobojnu sliku; integritet je prijavljuje kao „prazna slika“.
- `slikaIzvor` prima samo Commons i Google; link bloga, novina ili knjige ide u evidenciju odluka.

## 6. Jedan upis

- Sve izmene drži u jednoj skripti: izmene na mapi, prelazak na mapu, novi, spojeni, uklonjeni u arhivu.
- Probni prolaz ništa ne upisuje: proverava da ID-jevi postoje, da novi ne postoje, da se zbir sva tri spiska slaže, i čuva snimak zapisa. Pravi upis staje ako se zapis razlikuje od snimka.
- Redosled čuvanja je arhiva, mapa, bez lokacije, da izvori prebačenih zapisa ne budu obrisani.
- U probi za svaki pomeren ili nov zapis ispiši susede do 600 m iz sva tri spiska i razreši ih pre upisa.

## 7. Provera

- Uporedi integritet sa polaznim ispisom. **Svaki nov blizak par smatraj sopstvenom greškom** dok ne dokažeš da su to dva spomenika; ne dodaj ga u izuzetke radi mira.
- Pročitaj upisane zapise i uporedi sva polja sa evidencijom odluka, pa otvori nekoliko u aplikaciji: nov, spojen i približan.
- Dokaze, granice i nerešene tačke upiši u `data/provere/odluke.json`, sporne identitete u `data/provere/slucajevi.json`, a obrađenost knjige i grada (grupa „Gradovi sa okolinom“) u `data/izvori/evidencija.json`.
