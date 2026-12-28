#!/usr/bin/env python3
"""옛 카드 앱 다섯 개의 주소를 새 주소로 넘기는 페이지를 만듭니다.

    python3 ausdruecke/tools/umzug.py

    2026.12.26에 표현 카드로 합친 것   redemittel/ → ausdruecke/#/redemittel   kuerze-wuerze/ → ausdruecke/#/msg   business-deutsch/ → ausdruecke/#/business
    2026.12.29에 Vokalab으로 옮긴 것   verben-mit-praepositionen/ → vokalab/#verben   nomen-verb-verbindungen/ → vokalab/#nomen
    (표현 카드 안에 있던 두 묶음의 주소 ausdruecke/#/verben… · #/nomen… 은 표현 카드의 engine.js parse() 가 넘깁니다)

옛 주소는 예전에 나눠 준 링크, PDF, 학습자의 홈 화면 아이콘에 남아 있으므로 다섯 폴더를 지우지 않습니다. 폴더에는 이 페이지 하나만 있습니다.
  - 브라우저에서 열면 새 주소로 넘어갑니다. 표현 카드로 가는 것은 주소에 찾기(#q=…)나 앱의 화면(#/…)이 붙어 있으면 그대로 가져가고,
    Vokalab으로 가는 것은 찾기면 Lehrwerk 검색으로, 요약표면 요약표로, 나머지는 그 묶음으로 갑니다.
  - 홈 화면에 추가한 옛 아이콘으로 열면 주소는 그대로 두고 새 앱의 화면을 불러와 그립니다.
    아이폰은 홈 화면 앱마다 저장 공간이 따로 있어서, 다른 폴더로 넘기면 그 아이콘으로 공부한 기록이 보이지 않게 될 수 있기 때문입니다.
링크 미리보기(제목 · 설명 · 그림)는 tools/seo.py 의 표현 카드 · Vokalab 것을 씁니다. 그쪽을 바꾼 뒤에는 이 도구를 한 번 더 실행합니다.
"""
import html
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
sys.dont_write_bytecode = True
import seo  # noqa: E402

# 새 앱: 폴더 → (이름과 조사, 그 화면임을 알아보는 글, 미리보기 그림, 주소의 # 뒤를 정하는 자바스크립트. h 는 옛 주소의 # 뒤, %(key)s 는 묶음)
NEU = {
    'ausdruecke': ('표현 카드', '표현 카드로', 'id="app"', "/^#(q=|\\/.)/.test(h) ? h : '#/%(key)s'"),
    'vokalab': ('Vokalab', 'Vokalab으로', 'id="hub"', "'#%(key)s' + (/tabelle/.test(h) ? '/tabelle' : '')"),
}
ALT = [('verben-mit-praepositionen', 'vokalab', 'verben', '동사와 전치사'), ('nomen-verb-verbindungen', 'vokalab', 'nomen', '명사와 동사'),
       ('redemittel', 'ausdruecke', 'redemittel', '회화 패턴과 반응'), ('kuerze-wuerze', 'ausdruecke', 'msg', '일상을 위한 MSG'), ('business-deutsch', 'ausdruecke', 'business', '비즈니스')]

SEITE = '''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<!-- ausdruecke/tools/umzug.py 가 만듭니다(직접 고치지 마세요). 이 자료는 %(app_ko)s(%(neu)s/)로 옮겼습니다 -->
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%(name)s</title>
<link rel="canonical" href="%(url)s">
<meta property="og:type" content="website">
<meta property="og:title" content="%(name)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(url)s">
<meta property="og:image" content="%(img)s">
<noscript><meta http-equiv="refresh" content="0;url=../%(neu)s/%(hash)s"></noscript>
<script>
(function () {
  var L = location, U = '../%(neu)s/', h = L.hash, go = %(go)s, app = false;
  try { if (localStorage.getItem('soda-theme') === 'light') document.documentElement.className = 'hell'; } catch (e) {}
  try { app = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches; } catch (e) {}
  function weiter() { L.replace(%(weiter)s); }
  if (!app || !window.fetch) { weiter(); return; }
  /* 홈 화면에 추가한 옛 아이콘: 이 주소와 저장 공간을 그대로 쓰면서 새 앱의 화면을 그림 */
  fetch(U).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
    if (t.indexOf('%(id)s') < 0) throw 0;
    history.replaceState(null, '', L.pathname + L.search + go);
    document.open();
    document.write(t.replace(/<head>/i, '<head><base href="' + U + '">'));
    document.close();
  }).catch(weiter);
})();
</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#14181E;color:#ECEAE4;font:400 17px/1.7 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;text-align:center;word-break:keep-all}a{color:#AEB9DD;font-weight:700}.hell body{background:#FAFAF8;color:#1E1E1E}.hell a{color:#384568}</style>
</head>
<body>
<p>「%(ko)s」%(eun)s %(app_zu)s 옮겼습니다.<br><a href="../%(neu)s/%(hash)s">%(app_ko)s 열기</a></p>
</body>
</html>
'''


def main():
    e = lambda s: html.escape(s, quote=True)
    for ordner, neu, key, ko in ALT:
        p, (app_ko, app_zu, kenn, go) = neu + '/index.html', NEU[neu]
        desc = next(d for q, t, d, _ in seo.PAGES if q == p)
        s = SEITE % dict(name=e(seo.NAMES[p]), url=seo.url_of(p), desc=e(desc), img=seo.SITE + 'assets/og/%s.jpg' % neu, neu=neu, ko=ko, eun='은' if '가' <= ko[-1] <= '힣' and (ord(ko[-1]) - 0xAC00) % 28 else '는', app_ko=app_ko, app_zu=app_zu, id=kenn, go=go % dict(key=key),
                         hash='#/' + key if neu == 'ausdruecke' else '#' + key, weiter='U + L.search + go' if neu == 'ausdruecke' else "/^#q=./.test(h) ? '../suche/' + h : U + L.search + go")
        os.makedirs(os.path.join(ROOT, ordner), exist_ok=True)
        with open(os.path.join(ROOT, ordner, 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(s)
        print('umzug: %s/ -> %s/%s' % (ordner, neu, '#/' + key if neu == 'ausdruecke' else '#' + key))


if __name__ == '__main__':
    main()
