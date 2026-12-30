import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

test('priprema izdanja proverava produkcioni otisak i vraća fajlove kad provera padne', t => {
  const koren = mkdtempSync(join(tmpdir(), 'spomenici-izdanje-'))
  t.after(() => rmSync(koren, {recursive: true, force: true}))
  const podesavanja = 'src/utils/podesavanja.js'
  const razvoj = 'export const devMode = true\r\n'
  const stariWorker = "const VERZIJA = 'staro'; const fajlovi = ['src/utils/podesavanja.js'], naZahtev = [];\r\n"
  mkdirSync(join(koren, 'src/utils'), {recursive: true})
  mkdirSync(join(koren, 'alati'))
  for (const ime of ['izdanje.mjs', 'otisak.mjs']) {
    copyFileSync(new URL(`../../alati/${ime}`, import.meta.url), join(koren, 'alati', ime))
  }
  const upisi = (putanja, kod) => writeFileSync(join(koren, putanja), kod)
  const procitaj = putanja => readFileSync(join(koren, putanja), 'utf8')
  const pokreni = () => spawnSync(process.execPath, ['alati/izdanje.mjs'], {cwd: koren, encoding: 'utf8'})
  upisi(podesavanja, razvoj)
  upisi('sw.js', stariWorker)
  const provera = `from pathlib import Path
import subprocess
assert 'devMode = false' in Path('${podesavanja}').read_text()
subprocess.run(['node', 'alati/otisak.mjs', '--proveri'], check=True)
`

  upisi('alati/integritet.py', provera + 'raise SystemExit(7)\n')
  const neuspeh = pokreni()
  assert.equal(neuspeh.status, 1, neuspeh.stderr)
  assert.match(neuspeh.stdout, /Otisak resursa/)
  assert.equal(procitaj(podesavanja), razvoj)
  assert.equal(procitaj('sw.js'), stariWorker)

  upisi('alati/integritet.py', provera)
  const uspeh = pokreni()
  assert.equal(uspeh.status, 0, uspeh.stderr)
  assert.equal(procitaj(podesavanja), 'export const devMode = false\r\n')
  assert.match(procitaj('sw.js'), /const VERZIJA = '[\da-f]{20}'/)
  const pripremljenWorker = procitaj('sw.js')
  const ponovljeno = pokreni()
  assert.equal(ponovljeno.status, 0, ponovljeno.stderr)
  assert.equal(procitaj('sw.js'), pripremljenWorker)
})
