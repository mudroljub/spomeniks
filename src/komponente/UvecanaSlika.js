// @ts-check
import {t} from '../utils/jezik.js'
import {potpisSlike, prekidacSlika, stilPoredjenja} from '../utils/ui.js'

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

  p a {
    color: inherit;
    cursor: pointer;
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

  .izbor {
    align-items: center;
    display: flex;
    height: 48px;
    left: 10px;
    position: absolute;
    top: var(--vrh);
  }

  ${stilPoredjenja}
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
        <div class="izbor"></div>
      </dialog>
    `
    this.prozor = /** @type {HTMLDialogElement} */ (this.shadowRoot.querySelector('dialog'))
    this.slika = /** @type {HTMLImageElement} */ (this.shadowRoot.querySelector('img'))
    this.potpis = this.shadowRoot.querySelector('p')
    this.izbor = this.shadowRoot.querySelector('.izbor')
    this.prozor.addEventListener('click', e => {
      const cilj = /** @type {HTMLElement} */ (e.target)
      if (cilj.closest('a')) return
      const dugme = cilj.closest('[data-slika]')
      if (dugme instanceof HTMLElement) this.izaberi(Number(dugme.dataset.slika))
      else if (!this.izbor.contains(/** @type {Node} */ (e.target))) this.prozor.close()
    })
    this.slika.addEventListener('load', () => {
      this.slika.style.maxWidth = `${this.slika.naturalWidth * najveceUvecanje}px`
      this.slika.style.maxHeight = `${this.slika.naturalHeight * najveceUvecanje}px`
    })
  }

  /** @param {{slike: ReturnType<typeof import('../utils/helpers.js').slikeSpomenika>, izabrana: number, naziv: string}} podaci */
  prikazi({slike, izabrana, naziv}) {
    this.slike = slike
    this.slika.alt = naziv
    this.prozor.setAttribute('aria-label', naziv)
    this.izbor.innerHTML = prekidacSlika(slike, izabrana)
    this.izaberi(izabrana)
    this.prozor.showModal()
  }

  /** @param {number} izabrana */
  izaberi(izabrana) {
    this.slika.src = this.slike[izabrana].slika
    this.potpis.innerHTML = potpisSlike(this.slike[izabrana])
    this.potpis.hidden = !this.potpis.innerHTML
    this.izbor.querySelectorAll('[data-slika]').forEach((dugme, i) => dugme.setAttribute('aria-pressed', String(i === izabrana)))
  }
}

customElements.define('uvecana-slika', UvecanaSlika)
