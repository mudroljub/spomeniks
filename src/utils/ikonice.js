// @ts-check
import {nestao, ruine} from './helpers.js'

export const navigacijaIkonica = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2.6 21.4 12 12 21.4 2.6 12Z" stroke-linejoin="round"/><path d="M9.6 14.6v-2.8c0-.8.6-1.4 1.4-1.4h4.4M13.2 8.2l2.2 2.2-2.2 2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`

export const senka = {levo: 2, desno: 8, dole: 10}

export const pribliznaOznaka = 'slike/markeri/priblizno.svg'
const znackeOznaka = {lista: {slika: 'slike/markeri/lista.svg', velicina: 1.6}, posetio: {slika: 'slike/markeri/posecen.svg', velicina: 1}}

const velicinaZnacke = razmera => Math.max(10, Math.round(14 * razmera))

/** @returns {[number, number]} širina i visina */
export const velicinaSlike = ({sirina, visina}, razmera) =>
  [Math.round((sirina + senka.levo + senka.desno) * razmera), Math.round((visina + senka.dole) * razmera)]

const slikeSaObrisom = new Map()
const zahteviObrisa = new WeakMap()

const nacrtajObris = async (izvor, sirina, visina, razmera) => {
  const platno = document.createElement('canvas')
  platno.width = Math.round(sirina * razmera)
  platno.height = Math.round(visina * razmera)
  const kontekst = platno.getContext('2d')
  if (!kontekst || !('filter' in kontekst)) return izvor

  const slika = new Image()
  slika.src = izvor
  await slika.decode()
  kontekst.scale(platno.width / sirina, platno.height / visina)
  kontekst.filter = 'url("#obris-ikonice-spomenika")'
  kontekst.drawImage(slika, 0, 0, sirina, visina)
  return platno.toDataURL()
}

/** @param {HTMLImageElement} slika */
export const dodajObrisIkonici = (slika, izvor, [sirina, visina]) => {
  const razmera = Math.min(window.devicePixelRatio || 1, 3)
  const kljuc = [izvor, sirina, visina, razmera].join()
  if (!slikeSaObrisom.has(kljuc)) {
    slikeSaObrisom.set(kljuc, nacrtajObris(izvor, sirina, visina, razmera).catch(() => {
      slikeSaObrisom.delete(kljuc)
      return izvor
    }))
  }

  // Leaflet može da upotrebi isti element za drugu veličinu dok se obris crta.
  zahteviObrisa.set(slika, kljuc)
  slikeSaObrisom.get(kljuc).then(putanja => {
    if (zahteviObrisa.get(slika) === kljuc) slika.src = putanja
  })
}

const slikaZnaka = (izgled, razmera, stil) => {
  const [sirina, visina] = velicinaSlike(izgled, razmera)
  return `<img src="${izgled.slika}" width="${sirina}" height="${visina}" alt="" style="${stil}">`
}

const stilBrojaCeline = `background:var(--boja);border:1px solid #fff;border-radius:8px;box-sizing:border-box;
color:#fff;font:bold 10px/13px system-ui,sans-serif;min-width:15px;padding:0 3px;position:absolute;text-align:center;top:-2px`

export const ikonicaSaOznakama = ({slika, sirina, visina, uvlacenjeBroja = 0}, razmera, {priblizno = false, oznaka = null, broj = 0}) => {
  const px = vrednost => Math.round(vrednost * razmera)
  const osnova = velicinaZnacke(razmera)
  const znacka = oznaka && Math.round(osnova * znackeOznaka[oznaka].velicina)
  return slikaZnaka({slika, sirina, visina}, razmera, 'display: block')
    + (priblizno ? `<img class="oznaka-priblizno" src="${pribliznaOznaka}" width="8" height="12" alt="" style="position: absolute; left: ${Math.max(0, px(senka.levo + sirina / 2) - 4)}px; top: ${Math.max(0, px(visina / 2) - 3)}px">` : '')
    + (oznaka ? `<img class="znacka-oznake" src="${znackeOznaka[oznaka].slika}" width="${znacka}" height="${znacka}" alt="" style="position: absolute; left: ${px(senka.levo + sirina / 2) - Math.round(znacka / 2)}px; top: ${Math.max(0, px(visina) - Math.round(osnova * 0.75 + znacka / 2))}px">` : '')
    + (broj ? `<span class="broj-u-celini" style="${stilBrojaCeline};left:${px(senka.levo + sirina - uvlacenjeBroja) - 6}px">${broj}</span>` : '')
}

export const znak = ({slika, sirina, visina}, visinaZnaka, {priblizno = false, oznaka = null, broj = 0} = {}) => {
  const razmera = visinaZnaka / visina
  const px = vrednost => Math.round(vrednost * razmera)
  const margine = `margin: 0 -${px(senka.desno)}px -${px(senka.dole)}px -${px(senka.levo)}px`
  return priblizno || oznaka || broj
    ? `<span style="position: relative; ${margine}">${ikonicaSaOznakama({slika, sirina, visina}, razmera, {priblizno, oznaka, broj})}</span>`
    : slikaZnaka({slika, sirina, visina}, razmera, margine)
}

const visineVrsta = {statua: 33, bista: 28, reljef: 19, freska: 19, 'spomen-kuca': 25, 'spomen-obelezje': 24, 'spomen-cesma': 24, 'spomen-groblje': 29, muzej: 26, groblje: 23, 'spomen-ploca': 17}
export const visinaObeliska = 34

/** @param {import('../../data/tipovi').Vrsta} vrsta */
export const znakVrste = (vrsta, razmera = 1) =>
  znak(izgledMarkera({vrsta}), Math.round((visineVrsta[vrsta === 'biste' ? 'bista' : vrsta] || visinaObeliska) * razmera),
    {broj: vrsta === 'biste' ? 2 : 0})

const velicine = {spomenik: [14, 50], 'spomen-park': [34, 50], 'spomen-groblje': [29, 32], 'spomen-kuca': [34, 38], 'spomen-obelezje': [20, 28], 'spomen-cesma': [24, 30], muzej: [34, 38], groblje: [20, 28], 'spomen-ploca': [22, 16], reljef: [22, 16], freska: [22, 16], bista: [22, 35], statua: [24, 48]}
// obelisk u parku je uži od cele ikonice, pa bi broj uz njenu ivicu stajao predaleko
const uvlacenjaBroja = {'spomen-park': 5}

/** @param {Pick<import('../../data/tipovi').Spomenik, 'vrsta' | 'stanje'>} spomenik */
export const izgledMarkera = ({vrsta, stanje}) => {
  const varijanta = nestao(stanje) ? 'uklonjen' : ruine(stanje) ? 'rusevina' : 'postoji'
  const znak = vrsta === 'biste' ? 'bista' : vrsta
  const [sirina, visina] = velicine[znak]
  return {slika: `slike/markeri/${znak}-${varijanta}.svg`, sirina, visina, ...(uvlacenjaBroja[znak] && {uvlacenjeBroja: uvlacenjaBroja[znak]})}
}
