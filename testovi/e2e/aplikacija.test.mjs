// node --test testovi/e2e — glavni tokovi aplikacije u Chrome-u bez prozora, na ekranu telefona
// pokrece sopstveni server, pa ne trazi nista upaljeno; traje oko minut i po
import {test, before, after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ucitajBazu} from '../../alati/baza.mjs'
import {otvoriPregledac, pokreniServer, sleep} from '../../alati/pregledac.mjs'
import {najmanjiZum, vrstePoVaznosti, vrsteFiltera, pocetneVrsteTura} from '../../src/utils/vaznost.js'

let pregledac, server
const greske = []

before(async () => {
  server = await pokreniServer()
  pregledac = await otvoriPregledac()
  const {send, slusaj} = pregledac
  await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  await send('Emulation.setTouchEmulationEnabled', {enabled: true})
  await send('Page.enable')
  await send('Runtime.enable')
  slusaj(m => {
    if (m.method !== 'Runtime.exceptionThrown') return
    const detalji = m.params.exceptionDetails
    const url = detalji.url ?? detalji.stackTrace?.callFrames[0]?.url
    if (url?.startsWith('chrome-extension://')) return
    greske.push(detalji.exception?.description ?? detalji.text)
  })
})

after(async () => {
  server?.zatvori()
  await pregledac?.zatvori()
})

const izvrsi = izraz => pregledac.izvrsi(izraz)

// Kad je istorija puna (50 stavki), Chrome prvo briše one napravljene bez korisnikovog dodira, pa bi „nazad“ preskočio mapu.
const klikni = element => pregledac.send('Runtime.evaluate', {expression: `${element}.click()`, userGesture: true})

// izraz se ponavlja dok ne vrati istinitu vrednost; izuzetak dok se ceka (npr. element jos ne postoji) je deo cekanja
const sacekaj = async (izraz, opis, rok = 15000) => {
  let greska
  for (const kraj = Date.now() + rok; Date.now() < kraj; await sleep(200)) {
    try {
      const v = await izvrsi(izraz)
      if (v) return v
    } catch (e) {
      greska = e
    }
  }
  assert.fail(`nije se desilo: ${opis}${greska ? ` (poslednja greška: ${greska.message})` : ''}`)
}

// prelaz na isti URL sa drugim #id ne ucitava stranicu ponovo, pa se ide preko prazne
const otvori = async (hash = '') => {
  await pregledac.send('Page.navigate', {url: 'about:blank'})
  await pregledac.send('Page.navigate', {url: server.adresa + hash})
  await sacekaj("document.querySelectorAll('.leaflet-marker-pane img').length", 'obelisci na mapi')
  await sacekaj("document.documentElement.dataset.podaci === 'svi'", 'svi podaci')
  // prozor spomenika i ture se preuzimaju posle prvog crtanja i pod opterecenjem mogu stici posle podataka
  await sacekaj("!!(document.querySelector('planer-rute') && document.querySelector('detalji-spomenika'))", 'odlozeni paneli')
}

const SPOMENICI_IZ_FAJLOVA = `import('./src/utils/podaci.js').then(({izPolja}) => Promise.all(
  ['data/spomenici-istaknuti.json', 'data/spomenici-ostali.json'].map(f => fetch(f).then(r => r.json()).then(izPolja)))).then(d => d.flat())`

// dodiruje samo redove čiji izbor treba promeniti, kao korisnik
const izaberiVrste = (vlasnik, vrste) => izvrsi(`{
  const spisak = document.querySelector('${vlasnik}').izborVrsta.shadowRoot
  for (const red of spisak.querySelectorAll('[data-opcija]')) {
    const polje = red.querySelector('input')
    if (polje.checked !== ${JSON.stringify(vrste)}.includes(red.dataset.opcija)) polje.click()
  }
}`)

// nacrtana slika markera ima obrub i nema više naziv fajla, pa se čita iz podešavanja ikonice
const SLIKE_MARKERA = `import('./src/klase/mapa.js').then(({mapa}) => {
  const slike = []
  mapa.eachLayer(({options: {icon}}) => icon?.options.className?.includes('oznaka-spomenika') && slike.push(icon.options.html.match(/src="([^"]+)"/)[1]))
  return slike
})`

const BROJ = `[...document.querySelectorAll('polje-pretraga :is(.otvori-rezultate, .broj, #spisak-rezultata header span)')]
  .find(element => element.checkVisibility())?.textContent.match(/\\d+/)?.[0]`

const izaberiJezik = async jezik => {
  await klikni("document.querySelector('#jezik')")
  await klikni(`document.querySelector('#jezici [data-jezik="${jezik}"]')`)
}

const naJeziku = async (jezik, radnja) => {
  await pregledac.send('Page.navigate', {url: server.adresa + 'manifest.json'})
  await izvrsi(`localStorage.setItem('spomenici-jezik', '${jezik}')`)
  try {
    await radnja()
  } finally {
    await izvrsi("localStorage.removeItem('spomenici-jezik')")
  }
}

const RUSKI_FAJLOVI = `performance.getEntriesByType('resource').map(({name}) => name.match(/prevodi-ru-(.+)\\.json/)?.[1]).filter(Boolean).sort()`

const sacekajTraku = () => sacekaj(`import('./src/klase/mapa.js').then(({mapa}) => {
  const s=document.querySelector('nav-slajder')
  const slike=new Set(document.querySelector('polje-pretraga').filtrirano
    .filter(x=>x.dajSliku && mapa.getBounds().contains(x.marker.dajPoziciju())).map(x=>x.dajSliku))
  return s.zum===mapa.getZoom() && s.slike.length===slike.size && s.slike.every(f=>slike.has(f))
})`, 'traka prati zavrseno pomeranje mape')

test('alat za pregledač prijavljuje grešku izraza i komande', async () => {
  await assert.rejects(izvrsi("throw new Error('proba')"), /proba/)
  await assert.rejects(pregledac.send('Nepostojeci.metod'), /Nepostojeci\.metod/)
})

test('mapa prikazuje obeliske', async () => {
  await otvori()
  assert.ok(await izvrsi("document.querySelectorAll('.leaflet-marker-pane img').length") > 0)
  const poruka = "document.querySelector('planer-rute').shadowRoot.querySelector('#prazna')"
  assert.equal(await izvrsi(`${poruka}.querySelector('b')?.textContent`), 'Dodaj u turu')
  assert.ok(!(await izvrsi(`${poruka}.textContent`)).includes('<b>'))
})

test('čuveno groblje zadržava ikonicu i vrstu, vidi se od početka i ulazi u turu čuvenih', async () => {
  await otvori('#mostar-partizansko-groblje')
  const rezultat = await izvrsi(`(async () => {
    const s = document.querySelector('planer-rute').stavke.get('mostar-partizansko-groblje').spomenik
    const {izgledMarkera} = await import('./src/utils/ikonice.js')
    const {cuven, najmanjiZum} = await import('./src/utils/vaznost.js')
    const {sastaviTure} = await import('./src/utils/ture.js')
    return {vrsta: s.vrsta, cuven: cuven(s), ikonica: izgledMarkera(s).slika,
      zum: najmanjiZum(s, 'telefon'),
      uTuri: sastaviTure([{oblast: {drzave: [s.drzava]}, samoCuveni: true}], [s], [])[0].spomenici.length,
      marker: document.querySelector('detalji-spomenika').marker.izgled.slika}
  })()`)
  assert.deepEqual(rezultat, {vrsta: 'spomen-groblje', cuven: true, ikonica: 'slike/markeri/spomen-groblje-postoji.svg',
    zum: 0, uTuri: 1, marker: 'slike/markeri/spomen-groblje-postoji.svg'})
})

test('oznake vrsta prate UI nazive i sve njihove ikonice postoje', async () => {
  await otvori()
  const greskeVrsta = await izvrsi(`(async () => {
    const {vrstePoVaznosti} = await import('./src/utils/vaznost.js')
    const {t} = await import('./src/utils/jezik.js')
    const {izgledMarkera} = await import('./src/utils/ikonice.js')
    const greske = []
    for (const vrsta of vrstePoVaznosti) {
      const naziv = t(vrsta).normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase()
      if (naziv !== vrsta) greske.push(vrsta + ': ' + naziv)
      for (const stanje of [undefined, 'rusevine', 'uklonjen']) {
        const {slika} = izgledMarkera({vrsta, stanje})
        if (!(await fetch(slika)).ok) greske.push(slika)
      }
    }
    return greske
  })()`)
  assert.deepEqual(greskeVrsta, [])
})

test('legenda, filteri i izbor ture prate redosled vrsta', async () => {
  await otvori()
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const prikaz = await izvrsi(`(async () => {
    const {vrstePoVaznosti, vrsteFiltera} = await import('./src/utils/vaznost.js')
    const {t} = await import('./src/utils/jezik.js')
    const legenda = document.querySelector('dugme-legenda').shadowRoot
    const vrste = selektor => [...document.querySelector(selektor).izborVrsta.shadowRoot.querySelectorAll('[data-opcija]')].map(o => o.dataset.opcija)
    return {
      redosled: vrstePoVaznosti,
      legenda: [...legenda.querySelectorAll('.sadrzaj > div:first-child .stavka b')].map(b => b.textContent),
      naziviLegende: vrsteFiltera.map(v => t(v)),
      filteri: vrste('panel-filteri'),
      izborTure: vrste('planer-rute'),
    }
  })()`)
  assert.deepEqual(prikaz.redosled, vrstePoVaznosti)
  assert.deepEqual(prikaz.legenda, prikaz.naziviLegende)
  assert.deepEqual(prikaz.filteri, vrsteFiltera)
  assert.deepEqual(prikaz.izborTure, prikaz.redosled)
})

test('legenda i filteri imaju iste nazive i opise vrsta', async () => {
  await otvori()
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  await izvrsi(`document.querySelector('panel-filteri').shadowRoot.querySelector('.upitnik[data-grupa="tip"]').click()`)
  const tekstovi = (element, stavke) => izvrsi(`[...document.querySelector('${element}').shadowRoot.querySelectorAll('${stavke}')].map(s => s.lastElementChild.innerHTML)`)
  const uLegendi = await tekstovi('dugme-legenda', '.vrste .stavka')
  assert.equal(uLegendi.length, vrsteFiltera.length)
  assert.deepEqual(await tekstovi('panel-filteri', '.opisi li'), uLegendi)
})

test('filter Bista prikazuje i zbirne zapise i pojedinačne biste', async () => {
  const id = 'beograd-novi-beograd-biste-sedam-sekretara-skoj-a'
  await otvori('#' + id)
  const detalji = "document.querySelector('detalji-spomenika')"
  await sacekaj(`${detalji}.shadowRoot.querySelectorAll('.clanovi a').length === 7`, 'sedam članova celine')
  assert.equal(await izvrsi(`${detalji}.marker.element.getElement().querySelector('.broj-u-celini').textContent`), '7')
  assert.match(await izvrsi(`${detalji}.marker.element.options.icon.options.html`), /markeri\/bista-postoji\.svg/)
  const pretraga = "document.querySelector('polje-pretraga')"
  await izvrsi(`${pretraga}.dugme.click()`)
  await izaberiVrste('panel-filteri', ['bista'])
  const prikaz = await izvrsi(`(() => {
    const p = ${pretraga}
    const red = p.filteri.izborVrsta.shadowRoot.querySelector('[data-opcija="bista"]')
    const broj = Number(red.querySelector('.broj').textContent)
    const svi = p.filtrirano
    const clanovi = svi.filter(({spomenik}) => spomenik.celina === '${id}').map(({spomenik}) => spomenik.vrsta)
    p.polje.value = 'sedam sekretara'
    p.pretrazi()
    return {
      naziv: red.textContent,
      ukupanBroj: broj === svi.length,
      vrste: [...new Set(svi.map(({spomenik}) => spomenik.vrsta))].sort(),
      rezultat: p.filtrirano.map(({spomenik}) => [spomenik.id, spomenik.vrsta]),
      clanovi,
      brojBisti: p.stavke.find(({spomenik}) => spomenik.id === '${id}').marker.brojBisti,
    }
  })()`)
  assert.match(prikaz.naziv, /^Bista/)
  assert.deepEqual(prikaz.vrste, ['bista', 'biste'])
  assert.ok(prikaz.ukupanBroj)
  assert.deepEqual(prikaz.rezultat, [[id, 'biste']])
  assert.deepEqual(prikaz.clanovi, Array(7).fill('bista'))
  assert.equal(prikaz.brojBisti, 7)
})

test('Više vodi na članak o spomeniku, a bez članka se ne prikazuje', async () => {
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  for (const [id, link] of [
    ['beograd-spomen-park-topovske-supe', 'https://www.danubeogradu.rs/2021/01/kultura-secanja-info-tabla-o-logoru-topovske-supe/'],
    ['kolasin-spomenik-veljku-vlahovicu', 'https://skulptura-hronologijaizlaganja.rs/spomenik-veljku-vlahovicu-kolasin/'],
    ['maribor-boris-kidric', null],
  ]) {
    await otvori('#' + id)
    await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === " + JSON.stringify(id), 'otvoren spomenik')
    if (link) await sacekaj(`${prozor}.querySelector('a.vise')`, 'učitani detalji spomenika')
    assert.equal(await izvrsi(`${prozor}.querySelector('a.vise')?.href ?? null`), link)
  }
  const neispravni = await izvrsi(`import('./src/utils/clanci.js').then(({jeClanak,clanakSpomenika}) =>
    [...document.querySelector('planer-rute').stavke.values()].flatMap(({spomenik:s}) => {
      const greske = ['wiki','wikiEn'].filter(f=>s[f]&&!jeClanak(s[f]))
      if (!s.wiki&&!s.wikiEn&&clanakSpomenika(s)) greske.push('rezervni izvor')
      return greske.map(f=>s.id+': '+f)
    }))`)
  assert.deepEqual(neispravni, [])
})

test('link #id otvara prozor spomenika', async () => {
  await otvori('#banja-luka-maslesa')
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const naslov = await sacekaj(`${prozor}.querySelector('h2')?.textContent.trim()`, 'naslov prozora')
  assert.match(naslov, /Masle/)
  assert.match(await izvrsi(`${prozor}.querySelector('.mesto').textContent`), /Banja Luka/)
  assert.equal(await izvrsi(`${prozor}.querySelector('.vrsta').textContent`), 'Bista')
})

test('neispravan #id ne prekida učitavanje, a nov #id u otvorenoj aplikaciji otvara spomenik', async () => {
  await otvori('#%')
  await izvrsi("location.hash = '#mostar-partizansko-groblje'")
  await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === 'mostar-partizansko-groblje'", 'otvoren spomenik iz novog linka')
})

test('staro stanje se prikazuje uz godinu podatka, bez naziva i linka izvora', async () => {
  const {id, stanjeGodina} = ucitajBazu().find(s => s.stanje === 'ostecen' && s.stanjeGodina)
  await otvori('#' + id)
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const stanje = await sacekaj(`${prozor}.querySelector('.stanje')?.textContent.match(/.*\\(.*/)?.[0]`, 'stanje spomenika sa godinom iz detalja')
  assert.ok(stanje.includes(`(podatak iz ${stanjeGodina})`), stanje)
  assert.doesNotMatch(stanje, /Hrženjak/)
  assert.equal(await izvrsi(`${prozor}.querySelector('.stanje a')`), null)
  await otvori('#banja-luka-maslesa')
  await sacekaj(`${prozor}.querySelector('h2')`, 'drugi spomenik')
  assert.equal(await izvrsi(`${prozor}.querySelector('.stanje a')?.textContent || ''`), '')
})

test('na računaru je početna mapa centrirana iznad trake sa fotografijama, a na telefonu je pogled stalan', async () => {
  const mere = `import('./src/klase/mapa.js').then(({mapa}) => {
    const sever = mapa.latLngToContainerPoint([46.88, 13.38]), jug = mapa.latLngToContainerPoint([40.85, 23.04])
    return {gore: sever.y, dole: document.querySelector('nav-slajder').getBoundingClientRect().top - jug.y, levo: sever.x, desno: mapa.getSize().x - jug.x,
      centar: [mapa.getCenter().lat.toFixed(2), mapa.getCenter().lng.toFixed(2)], zum: mapa.getZoom()}
  })`
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1200, height: 950, deviceScaleFactor: 1, mobile: false})
    await otvori()
    const {gore, dole, levo, desno, zum} = await izvrsi(mere)
    assert.equal(zum, 7)
    assert.ok(gore > 0 && dole > 0 && Math.abs(gore - dole) <= 3, `gore ${gore}, dole ${dole}`)
    assert.ok(Math.abs(levo - desno) <= 3, `levo ${levo}, desno ${desno}`)
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
  await otvori()
  const {centar, zum} = await izvrsi(mere)
  assert.deepEqual({centar, zum}, {centar: ['44.10', '18.69'], zum: 7})
})

test('prozor se otvara na današnjoj fotografiji, i kad je glavna slika stara', async () => {
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const prikazana = `${prozor}.querySelector('#uvecaj img').getAttribute('src')`
  const izabrano = `${prozor}.querySelector('.poredjenje [aria-pressed="true"]')?.dataset.slika`
  const saPoredjenjem = ucitajBazu().filter(s => s.poredjenje)
  for (const kada of ['sad', 'nekad']) {
    const {id, slika, poredjenje} = saPoredjenjem.find(s => s.poredjenje[0].kada === kada)
    await otvori('#' + id)
    await sacekaj(izabrano, 'prekidač slika')
    assert.equal(await izvrsi(prikazana), kada === 'sad' ? poredjenje.at(-1).slika : slika, id)
    await izvrsi(`${prozor}.querySelector('[data-slika="0"]').click()`)
    assert.equal(await izvrsi(prikazana), kada === 'sad' ? slika : poredjenje[0].slika, id)
  }
})

test('položena slika u poređenju popunjava okvir, a preširoka stoji cela uz gornju ivicu sa potpisom uz svoju donju', async () => {
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const uzOkvir = 4 / 3
  const siroka = ucitajBazu().find(s => s.poredjenje?.[0].kada === 'nekad' && s.slikaPotpis
    && s.slikaOdnos > uzOkvir / 0.8 && s.poredjenje[0].odnos < uzOkvir).id
  const izmeri = async id => {
    await otvori('#' + id)
    await sacekaj(`${prozor}.querySelector('#uvecaj img')?.naturalWidth`, 'slika u prozoru')
    return izvrsi(`(() => {
      const slika = ${prozor}.querySelector('#uvecaj img')
      const okvir = ${prozor}.querySelector('.slika').getBoundingClientRect()
      const {objectFit, objectPosition} = getComputedStyle(slika)
      return {objectFit, objectPosition, visinaOkvira: okvir.height,
        visinaSlike: okvir.width * slika.naturalHeight / slika.naturalWidth,
        dnoPotpisa: ${prozor}.querySelector('figcaption').getBoundingClientRect().bottom - okvir.top}
    })()`)
  }

  const popunjena = await izmeri('kosmaj')
  assert.equal(popunjena.objectFit, 'cover')
  assert.ok(Math.abs(popunjena.dnoPotpisa - popunjena.visinaOkvira) <= 1, JSON.stringify(popunjena))

  const cela = await izmeri(siroka)
  assert.deepEqual([cela.objectFit, cela.objectPosition], ['contain', '50% 0%'], siroka)
  assert.ok(cela.visinaOkvira - cela.visinaSlike > 10, 'primer mora imati prazninu')
  assert.ok(Math.abs(cela.dnoPotpisa - cela.visinaSlike) <= 1, JSON.stringify(cela))
})

test('uvećana fotografija zauzima svu visinu između dugmeta za zatvaranje i potpisa', async () => {
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  await otvori('#' + ucitajBazu().find(s => s.poredjenje).id)
  await sacekaj(`${prozor}.querySelector('.poredjenje')`, 'prekidač slika')
  await izvrsi(`${prozor}.querySelector('#uvecaj').click()`)
  const mere = await izvrsi(`(() => {
    const {shadowRoot} = ${prozor}.querySelector('uvecana-slika')
    return {prekidac: shadowRoot.querySelector('.poredjenje').getBoundingClientRect().height, uRasporedu: [...shadowRoot.querySelector('dialog').children].filter(e => getComputedStyle(e).position !== 'absolute').map(e => e.localName)}
  })()`)
  assert.ok(mere.prekidac > 0)
  assert.deepEqual(mere.uRasporedu, ['button', 'img', 'p'], 'prekidač „Nekad | Sad“ ne oduzima visinu slici')
})

test('opis položaja i napomena o lokaciji prikazuju se samo uz približnu lokaciju', async () => {
  await otvori('#kosmaj')
  const redovi = await izvrsi(`(() => {
    const d = document.querySelector('detalji-spomenika'), marker = d.marker, original = marker.spomen
    const prikaz = (priblizno, polozaj) => {
      marker.spomen = {...original, polozaj, priblizno}
      d.prikazi(marker)
      return [...d.shadowRoot.querySelectorAll('.podaci')].filter(p => /škole|lokacije/.test(p.textContent)).map(p => (p.querySelector('svg') ? '? ' : '') + p.textContent)[0]
    }
    try {
      return [prikaz(false, 'Ispred osnovne škole') ?? null, prikaz(true, 'Ispred osnovne škole'), prikaz(true)]
    } finally {marker.spomen = original; d.prikazi(marker)}
  })()`)
  assert.deepEqual(redovi, [null, '? Ispred osnovne škole (bez geolokacije)', '? Bez lokacije'])
})

test('posveta vodi na svoju stranicu, a posveta bez članka je običan tekst bez HTML-a', async () => {
  const posvete = JSON.parse(readFileSync('data/posvete.json', 'utf8'))
  const {id, posveta: [q]} = ucitajBazu().find(s => s.vrsta === 'bista' && !s.opis && Array.isArray(s.posveta) && s.posveta.length === 1 && posvete[s.posveta[0]])
  await otvori('#' + id)
  const detalji = "document.querySelector('detalji-spomenika')"
  const prozor = `${detalji}.shadowRoot`
  const red = `[...${prozor}.querySelectorAll('.podaci')].find(p => p.textContent.startsWith('Posvećeno:'))`
  const link = await sacekaj(`${red}?.querySelector('a')?.href`, 'link posvete')
  assert.equal(link, `${server.adresa}?posveta=${q}`)
  const opis = 'Za 52 omladinca strijeljana 23. jula 1944. <b>bez oznaka</b> & drugove.'
  // čita se u istom koraku, jer kasnija dopuna detalja vraća izvornu posvetu
  const izmenjena = await izvrsi(`(() => {
    const d = ${detalji}
    d.marker.spomen.posveta = ${JSON.stringify(opis)}
    d.prikazi(d.marker)
    return {tekst: ${red}.textContent, elemenata: ${red}.querySelectorAll('a, b').length}
  })()`)
  assert.deepEqual(izmenjena, {tekst: `Posvećeno: ${opis}`, elemenata: 0})
  await otvori('#' + id)
  assert.equal(await sacekaj(`${red}?.querySelector('a')?.href`, 'link posvete posle teksta'), link)
})

test('sve posvete su u opisu linkovi na mestu gde se pominju', async () => {
  const spomen = ucitajBazu().find(s => s.opis && Array.isArray(s.posveta) && s.posveta.length === 2 && s.posveta.every(q => s.opis.sh.includes(`](${q})`)))
  await otvori('?jezik=sh#' + encodeURIComponent(spomen.id))
  const opis = "document.querySelector('detalji-spomenika').shadowRoot.querySelector('.opis')"
  await sacekaj(`Boolean(${opis}?.querySelector('a'))`, 'link u opisu')
  assert.deepEqual(await izvrsi(`[...${opis}.querySelectorAll('a')].map(a => a.textContent)`),
    [...spomen.opis.sh.matchAll(/\[([^\]]+)\]\([\w-]+\)/g)].map(m => m[1]))
  assert.equal(await izvrsi(`${opis}.textContent`), spomen.opis.sh.replace(/\[([^\]]+)\]\([\w-]+\)/g, '$1'))
})

test('linkovi izgledaju isto u podacima, naslovu i legendi', async () => {
  const izgled = link => `(({color, textDecorationLine, textUnderlineOffset: razmak, fontSize}) =>
    [color, textDecorationLine, (parseFloat(razmak) / parseFloat(fontSize)).toFixed(2)].join())(getComputedStyle(${link}))`
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const posvete = JSON.parse(readFileSync('data/posvete.json', 'utf8'))
  const saPosvetom = ucitajBazu().find(s => !s.opis && Array.isArray(s.posveta) && s.posveta.length === 1 && posvete[s.posveta[0]].wiki)
  await otvori('#' + encodeURIComponent(saPosvetom.id))
  const posveta = `${prozor}.querySelector('.podaci a[data-entitet=posveta]')`
  await sacekaj(`Boolean(${posveta})`, 'link posvete')
  const boja = await izvrsi(`(() => {
    const uzorak = document.body.appendChild(document.createElement('i'))
    uzorak.style.color = 'var(--boja)'
    const {color} = getComputedStyle(uzorak)
    uzorak.remove()
    return color
  })()`)
  const ocekivan = `${boja},underline,0.15`
  assert.equal(await izvrsi(izgled(posveta)), ocekivan, 'posveta')
  assert.equal(await izvrsi(izgled("document.querySelector('dugme-legenda').shadowRoot.querySelector('.autori-mape a')")), ocekivan, 'autori mape')

  await otvori('#kolasin-spomenik-veljku-vlahovicu')
  await sacekaj(`Boolean(${prozor}.querySelector('h2 .vise'))`, 'link Više')
  assert.equal(await izvrsi(izgled(`${prozor}.querySelector('h2 .vise')`)), ocekivan, 'Više')
})

test('opis otvara samo strelica, da tekst može da se kopira, a uz njega ostaje i red Posvećeno', async () => {
  await otvori('#kragujevac-sumarice-park')
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const opis = `${prozor}.querySelector('.opis')`
  const link = await sacekaj(`${opis}?.querySelector('a')?.href`, 'link posvete u opisu')
  assert.equal(new URL(link).searchParams.get('posveta'), ucitajBazu().find(s => s.id === 'kragujevac-sumarice-park').posveta[0])
  assert.doesNotMatch(await izvrsi(`${opis}.textContent`), /[[\]]|Q\d/)
  assert.equal(await izvrsi(`[...${prozor}.querySelectorAll('.podaci')].some(p => p.textContent.startsWith('Posvećeno:'))`), true)
  const posleKlika = meta => izvrsi(`(() => {const o = ${opis}; o.querySelector('${meta}').click(); return [o.clientHeight, o.querySelector('button').getAttribute('aria-expanded')]})()`)
  const [skupljen, stanje] = await posleKlika('.tekst')
  assert.equal(stanje, 'false', 'klik na tekst ne otvara opis')
  const [otvoren, stanjeOtvorenog] = await posleKlika('button')
  assert.ok(otvoren > skupljen, `opis se ne siri: ${skupljen} → ${otvoren}`)
  assert.equal(stanjeOtvorenog, 'true')
  assert.deepEqual(await posleKlika('.tekst'), [otvoren, 'true'], 'klik na tekst ne zatvara opis')
  assert.deepEqual(await posleKlika('button'), [skupljen, 'false'])
})

test('narodni heroj ima zvanje ispred linka, i kad spomenik ima opis', async () => {
  const posvete = JSON.parse(readFileSync('data/posvete.json', 'utf8'))
  const saHerojem = ucitajBazu().filter(s => Array.isArray(s.posveta) && s.posveta.length === 1 && posvete[s.posveta[0]].heroj)
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const red = `[...${prozor}.querySelectorAll('.podaci')].find(p => p.textContent.startsWith('Posvećeno:'))`

  for (const imaOpis of [false, true]) {
    const {id, posveta: [q]} = saHerojem.find(s => Boolean(s.opis) === imaOpis)
    const {naziv} = posvete[q]
    await otvori('?jezik=sh#' + encodeURIComponent(id))
    assert.equal(await sacekaj(`${red}?.textContent`, 'red Posvećeno'), `Posvećeno: Narodni heroj ${naziv.sh}`)
    assert.equal(await izvrsi(`${red}.querySelector('a').textContent`), naziv.sh)
    assert.equal(await izvrsi(`Boolean(${prozor}.querySelector('.opis'))`), imaOpis)
  }
})

test('na engleskom naslov i opis stižu iz zasebnih fajlova i dopune već otvoren prozor', async () => {
  await otvori('?jezik=en#kragujevac-sumarice-park')
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  assert.equal(await sacekaj(`${prozor}.querySelector('h2 .ime')?.textContent === 'Interrupted Flight Monument' && 'da'`, 'engleski naziv'), 'da')
  assert.match(await sacekaj(`${prozor}.querySelector('.opis')?.textContent`, 'engleski opis'), /^Dedicated to/)
  assert.equal(await izvrsi(`${prozor}.querySelector('.vrsta').textContent`), 'Monument')
  await otvori('?jezik=sh#kragujevac-sumarice-park')
  assert.match(await sacekaj(`${prozor}.querySelector('.opis')?.textContent`, 'domaći opis'), /^Posvećeno/)
  assert.notEqual(await izvrsi(`${prozor}.querySelector('h2 .ime').textContent`), 'Interrupted Flight Monument')
})

test('tekst natpisa se preuzima tek kad se prvi natpis otvori, uz indikator, a neuspeh se može ponoviti', async () => {
  const {result: {identifier}} = await pregledac.send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const ucitaj = window.fetch.bind(window)
    window.zahteviNatpisa = []
    window.fetch = (putanja, ...opcije) => putanja === 'data/natpisi.json'
      ? new Promise((uspeh, neuspeh) => window.zahteviNatpisa.push({pusti: () => ucitaj(putanja, ...opcije).then(uspeh), prekini: () => neuspeh(new Error('nema mreze'))}))
      : ucitaj(putanja, ...opcije)
  `})
  try {
    const {id, natpis} = ucitajBazu().find(s => s.id === 'kostajnica-spomenik-ustanku-i-palim-borcima')
    await otvori(`#${id}`)
    const element = "document.querySelector('detalji-spomenika').shadowRoot.querySelector('.natpis')"
    await sacekaj(element, 'natpis')
    assert.equal(await izvrsi('zahteviNatpisa.length'), 0)
    await klikni(`${element}.querySelector('summary')`)
    await sacekaj('zahteviNatpisa.length === 1', 'zahtev za natpise')
    assert.equal(await izvrsi(`${element}.getAttribute('aria-busy')`), 'true')
    await izvrsi('zahteviNatpisa[0].prekini()')
    await sacekaj(`!${element}.hasAttribute('aria-busy') && ${element}.querySelector('p').textContent`, 'poruka o neuspehu')
    await klikni(`${element}.querySelector('summary')`)
    await klikni(`${element}.querySelector('summary')`)
    await sacekaj('zahteviNatpisa.length === 2', 'ponovljen zahtev')
    await izvrsi('zahteviNatpisa[1].pusti()')
    await sacekaj(`${element}.querySelector('p').textContent === ${JSON.stringify(natpis)}`, 'tekst natpisa')
    await izvrsi("document.querySelector('detalji-spomenika').osvezi()")
    assert.equal(await izvrsi(`${element}.querySelector('p').textContent`), natpis)
    assert.equal(await izvrsi('zahteviNatpisa.length'), 2)
  } finally {
    await pregledac.send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
  }
})

test('dopuna podataka ne zatvara opis i natpis koje je korisnik otvorio', async () => {
  await otvori('#kragujevac-sumarice-park')
  const d = "document.querySelector('detalji-spomenika')"
  await sacekaj(`${d}.shadowRoot.querySelector('.opis')`, 'opis')
  await izvrsi(`(()=>{const d=${d};d.marker.spomen.natpis='Natpis';d.marker.spomen.opis={sh:'Posvećeno '+'dugom opisu spomenika, '.repeat(40),en:'x'};d.prikazi(d.marker)})()`)
  const otvoreno = `(()=>{const p=${d}.shadowRoot;return [p.querySelector('.opis button').getAttribute('aria-expanded'),p.querySelector('.natpis').open]})()`
  await izvrsi(`(()=>{const p=${d}.shadowRoot;p.querySelector('.opis button').click();p.querySelector('.natpis').open=true})()`)
  assert.deepEqual(await izvrsi(otvoreno), ['true', true])
  await izvrsi(`${d}.osvezi()`)
  assert.deepEqual(await izvrsi(otvoreno), ['true', true])
  await izvrsi(`${d}.osveziPodatke()`)
  assert.deepEqual(await izvrsi(otvoreno), ['true', true])
})

test('pretraga suzi spomenike', async () => {
  await otvori()
  await izvrsi(`(() => { const p = document.querySelector('polje-pretraga input'); p.value = 'Tjentište'; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
  assert.ok(Number(await sacekaj(BROJ, 'broj pronađenih')) > 0)
})

test('prikaz makedonskog mesta je na latinici, a pretraga radi na oba pisma', async () => {
  const id = 'gjavato-spomen-ploca-na-nob'
  await otvori(`#${id}`)
  const mesto = "document.querySelector('detalji-spomenika').shadowRoot.querySelector('.mesto')"
  await sacekaj(`${mesto}?.textContent.includes('Ǵavato')`, 'latinični naziv mesta')

  for (const upit of ['Ǵavato', 'Ѓавато']) {
    await izvrsi(`(() => {
      const pretraga = document.querySelector('polje-pretraga')
      pretraga.polje.value = ${JSON.stringify(upit)}
      pretraga.pretrazi()
    })()`)
    await sacekaj(`document.querySelector('polje-pretraga').filtrirano.some(({spomenik}) => spomenik.id === '${id}')`, upit)
  }
})

test('pretraga nalazi vrstu ispred skraćenog naziva, na oba jezika', async () => {
  for (const [adresa, fraza, vrsta, pocetak] of [
    ['', 'spomen-ploča palim borcima', 'spomen-ploca', 'Palim borcima'],
    ['', 'spomen-cesma palim borcima', 'spomen-cesma', 'Palim borcima'],
    ['?jezik=en', 'memorial plaque to fallen fighters', 'spomen-ploca', ''],
  ]) {
    await otvori(adresa)
    await izvrsi(`(() => { const p = document.querySelector('polje-pretraga input'); p.value = ${JSON.stringify(fraza)}; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
    await sacekaj(`(() => { const p = document.querySelector('polje-pretraga'); if (!p.filtrirano.length) return false; p.prikaziSpisak(); const s = p.poredjaniRezultati.slice(0, 5); return s.length > 0 && s.every(({spomenik}) => spomenik.vrsta === ${JSON.stringify(vrsta)}) && s.some(({spomenik}) => spomenik.naziv.startsWith(${JSON.stringify(pocetak)})) })()`, fraza)
  }
})

test('pretraga nalazi bistu i kad je korisnik zove spomenikom', async () => {
  await otvori()
  await izvrsi(`(() => { const p = document.querySelector('polje-pretraga input'); p.value = 'Spomenik Petru Drapšinu'; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
  await sacekaj(`document.querySelector('polje-pretraga').filtrirano.some(({spomenik}) => spomenik.id === 'banja-luka-bista-petra-drapsina')`, 'bista u rezultatima')
})

test('traka se osvezi jednom posle touchpad pokreta i ceka zavrsetak prevlacenja', async () => {
  await otvori()
  // detalji stižu posle svih spomenika i sami osveže traku
  await sacekaj(`document.querySelector('polje-pretraga').stavke.some(({spomenik}) => spomenik.godina)`, 'detalji')
  await sacekajTraku()
  await izvrsi(`(()=>{
    const s=document.querySelector('nav-slajder')
    window.proveraTrake={broj:0,original:s.postavi}
    s.postavi=function(...args){proveraTrake.broj++;return proveraTrake.original.apply(this,args)}
  })()`)
  let dodirUToku = false
  const dodir = async (type, x = 195, y = 350) => {
    await pregledac.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y}]})
    if (type === 'touchStart') dodirUToku = true
    if (type === 'touchEnd') dodirUToku = false
  }
  try {
    assert.equal(await izvrsi(`(async()=>{
      const {mapa}=await import('./src/klase/mapa.js')
      for(let i=0;i<8;i++){
        mapa.getContainer().dispatchEvent(new WheelEvent('wheel',{deltaX:8,cancelable:true}))
        await new Promise(r=>setTimeout(r,25))
      }
      return proveraTrake.broj
    })()`), 0)
    await sacekaj('proveraTrake.broj===1', 'jedno osvezavanje posle touchpada')
    await izvrsi(`import('./src/klase/mapa.js').then(({mapa})=>{
      proveraTrake.broj=0
      mapa.getContainer().dispatchEvent(new WheelEvent('wheel',{deltaX:8,cancelable:true}))
    })`)
    await dodir('touchStart')
    for (let i = 1; i <= 4; i++) {
      await dodir('touchMove', 195 - i * 12)
      await sleep(25)
    }
    await sleep(200)
    assert.equal(await izvrsi('proveraTrake.broj'), 0, 'nema osvezavanja dok se mapa drzi')
    await dodir('touchEnd')
    await sacekaj('proveraTrake.broj===1', 'jedno osvezavanje posle otpustanja')
    await sacekajTraku()
  } finally {
    if (dodirUToku) await dodir('touchEnd')
    await izvrsi(`document.querySelector('nav-slajder').postavi=proveraTrake.original;delete window.proveraTrake`)
  }
})

test('pomeranje točkićem bira ikonice tek kad točkić stane', async () => {
  await otvori()
  assert.deepEqual(await izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    const javljeno = {movestart: 0, move: 0, moveend: 0}
    const broj = ({type}) => { javljeno[type]++ }
    const pocetak = mapa.getCenter()
    mapa.on('movestart move moveend', broj)
    for (let i = 0; i < 8; i++) {
      mapa.getContainer().dispatchEvent(new WheelEvent('wheel', {deltaX: 8, cancelable: true}))
      await new Promise(r => setTimeout(r, 25))
    }
    const uToku = {...javljeno}
    await new Promise(r => setTimeout(r, 400))
    mapa.off('movestart move moveend', broj)
    return {pomerena: mapa.getCenter().lng > pocetak.lng, vise: uToku.move > 1,
      uToku: [uToku.movestart, uToku.moveend], posle: [javljeno.movestart, javljeno.moveend]}
  })()`), {pomerena: true, vise: true, uToku: [1, 0], posle: [1, 1]})
})

test('na velikom ekranu ikonica ima umereno, a pri pomeranju ne nestaju dok su u vidiku', async () => {
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false})
    await otvori()
    const ishod = await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
      const ekran = L.bounds([0, 0], [1920, 1080])
      const mesta = () => {
        const nadjena = new Map()
        mapa.eachLayer(sloj => {
          if (sloj.options.icon?.options.className?.includes('oznaka-spomenika')) nadjena.set(sloj, mapa.latLngToContainerPoint(sloj.getLatLng()))
        })
        return nadjena
      }
      return [[[44.81, 20.46], 9], [[46.05, 14.5], 11], [[45.4, 15.5], 11]].map(([centar, zum]) => {
        const nestalo = [[480, 0], [-480, 0], [0, 270], [0, -270]].map(pomeraj => {
          mapa.setView(centar, zum, {animate: false})
          const pre = mesta()
          mapa.panBy(pomeraj, {animate: false})
          const posle = mesta()
          return [...pre].filter(([sloj, mesto]) => ekran.contains(mesto) && ekran.contains(mesto.subtract(pomeraj)) && !posle.has(sloj)).length
        })
        mapa.setView(centar, zum, {animate: false})
        return {nestalo, broj: mesta().size}
      })
    })`)
    for (const {nestalo, broj} of ishod) {
      assert.deepEqual(nestalo, [0, 0, 0, 0])
      assert.ok(broj > 100 && broj < 280, `ikonica ${broj}`)
    }
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('traka prati mapu, važnost i filtere, a prazan predeo je sakriva', async () => {
  await otvori()
  const proveri = async () => izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    const {poOceni} = await import('./src/utils/vaznost.js')
    const s = document.querySelector('nav-slajder')
    const stavke = document.querySelector('polje-pretraga').filtrirano
    const prikazane = s.slike.map(f => stavke.find(x => x.dajSliku === f))
    return {broj: prikazane.length, skrivene: s.style.display === 'none',
      sveUOkviru: prikazane.every(x => x && mapa.getBounds().contains(x.marker.dajPoziciju())),
      potpune: prikazane.length === stavke.filter(x => x.dajSliku && mapa.getBounds().contains(x.marker.dajPoziciju())).length,
      poredjane: prikazane.every((x,i) => !i || poOceni(prikazane[i-1].spomenik, x.spomenik) < 0),
      vrste: [...new Set(prikazane.map(x => x.spomenik.vrsta))],
      ids: prikazane.map(x => x.spomenik.id)}
  })()`)
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([44.81,20.46],11,{animate:false}))")
  await sacekajTraku()
  const beograd = await proveri()
  assert.ok(beograd.broj > 0 && beograd.sveUOkviru && beograd.potpune && beograd.poredjane)
  await izvrsi("window.prvaSlika=document.querySelector('nav-slajder').traka.firstChild; import('./src/klase/mapa.js').then(({mapa}) => void mapa.fire('moveend'))")
  assert.ok(await izvrsi("window.prvaSlika===document.querySelector('nav-slajder').traka.firstChild"))
  await izvrsi("document.querySelector('polje-pretraga').filteri.izaberi('tip','statua')")
  const statue = await proveri()
  assert.ok(statue.broj > 0 && statue.sveUOkviru && statue.potpune)
  assert.deepEqual(statue.vrste, ['statua'])
  await izvrsi("document.querySelector('polje-pretraga').ponisti(); import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([43.34,17.8],12,{animate:false}))")
  await sacekajTraku()
  const mostar = await proveri()
  assert.ok(mostar.broj > 0 && mostar.sveUOkviru && mostar.potpune && mostar.poredjane)
  assert.ok(mostar.ids.includes('mostar-partizansko-groblje'))
  assert.ok(!mostar.ids.some(id => beograd.ids.includes(id)))
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([40,14],15,{animate:false}))")
  await sacekajTraku()
  const prazno = await proveri()
  assert.equal(prazno.broj, 0)
  assert.ok(prazno.skrivene)
})

test('gde nema mesta ostaje vazniji spomenik, a stanica rute dobija svoju tačku', async () => {
  await otvori()
  const skriveni = zum => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    mapa.setView([44.8, 20.46], ${zum}, {animate: false})
    const naEkranu = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
      .filter(m => !m.spomen.priblizno && mapa.getBounds().contains(m.dajPoziciju()) && m.najmanjiZum <= ${zum})
    const bez = naEkranu.filter(m => !m.oznakaNaMapi?.getElement())
    return {broj: bez.length, ukupno: naEkranu.length, skriven: bez[0]?.spomen.id}
  })`)
  const grad = await skriveni(12)
  assert.ok(grad.broj > 0 && grad.broj < grad.ukupno)
  assert.ok(await izvrsi(`import('./src/utils/ruta.js').then(({postaviRutu}) => {
    const m = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker).find(m => m.spomen.id === ${JSON.stringify(grad.skriven)})
    postaviRutu([m.spomen.id])
    const vidljiv = Boolean(m.oznakaNaMapi?.getElement())
    postaviRutu([])
    return vidljiv && !m.oznakaNaMapi.getElement()
  })`), 'stanica rute ima ikonicu samo dok je u ruti')
  assert.ok((await skriveni(15)).ukupno > 0)
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false})
    const racunar = await skriveni(12)
    assert.ok(racunar.broj > 0 && racunar.broj < racunar.ukupno, 'računar')
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('na telefonu ikonice ostaju na tačkama i ne preklapaju se', async () => {
  await otvori()
  const {broj, preklopljeni, pomereni} = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), import('./src/utils/ikonice.js')]).then(([{mapa}, {senka}]) => {
    const sve = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
    const preklopljeni = [], pomereni = []
    let broj = 0
    for (let zum = 7; zum <= 16; zum++) {
      mapa.setView([44.8, 20.46], zum, {animate: false})
      const vidljivi = sve.filter(m => m.oznakaNaMapi?.getElement()).map(m => {
        const element = m.oznakaNaMapi.getElement()
        return {m, o: (element.querySelector('img') ?? element).getBoundingClientRect()}
      })
      broj += vidljivi.length
      vidljivi.forEach(({m, o: a}, i) => {
        const razmera = m.razmeraNa(zum)
        const [x, y] = m.element.options.icon.options.iconAnchor
        if (x !== Math.round((senka.levo + m.izgled.sirina / 2) * razmera) || y !== Math.round(m.izgled.visina * razmera)) {
          pomereni.push([zum, m.spomen.id].join(' '))
        }
        vidljivi.slice(i + 1).forEach(({m: n, o: b}) => {
          if (a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom) preklopljeni.push([zum, m.spomen.id, n.spomen.id].join(' '))
        })
      })
    }
    return {broj, preklopljeni, pomereni}
  })`)
  assert.ok(broj > 0)
  assert.deepEqual(preklopljeni, [])
  assert.deepEqual(pomereni, [])
})

test('Vojni muzej pri izboru na računaru dobija ikonicu na Kalemegdanu', async () => {
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false})
    await otvori('#beograd-vojni-muzej')
    await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === 'beograd-vojni-muzej'", 'izabran Vojni muzej')
    const {sidro, tacka, vidljiv} = await izvrsi(`(async () => {
      const {mapa} = await import('./src/klase/mapa.js')
      const {senka} = await import('./src/utils/ikonice.js')
      const m = document.querySelector('detalji-spomenika').marker
      mapa.setView([44.818, 20.461], 12, {animate: false})
      const razmera = m.razmeraNa(12)
      return {vidljiv: Boolean(m.oznakaNaMapi?.getElement()?.classList.contains('izabran')),
        sidro: m.element.options.icon.options.iconAnchor,
        tacka: [Math.round((senka.levo + m.izgled.sirina / 2) * razmera), Math.round(m.izgled.visina * razmera)]}
    })()`)
    assert.ok(vidljiv)
    assert.deepEqual(sidro, tacka)
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('izabran deo celine pojavi se pored nje, a zatečene ikonice ostaju na svom mestu', async () => {
  const izaberiDelove = () => izvrsi(`Promise.all([import('./src/klase/mapa.js'), import('./src/utils/ikonice.js')]).then(([{mapa}, {senka}]) => {
    const sve = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
    const okviri = () => {
      const ivice = mapa.getPane('mapPane').getBoundingClientRect()
      return new Map(sve.filter(m => m.oznakaNaMapi?.getElement()).map(m => {
        const {left, top, width, height} = (m.oznakaNaMapi.getElement().querySelector('img') ?? m.oznakaNaMapi.getElement()).getBoundingClientRect()
        const razmera = m.razmeraNa(mapa.getZoom())
        return [m, {levo: left - ivice.left + senka.levo * razmera, gore: top - ivice.top,
          desno: left - ivice.left + width - senka.desno * razmera, dole: top - ivice.top + height - senka.dole * razmera}]
      }))
    }
    const greske = []
    let novih = 0
    // Vojni muzej se izdaleka vidi samo dok je izabran on ili njegov deo
    ;['koprivnica-spomen-podrucje-danica', 'beograd-aleja-narodnih-heroja', 'beograd-vojni-muzej'].forEach(id => [false, true].forEach(izCeline => {
      const celina = sve.find(m => m.spomen.id === id)
      for (let zum = 10; zum < 15; zum++) sve.filter(m => m.spomen.celina === id).forEach(deo => {
        mapa.fire('izbor', {marker: izCeline ? celina : null})
        mapa.setView(celina.dajPoziciju(), zum, {animate: false})
        const pre = okviri()
        mapa.fire('izbor', {marker: deo})
        const posle = okviri()
        const izabran = posle.get(deo)
        const opis = zum + ' ' + deo.spomen.id + (izCeline ? ' iz celine' : '')
        if (!izabran) return greske.push(opis + ' se ne vidi')
        pre.forEach((a, m) => {
          const b = posle.get(m)
          if (m !== deo && b && (Math.abs(a.levo - b.levo) > 1 || Math.abs(a.gore - b.gore) > 1)) greske.push(opis + ' pomera ' + m.spomen.id)
        })
        if (pre.has(deo)) return
        novih++
        if (id === 'koprivnica-spomen-podrucje-danica' && zum === 11) {
          const uz = posle.get(celina)
          const razmak = Math.max(izabran.levo - uz.desno, uz.levo - izabran.desno, izabran.gore - uz.dole, uz.gore - izabran.dole)
          if (razmak > 6) greske.push(opis + ' daleko ' + razmak)
        }
        posle.forEach((b, m) => {
          if (m !== deo && izabran.desno - 2 > b.levo && izabran.levo + 2 < b.desno && izabran.dole - 2 > b.gore && izabran.gore + 2 < b.dole) greske.push(opis + ' preko ' + m.spomen.id)
        })
      })
    }))
    mapa.fire('izbor', {marker: null})
    return {greske, novih}
  })`)
  await otvori()
  const telefon = await izaberiDelove()
  assert.ok(telefon.novih > 0)
  assert.deepEqual(telefon.greske, [])
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false})
    assert.deepEqual((await izaberiDelove()).greske, [])
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('mapa skriva manje važnu ikonicu u sudaru i pokazuje je čim stane', async () => {
  await otvori()
  const prikaz = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), import('./src/klase/Marker.js')]).then(([{mapa, postaviMarkere}, {default: Marker}]) => {
    const oznaka = (id, ocena, lng) => new Marker({id, ocena, prednost: 0, vrsta: 'spomenik', koordinate: {lat: 44.8, lng}})
    const vazniji = oznaka('vazniji', 7, 20.46)
    const blizi = oznaka('blizi', 5, 20.4608)
    const dalji = oznaka('dalji', 5, 20.464)
    const poklopljen = oznaka('poklopljen', 6, 20.46)
    const markeri = [blizi, dalji, poklopljen, vazniji]
    postaviMarkere(markeri, true)
    const naZumu = zum => {
      mapa.setView([44.8, 20.462], zum, {animate: false})
      return markeri.filter(m => m.oznakaNaMapi?.getElement()).map(m => m.spomen.id)
    }
    return [naZumu(15), naZumu(17)]
  })`)
  assert.deepEqual(prikaz, [['dalji', 'vazniji'], ['blizi', 'dalji', 'vazniji']])
})

test('ekran telefona na svakom zumu ima dovoljno ikonica', async () => {
  await otvori()
  const gustina = await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const sve = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
    // svuda po zemlji, tamo gde ima spomenika; Ljubljana i Škofja Loka su najgušći kraj
    const mesta = [[46.051, 14.506], [46.166, 14.306], ...sve.filter((_, i) => i % 400 === 0).map(m => m.dajPoziciju())]
    return [6, 7, 8, 9, 10, 11, 12].map(zum => {
      const brojevi = mesta.map(mesto => {
        mapa.setView(mesto, zum, {animate: false})
        return sve.filter(m => m.oznakaNaMapi?.getElement() && mapa.getBounds().contains(m.dajPoziciju())).length
      }).sort((a, b) => a - b)
      return {zum, obicno: brojevi[brojevi.length >> 1]}
    })
  })`)
  for (const {zum, obicno} of gustina) {
    if (zum < 12) assert.ok(obicno >= 10, `zum ${zum}: obično samo ${obicno}`)
  }
})

test('uska ikonica na telefonu hvata dodir u krugu prsta', async () => {
  await otvori()
  const {promaseni, broj} = await izvrsi(`(() => {
    const ikonice = [...document.querySelectorAll('.leaflet-marker-pane .oznaka-spomenika')].map(el => ({el, r: el.getBoundingClientRect()}))
      .filter(({r}) => r.width < 20 && r.left > 60 && r.right < 330 && r.top > 200 && r.bottom < 600)
    const pogodak = ({el, r}, dx) => el.contains(document.elementFromPoint(r.left + r.width / 2 + dx, r.top + r.height / 2))
    return {broj: ikonice.length, promaseni: ikonice.filter(i => !pogodak(i, 0) || !pogodak(i, -10) && !pogodak(i, 10)).length}
  })()`)
  assert.ok(broj > 2, `uskih ikonica: ${broj}`)
  assert.equal(promaseni, 0)
})

test('celina predstavlja spomenike za koje nema mesta, a njen deo se može pronaći pretragom', async () => {
  await otvori('#beograd-aleja-narodnih-heroja')
  await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === 'beograd-aleja-narodnih-heroja'", 'izabrana Aleja')
  const naMapi = `(() => {
    const sve = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
    const element = m => m?.oznakaNaMapi?.getElement()
    return {celina: Boolean(element(sve.find(m => m.spomen.id === 'beograd-aleja-narodnih-heroja'))),
      clanovi: sve.filter(m => m.spomen.celina === 'beograd-aleja-narodnih-heroja' && element(m)).length,
      broj: element(sve.find(m => m.spomen.id === 'beograd-aleja-narodnih-heroja'))?.querySelector('.broj-u-celini')?.textContent}
  })()`
  const naZumu = zum => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    mapa.setView([44.8074, 20.4911], ${zum}, {animate: false})
    return ${naMapi}
  })`)
  const ukupno = ucitajBazu().filter(s => s.celina === 'beograd-aleja-narodnih-heroja').length
  assert.ok(ukupno > 1)
  try {
    // na telefonu Aleju do zuma 15 istiskuju važniji susedi
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false})
    assert.deepEqual(await naZumu(14), {celina: true, clanovi: 0, broj: String(ukupno)})
    const izbliza = await naZumu(17)
    assert.ok(izbliza.celina)
    assert.equal(izbliza.clanovi + Number(izbliza.broj ?? 0), ukupno)
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
  assert.equal((await naZumu(13)).clanovi, 0)
  await izvrsi(`{const p = document.querySelector('#pretraga'); p.value = 'aleksandar ranković'; p.dispatchEvent(new Event('input', {bubbles: true}))}`)
  await sacekaj(`${naMapi}.clanovi === 1`, 'spomenik celine u rezultatima pretrage')
})

test('celina važi koliko njen najvažniji spomenik, a udaljen spomenik se odvaja od nje pre zuma 15', async () => {
  await otvori()
  const stanje = (celina, spomenik, zum) => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const sve = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
    const element = m => m.oznakaNaMapi?.getElement()
    const park = sve.find(m => m.spomen.id === '${celina}')
    mapa.setView(park.dajPoziciju(), ${zum}, {animate: false})
    const clanovi = sve.filter(m => m.spomen.celina === park.spomen.id)
    return {celina: Boolean(element(park)), spomenik: Boolean(element(clanovi.find(m => m.spomen.id === '${spomenik}'))),
      nijedanVazniji: clanovi.every(m => m.prioritet < park.prioritet),
      uBroju: Number(element(park)?.querySelector('.broj-u-celini')?.textContent ?? 0), nacrtani: clanovi.filter(element).length, svi: clanovi.length}
  })`)
  const samoCelina = async (celina, spomenik, zum) => {
    const {svi, ...ostalo} = await stanje(celina, spomenik, zum)
    assert.deepEqual(ostalo, {celina: true, spomenik: false, nijedanVazniji: true, uBroju: svi, nacrtani: 0}, `${celina} na zumu ${zum}`)
  }
  // „Tri pesnice“ imaju višu ocenu od parka; stoje 30 m jedno od drugog
  for (const zum of [8, 14]) await samoCelina('nis-spomen-park-bubanj', 'nis', zum)

  // sam park bi se video tek od zuma 8, a spomenik streljanim đacima je skoro 700 m od njega
  const sumarice = ['kragujevac-spomen-park-kragujevacki-oktobar', 'kragujevac-sumarice-park']
  for (const zum of [7, 12]) await samoCelina(...sumarice, zum)
  const naTelefonu = await stanje(...sumarice, 14)
  assert.ok(naTelefonu.nacrtani > 0)
  assert.equal(naTelefonu.uBroju + naTelefonu.nacrtani, naTelefonu.svi, 'i spomenik skriven zbog gužve ulazi u broj')
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false})
    const naRacunaru = await stanje(...sumarice, 14)
    assert.ok(naRacunaru.nacrtani > 0)
    assert.equal(naRacunaru.uBroju + naRacunaru.nacrtani, naRacunaru.svi)
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('prozor celine vodi na njene spomenike, a prozor spomenika nazad na celinu', async () => {
  await otvori('#beograd-aleja-narodnih-heroja')
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const ime = `${prozor}.querySelector('.ime')?.textContent`
  const clanovi = ucitajBazu().filter(s => s.celina === 'beograd-aleja-narodnih-heroja')
  await sacekaj(`${prozor}.querySelectorAll('.clanovi a').length === ${clanovi.length}`, 'spomenici celine')
  const poredak = await izvrsi(`[...${prozor}.querySelectorAll('.clanovi a')].map(a => ({levo: a.offsetLeft, id: a.dataset.spomenik})).sort((a, b) => a.levo - b.levo).map(({id}) => id)`)
  const vaznost = ({ocena, prednost}) => ocena * 2000 + prednost
  assert.deepEqual(poredak, clanovi.sort((a, b) => vaznost(b) - vaznost(a) || (a.id < b.id ? -1 : 1)).map(s => s.id), 'od najvažnijeg, s leva na desno')
  const skrol = `[${prozor}.querySelector('#panel').scrollTop, ${prozor}.querySelector('.clanovi div').scrollLeft].map(Math.round)`
  await izvrsi(`${prozor}.querySelector('.clanovi a:last-child').scrollIntoView({block: 'end', inline: 'end'})`)
  const ostavljen = await izvrsi(skrol)
  assert.ok(ostavljen[1] > 0, 'red spomenika je širi od prozora')
  await izvrsi(`${prozor}.querySelector('.clanovi a[data-spomenik="beograd-bista-slavka-rodica"]').click()`)
  await sacekaj(`${ime} === 'Slavko Rodić' && location.hash === '#beograd-bista-slavka-rodica'`, 'spomenik iz celine')
  assert.equal(await izvrsi(`Boolean(document.querySelector('detalji-spomenika').marker.oznakaNaMapi?.getElement())`), true, 'izabran spomenik se vidi i izdaleka')
  await klikni(`${prozor}.querySelector('.celina')`)
  await sacekaj(`${ime} === 'Aleja narodnih heroja'`, 'povratak na celinu')
  assert.deepEqual(await izvrsi(skrol), ostavljen, 'red spomenika nastavlja tamo gde je stao')
})

test('Escape iz dela celine vraća na njen prozor, a nijedan prozor spomenika ne zatvara', async () => {
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const ime = `${prozor}.querySelector('.ime')?.textContent`
  const skrol = `[${prozor}.querySelector('#panel').scrollTop, ${prozor}.querySelector('.clanovi div').scrollLeft].map(Math.round)`
  const deo = `${prozor}.querySelector('.clanovi a[data-spomenik="beograd-bista-slavka-rodica"]')`
  const otvorenaCelina = `!${prozor}.querySelector('#panel').hidden && ${ime} === 'Aleja narodnih heroja' && location.hash === '#beograd-aleja-narodnih-heroja'`
  const escape = async () => {
    for (const type of ['keyDown', 'keyUp']) await pregledac.send('Input.dispatchKeyEvent', {type, key: 'Escape', code: 'Escape'})
  }
  await otvori('#beograd-aleja-narodnih-heroja')
  await sacekaj(`Boolean(${deo})`, 'spomenici celine')
  await izvrsi(`${deo}.scrollIntoView({block: 'end', inline: 'end'})`)
  const ostavljen = await izvrsi(skrol)
  await klikni(deo)
  await sacekaj(`${ime} === 'Slavko Rodić'`, 'spomenik iz celine')
  await escape()
  await sacekaj(otvorenaCelina, 'povratak na celinu')
  assert.deepEqual(await izvrsi(skrol), ostavljen, 'red spomenika nastavlja tamo gde je stao')
  await escape()
  assert.equal(await izvrsi(otvorenaCelina), true, 'Escape ne zatvara prozor celine')

  await otvori('#beograd-bista-slavka-rodica')
  await sacekaj(`${ime} === 'Slavko Rodić'`, 'spomenik otvoren neposredno')
  await escape()
  await sacekaj(otvorenaCelina, 'i neposredno otvoren deo vodi na celinu')
})

const dodirni = async tacke => {
  await pregledac.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: tacke})
  await pregledac.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []})
}

test('mobilna pretraga iz spiska otvara spomenik koji je na mapi zaklonjen', async () => {
  await otvori()
  const pretraga = "document.querySelector('polje-pretraga')"
  const dugme = `${pretraga}.querySelector('.otvori-rezultate')`
  const panel = "document.querySelector('#spisak-rezultata')"
  const tacka = element => izvrsi(`(() => { const r = ${element}.getBoundingClientRect(); return {x:r.x + r.width / 2, y:r.y + r.height / 2} })()`)
  await izvrsi(`{const p = document.querySelector('#pretraga'); p.focus(); p.value = 'Tjentište'; p.dispatchEvent(new Event('input', {bubbles: true}))}`)
  await sacekaj(`!${panel}.hidden`, 'automatski otvoren spisak rezultata')
  assert.equal(await izvrsi(`${dugme}.checkVisibility()`), false)
  assert.equal(await izvrsi("document.activeElement === document.querySelector('#pretraga')"), true)
  const razmak = await izvrsi(`${panel}.getBoundingClientRect().top - document.querySelector('#pretraga').getBoundingClientRect().bottom`)
  assert.equal(razmak, 6, 'spisak je odmah ispod polja')
  await dodirni([await tacka(`${panel}.querySelector('header button')`)])
  assert.equal(await izvrsi(`${panel}.hidden && ${dugme}.checkVisibility()`), true)
  await izvrsi(`${pretraga}.pretrazi()`)
  assert.equal(await izvrsi(`${panel}.hidden`), true, 'osveženje zadržava sklopljen spisak')
  await dodirni([await tacka(dugme)])
  await sacekaj(`!${panel}.hidden && !${dugme}.checkVisibility()`, 'ponovo otvoren spisak rezultata')
  await sacekaj(`${panel}.querySelector('li img[src^="slike/male/"]')?.naturalWidth`, 'učitana fotografija spomenika u rezultatima')
  assert.equal(await izvrsi(`${panel}.querySelectorAll('li img').length`), await izvrsi(`${panel}.querySelectorAll('li').length`))
  const nazivi = `[...${panel}.querySelectorAll('li button > span')].map(s => s.firstChild.textContent)`
  const poVaznosti = await izvrsi(`(async () => {
    const {poOceni} = await import('./src/utils/vaznost.js')
    return ${pretraga}.filtrirano.map(s => s.spomenik).filter(s => s.mesto === 'Tjentište').sort(poOceni).map(s => s.naziv)
  })()`)
  assert.ok(poVaznosti.length > 1)
  assert.deepEqual((await izvrsi(nazivi)).filter(naziv => poVaznosti.includes(naziv)), poVaznosti)
  const grobnica = `[...${panel}.querySelectorAll('li button')].find(b => b.textContent.startsWith('Grobnica palih boraca'))`
  assert.match(await izvrsi(`${grobnica}.querySelector('small').textContent`), /Groblje · Tjentište/i)
  await izvrsi(`${grobnica}.scrollIntoView({block: 'center'})`)
  await dodirni([await tacka(`${grobnica}.querySelector('img')`)])
  await sacekaj("location.hash === '#tjentiste-grobnica-boraca'", 'otvorena grobnica')
  assert.equal(await izvrsi(`${panel}.hidden`), true)
  assert.equal(await izvrsi("document.querySelector('#pretraga').value"), 'Tjentište')

  await izvrsi(`{const p = document.querySelector('#pretraga'); p.value = 'Kozara'; p.dispatchEvent(new Event('input', {bubbles: true}))}`)
  await sacekaj(`${pretraga}.odlozena === undefined && !${panel}.hidden`, 'spisak za Kozaru')
  const pogodci = await izvrsi(nazivi)
  const tacan = pogodci.indexOf('Zid sa imenima poginulih boraca')
  const delimican = pogodci.indexOf('Spomenik žrtvama Kozaračke ofanzive')
  assert.ok(tacan >= 0 && tacan < delimican, 'tačno mesto ima prednost nad važnijim delimičnim pogotkom')
})

test('pretraga naziva vrste prikazuje najvažnije spomenike te vrste prve', async () => {
  await otvori()
  const pretraga = "document.querySelector('polje-pretraga')"
  const panel = "document.querySelector('#spisak-rezultata')"
  for (const upit of ['spomenik', 'Monument']) {
    await izvrsi(`{const p = document.querySelector('#pretraga'); p.value = ${JSON.stringify(upit)}; p.dispatchEvent(new Event('input', {bubbles: true}))}`)
    await sacekaj(`${pretraga}.odlozena === undefined && !${panel}.hidden`, 'spisak za naziv vrste')
    const ocekivani = await izvrsi(`(async () => {
      const {poOceni} = await import('./src/utils/vaznost.js')
      return ${pretraga}.filtrirano.map(s => s.spomenik).filter(s => s.vrsta === 'spomenik').sort(poOceni).slice(0, 5).map(s => s.naziv || s.mesto)
    })()`)
    const prikazani = await izvrsi(`[...${panel}.querySelectorAll('li button > span')].slice(0, 5).map(s => s.firstChild.textContent)`)
    assert.equal(ocekivani.length, 5)
    assert.deepEqual(prikazani, ocekivani, upit)
  }
})

test('dodir na ikonicu odmah otvara prozor, bez čekanja na drugi dodir', async () => {
  await otvori()
  const cilj = await izvrsi(`(() => {
    const slike = [...document.querySelectorAll('.leaflet-marker-pane img')].map(img => ({img, r: img.getBoundingClientRect()}))
    const {r} = slike.find(({img, r}) => r.top > 250 && r.bottom < 550 && r.left > 80 && r.right < 310 && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === img)
    document.addEventListener('click', () => { window.otvorenNaDodir = !document.querySelector('detalji-spomenika').panel.hidden }, {once: true})
    return {x: r.x + r.width / 2, y: r.y + r.height / 2}
  })()`)
  await dodirni([cilj])
  await sacekaj("'otvorenNaDodir' in window", 'klik posle dodira')
  assert.equal(await izvrsi('window.otvorenNaDodir'), true)
})

test('brz drugi dodir pored ikonice ne zatvara tek otvoren prozor, a kasniji ga zatvara', async () => {
  await otvori('#mostar-partizansko-groblje')
  const otvoren = "!document.querySelector('detalji-spomenika').panel.hidden"
  const klik = "import('./src/klase/mapa.js').then(({mapa}) => { mapa.fire('click'); return " + otvoren + ' })'
  const odmah = `import('./src/klase/mapa.js').then(({mapa}) => {
    mapa.fire('izbor', {marker: document.querySelector('detalji-spomenika').marker})
    mapa.fire('click')
    return ${otvoren}
  })`
  assert.equal(await izvrsi(odmah), true)
  await sleep(800)
  assert.equal(await izvrsi(klik), false)
})

test('štipanje prozora i trake ne uvećava stranicu, pa prozor ostaje na ekranu', async () => {
  await otvori('#mostar-partizansko-groblje')
  const rastegni = async y => {
    const prsti = r => [{x: 195 - r, y, id: 0}, {x: 195 + r, y, id: 1}]
    await pregledac.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: prsti(30)})
    for (let r = 42; r <= 150; r += 12) {
      await pregledac.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: prsti(r)})
      await sleep(16)
    }
    await pregledac.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []})
    await sleep(300)
    return izvrsi('visualViewport.scale')
  }
  assert.equal(await rastegni(700), 1)
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => { mapa.fire('izbor', {marker: null}) })")
  assert.equal(await rastegni(800), 1)
  // Safari ne poštuje maximum-scale, pa ga tamo zadržava touch-action
  assert.equal(await izvrsi('getComputedStyle(document.documentElement).touchAction'), 'pan-x pan-y')
})

test('svaki brzi dodir na + i − menja zum za jedan', async () => {
  await otvori()
  const zum = ocekivan => sacekaj(`import('./src/klase/mapa.js').then(({mapa}) => mapa.getZoom() === ${ocekivan})`, `zum ${ocekivan}`, 5000)
  const dodirni = async (dugme, puta) => {
    const [x, y] = await izvrsi(`(() => { const r = document.querySelector('.leaflet-control-zoom-${dugme}').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
    for (let i = 0; i < puta; i++) {
      await pregledac.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]})
      await pregledac.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []})
      await sleep(100)
    }
  }
  await zum(7)
  await dodirni('in', 4)
  await zum(11)
  await dodirni('out', 4)
  await zum(7)
})

test('spomenik izabran iz trake je iznad ostalih na mapi dok je izabran', async () => {
  await otvori()
  await sacekajTraku()
  const izaberi = i => izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    let marker
    mapa.once('izbor', e => marker = e.marker)
    document.querySelector('nav-slajder').traka.querySelectorAll('nav-slika button')[${i}].click()
    window.prethodni = window.izabrani
    window.izabrani = marker
  })()`)
  const sloj = ime => `Number(window.${ime}.element.getElement().style.zIndex)`
  const najvisi = "Math.max(...[...document.querySelectorAll('.oznaka-spomenika')].map(e => Number(e.style.zIndex)))"
  await izaberi(0)
  await sacekaj(`${sloj('izabrani')} === ${najvisi}`, 'prvi izabrani na vrhu')
  await izaberi(1)
  await sacekaj(`${sloj('izabrani')} === ${najvisi} && (!window.prethodni.element.getElement() || window.prethodni.element.options.zIndexOffset < window.izabrani.element.options.zIndexOffset)`, 'novi izabrani na vrhu, a prethodni vraćen u svoj sloj ili sklonjen gde nema mesta')
})

test('traka prikazuje mesto do zuma 11, a naziv spomenika od zuma 12', async () => {
  await otvori()
  const natpis = async () => izvrsi(`(() => {
    const s = document.querySelector('nav-slajder')
    while (s.traka.children.length < s.slike.length) s.dodajSlikeAkoTreba()
    const slika = [...s.traka.children].find(x=>x.mesto==='Beograd (Dorćol)')
    return slika && {tekst:slika.naziv.textContent,title:slika.naziv.title,alt:slika.slika.alt}
  })()`)
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([44.8304596,20.4574169],15,{animate:false}))")
  await sacekajTraku()
  assert.deepEqual(await natpis(), {tekst:'Menora u plamenu', title:'Menora u plamenu', alt:'Spomenik Beograd (Dorćol)'})
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setZoom(11,{animate:false}))")
  await sacekajTraku()
  assert.equal((await natpis()).tekst, 'Beograd (Dorćol)')
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setZoom(12,{animate:false}))")
  await sacekajTraku()
  assert.equal((await natpis()).tekst, 'Menora u plamenu')
  assert.equal(await izvrsi("document.querySelector('planer-rute').stavke.get('dorcol').spomenik.mesto"), 'Beograd (Dorćol)')
})

test('desktop traka prikazuje nazive spomenika i kada obuhvata više naselja', async () => {
  await pregledac.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false})
  try {
    await otvori()
    const natpis = async zoom => {
      await izvrsi(`import('./src/klase/mapa.js').then(({mapa})=>void mapa.setView([44.7802301,20.4169938],${zoom},{animate:false}))`)
      await sacekajTraku()
      return izvrsi(`(()=>{
      const s=document.querySelector('nav-slajder')
      while(s.traka.children.length<s.slike.length) s.dodajSlikeAkoTreba()
      const natpisi=[...s.traka.children].map(x=>({tekst:x.naziv.textContent,mesto:x.mesto}))
      return {banovo:natpisi.find(x=>x.mesto==='Beograd (Banovo Brdo)')?.tekst,
        zarkovo:natpisi.find(x=>x.mesto==='Beograd (Žarkovo)')?.tekst}
    })()`)
    }
    assert.deepEqual(await natpis(14), {banovo:'Spomenik palim borcima Čukarice', zarkovo:'Spomenik palim borcima NOB'})
    assert.equal((await natpis(11)).banovo, 'Beograd (Banovo Brdo)')
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width:390, height:844, deviceScaleFactor:2, mobile:true})
  }
})

test('pretraga nalazi i uklonjen spomenik, koji je bez pretrage sakriven, a filteri nude isti broj', async () => {
  await otvori()
  await izvrsi(`(() => { const p = document.querySelector('polje-pretraga input'); p.value = 'prvom partizanskom tenku'; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
  assert.equal(Number(await sacekaj(BROJ, 'broj pronađenih')), 1)
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const filteri = "document.querySelector('panel-filteri')"
  const broj = () => izvrsi(`${filteri}.panel.querySelector('output#broj-rezultata').textContent`)
  assert.equal(await broj(), '1 spomenik')
  const cip = opcija => `${filteri}.sadrzaj.querySelector('.cip[data-grupa="stanje"][data-opcija="${opcija}"]')`
  await izvrsi(`${cip('postoji')}.click(); ${cip('rusevine')}.click()`)
  assert.equal(await broj(), '0 spomenika')
  assert.equal(Number(await sacekaj(BROJ, 'broj bez izabranog stanja')), 0)
  await izvrsi(`${cip('nestao')}.click()`)
  assert.equal(await broj(), '1 spomenik')
  await izvrsi(`${filteri}.zatvori()`)
})

test('spomenik nepoznatog stanja je na početku sakriven, a pokazuje ga svoja opcija u filteru', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  const stanja = () => izvrsi("[...new Set(document.querySelector('polje-pretraga').filtrirano.map(s => s.spomenik.stanje || 'postoji'))]")
  assert.ok(!(await stanja()).includes('nepoznato'))
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const filteri = "document.querySelector('panel-filteri')"
  const cip = opcija => `${filteri}.sadrzaj.querySelector('.cip[data-grupa="stanje"][data-opcija="${opcija}"]')`
  assert.equal(await izvrsi(`${cip('nepoznato')}.getAttribute('aria-pressed')`), 'false')
  await izvrsi(`${cip('postoji')}.click(); ${cip('rusevine')}.click(); ${cip('nepoznato')}.click()`)
  assert.deepEqual(await stanja(), ['nepoznato'])
  await izvrsi(`${filteri}.zatvori()`)
})

test('filter po vrsti prima više vrsta odjednom, a na početku je svaka uključena', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const filteri = "document.querySelector('panel-filteri')"
  const izbor = `${filteri}.izborVrsta`
  const dodirni = vrsta => izvrsi(`${izbor}.shadowRoot.querySelector('[data-opcija="${vrsta}"] input').click()`)
  const prikazane = () => izvrsi("[...new Set(document.querySelector('polje-pretraga').filtrirano.map(s => s.spomenik.vrsta))].sort()")
  const cuvenih = () => izvrsi("document.querySelector('polje-pretraga').filtrirano.filter(({spomenik}) => spomenik.ocena >= 8).length")
  const tekst = () => izvrsi(`${izbor}.dugme.querySelector('.tekst').textContent`)
  assert.equal(await tekst(), 'Sve vrste')
  assert.deepEqual(await izvrsi(`[...${izbor}.spisak.querySelectorAll('input')].map(o => [o.closest('label').dataset.opcija ?? o.closest('[role="group"]').getAttribute('aria-label'), o.checked])`), [['Sve vrste', true], ...vrsteFiltera.map(vrsta => [vrsta, true])])
  assert.equal(await izvrsi(`${filteri}.brojAktivnih()`), 0)
  const sve = await prikazane()
  await izvrsi(`${izbor}.dugme.click()`)
  const dodirniSve = () => izvrsi(`${izbor}.shadowRoot.querySelector('[data-grupa="0"] input').click()`)
  await dodirniSve()
  assert.deepEqual([await prikazane(), await tekst()], [[], 'Nijedna vrsta'])
  await dodirniSve()
  assert.deepEqual([await prikazane(), await tekst()], [sve, 'Sve vrste'])
  await dodirniSve()
  await dodirni('statua')
  assert.deepEqual(await prikazane(), ['statua'])
  assert.ok(await cuvenih() > 0, 'čuvene statue vode se kao statue')
  assert.equal(await izvrsi(`${filteri}.brojAktivnih()`), 1)
  await dodirni('bista')
  assert.deepEqual(await prikazane(), ['bista', 'biste', 'statua'])
  assert.equal(await tekst(), 'Statua, Bista')
  assert.equal(await izvrsi(`${izbor}.spisak.hidden`), false, 'spisak ostaje otvoren za sledeći izbor')
  await dodirni('statua')
  assert.deepEqual(await prikazane(), ['bista', 'biste'])
  await dodirni('bista')
  assert.deepEqual(await prikazane(), [], 'bez izabrane vrste nema spomenika')
  assert.equal(await tekst(), 'Nijedna vrsta')
  await izvrsi(`${filteri}.panel.querySelector('#ponisti').click()`)
  assert.deepEqual(await prikazane(), sve)
  await dodirni('bista')
  await izvrsi(`${filteri}.panel.querySelector('header').click()`)
  assert.equal(await izvrsi(`${izbor}.spisak.hidden`), true, 'dodir pored zatvara spisak')
  assert.deepEqual(await izvrsi(`[...${filteri}.panel.querySelectorAll('footer button')].map(b => [b.id, b.textContent])`), [['ponisti', 'Reset']])
  const broj = await sacekaj(BROJ, 'broj posle filtera')
  const ispis = () => izvrsi(`${filteri}.panel.querySelector('output#broj-rezultata').textContent`)
  assert.ok(Number(broj) > 0)
  assert.equal((await ispis()).split(' ')[0], broj)
  await izvrsi(`${filteri}.panel.querySelector('#zatvori').click()`)
  assert.equal(await izvrsi(`${filteri}.panel.hidden`), true)
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  assert.equal(await izvrsi(`${filteri}.izbor.tip.has('bista')`), false)
  assert.equal((await ispis()).split(' ')[0], broj)
  await izvrsi(`${filteri}.panel.querySelector('#zatvori').click()`)
})

test('filter po državi prima više država, a grupe se uključuju jednim dodirom', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const filteri = "document.querySelector('panel-filteri')"
  const izbor = `${filteri}.izborDrzava`
  const polje = red => `${izbor}.shadowRoot.querySelector('${red} input')`
  const dodirni = red => izvrsi(`${polje(red)}.click()`)
  const drzave = () => izvrsi("[...new Set(document.querySelector('polje-pretraga').filtrirano.map(s => s.spomenik.drzava))].sort()")
  const tekst = () => izvrsi(`${izbor}.dugme.querySelector('.tekst').textContent`)
  const aktivnih = () => izvrsi(`${filteri}.brojAktivnih()`)
  const jugoslavija = ['Bosnia and Herzegovina', 'Croatia', 'Kosovo', 'Macedonia', 'Montenegro', 'Serbia', 'Slovenia']
  const sve = await izvrsi(`[...new Set(${filteri}.osnova.map(s => s.spomenik.drzava))].sort()`)
  assert.deepEqual(await drzave(), sve, 'svaka država iz podataka je na spisku i uključena')
  assert.deepEqual([await tekst(), await aktivnih()], ['Sve države', 0])

  await izvrsi(`${izbor}.dugme.click()`)
  assert.deepEqual(await izvrsi(`[...${izbor}.spisak.querySelectorAll('[role="group"]')].map(g => g.getAttribute('aria-label'))`), ['Jugoslavija', 'Okolne države'])
  await dodirni('[data-grupa="1"]')
  assert.deepEqual(await drzave(), jugoslavija)
  assert.deepEqual([await tekst(), await aktivnih()], ['Jugoslavija', 1])
  await dodirni('[data-grupa="0"]')
  assert.deepEqual([await drzave(), await tekst()], [[], 'Nijedna država'])
  await dodirni('[data-opcija="Slovenia"]')
  await dodirni('[data-opcija="Italy"]')
  assert.deepEqual(await drzave(), ['Italy', 'Slovenia'])
  assert.deepEqual([await tekst(), await aktivnih()], ['Slovenija, Italija', 1])
  for (const grupa of ['[data-grupa="0"]', '[data-grupa="1"]']) {
    assert.deepEqual(await izvrsi(`[${polje(grupa)}.checked, ${polje(grupa)}.indeterminate]`), [false, true])
  }
  assert.equal(await izvrsi(`${izbor}.spisak.hidden`), false, 'spisak ostaje otvoren za sledeći izbor')
  await dodirni('[data-grupa="0"]')
  assert.deepEqual(await drzave(), [...jugoslavija, 'Italy'].sort(), 'delimična grupa se dopunjava')
  await izvrsi(`${filteri}.panel.querySelector('#ponisti').click()`)
  assert.deepEqual([await drzave(), await tekst()], [sve, 'Sve države'])
})

test('filteri vrste i države dopunjavaju mapu iz zajedničkih rezultata', async () => {
  await otvori()
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([44.8, 17.2], 7, {animate: false}))")
  await izaberiVrste('panel-filteri', ['bista', 'spomen-ploca'])
  const prikaz = await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const pretraga = document.querySelector('polje-pretraga')
    const {filteri} = pretraga
    for (const drzava of [...filteri.izbor.drzava]) {
      if (drzava !== 'Bosnia and Herzegovina') filteri.obrni('drzava', drzava)
    }
    const naMapi = () => pretraga.stavke.filter(({marker}) => mapa.hasLayer(marker.element) && mapa.getBounds().contains(marker.dajPoziciju()))
    const dopuna = naMapi()
    const odgovara = ({spomenik}) =>
      spomenik.drzava === 'Bosnia and Herzegovina' && ['bista', 'biste', 'spomen-ploca'].includes(spomenik.vrsta)
    mapa.setZoom(8, {animate: false})
    const priblizeno = naMapi()
    const sviOdgovaraju = priblizeno.length > 0 && [...dopuna, ...priblizeno].every(odgovara)
    filteri.obrni('drzava', 'Bosnia and Herzegovina')
    const bezRezultata = naMapi().length === 0
    filteri.panel.querySelector('#ponisti').click()
    mapa.setZoom(7, {animate: false})
    return {dopunjeni: dopuna.filter(({marker}) => marker.najmanjiZum > 7).length, sviOdgovaraju, bezRezultata,
      pocetniZum: naMapi().every(({marker}) => marker.najmanjiZum <= 7)}
  })`)
  assert.ok(prikaz.dopunjeni > 0)
  assert.ok(prikaz.sviOdgovaraju && prikaz.bezRezultata && prikaz.pocetniZum)
})

test('kad ostane samo jedna vrsta, vidi se i izdaleka', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const premalih = () => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => document.querySelector('polje-pretraga').stavke
    .filter(({marker}) => mapa.hasLayer(marker.element) && mapa.getZoom() < marker.najmanjiZum).length)`)
  assert.equal(await premalih(), 0)
  await izaberiVrste('panel-filteri', ['bista'])
  assert.ok(await premalih() > 0)
})

test('filter po lokaciji prikazuje samo izabrane lokacije, a nepoznate kod njihovog naselja', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  const pretraga = "document.querySelector('polje-pretraga')"
  await izvrsi(`${pretraga}.querySelector('.dugme-filteri').click()`)
  await sacekaj(`${pretraga}.bezLokacije.length > 0`, 'spomenici bez lokacije')
  const cip = opcija => `${pretraga}.filteri.sadrzaj.querySelector('.cip[data-grupa="lokacija"][data-opcija="${opcija}"]')`
  assert.deepEqual(await izvrsi(`[${cip('tacna')}, ${cip('priblizna')}, ${cip('bez')}].map(b => b.firstChild.textContent)`), ['Tačna', 'Približna', 'Nepoznata'])
  const brojeviUzNaziv = await izvrsi(`[${cip('tacna')}, ${cip('priblizna')}, ${cip('bez')}].every(b => {
    const naziv = document.createRange()
    naziv.selectNode(b.firstChild)
    const tekst = naziv.getBoundingClientRect()
    const broj = b.querySelector('.broj').getBoundingClientRect()
    return tekst.right <= broj.left && tekst.top < broj.bottom && broj.top < tekst.bottom
  })`)
  assert.ok(brojeviUzNaziv, 'naziv i broj su u istom redu unutar dugmeta')
  assert.deepEqual(await izvrsi(`['tacna', 'priblizna', 'bez'].map(o => ${pretraga}.filteri.izbor.lokacija.has(o))`), [true, true, false])
  assert.equal(await izvrsi(`${pretraga}.rezultat.hidden`), true)
  const naMapi = uslov => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) =>
    [...${pretraga}.stavke, ...${pretraga}.bezLokacije].filter(({marker, spomenik}) => mapa.hasLayer(marker.element) && (${uslov})).length)`)
  assert.equal(await naMapi('spomenik.bezLokacije'), 0)
  const zumiraj = zum => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => { mapa.setView([44.8, 17.2], ${zum}, {animate: false}) })`)
  // Uključivanjem nepoznatih lokacija potvrđene i dalje imaju prednost.
  await izvrsi(`${cip('bez')}.click()`)
  assert.ok(await naMapi('!spomenik.bezLokacije') > 0)
  await izvrsi(`${cip('bez')}.click()`)
  await zumiraj(14)
  const ranije = await naMapi('!spomenik.bezLokacije')
  await izvrsi(`${cip('bez')}.click()`)
  assert.ok(await naMapi('spomenik.bezLokacije') > 0)
  assert.equal(await naMapi('!spomenik.bezLokacije'), ranije)
  assert.equal(await izvrsi(`${pretraga}.rezultat.hidden`), false)
  await izvrsi(`${cip('bez')}.click()`)

  await izvrsi(`${cip('tacna')}.click()`)
  assert.deepEqual(await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const vidljivi = ${pretraga}.stavke.filter(({marker}) => mapa.hasLayer(marker.element))
    return [vidljivi.length > 0, vidljivi.every(({spomenik}) => spomenik.priblizno)]
  })`), [true, true])
  await zumiraj(7)
  assert.ok(await naMapi('mapa.getZoom() < marker.najmanjiZum') > 0)
  await zumiraj(13)

  await izvrsi(`${cip('bez')}.click(); ${cip('priblizna')}.click()`)
  assert.ok(await naMapi('spomenik.bezLokacije') > 0)
  await zumiraj(11)
  assert.ok(await naMapi('spomenik.bezLokacije') > 0)
  await zumiraj(7)
  assert.ok(await naMapi('spomenik.bezLokacije && mapa.getZoom() < marker.najmanjiZum') > 0)
  assert.equal(await naMapi('!spomenik.bezLokacije'), 0)
  const ukupno = await izvrsi(`fetch('data/van-mape/bez_lokacije.json').then(o => o.json()).then(s => s.length)`)
  assert.equal(await izvrsi(`${pretraga}.bezLokacije.length`), ukupno)
  await izaberiVrste('panel-filteri', ['statua', 'spomenik'])
  const ocekivano = await izvrsi(`${pretraga}.bezLokacije.filter(({spomenik: s}) => ['statua', 'spomenik'].includes(s.vrsta)).length`)
  assert.ok(ocekivano > 0 && ocekivano < ukupno)
  await izvrsi(`${pretraga}.filteri.panel.querySelector('#zatvori').click()`)
  assert.deepEqual(await izvrsi(`[${pretraga}.filtrirano.length, ${pretraga}.filtrirano.every(({spomenik}) => spomenik.bezLokacije), ${pretraga}.filteri.panel.hidden]`), [ocekivano, true, true])

  // izbliza se vide svi iz istog naselja, a u turu ne mogu
  const uMestu = await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const {marker} = ${pretraga}.filtrirano[0]
    mapa.setView(marker.dajPoziciju(), 15, {animate: false})
    const granice = mapa.getBounds()
    const ovde = ${pretraga}.filtrirano.filter(s => granice.contains(s.marker.dajPoziciju()))
    marker.otvoriProzor()
    return [ovde.length > 0, ovde.every(s => mapa.hasLayer(s.marker.element))]
  })`)
  assert.deepEqual(uMestu, [true, true])
  await sacekaj("document.querySelector('detalji-spomenika')?.panel.hidden === false", 'prozor spomenika bez lokacije')
  assert.deepEqual(await izvrsi(`(({textContent}, dugme) => [/bez (geo)?lokacije/i.test(textContent), dugme])(
    document.querySelector('detalji-spomenika').panel, document.querySelector('detalji-spomenika').panel.querySelector('#ruta'))`), [true, null])
  await izvrsi(`${pretraga}.dugme.click(); ${pretraga}.filteri.panel.querySelector('#ponisti').click()`)
  assert.deepEqual(await izvrsi(`[${pretraga}.rezultat.hidden, ${pretraga}.filtrirano.length > 0]`), [true, true])
})

test('link ka spomeniku bez lokacije otvara ga i uključuje njegov filter', async () => {
  const {id} = JSON.parse(readFileSync('data/van-mape/bez_lokacije.json', 'utf8'))[0]
  await otvori('#' + id)
  await sacekaj("document.querySelector('detalji-spomenika')?.panel.hidden === false", 'prozor iz linka')
  assert.deepEqual(await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const pretraga = document.querySelector('polje-pretraga')
    const {marker} = document.querySelector('detalji-spomenika')
    return [marker.spomen.id, pretraga.filteri.izbor.lokacija.has('bez'), mapa.hasLayer(marker.element)]
  })`), [id, true, true])
})

test('izbor vrsta radi tastaturom, a Escape zatvara samo spisak', async () => {
  await otvori()
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const filteri = "document.querySelector('panel-filteri')"
  const izbor = `${filteri}.izborVrsta`
  const taster = async (key, code, windowsVirtualKeyCode) => {
    await pregledac.send('Input.dispatchKeyEvent', {type: 'keyDown', key, code, windowsVirtualKeyCode})
    await pregledac.send('Input.dispatchKeyEvent', {type: 'keyUp', key, code, windowsVirtualKeyCode})
  }
  await izvrsi(`${izbor}.dugme.click()`)
  await taster(' ', 'Space', 32)
  assert.deepEqual(await izvrsi(`${izbor}.izabrane`), [], 'prvi red isključuje sve vrste')
  await taster('ArrowDown', 'ArrowDown', 40)
  await taster('Enter', 'Enter', 13)
  assert.deepEqual(await izvrsi(`${izbor}.izabrane`), vrsteFiltera.slice(0, 1))
  await taster('Escape', 'Escape', 27)
  assert.deepEqual(await izvrsi(`[${izbor}.spisak.hidden, ${filteri}.panel.hidden, ${izbor}.shadowRoot.activeElement === ${izbor}.dugme]`), [true, false, true])
})

test('period uvek ima jedan izbor, a Sve obuhvata Yu i Post-Yu', async () => {
  await otvori()
  const pretraga = "document.querySelector('polje-pretraga')"
  const root = `${pretraga}.filteri.shadowRoot`
  await sacekaj(`${pretraga}.stavke?.some(x => x.spomenik.id === 'banja-luka-spomenik-topola-uzasa' && x.spomenik.godina)`, 'detalji spomenika')
  const uRezultatu = id => `${pretraga}.filteri.uRezultatu(${pretraga}.stavke.find(x => x.spomenik.id === '${id}').spomenik)`
  await izvrsi(`${pretraga}.filteri.otvori()`)
  const labela = opcija => `${root}.querySelector('label[for="period-${opcija}"]')`
  assert.deepEqual(await izvrsi(`[getComputedStyle(${labela('yu')}).backgroundColor,
    getComputedStyle(${root}.querySelector('.periodi')).backgroundColor]`), ['rgba(0, 0, 0, 0)', 'rgb(255, 255, 255)'])
  const stanje = () => izvrsi(`[${uRezultatu('banja-luka-spomenik-topola-uzasa')}, ${uRezultatu('kozara')},
    [...${root}.querySelectorAll('input[name="period"]:checked')].map(radio => radio.value).join()]`)
  const bezGodine = () => izvrsi(`${pretraga}.stavke.some(x => !x.spomenik.godina && ${pretraga}.filteri.uRezultatu(x.spomenik))`)
  const okoGranice = () => izvrsi(`[${uRezultatu('becej-borcima-trece-dopunske-kosovske-brigade')}, ${uRezultatu('kozarska-dubica-bosko-siljegovic')}, ${uRezultatu('aldinac-spomenik-poginulima-u-ratovima')}]`)
  const aktivnih = () => izvrsi(`${pretraga}.filteri.brojAktivnih()`)
  assert.deepEqual([await stanje(), await bezGodine(), await aktivnih()], [[true, true, 'sve'], true, 0])
  assert.deepEqual(await izvrsi(`[...${root}.querySelectorAll('.periodi label')].map(o => o.textContent)`), ['Sve', 'Yu', 'Post-Yu'])
  await izvrsi(`${labela('postYu')}.click()`)
  assert.deepEqual([await stanje(), await bezGodine(), await aktivnih()], [[true, false, 'postYu'], false, 1])
  assert.deepEqual(await okoGranice(), [false, false, true])
  await izvrsi(`${labela('yu')}.click()`)
  assert.deepEqual([await stanje(), await bezGodine(), await aktivnih()], [[false, true, 'yu'], true, 1])
  assert.deepEqual(await okoGranice(), [true, true, false])
  await izvrsi(`${labela('yu')}.click()`)
  assert.deepEqual(await stanje(), [false, true, 'yu'])
  await izvrsi(`${root}.querySelector('#period-yu').focus()`)
  await pregledac.send('Input.dispatchKeyEvent', {type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39})
  await pregledac.send('Input.dispatchKeyEvent', {type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39})
  assert.deepEqual(await stanje(), [true, false, 'postYu'])
  assert.equal(await izvrsi(`${root}.activeElement.id`), 'period-postYu')
  await izvrsi(`${labela('sve')}.click()`)
  assert.deepEqual([await stanje(), await aktivnih()], [[true, true, 'sve'], 0])
  await izvrsi(`${labela('yu')}.click(); ${root}.querySelector('#ponisti').click()`)
  assert.deepEqual(await stanje(), [true, true, 'sve'])
})

test('filter po periodu popunjava slobodna mesta na oba zuma', async () => {
  await otvori()
  await sacekaj("document.querySelector('polje-pretraga').stavke?.some(x => x.spomenik.id === 'banja-luka-spomenik-topola-uzasa' && x.spomenik.godina)", 'godine spomenika')
  const prikaz = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), import('./src/utils/helpers.js')]).then(([{mapa}, {postYu}]) => {
    const {stavke, filteri} = document.querySelector('polje-pretraga')
    const naMapi = () => stavke.filter(({marker}) => mapa.hasLayer(marker.element) && mapa.getBounds().contains(marker.dajPoziciju()))
    const pogled = () => [...Object.values(mapa.getCenter()), mapa.getZoom()]
    mapa.setView([44.8, 17.2], 7, {animate: false})
    const pre = pogled()
    filteri.obrni('period', 'yu')
    const yu = naMapi().length
    filteri.obrni('period', 'postYu')
    const post = naMapi()
    const istiPogled = JSON.stringify(pre) === JSON.stringify(pogled())
    const dopuna = post.filter(({marker}) => marker.najmanjiZum > 7).length
    mapa.setZoom(8, {animate: false})
    const priblizeno = naMapi()
    filteri.obrni('drzava', 'Bosnia and Herzegovina')
    const postSaFilterom = naMapi()
    filteri.obrni('drzava', 'Bosnia and Herzegovina')
    filteri.obrni('period', 'sve')
    mapa.setZoom(7, {animate: false})
    return {yu, post: post.length, istiPogled, dopuna,
      samoPost: priblizeno.length > 0 && [...post, ...priblizeno].every(({spomenik}) => postYu(spomenik)),
      postujeDrzavu: postSaFilterom.length > 0 && postSaFilterom.every(({spomenik}) => postYu(spomenik) && spomenik.drzava !== 'Bosnia and Herzegovina'),
      obicanZum: naMapi().every(({marker}) => marker.najmanjiZum <= 7)}
  })`)
  assert.ok(prikaz.dopuna > 0)
  assert.ok(prikaz.post <= prikaz.yu)
  assert.ok(prikaz.istiPogled && prikaz.samoPost && prikaz.postujeDrzavu && prikaz.obicanZum)
})

test('pretraga briše upit u polju, a reset filtera vraća početni prikaz', async () => {
  await otvori()
  const stanja = await izvrsi(`(() => {
    const p = document.querySelector('polje-pretraga')
    const stanje = () => [p.polje.value, p.filteri.brojAktivnih(), p.filtrirano.length, p.odlozena !== undefined]
    const pocetno = stanje()
    const praznoPolje = p.obrisi.getClientRects().length === 0
    const lupaPre = p.lupa.getBoundingClientRect()
    p.polje.value = 'nepostojeci-spomenik-12345'
    p.pretrazi()
    p.filteri.obrni('period', 'yu')
    const suzeno = stanje()
    const polje = p.polje.getBoundingClientRect()
    const dugme = p.obrisi.getBoundingClientRect()
    const ikona = p.obrisi.querySelector('svg').getBoundingClientRect()
    const filteri = p.dugme.getBoundingClientRect()
    const unutarPolja = dugme.width > 0 && dugme.left >= polje.left && dugme.right <= polje.right
      && dugme.top >= polje.top && dugme.bottom <= polje.bottom
    const sredinaPoVisini = okvir => okvir.top + okvir.height / 2
    const lupa = p.lupa.getBoundingClientRect()
    const lupaStoji = lupa.width > 0 && lupa.left === lupaPre.left && sredinaPoVisini(lupa) === sredinaPoVisini(polje)
      && lupa.right < polje.left + parseFloat(getComputedStyle(p.polje).paddingLeft)
    const centrirano = sredinaPoVisini(ikona) === sredinaPoVisini(polje)
      && sredinaPoVisini(ikona) === sredinaPoVisini(filteri)
      && ikona.left + ikona.width / 2 === dugme.left + dugme.width / 2
    p.obrisi.click()
    const obrisano = stanje()
    const fokus = document.activeElement === p.polje && p.obrisi.getClientRects().length === 0
    p.filteri.otvori()
    p.polje.value = 'nepostojeci-spomenik-12345'
    p.polje.dispatchEvent(new Event('input'))
    p.filteri.panel.querySelector('#ponisti').click()
    return {pocetno, praznoPolje, suzeno, unutarPolja, lupaStoji, centrirano, obrisano, fokus, reset: stanje()}
  })()`)
  assert.deepEqual(stanja.suzeno, ['nepostojeci-spomenik-12345', 1, 0, false])
  assert.equal(stanja.lupaStoji, true, 'lupa ostaje levo i dok se kuca')
  assert.ok(stanja.praznoPolje && stanja.unutarPolja && stanja.centrirano && stanja.fokus)
  assert.deepEqual(stanja.obrisano, ['', 1, stanja.obrisano[2], false])
  assert.ok(stanja.obrisano[2] > 0)
  assert.ok(stanja.pocetno[2] > 0)
  assert.deepEqual(stanja.reset, stanja.pocetno)
})

test('filter po periodu osvežava rezultate kada stignu godine iz detalja', async () => {
  const {result: {identifier}} = await pregledac.send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const ucitaj = window.fetch.bind(window)
    const cekanje = new Promise(resi => { window.pustiDetalje = resi })
    window.fetch = (putanja, ...opcije) => putanja === 'data/detalji.json'
      ? cekanje.then(() => ucitaj(putanja, ...opcije)) : ucitaj(putanja, ...opcije)
  `})
  try {
    await otvori()
    const pretraga = "document.querySelector('polje-pretraga')"
    const filteri = `${pretraga}.filteri`
    const topola = `${pretraga}.stavke.find(s => s.spomenik.id === 'banja-luka-spomenik-topola-uzasa')`
    await izvrsi(`${filteri}.otvori()
      ${filteri}.sadrzaj.querySelector('label[for="period-postYu"]').click()`)
    assert.equal(await izvrsi(`${pretraga}.filtrirano.length`), 0)
    await izvrsi('window.pustiDetalje()')
    await sacekaj(`${topola}.spomenik.godina`, 'učitana godina spomenika')
    assert.equal(await izvrsi(`${pretraga}.filtrirano.includes(${topola})`), true)
    assert.equal(Number(await sacekaj(BROJ, 'osvežen broj rezultata')), await izvrsi(`${pretraga}.filtrirano.length`))
  } finally {
    await pregledac.send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
  }
})

test('dugmad filtera primaju klik tokom učitavanja i zadržavaju fokus tastature', async () => {
  const {send} = pregledac
  const {result: {identifier}} = await send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const ucitaj = window.fetch.bind(window)
    const cekanje = new Promise(resi => { window.pustiLokacije = resi })
    window.fetch = (putanja, ...opcije) => putanja === 'data/van-mape/bez_lokacije.json'
      ? cekanje.then(() => ucitaj(putanja, ...opcije)) : ucitaj(putanja, ...opcije)
  `})
  try {
    await send('Emulation.setDeviceMetricsOverride', {width: 1100, height: 850, deviceScaleFactor: 1, mobile: false})
    await send('Emulation.setTouchEmulationEnabled', {enabled: false})
    await otvori()
    const pretraga = "document.querySelector('polje-pretraga')"
    const root = `${pretraga}.filteri.shadowRoot`
    const cip = opcija => `${root}.querySelector('button.cip[data-opcija="${opcija}"]')`
    const rusevine = cip('rusevine')
    await izvrsi(`${pretraga}.dugme.click(); window.dugmadFiltera = [...${root}.querySelectorAll('button.cip')]`)
    const bez = cip('bez')
    await izvrsi(`${bez}.click()`)
    assert.equal(await izvrsi(`${pretraga}.filteri.izbor.lokacija.has('bez')`), false)
    const tacka = await izvrsi(`(() => {
      const broj = ${rusevine}.querySelector('.broj')
      broj.scrollIntoView({block: 'nearest'})
      const {x, y, width, height} = broj.getBoundingClientRect()
      return {x: x + width / 2, y: y + height / 2}
    })()`)
    await send('Input.dispatchMouseEvent', {type: 'mousePressed', button: 'left', clickCount: 1, ...tacka})
    await izvrsi(`window.pustiLokacije(); ${pretraga}.preuzimanje`)
    await send('Input.dispatchMouseEvent', {type: 'mouseReleased', button: 'left', clickCount: 1, ...tacka})
    assert.equal(await izvrsi(`${rusevine}.getAttribute('aria-pressed')`), 'false')
    assert.ok(Number(await izvrsi(`${bez}.querySelector('.broj').textContent`)) > 0)
    assert.equal(await izvrsi(`${bez}.getAttribute('aria-disabled')`), 'false')
    assert.equal(await izvrsi(`${root}.activeElement === ${rusevine}`), true)

    const pritisni = async (key, code, windowsVirtualKeyCode) => {
      await send('Input.dispatchKeyEvent', {type: 'keyDown', key, code, windowsVirtualKeyCode})
      await send('Input.dispatchKeyEvent', {type: 'keyUp', key, code, windowsVirtualKeyCode})
    }
    await pritisni(' ', 'Space', 32)
    assert.equal(await izvrsi(`${rusevine}.getAttribute('aria-pressed')`), 'true')
    assert.equal(await izvrsi(`${root}.activeElement === ${rusevine}`), true)
    await pritisni('Tab', 'Tab', 9)
    assert.equal(await izvrsi(`${root}.activeElement === ${cip('nestao')}`), true)
    assert.equal(await izvrsi(`[...${root}.querySelectorAll('button.cip')].every((dugme, i) => dugme === window.dugmadFiltera[i])`), true)

    await izvrsi(`(() => {
      const p = ${pretraga}
      p.polje.value = 'prvom partizanskom tenku'
      p.pretrazi()
      ${rusevine}.focus()
    })()`)
    assert.equal(await izvrsi(`${rusevine}.querySelector('.broj').textContent`), '0')
    await pritisni(' ', 'Space', 32)
    assert.equal(await izvrsi(`${rusevine}.getAttribute('aria-disabled')`), 'true')
    assert.equal(await izvrsi(`${root}.activeElement === ${rusevine}`), true)
    await pritisni(' ', 'Space', 32)
    assert.equal(await izvrsi(`${rusevine}.getAttribute('aria-pressed')`), 'false')
    await pritisni('Tab', 'Tab', 9)
    assert.equal(await izvrsi(`${root}.activeElement === ${cip('nestao')}`), true)
  } finally {
    await send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
    await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
    await send('Emulation.setTouchEmulationEnabled', {enabled: true})
  }
})

test('dugmad u prozoru spomenika staju u jedan red i na najužem telefonu', async () => {
  const dugme = "document.querySelector('detalji-spomenika').shadowRoot.querySelector('#ruta')"
  const redova = () => izvrsi(`new Set([...${dugme}.parentElement.children].map(d => Math.round(d.getBoundingClientRect().top))).size`)
  try {
    for (const jezik of ['sh', 'en', 'ru']) {
      await otvori(`?jezik=${jezik}#avala`)
      await sacekaj(`!!${dugme}`, 'dugme za turu')
      for (const width of [320, 360]) {
        await pregledac.send('Emulation.setDeviceMetricsOverride', {width, height: 700, deviceScaleFactor: 2, mobile: true})
        assert.equal(await redova(), 1, `${jezik}, ${width}, nije dodat`)
        await izvrsi(`${dugme}.click()`)
        assert.equal(await redova(), 1, `${jezik}, ${width}, dodat`)
        await izvrsi(`${dugme}.click()`)
      }
    }
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('nazivi delova celine ne prelaze preko susednih', async () => {
  const delovi = "[...document.querySelector('detalji-spomenika').shadowRoot.querySelectorAll('.clanovi a')]"
  for (const jezik of ['sh', 'en', 'ru']) {
    await otvori(`?jezik=${jezik}#beograd-groblje-oslobodilaca`)
    await sacekaj(`${delovi}.length > 5 && !document.querySelector('#jezik').hasAttribute('aria-busy')`, 'delovi celine')
    // najduža reč iz ruskih naziva, da provera ne zavisi od podataka
    await izvrsi(`void (${delovi}[0].lastChild.textContent = 'железнодорожникам')`)
    assert.deepEqual(await izvrsi(`${delovi}.filter(a => a.scrollWidth > a.clientWidth).map(a => a.textContent.trim())`), [], jezik)
  }
})

test('spomenik dodat u rutu dobija link za navigaciju', async () => {
  await otvori('#banja-luka-maslesa')
  await sacekaj("document.querySelector('detalji-spomenika').shadowRoot.querySelector('#ruta')", 'dugme za rutu')
  await izvrsi("document.querySelector('detalji-spomenika').shadowRoot.querySelector('#ruta').click()")
  const link = await sacekaj("document.querySelector('planer-rute').shadowRoot.querySelector('#stanice .navigacija')?.href", 'link za navigaciju do stanice')
  assert.match(link, /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&destination=\d/)
})

test('prijava otvara pripremljen mejl, a dopuna uključuje postojeći spomenik', async () => {
  await otvori()
  const prijava = "document.querySelector('prijava-spomenika').shadowRoot"
  await izvrsi(`${prijava}.querySelector('#dugme').click()`)
  assert.equal(await izvrsi(`${prijava}.querySelector('#panel').hidden`), false)
  assert.equal(await izvrsi(`${prijava}.querySelector('[href^="mailto:"]')`), null)
  assert.doesNotMatch(await izvrsi(`${prijava}.innerHTML`), /[^\s]+@[^\s]+\.[a-z]{2,}/)
  const link = new URL(await izvrsi(`import('./src/utils/prijava.js').then(m => m.prijavaUrl())`))
  assert.equal(link.protocol, 'mailto:')
  assert.match(link.pathname, /^[^@]+@gmail\.com$/)
  assert.match(link.searchParams.get('body'), /Naziv spomenika \(obavezno\)/)
  assert.match(link.searchParams.get('body'), /Lokacija.*\(obavezno\)/)
  assert.match(link.searchParams.get('body'), /Opciono: fotografija, kategorija, opis/)
  assert.equal(await izvrsi(`${prijava}.querySelector('details').open`), false)
  await izvrsi(`${prijava}.querySelector('#kopiraj').click()`)
  const status = await sacekaj(`${prijava}.querySelector('#status').textContent`, 'kopiranje adrese ili ručna zamena')
  assert.ok(status === 'Adresa je kopirana.' || status === `Kopiraj adresu ručno: ${link.pathname}`)
  await izvrsi(`${prijava}.querySelector('#zatvori').click()`)
  assert.equal(await izvrsi(`${prijava}.querySelector('#panel').hidden`), true)
  assert.equal(await izvrsi(`${prijava}.activeElement.id`), 'dugme')
  await otvori('#banja-luka-maslesa')
  const detalji = "document.querySelector('detalji-spomenika').shadowRoot"
  await sacekaj(`${detalji}.querySelector('#dopuna')`, 'dugme za dopunu')
  assert.equal(await izvrsi(`${detalji}.querySelector('[href^="mailto:"]')`), null)
  assert.doesNotMatch(await izvrsi(`${detalji}.innerHTML`), /[^\s]+@gmail\.com/)
  const dopuna = new URL(await izvrsi(`import('./src/utils/prijava.js').then(m => m.prijavaUrl(document.querySelector('detalji-spomenika').marker.spomen))`))
  assert.equal(dopuna.pathname, link.pathname)
  assert.match(dopuna.searchParams.get('subject'), /Dopuna podataka:.*Masle/)
  assert.match(dopuna.searchParams.get('body'), /spomeniks\/#banja-luka-maslesa\r\n/)
})

test('približna lokacija ima upitnik preko ikonice i istu oznaku u legendi', async () => {
  await otvori('#kikinda-sumica-spomenik-nob')
  const detalji = "document.querySelector('detalji-spomenika').shadowRoot"
  await sacekaj(`${detalji}.querySelector('.podaci')?.textContent.includes('Bez lokacije')`, 'napomena o približnoj lokaciji')
  assert.ok(await izvrsi("document.querySelector('.priblizna-lokacija.izabran img').getBoundingClientRect().height") > 20)
  const slika = await izvrsi("document.querySelector('.priblizna-lokacija.izabran .oznaka-priblizno').getAttribute('src')")
  assert.equal(await izvrsi("document.querySelector('.priblizna-lokacija.izabran .oznaka-priblizno').getBoundingClientRect().width"), 8)
  assert.ok(await izvrsi(`(() => {
    const el = document.querySelector('.priblizna-lokacija.izabran')
    const ikonica = el.querySelector('img').getBoundingClientRect()
    const oznaka = el.querySelector('.oznaka-priblizno').getBoundingClientRect()
    return oznaka.top < ikonica.bottom && oznaka.bottom <= ikonica.bottom && oznaka.left >= ikonica.left && oznaka.right <= ikonica.right
  })()`))
  await izvrsi("Promise.all([import('./src/klase/mapa.js'), import('./src/utils/vidljivost.js')]).then(([{mapa}, {zumSvih}]) => void mapa.setView(document.querySelector('detalji-spomenika').marker.dajPoziciju(), zumSvih, {animate: false}))")
  await izvrsi(`${detalji}.querySelector('#zatvori').click()`)
  await izvrsi("document.querySelector('.priblizna-lokacija').click()")
  await sacekaj(`${detalji}.querySelector('.podaci')?.textContent.includes('Bez lokacije') && !${detalji}.querySelector('#panel').hidden`, 'otvaranje tačke')
  await izvrsi(`${detalji}.querySelector('#zatvori').click()`)
  const legenda = "document.querySelector('dugme-legenda').shadowRoot"
  await izvrsi(`${legenda}.querySelector('#dugme').click()`)
  assert.ok(await izvrsi(`[...${legenda}.querySelectorAll('img')].some(img => img.getAttribute('src') === ${JSON.stringify(slika)})`))
})

test('na najvećem zumu se vide sve ikonice i ne preklapaju se, ni kad je mnogo spomenika na istoj tački', async () => {
  await otvori()
  const {uKadru, bezIkonice, preklopljeni} = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), import('./src/utils/ikonice.js')]).then(([{mapa}, {senka}]) => {
    const markeri = document.querySelector('polje-pretraga').filtrirano.map(s => s.marker)
    const poTacki = new Map()
    markeri.forEach(m => poTacki.set(String(m.dajPoziciju()), [...poTacki.get(String(m.dajPoziciju())) ?? [], m]))
    const [najgusca] = [...poTacki.values()].sort((a, b) => b.length - a.length)
    mapa.setView(najgusca[0].dajPoziciju(), mapa.getMaxZoom(), {animate: false})
    const uKadru = markeri.filter(m => mapa.getBounds().contains(m.dajPoziciju()))
    const razmera = m => m.razmeraNa(mapa.getZoom())
    const znak = m => {
      const {left, top, right, bottom} = m.element.getElement().getBoundingClientRect()
      return {left: left + senka.levo * razmera(m), top, right: right - senka.desno * razmera(m), bottom: bottom - senka.dole * razmera(m)}
    }
    const nacrtani = uKadru.filter(m => m.oznakaNaMapi?.getElement())
    const preklopljeni = nacrtani.flatMap((m, i) => nacrtani.slice(i + 1).filter(n => {
      const a = znak(m), b = znak(n)
      return a.right - 1 > b.left && a.left < b.right - 1 && a.bottom - 1 > b.top && a.top < b.bottom - 1
    }).map(n => m.spomen.id + ' ' + n.spomen.id))
    return {uKadru: uKadru.length, bezIkonice: uKadru.filter(m => !nacrtani.includes(m)).map(m => m.spomen.id), preklopljeni}
  })`)
  assert.ok(uKadru >= 10, `spomenika u kadru ${uKadru}`)
  assert.deepEqual({bezIkonice, preklopljeni}, {bezIkonice: [], preklopljeni: []})
})

test('na najvećem zumu nijedna celina ne ostaje skrivena, a ni ijedan drugi spomenik', async () => {
  await otvori()
  const {celina, skrivene, skriveno} = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), import('./src/utils/vidljivost.js')]).then(([{mapa}, {default: Vidljivost}]) => {
    const markeri = document.querySelector('polje-pretraga').filtrirano.map(s => s.marker)
    const sviVide = () => true
    const {vidljivi} = new Vidljivost(markeri).izaberi({zum: mapa.getMaxZoom(), najveciZum: true, telefon: true, uKadru: sviVide, uOkolini: sviVide,
      izabran: null, stanice: new Set(), oznacen: () => false})
    const saIkonicom = new Set(vidljivi.map(({marker}) => marker))
    const roditelji = new Set(markeri.map(m => m.spomen.celina))
    const celine = markeri.filter(m => roditelji.has(m.spomen.id))
    return {celina: celine.length, skrivene: celine.filter(m => !saIkonicom.has(m)).map(m => m.spomen.id), skriveno: markeri.length - saIkonicom.size}
  })`)
  assert.ok(celina > 100, `celina ${celina}`)
  assert.deepEqual({skrivene, skriveno}, {skrivene: [], skriveno: 0})
})

test('približne lokacije ne prekrivaju precizni spomenik u istom mestu', async () => {
  await otvori()
  const id = await izvrsi(`(() => {
    const stavke = document.querySelector('polje-pretraga').filtrirano
    const priblizni = stavke.filter(s => s.spomenik.priblizno)
    return stavke.find(s => !s.spomenik.priblizno
      && priblizni.filter(p => p.marker.dajPoziciju().distanceTo(s.marker.dajPoziciju()) < 300).length >= 3)?.spomenik.id
  })()`)
  assert.ok(id, 'precizan spomenik sa bar tri približna u blizini')
  await otvori(`#${id}`)
  await sacekaj(`document.querySelector('detalji-spomenika').marker?.spomen.id === '${id}'`, 'izabran precizan spomenik')
  for (const zum of [10, 11, 12, 13, 14, 15, 16]) {
    const rezultat = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), import('./src/utils/ikonice.js')]).then(([{mapa}, {senka}]) => {
      const marker = document.querySelector('detalji-spomenika').marker
      mapa.setView(marker.dajPoziciju(), ${zum}, {animate: false})
      // senke smeju da se dodirnu, a znakovi ne
      const znak = m => {
        const {left, top, right, bottom} = m.element.getElement().getBoundingClientRect()
        const razmera = m.razmeraNa(${zum})
        return {left: left + senka.levo * razmera, top, right: right - senka.desno * razmera, bottom: bottom - senka.dole * razmera}
      }
      const tacni = znak(marker)
      const priblizni = document.querySelector('polje-pretraga').filtrirano.map(s => s.marker)
        .filter(m => m.oznakaNaMapi?.getElement()?.matches('.priblizna-lokacija'))
      return {
        preklapanja: priblizni.filter(m => {
          const r = znak(m), oznaka = m.element.getElement().querySelector('.oznaka-priblizno').getBoundingClientRect()
          return r.left < tacni.right - 1 && r.right - 1 > tacni.left && r.top < tacni.bottom && Math.max(r.bottom, oznaka.bottom) > tacni.top
        }).length,
      }
    })`)
    assert.equal(rezultat.preklapanja, 0, `preklapanje na zumu ${zum}`)
  }
})

test('tematske ture imaju wiki članak, stanice i vezu posle ponovnog otvaranja', async () => {
  for (const [naziv, clanak] of [
    ['Beograd u NOB', 'Beograd_u_Narodnooslobodila'],
    ['Slavonija u NOB', 'Slavonija_u_Narodnooslobodila'],
  ]) {
    await otvori()
    const ruta = "document.querySelector('planer-rute').shadowRoot"
    await izvrsi(`${ruta}.querySelector('#dugme').click()`)
    await izvrsi(`${ruta}.querySelector('[data-kartica="ture"]').click()`)
    const red = `[...${ruta}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime').textContent === ${JSON.stringify(naziv)})`
    const broj = await izvrsi(`${red}.querySelector('.opis').textContent.match(/[0-9]+/)[0]`)
    assert.equal(await izvrsi(`${red}.querySelector('a')`), null)
    await izvrsi(`${red}.querySelector('button').click()`)
    assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), Number(broj))
    assert.match(await izvrsi(`${ruta}.querySelector('#wiki-rute').href`), new RegExp(clanak))
    assert.equal(await izvrsi(`${ruta}.querySelector('#wiki-rute').hidden`), false)
    await otvori()
    assert.equal(await izvrsi(`${ruta}.querySelector('#ime-rute').textContent`), naziv)
    assert.match(await izvrsi(`${ruta}.querySelector('#wiki-rute').href`), new RegExp(clanak))
  }
  await izvrsi("import('./src/utils/ruta.js').then(m => m.postaviRutu([]))")
})

test('gradska tura Niša se približava uz sve stanice na vidljivom delu mape', async () => {
  await otvori()
  const ruta = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi(`${ruta}.querySelector('#dugme').click();${ruta}.querySelector('[data-kartica="ture"]').click()`)
  await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime').textContent === 'Niš u NOB').querySelector('button').click()`)
  await sacekaj("import('./src/klase/mapa.js').then(({mapa}) => mapa.getZoom() > 11)", 'bliži prikaz gradske ture')
  await sleep(400)
  const provera = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), ${SPOMENICI_IZ_FAJLOVA}, import('./src/utils/ruta.js')]).then(([{mapa}, spomenici, {dajRutu}]) => {
    const dno = ${ruta}.querySelector('#dugme').getBoundingClientRect().top - 20
    return spomenici.filter(s => dajRutu().includes(s.id)).map(s => {
      const p = mapa.latLngToContainerPoint(s.koordinate)
      return p.x >= 29 && p.x <= innerWidth - 29 && p.y >= 79 && p.y <= dno + 1
    })
  })`)
  assert.ok(provera.length > 1)
  assert.ok(provera.every(Boolean))
})

test('gotova tura nudi navigaciju samo do pojedinačnih stanica', async () => {
  await otvori()
  const ruta = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi(`${ruta}.querySelector('#dugme').click();${ruta}.querySelector('[data-kartica="ture"]').click()`)
  await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime').textContent === 'Niš u NOB').querySelector('button').click()`)
  const podaci = await izvrsi(`Promise.all([${SPOMENICI_IZ_FAJLOVA}, import('./src/utils/ruta.js')]).then(([spomenici, {dajRutu}]) => {
    const ids = dajRutu()
    return ids.map(id => spomenici.find(s => s.id === id))
  })`)
  const linkovi = await izvrsi(`[...${ruta}.querySelectorAll('#stanice .navigacija')].map(a => ({href:a.href, label:a.getAttribute('aria-label'),target:a.target}))`)
  assert.ok(linkovi.length > 3)
  assert.equal(linkovi.length, podaci.length)
  assert.equal(await izvrsi(`[...${ruta}.querySelectorAll('#planer a[href]')].filter(a => a.hostname === 'www.google.com').length`), linkovi.length)
  linkovi.forEach((link, i) => {
    const url = new URL(link.href)
    assert.equal(url.searchParams.get('destination'), `${podaci[i].koordinate.lat},${podaci[i].koordinate.lng}`)
    assert.equal(url.searchParams.get('waypoints'), null)
    assert.match(link.label, /^Navigacija:/)
    assert.equal(link.target, '_blank')
  })
  const prva = linkovi[0].href
  await izvrsi(`${ruta}.querySelector('#stanice li:last-child .gore').click()`)
  assert.equal(await izvrsi(`${ruta}.querySelector('#stanice li:first-child .navigacija').href`), prva)
  const poslednji = new URL(await izvrsi(`${ruta}.querySelector('#stanice li:last-child .navigacija').href`))
  assert.equal(poslednji.searchParams.get('destination'), `${podaci.at(-2).koordinate.lat},${podaci.at(-2).koordinate.lng}`)
})

test('ture na početku imaju važnije vrste do statua, a svaka vrsta je zasebna opcija', async () => {
  await izvrsi("localStorage.removeItem('spomenici-prag-tura')")
  await otvori()
  const ruta = "document.querySelector('planer-rute').shadowRoot"
  const izbor = "document.querySelector('planer-rute').izborVrsta"
  assert.deepEqual(await izvrsi(`${izbor}.izabrane`), pocetneVrsteTura)
  const opcije = await izvrsi(`[...${izbor}.shadowRoot.querySelectorAll('[data-opcija]')].map(o=>({value:o.dataset.opcija,label:o.textContent,znak:Boolean(o.querySelector('img'))}))`)
  assert.ok(opcije.every(o => o.znak), 'svaka opcija ima znak sa mape')
  assert.deepEqual(opcije.map(o => o.value), vrstePoVaznosti)
  assert.ok(opcije.every(o => !o.label.includes('/')))
  await izvrsi(`${ruta}.querySelector('#dugme').click()`)
  await izvrsi(`${ruta}.querySelector('[data-kartica="ture"]').click()`)
  await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura li')].find(li=>li.querySelector('.ime').textContent==='Beograd u NOB').querySelector('button').click()`)
  const vrste = await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu().map(id=>document.querySelector('planer-rute').stavke.get(id).spomenik.vrsta))")
  assert.ok(vrste.includes('statua'))
  assert.ok(!vrste.some(v => ['bista', 'spomen-obelezje', 'groblje', 'spomen-ploca'].includes(v)))
  await izvrsi("import('./src/utils/ruta.js').then(m=>m.postaviRutu([]))")
})

test('izbor vrsta menja celu automatsku turu i pamti izbor bez ograničenja broja stanica', async () => {
  await otvori()
  const ruta = "document.querySelector('planer-rute').shadowRoot"
  const izaberi = naziv => izvrsi(`${ruta}.querySelector('[data-kartica="ture"]').click(),[...${ruta}.querySelectorAll('#spisak-tura li')].find(li=>li.querySelector('.ime').textContent===${JSON.stringify(naziv)}).querySelector('button').click()`)
  await izvrsi(`${ruta}.querySelector('#dugme').click()`)
  await izvrsi(`${ruta}.querySelector('[data-kartica="ture"]').click()`)
  const imena = await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura .ime')].map(e=>e.textContent)`)
  const grupe = await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura h3')].map(h => h.textContent)`)
  assert.deepEqual(grupe, ['Srbija', 'Vojvodina', 'Kosovo', 'Crna Gora', 'Bosna i Hercegovina', 'Hrvatska', 'Slovenija', 'Makedonija'])
  assert.ok(imena.includes('Beograd u NOB'), 'tura sa dovoljnim brojem stanica se nudi')
  assert.ok(await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura .opis')].every(o=>parseInt(o.textContent)>=3)`))
  // tura sa stalnim izborom stoji iznad izbora vrsta i on je ne menja
  const stalna = () => izvrsi(`[...${ruta}.querySelectorAll('#stalne-ture li')].map(li=>[li.querySelector('.ime').textContent,li.querySelector('.opis').textContent])`)
  const jugoslavija = [['Jugoslavija u NOB', 'Najpoznatija mesta sećanja u Jugoslaviji']]
  assert.deepEqual(await stalna(), jugoslavija)
  assert.ok(await izvrsi(`${ruta}.querySelector('#stalne-ture').getBoundingClientRect().bottom <= ${ruta}.querySelector('#vrste-ture').getBoundingClientRect().top`))
  const slike = selektor => izvrsi(`[...${ruta}.querySelectorAll('${selektor} img')].map(i=>i.getAttribute('src'))`)
  // slika je sa najvažnije stanice, a prva tura na spisku bira pre svih ostalih
  const prvaSlika = await izvrsi(`import('./src/utils/ture.js').then(({sastaviTure}) => {
    const r = document.querySelector('planer-rute')
    const ime = ${ruta}.querySelector('#spisak-tura .ime').textContent
    const tura = sastaviTure(r.definicije, r.spomenici(), r.vrste).find(({naziv}) => naziv.sh === ime)
    return tura.spomenici.map(id => r.stavke.get(id).spomenik.slika).find(Boolean).replace('slike/spomenici/', 'slike/male/')
  })`)
  assert.equal((await slike('#spisak-tura'))[0], prvaSlika, 'tura po državi zadržava sliku svog prvog spomenika')
  assert.ok(!(await slike('#stalne-ture')).includes(prvaSlika))
  await izaberiVrste('planer-rute', [])
  assert.deepEqual(await stalna(), jugoslavija)
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#spisak-tura li').length`), 0)
  await izaberiVrste('planer-rute', vrstePoVaznosti)
  await izaberi('Beograd u NOB')
  const svi = await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")
  assert.ok(svi.length > 10, 'sve stanice, uključujući one posle desete')
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), svi.length)
  await izaberiVrste('planer-rute', ['spomenik'])
  const samoSpomenici = await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")
  assert.ok(samoSpomenici.length > 0 && samoSpomenici.length < svi.length)
  // celinu predstavlja najvažniji spomenik izabrane vrste, pa se porede celine, a ne same stanice
  const celine = stanice => izvrsi(`${JSON.stringify(stanice)}.map(id => document.querySelector('planer-rute').stavke.get(id).spomenik.celina ?? id)`)
  const sveCeline = await celine(svi)
  assert.ok((await celine(samoSpomenici)).every(id => sveCeline.includes(id)))
  assert.ok(await izvrsi(`import('./src/utils/ruta.js').then(m=>m.dajRutu().every(id=>document.querySelector('planer-rute').stavke.get(id).spomenik.vrsta==='spomenik'))`))
  await otvori()
  assert.deepEqual(await izvrsi("document.querySelector('planer-rute').izborVrsta.izabrane"), ['spomenik'])
  assert.deepEqual(new Set(await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")), new Set(samoSpomenici))
  await izaberiVrste('planer-rute', vrstePoVaznosti)
  // Prava gradska tura može dobiti spomenik svake vrste dopunom baze.
  await izvrsi(`(() => {
    const r = document.querySelector('planer-rute')
    const ids = ${JSON.stringify(svi.slice(0, 3))}
    const stavke = ids.map(id => {
      const stavka = r.stavke.get(id)
      return {...stavka, spomenik: {...stavka.spomenik, ocena: 2, vrsta: 'spomen-ploca', drzava: 'Serbia'}}
    })
    r.postavi(stavke, [{id: 'test-prazna-tura', naziv: {sh: 'Probna tura', en: 'Test tour'}, oblast: {drzave: ['Serbia']}}])
  })()`)
  await izaberi('Probna tura')
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), 3)
  await izaberiVrste('planer-rute', ['spomenik'])
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), 0)
  assert.deepEqual(await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())"), [])
  assert.equal(await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajTuruId())"), 'test-prazna-tura')
  assert.equal(await izvrsi(`${ruta}.querySelector('#prazna').hidden`), false)
  assert.equal(await izvrsi(`${ruta}.querySelector('#vrste-ture').hidden`), false)
  await izvrsi(`${ruta}.querySelector('#zatvori').click(); ${ruta}.querySelector('#dugme').click()`)
  assert.equal(await izvrsi(`${ruta}.querySelector('#planer').hidden || ${ruta}.querySelector('.alati').hidden`), false)
  assert.equal(await izvrsi("document.querySelector('polje-pretraga').dugme.disabled"), true)
  assert.equal(await izvrsi("document.querySelector('polje-pretraga').filtrirano.length"), 0)
  await izaberiVrste('planer-rute', vrstePoVaznosti)
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), 3)
  await izvrsi("import('./src/utils/ruta.js').then(m=>m.ukloniIzRute(m.dajRutu()[0]))")
  const rucna = await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")
  await izaberiVrste('planer-rute', ['spomenik'])
  assert.deepEqual(await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())"), rucna, 'ručno izmenjena ruta se čuva')
  await izvrsi("localStorage.removeItem('spomenici-prag-tura')")
  await izvrsi("import('./src/utils/ruta.js').then(m=>m.postaviRutu([]))")
})

test('uz izabranu turu na mapi i traci ostaju samo njene stanice, a ručna ruta ne sklanja ništa', async () => {
  await otvori()
  const stanje = () => izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    const {dajRutu} = await import('./src/utils/ruta.js')
    mapa.setView([44.81, 20.46], 12, {animate: false})
    await new Promise(r => setTimeout(r, 400))
    const ruta = new Set(dajRutu())
    const nacrtani = document.querySelector('polje-pretraga').stavke.map(s => s.marker).filter(m => m.oznakaNaMapi?.getElement()).map(m => m.spomen.id)
    const slike = document.querySelector('nav-slajder').slike.map(dajSliku => dajSliku().spomen.id)
    return {nacrtano: nacrtani.length, van: nacrtani.filter(id => !ruta.has(id)).length, slika: slike.length, slikaVan: slike.filter(id => !ruta.has(id)).length}
  })()`)
  const ruta = "import('./src/utils/ruta.js')"
  const pre = await stanje()
  assert.ok(pre.van > 0 && pre.slikaVan > 0)

  await izvrsi(`${ruta}.then(m => m.dodajURutu('avala'))`)
  assert.ok((await stanje()).van > 0, 'uz ručnu rutu ostaju i drugi spomenici')
  await izvrsi(`${ruta}.then(m => m.postaviRutu([]))`)

  const planer = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi(`${planer}.querySelector('#dugme').click()`)
  await izvrsi(`[...${planer}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime').textContent === 'Beograd u NOB').querySelector('button').click()`)
  const tura = await stanje()
  assert.ok(tura.nacrtano > 0 && tura.slika > 0)
  assert.deepEqual([tura.van, tura.slikaVan], [0, 0])
  await izvrsi(`${ruta}.then(m => m.ukloniIzRute(m.dajRutu()[0]))`)
  assert.equal((await stanje()).van, 0, 'i izmenjena tura ostaje sama na mapi')

  await izvrsi("document.querySelector('polje-pretraga').dugme.click()")
  assert.equal(await izvrsi("document.querySelector('polje-pretraga').filteri.panel.hidden"), true)
  assert.equal((await stanje()).van, 0)

  await izvrsi(`${planer}.querySelector('#isprazni').click()`)
  assert.deepEqual(await stanje(), pre, 'posle uklanjanja rute sve se vraća')
})

test('uz gotovu turu pretraga i rezultati obuhvataju stanice, a opšti filteri se vraćaju posle uklanjanja ture', async () => {
  await otvori()
  const pretraga = "document.querySelector('polje-pretraga')"
  const planer = "document.querySelector('planer-rute')"
  const ruta = "import('./src/utils/ruta.js')"
  const najblizi = "document.querySelector('lista-najblizih')"
  const ids = stavke => izvrsi(`${stavke}.map(({spomenik}) => spomenik.id).sort()`)
  const upit = tekst => izvrsi(`${pretraga}.polje.value = ${JSON.stringify(tekst)}; ${pretraga}.pretrazi()`)
  try {
    await sacekaj(`${planer}.definicije.length`, 'definicije tura')
    await izvrsi(`${pretraga}.filteri.izaberi('drzava', 'Bosnia and Herzegovina')`)
    await upit('mostar')
    const naCelojMapi = await ids(`${pretraga}.filtrirano`)
    assert.ok(naCelojMapi.includes('mostar-partizansko-groblje'))
    await izvrsi(`(() => {
      const r = ${planer}
      r.dugme.click()
      const red = [...r.shadowRoot.querySelectorAll('#spisak-tura li')]
        .find(li => li.querySelector('.ime').textContent === 'Beograd u NOB')
      red.querySelector('button').click()
    })()`)
    const stanice = await ids(`${planer}.stanice()`)
    assert.ok(stanice.length > 1)
    assert.equal(await izvrsi(`${pretraga}.dugme.disabled`), true)
    assert.equal(await izvrsi(`${pretraga}.dugme.title`), 'Opšti filteri su dostupni na celoj mapi')
    assert.equal(await izvrsi(`${pretraga}.polje.getAttribute('aria-label')`), 'Pretraži stanice ture')
    assert.equal(await izvrsi(`${pretraga}.polje.value`), '')
    assert.deepEqual(await ids(`${pretraga}.filtrirano`), stanice)
    assert.deepEqual(await ids(`${najblizi}.stavke`), await ids(`${planer}.stanice().filter(({spomenik}) => !spomenik.priblizno && !spomenik.bezLokacije)`))

    await upit('mostar')
    assert.equal(await izvrsi(`${pretraga}.rezultat.querySelector('.broj').textContent`), `0 od ${stanice.length} spomenika`)
    assert.deepEqual(await ids(`${najblizi}.stavke`), [])
    assert.deepEqual(await ids(`${planer}.stanice()`), stanice)

    const stanica = await izvrsi(`${planer}.stanice().find(({spomenik}) => !spomenik.priblizno && !spomenik.bezLokacije).spomenik.id`)
    await upit(await izvrsi(`(({naziv, mesto}) => naziv + ' ' + mesto)(${planer}.stavke.get('${stanica}').spomenik)`))
    const podudaranja = await ids(`${pretraga}.filtrirano`)
    assert.ok(podudaranja.includes(stanica))
    assert.ok(podudaranja.every(id => stanice.includes(id)))
    await izvrsi(`${pretraga}.ponisti()`)
    assert.deepEqual(await ids(`${pretraga}.filtrirano`), stanice)

    await upit('mostar')
    await izvrsi(`${planer}.otvoriTuru('primorska')`)
    assert.equal(await izvrsi(`${pretraga}.polje.value`), '')
    assert.deepEqual(await ids(`${pretraga}.filtrirano`), await ids(`${planer}.stanice()`))
    await izvrsi(`${ruta}.then(m => m.postaviRutu([]))`)
    assert.equal(await izvrsi(`${pretraga}.dugme.disabled`), false)
    assert.equal(await izvrsi(`${pretraga}.polje.value`), 'mostar')
    assert.deepEqual(await ids(`${pretraga}.filtrirano`), naCelojMapi)
  } finally {
    await izvrsi(`${ruta}.then(m => m.postaviRutu([]))`)
  }
})

test('aplikacija se otvara na sačuvanoj turi, a link na spomenik ima prednost', async () => {
  await otvori()
  const planer = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi(`${planer}.querySelector('#dugme').click()`)
  const tura = `[...${planer}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime')?.textContent === 'Primorska u NOB')`
  await sacekaj(`Boolean(${tura})`, 'tura u spisku')
  await izvrsi(`${tura}.querySelector('button').click()`)
  await otvori()
  const stanje = () => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const stanice = document.querySelector('planer-rute').stanice()
    return {stanica: stanice.length, naEkranu: stanice.filter(({marker}) => mapa.getBounds().contains(marker.dajPoziciju())).length}
  })`)
  const sacuvana = await stanje()
  assert.ok(sacuvana.stanica > 0)
  assert.equal(sacuvana.naEkranu, sacuvana.stanica)
  await otvori('#mostar-partizansko-groblje')
  assert.equal((await stanje()).naEkranu, 0)
  assert.equal(await izvrsi("document.querySelector('detalji-spomenika').marker.spomen.id"), 'mostar-partizansko-groblje')
  assert.equal(await izvrsi("document.querySelector('polje-pretraga').filtrirano.some(({spomenik}) => spomenik.id === 'mostar-partizansko-groblje')"), false)
  await izvrsi("import('./src/utils/ruta.js').then(m => m.postaviRutu([]))")
})

test('istorija vraća zatvoreni prozor spomenika', async () => {
  await otvori('#mostar-partizansko-groblje')
  const detalji = "document.querySelector('detalji-spomenika')"
  const otvoren = `${detalji}.marker?.spomen.id === 'mostar-partizansko-groblje' && location.hash === '#mostar-partizansko-groblje'`
  const zatvoren = `${detalji}.panel.hidden && location.hash === ''`
  await sacekaj(otvoren, 'otvoren prozor spomenika')
  const duzina = await izvrsi('history.length')
  await klikni(`${detalji}.shadowRoot.querySelector('#zatvori')`)
  await sacekaj(zatvoren, 'zatvoren prozor spomenika')
  await izvrsi('history.back()')
  await sacekaj(otvoren, 'Nazad vraća prozor istog spomenika')
  await izvrsi('history.forward()')
  await sacekaj(zatvoren, 'Napred ponovo zatvara prozor')
  assert.equal(await izvrsi('history.length'), Math.min(duzina + 1, 50))
})

test('svaka gotova tura ima svoj link', async () => {
  const drina = 'serbia-and-bosnia-along-the-drina'
  const stanje = () => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const planer = document.querySelector('planer-rute')
    const stanice = planer.stanice()
    return {hash: location.hash, tura: JSON.parse(localStorage.getItem('spomenici-ruta'))?.turaId, stanica: stanice.length,
      sveNaEkranu: stanice.every(({marker}) => mapa.getBounds().contains(marker.dajPoziciju()))}
  })`)
  const proveri = async (id, opis) => {
    await sacekaj(`JSON.parse(localStorage.getItem('spomenici-ruta'))?.turaId === '${id}'`, opis)
    const {stanica, ...ostalo} = await stanje()
    assert.deepEqual(ostalo, {hash: `#tura=${id}`, tura: id, sveNaEkranu: true}, opis)
    assert.ok(stanica > 0)
  }
  await otvori(`#tura=${drina}`)
  await proveri(drina, 'link otvara turu')

  await otvori('#tura=primorska')
  await proveri('primorska', 'link ima prednost nad sačuvanom turom')
  await izvrsi(`location.hash = '#tura=${drina}'`)
  await proveri(drina, 'link promenjen u otvorenoj aplikaciji')

  const detalji = "document.querySelector('detalji-spomenika')"
  await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const marker = document.querySelector('planer-rute').stanice()[0].marker
    mapa.fire('izbor', {marker, izRute: true})
  })`)
  const hashSpomenika = (await stanje()).hash
  assert.ok(hashSpomenika && !hashSpomenika.startsWith('#tura='), 'otvoren spomenik ima svoj link')
  await klikni(`${detalji}.shadowRoot.querySelector('#zatvori')`)
  const zatvoren = `${detalji}.panel.hidden && location.hash === '#tura=${drina}'`
  await sacekaj(zatvoren, 'zatvaranje spomenika vraća adresu ture')
  await izvrsi('history.back()')
  await sacekaj(`location.hash === ${JSON.stringify(hashSpomenika)} && !!${detalji}.shadowRoot.querySelector('#nazad')`,
    'Nazad vraća detalje stanice i dugme za povratak na turu')
  await izvrsi('history.forward()')
  await sacekaj(zatvoren, 'Napred vraća turu bez otvorenog spomenika')

  await izvrsi("import('./src/utils/ruta.js').then(m => m.postaviRutu([]))")
  assert.equal((await stanje()).hash, '')
  await otvori('#tura=nepostojeca')
  await sacekaj("location.hash === ''", 'nepoznata tura se ne zadržava u adresi')
  assert.equal((await stanje()).stanica, 0)

  await otvori()
  const planer = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi(`${planer}.querySelector('#dugme').click()`)
  await izvrsi(`[...${planer}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime').textContent === 'Primorska u NOB').querySelector('button').click()`)
  assert.equal((await stanje()).hash, '#tura=primorska', 'izbor sa spiska upisuje link u adresu')
  await izvrsi("import('./src/utils/ruta.js').then(m => m.postaviRutu([]))")
})

test('uklanjanje rute otvara predložene rute', async () => {
  await otvori()
  const ruta = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi("import('./src/utils/ruta.js').then(m=>m.postaviRutu([...document.querySelector('planer-rute').stavke.keys()].slice(0, 2)))")
  await izvrsi(`${ruta}.querySelector('#dugme').click()`)
  await izvrsi(`${ruta}.querySelector('[data-kartica="planer"]').click()`)
  await izvrsi(`${ruta}.querySelector('#isprazni').click()`)
  assert.equal(await izvrsi(`${ruta}.querySelector('[data-kartica="ture"]').getAttribute('aria-selected')`), 'true')
  assert.equal(await izvrsi(`${ruta}.querySelector('#ture').hidden`), false)
})

test('engleski nazivi se preuzimaju tek kad se izabere engleski, uz indikator na dugmetu za jezik', async () => {
  const {result: {identifier}} = await pregledac.send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const ucitaj = window.fetch.bind(window)
    window.zahteviPrevoda = []
    window.fetch = (putanja, ...opcije) => putanja === 'data/prevodi-en.json'
      ? new Promise(uspeh => window.zahteviPrevoda.push(() => ucitaj(putanja, ...opcije).then(uspeh)))
      : ucitaj(putanja, ...opcije)
  `})
  const imaPolje = polje => `document.querySelector('polje-pretraga')?.stavke?.some(({spomenik}) => spomenik.${polje})`
  try {
    await otvori()
    await sacekaj(imaPolje('godina'), 'detalji')
    assert.equal(await izvrsi('zahteviPrevoda.length'), 0)
    await izaberiJezik('en')
    await sacekaj("document.documentElement.lang === 'en' && zahteviPrevoda.length === 1", 'zahtev za engleske nazive')
    assert.equal(await izvrsi("document.querySelector('#jezik').getAttribute('aria-busy')"), 'true')
    await izvrsi('zahteviPrevoda[0]()')
    await sacekaj(imaPolje('nazivEn'), 'engleski nazivi')
    assert.equal(await izvrsi("document.querySelector('#jezik').hasAttribute('aria-busy')"), false)
    await sacekaj(imaPolje('godina'), 'detalji posle naziva')
  } finally {
    await pregledac.send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
    await izvrsi("localStorage.removeItem('spomenici-jezik')")
  }
})

test('stranac dobija engleski, a izabran jezik ostaje', async () => {
  const userAgent = await izvrsi('navigator.userAgent')
  const jezikPregledaca = acceptLanguage => pregledac.send('Emulation.setUserAgentOverride', {userAgent, acceptLanguage})
  try {
    await jezikPregledaca('de-DE,de')
    await otvori()
    assert.equal(await izvrsi('document.documentElement.lang'), 'en')
    await izvrsi("localStorage.setItem('spomenici-jezik', 'sh')")
    await otvori()
    assert.equal(await izvrsi('document.documentElement.lang'), 'sh')
    await izvrsi("localStorage.removeItem('spomenici-jezik')")
    await jezikPregledaca('de-DE,hr,en')
    await otvori()
    assert.equal(await izvrsi('document.documentElement.lang'), 'sh')
  } finally {
    await jezikPregledaca('sr')
    await izvrsi("localStorage.removeItem('spomenici-jezik')")
  }
})

test('meni jezika radi dodirom i tastaturom, a prelaz čuva pogled mape i otvoren spomenik', async () => {
  const {send} = pregledac
  const pritisni = async (key, text) => {
    for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', {type, key, code: key, windowsVirtualKeyCode: {Escape: 27, Tab: 9, Enter: 13}[key], ...(text && type === 'keyDown' ? {text} : {})})
  }
  const zatvoren = "document.querySelector('#jezici').hidden"
  await otvori('#kosmaj')
  await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === 'kosmaj'", 'otvoren spomenik')
  await klikni("document.querySelector('#jezik')")
  const meni = await izvrsi(`(() => {
    const dugmad = [...document.querySelectorAll('#jezici button')]
    const {left, right, bottom} = document.querySelector('#jezici').getBoundingClientRect()
    return {
      dugme: document.querySelector('#jezik').textContent,
      jezici: dugmad.map(d => d.textContent.trim()),
      aktivni: dugmad.filter(d => d.getAttribute('aria-current')).map(d => d.dataset.jezik),
      dodirni: dugmad.every(d => d.getBoundingClientRect().height >= 44 && d.contains(document.elementFromPoint(d.getBoundingClientRect().x + 40, d.getBoundingClientRect().y + 20))),
      staje: left >= 0 && right <= innerWidth && bottom <= innerHeight,
    }
  })()`)
  assert.deepEqual(meni, {dugme: 'SH', jezici: ['Srpskohrvatski', 'English', 'Русский'], aktivni: ['sh'], dodirni: true, staje: true})
  await pritisni('Escape')
  await sacekaj(`${zatvoren} && document.activeElement.id === 'jezik'`, 'Escape zatvara i vraća fokus')
  await klikni("document.querySelector('#jezik')")
  await izvrsi("document.querySelector('#mapa').dispatchEvent(new PointerEvent('pointerdown', {bubbles: true}))")
  assert.equal(await izvrsi(zatvoren), true)

  const pogled = "import('./src/klase/mapa.js').then(({mapa}) => [mapa.getCenter().lat.toFixed(3), mapa.getCenter().lng.toFixed(3), mapa.getZoom()])"
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([44.4, 20.7], 11, {animate: false}))")
  const pre = await izvrsi(pogled)
  await izvrsi("document.querySelector('#jezik').focus()")
  await pritisni('Enter', '\r')
  await sacekaj(`!${zatvoren}`, 'meni otvoren tastaturom')
  for (let i = 0; i < 3; i++) await pritisni('Tab')
  assert.equal(await izvrsi('document.activeElement.dataset.jezik'), 'ru')
  await pritisni('Enter', '\r')
  try {
    await sacekaj("document.documentElement.lang === 'ru' && document.documentElement.dataset.podaci === 'svi'", 'ruski prikaz')
    await sacekaj("document.querySelector('detalji-spomenika')?.shadowRoot.textContent.includes('Памятник Космайскому партизанскому отряду')", 'otvoren spomenik na ruskom')
    assert.deepEqual(await izvrsi(pogled), pre)
    assert.deepEqual(await izvrsi("[document.querySelector('#jezik').textContent, localStorage.getItem('spomenici-jezik'), location.hash, history.state?.promenaJezika ?? null]"), ['RU', 'ru', '#kosmaj', null])
    // obično osvežavanje opet vodi na spomenik iz linka, na zapamćenom jeziku
    await otvori('#kosmaj')
    assert.equal(await izvrsi('document.documentElement.lang'), 'ru')
    assert.notDeepEqual(await izvrsi(pogled), pre)
  } finally {
    await izvrsi("localStorage.removeItem('spomenici-jezik')")
  }
})

test('promena jezika zadržava aktivnu turu i stranicu autora', async () => {
  const pogled = "import('./src/klase/mapa.js').then(({mapa}) => [mapa.getCenter().lat.toFixed(3), mapa.getZoom()])"
  const stanice = "JSON.stringify([...document.querySelector('planer-rute').stanice()].map(({spomenik}) => spomenik.id))"
  try {
    await otvori('#tura=primorska')
    await sacekaj("import('./src/utils/ruta.js').then(m => m.dajTuruId() === 'primorska')", 'tura iz linka')
    const spisak = await izvrsi(stanice)
    await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([45.9, 14.2], 10, {animate: false}))")
    const pre = await izvrsi(pogled)
    await izaberiJezik('ru')
    await sacekaj("document.documentElement.lang === 'ru' && document.documentElement.dataset.podaci === 'svi'", 'ruski prikaz')
    await sacekaj("document.querySelector('polje-pretraga input').placeholder.match(/[а-я]/) && document.querySelector('planer-rute')?.stanice().length", 'tura na ruskom')
    assert.equal(await izvrsi(stanice), spisak)
    assert.equal(await izvrsi('location.hash'), '#tura=primorska')
    assert.deepEqual(await izvrsi(pogled), pre)
    await sacekaj("/[а-я]/.test(document.querySelector('planer-rute').shadowRoot.querySelector('#ime-rute').textContent)", 'ruski naziv aktivne ture')
    await sacekaj("[...document.querySelector('planer-rute').shadowRoot.querySelectorAll('#planer li')].every(li => /[а-я]/i.test(li.textContent))", 'ruski nazivi stanica')

    await izvrsi("localStorage.removeItem('spomenici-ruta')")
    await pregledac.send('Page.navigate', {url: 'about:blank'})
    await pregledac.send('Page.navigate', {url: server.adresa + '?autor=Bogdan+Bogdanovi%C4%87'})
    const autor = "document.querySelector('stranica-entiteta')"
    await sacekaj(`${autor}?.shadowRoot.querySelectorAll('#spomenici li').length > 5 && ${autor}.shadowRoot.querySelector('h1').textContent === 'Богдан Богданович'`, 'stranica autora na ruskom')
    await izvrsi(`${autor}.skrol = 300`)
    const skrol = await izvrsi(`${autor}.skrol`)
    await izaberiJezik('sh')
    await sacekaj(`document.documentElement.lang === 'sh' && ${autor}?.shadowRoot.querySelector('h1').textContent === 'Bogdan Bogdanović' && ${autor}.shadowRoot.querySelectorAll('#spomenici li').length > 5`, 'stranica autora na domaćem')
    assert.ok(skrol > 0 && Math.abs(await izvrsi(`${autor}.skrol`) - skrol) < 60)
  } finally {
    await izvrsi("localStorage.removeItem('spomenici-jezik'); localStorage.removeItem('spomenici-ruta')")
  }
})

test('ruski fajlovi stižu samo uz ruski, a nazivi bez lokacije i natpisi tek kad zatrebaju', async () => {
  for (const jezik of ['sh', 'en']) await naJeziku(jezik, async () => {
    await otvori('#kosmaj')
    await sacekaj("document.querySelector('polje-pretraga').stavke.some(({spomenik}) => spomenik.godina)", 'detalji')
    assert.deepEqual(await izvrsi(RUSKI_FAJLOVI), [], jezik)
  })
  await naJeziku('ru', async () => {
    const pretraga = "document.querySelector('polje-pretraga')"
    const cip = `${pretraga}.filteri.shadowRoot.querySelector('[data-filter="lokacija"][data-opcija="bez"], [data-lokacija="bez"]')`
    await otvori()
    await sacekaj(`${RUSKI_FAJLOVI}.length === 3`, 'rečnik, nazivi i detalji')
    await klikni(`${pretraga}.dugme`)
    await izvrsi(`(() => { const p = ${pretraga}.polje; p.value = 'памятник'; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
    await sacekaj(`${pretraga}.preuzimanje?.then(() => true)`, 'spisak bez lokacije')
    await sleep(500)
    assert.deepEqual(await izvrsi(RUSKI_FAJLOVI), ['detalji', 'nazivi', 'ui'])
    await izvrsi(`${pretraga}.ukljuciBezLokacije()`)
    await sacekaj(`${RUSKI_FAJLOVI}.includes('nazivi-bez-lokacije')`, 'nazivi bez lokacije uz filter')

    await otvori('#rakovacke-bare-spomenik-zrtvama-fasizma')
    await sacekaj("document.querySelector('detalji-spomenika').shadowRoot.textContent.includes('Памятник жертвам фашизма')", 'direktan link na spomenik bez lokacije')

    const kartica = "document.querySelector('detalji-spomenika').shadowRoot"
    await otvori('#kosmaj')
    await sacekaj(`${kartica}.querySelector('.natpis')`, 'natpis')
    assert.equal(await izvrsi(`${RUSKI_FAJLOVI}.includes('natpisi')`), false)
    await klikni(`${kartica}.querySelector('.natpis summary')`)
    await sacekaj(`/[а-я]/.test(${kartica}.querySelector('.natpis > p').textContent)`, 'ruski natpis')
    await klikni(`${kartica}.querySelector('.izvorni summary')`)
    const {natpis} = ucitajBazu().find(s => s.id === 'kosmaj')
    await sacekaj(`${kartica}.querySelector('.izvorni p').textContent === ${JSON.stringify(natpis)}`, 'izvorni natpis')
  })
})

test('ruska kartica ima opis samo kad je preveden, a posvetu uvek', async () => {
  const baza = ucitajBazu()
  const {opisi} = JSON.parse(readFileSync(new URL('../../data/prevodi-ru-detalji.json', import.meta.url), 'utf8'))
  const nadji = uslov => baza.find(s => !s.priblizno && uslov(s)).id
  const kartica = "document.querySelector('detalji-spomenika').shadowRoot"
  await naJeziku('ru', async () => {
    for (const [id, ocekivano] of [
      ['kosmaj', {opis: true, posveta: true}],
      [nadji(s => Array.isArray(s.posveta) && s.posveta.length === 1 && s.opis?.sh.includes(`](${s.posveta[0]})`) && !opisi[s.id]), {opis: false, posveta: true}],
    ]) {
      await otvori('#' + id)
      await sacekaj(`document.querySelector('detalji-spomenika').marker?.spomen.id === '${id}' && ${RUSKI_FAJLOVI}.includes('detalji') && document.querySelector('polje-pretraga').stavke.some(({spomenik}) => spomenik.godina)`, id)
      assert.deepEqual(await izvrsi(`(() => {
        const {textContent} = ${kartica}
        return {opis: /[а-я]{3}/.test(${kartica}.querySelector('.opis .tekst')?.textContent), posveta: /Посвящ[её]\\S*: /.test(textContent)}
      })()`), ocekivano, id)
    }
  })
})

test('ruska pretraga nalazi ruski i lokalni naziv, a dolazak prevoda osvežava već otvorenu', async () => {
  const {send, slusaj} = pregledac
  const nazivi = JSON.parse(readFileSync(new URL('../../data/prevodi-ru-nazivi.json', import.meta.url), 'utf8'))
  delete nazivi['kosmaj']
  let zadrzan, aktivno = true
  slusaj(m => { if (aktivno && m.method === 'Fetch.requestPaused') zadrzan = m.params.requestId })
  const trazi = fraza => izvrsi(`(() => { const p = document.querySelector('polje-pretraga').polje; p.value = ${JSON.stringify(fraza)}; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
  const nadjeni = "document.querySelector('polje-pretraga').filtrirano.map(({spomenik}) => spomenik.id)"
  await naJeziku('ru', async () => {
    await send('Fetch.enable', {patterns: [{urlPattern: '*prevodi-ru-nazivi.json'}]})
    try {
      await otvori()
      await sacekaj("document.querySelector('#jezik').getAttribute('aria-busy') === 'true'", 'nazivi u putu')
      await trazi('цветок')
      await sleep(600)
      assert.ok(!(await izvrsi(nadjeni)).includes('jasenovac'))
      await send('Fetch.fulfillRequest', {requestId: zadrzan, responseCode: 200, body: Buffer.from(JSON.stringify(nazivi)).toString('base64')})
      await sacekaj(`${nadjeni}.includes('jasenovac')`, 'ruski naziv u otvorenoj pretrazi')
      for (const fraza of ['Kameni cvijet', 'каменный цветок']) {
        await trazi(fraza)
        await sacekaj(`document.querySelector('polje-pretraga').filtrirano.length < 50 && ${nadjeni}.includes('jasenovac')`, fraza)
      }
      // zapis bez ruskog naziva ostaje dostupan po domaćem
      await trazi('kosmaj')
      await sacekaj(`${nadjeni}.includes('kosmaj')`, 'zapis bez prevoda')
      await trazi('памятник павшим бойцам')
      await sacekaj("document.querySelector('polje-pretraga').filtrirano.length > 100", 'isti ruski naziv')
      const ocene = await izvrsi(`(() => {
        const pretraga = document.querySelector('polje-pretraga')
        pretraga.prikaziSpisak()
        return pretraga.poredjaniRezultati.filter(({spomenik}) => spomenik.naziv === 'Spomenik palim borcima').map(({spomenik}) => spomenik.ocena)
      })()`)
      assert.ok(ocene.length > 10)
      assert.deepEqual(ocene, ocene.toSorted((a, b) => b - a))
    } finally {
      aktivno = false
      await send('Fetch.disable')
    }
  })
})

test('ruski bez rečnika prikazuje mapu na engleskom i ostavlja izbor jezika', async () => {
  const {send} = pregledac
  await otvori()
  await send('Network.enable')
  await send('Network.setBlockedURLs', {urls: ['*prevodi-ru-ui.json']})
  try {
    await izaberiJezik('ru')
    await sacekaj("document.documentElement.lang === 'en' && document.documentElement.dataset.podaci === 'svi' && document.querySelectorAll('.leaflet-marker-pane img').length", 'mapa bez rečnika')
    await izaberiJezik('sh')
    await sacekaj("document.documentElement.lang === 'sh' && document.documentElement.dataset.podaci === 'svi'", 'povratak na domaći')
  } finally {
    await send('Network.setBlockedURLs', {urls: []})
    await izvrsi("localStorage.removeItem('spomenici-jezik')")
  }
})

test('ruski posle prve posete radi i kad server više nije dostupan', async () => {
  const glavni = server
  server = await pokreniServer()
  const kartica = "document.querySelector('detalji-spomenika').shadowRoot"
  const proveriNatpis = async () => {
    await izvrsi("location.hash = '#kosmaj'")
    await sacekaj(`${kartica}.textContent.includes('Памятник Космайскому партизанскому отряду') && ${kartica}.querySelector('.natpis')`, 'ruska kartica')
    await klikni(`${kartica}.querySelector('.natpis summary')`)
    await sacekaj(`/[а-я]/.test(${kartica}.querySelector('.natpis > p').textContent)`, 'ruski natpis')
  }
  try {
    await otvori('?jezik=ru')
    await izvrsi("localStorage.setItem('spomenici-jezik', 'ru')")
    await uObjavljenoj(async () => {
      await proveriNatpis()
      await sacekaj(`(async () => {
        const [ime] = (await caches.keys()).filter(ime => ime.startsWith('spomenici-aplikacija-'))
        const putanje = (await (await caches.open(ime)).keys()).map(({url}) => url)
        return ['ui', 'nazivi', 'detalji', 'natpisi'].every(paket => putanje.some(url => url.endsWith('prevodi-ru-' + paket + '.json')))
      })()`, 'ruski paketi u kešu posle prve posete')
      server.zatvori()
    })
    assert.equal(await izvrsi('document.documentElement.lang'), 'ru')
    await proveriNatpis()
  } finally {
    server.zatvori()
    server = glavni
  }
})

test('izbor autora pretragom i tastaturom sužava rezultate, a poništavanje autora zadržava period', async () => {
  await otvori()
  await sacekaj(`document.querySelector('polje-pretraga').stavke.some(({spomenik}) => spomenik.autor?.includes('Vojin Bakić'))`, 'učitani autori')
  const filteri = "document.querySelector('panel-filteri')"
  const root = `${filteri}.shadowRoot`
  const polje = `${root}.querySelector('button.polje[data-grupa="autor"]')`
  const ponistiAutora = `${root}.querySelector('.ponisti-autora')`
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const broj = () => izvrsi(`Number(${root}.querySelector('output#broj-rezultata').textContent.split(' ')[0])`)
  const pocetniBroj = await broj()
  assert.equal(await izvrsi(`${ponistiAutora}.hidden`), true)
  await izvrsi(`${root}.querySelector('label[for="period-yu"]').click()`)
  const brojZaPeriod = await broj()
  await izvrsi(`${polje}.focus(); ${polje}.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true}))`)
  const input = `${root}.querySelector('.spisak input')`
  assert.equal(await izvrsi(`${root}.activeElement === ${input}`), true)
  const vidljiviAutori = () => izvrsi(`[...${root}.querySelectorAll('[role="option"]:not([hidden])')].map(o => o.dataset.opcija)`)
  const autori = await vidljiviAutori()
  assert.ok(autori.length > 0 && autori.every(Boolean))
  for (const upit of ['ВОЈИН БАКИЋ', 'Bakić  Vojin']) {
    await izvrsi(`(() => {
      const p = ${input}
      p.value = ${JSON.stringify(upit)}
      p.dispatchEvent(new Event('input', {bubbles: true}))
    })()`)
    assert.deepEqual(await vidljiviAutori(), ['Vojin Bakić'], upit)
  }
  await izvrsi(`${input}.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`)
  assert.match(await izvrsi(`${polje}.textContent`), /Vojin Bakić/)
  assert.equal(await izvrsi(`${polje}.getAttribute('aria-expanded')`), 'false')
  assert.equal(await izvrsi(`${root}.activeElement === ${polje}`), true)
  const suzen = await broj()
  assert.ok(suzen > 0 && suzen < brojZaPeriod)
  await izvrsi(`${root}.querySelector('#zatvori').click()`)
  assert.equal(Number(await sacekaj(BROJ, 'broj posle izbora autora')), suzen)
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  await izvrsi(`${polje}.click()`)
  await izvrsi(`${input}.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`)
  assert.equal(await izvrsi(`${polje}.getAttribute('aria-expanded')`), 'false')
  assert.equal(await izvrsi(`${root}.activeElement === ${polje}`), true)
  assert.equal(await izvrsi(`${ponistiAutora}.hidden`), false)
  assert.equal(await izvrsi(`(() => {
    const dugme = ${ponistiAutora}.getBoundingClientRect()
    const okvir = ${polje}.getBoundingClientRect()
    const strelica = ${polje}.querySelector('.strelica').getBoundingClientRect()
    return dugme.left >= okvir.left && dugme.right <= strelica.left && dugme.top >= okvir.top && dugme.bottom <= okvir.bottom
  })()`), true)
  await izvrsi(`${ponistiAutora}.focus()`)
  assert.equal(await izvrsi(`${root}.activeElement === ${ponistiAutora}`), true)
  await pregledac.send('Input.dispatchKeyEvent', {type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32})
  await pregledac.send('Input.dispatchKeyEvent', {type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32})
  assert.equal(await izvrsi(`${polje}.querySelector('.izabrani-autor').textContent`), 'Svi autori')
  assert.equal(await izvrsi(`${ponistiAutora}.hidden`), true)
  assert.equal(await izvrsi(`${root}.activeElement === ${polje}`), true)
  assert.equal(await izvrsi(`${filteri}.izbor.period.has('yu')`), true)
  assert.equal(await broj(), brojZaPeriod)
  await izvrsi(`${root}.querySelector('#ponisti').click()`)
  assert.equal(await broj(), pocetniBroj)
  assert.equal(await izvrsi(`${filteri}.brojAktivnih()`), 0)
})

test('kod prozora stiže pre ikonica, pa dodir otvara spomenik i dok se spisak učitava', async () => {
  const {result: {identifier}} = await pregledac.send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const ucitaj = window.fetch.bind(window)
    const prvi = new Promise(resi => { window.pustiPrve = resi })
    const ostali = new Promise(resi => { window.pustiOstale = resi })
    window.fetch = async (putanja, ...opcije) => {
      if (putanja === 'data/spomenici-istaknuti.json') await prvi
      if (putanja === 'data/spomenici-ostali.json') await ostali
      return ucitaj(putanja, ...opcije)
    }
  `})
  try {
    await pregledac.send('Page.navigate', {url: 'about:blank'})
    await pregledac.send('Page.navigate', {url: server.adresa})
    await sacekaj(`['komponente/Detalji', 'komponente/UvecanaSlika', 'utils/clanci'].every(modul =>
      performance.getEntriesByType('resource').some(({name, responseEnd}) => responseEnd && name.endsWith('/src/' + modul + '.js')))`, 'kod prozora pre ikonica')
    assert.equal(await izvrsi("document.querySelectorAll('.leaflet-marker-pane img').length"), 0)
    assert.ok(await izvrsi("document.querySelector('#ucitavanje').checkVisibility()"), 'kružić dok nema ikonica')
    await izvrsi('window.pustiPrve()')
    await sacekaj("document.querySelector('.leaflet-marker-pane img')", 'ikonice')
    await sacekaj("!document.querySelector('#ucitavanje')", 'kružić nestaje sa prvom ikonicom')
    await klikni("document.querySelector('.leaflet-marker-pane img')")
    await sacekaj("document.querySelector('detalji-spomenika')?.panel.hidden === false", 'otvoren prozor')
    assert.equal(await izvrsi("document.querySelector('polje-pretraga input').disabled"), true, 'spisak se još učitava')
  } finally {
    await izvrsi('window.pustiOstale?.()')
    await pregledac.send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
  }
})

test('izbor autora dodirom čuva upit i fokus dok se učitavaju detalji', async () => {
  const {result: {identifier}} = await pregledac.send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const ucitaj = window.fetch.bind(window)
    const detalji = new Promise(resi => { window.pustiDetalje = resi })
    const lokacije = new Promise(resi => { window.pustiLokacije = resi })
    window.fetch = async (putanja, ...opcije) => {
      if (putanja === 'data/detalji.json') await detalji
      if (putanja === 'data/van-mape/bez_lokacije.json') await lokacije
      return ucitaj(putanja, ...opcije)
    }
  `})
  try {
    await otvori()
    const pretraga = "document.querySelector('polje-pretraga')"
    await izvrsi(`${pretraga}.dugme.click()`)
    const root = `${pretraga}.filteri.shadowRoot`
    const polje = `${root}.querySelector('button.polje[data-grupa="autor"]')`
    const unos = `${root}.querySelector('.spisak input')`
    const red = `${root}.querySelector('[data-opcija="Vojin Bakić"]')`
    await izvrsi(`${polje}.click()
      { const i = ${unos}; i.focus(); i.value = 'vojin bakic'; i.dispatchEvent(new Event('input', {bubbles: true})) }`)
    await izvrsi('window.pustiDetalje()')
    await sacekaj(`!!${red}`, 'učitan autor')
    assert.deepEqual(await izvrsi(`[${unos}.value, ${root}.activeElement === ${unos}]`), ['vojin bakic', true])
    await izvrsi(`window.pustiLokacije(); ${pretraga}.preuzimanje`)
    assert.deepEqual(await izvrsi(`[${unos}.value, ${root}.activeElement === ${unos}]`), ['vojin bakic', true])
    assert.deepEqual(await izvrsi(`[...${root}.querySelectorAll('[role="option"]')]
      .filter(o => o.getClientRects().length).map(o => o.dataset.opcija)`), ['Vojin Bakić'])
    const tacka = await izvrsi(`(() => {
      const red = ${red}
      red.scrollIntoView({block: 'nearest'})
      const {x, y, width, height} = red.getBoundingClientRect()
      return {x: x + width / 2, y: y + height / 2}
    })()`)
    await dodirni([tacka])
    await sacekaj(`${pretraga}.filteri.izbor.autor.has('Vojin Bakić')`, 'autor izabran dodirom')
    assert.equal(await izvrsi(`${pretraga}.filtrirano.length > 0 &&
      ${pretraga}.filtrirano.every(({spomenik}) => spomenik.autor?.split(' & ').includes('Vojin Bakić'))`), true)
  } finally {
    await pregledac.send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
  }
})

test('izbor autora direktnim klikom radi i ako se spisak osveži tokom klika', async () => {
  const {send} = pregledac
  const {result: {identifier}} = await send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const ucitaj = window.fetch.bind(window)
    const cekanje = new Promise(resi => { window.pustiLokacije = resi })
    window.fetch = (putanja, ...opcije) => putanja === 'data/van-mape/bez_lokacije.json'
      ? cekanje.then(() => ucitaj(putanja, ...opcije)) : ucitaj(putanja, ...opcije)
  `})
  try {
    await send('Emulation.setDeviceMetricsOverride', {width: 1100, height: 850, deviceScaleFactor: 1, mobile: false})
    await send('Emulation.setTouchEmulationEnabled', {enabled: false})
    await otvori()
    const pretraga = "document.querySelector('polje-pretraga')"
    const root = `${pretraga}.filteri.shadowRoot`
    await sacekaj(`${pretraga}.stavke.some(({spomenik}) => spomenik.autor?.includes('Vojin Bakić'))`, 'učitani autori')
    const tacka = izraz => izvrsi(`(() => {
      const element = ${izraz}
      element.scrollIntoView({block: 'nearest'})
      const {x, y, width, height} = element.getBoundingClientRect()
      return {x: x + width / 2, y: y + height / 2}
    })()`)
    const mis = (type, pozicija) => send('Input.dispatchMouseEvent', {type, button: 'left', clickCount: 1, ...pozicija})
    const klikni = async izraz => {
      const pozicija = await tacka(izraz)
      await mis('mousePressed', pozicija)
      await mis('mouseReleased', pozicija)
    }
    await klikni(`${pretraga}.dugme`)
    await klikni(`${root}.querySelector('button.polje[data-grupa="autor"]')`)
    assert.equal(await izvrsi(`${root}.querySelector('.spisak input').value`), '')
    const pozicija = await tacka(`${root}.querySelector('[data-opcija="Vojin Bakić"]')`)
    await mis('mousePressed', pozicija)
    await izvrsi(`window.pustiLokacije(); ${pretraga}.preuzimanje`)
    await mis('mouseReleased', pozicija)
    assert.deepEqual(await izvrsi(`[...${pretraga}.filteri.izbor.autor]`), ['Vojin Bakić'])
    assert.equal(await izvrsi(`${pretraga}.filtrirano.length > 0 &&
      ${pretraga}.filtrirano.every(({spomenik}) => spomenik.autor?.split(' & ').includes('Vojin Bakić'))`), true)
  } finally {
    await send('Page.removeScriptToEvaluateOnNewDocument', {identifier})
    await send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
    await send('Emulation.setTouchEmulationEnabled', {enabled: true})
  }
})

test('lista želja i posećeni spomenici pamte se posle ponovnog otvaranja i mogu se ukloniti', async () => {
  const id = 'mostar-partizansko-groblje'
  const detalji = "document.querySelector('detalji-spomenika').shadowRoot"
  const oznaka = vrednost => `${detalji}.querySelector('[data-oznaka="${vrednost}"]')`
  const sacuvana = `JSON.parse(localStorage.getItem('spomenici-poseta'))[${JSON.stringify(id)}]`
  await otvori('#' + id)
  try {
    await izvrsi(`import('./src/utils/oznake.js').then(m=>m.postaviOznaku(${JSON.stringify(id)},null))`)
    await izvrsi(`${oznaka('lista')}.click()`)
    assert.equal(await izvrsi(oznaka('lista') + '.getAttribute("aria-pressed")'), 'true')
    assert.equal(await izvrsi(sacuvana), 'lista')
    await otvori('#' + id)
    assert.equal(await izvrsi(oznaka('lista') + '.getAttribute("aria-pressed")'), 'true')
    await izvrsi(`${oznaka('posetio')}.click()`)
    assert.equal(await izvrsi(oznaka('lista') + '.getAttribute("aria-pressed")'), 'false')
    assert.equal(await izvrsi(sacuvana), 'posetio')
    await otvori('#' + id)
    assert.equal(await izvrsi(oznaka('posetio') + '.getAttribute("aria-pressed")'), 'true')
    await izvrsi(`${oznaka('posetio')}.click()`)
    await otvori('#' + id)
    assert.equal(await izvrsi(oznaka('posetio') + '.getAttribute("aria-pressed")'), 'false')
    assert.equal(await izvrsi(`Object.hasOwn(JSON.parse(localStorage.getItem('spomenici-poseta')),${JSON.stringify(id)})`), false)
  } finally {
    await izvrsi(`import('./src/utils/oznake.js').then(m=>m.postaviOznaku(${JSON.stringify(id)},null))`)
  }
})

test('naziv, natpis i imena autora prikazuju HTML kao tekst, a ne kao elemente', async () => {
  await otvori('#mostar-partizansko-groblje')
  const rezultat = await izvrsi(`(() => {
    const d=document.querySelector('detalji-spomenika'),marker=d.marker
    const tekst='<img src="x" onerror="window.nezeljeno=true"> & ćirilica Ђ'
    const original=marker.spomen
    try {
      marker.spomen={...original,naziv:tekst,natpis:tekst,autor:tekst}
      d.prikazi(marker)
      const naslov=d.shadowRoot.querySelector('h2')
      const natpis=d.shadowRoot.querySelector('.natpis p')
      const autor=d.shadowRoot.querySelector('.podaci')
      return {tekst,natpis:natpis.textContent,autor:autor.textContent,naslov:naslov.textContent,
        linkoviAutora:[...autor.querySelectorAll('a')].map(a => new URL(a.href).searchParams.get('autor')),
        umetnutihElemenata:naslov.querySelectorAll('img').length+natpis.children.length+autor.querySelectorAll(':not(svg, svg *, a[href^="?autor="])').length}
    } finally {marker.spomen=original;d.prikazi(marker)}
  })()`)
  assert.equal(rezultat.natpis, rezultat.tekst)
  assert.ok(rezultat.autor.endsWith(rezultat.tekst))
  assert.ok(rezultat.naslov.includes(rezultat.tekst))
  assert.deepEqual(rezultat.linkoviAutora, rezultat.tekst.split(' & '))
  assert.equal(rezultat.umetnutihElemenata, 0)
})

test('U blizini posle lociranja nudi najbliže spomenike redom i otvara izabrani', async () => {
  const {lat, lng} = {lat: 43.3412236, lng: 17.7962794}
  await pregledac.send('Browser.grantPermissions', {permissions: ['geolocation'], origin: new URL(server.adresa).origin})
  await pregledac.send('Emulation.setGeolocationOverride', {latitude: lat, longitude: lng, accuracy: 20})
  try {
    await otvori()
    const najblizi = "document.querySelector('lista-najblizih').shadowRoot"
    assert.equal(await izvrsi(`${najblizi}.querySelector('#dugme').hidden`), true)
    await izvrsi("document.querySelector('dugme-lokator').click()")
    await sacekaj(`!${najblizi}.querySelector('#dugme').hidden`, 'dugme U blizini')
    assert.ok(await sacekaj(`import('./src/klase/mapa.js').then(({mapa}) => mapa.latLngToContainerPoint([${lat}, ${lng}]).distanceTo(mapa.getSize().divideBy(2)) < 2)`, 'mapa centrirana na korisnika'))
    await izvrsi(`${najblizi}.querySelector('#dugme').click()`)
    assert.equal(await izvrsi(`${najblizi}.querySelector('#panel').hidden`), false)
    const redovi = await izvrsi(`[...${najblizi}.querySelectorAll('li')].map(li => ({km: li.querySelector('.km').textContent, naziv: li.querySelector('.naziv').textContent}))`)
    assert.equal(redovi.length, 10)
    assert.deepEqual(redovi[0], {km: '~0 m', naziv: 'Partizansko groblje u Mostaru'})
    const metara = redovi.map(({km}) => {
      const [, broj, jedinica] = km.match(/^~(\d+) (m|km)$/)
      return Number(broj) * (jedinica === 'km' ? 1000 : 1)
    })
    assert.ok(metara.every((m, i) => !i || metara[i - 1] <= m), `redosled: ${metara}`)
    await izvrsi(`${najblizi}.querySelector('li button').click()`)
    assert.equal(await izvrsi(`${najblizi}.querySelector('#panel').hidden`), true)
    await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === 'mostar-partizansko-groblje'", 'otvoren najbliži spomenik')
    // otvoren panel U blizini se zatvara kad se otvori drugi panel ili spomenik, i obrnuto
    const planer = "document.querySelector('planer-rute')"
    await izvrsi(`${najblizi}.querySelector('#dugme').click()`)
    assert.equal(await izvrsi("document.querySelector('detalji-spomenika').marker"), null)
    await izvrsi(`${planer}.dugme.click()`)
    assert.equal(await izvrsi(`${najblizi}.querySelector('#panel').hidden`), true)
    await izvrsi(`${najblizi}.querySelector('#dugme').click()`)
    assert.equal(await izvrsi(`${planer}.panel.hidden`), true)
    await izvrsi(`${najblizi}.querySelector('#dugme').click()`)
    await izvrsi(`${planer}.stavke.get('mostar-partizansko-groblje').marker.otvoriProzor()`)
    assert.equal(await izvrsi(`${najblizi}.querySelector('#panel').hidden`), true)
  } finally {
    await pregledac.send('Emulation.clearGeolocationOverride')
  }
})

test('U blizini prikazuje samo potvrđene lokacije, dok mapa prikazuje i približne tačke', async () => {
  await otvori()
  const rezultati = await izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    const p = document.querySelector('polje-pretraga')
    const najblizi = document.querySelector('lista-najblizih')
    await p.preuzmiBezLokacije()
    const pregled = (lokacija, id) => {
      p.filteri.izaberi('lokacija', lokacija)
      const stavka = id ? p.filtrirano.find(s => s.spomenik.id === id) : p.filtrirano[0]
      const latlng = stavka.marker.dajPoziciju()
      mapa.setView(latlng, 15, {animate: false})
      mapa.fire('pozicija', {latlng})
      najblizi.dugme.click()
      const prazno = najblizi.panel.querySelector('.prazno')
      const rezultat = {
        naMapi: mapa.hasLayer(stavka.marker.element),
        redova: najblizi.lista.childElementCount,
        udaljenost: najblizi.lista.querySelector('.km')?.textContent,
        poruka: prazno && !prazno.hidden ? prazno.textContent : null,
      }
      najblizi.panel.querySelector('header button').click()
      return rezultat
    }
    return {
      tacna: pregled('tacna', 'mostar-partizansko-groblje'),
      priblizna: pregled('priblizna'),
      bez: pregled('bez', 'rakovacke-bare-spomenik-zrtvama-fasizma'),
    }
  })()`)
  assert.equal(rezultati.tacna.naMapi, true)
  assert.equal(rezultati.tacna.udaljenost, '~0 m')
  assert.equal(rezultati.tacna.poruka, null)
  for (const lokacija of ['priblizna', 'bez']) {
    assert.equal(rezultati[lokacija].naMapi, true)
    assert.equal(rezultati[lokacija].redova, 0)
    assert.equal(rezultati[lokacija].poruka, 'Nema spomenika sa potvrđenom lokacijom.')
  }
})

test('filteri ne pomeraju mapu, a filtrirane ikonice se ne preklapaju', async () => {
  await otvori()
  const rezultat = await izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    const p = document.querySelector('polje-pretraga')
    const polozaj = () => [mapa.getZoom(), mapa.getCenter().lat, mapa.getCenter().lng].join()
    const pregled = async (zum, vrsta) => {
      mapa.setView([44.8, 20.46], zum, {animate: false})
      const pre = polozaj()
      p.filteri.otvori()
      p.filteri.izaberi('tip', vrsta)
      p.filteri.panel.querySelector('#zatvori').click()
      await new Promise(r => setTimeout(r, 500))
      const vidljivi = p.stavke.map(s => s.marker).filter(m => m.oznakaNaMapi?.getElement())
      const okviri = vidljivi.map(m => m.okvirNaEkranu(zum))
      const ishod = {
        isto: polozaj() === pre,
        samoVrsta: vidljivi.length > 0 && vidljivi.every(m => m.spomen.vrsta === vrsta),
        preklopljenih: okviri.filter((a, i) => okviri.slice(i + 1).some(b => a.desno > b.levo && a.levo < b.desno && a.dole > b.gore && a.gore < b.dole)).length,
      }
      p.ponisti()
      return ishod
    }
    return [await pregled(12, 'statua'), await pregled(7, 'spomen-obelezje')]
  })()`)
  assert.equal(rezultat[0].isto, true, 'mapa ostaje gde je bila')
  assert.equal(rezultat[0].samoVrsta, true)
  assert.deepEqual(rezultat[1], {isto: true, samoVrsta: true, preklopljenih: 0})
})

test('široka pretraga crta ograničen broj najvažnijih obeliska, a ostale pri približavanju', async () => {
  await otvori()
  await izvrsi(`(() => { const p = document.querySelector('polje-pretraga'); p.polje.value = 'k'; p.pretrazi() })()`)
  assert.equal(await izvrsi(`document.querySelector('polje-pretraga .rezultat').hidden`), true, 'jedno slovo ne pretražuje')
  await izvrsi(`(() => { const p = document.querySelector('polje-pretraga input'); p.value = 'spomen'; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
  const pronadjeno = Number(await sacekaj(BROJ, 'broj pronađenih'))
  const nacrtani = () => izvrsi(SLIKE_MARKERA)
  const izdaleka = await nacrtani()
  assert.ok(pronadjeno > 1000, `pronađeno ${pronadjeno}`)
  assert.ok(izdaleka.length > 0 && izdaleka.length <= 100, `nacrtano ${izdaleka.length}`)
  // ploča sa višom ocenom sme i izdaleka
  const obicna = {vrsta: 'spomen-ploca', ocena: 0}
  const mestaObicnih = new Set(ucitajBazu().filter(s => s.vrsta === obicna.vrsta && najmanjiZum(s, 'telefon') === najmanjiZum(obicna, 'telefon'))
    .map(({koordinate: {lat, lng}}) => `${lat},${lng}`))
  const mestaPloca = await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const mesta = []
    mapa.eachLayer(sloj => sloj.options.icon?.options.html?.includes('/spomen-ploca-') && mesta.push(sloj.getLatLng().lat + ',' + sloj.getLatLng().lng))
    return mesta
  })`)
  assert.equal(mestaPloca.length, izdaleka.filter(src => src.includes('spomen-ploca')).length)
  // poneka popuni prazninu u kraju bez važnijih rezultata
  const obicnih = mestaPloca.filter(mesto => mestaObicnih.has(mesto)).length
  assert.ok(obicnih <= izdaleka.length / 20, `obične ploče ne potiskuju važnije spomenike: ${obicnih} od ${izdaleka.length}`)
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([44.81, 20.46], 14, {animate: false}))")
  assert.ok((await nacrtani()).some(src => src.includes('spomen-ploca')), 'izbliza se vide i ploče')
})

test('prvi GPS signal okreće gotovu turu ka korisniku, a ručno uređenu rutu ne dira', async () => {
  const stanice = ['banja-luka-maslesa', 'mostar-partizansko-groblje', 'podgorica-tito']
  const posleLociranja = async (izmena = '') => {
    await otvori()
    return izvrsi(`Promise.all([import('./src/utils/ruta.js'), import('./src/klase/mapa.js')]).then(([r, {mapa}]) => {
      r.izaberiTuru({id: 'proba', naziv: 'Proba', spomenici: ${JSON.stringify([...stanice, 'okucani'])}})
      r.ukloniIzRute('okucani')
      ${izmena}
      mapa.fire('pozicija', {latlng: L.latLng(42.44, 19.26)})
      return r.dajRutu()
    })`)
  }
  try {
    assert.deepEqual(await posleLociranja(), stanice, 'ručno uređena ruta')
    assert.deepEqual(await posleLociranja(`r.izaberiTuru({id: 'proba', naziv: 'Proba', spomenici: ${JSON.stringify(stanice)}})`),
      [...stanice].reverse(), 'gotova tura')
  } finally {
    await izvrsi("import('./src/utils/ruta.js').then(m => m.postaviRutu([]))")
  }
})

test('lokator, strelice i fotografije trake su dugmad sa nazivom, dostupna tastaturom', async () => {
  await otvori()
  const slajder = "document.querySelector('nav-slajder')"
  const dugmad = await izvrsi(`[
    document.querySelector('dugme-lokator button'),
    ...${slajder}.shadowRoot.querySelectorAll('.strelica'),
    ${slajder}.traka.querySelector('nav-slika button'),
  ].map(d => d && {dugme: d.tagName === 'BUTTON', naziv: Boolean(d.getAttribute('aria-label') || d.textContent.trim() || d.querySelector('img')?.alt)})`)
  assert.equal(dugmad.length, 4)
  assert.deepEqual(dugmad, Array(4).fill({dugme: true, naziv: true}))
})

test('brzo kucanje pretražuje jednom posle zastoja, a Enter odmah', async () => {
  await otvori()
  const kucaj = `(tekst => { const p = document.querySelector('polje-pretraga input'); p.value = tekst; p.dispatchEvent(new Event('input', {bubbles: true})) })`
  const brojac = await izvrsi(`(() => {
    const p = document.querySelector('polje-pretraga'), pretrazi = p.pretrazi
    window.pretraga = 0
    p.pretrazi = () => { window.pretraga++; pretrazi.call(p) }
    for (const tekst of ['T', 'Tj', 'Tje', 'Tjentište']) ${kucaj}(tekst)
    return window.pretraga
  })()`)
  assert.equal(brojac, 0, 'bez pretrage dok se kuca')
  assert.ok(Number(await sacekaj(BROJ, 'broj posle zastoja')) > 0)
  assert.equal(await izvrsi('window.pretraga'), 1)
  await izvrsi(`${kucaj}('Kozara'); document.querySelector('polje-pretraga input').dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter'}))`)
  assert.equal(await izvrsi('window.pretraga'), 2, 'Enter pretražuje odmah')
  // na engleskom se trazi i po engleskom nazivu, koji nije u zapisu spomenika
  assert.ok(await izvrsi("document.querySelector('polje-pretraga').filtrirano.some(({spomenik}) => spomenik.mesto.startsWith('Kozara'))"))
  await sleep(400)
  assert.equal(await izvrsi('window.pretraga'), 2, 'odložena pretraga se ne ponavlja posle Enter-a')
})

test('Enter odmah obradi poslednji unos, čuva zum i vodi do najbližeg rezultata samo kad ga nema na ekranu', async () => {
  await otvori()
  const [vidljiv, dalek, bez] = await izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    const p = document.querySelector('polje-pretraga')
    const trazi = async tekst => {
      mapa.setView([44.8, 20.46], 12, {animate: false})
      const pre = mapa.getCenter()
      p.polje.value = tekst
      p.polje.dispatchEvent(new Event('input', {bubbles: true}))
      p.polje.dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}))
      const odmah = p.odlozena === undefined
      const ids = p.filtrirano.map(s => s.spomenik.id)
      const najblizi = Math.min(...p.filtrirano.map(s => pre.distanceTo(s.marker.dajPoziciju())))
      await new Promise(r => setTimeout(r, 800))
      return {odmah, ids, zum: mapa.getZoom(), pomereno: Math.round(pre.distanceTo(mapa.getCenter())), najblizi: Math.round(najblizi)}
    }
    return [await trazi('Beograd'), await trazi('Kozara'), await trazi('xqxqxq')]
  })()`)
  for (const ishod of [vidljiv, dalek, bez]) assert.deepEqual([ishod.odmah, ishod.zum], [true, 12])
  assert.equal(vidljiv.pomereno, 0, 'rezultat na ekranu ne pomera mapu')
  assert.ok(dalek.ids.includes('kozara'))
  assert.ok(dalek.pomereno > 0 && Math.abs(dalek.pomereno - dalek.najblizi) < 200, `pomereno ${dalek.pomereno}, najbliži ${dalek.najblizi}`)
  assert.deepEqual([bez.ids.length, bez.pomereno], [0, 0])
})

// rad bez signala postoji samo u objavljenoj aplikaciji, pa ga test ukljucuje zamenom podesavanja;
// drugo otvaranje je pod workerom, a sledeci testovi u razvoju ga ponovo gase
const uObjavljenoj = async (poslePrvePosete = async () => {}) => {
  const {send, slusaj} = pregledac
  let aktivno = true
  const telo = Buffer.from('export const devMode = false').toString('base64')
  slusaj(m => {
    if (aktivno && m.method === 'Fetch.requestPaused') send('Fetch.fulfillRequest', {requestId: m.params.requestId, responseCode: 200,
      responseHeaders: [{name: 'Content-Type', value: 'text/javascript'}, {name: 'Cache-Control', value: 'no-store'}], body: telo}).catch(() => {})
  })
  await send('Fetch.enable', {patterns: [{urlPattern: '*utils/podesavanja.js'}]})
  try {
    await otvori()
    await izvrsi('navigator.serviceWorker.ready.then(() => true)')
    await poslePrvePosete()
    await otvori()
    await sacekaj('navigator.serviceWorker.controller', 'service worker upravlja stranicom')
  } finally {
    aktivno = false
    await send('Fetch.disable')
  }
}

test('fotografija sa sajta se čuva za rad bez signala', async () => {
  await uObjavljenoj()
  const url = await izvrsi(`(async () => {
    const s = [...document.querySelector('planer-rute').stavke.values()].find(x => x.dajSliku).spomenik
    const url = new URL(s.slika, location.href).href
    await (await caches.open('spomenici-slike')).delete(url)
    return (await fetch(url)).ok && url
  })()`)
  assert.ok(url, 'fotografija je preuzeta')
  // upis u keš ide posle odgovora stranici
  await sacekaj(`caches.open('spomenici-slike').then(kes => kes.match(${JSON.stringify(url)})).then(Boolean)`, 'fotografija u kešu', 5000)
})

test('profil autora učitava uvod sa Wikipedije tek kad se otvori stranica', async () => {
  const {send, slusaj} = pregledac
  const profil = "document.querySelector('stranica-entiteta')?.shadowRoot"
  const zahtevi = []
  let presretni = true
  const uvod = 'Probni uvod o autoru, kao <tekst>.'
  slusaj(({method, params}) => {
    if (!presretni || method !== 'Fetch.requestPaused') return
    const zahtev = new URL(params.request.url)
    zahtevi.push([zahtev.searchParams.get('titles'), zahtev.searchParams.get('prop')])
    send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: 200,
      responseHeaders: [{name: 'Content-Type', value: 'application/json'}, {name: 'Access-Control-Allow-Origin', value: '*'}],
      body: Buffer.from(JSON.stringify({query: {pages: [{extract: `${uvod}\n\nDrugi pasus.`}]}})).toString('base64'),
    }).catch(() => {})
  })
  await send('Fetch.enable', {patterns: [{urlPattern: 'https://hr.wikipedia.org/w/api.php*'}]})
  try {
    await otvori('#mimice')
    const link = "document.querySelector('detalji-spomenika')?.shadowRoot.querySelector('[data-entitet=autor]')"
    await sacekaj(`${link}?.textContent.trim() === 'Joko Knežević'`, 'link do autora mozaika')
    assert.deepEqual(zahtevi, [])
    await klikni(link)
    await sacekaj(`${profil}?.querySelector('.uvod').checkVisibility()`, 'uvod je odmah vidljiv')
    assert.deepEqual(zahtevi, [['Joko_Knežević', 'extracts|pageprops|pageimages']])
    assert.equal(await izvrsi(`${profil}.querySelector('details, output, .kratak-opis')`), null)
    assert.equal(await izvrsi(`${profil}.querySelector('.wiki-slika').hidden`), true)
    assert.equal(await izvrsi(`${profil}.querySelector('.uvod span').textContent`), uvod)
    assert.equal(await izvrsi(`${profil}.querySelector('.uvod span').childElementCount`), 0)
    assert.equal(await izvrsi(`${profil}.querySelector('.uvod > .wiki-link').href`), 'https://hr.wikipedia.org/wiki/Joko_Kne%C5%BEevi%C4%87')
    assert.equal(await izvrsi(`${profil}.querySelector('.uvod > .wiki-link').textContent`), 'wiki')
  } finally {
    presretni = false
    await send('Fetch.disable')
  }
})

test('profil autora postepeno rezerviše prostor za Wiki sliku uz uvod', {timeout: 18000}, async () => {
  const {send, slusaj} = pregledac
  const profil = "document.querySelector('stranica-entiteta')?.shadowRoot"
  const slika = 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Probni_portret.svg'
  const izvor = 'https://commons.wikimedia.org/wiki/File:Probni_portret.svg'
  const zahtevi = []
  const clanakCeka = Promise.withResolvers()
  const potpisCeka = Promise.withResolvers()
  const slikaCeka = Promise.withResolvers()
  let presretni = true
  slusaj(({method, params}) => {
    if (!presretni || method !== 'Fetch.requestPaused') return
    const url = new URL(params.request.url)
    zahtevi.push(url.hostname)
    const medij = url.href === slika
    const clanak = url.hostname === 'sh.wikipedia.org'
    const strana = clanak
      ? {extract: 'Uvod o autoru.', thumbnail: {source: slika, width: 240, height: 360}, pageimage: 'Probni_portret.svg'}
      : {imageinfo: [{descriptionurl: izvor, extmetadata: {
        Artist: {value: '<span>Stevan Kragujević</span>'}, LicenseShortName: {value: 'CC BY-SA 4.0'},
      }}]}
    const telo = medij ? '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="120"/>'
      : JSON.stringify({query: {pages: [strana]}})
    const odgovori = () => send('Fetch.fulfillRequest', {
      requestId: params.requestId, responseCode: 200,
      responseHeaders: [{name: 'Content-Type', value: medij ? 'image/svg+xml' : 'application/json'},
        {name: 'Access-Control-Allow-Origin', value: '*'}],
      body: Buffer.from(telo).toString('base64'),
    }).catch(() => {})
    if (medij) slikaCeka.resolve(odgovori)
    else if (!clanak) potpisCeka.resolve(odgovori)
    else clanakCeka.resolve(odgovori)
  })
  await send('Fetch.enable', {patterns: [
    {urlPattern: 'https://sh.wikipedia.org/w/api.php*'},
    {urlPattern: 'https://commons.wikimedia.org/w/api.php*'},
    {urlPattern: slika},
  ]})
  try {
    await send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'no-preference'}]})
    await pregledac.send('Page.navigate', {url: server.adresa + '?autor=Stevan+Bodnarov'})
    await sacekaj(`!!${profil}?.querySelector('.wiki-slika')`, 'prostor za Wiki sliku')
    await izvrsi(`(() => {
      const slika = ${profil}.querySelector('.wiki-slika')
      window.visinaWikiSlike = new Promise(resi => slika.addEventListener('animationstart', () => {
        const animacija = slika.getAnimations()[0]
        animacija.pause()
        animacija.currentTime = 0
        const pocetak = slika.getBoundingClientRect().height
        animacija.currentTime = animacija.effect.getTiming().duration / 2
        const sredina = slika.getBoundingClientRect().height
        animacija.finish()
        resi([pocetak, sredina, slika.getBoundingClientRect().height])
      }, {once: true}))
    })()`)
    await (await clanakCeka.promise)()
    const [pocetak, sredina, kraj] = await izvrsi('window.visinaWikiSlike')
    assert.equal(pocetak, 0)
    assert.ok(sredina > 0 && sredina < kraj)
    assert.deepEqual(zahtevi, ['sh.wikipedia.org', 'commons.wikimedia.org'])

    const raspored = () => izvrsi(`(() => {
      const okvir = ${profil}.querySelector('.wiki-slika').getBoundingClientRect()
      const tekst = ${profil}.querySelector('.uvod span').getBoundingClientRect()
      return [okvir.width, okvir.height, tekst.x, tekst.y, ${profil}.querySelector('#spomenici').getBoundingClientRect().top]
    })()`)
    await sacekaj(`${profil}?.querySelector('.wiki-slika').checkVisibility() && ${profil}.querySelector('#spomenici li')`, 'rezervisan prostor uz uvod')
    const pre = await raspored()
    assert.ok(pre[0] > 0 && Math.abs(pre[1] - pre[0] * 1.5) < 0.1)
    assert.equal(await izvrsi(`${profil}.querySelector('.wiki-slika img').hidden`), true)

    await (await potpisCeka.promise)()
    const posaljiSliku = await slikaCeka.promise
    assert.deepEqual(await raspored(), pre)
    await posaljiSliku()
    await sacekaj(`${profil}?.querySelector('.wiki-slika img').checkVisibility()`, 'Wiki slika je učitana')
    assert.deepEqual(await raspored(), pre)
    assert.deepEqual(zahtevi, ['sh.wikipedia.org', 'commons.wikimedia.org', 'upload.wikimedia.org'])
    assert.equal(await izvrsi(`${profil}.querySelector('.wiki-slika img').currentSrc`), slika)
    assert.equal(await izvrsi(`${profil}.querySelector('.wiki-slika').href`), izvor)
    assert.equal(await izvrsi(`${profil}.querySelector('.wiki-slika img').alt`), 'Stevan Kragujević, CC BY-SA 4.0')
    assert.equal(await izvrsi(`${profil}.querySelector('.biografija').textContent.trim()`), 'Uvod o autoru. wiki')
  } finally {
    presretni = false
    await send('Fetch.disable')
    await send('Emulation.setEmulatedMedia', {features: []})
  }
})

test('stranica autora prikazuje sva dela i bez spoljne veze', async () => {
  const {send, slusaj} = pregledac
  let aktivno = true
  slusaj(m => {
    if (aktivno && m.method === 'Fetch.requestPaused')
      send('Fetch.fulfillRequest', {requestId: m.params.requestId, responseCode: 200, body: Buffer.from('{"Stevan Bodnarov":"javascript:alert(1)"}').toString('base64')})
  })
  await send('Network.enable')
  await send('Network.setBypassServiceWorker', {bypass: true})
  await send('Fetch.enable', {patterns: [{urlPattern: '*data/autori.json'}]})
  try {
    await send('Page.navigate', {url: server.adresa + '?autor=Stevan+Bodnarov'})
    const root = "document.querySelector('stranica-entiteta').shadowRoot"
    await sacekaj(`${root}.querySelectorAll('#spomenici li').length`, 'katalog bez spoljne veze')
    assert.deepEqual(await izvrsi(`(() => {
      const redovi = [...${root}.querySelectorAll('#spomenici .spomenik')]
      const leveIvice = new Set(redovi.map(red => red.querySelector('.opis').getBoundingClientRect().left))
      return [redovi.some(red => red.querySelector('img')), redovi.some(red => !red.querySelector('img')), leveIvice.size]
    })()`), [true, true, 1])
    assert.deepEqual(await izvrsi(`(() => {const link = ${root}.querySelector('.wiki-link'); return [link.hidden, link.getAttribute('href')]})()`), [true, null])
  } finally {
    aktivno = false
    await send('Fetch.disable')
    await send('Network.setBypassServiceWorker', {bypass: false})
  }
})

test('stranica autora prikazuje sva dela izvan konteksta ture', async () => {
  const autor = 'Antun Augustinčić'
  const delo = 'batina'
  const pripadaAutoru = s => s.autor?.split(' & ').includes(autor)
  const locirani = ucitajBazu().filter(pripadaAutoru).map(s => s.id)
  const bezLokacije = JSON.parse(readFileSync(new URL('../../data/van-mape/bez_lokacije.json', import.meta.url), 'utf8'))
    .filter(pripadaAutoru).map(s => s.id)
  const detalji = "document.querySelector('detalji-spomenika').shadowRoot"
  const linkoviAutora = `[...${detalji}.querySelectorAll('.podaci a[href^="?autor="]')].map(a => ({ime: a.textContent, href: a.href}))`
  await otvori('#' + delo)
  const linkovi = await sacekaj(`(${linkoviAutora}).length > 1 && ${linkoviAutora}`, 'linkovi oba autora')
  assert.deepEqual(linkovi.map(({ime}) => ime), [autor, 'Drago Galić', 'Frano Kršinić', 'Grga Antunac', 'Rudolf Ivanković'])
  assert.ok(linkovi.every(({ime, href}) => new URL(href).searchParams.get('autor') === ime))

  const tura = {naziv: 'Proba', spomenici: [delo], turaId: 'proba-autora'}
  await izvrsi(`localStorage.setItem('spomenici-ruta', ${JSON.stringify(JSON.stringify(tura))})`)
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 320, height: 720, deviceScaleFactor: 2, mobile: true})
    await pregledac.send('Page.navigate', {url: linkovi[0].href + '#tura=proba-autora'})
    const root = "document.querySelector('stranica-entiteta').shadowRoot"
    await sacekaj(`${root}.querySelectorAll('#spomenici li').length`, 'katalog autora')
    assert.equal(await izvrsi(`${root}.querySelector('h1').textContent`), autor)
    const radovi = await izvrsi(`[...${root}.querySelectorAll('#spomenici li')].map(li => [li.dataset.id, Boolean(li.querySelector('a'))])`)
    assert.deepEqual(radovi.filter(([, naMapi]) => naMapi).map(([id]) => id).sort(), locirani.sort())
    assert.deepEqual(radovi.filter(([, naMapi]) => !naMapi).map(([id]) => id).sort(), bezLokacije.sort())
    assert.match(await izvrsi(`${root}.querySelector('[data-id="${bezLokacije[0]}"]').textContent`), /Bez lokacije/)
    const naMapi = await izvrsi("document.querySelectorAll('.leaflet-marker-pane .oznaka-spomenika').length")
    assert.ok(naMapi > 0 && naMapi < locirani.length, 'mapa proređuje oznake na pregledu svih dela')
    assert.ok(await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => mapa.getZoom() < 6)"))
    assert.equal(await izvrsi("[...document.querySelectorAll('planer-rute, polje-pretraga, .broj-stanice')].some(e => e.checkVisibility({visibilityProperty: true}))"), false)
    await sacekaj(`!${root}.querySelector('.wiki-link').hidden`, 'veza ka Vikipediji')
    assert.equal(await izvrsi(`${root}.querySelector('.wiki-link').href`), 'https://en.wikipedia.org/wiki/Antun_Augustin%C4%8Di%C4%87')

    const linkDela = `${root}.querySelector('[data-id="${delo}"] a')`
    assert.equal(await izvrsi(`${linkDela}.href`), `${server.adresa}#${delo}`)
    await izvrsi(`${linkDela}.click()`)
    await sacekaj(`document.querySelector('detalji-spomenika')?.marker?.spomen.id === '${delo}'`, 'detalji dela autora')
    assert.deepEqual(await izvrsi(linkoviAutora), linkovi)
    assert.deepEqual(await izvrsi(`[location.search, location.hash, JSON.parse(localStorage.getItem('spomenici-ruta'))]`), ['', '#' + delo, tura])
  } finally {
    await izvrsi("localStorage.removeItem('spomenici-ruta')")
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('autor i njegovo delo se otvaraju bez ponovnog učitavanja, a nazad vraća istu mapu', async () => {
  const pocetno = 'mostar-partizansko-groblje'
  const detalji = "document.querySelector('detalji-spomenika')"
  const stranica = "document.querySelector('stranica-entiteta')"
  const spisak = `${stranica}?.shadowRoot.querySelector('#spomenici')`
  const nazad = () => izvrsi('history.back()')
  const prikaz = () => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => ({
    zum: mapa.getZoom(), lat: mapa.getCenter().lat, lng: mapa.getCenter().lng,
    otvoren: ${detalji}.panel.hidden ? null : ${detalji}.marker.spomen.id,
    upit: document.querySelector('polje-pretraga').polje.value,
    nadjeno: document.querySelector('polje-pretraga').filtrirano.length,
    adresa: location.href, naslov: document.title, autor: document.body.classList.contains('prikaz-entiteta')}))`)
  const istiPrikaz = (sad, pre, opis) => {
    const {lat, lng, ...ostalo} = sad
    const {lat: lat0, lng: lng0, ...ostaloPre} = pre
    assert.deepEqual(ostalo, ostaloPre, opis)
    assert.ok(Math.abs(lat - lat0) < 0.02 && Math.abs(lng - lng0) < 0.02, `${opis}: ${lat},${lng} umesto ${lat0},${lng0}`)
  }

  await otvori('#' + pocetno)
  const linkAutora = `${detalji}.shadowRoot.querySelector('[data-entitet=autor]')`
  await sacekaj(`!!${linkAutora}`, 'link autora')
  assert.equal(await izvrsi(`getComputedStyle(${linkAutora}).textDecorationLine`), 'underline')
  await izvrsi(`(() => {
    window.bezUcitavanja = true
    const p = document.querySelector('polje-pretraga')
    p.polje.value = 'Mostar'
    p.pretrazi()
  })()`)
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setZoom(9, {animate: false}))")
  const naMapi = await prikaz()
  assert.equal(naMapi.otvoren, pocetno)

  await klikni(`${detalji}.shadowRoot.querySelector('[data-entitet=autor]')`)
  await sacekaj(`${spisak}.querySelectorAll('li').length > 5`, 'dela autora')
  assert.match(await izvrsi('document.title'), /^Bogdan Bogdanović/)
  assert.equal(await izvrsi(`${detalji}.panel.checkVisibility({visibilityProperty: true})`), false)
  const skrol = await izvrsi(`(() => { const s = ${stranica}; s.skrol = 120; return s.skrol })()`)
  assert.ok(skrol > 0)

  // delo van trenutne pretrage mora da ima svoj marker na mapi
  const delo = await izvrsi(`[...${spisak}.querySelectorAll('a.spomenik')].map(a => a.closest('li').dataset.id).find(id => id === 'jasenovac' || !id.includes('mostar'))`)
  await klikni(`${spisak}.querySelector('[data-id="${delo}"] a')`)
  await sacekaj(`!${detalji}.panel.hidden && ${detalji}.marker?.spomen.id === '${delo}'`, 'otvoreno delo')
  assert.deepEqual(await izvrsi('[location.search, location.hash]'), ['', '#' + delo])
  assert.equal(await izvrsi(`${detalji}.marker.element.getElement()?.isConnected`), true, 'marker dela je na mapi i kad ga pretraga isključuje')

  await nazad()
  await sacekaj(`${spisak}?.querySelectorAll('li').length > 5`, 'ponovo stranica autora')
  assert.equal(await izvrsi(`${stranica}.skrol`), skrol)

  await nazad()
  await sacekaj("!document.querySelector('stranica-entiteta')", 'ponovo mapa')
  await sleep(500)
  istiPrikaz(await prikaz(), naMapi, 'nazad')

  await klikni(`${detalji}.shadowRoot.querySelector('[data-entitet=autor]')`)
  await sacekaj(`${spisak}?.querySelectorAll('li').length > 5`, 'treći put autor')
  await klikni("document.querySelector('stranica-entiteta').shadowRoot.querySelector('.povratak')")
  await sacekaj("!document.querySelector('stranica-entiteta')", 'povratak linkom')
  await sleep(500)
  istiPrikaz(await prikaz(), naMapi, 'link Mapa spomenika')
  assert.equal(await izvrsi('window.bezUcitavanja'), true, 'stranica se nije ponovo učitala')
})

test('sa direktno otvorene stranice autora mapa se prikazuje bez ponovnog učitavanja', async () => {
  await pregledac.send('Page.navigate', {url: 'about:blank'})
  await pregledac.send('Page.navigate', {url: server.adresa + '?autor=Bogdan+Bogdanovi%C4%87'})
  await sacekaj("document.querySelector('stranica-entiteta').shadowRoot.querySelectorAll('#spomenici li').length", 'dela autora')
  await izvrsi('window.bezUcitavanja = true')
  await izvrsi("document.querySelector('stranica-entiteta').shadowRoot.querySelector('.povratak').click()")
  await sacekaj("!document.querySelector('stranica-entiteta') && document.querySelector('polje-pretraga').checkVisibility({visibilityProperty: true})", 'mapa')
  assert.deepEqual(await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => [mapa.getZoom(), mapa.getMinZoom(), location.search, window.bezUcitavanja])"), [7, 6, '', true])
  await sacekaj("document.querySelectorAll('.leaflet-marker-pane img').length > 5", 'spomenici na mapi')
})

test('stara adresa dela na stranici autora vodi na standardne detalje spomenika', async () => {
  const id = 'vrnjacka-banja-spomenik-ustanicki-logor-vrnjackog'
  const upit = new URLSearchParams({autor: 'Bogdan Bogdanović', jezik: 'en'})
  await pregledac.send('Page.navigate', {url: `${server.adresa}?${upit}#${id}`})
  await sacekaj(`document.querySelector('detalji-spomenika')?.marker?.spomen.id === '${id}'`, 'otvoren spomenik iz stare adrese autora')
  assert.equal(await izvrsi('location.href'), `${server.adresa}?jezik=en#${id}`)
})

test('stranica posvete ima latinični uvod i sve spomenike, a nazad vraća isti spomenik', async () => {
  const {send, slusaj} = pregledac
  const posvete = JSON.parse(readFileSync('data/posvete.json', 'utf8'))
  const bezLokacije = JSON.parse(readFileSync('data/van-mape/bez_lokacije.json', 'utf8'))
  const posvecen = q => s => Array.isArray(s.posveta) && s.posveta.includes(q)
  const baza = ucitajBazu()
  const q = Object.keys(posvete).find(q => posvete[q].wiki?.includes('sr.wikipedia.org') && baza.filter(posvecen(q)).length > 2 && bezLokacije.some(posvecen(q)))
  const ocekivani = [...baza, ...bezLokacije].filter(posvecen(q)).map(s => s.id).sort()
  const {id} = baza.find(posvecen(q))
  const detalji = "document.querySelector('detalji-spomenika')"
  const stranica = "document.querySelector('stranica-entiteta')"
  const spisak = `[...${stranica}.shadowRoot.querySelectorAll('#spomenici li')].map(li => li.dataset.id).sort()`
  const varijante = []
  let presretni = true
  slusaj(({method, params}) => {
    if (!presretni || method !== 'Fetch.requestPaused') return
    varijante.push(new URL(params.request.url).searchParams.get('variant'))
    send('Fetch.fulfillRequest', {
      requestId: params.requestId, responseCode: 200,
      responseHeaders: [{name: 'Content-Type', value: 'application/json'}, {name: 'Access-Control-Allow-Origin', value: '*'}],
      body: Buffer.from(JSON.stringify({query: {pages: [{extract: 'Probni uvod.'}]}})).toString('base64'),
    }).catch(() => {})
  })
  await send('Fetch.enable', {patterns: [{urlPattern: 'https://sr.wikipedia.org/w/api.php*'}]})
  try {
    await otvori('?jezik=sh#' + encodeURIComponent(id))
    const link = `${detalji}.shadowRoot.querySelector('[data-entitet=posveta]')`
    await sacekaj(`Boolean(${link})`, 'link posvete')
    await klikni(link)
    await sacekaj(`${spisak}.length`, 'spisak posvete')
    assert.deepEqual(await izvrsi(spisak), ocekivani)
    assert.equal(await izvrsi(`${stranica}.shadowRoot.querySelector('h1').textContent`), posvete[q].naziv.sh)
    assert.equal(await sacekaj(`${stranica}.shadowRoot.querySelector('.uvod span').textContent`, 'uvod'), 'Probni uvod.')
    assert.deepEqual([varijante, await izvrsi(`${stranica}.shadowRoot.querySelector('.uvod span').lang`)], [['sr-el'], 'sr-Latn'])
    await izvrsi('history.back()')
    await sacekaj(`!${stranica} && !${detalji}.panel.hidden && ${detalji}.marker.spomen.id === ${JSON.stringify(id)}`, 'isti spomenik posle povratka')

    await send('Page.navigate', {url: 'about:blank'})
    await send('Page.navigate', {url: `${server.adresa}?jezik=sh&posveta=${q}`})
    await sacekaj(`${spisak}.length`, 'direktno otvorena posveta')
    assert.deepEqual(await izvrsi(spisak), ocekivani)
    assert.deepEqual(await izvrsi(`[${stranica}.shadowRoot.querySelector('h1').textContent, document.title.split(' · ')[0]]`), [posvete[q].naziv.sh, posvete[q].naziv.sh])

    await send('Page.navigate', {url: `${server.adresa}?jezik=sh&posveta=Q0`})
    assert.equal(await sacekaj(`${stranica}.shadowRoot.querySelector('.poruka').checkVisibility() && ${stranica}.shadowRoot.querySelector('.poruka').textContent`, 'nepoznata posveta'), 'Nema evidentiranih spomenika.')
  } finally {
    presretni = false
    await send('Fetch.disable')
  }
})

test('zadrzane plocice podloge ne blokiraju pretragu i ture', async () => {
  const {send, slusaj} = pregledac
  let aktivno = true
  let zaustavljeni = 0
  slusaj(m => {
    if (aktivno && m.method === 'Fetch.requestPaused') zaustavljeni++
  })
  await send('Network.setBypassServiceWorker', {bypass: true})
  await send('Network.setCacheDisabled', {cacheDisabled: true})
  await send('Fetch.enable', {patterns: ['server.arcgisonline.com', 'tiles.stadiamaps.com'].map(domen => ({urlPattern: `*${domen}/*`}))})
  try {
    await otvori()
    assert.ok(zaustavljeni > 0, 'pločice su još zadržane')
    assert.equal(await izvrsi("document.querySelector('polje-pretraga input').disabled"), false)
    await sacekaj("document.querySelector('planer-rute').definicije.length", 'učitane ture dok pločice čekaju')
  } finally {
    aktivno = false
    await send('Page.navigate', {url: 'about:blank'})
    await send('Fetch.disable')
    await send('Network.setCacheDisabled', {cacheDisabled: false})
    await send('Network.setBypassServiceWorker', {bypass: false})
  }
})

test('zadrzane posvete i ture ne blokiraju mapu i naknadno dopune otvorene detalje', async () => {
  const {send, slusaj} = pregledac
  const zaustavljeni = []
  let aktivno = true
  slusaj(m => {
    if (aktivno && m.method === 'Fetch.requestPaused') zaustavljeni.push(m.params)
  })
  await send('Network.setBypassServiceWorker', {bypass: true})
  await send('Fetch.enable', {patterns: ['posvete', 'ture'].map(ime => ({urlPattern: `*data/${ime}.json`}))})
  try {
    await otvori('#mostar-partizansko-groblje')
    assert.ok(zaustavljeni.length >= 2)
    assert.ok(await izvrsi(`!!document.querySelector('detalji-spomenika').shadowRoot.querySelector('a[href^="?autor="]')`))
    await izvrsi(`(()=>{const d=document.querySelector('detalji-spomenika');d.prikazi(d.marker,true)})()`)
    for (const {requestId, request} of zaustavljeni) {
      const ime = new URL(request.url).pathname.split('/').at(-1)
      const body = readFileSync(new URL('../../data/' + ime, import.meta.url)).toString('base64')
      await send('Fetch.fulfillRequest', {requestId, responseCode: 200,
        responseHeaders: [{name: 'Content-Type', value: 'application/json'}], body})
    }
    await sacekaj(`(()=>{const d=document.querySelector('detalji-spomenika');return Object.keys(d.posvete).length>0 && document.querySelector('planer-rute').definicije.length>0})()`, 'naknadno ucitani dodaci')
    assert.equal(await izvrsi(`!!document.querySelector('detalji-spomenika').shadowRoot.querySelector('#nazad')`), true)
  } finally {
    aktivno = false
    await send('Fetch.disable')
    await send('Network.setBypassServiceWorker', {bypass: false})
  }
})

test('stara fotografija se osvezi pod istim URL-om i nova ostaje dostupna bez mreze', async () => {
  await uObjavljenoj()
  const putanja = 'slike/spomenici/podgaric.webp'
  const velicina = readFileSync(new URL('../../' + putanja, import.meta.url)).length
  const url = new URL(putanja, server.adresa).href
  const adresa = JSON.stringify(url)
  await izvrsi(`caches.open('spomenici-slike').then(kes=>kes.put(${adresa},new Response('stara-verzija')))`)
  assert.equal(await izvrsi(`fetch(${adresa}).then(r=>r.text())`), 'stara-verzija')
  await sacekaj(`caches.open('spomenici-slike').then(kes=>kes.match(${adresa})).then(r=>r.arrayBuffer()).then(b=>b.byteLength===${velicina})`, 'osvezena fotografija')
  await pregledac.send('Network.enable')
  await pregledac.send('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0})
  try {
    assert.equal(await izvrsi(`fetch(${adresa}).then(r=>r.arrayBuffer()).then(b=>b.byteLength)`), velicina)
  } finally {
    await pregledac.send('Network.emulateNetworkConditions', {offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1})
  }
})

test('paneli dobijaju fokus, Escape ih zatvara i vraca fokus na dugme, a prozor spomenika ostaje otvoren', async () => {
  await otvori()
  await izvrsi(`import('./src/klase/mapa.js').then(({mapa})=>void mapa.fire('pozicija',{latlng:L.latLng(44,20)}))`)
  for (const selektor of ['dugme-legenda', 'planer-rute', 'lista-najblizih', 'panel-filteri', 'prijava-spomenika']) {
    await izvrsi(`(()=>{
      const c=document.querySelector(${JSON.stringify(selektor)})
      const dugme=c.dugme || document.querySelector('polje-pretraga').dugme
      dugme.focus();dugme.click()
    })()`)
    await sacekaj(`(()=>{const c=document.querySelector(${JSON.stringify(selektor)});return !c.panel.hidden && c.shadowRoot.activeElement===c.panel})()`, 'fokus u panelu')
    await pregledac.send('Input.dispatchKeyEvent', {type:'keyDown', key:'Escape', code:'Escape'})
    await pregledac.send('Input.dispatchKeyEvent', {type:'keyUp', key:'Escape', code:'Escape'})
    const stanje = await izvrsi(`(()=>{const c=document.querySelector(${JSON.stringify(selektor)}),d=c.dugme || document.querySelector('polje-pretraga').dugme;return {hidden:c.panel.hidden,fokus:c.shadowRoot.activeElement===d || document.activeElement===d,aktivan:document.activeElement?.tagName,unutra:c.shadowRoot.activeElement?.id}})()`)
    assert.equal(stanje.hidden && stanje.fokus, true, selektor + ': ' + JSON.stringify(stanje))
  }
  await otvori('#mostar-partizansko-groblje')
  await sacekaj(`(()=>{const d=document.querySelector('detalji-spomenika');return d.shadowRoot.activeElement===d.panel && !!d.panel.getAttribute('aria-label')})()`, 'fokus detalja')
  await pregledac.send('Input.dispatchKeyEvent', {type:'keyDown', key:'Escape', code:'Escape'})
  await pregledac.send('Input.dispatchKeyEvent', {type:'keyUp', key:'Escape', code:'Escape'})
  assert.equal(await izvrsi(`document.querySelector('detalji-spomenika').panel.hidden`), false)
})

test('nepotpuno ucitavanje ne skracuje sacuvanu automatsku turu i daje tacnu poruku', async () => {
  await otvori()
  const sacuvana = await izvrsi(`(()=>{
    const r=document.querySelector('planer-rute'),t=r.definicije.find(t=>t.id==='belgrade-in-the-peoples-liberation-struggle')
    const ids=[...r.stavke.values()].filter(x=>x.spomenik.mesto.startsWith('Beograd') && x.marker.najmanjiZum>9).slice(0,2).map(x=>x.spomenik.id)
    const ruta={turaId:t.id,naziv:t.naziv,spomenici:ids}
    localStorage.setItem('spomenici-ruta',JSON.stringify(ruta));return ruta
  })()`)
  assert.equal(sacuvana.spomenici.length, 2)
  let aktivno = true
  const zaustavljeni = [], poruke = []
  pregledac.slusaj(m => {
    if(!aktivno)return
    if(m.method === 'Fetch.requestPaused')zaustavljeni.push(m.params.requestId)
    if(m.method === 'Page.javascriptDialogOpening') {
      poruke.push(m.params.message)
      pregledac.send('Page.handleJavaScriptDialog', {accept:true}).catch(() => {})
    }
  })
  await pregledac.send('Network.setBypassServiceWorker', {bypass:true})
  await pregledac.send('Fetch.enable', {patterns:[{urlPattern:'*data/spomenici-ostali.json'}]})
  try {
    await pregledac.send('Page.navigate', {url:'about:blank'})
    await pregledac.send('Page.navigate', {url:server.adresa})
    await sacekaj(`document.querySelector('polje-pretraga') && document.querySelector('planer-rute').definicije.length>0`, 'prvi deo podataka')
    assert.deepEqual(await izvrsi(`JSON.parse(localStorage.getItem('spomenici-ruta'))`), sacuvana)
    assert.equal(await izvrsi(`document.querySelector('polje-pretraga input').disabled`), true, 'pretraga čeka ostale spomenike')
    // drugi deo se trazi tek malo posle prvog crtanja
    for(let i = 0;i < 100 && !zaustavljeni.length;i++)await sleep(50)
    for(const requestId of zaustavljeni)await pregledac.send('Fetch.fulfillRequest', {requestId, responseCode:503, body:''})
    for(let i = 0;i < 50 && !poruke.length;i++)await sleep(50)
    assert.match(poruke[0], /samo deo spomenika/)
    assert.equal(await izvrsi(`document.querySelector('polje-pretraga input').disabled`), false, 'bez ostalih pretražuju se čuveni')
    assert.deepEqual(await izvrsi(`JSON.parse(localStorage.getItem('spomenici-ruta'))`), sacuvana)
  }finally{
    aktivno = false
    await pregledac.send('Fetch.disable')
    await pregledac.send('Network.setBypassServiceWorker', {bypass:false})
    await izvrsi(`localStorage.removeItem('spomenici-ruta')`)
  }
})

test('dodirne mete imaju najmanje 44 px i engleski prevod kontrola', async () => {
  await otvori()
  await izvrsi(`localStorage.setItem('spomenici-jezik','en')`)
  try{
    await otvori()
    const kontrole = await izvrsi(`({
      lokator:document.querySelector('dugme-lokator button').getAttribute('aria-label'),
      mete:[document.querySelector('#jezik'),...document.querySelectorAll('.leaflet-control-zoom a')].map(e=>{const r=e.getBoundingClientRect();return [r.width,r.height]})
    })`)
    assert.equal(kontrole.lokator, 'Locate me')
    assert.ok(kontrole.mete.every(([w, h]) => w >= 44 && h >= 44))
  }finally{await izvrsi(`localStorage.setItem('spomenici-jezik','sh')`)}
})

test('autor i poznata posveta vode na lokalnu stranicu, a nepoznata posveta se ne prikazuje', async () => {
  await otvori('#mostar-partizansko-groblje')
  const rezultat = await izvrsi(`(()=>{
    const d=document.querySelector('detalji-spomenika')
    const red = document.createElement('div')
    red.innerHTML = d.praviAutore({autor:'Autor <a>'})
    d.posvete.QPROBA = {naziv:{sh:'Posveta <b>'},wiki:'data:text/html,test'}
    red.innerHTML += d.praviPosvetu({posveta:['QPROBA', 'QNEPOZNATA']})
    return [...red.querySelectorAll('a')].map(a => [a.getAttribute('href'), a.textContent, a.target])
  })()`)
  assert.deepEqual(rezultat, [['?autor=Autor+%3Ca%3E', 'Autor <a>', ''], ['?posveta=QPROBA', 'Posveta <b>', '']])
})

test('U blizini naznacava da prikazuje samo filtrirane rezultate', async () => {
  await otvori()
  await izvrsi(`(()=>{const p=document.querySelector('polje-pretraga');p.polje.value='Tjentište';p.pretrazi()})()`)
  assert.equal(await izvrsi(`document.querySelector('lista-najblizih').panel.querySelector('.filteri').hidden`), false)
  await izvrsi(`document.querySelector('polje-pretraga').ponisti()`)
  assert.equal(await izvrsi(`document.querySelector('lista-najblizih').panel.querySelector('.filteri').hidden`), true)
})

test('traka dopunjava fotografije nakon prosirenja ekrana bez rucnog pomeranja', async () => {
  await otvori()
  await sacekajTraku()
  const pre = await izvrsi(`document.querySelector('nav-slajder').traka.childElementCount`)
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width:1440, height:900, deviceScaleFactor:1, mobile:false})
    await sacekaj(`(()=>{const t=document.querySelector('nav-slajder').traka;return t.childElementCount>${pre} && t.scrollWidth>=t.clientWidth})()`, 'dopunjena traka na sirokom ekranu')
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width:390, height:844, deviceScaleFactor:2, mobile:true})
  }
})

test('groblje ima zaseban filter, oznaku u legendi i marker', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'ucitani svi grobovi')
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const root = "document.querySelector('panel-filteri').shadowRoot"
  const opcija = `${root}.querySelector('izbor-vrsta').shadowRoot.querySelector('[data-opcija="groblje"]')`
  assert.match(await izvrsi(`${opcija}.textContent`), /Groblje/)
  await izaberiVrste('panel-filteri', ['groblje'])
  const vrste = await izvrsi("document.querySelector('polje-pretraga').filtrirano.map(s=>s.spomenik.vrsta)")
  assert.ok(vrste.length > 0)
  assert.ok(vrste.every(v => v === 'groblje'))
  await sacekaj(`${SLIKE_MARKERA}.then(slike => slike.some(src => src.endsWith('/groblje-postoji.svg')))`, 'marker groba posle izbora')
  await izvrsi(`${root}.querySelector('#zatvori').click()`)
  await izvrsi("document.querySelector('dugme-legenda').shadowRoot.querySelector('button').click()")
  assert.match(await izvrsi("document.querySelector('dugme-legenda').shadowRoot.textContent"), /Groblje/)
})

test('pločice mape se preklapaju, da između njih ne ostane bela linija', async () => {
  await otvori()
  await sacekaj("document.querySelectorAll('img.leaflet-tile-loaded').length > 3", 'učitane pločice')
  const preklopi = await izvrsi(`(() => {
    const okviri = [...document.querySelectorAll('img.leaflet-tile-loaded')].map(p => p.getBoundingClientRect())
    return okviri.flatMap(a => okviri.filter(b => b.top === a.top && b.left > a.left && b.left - a.left < 300).map(b => a.right - b.left))
  })()`)
  assert.ok(preklopi.length > 0)
  assert.ok(preklopi.every(preklop => preklop >= 0.9), String(preklopi))
})

test('bez grešaka u aplikaciji', () => {
  assert.deepEqual(greske, [])
})
