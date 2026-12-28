/* SODA 복습 알림 · 화면 쪽 — 복습할 것이 남은 날, 정한 시각에 이 기기로 알림을 보냅니다. 설명은 README 「복습 알림」.
   서버는 tools/counter-worker/push.js(주소 …/push/…), 기기에서 띄우는 것은 assets/lern/erinnerung-sw.js.

   부르는 곳
     목차(index.html)            오늘 할 것의 「알림」 줄(assets/lern/toc.js 가 SodaErin.offer() · turnOn() 을 씀)
     오늘 복습(wiederholung/)    켜고 끄고 시각을 고르는 칸(SodaErin.card)과, 복습을 마친 화면의 같은 칸
     Vokalab(vokalab/)           목표·기록 허브의 같은 칸
     그 밖의 학습 앱             알림을 켠 사람에게만 assets/lern/track.js 가 이 파일을 불러옴. 화면은 그리지 않고 남은 수만 보냄

   남은 수 보내기: 페이지를 열었을 때와 떠날 때(탭을 바꾸거나 닫을 때) assets/lern/core.js 의 ahead() 로 앞으로 2주의 수를 세어, 바뀌었으면 보냅니다.
   그래서 그날 복습을 마친 사람에게는 알림이 가지 않습니다.

   저장하는 것
     localStorage soda-erin:v1   { v:1, g: 무작위 묶음 번호 }  로그인한 학습자의 다른 기기로도 옮겨져(sync.js), 컴퓨터에서 공부해도 휴대폰의 알림이 그것을 압니다
     쿠키 soda_erin              <묶음 번호>.<시각>.<기기 번호>  이 기기에서 켰는지. 기기마다 달라야 해서 localStorage 에 두지 않습니다(글씨 크기 soda_fz 와 같은 까닭)
   이름 · 아이디 · 무엇을 틀렸는지는 보내지 않습니다. */
(function (W, D) {
  'use strict';
  if (W.SodaErin) return;
  var N = W.navigator, API = 'https://soda-counter.windschlaf.workers.dev/push/';
  var me = (D.currentScript && D.currentScript.src) || '', cut = me.indexOf('assets/lern/erinnerung.js');
  if (cut < 0 || !W.Promise || !W.fetch || !/^https?:$/.test(location.protocol)) return;
  try { if (W.top !== W) return; } catch (e) { return; }
  var ROOT = me.slice(0, cut), HERE = ROOT + 'assets/lern/', PATH = new URL(ROOT).pathname;
  var KEY = 'soda-erin:v1', DAYS = 14, DEF = 1200, OFFER_DAYS = 14;
  var st = { on: false, known: false, at: DEF, busy: false, msg: '', just: false };
  var hosts = [], reg = null, sub = null, lastSig = '';

  /* ───────── 저장 ───────── */
  function group() {
    var s = null, o;
    try { s = W.SodaSync && typeof W.SodaSync._get === 'function' ? W.SodaSync._get(KEY) : W.localStorage.getItem(KEY); o = JSON.parse(s || 'null'); } catch (e) { o = null; }
    return o && /^[0-9a-f]{32}$/.test(o.g) ? o.g : '';
  }
  function setGroup(g) { try { if (g) W.localStorage.setItem(KEY, JSON.stringify({ v: 1, g: g })); else W.localStorage.removeItem(KEY); } catch (e) {} }
  function newGroup() { var a = W.crypto.getRandomValues(new Uint8Array(16)), s = '', i; for (i = 0; i < 16; i++) s += ('0' + a[i].toString(16)).slice(-2); return s; }
  function cookie(name) { var m = new RegExp('(?:^|; )' + name + '=([^;]*)').exec(D.cookie || ''); return m ? m[1] : ''; }
  function setCookie(name, v, days) { try { D.cookie = name + '=' + v + ';path=' + PATH + ';max-age=' + (v ? days * 86400 : 0) + ';SameSite=Lax;Secure'; } catch (e) {} }
  function mark() { var m = /^([0-9a-f]{32})\.(\d{1,4})\.([0-9a-f]{40})$/.exec(cookie('soda_erin')); return m ? { g: m[1], at: +m[2], id: m[3] } : null; }

  /* ───────── 이 화면에서 켤 수 있는지 ─────────
     ok 켤 수 있음 · denied 막아 둠 · ios 아이폰의 사파리(홈 화면에 추가한 앱에서만 됨) · inapp 다른 앱 안에서 연 화면 · no 지원하지 않음 */
  function why() {
    var ua = N.userAgent || '', ios = /iPhone|iPad|iPod/.test(ua) || (N.platform === 'MacIntel' && N.maxTouchPoints > 1);
    var inapp = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|DaumApps|BAND\/|; wv\)| Line\//i.test(ua);
    if (!inapp && 'serviceWorker' in N && 'PushManager' in W && 'Notification' in W) return W.Notification.permission === 'denied' ? 'denied' : 'ok';
    if (inapp) return 'inapp';
    var app = N.standalone === true || (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches);
    return ios && !app ? 'ios' : 'no';
  }

  /* ───────── 서버 ───────── */
  function post(path, o, keep) {
    var c = W.AbortController && !keep ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, 15000);
    /* 본문이 글자라 Content-Type 은 text/plain 이 됩니다. 미리 묻는 요청(OPTIONS) 없이 바로 가서 화면이 닫힐 때도 보낼 수 있습니다 */
    return W.fetch(API + path, { method: 'POST', credentials: 'omit', keepalive: !!keep, body: JSON.stringify(o), signal: c ? c.signal : undefined })
      .then(function (r) { if (t) clearTimeout(t); return r.json().then(function (j) { if (!r.ok) { var e = new Error('HTTP ' + r.status); e.status = r.status; throw e; } return j; }); });
  }
  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }

  /* ───────── 이 기기의 알림 등록 ───────── */
  function find() {
    if (!('serviceWorker' in N) || !('PushManager' in W)) return Promise.resolve(null);
    return N.serviceWorker.getRegistration(HERE).then(function (r) {
      if (!r || r.scope !== HERE || !r.pushManager) return null;
      reg = r;
      return r.pushManager.getSubscription();
    }).catch(function () { return null; });
  }
  function active(r) {
    if (r.active) return Promise.resolve(r);
    return new Promise(function (res, rej) {
      var w = r.installing || r.waiting;
      if (!w) { rej(new Error('sw')); return; }
      w.addEventListener('statechange', function () { if (w.state === 'activated') res(r); else if (w.state === 'redundant') rej(new Error('sw')); });
      if (w.state === 'activated') res(r);
    });
  }
  function bytes(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    var b = W.atob(s + '==='.slice((s.length + 3) % 4)), u = new Uint8Array(b.length), i;
    for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  }
  function sameKey(a, b) {
    if (!a) return true;
    a = new Uint8Array(a);
    if (a.length !== b.length) return false;
    for (var i = 0; i < b.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  function subscribe() {
    return Promise.all([
      N.serviceWorker.register(HERE + 'erinnerung-sw.js', { scope: HERE }).then(active),
      W.fetch(API + 'key', { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('key'); return r.json(); })
    ]).then(function (a) {
      var key = bytes(a[1].key);
      reg = a[0];
      return reg.pushManager.getSubscription().then(function (s) {
        if (s && sameKey(s.options && s.options.applicationServerKey, key)) return s;
        return (s ? s.unsubscribe() : Promise.resolve()).then(function () { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); });
      });
    });
  }
  function ask() {   /* 사파리는 누른 바로 그 순간에 물어야 허락 창을 띄움 */
    if (W.Notification.permission !== 'default') return Promise.resolve(W.Notification.permission);
    return new Promise(function (res) { var p = W.Notification.requestPermission(res); if (p && p.then) p.then(res, function () { res('default'); }); });
  }
  /* 서버에 이 기기를 적음. hi 가 있으면 서버가 확인 알림을 바로 하나 보내 보고, 가지 않으면 실패로 답함 */
  function enlist(s, o) {
    var old = mark(), g = group() || (old && old.g) || newGroup(), b = { g: g, sub: s.toJSON ? s.toJSON() : s, tz: tz() };
    if (o.at != null) b.at = o.at;
    if (o.hi) b.hi = 1;
    if (old) b.was = old.id;
    return core().then(function (L) { try { b.due = L.ahead(DAYS); } catch (e) {} }, function () {}).then(function () { return post('on', b); }).then(function (r) {
      sub = s; setGroup(g); setCookie('soda_erin', g + '.' + r.at + '.' + r.id, 400);
      st.on = true; st.at = r.at; st.known = true;
      return r;
    });
  }

  /* ───────── 켜기 · 끄기 · 시각 ───────── */
  function busy(p) {
    st.busy = true; st.msg = ''; paint();
    return p.then(function () { st.busy = false; paint(); return true; }, function (e) {
      st.busy = false; st.msg = e && e.say ? e.say : '알림을 켜지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'; paint(); return false;
    });
  }
  function say(t) { var e = new Error(t); e.say = t; return e; }
  function turnOn(at) {
    if (st.busy) return Promise.resolve(false);
    var w = why();
    if (w !== 'ok') { st.msg = TXT[w]; paint(); return Promise.resolve(false); }
    var asked = ask();
    return busy(asked.then(function (p) {
      if (p === 'denied') throw say(TXT.denied);
      if (p !== 'granted') throw say('알림을 허용해야 켤 수 있어요. 다시 누르고 「허용」을 골라 주세요.');
      return subscribe();
    }).then(function (s) {
      return enlist(s, { at: at == null ? st.at : at, hi: 1 }).catch(function (e) { s.unsubscribe().catch(function () {}); throw e; });
    }).then(function () { st.just = true; try { W.sessionStorage.setItem('soda-erin-just', '1'); } catch (e) {} }));
  }
  function turnOff() {
    if (st.busy) return Promise.resolve(false);
    st.busy = true; st.msg = ''; paint();
    return find().then(function (s) {
      var ep = s && s.endpoint;
      return (s ? s.unsubscribe().catch(function () {}) : Promise.resolve()).then(function () { return ep ? post('off', { ep: ep }).then(function (r) { if (!r.on) setGroup(''); }, function () {}) : null; });
    }).then(function () { sub = null; setCookie('soda_erin', '', 0); st.on = false; st.just = false; st.busy = false; paint(); return true; });
  }
  function setAt(at) {
    var before = st.at;
    st.at = at; st.msg = ''; paint();
    return (sub ? Promise.resolve(sub) : find()).then(function (s) { if (!s) throw new Error('sub'); return enlist(s, { at: at }); })
      .then(function () { st.msg = '시각을 바꿨어요.'; paint(); }, function () { st.at = before; st.msg = '시각을 바꾸지 못했어요. 인터넷 연결을 확인하고 다시 골라 주세요.'; paint(); });
  }

  /* ───────── 남은 수 보내기 ───────── */
  var coreP = null;
  function core() {
    if (W.SodaLern) return W.SodaLern.ahead ? Promise.resolve(W.SodaLern) : Promise.reject(new Error('core'));
    if (coreP) return coreP;
    return (coreP = new Promise(function (res, rej) {
      var s = D.createElement('script');
      s.src = ROOT + 'assets/lern/core.js'; s.setAttribute('data-base', ROOT);
      s.onload = function () { if (W.SodaLern && W.SodaLern.ahead) res(W.SodaLern); else rej(new Error('core')); };
      s.onerror = function () { coreP = null; rej(new Error('core')); };
      D.head.appendChild(s);
    }));
  }
  function report(keep) {
    var g = group(), due, sig;
    if (!g || !W.SodaLern || !W.SodaLern.ahead) return;
    if (W.__VOKA_TODAY) { try { W.__VOKA_TODAY(); } catch (e) {} }   /* Vokalab: 오늘 학습한 단어 수(voka-heute)를 지금 것으로 */
    try { due = W.SodaLern.ahead(DAYS); } catch (e) { return; }
    sig = JSON.stringify([g, due.d0, due.r, due.s, due.k, due.v && due.v.slice(0, 3)].concat(due.q ? [due.q] : []));
    if (sig === lastSig) return;
    lastSig = sig;
    try { W.sessionStorage.setItem('soda-erin-sig', sig); } catch (e) {}
    post('due', { g: g, due: due }, keep).then(function (r) {
      if (!r || r.on !== 0) return;
      if (st.on && sub) enlist(sub, { at: st.at }).catch(function () {});   /* 서버에 이 기기가 없으면 다시 적음 */
      else setGroup('');                                                    /* 켠 기기가 하나도 없으면 더 보내지 않음 */
    }, function () { lastSig = ''; });
  }
  /* 켠 기기인데 등록이 사라졌거나(아이폰에서 가끔 있음), 다른 기기와 묶음 번호가 달라졌거나, 쿠키가 지워진 경우를 바로잡습니다 */
  function heal() {
    var m = mark();
    if (sub) {
      if (!m || (group() && m.g !== group())) {
        return post('get', { ep: sub.endpoint }).then(function (r) {
          if (r.on && !m && group() === r.g) { st.at = r.at; setCookie('soda_erin', r.g + '.' + r.at + '.' + r.id, 400); return null; }
          return enlist(sub, { at: r.on ? r.at : m ? m.at : DEF });
        }).catch(function () {});
      }
      return Promise.resolve();
    }
    if (m && why() === 'ok' && W.Notification.permission === 'granted') return subscribe().then(function (s) { return enlist(s, { at: m.at }); }).catch(function () {});
    if (m) setCookie('soda_erin', '', 0);
    return Promise.resolve();
  }
  /* 알림을 눌러 들어온 수: 주소의 ?alarm=1 을 세고 지웁니다 */
  function hit() {
    if (!/[?&]alarm=1(&|$)/.test(location.search)) return;
    post('hit', {}, true).catch(function () {});
    try { history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])alarm=1(&|$)/, function (a, x, y) { return y ? x : ''; }) + location.hash); } catch (e) {}
  }

  /* ───────── 화면 ───────── */
  var TXT = {
    denied: '이 사이트의 알림이 막혀 있어요. 브라우저의 사이트 설정에서 알림을 허용하면 켤 수 있어요.',
    ios: '아이폰과 아이패드는 홈 화면에 추가한 앱에서만 알림을 켤 수 있어요. 공유 버튼을 누르고 「홈 화면에 추가」를 고른 다음, 추가한 앱에서 이 화면을 열어 주세요.',
    inapp: '다른 앱 안에서 연 화면에서는 알림을 켤 수 없어요. 크롬이나 사파리에서 열어 주세요.',
    no: '이 브라우저는 알림을 지원하지 않아요. 크롬, 엣지, 삼성 인터넷, 사파리에서 켤 수 있어요.'
  };
  function clock(at) { var h = Math.floor(at / 60), m = at % 60; return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : ''); }
  function css() {
    if (D.getElementById('er-css')) return;
    var s = D.createElement('style');
    s.id = 'er-css';
    s.textContent = '.er{--er-ac:#384568;--er-ln:#E0E0DB;--er-sb:#666;--er-of:#B9BBC2;--er-bg:#fff;--er-kn:#fff;text-align:left;word-break:keep-all}' +
      'html[data-theme="dark"] .er{--er-ac:#AEB9DD;--er-ln:#2A313B;--er-sb:#A9B0BA;--er-of:#4A5361;--er-bg:#1B2028;--er-kn:#14181E}' +
      '.er-h{display:flex;align-items:center;gap:16px}.er-h>div{flex:1;min-width:0}' +
      '.er .er-ti{margin:0;padding:0;border:0;font-size:15.5px;font-weight:800;line-height:1.4;letter-spacing:-.01em;color:inherit}' +
      '.er .er-d,.er .er-n{margin:2px 0 0;font-size:13.5px;line-height:1.6;color:var(--er-sb)}.er .er-n{margin-top:10px;font-size:13px}.er .er-n:empty{display:none}' +
      '.er-sw{position:relative;flex:none;width:52px;height:32px;padding:0;border:0;border-radius:99px;background:var(--er-of);cursor:pointer;transition:background .18s;-webkit-tap-highlight-color:transparent}' +
      '.er-sw::before{content:"";position:absolute;inset:-6px}.er-sw i{position:absolute;left:3px;top:3px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .18s}' +
      '.er-sw[aria-checked="true"]{background:var(--er-ac)}.er-sw[aria-checked="true"] i{transform:translateX(20px);background:var(--er-kn)}.er-sw[aria-busy="true"]{opacity:.55}' +
      '.er-sw:focus-visible,.er-t select:focus-visible{outline:3px solid #9DA6C6;outline-offset:3px}' +
      '.er-t{display:flex;align-items:center;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid var(--er-ln)}.er-t label{font-size:14.5px;font-weight:700}' +
      '.er-t select{height:44px;margin-left:auto;padding:0 12px;border:1px solid var(--er-ln);border-radius:10px;background:var(--er-bg);color:inherit;font:inherit;font-size:16px;font-weight:600}' +
      '@media (prefers-reduced-motion:reduce){.er-sw,.er-sw i{transition:none}}@media print{.er{display:none}}';
    D.head.appendChild(s);
  }
  function options() {
    var out = '', a, had = false;
    for (a = 360; a <= 1410; a += 30) { if (a === st.at) had = true; out += '<option value="' + a + '"' + (a === st.at ? ' selected' : '') + '>' + clock(a) + '</option>'; }
    return had ? out : '<option value="' + st.at + '" selected>' + clock(st.at) + '</option>' + out;
  }
  function draw(h) {
    var w = why(), can = w === 'ok' || st.on, id = h.id, body, act = D.activeElement, keep = act && h.el.contains(act) ? act.getAttribute('data-er') : '';
    var hide = h.offer && (!can || w === 'denied' || (st.on && !st.just));   /* 복습을 마친 화면: 켤 수 있는데 아직 켜지 않은 사람에게만 */
    h.el.hidden = hide;
    if (hide) { h.el.innerHTML = ''; return; }
    var desc = !can ? TXT[w] : st.on ? '매일 ' + clock(st.at) + '에 확인해서, 복습할 것이 남아 있으면 이 기기로 알려 드려요.' : '복습할 것이 남은 날, 정한 시각에 이 기기로 알려 드려요.';
    var note = st.msg || (st.on ? (st.just ? '확인 알림을 하나 보냈어요. ' : '') + '알림을 받고 세 번 이어서 열지 않으면 일주일에 한 번만 보내요.' : can ? '서버에는 알림 주소와 시각, 복습할 개수만 저장해요. 이름이나 학습 내용은 보내지 않아요.' : '');
    body = '<div class="er"><div class="er-h"><div><h2 class="er-ti" id="' + id + '-t">복습 알림</h2><p class="er-d">' + desc + '</p></div>' +
      (can ? '<button type="button" class="er-sw" role="switch" data-er="sw" aria-checked="' + st.on + '"' + (st.busy ? ' aria-busy="true"' : '') + ' aria-labelledby="' + id + '-t"><i></i></button>' : '') + '</div>' +
      (st.on ? '<div class="er-t"><label for="' + id + '-s">알림 시각</label><select id="' + id + '-s" data-er="at">' + options() + '</select></div>' : '') +
      '<p class="er-n" role="status">' + note + '</p></div>';
    if (h.html === body) return;
    h.html = body;
    h.el.innerHTML = body;
    if (keep) { var f = h.el.querySelector('[data-er="' + keep + '"]'); if (f) f.focus({ preventScroll: true }); }
  }
  function paint() {
    hosts = hosts.filter(function (h) { return D.body.contains(h.el); });
    hosts.forEach(draw);
    try { W.dispatchEvent(new Event('soda-erin')); } catch (e) {}
  }
  var seq = 0;
  /* 켜고 끄는 칸. host 를 채웁니다. o.offer 가 있으면 아직 켜지 않은 사람에게만 보임 */
  function card(host, o) {
    if (!host) return;
    css();
    hosts = hosts.filter(function (h) { return h.el !== host && D.body.contains(h.el); });
    var h = { el: host, id: 'er' + (++seq), offer: !!(o && o.offer), html: '' };
    hosts.push(h);
    host.addEventListener('click', function (e) { var b = e.target.closest('[data-er="sw"]'); if (b) { if (st.on) turnOff(); else turnOn(); } });
    host.addEventListener('change', function (e) { if (e.target.getAttribute('data-er') === 'at') setAt(+e.target.value); });
    draw(h);
    if (location.hash === '#alarm' && !h.offer) { host.scrollIntoView({ block: 'center' }); try { history.replaceState(history.state, '', location.pathname + location.search + '#/'); } catch (e) {} }
  }
  /* 목차의 「오늘 할 것」에 낼 줄. 켤 수 있고 아직 켜지 않은 사람에게 처음 2주 동안만 권합니다(그 뒤에는 오늘 복습 화면에서 켬) */
  function offer() {
    if (st.on) return st.just ? { id: 'alarm', ko: '알림', de: '매일 ' + clock(st.at) + '에 확인해요', url: 'wiederholung/#alarm', right: '시각 바꾸기', soft: true, on: true } : null;
    if (why() !== 'ok' && !st.msg) return null;
    if (W.Notification && W.Notification.permission === 'granted' && !st.known) return null;   /* 켰는지 아직 확인하는 중 */
    var c = cookie('soda_erno'), first = +c || 0, today = Math.floor(Date.now() / 86400000);
    if (!first) setCookie('soda_erno', String(today), 400);
    else if (today - first > OFFER_DAYS) return null;
    return { id: 'alarm', ko: '알림', de: st.msg || '복습할 것이 남은 날 알려 드려요', url: 'wiederholung/#alarm', right: st.busy ? '켜는 중' : st.msg ? '' : '켜기', soft: true, act: true };
  }

  /* ───────── 시작 ───────── */
  hit();
  try { lastSig = W.sessionStorage.getItem('soda-erin-sig') || ''; st.just = !!W.sessionStorage.getItem('soda-erin-just'); } catch (e) {}
  (function () { var m = mark(); if (m) { st.on = true; st.at = m.at; } })();   /* 쿠키로 먼저 그리고, 아래에서 실제 등록을 확인 */
  var ready = find().then(function (s) {
    sub = s; st.on = !!s;
    return heal();
  }).then(function () { st.known = true; paint(); });
  function later() {
    if (!group()) return;
    core().then(function () { report(false); }, function () {});
  }
  ready.then(function () { setTimeout(later, 2500); });
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') report(true); });
  W.addEventListener('pagehide', function () { report(true); });
  W.addEventListener('soda-sync', function () { setTimeout(later, 500); });

  W.SodaErin = { card: card, offer: offer, turnOn: turnOn, turnOff: turnOff, setAt: setAt, why: why, state: function () { return { on: st.on, at: st.at, known: st.known, busy: st.busy }; }, ready: ready };
})(window, document);
