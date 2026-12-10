#!/usr/bin/env python3
"""SODA PRÄFIXE(독일어 전철의 모든 것) 빌드.

src/ 의 파일을 모아 praefixe/index.html 한 파일을 만듭니다.

    python3 praefixe/build.py          # 검사 → index.html → tools/seo.py(검색 태그)
    python3 praefixe/build.py --check  # 원고 검사만

src/shell.html 의 자리 표시
    <!--BLOCK:이름-->   src/blocks/이름.html
    /*FILE:이름*/       src/이름
    /*FILES:daten*/     src/daten/*.js (파일 이름 순서)
"""
import os
import re
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
ROOT = os.path.dirname(HERE)


def read(*parts):
    with open(os.path.join(SRC, *parts), encoding='utf-8') as f:
        return f.read().rstrip('\n')


def daten():
    d = os.path.join(SRC, 'daten')
    return '\n'.join(read('daten', fn) for fn in sorted(os.listdir(d)) if fn.endswith('.js'))


def check():
    """원고(전철 항목, 동사 가족, 비교, 퀴즈)를 node 로 읽어 빠진 칸과 틀린 이름을 찾습니다."""
    node = shutil.which('node')
    if not node:
        print('검사 건너뜀: node 가 없습니다')
        return True
    js = '\n'.join(['"use strict";const P=[],F=[],V=[],Q=[];', daten(), read('bilder.js'), read('app-core.js'), read('check.js')])
    r = subprocess.run([node, '-'], input=js, capture_output=True, text=True)   # 원고가 길어 표준 입력으로 넘깁니다
    sys.stdout.write(r.stdout)
    sys.stderr.write(r.stderr)
    return r.returncode == 0


def build():
    s = read('shell.html') + '\n'
    s = re.sub(r'<!--BLOCK:([\w-]+)-->', lambda m: read('blocks', m.group(1) + '.html'), s)
    s = s.replace('/*FILES:daten*/', daten())
    s = re.sub(r'/\*FILE:([\w.-]+)\*/', lambda m: read(m.group(1)), s)
    left = re.findall(r'<!--BLOCK:|/\*FILES?:', s)
    if left:
        raise SystemExit('채우지 못한 자리가 있습니다: %s' % left)
    # 본문 스크립트 안에 </script> 가 있으면 페이지가 깨집니다
    body = s[s.index('"use strict";'):s.index('<!-- ===== SODA 공통 홈 화면에 앱 추가')]
    if body.count('</script>') != 1:
        raise SystemExit('원고 안에 </script> 글자가 있습니다')
    out = os.path.join(HERE, 'index.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(s)
    print('index.html %.0f KB' % (len(s.encode('utf-8')) / 1024))


def main():
    ok = check()
    if '--check' in sys.argv:
        sys.exit(0 if ok else 1)
    if not ok:
        raise SystemExit('검사에서 오류가 나와 빌드를 멈춥니다')
    build()
    seo = os.path.join(ROOT, 'tools', 'seo.py')
    if os.path.exists(seo):
        subprocess.run([sys.executable, seo], check=True)


if __name__ == '__main__':
    main()
