/* SODA FORMENTRAINER · Sophia Deutsch Akademie
   관사 · 명사 · 전치사 · 형용사 · 동사의 꼴을 A1부터 C1까지 문장 속에서 빠르게 익히는 연습.
   문항은 assets/engine.js가 고릅니다: 처음의 A1–B1 연습은 그때그때 만들고, 나머지는 tools/a1b1.py · b2c1.py가 미리 만든 문항에서(낱말 · 변화형 · 문항은 assets/data.js).
   화면: 표지(#/) → 연습 목록(#/liste, 레벨 거르기) → 연습 하나(#/d/<연습 id>): 고르기 → 풀기 → 결과

   저장: localStorage 'soda-formen:v1' 한 칸
     { v: 1, d: { <연습 id>: { n 푼 수, c 맞힌 수, best 60초 최고 기록, cells: { <칸>: [푼 수, 맞힌 수, 최근 틀림 0–3] } } },
       log: [{ t 끝낸 시각, d 연습 id, m 'p' 20문항 · 't' 60초 · 'w' 약한 칸, n 푼 수, s 맞힌 수, sec 걸린 초 }] (최근 300개) }
     칸(cell)은 engine.js가 정한 이름(예: 'w|D|m' 약변화 · 3격 · 남성)이라 올린 뒤에는 바꾸지 않습니다.
   설정: localStorage 'soda-formen:set' { o: { <연습 id>: { <범위 묶음: cases(격) 또는 engine.js OPTS의 이름>: [켠 범위] } } }
   목록의 레벨 거르기는 sessionStorage 'soda-formen:lv'(이 탭에서만).
   답 모으기: 한 문항(it.sig)을 이 브라우저에서 처음 풀었을 때의 결과와 답을 이름 없이 soda-counter Worker(POST /ans, a='ft')로 보냅니다
     (문항 열쇠 '연습 id|칸', 정답 x, 빈칸을 ___로 둔 문장 s, 틀렸으면 쓴 답 g). 60초 도전은 보내지 않습니다.
     Fehlerklinik이 주 3회 많이 틀린 칸을 새 문장으로 만들 때 씁니다. 보낸 문항은 localStorage 'soda-ans:sent'(Lehrwerk 앱 공통)에 적어 두 번 보내지 않습니다.
   학습 포탈에 로그인한 브라우저에서는 /SODA-LERNPORTAL/sync.js가 두 값을 서버와 주고받습니다. 이 앱은 기록을 쓸 때마다 바로 앞에서 다시 읽어
   그 연습 · 그 칸만 고치므로 다른 기기에서 받은 기록을 지우지 않습니다. 그래서 SODA_SYNC_BUSY는 쓰는 그 순간에만 참입니다. */
(function () {
  'use strict';
  var E = window.FTE.init(window.FTD);
  var LOGO = 'assets/logo.png';
  var KEY = 'soda-formen:v1', SKEY = 'soda-formen:set';
  var TITLE = document.title, APP_NAME = 'SODA Formentrainer';   /* 링크 이름(탭 제목): 「한국어 이름 | SODA 앱 이름 레벨」. 표지의 이름은 tools/seo.py 의 NAMES 가 정함(README 「링크 이름」) */
  var N_PRACTICE = 20, T_LIMIT = 60;
  /* 검사용(주소에 ?fttest=1): 지금 문항을 밖에서 읽고, ?t=초 로 도전 시간을 줄입니다 */
  var TEST = /[?&]fttest=1(&|$)/.test(location.search);
  if (TEST) { var tq = /[?&]t=(\d+)/.exec(location.search); if (tq) T_LIMIT = +tq[1]; window.__ft = { cur: function () { return P && P.it; } }; }
  var LESSON = {
    '02': '명사의 복수', '07': '수와 시간', '11': '분리동사와 비분리동사', '14': '전치사 1 — 4격 지배와 3격 지배', '15': '전치사 2 — 3 · 4격 지배와 장소 표현', '18': '동사의 목적어',
    '22': 'dieser · welcher와 부정대명사', '25': '비교급과 최상급', '26': '과거완료와 미래', '28': 'zu 부정형', '34': '형용사 · 명사와 전치사', '35': '단어 만들기', '43': '화법조동사 바꿔 쓰기',
    '03': '격과 관사 변화', '04': '인칭대명사', '05': '현재형 동사변화와 명령형', '08': '소유관사', '09': '부정 — kein과 nicht',
    '10': '화법조동사', '12': '현재완료', '13': '과거형', '17': '재귀동사', '23': '형용사 어미 1 — 약변화',
    '24': '형용사 어미 2 — 혼합변화 · 강변화', '29': '관계문', '30': '접속법 II', '31': '수동태',
    '16': '2격과 n-변화 명사', '32': '분사', '33': '접속법 I과 간접화법', '36': '화법조동사의 추측 용법', '37': '고급 연결어와 2격 전치사',
    '38': '명사체 1 — 부사절을 전치사구로', '39': '명사체 2 — dass 문장을 명사구로', '41': '분사 구문 심화', '42': '수동의 확장과 대체 표현',
    '46': '2격의 격식 표현과 동격'
  };
  var MODE = { p: '20문항', t: '60초 도전', w: '약한 칸' };
  /* 연습 → 그 꼴을 넣어 문장을 만드는 문형(문장 강화): index.html 의 ft-satz 표(tools/lern_build.py 의 FORM_SATZ). [문형 id, 레벨, 이름, 보기 문장] */
  var SATZ = {};
  try { SATZ = JSON.parse(document.getElementById('ft-satz').textContent) || {}; } catch (e) {}
  function optKey(d) { return d.opt === 'case' ? 'cases' : d.opt; }   /* 범위를 적어 두는 이름 */
  var OPT_H = { case: '격', cas3: '격', cas2: '격', dst: '격', vcls: '동사 종류', pcls: '보조 동사 · 동사 종류', tcls: '동사 종류', ptense: '시제', pxt: '바꿔 쓰는 방법',
    dwo: '사물 · 사람', plu: '복수 어미', prp: '전치사', wdir: '위치 · 방향', ngn: '명사 종류', nbl: '만드는 법', nmt: '뜻', gx: '2격과 쓰는 말', ort: '만드는 법', kmp: '비교급 · 최상급', ajn: '앞에 오는 말',
    ptr: '분사 종류', psz: '분사 종류', trn: '문장 종류', ax: '보조 동사', zui: '동사 종류', k1t: '때', mdp: '꼴', vrm: '화법조동사', mdx: '화법조동사' };
  var LVKEY = 'soda-formen:lv';
  function getLv() { try { var v = sessionStorage.getItem(LVKEY); return E.LEVELS.indexOf(v) >= 0 ? v : ''; } catch (e) { return ''; } }
  function setLv(v) { try { if (v) sessionStorage.setItem(LVKEY, v); else sessionStorage.removeItem(LVKEY); } catch (e) {} }

  var S20 = 'viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    left: '<svg ' + S20 + '><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>',
    right: '<svg ' + S20 + '><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
    ok: '<svg ' + S20 + '><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg>',
    no: '<svg ' + S20 + '><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    x: '<svg ' + S20 + '><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    clock: '<svg ' + S20 + '><circle cx="10" cy="10.5" r="6.5"/><path d="M10 7v3.7l2.3 1.6M8 2.5h4"/></svg>',
    list: '<svg ' + S20 + '><path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9M3.6 5.5h.01M3.6 10h.01M3.6 14.5h.01"/></svg>',
    target: '<svg ' + S20 + '><circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3.5"/><path d="M10 10h.01"/></svg>',
    book: '<svg ' + S20 + '><path d="M3.5 4.5h4.5a2 2 0 0 1 2 2v9a1.5 1.5 0 0 0-1.5-1.5h-5zM16.5 4.5H12a2 2 0 0 0-2 2v9a1.5 1.5 0 0 1 1.5-1.5h5z"/></svg>',
    redo: '<svg ' + S20 + '><path d="M15.5 8A6 6 0 1 0 16 12"/><path d="M16 4v4h-4"/></svg>'
  };

  var app = document.getElementById('app');
  var P = null;   /* 풀고 있는 회차 */
  /* 마지막 입력이 키보드였는가: 키보드로 풀 때만 「다음」 단추로 초점을 옮김(손가락 · 마우스로 풀 때는 초점 테두리를 띄우지 않음) */
  var byKey = false;
  document.addEventListener('keydown', function () { byKey = true; }, true);
  document.addEventListener('pointerdown', function () { byKey = false; }, true);

  /* ───────── 도구 ───────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function de(s) { return '<span lang="de">' + esc(s) + '</span>'; }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function seed() { var a = new Uint32Array(1); try { crypto.getRandomValues(a); return a[0] >>> 0; } catch (e) { return (Math.random() * 4294967296) >>> 0; } }
  function read(k) { try { var s = localStorage.getItem(k); if (s) { var o = JSON.parse(s); if (o && typeof o === 'object') return o; } } catch (e) {} return null; }
  var writing = false, memRec = null, memSet = null;
  function write(k, o) {
    writing = true;
    try { localStorage.setItem(k, JSON.stringify(o)); if (k === KEY) memRec = null; else memSet = null; }
    catch (e) { if (k === KEY) memRec = o; else memSet = o; }
    writing = false;
  }
  window.SODA_SYNC_BUSY = function () { return writing; };
  function store() {
    var o = memRec || read(KEY) || {};
    if (!o.d || typeof o.d !== 'object') o.d = {};
    if (!Array.isArray(o.log)) o.log = [];
    o.v = 1;
    return o;
  }
  function rec(id) {
    var r = store().d[id];
    if (!r || typeof r !== 'object') r = {};
    if (!r.cells || typeof r.cells !== 'object') r.cells = {};
    r.n = +r.n || 0; r.c = +r.c || 0; r.best = +r.best || 0;
    return r;
  }
  /* 한 문항의 결과를 바로 적습니다(쓰기 바로 앞에서 다시 읽음) */
  function saveAnswer(id, cell, ok) {
    var o = store(), r = o.d[id] && typeof o.d[id] === 'object' ? o.d[id] : (o.d[id] = {});
    if (!r.cells || typeof r.cells !== 'object') r.cells = {};
    r.n = (+r.n || 0) + 1; r.c = (+r.c || 0) + (ok ? 1 : 0);
    var x = Array.isArray(r.cells[cell]) ? r.cells[cell] : [0, 0, 0];
    x = [(+x[0] || 0) + 1, (+x[1] || 0) + (ok ? 1 : 0), ok ? Math.max(0, (+x[2] || 0) - 1) : Math.min(3, (+x[2] || 0) + 1)];
    r.cells[cell] = x;
    write(KEY, o);
  }
  function saveSession(id, mode, n, s, sec) {
    if (!n) return false;
    var o = store(), r = o.d[id] && typeof o.d[id] === 'object' ? o.d[id] : (o.d[id] = {}), newBest = false;
    if (mode === 't' && s > (+r.best || 0)) { r.best = s; newBest = true; }
    o.log.push({ t: Date.now(), d: id, m: mode, n: n, s: s, sec: Math.round(sec) });
    if (o.log.length > 300) o.log = o.log.slice(-300);
    write(KEY, o);
    return newBest;
  }
  var ANS = 'https://soda-counter.windschlaf.workers.dev/ans';
  function reportAns(it, ok, given) {
    if (TEST || location.protocol === 'file:' || P.mode === 't') return;
    var key = 'ft:' + P.id + ':' + it.sig;
    try {
      var m = JSON.parse(localStorage.getItem('soda-ans:sent') || '{}');
      if (!m || typeof m !== 'object') m = {};
      if (m[key]) return;
      m[key] = 1;
      var ks = Object.keys(m);
      if (ks.length > 4000) ks.slice(0, ks.length - 3000).forEach(function (x) { delete m[x]; });
      localStorage.setItem('soda-ans:sent', JSON.stringify(m));
    } catch (e) {}
    var sent = it.parts.map(function (x) { return typeof x === 'string' ? x : '___'; }).join('');
    var o = { a: 'ft', q: (P.id + '|' + it.cell).replace(/[^\w|.:+\-]/g, '_').slice(0, 80), ok: ok ? 1 : 0, x: String(it.ans).slice(0, 80), s: sent.slice(0, 200) };
    if (!ok) o.g = String(given == null ? '' : given).replace(/\s+/g, ' ').trim().slice(0, 60);
    var body = JSON.stringify(o);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ANS, new Blob([body], { type: 'text/plain' }))) return;
      if (window.fetch) fetch(ANS, { method: 'POST', body: body, mode: 'no-cors', keepalive: true, credentials: 'omit' }).catch(function () {});
    } catch (e) {}
  }
  function clearDrill(id) { var o = store(); delete o.d[id]; o.log = o.log.filter(function (x) { return x && x.d !== id; }); write(KEY, o); }
  function settings() { var s = memSet || read(SKEY) || {}; if (!s.o || typeof s.o !== 'object') s.o = {}; return s; }
  function saveSettings(fn) { var s = settings(); fn(s); write(SKEY, s); }

  /* 연습의 범위 */
  function drillOpts(id) {
    var d = E.BY[id], s = settings(), r = {};
    if (d.opt) {
      var k = optKey(d), v = s.o[id] && s.o[id][k];
      var all = E.OPTS[d.opt].map(function (x) { return x.k; });
      v = Array.isArray(v) ? v.filter(function (x) { return all.indexOf(x) >= 0; }) : [];
      if (!v.length) v = d.opt === 'case' ? d.cases.split(' ') : all;
      r[k] = v;
    }
    return r;
  }
  function optOn(id) { var d = E.BY[id]; return d.opt ? drillOpts(id)[optKey(d)] : []; }

  /* 약한 칸: 최근에 틀린 칸과 많이 틀린 칸을 더 자주 */
  function weakWeights(id, o) {
    var cs = E.cells(id, o), cells = rec(id).cells, w = {}, any = 0;
    cs.forEach(function (c) {
      var x = cells[c];
      if (!Array.isArray(x) || !x[0]) { w[c] = 0.04; return; }   /* 아직 안 푼 칸은 아주 가끔만 */
      var miss = (x[0] - x[1]) / x[0], r = +x[2] || 0;
      w[c] = 0.12 + r * 1.6 + miss * 2.2;
      if (r > 0 || miss > 0.2) any++;
    });
    return any ? { w: w, n: any } : null;
  }
  function weakList(id) {
    var cells = rec(id).cells, out = [];
    Object.keys(cells).forEach(function (c) {
      var x = cells[c];
      if (!Array.isArray(x) || !x[0]) return;
      out.push({ c: c, n: x[0], k: x[1], r: +x[2] || 0, p: x[1] / x[0] });
    });
    out.sort(function (a, b) { return (b.r - a.r) || (a.p - b.p) || (b.n - a.n); });
    return out;
  }
  function todayCount() {
    var t0 = today(), n = 0;
    store().log.forEach(function (x) { if (x && x.t >= t0) n += +x.n || 0; });
    return n;
  }

  /* ───────── 화면 조각 ───────── */
  function topBar() {
    return '<div class="top"><a class="top-brand" href="#/liste" aria-label="연습 목록으로">' +
      '<img src="' + LOGO + '" alt=""><div><b>SODA FORMENTRAINER</b><span>Sophia Deutsch Akademie</span></div></a></div>';
  }
  function lessonLink(d, cls) {
    return d.link.map(function (n) {
      return '<a class="' + (cls || 'ft-les') + '" href="../grammatik/#/L' + n + '" target="_blank" rel="noopener">' + ICON.book +
        '<span>Syntalab L' + n + ' · ' + esc(LESSON[n] || '') + '</span></a>';
    }).join('');
  }
  function accBar(p) { return '<span class="ft-acc" aria-hidden="true"><i style="width:' + p + '%"></i></span>'; }

  /* ───────── 표지 ───────── */
  function renderCover() {
    document.title = TITLE;
    app.innerHTML =
      '<main id="main" class="cover view" tabindex="-1" aria-labelledby="cover-title">' +
      '<header class="brand"><img src="' + LOGO + '" alt="Sophia Deutsch Akademie 로고">' +
      '<div class="brand-t"><b>Sophia Deutsch Akademie</b><span>소피아 독일어학원</span></div></header>' +
      '<div class="hero"><h1 class="title" id="cover-title"><span class="t1">SODA</span><span class="t2 long">FORMENTRAINER</span></h1><p class="hero-desc">관사, 명사, 전치사, 형용사, 동사의 변화를 문장 속 빈칸에 써 넣으며 익히는 변화 훈련입니다.</p>' +
      '<a class="cta" href="#/liste">연습 고르기' + ICON.right + '</a></div>' +
      '<footer class="cover-foot"><span>Innovative Learning Beyond the Traditional</span><span>A1 – C1 · Formen</span></footer></main>';
  }

  /* ───────── 연습 목록 ───────── */
  function renderList() {
    document.title = TITLE;
    var all = store(), tn = 0, tc = 0, lv = getLv();
    Object.keys(all.d).forEach(function (k) { var r = all.d[k]; if (r && E.BY[k]) { tn += +r.n || 0; tc += +r.c || 0; } });
    var td = todayCount();
    var groups = E.GROUPS.map(function (g) {
      var ds = E.DRILLS.filter(function (d) { return d.grp === g.id && (!lv || d.lv === lv); });
      if (!ds.length) return '';
      var items = ds.map(function (d, i) {
        var r = rec(d.id), p = pct(r.c, r.n);
        var st = r.n ? '<span class="ft-st"><b>' + p + '%</b> · ' + r.n.toLocaleString('ko-KR') + '문항' + (r.best ? ' · 60초 ' + r.best + '개' : '') + '</span>' + accBar(p)
          : '<span class="ft-st new">아직 풀지 않았어요</span>';
        return '<li style="--i:' + i + '"><a class="ft-card" href="#/d/' + d.id + '">' +
          '<span class="ft-card-h"><span class="chip">' + d.lv + '</span><span class="ft-card-de" lang="de">' + esc(d.de) + '</span></span>' +
          '<b class="ft-card-t">' + esc(d.ko) + '</b><span class="ft-card-s">' + esc(d.sub) + '</span>' + st + '</a></li>';
      }).join('');
      return '<section class="ft-grp" aria-labelledby="g-' + g.id + '"><h2 class="ft-grp-h" id="g-' + g.id + '">' + esc(g.ko) +
        '<small lang="de">' + esc(g.de) + '</small></h2><ul class="ft-grid">' + items + '</ul></section>';
    }).join('');
    var lvBtn = function (v, label) {
      var n = E.DRILLS.filter(function (d) { return !v || d.lv === v; }).length;
      return '<button type="button" class="ft-t" data-lv="' + v + '" aria-pressed="' + (lv === v) + '">' + label + '<small>' + n + '</small></button>';
    };
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + topBar() +
      '<div class="sec-h"><span class="kicker">FORMENTRAINER</span><h1>변화 훈련</h1>' +
      '<p>관사 · 명사 · 전치사 · 형용사 · 동사의 꼴을 A1부터 C1까지 문장 속에서 빠르게 익혀요. 틀린 칸은 기록해 두었다가 「약한 칸」 연습에서 다시 나와요.</p></div>' +
      (tn ? '<p class="ft-sum">오늘 <b>' + td + '</b>문항 · 지금까지 <b>' + tn.toLocaleString('ko-KR') + '</b>문항 · 정답률 <b>' + pct(tc, tn) + '%</b></p>' : '') +
      '<div class="ft-tg ft-lv" role="group" aria-label="레벨 거르기">' + lvBtn('', '전체') + E.LEVELS.map(function (v) { return lvBtn(v, v); }).join('') + '</div>' +
      groups + '</main>';
  }
  function listClick(t) {
    var b = t.closest('[data-lv]');
    if (!b) return false;
    var v = b.getAttribute('data-lv');
    setLv(getLv() === v ? '' : v);
    var y = window.scrollY;
    renderList();
    window.scrollTo(0, y);
    var nb = app.querySelector('[data-lv="' + (getLv() === v ? v : '') + '"]'); if (nb) nb.focus();
    return true;
  }

  /* ───────── 연습 하나: 고르기 화면 ───────── */
  function renderLobby(id) {
    var d = E.BY[id];
    if (!d) { location.replace('#/liste'); return; }
    stopPlay();
    document.title = d.ko + ' | ' + APP_NAME + ' ' + d.lv;
    var r = rec(id), o = drillOpts(id), wk = weakWeights(id, o);
    var optHTML = '';
    if (d.opt) {
      var on = optOn(id);
      optHTML = '<div class="ft-box"><h2 class="ft-box-h">범위<small>' + esc(OPT_H[d.opt]) + '</small></h2><div class="ft-tg" role="group" aria-label="범위">' +
        E.OPTS[d.opt].map(function (x) {
          return '<button type="button" class="ft-t" data-opt="' + x.k + '" aria-pressed="' + (on.indexOf(x.k) >= 0) + '">' + esc(x.ko) + '</button>';
        }).join('') + '</div><p class="ft-note" id="opt-note">하나 이상 켜 두세요. 켠 범위에서만 문항이 나와요.</p></div>';
    }
    var wl = weakList(id).filter(function (x) { return x.r > 0 || x.p < 0.8; }).slice(0, 6);
    var stats = r.n
      ? '<div class="ft-box"><h2 class="ft-box-h">내 기록</h2><p class="ft-rec"><span><b>' + pct(r.c, r.n) + '%</b> 정답률</span><span><b>' + r.n.toLocaleString('ko-KR') + '</b> 문항</span>' +
        '<span><b>' + (r.best || '–') + '</b> 60초 최고</span></p>' +
        (wl.length ? '<h3 class="ft-sub">약한 칸</h3><ul class="ft-weak">' + wl.map(function (x) {
          return '<li><span class="c">' + esc(E.cellKo(id, x.c)) + '</span>' + accBar(Math.round(x.p * 100)) + '<span class="n">' + x.k + '/' + x.n + '</span></li>';
        }).join('') + '</ul>' : '<p class="ft-note">많이 틀린 칸이 아직 없어요.</p>') +
        '<button type="button" class="ft-clear" data-act="clear">이 연습의 기록 지우기</button></div>'
      : '';
    app.innerHTML = '<main id="main" class="page view ft-lobby" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste">' + ICON.left + '연습 목록</a>' +
      '<header class="ft-head"><div class="ft-head-c"><span class="chip">' + d.lv + '</span><span class="ft-head-de" lang="de">' + esc(d.de) + '</span></div>' +
      '<h1 class="ft-head-t">' + esc(d.ko) + '</h1><p class="ft-head-s">' + esc(d.sub) + '</p><div class="ft-head-l">' + lessonLink(d) + '</div></header>' +
      '<div class="ft-modes">' +
      '<button type="button" class="ft-mode pri" data-mode="p"><span class="ic">' + ICON.list + '</span><b>20문항 연습</b><span>문항마다 풀이를 보며 차근차근</span></button>' +
      '<button type="button" class="ft-mode" data-mode="t"><span class="ic">' + ICON.clock + '</span><b>60초 도전</b><span>' + (r.best ? '최고 기록 ' + r.best + '개' : '60초 동안 몇 개 맞힐까요?') + '</span></button>' +
      '<button type="button" class="ft-mode" data-mode="w"' + (wk ? '' : ' disabled') + '><span class="ic">' + ICON.target + '</span><b>약한 칸 연습</b><span>' + (wk ? '틀린 칸 ' + wk.n + '곳을 더 자주 · 20문항' : '틀린 칸이 생기면 열려요') + '</span></button>' +
      '</div>' + optHTML + stats + '</main>';
  }
  function lobbyClick(id, t) {
    var b = t.closest('[data-mode]');
    if (b && !b.disabled) { startPlay(id, b.getAttribute('data-mode')); return true; }
    var op = t.closest('[data-opt]');
    if (op) {
      var d = E.BY[id], k = optKey(d), on = optOn(id).slice(), x = op.getAttribute('data-opt'), i = on.indexOf(x);
      if (i >= 0) { if (on.length === 1) { flashNote(); return true; } on.splice(i, 1); } else on.push(x);
      on = E.OPTS[d.opt].map(function (q) { return q.k; }).filter(function (q) { return on.indexOf(q) >= 0; });
      saveSettings(function (s) { var z = s.o[id] && typeof s.o[id] === 'object' ? s.o[id] : (s.o[id] = {}); z[k] = on; });
      var y = window.scrollY;
      renderLobby(id);
      window.scrollTo(0, y);
      var nb = app.querySelector('[data-opt="' + x + '"]'); if (nb) nb.focus();
      return true;
    }
    if (t.closest('[data-act="clear"]')) {
      if (window.confirm(E.BY[id].ko + ' 연습의 기록(정답률 · 약한 칸 · 60초 최고 기록)을 모두 지울까요?')) { clearDrill(id); renderLobby(id); }
      return true;
    }
    return false;
  }
  function flashNote() { var n = document.getElementById('opt-note'); if (n) { n.classList.remove('warn'); void n.offsetWidth; n.classList.add('warn'); } }

  /* ───────── 풀기 ───────── */
  function startPlay(id, mode) {
    var o = drillOpts(id);
    if (mode === 'w') { var wk = weakWeights(id, o); if (!wk) mode = 'p'; else o.weights = wk.w; }
    P = { id: id, d: E.BY[id], mode: mode, o: o, R: E.rng(seed()), n: 0, s: 0, it: null, done: false, busy: false,
      recent: [], wrong: [], t0: Date.now(), end: mode === 't' ? Date.now() + T_LIMIT * 1000 : 0, timer: 0, given: '' };
    document.title = P.d.ko + ' · ' + MODE[mode] + ' | ' + APP_NAME + ' ' + P.d.lv;
    var d = P.d;
    app.innerHTML = '<main id="main" class="page view ft-play' + (d.input ? ' is-text' : ' is-pad') + (mode === 't' ? ' is-timed' : '') + '" tabindex="-1">' +
      '<div class="ft-bar"><button type="button" class="pill" data-act="quit">' + ICON.x + '그만하기</button>' +
      '<div class="ft-prog" aria-live="off"><span class="ft-prog-l" id="prog-l"></span><span class="ft-prog-t" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="100" id="prog-t"><i></i></span></div>' +
      '<span class="ft-score" id="score" aria-label="맞힌 수">' + ICON.ok + '<b>0</b></span></div>' +
      '<section class="q ft-q" aria-live="polite" aria-atomic="false">' +
      '<p class="ft-ask" id="ask">' + esc(d.ask) + '</p><div class="ft-cue" id="cue"></div>' +
      '<p class="ft-src" id="src" hidden></p>' +
      '<p class="ft-sent" id="sent" lang="de"></p>' +
      '<div class="ft-ans" id="ans"></div><div class="ft-fb" id="fb" role="status"></div></section>' +
      '<div class="ft-foot" id="foot" hidden><div class="ft-foot-in"><button type="button" class="btn pri" data-act="next" id="next">다음' + ICON.right + '</button></div></div>' +
      '</main>';
    if (d.input) buildInput();
    if (mode === 't') P.timer = setInterval(tick, 200);
    nextItem();
  }
  function stopPlay() {
    if (P && P.timer) clearInterval(P.timer);
    if (P && !P.done && P.n) saveSession(P.id, P.mode, P.n, P.s, (Date.now() - P.t0) / 1000);
    P = null;
  }
  function buildInput() {
    var a = document.getElementById('ans');
    a.innerHTML = '<form class="ft-in" id="form" autocomplete="off"><label class="vh" for="inp">답</label>' +
      '<input id="inp" class="ft-inp" type="text" lang="de" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go">' +
      '<button type="submit" class="btn pri ft-go" id="go">확인</button></form>' +
      '<div class="ft-uml" role="group" aria-label="움라우트 넣기">' + ['ä', 'ö', 'ü', 'ß'].map(function (c) {
        return '<button type="button" class="ft-k" data-ch="' + c + '" tabindex="-1">' + c + '</button>';
      }).join('') + '</div><p class="ft-in-h" id="in-h"></p>';
    var f = document.getElementById('form');
    f.addEventListener('submit', function (e) { e.preventDefault(); if (P && !P.it.done && !P.busy) answer(document.getElementById('inp').value); else if (P && P.it.done && P.mode !== 't') nextItem(true); });
    a.querySelector('.ft-uml').addEventListener('mousedown', function (e) { e.preventDefault(); });   /* 입력 칸의 초점을 지킴 */
    a.querySelector('.ft-uml').addEventListener('click', function (e) {
      var b = e.target.closest('[data-ch]'); if (!b || !P || P.it.done) return;
      var inp = document.getElementById('inp'), s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, t = inp.selectionEnd == null ? s : inp.selectionEnd;
      inp.value = inp.value.slice(0, s) + b.getAttribute('data-ch') + inp.value.slice(t);
      inp.focus(); try { inp.setSelectionRange(s + 1, s + 1); } catch (er) {}
    });
  }
  /* 빈칸에 붙은 글자(앞의 어간, 뒤의 쉼표 · 마침표)는 빈칸과 같은 줄에 둔다(.ft-nb). */
  function sentHTML(it, st) {
    var end = it.padPre ? ' end' : '';
    return it.parts.map(function (p) { return typeof p === 'string' ? esc(p) : '\u0001' + p.b + '\u0001'; }).join('')
      .replace(/([^\s\u0001]*)\u0001(\d+)\u0001([.,!?:;\u2026\u201c\u201d)]*)/g, function (m, pre, b, suf) {
        var g = st ? '<span class="ft-bl f ' + (st.ok ? 'ok' : 'no') + end + '">' + esc(it.fills[b]) + '</span>'
          : '<span class="ft-bl' + end + '"><span class="vh">빈칸</span></span>';
        return pre || suf ? '<span class="ft-nb">' + pre + g + suf + '</span>' : g;
      });
  }
  function cueHTML(it) {
    var a = [], d = P.d;
    if (it.chips) {   /* 미리 만든 문항: [독일어, 한국어] — 독일어가 없으면 한국어만 */
      it.chips.forEach(function (c) {
        if (c[0]) a.push('<span class="ft-c v"><b lang="de">' + esc(c[0]) + '</b>' + (c[1] ? '<span>' + esc(c[1]) + '</span>' : '') + '</span>');
        else a.push('<span class="ft-c">' + esc(c[1]) + '</span>');
      });
      return a.join('');
    }
    if (d.grp === 'verb' || d.grp === 'mod') {
      a.push('<span class="ft-c v"><b lang="de">' + esc(it.cue) + '</b><span>' + esc(it.cueKo) + '</span></span>');
      if (it.who) a.push('<span class="ft-c">' + esc(it.who) + '에게</span>');
      if (it.tense) a.push('<span class="ft-c">' + esc(it.tense) + '</span>');
      if (it.form) a.push('<span class="ft-c">' + esc(it.form) + '</span>');
    } else if (it.cue) {
      a.push('<span class="ft-c v"><span>' + (d.id === 'poss' ? '주인' : '사람') + '</span><b lang="de">' + esc(it.cue) + '</b>' + (it.cueKo ? '<span>' + esc(it.cueKo) + '</span>' : '') + '</span>');
    }
    if (it.cueTag) a.push('<span class="ft-c">주어 ' + (it.cueTag === '존칭' ? 'Sie = 존칭' : 'sie = ' + esc(it.cueTag)) + '</span>');
    return a.join('');
  }
  function setProg() {
    var l = document.getElementById('prog-l'), t = document.getElementById('prog-t');
    if (!l || !P) return;
    var p;
    if (P.mode === 't') {
      var left = Math.max(0, Math.ceil((P.end - Date.now()) / 1000));
      l.innerHTML = '<b>0:' + (left < 10 ? '0' : '') + left + '</b>';
      p = 100 - (Math.max(0, P.end - Date.now()) / (T_LIMIT * 10));
    } else {
      var k = Math.min(N_PRACTICE, P.n + (P.it && !P.it.done ? 1 : 0));
      l.innerHTML = '<b>' + k + '</b> / ' + N_PRACTICE;
      p = P.n / N_PRACTICE * 100;
    }
    t.setAttribute('aria-valuenow', Math.round(p));
    t.firstChild.style.width = Math.max(0, Math.min(100, p)) + '%';
    var sc = document.getElementById('score'); if (sc) sc.lastChild.textContent = P.s;
  }
  function tick() {
    if (!P || P.mode !== 't' || P.done) return;
    setProg();
    if (Date.now() >= P.end) finish();
  }
  function nextItem(focusIt) {
    if (!P) return;
    if (P.mode !== 't' && P.n >= N_PRACTICE) { finish(); return; }
    var it = E.gen(P.id, P.o, P.R, P.recent);
    if (!it) { app.querySelector('#fb').innerHTML = '<p class="ft-err">문항을 만들지 못했어요. 범위를 바꿔 보세요.</p>'; return; }
    P.it = it; it.done = false; P.busy = false; P.given = '';
    P.recent.push(it.sig); if (P.recent.length > 24) P.recent.shift();
    document.getElementById('cue').innerHTML = cueHTML(it);
    var src = document.getElementById('src');
    src.hidden = !it.src;
    src.innerHTML = it.src ? (P.d.srcL ? '<span class="ft-src-l">' + esc(P.d.srcL) + '</span>' : '') + '<span class="ft-src-t" lang="de">' + esc(it.src) + '</span>' : '';
    document.getElementById('sent').innerHTML = sentHTML(it, null);
    document.getElementById('fb').innerHTML = '';
    document.getElementById('foot').hidden = true;
    app.querySelector('.ft-q').classList.remove('ok', 'no');
    if (it.input === 'pad') {
      var cols = it.pad.length > 6 ? 4 : it.pad.length === 5 && !it.pad.some(function (x) { return x.length > 4; }) ? 5 : 3;   /* 긴 보기 다섯은 두 줄로 */
      document.getElementById('ans').innerHTML = '<div class="ft-pad c' + cols + '" role="group" aria-label="보기">' + it.pad.map(function (x, i) {
        return '<button type="button" class="ft-o" data-o="' + i + '"><span class="k" aria-hidden="true">' + (i + 1) + '</span><span class="w" lang="de">' + esc((it.padPre || '') + x) + '</span></button>';
      }).join('') + '</div>';
      if (focusIt && byKey) { var f = app.querySelector('.ft-o'); if (f) f.focus({ preventScroll: true }); }
    } else {
      var inp = document.getElementById('inp');
      inp.value = ''; inp.className = 'ft-inp'; inp.removeAttribute('aria-invalid');
      inp.placeholder = it.two ? '낱말 ' + (it.two + 1) + '개를 차례로' : '답을 쓰세요';
      document.getElementById('in-h').textContent = it.two ? (P.d.eg ? P.d.eg : P.d.id === 'perf' ? '예: hat gemacht · ist gefahren' : P.d.id === 'pass' ? '빈칸에 들어갈 말을 모두 쓰세요.' : it.form === 'würde + 원형' ? '예: würde fahren' : P.d.id === 'imp' ? '예: mach auf' : '') : '';
      document.getElementById('go').textContent = '확인';
      if (focusIt !== false) inp.focus({ preventScroll: true });
    }
    setProg();
  }
  function answer(given) {
    var it = P.it;
    if (!it || it.done) return;
    if (it.input === 'text' && !String(given).trim()) { var inp0 = document.getElementById('inp'); inp0.focus(); return; }
    var res = E.check(it, given);
    it.done = true; P.n++; if (res.ok) P.s++;
    P.given = given;
    saveAnswer(P.id, it.cell, res.ok);
    reportAns(it, res.ok, given);
    if (!res.ok) P.wrong.push({ it: it, given: given });
    document.getElementById('sent').innerHTML = sentHTML(it, res);
    app.querySelector('.ft-q').classList.add(res.ok ? 'ok' : 'no');
    if (it.input === 'pad') {
      app.querySelectorAll('.ft-o').forEach(function (b) {
        var x = it.pad[+b.getAttribute('data-o')];
        b.disabled = true;
        if (x === it.ans) b.classList.add('is-ok');
        else if (x === given) b.classList.add('is-no');
      });
    } else {
      var inp = document.getElementById('inp');
      inp.classList.add(res.ok ? 'is-ok' : 'is-no');
      if (!res.ok) inp.setAttribute('aria-invalid', 'true');
    }
    setProg();
    if (P.mode === 't') {
      P.busy = true;
      var fb = document.getElementById('fb');
      fb.innerHTML = res.ok ? '<p class="ft-flash ok">' + ICON.ok + '맞았어요</p>'
        : '<p class="ft-flash no">' + ICON.no + '정답 <span lang="de">' + esc(it.ans) + '</span></p>';
      var wait = res.ok ? 350 : 1500;
      setTimeout(function () { if (P && P.it === it && !P.done) { if (Date.now() >= P.end) finish(); else nextItem(it.input === 'pad' ? true : undefined); } }, wait);
      return;
    }
    showFeedback(it, res, given);
  }
  function tableHTML(t, verb) {
    if (!t) return '';
    return '<div class="ft-tb' + (verb ? ' v' : '') + '"><b class="ft-tb-h">' + esc(t.h) + '</b><table><tbody>' + t.rows.map(function (r) {
      return '<tr' + (r[2] ? ' class="hit"' : '') + (r[3] ? ' class="dim"' : '') + '><th scope="row">' + esc(r[0]) + '</th><td lang="de">' + esc(r[1]) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  /* 맞은 답이지만 대소문자나 ä · ö · ü · ß를 정답과 다르게 썼을 때: 정확한 꼴을 보여 줌(첫 글자의 대소문자는 따지지 않음) */
  function tipHTML(it, given) {
    var g = String(given).replace(/[,;…]|\.{2,}/g, ' ').replace(/[!.?。]+\s*$/, '').replace(/\s+/g, ' ').trim(), n = E.norm(g), a = null;
    it.alts.forEach(function (x) { if (!a && E.norm(x) === n) a = x; });
    if (!a || g === a || E.cap(g) === E.cap(a)) return '';
    var why = g.toLowerCase() !== a.toLowerCase() ? 'ä · ö · ü · ß를 그대로 써요' : '대문자 · 소문자를 구별해요(명사는 대문자로)';
    return '<p class="ft-alt ft-tip">정확한 표기 <span lang="de">' + esc(a) + '</span><small>' + why + '</small></p>';
  }
  function showFeedback(it, res, given) {
    var fb = document.getElementById('fb');
    var head = res.ok ? '<p class="fb-res ok">' + ICON.ok + '맞았어요</p>'
      : '<p class="fb-res no">' + ICON.no + '정답은 <span class="ft-answ" lang="de">' + esc((it.padPre || '') + it.ans) + '</span></p>';
    var mine = !res.ok ? '<p class="ft-mine">' + (it.input === 'pad' ? '고른 답' : '쓴 답') + ' <span lang="de">' + esc((it.padPre && given ? it.padPre : '') + given) + '</span></p>' : '';
    var alts = '';
    if (it.input === 'text') {
      var others = it.alts.filter(function (a) { return E.norm(a) !== E.norm(res.ok ? given : it.ans); });
      if (others.length) alts = '<p class="ft-alt">이것도 맞아요: ' + others.map(function (a) { return '<span lang="de">' + esc(a) + '</span>'; }).join(' · ') + '</p>';
      if (res.ok) alts = tipHTML(it, given) + alts;
    }
    fb.innerHTML = head + mine + '<p class="ft-full" lang="de">' + esc(res.full) + '</p>' + alts +
      '<ul class="ft-why">' + it.why.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>' +
      tableHTML(it.table || it.para, !!it.para) + '<div class="ft-fb-l">' + lessonLink(P.d, 'ft-les sm') + '</div>';
    var foot = document.getElementById('foot');
    foot.hidden = false;
    var nx = document.getElementById('next');
    nx.innerHTML = (P.n >= N_PRACTICE ? '결과 보기' : '다음') + ICON.right;
    if (it.input === 'text') { document.getElementById('inp').blur(); document.getElementById('go').textContent = '다음'; }
    if (byKey) nx.focus({ preventScroll: true });
    else if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur();
    var q = app.querySelector('.ft-q'), r = q.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 90) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finish() {
    if (!P || P.done) return;
    P.done = true;
    if (P.timer) clearInterval(P.timer);
    var sec = (Date.now() - P.t0) / 1000;
    var newBest = saveSession(P.id, P.mode, P.n, P.s, P.mode === 't' ? Math.min(sec, T_LIMIT) : sec);
    renderResult(newBest);
  }
  /* 결과 화면의 「이 꼴로 문장 만들기」: 낱말의 꼴을 익힌 다음 그 꼴로 문장 전체를 만드는 문장 강화로 이어 줌 */
  function satzHTML(id) {
    var L = SATZ[id];
    if (!Array.isArray(L) || !L.length) return '';
    return '<section class="ft-nx" aria-labelledby="nx-h"><h2 class="ft-nx-h" id="nx-h">이 꼴로 문장 만들기<small>문장 강화</small></h2><ul class="ft-nx-l">' + L.map(function (x) {
      return '<li><a href="../satzwerkstatt/#/s/' + esc(x[0]) + '"><span class="lv">' + esc(x[1]) + '</span><span class="t"><b>' + esc(x[2]) + '</b><span lang="de">' + esc(x[3]) + '</span></span>' + ICON.right + '</a></li>';
    }).join('') + '</ul></section>';
  }
  function renderResult(newBest) {
    var d = P.d, r = rec(P.id);
    var big = P.mode === 't' ? '<b>' + P.s + '</b>개 맞힘' : '<b>' + P.s + '</b> / ' + P.n;
    var sub = P.mode === 't' ? '60초 동안 ' + P.n + '문항 · ' + (newBest ? '최고 기록이에요!' : '최고 기록 ' + r.best + '개') : '정답률 ' + pct(P.s, P.n) + '%';
    var wrong = P.wrong.map(function (x) {
      var it = x.it;
      return '<li><p class="ft-full" lang="de">' + esc(it.full[0][1]) + '</p><p class="ft-mine">' + (it.input === 'pad' ? '고른 답' : '쓴 답') + ' <span lang="de">' +
        esc((it.padPre && x.given ? it.padPre : '') + (x.given || '')) + '</span> → 정답 <span lang="de" class="ok">' + esc((it.padPre || '') + it.ans) + '</span></p>' +
        '<details><summary>풀이</summary><ul class="ft-why">' + it.why.map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul></details></li>';
    }).join('');
    var wk = weakWeights(P.id, drillOpts(P.id));
    document.title = d.ko + ' · 결과 | ' + APP_NAME + ' ' + d.lv;
    app.innerHTML = '<main id="main" class="page view ft-res" tabindex="-1">' + topBar() +
      '<button type="button" class="pill" data-act="lobby">' + ICON.left + esc(d.ko) + '</button>' +
      '<div class="score ft-score-box"><div><span class="ft-res-k">' + esc(d.ko) + ' · ' + MODE[P.mode] + '</span><p class="ft-res-big">' + big + '</p></div><span>' + esc(sub) + '</span></div>' +
      (wrong ? '<h2 class="ft-sub">틀린 문항 ' + P.wrong.length + '개</h2><ul class="ft-wl">' + wrong + '</ul>' : (P.n ? '<p class="ft-allok">모두 맞았어요.</p>' : '')) +
      '<div class="actions"><button type="button" class="btn pri" data-again="' + P.mode + '">' + ICON.redo + '다시 하기</button>' +
      (wk && P.mode !== 'w' ? '<button type="button" class="btn sec" data-again="w">' + ICON.target + '약한 칸 연습</button>' : '') +
      '<a class="btn sec" href="#/liste">' + ICON.list + '연습 목록</a></div>' + satzHTML(P.id) + '</main>';
    var m = document.getElementById('main'); if (m) m.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function playClick(t) {
    var o = t.closest('.ft-o');
    if (o && !o.disabled && P && !P.it.done && !P.busy) { answer(P.it.pad[+o.getAttribute('data-o')]); return true; }
    if (t.closest('[data-act="next"]')) { if (P && P.it && P.it.done) nextItem(true); return true; }
    if (t.closest('[data-act="quit"]')) {
      if (!P) return true;
      if (P.n) finish(); else { var id = P.id; P = null; renderLobby(id); }
      return true;
    }
    return false;
  }

  /* ───────── 길 찾기 ───────── */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    if (P && !P.done && h !== 'd/' + P.id) stopPlay();
    if (P && P.done) P = null;
    var m = /^d\/([a-z0-9]+)$/.exec(h);
    if (m) renderLobby(m[1]);
    else if (h === 'liste') renderList();
    else renderCover();
    var main = document.getElementById('main');
    if (main) main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  app.addEventListener('click', function (e) {
    var t = e.target;
    if (P && !P.done && playClick(t)) return;
    var ag = t.closest('[data-again]');
    if (ag && P) { var id = P.id; P = null; startPlay(id, ag.getAttribute('data-again')); return; }
    if (t.closest('[data-act="lobby"]') && P) {   /* 결과 화면 → 같은 주소(#/d/…)의 고르기 화면 */
      var lid = P.id; P = null; renderLobby(lid);
      var mn = document.getElementById('main'); if (mn) mn.focus({ preventScroll: true });
      window.scrollTo(0, 0); return;
    }
    var h = location.hash.replace(/^#\/?/, ''), m = /^d\/([a-z0-9]+)$/.exec(h);
    if (m && !P) lobbyClick(m[1], t);
    else if (h === 'liste') listClick(t);
  });
  document.addEventListener('keydown', function (e) {
    if (!P || P.done || e.altKey || e.ctrlKey || e.metaKey) return;
    var it = P.it;
    if (!it) return;
    var inInput = e.target && e.target.id === 'inp';
    if (it.done && P.mode !== 't' && (e.key === 'Enter' || (e.key === ' ' && !inInput && e.target.tagName !== 'BUTTON'))) {
      if (e.target && e.target.tagName === 'A') return;
      e.preventDefault(); nextItem(true); return;
    }
    if (!it.done && it.input === 'pad' && /^[1-9]$/.test(e.key)) {
      var i = +e.key - 1;
      if (i < it.pad.length && !P.busy) { e.preventDefault(); answer(it.pad[i]); }
    }
  });
  /* 학습 포탈이 다른 기기의 기록을 받았을 때: 풀고 있지 않으면 지금 화면을 다시 그림(새로 불러오지 않음) */
  window.SODA_SYNC_RELOAD = function () {
    memRec = null; memSet = null;
    if (P && !P.done) return true;
    if (P && P.done) return true;
    var y = window.scrollY;
    route();
    window.scrollTo(0, y);
    return true;
  };
  route();
})();
