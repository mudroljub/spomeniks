// @ts-check
import {dajOznaku, promene} from '../utils/oznake.js'
import Raspored from '../utils/raspored.js'
import {dajNaziv, dajRutu, promeneRute} from '../utils/ruta.js'
import {zumPribliznih, zumVaznih} from '../utils/vaznost.js'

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
/** Početni prikaz, odnosno Yu prikaz pri izboru perioda, daje cilj za dopunu filtriranog prikaza. */
let meriloGustine = null
let prethodniZumDopune = 0
let zadrzanaDopuna = new Set()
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

/** Od ovog zuma spomenik može da ima svoju ikonicu, a dotle ga predstavlja celina. */
const zumOdvajanja = (marker, celina) => {
  const razmak = mapa.project(marker.dajPoziciju(), zumSvih).distanceTo(mapa.project(celina.dajPoziciju(), zumSvih))
  return Math.min(zumSvih, Math.ceil(zumSvih - Math.log2(razmak / razmakOdCeline))) // svaki zum udvostručuje razmak
}

/** Celine koje su i same u izboru; kad filter isključi celinu, njeni spomenici se vide kao i ostali. */
let clanoviCelina = new Map()
let zumoviOdvajanja = new Map()
const rasporediPoCelinama = markeri => {
  const poId = new Map(markeri.map(marker => [marker.spomen.id, marker]))
  clanoviCelina = new Map()
  zumoviOdvajanja = new Map()
  markeri.forEach(marker => {
    const celina = poId.get(marker.spomen.celina)
    if (!celina) return
    clanoviCelina.set(celina, [...clanoviCelina.get(celina) ?? [], marker])
    zumoviOdvajanja.set(marker, zumOdvajanja(marker, celina))
  })
}

const podCelinom = (marker, zum) => !uPretrazi && zum < (zumoviOdvajanja.get(marker) ?? 0) && !uvekVidljiv(marker)

/** Izabran spomenik celine ne istiskuje druge: njegovo mesto već pokazuje ikonica celine, pa se on crta pored nje. */
const imaPrvenstvo = marker => stalnoVidljiv(marker) || (marker === izabran && !zumoviOdvajanja.has(marker))

const imaSvojeMesto = (marker, zum) => imaPrvenstvo(marker) || uPretrazi
  || (zum >= marker.najmanjiZum && zum >= (zumoviOdvajanja.get(marker) ?? 0))

const vidljiv = (marker, zum) => marker === izabran || imaSvojeMesto(marker, zum)

const najviseRasirenih = 30 // toliko rezultata pretrage stane na ekran telefona bez proređivanja

const ispredSvih = Number.MAX_SAFE_INTEGER
const prednost = marker => imaPrvenstvo(marker) ? ispredSvih : marker.prioritet

// među jednako važnima odlučuje id, da redosled bude stalan
const poVaznosti = (a, b) => prednost(b) - prednost(a) || (a.spomen.id < b.spomen.id ? -1 : 1)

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

const jePriblizan = marker => Boolean(marker.spomen.priblizno)

const najdaljiPomakTacnih = 48 // oko visine ikonice, da spomenik i dalje deluje na svom mestu
const najdaljiPomakNaTelefonu = 80 // razmaci oko ikonica su veći, pa bi uz manji pomak važni ostajali skriveni
const zumPomeranja = 10 // izdalje bi se svi važni spomenici jednog grada raširili preko susednih mesta

/** Stanica rute i označen spomenik ostaju na svom mestu, a spomenik celine dotle predstavlja njena ikonica. */
const smeDaSePomeri = (marker, zum) => zum >= zumPomeranja && marker.najmanjiZum <= zumVaznih && !jePriblizan(marker)
  && !zumoviOdvajanja.has(marker) && !stanice.has(marker.spomen.id) && !dajOznaku(marker.spomen.id)

export const zumSvih = 15 // odavde se prikazuju svi, da nijedan ne ostane nedostupan

/**
 * Gde nema mesta za sve ikonice, spomenici se pojavljuju po važnosti kako se mapa približava.
 * I skriveni drži mesto pred manje važnim: inače bi kasnije istisnuo već prikazanog, pa bi ovaj nestao pri zumiranju.
 * Važan spomenik se pomera u stranu umesto da se sakrije; njegov pomak se upisuje u `pomaci`.
 */
const bezMesta = (kandidati, zum, pomaci = new Map()) => {
  const zauzeto = new Raspored()
  // izabran važan spomenik zadržava svoj red, inače bi ikonice skočile na dodir
  const red = marker => smeDaSePomeri(marker, zum) ? marker.prioritet : prednost(marker)
  return new Set([...kandidati].sort((a, b) => red(b) - red(a) || poVaznosti(a, b)).filter(marker => {
    const okvir = potrebnoMesto(marker.okvirNaEkranu(zum))
    if (zauzeto.slobodno(okvir)) {
      zauzeto.dodaj(okvir)
      return false
    }
    const pomak = smeDaSePomeri(marker, zum) ? zauzeto.pomeri(okvir, telefon.matches ? najdaljiPomakNaTelefonu : najdaljiPomakTacnih) : [0, 0]
    const pomeren = pomak.some(Boolean)
    if (pomeren) pomaci.set(marker, pomak)
    else zauzeto.dodaj(okvir)
    return !pomeren && !imaPrvenstvo(marker)
  }))
}

/**
 * Zum samo dodaje spomenike: onaj kome se zna samo naselje nestao bi pri uvećanju čim mu se prikaže sused sa lokacijom,
 * pa se skriven vraća ako je imao mesta na nekom manjem zumu.
 */
const zadrzani = (skriveni, kandidati, zum) => {
  const ostaju = new Set()
  for (let raniji = zum - 1; raniji >= mapa.getMinZoom() && ostaju.size < skriveni.size; raniji--) {
    const tadasnji = kandidati.filter(marker => imaSvojeMesto(marker, raniji))
    const tadaSkriveni = bezMesta(tadasnji, raniji)
    tadasnji.forEach(marker => skriveni.has(marker) && !tadaSkriveni.has(marker) && ostaju.add(marker))
  }
  return ostaju
}

/**
 * Bliski spomenici se na ekranu poklope zavisno od zuma, pa manje važan ustupa mesto, da se svaki može dodirnuti.
 * Stanica rute ostaje uz svoj broj, a izabrani namerno nema prednost: inače bi ikonice skočile na svaki dodir.
 */
const razmakniTacne = (tacni, zum, rasireno) => {
  const zauzeto = new Raspored()
  const red = ({spomen, prioritet}) => stanice.has(spomen.id) ? ispredSvih : prioritet
  return new Map([...tacni]
    .sort((a, b) => red(b) - red(a))
    .map(marker => [marker, zauzeto.pomeri(sredina(marker.okvirNaEkranu(zum, rasireno)), najdaljiPomakTacnih)]))
}

const pomeren = ({levo, desno, gore, dole}, [dx, dy] = [0, 0]) => ({levo: levo + dx, desno: desno + dx, gore: gore + dy, dole: dole + dy})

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

/** Izabran spomenik celine staje tik uz zatečene ikonice, pa se njihove senke ne računaju. */
const pomakUzOstale = (marker, ostali, zum, pomaci) => {
  const raspored = new Raspored()
  ostali.forEach(drugi => raspored.dodaj(pomeren(drugi.okvirZnaka(zum), pomaci.get(drugi))))
  return raspored.pomeri(marker.okvirZnaka(zum), undefined, 4)
}

const popuniPrikaz = (vidljivi, uKadru, uOkolini, zum, sviPriblizni, pomaci) => {
  const referentni = meriloGustine.filter(marker => uOkolini(marker) && vidljiv(marker, zum))
  const kandidati = sviPriblizni ? referentni.filter(marker => !jePriblizan(marker)) : referentni
  const skriveni = bezMesta(kandidati, zum)
  zadrzani(skriveni, kandidati, zum).forEach(marker => skriveni.delete(marker))
  const cilj = Math.max(1, referentni.filter(marker => uKadru(marker) && !skriveni.has(marker)).length)
  let broj = vidljivi.filter(uKadru).length
  if (broj >= cilj) return

  const prikazani = new Set(vidljivi)
  const raspored = new Raspored()
  vidljivi.forEach(marker => raspored.dodaj(potrebnoMesto(pomeren(marker.okvirNaEkranu(zum), pomaci.get(marker)))))
  const dopuna = markeri.filter(marker => !prikazani.has(marker) && uKadru(marker) && !podCelinom(marker, zum)).sort(poVaznosti)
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
  const popunjavaSe = meriloGustine !== null && zum < zumSvih && markeri.length > 0
  if (zum < prethodniZumDopune) zadrzanaDopuna.clear()
  const dolazi = marker => vidljiv(marker, zum) && uOkolini(marker)
  const naEkranu = []
  const prethodnoDopunjeni = []
  markeri.forEach(marker => {
    if (dolazi(marker)) naEkranu.push(marker)
    else if (popunjavaSe && zadrzanaDopuna.has(marker) && uOkolini(marker) && !podCelinom(marker, zum)) prethodnoDopunjeni.push(marker)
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
  const mesta = proredi ? naEkranu.filter(marker => imaSvojeMesto(marker, zum)) : []
  const kandidati = sviPriblizni ? mesta.filter(marker => !jePriblizan(marker)) : mesta
  const pomaciVaznih = new Map()
  const skriveni = bezMesta(kandidati, zum, pomaciVaznih)
  const vraceni = zadrzani(skriveni, kandidati, zum)
  if (popunjavaSe) naEkranu.forEach(marker => {
    if (skriveni.has(marker) && zadrzanaDopuna.has(marker)) vraceni.add(marker)
  })
  prethodnoDopunjeni.forEach(marker => vraceni.add(marker))
  vraceni.forEach(marker => skriveni.delete(marker))
  const izabranBezMesta = proredi && naEkranu.includes(izabran) && (skriveni.delete(izabran) || !imaSvojeMesto(izabran, zum)) ? izabran : null
  skriveni.forEach(ukloni)
  const vidljivi = [...naEkranu.filter(marker => !skriveni.has(marker) && marker !== izabranBezMesta), ...prethodnoDopunjeni]
  const pomaciTacnih = proredi ? pomaciVaznih : razmakniTacne(vidljivi.filter(marker => !jePriblizan(marker)), zum, rasireno)
  const sklanjaSe = marker => (sviPriblizni && jePriblizan(marker)) || ((!sviPriblizni || popunjavaSe || smeDaSePomeri(marker, zum)) && vraceni.has(marker))
  const pomaci = skloniPriblizne(vidljivi, sklanjaSe, zum, pomaciTacnih, rasireno, popunjavaSe ? potrebnoMesto : undefined)
  if (izabranBezMesta) { // poslednji traži mesto, da se ostale ikonice ne pomere
    pomaci.set(izabranBezMesta, pomakUzOstale(izabranBezMesta, vidljivi, zum, pomaci))
    vidljivi.push(izabranBezMesta)
  }
  if (popunjavaSe) {
    popuniPrikaz(vidljivi, marker => kadar.contains(marker.dajPoziciju()), uOkolini, zum, sviPriblizni, pomaci)
    zadrzanaDopuna = new Set(vidljivi)
    prethodniZumDopune = zum
  } else zadrzanaDopuna.clear()
  const nacrtani = new Set(vidljivi)
  // i odvojen spomenik može da ostane bez ikonice, zbog svoje ocene ili gužve; onaj van kadra tu se ne računa
  const bezIkonice = marker => !nacrtani.has(marker) && (podCelinom(marker, zum) || uOkolini(marker))
  const zamenjeni = celina => uPretrazi || zum >= zumSvih ? 0 : (clanoviCelina.get(celina) ?? []).filter(bezIkonice).length
  vidljivi.forEach(marker => {
    marker.osvezi(zum, izabran, pomaci.get(marker), rasireno, zamenjeni(marker))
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
  rasporediPoCelinama(novi)
  uPretrazi = trazi
  meriloGustine = novoMerilo
  zadrzanaDopuna.clear()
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
