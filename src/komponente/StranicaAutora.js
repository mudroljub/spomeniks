// @ts-check
import {mapa} from '../klase/mapa.js'
import {adresaMape, bezbedanLink, escapeHtml, malaSlika, nazivSpomenika, naziviStanja, obicanKlik, prikazMesta} from '../utils/helpers.js'
import {jezik, nazivDrzave, t} from '../utils/jezik.js'

const style = `
  :host {
    background: #fffdf8;
    box-shadow: 0 0 12px #0003;
    color: #292420;
    display: flex;
    flex-direction: column;
    font: 15px system-ui, sans-serif;
    overflow: hidden;
  }

  header {
    border-bottom: 1px solid #e5ddd0;
    padding: 0 16px 8px;
  }

  a {
    color: var(--boja);
  }

  .povratak, #vise-o-autoru {
    align-items: center;
    display: inline-flex;
    min-height: 44px;
  }

  [hidden] {
    display: none !important;
  }

  h1:focus {
    outline: none;
  }

  h1 {
    font-size: clamp(22px, 4.5vw, 30px);
    line-height: 1.15;
    margin: 0;
    overflow-wrap: anywhere;
  }

  .podaci {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 0 12px;
    justify-content: space-between;
    min-height: 36px;
  }

  output, .mesto {
    color: #595959;
    font-size: 13px;
  }

  #dela {
    flex: 1;
    list-style: none;
    margin: 0;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    padding: 0 16px var(--dno);
  }

  li + li {
    border-top: 1px solid #e5ddd0;
  }

  .delo {
    align-items: center;
    background: none;
    border: 0;
    box-sizing: border-box;
    color: inherit;
    display: grid;
    font: inherit;
    gap: 12px;
    grid-template-columns: 52px minmax(0, 1fr);
    min-height: 52px;
    padding: 8px 0;
    text-align: left;
    text-decoration: none;
    width: 100%;
  }

  a.delo:hover strong {
    text-decoration: underline;
  }

  a.delo:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: -2px;
  }

  .opis {
    grid-column: 2;
    grid-row: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  strong, .mesto {
    display: block;
  }

  img {
    border-radius: 4px;
    grid-column: 1;
    grid-row: 1;
    height: 44px;
    object-fit: cover;
    width: 100%;
  }
`

/** @typedef {{spomenik: import('../../data/tipovi').Spomenik | import('../../data/tipovi').SpomenikBezLokacije, marker?: import('../klase/Marker').default}} Delo */

/** @param {Delo} delo */
const prikaziDelo = ({spomenik, marker}) => {
  const mesto = prikazMesta(spomenik)
  const naziv = nazivSpomenika(spomenik) || mesto
  const lokacija = [naziv === mesto ? '' : mesto, nazivDrzave(spomenik.drzava)].filter(Boolean).join(', ')
  const podaci = [lokacija, marker ? spomenik.priblizno && t('priblizno') : t('bezPolozaja'), naziviStanja[spomenik.stanje]].filter(Boolean).join(' · ')
  const slika = spomenik.slika?.startsWith('slike/spomenici/') ? malaSlika(spomenik.slika) : ''
  const opis = `${slika ? `<img src="${escapeHtml(slika)}" alt="" loading="lazy" decoding="async">` : ''}
    <span class="opis"><strong>${escapeHtml(naziv)}</strong><span class="mesto">${escapeHtml(podaci)}</span></span>`
  return `<li data-id="${escapeHtml(spomenik.id)}">${marker
    ? `<a class="delo" href="${escapeHtml(adresaMape(spomenik.id))}">${opis}</a>`
    : `<div class="delo">${opis}</div>`}</li>`
}

export default class StranicaAutora extends HTMLElement {
  constructor(ime) {
    super()
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>${style}</style>
      <header>
        <a class="povratak" href="${escapeHtml(adresaMape())}"><span aria-hidden="true">←&nbsp;</span>${t('mapaSpomenika')}</a>
        <h1 tabindex="-1">${escapeHtml(ime)}</h1>
        <div class="podaci">
          <output>${t('ucitavanjeDelaAutora')}</output>
          <a id="vise-o-autoru" target="_blank" rel="noopener" hidden>${t('viseOAutoru')}</a>
        </div>
      </header>
      <ul id="dela"></ul>
    `
    this.spisak = this.shadowRoot.querySelector('#dela')
    this.broj = this.shadowRoot.querySelector('output')
    /** @type {Delo[]} */
    this.dela = []
    this.shadowRoot.querySelector('.povratak').addEventListener('click', (/** @type {MouseEvent} */ e) => {
      if (!obicanKlik(e)) return
      e.preventDefault()
      mapa.fire('zatvoriAutora')
    })
    this.spisak.addEventListener('click', (/** @type {MouseEvent} */ e) => {
      const link = /** @type {HTMLElement} */ (e.target).closest('a.delo')
      if (!link || !obicanKlik(e)) return
      e.preventDefault()
      const {id} = /** @type {HTMLElement} */ (link.closest('li')).dataset
      this.dela.find(({spomenik}) => spomenik.id === id).marker.otvoriProzor()
    })
  }

  get skrol() {
    return this.spisak.scrollTop
  }

  set skrol(skrol) {
    this.spisak.scrollTop = skrol
  }

  fokusiraj() {
    this.shadowRoot.querySelector('h1').focus({preventScroll: true})
  }

  postaviSpoljniLink(url) {
    const link = /** @type {HTMLAnchorElement} */ (this.shadowRoot.querySelector('a#vise-o-autoru'))
    const href = bezbedanLink(url)
    if (href) link.href = href
    else link.removeAttribute('href')
    link.hidden = !href
  }

  /** @param {Delo[]} dela */
  postaviDela(dela) {
    this.dela = dela
    this.broj.textContent = dela.length ? t('brojSpomenika', dela.length) : t('nemaDelaAutora')
    this.spisak.innerHTML = [...dela].sort((a, b) => Number(Boolean(b.marker)) - Number(Boolean(a.marker))
      || nazivSpomenika(a.spomenik).localeCompare(nazivSpomenika(b.spomenik), jezik)).map(prikaziDelo).join('')
  }

  prikaziGresku() {
    this.broj.textContent = t('podaciNedostupni')
  }
}

customElements.define('stranica-autora', StranicaAutora)
