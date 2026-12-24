# Lokalni izvori

Svi preuzeti izvori i njihove tekstualne/stranične izvedenice čuvaju se ovde. Folder je u `.gitignore`; ne šalje se na sajt. Obrađenost izvora i preostali posao prate se u `data/izvori/evidencija.json`, nezavisno od toga što je datoteka preuzeta.

| Folder | Sadržaj | Datoteke | MB |
|---|---|---:|---:|
| `knjige/` | PDF-ovi, skenovi, OCR i izdvojeni tekstovi knjiga | 1866 | 589.9 |
| `cg/` | Crnogorski registri, knjiga/odlomak, tekst i HTML kataloga | 19 | 28.4 |
| `spomenicinob/` | Raniji ulazni HTML, OSM i izdvojeni redovi popisa BiH | 143 | 19.7 |
| `fotografije/` | Originali fotografija preuzetih pri ranijim unosima (Commons, Partizanstvo, registri) | 27 | 14 |
| `osm/` | OSM izvodi: zagrebačka spomen-obeležja i kućni brojevi, kandidati za Crnu Goru | 3 | 4 |
| `spomeniki-blog/` | Ceo blog Spomeniki Primoža Šmajdeka (Slovenija), 2.892 objave sa autorima, godinama i linkovima fotografija | 1 | 6 |
| `pretrage/` | Odgovori API-ja i sajtova, fotografije i izvodi iz prethodnih provera | 1578 | 329.4 |

## Važne putanje

- `pretrage/autori-puna-imena-2026-10-19/` — akademski imenik 795 umetnika, 57 biografskih stranica, dodatne biografije, spisak ULUS-a, katalozi Durancija (1988, svih 58 strana sa OCR-om) i SANU (2019); priprema dopune 67 punih imena u 214 zapisa. Promene i preostali slučajevi u `data/provere/sredjivanje.json#autori-puna-imena-2026-10-19`.

- `knjige/zagreb-1981.pdf`, `knjige/krapina-1966.pdf`, `knjige/jokic-1986.pdf`, `knjige/sibenik-1980.pdf`
- `knjige/jokic-1986/tekst.txt`, `knjige/jokic-1986/strane/`; isto za Šibenik, dok je Krapina u `knjige/krapina-1966/`
- `knjige/baranja-2022/` — katalog Jovana Nedića (2022), PDF od 45 listova, tekst, 105 izdvojenih slika i vizuelne provere; završen prolaz relevantnih jedinica, 29 novih markera i jedan radni unos ukupno. Prvi uzorak i nastavak u `data/provere/baranja-2022-*.json`; nerešeni položaji i stanja ostaju navedeni u nastavku. Dodatno sačuvani članak i fotografija Spomen-sobe Bolmanske bitke iz 2023.
- `knjige/dimitrovgrad-2023/` — Miša Anđelković, *Pirotski zbornik* 48 (2023), 73–92; ceo PDF od 20 strana, tekst, dve izdvojene fotografije, dopunski Google/OSM i lokalni novinski dokazi, snimak baze pre unosa i provere telefona. Obrađeno svih 16 obeležja Drugog svetskog rata; rezultati i otvoreni slučajevi u `data/provere/izvori.json#dimitrovgrad-2023-2026-10-19`.
- `knjige/zagreb-sjecanje-je-borba/` — Šimunković i Delač, *Sjećanje je borba* (online izdanje, 2014), PDF od 520 strana sa tekstom (preuzeo korisnik sa Academia.edu), `tekst.txt` i `tekst-raw.txt`; `stavke.json` je 457 rasčlanjenih obeležja (deo grada, adresa, opis), `kandidati.json` i `kandidati-pregled.txt` oko 90 spomenika i bisti sa tačkama po kućnim brojevima i susednim zapisima baze. Obrađeno 2026-10-19; evidencija u `data/izvori/evidencija.json`.
- `knjige/zapresic-naslijede-revolucije/` — Mario Šimunković, *Naslijeđe revolucije. Vodič kroz spomen-obilježja NOB-u u zaprešićkom kraju* (Proksima i UABA Zaprešić, 2019), PDF od 81 strane sa tekstom (sa Academia.edu); obrađeno 2026-10-19; evidencija u `data/izvori/evidencija.json`.
- `knjige/literatura-horvatincic/` — radovi Sanje Horvatinčić (sa Academia.edu): *Stepenice bez završetka* (Spomen-park Dotrščina), *Footprints of Resistance*, *Formalna heterogenost spomeničke skulpture* (Anali Galerije Antuna Augustinčića 31, 2011), poglavlje *Memorial Sculpture and Architecture* iz kataloga MoMA *Toward a Concrete Utopia* (2018, sken bez teksta) i *Žena nakon borbe* (zbornik *Pojavnost moderne skulpture u Hrvatskoj*, OCR slab). Stručna literatura za autore, godine i preseljenja, ne katalozi.
- `knjige/vojvodina-bede-2024/` — Aleksandar Bede, *Visions and Narratives of Large-Scale Projects of Socialist Vojvodina*, AGG+ 2024, str. 90–113 (DOI 10.61892/AGG20240290B); literatura o vojvođanskim memorijalnim kompleksima.
- `cg/` zadržava ranija imena datoteka
- `pretrage/<raniji-naziv-temp-foldera>/` zadržava nazive preuzetih odgovora

`KONSOLIDACIJA.json` beleži izvornu i novu putanju, SHA-256, veličinu i ishod za svaku premeštenu ili uklonjenu kopiju. Datoteke su uklanjane sa stare lokacije tek nakon provere identičnog sadržaja na novoj. Numerisane strane i OCR ostaju na svojim logičkim putanjama i kada dve strane imaju isti sadržaj.

Aplikacioni podaci u `data/`, rezervni snimci stanja, snimci aplikacije i jednokratne skripte nisu duplikati preuzetih izvora i nisu brisani ovom konsolidacijom. Stare skripte koje imaju ugrađenu temp putanju prilagoditi pre ponovnog pokretanja; ulaz tražiti ovde, ne ponovo na mreži.

## Makedonija 1986

`knjige/makedonija-1986.pdf` — preuzet 2026-10-18 sa AfterArt; 681.106.563 bajta, 129 PDF listova (dvostrani skenovi), izdanje navodi 260 strana. Tekstualni sloj ne postoji; `makedonija-1986.txt` sadrži samo razdelnike. `knjige/makedonija-1986/strane/` čuva odabrane izvedene slike, a `postojece-fotografije.jpg` pregled već unetih objekata za poređenje. Probni pregled 20 zapisa i obrađenost su u `data/izvori/evidencija.json` i `data/provere/makedonija.json#makedonija-pilot-2026-10-18`; preuzimanje ne znači da je cela knjiga obrađena.
