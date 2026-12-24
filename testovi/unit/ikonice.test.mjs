import '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {izgledMarkera, ikonicaSaOznakama, znak, znakVrste, senka, pribliznaOznaka} from '../../src/utils/ikonice.js'

test('vrsta i stanje biraju sliku markera, a spomenik ostaje obelisk', () => {
  assert.equal(izgledMarkera({vrsta: 'bista'}).slika, 'slike/markeri/bista-postoji.svg')
  assert.equal(izgledMarkera({vrsta: 'bista', stanje: 'rusevine'}).slika, 'slike/markeri/bista-rusevina.svg')
  assert.equal(izgledMarkera({vrsta: 'bista', stanje: 'uklonjen'}).slika, 'slike/markeri/bista-uklonjen.svg')
  assert.equal(izgledMarkera({vrsta: 'bista', stanje: 'ostecen'}).slika, 'slike/markeri/bista-postoji.svg')
  assert.deepEqual(izgledMarkera({vrsta: 'spomenik'}), {slika: 'slike/markeri/spomenik-postoji.svg', sirina: 14, visina: 50})
  assert.equal(izgledMarkera({vrsta: 'spomenik', stanje: 'rusevine'}).slika, 'slike/markeri/spomenik-rusevina.svg')
  assert.equal(izgledMarkera({vrsta: 'groblje'}).slika, 'slike/markeri/groblje-postoji.svg')
  assert.equal(izgledMarkera({vrsta: 'groblje', stanje: 'rusevine'}).slika, 'slike/markeri/groblje-rusevina.svg')
  assert.equal(izgledMarkera({vrsta: 'groblje', stanje: 'uklonjen'}).slika, 'slike/markeri/groblje-uklonjen.svg')
  for (const stanje of [undefined, 'rusevine', 'uklonjen']) {
    const cesma = izgledMarkera({vrsta: 'spomen-cesma', stanje})
    assert.match(cesma.slika, /spomen-cesma-(postoji|rusevina|uklonjen)\.svg$/)
    assert.ok(existsSync(new URL(`../../${cesma.slika}`, import.meta.url)))
    const izgled = izgledMarkera({vrsta: 'spomen-kuca', stanje})
    assert.match(izgled.slika, /spomen-kuca-(postoji|rusevina|uklonjen)\.svg$/)
    assert.ok(existsSync(new URL(`../../${izgled.slika}`, import.meta.url)))
  }
})

test('ikonica uključuje senku, a upitnik i značka se dodaju samo kad treba', () => {
  const izgled = {slika: 'x.svg', sirina: 20, visina: 30}
  const obicna = ikonicaSaOznakama(izgled, 1, {})
  assert.match(obicna, new RegExp(`width="${20 + senka.levo + senka.desno}" height="${30 + senka.dole}"`))
  assert.doesNotMatch(obicna, /oznaka-priblizno|znacka-oznake/)
  assert.ok(ikonicaSaOznakama(izgled, 1, {priblizno: true}).includes(pribliznaOznaka))
  assert.match(ikonicaSaOznakama(izgled, 1, {oznaka: 'posetio'}), /class="znacka-oznake" src="slike\/markeri\/posecen\.svg"/)
})

test('znak u legendi ima traženu visinu, a istaknut koristi sliku spomenika', () => {
  assert.match(znak({slika: 'x.svg', sirina: 10, visina: 50}, 25), /height="30"/)
  assert.match(znakVrste('istaknut'), /slike\/markeri\/spomenik-postoji\.svg/)
  assert.match(znakVrste('muzej'), /slike\/markeri\/muzej-postoji\.svg/)
})
