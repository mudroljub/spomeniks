// @ts-check
import {mapa, pocetniPogled, postaviDelaAutora, zumIzLinka} from './mapa.js'
import {adresaAutora, adresaMape, autorIzAdrese, imeAutora} from '../utils/helpers.js'

/** @typedef {{centar: any, zum: number}} Pogled */
/** @typedef {{izMape?: boolean, pogled?: Pogled, skrol?: number, izRute?: boolean} | null} Stanje ono što istorija pregledača pamti uz adresu */

const dajPogled = () => ({centar: mapa.getCenter(), zum: mapa.getZoom()})

/** @param {Pogled} pogled */
const primeniPogled = ({centar, zum}) => mapa.setView(centar, zum, {animate: false})

// Odmah javljen moveend bi pokrenuo animirano vraćanje u granice, koje bi zatim odguralo tek postavljen prikaz.
const osveziVelicinu = () => mapa.invalidateSize({pan: false, debounceMoveend: true})

/**
 * Stranica autora se otvara preko pokrenute mape, pa filteri, tura i otvoren spomenik ispod nje ostaju kakvi su bili.
 * Pokreće se pre prozora spomenika: izbor dela prvo vraća mapu, pa se tek onda prozor otvara i meri.
 * @param {{
 *   uveziStranicu: () => Promise<any>,
 *   dajDela: (ime: string) => Promise<import('../komponente/StranicaAutora').Delo[]>,
 *   dajLink: (ime: string) => Promise<string | undefined>,
 *   markerIzAdrese: () => import('./Marker').default | undefined,
 *   bezMarkera: () => void,
 *   prviPrikazMape: () => void,
 * }} veze
 */
export const pokreniPrikazAutora = ({uveziStranicu, dajDela, dajLink, markerIzAdrese, bezMarkera, prviPrikazMape}) => {
  const naslov = document.title
  let prikazan = ''
  let stranica = null
  let izabran = null
  /** @type {Pogled | null} */
  let pogledMape = null
  // odgovor koji stigne posle povratka na mapu ili prelaska na drugog autora se odbacuje
  let zahtev = 0

  /** @param {string} ime @param {Stanje} [stanje] */
  const udji = async (ime, stanje) => {
    const ovaj = ++zahtev
    stranica?.remove()
    stranica = null
    prikazan = ime
    document.body.classList.add('prikaz-autora')
    const osveziNaslov = () => { document.title = `${imeAutora(ime)} · ${naslov}` }
    osveziNaslov()
    osveziVelicinu()
    postaviDelaAutora([])
    if (stanje?.pogled) primeniPogled(stanje.pogled)

    const {default: StranicaAutora} = await uveziStranicu()
    if (ovaj !== zahtev) return
    const nova = stranica = document.body.appendChild(new StranicaAutora(ime))
    nova.fokusiraj()
    dajLink(ime).then(link => {
      if (ovaj !== zahtev) return
      nova.ucitajProfil(link)
    })
    try {
      const dela = await dajDela(ime)
      if (ovaj !== zahtev) return
      osveziNaslov()
      nova.postaviDela(dela)
      nova.skrol = stanje?.skrol ?? 0
      const markeri = dela.flatMap(({marker}) => marker ? [marker] : [])
      postaviDelaAutora(markeri)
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
    document.body.classList.remove('prikaz-autora')
    document.title = naslov
    osveziVelicinu()
    primeniPogled(pogled)
    postaviDelaAutora(null)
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

  mapa.on('otvoriAutora', ({ime}) => {
    zapamtiPrikaz()
    pogledMape = dajPogled()
    history.pushState({izMape: true}, '', adresaAutora(ime))
    udji(ime)
  })

  mapa.on('zatvoriAutora', () => {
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
    const ime = autorIzAdrese()
    if (ime === prikazan) return
    if (!ime) return vratiMapu(state)
    if (!prikazan) pogledMape = dajPogled()
    udji(ime, state)
  })

  if (autorIzAdrese()) udji(autorIzAdrese(), history.state)
}
