// @ts-check
import {mapa} from '../klase/mapa.js'
import {stilZaglavlja, stilPanela, stilPoredjenja, potpisSlike, prekidacSlika, upravljajPanelom} from '../utils/ui.js'
import {adresaAutora, mestoUrl, escapeHtml, naziviStanja, upozoriNaStanje, autoriSpomenika, imeAutora, nazivSpomenika, prikazMesta, slikeSpomenika, bezbedanLink, obicanKlik, malaSlika} from '../utils/helpers.js'
import {dajOznaku, postaviOznaku, promene} from '../utils/oznake.js'
import {uRuti, dodajURutu, ukloniIzRute, promeneRute, upisiTuruUAdresu} from '../utils/ruta.js'
import {jezik, t, nazivDrzave} from '../utils/jezik.js'
import {ucitajPaket} from '../utils/paketi.js'
import {prevod} from '../utils/prevodi.js'
import {prijavaUrl} from '../utils/prijava.js'
import {clanakSpomenika} from '../utils/clanci.js'
import {znakVrste} from '../utils/ikonice.js'
import {poOceni} from '../utils/vaznost.js'
import UvecanaSlika from './UvecanaSlika.js'

const style = document.createElement('style')
style.textContent = `
  ${stilZaglavlja}
  ${stilPanela}
  ${stilPoredjenja}
  :host {
    font: 16px system-ui, sans-serif;
  }

  #panel {
    background: #fffdf8;
    box-sizing: border-box;
    max-height: 65%;
    overflow-y: auto;
    padding-bottom: var(--dno);
    z-index: 1000;
  }

  @media (min-width: 600px) {
    #panel {
      border-radius: 12px;
      bottom: calc(var(--visina-slajdera) + var(--dno) + 10px);
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      left: 10px;
      max-height: calc(100% - var(--visina-slajdera) - var(--dno) - 80px);
      right: auto;
      width: 360px;
    }
  }

  #nazad {
    background: none;
    border: none;
    color: var(--boja);
    cursor: pointer;
    font: inherit;
    min-height: 44px;
    padding: 0 16px;
  }

  #nazad + header {
    padding-top: 0;
  }

  @media (min-width: 600px) {
    #nazad {
      display: none;
    }

    #nazad + header {
      padding-top: 12px;
    }
  }

  header {
    padding: 12px 44px 0 16px;
    position: relative;
  }

  .vrsta {
    color: #666;
    font-size: 13px;
    margin: 0;
  }

  h2 {
    margin: 2px 0 0;
  }

  #zatvori {
    background: none;
    border: none;
    color: #555;
    cursor: pointer;
    flex: none;
    font-size: 28px;
    height: 44px;
    line-height: 1;
    position: absolute;
    right: 0;
    top: 4px;
    width: 44px;
  }

  .sadrzaj {
    container-type: inline-size;
    padding: 0 16px 16px;
  }

  .sadrzaj > p {
    margin: 6px 0;
  }

  .sadrzaj > p:last-child {
    margin-bottom: 0;
  }

  .stanje {
    background: #eee;
    border-radius: 4px;
    color: #555;
    display: inline-block;
    font-size: 13px;
    font-weight: normal;
    margin-left: 6px;
    padding: 2px 6px;
    vertical-align: middle;
  }

  .stanje.upozorenje {
    background: #fff;
    border: 1px solid #c62828;
    color: #c62828;
    font-weight: bold;
  }

  .mesto svg,
  .podaci > svg {
    color: #888;
    height: 16px;
    margin-right: 5px;
    vertical-align: -2px;
    width: 16px;
  }

  /* čioda ispunjava ceo okvir, pa je manja da bi izgledala veliko kao ostale ikonice */
  .podaci > .cioda {
    height: 14px;
    margin: 0 6px 0 1px;
    width: 14px;
  }

  .sadrzaj > .podaci {
    color: #666;
    font-size: 14px;
    margin-top: 2px;
  }

  .podaci .celina {
    align-items: center;
    background: #f3efe6;
    border: 1px solid #ddd6c8;
    border-radius: 10px;
    color: inherit;
    display: flex;
    gap: 10px;
    line-height: 1.3;
    margin: 8px 0;
    padding: 6px 10px 6px 6px;
    text-decoration: none;
  }

  .celina .slicica {
    border-radius: 6px;
    flex: none;
    height: 48px;
    width: 64px;
  }

  .celina .opis-celine {
    flex: 1;
    font-size: 12px;
  }

  .celina b {
    color: var(--boja);
    display: block;
    font-size: 15px;
    font-weight: 600;
  }

  .celina > svg {
    color: var(--boja);
    flex: none;
    height: 20px;
    width: 20px;
  }

  .opis {
    align-items: flex-end;
    color: #000;
    display: flex;
  }

  .opis .tekst {
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    line-clamp: 2;
    overflow: hidden;
  }

  /* Prostor za klik širi se preko praznine oko strelice: ne pomera susedne elemente i ne pokriva tekst, da može da se označi. */
  .opis button {
    align-items: flex-end;
    align-self: stretch;
    background: none;
    border: none;
    color: var(--boja);
    cursor: pointer;
    display: flex;
    flex: none;
    margin: -6px -16px -22px 0;
    padding: 6px 16px 22px 4px;
  }

  .opis svg {
    height: 22px;
    transition: transform 0.2s;
    width: 22px;
  }

  .opis:has([aria-expanded="true"]) .tekst {
    -webkit-line-clamp: unset;
    line-clamp: none;
  }

  .opis [aria-expanded="true"] svg {
    transform: rotate(180deg);
  }

  .opis.ceo button {
    display: none;
  }

  #dopuna {
    background: none;
    border: none;
    color: var(--boja);
    cursor: pointer;
    display: block;
    font: inherit;
    font-size: 14px;
    margin-left: auto;
    min-height: 36px;
    padding: 0;
    text-decoration: underline;
  }

  .slika {
    aspect-ratio: 4 / 3;
    max-height: 75cqw;
    background: #ece9e1;
    border-radius: 8px 8px 0 0;
    margin: 12px 0 0;
    overflow: hidden;
    position: relative;
    width: 100%;
  }

  .slika .poredjenje {
    left: 6px;
    position: absolute;
    top: 6px;
  }

  #uvecaj {
    background: none;
    border: none;
    cursor: zoom-in;
    display: block;
    height: 100%;
    padding: 0;
    width: 100%;
  }

  #uvecaj:focus-visible {
    outline-offset: -2px;
  }

  img {
    display: block;
    height: 100%;
    object-fit: contain;
    object-position: top;
    width: 100%;
  }

  .popunjena img {
    object-fit: cover;
  }

  figcaption {
    background: rgba(0, 0, 0, 0.5);
    border-radius: 4px 0 0 0;
    bottom: max(0px, 100% - 100cqw / var(--odnos, 1));
    box-sizing: border-box;
    color: #fff;
    font-size: 11px;
    max-width: 100%;
    overflow: hidden;
    padding: 2px 6px;
    position: absolute;
    right: 0;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  figcaption a {
    color: inherit;
  }

  .sadrzaj > .slika + .poseta {
    margin-top: 0;
  }

  .sadrzaj > .slika + .poseta .oznaka {
    border-radius: 0 0 9px 9px;
  }

  .sadrzaj > .akcije {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 14px 0 0;
  }

  .akcije a,
  .akcije button {
    background: none;
    border: 1px solid var(--boja);
    border-radius: 20px;
    box-sizing: border-box;
    color: var(--boja);
    cursor: pointer;
    font: inherit;
    min-height: 40px;
    padding: 8px 11px;
    text-decoration: none;
  }

  .akcije .ikona {
    align-items: center;
    display: inline-flex;
    gap: 5px;
  }

  .akcije .ikona svg {
    flex: none;
    height: 18px;
    width: 18px;
  }

  .akcije .glavna {
    background: var(--boja);
    color: #fff;
  }

  button:focus-visible,
  a:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: 3px;
  }

  .oznaka svg {
    flex: none;
    height: 18px;
    width: 18px;
  }

  .oznaka {
    background: #ece9e1;
    border-radius: 9px;
    box-sizing: border-box;
    display: flex;
    gap: 4px;
    padding: 4px;
    width: 100%;
  }

  .oznaka button {
    align-items: center;
    background: none;
    border: none;
    border-radius: 6px;
    color: #555;
    cursor: pointer;
    display: flex;
    flex: 1;
    font: 14px system-ui, sans-serif;
    gap: 6px;
    justify-content: center;
    min-height: 44px;
    min-width: 0;
    padding: 8px 6px;
  }

  .oznaka button:hover {
    background: #fffdf8;
  }

  .oznaka [data-oznaka="lista"][aria-pressed="true"] {
    background: #f2df9e;
    color: #594510;
  }

  .oznaka [data-oznaka="lista"][aria-pressed="true"] svg {
    fill: #f2b705;
  }

  .oznaka [data-oznaka="posetio"][aria-pressed="true"] {
    background: #355d48;
    color: #fff;
  }

  .clanovi {
    margin-top: 14px;
  }

  .clanovi h3 {
    font-size: 15px;
    margin: 0 0 6px;
  }

  .clanovi div {
    display: flex;
    gap: 8px;
    margin: 0 -16px;
    overflow-x: auto;
    padding: 3px 16px 6px;
  }

  .clanovi a {
    color: #333;
    flex: none;
    font-size: 13px;
    hyphens: auto;
    line-height: 1.25;
    overflow-wrap: break-word;
    text-decoration: none;
    width: 104px;
  }

  .clanovi .slicica {
    border-radius: 8px;
    height: 96px;
    margin-bottom: 4px;
  }

  .slicica {
    align-items: center;
    background: #ece9e1;
    display: flex;
    justify-content: center;
    overflow: hidden;
  }

  .slicica .fotografija {
    object-fit: cover;
    object-position: 50% 15%;
  }

  .slicica img:not(.fotografija) {
    height: auto;
    max-height: 100%;
    width: auto;
  }

  .natpis {
    color: #444;
    font-size: 14px;
    margin-top: 10px;
  }

  .natpis summary {
    color: var(--boja);
    cursor: pointer;
    line-height: 36px;
    list-style: none;
  }

  .sadrzaj > .natpis + p {
    margin-top: 0;
  }

  .natpis summary::-webkit-details-marker {
    display: none;
  }

  .natpis summary::before {
    border-color: transparent transparent transparent currentColor;
    border-style: solid;
    border-width: 5px 0 5px 8px;
    box-sizing: border-box;
    content: '';
    display: inline-block;
    height: 10px;
    margin: 0 8px 0 2px;
    width: 10px;
  }

  .natpis[open] > summary::before {
    transform: rotate(90deg);
  }

  .natpis[aria-busy="true"] > summary::before {
    animation: okret 0.8s linear infinite;
    border: 2px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
  }

  @keyframes okret {
    to { transform: rotate(1turn); }
  }

  .natpis p {
    margin: 0;
    white-space: pre-line;
  }

  .akcije #ruta[aria-pressed="true"] {
    background: #f3e1dc;
  }

  .akcije #ruta::before {
    content: '+';
    display: inline-block;
    width: 1em;
  }

  .akcije #ruta[aria-pressed="true"]::before {
    content: '✓';
  }
`

// Mapa se pri otvaranju pomeri, pa brz drugi dodir na ikonicu padne pored nje i zatvorio bi tek otvoren prozor.
const zastitaOdZatvaranja = 700

const pokaziNaMapi = (marker, panel) => {
  const velicina = mapa.getSize()
  const okvir = panel.getBoundingClientRect()
  const cilj = okvir.left > 0
    ? L.point((velicina.x + okvir.right) / 2, velicina.y / 2)
    : L.point(velicina.x / 2, (velicina.y - okvir.height) / 2 + 25)
  const tacka = mapa.latLngToContainerPoint(marker.dajPoziciju())
  mapa.panBy(unutarGranica(tacka.subtract(cilj)))
}

const unutarGranica = pomeraj => {
  const granice = mapa.options.maxBounds
  const zum = mapa.getZoom()
  const min = mapa.project(granice.getNorthWest(), zum)
  const max = mapa.project(granice.getSouthEast(), zum)
  const pogled = mapa.getPixelBounds()
  const ogranici = (vrednost, najmanje, najvise) => najmanje > najvise
    ? Math.round((najmanje + najvise) / 2)
    : Math.min(Math.max(vrednost, najmanje), najvise)
  return L.point(
    ogranici(pomeraj.x, min.x - pogled.min.x, max.x - pogled.max.x),
    ogranici(pomeraj.y, min.y - pogled.min.y, max.y - pogled.max.y),
  )
}

const ikonicaReda = (crtez, klasa = '') => `<svg class="${klasa}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${crtez}</svg>`
const kucica = ikonicaReda('<path d="M3.5 11.5 12 4.5l8.5 7M6 9.5V19.5h12V9.5M10 19.5v-5h4v5"/>')
const osoba = ikonicaReda('<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/>')
const strelica = ikonicaReda('<path d="m9 5 7 7-7 7"/>')
const ciodaSaUpitnikom = ikonicaReda('<path d="M12 22s-7.5-6.4-7.5-12.3a7.5 7.5 0 0 1 15 0C19.5 15.6 12 22 12 22Z"/><path d="M9.9 8.2a2.1 2.1 0 1 1 3.1 1.9c-.7.4-1 .8-1 1.5M12 14v.01"/>', 'cioda')

/** Većina korisnika nikad ne otvori natpis, pa se tekstovi preuzimaju tek uz prvi otvoren.
 * @param {string} putanja */
const praviNatpise = putanja => {
  /** @type {Record<string, string>} */
  let tekstovi = {}
  /** @type {Promise<void> | undefined} */
  let preuzimanje
  return {
    /** @param {string} id */
    daj: id => tekstovi[id],
    preuzmi: () => preuzimanje ??= ucitajPaket(putanja)
      .then(preuzeti => { tekstovi = preuzeti })
      .catch(greska => {
        preuzimanje = undefined
        console.error(greska)
      }),
  }
}
const izvorniNatpisi = praviNatpise('data/natpisi.json')
const prevedeniNatpisi = praviNatpise('data/prevodi-ru-natpisi.json')

/** @param {Pick<import('../../data/tipovi').Spomenik, 'id' | 'natpis'>} spomen */
const izvorniNatpis = ({id, natpis}) => natpis === true ? izvorniNatpisi.daj(id) : natpis

const najuziOkvir = 4 / 3
/** Koliki deo širine položene slike sme da ostane van okvira da bi ga popunila; šira se vidi cela. */
const najviseSkriveno = 0.15

export default class Detalji extends HTMLElement {
  constructor() {
    super()
    this.panel = document.createElement('section')
    this.panel.id = 'panel'
    this.panel.hidden = true

    this.otvorenU = 0
    this.posvete = {}
    /** @type {Map<string, any>} */
    this.stavke = new Map()
    /** @type {Map<string, import('../../data/tipovi').Spomenik[]>} */
    this.clanovi = new Map()
    /** @type {{id: string, skrol: {gore: number, levo: number}} | undefined} */
    this.napustenaCelina = undefined
    /** Prozor celine iz kog je otvoren prikazani deo; Escape vraća na njega, zajedno sa dugmetom za rutu.
     * @type {{marker: import('../klase/Marker').default, izRute?: boolean} | undefined} */
    this.celinaZaPovratak = undefined

    this.attachShadow({mode: 'open'})
    this.uvecanaSlika = new UvecanaSlika()
    this.shadowRoot.append(style, this.panel, this.uvecanaSlika)
    upravljajPanelom(this.panel, () => this.vratiNaCelinu(),
      () => nazivSpomenika(this.marker?.spomen || {}), () => mapa.getContainer())

    mapa.on('izbor', ({marker, izRute, izvor}) => marker ? this.prikazi(marker, izRute, izvor !== 'jezik') : this.sakrij(izvor !== 'istorija'))
    mapa.on('click', () => this.marker && performance.now() - this.otvorenU > zastitaOdZatvaranja && mapa.fire('izbor', {marker: null}))
    promene.addEventListener('promena', () => this.marker && this.osveziOznake())
    promeneRute.addEventListener('promena', () => this.marker && this.osveziRutu())
    this.panel.addEventListener('click', e => {
      if (/** @type {HTMLElement} */ (e.target).closest('.opis button')) this.otvoriOpis(!this.opisOtvoren())
    })
    this.panel.addEventListener('click', e => {
      const autor = /** @type {HTMLElement} */ (e.target).closest('[data-autor]')
      if (!autor || !obicanKlik(e)) return
      e.preventDefault()
      mapa.fire('otvoriAutora', {ime: autor.dataset.autor})
    })
    this.panel.addEventListener('click', e => {
      const spomenik = /** @type {HTMLElement} */ (e.target).closest('[data-spomenik]')
      if (!spomenik || !obicanKlik(e)) return
      e.preventDefault()
      const prethodni = {marker: this.marker, izRute: this.izRute}
      const {marker} = this.stavke.get(spomenik.dataset.spomenik)
      this.predji({marker})
      if (marker.spomen.celina === prethodni.marker.spomen.id) this.celinaZaPovratak = prethodni
    })
  }

  /** Escape sa dela vraća na celinu, a prozor ne zatvara: to rade × i dodir mape. */
  vratiNaCelinu() {
    const celina = this.celinaZaPovratak || this.stavke.get(this.marker?.spomen.celina)
    if (celina) this.predji({marker: celina.marker, izRute: celina.izRute})
  }

  /** Novi sadržaj uklanja kliknuti link, pa bez fokusa na prozoru Escape ne bi stigao do njega.
   * @param {{marker: import('../klase/Marker').default, izRute?: boolean}} izbor */
  predji({marker, izRute}) {
    mapa.fire('izbor', {marker, izRute, izvor: 'link'})
    this.panel.setAttribute('aria-label', nazivSpomenika(marker.spomen))
    this.panel.focus({preventScroll: true})
  }

  dajSkrol() {
    return {gore: this.panel.scrollTop, levo: this.panel.querySelector('.clanovi div')?.scrollLeft ?? 0}
  }

  vratiSkrol({gore, levo}) {
    this.panel.scrollTop = gore
    const red = this.panel.querySelector('.clanovi div')
    if (red) red.scrollLeft = levo
  }

  /** @param {boolean} [pomeriMapu] posle promene jezika mapa ostaje gde je bila */
  prikazi(marker, izRute, pomeriMapu = true) {
    const prethodni = this.marker?.spomen
    if (prethodni && this.clanovi.has(prethodni.id)) this.napustenaCelina = {id: prethodni.id, skrol: this.dajSkrol()}
    // povratak sa spomenika na njegovu celinu nastavlja red spomenika tamo gde je stao
    const povratak = prethodni?.celina === marker.spomen.id && this.napustenaCelina?.id === marker.spomen.id
    this.celinaZaPovratak = undefined
    this.marker = marker
    this.otvorenU = performance.now()
    this.izRute = izRute
    this.prikazanaSlika = null
    this.iscrtaj()
    this.panel.hidden = false
    this.oznaciCeoOpis()
    this.vratiSkrol(povratak ? this.napustenaCelina.skrol : {gore: 0, levo: 0})
    const hash = `#${encodeURIComponent(marker.spomen.id)}`
    if (location.hash !== hash) history.replaceState(null, '', hash)
    if (pomeriMapu) pokaziNaMapi(marker, this.panel)
  }

  // dopuna podataka ne zatvara opis i natpis koje je korisnik već otvorio
  osvezi() {
    if (!this.marker || this.panel.hidden) return
    const skrol = this.dajSkrol()
    const opisOtvoren = this.opisOtvoren()
    const otvoreniNatpisi = ['.natpis', '.izvorni'].filter(natpis => this.panel.querySelector(natpis)?.hasAttribute('open'))
    this.iscrtaj()
    this.oznaciCeoOpis()
    this.otvoriOpis(opisOtvoren)
    otvoreniNatpisi.forEach(natpis => this.panel.querySelector(natpis)?.setAttribute('open', ''))
    this.vratiSkrol(skrol)
  }

  opisOtvoren() {
    return this.panel.querySelector('.opis button')?.getAttribute('aria-expanded') === 'true'
  }

  otvoriOpis(otvoren) {
    this.panel.querySelector('.opis button')?.setAttribute('aria-expanded', String(otvoren))
  }

  iscrtaj() {
    const spomen = this.marker.spomen
    const izRute = this.izRute
    const vise = clanakSpomenika(spomen, jezik)

    const naziv = escapeHtml(nazivSpomenika(spomen))
    const mesto = escapeHtml(prikazMesta(spomen))
    this.panel.innerHTML = `
      ${izRute ? `<button id="nazad">‹ ${t('trenutnaRuta')}</button>` : ''}
      <header>
        <p class="vrsta">${t(spomen.vrsta)}</p>
        <h2>
          <span class="ime">${naziv || mesto}</span>
          ${spomen.stanje ? `<span class="stanje ${upozoriNaStanje(spomen.stanje) ? 'upozorenje' : ''}">${upozoriNaStanje(spomen.stanje) ? '⚠ ' : ''}${naziviStanja[spomen.stanje]}${spomen.stanjeGodina ? ` (${t('podatakIz', spomen.stanjeGodina)})` : ''}</span>` : ''}
          ${vise ? `<a href="${escapeHtml(vise)}" target="_blank" class="vise">${t('vise')} ›</a>` : ''}
        </h2>
        <button id="zatvori" title="${t('zatvori')}">×</button>
      </header>
      <div class="sadrzaj">
        <p class="mesto">${kucica}${[naziv ? mesto : '', escapeHtml(nazivDrzave(spomen.drzava || ''))].filter(Boolean).join(', ')}${spomen.godina ? ` · ${escapeHtml(prevod('spomenici', spomen.id)?.godina || spomen.godina)}` : ''}</p>
        ${this.redoviPodataka(spomen).map(red => `<p class="podaci">${red}</p>`).join('')}
        <p class="akcije">
          <a href="${escapeHtml(mestoUrl(spomen))}" target="_blank" class="glavna ikona"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-6.5-5.8-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 15.2 12 21 12 21Z" stroke-linejoin="round"/><circle cx="12" cy="9.8" r="2.3"/></svg>${t('mesto')}</a>
          ${spomen.bezLokacije ? '' : '<button id="ruta"></button>'}
        </p>
        ${this.praviSliku(spomen)}
        <p class="poseta">
          <span class="oznaka" role="group" aria-label="${t('mojaPoseta')}">
            <button data-oznaka="lista"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3.1 14.41 9.28 21.04 9.66 15.9 13.87 17.58 20.29 12 16.7 6.42 20.29 8.1 13.87 2.96 9.66 9.59 9.28Z" stroke-linejoin="round"/></svg>${t('lista')}</button>
            <button data-oznaka="posetio"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6" stroke-linecap="round" stroke-linejoin="round"/></svg>${t('posetio')}</button>
          </span>
        </p>
        ${this.praviClanove(spomen)}
        ${this.praviNatpis(spomen)}
        <p><button id="dopuna">${t('dopuniPodatke')}</button></p>
      </div>
    `
    this.panel.querySelector('#zatvori').addEventListener('click', () => mapa.fire('izbor', {marker: null}))
    this.panel.querySelector('#dopuna').addEventListener('click', () => {
      location.href = prijavaUrl(spomen)
    })
    this.panel.querySelectorAll('.natpis').forEach(natpis => natpis.addEventListener('toggle', () => this.ucitajNatpis(/** @type {HTMLDetailsElement} */ (natpis))))
    this.poveziSliku()
    this.panel.querySelector('#nazad')?.addEventListener('click', () => mapa.fire('otvoriRutu'))
    this.panel.querySelectorAll('[data-oznaka]').forEach(dugme => dugme.addEventListener('click', () =>
      postaviOznaku(spomen.id, dajOznaku(spomen.id) === dugme.dataset.oznaka ? null : dugme.dataset.oznaka)
    ))
    this.panel.querySelector('#ruta')?.addEventListener('click', () =>
      uRuti(spomen.id) ? ukloniIzRute(spomen.id) : dodajURutu(spomen.id)
    )
    this.osveziOznake()
    this.osveziRutu()
  }

  /** Uz prevod je u zasebnom, zatvorenom delu i original.
   * @param {import('../../data/tipovi').Spomenik} spomen */
  praviNatpis(spomen) {
    if (!spomen.natpis) return ''
    const izvorni = escapeHtml(izvorniNatpis(spomen) || '')
    if (jezik !== 'ru') return `<details class="natpis"><summary>${t('natpis')}</summary><p>${izvorni}</p></details>`
    return `<details class="natpis"><summary>${t('natpis')}</summary><p>${escapeHtml(prevedeniNatpisi.daj(spomen.id) || '')}</p>
      <details class="natpis izvorni"><summary>${t('izvorniNatpis')}</summary><p lang="">${izvorni}</p></details></details>`
  }

  /** @param {HTMLDetailsElement} natpis */
  async ucitajNatpis(natpis) {
    const {spomen} = this.marker
    const tekst = natpis.querySelector('p')
    const ucitan = tekst.textContent && tekst.textContent !== t('natpisNedostupan')
    if (!natpis.open || ucitan) return
    tekst.textContent = ''
    natpis.setAttribute('aria-busy', 'true')
    if (jezik === 'ru' && !natpis.matches('.izvorni')) {
      await prevedeniNatpisi.preuzmi()
      tekst.textContent = prevedeniNatpisi.daj(spomen.id)
    }
    // bez prevoda se odmah prikazuje original
    if (!tekst.textContent) {
      if (!izvorniNatpis(spomen)) await izvorniNatpisi.preuzmi()
      tekst.textContent = izvorniNatpis(spomen) || t('natpisNedostupan')
    }
    natpis.removeAttribute('aria-busy')
  }

  praviSliku(spomen) {
    const slike = slikeSpomenika(spomen)
    if (!slike.length) return ''
    const izabrana = this.indeksSlike(slike)
    const {slika, odnos} = slike[izabrana]
    const potpis = potpisSlike(slike[izabrana])
    // okvir prati najvišu sliku, da se prozor ne pomera pri prebacivanju; potpis prati ivicu prikazane
    const odnosi = slike.map(({odnos}) => Number(odnos)).filter(odnos => odnos > 0)
    const odnosOkvira = Math.max(Math.min(...odnosi), najuziOkvir)
    const odnosSlike = Number(odnos) || 1
    const popunjena = odnosSlike > odnosOkvira && 1 - odnosOkvira / odnosSlike <= najviseSkriveno
    return `
      <figure class="slika${popunjena ? ' popunjena' : ''}" ${odnosi.length ? `style="aspect-ratio: ${Math.min(...odnosi)}; --odnos: ${popunjena ? odnosOkvira : odnosSlike}"` : ''}>
        <button id="uvecaj" aria-label="${t('uvecajSliku')}"><img src="${escapeHtml(slika)}" alt="" onerror="${slike.length > 1 ? 'this.hidden = true' : "this.closest('figure').remove()"}"></button>
        ${prekidacSlika(slike, izabrana)}
        ${potpis ? `<figcaption>${potpis}</figcaption>` : ''}
      </figure>
    `
  }

  /** Dok korisnik ne izabere sliku, prikazuje se najnovija, da putnik zna šta ga čeka.
   * @param {ReturnType<typeof slikeSpomenika>} slike */
  indeksSlike(slike) {
    const izabrana = slike.findIndex(({slika}) => slika === this.prikazanaSlika)
    return izabrana < 0 ? slike.length - 1 : izabrana
  }

  poveziSliku() {
    const spomen = this.marker.spomen
    const slike = slikeSpomenika(spomen)
    this.panel.querySelector('#uvecaj')?.addEventListener('click', () => this.uvecanaSlika.prikazi({
      slike, izabrana: this.indeksSlike(slike), naziv: nazivSpomenika(spomen),
    }))
    this.panel.querySelectorAll('[data-slika]').forEach(dugme => dugme.addEventListener('click', () => {
      this.prikazanaSlika = slike[Number(dugme.dataset.slika)].slika
      this.panel.querySelector('.slika').outerHTML = this.praviSliku(spomen)
      this.poveziSliku()
      this.panel.querySelector(`[data-slika="${dugme.dataset.slika}"]`).focus({preventScroll: true})
    }))
  }

  praviAutore(spomen) {
    const autori = autoriSpomenika(spomen)
    if (!autori.length) return ''
    const imena = autori.map(ime =>
      `<a href="${escapeHtml(adresaAutora(ime))}" data-autor="${escapeHtml(ime)}">${escapeHtml(imeAutora(ime))}</a>`).join(' & ')
    return `${osoba}${t(autori.length > 1 ? 'autori' : 'grupaAutor')}: ${imena}`
  }

  postaviStavke(stavke) {
    this.stavke = new Map(stavke.map(stavka => [stavka.spomenik.id, stavka]))
    this.clanovi = new Map()
    stavke.forEach(({spomenik}) => {
      if (!spomenik.celina) return
      if (!this.clanovi.has(spomenik.celina)) this.clanovi.set(spomenik.celina, [])
      this.clanovi.get(spomenik.celina).push(spomenik)
    })
    this.clanovi.forEach(spomenici => spomenici.sort(poOceni))
    this.osvezi()
  }

  linkSpomenika(spomen, sadrzaj, klasa = '') {
    return `<a href="#${encodeURIComponent(spomen.id)}" data-spomenik="${escapeHtml(spomen.id)}" class="${klasa}">${sadrzaj}</a>`
  }

  /** @param {Pick<import('../../data/tipovi').Spomenik, 'slika' | 'vrsta'>} spomen */
  slicicaSpomenika({slika, vrsta}) {
    return `<span class="slicica">${slika ? `<img class="fotografija" src="${escapeHtml(malaSlika(slika))}" alt="" loading="lazy">` : znakVrste(vrsta)}</span>`
  }

  /** @param {Pick<import('../../data/tipovi').Spomenik, 'celina'>} spomen */
  praviCelinu({celina}) {
    const spomenik = celina && this.stavke.get(celina)?.spomenik
    if (!spomenik) return ''
    const naziv = escapeHtml(nazivSpomenika(spomenik) || prikazMesta(spomenik))
    return this.linkSpomenika(spomenik, `${this.slicicaSpomenika(spomenik)}<span class="opis-celine">${t('deoCeline')} <b>${naziv}</b></span>${strelica}`, 'celina')
  }

  /** @param {Pick<import('../../data/tipovi').Spomenik, 'id'>} spomen */
  praviClanove({id}) {
    const spomenici = this.clanovi.get(id)
    if (!spomenici) return ''
    const kartice = spomenici.map(spomenik => this.linkSpomenika(spomenik, `
      ${this.slicicaSpomenika(spomenik)}
      ${escapeHtml(nazivSpomenika(spomenik))}`))
    return `<section class="clanovi"><h3>${t('uCelini')}</h3><div>${kartice.join('')}</div></section>`
  }

  postaviPosvete(posvete) {
    this.posvete = posvete
    this.osveziPodatke()
  }

  /** Opis bez prevoda se ne prikazuje, da posetilac ne dobije tekst na jeziku koji nije izabrao.
   * @param {Pick<import('../../data/tipovi').Spomenik, 'id' | 'opis'>} spomen */
  opisSpomenika({id, opis}) {
    return prevod('opisi', id) || opis?.[jezik] || ''
  }

  oznaciCeoOpis() {
    const opis = this.panel.querySelector('.opis')
    const tekst = opis?.querySelector('.tekst')
    if (tekst && tekst.scrollHeight <= tekst.clientHeight + 1) opis.classList.add('ceo')
  }

  // do tačne lokacije vodi mapa, pa opis položaja pomaže samo uz približnu
  praviPolozaj({id, priblizno, polozaj: domaci}) {
    if (!priblizno) return ''
    const polozaj = prevod('spomenici', id)?.polozaj || domaci
    return ciodaSaUpitnikom + (polozaj ? `${escapeHtml(polozaj)} (${t('bezGeolokacije').toLocaleLowerCase()})` : t('bezPolozaja'))
  }

  redoviPodataka(spomen) {
    return [this.praviPolozaj(spomen), this.praviCelinu(spomen), this.praviAutore(spomen), this.praviPosvetu(spomen), this.praviOpis(spomen)].filter(Boolean)
  }

  osveziPodatke() {
    if (!this.marker) return
    const opisOtvoren = this.opisOtvoren()
    this.panel.querySelectorAll('.podaci').forEach(red => red.remove())
    this.panel.querySelector('.mesto').after(...this.redoviPodataka(this.marker.spomen).map(html => {
      const red = document.createElement('p')
      red.className = 'podaci'
      red.innerHTML = html
      return red
    }))
    this.oznaciCeoOpis()
    this.otvoriOpis(opisOtvoren)
  }

  adresaPosvete(q) {
    const p = this.posvete[q]
    return p && bezbedanLink(jezik !== 'sh' && p.wikiEn || p.wiki)
  }

  nazivPosvete(q) {
    const {naziv} = this.posvete[q]
    return escapeHtml(prevod('posvete', q) || jezik === 'en' && naziv.en || naziv.sh)
  }

  linkPosvete(q, tekst) {
    const link = this.adresaPosvete(q)
    return link ? `<a href="${escapeHtml(link)}" target="_blank">${tekst}</a>` : tekst
  }

  /** Uz opis nema reda „Posvećeno“: prva rečenica opisa kaže kome je spomenik posvećen, sa zvanjem i linkom.
   * @param {Pick<import('../../data/tipovi').Spomenik, 'id' | 'posveta' | 'opis'>} spomen */
  praviPosvetu(spomen) {
    if (this.opisSpomenika(spomen)) return ''
    const posveta = prevod('spomenici', spomen.id)?.posveta || spomen.posveta || []
    if (typeof posveta === 'string') return posveta.trim() ? `${t('posveta')}: ${escapeHtml(posveta.trim())}` : ''
    const poznate = posveta.filter(q => this.posvete[q])
    const sviHeroji = poznate.length > 1 && poznate.every(q => this.posvete[q].heroj)
    const linkovi = poznate.map(q => (this.posvete[q].heroj && !sviHeroji ? `${t('narodniHeroj')} ` : '') + this.linkPosvete(q, this.nazivPosvete(q))).join(', ')
    return linkovi ? `${t('posveta')}: ${sviHeroji ? `${t('narodniHeroji')} ` : ''}${linkovi}` : ''
  }

  /** @param {Pick<import('../../data/tipovi').Spomenik, 'id' | 'opis'>} spomen */
  praviOpis(spomen) {
    const opis = this.opisSpomenika(spomen)
    if (!opis) return ''
    const tekst = escapeHtml(opis).replace(/\[([^\]]+)\]\(([\w-]+)\)/g, (_, deo, q) => this.linkPosvete(q, deo))
    return `<span class="opis"><span class="tekst">${tekst}</span><button aria-label="${t('ceoOpis')}" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></span>`
  }

  sakrij(upisiAdresu = true) {
    if (!this.marker) return
    if (upisiAdresu) {
      if (this.izRute) history.replaceState({...history.state, izRute: true}, '')
      upisiTuruUAdresu(true)
    }
    this.marker = null
    this.panel.hidden = true
  }

  osveziOznake() {
    this.panel.querySelectorAll('[data-oznaka]').forEach(dugme =>
      dugme.setAttribute('aria-pressed', String(dajOznaku(this.marker.spomen.id) === dugme.dataset.oznaka))
    )
  }

  osveziRutu() {
    const dugme = this.panel.querySelector('#ruta')
    if (!dugme) return
    const dodat = uRuti(this.marker.spomen.id)
    dugme.setAttribute('aria-pressed', String(dodat))
    dugme.textContent = t(dodat ? 'vecURuti' : 'dodajURutu')
  }

}

customElements.define('detalji-spomenika', Detalji)
