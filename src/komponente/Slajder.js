// @ts-check
import {stilStrelica, strelice} from '../utils/ui.js'

const style = document.createElement('style')

let sirinaTrake = screen.width
const inicijalnoSlika = () => Math.max(1, Math.round(sirinaTrake / 70))

style.textContent = `
  :host {
    align-items: center;
    bottom: var(--dno);
    display: flex;
    position: fixed;
    width: 100%;
  }

  ${stilStrelica}

  .strelica {
    --visina-strelice: calc(var(--visina-slajdera) * 0.7);
    height: var(--visina-slajdera);
    top: 0;
  }

  div {
    display: flex;
    min-width: 0;
    overflow-x: auto;
    scrollbar-width: none;
    touch-action: pan-x;
    user-select: none;
    width: 100%;
  }

  div::-webkit-scrollbar {
    display: none;
  }

  div.vucenje, div.vucenje * {
    cursor: grabbing;
  }

  nav-slika {
    flex: none;
    height: var(--visina-slajdera);
    min-width: 96px;
    position: relative;
    cursor: pointer;
  }

  div img {
    background: #29241e;
    color: transparent;
    display: block;
    height: calc(var(--visina-slajdera) - 24px);
    min-width: 96px;
    object-fit: cover;
    width: auto;
    cursor: pointer;
  }

  nav-slika button {
    background: none;
    border: none;
    cursor: pointer;
    display: block;
    padding: 0;
  }

  nav-slika button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: -2px;
  }

  nav-slika small {
    background: #29241e;
    bottom: 0;
    box-sizing: border-box;
    color: #fff;
    font: 12px/24px system-ui, sans-serif;
    left: 0;
    overflow: hidden;
    padding: 0 6px;
    position: absolute;
    text-align: center;
    text-overflow: ellipsis;
    white-space: nowrap;
    width: 100%;
  }

`

export default class Slajder extends HTMLElement {
  /** @type {ResizeObserver | undefined} */
  promenaVelicine

  constructor(slike) {
    super()
    this.slike = slike
    this.style.display = slike.length ? 'flex' : 'none'

    this.traka = document.createElement('div')

    this.attachShadow({ mode: 'open' }).innerHTML = strelice()
    this.strelicaLeva = this.shadowRoot.querySelector('.leva')
    this.strelicaDesna = this.shadowRoot.querySelector('.desna')
    this.shadowRoot.appendChild(this.traka)
    this.shadowRoot.appendChild(style)

    this.dodajDogadjaje()
  }

  connectedCallback() {
    this.dodajSlikeAkoTreba()
    this.promenaVelicine ??= new ResizeObserver(([promena]) => {
      sirinaTrake = promena.contentRect.width
      if (this.traka.scrollWidth <= this.traka.clientWidth * 2) this.dodajSlikeAkoTreba()
    })
    this.promenaVelicine.observe(this.traka)
  }

  disconnectedCallback() {
    this.promenaVelicine?.disconnect()
  }

  postavi(slike, zum = 0) {
    this.zum = zum
    if (slike.length === this.slike.length && slike.every((slika, i) => slika === this.slike[i])) {
      this.slike.slice(0, this.traka.children.length).forEach(dajSliku => dajSliku().prikaziNatpis(zum))
      return
    }
    this.slike = slike
    this.vucenje = null
    this.prevuceno = false
    this.traka.classList.remove('vucenje')
    this.traka.replaceChildren()
    this.traka.scrollLeft = 0
    this.style.display = slike.length ? 'flex' : 'none'
    this.dodajSlikeAkoTreba()
  }

  dodajDogadjaje() {
    this.strelicaLeva.addEventListener('click', () => this.mrdaj(-1))
    this.strelicaDesna.addEventListener('click', () => this.mrdaj(1))

    this.traka.addEventListener('pointerdown', e => {
      this.prevuceno = false
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      this.vucenje = {id: e.pointerId, x: e.clientX, pocetak: this.traka.scrollLeft}
    })
    this.traka.addEventListener('pointermove', e => {
      if (!this.vucenje || e.pointerId !== this.vucenje.id) return
      const pomeraj = this.vucenje.x - e.clientX
      if (!this.prevuceno && Math.abs(pomeraj) < 5) return
      this.prevuceno = true
      this.traka.setPointerCapture(e.pointerId)
      this.traka.classList.add('vucenje')
      this.traka.scrollLeft = this.vucenje.pocetak + pomeraj
      e.preventDefault()
    })
    const zavrsiVucenje = () => {
      this.vucenje = null
      this.traka.classList.remove('vucenje')
    }
    this.traka.addEventListener('pointerup', zavrsiVucenje)
    this.traka.addEventListener('pointercancel', zavrsiVucenje)
    this.traka.addEventListener('lostpointercapture', zavrsiVucenje)
    this.traka.addEventListener('pointerleave', () => {
      if (!this.prevuceno) zavrsiVucenje()
    })
    this.traka.addEventListener('click', e => {
      if (!this.prevuceno) return
      e.preventDefault()
      e.stopPropagation()
    }, true)
    const ucitajAkoTreba = () => {
      if (this.traka.scrollWidth - this.traka.scrollLeft <= this.traka.clientWidth * 2) {
        this.dodajSlikeAkoTreba()
      }
    }
    this.traka.addEventListener('scroll', ucitajAkoTreba)
    this.traka.addEventListener('load', ucitajAkoTreba, true)
    this.traka.addEventListener('error', ucitajAkoTreba, true)
  }

  dodajSlikeAkoTreba() {
    const brojUnetihSlika = this.traka.children.length
    this.slike.slice(brojUnetihSlika, brojUnetihSlika + inicijalnoSlika())
      .forEach(dajSliku => {
        const slika = dajSliku()
        slika.prikaziNatpis(this.zum)
        this.traka.appendChild(slika)
      })
  }

  mrdaj(smer) {
    this.dodajSlikeAkoTreba()
    this.traka.scrollBy({left: smer * Math.round(this.traka.clientWidth / 2), behavior: 'smooth'})
  }
}

customElements.define('nav-slajder', Slajder)
