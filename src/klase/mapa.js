// @ts-check
import {dajOznaku, promene} from '../utils/oznake.js'
import {dajNaziv, dajRutu, promeneRute} from '../utils/ruta.js'
import Vidljivost, {stranaDela} from '../utils/vidljivost.js'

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
const najmanjiZumEntiteta = 4 // spomenici istog autora ili posvete mogu biti i van Jugoslavije

export const telefon = matchMedia('(max-width: 599px)')

const zumPocetnogPogleda = 7
const jugoslavija = L.latLngBounds([40.85, 13.38], [46.88, 23.04])

/** Sredina Jugoslavije u delu mape iznad trake sa fotografijama, koja prekriva dno mape. */
const sredinaIznadTrake = () => {
  const uPiksele = tacka => L.CRS.EPSG3857.latLngToPoint(tacka, zumPocetnogPogleda)
  const visinaTrake = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--visina-slajdera'))
  const sredina = uPiksele(jugoslavija.getNorthWest()).add(uPiksele(jugoslavija.getSouthEast())).divideBy(2)
  const {lat, lng} = L.CRS.EPSG3857.pointToLatLng(sredina.add([0, visinaTrake / 2]), zumPocetnogPogleda)
  return /** @type {[number, number]} */ ([lat, lng])
}

// Tjentište stoji malo ispod sredine: južnije bi donju trećinu telefona zauzeli more i Albanija.
/** @type {[number, number]} */
const centarNaTelefonu = [44.1, 18.686795]

/** @type {{centar: [number, number], zum: number}} */
export const pocetniPogled = {centar: telefon.matches ? centarNaTelefonu : sredinaIznadTrake(), zum: zumPocetnogPogleda}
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
const mirovanjeTockica = 120 // ms bez pomeraja posle kojih je točkić stao
let zbirZuma = 0
let pomerajTockica = L.point(0, 0)
let frejmPomeranja
let krajPomeranja

// Na `moveend` se iznova biraju sve ikonice, pa bi javljanje u svakom kadru kočilo pomeranje.
const zavrsiPomeranje = () => {
  krajPomeranja = undefined
  mapa.fire('moveend')
}

// Prevlačenje ili zum preuzima započeto pomeranje i sam javlja kraj.
mapa.on('movestart', () => {
  clearTimeout(krajPomeranja)
  krajPomeranja = undefined
})

const primeniPomerajTockica = () => {
  const pomeraj = mapa._limitOffset(pomerajTockica.round(), mapa.options.maxBounds)
  pomerajTockica = L.point(0, 0)
  frejmPomeranja = undefined
  if (!pomeraj.x && !pomeraj.y) return
  if (krajPomeranja === undefined) mapa.fire('movestart')
  mapa._rawPanBy(pomeraj)
  mapa.fire('move')
  clearTimeout(krajPomeranja)
  krajPomeranja = setTimeout(zavrsiPomeranje, mirovanjeTockica)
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
let vidljivost = new Vidljivost([])
let izabran = null
let otvorenIzLinka = null
/** Spomenik otvoren sa stranice autora ili posvete vidi se i kad ga filteri ili pretraga isključuju. */
let otvorenSaStranice = false
let stanice = new Set(dajRutu())

/** Izbor pretrage i filtera; dok je otvorena stranica autora ili posvete, čeka ispod njenih spomenika. */
let izPretrage = vidljivost
let spomeniciEntiteta = null

const ukloni = marker => marker.slojevi.forEach(s => sloj.removeLayer(s))

/** Spomenik iz linka koji pretraga i filteri isključuju. */
const dajVanIzbora = () => otvorenIzLinka && !vidljivost.markeri.includes(otvorenIzLinka) ? otvorenIzLinka : null

/** Granice proširene do ivica delova mape; u presečenom delu izbor bi se menjao sa pomeranjem. */
const doIvicaDelova = (granice, zum) => {
  const ivica = (ugao, zaokruzi) => {
    const {x, y} = mapa.project(ugao, zum).divideBy(stranaDela)
    return mapa.unproject([zaokruzi(x) * stranaDela, zaokruzi(y) * stranaDela], zum)
  }
  return L.latLngBounds(ivica(granice.getNorthWest(), Math.floor), ivica(granice.getSouthEast(), Math.ceil))
}

const osvezi = () => {
  const kadar = mapa.getBounds()
  const zum = mapa.getZoom()
  const najveciZum = zum === mapa.getMaxZoom()
  const zaCrtanje = kadar.pad(najveciZum ? 0.5 : 0.15) // na najvećem zumu ikonica može stajati dalje od svoje tačke
  const okolina = doIvicaDelova(zaCrtanje, zum)
  const uOkolini = marker => okolina.contains(marker.dajPoziciju())
  const vanIzbora = dajVanIzbora()
  const vidiSeVanIzbora = vanIzbora && !spomeniciEntiteta && (dajNaziv() || otvorenSaStranice) && uOkolini(vanIzbora)
  if (vanIzbora && !vidiSeVanIzbora) ukloni(vanIzbora)

  const {vidljivi: izabrani, uvecano} = vidljivost.izaberi({
    zum,
    najveciZum,
    telefon: telefon.matches,
    uKadru: marker => kadar.contains(marker.dajPoziciju()),
    uOkolini,
    izabran,
    stanice,
    oznacen: id => Boolean(dajOznaku(id)),
    vanIzbora: vidiSeVanIzbora ? vanIzbora : null,
  })
  const vidljivi = izabrani.filter(({marker}) => zaCrtanje.contains(marker.dajPoziciju()))
  const nacrtani = new Set(vidljivi.map(({marker}) => marker))
  vidljivost.markeri.forEach(marker => { if (!nacrtani.has(marker)) ukloni(marker) })
  vidljivi.forEach(({marker, pomak, broj}) => {
    marker.osvezi(zum, izabran, pomak, uvecano, broj)
    sloj.addLayer(marker.element)
  })
}

mapa.on('moveend', osvezi)
promene.addEventListener('promena', osvezi)
promeneRute.addEventListener('promena', () => {
  stanice = new Set(dajRutu())
})

mapa.on('izbor', ({marker, izvor}) => {
  const vanIzbora = dajVanIzbora()
  if (vanIzbora) ukloni(vanIzbora)
  otvorenSaStranice = Boolean(spomeniciEntiteta)
  otvorenIzLinka = izvor === 'link' || otvorenSaStranice ? marker : null
  izabran = marker
  osvezi()
})

/** @param {Vidljivost} nova */
const zameniMarkere = nova => {
  const ostaju = new Set(nova.markeri)
  vidljivost.markeri.forEach(marker => ostaju.has(marker) || ukloni(marker))
  vidljivost = nova
  osvezi()
}

/**
 * @param {import('./Marker').default[]} markeri
 * @param {boolean} [trazi]
 * @param {import('./Marker').default[] | null} [meriloGustine]
 */
export const postaviMarkere = (markeri, trazi, meriloGustine) => {
  izPretrage = new Vidljivost(markeri, trazi, meriloGustine)
  if (!spomeniciEntiteta) zameniMarkere(izPretrage)
}

/** @param {import('./Marker').default[] | null} markeri `null` vraća izbor pretrage i filtera */
export const postaviSpomenikeEntiteta = markeri => {
  spomeniciEntiteta = markeri
  mapa.setMinZoom(markeri ? najmanjiZumEntiteta : najmanjiZumMape)
  zameniMarkere(markeri ? new Vidljivost(markeri, true) : izPretrage)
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

/** Podloga ima kratak prioritet na sporoj vezi. Pretraga i ture zatim mogu da se učitaju i dok pločice kasne.
 * @returns {Promise<void>} */
export const sacekajPodlogu = () => new Promise(resi => requestAnimationFrame(() => {
  const slojevi = []
  mapa.eachLayer(sloj => { if (sloj instanceof L.GridLayer && sloj.isLoading()) slojevi.push(sloj) })
  let preostalo = slojevi.length
  if (!preostalo) return resi()

  const zavrsi = () => {
    clearTimeout(rok)
    slojevi.forEach(sloj => sloj.off('load', ucitan))
    resi()
  }
  const ucitan = () => { if (--preostalo === 0) zavrsi() }
  const rok = setTimeout(zavrsi, 1000)
  slojevi.forEach(sloj => sloj.once('load', ucitan))
}))
