// @ts-check
import Slika from './komponente/Slika.js'
import Pretraga from './komponente/Pretraga.js'
import Slajder from './komponente/Slajder.js'
import Najblizi from './komponente/Najblizi.js'
import Marker, {preuzmiVaznost} from './klase/Marker.js'
import './komponente/Jezik.js'
import './komponente/Legenda.js'
import './komponente/Prijava.js'
import './komponente/Lokator.js'
import {jezik, t} from './utils/jezik.js'
import {mapa, postaviMarkere, sacekajPodlogu, zumIzLinka} from './klase/mapa.js'
import {dajNaziv, dajRutu, dajTuruId, promeneRute, turaIzLinka, upisiTuruUAdresu} from './utils/ruta.js'
import {poOceni} from './utils/vaznost.js'
import {pratiIzdanje} from './utils/azuriranje.js'
import {devMode} from './utils/podesavanja.js'
import {pokreniPrikazEntiteta} from './klase/prikazEntiteta.js'
import {adresaMape, autoriSpomenika, entitetIzAdrese, imeAutora, linkPosvete, nazivPosvete} from './utils/helpers.js'
import {podaciAplikacije, ucitajAutore} from './utils/podaci.js'

document.documentElement.lang = jezik

// Pri promeni jezika stranica se ponovo učitava, a prikaz mape se prenosi i važi samo za to učitavanje.
const {promenaJezika, ...prenetoStanje} = history.state ?? {}
if (promenaJezika) history.replaceState(prenetoStanje, '')
/** @type {{centar: any, zum: number} | undefined} */
let zadrzanPogled = promenaJezika && !entitetIzAdrese() ? prenetoStanje.pogled : undefined

const najblizi = new Najblizi()
document.querySelector('dugme-legenda').after(najblizi)

// Ikonice nisu vidljive dok im ne stignu slike; ako u prikazu nema nijedne, čeka se kraj učitavanja.
const ukloniUcitavanje = () => document.querySelector('#ucitavanje')?.remove()
mapa.getPanes().markerPane.addEventListener('load', ukloniUcitavanje, {capture: true, once: true})

let javiPrvoCrtanje
const prvoCrtanje = new Promise(resi => javiPrvoCrtanje = resi)
const uvezi = (putanja, pokusaj = 0) => import(pokusaj ? `${putanja}?pokusaj=${pokusaj}` : putanja)
  .catch(greska => {
    console.error(greska)
    return new Promise(resi => setTimeout(resi, Math.min(30000, 2000 * 2 ** pokusaj))).then(() => uvezi(putanja, pokusaj + 1))
  })
let izborPre = null
const pamtiIzbor = e => izborPre = e
mapa.on('izbor', pamtiIzbor)
// Ikonice se mogu dodirnuti čim se nacrtaju, pa se kod prozora traži odmah, a njegovi delovi uporedo sa njim.
for (const deo of [import('./komponente/UvecanaSlika.js'), import('./utils/clanci.js')]) deo.catch(() => {})
const detalji = Promise.all([uvezi('./komponente/Detalji.js'), prvoCrtanje]).then(([{default: Detalji}]) => {
  const prozor = document.body.appendChild(new Detalji())
  mapa.off('izbor', pamtiIzbor)
  if (izborPre?.marker) prozor.prikazi(izborPre.marker, izborPre.izRute, izborPre.izvor !== 'jezik')
  return prozor
})
const ruta = prvoCrtanje.then(() => uvezi('./komponente/Ruta.js')).then(({default: Ruta}) => {
  const planer = new Ruta()
  najblizi.before(planer)
  return planer
})
let mapaPomerena
const pratiPomeranje = () => {
  mapaPomerena = false
  mapa.once('movestart', () => { mapaPomerena = true })
}
pratiPomeranje()
if (zadrzanPogled) {
  mapa.setView(zadrzanPogled.centar, zadrzanPogled.zum, {animate: false})
  mapaPomerena = true
}
// Uz sačuvanu turu mapa ne prikazuje ništa drugo, pa bi na početnom položaju mogla da ostane prazna.
const pokaziSacuvanuTuru = planer => {
  const ucitano = planer.stanice().length
  if (!mapaPomerena && dajNaziv() && ucitano && (potpuniPodaci || ucitano === dajRutu().length)) planer.pokaziTuru(false)
}
// posle promene jezika aktivna tura je već tu, pa njen link ne pomera mapu
let trazenaTura = entitetIzAdrese() || (promenaJezika && turaIzLinka() === dajTuruId()) ? '' : turaIzLinka()
const osveziRutu = () => ruta.then(planer => {
  planer.postavi(sveStavke, definicijeTura, potpuniPodaci)
  if (entitetIzAdrese()) return
  if (!trazenaTura) return pokaziSacuvanuTuru(planer)
  if (!potpuniPodaci || !definicijeTura.length) return
  planer.otvoriTuru(trazenaTura)
  trazenaTura = ''
  upisiTuruUAdresu()
})
const osveziTuruUAdresi = () => {
  if (!entitetIzAdrese() && (!location.hash || turaIzLinka())) upisiTuruUAdresu()
}
promeneRute.addEventListener('promena', osveziTuruUAdresi)
const slajder = new Slajder([])
document.querySelector('#slajder-okvir').appendChild(slajder)
let filtriraneStavke = []

/**
 * @param {import('../data/tipovi').Spomenik} spomenik
 */
const praviStavku = spomenik => {
  const marker = new Marker(spomenik)
  let slika
  const dajSliku = spomenik.slika && (() => slika ??= new Slika(spomenik, marker))
  return {spomenik, marker, dajSliku}
}

const idIzLinka = () => {
  try {
    return decodeURIComponent(location.hash.slice(1))
  } catch {
    return ''
  }
}

// Uz izbor „Nepoznata“ u filteru lokacije ovi spomenici stoje kod svog naselja; van sveStavke su, da ne uđu u ture.
/** @type {any[]} */
let stavkeBezLokacije = []
/** @returns {Promise<any[]>} */
const ucitajBezLokacije = () => podaci.preuzmiBezLokacije().catch(greska => {
  console.error(greska)
  return []
}).then((/** @type {any[]} */ spomenici) => stavkeBezLokacije = spomenici
  .filter(({naselje}) => naselje)
  .map(({naselje, ...spomenik}) => praviStavku({...spomenik, koordinate: naselje, priblizno: true, bezLokacije: true})))

const otvoriBezLokacije = async () => {
  if (!idIzLinka() || turaIzLinka()) return
  await pretraga.preuzmiBezLokacije()
  if (otvoriIzLinka(stavkeBezLokacije)) pretraga.ukljuciBezLokacije()
}

const otvoriIzLinka = stavke => {
  const id = idIzLinka()
  const stavka = id && stavke.find(({spomenik}) => spomenik.id === id)
  if (!stavka) return false
  if (!zadrzanPogled) mapa.setView(stavka.marker.dajPoziciju(), zumIzLinka, {animate: false})
  mapa.fire('izbor', {marker: stavka.marker, izvor: zadrzanPogled ? 'jezik' : 'link', izRute: history.state?.izRute})
  return true
}

const osveziSlajder = () => {
  if (entitetIzAdrese()) return
  const granice = mapa.getBounds()
  const stavke = filtriraneStavke
    .filter(({marker, dajSliku}) => dajSliku && granice.contains(marker.dajPoziciju()))
    .sort((a, b) => poOceni(a.spomenik, b.spomenik))
  slajder.postavi(stavke.map(({dajSliku}) => dajSliku), mapa.getZoom())
}

let mapaSePomera = false
let cekanjeSlajdera
const otkaziSlajder = () => {
  clearTimeout(cekanjeSlajdera)
  cekanjeSlajdera = undefined
}

mapa.on('movestart', () => {
  mapaSePomera = true
  otkaziSlajder()
})
mapa.on('moveend', () => {
  mapaSePomera = false
  otkaziSlajder()
  cekanjeSlajdera = setTimeout(() => {
    cekanjeSlajdera = undefined
    osveziSlajder()
  }, 150)
})

const osveziSlajderAkoMiruje = () => {
  if (mapaSePomera) return
  otkaziSlajder()
  osveziSlajder()
}
const render = ({stavke, trazi, imaUslova, meriloGustine, saNepoznatim}) => {
  if (saNepoznatim) podaci.ucitajPrevodeBezLokacije()
  filtriraneStavke = stavke
  postaviMarkere(stavke.map(({marker}) => marker), trazi, meriloGustine?.map(({marker}) => marker))
  osveziSlajderAkoMiruje()
  najblizi.postavi(stavke, imaUslova)
}

if (devMode) {
  navigator.serviceWorker?.getRegistrations().then(registracije => registracije.forEach(r => r.unregister()))
  globalThis.caches?.keys().then(imena => imena.filter(ime => ime.startsWith('spomenici-aplikacija-')).forEach(ime => caches.delete(ime)))
} else if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(pratiIzdanje).catch(console.error)
}

let sveStavke = []
let definicijeTura = []
let spremni = false
let potpuniPodaci = false
/** @type {Pretraga | undefined} */
let pretraga
promeneRute.addEventListener('promena', () => pretraga?.pretrazi())

const osveziPrikaz = () => {
  pretraga?.osveziDopune()
  osveziSlajder()
  detalji.then(prozor => prozor.osvezi())
}
const podaci = podaciAplikacije(jezik, {
  osveziPrikaz,
  promeniStanjePrevoda: ucitava => {
    const dugmeJezik = document.querySelector('#jezik')
    if (ucitava) dugmeJezik.setAttribute('aria-busy', 'true')
    else dugmeJezik.removeAttribute('aria-busy')
  },
  osveziNaziveTura: () => ruta.then(planer => planer.postavi(sveStavke, definicijeTura, potpuniPodaci)),
})

const otvorenSpomenik = new Promise(resi => {
  const priIzboru = ({marker}) => {
    if (!marker) return
    mapa.off('izbor', priIzboru)
    resi(marker)
  }
  mapa.on('izbor', priIzboru)
})
let javiEntitet
const trazenEntitet = new Promise(resi => javiEntitet = resi)
let otvorenNaPrvojMapi = false
const {sviSpomenici, ture, posvete, dopunjeniDetalji} = podaci.pokreni({
  trazeDetalje: [otvorenSpomenik, trazenEntitet],
  prikaziPrve: spomenici => {
    sveStavke = spomenici.map(praviStavku)
    preuzmiVaznost(sveStavke.map(({marker}) => marker))
    spremni = true
    osveziRutu()
    pretraga = document.body.appendChild(new Pretraga(sveStavke, render, ucitajBezLokacije))
    otvorenNaPrvojMapi = otvoriIzLinka(sveStavke)
    requestAnimationFrame(javiPrvoCrtanje)
    // Stranici autora ili posvete trebaju svi podaci, pa ne čeka podlogu.
    if (!entitetIzAdrese()) return sacekajPodlogu()
  },
  prikaziOstale: spomenici => {
    const nove = spomenici.map(praviStavku)
    sveStavke = [...sveStavke, ...nove]
    preuzmiVaznost(sveStavke.map(({marker}) => marker))
    potpuniPodaci = true
    detalji.then(prozor => prozor.postaviStavke(sveStavke))
    osveziRutu()
    pretraga.dodaj(nove)
    if (!otvorenNaPrvojMapi && !otvoriIzLinka(nove)) otvoriBezLokacije()
    document.documentElement.dataset.podaci = 'svi'
  },
})
ture.then(ucitane => {
  definicijeTura = ucitane
  if (spremni) osveziRutu()
})
/** @type {Record<string, import('../data/tipovi').Posveta>} */
let ucitanePosvete = {}
posvete.then(ucitane => {
  if (!ucitane) return
  ucitanePosvete = ucitane
  detalji.then(prozor => prozor.postaviPosvete(ucitane))
})
sviSpomenici.finally(() => {
  ukloniUcitavanje()
  pretraga?.omoguci()
}).catch(greska => {
  console.error(greska)
  alert(t(spremni ? 'podaciDelimicni' : 'podaciNedostupni'))
})

addEventListener('hashchange', ({oldURL, newURL}) => {
  zadrzanPogled = undefined
  // prelaz između mape i stranice autora ili posvete vodi prikazEntiteta
  if (entitetIzAdrese() || new URL(oldURL).search !== new URL(newURL).search) return
  trazenaTura = turaIzLinka()
  if (trazenaTura || !location.hash) {
    mapa.fire('izbor', {marker: null, izvor: 'istorija'})
    if (trazenaTura === dajTuruId()) trazenaTura = ''
    if (trazenaTura && spremni) osveziRutu()
  } else otvoriIzLinka(sveStavke) || (potpuniPodaci && otvoriBezLokacije())
})

/** Autor i posveta su u detaljima, pa bez njih ili bez dela spomenika spisak ne bi bio potpun.
 * @param {(spomenik: import('../data/tipovi').Spomenik) => boolean} pripada */
const dajSpomenike = async pripada => {
  javiEntitet()
  const potpuno = (uslov, sta) => { if (!uslov) throw new Error(`stranica entiteta: nedostaju ${sta}`) }
  const [bezLokacije] = await Promise.all([
    podaci.preuzmiBezLokacije(),
    sviSpomenici.catch(() => potpuno(false, 'spomenici')),
    dopunjeniDetalji.then(ucitani => potpuno(ucitani, 'detalji')),
  ])
  podaci.dopuni(bezLokacije)
  const stavkaPripada = ({spomenik}) => pripada(spomenik)
  const pripadajuBezLokacije = bezLokacije.map(spomenik => ({spomenik})).filter(stavkaPripada)
  if (pripadajuBezLokacije.length) await podaci.ucitajPrevodeBezLokacije()
  return [...sveStavke.filter(stavkaPripada), ...pripadajuBezLokacije]
}

// stare adrese dela na stranici autora
if (entitetIzAdrese() && idIzLinka() && !turaIzLinka()) history.replaceState(null, '', adresaMape(idIzLinka()))

pokreniPrikazEntiteta({
  uveziStranicu: () => uvezi('./komponente/StranicaEntiteta.js'),
  izvori: {
    autor: {
      dajNaslov: imeAutora,
      dajSpomenike: ime => dajSpomenike(spomenik => autoriSpomenika(spomenik).includes(ime)),
      dajLink: ime => ucitajAutore().then(autori => autori[ime]),
    },
    posveta: {
      dajNaslov: q => ucitanePosvete[q] ? nazivPosvete(q, ucitanePosvete[q]) : '',
      dajSpomenike: async q => {
        const [spomenici] = await Promise.all([
          dajSpomenike(({posveta}) => Array.isArray(posveta) && posveta.includes(q)),
          posvete,
        ])
        return spomenici
      },
      dajLink: q => posvete.then(ucitane => ucitane?.[q] && linkPosvete(ucitane[q])),
    },
  },
  markerIzAdrese: () => {
    const id = turaIzLinka() ? '' : idIzLinka()
    return id && [...sveStavke, ...stavkeBezLokacije].find(({spomenik}) => spomenik.id === id)?.marker || undefined
  },
  bezMarkera: () => {
    osveziTuruUAdresi()
    if (potpuniPodaci) otvoriBezLokacije()
  },
  prviPrikazMape: () => {
    pratiPomeranje()
    ruta.then(pokaziSacuvanuTuru)
  },
})
