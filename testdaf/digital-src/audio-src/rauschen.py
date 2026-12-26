"""Gleichmäßiges Rauschen der Aufnahmen (alle Tests außer 4 und 5, deren Werte stehen in bau.py): python3 rauschen.py -> rauschen.json {Kennung: [Minderung in dB, Rauschpegel in dBFS]}

Pegel der leisesten 15 % in den Pausen einer Aufnahme (nach Hochpass und Angleichen auf −20 LUFS, wie in bau.py); hat eine Einzelaufnahme keine Pause,
gilt der mittlere Wert der anderen Aufnahmen derselben Person. Liegt er weniger als 50 dB unter der Sprache, wird er auf rund −54 dB gemindert (höchstens 16 dB)."""
import collections, json
import numpy as np
import lautheit
from hoer import SR, ff, lies, segmente
S = segmente(); M = json.load(open('messung.json', encoding='utf-8')); W = {}; G = collections.defaultdict(list); R = {}
for k, s in S.items():
    if k[0] in '45': continue
    x = ff(lies(f'roh/{k}.mp3'), 'highpass=f=65:p=2'); x = x * 10 ** ((-20 - lautheit.lufs(x)) / 20); q = M[k]; sp = 20 * np.log10(np.sqrt((x[np.abs(x) > 1e-4] ** 2).mean()) + 1e-9)
    P = [(c + .05, d - .05) for c, d in [(c, d) for _, c, d in q['satz']] + [(q['bis'][j], q['von'][j + 1]) for j in range(len(q['von']) - 1)] if d - c > .22]; F = []
    for c, d in P: y = x[int(c * SR):int(d * SR)]; F += [20 * np.log10(np.sqrt((y[a:a + 882] ** 2).mean()) + 1e-7) for a in range(0, len(y) - 882, 441)]
    W[k] = (float(np.percentile(F, 15)) if F else None, sp)
    if F: G[s.get('gruppe') or k].append(W[k][0] - sp)
for k, (p, sp) in W.items():
    g = S[k].get('gruppe') or k; L = p - sp if p is not None else (float(np.median(G[g])) if G[g] else -99.0)
    if L > -50: R[k] = [int(min(16, round((54 + L) * 0.8 + 3))), round(float(sp + L), 1)]
json.dump(R, open('rauschen.json', 'w'), indent=0)
D = collections.defaultdict(list)
for k, v in R.items(): D[S[k].get('gruppe') or k].append(f'{k} {v[0]} dB ({v[1]:.0f})')
for g, L in D.items(): print(f'{g:20s}', ' · '.join(L))
