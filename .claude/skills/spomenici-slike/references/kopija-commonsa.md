# Kopija Commons-a i OpenStreetMap-a

QLever je javna kopija podataka, pa ovi upiti ne šalju ništa Commons-u. Ima nazive, tačke, licence, datume i autore, ali ne opise i kategorije. Kasni dan-dva i nije potpuna: nula pogodaka nije dokaz da slike nema.

- Upit se šalje kao POST na `https://qlever.dev/api/wikimedia-commons` (za OSM `…/api/osm-planet`), u polju `query`, uz `Accept: text/tab-separated-values`.
- Kvota je 30 sekundi rada upita u minutu. Širok upit nad celim svetom je sam potroši, pa sledeći dobije 429; zato svaki upit ograniči oblašću ili spiskom vrednosti, a posle širokog ostavi bar minut.
- Jedan po jedan upit, a odgovor se odmah čuva; pauza i odbijanje su po [pravilima prema serverima](../../spomenici-zetva/SKILL.md#pravila-prema-serverima).
- Regex preko svih naziva istekne. Radi samo unutar opsega po početku naziva, i to nad kodiranim nazivom (`помен` je `%D0%BF%D0%BE%D0%BC%D0%B5%D0%BD`).

Prefiksi za sve upite:

```sparql
PREFIX schema: <http://schema.org/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX p: <http://www.wikidata.org/prop/>
PREFIX pq: <http://www.wikidata.org/prop/qualifier/>
PREFIX geof: <http://www.opengis.net/def/function/geosparql/>
```

**Nazivi koji počinju imenom mesta.** U jedan upit staje oko 120 opsega; gornja granica je isti naziv sa poslednjim slovom uvećanim za jedan. Mesto se piše latinicom, ćirilicom i bez kvačica.

```sparql
SELECT DISTINCT ?u ?c WHERE {
  { ?f schema:url ?u . FILTER(?u >= <http://commons.wikimedia.org/wiki/Special:FilePath/Padej> && ?u < <http://commons.wikimedia.org/wiki/Special:FilePath/Padek>) }
  UNION { … }
  FILTER(REGEX(STR(?u), "pomen|monum|Bista|NOB"))
  OPTIONAL { ?f wdt:P1259 ?c }
}
```

**Svi fajlovi jednog autora**, po nalogu ili imenu:

```sparql
SELECT DISTINCT ?a ?u ?c WHERE {
  VALUES ?a { "Flammard" "Roberta F." }
  { ?s pq:P4174 ?a } UNION { ?s pq:P2093 ?a }
  ?f p:P170 ?s . ?f schema:url ?u .
  OPTIONAL { ?f wdt:P1259 ?c }
}
```

**Sve tačke u oblasti:**

```sparql
SELECT ?f ?c WHERE { ?f wdt:P1259|wdt:P9149 ?c .
  FILTER(geof:latitude(?c) > 40.8 && geof:latitude(?c) < 46.9 && geof:longitude(?c) > 13.3 && geof:longitude(?c) < 23.1) }
```

**Adresa, licenca, datum i autor izabranih fajlova** (`VALUES ?f` sa stranama iz prethodnog upita):

```sparql
SELECT ?f ?url ?lic ?d ?ime ?nalog WHERE {
  VALUES ?f { <https://commons.wikimedia.org/entity/M…> }
  ?f schema:contentUrl ?url .
  OPTIONAL { ?f wdt:P275 ?lic } OPTIONAL { ?f wdt:P571 ?d }
  OPTIONAL { ?f p:P170 ?s . OPTIONAL { ?s pq:P2093 ?ime } OPTIONAL { ?s pq:P4174 ?nalog } }
}
```

**Slike vezane za objekte u OSM-u** (samo za tačke, ne i za površine):

```sparql
PREFIX osmkey: <https://www.openstreetmap.org/wiki/Key:>
PREFIX geo: <http://www.opengis.net/ont/geosparql#>
SELECT DISTINCT ?o ?c ?k ?v WHERE {
  VALUES ?k { osmkey:wikimedia_commons osmkey:image osmkey:panoramax osmkey:mapillary }
  ?o osmkey:historic ?h . ?o ?k ?v . ?o geo:hasGeometry/geo:asWKT ?c .
}
```

Uz OSM upit ide isti `FILTER` po oblasti.
