import {test} from 'node:test'
import assert from 'node:assert/strict'
import {najmanjiZum, poOceni, prioritetPrikaza, slojSpomenika} from '../../src/utils/vaznost.js'

const spomenik = (id, ocena, ostalo = {}) => ({id, ocena, prednost: 0, ...ostalo})
const redosled = spomenici => [...spomenici].sort(poOceni).map(s => s.id)
const najvecaOcena = 12, najvecaPrednost = 191

test('viša ocena ide prva i nikad se ne pojavljuje kasnije od niže', () => {
  const poOcenama = Array.from({length: najvecaOcena + 1}, (_, i) => spomenik(`s-${i}`, najvecaOcena - i))
  assert.deepEqual(redosled([...poOcenama].reverse()), poOcenama.map(s => s.id))
  for (const [i, s] of poOcenama.slice(1).entries()) assert.ok(najmanjiZum(poOcenama[i]) <= najmanjiZum(s))
  assert.deepEqual([12, 9, 8, 7, 6, 5, 4, 0].map(ocena => najmanjiZum(spomenik('a', ocena))), [8, 8, 9, 9, 11, 12, 14, 14])
})

test('među jednako ocenjenima odlučuje prednost, pa ID, ali prednost ne nadjačava ocenu', () => {
  assert.deepEqual(redosled([spomenik('a', 7), spomenik('c', 7, {prednost: 5}), spomenik('b', 7)]), ['c', 'a', 'b'])
  assert.deepEqual(redosled([spomenik('a', 7, {prednost: najvecaPrednost}), spomenik('b', 8)]), ['b', 'a'])
})

test('istaknuti su prvi i na početnoj mapi, osim kad nemaju šta da se vidi', () => {
  const istaknut = spomenik('istaknut', 10, {istaknut: true})
  const najbolji = spomenik('najbolji', najvecaOcena, {prednost: najvecaPrednost})
  const uklonjen = spomenik('uklonjen', 0, {istaknut: true, prednost: najvecaPrednost})
  const ploca = spomenik('ploca', 1)
  assert.deepEqual(redosled([uklonjen, ploca, najbolji, istaknut]), ['istaknut', 'najbolji', 'ploca', 'uklonjen'])
  assert.equal(najmanjiZum(istaknut), 0)
  assert.ok(najmanjiZum(najbolji) > 0)
  assert.equal(najmanjiZum(uklonjen), 14)
})

test('obična spomen-ploča čeka zum 14, a značajna se vidi po oceni', () => {
  const zumovi = vrsta => [4, 5, 6, 7].map(ocena => najmanjiZum(spomenik('a', ocena, {vrsta})))
  assert.deepEqual(zumovi('spomen-ploca'), [14, 14, 11, 9])
  assert.deepEqual(zumovi('spomen-obelezje'), [14, 12, 11, 9])
})

test('približna lokacija je već u oceni, a spomenik sa poznatim samo naseljem dolazi posle svih', () => {
  const priblizan = spomenik('priblizan', 9, {priblizno: true})
  assert.deepEqual(redosled([spomenik('tacan', 8), priblizan]), ['priblizan', 'tacan'])
  for (const ocena of [9, 5, 4, 3]) {
    const tacan = spomenik('a', ocena)
    assert.equal(najmanjiZum({...tacan, priblizno: true}), najmanjiZum(tacan))
  }
  const samoNaselje = spomenik('naselje', najvecaOcena, {priblizno: true, bezLokacije: true, istaknut: true, prednost: najvecaPrednost})
  assert.ok(prioritetPrikaza(samoNaselje) < prioritetPrikaza(spomenik('uklonjen', 0)))
})

test('ikonice se slažu po važnosti, približne ispod svih tačnih, a nijedna iznad izabrane', () => {
  assert.ok(slojSpomenika(spomenik('a', 8)) > slojSpomenika(spomenik('b', 7, {prednost: najvecaPrednost})))
  assert.ok(slojSpomenika(spomenik('a', najvecaOcena, {priblizno: true})) < slojSpomenika(spomenik('b', 0)))
  assert.ok(slojSpomenika(spomenik('a', najvecaOcena, {istaknut: true, prednost: najvecaPrednost})) < 17000)
})
