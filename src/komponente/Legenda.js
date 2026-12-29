// @ts-check
import {mapa, autoriMape} from '../klase/mapa.js'
import {stilPanela, upravljajPanelom} from '../utils/ui.js'
import {t} from '../utils/jezik.js'
import {izgledMarkera, znak, znakVrste, visinaObeliska} from '../utils/ikonice.js'
import {vrstePoVaznosti} from '../utils/vaznost.js'

const style = document.createElement('style')
style.textContent = `
  ${stilPanela}
  :host {
    font: 16px system-ui, sans-serif;
  }

  [hidden] {
    display: none !important;
  }

  #dugme {
    background: white;
    border: none;
    border-radius: 22px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
    cursor: pointer;
    font: inherit;
    min-height: 44px;
    padding: 0 16px;
  }

  #panel {
    background: white;
    max-height: 65%;
    overflow-y: auto;
    padding-bottom: var(--dno);
    z-index: 1000;
  }

  @media (min-width: 600px) {
    #panel {
      border-radius: 12px;
      bottom: calc(var(--visina-slajdera) + var(--dno) + 2px);
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      left: 10px;
      max-height: calc(100% - var(--visina-slajdera) - var(--dno) - 130px);
      right: auto;
      width: min(640px, calc(100% - 20px));
    }
  }

  header {
    align-items: center;
    background: white;
    border-bottom: 1px solid #ddd;
    display: flex;
    font-weight: bold;
    justify-content: space-between;
    padding-left: 16px;
    position: sticky;
    top: 0;
  }

  header button {
    background: none;
    border: none;
    cursor: pointer;
    font-size: 24px;
    height: 44px;
    width: 44px;
  }

  .sadrzaj {
    padding: 0 16px 16px;
  }

  h3 {
    color: #666;
    font-size: 13px;
    font-weight: normal;
    letter-spacing: 0.04em;
    margin: 14px 0 8px;
    text-transform: uppercase;
  }

  .stavke,
  .male-grupe {
    display: grid;
    gap: 8px 12px;
    grid-template-columns: repeat(auto-fill, minmax(165px, 1fr));
  }

  .male-grupe .stavke {
    grid-template-columns: 1fr;
  }

  @media (min-width: 600px) {
    .male-grupe {
      grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    }

    .male-grupe .stanje {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .stavka {
    align-items: end;
    color: #444;
    display: flex;
    font-size: 15px;
    gap: 10px;
  }

  .vrste {
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  }

  .vrste .stavka {
    align-items: center;
    font-size: 14px;
    line-height: 1.35;
  }

  .vrste b {
    color: #222;
  }

  .ikona {
    display: flex;
    flex: none;
    justify-content: center;
    width: 28px;
  }

  @media (max-width: 599px) {
    .stavke,
    .male-grupe {
      gap: 6px 8px;
      grid-template-columns: repeat(2, 1fr);
    }

    .vrste {
      grid-template-columns: 1fr;
    }

    .stavka {
      font-size: 13px;
      gap: 6px;
    }

    h3 {
      margin-top: 10px;
    }
  }

  .autori-mape {
    border-top: 1px solid #ddd;
    color: #666;
    font-size: 11px;
    line-height: 1.4;
    margin: 16px 0 0;
    padding-top: 10px;
  }

  .autori-mape a {
    color: inherit;
  }

  button:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: 2px;
  }
`

const stavka = (znak, naziv) => `<div class="stavka"><span class="ikona">${znak}</span><span>${naziv}</span></div>`

const opisi = t('opisiVrsta')

const vrsta = type => stavka(znakVrste(type), `<b>${t(type)}</b><br>${opisi[type]}`)

const vrste = vrstePoVaznosti.map(vrsta).join('')

const grupa = ([naslov, stavke, klasa = '']) => `<div><h3>${naslov}</h3><div class="stavke ${klasa}">${stavke}</div></div>`

const obelisk = (stanje, oznake) => znak(izgledMarkera({vrsta: 'spomenik', stanje}), visinaObeliska, oznake)

const maleGrupe = [
  [t('grupaPosetaJednina'), stavka(obelisk(undefined, {oznaka: 'lista'}), t('lista')) + stavka(obelisk(undefined, {oznaka: 'posetio'}), t('posetio'))],
  [t('grupaStanje'), stavka(obelisk(undefined, {priblizno: true}), t('priblizno'))
    + stavka(obelisk('uklonjen'), t('nestao'))
    + stavka(obelisk('rusevine'), t('ruineJednina')), 'stanje'],
]

export default class Legenda extends HTMLElement {
  constructor() {
    super()
    this.dugme = document.createElement('button')
    this.dugme.id = 'dugme'
    this.dugme.textContent = t('legenda')
    this.dugme.addEventListener('click', () => this.prikazi(this.panel.hidden))

    this.panel = document.createElement('section')
    this.panel.id = 'panel'
    this.panel.hidden = true
    this.panel.innerHTML = `
      <header><span>${t('legenda')}</span><button title="${t('zatvori')}">×</button></header>
      <div class="sadrzaj">
        ${grupa([t('grupaVrste'), vrste, 'vrste'])}
        <div class="male-grupe">${maleGrupe.map(grupa).join('')}</div>
        <p class="autori-mape">${t('autoriMape')}: ${autoriMape.join('<br>')}</p>
      </div>
    `
    this.panel.querySelector('header button').addEventListener('click', () => this.prikazi(false))

    this.attachShadow({mode: 'open'})
    this.shadowRoot.append(style, this.dugme, this.panel)
    upravljajPanelom(this.panel, () => this.prikazi(false), t('legenda'), () => this.dugme)

    mapa.on('click', () => this.prikazi(false))
    mapa.on('izbor', ({marker}) => marker && this.prikazi(false))
  }

  prikazi(otvoren) {
    this.panel.hidden = !otvoren
    this.dugme.hidden = otvoren
  }
}

customElements.define('dugme-legenda', Legenda)
