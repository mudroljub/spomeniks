// @ts-check
import {bezbedanLink} from './helpers.js'
import {jezik as jezikAplikacije} from './jezik.js'

/** Srpska Vikipedija sama prebacuje ćirilicu u latinicu; ruskom čitaocu ostaje ćirilica.
 * @param {string | undefined} link */
export const wikiClanak = link => {
  const izvor = bezbedanLink(link)
  if (!izvor) return
  const url = new URL(izvor)
  const jezik = url.hostname.match(/^([a-z][a-z0-9-]*)\.wikipedia\.org$/u)?.[1]
  const naslov = url.pathname.match(/^\/(?:wiki|sr-el|sr-ec)\/(.+)$/u)?.[1]
  if (!jezik || !naslov) return
  return jezik === 'sr' && jezikAplikacije !== 'ru' ? {url, naslov, jezik: 'sr-Latn', varijanta: 'sr-el'} : {url, naslov, jezik}
}

const wikiStrana = async (domen, parametri, otkazivanje) => {
  try {
    const upit = new URLSearchParams({action: 'query', format: 'json', formatversion: '2', origin: '*',
      ...parametri})
    const signal = AbortSignal.any([otkazivanje, AbortSignal.timeout(6000)])
    const odgovor = await fetch(`https://${domen}/w/api.php?${upit}`, {
      signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
    })
    if (!odgovor.ok) return
    return (await odgovor.json()).query?.pages?.[0]
  } catch {
    // Spisak spomenika je dostupan i kad je Wikipedia privremeno nedostupna.
  }
}

/** @param {NonNullable<ReturnType<typeof wikiClanak>>} clanak
 * @param {AbortSignal} signal */
export const ucitajWikiProfil = async ({url, naslov, varijanta}, signal) => {
  let naslovClanka
  try { naslovClanka = decodeURIComponent(naslov) } catch { return }
  const strana = await wikiStrana(url.hostname, {titles: naslovClanka, redirects: '1',
    prop: 'extracts|pageprops|pageimages', exintro: '1', explaintext: '1', ppprop: 'disambiguation',
    piprop: 'name|thumbnail', pithumbsize: '240', pilicense: 'free',
    ...varijanta && {variant: varijanta}}, signal)
  if (!strana || strana.missing || Object.hasOwn(strana.pageprops ?? {}, 'disambiguation')) return
  const uvod = strana.extract?.trim().split('\n', 1)[0].trim()
  const {source, width, height} = strana.thumbnail ?? {}
  const adresaSlike = bezbedanLink(source)
  const zbirka = adresaSlike.match(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/([a-z0-9_-]+)\//u)?.[1]
  if (!strana.pageimage || !zbirka) return {uvod}

  const domen = zbirka === 'commons' ? 'commons.wikimedia.org' : url.hostname
  const odnosVisine = Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0 ? height / width : undefined
  return {uvod, slika: {url: adresaSlike, domen, fajl: strana.pageimage, odnosVisine}}
}

/** @param {{domen: string, fajl: string}} slika @param {AbortSignal} signal */
export const ucitajWikiPotpisSlike = async ({domen, fajl}, signal) => {
  const strana = await wikiStrana(domen, {titles: `File:${fajl}`, redirects: '1', prop: 'imageinfo',
    iiprop: 'url|extmetadata', iiextmetadatafilter: 'Artist|Attribution|LicenseShortName|NonFree|AttributionRequired'}, signal)
  const zapis = strana?.imageinfo?.[0]
  const meta = zapis?.extmetadata
  const izvor = bezbedanLink(zapis?.descriptionurl)
  const licenca = meta?.LicenseShortName?.value
  if (!izvor || !licenca || meta.NonFree?.value === 'true') return

  const tekst = document.createElement('template')
  tekst.innerHTML = meta.Attribution?.value || meta.Artist?.value || ''
  const autor = tekst.content.textContent.replace(/\s+/gu, ' ').trim()
  if (!autor && meta.AttributionRequired?.value !== 'false') return
  return {izvor, potpis: [autor, licenca].filter(Boolean).join(', ')}
}
