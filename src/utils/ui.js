// @ts-check
import {bezbedanLink, escapeHtml} from './helpers.js'
import {t} from './jezik.js'

export const upravljajPanelom = (panel, naEscape, naziv, dugme, fokusiraj = true) => {
  panel.tabIndex = -1
  panel.setAttribute('role', 'region')
  const aktivni = () => {
    let element = document.activeElement
    while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement
    return element
  }
  let otvoren = !panel.hidden, prethodni
  new MutationObserver(() => {
    if (otvoren === !panel.hidden) return
    otvoren = !panel.hidden
    const fokus = aktivni()
    if (otvoren) {
      prethodni = fokus
      panel.setAttribute('aria-label', typeof naziv === 'function' ? naziv() : naziv)
      if (fokusiraj) panel.focus({preventScroll: true})
    } else if (fokus === document.body || panel.contains(fokus)) {
      const cilj = prethodni && prethodni !== document.body && prethodni !== document.documentElement
        && prethodni.isConnected && prethodni.getClientRects().length ? prethodni : dugme?.()
      cilj?.focus({preventScroll: true})
    }
    dugme?.()?.setAttribute('aria-expanded', String(otvoren))
  }).observe(panel, {attributes: true, attributeFilter: ['hidden']})
  panel.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented) return
    e.preventDefault()
    e.stopPropagation()
    naEscape()
  })
}

/** Jedini izgled tekstualnog linka; izuzetak je potpis preko fotografije, gde je beo da bi se video. */
export const stilLinka = `
  a {
    color: var(--boja);
    text-decoration: underline;
    text-underline-offset: 0.15em;
  }
`

export const stilZaglavlja = `
  ${stilLinka}
  h2 {
    font-size: 20px;
  }

  .vise {
    font-size: 15px;
    font-weight: normal;
    white-space: nowrap;
  }

  .vise:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: 3px;
  }
`

export const stilBrojaOpcije = `
  .broj {
    color: #595959;
    flex: none;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    font-weight: normal;
    margin-inline-start: auto;
    text-align: end;
  }

  .broj:empty {
    display: none;
  }
`

export const stilPoredjenja = `
  .poredjenje {
    background: rgba(0, 0, 0, 0.55);
    border-radius: 8px;
    display: flex;
    gap: 2px;
    padding: 2px;
  }

  .poredjenje :is(button, span) {
    align-items: center;
    background: none;
    border: none;
    border-radius: 6px;
    box-sizing: border-box;
    color: #fff;
    display: flex;
    font: 13px system-ui, sans-serif;
    height: auto;
    min-height: 40px;
    padding: 4px 10px;
    white-space: nowrap;
    width: auto;
  }

  .poredjenje button {
    cursor: pointer;
  }

  .poredjenje :is(span, [aria-pressed="true"]) {
    background: #fffdf8;
    color: #222;
  }

  .poredjenje button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: -4px;
  }
`

const HRONOLOGIJA = 'https://skulptura-hronologijaizlaganja.rs/'

/** Potpis slike: kada je snimljena i šta prikazuje, pa autor, „1959, podizanje · Autor“. Knjiga iz koje je stara slika
 * nije njen autor, pa se umesto nje navodi sajt, „1951 · Hronologija“, a za ostale izvore samo godina vodi na izvor.
 * @param {ReturnType<typeof import('./helpers.js').slikeSpomenika>[number]} slika */
export const potpisSlike = ({godina, prikazuje, potpis, fotograf, izvor}) => {
  const vreme = godina?.endsWith('-ih') ? t('decenija', godina.slice(0, 4)) : godina
  const malimSlovom = [vreme, prikazuje && t('slikaPrikazuje')[prikazuje]].filter(Boolean).join(', ')
  const opis = malimSlovom && malimSlovom[0].toUpperCase() + malimSlovom.slice(1)
  const link = bezbedanLink(izvor)
  const saHronologije = !fotograf && link?.startsWith(HRONOLOGIJA)
  const ime = saHronologije ? 'Hronologija' : fotograf || !link || !opis ? potpis : ''
  const delovi = [opis, ime].filter(Boolean).map(escapeHtml)
  if (link && delovi.length) {
    const naslov = delovi.at(-1) === escapeHtml(potpis) ? '' : ` title="${escapeHtml(potpis)}"`
    delovi.push(`<a href="${escapeHtml(link)}" target="_blank" rel="noopener"${naslov}>${delovi.pop()}</a>`)
  }
  return delovi.join(' · ')
}

/** Prekidač između slika istog spomenika iz različitog vremena; jedina slika ima samo oznaku „Nekad“, i to kad je stara.
 * @param {ReturnType<typeof import('./helpers.js').slikeSpomenika>} slike
 * @param {number} izabrana */
export const prekidacSlika = (slike, izabrana) => slike.length < 2 ? slike[0]?.kada ? `<div class="poredjenje"><span>${t(slike[0].kada)}</span></div>` : '' : `
  <div class="poredjenje" role="group" aria-label="${t('poredjenjeSlika')}">
    ${slike.map(({kada}, i) => `<button data-slika="${i}" aria-pressed="${i === izabrana}">${t(kada)}</button>`).join('')}
  </div>
`

export const stilPanela = `
  #panel {
    border-radius: 12px 12px 0 0;
    bottom: 0;
    box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.3);
    left: 0;
    position: fixed;
    right: 0;
  }
`

/** Panel koji se na širokom ekranu otvara desno, ispod pretrage. */
export const stilBocnogPanela = `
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

  header {
    align-items: center;
    border-bottom: 1px solid #e5ddd0;
    display: flex;
    flex: none;
    font-weight: bold;
    justify-content: space-between;
    padding: 4px 4px 4px 16px;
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
`
