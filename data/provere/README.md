# Provere podataka

Ovde ostaju dopunski izvori, obrazložene odluke, odbijena uparivanja i nerešeni slučajevi. Podaci koje aplikacija prikazuje čuvaju se u glavnoj bazi i spisku bez lokacije.

`zahtevi.json` vodi zahteve po serveru i danu; polje `odbijeno` zabranjuje dalje zahteve do korisnikovog naloga ([pravila](../../.claude/skills/spomenici-zetva/SKILL.md#pravila-prema-serverima)).

Snimci zapisa su skraćeni na trajni ID, razlike u odnosu na bazu pri čišćenju i izvore; nisu potpune kopije tadašnjih zapisa. Potpune ranije verzije su u istoriji gita. Sačuvani datumi fotografija, autorstvo, licence i GPS podaci predstavljaju dokaze; datum izveštaja sam ne potvrđuje današnji opstanak spomenika.

Izveštaji su spojeni po vrsti (fotografije, lociranje, groblja, wiki, izvori, sređivanje, po državama), pod ključem nekadašnjeg imena fajla; nov izveštaj ide kao nov ključ u fajl svoje vrste, a ne u nov fajl.

`slucajevi.json` i `upozorenja.json` nisu izveštaji, nego živi spiskovi po mestu: prvi su otvorena pitanja koja se rešavaju i zatim brišu, drugi trajna upozorenja koja se ne rešavaju. Ispisuju ih `alati/red.py slucajevi` i `alati/red.py upozorenja` ([pravila](../../.claude/skills/spomenici-zetva/references/duplikati-i-stanje.md#sporni-identiteti)).

Nove izveštaje voditi kratko: ID, odluka, dokaz i šta još nedostaje. Ne kopirati celu bazu, stare brojače, pomeranja rednih brojeva, prolazne rezultate testova niti tehničke metapodatke kamere i kodiranja.

Na kraju posla ukloniti privremene skripte, snimke provere i suvišne izveštaje. Završeni radni popisi i planovi brišu se kada su sačuvani u Git istoriji; pre brisanja preneti jedinstvene dokaze i otvorena pitanja u završni pregled i popraviti veze. Ne brisati izvorne knjige, fotografije ni dokaze koji postoje samo u tom fajlu.
