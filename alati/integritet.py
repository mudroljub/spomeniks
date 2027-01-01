import itertools, json, math, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored alata
from celine import ISHODI, reseni
from red import BELESKE, EVIDENCIJA_IZVORA, ISHODI_CELINA, PO_MESTU, STATUSI
from bodovanje import PRAG_CUVENIH, dodeli_strane, oceni, ucitaj_znake
from zapis import REDOSLED, ISTAKNUTI, OSTALI, IZVORI, IZVORI_STANJA, godina_starog_stanja, PROVERE_SPOMENIKA, POLJA_PROVERE, ucitaj_arhivu, ucitaj_mapu, vidljivi_na_pocetku
from znanje import ZNANJE, neispravno, ucitaj
from neprikazane import neispravne
sys.stdout.reconfigure(encoding='utf-8')
cuveni, ostali = (ucitaj_mapu(f) for f in (ISTAKNUTI, OSTALI))
d = cuveni + ostali
ture = json.load(open('data/ture.json', encoding='utf8'))
autori = json.load(open('data/autori.json', encoding='utf8'))
posvete = json.load(open('data/posvete.json', encoding='utf8'))
greske = collections.defaultdict(list)
VRSTE = {'spomen-park', 'spomenik', 'statua', 'biste', 'bista', 'reljef', 'freska', 'spomen-kuca', 'spomen-obelezje', 'spomen-cesma', 'spomen-ploca', 'groblje', 'spomen-groblje', 'muzej'}
STANJA = {'rusevine', 'uklonjen', 'ostecen', 'zatvoren', 'nepoznato'}
DRZAVE = {'Slovenia', 'Croatia', 'Bosnia and Herzegovina', 'Serbia', 'Montenegro', 'Macedonia', 'Kosovo', 'Italy', 'Austria', 'Hungary', 'Greece'}
POZNATA = set(REDOSLED)
# Ranije proverene celine i pojedinacna obelezja na istoj lokaciji.
POZNATI_BLISKI_PAROVI = {frozenset(par) for par in [
    ('sikole-spomen-dom-i-spomen-muzej-na-stevanskim', 'sikole-sava-dragojevic'),  # bista je u muzeju
    ('jursce-spomenik-na-pokopaliscu', 'jursce-grob-neznanega-partizana'),  # isto groblje
    ('begunje-muzej-talcev', 'begunje-vklenjeni-zapornik'),  # statua stoji u parku ispred ulaza
    ('ruca', 'ruca-bista-ivana-mladena'),  # bista stoji ispred spomenika
    ('korcula-napad-skojevaca-na-tvrdjavu', 'korcula-petru-tasovcu-i-matu-duhovicu'),  # dve ploče na istoj tvrđavi
    ('podovi-spomen-kosturnica', 'podovi-spomenik-palim-borcima'),
    ('kolut', 'kolut-bista-marka-oreskovica'),
    ('jurici-spomenik-nob', 'rusnjak-spomen-dom'),
    # Biste uz spomenik, kosturnicu, na groblju ili u krugu iste ustanove dele njihovu tačku,
    # odluke.json#dopuna-banja-luka-i-okolina-2026-12-24.
    ('boskovici-spomenik-palim-borcima', 'boskovici-bista-milana-radmana'),
    ('potkozarje', 'potkozarje-bista-boska-karalica'),
    ('kotor-varos', 'kotor-varos-bista-rade-licine'),
    ('delibasino-selo-bista-djure-sabljica', 'delibasino-selo-bista-dr-miroslava-zotovica'),
    # Biste i skulptura „Iskra slobode“ u Parku heroja NOB, odluke.json#dopuna-nis-i-okolina-2026-12-24.
    *itertools.combinations((
        'nis-centar', 'nis-bista-sretena-mladenovica-mike', 'nis-bista-miodraga-stanimirovica-mije', 'nis-bista-stanka-paunovica',
        'nis-bista-filipa-filipovica', 'nis-bista-filipa-kljajica-fice', 'nis-bista-konrada-zilnika-slobodana'), 2),
    ('donja-toponica-spomenik-palim-borcima', 'donja-toponica-bista-svetolika-stojanovica-brace'),
    # Dve biste i obeležje obešenima u parku Musala, odluke.json#dopuna-mostar-i-okolina-2026-12-24.
    *itertools.combinations((
        'mostar-spomenik-na-mjestu-vjesanja-alije-rizikala', 'mostar-bista-mladena-balorde', 'mostar-bista-hasana-zahirovica-lace'), 2),
    # Po dve biste u dvorištu iste škole i bista ispred spomen-kuće, odluke.json#dopuna-kragujevac-i-okolina-2026-12-24.
    ('kragujevac-bista-mome-stanojlovica', 'kragujevac-bista-zore-radulovic'),
    ('kragujevac-bista-jovana-popovica', 'kragujevac-bista-josifa-snersona'),
    ('dulene-kuca-vojina-i-zivojina-pavlovica', 'dulene-bista-raje-nedeljkovica'),
    # Pojedinačni grob unutar spomen-groblja deli tačku celine, lociranje.json#veci-gradovi-sledecih-deset-2026-12-28.
    ('novi-sad-spomen-groblje-boraca-nor-a', 'novi-sad-grob-koste-sokice'),
    # spomenik i grobovi na istom partizanskom groblju, odluke.json#veci-gradovi-treca-tura-2026-12-28
    ('zagreb-mirogoj-grobnica-boraca-brigata-italia', 'zagreb-mirogoj-grobovi-palih-boraca'),
    # Dva Matkovićeva spomenika u centru i ploča pohranjena u spomen-sobi, lociranje.json#van-gradova-prva-tura-2026-12-28.
    ('grizane-belgrad-zrtvama-fasizma', 'grizane-spomenik-palim-borcima'),
    ('bolman-spomen-soba-bolmanske-bitke', 'bolman-ploca-stabu-trece-armije'),
    # Biste i centralni spomenik u spomen-parku u Kolodvorskoj, biste na Filozofskom fakultetu i dve biste u dvorištu
    # iste škole dele tačku parka, odnosno ustanove, odluke.json#dopuna-glavni-gradovi-2026-12-24.
    *itertools.combinations((
        'sarajevo-palim-zeljeznicarima', 'sarajevo-pofalici-bista-vase-miskina-crnog-2',
        'sarajevo-pofalici-bista-jusufa-dzonlica', 'sarajevo-pofalici-bista-spasoja-micica',
        'sarajevo-pofalici-bista-mustafe-dovadzije', 'sarajevo-branko-milutinovic-obren'), 2),
    ('sarajevo-marijin-dvor-bista-ante-babica', 'sarajevo-marijin-dvor-bista-salka-nazecica'),
    # Kosturnica i obelisk na Brezovači su dva spomenika u istom memorijalu (KONS 67/15).
    # lociranje.json#sarajevo-i-okolina-lociranje-2026-12-28
    ('igman-spomen-kosturnica-na-brezovaci', 'brezovaca-spomenik-prvoj-akciji-igmanskog-partizan'),
    ('skopje-bista-na-boris-kidric', 'skopje-kisela-voda-bista-na-vasil-antevski-dren'),
    # Različita dela potvrđena fotografijama, lociranje.json#izbor-deset-prag-polovina-2026-11-09.
    # Pazinske biste dele sidro malog parka sa centralnom skulpturom.
    ('pazin-spomenik-smrt-fasizmu-sloboda-narodu', 'pazin-bista-save-vukelica'),
    ('pazin-spomenik-smrt-fasizmu-sloboda-narodu', 'pazin-bista-joakima-rakovca'),
    # Kamena stena sa mladenačkom figurom nije obeležje sa kuglom iz drugog zapisa;
    # izuzetak sprečava lažnu prijavu duplikata, ne potvrđuje tačku drugog obeležja.
    ('ljubljana-spodnja-siska', 'ljubljana-spomenik-padlim-gojencem-uciteljskega-dom'),
    # Potvrđene celine i njihovi delovi: lociranje.json#vazniji-deset-2026-11-09.
    # zasebna obeležja na istom mestu, odluke.json#slucajevi-tura-4-2026-12-29
    ('uzice-narodni-muzej', 'uzice-spomenik-radnicima-fabrike-oruzja-mitric'),
    ('uzice-spomenik-poginulima-u-fabrici-oruzja', 'uzice-spomenik-radnicima-fabrike-oruzja-mitric'),
    ('boljanici-spomenik-palim-borcima', 'boljanici-bista-jakuba-kubura'),
    # Preseljena Parovićeva statua nije centralni spomenik groblja; plato bisti
    # je navigaciono sidro šireg kompleksa Slana Banja, ne njegov duplikat.
    ('nevesinje', 'nevesinje-spomenik-blagoju-parovicu'),
    ('tuzla-tito', 'tuzla-slana-banja'),
    ('tuzla-tito', 'tuzla-enver-siljak'),  # biste stoje u krugu oko Titove
    ('tuzla-slana-banja', 'tuzla-enver-siljak'),
    # Pojedinačno imenovane biste u prilepskoj Aleji heroja, zasebna bista uz
    # kosturnicu na Palama i bista u parku Vide Jocić (lociranje, 23.10.2026).
    ('valjevo-park-vide-jocic', 'valjevo-bista-milice-pavlovic-dare'),
    ('pale-spomen-kosturnica-boraca-s-pala', 'pale-bista-milana-simovica'),
    ('prilep-bista-na-ile-igeski-cvetan', 'prilep-bista-na-kire-gavriloski-jane'),
    ('prilep-bista-na-ile-igeski-cvetan', 'prilep-bista-na-borka-taleski'),
    ('prilep-bista-na-ile-igeski-cvetan', 'prilep-bista-na-orde-copela'),
    ('prilep-bista-na-ile-igeski-cvetan', 'prilep-mogila-bista-na-kuzman-josifovski-pitu'),
    ('prilep-bista-na-lazo-filiposki-lavski', 'prilep-bista-na-borka-veleski-levata'),
    ('prilep-bista-na-lazo-filiposki-lavski', 'prilep-bista-na-krume-volnaroski'),
    ('prilep-bista-na-lazo-filiposki-lavski', 'prilep-mogila-bista-na-rampo-levkov'),
    ('prilep-bista-na-kire-gavriloski-jane', 'prilep-bista-na-borka-taleski'),
    ('prilep-bista-na-kire-gavriloski-jane', 'prilep-bista-na-orde-copela'),
    ('prilep-bista-na-borka-taleski', 'prilep-bista-na-orde-copela'),
    ('prilep-bista-na-borka-taleski', 'prilep-mogila-bista-na-kuzman-josifovski-pitu'),
    ('prilep-bista-na-borka-veleski-levata', 'prilep-bista-na-krume-volnaroski'),
    ('prilep-bista-na-borka-veleski-levata', 'prilep-mogila-bista-na-kuzman-josifovski-pitu'),
    ('prilep-bista-na-borka-veleski-levata', 'prilep-mogila-bista-na-rampo-levkov'),
    ('prilep-bista-na-krume-volnaroski', 'prilep-mogila-bista-na-rampo-levkov'),
    ('prilep-bista-na-orde-copela', 'prilep-mogila-bista-na-kuzman-josifovski-pitu'),
    ('prilep-mogila-bista-na-kuzman-josifovski-pitu', 'prilep-mogila-bista-na-rampo-levkov'),
    ('prilep-bista-na-lazo-filiposki-lavski', 'prilep-mogila-bista-na-mirce-acev'),
    ('prilep-bista-na-borka-taleski', 'prilep-mogila-bista-na-mirce-acev'),
    ('prilep-bista-na-borka-veleski-levata', 'prilep-mogila-bista-na-mirce-acev'),
    ('prilep-mogila-bista-na-kuzman-josifovski-pitu', 'prilep-mogila-bista-na-mirce-acev'),
    ('prilep-mogila-bista-na-rampo-levkov', 'prilep-mogila-bista-na-mirce-acev'),
    ('nis', 'nis-spomen-park-bubanj'),
    ('senturska-gora-grob-franca-dobovska', 'senturska-gora-druzinski-grob-avzvakarjevih'),
    ('senturska-gora-grob-franca-dobovska', 'senturska-gora-grob-franca-anzica'),
    ('senturska-gora-druzinski-grob-avzvakarjevih', 'senturska-gora-grob-franca-anzica'),
    ('veliko-mlacevo-grob-bratov-miklic', 'veliko-mlacevo-grob-jozeta-polajnarja'),
    ('sisak', 'sisak-spomen-park-brezovica'),
    ('dotrscina', 'zagreb-spomen-park-dotrscina'),
    ('bela-crkva-simbolika-u-kamenu', 'bela-crkva-spomenicki-kompleks'),
    # Kameni buket i Gržetićeve majke i kćeri: različita dela, potvrđena fotografijama i autorskom arhivom.
    ('topola-kameni-buket', 'topola-skulpturalna-kompozicija-isklesana-u-belom'),
    ('topola-glava-darinke-radovic', 'topola-skulpturalna-kompozicija-isklesana-u-belom'),
    ('topola-glava-sofije-ristic', 'topola-skulpturalna-kompozicija-isklesana-u-belom'),
    ('topola-glava-milana-blagojevica', 'topola-skulpturalna-kompozicija-isklesana-u-belom'),
    ('topola-glava-milica-radovanovica', 'topola-skulpturalna-kompozicija-isklesana-u-belom'),
    ('aleksinac', 'aleksinac-spomen-park-nob'),
    ('sibenik-radi-koncaru-i-drugovima', 'sibenik-spomen-park-subicevac'),
    ('banja-luka-spomenik-palim-borcima', 'banja-luka-bista-kasim-hadzic'),
    ('zabalj', 'zabalj-spomen-kompleks-crna-cuprija'),
    ('kragujevac-spomen-muzej-21-oktobar', 'kragujevac-spomenik-covek-bez-iluzija'),
    ('rudo-spomenik-prve-proleterske-brigade', 'rudo-muzej-prve-proleterske-brigade'),
    ('koprivnica', 'koprivnica-spomen-podrucje-danica'),
    ('koprivnica', 'koprivnica-izvidnica'),
    ('koprivnica-spomen-podrucje-danica', 'koprivnica-izvidnica'),
    ('pula-borcima-nob-i-zrtvama-fasizma', 'pula-biste-narodnih-heroja'),
    ('foca-focanskoj-omladinskoj-ceti', 'foca-muzej-stare-hercegovine'),
    ('donja-trnova', 'donja-trnova-spomen-groblje'),
    ('gajevci', 'gajevci-2'),
    ('alaginci-spomen-ploca-zrtvama-fasizma-na-senjaku', 'pozega-senjak-spomen-grobnica-logorasa'),
    ('sveti-stefan-vukica-mitrovic-sunja', 'sveti-stefan-bista-nika-andusa'),
    ('mojkovac-bista-ljubomira-bakoca', 'mojkovac-palim-borcima-u-nor-u'),
    ('jajce', 'jajce-lokomotiva-partizanka'),
    # Dolinarova statua i zasebno memorijalizovane rusevine bolnice, proverene fotografije.
    ('prijepolje', 'prijepolje-rusevine-partizanske-bolnice'),
    ('cadjavica-donja-spomenik-preko-200-boraca-poginuli', 'cadjavica-donja-partizansko-groblje'),
    # biste na groblju, kod spomenika ili skole imaju tacku tog objekta
    ('verici', 'verici-bista-branka-popovica'),
    ('donji-drezanj-bista-obrena-ivkovica', 'donji-drezanj-partizansko-groblje'),
    ('donji-vijacani', 'donji-vijacani-bista-novaka-pivasevica'),
    ('donji-vijacani', 'donji-vijacani-bista-vida-njezica'),
    ('donji-vijacani', 'donji-vijacani-bista-zivojina-preradovica'),
    ('donji-vijacani-bista-novaka-pivasevica', 'donji-vijacani-bista-vida-njezica'),
    ('donji-vijacani-bista-novaka-pivasevica', 'donji-vijacani-bista-zivojina-preradovica'),
    ('donji-vijacani-bista-vida-njezica', 'donji-vijacani-bista-zivojina-preradovica'),
    ('strojice-bista-rade-marijanca', 'strojice-groblje-boraca-i-zrtava'),
    ('strojice-bista-dusana-rakite', 'strojice-groblje-boraca-i-zrtava'),
    ('strojice-bista-dusana-rakite', 'strojice-bista-rade-marijanca'),
    ('orasje-bista-cedomira-mikica', 'orasje-spomenik-palim-borcima'),
    ('pazin-bista-joakima-rakovca', 'pazin-bista-save-vukelica'),
    ('modrica-spomen-kosturnica-partizanskih-boraca', 'modrica-spomenik-oslobodiocima-modrice-1943-godine'),
    ('lunovo-selo-spomen-cesma', 'lunovo-selo-spomenik-nb'),
    ('prvic-sepurine-spomenik-minerima', 'prvic-sepurine-palim-borcima-i-zrtvama'),
    ('prvic-sepurine-spomenik-minerima', 'prvic-sepurine-bista-frane-kursara'),
    ('prvic-sepurine-palim-borcima-i-zrtvama', 'prvic-sepurine-bista-frane-kursara'),
    ('jasenovac-muzej', 'jasenovac-mrtvi-logoras'),
    ('maoca-spomenik-na-mjestu-smrti-arifa-dervisevica', 'maoca-zarobljavanju-pripadnika-divizije-handzar'),
    ('srpski-krstur-spomenik-palim-borcima', 'srpski-krstur-spomenik-palim-crvenoarmejcima'),
    # Zasebne skulpture potvrđene fotografijama i OSM-om u žetvi Hronologije 18.10.2026.
    ('bajina-basta-dusanu-jerkovicu', 'bajina-basta-spomenik-palim-borcima'),
    ('uzice-narodni-muzej', 'uzice-spomenik-poginulima-u-fabrici-oruzja'),
    ('beograd-muzej-4-juli', 'beograd-poziv-na-ustanak'),
    # Bista i zaseban obelisk, oba vidljiva na Commons fotografiji Spomen park Bistrica.jpg.
    ('bistrica-bista-lepe-radic', 'bistrica-palim-borcima-i-zrtvama'),
    # Bista (tačka Sketchfab modela ZZSK) i skulptura devojčice sa lanetom (približna tačka iz Partisan Memorials Wiki), gradski park.
    ('leskovac-spomenik-pionirima', 'leskovac-bista-stojana-ljubica'),
    # Zasebne biste narodnih heroja na Trgu cara Uroša u Somboru, svaka sa imenovanom OSM tačkom.
    ('sombor-bista-kamenka-gagrcina', 'sombor-bista-vere-vrebalov'),
    ('sombor-bista-vere-vrebalov', 'sombor-bista-ivana-parcetica'),
    ('sombor-bista-ernea-kisa', 'sombor-bista-vujadina-sekulica-baneta'),
    ('bela-crkva-simbolika-u-kamenu', 'bela-crkva-bista-mise-pantica'),
    ('bela-crkva-simbolika-u-kamenu', 'bela-crkva-bista-cede-milosavljevica'),
    ('bela-crkva-spomenicki-kompleks', 'bela-crkva-bista-mise-pantica'),
    ('bela-crkva-spomenicki-kompleks', 'bela-crkva-bista-cede-milosavljevica'),
    ('bela-crkva-bista-zikice-jovanovica', 'bela-crkva-bista-mise-pantica'),
    ('bela-crkva-bista-zikice-jovanovica', 'bela-crkva-bista-cede-milosavljevica'),
    ('bela-crkva-bista-mise-pantica', 'bela-crkva-bista-cede-milosavljevica'),
    ('bela-crkva-simbolika-u-kamenu', 'bela-crkva-muzej-7-juli-1941'),
    ('bela-crkva-spomenicki-kompleks', 'bela-crkva-muzej-7-juli-1941'),
    ('bela-crkva-bista-zikice-jovanovica', 'bela-crkva-muzej-7-juli-1941'),
    ('bela-crkva-bista-mise-pantica', 'bela-crkva-muzej-7-juli-1941'),
    ('bela-crkva-bista-cede-milosavljevica', 'bela-crkva-muzej-7-juli-1941'),
    ('crepaja', 'crepaja-bista-save-zebeljana'),
    ('cetinje-bista-jovana-tomasevica', 'cetinje-bista-marka-masanovica'),
    ('trnica', 'trnica-bista-na-zivko-brajkovski'),
    # Zasebna dela u istom parku, dvorištu ili groblju, odluke.json#lociranje-i-slike-okolina-beograda-2026-12-22.
    ('obrenovac', 'obrenovac-bista-bore-markovica'),
    ('obrenovac', 'obrenovac-bista-vlade-aksentijevica'),
    ('obrenovac', 'obrenovac-bista-mila-manica'),
    ('obrenovac', 'obrenovac-bista-milorada-petrovica'),
    ('obrenovac', 'obrenovac-bista-milosava-jovanovica-pulajca'),
    ('obrenovac-bista-bore-markovica', 'obrenovac-bista-vlade-aksentijevica'),
    ('obrenovac-bista-bore-markovica', 'obrenovac-bista-mila-manica'),
    ('obrenovac-bista-bore-markovica', 'obrenovac-bista-milorada-petrovica'),
    ('obrenovac-bista-bore-markovica', 'obrenovac-bista-milosava-jovanovica-pulajca'),
    ('obrenovac-bista-vlade-aksentijevica', 'obrenovac-bista-mila-manica'),
    ('obrenovac-bista-vlade-aksentijevica', 'obrenovac-bista-milorada-petrovica'),
    ('obrenovac-bista-vlade-aksentijevica', 'obrenovac-bista-milosava-jovanovica-pulajca'),
    ('obrenovac-bista-mila-manica', 'obrenovac-bista-milorada-petrovica'),
    ('obrenovac-bista-mila-manica', 'obrenovac-bista-milosava-jovanovica-pulajca'),
    ('obrenovac-bista-milorada-petrovica', 'obrenovac-bista-milosava-jovanovica-pulajca'),
    ('sopot-bista-rade-jovanovica', 'sopot-bista-ljubivoja-gajica'),
    ('krnjaca-palim-rodoljubima-krnjace', 'beograd-bista-zage-malivuk'),
    ('lipovica-palim-borcima-u-lipovickoj-sumi', 'lipovica-spomen-groblje-poginulima'),
    # Pojedinačne biste u istim malim parkovima (Crepaja, Pančevo, Idvor, Samoš): odluke.json#dopuna-pancevo-i-okolina-2026-12-23.
    ('crepaja', 'crepaja-bista-marka-pericina-kamenjara'),
    ('crepaja', 'crepaja-bista-mite-zivkova-dade'),
    ('crepaja-bista-save-zebeljana', 'crepaja-bista-marka-pericina-kamenjara'),
    ('crepaja-bista-save-zebeljana', 'crepaja-bista-mite-zivkova-dade'),
    ('crepaja-bista-marka-pericina-kamenjara', 'crepaja-bista-mite-zivkova-dade'),
    ('pancevo-bista-stevice-jovanovica', 'pancevo-bista-olge-petrov'),
    ('pancevo-bista-stevice-jovanovica', 'pancevo-bista-marka-kulica'),
    ('pancevo-bista-olge-petrov', 'pancevo-bista-marka-kulica'),
    ('idvor-bista-pavla-suvakova', 'idvor-bista-zorke-radovancev-mame'),
    ('samos-bista-velimira-krpeca', 'samos-bista-budimira-zivanova'),
    ('samos-bista-velimira-krpeca', 'samos-bista-vojina-papica'),
    ('samos-bista-budimira-zivanova', 'samos-bista-vojina-papica'),
    ('lipolist', 'lipolist-bosko-marinkovic'),  # spomenik i bista u istom parku, posebna mesta na Google mapama
]}
# Biste i obeležja na istom mestu (groblje, mali park, plato): odluke.json, ključevi dopuna-<grad>-i-okolina-2026-12-24.
CELINE_NA_ISTOM_MESTU = [
    # reljefi na spomen-domovima, odluke.json#lokacije-vaznijih-hrvatska-3-2027-01-01
    ('svinica-spomen-dom', 'svinica-palim-borcima-i-zrtvama-fasistickog-terora'),
    ('kastel-sucurac-ustanak-naroda', 'kastel-sucurac-spomen-kosturnica', 'kastel-sucurac-zrtvama-bombardiranja'),
    # spomenik ispred doma zdravlja, odluke.json#lokacije-vaznijih-van-mape-2027-01-01
    ('garesnica-palim-borcima-i-zrtvama-fasistickog', 'garesnica-spomen-dom-zdravlja-sa-freskama'),
    # spomenik kod doma i ploče na domu; dva obeležja u istoj uvali, ista odluka
    ('kras-palim-borcima-i-zrtvama-fasistickog-terora', 'kras-osnivanje-narodnooslobodilackog-odbora'),
    ('punat-partizanskoj-vezi-s-dalmacijom', 'punat-uspostavljanju-partizanske-veze'),
    # statua iz 2013. i postolje starijeg spomenika, odluke.json#otvorena-pitanja-facebook-doboj-skoplje-2026-12-30
    ('skopje-karpos-spomenik-kuzman-josifovski', 'skopje-kozle-mestoto-na-zaginuvanje-na-kuzman'),
    # groblje u Viškovu (odluke.json#fb-partizanski-spomenici-nastavak-2026-12-30)
    ('viskovo-groblje-spomenik-palim-borcima', 'viskovo-spomenik-siroli-paji-i-braci-cetina'),
    # brdo Karan, odluke.json#slike-bih-lokalni-sajtovi-2026-12-29
    ('karan-brdo-spomenik-karanskog-bataljona', 'gornja-dragotinja-bista-ivice-marusica-ratka', 'gornja-dragotinja-bista-zarka-zgonjanina'),
    # Ub, Trg oslobođenja (odluke.json#preciznost-delova-celina-2026-12-29).
    ('ub', 'ub-biste-rajka-mihailovica-i-milana-munjasa', 'ub-bista-rajka-mihailovica', 'ub-bista-milana-munjasa'),
    # biste u istom parku kao spomenik, odluke.json#biste-priblizne-slike-2026-12-28
    ['poljna-bista-petra-djorica', 'poljna-bista-dusana-stanojevica', 'poljna-bista-branka-brkica', 'poljna-bista-radise-stanojevica', 'poljna-palim-borcima-i-zrtvama-fasistickog-terora'],
    ('dupljaja-bista-dejana-brankova', 'dupljaja-spomenik-nob'),
    # bista pored spomenika u dvorištu škole, odluke.json#belica-spomen-park-prijava-2026-12-28
    ('belica-spomen-park', 'belica-bista-rade-miljkovic'),
    # bista u parku pored spomenika, odluke.json#biste-van-bih-slike-2026-12-28
    ('risan', 'risan-bista-nikole-djurkovica-i-save-ilica'),
    # odluke.json#lociranje-po-fotografijama-i-ustanovama-2026-12-26
    ['taskovici-bista-dusana-taskovica-srecka', 'taskovici-bista-videna-taskovica-mrguda', 'taskovici-spomenik-palim-borcima'],
    ['secanj-bista-mire-popare', 'secanj-bista-vlade-tomanovica', 'secanj-spomenik-palim-1941-1945'],
    ['grgurevci-bista-marka-pericina-kamenjara', 'grgurevci-bista-karla-bernasa'],
    ['pozarevac-bista-boska-vrebalova', 'pozarevac-bista-bozidara-dimitrijevica-kozice', 'pozarevac-bista-cede-vasovica'],
    # odluke.json#arhiva-pregled-slika-2026-12-26
    ['vukasinovac-bista', 'vukasinovac-spomenik-palim-borcima'],
    # odluke.json#lociranje-po-slikama-bez-lokacije-2026-12-26
    ['mokrin-spomenik-palim-1941-1945', 'mokrin-spomen-ploca-nob', 'mokrin-spomenik-radi-trnicu'],
    ['fruska-gora-spomenik-trojici-partizana', 'velika-remeta-spomenik-4-ceti-podunavskog-partizan'],
    ['dolno-trogerci-spomenik-na-nob', 'dolno-trogerci-nob'],
    ['vrsac-spomenik-slavku-muncanu', 'vrsac-bista-zive-jovanovica'],
    # dva kamena na istoj livadi, sa različitim natpisima, odluke.json#lezimir-4-ceta-2026-12-27
    ('lezimir-4-ceti-fruskogorskog-partizanskog-odreda', 'lezimir-spomenik-6-istocnobosanskoj-brigadi'),
    # dva dela istog parka, odluke.json#lociranje-statue-spomenici-preostali-2026-12-28
    ('zaton-zid-palim-borcima-i-zrtvama', 'zaton-spomenik-borcima-narodne-revolucije-i-zrtvam'),
    # zasebni kipovi i biste iz slovenačkog spiska, odluke.json#slovenacki-spisak-dopune-i-novi-2026-12-30
    ('idrija', 'idrija-bista-alesa-beblerja'),
    ('zaga', 'zaga-kip-partizana'),
    ('nova-gorica-bebler', 'nova-gorica-bista-jozeta-vilfana'),
    ('moravce-klanjsek', 'moravce-bista-milana-janezica'),
    ('doberdo-caduti-della-resistenza', 'doberdob-bista-prezihovega-voranca'),
    ('nova-gorica-doprsni-kip-mileta-spacapana', 'nova-gorica-bista-jozeta-vilfana'),
    ('koper-bista-danila-petrinje', 'koper-biste-ukmarja-kluna-in-renclja'),
    # dva spomenika na istom groblju, odluke.json#sporni-slucajevi-noskovacka-dubrava-sarajevo-johovac-2026-12-30
    ('noskovacka-dubrava-skupna-grobnica-i-spomenik', 'noskovacka-dubrava-spomen-kosturnica-vojvodanskih-brigada'),
    # freske Borka Lazeskog u muzejima, odluke.json#makedonsko-monumentalno-slikarstvo-1984-2026-12-31
    ('kicevo-muzej-zapadna-makedonija-vo-nob', 'kicevo-freski-za-nob-vo-zapadna-makedonija'),
    ('prilep-muzej-11-oktomvri', 'prilep-freska-11-oktomvri'),
    # zasebni spomenici u istoj zgradi, dvorištu ili parku, odluke.json#bliski-parovi-pregled-2026-12-28
    ('foca-focanskoj-omladinskoj-ceti', 'foca-spomen-ploca-boravku-josipa-broza-tita-i-vrho', 'foca-muzej-stare-hercegovine'),
    ('dragaljevac-donji-spomen-ploca-ustanku', 'dragaljevac-donji-spomenik-27-palih-boraca'),
    ('medjasi-spomen-ploca-formiranju-agitpropa', 'medjasi-spomen-ploca-konferenciji-skoj-a-za-vojvod'),
    ('knezevo-spomen-ploca-prvoj-regionalnoj', 'knezevo-spomen-ploca-sastanku-nov-u-februaru-1942'),
    ('hasani-spomen-ploca-na-mjestu-vise-sastanaka-narod', 'hasani-spomenik-palim-borcima'),
    ('duboki-potok-bista-mustafe-mirice', 'duboki-potok-spomen-ploca-palim-borcima'),
    ('podorasje-bista-pere-bosica', 'podorasje-spomen-ploca-palim-borcima-podorasje'),
    ('donji-srebrenik-bista-mehmeda-ibrahimovica', 'donji-srebrenik-spomen-ploca-stabu-iii-korpusa-nov'),
    ('maslovare-bista-dragana-bubica', 'maslovare-spomen-ploca-narodnom-heroju-draganu-bub'),
    ('gornja-slatina-bista-pere-bosica', 'gornja-slatina-spomen-kosturnica-palih-boraca'),
    ('srpski-milanovac-spomen-cesma', 'srpski-milanovac-spomen-ploca-ucenicima-ubijenim-1'),
    ('crkvina-spomen-ploca-prvom-sastanku-narodnooslobod', 'gornja-crkvina-bista-djordja-perica-uce'),
    ('prijedor-bista-esada-midzica', 'prijedor-spomen-ploca-ucenicima-i-nastavnicima-pal'),
    ('banja-luka-reljef-nob', 'banja-luka-spomen-ploca-komandnom-mjestu-ix-krajis'),
    ('sarajevo-pofalici-bista-vase-miskina-crnog', 'sarajevo-pofalici-spomen-ploca-bivsim-ucenicima-po'),
    ('malo-golovode-bista-miloja-zakica', 'malo-golovode-rodna-kuca-miloja-zakica-blihera'),
    ('gornji-pervan-bista-milorada-umjenovica', 'gornji-pervan-spomen-ploca-narodnom-heroju-milorad'),
    ('kakanj-bista-rudija-cajavca', 'kakanj-spomen-ploca-nob'),
    ('dugo-polje-spomen-ploca-ranjenim-pripadnicima-xvi', 'dugo-polje-spomenik-palim-borcima'),
    ('drinic-spomen-ploca-stampanju-borbe-u-selu', 'drinic-spomenik-na-mjestu-formiranja-xii-krajiske'),
    ('raca-bista-bogosava-markovica', 'raca-bista-nikole-nastasovica-radeta', 'raca-bista-dragana-mauzera', 'raca-spomenik'),
    ('bijeljina-bista-radojke-lakic', 'bijeljina-spomen-ploca-nob', 'bijeljina-spomen-ploca-palim-ucenicima-gimnazije', 'bijeljina-spomenik-palim-ucenicima-i-nastavnicima'),
    ('janja-spomen-ploca-momiru-kosti-i-vojinu-lazicima', 'janja-spomen-ploca-partizanskom-napadu-i-likvidaci'),
    ('dragaljevac-gornji-bista-laze-stojanovica-lazica', 'dragaljevac-gornji-spomen-ploca-100-godina-obrazov', 'dragaljevac-gornji-spomen-ploca-bazi-ii-cete-i-maj'),
    ('sarajevo-trg-oslobodjenja-spomen-ploca-ucenicima-i', 'sarajevo-trg-oslobodjenja-spomen-ploca-ucenicima-i-2'),
    ('sarajevo-trg-oslobodjenja-spomen-ploca-85-godina-o', 'sarajevo-trg-oslobodjenja-spomen-ploca-postojanju'),
    # bista i dve ploče u direkciji Željeznica FBiH, odluke.json#sarajevo-poznate-adrese-2026-12-28
    ('sarajevo-trg-oslobodjenja-bista-ivana-krndelja', 'sarajevo-trg-oslobodjenja-spomen-ploca-uposlenicim', 'sarajevo-trg-oslobodjenja-spomen-ploca-uposlenicim-2'),
    ('sarajevo-trg-oslobodjenja-bista-vladimira-valtera', 'sarajevo-trg-oslobodjenja-spomen-ploca-narodnom-he-2', 'sarajevo-trg-oslobodjenja-spomen-ploca-radnickom-s'),
    ('sarajevo-trg-oslobodjenja-bista-mije-kerosevica-guje', 'sarajevo-republicki-sekretarijat', 'sarajevo-titova-pecina-drvar'),
    ('podnovlje-spomen-ploca-formiranju-prvog-narodnoosl', 'podnovlje-spomen-ploca-ustanku'),
    ('drvar-barake-pozadinskih-bataljona', 'drvar-kompleks-muzeja-25-maj', 'drvar-spomen-ploca-boravku-vrhovnog-staba', 'drvar-spomen-ploca-osnivanju-ozn-e', 'drvar-spomen-ploca-palim-borcima'),
    ('donje-medjuvodje-spomen-ploca-sastanku-kpj-u-april', 'medjuvodje-spomen-ploca-osnivanju-prve-partijske-o'),
    ('maglajani-donji-spomen-ploca-dragi-lakicu', 'maglajani-donji-palim-borcima-i-zrtvama'),
    ('otpocivaljka-spomen-ploca-palim-borcima', 'otpocivaljka-spomen-ploca-stanku-vukasinovicu'),
    ('strpci-reljef-nob', 'strpci-spomen-ploca-celiji-kpj-za-strpce', 'strpci-spomen-ploca-formiranju-narodnooslobodilack', 'strpci-spomen-ploca-srednjobosanskoj-nou-brigadi', 'strpci-spomen-ploca-tesanjsko-teslickom-partizansk'),
    ('prozor-grob-drage-malica', 'prozor-grob-rasima-dzelilovica', 'prozor-oslobodjenju-prozora'),
    ('cecava-spomen-ploca-palim-borcima', 'donja-cecava-bista-mire-jotanovic', 'donja-cecava-bista-zivojina-preradovica'),
    ('gradisce-spomen-ploca-palim-borcima-i-zrtvama-fasi', 'gradisce-spomen-ploca-viii-krajiskoj-narodnooslobo'),
    ('podgorica-bista-mitra-bakica', 'podgorica-bista-mose-pijade'),
    # pet bista u parku pored spomenika, odluke.json#knoki-parkovi-delovi-2026-12-29
    ('kolasin-spomenik-palim-borcima', 'kolasin-bista-spasoja-dragovica', 'kolasin-bista-veljka-vlahovica', 'kolasin-bista-vukmana-kruscica', 'kolasin-bista-janka-cirovica', 'kolasin-bista-milutina-lakicevica', 'kolasin-bista-sava-drljevica'),
    # rodna kuća i statua u njenom dvorištu, odluke.json#lociranje-deset-2026-12-29
    ('slavonski-brod-rodna-kuca-djure-djakovica', 'slavonski-brod-brodski-varos-djuro-djakovic'),
    # stela i bista, odluke.json#slike-commons-naslovi-2026-12-28
    ('prilep-carsija-bista-na-dusko-naumoski', 'prilep-korzo-padnati-borci'),
    # Jaukovićev stub i Žugićeva bista kod mosta na Tari, odluke.json#nejasni-slucajevi-tura-6-2026-12-30
    ('djurdjevica-bozidar-zugic', 'djurdjevica-spomenik-lazaru-jaukovicu'),
    # dva spomenika na istom groblju, odluke.json#novi-sporni-slucajevi-2026-12-30
    ('vis-prirovo-grobnica-strijeljanih-talaca', 'vis-prirovo-spomenik-prvoborcima'),
    # ture lociranja, odluke.json#bliski-parovi-pregled-2026-12-26
    ['gradacac', 'gradacac-bista-hasana-kikica', 'gradacac-bista-pere-bosica', 'gradacac-bista-josipa-sibera'],
    ['rama-bici-u-dolini-rame', 'heljdovi-reljef-revoluciji'],
    # reljef u spomen-domu, odluke.json#prnjavor-provera-2026-12-30
    ('strpci-reljef-nob', 'strpci-spomen-dom-srednjobosanske-nou-brigade'),
    ['donji-vijacani', 'donji-vijacani-bista-novaka-pivasevica', 'donji-vijacani-bista-vida-njezica', 'donji-vijacani-bista-zivojina-preradovica'],
    ['svrljig', 'svrljig-bista-2'],
    ['medjuvodje-uremovac-spomenik-kluzu-i-cajavecu', 'medjuvodje-bista-dragoja-miljatovica-svarca', 'medjuvodje-bista-mileta-mecave', 'medjuvodje-bista-mirka-pekica', 'medjuvodje-bista-milosa-siljegovica'],
    ['potkozarje', 'potkozarje-spomen-cesma', 'potkozarje-bista-boska-karalica'],
    ['veliki-radic-partizansko-groblje', 'veliki-radic-palim-borcima-i-zrtvama'],
    ['naseobina-lisnja-partizansko-groblje', 'naseobina-lisnja-spomenik-palim-borcima'],
    ['cakalovac-partizansko-groblje', 'cakalovac-spomenik-palim-borcima'],
    ['krupa-na-vrbasu-partizansko-groblje', 'krupa-na-vrbasu-spomenik-nob'],
    ['lukavac-djuro-pucar-stari', 'lukavac-bista-antona-macana', 'lukavac-bista-sejde-karamehmedovica', 'lukavac-bista-luke-ostrolucanina', 'lukavac-bista-veljka-lukica-kurjaka'],
    ['zaluzani-bista-rudija-cajavca', 'zaluzani-bista-franje-kluza', 'zaluzani-bista-mise-jazbeca', 'zaluzani-bista-ivice-mitricica-bregejca'],
    ['patkovaca-bista-nikole-spasojevica', 'patkovaca-palim-borcima-i-zrtvama'],
    ['dvorovi-bista-dimitrija-lopandica-dika', 'dvorovi-63-pala-borca-i-50-zrtava'],
    ['divin-spomenik-palim-borcima-nor-a', 'divin-bista-nikole-bjelice', 'divin-bista-mire-popare', 'divin-bista-danila-sarenca'],
    ['boljanic-bista-todora-panica', 'boljanic-partizansko-groblje'],
    ['gornji-podgradci-spomenik-bitka-na-kozari', 'gornji-podgradci-spomen-grobnica-69-palih-boraca'],
    ['draksenic-zajednicka-grobnica-100-zena-zrtava', 'draksenic-groblje-partizanskih-boraca-i-zrtava'],
    ['donji-drezanj-partizansko-groblje', 'donji-drezanj-spomenik-poginulima-u-ustanku', 'donji-drezanj-bista-obrena-ivkovica'],
    ['osmaci-grob-narodnog-heroja-zarka-vukovica-pucara', 'osmaci-bista-svetozara-vukovica-zarka'],
    ['velika-ilova-spomenik-palim-borcima', 'velika-ilova-partizansko-groblje'],
    ['simin-han-bista-branka-josilovica', 'simin-han-palim-borcima-vojvodjanske-nou-brigade', 'simin-han-formiranju-17-majevicke-nou-brigade'],
    ['cadjavica-donja-spomenik-preko-200-boraca-poginuli', 'cadjavica-donja-spomen-cesma-55-palih-boraca-i-100', 'cadjavica-donja-partizansko-groblje'],
    ['rogolji-palim-borcima-i-zrtvama-fasistickog-terora', 'rogolji-spomen-kuca-narodnog-heroja-stevana-dukica', 'rogolji-bista-stevana-dukica'],
    ['berkovici-spomenik-zrtvama-fasizma', 'berkovici-grobnica-zrtava-fasistickog-terora', 'berkovici-bista-save-belovica', 'berkovici-bista-danila-soldatica'],
    ['derventa-partizansko-groblje', 'derventa-spomenik-oslobodiocima-dervente'],
    ['kljuc-partizansko-groble', 'kljuc-spomen-cesma-palim-borcima-i-zrtvama-fasisti', 'kljuc-zajednicka-grobnica-zrtava-fasistickog-teror', 'kljuc-zajednicka-grobnica-palih-boraca'],
    ['milutovac-spomenik-palim-borcima', 'milutovac-bista-radomira-dodica'],
    ['pecenjevce-bista-tihomira-rakica', 'pecenjevce-bista-branka-cvetkovica'],
    ['guca-bogdan-kapelan', 'guca-radomir-prelic'],
    ['igalo-palim-borcima-u-nor-u-i-zrtvama-fasizma', 'igalo-spomen-cesma'],
    ['lukavac-bista-mehe-tubica', 'lukavac-spomen-cesma-palim-borcima-nor-a'],
    ['kozarska-dubica-nikola-radulovic', 'dubica-spomenik-strijeljanim-ucesnicima-nop-a', 'kozarska-dubica-bosko-siljegovic', 'kozarska-dubica-skender-kulenovic', 'kozarska-dubica-stojan-grujicic', 'kozarska-dubica-nikola-luketic', 'kozarska-dubica-milan-premasunac', 'kozarska-dubica-milan-pilipovic', 'kozarska-dubica-avdo-cuk', 'kozarska-dubica-franjo-kluz', 'kozarska-dubica-fadil-seric', 'kozarska-dubica-jovo-bijelic', 'dubica-spomenik-miru'],
    ['kotraza-bista-ive-lole-ribara', 'kotraza-palim-borcima'],
    ['bijelo-polje-bista-tomasa-zizica', 'bijelo-polje-bista-rifata-burdzovica-trse'],
    ['donje-zabrdje-palim-borcima-i-zrtvama', 'zabrdje-spomenik-bozi-avramovicu'],
    ['potocani-partizansko-groblje', 'potocani-palim-borcima-i-zrtvama', 'potocani-spomenik-palim-borcima'],
    ['jablanica-bista-pere-bilica', 'jablanica-bista-nikole-bojanica', 'jablanica-bista-sulje-cilica', 'jablanica-spomenik-palim-borcima', 'jablanica-spomen-obelisk-braniocima-mosta'],
    ['celebici-bista-dusana-fundica', 'celebici-bista-branka-gagovica'],
    ['knezica-bista-branka-tubica', 'knezica-bista-mileta-tubica'],
    # odluke.json#samostalno-praznine-i-adrese-2026-12-25
    ['beograd-grobnica-narodnih-heroja', 'beograd-milutinovic'],
    # Toplica, odluke.json#dopuna-toplica-2026-12-24
    ['zitoradja-spomenik-palim-borcima', 'zitoradja-bista-nikole-kokonjesevica'],
    ['donja-recica-palim-borcima-i-zrtvama', 'donja-recica-bista-hranislava-dinica-novaka'],
    ['gornje-grgure-spomen-cesma', 'gornje-grgure-biste-narodnih-heroja-i-boraca'],
    # južna Srbija, odluke.json#dopuna-juzna-srbija-2026-12-24
    ['mackatica-spomen-kompleks', 'mackatica-bista-tome-ivanovica-pere-mackatovca', 'mackatica-spomen-cesma-tomi-ivanovicu', 'mackatica-bista-bore-stamenkovica-leke'],
    ['mlaciste-ratnicima-mlacista-i-bajinca', 'mlaciste-bista-sinadina-milenovica', 'mlaciste-bista-aleksandra-sinadinovica'],
    ['crna-trava-bista-aleksandra-stojanovica', 'crna-trava-bista-mirka-sotirovica'],
    ['suvojnica-spomen-cesma', 'suvojnica-bista-ljubomira-djokica'],
    ['presevo-bista-abdule-krasnice', 'presevo-bista-dusana-ilica-tojage', 'presevo-spomen-kosturnica'],
    ['surdulica', 'surdulica-bista-tome-ivanovica-pere-mackatovca', 'surdulica-bista-vasilija-smajevica', 'surdulica-spomen-obelezje-porodici-ristic'],
    ['vlasotince-spomenik-sinisi-janicu', 'vlasotince-bista-milorada-dimanica', 'vlasotince-bista-dragoljuba-petkovica', 'vlasotince-bista-petra-stankovica-ljube'],
    ['dobro-polje-spomen-kamen-na-korubama', 'brod-spomen-cesma'],
    # Donje Konjuvce, Brestovac i Obilić kod Bojnika, odluke.json#dopuna-jablanica-2026-12-24
    ['donje-konjuvce', 'donje-konjuvce-bista-vojislava-radica', 'donje-konjuvce-bista-djurdjeline-djuke-dinic', 'donje-konjuvce-bista-boska-krstica'],
    ['brestovac-palim-borcima-i-zrtvama', 'brestovac-stojan-ljubic-vujanovski'],
    ['obilic-spomenik-nob', 'obilic-bista-svetozara-dragovica'],
    # Dve biste u parku kod opštine u Mladenovcu, odluke.json#dopuna-mladenovac-i-okolina-2026-12-24
    ['mladenovac-bozidarka-damnjanovic-kika', 'mladenovac-spomen-bista-milosavu-vlajicu'],
    # Biste u parku na Jadru i spomenici ispred Doma kulture u Valjevu, odluke.json#dopuna-valjevo-i-okolina-2026-12-24
    ['valjevo-park-vide-jocic', 'valjevo-bista-milosa-dudica', 'valjevo-bista-zikice-jovanovica-spanca', 'valjevo-bista-milice-pavlovic-dare', 'valjevo-bista-zivana-djurdjevica'],
    ['valjevo-spanac', 'valjevo-bista-stjepana-filipovica'],
    # Biste uz spomenik i susedne biste u Sloveniji, odluke.json#partizanstvo-novi-spomenici-slovenija-2026-12-24
    ['metlika-doprsni-kipi-narodnih-herojev', 'metlika-spomenik-nob'],
    ['zagorje-doprsni-kipi-herojev', 'konec'],
    ['zalec-doprsni-kip-ljube-mikus', 'zalec-doprsni-kip-petra-sprajca-jura'],
    ['ilirska-bistrica-kipa-pehacka-in-benigarja', 'ilirska-bistrica-spomenik-tretji-prekomorski-briga'],
    # Dva spomenika na crkvenom groblju, odluke.json#dopuna-austrija-partizanstvo-2026-12-24
    ['sele-spomenik-padlim-partizanom', 'sele-partizanka-z-ranjencem'],
    # Spomen-park u Kakmužu, odluke.json#partisan-wiki-nepovezani-2026-12-24
    ['kakmuz-spomen-cesma-dusanu-i-milosu-lazarevicu', 'kakmuz-spomenik-luki-vidakovicu'],
    # Spomen-plato u Novoj Varoši, odluke.json#dopuna-nova-varos-i-okolina-2026-12-24
    ['nova-varos-bista-zivka-ljujica',
     'nova-varos-bista-rodoljuba-stevovica',
     'nova-varos-bista-hajra-hadzimurtezica',
     'nova-varos-bista-mirka-cukovica',
     'nova-varos-bista-jevstatija-karamatijevica',
     'nova-varos-bista-zecira-musica'],
    # Aleja neustrašive mladosti na Jabuci, odluke.json#dopuna-prijepolje-i-okolina-2026-12-24
    ['jabuka-bista-zlate-malakovskog',
     'jabuka-bista-mate-blazine',
     'jabuka-bista-lepe-radic',
     'jabuka-bista-vere-miscevic',
     'jabuka-bista-save-jovanovica-sirogojna',
     'jabuka-bista-ganimete-terbesi',
     'jabuka-bista-dragana-kovacevica',
     'jabuka-bista-milana-mravlje',
     'jabuka-bista-slavoljuba-kovica-slave',
     'jabuka-bista-boska-buhe'],
    # Dve biste ispred Doma kulture i dve ispred škole u Priboju, odluke.json#dopuna-priboj-i-okolina-2026-12-24
    ['priboj-bista-dragoljuba-savica', 'priboj-bista-hamdije-kurtalica'],
    ['novi-priboj-bista-rifata-kocevica', 'novi-priboj-bista-sretena-gudurica'],
    # Biste pored glavnog spomenika u Rovinju, odluke.json#dopuna-pet-gradova-2026-12-24
    ['rovinj', 'rovinj-biste-pina-budicina-i-mattea-benussija'],
    # Trg oslobođenja u Apatinu i dvorište SOU u Đevđeliji, odluke.json#dopuna-djevdjelija-apatin-2026-12-24
    ['apatin-bista-djoke-jovanica', 'apatin-bista-laze-radakovica', 'apatin-bista-zarka-zrenjanina', 'apatin-spomen-obelezija-palim-borcima',
     'apatin-marko-oreskovic', 'apatin-mico-radakovic', 'apatin-rade-koncar', 'apatin-vukica-mitrovic-sunja'],
    ['gevgelija-bista-na-josif-josifovski-svestarot', 'gevgelija-bista-na-risto-pop-ristov'],
    # Park na Trgu 13. jula u Pljevljima, odluke.json#dopuna-sever-crne-gore-2026-12-24
    ['pljevlja-bista-ljubomira-medenice', 'pljevlja-bista-mirka-pejatovica'],
    ['bihac-bista-ante-rukavine', 'bihac-bista-kasima-cehajica', 'bihac-bista-saliha-musanovica', 'bihac-bista-vjekoslava-cubelica', 'bihac-bista-vlade-obradovica',
     'bihac-partizansko-spomen-groblje'],
    ['bihac-partizansko-obiljezje', 'bihac-spomen-reljef-nob-u-bihacu'],
    ['bijeljina-bista-dimitrija-lopandica-dika', 'bijeljina-bista-fadila-jahica-spanca', 'bijeljina-bista-hamze-hamzica', 'bijeljina-bista-mirka-filipovica',
     'bijeljina-bista-rodoljuba-colakovica', 'bijeljina-bista-veljka-lukica-kurjaka', 'bijeljina-bista-veselina-gavrica'],
    ['bijeljina-bista-radojke-lakic', 'bijeljina-spomenik-palim-ucenicima-i-nastavnicima'],
    ['bitola-bista-na-josif-hristovski', 'bitola-bista-na-kole-kaninski'],
    ['bitola-bista-na-mirka-ginova', 'bitola-bista-na-pande-kajzero-park'],
    ['brcko-bista-ahmeta-kobica', 'brcko-bista-borise-kovacevica-2', 'brcko-bista-branka-kisica-2', 'brcko-bista-hariza-suljica-2', 'brcko-bista-hase-burica',
     'brcko-bista-ivice-djermanovica', 'brcko-bista-janka-vasica', 'brcko-bista-jelenke-vockic-2', 'brcko-bista-milana-marinkovica', 'brcko-bista-mirka-filipovica',
     'brcko-bista-naste-nakica', 'brcko-bista-pere-cuskica', 'brcko-bista-petra-kaurinovica', 'brcko-bista-safeta-salihodzica-2', 'brcko-bista-tamare-begovic-2',
     'brcko-bista-veljka-lukica-kurjaka-2', 'brcko-bista-zaima-musanovica-2', 'brcko-bista-zijaha-salihodzica-2', 'brcko-partizansko-spomen-groblje'],
    ['bukovica-donja-bista-veljka-lukica-kurjaka', 'bukovica-donja-bista-voje-ivanovica-crnogorca', 'bukovica-donja-palim-borcima-i-zrtvama'],
    ['bukvik-gornji-partizansko-groblje', 'gornji-bukvik-bista-janka-vasica', 'gornji-bukvik-bista-jove-pajica', 'gornji-bukvik-bista-naste-nakica',
     'gornji-bukvik-bista-petra-kaurinovica'],
    ['cuprija-1941-1945', 'cuprija-memorijalni-reljef-u-cupriji'],
    ['darda-revolucionarna-omladina-baranje', 'darda-spomenik-nor-crvena-armija'],
    ['ljubija-bista-drage-lukica', 'ljubija-bista-ivice-antunovica', 'ljubija-bista-toneta-perica', 'ljubija-palim-rudarima'],
    ['priboj-bista-milutina-smiljkovica', 'priboj-spomenik-nob'],
    ['prijedor-bista-dusana-egica', 'prijedor-bista-duska-brkovica', 'prijedor-bista-ilije-bursaca', 'prijedor-bista-mikana-marjanovica',
     'prijedor-bista-muharema-suljanovica', 'prijedor-bista-rade-basica', 'prijedor-bista-steve-rausa', 'prijedor-bista-zdravke-stefanovic',
     'prijedor-palim-borcima-za-prijedor'],
    ['prilep-bista-na-mice-kozaroski-jandre', 'prilep-bista-na-trajko-boskoski-tarcan', 'prilep-spomenik-na-metodija-andonov-cento'],
    ['slatina-cacak-bista-andrije-perunicica', 'slatina-spomenik-milici-vucetic-trepusi'],
    ['velika-grabovnica-bista-borka-stamenkovica', 'velika-grabovnica-bista-stojana-ilica', 'velika-grabovnica-spomenik-palim-borcima-i-zrtvama'],
    ['zagoni-bista-laze-stojanovica-lazica', 'zagoni-spomenik-na-mjestu-partizanske-radionice'],
    ['zenica-bista-djordjija-djordja-premovica', 'zenica-bista-franje-hena', 'zenica-bista-melentija-bosnjaka', 'zenica-bista-mirka-davidovica',
     'zenica-bista-remzije-rebac', 'zenica-bista-todora-butine', 'zenica-zeljezarima-ucesnicima-nob', 'zenica-statua-narodnog-heroja-hasana-brkica'],
    ['zenica-bista-ibrahima-perviza', 'zenica-bista-seada-skrge', 'zenica-bista-tihoslave-ditrih', 'zenica-spomen-park-papirnica'],
    # Bista u spomen-parku, odluke.json#dopuna-cacak-i-okolina-2-2026-12-24.
    ['becanj-bista-zavise-senica', 'becanj-spomen-park'],
    # Biste uz spomenik ili u istom gradskom parku, odluke.json#dopuna-uzice-i-okolina-2026-12-24.
    ['cajetina-bista', 'cajetina-bista-dobrila-petrovica', 'cajetina-bista-milivoja-jecmenice', 'cajetina-bista-radjena-simovica'],
    ['arilje-spomenik-nob', 'arilje-bista-stevana-colovica'],
    # Različita dela (predmet, autor ili godina) u istom parku, na istom platou ili u okviru iste celine; korisnik potvrdio 2026-12-24.
    ['jajce', 'jajce-lokomotiva-partizanka', 'jajce-statua-mose-pijade'],
    ['ljubljana-spomenik-revolucije', 'ljubljana-spomenik-edvardu-kardelju'],
    ['drvar-nob', 'drvar-spomen-park'],
    ['novi-becej', 'novi-becej-spomenik-palim-borcima-nob'],
    ['viskovo', 'viskovo-bista-vitomira-sirole-paje'],
    ['nova-gorica-bebler', 'nova-gorica-kipi-poveljnikov-bataljona-gregorcic'],
    ['mavrovi-anovi-bista-na-zlate-malakovski', 'mavrovi-anovi-bista-na-cede-filipovski-dame'],
    ['klana-anton-raspor', 'klana-spomenik-palim-borcima'],
    # Bista kraj spomenika, ploče na istoj sinagogi i dva dela istog spomenika, odluke.json#pregled-po-planu-9-commons-2026-12-31.
    ['kladanj-spomenik-palim-borcima', 'kladanj-bista-akifa-seremeta'],
    ['novi-sad-sinagoga-spomenik-palim-jevrejima', 'novi-sad-sinagoga-deportovanim-jevrejima'],
    ['kostunici-ratku-mitrovicu', 'kostunici-odlazak-mestana-u-borbu-1941-godine'],
    # Karta uz spomenik i ploče na istoj zgradi, odluke.json#pregled-po-planu-8-knoki-2026-12-31.
    ['tavankut', 'tavankut-karta-partizanskih-baza'],
    # šest različitih predmeta ispred zgrade opštine
    ['bosanski-petrovac-skulptura-porodica', 'bosanski-petrovac-reljefi-iz-nob', 'bosanski-petrovac-spomen-obiljezje-narodnim-herojima', 'bosanski-petrovac-bista-zdravka-celara', 'bosanski-petrovac-bista-radivoja-rodica', 'bosanski-petrovac-bista-mahmuta-ibrahimpasica-mase'],
    ['bosanski-petrovac-prvi-kongres-sanitetskih-radnika', 'bosanski-petrovac-spomen-ploce-u-domu-kulture'],
    ['bijeljina-spomen-ploca-konferenciji-skoj-a-u-martu', 'bijeljina-spomen-ploca-sastanku-odrzanom-u-januaru'],
    # Spomenik i ploča na istom mestu, odluke.json#pregled-po-planu-14-commons-2026-12-31.
    ['markusica-spomenik-palim-borcima-i-zrtvama-fasizma', 'markusica-kosti-rakinu'],
    # Reljef u muzeju kod spomenika, dva spomenika u istom parku i bista uz mauzolej, odluke.json#pregled-po-planu-15-knoki-2026-12-31.
    ['rudo-spomenik-prve-proleterske-brigade', 'rudo-reljef-u-muzeju'],
    ['centa-spomenik-streljanim-rodoljubima', 'centa-spomenik-poginulim-cencanima'],
    ['preljina-bista-radovana-jovanovica', 'preljina-palim-borcima-za-slobodu'],
    ['preljina-bista-radovana-jovanovica', 'preljina-reljef-na-mauzoleju'],
    # Mozaik u pločniku oko spomenika i muzej na istom trgu, dve grobnice na gradskom groblju i dve biste pred školom,
    # odluke.json#pregled-po-planu-16-knoki-2026-12-31 i 18.
    ['rudo-muzej-prve-proleterske-brigade', 'rudo-mozaik-puta-prve-proleterske'],
    ['rudo-bista-filipa-kljajica-fice', 'rudo-mozaik-puta-prve-proleterske'],
    ['rudo-bista-josipa-broza-tita', 'rudo-mozaik-puta-prve-proleterske'],
    ['rudo-reljef-u-muzeju', 'rudo-mozaik-puta-prve-proleterske'],
    ['danilovgrad-spomen-kosturnica', 'danilovgrad-grobnica-vukotica-i-kalezica'],
    ['plav-bista-beca-basica', 'plav-bista-jusufa-redzepagica'],
    # Bista u zgradi stare VMA i spomen-obeležje na njenoj fasadi, odluke.json#pregled-po-planu-12-commons-2026-12-31.
    ['beograd-bista-ravijojle-jankovic', 'beograd-palim-lekarima-farmaceutima-i-studentima'],
    ['cestereg-bista-trive-latinovica', 'cestereg-spomenik-palim-borcima-i-zrtvama-fasistickog-terora'],
    ['leskovac-spomenik-pionirima', 'leskovac-bista-stojana-ljubica', 'leskovac-spomenik-kosti-stamenkovicu'],
    ['gornji-milanovac-spomenik-na-zajednickoj-grobnici', 'gornji-milanovac-spomenik-na-zajednickoj-grobnici-2'],
    # Spomen-park Brdo mira, odluke.json#samostalno-vazniji-ostale-drzave-2026-12-25
    ['gornji-milanovac-brdo-mira', 'gornji-milanovac-stradalim-takovcima-u-norveskoj',
     'gornji-milanovac-spomenik-takovcima-stradalim-u-mauthausenu', 'gornji-milanovac-planinska-kuca',
     'gornji-milanovac-bista-dragomira-drazevica', 'gornji-milanovac-bista-tihomira-matijevica',
     'gornji-milanovac-bista-svetozara-popovica', 'gornji-milanovac-bista-radovana-grkovica',
     'gornji-milanovac-bista-desimira-jovovica', 'gornji-milanovac-bista-milutina-lukovica'],
    ['beograd-dedinje-spomenik-josipu-brozu-titu', 'beograd-dedinje-nosenje-ranjenika', 'beograd-dedinje-ranjeni-kurir'],
    ('gradiska-spomen-park-slobode', 'gradiska-bista-stevana-dukica', 'gradiska-bista-lepe-radic', 'gradiska-bista-envera-siljka'),
    ('rogolji-palim-borcima-i-zrtvama-fasistickog-terora', 'rogolji-bista-stevana-dukica'),
    ('miljevici-palim-borcima-i-zrtvama', 'miljevici-bista-mileta-ristica'),
    ('gornja-gorevnica-spomenik-palim-borcima', 'gornja-gorevnica-spomen-cesma'),
    ('banatski-despotovac-spomen-park', 'banatski-despotovac-bista-dusana-cubica'),
    # Ustanove, mali parkovi i partizanska groblja, odluke.json#lociranje-ustanove-i-parkovi-2026-12-25.
    ('rudo-muzej-prve-proleterske-brigade', 'rudo-spomenik-prve-proleterske-brigade', 'rudo-bista-filipa-kljajica-fice', 'rudo-bista-josipa-broza-tita'),
    ('trebinje', 'trebinje-bista-asima-zubcevica', 'trebinje-bista-ilije-babica', 'trebinje-bista-ljube-miljanovica', 'trebinje-bista-manojla-benderaca-maje', 'trebinje-bista-milana-zecara', 'trebinje-bista-nikole-ljubibratica', 'trebinje-bista-radovana-sakotica', 'trebinje-bista-riste-vrece', 'trebinje-bista-vase-miskina-crnog'),
    ('kriva-palanka-spomenik-vera-jocik', 'kriva-palanka-padnatite-borci'),
    ('srebrenik', 'srebrenik-bista-ivana-markovica-irca'),
    ('srebrenik', 'srebrenik-bista-josipa-broza-tita'),
    ('srebrenik-bista-ivana-markovica-irca', 'srebrenik-bista-josipa-broza-tita'),
    ('sjenica', 'sjenica-bista-jezdimira-lovica'),
    ('bela-palanka-bista-jovana-mitica-djordja', 'bela-palanka-bista-konrada-zilnika-slobodana', 'bela-palanka-bista-ljubomira-zivkovica-spanca', 'bela-palanka-park-heroja'),
    ('zvornik-skulptura-narodnog-heroja-filipa-kljajica', 'zvornik-spomen-kosturnica'),
    ('beli-manastir-bista-ernea-kisa', 'beli-manastir-bista-jovana-lazica', 'beli-manastir-bista-sare-bertic', 'beli-manastir-spomen-kosturnica'),
    ('pale-bista-mihajla-cvore', 'pale-bista-milana-simovica', 'pale-bista-mitra-minica', 'pale-spomen-kosturnica-boraca-s-pala'),
    ('donji-vakuf', 'donji-vakuf-bista-dusana-rakite', 'donji-vakuf-palim-borcima-i-zrtvama'),
    ('nevesinje', 'nevesinje-spomenik-blagoju-parovicu', 'nevesinje-spomenik-porodici-colovic'),
    ('knezevo-bista-dujka-komljenovica', 'knezevo-bista-luke-radetica', 'knezevo-bista-radojke-lakic', 'knezevo-partizansko-groblje'),
    ('zajecar-bista-ljubomira-nesica', 'zajecar-radosavljevic'),
    ('nevesinje-bista-dukice-grahovac', 'nevesinje-bista-obrena-ivkovica', 'nevesinje-bista-save-colovica', 'nevesinje-bista-vuka-torovica', 'nevesinje-biste-narodnih-heroja'),
    ('pazin-bista-giuseppea-budicina-pina', 'pazin-bista-joakima-rakovca', 'pazin-bista-olge-ban', 'pazin-bista-otokara-kersovanija', 'pazin-bista-save-vukelica', 'pazin-bista-vjekoslava-ivancica-didija', 'pazin-spomenik-smrt-fasizmu-sloboda-narodu'),
    ('bugojno-bista-mahmuta-busatlije', 'bugojno-bista-stipe-djereka', 'bugojno-bista-vojina-paleksica', 'bugojno-spomenik-oslobodiocima'),
    # Zbirni markeri za potvrđene biste uz zasebne spomenike.
    ('bugojno-biste-ispred-gimnazije', 'bugojno-spomenik-oslobodiocima'),
    ('secanj-biste-u-centru', 'secanj-spomenik-palim-1941-1945'),
    ('valpovo-bista-djure-salaja', 'valpovo-bista-stjepana-petnjarica-tarzana'),
    ('sarajevo-trg-oslobodjenja-bista-rodoljuba-colakovica', 'sarajevo-trg-oslobodjenja-bista-veselina-maslese'),
    ('struga-bista-na-jovo-stefanovski', 'struga-bista-na-petre-gjonceski', 'struga-bista-na-razme-maleski', 'struga-bista-na-boro-sajn', 'struga-bista-na-krste-jovanoski-botev', 'struga-bista-na-nikola-kukunesoski', 'struga-bista-na-dimce-kosarkoski'),
    ('doboj-bista-ismeta-kapetanovica', 'doboj-bista-josipa-jovanovica', 'doboj-bista-milosa-kupresa', 'doboj-bista-refika-beslagica', 'doboj-bista-sime-lukica', 'doboj-bista-todora-panica', 'doboj-bista-todora-vujasinovica'),
    ('lukavac-bista-antona-macana', 'lukavac-bista-luke-ostrolucanina', 'lukavac-bista-sejde-karamehmedovica', 'lukavac-bista-veljka-lukica-kurjaka'),
    ('kozarska-dubica-avdo-cuk', 'kozarska-dubica-bosko-siljegovic', 'kozarska-dubica-fadil-seric', 'kozarska-dubica-franjo-kluz', 'kozarska-dubica-jovo-bijelic', 'kozarska-dubica-milan-pilipovic', 'kozarska-dubica-milan-premasunac', 'kozarska-dubica-nikola-luketic', 'kozarska-dubica-nikola-radulovic', 'kozarska-dubica-skender-kulenovic', 'kozarska-dubica-stojan-grujicic'),
    ('livno-bista-ivana-gorana-kovacica', 'livno-mjesto-osnivanja-prve-partizanske-zracne'),
    ('srbac-bista-save-vujanovica-zuce', 'srbac-bista-slobodana-mitrova-danka', 'srbac-bista-zdravka-celara'),
    ('prnjavor-bista-novaka-pivasevica', 'prnjavor-bista-rade-vranjesevic', 'prnjavor-bista-stanka-vukasinovica', 'prnjavor-bista-vida-njezica'),
    ('maglaj-bista-ibrisima-obralica-brise', 'maglaj-bista-petra-dokica', 'maglaj-bista-sulejmana-omerovica-cara'),
    ('novi-grad-bista-mice-surlana', 'novi-grad-bista-sime-bjelajca'),
    # lociranje-ustanove-i-predeli-2026-12-25: različiti predmeti
    ('gevgelija-bista-na-vaso-karajanov', 'gevgelija-biste-narodnih-heroja'),
    ('sopotnica-bista-milosava-stikovica', 'sopotnica-spomen-cesma-2'),
    ('mrkonjic-grad-bista-milje-djukanovic', 'mrkonjic-grad-bista-pavla-dzevera'),
    # Spomen-dom i spomenik na Debeloj kosi su dva objekta na istom mestu
    ('debela-kosa-spomen-dom-bratstvo-jedinstvo', 'debela-kosa-spomenik-palim-borcima'),
    # Istra 2026-12-25: različiti spomenici, potvrđeno natpisima i fotografijama
    ('buzet', 'buzet-bista-antona-raspora', 'buzet-bista-avgusta-vivode-arsena', 'buzet-bista-ede-nemarnika', 'buzet-bista-josipa-ivancica', 'buzet-bista-nade-dimic', 'buzet-bista-sime-milanovica', 'buzet-bista-vazmoslava-grzalje', 'buzet-bista-vitomira-sirole-paje', 'buzet-bista-zorice-stipancic'),
    ('oprtalj', 'oprtalj-bista-milana-sorga'),
    ('novigrad', 'novigrad-bista-irme-bencic'),
    ('groznjan-spomenik-palim-borcima-i-zrtvama-fasizma', 'groznjan-spomenik-partizanskom-bataljonu'),
    ('brgudac-spomen-dom', 'brgudac-spomenik-nob'),
    ('labin-bista-alda-negrija', 'labin-bista-mate-blazine', 'labin-bista-vladimira-svalbe-vida'),
    # Spomenici sa Partisan Memorials Wiki i Partizanstva (25.12.2026)
    ('secanj-biste-narodnih-heroja', 'secanj-spomenik-palim-1941-1945'),
    ('svrackovci-spomen-obelezje-milosu-djuricu', 'svrackovci-spomenik-radisi-filipovicu'),
    ('husino-partizansko-groblje', 'husino-spomenik-husinskoj-buni'),
    ('murter-bista-ive-vodopije-srecka', 'murter-spomen-park'),
    ('potocani-partizansko-groblje', 'potocani-spomenik-palim-borcima'),
    ('batkusa-palim-borcima-i-zrtvama-fasistickog-terora', 'batkusa-spomenik-zrtvama-fasistickog-terora'),
    ('brvnik-bista-ivana-bumbulovica', 'brvnik-bista-mitra-trifunovica-uce', 'brvnik-palim-borcima-i-zrtvama-fasistickog-terora'),
    ('prokosovici-palim-borcima-i-zrtvama', 'prokosovici-spomenik-palim-borcima-nor-a'),
    ('sitnica-partizansko-groblje', 'sitnica-spomenik-prvom-oslobodjenju-sitnice'),
    ('srednje-kosturnica-sa-20-palih-partizana', 'srednje-spomen-dom-prve-istocnobosanske'),
    ('dovlici-grobovi-partizanskih-boraca', 'dovlici-zajednicka-grobnica-clanova-porodice-draga'),
    ('zabok-obelisk', 'zabok-spomenik-palim-borcima'),
    # Baranja i Zagreb iz knjiga (2026-12-25)
    ('horvati-spomenik-poginulim-borcima', 'zagreb-horvati-bista-stjepana-bencekovica'),
    # Jakovlje: obelisk i Radauševa skulptura u istom parku; Pušća: spomenik premešten 2016. uz spomen-grobnicu (vodič 2019)
    ('jakovlje-skulptura-kost-i-skoljka', 'jakovlje-spomenik-palim-borcima-i-zrtvama'),
    ('pusca-spomen-grobnica-talaca-iz-pojatna', 'pusca-spomenik-nob'),
    # Radovi o Rijeci i Gorskom kotaru (2026-12-25): biste u istom parku; kosturnica i spomenik bolnici su dva objekta
    ('delnice-bista-ivana-lenca', 'delnice-bista-ivanke-trohar', 'delnice-bista-milana-rustanbega', 'delnice-bista-nikole-rackog-koljke', 'delnice-bista-slavka-klobucara', 'delnice-bista-viktora-bubnja', 'delnice-bista-zdenka-petranovica'),
    ('dreznica-javornica-spomen-kosturnica', 'javornica-partizanska-bolnica-7'),
    # Biste uz spomenik, u istom parku ili ustanovi, odluke.json#samostalno-biste-2026-12-25
    ('jajce', 'jajce-statua-mose-pijade', 'jajce-bista-josipa-broza-tita', 'jajce-lokomotiva-partizanka'),
    ('bosanska-krupa-safet-krupic', 'bosanska-krupa-spomen-reljef'),
    ('rijeka-susak-spomenik-palim-gimnazijalcima', 'rijeka-susak-bista-marka-lenca'),
    ('belegis', 'belegis-bista-vere-miscevic'),
    ('kucevo-spomenik-veljku-dugosevicu', 'kucevo-bista-slobodana-jovica', 'kucevo-bista-veljka-dugosevica'),
    ('medvedja-spomen-park', 'medvedja-bista-zivojina-vukadinovica'),
    ('negotin-spomen-kosturnica', 'negotin-bista-vere-radosavljevic-nade', 'negotin-bista-ljubomira-nesica', 'negotin-bista-branka-perica'),
    ('rabrovo-palim-borcima-i-zrtvama-fasistickog-terora', 'rabrovo-bista-vojislava-bogdanovica', 'rabrovo-bista-boska-vrebalova'),
    ('crnce-spomen-park', 'crnce-bista-mladena-milenkovica'),
    # Stela streljanima stoji u spomen-parku, odluke.json#lociranje-bar-spomen-park-2026-12-26
    ('bar-spomen-park-logorasima', 'bar-spomenik-nob'),
    ('bijeljina-bista-hamze-hamzica-2', 'bijeljina-bista-vase-jovica-popca', 'bijeljina-bista-mesuda-mujkica', 'bijeljina-bista-mije-kerosevica-guje'),
    # Isti park ili dvorište, odluke.json#obelezja-duplikati-i-mesta-2026-12-26
    ('kozarska-dubica-nikola-radulovic', 'kozarska-dubica-bosko-siljegovic', 'kozarska-dubica-skender-kulenovic', 'kozarska-dubica-stojan-grujicic', 'kozarska-dubica-nikola-luketic', 'kozarska-dubica-milan-premasunac', 'kozarska-dubica-milan-pilipovic', 'kozarska-dubica-avdo-cuk', 'kozarska-dubica-franjo-kluz', 'kozarska-dubica-fadil-seric', 'kozarska-dubica-jovo-bijelic', 'dubica-spomenik-miru'),
    ('gornja-tuzla-spomenik-palim-borcima-nor-a', 'gornja-tuzla-bista-abdurahmana-saracevica-ace'),
    ('tribalj', 'tribalj-spomen-plamen'),
    # Biste uz spomenik ili u istom dvorištu, odluke.json#lokalni-izvori-2026-12-26
    ('raklis-nob', 'raklis-bista-na-ilija-aleksov'),
    ('logovardi-spomenik-nob', 'logovardi-bista-na-gjorgji-naumov'),
    ('begniste-spomenik-na-nob', 'begniste-bista-na-deska-toseva'),
    ('kavadarci-vatasa-spomen-kukja-na-straso-pindzur', 'vatasa-bista-na-straso-pindzur'),
    ('smokvica-bista-na-gjorgji-delev', 'smokvica-bisti-na-kostadin-zupov-i-petar-zarlinov'),
    ('gracanica', 'gracanica-bista-josipa-broza-tita'),
    ('bukvik-gornji-spomenik-xvi-muslimanske-brigade', 'bukvik-spomenik-na-mjestu-strijeljanja-partizanski'),
    ('razljevo-spomen-ploca-palim-borcima', 'razljevo-spomen-ploca-vi-istocnobosanskoj-brigadi'),
    # Spomenik usred malog groblja, odluke.json#flickr-knoki-prve-slike-2026-12-28
    ('dobrljin-partizansko-groblje', 'dobrljin-palim-borcima-i-zrtvama'),
    # Različita obeležja u istom centru sela, odluke.json#studija-bor-2026-12-30
    ('gornjane-spomenik-palim-borcima-nob-a', 'gornjane-spomen-cesma-2'),
    ('krivelj-spomen-cesma', 'krivelj-bista-dragoljuba-simonovica-dragija'),
    # Spomenik je u školskom dvorištu, bista ispred susedne mesne zajednice, odluke.json#lokacije-novih-priblizne-2026-12-30
    ('krusevac-spomenik-palim-borcima', 'krusevac-bista-nade-markovic'),
    # Biste na istom travnjaku pored pošte, nekoliko metara od spomenika, odluke.json#dopuna-kolubarski-okrug-2026-12-31
    ('pecka-spomenik-zrtvama-fasistickog-terora', 'pecka-bista-dragutina-andrica', 'pecka-bista-koste-andrica'),
    # Ljubić kod Prnjavora: ne zna se da li je drugo obeležje, otvoren slučaj u slucajevi.json
    ('ljubic-spomenik-14-srednjobosanske-brigade', 'ljubic-prvoj-prnjavorskoj-partizanskoj-ceti'),
]
POZNATI_BLISKI_PAROVI |= {frozenset(par) for celina in CELINE_NA_ISTOM_MESTU for par in itertools.combinations(celina, 2)}
# spomenik ili bista koji stoje uz niz bista, a nisu deo te celine
UZ_CELINU = {'rovinj': 'rovinj-biste-pina-budicina-i-mattea-benussija',
             'gevgelija-bista-na-vaso-karajanov': 'gevgelija-biste-narodnih-heroja',
             'konec': 'zagorje-doprsni-kipi-herojev',
             'metlika-spomenik-nob': 'metlika-doprsni-kipi-narodnih-herojev',
             'gornje-grgure-spomen-cesma': 'gornje-grgure-biste-narodnih-heroja-i-boraca',
             'ilirska-bistrica-spomenik-tretji-prekomorski-briga': 'ilirska-bistrica-kipa-pehacka-in-benigarja',
             'nova-gorica-bebler': 'nova-gorica-kipi-poveljnikov-bataljona-gregorcic',
             'banja-luka-spomenik-palim-borcima': 'banja-luka-biste-heroja'}
cir = re.compile('[Ѐ-ӿ]')


# Položaj vodi putnika; katastar, rešenja i napomene o proveri pripadaju evidenciji provera.
BELESKA_U_POLOZAJU = re.compile(r'(?i)k\. ?č\.|parcela \d|\bKO [A-ZČĆŠŽĐ]|k\.o\.|r(j)?ešenj|prema (katalogu|studiji|izvoru|registru)|u izvoru|ni(je|su) (potvrđ|utvrđ)|\btačk[aeu]\b|Google|\bOSM\b|\b(along|below|beside|near) ')


# Opis se čita u prozoru na telefonu; broji se vidljiv tekst, bez Q-oznake linka.
NAJDUZI_OPIS = 188
NAJDUZI_POLOZAJ = 95
NAJDUZI_NAZIV = 55  # dva reda u prozoru na telefonu


def predug_opis(p):
    return isinstance(p, dict) and any(len(re.sub(r'\[([^\]]+)\]\([\w-]+\)', r'\1', str(t))) > NAJDUZI_OPIS for t in p.values())


# Izloženo oružje, sačuvani objekti i murali nisu nikome posvećeni, pa opis kaže šta su; link i zvanje važe i za njih.
NIJE_POSVECENO = {
    'sarajevo-jedrilica-dfs-230',
    'jablanica-ostaci-mosta-na-neretvi',
    'jasenovac-reljefna-mapa-logora',
    'beograd-vojni-muzej-zastava-prve-proleterske',
    'beograd-staro-sajmiste-centralna-kula',
    'kadinjaca-partizanski-top',
    'beograd-dedinje-nosenje-ranjenika',
    'podpeca-mural-marsal-tito',
}
POCETAK_OPISA = {'sh': ('Posvećeno ', 'narodn'), 'en': ('Dedicated to ', 'People’s Hero')}
NAJVISE_LINKOVA = 4  # toliko posveta staje u opis; zajednički spomenik većem broju ljudi povezuje one koji stanu


def losa_posveta_u_opisu(s, posvete):
    """Opis zamenjuje red „Posvećeno“: počinje posvetom, narodnom heroju daje zvanje, svaku posvetu povezuje, i kaže još nešto."""
    lose, q_posvete = [], s['posveta']
    for jezik, (pocetak, zvanje) in POCETAK_OPISA.items():
        opis = s['opis'][jezik]
        tekst = re.sub(r'\[([^\]]+)\]\([\w-]+\)', r'\1', opis)
        povezane = [q for q in q_posvete if f']({q})' in opis]
        if s['vrsta'] not in ('spomen-kuca', 'muzej') and s['id'] not in NIJE_POSVECENO and not tekst.startswith(pocetak): lose.append(f'{jezik}: ne počinje sa „{pocetak.strip()}“')
        if len(povezane) < (len(q_posvete) if len(q_posvete) <= NAJVISE_LINKOVA else 1): lose.append(f'{jezik}: posveta nije link')
        if any(posvete[q].get('heroj') for q in q_posvete) and zvanje not in tekst: lose.append(f'{jezik}: nema zvanja narodnog heroja')
    if re.fullmatch(r'Posvećeno (narodnom heroju )?\[[^\]]+\]\([\w-]+\)\.', s['opis']['sh']): lose.append('samo ponavlja posvetu: obriši opis')
    return lose


def prevod_u_redu(p):
    """{sh, en?}: neprazni tekstovi bez razmaka na krajevima; en samo kad se razlikuje od sh."""
    return (isinstance(p, dict) and 'sh' in p and set(p) <= {'sh', 'en'} and p.get('en') != p['sh']
            and all(isinstance(v, str) and v.strip() and v == v.strip() for v in p.values()))


GODINA_SNIMKA = r'(19|20)\d\d(-ih)?'
SLOBODNA_LICENCA = r'\bCC\b|CC0|Public domain|GFDL'
SLIKA_PRIKAZUJE = {None, 'model', 'izrada', 'podizanje', 'otkrivanje', 'prvobitno', 'drugoMesto', 'preRusenja'}


def poredjenje_u_redu(s):
    """Slike za poređenje: uz glavnu sliku, sve iz istog vremena (nekad ili sad), lokalne, sa potpisom i odnosom."""
    p = s['poredjenje']
    return (bool(s.get('slika')) and isinstance(p, list) and bool(p) and all(isinstance(x, dict) for x in p)
            and len({x.get('kada') for x in p}) == 1
            and all({'slika', 'odnos', 'kada', 'potpis'} <= set(x) <= {'slika', 'odnos', 'kada', 'godina', 'prikazuje', 'potpis', 'fotograf', 'izvor'}
                    and x['slika'] == f"slike/poredjenje/{s['id']}-{n}.webp" and os.path.exists(x['slika'])
                    and isinstance(x['odnos'], (int, float)) and x['odnos'] > 0 and x['kada'] in ('nekad', 'sad')
                    and all(isinstance(x[k], str) and x[k].strip() == x[k] != '' for k in ('potpis', 'izvor') if k in x)
                    and re.fullmatch(GODINA_SNIMKA, x.get('godina', '1941')) and x.get('prikazuje') in SLIKA_PRIKAZUJE
                    # licenca traži da se autor vidi, a aplikacija bez oznake prikazuje samo godinu
                    and x.get('fotograf', True) is True and ('fotograf' in x or not re.search(SLOBODNA_LICENCA, x['potpis']))
                    and re.match(r'https://', x.get('izvor', 'https://')) for n, x in enumerate(p, 1)))


ids = collections.Counter(s.get('id') for s in d)
celina_od = {s.get('id'): s.get('celina') for s in d}
for i, n in ids.items():
    if n > 1: greske['isti id'].append(i)
def pogresan_padez(s, posveta):
    """Red „Posvećeno: …“ nosi ime iz naziva biste („Laza Stojanović“), a ne genitiv („Laze Stojanovića“) ni „na mjestu smrti …“."""
    if re.match(r'(na mjestu|na mestu|posvećeno|boraca|narodnog heroja)\b', posveta, re.I): return True
    if s['vrsta'] != 'bista' or bool(cir.search(posveta)) != bool(cir.search(s['naziv'])): return False
    ime, tekst = (re.findall(r'\w+', x.lower()) for x in (s['naziv'], posveta))
    return len(ime) == len(tekst) and any(a != b and a[:max(2, len(a) - 2)] == b[:max(2, len(a) - 2)] for a, b in zip(ime, tekst))


for s in d:
    i = s.get('id')
    if not i or not re.fullmatch(r'[a-z0-9-]+', i): greske['los id'].append(i)
    k = s.get('koordinate') or {}
    if not isinstance(k.get('lat'), (int, float)) or not isinstance(k.get('lng'), (int, float)): greske['koordinate'].append(i)
    elif not (39 <= k['lat'] <= 47.5 and 13 <= k['lng'] <= 23.5) and s.get('drzava') not in ('Italy', 'Austria'): greske['van mape'].append((i, k))
    if not s.get('mesto'): greske['bez mesta'].append(i)
    if not isinstance(s.get('naziv'), str) or not s['naziv']: greske['bez naziva'].append((i, s.get('naziv')))
    if s.get('vrsta') not in VRSTE: greske['nepoznata vrsta'].append((i, s.get('vrsta')))
    if 'stanje' in s and s['stanje'] not in STANJA: greske['nepoznato stanje'].append((i, s['stanje']))
    if s.get('drzava') not in DRZAVE: greske['nepoznata drzava'].append((i, s.get('drzava')))
    if set(s) - POZNATA: greske['nepoznato polje'].append((i, set(s) - POZNATA))
    for polje, v in s.items():
        if isinstance(v, str) and (not v.strip() or v != v.strip()): greske['prazno ili razmak'].append((i, polje, v))
    if s.get('slika'):
        if s['slika'].startswith('slike/') and not os.path.exists(s['slika']): greske['nema slike'].append((i, s['slika']))
        mala = s['slika'].replace('slike/spomenici/', 'slike/male/')
        if mala != s['slika'] and not os.path.exists(mala): greske['nema male slike (pokreni male_slike.py)'].append((i, mala))
    if s.get('slikaPotpis') and not s.get('slika'): greske['potpis bez slike'].append(i)
    if 'poredjenje' in s and not poredjenje_u_redu(s): greske['neispravne slike za poredjenje'].append(i)
    elif 'poredjenje' in s and s['poredjenje'][0]['kada'] == 'sad' and s.get('stanje') != 'uklonjen': greske['glavna slika prikazuje staro stanje'].append(i)
    if 'slikaNekad' in s and not ((s['slikaNekad'] is True or re.fullmatch(GODINA_SNIMKA, str(s['slikaNekad']))) and s.get('stanje') in ('uklonjen', 'rusevine') and all(p.get('kada') == 'nekad' for p in s.get('poredjenje', []))): greske['slikaNekad van uklonjenog spomenika ili ruševine'].append(i)
    if 'slikaIzvor' in s and not (s.get('slikaPotpis') and re.fullmatch(r'https://(commons\.wikimedia\.org/wiki/File:|(sr|sh|hr|bs|mk|sl)\.wikipedia\.org/wiki/[^/\s:]+:|www\.flickr\.com/photos/|www\.google\.com/maps/)\S+|https?://(?!([^/\s]+\.)?(wikimedia|wikipedia|flickr|google)\.)[^/\s]+/\S+', str(s['slikaIzvor']))):
        greske['los izvor slike'].append((i, s['slikaIzvor']))
    if bool(s.get('slika')) != bool(s.get('slikaOdnos')): greske['slika bez odnosa (pokreni slike_odnos.py)'].append(i)
    if 'izvor' in s: greske['izvor u bazi (pripada data/izvori/izvori.json)'].append(i)
    for polje in ('wiki', 'wikiEn'):
        if polje in s and (not isinstance(s[polje], str) or not re.match(r'https?://', s[polje])): greske['los link'].append((i, polje, s[polje]))
    if s.get('googleCid') and not re.fullmatch(r'\d+', str(s['googleCid'])): greske['los googleCid'].append((i, s['googleCid']))
    if 'Google Street View' in s.get('slikaPotpis', ''): greske['potpis snimka ulice je samo „Street View“'].append(i)
    if re.search(r'[,;/]| (i|и|in|and) |(?<! )&|&(?! )', s.get('autor', '')): greske['autori nisu spojeni sa „ & “ (dobijaju zajednički link)'].append((i, s['autor']))
    if s.get('godina') and not re.fullmatch(r'\d{4}(\s*[-–/]\s*\d{2,4})?|(pre|posle|oko) \d{4}|\d{3}0-ih', str(s['godina'])): greske['cudna godina'].append((i, s['godina']))
    if BELESKA_U_POLOZAJU.search(s.get('polozaj', '')): greske['položaj nije za putnika (beleska iz izvora)'].append((i, s['polozaj']))
    if 'celina' in s and (s['celina'] not in ids or s['celina'] == i or celina_od[s['celina']]): greske['celina: nema je na mapi ili je i sama deo celine'].append((i, s['celina']))
    if 'priblizno' in s and s['priblizno'] is not True: greske['priblizno nije true'].append((i, s['priblizno']))
    if 'nazivEn' in s and (not isinstance(s['nazivEn'], str) or not s['nazivEn'] or s['nazivEn'] == s.get('naziv')):
        greske['los engleski naziv'].append((i, s['nazivEn']))
    if 'opis' in s and not (prevod_u_redu(s['opis']) and 'en' in s['opis']): greske['opis nije {sh, en}'].append((i, s['opis']))
    elif 'opis' in s and isinstance(s.get('posveta'), str): greske['opis i tekstualna posveta (spoji posvetu u opis)'].append(i)
    elif 'opis' in s:
        veze = [set(re.findall(r'\]\(([\w-]+)\)', s['opis'][j])) for j in ('sh', 'en')]
        if veze[0] != veze[1] or not veze[0] <= set(s.get('posveta') or []): greske['opis: link van posvete ili razlicit po jeziku'].append((i, veze))
        if s.get('posveta') and all(q in posvete for q in s['posveta']) and (lose := losa_posveta_u_opisu(s, posvete)): greske['opis ne kaze kome je posveceno'].append((i, lose))
    n = s['naziv'] if isinstance(s.get('naziv'), str) else ''
    if n and s.get('drzava') != 'Macedonia' and cir.search(n): greske['cirilica van Makedonije'].append((i, n))
    if n and s.get('drzava') == 'Macedonia' and not cir.search(n): greske['latinica u Makedoniji'].append((i, n))
    if 'posveta' in s:
        posveta = s['posveta']
        if isinstance(posveta, str):
            if not posveta.strip(): greske['prazna posveta'].append(i)
            elif pogresan_padez(s, posveta): greske['posveta: ličnost nije u nominativu, ili je u genitivu'].append((i, posveta))
        elif isinstance(posveta, list):
            if not posveta or not all(isinstance(q, str) and q in posvete for q in posveta):
                greske['posveta van posvete.json'].append((i, posveta))
        else:
            greske['neispravan oblik posvete'].append((i, posveta))
for q, p in posvete.items():
    if not isinstance(p, dict) or not prevod_u_redu(p.get('naziv')): greske['posveta: naziv nije {sh, en}'].append(q)
    elif p.get('ratniDogadjaj', True) is not True: greske['posveta: ratniDogadjaj nije true'].append(q)
greske['mreza znanja'] += neispravno(ucitaj(ZNANJE), posvete)
# registar umesto fotografije koje nema salje jednobojnu sliku; WebP od 400 px sa bilo kakvim sadrzajem je veci od 1 KB
for folder in ('slike/spomenici', 'slike/bez-lokacije', 'slike/poredjenje'):
    greske['prazna slika'] += [f'{folder}/{f.name}' for f in os.scandir(folder) if f.name.endswith('.webp') and f.stat().st_size < 1000]
# isto mesto dvaput; priblizne tacke (centar sela) namerno dele isto mesto
def m(a, b):
    return 6371000 * math.acos(min(1, math.sin(math.radians(a['lat'])) * math.sin(math.radians(b['lat'])) + math.cos(math.radians(a['lat'])) * math.cos(math.radians(b['lat'])) * math.cos(math.radians(b['lng'] - a['lng']))))
# mreza celija velicine praga: bliski par je u istoj ili susednoj celiji, pa se ne porede svi sa svima
celije = collections.defaultdict(list)
for i, s in enumerate(d):
    if not s.get('priblizno'):
        celije[(math.floor(s['koordinate']['lat'] / 0.0005), math.floor(s['koordinate']['lng'] / 0.0007))].append(i)
parovi = set()
for (red, kolona), clanovi in celije.items():
    for susedi in (celije.get((red + dr, kolona + dk), ()) for dr in (-1, 0, 1) for dk in (-1, 0, 1)):
        parovi.update((x, y) for x in clanovi for y in susedi if x < y)
for x, y in sorted(parovi):
    a, b = d[x]['koordinate'], d[y]['koordinate']
    if abs(a['lat'] - b['lat']) < 0.0005 and abs(a['lng'] - b['lng']) < 0.0007 and m(a, b) < 30:
        greske['manje od 30 m'].append((d[x]['id'], d[y]['id'], round(m(a, b))))
for t in ture:
    oblast = t.get('oblast', {})
    drzave_ture = oblast.get('drzave')
    if not t.get('id') or not isinstance(drzave_ture, list) or not drzave_ture or not all(x in DRZAVE for x in drzave_ture):
        greske['tura bez oblasti'].append(t.get('naziv'))
    if 'spomenici' in t: greske['tura sa rucnim stanicama'].append(t.get('naziv'))
    if t.get('samoCuveni', True) is not True: greske['tura: samoCuveni nije true'].append(t.get('naziv'))
    if 'najmanjaOcena' in t and (t.get('samoCuveni') is not True or type(t['najmanjaOcena']) is not int or t['najmanjaOcena'] < PRAG_CUVENIH):
        greske['tura: los prag ocene'].append(t.get('naziv'))
    if t.get('grupa', 'Vojvodina') != 'Vojvodina': greske['tura: losa grupa'].append(t.get('naziv'))
    mesta_ture = oblast.get('mesta')
    if mesta_ture is not None and (not isinstance(mesta_ture, list) or not mesta_ture or not all(isinstance(x, str) and x.strip() for x in mesta_ture)):
        greske['tura: los spisak mesta'].append(t.get('naziv'))
    granice = oblast.get('granice')
    if granice is not None and (not isinstance(granice, list) or len(granice) != 4 or not all(isinstance(x, (int, float)) for x in granice)
                               or not (39 <= granice[0] < granice[2] <= 47.5 and 13 <= granice[1] < granice[3] <= 23.5)):
        greske['tura: lose granice'].append(t.get('naziv'))
    putanja = oblast.get('putanja')
    if putanja is not None and (not isinstance(putanja, list) or len(putanja) < 2 or not all(isinstance(p, list) and len(p) == 2
        and all(isinstance(x, (int, float)) for x in p) and 39 <= p[0] <= 47.5 and 13 <= p[1] <= 23.5 for p in putanja)
        or not isinstance(oblast.get('sirinaKm'), (int, float)) or oblast['sirinaKm'] <= 0):
        greske['tura: los koridor'].append(t.get('naziv'))
    poligon = oblast.get('poligon')
    if poligon is not None and (not isinstance(poligon, list) or len(poligon) < 3 or not all(isinstance(p, list) and len(p) == 2
        and all(isinstance(x, (int, float)) for x in p) and 39 <= p[0] <= 47.5 and 13 <= p[1] <= 23.5 for p in poligon)):
        greske['tura: los poligon'].append(t.get('naziv'))
for id, broj in collections.Counter(t.get('id') for t in ture).items():
    if broj > 1: greske['isti id ture'].append(id)
slike = {f'{folder}/{f}' for folder in ('slike/spomenici', 'slike/poredjenje') for f in os.listdir(folder)}
koriscene = {s.get('slika') for s in d} | {p.get('slika') for s in d for p in s.get('poredjenje', ())}
greske['slika koju niko ne koristi'] = sorted(slike - koriscene)

# red.py ređa izvore po statusu, pa nepoznat status obara ispis; testovi rade bez evidencije
if os.path.exists(EVIDENCIJA_IZVORA):
    for izvor in json.load(open(EVIDENCIJA_IZVORA, encoding='utf8')):
        if izvor.get('status') not in STATUSI: greske['evidencija izvora: nepoznat status'].append((izvor.get('naziv'), izvor.get('status')))
        if not all(isinstance(l, dict) and l.get('naziv') and l.get('url') for l in izvor.get('linkovi', ())): greske['evidencija izvora: link bez naziva ili adrese'].append(izvor.get('naziv'))

# spisak bez lokacije: obavezna polja i lokalne slike; starije stavke imaju samo ime fajla na Vikipediji
bez = json.load(open('data/van-mape/bez_lokacije.json', encoding='utf8'))
# ID stavke bez lokacije je trajan i ostaje isti kad stavka pređe na mapu, pa mora biti jedinstven u oba spiska
bez_ids = collections.Counter(s.get('id') for s in bez)
for i, n in bez_ids.items():
    if not i: greske['bez lokacije: bez id'].append(n)
    elif n > 1 or i in ids: greske['bez lokacije: isti id'].append(i)
arhiva = ucitaj_arhivu()
arhiva_ids = collections.Counter(s.get('id') for s in arhiva)
for i, n in arhiva_ids.items():
    if not i: greske['arhiva: bez id'].append(n)
    elif n > 1 or i in ids or i in bez_ids: greske['arhiva: isti id'].append(i)
for s in arhiva:
    oznaka = (s.get('id'), s.get('naziv'), s.get('mesto'))
    if not isinstance(s.get('naziv'), str) or not s['naziv'] or not s.get('mesto'): greske['arhiva: bez naziva ili mesta'].append(oznaka)
    if s.get('vrsta') not in VRSTE: greske['arhiva: nepoznata vrsta'].append((oznaka, s.get('vrsta')))
    if s.get('drzava') not in DRZAVE: greske['arhiva: nepoznata drzava'].append((oznaka, s.get('drzava')))
    if s.get('stanje') not in STANJA: greske['arhiva: bez poznatog stanja'].append((oznaka, s.get('stanje')))
    if {'izvor', 'stanjeIzvor', *POLJA_PROVERE} & set(s): greske['arhiva: izdvojeni podaci u zapisu (sacuvaj_arhivu)'].append(oznaka)
    k = s.get('koordinate')
    if k is not None and not (isinstance(k.get('lat'), (int, float)) and isinstance(k.get('lng'), (int, float))): greske['arhiva: koordinate'].append(oznaka)
    if str(s.get('slika', '')).startswith('slike/') and not os.path.exists(s['slika']): greske['arhiva: nema slike'].append((oznaka, s['slika']))
svi_ids = set(ids) | set(bez_ids) | set(arhiva_ids)
greske['neprikazane slike'] = neispravne(svi_ids)
for s in d + bez + arhiva:
    if 'brojBisti' in s and (s.get('vrsta') != 'biste' or type(s['brojBisti']) is not int or s['brojBisti'] < 2):
        greske['brojBisti mora biti najmanje 2 i pripadati vrsti biste'].append(s.get('id'))
zapisi_po_id = {s['id']: s for s in d + bez + arhiva if 'id' in s}
greske['opis duzi od %d znakova' % NAJDUZI_OPIS] += [i for i, s in zapisi_po_id.items() if predug_opis(s.get('opis'))]
greske['polozaj nije na latinici'] += [i for i, s in zapisi_po_id.items() if cir.search(s.get('polozaj', ''))]
greske['crta ispred ratnog imena u nazivu biste'] += [s['id'] for s in d + bez if s['vrsta'] == 'bista' and re.search(' [–—-] ', str(s.get('naziv')))]
greske['naziv duzi od %d znakova' % NAJDUZI_NAZIV] += [s['id'] for s in d + bez if len(str(s.get('naziv'))) > NAJDUZI_NAZIV]
greske['polozaj duzi od %d znakova' % NAJDUZI_POLOZAJ] += [i for i, s in zapisi_po_id.items() if len(s.get('polozaj', '')) > NAJDUZI_POLOZAJ]
for i, provere in json.load(open(PROVERE_SPOMENIKA, encoding='utf8')).items():
    if (i not in svi_ids or not isinstance(provere, dict) or not provere
            or set(provere) - set(POLJA_PROVERE)):
        greske['neispravne izdvojene provere'].append(i)
        continue
    for polje, provera in provere.items():
        obavezna = ({'datum', 'izvor', 'ishod'} if polje == 'proveraLokacije'
                    else {'datum', 'prethodniId', 'ishod', 'razlog', 'izvestaj'})
        if (not isinstance(provera, dict) or not obavezna.issubset(provera)
                or not all(isinstance(v, str) and v.strip() for v in provera.values())):
            greske['neispravna izdvojena provera'].append((i, polje))
izvori_stanja = json.load(open(IZVORI_STANJA, encoding='utf8'))
izvori = json.load(open(IZVORI, encoding='utf8')) if os.path.exists(IZVORI) else {}
znaci = ucitaj_znake()
greske['događaj bez članka: nema spomenika'] += sorted(znaci.dogadjaji - svi_ids)
for s in d + bez:
    if 'vrediSpolja' in s and (s['vrediSpolja'] is not True or s.get('stanje') != 'zatvoren'): greske['vrediSpolja ide samo uz stanje zatvoren'].append(s.get('id'))
    if s.get('nepristupacan', True) is not True: greske['nepristupacan može biti samo true'].append(s.get('id'))
for spisak in ([s for s in zapisi if s.get('id')] for zapisi in (d, bez)):  # zapis bez ID-a prijavljuje zasebna provera
    znaci_spiska = dodeli_strane(spisak, izvori, znaci)
    greske['ocena se ne slaze sa bodovanjem (python -I alati/bodovanje.py)'] += [s['id'] for s in spisak if not oceni(s, izvori.get(s['id'], ''), znaci_spiska).items() <= s.items()]
for s in d:
    if s.get('stanjeGodina') != godina_starog_stanja(s, izvori_stanja): greske['stanjeGodina se ne slaze sa izvorom stanja (sacuvaj_bazu)'].append(s['id'])
for i, izvor_stanja in izvori_stanja.items():
    if (i not in svi_ids or not zapisi_po_id[i].get('stanje') or not isinstance(izvor_stanja, dict)
            or set(izvor_stanja) != {'naziv', 'godina', 'url'}
            or not isinstance(izvor_stanja.get('naziv'), str) or not izvor_stanja['naziv'].strip()
            or type(izvor_stanja.get('godina')) is not int or not 1900 <= izvor_stanja['godina'] <= 2100
            or not isinstance(izvor_stanja.get('url'), str) or not re.match(r'https?://', izvor_stanja['url'])):
        greske['neispravan izvor stanja'].append(i)
for j, s in enumerate(bez):
    oznaka = (s.get('id'), s.get('naziv'), s.get('mesto'))
    if not isinstance(s.get('naziv'), str) or not s['naziv'] or not s.get('mesto'): greske['bez lokacije: bez naziva ili mesta'].append(oznaka)
    if s.get('slika'): greske['bez lokacije: ima sliku, pa ide na mapu (alati/prebaci.py, priblizno)'].append(oznaka)
    # uz filter „Nepoznata lokacija“ aplikacija ga prikazuje kod naselja; bez ove tacke se ne bi video
    tacka = s.get('naselje') or {}
    if not all(isinstance(tacka.get(k), (int, float)) for k in ('lat', 'lng')): greske['bez lokacije: nema tacke naselja (naselje: {lat, lng})'].append(oznaka)
    if 'izvor' in s: greske['izvor u spisku bez lokacije (pripada data/izvori/izvori.json)'].append(oznaka)
    if 'stanjeIzvor' in s: greske['izvor stanja u spisku bez lokacije (pripada data/izvori/izvori-stanja.json)'].append(oznaka)
    if any(polje in s for polje in POLJA_PROVERE): greske['provere u spisku bez lokacije (pripada data/provere/provere-spomenika.json)'].append(oznaka)
    if s.get('vrsta') not in VRSTE: greske['bez lokacije: nepoznata vrsta'].append((oznaka, s.get('vrsta')))
    if s.get('drzava') not in DRZAVE: greske['bez lokacije: nepoznata drzava'].append((oznaka, s.get('drzava')))
    if 'stanje' in s and s['stanje'] not in STANJA: greske['bez lokacije: nepoznato stanje'].append((oznaka, s['stanje']))
    if str(s.get('slika', '')).startswith('slike/'):
        if not os.path.exists(s['slika']): greske['bez lokacije: nema slike'].append((oznaka, s['slika']))
        if not s.get('slikaPotpis') or not s.get('slikaOdnos'): greske['bez lokacije: slika bez potpisa ili odnosa'].append(oznaka)
    for kand in s.get('kandidati', []):
        if not isinstance(kand.get('lat'), (int, float)) or not isinstance(kand.get('lng'), (int, float)) or not kand.get('izvor'):
            greske['bez lokacije: los kandidat'].append(oznaka)
# veze knjiga (cilj) i radni pokazivaci izvestaja (radniId) pokazuju na ID u bilo kom spisku;
# cilj koji se nije mogao potvrditi pri prelasku sa rednih brojeva nosi ciljNepouzdan i moze biti prazan
def veza_u_redu(u):
    return u.get('cilj') in svi_ids or (u.get('ciljNepouzdan') is True and u.get('cilj') is None)
for put in sorted(f for f in os.listdir('data/knjige') if f.endswith('.json')):
    for z in json.load(open(f'data/knjige/{put}', encoding='utf8')):
        for polje in ('uparivanje', 'upareno'):
            u = z.get(polje) if isinstance(z, dict) else None
            if isinstance(u, dict) and not veza_u_redu(u):
                greske['knjiga: veza bez cilja'].append((put, z.get('oznaka'), u.get('cilj')))
def pokazivaci(o):
    if isinstance(o, dict):
        if 'radniId' in o or 'radniIndeks' in o or 'prebacenoNaMapu' in o: yield o
        for v in o.values(): yield from pokazivaci(v)
    elif isinstance(o, list):
        for v in o: yield from pokazivaci(v)
for put in sorted(f for f in os.listdir('data/provere') if f.endswith('.json')):
    podaci = json.load(open(f'data/provere/{put}', encoding='utf8'))
    for fajl, kljuc in BELESKE.values():
        if fajl == put:
            for i in podaci.get(kljuc, {}).get('predmeti', {}):
                if i not in svi_ids: greske['beleška za red.py bez predmeta'].append((kljuc, i))
    if put == ISHODI_CELINA[0]:
        ishodi = podaci.get(ISHODI_CELINA[1], {'predmeti': {}, 'pregledanaSlika': []})
        for i in {*ishodi['predmeti'], *reseni(ishodi)}:
            if i not in svi_ids: greske['ishod za celinu bez predmeta'].append(i)
        for i, p in ishodi['predmeti'].items():
            if p.get('ishod') not in ISHODI: greske['nepoznat ishod za celinu'].append((i, p.get('ishod')))
    if put in map(os.path.basename, PO_MESTU.values()):
        for x in podaci:
            for i in x.get('ids', ()):
                if i not in svi_ids: greske['slučaj ili upozorenje bez predmeta'].append((x['mesta'][0], i))
    for o in pokazivaci(podaci):
        if 'radniIndeks' in o:
            greske['izvestaj: redni broj umesto radniId'].append((put, o['radniIndeks']))
        if 'radniId' in o and o['radniId'] not in svi_ids:
            greske['izvestaj: radniId bez cilja'].append((put, o['radniId']))
        if 'prebacenoNaMapu' in o and o['prebacenoNaMapu'] not in svi_ids:
            greske['izvestaj: prebaceno na nepostojeci id'].append((put, o['prebacenoNaMapu']))
# aplikacija prvo ucitava ono sto se vidi na pocetnom zumu, pa ostale; zapis mora biti u pravom fajlu
na_pocetku = vidljivi_na_pocetku([s for s in d if s.get('id')])
for s in cuveni:
    if s.get('id') not in na_pocetku: greske['u čuvenima, a pripada ostalima (sacuvaj_bazu)'].append(s.get('id'))
for s in ostali:
    if s.get('id') in na_pocetku: greske['u ostalima, a pripada čuvenima (sacuvaj_bazu)'].append(s.get('id'))
for k, v in greske.items():
    if v: print(f'{k}: {len(v)}', v[:8])
print('spomenika', len(d))
# spomenici iste celine, i ona sama, provereno su različiti predmeti na istom mestu
novi_bliski = [par for par in greske['manje od 30 m'] if frozenset(par[:2]) not in POZNATI_BLISKI_PAROVI
               and (celina_od[par[0]] or par[0]) != (celina_od[par[1]] or par[1])
               and not {(par[0], celina_od[par[1]]), (par[1], celina_od[par[0]])} & UZ_CELINU.items()]
if novi_bliski:
    print(f'novi parovi manje od 30 m: {len(novi_bliski)}', novi_bliski[:8])
otisak_ispravan = True
# u razvoju (devMode) nema novih izdanja, pa se otisak proverava tek pred objavu
def razvoj():
    put = 'src/utils/podesavanja.js'
    return os.path.exists(put) and re.search(r'devMode = true', open(put, encoding='utf8').read()) is not None
if os.path.exists('sw.js') and not razvoj():
    import subprocess
    otisak_ispravan = subprocess.run(['node', os.path.join(os.path.dirname(__file__), 'otisak.mjs'), '--proveri']).returncode == 0
sys.exit(1 if not otisak_ispravan or novi_bliski or any(v for k, v in greske.items() if k != 'manje od 30 m') else 0)
