// svi spomenici na mapi kao celi zapisi, za alate u Node-u (u Pythonu isto radi ucitaj_bazu iz zapis.py)
import {existsSync, readFileSync} from 'node:fs'
import {izPolja} from '../src/utils/podaci.js'

export const FAJLOVI_BAZE = ['data/spomenici-istaknuti.json', 'data/spomenici-ostali.json']

// slika na standardnoj putanji se u fajlu ne upisuje, nego je oznacava slikaOdnos; detalji, natpisi, engleski nazivi i opisi su u
// zasebnim fajlovima (alati/zapis.py)
export const ucitajBazu = (koren = new URL('../', import.meta.url)) => {
  const procitaj = (fajl, prazno) => existsSync(new URL(fajl, koren)) ? JSON.parse(readFileSync(new URL(fajl, koren), 'utf8')) : prazno
  const detalji = procitaj('data/detalji.json', {}), prevodi = procitaj('data/prevodi-en.json', {})
  const natpisi = procitaj('data/natpisi.json', {}), opisiEn = procitaj('data/opisi-en.json', {})
  return FAJLOVI_BAZE.flatMap(fajl => izPolja(procitaj(fajl, {id: []}))).map(s => ({
    ...s,
    ...s.slika === true || (!s.slika && s.slikaOdnos) ? {slika: `slike/spomenici/${s.id}.webp`} : {},
    ...detalji[s.id],
    ...detalji[s.id]?.natpis === true ? {natpis: natpisi[s.id]} : {},
    ...detalji[s.id]?.opis && opisiEn[s.id] ? {opis: {...detalji[s.id].opis, en: opisiEn[s.id]}} : {},
    ...prevodi[s.id] ? {nazivEn: prevodi[s.id]} : {},
  }))
}
