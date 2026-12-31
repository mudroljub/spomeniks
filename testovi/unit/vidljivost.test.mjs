import {test} from 'node:test'
import assert from 'node:assert/strict'
import Vidljivost, {zumSvih} from '../../src/utils/vidljivost.js'

const strana = 20 // ikonica je kvadrat iznad svoje tačke

/** Marker bez Leaflet-a: x i y su pikseli na zumu 15, a svaki dalji zum ih prepolovi. */
const marker = (id, x, {y = 0, prioritet = 1, najmanjiZum = 0, celina, vrsta = 'spomenik', brojBisti = 0} = {}) => ({
  spomen: {id, celina, vrsta}, prioritet, najmanjiZum, brojBisti,
  tacka: zum => ({x: x * 2 ** (zum - zumSvih), y: y * 2 ** (zum - zumSvih)}),
  okvirZnaka(zum) {
    const mesto = this.tacka(zum)
    return {levo: mesto.x - strana / 2, desno: mesto.x + strana / 2, gore: mesto.y - strana, dole: mesto.y}
  },
  okvirNaEkranu(zum) { return this.okvirZnaka(zum) },
})

const prikaz = ostalo => ({
  zum: zumSvih, telefon: false, uKadru: () => true, uOkolini: () => true,
  izabran: null, stanice: new Set(), oznacen: () => false, ...ostalo,
})
const izaberi = (vidljivost, ostalo) => vidljivost.izaberi(prikaz(ostalo)).vidljivi
const idjevi = vidljivi => vidljivi.map(({marker: {spomen}}) => spomen.id).sort()
const vidi = (vidljivost, ostalo) => idjevi(izaberi(vidljivost, ostalo))
const nadji = (vidljivi, id) => vidljivi.find(({marker: {spomen}}) => spomen.id === id)

test('u sudaru ostaje važniji, a manje važan se vidi čim mu se oslobodi mesto', () => {
  const vidljivost = new Vidljivost([marker('manji', 0), marker('vazniji', 15, {prioritet: 2})])
  assert.deepEqual(vidi(vidljivost), ['vazniji'])
  assert.deepEqual(vidi(vidljivost, {zum: 16}), ['manji', 'vazniji'])
})

test('među jednako važnima u sudaru uvek ostaje isti, bez obzira na redosled u spisku', () => {
  const [a, b] = [marker('a', 0), marker('b', 5)]
  assert.deepEqual(vidi(new Vidljivost([a, b])), ['a'])
  assert.deepEqual(vidi(new Vidljivost([b, a])), ['a'])
})

test('spomenik čeka svoj zum, osim u pretrazi, u ruti i sa oznakom', () => {
  const markeri = [marker('a', 0, {najmanjiZum: 12})]
  assert.deepEqual(vidi(new Vidljivost(markeri), {zum: 11}), [])
  assert.deepEqual(vidi(new Vidljivost(markeri), {zum: 12}), ['a'])
  assert.deepEqual(vidi(new Vidljivost(markeri, true), {zum: 6}), ['a'])
  assert.deepEqual(vidi(new Vidljivost(markeri), {zum: 6, stanice: new Set(['a'])}), ['a'])
  assert.deepEqual(vidi(new Vidljivost(markeri), {zum: 6, oznacen: id => id === 'a'}), ['a'])
})

test('spomenik van okoline kadra se ne crta', () => {
  const vidljivost = new Vidljivost([marker('blizu', 0), marker('daleko', 500)])
  assert.deepEqual(vidi(vidljivost, {uOkolini: ({spomen}) => spomen.id === 'blizu'}), ['blizu'])
})

test('u sudaru označen spomenik istiskuje važniji, a izabran i stanice ostaju uvek', () => {
  const markeri = [marker('vazan', 0, {prioritet: 9}), marker('a', 5), marker('b', 10)]
  const vidljivost = new Vidljivost(markeri)
  assert.deepEqual(vidi(vidljivost, {oznacen: id => id === 'a'}), ['a'])
  assert.deepEqual(vidi(vidljivost, {stanice: new Set(['a', 'b'])}), ['a', 'b'])
  assert.deepEqual(vidi(vidljivost, {izabran: markeri[1], stanice: new Set(['b'])}), ['a', 'b'])
})

test('na telefonu između ikonica mora da ostane razmak, osim na početnoj mapi', () => {
  const razmaknuti = zum => new Vidljivost([marker('a', 0), marker('b', 25 * 2 ** (zumSvih - zum))])
  assert.deepEqual(vidi(razmaknuti(8), {zum: 8}), ['a', 'b'])
  assert.deepEqual(vidi(razmaknuti(8), {zum: 8, telefon: true}), ['a'])
  assert.deepEqual(vidi(razmaknuti(7), {zum: 7, telefon: true}), ['a', 'b'])
})

test('manje važne ikonice na telefonu zauzimaju mesto za prst', () => {
  const par = najmanjiZum => new Vidljivost([marker('a', 0, {najmanjiZum}), marker('b', 40, {najmanjiZum})])
  assert.deepEqual(vidi(par(9), {telefon: true}), ['a', 'b'])
  assert.deepEqual(vidi(par(10), {telefon: true}), ['a'])
})

test('celina izdaleka predstavlja svoje spomenike i nosi njihov broj, a udaljen se odvaja ranije', () => {
  const vidljivost = new Vidljivost([
    marker('park', 0, {prioritet: 5}),
    marker('blizak', 30, {celina: 'park'}), marker('udaljen', 160, {celina: 'park'}),
  ])
  const park = zum => {
    const vidljivi = izaberi(vidljivost, {zum})
    return [idjevi(vidljivi), nadji(vidljivi, 'park').broj]
  }
  assert.deepEqual(park(12), [['park'], 2])
  assert.deepEqual(park(13), [['park', 'udaljen'], 1], '160 piksela na zumu 15 je 40 na zumu 13')
  assert.deepEqual(park(15), [['blizak', 'park', 'udaljen'], 0])
})

test('spomenik celine skriven zbog gužve ostaje u njenom broju', () => {
  const vidljivi = izaberi(new Vidljivost([
    marker('park', 0, {prioritet: 5}), marker('a', 100, {celina: 'park', prioritet: 2}), marker('b', 105, {celina: 'park'}),
  ]))
  assert.deepEqual(idjevi(vidljivi), ['a', 'park'])
  assert.equal(nadji(vidljivi, 'park').broj, 1)
})

test('kad filter isključi celinu, njeni spomenici se vide kao i ostali', () => {
  assert.deepEqual(vidi(new Vidljivost([marker('deo', 30, {celina: 'park'})]), {zum: 8}), ['deo'])
})

test('u pretrazi se broj delova ne prikazuje, a zbirne biste uvek nose svoj', () => {
  const markeri = [marker('biste', 0, {vrsta: 'biste', brojBisti: 7}), marker('park', 100, {prioritet: 5}), marker('deo', 103, {celina: 'park'})]
  const brojevi = trazi => {
    const vidljivi = izaberi(new Vidljivost(markeri, trazi))
    return ['biste', 'park'].map(id => nadji(vidljivi, id).broj)
  }
  assert.deepEqual(brojevi(true), [7, 0])
  assert.deepEqual(brojevi(false), [7, 1], 'van pretrage park nosi broj skrivenog dela')
})

test('broj celine obuhvata i njene spomenike van kadra dok ih ona predstavlja', () => {
  const vidljivost = new Vidljivost([marker('park', 0, {prioritet: 5}), marker('deo', 160, {celina: 'park'})])
  const broj = zum => nadji(izaberi(vidljivost, {zum, uOkolini: ({spomen}) => spomen.id === 'park'}), 'park').broj
  assert.deepEqual([broj(12), broj(13)], [1, 0])
})

test('izabran skriveni deo staje uz celinu, na slobodnu stranu, a celina ostaje na mestu', () => {
  const deo = marker('deo', 10, {celina: 'park'})
  const park = marker('park', 0, {prioritet: 5})
  const okolo = vidljivost => izaberi(vidljivost, {zum: 14, izabran: deo})
  const sami = okolo(new Vidljivost([park, deo]))
  assert.deepEqual(idjevi(sami), ['deo', 'park'])
  assert.equal(nadji(sami, 'park').pomak, undefined)
  assert.ok(nadji(sami, 'deo').pomak[0] > 0, 'prvo desno od celine')

  const saSusedom = okolo(new Vidljivost([park, deo, marker('sused', 50, {prioritet: 3})]))
  assert.deepEqual(idjevi(saSusedom), ['deo', 'park', 'sused'])
  assert.ok(nadji(saSusedom, 'deo').pomak[0] < 0, 'desno stoji sused, pa ide levo')
})

test('kad oko celine nema mesta, izabran deo sklanja suseda, ali ne i stanicu rute', () => {
  const deo = marker('deo', 10, {celina: 'park'})
  const susedi = [marker('desno', 50, {prioritet: 3}), marker('levo', -50, {prioritet: 3}),
    marker('dole', 0, {y: 50, prioritet: 3}), marker('gore', 0, {y: -50, prioritet: 3})]
  const vidljivost = new Vidljivost([marker('park', 0, {prioritet: 5}), deo, ...susedi])
  assert.deepEqual(vidi(vidljivost, {zum: 14, izabran: deo}), ['deo', 'dole', 'gore', 'levo', 'park'])
  assert.deepEqual(vidi(vidljivost, {zum: 14, izabran: deo, stanice: new Set(['desno'])}), ['deo', 'desno', 'dole', 'gore', 'levo', 'park'])
})

test('izabran deo koji je već u ruti ostaje na svom mestu', () => {
  const deo = marker('deo', 10, {celina: 'park'})
  const vidljivi = izaberi(new Vidljivost([marker('park', 0, {prioritet: 5}), deo]), {izabran: deo, stanice: new Set(['deo'])})
  assert.equal(nadji(vidljivi, 'deo').pomak, undefined)
})

test('filtriran prikaz se dopunjava manje važnima dok ih ne bude koliko u merilu', () => {
  const vazni = [0, 100, 200].map((x, i) => marker(`vazan-${i}`, x * 32, {prioritet: 9}))
  const lokalni = [400, 500, 600, 700].map((x, i) => marker(`lokalni-${i}`, x * 32, {prioritet: 4 - i, najmanjiZum: 14}))
  const filtrirani = [vazni[0], ...lokalni]
  const merilo = [...vazni, ...lokalni]
  assert.deepEqual(vidi(new Vidljivost(filtrirani), {zum: 10}), ['vazan-0'], 'bez merila nema dopune')
  assert.deepEqual(vidi(new Vidljivost(filtrirani, false, merilo), {zum: 10}), ['lokalni-0', 'lokalni-1', 'vazan-0'])
  assert.deepEqual(vidi(new Vidljivost(lokalni, false, []), {zum: 10}), ['lokalni-0'], 'mapa ne ostaje prazna ni kad je merilo prazno')
})

test('dopuna ne odvaja spomenike od njihove celine, a ni u merilu se oni ne broje', () => {
  const park = marker('park', 0, {prioritet: 5})
  const delovi = [marker('deo-1', 70, {celina: 'park'}), marker('deo-2', -70, {celina: 'park'})] // na zumu 14 staju pored nje, ali se još ne odvajaju
  const drugi = [marker('a', 3200, {najmanjiZum: 15}), marker('b', 6400, {najmanjiZum: 15})]
  const vazni = [marker('v-1', 9600), marker('v-2', 12800)]
  assert.deepEqual(vidi(new Vidljivost([park, ...delovi], false, [park, ...delovi, ...vazni]), {zum: 14}), ['park'])
  assert.deepEqual(vidi(new Vidljivost(drugi, false, [park, ...delovi]), {zum: 14}), ['a'], 'park i delovi su u merilu jedan')
})

test('na najvećem zumu se vide sve ikonice: najvažnija na svojoj tački, a ostale oko nje bez preklapanja', () => {
  const biste = Array.from({length: 25}, (_, i) => marker(`b-${i}`, 0, {prioritet: i}))
  const vidljivost = new Vidljivost([...biste, marker('dalje', 1000)])
  const raspored = ostalo => izaberi(vidljivost, {najveciZum: true, ...ostalo})
  const vidljivi = raspored()
  assert.equal(vidljivi.length, 26)
  assert.deepEqual([nadji(vidljivi, 'b-24').pomak, nadji(vidljivi, 'dalje').pomak], [[0, 0], [0, 0]])
  const mesta = vidljivi.map(({marker: m, pomak: [dx, dy]}) => [m.tacka(zumSvih).x + dx, dy])
  mesta.forEach(([x, y], i) => mesta.slice(i + 1).forEach(([x2, y2]) =>
    assert.ok(Math.abs(x - x2) >= strana || Math.abs(y - y2) >= strana, 'ikonice se preklapaju')))

  const pomaci = spisak => Object.fromEntries(spisak.map(({marker: {spomen}, pomak}) => [spomen.id, pomak]))
  assert.deepEqual(pomaci(raspored({izabran: biste[3]})), pomaci(vidljivi), 'izbor ne pomera ikonice')
  assert.deepEqual(nadji(raspored({stanice: new Set(['b-3'])}), 'b-3').pomak, [0, 0], 'stanica stoji uz svoj broj')

  const priblizan = marker('priblizan', 0, {prioritet: 9})
  priblizan.spomen.priblizno = true
  const par = izaberi(new Vidljivost([priblizan, marker('tacan', 0)]), {najveciZum: true})
  assert.deepEqual(nadji(par, 'tacan').pomak, [0, 0], 'tačno lociran ostaje na tački i uz važniji približan')
  assert.notDeepEqual(nadji(par, 'priblizan').pomak, [0, 0])
})

test('na računaru su u delu mape najviše četiri najvažnije ikonice, a izbliza sve', () => {
  // šest ikonica u istom kvadratu od 256 piksela na zumu 12, dovoljno razmaknutih i za telefon
  const sestorka = najmanjiZum => Array.from({length: 6}, (_, i) =>
    marker(`s-${i}`, (20 + i % 3 * 80) * 8, {y: (60 + Math.floor(i / 3) * 100) * 8, prioritet: i, najmanjiZum}))
  const vidljivost = new Vidljivost([...sestorka(11), marker('susedni-deo', 300 * 8, {y: 60 * 8, najmanjiZum: 11})])
  const najvazniji = ['s-2', 's-3', 's-4', 's-5', 'susedni-deo']
  const svi = ['s-0', 's-1', ...najvazniji]
  assert.deepEqual(vidi(vidljivost, {zum: 12}), najvazniji)
  assert.deepEqual(vidi(vidljivost, {zum: zumSvih}), svi)
  assert.deepEqual(vidi(vidljivost, {zum: 12, telefon: true}), svi)
  assert.deepEqual(vidi(vidljivost, {zum: 12, stanice: new Set(['s-0'])}), ['s-0', 's-3', 's-4', 's-5', 'susedni-deo'])
  assert.equal(vidi(new Vidljivost(sestorka(8)), {zum: 12}).length, 6, 'važni ostaju svi')
  assert.equal(vidi(new Vidljivost(sestorka(11), true), {zum: 12}).length, 6, 'i mali rezultat pretrage')
})

test('mali rezultat pretrage se crta uvećano, a veliki ne', () => {
  const uvecano = (broj, trazi) => new Vidljivost(Array.from({length: broj}, (_, i) => marker(`s-${i}`, i * 100)), trazi).izaberi(prikaz()).uvecano
  assert.deepEqual([uvecano(30, true), uvecano(31, true), uvecano(5, false)], [true, false, false])
})

test('spomenik iz linka se vidi i kad ga izbor ne sadrži', () => {
  const izLinka = marker('iz-linka', 0)
  assert.deepEqual(vidi(new Vidljivost([marker('a', 5, {prioritet: 9})]), {izabran: izLinka, vanIzbora: izLinka}), ['iz-linka'])
})
