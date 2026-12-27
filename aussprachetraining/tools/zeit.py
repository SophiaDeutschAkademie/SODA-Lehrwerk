#!/usr/bin/env python3
"""레벨별 문단의 모범 음성을 잰 값(data/zeit.js)을 만드는 도구. 설명은 README 「발음 훈련」의 「문단 더하기」.

  python3 aussprachetraining/tools/zeit.py 결과.json [결과2.json …]
     결과: 서버의 표 aus_pass 를 D1 에서 받은 것(SELECT t, v, r FROM aus_pass). 목록 [{t, v, r}] 이나 D1 의 답 [{results: […]}] 을 그대로 읽습니다.
     받은 결과에 있는 문장만 새로 쓰고, 없는 문장은 전에 있던 줄을 그대로 둡니다. 자료(texte.js)에서 없어진 문장의 줄은 지웁니다.

한 줄에 문장 하나:  a1-1-1|여자 음성의 낱말마다 시작 … 끝|남자 음성|원어민 기준
  시작과 끝은 0.01초 단위(마지막 수는 마지막 낱말의 끝). 음성 파일을 assets/ton.js 의 file() 로 읽어 앞뒤를 자른 소리에서의 때입니다.
  기준은 data/mass.js 와 같은 꼴(「차례=점수」): 두 목소리 가운데 높은 점수가 90 미만인 낱말만 적습니다."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ton
OUT = os.path.join(ton.APP, 'data', 'zeit.js')
norm = lambda s: re.sub(r'[^a-zäöüßé]', '', s.lower())


def alt():
    if not os.path.exists(OUT): return {}
    t = open(OUT, encoding='utf-8').read()
    return {l.split('|')[0]: l for l in t[t.index('`') + 1:t.rindex('`')].strip().split('\n')}


def neu(files):
    r = {}
    for f in files:
        d = json.load(open(f, encoding='utf-8'))
        for x in (d[0]['results'] if d and 'results' in d[0] else d):
            if x['r']: r[(x['t'], x['v'])] = x['r']
    return r


def zeile(name, text, r):
    ws, starts, best = text.split(' '), [], []
    for v in 'fm':
        w = [x.split(':') for x in r[(text, v)].split('|')[1].split(' ')]
        w = [x for x in w if x[2] != 'i']
        if len(w) != len(ws) or any(norm(a) != norm(b[0]) for a, b in zip(ws, w)) or any(x[2] == 'o' for x in w):
            sys.exit('%s(%s): 알아들은 낱말이 글과 다릅니다. 음성을 다시 만드세요: %s' % (name, v, ' '.join(x[0] for x in w)))
        s = [int(x[3]) for x in w] + [int(w[-1][3]) + int(w[-1][4])]
        if s != sorted(s): sys.exit('%s(%s): 낱말의 때가 차례대로가 아닙니다' % (name, v))
        starts.append(' '.join(map(str, s))); best.append([int(x[1]) for x in w])
    b = [max(p) for p in zip(*best)]
    return '|'.join([name, starts[0], starts[1], ','.join('%d=%d' % (i, x) for i, x in enumerate(b) if x < 90)])


if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    r, old, lines, no, n = neu(sys.argv[1:]), alt(), [], [], 0
    for k, l in ton.absaetze().items():
        for name, text in l:
            name = name[2:]
            if (text, 'f') in r and (text, 'm') in r: lines.append(zeile(name, text, r)); n += 1
            elif name in old: lines.append(old[name])
            else: no.append(name)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* SODA AUSSPRACHETRAINING · 레벨별 문단의 모범 음성을 잰 값(직접 고치지 않는 파일: tools/zeit.py 가 만듦)\n'
                '   한 줄에 문장 하나: 문장 id|여자 음성의 낱말마다 시작(0.01초) … 끝|남자 음성|원어민도 90점이 안 되는 낱말의 「차례=점수」. 읽는 곳은 assets/ton.js 의 zeit() */\n'
                'window.AUS_ZEIT = `' + '\n'.join(lines) + '`;\n')
    print('%d줄(새로 쓴 것 %d) · %.1fKB' % (len(lines), n, os.path.getsize(OUT) / 1024) + (' · 잰 값이 없는 문장: ' + ' '.join(no) if no else ''))
