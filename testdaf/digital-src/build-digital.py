#!/usr/bin/env python3
"""디지털 TestDaF 시험 화면(digital.html)을 template.html과 data/mtN.json으로 만듭니다.

python3 digital-src/build-digital.py                        # 이 앱 폴더(testdaf/)의 digital.html, data/의 모든 Modelltest
python3 digital-src/build-digital.py --offline OUT [--mt N] # 인터넷 없이 여는 단일 파일(Modelltest 하나, 음성·글꼴을 파일 안에 넣음)

- 음성: 앱 폴더의 audio/N/*.mp3 (N = Modelltest 번호, 파일 이름 = data의 narr, audio, beitrag_audio, frage_audio 값)
- 음성을 만드는 동안 data/에 둔 회차(meta.ohne_audio가 true)는 넣지 않습니다. 목록에는 「작업 중」으로만 나옵니다(build-index.py).
- 다크 모드 스위치, 접속 집계, 학습 저장은 같은 폴더의 soda-theme.py가 넣습니다(SODA-TELC tools/soda-theme.py 사본).
- 제출 주소는 SODA-Goethe·SODA-TELC Modelltest와 같은 Apps Script 웹 앱입니다(SUBMIT_URL).
"""
import argparse
import base64
import glob
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)                      # testdaf/
ROOT = os.path.dirname(APP)                      # SODA-Lehrwerk/
SUBMIT_URL = 'https://script.google.com/macros/s/AKfycbxMAWjrhVgLqgKBYa3tZBIxbfnQ7Y1DYzmKO9fOonJbSdHE6_g1TDEXeykziZo1ujTt7g/exec'
PORTAL_V = '20261130a'                           # ../assets/portal-login.js?v= (Lehrwerk의 다른 제출 앱과 같은 값)


def data_uri(path, mime):
    return 'data:' + mime + ';base64,' + base64.b64encode(open(path, 'rb').read()).decode('ascii')


def audio_ids(d):
    ids = set()
    for t in d['hoeren']:
        ids.update([t['narr'], t['audio']])
    for t in d['sprechen']:
        ids.add(t['narr'])
        for k in ('beitrag_audio', 'frage_audio'):
            if t.get(k):
                ids.add(t[k])
    return sorted(ids)


def font_css_offline(text):
    """Lehrwerk의 독일어 글씨체와, assets/pretendard.css에서 이 문서에 쓰인 글자가 들어 있는 조각만 골라 파일 안에 넣습니다."""
    css_path = os.path.join(ROOT, 'assets', 'pretendard.css')
    if not os.path.exists(css_path):
        return ''
    css = open(css_path, encoding='utf-8').read()
    used = {ord(c) for c in text if ord(c) > 32}
    out = []
    for rule in re.findall(r'@font-face\{[^}]*\}', css):
        rng = re.search(r'unicode-range:([^;}]+)', rule)
        url = re.search(r'url\("?([^")]+)"?\)', rule)
        if not rng or not url:
            continue
        hit = False
        for part in rng.group(1).split(','):
            part = part.strip().upper().replace('U+', '')
            a, _, b = part.partition('-')
            lo, hi = int(a, 16), int(b or a, 16)
            if any(lo <= c <= hi for c in used):
                hit = True
                break
        if not hit:
            continue
        f = os.path.join(ROOT, 'assets', url.group(1))
        out.append(rule.replace(url.group(0), 'url(' + data_uri(f, 'font/woff2') + ')'))
    deutsch = open(os.path.join(ROOT, 'assets', 'schrift', 'deutsch.css'), encoding='utf-8').read()      # 독일어 글씨체(글꼴이 안에 들어 있음)
    return '<style id="soda-font">' + deutsch + ''.join(out) + '</style>'


def ohne_audio(mt):
    """음성이 아직 없는 회차(작업 중)인지"""
    return bool(json.load(open(os.path.join(HERE, 'data', f'mt{mt}.json'), encoding='utf-8'))['meta'].get('ohne_audio'))


def build(nums, offline_out=None):
    tpl = open(os.path.join(HERE, 'template.html'), encoding='utf-8').read()
    data, audio, n_audio = {}, {}, 0
    for mt in nums:
        d = json.load(open(os.path.join(HERE, 'data', f'mt{mt}.json'), encoding='utf-8'))
        data[str(mt)] = d
        audio[str(mt)] = {}
        for i in audio_ids(d):
            f = os.path.join(APP, 'audio', str(mt), i + '.mp3')
            if not os.path.exists(f):
                sys.exit('음성 파일이 없습니다: ' + f)
            audio[str(mt)][i] = base64.b64encode(open(f, 'rb').read()).decode('ascii') if offline_out else f'audio/{mt}/{i}.mp3'
            n_audio += 1
    conf = {'offline': bool(offline_out), 'submit': SUBMIT_URL, 'logo': data_uri(os.path.join(HERE, 'logo-small.png'), 'image/png')}
    js = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
    html = tpl.replace('/*__DATA__*/null', js(data)).replace('/*__AUDIO__*/null', js(audio)).replace('/*__CONF__*/null', js(conf))
    if offline_out:
        html = html.replace('<!--PORTAL-->', '')
        html = html.replace('<!--FONT-->', font_css_offline(re.sub(r'"[A-Za-z0-9+/=]{400,}"', '""', html)))
    else:
        html = html.replace('<!--PORTAL-->', f'<script id="soda-portal-login" src="../assets/portal-login.js?v={PORTAL_V}"></script>')
        html = html.replace('<!--FONT-->', '<link rel="stylesheet" href="../assets/pretendard.css">\n<link rel="stylesheet" href="../assets/schrift/deutsch.css">')
    for ph in ('/*__DATA__*/', '/*__AUDIO__*/', '/*__CONF__*/', '<!--PORTAL-->', '<!--FONT-->'):
        if ph in html:
            sys.exit('자리표시자가 남았습니다: ' + ph)
    out = offline_out or os.path.join(APP, 'digital.html')
    open(out, 'w', encoding='utf-8').write(html)
    # Lehrwerk 공통 다크 모드 스위치(soda-theme.py)
    subprocess.run([sys.executable, os.path.join(HERE, 'soda-theme.py'), out, '--kind', 'exam'], check=True, stdout=subprocess.DEVNULL)
    if offline_out:
        # 내려받은 파일에서는 접속 집계와 학습 저장을 쓰지 않습니다
        s = open(out, encoding='utf-8').read()
        s = re.sub(r'<script id="soda-(?:analytics|metricool)"[^>]*></script>\s*', '', s)
        s = re.sub(r'<script id="soda-sync"[^>]*></script>\s*', '', s)
        open(out, 'w', encoding='utf-8').write(s)
    print(f'geschrieben: {out} ({os.path.getsize(out) / 1048576:.2f} MB), Modelltest {", ".join(map(str, nums))}, Audio {n_audio} Dateien')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mt', type=int, default=0, help='Modelltest-Nummer (ohne Angabe: der höchste in data/)')
    ap.add_argument('--offline', default='', help='Pfad der Einzeldatei (Audio und Schrift eingebettet)')
    a = ap.parse_args()
    nums = sorted(int(re.search(r'mt(\d+)\.json$', f).group(1)) for f in glob.glob(os.path.join(HERE, 'data', 'mt*.json')))
    nums = [n for n in nums if not ohne_audio(n)]
    if not nums:
        sys.exit('음성이 있는 data/mtN.json이 없습니다')
    if a.offline:
        build([a.mt or nums[-1]], a.offline)      # Einzeldatei: ein Modelltest
    else:
        build(nums)                                # digital.html: alle Modelltests mit Audio (digital.html#N-lesen …)


if __name__ == '__main__':
    main()
