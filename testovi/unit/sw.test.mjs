// sw.js u izolovanom okruzenju: kes i mreza su lazni, pa se proverava samo odluka odakle stize odgovor
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const kod = readFileSync(new URL('../../sw.js', import.meta.url), 'utf8')
const sajt = 'https://spomenici.test'

const pokreni = ({mreza, neuspesanUpis = false, kesevi = new Map(), verzija, sada = () => Date.now(), klijenti = []}) => {
  const kljuc = zahtev => new URL(typeof zahtev === 'string' ? zahtev : zahtev.url, sajt).href
  const otvori = ime => {
    if (!kesevi.has(ime)) kesevi.set(ime, new Map())
    const sadrzaj = kesevi.get(ime)
    return {
      put: async (zahtev, odgovor) => {
        if (neuspesanUpis) throw new Error('QuotaExceededError')
        // kao u pregledacu: ponovni upis premesta unos na kraj
        sadrzaj.delete(kljuc(zahtev))
        sadrzaj.set(kljuc(zahtev), odgovor.clone())
      },
      addAll: async putanje => {
        const odgovori = await Promise.all(putanje.map(p => mreza(new URL(p, sajt).href)))
        if (odgovori.some(o => !o.ok)) throw new Error('install failed')
        putanje.forEach((p, i) => sadrzaj.set(new URL(p, sajt).href, odgovori[i].clone()))
      },
      match: async zahtev => sadrzaj.get(kljuc(zahtev))?.clone(),
      keys: async () => [...sadrzaj.keys()].map(url => new Request(url)),
      delete: async k => sadrzaj.delete(kljuc(k)),
    }
  }
  const zahtevi = []
  const slusaoci = {}
  let preskocenoCekanje = false, preuzetiKlijenti = false
  const okruzenje = {
    self: {registration: {scope: sajt + '/'}, addEventListener: (vrsta, fn) => slusaoci[vrsta] = fn,
      skipWaiting: () => { preskocenoCekanje = true }, clients: {matchAll: async () => klijenti, claim: () => { preuzetiKlijenti = true }}},
    location: new URL(sajt),
    caches: {
      open: async ime => otvori(ime),
      keys: async () => [...kesevi.keys()],
      has: async ime => kesevi.has(ime),
      delete: async ime => kesevi.delete(ime),
      match: async zahtev => {
        for (const ime of kesevi.keys()) {
          const odgovor = await otvori(ime).match(zahtev)
          if (odgovor) return odgovor
        }
      },
    },
    fetch: async zahtev => {
      zahtevi.push(kljuc(zahtev))
      return mreza(kljuc(zahtev))
    },
    // rok mreze ne istice, jer lazna mreza odgovara odmah
    URL, Request, Response, Headers, Date: {now: sada}, Promise, setTimeout: () => {},
  }
  vm.runInNewContext((verzija ? kod.replace(/const VERZIJA = '[^']+'/u, `const VERZIJA = '${verzija}'`) : kod)
    + '\nglobalThis.imeIzdanja = APLIKACIJA', okruzenje)

  const otvoriAdresu = async (putanja, {clientId = 'stranica', resultingClientId = ''} = {}) => {
    const cekanja = []
    let odgovor
    slusaoci.fetch({
      request: new Request(sajt + putanja), clientId, resultingClientId,
      respondWith: p => odgovor = p,
      waitUntil: p => cekanja.push(p),
    })
    const rezultat = await odgovor
    await Promise.all(cekanja)
    return rezultat
  }
  const dogadjaj = async (vrsta, podaci = {}) => {
    const cekanja = []
    slusaoci[vrsta]({waitUntil: p => cekanja.push(p), ...podaci})
    await Promise.all(cekanja)
  }
  return {otvoriAdresu, kesevi, zahtevi, imeIzdanja: okruzenje.imeIzdanja, dogadjaj,
    preuzimanje: () => ({preskocenoCekanje, preuzetiKlijenti}),
    sacuvaj: (ime, putanja, tekst) => otvori(ime).put(sajt + putanja, new Response(tekst))}
}

test('fotografija sa sajta se čuva u kešu slika', async () => {
  const sw = pokreni({mreza: () => new Response('slika')})
  await sw.otvoriAdresu('/slike/spomenici/a.webp')
  assert.ok(sw.kesevi.get('spomenici-slike').has(`${sajt}/slike/spomenici/a.webp`))
})

test('greška servera vraća sačuvanu kopiju umesto greške', async () => {
  const sw = pokreni({mreza: () => new Response('', {status: 503})})
  await sw.sacuvaj(sw.imeIzdanja, '/main.js', 'stari')
  const odgovor = await sw.otvoriAdresu('/main.js')
  assert.equal(odgovor.status, 200)
  assert.equal(await odgovor.text(), 'stari')
})

test('greška servera bez sačuvane kopije stiže do stranice', async () => {
  const sw = pokreni({mreza: () => new Response('', {status: 503})})
  assert.equal((await sw.otvoriAdresu('/main.js')).status, 503)
})

test('neuspeo upis u keš ne kvari preuzetu sliku ni fajl aplikacije', async () => {
  const sw = pokreni({mreza: () => new Response('sa mreze'), neuspesanUpis: true})
  assert.equal(await (await sw.otvoriAdresu('/slike/spomenici/a.webp')).text(), 'sa mreze')
  assert.equal(await (await sw.otvoriAdresu('/main.js')).text(), 'sa mreze')
})

test('natpisi se ne preuzimaju pri instalaciji, a posle prvog otvaranja rade i bez mreže', async () => {
  let radi = true
  const sw = pokreni({mreza: () => radi ? new Response('natpisi') : Promise.reject(new TypeError('nema signala'))})
  await sw.dogadjaj('install')
  assert.ok(!sw.zahtevi.some(url => url.endsWith('natpisi.json')))
  assert.ok(!sw.kesevi.get(sw.imeIzdanja).has(`${sajt}/data/natpisi.json`))
  await sw.otvoriAdresu('/data/natpisi.json')
  radi = false
  assert.equal(await (await sw.otvoriAdresu('/data/natpisi.json')).text(), 'natpisi')
})

test('engleski nazivi se čuvaju tek na zahtev stranice, i pri prvoj poseti', async () => {
  let radi = true
  const sw = pokreni({mreza: () => radi ? new Response('nazivi') : Promise.reject(new TypeError('nema signala'))})
  await sw.dogadjaj('install')
  assert.ok(!sw.zahtevi.some(url => url.endsWith('prevodi-en.json')))
  assert.ok(!sw.kesevi.get(sw.imeIzdanja).has(`${sajt}/data/prevodi-en.json`))
  await sw.dogadjaj('message', {data: {vrsta: 'SACUVAJ', putanja: 'data/prevodi-en.json'}})
  radi = false
  assert.equal(await (await sw.otvoriAdresu('/data/prevodi-en.json')).text(), 'nazivi')
})

test('stranica otvorena iz keša dobija ostale fajlove iz istog keša, bez osvežavanja sa mreže', async () => {
  let radi = false
  const sw = pokreni({mreza: () => radi ? new Response('novi') : Promise.reject(new TypeError('nema signala'))})
  await sw.sacuvaj(sw.imeIzdanja, '/index.html', 'stari')
  await sw.sacuvaj(sw.imeIzdanja, '/main.js', 'stari')
  await sw.otvoriAdresu('/index.html', {clientId: '', resultingClientId: 'iz-kesa'})
  radi = true
  const pre = sw.zahtevi.length
  assert.equal(await (await sw.otvoriAdresu('/main.js', {clientId: 'iz-kesa'})).text(), 'stari')
  assert.equal(sw.zahtevi.length, pre)
  assert.equal(await sw.kesevi.get(sw.imeIzdanja).get(`${sajt}/main.js`).clone().text(), 'stari')
})

test('druga kartica i instalacija novog izdanja ne menjaju resurse stare kartice', async () => {
  const stari = pokreni({verzija: 'stari', mreza: () => new Response('nova mreza')})
  await stari.sacuvaj(stari.imeIzdanja, '/index.html', 'stari HTML')
  await stari.sacuvaj(stari.imeIzdanja, '/main.js', 'stari JS')
  assert.equal(await (await stari.otvoriAdresu('/index.html', {resultingClientId: 'A'})).text(), 'stari HTML')
  assert.equal(await (await stari.otvoriAdresu('/main.js', {clientId: 'B'})).text(), 'stari JS')
  const novi = pokreni({verzija: 'novi', kesevi: stari.kesevi, mreza: () => new Response('novo izdanje')})
  await novi.dogadjaj('install')
  assert.deepEqual(novi.preuzimanje(), {preskocenoCekanje: false, preuzetiKlijenti: false})
  assert.equal(await (await stari.otvoriAdresu('/main.js', {clientId: 'A'})).text(), 'stari JS')
  assert.equal(await (await novi.otvoriAdresu('/main.js')).text(), 'novo izdanje')
  await novi.dogadjaj('activate')
  assert.ok(!novi.kesevi.has(stari.imeIzdanja))
  assert.ok(novi.kesevi.has(novi.imeIzdanja))
})

test('nepotpuna instalacija ne zamenjuje prethodno izdanje', async () => {
  const kesevi = new Map()
  const stari = pokreni({verzija: 'stari', kesevi, mreza: () => new Response('stari')})
  await stari.dogadjaj('install')
  const novi = pokreni({verzija: 'novi', kesevi, mreza: () => new Response('', {status: 503})})
  await assert.rejects(novi.dogadjaj('install'))
  assert.equal(await (await stari.otvoriAdresu('/main.js')).text(), 'stari')
})

test('fotografija se osvezava pod istim URL-om, a ostaje dostupna bez mreze', async () => {
  let tekst = 'stara', offline = false
  let vreme = Date.now()
  const sw = pokreni({sada: () => vreme, mreza: () => offline ? Promise.reject(new Error('offline')) : new Response(tekst)})
  const putanja = '/slike/spomenici/a.webp'
  assert.equal(await (await sw.otvoriAdresu(putanja)).text(), 'stara')
  tekst = 'nova'
  vreme += 24 * 60 * 60 * 1000
  assert.equal(await (await sw.otvoriAdresu(putanja)).text(), 'stara')
  assert.equal(await (await sw.otvoriAdresu(putanja)).text(), 'nova')
  offline = true
  assert.equal(await (await sw.otvoriAdresu(putanja)).text(), 'nova')
})

test('neuspelo osvezavanje male fotografije ne prepisuje sacuvanu sliku', async () => {
  let status = 200
  let vreme = Date.now()
  const sw = pokreni({sada: () => vreme, mreza: () => new Response('slika', {status})})
  const putanja = '/slike/male/a.webp'
  await sw.otvoriAdresu(putanja)
  status = 503
  vreme += 24 * 60 * 60 * 1000
  assert.equal(await (await sw.otvoriAdresu(putanja)).text(), 'slika')
  assert.equal(sw.kesevi.get('spomenici-slike').get(sajt + putanja).status, 200)
})

test('ista fotografija se ne proverava ponovo pre isteka roka ni posle restarta workera', async () => {
  let pozivi = 0
  const mreza = () => { pozivi++; return new Response('slika') }
  const prvi = pokreni({mreza})
  await prvi.otvoriAdresu('/slike/male/a.webp')
  await prvi.otvoriAdresu('/slike/male/a.webp')
  const drugi = pokreni({mreza, kesevi: prvi.kesevi})
  await drugi.otvoriAdresu('/slike/male/a.webp')
  assert.equal(pozivi, 1)
})

test('granica kesa vazi i kada svaki worker upise samo jednu novu sliku', async () => {
  const kesevi = new Map([['spomenici-slike', new Map(Array.from({length: 1500}, (_, i) =>
    [`${sajt}/slike/male/${i}.webp`, new Response('stara')]))]])
  for (let i = 0; i < 3; i++) {
    const sw = pokreni({kesevi, mreza: () => new Response('nova')})
    await sw.otvoriAdresu(`/slike/male/nova-${i}.webp`)
    assert.equal(kesevi.get('spomenici-slike').size, 1500)
  }
  assert.ok(!kesevi.get('spomenici-slike').has(`${sajt}/slike/male/0.webp`))
})

test('ponovo proverena slika postaje najnovija i ne brise se prva kad se kes popuni', async () => {
  const kesevi = new Map([['spomenici-slike', new Map(Array.from({length: 1500}, (_, i) =>
    [`${sajt}/slike/male/${i}.webp`, new Response('stara')]))]])
  const sw = pokreni({kesevi, mreza: () => new Response('nova')})
  await sw.otvoriAdresu('/slike/male/0.webp')
  await sw.otvoriAdresu('/slike/male/nova.webp')
  const slike = kesevi.get('spomenici-slike')
  assert.equal(slike.size, 1500)
  assert.ok(slike.has(`${sajt}/slike/male/0.webp`))
  assert.ok(!slike.has(`${sajt}/slike/male/1.webp`))
})

test('prinudno azuriranje cuva vezu starih klijenata sa prethodnim izdanjem do ucitavanja nove stranice', async () => {
  const kesevi = new Map(), poruke = []
  const klijenti = [{id:'A', url:sajt + '/', postMessage:m => poruke.push(m)}, {id:'B', url:sajt + '/', postMessage:m => poruke.push(m)}]
  const stari = pokreni({verzija:'stari', kesevi, mreza:() => new Response('stari')})
  await stari.dogadjaj('install')
  const novi = pokreni({verzija:'novi', kesevi, klijenti, mreza:() => new Response('novi')})
  await novi.dogadjaj('install')
  await novi.dogadjaj('message', {data:{vrsta:'AKTIVIRAJ', prethodni:stari.imeIzdanja}})
  assert.equal(novi.preuzimanje().preskocenoCekanje, true)
  await novi.dogadjaj('activate')
  assert.equal(poruke.length, 2)
  assert.equal(await (await novi.otvoriAdresu('/src/main.js', {clientId:'A'})).text(), 'stari')
  assert.equal(await (await novi.otvoriAdresu('/src/main.js', {clientId:'B'})).text(), 'stari')
  assert.equal(await (await novi.otvoriAdresu('/src/main.js', {clientId:'nova-stranica'})).text(), 'novi')
  assert.ok(kesevi.has(stari.imeIzdanja))
})

test('stara kartica ne brise kes novog izdanja koje jos ceka', async () => {
  const kesevi = new Map()
  const stari = pokreni({verzija:'stari', kesevi, mreza:() => new Response('stari')})
  await stari.dogadjaj('install')
  const novi = pokreni({verzija:'novi', kesevi, mreza:() => new Response('novi')})
  await novi.dogadjaj('install')
  await stari.dogadjaj('message', {data:{vrsta:'SPREMAN'}})
  assert.equal(await (await novi.otvoriAdresu('/main.js')).text(), 'novi')
})
