// @ts-check
import {ucitajPaket} from './paketi.js'
import {dodajPrevode} from './prevodi.js'

/** @param {string} putanja */
const ucitaj = async putanja => {
  const odgovor = await fetch(putanja)
  if (!odgovor.ok) throw new Error(`${putanja}: HTTP ${odgovor.status}`)
  return odgovor.json()
}

/** Fajlovi mape su zapisani po poljima, jer se tako bolje sažimaju; null je polje kog zapis nema.
 * @param {Record<string, any[]>} polja @returns {any[]} */
export const izPolja = ({lat, lng, ...polja}) => {
  const parovi = Object.entries(polja)
  return polja.id.map((_, i) => {
    /** @type {Record<string, any>} */
    const zapis = {}
    for (const [polje, vrednosti] of parovi) if (vrednosti[i] !== null) zapis[polje] = vrednosti[i]
    if (lat && lat[i] !== null) zapis.koordinate = {lat: lat[i], lng: lng[i]}
    return zapis
  })
}

const ucitajSpomenike = putanja => ucitaj(putanja).then(polja => izPolja(polja).map(s => {
  if (s.slika === true || (!s.slika && s.slikaOdnos)) s.slika = `slike/spomenici/${s.id}.webp`
  return s
}))

const ucitajDodatak = (putanja, prazno, preuzmi = ucitaj) => preuzmi(putanja).catch(greska => {
  console.error(greska)
  return prazno
})

export const ucitajAutore = () => ucitajDodatak('data/autori.json', {})

export const podaciAplikacije = (jezik, {osveziPrikaz, promeniStanjePrevoda, osveziNaziveTura}) => {
  /** @type {import('../../data/tipovi').Spomenik[]} */
  let spomenici = []
  let detalji = {}
  let naziviEn = {}
  /** @type {Promise<import('../../data/tipovi').SpomenikBezLokacije[]> | undefined} */
  let spisakBezLokacije
  /** @type {Promise<void> | undefined} */
  let prevodiBezLokacije

  const dopuni = zapisi => zapisi.forEach(spomenik => {
    Object.assign(spomenik, detalji[spomenik.id])
    const nazivEn = naziviEn[spomenik.id]
    if (nazivEn) spomenik.nazivEn = nazivEn
  })
  const osveziDopune = () => {
    dopuni(spomenici)
    osveziPrikaz()
  }

  const preuzmiBezLokacije = () => spisakBezLokacije ??= ucitaj('data/van-mape/bez_lokacije.json').catch(greska => {
    spisakBezLokacije = undefined
    throw greska
  })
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

  const ucitajDetalje = async () => {
    if (jezik !== 'sh') {
      promeniStanjePrevoda(true)
      try {
        if (jezik === 'en') {
          naziviEn = await ucitajDodatak('data/prevodi-en.json', {}, ucitajPaket)
          osveziDopune()
        } else {
          const nazivi = await ucitajDodatak('data/prevodi-ru-nazivi.json', {}, ucitajPaket)
          dodajPrevode({nazivi})
          osveziPrikaz()
        }
      } finally {
        promeniStanjePrevoda(false)
      }
      osveziNaziveTura()
    }

    const domaci = ucitajDodatak('data/detalji.json', {})
    const opisiEn = jezik === 'en' ? ucitajDodatak('data/opisi-en.json', {}, ucitajPaket) : {}
    // Ruski prevodi se upisuju pre prikaza detalja, da se domaći opis ne pokaže pa zameni.
    if (jezik === 'ru') await ucitajDodatak('data/prevodi-ru-detalji.json', {}, ucitajPaket).then(dodajPrevode)
    const ucitani = await domaci
    for (const [id, opis] of Object.entries(await opisiEn)) if (ucitani[id]?.opis) ucitani[id].opis.en = opis
    detalji = ucitani
    osveziDopune()
    if (jezik === 'ru') osveziNaziveTura()
    return Object.keys(detalji).length > 0
  }

  const pokreni = ({prikaziPrve, prikaziOstale, trazeDetalje}) => {
    const prvaMapa = ucitajSpomenike('data/spomenici-istaknuti.json').then(prve => {
      spomenici = prve
      return prikaziPrve(prve)
    })
    const ture = prvaMapa.then(() => ucitajDodatak('data/ture.json', []), () => [])
    const sviSpomenici = prvaMapa.then(() => ucitajSpomenike('data/spomenici-ostali.json')).then(ostali => {
      dopuni(ostali)
      spomenici = spomenici.concat(ostali)
      prikaziOstale(ostali)
    })

    // Dopune čekaju da stignu zapisi mape, osim kad korisnik već traži spomenik ili autora.
    const redZaDetalje = prvaMapa.then(async () => {
      await Promise.race([sviSpomenici.catch(() => {}), ...trazeDetalje])
      return true
    }, () => false)
    const posvete = redZaDetalje.then(spremno => spremno ? ucitajDodatak('data/posvete.json', {}) : undefined)
    const dopunjeniDetalji = redZaDetalje.then(spremno => spremno && ucitajDetalje())
    return {sviSpomenici, ture, posvete, dopunjeniDetalji}
  }

  return {pokreni, dopuni, preuzmiBezLokacije, ucitajPrevodeBezLokacije}
}
