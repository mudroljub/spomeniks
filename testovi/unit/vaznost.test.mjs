import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cuven, najmanjiZum, poOceni, pragCuvenih, prioritetPrikaza, slojSpomenika} from '../../src/utils/vaznost.js'

const spomenik = (id, ocena, ostalo = {}) => ({id, ocena, prednost: 0, ...ostalo})
const redosled = spomenici => [...spomenici].sort(poOceni).map(s => s.id)
const najvecaOcena = 21, najvecaPrednost = 743
const ekrani = /** @type {const} */ (['telefon', 'racunar'])

test('viša ocena ide prva i nikad se ne pojavljuje kasnije od niže', () => {
  const poOcenama = Array.from({length: najvecaOcena + 1}, (_, i) => spomenik(`s-${i}`, najvecaOcena - i))
  assert.deepEqual(redosled([...poOcenama].reverse()), poOcenama.map(s => s.id))
  for (const ekran of ekrani) for (const [i, s] of poOcenama.slice(1).entries())
    assert.ok(najmanjiZum(poOcenama[i], ekran) <= najmanjiZum(s, ekran))
})

test('prag zuma zavisi od ocene, a lokalni spomenici na telefonu dolaze ranije nego na računaru', () => {
  const zumovi = (ekran, vrsta) => [18, 8, 7, 5, 4, 3, 2, 1, 0].map(ocena => najmanjiZum(spomenik('a', ocena, {vrsta}), ekran))
  assert.deepEqual(zumovi('telefon', 'spomenik'), [0, 0, 8, 8, 9, 10, 11, 12, 12])
  assert.deepEqual(zumovi('racunar', 'spomenik'), [0, 0, 8, 8, 9, 11, 12, 14, 14])
  assert.deepEqual(zumovi('telefon', 'spomen-ploca'), [0, 0, 8, 8, 9, 10, 13, 13, 13], 'obična ploča čeka')
  assert.deepEqual(zumovi('racunar', 'spomen-ploca'), [0, 0, 8, 8, 9, 11, 14, 14, 14], 'obična ploča čeka')
})

test('među jednako ocenjenima odlučuje prednost, pa ID, ali prednost ne nadjačava ocenu', () => {
  assert.deepEqual(redosled([spomenik('a', 7), spomenik('c', 7, {prednost: 5}), spomenik('b', 7)]), ['c', 'a', 'b'])
  assert.deepEqual(redosled([spomenik('a', 7, {prednost: najvecaPrednost}), spomenik('b', 7.5)]), ['b', 'a'], 'ni pola boda')
})

test('čuven je spomenik od praga naviše, bez obzira na vrstu, a uklonjen (ocena 0) nije', () => {
  assert.deepEqual([pragCuvenih - 1, pragCuvenih, najvecaOcena, 0].map(ocena => cuven(spomenik('a', ocena))), [false, true, true, false])
})

test('spomenik sa poznatim samo naseljem dolazi posle svih, a približan se pojavljuje po oceni', () => {
  for (const ocena of [9, 5, 4, 3]) {
    const tacan = spomenik('a', ocena)
    for (const ekran of ekrani) assert.equal(najmanjiZum({...tacan, priblizno: true}, ekran), najmanjiZum(tacan, ekran))
  }
  const samoNaselje = spomenik('naselje', najvecaOcena, {priblizno: true, bezLokacije: true, prednost: najvecaPrednost})
  assert.ok(prioritetPrikaza(samoNaselje) < prioritetPrikaza(spomenik('uklonjen', 0)))
})

test('ikonice se slažu po važnosti, približne ispod svih tačnih, a nijedna iznad izabrane', () => {
  assert.ok(slojSpomenika(spomenik('a', 8)) > slojSpomenika(spomenik('b', 7, {prednost: najvecaPrednost})))
  assert.ok(slojSpomenika(spomenik('a', najvecaOcena, {priblizno: true})) < slojSpomenika(spomenik('b', 0)))
  const najvisi = slojSpomenika(spomenik('a', najvecaOcena, {prednost: najvecaPrednost}))
  assert.ok(Number.isInteger(najvisi) && najvisi < 17000)
})
