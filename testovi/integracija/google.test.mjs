// Uparivanje Google mesta sa našim spomenicima, bez interneta (alati/google_uparivanje.mjs); nazivi su sa Google mapa, Kragujevac.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sledecaOblast, trebaOtvoriti, upari} from '../../alati/google_uparivanje.mjs'

const tacka = (metaraSeverno = 0) => ({lat: 44 + metaraSeverno / 111320, lng: 20.9})
const nas = (id, naziv, dodatno = {}) => ({id, naziv, mesto: 'Kragujevac', koordinate: tacka(), ocena: 3, slika: 'x.webp', ...dodatno})
const mesto = (cid, naziv, m = 0, dodatno = {}) => ({cid, naziv, opis: 'Споменик', tacka: tacka(m), ...dodatno})
const stanje = (m, ...nasi) => upari([m], nasi)[0].stanje

test('isti spomenik se prepoznaje kroz pismo, padež i grešku u kucanju', () => {
  assert.equal(stanje(mesto('1', 'Spomenik prijateljstva', 4), nas('a', 'Spomenik prijateljstva')), 'siguran')
  assert.equal(stanje(mesto('1', 'Споменик првој Титовој штафети', 5), nas('a', 'Spomenik Prvoj Titovoj štafeti')), 'siguran')
  assert.equal(stanje(mesto('1', 'Spomenik otpora i slovode', 6), nas('a', 'Spomenik otpora i slobode')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Споменик „Талац”', 71), nas('a', 'Spomenik „Talac“ na Metinom brdu')), 'siguran')
  assert.equal(stanje(mesto('1', 'Споменик НОБ', 5), nas('a', 'Spomenik palim borcima')), 'siguran')
})

test('blizina bez istog naziva nije par', () => {
  assert.equal(stanje(mesto('1', 'Spomenik Dragutinu Keseroviću / Споменик Драгутину Кесеровићу', 1), nas('a', 'Spomenik NOB')), 'nebitno')
  assert.equal(stanje(mesto('1', 'Spomenik Radoju Raki Ljutovcu', 27), nas('a', 'Spomenik „Talac“ na Metinom brdu')), 'nebitno')
  assert.equal(stanje(mesto('1', 'Spomenik', 10), nas('a', 'Spomenik Borisu Kidriču')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Споменик НОБ', 5), nas('a', 'Spomenik NOB'), nas('b', 'Spomenik palim borcima')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Споменик Народном хероју Този Драговићу', 221), nas('a', 'Spomenik palim Šumadincima')), 'nov')
  assert.equal(stanje(mesto('1', 'Захвалност Француској')), 'nebitno')
  assert.equal(stanje(mesto('1', 'Spomenik IV i V crnogorskoj brigadi')), 'nov')
  assert.equal(stanje(mesto('1', 'Spomenik IV i V crnogorskoj brigadi', 0, {odbijeno: 'korisnik'})), 'nebitno')
  assert.equal(stanje(mesto('1', 'Spomenik NOB', 5, {opis: 'Аутобуско стајалиште'}), nas('a', 'Spomenik NOB')), 'nebitno')
})

test('delimično isto ime, goli naziv i drugi rat nisu siguran par', () => {
  assert.equal(stanje(mesto('1', 'Споменик Народном хероју Филипу Кљајићу Фићи', 10), nas('a', 'Filip Filipović')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Споменик - Киро Крстев и Димче Мирчев', 10), nas('a', 'Киро Атанасовски Налбатот')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Spomenik', 2), nas('a', 'Spomenik palim borcima')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Spomenik palim borcima', 2), nas('a', 'Spomenik palim borcima')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Spomenik NOB', 48), nas('a', 'Spomenik padlim v NOB')), 'nejasno')
  assert.equal(stanje(mesto('1', 'Споменик жртвама рата 92-95', 9), nas('a', 'Spomenik palim borcima')), 'nebitno')
  assert.equal(stanje(mesto('1', 'Sarajevo Rose - Faculty of Philosophy', 5), nas('a', 'Biste kod Filozofskog fakulteta')), 'nebitno')
  assert.equal(stanje(mesto('1', 'Spomenik palim borcima 1912-1918 i 1941-1945', 5), nas('a', 'Spomenik palim borcima')), 'siguran')
})

test('spomenik dobija najviše jedno Google mesto', () => {
  const dva = [mesto('1', 'Spomenik prijateljstva', 2), mesto('2', 'Споменик пријатељства', 9, {ocena: '5,0'})]
  assert.deepEqual(upari(dva, [nas('a', 'Spomenik prijateljstva')]).map(p => p.stanje), ['drugo', 'siguran'])
  assert.equal(stanje(dva[0], nas('a', 'Spomenik prijateljstva', {googleCid: '9'})), 'drugo')
  assert.equal(stanje(dva[0], nas('a', 'Spomenik prijateljstva', {googleCid: '1'})), 'ima')
})

test('mesto se otvara samo jednom i samo kad nešto rešava', () => {
  const m = mesto('1', 'Spomenik'), siguran = {stanje: 'siguran'}
  assert.equal(trebaOtvoriti(siguran, m, nas('a', 'Spomenik')), false)
  assert.equal(trebaOtvoriti(siguran, m, nas('a', 'Spomenik', {slika: undefined})), true)
  assert.equal(trebaOtvoriti(siguran, m, nas('a', 'Spomenik', {priblizno: true})), true)
  assert.equal(trebaOtvoriti({stanje: 'nejasno'}, m), true)
  assert.equal(trebaOtvoriti({stanje: 'nejasno'}, {...m, otvoreno: {}}), false)
  assert.equal(trebaOtvoriti({stanje: 'nov'}, {...m, imaSliku: false}), false)
})

test('sledeća oblast ima najveći zbir važnosti i nije već pročitana', () => {
  const daleko = {lat: 46, lng: 15}
  const spomenici = [nas('a', 'A'), nas('b', 'B'), nas('c', 'C', {koordinate: daleko, ocena: 4})]
  assert.equal(sledecaOblast(spomenici, []).lat, 44)
  assert.equal(sledecaOblast(spomenici, [tacka()]).lat, 46)
  assert.equal(sledecaOblast(spomenici, [tacka(), daleko]), null)
})
