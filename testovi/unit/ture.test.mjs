import {test} from 'node:test'
import assert from 'node:assert/strict'
import {izaberiStanice, sastaviTure} from '../../src/utils/ture.js'
import {vrstePoVaznosti, pocetneVrsteTura, razresiVrste, najmanjiZum} from '../../src/utils/vaznost.js'

const oblast = {drzave: ['Serbia'], granice: [44, 20, 45, 21]}
const spomenik = (id, vrsta = 'spomenik', ostalo = {}) => ({
  id, vrsta, mesto: 'Grad', drzava: 'Serbia', koordinate: {lat: 44.5, lng: 20.5},
  // ispod praga čuvenih, po redosledu vrsta
  ocena: (vrstePoVaznosti.length - vrstePoVaznosti.indexOf(vrsta)) / 2, prednost: 0, ...ostalo,
})
const ids = rows => rows.map(x => x.id)

test('visoka ocena podiže svaku vrstu, a u turi spomenik i dalje pripada samo svojoj vrsti', () => {
  for (const vrsta of ['spomenik', 'spomen-groblje', 'groblje', 'muzej', 'statua', 'bista', 'spomen-ploca']) {
    const obican = spomenik('obican', vrsta)
    const cuven = spomenik('cuven', vrsta, {ocena: 9})
    assert.equal(najmanjiZum(cuven, 'telefon'), 0)
    assert.ok(najmanjiZum(obican, 'telefon') > 0)
    assert.deepEqual(ids(izaberiStanice([obican, cuven], oblast, [vrsta])), ['cuven', 'obican'])
    assert.deepEqual(izaberiStanice([obican, cuven], oblast, vrstePoVaznosti.filter(v => v !== vrsta)), [])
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
    spomenik('cuven-uklonjen', 'spomenik', {stanje: 'uklonjen', ocena: 0}), spomenik('bolnica', 'muzej', {stanje: 'zatvoren', vrediSpolja: true}),
    spomenik('cuven-zatvoren', 'muzej', {stanje: 'zatvoren', ocena: 0}),
    spomenik('nepotvrdjen-opstanak', 'spomenik', {stanje: 'nepoznato', ocena: 9}),
    spomenik('vojni-krug', 'spomenik', {nepristupacan: true, ocena: 9}),
    spomenik('rusevina', 'spomenik', {stanje: 'rusevine'}), spomenik('ostecen', 'spomenik', {stanje: 'ostecen'}),
  ]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, vrstePoVaznosti)), ['bolnica', 'ostecen', 'rusevina'])
})

test('celina i njeni spomenici su jedna stanica, koju predstavlja najvažniji među izabranima', () => {
  const rows = [spomenik('park', 'spomen-park'), spomenik('statua', 'statua', {celina: 'park'}),
    spomenik('bista', 'bista', {celina: 'park'}), spomenik('sama', 'bista')]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, vrstePoVaznosti)), ['park', 'sama'])
  assert.deepEqual(ids(izaberiStanice(rows, oblast, ['bista'])), ['bista', 'sama'])
  const cuven = spomenik('cuven', 'spomenik', {celina: 'park', ocena: 9})
  assert.deepEqual(ids(izaberiStanice([...rows, cuven], oblast, vrstePoVaznosti)), ['cuven', 'sama'])
})

test('velika tura sa stalnim izborom ima samo čuvene spomenike, bez obzira na izabrane vrste', () => {
  const rows = [spomenik('cuven', 'spomenik', {ocena: 10}), spomenik('cuvena-bista', 'bista', {ocena: 8}),
    spomenik('memorijal', 'spomen-park', {ocena: 11}), spomenik('statua', 'statua'), spomenik('ploca', 'spomen-ploca')]
  const definicija = {id: 'drzava', naziv: {sh: 'Država u NOB', en: 'Country'}, oblast, samoCuveni: true}
  const defs = [definicija, {...definicija, id: 'jugoslavija', najmanjaOcena: 11}]
  for (const vrste of [vrstePoVaznosti, ['statua'], []]) {
    const [obicna, saVisimPragom] = sastaviTure(defs, rows, vrste)
    assert.deepEqual(obicna.spomenici, ['memorijal', 'cuven', 'cuvena-bista'])
    assert.deepEqual(saVisimPragom.spomenici, ['memorijal'])
  }
})

test('tura sadrži samo izabrane vrste, a bez izabrane vrste je prazna', () => {
  const rows = [...vrstePoVaznosti].reverse().map(v => spomenik(v, v))
  const izabrane = vrste => ids(izaberiStanice(rows, oblast, vrste))
  assert.deepEqual(izabrane(['bista', 'muzej']), ['muzej', 'bista'])
  assert.deepEqual(izabrane([]), [])
  assert.deepEqual(izabrane(vrstePoVaznosti), vrstePoVaznosti)
  assert.deepEqual(izabrane(pocetneVrsteTura), vrstePoVaznosti.slice(0, vrstePoVaznosti.indexOf('statua') + 1))
  assert.equal(vrstePoVaznosti[vrstePoVaznosti.indexOf('bista') + 1], 'spomen-kuca')
  assert.equal(vrstePoVaznosti[vrstePoVaznosti.indexOf('spomen-kuca') + 1], 'spomen-obelezje')
  assert.equal(vrstePoVaznosti[vrstePoVaznosti.indexOf('spomen-obelezje') + 1], 'reljef')
  assert.equal(vrstePoVaznosti[vrstePoVaznosti.indexOf('reljef') + 1], 'freska')
  assert.equal(vrstePoVaznosti[vrstePoVaznosti.indexOf('freska') + 1], 'spomen-cesma')
  for (let i = 1; i < vrstePoVaznosti.length; i++) {
    const prethodni = spomenik('prethodni', vrstePoVaznosti[i - 1])
    const sledeci = spomenik('sledeci', vrstePoVaznosti[i])
    assert.ok(najmanjiZum(prethodni, 'telefon') <= najmanjiZum(sledeci, 'telefon'), `${vrstePoVaznosti[i - 1]} mora biti vidljiv pre ili zajedno sa ${vrstePoVaznosti[i]}`)
  }
})

test('sačuvan izbor vrsta se vraća, raniji prag znači tu i sve važnije vrste, a bez izbora važe početne', () => {
  const doVrste = vrsta => vrstePoVaznosti.slice(0, vrstePoVaznosti.indexOf(vrsta) + 1)
  assert.deepEqual(razresiVrste('["bista","muzej"]'), ['muzej', 'bista'])
  for (const neispravno of [null, '', 'nepoznat', '[]', '["nepoznata"]', '[pokvareno', '0', 'istaknut', '["istaknut"]'])
    assert.deepEqual(razresiVrste(neispravno), pocetneVrsteTura, String(neispravno))
  for (const [pre, posle] of Object.entries({statua: 'statua', groblje: 'groblje', lokalni: 'spomen-obelezje', kompleks: 'spomen-park', 'spomen-grob': 'groblje', ploca: 'spomen-ploca',
    8: 'muzej', 9: 'statua', 10: 'bista', 11: 'spomen-obelezje', 12: 'spomen-ploca'}))
    assert.deepEqual(razresiVrste(pre), doVrste(posle), pre)
})

test('stanica ture mora biti u izabranoj oblasti i imati potvrđenu lokaciju', () => {
  const rows = [spomenik('dobar'), spomenik('dalek', 'spomenik', {ocena: 9, koordinate: {lat: 43, lng: 20.5}}),
    spomenik('druga-drzava', 'spomenik', {ocena: 9, drzava: 'Croatia'}), spomenik('priblizan', 'spomenik', {ocena: 9, priblizno: true}),
    spomenik('samo-naselje', 'spomenik', {bezLokacije: true}),
    spomenik('ostecen', 'spomenik', {stanje: 'ostecen'})]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, vrstePoVaznosti)), ['dobar', 'ostecen'])
})

test('koridor prati i sredinu putanje, a ne samo krajnje tačke ili pravougaonik', () => {
  const koridor = {drzave: ['Serbia'], putanja: [[44, 20], [45, 21]], sirinaKm: 5}
  assert.deepEqual(ids(izaberiStanice([spomenik('sredina'), spomenik('van', 'spomenik', {ocena: 9, koordinate: {lat: 44, lng: 21}})], koridor, vrstePoVaznosti)), ['sredina'])
})

test('jednak prioritet daje stabilan izbor, nezavisno od redosleda baze', () => {
  const rows = [spomenik('z'), spomenik('a'), spomenik('m')]
  assert.deepEqual(ids(izaberiStanice(rows, oblast, ['spomenik'])), ids(izaberiStanice([...rows].reverse(), oblast, ['spomenik'])))
})

test('gradska tura prihvata delove grada, ali ne susedno mesto u istom pravougaoniku', () => {
  const rows = [spomenik('centar'), spomenik('deo', 'spomenik', {mesto: 'Grad (Centar)'}), spomenik('sused', 'spomenik', {ocena: 9, mesto: 'Drugi grad'})]
  assert.deepEqual(ids(izaberiStanice(rows, {...oblast, mesta: ['Grad']}, vrstePoVaznosti)), ['centar', 'deo'])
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
