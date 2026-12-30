/**
 * Slike sa Flickr-a za alati/slobodne_slike.py, kroz Chrome bez prozora, jer API traži ključ.
 *
 * node alati/flickr.mjs <skup.json> trazi "spomenik NOB" [...]    # naslovi, autori i sličice slika sa slobodnom licencom
 * node alati/flickr.mjs <skup.json> grupa 907256@N24            # isto, za sve slike grupe, bez obzira na licencu
 * node alati/flickr.mjs <skup.json> autor dfsmith             # isto, za sve slike autora
 * node alati/flickr.mjs <skup.json> foto <autor>/<id> [...]     # licenca, datum, opis, oznake i tačka izabranih fotografija
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {otvoriPregledac, sleep} from './pregledac.mjs'

const PAUZA = 3000
const SLOBODNE = '1,2,3,4,5,6,9,10,11,12,13,14,15,16' // Flickr-ove oznake CC licenci (od 11 izdanje 4.0), CC0 i javnog dobra
const LICENCE = {'by-nc-sa': 'CC BY-NC-SA', 'by-nc': 'CC BY-NC', 'by-nc-nd': 'CC BY-NC-ND', by: 'CC BY', 'by-sa': 'CC BY-SA', 'by-nd': 'CC BY-ND', zero: 'CC0', mark: 'Public domain'}
const [putanja, radnja, ...ostalo] = process.argv.slice(2)
if (!putanja || !['trazi', 'grupa', 'autor', 'foto'].includes(radnja) || !ostalo.length) {
  console.error('node alati/flickr.mjs <skup.json> trazi <upit> [...] | grupa <id grupe> | autor <autor> | foto <autor>/<id> [...]')
  process.exit(1)
}
const skup = existsSync(putanja) ? JSON.parse(readFileSync(putanja, 'utf8')) : {gotovo: [], fajlovi: {}}
const sacuvaj = () => writeFileSync(putanja, JSON.stringify(skup, null, 1))
const {send, izvrsi, zatvori} = await otvoriPregledac()
await send('Emulation.setDeviceMetricsOverride', {width: 1300, height: 900, deviceScaleFactor: 1, mobile: false})

const otvori = async url => {
  await send('Page.navigate', {url})
  await sleep(6000)
  const status = await izvrsi(`performance.getEntriesByType('navigation')[0]?.responseStatus`)
  if ([401, 403, 429].includes(status)) { // prvo odbijanje je kraj; nastavlja se samo na korisnikov nalog
    sacuvaj()
    throw new Error(`HTTP ${status}: ${url}; prekinuto, sačuvano do sada`)
  }
}

/** Isti ključ za istu fotografiju, i kad je prvo nađena u grupi, a detalji pročitani kasnije. */
const kljuc = (id, naslov) => Object.keys(skup.fajlovi).find(k => k.endsWith(` [${id}]`)) ?? `Flickr:${naslov} [${id}]`

/** Vraća broj slika kojih u skupu nije bilo. */
const citajSpisak = async (url, izvor) => {
  await otvori(url)
  if (await izvrsi('location.pathname') === '/explore') throw new Error(`${url} ne postoji; za autora uzmi ime ili broj iz adrese njegove fotografije`)
  for (let i = 0, visina = 0, ista = 0; i < 60 && ista < 4; i++) { // sličice i sledeći redovi se učitavaju tek kad dođu na ekran
    const nova = await izvrsi('scrollBy(0, 1500), scrollY')
    ista = nova === visina ? ista + 1 : 0
    visina = nova
    await sleep(700)
  }
  const slike = await izvrsi(`[...document.querySelectorAll('.photo-list-photo-view')].map(v => {
    const veza = v.querySelector('a[href*="/photos/"]')
    const [, autor, id] = veza?.getAttribute('href').match(/photos\\/([^/]+)\\/(\\d+)/) ?? []
    const slika = v.style.backgroundImage.match(/\\/\\/[^"')]+/)?.[0] ?? v.querySelector('img')?.getAttribute('src')
    return id && slika && {autor, id, slika, natpis: veza.getAttribute('aria-label') || veza.title || ''}
  }).filter(Boolean)`) ?? []
  let novih = 0
  for (const {autor, id, slika, natpis} of slike) {
    const [, naslov, ime] = natpis.match(/^(.*) by (.*)$/s) ?? [null, natpis, autor]
    const k = kljuc(id, naslov)
    if (skup.fajlovi[k]) continue
    novih++
    skup.fajlovi[k] = {izvori: [izvor], opis: '', autor: ime, licenca: '', datum: '', umanjena: slika.replace(/^\/\//, 'https://'), strana: `https://www.flickr.com/photos/${autor}/${id}/`}
  }
  sacuvaj()
  console.log(izvor, '| slika', slike.length, '| novih', novih)
  await sleep(PAUZA)
  return novih
}

const trazi = upit => citajSpisak(`https://www.flickr.com/search/?text=${encodeURIComponent(upit)}&license=${encodeURIComponent(SLOBODNE)}`, `Flickr ${upit}`)

const citajStrane = async (adresa, izvor) => {
  for (let strana = 1; await citajSpisak(`https://www.flickr.com/${adresa}/page${strana}`, izvor); strana++);
}
const citajGrupu = grupa => citajStrane(`groups/${grupa}/pool`, `Flickr grupa ${grupa}`)
const citajAutora = autor => citajStrane(`photos/${autor}`, `Flickr autor ${autor}`)

const citajFotografiju = async oznaka => {
  await otvori(`https://www.flickr.com/photos/${oznaka}/`)
  const f = await izvrsi(`(() => {
    const tekst = izbor => document.querySelector(izbor)?.innerText.trim() ?? ''
    const [, lat, lng] = document.documentElement.innerHTML.match(/latitude[^\\d-]{1,6}(-?[\\d.]+).{0,40}?longitude[^\\d-]{1,6}(-?[\\d.]+)/) ?? []
    return {naslov: tekst('.photo-title'), autor: tekst('.owner-name'), opis: tekst('.photo-desc'), datum: tekst('.date-taken-label').replace('Taken on ', ''),
      licenca: document.querySelector('a[href*="creativecommons.org/"]')?.href ?? '', oznake: [...document.querySelectorAll('.tags-list a[title]')].map(a => a.title).join(' '),
      slika: document.querySelector('img.main-photo')?.src, tacka: lat && [Number(lat), Number(lng)]}
  })()`)
  if (!f?.slika) return console.log(oznaka, 'nije dostupna')
  const id = oznaka.split('/').at(-1)
  const [, vrsta, izdanje] = f.licenca.match(/(?:licenses|publicdomain)\/([a-z-]+)\/([\d.]+)/) ?? []
  const licenca = !vrsta ? 'Flickr' : vrsta === 'zero' || vrsta === 'mark' ? LICENCE[vrsta] : `${LICENCE[vrsta]} ${izdanje}`
  const k = kljuc(id, f.naslov)
  skup.fajlovi[k] = {izvori: ['Flickr'], ...skup.fajlovi[k], opis: [f.opis, f.oznake].filter(Boolean).join(' | ').slice(0, 500), autor: f.autor, licenca, datum: f.datum, umanjena: f.slika, strana: `https://www.flickr.com/photos/${oznaka}/`, ...(f.tacka && {tacka: f.tacka})}
  sacuvaj()
  console.log(k, '|', f.autor, '|', licenca, '|', f.datum, '|', f.tacka ?? '')
  await sleep(PAUZA)
}

try {
  for (const x of ostalo) await {trazi, grupa: citajGrupu, autor: citajAutora, foto: citajFotografiju}[radnja](x)
} finally {
  await zatvori()
}
process.exit(0)
