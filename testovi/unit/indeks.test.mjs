import '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import Indeks from '../../src/utils/indeks.js'

const spomenici = {
  bista: {naziv: 'Petar Drapšin', vrsta: 'Bista Bust', mesto: 'Banja Luka', ostalo: 'Bosna i Hercegovina', ocena: 3},
  statua: {naziv: 'Spomenik Petru Drapšinu', vrsta: 'Statua Statue', mesto: 'Turija', ostalo: 'Srbija', ocena: 3},
  borci: {naziv: 'Spomenik palim borcima', vrsta: 'Spomen-obeležje Memorial', mesto: 'Bor', ostalo: 'Srbija 1961', ocena: 2},
  streljani: {naziv: 'Spomenik strijeljanima', vrsta: 'Spomenik Monument', mesto: 'Bilice', ostalo: 'Hrvatska', ocena: 5},
  heroj: {naziv: 'Bora Marković', vrsta: 'Bista Bust', mesto: 'Obrenovac', ostalo: 'Srbija', ocena: 3},
}

const indeks = new Indeks()
for (const [id, polja] of Object.entries(spomenici)) indeks.dodaj(id, () => polja)
const trazi = upit => [...indeks.trazi(upit).keys()].sort()

test('spomenik i bista iste osobe nalaze se u bilo kom padežu, pismu i redosledu', () => {
  for (const upit of [
    'Spomenik Petru Drapšinu', 'spomenik Petra Drapšina', 'Petra Drapšina', 'Drapšin Petar', 'Споменик Петру Драпшину',
    'Памятник Петару Драпшину', 'monument to Petar Drapšin', 'Spomenik generalu Petru Drapšinu', 'spomenik petru drap',
  ]) assert.deepEqual(trazi(upit), ['bista', 'statua'], upit)
})

test('reči upita mogu biti iz naziva, mesta, vrste i ostalih podataka', () => {
  assert.deepEqual(trazi('drapšin banja luka'), ['bista'])
  assert.deepEqual(trazi('statua turija'), ['statua'])
  assert.deepEqual(trazi('palih boraca 1961'), ['borci'])
  assert.deepEqual(trazi('drapšin obrenovac'), [])
})

test('ekavica i ijekavica daju iste rezultate', () => {
  for (const upit of ['spomenik streljanim', 'spomenik strijeljanih', 'стрељанима']) assert.deepEqual(trazi(upit), ['streljani'], upit)
})

test('greška u kucanju pomaže samo kad tačnih pogodaka nema', () => {
  assert.deepEqual(trazi('Drapčin'), ['bista', 'statua'])
  assert.deepEqual(trazi('Turja'), ['statua'])
  assert.deepEqual(trazi('Turija'), ['statua'])
})

test('kratka reč ne vuče slučajne pogotke, a upit bez značajnih reči ne ostaje prazan', () => {
  assert.deepEqual(trazi('bora'), ['heroj'])
  assert.deepEqual(trazi('spomenik'), ['borci', 'statua', 'streljani'])
  assert.deepEqual(trazi('constructor'), [])
})

test('važniji spomenik ima prednost među jednako dobrim pogocima', () => {
  const pogoci = indeks.trazi('spomenik')
  assert.ok((pogoci.get('streljani') ?? 0) > (pogoci.get('borci') ?? 0))
})
