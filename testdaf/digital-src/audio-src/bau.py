# -*- coding: utf-8 -*-
"""TestDaF Modelltest bauen: python3 bau.py 4 5   (im Arbeitsordner mit roh/, segmente.json, gleich.json, messung.json)

roh/<Kennung>.mp3 (Eleven v4) -> fertig/N/*.mp3 für den Prüfungsbildschirm (Namen wie in data/mtN.json), fertig/zeitenN.json und
fertig/ganz/TestDaF Modelltest N Hören Aufgabe K.mp3 (Ansage, Lesezeit, Text einmal, Bearbeitungszeit, wie in der Prüfung).
Keine Hintergrundgeräusche, keine Musik, keine Signaltöne: Die offiziellen Aufnahmen haben auch keine.
128 kbit/s, mono, 44,1 kHz, jede Redestelle −16 LUFS, Spitzen unter −2 dBTP."""
import json, os, re, subprocess, sys
import numpy as np
import lautheit
from hoer import SR, ff, lies, lufs, silben, still

S = {s['id']: s for s in json.load(open('segmente.json', encoding='utf-8'))}; M = json.load(open('messung.json', encoding='utf-8')); ORT = {}; TEXT = {}
for k, s in S.items():   # neu aufgenommene Teile stehen hinten und überschreiben den alten
    P = [re.sub(r'\[.*?\]\s*', '', p).strip() for p in s['t'].split('\n\n')]; assert len(P) == len(s['teile']), k
    for j, (i, p) in enumerate(zip(s['teile'], P)): ORT[i] = (k, j); TEXT[i] = p
for a, b in json.load(open('gleich.json', encoding='utf-8')).items(): ORT[a] = ORT[b]; TEXT[a] = TEXT[b]   # Sätze der Ansagen, die in jedem Test gleich sind
GRUPPE = {}   # was eine Person sagt: eine Aufnahme (mit ihren ersetzten Teilen) oder, in den älteren Tests, mehrere Einzelaufnahmen
for k, s in S.items(): GRUPPE.setdefault(s.get('gruppe') or s.get('ersetzt') or k, []).append(k)
gruppe = lambda k: S[k].get('gruppe') or S[k].get('ersetzt') or k
APP = os.environ.get('TESTDAF', '/home/claude/soda-lehrwerk/testdaf')
# Maß der offiziellen Beispielaufnahmen (testdaf.de, digitaler TestDaF): Silben je Minute, Pausen
ZIEL = {'H1': 280, 'H2': 285, 'H3': 249, 'H4': 279, 'H5': 281, 'H6': 251, 'H7': 254, 'SB4': 290, 'SB6': 272, 'N': 281}      # höchstens so viele Silben/min mit Satzpausen
SATZ = {'H1': 0.44, 'H2': 0.56, 'H3': 0.68, 'H4': 0.46, 'H5': 0.64, 'H6': 0.72, 'H7': 0.86, 'SB4': 0.50, 'SB6': 0.50, 'N': 0.50}   # Mindestpause nach einem Satz (s)
MAXF = 1.135                                                                                                                 # höchstens so viel langsamer (atempo)
WECHSEL = {'H1': (0.26, 0.54), 'H2': (0.45, 0.78), 'H4': (0.32, 0.62)}                                                       # Pause beim Sprecherwechsel
ABSATZ = {'H3': (1.02, 1.20), 'H5': (1.10, 1.40), 'H6': (1.10, 1.40), 'S6': (0.62, 0.76)}                                     # Pause zwischen Absätzen
ANSAGE = {'H1': [1.5, 1.7, 1.0, 1.5], 'H2': [1.2, 1.0], 'H3': [1.2, 1.2, 1.2, 1.0, 1.0], 'H4': [1.3, 1.0, 2.0, 1.6], 'H5': [1.3, 1.6, 1.5], 'H6': [1.7, 1.6, 1.6, 1.0], 'H7': [1.0, 1.1, 1.2, 1.1]}
EINLEITUNG = 2.2; ANWEISUNG = 1.2                                                                                            # Sprechen: nach der Einleitung, danach zwischen den Teilen
LESEN = {'H1': 15, 'H2': 4, 'H3': 4, 'H4': 45, 'H5': 10, 'H6': 90, 'H7': 2}                                                  # Zeit zwischen Ansage und Text (H2, H3, H7: in der Prüfung nur eine kurze Pause)
NACH = {'H1': 20, 'H2': 180, 'H3': 150, 'H4': 45, 'H5': 180, 'H6': 90, 'H7': 20}
RAUSCHT = {'5H4-FrauSantoro': 14, '4S4-Beitrag': 12, '4S7-Frage': 12, '4S4-Frage': 12, '4S5-Frage': 10, '4S2-Frage': 10, '5S4-Beitrag': 9, '5H4-ProfHollmann': 8, '4H6-DrFalkner': 8, '5S3-Frage': 7, '4S3-Frage': 7, '4H5-ProfWallner_3': 6}   # gleichmäßiges Rauschen der Aufnahme mindern (dB)
LEISER = json.load(open('rauschen.json')) if os.path.exists('rauschen.json') else {}                                                 # dasselbe für alle anderen Tests (rauschen.py): Minderung und Rauschpegel
ROH = {}; FERTIG = {}; FAKTOR = {}; RAUSCH = {}; PLAN = {}


def art(k):
    k = re.sub(r'^\d+', '', k)
    if 'N-' in k: return 'N'
    if 'Beitrag' in k: return 'SB' + k[1]
    return 'F' if 'Frage' in k else k[:2]


def roh(k):
    if k not in ROH:
        x = ff(lies(f'roh/{k}.mp3'), 'highpass=f=65:p=2'); x = x * 10 ** ((-20 - lautheit.lufs(x)) / 20)
        if k in RAUSCHT:
            e = 20 * np.log10(np.sqrt((x[:len(x) // 882 * 882].reshape(-1, 882) ** 2).mean(1)) + 1e-7); nf = float(np.clip(np.percentile(e, 5), -75, -30)); x = ff(x, f'afftdn=nr={RAUSCHT[k]}:nf={nf:.0f}:tn=1:gs=6'); x = x * 10 ** ((-20 - lautheit.lufs(x)) / 20)
        elif k in LEISER: x = ff(x, f'afftdn=nr={LEISER[k][0]}:nf={min(-30, max(-75, LEISER[k][1])):.0f}:tn=1:gs=6'); x = x * 10 ** ((-20 - lautheit.lufs(x)) / 20)
        ROH[k] = x
    return ROH[k]


def ruhe(k, sek):
    """Pause mit dem leisen Grundrauschen derselben Aufnahme (damit verlängerte Pausen nicht wie abgeschnitten klingen)"""
    if k not in RAUSCH:
        F = []
        for r in [k] + [r for r in GRUPPE[gruppe(k)] if r != k]:   # ohne eigene Pausen: das Rauschen einer anderen Aufnahme derselben Person
            if F: break
            x = roh(r); q = M[r]; P = [(c, d) for _, c, d in q['satz']] + [(q['bis'][j], q['von'][j + 1]) for j in range(len(q['von']) - 1)]; P = [(c + 0.04, d - 0.04) for c, d in P if d - c > 0.17]
            for c, d in P: y = x[int(c * SR):int(d * SR)]; F += [y[a:a + 2048] for a in range(0, len(y) - 2048, 1024)]
        if F:
            F = sorted(F, key=lambda y: (y ** 2).sum())[:max(1, len(F) // 3)]; m = np.sqrt(np.mean([np.abs(np.fft.rfft(y * np.hanning(2048))) ** 2 for y in F], 0)); h = np.roll(np.fft.irfft(m), 1024) * np.hanning(2048); w = np.convolve(np.random.default_rng(5).standard_normal(3 * SR), h, 'valid')
            RAUSCH[k] = (w * np.sqrt(np.mean([(y ** 2).mean() for y in F]) / ((w ** 2).mean() + 1e-20))).astype(np.float32)
        else: RAUSCH[k] = still(2.9)
    n = int(round(sek * SR)); y = np.resize(RAUSCH[k], n).copy(); r = min(n // 2, SR * 6 // 1000)
    if r: y[:r] *= np.linspace(0, 1, r); y[n - r:] *= np.linspace(1, 0, r)
    return y


def leiseste(x, c, d):
    """leiseste Stelle einer Pause (dort wird verlängert oder gekürzt)"""
    n = SR // 100; q = 0.15 * (d - c) if d - c > 0.12 else 0.0; y = x[int((c + q) * SR):int((d - q) * SR) + 3 * n]; e = np.convolve((y[:len(y) // n * n].reshape(-1, n) ** 2).mean(1), np.ones(3) / 3, 'valid'); return c + q + (int(np.argmin(e)) + 1.5) * 0.01 if len(e) else (c + d) / 2


def rohteil(i, satz=0.0):
    """Ausschnitt der Aufnahme mit Satzpausen von mindestens `satz` Sekunden (höchstens 1,1 s)"""
    k, j = ORT[i]; q = M[k]; x = roh(k); v, b = q['von'][j], q['bis'][j]; lo = 0.0 if j == 0 else (q['bis'][j - 1] + v) / 2; hi = len(x) / SR if j == len(q['von']) - 1 else (b + q['von'][j + 1]) / 2
    a, e = max(lo, v - 0.07), min(hi, b + 0.22); y = x[int(a * SR):int(e * SR)].copy(); r = SR * 6 // 1000; out = []; p = 0
    for _, c, d in q['satz']:
        if not (v < c and d < b): continue
        l = d - c; m = int((leiseste(x, c, d) - a) * SR)
        if l < satz - 0.03: s = y[p:m].copy(); s[-r:] *= np.linspace(1, 0, r); out += [s, ruhe(k, satz - l)]; p = m; y[p:p + r] *= np.linspace(0, 1, r)
        elif l > 1.1: m = int(((c + d) / 2 - a) * SR); h = int((l - 1.1) / 2 * SR); s = y[p:m - h].copy(); s[-r:] *= np.linspace(1, 0, r); out.append(s); p = m + h; y[p:p + r] *= np.linspace(0, 1, r)
    y = np.concatenate(out + [y[p:]]); n = SR * 8 // 1000; y[:n] *= np.linspace(0, 1, n); n = SR * 90 // 1000; y[-n:] *= np.linspace(1, 0, n); return y


def faktor(k):
    """ein Tempo je Person: so weit verlangsamen, dass das Maß der Prüfung nicht überschritten wird"""
    g = gruppe(k)   # ein ersetzter Teil bekommt das Tempo der ganzen Aufnahme, Einzelaufnahmen einer Person bekommen dasselbe Tempo
    if g not in FAKTOR:
        t = art(k)
        if t == 'F':   # kurze Sätze der Gesprächspartner: ohne Satzpausen höchstens 300 Silben/min
            q = M[k]; w = [z for z in q['woerter'] if z[1] is not None]; v = silben(TEXT[S[k]['teile'][0]]) / (w[-1][2] - w[0][1] - sum(b - a for _, a, b in q['satz'])) * 60; f = min(MAXF, max(1.0, v / 300)); FAKTOR[g] = (f if f > 1.012 else 1.0, v)
        else:
            I = [i for r in GRUPPE[g] if not S[r].get('ersetzt') for i in S[r]['teile'] if ORT[i][0] == r]; L = [i for i in I if silben(TEXT[i]) >= 12] or I; d = sum(len(rohteil(i, SATZ[t])) / SR - 0.29 for i in L); v = sum(silben(TEXT[i]) for i in L) / d * 60; f = min(MAXF, max(1.0, v / ZIEL[t])); FAKTOR[g] = (f if f > 1.012 else 1.0, v)
    return FAKTOR[g]


laut = lautheit.lufs


def gleichlaut(x): x = ff(x * 10 ** ((-18.0 - laut(x)) / 20), 'acompressor=threshold=-18dB:ratio=2:attack=8:release=130:knee=6'); return x * 10 ** ((-16.0 - laut(x)) / 20)


def sprich(i):
    """eine Stelle: Satzpausen, Tempo, −16 LUFS"""
    if i not in FERTIG:
        k, j = ORT[i]; t = art(k); f, v = faktor(k); x = rohteil(i, SATZ.get(t, 0.0)); x = ff(x, f'atempo={1 / f:.5f}') if f > 1 else x; FERTIG[i] = gleichlaut(x)
        PLAN.setdefault(gruppe(k), []).append((len(FERTIG[i]) / SR, silben(TEXT[i]), len(TEXT[i].split())))
    return FERTIG[i]


def reihe(I, pausen, vorn=0.12, hinten=0.25):
    """Stellen mit Pausen dazwischen -> [(Kennung oder 'st', Samples)]"""
    L = [('st', still(vorn))]
    for q, i in enumerate(I): L += [(i, sprich(i))] + ([('st', still(pausen[q]))] if q < len(I) - 1 else [])
    return L + [('st', still(hinten))]


def zufall(name, n, von, bis): z = np.random.default_rng(sum(map(ord, name))); return [von + (bis - von) * float(z.random()) for _ in range(n)]


def schreibe(L, datei, titel, track):
    """MP3 schreiben, dabei jede Redestelle in der fertigen MP3 auf −16 LUFS bringen und Spitzen unter −2 dBTP halten -> [(Kennung, von, bis)], Lautheiten, Dauer"""
    G = {i: 0.6 for i, _ in L if i != 'st'}; grenze = 0.77; Z = []; p = 0
    for i, y in L:
        if i != 'st': Z.append((i, p / SR, (p + len(y)) / SR))
        p += len(y)
    for runde in range(7):
        x = np.concatenate([y if i == 'st' else y * 10 ** (G[i] / 20) for i, y in L]).astype(np.float32)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'aresample=176400,alimiter=limit={grenze:.4f}:level=false:attack=3:release=60,aresample=44100', '-c:a', 'libmp3lame', '-b:a', '128k', '-ac', '1',
                        '-metadata', f'title={titel}', '-metadata', 'artist=Sophia Deutsch Akademie', '-metadata', 'album=TestDaF Modelltest', '-metadata', f'track={track}', '-id3v2_version', '3', datei], input=x.tobytes(), check=True)
        z = lies(datei); W = {i: laut(z[int(u * SR):int(v * SR)]) for i, u, v in Z}; D = {i: -16.0 - w for i, w in W.items()}
        if max(map(abs, D.values())) >= 0.12 and runde < 5:
            for i, d in D.items(): G[i] += d
            continue
        zu = lufs(z)[1] + 2.0
        if zu < 0.05: break
        grenze *= 10 ** (-(zu + 0.15) / 20)
    return Z, W, len(z) / SR, lufs(z)


def bau(n):
    d = json.load(open(f'{APP}/digital-src/data/mt{n}.json', encoding='utf-8')); o = f'fertig/{n}'; os.makedirs(o, exist_ok=True); os.makedirs('fertig/ganz', exist_ok=True); E = {}; B = []
    nur = lambda vor: sorted((i for i in ORT if i.startswith(vor)), key=lambda i: int(re.search(r'_(\d+)$', i)[1]))
    def mach(name, L, titel): Z, W, dauer, (i_, spitze, _) = schreibe(L, f'{o}/{name}.mp3', f'TestDaF Modelltest {n} – {titel}', len(E) + 1); E[name] = dict(dauer=round(dauer, 2), stellen=[(i, round(u, 2), round(v, 2)) for i, u, v in Z]); B.append((name, dauer, i_, spitze, min(W.values()), max(W.values())))
    for t in d['hoeren']:
        h = t['id']; I = nur(f'{n}N{h}_'); assert len(I) == len(ANSAGE[h]) + 1, (h, len(I)); mach(f'N-{h}', reihe(I, ANSAGE[h]), f'Hören Aufgabe {h[1]}, Anweisung')
        I = nur(f'{n}{h}_'); assert len(I) == len(t['transkript']); w = zufall(f'{n}{h}', len(I) - 1, *(WECHSEL.get(h) or ABSATZ.get(h) or (1, 1))); mach(h, reihe(I, w, 0.15, 0.40), f'Hören Aufgabe {h[1]}')
    for t in d['sprechen']:
        s = t['id'].replace('SP', 'S'); I = nur(f'{n}N{s}_'); mach(f'N-{s}', reihe(I, [EINLEITUNG] + [ANWEISUNG] * (len(I) - 2), hinten=2.1 if s == 'S6' else 0.25), f'Sprechen Aufgabe {s[1]}, Anweisung')
        if t.get('beitrag'): I = nur(f'{n}{s}B_'); mach(f'{s}-B', reihe(I, zufall(f'{n}{s}', len(I) - 1, *ABSATZ['S6']), 0.15, 0.35), f'Sprechen Aufgabe {s[1]}, Beitrag')
        mach(f'{s}-F', reihe([f'{n}{s}F'], [], 0.10, 0.20), f'Sprechen Aufgabe {s[1]}, Frage')
    json.dump(E, open(f'fertig/zeiten{n}.json', 'w'), ensure_ascii=False, indent=0)
    for nm, dauer, i_, sp, lo, hi in B: print(f'{n} {nm:6s} {dauer:7.2f} s  ganze Datei {i_:6.1f} LUFS  Stellen {lo:.1f} bis {hi:.1f}  Spitze {sp:.1f} dBTP')
    # ganze Aufgabe wie in der Prüfung: Ansage, Lesezeit, Text einmal, Bearbeitungszeit
    for t in d['hoeren']:
        h = t['id']; L = [('st', still(0.30))]
        for name, danach in ((f'N-{h}', LESEN[h]), (h, NACH[h])):
            I = [i for i, _, _ in E[name]['stellen']]; w = ANSAGE[h] if name[0] == 'N' else zufall(f'{n}{h}', len(I) - 1, *(WECHSEL.get(h) or ABSATZ.get(h) or (1, 1)))
            for q, i in enumerate(I): L += [(i, sprich(i)), ('st', still(w[q] if q < len(I) - 1 else danach))]
        f = f'fertig/ganz/TestDaF Modelltest {n} Hören Aufgabe {h[1]}.mp3'; Z, W, dauer, (i_, sp, _) = schreibe(L, f, f'TestDaF Modelltest {n} – Hören Aufgabe {h[1]}', f'{h[1]}/7'); print(f'{os.path.basename(f)}  {int(dauer) // 60}:{int(dauer) % 60:02d}  Stellen {min(W.values()):.1f} bis {max(W.values()):.1f} LUFS  Spitze {sp:.1f} dBTP')


if __name__ == '__main__':
    for a in sys.argv[1:]: bau(int(a))
    for k, L in PLAN.items():
        if art(k) == 'F': continue
        q = GRUPPE[k][0]; d = sum(l - 0.29 for l, _, _ in L); f, v = faktor(q); print(f'{k:22s}{S[q]["stimme"][:24]:25s} vorher {v:3.0f}  Faktor {f:.3f}  jetzt {sum(s for _, s, _ in L) / d * 60:3.0f} Silben/min  {sum(w for _, _, w in L) / d * 60:3.0f} Wörter/min')
