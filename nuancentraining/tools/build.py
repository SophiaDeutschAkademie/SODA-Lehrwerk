#!/usr/bin/env python3
"""SODA Nuancentraining: index.html 의 세트 목록과 ?v= 값을 다시 적습니다.

실행: python3 nuancentraining/tools/build.py   (저장소 어디에서 실행해도 됩니다)

하는 일
  1. node 가 있으면 tools/check.js 로 세트 내용을 먼저 점검합니다. 오류가 있으면 멈춥니다.
  2. data/<id>.js 를 아래 ORDER 순서대로 index.html 의
     <!-- nu:data:begin --> … <!-- nu:data:end --> 사이에 <script> 로 적습니다. 이 순서가 세트 목록의 순서입니다.
  3. app.js, nuance.css, 세트 파일의 ?v= 값을 파일 내용으로 만든 값으로 바꿉니다.
     내용이 바뀐 파일만 값이 달라지므로, 학생 기기는 바뀐 파일만 새로 받습니다.

세트를 더할 때: data/<id>.js 를 만들고 ORDER 에 id 를 더한 뒤 이 스크립트를 실행합니다.
세트를 고칠 때: data/<id>.js 를 고친 뒤 이 스크립트를 실행합니다.
이미 올린 세트의 id 와 단계 id(a, b1, b2, c1)는 학생 기록의 저장 이름이므로 바꾸지 않습니다.
"""
import hashlib
import os
import re
import shutil
import subprocess
import sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 세트 목록에 나오는 순서 (품사 탭 안에서는 이 순서대로 보입니다)
ORDER = [
    # 동사
    'sagen', 'sehen', 'denken', 'machen',
    'gehen', 'geben', 'bekommen', 'fragen',
    'helfen', 'zeigen', 'aendern', 'benutzen',
    'verstehen', 'moegen', 'lernen', 'sprechen',
    'anfangen', 'aufhoeren', 'versuchen', 'entscheiden',
    'kaufen', 'essen', 'arbeiten', 'wohnen',
    'warten', 'brauchen', 'suchen', 'nehmen',
    'bringen', 'hoeren', 'schreiben', 'schlafen',
    'erlauben', 'verbieten', 'streiten', 'lachen',
    'passieren', 'steigen', 'kontrollieren', 'treffen',
    'vergessen', 'sparen', 'kochen', 'antworten',
    'fallen',
    # 명사
    'problem', 'meinung', 'arbeit', 'zeit',
    'grund', 'ergebnis', 'ziel', 'moeglichkeit',
    'fehler', 'gefuehl', 'regel', 'gespraech',
    'angst', 'freude', 'preis', 'ort',
    'unterschied', 'teil', 'kenntnisse', 'idee',
    'hilfe', 'freund', 'geld', 'haus',
    'weg', 'reise', 'krankheit', 'schmerz',
    'kleidung', 'gruppe', 'mensch', 'anfang',
    'ende', 'information', 'fest', 'bild',
    'menge', 'geschichte', 'geraet', 'vorteil',
    'unfall', 'kind', 'stadt', 'wetter',
    'mahlzeit',
    # 형용사
    'gut', 'wichtig', 'gross', 'schwierig',
    'schlecht', 'klein', 'schnell', 'neu',
    'alt', 'klar', 'sicher', 'schoen',
    'gluecklich', 'traurig', 'nett', 'interessant',
    'wuetend', 'billig', 'ruhig', 'komisch',
    'kalt', 'warm', 'muede', 'krank',
    'gesund', 'stark', 'reich', 'arm',
    'klug', 'dumm', 'einfach', 'langweilig',
    'langsam', 'falsch', 'richtig', 'gefaehrlich',
    'bekannt', 'normal', 'ehrlich', 'streng',
    'laut', 'sauber', 'fleissig', 'verschieden',
    'voll',
]

BEGIN = '<!-- nu:data:begin (세트 목록과 ?v= 값은 tools/build.py 가 다시 적습니다. 직접 고치지 마세요) -->'
END = '<!-- nu:data:end -->'


def ver(path):
    with open(os.path.join(APP, path), 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()[:10]


def main():
    node = shutil.which('node')
    if node:
        r = subprocess.run([node, os.path.join(APP, 'tools', 'check.js')], capture_output=True, text=True)
        tail = [l for l in r.stdout.strip().split('\n') if '오류' in l or '주의' in l or l.startswith('!!')]
        print('\n'.join(tail))
        if r.returncode:
            sys.exit('내용 점검에서 오류가 나와 멈춥니다. 고친 뒤 다시 실행하세요.')
    else:
        print('node 가 없어 내용 점검(tools/check.js)은 건너뜁니다.')

    have = sorted(f[:-3] for f in os.listdir(os.path.join(APP, 'data')) if f.endswith('.js'))
    if sorted(ORDER) != have:
        miss = [x for x in have if x not in ORDER]
        gone = [x for x in ORDER if x not in have]
        sys.exit('ORDER 와 data/ 의 파일이 다릅니다. ORDER 에 없는 파일: %s · 파일이 없는 id: %s' % (miss or '-', gone or '-'))

    p = os.path.join(APP, 'index.html')
    s = open(p, encoding='utf-8').read()
    tags = '\n'.join('<script src="data/%s.js?v=%s"></script>' % (i, ver('data/%s.js' % i)) for i in ORDER)
    s, n = re.subn(r'<!-- nu:data:begin[^>]*-->.*?<!-- nu:data:end -->', lambda m: BEGIN + '\n' + tags + '\n' + END, s, count=1, flags=re.S)
    if n != 1:
        sys.exit('index.html 에서 nu:data 표시를 찾지 못했습니다.')
    for path in ('assets/app.js', 'assets/nuance.css'):
        s, n = re.subn(re.escape(path) + r'\?v=[0-9a-zA-Z]*', '%s?v=%s' % (path, ver(path)), s)
        if n != 1:
            sys.exit('index.html 에서 %s?v= 를 찾지 못했습니다.' % path)
    old = open(p, encoding='utf-8').read()
    if s != old:
        open(p, 'w', encoding='utf-8').write(s)
    print('build: 세트 %d개, index.html %s' % (len(ORDER), '고침' if s != old else '그대로'))


if __name__ == '__main__':
    main()
