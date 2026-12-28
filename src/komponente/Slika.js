// @ts-check
import {malaSlika, nazivSpomenika, prikazMesta} from '../utils/helpers.js'
import {t} from '../utils/jezik.js'

export default class Slika extends HTMLElement {

  /** @param {import('../../data/tipovi').Spomenik} spomen */
  constructor(spomen, marker) {
    super()
    this.mesto = prikazMesta(spomen)
    this.spomen = spomen
    this.url = malaSlika(spomen.slika)
    this.slika = document.createElement('img')
    this.slika.width = Math.round(116 * spomen.slikaOdnos)
    this.slika.height = 116
    this.slika.alt = this.slika.title = t('slikaSpomenika', this.mesto)
    this.slika.ondragstart = () => false
    this.slika.onerror = () => this.style.display = 'none'
    this.naziv = document.createElement('small')
    this.naziv.textContent = this.naziv.title = this.mesto

    this.addEventListener('click', () => marker.otvoriProzor())
  }

  connectedCallback() {
    this.slika.src = this.url
    const dugme = document.createElement('button')
    dugme.append(this.slika, this.naziv)
    this.replaceChildren(dugme)
  }

  prikaziNatpis(zum) {
    this.naziv.textContent = this.naziv.title = zum >= 12 ? nazivSpomenika(this.spomen) || this.mesto : this.mesto
  }
}

customElements.define('nav-slika', Slika)
