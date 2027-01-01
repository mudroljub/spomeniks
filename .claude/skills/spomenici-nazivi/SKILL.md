---
name: spomenici-nazivi
description: Određuje, prevodi i ujednačava domaće nazive spomenika i nazive tura u projektu Spomeniks (polje `naziv` u data/spomenici-istaknuti.json, data/spomenici-ostali.json i data/van-mape/bez_lokacije.json) — izvor naziva, jezik i pismo po državi, „Spomenik NOB“, biste samo imenom u nominativu („Ivo Lola Ribar“), spomen-ploče, česme i reljefi bez vrste („Palim borcima“, „Formiranje …“), padeži skraćenica (NOB bez nastavka, SKOJ-a, ali „članovima KPJ“), partijski komiteti i jedinice, prevod engleskih opisa sa spomenicinob.info. Koristi ga uvek kad dodaješ spomenik, menjaš ili prevodiš naziv, pregledaš nazive na greške ili mešavinu engleskog, ili korisnik traži nazive tura (naselje/oblast u NOB, engleski in WW2), ili pita kako nešto treba da se zove, čak i kad pominje samo jedan spomenik.
---

# Nazivi spomenika i tura

Naziv je naslov prozora spomenika i ono što putnik traži u pretrazi, pa mora biti tačan i ujednačen. Korisnik ne želi pretpostavke u podacima: bolje je kratak opšti naziv nego lep naziv koji niko nije potvrdio.

## Jezik po državi

**BiH, Hrvatska i Crna Gora** (korisnik, 2026-12-30): `naziv`, `opis.sh` i `polozaj` pišu se latinicom i ijekavicom, npr. „spomen-obilježje“, „mjesto strijeljanja“ i „sjeveroistočno od groba“. Vlastita imena i natpisi čuvaju se u izvornom obliku.

U Srbiji i na Kosovu `naziv` se piše sh latinicom (ćirilicu preslovi), u Sloveniji na slovenačkom, a u Makedoniji na makedonskom ćirilicom. Izvan BiH, Hrvatske i Crne Gore `opis.sh` i `polozaj` pišu se ekavicom i latinicom, uključujući opise spomenika u Sloveniji i Makedoniji. Pismo naziva proverava `alati/integritet.py`.

`mesto` je domaći oblik naziva mesta u svakoj državi, bez razlike između Slovenije i Makedonije (korisnik, 2026-10-18 i 2026-10-19): slovenački u Sloveniji, makedonski na ćirilici u Makedoniji, uključujući deo grada; ne srpski oblik „Skoplje“ niti latinični prepis. Primeri: „Скопје“, „Крива Паланка“, „Ѓавато“, „Novo mesto“. ID i URL se ne menjaju. Ovo važi za podatke o spomenicima, ne za interfejs.

## Odakle naziv, redom

0. **Odluka korisnika** (korisnik, 2026-10-19): naziv koji korisnik izričito odredi ima prednost nad svim izvorima i ne menja se kasnije prema autoritetu. Primer: Topola, „Glave narodnih heroja“ umesto „Kameni buket“ sa Vikipedije.
   **Narodski naziv ima prednost nad književnim** (korisnik, 2026-12-22): u `naziv` ide ime po kome ljudi traže spomenik na mapi (obično naziv Google mesta), a zvaničan naziv ili ime skulpture navodi se u opisu. Primer: Pančevo, „Spomenik streljanim rodoljubima“, a u opisu skulptura „Umirući borac“.
1. **Autoritet**: naziv potvrđenog Google mesta, članka na Vikipediji ili natpisa na spomeniku. Upiši ga i kad zamenjuje raniji prevod. Konkretniji naziv ima prednost nad opštim („Spomen-kompleks Ljutotuk“, a ne „Spomenik NOB“). Kad se dva autoriteta ne slažu, pitaj korisnika i daj mu link.
   **Naziv važnog dela proveri kod autora**: katalog izložbe ili biografija vajara navodi kako se spomenik zaista zove, u spisku dela i nagrada. Opšti „žrtvama fašizma“ kod poznatog dela može biti samo naš opis, a ne ime; u Jajincima je pravi naziv „Spomenik streljanim rodoljubima“. Opis izgleda („golub“, „ptica u letu“) nije ime dela.
   **Potvrđen lokalni naziv** (korisnik, 2026-12-30): kad pouzdan lokalni izvor jasno identifikuje isti spomenik i navodi naziv ili preciznu posvetu, ispravka je nesporna u okviru odobrenog pregleda. Primer su Nenadići: slovenački opisni naslov „Spominsko obeležje NOB“ zamenjen je domaćim nazivom prema popisu UABA otoka Krka, „Spomenik poginulim borcima i žrtvama fašističkog terora“.
2. **Doslovan prevod** jasnog engleskog opisa iz izvora. Za spomenicinob.info prvo pogledaj gotove prevode u `references/formule.json` (opisi koji se ponavljaju); ostale prevedi po `references/prevod.md`.
3. **Samo vrsta**, kad nema ni autoriteta ni jasnog opisa: „Spomenik“, „Spomen-ploča“, „Bista“; makedonski „Споменик“; slovenački „Spomenik“, „Spominska plošča“, „Pokopališče“.

Dvosmislen engleski se ne tumači: „Martyrs Monument“ nije ni „palim borcima“ ni „žrtvama“, pa takav spomenik dobija samo vrstu. „Žrtvama fašizma“ i „žrtvama fašističkog terora“ se ne ujednačavaju, jer prate natpis.

**Naziv kaže suštinu, ne sporedan detalj** (korisnik, 2026-12-29): šta je to i kome je posvećeno. Natpis, stih ili ploča pored nisu naziv, jer mogu biti bilo čiji i mogu se premestiti. Primer: Jajinci, „Masovna grobnica streljanih“, a ne „Humka sa stihovima Desanke Maksimović“.

**Kratko i jednoznačno** (korisnik, 2026-12-29): „Streljanima u Jajincima“, a ne „Streljanim žrtvama u Jajincima“, jer streljani već jesu žrtve. Izbegavaj spoj koji se može pogrešno razumeti: „žrtvama strelišta“ zvuči kao nesreća na strelištu. Naziv pročitaj naglas pre upisa.

## Oblici

- **Naziv pokriva ceo predmet** (korisnik, 2026-12-29): zapis sa više istovrsnih stvari nosi njihov zajednički pojam, a pojedinačne idu u opis i natpis. Primer: dve parole na Sremskom frontu su „Ratne parole“, a ne „Svi na front, sve za front“.
- **Opšti naziv**: „Spomenik NOB“; makedonski „Споменик на НОБ“.
- **Narodske reči u nazivima i opisima** (korisnik, 2026-12-30): koristi obične reči razumljive putniku. Izbegavaj latinske izraze i stručne termine kad postoji jasan izraz iz svakodnevnog govora.
  - **Primer, kenotaf:** koristi „spomen-obeležje“, ijekavski „spomen-obilježje“, ili „spomenik“ kad odgovara delu. U Koritima je „Kenotaf Josipu Jovanoviću i drugovima“ postao „Spomen-obilježje Josipu Jovanoviću i drugovima“. Izraz „na mjestu pogibije“ koristi samo ako izvor potvrđuje da obilježje stoji na mjestu pogibije. U Koritima su obilježja uz stazu, a izvori borbu smještaju na Miljkovac.
- **Skraćenice**: NOB se nikad ne menja („palim borcima NOB“, „poginulima u NOB“; odluka korisnika 2026-10-18); ostale muškog roda menjaju se sa crticom (NOR-u, SKOJ-a, AVNOJ-u); ženski rod se ne menja (KPJ, KPH, NOV, NOVJ: „članovima KPJ“, „borcima NOV“).
- **Bista** (korisnik, 2026-12-28): samo ime u nominativu, bez „Bista“, „Doprsni kip“, „Биста на“ i „narodni heroj“, jer vrsta piše iznad naziva u prozoru, a pretraga (`src/utils/indeks.js`) bistu nalazi i po „Spomenik Petru Drapšinu“, pa se naziv ne menja zbog toga kako je lokalci zovu: „Ivo Lola Ribar“, „Dr Mladen Stojanović“, „Jože Kovačič“, „Васил Антевски Дрен“. Isto važi kad je zapis vrste `bista`, a izvor ga zove „Spomenik X“.
  - Više osoba: „Pino Budicin i Matteo Benussi“, „Braća Vuković“. Opšti nazivi ostaju („Biste narodnih heroja“, „Споменик на НОБ“, „Bista nepoznate osobe“).
  - Položaj („u školi“, „u kasarni“) ide u `polozaj`, ne u naziv.
  - `nazivEn` se ne upisuje kad je isto ime; ostaje za makedonske nazive, više osoba i strane ličnosti („Marshal Georgy Zhukov“).
  - Nominativ se ne izvodi nagađanjem iz genitiva: „Save“ je i Sava i Savo, „Mije“ i Mija i Mijo. Potvrđuju ga posveta, natpis, engleski naziv ili članak.
- **Ime u genitivu** (kuće, grobovi, statue): `genitiv('Josip Broz Tito')` iz `scripts/genitiv.py` daje „Josipa Broza Tita“. Pravila pokrivaju obične slučajeve, a `IZUZECI` one koje je čovek pregledao. Pregledaj svaki rezultat i nove izuzetke dopiši u `IZUZECI`. Prezime se menja kao istoimena reč (Šiljak → Šiljka, Patak → Patka); kad takve reči nema, „a“ ostaje (Skopljak → Skopljaka). Žensko prezime na suglasnik se ne menja.
- **Partijska tela** (izvor: znaci.org): Pokrajinski komitet KPJ za BiH; oblasni komitet za veliku oblast (Bosanska krajina, Hercegovina); okružni za grad i okolinu („Okružni komitet KPJ za južnu Hercegovinu“). Jedinice: „II krajiški NOP odred“ (KNOPO), „Romanijski NOP odred“.
- **Ostalo**:
  - složenice pišeš sa crticom („Spomen-ploča“);
  - raspon godina je „1941-1945“;
  - piši „Drugi svetski rat“, odnosno „Drugi svjetski rat“;
  - navodnici su „…“;
  - **ratno ime** pod kojim je borac bio poznat ulazi u naziv, i kad ga izvor izostavi (korisnik, 2026-12-31). Potvrđuje ga natpis, naslov ili prva rečenica članka; proveri i nadimak u nazivu fotografije. Skraćeno lično ime (Živorad – Žika) nije ratno ime. Stoji posle prezimena, bez crte i crtice, na svim jezicima („Žikica Jovanović Španac“, „Karel Destovnik Kajuh“, „Васил Антевски Дрен“); crtica ostaje samo u dvojnom prezimenu („Диме Поп-Атанасов“). Ista ličnost ima isto ime u svim zapisima;
  - kad izvor kaže samo vrstu, a natpis ili opis kome je posvećen, naziv nosi posvetu („Kameni beleg formiranju Prve zlatiborske čete“, ne „Kameni beleg“);
  - naziv je samo jedan, bez drugog u zagradi (korisnik, 2026-12-29): glavni je ime samog dela, a drugi ili opisni naziv ide u opis („Kameni buket“, u opisu „Glave četvoro narodnih heroja“);
  - naziv počinje velikim slovom i nema tačku na kraju;
  - **spomen-ploče i spomen-česme** su bez vrste u nazivu, jer ona piše iznad naziva u prozoru spomenika (korisnik, 2026-12-28): ljudi, porodice i jedinice u dativu („Palim borcima“, „Hasanu Kikiću“, „Prvoj proleterskoj brigadi“; slovenački „Padlim borcem“), a događaji, ustanove i mesta u nominativu („Formiranje Cazinskog partizanskog odreda“, „Mjesto rođenja Avde Hume“, „Kurirska postaja G-16“). Kad naziv spaja ljude i događaj ili mesto, oba dela su u dativu („Ustanku i palim borcima“). Engleski isto: „To Fallen Fighters“, „Formation of the Cazin Partisan Detachment“. Vrsta ostaje kad ostatak ne može da stoji sam („Spomen-ploča NOB“, „Spominska plošča na Gasilskem domu“, „Spomen-česma“) i kad česma ima vlastito ime („Spomen-česma Gorelica“);
  - **reljefi** su bez vrste (korisnik, 2026-12-28): portret nosi ime u nominativu, kao bista („Kosta Nađ“), delo svoj naslov bez navodnika („Pokošeni cvetovi“), a ostali kao ploče („Palim veslačima“, „Oslobođenje“). Vrsta ostaje kad ostatak ne može da stoji sam („Reljef NOB“, „Reljef na Bubnju“). **Freske** zadržavaju vrstu u nazivu („Freske o bici na Sutjesci“); **„Spomenik …“ se ne skraćuje** (korisnik, 2026-12-28): „Spomenik ustanku“ može biti autorski, kanonski naziv. I kod ostalih vrsta, osim bista, ploča, česama i reljefa, vrsta ostaje u nazivu dok korisnik ne odluči drugačije;
  - spomen-park, spomen-kompleks i spomen-područje bez sopstvenog imena nose ime mesta u nominativu, bez „u“ (korisnik, 2026-12-29): „Spomen-park Belica“, „Спомен-парк Маврово“. „U“ ostaje kad ga ima članak na Vikipediji („Spomen-park u Koraju“);
  - ime mesta ne ide na kraj naziva kad ostatak sam kaže o čemu je reč (osoba, jedinica, ustanova, tema), jer se mesto prikazuje posebno: „Spomenik Podunavskom partizanskom odredu“, ne „… u Inđiji“; „Stojan Ljubić“, ne „… u Leskovcu“. Mesto ostaje kad bi bez njega naziv bio opšti, jer je to uobičajen naziv („Partizansko groblje u Mostaru“, „Spomen-kosturnica u Varaždinu“), kad je deo vlastitog imena („Spomen-područje Jasenovac“) i kad je deo onoga čemu je spomenik posvećen („Spomenik žrtvama prinudnog rada u Borskom rudniku“, bitke, pokolji).

## Nazivi tura

Ture su deo interfejsa, pa im naziv prati jezik interfejsa, a ne državu (korisnik, 2026-10-19). U `data/ture.json` koristi oblik „Naselje ili oblast u NOB“ za `naziv.sh`, sh latinicom i za Sloveniju i Makedoniju, npr. „Beograd u NOB“, „Dolenjska u NOB“, „Prilep u NOB“ i „Pelagonija u NOB“. Engleski `naziv.en` ima oblik „Place or region in WW2“, npr. „Belgrade in WW2“ i „Eastern Serbia in WW2“, bez dugog prevoda skraćenice NOB. Izostavi prefikse država sa dvotačkom i ponavljanja poput „Srbija: istočna Srbija“. Pravilo važi za sve ture, nezavisno od toga imaju li viki članak; promena prikaznog naziva ne menja ID, obuhvat ni stanice ture.

## Ruski prevod

Postupak i rečnik su u [ruski.md](references/ruski.md).

## Kad se menja mnogo naziva

- Prvo prebroj obrasce i korisniku predloži pravilo, sa brojem stavki na koje deluje. Primeni tačno ono što je odobreno. Slične slučajeve koje usput nađeš predloži posebno, jer korisnik odobrava obim, ne samo ideju.
- U odobrenom samostalnom pregledu prvo upiši nesporne ispravke. Kad izvori ne razreše slučaj, u `data/provere/slucajevi.json` zabeleži ID, stari i predloženi tekst i razlog za nedoumicu. Pitanja iznesi na kraju pregleda, uz poređenje i link ka zapisu.
- Pri jezičkom usklađivanju pretražuj cele reči i čitaj ih u rečenici. Na primer, „dela metalne obloge“ postaje „dijela metalne obloge“, a „dela više autora“ postaje „djela više autora“. Kod veza u opisu proveri i vidljivi tekst, uz isti Q-ID. Navodnici su povod da proveriš izvorni naslov dela, kao kod Bakićevog „Pred strijeljanje“ u Gudovcu. Posle upisa ponovi pretragu i proveri dužinu teksta.
- Kad treba prevesti stotine slobodnih opisa, podeli ih na delove i daj pomoćnicima `references/prevod.md`. Posle spajanja ujednači izraze koje su delovi preveli različito (npr. „regional“, „place of death“ → „mjesto smrti“) i pregledaj uzorak.
- Na kraju proveri da nijedan naziv nema engleske reči i pokreni proveru iz skila `spomenici-provera`.
