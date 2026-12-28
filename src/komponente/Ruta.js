// @ts-check
import {mapa} from '../klase/mapa.js'
import {navigacijaIkonica} from '../utils/ikonice.js'
import {stilZaglavlja, stilPanela, upravljajPanelom} from '../utils/ui.js'
import {naziviStanja, nazivSpomenika, malaSlika, navigacijaUrl, bezbedanLink, prikazMesta} from '../utils/helpers.js'
import {t, jezik, nazivDrzave} from '../utils/jezik.js'
import {dajRutu, dajNaziv, dajWiki, dajTuruId, postaviRutu, izaberiTuru, ukloniIzRute, pomeri, promeneRute} from '../utils/ruta.js'
import {sastaviTure} from '../utils/ture.js'
import {razresiVrste} from '../utils/vaznost.js'
import {ucitajIzSkladista, sacuvajUSkladiste} from '../utils/skladiste.js'
import IzborVrsta from './IzborVrsta.js'

const najviseZaGoogle = 10
const najmanjeStanica = 3
const grupeSpiska = ['Slovenia', 'Croatia', 'Bosnia and Herzegovina', 'Montenegro', 'Serbia', 'Vojvodina', 'Kosovo', 'Macedonia']
const siroko = matchMedia('(min-width: 600px)')
const kljucVrsta = 'spomenici-prag-tura' // naziv iz vremena praga, da se zadrži raniji izbor korisnika

const style = document.createElement('style')
style.textContent = `
  ${stilZaglavlja}
  ${stilPanela}
  :host {
    font: 16px system-ui, sans-serif;
  }

  [hidden] {
    display: none !important;
  }

  #dugme {
    background: var(--boja);
    border: none;
    border-radius: 22px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
    color: #fff;
    cursor: pointer;
    font: inherit;
    margin-right: 8px;
    min-height: 44px;
    padding: 0 16px;
  }

  #panel {
    background: #fffdf8;
    max-height: 65%;
    overflow-y: auto;
    z-index: 1000;
  }

  @media (min-width: 600px) {
    #panel {
      border-radius: 12px;
      bottom: calc(var(--visina-slajdera) + var(--dno) + 60px);
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      left: auto;
      max-height: calc(100% - var(--visina-slajdera) - var(--dno) - 130px);
      right: 10px;
      width: 360px;
    }
  }

  button {
    cursor: pointer;
    font: inherit;
  }

  header {
    background: var(--boja);
    display: flex;
    padding-left: 4px;
    position: sticky;
    top: 0;
    z-index: 1;
  }

  .kartice {
    display: flex;
    flex: 1;
  }

  .kartice button {
    background: none;
    border: none;
    border-bottom: 3px solid transparent;
    color: rgba(255, 255, 255, 0.75);
    min-height: 48px;
    padding: 0 12px;
  }

  .kartice [aria-selected="true"] {
    border-bottom-color: #fff;
    color: #fff;
  }

  #zatvori {
    align-self: center;
    background: none;
    border: none;
    color: #fff;
    font-size: 28px;
    height: 44px;
    width: 44px;
  }

  ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  li {
    align-items: center;
    border-bottom: 1px solid #eee;
    display: flex;
    padding-left: 16px;
  }

  li button {
    background: none;
    border: none;
    color: #555;
    flex: none;
    height: 44px;
    width: 44px;
  }

  li button:disabled {
    opacity: 0.25;
  }

  .navigacija {
    align-items: center;
    color: var(--boja);
    display: inline-flex;
    flex: none;
    height: 44px;
    justify-content: center;
    width: 44px;
  }

  .navigacija svg {
    height: 22px;
    width: 22px;
  }

  .navigacija:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: -3px;
  }

  .broj {
    color: var(--boja);
    flex: none;
    font-weight: bold;
    min-width: 28px;
  }

  li .naziv {
    color: inherit;
    flex: 1;
    height: auto;
    min-width: 0;
    padding: 10px 0;
    text-align: left;
    width: auto;
  }

  .opis {
    color: #666;
    display: block;
    font-size: 14px;
  }

  li .tura {
    align-items: center;
    display: flex;
    gap: 12px;
    padding: 12px 16px 12px 0;
  }

  .tura img {
    border-radius: 8px;
    flex: none;
    height: 64px;
    object-fit: cover;
    width: 64px;
  }

  .tura .tekst {
    min-width: 0;
  }

  .tura .ime {
    color: #222;
    font-weight: 600;
  }

  .tura .opis {
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    display: -webkit-box;
    overflow: hidden;
  }

  .alati {
    display: flex;
    margin: 0;
    padding: 0 4px;
  }

  .alati button {
    background: none;
    border: none;
    color: var(--boja);
    min-height: 44px;
    padding: 0 12px;
    text-decoration: underline;
  }

  #isprazni {
    margin-left: auto;
  }

  .alati #nazad {
    text-decoration: none;
  }

  #naslov-rute {
    margin: 0;
    padding: 0 16px 12px;
  }

  #stanice {
    border-top: 1px solid #eee;
  }

  .uvod {
    margin: 0;
    padding: 16px;
  }

  footer {
    background: #fffdf8;
    border-top: 1px solid #ddd;
    bottom: 0;
    padding: 12px 16px calc(12px + var(--dno));
    position: sticky;
  }

  .glavna {
    background: var(--boja);
    border-radius: 20px;
    box-sizing: border-box;
    color: #fff;
    display: block;
    padding: 10px 14px;
    text-align: center;
    text-decoration: none;
  }

  .napomena {
    color: #666;
    font-size: 14px;
    margin: 8px 0 0;
  }

  #ture {
    padding-bottom: var(--dno);
  }

  #spisak-tura h3 {
    color: #666;
    font-size: 13px;
    font-weight: normal;
    letter-spacing: 0.04em;
    margin: 14px 16px 6px;
    text-transform: uppercase;
  }

  #vrste-ture {
    align-items: flex-start;
    border-bottom: 1px solid #eee;
    display: flex;
    gap: 12px;
    padding: 12px 16px;
  }

  #vrste-ture span {
    flex: none;
    font-size: 14px;
    line-height: 44px;
  }

  #vrste-ture izbor-vrsta {
    flex: 1;
    min-width: 0;
  }
`

const googleUrl = spomenici => {
  const stanice = spomenici.slice(0, najviseZaGoogle).map(({koordinate: {lat, lng}}) => `${lat},${lng}`)
  const parametri = new URLSearchParams({api: '1', destination: stanice.pop()})
  if (stanice.length) parametri.set('waypoints', stanice.join('|'))
  return `https://www.google.com/maps/dir/?${parametri}`
}

const najkraciRedosled = (polaziste, tacke) => {
  const tacka = i => i < 0 ? polaziste : tacke[i]
  const d = (i, j) => j === undefined ? 0 : tacka(i).distanceTo(tacka(j))
  const ostale = tacke.map((_, i) => i)
  const put = [-1]
  const cos = Math.cos(polaziste.lat * Math.PI / 180)
  const pozicije = [polaziste, ...tacke].map(p => [(p.lng - polaziste.lng) * cos, p.lat - polaziste.lat])
  while (ostale.length) {
    const [x, y] = pozicije[put[put.length - 1] + 1]
    let najbliza = 0, najmanje = Infinity
    for (let i = 0; i < ostale.length; i++) {
      const [px, py] = pozicije[ostale[i] + 1]
      const rastojanje = (px - x) ** 2 + (py - y) ** 2
      if (rastojanje < najmanje) { najmanje = rastojanje; najbliza = i }
    }
    put.push(...ostale.splice(najbliza, 1))
  }

  let popravljeno = tacke.length <= 100
  while (popravljeno) {
    popravljeno = false
    for (let i = 1; i < put.length - 1; i++)
      for (let k = i + 1; k < put.length; k++) {
        const ustede = d(put[i - 1], put[i]) + d(put[k], put[k + 1]) - d(put[i - 1], put[k]) - d(put[i], put[k + 1])
        if (ustede > 1) {
          put.splice(i, k - i + 1, ...put.slice(i, k + 1).reverse())
          popravljeno = true
        }
      }
  }
  return put.slice(1)
}

const prevedi = naziv => naziv?.[jezik] ?? naziv

const otvoriStanicu = marker => mapa.fire('izbor', {marker, izRute: true})

const praviBroj = (marker, broj) => L
  .marker(marker.dajPoziciju(), {
    icon: L.divIcon({className: 'broj-stanice', html: broj, iconSize: [22, 22], iconAnchor: [-2, 20]}),
    zIndexOffset: 20000, // iznad svih slojeva iz slojSpomenika
  })
  .on('click', () => otvoriStanicu(marker))

export default class Ruta extends HTMLElement {
  constructor() {
    super()
    this.stavke = new Map()
    this.vrste = razresiVrste(ucitajIzSkladista(kljucVrsta))
    this.linija = L.polyline([], {className: 'linija-rute', weight: 3, dashArray: '6 8', interactive: false})
    this.brojevi = L.layerGroup().addTo(mapa)

    this.dugme = document.createElement('button')
    this.dugme.id = 'dugme'
    this.dugme.hidden = true
    this.dugme.addEventListener('click', () => this.otvori())

    this.panel = document.createElement('section')
    this.panel.id = 'panel'
    this.panel.hidden = true
    this.panel.innerHTML = `
      <header>
        <div class="kartice" role="tablist">
          <button role="tab" data-kartica="planer"></button>
          <button role="tab" data-kartica="ture">${t('predlozeneRute')}</button>
        </div>
        <button id="zatvori" title="${t('zatvori')}">×</button>
      </header>
      <div id="stalne-ture"></div>
      <div id="vrste-ture"><span>${t('prikaziVrste')}</span></div>
      <div id="planer" role="tabpanel">
        <p class="uvod" id="prazna">${t('praznaRuta')}</p>
        <p class="alati">
          <button id="nazad">‹ ${t('predlozeneRute')}</button>
          <button id="redosled">${t('redosled')}</button>
          <button id="isprazni">${t('ukloniRutu')}</button>
        </p>
        <h2 id="naslov-rute"><span id="ime-rute"></span> <a id="wiki-rute" class="vise" target="_blank" rel="noopener" hidden>${t('vise')} ›</a></h2>
        <ol id="stanice"></ol>
        <footer>
          <a id="google" target="_blank" class="glavna">${t('googleMape')}</a>
          <p class="napomena" id="ogranicenje"></p>
        </footer>
      </div>
      <div id="ture" role="tabpanel">
        <div id="spisak-tura"></div>
      </div>
    `
    this.lista = this.panel.querySelector('#stanice')
    this.izborVrsta = new IzborVrsta()
    this.izborVrsta.postavi(this.vrste)
    this.izborVrsta.addEventListener('promena', e => this.postaviVrste(/** @type {CustomEvent} */ (e).detail))
    this.panel.querySelector('#vrste-ture').append(this.izborVrsta)
    this.panel.querySelector('#zatvori').addEventListener('click', () => this.panel.hidden = true)
    this.panel.querySelectorAll('[data-kartica]').forEach(kartica =>
      kartica.addEventListener('click', () => this.prikaziKarticu(kartica.dataset.kartica))
    )
    this.panel.querySelector('#nazad').addEventListener('click', () => this.prikaziKarticu('ture'))
    this.panel.querySelector('#redosled').addEventListener('click', () => this.poredjaj())
    this.panel.querySelector('#isprazni').addEventListener('click', () => {
      postaviRutu([])
      this.prikaziKarticu('ture')
    })

    this.attachShadow({mode: 'open'})
    this.shadowRoot.append(style, this.dugme, this.panel)
    upravljajPanelom(this.panel, () => this.panel.hidden = true, t('trenutnaRuta'), () => this.dugme)

    promeneRute.addEventListener('promena', () => this.prikazi())
    mapa.on('izbor', ({marker, izvor}) => (izvor === 'najblizi' || marker && !siroko.matches) && (this.panel.hidden = true))
    mapa.on('otvoriRutu', () => this.otvori())
    mapa.on('pozicija', ({latlng}) => {
      const prvaPozicija = !this.pozicija
      this.pozicija = latlng
      if (prvaPozicija && dajTuruId()) postaviRutu(this.usmeri(dajRutu()))
    })
  }

  postaviVrste(vrste) {
    this.vrste = vrste
    sacuvajUSkladiste(kljucVrsta, JSON.stringify(vrste))
    this.izborVrsta.postavi(vrste)
    this.osveziTure()
  }

  postavi(stavke, ture, potpuni = true) {
    this.stavke = new Map(stavke.map(stavka => [stavka.spomenik.id, stavka]))
    this.definicije = ture
    this.potpuniPodaci = potpuni
    this.osveziTure()
  }

  osveziTure() {
    this.spisakZastareo = true
    if (!this.panel.hidden && this.kartica === 'ture') this.osveziSpisakTura()
    const definicija = this.definicije.find(d => d.id === dajTuruId())
    if (definicija && this.potpuniPodaci) {
      const [aktivna] = sastaviTure([definicija], this.spomenici(), this.vrste)
      izaberiTuru({...aktivna, spomenici: this.redosledTure(aktivna.spomenici)})
    }
    this.prikazi()
  }

  spomenici() {
    return [...this.stavke.values()].map(s => s.spomenik)
  }

  osveziSpisakTura() {
    this.spisakZastareo = false
    const ture = sastaviTure(this.definicije, this.spomenici(), this.vrste)
    this.prikaziSpisakTura(ture.filter(tura => tura.spomenici.length >= najmanjeStanica))
  }

  prikaziSpisakTura(ponudjene) {
    const iskorisceneSlike = new Set()
    const definicije = new Map(this.definicije.map(d => [d.id, d]))
    const grupe = new Map(this.definicije.map(d => [d.id, d.grupa ?? d.oblast.drzave[0]]))
    const stalna = tura => Boolean(definicije.get(tura.id).prag)
    const spisak = clanovi => {
      const ol = document.createElement('ol')
      ol.append(...clanovi.map(tura => this.praviTuru(tura, iskorisceneSlike)))
      return ol
    }
    const naslov = tekst => Object.assign(document.createElement('h3'), {textContent: tekst})
    const poDrzavama = grupeSpiska.flatMap(drzava => {
      const uDrzavi = ponudjene.filter(tura => !stalna(tura) && grupe.get(tura.id) === drzava)
      const gradovi = uDrzavi.filter(tura => definicije.get(tura.id).oblast.mesta)
      return uDrzavi.length ? [naslov(nazivDrzave(drzava)), spisak([...uDrzavi.filter(tura => !gradovi.includes(tura)), ...gradovi])] : []
    })
    this.panel.querySelector('#spisak-tura').replaceChildren(...poDrzavama)
    // stoje iznad izbora vrsta, jer on na njih ne utiče; prave se poslednje, da sliku prvo izaberu ture po državama
    const stalne = ponudjene.filter(stalna)
    this.panel.querySelector('#stalne-ture').replaceChildren(...stalne.length ? [spisak(stalne)] : [])
  }

  stanice() {
    return dajRutu().map(id => this.stavke.get(id)).filter(Boolean)
  }

  otvori() {
    if (!siroko.matches) mapa.fire('izbor', {marker: null})
    this.prikaziKarticu(dajNaziv() || this.stanice().length ? 'planer' : 'ture')
    this.panel.hidden = false
  }

  prikaziKarticu(kartica) {
    this.kartica = kartica
    if (kartica === 'ture' && this.spisakZastareo) this.osveziSpisakTura()
    this.osveziKartice()
    this.panel.scrollTop = 0
  }

  osveziKartice() {
    const stalanIzbor = this.definicije?.find(d => d.id === dajTuruId())?.prag
    this.panel.querySelector('#stalne-ture').hidden = this.kartica !== 'ture'
    this.panel.querySelector('#vrste-ture').hidden = this.kartica === 'planer' && (!dajTuruId() || Boolean(stalanIzbor))
    const broj = this.stanice().length
    this.panel.querySelectorAll('[data-kartica]').forEach(kartica => {
      const izabrana = kartica.dataset.kartica === this.kartica
      kartica.setAttribute('aria-selected', String(izabrana))
      this.panel.querySelector(`#${kartica.dataset.kartica}`).hidden = !izabrana
    })
    this.panel.querySelector('[data-kartica="planer"]').textContent = broj ? `${t('trenutnaRuta')} · ${broj}` : t('trenutnaRuta')
  }

  prikazi() {
    const stanice = this.stanice()
    const naziv = dajNaziv()
    this.dugme.hidden = false
    this.dugme.textContent = stanice.length ? `${t('trenutnaRuta')} · ${stanice.length}` : t(naziv ? 'trenutnaRuta' : 'izaberiTuru')
    this.osveziKartice()

    this.linija.setLatLngs(stanice.map(({marker}) => marker.dajPoziciju()))
    if (stanice.length > 1) this.linija.addTo(mapa)
    else this.linija.remove()
    this.brojevi.clearLayers()
    stanice.forEach(({marker}, i) => this.brojevi.addLayer(praviBroj(marker, i + 1)))

    this.lista.replaceChildren(...stanice.map((stavka, i) => this.praviRed(stavka, i, stanice.length)))
    const google = /** @type {HTMLAnchorElement} */ (this.panel.querySelector('#google'))
    google.href = googleUrl(stanice.map(({spomenik}) => spomenik))
    const ogranicenje = this.panel.querySelector('#ogranicenje')
    ogranicenje.hidden = stanice.length <= najviseZaGoogle
    ogranicenje.textContent = t('ogranicenje', najviseZaGoogle)
    this.panel.querySelector('#prazna').hidden = stanice.length > 0
    this.panel.querySelector('#prazna').innerHTML = t(dajTuruId() ? 'praznaAutomatskaTura' : 'praznaRuta')
    this.panel.querySelector('#ime-rute').textContent = prevedi(naziv)
    this.panel.querySelector('#naslov-rute').hidden = !naziv
    const wiki = /** @type {HTMLAnchorElement} */ (this.panel.querySelector('#wiki-rute'))
    const wikiLink = bezbedanLink(dajWiki())
    wiki.hidden = !wikiLink
    if (wikiLink) wiki.href = wikiLink
    else wiki.removeAttribute('href')
    this.panel.querySelector('#nazad').hidden = !naziv
    this.panel.querySelector('.alati').hidden = !naziv && !stanice.length
    this.panel.querySelector('footer').hidden = !stanice.length
    this.panel.querySelector('#redosled').hidden = stanice.length < 3 || Boolean(naziv)
  }

  praviRed({spomenik, marker}, i, ukupno) {
    const red = document.createElement('li')
    red.innerHTML = `
      <span class="broj"></span>
      <button class="naziv"><span class="ime"></span><span class="opis"></span></button>
      <a class="navigacija" target="_blank" rel="noopener">${navigacijaIkonica}</a>
      <button class="gore" title="${t('gore')}" ${i === 0 ? 'disabled' : ''}>↑</button>
      <button class="dole" title="${t('dole')}" ${i === ukupno - 1 ? 'disabled' : ''}>↓</button>
      <button class="ukloni" title="${t('ukloni')}">×</button>
    `
    const naziv = nazivSpomenika(spomenik)
    const mesto = prikazMesta(spomenik)
    const navigacija = /** @type {HTMLAnchorElement} */ (red.querySelector('.navigacija'))
    navigacija.href = navigacijaUrl(spomenik.koordinate)
    navigacija.title = `${t('navigacija')}: ${naziv || mesto}`
    navigacija.setAttribute('aria-label', navigacija.title)
    red.querySelector('.broj').textContent = i + 1
    red.querySelector('.ime').textContent = naziv || mesto
    red.querySelector('.opis').textContent = [naziv && mesto, naziviStanja[spomenik.stanje]].filter(Boolean).join(' · ')
    red.querySelector('.naziv').addEventListener('click', () => otvoriStanicu(marker))
    red.querySelector('.gore').addEventListener('click', () => pomeri(spomenik.id, -1))
    red.querySelector('.dole').addEventListener('click', () => pomeri(spomenik.id, 1))
    red.querySelector('.ukloni').addEventListener('click', () => ukloniIzRute(spomenik.id))
    return red
  }

  /** @param {import('../../data/tipovi').Tura} tura */
  praviTuru({id, naziv, spomenici, wiki}, iskorisceneSlike) {
    const red = document.createElement('li')
    red.innerHTML = '<button class="naziv tura"><span class="tekst"><span class="ime"></span><span class="opis"></span></span></button>'
    const clanovi = spomenici.map(id => this.stavke.get(id)?.spomenik).filter(Boolean)
    const mesta = [...new Set(clanovi.map(prikazMesta))]
    const slika = (clanovi.find(s => s.slika && !iskorisceneSlike.has(s.slika)) ?? clanovi.find(s => s.slika))?.slika
    iskorisceneSlike.add(slika)
    if (slika) red.querySelector('.tura').prepend(Object.assign(new Image(), {src: malaSlika(slika), alt: '', loading: 'lazy'}))
    red.querySelector('.ime').textContent = prevedi(naziv)
    const opisMesta = mesta.slice(0, 4).join(', ') + (mesta.length > 4 ? '…' : '')
    const samoIstaknuti = this.definicije.find(d => d.id === id)?.prag
    red.querySelector('.opis').textContent = samoIstaknuti ? t('opisIstaknutih') : t('stanice', clanovi.length) + (opisMesta ? `: ${opisMesta}` : '')
    red.querySelector('button').addEventListener('click', () => this.izaberi({id, naziv, spomenici, wiki}))
    return red
  }

  /**
   * @param {import('../../data/tipovi').Tura} tura
   * @param {boolean} [animiraj]
   */
  izaberi(tura, animiraj) {
    izaberiTuru({...tura, spomenici: this.redosledTure(tura.spomenici)})
    this.prikaziKarticu('planer')
    if (tura.spomenici.length) this.pokaziTuru(animiraj)
  }

  /** @param {string} id */
  otvoriTuru(id) {
    const definicija = this.definicije.find(d => d.id === id)
    if (!definicija) return
    mapa.fire('izbor', {marker: null})
    this.panel.hidden = false
    this.izaberi(sastaviTure([definicija], this.spomenici(), this.vrste)[0], false)
  }

  redosledTure(spomenici) {
    if (spomenici.length < 2) return spomenici
    const tacke = spomenici.map(id => this.stavke.get(id).marker.dajPoziciju())
    return this.usmeri([spomenici[0], ...najkraciRedosled(tacke[0], tacke.slice(1)).map(i => spomenici[i + 1])])
  }

  /** @param {boolean} [animiraj] */
  pokaziTuru(animiraj = true) {
    if (!siroko.matches) this.panel.hidden = true
    const desno = siroko.matches && !this.panel.hidden ? mapa.getSize().x - this.panel.getBoundingClientRect().left : 0
    const dole = mapa.getSize().y - this.dugme.getBoundingClientRect().top
    mapa.fitBounds(this.linija.getBounds(), {
      paddingTopLeft: [30, 80],
      paddingBottomRight: [desno + 30, dole + 20],
      maxZoom: 16,
      ...animiraj ? {} : {animate: false},
    })
  }

  usmeri(spomenici) {
    const pozicije = spomenici.map(id => this.stavke.get(id)?.marker.dajPoziciju()).filter(Boolean)
    if (!this.pozicija || pozicije.length < 2) return spomenici
    const [prva, poslednja] = [pozicije[0], pozicije[pozicije.length - 1]]
    return this.pozicija.distanceTo(poslednja) < this.pozicija.distanceTo(prva) ? [...spomenici].reverse() : spomenici
  }

  poredjaj() {
    const stanice = this.stanice()
    const tacke = stanice.map(({marker}) => marker.dajPoziciju())
    const redosled = this.pozicija
      ? najkraciRedosled(this.pozicija, tacke)
      : [0, ...najkraciRedosled(tacke[0], tacke.slice(1)).map(i => i + 1)]
    postaviRutu(redosled.map(i => stanice[i].spomenik.id))
  }
}

customElements.define('planer-rute', Ruta)
