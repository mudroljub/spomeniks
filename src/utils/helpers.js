// @ts-check
import {jezik, t} from './jezik.js'
import {prevod} from './prevodi.js'

export const naziviStanja = {
  rusevine: t('rusevine'),
  uklonjen: t('uklonjen'),
  ostecen: t('ostecen'),
  zatvoren: t('zatvoren'),
  nepoznato: t('nepoznato'),
}

export const bezbedanLink = link => {
  if (typeof link !== 'string') return ''
  try {
    const url = new URL(link)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
  } catch { return '' }
}

/** @param {Partial<Pick<import('../../data/tipovi').Spomenik, 'id' | 'naziv' | 'nazivEn'>>} spomenik */
export const nazivSpomenika = ({id, naziv, nazivEn}) => prevod('nazivi', id) || (jezik === 'en' && nazivEn) || naziv || ''

/** @param {string} ime domaće ime, koje ostaje ključ u adresi i filterima */
export const imeAutora = ime => prevod('autori', ime) || ime

/** @param {string} q @param {import('../../data/tipovi').Posveta} posveta */
export const nazivPosvete = (q, {naziv}) => prevod('posvete', q) || (jezik === 'en' && naziv.en) || naziv.sh

/** Članak o posveti; ko ne čita domaći jezik dobija engleski kad postoji.
 * @param {import('../../data/tipovi').Posveta} posveta */
export const linkPosvete = ({wiki, wikiEn}) => jezik !== 'sh' && wikiEn || wiki

/** Zvanični ili umetnički nazivi iz opisa, navedeni pod navodnicima; ostatak opisa bi zatrpao pretragu.
 * @param {import('../../data/tipovi').Spomenik} spomenik */
export const naziviIzOpisa = ({opis}) => Object.values(opis || {}).flatMap(tekst =>
  [...tekst.replace(/\[([^\]]+)\]\([\w-]+\)/g, '$1').matchAll(/[„“"]([^„“”"]+)[“”"]/g)].map(([, naziv]) => naziv))

export const malaSlika = putanja => putanja.replace('slike/spomenici/', 'slike/male/')

/** Glavna slika i jedna slika za poređenje, od starije ka novijoj; bez poređenja oznaku ima samo stara glavna slika.
 * @param {Pick<import('../../data/tipovi').Spomenik, 'slika' | 'slikaOdnos' | 'slikaPotpis' | 'slikaIzvor' | 'slikaNekad' | 'poredjenje'>} spomenik
 * @returns {(Omit<import('../../data/tipovi').SlikaPoredjenja, 'kada'> & {kada?: 'nekad' | 'sad'})[]} */
export const slikeSpomenika = ({slika, slikaOdnos: odnos, slikaPotpis: potpis = '', slikaIzvor: izvor, slikaNekad, poredjenje = []}) => {
  if (!slika) return []
  if (!izvor && potpis.split(', ').at(-1) === 'Partisan Memorials Wiki') izvor = 'https://www.xiwl.com/w/index.php/Main_Page'
  const glavna = {slika, odnos, potpis, fotograf: /** @type {const} */ (true), izvor}
  /** @type {'nekad' | 'sad'} */
  const kada = poredjenje[0]?.kada === 'nekad' && !slikaNekad ? 'sad' : 'nekad'
  const godina = typeof slikaNekad === 'string' ? slikaNekad : undefined
  const oznacena = {...glavna, kada, godina}
  if (!poredjenje.length) return [slikaNekad ? oznacena : glavna]
  return poredjenje[0].kada === 'nekad' ? [poredjenje[0], oznacena] : [oznacena, poredjenje[0]]
}

/** @param {Pick<import('../../data/tipovi').Spomenik, 'autor'>} spomenik */
export const autoriSpomenika = ({autor}) => autor ? autor.split(' & ') : []

/** Autor ili onaj kome su spomenici posvećeni, sa svojom stranicom. Ključ je domaće ime autora, odnosno oznaka iz data/posvete.json.
 * @typedef {{vrsta: 'autor' | 'posveta', kljuc: string}} Entitet */

/** @type {Entitet['vrsta'][]} */
const vrsteEntiteta = ['autor', 'posveta']

/** @returns {Entitet | undefined} */
export const entitetIzAdrese = () => {
  const parametri = new URLSearchParams(location.search)
  return vrsteEntiteta.map(vrsta => ({vrsta, kljuc: parametri.get(vrsta)?.trim() || ''})).find(({kljuc}) => kljuc)
}

export const adresaMape = (id = '') => {
  const adresa = new URL(location.href)
  vrsteEntiteta.forEach(vrsta => adresa.searchParams.delete(vrsta))
  adresa.hash = encodeURIComponent(id)
  return adresa.href
}

/** @param {Entitet} entitet */
export const adresaEntiteta = ({vrsta, kljuc}) => {
  const parametri = new URLSearchParams({[vrsta]: kljuc})
  const jezikIzAdrese = new URLSearchParams(location.search).get('jezik')
  if (jezikIzAdrese) parametri.set('jezik', jezikIzAdrese)
  return `?${parametri}`
}

/** Klik koji ne traži novi tab ili prozor.
 * @param {MouseEvent} e */
export const obicanKlik = e => e.button === 0 && !(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)

/** Podignut posle raspada Jugoslavije; „pre 2000“ to ne potvrđuje.
 * @param {Pick<import('../../data/tipovi').Spomenik, 'godina'>} spomenik */
export const postYu = ({godina}) => {
  const unos = godina?.trim().toLowerCase()
  if (!unos || unos.startsWith('pre')) return false
  const prvaGodina = Number(unos.match(/\d{4}/)?.[0])
  const najranijaGodina = unos.startsWith('posle ') ? prvaGodina + 1 : prvaGodina
  return najranijaGodina >= 1992
}

export const nestao = stanje => stanje === 'uklonjen'

export const ruine = stanje => stanje === 'rusevine'

/** Putnik možda neće zateći spomenik kakav očekuje. */
export const upozoriNaStanje = stanje => nestao(stanje) || ruine(stanje) || stanje === 'nepoznato'

// Bez q= Google mape na Androidu ne stavljaju iglu na tačku, pa se kao odredište vidi obližnja radnja.
export function mestoUrl(spomenik) {
  const {koordinate: {lat, lng}, googleCid} = spomenik
  if (googleCid) return `https://maps.google.com/?cid=${googleCid}`
  if (!/android/i.test(navigator.userAgent)) return `https://www.google.com/maps/place/${lat},${lng}`
  const naziv = encodeURIComponent((!spomenik.bezLokacije && nazivSpomenika(spomenik) || spomenik.mesto).replace(/[()]/g, ''))
  return `geo:${lat},${lng}?q=${lat},${lng}(${naziv})`
}

export function navigacijaUrl({lat, lng}) {
  const odrediste = `${lat},${lng}`
  return /iPhone|iPad|iPod/.test(navigator.userAgent)
    ? `https://maps.apple.com/?daddr=${odrediste}`
    : `https://www.google.com/maps/dir/?api=1&destination=${odrediste}`
}

const cirilica = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ђ: 'dj', е: 'e', ж: 'ž', з: 'z', и: 'i', ј: 'j', к: 'k', л: 'l', љ: 'lj',
  м: 'm', н: 'n', њ: 'nj', о: 'o', п: 'p', р: 'r', с: 's', т: 't', ћ: 'ć', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'č',
  џ: 'dž', ш: 'š', ѓ: 'ǵ', ќ: 'ć', ѕ: 'dz',
}

// ruska slova kojih nema u srpskoj i makedonskoj ćirilici, da i upit na ruskom nađe domaći naziv
const ruskaCirilica = {й: 'j', ё: 'e', э: 'e', ю: 'ju', я: 'ja', щ: 'šč', ы: 'i', ь: '', ъ: ''}

/** Domaće ime mesta, bez makedonske ćirilice.
 * @param {Pick<import('../../data/tipovi').Spomenik, 'mesto' | 'drzava'>} spomenik */
export const domaceMesto = ({mesto, drzava}) => drzava === 'Macedonia' ? mesto
  .replace(/ѓ(?=[еи])/gi, slovo => slovo === 'Ѓ' ? 'G' : 'g')
  .replace(/ќ(?=[еи])/gi, slovo => slovo === 'Ќ' ? 'K' : 'k')
  .replace(/[а-шѓќѕјљњџ]/gi, slovo => {
    const malo = slovo.toLowerCase()
    const latinica = cirilica[malo] || malo
    return slovo === malo ? latinica : latinica[0].toUpperCase() + latinica.slice(1)
  }) : mesto

/** @param {Pick<import('../../data/tipovi').Spomenik, 'mesto' | 'drzava'>} spomenik */
export const prikazMesta = spomenik => prevod('mesta', spomenik.mesto) || domaceMesto(spomenik)

export const normalizuj = tekst => tekst
  .toLowerCase()
  .replace(/ќ/g, 'k')
  .replace(/[а-яёѓѕђјљњћџ]/g, z => cirilica[z] ?? ruskaCirilica[z])
  .replace(/đ/g, 'dj')
  .normalize('NFD')
  .replace(/\p{M}/gu, '')

const entiteti = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;'}

export const escapeHtml = tekst => String(tekst).replace(/[&<>"']/g, z => entiteti[z])
