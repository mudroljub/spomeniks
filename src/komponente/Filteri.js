// @ts-check
import {mapa} from '../klase/mapa.js'
import {stilBocnogPanela, stilBrojaOpcije, upravljajPanelom} from '../utils/ui.js'
import {nestao, ruine, postYu, autoriSpomenika, imeAutora, normalizuj, escapeHtml} from '../utils/helpers.js'
import {dajOznaku, promene} from '../utils/oznake.js'
import {t, nazivDrzave, grupeDrzava} from '../utils/jezik.js'
import {vrstaFiltera, vrsteFiltera} from '../utils/vaznost.js'
import {izgledMarkera, znak, znakVrste, visinaObeliska} from '../utils/ikonice.js'
import IzborVrsta from './IzborVrsta.js'
import VisestrukiIzbor from './VisestrukiIzbor.js'

const podrazumevano = {tip: vrsteFiltera, drzava: grupeDrzava.flatMap(({drzave}) => drzave), lokacija: ['tacna', 'priblizna'], stanje: ['postoji', 'rusevine'], period: ['sve']}

const pocetniIzbor = grupe => Object.fromEntries(grupe.map(g => [g.kljuc, new Set(podrazumevano[g.kljuc])]))

const razmeraZnaka = 0.6
const obelisk = (stanje, oznake) => znak(izgledMarkera({vrsta: 'spomenik', stanje}), Math.round(visinaObeliska * razmeraZnaka), oznake)
const stanjaZnaka = {rusevine: 'rusevine', nestao: 'uklonjen'}

const praviGrupe = autori => [
  {kljuc: 'tip', naziv: t('grupaVrste'), opcije: Object.fromEntries(vrsteFiltera.map(o => [o, t(o)])),
    vrednosti: s => [vrstaFiltera(s.vrsta)], znak: o => znakVrste(o, razmeraZnaka),
    opisi: t('opisiVrsta'), naslovOpisa: t('objasnjenjaVrsta'),
    brojiKaoJedan: true},
  {kljuc: 'autor', naziv: t('grupaAutor'), get opcije() { return Object.fromEntries(autori().map(a => [a, imeAutora(a)])) }, padajuci: true,
    vrednosti: autoriSpomenika},
  {kljuc: 'drzava', naziv: t('grupaDrzava'), vrednosti: s => [s.drzava], brojiKaoJedan: true},
  {kljuc: 'lokacija', naziv: t('grupaLokacija'), opcije: {tacna: t('tacnaLokacija'), priblizna: t('pribliznaLokacija'), bez: t('bezLokacije')},
    vrednosti: s => [s.bezLokacije ? 'bez' : s.priblizno ? 'priblizna' : 'tacna'], brojiKaoJedan: true},
  {kljuc: 'period', naziv: t('grupaPeriod'), opcije: {sve: t('sviPeriodi'), yu: t('yu'), postYu: t('postYu')},
    vrednosti: s => ['sve', postYu(s) ? 'postYu' : 'yu'], brojiKaoJedan: true},
  {kljuc: 'stanje', naziv: t('grupaStanje'), opcije: {postoji: t('postoji'), rusevine: t('rusevine'), nestao: t('uklonjen'), nepoznato: t('nepoznato')},
    vrednosti: s => [nestao(s.stanje) ? 'nestao' : ruine(s.stanje) ? 'rusevine' : s.stanje === 'nepoznato' ? 'nepoznato' : 'postoji'],
    znak: o => obelisk(stanjaZnaka[o])},
  {kljuc: 'poseta', naziv: t('grupaPoseta'), opcije: {lista: t('lista'), posetio: t('posetio')},
    vrednosti: s => [dajOznaku(s.id)],
    znak: o => obelisk(undefined, {oznaka: o})},
]

const lenjo = racunaj => {
  let vrednost
  return () => vrednost ??= racunaj()
}

const grupeZa = stavke => praviGrupe(lenjo(() => praviAutore(stavke)))

const praviAutore = stavke => {
  const brojDela = {}
  stavke.forEach(({spomenik}) => autoriSpomenika(spomenik).forEach(a => brojDela[a] = (brojDela[a] || 0) + 1))
  return Object.keys(brojDela).filter(a => brojDela[a] >= 3).sort((a, b) => imeAutora(a).localeCompare(imeAutora(b), 'sh'))
}

const style = document.createElement('style')
style.textContent = `
  ${stilBocnogPanela}
  ${stilBrojaOpcije}

  footer {
    align-items: center;
    border-top: 1px solid #e5ddd0;
    display: flex;
    flex: none;
    gap: 8px;
    justify-content: space-between;
    padding: 10px 16px;
  }

  .grupe {
    overflow-y: auto;
    padding: 0 16px 8px;
  }

  h3 {
    color: #666;
    font-size: 13px;
    font-weight: normal;
    letter-spacing: 0.04em;
    margin: 14px 0 8px;
    text-transform: uppercase;
  }

  .sa-opisima {
    align-items: center;
    display: flex;
  }

  button.upitnik {
    background: none;
    border: none;
    cursor: pointer;
    font: inherit;
    height: 44px;
    margin: -14px 0;
    padding: 0;
    width: 44px;
  }

  button.upitnik span {
    border: 1px solid currentColor;
    border-radius: 50%;
    box-sizing: border-box;
    color: var(--boja);
    display: block;
    font-size: 14px;
    font-weight: bold;
    height: 22px;
    line-height: 20px;
    margin: auto;
    width: 22px;
  }

  button.upitnik[aria-expanded="true"] span {
    background: var(--boja);
    border-color: var(--boja);
    color: #fff;
  }

  .opisi {
    background: #f5eee2;
    border-radius: 12px;
    color: #333;
    font-size: 14px;
    list-style: none;
    margin: 0 0 12px;
    padding: 6px 12px;
  }

  .opisi li {
    align-items: center;
    display: flex;
    gap: 10px;
    padding: 6px 0;
  }

  .opisi .znak {
    flex: none;
    justify-content: center;
    width: 24px;
  }

  .cipovi {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  button.cip, .periodi {
    border-radius: 18px;
    min-height: 36px;
  }

  button.cip {
    align-items: center;
    background: white;
    border: 1px solid #c9bfb0;
    color: #333;
    cursor: pointer;
    display: inline-flex;
    font: inherit;
    font-size: 15px;
    gap: 6px;
    padding: 6px 12px;
  }

  .znak {
    display: flex;
  }

  button.cip[aria-pressed="true"] {
    background: var(--boja);
    border-color: var(--boja);
    color: #fff;
  }

  button.cip .broj {
    margin-inline-start: 0;
  }

  button.cip[aria-pressed="true"] .broj {
    color: #fff;
    opacity: 0.85;
  }

  button.cip[aria-disabled="true"] {
    opacity: 0.4;
  }

  .periodi {
    background: #fff;
    border: 1px solid #c9bfb0;
    box-sizing: border-box;
    display: grid;
    grid-template-columns: repeat(3, minmax(max-content, 1fr));
    overflow: hidden;
  }

  .periodi label {
    align-items: center;
    box-sizing: border-box;
    cursor: pointer;
    display: flex;
    font-size: 15px;
    justify-content: center;
    line-height: 1.2;
    padding: 4px 8px;
    text-align: center;
    white-space: nowrap;
  }

  .periodi label:not(:first-of-type) {
    border-inline-start: 1px solid #c9bfb0;
  }

  .radio-period {
    clip-path: inset(50%);
    position: absolute;
    width: 1px;
    height: 1px;
  }

  .radio-period:checked + label {
    background: var(--boja);
    color: #fff;
  }

  .radio-period:focus-visible + label {
    outline: 2px solid var(--boja);
    outline-offset: -2px;
  }

  .radio-period:checked:focus-visible + label {
    outline-color: #fff;
  }

  button.polje, .spisak input {
    background: white;
    border: 1px solid #c9bfb0;
    border-radius: 18px;
    box-sizing: border-box;
    color: #333;
    font: inherit;
    font-size: 16px;
    min-height: 40px;
    padding: 6px 12px;
    width: 100%;
  }

  .red-autora {
    --sirina-ponistavanja: 44px;
    --sirina-strelice: 16px;
    position: relative;
  }

  button.polje {
    align-items: center;
    cursor: pointer;
    display: flex;
    gap: 8px;
    justify-content: space-between;
    min-height: 44px;
    min-width: 0;
    text-align: left;
  }

  .izabrani-autor {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .red-autora:has(.ponisti-autora:not([hidden])) .izabrani-autor {
    margin-inline-end: var(--sirina-ponistavanja);
  }

  button.polje .strelica {
    flex: none;
    inline-size: var(--sirina-strelice);
    text-align: center;
  }

  button.ponisti-autora {
    background: none;
    border: none;
    border-radius: 18px;
    color: #333;
    cursor: pointer;
    font: inherit;
    font-size: 24px;
    inline-size: var(--sirina-ponistavanja);
    inset-block: 0;
    inset-inline-end: calc(15px + var(--sirina-strelice));
    line-height: 1;
    padding: 0;
    position: absolute;
  }

  button.ponisti-autora:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: -4px;
  }

  button.polje[aria-expanded="true"] .strelica {
    transform: rotate(180deg);
  }

  .spisak {
    border: 1px solid #c9bfb0;
    border-radius: 12px;
    margin-top: 6px;
    padding: 6px;
  }

  [role="listbox"] {
    list-style: none;
    margin: 6px 0 0;
    max-height: 240px;
    overflow-y: auto;
    padding: 0;
  }

  [role="option"] {
    align-items: center;
    border-radius: 8px;
    box-sizing: border-box;
    color: #333;
    cursor: pointer;
    display: flex;
    font-size: 15px;
    gap: 8px;
    min-height: 44px;
    padding: 6px 10px;
  }

  [role="option"][hidden] {
    display: none;
  }

  [role="option"].aktivna {
    background: #ece2d4;
    box-shadow: inset 0 0 0 2px #9c8f7d;
  }

  @media (hover: hover) {
    button.polje:hover {
      border-color: #9c8f7d;
    }

    button.ponisti-autora:hover {
      color: var(--boja);
    }

    [role="option"]:hover {
      background: #ece2d4;
    }
  }

  .prazno {
    color: #666;
    font-size: 15px;
    margin: 0;
    padding: 12px 10px;
  }

  [data-odeljak="lokacija"] .broj {
    min-inline-size: 5ch;
  }

  #ponisti {
    background: none;
    border: none;
    color: var(--boja);
    cursor: pointer;
    font: inherit;
    padding: 10px 0;
    text-decoration: underline;
  }

`

export default class Filteri extends HTMLElement {
  constructor(stavke) {
    super()
    this.grupe = grupeZa(stavke)
    this.izbor = pocetniIzbor(this.grupe)
    this.osnova = stavke

    this.panel = document.createElement('section')
    this.panel.id = 'panel'
    this.panel.hidden = true
    this.panel.innerHTML = `
      <header>${t('filteri')}<button id="zatvori" title="${t('zatvori')}">×</button></header>
      <div class="grupe">${this.grupe.map(({kljuc}) => `<div data-odeljak="${kljuc}"><div class="naslov"></div><div class="izbor"></div></div>`).join('')}</div>
      <footer><button id="ponisti">${t('resetFiltera')}</button><output class="broj" id="broj-rezultata"></output></footer>
    `
    this.sadrzaj = this.panel.querySelector('.grupe')
    const ponistiAutora = escapeHtml(t('ponistiAutora'))
    this.odeljak('autor', '.izbor').innerHTML = `
      <div class="padajuci">
        <div class="red-autora">
          <button class="polje" data-grupa="autor" aria-haspopup="listbox" aria-controls="spisak-autor" aria-expanded="false">
            <span class="izabrani-autor"></span><span class="strelica" aria-hidden="true">▾</span>
          </button>
          <button class="ponisti-autora" aria-label="${ponistiAutora}" title="${ponistiAutora}" hidden>×</button>
        </div>
        <div class="spisak" hidden>
          <input type="search" role="combobox" autocomplete="off" aria-autocomplete="list" aria-expanded="true"
            aria-controls="spisak-autor" aria-label="${t('traziAutora')}" placeholder="${t('traziAutora')}">
          <ul role="listbox" id="spisak-autor" aria-label="${t('grupaAutor')}"></ul>
          <p class="prazno" hidden>${t('nemaAutora')}</p>
        </div>
      </div>`
    this.izborVrsta = new IzborVrsta(true)
    this.izborDrzava = new VisestrukiIzbor({
      naziv: t('grupaDrzava'),
      prazno: t('nijednaDrzava'),
      sazetakSvih: t('sveDrzave'),
      grupe: grupeDrzava.map(({naziv, drzave}) => ({naziv, opcije: drzave.map(d => ({kljuc: d, naziv: nazivDrzave(d)}))})),
    })
    // ne iscrtavaju se iznova, da pri izboru ne izgube fokus i položaj spiska
    this.visestruki = {tip: this.izborVrsta, drzava: this.izborDrzava}
    Object.entries(this.visestruki).forEach(([kljuc, izbor]) => {
      izbor.addEventListener('promena', e => {
        this.izbor[kljuc] = new Set(/** @type {CustomEvent} */ (e).detail)
        this.javi()
      })
      this.odeljak(kljuc, '.izbor').append(izbor)
    })
    for (const g of this.grupe) {
      if (g.padajuci || this.visestruki[g.kljuc]) continue
      const izbor = this.odeljak(g.kljuc, '.izbor')
      if (g.kljuc === 'period') {
        izbor.innerHTML = `<div class="periodi" role="radiogroup" aria-label="${escapeHtml(g.naziv)}">${Object.entries(g.opcije).map(([opcija, naziv]) => `
          <input class="radio-period" type="radio" name="period" id="period-${opcija}" value="${opcija}" ${opcija === 'sve' ? 'checked' : ''}>
          <label for="period-${opcija}">${escapeHtml(naziv)}</label>`).join('')}</div>`
      } else {
        izbor.innerHTML = `<div class="cipovi">${Object.entries(g.opcije).map(([opcija, naziv]) =>
          `<button class="cip" data-grupa="${g.kljuc}" data-opcija="${escapeHtml(opcija)}">${g.znak ? `<span class="znak">${g.znak(opcija)}</span>` : ''}${escapeHtml(naziv)}<span class="broj"></span></button>`).join('')}</div>`
      }
    }
    this.panel.querySelector('#zatvori').addEventListener('click', () => this.zatvori())
    this.panel.querySelector('#ponisti').addEventListener('click', () => this.ponisti())
    this.odeljak('autor', '.ponisti-autora').addEventListener('click', () => this.izaberiAutora(''))
    this.sadrzaj.addEventListener('click', e => {
      const cilj = /** @type {HTMLElement} */ (e.target)
      const cip = cilj.closest('button.cip')
      if (cip instanceof HTMLButtonElement && cip.getAttribute('aria-disabled') !== 'true') this.obrni(cip.dataset.grupa, cip.dataset.opcija)
      const upitnik = cilj.closest('button.upitnik')
      if (upitnik) this.obrniOpise(upitnik.dataset.grupa)
      const polje = cilj.closest('button.polje')
      if (polje) this.otvorenSpisak ? this.zatvoriSpisak() : this.otvoriSpisak(polje.dataset.grupa)
      const opcija = cilj.closest('[role="option"]')
      if (opcija instanceof HTMLElement) this.izaberiAutora(opcija.dataset.opcija)
    })
    this.panel.addEventListener('click', e => {
      if (this.otvorenSpisak && !/** @type {HTMLElement} */ (e.target).closest('.padajuci')) this.zatvoriSpisak()
    })
    this.sadrzaj.addEventListener('focusout', e => {
      const novi = /** @type {HTMLElement | null} */ (e.relatedTarget)
      if (this.otvorenSpisak && novi && !novi.closest('.padajuci')) this.zatvoriSpisak()
    })
    this.sadrzaj.addEventListener('input', e => {
      if (e.target instanceof HTMLInputElement && e.target.matches('.spisak input')) this.filtrirajSpisak(e.target.value)
    })
    this.sadrzaj.addEventListener('change', e => {
      if (e.target instanceof HTMLInputElement && e.target.name === 'period' && e.target.checked) this.izaberi('period', e.target.value)
    })
    this.sadrzaj.addEventListener('keydown', e => this.tasterSpiska(e))

    this.attachShadow({mode: 'open'})
    this.shadowRoot.append(style, this.panel)
    upravljajPanelom(this.panel, () => this.zatvori(), t('filteri'), () => document.querySelector('polje-pretraga .dugme-filteri'))

    promene.addEventListener('promena', () => {
      if (this.izbor.poseta.size) this.javi()
      else if (!this.panel.hidden) this.prikaziGrupe()
    })
  }

  odeljak(kljuc, deo) {
    return this.panel.querySelector(`[data-odeljak="${kljuc}"] ${deo}`)
  }

  dodaj(stavke) {
    this.grupe = grupeZa(stavke)
  }

  postaviOsnovu(stavke, pretraga) {
    this.osnova = stavke
    this.pretraga = pretraga
    if (!this.panel.hidden) this.prikaziGrupe()
  }

  odgovara(spomenik, izbor, ...osim) {
    return this.grupe.every(g => osim.includes(g.kljuc) || (!podrazumevano[g.kljuc] && !izbor[g.kljuc].size) ||
      g.vrednosti(spomenik).some(v => izbor[g.kljuc].has(v)))
  }

  pocetniPrikaz(stavke) {
    const izbor = pocetniIzbor(this.grupe)
    return stavke.filter(({spomenik}) => this.odgovara(spomenik, izbor))
  }

  izuzetak() {
    return this.pretraga && this.naPocetku('stanje') ? ['stanje'] : []
  }

  uRezultatu(spomenik) {
    return this.odgovara(spomenik, this.izbor, ...this.izuzetak())
  }

  /** Uži izbor se prikazuje kao pretraga, sa rezultatima dostupnim na svakom zumu. */
  trazi() {
    const {autor, poseta, tip} = this.izbor
    return autor.size > 0 || poseta.size > 0 || tip.size === 1
  }

  naPocetku(kljuc) {
    const pocetno = podrazumevano[kljuc] || []
    const izabrano = this.izbor[kljuc]
    return izabrano.size === pocetno.length && pocetno.every(o => izabrano.has(o))
  }

  brojAktivnih() {
    return this.grupe.reduce((zbir, {kljuc, brojiKaoJedan}) => {
      if (brojiKaoJedan) return zbir + Number(!this.naPocetku(kljuc))
      const pocetno = podrazumevano[kljuc] || []
      const izabrano = this.izbor[kljuc]
      return zbir + [...izabrano].filter(o => !pocetno.includes(o)).length + pocetno.filter(o => !izabrano.has(o)).length
    }, 0)
  }

  obrni(grupa, opcija) {
    if (grupa === 'period') return this.izaberi(grupa, opcija)
    const izabrano = this.izbor[grupa]
    if (izabrano.has(opcija)) izabrano.delete(opcija)
    else izabrano.add(opcija)
    this.javi()
  }

  ukljuci(grupa, opcija) {
    if (!this.izbor[grupa].has(opcija)) this.obrni(grupa, opcija)
  }

  obrniOpise(grupa) {
    this.otvoreniOpisi = this.otvoreniOpisi === grupa ? null : grupa
    this.prikaziGrupe()
    this.sadrzaj.querySelector(`button.upitnik[data-grupa="${grupa}"]`).focus({preventScroll: true})
  }

  otvoriSpisak(grupa, saTastature = false) {
    this.otvorenSpisak = grupa
    this.prikaziGrupe()
    this.sadrzaj.querySelector('.spisak').scrollIntoView({block: 'nearest'})
    this.sadrzaj.querySelector('[role="option"][aria-selected="true"]')?.scrollIntoView({block: 'nearest'})
    if (saTastature || matchMedia('(pointer: fine)').matches) this.sadrzaj.querySelector('.spisak input').focus()
  }

  zatvoriSpisak() {
    this.otvorenSpisak = null
    this.prikaziGrupe()
  }

  vratiFokus(grupa) {
    this.sadrzaj.querySelector(`button.polje[data-grupa="${grupa}"]`).focus({preventScroll: true})
  }

  izaberiAutora(autor) {
    this.otvorenSpisak = null
    this.izaberi('autor', autor)
    this.vratiFokus('autor')
  }

  /**
   * @param {string} tekst
   * @param {string} [prethodna]
   */
  filtrirajSpisak(tekst, prethodna) {
    const reci = normalizuj(tekst).trim().split(/\s+/).filter(Boolean)
    const opcije = [...this.sadrzaj.querySelectorAll('[role="option"]')]
    for (const opcija of opcije) {
      const naziv = normalizuj(opcija.dataset.naziv)
      opcija.hidden = !reci.every(rec => naziv.includes(rec))
    }
    const vidljive = opcije.filter(o => !o.hidden)
    this.sadrzaj.querySelector('.prazno').hidden = vidljive.length > 0
    this.oznaciAktivnu(vidljive.find(o => o.dataset.opcija === prethodna) ?? (reci.length ? vidljive[0] : null))
  }

  oznaciAktivnu(opcija) {
    this.sadrzaj.querySelector('[role="option"].aktivna')?.classList.remove('aktivna')
    opcija?.classList.add('aktivna')
    opcija?.scrollIntoView({block: 'nearest'})
    this.sadrzaj.querySelector('.spisak input').setAttribute('aria-activedescendant', opcija?.id || '')
  }

  tasterSpiska(e) {
    if (e.target.matches('button.polje') && e.key === 'ArrowDown' && !this.otvorenSpisak) {
      e.preventDefault()
      return this.otvoriSpisak(e.target.dataset.grupa, true)
    }
    if (!e.target.matches('.spisak input')) return
    const vidljive = [...this.sadrzaj.querySelectorAll('[role="option"]:not([hidden])')]
    const aktivna = this.sadrzaj.querySelector('[role="option"].aktivna')
    const polazna = aktivna || this.sadrzaj.querySelector('[role="option"][aria-selected="true"]:not([hidden])')
    const korak = {ArrowDown: 1, ArrowUp: -1}[e.key]
    if (korak) {
      e.preventDefault()
      const i = vidljive.indexOf(polazna)
      this.oznaciAktivnu(vidljive[i < 0 ? (korak > 0 ? 0 : vidljive.length - 1) : (i + korak + vidljive.length) % vidljive.length])
    }
    if (e.key === 'Enter' && aktivna) {
      e.preventDefault()
      this.izaberiAutora(aktivna.dataset.opcija)
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      const grupa = this.otvorenSpisak
      this.zatvoriSpisak()
      this.vratiFokus(grupa)
    }
  }

  izaberi(grupa, opcija) {
    if (grupa === 'period' && opcija !== 'yu' && opcija !== 'postYu') opcija = 'sve'
    const izabrano = this.izbor[grupa]
    izabrano.clear()
    if (opcija) izabrano.add(opcija)
    this.javi()
  }

  ponisti() {
    this.otvorenSpisak = null
    this.izbor = pocetniIzbor(this.grupe)
    this.javi(true)
  }

  javi(ponisteno = false) {
    this.dispatchEvent(new CustomEvent('promena', {detail: {ponisteno}}))
    if (!this.panel.hidden) this.prikaziGrupe()
  }

  otvori() {
    mapa.fire('izbor', {marker: null})
    this.prikaziGrupe()
    this.panel.hidden = false
  }

  zatvori() {
    this.otvorenSpisak = null
    this.otvoreniOpisi = null
    Object.values(this.visestruki).forEach(izbor => izbor.zatvori())
    this.panel.hidden = true
  }

  prikaziGrupe() {
    const izuzetak = this.izuzetak()
    const prebroj = g => {
      const brojevi = new Map()
      for (const {spomenik} of this.osnova)
        if (this.odgovara(spomenik, this.izbor, g.kljuc, ...izuzetak))
          for (const v of g.vrednosti(spomenik)) brojevi.set(v, (brojevi.get(v) || 0) + 1)
      return brojevi
    }
    const opcije = g => {
      const brojevi = prebroj(g)
      return Object.entries(g.opcije).map(([opcija, naziv]) => ({
        opcija, naziv, broj: brojevi.get(opcija) || 0, izabran: this.izbor[g.kljuc].has(opcija),
      }))
    }

    const osveziCipove = g => {
      const brojevi = prebroj(g)
      for (const cip of this.odeljak(g.kljuc, '.cipovi').querySelectorAll('button')) {
        const opcija = cip.dataset.opcija
        const broj = brojevi.get(opcija) || 0
        const izabran = this.izbor[g.kljuc].has(opcija)
        const nedostupan = !izabran && broj === 0
        cip.setAttribute('aria-pressed', String(izabran))
        cip.setAttribute('aria-disabled', String(nedostupan))
        // Preskoči nedostupnu opciju pri sledećem Tabu, uz zadržavanje trenutnog fokusa.
        cip.tabIndex = nedostupan ? -1 : 0
        cip.querySelector('.broj').textContent = String(broj)
      }
    }

    const prikaziAutore = g => {
      const kontrola = this.odeljak(g.kljuc, '.padajuci')
      const spisak = kontrola.querySelector('.spisak')
      const unos = spisak.querySelector('input')
      const otvoren = this.otvorenSpisak === g.kljuc
      const izabran = [...this.izbor[g.kljuc]][0]
      kontrola.querySelector('button.polje').setAttribute('aria-expanded', String(otvoren))
      kontrola.querySelector('.izabrani-autor').textContent = izabran ? imeAutora(izabran) : t('sviAutori')
      kontrola.querySelector('.ponisti-autora').hidden = !izabran
      spisak.toggleAttribute('hidden', !otvoren)
      const redovi = spisak.querySelector('ul')
      if (!otvoren) {
        unos.value = ''
        unos.removeAttribute('aria-activedescendant')
        redovi.replaceChildren()
        return
      }
      const prethodna = /** @type {HTMLElement | null} */ (redovi.querySelector('.aktivna'))?.dataset.opcija
      const autori = opcije(g).filter(o => o.broj || o.izabran)
      this.osveziRedoveAutora(redovi, autori)
      this.filtrirajSpisak(unos.value, prethodna)
    }

    const naslov = g => {
      if (!g.opisi) return `<h3>${g.naziv}</h3>`
      const otvoreni = this.otvoreniOpisi === g.kljuc
      return `<h3 class="sa-opisima">${g.naziv}<button class="upitnik" data-grupa="${g.kljuc}" title="${g.naslovOpisa}" aria-label="${g.naslovOpisa}" aria-expanded="${otvoreni}"><span aria-hidden="true">?</span></button></h3>
        ${otvoreni ? `<ul class="opisi">${Object.entries(g.opcije).map(([opcija, naziv]) =>
    `<li><span class="znak">${g.znak(opcija)}</span><span><b>${naziv}</b><br>${g.opisi[opcija]}</span></li>`).join('')}</ul>` : ''}`
    }

    this.grupe.forEach(g => {
      this.odeljak(g.kljuc, '.naslov').innerHTML = naslov(g)
      const izbor = this.visestruki[g.kljuc]
      if (izbor) izbor.postavi([...this.izbor[g.kljuc]], prebroj(g))
      else if (g.padajuci) prikaziAutore(g)
      else if (g.kljuc === 'period') {
        for (const radio of this.odeljak(g.kljuc, '.periodi').querySelectorAll('input')) {
          radio.checked = this.izbor.period.has(radio.value)
        }
      } else osveziCipove(g)
    })

    const ukupno = this.osnova.filter(({spomenik}) => this.uRezultatu(spomenik)).length
    const rezultat = this.panel.querySelector('#broj-rezultata')
    const tekst = t('brojSpomenika', ukupno)
    if (rezultat.textContent !== tekst) rezultat.textContent = tekst
  }

  /**
   * @param {HTMLUListElement} spisak
   * @param {{opcija: string, naziv: string, broj: number, izabran: boolean}[]} autori
   */
  osveziRedoveAutora(spisak, autori) {
    const postojeci = new Map(Array.from(spisak.querySelectorAll('li'), red => [red.dataset.opcija, red]))
    const nazivi = new Map(autori.map(({opcija, naziv}) => [opcija, naziv]))
    for (const [opcija, red] of postojeci) {
      if (nazivi.get(opcija) === red.dataset.naziv) continue
      red.remove()
      postojeci.delete(opcija)
    }

    // Zadrži red pod mišem i kad se između pritiska i otpuštanja osveži broj spomenika.
    let sledeci = spisak.firstElementChild
    for (const [i, {opcija, naziv, broj, izabran}] of autori.entries()) {
      let red = postojeci.get(opcija)
      if (!red) {
        red = document.createElement('li')
        red.tabIndex = -1
        red.setAttribute('role', 'option')
        red.dataset.opcija = opcija
        red.dataset.naziv = naziv
        const oznaka = document.createElement('span')
        oznaka.className = 'broj'
        red.append(naziv, oznaka)
      }
      red.id = `opcija-autor-${i}`
      red.setAttribute('aria-selected', String(izabran))
      red.querySelector('.broj').textContent = String(broj)
      if (red !== sledeci) spisak.insertBefore(red, sledeci)
      sledeci = red.nextElementSibling
    }
  }
}

customElements.define('panel-filteri', Filteri)
