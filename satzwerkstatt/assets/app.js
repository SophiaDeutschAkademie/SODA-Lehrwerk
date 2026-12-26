/* SODA SATZWERKSTATT(문장 강화) · Sophia Deutsch Akademie
   문법 항목이 아니라 문장의 구조(자리 · 틀)와 문형으로 문장을 만드는 연습. 문항은 assets/data.js(tools/build.py가 tools/의 글 파일에서 만듦), 채점 · 틀린 까닭 · 복습 일정은 assets/engine.js.
   화면: 표지(#/) → 목록(#/liste[/<탭>]: 레벨 · 오늘 할 것 · 묶음 탭과 카드) → 문형 하나(#/s/<문형>) → 풀기 → 결과
         쓰임 묶음(#/g/<묶음>) · 쓰기 과제(#/t/<쓰기 훈련 챕터>) · 자주 틀리는 곳(#/fehler) · 오늘 다시 볼 문형 바로 풀기(#/heute, 목차와 오늘 복습에서 옴)
         Syntalab 과 하나에 이어진 문형(#/L/20)은 Syntalab 과 끝의 「이 과 연습하기」에서 옵니다.
   탭 열: 묶음 일곱(문형 · 자리 · 늘리기 · 잇기 · 구문 · 품사 · 전치사) + 문장 키우기 + 바꿔 말하기(쓰임 묶음 · 한 문장을 여러 구조로) + 글쓰기. 좁은 화면에서는 다섯 개씩 두 줄(satz.css).
   배우는 순서: 문형의 r(tools/lernen.py의 ORDER). 「다음 문형」과 문형 화면의 앞뒤 링크가 이 순서를 씁니다.
   문형마다 구조 그림(보기 문장을 자리마다 끊어 쓰고 자리 이름을 붙인 것, 한 줄이 절 하나) · 뜻과 소리가 있는 보기 세 문장 · 연결어의 뜻이 있습니다.

   문항 두 가지: ① 기본 문장을 문형에 맞게 바꾸기 · 늘리기 · 잇기 ② 만들기 — 한국어 뜻과 성분 조각만 보고 문장을 만듦(문항의 m). 채점 뒤에는 완성 문장의 뜻(문항의 k, 없으면 기본 문장의 뜻)을 보여 줍니다.
   답하는 방식 셋: 조각 배열(성분 조각을 차례로 누름) · 직접 쓰기 · 말하기(소리 내어 말한 뒤 모범 문장과 견주어 스스로 채점). 쓰지 않는 조각(문항의 x)이 섞일 수 있습니다.
         채점은 대소문자 · 문장부호 · ä/ae 차이를 보지 않고, 받는 답(문항의 a) 가운데 하나와 같으면 정답입니다.
         문장으로는 맞지만 이 문형의 구조가 아닌 답(문항의 o)은 정답으로 치지 않고 따로 알려 줍니다.
   한 번 더: 처음 답이 틀리면 정답을 바로 보여 주지 않고, 다른 낱말 · 자리와 틀린 까닭의 갈래(engine.js의 why)만 알려 준 뒤 한 번 더 풀게 합니다. 채점 뒤에는 까닭(문항의 w)까지 나옵니다.
         회차 끝에는 틀린 문장을 다섯 개까지 한 번 더 냅니다(기록하지 않음). 기록 · 점수 · 통계는 처음 답으로 셉니다.
   도움 줄이기: 조각 배열로 맞힌 문장은 다음에 직접 쓰기로, 쓰기로 맞힌 만들기 문장은 그다음에 주어진 말 없이 뜻만 보고 쓰기로 나옵니다(차례가 정해진 회차는 빼고).
         뜻만 보고 쓴 답이 받는 답과 다르면 모범 문장과 견주어 스스로 채점합니다(맞는 문장이 여럿일 수 있음).

   날을 나눠 다시 보기: 새 문형은 첫날 여섯 문장(쉬운 것부터, 제시어가 골고루)을 풀고, 1 · 3 · 7일 뒤에 아직 풀지 않은 문장 두 개씩으로 다시 봅니다.
         두 문장을 모두 처음에 맞히면 다음 단계로, 틀리면 다음 날 다시. 세 번 모두 맞히면 「익힌 문형」입니다(sch). 한 번에 다섯 문형까지 냅니다.
         전에 풀던 사람(일정이 없는 기록)은 세 문장 이상 푼 문형을 마지막으로 푼 다음 날부터 다시 볼 문형으로 봅니다.
   이름 가리고 풀기(섞어서 · 다시 보기 · 쓰임 묶음 · 자주 틀리는 곳): 구조를 스스로 고르도록 문형 이름과 구조를 말하는 지시문 대신 완성 문장의 뜻과 중립 지시문(문형의 mx)을 냅니다.
         섞어서 · 다시 보기의 연결어 문항은 연결어를 주지 않고 뜻을 보고 셋 가운데 고르게 합니다(문형의 ch, 문항의 cs). 이름과 구조는 첫 답 뒤에 나옵니다.
         같은 기본 문장의 다른 문형으로 맞게 쓴 답은 틀렸다고 치지 않고 다른 구조로 다시 쓰게 합니다.
   쓰임 묶음(D.groups): 이유 · 양보처럼 쓰임이 비슷해 헷갈리는 구조를 견주고 섞어 푸는 묶음. 고른 레벨까지의 문형만 냅니다.
   쓰기 과제(D.texts): 쓰기 훈련(../schreibtraining) 챕터마다 도움이 되는 문형. 먼저 써 보기 → 문형 익히기 → 다시 쓰기.
   자주 틀리는 곳: 처음 답이 틀릴 때마다 까닭의 갈래를 적어 두고(er, 최근 200개), 한 달 안에 세 번 넘게 틀린 갈래를 모아 풉니다.
   빨리 말하기: 쓰기로 맞힌 다섯 문장을 뜻만 보고 세 바퀴 말합니다. 둘째 바퀴는 첫 바퀴 시간의 80%, 셋째 바퀴는 60%.
   문장 키우기(D.chains): 뼈대 문장 하나를 단계마다 키우는 사슬. 앞 단계의 모범 문장이 다음 단계의 기본 문장입니다.
   바꿔 말하기(SETS): 기본 문장 하나를 여러 문형으로 바꿔 쓰는 묶음. 같은 기본 문장을 쓰는 문항이 두 문형 이상이면 저절로 묶입니다(문장 키우기 문항은 뺌).
   레벨: 전체 또는 한 레벨만 고릅니다. 처음 온 사람에게는 목록 위에서 레벨부터 묻습니다. 한 레벨을 고르면 그 레벨의 문형 · 문장 키우기 · 바꿔 말하기 · 쓰기 과제만 보입니다(다시 볼 문형은 레벨과 상관없이).

   저장: localStorage 'soda-satz:v1' 한 칸
     { v: 1, it: { <문항 번호>: [푼 횟수, 맞힌 횟수, 마지막 결과 0 틀림 · 1 맞힘, 마지막 시각, 직접 쓰기로 맞힌 횟수, 뜻만 보고 맞힌 횟수] },
       sch: { <문형>: [단계 0 · 1 · 2(3 = 익힘), 다시 볼 날(날짜 번호), 정한 시각] },
       er: [[틀린 시각, 까닭의 갈래, 문항 번호]] (최근 200개),
       log: [{ t 끝낸 시각, m 'p' 문형 하나 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'v' 바꿔 말하기 · 'L' Syntalab 과 · 'r' 다시 보기 · 'g' 쓰임 묶음 · 't' 자주 틀리는 곳 · 'x' 쓰기 과제의 문형 · 'f' 빨리 말하기,
               k 문형 · 사슬 · 묶음 · 과 · 챕터 · 갈래(없으면 ''), n 푼 수, s 맞힌 수, sec 걸린 초 }] (최근 300개),
       mine: { <문형>: { t: [내 문장 셋까지], d 고친 시각, m 선생님께 보낸 시각 } } }
     문항 번호(기본 문장 번호.문형)는 올린 뒤에 바꾸지 않습니다.
   설정: localStorage 'soda-satz:set' { lv: [고른 레벨 하나] (비었으면 전체), lvSet: 레벨을 한 번이라도 골랐으면 1, tab: 목록에서 마지막으로 본 탭, cmp: 목록을 간단히 보면 1,
         in: { t: 손가락 기기의 답하는 방식, d: 마우스 기기의 답하는 방식 } ('t' 조각 배열 · 'w' 직접 쓰기 · 's' 말하기) }
   통계: 문항을 이 브라우저에서 처음 푼 결과와 틀린 답을 이름 없이 soda-counter Worker(POST /ans, 앱 'sw')로 보냅니다(사이트 주소에서만. 스스로 채점한 답과, 연결어를 고르게 한 문항은 보내지 않음).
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
  /* 배우는 순서 · 쓰임 묶음 · 쓰기 과제 · 까닭의 갈래 */
  var LEARN = D.structs.slice().sort(function (a, b) { return a.r - b.r; }), GR = {}, TX = {}, CO = {};
  LEARN.forEach(function (s, i) { s.n = i; });
  (D.groups || []).forEach(function (g) { GR[g.k] = g; });
  (D.texts || []).forEach(function (t) { TX[t.i] = t; });
  (D.codes || []).forEach(function (c) { CO[c[0]] = { k: c[0], ko: c[1], sub: c[2] }; });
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
  var N_PLAN = 3, N_DUE = 5, N_AGAIN = 5, N_CODE = 8, N_FAST = 5;   /* 복습 날을 정하는 문장 수 · 한 번에 다시 볼 문형 수 · 회차 끝에 다시 낼 문장 수 · 자주 틀리는 곳의 문장 수 · 빨리 말할 문장 수 */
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
  ICON.time = '<svg ' + S20 + '><circle cx="10" cy="11" r="6.5"/><path d="M10 7.5V11l2.4 1.6M8 2.5h4"/></svg>';
  ICON.cal = '<svg ' + S20 + '><rect x="3" y="4.5" width="14" height="12.5" rx="2"/><path d="M3 8.5h14M7 2.5v3.5M13 2.5v3.5M7 12.5l2 2 4-4"/></svg>';
  ICON.aim = '<svg ' + S20 + '><circle cx="10" cy="10" r="7"/><circle cx="10" cy="10" r="3"/><path d="M10 10h.01"/></svg>';
  ICON.eye = '<svg ' + S20 + '><path d="M2.5 10S5.5 5 10 5s7.5 5 7.5 5-3 5-7.5 5-7.5-5-7.5-5z"/><circle cx="10" cy="10" r="2.2"/></svg>';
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
  /* 한국어 사이에 나오는 독일어 이름: lang 표시를 달아 다른 독일어와 같은 크기로 */
  function deHTML(t) { return '<span class="sw-de" lang="de">' + esc(t) + '</span>'; }
  function deList(a) { return a.map(deHTML).join(' · '); }
  function cap1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 섞은 조각이 쓰지 않는 조각을 빼고 보면 모범 문장 순서 그대로인지 */
  function inOrder(it, xs, order) {
    if (it.t.length < 2) return false;
    var rest = xs.slice();
    return order.filter(function (t) { var k = rest.indexOf(t); if (k < 0) return true; rest.splice(k, 1); return false; }).join('\n') === it.t.join('\n');
  }
  var cRaw = '', cObj = null;   /* 기록 칸은 자주 읽으므로, 글이 그대로면 지난번에 푼 것을 다시 씀 */
  function read(k) {
    try {
      var s = localStorage.getItem(k);
      if (!s) return null;
      if (k === KEY && cObj && s === cRaw) return cObj;
      var o = JSON.parse(s);
      if (o && typeof o === 'object') { if (k === KEY) { cRaw = s; cObj = o; } return o; }
    } catch (e) {}
    return null;
  }
  var writing = false, memRec = null, memSet = null;
  function write(k, o) {
    writing = true;
    try {
      var s = JSON.stringify(o);
      localStorage.setItem(k, s);
      if (k === KEY) { memRec = null; cRaw = s; cObj = o; } else if (k === SKEY) memSet = null;
    }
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
  /* o: { w 직접 쓰기로 답했는가(맞혔으면 다섯째 값이 하나 늘어남), f 뜻만 보고 썼는가(여섯째 값), c 틀린 까닭의 갈래 } */
  function saveItem(id, ok, o) {
    o = o || {};
    var d = store(), x = Array.isArray(d.it[id]) ? d.it[id] : [0, 0, 0, 0], t = Date.now();
    var w = (+x[4] || 0) + (ok && o.w ? 1 : 0), f = (+x[5] || 0) + (ok && o.f ? 1 : 0), r = [(+x[0] || 0) + 1, (+x[1] || 0) + (ok ? 1 : 0), ok ? 1 : 0, t];
    if (w || f) r.push(w);
    if (f) r.push(f);
    d.it[id] = r;
    if (!ok && o.c && CO[o.c]) {
      if (!Array.isArray(d.er)) d.er = [];
      d.er.push([t, o.c, id]);
      if (d.er.length > 200) d.er = d.er.slice(-200);
    }
    write(KEY, d);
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
    if (o.sch && typeof o.sch === 'object') delete o.sch[sk];
    if (Array.isArray(o.er)) o.er = o.er.filter(function (e) { return !(BY[e && e[2]] && BY[e[2]].s === sk); });
    write(KEY, o);
  }
  /* ───────── 날을 나눠 다시 보기(일정 셈은 engine.js) ───────── */
  function todayNo() { return E.dayNo(Date.now()); }
  function planOf(k) {   /* [단계, 날, 시각] 또는 null. 일정이 없는 예전 기록은 세 문장 이상 푼 문형이면 마지막으로 푼 다음 날부터 */
    var o = store(), p = o.sch && typeof o.sch === 'object' ? o.sch[k] : null, n = 0, last = 0;
    if (Array.isArray(p) && p.length >= 2) return p;
    OF_S[k].forEach(function (x) { var r = o.it[x.i]; if (Array.isArray(r)) { n++; last = Math.max(last, +r[3] || 0); } });
    return n >= N_PLAN ? E.planFirst(E.dayNo(last || Date.now()), last) : null;
  }
  function setPlan(k, p) {
    var o = store();
    if (!o.sch || typeof o.sch !== 'object' || Array.isArray(o.sch)) o.sch = {};
    o.sch[k] = p;
    write(KEY, o);
  }
  /* 문형 하나를 푼 회차가 끝났을 때: 일정이 없으면 내일부터로 정함 */
  function firstPlan(k) {
    var o = store(), n = 0;
    if (o.sch && Array.isArray(o.sch[k])) return;
    OF_S[k].forEach(function (x) { if (Array.isArray(o.it[x.i])) n++; });
    if (n >= N_PLAN) setPlan(k, E.planFirst(todayNo(), Date.now()));
  }
  /* 문형의 상태: st 'new' 풀지 않음 · 'try' 한두 문장만 풂 · 'due' 오늘 다시 봄 · 'wait' d일 뒤 다시 봄 · 'done' 익힘, p 일정 */
  function stateOf(k) {
    var o = store(), p = planOf(k);
    if (!p) return { st: OF_S[k].some(function (x) { return Array.isArray(o.it[x.i]); }) ? 'try' : 'new', p: null, d: 0 };
    if (+p[0] >= 3) return { st: 'done', p: p, d: 0 };
    var d = (+p[1] || 0) - todayNo();
    return { st: d <= 0 ? 'due' : 'wait', p: p, d: d };
  }
  /* 오늘까지 다시 볼 문형: 오래 기다린 것부터(레벨 고르기와 상관없이) */
  function dueList() { return LEARN.filter(function (s) { return stateOf(s.k).st === 'due'; }).sort(function (a, b) { return planOf(a.k)[1] - planOf(b.k)[1]; }); }
  function inDays(d) { return d <= 0 ? '오늘' : d === 1 ? '내일' : d + '일 뒤'; }
  /* 지난 한 달 동안 틀린 까닭의 갈래: [{ c 갈래, n 틀린 횟수, ids 문항(최근 것부터) }] 많은 것부터 */
  function errList() {
    var by = {}, t0 = Date.now() - 30 * 86400000, a = store().er;
    (Array.isArray(a) ? a : []).forEach(function (e) {
      if (!Array.isArray(e) || !(e[0] >= t0) || !CO[e[1]] || !BY[e[2]]) return;
      var b = by[e[1]] = by[e[1]] || { c: e[1], n: 0, ids: [] };
      b.n++; var i = b.ids.indexOf(e[2]); if (i >= 0) b.ids.splice(i, 1); b.ids.unshift(e[2]);
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (p, q) { return q.n - p.n; });
  }
  function errOften() { return errList().filter(function (e) { return e.n >= 3; }); }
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

  /* 한국어와 독일어가 섞인 짧은 글(제시어 · 단계 이름): 독일어 낱말 묶음만 lang 표시로 감쌈 */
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
  function byLearn(a) { return a.slice().sort(function (p, q) { return p.r - q.r; }); }
  function chainsOn() { var c = curLv(); return byLevel((D.chains || []).filter(function (x) { return !c || x.l === c; })); }
  function setsOn() { var c = curLv(); return SETS.filter(function (x) { return !c || x.l === c; }); }
  function pool() { var on = {}; structsOn().forEach(function (s) { on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function started(s) { return OF_S[s.k].some(function (x) { return rec(x.i); }); }
  /* 연습한 문형(한 문장이라도 푼 문형)의 문항: 「섞어서」는 여기서만 냄 */
  function mixPool() { var on = {}; structsOn().forEach(function (s) { if (started(s)) on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function nextNew() { var c = curLv(), i; for (i = 0; i < LEARN.length; i++) if ((!c || LEARN[i].l === c) && !started(LEARN[i])) return LEARN[i]; return null; }
  function lesStructs(L) { return D.structs.filter(function (s) { return s.L === L; }); }
  function lesItems(L) { var on = {}; lesStructs(L).forEach(function (s) { on[s.k] = 1; }); return IT.filter(function (x) { return on[x.s]; }); }
  function missed(list) { return list.filter(function (x) { var r = rec(x.i); return r && !r[2]; }); }
  function sumRec(list) {   /* n 푼 횟수 · c 맞힌 횟수 · seen 푼 문항 · ok 마지막에 맞힌 문항 · wr 그 가운데 직접 쓰기로도 맞힌 문항 */
    var n = 0, c = 0, seen = 0, ok = 0, wr = 0;
    list.forEach(function (x) { var r = rec(x.i); if (r) { n += +r[0] || 0; c += +r[1] || 0; seen++; if (r[2]) { ok++; if (+r[4] > 0) wr++; } } });
    return { n: n, c: c, seen: seen, ok: ok, wr: wr };
  }
  function todayCount() { var t0 = today(), n = 0; store().log.forEach(function (l) { if (l && l.t >= t0) n += +l.n || 0; }); return n; }
  /* 도움 줄이기: 조각으로만 맞힌 문항은 쓰기로, 쓰기로 맞힌 만들기 문항은 뜻만 보고 */
  function needsWrite(x) { var r = rec(x.i); return !!(r && r[2] && !(+r[4] > 0)); }
  function needsFree(x) { var r = x.m ? rec(x.i) : null; return !!(r && r[2] && +r[4] > 0 && !(+r[5] > 0)); }
  function weight(x) {
    var r = rec(x.i), w;
    if (!r) w = 0.8;                      /* 아직 풀지 않은 문장은 다시 볼 때 쓰려고 조금 덜 */
    else if (!r[2]) w = 2.2;
    else if (!(+r[4] > 0)) w = 0.9;       /* 맞혔지만 아직 써 보지 않은 문장은 다시 나오게 */
    else if (x.m && !(+r[5] > 0)) w = 0.7; /* 뜻만 보고 쓰는 단계가 남은 만들기 문장 */
    else w = (r[1] / Math.max(1, r[0])) >= 0.75 ? 0.2 : 0.5;
    if (r && Date.now() - (+r[3] || 0) < 6 * 3600 * 1000) w *= 0.35;   /* 방금 푼 문항은 덜 */
    return w;
  }
  /* 같은 문장으로 보는 열쇠: 기본 문장이 같은 문항(같은 문장을 다른 제시어로 바꾸는 문항)은 한 회차에 겹치지 않게 */
  function sameKey(x) { var b = BA[x.b]; return b && b.b ? b.b : x.b; }
  /* 완성 문장의 뜻 */
  function mean(x) { return x.k || BA[x.b].k; }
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
  /* 여러 묶음에서 골고루 n개: 묶음마다 하나씩 돌아가며, 같은 기본 문장은 한 번만 */
  function pickEven(lists, n) {
    var qs = shuffle(lists.filter(function (l) { return l.length; })).map(function (l) { return pickList(l, l.length); }), out = [], used = {}, left = true, pass;
    for (pass = 0; pass < 2 && out.length < n; pass++) {   /* 둘째 판에는 같은 기본 문장이라도 채움 */
      left = true;
      while (out.length < n && left) {
        left = false;
        for (var q = 0; q < qs.length && out.length < n; q++) {
          for (var i = 0; i < qs[q].length; i++) {
            var x = qs[q][i];
            if (!pass && used[sameKey(x)]) continue;
            used[sameKey(x)] = 1; out.push(x); qs[q].splice(i, 1); left = true;
            break;
          }
        }
      }
    }
    return out;
  }
  function unseen(list) { return list.filter(function (x) { return !rec(x.i); }); }
  /* 문형 하나를 풀 때: 처음이면 여섯 문장(쉬운 것부터). 그다음에는 쓰기 · 뜻만 보고 쓰기가 남은 문장 넷까지 + 새 문장 여섯까지, 모자라면 푼 문장으로 채움 */
  function lessonSize(k) {
    var list = OF_S[k], u = unseen(list).length, ag;
    if (u === list.length) return Math.min(E.N_FIRST, u);
    ag = Math.min(4, list.filter(function (x) { return needsWrite(x) || needsFree(x); }).length);
    return ag + Math.min(E.N_FIRST, u) >= E.N_FIRST ? ag + Math.min(E.N_FIRST, u) : Math.min(N_SESSION, list.length);
  }
  function lessonItems(k) {
    var list = OF_S[k], u = unseen(list), n = lessonSize(k), out;
    if (u.length === list.length) out = E.pickFirst(u, E.N_FIRST, sameKey);
    else {
      out = list.filter(function (x) { return needsWrite(x) || needsFree(x); }).sort(function (a, b) { return rec(a.i)[3] - rec(b.i)[3]; }).slice(0, 4);
      out = out.concat(E.pickFirst(u, E.N_FIRST, sameKey));
    }
    if (out.length < n) out = out.concat(pickList(list.filter(function (x) { return out.indexOf(x) < 0; }), n - out.length));
    return out.slice(0, n);
  }
  /* 다시 볼 문형마다 아직 풀지 않은 문장 두 개씩, 같은 문형이 이어지지 않게 */
  function reviewItems(ks) {
    var out = [];
    ks.forEach(function (k) { out = out.concat(E.pickReview(OF_S[k], E.N_REV, function (x) { return rec(x.i); }, sameKey, rnd)); });
    return E.interleave(shuffle(out));
  }
  /* 쓰임 묶음: 고른 레벨까지의 문형(전체면 모두) */
  function memsOn(g) { var c = curLv(), n = LV.indexOf(c); return g.m.filter(function (m) { return !c || LV.indexOf(ST[m.s].l) <= n; }); }
  function memItems(m) { return OF_S[m.s].filter(function (x) { return !m.f || m.f.indexOf(x.c) >= 0 || m.f.indexOf(x.b) >= 0; }); }
  function groupsOn() { return (D.groups || []).filter(function (g) { return memsOn(g).length >= 2; }); }
  function groupItems(g) { var out = []; memsOn(g).forEach(function (m) { out = out.concat(memItems(m)); }); return out; }
  /* 섞어 풀 문형: 연습한 문형이 둘 이상이면 그 문형만, 아니면 쉬운 것부터 셋(처음 보는 구조가 많이 섞이지 않게) */
  function groupPlay(g) {
    var on = memsOn(g), st = on.filter(function (m) { return started(ST[m.s]); });
    return st.length >= 2 ? st : on.slice(0, 3);
  }
  function groupPick(g) { return E.interleave(pickEven(groupPlay(g).map(memItems), N_SESSION)); }
  /* 자주 틀리는 갈래 하나: 그 갈래로 틀린 문장 넷까지 + 그 갈래의 쓰지 않는 조각이 있거나 그 갈래로 틀린 문형의 다른 문장 */
  function codePick(c) {
    var e = errList().filter(function (x) { return x.c === c; })[0], ids = e ? e.ids : [], pat = {}, own, rest;
    ids.forEach(function (id) { pat[BY[id].s] = 1; });
    own = ids.map(function (id) { return BY[id]; }).sort(function (a, b) { var p = rec(a.i), q = rec(b.i); return (p && p[2] ? 1 : 0) - (q && q[2] ? 1 : 0); }).slice(0, 4);
    rest = IT.filter(function (x) { return own.indexOf(x) < 0 && (pat[x.s] || (started(ST[x.s]) && (x.w || []).some(function (w) { return w[0] === c; }))); });
    return E.interleave(shuffle(own.concat(pickList(rest, N_CODE - own.length))));
  }
  function textItems(t) { var out = []; t.s.forEach(function (k) { out = out.concat(OF_S[k]); }); return out; }
  /* 쓰기 훈련의 과제가 있는 곳: a1-03 → ../schreibtraining/#/a1/03/schreiben */
  function textURL(t) { return '../schreibtraining/#/' + t.i.replace('-', '/') + '/schreiben'; }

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
  function sayBtn(text, name) {
    name = name || '모범 문장 듣기';
    return CAN_SAY ? '<button type="button" class="sw-say" data-say="' + esc(text) + '" aria-label="' + name + '" title="' + name + '">' + ICON.vol + '</button>' : '';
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
  /* 「꼴부터 연습하기」: 이 문형을 쓰려면 먼저 알아야 할 꼴의 연습(변화 훈련)으로. index.html 의 sw-formen 표(tools/lern_build.py 의 SATZ_FORM): 문형 → [연습 id, 레벨, 이름] */
  var FORMEN = {};
  try { FORMEN = JSON.parse(document.getElementById('sw-formen').textContent) || {}; } catch (e) {}
  function formHTML(s) {
    var L = FORMEN[s.k];
    if (!Array.isArray(L) || !L.length) return '';
    return '<div class="sw-fm"><p class="sw-fm-h">꼴부터 연습하기<small>변화 훈련</small></p><p class="sw-lk">' + L.map(function (x) {
      return '<a href="../formentrainer/#/d/' + esc(x[0]) + '"><i>' + esc(x[1]) + '</i><span>' + mix(x[2]) + '</span></a>';
    }).join('') + '</p></div>';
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
  function startBtn(v, cls, icon, label, aria) { return '<button type="button" class="btn ' + cls + '" data-start="' + v + '"' + (aria ? ' aria-label="' + esc(aria) + '"' : '') + '>' + (icon || '') + '<span>' + label + '</span></button>'; }
  /* 문형 화면의 시작 단추 줄 */
  function patRow(s) {
    var st = stateOf(s.k).st, n = lessonSize(s.k);
    if (st === 'due') return '<div class="sw-go">' + startBtn('r:' + s.k, 'pri', ICON.cal, '다시 보기 ' + E.N_REV + '문장') + startBtn('p:' + s.k, 'sec', '', '더 풀기') + '</div>';
    return '<div class="sw-go">' + startBtn('p:' + s.k, 'pri', ICON.pen, (st === 'new' ? '첫 ' : '이어서 ') + n + '문장 풀기') + missBtn(OF_S[s.k]) + '</div>';
  }
  /* 목록의 「오늘」: 큰 단추 하나(다시 볼 문형이 있으면 그것, 없으면 다음 문형) + 나머지 연습 */
  function homeRow() {
    var due = dueList(), nx = nextNew(), cur = curLv(), mixN = Math.min(N_SESSION, mixPool().length), any = IT.some(function (x) { return rec(x.i); });
    var newA = function (cls, label) { return '<a class="btn ' + cls + ' sw-t" href="#/s/' + nx.k + '">' + (cls === 'pri' ? ICON.pen : '') + '<span>' + label + nx.t1 + '</span>' + (cls === 'pri' ? '' : ICON.right) + '</a>'; };
    if (!any) return '<div class="sw-go home">' + (nx ? newA('pri', (cur ? cur + ' ' : '') + '첫 문형 · ') : '') + '</div>';
    var nd = Math.min(N_DUE, due.length), out = '<div class="sw-go home">';
    if (nd) out += startBtn('r', 'pri', ICON.cal, '다시 볼 문형 ' + nd + '개 · ' + nd * E.N_REV + '문장');
    var up = !nx && cur ? LV[LV.indexOf(cur) + 1] : '';   /* 이 레벨의 문형을 모두 시작했으면 다음 레벨로 */
    if (nx) out += newA(nd ? 'sec' : 'pri', '다음 문형 · ');
    else if (up) out += '<button type="button" class="btn ' + (nd ? 'sec' : 'pri') + '" data-lv="' + up + '"><span>' + up + ' 문형으로 넘어가기</span>' + ICON.right + '</button>';
    out += '</div>';
    /* 더 연습하기 */
    var ms = missed(pool()), er = errOften(), more = [];
    if (mixN) more.push(startBtn('m', 'chip', ICON.swap, '연습한 문형 섞어서 ' + mixN));
    if (ms.length) more.push('<button type="button" class="btn chip" data-mode="w" aria-label="틀린 문장 ' + ms.length + '개 다시">' + ICON.redo + '<span>틀린 문장 ' + ms.length + '</span></button>');
    if (er.length) more.push('<a class="btn chip" href="#/fehler">' + ICON.aim + '<span>자주 틀리는 곳</span></a>');
    if (fastPool().length >= 3) more.push(startBtn('f', 'chip', ICON.time, '빨리 말하기'));
    return out + (more.length ? '<div class="sw-more" role="group" aria-label="더 연습하기">' + more.join('') + '</div>' : '') +
      (due.length > nd ? '<p class="sw-more-n">다시 볼 문형이 모두 ' + due.length + '개예요. 한 번에 ' + N_DUE + '개씩 풀어요.</p>' : '');
  }
  /* 진행: 맞힌 문장 / 전체. 막대의 짙은 부분은 직접 쓰기로도 맞힌 문장 */
  function statHTML(list, unit) {
    var r = sumRec(list);
    if (r.seen) return '<span class="sw-row-s' + (r.ok === list.length ? ' done' : '') + '" title="맞힌 문장 ' + r.ok + ' · 그 가운데 쓰기로 맞힌 문장 ' + r.wr + '">' + r.ok + ' / ' + list.length +
      '<i aria-hidden="true"><b style="width:' + pct(r.ok, list.length) + '%"></b><u style="width:' + pct(r.wr, list.length) + '%"></u></i></span>';
    return '<span class="sw-row-s new">' + list.length + unit + '</span>';
  }
  /* 오늘 다시 볼 문형 · 익힌 문형 표시 */
  function stateTag(k) { var st = stateOf(k).st; return st === 'due' ? '<span class="sw-tag due">오늘 다시</span>' : st === 'done' ? '<span class="sw-tag ok">익힘</span>' : ''; }
  /* 문형 카드: 이름 한 줄 · 한 줄 풀이 · 구조 그림 */
  function patCard(s) {
    return '<li><a class="sw-pc" href="#/s/' + s.k + '"><span class="sw-pc-h"><b class="sw-pc-t sw-t">' + s.t1 + stateTag(s.k) + '</b><span class="sw-lvb">' + s.l + '</span>' + statHTML(OF_S[s.k], '문장') + '</span>' +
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
  /* 쓰임 묶음 카드 · 쓰기 과제 카드 */
  function groupCard(g) {
    var ms = memsOn(g);
    return '<li><a class="sw-pc sw-cc" href="#/g/' + g.k + '"><span class="sw-pc-h"><b class="sw-pc-t">' + esc(g.ko) + '</b><span class="sw-row-s new">' + ms.length + '구조</span></span>' +
      '<span class="sw-pc-x">' + esc(g.sub) + '</span><span class="sw-cc-z">' + ICON.swap + '<span class="sw-t">' + ms.map(function (m) { return mix(ST[m.s].tp); }).join(' · ') + '</span></span></a></li>';
  }
  function textCard(t) {
    var ok = t.s.filter(function (k) { return started(ST[k]); }).length;
    return '<li><a class="sw-pc sw-cc" href="#/t/' + t.i + '"><span class="sw-pc-h"><b class="sw-pc-t">' + mix(t.ko) + '</b><span class="sw-lvb">' + t.l + '</span></span>' +
      '<span class="sw-pc-x">' + esc(t.ty) + (ok ? ' · 연습한 문형 ' + ok + ' / ' + t.s.length : '') + '</span><span class="sw-cc-z">' + ICON.pen + '<span class="sw-t">' + t.s.map(function (k) { return mix(ST[k].tp); }).join(' · ') + '</span></span></a></li>';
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
      '<p class="hero-desc">문형으로 뼈대를 세우고, 자리를 바꾸고, 말을 더하고, 문장을 이으며 날을 나눠 다시 보는 독일어 문장 구조 훈련입니다.</p>' +
      '<div class="hero-gl" aria-hidden="true">' + glossHTML(HERO) + '</div>' +
      '<a class="cta" href="#/liste">강화 시작' + ICON.right + '</a></div>' +
      '<footer class="cover-foot"><span>Innovative Learning Beyond the Traditional</span><span>A1 – C1 · Satzbau</span></footer></main>';
  }

  /* ───────── 목록 ───────── */
  var TABS = D.fams.map(function (f) { return f.k; }).concat(['ch', 'va', 'tx']);   /* 묶음 일곱 + 문장 키우기 + 바꿔 말하기 + 글쓰기 */
  var TAB_KO = { ch: '문장 키우기', va: '바꿔 말하기', tx: '글쓰기' };
  function textsOn() { var c = curLv(); return (D.texts || []).filter(function (t) { return !c || t.l === c; }); }
  function tabCount(t) { return t === 'ch' ? chainsOn().length : t === 'va' ? setsOn().length + groupsOn().length : t === 'tx' ? textsOn().length : structsOn().filter(function (s) { return s.f === t; }).length; }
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
      var ss0 = setsOn(), gs = groupsOn();
      return (gs.length ? '<section aria-labelledby="va-g"><h2 class="sw-pn-t" id="va-g">쓰임이 비슷한 구조</h2><p class="sw-pn-h"><span>이유 · 양보처럼 쓰임이 비슷해 헷갈리는 구조를 견주고, 섞어서 풀어요.</span><small>' + gs.length + '묶음</small></p>' +
        '<ol class="sw-cards gr">' + gs.map(groupCard).join('') + '</ol></section>' : '') +
        (ss0.length ? '<section aria-labelledby="va-s"><h2 class="sw-pn-t" id="va-s">한 문장을 여러 구조로</h2><p class="sw-pn-h"><span>기본 문장 하나를 여러 구조로 바꿔 써요. ' + deHTML('DSH') + ' 문법 영역이 이런 바꿔 쓰기로 나와요.</span><small>' + pre + ss0.length + '묶음</small></p>' +
        '<ol class="sw-cards">' + ss0.map(setCard).join('') + '</ol></section>' : '');
    }
    if (tab === 'tx') {
      var ts = textsOn();
      return '<p class="sw-pn-h"><span>쓰기 훈련의 과제마다 도움이 되는 문형이에요. 먼저 써 보고, 문형을 익힌 다음 다시 써요.</span><small>' + pre + ts.length + '과제</small></p>' +
        '<ol class="sw-cards tx">' + ts.map(textCard).join('') + '</ol>';
    }
    var ss = byLearn(structsOn().filter(function (s) { return s.f === tab; }));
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
    var first = !settings().lvSet && !r.seen, lk = { done: 0, on: 0 };
    D.structs.forEach(function (s) { var st = stateOf(s.k).st; if (st === 'done') lk.done++; else if (st !== 'new') lk.on++; });
    setTab(tab);
    app.innerHTML = '<main id="main" class="page view sw-home" tabindex="-1">' + topBar() +
      '<header class="sw-hh"><div class="sw-hh-t"><h1>문장 강화</h1><p>문형으로 뼈대를 세우고, 자리를 바꾸고, 말을 더해 문장을 키워요.</p>' +
      (r.seen ? '<p class="ft-sum">익힌 문형 <b>' + lk.done + '</b> · 연습하는 문형 <b>' + lk.on + '</b> · 푼 문장 <b>' + r.seen + '</b> / ' + IT.length + (td ? ' · 오늘 <b>' + td + '</b>문장' : '') + '</p>' : '') + '</div>' +
      (first ? '' : '<div class="sw-hh-c">' + lvSeg() + homeRow() + '</div>') + '</header>' +
      (first ? firstHTML() : '') +
      tabsHTML(tab) + '<section class="sw-panel" id="panel" role="tabpanel" aria-labelledby="tab-' + tab + '">' + panelHTML(tab) + '</section>' +
      '<p class="sw-foot">채점은 대문자 · 소문자, 문장부호, ' + deList(['ä', 'ö', 'ü', 'ß']) + ' 표기(' + deList(['ae', 'oe', 'ue', 'ss']) + ')를 따지지 않아요. 문항을 처음 푼 결과와 틀린 답은 이름 없이 모아, 바른 답을 더 넓게 받도록 고치는 데 써요.</p></main>';
  }

  /* ───────── 문형 하나 ───────── */
  function prevNext(s) {   /* 앞 · 뒤 문형(배우는 순서) */
    var a = LEARN[s.n - 1], b = LEARN[s.n + 1];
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
  /* 복습 일정 한 줄: 1 · 3 · 7일 뒤의 세 번 가운데 어디까지 왔는지 */
  function planHTML(s) {
    var x = stateOf(s.k), n = x.p ? Math.min(3, +x.p[0] || 0) : 0, t;
    if (x.st === 'new') t = '첫날 ' + Math.min(E.N_FIRST, OF_S[s.k].length) + '문장을 풀고, 1 · 3 · 7일 뒤에 새 문장 두 개씩으로 다시 봐요.';
    else if (x.st === 'try') t = '세 문장 이상 풀면 다시 볼 날이 정해져요.';
    else if (x.st === 'done') t = '날을 나눠 세 번 모두 맞혔어요. 익힌 문형이에요.';
    else if (x.st === 'due') t = '오늘 다시 볼 문형이에요. 두 문장을 모두 맞히면 ' + (n >= 2 ? '익힌 문형이 돼요.' : '다음은 ' + E.GAP[n + 1] + '일 뒤예요.');
    else t = '다음에 다시 볼 날은 ' + inDays(x.d) + '예요.';
    return '<div class="sw-plan ' + x.st + '"><ol aria-hidden="true">' + E.GAP.map(function (g, i) { return '<li class="' + (i < n ? 'ok' : i === n && x.p ? 'cur' : '') + '">' + g + '일</li>'; }).join('') + '</ol><p>' + t + '</p></div>';
  }
  function exHTML(x) { return '<li><p class="sw-ex-d" lang="de">' + E.html(x.d) + sayBtn(E.plain(x.d), '문장 듣기') + '</p><p class="sw-ex-k">' + esc(x.k) + '</p></li>'; }
  /* 제시어의 뜻: 연결어 · 전치사 · 표현마다 한 줄 */
  function glossList(s) {
    var ks = Object.keys(s.gl || {});
    return ks.length ? '<section class="sw-gls" aria-labelledby="gls-h"><h2 id="gls-h">' + (s.ch || s.k === 'umzu' || s.k === 'paar' ? '연결어의 뜻' : '쓰는 말의 뜻') + '</h2><dl>' + ks.map(function (c) {
      return '<div><dt class="sw-t">' + mix(c) + '</dt><dd>' + esc(s.gl[c]) + '</dd></div>';
    }).join('') + '</dl></section>' : '';
  }
  /* 이 문형과 이어진 곳: 헷갈리는 구조(쓰임 묶음) · 쓰기 과제 · 동사와 전치사 카드 */
  function linksHTML(s) {
    var gs = groupsOn().filter(function (g) { return g.m.some(function (m) { return m.s === s.k; }); }), n = LV.indexOf(s.l), out = '';
    var ts = (D.texts || []).filter(function (t) { return t.s.indexOf(s.k) >= 0; }).sort(function (a, b) { return Math.abs(LV.indexOf(a.l) - n) - Math.abs(LV.indexOf(b.l) - n); });
    if (gs.length) out += '<h2>헷갈리는 구조와 견주기</h2><p class="sw-lk">' + gs.map(function (g) { return '<a href="#/g/' + g.k + '">' + esc(g.ko) + '</a>'; }).join('') + '</p>';
    if (ts.length) out += '<h2>이 문형으로 쓰는 글</h2><ul class="sw-lk-t">' + ts.slice(0, 3).map(function (t) { return '<li><a href="#/t/' + t.i + '"><span class="sw-lvb">' + t.l + '</span><span>' + mix(t.ko) + '</span>' + ICON.right + '</a></li>'; }).join('') + '</ul>';
    if (VP[s.k]) out += '<h2>동사와 전치사 카드</h2><p class="sw-lk"><a href="../ausdruecke/#/verben" target="_blank" rel="noopener">동사 324개의 전치사 외우기</a></p>';
    return out ? '<section class="sw-lks" aria-label="이어서 볼 것">' + out + '</section>' : '';
  }
  var VP = { prap: 1, pfrage: 1, dapro: 1, akkprap: 1, dadass: 1 };   /* 표현 카드의 「동사와 전치사」(../ausdruecke/#/verben)로 잇는 문형 */
  function renderStruct(k) {
    var s = ST[k];
    if (!s) { location.replace('#/liste'); return; }
    stopPlay();
    document.title = s.tp + ' | ' + APP_NAME + ' ' + s.l;
    var list = OF_S[k], ex = s.ex, f = FA[s.f], exs = s.exs || [], isNew = !started(s), more = exs.filter(function (x) { return !x.g; });
    var pre = isNew ? (s.pre || []).filter(function (p) { return !started(ST[p]); }) : [];
    app.innerHTML = '<main id="main" class="page view sw-pat" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste/' + s.f + '">' + ICON.left + esc(f.ko) + '</a>' +
      '<div class="sw-pat-g"><div class="sw-pat-m">' +
      '<header class="sw-ph"><p class="sw-ph-m"><span class="sw-lvb">' + s.l + '</span><span>' + esc(f.ko) + '</span><span>' + list.length + '문장</span></p>' +
      '<h1 class="sw-t">' + s.t1 + '</h1>' + (s.t2 ? '<p class="sw-ph-x sw-t">' + s.t2 + '</p>' : '') + (s.ko ? '<p class="sw-ph-k sw-t">' + mix(s.ko) + '</p>' : '') + '</header>' +
      planHTML(s) +
      (pre.length ? '<p class="sw-pre">' + ICON.info + '<span>먼저 보면 좋은 문형: ' + pre.map(function (p) { return '<a class="sw-t" href="#/s/' + p + '">' + ST[p].t1 + '</a>'; }).join(' · ') + '</span></p>' : '') +
      /* 구조: 보기의 기본 문장(+ 제시어) → 구조 그림(보기의 모범 문장)과 뜻 → 설명 */
      '<section class="sw-st" aria-label="구조">' +
      (ex ? '<p class="sw-st-b"><span lang="de">' + esc(ex.b) + '</span>' + (ex.c ? '<span class="sw-cue c sw-t">' + mix(ex.c) + '</span>' : '') + '</p><span class="sw-st-ar" aria-hidden="true">' + ICON.down + '</span>' : '') +
      glossHTML(s) + '<div class="sw-st-k">' + exs.filter(function (x) { return x.g; }).map(function (x) { return '<p>' + sayBtn(E.plain(x.d), '문장 듣기') + '<span>' + esc(x.k) + '</span></p>'; }).join('') + '</div>' +
      LEGEND + '<p class="sw-rule-t">' + s.note + '</p>' + (s.L ? '<p class="sw-rule-l">' + lessonLink(s.L) + '</p>' : '') + formHTML(s) + '</section>' +
      (more.length ? '<section class="sw-exs" aria-labelledby="exs-h"><h2 id="exs-h">다른 보기</h2><ul>' + more.map(exHTML).join('') + '</ul></section>' : '') +   /* 보기 셋이 모두 구조 그림의 문장이면(비교하기) 없음 */
      glossList(s) + '</div>' +
      /* 시작 단추 줄: 좁은 화면에서는 구조를 읽는 동안 화면 아래에 붙어 있다가(position:sticky) 제자리(구조 아래)에 닿으면 멈춤 */
      patRow(s) +
      '<aside class="sw-pat-a">' + recordHTML(list, k) + linksHTML(s) + mineHTMLBox(s) + prevNext(s) + '</aside></div></main>';
    app.querySelectorAll('[data-mine]').forEach(grow);
    if (wantMine) {
      wantMine = false;
      setTimeout(function () { var b = document.getElementById('mine'), t = app.querySelector('[data-mine]'); if (b) b.scrollIntoView({ block: 'start' }); if (t) t.focus({ preventScroll: true }); }, 60);
    }
  }
  /* ───────── 쓰임 묶음(#/g/grund) ───────── */
  function renderGroup(k) {
    var g = GR[k];
    if (!g) { location.replace('#/liste/va'); return; }
    stopPlay();
    var ms = memsOn(g), cut = ms.length < 2;
    if (cut) ms = g.m;   /* 고른 레벨에 두 구조가 안 되면 모두 보여 줌 */
    document.title = g.ko + ' · 비슷한 구조 견주기 | ' + APP_NAME;
    /* 견주어 볼 문장의 기본 문장이 모두 같으면 위에 한 번만 */
    var play = groupPlay(g), base = BA[BY[ms[0].e].b].b, same = base && ms.every(function (m) { return BA[BY[m.e].b].b === base; });
    app.innerHTML = '<main id="main" class="page view sw-grp" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste/va">' + ICON.left + '바꿔 말하기</a>' +
      '<header class="sw-ph"><p class="sw-ph-m"><span>쓰임이 비슷한 구조</span><span>' + ms.length + '가지</span></p><h1>' + esc(g.ko) + '</h1><p class="sw-ph-x">' + esc(g.sub) + '</p></header>' +
      (same ? '<p class="sw-grp-b"><span class="sw-lab">기본 문장</span><span lang="de">' + esc(base) + '</span></p>' : '') +
      '<ol class="sw-grp-l">' + ms.map(function (m) {
        var s = ST[m.s], x = BY[m.e];
        return '<li><p class="sw-grp-h"><span class="sw-lvb">' + s.l + '</span><a class="sw-t" href="#/s/' + s.k + '">' + s.t1 + '</a>' + stateTag(s.k) + '</p>' +
          '<p class="sw-ex-d" lang="de">' + E.html(x.a[0]) + sayBtn(E.plain(x.a[0]), '문장 듣기') + '</p><p class="sw-ex-k">' + esc(mean(x)) + '</p><p class="sw-grp-n">' + m.n + '</p></li>';
      }).join('') + '</ol>' + LEGEND +
      '<p class="sw-grp-p">' + (play.length < ms.length ? '섞어 풀 구조: <span class="sw-t">' + play.map(function (m) { return mix(ST[m.s].tp); }).join(' · ') + '</span>. 다른 구조는 그 문형을 풀고 나면 함께 섞여요.' : '문형 이름을 가리고 섞어서 내요. 뜻을 보고 구조를 스스로 떠올려 보세요.') + '</p>' +
      '<div class="sw-go stick">' + startBtn('g:' + g.k, 'pri', ICON.swap, '섞어서 ' + Math.min(N_SESSION, groupItemsOf(play)) + '문장 풀기') + '</div></main>';
  }
  function groupItemsOf(ms) { return ms.reduce(function (n, m) { return n + memItems(m).length; }, 0); }
  /* ───────── 쓰기 과제(#/t/a2-13): 먼저 써 보기 → 문형 익히기 → 다시 쓰기 ───────── */
  function renderText(i) {
    var t = TX[i];
    if (!t) { location.replace('#/liste/tx'); return; }
    stopPlay();
    document.title = t.ko + ' · 글쓰기 문형 | ' + APP_NAME + ' ' + t.l;
    var ss = t.s.map(function (k) { return ST[k]; }), u = esc(textURL(t));
    app.innerHTML = '<main id="main" class="page view sw-txt" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste/tx">' + ICON.left + '글쓰기</a>' +
      '<header class="sw-ph"><p class="sw-ph-m"><span class="sw-lvb">' + t.l + '</span><span>' + esc(t.ty) + '</span></p><h1>' + mix(t.ko) + '</h1></header>' +
      '<ol class="sw-stp">' +
      '<li><h2>먼저 써 보기</h2><p>문형을 보기 전에 지금 쓸 수 있는 만큼 써 보세요. 어느 문장에서 막히는지 알 수 있어요.</p><a class="btn sec" href="' + u + '">' + ICON.pen + '<span>쓰기 훈련에서 과제 열기</span></a></li>' +
      '<li><h2>문형 익히기</h2><p>이 글에 도움이 되는 문형이에요.</p><ul class="sw-cards">' + ss.map(patCard).join('') + '</ul>' + startBtn('x:' + t.i, 'pri', ICON.swap, '이 문형들 섞어서 ' + N_SESSION + '문장 풀기') + '</li>' +
      '<li><h2>다시 쓰기</h2><p>배운 문형을 한 번씩 넣어 다시 써 보세요. 쓰기 칸에 처음 쓴 글이 남아 있으니 문장을 바꿔 가며 고쳐도 돼요.</p><a class="btn sec" href="' + u + '">' + ICON.pen + '<span>글 다시 쓰기</span></a></li></ol></main>';
  }
  /* ───────── 자주 틀리는 곳(#/fehler) ───────── */
  function renderErrors() {
    stopPlay();
    var es = errList();
    document.title = '자주 틀리는 곳 | ' + APP_NAME;
    app.innerHTML = '<main id="main" class="page view sw-errs" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste">' + ICON.left + '문장 강화</a>' +
      '<header class="sw-ph"><h1>자주 틀리는 곳</h1><p class="sw-ph-k">지난 한 달 동안 처음 답이 틀린 까닭을 갈래로 나눴어요. 많이 틀린 갈래부터 모아서 풀어 보세요.</p></header>' +
      (es.length ? '<ul class="sw-er">' + es.map(function (e) {
        var c = CO[e.c], ex = BY[e.ids[0]];
        return '<li><div class="sw-er-t"><h2>' + esc(c.ko) + '<small>' + e.n + '번</small></h2><p>' + esc(c.sub) + '</p><p class="sw-er-x"><span class="sw-lab">최근</span><span lang="de">' + E.html(ex.a[0]) + '</span></p></div>' +
          startBtn('t:' + e.c, 'sec', ICON.pen, '모아서 풀기', c.ko + ' 모아서 풀기') + '</li>';
      }).join('') + '</ul>' : '<p class="ft-allok">아직 모인 것이 없어요. 문장을 풀다가 틀리면 까닭이 여기에 모여요.</p>') + '</main>';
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
  /* o: { mode 'p' 문형 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'v' 바꿔 말하기 · 'L' 과 · 'r' 다시 보기 · 'g' 쓰임 묶음 · 't' 자주 틀리는 갈래 · 'x' 쓰기 과제의 문형,
          sk 문형, ch 사슬, vs 묶음, les 과, gk 쓰임 묶음, code 갈래, tx 챕터, ids 이 문항들에서만(틀린 문장 다시) } */
  function scopeList(o) {
    if (o.ids) return o.ids.map(function (id) { return BY[id]; }).filter(Boolean);
    if (o.sk) return OF_S[o.sk];
    if (o.ch) return CH[o.ch].items;
    if (o.vs) return SETBY[o.vs].items;
    if (o.les) return lesItems(o.les);
    if (o.tx) return textItems(TX[o.tx]);
    if (o.mode === 'm') { var mp = mixPool(); return mp.length ? mp : pool(); }
    return pool();
  }
  function seq(o) { return o.mode === 'c' || o.mode === 'v'; }   /* 차례가 정해진 회차(단계 줄이 나옴) */
  function hides(m) { return m === 'm' || m === 'r' || m === 'g' || m === 't'; }   /* 문형 이름을 가리고 내는 회차 */
  function itemsFor(o) {
    if (seq(o)) return scopeList(o).slice();
    if (o.mode === 'w') return shuffle(missed(scopeList(o))).slice(0, N_SESSION);
    if (o.mode === 'p') return lessonItems(o.sk);
    if (o.mode === 'r') return reviewItems(o.ks);
    if (o.mode === 'g') return groupPick(GR[o.gk]);
    if (o.mode === 't') return codePick(o.code);
    if (o.mode === 'x') return E.interleave(pickEven(TX[o.tx].s.map(function (k) { return OF_S[k]; }), N_SESSION));
    return E.interleave(pickList(scopeList(o), N_SESSION));
  }
  /* 회차의 이름: k 어떤 연습인지, h 범위(HTML), p 범위(글) */
  function nameOf(o) {
    var s = o.sk ? ST[o.sk] : null, m = o.mode;
    var k = m === 'w' ? '틀린 문장 다시' : m === 'c' ? '문장 키우기' : m === 'v' ? '바꿔 말하기' : m === 'r' ? '다시 보기' : m === 'g' ? '섞어 풀기' : m === 't' ? '모아 풀기' : m === 'm' ? '섞어 풀기' : '문장 강화';
    var p = s ? s.tp : o.ch ? CH[o.ch].ko : o.vs ? SETBY[o.vs].b : o.les ? 'Lektion ' + o.les : o.gk ? GR[o.gk].ko : o.code ? CO[o.code].ko : o.tx ? TX[o.tx].ko : m === 'r' ? '다시 볼 문형' : '연습한 문형';
    return { k: k, p: p, h: s ? s.t1 : o.vs ? deHTML(p) : mix(p) };
  }
  function startPlay(o) {
    if (o.mode === 'r') {   /* 다시 볼 문형: 하나를 정해 오지 않았으면 오래 기다린 것부터 다섯까지 */
      o.ks = o.sk ? [o.sk] : dueList().slice(0, N_DUE).map(function (s) { return s.k; });
    }
    var items = itemsFor(o);
    if (!items.length) return;
    P = { mode: o.mode, sk: o.sk || '', ch: o.ch || '', vs: o.vs || '', les: o.les || '', gk: o.gk || '', code: o.code || '', tx: o.tx || '', ids: o.ids || null,
      back: hash(), items: items, base: items.length, rp: false, hide: hides(o.mode), k: -1, it: null, n: 0, s: 0, wrong: [], res: {}, rv: null, t0: Date.now(), done: false, stage: '' };
    if (o.mode === 'r') {
      P.rv = {};
      o.ks.forEach(function (k) { P.rv[k] = { left: items.filter(function (x) { return x.s === k; }).length, ok: true, p0: planOf(k), p: null }; });
    }
    var nm = nameOf(P);
    P.title = o.mode === 'g' ? GR[o.gk].ko : nm.k;
    document.title = (o.mode === 'c' || o.mode === 'v' ? nm.p + ' · ' + nm.k : nm.p) + ' | ' + APP_NAME + (o.sk ? ' ' + ST[o.sk].l : '');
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
  /* 기록에 남기는 열쇠 */
  function logKey() { return P.sk || P.ch || P.vs || P.les || P.gk || P.code || P.tx || ''; }
  function closeSession() {   /* 회차 기록 + 문형 하나를 풀었으면 다시 볼 날 */
    saveSession(P.mode, logKey(), P.n, P.s, (Date.now() - P.t0) / 1000);
    if (P.mode === 'p' && P.sk && P.n) firstPlan(P.sk);
  }
  function stopPlay() {
    stopSay(); stopFast();
    if (P && !P.done && P.n) closeSession();
    P = null;
  }
  function setProg() {
    var l = document.getElementById('prog-l'), t = document.getElementById('prog-t');
    if (!l || !P) return;
    var more = P.items.length - P.base, k = Math.min(P.base, P.n + (P.stage === 'done' ? 0 : 1));
    l.innerHTML = P.rp ? '한 번 더 <b>' + (P.k - P.base + 1) + '</b> / ' + more : '<b>' + k + '</b> / ' + P.base;
    var p = P.rp ? 100 : P.n / P.base * 100;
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
  /* 회차 끝에 한 번 더 낼 문장: 처음 답이 틀린 문장 다섯까지(방금 본 문장 하나뿐이면 내지 않음) */
  function againItems() {
    if (seq(P) || P.rp) return [];
    var w = P.wrong.map(function (x) { return x.it; });
    if (w.length === 1 && w[0] === P.it) return [];
    return w.slice(0, N_AGAIN);
  }
  function metaHTML(it, open) {   /* 문형 이름. 가리고 내는 회차에서는 첫 답 뒤에 나옴 */
    var s = ST[it.s];
    return '<span class="sw-lvb">' + s.l + '</span><b class="sw-t">' + (P.hide && !open ? esc(P.title) : s.t1) + '</b>' + (P.hide && !open ? '<span class="sw-meta-h">구조를 스스로 골라 보세요</span>' : '');
  }
  function cueHTML(s, c) {   /* 제시어와 그 뜻 */
    var g = s.gl && s.gl[c];
    return '<span class="sw-cue c sw-t">' + mix(c) + (g ? '<small>' + esc(g) + '</small>' : '') + '</span>';
  }
  function taskHTML(it) {
    var s = ST[it.s], cue = it.c || '', ask = s.ask;
    if (it.m) return '<p class="sw-ask">' + esc(P.free ? D.askFree : D.askMake) + '</p>';
    if (P.choose) { cue = ''; ask = s.ch; }
    else if (P.hide) { cue = s.mh ? '' : cue || s.mc || ''; ask = s.mx; }
    return (cue ? cueHTML(s, cue) : '') + '<p class="sw-ask">' + esc(ask) + '</p>';
  }
  function nextItem(focusIt) {
    if (!P) return;
    stopSay();
    if (P.k + 1 >= P.items.length) {
      var ag = againItems();
      if (!ag.length) { finish(); return; }
      P.items = P.items.concat(ag); P.rp = true;   /* 여기부터는 기록하지 않는 「한 번 더」 */
    }
    P.k++;
    var it = P.it = P.items[P.k], s = ST[it.s], b = BA[it.b], sq = seq(P);
    P.stage = 'ans'; P.given = ''; P.line = []; P.tryN = 1; P.first = null; P.sis = false;
    /* 도움 줄이기: 조각으로만 맞힌 문장은 직접 쓰기로, 쓰기로 맞힌 만들기 문장은 뜻만 보고(차례가 정해진 회차 · 한 번 더는 빼고).
       학생이 다른 방식을 고르면 그 회차에서는 더 권하지 않음 */
    var nw = !sq && !P.rp && needsWrite(it), nf = !sq && !P.rp && needsFree(it);
    P.force = !P.noForce && (nw || nf) && inMode() === 't' ? 'w' : '';
    P.free = nf && (P.force || inMode()) === 'w';
    P.choose = !it.m && !!it.cs && (P.mode === 'm' || P.mode === 'r');   /* 연결어를 주지 않고 뜻을 보고 고르게 함 */
    P.cand = P.choose ? shuffle([it.c].concat(it.cs)) : [];
    /* 조각이 우연히 모범 문장 순서로 섞였으면(쓰지 않는 조각은 빼고 봄) 다시 섞음 */
    var xs = (it.x || []).concat(P.choose ? it.cs : []), order = shuffle(it.t.concat(xs));
    for (var tries = 0; tries < 10 && inOrder(it, xs, order); tries++) order = shuffle(order);
    P.extra = xs.length;
    P.bank = order.map(function (t) { return { t: t, u: false }; });
    document.getElementById('meta').innerHTML = metaHTML(it, P.rp);
    var st = document.getElementById('steps');
    st.hidden = !sq; st.innerHTML = sq ? stepsHTML(it) : '';
    var bx = document.getElementById('basebox');
    bx.classList.toggle('make', !!it.m); bx.setAttribute('aria-label', it.m ? '이 뜻의 문장' : '기본 문장');
    var be = document.getElementById('base'); be.textContent = it.m ? '' : b.b; be.hidden = !!it.m;
    /* 가리고 내는 회차에서는 기본 문장의 뜻 대신 만들 문장의 뜻 */
    document.getElementById('ko').innerHTML = !it.m && P.hide ? '<span class="sw-lab">만들 문장의 뜻</span>' + esc(mean(it)) : esc(b.k);
    bx.classList.toggle('goal', !it.m && P.hide);
    document.getElementById('task').innerHTML = taskHTML(it);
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
  function givenHTML(it, extra) {   /* 만들기 문항은 쓰기 · 말하기에서도 주어진 말(성분 조각)을 보여 줌. 뜻만 보고 쓰는 단계에서는 단추로 가려 둠 */
    if (P.choose) return '<div class="sw-given cand"><p lang="de" aria-label="고를 연결어">' + P.cand.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</p></div>';
    if (!it.m) return '';
    if (P.free) return '<div class="sw-given"><button type="button" class="sw-peek" data-act="peek">' + ICON.eye + '주어진 말 보기</button></div>';
    return '<div class="sw-given"><p lang="de" aria-label="주어진 말">' + P.bank.map(function (x) { return '<span>' + esc(x.t) + '</span>'; }).join('') + '</p>' +
      (extra ? '<p class="sw-xn">' + ICON.info + '쓰지 않는 말이 ' + extra + '개 섞여 있어요.</p>' : '') + '</div>';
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
    var extra = P.extra;
    var note = P.free ? '<p class="sw-stage">' + ICON.pen + '<span>쓰기로 맞힌 문장이에요. 이번에는 뜻만 보고 써 보세요.</span></p>'
      : P.force === 'w' ? '<p class="sw-stage">' + ICON.pen + '<span>조각으로 맞힌 문장이에요. 이번에는 직접 써 보세요.</span></p>' : '';
    var again = P.rp ? '<p class="sw-stage">' + ICON.redo + '<span>아까 틀린 문장이에요. 한 번 더 만들어 보세요.</span></p>' : '';
    if (m === 't') {
      ans.innerHTML = again + modesHTML(m) + '<div class="sw-line" id="line" role="group" aria-label="만든 문장"></div>' +
        (extra ? '<p class="sw-xn">' + ICON.info + '쓰지 않는 조각이 ' + extra + '개 섞여 있어요.</p>' : '') +
        '<div class="sw-bank" id="bank" role="group" aria-label="성분 조각"></div><div class="sw-act"></div>';
      drawActs();
      drawTiles();
      if (focusIt && byKey) { var bt = ans.querySelector('.sw-bank .sw-tile'); if (bt) bt.focus({ preventScroll: true }); }
    } else if (m === 'w') {
      ans.innerHTML = again + modesHTML(m) + note + givenHTML(it, extra) + '<form id="form" autocomplete="off"><label class="vh" for="inp">만든 문장</label>' +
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
      ans.innerHTML = again + modesHTML(m) + givenHTML(it, extra) +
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
    if (P.rp) { endItem(it, hit, given, ok, off); return; }   /* 회차 끝의 「한 번 더」: 기록하지 않고 바로 채점 */
    if (P.tryN === 1) {   /* 처음 답: 기록 · 통계는 이 답으로 */
      if (!ok && P.hide && !P.sis) {   /* 이름을 가린 회차: 같은 문장의 다른 문형으로 맞게 쓴 답은 틀린 것으로 치지 않음 */
        var si = sister(it, given);
        if (si) { P.sis = true; showSister(it, si); return; }
      }
      if (!ok && P.free) { showCompare(it, given, off); return; }
      P.first = { given: given, ok: ok, off: off };
      saveItem(it.i, ok, { w: P.in === 'w', f: ok && P.free, c: ok || off ? '' : whyOf(it, given).code });
      if (!P.choose) report(it, ok, given);
      noteReview(it, ok);
      if (!ok) { P.tryN = 2; showHint(it, given, off); return; }
    }
    endItem(it, hit, given, ok, off);
  }
  /* 틀린 까닭(engine.js why): { msg, code } */
  function whyOf(it, given, reveal, choose) {
    return E.why(it, given, { base: BA[it.b].b, reveal: !!reveal, gl: (choose === undefined ? P && P.choose : choose) ? ST[it.s].gl : null });
  }
  /* 같은 기본 문장을 다른 문형으로 맞게 쓴 답이면 그 문항 */
  function sister(it, given) {
    if (it.m) return null;
    var k = sameKey(it), i, x;
    for (i = 0; i < IT.length; i++) { x = IT[i]; if (!x.m && x.s !== it.s && sameKey(x) === k && E.match(x, given) >= 0) return x; }
    return null;
  }
  function showSister(it, si) {
    var fb = document.getElementById('fb'), s = ST[it.s], c = P.choose ? '' : s.mh ? '' : it.c || s.mc || '';
    fb.innerHTML = '<p class="fb-res try">' + ICON.ok + '맞는 문장이에요. 이번에는 다른 구조예요</p><p class="sw-dn">쓴 문장은 「<span class="sw-t">' + ST[si.s].t1 + '</span>」 문형이에요. ' +
      (P.choose ? '위의 연결어 가운데 하나를 골라 다시 써 보세요.' : c ? '표시한 말을 써서 다시 써 보세요.' : '이 뜻을 다른 구조로 써 보세요.') + '</p>';
    if (P.in === 't') { resetAns(); drawTiles(); }
    var inp = document.getElementById('inp'); if (inp) inp.focus({ preventScroll: true });
  }
  /* 다시 보기: 문형마다 두 문장을 다 풀면 다음 날을 정해 바로 저장(도중에 그만둬도 남게) */
  function noteReview(it, ok) {
    var v = P.rv && P.rv[it.s];
    if (!v || v.left <= 0) return;
    v.left--; if (!ok) v.ok = false;
    if (!v.left) { v.p = E.planNext(v.p0 || [0, 0, 0], v.ok, todayNo(), Date.now()); setPlan(it.s, v.p); }
  }
  function othersHTML(it, show) {
    var others = it.a.filter(function (x, i) { return i !== show; });
    return others.length ? '<p class="ft-alt">이것도 맞아요: ' + others.slice(0, 3).map(function (a) { return '<span lang="de">' + esc(E.plain(a)) + '</span>'; }).join(' · ') + (others.length > 3 ? ' 외 ' + (others.length - 3) + '개' : '') + '</p>' : '';
  }
  function selfFoot(no, yes) {
    document.getElementById('foot-in').innerHTML = '<button type="button" class="btn sec" data-act="self0">' + no + '</button><button type="button" class="btn pri" data-act="self1" id="go">' + ICON.ok + yes + '</button>';
    document.getElementById('foot').hidden = false;
    if (byKey) { var g = document.getElementById('go'); if (g) g.focus({ preventScroll: true }); }
  }
  /* 말하기: 모범 문장을 보여 주고 스스로 채점 */
  function showModel() {
    var it = P.it, fb = document.getElementById('fb'), mp = E.plain(it.a[0]);
    P.stage = 'self'; P.self = { given: '', off: false };
    app.querySelectorAll('#ans .sw-act, #ans .sw-say-h, #ans .sw-modes').forEach(function (x) { x.hidden = true; });
    fb.innerHTML = '<p class="fb-res self">' + ICON.mic + '내가 말한 문장과 견주어 보세요</p><p class="ft-full sw-full" lang="de">' + E.html(it.a[0]) + sayBtn(mp) + '</p>' + LEGEND + othersHTML(it, 0);
    selfFoot('다르게 말했어요', '맞게 말했어요');
  }
  /* 뜻만 보고 쓴 답이 받는 답과 다를 때: 맞는 문장이 여럿일 수 있으니 모범 문장과 견주어 스스로 채점 */
  function showCompare(it, given, off) {
    var fb = document.getElementById('fb'), k = off ? 0 : E.closest(it, given), mp = E.plain(it.a[k]), inp = document.getElementById('inp');
    P.stage = 'self'; P.self = { given: given, off: off };
    if (inp) { inp.readOnly = true; inp.blur(); }
    app.querySelectorAll('#ans .sw-act, #ans .ft-uml, #ans .sw-given, #ans .sw-modes, #ans .sw-stage').forEach(function (x) { x.hidden = true; });
    fb.innerHTML = '<p class="fb-res self">' + ICON.eye + '모범 문장과 견주어 스스로 채점하세요</p>' + mineHTML(given, mp, true) +
      '<p class="ft-full sw-full" lang="de">' + E.html(it.a[k]) + sayBtn(mp) + '</p>' + LEGEND + othersHTML(it, k) +
      '<p class="sw-dn">모범 문장과 달라도 뜻이 같고 이 문형의 구조를 지켰으면 맞은 문장이에요.</p>';
    selfFoot('고칠 곳이 있어요', '맞게 썼어요');
    var q = app.querySelector('.ft-q'), r = q.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 90) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function selfGrade(ok) {
    var it = P.it, z = P.self || { given: '', off: false };
    if (P.rp) { endItem(it, ok ? 0 : -1, z.given, ok, false); return; }
    P.first = { given: z.given, ok: ok, off: !ok && z.off };
    saveItem(it.i, ok, { f: ok && P.free, w: ok && P.free, c: ok || !z.given || z.off ? '' : whyOf(it, z.given).code });   /* 스스로 채점한 답은 통계로 보내지 않음 */
    noteReview(it, ok);
    endItem(it, ok ? 0 : -1, z.given, ok, !ok && z.off);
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
  /* 틀린 까닭(engine.js why): 낱말이 아니라 자리의 규칙과 까닭의 갈래로. 채점 뒤에는 쓰지 않는 조각의 까닭까지 */
  function rulesHTML(it, given, reveal, choose) {
    var r = given ? whyOf(it, given, reveal, choose) : { msg: [], code: '' };
    var v = reveal && r.code === 'p' && (it.s === 'prap' || it.s === 'akkprap') ? /<span lang="de">([^<]+)<\/span> \+ [34]격이에요/.exec((it.w || []).map(function (w) { return w[1]; }).join(' ')) : null;
    return (r.msg.length ? '<ul class="sw-rules">' + r.msg.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') +
      (v ? '<p class="sw-rl"><a class="ft-les sm" href="../ausdruecke/#q=' + encodeURIComponent(v[1]) + '" target="_blank" rel="noopener">' + ICON.book + '<span>동사와 전치사 카드에서 ' + deHTML(v[1]) + ' 찾기</span></a></p>' : '');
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
    document.getElementById('meta').innerHTML = metaHTML(it, true);
    fb.innerHTML = '<p class="fb-res try">' + ICON.redo + '한 번 더 해 보세요</p>' +
      (off ? '<p class="sw-dn">문장은 되지만, 이 문형의 구조가 아니에요. 과제의 틀에 맞게 다시 써 보세요.</p>' : mineHTML(given, mp, false, true) + rulesHTML(it, given, false)) +
      '<div class="sw-why"><span class="sw-lab">구조</span>' + skelHTML(ST[it.s]) + '</div>';
    drawActs();
    if (inp) { inp.focus({ preventScroll: true }); }
    var q = app.querySelector('.ft-q'), r = q.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 90) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  /* 문항 끝내기: 점수와 「다시 볼 문장」은 처음 답으로. 회차 끝의 「한 번 더」는 세지 않고, 맞혔는지만 적어 둠 */
  function endItem(it, hit, given, ok, off) {
    var f = P.first || { given: given, ok: ok, off: off }, retried = P.tryN === 2;
    P.stage = 'done'; P.given = given;
    if (P.rp) P.wrong.forEach(function (x) { if (x.it === it) x.again = ok; });
    else {
      P.n++; if (f.ok) P.s++;
      P.res[it.i] = f.ok ? 1 : 0;
      if (!f.ok) P.wrong.push({ it: it, given: f.given, off: f.off, fixed: retried && ok, choose: P.choose });
    }
    var inp = document.getElementById('inp'), line = document.getElementById('line');
    if (inp) { inp.readOnly = true; inp.classList.remove('is-no'); inp.classList.add(ok ? 'is-ok' : 'is-no'); if (ok) inp.removeAttribute('aria-invalid'); else inp.setAttribute('aria-invalid', 'true'); }
    if (line) { line.classList.remove('is-no'); line.classList.add(ok ? 'is-ok' : 'is-no'); drawTiles(true); document.getElementById('bank').hidden = true; }
    app.querySelectorAll('#ans .sw-act, #ans .ft-uml, #ans .sw-xn, #ans .sw-given, #ans .sw-modes, #ans .sw-stage, #ans .sw-say-h').forEach(function (x) { x.hidden = true; });
    var q = app.querySelector('.ft-q'); q.classList.remove('ok', 'no'); q.classList.add(ok ? 'ok' : 'no');
    if (seq(P)) document.getElementById('steps').innerHTML = stepsHTML(it);
    document.getElementById('meta').innerHTML = metaHTML(it, true);
    setProg();
    showFeedback(it, hit, given, ok, off, retried);
  }
  function showFeedback(it, hit, given, ok, off, retried) {
    var fb = document.getElementById('fb'), s = ST[it.s], typed = P.in === 'w', self = P.in === 's', byHand = ok && given && E.match(it, given) < 0;   /* byHand: 뜻만 보고 쓴 답을 스스로 맞다고 한 것 */
    var show = ok ? Math.max(0, hit) : (off || !given ? 0 : E.closest(it, given)), model = it.a[show], mp = E.plain(model);
    var head = ok ? '<p class="fb-res ok">' + ICON.ok + (retried ? '다시 풀어 맞았어요' : '맞았어요') + '</p>'
      : off ? '<p class="fb-res no off">' + ICON.no + '문장은 되지만, 이 문형의 구조가 아니에요</p>'
        : self ? '<p class="fb-res no">' + ICON.no + '모범 문장을 따라 말해 보세요</p>'
          : '<p class="fb-res no">' + ICON.no + '모범 문장과 견주어 보세요</p>';
    var mine = byHand ? mineHTML(given, mp, true) : ok || !given ? '' : mineHTML(given, mp, off) + (off ? '' : rulesHTML(it, given, true));
    var tips = '';
    if (ok && typed && !byHand) {
      var sp = E.spelling(given, mp);
      if (sp.length) tips += '<p class="ft-alt ft-tip">정확한 표기 <span lang="de">' + sp.slice(0, 4).map(function (x) { return esc(x[1]); }).join(' · ') + '</span><small>' +
        (sp.some(function (x) { return x[0].toLowerCase() !== x[1].toLowerCase(); }) ? deList(['ä', 'ö', 'ü', 'ß']) + ' 글자를 그대로 써요' : '명사는 대문자로 써요') + '</small></p>';
      if (E.commas(given) < E.commas(mp)) tips += '<p class="ft-alt ft-tip">쉼표 <small>모범 문장의 쉼표 자리를 확인하세요</small></p>';
    }
    var alts = othersHTML(it, show);
    var sum = '';
    if (seq(P) && P.k === P.items.length - 1) {   /* 마지막 단계: 문장이 자란 길 · 한 문장에서 나온 여러 구조를 한데 보여 줌 */
      var c = P.mode === 'c' ? CH[P.ch] : null;
      sum = '<div class="sw-sum"><p class="sw-sum-h">' + (c ? ICON.grow + '이 문장이 자란 길' : ICON.swap + '한 문장에서 나온 여러 구조') + '</p><ol><li class="b"><span class="sw-lab">' + (c ? '뼈대' : '기본') + '</span><span lang="de">' + esc(BA[P.items[0].b].b) + '</span></li>' +
        P.items.map(function (x, i) {
          return '<li><span class="sw-lvb">' + (i + 1) + '</span><span lang="de">' + E.html(x.a[0]) + '</span></li>';
        }).join('') + '</ol>' + (c ? '<p class="sw-sum-k">' + esc(c.end) + '</p>' : '') + '</div>';
    }
    /* 완성 문장의 뜻: 기본 문장의 뜻과 다를 때(만들기 · 가리고 내는 회차에서는 이미 위에 나와 있음). 연결어를 고른 문항에는 그 연결어의 뜻도 */
    var mk = !it.m && !P.hide && it.k ? '<p class="sw-mean">' + esc(it.k) + '</p>' : '', cg = P.choose && s.gl && s.gl[it.c] ? '<p class="sw-mean">' + cueHTML(s, it.c) + '</p>' : '';
    fb.innerHTML = head + mine + '<p class="ft-full sw-full" lang="de">' + E.html(model) + sayBtn(mp) + '</p>' + mk + cg + LEGEND + tips + alts + whyHTML(it) + sum +
      (s.L ? '<div class="ft-fb-l">' + lessonLink(s.L, 'ft-les sm') + '</div>' : '');
    document.getElementById('foot-in').innerHTML = '<button type="button" class="btn pri" data-act="next" id="next">' +
      (P.k + 1 < P.items.length ? (seq(P) ? '다음 단계' : '다음') : againItems().length ? '틀린 문장 한 번 더' : '결과 보기') + ICON.right + '</button>';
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
    closeSession();
    renderResult();
  }
  /* 결과 화면의 「다음에 다시 볼 날」: 다시 보기를 한 문형마다 한 줄, 문형 하나를 푼 회차는 그 문형 한 줄 */
  function nextDays() {
    var rows = [];
    var line = function (k, p) {
      var d = +p[1] - todayNo();
      rows.push('<li><a class="sw-t" href="#/s/' + k + '">' + ST[k].t1 + '</a><b' + (+p[0] >= 3 ? ' class="ok"' : '') + '>' + (+p[0] >= 3 ? '익힌 문형' : inDays(d)) + '</b></li>');
    };
    if (P.rv) Object.keys(P.rv).forEach(function (k) { if (P.rv[k].p) line(k, P.rv[k].p); });
    else if (P.mode === 'p' && P.sk) { var p = planOf(P.sk); if (p && +p[0] < 3) line(P.sk, p); }
    return rows.length ? '<section class="sw-nd" aria-labelledby="nd-h"><h2 id="nd-h">' + ICON.cal + '다음에 다시 볼 날</h2><ul>' + rows.join('') + '</ul>' + (P.rv ? '<p>두 문장을 모두 처음에 맞힌 문형은 날이 멀어지고, 틀린 문형은 내일 다시 나와요.</p>' : '') + '</section>' : '';
  }
  function renderResult() {
    var nm = nameOf(P), onList = /^liste(\/[a-z]+)?$/.test(P.back), m = P.mode;
    var bk = P.back, back = onList || (/^(s\/[a-z0-9]+|L\/\d\d|g\/[a-z]+|t\/[abc][12]-\d\d|fehler)$/.test(bk) && pageName(bk)) ? bk
      : (P.sk ? 's/' + P.sk : P.les ? 'L/' + P.les : P.gk ? 'g/' + P.gk : P.tx ? 't/' + P.tx : 'liste');   /* 시작한 화면으로 */
    var wrong = P.wrong.map(function (x) {
      var it = x.it, s = ST[it.s], show = x.off || !x.given ? 0 : E.closest(it, x.given);
      return '<li><p class="sw-wl-h sw-t"><span class="sw-lvb">' + s.l + '</span><b>' + s.t1 + '</b>' + (it.c ? '<span class="sw-wl-c">' + mix(it.c) + '</span>' : '') +
        (x.again ? '<span class="sw-wl-f">한 번 더 풀어 맞힘</span>' : x.fixed ? '<span class="sw-wl-f">다시 풀어 맞힘</span>' : '') + '</p>' +
        '<p class="sw-ml-b"' + (it.m ? '' : ' lang="de"') + '>' + esc(promptOf(it)) + '</p><p class="ft-full" lang="de">' + E.html(it.a[show]) + '</p>' +
        (it.m ? '' : '<p class="sw-mean">' + esc(mean(it)) + '</p>') +
        (x.given ? mineHTML(x.given, E.plain(it.a[show]), x.off) + (x.off ? '<p class="sw-dn">문장은 되지만, 이 문형의 구조가 아니에요.</p>' : rulesHTML(it, x.given, true, !!x.choose)) : '') +
        '<details><summary>구조 보기</summary>' + whyHTML(it) + '</details></li>';
    }).join('');
    var ids = P.gk || P.code || P.tx || m === 'r' ? P.items.map(function (x) { return x.i; }) : P.ids, ms = missed(scopeList({ sk: P.sk, ch: P.ch, vs: P.vs, les: P.les, mode: m, ids: ids }));
    P.wids = ids;
    /* 큰 단추: 다시 보기는 남은 문형, 문형 하나는 다음 문형, 그 밖에는 다시 하기 */
    var more = m === 'r' ? dueList().length : 0, nx = m === 'p' || m === 'r' ? nextNew() : null, pri = '', sec = '';
    if (m === 'r') pri = more ? startBtn('r', 'pri', ICON.cal, '남은 문형 이어서 다시 보기') : '';
    else sec += '<button type="button" class="btn ' + (m === 'p' && nx ? 'sec' : 'pri') + '" data-again="same">' + (m === 'p' ? ICON.pen + '더 풀기' : ICON.redo + '다시 하기') + '</button>';
    if (nx) { var na = '<a class="btn ' + (pri ? 'sec' : 'pri') + ' sw-t" href="#/s/' + nx.k + '"><span>다음 문형 · ' + nx.t1 + '</span>' + ICON.right + '</a>'; if (pri) sec = na + sec; else pri = na; }
    if (ms.length) sec += '<button type="button" class="btn sec" data-again="w">' + ICON.pen + '틀린 문장 다시</button>';
    document.title = nm.p + ' · ' + nm.k + ' · 결과 | ' + APP_NAME + (P.sk ? ' ' + ST[P.sk].l : '');
    app.innerHTML = '<main id="main" class="page view ft-res" tabindex="-1">' + topBar() +
      '<a class="pill sw-t" href="#/' + back + '">' + ICON.left + '<span>' + pageName(back) + '</span></a>' +
      '<div class="score ft-score-box"><div><span class="ft-res-k sw-t">' + nm.h + ' · ' + nm.k + '</span><p class="ft-res-big"><b>' + P.s + '</b> / ' + P.n + '</p></div>' +
      '<span>처음에 맞힌 문장 ' + pct(P.s, P.n) + '%</span></div>' + nextDays() +
      (wrong ? '<h2 class="ft-sub">다시 볼 문장 ' + P.wrong.length + '개</h2><ul class="ft-wl">' + wrong + '</ul>' : (P.n ? '<p class="ft-allok">모두 맞았어요.</p>' : '')) +
      /* 문형 하나를 끝냈으면 그 문형으로 자기 문장을 쓰게 이끎 */
      (m === 'p' && P.sk ? '<a class="sw-mgo" href="#/s/' + P.sk + '" data-go="mine">' + ICON.pen + '<span><b>이 문형으로 내 문장 쓰기</b><small>익힌 구조로 내 이야기를 세 문장 써 보세요.</small></span>' + ICON.right + '</a>' : '') +
      (P.tx ? '<a class="sw-mgo" href="' + esc(textURL(TX[P.tx])) + '">' + ICON.pen + '<span><b>글 다시 쓰기</b><small>방금 푼 문형을 넣어 「' + mix(TX[P.tx].ko) + '」 글을 다시 써 보세요.</small></span>' + ICON.right + '</a>' : '') +
      '<div class="actions">' + pri + sec + '<a class="btn sec" href="#/liste">' + ICON.list + '문장 강화</a></div></main>';
    var mn = document.getElementById('main'); if (mn) mn.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ───────── 빨리 말하기: 쓰기로 맞힌 다섯 문장을 뜻만 보고 세 바퀴 ───────── */
  var FT = 0;   /* 시간 막대의 타이머 */
  function stopFast() { if (FT) { clearInterval(FT); FT = 0; } }
  function fastPool() {
    var w = IT.filter(function (x) { var r = rec(x.i); return r && r[2] && +r[4] > 0; });
    return w.length >= N_FAST ? w : IT.filter(function (x) { var r = rec(x.i); return r && r[2]; });   /* 쓰기로 맞힌 문장이 모자라면 맞힌 문장에서 */
  }
  function startFast() {
    var by = {}, ls;
    fastPool().sort(function (a, b) { return rec(b.i)[3] - rec(a.i)[3]; }).slice(0, 40).forEach(function (x) { (by[x.s] = by[x.s] || []).push(x); });   /* 요즘 푼 문장 가운데 문형이 겹치지 않게 */
    ls = Object.keys(by).map(function (k) { return by[k]; });
    var items = pickEven(ls, N_FAST);
    if (items.length < 3) return;
    P = { mode: 'f', items: items, base: items.length, back: hash(), n: 0, s: 0, wrong: [], res: {}, t0: Date.now(), done: false, stage: 'say', rd: 0, i: 0, tm: items.map(function () { return []; }) };
    document.title = '빨리 말하기 | ' + APP_NAME;
    app.innerHTML = '<main id="main" class="page view ft-play sw-play sw-fast" tabindex="-1">' +
      '<div class="ft-bar"><button type="button" class="pill" data-act="quit">' + ICON.no + '그만하기</button>' +
      '<div class="ft-prog"><span class="ft-prog-l" id="prog-l"></span><span class="ft-prog-t" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="100" id="prog-t"><i></i></span></div></div>' +
      '<section class="q ft-q"><p class="sw-meta" id="meta"></p><div id="fast"></div></section></main>' +
      '<div class="ft-foot" id="foot"><div class="ft-foot-in" id="foot-in"></div></div>';
    drawFast();
  }
  function fastLimit() { var a = P.tm[P.i][0]; return P.rd ? Math.max(1500, a * (P.rd === 1 ? 0.8 : 0.6)) : 0; }
  function sec1(ms) { return (Math.round(ms / 100) / 10).toFixed(1); }
  function drawFast() {
    stopFast(); stopSay();
    var x = P.items[P.i], s = ST[x.s], lim = fastLimit(), n = P.items.length, all = n * 3, k = P.rd * n + P.i, cue = x.m || s.mh ? '' : x.c || s.mc || '';   /* 같은 뜻이라도 구조가 여럿이라 제시어를 함께 보여 줌 */
    P.stage = 'say'; P.ts = Date.now();
    document.getElementById('prog-l').innerHTML = (P.rd + 1) + '바퀴 <b>' + (P.i + 1) + '</b> / ' + n;
    var pr = document.getElementById('prog-t'); pr.setAttribute('aria-valuenow', Math.round(k / all * 100)); pr.firstChild.style.width = k / all * 100 + '%';
    document.getElementById('meta').innerHTML = '<b>' + ['첫 바퀴 · 편한 빠르기로', '둘째 바퀴 · 조금 더 빨리', '셋째 바퀴 · 더 빨리'][P.rd] + '</b>';
    document.getElementById('fast').innerHTML = '<p class="sw-fast-k">' + esc(mean(x)) + '</p>' + (cue ? '<p>' + cueHTML(s, cue) + '</p>' : '') +
      '<p class="sw-fast-t" id="tm" role="timer" aria-live="off">' + ICON.time + '<b>0.0</b>초' + (lim ? '<span>목표 ' + sec1(lim) + '초</span>' : '') + '</p>' + (lim ? '<div class="sw-fast-b" aria-hidden="true"><i id="tb"></i></div>' : '');
    document.getElementById('foot-in').innerHTML = '<button type="button" class="btn pri" data-act="said" id="go">' + ICON.mic + '다 말했어요</button>';
    if (byKey) document.getElementById('go').focus({ preventScroll: true });
    FT = setInterval(function () {
      var t = document.getElementById('tm'); if (!t || !P || P.mode !== 'f' || P.stage !== 'say') { stopFast(); return; }
      var d = Date.now() - P.ts, b = document.getElementById('tb');
      t.children[1].textContent = sec1(d);
      if (b) { b.style.width = Math.max(0, 100 - d / lim * 100) + '%'; t.classList.toggle('over', d > lim); }
    }, 100);
    window.scrollTo(0, 0);
  }
  function fastSaid() {
    if (P.stage !== 'say') return;
    var d = Date.now() - P.ts, x = P.items[P.i], lim = fastLimit(), last = P.i + 1 >= P.items.length;
    stopFast();
    P.tm[P.i][P.rd] = d; P.stage = 'shown';
    document.getElementById('fast').innerHTML = '<p class="sw-fast-k">' + esc(mean(x)) + '</p><p class="ft-full sw-full" lang="de">' + E.html(x.a[0]) + sayBtn(E.plain(x.a[0])) + '</p>' + LEGEND +
      '<p class="sw-fast-t' + (lim && d > lim ? ' over' : '') + '">' + ICON.time + '<b>' + sec1(d) + '</b>초' + (lim ? '<span>목표 ' + sec1(lim) + '초</span>' : '') + '</p>' + (P.rd ? '' : '<p class="sw-dn">다르게 말했으면 모범 문장을 한 번 소리 내어 읽고 넘어가세요.</p>');
    document.getElementById('foot-in').innerHTML = '<button type="button" class="btn pri" data-act="fnext" id="next">' + (!last ? '다음' : P.rd < 2 ? ['', '둘째', '셋째'][P.rd + 1] + ' 바퀴' : '결과 보기') + ICON.right + '</button>';
    if (byKey) document.getElementById('next').focus({ preventScroll: true });
  }
  function fastNext() {
    if (P.stage !== 'shown') return;
    if (P.i + 1 < P.items.length) P.i++;
    else { P.n = P.s = P.items.length; if (P.rd >= 2) { fastResult(); return; } P.rd++; P.i = 0; }   /* 한 바퀴를 다 돌았으면 기록에 남김 */
    drawFast();
  }
  function fastResult() {
    stopFast(); stopSay();
    var full = P.tm.filter(function (t) { return t.length === 3; }).length === P.items.length;
    P.done = true;
    saveSession('f', '', P.n, P.s, (Date.now() - P.t0) / 1000);
    var sum = function (j) { return P.tm.reduce(function (a, t) { return a + (t[j] || 0); }, 0); };
    app.innerHTML = '<main id="main" class="page view ft-res" tabindex="-1">' + topBar() + '<a class="pill" href="#/liste">' + ICON.left + '<span>문장 강화</span></a>' +
      '<div class="score ft-score-box"><div><span class="ft-res-k">빨리 말하기 · ' + P.items.length + '문장</span><p class="ft-res-big"><b>' + sec1(sum(0)) + '</b>초' + (full ? ' → <b>' + sec1(sum(2)) + '</b>초' : '') + '</p></div>' + (full ? '<span>첫 바퀴와 셋째 바퀴</span>' : '') + '</div>' +
      '<div class="sw-ftb"><table><thead><tr><th scope="col">문장</th><th scope="col">1바퀴</th><th scope="col">2바퀴</th><th scope="col">3바퀴</th></tr></thead><tbody>' + P.items.map(function (x, i) {
        return '<tr><th scope="row" lang="de">' + E.html(x.a[0]) + sayBtn(E.plain(x.a[0]), '문장 듣기') + '</th>' + [0, 1, 2].map(function (j) { return '<td>' + (P.tm[i][j] ? sec1(P.tm[i][j]) : '–') + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="actions">' + startBtn('f', 'pri', ICON.time, '다른 문장으로 한 번 더') + '<a class="btn sec" href="#/liste">' + ICON.list + '문장 강화</a></div></main>';
    var mn = document.getElementById('main'); if (mn) mn.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ───────── 길 찾기 ───────── */
  function hash() { return location.hash.replace(/^#\/?/, ''); }
  /* 화면 이름(되돌아가는 단추에 씀, HTML). 없는 주소면 '' */
  function pageName(h) {
    if (/^liste/.test(h)) return '문장 강화';
    if (h === 'fehler') return '자주 틀리는 곳';
    var k = h.slice(2), c = h.charAt(0);
    return c === 's' && ST[k] ? ST[k].t1 : c === 'L' && D.lessons[k] ? 'Lektion ' + k : c === 'g' && GR[k] ? esc(GR[k].ko) : c === 't' && TX[k] ? mix(TX[k].ko) : '';
  }
  function route(keepPlay) {
    var h = hash();
    if (!keepPlay) { if (P && !P.done) stopPlay(); P = null; stopFast(); }
    var m = /^s\/([a-z0-9]+)$/.exec(h), ml = /^L\/(\d\d)$/.exec(h), mg = /^g\/([a-z]+)$/.exec(h), mt = /^t\/([abc][12]-\d\d)$/.exec(h);
    if (m) renderStruct(m[1]);
    else if (ml) renderLesson(ml[1]);
    else if (mg) renderGroup(mg[1]);
    else if (mt) renderText(mt[1]);
    else if (h === 'fehler') renderErrors();
    else if (h === 'heute') {   /* 목차 · 오늘 복습에서 옴: 다시 볼 문형이 있으면 바로 풀기 */
      try { history.replaceState(null, '', '#/liste'); } catch (e) {}
      if (dueList().length) { startPlay({ mode: 'r' }); return; }
      renderList();
    }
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
    if (P && !P.done && P.mode === 'f') {
      if (t.closest('[data-act="said"]')) fastSaid();
      else if (t.closest('[data-act="fnext"]')) fastNext();
      else if (t.closest('[data-act="quit"]')) { if (P.n) fastResult(); else { P = null; stopFast(); stopSay(); route(true); window.scrollTo(0, 0); } }
      return;
    }
    if (P && !P.done) {
      if (tileTap(t)) return;
      var seg = t.closest('[data-in]');   /* 답하는 방식 바꾸기: 조각 · 쓰기 · 말하기 */
      if (seg) {
        var m0 = seg.getAttribute('data-in');
        if (P.stage === 'ans' && m0 !== P.in) {
          if (P.force) P.noForce = true;   /* 쓰기 단계에서 다른 방식을 고르면 이 회차에서는 더 권하지 않음 */
          if (P.free) { P.free = false; document.getElementById('task').innerHTML = taskHTML(P.it); }   /* 뜻만 보고 쓰는 것은 쓰기에서만 */
          P.force = ''; setInMode(m0); resetAns(); drawInput(true);
        }
        return;
      }
      if (t.closest('[data-act="clear"]')) { if (P.stage === 'ans') { resetAns(); clearMarks(); drawTiles(); } return; }
      if (t.closest('[data-act="check"]')) { if (P.stage === 'ans') check(lineText()); return; }
      if (t.closest('[data-act="reveal"]')) { if (P.stage === 'ans' && P.tryN === 2) endItem(P.it, -1, P.first.given, false, P.first.off); return; }
      if (t.closest('[data-act="peek"]')) {   /* 뜻만 보고 쓰는 단계에서 주어진 말을 봄: 그 문항은 보통 쓰기로 셈 */
        if (P.stage === 'ans' && P.free) {
          P.free = false;
          var gv = app.querySelector('#ans .sw-given'); if (gv) gv.outerHTML = givenHTML(P.it, P.extra);
          var sg = app.querySelector('#ans .sw-stage'); if (sg) sg.remove();
          document.getElementById('task').innerHTML = taskHTML(P.it);
          var ip = document.getElementById('inp'); if (ip) ip.focus({ preventScroll: true });
        }
        return;
      }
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
      var aw = ag.getAttribute('data-again') === 'w', o = { mode: aw ? 'w' : P.mode, sk: P.sk, ch: P.ch, vs: P.vs, les: P.les, gk: P.gk, code: P.code, tx: P.tx, ids: aw ? P.wids : null };
      P = null; startPlay(o); return;
    }
    var sb = t.closest('[data-start]');
    if (sb && !sb.disabled) {
      var sv = sb.getAttribute('data-start'), si = sv.indexOf(':'), sm = si < 0 ? sv : sv.slice(0, si), sk = si < 0 ? '' : sv.slice(si + 1);
      P = null;
      if (sm === 'f') startFast();
      else startPlay({ mode: sm, sk: sm === 'p' || sm === 'r' ? sk : '', gk: sm === 'g' ? sk : '', code: sm === 't' ? sk : '', tx: sm === 'x' ? sk : '' });
      return;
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
      if (ms && ST[ms[1]] && window.confirm('「' + ST[ms[1]].tp + '」 문형의 기록(정답률 · 다시 볼 문장 · 다시 볼 날)을 모두 지울까요?')) { clearStruct(ms[1]); renderStruct(ms[1]); }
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
    if (P.mode === 'f') {   /* 빨리 말하기: Enter · 빈칸 = 다 말했어요 · 다음 */
      if ((e.key === 'Enter' || e.key === ' ') && !(e.target && e.target.closest && e.target.closest('button,a'))) { e.preventDefault(); if (P.stage === 'say') fastSaid(); else fastNext(); }
      return;
    }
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
