// @ts-check
import {dajOznaku, promene} from '../utils/oznake.js'
import Raspored from '../utils/raspored.js'
import {dajNaziv, dajRutu, promeneRute} from '../utils/ruta.js'
import {prioritetPrikaza, vaznostSpomenika} from '../utils/vaznost.js'

const link = (adresa, ime) => `© <a href="${adresa}" target="_blank" rel="noopener">${ime}</a>`

// Navod traže licence podloga; prikazuje ga legenda, jer bi na dnu mape bio ispod trake sa fotografijama.
export const autoriMape = [
  '© Esri, National Geographic, DeLorme, NAVTEQ, UNEP-WCMC, USGS, NASA, ESA, METI, NRCAN, GEBCO, NOAA, iPC',
  [
    link('https://www.stadiamaps.com/', 'Stadia Maps'),
    link('https://www.stamen.com/', 'Stamen Design'),
    link('https://openmaptiles.org/', 'OpenMapTiles'),
    link('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors'),
  ].join(' '),
]

const najmanjiZumMape = 6
const najmanjiZumAutora = 4 // dela istog autora mogu biti i van Jugoslavije

/** @type {{centar: [number, number], zum: number}} */
export const pocetniPogled = {centar: [44.341667, 17.269444], zum: 7}
export const zumIzLinka = 11

const konfigMape = {
  attributionControl: false,
  zoom: pocetniPogled.zum,
  minZoom: najmanjiZumMape,
  center: pocetniPogled.centar,
  scrollWheelZoom: false,
  maxBounds: [
    [39, 10],
    [49, 26]
  ],
  maxBoundsViscosity: 1.0
}

export const mapa = L.map('mapa', konfigMape)

// Leaflet dopušta pomak po osi na kojoj prikaz već obuhvata celu oblast.
mapa.on('dragstart', () => {
  const ogranicenje = mapa.dragging._offsetLimit
  if (!ogranicenje) return

  const granice = L.latLngBounds(mapa.options.maxBounds)
  const obuhvat = mapa.project(granice.getSouthEast()).subtract(mapa.project(granice.getNorthWest()))
  const prikaz = mapa.getSize()
  for (const osa of ['x', 'y']) {
    if (prikaz[osa] <= obuhvat[osa]) continue
    const sredina = Math.round((ogranicenje.min[osa] + ogranicenje.max[osa]) / 2)
    ogranicenje.min[osa] = sredina
    ogranicenje.max[osa] = sredina
  }
})

const pragZuma = 40
let zbirZuma = 0
let pomerajTockica = L.point(0, 0)
let frejmPomeranja

const primeniPomerajTockica = () => {
  const pomeraj = mapa._limitOffset(pomerajTockica.round(), mapa.options.maxBounds)
  pomerajTockica = L.point(0, 0)
  frejmPomeranja = undefined
  if (pomeraj.x || pomeraj.y) mapa.panBy(pomeraj, {animate: false})
}

mapa.getContainer().addEventListener('wheel', e => {
  e.preventDefault()
  const korak = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1
  if (!e.ctrlKey) {
    pomerajTockica = pomerajTockica.add([e.deltaX * korak, e.deltaY * korak])
    frejmPomeranja ??= requestAnimationFrame(primeniPomerajTockica)
    return
  }

  zbirZuma += e.deltaY * korak
  if (Math.abs(zbirZuma) < pragZuma) return
  if (frejmPomeranja !== undefined) {
    cancelAnimationFrame(frejmPomeranja)
    primeniPomerajTockica()
  }
  const tacka = mapa.mouseEventToContainerPoint(e)
  mapa.setZoomAround(tacka, mapa.getZoom() + (zbirZuma < 0 ? 1 : -1))
  zbirZuma = 0
}, {passive: false})

// Leaflet odbacuje zum dok traje animacija prethodnog, pa se brzi dodiri na + i − pamte i izvrše posle nje
let animiraZum = false
let zapamceniKoraci = 0
mapa.on('zoomanim', () => { animiraZum = true })
mapa.on('zoomend', () => {
  animiraZum = false
  if (!zapamceniKoraci) return
  const zum = mapa.getZoom() + zapamceniKoraci
  zapamceniKoraci = 0
  mapa.setZoom(zum)
})
mapa.zoomControl.getContainer().addEventListener('click', ({target}) => {
  const dugme = target instanceof Element && target.closest('a')
  if (animiraZum && dugme) zapamceniKoraci += dugme.matches('.leaflet-control-zoom-in') ? 1 : -1
}, true)

mapa.createPane('korisnik').style.zIndex = 650

const sloj = L.layerGroup().addTo(mapa)
let markeri = []
/** Isključeni filterima; ne vide se, ali i dalje drže mesto, da se na njemu ne bi pojavili dotad skriveni. */
let iskljuceni = []
/** Yu spomenici koji ispunjavaju ostale filtere, kao merilo gustine. */
let gustinaPerioda = null
let prethodniZumPerioda = 0
let vidljiviPerioda = new Set()
let uPretrazi = false
let izabran = null
let otvorenIzLinka = null
/** Delo otvoreno sa stranice autora vidi se i kad ga filteri ili pretraga isključuju. */
let otvorenSaStraniceAutora = false
let stanice = new Set(dajRutu())

/** Izbor pretrage i filtera; dok je otvorena stranica autora, čeka ispod njegovih dela. */
let izPretrage = {markeri: [], trazi: false, iskljuceni: [], gustinaPerioda: null}
let delaAutora = null

const ukloni = marker => marker.slojevi.forEach(s => sloj.removeLayer(s))

const uvekVidljiv = marker => marker === izabran || stanice.has(marker.spomen.id) || Boolean(dajOznaku(marker.spomen.id))

const vidljiv = (marker, zum) => uPretrazi || zum >= marker.najmanjiZum || uvekVidljiv(marker)

const najviseRasirenih = 30 // toliko rezultata pretrage stane na ekran telefona bez proređivanja

const najvazniji = marker => uvekVidljiv(marker) ? -1 : prioritetPrikaza(marker.spomen)

// među jednako važnima odlučuje id, da izbor ne zavisi od toga šta je filterima isključeno
const poVaznosti = (a, b) => najvazniji(a) - najvazniji(b) || (a.spomen.id < b.spomen.id ? -1 : 1)

// blago preklapanje ivica ne smeta, pa se poredi samo sredina ikonice
const sredina = ({levo, desno, gore, dole}) => {
  const x = (desno - levo) / 4
  const y = (dole - gore) / 8
  return {levo: levo + x, desno: desno - x, gore: gore + y, dole: dole - y}
}

const telefon = matchMedia('(max-width: 599px)')
const razmakNaTelefonu = 6

const saRazmakom = ({levo, desno, gore, dole}) => ({
  levo: levo - razmakNaTelefonu, desno: desno + razmakNaTelefonu, gore: gore - razmakNaTelefonu, dole: dole + razmakNaTelefonu,
})

// na malom ekranu ni ivice ikonica ne smeju da se dodiruju, da mapa ostane pregledna, a svaka ikonica laka za dodir
const potrebnoMesto = okvir => telefon.matches ? saRazmakom(okvir) : sredina(okvir)

export const zumSvih = 15 // odavde se prikazuju svi, da nijedan ne ostane nedostupan
export const zumPribliznih = 13 // odavde se prikazuju svi približni, da vozač na vreme vidi da su u blizini

/**
 * Gde nema mesta za sve ikonice, spomenici se pojavljuju po važnosti kako se mapa približava.
 * I skriveni drži mesto pred manje važnim: inače bi kasnije istisnuo već prikazanog, pa bi ovaj nestao pri zumiranju.
 */
const bezMesta = (kandidati, zum) => {
  const zauzeto = new Raspored()
  return new Set([...kandidati].sort(poVaznosti).filter(marker => {
    const okvir = potrebnoMesto(marker.okvirNaEkranu(zum))
    const skriven = !uvekVidljiv(marker) && !zauzeto.slobodno(okvir)
    zauzeto.dodaj(okvir)
    return skriven
  }))
}

/**
 * Zum samo dodaje spomenike: približni bi pri uvećanju nestao čim mu se prikaže tačan sused,
 * pa se skriven vraća ako je imao mesta na nekom manjem zumu.
 */
const zadrzani = (skriveni, kandidati, zum) => {
  const ostaju = new Set()
  for (let raniji = zum - 1; raniji >= mapa.getMinZoom() && ostaju.size < skriveni.size; raniji--) {
    const tadasnji = kandidati.filter(marker => vidljiv(marker, raniji))
    const tadaSkriveni = bezMesta(tadasnji, raniji)
    tadasnji.forEach(marker => skriveni.has(marker) && !tadaSkriveni.has(marker) && ostaju.add(marker))
  }
  return ostaju
}

const najdaljiPomakTacnih = 48 // oko visine ikonice, da spomenik i dalje deluje na svom mestu

/**
 * Bliski spomenici se na ekranu poklope zavisno od zuma, pa manje važan ustupa mesto, da se svaki može dodirnuti.
 * Stanica rute ostaje uz svoj broj, a izabrani namerno nema prednost: inače bi ikonice skočile na svaki dodir.
 */
const razmakniTacne = (tacni, zum, rasireno) => {
  const zauzeto = new Raspored()
  const red = ({spomen}) => stanice.has(spomen.id) ? 0 : vaznostSpomenika(spomen)
  return new Map([...tacni]
    .sort((a, b) => red(a) - red(b))
    .map(marker => [marker, zauzeto.pomeri(sredina(marker.okvirNaEkranu(zum, rasireno)), najdaljiPomakTacnih)]))
}

const pomeren = ({levo, desno, gore, dole}, [dx, dy] = [0, 0]) => ({levo: levo + dx, desno: desno + dx, gore: gore + dy, dole: dole + dy})

const jePriblizan = marker => Boolean(marker.spomen.priblizno)

/**
 * Približni se sklanjaju tačnima, koji ostaju što bliže svom mestu.
 * @param {Map<any, any>} pomaciTacnih
 */
const skloniPriblizne = (naEkranu, sklanjaSe, zum, pomaciTacnih, rasireno, okvirRasporeda = okvir => okvir) => {
  const pomaci = new Map(pomaciTacnih)
  const raspored = new Raspored()
  naEkranu.filter(marker => !sklanjaSe(marker))
    .forEach(marker => raspored.dodaj(okvirRasporeda(pomeren(marker.okvirNaEkranu(zum, rasireno), pomaci.get(marker)))))
  naEkranu.filter(sklanjaSe)
    .forEach(marker => pomaci.set(marker, raspored.pomeri(okvirRasporeda(marker.okvirNaEkranu(zum, rasireno)))))
  return pomaci
}

const popuniPeriod = (vidljivi, uKadru, uOkolini, zum, sviPriblizni, pomaci) => {
  const referentni = gustinaPerioda.filter(marker => uOkolini(marker) && vidljiv(marker, zum))
  const kandidati = sviPriblizni ? referentni.filter(marker => !jePriblizan(marker)) : referentni
  const skriveni = bezMesta(kandidati, zum)
  zadrzani(skriveni, kandidati, zum).forEach(marker => skriveni.delete(marker))
  const cilj = Math.max(1, referentni.filter(marker => uKadru(marker) && !skriveni.has(marker)).length)
  let broj = vidljivi.filter(uKadru).length
  if (broj >= cilj) return

  const prikazani = new Set(vidljivi)
  const raspored = new Raspored()
  vidljivi.forEach(marker => raspored.dodaj(potrebnoMesto(pomeren(marker.okvirNaEkranu(zum), pomaci.get(marker)))))
  const dopuna = markeri.filter(marker => !prikazani.has(marker) && uKadru(marker)).sort(poVaznosti)
  for (const marker of dopuna) {
    const okvir = potrebnoMesto(marker.okvirNaEkranu(zum))
    if (!raspored.slobodno(okvir)) continue
    raspored.dodaj(okvir)
    vidljivi.push(marker)
    if (++broj >= cilj) break
  }
}

const osvezi = () => {
  const kadar = mapa.getBounds()
  const granice = kadar.pad(0.15)
  const zum = mapa.getZoom()
  const uOkolini = marker => granice.contains(marker.dajPoziciju())
  const period = gustinaPerioda !== null && zum < zumSvih
  if (zum < prethodniZumPerioda) vidljiviPerioda.clear()
  const dolazi = marker => vidljiv(marker, zum) && uOkolini(marker)
  const naEkranu = []
  const zadrzaniPerioda = []
  markeri.forEach(marker => {
    if (dolazi(marker)) naEkranu.push(marker)
    else if (period && vidljiviPerioda.has(marker) && uOkolini(marker)) zadrzaniPerioda.push(marker)
    else ukloni(marker)
  })
  if (otvorenIzLinka && !markeri.includes(otvorenIzLinka)) {
    if (!delaAutora && (dajNaziv() || otvorenSaStraniceAutora) && dolazi(otvorenIzLinka)) naEkranu.push(otvorenIzLinka)
    else ukloni(otvorenIzLinka)
  }
  // malo rezultata pretrage prikazuje se bez izuzetka, a mnogo kao i inače: gde nema mesta, po važnosti
  const rasireno = uPretrazi && naEkranu.length <= najviseRasirenih
  const proredi = !delaAutora && !rasireno && zum < zumSvih
  const sviPriblizni = !proredi || zum >= zumPribliznih
  const mesta = proredi && !period ? [...naEkranu, ...iskljuceni.filter(dolazi)] : proredi ? naEkranu : []
  const kandidati = sviPriblizni ? mesta.filter(marker => !jePriblizan(marker)) : mesta
  const skriveni = bezMesta(kandidati, zum)
  const vraceni = zadrzani(skriveni, kandidati, zum)
  if (period) naEkranu.forEach(marker => {
    if (skriveni.has(marker) && vidljiviPerioda.has(marker)) vraceni.add(marker)
  })
  zadrzaniPerioda.forEach(marker => vraceni.add(marker))
  vraceni.forEach(marker => skriveni.delete(marker))
  skriveni.forEach(ukloni)
  const vidljivi = [...naEkranu.filter(marker => !skriveni.has(marker)), ...zadrzaniPerioda]
  const pomaciTacnih = proredi ? new Map() : razmakniTacne(vidljivi.filter(marker => !jePriblizan(marker)), zum, rasireno)
  const sklanjaSe = marker => (sviPriblizni && jePriblizan(marker)) || ((!sviPriblizni || period) && vraceni.has(marker))
  const pomaci = skloniPriblizne(vidljivi, sklanjaSe, zum, pomaciTacnih, rasireno, period ? potrebnoMesto : undefined)
  if (period) {
    popuniPeriod(vidljivi, marker => kadar.contains(marker.dajPoziciju()), uOkolini, zum, sviPriblizni, pomaci)
    vidljiviPerioda = new Set(vidljivi)
    prethodniZumPerioda = zum
  } else vidljiviPerioda.clear()
  vidljivi.forEach(marker => {
    marker.osvezi(zum, izabran, pomaci.get(marker), rasireno)
    sloj.addLayer(marker.element)
  })
}

mapa.on('moveend', osvezi)
promene.addEventListener('promena', osvezi)
promeneRute.addEventListener('promena', () => {
  stanice = new Set(dajRutu())
})

mapa.on('izbor', ({marker, izvor}) => {
  if (otvorenIzLinka && !markeri.includes(otvorenIzLinka)) ukloni(otvorenIzLinka)
  otvorenSaStraniceAutora = Boolean(delaAutora)
  otvorenIzLinka = izvor === 'link' || otvorenSaStraniceAutora ? marker : null
  izabran = marker
  osvezi()
})

const zameniMarkere = ({markeri: novi, trazi, iskljuceni: noviIskljuceni, gustinaPerioda: novaGustina = null}) => {
  const ostaju = new Set(novi)
  markeri.forEach(marker => ostaju.has(marker) || ukloni(marker))
  markeri = novi
  uPretrazi = trazi
  iskljuceni = noviIskljuceni
  gustinaPerioda = novaGustina
  vidljiviPerioda.clear()
  osvezi()
}

/**
 * @param {boolean} trazi rezultati se vide i sa daljine sa koje se inače još ne prikazuju
 */
export const postaviMarkere = (markeri, trazi, iskljuceni, gustinaPerioda = null) => {
  izPretrage = {markeri, trazi, iskljuceni, gustinaPerioda}
  if (!delaAutora) zameniMarkere(izPretrage)
}

/** @param {import('./Marker').default[] | null} dela `null` vraća izbor pretrage i filtera */
export const postaviDelaAutora = dela => {
  delaAutora = dela
  mapa.setMinZoom(dela ? najmanjiZumAutora : najmanjiZumMape)
  zameniMarkere(dela ? {markeri: dela, trazi: true, iskljuceni: []} : izPretrage)
}

if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  const prikaz = L.DomUtil.create('div', '', mapa.zoomControl.getContainer())
  prikaz.style.cssText = 'position: absolute; left: calc(100% + 4px); top: 50%; transform: translateY(-50%); background: #fff; padding: 1px 5px; border-radius: 4px; font: bold 12px sans-serif'
  const pisi = () => { prikaz.textContent = String(mapa.getZoom()) }
  mapa.on('zoomend', pisi)
  pisi()
}

// Leaflet na telefonu inače čeka da se mapa zaustavi, pa se pri prevlačenju vide prazne ivice.
const ucitajTokomPrevlacenja = {updateWhenIdle: false}

L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/NatGeo_World_Map/MapServer/tile/{z}/{y}/{x}', {
  maxZoom: 12,
  ...ucitajTokomPrevlacenja,
}).addTo(mapa)

L.tileLayer('https://tiles.stadiamaps.com/tiles/stamen_terrain/{z}/{x}/{y}{r}.png', {
  minZoom: 13,
  maxZoom: 18,
  className: 'izbliza',
  referrerPolicy: 'strict-origin-when-cross-origin',
  ...ucitajTokomPrevlacenja,
}).addTo(mapa)
