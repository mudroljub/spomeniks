// @ts-check
import {t} from './jezik.js'

export const upravljajPanelom = (panel, zatvori, naziv, dugme, fokusiraj = true) => {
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

export const stilStrelica = `
  .strelica {
    align-items: center;
    background: none;
    border: none;
    color: #fff;
    cursor: pointer;
    display: flex;
    filter: drop-shadow(2px 2px 0 #000);
    padding: 0 8px;
    position: absolute;
    user-select: none;
    z-index: 1;
  }

  .strelica[hidden] {
    display: none;
  }

  .strelica.desna {
    right: 0;
  }

  .strelica:focus-visible {
    outline: 2px solid #fff;
    outline-offset: -2px;
  }

  .strelica svg {
    height: var(--visina-strelice);
    width: calc(var(--visina-strelice) * 0.46);
  }
`

/** Strelice levo i desno, iste na traci fotografija i na slikama jednog spomenika. */
export const strelice = () => [
  ['leva', 'ranijeSlike', '0,24 17,0 24,0 9,24 24,48 17,48'],
  ['desna', 'sledeceSlike', '24,24 7,0 0,0 15,24 0,48 7,48'],
].map(([klasa, naziv, tacke]) => `
  <button class="strelica ${klasa}" aria-label="${t(naziv)}">
    <svg viewBox="0 0 24 48" preserveAspectRatio="none" aria-hidden="true"><polygon points="${tacke}" fill="currentColor"/></svg>
  </button>`).join('')

export const stilSlajdera = `
  ${stilStrelica}
  .traka {
    display: flex;
    overflow-x: auto;
    overscroll-behavior-x: contain;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .traka > * {
    flex: 0 0 100%;
    min-width: 0;
    position: relative;
    scroll-snap-align: start;
    scroll-snap-stop: always;
  }

  @media (prefers-reduced-motion: no-preference) {
    .traka {
      scroll-behavior: smooth;
    }
  }

  .vreme {
    background: rgba(0, 0, 0, 0.5);
    border-radius: 0 0 4px 0;
    color: #fff;
    font-size: 12px;
    left: 0;
    padding: 2px 7px;
    position: absolute;
    top: 0;
  }

  .traka ~ .strelica {
    --visina-strelice: 44px;
    height: 72px;
    min-width: 44px;
    top: calc(50% - 36px);
  }

  .traka ~ .desna {
    justify-content: flex-end;
  }
`

/** „Nekad 1971“, „Nekad 1970-te“ ili „Sad“; jedina slika nema oznaku.
 * @param {ReturnType<typeof import('./helpers.js').slikeSpomenika>[number]} slika */
export const vremeSlike = ({kada, godina}) => {
  if (!kada) return ''
  return [t(kada), godina?.endsWith('-ih') ? t('decenija', godina.slice(0, 4)) : godina].filter(Boolean).join(' ')
}

/** Slike istog spomenika jedna pored druge, sa strelicama; za jednu sliku nema strelica.
 * @param {ReturnType<typeof import('./helpers.js').slikeSpomenika>} slike
 * @param {(slika: ReturnType<typeof import('./helpers.js').slikeSpomenika>[number], i: number) => string} sadrzaj
 * @param {string} [stilTrake] */
export const slajder = (slike, sadrzaj, stilTrake = '') => `
  <div class="traka" style="${stilTrake}" ${slike.length > 1 ? `role="group" aria-label="${t('poredjenjeSlika')}"` : ''}>
    ${slike.map((slika, i) => {
      const vreme = vremeSlike(slika)
      return `<div>${sadrzaj(slika, i)}${vreme ? `<span class="vreme">${vreme}</span>` : ''}</div>`
    }).join('')}
  </div>
  ${slike.length > 1 ? strelice() : ''}
`

/** @param {ParentNode} koren
 * @param {number} pocetna
 * @param {(i: number) => void} [naPromenu] samo kad korisnik pređe na drugu sliku */
export const poveziSlajder = (koren, pocetna, naPromenu) => {
  const traka = koren.querySelector('.traka')
  if (!traka) return
  const [leva, desna] = koren.querySelectorAll('.strelica')
  let izabrana = pocetna
  const oznaci = () => {
    if (!leva) return
    const fokusirana = [leva, desna].find(strelica => strelica.matches(':focus'))
    leva.hidden = !izabrana
    desna.hidden = izabrana === traka.children.length - 1
    if (fokusirana?.hidden) (fokusirana === leva ? desna : leva).focus({preventScroll: true})
  }
  traka.scrollTo({left: pocetna * traka.clientWidth, behavior: 'instant'})
  oznaci()
  traka.addEventListener('scroll', () => {
    const i = Math.round(traka.scrollLeft / traka.clientWidth)
    if (!traka.clientWidth || i === izabrana) return
    izabrana = i
    oznaci()
    naPromenu?.(i)
  })
  const pomeri = smer => traka.scrollTo({left: (izabrana + smer) * traka.clientWidth})
  leva?.addEventListener('click', () => pomeri(-1))
  desna?.addEventListener('click', () => pomeri(1))
}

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
