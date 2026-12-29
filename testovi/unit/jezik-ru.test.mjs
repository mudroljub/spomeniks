import {postaviNavigator} from '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

postaviNavigator({jezici: ['ru-RU', 'en']})
const recnik = readFileSync(new URL('../../data/prevodi-ru-ui.json', import.meta.url), 'utf8')
globalThis.fetch = async () => new Response(recnik)
const {jezik, naziviVrste, t, nazivDrzave} = await import('../../src/utils/jezik.js')

test('ruski oblici prate broj', () => {
  assert.equal(jezik, 'ru')
  assert.deepEqual([1, 2, 5, 11, 21].map(n => t('brojSpomenika', n)),
    ['1 памятник', '2 памятника', '5 памятников', '11 памятников', '21 памятник'])
  assert.deepEqual([1, 2, 5, 11, 21].map(n => t('stanice', n)),
    ['1 остановка', '2 остановки', '5 остановок', '11 остановок', '21 остановка'])
})

test('ruski tekstovi primaju vrednosti, a države i vrste imaju ruski naziv', () => {
  assert.equal(t('nadjeno', 0, 10), 'Памятники: 0 из 10')
  assert.equal(t('podatakIz', 1999), 'по данным за 1999 г.')
  assert.equal(t('zatvori'), 'Закрыть')
  assert.equal(nazivDrzave('Serbia'), 'Сербия')
  assert.deepEqual(naziviVrste('bista'), {sh: 'Bista', en: 'Bust', ru: 'Бюст'})
})

test('bez rečnika interfejs je na engleskom', async () => {
  const greska = console.error
  console.error = () => {}
  globalThis.fetch = async () => { throw new TypeError('nema signala') }
  try {
    const rezervni = await import('../../src/utils/jezik.js?bez-recnika')
    assert.equal(rezervni.jezik, 'en')
    assert.equal(rezervni.t('zatvori'), 'Close')
  } finally {
    console.error = greska
  }
})
