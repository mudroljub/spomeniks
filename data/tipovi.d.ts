// Tip podataka u data/*.json. Pravila pisanja vrednosti (jezik naziva, pravopis, slike): .claude/skills/spomenici-zetva/references/standard.md.
// U JS fajlu: /** @type {import('../data/tipovi').Spomenik} */

export type Drzava = 'Slovenia' | 'Croatia' | 'Bosnia and Herzegovina' | 'Serbia' | 'Montenegro' | 'Macedonia' | 'Kosovo' | 'Italy' | 'Austria' | 'Hungary' | 'Greece'

export type Vrsta = 'spomenik' | 'spomen-obelezje' | 'spomen-cesma' | 'spomen-park' | 'spomen-groblje' | 'muzej' | 'statua' | 'biste' | 'bista' | 'reljef' | 'freska' | 'spomen-kuca' | 'groblje' | 'spomen-ploca'

/** prazno: nema podatka da spomenik nije očuvan (može biti i nepoznato) */
export type Stanje = 'rusevine' | 'uklonjen' | 'ostecen' | 'zatvoren' | 'nepoznato'

/** tekst po jeziku interfejsa (opis, naziv posvete ili ture); en samo kad se razlikuje od sh */
export interface Prevod {
  sh: string
  en?: string
}

export interface Koordinate {
  lat: number
  lng: number
}

/** Ceo zapis spomenika na mapi, kakav vide alati i aplikacija. Fajlovi mape (data/spomenici-istaknuti.json i
 * data/spomenici-ostali.json) imaju samo polja za crtanje mape; polja za prozor, pretragu i filtere (googleCid, wiki, wikiEn,
 * slikaPotpis, slikaIzvor, opis, godina, autor, posveta) su u data/detalji.json, `nazivEn` u data/prevodi-en.json, engleski opis u data/opisi-en.json, a tekst natpisa u data/natpisi.json.
 * Fajlovi mape su zapisani po poljima, da se bolje sažimaju: {id: [...], lat: [...], naziv: [...]}, a null je polje kog zapis nema.
 * alati/zapis.py ih spaja pri učitavanju i razdvaja pri čuvanju; aplikacija ih dopunjuje kad stignu, posle prvog crtanja. */
export interface Spomenik {
  /** jedinstven ključ: mala ASCII slova, cifre i crtice, npr. "banja-luka-maslesa" */
  id: string
  /** 7 decimala */
  koordinate: Koordinate
  /** tačka je približna (npr. centar sela); potvrđen mali park sa spomenikom dovoljan je bez ove oznake, veliki park zahteva uži položaj */
  priblizno?: boolean
  /** postavlja aplikacija, nije u podacima: poznato je samo naselje, pa je tačka njegov centar */
  bezLokacije?: boolean
  /** mesto, „Grad (deo grada)“, npr. "Beograd (Banjica)" */
  mesto: string
  /** konkretan opis položaja ili adresa (npr. „Ispred osnovne škole“), na jeziku izvora; u prozoru spomenika samo uz `priblizno` */
  polozaj?: string
  /** `id` parka, groblja ili druge celine u kojoj spomenik stoji; celina je zaseban zapis na mapi i sama nema ovo polje.
   * Izdaleka se vidi samo celina, sa brojem svojih spomenika i važnošću najvažnijeg među njima. */
  celina?: string
  /** Ukupan broj bisti u zbirnom zapisu kad sve pojedinačne biste još nisu povezane. */
  brojBisti?: number
  /** domaći naziv, na jeziku i pismu države; bez poznatog imena samo vrsta („Spomenik“, „Spomen-ploča“) */
  naziv: string
  /** engleski naziv, samo kad se razlikuje od domaćeg; aplikacija ga preuzima samo na engleskom */
  nazivEn?: string
  /** jedna ili dve rečenice o tome šta se tu desilo ili čemu je posvećen; sh latinicom (i za Sloveniju i Makedoniju) i en,
   * oba obavezna. „[tekst](Q-id)“ je link na stranicu posvete. */
  opis?: Prevod
  vrsta: Vrsta
  /** važnost, za redosled i zum na mapi (docs/BODOVANJE.md); računa se pri čuvanju po alati/bodovanje.py */
  ocena: number
  /** redosled među jednako ocenjenim, veći ide prvi; računa se zajedno sa ocenom */
  prednost: number
  drzava: Drzava
  /** ID Google mesta, samo cifre */
  googleCid?: string
  /** domaći članak na Vikipediji o konkretnom spomeniku; ne o posveti, mestu ili autoru */
  wiki?: string
  /** engleski članak na Vikipediji o konkretnom spomeniku */
  wikiEn?: string
  /** "slike/spomenici/<id>.webp"; u fajlovima mape se ta standardna putanja ne upisuje (oznacava je `slikaOdnos`), a alati i aplikacija je vracaju pri ucitavanju */
  slika?: string
  /** širina / visina slike; postoji uvek uz `slika` */
  slikaOdnos?: number
  /** „Autor, licenca“ */
  slikaPotpis?: string
  /** strana sa koje je slika preuzeta (fajl na Wikimedia Commons, izuzetno fotografija na Google mapi); potpis slike vodi na nju */
  slikaIzvor?: string
  /** glavna slika uklonjenog ili srušenog spomenika je stara, pa nosi oznaku „Nekad“, i bez `poredjenje`; godina ili decenija snimka kao u `SlikaPoredjenja`, a `true` kad nije poznata */
  slikaNekad?: true | string
  /** slike istog spomenika iz drugog vremena, za poređenje sa glavnom; i kad je spomenik ceo ili uklonjen */
  poredjenje?: SlikaPoredjenja[]
  /** godina podizanja za prikaz, npr. "1961", "1958-1960" ili "pre 1960" */
  godina?: string
  /** autori spojeni sa „ & “ */
  autor?: string
  /** tekst natpisa sa spomenika, doslovno; novi red samo gde ima smisla (potpis, datum, ime i godine, stih), prazan red između ploča.
   * U aplikaciji je `true` dok se tekst ne preuzme iz data/natpisi.json (kad korisnik otvori natpis); alati uvek vide tekst. */
  natpis?: string | true
  /** Wikidata stavke iz data/posvete.json, npr. ["Q82914"], ili kratak opis posvete bez odgovarajućeg članka. */
  posveta?: string[] | string
  stanje?: Stanje
  /** samo uz stanje `zatvoren`, upisuje se ručno: mesto vredi videti i kad se ne može ući (docs/BODOVANJE.md) */
  vrediSpolja?: boolean
  /** do mesta se ne može doći slobodno, npr. vojni krug uz dozvolu; upisuje se ručno, samo `true` (docs/BODOVANJE.md) */
  nepristupacan?: boolean
  /** godina izvora stanja kad je stariji, pa stanje možda više ne važi; računa je `sacuvaj_bazu` iz data/izvori/izvori-stanja.json */
  stanjeGodina?: number
}

export interface SlikaPoredjenja {
  /** "slike/poredjenje/<id>-<redni broj>.webp" */
  slika: string
  /** širina / visina slike */
  odnos: number
  /** glavna slika dobija suprotnu oznaku */
  kada: 'nekad' | 'sad'
  /** godina ili decenija snimka, npr. "1981" ili "1980-ih"; izostavlja se kad nije poznata */
  godina?: string
  /** šta slika prikazuje kad to nije samo raniji izgled; tekst uz godinu u potpisu je `slikaPrikazuje` u src/utils/jezik.js */
  prikazuje?: 'model' | 'izrada' | 'podizanje' | 'otkrivanje' | 'prvobitno' | 'drugoMesto' | 'preRusenja'
  potpis: string
  /** `potpis` je ime fotografa ili nosi licencu, pa se prikazuje; inače je knjiga ili sajt, koji potpis ne navodi */
  fotograf?: true
  izvor?: string
}

/** data/posvete.json: osoba, jedinica, događaj ili mesto kome su spomenici posvećeni, po Wikidata oznaci. */
export interface Posveta {
  naziv: Prevod
  wiki?: string
  wikiEn?: string
  /** narodni heroj; prenosi se iz mreže znanja (`znanje.py`) */
  heroj?: true
  /** događaj iz Drugog svetskog rata sa svojim vremenom i mestom (docs/BODOVANJE.md) */
  ratniDogadjaj?: true
}

/** Geografski obuhvat: drzave, gradski pravougaonik, koridor putovanja ili oblast. */
export interface OblastTure {
  drzave: Drzava[]
  /** gradska naselja; deo u zagradi u polju mesto ne menja pripadnost gradu */
  mesta?: string[]
  /** jug, zapad, sever, istok */
  granice?: [number, number, number, number]
  /** putanja koridora, tacke [lat, lng] */
  putanja?: [number, number][]
  /** najveca udaljenost od putanje u kilometrima */
  sirinaKm?: number
  /** granica istorijske oblasti, temena [lat, lng]; deo van izabranih drzava se ne racuna */
  poligon?: [number, number][]
}

/** data/ture.json: definicije bez rucnog spiska stanica. */
export interface DefinicijaTure {
  id: string
  naziv: {sh: string, en: string}
  oblast: OblastTure
  wiki?: string
  /** samo cuveni spomenici umesto korisnikovih vrsta, za ture koje bi inace imale stotine stanica (cela drzava) */
  samoCuveni?: true
  /** Viši prag ocene za turu sa samoCuveni. Podrazumevan je opšti prag čuvenih. */
  najmanjaOcena?: number
  /** grupa na spisku tura kad nije prva drzava oblasti: pokrajina sa svojim glavnim stabom u NOB */
  grupa?: 'Vojvodina'
}

/** Automatski izabrane stanice; prikaz ih rasporedjuje za obilazak. */
export interface Tura {
  id: string
  naziv: {sh: string, en: string}
  spomenici: string[]
  /** članak o temi ture, nezavisno od članaka pojedinačnih spomenika */
  wiki?: string
}

/** moguća, nepotvrđena lokacija spomenika bez lokacije */
export interface Kandidat extends Koordinate {
  izvor: string
  opis: string
}

/** data/van-mape/bez_lokacije.json: poznat spomenik koji još ne možemo da smestimo na mapu.
 * Ista polja kao Spomenik, bez koordinata, uz tačku naselja i podatke koji pomažu da se spomenik pronađe. `id` je trajan i ostaje isti
 * kad stavka pređe na mapu, pa ga koriste veze iz knjiga (`cilj`) i izveštaja (`radniId`).
 * `slika` je kopija u "slike/bez-lokacije/<ime>.webp" (400 px, uz `slikaPotpis` i `slikaOdnos`); pri prebacivanju u bazu prelazi u slike/spomenici/<id>.webp.
 * Izuzetak: u 54 starije stavke `slika` je ime fajla na Vikipediji, koji treba preuzeti. */
export interface SpomenikBezLokacije extends Omit<Spomenik, 'koordinate' | 'bezLokacije' | 'celina'> {
  /** centar naselja iz polja `mesto`, u opštini iz izvora, a bez njega na OSM-u sedište opštine; uz filter „Bez lokacije i slike“ spomenik se tu prikazuje na mapi */
  naselje: Koordinate
  /** moguće, nepotvrđene lokacije */
  kandidati?: Kandidat[]
}

/** data/van-mape/arhiva.json: zapis koji aplikacija ne prikazuje: uklonjen, a nije spomen-park, muzej ni spomenik, srušen bez tačne tačke a nije čuven, ili prenamenjen tako da od NOB obeležja nije ostalo ništa.
 * Isti `id` i polja kao Spomenik ili SpomenikBezLokacije, uz obavezno `stanje`; `slika` je u "slike/arhiva/<id>.webp". */
export type SpomenikArhive = (Spomenik | SpomenikBezLokacije) & {stanje: Stanje}

/** data/provere/provere-spomenika.json: ID spomenika → provere, nezavisno od prelaska na mapu. */
export interface ProvereSpomenika {
  /** ishod pokušaja lociranja koji nije dao tačku: kada, iz kog izvora i šta je utvrđeno */
  proveraLokacije?: {datum: string, izvor: string, ishod: string, napomena?: string}
  /** ishod provere opstanka zapisa koji je povučen sa mape; prethodniId je njegov raniji id u bazi */
  proveraOpstanka?: {datum: string, prethodniId: string, ishod: string, razlog: string, izvestaj: string}
}
