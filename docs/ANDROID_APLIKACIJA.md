# Android aplikacija

Aplikacija se za Google Play pakuje kao TWA (Trusted Web Activity): prikazuje sajt `mudroljub.github.io/spomeniks` preko celog ekrana, pa svaka izmena sajta odmah stiže i u aplikaciju, bez nove objave. Capacitor (fajlovi u paketu) dolazi u obzir tek ako zatreba nešto što veb ne može, npr. obaveštenja u pozadini.

## Stanje (22. 12. 2026)

- Urađeno: paket (korak 2), `assetlinks.json` objavljen i Google potvrđuje vezu (korak 3), lični Play Console nalog potvrđen (dokument i telefon), aplikacija „Spomeniks“ napravljena, politika privatnosti `https://mudroljub.github.io/spomeniks/privatnost.html` upisana, izjave App content i Store listing popunjeni, staza zatvorenog testiranja „testeri“ napravljena i paket otpremljen.
- Testeri su nađeni i upisani u email listu staze „testeri“. Računaju se samo oni koji prihvate poziv, instaliraju aplikaciju i ostanu prijavljeni 14 dana; treba ih najmanje 12.
- Google je odobrio izdanje 1.0 za zatvoreno testiranje 22. 12. 2026. Staza je aktivna, upisano je 25 testera. Testerima je poslat link za prijavu („Join on the web“); čeka se da se bar 12 prijavi, od kada teče 14 dana: `https://play.google.com/apps/testing/io.github.mudroljub.spomeniks`. Dalji koraci su u TODO odeljku README-a.
- Rad bez interneta za sada ne treba (korisnik, 22. 12. 2026): `devMode` ostaje uključen i ne koči objavu na Play-u. Posle njegovog isključivanja svaka izmena podataka traži nov otisak izdanja.

## Koraci

1. **Objava sajta**: po koracima „Pred objavljivanje“ iz README-a.
2. **Paket**: na [PWABuilder](https://www.pwabuilder.com) uneti adresu sajta i izabrati Android. Dobija se `.aab` za Play i ključ za potpisivanje, koji treba sačuvati: bez njega nema novih verzija. Ista stvar lokalno može da se uradi alatom Bubblewrap (Node i JDK). Paket je napravljen 9. 11. 2026. (ID `io.github.mudroljub.spomeniks`); zip sa ključem i lozinkom (`Spomeniks - Google Play package.zip`) čuva se na ličnom Google Drive-u, nikad u repozitorijumu ni na poslovnom OneDrive-u.
3. **Veza sajta i aplikacije**: PWABuilder daje `assetlinks.json`. Fajl mora biti u korenu domena, `mudroljub.github.io/.well-known/assetlinks.json`, dakle u repozitorijumu `mudroljub.github.io`, a ne u ovom. Bez njega aplikacija prikazuje adresnu traku pregledača. Repozitorijum ima `.nojekyll`, pa GitHub Pages objavljuje i fasciklu `.well-known`. Play aplikaciju ponovo potpisuje svojim ključem (Play App Signing), pa su u `assetlinks.json` oba SHA-256 otiska: ključa iz PWABuilder-a i Play ključa (dodat 22. 12. 2026; u Play Console: Protected with Play → Play Store protection → Play app signing).
4. **Google Play Console** (25 USD jednokratno):
   - nalog;
   - stranica sa politikom privatnosti (aplikacija ne šalje lokaciju nikome, a oznake čuva samo na telefonu);
   - upitnik „Data safety“;
   - snimci ekrana i opis;
   - zatvoreno testiranje sa 12 testera tokom 14 dana, koje se traži od novih ličnih naloga.
5. **Provera na telefonu**: instalirati iz zatvorenog testiranja i proveriti lokaciju, deljenje linka spomenika i povratak dugmetom „nazad“.
