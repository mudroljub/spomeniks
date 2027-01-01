// @ts-check
import {poOceni, pragCuvenih, vrstePoVaznosti} from './vaznost.js'

const kmPoStepenu = 111.195

const rastojanjeOdDeonice = ([lat, lng], a, b) => {
  const x = kmPoStepenu * Math.cos((a[0] + b[0]) / 2 * Math.PI / 180)
  const dx = (b[1] - a[1]) * x, dy = (b[0] - a[0]) * kmPoStepenu
  const px = (lng - a[1]) * x, py = (lat - a[0]) * kmPoStepenu
  const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(px - t * dx, py - t * dy)
}

const uPoligonu = ([lat, lng], poligon) => poligon.reduce((unutra, [lat1, lng1], i) => {
  const [lat2, lng2] = poligon[(i + 1) % poligon.length]
  return (lat1 > lat) !== (lat2 > lat) && lng < lng1 + (lat - lat1) * (lng2 - lng1) / (lat2 - lat1) ? !unutra : unutra
}, false)

/** @param {import('../../data/tipovi').OblastTure} oblast */
const proveriOblast = oblast => {
  const drzave = new Set(oblast.drzave)
  const mesta = oblast.mesta && new Set(oblast.mesta.map(m => m.toLowerCase()))
  const {putanja, sirinaKm = 0, poligon} = oblast
  const lat = putanja?.map(p => p[0]), lng = putanja?.map(p => p[1])
  const granice = oblast.granice ?? (putanja && [
    Math.min(...lat) - sirinaKm / kmPoStepenu, Math.min(...lng) - sirinaKm / 75,
    Math.max(...lat) + sirinaKm / kmPoStepenu, Math.max(...lng) + sirinaKm / 75,
  ])
  return s => {
    if (!drzave.has(s.drzava)) return false
    if (mesta && !mesta.has(s.mesto.split(/\s*\(/)[0].trim().toLowerCase())) return false
    const {lat, lng} = s.koordinate
    if (granice && (lat < granice[0] || lng < granice[1] || lat > granice[2] || lng > granice[3])) return false
    if (poligon && !uPoligonu([lat, lng], poligon)) return false
    return !putanja || putanja.slice(1).some((b, i) => rastojanjeOdDeonice([lat, lng], putanja[i], b) <= sirinaKm)
  }
}

/** Stanici automatske ture potrebna je potvrđena i pristupačna lokacija i nešto što putnik može da vidi.
 * @param {import('../../data/tipovi').Spomenik} spomenik */
const vrediObici = ({priblizno, bezLokacije, nepristupacan, stanje, vrediSpolja}) => !priblizno && !bezLokacije && !nepristupacan
  && stanje !== 'uklonjen' && stanje !== 'nepoznato' && (stanje !== 'zatvoren' || vrediSpolja)

/** Celina i njeni spomenici su jedna stanica, koju predstavlja najvažniji među njima.
 * @param {import('../../data/tipovi').Spomenik[]} poredjani od najvažnijeg */
const jednaStanicaPoCelini = poredjani => {
  const zauzete = new Set()
  return poredjani.filter(({id, celina = id}) => !zauzete.has(celina) && zauzete.add(celina))
}

/**
 * @param {import('../../data/tipovi').Spomenik[]} spomenici
 * @param {import('../../data/tipovi').OblastTure} oblast
 * @param {string[]} vrste
 */
export const izaberiStanice = (spomenici, oblast, vrste) => {
  const uOblasti = proveriOblast(oblast)
  return jednaStanicaPoCelini(spomenici
    .filter(s => vrste.includes(s.vrsta) && vrediObici(s) && uOblasti(s))
    .sort(poOceni))
}

/**
 * @param {import('../../data/tipovi').DefinicijaTure[]} definicije
 * @param {import('../../data/tipovi').Spomenik[]} spomenici
 * @param {string[]} vrste
 * @returns {import('../../data/tipovi').Tura[]}
 */
export const sastaviTure = (definicije, spomenici, vrste) => definicije.map(({id, naziv, wiki, oblast, samoCuveni, najmanjaOcena = pragCuvenih}) => {
  const stanice = samoCuveni
    ? izaberiStanice(spomenici.filter(s => s.ocena >= najmanjaOcena), oblast, vrstePoVaznosti)
    : izaberiStanice(spomenici, oblast, vrste)
  return {id, naziv, wiki, spomenici: stanice.map(s => s.id)}
})
