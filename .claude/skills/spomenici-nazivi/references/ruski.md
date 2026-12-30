# Ruski prevodi

Ruski naziv, natpis i kratke tekstove sa kartice ima svaki spomenik, a ruski opis svi [čuveni](../../../../docs/BODOVANJE.md); ostali samo ako je već preveden. Šta je bez prevoda ispisuje [ruski.py](../../../../alati/ruski.py), a pokrivenost čuva [test](../../../../testovi/integracija/ruski.test.mjs).

## Dopuna

Posle svake izmene naziva, natpisa, mesta, autora, posvete, ture ili opisa čuvenog spomenika:

1. `python -I alati/ruski.py > nedostaje.json` uklanja suvišno, ponavlja prevod istog teksta, transkribuje mesta i imena i ispisuje tekstove bez prevoda.
2. Prevedi ih po rečniku ispod i upiši: `python -I alati/ruski.py nedostaje.json`.
3. Alat ne vidi da je domaći tekst prevedenog zapisa izmenjen: takav prevod zadaj ponovo istim JSON-om (`{domaći tekst: ruski}`).

`sacuvaj_bazu()` uklanja ruski prevod kad se promeni domaći tekst. Pri čistoj jezičkoj izmeni koja čuva smisao, npr. „severno“ → „sjeverno“, sačuvaj postojeći odgovarajući prevod po ID-ju i polju i vrati ga u istom zaključanom ciklusu. Zatim pokreni `python -I -B alati/ruski.py --proveri`.

Nov tekst interfejsa se u istoj izmeni dodaje u `src/utils/jezik.js` i u ruski rečnik; vrednosti su `{{ime}}`, redom kao argumenti, a množina `one`, `few`, `many`, `other`.

## Prevođenje

- Prevod se poredi sa izvornikom, red po red. Mašinski prevod kratkih naziva zamenjuje mesta i pojmove sličnima (Banja Luka je postala Bangladeš, a ZAVNOH NSDAP), pa ga ni provera brojeva i formata ne čini upotrebljivim.
- Imena i mesta se transkribuju, nikad ne zamenjuju poznatijim: Josip → Иосип, Đorđe → Джордже, -ić → -ич, -ski → -ский, Banja Luka → Баня-Лука. Ustaljeni oblici su u [transkripcija.py](../../../../alati/transkripcija.py).
- Naziv bez vrste ostaje bez nje: „Palim borcima“ → «Павшим бойцам». Brojevi, datumi i praznine u natpisu ostaju.
- Veza u opisu `[tekst](Q…)` ostaje na istom pojmu.

| Izvor | Ruski |
|---|---|
| Spomenik NOB | Памятник Народно-освободительной борьбе; uz druge reči НОБ |
| NOV, NOVJ, NOV i PO | НОАЮ |
| pali borci, poginuli, streljani, taoci | павшие бойцы, погибшие, расстрелянные, заложники |
| spomen-ploča, spomen-obeležje | мемориальная доска, памятный знак |
| spomen-kosturnica, zajednička grobnica, grobišče | мемориальная усыпальница, братская могила, место захоронения |
| spomen-česma, spomen-dom | мемориальный источник, мемориальный дом |
| proleterska, udarna brigada; četa, vod | пролетарская, ударная бригада; рота, взвод |
| KPJ, SKJ, SKOJ | КПЮ, СКЮ, СКМЮ |
| AVNOJ, ZAVNOH, ZAVNOBiH, ASNOM | АВНОЮ, ЗАВНОХ, ЗАВНОБиГ, АСНОМ |
| NOO, OF, Savez boraca, SUBNOR | НОК, Освободительный фронт, Союз борцов, СУБНОР |
