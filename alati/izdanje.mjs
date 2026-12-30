// npm run izdanje: priprema lokalne fajlove za objavu.
import {execFileSync} from 'node:child_process'
import {readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

const koren = new URL('../', import.meta.url)
const podesavanja = new URL('src/utils/podesavanja.js', koren)
const worker = new URL('sw.js', koren)
const opcije = {cwd: fileURLToPath(koren), stdio: 'inherit'}
const devMode = /^export const devMode = (true|false)(?=\r?$)/m

const pripremi = () => {
  const staraPodesavanja = readFileSync(podesavanja, 'utf8')
  const stariWorker = readFileSync(worker, 'utf8')
  const stanje = staraPodesavanja.match(devMode)
  if (!stanje) throw new Error('U src/utils/podesavanja.js nedostaje devMode.')

  let novaPodesavanja = staraPodesavanja
  let noviWorker = stariWorker
  try {
    if (stanje[1] === 'true') {
      novaPodesavanja = staraPodesavanja.replace(devMode, 'export const devMode = false')
      writeFileSync(podesavanja, novaPodesavanja)
    }
    execFileSync(process.execPath, ['alati/otisak.mjs'], opcije)
    noviWorker = readFileSync(worker, 'utf8')
    execFileSync('python', ['-I', '-B', 'alati/integritet.py'], opcije)
  } catch (greska) {
    // Vrati samo sadržaj koji je priprema upravo upisala.
    if (noviWorker !== stariWorker && readFileSync(worker, 'utf8') === noviWorker) writeFileSync(worker, stariWorker)
    if (novaPodesavanja !== staraPodesavanja && readFileSync(podesavanja, 'utf8') === novaPodesavanja) writeFileSync(podesavanja, staraPodesavanja)
    throw greska
  }
}

try {
  pripremi()
  console.log('Izdanje je spremno za proveru rada bez interneta pre objave.')
} catch (greska) {
  console.error(`Priprema izdanja nije uspela. ${greska.message}`)
  process.exitCode = 1
}
