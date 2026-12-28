// @ts-check
export const vaznostVrste = {
  istaknut: 1,
  'spomen-park': 2,
  muzej: 3,
  spomenik: 4,
  'spomen-groblje': 5,
  statua: 6,
  bista: 7,
  'spomen-kuca': 8,
  'spomen-obelezje': 9,
  reljef: 10,
  'spomen-cesma': 11,
  groblje: 12,
  'spomen-ploca': 13,
}

export const zumPoVaznosti = {1: 0, 2: 8, 3: 8, 4: 9, 5: 9, 6: 9, 7: 10, 8: 11, 9: 11, 10: 11, 11: 11, 12: 12, 13: 14}
const poslednjiNivoZuma = Math.max(...Object.keys(zumPoVaznosti).map(Number))
/** @param {number} vaznost */
const zumVaznosti = vaznost => zumPoVaznosti[Math.min(vaznost, poslednjiNivoZuma)]
export const nivoiVaznosti = /** @type {(import('../../data/tipovi').Vrsta | 'istaknut')[]} */ (Object.keys(vaznostVrste).sort((a, b) => vaznostVrste[a] - vaznostVrste[b]))
export const vrstePoVaznosti = /** @type {import('../../data/tipovi').Vrsta[]} */ (nivoiVaznosti.filter(vrsta => vrsta !== 'istaknut'))
export const zumVrste = Object.fromEntries(vrstePoVaznosti.map(vrsta => [vrsta, zumVaznosti(vaznostVrste[vrsta])]))
const najnizaVaznost = Math.max(...Object.values(vaznostVrste))
/** @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'istaknut'>} spomenik */
export const vrstaNaMapi = spomenik => spomenik.istaknut ? 'istaknut' : spomenik.vrsta
/** @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'istaknut'>} spomenik */
export const vaznostSpomenika = spomenik => vaznostVrste[vrstaNaMapi(spomenik)]
/** @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'istaknut' | 'priblizno'>} spomenik */
export const slojSpomenika = spomenik => spomenik.priblizno ? -10000 : (najnizaVaznost - vaznostSpomenika(spomenik)) * 1000
/** Gde nema mesta za sve, spomenik bez precizne lokacije ustupa ga svim preciznim, jer ga putnik teže nalazi.
 * Onaj kome se zna samo naselje dolazi posle svih.
 * @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'istaknut' | 'priblizno' | 'bezLokacije'>} spomenik */
export const prioritetPrikaza = spomenik => vaznostSpomenika(spomenik) + (spomenik.bezLokacije ? 2 * najnizaVaznost : spomenik.priblizno ? najnizaVaznost : 0)
/** Svaki se pojavljuje na zumu svoje vrste, i kad nema tačnu lokaciju.
 * @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'istaknut'>} spomenik */
export const najmanjiZum = spomenik => zumVaznosti(vaznostSpomenika(spomenik))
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
