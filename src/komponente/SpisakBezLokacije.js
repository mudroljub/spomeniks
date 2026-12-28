// @ts-check
import {mapa} from '../klase/mapa.js'
import {stilBocnogPanela, upravljajPanelom} from '../utils/ui.js'
import {escapeHtml, nazivSpomenika} from '../utils/helpers.js'
import {t} from '../utils/jezik.js'
import {vaznostSpomenika} from '../utils/vaznost.js'
import {znakVrste} from '../utils/ikonice.js'

const style = document.createElement('style')
style.textContent = `
  ${stilBocnogPanela}

  ul {
    list-style: none;
    margin: 0;
    overflow-y: auto;
    padding: 0 16px 8px;
  }

  /* Spisak ima i hiljade redova, pa se crtaju samo oni na ekranu. */
  li {
    align-items: center;
    border-bottom: 1px solid #e5ddd0;
    contain-intrinsic-size: auto 56px;
    content-visibility: auto;
    display: flex;
    font-size: 15px;
    gap: 12px;
    line-height: 1.35;
    padding: 8px 0;
  }

  .znak {
    display: flex;
    flex: none;
    justify-content: center;
    width: 24px;
  }

  .mesto {
    color: #555;
    display: block;
    font-size: 14px;
  }

  p {
    color: #555;
    margin: 0;
    padding: 16px;
  }
`

/** @param {import('../../data/tipovi').SpomenikBezLokacije} spomenik */
const red = spomenik => `<li><span class="znak">${znakVrste(spomenik.vrsta, 0.6)}</span><span>${escapeHtml(nazivSpomenika(spomenik))}
  <span class="mesto">${[spomenik.mesto, spomenik.polozaj, spomenik.godina, spomenik.autor].filter(Boolean).map(escapeHtml).join(' · ')}</span></span></li>`

/** Spomenici kojima ne znamo ni približnu tačku, pa ne mogu na mapu. */
export default class SpisakBezLokacije extends HTMLElement {
  constructor() {
    super()
    this.panel = document.createElement('section')
    this.panel.id = 'panel'
    this.panel.hidden = true
    this.panel.innerHTML = `<header><span></span><button id="zatvori" title="${t('zatvori')}">×</button></header><ul></ul><p>${t('nemaBezLokacije')}</p>`
    this.panel.querySelector('#zatvori').addEventListener('click', () => this.zatvori())
    this.attachShadow({mode: 'open'}).append(style, this.panel)
    upravljajPanelom(this.panel, () => this.zatvori(), t('bezLokacije'), () => document.querySelector('polje-pretraga .dugme-filteri'))
    mapa.on('izbor', () => this.zatvori())
  }

  /** @param {import('../../data/tipovi').SpomenikBezLokacije[]} spomenici */
  otvori(spomenici) {
    mapa.fire('izbor', {marker: null})
    const poredjani = [...spomenici].sort((a, b) => vaznostSpomenika(a) - vaznostSpomenika(b) || a.mesto.localeCompare(b.mesto, 'sh'))
    this.panel.querySelector('header span').textContent = `${t('bezLokacije')} · ${spomenici.length}`
    this.panel.querySelector('ul').innerHTML = poredjani.map(red).join('')
    this.panel.querySelector('p').hidden = spomenici.length > 0
    this.panel.hidden = false
    this.panel.querySelector('ul').scrollTop = 0
  }

  zatvori() {
    this.panel.hidden = true
  }
}

customElements.define('spisak-bez-lokacije', SpisakBezLokacije)
