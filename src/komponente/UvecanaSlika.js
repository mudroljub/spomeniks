// @ts-check
import {bezbedanLink, escapeHtml} from '../utils/helpers.js'
import {t} from '../utils/jezik.js'
import {poveziSlajder, slajder, stilSlajdera} from '../utils/ui.js'

const stil = `
  dialog {
    background: rgba(0, 0, 0, 0.92);
    border: none;
    box-sizing: border-box;
    color: #fff;
    cursor: zoom-out;
    font: 13px system-ui, sans-serif;
    height: 100dvh;
    margin: 0;
    max-height: none;
    max-width: none;
    padding: var(--vrh) 0 var(--dno);
    width: 100%;
  }

  dialog[open] {
    display: flex;
    flex-direction: column;
  }

  dialog::backdrop {
    background: none;
  }

  .slajder {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    position: relative;
  }

  .slajder .traka {
    flex: 1;
    min-height: 0;
  }

  .slajder .traka > * {
    display: flex;
    flex-direction: column;
  }

  .slajder .vreme {
    border-radius: 0 4px 4px 0;
    font-size: 14px;
  }

  img {
    flex: 1;
    margin: auto;
    min-height: 0;
    object-fit: contain;
    width: 100%;
  }

  p {
    margin: 0;
    padding: 10px 16px;
    text-align: center;
  }

  p a {
    color: inherit;
    cursor: pointer;
  }

  .zatvori {
    align-self: flex-end;
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    flex: none;
    font-size: 32px;
    height: 48px;
    line-height: 1;
    width: 48px;
  }

  .zatvori:focus-visible {
    outline: 2px solid #fff;
    outline-offset: -4px;
  }

  ${stilSlajdera}
`

// Slike su uglavnom oko 400 px, pa bi preko celog velikog ekrana bile mutne.
const najveceUvecanje = 2

export default class UvecanaSlika extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>${stil}</style>
      <dialog>
        <button class="zatvori" aria-label="${t('zatvori')}">×</button>
        <div class="slajder"></div>
      </dialog>
    `
    this.prozor = /** @type {HTMLDialogElement} */ (this.shadowRoot.querySelector('dialog'))
    this.slajder = this.shadowRoot.querySelector('.slajder')
    this.prozor.addEventListener('click', e => {
      if (!(/** @type {HTMLElement} */ (e.target)).closest('a, .strelica')) this.prozor.close()
    })
    this.slajder.addEventListener('load', e => {
      const slika = /** @type {HTMLImageElement} */ (e.target)
      slika.style.maxWidth = `${slika.naturalWidth * najveceUvecanje}px`
      slika.style.maxHeight = `${slika.naturalHeight * najveceUvecanje}px`
    }, true)
  }

  /** @param {{slike: ReturnType<typeof import('../utils/helpers.js').slikeSpomenika>, izabrana: number, naziv: string}} podaci */
  prikazi({slike, izabrana, naziv}) {
    this.prozor.setAttribute('aria-label', naziv)
    this.slajder.innerHTML = slajder(slike, ({slika, potpis, izvor}) => {
      const link = bezbedanLink(izvor)
      const tekst = escapeHtml(potpis)
      const potpisHtml = link ? `<a href="${escapeHtml(link)}" target="_blank" rel="noopener">${tekst}</a>` : tekst
      return `<img src="${escapeHtml(slika)}" alt="${escapeHtml(naziv)}" loading="lazy">${potpis ? `<p>${escapeHtml(t('foto'))}: ${potpisHtml}</p>` : ''}`
    })
    this.prozor.showModal()
    poveziSlajder(this.slajder, izabrana)
  }
}

customElements.define('uvecana-slika', UvecanaSlika)
