/* SODA SATZWERKSTATT(문장 강화) · Sophia Deutsch Akademie
   문법 항목이 아니라 문장의 구조(자리 · 틀)와 문형으로 문장을 만드는 연습. 문항은 assets/data.js(tools/build.py가 tools/saetze.txt에서 만듦), 채점은 assets/engine.js.
   화면: 표지(#/) → 목록(#/liste[/<탭>]: 레벨 · 섞어서 강화 · 묶음 탭(문형 · 자리 · 늘리기 · 잇기 · 구문 · 품사 · 전치사 · 문장 키우기) · 탭의 문형 카드) → 문형 하나(#/s/<문형>) → 풀기 → 결과
         Syntalab 과 하나에 이어진 문형(#/L/20)은 Syntalab 과 끝의 「이 과 연습하기」에서 옵니다.
   묶음 일곱: 문형(동사가 정하는 뼈대) · 자리(첫 자리 · 동사 · 가운데 자리) · 늘리기(말 더하기) · 잇기(연결어마다 다른 동사 자리) · 구문(통째로 익히는 틀)
         · 품사(같은 뜻을 다른 품사로) · 전치사(전치사와 전치사구의 자리). 좁은 화면에서는 탭 여덟 개가 네 개씩 두 줄로 나옵니다(satz.css).
   문형마다 구조 그림이 있습니다: 보기 문장을 자리(성분)마다 끊어 쓰고 자리 이름을 그 아래에 붙인 것(한 줄이 절 하나). 목록 카드 · 문형 화면에 나오고, 풀이에는 자리 이름만 나옵니다.
   문항 두 가지: ① 기본 문장을 문형에 맞게 바꾸기 · 늘리기 · 잇기 ② 만들기 — 한국어 뜻과 성분 조각만 보고 문장을 만듦(문항의 m).
   답하는 방식: 조각 배열(성분 조각을 차례로 누름) 또는 직접 쓰기. 조각은 낱말이 아니라 성분(관사 + 명사, 전치사구 …) 단위이고, 쓰지 않는 조각(문항의 x)이 섞일 수 있습니다.
         채점은 대소문자 · 문장부호 · ä/ae 차이를 보지 않고, 받는 답(문항의 a) 가운데 하나와 같으면 정답입니다.
         문장으로는 맞지만 이 문형의 구조가 아닌 답(문항의 o)은 정답으로 치지 않고 따로 알려 줍니다.
   문장 키우기(D.chains): 뼈대 문장 하나를 단계마다 키우는 사슬. 앞 단계의 모범 문장이 다음 단계의 기본 문장입니다.
   레벨: 전체 또는 한 레벨만 고릅니다. 한 레벨을 고르면 그 레벨의 문형과 문장 키우기만 보입니다.

   저장: localStorage 'soda-satz:v1' 한 칸
     { v: 1, it: { <문항 번호>: [푼 횟수, 맞힌 횟수, 마지막 결과 0 틀림 · 1 맞힘, 마지막 시각] },
       log: [{ t 끝낸 시각, m 'p' 문형 하나 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'L' Syntalab 과, k 문형 · 사슬 · 과(없으면 ''), n 푼 수, s 맞힌 수, sec 걸린 초 }] (최근 300개) }
     문항 번호(기본 문장 번호.문형)는 올린 뒤에 바꾸지 않습니다.
   설정: localStorage 'soda-satz:set' { lv: [고른 레벨 하나] (비었으면 전체), tab: 목록에서 마지막으로 본 탭, in: { t: 손가락 기기의 답하는 방식, d: 마우스 기기의 답하는 방식 } ('t' 조각 배열 · 'w' 직접 쓰기) }
   통계: 문항을 이 브라우저에서 처음 푼 결과와 틀린 답을 이름 없이 soda-counter Worker(POST /ans, 앱 'sw')로 보냅니다(사이트 주소에서만).
   학습 포탈 · 회원 로그인 브라우저에서는 /SODA-LERNPORTAL/sync.js가 'soda-satz:' 값을 서버와 주고받습니다.
   이 앱은 기록을 쓸 때마다 바로 앞에서 다시 읽고 그 문항만 고치므로 다른 기기에서 받은 기록을 지우지 않습니다. */
(function () {
  'use strict';
  var D = window.SWD, E = window.SWE, IT = D.items, LV = D.levels, BY = {}, ST = {}, FA = {}, BA = {}, OF_S = {}, CH = {};
  D.structs.forEach(function (s, i) { s.o = i; ST[s.k] = s; OF_S[s.k] = []; });
  D.fams.forEach(function (f) { FA[f.k] = f; });
  D.bases.forEach(function (b) { BA[b.i] = b; });
  IT.forEach(function (x) { BY[x.i] = x; OF_S[x.s].push(x); });
  (D.chains || []).forEach(function (c) { c.items = c.steps.map(function (id) { return BY[id]; }); CH[c.k] = c; });
  var LOGO = 'assets/logo.png', BRAND = 'SODA SATZWERKSTATT';
  var TITLE = document.title, APP_NAME = 'SODA Satzwerkstatt';   /* 링크 이름(탭 제목): 「한국어 이름 | SODA 앱 이름 레벨」. 표지의 이름은 tools/seo.py 의 NAMES 가 정함(README 「링크 이름」) */
  var KEY = 'soda-satz:v1', SKEY = 'soda-satz:set', SENT = 'soda-ans:sent';
  var API = 'https://soda-counter.windschlaf.workers.dev/ans', N_SESSION = 10;
  var TEST = /[?&]swtest=1(&|$)/.test(location.search);
  var LIVE = location.hostname === 'sophiadeutschakademie.github.io';
  var TOUCH = (function () { try { return !!(window.matchMedia && matchMedia('(pointer:coarse)').matches) || window.innerWidth <= 620; } catch (e) { return false; } })();
  var S20 = 'viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    left: '<svg ' + S20 + '><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>',
    right: '<svg ' + S20 + '><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
    ok: '<svg ' + S20 + '><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg>',
    no: '<svg ' + S20 + '><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    list: '<svg ' + S20 + '><path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9M3.6 5.5h.01M3.6 10h.01M3.6 14.5h.01"/></svg>',
    redo: '<svg ' + S20 + '><path d="M15.5 8A6 6 0 1 0 16 12"/><path d="M16 4v4h-4"/></svg>',
    book: '<svg ' + S20 + '><path d="M3.5 4.5h4.5a2 2 0 0 1 2 2v9a1.5 1.5 0 0 0-1.5-1.5h-5zM16.5 4.5H12a2 2 0 0 0-2 2v9a1.5 1.5 0 0 1 1.5-1.5h5z"/></svg>',
    pen: '<svg ' + S20 + '><path d="M4 16l.8-3.6 8.6-8.6a1.6 1.6 0 0 1 2.3 0l.5.5a1.6 1.6 0 0 1 0 2.3L7.6 15.2z"/></svg>'
  };
  ICON.down = '<svg ' + S20 + '><path d="M10 4v12M5 11l5 5 5-5"/></svg>';
  ICON.key = '<svg ' + S20 + '><rect x="2.5" y="5.5" width="15" height="9" rx="2"/><path d="M5.5 8.5h.01M8.5 8.5h.01M11.5 8.5h.01M14.5 8.5h.01M6.5 11.5h7"/></svg>';
  ICON.tiles = '<svg ' + S20 + '><rect x="2.5" y="4" width="9" height="5" rx="1.4"/><rect x="14" y="4" width="3.5" height="5" rx="1.4"/><rect x="2.5" y="11" width="4.5" height="5" rx="1.4"/><rect x="9.5" y="11" width="8" height="5" rx="1.4"/></svg>';
  ICON.grow = '<svg ' + S20 + '><path d="M10 17V8M10 8c0-2.8 1.9-4.6 5-4.6 0 3-1.9 4.6-5 4.6zM10 11.5c0-2.3-1.6-3.8-4.4-3.8 0 2.5 1.6 3.8 4.4 3.8z"/></svg>';
  var app = document.getElementById('app');
  var P = null;          /* 풀고 있는 회차 */
  var byKey = false;     /* 마지막 입력이 키보드였는가(키보드로 풀 때만 「다음」 단추로 초점을 옮김) */
  document.addEventListener('keydown', function () { byKey = true; }, true);
  document.addEventListener('pointerdown', function () { byKey = false; }, true);

  /* ───────── 도구 ───────── */
  var esc = E.esc;
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function rnd() { var a = new Uint32Array(1); try { crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } }
  /* 산세리프 자리에 나오는 독일어 이름: 다른 독일어와 같은 세리프로(산세리프 글꼴 조각에는 ä · ö가 없음) */
  function deHTML(t) { return '<span class="sw-de" lang="de">' + esc(t) + '</span>'; }
  function deList(a) { return a.map(deHTML).join(' · '); }
  function cap1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 섞은 조각이 쓰지 않는 조각을 빼고 보면 모범 문장 순서 그대로인지 */
  function inOrder(it, order) {
    if (it.t.length < 2) return false;
    var rest = (it.x || []).slice();
    return order.filter(function (t) { var k = rest.indexOf(t); if (k < 0) return true; rest.splice(k, 1); return false; }).join('\n') === it.t.join('\n');
  }
  function read(k) { try { var s = localStorage.getItem(k); if (s) { var o = JSON.parse(s); if (o && typeof o === 'object') return o; } } catch (e) {} return null; }
  var writing = false, memRec = null, memSet = null;
  function write(k, o) {
    writing = true;
    try { localStorage.setItem(k, JSON.stringify(o)); if (k === KEY) memRec = null; else if (k === SKEY) memSet = null; }
    catch (e) { if (k === KEY) memRec = o; else if (k === SKEY) memSet = o; }
    writing = false;
  }
  window.SODA_SYNC_BUSY = function () { return writing; };
  function store() {
    var o = memRec || read(KEY) || {};
    if (!o.it || typeof o.it !== 'object') o.it = {};
    if (!Array.isArray(o.log)) o.log = [];
    o.v = 1;
    return o;
  }
  function rec(id) { var x = store().it[id]; return Array.isArray(x) ? x : null; }
  function saveItem(id, ok) {
    var o = store(), x = Array.isArray(o.it[id]) ? o.it[id] : [0, 0, 0, 0];
    o.it[id] = [(+x[0] || 0) + 1, (+x[1] || 0) + (ok ? 1 : 0), ok ? 1 : 0, Date.now()];
    write(KEY, o);
  }
  function saveSession(mode, k, n, s, sec) {
    if (!n) return;
    var o = store();
    o.log.push({ t: Date.now(), m: mode, k: k || '', n: n, s: s, sec: Math.round(sec) });
    if (o.log.length > 300) o.log = o.log.slice(-300);
    write(KEY, o);
  }
  function clearStruct(sk) {
    var o = store();
    OF_S[sk].forEach(function (x) { delete o.it[x.i]; });
    o.log = o.log.filter(function (l) { return !(l && l.m === 'p' && l.k === sk); });
    write(KEY, o);
  }
  function settings() { return memSet || read(SKEY) || {}; }
  function curLv() {   /* 고른 레벨 하나('A1' …), 전체면 '' */
    var v = settings().lv;
    if (typeof v === 'string') v = [v];
    v = Array.isArray(v) ? v.filter(function (x) { return LV.indexOf(x) >= 0; }) : [];
    return v.length === 1 ? v[0] : '';
  }
  function setLv(v) { var s = settings(); s.lv = v ? [v] : []; write(SKEY, s); }
  function inMode() {   /* 답하는 방식: 't' 낱말 배열 · 'w' 직접 쓰기. 기기 종류마다 따로 기억 */
    var s = settings(), m = s.in && typeof s.in === 'object' ? s.in[TOUCH ? 't' : 'd'] : '';
    return m === 't' || m === 'w' ? m : (TOUCH ? 't' : 'w');
  }
  function setInMode(m) { var s = settings(); if (!s.in || typeof s.in !== 'object') s.in = {}; s.in[TOUCH ? 't' : 'd'] = m; write(SKEY, s); }

  /* 한국어와 독일어가 섞인 짧은 글(제시어 · 단계 이름): 독일어 낱말 묶음만 lang 표시(세리프)로 감쌈 */
  var LATRUN = /[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9'’\-]*(?: [A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9'’\-]*)*/g;
  function mix(t) {
    var out = '', last = 0, m;
    t = String(t == null ? '' : t); LATRUN.lastIndex = 0;
    while ((m = LATRUN.exec(t))) { out += esc(t.slice(last, m.index)) + '<span lang="de">' + esc(m[0]) + '</span>'; last = m.index + m[0].length; }
    return out + esc(t.slice(last));
  }

  /* 문항 묶음 */
  function structsOn() { var c = curLv(); return D.structs.filter(function (s) { return !c || s.l === c; }); }
  function chainsOn() { var c = curLv(); return (D.chains || []).filter(function (x) { return !c || x.l === c; }); }
  function pool() { var on = {}; structsOn().forEach(function (s) { on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function lesStructs(L) { return D.structs.filter(function (s) { return s.L === L; }); }
  function lesItems(L) { var on = {}; lesStructs(L).forEach(function (s) { on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function missed(list) { return list.filter(function (x) { var r = rec(x.i); return r && !r[2]; }); }
  function sumRec(list) {
    var n = 0, c = 0, seen = 0, ok = 0;
    list.forEach(function (x) { var r = rec(x.i); if (r) { n += +r[0] || 0; c += +r[1] || 0; seen++; if (r[2]) ok++; } });
    return { n: n, c: c, seen: seen, ok: ok };
  }
  function todayCount() { var t0 = today(), n = 0; store().log.forEach(function (l) { if (l && l.t >= t0) n += +l.n || 0; }); return n; }
  function weight(x) {
    var r = rec(x.i), w;
    if (!r) w = 1;
    else if (!r[2]) w = 2.2;
    else w = (r[1] / Math.max(1, r[0])) >= 0.75 ? 0.2 : 0.5;
    if (r && Date.now() - (+r[3] || 0) < 6 * 3600 * 1000) w *= 0.35;   /* 방금 푼 문항은 덜 */
    return w;
  }
  /* 같은 문장으로 보는 열쇠: 기본 문장이 같은 문항(같은 문장을 다른 제시어로 바꾸는 문항)은 한 회차에 겹치지 않게 */
  function sameKey(x) { var b = BA[x.b]; return b && b.b ? b.b : x.b; }
  /* 가중치로 n개 고르기. 먼저 서로 다른 기본 문장으로 채움 */
  function pickList(list, n) {
    var a = list.map(function (x) { return { x: x, w: weight(x) }; }), out = [], used = {}, rest = [];
    while (a.length) {
      var tot = 0, i;
      for (i = 0; i < a.length; i++) tot += a[i].w;
      var r = rnd() * tot;
      for (i = 0; i < a.length - 1 && r >= a[i].w; i++) r -= a[i].w;
      var x = a[i].x; a.splice(i, 1);
      var k = sameKey(x);
      if (used[k]) rest.push(x); else { used[k] = 1; out.push(x); }
      if (out.length >= n) break;
    }
    while (out.length < n && rest.length) out.push(rest.shift());
    return out;
  }

  /* ───────── 통계(이름 없이) ───────── */
  function sentOnce(k) {
    try {
      var m = JSON.parse(localStorage.getItem(SENT) || '{}');
      if (!m || typeof m !== 'object') m = {};
      if (m[k]) return false;
      m[k] = 1;
      var ks = Object.keys(m);
      if (ks.length > 4000) ks.slice(0, ks.length - 3000).forEach(function (x) { delete m[x]; });
      localStorage.setItem(SENT, JSON.stringify(m));
    } catch (e) {}
    return true;
  }
  function report(it, ok, given) {
    if (TEST || !LIVE || !sentOnce('sw:' + it.i)) return;
    var o = { a: 'sw', q: it.i, ok: ok ? 1 : 0 };
    if (!ok && given) o.g = String(given).replace(/\s+/g, ' ').trim().slice(0, 160);
    var body = JSON.stringify(o);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return;
      if (window.fetch) fetch(API, { method: 'POST', body: body, mode: 'no-cors', keepalive: true, credentials: 'omit' }).catch(function () {});
    } catch (e) {}
  }

  /* ───────── 화면 조각 ───────── */
  function topBar() {
    return '<div class="top"><a class="top-brand" href="#/liste" aria-label="문장 강화 목록으로">' +
      '<img src="' + LOGO + '" alt=""><div><b>' + BRAND + '</b><span>Sophia Deutsch Akademie</span></div></a></div>';
  }
  function lessonLink(L, cls) {
    if (!L || !D.lessons[L]) return '';
    return '<a class="' + (cls || 'ft-les') + '" href="../grammatik/#/L' + L + '" target="_blank" rel="noopener">' + ICON.book +
      '<span>Syntalab L' + L + ' · ' + esc(D.lessons[L]) + '</span></a>';
  }
  var LEGEND = '<p class="sw-leg"><span class="sw-v">색칠</span> 동사 · <b class="sw-k">밑줄</b> 연결어 · 넣은 말</p>';
  /* 구조 그림: 보기 문장을 자리(성분)마다 끊어 쓰고 자리 이름을 그 아래에 붙임. 한 줄이 절 하나. 동사는 색칠, 연결어 · 넣은 말은 강조색 */
  function glossHTML(s, cls) {
    var names = [];
    var rows = s.slots.map(function (row) {
      return '<span class="sw-gl-r">' + row.map(function (c) {
        if (c[0]) names.push(c[0].replace(/<[^>]+>/g, ''));
        return '<span class="sw-g' + (c[2] ? ' ' + c[2] : '') + '"><b lang="de">' + esc(c[1]) + '</b><i class="sw-t">' + c[0] + '</i></span>';
      }).join('') + '</span>';
    }).join('');
    var text = s.slots.map(function (r) { return r.map(function (c) { return c[1]; }).join(' '); }).join(' ');
    return '<span class="sw-gl' + (s.alt ? ' alt' : '') + (cls ? ' ' + cls : '') + '" role="img" aria-label="' + esc('구조 그림: ' + text + ' (' + names.join(', ') + ')') + '">' + rows + '</span>';
  }
  /* 자리 이름만 한 줄로(풀이): 그 문항의 모범 문장과 헷갈리지 않게 보기 글은 뺌 */
  function skelHTML(s) {
    return '<span class="sw-sk" role="img" aria-label="구조">' + s.slots.map(function (row) {
      var cells = row.filter(function (c) { return c[0]; });
      return cells.length ? '<span class="sw-sk-r">' + cells.map(function (c) { return '<i class="sw-t' + (c[2] ? ' ' + c[2] : '') + '">' + c[0] + '</i>'; }).join('') + '</span>' : '';
    }).join('') + '</span>';
  }
  /* 구조 그림의 글자 크기 맞추기: 절 하나가 한 줄에 들어가도록 조금씩 줄임(문형 화면은 15px, 카드는 14.5px까지).
     그래도 넘치면 원래 크기로 두고 자리 단위로 줄을 바꿈 */
  function glWrapped(g) {
    for (var i = 0; i < g.children.length; i++) {
      var a = g.children[i].firstElementChild, z = g.children[i].lastElementChild;
      if (a && z && z.offsetTop - a.offsetTop > 6) return true;
    }
    return false;
  }
  function fitGloss() {
    var gls = app.querySelectorAll('.sw-st .sw-gl, .sw-pc .sw-gl');
    for (var i = 0; i < gls.length; i++) {
      var g = gls[i];
      g.style.fontSize = '';
      if (!glWrapped(g)) continue;
      var s = parseFloat(getComputedStyle(g).fontSize) || 16, min = g.classList.contains('sm') ? 14.5 : 15;
      while (s - 0.5 >= min) { s -= 0.5; g.style.fontSize = s + 'px'; if (!glWrapped(g)) break; }
      if (glWrapped(g)) g.style.fontSize = '';
    }
  }
  var fitT = 0;
  window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fitGloss, 120); });
  try { if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { clearTimeout(fitT); fitT = setTimeout(fitGloss, 30); }); } catch (e) {}
  function lvSeg() {   /* 전체 또는 레벨 하나 */
    var cur = curLv(), has = {};
    D.structs.forEach(function (s) { has[s.l] = 1; });
    var btn = function (v) { return '<button type="button" data-lv="' + v + '" aria-pressed="' + (v === cur) + '"' + (!v || has[v] ? '' : ' disabled') + '>' + (v || '전체') + '</button>'; };
    return '<div class="sw-lvs" role="group" aria-label="레벨 고르기">' + btn('') + LV.map(btn).join('') + '</div>';
  }
  /* 시작 단추 줄: 고른 범위에서 10문장까지 + 틀린 문장이 있으면 「틀린 문장 다시」 */
  function goRow(list, label) {
    var ms = missed(list), n = Math.min(N_SESSION, list.length);
    return '<div class="sw-go"><button type="button" class="btn pri" data-mode="go"' + (n ? '' : ' disabled') + '>' + ICON.pen + '<span>' + label.replace('%n', n) + '</span></button>' +
      (ms.length ? '<button type="button" class="btn sec" data-mode="w" aria-label="틀린 문장 ' + ms.length + '개 다시">' + ICON.redo + '<span>틀린 문장 ' + ms.length + '</span></button>' : '') + '</div>';
  }
  function statHTML(list, unit) {
    var r = sumRec(list);
    if (r.seen) return '<span class="sw-row-s' + (r.ok === list.length ? ' done' : '') + '">' + r.ok + ' / ' + list.length + '<i aria-hidden="true"><b style="width:' + pct(r.ok, list.length) + '%"></b></i></span>';
    return '<span class="sw-row-s new">' + list.length + unit + '</span>';
  }
  /* 문형 카드: 이름 한 줄 · 한 줄 풀이 · 구조 그림 */
  function patCard(s) {
    return '<li><a class="sw-pc" href="#/s/' + s.k + '"><span class="sw-pc-h"><b class="sw-pc-t sw-t">' + s.t1 + '</b><span class="sw-lvb">' + s.l + '</span>' + statHTML(OF_S[s.k], '문장') + '</span>' +
      (s.t2 ? '<span class="sw-pc-x sw-t">' + s.t2 + '</span>' : '') + glossHTML(s, 'sm') + '</a></li>';
  }
  /* 문장 키우기 카드: 뼈대 문장에서 시작해 다 키운 문장의 뜻까지 */
  function chainCard(c) {
    return '<li><button type="button" class="sw-pc sw-cc" data-chain="' + c.k + '"><span class="sw-pc-h"><b class="sw-pc-t">' + esc(c.ko) + '</b><span class="sw-lvb">' + c.l + '</span>' + statHTML(c.items, '단계') + '</span>' +
      '<span class="sw-cc-a" lang="de">' + esc(BA[c.items[0].b].b) + '</span><span class="sw-cc-z">' + ICON.grow + '<span>' + esc(c.end) + '</span></span></button></li>';
  }
  function promptOf(it) { var b = BA[it.b]; return it.m ? b.k : b.b; }
  function recordHTML(list, clearKey) {
    var r = sumRec(list);
    if (!r.seen) return '';
    var all = missed(list), ms = all.sort(function (a, b) { return rec(b.i)[3] - rec(a.i)[3]; }).slice(0, 5);
    return '<section class="sw-rec" aria-labelledby="rec-h"><h2 id="rec-h">내 기록</h2><p class="ft-rec"><span><b>' + r.ok + '</b> / ' + list.length + ' 맞힌 문장</span><span><b>' + pct(r.c, r.n) + '%</b> 정답률</span></p>' +
      (ms.length ? '<details class="sw-rec-d"><summary>다시 볼 문장 ' + all.length + '개</summary><ul class="sw-ml">' + ms.map(function (x) {
        return '<li><p class="sw-ml-b"' + (x.m ? '' : ' lang="de"') + '>' + esc(promptOf(x)) + '</p><p class="sw-ml-a" lang="de"><span class="sw-ar" aria-hidden="true">→</span>' + E.html(x.a[0]) + '</p></li>';
      }).join('') + '</ul></details>' : '') +
      (clearKey ? '<button type="button" class="ft-clear" data-act="clear">이 문형의 기록 지우기</button>' : '') + '</section>';
  }

  /* ───────── 표지 ───────── */
  var HERO = { slots: [[['첫 자리', 'Heute', ''], ['동사', 'lerne', 'v'], ['주어', 'ich', ''], ['4격', 'Deutsch.', '']]] };   /* 표지의 구조 그림 한 줄 */
  function renderCover() {
    document.title = TITLE;
    app.innerHTML =
      '<main id="main" class="cover view" tabindex="-1" aria-labelledby="cover-title">' +
      '<header class="brand"><img src="' + LOGO + '" alt="Sophia Deutsch Akademie 로고">' +
      '<div class="brand-t"><b>Sophia Deutsch Akademie</b><span>소피아 독일어학원</span></div></header>' +
      '<div class="hero"><h1 class="title" id="cover-title"><span class="t1">SODA</span><span class="t2 long">SATZWERKSTATT</span></h1>' +
      '<p class="hero-desc">문형으로 뼈대를 세우고, 자리를 바꾸고, 말을 더하고, 문장을 이으며 품사의 쓰임과 전치사의 자리까지 익히는 독일어 문장 구조 훈련입니다.</p>' +
      '<div class="hero-gl" aria-hidden="true">' + glossHTML(HERO) + '</div>' +
      '<a class="cta" href="#/liste">강화 시작' + ICON.right + '</a></div>' +
      '<footer class="cover-foot"><span>Innovative Learning Beyond the Traditional</span><span>A1 – C1 · Satzbau</span></footer></main>';
  }

  /* ───────── 목록 ───────── */
  var TABS = D.fams.map(function (f) { return f.k; }).concat(['ch']);   /* 묶음 일곱 + 문장 키우기 */
  function tabCount(t) { return t === 'ch' ? chainsOn().length : structsOn().filter(function (s) { return s.f === t; }).length; }
  function curTab() {   /* 주소(#/liste/ve) → 설정에 남은 탭 → 문형이 있는 첫 탭 */
    var m = /^liste\/([a-z]+)$/.exec(hash()), t = m && TABS.indexOf(m[1]) >= 0 ? m[1] : settings().tab;
    if (TABS.indexOf(t) < 0 || !tabCount(t)) t = TABS.filter(tabCount)[0] || TABS[0];
    return t;
  }
  function setTab(t) { var s = settings(); if (s.tab !== t) { s.tab = t; write(SKEY, s); } }
  function tabsHTML(tab) {
    return '<div class="sw-tabs" role="tablist" aria-label="문형 묶음">' + TABS.map(function (t) {
      var on = t === tab;
      return '<button type="button" role="tab" id="tab-' + t + '"' + (t === 'ch' ? ' class="ch"' : '') + ' data-tab="' + t + '" aria-selected="' + on + '" aria-controls="panel" tabindex="' + (on ? 0 : -1) + '"' +
        (tabCount(t) ? '' : ' disabled') + '>' + (t === 'ch' ? '문장 키우기' : esc(FA[t].ko)) + '</button>';
    }).join('') + '</div>';
  }
  function panelHTML(tab) {
    var cur = curLv();
    if (tab === 'ch') {
      var chs = chainsOn();
      return '<p class="sw-pn-h"><span>짧은 뼈대 문장을 단계마다 키워 긴 문장 하나로 만들어요.</span><small>' + (cur ? cur + ' · ' : '') + chs.length + '줄</small></p>' +
        '<ol class="sw-cards">' + chs.map(chainCard).join('') + '</ol>';
    }
    var ss = structsOn().filter(function (s) { return s.f === tab; });
    return '<p class="sw-pn-h"><span>' + esc(FA[tab].sub) + '</span><small>' + (cur ? cur + ' · ' : '') + ss.length + '문형</small></p>' +
      '<ol class="sw-cards">' + ss.map(patCard).join('') + '</ol>';
  }
  /* 탭 바꾸기: 화면을 새로 그리지 않고 탭 줄과 아래 칸만 바꿈 */
  function showTab(t, focus) {
    var p = document.getElementById('panel');
    if (!p || TABS.indexOf(t) < 0 || !tabCount(t)) return false;
    setTab(t);
    app.querySelectorAll('.sw-tabs [role="tab"]').forEach(function (b) {
      var on = b.getAttribute('data-tab') === t;
      b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    p.setAttribute('aria-labelledby', 'tab-' + t);
    p.innerHTML = panelHTML(t);
    fitGloss();
    return true;
  }
  function renderList() {
    document.title = TITLE;
    var cur = curLv(), all = pool(), r = sumRec(IT), td = todayCount(), tab = curTab();
    setTab(tab);
    app.innerHTML = '<main id="main" class="page view sw-home" tabindex="-1">' + topBar() +
      '<header class="sw-hh"><div class="sw-hh-t"><h1>문장 강화</h1><p>문형으로 뼈대를 세우고, 자리를 바꾸고, 말을 더해 문장을 키워요.</p>' +
      (r.seen ? '<p class="ft-sum">강화한 문장 <b>' + r.seen + '</b> / ' + IT.length + ' · 정답률 <b>' + pct(r.c, r.n) + '%</b>' + (td ? ' · 오늘 <b>' + td + '</b>문장' : '') + '</p>' : '') + '</div>' +
      '<div class="sw-hh-c">' + lvSeg() + goRow(all, (cur ? cur + ' 문형 ' : '') + '섞어서 %n문장 강화') + '</div></header>' +
      tabsHTML(tab) + '<section class="sw-panel" id="panel" role="tabpanel" aria-labelledby="tab-' + tab + '">' + panelHTML(tab) + '</section>' +
      '<p class="sw-foot">채점은 대문자 · 소문자, 문장부호, ' + deList(['ä', 'ö', 'ü', 'ß']) + ' 표기(' + deList(['ae', 'oe', 'ue', 'ss']) + ')를 따지지 않아요. 문항을 처음 푼 결과와 틀린 답은 이름 없이 모아, 바른 답을 더 넓게 받도록 고치는 데 써요.</p></main>';
  }

  /* ───────── 문형 하나 ───────── */
  function prevNext(s) {   /* 앞 · 뒤 문형 */
    var a = D.structs[s.o - 1], b = D.structs[s.o + 1];
    return '<nav class="sw-pn" aria-label="앞뒤 문형">' +
      (a ? '<a class="sw-pn-a sw-t" href="#/s/' + a.k + '">' + ICON.left + '<span>' + a.t1 + '</span></a>' : '<span></span>') +
      (b ? '<a class="sw-pn-b sw-t" href="#/s/' + b.k + '"><span>' + b.t1 + '</span>' + ICON.right + '</a>' : '<span></span>') + '</nav>';
  }
  function renderStruct(k) {
    var s = ST[k];
    if (!s) { location.replace('#/liste'); return; }
    stopPlay();
    document.title = s.tp + ' | ' + APP_NAME + ' ' + s.l;
    var list = OF_S[k], ex = s.ex, f = FA[s.f];
    app.innerHTML = '<main id="main" class="page view sw-pat" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste/' + s.f + '">' + ICON.left + esc(f.ko) + '</a>' +
      '<div class="sw-pat-g"><div class="sw-pat-m">' +
      '<header class="sw-ph"><p class="sw-ph-m"><span class="sw-lvb">' + s.l + '</span><span>' + esc(f.ko) + '</span><span>' + list.length + '문장</span></p>' +
      '<h1 class="sw-t">' + s.t1 + '</h1>' + (s.t2 ? '<p class="sw-ph-x sw-t">' + s.t2 + '</p>' : '') + (s.ko ? '<p class="sw-ph-k sw-t">' + mix(s.ko) + '</p>' : '') + '</header>' +
      /* 구조: 보기의 기본 문장(+ 제시어) → 구조 그림(보기의 모범 문장) → 설명 */
      '<section class="sw-st" aria-label="구조">' +
      (ex ? '<p class="sw-st-b"><span lang="de">' + esc(ex.b) + '</span>' + (ex.c ? '<span class="sw-cue c sw-t">' + mix(ex.c) + '</span>' : '') + '</p><span class="sw-st-ar" aria-hidden="true">' + ICON.down + '</span>' : '') +
      glossHTML(s) + LEGEND + '<p class="sw-rule-t">' + s.note + '</p>' + (s.L ? '<p class="sw-rule-l">' + lessonLink(s.L) + '</p>' : '') + '</section></div>' +
      /* 시작 단추 줄: 좁은 화면에서는 구조를 읽는 동안 화면 아래에 붙어 있다가(position:sticky) 제자리(구조 아래)에 닿으면 멈춤 */
      goRow(list, '%n문장 강화') +
      '<aside class="sw-pat-a">' + recordHTML(list, k) + prevNext(s) + '</aside></div></main>';
  }
  /* ───────── Syntalab 과 하나(#/L/20) ───────── */
  function renderLesson(L) {
    var ss = lesStructs(L), list = lesItems(L);
    if (!ss.length || !D.lessons[L]) { location.replace('#/liste'); return; }
    stopPlay();
    document.title = 'Lektion ' + L + ' · ' + D.lessons[L] + ' | ' + APP_NAME;
    app.innerHTML = '<main id="main" class="page view sw-les" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste">' + ICON.left + '문장 강화</a>' +
      '<header class="sw-ph"><p class="sw-ph-m"><span class="sw-de" lang="de">Syntalab Lektion ' + L + '</span><span>' + list.length + '문장</span></p>' +
      '<h1>' + esc(D.lessons[L]) + '</h1><p class="sw-ph-k">이 과와 이어지는 문형으로 문장을 만들어요. 고른 레벨과 상관없이 이 과에 이어진 문형이 모두 나와요.</p></header>' +
      '<div class="sw-les-go">' + goRow(list, '이 과의 문형 %n문장 강화') + '</div>' +
      '<ol class="sw-cards">' + ss.map(patCard).join('') + '</ol>' +
      '<p class="sw-les-l">' + lessonLink(L) + '</p>' + recordHTML(list, '') + '</main>';
  }
  function lvClick(t) {   /* 레벨 고르기: 전체 또는 레벨 하나 */
    var b = t.closest('[data-lv]');
    if (!b || b.disabled) return false;
    var v = b.getAttribute('data-lv') || '';
    if (v === curLv()) return true;
    setLv(v);
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    var nb = app.querySelector('[data-lv="' + v + '"]'); if (nb) nb.focus({ preventScroll: true });
    return true;
  }

  /* ───────── 풀기 ───────── */
  /* o: { mode 'p' 문형 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'L' 과, sk 문형, ch 사슬, les 과 } */
  function scopeList(o) { return o.sk ? OF_S[o.sk] : o.ch ? CH[o.ch].items : o.les ? lesItems(o.les) : pool(); }
  function startPlay(o) {
    var items;
    if (o.mode === 'c') items = CH[o.ch].items.slice();
    else if (o.mode === 'w') items = shuffle(missed(scopeList(o))).slice(0, N_SESSION);
    else items = pickList(scopeList(o), N_SESSION);
    if (!items.length) return;
    P = { mode: o.mode, sk: o.sk || '', ch: o.ch || '', les: o.les || '', back: hash(), items: items, k: -1, it: null, n: 0, s: 0, wrong: [], res: {}, t0: Date.now(), done: false, stage: '' };
    var name = o.sk ? ST[o.sk].tp : o.ch ? CH[o.ch].ko + ' · 문장 키우기' : o.les ? 'Lektion ' + o.les : '모든 문형';
    document.title = name + ' | ' + APP_NAME + (o.sk ? ' ' + ST[o.sk].l : '');
    app.innerHTML = '<main id="main" class="page view ft-play sw-play" tabindex="-1">' +
      '<div class="ft-bar"><button type="button" class="pill" data-act="quit">' + ICON.no + '그만하기</button>' +
      '<div class="ft-prog" aria-live="off"><span class="ft-prog-l" id="prog-l"></span><span class="ft-prog-t" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="100" id="prog-t"><i></i></span></div>' +
      '<span class="ft-score" id="score" aria-label="맞힌 수">' + ICON.ok + '<b>0</b></span></div>' +
      '<section class="q ft-q" aria-live="polite" aria-atomic="false">' +
      '<p class="sw-meta" id="meta"></p>' +
      '<ol class="sw-dots" id="steps" aria-label="단계" hidden></ol>' +
      '<div class="sw-base" id="basebox"><p class="sw-base-de" id="base" lang="de"></p><p class="sw-base-ko" id="ko"></p></div>' +
      '<div class="sw-task" id="task"></div>' +
      '<div class="sw-ans" id="ans"></div>' +
      '<div class="ft-fb" id="fb"></div></section></main>' +
      /* 아래 막대(조각 배열일 때 직접 쓰기로 · 지우기 · 확인, 채점 뒤에는 다음)는 main 밖에 둠: 화면 아래에 늘 붙어 있어야 함 */
      '<div class="ft-foot" id="foot" hidden><div class="ft-foot-in" id="foot-in"></div></div>';
    nextItem();
  }
  function stopPlay() {
    if (P && !P.done && P.n) saveSession(P.mode, P.sk || P.ch || P.les, P.n, P.s, (Date.now() - P.t0) / 1000);
    P = null;
  }
  function setProg() {
    var l = document.getElementById('prog-l'), t = document.getElementById('prog-t');
    if (!l || !P) return;
    var k = Math.min(P.items.length, P.n + (P.stage === 'done' ? 0 : 1));
    l.innerHTML = '<b>' + k + '</b> / ' + P.items.length;
    var p = P.n / P.items.length * 100;
    t.setAttribute('aria-valuenow', Math.round(p));
    t.firstChild.style.width = p + '%';
    var sc = document.getElementById('score'); if (sc) sc.lastChild.textContent = P.s;
  }
  function stepsHTML(it) {   /* 문장 키우기의 단계 줄: 맞힌 단계 · 틀린 단계 · 지금 단계 · 남은 단계 */
    return P.items.map(function (x, i) {
      var r = P.res[x.i], c = x === it && r === undefined ? 'cur' : r === 1 ? 'ok' : r === 0 ? 'no' : '';
      return '<li' + (c ? ' class="' + c + '"' : '') + '><span class="vh">' + (i + 1) + '단계' + (c === 'cur' ? ' 지금' : c === 'ok' ? ' 맞힘' : c === 'no' ? ' 틀림' : '') + '</span></li>';
    }).join('');
  }
  function nextItem(focusIt) {
    if (!P) return;
    if (P.k + 1 >= P.items.length) { finish(); return; }
    P.k++;
    var it = P.it = P.items[P.k], s = ST[it.s], b = BA[it.b], ch = P.mode === 'c';
    P.stage = 'ans'; P.given = ''; P.line = [];
    /* 조각이 우연히 모범 문장 순서로 섞였으면(쓰지 않는 조각은 빼고 봄) 다시 섞음 */
    var order = shuffle(it.t.concat(it.x || []));
    for (var tries = 0; tries < 10 && inOrder(it, order); tries++) order = shuffle(order);
    P.bank = order.map(function (t) { return { t: t, u: false }; });
    document.getElementById('meta').innerHTML = '<span class="sw-lvb">' + s.l + '</span><b class="sw-t">' + s.t1 + '</b>';
    var st = document.getElementById('steps');
    st.hidden = !ch; st.innerHTML = ch ? stepsHTML(it) : '';
    var bx = document.getElementById('basebox');
    bx.classList.toggle('make', !!it.m); bx.setAttribute('aria-label', it.m ? '이 뜻의 문장' : '기본 문장');
    var be = document.getElementById('base'); be.textContent = it.m ? '' : b.b; be.hidden = !!it.m;
    document.getElementById('ko').textContent = b.k;
    document.getElementById('task').innerHTML = (it.c ? '<span class="sw-cue c sw-t">' + mix(it.c) + '</span>' : '') + '<p class="sw-ask">' + esc(it.m ? D.askMake : s.ask) + '</p>';
    document.getElementById('fb').innerHTML = '';
    app.querySelector('.ft-q').classList.remove('ok', 'no');
    drawInput(focusIt);
    setProg();
    window.scrollTo(0, 0);
  }
  /* 답하는 칸: 조각 배열 또는 직접 쓰기.
     단추(답하는 방식 바꾸기 · 지우기 · 확인) 자리 — 손가락 기기의 조각 배열: 화면 아래 막대(엄지가 닿는 곳, 채점 뒤 「다음」과 같은 자리).
     직접 쓰기: 입력 칸 아래(글자판이 아래 막대를 가림). 마우스 기기의 조각 배열: 조각 아래(화면 맨 아래까지 가지 않게) */
  function drawInput(focusIt) {
    var m = inMode(), it = P.it, ans = document.getElementById('ans'), foot = document.getElementById('foot');
    P.in = m;
    var extra = (it.x || []).length;
    if (m === 't') {
      ans.innerHTML = '<div class="sw-line" id="line" role="group" aria-label="만든 문장"></div>' +
        '<div class="sw-bank" id="bank" role="group" aria-label="성분 조각"></div>' +
        (extra ? '<p class="ft-in-h">쓰지 않는 조각이 ' + extra + '개 섞여 있어요.</p>' : '');
      var acts = '<button type="button" class="sw-sw" data-in="w">' + ICON.key + '<span>직접 쓰기</span></button>' +
        '<button type="button" class="btn sec" data-act="clear">지우기</button><button type="button" class="btn pri" data-act="check" id="go">확인</button>';
      if (TOUCH) { document.getElementById('foot-in').innerHTML = acts; foot.hidden = false; }
      else { foot.hidden = true; ans.insertAdjacentHTML('beforeend', '<div class="sw-act">' + acts + '</div>'); }
      drawTiles();
      if (focusIt && byKey) { var bt = ans.querySelector('.sw-bank .sw-tile'); if (bt) bt.focus({ preventScroll: true }); }
    } else {
      foot.hidden = true;
      /* 만들기 문항은 직접 쓸 때도 주어진 말(성분 조각)을 보여 줌 */
      var given = it.m ? '<div class="sw-given"><p lang="de" aria-label="주어진 말">' + P.bank.map(function (x) { return '<span>' + esc(x.t) + '</span>'; }).join('') + '</p>' +
        (extra ? '<p class="ft-in-h">쓰지 않는 말이 ' + extra + '개 섞여 있어요.</p>' : '') + '</div>' : '';
      ans.innerHTML = given + '<form id="form" autocomplete="off"><label class="vh" for="inp">만든 문장</label>' +
        '<textarea id="inp" class="sw-ta" rows="2" lang="de" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="문장을 쓰세요"></textarea>' +
        '<div class="ft-uml" role="group" aria-label="특수 문자 넣기">' + ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(function (c) {
          return '<button type="button" class="ft-k" data-ch="' + c + '" tabindex="-1">' + c + '</button>';
        }).join('') + '</div>' +
        '<div class="sw-act"><button type="button" class="sw-sw" data-in="t">' + ICON.tiles + '<span>조각 배열</span></button><button type="submit" class="btn pri" id="go">확인</button></div></form>';
      var f = document.getElementById('form'), inp = document.getElementById('inp');
      f.addEventListener('submit', function (e) { e.preventDefault(); if (P && P.stage === 'ans') check(inp.value); });
      inp.addEventListener('keydown', function (e) {   /* Enter = 확인(줄바꿈 없음). 같은 Enter가 문서의 「다음」 단축키까지 가지 않게 여기서 멈춤 */
        if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && P && P.stage === 'ans') { e.preventDefault(); e.stopPropagation(); check(inp.value); }
      });
      var um = ans.querySelector('.ft-uml');
      um.addEventListener('mousedown', function (e) { e.preventDefault(); });
      um.addEventListener('click', function (e) {
        var b = e.target.closest('[data-ch]'); if (!b || !P || P.stage !== 'ans') return;
        var s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, t = inp.selectionEnd == null ? s : inp.selectionEnd;
        inp.value = inp.value.slice(0, s) + b.getAttribute('data-ch') + inp.value.slice(t);
        inp.focus(); try { inp.setSelectionRange(s + 1, s + 1); } catch (er) {}
      });
      if (!TOUCH || focusIt) inp.focus({ preventScroll: true });
    }
  }
  function drawTiles(done) {
    var line = document.getElementById('line'), bank = document.getElementById('bank');
    if (!line || !bank) return;
    line.innerHTML = P.line.length ? P.line.map(function (bi, i) {
      return '<button type="button" class="sw-tile on" data-li="' + i + '" lang="de"' + (done ? ' disabled' : '') + '>' + esc(i === 0 ? cap1(P.bank[bi].t) : P.bank[bi].t) + '</button>';
    }).join('') : '<span class="sw-line-ph">아래 조각을 차례로 눌러 문장을 만드세요</span>';
    bank.innerHTML = P.bank.map(function (x, i) {
      return '<button type="button" class="sw-tile' + (x.u ? ' used' : '') + '" data-bi="' + i + '" lang="de"' + (x.u || done ? ' disabled' : '') + (x.u ? ' aria-hidden="true" tabindex="-1"' : '') + '>' + esc(x.t) + '</button>';
    }).join('');
  }
  /* 조각 배열로 만든 답: 화면의 답 줄과 똑같이 첫 조각의 첫 글자는 대문자로 */
  function lineText() { return P.line.map(function (bi, i) { return i === 0 ? cap1(P.bank[bi].t) : P.bank[bi].t; }).join(' '); }
  function tileTap(t) {
    if (!P || P.stage !== 'ans' || P.in !== 't') return false;
    var b = t.closest('.sw-tile');
    if (!b || b.disabled) return false;
    var foc;
    if (b.hasAttribute('data-bi')) {
      var bi = +b.getAttribute('data-bi');
      if (P.bank[bi].u) return true;
      P.bank[bi].u = true; P.line.push(bi);
      drawTiles();
      if (byKey) { foc = app.querySelector('.sw-bank .sw-tile:not(.used)') || document.getElementById('go'); if (foc) foc.focus({ preventScroll: true }); }
    } else if (b.hasAttribute('data-li')) {
      var li = +b.getAttribute('data-li');
      P.bank[P.line[li]].u = false; P.line.splice(li, 1);
      drawTiles();
      if (byKey) { foc = app.querySelector('.sw-line .sw-tile') || app.querySelector('.sw-bank .sw-tile:not(.used)'); if (foc) foc.focus({ preventScroll: true }); }
    }
    return true;
  }
  function check(given) {
    var it = P.it;
    given = String(given == null ? '' : given).replace(/\s+/g, ' ').trim();
    if (!given) {
      var inp0 = document.getElementById('inp'); if (inp0) inp0.focus();
      var ln = document.getElementById('line'); if (ln) { ln.classList.remove('nudge'); void ln.offsetWidth; ln.classList.add('nudge'); }
      return;
    }
    var hit = E.match(it, given), ok = hit >= 0, off = !ok && E.off(it, given) >= 0;
    P.stage = 'done'; P.n++; if (ok) P.s++;
    P.given = given; P.res[it.i] = ok ? 1 : 0;
    saveItem(it.i, ok);
    report(it, ok, given);
    if (!ok) P.wrong.push({ it: it, given: given, off: off });
    var inp = document.getElementById('inp'), line = document.getElementById('line');
    if (inp) { inp.readOnly = true; inp.classList.add(ok ? 'is-ok' : 'is-no'); if (!ok) inp.setAttribute('aria-invalid', 'true'); }
    if (line) { line.classList.add(ok ? 'is-ok' : 'is-no'); drawTiles(true); document.getElementById('bank').hidden = true; }
    app.querySelectorAll('#ans .sw-act, #ans .ft-uml, #ans .ft-in-h, #ans .sw-given').forEach(function (x) { x.hidden = true; });
    app.querySelector('.ft-q').classList.add(ok ? 'ok' : 'no');
    if (P.mode === 'c') document.getElementById('steps').innerHTML = stepsHTML(it);
    setProg();
    showFeedback(it, hit, given, ok, off);
  }
  function diffHTML(d) { return d.g.map(function (x) { return x[1] ? esc(x[0]) : '<span class="sw-dx">' + esc(x[0]) + '</span>'; }).join(' '); }
  /* 쓴 답과 모범 문장의 차이를 한두 줄로: 낱말은 같고 자리만 다르면 자리만, 낱말이 다르면 확인할 낱말을 알려 줌 */
  function diffNote(d) {
    var gx = d.g.filter(function (x) { return !x[1]; }).map(function (x) { return E.fold(x[0]); }).sort();
    var tw = d.t.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; });
    var tx = tw.map(E.fold).sort();
    if (!gx.length && !tx.length) return '';
    if (gx.join(' ') === tx.join(' ')) return '<p class="sw-dn">빨간 낱말의 자리가 달라요.</p>';
    return (gx.length ? '<p class="sw-dn">빨간 낱말은 모범 문장과 다르거나 자리가 달라요.</p>' : '') +
      (tw.length > 4 ? '<p class="sw-dn">모범 문장과 다른 낱말이 ' + tw.length + '개 있어요.</p>'   /* 많이 다르면 하나하나 늘어놓지 않음 */
        : tw.length ? '<p class="sw-dn">모범 문장에서 확인할 낱말: <span lang="de">' + tw.map(esc).join(' · ') + '</span></p>' : '');
  }
  function mineHTML(given, mp, off) {
    var d = E.diff(given, mp);
    return '<p class="sw-mine"><span class="sw-lab">쓴 답</span><span class="sw-mine-t" lang="de">' + (off ? esc(given) : diffHTML(d)) + '</span></p>' + (off ? '' : diffNote(d));
  }
  function whyHTML(it) {   /* 풀이: 구조 그림 + 구조 설명 + 문항 풀이 */
    var s = ST[it.s];
    return '<div class="sw-why"><span class="sw-lab">구조</span>' + skelHTML(s) + '<ul class="ft-why"><li>' + s.note + '</li>' + (it.n ? '<li>' + it.n + '</li>' : '') + '</ul></div>';
  }
  function showFeedback(it, hit, given, ok, off) {
    var fb = document.getElementById('fb'), s = ST[it.s], typed = P.in === 'w';
    var show = ok ? hit : (off ? 0 : E.closest(it, given)), model = it.a[show], mp = E.plain(model);
    var head = ok ? '<p class="fb-res ok">' + ICON.ok + '맞았어요</p>'
      : off ? '<p class="fb-res no off">' + ICON.no + '문장은 되지만, 이 문형의 구조가 아니에요</p>'
        : '<p class="fb-res no">' + ICON.no + '모범 문장과 견주어 보세요</p>';
    var mine = ok ? '' : mineHTML(given, mp, off);
    var tips = '';
    if (ok && typed) {
      var sp = E.spelling(given, mp);
      if (sp.length) tips += '<p class="ft-alt ft-tip">정확한 표기 <span lang="de">' + sp.slice(0, 4).map(function (x) { return esc(x[1]); }).join(' · ') + '</span><small>' +
        (sp.some(function (x) { return x[0].toLowerCase() !== x[1].toLowerCase(); }) ? deList(['ä', 'ö', 'ü', 'ß']) + ' 글자를 그대로 써요' : '명사는 대문자로 써요') + '</small></p>';
      if (E.commas(given) < E.commas(mp)) tips += '<p class="ft-alt ft-tip">쉼표 <small>모범 문장의 쉼표 자리를 확인하세요</small></p>';
    }
    var others = it.a.filter(function (x, i) { return i !== show; });
    var alts = others.length ? '<p class="ft-alt">이것도 맞아요: ' + others.slice(0, 3).map(function (a) { return '<span lang="de">' + esc(E.plain(a)) + '</span>'; }).join(' · ') +
      (others.length > 3 ? ' 외 ' + (others.length - 3) + '개' : '') + '</p>' : '';
    var sum = '';
    if (P.mode === 'c' && P.k === P.items.length - 1) {   /* 마지막 단계: 문장이 자란 길을 한데 보여 줌 */
      var c = CH[P.ch];
      sum = '<div class="sw-sum"><p class="sw-sum-h">' + ICON.grow + '이 문장이 자란 길</p><ol><li class="b"><span class="sw-lab">뼈대</span><span lang="de">' + esc(BA[P.items[0].b].b) + '</span></li>' +
        P.items.map(function (x, i) {
          return '<li><span class="sw-lvb">' + (i + 1) + '</span><span lang="de">' + E.html(x.a[0]) + '</span></li>';
        }).join('') + '</ol><p class="sw-sum-k">' + esc(c.end) + '</p></div>';
    }
    fb.innerHTML = head + mine + '<p class="ft-full sw-full" lang="de">' + E.html(model) + '</p>' + LEGEND + tips + alts + whyHTML(it) + sum +
      (s.L ? '<div class="ft-fb-l">' + lessonLink(s.L, 'ft-les sm') + '</div>' : '');
    document.getElementById('foot-in').innerHTML = '<button type="button" class="btn pri" data-act="next" id="next">' +
      (P.k + 1 >= P.items.length ? '결과 보기' : P.mode === 'c' ? '다음 단계' : '다음') + ICON.right + '</button>';
    document.getElementById('foot').hidden = false;
    var nx = document.getElementById('next');
    var inp = document.getElementById('inp'); if (inp) inp.blur();
    if (byKey) nx.focus({ preventScroll: true });
    else if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur();
    var q = app.querySelector('.ft-q'), r = q.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 90) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finish() {
    if (!P || P.done) return;
    P.done = true;
    saveSession(P.mode, P.sk || P.ch || P.les, P.n, P.s, (Date.now() - P.t0) / 1000);
    renderResult();
  }
  function renderResult() {
    var kind = P.mode === 'w' ? '틀린 문장 다시' : P.mode === 'c' ? '문장 키우기' : '문장 강화';
    var scopeH = P.sk ? ST[P.sk].t1 : P.ch ? esc(CH[P.ch].ko) : P.les ? 'Lektion ' + P.les : '모든 문형';
    var scopeP = P.sk ? ST[P.sk].tp : P.ch ? CH[P.ch].ko : P.les ? 'Lektion ' + P.les : '모든 문형';
    var onList = /^liste(\/[a-z]+)?$/.test(P.back);
    var back = onList || (/^(s\/[a-z0-9]+|L\/\d\d)$/.test(P.back) && (ST[P.back.slice(2)] || D.lessons[P.back.slice(2)])) ? P.back
      : (P.sk ? 's/' + P.sk : P.les ? 'L/' + P.les : 'liste');   /* 시작한 화면으로 */
    var backT = /^liste/.test(back) ? '문장 강화' : back.charAt(0) === 'L' ? 'Lektion ' + back.slice(2) : ST[back.slice(2)].t1;
    var wrong = P.wrong.map(function (x) {
      var it = x.it, s = ST[it.s], show = x.off ? 0 : E.closest(it, x.given);
      return '<li><p class="sw-wl-h sw-t"><span class="sw-lvb">' + s.l + '</span><b>' + s.t1 + '</b>' + (it.c ? '<span class="sw-wl-c">' + mix(it.c) + '</span>' : '') + '</p>' +
        '<p class="sw-ml-b"' + (it.m ? '' : ' lang="de"') + '>' + esc(promptOf(it)) + '</p><p class="ft-full" lang="de">' + E.html(it.a[show]) + '</p>' +
        mineHTML(x.given, E.plain(it.a[show]), x.off) + (x.off ? '<p class="sw-dn">문장은 되지만, 이 문형의 구조가 아니에요.</p>' : '') +
        '<details><summary>구조 보기</summary>' + whyHTML(it) + '</details></li>';
    }).join('');
    var o = { sk: P.sk, ch: P.ch, les: P.les }, ms = missed(scopeList(o));
    document.title = scopeP + ' · ' + kind + ' · 결과 | ' + APP_NAME + (P.sk ? ' ' + ST[P.sk].l : '');
    app.innerHTML = '<main id="main" class="page view ft-res" tabindex="-1">' + topBar() +
      '<a class="pill sw-t" href="#/' + back + '">' + ICON.left + '<span>' + backT + '</span></a>' +
      '<div class="score ft-score-box"><div><span class="ft-res-k sw-t">' + scopeH + ' · ' + kind + '</span><p class="ft-res-big"><b>' + P.s + '</b> / ' + P.n + '</p></div>' +
      '<span>정답률 ' + pct(P.s, P.n) + '%</span></div>' +
      (wrong ? '<h2 class="ft-sub">다시 볼 문장 ' + P.wrong.length + '개</h2><ul class="ft-wl">' + wrong + '</ul>' : (P.n ? '<p class="ft-allok">모두 맞았어요.</p>' : '')) +
      '<div class="actions"><button type="button" class="btn pri" data-again="same">' + ICON.redo + '다시 하기</button>' +
      (ms.length ? '<button type="button" class="btn sec" data-again="w">' + ICON.pen + '틀린 문장 다시</button>' : '') +
      '<a class="btn sec" href="#/liste">' + ICON.list + '문장 강화</a></div></main>';
    var m = document.getElementById('main'); if (m) m.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ───────── 길 찾기 ───────── */
  function hash() { return location.hash.replace(/^#\/?/, ''); }
  function route(keepPlay) {
    var h = hash();
    if (!keepPlay) { if (P && !P.done) stopPlay(); P = null; }
    var m = /^s\/([a-z0-9]+)$/.exec(h), ml = /^L\/(\d\d)$/.exec(h);
    if (m) renderStruct(m[1]);
    else if (ml) renderLesson(ml[1]);
    else if (/^liste(\/[a-z]+)?$/.test(h)) renderList();
    else renderCover();
    fitGloss();
    if (!keepPlay) { var main = document.getElementById('main'); if (main) main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }
  window.addEventListener('hashchange', function () {
    var m = /^liste\/([a-z]+)$/.exec(hash());   /* 목록에서 탭만 바뀐 것이면 그 자리에서 바꿈 */
    if (m && !P && app.querySelector('.sw-home') && showTab(m[1])) return;
    route(false);
  });
  app.addEventListener('click', function (e) {
    var t = e.target;
    var same = t.closest('a[href^="#/"]');   /* 지금 주소와 같은 곳으로 가는 링크: hashchange가 없으니 직접 다시 그림 */
    if (same && same.getAttribute('href') === '#/' + hash()) { e.preventDefault(); route(false); return; }
    if (P && !P.done) {
      if (tileTap(t)) return;
      var seg = t.closest('[data-in]');   /* 답하는 방식 바꾸기: 조각 배열 ↔ 직접 쓰기 */
      if (seg) {
        var m0 = seg.getAttribute('data-in');
        if (P.stage === 'ans' && m0 !== P.in) { setInMode(m0); P.line = []; P.bank.forEach(function (x) { x.u = false; }); drawInput(true); }
        return;
      }
      if (t.closest('[data-act="clear"]')) { if (P.stage === 'ans') { P.line = []; P.bank.forEach(function (x) { x.u = false; }); drawTiles(); } return; }
      if (t.closest('[data-act="check"]')) { if (P.stage === 'ans') check(lineText()); return; }
      if (t.closest('[data-act="next"]')) { if (P.stage === 'done') nextItem(true); return; }
      if (t.closest('[data-act="quit"]')) {
        if (P.n) finish(); else { P = null; route(true); window.scrollTo(0, 0); }   /* 하나도 안 풀었으면 지금 주소의 화면으로 */
        return;
      }
      return;
    }
    var ag = t.closest('[data-again]');
    if (ag && P) {
      var o = { mode: ag.getAttribute('data-again') === 'w' ? 'w' : P.mode, sk: P.sk, ch: P.ch, les: P.les };
      P = null; startPlay(o); return;
    }
    var cb = t.closest('[data-chain]');
    if (cb && CH[cb.getAttribute('data-chain')]) { startPlay({ mode: 'c', ch: cb.getAttribute('data-chain') }); return; }
    var tb = t.closest('.sw-tabs [data-tab]');
    if (tb && !tb.disabled) {
      var tk = tb.getAttribute('data-tab');
      if (tk !== curTab() || hash() !== 'liste/' + tk) { try { location.replace('#/liste/' + tk); } catch (er) { showTab(tk); } }
      return;
    }
    var mo = t.closest('[data-mode]');
    if (mo && !mo.disabled) {
      var m = /^s\/([a-z0-9]+)$/.exec(hash()), ml = /^L\/(\d\d)$/.exec(hash()), w = mo.getAttribute('data-mode') === 'w';
      startPlay({ mode: w ? 'w' : m ? 'p' : ml ? 'L' : 'm', sk: m ? m[1] : '', les: ml ? ml[1] : '' });
      return;
    }
    if (lvClick(t)) return;
    if (t.closest('[data-act="clear"]')) {
      var mm = /^s\/([a-z0-9]+)$/.exec(hash());
      if (mm && ST[mm[1]] && window.confirm('「' + ST[mm[1]].tp + '」 문형의 기록(정답률 · 다시 볼 문장)을 모두 지울까요?')) { clearStruct(mm[1]); renderStruct(mm[1]); }
    }
  });
  document.addEventListener('keydown', function (e) {
    var tab = !P && e.target && e.target.closest ? e.target.closest('.sw-tabs [role="tab"]') : null;
    if (tab && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End')) {   /* 탭 줄: 화살표로 옆 탭 */
      var on = TABS.filter(tabCount), i = on.indexOf(tab.getAttribute('data-tab'));
      var j = e.key === 'Home' ? 0 : e.key === 'End' ? on.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + on.length) % on.length;
      e.preventDefault();
      if (showTab(on[j], true)) { try { history.replaceState(null, '', '#/liste/' + on[j]); } catch (er) {} }
      return;
    }
    if (!P || P.done || e.altKey || e.ctrlKey || e.metaKey) return;
    if (P.stage === 'done' && (e.key === 'Enter' || (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.id !== 'inp'))) {
      if (e.target && e.target.tagName === 'A') return;
      e.preventDefault(); nextItem(true);
      return;
    }
    if (P.stage === 'ans' && P.in === 't' && e.target.tagName !== 'TEXTAREA') {
      if (e.key === 'Backspace' && P.line.length) { e.preventDefault(); P.bank[P.line.pop()].u = false; drawTiles(); }
      else if (e.key === 'Enter' && !(e.target && e.target.classList && e.target.classList.contains('sw-tile')) && e.target.tagName !== 'BUTTON') {
        e.preventDefault(); check(lineText());
      }
    }
  });
  /* 학습 포탈이 다른 기기의 기록을 받았을 때: 풀고 있지 않으면 지금 화면을 다시 그림 */
  window.SODA_SYNC_RELOAD = function () {
    memRec = null; memSet = null;
    if (P) return true;
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    return true;
  };
  if (TEST) window.__sw = { cur: function () { return P && P.it; }, stage: function () { return P && P.stage; }, play: function () { return P; }, items: IT, structs: D.structs, chains: D.chains, engine: E };
  route(false);
})();
