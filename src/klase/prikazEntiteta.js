// @ts-check
import {mapa, pocetniPogled, postaviSpomenikeEntiteta, zumIzLinka} from './mapa.js'
import {adresaEntiteta, adresaMape, entitetIzAdrese} from '../utils/helpers.js'

/** @typedef {{centar: any, zum: number}} Pogled */
/** @typedef {{izMape?: boolean, pogled?: Pogled, skrol?: number, izRute?: boolean} | null} Stanje ono što istorija pregledača pamti uz adresu */

const dajPogled = () => ({centar: mapa.getCenter(), zum: mapa.getZoom()})

/** @param {Pogled} pogled */
const primeniPogled = ({centar, zum}) => mapa.setView(centar, zum, {animate: false})

// Odmah javljen moveend bi pokrenuo animirano vraćanje u granice, koje bi zatim odguralo tek postavljen prikaz.
const osveziVelicinu = () => mapa.invalidateSize({pan: false, debounceMoveend: true})

/** Jedna vrsta entiteta: odakle mu naslov, spomenici i članak.
 * @typedef {{
 *   dajNaslov: (kljuc: string) => string,
 *   dajSpomenike: (kljuc: string) => Promise<import('../komponente/StranicaEntiteta').Stavka[]>,
 *   dajLink: (kljuc: string) => Promise<string | undefined>,
 * }} IzvorEntiteta */

/**
 * Stranica autora ili posvete se otvara preko pokrenute mape, pa filteri, tura i otvoren spomenik ispod nje ostaju kakvi su bili.
 * Pokreće se pre prozora spomenika: izbor spomenika prvo vraća mapu, pa se tek onda prozor otvara i meri.
 * @param {{
 *   uveziStranicu: () => Promise<any>,
 *   izvori: Record<import('../utils/helpers').Entitet['vrsta'], IzvorEntiteta>,
 *   markerIzAdrese: () => import('./Marker').default | undefined,
 *   bezMarkera: () => void,
 *   prviPrikazMape: () => void,
 * }} veze
 */
export const pokreniPrikazEntiteta = ({uveziStranicu, izvori, markerIzAdrese, bezMarkera, prviPrikazMape}) => {
  const naslovAplikacije = document.title
  /** adresa prikazanog entiteta */
  let prikazan = ''
  let stranica = null
  let izabran = null
  /** @type {Pogled | null} */
  let pogledMape = null
  // odgovor koji stigne posle povratka na mapu ili prelaska na drugi entitet se odbacuje
  let zahtev = 0

  /** @param {import('../utils/helpers').Entitet} entitet @param {Stanje} [stanje] */
  const udji = async (entitet, stanje) => {
    const ovaj = ++zahtev
    const {kljuc} = entitet
    const {dajNaslov, dajSpomenike, dajLink} = izvori[entitet.vrsta]
    stranica?.remove()
    stranica = null
    prikazan = adresaEntiteta(entitet)
    document.body.classList.add('prikaz-entiteta')
    const osveziNaslov = () => { document.title = [dajNaslov(kljuc), naslovAplikacije].filter(Boolean).join(' · ') }
    osveziNaslov()
    osveziVelicinu()
    postaviSpomenikeEntiteta([])
    if (stanje?.pogled) primeniPogled(stanje.pogled)

    const {default: StranicaEntiteta} = await uveziStranicu()
    if (ovaj !== zahtev) return
    const nova = stranica = document.body.appendChild(new StranicaEntiteta(dajNaslov(kljuc)))
    nova.fokusiraj()
    dajLink(kljuc).then(link => {
      if (ovaj !== zahtev) return
      nova.ucitajProfil(link)
    })
    try {
      const spomenici = await dajSpomenike(kljuc)
      if (ovaj !== zahtev) return
      osveziNaslov()
      nova.postaviSpomenike(dajNaslov(kljuc), spomenici)
      nova.skrol = stanje?.skrol ?? 0
      const markeri = spomenici.flatMap(({marker}) => marker ? [marker] : [])
      postaviSpomenikeEntiteta(markeri)
      if (markeri.length && !stanje?.pogled)
        mapa.fitBounds(markeri.map(marker => marker.dajPoziciju()), {padding: [32, 42], maxZoom: 13, animate: false})
    } catch (greska) {
      console.error(greska)
      nova.prikaziGresku()
    }
  }

  /** @param {Pogled} pogled */
  const izadji = pogled => {
    zahtev++
    prikazan = ''
    stranica?.remove()
    stranica = null
    document.body.classList.remove('prikaz-entiteta')
    document.title = naslovAplikacije
    osveziVelicinu()
    primeniPogled(pogled)
    postaviSpomenikeEntiteta(null)
  }

  /** @param {Stanje} [stanje] */
  const vratiMapu = stanje => {
    const marker = markerIzAdrese() ?? null
    const izLinka = marker && marker !== izabran && {centar: marker.dajPoziciju(), zum: zumIzLinka}
    const zapamcen = stanje?.pogled ?? (izLinka || pogledMape)
    izadji(zapamcen ?? pocetniPogled)
    if (marker !== izabran) {
      mapa.fire('izbor', {marker, izvor: marker ? 'link' : 'istorija', izRute: stanje?.izRute})
      // otvaranje prozora pomera mapu ka spomeniku, a povratak treba da zatekne isti prikaz
      if (stanje?.pogled) primeniPogled(stanje.pogled)
    } else if (!marker) bezMarkera()
    if (!zapamcen) prviPrikazMape()
  }

  const zapamtiPrikaz = () => history.replaceState({...history.state, pogled: dajPogled(), skrol: stranica?.skrol}, '')

  mapa.on('otvoriEntitet', ({entitet}) => {
    zapamtiPrikaz()
    pogledMape = dajPogled()
    history.pushState({izMape: true}, '', adresaEntiteta(entitet))
    udji(entitet)
  })

  mapa.on('zatvoriEntitet', () => {
    if (history.state?.izMape) return history.back()
    zapamtiPrikaz()
    history.pushState(null, '', adresaMape())
    vratiMapu()
  })

  mapa.on('izbor', ({marker}) => {
    izabran = marker
    if (!marker || !prikazan) return
    zapamtiPrikaz()
    history.pushState(null, '', adresaMape(marker.spomen.id))
    izadji({centar: marker.dajPoziciju(), zum: zumIzLinka})
  })

  addEventListener('popstate', ({state}) => {
    const entitet = entitetIzAdrese()
    if ((entitet ? adresaEntiteta(entitet) : '') === prikazan) return
    if (!entitet) return vratiMapu(state)
    if (!prikazan) pogledMape = dajPogled()
    udji(entitet, state)
  })

  const pocetni = entitetIzAdrese()
  if (pocetni) udji(pocetni, history.state)
}
