# -*- coding: utf-8 -*-
"""Fertige MP3 prüfen: python3 pruef.py 4 5
1. Wortlaut jeder Stelle gegen das Skript (kostenloser Erkenner), 2. Lautheit jeder Stelle, 3. Stille in Pausen, Lese- und Bearbeitungszeiten, 4. Pausen beim Sprecherwechsel -> pruef.json"""
import json, os, re, sys
import numpy as np
from mit import *
import lautheit
from bau import TEXT, ORT, S, LESEN, NACH
E = json.load(open('pruef.json')) if os.path.exists('pruef.json') else {}
for n in sys.argv[1:]:
    Z = json.load(open(f'fertig/zeiten{n}.json')); X = []; K = []
    for nm, q in Z.items():
        x = lies(f'fertig/{n}/{nm}.mp3'); st = q['stellen']; w = [lautheit.lufs(x[int(u * SR):int(v * SR)]) for _, u, v in st]; e, _ = rahmen(x, 10); P = [(a[2], b[1]) for a, b in zip(st, st[1:])]
        still_ = [round(float(e[int(a * 100) + 3:max(int(a * 100) + 4, int(b * 100) - 2)].max())) for a, b in P]
        i, s, _ = lufs(x); assert abs(len(x) / SR - q['dauer']) < 0.05, nm
        # Lautheit in Fenstern von 3 s, nur wo gesprochen wird: wie gleichmäßig ist die Datei?
        F = [lautheit.lufs(x[a:a + 3 * SR]) for a in range(0, max(1, len(x) - 3 * SR), SR)]; F = [f for f in F if f > -30]; E[f'{n}.{nm}'] = dict(dauer=q['dauer'], lufs=i, spitze=s, stellen=[round(v, 2) for v in w], fenster=[round(f, 1) for f in F])
        print(f"{n}.{nm:5s} {q['dauer']:7.2f} s  Stellen {min(w):.2f} bis {max(w):.2f} LUFS  Datei {i}  Spitze {s}  3-s-Fenster {np.percentile(F, 5):.1f} bis {np.percentile(F, 95):.1f}" + (f"  Pausen {min(b - a for a, b in P):.2f}–{max(b - a for a, b in P):.2f} s, darin höchstens {max(still_)} dB" if P else ''), flush=True)
        for i_, u, v in st: X.append(x[int(max(0, u - 0.05) * SR):int((v + 0.05) * SR)]); K.append((nm, i_))
    for (nm, i), w in zip(K, woerter_viele(X)):
        _, D = ausrichten(TEXT[i], w)
        if D: print(f'   {n}.{nm} {i}: {D}', flush=True)
json.dump(E, open('pruef.json', 'w'), ensure_ascii=False)
