// Stvarni podaci iz data/ zajedno sa kodom aplikacije: ono što bi pri učitavanju ostalo prazno ili neispravno.
import '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'
import {jeClanak, clanakSpomenika} from '../../src/utils/clanci.js'
import {sastaviTure} from '../../src/utils/ture.js'
import {vrstePoVaznosti, pocetneVrsteTura} from '../../src/utils/vaznost.js'
import {izgledMarkera} from '../../src/utils/ikonice.js'
import {naziviStanja} from '../../src/utils/helpers.js'
import {nazivDrzave} from '../../src/utils/jezik.js'
import {ucitajBazu} from '../../alati/baza.mjs'

const koren = new URL('../../', import.meta.url)
const procitaj = fajl => JSON.parse(readFileSync(new URL(fajl, koren), 'utf8'))
const baza = ucitajBazu()
const bezLokacije = procitaj('data/van-mape/bez_lokacije.json')

test('svi izabrani linkovi prolaze proveru, a Topovske šupe imaju članak iz novina', () => {
  for (const s of baza) {
    for (const polje of ['wiki', 'wikiEn'])
      if (s[polje]) assert.ok(jeClanak(s[polje]), `${s.id}: ${s[polje]}`)
    if (!s.wiki && !s.wikiEn) assert.equal(clanakSpomenika(s), undefined)
  }
  const topovske = baza.find(s => s.id === 'beograd-spomen-park-topovske-supe')
  assert.equal(clanakSpomenika(topovske), 'https://www.danubeogradu.rs/2021/01/kultura-secanja-info-tabla-o-logoru-topovske-supe/')
  assert.match(procitaj('data/izvori/izvori.json')[topovske.id], /openstreetmap/)
  const biografija = baza.find(s => s.id === 'maribor-boris-kidric')
  assert.equal(clanakSpomenika(biografija), undefined)
})

test('svaka tura ima stanice pri početnom izboru vrsta, a njen članak je pravi članak', () => {
  const definicije = procitaj('data/ture.json')
  const ture = sastaviTure(definicije, baza, pocetneVrsteTura)
  assert.equal(ture.length, definicije.length)
  for (const tura of ture) {
    assert.ok(tura.spomenici.length > 0, `${tura.id}: tura bez stanica`)
    if (tura.wiki) assert.ok(jeClanak(tura.wiki), `${tura.id}: ${tura.wiki}`)
  }
})

test('svaka vrsta i stanje iz podataka imaju sliku markera, mesto u redosledu i naziv', () => {
  const kombinacije = new Set(baza.map(s => `${s.vrsta}|${s.stanje ?? ''}`))
  for (const kombinacija of kombinacije) {
    const [vrsta, stanje] = kombinacija.split('|')
    assert.ok(vrstePoVaznosti.includes(vrsta), `vrsta bez mesta u redosledu: ${vrsta}`)
    if (stanje) assert.ok(naziviStanja[stanje], `stanje bez naziva: ${stanje}`)
    const {slika} = izgledMarkera({vrsta, stanje: stanje || undefined})
    assert.ok(existsSync(new URL(slika, koren)), `nema slike markera: ${slika}`)
  }
})

test('deo celine bez tačne lokacije preuzima lokaciju celine, osim kad je celina velika više kilometara', () => {
  const kilometri = (a, b) => 111.2 * Math.hypot(a.lat - b.lat, (a.lng - b.lng) * Math.cos(a.lat * Math.PI / 180))
  for (const celina of baza.filter(s => !s.priblizno)) {
    const delovi = baza.filter(s => s.celina === celina.id)
    const priblizni = delovi.filter(s => s.priblizno).map(s => s.id)
    if (!priblizni.length) continue
    const tacke = [celina, ...delovi.filter(s => !s.priblizno)].map(s => s.koordinate)
    const raspon = Math.max(...tacke.flatMap(a => tacke.map(b => kilometri(a, b))))
    assert.ok(raspon >= 2, `${celina.id}: delovi sa približnom lokacijom: ${priblizni.join(', ')}`)
  }
})

test('svaka država iz oba spiska ima domaći naziv', () => {
  for (const drzava of new Set([...baza, ...bezLokacije].map(s => s.drzava)))
    assert.ok(drzava === 'Kosovo' || nazivDrzave(drzava) !== drzava, `država bez prevoda: ${drzava}`)
})
