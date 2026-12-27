# -*- coding: utf-8 -*-
"""Einzelne Hörtexte eines Tests neu bauen, dessen übrige Aufnahmen nicht mehr vorliegen (Tests 1–3):
python3 bau_teil.py N <frühere mtN.json> H3 H5 H4:6,7   (im Arbeitsordner wie bei bau.py)

H3      alle Absätze sind neu aufgenommen: wie in bau.py
H4:6,7  nur die Zeilen 6 und 7 sind neu; die übrigen werden nach den Zeiten in der früheren mtN.json aus testdaf/audio/N/H4.mp3 geschnitten.
        Die neuen Zeilen bekommen das Tempo, in dem dieselbe Person in der vorhandenen Datei spricht.
Ergebnis: fertig/N/*.mp3. Mit --einsetzen werden die Dateien nach testdaf/audio/N/ kopiert und Dauer und Zeiten in data/mtN.json eingetragen."""
import json, os, re, shutil, sys
from bau import ABSATZ, APP, GRUPPE, MAXF, ORT, SATZ, SR, TEXT, WECHSEL, ff, gleichlaut, gruppe, lies, reihe, rohteil, schreibe, silben, still, zufall

A = [a for a in sys.argv[1:] if a != '--einsetzen']; n = int(A[0]); alt = {t['id']: t for t in json.load(open(A[1], encoding='utf-8'))['hoeren']}
P = f'{APP}/digital-src/data/mt{n}.json'; d = json.load(open(P, encoding='utf-8')); neu = {t['id']: t for t in d['hoeren']}; o = f'fertig/{n}'; os.makedirs(o, exist_ok=True); Z = {}
for a in A[2:]:
    h, _, zeilen = a.partition(':'); T = neu[h]['transkript']; titel = f'TestDaF Modelltest {n} – Hören Aufgabe {h[1]}'; track = 2 * int(h[1])
    if not zeilen:
        I = sorted((i for i in ORT if i.startswith(f'{n}{h}_')), key=lambda i: int(re.search(r'_(\d+)$', i)[1])); assert len(I) == len(T), (h, I)
        L = reihe(I, zufall(f'{n}{h}', len(I) - 1, *(WECHSEL.get(h) or ABSATZ.get(h) or (1, 1))), 0.15, 0.40)
    else:
        x = lies(f'{APP}/audio/{n}/{h}.mp3'); V = alt[h]['transkript']; st = [(z['start'], z['end']) for z in V]; Q = {int(q) - 1 for q in zeilen.split(',')}; R = {}; L = []; assert len(V) == len(T)
        for z, (u, v) in zip(V, st):
            if silben(z['text']) >= 12: s, t = R.get(z['name'], (0, 0.0)); R[z['name']] = (s + silben(z['text']), t + v - u - 0.29)
        for j, (z, (u, v)) in enumerate(zip(T, st)):
            i = f'{n}{h}_{j + 1:02d}'; L.append(('st', still(u - (st[j - 1][1] if j else 0.0))))
            if j not in Q: assert z['text'] == V[j]['text'], i; L.append((i, x[int(round(u * SR)):int(round(v * SR))].copy())); continue
            GRUPPE[gruppe(ORT[i][0])] = [ORT[i][0]]; y = rohteil(i, SATZ[h]); tempo = silben(TEXT[i]) / (len(y) / SR - 0.29) * 60; s, t = R[z['name']]; f = min(MAXF, max(0.95, tempo / (s / t * 60)))
            print(f'{i}: roh {tempo:.0f} Silben/min, bisher {s / t * 60:.0f}, Faktor {f:.3f}'); L.append((i, gleichlaut(ff(y, f'atempo={1 / f:.5f}'))))
        L.append(('st', still(len(x) / SR - st[-1][1])))
    S, W, dauer, (i_, sp, _) = schreibe(L, f'{o}/{h}.mp3', titel, track); Z[h] = (dauer, S); print(f'{n} {h}  {dauer:.2f} s  Datei {i_:.1f} LUFS  Stellen {min(W.values()):.1f} bis {max(W.values()):.1f}  Spitze {sp:.1f} dBTP')
if '--einsetzen' in sys.argv:
    for h, (dauer, S) in Z.items():
        neu[h]['audioDur'] = round(dauer, 2)
        for t, (_, u, v) in zip(neu[h]['transkript'], S): t['start'], t['end'] = round(u, 2), round(v, 2)
        shutil.copyfile(f'{o}/{h}.mp3', f'{APP}/audio/{n}/{h}.mp3')
    open(P, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=1)); print('eingesetzt')
