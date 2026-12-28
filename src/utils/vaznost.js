// @ts-check
/** @typedef {import('../../data/tipovi').Spomenik} Spomenik */

/** Redosled u legendi, filterima i izboru za ture.
 * @type {(import('../../data/tipovi').Vrsta | 'istaknut')[]} */
export const nivoiVaznosti = [
  'istaknut', 'spomen-park', 'muzej', 'spomenik', 'spomen-groblje', 'statua', 'bista', 'spomen-kuca',
  'spomen-obelezje', 'reljef', 'spomen-cesma', 'groblje', 'spomen-ploca',
]
export const vrstePoVaznosti = /** @type {import('../../data/tipovi').Vrsta[]} */ (nivoiVaznosti.filter(vrsta => vrsta !== 'istaknut'))
/** @param {Pick<Spomenik, 'vrsta' | 'istaknut'>} spomenik */
export const vrstaNaMapi = spomenik => spomenik.istaknut ? 'istaknut' : spomenik.vrsta

/** Ocenu računa alati/bodovanje.py; pravila i zumovi su u docs/BODOVANJE.md.
 * @typedef {Pick<Spomenik, 'ocena' | 'prednost' | 'istaknut' | 'bezLokacije'>} Ocenjen */
/** @param {Pick<Spomenik, 'ocena' | 'istaknut'>} spomenik */
const uvekPrvi = ({istaknut, ocena}) => Boolean(istaknut) && ocena > 0
/** Jedan broj za ceo redosled: prvo istaknuti, zatim po oceni, a na kraju oni kojima se zna samo naselje.
 * Prednost pri izjednačenju ima najviše 191, pa posle deljenja sa dva vredi manje od jednog boda ocene.
 * @param {Ocenjen} spomenik */
export const prioritetPrikaza = spomenik => spomenik.ocena * 100 + spomenik.prednost / 2
  + (uvekPrvi(spomenik) ? 2000 : 0) - (spomenik.bezLokacije ? 5000 : 0)
/** Za sortiranje od najvažnijeg; među jednakima odlučuje id, da redosled bude stalan.
 * @param {Ocenjen & {id: string}} a
 * @param {Ocenjen & {id: string}} b */
export const poOceni = (a, b) => prioritetPrikaza(b) - prioritetPrikaza(a) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
/** Približni su uvek ispod tačnih, da ih ne zaklone.
 * @param {Ocenjen & Pick<Spomenik, 'priblizno'>} spomenik */
export const slojSpomenika = spomenik => spomenik.priblizno ? -10000 : prioritetPrikaza(spomenik) * 4

const pocetniZum = 0 // rezervisan za istaknute
export const zumVaznih = 8 // ocena 9 i više
const zumOdOcene = [[9, zumVaznih], [7, 9], [6, 11], [5, 12], [0, 14]]
export const zumPribliznih = 13 // odavde približni ne ustupaju mesto tačnima, da vozač na vreme vidi da su u blizini
const zumObicnihPloca = 14 // uz potpune podatke i ploča bez značaja ima 5 bodova, pa bi inače prekrila gradove
const najvisaOcenaObicnePloce = 5
/** @param {Pick<Spomenik, 'ocena' | 'istaknut' | 'vrsta'>} spomenik */
export const najmanjiZum = spomenik => {
  if (uvekPrvi(spomenik)) return pocetniZum
  if (spomenik.vrsta === 'spomen-ploca' && spomenik.ocena <= najvisaOcenaObicnePloce) return zumObicnihPloca
  return zumOdOcene.find(([ocena]) => spomenik.ocena >= ocena)[1]
}
/** Pri izboru stanica ture istaknut spomenik pripada i svojoj vrsti.
 * @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'istaknut'>} spomenik
 * @returns {string[]} */
export const vrsteSpomenika = spomenik => spomenik.istaknut ? ['istaknut', spomenik.vrsta] : [spomenik.vrsta]
/** @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'istaknut'>} spomenik
 * @param {string[]} vrste */
export const medjuVrstama = (spomenik, vrste) => vrsteSpomenika(spomenik).some(vrsta => vrste.includes(vrsta))

const vrsteDo = vrsta => nivoiVaznosti.slice(0, nivoiVaznosti.findIndex(nivo => nivo === vrsta) + 1)
/** Početni izbor za ture; sa svim vrstama bi imale i po nekoliko stotina stanica. */
export const pocetneVrsteTura = vrsteDo('statua')

const izStarogPraga = vrednost => {
  const stariNazivi = {lokalni: 'spomen-obelezje', kompleks: 'spomen-park', 'spomen-grob': 'groblje', ploca: 'spomen-ploca'}
  const stariZumovi = {0: 'istaknut', 8: 'muzej', 9: 'statua', 10: 'bista', 11: 'spomen-obelezje', 12: 'spomen-ploca'}
  return vrsteDo(stariNazivi[vrednost] ?? stariZumovi[vrednost] ?? vrednost)
}

const izSpiska = vrednost => {
  try {
    const sacuvane = JSON.parse(vrednost)
    return nivoiVaznosti.filter(vrsta => sacuvane.includes(vrsta))
  } catch { return [] }
}

/** Sačuvan izbor vrsta za ture, a bez njega početni; ranije se čuvala samo najmanje važna vrsta (prag), pa ona znači i sve važnije.
 * @param {string | null} vrednost
 * @returns {string[]} */
export const razresiVrste = vrednost => {
  const vrste = vrednost?.startsWith('[') ? izSpiska(vrednost) : izStarogPraga(vrednost)
  return vrste.length ? vrste : pocetneVrsteTura
}
