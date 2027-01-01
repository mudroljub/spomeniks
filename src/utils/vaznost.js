// @ts-check
/** @typedef {import('../../data/tipovi').Spomenik} Spomenik */

/** Redosled u legendi, filterima i izboru za ture.
 * @type {import('../../data/tipovi').Vrsta[]} */
export const vrstePoVaznosti = [
  'spomen-park', 'muzej', 'spomenik', 'spomen-groblje', 'statua', 'biste', 'bista', 'spomen-kuca',
  'spomen-obelezje', 'reljef', 'freska', 'spomen-cesma', 'groblje', 'spomen-ploca',
]

/** @param {Spomenik['vrsta']} vrsta */
export const vrstaFiltera = vrsta => vrsta === 'biste' ? 'bista' : vrsta
export const vrsteFiltera = vrstePoVaznosti.filter(vrsta => vrstaFiltera(vrsta) === vrsta)
/** Ocenu računa alati/bodovanje.py, a razlozi za pragove su u docs/BODOVANJE.md. Isti prag je u bodovanje.py. */
export const pragCuvenih = 8
/** Čuven je spomenik sa visokom ocenom, bez obzira na vrstu; u legendi i filterima vodi se samo po vrsti.
 * @param {Pick<Spomenik, 'ocena'>} spomenik */
export const cuven = ({ocena}) => ocena >= pragCuvenih

/** @typedef {Pick<Spomenik, 'ocena' | 'prednost' | 'bezLokacije'>} Ocenjen */
/** Jedan broj za ceo redosled: po oceni, a na kraju oni kojima se zna samo naselje.
 * Najmanja razlika u oceni je pola boda (1000), a prednost pri izjednačenju ima najviše 739, pa je ne nadjačava.
 * @param {Ocenjen} spomenik */
export const prioritetPrikaza = spomenik => spomenik.ocena * 2000 + spomenik.prednost - (spomenik.bezLokacije ? 50000 : 0)
/** Za sortiranje od najvažnijeg; među jednakima odlučuje id, da redosled bude stalan.
 * @param {Ocenjen & {id: string}} a
 * @param {Ocenjen & {id: string}} b */
export const poOceni = (a, b) => prioritetPrikaza(b) - prioritetPrikaza(a) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
/** Približni su uvek ispod tačnih, da ih ne zaklone.
 * @param {Ocenjen & Pick<Spomenik, 'priblizno'>} spomenik */
export const slojSpomenika = spomenik => spomenik.priblizno ? -10000 : Math.round(prioritetPrikaza(spomenik) * 0.2)

const pocetniZum = 0
export const zumVaznih = 8 // ocena 5 i više
const najvisaOcenaObicnePloce = 2 // ploča bez značaja inače bi prekrila gradove
/** Na velikom ekranu bi pragovi za telefon na zumu 10 doneli i preko 500 ikonica odjednom. */
const zumovi = {
  telefon: {odOcene: [[pragCuvenih, pocetniZum], [5, zumVaznih], [4, 9], [3, 10], [2, 11], [0, 12]], obicnePloce: 13},
  racunar: {odOcene: [[pragCuvenih, pocetniZum], [5, zumVaznih], [4, 9], [3, 11], [2, 12], [0, 14]], obicnePloce: 14},
}
/** @param {Pick<Spomenik, 'ocena' | 'vrsta'>} spomenik
 * @param {keyof typeof zumovi} ekran */
export const najmanjiZum = ({ocena, vrsta}, ekran) => {
  const {odOcene, obicnePloce} = zumovi[ekran]
  if (vrsta === 'spomen-ploca' && ocena <= najvisaOcenaObicnePloce) return obicnePloce
  return odOcene.find(([najmanje]) => ocena >= najmanje)[1]
}

const vrsteDo = vrsta => vrstePoVaznosti.slice(0, vrstePoVaznosti.findIndex(v => v === vrsta) + 1)
/** Početni izbor za ture; sa svim vrstama bi imale i po nekoliko stotina stanica. */
export const pocetneVrsteTura = vrsteDo('statua')

const izStarogPraga = vrednost => {
  const stariNazivi = {lokalni: 'spomen-obelezje', kompleks: 'spomen-park', 'spomen-grob': 'groblje', ploca: 'spomen-ploca'}
  const stariZumovi = {8: 'muzej', 9: 'statua', 10: 'bista', 11: 'spomen-obelezje', 12: 'spomen-ploca'}
  return vrsteDo(stariNazivi[vrednost] ?? stariZumovi[vrednost] ?? vrednost)
}

const izSpiska = vrednost => {
  try {
    const sacuvane = JSON.parse(vrednost)
    return vrstePoVaznosti.filter(vrsta => sacuvane.includes(vrsta))
  } catch { return [] }
}

/** Sačuvan izbor vrsta za ture, a bez njega početni; ranije se čuvala samo najmanje važna vrsta (prag), pa ona znači i sve važnije.
 * @param {string | null} vrednost
 * @returns {string[]} */
export const razresiVrste = vrednost => {
  const vrste = vrednost?.startsWith('[') ? izSpiska(vrednost) : izStarogPraga(vrednost)
  return vrste.length ? vrste : pocetneVrsteTura
}
