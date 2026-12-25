// @ts-check
import {jezik, t} from './jezik.js'
import {escapeHtml} from './helpers.js'

const godinaSnimka = godina => jezik === 'en' ? godina.replace('-ih', 's') : godina

export const upravljajPanelom = (panel, zatvori, naziv, dugme) => {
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
      panel.focus({preventScroll: true})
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
    zatvori()
  })
}

export const stilZaglavlja = `
  h2 {
    font-size: 20px;
  }

  .vise {
    color: var(--boja);
    font-size: 15px;
    font-weight: normal;
    white-space: nowrap;
  }

  .vise:focus-visible {
    outline: 2px solid var(--boja);
    outline-offset: 3px;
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

  .poredjenje button {
    background: none;
    border: none;
    border-radius: 6px;
    color: #fff;
    cursor: pointer;
    font: 13px system-ui, sans-serif;
    height: auto;
    min-height: 40px;
    padding: 4px 12px;
    width: auto;
  }

  .poredjenje button[aria-pressed="true"] {
    background: #fffdf8;
    color: #222;
  }

  .poredjenje button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: -4px;
  }
`

/** Prekidač između slika istog spomenika iz različitog vremena; za jednu sliku je prazan.
 * @param {ReturnType<typeof import('./helpers.js').slikeSpomenika>} slike
 * @param {number} izabrana */
export const prekidacSlika = (slike, izabrana) => slike.length < 2 ? '' : `
  <div class="poredjenje" role="group" aria-label="${t('poredjenjeSlika')}">
    ${slike.map(({kada, godina}, i) => `<button data-slika="${i}" aria-pressed="${i === izabrana}">${t(kada)}${godina ? ` (${escapeHtml(godinaSnimka(godina))})` : ''}</button>`).join('')}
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
