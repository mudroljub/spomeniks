// @ts-check
/**
 * Preuzima podatke koji se ne čuvaju pri instalaciji, nego tek kad zatrebaju (spisak `naZahtev` u sw.js).
 * Pri prvoj poseti worker još ne vidi zahteve stranice, pa mu se kaže šta da sačuva za rad bez interneta.
 * @param {string} putanja
 * @param {AbortSignal} [signal]
 */
export const ucitajPaket = async (putanja, signal) => {
  const odgovor = await fetch(putanja, {signal})
  if (!odgovor.ok) throw new Error(`${putanja}: HTTP ${odgovor.status}`)
  const podaci = await odgovor.json()
  navigator.serviceWorker?.ready.then(({active}) => active.postMessage({vrsta: 'SACUVAJ', putanja}))
  return podaci
}
