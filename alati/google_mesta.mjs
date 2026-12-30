// Google mape u jednom prolazu (iz korena repozitorijuma): spisak mesta oblasti, uparivanje i otvaranje samo mesta koja nesto resavaju
//   node alati/google_mesta.mjs oblasti <broj> [--ocena 5] [--upit "spomen park"]   sledece najvrednije oblasti
//   node alati/google_mesta.mjs mesta <cid> [<cid> ...]                           otvara samo navedena mesta
//   node alati/google_mesta.mjs pregled <izlaz.json>                                parovi i sta fali, bez interneta
// Procitano se cuva u data/provere/google-mesta.json po Google id-u, posle svakog koraka, pa se prekid nastavlja a isto mesto se ne
// otvara dva puta. Google bez prijave daje samo glavnu fotografiju mesta. Kad zatrazi proveru (captcha), alat staje.
import {existsSync, readFileSync, renameSync, writeFileSync} from 'node:fs'
import {ucitajBazu} from './baza.mjs'
import {metara, sledecaOblast, trebaOtvoriti, upari} from './google_uparivanje.mjs'
import {otvoriPregledac, sleep} from './pregledac.mjs'

const FAJL = 'data/provere/google-mesta.json'
const PAUZA = 8000, KRUG = 20000, ZUM = 12
const stanje = existsSync(FAJL) ? JSON.parse(readFileSync(FAJL, 'utf8')) : {oblasti: [], mesta: {}}
// jedno mesto po redu, da razlika u gitu bude citljiva
const sacuvaj = () => {
  const redovi = Object.entries(stanje.mesta).map(([cid, m]) => `  ${JSON.stringify(cid)}: ${JSON.stringify(m)}`)
  const oblasti = stanje.oblasti.map(o => `  ${JSON.stringify(o)}`)
  writeFileSync(FAJL + '.novo', `{\n "oblasti": [\n${oblasti.join(',\n')}\n ],\n "mesta": {\n${redovi.join(',\n')}\n }\n}\n`)
  renameSync(FAJL + '.novo', FAJL)
}
// mesta uklonjenih i odbacenih spomenika iz arhive nisu novi spomenici
const uArhivi = new Set(JSON.parse(readFileSync('data/van-mape/arhiva.json', 'utf8')).map(s => s.googleCid))
const spisakMesta = () => Object.entries(stanje.mesta).filter(([cid, m]) => m.tacka && !uArhivi.has(cid)).map(([cid, m]) => ({cid, ...m}))
const danas = () => new Date().toISOString().slice(0, 10)

const pristanak = `(() => {
  const dugme = [...document.querySelectorAll('button, input[type=submit]')]
    .find(b => /Accept all|Prihvati sve|Прихвати све|Reject all|Odbij sve|Одбиј све/i.test(b.textContent || b.value))
  dugme?.click()
  return Boolean(dugme)
})()`
const procitajSpisak = `[...document.querySelectorAll('a[href*="/maps/place/"]')].map(a => ({
  naziv: a.getAttribute('aria-label'), url: a.href, opis: a.parentElement?.innerText.replace(/\\s+/g, ' ') ?? '',
  imaSliku: Boolean(a.parentElement?.querySelector('img[src*="googleusercontent.com"]')),
}))`
const procitajMesto = `(() => {
  const slika = [...document.querySelectorAll('img')]
    .find(i => /googleusercontent\\.com\\/(grass-cs|gps-cs-s|p)\\//.test(i.src) && i.getBoundingClientRect().width >= 200)
  const tekst = document.querySelector('[role=main]')?.innerText ?? ''
  const podaci = {
    naziv: document.querySelector('h1')?.textContent || null,
    adresa: document.querySelector('[data-item-id=address]')?.innerText.replace(/[^\\p{L}\\p{N}\\p{P} ]/gu, '').trim() || null,
    zatvoreno: /Трајно затворено|Trajno zatvoreno|Permanently closed/i.test(tekst),
    slika: slika?.src.replace(/=[^=/]*$/, '') || null,
  }
  if (slika) (slika.closest('button') || slika).click()
  return podaci
})()`
// prikaz fotografije ima ime autora i datum, a adresa strane je link na nju
const procitajAutora = `(() => ({
  autor: [...document.querySelectorAll('a[href*="/maps/contrib/"]')].map(a => a.innerText.trim()).find(Boolean) || null,
  datum: document.body.innerText.match(/(?:Слика|Slika) – (.+)/)?.[1] || null,
  strana: location.href.split('?')[0],
}))()`

class Provera extends Error {}

const otvori = async ({send, izvrsi}, url) => {
  await send('Page.navigate', {url})
  await sleep(PAUZA)
  if (await izvrsi(pristanak)) await sleep(PAUZA)
  if (/\/sorry\//.test(await izvrsi('location.href'))) throw new Provera('Google trazi proveru; ne nastavljati bez naloga korisnika')
}

const procitajOblast = async (pregledac, {lat, lng}, upit) => {
  await otvori(pregledac, `https://www.google.com/maps/search/${encodeURIComponent(upit)}/@${lat},${lng},${ZUM}z?hl=sr`)
  for (let broj = -1, isto = 0; isto < 2;) {
    const sada = await pregledac.izvrsi(`document.querySelectorAll('a[href*="/maps/place/"]').length`)
    isto = sada === broj ? isto + 1 : 0
    broj = sada
    await pregledac.izvrsi(`(() => { const f = document.querySelector('[role=feed]'); f?.scrollTo(0, f.scrollHeight) })()`)
    await sleep(2500)
  }
  const nadjeno = await pregledac.izvrsi(procitajSpisak)
  for (const {naziv, url, opis, imaSliku} of nadjeno) {
    const tacka = url.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/), heks = url.match(/!1s0x[0-9a-f]+:(0x[0-9a-f]+)/)
    if (!tacka || !heks || !naziv) continue
    const kratko = opis.replaceAll(naziv, '').trim()
    const cid = BigInt(heks[1]).toString()
    stanje.mesta[cid] = {
      ...stanje.mesta[cid], naziv, opis: kratko.slice(0, 60), ocena: kratko.match(/^\d,\d/)?.[0],
      tacka: {lat: +tacka[1], lng: +tacka[2]}, imaSliku,
    }
  }
  stanje.oblasti.push({lat, lng, upit, datum: danas(), mesta: nadjeno.length})
  sacuvaj()
  return nadjeno.length
}

const otvoriMesto = async (pregledac, cid) => {
  await otvori(pregledac, `https://www.google.com/maps?cid=${cid}&hl=sr`)
  const {naziv, ...podaci} = await pregledac.izvrsi(procitajMesto)
  if (podaci.slika) {
    await sleep(PAUZA)
    Object.assign(podaci, await pregledac.izvrsi(procitajAutora))
  }
  stanje.mesta[cid] = {naziv, ...stanje.mesta[cid], otvoreno: {datumCitanja: danas(), ...podaci}}
  sacuvaj()
}

// mesta u krugu oblasti koja nesto resavaju, i nasi spomenici bez slike cije mesto spisak nije dao
const zaOtvaranje = (baza, oblast) => {
  const poId = new Map(baza.map(s => [s.id, s]))
  const u = tacka => metara(oblast, tacka) <= KRUG * 1.5
  const izSpiska = spisakMesta().filter(m => u(m.tacka))
  const cidovi = upari(izSpiska, baza)
    .filter(p => trebaOtvoriti(p, stanje.mesta[p.cid], poId.get(p.id))).map(p => p.cid)
  const nasi = baza.filter(s => s.googleCid && !s.slika && u(s.koordinate) && !stanje.mesta[s.googleCid]).map(s => s.googleCid)
  return [...new Set([...cidovi, ...nasi])]
}

const [komanda, vrednost, ...ostalo] = process.argv.slice(2)
if (komanda === 'pregled') {
  const baza = ucitajBazu(), poId = new Map(baza.map(s => [s.id, s]))
  const parovi = upari(spisakMesta(), baza).filter(p => p.stanje !== 'nebitno').map(p => {
    const s = poId.get(p.id)
    return {...p, ...stanje.mesta[p.cid], ...s && {nas: {naziv: s.naziv, mesto: s.mesto, ocena: s.ocena, slika: Boolean(s.slika), priblizno: Boolean(s.priblizno)}}}
  })
  writeFileSync(vrednost, JSON.stringify(parovi, null, 1))
  const broj = {}
  for (const p of parovi) broj[p.stanje] = (broj[p.stanje] ?? 0) + 1
  console.log('oblasti', stanje.oblasti.length, 'mesta', Object.keys(stanje.mesta).length, broj)
} else if ((komanda === 'oblasti' && Number(vrednost) > 0) || (komanda === 'mesta' && vrednost)) {
  const upit = ostalo.includes('--upit') ? ostalo[ostalo.indexOf('--upit') + 1] : 'spomenik'
  const uslov = ostalo.includes('--ocena') ? s => s.ocena >= Number(ostalo[ostalo.indexOf('--ocena') + 1]) && !s.googleCid : undefined
  const baza = ucitajBazu()
  const pregledac = await otvoriPregledac()
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1280, height: 900, deviceScaleFactor: 1, mobile: false})
    await pregledac.send('Page.enable')
    if (komanda === 'mesta') for (const cid of [vrednost, ...ostalo]) if (!stanje.mesta[cid]?.otvoreno) await otvoriMesto(pregledac, cid)
    // prekinuto otvaranje iz ranijih oblasti ide prvo
    if (komanda === 'oblasti') for (const o of stanje.oblasti) for (const cid of zaOtvaranje(baza, o)) await otvoriMesto(pregledac, cid)
    for (let i = 0; komanda === 'oblasti' && i < Number(vrednost); i++) {
      const oblast = sledecaOblast(baza, stanje.oblasti.filter(o => o.upit === upit), KRUG, uslov)
      if (!oblast) break
      const mesta = await procitajOblast(pregledac, oblast, upit)
      const red = zaOtvaranje(baza, oblast)
      console.log(`${oblast.lat.toFixed(3)},${oblast.lng.toFixed(3)} mesta ${mesta} za otvaranje ${red.length}`)
      for (const cid of red) await otvoriMesto(pregledac, cid)
    }
  } catch (e) {
    if (!(e instanceof Provera)) throw e
    console.log(e.message)
    process.exitCode = 1
  } finally {
    await pregledac.zatvori()
  }
} else {
  console.error('komande: oblasti <broj> [--ocena 5] [--upit tekst] | mesta <cid> ... | pregled <izlaz.json>')
  process.exitCode = 2
}
