/* SODA SATZWERKSTATT(문장 강화) · Sophia Deutsch Akademie
   문법 항목이 아니라 문장의 구조(자리 · 틀)와 문형으로 문장을 만드는 연습. 문항은 assets/data.js(tools/build.py가 tools/saetze.txt에서 만듦), 채점은 assets/engine.js.
   화면: 표지(#/) → 목록(#/liste[/<탭>]: 레벨 · 시작 단추 · 묶음 탭(문형 · 자리 · 늘리기 · 잇기 · 구문 · 품사 · 전치사 · 문장 키우기 · 바꿔 말하기) · 탭의 카드) → 문형 하나(#/s/<문형>) → 풀기 → 결과
         Syntalab 과 하나에 이어진 문형(#/L/20)은 Syntalab 과 끝의 「이 과 연습하기」에서 옵니다.
   묶음 일곱: 문형(동사가 정하는 뼈대) · 자리(첫 자리 · 동사 · 가운데 자리) · 늘리기(말 더하기) · 잇기(연결어마다 다른 동사 자리) · 구문(통째로 익히는 틀)
         · 품사(같은 뜻을 다른 품사로) · 전치사(전치사와 전치사구의 자리). 좁은 화면에서는 탭 아홉 개가 다섯 · 네 개씩 두 줄로 나옵니다(satz.css).
   문형마다 구조 그림이 있습니다: 보기 문장을 자리(성분)마다 끊어 쓰고 자리 이름을 그 아래에 붙인 것(한 줄이 절 하나). 목록 카드 · 문형 화면에 나오고, 풀이에는 자리 이름만 나옵니다.
   문항 두 가지: ① 기본 문장을 문형에 맞게 바꾸기 · 늘리기 · 잇기 ② 만들기 — 한국어 뜻과 성분 조각만 보고 문장을 만듦(문항의 m).
   답하는 방식 셋: 조각 배열(성분 조각을 차례로 누름) · 직접 쓰기 · 말하기(소리 내어 말한 뒤 모범 문장과 견주어 스스로 채점). 조각은 낱말이 아니라 성분 단위이고, 쓰지 않는 조각(문항의 x)이 섞일 수 있습니다.
         채점은 대소문자 · 문장부호 · ä/ae 차이를 보지 않고, 받는 답(문항의 a) 가운데 하나와 같으면 정답입니다.
         문장으로는 맞지만 이 문형의 구조가 아닌 답(문항의 o)은 정답으로 치지 않고 따로 알려 줍니다.
   한 번 더: 처음 답이 틀리면 정답을 바로 보여 주지 않고, 다른 낱말 · 자리와 구조 규칙(engine.js 의 diagnose)만 알려 준 뒤 한 번 더 풀게 합니다.
         기록 · 점수 · 통계는 처음 답으로 셉니다(다시 풀어 맞혀도 그 문항은 「다시 볼 문장」에 남음).
   두 단계: 조각 배열로 맞힌 문장은 다음에 나올 때 직접 쓰기로 나옵니다(문장 키우기 · 바꿔 말하기는 빼고). 문항 기록의 다섯째 값이 쓰기로 맞힌 횟수입니다.
   문장 키우기(D.chains): 뼈대 문장 하나를 단계마다 키우는 사슬. 앞 단계의 모범 문장이 다음 단계의 기본 문장입니다.
   바꿔 말하기(SETS): 기본 문장 하나를 여러 문형으로 바꿔 쓰는 묶음. 같은 기본 문장을 쓰는 문항이 두 문형 이상이면 저절로 묶입니다(문장 키우기 문항은 뺌).
   레벨: 전체 또는 한 레벨만 고릅니다. 처음 온 사람에게는 목록 위에서 레벨부터 묻습니다. 한 레벨을 고르면 그 레벨의 문형 · 문장 키우기 · 바꿔 말하기만 보입니다.
   시작 단추: 익힌 문형(한 문장이라도 푼 문형)이 없으면 첫 문형으로 가고, 있으면 익힌 문형에서만 섞어 냅니다(처음 보는 구조가 섞이지 않게).

   저장: localStorage 'soda-satz:v1' 한 칸
     { v: 1, it: { <문항 번호>: [푼 횟수, 맞힌 횟수, 마지막 결과 0 틀림 · 1 맞힘, 마지막 시각, 직접 쓰기로 맞힌 횟수] },
       log: [{ t 끝낸 시각, m 'p' 문형 하나 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'v' 바꿔 말하기 · 'L' Syntalab 과, k 문형 · 사슬 · 묶음 · 과(없으면 ''), n 푼 수, s 맞힌 수, sec 걸린 초 }] (최근 300개),
       mine: { <문형>: { t: [내 문장 셋까지], d 고친 시각, m 선생님께 보낸 시각 } } }
     문항 번호(기본 문장 번호.문형)는 올린 뒤에 바꾸지 않습니다.
   설정: localStorage 'soda-satz:set' { lv: [고른 레벨 하나] (비었으면 전체), lvSet: 레벨을 한 번이라도 골랐으면 1, tab: 목록에서 마지막으로 본 탭, cmp: 목록을 간단히 보면 1,
         in: { t: 손가락 기기의 답하는 방식, d: 마우스 기기의 답하는 방식 } ('t' 조각 배열 · 'w' 직접 쓰기 · 's' 말하기) }
   통계: 문항을 이 브라우저에서 처음 푼 결과와 틀린 답을 이름 없이 soda-counter Worker(POST /ans, 앱 'sw')로 보냅니다(사이트 주소에서만, 말하기로 스스로 채점한 답은 보내지 않음).
   내 문장 쓰기: 문형 화면 끝에서 그 문형으로 자기 문장을 쓰고, 학습 포탈에 로그인한 수강생은 선생님께 제출합니다(다른 Training 앱과 같은 Apps Script, ../assets/portal-login.js).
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
  /* 바꿔 말하기 묶음: 기본 문장이 같은 문항이 두 문형 이상(만들기 · 문장 키우기 문항은 뺌). 묶음의 레벨은 그 안에서 가장 높은 문형의 레벨, 열쇠는 첫 문항의 기본 문장 번호 */
  var SETS = [], SETBY = {};
  (function () {
    var g = {}, order = [], inChain = {};
    (D.chains || []).forEach(function (c) { c.steps.forEach(function (id) { inChain[id] = 1; }); });
    IT.forEach(function (x) { if (x.m || inChain[x.i]) return; var k = BA[x.b].b; if (!g[k]) { g[k] = []; order.push(k); } g[k].push(x); });
    order.forEach(function (k) {
      var a = g[k], ks = {}, l = 0;
      a.forEach(function (x) { ks[x.s] = 1; l = Math.max(l, LV.indexOf(ST[x.s].l)); });
      if (Object.keys(ks).length < 2) return;
      var s = { k: a[0].b, b: k, ko: BA[a[0].b].k, l: LV[l], items: a };
      SETS.push(s); SETBY[s.k] = s;
    });
    SETS.sort(function (p, q) { return LV.indexOf(p.l) - LV.indexOf(q.l); });
  })();
  var LOGO = 'assets/logo.png', BRAND = 'SODA SATZWERKSTATT';
  var TITLE = document.title, APP_NAME = 'SODA Satzwerkstatt';   /* 링크 이름(탭 제목): 「한국어 이름 | SODA 앱 이름 레벨」. 표지의 이름은 tools/seo.py 의 NAMES 가 정함(README 「링크 이름」) */
  var KEY = 'soda-satz:v1', SKEY = 'soda-satz:set', SENT = 'soda-ans:sent';
  var API = 'https://soda-counter.windschlaf.workers.dev/ans', N_SESSION = 10, N_MINE = 3;
  /* 「내 문장 쓰기」 제출: 다른 Training 앱과 같은 Apps Script 주소(선생님 메일로 감) */
  var SUBMIT_URL = 'https://script.google.com/macros/s/AKfycbxMAWjrhVgLqgKBYa3tZBIxbfnQ7Y1DYzmKO9fOonJbSdHE6_g1TDEXeykziZo1ujTt7g/exec';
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
  ICON.mic = '<svg ' + S20 + '><rect x="7.5" y="2.5" width="5" height="9" rx="2.5"/><path d="M4.5 9.5a5.5 5.5 0 0 0 11 0M10 15v2.5"/></svg>';
  ICON.vol = '<svg ' + S20 + '><path d="M3.5 8v4h2.8l3.7 3V5L6.3 8z"/><path d="M13 7.5a3.6 3.6 0 0 1 0 5M15.2 5.3a6.7 6.7 0 0 1 0 9.4"/></svg>';
  ICON.swap = '<svg ' + S20 + '><path d="M4 7h11M12 4l3 3-3 3M16 13H5M8 10l-3 3 3 3"/></svg>';
  ICON.info = '<svg ' + S20 + '><circle cx="10" cy="10" r="7"/><path d="M10 9.2v4.2M10 6.6h.01"/></svg>';
  ICON.mail = '<svg ' + S20 + '><rect x="2.5" y="4.5" width="15" height="11" rx="2"/><path d="m3.5 6 6.5 5 6.5-5"/></svg>';
  var app = document.getElementById('app');
  var P = null;          /* 풀고 있는 회차 */
  var wantMine = false;  /* 문형 화면을 그린 뒤 「내 문장 쓰기」 칸으로 내려갈지 */
  var byKey = false;     /* 마지막 입력이 키보드였는가(키보드로 풀 때만 「다음」 단추로 초점을 옮김) */
  document.addEventListener('keydown', function () { byKey = true; }, true);
  document.addEventListener('pointerdown', function () { byKey = false; }, true);

  /* ───────── 도구 ───────── */
  var esc = E.esc;
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dstr(t) { var d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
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
  /* typed: 직접 쓰기로 답했는가(맞혔으면 다섯째 값이 하나 늘어남) */
  function saveItem(id, ok, typed) {
    var o = store(), x = Array.isArray(o.it[id]) ? o.it[id] : [0, 0, 0, 0];
    var w = (+x[4] || 0) + (ok && typed ? 1 : 0), r = [(+x[0] || 0) + 1, (+x[1] || 0) + (ok ? 1 : 0), ok ? 1 : 0, Date.now()];
    if (w) r.push(w);
    o.it[id] = r;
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
  /* 내 문장: { t: [문장], d, m } */
  function mineOf(k) { var m = store().mine, x = m && typeof m === 'object' ? m[k] : null; return x && Array.isArray(x.t) ? x : { t: [], d: 0, m: 0 }; }
  function saveMine(k, texts, sentAt) {
    var o = store(), old;
    if (!o.mine || typeof o.mine !== 'object') o.mine = {};
    old = o.mine[k] && typeof o.mine[k] === 'object' ? o.mine[k] : {};
    var t = texts.map(function (x) { return String(x || '').replace(/\s+/g, ' ').trim().slice(0, 300); });
    while (t.length && !t[t.length - 1]) t.pop();
    if (!t.length && !old.m) delete o.mine[k];
    else o.mine[k] = { t: t, d: Date.now(), m: sentAt || +old.m || 0 };
    write(KEY, o);
  }
  function settings() { return memSet || read(SKEY) || {}; }
  function setOpt(k, v) { var s = settings(); s[k] = v; write(SKEY, s); }
  function curLv() {   /* 고른 레벨 하나('A1' …), 전체면 '' */
    var v = settings().lv;
    if (typeof v === 'string') v = [v];
    v = Array.isArray(v) ? v.filter(function (x) { return LV.indexOf(x) >= 0; }) : [];
    return v.length === 1 ? v[0] : '';
  }
  function setLv(v) { var s = settings(); s.lv = v ? [v] : []; s.lvSet = 1; write(SKEY, s); }
  function inMode() {   /* 답하는 방식: 't' 조각 배열 · 'w' 직접 쓰기 · 's' 말하기. 기기 종류마다 따로 기억 */
    var s = settings(), m = s.in && typeof s.in === 'object' ? s.in[TOUCH ? 't' : 'd'] : '';
    return m === 't' || m === 'w' || m === 's' ? m : (TOUCH ? 't' : 'w');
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
  function byLevel(a) { return a.map(function (x, i) { return [x, i]; }).sort(function (p, q) { return (LV.indexOf(p[0].l) - LV.indexOf(q[0].l)) || (p[1] - q[1]); }).map(function (x) { return x[0]; }); }
  function chainsOn() { var c = curLv(); return byLevel((D.chains || []).filter(function (x) { return !c || x.l === c; })); }
  function setsOn() { var c = curLv(); return SETS.filter(function (x) { return !c || x.l === c; }); }
  function pool() { var on = {}; structsOn().forEach(function (s) { on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function started(s) { return OF_S[s.k].some(function (x) { return rec(x.i); }); }
  /* 익힌 문형(한 문장이라도 푼 문형)의 문항: 「섞어서」는 여기서만 냄 */
  function mixPool() { var on = {}; structsOn().forEach(function (s) { if (started(s)) on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function nextNew() { var a = structsOn(), i; for (i = 0; i < a.length; i++) if (!started(a[i])) return a[i]; return null; }
  function lesStructs(L) { return D.structs.filter(function (s) { return s.L === L; }); }
  function lesItems(L) { var on = {}; lesStructs(L).forEach(function (s) { on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function missed(list) { return list.filter(function (x) { var r = rec(x.i); return r && !r[2]; }); }
  function sumRec(list) {   /* n 푼 횟수 · c 맞힌 횟수 · seen 푼 문항 · ok 마지막에 맞힌 문항 · wr 그 가운데 직접 쓰기로도 맞힌 문항 */
    var n = 0, c = 0, seen = 0, ok = 0, wr = 0;
    list.forEach(function (x) { var r = rec(x.i); if (r) { n += +r[0] || 0; c += +r[1] || 0; seen++; if (r[2]) { ok++; if (+r[4] > 0) wr++; } } });
    return { n: n, c: c, seen: seen, ok: ok, wr: wr };
  }
  function todayCount() { var t0 = today(), n = 0; store().log.forEach(function (l) { if (l && l.t >= t0) n += +l.n || 0; }); return n; }
  /* 조각으로만 맞힌 문항(쓰기 단계가 남은 문항) */
  function needsWrite(x) { var r = rec(x.i); return !!(r && r[2] && !(+r[4] > 0)); }
  function weight(x) {
    var r = rec(x.i), w;
    if (!r) w = 1;
    else if (!r[2]) w = 2.2;
    else if (!(+r[4] > 0)) w = 0.9;   /* 맞혔지만 아직 써 보지 않은 문장은 다시 나오게 */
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

  /* ───────── 모범 문장 듣기(브라우저의 말소리, 음성 파일 없음) ───────── */
  var CAN_SAY = (function () { try { return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function'; } catch (e) { return false; } })();
  function deVoice() {
    var vs = [], pick = null, i;
    try { vs = window.speechSynthesis.getVoices() || []; } catch (e) {}
    for (i = 0; i < vs.length; i++) {
      if (!/^de([-_]|$)/i.test(vs[i].lang || '')) continue;
      if (!pick || (/^de[-_]DE/i.test(vs[i].lang) && !/^de[-_]DE/i.test(pick.lang))) pick = vs[i];
    }
    return pick;
  }
  function say(text) {
    if (!CAN_SAY || !text) return;
    try {
      var s = window.speechSynthesis, u = new window.SpeechSynthesisUtterance(text), v = deVoice();
      s.cancel();
      u.lang = v ? v.lang : 'de-DE'; if (v) u.voice = v;
      u.rate = 0.92;
      s.speak(u);
    } catch (e) {}
  }
  function stopSay() { try { if (CAN_SAY) window.speechSynthesis.cancel(); } catch (e) {} }
  try { if (CAN_SAY) window.speechSynthesis.getVoices(); } catch (e) {}   /* 목소리 목록은 한 번 불러 둬야 채워지는 브라우저가 있음 */
  function sayBtn(text) {
    return CAN_SAY ? '<button type="button" class="sw-say" data-say="' + esc(text) + '" aria-label="모범 문장 듣기" title="모범 문장 듣기">' + ICON.vol + '</button>' : '';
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
      if (!g.offsetParent || !glWrapped(g)) continue;   /* 간단히 보기에서 숨긴 그림은 건너뜀 */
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
  function missBtn(list) {
    var ms = missed(list);
    return ms.length ? '<button type="button" class="btn sec" data-mode="w" aria-label="틀린 문장 ' + ms.length + '개 다시">' + ICON.redo + '<span>틀린 문장 ' + ms.length + '</span></button>' : '';
  }
  function goRow(list, label) {
    var n = Math.min(N_SESSION, list.length);
    return '<div class="sw-go"><button type="button" class="btn pri" data-mode="go"' + (n ? '' : ' disabled') + '>' + ICON.pen + '<span>' + label.replace('%n', n) + '</span></button>' + missBtn(list) + '</div>';
  }
  /* 목록의 시작 단추 줄: 익힌 문형이 없으면 첫 문형으로, 있으면 익힌 문형에서 섞어 내기 + 다음 문형 */
  function homeRow() {
    var mixL = mixPool(), nx = nextNew(), cur = curLv(), n = Math.min(N_SESSION, mixL.length);
    var newA = function (cls, label) { return '<a class="btn ' + cls + ' sw-t" href="#/s/' + nx.k + '">' + (cls === 'pri' ? ICON.pen : '') + '<span>' + label + nx.t1 + '</span>' + (cls === 'pri' ? '' : ICON.right) + '</a>'; };
    if (!mixL.length) return '<div class="sw-go home">' + (nx ? newA('pri', (cur ? cur + ' ' : '') + '첫 문형 · ') : '') + '</div>';
    return '<div class="sw-go home"><button type="button" class="btn pri" data-mode="go">' + ICON.pen + '<span>익힌 문형 섞어서 ' + n + '문장</span></button>' +
      (nx ? newA('sec', '다음 문형 · ') : '') + missBtn(pool()) + '</div>';
  }
  /* 진행: 맞힌 문장 / 전체. 막대의 짙은 부분은 직접 쓰기로도 맞힌 문장 */
  function statHTML(list, unit) {
    var r = sumRec(list);
    if (r.seen) return '<span class="sw-row-s' + (r.ok === list.length ? ' done' : '') + '" title="맞힌 문장 ' + r.ok + ' · 그 가운데 쓰기로 맞힌 문장 ' + r.wr + '">' + r.ok + ' / ' + list.length +
      '<i aria-hidden="true"><b style="width:' + pct(r.ok, list.length) + '%"></b><u style="width:' + pct(r.wr, list.length) + '%"></u></i></span>';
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
  /* 바꿔 말하기 카드: 기본 문장 하나 + 바꿔 쓸 구조들 */
  function setCard(s) {
    var names = [], seen = {};
    s.items.forEach(function (x) { if (!seen[x.s]) { seen[x.s] = 1; names.push(ST[x.s].tp); } });
    return '<li><button type="button" class="sw-pc sw-cc" data-set="' + s.k + '"><span class="sw-pc-h"><b class="sw-pc-t sw-de" lang="de">' + esc(s.b) + '</b><span class="sw-lvb">' + s.l + '</span>' + statHTML(s.items, '구조') + '</span>' +
      '<span class="sw-pc-x">' + esc(s.ko) + '</span><span class="sw-cc-z">' + ICON.swap + '<span class="sw-t">' + names.map(mix).join(' · ') + '</span></span></button></li>';
  }
  function promptOf(it) { var b = BA[it.b]; return it.m ? b.k : b.b; }
  function recordHTML(list, clearKey) {
    var r = sumRec(list);
    if (!r.seen) return '';
    var all = missed(list), ms = all.sort(function (a, b) { return rec(b.i)[3] - rec(a.i)[3]; }).slice(0, 5);
    return '<section class="sw-rec" aria-labelledby="rec-h"><h2 id="rec-h">내 기록</h2><p class="ft-rec"><span><b>' + r.ok + '</b> / ' + list.length + ' 맞힌 문장</span>' +
      '<span><b>' + r.wr + '</b> / ' + list.length + ' 쓰기로 맞힌 문장</span><span><b>' + pct(r.c, r.n) + '%</b> 정답률</span></p>' +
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
  var TABS = D.fams.map(function (f) { return f.k; }).concat(['ch', 'va']);   /* 묶음 일곱 + 문장 키우기 + 바꿔 말하기 */
  var TAB_KO = { ch: '문장 키우기', va: '바꿔 말하기' };
  function tabCount(t) { return t === 'ch' ? chainsOn().length : t === 'va' ? setsOn().length : structsOn().filter(function (s) { return s.f === t; }).length; }
  function curTab() {   /* 주소(#/liste/ve) → 설정에 남은 탭 → 문형이 있는 첫 탭 */
    var m = /^liste\/([a-z]+)$/.exec(hash()), t = m && TABS.indexOf(m[1]) >= 0 ? m[1] : settings().tab;
    if (TABS.indexOf(t) < 0 || !tabCount(t)) t = TABS.filter(tabCount)[0] || TABS[0];
    return t;
  }
  function setTab(t) { var s = settings(); if (s.tab !== t) { s.tab = t; write(SKEY, s); } }
  function tabsHTML(tab) {
    return '<div class="sw-tabs" role="tablist" aria-label="문형 묶음">' + TABS.map(function (t) {
      var on = t === tab;
      return '<button type="button" role="tab" id="tab-' + t + '"' + (TAB_KO[t] ? ' class="' + t + '"' : '') + ' data-tab="' + t + '" aria-selected="' + on + '" aria-controls="panel" tabindex="' + (on ? 0 : -1) + '"' +
        (tabCount(t) ? '' : ' disabled') + '>' + (TAB_KO[t] || esc(FA[t].ko)) + '</button>';
    }).join('') + '</div>';
  }
  function cmpBtn() {
    var on = !!settings().cmp;
    return '<button type="button" class="sw-cmp" data-act="cmp" aria-pressed="' + on + '">' + (on ? '구조 그림 보기' : '간단히 보기') + '</button>';
  }
  function panelHTML(tab) {
    var cur = curLv(), pre = cur ? cur + ' · ' : '';
    if (tab === 'ch') {
      var chs = chainsOn();
      return '<p class="sw-pn-h"><span>짧은 뼈대 문장을 단계마다 키워 긴 문장 하나로 만들어요.</span><small>' + pre + chs.length + '줄</small></p>' +
        '<ol class="sw-cards">' + chs.map(chainCard).join('') + '</ol>';
    }
    if (tab === 'va') {
      var ss0 = setsOn();
      return '<p class="sw-pn-h"><span>기본 문장 하나를 여러 구조로 바꿔 써요. ' + deHTML('DSH') + ' 문법 영역이 이런 바꿔 쓰기로 나와요.</span><small>' + pre + ss0.length + '묶음</small></p>' +
        '<ol class="sw-cards">' + ss0.map(setCard).join('') + '</ol>';
    }
    var ss = structsOn().filter(function (s) { return s.f === tab; });
    return '<p class="sw-pn-h"><span>' + esc(FA[tab].sub) + '</span><small>' + pre + ss.length + '문형</small></p>' +
      '<p class="sw-pn-c">' + cmpBtn() + '</p><ol class="sw-cards' + (settings().cmp ? ' cmp' : '') + '">' + ss.map(patCard).join('') + '</ol>';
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
  /* 처음 온 사람: 레벨부터 고르게 함(한 번 고르면 다시 나오지 않음) */
  function firstHTML() {
    var has = {};
    D.structs.forEach(function (s) { has[s.l] = (has[s.l] || 0) + 1; });
    return '<section class="sw-first" aria-labelledby="first-h"><h2 id="first-h">어느 레벨부터 할까요?</h2>' +
      '<p>고른 레벨의 문형만 보여 줘요. 위쪽 레벨 줄에서 언제든 바꿀 수 있어요.</p>' +
      '<div class="sw-first-b" role="group" aria-label="레벨 고르기">' + LV.map(function (l) {
        return '<button type="button" data-first="' + l + '"><b>' + l + '</b><span>' + (has[l] || 0) + '문형</span></button>';
      }).join('') + '<button type="button" class="all" data-first=""><b>전체</b><span>모든 레벨</span></button></div></section>';
  }
  function renderList() {
    document.title = TITLE;
    var cur = curLv(), r = sumRec(IT), td = todayCount(), tab = curTab();
    var first = !settings().lvSet && !r.seen;
    setTab(tab);
    app.innerHTML = '<main id="main" class="page view sw-home" tabindex="-1">' + topBar() +
      '<header class="sw-hh"><div class="sw-hh-t"><h1>문장 강화</h1><p>문형으로 뼈대를 세우고, 자리를 바꾸고, 말을 더해 문장을 키워요.</p>' +
      (r.seen ? '<p class="ft-sum">강화한 문장 <b>' + r.seen + '</b> / ' + IT.length + ' · 정답률 <b>' + pct(r.c, r.n) + '%</b>' + (td ? ' · 오늘 <b>' + td + '</b>문장' : '') + '</p>' : '') + '</div>' +
      (first ? '' : '<div class="sw-hh-c">' + lvSeg() + homeRow() + '</div>') + '</header>' +
      (first ? firstHTML() : '') +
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
  /* 내 문장 쓰기: 이 문형으로 쓴 자기 문장 셋까지. 이 기기에 남고, 학습 포탈에 로그인한 수강생은 선생님께 제출 */
  function portalUser() { return window.SODAPortal ? window.SODAPortal.user() : null; }
  function portalLine() { return window.SODAPortal ? window.SODAPortal.lineHtml() : '<p class="pl-line pl-need">학습 포탈에 로그인해야 제출할 수 있어요.</p>'; }
  function mineHTMLBox(s) {
    var m = mineOf(s.k), has = m.t.some(function (x) { return x; }), i, rows = '';
    for (i = 0; i < N_MINE; i++) rows += '<textarea class="sw-ta sw-mine-ta" data-mine="' + i + '" rows="1" lang="de" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" maxlength="300" aria-label="내 문장 ' + (i + 1) + '" placeholder="' + (i + 1) + '">' + esc(m.t[i] || '') + '</textarea>';
    return '<section class="sw-mb" id="mine" aria-labelledby="mine-h"><h2 id="mine-h">내 문장 쓰기</h2>' +
      '<p class="sw-mb-p">이 문형으로 내 이야기를 세 문장까지 써 보세요. 쓴 문장은 이 기기에 남아요.</p>' + rows +
      '<div class="sw-mb-a"><button type="button" class="btn pri" data-act="mine-send"' + (has ? ' data-portal-gate' : '') + (has && portalUser() ? '' : ' disabled') + '>' + ICON.mail + '선생님께 제출하기</button>' +
      '<button type="button" class="btn sec" data-act="mine-copy"' + (has ? '' : ' disabled') + '>복사</button></div>' +
      '<p class="sw-mb-m" id="mine-msg" aria-live="polite">' + (m.m ? '마지막으로 보낸 때: ' + dstr(m.m) : '') + '</p>' + portalLine() +
      '<p class="sw-mb-n">' + ICON.info + '<span>제출하기는 소피아 독일어학원 수강생을 위한 기능이에요. 제출한 문장은 선생님 메일로 가고, 선생님이 읽고 첨삭해요. 수강생이 아니어도 문장을 쓰고 복사해 둘 수 있어요.</span></p></section>';
  }
  function mineTexts() { var a = []; app.querySelectorAll('[data-mine]').forEach(function (t) { a[+t.getAttribute('data-mine')] = t.value; }); return a; }
  function mineMsg(t, cl) { var m = document.getElementById('mine-msg'); if (m) { m.textContent = t; m.className = 'sw-mb-m' + (cl ? ' ' + cl : ''); } }
  function grow(t) { if (!t) return; t.style.height = 'auto'; t.style.height = Math.max(t.scrollHeight + 2, 0) + 'px'; }
  function mineSync() {   /* 쓴 것이 있으면 단추를 켬(제출 단추는 로그인까지 해야 켜짐) */
    var has = mineTexts().some(function (x) { return String(x || '').trim(); });
    var sb = app.querySelector('[data-act="mine-send"]'), cb = app.querySelector('[data-act="mine-copy"]');
    if (sb) { if (has) sb.setAttribute('data-portal-gate', ''); else sb.removeAttribute('data-portal-gate'); sb.disabled = !(has && portalUser()); }
    if (cb) cb.disabled = !has;
  }
  function mineReport(s, texts, nm, now) {
    return ['학생: ' + nm, '앱: SODA-Lehrwerk Satzwerkstatt (문장 강화)', '문형: ' + s.tp + ' (' + s.l + ' · ' + FA[s.f].ko + ')', '보기: ' + s.mini, '보낸 시각: ' + dstr(now), '', '내 문장:']
      .concat(texts.map(function (t, i) { return (i + 1) + '. ' + t; })).join('\n');
  }
  function mineCopy(k) {
    var s = ST[k], texts = mineTexts().map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    if (!s || !texts.length) return;
    var u = portalUser(), txt = mineReport(s, texts, u ? u.id : '학생', Date.now());
    var done = function (ok) { mineMsg(ok ? '복사했어요.' : '복사하지 못했어요. 문장을 길게 눌러 복사하세요.', ok ? 'ok' : 'no'); };
    try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
  }
  function mineSend(k) {
    var s = ST[k], texts = mineTexts().map(function (x) { return String(x || '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    var u = portalUser(), nm = u ? u.id : '', bt = app.querySelector('[data-act="mine-send"]');
    if (!s || !texts.length) return;
    if (!nm) { mineMsg('학습 포탈에 로그인해야 제출할 수 있어요.', 'no'); return; }
    var now = Date.now(), fin = false;
    var end = function (ok, msg) {
      if (fin) return;
      fin = true; clearTimeout(tm);
      if (ok) saveMine(k, mineTexts(), now);
      mineMsg(ok ? dstr(now) + ' 선생님께 메일로 제출했어요.' : msg + ' 계속 안 되면 「복사」로 문장을 복사해 선생님께 보내 주세요.', ok ? 'ok' : 'no');
      mineSync();
    };
    var tm = setTimeout(function () { end(false, '응답이 없어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); }, 60000);
    if (bt) bt.disabled = true;
    mineMsg('보내고 있어요…', '');
    var pl = { v: 1, kind: 'modelltest', app: 'lehrwerk', appName: 'Satzwerkstatt ' + s.tp, exam: 'Lehrwerk Satzwerkstatt', mt: s.tp + ' (' + s.l + ')', module: '내 문장 쓰기',
      name: nm, finished: dstr(now), used: '-', byTime: false, body: mineReport(s, texts, nm, now), speaking: null, count: texts.length,
      data: JSON.stringify({ app: 'satzwerkstatt', format: 1, student: nm, sentAt: new Date(now).toISOString(), struct: s.k, level: s.l, name: s.tp, sentences: texts }), page: location.href.split('#')[0] };
    if (TEST || !LIVE) { setTimeout(function () { end(true); }, 50); return; }   /* 사이트 밖(시험)에서는 보내지 않음 */
    try {
      fetch(SUBMIT_URL, { method: 'POST', body: JSON.stringify(pl) }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.ok) end(true); else end(false, (j && j.message) || '보내지 못했어요.');
      }, function () { end(false, '서버에 연결하지 못했어요.'); });
    } catch (e) { end(false, '이 브라우저에서는 보낼 수 없어요.'); }
  }
  var mineT = 0;
  app.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'inp') { grow(t); return; }
    if (!t || !t.hasAttribute || !t.hasAttribute('data-mine')) return;
    grow(t); mineSync();
    var m = /^s\/([a-z0-9]+)$/.exec(hash());
    if (!m) return;
    clearTimeout(mineT);
    mineT = setTimeout(function () { if (app.querySelector('[data-mine]')) saveMine(m[1], mineTexts()); }, 400);
  });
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
      '<aside class="sw-pat-a">' + recordHTML(list, k) + mineHTMLBox(s) + prevNext(s) + '</aside></div></main>';
    app.querySelectorAll('[data-mine]').forEach(grow);
    if (wantMine) {
      wantMine = false;
      setTimeout(function () { var b = document.getElementById('mine'), t = app.querySelector('[data-mine]'); if (b) b.scrollIntoView({ block: 'start' }); if (t) t.focus({ preventScroll: true }); }, 60);
    }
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
  function lvClick(t) {   /* 레벨 고르기: 전체 또는 레벨 하나(처음 온 사람의 레벨 고르기 단추 포함) */
    var fb = t.closest('[data-first]'), b = fb || t.closest('[data-lv]');
    if (!b || b.disabled) return false;
    var v = b.getAttribute(fb ? 'data-first' : 'data-lv') || '';
    if (!fb && v === curLv() && settings().lvSet) return true;
    setLv(v);
    var y = fb ? 0 : window.scrollY;
    route(true);
    window.scrollTo(0, y);
    var nb = app.querySelector('[data-lv="' + v + '"]'); if (nb) nb.focus({ preventScroll: true });
    return true;
  }

  /* ───────── 풀기 ───────── */
  /* o: { mode 'p' 문형 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'v' 바꿔 말하기 · 'L' 과, sk 문형, ch 사슬, vs 묶음, les 과 } */
  function scopeList(o) {
    if (o.sk) return OF_S[o.sk];
    if (o.ch) return CH[o.ch].items;
    if (o.vs) return SETBY[o.vs].items;
    if (o.les) return lesItems(o.les);
    if (o.mode === 'm') { var mp = mixPool(); return mp.length ? mp : pool(); }
    return pool();
  }
  function seq(o) { return o.mode === 'c' || o.mode === 'v'; }   /* 차례가 정해진 회차(단계 줄이 나옴) */
  function startPlay(o) {
    var items;
    if (seq(o)) items = scopeList(o).slice();
    else if (o.mode === 'w') items = shuffle(missed(scopeList(o))).slice(0, N_SESSION);
    else items = pickList(scopeList(o), N_SESSION);
    if (!items.length) return;
    P = { mode: o.mode, sk: o.sk || '', ch: o.ch || '', vs: o.vs || '', les: o.les || '', back: hash(), items: items, k: -1, it: null, n: 0, s: 0, wrong: [], res: {}, t0: Date.now(), done: false, stage: '' };
    var name = o.sk ? ST[o.sk].tp : o.ch ? CH[o.ch].ko + ' · 문장 키우기' : o.vs ? '바꿔 말하기' : o.les ? 'Lektion ' + o.les : '익힌 문형';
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
      /* 아래 막대(조각 배열일 때 지우기 · 확인, 채점 뒤에는 다음)는 main 밖에 둠: 화면 아래에 늘 붙어 있어야 함 */
      '<div class="ft-foot" id="foot" hidden><div class="ft-foot-in" id="foot-in"></div></div>';
    nextItem();
  }
  function stopPlay() {
    stopSay();
    if (P && !P.done && P.n) saveSession(P.mode, P.sk || P.ch || P.vs || P.les, P.n, P.s, (Date.now() - P.t0) / 1000);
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
  function stepsHTML(it) {   /* 문장 키우기 · 바꿔 말하기의 단계 줄: 맞힌 단계 · 틀린 단계 · 지금 단계 · 남은 단계 */
    return P.items.map(function (x, i) {
      var r = P.res[x.i], c = x === it && r === undefined ? 'cur' : r === 1 ? 'ok' : r === 0 ? 'no' : '';
      return '<li' + (c ? ' class="' + c + '"' : '') + '><span class="vh">' + (i + 1) + '단계' + (c === 'cur' ? ' 지금' : c === 'ok' ? ' 맞힘' : c === 'no' ? ' 틀림' : '') + '</span></li>';
    }).join('');
  }
  function nextItem(focusIt) {
    if (!P) return;
    stopSay();
    if (P.k + 1 >= P.items.length) { finish(); return; }
    P.k++;
    var it = P.it = P.items[P.k], s = ST[it.s], b = BA[it.b], sq = seq(P);
    P.stage = 'ans'; P.given = ''; P.line = []; P.tryN = 1; P.first = null;
    /* 조각으로만 맞힌 문장은 이번에 직접 쓰기로(차례가 정해진 회차는 빼고). 학생이 방식을 바꾸면 그 문항에서는 따르지 않음 */
    P.force = !sq && needsWrite(it) && inMode() === 't' ? 'w' : '';
    /* 조각이 우연히 모범 문장 순서로 섞였으면(쓰지 않는 조각은 빼고 봄) 다시 섞음 */
    var order = shuffle(it.t.concat(it.x || []));
    for (var tries = 0; tries < 10 && inOrder(it, order); tries++) order = shuffle(order);
    P.bank = order.map(function (t) { return { t: t, u: false }; });
    document.getElementById('meta').innerHTML = '<span class="sw-lvb">' + s.l + '</span><b class="sw-t">' + s.t1 + '</b>';
    var st = document.getElementById('steps');
    st.hidden = !sq; st.innerHTML = sq ? stepsHTML(it) : '';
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
  /* 답하는 방식 고르기: 조각 · 쓰기 · 말하기 */
  function modesHTML(m) {
    var b = function (k, ic, t) { return '<button type="button" data-in="' + k + '" aria-pressed="' + (m === k) + '">' + ic + '<span>' + t + '</span></button>'; };
    return '<div class="sw-modes" role="group" aria-label="답하는 방식">' + b('t', ICON.tiles, '조각') + b('w', ICON.key, '쓰기') + b('s', ICON.mic, '말하기') + '</div>';
  }
  function givenHTML(it, extra) {   /* 만들기 문항은 쓰기 · 말하기에서도 주어진 말(성분 조각)을 보여 줌 */
    return it.m ? '<div class="sw-given"><p lang="de" aria-label="주어진 말">' + P.bank.map(function (x) { return '<span>' + esc(x.t) + '</span>'; }).join('') + '</p>' +
      (extra ? '<p class="sw-xn">' + ICON.info + '쓰지 않는 말이 ' + extra + '개 섞여 있어요.</p>' : '') + '</div>' : '';
  }
  /* 단추 줄: 한 번 더 풀 때는 「정답 보기」가 붙음 */
  function actsHTML(m) {
    var rv = P.tryN === 2 ? '<button type="button" class="btn sec" data-act="reveal">정답 보기</button>' : '';
    if (m === 't') return rv + '<button type="button" class="btn sec" data-act="clear">지우기</button><button type="button" class="btn pri" data-act="check" id="go">' + (rv ? '다시 확인' : '확인') + '</button>';
    if (m === 'w') return rv + '<button type="submit" class="btn pri" id="go">' + (rv ? '다시 확인' : '확인') + '</button>';
    return '<button type="button" class="btn pri" data-act="show" id="go">모범 문장 보기</button>';
  }
  function drawActs() {
    var m = P.in, foot = document.getElementById('foot'), a = app.querySelector('#ans .sw-act');
    if (m === 't' && TOUCH) { document.getElementById('foot-in').innerHTML = actsHTML(m); foot.hidden = false; if (a) a.remove(); return; }
    foot.hidden = true;
    if (a) a.innerHTML = actsHTML(m);
  }
  /* 답하는 칸: 조각 배열 · 직접 쓰기 · 말하기.
     단추(지우기 · 확인) 자리 — 손가락 기기의 조각 배열: 화면 아래 막대(엄지가 닿는 곳, 채점 뒤 「다음」과 같은 자리).
     직접 쓰기: 입력 칸 아래(글자판이 아래 막대를 가림). 마우스 기기의 조각 배열: 조각 아래(화면 맨 아래까지 가지 않게) */
  function drawInput(focusIt) {
    var m = P.force || inMode(), it = P.it, ans = document.getElementById('ans');
    P.in = m;
    var extra = (it.x || []).length;
    var note = P.force === 'w' ? '<p class="sw-stage">' + ICON.pen + '<span>조각으로 맞힌 문장이에요. 이번에는 직접 써 보세요.</span></p>' : '';
    if (m === 't') {
      ans.innerHTML = modesHTML(m) + '<div class="sw-line" id="line" role="group" aria-label="만든 문장"></div>' +
        (extra ? '<p class="sw-xn">' + ICON.info + '쓰지 않는 조각이 ' + extra + '개 섞여 있어요.</p>' : '') +
        '<div class="sw-bank" id="bank" role="group" aria-label="성분 조각"></div><div class="sw-act"></div>';
      drawActs();
      drawTiles();
      if (focusIt && byKey) { var bt = ans.querySelector('.sw-bank .sw-tile'); if (bt) bt.focus({ preventScroll: true }); }
    } else if (m === 'w') {
      ans.innerHTML = modesHTML(m) + note + givenHTML(it, extra) + '<form id="form" autocomplete="off"><label class="vh" for="inp">만든 문장</label>' +
        '<textarea id="inp" class="sw-ta" rows="2" lang="de" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="문장을 쓰세요"></textarea>' +
        '<div class="ft-uml" role="group" aria-label="특수 문자 넣기">' + ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(function (c) {
          return '<button type="button" class="ft-k" data-ch="' + c + '" tabindex="-1">' + c + '</button>';
        }).join('') + '</div><div class="sw-act"></div></form>';
      drawActs();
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
        grow(inp);
        inp.focus(); try { inp.setSelectionRange(s + 1, s + 1); } catch (er) {}
      });
      if (!TOUCH || focusIt) inp.focus({ preventScroll: true });
    } else {
      ans.innerHTML = modesHTML(m) + givenHTML(it, extra) +
        '<p class="sw-say-h">' + ICON.mic + '<span>문장을 소리 내어 말한 다음, 모범 문장을 보고 스스로 채점하세요.</span></p><div class="sw-act"></div>';
      drawActs();
      if (focusIt && byKey) { var g = document.getElementById('go'); if (g) g.focus({ preventScroll: true }); }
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
  function clearMarks() {   /* 한 번 더 풀 때: 답을 고치기 시작하면 틀림 표시를 지움 */
    var ln = document.getElementById('line'), inp = document.getElementById('inp');
    if (ln) ln.classList.remove('is-no');
    if (inp) { inp.classList.remove('is-no'); inp.removeAttribute('aria-invalid'); }
  }
  function tileTap(t) {
    if (!P || P.stage !== 'ans' || P.in !== 't') return false;
    var b = t.closest('.sw-tile');
    if (!b || b.disabled) return false;
    var foc;
    clearMarks();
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
    if (P.tryN === 1) {   /* 처음 답: 기록 · 통계는 이 답으로 */
      P.first = { given: given, ok: ok, off: off };
      saveItem(it.i, ok, P.in === 'w');
      report(it, ok, given);
      if (!ok) { P.tryN = 2; showHint(it, given, off); return; }
    }
    endItem(it, hit, given, ok, off);
  }
  /* 말하기: 모범 문장을 보여 주고 스스로 채점 */
  function showModel() {
    var it = P.it, fb = document.getElementById('fb'), mp = E.plain(it.a[0]);
    P.stage = 'self';
    app.querySelectorAll('#ans .sw-act, #ans .sw-say-h, #ans .sw-modes').forEach(function (x) { x.hidden = true; });
    var others = it.a.slice(1);
    fb.innerHTML = '<p class="fb-res self">' + ICON.mic + '내가 말한 문장과 견주어 보세요</p><p class="ft-full sw-full" lang="de">' + E.html(it.a[0]) + sayBtn(mp) + '</p>' + LEGEND +
      (others.length ? '<p class="ft-alt">이것도 맞아요: ' + others.slice(0, 3).map(function (a) { return '<span lang="de">' + esc(E.plain(a)) + '</span>'; }).join(' · ') + (others.length > 3 ? ' 외 ' + (others.length - 3) + '개' : '') + '</p>' : '');
    document.getElementById('foot-in').innerHTML = '<button type="button" class="btn sec" data-act="self0">다르게 말했어요</button><button type="button" class="btn pri" data-act="self1" id="go">' + ICON.ok + '맞게 말했어요</button>';
    document.getElementById('foot').hidden = false;
    if (byKey) { var g = document.getElementById('go'); if (g) g.focus({ preventScroll: true }); }
  }
  function selfGrade(ok) {
    var it = P.it;
    P.first = { given: '', ok: ok, off: false };
    saveItem(it.i, ok, false);   /* 스스로 채점한 답은 통계로 보내지 않음 */
    endItem(it, ok ? 0 : -1, '', ok, false);
  }
  function diffHTML(d) { return d.g.map(function (x) { return x[1] ? esc(x[0]) : '<span class="sw-dx">' + esc(x[0]) + '</span>'; }).join(' '); }
  /* 쓴 답과 모범 문장의 차이를 한두 줄로: 낱말은 같고 자리만 다르면 자리만, 낱말이 다르면 확인할 낱말을 알려 줌.
     hint: 한 번 더 풀기 전이면 모범 문장의 낱말을 드러내지 않음 */
  function diffNote(d, hint) {
    var gx = d.g.filter(function (x) { return !x[1]; }).map(function (x) { return E.fold(x[0]); }).sort();
    var tw = d.t.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; });
    var tx = tw.map(E.fold).sort();
    if (!gx.length && !tx.length) return '';
    if (gx.join(' ') === tx.join(' ')) return '<p class="sw-dn">빨간 낱말의 자리가 달라요.</p>';
    if (hint) return gx.length ? '<p class="sw-dn">빨간 낱말은 다른 낱말이거나 자리가 달라요.</p>' + (tx.length > gx.length ? '<p class="sw-dn">빠진 낱말이 있어요.</p>' : '') : '<p class="sw-dn">빠진 낱말이 있어요.</p>';
    return (gx.length ? '<p class="sw-dn">빨간 낱말은 모범 문장과 다르거나 자리가 달라요.</p>' : '') +
      (tw.length > 4 ? '<p class="sw-dn">모범 문장과 다른 낱말이 ' + tw.length + '개 있어요.</p>'   /* 많이 다르면 하나하나 늘어놓지 않음 */
        : tw.length ? '<p class="sw-dn">모범 문장에서 확인할 낱말: <span lang="de">' + tw.map(esc).join(' · ') + '</span></p>' : '');
  }
  function mineHTML(given, mp, off, hint) {
    var d = E.diff(given, mp);
    return '<p class="sw-mine"><span class="sw-lab">쓴 답</span><span class="sw-mine-t" lang="de">' + (off ? esc(given) : diffHTML(d)) + '</span></p>' + (off ? '' : diffNote(d, hint));
  }
  /* 구조 규칙(engine.js diagnose): 틀린 까닭을 낱말이 아니라 자리의 규칙으로 */
  function rulesHTML(it, given, reveal) {
    var r = given ? E.diagnose(it, given, BA[it.b].b, reveal) : [];
    return r.length ? '<ul class="sw-rules">' + r.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '';
  }
  function whyHTML(it) {   /* 풀이: 구조 그림 + 구조 설명 + 문항 풀이 */
    var s = ST[it.s];
    return '<div class="sw-why"><span class="sw-lab">구조</span>' + skelHTML(s) + '<ul class="ft-why"><li>' + s.note + '</li>' + (it.n ? '<li>' + it.n + '</li>' : '') + '</ul></div>';
  }
  /* 처음 답이 틀렸을 때: 정답은 보여 주지 않고 다른 곳과 구조 규칙만 알려 준 뒤 한 번 더 */
  function showHint(it, given, off) {
    var fb = document.getElementById('fb'), inp = document.getElementById('inp'), line = document.getElementById('line');
    var mp = E.plain(it.a[E.closest(it, given)]);
    if (inp) { inp.classList.add('is-no'); inp.setAttribute('aria-invalid', 'true'); }
    if (line) line.classList.add('is-no');
    app.querySelector('.ft-q').classList.add('no');
    fb.innerHTML = '<p class="fb-res try">' + ICON.redo + '한 번 더 해 보세요</p>' +
      (off ? '<p class="sw-dn">문장은 되지만, 이 문형의 구조가 아니에요. 과제의 틀에 맞게 다시 써 보세요.</p>' : mineHTML(given, mp, false, true) + rulesHTML(it, given, false)) +
      '<div class="sw-why"><span class="sw-lab">구조</span>' + skelHTML(ST[it.s]) + '</div>';
    drawActs();
    if (inp) { inp.focus({ preventScroll: true }); }
    var q = app.querySelector('.ft-q'), r = q.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 90) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  /* 문항 끝내기: 점수와 「다시 볼 문장」은 처음 답으로 */
  function endItem(it, hit, given, ok, off) {
    var f = P.first || { given: given, ok: ok, off: off }, retried = P.tryN === 2;
    P.stage = 'done'; P.n++; if (f.ok) P.s++;
    P.given = given; P.res[it.i] = f.ok ? 1 : 0;
    if (!f.ok) P.wrong.push({ it: it, given: f.given, off: f.off, fixed: retried && ok });
    var inp = document.getElementById('inp'), line = document.getElementById('line');
    if (inp) { inp.readOnly = true; inp.classList.remove('is-no'); inp.classList.add(ok ? 'is-ok' : 'is-no'); if (ok) inp.removeAttribute('aria-invalid'); else inp.setAttribute('aria-invalid', 'true'); }
    if (line) { line.classList.remove('is-no'); line.classList.add(ok ? 'is-ok' : 'is-no'); drawTiles(true); document.getElementById('bank').hidden = true; }
    app.querySelectorAll('#ans .sw-act, #ans .ft-uml, #ans .sw-xn, #ans .sw-given, #ans .sw-modes, #ans .sw-stage, #ans .sw-say-h').forEach(function (x) { x.hidden = true; });
    var q = app.querySelector('.ft-q'); q.classList.remove('ok', 'no'); q.classList.add(ok ? 'ok' : 'no');
    if (seq(P)) document.getElementById('steps').innerHTML = stepsHTML(it);
    setProg();
    showFeedback(it, hit, given, ok, off, retried);
  }
  function showFeedback(it, hit, given, ok, off, retried) {
    var fb = document.getElementById('fb'), s = ST[it.s], typed = P.in === 'w', self = P.in === 's';
    var show = ok ? Math.max(0, hit) : (off || !given ? 0 : E.closest(it, given)), model = it.a[show], mp = E.plain(model);
    var head = ok ? '<p class="fb-res ok">' + ICON.ok + (retried ? '다시 풀어 맞았어요' : '맞았어요') + '</p>'
      : off ? '<p class="fb-res no off">' + ICON.no + '문장은 되지만, 이 문형의 구조가 아니에요</p>'
        : self ? '<p class="fb-res no">' + ICON.no + '모범 문장을 따라 말해 보세요</p>'
          : '<p class="fb-res no">' + ICON.no + '모범 문장과 견주어 보세요</p>';
    var mine = ok || !given ? '' : mineHTML(given, mp, off) + (off ? '' : rulesHTML(it, given, true));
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
    if (seq(P) && P.k === P.items.length - 1) {   /* 마지막 단계: 문장이 자란 길 · 같은 뜻의 여러 구조를 한데 보여 줌 */
      var c = P.mode === 'c' ? CH[P.ch] : null;
      sum = '<div class="sw-sum"><p class="sw-sum-h">' + (c ? ICON.grow + '이 문장이 자란 길' : ICON.swap + '같은 뜻, 여러 구조') + '</p><ol><li class="b"><span class="sw-lab">' + (c ? '뼈대' : '기본') + '</span><span lang="de">' + esc(BA[P.items[0].b].b) + '</span></li>' +
        P.items.map(function (x, i) {
          return '<li><span class="sw-lvb">' + (i + 1) + '</span><span lang="de">' + E.html(x.a[0]) + '</span></li>';
        }).join('') + '</ol>' + (c ? '<p class="sw-sum-k">' + esc(c.end) + '</p>' : '') + '</div>';
    }
    fb.innerHTML = head + mine + '<p class="ft-full sw-full" lang="de">' + E.html(model) + sayBtn(mp) + '</p>' + LEGEND + tips + alts + whyHTML(it) + sum +
      (s.L ? '<div class="ft-fb-l">' + lessonLink(s.L, 'ft-les sm') + '</div>' : '');
    document.getElementById('foot-in').innerHTML = '<button type="button" class="btn pri" data-act="next" id="next">' +
      (P.k + 1 >= P.items.length ? '결과 보기' : seq(P) ? '다음 단계' : '다음') + ICON.right + '</button>';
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
    stopSay();
    saveSession(P.mode, P.sk || P.ch || P.vs || P.les, P.n, P.s, (Date.now() - P.t0) / 1000);
    renderResult();
  }
  function renderResult() {
    var kind = P.mode === 'w' ? '틀린 문장 다시' : P.mode === 'c' ? '문장 키우기' : P.mode === 'v' ? '바꿔 말하기' : '문장 강화';
    var scopeH = P.sk ? ST[P.sk].t1 : P.ch ? esc(CH[P.ch].ko) : P.vs ? deHTML(SETBY[P.vs].b) : P.les ? 'Lektion ' + P.les : '익힌 문형';
    var scopeP = P.sk ? ST[P.sk].tp : P.ch ? CH[P.ch].ko : P.vs ? SETBY[P.vs].b : P.les ? 'Lektion ' + P.les : '익힌 문형';
    var onList = /^liste(\/[a-z]+)?$/.test(P.back);
    var back = onList || (/^(s\/[a-z0-9]+|L\/\d\d)$/.test(P.back) && (ST[P.back.slice(2)] || D.lessons[P.back.slice(2)])) ? P.back
      : (P.sk ? 's/' + P.sk : P.les ? 'L/' + P.les : 'liste');   /* 시작한 화면으로 */
    var backT = /^liste/.test(back) ? '문장 강화' : back.charAt(0) === 'L' ? 'Lektion ' + back.slice(2) : ST[back.slice(2)].t1;
    var wrong = P.wrong.map(function (x) {
      var it = x.it, s = ST[it.s], show = x.off || !x.given ? 0 : E.closest(it, x.given);
      return '<li><p class="sw-wl-h sw-t"><span class="sw-lvb">' + s.l + '</span><b>' + s.t1 + '</b>' + (it.c ? '<span class="sw-wl-c">' + mix(it.c) + '</span>' : '') +
        (x.fixed ? '<span class="sw-wl-f">다시 풀어 맞힘</span>' : '') + '</p>' +
        '<p class="sw-ml-b"' + (it.m ? '' : ' lang="de"') + '>' + esc(promptOf(it)) + '</p><p class="ft-full" lang="de">' + E.html(it.a[show]) + '</p>' +
        (x.given ? mineHTML(x.given, E.plain(it.a[show]), x.off) + (x.off ? '<p class="sw-dn">문장은 되지만, 이 문형의 구조가 아니에요.</p>' : rulesHTML(it, x.given, true)) : '') +
        '<details><summary>구조 보기</summary>' + whyHTML(it) + '</details></li>';
    }).join('');
    var o = { sk: P.sk, ch: P.ch, vs: P.vs, les: P.les, mode: P.mode }, ms = missed(scopeList(o));
    document.title = scopeP + ' · ' + kind + ' · 결과 | ' + APP_NAME + (P.sk ? ' ' + ST[P.sk].l : '');
    app.innerHTML = '<main id="main" class="page view ft-res" tabindex="-1">' + topBar() +
      '<a class="pill sw-t" href="#/' + back + '">' + ICON.left + '<span>' + backT + '</span></a>' +
      '<div class="score ft-score-box"><div><span class="ft-res-k sw-t">' + scopeH + ' · ' + kind + '</span><p class="ft-res-big"><b>' + P.s + '</b> / ' + P.n + '</p></div>' +
      '<span>처음에 맞힌 문장 ' + pct(P.s, P.n) + '%</span></div>' +
      (wrong ? '<h2 class="ft-sub">다시 볼 문장 ' + P.wrong.length + '개</h2><ul class="ft-wl">' + wrong + '</ul>' : (P.n ? '<p class="ft-allok">모두 맞았어요.</p>' : '')) +
      /* 문형 하나를 끝냈으면 그 문형으로 자기 문장을 쓰게 이끎 */
      (P.mode === 'p' && P.sk ? '<a class="sw-mgo" href="#/s/' + P.sk + '" data-go="mine">' + ICON.pen + '<span><b>이 문형으로 내 문장 쓰기</b><small>익힌 구조로 내 이야기를 세 문장 써 보세요.</small></span>' + ICON.right + '</a>' : '') +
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
  function resetAns() { P.line = []; P.bank.forEach(function (x) { x.u = false; }); }
  app.addEventListener('click', function (e) {
    var t = e.target;
    var sy = t.closest('[data-say]');
    if (sy) { say(sy.getAttribute('data-say')); return; }
    var gm = t.closest('[data-go="mine"]');
    if (gm) wantMine = true;
    var same = t.closest('a[href^="#/"]');   /* 지금 주소와 같은 곳으로 가는 링크: hashchange가 없으니 직접 다시 그림 */
    if (same && same.getAttribute('href') === '#/' + hash()) { e.preventDefault(); route(false); return; }
    if (P && !P.done) {
      if (tileTap(t)) return;
      var seg = t.closest('[data-in]');   /* 답하는 방식 바꾸기: 조각 · 쓰기 · 말하기 */
      if (seg) {
        var m0 = seg.getAttribute('data-in');
        if (P.stage === 'ans' && m0 !== P.in) {
          var keep = P.in === 'w' && document.getElementById('inp') ? document.getElementById('inp').value : '';
          P.force = ''; setInMode(m0); resetAns(); drawInput(true);
          if (P.tryN === 2) drawActs();
          if (keep && m0 === 'w') document.getElementById('inp').value = keep;
        }
        return;
      }
      if (t.closest('[data-act="clear"]')) { if (P.stage === 'ans') { resetAns(); clearMarks(); drawTiles(); } return; }
      if (t.closest('[data-act="check"]')) { if (P.stage === 'ans') check(lineText()); return; }
      if (t.closest('[data-act="reveal"]')) { if (P.stage === 'ans' && P.tryN === 2) endItem(P.it, -1, P.first.given, false, P.first.off); return; }
      if (t.closest('[data-act="show"]')) { if (P.stage === 'ans' && P.in === 's') showModel(); return; }
      if (t.closest('[data-act="self1"]')) { if (P.stage === 'self') selfGrade(true); return; }
      if (t.closest('[data-act="self0"]')) { if (P.stage === 'self') selfGrade(false); return; }
      if (t.closest('[data-act="next"]')) { if (P.stage === 'done') nextItem(true); return; }
      if (t.closest('[data-act="quit"]')) {
        if (P.n) finish(); else { stopSay(); P = null; route(true); window.scrollTo(0, 0); }   /* 하나도 안 풀었으면 지금 주소의 화면으로 */
        return;
      }
      return;
    }
    var ag = t.closest('[data-again]');
    if (ag && P) {
      var o = { mode: ag.getAttribute('data-again') === 'w' ? 'w' : P.mode, sk: P.sk, ch: P.ch, vs: P.vs, les: P.les };
      P = null; startPlay(o); return;
    }
    var cb = t.closest('[data-chain]');
    if (cb && CH[cb.getAttribute('data-chain')]) { startPlay({ mode: 'c', ch: cb.getAttribute('data-chain') }); return; }
    var vb = t.closest('[data-set]');
    if (vb && SETBY[vb.getAttribute('data-set')]) { startPlay({ mode: 'v', vs: vb.getAttribute('data-set') }); return; }
    var tb = t.closest('.sw-tabs [data-tab]');
    if (tb && !tb.disabled) {
      var tk = tb.getAttribute('data-tab');
      if (tk !== curTab() || hash() !== 'liste/' + tk) { try { location.replace('#/liste/' + tk); } catch (er) { showTab(tk); } }
      return;
    }
    if (t.closest('[data-act="cmp"]')) { setOpt('cmp', settings().cmp ? 0 : 1); showTab(curTab()); var cbn = app.querySelector('[data-act="cmp"]'); if (cbn && byKey) cbn.focus(); return; }
    var mo = t.closest('[data-mode]');
    if (mo && !mo.disabled) {
      var m = /^s\/([a-z0-9]+)$/.exec(hash()), ml = /^L\/(\d\d)$/.exec(hash()), w = mo.getAttribute('data-mode') === 'w';
      startPlay({ mode: w ? 'w' : m ? 'p' : ml ? 'L' : 'm', sk: m ? m[1] : '', les: ml ? ml[1] : '' });
      return;
    }
    if (lvClick(t)) return;
    var ms = /^s\/([a-z0-9]+)$/.exec(hash());
    if (ms && t.closest('[data-act="mine-send"]')) { mineSend(ms[1]); return; }
    if (ms && t.closest('[data-act="mine-copy"]')) { mineCopy(ms[1]); return; }
    if (t.closest('[data-act="clear"]')) {
      if (ms && ST[ms[1]] && window.confirm('「' + ST[ms[1]].tp + '」 문형의 기록(정답률 · 다시 볼 문장)을 모두 지울까요?')) { clearStruct(ms[1]); renderStruct(ms[1]); }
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
      if (e.key === 'Backspace' && P.line.length) { e.preventDefault(); clearMarks(); P.bank[P.line.pop()].u = false; drawTiles(); }
      else if (e.key === 'Enter' && !(e.target && e.target.classList && e.target.classList.contains('sw-tile')) && e.target.tagName !== 'BUTTON') {
        e.preventDefault(); check(lineText());
      }
    }
  });
  app.addEventListener('input', function (e) { if (P && P.tryN === 2 && e.target && e.target.id === 'inp') clearMarks(); });
  /* 학습 포탈이 다른 기기의 기록을 받았을 때: 풀고 있지 않으면 지금 화면을 다시 그림(내 문장을 쓰는 중이면 그대로 둠) */
  window.SODA_SYNC_RELOAD = function () {
    memRec = null; memSet = null;
    if (P) return true;
    var a = document.activeElement;
    if (a && a.hasAttribute && a.hasAttribute('data-mine')) return true;
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    return true;
  };
  if (window.SODAPortal && window.SODAPortal.onChange) window.SODAPortal.onChange(function () { mineSync(); });
  if (TEST) window.__sw = { cur: function () { return P && P.it; }, stage: function () { return P && P.stage; }, play: function () { return P; }, items: IT, structs: D.structs, chains: D.chains, sets: SETS, engine: E };
  route(false);
})();
