import {test} from 'node:test'
import assert from 'node:assert/strict'
import {izaberiStanice, sastaviTure} from '../../src/utils/ture.js'
import {nivoiVaznosti, pocetneVrsteTura, razresiVrste, najmanjiZum, vrsteSpomenika} from '../../src/utils/vaznost.js'

const oblast = {drzave: ['Serbia'], granice: [44, 20, 45, 21]}
const spomenik = (id, vrsta = 'spomenik', ostalo = {}) => ({
  id, vrsta, mesto: 'Grad', drzava: 'Serbia', koordinate: {lat: 44.5, lng: 20.5},
  ocena: nivoiVaznosti.length - nivoiVaznosti.indexOf(vrsta), prednost: 0, ...ostalo,
})
const ids = rows => rows.map(x => x.id)

test('istaknutost podiže svaku vrstu uz zadržavanje filtera vrste', () => {
  for (const vrsta of ['spomenik', 'spomen-groblje', 'groblje', 'muzej', 'statua', 'bista', 'spomen-ploca']) {
    const obican = spomenik('obican', vrsta)
    const istaknut = spomenik('istaknut', vrsta, {istaknut: true})
    assert.deepEqual(ids(izaberiStanice([obican, istaknut], oblast, ['istaknut'])), ['istaknut'])
    assert.equal(najmanjiZum(istaknut), 0)
    assert.ok(najmanjiZum(obican) > 0)
    assert.deepEqual(vrsteSpomenika(istaknut), ['istaknut', vrsta])
    assert.deepEqual(vrsteSpomenika(obican), [vrsta])
  }
})

test('broj stanica nije ograničen i novi spomenik automatski ulazi u turu', () => {
  const rows = Array.from({length: 27}, (_, i) => spomenik(`s-${i}`))
  const defs = [{id: 'grad', naziv: {sh: 'Grad u NOB', en: 'City'}, oblast}]
  assert.equal(sastaviTure(defs, rows, ['spomenik'])[0].spomenici.length, 27)
  assert.ok(sastaviTure(defs, [...rows, spomenik('novi')], ['spomenik'])[0].spomenici.includes('novi'))
})

test('oblast sa poligonom razdvaja susedne oblasti duž reke', () => {
  const tisa = [[46, 20.08], [45, 20.1], [45, 21], [46, 21]]
  const banat = {drzave: ['Serbia'], poligon: tisa}
  const zapadno = spomenik('becej', 'spomenik', {koordinate: {lat: 45.62, lng: 20.04}})
  const istocno = spomenik('novi-becej', 'spomenik', {koordinate: {lat: 45.60, lng: 20.13}})
  assert.deepEqual(ids(izaberiStanice([zapadno, istocno], banat, ['spomenik'])), ['novi-becej'])
})

test('tura bira dostupna mesta, uključujući ruševine i zatvorena mesta koja vrede i spolja', () => {
  const rows = [
    spomenik('uklonjen', 'spomenik', {stanje: 'uklonjen'}), spomenik('zatvoren', 'muzej', {stanje: 'zatvoren'}),
    spomenik('cuven-uklonjen', 'spomenik', {stanje: 'uklonjen', istaknut: true}), spomenik('bolnica', 'muzej', {stanje: 'zatvoren', vrediSpolja: true}),
    spomenik('cuven-zatvoren', 'muzej', {stanje: 'zatvoren', istaknut: true}),
    spomenik('nepotvrdjen-opstanak', 'spomenik', {stanje: 'nepoznato', istaknut: true}),
    spomenik('rusevina', 'spomenik', {stanje: 'rusevine'}), spomenik('ostecen', 'spomenik', {stanje: 'ostecen'}),
  ]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, nivoiVaznosti)), ['bolnica', 'ostecen', 'rusevina'])
})

test('celina i njeni spomenici su jedna stanica, koju predstavlja najvažniji među izabranima', () => {
  const rows = [spomenik('park', 'spomen-park'), spomenik('statua', 'statua', {celina: 'park'}),
    spomenik('bista', 'bista', {celina: 'park'}), spomenik('sama', 'bista')]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, nivoiVaznosti)), ['park', 'sama'])
  assert.deepEqual(ids(izaberiStanice(rows, oblast, ['bista'])), ['bista', 'sama'])
  const cuven = spomenik('cuven', 'spomenik', {celina: 'park', istaknut: true})
  assert.deepEqual(ids(izaberiStanice([...rows, cuven], oblast, nivoiVaznosti)), ['cuven', 'sama'])
})

test('velika tura sa stalnim izborom ima samo istaknute spomenike, bez obzira na izabrane vrste', () => {
  const rows = [spomenik('istaknut', 'spomenik', {istaknut: true}), spomenik('statua', 'statua'), spomenik('ploca', 'spomen-ploca')]
  const defs = [{id: 'drzava', naziv: {sh: 'Država u NOB', en: 'Country'}, oblast, prag: 'istaknut'}]
  assert.deepEqual(sastaviTure(defs, rows, nivoiVaznosti)[0].spomenici, ['istaknut'])
})

test('tura sadrži samo izabrane vrste, a bez izabrane vrste je prazna', () => {
  const rows = [...nivoiVaznosti].reverse().map(v => spomenik(v, v === 'istaknut' ? 'spomenik' : v, {istaknut: v === 'istaknut'}))
  const izabrane = vrste => ids(izaberiStanice(rows, oblast, vrste))
  assert.deepEqual(izabrane(['bista', 'muzej']), ['muzej', 'bista'])
  assert.deepEqual(izabrane(['spomenik']), ['istaknut', 'spomenik'], 'istaknut spomenik je i dalje spomenik')
  assert.deepEqual(izabrane([]), [])
  assert.deepEqual(izabrane(nivoiVaznosti), nivoiVaznosti)
  assert.deepEqual(izabrane(pocetneVrsteTura), nivoiVaznosti.slice(0, nivoiVaznosti.indexOf('statua') + 1))
  assert.equal(nivoiVaznosti[nivoiVaznosti.indexOf('bista') + 1], 'spomen-kuca')
  assert.equal(nivoiVaznosti[nivoiVaznosti.indexOf('spomen-kuca') + 1], 'spomen-obelezje')
  assert.equal(nivoiVaznosti[nivoiVaznosti.indexOf('spomen-obelezje') + 1], 'reljef')
  assert.equal(nivoiVaznosti[nivoiVaznosti.indexOf('reljef') + 1], 'spomen-cesma')
  for (let i = 1; i < nivoiVaznosti.length; i++) {
    const prethodni = spomenik('prethodni', nivoiVaznosti[i - 1], {istaknut: i === 1})
    const sledeci = spomenik('sledeci', nivoiVaznosti[i])
    assert.ok(najmanjiZum(prethodni) <= najmanjiZum(sledeci), `${nivoiVaznosti[i - 1]} mora biti vidljiv pre ili zajedno sa ${nivoiVaznosti[i]}`)
  }
})

test('sačuvan izbor vrsta se vraća, raniji prag znači tu i sve važnije vrste, a bez izbora važe početne', () => {
  const doVrste = vrsta => nivoiVaznosti.slice(0, nivoiVaznosti.indexOf(vrsta) + 1)
  assert.deepEqual(razresiVrste('["bista","muzej"]'), ['muzej', 'bista'])
  for (const neispravno of [null, '', 'nepoznat', '[]', '["nepoznata"]', '[pokvareno'])
    assert.deepEqual(razresiVrste(neispravno), pocetneVrsteTura, String(neispravno))
  for (const [pre, posle] of Object.entries({statua: 'statua', groblje: 'groblje', lokalni: 'spomen-obelezje', kompleks: 'spomen-park', 'spomen-grob': 'groblje', ploca: 'spomen-ploca',
    0: 'istaknut', 8: 'muzej', 9: 'statua', 10: 'bista', 11: 'spomen-obelezje', 12: 'spomen-ploca'}))
    assert.deepEqual(razresiVrste(pre), doVrste(posle), pre)
})

test('stanica ture mora biti u izabranoj oblasti i imati potvrđenu lokaciju', () => {
  const rows = [spomenik('dobar'), spomenik('dalek', 'spomenik', {istaknut: true, koordinate: {lat: 43, lng: 20.5}}),
    spomenik('druga-drzava', 'spomenik', {istaknut: true, drzava: 'Croatia'}), spomenik('priblizan', 'spomenik', {istaknut: true, priblizno: true}),
    spomenik('samo-naselje', 'spomenik', {bezLokacije: true}),
    spomenik('ostecen', 'spomenik', {stanje: 'ostecen'})]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, nivoiVaznosti)), ['dobar', 'ostecen'])
})

test('koridor prati i sredinu putanje, a ne samo krajnje tačke ili pravougaonik', () => {
  const koridor = {drzave: ['Serbia'], putanja: [[44, 20], [45, 21]], sirinaKm: 5}
  assert.deepEqual(ids(izaberiStanice([spomenik('sredina'), spomenik('van', 'spomenik', {istaknut: true, koordinate: {lat: 44, lng: 21}})], koridor, nivoiVaznosti)), ['sredina'])
})

test('jednak prioritet daje stabilan izbor, nezavisno od redosleda baze', () => {
  const rows = [spomenik('z'), spomenik('a'), spomenik('m')]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, ['spomenik'])), ids(izaberiStanice([...rows].reverse(), oblast, ['spomenik'])))
})

test('gradska tura prihvata delove grada, ali ne susedno mesto u istom pravougaoniku', () => {
  const rows = [spomenik('centar'), spomenik('deo', 'spomenik', {mesto: 'Grad (Centar)'}), spomenik('sused', 'spomenik', {istaknut: true, mesto: 'Drugi grad'})]
  assert.deepEqual(ids(izaberiStanice(rows, {...oblast, mesta: ['Grad']}, nivoiVaznosti)), ['centar', 'deo'])
})

test('poligon i država zajedno određuju oblast, bez promene ulazne baze', () => {
  const rows = [spomenik('unutra', 'spomenik', {koordinate: {lat: 44.2, lng: 20.2}}),
    spomenik('izvan', 'spomenik', {koordinate: {lat: 44.9, lng: 20.9}}),
    spomenik('druga-drzava', 'spomenik', {drzava: 'Croatia'})]
  const pre = structuredClone(rows)
  const trougao = {drzave: ['Serbia'], poligon: [[44, 20], [45, 20], [44, 21]]}
  assert.deepEqual(ids(izaberiStanice(rows, trougao, ['spomenik'])), ['unutra'])
  trougao.poligon.reverse()
  assert.deepEqual(ids(izaberiStanice(rows, trougao, ['spomenik'])), ['unutra'], 'redosled temena ne menja oblast')
  assert.deepEqual(rows, pre)
})

test('koridor uključuje tačke uz svaku deonicu i krajnju tačku, ali ne i produžetak puta', () => {
  const koridor = {drzave: ['Serbia'], putanja: [[44, 20], [44, 20], [45, 20], [45, 21]], sirinaKm: 2}
  const tacka = (id, lat, lng) => spomenik(id, 'spomenik', {koordinate: {lat, lng}})
  const rows = [tacka('prva', 44.5, 20.01), tacka('druga', 45.01, 20.5),
    tacka('kraj', 45, 21.01), tacka('produzetak', 45, 21.1), tacka('precica', 44.5, 20.5)]
  assert.deepEqual(ids(izaberiStanice(rows, koridor, ['spomenik'])), ['druga', 'kraj', 'prva'])
})
