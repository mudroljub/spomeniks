// node --test testovi/e2e — glavni tokovi aplikacije u Chrome-u bez prozora, na ekranu telefona
// pokrece sopstveni server, pa ne trazi nista upaljeno; traje oko minut i po
import {test, before, after} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {otvoriPregledac, pokreniServer, sleep} from '../../alati/pregledac.mjs'
import {nivoiVaznosti, pocetneVrsteTura} from '../../src/utils/vaznost.js'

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
  slusaj(m => { if (m.method === 'Runtime.exceptionThrown') greske.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text) })
})

after(async () => {
  server?.zatvori()
  await pregledac?.zatvori()
})

const izvrsi = izraz => pregledac.izvrsi(izraz)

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

// dodiruje samo redove čiji izbor treba promeniti, kao korisnik
const izaberiVrste = (vlasnik, vrste) => izvrsi(`{
  const spisak = document.querySelector('${vlasnik}').izborVrsta.shadowRoot
  for (const vrsta of ${JSON.stringify(nivoiVaznosti)}) {
    const red = spisak.querySelector('[data-opcija="' + vrsta + '"]')
    if ((red.getAttribute('aria-selected') === 'true') !== ${JSON.stringify(vrste)}.includes(vrsta)) red.click()
  }
}`)

// nacrtana slika markera ima obrub i nema više naziv fajla, pa se čita iz podešavanja ikonice
const SLIKE_MARKERA = `import('./src/klase/mapa.js').then(({mapa}) => {
  const slike = []
  mapa.eachLayer(({options: {icon}}) => icon?.options.className?.includes('oznaka-spomenika') && slike.push(icon.options.iconUrl))
  return slike
})`

const BROJ = `document.body.innerText.match(/(\\d+) od \\d+/)?.[1]`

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

test('istaknuto groblje zadržava ikonicu i ulazi u oba filtera i turu istaknutih', async () => {
  await otvori('#mostar-partisan-cemetery')
  const rezultat = await izvrsi(`(async () => {
    const s = document.querySelector('planer-rute').stavke.get('mostar-partisan-cemetery').spomenik
    const {izgledMarkera} = await import('./src/utils/ikonice.js')
    const {vrsteSpomenika, najmanjiZum} = await import('./src/utils/vaznost.js')
    const {izaberiStanice} = await import('./src/utils/ture.js')
    return {vrsta: s.vrsta, istaknut: s.istaknut, ikonica: izgledMarkera(s).slika,
      zum: najmanjiZum(s), filteri: vrsteSpomenika(s),
      uTuri: izaberiStanice([s], {drzave: [s.drzava]}, ['istaknut']).length,
      marker: document.querySelector('detalji-spomenika').marker.izgled.slika}
  })()`)
  assert.deepEqual(rezultat, {vrsta: 'spomen-groblje', istaknut: true, ikonica: 'slike/markeri/spomen-groblje-postoji.svg',
    zum: 0, filteri: ['istaknut', 'spomen-groblje'], uTuri: 1, marker: 'slike/markeri/spomen-groblje-postoji.svg'})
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

test('legenda, filteri, izbor ture i slojevi mape prate isti prioritet vrsta', async () => {
  await otvori()
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const prikaz = await izvrsi(`(async () => {
    const {nivoiVaznosti} = await import('./src/utils/vaznost.js')
    const {t} = await import('./src/utils/jezik.js')
    const {default: Marker} = await import('./src/klase/Marker.js')
    const legenda = document.querySelector('dugme-legenda').shadowRoot
    const vrste = selektor => [...document.querySelector(selektor).izborVrsta.shadowRoot.querySelectorAll('li')].map(o => o.dataset.opcija)
    const marker = (vrsta, ostalo = {}) => new Marker({id: vrsta, naziv: vrsta, mesto: 'Grad', drzava: 'Serbia', koordinate: {lat: 44, lng: 20}, vrsta, ...ostalo}).element.options.zIndexOffset
    return {
      redosled: nivoiVaznosti,
      legenda: [...legenda.querySelectorAll('.sadrzaj > div:first-child .stavka b')].map(b => b.textContent),
      naziviLegende: nivoiVaznosti.map(v => t(v)),
      filteri: vrste('panel-filteri'),
      izborTure: vrste('planer-rute'),
      slojevi: nivoiVaznosti.map(v => marker(v === 'istaknut' ? 'spomenik' : v, {istaknut: v === 'istaknut'})),
      priblizan: marker('spomen-groblje', {priblizno: true}),
    }
  })()`)
  assert.deepEqual(prikaz.redosled, nivoiVaznosti)
  assert.deepEqual(prikaz.legenda, prikaz.naziviLegende)
  assert.deepEqual(prikaz.filteri, prikaz.redosled)
  assert.deepEqual(prikaz.izborTure, prikaz.redosled)
  assert.ok(prikaz.slojevi.every((sloj, i) => i === 0 || prikaz.slojevi[i - 1] > sloj))
  assert.ok(prikaz.priblizan < prikaz.slojevi.at(-1))
})

test('Više vodi na članak o spomeniku, a bez članka se ne prikazuje', async () => {
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  for (const [id, link] of [
    ['beograd-spomen-park-topovske-supe', 'https://www.danubeogradu.rs/2021/01/kultura-secanja-info-tabla-o-logoru-topovske-supe/'],
    ['kolasin-spomenik-veljku-vlahovicu', 'https://skulptura-hronologijaizlaganja.rs/spomenik-veljku-vlahovicu-kolasin/'],
    ['boris-kidric-square', null],
  ]) {
    await otvori('#' + id)
    await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === " + JSON.stringify(id), 'otvoren spomenik')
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
})

test('neispravan #id ne prekida učitavanje, a nov #id u otvorenoj aplikaciji otvara spomenik', async () => {
  await otvori('#%')
  await izvrsi("location.hash = '#mostar-partisan-cemetery'")
  await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === 'mostar-partisan-cemetery'", 'otvoren spomenik iz novog linka')
})

test('staro stanje se prikazuje uz godinu podatka, bez naziva i linka izvora', async () => {
  await otvori('#okucani')
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const stanje = await sacekaj(`${prozor}.querySelector('.stanje')?.textContent.match(/.*\\(.*/)?.[0]`, 'stanje spomenika sa godinom iz detalja')
  assert.match(stanje, /\(podatak iz 2002\)/)
  assert.doesNotMatch(stanje, /Hrženjak/)
  assert.equal(await izvrsi(`${prozor}.querySelector('.stanje a')`), null)
  await otvori('#banja-luka-maslesa')
  await sacekaj(`${prozor}.querySelector('h2')`, 'drugi spomenik')
  assert.equal(await izvrsi(`${prozor}.querySelector('.stanje a')?.textContent || ''`), '')
})

test('opis položaja i napomena bez geolokacije prikazuju se samo uz približnu lokaciju', async () => {
  await otvori('#kosmaj')
  const redovi = await izvrsi(`(() => {
    const d = document.querySelector('detalji-spomenika'), marker = d.marker, original = marker.spomen
    const prikaz = (priblizno, polozaj) => {
      marker.spomen = {...original, polozaj, priblizno}
      d.prikazi(marker)
      return [...d.shadowRoot.querySelectorAll('.podaci')].filter(p => /škole|geolokacije/.test(p.textContent)).map(p => (p.querySelector('svg') ? '? ' : '') + p.textContent)[0]
    }
    try {
      return [prikaz(false, 'Ispred osnovne škole') ?? null, prikaz(true, 'Ispred osnovne škole'), prikaz(true)]
    } finally {marker.spomen = original; d.prikazi(marker)}
  })()`)
  assert.deepEqual(redovi, [null, 'Ispred osnovne škole (bez geolokacije)', '? Bez geolokacije'])
})

test('posveta prikazuje tekst bez HTML-a i zadržava postojeće wiki linkove', async () => {
  await otvori('#kocani')
  const detalji = "document.querySelector('detalji-spomenika')"
  const prozor = `${detalji}.shadowRoot`
  const red = `[...${prozor}.querySelectorAll('.podaci')].find(p => p.textContent.startsWith('Posvećeno:'))`
  const link = await sacekaj(`${red}?.querySelector('a')?.href`, 'wiki posveta')
  assert.match(link, /wikipedia\.org/)
  const opis = 'Za 52 omladinca strijeljana 23. jula 1944. <b>bez oznaka</b> & drugove.'
  // čita se u istom koraku, jer kasnija dopuna detalja vraća izvornu posvetu
  const izmenjena = await izvrsi(`(() => {
    const d = ${detalji}
    d.marker.spomen.posveta = ${JSON.stringify(opis)}
    d.prikazi(d.marker)
    return {tekst: ${red}.textContent, elemenata: ${red}.querySelectorAll('a, b').length}
  })()`)
  assert.deepEqual(izmenjena, {tekst: `Posvećeno: ${opis}`, elemenata: 0})
  await otvori('#kocani')
  assert.equal(await sacekaj(`${red}?.querySelector('a')?.href`, 'wiki posveta posle opisa'), link)
})

test('posveta povezana u opisu je link u tekstu, bez posebnog reda, a opis se otvara dodirom', async () => {
  await otvori('#kragujevac-sumarice-park')
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  const opis = `${prozor}.querySelector('.opis')`
  const link = await sacekaj(`${opis}?.querySelector('a')?.href`, 'link posvete u opisu')
  assert.match(link, /wikipedia\.org/)
  assert.doesNotMatch(await izvrsi(`${opis}.textContent`), /[[\]]|Q\d/)
  assert.equal(await izvrsi(`[...${prozor}.querySelectorAll('.podaci')].some(p => p.textContent.startsWith('Posvećeno:'))`), false)
  const visine = await izvrsi(`(() => {const o = ${opis}; const pre = o.clientHeight; o.click(); return [pre, o.clientHeight, o.getAttribute('aria-expanded')]})()`)
  assert.ok(visine[1] > visine[0], `opis se ne siri: ${visine}`)
  assert.equal(visine[2], 'true')
})

test('na engleskom naslov i opis stižu iz zasebnih fajlova i dopune već otvoren prozor', async () => {
  await otvori('?jezik=en#kragujevac-sumarice-park')
  const prozor = "document.querySelector('detalji-spomenika').shadowRoot"
  assert.equal(await sacekaj(`${prozor}.querySelector('h2 .ime')?.textContent === 'Interrupted Flight Monument' && 'da'`, 'engleski naziv'), 'da')
  assert.match(await sacekaj(`${prozor}.querySelector('.opis')?.textContent`, 'engleski opis'), /^Dedicated to/)
  await otvori('?jezik=sh#kragujevac-sumarice-park')
  assert.match(await sacekaj(`${prozor}.querySelector('.opis')?.textContent`, 'domaći opis'), /^Posvećeno/)
  assert.notEqual(await izvrsi(`${prozor}.querySelector('h2 .ime').textContent`), 'Interrupted Flight Monument')
})

test('dopuna podataka ne zatvara opis i natpis koje je korisnik otvorio', async () => {
  await otvori('#kragujevac-sumarice-park')
  const d = "document.querySelector('detalji-spomenika')"
  await sacekaj(`${d}.shadowRoot.querySelector('.opis')`, 'opis')
  await izvrsi(`(()=>{const d=${d};d.marker.spomen.natpis='Natpis';d.marker.spomen.opis={sh:'Posvećeno '+'dugom opisu spomenika, '.repeat(40),en:'x'};d.prikazi(d.marker)})()`)
  const otvoreno = `(()=>{const p=${d}.shadowRoot;return [p.querySelector('.opis').getAttribute('aria-expanded'),p.querySelector('.natpis').open]})()`
  await izvrsi(`(()=>{const p=${d}.shadowRoot;p.querySelector('.opis').click();p.querySelector('.natpis').open=true})()`)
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

test('traka se osvezi jednom posle touchpad pokreta i ceka zavrsetak prevlacenja', async () => {
  await otvori()
  // detalji i prevodi stižu posle svih spomenika i sami osveže traku
  await sacekaj(`['godina', 'nazivEn'].every(polje => document.querySelector('polje-pretraga').stavke.some(({spomenik}) => spomenik[polje]))`, 'detalji i prevodi')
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

test('traka prati mapu, važnost i filtere, a prazan predeo je sakriva', async () => {
  await otvori()
  const proveri = async () => izvrsi(`(async () => {
    const {mapa} = await import('./src/klase/mapa.js')
    const {vaznostSpomenika} = await import('./src/utils/vaznost.js')
    const s = document.querySelector('nav-slajder')
    const stavke = document.querySelector('polje-pretraga').filtrirano
    const prikazane = s.slike.map(f => stavke.find(x => x.dajSliku === f))
    return {broj: prikazane.length, skrivene: s.style.display === 'none',
      sveUOkviru: prikazane.every(x => x && mapa.getBounds().contains(x.marker.dajPoziciju())),
      potpune: prikazane.length === stavke.filter(x => x.dajSliku && mapa.getBounds().contains(x.marker.dajPoziciju())).length,
      poredjane: prikazane.every((x,i) => !i || vaznostSpomenika(prikazane[i-1].spomenik) <= vaznostSpomenika(x.spomenik)),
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
  assert.ok(mostar.ids.includes('mostar-partisan-cemetery'))
  assert.ok(!mostar.ids.some(id => beograd.ids.includes(id)))
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([40,14],15,{animate:false}))")
  await sacekajTraku()
  const prazno = await proveri()
  assert.equal(prazno.broj, 0)
  assert.ok(prazno.skrivene)
})

test('gde nema mesta ostaje vazniji spomenik, a izbliza se vide svi', async () => {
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
  assert.equal((await skriveni(15)).broj, 0, 'izbliza se vide svi')
  try {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false})
    const racunar = await skriveni(12)
    assert.ok(racunar.broj > 0 && racunar.broj < racunar.ukupno, 'računar')
    assert.equal((await skriveni(15)).broj, 0, 'računar izbliza')
  } finally {
    await pregledac.send('Emulation.setDeviceMetricsOverride', {width: 390, height: 844, deviceScaleFactor: 2, mobile: true})
  }
})

test('na telefonu se prikazane ikonice ne dodiruju i svaka stoji na svom mestu', async () => {
  await otvori()
  const {broj, preklopljeni, pomereni} = await izvrsi(`import('./src/klase/mapa.js').then(({mapa, zumPribliznih}) => {
    const sve = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
    const preklopljeni = [], pomereni = []
    let broj = 0
    for (let zum = 7; zum < 15; zum++) {
      mapa.setView([44.8, 20.46], zum, {animate: false})
      const vidljivi = sve.filter(m => m.oznakaNaMapi?.getElement() && (!m.spomen.priblizno || zum < zumPribliznih)).map(m => ({m, o: m.okvirNaEkranu(zum)}))
      broj += vidljivi.length
      vidljivi.forEach(({m, o: a}, i) => {
        if (!m.oznakaNaMapi.getLatLng().equals(m.dajPoziciju()) || m.pomakNa(zum, false).some(Boolean)) pomereni.push(m.spomen.id)
        vidljivi.slice(i + 1).forEach(({m: n, o: b}) => {
          if (a.desno > b.levo && a.levo < b.desno && a.dole > b.gore && a.gore < b.dole) preklopljeni.push([zum, m.spomen.id, n.spomen.id].join(' '))
        })
      })
    }
    return {broj, preklopljeni, pomereni}
  })`)
  assert.ok(broj > 0)
  assert.deepEqual(preklopljeni, [])
  assert.deepEqual(pomereni, [])
})

test('spomenik koji se jednom pojavi ne nestaje kad se mapa približi', async () => {
  await otvori()
  const nestali = await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const sve = document.querySelector('polje-pretraga').filtrirano.map(({marker}) => marker)
    const nestali = []
    // kod ovih približnih se pri uvećanju pojavi tačan sused, pa im oduzme mesto
    const priblizni = ['postira-bista-vladimira-nazora', 'jalovik-bista-dragoljuba-jovicica-u-rodnom-mestu', 'josanica-bista-jovana-serbanovica', 'visnjevac-bista-ilije-lubarde']
    const mesta = sve.filter(m => priblizni.includes(m.spomen.id)).map(m => m.dajPoziciju())
    ;[[44.879, 18.797], [44.81, 20.46], [41.99, 21.43], ...mesta].forEach(mesto => {
      let ranije = []
      for (let zum = 7; zum <= 16; zum++) {
        mapa.setView(mesto, zum, {animate: false})
        const vidljivi = new Set(sve.filter(m => m.oznakaNaMapi?.getElement()))
        ranije.forEach(m => mapa.getBounds().contains(m.dajPoziciju()) && !vidljivi.has(m) && nestali.push(zum + ' ' + m.spomen.id))
        ranije = [...vidljivi]
      }
    })
    return nestali
  })`)
  assert.deepEqual(nestali, [])
})

const dodirni = async tacke => {
  await pregledac.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: tacke})
  await pregledac.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []})
}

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
  await otvori('#mostar-partisan-cemetery')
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
  await otvori('#mostar-partisan-cemetery')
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
  assert.equal(await izvrsi("document.querySelector('panel-filteri').shadowRoot.querySelector('#prikazi').textContent"), 'Prikaži 1 spomenik')
  await izvrsi("document.querySelector('panel-filteri').zatvori()")
})

test('filter po vrsti prima više vrsta odjednom, a na početku je svaka uključena', async () => {
  await otvori()
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const filteri = "document.querySelector('panel-filteri')"
  const izbor = `${filteri}.izborVrsta`
  const dodirni = vrsta => izvrsi(`${izbor}.shadowRoot.querySelector('[data-opcija="${vrsta}"]').click()`)
  const prikazane = () => izvrsi("[...new Set(document.querySelector('polje-pretraga').filtrirano.map(s => s.spomenik.vrsta))].sort()")
  const tekst = () => izvrsi(`${izbor}.dugme.querySelector('.tekst').textContent`)
  assert.deepEqual(await izvrsi(`[...${izbor}.shadowRoot.querySelectorAll('li')].map(o => o.getAttribute('aria-selected'))`), nivoiVaznosti.map(() => 'true'))
  assert.equal(await izvrsi(`${filteri}.brojAktivnih()`), 0)
  const sve = await prikazane()
  await izvrsi(`${izbor}.dugme.click()`)
  await dodirni('statua')
  const statue = await izvrsi("document.querySelector('polje-pretraga').filtrirano.map(s => s.spomenik).filter(s => s.vrsta === 'statua').map(s => s.istaknut === true)")
  assert.ok(statue.every(Boolean), 'ostaju samo istaknute statue, jer pripadaju i istaknutima')
  assert.equal(await izvrsi(`${filteri}.brojAktivnih()`), 1)
  await izaberiVrste('panel-filteri', ['statua', 'bista'])
  assert.deepEqual(await prikazane(), ['bista', 'statua'])
  assert.equal(await tekst(), 'Statua, Bista')
  assert.equal(await izvrsi(`${izbor}.spisak.hidden`), false, 'spisak ostaje otvoren za sledeći izbor')
  await dodirni('statua')
  assert.deepEqual(await prikazane(), ['bista'])
  await dodirni('bista')
  assert.deepEqual(await prikazane(), [], 'bez izabrane vrste nema spomenika')
  assert.equal(await tekst(), 'Nijedna vrsta')
  await izvrsi(`${filteri}.panel.querySelector('#ponisti').click()`)
  assert.deepEqual(await prikazane(), sve)
  await dodirni('bista')
  await izvrsi(`${filteri}.panel.querySelector('header').click()`)
  assert.equal(await izvrsi(`${izbor}.spisak.hidden`), true, 'dodir pored zatvara spisak')
  await izvrsi(`${filteri}.panel.querySelector('#prikazi').click()`)
  assert.ok(Number(await sacekaj(BROJ, 'broj posle filtera')) > 0)
})

test('filter po državi prima više država, a grupe se uključuju jednim dodirom', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const filteri = "document.querySelector('panel-filteri')"
  const izbor = `${filteri}.izborDrzava`
  const dodirni = red => izvrsi(`${izbor}.shadowRoot.querySelector('${red}').click()`)
  const drzave = () => izvrsi("[...new Set(document.querySelector('polje-pretraga').filtrirano.map(s => s.spomenik.drzava))].sort()")
  const tekst = () => izvrsi(`${izbor}.dugme.querySelector('.tekst').textContent`)
  const aktivnih = () => izvrsi(`${filteri}.brojAktivnih()`)
  const jugoslavija = ['Bosnia and Herzegovina', 'Croatia', 'Kosovo', 'Macedonia', 'Montenegro', 'Serbia', 'Slovenia']
  const sve = await izvrsi(`[...new Set(${filteri}.osnova.map(s => s.spomenik.drzava))].sort()`)
  assert.deepEqual(await drzave(), sve, 'svaka država iz podataka je na spisku i uključena')
  assert.deepEqual([await tekst(), await aktivnih()], ['Jugoslavija, Okolne države', 0])

  await izvrsi(`${izbor}.dugme.click()`)
  await dodirni('[data-grupa="1"]')
  assert.deepEqual(await drzave(), jugoslavija)
  assert.deepEqual([await tekst(), await aktivnih()], ['Jugoslavija', 1])
  await dodirni('[data-grupa="0"]')
  assert.deepEqual([await drzave(), await tekst()], [[], 'Nijedna država'])
  await dodirni('[data-opcija="Slovenia"]')
  await dodirni('[data-opcija="Italy"]')
  assert.deepEqual(await drzave(), ['Italy', 'Slovenia'])
  assert.deepEqual([await tekst(), await aktivnih()], ['Slovenija, Italija', 1])
  assert.equal(await izvrsi(`${izbor}.shadowRoot.querySelector('[data-grupa="0"]').classList.contains('delimicno')`), true)
  assert.equal(await izvrsi(`${izbor}.spisak.hidden`), false, 'spisak ostaje otvoren za sledeći izbor')
  await dodirni('[data-grupa="0"]')
  assert.deepEqual(await drzave(), [...jugoslavija, 'Italy'].sort(), 'delimična grupa se dopunjava')
  await izvrsi(`${filteri}.panel.querySelector('#ponisti').click()`)
  assert.deepEqual(await drzave(), sve)
})

test('isključivanje bilo koje opcije filtera samo sklanja spomenike sa mape', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const {visak, sklonjeno} = await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const pretraga = document.querySelector('polje-pretraga')
    const {filteri} = pretraga
    const vidljivi = () => new Set(pretraga.stavke.filter(({marker}) => mapa.hasLayer(marker.element)).map(({spomenik}) => spomenik.id))
    const pocetno = Object.fromEntries(Object.entries(filteri.izbor).map(([grupa, opcije]) => [grupa, [...opcije]]))
    const visak = []
    let sklonjeno = 0
    for (const zum of [7, 9, 11, 12, 13, 15]) {
      mapa.setView([44.8, 17.2], zum, {animate: false})
      const pre = vidljivi()
      for (const [grupa, opcije] of Object.entries(pocetno)) for (const opcija of opcije) {
        if (opcija === 'tacna') continue // tada korisnik traži samo približne, pa se vide i izdaleka
        filteri.obrni(grupa, opcija)
        const posle = vidljivi()
        const novi = [...posle].filter(id => !pre.has(id))
        if (novi.length) visak.push([zum, grupa, opcija, novi.length])
        sklonjeno += pre.size - posle.size
        filteri.obrni(grupa, opcija)
      }
    }
    return {visak, sklonjeno}
  })`)
  assert.deepEqual(visak, [])
  assert.ok(sklonjeno > 0)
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

test('filter po lokaciji prikazuje samo približne i izdaleka, a one bez lokacije kod njihovog naselja', async () => {
  await otvori()
  await sacekaj("document.documentElement.dataset.podaci==='svi'", 'svi spomenici')
  const pretraga = "document.querySelector('polje-pretraga')"
  await izvrsi(`${pretraga}.querySelector('.dugme-filteri').click()`)
  await sacekaj(`${pretraga}.bezLokacije.length > 0`, 'spomenici bez lokacije')
  const cip = opcija => `${pretraga}.filteri.sadrzaj.querySelector('.cip[data-grupa="lokacija"][data-opcija="${opcija}"]')`
  assert.deepEqual(await izvrsi(`['tacna', 'priblizna', 'bez'].map(o => ${pretraga}.filteri.izbor.lokacija.has(o))`), [true, true, false])
  assert.equal(await izvrsi(`${pretraga}.rezultat.hidden`), true)
  const naMapi = uslov => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) =>
    [...${pretraga}.stavke, ...${pretraga}.bezLokacije].filter(({marker, spomenik}) => mapa.hasLayer(marker.element) && (${uslov})).length)`)
  assert.equal(await naMapi('spomenik.bezLokacije'), 0)

  // uz početni izbor se odmah pojavljuju, a ne istiskuju one koji su već na mapi
  const ranije = await naMapi('!spomenik.bezLokacije')
  await izvrsi(`${cip('bez')}.click()`)
  assert.ok(await naMapi('spomenik.bezLokacije') > 0)
  assert.equal(await naMapi('!spomenik.bezLokacije'), ranije)
  assert.equal(await izvrsi(`${pretraga}.rezultat.hidden`), false)
  await izvrsi(`${cip('bez')}.click()`)

  await izvrsi(`${cip('tacna')}.click()`)
  assert.deepEqual(await izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const vidljivi = ${pretraga}.stavke.filter(({marker}) => mapa.hasLayer(marker.element))
    return [vidljivi.length > 0, vidljivi.every(({spomenik}) => spomenik.priblizno), vidljivi.some(({marker}) => mapa.getZoom() < marker.najmanjiZum)]
  })`), [true, true, true])

  await izvrsi(`${cip('bez')}.click(); ${cip('priblizna')}.click()`)
  const ukupno = await izvrsi(`fetch('data/van-mape/bez_lokacije.json').then(o => o.json()).then(s => s.length)`)
  assert.equal(await izvrsi(`${pretraga}.bezLokacije.length`), ukupno)
  await izaberiVrste('panel-filteri', ['statua', 'spomenik'])
  const ocekivano = await izvrsi(`${pretraga}.bezLokacije.filter(({spomenik: s}) => ['statua', 'spomenik'].includes(s.vrsta)).length`)
  assert.ok(ocekivano > 0 && ocekivano < ukupno)
  await izvrsi(`${pretraga}.filteri.panel.querySelector('#prikazi').click()`)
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
  assert.deepEqual(await izvrsi(`(({textContent}, dugme) => [/bez geolokacije/i.test(textContent), dugme])(
    document.querySelector('detalji-spomenika').panel, document.querySelector('detalji-spomenika').panel.querySelector('#ruta'))`), [true, null])
  await izvrsi(`${pretraga}.rezultat.querySelector('.obrisi').click()`)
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
  const taster = key => izvrsi(`${izbor}.shadowRoot.activeElement.dispatchEvent(new KeyboardEvent('keydown', {key: '${key}', bubbles: true, composed: true, cancelable: true}))`)
  await izvrsi(`${izbor}.dugme.click()`)
  await taster(' ')
  await taster('ArrowDown')
  await taster('Enter')
  assert.deepEqual(await izvrsi(`${izbor}.izabrane`), nivoiVaznosti.slice(2))
  await taster('Escape')
  assert.deepEqual(await izvrsi(`[${izbor}.spisak.hidden, ${filteri}.panel.hidden, ${izbor}.shadowRoot.activeElement === ${izbor}.dugme]`), [true, false, true])
})

test('yu i post-yu su na početku uključeni, a isključen period se sakriva', async () => {
  await otvori()
  const pretraga = "document.querySelector('polje-pretraga')"
  await sacekaj(`${pretraga}.stavke?.some(x => x.spomenik.id === 'banja-luka-spomenik-topola-uzasa' && x.spomenik.godina)`, 'detalji spomenika')
  const uRezultatu = id => `${pretraga}.filteri.uRezultatu(${pretraga}.stavke.find(x => x.spomenik.id === '${id}').spomenik)`
  await izvrsi(`${pretraga}.filteri.otvori()`)
  const cip = opcija => `${pretraga}.filteri.sadrzaj.querySelector('.cip[data-grupa="period"][data-opcija="${opcija}"]')`
  const stanje = () => izvrsi(`[${uRezultatu('banja-luka-spomenik-topola-uzasa')}, ${uRezultatu('kozara')},
    [...${pretraga}.filteri.sadrzaj.querySelectorAll('.cip[data-grupa="period"][aria-pressed="true"]')].map(c => c.dataset.opcija).join()]`)
  const bezGodine = () => izvrsi(`${pretraga}.stavke.some(x => !x.spomenik.godina && ${pretraga}.filteri.uRezultatu(x.spomenik))`)
  const aktivnih = () => izvrsi(`${pretraga}.filteri.brojAktivnih()`)
  assert.deepEqual([await stanje(), await bezGodine(), await aktivnih()], [[true, true, 'yu,postYu'], true, 0])
  await izvrsi(`${cip('yu')}.click()`)
  assert.deepEqual([await stanje(), await bezGodine(), await aktivnih()], [[true, false, 'postYu'], false, 1])
  await izvrsi(`${cip('yu')}.click(); ${cip('postYu')}.click()`)
  assert.deepEqual([await stanje(), await bezGodine()], [[false, true, 'yu'], true])
})

test('dugmad u prozoru spomenika staju u jedan red i na najužem telefonu', async () => {
  const dugme = "document.querySelector('detalji-spomenika').shadowRoot.querySelector('#ruta')"
  const redova = () => izvrsi(`new Set([...${dugme}.parentElement.children].map(d => Math.round(d.getBoundingClientRect().top))).size`)
  try {
    for (const jezik of ['sh', 'en']) {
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

test('spomenik dodat u rutu daje Google link', async () => {
  await otvori('#banja-luka-maslesa')
  await sacekaj("document.querySelector('detalji-spomenika').shadowRoot.querySelector('#ruta')", 'dugme za rutu')
  await izvrsi("document.querySelector('detalji-spomenika').shadowRoot.querySelector('#ruta').click()")
  const link = await sacekaj("[...document.querySelectorAll('*')].find(e => e.shadowRoot?.querySelector('#google'))?.shadowRoot.querySelector('#google').href", 'Google link')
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
  assert.match(dopuna.searchParams.get('body'), /https:\/\/www.google.com\/maps\?q=\d/)
})

test('približna lokacija ima upitnik preko ikonice i istu oznaku u legendi', async () => {
  await otvori('#kikinda-sumica-spomenik-nob')
  const detalji = "document.querySelector('detalji-spomenika').shadowRoot"
  await sacekaj(`${detalji}.querySelector('.podaci')?.textContent.toLowerCase().includes('bez geolokacije')`, 'napomena o približnoj lokaciji')
  assert.ok(await izvrsi("document.querySelector('.priblizna-lokacija.izabran img').getBoundingClientRect().height") > 20)
  const slika = await izvrsi("document.querySelector('.priblizna-lokacija.izabran .oznaka-priblizno').getAttribute('src')")
  assert.equal(await izvrsi("document.querySelector('.priblizna-lokacija.izabran .oznaka-priblizno').getBoundingClientRect().width"), 8)
  assert.ok(await izvrsi(`(() => {
    const el = document.querySelector('.priblizna-lokacija.izabran')
    const ikonica = el.querySelector('img').getBoundingClientRect()
    const oznaka = el.querySelector('.oznaka-priblizno').getBoundingClientRect()
    return oznaka.top < ikonica.bottom && oznaka.bottom <= ikonica.bottom && oznaka.left >= ikonica.left && oznaka.right <= ikonica.right
  })()`))
  await izvrsi("import('./src/klase/mapa.js').then(({mapa, zumSvih}) => void mapa.setView(document.querySelector('detalji-spomenika').marker.dajPoziciju(), zumSvih, {animate: false}))")
  await izvrsi(`${detalji}.querySelector('#zatvori').click()`)
  await izvrsi("document.querySelector('.priblizna-lokacija').click()")
  await sacekaj(`${detalji}.querySelector('.podaci')?.textContent.toLowerCase().includes('bez geolokacije') && !${detalji}.querySelector('#panel').hidden`, 'otvaranje tačke')
  await izvrsi(`${detalji}.querySelector('#zatvori').click()`)
  const legenda = "document.querySelector('dugme-legenda').shadowRoot"
  await izvrsi(`${legenda}.querySelector('#dugme').click()`)
  assert.ok(await izvrsi(`[...${legenda}.querySelectorAll('img')].some(img => img.getAttribute('src') === ${JSON.stringify(slika)})`))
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
    const rezultat = await izvrsi(`import('./src/klase/mapa.js').then(({mapa, zumPribliznih}) => {
      const marker = document.querySelector('detalji-spomenika').marker
      mapa.setView(marker.dajPoziciju(), ${zum}, {animate: false})
      const tacni = marker.element.getElement().getBoundingClientRect()
      const priblizni = [...document.querySelectorAll('.priblizna-lokacija')]
      return {
        broj: priblizni.length,
        sviVidljivi: mapa.getZoom() >= zumPribliznih,
        preklapanja: priblizni.filter(el => {
          const r = el.getBoundingClientRect(), oznaka = el.querySelector('.oznaka-priblizno').getBoundingClientRect()
          return r.left < tacni.right && r.right > tacni.left && r.top < tacni.bottom && Math.max(r.bottom, oznaka.bottom) > tacni.top
        }).length,
      }
    })`)
    if (rezultat.sviVidljivi) assert.ok(rezultat.broj >= 3, `približnih na zumu ${zum}: ${rezultat.broj}`)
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
  const provera = await izvrsi(`Promise.all([import('./src/klase/mapa.js'), Promise.all(['data/spomenici-istaknuti.json', 'data/spomenici-ostali.json'].map(f => fetch(f).then(r => r.json()))).then(d => d.flat()), import('./src/utils/ruta.js')]).then(([{mapa}, spomenici, {dajRutu}]) => {
    const dno = ${ruta}.querySelector('#dugme').getBoundingClientRect().top - 20
    return spomenici.filter(s => dajRutu().includes(s.id)).map(s => {
      const p = mapa.latLngToContainerPoint(s.koordinate)
      return p.x >= 29 && p.x <= innerWidth - 29 && p.y >= 79 && p.y <= dno + 1
    })
  })`)
  assert.ok(provera.length > 1)
  assert.ok(provera.every(Boolean))
})

test('svaka stanica ima direktnu navigaciju nezavisnu od cele ture', async () => {
  await otvori()
  const ruta = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi(`${ruta}.querySelector('#dugme').click();${ruta}.querySelector('[data-kartica="ture"]').click()`)
  await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime').textContent === 'Niš u NOB').querySelector('button').click()`)
  const podaci = await izvrsi(`Promise.all([Promise.all(['data/spomenici-istaknuti.json', 'data/spomenici-ostali.json'].map(f => fetch(f).then(r => r.json()))).then(d => d.flat()), import('./src/utils/ruta.js')]).then(([spomenici, {dajRutu}]) => {
    const ids = dajRutu()
    return ids.map(id => spomenici.find(s => s.id === id))
  })`)
  const linkovi = await izvrsi(`[...${ruta}.querySelectorAll('#stanice .navigacija')].map(a => ({href:a.href, label:a.getAttribute('aria-label'),target:a.target}))`)
  assert.ok(linkovi.length > 3)
  assert.equal(linkovi.length, podaci.length)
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
  const opcije = await izvrsi(`[...${izbor}.shadowRoot.querySelectorAll('li')].map(o=>({value:o.dataset.opcija,label:o.textContent,znak:Boolean(o.querySelector('img'))}))`)
  assert.ok(opcije.every(o => o.znak), 'svaka opcija ima znak sa mape')
  assert.deepEqual(opcije.map(o => o.value), nivoiVaznosti)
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
  assert.ok(imena.includes('Beograd u NOB'), 'tura sa dovoljnim brojem stanica se nudi')
  assert.ok(await izvrsi(`[...${ruta}.querySelectorAll('#spisak-tura .opis')].every(o=>parseInt(o.textContent)>=3)`))
  // tura sa stalnim izborom stoji iznad izbora vrsta i on je ne menja
  const stalna = () => izvrsi(`[...${ruta}.querySelectorAll('#stalne-ture li')].map(li=>[li.querySelector('.ime').textContent,li.querySelector('.opis').textContent])`)
  const jugoslavija = [['Jugoslavija u NOB', 'Remek-dela jugoslovenskog brutalizma']]
  assert.deepEqual(await stalna(), jugoslavija)
  assert.ok(await izvrsi(`${ruta}.querySelector('#stalne-ture').getBoundingClientRect().bottom <= ${ruta}.querySelector('#vrste-ture').getBoundingClientRect().top`))
  const slike = selektor => izvrsi(`[...${ruta}.querySelectorAll('${selektor} img')].map(i=>i.getAttribute('src'))`)
  const prvaSlika = 'slike/male/1st-avnoj-session-museum.webp'
  assert.ok((await slike('#spisak-tura')).includes(prvaSlika), 'tura po državi zadržava sliku svog prvog spomenika')
  assert.ok(!(await slike('#stalne-ture')).includes(prvaSlika))
  await izaberiVrste('planer-rute', [])
  assert.deepEqual(await stalna(), jugoslavija)
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#spisak-tura li').length`), 0)
  await izaberiVrste('planer-rute', nivoiVaznosti)
  await izaberi('Beograd u NOB')
  const svi = await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")
  assert.ok(svi.length > 10, 'sve stanice, uključujući one posle desete')
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), svi.length)
  await izaberiVrste('planer-rute', ['istaknut'])
  const istaknuti = await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")
  assert.ok(istaknuti.length > 0 && istaknuti.length < svi.length)
  assert.ok(istaknuti.every(id => svi.includes(id)))
  assert.ok(await izvrsi(`import('./src/utils/ruta.js').then(m=>m.dajRutu().every(id=>document.querySelector('planer-rute').stavke.get(id).spomenik.istaknut===true))`))
  await otvori()
  assert.deepEqual(await izvrsi("document.querySelector('planer-rute').izborVrsta.izabrane"), ['istaknut'])
  assert.deepEqual(new Set(await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")), new Set(istaknuti))
  await izaberiVrste('planer-rute', nivoiVaznosti)
  // Prava gradska tura može dobiti istaknut spomenik dopunom baze.
  await izvrsi(`(() => {
    const r = document.querySelector('planer-rute')
    const ids = ${JSON.stringify(svi.slice(0, 3))}
    const stavke = ids.map(id => {
      const stavka = r.stavke.get(id)
      return {...stavka, spomenik: {...stavka.spomenik, istaknut: false, vrsta: 'spomen-ploca', drzava: 'Serbia'}}
    })
    r.postavi(stavke, [{id: 'test-prazna-tura', naziv: {sh: 'Probna tura', en: 'Test tour'}, oblast: {drzave: ['Serbia']}}])
  })()`)
  await izaberi('Probna tura')
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), 3)
  await izaberiVrste('planer-rute', ['istaknut'])
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), 0)
  assert.deepEqual(await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())"), [])
  assert.equal(await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajTuruId())"), 'test-prazna-tura')
  assert.equal(await izvrsi(`${ruta}.querySelector('#prazna').hidden`), false)
  assert.equal(await izvrsi(`${ruta}.querySelector('#vrste-ture').hidden`), false)
  await izaberiVrste('planer-rute', nivoiVaznosti)
  assert.equal(await izvrsi(`${ruta}.querySelectorAll('#stanice li').length`), 3)
  await izvrsi("import('./src/utils/ruta.js').then(m=>m.ukloniIzRute(m.dajRutu()[0]))")
  const rucna = await izvrsi("import('./src/utils/ruta.js').then(m=>m.dajRutu())")
  await izaberiVrste('planer-rute', ['istaknut'])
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

  await izvrsi("document.querySelector('polje-pretraga').filteri.izaberi('tip', 'spomen-ploca')")
  assert.ok((await stanje()).van > 0, 'filter prikazuje svoje rezultate i uz turu')
  await izvrsi("document.querySelector('polje-pretraga').ponisti()")
  assert.equal((await stanje()).van, 0)

  await izvrsi(`${planer}.querySelector('#isprazni').click()`)
  assert.deepEqual(await stanje(), pre, 'posle uklanjanja rute sve se vraća')
})

test('aplikacija se otvara na sačuvanoj turi, a link na spomenik ima prednost', async () => {
  await otvori()
  const planer = "document.querySelector('planer-rute').shadowRoot"
  await izvrsi(`${planer}.querySelector('#dugme').click()`)
  await izvrsi(`[...${planer}.querySelectorAll('#spisak-tura li')].find(li => li.querySelector('.ime').textContent === 'Primorska u NOB').querySelector('button').click()`)
  await otvori()
  const stanje = () => izvrsi(`import('./src/klase/mapa.js').then(({mapa}) => {
    const stanice = document.querySelector('planer-rute').stanice()
    return {stanica: stanice.length, naEkranu: stanice.filter(({marker}) => mapa.getBounds().contains(marker.dajPoziciju())).length}
  })`)
  const sacuvana = await stanje()
  assert.ok(sacuvana.stanica > 0)
  assert.equal(sacuvana.naEkranu, sacuvana.stanica)
  await otvori('#mostar-partisan-cemetery')
  assert.equal((await stanje()).naEkranu, 0)
  assert.equal(await izvrsi("document.querySelector('detalji-spomenika').marker.spomen.id"), 'mostar-partisan-cemetery')
  await izvrsi("import('./src/utils/ruta.js').then(m => m.postaviRutu([]))")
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

  await izvrsi("document.querySelector('planer-rute').stanice()[0].marker.otvoriProzor()")
  assert.ok(!(await stanje()).hash.startsWith('#tura='), 'otvoren spomenik ima svoj link')
  await izvrsi("document.querySelector('detalji-spomenika').sakrij()")
  assert.equal((await stanje()).hash, `#tura=${drina}`)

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
    await jezikPregledaca('en-US,hr')
    await otvori()
    assert.equal(await izvrsi('document.documentElement.lang'), 'sh')
  } finally {
    await jezikPregledaca('sr')
    await izvrsi("localStorage.removeItem('spomenici-jezik')")
  }
})

test('izbor autora pretragom i tastaturom sužava rezultate, a poništavanje vraća početni izbor', async () => {
  await otvori()
  const filteri = "document.querySelector('panel-filteri')"
  const root = `${filteri}.shadowRoot`
  const polje = `${root}.querySelector('button.polje[data-grupa="autor"]')`
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  const pocetniBroj = Number(await izvrsi(`${root}.querySelector('#prikazi').textContent.match(/\\d+/)[0]`))
  await izvrsi(`${polje}.click()`)
  const input = `${root}.querySelector('.spisak input')`
  await izvrsi(`(() => { const p=${input};p.focus();p.value='ВОЈИН БАКИЋ';p.dispatchEvent(new Event('input',{bubbles:true})) })()`)
  assert.deepEqual(await izvrsi(`[...${root}.querySelectorAll('[role="option"]:not([hidden])')].map(o=>o.dataset.opcija)`), ['Vojin Bakić'])
  await izvrsi(`${input}.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))`)
  assert.match(await izvrsi(`${polje}.textContent`), /Vojin Bakić/)
  assert.equal(await izvrsi(`${polje}.getAttribute('aria-expanded')`), 'false')
  assert.equal(await izvrsi(`${root}.activeElement === ${polje}`), true)
  const suzen = Number(await izvrsi(`${root}.querySelector('#prikazi').textContent.match(/\\d+/)[0]`))
  assert.ok(suzen > 0 && suzen < pocetniBroj)
  await izvrsi(`${root}.querySelector('#prikazi').click()`)
  assert.equal(Number(await sacekaj(BROJ, 'broj posle izbora autora')), suzen)
  await izvrsi("document.querySelector('polje-pretraga .dugme-filteri').click()")
  await izvrsi(`${polje}.click()`)
  await izvrsi(`${input}.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))`)
  assert.equal(await izvrsi(`${polje}.getAttribute('aria-expanded')`), 'false')
  assert.equal(await izvrsi(`${root}.activeElement === ${polje}`), true)
  await izvrsi(`${root}.querySelector('#ponisti').click()`)
  assert.equal(Number(await izvrsi(`${root}.querySelector('#prikazi').textContent.match(/\\d+/)[0]`)), pocetniBroj)
  assert.equal(await izvrsi(`${filteri}.brojAktivnih()`), 0)
})

test('lista želja i posećeni spomenici pamte se posle ponovnog otvaranja i mogu se ukloniti', async () => {
  const id = 'mostar-partisan-cemetery'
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
  await otvori('#mostar-partisan-cemetery')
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
        umetnutihElemenata:naslov.querySelectorAll('img').length+natpis.children.length+autor.querySelectorAll(':not(svg, svg *)').length}
    } finally {marker.spomen=original;d.prikazi(marker)}
  })()`)
  assert.equal(rezultat.natpis, rezultat.tekst)
  assert.ok(rezultat.autor.endsWith(rezultat.tekst))
  assert.ok(rezultat.naslov.includes(rezultat.tekst))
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
    await sacekaj("document.querySelector('detalji-spomenika').marker?.spomen.id === 'mostar-partisan-cemetery'", 'otvoren najbliži spomenik')
    // otvoren panel U blizini se zatvara kad se otvori drugi panel ili spomenik, i obrnuto
    const planer = "document.querySelector('planer-rute')"
    await izvrsi(`${najblizi}.querySelector('#dugme').click()`)
    assert.equal(await izvrsi("document.querySelector('detalji-spomenika').marker"), null)
    await izvrsi(`${planer}.dugme.click()`)
    assert.equal(await izvrsi(`${najblizi}.querySelector('#panel').hidden`), true)
    await izvrsi(`${najblizi}.querySelector('#dugme').click()`)
    assert.equal(await izvrsi(`${planer}.panel.hidden`), true)
    await izvrsi(`${najblizi}.querySelector('#dugme').click()`)
    await izvrsi(`${planer}.stavke.get('mostar-partisan-cemetery').marker.otvoriProzor()`)
    assert.equal(await izvrsi(`${najblizi}.querySelector('#panel').hidden`), true)
  } finally {
    await pregledac.send('Emulation.clearGeolocationOverride')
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
      p.filteri.panel.querySelector('#prikazi').click()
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
  await izvrsi(`(() => { const p = document.querySelector('polje-pretraga input'); p.value = 'en'; p.dispatchEvent(new Event('input', {bubbles: true})) })()`)
  const pronadjeno = Number(await sacekaj(BROJ, 'broj pronađenih'))
  const nacrtani = () => izvrsi(SLIKE_MARKERA)
  const izdaleka = await nacrtani()
  assert.ok(pronadjeno > 1000, `pronađeno ${pronadjeno}`)
  assert.ok(izdaleka.length > 0 && izdaleka.length <= 100, `nacrtano ${izdaleka.length}`)
  assert.ok(!izdaleka.some(src => src.includes('spomen-ploca')), 'ploče ne potiskuju važnije spomenike')
  await izvrsi("import('./src/klase/mapa.js').then(({mapa}) => void mapa.setView([44.81, 20.46], 14, {animate: false}))")
  assert.ok((await nacrtani()).some(src => src.includes('spomen-ploca')), 'izbliza se vide i ploče')
})

test('prvi GPS signal okreće gotovu turu ka korisniku, a ručno uređenu rutu ne dira', async () => {
  const stanice = ['banja-luka-maslesa', 'mostar-partisan-cemetery', 'podgorica-tito']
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
  assert.ok(await izvrsi("(p => p.filtrirano.every(stavka => p.tekst(stavka).includes('kozar')))(document.querySelector('polje-pretraga'))"))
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
const uObjavljenoj = async () => {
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

test('spomenici se prikazuju i kada autori nisu učitani', async () => {
  const {send, slusaj} = pregledac
  let aktivno = true
  slusaj(m => {
    if (aktivno && m.method === 'Fetch.requestPaused')
      send('Fetch.fulfillRequest', {requestId: m.params.requestId, responseCode: 500, body: ''})
  })
  await send('Network.enable')
  await send('Network.setBypassServiceWorker', {bypass: true})
  await send('Fetch.enable', {patterns: [{urlPattern: '*data/autori.json'}]})
  try {
    await otvori()
    await izvrsi(`document.querySelector('polje-pretraga input').value = 'Tjentište'; document.querySelector('polje-pretraga input').dispatchEvent(new Event('input', {bubbles: true}))`)
    assert.ok(Number(await sacekaj(BROJ, 'broj pronađenih')) > 0)
  } finally {
    aktivno = false
    await send('Fetch.disable')
    await send('Network.setBypassServiceWorker', {bypass: false})
  }
})

test('zadrzani autori, posvete i ture ne blokiraju mapu i naknadno dopune otvorene detalje', async () => {
  const {send, slusaj} = pregledac
  const zaustavljeni = []
  let aktivno = true
  slusaj(m => {
    if (aktivno && m.method === 'Fetch.requestPaused') zaustavljeni.push(m.params)
  })
  await send('Network.setBypassServiceWorker', {bypass: true})
  await send('Fetch.enable', {patterns: ['autori', 'posvete', 'ture'].map(ime => ({urlPattern: `*data/${ime}.json`}))})
  try {
    await otvori('#mostar-partisan-cemetery')
    assert.ok(zaustavljeni.length >= 3)
    assert.equal(await izvrsi(`Object.keys(document.querySelector('detalji-spomenika').autori).length`), 0)
    await izvrsi(`(()=>{const d=document.querySelector('detalji-spomenika');d.prikazi(d.marker,true)})()`)
    for (const {requestId, request} of zaustavljeni) {
      const ime = new URL(request.url).pathname.split('/').at(-1)
      const body = readFileSync(new URL('../../data/' + ime, import.meta.url)).toString('base64')
      await send('Fetch.fulfillRequest', {requestId, responseCode: 200,
        responseHeaders: [{name: 'Content-Type', value: 'application/json'}], body})
    }
    await sacekaj(`(()=>{const d=document.querySelector('detalji-spomenika');return Object.keys(d.autori).length>0 && Object.keys(d.posvete).length>0 && document.querySelector('planer-rute').definicije.length>0 && !!d.shadowRoot.querySelector('.podaci a')})()`, 'naknadno ucitani dodaci')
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

test('paneli dobijaju fokus, Escape ih zatvara i vraca fokus na dugme', async () => {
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
  await otvori('#mostar-partisan-cemetery')
  await sacekaj(`(()=>{const d=document.querySelector('detalji-spomenika');return d.shadowRoot.activeElement===d.panel && !!d.panel.getAttribute('aria-label')})()`, 'fokus detalja')
  await pregledac.send('Input.dispatchKeyEvent', {type:'keyDown', key:'Escape', code:'Escape'})
  await pregledac.send('Input.dispatchKeyEvent', {type:'keyUp', key:'Escape', code:'Escape'})
  assert.equal(await izvrsi(`document.querySelector('detalji-spomenika').panel.hidden`), true)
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
    assert.equal(await izvrsi(`document.querySelector('polje-pretraga input').disabled`), false, 'bez ostalih pretražuju se istaknuti')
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

test('neproveren link autora ili posvete se prikazuje samo kao tekst', async () => {
  await otvori('#mostar-partisan-cemetery')
  const rezultat = await izvrsi(`(()=>{
    const d=document.querySelector('detalji-spomenika')
    return [d.praviAutore({autor:'Nepoznat'}),(()=>{d.autori.Nepoznat='javascript:alert(1)';return d.praviAutore({autor:'Nepoznat'})})(),
      (()=>{d.posvete.QPROBA={naziv:{sh:'Posveta'},wiki:'data:text/html,test'};return d.praviPosvetu({posveta:['QPROBA']})})()]
  })()`)
  assert.ok(rezultat.every(html => !html.includes('<a ')))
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
  await izvrsi(`${root}.querySelector('#prikazi').click()`)
  await sacekaj(`${SLIKE_MARKERA}.then(slike => slike.some(src => src.endsWith('/groblje-postoji.svg')))`, 'marker groba posle potvrde')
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
