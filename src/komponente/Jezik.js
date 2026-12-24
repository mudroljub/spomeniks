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
