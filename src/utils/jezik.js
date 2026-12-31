// @ts-check
import {ucitajIzSkladista, sacuvajUSkladiste} from './skladiste.js'
import {ucitajPaket} from './paketi.js'

const kljuc = 'spomenici-jezik'

export const jezici = {sh: 'Srpskohrvatski', en: 'English', ru: 'Русский'}
const podrzan = oznaka => Object.hasOwn(jezici, oznaka)

const domaci = ['sr', 'hr', 'bs', 'cnr', 'sl', 'mk']
const izPregledaca = () => navigator.languages
  .map(oznaka => oznaka.split('-')[0].toLowerCase())
  .map(oznaka => domaci.includes(oznaka) ? 'sh' : oznaka)
  .find(podrzan) ?? 'en'

const izAdrese = () => new URLSearchParams(location.search).get('jezik')

/** @type {string} */
const izabran = [izAdrese(), ucitajIzSkladista(kljuc)].find(podrzan) ?? izPregledaca()

const najduzeCekanjeRecnika = 5000
/** Ruski tekstovi interfejsa se preuzimaju samo uz ruski; bez njih se prikazuje engleski.
 * @type {{tekstovi: Record<string, any>, drzave: Record<string, string>} | undefined} */
const recnik = izabran === 'ru'
  ? await ucitajPaket('data/prevodi-ru-ui.json', AbortSignal.timeout(najduzeCekanjeRecnika)).catch(greska => console.error(greska))
  : undefined

export const jezik = izabran === 'ru' && !recnik ? 'en' : izabran

/** Prelaz na drugi jezik ponovo učitava stranicu; stanje je u istoriji pregledača, pa ga nova stranica zatiče.
 * @param {string} novi
 * @param {object} [stanje] */
export const promeniJezik = (novi, stanje) => {
  const adresa = new URL(location.href)
  if (sacuvajUSkladiste(kljuc, novi)) {
    adresa.searchParams.delete('jezik')
  } else {
    adresa.searchParams.set('jezik', novi)
  }
  history.replaceState({...history.state, ...stanje}, '', adresa.href)
  location.reload()
}

const jednina = n => n % 10 === 1 && n % 100 !== 11
const malo = n => [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)

const tekstovi = {
  izborJezika: {sh: 'Jezik', en: 'Language'},
  vrste: {sh: 'Vrste', en: 'Types'},
  ukljuciVrste: {sh: 'Uključi', en: 'Include'},
  nijednaVrsta: {sh: 'Nijedna vrsta', en: 'No types'},
  nijednaDrzava: {sh: 'Nijedna država', en: 'No countries'},
  jugoslavija: {sh: 'Jugoslavija', en: 'Yugoslavia'},
  okolneDrzave: {sh: 'Okolne države', en: 'Neighbouring countries'},
  praznaAutomatskaTura: {sh: 'Za izabrane vrste nema spomenika u turi.', en: 'This tour has no monuments of the selected types.'},
  prijavaNaslov: {sh: 'Dodaj spomenik', en: 'Add a monument'},
  prijavaDopuna: {sh: 'Dopuna podataka', en: 'Monument update'},
  dopuniPodatke: {sh: 'Dopuni podatke', en: 'Update details'},
  prijavaNaziv: {sh: 'Naziv spomenika (obavezno)', en: 'Monument name (required)'},
  prijavaLokacija: {sh: 'Lokacija — link iz mape (obavezno)', en: 'Location — map link (required)'},
  prijavaUputstvo: {
    sh: 'Pošalji lokaciju i naziv spomenika.',
    en: 'Send the location and name of the monument.',
  },
  prijavaOtvoriMejl: {sh: 'Otvori mejl', en: 'Open email'},
  prijavaKopiraj: {sh: 'Kopiraj mejl adresu', en: 'Copy email address'},
  prijavaKopirano: {sh: 'Adresa je kopirana.', en: 'Address copied.'},
  prijavaKopirajRucno: {sh: 'Kopiraj adresu ručno', en: 'Copy the address manually'},
  prijavaOpciono: {sh: 'Opciono: fotografija, kategorija, opis i ostali podaci.', en: 'Optional: photo, category, description and other details.'},
  prijavaNatpis: {sh: 'Natpis', en: 'Inscription'},
  prijavaGodina: {sh: 'Godina podizanja', en: 'Year built'},
  prijavaAutor: {sh: 'Autor spomenika', en: 'Monument author'},
  prijavaOstalo: {sh: 'Ostalo', en: 'Other'},
  prijavaDopunaUputstvo: {sh: 'Popuni samo ono što nedostaje ili je pogrešno.', en: 'Fill in only what is missing or wrong.'},
  prijavaBoljaSlika: {sh: 'Bolju fotografiju dodaj u prilog.', en: 'Attach a better photo if you have one.'},
  prijavaNemaSlike: {sh: 'Nemamo fotografiju ovog spomenika, pošalji je u prilogu ako možeš.', en: 'We have no photo of this monument, please attach one if you can.'},
  prijavaBonus: {sh: 'Bonus: dodaj spomenik na Google mapu', en: 'Bonus: add the monument to Google Maps'},
  prijavaGoogle: {
    sh: 'Ako želiš, dodaj spomenik koji nedostaje na Google mapu, pa pošalji njegov link. Ako već postoji, samo podeli njegovu lokaciju.',
    en: 'If you like, add a missing monument to Google Maps, then send its link. If it is already there, just share its location.',
  },
  navigacija: {sh: 'Navigacija', en: 'Navigate'},
  mesto: {sh: 'Google mapa', en: 'Google Maps'},
  dodajURutu: {sh: 'Dodaj u turu', en: 'Add to tour'},
  vecURuti: {sh: 'U turi', en: 'In your tour'},
  trenutnaRuta: {sh: 'Aktivna tura', en: 'Active tour'},
  izaberiTuru: {sh: 'Izaberi turu', en: 'Choose a tour'},
  lista: {sh: 'Želim posetiti', en: 'Want to visit'},
  posetio: {sh: 'Posećeno', en: 'Visited'},
  mojaPoseta: {sh: 'Moja poseta', en: 'My visit'},
  filteri: {sh: 'Filteri', en: 'Filters'},
  pretraga: {sh: n => `Pretraži ${n} spomenika NOB`, en: n => `Search ${n} Yugoslav WWII monuments`},
  pretragaTure: {sh: 'Pretraži stanice ture', en: 'Search stops on this tour'},
  rezultatiPretrage: {sh: n => `Rezultati (${n})`, en: n => `Results (${n})`},
  josRezultata: {sh: 'Prikaži još rezultata', en: 'Show more results'},
  filteriCeleMape: {sh: 'Opšti filteri su dostupni na celoj mapi', en: 'General filters are available on the full map'},
  obrisi: {sh: 'Obriši', en: 'Clear'},
  resetFiltera: {sh: 'Reset', en: 'Reset'},
  zatvori: {sh: 'Zatvori', en: 'Close'},
  uvecajSliku: {sh: 'Uvećaj fotografiju', en: 'Enlarge photo'},
  uBlizini: {sh: 'U blizini', en: 'Nearby'},
  vazdusnom: {sh: 'vazdušnom linijom', en: 'as the crow flies'},
  nemaPotvrdjenihLokacija: {sh: 'Nema spomenika sa potvrđenom lokacijom.', en: 'No monuments with a confirmed location.'},
  vise: {sh: 'Više', en: 'Read more'},
  nekad: {sh: 'Nekad', en: 'Then'},
  decenija: {sh: godina => `${godina}-te`, en: godina => `${godina}s`},
  sad: {sh: 'Sad', en: 'Now'},
  slikaPrikazuje: {
    sh: {
      model: 'model',
      izrada: 'izrada',
      podizanje: 'podizanje',
      otkrivanje: 'otkrivanje',
      prvobitno: 'prvobitni izgled',
      drugoMesto: 'na prvobitnom mestu',
      preRusenja: 'pre rušenja',
    },
    en: {
      model: 'model',
      izrada: 'in the making',
      podizanje: 'under construction',
      otkrivanje: 'unveiling',
      prvobitno: 'original appearance',
      drugoMesto: 'at its original site',
      preRusenja: 'before its destruction',
    },
  },
  poredjenjeSlika: {sh: 'Fotografije nekad i sad', en: 'Photos then and now'},
  slikaSpomenika: {sh: mesto => `Spomenik ${mesto}`, en: mesto => `Monument in ${mesto}`},
  nadjeno: {
    sh: (n, ukupno) => `${n} od ${ukupno} spomenika`,
    en: (n, ukupno) => `${n} of ${ukupno} monuments`,
  },
  brojSpomenika: {
    sh: n => `${n} ${jednina(n) ? 'spomenik' : 'spomenika'}`,
    en: n => `${n} monument${n === 1 ? '' : 's'}`,
  },

  rusevine: {sh: 'Ruševine', en: 'Ruins'},
  uklonjen: {sh: 'Uklonjen', en: 'Removed'},
  ostecen: {sh: 'Oštećen', en: 'Damaged'},
  zatvoren: {sh: 'Zatvoren', en: 'Closed'},
  nepoznato: {sh: 'Nepoznato', en: 'Unknown'},
  podatakIz: {sh: godina => `podatak iz ${godina}`, en: godina => `as of ${godina}`},

  grupaStanje: {sh: 'Stanje', en: 'Condition'},
  postoji: {sh: 'Očuvan', en: 'Standing'},
  priblizno: {sh: 'Približna lokacija', en: 'Approximate location'},
  bezGeolokacije: {sh: 'Bez geolokacije', en: 'No geolocation'},
  bezPolozaja: {sh: 'Bez lokacije', en: 'No location'},
  grupaLokacija: {sh: 'Lokacija', en: 'Location'},
  tacnaLokacija: {sh: 'Tačna', en: 'Exact'},
  pribliznaLokacija: {sh: 'Približna', en: 'Approximate'},
  bezLokacije: {sh: 'Nepoznata', en: 'Unknown'},
  grupaPoseta: {sh: 'Moje posete', en: 'My visits'},
  grupaDrzava: {sh: 'Država', en: 'Country'},
  sveDrzave: {sh: 'Sve države', en: 'All countries'},
  grupaPeriod: {sh: 'Period', en: 'Period'},
  sviPeriodi: {sh: 'Sve', en: 'All'},
  yu: {sh: 'Yu', en: 'Yugoslav'},
  postYu: {sh: 'Post-Yu', en: 'Post-Yugoslav'},
  grupaAutor: {sh: 'Autor', en: 'Artist'},
  autori: {sh: 'Autori', en: 'Artists'},
  mapaSpomenika: {sh: 'Mapa spomenika', en: 'Monuments map'},
  nemaDelaAutora: {sh: 'Za ovog autora nema evidentiranih spomenika.', en: 'There are no monuments recorded for this artist.'},
  posveta: {sh: 'Posvećeno', en: 'Dedicated to'},
  narodniHeroj: {sh: 'Narodni heroj', en: 'People’s Hero'},
  narodniHeroji: {sh: 'Narodni heroji', en: 'People’s Heroes'},
  deoCeline: {sh: 'Deo celine', en: 'Part of'},
  uCelini: {sh: 'U ovoj celini', en: 'In this complex'},
  ceoOpis: {sh: 'Ceo opis', en: 'Full description'},
  natpis: {sh: 'Natpis', en: 'Inscription'},
  izvorniNatpis: {sh: 'Izvorni natpis', en: 'Original inscription'},
  natpisNedostupan: {sh: 'Natpis nije učitan. Proveri internet i otvori ga ponovo.', en: 'Inscription not loaded. Check your connection and open it again.'},
  sviAutori: {sh: 'Svi autori', en: 'All artists'},
  ponistiAutora: {sh: 'Poništi izbor autora', en: 'Clear artist selection'},
  traziAutora: {sh: 'Traži autora', en: 'Find an artist'},
  nemaAutora: {sh: 'Nema pronađenih autora', en: 'No artists found'},
  'spomen-park': {sh: 'Spomen-park', en: 'Memorial park'},
  spomenik: {sh: 'Spomenik', en: 'Monument'},
  statua: {sh: 'Statua', en: 'Statue'},
  biste: {sh: 'Biste', en: 'Busts'},
  bista: {sh: 'Bista', en: 'Bust'},
  reljef: {sh: 'Reljef', en: 'Relief'},
  freska: {sh: 'Freska', en: 'Fresco'},
  'spomen-kuca': {sh: 'Spomen-kuća', en: 'Memorial house'},
  'spomen-obelezje': {sh: 'Spomen-obeležje', en: 'Memorial marker'},
  'spomen-cesma': {sh: 'Spomen-česma', en: 'Memorial fountain'},
  'spomen-ploca': {sh: 'Spomen-ploča', en: 'Memorial plaque'},
  'spomen-groblje': {sh: 'Spomen-groblje', en: 'Memorial cemetery'},
  groblje: {sh: 'Groblje', en: 'Cemetery'},
  muzej: {sh: 'Muzej', en: 'Museum'},
  legenda: {sh: 'Legenda', en: 'Legend'},
  autoriMape: {sh: 'Autori mape', en: 'Map credits'},
  grupaVrste: {sh: 'Vrsta', en: 'Type'},
  sveVrste: {sh: 'Sve vrste', en: 'All types'},
  objasnjenjaVrsta: {sh: 'Šta znače vrste', en: 'What the types mean'},
  opisiVrsta: {
    sh: {
      'spomen-park': 'Uređen prostor sa više spomenika.',
      muzej: 'Muzej ili muzejska celina.',
      spomenik: 'Veća skulptura, obično apstraktna.',
      'spomen-groblje': 'Memorijalni kompleks sa grobovima palih boraca i žrtava fašizma.',
      statua: 'Jedna ili više ljudskih figura.',
      bista: 'Poprsje istaknute ličnosti iz NOB.',
      reljef: 'Prizor iz NOB u kamenu ili bronzi.',
      freska: 'Prizor iz NOB na zidu: freska, mural ili mozaik.',
      'spomen-kuca': 'Kuća uređena kao mesto sećanja.',
      'spomen-obelezje': 'Kamen, zid ili stub podignut u znak sećanja.',
      'spomen-cesma': 'Česma podignuta kao spomenik.',
      groblje: 'Jedan ili više ratnih grobova.',
      'spomen-ploca': 'Natpis o ljudima ili događajima iz NOB.',
    },
    en: {
      'spomen-park': 'A landscaped area with several monuments.',
      muzej: 'A museum or museum complex.',
      spomenik: 'A larger sculpture, usually abstract.',
      'spomen-groblje': 'A memorial complex with graves of fallen fighters and victims of fascism.',
      statua: 'One or more human figures.',
      bista: 'Head and shoulders of a prominent WWII figure.',
      reljef: 'A scene from WWII in stone or bronze.',
      freska: 'A WWII scene on a wall: fresco, mural or mosaic.',
      'spomen-kuca': 'A house kept as a memorial.',
      'spomen-obelezje': 'A stone, wall or pillar put up in remembrance.',
      'spomen-cesma': 'A fountain built as a memorial.',
      groblje: 'One or more war graves.',
      'spomen-ploca': 'An inscription about people or events from WWII.',
    },
  },
  ruineJednina: {sh: 'Ruševina', en: 'Ruin'},
  grupaPosetaJednina: {sh: 'Moja poseta', en: 'My visit'},
  nestao: {sh: 'Uklonjen — nema šta da se vidi', en: 'Removed — nothing left to see'},

  predlozeneRute: {sh: 'Predložene ture', en: 'Suggested tours'},
  praznaRuta: {
    sh: 'Još nema stanica. Dodaj spomenike dugmetom <b>Dodaj u turu</b> u njihovim detaljima ili izaberi neku od predloženih tura.',
    en: 'No stops yet. Add monuments with <b>Add to tour</b> in their details, or pick one of the suggested tours.',
  },
  redosled: {sh: 'Optimizuj redosled', en: 'Optimize order'},
  ukloniRutu: {sh: 'Ukloni turu', en: 'Remove tour'},
  opisCuvenih: {sh: 'Najpoznatija mesta sećanja u Jugoslaviji', en: 'The best-known memorial sites of Yugoslavia'},
  stanice: {
    sh: n => `${n} ${malo(n) ? 'stanice' : 'stanica'}`,
    en: n => `${n} stop${n === 1 ? '' : 's'}`,
  },
  gore: {sh: 'Pomeri gore', en: 'Move up'},
  dole: {sh: 'Pomeri dole', en: 'Move down'},
  ukloni: {sh: 'Ukloni', en: 'Remove'},

  ranijeSlike: {sh: 'Ranije fotografije', en: 'Previous photos'},
  sledeceSlike: {sh: 'Sledeće fotografije', en: 'Next photos'},

  lokacijaNepodrzana: {sh: 'Lokacija nije podržana', en: 'Location is not supported'},
  lokacijaNedostupna: {sh: 'Lokacija nije dostupna', en: 'Location is not available'},
  vanMape: {sh: 'Tvoja lokacija je van mape', en: 'Your location is outside the map'},

  podaciNedostupni: {sh: 'Spomenici nisu učitani. Proveri vezu i otvori stranicu ponovo.', en: 'Monuments could not be loaded. Check your connection and reload the page.'},
  podaciDelimicni: {sh: 'Prikazan je samo deo spomenika. Proveri vezu i otvori stranicu ponovo.', en: 'Only some monuments are shown. Check your connection and reload the page.'},
  filtriraniRezultati: {sh: 'Prema pretrazi i filterima', en: 'Matching search and filters'},
  locirajMe: {sh: 'Lociraj me', en: 'Locate me'},
}

const mnozina = new Intl.PluralRules('ru')

/** Upisuje vrednosti u oznake {{…}} redom kojim su navedene; oblik po broju bira prva vrednost.
 * @param {string | Record<string, string>} tekst */
const popuni = (tekst, vrednosti) => {
  const oblik = typeof tekst === 'string' ? tekst : tekst[mnozina.select(vrednosti[0])]
  let i = 0
  return oblik.replace(/\{\{\w+\}\}/g, () => vrednosti[i++])
}

export const t = (kljuc, ...vrednosti) => {
  const izRecnika = recnik?.tekstovi[kljuc]
  if (izRecnika) return vrednosti.length ? popuni(izRecnika, vrednosti) : izRecnika
  const tekst = tekstovi[kljuc][jezik] ?? tekstovi[kljuc].en
  return typeof tekst === 'function' ? tekst(...vrednosti) : tekst
}

/** Naziv vrste na svim učitanim jezicima, za pretragu.
 * @returns {Record<string, string>} */
export const naziviVrste = vrsta => recnik ? {...tekstovi[vrsta], ru: recnik.tekstovi[vrsta]} : tekstovi[vrsta]

const drzave = {
  Austria: 'Austrija',
  'Bosnia and Herzegovina': 'Bosna i Hercegovina',
  Croatia: 'Hrvatska',
  Greece: 'Grčka',
  Hungary: 'Mađarska',
  Italy: 'Italija',
  Kosovo: 'Kosovo',
  Macedonia: 'Makedonija',
  Montenegro: 'Crna Gora',
  Serbia: 'Srbija',
  Slovenia: 'Slovenija',
}

export const domaciNazivDrzave = drzava => drzave[drzava] || drzava

export const nazivDrzave = drzava => recnik?.drzave[drzava] ?? (jezik === 'sh' ? domaciNazivDrzave(drzava) : drzava)

const jugoslovenske = ['Bosnia and Herzegovina', 'Croatia', 'Kosovo', 'Macedonia', 'Montenegro', 'Serbia', 'Slovenia']
const poNazivu = spisak => spisak.sort((a, b) => nazivDrzave(a).localeCompare(nazivDrzave(b), jezik))

/** Sve države sa mape, za filtere. */
export const grupeDrzava = [
  {naziv: t('jugoslavija'), drzave: poNazivu([...jugoslovenske])},
  {naziv: t('okolneDrzave'), drzave: poNazivu(Object.keys(drzave).filter(d => !jugoslovenske.includes(d)))},
]
