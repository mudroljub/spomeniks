import {postaviNavigator} from '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

postaviNavigator({jezici: ['sr-Latn-RS']})
const {vremeSlike} = await import('../../src/utils/ui.js')
const {slikeSpomenika} = await import('../../src/utils/helpers.js')

const nekad = godina => ({kada: 'nekad', godina}), sad = {kada: 'sad'}

test('stara slika nosi oznaku sa godinom ili decenijom, današnja „Sad“, a jedina nema oznaku', () => {
  assert.deepEqual([nekad('1960'), nekad('1970-ih'), nekad(), sad, {}].map(vremeSlike), ['Nekad 1960', 'Nekad 1970-te', 'Nekad', 'Sad', ''])
})

test('prva je slika koja pokazuje šta putnika čeka, a stare slede od najstarije', () => {
  const slika = (naziv, vreme) => ({slika: naziv, odnos: 1, potpis: '', ...vreme})
  const spomenik = {slika: 'glavna', slikaOdnos: 1, poredjenje: [slika('a', nekad('1960')), slika('b', nekad('1970-ih'))]}
  const redosled = s => slikeSpomenika(s).map(({slika}) => slika)
  assert.deepEqual(redosled(spomenik), ['glavna', 'a', 'b'])
  assert.deepEqual(redosled({...spomenik, poredjenje: [slika('x', nekad()), slika('b', nekad('1960-ih')), slika('a', nekad('1961')), slika('y', nekad())]}), ['glavna', 'a', 'b', 'x', 'y'])
  assert.deepEqual(redosled({...spomenik, poredjenje: [slika('danas', sad)]}), ['danas', 'glavna'])
})

test('stara glavna slika uklonjenog spomenika ima oznaku „Nekad“', () => {
  const spomenik = {slika: 'glavna', slikaOdnos: 1, poredjenje: [{slika: 'druga', odnos: 1, potpis: '', ...nekad('1960-ih')}]}
  const oznake = s => slikeSpomenika(s).map(vremeSlike)
  assert.deepEqual(oznake(spomenik), ['Sad', 'Nekad 1960-te'])
  assert.deepEqual(oznake({...spomenik, slikaNekad: true}), ['Nekad', 'Nekad 1960-te'])
  assert.deepEqual(oznake({...spomenik, slikaNekad: '2000-ih'}), ['Nekad 2000-te', 'Nekad 1960-te'])
})
