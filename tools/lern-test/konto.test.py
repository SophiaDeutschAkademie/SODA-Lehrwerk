#!/usr/bin/env python3
"""로그인 시험: python3 tools/lern-test/konto.test.py [SODA-LERNPORTAL 폴더]

회원 화면(konto/)에서 회원 아이디와 학습 포탈 아이디로 로그인해 봅니다. 가장 중요한 것은 첫 묶음입니다: 같은 학생이 학습 포탈에서 로그인한 결과와
회원 화면에서 로그인한 결과(브라우저에 남는 로그인 정보, 저장 서버 · 말하기 서버로 간 요청)가 같은지 견줍니다. 학습 포탈의 로그인을 고친 뒤에 실행하면
회원 화면도 고쳐야 하는지 바로 드러납니다. 「회원 탈퇴」 묶음은 표지와 회원 화면의 버튼이 어느 상태에서든 보이는지, 탈퇴하면 서버와 이 기기에 무엇이 남는지 봅니다. 마지막 두 묶음은 학습 포탈 로그인 화면의 「이 브라우저에서 자동 로그인」과, 한 브라우저에서 학생과 관리자를 번갈아 쓰는 경우입니다.
학생은 이 시험이 만드는 가짜 학생이고, 회원 서버와 저장 서버는 실제 코드를 시험용 D1으로 돌립니다(konto-server.mjs). 말하기 서버만 흉내 내며, 바깥으로 나가는 요청은 모두 막습니다.
준비: pip install playwright cryptography, Node 22.5 이상, 크롬(환경 변수 CHROME, 없으면 /usr/bin/google-chrome), SODA-LERNPORTAL 저장소(적지 않으면 이 저장소 옆 폴더)."""
import atexit, base64, hashlib, json, mimetypes, os, re, shutil, subprocess, sys, tempfile, time, unicodedata, urllib.error, urllib.parse, urllib.request
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); LW = os.path.dirname(os.path.dirname(HERE)); UP = os.path.dirname(LW)
PO = next((d for d in sys.argv[1:] + [UP + '/SODA-LERNPORTAL', UP + '/soda-lernportal'] if os.path.isfile(d + '/sync.js')), None) or sys.exit('SODA-LERNPORTAL 폴더를 적어 주세요')
ORG = 'https://sophiadeutschakademie.github.io'; HOME = ORG + '/SODA-Lehrwerk/'; KONTO = HOME + 'konto/'; PORTAL = ORG + '/SODA-LERNPORTAL/'
PORT = 8791; API = f'http://127.0.0.1:{PORT}'
for t, e in (('text/javascript', '.js'), ('font/woff2', '.woff2')): mimetypes.add_type(t, e)

# ── 가짜 학생 파일(형식은 SODA-LERNPORTAL tools/hareport.py 와 같음)
TMP = tempfile.mkdtemp(); atexit.register(shutil.rmtree, TMP, True); DATA = TMP + '/data'; os.makedirs(DATA); W = {}
def sid_of(s): return hashlib.pbkdf2_hmac('sha256', re.sub(r'\s+', '', unicodedata.normalize('NFKC', s)).lower().encode(), b'ha-report-id-v1', 200000, dklen=10).hex()
def put(name, pw, obj):
    sid, salt, iv = sid_of(name), os.urandom(16), os.urandom(12); key = hashlib.pbkdf2_hmac('sha256', pw.encode(), salt, 600000, dklen=32)
    open(f'{DATA}/{sid}.bin', 'wb').write(salt + iv + AESGCM(key).encrypt(iv, json.dumps({'name': name, 'exams': [], 'reports': [], 'voka': [], **obj}).encode(), sid.encode()))
    W[name] = {'name': name, 'pw': pw, 'sid': sid, 'k': base64.b64encode(key).decode()}
put('홍길동', 'Abcde23456Fghij78kLm', {'level': 'A2', 'grammatik': []}); put('김두리', 'Zxcvb98765Qwert43pAs', {'level': 'B1', 'sprechen': {'id': 'sprech-duri', 'pw': 'nur-ein-test'}})
put('Anna Weber', 'Mnbvc24680Lkjhg97qRs', {'level': 'B2'}); put('시험관리자', 'Nur-Ein-Test-2026', {'role': 'admin', 'level': '-', 'teacher': {'sid': '0' * 20, 'k': 'bnVyIGVpbiBUZXN0'}})
put('새관리자', 'Nur-Ein-Test-2027', {'role': 'admin', 'level': '-'}); open(f'{DATA}/{sid_of("지운학생")}.bin', 'wb').write(os.urandom(4000))
json.dump(W, open(TMP + '/info.json', 'w'))
srv = subprocess.Popen(['node', HERE + '/konto-server.mjs', str(PORT), PO, DATA, TMP + '/info.json'], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True); atexit.register(srv.kill)
assert 'ready' in srv.stdout.readline()
WEB = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def api(p): return json.loads(WEB.open(API + p).read())
def sql(db, q): return api(f'/__sql?db={db}&q=' + urllib.parse.quote(q))

# ── 브라우저: 이 사이트의 파일은 두 저장소에서, 서버로 가는 요청은 시험 서버로
SERVER = {'https://soda-members.windschlaf.workers.dev': '/m', 'https://soda-sync.windschlaf.workers.dev': '/s', 'https://sprechen.windschlaf.workers.dev': '/sp'}
def new(br, w=390, h=844):
    c = br.new_context(viewport={'width': w, 'height': h}, locale='ko-KR', timezone_id='Asia/Seoul', service_workers='block'); c.cut = False; c.bad = None; c.errs = []
    def handle(r):
        q, u = r.request, r.request.url
        for a, b in SERVER.items():
            if not u.startswith(a): continue
            if c.bad and u.endswith(c.bad): return r.abort()
            try: x = WEB.open(urllib.request.Request(API + b + u[len(a):], data=q.post_data_buffer if q.method == 'POST' else None, method=q.method, headers={'Origin': ORG, 'Content-Type': q.headers.get('content-type', 'text/plain')}), timeout=30)
            except urllib.error.HTTPError as e: x = e
            except Exception: return r.abort()
            return r.fulfill(status=x.status, body=x.read(), headers={k: v for k, v in x.headers.items() if k.lower().startswith(('content-type', 'access-control', 'cache'))})
        p = urllib.parse.unquote(urllib.parse.urlparse(u).path)
        if not u.startswith(ORG) or (c.cut and '/data/' in p): return r.abort()
        for a, b in (('/SODA-LERNPORTAL/data/', DATA + '/'), ('/SODA-LERNPORTAL/', PO + '/'), ('/SODA-Lehrwerk/', LW + '/')):
            if p.startswith(a):
                f = b + p[len(a):]; f += 'index.html' if f.endswith('/') else ''
                if os.path.isfile(f): return r.fulfill(status=200, body=open(f, 'rb').read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
        return r.fulfill(status=404, body='404')
    c.route('**/*', handle); c.on('weberror', lambda e: c.errs.append(str(e.error))); return c
# sync.js가 지켜보지 않는 읽기(_get)로 봅니다. 보통의 getItem으로 읽으면 「이 페이지가 쓰는 값」이 되어 페이지가 새로 불러와집니다
def ls(g, k): return g.evaluate("k=>{const v=window.SodaSync&&SodaSync._get?SodaSync._get(k):localStorage.getItem(k);try{return JSON.parse(v)}catch(e){return v}}", k)
fails = []; n = 0
def ok(c, m):
    global n; n += 1; print(('ok   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
def login(g, id, pw):
    g.fill('#liId', id); g.fill('#liPw', pw); g.click('#liBtn')
    g.wait_for_function("!document.getElementById('liBtn').disabled && (/err/.test(document.getElementById('liMsg').className) || !document.getElementById('account').hidden)", timeout=30000)
def out(g): g.click('#acOut'); g.wait_for_selector('#fLogin:not([hidden])')
def none(g): return ls(g, 'soda-portal:session') is None and ls(g, 'soda-member:session') is None

# ── 로그인한 뒤 브라우저에 남은 것과 서버로 간 요청. 시각과 토큰, 격언 번호(q)는 견주지 않음
KEYS = ['session', 'sync', 'gk', 'gate', 'seen', 'spn']
def result(g):
    o = {k: ls(g, 'soda-portal:' + k) for k in KEYS}; o['zert'] = ls(g, 'soda-sprechen:zert'); o['owner'] = (ls(g, 'soda-sync:s') or {}).get('owner'); s = o['session'] or {}
    o['12h'] = s.get('exp', 0) - s.get('at', 0) == 12 * 3600000
    for k, drop in (('session', 'at exp q'), ('sync', 'at tok exp'), ('seen', 't')):
        for d in drop.split(): (o[k] or {}).pop(d, None)
    if o['gate']: o['gate'] = o['gate'].split('|')[::2]
    if o['spn']: o['spn'] = list(o['spn'])
    o['calls'] = sorted(json.dumps([x['w'], x['p'], x['b'], x['st']], ensure_ascii=False, sort_keys=True) for x in api('/__log') if x['m'] == 'POST' and (x['w'] == 'sp' or x['p'] == '/token'))
    return o

with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
    print('— 학습 포탈에서 로그인한 것과 같은가')
    for typed, who, sp in [('홍길동', '홍길동', 'ok'), (' 홍 길동 ', '홍길동', 'ok'), ('김두리', '김두리', 'ok'), ('Anna Weber', 'Anna Weber', 'ok'), ('annaweber', 'Anna Weber', 'ok'), ('홍길동', '홍길동', 'no'), ('홍길동', '홍길동', 'busy'), ('시험관리자', '시험관리자', 'ok')]:
        api('/__ctl?sp=' + sp); api('/__log')
        c = new(br); g = c.new_page(); g.goto(PORTAL + '?next=/SODA-Lehrwerk/konto/'); g.fill('#uid', typed); g.fill('#pwi', W[who]['pw']); g.click('#go'); g.wait_for_url('**/konto/', timeout=30000); a = result(g); e = c.errs; c.close()
        c = new(br); g = c.new_page(); g.goto(KONTO + '#login'); login(g, typed, W[who]['pw']); b = result(g); e += c.errs; c.close()
        ok(a == b and a['12h'] and not e, f'{typed!r} (말하기 서버 {sp}): ' + ('같음' if a == b else '다름 ' + str({k: (a[k], b[k]) for k in a if a[k] != b[k]})) + (' ' + str(e) if e else ''))
    api('/__ctl?sp=ok')

    print('— 틀린 로그인')
    c = new(br); g = c.new_page(); g.goto(KONTO + '#login'); api('/__log'); P = W['홍길동']['pw']; msg = lambda: g.inner_text('#liMsg')
    login(g, '홍길동', P[:-1] + 'x'); m = msg(); ok('맞지 않습니다' in m and none(g), '틀린 비밀번호: ' + m)
    login(g, '없는이름', P); ok(msg() == m, '없는 이름도 같은 글'); login(g, '지운학생', P); ok(msg() == m, '지운 학생도 같은 글')
    login(g, 'niemand', 'falsch-123'); ok(msg() == '아이디나 비밀번호가 맞지 않습니다.' and none(g), '없는 회원 아이디: ' + msg())
    login(g, '새관리자', W['새관리자']['pw']); ok('학습 포탈에서 로그인' in msg() and none(g), '선생님 확인 파일이 없는 관리자: ' + msg())
    ok([(x['w'], x['p']) for x in api('/__log') if x['m'] == 'POST'] == [('m', '/login')], '틀린 학습 포탈 로그인은 어느 서버로도 가지 않음')
    c.cut = True; login(g, '홍길동', P); ok('연결하지 못했습니다' in msg() and none(g), '연결 실패: ' + msg()); c.cut = False
    g.fill('#liId', '홍길동'); g.click('#toRecover'); ok('선생님께' in msg() and g.is_visible('#fLogin'), '한글 이름으로 「비밀번호를 잊었어요」: ' + msg())
    ok(not c.errs, 'JS 오류 없음 ' + str(c.errs)); c.close()

    print('— 회원 로그인은 그대로인가, 한 기기를 번갈아 쓰면')
    KEY = 'soda-fehler:v1'; c = new(br); g = c.new_page(); g.goto(KONTO); ok(g.is_visible('#fSignup') and g.is_visible('#toLogin'), '처음 온 기기는 회원 가입 탭과 수강생 안내')
    g.fill('#suId', 'mina.kim'); g.fill('#suPw', 'nur-ein-test'); g.fill('#suPw2', 'nur-ein-test'); g.check('#suAge'); g.check('#suAgree'); g.click('#suBtn'); g.wait_for_selector('#codeView:not([hidden])', timeout=30000); rc = g.inner_text('#codeBox')
    q = c.new_page(); q.goto(PORTAL); q.fill('#uid', '김두리'); q.fill('#pwi', W['김두리']['pw']); q.click('#go'); q.wait_for_selector('#hgo', timeout=30000); q.wait_for_timeout(1000)
    ok(g.is_visible('#codeView') and g.inner_text('#codeBox') == rc, '다른 탭에서 학습 포탈에 로그인해도 복구 코드 화면이 그대로')
    g.check('#codeKept'); g.click('#codeDone'); ok(g.inner_text('#acId') == '김두리' and 'mina.kim' in g.inner_text('#portalNote') and g.is_hidden('#secPw'), '둘 다 로그인: 학습 포탈 계정이 먼저'); q.click('#out'); q.wait_for_selector('#lf')
    g.wait_for_function("document.getElementById('acId').textContent==='mina.kim'"); ok(g.is_visible('#secPw') and g.is_hidden('#acKind'), '학습 포탈에서 로그아웃하면 회원 계정이 보임'); q.close()
    g.goto(HOME + 'fehlerklinik/'); g.evaluate("k=>localStorage.setItem(k,JSON.stringify({v:1,it:{m1:[1,1,1,Date.now()]},log:[]}))", KEY); g.wait_for_timeout(4500); g.goto(KONTO); out(g)
    login(g, '홍길동', P); ok(ls(g, KEY) is None and g.inner_text('#acId') == '홍길동', '회원 다음에 로그인한 수강생에게 회원의 기록이 보이지 않음'); out(g)
    ok(all(ls(g, 'soda-portal:' + k) is None for k in ('session', 'sync', 'gk')), '로그아웃하면 로그인과 토큰이 지워짐')
    login(g, 'Mina.Kim', 'nur-ein-test'); ok(bool((ls(g, KEY) or {}).get('it', {}).get('m1')) and ls(g, 'soda-portal:session') is None, '회원이 다시 로그인하면 자기 기록이 돌아옴'); ok(not c.errs, 'JS 오류 없음 ' + str(c.errs)); c.close()

    print('— 회원 탈퇴')
    PW = 'nur-ein-test'; REC = "k=>localStorage.setItem(k,JSON.stringify({v:1,it:{w1:[1,1,1,Date.now()]},log:[]}))"; MS = 'soda-member:session'; PS = 'soda-portal:session'
    num = lambda q: sql('m', 'SELECT COUNT(*) AS n FROM ' + q)[0]['n']; owner = lambda g: (ls(g, 'soda-sync:s') or {}).get('owner'); uid = lambda id: sql('m', f"SELECT uid FROM members WHERE login='{id}'")[0]['uid']
    def join(g, id, rec=True):
        g.goto(KONTO); g.click('#tabSignup'); g.fill('#suId', id); g.fill('#suPw', PW); g.fill('#suPw2', PW); g.check('#suAge'); g.check('#suAgree'); g.click('#suBtn'); g.wait_for_selector('#codeView:not([hidden])', timeout=30000); g.check('#codeKept'); g.click('#codeDone')
        if rec: g.goto(HOME + 'fehlerklinik/'); g.evaluate(REC, KEY); g.wait_for_timeout(4500)
        return uid(id)
    def leave(g, pw=PW, id=None):
        if id is not None: g.fill('#wdId', id)
        g.fill('#wdPw', pw); g.check('#wdOk'); g.click('#wdBtn'); g.wait_for_function("!document.getElementById('wdBtn').disabled && (/err/.test(document.getElementById('wdMsg').className) || !document.getElementById('wdDone').hidden)", timeout=30000)
        return g.inner_text('#wdMsg') if g.is_hidden('#wdDone') else 'ok'
    BESIDE = """()=>{const a=document.querySelector('[data-mem="cta"]').getBoundingClientRect(),b=document.querySelector('.cta.wd').getBoundingClientRect(),t=document.querySelector('[data-mem="cta"] .mem-t');
        return a.top===b.top&&a.height===b.height&&b.left>a.right&&b.left-a.right<14&&b.right<=innerWidth&&document.documentElement.scrollWidth<=innerWidth&&t.scrollWidth<=t.clientWidth}"""
    c = new(br); g = c.new_page(); g.goto(HOME); g.wait_for_timeout(1700); bad = []
    for w in (320, 340, 341, 360, 390, 430, 560, 561, 768, 1240, 1440):
        g.set_viewport_size({'width': w, 'height': 800})
        if not g.evaluate(BESIDE): bad.append(w)
    ok(not bad, '표지의 「회원 탈퇴」가 「회원 가입 · 로그인」 바로 옆(폭 320–1440px)' + (' 아닌 폭 ' + str(bad) if bad else '')); g.set_viewport_size({'width': 390, 'height': 844})
    A = join(g, 'weg.eins'); ok(num(f"kv WHERE sid='{A}'") > 0 and num(f"sessions WHERE uid='{A}'") == 1, '다른 기기에서 가입하고 공부한 회원을 만듦')
    d = new(br); k = d.new_page(); k.goto(HOME); k.click('.cta.wd'); k.wait_for_selector('#fOut:not([hidden])'); ok(k.get_attribute('#tabOut', 'aria-selected') == 'true' and k.is_visible('.tabs') and k.is_disabled('#wdBtn') and k.is_hidden('#wdBack') and k.is_hidden('#wdPortal'), '로그인하지 않은 기기: 표지의 버튼을 누르면 탈퇴 탭. 확인을 체크하기 전에는 버튼이 눌리지 않음')
    k.reload(); k.wait_for_selector('#fOut:not([hidden])'); k.click('#tabLogin'); k.reload(); k.wait_for_selector('#fSignup:not([hidden])'); ok(k.is_hidden('#fOut') and 'austritt' not in k.url, '다른 탭으로 옮긴 뒤 새로 고치면 탈퇴 탭이 다시 열리지 않음'); k.click('#tabOut')
    m = leave(k, PW, '홍길동'); ok('선생님께' in m, '한글 이름(학습 포탈 아이디): ' + m); m = leave(k, PW, 'ab'); ok('아이디를' in m, '아이디 형식이 아님: ' + m); m = leave(k, 'falsch-123', 'weg.eins'); ok('맞지 않습니다' in m and num(f"members WHERE uid='{A}'") == 1, '틀린 비밀번호: ' + m)
    d.bad = '/withdraw'; m = leave(k); d.bad = None; k.wait_for_timeout(500); ok('연결하지 못했습니다' in m and num(f"members WHERE uid='{A}'") == 1 and num(f"sessions WHERE uid='{A}'") == 1, '도중에 연결이 끊기면 계정은 그대로, 탈퇴하려고 잠깐 한 로그인은 서버에 남지 않음: ' + m)
    m = leave(k); ok(m == 'ok' and none(k) and owner(k) is None and all(num(f"{t}='{A}'") == 0 for t in ('members WHERE uid', 'sessions WHERE uid', 'kv WHERE sid', 'kvrev WHERE sid', 'act WHERE uid')), '로그인하지 않고 아이디와 비밀번호로 탈퇴: 서버의 계정 · 로그인 · 학습 기록이 모두 지워지고 이 기기에 로그인이 남지 않음')
    k.click('#wdDone a'); k.wait_for_selector('#inhalt:not([hidden])'); ok(k.url.endswith('/SODA-Lehrwerk/#inhalt'), '「홈으로」'); ok(not d.errs, 'JS 오류 없음 ' + str(d.errs)); d.close()
    g.goto(KONTO); g.wait_for_selector('#fLogin:not([hidden])'); ok('끝났습니다' in g.inner_text('#liMsg') and bool(ls(g, KEY)), '탈퇴한 회원으로 로그인되어 있던 다른 기기: 로그인 탭으로 가고 그 기기의 학습 기록은 남음'); c.close()
    c = new(br); g = c.new_page(); B = join(g, 'weg.zwei'); g.goto(KONTO); g.click('#acWd'); ok(g.input_value('#wdId') == 'weg.zwei' and not g.is_editable('#wdId') and g.is_hidden('.tabs') and g.inner_text('#title') == '회원 탈퇴', '회원으로 로그인한 기기: 「내 계정」의 버튼을 누르면 그 아이디로 고정된 탈퇴 칸')
    g.click('#wdBack'); ok(g.inner_text('#acId') == 'weg.zwei' and g.is_hidden('#fOut'), '「내 계정으로 돌아가기」'); g.click('#acWd'); g.click('#wdRecover'); g.click('#backLogin'); ok(g.is_visible('#account'), '「비밀번호를 잊었어요」에서 돌아오면 내 계정'); g.goto(HOME); g.click('.cta.wd'); g.wait_for_selector('#fOut:not([hidden])')
    m = leave(g, 'falsch-123'); ok('맞지 않습니다' in m and bool(ls(g, MS)), '틀린 비밀번호: ' + m); m = leave(g); ok(m == 'ok' and ls(g, MS) is None and owner(g) is None and bool((ls(g, KEY) or {}).get('it', {}).get('w1')) and num(f"members WHERE uid='{B}'") + num(f"kv WHERE sid='{B}'") == 0, '탈퇴: 서버 기록은 지워지고 이 기기의 학습 기록은 남으며 기기 주인 표시가 지워짐')
    g.goto(HOME); ok(g.inner_text('[data-mem="cta"] .mem-t') == '회원 가입 · 로그인' and g.is_visible('.cta.wd'), '탈퇴한 뒤 표지')
    C = join(g, 'weg.drei', False); g.goto(KONTO); g.wait_for_timeout(600); sql('m', f"DELETE FROM sessions WHERE uid='{C}'"); g.click('#acWd'); m = leave(g); ok(m == 'ok' and none(g) and num(f"members WHERE uid='{C}'") == 0, '이 기기의 로그인이 서버에서 끝났어도 아이디와 비밀번호로 이어서 탈퇴')
    V = join(g, 'weg.vier', False); q = c.new_page(); q.goto(PORTAL); q.fill('#uid', '김두리'); q.fill('#pwi', W['김두리']['pw']); q.click('#go'); q.wait_for_selector('#hgo', timeout=30000); q.close(); g.goto(KONTO); g.click('#acWd')
    ok(g.input_value('#wdId') == 'weg.vier' and '학습 포탈 계정은 그대로' in g.inner_text('#wdPortal') and g.is_hidden('#portalNote') and g.is_hidden('#wdKeep'), '둘 다 로그인: ' + g.inner_text('#wdPortal')); m = leave(g); ok(m == 'ok' and ls(g, MS) is None and ls(g, PS)['sid'] == W['김두리']['sid'] and owner(g) == W['김두리']['sid'] and num(f"members WHERE uid='{V}'") == 0, '회원만 탈퇴하고 학습 포탈 로그인과 그 학생의 기록은 그대로')
    g.goto(KONTO); ok(g.is_visible('#acWd') and g.inner_text('#acId') == '김두리', '수강생의 「내 계정」에도 버튼이 보임'); g.click('#acWd'); ok('선생님께' in g.inner_text('#wdPortal') and g.input_value('#wdId') == '' and g.is_editable('#wdId') and g.is_hidden('#wdIdP'), '수강생: ' + g.inner_text('#wdPortal')); g.click('#wdBack'); out(g)
    login(g, '시험관리자', W['시험관리자']['pw']); ok(g.is_visible('#acWd') and g.is_hidden('#acFlush'), '관리자의 「내 계정」에도 버튼이 보임'); g.goto(HOME); ok(g.is_visible('.cta.wd') and g.inner_text('[data-mem="cta"] .mem-t') == '관리자', '관리자로 로그인한 표지에도 버튼이 보임'); ok(not c.errs, 'JS 오류 없음 ' + str(c.errs)); c.close()

    print('— 로그인한 뒤 다른 화면')
    c = new(br); g = c.new_page(); g.goto(HOME); mem = lambda: g.get_attribute('[data-mem="pill"]', 'aria-label'); cta = lambda: g.inner_text('[data-mem="cta"] .mem-t')
    g.evaluate("k=>localStorage.setItem(k,JSON.stringify({v:1,it:{h1:[1,1,1,Date.now()]},log:[]}))", KEY); ok(cta() == '회원 가입 · 로그인', '로그인 전 표지 버튼: ' + cta())
    g.goto(KONTO + '?next=/SODA-Lehrwerk/vokalab/#login'); g.fill('#liId', '홍길동'); g.fill('#liPw', P); g.click('#liBtn'); g.wait_for_url('**/vokalab/', timeout=30000); g.wait_for_timeout(1200); g.click('text=시작하기')
    g.wait_for_function("[...document.querySelectorAll('.vs-b[data-vs]')].some(e=>/자동 저장됨/.test(e.textContent))", timeout=15000); ok(True, 'VOKALAB으로 돌아가 자동 저장'); ok(g.evaluate('SODAPortal.user().id') == '홍길동', '선생님께 제출하는 이름: 홍길동')
    ok([x['k'] for x in sql('s', f"SELECT k FROM kv WHERE sid='{W['홍길동']['sid']}'")] == [KEY], '로그인 전에 이 기기에서 공부한 기록이 학습 포탈 저장 서버로 감')
    g.goto(HOME + 'aussprachetraining/'); g.wait_for_function('window.AusWer'); ok(g.evaluate('AusWer.id()') == 's' + W['홍길동']['sid'] and len(g.evaluate('AusWer.token()')) > 20, '발음 훈련: 채점 받을 수 있음')
    g.goto(HOME + '#inhalt'); g.wait_for_timeout(400); ok(mem() == '내 계정 홍길동', '목차의 회원 버튼: ' + mem()); g.goto(PORTAL); g.wait_for_selector('#hgo'); ok('바로 열립니다' in g.inner_text('#spst'), '학습 포탈이 로그인 화면 없이 열림. ' + g.inner_text('#spst'))
    g.evaluate("()=>{const k='soda-portal:session',s=JSON.parse(localStorage.getItem(k));s.exp=Date.now()-1;localStorage.setItem(k,JSON.stringify(s))}"); g.goto(HOME + '#inhalt'); g.wait_for_timeout(400); ok(mem() == '회원 가입 또는 로그인', '12시간이 지나면 로그인 전으로: ' + mem())
    g.goto(KONTO); ok(g.is_visible('#fLogin') and g.is_hidden('#fSignup'), '로그인한 적이 있는 기기는 로그인 탭부터')
    ok(not c.errs, 'JS 오류 없음 ' + str(c.errs)); c.close()

    print('— 학습 포탈의 자동 로그인')
    AUTO = 'soda-portal:auto'; NEXT = '?next=/SODA-Lehrwerk/konto/'
    def enter(g, id, on, sel='#hgo'):
        g.fill('#uid', id); g.fill('#pwi', W[id]['pw'])
        if (g.get_attribute('#al', 'aria-checked') == 'true') != on: g.click('#al')
        g.click('#go'); g.wait_for_selector(sel, timeout=30000)
    def later(g, q='', sel='#hgo'): g.evaluate("k=>{const s=JSON.parse(localStorage.getItem(k));s.exp=Date.now()-1;localStorage.setItem(k,JSON.stringify(s))}", 'soda-portal:session'); g.goto(PORTAL + q); g.wait_for_selector(sel, timeout=30000)
    c = new(br); g = c.new_page(); g.goto(PORTAL); g.wait_for_selector('#lf'); ok(g.get_attribute('#al', 'aria-checked') == 'false', '버튼은 처음에 꺼져 있음')
    enter(g, '홍길동', False); ok(ls(g, AUTO) is None, '끄고 로그인하면 남기지 않음'); later(g, sel='#lf'); ok(True, '꺼 두면 12시간 뒤 로그인 화면')
    api('/__log'); g.goto(PORTAL + NEXT); enter(g, '홍길동', True, '#account:not([hidden])'); a = result(g); r = ls(g, AUTO); ok(r['sid'] == W['홍길동']['sid'] and P not in json.dumps(r), '켜고 로그인하면 남기되 비밀번호는 보이지 않음')
    later(g, NEXT, '#account:not([hidden])'); b = result(g); ok(a == b and a['12h'], '12시간 뒤 입력 없이 로그인한 결과가 손으로 로그인한 것과 ' + ('같음' if a == b else '다름 ' + str({k: (a[k], b[k]) for k in a if a[k] != b[k]})))
    g.goto(PORTAL); g.wait_for_selector('#hrec'); put('홍길동', P, {'level': 'A2', 'grammatik': []}); g.click('#hrec'); g.wait_for_selector('#mt', timeout=30000); ok(ls(g, AUTO) == r, '학생 파일을 새로 저장한 뒤에도 비밀번호를 묻지 않고 학습 기록이 열림')
    c.cut = True; later(g, sel='#ar:visible'); ok(ls(g, AUTO) == r, '연결 실패: ' + g.inner_text('#aw')); c.cut = False; g.click('#ar'); g.wait_for_selector('#hgo', timeout=30000); ok(True, '「다시 시도」로 로그인')
    g.goto(KONTO); out(g); ok(ls(g, AUTO) is None, '회원 화면에서 로그아웃하면 꺼짐'); g.goto(PORTAL); g.wait_for_selector('#lf'); enter(g, '홍길동', True); g.click('#out'); g.wait_for_selector('#lf'); ok(ls(g, AUTO) is None, '학습 포탈에서 로그아웃하면 꺼짐')
    enter(g, '홍길동', True); later(g, 'x', 'body'); g.goto(KONTO + '#login'); login(g, '홍길동', P); same = bool(ls(g, AUTO)); later(g, 'x', 'body'); g.goto(KONTO + '#login'); login(g, '김두리', W['김두리']['pw']); ok(same and ls(g, AUTO) is None, '회원 화면에서 같은 학생이 로그인하면 그대로, 다른 학생이 로그인하면 꺼짐'); out(g)
    g.goto(PORTAL); g.wait_for_selector('#lf'); enter(g, '홍길동', True); put('홍길동', 'Neu45Kennwort67Abcd8e', {'level': 'A2'}); later(g, sel='#lf'); ok('맞지 않아' in g.inner_text('.lg-note') and g.input_value('#uid') == '홍길동' and ls(g, AUTO) is None, '비밀번호가 바뀌면 로그인 화면: ' + g.inner_text('.lg-note'))
    ok(not c.errs, 'JS 오류 없음 ' + str(c.errs)); c.close()

    print('— 학생과 관리자를 한 브라우저에서 번갈아 쓰기')
    ADM = 'soda-portal:auto-admin'; SES = 'soda-portal:session'; AD = '.vhead.adm'; HG = W['홍길동']; asked = []; yes = [True]
    def box(d): asked.append(d.message); d.accept() if yes[0] else d.dismiss()
    def page(c): g = c.new_page(); g.on('dialog', box); g.goto(PORTAL); return g
    def go(g, side, sel): g.click(f'[data-side="{side}"]'); g.wait_for_selector(sel, timeout=30000)
    def again(g, sel, q=''): g.goto(PORTAL + '?x' + q); g.wait_for_selector(sel, timeout=30000)
    def quit(g, a, sel='#lf'): asked.clear(); yes[0] = a; g.click('#out'); g.wait_for_timeout(400); g.wait_for_selector(sel, timeout=15000); return bool(asked)
    c = new(br); g = page(c); g.wait_for_selector('#lf'); yes[0] = False; enter(g, '시험관리자', True, AD); ok('선생님만 쓰는 기기' in asked[0] and ls(g, ADM) is None and '다 본 뒤에는 로그아웃' in g.inner_text('.foot'), '관리자가 처음 켜면 묻고, 취소하면 로그인만 함')
    ok(not quit(g, True), '켜지 않은 관리자의 로그아웃은 묻지 않음'); enter(g, '시험관리자', True, AD); r = ls(g, ADM); ok(bool(asked) and r['sid'] == W['시험관리자']['sid'] and W['시험관리자']['pw'] not in json.dumps(r) and ls(g, SES) is None, '확인하면 켜짐. 로그인 정보로는 남기지 않고 비밀번호는 보이지 않음')
    g.reload(); g.wait_for_selector(AD, timeout=30000); ok(True, '새로 고쳐도 입력 없이 관리자 화면'); go(g, 'new', '#lf'); ok(g.is_visible('#lm') and bool(ls(g, ADM)), '「학생 로그인」: 로그인 화면에 「관리자로 로그인」이 있고 관리자 것은 그대로')
    enter(g, '홍길동', True); a, b = ls(g, SES), ls(g, AUTO); go(g, 'adm', AD); ok(ls(g, SES) == a and ls(g, AUTO) == b and bool(ls(g, ADM)), '「관리자 화면」: 학생의 로그인과 자동 로그인이 그대로'); again(g, AD); ok(True, '다시 열면 마지막으로 쓴 관리자 화면')
    go(g, 'stu', '#hgo'); ok(ls(g, SES)['at'] == a['at'], '「홍길동 화면」: 다시 로그인하지 않고 바로'); again(g, '#hgo'); later(g); ok(bool(ls(g, ADM)), '12시간 뒤에는 마지막으로 쓴 학생으로 자동 로그인, 관리자 것은 그대로')
    go(g, 'adm', AD)
    with c.expect_page() as w: g.click('#al-gr a')
    w.value.close(); ok(ls(g, SES).get('t') == 1 and ls(g, AUTO) == b, '관리자 화면의 SODA GRAMMATIK은 학생이 아니라 선생님으로 열림'); go(g, 'stu', '#hgo'); ok(ls(g, SES)['sid'] == HG['sid'], '그 뒤에도 「홍길동 화면」은 입력 없이 열림')
    go(g, 'adm', AD); g.evaluate("k=>{const s=JSON.parse(localStorage.getItem(k));s.exp=Date.now()-1;localStorage.setItem(k,JSON.stringify(s))}", SES); g.goto(PORTAL + NEXT); g.wait_for_selector('#account:not([hidden])', timeout=30000); ok(g.inner_text('#acId') == '홍길동', '다른 학습 앱이 로그인하러 보내면 학생으로'); again(g, '#hgo')
    ok(quit(g, False, '#hgo') and bool(ls(g, AUTO)), '선생님 기기에서는 로그아웃을 먼저 물음: ' + asked[0].split('\n')[0]); ok(quit(g, True) and ls(g, AUTO) is None and ls(g, SES) is None and bool(ls(g, ADM)), '학생이 로그아웃하면 학생 것만 꺼짐'); g.click('#lm'); g.wait_for_selector(AD, timeout=30000)
    ok(quit(g, False, AD) and bool(ls(g, ADM)) and quit(g, True) and ls(g, ADM) is None, '관리자가 로그아웃하면 관리자 것이 꺼짐'); again(g, '#lf'); ok(g.query_selector('.lg-sv') is None and g.get_attribute('#al', 'aria-checked') == 'false', '둘 다 꺼지면 처음의 로그인 화면')
    enter(g, '홍길동', True); b = ls(g, AUTO); ok(g.query_selector('[data-side]') is None, '학생만 켠 기기에는 관리자 버튼이 없음'); c.cut = True; later(g, sel='#ar:visible'); c.cut = False; g.click('#ax'); enter(g, '시험관리자', False, AD); ok(ls(g, AUTO) == b and ls(g, ADM) is None, '관리자가 끄고 로그인해도 학생의 자동 로그인은 그대로'); ok(not quit(g, False) and ls(g, AUTO) == b, '그 관리자가 로그아웃해도 그대로(묻지 않음)'); g.click('#ls'); g.wait_for_selector('#hgo', timeout=30000)
    g.goto(KONTO); out(g); login(g, '시험관리자', W['시험관리자']['pw']); again(g, '#lf'); enter(g, '홍길동', True); b = ls(g, AUTO); g.evaluate("k=>localStorage.removeItem(k)", SES); g.goto(KONTO + '#login'); login(g, '시험관리자', W['시험관리자']['pw']); d = ls(g, AUTO) == b and ls(g, SES).get('t') == 1; out(g); ok(d and ls(g, AUTO) == b, '회원 화면에서 관리자가 로그인하고 로그아웃해도 학생의 자동 로그인은 그대로')
    again(g, '#hgo'); k = c.new_page(); k.goto(KONTO); k.wait_for_selector('#account:not([hidden])'); k.evaluate("k=>{const v=localStorage.getItem(k);localStorage.removeItem(k);localStorage.setItem(k,v)}", SES); k.wait_for_timeout(1000); ok(ls(k, AUTO) == b and bool(ls(k, SES)) and g.is_visible('#hgo'), '다른 탭이 로그인 정보를 지웠다가 바로 다시 적어도 포탈이 로그아웃하지 않음')
    out(k); g.wait_for_selector('#lf'); ok(ls(k, AUTO) is None, '다른 탭에서 로그아웃하면 포탈도 로그인 화면'); k.close(); yes[0] = True; enter(g, '시험관리자', True, AD); g.evaluate("k=>{const a=JSON.parse(localStorage.getItem(k));a.at-=31*864e5;localStorage.setItem(k,JSON.stringify(a))}", ADM); again(g, '#lf'); ok(ls(g, ADM) is None, '관리자 것은 30일 동안 열지 않으면 꺼짐')
    ok(not c.errs, 'JS 오류 없음 ' + str(c.errs)); c.close(); br.close()
print(f'\n{n}개 가운데 {len(fails)}개 실패' + ''.join('\n  - ' + x for x in fails)); sys.exit(1 if fails else 0)
