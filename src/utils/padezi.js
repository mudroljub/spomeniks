// @ts-check

// Lako svođenje na osnovu (light stemming), za domaće jezike zajedno. Zvanični srpski Snowball ne povezuje
// lična imena sa nepostojanim a (Petar–Petru), a ona su ovde najčešći upit.
const nastavci = [
  'ama', 'ima', 'etu', 'eta', 'omu', 'emu', 'oga', 'ega', 'ite', 'og', 'oj', 'om', 'em', 'am', 'ih', 'im', 'ot',
  'a', 'e', 'i', 'o', 'u',
]
const najkracaOsnova = 2
const sibilarizacija = {c: 'k', z: 'g', s: 'h'}

/** Ijekavica i ekavica daju istu reč (strijeljanima – streljanima, mjesto – mesto), po pravilu iz srpskog Snowball-a.
 * @param {string} rec normalizovana reč */
export const ekavica = rec => rec.replace(/([^aeiou\d])i?je(?=[^aeiou\d])/g, '$1e')

/** Petar i Petr-u, Pavel i Pavl-u imaju istu osnovu tek bez nepostojanog samoglasnika, a Pavao i kad se o vrati u l. */
const bezNepostojanog = osnova => osnova.replace(/ao$/, 'l').replace(/([^aeiou])[ae]([ln]j|[^aeiou])$/, '$1$2')

// oblici koje nastavci ne povezuju, a česti su u nazivima
const nepravilne = new Map([
  ['deca', 'dete'], ['deci', 'dete'], ['decu', 'dete'], ['decom', 'dete'],
  ['taoca', 'talac'], ['taoce', 'talac'], ['taocem', 'talac'], ['taocu', 'talac'], ['taoci', 'talac'], ['taocima', 'talac'],
])

/** Moguće osnove reči: dve reči su isti pojam u različitim padežima kad im je bar jedna zajednička.
 * @param {string} rec reč svedena na ekavicu
 * @returns {string[]} */
export const osnove = rec => {
  const nadjene = nepravilne.has(rec) ? [rec, ...osnove(nepravilne.get(rec))] : [rec]
  for (const nastavak of nastavci) {
    if (!rec.endsWith(nastavak) || rec.length - nastavak.length < najkracaOsnova) continue
    const osnova = rec.slice(0, -nastavak.length)
    nadjene.push(osnova)
    // vojnik – vojnici, vojnicima
    const suglasnik = sibilarizacija[osnova.slice(-1)]
    if (suglasnik && (nastavak === 'i' || nastavak === 'ima')) nadjene.push(osnova.slice(0, -1) + suglasnik)
  }
  if (rec.endsWith('cev')) nadjene.push(rec.slice(0, -2)) // slovenački talcev, borcev
  return [...new Set(nadjene.map(bezNepostojanog))]
}
