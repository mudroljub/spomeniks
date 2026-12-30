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
import {mapa, postaviMarkere, zumIzLinka} from './klase/mapa.js'
import {dajNaziv, dajRutu, dajTuruId, promeneRute, turaIzLinka, upisiTuruUAdresu} from './utils/ruta.js'
import {poOceni} from './utils/vaznost.js'
import {pratiIzdanje} from './utils/azuriranje.js'
import {devMode} from './utils/podesavanja.js'
import {pokreniPrikazAutora} from './klase/prikazAutora.js'
import {adresaMape, autoriSpomenika, autorIzAdrese} from './utils/helpers.js'
import {ucitajPaket} from './utils/paketi.js'
import {dodajPrevode} from './utils/prevodi.js'

document.documentElement.lang = jezik

// Pri promeni jezika stranica se ponovo učitava, a prikaz mape se prenosi i važi samo za to učitavanje.
const {promenaJezika, ...prenetoStanje} = history.state ?? {}
if (promenaJezika) history.replaceState(prenetoStanje, '')
/** @type {{centar: any, zum: number} | undefined} */
let zadrzanPogled = promenaJezika && !autorIzAdrese() ? prenetoStanje.pogled : undefined

const najblizi = new Najblizi()
document.querySelector('dugme-legenda').after(najblizi)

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
const detalji = prvoCrtanje.then(() => uvezi('./komponente/Detalji.js')).then(({default: Detalji}) => {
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
let trazenaTura = autorIzAdrese() || (promenaJezika && turaIzLinka() === dajTuruId()) ? '' : turaIzLinka()
const osveziRutu = () => ruta.then(planer => {
  planer.postavi(sveStavke, definicijeTura, potpuniPodaci)
  if (autorIzAdrese()) return
  if (!trazenaTura) return pokaziSacuvanuTuru(planer)
  if (!potpuniPodaci || !definicijeTura.length) return
  planer.otvoriTuru(trazenaTura)
  trazenaTura = ''
  upisiTuruUAdresu()
})
const osveziTuruUAdresi = () => {
  if (!autorIzAdrese() && (!location.hash || turaIzLinka())) upisiTuruUAdresu()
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
/** @type {Promise<any[]> | undefined} */
let spisakBezLokacije
const preuzmiBezLokacije = () => spisakBezLokacije ??= ucitaj('data/van-mape/bez_lokacije.json').catch(greska => {
  spisakBezLokacije = undefined
  throw greska
})
/** @returns {Promise<any[]>} */
const ucitajBezLokacije = () => preuzmiBezLokacije().catch(greska => {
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
  if (autorIzAdrese()) return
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
  if (saNepoznatim) ucitajPrevodeBezLokacije()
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

const ucitaj = putanja => fetch(putanja)
  .then(res => res.ok ? res.json() : Promise.reject(new Error(`${putanja}: HTTP ${res.status}`)))

/** @param {any[]} spomenici @returns {import('../data/tipovi').Spomenik[]} */
const saSlikama = spomenici => spomenici.map(s => s.slika === true || (!s.slika && s.slikaOdnos) ? Object.assign(s, {slika: `slike/spomenici/${s.id}.webp`}) : s)
const ucitajSpomenike = putanja => ucitaj(putanja).then(saSlikama)

const ucitajDodatak = (putanja, prazno, preuzmi = ucitaj) => preuzmi(putanja).catch(greska => {
  console.error(greska)
  return prazno
})
const ucitajPrevod = putanja => ucitajDodatak(putanja, {}, ucitajPaket)

const ucitajPosvete = () => ucitajDodatak('data/posvete.json', {}).then(posvete => detalji.then(prozor => prozor.postaviPosvete(posvete)))

// Podloga ide prva: na sporoj vezi bi joj ostali spomenici uzeli protok i mapa bi se pojavila sekund kasnije.
const posleCrtanja = () => new Promise(resi => requestAnimationFrame(() => {
  const slojevi = []
  mapa.eachLayer(sloj => { if (sloj instanceof L.GridLayer && sloj.isLoading()) slojevi.push(sloj) })
  Promise.all(slojevi.map(sloj => new Promise(gotov => sloj.once('load', gotov)))).then(resi)
}))
let sveStavke = []
let definicijeTura = []
let spremni = false
let potpuniPodaci = false
/** @type {Pretraga | undefined} */
let pretraga
promeneRute.addEventListener('promena', () => pretraga?.pretrazi())

/** @type {{detalji?: Record<string, Partial<import('../data/tipovi').Spomenik>>, prevodi?: Record<string, string>}} */
const dopune = {}
/** @param {Pick<import('../data/tipovi').Spomenik, 'id' | 'nazivEn'>[]} spomenici */
const dopuni = spomenici => spomenici.forEach(spomenik => {
  Object.assign(spomenik, dopune.detalji?.[spomenik.id])
  const nazivEn = dopune.prevodi?.[spomenik.id]
  if (nazivEn) spomenik.nazivEn = nazivEn
})
const osveziPrikaz = () => {
  pretraga?.osveziDopune()
  osveziSlajder()
  detalji.then(prozor => prozor.osvezi())
}
/** @param {typeof dopune} nove */
const dodajDopune = nove => {
  Object.assign(dopune, nove)
  dopuni(sveStavke.map(({spomenik}) => spomenik))
  osveziPrikaz()
}
const osveziNaziveTura = () => ruta.then(planer => planer.postavi(sveStavke, definicijeTura, potpuniPodaci))

/** @type {Promise<void> | undefined} */
let prevodiBezLokacije
const ucitajPrevodeBezLokacije = async () => {
  if (jezik !== 'ru') return
  prevodiBezLokacije ??= ucitajPaket('data/prevodi-ru-nazivi-bez-lokacije.json').then(nazivi => {
    dodajPrevode({nazivi})
    osveziPrikaz()
  }).catch(greska => {
    console.error(greska)
    prevodiBezLokacije = undefined
  })
  return prevodiBezLokacije
}
let javiCrtanje
const nacrtano = new Promise(resi => javiCrtanje = resi)
let javiSve
const sviSpomenici = new Promise(resi => javiSve = resi)
const otvorenSpomenik = new Promise(resi => mapa.on('izbor', ({marker}) => marker && resi(marker)))

nacrtano.then(() => ucitajDodatak('data/ture.json', [])).then(ture => {
  definicijeTura = ture
  if (spremni) osveziRutu()
})
let javiAutora
const trazenAutor = new Promise(resi => javiAutora = resi)
// Na sporoj vezi dopune uzimaju protok spomenicima, pa cekaju da se mapa popuni ili da korisnik otvori spomenik ili autora.
const dopunjeniDetalji = nacrtano.then(() => Promise.race([sviSpomenici, otvorenSpomenik, trazenAutor])).then(() => {
  ucitajPosvete()
  const ucitajDetalje = () => ucitajDodatak('data/detalji.json', {}).then(detalji => dodajDopune({detalji}))
  if (jezik === 'sh') return ucitajDetalje()
  const dugmeJezik = document.querySelector('#jezik')
  dugmeJezik.setAttribute('aria-busy', 'true')
  const ucitajNazive = jezik === 'en'
    ? ucitajPrevod('data/prevodi-en.json').then(prevodi => dodajDopune({prevodi}))
    : ucitajPrevod('data/prevodi-ru-nazivi.json').then(nazivi => {
      dodajPrevode({nazivi})
      osveziPrikaz()
    })
  return ucitajNazive.then(() => {
    dugmeJezik.removeAttribute('aria-busy')
    osveziNaziveTura()
    if (jezik === 'en') return ucitajDetalje()
    // prevodi se upisuju pre domaćih detalja, da se domaći opis ne pokaže pa zameni
    const prevodi = ucitajPrevod('data/prevodi-ru-detalji.json').then(dodajPrevode)
    return Promise.all([ucitajDodatak('data/detalji.json', {}), prevodi]).then(([detalji]) => {
      dodajDopune({detalji})
      osveziNaziveTura()
    })
  })
})
addEventListener('hashchange', ({oldURL, newURL}) => {
  zadrzanPogled = undefined
  // prelaz između mape i autora vodi prikazAutora
  if (autorIzAdrese() || new URL(oldURL).search !== new URL(newURL).search) return
  trazenaTura = turaIzLinka()
  if (trazenaTura || !location.hash) {
    mapa.fire('izbor', {marker: null, izvor: 'istorija'})
    if (trazenaTura === dajTuruId()) trazenaTura = ''
    if (trazenaTura && spremni) osveziRutu()
  } else otvoriIzLinka(sveStavke) || (potpuniPodaci && otvoriBezLokacije())
})

// Autora određuju detalji, pa bez njih ili bez dela spomenika spisak dela ne bi bio potpun.
const dajDelaAutora = async ime => {
  javiAutora()
  const potpuno = (uslov, sta) => { if (!uslov) throw new Error(`stranica autora: nedostaju ${sta}`) }
  const [bezLokacije] = await Promise.all([
    preuzmiBezLokacije(),
    sviSpomenici.then(() => potpuno(potpuniPodaci, 'spomenici')),
    dopunjeniDetalji.then(() => potpuno(Object.keys(dopune.detalji ?? {}).length, 'detalji')),
  ])
  dopuni(bezLokacije)
  const pripadaAutoru = ({spomenik}) => autoriSpomenika(spomenik).includes(ime)
  const delaBezLokacije = bezLokacije.map(spomenik => ({spomenik})).filter(pripadaAutoru)
  if (delaBezLokacije.length) await ucitajPrevodeBezLokacije()
  return [...sveStavke.filter(pripadaAutoru), ...delaBezLokacije]
}

// stare adrese dela na stranici autora
if (autorIzAdrese() && idIzLinka() && !turaIzLinka()) history.replaceState(null, '', adresaMape(idIzLinka()))

pokreniPrikazAutora({
  uveziStranicu: () => uvezi('./komponente/StranicaAutora.js'),
  dajDela: dajDelaAutora,
  dajLink: ime => ucitajDodatak('data/autori.json', {}).then(autori => autori[ime]),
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

ucitajSpomenike('data/spomenici-istaknuti.json')
  .then(spomenici => {
    const prve = spomenici.map(spomenik => praviStavku(spomenik))
    preuzmiVaznost(prve.map(({marker}) => marker))
    sveStavke = prve
    spremni = true
    osveziRutu()
    pretraga = document.body.appendChild(new Pretraga(prve, render, ucitajBezLokacije))
    const otvoren = otvoriIzLinka(prve)
    requestAnimationFrame(javiPrvoCrtanje)
    // spisku dela autora trebaju svi podaci, pa ne čekaju podlogu
    ;(autorIzAdrese() ? Promise.resolve() : posleCrtanja()).then(javiCrtanje)
    return nacrtano.then(() => ucitajSpomenike('data/spomenici-ostali.json')).then(spomenici => {
      dopuni(spomenici)
      const nove = spomenici.map(praviStavku)
      sveStavke = [...prve, ...nove]
      preuzmiVaznost(sveStavke.map(({marker}) => marker))
      potpuniPodaci = true
      detalji.then(prozor => prozor.postaviStavke(sveStavke))
      osveziRutu()
      pretraga.dodaj(nove)
      if (!otvoren && !otvoriIzLinka(nove)) otvoriBezLokacije()
      document.documentElement.dataset.podaci = 'svi'
    }).finally(() => {
      pretraga.omoguci()
      javiSve()
    })
  })
  .catch(greska => {
    console.error(greska)
    javiSve()
    alert(t(spremni ? 'podaciDelimicni' : 'podaciNedostupni'))
  })
