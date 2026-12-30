import '../okruzenje.mjs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {normalizuj} from '../../src/utils/helpers.js'
import {ekavica, osnove} from '../../src/utils/padezi.js'

const osnoveReci = rec => osnove(ekavica(normalizuj(rec)))
const istaRec = (prva, druga) => osnoveReci(prva).some(osnova => osnoveReci(druga).includes(osnova))

test('padeži iste reči imaju zajedničku osnovu', () => {
  for (const par of [
    'Petar Petru', 'Drapšin Drapšina', 'Ivo Ivi', 'Pavao Pavlu', 'Pavel Pavla', 'Vrabec Vrabcu', 'Jože Jožetu',
    'Popovska Popovskoj', 'Marija Marije', 'borac borcima', 'borac boraca', 'dijete djeca', 'djeci dece', 'talac taoca', 'taocima talaca', 'žrtve žrtava', 'ustanak ustanku',
    'heroj herojima', 'spomenik spomenici', 'vojnik vojnicima', 'talcem talcev', 'žrtvam žrtve', 'борци борците',
  ]) assert.equal(istaRec(...par.split(' ')), true, par)
})

test('ekavica i ijekavica su ista reč', () => {
  for (const par of ['strijeljanim streljanima', 'mjesto mesta', 'cvijet cvet', 'Srijem Srema', 'djeca deci', 'vijeće veća'])
    assert.equal(istaRec(...par.split(' ')), true, par)
  for (const rec of ['marije', 'sarajevo', 'partije']) assert.equal(ekavica(rec), rec)
})

test('različite reči nemaju zajedničku osnovu', () => {
  for (const par of ['Petar Pavle', 'Marko Marija', 'partizan partija', 'Slavko Slavonija', 'borac borba', 'Vlada Vladimir'])
    assert.equal(istaRec(...par.split(' ')), false, par)
})
