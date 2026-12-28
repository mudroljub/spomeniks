// @ts-check
import {mapa, postaviMarkere} from '../klase/mapa.js'
import {bezbedanLink, escapeHtml, malaSlika, nazivSpomenika, naziviStanja} from '../utils/helpers.js'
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
    width: 100%;
  }

  button.delo {
    cursor: pointer;
  }

  button.delo:hover strong {
    text-decoration: underline;
  }

  button.delo:focus-visible {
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
  const naziv = nazivSpomenika(spomenik) || spomenik.mesto
  const mesto = [naziv === spomenik.mesto ? '' : spomenik.mesto, nazivDrzave(spomenik.drzava)].filter(Boolean).join(', ')
  const podaci = [mesto, marker ? spomenik.priblizno && t('priblizno') : t('bezPolozaja'), naziviStanja[spomenik.stanje]].filter(Boolean).join(' · ')
  const slika = spomenik.slika?.startsWith('slike/spomenici/') ? malaSlika(spomenik.slika) : ''
  const opis = `${slika ? `<img src="${escapeHtml(slika)}" alt="" loading="lazy" decoding="async">` : ''}
    <span class="opis"><strong>${escapeHtml(naziv)}</strong><span class="mesto">${escapeHtml(podaci)}</span></span>`
  return `<li data-id="${escapeHtml(spomenik.id)}">${marker
    ? `<button class="delo" type="button">${opis}</button>`
    : `<div class="delo">${opis}</div>`}</li>`
}

export default class StranicaAutora extends HTMLElement {
  constructor(ime) {
    super()
    const mapaUrl = new URL(location.href)
    mapaUrl.searchParams.delete('autor')
    mapaUrl.hash = ''
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>${style}</style>
      <header>
        <a class="povratak" href="${escapeHtml(mapaUrl.href)}"><span aria-hidden="true">←&nbsp;</span>${t('mapaSpomenika')}</a>
        <h1>${escapeHtml(ime)}</h1>
        <div class="podaci">
          <output>${t('ucitavanjeDelaAutora')}</output>
          <a id="vise-o-autoru" target="_blank" rel="noopener" hidden>${t('viseOAutoru')}</a>
        </div>
      </header>
      <ul id="dela"></ul>
    `
    this.spisak = this.shadowRoot.querySelector('#dela')
    this.broj = this.shadowRoot.querySelector('output')
    this.markeri = new Map()
    this.spisak.addEventListener('click', e => {
      const dugme = e.target instanceof Element && e.target.closest('button')
      if (!dugme) return
      const marker = this.markeri.get(dugme.closest('li').dataset.id)
      mapa.setView(marker.dajPoziciju(), Math.max(11, mapa.getZoom()), {animate: false})
      marker.otvoriProzor()
    })
  }

  postaviSpoljniLink(url) {
    const link = this.shadowRoot.querySelector('a#vise-o-autoru')
    const href = bezbedanLink(url)
    if (href) link.href = href
    else link.removeAttribute('href')
    link.hidden = !href
  }

  /** @param {Delo[]} dela */
  postaviDela(dela) {
    this.markeri = new Map(dela.filter(delo => delo.marker).map(({spomenik, marker}) => [spomenik.id, marker]))
    this.broj.textContent = dela.length ? t('brojSpomenika', dela.length) : t('nemaDelaAutora')
    this.spisak.innerHTML = [...dela].sort((a, b) => Number(Boolean(b.marker)) - Number(Boolean(a.marker))
      || nazivSpomenika(a.spomenik).localeCompare(nazivSpomenika(b.spomenik), jezik)).map(prikaziDelo).join('')

    const markeri = [...this.markeri.values()]
    postaviMarkere(markeri, true, [])
    if (markeri.length) mapa.fitBounds(markeri.map(marker => marker.dajPoziciju()), {padding: [32, 42], maxZoom: 13, animate: false})
  }

  prikaziGresku() {
    this.broj.textContent = t('podaciNedostupni')
  }
}

customElements.define('stranica-autora', StranicaAutora)
