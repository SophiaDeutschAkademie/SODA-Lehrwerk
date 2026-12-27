#!/usr/bin/env python3
"""복습 알림 화면 시험: python3 tools/lern-test/alarm.test.py

실제 브라우저(크롬, playwright)로 목차 · 오늘 복습 · 학습 앱을 열어 켜기 → 확인 알림 → 시각 바꾸기 → 정한 시각의 알림 → 알림 띄우기 →
마친 날 → 눌러 들어온 수 → 끄기 → 실패와 지원하지 않는 화면을 봅니다. 서버는 alarm-server.mjs 가 실제 worker.js 로 답합니다.
알림 등록(PushManager)만 흉내 내고 바깥으로 나가는 요청은 모두 막으므로, 실제 알림과 접속자 수에는 아무 영향이 없습니다.
준비: pip install playwright, Node 22.5 이상, 크롬(경로는 환경 변수 CHROME, 없으면 /usr/bin/google-chrome). 화면 그림을 남기려면 SHOTS=폴더."""
import json, os, subprocess, sys, time, urllib.error, urllib.request
os.environ['PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS'] = '1'
from playwright.sync_api import sync_playwright
PORT = 8123; B = f'http://localhost:{PORT}'; SITE = B + '/SODA-Lehrwerk/'
OUT = os.environ.get('SHOTS', '')
if OUT: os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
import atexit
srv = subprocess.Popen(['node', os.path.join(HERE, 'alarm-server.mjs'), str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
atexit.register(srv.kill)
assert "ready" in srv.stdout.readline()
def get(p): return json.loads(urllib.request.urlopen(B + p).read())
def post(p, b): return urllib.request.urlopen(urllib.request.Request(B + p, data=b.encode(), method='POST')).read().decode()
n = 0
def ok(c, m):
    global n
    n += 1
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: fails.append(m)
fails = []
def shot(page, name):
    if OUT: page.screenshot(path=OUT + name)
STUB = '''(() => {
  const KEY = '__fakesub';
  const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');
  let mem = null;
  const mk = o => ({ endpoint: o.endpoint, options: { applicationServerKey: null, userVisibleOnly: true }, toJSON() { return { endpoint: o.endpoint, keys: o.keys }; }, unsubscribe() { sessionStorage.removeItem(KEY); window.name=''; localStorage; document.cookie='fakesub=;path=/;max-age=0'; mem=null; return Promise.resolve(true); } });
  const load = () => { const m = /(?:^|; )fakesub=([^;]*)/.exec(document.cookie); return m ? JSON.parse(decodeURIComponent(m[1])) : null; };
  PushManager.prototype.getSubscription = async function () { const o = load(); return o ? mk(o) : null; };
  PushManager.prototype.subscribe = async function (opt) {
    window.__subscribed = (window.__subscribed||0)+1; window.__key = opt.applicationServerKey && opt.applicationServerKey.length;
    const kp = await crypto.subtle.generateKey({ name:'ECDH', namedCurve:'P-256' }, true, ['deriveBits']);
    const raw = await crypto.subtle.exportKey('raw', kp.publicKey), jwk = await crypto.subtle.exportKey('jwk', kp.privateKey), auth = crypto.getRandomValues(new Uint8Array(16));
    await fetch('%s/__/dev', { method:'POST', body: JSON.stringify({ d: jwk.d, auth: b64(auth) }) });
    const o = { endpoint: 'https://fcm.googleapis.com/fcm/send/e2e' + Math.random().toString(36).slice(2), keys: { p256dh: b64(raw), auth: b64(auth) } };
    document.cookie = 'fakesub=' + encodeURIComponent(JSON.stringify(o)) + ';path=/;max-age=86400';
    return mk(o);
  };
})();''' % B
def route(ctx):
    def h(r):
        q = r.request; u = q.url
        if u.startswith('https://soda-counter.windschlaf.workers.dev/'):
            p = u[len('https://soda-counter.windschlaf.workers.dev'):]
            try:
                rq = urllib.request.Request(B + '/worker' + p, data=(q.post_data or '').encode() if q.method == 'POST' else None, method=q.method)
                res = urllib.request.urlopen(rq); body, st = res.read(), res.status
            except urllib.error.HTTPError as e: body, st = e.read(), e.code
            return r.fulfill(status=st, body=body, headers={'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'})
        if u.startswith(B): return r.continue_()
        return r.abort()
    ctx.route('**/*', h)
now = int(time.time() * 1000)
SEED = '''(() => { if (localStorage.getItem('__seed')) return; localStorage.setItem('__seed','1'); localStorage.setItem('soda-theme','%s');
 const D=86400000, off=new Date().getTimezoneOffset()*60000, T=Math.floor((Date.now()-off)/D);
 localStorage.setItem('soda-wdh:v1', JSON.stringify({v:1,q:{'fk:1':[0,T-1,Date.now()-2*D],'fk:2':[0,T,Date.now()-D],'fk:3':[1,T+2,Date.now()-D]},s:{},log:[]}));
 localStorage.setItem('soda-nvv-leitner-v2', JSON.stringify({'A1|Hunger haben':{b:1,due:T}}));
 localStorage.setItem('voka-heute', JSON.stringify({v:1,id:'all',label:'A2',x:0,q:20,n:5,r:3,t:Date.now()-60000}));
 localStorage.setItem('soda-fehler:v1', JSON.stringify({v:1,it:{},log:[{t:Date.now()-3600000}]}));
})();'''
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox'])
    ctx = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR', timezone_id='Asia/Seoul', is_mobile=True, has_touch=True)
    ctx.grant_permissions(['notifications'], origin=B)
    ctx.add_init_script(STUB); ctx.add_init_script(SEED % 'light'); route(ctx)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    # 1. 목차의 줄
    pg.goto(SITE + '#inhalt'); pg.wait_for_selector('[data-er]', timeout=8000)
    row = pg.locator('[data-er]'); ok('켜기' in row.inner_text() and '알림' in row.inner_text(), '목차에 알림 줄: ' + row.inner_text().replace('\n', ' | '))
    shot(pg, '/home-off.png')
    ok(get('/__/state')['subs'] == [], '아직 서버에 없음')
    row.click(); pg.wait_for_function("window.SodaErin.state().on===true && !window.SodaErin.state().busy", timeout=8000)
    s = get('/__/state'); ok(len(s['subs']) == 1 and s['subs'][0]['at'] == 1200 and s['subs'][0]['tz'] == 'Asia/Seoul', '켜짐: 서버에 한 대, 오후 8시, 서울')
    ok(len(s['pushes']) == 1 and s['pushes'][0]['msg']['notification']['title'] == '복습 알림을 켰어요', '확인 알림: ' + json.dumps(s['pushes'][0]['msg'], ensure_ascii=False)[:160])
    due = json.loads(s['due'][0]['due']); ok(due['r'][:4] == [2, 2, 3, 3] and due['k'][0] == 1 and due['v'][0] == 20 and due['v'][2] == 5, '남은 수: ' + json.dumps(due))
    ok(pg.evaluate('window.__key') == 65, '공개 열쇠 65바이트')
    t = pg.locator('[href="wiederholung/#alarm"]').inner_text(); ok('오후 8시' in t and '시각 바꾸기' in t, '켠 뒤의 줄: ' + t.replace('\n', ' | '))
    shot(pg, '/home-on.png')
    ck = pg.evaluate('document.cookie'); ok('soda_erin=' in ck, '쿠키'); g = pg.evaluate("JSON.parse(localStorage.getItem('soda-erin:v1')).g"); ok(s['subs'][0]['g'] == g, '묶음 번호가 같음')
    # 2. 오늘 복습의 칸
    pg.locator('[href="wiederholung/#alarm"]').click(); pg.wait_for_selector('.er-sw[aria-checked="true"]')
    pg.wait_for_timeout(700); shot(pg, '/wdh-on.png')
    ok(pg.locator('.er-t select').input_value() == '1200', '시각 고르는 칸')
    pg.locator('.er-t select').select_option('1290'); pg.wait_for_function("document.querySelector('.er-n').textContent.includes('바꿨어요')")
    s = get('/__/state'); ok(s['subs'][0]['at'] == 1290 and len(s['subs']) == 1, '오후 9시 30분으로 바꿈')
    ok(len(s['pushes']) == 1, '시각만 바꾸면 확인 알림을 다시 보내지 않음')
    # 3. 정한 시각에 알림
    nx = s['subs'][0]['nx']; ok(post('/__/cron', str(nx - 60000)) == '0' and post('/__/cron', str(nx + 1000)) == '1', '정한 시각에 하나')
    m = get('/__/state')['pushes'][-1]['msg']['notification']; ok(m['body'] == '복습 문항 2개, 표현 카드 1장, 단어 15개', '알림 글: ' + m['body'])
    # 4. 서비스워커가 띄우는지(CDP 로 알림을 전달)
    pg.goto(SITE + 'wiederholung/'); pg.wait_for_selector('.er-sw')
    cdp = ctx.new_cdp_session(pg); regs = []
    cdp.on('ServiceWorker.workerRegistrationUpdated', lambda e: regs.extend(e['registrations'])); cdp.send('ServiceWorker.enable'); pg.wait_for_timeout(500)
    mine = [r for r in regs if r['scopeURL'].endswith('assets/lern/')]; ok(len(mine) >= 1 and all(r['scopeURL'].endswith('assets/lern/') for r in regs), '서비스워커 범위: ' + str(sorted({r['scopeURL'] for r in regs})))
    cdp.send('ServiceWorker.deliverPushMessage', {'origin': B, 'registrationId': mine[0]['registrationId'], 'data': json.dumps(get('/__/state')['pushes'][-1]['msg'])}); pg.wait_for_timeout(900)
    nt = pg.evaluate("navigator.serviceWorker.getRegistration('%sassets/lern/').then(r=>r.getNotifications()).then(l=>l.map(x=>[x.title,x.body,x.tag,x.lang,x.icon,x.data&&x.data.url]))" % SITE)
    ok(len(nt) == 1 and nt[0][0] == '오늘 복습할 것이 남아 있어요' and nt[0][2] == 'soda-erinnerung', '띄운 알림: ' + json.dumps(nt, ensure_ascii=False))
    ok(pg.evaluate('navigator.serviceWorker.controller') is None, '페이지를 맡지 않음')
    # 5. 복습을 마치면 서버의 수가 0, 다음 날 알림 없음
    pg.evaluate('''() => { const o=JSON.parse(localStorage.getItem('soda-wdh:v1')); const T=Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000); Object.keys(o.q).forEach(k=>{o.q[k]=[2,T+7,Date.now()]}); localStorage.setItem('soda-wdh:v1',JSON.stringify(o)); localStorage.setItem('soda-nvv-leitner-v2','{}'); const v=JSON.parse(localStorage.getItem('voka-heute')); v.n=20; v.t=Date.now(); localStorage.setItem('voka-heute',JSON.stringify(v)); }''')
    pg.wait_for_timeout(2600)
    pg.goto(SITE + 'mein-lernen/'); pg.wait_for_timeout(600)      # 페이지를 떠날 때 보냄
    d2 = json.loads(get('/__/state')['due'][0]['due']); ok(d2['r'][0] == 0 and d2['v'][2] == 20, '떠날 때 새 수를 보냄: ' + json.dumps(d2))
    # 6. 알림을 눌러 들어온 수, 주소 정리
    pg.goto(SITE + 'wiederholung/?alarm=1'); pg.wait_for_selector('.er-sw'); pg.wait_for_timeout(300)
    ok('alarm' not in pg.url, '주소에서 표시를 지움: ' + pg.url); ok(sum(x['hit'] for x in get('/__/state')['day']) == 1, '눌러서 들어온 수 1')
    # 7. 학습 앱에서는 track.js 가 불러옴
    pg.goto(SITE + 'diktattraining/#/a1'); pg.wait_for_function('!!window.SodaErin && !!window.SodaLern', timeout=9000); ok(True, '받아쓰기 앱: 켠 사람에게만 불러옴')
    pg.goto(SITE + 'fehlerklinik/?alarm=1#/liste'); pg.wait_for_function("!!window.SodaErin", timeout=9000); pg.wait_for_timeout(300); ok(pg.url.endswith('fehlerklinik/#/liste'), '해시 주소도 정리: ' + pg.url)
    # 8. 끄기
    pg.goto(SITE + 'wiederholung/'); pg.wait_for_selector('.er-sw[aria-checked="true"]'); pg.locator('.er-sw').click(); pg.wait_for_selector('.er-sw[aria-checked="false"]')
    s = get('/__/state'); ok(s['subs'] == [] and s['due'] == [], '끄면 서버에서 지움'); ok('soda_erin=' not in pg.evaluate('document.cookie') and pg.evaluate("localStorage.getItem('soda-erin:v1')") is None, '쿠키와 묶음 번호도 지움')
    pg.wait_for_timeout(300); shot(pg, '/wdh-off.png')
    # 9. 서버가 확인 알림을 못 보내면 켜지지 않음
    post('/__/status', '403'); pg.locator('.er-sw').click(); pg.wait_for_function("document.querySelector('.er-n').textContent.includes('켜지 못했어요')"); ok(pg.locator('.er-sw').get_attribute('aria-checked') == 'false' and get('/__/state')['subs'] == [], '실패하면 꺼진 채로 두고 알림'); post('/__/status', '201')
    ok(not errs, '스크립트 오류 없음 ' + str(errs))
    ctx.close()
    # 10. 막힌 경우 · 아이폰 · 앱 안
    for name, ua, init, want in [
        ('denied', None, "Object.defineProperty(Notification,'permission',{get:()=>'denied'})", '막혀 있어요'),
        ('ios', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', "delete window.PushManager; delete window.Notification", '홈 화면에 추가'),
        ('inapp', 'Mozilla/5.0 (Linux; Android 14; SM-S921N; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36;KAKAOTALK 2411080', "", '다른 앱 안에서')]:
        c = br.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='ko-KR', timezone_id='Asia/Seoul', **({'user_agent': ua} if ua else {}))
        c.add_init_script(init); c.add_init_script(SEED % 'dark'); route(c); q = c.new_page(); q.goto(SITE + 'wiederholung/'); q.wait_for_selector('.er'); q.wait_for_timeout(500)
        ok(want in q.locator('.er').inner_text() and q.locator('.er-sw').count() == 0, name + ': ' + q.locator('.er-d').inner_text()); q.locator('.er').scroll_into_view_if_needed(); shot(q, f'/wdh-{name}.png')
        q.goto(SITE); q.wait_for_timeout(700); ok(q.locator('[data-er]').count() == 0, name + ': 목차에는 줄을 내지 않음'); c.close()
    br.close()
srv.kill()
print(('실패 %d / ' % len(fails) if fails else '') + '%d개' % n)
sys.exit(1 if fails else 0)
