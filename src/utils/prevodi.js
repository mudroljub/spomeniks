// @ts-check
/** Prevodi podataka na jezik koji nije u samim zapisima; stižu posle prvog crtanja mape, a dotle važi domaći tekst.
 * @typedef {{
 *   nazivi: Record<string, string>,
 *   opisi: Record<string, string>,
 *   spomenici: Record<string, {polozaj?: string, posveta?: string, godina?: string}>,
 *   posvete: Record<string, string>,
 *   ture: Record<string, string>,
 *   mesta: Record<string, string>,
 *   autori: Record<string, string>,
 * }} Prevodi nazivi, opisi i spomenici po ID-ju spomenika, posvete po Q-ID-ju, ture po ID-ju, a mesta i autori po domaćem imenu */

/** @type {Prevodi} */
const prevodi = {nazivi: {}, opisi: {}, spomenici: {}, posvete: {}, ture: {}, mesta: {}, autori: {}}

/** @param {Partial<Prevodi>} novi */
export const dodajPrevode = novi => Object.entries(novi).forEach(([vrsta, deo]) => Object.assign(prevodi[vrsta], deo))

/** @type {<V extends keyof Prevodi>(vrsta: V, kljuc: string) => Prevodi[V][string] | undefined} */
export const prevod = (vrsta, kljuc) => /** @type {any} */ (prevodi[vrsta][kljuc])
