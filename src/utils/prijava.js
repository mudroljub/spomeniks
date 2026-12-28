// @ts-check
import {t} from './jezik.js'

export const mejl = () => String.fromCharCode(
  109, 117, 100, 114, 111, 108, 106, 117, 98, 64, 103, 109, 97, 105, 108, 46, 99, 111, 109,
)

const adresaSpomenika = id => `https://mudroljub.github.io/spomeniks/#${id}`

const novSpomenik = () =>
  `${t('prijavaNaziv')}: \r\n${t('prijavaLokacija')}: \r\n\r\n${t('prijavaOpciono')}\r\n`

/**
 * Uvek sva polja, i ona koja imamo, da čitalac može da ispravi pogrešan podatak;
 * alati/prijave.py po linku nalazi zapis, a popunjena polja prepisuje u njega.
 * @param {import('../../data/tipovi').Spomenik} spomenik
 */
const dopuna = ({id, slika}) => {
  const uputstvo = `${t('prijavaDopunaUputstvo')} ${t(slika ? 'prijavaBoljaSlika' : 'prijavaNemaSlike')}`
  const polja = ['prijavaNatpis', 'prijavaGodina', 'prijavaAutor', 'prijavaOstalo'].map(oznaka => `${t(oznaka)}: \r\n`)
  return `${adresaSpomenika(id)}\r\n\r\n${uputstvo}\r\n\r\n${polja.join('')}`
}

/** @param {import('../../data/tipovi').Spomenik} [spomenik] */
export const prijavaUrl = spomenik => {
  const naslov = spomenik ? `${t('prijavaDopuna')}: ${spomenik.naziv || spomenik.mesto}` : t('prijavaNaslov')
  const poruka = spomenik ? dopuna(spomenik) : novSpomenik()
  return `mailto:${mejl()}?subject=${encodeURIComponent(naslov)}&body=${encodeURIComponent(poruka)}`
}
