// @ts-check
import {t} from '../utils/jezik.js'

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

  button {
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

  button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: -4px;
  }
`

// Slike su uglavnom oko 400 px, pa bi preko celog velikog ekrana bile mutne.
const najveceUvecanje = 2

export default class UvecanaSlika extends HTMLElement {
  constructor() {
    super()
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>${stil}</style>
      <dialog>
        <button aria-label="${t('zatvori')}">×</button>
        <img alt="">
        <p></p>
      </dialog>
    `
    this.prozor = /** @type {HTMLDialogElement} */ (this.shadowRoot.querySelector('dialog'))
    this.slika = /** @type {HTMLImageElement} */ (this.shadowRoot.querySelector('img'))
    this.potpis = this.shadowRoot.querySelector('p')
    this.prozor.addEventListener('click', () => this.prozor.close())
    this.slika.addEventListener('load', () => {
      this.slika.style.maxWidth = `${this.slika.naturalWidth * najveceUvecanje}px`
      this.slika.style.maxHeight = `${this.slika.naturalHeight * najveceUvecanje}px`
    })
  }

  /** @param {{slika: string, naziv: string, potpis: string}} podaci */
  prikazi({slika, naziv, potpis}) {
    this.slika.src = slika
    this.slika.alt = naziv
    this.prozor.setAttribute('aria-label', naziv)
    this.potpis.textContent = potpis
    this.potpis.hidden = !potpis
    this.prozor.showModal()
  }
}

customElements.define('uvecana-slika', UvecanaSlika)
