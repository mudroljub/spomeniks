// @ts-check
import Filteri from './Filteri.js'
import SpisakBezLokacije from './SpisakBezLokacije.js'
import {mapa} from '../klase/mapa.js'
import {naziviIzOpisa, normalizuj} from '../utils/helpers.js'
import {t, domaciNazivDrzave} from '../utils/jezik.js'

const style = document.createElement('style')
style.textContent = `
  polje-pretraga {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    left: 10px;
    pointer-events: none;
    position: absolute;
    right: 10px;
    top: calc(10px + var(--vrh));
    z-index: 1;
  }

  polje-pretraga input {
    background: white;
    border: none;
    border-radius: 20px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
    flex: 1;
    font: 16px system-ui, sans-serif;
    height: 40px;
    min-width: 0;
    padding: 0 44px 0 14px;
  }

  polje-pretraga .dugme-filteri {
    align-items: center;
    background: none;
    border: none;
    border-radius: 50%;
    color: #333;
    cursor: pointer;
    display: flex;
    height: 36px;
    justify-content: center;
    padding: 0;
    position: absolute;
    right: 2px;
    top: 2px;
    width: 36px;
  }

  polje-pretraga :disabled {
    cursor: progress;
  }

  polje-pretraga .dugme-filteri:disabled {
    color: #aaa;
  }

  polje-pretraga .ucitava {
    animation: okret 0.8s linear infinite;
    border: 2px solid #ccc;
    border-radius: 50%;
    border-top-color: var(--boja);
    height: 16px;
    left: 14px;
    position: absolute;
    top: 10px;
    width: 16px;
  }

  polje-pretraga input:enabled + .ucitava {
    display: none;
  }

  @keyframes okret {
    to { transform: rotate(360deg); }
  }

  polje-pretraga .dugme-filteri svg {
    height: 22px;
    width: 22px;
  }

  polje-pretraga .dugme-filteri.aktivno {
    background: var(--boja);
    color: #fff;
  }

  polje-pretraga .broj-filtera {
    background: #fff;
    border: 1px solid var(--boja);
    border-radius: 8px;
    box-sizing: border-box;
    color: var(--boja);
    font: bold 11px/14px system-ui, sans-serif;
    min-width: 16px;
    padding: 0 3px;
    position: absolute;
    right: -4px;
    top: -4px;
  }

  polje-pretraga .rezultat {
    flex-basis: calc(100% - 104px);
    margin-left: 52px;
  }

  /* Prazan deo okvira propušta dodir do mape i dugmeta za jezik. */
  polje-pretraga > :not(.rezultat),
  polje-pretraga .rezultat > span {
    pointer-events: auto;
  }

  polje-pretraga .rezultat > span {
    background: rgba(255, 255, 255, 0.95);
    border-radius: 16px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
    display: inline-flex;
    font: 14px system-ui, sans-serif;
    gap: 10px;
    padding: 6px 12px;
  }

  polje-pretraga .rezultat button {
    background: none;
    border: none;
    color: var(--boja);
    cursor: pointer;
    font: inherit;
    padding: 0;
    text-decoration: underline;
  }

  @media (min-width: 600px) {
    polje-pretraga {
      left: auto;
      width: 400px;
    }

    polje-pretraga .rezultat {
      flex-basis: 100%;
      margin-left: 0;
    }
  }
`

const polja = ['mesto', 'autor', 'godina', 'drzava']

const odlaganjePretrage = 250
const najmanjeSlova = 2

const praviTekst = spomenik => normalizuj([
  ...polja.map(polje => spomenik[polje] || ''),
  spomenik.naziv || '',
  spomenik.nazivEn || '',
  ...naziviIzOpisa(spomenik),
  domaciNazivDrzave(spomenik.drzava),
].join(' '))

export default class Pretraga extends HTMLElement {
  /**
   * @param {any[]} stavke
   * @param {Function} callback
   * @param {() => Promise<any[]>} ucitajBezLokacije spomenici koji ne mogu na mapu; preuzimaju se tek kad korisnik otvori filtere
   */
  constructor(stavke, callback, ucitajBezLokacije) {
    super()
    this.stavke = stavke
    this.tekstovi = new Map()
    this.callback = callback
    this.filtrirano = stavke
    this.ucitajBezLokacije = ucitajBezLokacije
    this.bezLokacije = []
    this.filtriranoBezLokacije = []

    this.polje = document.createElement('input')
    this.polje.id = 'pretraga'
    this.polje.type = 'search'
    this.polje.enterKeyHint = 'search'

    this.dugme = document.createElement('button')
    this.dugme.className = 'dugme-filteri'
    this.dugme.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg><span class="broj-filtera"></span>'
    this.polje.disabled = this.dugme.disabled = true
    this.setAttribute('aria-busy', 'true')
    this.ucitava = document.createElement('span')
    this.ucitava.className = 'ucitava'

    this.rezultat = document.createElement('div')
    this.rezultat.className = 'rezultat'
    this.rezultat.innerHTML = `<span><span class="broj"></span><button class="bez-lokacije"></button><button class="obrisi">${t('obrisi')}</button></span>`
    this.rezultat.querySelector('.obrisi').addEventListener('click', () => this.ponisti())
    this.rezultat.querySelector('.bez-lokacije').addEventListener('click', () => this.otvoriSpisak())

    this.spisak = document.body.appendChild(new SpisakBezLokacije())
    this.filteri = document.body.appendChild(new Filteri(stavke))
    this.filteri.addEventListener('promena', () => this.pretrazi())
    // filteri menjaju samo koje se ikonice vide; do rezultata van ekrana vodi Enter u polju
    this.filteri.addEventListener('potvrda', () => {
      this.obradiOdlozeno()
      if (this.saBezLokacije()) this.otvoriSpisak()
    })

    this.dugme.addEventListener('click', () => {
      this.filteri.otvori()
      this.preuzmiBezLokacije()
    })
    this.polje.addEventListener('input', () => {
      clearTimeout(this.odlozena)
      this.odlozena = setTimeout(() => this.pretrazi(), odlaganjePretrage)
    })
    this.polje.addEventListener('focus', () => this.pripremiTekstove(), {once: true})
    this.polje.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return
      this.potvrdi()
    })
    this.zapamtiPocetne()
    this.pretrazi()
  }

  connectedCallback() {
    this.append(style, this.polje, this.ucitava, this.dugme, this.rezultat)
  }

  omoguci() {
    this.polje.disabled = this.dugme.disabled = false
    this.removeAttribute('aria-busy')
    this.polje.placeholder = `🔍 ${t('pretraga', this.stavke.length)}`
    this.polje.setAttribute('aria-label', t('pretraga', this.stavke.length))
  }

  dodaj(nove) {
    this.stavke = [...this.stavke, ...nove]
    this.filteri.dodaj(this.stavke)
    this.zapamtiPocetne()
    this.pretrazi()
  }

  // neuspelo preuzimanje se ponavlja pri sledećem otvaranju filtera
  async preuzmiBezLokacije() {
    if (this.bezLokacije.length || this.preuzima) return
    this.preuzima = true
    // poneka stavka ima nepotvrđenu tačku, ali se do potvrde ne prikazuje na mapi
    this.bezLokacije = (await this.ucitajBezLokacije()).map(({koordinate, ...spomenik}) => ({spomenik}))
    this.preuzima = false
    this.pretrazi()
  }

  saBezLokacije() {
    return this.filteri.izbor.lokacija.has('bez')
  }

  otvoriSpisak() {
    this.spisak.otvori(this.filtriranoBezLokacije.map(({spomenik}) => spomenik))
  }

  // prikaz bez ijedne izmene filtera
  zapamtiPocetne() {
    this.pocetne = this.stavke.filter(({spomenik}) => this.filteri.odgovara(spomenik))
  }

  pripremiTekstove(od = 0) {
    const deo = this.stavke.slice(od, od + 500)
    deo.forEach(stavka => this.tekst(stavka))
    if (deo.length) setTimeout(() => this.pripremiTekstove(od + deo.length))
  }

  osveziDopune() {
    this.tekstovi.clear()
    this.filteri.dodaj(this.stavke)
    if (normalizuj(this.polje.value).length >= najmanjeSlova) this.pretrazi()
  }

  tekst(stavka) {
    let tekst = this.tekstovi.get(stavka)
    if (tekst === undefined) this.tekstovi.set(stavka, tekst = praviTekst(stavka.spomenik))
    return tekst
  }

  pretrazi() {
    clearTimeout(this.odlozena)
    this.odlozena = undefined
    this.spisak.zatvori()
    const unos = normalizuj(this.polje.value)
    const fraza = unos.length >= najmanjeSlova ? unos : ''
    const nadji = stavke => fraza ? stavke.filter(stavka => this.tekst(stavka).includes(fraza)) : stavke
    const pronadjeno = nadji(this.stavke)
    const pronadjenoBezLokacije = nadji(this.bezLokacije)
    this.filteri.postaviOsnovu([...pronadjeno, ...pronadjenoBezLokacije], Boolean(fraza))
    const uRezultatu = ({spomenik}) => this.filteri.uRezultatu(spomenik)
    this.filtrirano = pronadjeno.filter(uRezultatu)
    this.filtriranoBezLokacije = pronadjenoBezLokacije.filter(uRezultatu)
    this.osveziPrikaz(this.filtrirano.length < this.pocetne.length)
    const trazi = Boolean(fraza) || this.filteri.trazi()
    const prikazane = new Set(this.filtrirano)
    this.callback({
      stavke: this.filtrirano,
      trazi,
      iskljucene: trazi ? [] : this.pocetne.filter(stavka => !prikazane.has(stavka)),
      imaUslova: Boolean(fraza || this.filteri.brojAktivnih()),
    })
  }

  obradiOdlozeno() {
    if (this.odlozena !== undefined) this.pretrazi()
  }

  potvrdi() {
    this.obradiOdlozeno()
    this.polje.blur()
    this.pokaziNajblizi()
  }

  // zum i položaj bira korisnik; mapa se pomera samo kad na ekranu nema nijednog rezultata
  pokaziNajblizi() {
    const gore = this.getBoundingClientRect().bottom
    const dole = document.querySelector('#dugmad-dole').getBoundingClientRect().bottom
    const {x: sirina} = mapa.getSize()
    const naEkranu = ({x, y}) => x >= 0 && x <= sirina && y >= gore && y <= dole
    const pozicije = this.filtrirano.map(({marker}) => marker.dajPoziciju())
    if (!pozicije.length || pozicije.some(pozicija => naEkranu(mapa.latLngToContainerPoint(pozicija)))) return
    const udaljenost = pozicija => mapa.getCenter().distanceTo(pozicija)
    mapa.panTo(pozicije.reduce((najbliza, pozicija) => udaljenost(pozicija) < udaljenost(najbliza) ? pozicija : najbliza))
  }

  ponisti() {
    this.polje.value = ''
    this.filteri.ponisti()
  }

  osveziPrikaz(suzeno) {
    const aktivnih = this.filteri.brojAktivnih()
    this.dugme.title = aktivnih ? `${t('filteri')} · ${aktivnih}` : t('filteri')
    this.dugme.setAttribute('aria-label', this.dugme.title)
    this.dugme.classList.toggle('aktivno', aktivnih > 0)
    const broj = this.dugme.querySelector('.broj-filtera')
    broj.hidden = !aktivnih
    broj.textContent = String(aktivnih)
    const bezLokacije = this.saBezLokacije()
    this.rezultat.hidden = !suzeno && !bezLokacije
    this.rezultat.querySelector('.broj').hidden = !suzeno
    const dugmeSpiska = this.rezultat.querySelector('.bez-lokacije')
    dugmeSpiska.hidden = !bezLokacije
    dugmeSpiska.textContent = `${t('bezLokacije')}: ${this.filtriranoBezLokacije.length}`
    this.rezultat.querySelector('.broj').textContent = t('nadjeno', this.filtrirano.length, this.stavke.length)
  }
}

customElements.define('polje-pretraga', Pretraga)
