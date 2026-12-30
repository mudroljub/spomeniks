// @ts-check
import MiniSearch from '../../lib/minisearch/minisearch.js'
import {normalizuj} from './helpers.js'
import {ekavica, osnove} from './padezi.js'

const kratkaRec = 5 // osnova jedne kratke reči daje slučajne pogotke: „bora“ bi našla i Bor
const veznici = new Set(['i', 'in', 'na', 'u', 'v', 'za', 'od', 'to', 'of', 'the', 'and'])
const titula = /^(narodn|heroj|general|marsal|komandant)/

// isti spomenik ljudi zovu različito: „Spomenik Petru Drapšinu“ je bista „Petar Drapšin“
const sinonimi = new Map(Object.entries({
  spomenik: ['bista', 'biste', 'statua'],
  monument: ['bust', 'busts', 'statue', 'memorial'],
  pamjatnik: ['spomenik', 'bista', 'biste', 'statua'],
  poprsje: ['bista', 'biste'],
  kip: ['bista', 'biste', 'statua'],
  doprsni: ['bista', 'biste'],
}))

// osnova nosi znak ispred, da se ne pomeša sa celom rečju pri nedovršenom upitu
const oznaciOsnovu = osnova => `~${osnova}`
const dajReci = tekst => normalizuj(tekst).split(/[^\p{L}\d]+/u).filter(Boolean).map(ekavica)

/** Tekst u obliku u kom se poredi sa upitom: bez razlike u pismu, izgovoru, velikim slovima, kvačicama i znacima. @param {string} tekst */
export const zaPoredjenje = tekst => dajReci(tekst).join(' ')

const dozvoljenoGresaka = rec => rec.length < 4 ? 0 : rec.length < 8 ? 1 : 2

/** Izostavlja veznike i titule, koje naziv često nema, ali samo dok ostaje nešto po čemu se traži. */
const bitneReci = reci => {
  const bez = (spisak, uslov) => {
    const ostale = spisak.filter(rec => !uslov(rec))
    return ostale.some(rec => !sinonimi.has(rec)) ? ostale : spisak
  }
  return bez(bez(reci, rec => veznici.has(rec)), rec => titula.test(rec))
}

/** Indeks reči svih spomenika: upit nalazi sve svoje reči, u bilo kom redu, padežu i pismu. */
export default class Indeks {
  constructor() {
    this.mini = new MiniSearch({
      fields: ['naziv', 'vrsta', 'mesto', 'ostalo'],
      storeFields: ['ocena'],
      tokenize: dajReci,
      processTerm: rec => [rec, ...osnove(rec).map(oznaciOsnovu)],
      searchOptions: {
        tokenize: tekst => [tekst],
        processTerm: rec => rec,
        boost: {naziv: 4, vrsta: 3, mesto: 2},
        boostDocument: (_id, _rec, polja) => 1 + (polja?.ocena || 0) / 4,
      },
    })
  }

  /** @param {string} id @param {() => {naziv: string, vrsta: string, mesto: string, ostalo: string, ocena?: number}} dajPolja računa se samo za spomenik kog još nema u indeksu */
  dodaj(id, dajPolja) {
    if (!this.mini.has(id)) this.mini.add({id, ...dajPolja()})
  }

  /** @param {string} upit @returns {Map<string, number>} ID → koliko dobro odgovara; greške u kucanju tek kad bez njih nema ničega */
  trazi(upit) {
    const reci = bitneReci(dajReci(upit))
    const sve = !(reci.length === 1 && reci[0].length < kratkaRec)
    for (const [padezi, greske] of [[sve, false], [true, false], [true, true]]) {
      const pogoci = this.pogodi(reci, padezi, greske)
      if (pogoci.length) return new Map(pogoci.map(({id, score}) => [id, score]))
    }
    return new Map()
  }

  pogodi(reci, padezi, greske) {
    return this.mini.search({
      combineWith: 'AND',
      queries: reci.map((rec, i) => ({
        combineWith: 'OR',
        queries: [
          {queries: [rec], prefix: i === reci.length - 1, fuzzy: greske && dozvoljenoGresaka(rec)},
          ...padezi ? osnove(rec).map(osnova => ({queries: [oznaciOsnovu(osnova)], fuzzy: greske && dozvoljenoGresaka(osnova)})) : [],
          ...reci.length > 1 ? sinonimi.get(rec) || [] : [],
        ],
      })),
    })
  }
}
