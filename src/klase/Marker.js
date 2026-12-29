// @ts-check
import {mapa, telefon, zumSvih} from './mapa.js'
import {dajOznaku} from '../utils/oznake.js'
import {izgledMarkera, senka, velicinaSlike, ikonicaSaOznakama, dodajObrisIkonici} from '../utils/ikonice.js'
import {nazivSpomenika, prikazMesta, escapeHtml} from '../utils/helpers.js'
import {cuven, najmanjiZum, prioritetPrikaza, slojSpomenika} from '../utils/vaznost.js'

const razmeraZuma = {4: 0.4, 5: 0.45, 6: 0.5, 7: 0.55, 8: 0.65, 9: 0.8, 14: 1.25, 15: 1.5}
const najveciZumRazmere = 15
const razmeraVrste = {'spomen-park': 1.25, 'spomen-groblje': 1.25, bista: 0.8, 'spomen-obelezje': 0.6, 'spomen-cesma': 0.7, 'spomen-ploca': 0.6}

const slojIzabranog = 17000 // iznad svih slojeva iz slojSpomenika, ispod brojeva stanica

const ikonice = {}
const dajIkonicu = ({slika, sirina, visina, uvlacenjeBroja}, razmera, izabran, [dx, dy] = [0, 0], {priblizno = false, oznaka = null, broj = 0} = {}) => {
  const kljuc = [slika, razmera, izabran, dx, dy, priblizno, oznaka, broj].join()
  if (ikonice[kljuc]) return ikonice[kljuc]

  const px = vrednost => Math.round(vrednost * razmera)
  const opcije = {
    iconSize: velicinaSlike({sirina, visina}, razmera),
    iconAnchor: [px(senka.levo + sirina / 2 - dx), px(visina - dy)],
    tooltipAnchor: [px(dx), px(dy - visina)],
    className: `oznaka-spomenika${izabran ? ' izabran' : ''}${priblizno ? ' priblizna-lokacija' : ''}`,
  }
  // oko slike u elementu stoji nevidljiva površina za dodir (style.css), jer je izdaleka ikonica uža od prsta
  const ikonica = L.divIcon({...opcije, html: ikonicaSaOznakama({slika, sirina, visina, uvlacenjeBroja}, razmera, {priblizno, oznaka, broj})})
  const napraviElement = ikonica.createIcon.bind(ikonica)
  ikonica.createIcon = prethodna => {
    const element = napraviElement(prethodna)
    dodajObrisIkonici(element.querySelector('img'), slika, opcije.iconSize)
    return element
  }
  ikonice[kljuc] = ikonica
  return ikonica
}

const imaMis = matchMedia('(hover: hover)').matches

const razmakKruga = 14
const rasporediUKrug = (grupa, pomaci, razmak = razmakKruga, uKrugu = 4) => grupa.length > 1 && grupa.forEach((s, i) => {
  const ugao = 2 * Math.PI * i / grupa.length - Math.PI / 2
  const poluprecnik = razmak * Math.max(1, grupa.length / uKrugu)
  pomaci.set(s, [Math.round(poluprecnik * Math.cos(ugao)), Math.round(poluprecnik * Math.sin(ugao))])
})

/** @param {import('../../data/tipovi').Spomenik[]} spomenici */
export const pomaciPribliznih = spomenici => {
  const grupe = new Map()
  spomenici.filter(s => s.priblizno).forEach(s => {
    const kljuc = `${s.koordinate.lat},${s.koordinate.lng}`
    grupe.set(kljuc, [...grupe.get(kljuc) || [], s])
  })
  const pomaci = new Map()
  grupe.forEach(grupa => rasporediUKrug(grupa, pomaci))
  return pomaci
}

const najviseUKrugu = 6
const zlatniUgao = Math.PI * (3 - Math.sqrt(5))
// velika grupa se slaže gusto oko svoje tačke, jer bi širok krug ličio na stvarni raspored na terenu
const rasporediGusto = (grupa, pomaci) => grupa.forEach((s, i) => {
  const poluprecnik = 15 * Math.sqrt(i)
  pomaci.set(s, [Math.round(poluprecnik * Math.cos(i * zlatniUgao)), Math.round(poluprecnik * Math.sin(i * zlatniUgao))])
})

const najbliziMetara = 30
const razmakBliskih = 24 // oko širine ikonice, da se tačni spomenici ne preklapaju
const metaraPoStepenu = 111320
/**
 * Tačni spomenici na istoj ili skoro istoj tački (npr. delovi jednog kompleksa) razmiču se u krug, da se ikonice ne preklope.
 * @param {import('../../data/tipovi').Spomenik[]} spomenici
 */
export const pomaciBliskih = spomenici => {
  const tacni = spomenici.filter(s => !s.priblizno)
  const korak = najbliziMetara / metaraPoStepenu
  const celija = (lat, lng) => `${Math.floor(lat / korak)},${Math.floor(lng / korak)}`
  const mreza = new Map()
  tacni.forEach((s, i) => {
    const kljuc = celija(s.koordinate.lat, s.koordinate.lng)
    mreza.set(kljuc, [...mreza.get(kljuc) || [], i])
  })
  const roditelj = tacni.map((_, i) => i)
  const koren = i => roditelj[i] === i ? i : (roditelj[i] = koren(roditelj[i]))
  tacni.forEach((s, i) => {
    const {lat, lng} = s.koordinate
    const [y, x] = celija(lat, lng).split(',').map(Number)
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      (mreza.get(`${y + dy},${x + dx}`) || []).forEach(j => {
        if (j <= i) return
        const drugi = tacni[j].koordinate
        const sever = (drugi.lat - lat) * metaraPoStepenu
        const istok = (drugi.lng - lng) * metaraPoStepenu * Math.cos(lat * Math.PI / 180)
        if (Math.hypot(sever, istok) <= najbliziMetara) roditelj[koren(j)] = koren(i)
      })
    }
  })
  const grupe = new Map()
  tacni.forEach((s, i) => grupe.set(koren(i), [...grupe.get(koren(i)) || [], s]))
  const pomaci = new Map()
  grupe.forEach(grupa => grupa.length > najviseUKrugu ? rasporediGusto(grupa, pomaci) : rasporediUKrug(grupa, pomaci, razmakBliskih, 3))
  return pomaci
}

const opis = spomen => {
  const naziv = nazivSpomenika(spomen)
  const mesto = `<b>${escapeHtml(prikazMesta(spomen))}</b>`
  return naziv ? `${mesto}<br>${escapeHtml(naziv)}` : mesto
}

/**
 * Celina na mapi važi koliko i njen najvažniji spomenik, jer ga izdaleka predstavlja.
 * @param {Marker[]} markeri
 */
export const preuzmiVaznost = markeri => {
  const poId = new Map(markeri.map(marker => [marker.spomen.id, marker]))
  markeri.forEach(marker => poId.get(marker.spomen.celina)?.preuzmiVaznost(marker))
}

export default class Marker {

  /**
   * @param {import('../../data/tipovi').Spomenik} spomen
   * @param {[number, number]} [pomak]
   */
  constructor(spomen, pomak) {
    this.spomen = spomen
    this.pomak = pomak
    this.zumovi = {telefon: najmanjiZum(spomen, 'telefon'), racunar: najmanjiZum(spomen, 'racunar')}
    this.prioritet = prioritetPrikaza(spomen)
    this.sloj = slojSpomenika(spomen)
    this.razmera = cuven(spomen) && spomen.vrsta === 'spomenik' ? 1.25 : razmeraVrste[spomen.vrsta] || 1
    this.izgled = izgledMarkera(spomen)
    this.pozicija = L.latLng(spomen.koordinate.lat, spomen.koordinate.lng)
  }

  /** Zavisi od širine ekrana, koja se menja i okretanjem telefona. */
  get najmanjiZum() {
    return this.zumovi[telefon.matches ? 'telefon' : 'racunar']
  }

  /** @param {Marker} clan */
  preuzmiVaznost(clan) {
    this.zumovi = {telefon: Math.min(this.zumovi.telefon, clan.zumovi.telefon), racunar: Math.min(this.zumovi.racunar, clan.zumovi.racunar)}
    this.sloj = Math.max(this.sloj, clan.sloj)
    // manje od najmanje razlike dva prioriteta, da celina bude ispred svog spomenika, a ne i ispred važnijih
    if (clan.prioritet >= this.prioritet) this.prioritet = clan.prioritet + 0.5
  }

  get element() {
    if (!this.oznakaNaMapi) {
      this.oznakaNaMapi = L
        .marker(this.pozicija, {
          icon: dajIkonicu(this.izgled, 1, false, this.pomak, {priblizno: this.spomen.priblizno}),
          zIndexOffset: this.sloj,
        })
        .on('click', () => this.otvoriProzor())
      if (imaMis) this.oznakaNaMapi.bindTooltip(() => opis(this.spomen), {direction: 'top', className: 'naziv-spomenika'})
    }
    return this.oznakaNaMapi
  }

  get slojevi() {
    return this.oznakaNaMapi ? [this.oznakaNaMapi] : []
  }

  // kad je rezultata pretrage malo, ikonice se ne smanjuju po zumu i vrsti, da se svaki vidi
  razmeraNa(zum, rasireno = false) {
    const razmera = (razmeraZuma[Math.min(zum, najveciZumRazmere)] || 1) * this.razmera
    return rasireno ? Math.max(razmera, 1) : razmera
  }

  // dok se ikonice proređuju, svaka stoji na svojoj tački
  pomakNa(zum, rasireno) {
    return this.pomak && (rasireno || zum >= zumSvih) ? this.pomak : [0, 0]
  }

  /** @param {number} [broj] spomenici celine koji nemaju svoju ikonicu */
  osvezi(zum, izabran, pomakSudara = [0, 0], rasireno = false, broj = 0) {
    const razmera = this.razmeraNa(zum, rasireno)
    const oznaka = dajOznaku(this.spomen.id)
    const [dx, dy] = this.pomakNa(zum, rasireno)
    const pomak = /** @type {[number, number]} */ ([dx + pomakSudara[0] / razmera, dy + pomakSudara[1] / razmera])
    const ikonica = dajIkonicu(this.izgled, razmera, izabran === this, pomak, {priblizno: this.spomen.priblizno, oznaka, broj})
    if (ikonica !== this.element.options.icon) this.element.setIcon(ikonica)
    const sloj = izabran === this ? slojIzabranog : this.sloj
    if (sloj !== this.element.options.zIndexOffset) this.element.setZIndexOffset(sloj)
  }

  /** Sam znak, bez senke i razmaka oko nje. */
  okvirZnaka(zum, rasireno = false) {
    const razmera = this.razmeraNa(zum, rasireno)
    const {x, y} = mapa.project(this.dajPoziciju(), zum)
    const [dx, dy] = this.pomakNa(zum, rasireno).map(p => p * razmera)
    const sirina = this.izgled.sirina * razmera
    return {
      levo: x + dx - sirina / 2,
      desno: x + dx + sirina / 2,
      gore: y + dy - this.izgled.visina * razmera,
      dole: y + dy,
    }
  }

  okvirNaEkranu(zum, rasireno = false) {
    const razmera = this.razmeraNa(zum, rasireno)
    const {levo, desno, gore, dole} = this.okvirZnaka(zum, rasireno)
    return {
      levo: levo - senka.levo * razmera - 4,
      desno: desno + senka.desno * razmera + 4,
      gore: gore - 4,
      dole: dole + Math.max(senka.dole * razmera, this.spomen.priblizno ? 14 : 0) + 4,
    }
  }

  dajPoziciju() {
    return this.pozicija
  }

  /** @param {string} [izvor] */
  otvoriProzor(izvor) {
    mapa.fire('izbor', {marker: this, izvor})
  }
}
