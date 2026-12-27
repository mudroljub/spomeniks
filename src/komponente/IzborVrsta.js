// @ts-check
import {t} from '../utils/jezik.js'
import {nivoiVaznosti} from '../utils/vaznost.js'
import {znakVrste} from '../utils/ikonice.js'
import VisestrukiIzbor from './VisestrukiIzbor.js'

/** Izbor vrsta spomenika, isti u filterima i turama. */
export default class IzborVrsta extends VisestrukiIzbor {
  constructor() {
    super({
      naziv: t('vrste'),
      prazno: t('nijednaVrsta'),
      grupe: [{opcije: nivoiVaznosti.map(vrsta => ({kljuc: vrsta, naziv: t(vrsta), znak: znakVrste(vrsta, 0.6)}))}],
    })
  }
}

customElements.define('izbor-vrsta', IzborVrsta)
