// @ts-check
import {dajOznaku, promene} from '../utils/oznake.js'
import Raspored from '../utils/raspored.js'
import {dajNaziv, dajRutu, promeneRute} from '../utils/ruta.js'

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

/** @type {{centar: [number, number], zum: number}} */
export const pocetniPogled = {centar: telefon.matches ? [44.341667, 17.269444] : sredinaIznadTrake(), zum: zumPocetnogPogleda}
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
/** Početni prikaz, odnosno Yu prikaz pri izboru perioda, daje cilj za dopunu filtriranog prikaza. */
let meriloGustine = null
let uPretrazi = false
let izabran = null
let otvorenIzLinka = null
/** Delo otvoreno sa stranice autora vidi se i kad ga filteri ili pretraga isključuju. */
let otvorenSaStraniceAutora = false
let stanice = new Set(dajRutu())

/** Izbor pretrage i filtera; dok je otvorena stranica autora, čeka ispod njegovih dela. */
let izPretrage = {markeri: [], trazi: false, meriloGustine: null}
let delaAutora = null

const ukloni = marker => marker.slojevi.forEach(s => sloj.removeLayer(s))

const stalnoVidljiv = marker => stanice.has(marker.spomen.id) || Boolean(dajOznaku(marker.spomen.id))
const uvekVidljiv = marker => marker === izabran || stalnoVidljiv(marker)

const razmakOdCeline = 40 // oko širine ikonice; bliži spomenik bi na ekranu stajao preko svoje celine
export const zumSvih = 15 // odavde svi spomenici dolaze na red ako za njih ima mesta

/** Od ovog zuma spomenik može da ima svoju ikonicu, a dotle ga predstavlja celina. */
const zumOdvajanja = (marker, celina) => {
  const razmak = mapa.project(marker.dajPoziciju(), zumSvih).distanceTo(mapa.project(celina.dajPoziciju(), zumSvih))
  return Math.min(zumSvih, Math.ceil(zumSvih - Math.log2(razmak / razmakOdCeline))) // svaki zum udvostručuje razmak
}

/** Celine koje su i same u izboru; kad filter isključi celinu, njeni spomenici se vide kao i ostali. */
const poCelinama = markeri => {
  const poId = new Map(markeri.map(marker => [marker.spomen.id, marker]))
  const clanovi = new Map()
  const celine = new Map()
  const zumovi = new Map()
  markeri.forEach(marker => {
    const celina = poId.get(marker.spomen.celina)
    if (!celina) return
    celine.set(marker, celina)
    clanovi.set(celina, [...clanovi.get(celina) ?? [], marker])
    zumovi.set(marker, zumOdvajanja(marker, celina))
  })
  return {clanovi, celine, zumovi}
}

let {clanovi: clanoviCelina, celine: celineClanova, zumovi: zumoviOdvajanja} = poCelinama([])
/** U merilu su i celine koje filter isključuje; bez njih bi se i njihovi delovi brojali u cilj. */
let zumoviOdvajanjaMerila = new Map()

const podCelinom = (marker, zum) => !uPretrazi && zum < (zumoviOdvajanja.get(marker) ?? 0) && !uvekVidljiv(marker)

/** Bez obzira na to koji je spomenik izabran. */
const dolaziNaRed = (marker, zum, odvajanja = zumoviOdvajanja) => stalnoVidljiv(marker) || uPretrazi
  || (zum >= marker.najmanjiZum && zum >= (odvajanja.get(marker) ?? 0))

const najviseUvecanih = 30 // u manjem rezultatu pretrage koriste se veće ikonice

// među jednako važnima odlučuje id, da redosled bude stalan
const poVaznosti = (a, b) => b.prioritet - a.prioritet || (a.spomen.id < b.spomen.id ? -1 : 1)

const razmakNaTelefonu = 6
const zumPocetneMape = 7 // dotle na telefonu ima mesta samo za čuvene, pa se slažu gušće

const saRazmakom = ({levo, desno, gore, dole}) => ({
  levo: levo - razmakNaTelefonu, desno: desno + razmakNaTelefonu, gore: gore - razmakNaTelefonu, dole: dole + razmakNaTelefonu,
})

// na malom ekranu ni ivice ikonica ne smeju da se dodiruju, da mapa ostane pregledna, a svaka ikonica laka za dodir
/** U pretrazi dolaze na red i nevažni, pa se ni izdaleka ne slažu gusto. */
const slazuSeGusto = zum => zum <= zumPocetneMape && !uPretrazi

const zumManjeVaznih = 10 // na telefonu ocena 3 i manje
const najmanjeMesto = 48 // sitne ikonice, npr. grobalja, inače bi se nagomilale na ekranu

const prosiri = ({levo, desno, gore, dole}) => {
  const x = Math.max(0, najmanjeMesto - (desno - levo)) / 2
  const y = Math.max(0, najmanjeMesto - (dole - gore)) / 2
  return {levo: levo - x, desno: desno + x, gore: gore - y, dole: dole + y}
}

const mestoMarkera = (marker, zum, uvecano = false) => {
  const okvir = marker.okvirNaEkranu(zum, uvecano)
  if (!telefon.matches || slazuSeGusto(zum)) return okvir
  const mesto = saRazmakom(okvir)
  return marker.najmanjiZum >= zumManjeVaznih ? prosiri(mesto) : mesto
}

const jeStanica = marker => stanice.has(marker.spomen.id)

const izaberiZaPrikaz = (kandidati, zum, uvecano, obavezan) => {
  const zauzeto = new Raspored()
  const prvenstvo = marker => obavezan(marker) ? 2 : Number(stalnoVidljiv(marker))
  return [...kandidati].sort((a, b) => prvenstvo(b) - prvenstvo(a) || poVaznosti(a, b)).filter(marker => {
    const okvir = mestoMarkera(marker, zum, uvecano)
    if (!obavezan(marker) && !zauzeto.slobodno(okvir)) return false
    zauzeto.dodaj(okvir)
    return true
  })
}

const pomeren = ({levo, desno, gore, dole}, [dx, dy]) => ({levo: levo + dx, desno: desno + dx, gore: gore + dy, dole: dole + dy})

/** Skriveni deo se prikazuje uz jednu od četiri ivice celine. */
const pomakUzCelinu = (deo, celina, vidljivi, zum, uvecano) => {
  const okvir = deo.okvirZnaka(zum, uvecano)
  const uz = celina.okvirZnaka(zum, uvecano)
  const razmak = 4
  const x = (uz.levo + uz.desno - okvir.levo - okvir.desno) / 2
  const y = (uz.gore + uz.dole - okvir.gore - okvir.dole) / 2
  /** @type {[number, number][]} */
  const pomaci = [
    [uz.desno - okvir.levo + razmak, y],
    [uz.levo - okvir.desno - razmak, y],
    [x, uz.dole - okvir.gore + razmak],
    [x, uz.gore - okvir.dole - razmak],
  ]
  const zauzeto = new Raspored()
  vidljivi.forEach(marker => zauzeto.dodaj(marker.okvirZnaka(zum, uvecano)))
  return pomaci.find(pomak => zauzeto.slobodno(pomeren(okvir, pomak))) ?? pomaci[0]
}

const popuniPrikaz = (vidljivi, uKadru, uOkolini, zum, uvecano, deo, pomakDela) => {
  const kandidati = meriloGustine.filter(marker => uOkolini(marker) && dolaziNaRed(marker, zum, zumoviOdvajanjaMerila))
  const referentni = izaberiZaPrikaz(kandidati, zum, uvecano, jeStanica)
  const cilj = Math.max(1, referentni.filter(uKadru).length)
  let broj = vidljivi.filter(uKadru).length
  if (broj >= cilj) return

  const prikazani = new Set(vidljivi)
  const raspored = new Raspored()
  vidljivi.forEach(marker => {
    const okvir = mestoMarkera(marker, zum, uvecano)
    raspored.dodaj(marker === deo && pomakDela ? pomeren(okvir, pomakDela) : okvir)
  })
  const dopuna = markeri.filter(marker => !prikazani.has(marker) && uKadru(marker) && !podCelinom(marker, zum)).sort(poVaznosti)
  for (const marker of dopuna) {
    const okvir = mestoMarkera(marker, zum, uvecano)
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
  const roditelj = celineClanova.get(izabran)
  const celina = roditelj && uOkolini(roditelj) && uOkolini(izabran) && !jeStanica(izabran) ? roditelj : null
  const deo = celina ? izabran : null
  const obavezan = marker => marker === celina || (marker === izabran && marker !== deo) || jeStanica(marker)
  const kandidati = markeri.filter(marker => uOkolini(marker) && (obavezan(marker) || dolaziNaRed(marker, zum)))

  if (otvorenIzLinka && !markeri.includes(otvorenIzLinka)) {
    if (!delaAutora && (dajNaziv() || otvorenSaStraniceAutora) && uOkolini(otvorenIzLinka)) kandidati.push(otvorenIzLinka)
    else ukloni(otvorenIzLinka)
  }
  const uvecano = uPretrazi && kandidati.length <= najviseUvecanih
  let vidljivi = izaberiZaPrikaz(kandidati, zum, uvecano, obavezan)
  let pomakDela
  if (deo && !vidljivi.includes(deo)) {
    pomakDela = pomakUzCelinu(deo, celina, vidljivi, zum, uvecano)
    const zauzeto = new Raspored()
    zauzeto.dodaj(pomeren(deo.okvirZnaka(zum, uvecano), pomakDela))
    vidljivi = vidljivi.filter(marker => obavezan(marker) || zauzeto.slobodno(marker.okvirZnaka(zum, uvecano)))
    vidljivi.push(deo)
  }
  if (meriloGustine !== null && zum < zumSvih) {
    popuniPrikaz(vidljivi, marker => kadar.contains(marker.dajPoziciju()), uOkolini, zum, uvecano, deo, pomakDela)
  }
  const nacrtani = new Set(vidljivi)
  markeri.forEach(marker => { if (!nacrtani.has(marker)) ukloni(marker) })
  // I odvojen spomenik može ostati bez ikonice zbog ocene ili gužve.
  const bezIkonice = marker => !nacrtani.has(marker) && (podCelinom(marker, zum) || uOkolini(marker))
  const brojZaIkonicu = marker => marker.spomen.vrsta === 'biste' ? marker.brojBisti
    : uPretrazi ? 0 : (clanoviCelina.get(marker) ?? []).filter(bezIkonice).length
  vidljivi.forEach(marker => {
    marker.osvezi(zum, izabran, marker === deo ? pomakDela : undefined, uvecano, brojZaIkonicu(marker))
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

const zameniMarkere = ({markeri: novi, trazi, meriloGustine: novoMerilo = null}) => {
  const ostaju = new Set(novi)
  markeri.forEach(marker => ostaju.has(marker) || ukloni(marker))
  markeri = novi
  ;({clanovi: clanoviCelina, celine: celineClanova, zumovi: zumoviOdvajanja} = poCelinama(novi))
  uPretrazi = trazi
  meriloGustine = novoMerilo
  zumoviOdvajanjaMerila = poCelinama(novoMerilo ?? []).zumovi
  osvezi()
}

/**
 * @param {boolean} trazi rezultati se vide i sa daljine sa koje se inače još ne prikazuju
 */
export const postaviMarkere = (markeri, trazi, meriloGustine = null) => {
  izPretrage = {markeri, trazi, meriloGustine}
  if (!delaAutora) zameniMarkere(izPretrage)
}

/** @param {import('./Marker').default[] | null} dela `null` vraća izbor pretrage i filtera */
export const postaviDelaAutora = dela => {
  delaAutora = dela
  mapa.setMinZoom(dela ? najmanjiZumAutora : najmanjiZumMape)
  zameniMarkere(dela ? {markeri: dela, trazi: true} : izPretrage)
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

// Podloga ima kratak prioritet na sporoj vezi. Pretraga i ture zatim mogu da se učitaju i dok pločice kasne.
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
