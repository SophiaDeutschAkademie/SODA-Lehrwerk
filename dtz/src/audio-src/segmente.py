# -*- coding: utf-8 -*-
"""Aufnahmeliste DTZ Modelltest 1–5: python3 segmente.py -> segmente.json
Eine Aufnahme je Sprecher und Test: alle Stellen dieses Sprechers, getrennt durch „\\n\\n[pause] “. Nur der gesprochene Text wird angepasst
(Zahlen, Namen), gedruckt bleibt der Originaltext.  Kennungen: 3_1_0 (Test, Aufgabe, Nummer), 3_3_10_01 (Gespräch, Satz), 3_4_mod."""
import importlib, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'content'))
from besetzung import B, ROLLE, GESPRAECH, SPRECHERIN
F = os.path.join(HERE, 'segmente.json')

SPRECH = {   # Druck -> gesprochen
 1: [('069 90009-455', 'null sechs neun, neun null null null neun, vier fünf fünf'), ('Taste 1', 'Taste eins'), ('Taste 2', 'Taste zwei'), ('14 Uhr 35', 'vierzehn Uhr fünfunddreißig'),
     ('in 39?', 'in neununddreißig?'), ('Größe 39', 'Größe neununddreißig'), ('die U7', 'die U sieben'), ('SIM-Karte', 'Simkarte'), ('Gesundheits-Check', 'Gesundheitscheck'), ('Dr. Hennings', 'Doktor Hennings'),
     ('Aydın', 'Aydin'), ('Kovač', 'Kowatsch'), ('Tesfaye', 'Tesfaje'), ('Darwish', 'Darwisch'), ('Sadeghi', 'Sadegi'), ('„', ''), ('“', '')],
 2: [('0171 39200-22', 'null eins sieben eins, drei neun zwei null null, zwei zwei'), ('Gleis 4', 'Gleis vier'), ('Gleis 9', 'Gleis neun'), ('Raum 204', 'Raum zweihundertvier'),
     ('Kassen 1 bis 4', 'Kassen eins bis vier'), ('Kasse 5', 'Kasse fünf'), ('Linie 12', 'Linie zwölf'), ('Zimmer 112', 'Zimmer hundertzwölf'), ('Yıldız', 'Jildis'), ('„', ''), ('“', '')],
 3: [('Dr. Seidel', 'Doktor Seidel'), ('0221 4710-188', 'null zwei zwei eins, vier sieben eins null, eins acht acht'), ('Mazur', 'Masur'), ('Zofias', 'Sofias'), ('Zofia', 'Sofia'),
     ('Buslinien 4 und 9', 'Buslinien vier und neun'), ('Lindenallee 14', 'Lindenallee vierzehn'), ('Nguyen', 'Nujen')],
 4: [('Adeyemi', 'Adejemi'), ('Fluges 1847', 'Fluges eins acht vier sieben'), ('Gate B 12', 'Gate B zwölf'), ('Gate C 4', 'Gate C vier'), ('Dariusz', 'Dariusch'), ('„you“', 'you')],
 5: [('040 66969-390', 'null vier null, sechs sechs neun sechs neun, drei neun null'), ('Ndiaye', 'Ndjai'), ('Lindqvist', 'Lindkwist'), ('Kaya', 'Kaja')]}
LANGSAM = {'3_Moderatorin', '3_Mutter1', '3_Vater', '4_Werbesprecherin', '5_Frau1', '5_Frau2', '5_Mann1'}   # erste Aufnahme war deutlich schneller als in der Prüfung
ZAHL = 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn zwanzig'.split()


def sprech(n, t):
    for a, b in SPRECH[n]: t = t.replace(a, b)
    t = t.replace('…', '...'); assert not re.search(r'\d', t), t; return re.sub(r'\s+', ' ', t).strip()


def bau():
    S = []; T = {}
    def auf(kenn, stimme, stellen, tag=''):
        for i, t in stellen: T[i] = t
        S.append(dict(id=kenn, voice_id=stimme[0], stimme=stimme[1], teile=[i for i, _ in stellen], t='\n\n'.join((tag if j == 0 else '[pause] ') + t for j, (_, t) in enumerate(stellen))))
    C = {n: importlib.import_module(f'dtz{n}') for n in (1, 2, 3, 4, 5)}; c = C[3]
    for n in (1, 2, 4, 5): assert all(getattr(C[n], h)['anweisung'] == getattr(c, h)['anweisung'] for h in ('H1', 'H2', 'H3', 'H4')) and C[n].H_INTRO == c.H_INTRO   # gleiche Ansagen in allen Tests
    A = [(f'A_t{n}', f'Deutsch-Test für Zuwanderer. Modelltest {ZAHL[n]}.') for n in (3, 4, 5)] + [('A_h', 'Hören. ' + c.H_INTRO)]
    A += [(f'A_a{k}', ('Aufgabe ' if k == 1 else 'Hören, Aufgabe ') + ZAHL[k] + '. ' + ' '.join(getattr(c, f'H{k}')['anweisung'])) for k in (1, 2, 3, 4)] + [('A_b', 'Beispiel.')]
    auf('A_1', SPRECHERIN, A, '[slowly] ')
    N = [(f'A_n{i}', f'Nummer {ZAHL[i]}.') for i in range(1, 10)] + [(f'A_n{i}', f'Nummer {ZAHL[i]} und {ZAHL[i + 1]}.') for i in (10, 12, 14, 16)] + [(f'A_n{i}', f'Nummer {ZAHL[i]}.') for i in (18, 19, 20)]
    N += [(f'A_e{k}', f'Ende von Aufgabe {ZAHL[k]}.') for k in (1, 2, 3)] + [('A_e4', 'Ende des Tests Hören.')]
    auf('A_2', SPRECHERIN, N, '[slowly] ')
    auf('A_3', SPRECHERIN, [(f'A_t{n}', f'Deutsch-Test für Zuwanderer. Modelltest {ZAHL[n]}.') for n in (1, 2)], '[slowly] ')   # später dazugekommen
    for n in (1, 2, 3, 4, 5):
        c = C[n]; R = {}
        for it in c.H1['items'] + c.H2['items']: k = it['n']; R.setdefault(ROLLE[n][k], []).append((f"{n}_{1 if k < 5 else 2}_{k}", sprech(n, it['text'])))
        for g in c.H3['gespraeche']:
            k = 'b' if g.get('beispiel') else str(g['nums'][0])
            for j, (sp, t) in enumerate(g['turns'], 1): R.setdefault(GESPRAECH.get((n, k, sp), sp), []).append((f'{n}_3_{k}_{j:02d}', sprech(n, t)))
        R.setdefault(c.H4['moderator'], []).append((f'{n}_4_mod', sprech(n, c.H4['intro'])))
        for a in c.H4['aussagen']: R.setdefault(a['sprecher'], []).append((f"{n}_4_{'b' if a['n'] == 'Beispiel' else a['n']}", sprech(n, a['text'])))
        assert set(R) == set(B[n]), (n, set(R) ^ set(B[n]))
        for r, L in R.items(): auf(f"{n}_{re.sub(r'[^A-Za-zÄÖÜäöüß0-9]', '', r)}", B[n][r], L, '[slowly] ' if L[0][0][2] in '12' and not r.startswith('Werbe') or f"{n}_{r.replace(' ', '')}" in LANGSAM else '')
    return S, T


if __name__ == '__main__':
    S, T = bau(); alt = {s['id']: s for s in json.load(open(F, encoding='utf-8'))} if os.path.exists(F) else {}
    for s in S:
        a = alt.get(s['id'])
        if a and a['t'] == s['t'] and a['voice_id'] == s['voice_id']: s.update({k: a[k] for k in ('node', 'gen') if k in a})
        elif a: s.update({k: a[k] for k in ('node',) if k in a}); print('geändert:', s['id'])
    open(F, 'w', encoding='utf-8').write('[\n' + ',\n'.join(json.dumps(s, ensure_ascii=False) for s in S) + '\n]\n')
    neu = [s for s in S if 'gen' not in s]; print(len(S), 'Aufnahmen,', len(T), 'Stellen; neu:', len(neu), 'mit', sum(len(s['t']) for s in neu), 'Zeichen')
    if '-v' in sys.argv:
        for s in S: print(f"\n### {s['id']} [{s['stimme']}] {len(s['t'])}\n{s['t']}")
