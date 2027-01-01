# Android aplikacija

Aplikacija se za Google Play pakuje kao TWA (Trusted Web Activity) i prikazuje sajt `mudroljub.github.io/spomeniks` preko celog ekrana. Sadržaj karte se ažurira objavom sajta. Promena ikone aplikacije ili slike na početnom ekranu traži novi Android paket. Capacitor (fajlovi u paketu) dolazi u obzir tek ako zatreba nešto što veb ne može, npr. obaveštenja u pozadini.

## Stanje (29. 12. 2026)

- Zatvoreno testiranje je u toku, sa izdanjem 1.0.1 (`versionCode` 2). Prijavljeno je 12 testera, a 14 dana je puno oko 6. 1. 2027. ako niko ne odustane. Link za prijavu: `https://play.google.com/apps/testing/io.github.mudroljub.spomeniks`. Računaju se samo oni koji instaliraju aplikaciju i ostanu prijavljeni svih 14 dana. Dalji koraci su u [TODO odeljku README-a](../README.md#todo).
- Rad bez interneta uključuje se pre javnog izlaska na Play (korisnik, 27. 12. 2026); do tada `devMode` ostaje uključen. Posle njegovog isključivanja svaka izmena podataka traži nov otisak izdanja.

## Početni ekran

Logo se vidi na ikoni aplikacije i na početnom ekranu pri pokretanju. Ikone su u [veb manifestu](../manifest.json).

Pri izradi narednog paketa koristiti slike iz važećeg manifesta u poljima **Icon URL** i **Maskable icon URL**. Za objavu treba potvrditi da je `versionCode` veći od poslednjeg otpremljenog, potpisati paket postojećim ključem za otpremanje i proveriti ikonu aplikacije i početni ekran posle instaliranja ažuriranja. [Uputstvo za ažuriranje u PWABuilder-u](https://github.com/pwa-builder/PWABuilder/blob/main/docs/builder/android.md#update-existing-pwa)

## Koraci

1. **Objava sajta**: po [postupku objavljivanja](OBJAVLJIVANJE.md).
2. **Paket**: na [PWABuilder](https://www.pwabuilder.com) uneti adresu sajta i izabrati Android. Dobija se `.aab` za Play i ključ za potpisivanje, koji treba sačuvati: bez njega nema novih verzija. Ista stvar lokalno može da se uradi alatom Bubblewrap (Node i JDK). Paket je napravljen 9. 11. 2026. (ID `io.github.mudroljub.spomeniks`); zip sa ključem i lozinkom (`Spomeniks - Google Play package.zip`) čuva se na ličnom Google Drive-u, nikad u repozitorijumu ni na poslovnom OneDrive-u.
3. **Veza sajta i aplikacije**: PWABuilder daje `assetlinks.json`. Fajl mora biti u korenu domena, `mudroljub.github.io/.well-known/assetlinks.json`, dakle u repozitorijumu `mudroljub.github.io`, a ne u ovom. Bez njega aplikacija prikazuje adresnu traku pregledača. Repozitorijum ima `.nojekyll`, pa GitHub Pages objavljuje i fasciklu `.well-known`. Play aplikaciju ponovo potpisuje svojim ključem (Play App Signing), pa su u `assetlinks.json` oba SHA-256 otiska: ključa iz PWABuilder-a i Play ključa (dodat 22. 12. 2026; u Play Console: Protected with Play → Play Store protection → Play app signing).
4. **Google Play Console** (25 USD jednokratno):
   - nalog;
   - stranica sa politikom privatnosti (aplikacija ne šalje lokaciju nikome, a oznake čuva samo na telefonu);
   - upitnik „Data safety“;
   - snimci ekrana i opis;
   - zatvoreno testiranje sa 12 testera tokom 14 dana, koje se traži od novih ličnih naloga.
5. **Provera na telefonu**: instalirati iz zatvorenog testiranja i proveriti lokaciju, deljenje linka spomenika i povratak dugmetom „nazad“.
