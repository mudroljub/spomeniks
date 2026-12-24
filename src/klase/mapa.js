// @ts-check
import {dajOznaku, promene} from '../utils/oznake.js'
import Raspored from '../utils/raspored.js'
import {dajRutu, promeneRute} from '../utils/ruta.js'
import {vaznostSpomenika} from '../utils/vaznost.js'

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

const konfigMape = {
  attributionControl: false,
  zoom: 7,
  minZoom: 6,
  center: [44.341667, 17.269444],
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

const cekanjeDuplogDodira = 300
export const imaMis = matchMedia('(hover: hover)').matches
const jeMis = ({pointerType}) => pointerType ? pointerType === 'mouse' : imaMis
let odlozenaRadnja
mapa.on('dblclick', () => clearTimeout(odlozenaRadnja))

/**
 * Dupli dodir zumira mapu i kad prst padne na ikonicu, pa radnja na dodir čeka da se vidi da drugog dodira nema.
 * @param {any} oznaka Leaflet marker
 * @param {() => void} radnja
 */
export const naDodir = (oznaka, radnja) => oznaka
  .on('click', ({originalEvent}) => {
    clearTimeout(odlozenaRadnja)
    if (jeMis(originalEvent)) radnja()
    else odlozenaRadnja = setTimeout(radnja, cekanjeDuplogDodira)
  })
  .on('dblclick', e => jeMis(e.originalEvent) || mapa.fire('dblclick', e))

mapa.createPane('korisnik').style.zIndex = 650

const sloj = L.layerGroup().addTo(mapa)
let markeri = []
let suzeno = false
let izabran = null
let stanice = new Set(dajRutu())

const ukloni = marker => marker.slojevi.forEach(s => sloj.removeLayer(s))

const uvekVidljiv = marker => marker === izabran || stanice.has(marker.spomen.id) || Boolean(dajOznaku(marker.spomen.id))

const vidljiv = marker => suzeno || mapa.getZoom() >= marker.najmanjiZum || uvekVidljiv(marker)

const najviseSuzenih = 400

const najvazniji = marker => uvekVidljiv(marker) ? -1 : vaznostSpomenika(marker.spomen)

// blago preklapanje ivica ne smeta, pa se poredi samo sredina ikonice
const sredina = ({levo, desno, gore, dole}) => {
  const x = (desno - levo) / 4
  const y = (dole - gore) / 8
  return {levo: levo + x, desno: desno - x, gore: gore + y, dole: dole - y}
}

export const zumSvih = 15 // odavde se prikazuju svi, da nijedan ne ostane nedostupan

/**
 * Gde nema mesta za sve ikonice, spomenici se pojavljuju po važnosti kako se mapa približava.
 * I skriveni drži mesto pred manje važnim: inače bi kasnije istisnuo već prikazanog, pa bi ovaj nestao pri zumiranju.
 */
const bezMesta = (kandidati, zum) => {
  const zauzeto = new Raspored()
  const red = marker => najvazniji(marker) + (marker.spomen.priblizno ? 0.5 : 0)
  return new Set([...kandidati].sort((a, b) => red(a) - red(b)).filter(marker => {
    const okvir = sredina(marker.okvirNaEkranu(zum))
    const skriven = !uvekVidljiv(marker) && !zauzeto.slobodno(okvir)
    zauzeto.dodaj(okvir)
    return skriven
  }))
}

const najdaljiPomakTacnih = 48 // oko visine ikonice, da spomenik i dalje deluje na svom mestu

/**
 * Bliski spomenici se na ekranu poklope zavisno od zuma, pa manje važan ustupa mesto, da se svaki može dodirnuti.
 * Stanica rute ostaje uz svoj broj, a izabrani namerno nema prednost: inače bi ikonice skočile na svaki dodir.
 */
const razmakniTacne = (tacni, zum) => {
  const zauzeto = new Raspored()
  const red = ({spomen}) => stanice.has(spomen.id) ? 0 : vaznostSpomenika(spomen)
  return new Map([...tacni]
    .sort((a, b) => red(a) - red(b))
    .map(marker => [marker, zauzeto.pomeri(sredina(marker.okvirNaEkranu(zum, suzeno)), najdaljiPomakTacnih)]))
}

const pomeren = ({levo, desno, gore, dole}, [dx, dy] = [0, 0]) => ({levo: levo + dx, desno: desno + dx, gore: gore + dy, dole: dole + dy})

/** Približni se sklanjaju tačnima, koji ostaju što bliže svom mestu. */
const razmakni = (naEkranu, zum) => {
  const tacni = naEkranu.filter(marker => !marker.spomen.priblizno)
  /** @type {Map<any, any>} */
  const pomaci = razmakniTacne(tacni, zum)
  const raspored = new Raspored()
  tacni.forEach(marker => raspored.dodaj(pomeren(marker.okvirNaEkranu(zum, suzeno), pomaci.get(marker))))
  naEkranu.filter(marker => marker.spomen.priblizno)
    .forEach(marker => pomaci.set(marker, raspored.pomeri(marker.okvirNaEkranu(zum, suzeno))))
  return pomaci
}

const osvezi = () => {
  const granice = mapa.getBounds().pad(0.15)
  const zum = mapa.getZoom()
  const naEkranu = []
  markeri.forEach(marker => {
    if (!vidljiv(marker) || !granice.contains(marker.dajPoziciju())) return ukloni(marker)
    naEkranu.push(marker)
  })
  if (suzeno && naEkranu.length > najviseSuzenih) {
    naEkranu.sort((a, b) => najvazniji(a) - najvazniji(b))
    naEkranu.splice(najviseSuzenih).forEach(ukloni)
  }
  const proredi = !suzeno && zum < zumSvih
  const skriveni = proredi ? bezMesta(naEkranu, zum) : new Set()
  const pomaci = proredi ? new Map() : razmakni(naEkranu, zum)
  naEkranu.forEach(marker => {
    if (skriveni.has(marker)) return ukloni(marker)
    marker.osvezi(zum, izabran, pomaci.get(marker), suzeno)
    sloj.addLayer(marker.element)
  })
}

mapa.on('moveend', osvezi)
promene.addEventListener('promena', osvezi)
promeneRute.addEventListener('promena', () => {
  stanice = new Set(dajRutu())
  osvezi()
})

mapa.on('izbor', ({marker}) => {
  izabran = marker
  osvezi()
})

export const postaviMarkere = (noviMarkeri, jeSuzeno) => {
  const ostaju = new Set(noviMarkeri)
  markeri.forEach(marker => ostaju.has(marker) || ukloni(marker))
  markeri = noviMarkeri
  suzeno = jeSuzeno
  osvezi()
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
