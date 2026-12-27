#!/usr/bin/env python3
"""발음 훈련의 모범 발음(aussprachetraining/audio/)을 만드는 도구. 설명은 README 「발음 훈련」.

data/laute.js 에 낱말이나 문장을 더했으면:
  1) python3 aussprachetraining/tools/ton.py fehlt
     아직 음성이 없는 글을 목소리(f 여자 · m 남자)마다 묶어, ElevenLabs 에 그대로 넣을 글로 보여 줍니다(90개까지 한 번에).
     설정: 모델 eleven_v4, 언어 de, 목소리는 여자 Mila(ZoxS77tXeRuNRJNif3rR) · 남자 Felix(5E7eLPuxPjnAWDRiuU0r).
     글 사이의 [long pause] 는 그대로 둡니다. 이 틈으로 한 덩어리의 음성을 글 하나씩 나눕니다([pause] 나 줄바꿈은 틈이 짧아져 붙어 버림).
  2) python3 aussprachetraining/tools/ton.py schneiden f 내려받은.mp3 "글 하나" "글 둘" …
     (글은 1)에서 나온 차례대로. 글이 많으면 한 줄에 하나씩 적은 파일을 @liste.txt 로)
     나눈 수가 글의 수와 다르면 아무것도 쓰지 않습니다.
     레벨별 문단(data/texte.js)은 글 대신 문단의 id 를 적습니다: … schneiden f 내려받은.mp3 a1-1 a1-2 a1-3
     문장마다 audio/t/<문단 id>-<문장 번호>-<f · m>.mp3 가 됩니다.
  3) python3 aussprachetraining/tools/ton.py pruefen   빠진 음성 · 쓰지 않는 음성 · 너무 짧거나 긴 음성 · 이름이 겹치는 글을 봅니다.
  그다음 assets/app.js 의 AUDIO_V 를 올리고(이미 있던 음성을 바꿨을 때만) 새 음성을 꼭 들어 봅니다: 긴 모음과 짧은 모음, 짝이 되는 낱말의 차이.

음성은 32kHz 모노 mp3 입니다(f · s · ch 의 높은 소리를 살리려고 다른 앱의 24kHz 보다 높게). numpy 와 ffmpeg 가 필요합니다."""
import json, os, re, subprocess, sys
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO = os.path.join(APP, 'audio')
SR = 32000


def slug(t):
    """assets/ton.js 의 slug() 와 같은 규칙"""
    q = bool(re.search(r'\?\s*$', t))
    t = t.lower()
    for a, b in (('ä', 'ae'), ('ö', 'oe'), ('ü', 'ue'), ('ß', 'ss')):
        t = t.replace(a, b)
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-') + ('-q' if q else '')


def texte():
    """자료에 나오는 모든 글(낱말 · 짝 · 보기 낱말 · 문장). 이름(slug)이 같은 것은 하나로"""
    js = "global.window={};require(%s);console.log(JSON.stringify(window.AUS_DATA.units))" % json.dumps(os.path.join(APP, 'data', 'laute.js'))
    units = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
    plain = lambda w: re.sub(r'[|*+]', '', w)
    out, by = [], {}
    def add(t):
        t = t.strip(); s = slug(t)
        if s not in by:
            by[s] = t; out.append(t)
        elif by[s].lower() != t.lower() and by[s].rstrip('.!') != t.rstrip('.!'):
            print('이름이 겹칩니다:', by[s], '/', t)
    for u in units:
        for r in u['rule']:
            for w in r[1]: add(plain(w))
        for p in u['p']:
            k = u.get('q')
            if k == 'silben': add(plain(p[0]))
            elif k == 'akzent': add(p[0].replace('-', ''))
            else: add(plain(p[0])); add(plain(p[2]))
        for w in u['w']: add(plain(w[0]))
        for s in u['s']: add(s[0])
    return out


def absaetze():
    """레벨별 문단: [(문장의 음성 이름 't/a1-1-1', 문장)] 을 문단마다"""
    js = "global.window={};require(%s);console.log(JSON.stringify(window.AUS_TEXTE.texte))" % json.dumps(os.path.join(APP, 'data', 'texte.js'))
    l = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
    return {t['id']: [('t/%s-%d' % (t['id'], i + 1), x[0]) for i, x in enumerate(t['s'])] for t in l}


def datei(t, v): return os.path.join(AUDIO, (t if t.startswith('t/') else slug(t)) + '-' + v + '.mp3')


def fehlt():
    al = texte()
    for v, name in (('f', '여자 Mila'), ('m', '남자 Felix')):
        no = [t for t in al if not os.path.exists(datei(t, v))]
        print('\n== %s(%s): 음성이 없는 글 %d개' % (name, v, len(no)))
        for i in range(0, len(no), 90):
            part = no[i:i + 90]
            print('\n--- 묶음 %d (%d개)\n' % (i // 90 + 1, len(part)) + ' [long pause] '.join(t if re.search(r'[.?!]$', t) else t + '.' for t in part))
        ab = absaetze(); no = [k for k in ab if any(not os.path.exists(datei(n, v)) for n, _ in ab[k])]
        for i in range(0, len(no), 3):
            part = no[i:i + 3]
            print('\n--- 문단 %s\n' % ' '.join(part) + ' [long pause] '.join(x for k in part for _, x in ab[k]))


def laden(p, sr):
    import numpy as np
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(b, dtype=np.float32).copy()


def teile(x, sr, luecke):
    """소리가 있는 구간. 조용한 틈이 luecke 초 이상이면 나눔"""
    import numpy as np
    w = sr // 100; n = len(x) // w
    r = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(1) + 1e-12); on = 20 * np.log10(r / (np.percentile(r, 99) + 1e-9)) > -42
    out, i = [], 0
    while i < n:
        if not on[i]: i += 1; continue
        j = last = i
        while j < n and (j - last) * .01 < luecke:
            if on[j]: last = j
            j += 1
        if last - i >= 7: out.append((i * .01, (last + 1) * .01))
        i = j
    return out


def schneiden(v, src, liste):
    import numpy as np
    x = laden(src, SR); ab = absaetze()
    if all(t in ab for t in liste): liste = [n for t in liste for n, _ in ab[t]]
    os.makedirs(os.path.join(AUDIO, 't'), exist_ok=True)
    for g in (.9, .75, .6, .5, .45, .4, .35, .3, .25, .2):
        t = teile(x, SR, g)
        if len(t) == len(liste): break
    else:
        sys.exit('%s: 나눈 수가 글의 수(%d)와 맞지 않습니다. 틈이 짧아졌으면 묶음을 나눠 다시 만드세요.' % (src, len(liste)))
    for (a, b), text in zip(t, liste):
        y = x[int(max(0, a - .09) * SR):int((b + .16) * SR)].copy()
        fr = SR // 100; n = len(y) // fr; e = np.sqrt((y[:n * fr].reshape(n, fr) ** 2).mean(1) + 1e-12)
        g = .1 / np.sqrt((e[e > e.max() * .05] ** 2).mean())             # 소리가 나는 곳의 평균 크기를 -20dB 로
        y = np.clip(y * min(g, .84 / (np.abs(y).max() + 1e-9)), -1, 1)     # 가장 큰 값은 -1.5dB 까지
        k = int(.008 * SR); y[:k] *= np.linspace(0, 1, k); k = int(.04 * SR); y[-k:] *= np.linspace(1, 0, k)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '5', '-map_metadata', '-1', '-write_xing', '1', datei(text, v)], input=y.astype(np.float32).tobytes(), check=True)
    print('%s: %d개를 %s 에 썼습니다' % (os.path.basename(src), len(liste), AUDIO))


def pruefen():
    al = texte(); ab = absaetze(); al += [n for k in ab for n, _ in ab[k]]
    want = {os.path.relpath(datei(t, v), AUDIO) for t in al for v in 'fm'}
    have = {f for f in os.listdir(AUDIO) if f.endswith('.mp3')} | {'t/' + f for f in os.listdir(os.path.join(AUDIO, 't')) if f.endswith('.mp3')}
    print('글 %d개 · 음성 %d개 · 모두 %.1fMB' % (len(al), len(have), sum(os.path.getsize(os.path.join(AUDIO, f)) for f in have) / 1e6))
    for k, s in (('빠진 음성', want - have), ('쓰지 않는 음성', have - want)):
        if s: print(k, len(s), sorted(s)[:20])
    kurz = [f for f in have if not 3000 < os.path.getsize(os.path.join(AUDIO, f)) < (120000 if f[:2] == 't/' else 45000)]
    if kurz: print('길이가 이상한 음성', kurz)
    return not (want - have or have - want or kurz)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['fehlt']: fehlt()
    elif a[:1] == ['schneiden'] and len(a) >= 4 and a[1] in ('f', 'm'):
        l = [t.strip() for t in open(a[3][1:], encoding='utf-8') if t.strip()] if a[3].startswith('@') else a[3:]
        schneiden(a[1], a[2], l)
    elif a[:1] == ['pruefen']: sys.exit(0 if pruefen() else 1)
    else: print(__doc__)
