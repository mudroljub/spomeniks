import '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mejl, prijavaUrl} from '../../src/utils/prijava.js'

const delovi = url => {
  const [adresa, upit] = url.split('?')
  const p = new URLSearchParams(upit)
  return {adresa, naslov: p.get('subject'), poruka: p.get('body')}
}

test('adresa se sastavlja tek na zahtev', () => {
  assert.match(mejl(), /^[a-z]+@gmail\.com$/)
})

test('nova prijava ima prazna polja za naziv i lokaciju', () => {
  const {adresa, naslov, poruka} = delovi(prijavaUrl())
  assert.equal(adresa, `mailto:${mejl()}`)
  assert.equal(naslov, 'Dodaj spomenik')
  assert.match(poruka, /^Naziv spomenika \(obavezno\): \r\nLokacija — link iz mape \(obavezno\): \r\n/)
  assert.ok(!poruka.includes('Natpis:'))
})

test('dopuna šalje link na spomenik i sva polja prazna, i ona koja imamo', () => {
  const spomenik = {id: 'jasenovac', naziv: 'Kameni cvijet', mesto: 'Jasenovac', natpis: true, godina: '1966', autor: 'Bogdan Bogdanović', slika: 'slike/spomenici/jasenovac.webp'}
  const {naslov, poruka} = delovi(prijavaUrl(spomenik))
  assert.equal(naslov, 'Dopuna podataka: Kameni cvijet')
  assert.equal(poruka, 'https://mudroljub.github.io/spomeniks/#jasenovac\r\n\r\n'
    + 'Popuni samo ono što nedostaje ili je pogrešno. Bolju fotografiju dodaj u prilog.\r\n\r\n'
    + 'Natpis: \r\nGodina podizanja: \r\nAutor spomenika: \r\nOstalo: \r\n')
})

test('dopuna spomenika bez slike traži fotografiju', () => {
  const {poruka} = delovi(prijavaUrl({id: 'kozara', naziv: 'Kozara'}))
  assert.ok(poruka.includes('pogrešno. Nemamo fotografiju ovog spomenika, pošalji je u prilogu ako možeš.\r\n'))
  assert.ok(!poruka.includes('Bolju fotografiju'))
})

test('dopuna bez naziva ima mesto u naslovu', () => {
  assert.equal(delovi(prijavaUrl({id: 'kozara', mesto: 'Kozara'})).naslov, 'Dopuna podataka: Kozara')
})

test('naziv sa ćirilicom i URL znacima ostaje ceo u naslovu', () => {
  const naziv = 'Споменик „Братство & јединство“ #1?'
  assert.equal(delovi(prijavaUrl({id: 'a', naziv})).naslov, 'Dopuna podataka: ' + naziv)
})
