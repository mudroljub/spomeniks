// @ts-check
import Raspored from './raspored.js'

/** @typedef {import('../klase/Marker').default} Marker */
/** @typedef {{levo: number, desno: number, gore: number, dole: number}} Okvir */
/**
 * Stanje mape za koje se bira šta se vidi.
 * @typedef {object} Prikaz
 * @property {number} zum
 * @property {boolean} telefon
 * @property {(marker: Marker) => boolean} uKadru
 * @property {(marker: Marker) => boolean} uOkolini kadar i pojas oko njega
 * @property {Marker | null} izabran
 * @property {Set<string>} stanice
 * @property {(id: string) => boolean} oznacen
 * @property {Marker | null} [vanIzbora] vidi se iako ga pretraga i filteri isključuju
 */
/** @typedef {{marker: Marker, pomak?: [number, number], broj: number}} Vidljiv `broj` je koliko spomenika ikonica predstavlja */

const razmakOdCeline = 40 // oko širine ikonice; bliži spomenik bi na ekranu stajao preko svoje celine
export const zumSvih = 15 // odavde svi spomenici dolaze na red ako za njih ima mesta
const najviseUvecanih = 30 // u manjem rezultatu pretrage koriste se veće ikonice
const zumPocetneMape = 7 // dotle na telefonu ima mesta samo za čuvene, pa se slažu gušće
const razmakNaTelefonu = 6
const zumManjeVaznih = 10 // na telefonu ocena 3 i manje
const najmanjeMesto = 48 // sitne ikonice, npr. grobalja, inače bi se nagomilale na ekranu
const razmakUzCelinu = 4

/** Od ovog zuma spomenik može da ima svoju ikonicu, a dotle ga predstavlja celina.
 * @param {Marker} marker
 * @param {Marker} celina */
const zumOdvajanja = (marker, celina) => {
  const mesto = marker.tacka(zumSvih)
  const mestoCeline = celina.tacka(zumSvih)
  const razmak = Math.hypot(mesto.x - mestoCeline.x, mesto.y - mestoCeline.y)
  return Math.min(zumSvih, Math.ceil(zumSvih - Math.log2(razmak / razmakOdCeline))) // svaki zum udvostručuje razmak
}

/** Celine koje su i same u izboru; kad filter isključi celinu, njeni spomenici se vide kao i ostali.
 * @param {Marker[]} markeri */
const poCelinama = markeri => {
  const poId = new Map(markeri.map(marker => [marker.spomen.id, marker]))
  /** @type {Map<Marker, Marker[]>} */
  const clanovi = new Map()
  /** @type {Map<Marker, Marker>} */
  const celine = new Map()
  /** @type {Map<Marker, number>} */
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

// među jednako važnima odlučuje id, da redosled bude stalan
const poVaznosti = (a, b) => b.prioritet - a.prioritet || (a.spomen.id < b.spomen.id ? -1 : 1)

const jeStanica = (marker, {stanice}) => stanice.has(marker.spomen.id)
const stalnoVidljiv = (marker, prikaz) => jeStanica(marker, prikaz) || prikaz.oznacen(marker.spomen.id)

/** @param {Okvir} okvir @param {number} x @param {number} [y] @returns {Okvir} */
const prosiri = ({levo, desno, gore, dole}, x, y = x) => ({levo: levo - x, desno: desno + x, gore: gore - y, dole: dole + y})

/** @param {Okvir} okvir @returns {Okvir} */
const doNajmanjegMesta = okvir => prosiri(okvir,
  Math.max(0, najmanjeMesto - (okvir.desno - okvir.levo)) / 2,
  Math.max(0, najmanjeMesto - (okvir.dole - okvir.gore)) / 2)

/** @param {Okvir} okvir @param {[number, number]} [pomak] @returns {Okvir} */
const pomeren = ({levo, desno, gore, dole}, [dx, dy] = [0, 0]) => ({levo: levo + dx, desno: desno + dx, gore: gore + dy, dole: dole + dy})

/** Skriveni deo se prikazuje uz jednu od četiri ivice celine.
 * @param {Okvir} okvir
 * @param {Okvir} uz
 * @param {Okvir[]} zatecene
 * @returns {[number, number]} */
const pomakUzCelinu = (okvir, uz, zatecene) => {
  const x = (uz.levo + uz.desno - okvir.levo - okvir.desno) / 2
  const y = (uz.gore + uz.dole - okvir.gore - okvir.dole) / 2
  /** @type {[number, number][]} */
  const pomaci = [
    [uz.desno - okvir.levo + razmakUzCelinu, y],
    [uz.levo - okvir.desno - razmakUzCelinu, y],
    [x, uz.dole - okvir.gore + razmakUzCelinu],
    [x, uz.gore - okvir.dole - razmakUzCelinu],
  ]
  const zauzeto = new Raspored()
  zatecene.forEach(zateceni => zauzeto.dodaj(zateceni))
  return pomaci.find(pomak => zauzeto.slobodno(pomeren(okvir, pomak))) ?? pomaci[0]
}

/** Odlučuje koji spomenici iz izbora pretrage i filtera dobijaju ikonicu; ne crta i ne zavisi od Leaflet-a.
 * Pravila su u docs/BODOVANJE.md. */
export default class Vidljivost {
  /**
   * @param {Marker[]} markeri
   * @param {boolean} [trazi] rezultati se vide i sa daljine sa koje se inače još ne prikazuju
   * @param {Marker[] | null} [meriloGustine] početni prikaz, odnosno Yu prikaz pri izboru perioda, daje cilj za dopunu filtriranog prikaza
   */
  constructor(markeri, trazi = false, meriloGustine = null) {
    this.markeri = markeri
    this.trazi = trazi
    this.meriloGustine = meriloGustine
    const {clanovi, celine, zumovi} = poCelinama(markeri)
    this.clanovi = clanovi
    this.celine = celine
    this.zumoviOdvajanja = zumovi
    // U merilu su i celine koje filter isključuje; bez njih bi se i njihovi delovi brojali u cilj.
    this.zumoviOdvajanjaMerila = poCelinama(meriloGustine ?? []).zumovi
  }

  /** @param {Marker} marker @param {Prikaz} prikaz */
  podCelinom(marker, prikaz) {
    return !this.trazi && prikaz.zum < (this.zumoviOdvajanja.get(marker) ?? 0)
      && marker !== prikaz.izabran && !stalnoVidljiv(marker, prikaz)
  }

  /** Bez obzira na to koji je spomenik izabran.
   * @param {Marker} marker @param {Prikaz} prikaz */
  dolaziNaRed(marker, prikaz, odvajanja = this.zumoviOdvajanja) {
    return stalnoVidljiv(marker, prikaz) || this.trazi
      || (prikaz.zum >= marker.najmanjiZum && prikaz.zum >= (odvajanja.get(marker) ?? 0))
  }

  /** Na malom ekranu ni ivice ikonica ne smeju da se dodiruju, da mapa ostane pregledna, a svaka ikonica laka za dodir.
   * U pretrazi dolaze na red i nevažni, pa se ni izdaleka ne slažu gusto.
   * @param {Marker} marker @param {Prikaz} prikaz @param {boolean} uvecano */
  mesto(marker, {zum, telefon}, uvecano) {
    const okvir = marker.okvirNaEkranu(zum, uvecano)
    const slazuSeGusto = zum <= zumPocetneMape && !this.trazi
    if (!telefon || slazuSeGusto) return okvir
    const mesto = prosiri(okvir, razmakNaTelefonu)
    return marker.najmanjiZum >= zumManjeVaznih ? doNajmanjegMesta(mesto) : mesto
  }

  /** Slaže ikonice po važnosti; ona za koju nema mesta otpada, osim obavezne.
   * @param {Marker[]} kandidati @param {Prikaz} prikaz @param {boolean} uvecano @param {(marker: Marker) => boolean} obavezan */
  slozi(kandidati, prikaz, uvecano, obavezan) {
    const zauzeto = new Raspored()
    const prvenstvo = marker => obavezan(marker) ? 2 : Number(stalnoVidljiv(marker, prikaz))
    return [...kandidati].sort((a, b) => prvenstvo(b) - prvenstvo(a) || poVaznosti(a, b)).filter(marker => {
      const okvir = this.mesto(marker, prikaz, uvecano)
      if (!obavezan(marker) && !zauzeto.slobodno(okvir)) return false
      zauzeto.dodaj(okvir)
      return true
    })
  }

  /** Spomenici koji popunjavaju filtrirani prikaz dok ih u kadru ne bude koliko i u merilu.
   * @param {Marker[]} vidljivi @param {Prikaz} prikaz @param {boolean} uvecano @param {(marker: Marker) => [number, number] | undefined} pomakMarkera */
  dopuna(vidljivi, prikaz, uvecano, pomakMarkera) {
    const {uKadru, uOkolini} = prikaz
    const kandidati = this.meriloGustine.filter(marker => uOkolini(marker) && this.dolaziNaRed(marker, prikaz, this.zumoviOdvajanjaMerila))
    const referentni = this.slozi(kandidati, prikaz, uvecano, marker => jeStanica(marker, prikaz))
    const cilj = Math.max(1, referentni.filter(uKadru).length)
    const nedostaje = cilj - vidljivi.filter(uKadru).length
    const dodati = []
    if (nedostaje <= 0) return dodati

    const prikazani = new Set(vidljivi)
    const zauzeto = new Raspored()
    vidljivi.forEach(marker => zauzeto.dodaj(pomeren(this.mesto(marker, prikaz, uvecano), pomakMarkera(marker))))
    const slobodni = this.markeri.filter(marker => !prikazani.has(marker) && uKadru(marker) && !this.podCelinom(marker, prikaz)).sort(poVaznosti)
    for (const marker of slobodni) {
      const okvir = this.mesto(marker, prikaz, uvecano)
      if (!zauzeto.slobodno(okvir)) continue
      zauzeto.dodaj(okvir)
      dodati.push(marker)
      if (dodati.length >= nedostaje) break
    }
    return dodati
  }

  /** @param {Prikaz} prikaz @returns {{vidljivi: Vidljiv[], uvecano: boolean}} */
  izaberi(prikaz) {
    const {zum, izabran, uOkolini, vanIzbora} = prikaz
    const roditelj = this.celine.get(izabran)
    const celina = roditelj && uOkolini(roditelj) && uOkolini(izabran) && !jeStanica(izabran, prikaz) ? roditelj : null
    const deo = celina ? izabran : null
    const obavezan = marker => marker === celina || (marker === izabran && marker !== deo) || jeStanica(marker, prikaz)
    const kandidati = this.markeri.filter(marker => uOkolini(marker) && (obavezan(marker) || this.dolaziNaRed(marker, prikaz)))
    if (vanIzbora) kandidati.push(vanIzbora)

    const uvecano = this.trazi && kandidati.length <= najviseUvecanih
    const znak = marker => marker.okvirZnaka(zum, uvecano)
    let vidljivi = this.slozi(kandidati, prikaz, uvecano, obavezan)
    /** @type {[number, number] | undefined} */
    let pomakDela
    if (deo && !vidljivi.includes(deo)) {
      pomakDela = pomakUzCelinu(znak(deo), znak(celina), vidljivi.map(znak))
      const zauzeto = new Raspored()
      zauzeto.dodaj(pomeren(znak(deo), pomakDela))
      vidljivi = vidljivi.filter(marker => obavezan(marker) || zauzeto.slobodno(znak(marker)))
      vidljivi.push(deo)
    }
    const pomakMarkera = marker => marker === deo ? pomakDela : undefined
    if (this.meriloGustine !== null && zum < zumSvih) vidljivi.push(...this.dopuna(vidljivi, prikaz, uvecano, pomakMarkera))

    const saIkonicom = new Set(vidljivi)
    // I odvojen spomenik može ostati bez ikonice zbog ocene ili gužve.
    const bezIkonice = marker => !saIkonicom.has(marker) && (this.podCelinom(marker, prikaz) || uOkolini(marker))
    const broj = marker => marker.spomen.vrsta === 'biste' ? marker.brojBisti
      : this.trazi ? 0 : (this.clanovi.get(marker) ?? []).filter(bezIkonice).length
    return {vidljivi: vidljivi.map(marker => ({marker, pomak: pomakMarkera(marker), broj: broj(marker)})), uvecano}
  }
}
