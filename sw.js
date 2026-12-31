// rad bez signala: aplikacija i podaci se cuvaju odmah, a delovi mape i slike kad se jednom pogledaju
// Generise node alati/otisak.mjs; integritet proverava otisak resursa.
const VERZIJA = 'd86bc790101323922219'
const APLIKACIJA = `spomenici-aplikacija-${VERZIJA}`
const MAPA = 'spomenici-mapa'
const MAPA_IZBLIZA = 'spomenici-mapa-izbliza'
const SLIKE = 'spomenici-slike'
const KLIJENTI = 'spomenici-klijenti'
const rokSlike = 24 * 60 * 60 * 1000

const najviseUnosa = {[MAPA]: 4000, [MAPA_IZBLIZA]: 700, [SLIKE]: 1500}

// Komplet aplikacije se cuva pri instalaciji; fotografije i plocice mape tokom obilaska.
const fajlovi = [
  './',
  'index.html',
  'src/main.js',
  'src/style.css',
  'manifest.json',
  'favicon.ico',
  'data/spomenici-istaknuti.json',
  'data/spomenici-ostali.json',
  'data/autori.json',
  'data/posvete.json',
  'data/detalji.json',
  'data/ture.json',
  'data/van-mape/bez_lokacije.json',
  'src/klase/Marker.js',
  'src/klase/mapa.js',
  'src/klase/prikazAutora.js',
  'src/komponente/Detalji.js',
  'src/komponente/Filteri.js',
  'src/komponente/IzborVrsta.js',
  'src/komponente/VisestrukiIzbor.js',
  'src/komponente/Jezik.js',
  'src/komponente/Legenda.js',
  'src/komponente/Prijava.js',
  'src/komponente/Lokator.js',
  'src/komponente/Najblizi.js',
  'src/komponente/Pretraga.js',
  'src/komponente/Ruta.js',
  'src/komponente/Slajder.js',
  'src/komponente/Slika.js',
  'src/komponente/StranicaAutora.js',
  'src/komponente/UvecanaSlika.js',
  'src/utils/helpers.js',
  'src/utils/clanci.js',
  'src/utils/wikiProfilAutora.js',
  'src/utils/ikonice.js',
  'src/utils/indeks.js',
  'src/utils/jezik.js',
  'src/utils/padezi.js',
  'src/utils/paketi.js',
  'src/utils/podaci.js',
  'src/utils/prevodi.js',
  'src/utils/skladiste.js',
  'src/utils/ui.js',
  'src/utils/azuriranje.js',
  'src/utils/prijava.js',
  'src/utils/podesavanja.js',
  'src/utils/oznake.js',
  'src/utils/ruta.js',
  'src/utils/ture.js',
  'src/utils/vaznost.js',
  'src/utils/raspored.js',
  'src/utils/vidljivost.js',
  'slike/markeri/priblizno.svg',
  'slike/markeri/posecen.svg',
  'slike/markeri/lista.svg',
  ...['spomenik', 'spomen-park', 'spomen-obelezje', 'spomen-cesma', 'spomen-groblje', 'groblje', 'muzej', 'spomen-kuca', 'spomen-ploca', 'reljef', 'freska', 'bista', 'statua'].flatMap(tip =>
    ['postoji', 'rusevina', 'uklonjen'].map(stanje => `slike/markeri/${tip}-${stanje}.svg`)),
  'slike/ui/lokator.svg',
  'slike/ikone/logo-192.png',
  'lib/leaflet/leaflet.css',
  'lib/leaflet/leaflet.js',
  'lib/minisearch/minisearch.js',
]

// Cuva se tek kad korisnik prvi put zatrazi (natpis, engleski ili ruski jezik); otisak ih racuna jer ostaju uz izdanje.
const naZahtev = [
  'data/natpisi.json',
  'data/prevodi-en.json',
  'data/opisi-en.json',
  'data/prevodi-ru-ui.json',
  'data/prevodi-ru-nazivi.json',
  'data/prevodi-ru-nazivi-bez-lokacije.json',
  'data/prevodi-ru-detalji.json',
  'data/prevodi-ru-natpisi.json',
]

self.addEventListener('install', e => {
  // Nova verzija ceka zatvaranje starih kartica; njihov worker i kes ostaju netaknuti.
  e.waitUntil(caches.open(APLIKACIJA).then(kes => kes.addAll(fajlovi)))
})

const kljucKlijenta = id => new URL(`.klijenti/${id}`, self.registration.scope).href
const nasiKlijenti = async () => (await self.clients.matchAll({type: 'window', includeUncontrolled: true}))
  .filter(klijent => klijent.url.startsWith(self.registration.scope))

const ocistiIzdanja = async (sva = false) => {
  const zivi = new Set((await nasiKlijenti()).map(k => kljucKlijenta(k.id)))
  const veze = await caches.open(KLIJENTI)
  const potrebni = new Set([APLIKACIJA])
  const zastarela = new Set()
  for (const zahtev of await veze.keys()) {
    const odgovor = await veze.match(zahtev)
    if (!odgovor) continue
    const izdanje = await odgovor.text()
    if (zivi.has(zahtev.url)) potrebni.add(izdanje)
    else { zastarela.add(izdanje); await veze.delete(zahtev) }
  }
  if (sva) (await caches.keys()).filter(ime => ime.startsWith('spomenici-aplikacija-')).forEach(ime => zastarela.add(ime))
  await Promise.all([...zastarela].filter(ime => ime.startsWith('spomenici-aplikacija-')
    && !potrebni.has(ime)).map(ime => caches.delete(ime)))
}

self.addEventListener('activate', e => e.waitUntil((async () => {
  await Promise.all([skrati(MAPA), skrati(MAPA_IZBLIZA), skrati(SLIKE)])
  await ocistiIzdanja(true)
  const veze = await caches.open(KLIJENTI)
  for (const klijent of await nasiKlijenti())
    if (await veze.match(kljucKlijenta(klijent.id))) klijent.postMessage({vrsta: 'OSVEZI_IZDANJE'})
})()))

self.addEventListener('message', e => {
  if (e.data?.vrsta === 'VERZIJA') e.ports?.[0]?.postMessage({izdanje: APLIKACIJA})
  if (e.data?.vrsta === 'SPREMAN') e.waitUntil(ocistiIzdanja())
  if (e.data?.vrsta === 'SACUVAJ' && naZahtev.includes(e.data.putanja)) e.waitUntil(caches.open(APLIKACIJA)
    .then(async kes => await kes.match(e.data.putanja) || kes.addAll([e.data.putanja])).catch(() => {}))
  if (e.data?.vrsta !== 'AKTIVIRAJ') return
  e.waitUntil((async () => {
    const prethodni = e.data.prethodni
    if (!prethodni?.startsWith('spomenici-aplikacija-') || !(await caches.has(prethodni))) throw new Error('Nepoznato prethodno izdanje')
    const veze = await caches.open(KLIJENTI)
    for (const klijent of await nasiKlijenti()) {
      const kljuc = kljucKlijenta(klijent.id)
      if (!(await veze.match(kljuc))) await veze.put(kljuc, new Response(prethodni))
    }
    // Svaka stara stranica ostaje vezana za stare resurse dok se njeno ponovno ucitavanje ne zavrsi.
    await self.skipWaiting()
    e.ports?.[0]?.postMessage({uspeh: true})
  })().catch(() => e.ports?.[0]?.postMessage({uspeh: false})))
})

const jeMapa = url => url.hostname === 'server.arcgisonline.com'
const jeMapaIzbliza = url => url.hostname === 'tiles.stadiamaps.com'
const jeSlika = url => url.origin === location.origin && /\/slike\/(spomenici|male|poredjenje)\//.test(url.pathname)

// brise najstarije unose kad ih ima previse
const skrati = async ime => {
  const kes = await caches.open(ime)
  const kljucevi = await kes.keys()
  const visak = kljucevi.length - najviseUnosa[ime]
  await Promise.all(kljucevi.slice(0, Math.max(visak, 0)).map(k => kes.delete(k)))
}

const redoviUpisa = new Map()
const kljuceviKesa = new Map()

// neuspeo upis (npr. pun disk) ne sme da pokvari odgovor koji je vec stigao
const sacuvaj = (e, ime, kljuc, odgovor) => {
  let kopija = odgovor.clone()
  if (ime === SLIKE) {
    const headers = new Headers(kopija.headers)
    headers.set('X-Spomeniks-Provereno', String(Date.now()))
    headers.set('X-Spomeniks-Izdanje', VERZIJA)
    kopija = new Response(kopija.body, {status: kopija.status, statusText: kopija.statusText, headers})
  }
  const upis = (redoviUpisa.get(ime) || Promise.resolve()).catch(() => {}).then(async () => {
    const kes = await caches.open(ime)
    if (!kljuceviKesa.has(ime)) kljuceviKesa.set(ime, new Map((await kes.keys()).map(k => [k.url, k])))
    const kljucevi = kljuceviKesa.get(ime)
    await kes.put(kljuc, kopija)
    const url = typeof kljuc === 'string' ? kljuc : kljuc.url
    // ponovni upis premesta unos na kraj kesa, pa i ovde postaje najnoviji
    kljucevi.delete(url)
    kljucevi.set(url, kljuc)
    while (kljucevi.size > najviseUnosa[ime]) {
      const [najstariji, zahtev] = kljucevi.entries().next().value
      await kes.delete(zahtev)
      kljucevi.delete(najstariji)
    }
  })
  redoviUpisa.set(ime, upis)
  e.waitUntil(upis.catch(() => {}))
}

// Mapa se uzima iz kesa; fotografija se u pozadini proverava jer se menja pod istim URL-om.
const prvoKes = async (e, ime) => {
  const zahtev = e.request
  const kes = await caches.open(ime)
  const sacuvano = await kes.match(zahtev.url)
  const sveza = sacuvano && sacuvano.headers.get('X-Spomeniks-Izdanje') === VERZIJA
    && Date.now() - Number(sacuvano.headers.get('X-Spomeniks-Provereno')) < rokSlike
  if (sacuvano && (ime !== SLIKE || sveza)) return sacuvano
  // cors umesto no-cors, da bi odgovor mogao da se sacuva bez preteranog zauzimanja prostora
  const mreza = fetch(zahtev.url, {
    mode: 'cors',
    cache: ime === SLIKE ? 'no-cache' : 'default',
    credentials: 'omit',
    referrer: zahtev.referrer,
    referrerPolicy: zahtev.referrerPolicy,
  }).catch(() => fetch(zahtev)).then(odgovor => {
    if (odgovor.ok) sacuvaj(e, ime, zahtev.url, odgovor)
    return odgovor
  })
  e.waitUntil(mreza.catch(() => {}))
  return sacuvano || mreza
}

// Instalirani resursi se nikada ne prepisuju pojedinacnim zahtevima drugih kartica.
const izIzdanja = async e => {
  const veza = e.request.mode !== 'navigate' && e.clientId
    && await (await caches.open(KLIJENTI)).match(kljucKlijenta(e.clientId))
  const izdanje = veza ? await veza.text() : APLIKACIJA
  const kes = await caches.open(izdanje)
  const sacuvano = await kes.match(e.request, {ignoreSearch: true})
  if (sacuvano) return sacuvano
  const odgovor = await fetch(e.request)
  if (odgovor.ok && naZahtev.some(ime => new URL(ime, self.registration.scope).href === e.request.url))
    e.waitUntil(kes.put(e.request, odgovor.clone()).catch(() => {}))
  return odgovor
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return
  const url = new URL(e.request.url)
  if (jeMapa(url)) e.respondWith(prvoKes(e, MAPA))
  else if (jeMapaIzbliza(url)) e.respondWith(prvoKes(e, MAPA_IZBLIZA))
  else if (jeSlika(url)) e.respondWith(prvoKes(e, SLIKE))
  else if (url.origin === location.origin) e.respondWith(izIzdanja(e))
})
