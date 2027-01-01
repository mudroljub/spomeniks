// Pokrivenost ruskog: šta god aplikacija prikazuje iz podataka i rečnika ima prevod, a paketi nemaju suvišnih ključeva.
// Podatke bez prevoda ispisuje i popunjava alati/ruski.py.
import '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {ucitajBazu} from '../../alati/baza.mjs'
import {cuven, vrstePoVaznosti} from '../../src/utils/vaznost.js'

const koren = new URL('../../', import.meta.url)
const tekst = fajl => readFileSync(new URL(fajl, koren), 'utf8')
const procitaj = fajl => JSON.parse(tekst(fajl))

test('rečnik ima svaki tekst interfejsa, sa istim brojem vrednosti, i nijedan suvišan', () => {
  const {tekstovi, drzave} = procitaj('data/prevodi-ru-ui.json')
  const kod = tekst('src/utils/jezik.js')
  const [, deo] = kod.match(/const tekstovi = (\{[\s\S]*?\n\})/)
  const domaci = new Function(`const jednina = () => true, malo = () => true; return ${deo}`)()
  assert.deepEqual(Object.keys(tekstovi).sort(), Object.keys(domaci).sort())
  for (const [kljuc, {sh}] of Object.entries(domaci)) {
    const oblici = typeof sh === 'function' && typeof tekstovi[kljuc] === 'object' ? tekstovi[kljuc] : {svi: tekstovi[kljuc]}
    if (typeof sh === 'object') assert.deepEqual(Object.keys(tekstovi[kljuc]).sort(), Object.keys(sh).sort(), kljuc)
    else for (const oblik of Object.values(oblici))
      assert.equal(oblik.match(/\{\{\w+\}\}/g)?.length ?? 0, typeof sh === 'function' ? sh.length : 0, kljuc)
  }
  for (const vrsta of vrstePoVaznosti) assert.ok(tekstovi[vrsta], vrsta)
  const [, spisakDrzava] = kod.match(/const drzave = (\{[\s\S]*?\n\})/)
  assert.deepEqual(Object.keys(drzave).sort(), Object.keys(new Function(`return ${spisakDrzava}`)()).sort())
})

test('svaki naziv, natpis, posveta, tura i ostali podaci sa kartice imaju ruski prevod, a paketi ništa suvišno', () => {
  const provera = spawnSync('python', ['-I', '-B', 'alati/ruski.py', '--proveri'], {cwd: koren, encoding: 'utf8'})
  assert.equal(provera.status, 0, provera.stdout + provera.stderr)
})

test('svaki čuveni spomenik ima ruski opis', () => {
  const {opisi} = procitaj('data/prevodi-ru-detalji.json')
  assert.deepEqual(ucitajBazu().filter(s => cuven(s) && !opisi[s.id]).map(s => s.id), [])
})

test('ruski opisi vode na iste posvete kao domaći', () => {
  const {opisi} = procitaj('data/prevodi-ru-detalji.json')
  const veze = opis => opis.match(/\]\([\w-]+\)/g)?.sort().join() ?? ''
  const prevedeni = ucitajBazu().filter(s => s.opis?.sh && opisi[s.id])
  assert.deepEqual(prevedeni.filter(s => veze(opisi[s.id]) !== veze(s.opis.sh)).map(s => s.id), [])
})
