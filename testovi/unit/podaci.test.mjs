import {test} from 'node:test'
import assert from 'node:assert/strict'
import {izPolja, podaciAplikacije} from '../../src/utils/podaci.js'

test('zapis po poljima daje spomenike bez polja kojih nemaju', () => {
  assert.deepEqual(izPolja({id: ['a', 'b'], lat: [44.1, null], lng: [20, null], ocena: [0, 2], priblizno: [null, true]}),
    [{id: 'a', ocena: 0, koordinate: {lat: 44.1, lng: 20}}, {id: 'b', ocena: 2, priblizno: true}])
  assert.deepEqual(izPolja({id: []}), [])
})

const podesavanja = {osveziPrikaz() {}, promeniStanjePrevoda() {}, osveziNaziveTura() {}}

test('tok učitavanja daje prednost prvoj mapi i dopunjuje i spomenike koji stignu kasnije', async t => {
  const zahtevi = []
  const prikazani = []
  const podloga = Promise.withResolvers()
  const otvaranje = Promise.withResolvers()
  const ostali = Promise.withResolvers()
  const paketi = {
    'spomenici-istaknuti.json': {id: ['a'], slikaOdnos: [1.5]},
    'ture.json': [{id: 't'}],
    'posvete.json': {Q1: {naziv: 'Posveta'}},
    'prevodi-en.json': {a: 'First', b: 'Second'},
    'opisi-en.json': {a: 'Description', b: 'Orphan'},
    'detalji.json': {a: {autor: 'Autor', opis: {sh: 'Opis'}}, b: {godina: '1961'}},
  }
  t.mock.method(globalThis, 'fetch', async putanja => {
    const ime = putanja.split('/').at(-1)
    zahtevi.push(ime)
    return Response.json(ime === 'spomenici-ostali.json' ? await ostali.promise : paketi[ime])
  })
  const prviPrikaz = Promise.withResolvers()
  const tok = podaciAplikacije('en', podesavanja).pokreni({
    prikaziPrve(prve) {
      prikazani.push(...prve)
      prviPrikaz.resolve()
      return podloga.promise
    },
    prikaziOstale(nove) { prikazani.push(...nove) },
    trazeDetalje: [otvaranje.promise],
  })
  await prviPrikaz.promise
  assert.deepEqual(zahtevi, ['spomenici-istaknuti.json'])
  assert.equal(prikazani[0].slika, 'slike/spomenici/a.webp')

  podloga.resolve()
  assert.deepEqual(await tok.ture, [{id: 't'}])
  assert.ok(zahtevi.includes('spomenici-ostali.json'))
  assert.ok(!zahtevi.includes('detalji.json'))

  otvaranje.resolve()
  assert.equal(await tok.dopunjeniDetalji, true)
  assert.deepEqual(await tok.posvete, paketi['posvete.json'])
  assert.equal(prikazani[0].nazivEn, 'First')
  assert.equal(prikazani[0].autor, 'Autor')
  assert.deepEqual(prikazani[0].opis, {sh: 'Opis', en: 'Description'})
  assert.ok(zahtevi.indexOf('prevodi-en.json') < zahtevi.indexOf('detalji.json'))

  ostali.resolve({id: ['b']})
  await tok.sviSpomenici
  assert.deepEqual(prikazani[1], {id: 'b', nazivEn: 'Second', godina: '1961'})
})

test('engleski opisi se ne preuzimaju na drugim jezicima', async t => {
  for (const jezik of ['sh', 'ru']) {
    const zahtevi = []
    t.mock.method(globalThis, 'fetch', async putanja => {
      zahtevi.push(putanja)
      return Response.json(putanja.includes('spomenici-') ? {id: []} : {})
    })
    await podaciAplikacije(jezik, podesavanja).pokreni({prikaziPrve() {}, prikaziOstale() {}, trazeDetalje: []}).dopunjeniDetalji
    assert.ok(zahtevi.includes('data/detalji.json'))
    assert.ok(!zahtevi.includes('data/opisi-en.json'), jezik)
  }
})

test('posle neuspeha drugog paketa i dalje stižu detalji prvih spomenika', async t => {
  t.mock.method(globalThis, 'fetch', async putanja => {
    if (putanja.endsWith('spomenici-ostali.json')) return new Response(null, {status: 503})
    if (putanja.endsWith('spomenici-istaknuti.json')) return Response.json({id: ['a']})
    return Response.json(putanja.endsWith('detalji.json') ? {a: {autor: 'Autor'}} : [])
  })
  let spomenik
  const tok = podaciAplikacije('sh', podesavanja).pokreni({
    prikaziPrve(prve) { [spomenik] = prve },
    prikaziOstale() { assert.fail('Paket nije preuzet') },
    trazeDetalje: [],
  })
  await assert.rejects(tok.sviSpomenici, /spomenici-ostali.json: HTTP 503/)
  assert.equal(await tok.dopunjeniDetalji, true)
  assert.equal(spomenik.autor, 'Autor')
})
