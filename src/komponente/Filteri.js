// @ts-check
import {mapa} from '../klase/mapa.js'
import {stilPanela, upravljajPanelom} from '../utils/ui.js'
import {nestao, ruine, postYu, autoriSpomenika, normalizuj, escapeHtml} from '../utils/helpers.js'
import {dajOznaku, promene} from '../utils/oznake.js'
import {t, nazivDrzave, grupeDrzava} from '../utils/jezik.js'
import {nivoiVaznosti, vrsteSpomenika} from '../utils/vaznost.js'
import {izgledMarkera, znak, znakVrste, visinaObeliska} from '../utils/ikonice.js'
import IzborVrsta from './IzborVrsta.js'
import VisestrukiIzbor from './VisestrukiIzbor.js'

const podrazumevano = {tip: nivoiVaznosti, drzava: grupeDrzava.flatMap(({drzave}) => drzave), stanje: ['postoji', 'rusevine'], period: ['yu', 'postYu']}

const pocetniIzbor = grupe => Object.fromEntries(grupe.map(g => [g.kljuc, new Set(podrazumevano[g.kljuc])]))

const razmeraZnaka = 0.6
const obelisk = (stanje, oznake) => znak(izgledMarkera({vrsta: 'spomenik', stanje}), Math.round(visinaObeliska * razmeraZnaka), oznake)
const stanjaZnaka = {rusevine: 'rusevine', nestao: 'uklonjen'}

const praviGrupe = autori => [
  {kljuc: 'tip', naziv: t('grupaVrste'), opcije: Object.fromEntries(nivoiVaznosti.map(o => [o, t(o)])),
    vrednosti: vrsteSpomenika, znak: o => znakVrste(o, razmeraZnaka),
    opisi: t('opisiVrsta'), naslovOpisa: t('objasnjenjaVrsta'),
    praznoJeNista: true},
  {kljuc: 'autor', naziv: t('grupaAutor'), get opcije() { return Object.fromEntries(autori().map(a => [a, a])) }, padajuci: true,
    vrednosti: autoriSpomenika},
  {kljuc: 'drzava', naziv: t('grupaDrzava'), vrednosti: s => [s.drzava], praznoJeNista: true},
  {kljuc: 'period', naziv: t('grupaPeriod'), opcije: {yu: t('yu'), postYu: t('postYu')},
    vrednosti: s => [postYu(s) ? 'postYu' : 'yu']},
  {kljuc: 'stanje', naziv: t('grupaStanje'), opcije: {postoji: t('postoji'), rusevine: t('rusevine'), nestao: t('uklonjen')},
    vrednosti: s => [nestao(s.stanje) ? 'nestao' : ruine(s.stanje) ? 'rusevine' : 'postoji'],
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
  return Object.keys(brojDela).filter(a => brojDela[a] >= 3).sort((a, b) => a.localeCompare(b, 'sh'))
}

const style = document.createElement('style')
style.textContent = `
  ${stilPanela}
  :host {
    font: 16px system-ui, sans-serif;
  }

  #panel {
    background: #fffdf8;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    max-height: 85%;
    padding-bottom: var(--dno);
    z-index: 1001;
  }

  #panel[hidden] {
    display: none;
  }

  @media (min-width: 600px) {
    #panel {
      border-radius: 12px;
      bottom: auto;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
      left: auto;
      max-height: calc(100% - var(--visina-slajdera) - var(--dno) - 80px);
      right: 10px;
      top: calc(60px + var(--vrh));
      width: 400px;
    }
  }

  header, footer {
    align-items: center;
    display: flex;
    flex: none;
    justify-content: space-between;
    padding: 4px 4px 4px 16px;
  }

  header {
    border-bottom: 1px solid #e5ddd0;
    font-weight: bold;
  }

  footer {
    border-top: 1px solid #e5ddd0;
    gap: 8px;
    padding: 10px 16px;
  }

  #zatvori {
    background: none;
    border: none;
    color: #555;
    cursor: pointer;
    font-size: 28px;
    height: 44px;
    width: 44px;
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

  button.cip {
    align-items: center;
    background: white;
    border: 1px solid #c9bfb0;
    border-radius: 18px;
    color: #333;
    cursor: pointer;
    display: inline-flex;
    font: inherit;
    font-size: 15px;
    gap: 6px;
    min-height: 36px;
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

  button.cip:disabled {
    opacity: 0.4;
  }

  button.polje, input {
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

  button.polje {
    align-items: center;
    cursor: pointer;
    display: flex;
    justify-content: space-between;
    text-align: left;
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
    min-height: 44px;
    padding: 6px 10px;
  }

  [role="option"].aktivna {
    background: #ece2d4;
    box-shadow: inset 0 0 0 2px #9c8f7d;
  }

  @media (hover: hover) {
    button.polje:hover {
      border-color: #9c8f7d;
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

  .broj {
    margin-left: 4px;
    opacity: 0.7;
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

  #prikazi {
    background: var(--boja);
    border: none;
    border-radius: 20px;
    color: #fff;
    cursor: pointer;
    flex: 1;
    font: inherit;
    max-width: 260px;
    min-height: 44px;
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
      <footer><button id="ponisti">${t('obrisiSve')}</button><button id="prikazi"></button></footer>
    `
    this.sadrzaj = this.panel.querySelector('.grupe')
    this.izborVrsta = new IzborVrsta()
    this.izborDrzava = new VisestrukiIzbor({
      naziv: t('grupaDrzava'),
      prazno: t('nijednaDrzava'),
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
    this.panel.querySelector('#zatvori').addEventListener('click', () => this.zatvori())
    this.panel.querySelector('#ponisti').addEventListener('click', () => this.ponisti())
    this.panel.querySelector('#prikazi').addEventListener('click', () => {
      this.zatvori()
      this.dispatchEvent(new Event('potvrda'))
    })
    this.sadrzaj.addEventListener('click', e => {
      const cilj = /** @type {HTMLElement} */ (e.target)
      const cip = cilj.closest('button.cip')
      if (cip) this.obrni(cip.dataset.grupa, cip.dataset.opcija)
      const upitnik = cilj.closest('button.upitnik')
      if (upitnik) this.obrniOpise(upitnik.dataset.grupa)
      const polje = cilj.closest('button.polje')
      if (polje) this.otvorenSpisak ? this.zatvoriSpisak() : this.otvoriSpisak(polje.dataset.grupa)
      const opcija = cilj.closest('[role="option"]')
      if (opcija) this.izaberiSaSpiska(opcija)
    })
    this.panel.addEventListener('click', e => {
      if (this.otvorenSpisak && !/** @type {HTMLElement} */ (e.target).closest('.padajuci')) this.zatvoriSpisak()
    })
    this.sadrzaj.addEventListener('focusout', e => {
      const novi = /** @type {HTMLElement | null} */ (e.relatedTarget)
      if (this.otvorenSpisak && novi && !novi.closest('.padajuci')) this.zatvoriSpisak()
    })
    this.sadrzaj.addEventListener('input', e => this.filtrirajSpisak(/** @type {HTMLInputElement} */ (e.target).value))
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
    if (!this.panel.hidden) this.prikaziGrupe()
  }

  postaviOsnovu(stavke, pretraga) {
    this.osnova = stavke
    this.pretraga = pretraga
    if (!this.panel.hidden) this.prikaziGrupe()
  }

  odgovara(spomenik, ...osim) {
    return this.grupe.every(g => osim.includes(g.kljuc) || (!g.praznoJeNista && !this.izbor[g.kljuc].size) ||
      g.vrednosti(spomenik).some(v => this.izbor[g.kljuc].has(v)))
  }

  izuzetak() {
    return this.pretraga && this.naPocetku('stanje') ? ['stanje'] : []
  }

  uRezultatu(spomenik) {
    return this.odgovara(spomenik, ...this.izuzetak())
  }

  /** Korisnik traži nešto određeno. Isključivanje pojedinih opcija nije traženje, pa samo sklanja njihove spomenike. */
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
    return this.grupe.reduce((zbir, {kljuc, praznoJeNista}) => {
      if (praznoJeNista) return zbir + Number(!this.naPocetku(kljuc))
      const pocetno = podrazumevano[kljuc] || []
      const izabrano = this.izbor[kljuc]
      return zbir + [...izabrano].filter(o => !pocetno.includes(o)).length + pocetno.filter(o => !izabrano.has(o)).length
    }, 0)
  }

  obrni(grupa, opcija) {
    const izabrano = this.izbor[grupa]
    if (izabrano.has(opcija)) izabrano.delete(opcija)
    else izabrano.add(opcija)
    this.javi()
  }

  obrniOpise(grupa) {
    this.otvoreniOpisi = this.otvoreniOpisi === grupa ? null : grupa
    this.prikaziGrupe()
    this.sadrzaj.querySelector(`button.upitnik[data-grupa="${grupa}"]`).focus({preventScroll: true})
  }

  otvoriSpisak(grupa) {
    this.otvorenSpisak = grupa
    this.prikaziGrupe()
    this.sadrzaj.querySelector('.spisak').scrollIntoView({block: 'nearest'})
    this.sadrzaj.querySelector('[role="option"][aria-selected="true"]').scrollIntoView({block: 'nearest'})
    if (matchMedia('(pointer: fine)').matches) this.sadrzaj.querySelector('.spisak input').focus()
  }

  zatvoriSpisak() {
    this.otvorenSpisak = null
    this.prikaziGrupe()
  }

  vratiFokus(grupa) {
    this.sadrzaj.querySelector(`button.polje[data-grupa="${grupa}"]`).focus({preventScroll: true})
  }

  izaberiSaSpiska(opcija) {
    const grupa = this.otvorenSpisak
    this.otvorenSpisak = null
    this.izaberi(grupa, opcija.dataset.opcija)
    this.vratiFokus(grupa)
  }

  filtrirajSpisak(tekst) {
    const trazeno = normalizuj(tekst.trim())
    const opcije = [...this.sadrzaj.querySelectorAll('[role="option"]')]
    opcije.forEach(o => o.hidden = !normalizuj(o.dataset.naziv).includes(trazeno))
    this.sadrzaj.querySelector('.prazno').hidden = opcije.some(o => !o.hidden)
    this.oznaciAktivnu(trazeno ? opcije.find(o => !o.hidden) : null)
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
      return this.otvoriSpisak(e.target.dataset.grupa)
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
      this.izaberiSaSpiska(aktivna)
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
    const izabrano = this.izbor[grupa]
    izabrano.clear()
    if (opcija) izabrano.add(opcija)
    this.javi()
  }

  ponisti() {
    this.otvorenSpisak = null
    this.izbor = pocetniIzbor(this.grupe)
    this.javi()
  }

  javi() {
    this.dispatchEvent(new Event('promena'))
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
        if (this.odgovara(spomenik, g.kljuc, ...izuzetak))
          for (const v of g.vrednosti(spomenik)) brojevi.set(v, (brojevi.get(v) || 0) + 1)
      return brojevi
    }
    const opcije = g => {
      const brojevi = prebroj(g)
      return Object.entries(g.opcije).map(([opcija, naziv]) => ({
        opcija, naziv, broj: brojevi.get(opcija) || 0, izabran: this.izbor[g.kljuc].has(opcija),
      }))
    }

    const cipovi = g => `<div class="cipovi">${opcije(g).map(({opcija, naziv, broj, izabran}) =>
      `<button class="cip" data-grupa="${g.kljuc}" data-opcija="${escapeHtml(opcija)}" aria-pressed="${izabran}"
        ${!broj && !izabran ? 'disabled' : ''}>${g.znak ? `<span class="znak">${g.znak(opcija)}</span>` : ''}${escapeHtml(naziv)}<span class="broj">${broj}</span></button>`).join('')}</div>`

    const stavka = (g, i, opcija, naziv, izabran, broj = '') =>
      `<li role="option" id="opcija-${g.kljuc}-${i}" data-opcija="${escapeHtml(opcija)}" data-naziv="${escapeHtml(naziv)}" aria-selected="${izabran}">${escapeHtml(naziv)}<span class="broj">${broj}</span></li>`

    const padajuci = g => {
      const otvoren = this.otvorenSpisak === g.kljuc
      const izabran = [...this.izbor[g.kljuc]][0]
      return `<div class="padajuci">
        <button class="polje" data-grupa="${g.kljuc}" aria-haspopup="listbox" aria-expanded="${otvoren}">
          ${izabran ? escapeHtml(izabran) : t('sviAutori')}<span class="strelica" aria-hidden="true">▾</span>
        </button>
        ${otvoren ? `<div class="spisak">
          <input type="search" role="combobox" autocomplete="off" aria-autocomplete="list" aria-expanded="true"
            aria-controls="spisak-${g.kljuc}" aria-label="${t('traziAutora')}" placeholder="${t('traziAutora')}">
          <ul role="listbox" id="spisak-${g.kljuc}" aria-label="${g.naziv}">
            ${stavka(g, 0, '', t('sviAutori'), !izabran)}
            ${opcije(g).filter(o => o.broj || o.izabran).map((o, i) => stavka(g, i + 1, o.opcija, o.naziv, o.izabran, o.broj)).join('')}
          </ul>
          <p class="prazno" hidden>${t('nemaAutora')}</p>
        </div>` : ''}
      </div>`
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
      else this.odeljak(g.kljuc, '.izbor').innerHTML = g.padajuci ? padajuci(g) : cipovi(g)
    })

    const ukupno = this.osnova.filter(({spomenik}) => this.uRezultatu(spomenik)).length
    this.panel.querySelector('#prikazi').textContent = t('prikazi', ukupno)
  }
}

customElements.define('panel-filteri', Filteri)
