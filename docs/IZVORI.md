# Izvori

Pravila za rad sa izvorima. Šta je od kog izvora obrađeno, šta ostaje i odakle nastaviti ispisuje `python -I alati/red.py izvori` (prvo prioriteti; `--trazi` po državi, gradu, nazivu ili grupi), iz [`evidencija.json`](../data/izvori/evidencija.json).

**Kako čitati obrađenost:** „obrađeno“ važi samo za navedeni skup, ne za ceo sajt. Preuzimanje knjige nije obrada, a potpun prepis nije potvrda lokacija ili opstanka. Sirove oznake u prepisima („bez lokacije“, „sporno“) nisu preostali zadaci.

## Prioriteti

- **Najviši prioritet — zvanični registri i stručne evidencije** (korisnik, 2026-10-21): za žetvu, ali i za proveru i ispravke postojećih zapisa. [Stručne evidencije](#plan-stručnih-evidencija) imaju prednost nad ostalim izvorima; kako se koriste i kad nisu u pravu određuje [standard](../.claude/skills/spomenici-zetva/references/standard.md#zvanični-registri-kao-osnova-kvaliteta).
- **Prinos:** računaju se i potvrđeni i ispravljeni postojeći podaci. Prednost imaju važniji spomenici, a zbirni izvori idu pre pojedinačnih članaka.
- **Prag za fotografije** (korisnik, 2026-10-20): prednost imaju parkovi, muzeji, spomenici, statue, biste i sadržajne grobljanske celine. Spomen-grobovi, obeležja i ploče su niži prioritet. Zapis vrste `spomen-groblje` prvo razvrstati prema opisu i fotografiji.
- **Proba pre celine:** iz novog izvora prvo 20 stavki uporediti sa bazom.
- **Samo javni izvori** (korisnik, 2026-10-19): štampana izdanja, registri na zahtev i bibliografski tragovi bez teksta se ne upisuju.
- **Žetva Crne Gore je zatvorena** po odluci korisnika.

## Plan stručnih evidencija

Pregled po državama: `python -I alati/red.py izvori --trazi "stručne evidencije"`. Razlikovati studiju sa pojedinačnim kartonima, službeni registar, prostorni plan i stručni pregledni rad: nemaju istu dokaznu vrednost za lokaciju i stanje. Upis u registar nije današnja terenska potvrda opstanka, a objava na akademskom portalu ne potvrđuje recenziju ni tačnost svakog podatka.

### Kako nastaviti pronalaženje

1. **Po nadležnosti:** nacionalni zavod ili ministarstvo, zatim regionalni zavodi, gradski muzeji i službe. Iz menija i sadržaja odmah izvući sve veze.
2. **Prvo zbirni kanali:** biblioteke zavoda, CKAN, portali prostornih planova i službena glasila, pa ciljana pretraga po domenu.
3. **Na jeziku izvora, latinicom i ćirilicom:** Srbija/BiH/CG „evidencija“, „registar“, „studija zaštite“, „ratni memorijali“, „spomenici NOB/NOR“; Hrvatska i „konzervatorska podloga“, „memorijalna baština“, „javna plastika“, „Evidencija komunalne infrastrukture“; Slovenija „strokovne zasnove“, „memorialna dediščina“, „Varstvo spomenikov“; Makedonija „регистар на меморијални споменици“, „спомен обележја“, „отворени податоци“; Kosovo i „trashëgimi kulturore“, „inventar“, „lapidar“, „Lufta Nacionalçlirimtare“; Italija „catalogo“, „scheda“, „monumenti ai partigiani“, „Resistenza“, „lapidi“.
4. **Proveriti stvarni dokument:** izdavača, datum izdanja i terena, teritoriju i nekoliko kartona. Link na `.pdf` može vratiti zaštitnu HTML stranicu, a najava studije nije studija.
5. **Meriti po podatku:** parcela ili granica kompleksa nije tačka skulpture; prvobitnu godinu odvojiti od obnove i premeštanja; stanje vezati za datiran nalaz.

Ustanove koje nisu pretražene: `python -I alati/red.py izvori --trazi "ustanove za pretragu"`.

## Prvo lokalno

Pre mreže se čita [ono što projekat već ima](../.claude/skills/spomenici-zetva/SKILL.md#šta-već-imamo), i prepisi knjiga u `data/knjige/`. Podatak preuzet sa mreže odmah dobija mesto u projektu, da se isti zahtev ne ponavlja (korisnik, 2026-12-30).

## Preuzete datoteke

Preuzete knjige, registri i odgovori sajtova nisu deo projekta: služe tokom rada, u privremenom folderu. Zato se iz izvora odmah prenosi sve što daje (natpis, slika, autor, godina, adresa), a dokaz je javni link sa stranom ili nazivom kartona, nikad putanja na disku. Obrađeni prepisi knjiga su u `data/knjige/`: knjiga koja je često potrebna i važna za projekat čuva se tu i kao PDF (korisnik, 2026-12-29), pod istim imenom kao prepis; sa sajta ih izostavlja [`_config.yml`](../_config.yml). GitHub ne prima fajl veći od 100 MB; za veće knjige ostaju prepis i javni link.

## Fotografije

- **Fotografije sa Google mapa** preuzimaju se samo uz ime autora i samo za spomenik bez slike, po [pravilu za Google mape](../.claude/skills/spomenici-slike/references/pravila-za-fotografije.md#google-mape).
- Fotografije sa potpisom „HeritagePhotogrammetry“ su sličice 3D modela; prava fotografija ih zamenjuje.
- Pregledane ID-jeve i odbijene kadrove preskočiti; ponavljanje ima smisla uz bolju fotografiju ili nov izvor. Dokazi su u [`fotografije.json`](../data/provere/fotografije.json) i [`wiki.json`](../data/provere/wiki.json).
- Kad HTTPS link slike ne radi, probati izvorni HTTP. Datum objave nije datum snimanja.

Red za fotografisanje ispisuje `python -I alati/red.py slike`: najpre pokrivenost mape slobodnim slikama po važnosti i državi, pa spomenici bez slobodne slike, prvo čuveni i važni. Slobodna je slika sa licencom u potpisu. To je redosled rada za odobrene pakete, ne procena uspeha.

- **Prvo zbirni prolaz:** iz novog izvora sa slikama izdvojiti sve kandidate, pa tek onda raditi redom. Postupak za Partisan Memorials Wiki je u [skilu žetve](../.claude/skills/spomenici-zetva/references/pretrage-i-fotografije.md#partisan-memorials-wiki-preuzimanje-i-uparivanje).
- **Uklonjeni i oštećeni ostaju kandidati:** prihvatljiv je jasno označen istorijski snimak ili fotografija ostataka. Približna lokacija nije prepreka, ali se identitet slike potvrđuje zasebno.
- **Ne koristiti** fotografiju drugog odliva ili susednog spomenika. Ako se otkrije pogrešan autor, vrsta ili identitet, prvo sačuvati dokaz i razrešiti zapis.
- **Knjige pregledati pre opšte pretrage**, i po slikama, ne samo po tekstu: imaju snimke spomenika kojih na mreži nema. Kod starijih izdanja uporediti stanje sa Hrženjakom, pa u potpis upisati da je snimak pre rušenja.
- **Nerešen ishod** upisati kao `beleska` u [`fotografije-otvoreno`](../data/provere/fotografije.json#fotografije-otvoreno); polje `uslov` izostavlja predmet dok se ne pojavi navedeni trag, a `privremena` nosi potpis slike koju treba zameniti.

## Održavanje evidencije

Posle rada izmeniti postojeći unos u `data/izvori/evidencija.json` kroz `alati/zapis.py`; nov izvor dodati odmah, sa statusom `nije obrađeno`.

- `status`: `nije obrađeno`, `delimično` (ima smislenog ostatka) ili `zatvoreno` (ponoviti samo uz nov sadržaj).
- `obradjeno` i `ostaje`: obim i uslov za ponavljanje, bez toka rada. `napomena`: zamke izvora koje treba znati pri povratku.
- `prioritet`, `prinos` i `prviKorak` imaju samo izvori na redu; ukloniti ih kad posla više nema.
- `dokazi`: ključevi izveštaja u `data/provere/`; tamo idu i brojke.

Postupci pretrage i mrežni limiti su u [skilu žetve](../.claude/skills/spomenici-zetva/SKILL.md), provera knjige u [pretragama](../.claude/skills/spomenici-zetva/references/pretrage-i-fotografije.md#proveri-knjigu-ne-samo-opis-kataloga), a slike u [skilu za slike](../.claude/skills/spomenici-slike/SKILL.md).
