"""Hören DTZ Modelltest 1–5 bauen: python3 bau.py 3 [4 5] [--nur 1]
sauber/<Kennung>.wav (Eleven v4) -> ../audioN/out/DTZ Modelltest N Hören Aufgabe K.mp3 (128 kbit/s, mono, 44,1 kHz, jede Stimme −16 LUFS) und zeiten/N.json.
Ablauf, Pausen, Trennton und Hintergrund wie in den offiziellen Übungsaufnahmen (../ref/audio_official/messung.md)."""
import json, os, re, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
import klang
from hoer import SR, ff, lies, lufs, silben, still
from lautheit import lufs as laut
from mit import pausen

S = {s['id']: s for s in json.load(open('segmente.json', encoding='utf-8'))}; M = json.load(open('messung.json', encoding='utf-8')); ORT = {}; TEXT = {}
for k, s in S.items():
    P = [re.sub(r'\[.*?\]\s*', '', p).strip() for p in s['t'].split('\n\n')]; assert len(P) == len(s['teile']), k
    for j, (i, p) in enumerate(zip(s['teile'], P)): ORT[i] = (k, j); TEXT[i] = p
SATZ = {'1': (0.72, 0.95), '2': (0.70, 0.90), '3': (0.48, 0.64), '4': (0.60, 0.80), 'm': (0.62, 0.78)}   # Mindestpause nach einem Satz (s), von … bis
KOMMA = {'1': 0.32, '2': 0.30, '3': 0.24, '4': 0.28, 'm': 0.28}                                          # Pausen an Kommas, wo schon eine ist, mindestens so lang
ZIEL = {'1': 225, '2': 240, '3': 250, '4': 250, 'm': 236}                                                 # höchstens so viele Silben/min mit Pausen
MAXF = 1.12
ZIFFERN = {'1_1_0', '2_1_0', '3_1_0', '5_1_0'}                                                                              # Telefonnummer: Pausen zwischen den Zifferngruppen
RUHIG = {'4_FrauLindner', '4_HerrBrückner', '5_HerrKaya', '5_ModeratorWetter', '3_ModeratorVerkehr', '4_ModeratorVerkehr', '3_ModeratorWetter', '4_ModeratorinWetter', '5_HerrSato', '3_Schlüsseldienst',
         '1_AnsageFonvia', '1_Paketshop', '1_FrauAhmadi', '1_ModeratorMeldung', '2_Lieferservice', '2_FrauWinter', '2_ModeratorinWetter'}   # stehen ohne Hintergrund und rauschen leise: Pausen sanft absenken
ROH = {}; FERTIG = {}; FAKTOR = {}; RAUSCH = {}; LUECKE = {}; PLAN = {}; STIMME = {}


def art(i): return 'A' if i[0] == 'A' else 'm' if i.endswith('mod') else i[2]


def roh(k):
    if k not in ROH: ROH[k] = lies(f'sauber/{k}.wav')
    return ROH[k]


def grenzen(k):
    """Anfang und Ende der Sprache je Teil, Stille am Rand der Aufnahme abgeschnitten"""
    q = M[k]; x = roh(k); n = SR // 100; e = 10 * np.log10((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12); g = np.percentile(e, 95) - 40; von, bis = list(q['von']), list(q['bis']); w = np.where(e > g)[0]
    von[0] = max(von[0], w[0] / 100); bis[-1] = min(bis[-1], (w[-1] + 1) / 100); return von, bis


def ruhe(k, sek):
    """Pause mit dem leisen Grundrauschen derselben Aufnahme"""
    if k not in RAUSCH:
        x = roh(k); q = M[k]; P = [(c, d) for _, c, d in q['satz']] + [(q['bis'][j], q['von'][j + 1]) for j in range(len(q['von']) - 1)]; P = [(c + 0.04, d - 0.04) for c, d in P if d - c > 0.17]; F = []
        for c, d in P: y = x[int(c * SR):int(d * SR)]; F += [y[a:a + 2048] for a in range(0, len(y) - 2048, 1024)]
        if F:
            F = sorted(F, key=lambda y: (y ** 2).sum())[:max(1, len(F) // 2)]; m = np.sqrt(np.mean([np.abs(np.fft.rfft(y * np.hanning(2048))) ** 2 for y in F], 0)); h = np.roll(np.fft.irfft(m), 1024) * np.hanning(2048); w = np.convolve(np.random.default_rng(5).standard_normal(3 * SR), h, 'valid')
            RAUSCH[k] = (w * np.sqrt(np.mean([(y ** 2).mean() for y in F]) / ((w ** 2).mean() + 1e-20))).astype(np.float32)
        else: RAUSCH[k] = still(2.9)
    n = int(round(sek * SR)); y = np.resize(RAUSCH[k], n).copy(); r = min(n // 2, SR * 6 // 1000); y[:r] *= np.linspace(0, 1, r); y[n - r:] *= np.linspace(1, 0, r); return y


def leiseste(x, c, d):
    n = SR // 100; q = 0.15 * (d - c) if d - c > 0.12 else 0.0; y = x[int((c + q) * SR):int((d - q) * SR) + 3 * n]; e = np.convolve((y[:len(y) // n * n].reshape(-1, n) ** 2).mean(1), np.ones(3) / 3, 'valid'); return c + q + (int(np.argmin(e)) + 1.5) * 0.01 if len(e) else (c + d) / 2


def luecken(i):
    """Pausen der Stelle i: [(von, bis, Mindestlänge)] – Satzenden, Kommas (nur wo wirklich eine Pause ist), Zifferngruppen"""
    if i in LUECKE: return LUECKE[i]
    k, j = ORT[i]; q = M[k]; x = roh(k); V, B = grenzen(k); v, b = V[j], B[j]; t = art(i); z = np.random.default_rng(sum(map(ord, i)) * 7 + 1); R = []
    G = [(c, d) for _, c, d in q['satz'] if v < c and d < b]
    for m, (c, d) in enumerate(G):
        if t == 'A': w = (1.2 if i in ('A_a1', 'A_h') else 2.2) if m == 0 and i[:3] in ('A_a', 'A_h') else float(z.uniform(1.0, 1.25)) if i[:3] in ('A_a', 'A_h') else 0.62
        else: w = float(z.uniform(*SATZ[t]))
        R.append((c, d, w))
    if t != 'A':
        W = [w for w in q['woerter'] if w[1] is not None]
        for (a, s1, e1), (b_, s2, e2) in zip(W, W[1:]):
            if not (v - 0.05 <= s1 and e2 <= b + 0.15) or not re.search(r'[,:–]$', a) and b_ != '–': continue
            if e1 - s1 > 3: continue
            c, d = pausen(x, [(s1 + 0.1, s2 + 0.05)])[0]
            if d - c >= 0.07 and not any(c < d2 and c2 < d for c2, d2, _ in R): R.append((c, d, KOMMA[t]))
        if i in ZIFFERN:
            zahl = set('null eins zwei drei vier fünf sechs sieben acht neun'.split()); L = [[]]   # längste Folge einzelner Ziffern
            for w in W:
                if w[0].strip('.,').lower() in zahl: L[-1].append(w)
                elif L[-1]: L.append([])
            L = max(L, key=len); assert len(L) >= 7, (i, L); s1, e1 = min(w[1] for w in L), max(w[2] for w in L); n = SR // 200; y = x[int(s1 * SR):int(e1 * SR)]; e = 10 * np.log10((y[:len(y) // n * n].reshape(-1, n) ** 2).mean(1) + 1e-12); leise = e < np.percentile(e, 95) - 26; Z = []; p = 0
            while p < len(e):
                if leise[p]:
                    r = p
                    while r < len(e) and leise[r]: r += 1
                    if p > 20 and r < len(e) - 20: Z.append((r - p, s1 + p / 200, s1 + r / 200))
                    p = r
                p += 1
            Z = sorted(Z, reverse=True)[:2]; R += [(c, d, 0.42) for _, c, d in Z if not any(c < d2 and c2 < d for c2, d2, _ in R)]; print('   Zifferngruppen', i, [(round(c, 2), round(d - c, 2)) for _, c, d in Z])
    LUECKE[i] = sorted(R); return LUECKE[i]


def rohteil(i):
    """Ausschnitt der Aufnahme mit Mindestpausen (höchstens 1,1 s, bei den Ansagen der Sprecherin länger)"""
    k, j = ORT[i]; x = roh(k); V, B = grenzen(k); v, b = V[j], B[j]; lo = 0.0 if j == 0 else (B[j - 1] + v) / 2; hi = len(x) / SR if j == len(V) - 1 else (b + V[j + 1]) / 2
    a, e = max(lo, v - 0.06), min(hi, b + 0.20); y = x[int(a * SR):int(e * SR)].copy(); r = SR * 6 // 1000; out = []; p = 0
    for c, d, w in luecken(i):
        l = d - c; m = int((leiseste(x, c, d) - a) * SR)
        if l < w - 0.03: s = y[p:m].copy(); s[-r:] *= np.linspace(1, 0, r); out += [s, ruhe(k, w - l)]; p = m; y[p:p + r] *= np.linspace(0, 1, r)
        elif l > max(1.1, w + 0.2): h = int((l - max(1.0, w)) / 2 * SR); m = int(((c + d) / 2 - a) * SR); s = y[p:m - h].copy(); s[-r:] *= np.linspace(1, 0, r); out.append(s); p = m + h; y[p:p + r] *= np.linspace(0, 1, r)
    y = np.concatenate(out + [y[p:]]); n = SR * 8 // 1000; y[:n] *= np.linspace(0, 1, n); n = SR * 90 // 1000; y[-n:] *= np.linspace(1, 0, n); return y


def faktor(k):
    """ein Tempo je Aufnahme"""
    if k not in FAKTOR:
        I = S[k]['teile']; t = art(I[0])
        if t == 'A': FAKTOR[k] = (1.0, 0)
        else:
            L = [i for i in I if silben(TEXT[i]) >= 12] or I; d = sum(len(rohteil(i)) / SR - 0.26 for i in L); v = sum(silben(TEXT[i]) for i in L) / d * 60; f = min(MAXF, max(1.0, v / ZIEL[t])); FAKTOR[k] = (f if f > 1.012 else 1.0, v)
    return FAKTOR[k]


def gleichlaut(x, vor='', ruhig=False):
    x = ff(x, vor) if vor else x; x = ff(x * 10 ** ((-18.0 - laut(x)) / 20), 'acompressor=threshold=-18dB:ratio=2:attack=8:release=130:knee=6'); x = x * 10 ** ((-16.0 - laut(x)) / 20)
    if ruhig: x = ff(x, 'agate=threshold=0.0112:ratio=2.5:range=0.18:attack=5:release=170:knee=4:detection=rms'); x = x * 10 ** ((-16.0 - laut(x)) / 20)
    return x


def sprich(i, vor=''):
    """eine Stelle: Pausen, Tempo, Klangweg, −16 LUFS"""
    if i not in FERTIG:
        k, _ = ORT[i]; f, v = faktor(k); x = rohteil(i); x = ff(x, f'atempo={1 / f:.5f}') if f > 1 else x; FERTIG[i] = gleichlaut(x, vor, k in RUHIG); PLAN.setdefault(k, []).append((i, len(FERTIG[i]) / SR, silben(TEXT[i]), len(TEXT[i].split())))
    return FERTIG[i]


def finde(y, s, um):
    """Lage der Stimme im Baustein bestätigen"""
    return um


def text(n, k):
    """fertige Szene k (z. B. '3_1_3', '3_3_10'): (Name, Samples), Lage der Stimmen in STIMME"""
    a = klang.SZENE[k]; W = []
    if k[2] == '3':
        I = sorted(i for i in ORT if i.startswith(k + '_')); z = np.random.default_rng(sum(map(ord, k)) * 13 + n); X = []; p = 0; tel = a[0] == 'telefon'
        for q, i in enumerate(I):
            s = sprich(i, (klang.GEGEN if ORT[i][0] == a[1] else klang.NAH) if tel else klang.NAH); W.append((i, p, p + len(s))); X.append(s); p += len(s)
            if q < len(I) - 1: g = still(float(z.uniform(0.38, 0.62) if tel else z.uniform(0.26, 0.52))); X.append(g); p += len(g)
        s = np.concatenate(X)
    else:
        s = sprich(k, {'anruf': klang.TELEFON, 'ab': klang.TELEFON, 'ort': klang.LAUTSPRECHER, 'jingle': klang.RADIO, 'bett': klang.RADIO, 'talk': klang.RADIO, 'platz': klang.NAH}[a[0]]); W = [(k, 0, len(s))]
    y, o = klang.szene(k, s); STIMME[k] = [(i, (u + o) / SR, (v + o) / SR) for i, u, v in W]; return (k, y)


def ansage(i): return (i, sprich(i))


def ablauf(N, nur=None):
    """Reihenfolge der vier Dateien. ('st', Sekunden) = Stille, ('ton', …) = Trennton. Lesezeiten schwanken wie im Original leicht."""
    st = lambda s: ('st', s); z = np.random.default_rng(N * 101); r = lambda a, b: st(round(float(z.uniform(a, b)), 2)); G = ('ton', klang.ton()); T = {}
    if nur in (None, 1):
        L = [st(0.8), ansage(f'A_t{N}'), st(3.0), ansage('A_h'), st(2.6), ansage('A_a1'), st(1.5), ansage('A_b'), st(10.9), text(N, f'{N}_1_0'), st(12.0), G, st(1.24)]
        for j in (1, 2, 3, 4): L += [ansage(f'A_n{j}'), r(10.1, 10.8), text(N, f'{N}_1_{j}'), r(10.2, 11.3), G, st(1.24)]
        T[1] = L + [ansage('A_e1'), st(1.0)]
    if nur in (None, 2):
        L = [st(0.8), ansage('A_a2'), st(2.3)]
        for j in (5, 6, 7, 8, 9): L += [ansage(f'A_n{j}'), r(10.4, 10.6), text(N, f'{N}_2_{j}'), r(10.3, 10.9), G, st(1.26)]
        T[2] = L + [ansage('A_e2'), st(1.0)]
    if nur in (None, 3):
        L = [st(0.8), ansage('A_a3'), st(2.3), ansage('A_b'), st(10.8), text(N, f'{N}_3_b'), st(10.9), G, st(1.28)]
        for j in (10, 12, 14, 16): L += [ansage(f'A_n{j}'), r(10.6, 11.4), text(N, f'{N}_3_{j}'), r(10.8, 12.2), G, st(1.28)]
        T[3] = L + [ansage('A_e3'), st(1.0)]
    if nur in (None, 4):
        L = [st(0.8), ansage('A_a4'), st(60.2), G, st(1.0), text(N, f'{N}_4_mod'), st(1.7), ansage('A_b'), st(1.5), text(N, f'{N}_4_b'), st(10.2), G, st(1.44)]
        for j in (18, 19, 20): L += [ansage(f'A_n{j}'), r(2.1, 2.3), text(N, f'{N}_4_{j}'), st(10.0), G, st(1.44)]
        T[4] = L + [ansage('A_e4'), st(1.0)]
    return T


def bau(N, nur=None):
    aus = f"../audio{'' if N == 1 else N}/out"; os.makedirs(aus, exist_ok=True); os.makedirs('zeiten', exist_ok=True); F = f'zeiten/{N}.json'; Z = json.load(open(F)) if os.path.exists(F) else {}
    for t, T in ablauf(N, nur).items():
        X = []; p = 0; L = []; o = f'{aus}/DTZ Modelltest {N} Hören Aufgabe {t}.mp3'
        for nm, a in T:
            y = still(a) if nm == 'st' else a; s_ = STIMME.get(nm, [] if nm in ('st', 'ton') else [(nm, 0.0, len(y) / SR)]); L.append((nm, p / SR, (p + len(y)) / SR, [(i, p / SR + u, p / SR + v) for i, u, v in s_])); X.append(y); p += len(y)
        G = {i: 0.6 for _, _, _, s_ in L for i, _, _ in s_}; Z[str(t)] = L; grenze = 0.77

        def pegeln(nm, y):
            """Verstärkung je Stelle, in den Pausen dazwischen gleitend"""
            if nm == 'ton': return y * 10 ** (0.6 / 20)
            s_ = STIMME.get(nm)
            if not s_: return y * 10 ** (G[nm] / 20)
            return y * 10 ** (np.interp(np.arange(len(y)), [t_ * SR for _, u, v in s_ for t_ in (u, v)], [G[i] for i, _, _ in s_ for _ in (0, 1)]) / 20)
        for runde in range(6):   # jede Ansage und jeder Text in der fertigen MP3 = −16 LUFS (Maßstab ist die Stimme), Spitzen unter −2 dBTP
            x = np.concatenate([y if nm == 'st' else pegeln(nm, y) for (nm, _), y in zip(T, X)]).astype(np.float32)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'aresample=176400,alimiter=limit={grenze:.4f}:level=false:attack=3:release=60,aresample=44100', '-c:a', 'libmp3lame', '-b:a', '128k', '-ac', '1', '-ar', '44100',
                            '-metadata', f'title=DTZ Modelltest {N} – Hören Aufgabe {t}', '-metadata', 'artist=Sophia Deutsch Akademie', '-metadata', f'album=DTZ Modelltest {N}', '-metadata', f'track={t}/4', '-id3v2_version', '3', o], input=x.tobytes(), check=True)
            z = lies(o); W = {}
            for _, _, _, s_ in L:
                for i, u, v in s_: W.setdefault(i, []).append((i, laut(z[int(u * SR):int(v * SR)])))
            D = {i: -16.0 - float(np.mean([w for _, w in v])) for i, v in W.items()}
            if max(map(abs, D.values())) >= 0.15 and runde < 4:
                for i, d in D.items(): G[i] += d
                continue
            zu = lufs(z)[1] + 2.0
            if zu < 0.05: break
            grenze *= 10 ** (-(zu + 0.15) / 20)
        i, spitze, _ = lufs(z); d = round(len(z) / SR); V = [w for v in W.values() for w in v]; lo, hi = min(V, key=lambda w: w[1]), max(V, key=lambda w: w[1])
        print(o, f'{d // 60}:{d % 60:02d}', f'Stellen {lo[1]:.1f} ({lo[0]}) bis {hi[1]:.1f} ({hi[0]}) LUFS; ganze Datei {i}, Spitze {spitze} dBTP', flush=True)
    json.dump(Z, open(F, 'w'), ensure_ascii=False)


if __name__ == '__main__':
    A = sys.argv[1:]; nur = int(A[A.index('--nur') + 1]) if '--nur' in A else None; A = [a for i, a in enumerate(A) if a in '12345' and (i == 0 or A[i - 1] != '--nur')]
    for a in A: bau(int(a), nur)
    print('Abstand Stimme–Hintergrund in dB (vorher | darunter Mitte | darunter lauteste 3 %):')
    for k, n, a, b, c in klang.BERICHT: print(f'  {k:9s}{n:17s}{a!s:>6} | {b!s:>6} | {c!s:>6}')
    for k, L in PLAN.items():
        if k[0] == 'A': continue
        d = sum(l - 0.26 for _, l, _, _ in L); f, v = FAKTOR[k]; print(f'{k:27s}{S[k]["stimme"][:22]:23s} mit Pausen {v:3.0f}, Faktor {f:.3f}, jetzt {sum(s for _, _, s, _ in L) / d * 60:3.0f} Silben/min, {sum(w for _, _, _, w in L) / d * 60:3.0f} Wörter/min, {d:5.1f} s')
