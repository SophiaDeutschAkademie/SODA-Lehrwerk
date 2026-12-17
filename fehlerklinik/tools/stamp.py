#!/usr/bin/env python3
"""index.html 이 불러오는 파일(assets/*.js · *.css)의 ?v= 값을 파일 내용의 지문으로 바꿉니다.
파일을 고친 뒤 한 번 실행하면 브라우저가 예전 파일을 쓰지 않습니다. tools/build.py 도 끝에 이 스크립트를 부릅니다."""
import hashlib
import os
import re

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    p = os.path.join(APP, 'index.html')
    s = open(p, encoding='utf-8').read()

    def sub(m):
        f = os.path.join(APP, m.group(1))
        if not os.path.exists(f):
            return m.group(0)
        return m.group(1) + '?v=' + hashlib.md5(open(f, 'rb').read()).hexdigest()[:10]
    t = re.sub(r'(assets/[\w.-]+\.(?:js|css))\?v=[0-9a-z]*', sub, s)
    if t != s:
        open(p, 'w', encoding='utf-8').write(t)
    print('stamp:', ', '.join(re.findall(r'assets/[\w.-]+\.(?:js|css)\?v=[0-9a-z]+', t)))


if __name__ == '__main__':
    main()
