// @ts-check
import {mapa} from '../klase/mapa.js'
import {adresaMape, escapeHtml, malaSlika, nazivSpomenika, naziviStanja, obicanKlik, prikazMesta} from '../utils/helpers.js'
import {jezik, nazivDrzave, t} from '../utils/jezik.js'
import {stilLinka} from '../utils/ui.js'
import {ucitajWikiPotpisSlike, ucitajWikiProfil, wikiClanak} from '../utils/wikiProfil.js'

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

  ${stilLinka}

  .povratak {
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

  .biografija {
    container-type: inline-size;
    display: flow-root;
    margin: 12px 0;
  }

  .uvod {
    line-height: 1.45;
    margin: 0;
  }

  .wiki-slika {
    --sirina-slike: clamp(72px, 24cqw, 108px);
    --odnos-visine: 1.25;
    --visina-slike: calc(var(--sirina-slike) * var(--odnos-visine));
    animation: prosiri-sliku 200ms ease-out;
    float: left;
    height: var(--visina-slike);
    margin: 0 12px 4px 0;
    overflow: hidden;
    position: relative;
    width: var(--sirina-slike);
  }

  @keyframes prosiri-sliku {
    from { height: 0; margin-bottom: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .wiki-slika { animation: none; }
  }

  .wiki-slika img {
    border-radius: 4px;
    display: block;
    height: var(--visina-slike);
    inset: 0;
    object-fit: contain;
    position: absolute;
    width: 100%;
  }

  .wiki-link {
    white-space: nowrap;
  }

  .poruka, .mesto {
    color: #595959;
    font-size: 13px;
  }

  .sadrzaj {
    flex: 1;
    min-height: 0;
    overflow: auto;
    overflow-anchor: none;
    overscroll-behavior: contain;
    padding: 0 16px var(--dno);
  }

  #spomenici {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li + li {
    border-top: 1px solid #e5ddd0;
  }

  .spomenik {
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

  a.spomenik:hover strong {
    text-decoration: underline;
  }

  a.spomenik:focus-visible {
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

  .spomenik img {
    border-radius: 4px;
    grid-column: 1;
    grid-row: 1;
    height: 44px;
    object-fit: cover;
    width: 100%;
  }
`

/** @typedef {{spomenik: import('../../data/tipovi').Spomenik | import('../../data/tipovi').SpomenikBezLokacije, marker?: import('../klase/Marker').default}} Stavka */

/** @param {Stavka} stavka */
const prikaziStavku = ({spomenik, marker}) => {
  const mesto = prikazMesta(spomenik)
  const naziv = nazivSpomenika(spomenik) || mesto
  const lokacija = [naziv === mesto ? '' : mesto, nazivDrzave(spomenik.drzava)].filter(Boolean).join(', ')
  const podaci = [lokacija, marker ? spomenik.priblizno && t('priblizno') : t('bezPolozaja'), naziviStanja[spomenik.stanje]].filter(Boolean).join(' · ')
  const slika = spomenik.slika?.startsWith('slike/spomenici/') ? malaSlika(spomenik.slika) : ''
  const opis = `${slika ? `<img src="${escapeHtml(slika)}" alt="" loading="lazy" decoding="async">` : ''}
    <span class="opis"><strong>${escapeHtml(naziv)}</strong><span class="mesto">${escapeHtml(podaci)}</span></span>`
  return `<li data-id="${escapeHtml(spomenik.id)}">${marker
    ? `<a class="spomenik" href="${escapeHtml(adresaMape(spomenik.id))}">${opis}</a>`
    : `<div class="spomenik">${opis}</div>`}</li>`
}

export default class StranicaEntiteta extends HTMLElement {
  /** @param {string} naslov */
  constructor(naslov) {
    super()
    this.zahtevProfila = new AbortController()
    this.attachShadow({mode: 'open'}).innerHTML = `
      <style>${style}</style>
      <header>
        <a class="povratak" href="${escapeHtml(adresaMape())}"><span aria-hidden="true">←&nbsp;</span>${t('mapaSpomenika')}</a>
        <h1 tabindex="-1">${escapeHtml(naslov)}</h1>
      </header>
      <div class="sadrzaj">
        <div class="biografija" hidden>
          <a class="wiki-slika" target="_blank" rel="noopener" hidden>
            <img alt="" decoding="async" referrerpolicy="no-referrer" hidden>
          </a>
          <p class="uvod" hidden><span></span> <a class="wiki-link" target="_blank" rel="noopener" hidden>wiki</a></p>
        </div>
        <p class="poruka" role="status" hidden></p>
        <ul id="spomenici"></ul>
      </div>
    `
    this.sadrzaj = /** @type {HTMLElement} */ (this.shadowRoot.querySelector('.sadrzaj'))
    this.spisak = this.shadowRoot.querySelector('#spomenici')
    this.poruka = /** @type {HTMLParagraphElement} */ (this.shadowRoot.querySelector('.poruka'))
    /** @type {Stavka[]} */
    this.stavke = []
    this.shadowRoot.querySelector('.povratak').addEventListener('click', (/** @type {MouseEvent} */ e) => {
      if (!obicanKlik(e)) return
      e.preventDefault()
      mapa.fire('zatvoriEntitet')
    })
    this.spisak.addEventListener('click', (/** @type {MouseEvent} */ e) => {
      const link = /** @type {HTMLElement} */ (e.target).closest('a.spomenik')
      if (!link || !obicanKlik(e)) return
      e.preventDefault()
      const {id} = /** @type {HTMLElement} */ (link.closest('li')).dataset
      this.stavke.find(({spomenik}) => spomenik.id === id).marker.otvoriProzor()
    })
  }

  get skrol() {
    return this.sadrzaj.scrollTop
  }

  set skrol(skrol) {
    this.sadrzaj.scrollTop = skrol
  }

  fokusiraj() {
    this.shadowRoot.querySelector('h1').focus({preventScroll: true})
  }

  disconnectedCallback() {
    this.zahtevProfila.abort()
  }

  /** @param {string | undefined} link */
  async ucitajProfil(link) {
    const clanak = wikiClanak(link)
    if (!clanak) return
    const veza = /** @type {HTMLAnchorElement} */ (this.shadowRoot.querySelector('.wiki-link'))
    veza.href = clanak.url.href
    veza.hidden = false

    const signal = this.zahtevProfila.signal
    const profil = await ucitajWikiProfil(clanak, signal)
    if (!profil || signal.aborted) return
    const biografija = /** @type {HTMLDivElement} */ (this.shadowRoot.querySelector('.biografija'))
    if (profil.uvod) {
      const pasus = biografija.querySelector('p')
      const tekst = pasus.querySelector('span')
      tekst.textContent = profil.uvod
      tekst.lang = clanak.jezik
      pasus.hidden = biografija.hidden = false
    }

    if (!profil.slika) return
    const izvorSlike = /** @type {HTMLAnchorElement} */ (biografija.querySelector('.wiki-slika'))
    if (profil.slika.odnosVisine) izvorSlike.style.setProperty('--odnos-visine', String(profil.slika.odnosVisine))
    izvorSlike.hidden = biografija.hidden = false

    const sakrijSliku = () => {
      izvorSlike.hidden = true
      biografija.hidden = !profil.uvod
    }
    const podaciOSlici = await ucitajWikiPotpisSlike(profil.slika, signal)
    if (signal.aborted) return
    if (!podaciOSlici) {
      sakrijSliku()
      return
    }
    const fotografija = izvorSlike.querySelector('img')
    fotografija.addEventListener('load', () => {
      if (signal.aborted) return
      izvorSlike.href = podaciOSlici.izvor
      izvorSlike.title = podaciOSlici.potpis
      fotografija.alt = podaciOSlici.potpis
      fotografija.hidden = false
    }, {once: true})
    fotografija.addEventListener('error', sakrijSliku, {once: true})
    fotografija.src = profil.slika.url
  }

  /** Naslov stiže i ovde, jer prevod ili naziv posvete mogu da zakasne za otvaranjem.
   * @param {string} naslov @param {Stavka[]} stavke */
  postaviSpomenike(naslov, stavke) {
    this.stavke = stavke
    this.shadowRoot.querySelector('h1').textContent = naslov
    this.poruka.textContent = stavke.length ? '' : t('nemaEvidentiranih')
    this.poruka.hidden = Boolean(stavke.length)
    this.spisak.innerHTML = [...stavke].sort((a, b) => Number(Boolean(b.marker)) - Number(Boolean(a.marker))
      || nazivSpomenika(a.spomenik).localeCompare(nazivSpomenika(b.spomenik), jezik)).map(prikaziStavku).join('')
  }

  prikaziGresku() {
    this.poruka.textContent = t('podaciNedostupni')
    this.poruka.hidden = false
  }
}

customElements.define('stranica-entiteta', StranicaEntiteta)
