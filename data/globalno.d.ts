// Leaflet se učitava kao skripta (lib/leaflet/leaflet.js), bez svojih tipova.
declare const L: any

// skraćenica iz utils/helpers.js: element.on(...) je element.addEventListener(...)
interface Element {
  on: Element['addEventListener']
  // u aplikaciji su svi elementi HTML, pa pretraga podrazumevano vraća HTMLElement, a po oznaci ("input") njen tip;
  // oba oblika moraju biti ovde, jer ove najave imaju prednost nad ugrađenim
  closest<K extends keyof HTMLElementTagNameMap>(selectors: K): HTMLElementTagNameMap[K] | null
  closest<E extends Element = HTMLElement>(selectors: string): E | null
}

interface ParentNode {
  querySelector<K extends keyof HTMLElementTagNameMap>(selectors: K): HTMLElementTagNameMap[K] | null
  querySelector<E extends Element = HTMLElement>(selectors: string): E | null
  querySelectorAll<K extends keyof HTMLElementTagNameMap>(selectors: K): NodeListOf<HTMLElementTagNameMap[K]>
  querySelectorAll<E extends Element = HTMLElement>(selectors: string): NodeListOf<E>
}
