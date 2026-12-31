"""Složene celine: spomenici viših vrsta koji još nisu podeljeni na delove, i ishodi njihovog pregleda.

Ispisuje ih alati/red.py celine. Ishodi su u data/provere/sredjivanje.json, ključ `slozene-celine`:
  predmeti       ID -> {ishod: celina | jedno-delo | susedi | nejasno, delovi, dokaz, …}
  pregledanaSlika  ID-jevi jednostavnih spomenika kod kojih je slika pokazala jedno delo
Pravila: .claude/skills/spomenici-zetva/references/spomen-park.md#šta-je-celina."""
import collections, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # pretraga.py je pored alata
from pretraga import udaljenost

VISE_VRSTE = ('spomen-park', 'muzej', 'spomenik', 'spomen-groblje', 'statua')
VREDNA_DELA = {*VISE_VRSTE, 'bista', 'biste', 'reljef', 'freska', 'spomen-kuca'}  # samo ona su razlog za podelu
ISHODI = ('celina', 'jedno-delo', 'susedi', 'nejasno')
BLIZU = 100  # metara


def reseni(ishodi):
    """Pregledani spomenici, zajedno sa zapisima koje ishod navodi kao delove ili susede."""
    predmeti = ishodi['predmeti']
    navedeni = {i for p in predmeti.values() for i in (*(d['id'] for d in p.get('delovi', ()) if 'id' in d), *p.get('susedi', ()))}
    return {*predmeti, *navedeni, *ishodi['pregledanaSlika']}


def slobodni(baza):
    """Zapisi koji nisu ni celina ni deo celine."""
    celine = {s['celina'] for s in baza if s.get('celina')}
    return [s for s in baza if not s.get('celina') and s['id'] not in celine]


def red(baza, ishodi):
    """Spomenici viših vrsta bez ishoda, od najvažnijeg."""
    gotovi = reseni(ishodi)
    return sorted((s for s in slobodni(baza) if s['vrsta'] in VISE_VRSTE and s['id'] not in gotovi), key=lambda s: (-s['ocena'], s['id']))


def grozdovi(baza, metara=BLIZU):
    """Tačno locirani zapisi povezani lancem razmaka manjih od zadatog."""
    tacni = sorted((s for s in baza if not s.get('priblizno')), key=lambda s: s['koordinate']['lat'])
    koren = {s['id']: s['id'] for s in tacni}

    def nadji(i):
        while koren[i] != i: i = koren[i]
        return i

    for n, a in enumerate(tacni):
        for b in tacni[n + 1:]:
            if (b['koordinate']['lat'] - a['koordinate']['lat']) * 111000 > metara: break
            if udaljenost(*a['koordinate'].values(), *b['koordinate'].values()) < metara: koren[nadji(a['id'])] = nadji(b['id'])
    grupe = collections.defaultdict(list)
    for s in tacni: grupe[nadji(s['id'])].append(s)
    return [g for g in grupe.values() if len(g) > 1]


def grupe(baza, ishodi):
    """Grupe sa bar dva vredna dela u kojima neko vredno delo još nije ni povezano ni pregledano."""
    slobodno, gotovi = {s['id'] for s in slobodni(baza)}, reseni(ishodi)
    izabrane = []
    for g in grozdovi(baza):
        vredna = [s for s in g if s['vrsta'] in VREDNA_DELA]
        if len(vredna) > 1 and any(s['vrsta'] in VISE_VRSTE for s in g) and any(s['id'] in slobodno and s['id'] not in gotovi for s in vredna):
            izabrane.append(g)
    return sorted(izabrane, key=lambda g: (-len(g), g[0]['id']))


def nadjene(baza, ishodi):
    """Celine sa spiska koje još nisu podeljene, od najvažnije: (ID, ishod)."""
    ocene = {s['id']: s['ocena'] for s in baza}
    return sorted(((i, p) for i, p in ishodi['predmeti'].items() if p['ishod'] == 'celina' and not p.get('podeljeno')),
                  key=lambda x: (-ocene.get(x[0], 0), x[0]))
