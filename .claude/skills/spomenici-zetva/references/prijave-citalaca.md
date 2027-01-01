# Prijave čitalaca

Mejl sastavlja `src/utils/prijava.js`, a stiže kao „Dopuna podataka: <naziv>“ („Monument update“) ili „Dodaj spomenik“ („Add a monument“).

## Bez agenta

Korisnik u Gmailu na mejlu izabere „Preuzmi poruku“ i pokrene `npm run prijave` (korisnik, 2026-12-28). [Alat](../../../../alati/prijave.py) sam nađe `.eml` u Downloads, prepozna spomenik po linku i posle potvrde upiše fotografiju i polja „Natpis“, „Godina podizanja“ i „Autor spomenika“, bez sečenja slike i prekucavanja.

- Mejl uvek ima sva polja, prazna, jer i podatak koji već imamo može biti pogrešan. Popunjeno polje ili nova slika zamenjuju naš podatak, jer čovek na terenu ima bolji uvid (korisnik, 2026-12-28); alat pokaže staro i novo, pita jednom, a staru vrednost čuva u evidenciji odluka.
- Tekst iz „Ostalo“ samo ispiše. Ne upisuje opis, naziv, vrstu, tačku ni spomenike bez lokacije.
- Oznake polja čita iz `src/utils/jezik.js`, pa se menjaju samo tamo.

## Kad mejl dobije agent

Nalepljen mejl ili poslat `.eml` je nalog za upis, bez dodatnog pitanja.

- **Dopuna:** zapis već postoji, a ID je u linku `spomeniks/#<id>`. Mejl iz starijeg izdanja umesto toga ima Google link sa koordinatama prepisanim iz našeg zapisa: po njima nađi zapis, ali to nije nov podatak o lokaciji; to je tek link koji čitalac sam doda.
- **Nov predlog:** prvo proveri blizinu i naziv u svim spiskovima, pa [obuhvat](standard.md#obuhvat).

Postupak za dopunu:

1. Pogledaj fotografiju i uvećaj natpis. Imena, godine i tekst uporedi sa porukom; kad se razlikuju, važi ono što se jasno vidi na ploči, a zaklonjeno se dopunjuje iz poruke.
2. Pročitaj postojeći zapis, njegov izvor i susedne spomenike u istom mestu, da fotografija ne ode pogrešnom.
3. Dopuni sve što prijava daje: sliku, `natpis`, `opis` na oba jezika, `polozaj`, konkretniji `naziv` i `nazivEn` umesto opšteg, a tačku samo iz novog linka čitaoca. Proveri i `vrsta` prema slici.
4. Potpis slike je „Ime Prezime, fotografija iz korisničke prijave“, bez mejl adrese pošiljaoca bilo gde u projektu.
5. U `data/provere/odluke.json` dodaj odluku sa starim i novim vrednostima, SHA-256 fotografije i granicama: šta je poznato samo iz prijave, a šta se ne vidi na slici.
6. Obradi sliku i proveri podatke po [skilu provere](../../spomenici-provera/SKILL.md#obrada-novih-slika).
