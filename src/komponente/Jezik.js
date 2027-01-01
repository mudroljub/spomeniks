// @ts-check
import {mapa} from '../klase/mapa.js'
import {jezici, jezik, promeniJezik, t} from '../utils/jezik.js'
import {upravljajPanelom} from '../utils/ui.js'

class Jezik extends HTMLElement {
  connectedCallback() {
    const opis = `${t('izborJezika')}: ${jezici[jezik]}`
    this.innerHTML = `
      <style>
        #jezik, #jezici {
          right: 10px;
          top: calc(10px + var(--ispod-pretrage));
        }

        #jezik {
          background: var(--boja);
          border: 0;
          color: white;
          font: bold 12px system-ui, sans-serif;
          height: 44px;
          width: 44px;
          padding: 0;
        }

        #jezik[aria-busy="true"] {
          font-size: 0;
        }

        #jezik[aria-busy="true"]::before {
          animation: okret 0.8s linear infinite;
          border: 2px solid white;
          border-radius: 50%;
          border-right-color: transparent;
          box-sizing: border-box;
          content: '';
          display: inline-block;
          height: 18px;
          vertical-align: middle;
          width: 18px;
        }

        #jezici {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.35);
          margin-top: 50px;
          overflow: hidden;
          position: absolute;
          z-index: 2;
        }

        #jezici button {
          background: none;
          border: none;
          cursor: pointer;
          display: block;
          font: 16px system-ui, sans-serif;
          min-height: 44px;
          padding: 0 16px 0 36px;
          position: relative;
          text-align: left;
          width: 100%;
        }

        #jezici [aria-current]::before {
          color: var(--boja);
          content: '✓';
          left: 14px;
          position: absolute;
        }

        #jezici button:focus-visible {
          outline: 2px solid var(--boja);
          outline-offset: -3px;
        }

        @media (min-width: 600px) {
          #jezik, #jezici {
            left: 10px;
            right: auto;
            top: calc(112px + var(--ispod-pretrage));
          }
        }
      </style>
      <button class="ikonica" id="jezik" title="${opis}" aria-label="${opis}" aria-controls="jezici" aria-expanded="false">${jezik.toUpperCase()}</button>
      <div id="jezici" hidden>
        ${Object.entries(jezici).map(([oznaka, naziv]) =>
    `<button lang="${oznaka}" data-jezik="${oznaka}"${oznaka === jezik ? ' aria-current="true"' : ''}>${naziv}</button>`).join('')}
      </div>
    `
    const dugme = this.querySelector('#jezik')
    const meni = /** @type {HTMLElement} */ (this.querySelector('#jezici'))
    const zatvori = () => { meni.hidden = true }
    upravljajPanelom(meni, zatvori, t('izborJezika'), () => dugme)
    dugme.addEventListener('click', () => {
      dugme.focus() // Safari ne fokusira dodirnuto dugme, pa se fokus ne bi vratio na njega
      meni.hidden = !meni.hidden
    })
    meni.addEventListener('click', e => {
      const izabran = /** @type {HTMLElement} */ (e.target).closest('button')?.dataset.jezik
      if (!izabran) return
      zatvori()
      if (izabran === jezik) return
      const {skrol} = /** @type {any} */ (document.querySelector('stranica-entiteta')) ?? {}
      promeniJezik(izabran, {promenaJezika: true, pogled: {centar: mapa.getCenter(), zum: mapa.getZoom()}, skrol})
    })
    document.addEventListener('pointerdown', e => {
      if (!this.contains(/** @type {Node} */ (e.target))) zatvori()
    })
  }
}

customElements.define('dugme-jezik', Jezik)
