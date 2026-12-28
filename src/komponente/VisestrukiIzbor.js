// @ts-check
import {escapeHtml} from '../utils/helpers.js'
import {stilBrojaOpcije} from '../utils/ui.js'

const style = `
  ${stilBrojaOpcije}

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
    font-variant-numeric: tabular-nums;
    line-height: 22px;
    min-width: 22px;
    padding: 0 6px;
    text-align: center;
  }

  button[aria-expanded="true"] .strelica {
    transform: rotate(180deg);
  }

  #spisak {
    background: #fff;
    border: 1px solid #c9bfb0;
    border-radius: 12px;
    margin: 6px 0 0;
    max-height: 45vh;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px;
  }

  label {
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

  label:has(input[aria-disabled="true"]) {
    cursor: default;
    opacity: 0.4;
  }

  .naslov-grupe {
    font-weight: bold;
  }

  .naslov-grupe ~ .opcija {
    padding-left: 24px;
  }

  input {
    accent-color: var(--boja);
    flex: none;
    height: 20px;
    margin: 0;
    width: 20px;
  }

  .znak {
    display: flex;
    flex: none;
    justify-content: center;
    width: 24px;
  }

  button:focus-visible,
  label:has(input:focus-visible) {
    outline: 2px solid var(--boja);
    outline-offset: -2px;
  }

  @media (hover: hover) {
    label:not(:has(input[aria-disabled="true"])):hover {
      background: #ece2d4;
    }
  }
`

/**
 * @typedef {{kljuc: string, naziv: string, znak?: string}} Opcija
 * @typedef {{naziv?: string, opcije: Opcija[]}} Grupa grupa sa nazivom ima red koji uključuje i isključuje sve njene opcije
 */

const praviRed = (klasa, podatak, sadrzaj) =>
  `<label class="${klasa}" ${podatak}><input type="checkbox">${sadrzaj}<span class="broj"></span></label>`

/**
 * Padajući spisak u kom se svaka opcija uključuje i isključuje zasebno.
 * Izbor čuva vlasnik: „promena“ nosi nov izbor u detail, a vlasnik ga vraća preko postavi().
 */
export default class VisestrukiIzbor extends HTMLElement {
  /** @param {{naziv: string, prazno: string, sazetakSvih?: string, grupe: Grupa[]}} opis */
  constructor({naziv, prazno, sazetakSvih, grupe}) {
    super()
    this.naziv = naziv
    this.prazno = prazno
    this.sazetakSvih = sazetakSvih
    this.grupe = grupe
    this.kljucevi = grupe.flatMap(({opcije}) => opcije.map(({kljuc}) => kljuc))
    /** @type {string[]} */
    this.izabrane = []
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>${style}</style>
      <button aria-expanded="false" aria-controls="spisak"><span class="tekst"></span><span class="izabrano" hidden></span><span class="strelica" aria-hidden="true">▾</span></button>
      <div id="spisak" role="group" aria-label="${escapeHtml(naziv)}" hidden>
        ${grupe.map((grupa, i) => {
          const opcije = grupa.opcije.map(o => praviRed('opcija', `data-opcija="${escapeHtml(o.kljuc)}"`,
            (o.znak ? `<span class="znak" aria-hidden="true">${o.znak}</span>` : '') + escapeHtml(o.naziv))).join('')
          if (!grupa.naziv) return opcije
          const naziv = escapeHtml(grupa.naziv)
          return `<div role="group" aria-label="${naziv}">${praviRed('naslov-grupe', `data-grupa="${i}"`, naziv)}${opcije}</div>`
        }).join('')}
      </div>
    `
    this.dugme = /** @type {HTMLButtonElement} */ (this.shadowRoot.querySelector('button'))
    this.spisak = /** @type {HTMLElement} */ (this.shadowRoot.querySelector('#spisak'))
    this.polja = [...this.spisak.querySelectorAll('input')]

    this.dugme.addEventListener('click', () => this.spisak.hidden ? this.otvori() : this.zatvori())
    this.spisak.addEventListener('click', e => {
      if (e.target instanceof HTMLInputElement && e.target.getAttribute('aria-disabled') === 'true') e.preventDefault()
    })
    this.spisak.addEventListener('change', e => {
      if (e.target instanceof HTMLInputElement) this.promeni(e.target)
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

  /** @param {HTMLLabelElement} red */
  kljuceviReda({dataset: {grupa, opcija}}) {
    return grupa !== undefined ? this.grupe[Number(grupa)].opcije.map(({kljuc}) => kljuc) : [opcija]
  }

  /**
   * @param {string[]} izabrane
   * @param {Map<string, number>} [brojevi] broj spomenika po opciji; opcija bez spomenika ne može da se izabere
   */
  postavi(izabrane, brojevi) {
    this.izabrane = this.kljucevi.filter(kljuc => izabrane.includes(kljuc))
    this.polja.forEach(polje => {
      const red = polje.closest('label')
      const kljucevi = this.kljuceviReda(red)
      const izabranih = kljucevi.filter(kljuc => izabrane.includes(kljuc)).length
      const broj = kljucevi.reduce((zbir, kljuc) => zbir + (brojevi?.get(kljuc) ?? 0), 0)
      const nedostupno = Boolean(brojevi && !broj && !izabranih)
      polje.checked = izabranih === kljucevi.length
      polje.indeterminate = izabranih > 0 && izabranih < kljucevi.length
      polje.setAttribute('aria-disabled', String(nedostupno))
      polje.tabIndex = nedostupno ? -1 : 0
      red.querySelector('.broj').textContent = brojevi ? String(broj) : ''
    })
    const sve = this.izabrane.length === this.kljucevi.length ? this.sazetakSvih : undefined
    const nazivi = sve || this.grupe.flatMap(({naziv, opcije}) => {
      const ukljucene = opcije.filter(({kljuc}) => izabrane.includes(kljuc))
      return naziv && ukljucene.length === opcije.length ? [naziv] : ukljucene.map(o => o.naziv)
    }).join(', ') || this.prazno
    this.dugme.querySelector('.tekst').textContent = nazivi
    const izabrano = this.dugme.querySelector('span.izabrano')
    izabrano.hidden = Boolean(sve) || this.izabrane.length < 2
    izabrano.textContent = String(this.izabrane.length)
    this.dugme.setAttribute('aria-label', `${this.naziv}: ${nazivi}`)
  }

  /** @param {HTMLInputElement} polje */
  promeni(polje) {
    const kljucevi = this.kljuceviReda(polje.closest('label'))
    const detail = this.kljucevi.filter(kljuc => kljucevi.includes(kljuc) ? polje.checked : this.izabrane.includes(kljuc))
    this.dispatchEvent(new CustomEvent('promena', {detail}))
  }

  otvori() {
    this.spisak.hidden = false
    this.dugme.setAttribute('aria-expanded', 'true')
    this.polja.find(polje => polje.tabIndex === 0)?.focus({preventScroll: true})
    this.spisak.scrollTop = 0
    this.spisak.scrollIntoView({block: 'nearest'})
  }

  zatvori() {
    this.spisak.hidden = true
    this.dugme.setAttribute('aria-expanded', 'false')
  }

  /** @param {KeyboardEvent} e */
  taster(e) {
    const polje = /** @type {HTMLInputElement} */ (e.target)
    const korak = {ArrowDown: 1, ArrowUp: -1}[e.key]
    if (korak) {
      const polja = this.polja.filter(p => p.tabIndex === 0 || p === polje)
      polja[(polja.indexOf(polje) + korak + polja.length) % polja.length]?.focus()
    } else if (e.key === 'Enter') polje.click()
    else if (e.key === 'Escape') {
      e.stopPropagation()
      this.zatvori()
      this.dugme.focus()
    } else return
    e.preventDefault()
  }
}

customElements.define('visestruki-izbor', VisestrukiIzbor)
