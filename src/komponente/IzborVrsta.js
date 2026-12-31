// @ts-check
import {t} from '../utils/jezik.js'
import {vrsteFiltera, vrstePoVaznosti} from '../utils/vaznost.js'
import {znakVrste} from '../utils/ikonice.js'
import VisestrukiIzbor from './VisestrukiIzbor.js'

/** Izbor vrsta spomenika, isti u filterima i turama. */
export default class IzborVrsta extends VisestrukiIzbor {
  constructor(zaMapu = false) {
    super({
      naziv: t(zaMapu ? 'grupaVrste' : 'vrste'),
      prazno: t('nijednaVrsta'),
      sazetakSvih: zaMapu ? t('sveVrste') : undefined,
      grupe: [{naziv: zaMapu ? t('sveVrste') : undefined, opcije: (zaMapu ? vrsteFiltera : vrstePoVaznosti).map(vrsta => ({
        kljuc: vrsta, naziv: t(vrsta), znak: znakVrste(vrsta, 0.6),
      }))}],
    })
  }
}

customElements.define('izbor-vrsta', IzborVrsta)
