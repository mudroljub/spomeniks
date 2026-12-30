// @ts-check
import Filteri from './Filteri.js'
import {mapa} from '../klase/mapa.js'
import Indeks, {zaPoredjenje} from '../utils/indeks.js'
import {autoriSpomenika, domaceMesto, imeAutora, malaSlika, nazivSpomenika, naziviIzOpisa, postYu, prikazMesta} from '../utils/helpers.js'
import {izgledMarkera} from '../utils/ikonice.js'
import {t, domaciNazivDrzave, nazivDrzave, naziviVrste} from '../utils/jezik.js'
import {dajNaziv, dajRutu} from '../utils/ruta.js'
import {upravljajPanelom} from '../utils/ui.js'
import {poOceni, vrstePoVaznosti} from '../utils/vaznost.js'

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
    padding: 0 44px 0 40px;
  }

  polje-pretraga input:enabled:not(:placeholder-shown) {
    padding-right: 80px;
  }

  polje-pretraga input::-webkit-search-cancel-button {
    appearance: none;
  }

  polje-pretraga .dugme-filteri,
  polje-pretraga .obrisi {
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

  polje-pretraga .obrisi {
    display: none;
    right: 40px;
  }

  polje-pretraga .obrisi svg {
    height: 18px;
    width: 18px;
  }

  polje-pretraga input:enabled:not(:placeholder-shown) ~ .obrisi {
    display: flex;
  }

  polje-pretraga[aria-busy] :disabled {
    cursor: progress;
  }

  polje-pretraga .dugme-filteri:disabled {
    color: #aaa;
  }

  polje-pretraga:not([aria-busy]) .dugme-filteri:disabled {
    cursor: default;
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

  polje-pretraga .lupa {
    color: #666;
    height: 18px;
    left: 14px;
    pointer-events: none;
    position: absolute;
    top: 11px;
    width: 18px;
  }

  polje-pretraga input:enabled + .ucitava,
  polje-pretraga input:disabled ~ .lupa {
    display: none;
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

  polje-pretraga:has(> #spisak-rezultata:not([hidden])) > .rezultat {
    display: none;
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
    align-items: center;
    padding: 0 12px;
  }

  polje-pretraga .rezultat button {
    background: none;
    border: none;
    color: var(--boja);
    cursor: pointer;
    font: inherit;
    min-height: 44px;
    padding: 0;
    text-decoration: underline;
  }

  polje-pretraga #spisak-rezultata {
    background: white;
    border-radius: 12px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
    font: 16px system-ui, sans-serif;
    left: 0;
    max-height: 55dvh;
    overflow: auto;
    overscroll-behavior: contain;
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
  }

  #spisak-rezultata header {
    align-items: center;
    background: inherit;
    border-bottom: 1px solid #ddd;
    display: flex;
    font-weight: bold;
    justify-content: space-between;
    padding-left: 16px;
    position: sticky;
    top: 0;
  }

  #spisak-rezultata ol {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  #spisak-rezultata button {
    background: none;
    border: none;
    color: inherit;
    cursor: pointer;
    font: inherit;
    min-height: 44px;
  }

  #spisak-rezultata header button {
    font-size: 24px;
    min-width: 44px;
  }

  #spisak-rezultata li {
    border-bottom: 1px solid #eee;
  }

  #spisak-rezultata li button,
  #spisak-rezultata .jos-rezultata {
    padding: 12px 16px;
    text-align: left;
    width: 100%;
  }

  #spisak-rezultata li button {
    align-items: center;
    display: flex;
    gap: 12px;
  }

  #spisak-rezultata li button > span {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  #spisak-rezultata .slicica {
    background: #eee;
    border-radius: 8px;
    box-sizing: border-box;
    flex: none;
    height: 60px;
    object-fit: cover;
    width: 72px;
  }

  #spisak-rezultata .slicica.oznaka-vrste {
    object-fit: contain;
    padding: 10px;
  }

  #spisak-rezultata button:focus-visible {
    outline-offset: -3px;
    scroll-margin-top: 44px;
  }

  #spisak-rezultata small {
    color: #666;
    display: block;
    font-size: 14px;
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

const odlaganjePretrage = 250
const najmanjeSlova = 2
const rezultataPoStrani = 50

const zaIndeks = spomenik => {
  const vrsta = naziviVrste(spomenik.vrsta)
  const spoji = delovi => [...new Set(delovi.filter(Boolean))].join(' ')
  return {
    naziv: spoji([spomenik.naziv, spomenik.nazivEn, nazivSpomenika(spomenik), ...naziviIzOpisa(spomenik)]),
    vrsta: spoji(Object.values(vrsta)),
    mesto: spoji([spomenik.mesto, domaceMesto(spomenik), prikazMesta(spomenik)]),
    ostalo: spoji([
      ...autoriSpomenika(spomenik), ...autoriSpomenika(spomenik).map(imeAutora), spomenik.godina,
      spomenik.drzava, domaciNazivDrzave(spomenik.drzava), nazivDrzave(spomenik.drzava),
    ]),
    ocena: spomenik.ocena,
  }
}

const podudaranje = (spomenik, fraza, trazenaVrsta) => {
  if (!fraza) return 0
  if (spomenik.vrsta === trazenaVrsta) return 4
  const tekstovi = [spomenik.naziv, spomenik.nazivEn, nazivSpomenika(spomenik), spomenik.mesto, domaceMesto(spomenik), prikazMesta(spomenik)]
    .filter(Boolean).map(zaPoredjenje)
  // „spomen-ploča palim borcima“: vrsta stoji ispred naziva, koji je sam ne navodi
  const vrsta = naziviVrste(spomenik.vrsta)
  const saVrstom = [[vrsta.sh, spomenik.naziv], [vrsta.en, spomenik.nazivEn]]
    .some(([ime, naziv]) => naziv && fraza.length > zaPoredjenje(ime).length && zaPoredjenje(`${ime} ${naziv}`).startsWith(fraza))
  if (saVrstom || tekstovi.includes(fraza)) return 3
  if (tekstovi.some(tekst => tekst.startsWith(fraza))) return 2
  return Number(tekstovi.some(tekst => tekst.includes(fraza)))
}

export default class Pretraga extends HTMLElement {
  /**
   * @param {any[]} stavke
   * @param {Function} callback
   * @param {() => Promise<any[]>} ucitajBezLokacije stavke koje na mapi stoje kod svog naselja; preuzimaju se tek kad korisnik otvori filtere
   */
  constructor(stavke, callback, ucitajBezLokacije) {
    super()
    this.stavke = stavke
    this.indeks = new Indeks()
    /** @type {Map<string, number>} */
    this.pogoci = new Map()
    this.callback = callback
    this.filtrirano = stavke
    this.nazivTure = ''
    this.upitNaMapi = ''
    this.ucitajBezLokacije = ucitajBezLokacije
    this.bezLokacije = []
    /** @type {Promise<void> | undefined} */
    this.preuzimanje = undefined

    this.polje = document.createElement('input')
    this.polje.id = 'pretraga'
    this.polje.type = 'search'
    this.polje.enterKeyHint = 'search'

    const lupa = document.createElement('template')
    lupa.innerHTML = '<svg class="lupa" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7.5" cy="7.5" r="5.5"/><path d="m11.7 11.7 4.3 4.3"/></svg>'
    this.lupa = lupa.content.children[0]

    this.obrisi = document.createElement('button')
    this.obrisi.type = 'button'
    this.obrisi.className = 'obrisi'
    this.obrisi.innerHTML = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4 4 10 10m0-10L4 14"/></svg>'
    this.obrisi.setAttribute('aria-label', t('obrisi'))

    this.dugme = document.createElement('button')
    this.dugme.className = 'dugme-filteri'
    this.dugme.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg><span class="broj-filtera"></span>'
    this.polje.disabled = this.dugme.disabled = true
    this.setAttribute('aria-busy', 'true')
    this.ucitava = document.createElement('span')
    this.ucitava.className = 'ucitava'

    this.rezultat = document.createElement('div')
    this.rezultat.className = 'rezultat'
    this.rezultat.innerHTML = '<span><span class="broj" hidden></span><button type="button" class="otvori-rezultate" aria-controls="spisak-rezultata" aria-expanded="false"></button></span>'
    this.dugmeRezultata = this.rezultat.querySelector('.otvori-rezultate')

    this.panelRezultata = document.createElement('section')
    this.panelRezultata.id = 'spisak-rezultata'
    this.panelRezultata.hidden = true
    this.prikazSpiska = false
    this.panelRezultata.innerHTML = `<header><span></span><button type="button" aria-label="${t('zatvori')}">×</button></header><ol></ol><button type="button" class="jos-rezultata">${t('josRezultata')}</button>`
    this.naslovRezultata = this.panelRezultata.querySelector('header span')
    this.listaRezultata = this.panelRezultata.querySelector('ol')
    this.josRezultata = this.panelRezultata.querySelector('.jos-rezultata')
    const zatvoriRezultate = () => {
      this.prikazSpiska = false
      this.panelRezultata.hidden = true
    }
    this.obrisi.addEventListener('click', () => {
      this.polje.value = ''
      zatvoriRezultate()
      this.polje.focus({preventScroll: true})
      this.pretrazi()
    })
    this.panelRezultata.querySelector('header button').addEventListener('click', zatvoriRezultate)
    this.josRezultata.addEventListener('click', () => {
      const od = this.listaRezultata.childElementCount
      this.dodajRedoveRezultata()
      this.listaRezultata.children[od]?.querySelector('button')?.focus()
    })
    this.dugmeRezultata.addEventListener('click', () => {
      if (this.odlozena !== undefined) this.pretrazi()
      if (this.rezultat.hidden || !this.filtrirano.length) return
      this.prikazSpiska = true
      if (this.panelRezultata.hidden) this.prikaziSpisak()
      this.panelRezultata.focus({preventScroll: true})
    })
    upravljajPanelom(this.panelRezultata, zatvoriRezultate, () => this.naslovRezultata.textContent, () => this.dugmeRezultata, false)
    mapa.on('click otvoriRutu', zatvoriRezultate)
    mapa.on('izbor', ({izvor}) => {
      if (izvor !== 'rezultati') zatvoriRezultate()
    })

    this.filteri = document.body.appendChild(new Filteri(stavke))
    this.filteri.addEventListener('promena', e => {
      if (e instanceof CustomEvent && e.detail.ponisteno) {
        this.polje.value = ''
        this.upitNaMapi = ''
      }
      this.pretrazi()
    })

    this.dugme.addEventListener('click', () => {
      zatvoriRezultate()
      this.filteri.otvori()
      this.preuzmiBezLokacije()
    })
    this.polje.addEventListener('input', () => {
      this.prikazSpiska = Boolean(this.fraza())
      clearTimeout(this.odlozena)
      this.odlozena = setTimeout(() => this.pretrazi(), odlaganjePretrage)
    })
    this.polje.addEventListener('focus', () => this.pripremiIndeks(), {once: true})
    this.polje.addEventListener('keydown', e => {
      if (e.key === 'Enter') this.potvrdi()
      if (e.key === 'Escape' && !this.panelRezultata.hidden) {
        e.preventDefault()
        zatvoriRezultate()
      }
    })
    this.zapamtiPocetne()
    this.pretrazi()
  }

  connectedCallback() {
    this.append(style, this.polje, this.ucitava, this.lupa, this.obrisi, this.dugme, this.rezultat, this.panelRezultata)
  }

  omoguci() {
    this.polje.disabled = false
    this.removeAttribute('aria-busy')
    this.osveziOpseg()
  }

  osveziOpseg() {
    this.dugme.disabled = this.polje.disabled || Boolean(this.nazivTure)
    if (this.polje.disabled) return
    const opis = this.nazivTure ? t('pretragaTure') : t('pretraga', this.stavke.length)
    this.polje.placeholder = opis
    this.polje.setAttribute('aria-label', opis)
  }

  osveziTuru() {
    const naziv = dajNaziv()
    const nazivTure = typeof naziv === 'string' ? naziv : naziv.sh
    if (nazivTure === this.nazivTure) return
    if (nazivTure) {
      if (!this.nazivTure) this.upitNaMapi = this.polje.value
      this.polje.value = ''
      if (!this.filteri.panel.hidden) this.filteri.zatvori()
    } else {
      this.polje.value = this.upitNaMapi
    }
    this.nazivTure = nazivTure
    this.osveziOpseg()
  }

  dodaj(nove) {
    this.stavke = [...this.stavke, ...nove]
    this.filteri.dodaj(this.stavke)
    this.zapamtiPocetne()
    this.pretrazi()
  }

  // neuspelo preuzimanje se ponavlja pri sledećem otvaranju filtera
  preuzmiBezLokacije() {
    this.preuzimanje ??= this.ucitajBezLokacije().then(stavke => {
      if (!stavke.length) this.preuzimanje = undefined
      this.bezLokacije = stavke
      this.pretrazi()
    })
    return this.preuzimanje
  }

  async ukljuciBezLokacije() {
    await this.preuzmiBezLokacije()
    this.filteri.ukljuci('lokacija', 'bez')
  }

  // prikaz bez ijedne izmene filtera
  zapamtiPocetne() {
    this.pocetne = this.filteri.pocetniPrikaz(this.stavke)
  }

  pripremiIndeks(od = 0) {
    const deo = this.stavke.slice(od, od + 300)
    deo.forEach(stavka => this.uIndeks(stavka))
    if (deo.length) setTimeout(() => this.pripremiIndeks(od + deo.length))
  }

  osveziDopune() {
    this.indeks = new Indeks()
    this.filteri.dodaj(this.stavke)
    this.pretrazi()
  }

  uIndeks({spomenik}) {
    this.indeks.dodaj(spomenik.id, () => zaIndeks(spomenik))
  }

  fraza() {
    const unos = zaPoredjenje(this.polje.value)
    return unos.length >= najmanjeSlova ? unos : ''
  }

  slicnost({spomenik}) {
    return this.pogoci.get(spomenik.id) || 0
  }

  pretrazi() {
    clearTimeout(this.odlozena)
    this.odlozena = undefined
    this.osveziTuru()
    const fraza = this.fraza()
    if (fraza) [...this.stavke, ...this.bezLokacije].forEach(stavka => this.uIndeks(stavka))
    this.pogoci = fraza ? this.indeks.trazi(fraza) : new Map()
    const nadji = stavke => fraza ? stavke.filter(({spomenik}) => this.pogoci.has(spomenik.id)) : stavke
    if (this.nazivTure) {
      const idStanica = new Set(dajRutu())
      const stanice = this.stavke.filter(({spomenik}) => idStanica.has(spomenik.id))
      this.filtrirano = nadji(stanice)
      this.osveziPrikaz(Boolean(fraza) || this.filtrirano.length !== stanice.length, stanice.length)
      this.callback({stavke: this.filtrirano, trazi: Boolean(fraza), imaUslova: Boolean(fraza)})
      return
    }
    const pronadjeno = nadji([...this.stavke, ...this.bezLokacije])
    this.filteri.postaviOsnovu(pronadjeno, Boolean(fraza))
    this.filtrirano = pronadjeno.filter(({spomenik}) => this.filteri.uRezultatu(spomenik))
    const trazi = Boolean(fraza) || this.filteri.trazi()
    const imaFiltera = this.filteri.brojAktivnih() > 0
    const izabranPeriod = !this.filteri.naPocetku('period')
    const meriloGustine = !trazi && imaFiltera
      ? (izabranPeriod ? this.pocetne.filter(({spomenik}) => !postYu(spomenik)) : this.pocetne)
      : null
    const prikazane = new Set(this.filtrirano)
    const ukupno = this.stavke.length + (this.filteri.izbor.lokacija.has('bez') ? this.bezLokacije.length : 0)
    this.osveziPrikaz(Boolean(fraza) || this.filtrirano.length !== this.pocetne.length || this.pocetne.some(stavka => !prikazane.has(stavka)), ukupno)
    this.callback({
      stavke: this.filtrirano,
      trazi,
      meriloGustine,
      imaUslova: Boolean(fraza || imaFiltera),
      saNepoznatim: this.filteri.izbor.lokacija.has('bez'),
    })
  }

  potvrdi() {
    if (this.odlozena !== undefined) this.pretrazi()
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
    if (this.nazivTure) this.pretrazi()
    else this.filteri.ponisti()
  }

  prikaziSpisak() {
    mapa.fire('izbor', {marker: null, izvor: 'rezultati'})
    this.popuniRezultate(rezultataPoStrani)
    this.panelRezultata.hidden = false
    this.panelRezultata.scrollTop = 0
  }

  popuniRezultate(koliko) {
    const fraza = this.fraza()
    const trazenaVrsta = vrstePoVaznosti.find(vrsta =>
      Object.values(naziviVrste(vrsta)).some(naziv => naziv && zaPoredjenje(naziv) === fraza))
    this.poredjaniRezultati = this.filtrirano
      .map(stavka => ({stavka, pogodak: podudaranje(stavka.spomenik, fraza, trazenaVrsta)}))
      .sort((a, b) => b.pogodak - a.pogodak
        || (a.pogodak ? 0 : this.slicnost(b.stavka) - this.slicnost(a.stavka))
        || poOceni(a.stavka.spomenik, b.stavka.spomenik))
      .map(({stavka}) => stavka)
    this.listaRezultata.replaceChildren()
    this.dodajRedoveRezultata(koliko)
  }

  dodajRedoveRezultata(koliko = rezultataPoStrani) {
    const od = this.listaRezultata.childElementCount
    const redovi = this.poredjaniRezultati.slice(od, od + koliko).map(({spomenik, marker}) => {
      const red = document.createElement('li')
      const dugme = document.createElement('button')
      dugme.type = 'button'
      const naziv = nazivSpomenika(spomenik)
      const mesto = prikazMesta(spomenik)
      const slicica = new Image()
      slicica.className = 'slicica'
      slicica.alt = ''
      slicica.loading = 'lazy'
      const prikaziVrstu = () => {
        slicica.classList.add('oznaka-vrste')
        slicica.src = izgledMarkera(spomenik).slika
      }
      if (spomenik.slika) {
        slicica.addEventListener('error', prikaziVrstu, {once: true})
        slicica.src = malaSlika(spomenik.slika)
      } else {
        prikaziVrstu()
      }
      const tekst = document.createElement('span')
      const opis = document.createElement('small')
      opis.textContent = [t(spomenik.vrsta), naziv && mesto].filter(Boolean).join(' · ')
      tekst.append(naziv || mesto, opis)
      dugme.append(slicica, tekst)
      dugme.addEventListener('click', () => marker.otvoriProzor())
      red.append(dugme)
      return red
    })
    this.listaRezultata.append(...redovi)
    this.josRezultata.hidden = this.listaRezultata.childElementCount >= this.poredjaniRezultati.length
  }

  osveziPrikaz(suzeno, ukupno) {
    const aktivnih = this.nazivTure ? 0 : this.filteri.brojAktivnih()
    this.dugme.title = this.nazivTure ? t('filteriCeleMape') : aktivnih ? `${t('filteri')} · ${aktivnih}` : t('filteri')
    this.dugme.setAttribute('aria-label', this.dugme.title)
    this.dugme.classList.toggle('aktivno', aktivnih > 0)
    const broj = this.dugme.querySelector('.broj-filtera')
    broj.hidden = !aktivnih
    broj.textContent = String(aktivnih)
    this.rezultat.hidden = !suzeno
    const imaRezultata = this.filtrirano.length > 0
    const brojRezultata = this.rezultat.querySelector('.broj')
    brojRezultata.textContent = t('nadjeno', this.filtrirano.length, ukupno)
    brojRezultata.hidden = imaRezultata
    this.dugmeRezultata.hidden = !imaRezultata
    this.dugmeRezultata.textContent = this.naslovRezultata.textContent = t('rezultatiPretrage', this.filtrirano.length)
    if (!this.prikazSpiska || !suzeno || !imaRezultata) this.panelRezultata.hidden = true
    else if (this.panelRezultata.hidden) this.prikaziSpisak()
    else this.popuniRezultate(this.listaRezultata.childElementCount)
  }
}

customElements.define('polje-pretraga', Pretraga)
