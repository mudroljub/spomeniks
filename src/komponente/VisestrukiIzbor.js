// @ts-check
import {escapeHtml} from '../utils/helpers.js'

const style = `
  :host {
    display: block;
    font: 16px system-ui, sans-serif;
  }

  [hidden] {
    display: none !important;
  }

  button {
    align-items: center;
    background: #fff;
    border: 1px solid #c9bfb0;
    border-radius: 18px;
    box-sizing: border-box;
    color: #333;
    cursor: pointer;
    display: flex;
    font: inherit;
    gap: 8px;
    min-height: 44px;
    padding: 6px 12px;
    text-align: left;
    width: 100%;
  }

  .tekst {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .izabrano {
    background: var(--boja);
    border-radius: 11px;
    box-sizing: border-box;
    color: #fff;
    flex: none;
    font-size: 13px;
    line-height: 22px;
    min-width: 22px;
    padding: 0 6px;
    text-align: center;
  }

  button[aria-expanded="true"] .strelica {
    transform: rotate(180deg);
  }

  ul {
    background: #fff;
    border: 1px solid #c9bfb0;
    border-radius: 12px;
    list-style: none;
    margin: 6px 0 0;
    max-height: 45vh;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px;
  }

  li {
    align-items: center;
    border-radius: 8px;
    box-sizing: border-box;
    color: #333;
    cursor: pointer;
    display: flex;
    font-size: 15px;
    gap: 8px;
    min-height: 44px;
    padding: 0 8px;
  }

  li[aria-disabled="true"] {
    cursor: default;
    opacity: 0.4;
  }

  .naslov-grupe {
    font-weight: bold;
  }

  .naslov-grupe ~ .opcija {
    padding-left: 24px;
  }

  .kvadrat {
    border: 2px solid #9c8f7d;
    border-radius: 4px;
    box-sizing: border-box;
    color: transparent;
    flex: none;
    font-size: 15px;
    font-weight: bold;
    height: 20px;
    line-height: 16px;
    text-align: center;
    width: 20px;
  }

  li[aria-selected="true"] .kvadrat {
    background: var(--boja);
    border-color: var(--boja);
    color: #fff;
  }

  li.delimicno .kvadrat {
    border-color: var(--boja);
    color: var(--boja);
  }

  .znak {
    display: flex;
    flex: none;
    justify-content: center;
    width: 24px;
  }

  .broj {
    color: #666;
    margin-left: auto;
  }

  button:focus-visible,
  li:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: -2px;
  }

  @media (hover: hover) {
    li:not([aria-disabled="true"]):hover {
      background: #ece2d4;
    }
  }
`

/**
 * @typedef {{kljuc: string, naziv: string, znak?: string}} Opcija
 * @typedef {{naziv?: string, opcije: Opcija[]}} Grupa grupa sa nazivom ima red koji uključuje i isključuje sve njene opcije
 */

const praviRed = (klasa, podatak, sadrzaj) =>
  `<li role="option" class="${klasa}" ${podatak} tabindex="-1"><span class="kvadrat" aria-hidden="true">✓</span>${sadrzaj}<span class="broj"></span></li>`

/**
 * Padajući spisak u kom se svaka opcija uključuje i isključuje zasebno.
 * Izbor čuva vlasnik: „promena“ nosi nov izbor u detail, a vlasnik ga vraća preko postavi().
 */
export default class VisestrukiIzbor extends HTMLElement {
  /** @param {{naziv: string, prazno: string, grupe: Grupa[]}} opis */
  constructor({naziv, prazno, grupe}) {
    super()
    this.naziv = naziv
    this.prazno = prazno
    this.grupe = grupe
    this.kljucevi = grupe.flatMap(({opcije}) => opcije.map(({kljuc}) => kljuc))
    /** @type {string[]} */
    this.izabrane = []
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>${style}</style>
      <button aria-haspopup="listbox" aria-expanded="false" aria-controls="spisak"></button>
      <ul id="spisak" role="listbox" aria-multiselectable="true" aria-label="${escapeHtml(naziv)}" hidden>
        ${grupe.map((grupa, i) => (grupa.naziv ? praviRed('naslov-grupe', `data-grupa="${i}"`, escapeHtml(grupa.naziv)) : '') +
          grupa.opcije.map(o => praviRed('opcija', `data-opcija="${escapeHtml(o.kljuc)}"`, (o.znak ? `<span class="znak">${o.znak}</span>` : '') + escapeHtml(o.naziv))).join('')).join('')}
      </ul>
    `
    this.dugme = /** @type {HTMLButtonElement} */ (this.shadowRoot.querySelector('button'))
    this.spisak = /** @type {HTMLElement} */ (this.shadowRoot.querySelector('ul'))
    this.redovi = /** @type {HTMLElement[]} */ ([...this.spisak.children])

    this.dugme.addEventListener('click', () => this.spisak.hidden ? this.otvori() : this.zatvori())
    this.spisak.addEventListener('click', e => {
      const red = /** @type {HTMLElement} */ (e.target).closest('li')
      if (red) this.obrni(red)
    })
    this.spisak.addEventListener('keydown', e => this.taster(e))
    this.klikVan = e => { if (!e.composedPath().includes(this)) this.zatvori() }
    this.postavi([])
  }

  connectedCallback() {
    document.addEventListener('click', this.klikVan)
  }

  disconnectedCallback() {
    document.removeEventListener('click', this.klikVan)
  }

  /** @param {HTMLElement} red */
  kljuceviReda({dataset: {grupa, opcija}}) {
    return grupa ? this.grupe[grupa].opcije.map(({kljuc}) => kljuc) : [opcija]
  }

  /**
   * @param {string[]} izabrane
   * @param {Map<string, number>} [brojevi] broj spomenika po opciji; opcija bez spomenika ne može da se izabere
   */
  postavi(izabrane, brojevi) {
    this.izabrane = this.kljucevi.filter(kljuc => izabrane.includes(kljuc))
    this.redovi.forEach(red => {
      const kljucevi = this.kljuceviReda(red)
      const izabranih = kljucevi.filter(kljuc => izabrane.includes(kljuc)).length
      const broj = kljucevi.reduce((zbir, kljuc) => zbir + (brojevi?.get(kljuc) ?? 0), 0)
      const delimicno = izabranih > 0 && izabranih < kljucevi.length
      red.classList.toggle('delimicno', delimicno)
      red.querySelector('.kvadrat').textContent = delimicno ? '–' : '✓'
      red.setAttribute('aria-selected', String(izabranih === kljucevi.length))
      red.setAttribute('aria-disabled', String(Boolean(brojevi && !broj && !izabranih)))
      red.querySelector('.broj').textContent = brojevi ? String(broj) : ''
    })
    const nazivi = this.grupe.flatMap(({naziv, opcije}) => {
      const ukljucene = opcije.filter(({kljuc}) => izabrane.includes(kljuc))
      return naziv && ukljucene.length === opcije.length ? [naziv] : ukljucene.map(o => o.naziv)
    }).join(', ') || this.prazno
    this.dugme.innerHTML = `<span class="tekst">${escapeHtml(nazivi)}</span>${this.izabrane.length > 1 ? `<span class="izabrano">${this.izabrane.length}</span>` : ''}<span class="strelica" aria-hidden="true">▾</span>`
    this.dugme.setAttribute('aria-label', `${this.naziv}: ${nazivi}`)
  }

  /** @param {HTMLElement} red */
  obrni(red) {
    if (red.getAttribute('aria-disabled') === 'true') return
    const kljucevi = this.kljuceviReda(red)
    const ukljuci = red.getAttribute('aria-selected') !== 'true'
    const detail = this.kljucevi.filter(kljuc => kljucevi.includes(kljuc) ? ukljuci : this.izabrane.includes(kljuc))
    this.dispatchEvent(new CustomEvent('promena', {detail}))
  }

  otvori() {
    this.spisak.hidden = false
    this.dugme.setAttribute('aria-expanded', 'true')
    this.redovi[0].focus({preventScroll: true})
    this.spisak.scrollTop = 0
    this.spisak.scrollIntoView({block: 'nearest'})
  }

  zatvori() {
    this.spisak.hidden = true
    this.dugme.setAttribute('aria-expanded', 'false')
  }

  /** @param {KeyboardEvent} e */
  taster(e) {
    const red = /** @type {HTMLElement} */ (e.target)
    const korak = {ArrowDown: 1, ArrowUp: -1}[e.key]
    if (korak) this.redovi[(this.redovi.indexOf(red) + korak + this.redovi.length) % this.redovi.length].focus()
    else if (e.key === 'Enter' || e.key === ' ') this.obrni(red)
    else if (e.key === 'Escape') {
      e.stopPropagation()
      this.zatvori()
      this.dugme.focus()
    } else return
    e.preventDefault()
  }
}

customElements.define('visestruki-izbor', VisestrukiIzbor)
