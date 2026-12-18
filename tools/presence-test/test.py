#!/usr/bin/env python3
"""접속자 신호 코드(#soda-presence)를 실제 브라우저에서 확인하는 시험.

준비: pip install playwright, 크롬(경로는 환경 변수 CHROME, 없으면 /usr/bin/google-chrome)
실행: python3 tools/presence-test/test.py

하는 일
- 저장소의 페이지를 실제 주소(https://sophiadeutschakademie.github.io/SODA-Lehrwerk/…)로 열되, 모든 요청을 이 시험이 가로채서
  저장소 파일로 답합니다. 바깥으로 나가는 요청은 없습니다. 접속자 수와 GoatCounter 기록은 늘지 않습니다.
- GoatCounter 의 count.js 는 이 폴더의 사본(count.js)으로 답하고, 카운터 서버(/ping)와 GoatCounter(/count)로 가는 요청을 모아서 봅니다.
- 시각은 브라우저의 시계를 앞으로 돌려서 흉내 냅니다(1분을 실제로 기다리지 않음).

보는 것
  A 처음 온 브라우저(목차)        신호 1번 · neu/inhalt 한 번 → 1분 뒤 신호 · neu-1min/inhalt 한 번 → 그 뒤로는 이벤트 없음
  B 검색에서 교재로 들어옴         neu/jugend 에 들어온 경로(? 뒤는 뺌) → 목차로 옮겨 가도 neu-1min/jugend 에 처음의 들어온 경로가 그대로
  C 다시 온 브라우저              신호만 보내고 이벤트 없음
  D 쿠키를 막은 브라우저           신호는 보내지만(화면마다 새 번호) 이벤트 없음
  E 보이지 않는 탭으로 열림        보일 때까지 신호 · 이벤트 없음 → 보이면 신호 · neu
  F 1분 안에 나갔다가 하루 안에 다시 옴   다시 온 화면에서 neu-1min
  G GoatCounter 가 막힘           신호는 그대로, 오류 없음
  H 묶음 이름                    페이지마다 들어온 묶음이 폴더 이름과 맞는지
끝에 「문제: 없음」이 나오면 통과입니다.
"""
import mimetypes
import os
import re
import sys
from urllib.parse import parse_qs, unquote, urlparse

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
HOST = 'sophiadeutschakademie.github.io'
BASE = 'https://%s/SODA-Lehrwerk/' % HOST
PING = 'soda-counter.windschlaf.workers.dev'
GC = 'sodadeutsch.goatcounter.com'
NAVER = 'https://search.naver.com/search.naver?query=%EB%8F%85%EC%9D%BC%EC%96%B4+%EA%B5%90%EC%9E%AC'

problems = []


def check(cond, what):
    print(('  ok   ' if cond else '  문제 ') + what)
    if not cond:
        problems.append(what)


class Tab:
    """브라우저 하나(쿠키가 따로인 새 프로필)와 그 안의 탭 하나."""

    def __init__(self, browser, gc_blocked=False, cookies_blocked=False, hidden=False, vid=None):
        self.pings, self.hits, self.errors = [], [], []
        self.ctx = browser.new_context(service_workers='block', locale='ko-KR')
        if vid:
            self.ctx.add_cookies([{'name': 'soda_vid', 'value': vid, 'domain': HOST, 'path': '/', 'secure': True, 'sameSite': 'Lax'}])
        init = "window.__vis = %s;" % ("'hidden'" if hidden else "'visible'")
        init += "Object.defineProperty(Document.prototype, 'visibilityState', { get() { return window.__vis; } });"
        init += "Object.defineProperty(Document.prototype, 'hidden', { get() { return window.__vis === 'hidden'; } });"
        if cookies_blocked:
            init += "Object.defineProperty(Document.prototype, 'cookie', { get() { return ''; }, set(v) {} });"
        self.ctx.add_init_script(init)
        self.gc_blocked = gc_blocked
        self.ctx.route('**/*', self.route)
        self.page = self.ctx.new_page()
        self.page.on('pageerror', lambda e: self.errors.append(str(e)))
        self.page.clock.install()

    def route(self, route):
        req = route.request
        u = urlparse(req.url)
        if u.netloc == HOST and u.path.startswith('/SODA-Lehrwerk/'):
            rel = unquote(u.path[len('/SODA-Lehrwerk/'):])
            path = os.path.normpath(os.path.join(ROOT, rel))
            if not path.startswith(ROOT):
                return route.fulfill(status=403, body='')
            if os.path.isdir(path):
                path = os.path.join(path, 'index.html')
            if not os.path.isfile(path):
                return route.fulfill(status=404, body='')
            ctype = mimetypes.guess_type(path)[0] or 'application/octet-stream'
            if ctype.startswith('text/') or ctype in ('application/javascript', 'application/json'):
                ctype += '; charset=utf-8'
            return route.fulfill(status=200, body=open(path, 'rb').read(), headers={'Content-Type': ctype})
        if u.netloc == 'gc.zgo.at' and u.path == '/count.js':
            if self.gc_blocked:
                return route.abort()
            return route.fulfill(status=200, body=open(os.path.join(HERE, 'count.js'), 'rb').read(),
                                 headers={'Content-Type': 'application/javascript; charset=utf-8'})
        if u.netloc == GC and u.path == '/count':
            q = {k: v[0] for k, v in parse_qs(u.query).items()}
            self.hits.append(q)
            return route.fulfill(status=200, body='', headers={'Access-Control-Allow-Origin': '*'})
        if u.netloc == PING:
            if u.path == '/ping':
                self.pings.append(req.post_data or '')
                return route.fulfill(status=200, body='{"ok":true}', headers={'Content-Type': 'application/json'})
            return route.fulfill(status=200, body='{"total":1,"live":1,"rate":null}',
                                 headers={'Content-Type': 'application/json', 'Access-Control-Allow-Origin': 'https://' + HOST})
        return route.abort()

    def open(self, rel='', referer=None):
        self.page.goto(BASE + rel, referer=referer, wait_until='load')
        self.settle()

    def settle(self):
        self.page.wait_for_timeout(700)      # count.js 를 기다렸다 보내는 0.2초 간격이 돌 시간

    def forward(self, seconds):
        self.page.clock.fast_forward(seconds * 1000)
        self.settle()

    def show(self):
        self.page.evaluate("window.__vis = 'visible'; document.dispatchEvent(new Event('visibilitychange'));")
        self.settle()

    def events(self, name=None):
        ev = [h for h in self.hits if h.get('e') == 'true']
        return [h for h in ev if h.get('p') == name] if name else ev

    def views(self):
        return [h for h in self.hits if h.get('e') != 'true']

    def cookie(self, name):
        for c in self.ctx.cookies(BASE):
            if c['name'] == name:
                return c['value']
        return None

    def close(self):
        self.ctx.close()


def main():
    with sync_playwright() as p:
        # 모든 요청은 가로채서 답하므로 브라우저가 바깥으로 연결할 일이 없습니다. 미리 연결해 두려는 시도까지 막아 둡니다
        browser = p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--no-proxy-server', '--disable-background-networking',
                                                                '--host-resolver-rules=MAP * ~NOTFOUND'])

        print('A 처음 온 브라우저(목차)')
        t = Tab(browser)
        t.open('')
        vid = t.cookie('soda_vid')
        check(bool(vid) and re.fullmatch(r'[0-9a-f]{32}', vid or '') is not None, '번호 쿠키 soda_vid 가 생김')
        check(t.pings == [vid], '열자마자 신호 한 번, 내용은 번호: %r' % t.pings)
        check(len(t.views()) == 1 and t.views()[0].get('p') == '/SODA-Lehrwerk/', 'GoatCounter 방문 기록은 그대로 한 번: %r' % [h.get('p') for h in t.views()])
        e = t.events()
        check(len(e) == 1 and e[0].get('p') == 'neu/inhalt', 'neu/inhalt 이벤트 한 번: %r' % [h.get('p') for h in e])
        if e:
            check(e[0].get('t') == '처음 온 브라우저 · inhalt', '이벤트 제목: %r' % e[0].get('t'))
            check(e[0].get('ns') == 'true', '세션 묶지 않음(ns=true): %r' % e[0].get('ns'))
            check('r' not in e[0], '바로 들어온 접속은 들어온 경로 없음: %r' % e[0].get('r'))
        m = re.fullmatch(r'(\d+)\.inhalt\.', t.cookie('soda_neu') or '')
        check(m is not None, '표시 쿠키 soda_neu 에 처음 온 시각 · 묶음: %r' % t.cookie('soda_neu'))
        t.forward(30)
        t.show()            # 30초 뒤 다른 탭에서 돌아옴: 신호는 보내지만 40초가 안 됨
        check(len(t.pings) == 2 and not t.events('neu-1min/inhalt'), '30초에는 neu-1min 없음')
        t.forward(31)       # 열고 1분: 1분마다 보내는 신호
        check(len(t.pings) == 3 and t.pings[-1] == vid, '1분 신호(같은 번호): %d번' % len(t.pings))
        e = t.events('neu-1min/inhalt')
        check(len(e) == 1, 'neu-1min/inhalt 이벤트 한 번: %r' % [h.get('p') for h in t.events()])
        if e:
            check(e[0].get('t') == '처음 온 브라우저가 1분 넘게 머묾 · inhalt' and e[0].get('ns') == 'true' and 'r' not in e[0], '제목 · ns · 들어온 경로 없음')
        check(t.cookie('soda_neu') is None, '표시 쿠키를 지움')
        t.forward(60)
        t.forward(60)
        check(len(t.pings) == 5 and len(t.events()) == 2, '그 뒤 신호는 계속, 이벤트는 더 없음: 신호 %d번 · 이벤트 %d번' % (len(t.pings), len(t.events())))
        check(len(t.views()) == 1, 'GoatCounter 방문 기록은 늘지 않음')
        check(not t.errors, '화면 오류 없음: %r' % t.errors[:2])
        t.close()

        print('B 검색에서 교재로 들어와 목차로 옮겨 감')
        t = Tab(browser)
        t.open('jugend/a1-2/1/', referer=NAVER)
        e = t.events('neu/jugend')
        check(len(e) == 1 and len(t.events()) == 1, 'neu/jugend 이벤트 한 번: %r' % [h.get('p') for h in t.events()])
        if e:
            check(e[0].get('r') == 'https://search.naver.com/search.naver', '들어온 경로에서 ? 뒤(검색어)는 뺌: %r' % e[0].get('r'))
        vid = t.cookie('soda_vid')
        t.forward(10)
        t.page.evaluate("location.href = '/SODA-Lehrwerk/'")
        t.page.wait_for_load_state('load')
        t.settle()
        check(t.cookie('soda_vid') == vid and len(t.events()) == 1, '10초 뒤 목차로 옮김: 같은 번호, 새 이벤트 없음')
        t.forward(61)
        e = t.events('neu-1min/jugend')
        check(len(e) == 1 and len(t.events()) == 2, 'neu-1min 은 처음 들어온 묶음(jugend)으로: %r' % [h.get('p') for h in t.events()])
        if e:
            check(e[0].get('r') == 'https://search.naver.com/search.naver', '들어온 경로도 처음 것 그대로: %r' % e[0].get('r'))
        check(len(set(t.pings)) == 1, '신호의 번호는 하나')
        t.close()

        print('C 다시 온 브라우저')
        t = Tab(browser, vid='0123456789abcdef0123456789abcdef')
        t.open('vokalab/')
        t.forward(61)
        check(t.pings == ['0123456789abcdef0123456789abcdef'] * 2, '신호는 저장된 번호로 두 번: %d번' % len(t.pings))
        check(not t.events() and len(t.views()) == 1, '이벤트 없음, 방문 기록 한 번')
        check(t.cookie('soda_neu') is None, '표시 쿠키 없음')
        t.close()

        print('D 쿠키를 막은 브라우저')
        t = Tab(browser, cookies_blocked=True)
        t.open('')
        t.open('grammatik/')
        t.forward(61)
        check(len(t.pings) == 3 and len(set(t.pings)) == 2, '신호는 보냄(화면마다 새 번호): %d번, 번호 %d개' % (len(t.pings), len(set(t.pings))))
        check(not t.events(), '이벤트 없음')
        t.close()

        print('E 보이지 않는 탭으로 열림')
        t = Tab(browser, hidden=True)
        t.open('lesetraining/')
        t.forward(61)
        check(not t.pings and not t.hits, '보이기 전에는 신호 · GoatCounter 기록 없음: 신호 %d · 기록 %d' % (len(t.pings), len(t.hits)))
        t.show()
        check(len(t.pings) == 1 and len(t.events('neu/lesetraining')) == 1 and len(t.views()) == 1, '보이면 신호 · 방문 기록 · neu/lesetraining 한 번씩')
        t.forward(20)
        check(not t.events('neu-1min/lesetraining'), '보인 지 20초: neu-1min 없음(처음 온 시각은 처음 보인 때)')
        t.forward(60)
        check(len(t.events('neu-1min/lesetraining')) == 1, '그 뒤 1분 신호에서 neu-1min 한 번')
        t.close()

        print('F 1분 안에 나갔다가 하루 안에 다시 옴')
        t = Tab(browser)
        t.open('kinder/')
        check(len(t.events('neu/kinder')) == 1, 'neu/kinder 한 번')
        t.forward(15)
        t.page.goto('about:blank')
        t.forward(3600)
        check(len(t.events()) == 1, '나가 있는 동안 이벤트 없음')
        t.open('vokalab/')
        check(len(t.events('neu-1min/kinder')) == 1 and len(t.events()) == 2, '다시 온 화면에서 neu-1min/kinder 한 번: %r' % [h.get('p') for h in t.events()])
        t.forward(61)
        check(len(t.events()) == 2, '그 뒤 이벤트 없음')
        t.close()

        print('G GoatCounter 가 막힘')
        t = Tab(browser, gc_blocked=True)
        t.open('')
        t.forward(61)
        check(len(t.pings) == 2 and not t.hits, '신호는 그대로 두 번, GoatCounter 기록 없음')
        check(t.cookie('soda_neu') is None, '표시 쿠키는 지움(다시 보내려 하지 않음)')
        check(not t.errors, '화면 오류 없음: %r' % t.errors[:2])
        t.close()

        print('H 묶음 이름')
        for rel, want in [('index.html', 'inhalt'), ('grammatik/', 'grammatik'), ('basis/a1-1/1/', 'basis'), ('studium/', 'studium'),
                          ('hoertraining/index.html', 'hoertraining'), ('mein-lernen/', 'mein-lernen'), ('nomen-verb-verbindungen/', 'nomen-verb-verbindungen')]:
            t = Tab(browser)
            t.open(rel)
            got = [h.get('p') for h in t.events()]
            check(got == ['neu/' + want], '%s → %r' % (rel, got))
            t.close()

        browser.close()
    print('문제: ' + ('없음' if not problems else '%d개' % len(problems)))
    for x in problems:
        print('  - ' + x)
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
