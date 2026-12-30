// uparivanje Google mesta sa nasim spomenicima, bez interneta; koristi ga google_mesta.mjs
import '../testovi/okruzenje.mjs' // helpers.js ocekuje pregledac
import {normalizuj} from '../src/utils/helpers.js'

// reci koje se ponavljaju u mnogim nazivima i ne razlikuju spomenike
const OPSTE = /^(spom|monum|memor|obel|obil|ploc|plos|bist|bust|popr|statu|park|cesm|grob|kost|pali|padl|pogin|borc|bora|zrtv|fasis|teror|ratn|rat[aou]?$|drug|svet|svjet|narod|heroj|hero|oslob|parti|revol|nob|nor$|kompl|komem|istor|histor|voj[ns]|unkno|fight|falle|people|victi|from|with|the$|and$|world|kod$|iz$|za$|na$|u$|i$)/
const NOB = /\bnob|\bnor\b|narodn\w* heroj|people.?s hero|partizan|partisan|palim? borc|fallen fighter|fasi[sz]|fasc|194[1-5]|drug\w* sv[ij]?j?et|world war (ii|2)|ii sv|\bskoj|avnoj|proletersk|streljan|brigad|bataljon|partizansk\w* odred|crvenoarm|crven\w* armij|narodnooslob|kosturnic|partij|holokaust|logor/
// spomenici drugih ratova, osim kad naziv pominje i Drugi svetski rat
const DRUGI_RAT = /\b(19)?9[1-5] ?- ?(19)?9[1-6]\b|\b199[1-5]\b|sarajevo rose|sehid|otadzbinsk|odbramben|domovinsk|prv\w* sv[ij]?j?et|19(12|14) ?\.?- ?(19)?18/
// na istom mestu cesto stoje spomenici razlicitih ratova, pa „palim borcima“ samo za sebe ne govori o kom je ratu rec
const DRUGI_SVETSKI = /194[1-5]|drug\w* sv[ij]?j?et|world war (ii|2)|ii sv|\bnob|\bnor\b|\bnov\b|partizan|partisan|fasi[sz]|fasc|narodnooslob|osvobodil|crvenoarm|\bskoj/
const NIJE_SPOMENIK = /стајалишт|чвориште|станица|Градитељ|Театар|Хотел|Ресторан|Продавница|Апартман/i

export const metara = (a, b) =>
  Math.hypot((a.lng - b.lng) * Math.cos(a.lat * Math.PI / 180), a.lat - b.lat) * 111320

const reci = tekst => normalizuj(tekst || '').match(/[a-z0-9]+/g) ?? []
const koren = rec => rec.slice(0, Math.max(4, rec.length - 2)) // „Kovačevića“ i „Kovačević“ imaju isti koren
const isti = (a, b) => a.startsWith(b) || b.startsWith(a)
const posebne = (tekst, izuzmi = []) => [...new Set(reci(tekst)
  .filter(r => r.length > 2 && !/^\d+$/.test(r) && !OPSTE.test(r)).map(koren))]
  .filter(k => !izuzmi.some(m => isti(k, m)))

// svaka rec trazi svoj par: „Filip Filipović“ nije „Filip Kljajić“
const sveNadjene = (kraci, duzi) => {
  const ostalo = [...duzi]
  return kraci.length > 0 && kraci.every(k => {
    const i = ostalo.findIndex(d => isti(k, d))
    if (i >= 0) ostalo.splice(i, 1)
    return i >= 0
  })
}

// 3: sve posebne reci kraceg naziva su i u drugom; 2: oba naziva su opsta; 1: slaze se samo deo reci; 0: ne slazu se
const slaganje = (mesto, s) => {
  const izuzmi = reci(s.mesto).filter(r => r.length > 3).map(koren) // naselje u nazivu ne razlikuje spomenike
  const google = posebne(mesto.naziv, izuzmi)
  const nase = [s.naziv, s.nazivEn].filter(Boolean).map(n => posebne(n, izuzmi))
  if (nase.some(n => n.length < google.length ? sveNadjene(n, google) : sveNadjene(google, n))) return 3
  if (!google.length && nase.some(n => !n.length)) return 2
  return nase.some(n => n.some(k => google.some(g => isti(k, g)))) ? 1 : 0
}

/** Za svako mesto { cid, naziv, opis, tacka } vraca { cid, stanje, id?, m? }:
 * ima (link je vec kod nas), siguran (isto ime, ili opsti naziv sa pomenom NOB ili Drugog svetskog rata tik uz nas), nejasno (odlucuje fotografija), drugo (siguran par, ali spomenik vec ima svoje mesto), nov, nebitno. */
export const upari = (mesta, spomenici) => {
  const poCid = new Map(spomenici.filter(s => s.googleCid).map(s => [s.googleCid, s]))
  const parovi = mesta.map(mesto => {
    const {cid} = mesto
    const nas = poCid.get(cid)
    if (nas) return {cid, stanje: 'ima', id: nas.id, m: Math.round(metara(mesto.tacka, nas.koordinate))}
    const tekst = normalizuj(mesto.naziv)
    if (mesto.odbijeno || NIJE_SPOMENIK.test(mesto.opis) || (DRUGI_RAT.test(tekst) && !DRUGI_SVETSKI.test(tekst))) return {cid, stanje: 'nebitno'}
    const blizu = spomenici
      .map(s => ({s, m: metara(mesto.tacka, s.koordinate)}))
      .filter(({s, m}) => m <= (s.priblizno ? 3000 : 300))
      .map(x => ({...x, slaze: slaganje(mesto, x.s)}))
      .sort((a, b) => b.slaze - a.slaze || a.m - b.m)
    const [prvi, drugi] = blizu
    const licni = posebne(mesto.naziv).length > 0
    if (prvi?.slaze) {
      const {s} = prvi
      const jedini = !drugi || drugi.slaze < prvi.slaze || (drugi.m > 50 && prvi.m <= 15)
      const id = s.id, m = Math.round(prvi.m)
      const potvrdjen = prvi.slaze === 3 || (prvi.slaze === 2 && DRUGI_SVETSKI.test(tekst) && prvi.m <= 25)
      if (jedini && !s.priblizno && potvrdjen)
        return {cid, stanje: s.googleCid ? 'drugo' : 'siguran', id, m}
      if (prvi.slaze === 3 || prvi.m <= (s.priblizno ? 1000 : 50))
        return s.googleCid && !s.priblizno ? {cid, stanje: 'drugo', id, m} : {cid, stanje: 'nejasno', id, m}
    }
    const najblizi = blizu.filter(x => !x.s.priblizno && !x.s.googleCid).sort((a, b) => a.m - b.m)[0]
    // opsti naziv odmah uz nas spomenik: o paru odlucuje fotografija; tudje ime uz nas spomenik je drugi spomenik
    if (najblizi?.m <= 50 && (!licni || NOB.test(tekst)))
      return {cid, stanje: 'nejasno', id: najblizi.s.id, m: Math.round(najblizi.m)}
    return {cid, stanje: NOB.test(tekst) ? 'nov' : 'nebitno'}
  })
  // dva mesta istog spomenika: prednost ima ono koje je neko ocenio, pa blize
  const ocenjeno = new Map(mesta.map(m => [m.cid, Boolean(m.ocena)]))
  const najbolji = new Map()
  for (const par of parovi.filter(p => p.stanje === 'siguran')) {
    const stari = najbolji.get(par.id)
    if (!stari || ocenjeno.get(par.cid) - ocenjeno.get(stari.cid) > 0 ||
      (ocenjeno.get(par.cid) === ocenjeno.get(stari.cid) && par.m < stari.m)) najbolji.set(par.id, par)
  }
  return parovi.map(p => p.stanje === 'siguran' && najbolji.get(p.id) !== p ? {...p, stanje: 'drugo'} : p)
}

/** Da li Google mesto treba otvoriti: samo jednom, i samo kad njegova fotografija ili adresa resava nesto. */
export const trebaOtvoriti = (par, mesto, spomenik) =>
  !mesto.otvoreno && mesto.imaSliku !== false &&
  (['nejasno', 'nov'].includes(par.stanje) ||
    (['ima', 'siguran'].includes(par.stanje) && (!spomenik.slika || Boolean(spomenik.priblizno))))

const fali = s => !s.googleCid || !s.slika || Boolean(s.priblizno)

/** Sledeca oblast je ona sa najvecim zbirom vaznosti spomenika kojima nesto fali, van vec procitanih oblasti. */
export const sledecaOblast = (spomenici, procitane, krug = 20000, uslov = fali) => {
  const ostali = spomenici.filter(s => uslov(s) && !procitane.some(o => metara(o, s.koordinate) <= krug))
  let najbolja = null
  for (const {koordinate: c} of ostali) {
    const zbir = ostali.reduce((z, s) => metara(c, s.koordinate) <= krug ? z + s.ocena + 1 : z, 0)
    if (!najbolja || zbir > najbolja.zbir) najbolja = {lat: c.lat, lng: c.lng, zbir}
  }
  return najbolja
}
