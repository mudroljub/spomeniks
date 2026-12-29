"""Broj stranih jezika na kojima postoji članak o spomeniku (data/izvori/jezici-clanaka.json: link članka -> broj), za ocenu iz bodovanje.py.

    python -I alati/jezici_clanaka.py          # samo članci koji još nisu prebrojani
    python -I alati/jezici_clanaka.py --sve    # ponovo svi

Vikipedija brzo odbija česte zahteve, pa ide po 50 članaka uz pauzu; posle drugog odbijanja staje i čuva što je dobijeno.
Posle toga pokreni `python -I alati/bodovanje.py`, da se ocene preračunaju."""
import argparse, collections, json, os, sys, time, urllib.error, urllib.request
from urllib.parse import unquote, urlencode, urlparse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # zapis.py je pored alata
from bodovanje import DOMACI_JEZICI, JEZICI_CLANAKA, clanci, jezik_clanka, procitaj_json
from zapis import ucitaj_bazu, ucitaj_bez_lokacije, upisi_json, zakljucani_podaci

PAKET, PAUZA, PAUZA_POSLE_ODBIJANJA = 50, 8, 90


class Odbijeno(Exception):
    pass


def naslov(link):
    return unquote(urlparse(link).path.split('/wiki/', 1)[-1]).replace('_', ' ')


def pitaj(jezik, parametri):
    zahtev = urllib.request.Request(f'https://{jezik}.wikipedia.org/w/api.php', data=urlencode(parametri).encode(),
                                    headers={'User-Agent': 'monument-list-check/1.0'})
    try:
        with urllib.request.urlopen(zahtev, timeout=40) as odgovor:
            podaci = json.load(odgovor)
    except urllib.error.HTTPError as e:
        if e.code in (429, 503): raise Odbijeno(e) from e
        raise
    if podaci.get('error', {}).get('code') in ('maxlag', 'ratelimited'): raise Odbijeno(podaci['error'])
    if 'error' in podaci: raise RuntimeError(podaci['error'])
    return podaci


def procitaj_odgovor(podaci, jezici_strana, preusmerenja):
    """Dopuni jezike po naslovu strane; jedan paket može stići u više odgovora."""
    for p in podaci['query'].get('normalized', []) + podaci['query'].get('redirects', []):
        preusmerenja[p['from']] = p['to']
    for strana in podaci['query']['pages']:
        if not strana.get('missing'):
            jezici_strana[strana['title']] |= {l['lang'] for l in strana.get('langlinks', [])}


def krajnji_naslov(n, preusmerenja):
    vidjeni = set()
    while n in preusmerenja and n not in vidjeni:
        vidjeni.add(n)
        n = preusmerenja[n]
    return n


def prebroj_paket(jezik, linkovi, pitaj=pitaj, cekaj=time.sleep):
    """Link -> broj stranih jezika; članak koji više ne postoji se izostavlja."""
    jezici_strana, preusmerenja, nastavak = collections.defaultdict(set), {}, {}
    while True:
        podaci = pitaj(jezik, {'action': 'query', 'prop': 'langlinks', 'titles': '|'.join(map(naslov, linkovi)), 'redirects': 1,
                               'lllimit': 'max', 'format': 'json', 'formatversion': 2, 'maxlag': 5, **nastavak})
        procitaj_odgovor(podaci, jezici_strana, preusmerenja)
        if 'continue' not in podaci: break
        nastavak = podaci['continue']
        cekaj(PAUZA)
    krajnji = {link: krajnji_naslov(naslov(link), preusmerenja) for link in linkovi}
    return {link: len((jezici_strana[n] | {jezik}) - DOMACI_JEZICI) for link, n in krajnji.items() if n in jezici_strana}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('--sve', action='store_true')
    a = p.parse_args()
    # veze među jezicima su iste sa svakog od njih, pa je dovoljan jedan članak po spomeniku
    svi = {clanci(s)[0] for s in ucitaj_bazu() + ucitaj_bez_lokacije() if clanci(s)}
    trazeni = svi if a.sve else svi - set(procitaj_json(JEZICI_CLANAKA, {}))
    po_jeziku = collections.defaultdict(list)
    for link in sorted(trazeni): po_jeziku[jezik_clanka(link)].append(link)
    paketi = [(j, linkovi[k:k + PAKET]) for j, linkovi in po_jeziku.items() for k in range(0, len(linkovi), PAKET)]
    dobijeno, odbijanja = {}, 0
    while paketi and odbijanja < 2:
        try:
            dobijeno |= prebroj_paket(*paketi[0])
            paketi.pop(0)
        except Odbijeno as e:
            odbijanja += 1
            print('odbijeno:', e)
            if odbijanja < 2: time.sleep(PAUZA_POSLE_ODBIJANJA)
        if paketi: time.sleep(PAUZA)
    with zakljucani_podaci():
        poznati = {**procitaj_json(JEZICI_CLANAKA, {}), **dobijeno}
        upisi_json(JEZICI_CLANAKA, {link: n for link, n in sorted(poznati.items()) if link in svi})
    print(f'prebrojano {len(dobijeno)} od {len(trazeni)}')
    if bez := sorted(trazeni - set(dobijeno)): print('bez broja:', *bez, sep='\n  ')
    return bool(paketi)


if __name__ == '__main__': sys.exit(main())
