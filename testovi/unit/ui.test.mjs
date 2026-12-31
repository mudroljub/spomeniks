import {postaviNavigator} from '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

postaviNavigator({jezici: ['sr-Latn-RS']})
const {potpisSlike, prekidacSlika} = await import('../../src/utils/ui.js')
const {slikeSpomenika} = await import('../../src/utils/helpers.js')

const dugmad = spomenik => [...prekidacSlika(slikeSpomenika(spomenik), 0).matchAll(/>([^<>]+)<\/button>/g)].map(([, natpis]) => natpis)
const stara = (slika, godina) => ({slika, odnos: 1, kada: 'nekad', godina, potpis: ''})

test('prekidač nosi samo „Nekad“ i „Sad“, a prikazuje se samo prva stara slika', () => {
  const spomenik = {slika: 'glavna', slikaOdnos: 1, poredjenje: [stara('prva', '1960'), stara('druga', '1970-ih')]}
  assert.deepEqual(dugmad(spomenik), ['Nekad', 'Sad'])
  assert.deepEqual(slikeSpomenika(spomenik).map(({slika}) => slika), ['prva', 'glavna'])
  assert.deepEqual(dugmad({slika: 'glavna', slikaOdnos: 1}), [])
})

test('stara glavna slika uklonjenog spomenika nije označena sa „Sad“', () => {
  const spomenik = {slika: 'glavna', slikaOdnos: 1, slikaNekad: '2000-ih', poredjenje: [stara('druga', '1950-ih')]}
  assert.deepEqual(dugmad(spomenik), ['Nekad', 'Nekad'])
  assert.equal(potpisSlike(slikeSpomenika(spomenik)[1]), '2000-te')
})

test('jedina slika ima oznaku „Nekad“ samo kad je stara', () => {
  const spomenik = {slika: 'glavna', slikaOdnos: 1, slikaPotpis: 'Autor'}
  const oznaka = podaci => prekidacSlika(slikeSpomenika({...spomenik, ...podaci}), 0)
  assert.equal(oznaka({}), '')
  assert.match(oznaka({slikaNekad: true}), /<span>Nekad<\/span>/)
  assert.equal(potpisSlike(slikeSpomenika({...spomenik, slikaNekad: '1980-ih'})[0]), '1980-te · Autor')
})

test('potpis slike navodi godinu, šta prikazuje i autora, samo ono što je poznato', () => {
  assert.equal(potpisSlike({slika: '', odnos: 1, godina: '1959', prikazuje: 'podizanje', potpis: 'A & B'}), '1959, podizanje · A &amp; B')
  assert.equal(potpisSlike({slika: '', odnos: 1, prikazuje: 'preRusenja', potpis: 'Autor'}), 'Pre rušenja · Autor')
  assert.equal(potpisSlike({slika: '', odnos: 1, godina: '1970-ih', potpis: ''}), '1970-te')
  assert.equal(potpisSlike({slika: '', odnos: 1, potpis: 'Autor', izvor: 'https://primer.rs/'}),
    '<a href="https://primer.rs/" target="_blank" rel="noopener">Autor</a>')
})

test('stara slika iz knjige navodi sajt Hronologije ili samo godinu, a ime samo kad je fotograf', () => {
  const potpis = podaci => potpisSlike({slika: '', odnos: 1, godina: '1951', potpis: 'Knjiga (1987)', izvor: 'https://primer.rs/', ...podaci})
  const izvor = 'https://skulptura-hronologijaizlaganja.rs/knjiga.pdf'
  assert.equal(potpis({}), '<a href="https://primer.rs/" target="_blank" rel="noopener" title="Knjiga (1987)">1951</a>')
  assert.equal(potpis({izvor}), `1951 · <a href="${izvor}" target="_blank" rel="noopener" title="Knjiga (1987)">Hronologija</a>`)
  assert.equal(potpis({fotograf: true}), '1951 · <a href="https://primer.rs/" target="_blank" rel="noopener">Knjiga (1987)</a>')
})
