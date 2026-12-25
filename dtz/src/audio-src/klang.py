"""Klang der Szenen, DTZ Modelltest 1–5. Maßstab sind die offiziellen g.a.s.t.-Übungsaufnahmen (ref/audio_official/messung.md):

Sprecherin trocken. Anrufbeantworter: nur Piepton, kein Raum. Telefonansage: Tastentöne und Freizeichen davor, darunter nichts.
Lautsprecher: Ort und Gong 1,9–2,7 s davor, unter der Stimme rund 25 dB leiser, danach ausklingend. Radio: Musik davor, Stimme trocken;
nur Tipp und Werbung mit leisem Bett. Gespräche: Ort davor hörbar, darunter rund 30 dB leiser. Aussagen: Straße/Platz, darunter rund 23 dB leiser.
BERICHT sammelt den gemessenen Abstand Stimme–Hintergrund (vorher, unter der Stimme Mitte, unter der Stimme lauteste 3 %)."""
import numpy as np
from scipy.signal import fftconvolve
from hoer import SR, ff, lies, still
from lautheit import lufs

TELEFON = 'highpass=f=230:p=2,highpass=f=180:p=2,lowpass=f=5200:p=2,equalizer=f=1800:t=q:w=1.0:g=2,acompressor=threshold=-20dB:ratio=2:attack=8:release=120:makeup=1.3'   # so matt wie in der Übungsaufnahme, kein enges Telefonband
GEGEN = 'highpass=f=300:p=2,highpass=f=220:p=2,lowpass=f=3900:p=2,equalizer=f=1700:t=q:w=1.0:g=2.5,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=1.3'   # der andere am Telefon
LAUTSPRECHER = 'highpass=f=140:p=2,lowpass=f=8500:p=2,equalizer=f=2500:t=q:w=1.1:g=2,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120:makeup=1.3'
RADIO = 'highpass=f=75:p=2,acompressor=threshold=-22dB:ratio=2.5:attack=5:release=90:makeup=1.5,equalizer=f=3400:t=q:w=1.2:g=1.5'
NAH = 'highpass=f=80:p=2'
BERICHT = []

# Szene je Stelle.  anruf(Ziffern) · ab(Tonhöhe) · ort(Geräusch, Nachhall (s, dB), Gong) · jingle(Name) · bett(Name) · raum(Geräusch, Nachhall) · telefon(wer am anderen Ende) · talk(Name) · platz(Geräusch)
SZENE = {
 '1_1_0': ('anruf', '06990009120'), '1_1_1': ('ab', 1050), '1_1_2': ('ab', 1320), '1_1_3': ('ort', 'reisebus', None, 'klick'), '1_1_4': ('ab', 900),
 '1_2_5': ('bett', 'b1tipp'), '1_2_6': ('jingle', 'j1meldung'), '1_2_7': ('jingle', 'j1warnung'), '1_2_8': ('jingle', 'j1baeder'), '1_2_9': ('bett', 'b1werbung'),
 '1_3_b': ('raum', 'schuhladen', (0.35, -21)), '1_3_10': ('raum', 'leerwohnung', (0.7, -15)), '1_3_12': ('raum', 'werkhalle', (0.5, -18)), '1_3_14': ('telefon', '1_Praxis'), '1_3_16': ('raum', 'bank', (0.4, -20)),
 '1_4_mod': ('talk', 't1talk'), '1_4_b': ('platz', 'fussgaenger'), '1_4_18': ('platz', 'innenhof'), '1_4_19': ('platz', 'uferweg'), '1_4_20': ('platz', 'wohnstrasse'),
 '2_1_0': ('anruf', '04066969250'), '2_1_1': ('ab', 1150), '2_1_2': ('ort', 'bahnsteig', (1.0, -18), 'bahnhof'), '2_1_3': ('ab', 880), '2_1_4': ('ort', 'supermarkt', (0.7, -20), 'markt'),
 '2_2_5': ('jingle', 'j2verkehr'), '2_2_6': ('jingle', 'j2wetter'), '2_2_7': ('bett', 'b2tipp'), '2_2_8': ('bett', 'b2werbung'), '2_2_9': ('jingle', 'j2news'),
 '2_3_b': ('raum', 'baeckerei', (0.35, -21)), '2_3_10': ('raum', 'restaurant', (0.45, -20)), '2_3_12': ('raum', 'amt', (0.45, -19)), '2_3_14': ('telefon', '2_FrauYldz'), '2_3_16': ('raum', 'getraenkemarkt', (0.6, -19)),
 '2_4_mod': ('talk', 't2talk'), '2_4_b': ('platz', 'einkaufsstrasse'), '2_4_18': ('platz', 'stadtpark'), '2_4_19': ('platz', 'bahnhofplatz'), '2_4_20': ('platz', 'strassencafe'),
 '3_1_0': ('anruf', '02214710122'), '3_1_1': ('ab', 1000), '3_1_2': ('ab', 1380), '3_1_3': ('ort', 'moebelhaus', (0.8, -19), 'drei'), '3_1_4': ('ort', 'zoo', None, 'zwei'),
 '3_2_5': ('bett', 'b3tipp'), '3_2_6': ('jingle', 'j3verkehr'), '3_2_7': ('jingle', 'j3news'), '3_2_8': ('jingle', 'j3wetter'), '3_2_9': ('bett', 'b3werbung'),
 '3_3_b': ('raum', 'friseur', (0.35, -21)), '3_3_10': ('raum', 'leerwohnung', (0.7, -15)), '3_3_12': ('raum', 'pausenraum', (0.35, -20)), '3_3_14': ('raum', 'reinigung', (0.35, -21)), '3_3_16': ('telefon', '3_Schlüsseldienst'),
 '3_4_mod': ('talk', 't3talk'), '3_4_b': ('platz', 'wohnstrasse'), '3_4_18': ('platz', 'stadtpark'), '3_4_19': ('platz', 'fussgaenger'), '3_4_20': ('platz', 'brunnenplatz'),
 '4_1_0': ('anruf', '08999998150'), '4_1_1': ('ab', 850), '4_1_2': ('ort', 'flughafen', (1.2, -17), 'flug'), '4_1_3': ('ab', 1200), '4_1_4': ('ort', 'baumarkt', (0.9, -18), 'tief'),
 '4_2_5': ('jingle', 'j4wetter'), '4_2_6': ('jingle', 'j4verkehr'), '4_2_7': ('jingle', 'j4news'), '4_2_8': ('bett', 'b4tipp'), '4_2_9': ('bett', 'b4werbung'),
 '4_3_b': ('raum', 'blumenladen', (0.35, -21)), '4_3_10': ('raum', 'praxisempfang', (0.35, -20)), '4_3_12': ('raum', 'buero', (0.35, -21)), '4_3_14': ('telefon', '4_HerrFuchs'), '4_3_16': ('raum', 'autovermietung', (0.4, -20)),
 '4_4_mod': ('talk', 't4talk'), '4_4_b': ('platz', 'bahnhofplatz'), '4_4_18': ('platz', 'strassencafe'), '4_4_19': ('platz', 'haltestelle'), '4_4_20': ('platz', 'innenhof'),
 '5_1_0': ('anruf', '04066969140'), '5_1_1': ('ab', 1100), '5_1_2': ('ort', 'weihnachtsmarkt', None, 'glocken'), '5_1_3': ('ab', 940), '5_1_4': ('ort', 'parkhaus', (1.4, -16), 'zwei2'),
 '5_2_5': ('jingle', 'j5wetter'), '5_2_6': ('jingle', 'j5news'), '5_2_7': ('bett', 'b5werbung'), '5_2_8': ('jingle', 'j5polizei'), '5_2_9': ('bett', 'b5tipp'),
 '5_3_b': ('raum', 'eisdiele', (0.35, -21)), '5_3_10': ('raum', 'amt', (0.45, -19)), '5_3_12': ('raum', 'waschkeller', (0.8, -16)), '5_3_14': ('telefon', '5_FrauArndt'), '5_3_16': ('raum', 'touristinfo', (0.35, -20)),
 '5_4_mod': ('talk', 't5talk'), '5_4_b': ('platz', 'hafen'), '5_4_18': ('platz', 'einkaufsstrasse'), '5_4_19': ('platz', 'wochenmarkt'), '5_4_20': ('platz', 'uferweg'),
}
GONG = {'drei': ((783.99, 659.26, 523.25), 0.42, 0.75), 'zwei': ((659.26, 523.25), 0.55, 0.75), 'flug': ((587.33, 739.99, 880.0), 0.34, 0.7), 'tief': ((523.25, 392.0), 0.50, 0.7), 'glocken': ((880.0, 1108.73, 1318.51, 1108.73), 0.30, 0.8), 'zwei2': ((698.46, 880.0), 0.45, 0.7), 'bahnhof': ((523.25, 659.26, 783.99), 0.36, 0.7), 'markt': ((587.33, 493.88), 0.50, 0.7)}   # 'klick' = Mikrofon wird eingeschaltet, kein Gong
JINGLE = {'j3verkehr': (0.0, 3.55), 'j3news': (0.0, 2.20), 'j3wetter': (0.22, 2.40), 'j4wetter': (0.0, 2.70), 'j4verkehr': (0.0, 2.75), 'j4news': (0.0, 2.85), 'j5wetter': (0.0, 2.0), 'j5news': (0.0, 4.50), 'j5polizei': (0.0, 2.40),
          'j1meldung': (0.0, 2.55), 'j1warnung': (0.2, 2.75), 'j1baeder': (0.08, 2.35), 'j2verkehr': (0.0, 2.95), 'j2wetter': (0.0, 2.65), 'j2news': (0.0, 3.25)}   # (Anfang, Einsatz der Stimme danach) in Sekunden
TALK = {'t3talk': (0.0, 5.6, 1.1), 't4talk': (1.45, 7.6, 0), 't5talk': (0.45, 8.9, 0), 't1talk': (0.22, 8.2, 1.0), 't2talk': (0.2, 8.5, 0)}   # (Anfang, Einsatz der Stimme danach, Ausblende vor der Stimme)


def szene(k, s, saat=None):
    """Baustein für Stelle k aus der Stimme s (−16 LUFS): (Samples, Anfang der Stimme in Samples)"""
    a = SZENE[k]; art = a[0]
    if art == 'anruf': return anruf(k, s, a[1])
    if art == 'ab':
        v = np.concatenate([sinus(a[1], 0.4, -27), still(0.7)]); BERICHT.append((k, 'Piepton', 11, None, None)); return np.concatenate([v, s, still(0.1)]), len(v)
    if art == 'ort':
        _, ort, nach, g = a; s = hall(s, *nach) if nach else s
        if g == 'klick': z, o = unter(k, s, ort, 25, 13, 18, 2.1, 1.8); return davor(z, klick(-27), 2.1 - 0.55), o
        T = GONG[g]; y = gong(*T, -26.5); vor = max(2.1, 0.40 + T[1] * (len(T[0]) - 1) + 1.05); z, o = unter(k, s, ort, 25, 13, 18, vor, 1.8); return davor(z, y, 0.40), o
    if art == 'jingle': return jingle(k, s, a[1])
    if art == 'bett': return bett(k, s, a[1])
    if art == 'raum': return unter(k, hall(s, *a[2]), a[1], 30, 20, 24, 1.7, 1.2)
    if art == 'telefon':
        v = np.concatenate([sinus(425, 1.0, -30), still(1.3), klick(-30), still(0.35)]); BERICHT.append((k, 'Freizeichen', 14, None, None)); return np.concatenate([v, s, still(0.35), klick(-30), still(0.1)]), len(v)
    if art == 'talk': return talk(k, s, a[1])
    if art == 'platz': return unter(k, s, a[1], 23, 17, 21, 1.5, 1.5)
    raise ValueError(k)


# --- Werkzeug -----------------------------------------------------------------
def db(q): return 10 ** (q / 20)
def auf(x, ziel): return x * db(ziel - lufs(x))


def pegel(x, s=0.05):
    n = int(s * SR); m = len(x) // n; return 10 * np.log10((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-12)


def stimme(s):
    """Sprechpegel: Mittel der lauten Stellen (dB)"""
    p = pegel(s); return float(p[p > np.percentile(p, 95) - 20].mean())


def rampe(x, ein, aus):
    x = x.copy(); a, b = int(ein * SR), int(aus * SR)
    if a: x[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b: x[-b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return x


def kurve(n, *p): return db(np.interp(np.arange(n) / SR, [q[0] for q in p], [q[1] for q in p])).astype(np.float32)


# --- Signale (gerechnet) ---------------------------------------------------------
def sinus(f, s, ziel):
    t = np.arange(int(s * SR)) / SR; return rampe(np.sin(2 * np.pi * f * t).astype(np.float32) * db(ziel + 3), 0.008, 0.012)


def klick(ziel=-27):
    z = np.random.default_rng(7); x = np.zeros(int(0.16 * SR), np.float32)
    for t, g in ((0.005, 1.0), (0.062, 0.55)):
        i = int(t * SR); k = int(0.03 * SR); x[i:i + k] += g * z.standard_normal(k).astype(np.float32) * np.exp(-np.arange(k) / (0.005 * SR))
    x = ff(x, 'highpass=f=290:p=2,lowpass=f=1800:p=2'); return x * db(ziel) / np.abs(x).max() * 1.4


TASTE = {q: (r, c) for r, z in ((697, '123'), (770, '456'), (852, '789'), (941, '*0#')) for q, c in zip(z, (1209, 1336, 1477))}
def taste(q, ziel):
    t = np.arange(int(0.13 * SR)) / SR; r, c = TASTE[q]; return rampe((np.sin(2 * np.pi * r * t) + np.sin(2 * np.pi * c * t)).astype(np.float32) * db(ziel), 0.005, 0.008)


def anruf(k, s, ziffern):
    """Beispielansage am Telefon: Nummer tippen, Freizeichen, Abheben, dann die Ansage (rund 7 s davor)"""
    z = np.random.default_rng(int(ziffern[-3:])); v = [still(0.1)]
    for i, q in enumerate(ziffern): v += [taste(q, -31), still(float(z.uniform(0.09, 0.17)) + (0.22 if i in (3, 7) else 0))]
    v = np.concatenate(v + [still(0.75), sinus(425, 1.0, -30), still(1.5), klick(-30), still(0.45)]); BERICHT.append((k, 'Tastentöne', 14, None, None)); return np.concatenate([v, s, still(0.1)]), len(v)


def glocke(f, s, d):
    t = np.arange(int(s * SR)) / SR
    y = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / (d * q)) for r, a, q in ((1, 1, 1), (2, 0.35, 0.6), (3.01, 0.12, 0.35), (4.2, 0.05, 0.2)))
    k = int(0.004 * SR); y[:k] *= np.linspace(0, 1, k); return y.astype(np.float32)


def gong(toene, abstand, d, ziel, ende=0.9):
    n = int((abstand * (len(toene) - 1) + ende + d) * SR); y = np.zeros(n, np.float32)
    for i, f in enumerate(toene): a = int(i * abstand * SR); g = glocke(f, (n - a) / SR, d); y[a:a + len(g)] += g[:n - a]
    return auf(rampe(y, 0, 0.35), ziel)


def ton(ziel=-22.5):
    """Trennton zwischen den Aufgaben: 2,2 s, zwei steigende Töne, dann ein ruhiger Schlussklang"""
    n = int(2.2 * SR); y = np.zeros(n, np.float32)
    for t, L, g, d in ((0.0, (587.33,), 0.9, 0.55), (0.5, (880.0,), 0.8, 0.55), (0.92, (220.0, 659.26, 880.0), 0.45, 0.7), (1.32, (440.0,), 0.5, 0.45)):
        a = int(t * SR)
        for f in L: q = glocke(f, (n - a) / SR, d); y[a:a + len(q)] += g * q[:n - a]
    return auf(rampe(y, 0, 0.45), ziel)


def davor(y, signal, bei):
    z = y.copy(); i = int(bei * SR); q = signal[:len(z) - i]; z[i:i + len(q)] += q; return z


# --- Hintergrund ----------------------------------------------------------------
FERTIG = {}; ORIGINAL = {}
FAHRT = {'waschkeller', 'reisebus'}   # gleichmäßig: läuft als Schleife durch
MEHR = {'weihnachtsmarkt': (3.3, 7.9), 'strassencafe': (3.7, 8.9), 'wochenmarkt': (4.1, 9.3), 'moebelhaus': (5.3,), 'fussgaenger': (4.7,), 'touristinfo': (6.1,), 'baumarkt': (6.7,), 'bahnsteig': (5.3,), 'supermarkt': (6.1,)}   # Gemurmel mit sich selbst versetzt überlagern, damit kein Wort zu verstehen ist


def grund(name):
    """Geräusch als nahtlose Schleife, leicht verdichtet, −30 LUFS"""
    if name not in FERTIG:
        x = ff(lies(f'klang/{name}.mp3'), 'highpass=f=80:p=2')
        for t in MEHR.get(name, ()): x = x + 0.85 * np.roll(ORIGINAL.setdefault(name, x), int(t * SR))
        x = ff(auf(x, -30), 'acompressor=threshold=-37dB:ratio=3:attack=3:release=220:knee=6')
        k = int(0.15 * SR); y = x[:-k].copy(); w = np.linspace(0, np.pi / 2, k); y[:k] = y[:k] * np.sin(w) + x[-k:] * np.cos(w); FERTIG[name] = auf(y, -30)
    return FERTIG[name]


def raum(name, n, saat):
    """n Samples Hintergrund aus 6–11 s langen Stücken mit weicher Blende, damit sich nichts im Takt wiederholt"""
    x = grund(name); L = len(x); z = np.random.default_rng(saat)
    if name in FAHRT: return np.resize(np.roll(x, -int(z.uniform(0, L))), n)
    p = pegel(x, 0.05); hart = p > np.median(p) + 13; k = int(1.0 * SR); y = np.zeros(n + 12 * SR, np.float32); q = 0; zuletzt = None; w = np.linspace(0, np.pi / 2, k)
    while q < n:
        best = None
        for _ in range(60):
            d = int(z.uniform(6, 11) * SR); a = int(z.uniform(0, L)); i = (np.arange(a, a + d, int(0.05 * SR)) % L) // int(0.05 * SR); h = hart[np.minimum(i, len(hart) - 1)]
            strafe = 3.0 * h.mean() * len(h) / 20 + 5.0 * (h[:20].any() or h[-20:].any()); fern = 0 if zuletzt is None else max(0, 1 - min((a - zuletzt) % L, (zuletzt - a) % L) / (4 * SR))
            if best is None or strafe + fern < best[0]: best = (strafe + fern, a, d)
        _, a, d = best; s = np.take(x, np.arange(a, a + d) % L).copy(); s[:k] *= np.sin(w) if q else 1; s[-k:] *= np.cos(w); y[q:q + d] += s[:len(y) - q]; q += d - k; zuletzt = a
    return y[:n]


def deckel(b, grenze):
    """Laute Einzelgeräusche unter der Grenze (dB je Sample) halten."""
    k = int(0.02 * SR); p = pegel(b, 0.02); g = np.minimum(0, grenze[:len(p) * k:k] - p); g = np.minimum(g, np.minimum(np.roll(g, 1), np.roll(g, -1)))
    g = np.convolve(np.pad(g, 2, 'edge'), np.hanning(7)[1:-1] / np.hanning(7).sum(), 'valid'); return b * db(np.interp(np.arange(len(b)), np.arange(len(g)) * k + k / 2, g))


def saat(k): return sum(ord(c) * 31 ** i for i, c in enumerate(k)) % 99991


def unter(k, s, name, darunter, davor_, danach, vor, nach):
    """Stimme mit Ort: `darunter`/`davor_`/`danach` = so viele dB leiser als die Stimme während, vor und nach dem Sprechen"""
    a, e = int(vor * SR), int(vor * SR) + len(s); n = e + int(nach * SR); st = stimme(s); x = raum(name, n, saat(k)); m = float(np.median(pegel(x)))
    t0, t1, T = a / SR, e / SR, n / SR; K = [(0, -davor_), (t0 - 0.45, -davor_), (t0 + 0.15, -darunter), (t1 - 0.25, -darunter), (t1 + 0.35, -danach), (T, -danach)]
    b = x * kurve(n, *[(t, v + st - m) for t, v in K]); grenze = np.interp(np.arange(n) / SR, [t for t, _ in K], [st + v + 9 for _, v in K]); b = rampe(deckel(b, grenze).astype(np.float32), 0.35, min(1.2, nach * 0.8))
    pv = pegel(s); laut = pv > np.percentile(pv, 95) - 20; pb = pegel(b[a:e]); BERICHT.append((k, name, round(st - float(np.median(pegel(b[int(0.4 * SR):int((t0 - 0.45) * SR)]))), 1), *(round(st - float(np.percentile(pb[laut[:len(pb)]], q)), 1) for q in (50, 97))))
    y = b.copy(); y[a:e] += s; return y, a


def hall(s, rt, nass):
    z = np.random.default_rng(3); t = np.arange(int(rt * 1.1 * SR)) / SR; h = z.standard_normal(len(t)) * 10 ** (-3 * t / rt); h[:int(0.012 * SR)] = 0
    h = ff(h.astype(np.float32), 'highpass=f=250,lowpass=f=4200'); n = len(s) + int(min(0.5, rt) * SR); w = fftconvolve(np.concatenate([s, np.zeros(n - len(s), np.float32)]), h)[:n]
    w *= db(nass) * np.sqrt((s ** 2).mean() / (w ** 2).mean()); w[:len(s)] += s; return rampe(w.astype(np.float32), 0, 0.12)


# --- Radio ----------------------------------------------------------------------
def jingle(k, s, name):
    """Erkennungsmelodie, dann die Stimme trocken; der Nachklang verschwindet unter den ersten Silben"""
    o, vor = JINGLE[name]; m = lies(f'klang/{name}.mp3')[int(o * SR):]; a = int(vor * SR); m = m * db(-22.0 - lufs(m[:a])); y = np.zeros(a + len(s) + int(0.1 * SR), np.float32)
    q = m[:len(y)].copy(); f = np.ones(len(q)); i = np.arange(len(q)) / SR; f = db(np.interp(i, [0, vor - 0.10, vor + 0.45, vor + 1.2], [0, 0, -14, -60])); q = rampe(q * f, 0.003, 0); y[:len(q)] += q.astype(np.float32); st = stimme(s)
    BERICHT.append((k, name, round(st - stimme(q[:a]), 1), round(st - float(np.median(pegel(q[a:a + SR]))), 1), None)); y[a:a + len(s)] += s; return y, a


def einsatz(m, laenge, von=0.0, bis=14.0):
    """guter Anfang: kräftiger Akzent, nach dem die Musik `laenge` Sekunden gleichmäßig weiterläuft"""
    n = 1024; h = 512; w = np.hanning(n); F = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(m, n)[::h] * w, axis=1)); L = np.log1p(200 * F); d = np.maximum(0, np.diff(L, axis=0)).sum(1); d = d / (d.max() + 1e-9); e = pegel(m, 0.05); best = None
    for i in np.where(d > 0.45)[0]:
        t = (i + 1) * h / SR
        if not von <= t <= bis: continue
        q = e[int(t / 0.05):int((t + laenge) / 0.05)]
        if len(q) < laenge / 0.05 - 1: continue
        w_ = d[i] + 0.05 * (np.percentile(q, 30) - np.percentile(e, 50)); best = max(best or (w_, t), (w_, t))
    return max(0.0, (best[1] if best else 0.0) - 0.02)


SCHLEIFE = {'b1werbung': (0.0, 24.0)}   # nicht als Schleife erzeugt: von … bis (zwölf Takte), Naht 30 ms überblendet


def musik(name):
    m = lies(f'klang/{name}.mp3')
    if name not in SCHLEIFE: return m
    i, j = (int(t * SR) for t in SCHLEIFE[name]); r = int(0.03 * SR); w = np.linspace(0, np.pi / 2, r); q = m[i:j].copy(); q[:r] = q[:r] * np.sin(w) + m[j:j + r] * np.cos(w); return q


def bett(k, s, name, vorn=2.7, hinten=2.3, unten=24.5):
    """Tipp und Werbung: Musik allein, dann als leises Bett unter der Stimme, am Ende wieder hoch und aus"""
    m = musik(name); o = einsatz(m, vorn); a = int(vorn * SR); n = a + len(s) + int(hinten * SR); x = np.resize(np.roll(m, -int(o * SR)), n).copy(); t = (a + len(s)) / SR; e = n / SR; st = stimme(s)
    o2 = einsatz(m, hinten, 0.0, len(m) / SR - 3.0); j = a + len(s) - int(0.10 * SR); h = np.resize(np.roll(m, -int((o2 - 0.22) * SR)), n - j); r = int(0.08 * SR); w = np.linspace(0, np.pi / 2, r); x[j:j + r] = x[j:j + r] * np.cos(w) + h[:r] * np.sin(w); x[j + r:] = h[r:]   # Schluss beginnt auf einem Akzent; der Wechsel liegt unter dem letzten Wort
    laut = lambda v: float(np.percentile(pegel(v), 80)); u = st - unten - laut(x[a:a + len(s)]); g1 = st - 7 - laut(x[:a]); g2 = st - 8 - laut(x[a + len(s):]); K = kurve(n, (0, g1), (vorn - 0.55, g1), (vorn + 0.10, u), (t - 0.15, u), (t + 0.25, g2), (e - 1.1, g2), (e, g2 - 45)); y = rampe(x * K, 0.01, 0.1).astype(np.float32)
    pv = pegel(s); l = pv > np.percentile(pv, 95) - 20; pb = pegel(y[a:a + len(s)]); BERICHT.append((k, name, 7, *(round(st - float(np.percentile(pb[l[:len(pb)]], q)), 1) for q in (50, 97)))); y[a:a + len(s)] += s; return y, a


def talk(k, s, name):
    """Moderation Aufgabe 4: Erkennungsmusik davor, Stimme trocken"""
    o, vor, blende = TALK[name]; m = lies(f'klang/{name}.mp3')[int(o * SR):]; a = int(vor * SR); m = m * db(-23.0 - lufs(m[:a])); y = np.zeros(a + len(s) + int(0.1 * SR), np.float32); q = m[:len(y)].copy(); i = np.arange(len(q)) / SR
    q = q * (db(np.interp(i, [0, vor - blende - 0.35, vor - 0.30, vor], [0, 0, -45, -90])) if blende else db(np.interp(i, [0, vor - 0.2, vor + 0.5, vor + 1.2], [0, 0, -14, -60]))); q = rampe(q.astype(np.float32), 0.005, 0); y[:len(q)] += q; st = stimme(s)
    BERICHT.append((k, name, round(st - stimme(q[:a]), 1), round(st - float(np.median(pegel(q[a:a + SR]))), 1), None)); y[a:a + len(s)] += s; return y, a
