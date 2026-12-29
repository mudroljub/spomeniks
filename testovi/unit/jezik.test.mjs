import {postaviNavigator} from '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {jezik, t, nazivDrzave} from '../../src/utils/jezik.js'

test('domaći jezik pregledača daje srpskohrvatski', () => {
  assert.equal(jezik, 'sh')
})

test('broj spomenika prati padež jednine i množine', () => {
  assert.equal(t('brojSpomenika', 1), '1 spomenik')
  assert.equal(t('brojSpomenika', 21), '21 spomenik')
  assert.equal(t('brojSpomenika', 11), '11 spomenika')
  assert.equal(t('brojSpomenika', 5), '5 spomenika')
})

test('broj stanica koristi paucal za 2–4, osim 12–14', () => {
  assert.equal(t('stanice', 2), '2 stanice')
  assert.equal(t('stanice', 24), '24 stanice')
  assert.equal(t('stanice', 12), '12 stanica')
  assert.equal(t('stanice', 5), '5 stanica')
})

test('tekst sa više vrednosti i nazivi država', () => {
  assert.equal(t('nadjeno', 3, 10), '3 od 10 spomenika')
  assert.equal(t('zatvori'), 'Zatvori')
  assert.equal(nazivDrzave('Bosnia and Herzegovina'), 'Bosna i Hercegovina')
  assert.equal(nazivDrzave('Nepoznata'), 'Nepoznata')
})

test('izbor jezika se pamti na uređaju, a bez skladišta ostaje u adresi', async t => {
  const {promeniJezik} = await import('../../src/utils/jezik.js')
  const ponovo = t.mock.method(location, 'reload', () => {})
  const upis = t.mock.method(history, 'replaceState', () => {})
  const poslednjaAdresa = () => upis.mock.calls.at(-1).arguments[2]
  promeniJezik('ru', {pogled: 'prikaz'})
  assert.equal(localStorage.getItem('spomenici-jezik'), 'ru')
  assert.equal(poslednjaAdresa(), 'https://spomenici.test/')
  assert.deepEqual(upis.mock.calls[0].arguments[0], {pogled: 'prikaz'})
  assert.equal(ponovo.mock.callCount(), 1)
  localStorage.removeItem('spomenici-jezik')

  t.mock.method(localStorage, 'setItem', () => { throw new Error('zabranjen upis') })
  promeniJezik('en')
  assert.equal(poslednjaAdresa(), 'https://spomenici.test/?jezik=en')

  const adresa = {href: location.href, search: location.search}
  Object.assign(location, {href: 'https://spomenici.test/?jezik=en', search: '?jezik=en'})
  try {
    assert.equal((await import('../../src/utils/jezik.js?iz-adrese')).jezik, 'en')
  } finally {
    Object.assign(location, adresa)
  }
})

test('važi prvi podržan jezik sa liste pregledača, a neispravan izbor iz adrese se preskače', async () => {
  const jezikZa = async (jezici, adresa = '') => {
    postaviNavigator({jezici})
    location.search = adresa
    return (await import(`../../src/utils/jezik.js?proba=${encodeURIComponent(jezici + adresa)}`)).jezik
  }
  try {
    assert.equal(await jezikZa(['de-DE', 'hr-HR', 'en']), 'sh')
    assert.equal(await jezikZa(['en-US', 'hr']), 'en')
    assert.equal(await jezikZa(['de-DE']), 'en')
    localStorage.setItem('spomenici-jezik', 'sh')
    assert.equal(await jezikZa(['en'], '?jezik=xx'), 'sh')
  } finally {
    localStorage.removeItem('spomenici-jezik')
    location.search = ''
    postaviNavigator()
  }
})
