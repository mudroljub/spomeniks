// @ts-check
import {jezik, promeniJezik} from '../utils/jezik.js'

class Jezik extends HTMLElement {
  connectedCallback() {
    const drugi = jezik === 'sh' ? 'en' : 'sh'
    this.innerHTML = `
      <style>
        #jezik {
          background: var(--boja);
          border: 0;
          color: white;
          font: bold 12px system-ui, sans-serif;
          height: 44px;
          width: 44px;
          padding: 0;
          right: 10px;
          top: calc(10px + var(--ispod-pretrage));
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

        @media (min-width: 600px) {
          #jezik {
            left: 10px;
            right: auto;
            top: calc(112px + var(--ispod-pretrage));
          }
        }
      </style>
      <button class="ikonica" id="jezik" title="${drugi === 'sh' ? 'Srpskohrvatski' : 'English'}">${drugi.toUpperCase()}</button>
    `
    this.querySelector('button').addEventListener('click', () => promeniJezik(drugi))
  }
}

customElements.define('dugme-jezik', Jezik)
