// @ts-check
import {ucitajIzSkladista, sacuvajUSkladiste} from './skladiste.js'

const kljuc = 'spomenici-jezik'

const domaci = ['sh', 'sr', 'hr', 'bs', 'cnr', 'sl', 'mk']
const izPregledaca = () => navigator.languages.some(j => domaci.includes(j.split('-')[0].toLowerCase())) ? 'sh' : 'en'

const izAdrese = () => new URLSearchParams(location.search).get('jezik')

const izbor = izAdrese() ?? ucitajIzSkladista(kljuc)
export const jezik = izbor === 'sh' || izbor === 'en' ? izbor : izPregledaca()

export const promeniJezik = novi => {
  const adresa = new URL(location.href)
  if (sacuvajUSkladiste(kljuc, novi)) {
    adresa.searchParams.delete('jezik')
  } else {
    adresa.searchParams.set('jezik', novi)
  }
  if (adresa.href === location.href) location.reload()
  else location.assign(adresa.href)
}

const jednina = n => n % 10 === 1 && n % 100 !== 11
const malo = n => [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100)

const tekstovi = {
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
  foto: {sh: 'Foto', en: 'Photo'},
  nekad: {sh: 'Nekad', en: 'Then'},
  sad: {sh: 'Sad', en: 'Now'},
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
  viseOAutoru: {sh: 'Više o autoru', en: 'About the artist'},
  ucitavanjeDelaAutora: {sh: 'Učitavanje spomenika…', en: 'Loading monuments…'},
  nemaDelaAutora: {sh: 'Za ovog autora nema evidentiranih spomenika.', en: 'There are no monuments recorded for this artist.'},
  posveta: {sh: 'Posvećeno', en: 'Dedicated to'},
  deoCeline: {sh: 'Deo celine', en: 'Part of'},
  uCelini: {sh: 'U ovoj celini', en: 'In this complex'},
  spomeniciUCelini: {sh: n => `Spomenici u celini (${n})`, en: n => `Monuments in this complex (${n})`},
  natpis: {sh: 'Natpis', en: 'Inscription'},
  natpisNedostupan: {sh: 'Natpis nije učitan. Proveri internet i otvori ga ponovo.', en: 'Inscription not loaded. Check your connection and open it again.'},
  sviAutori: {sh: 'Svi autori', en: 'All artists'},
  ponistiAutora: {sh: 'Poništi izbor autora', en: 'Clear artist selection'},
  traziAutora: {sh: 'Traži autora', en: 'Find an artist'},
  nemaAutora: {sh: 'Nema pronađenih autora', en: 'No artists found'},
  istaknut: {sh: 'Čuveni spomenik', en: 'Iconic monument'},
  'spomen-park': {sh: 'Spomen-park', en: 'Memorial park'},
  spomenik: {sh: 'Spomenik', en: 'Monument'},
  statua: {sh: 'Statua', en: 'Statue'},
  bista: {sh: 'Bista', en: 'Bust'},
  reljef: {sh: 'Reljef', en: 'Relief'},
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
      istaknut: 'Jedno od najpoznatijih mesta sećanja na mapi.',
      'spomen-park': 'Uređen prostor sa više spomenika.',
      muzej: 'Muzej ili veća muzejska celina.',
      spomenik: 'Veće umetničko delo, obično apstraktnog oblika.',
      'spomen-groblje': 'Memorijalni kompleks sa grobovima boraca i žrtava.',
      statua: 'Ljudska figura ili grupa figura.',
      bista: 'Glava ili poprsje jedne osobe.',
      reljef: 'Ispupčen prizor na zidu ili ploči.',
      'spomen-kuca': 'Rodna ili druga kuća uređena kao mesto sećanja.',
      'spomen-obelezje': 'Manji spomenik: kamen, zid ili stub sa natpisom.',
      'spomen-cesma': 'Česma podignuta u spomen na borce ili žrtve.',
      groblje: 'Obično groblje ili pojedinačan grob boraca ili žrtava.',
      'spomen-ploca': 'Samo ploča sa natpisom, najčešće na zgradi.',
    },
    en: {
      istaknut: 'One of the best-known memorial sites on the map.',
      'spomen-park': 'A landscaped area with several monuments.',
      muzej: 'A museum or a larger museum complex.',
      spomenik: 'A larger work of art, usually abstract.',
      'spomen-groblje': 'A memorial complex with graves of fighters and victims.',
      statua: 'A human figure or a group of figures.',
      bista: 'The head or upper body of one person.',
      reljef: 'A raised scene on a wall or plaque.',
      'spomen-kuca': 'A birthplace or other house kept as a memorial.',
      'spomen-obelezje': 'A smaller monument: a stone, wall or pillar with an inscription.',
      'spomen-cesma': 'A fountain built in memory of fighters or victims.',
      groblje: 'An ordinary cemetery or a single grave of fighters or victims.',
      'spomen-ploca': 'Just a plaque with an inscription, usually on a building.',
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
  opisIstaknutih: {sh: 'Remek-dela jugoslovenskog brutalizma', en: 'Masterpieces of Yugoslav brutalism'},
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

export const t = (kljuc, ...vrednosti) => {
  const tekst = tekstovi[kljuc][jezik]
  return typeof tekst === 'function' ? tekst(...vrednosti) : tekst
}

/** Naziv vrste na oba jezika, za pretragu. */
export const naziviVrste = vrsta => tekstovi[vrsta]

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

export const nazivDrzave = drzava => jezik === 'sh' ? domaciNazivDrzave(drzava) : drzava

const jugoslovenske = ['Bosnia and Herzegovina', 'Croatia', 'Kosovo', 'Macedonia', 'Montenegro', 'Serbia', 'Slovenia']
const poNazivu = spisak => spisak.sort((a, b) => nazivDrzave(a).localeCompare(nazivDrzave(b)))

/** Sve države sa mape, za filtere. */
export const grupeDrzava = [
  {naziv: t('jugoslavija'), drzave: poNazivu([...jugoslovenske])},
  {naziv: t('okolneDrzave'), drzave: poNazivu(Object.keys(drzave).filter(d => !jugoslovenske.includes(d)))},
]
