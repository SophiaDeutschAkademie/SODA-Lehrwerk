/* SODA FEHLERKLINIK · Sophia Deutsch Akademie
   한국인 학습자가 자주 틀리는 문장을 찾아 고치는 연습. 문장은 assets/data.js(tools/build.py가 tools/*.txt에서 만듦).
   화면: 표지(#/) → 진료실(#/liste: 독일어 건강 체크 · 레벨 고르기 · 모든 유형 섞어서 · 유형 목록) → 유형 하나(#/t/<유형>) → 풀기 → 결과
   유형 목록: 카드마다 「누적 틀린 횟수」(모든 레벨)를 보여 주고 그 수가 많은 순서로 놓습니다(같으면 연구 순서). 누적 틀린 횟수 =
     data.js types의 base(연구를 바탕으로 정한 기본값, tools/build.py) + /ans/stats?a=fk의 그 유형 문장 「틀린 사람」 수 합.
   레벨: 전체 또는 한 레벨만 고릅니다. 한 레벨을 고르면 유형 목록 · 문장 수 · 기록이 모두 그 레벨 문장만으로 바뀌고, 그 레벨 문장이 없는 유형은 숨깁니다.
   독일어 건강 체크: 이 브라우저의 풀이 기록(레벨과 상관없이 모두)으로 푼 유형마다 정답률과 상태(푼 문장 2개부터: 80% 이상 좋음 · 60% 이상 주의 ·
     그 아래 관리 필요)를 보여 주고, 챙길 곳(푼 문장 2개 이상 · 정답률 80% 미만 · 다시 볼 문장이 있는 유형 최대 3개) · 종합 의견 ·
     추천 연습(그 유형 20문장 · Syntalab 복습 · 틀린 문장 다시)을 적습니다. 푼 문장이 20개 미만이면 「간단 체크」, 20개부터 「정밀 체크」.
     병을 고치는 말투(병명 · 진단 · 처방)는 쓰지 않습니다. 인쇄 단추는 체크 결과만 인쇄합니다.
   한 문장 풀기: ① 틀린 낱말 누르기(빠진 말이 있으면 그 옆 낱말) ② 그 자리를 고쳐 쓰기 ③ 풀이
     처음 누른 낱말이 틀린 곳이면 「찾기」 성공. 찾기와 고치기를 모두 맞혀야 맞힌 문장이에요.

   저장: localStorage 'soda-fehler:v1' 한 칸
     { v: 1, it: { <문장 번호>: [푼 횟수, 맞힌 횟수, 마지막 결과 0 틀리게 고침 · 1 고쳤지만 찾기는 틀림 · 2 맞힘, 마지막 시각] },
       log: [{ t 끝낸 시각, m 'p' 20문장 · 'w' 틀린 문장 다시, ty 유형(섞으면 ''), n 푼 수, s 맞힌 수, sec 걸린 초 }] (최근 300개) }
     문장 번호는 올린 뒤에 바꾸지 않습니다.
   설정: localStorage 'soda-fehler:set' { lv: [고른 레벨 하나] (비었거나 둘 이상이면 전체), nm: 건강 체크에 적을 이름 }
   통계: 한 문장을 이 브라우저에서 처음 푼 결과(맞힘 · 틀림)와 틀리게 고친 말을 이름 없이 soda-counter Worker(POST /ans)로 보냅니다.
     /ans/stats?a=fk에서 문장마다 [푼 사람, 틀린 사람] 수를 받아 5명 이상이면 풀이에 보여 주고, 그 전에는 유형마다 연구에서 나온 내용을 보여 줍니다.
     같은 수로 진료실 유형 카드의 누적 틀린 횟수를 셉니다(새로 받으면 카드만 다시 그림).
     받은 수는 sessionStorage 'soda-fehler:stats'에 10분 둡니다. 보낸 문장은 localStorage 'soda-ans:sent'(다른 Lehrwerk 앱과 같은 칸)에 적어 두 번 보내지 않습니다.
   학습 포탈 · 회원 로그인 브라우저에서는 /SODA-LERNPORTAL/sync.js가 'soda-fehler:' 값을 서버와 주고받습니다.
   이 앱은 기록을 쓸 때마다 바로 앞에서 다시 읽고 그 문장만 고치므로 다른 기기에서 받은 기록을 지우지 않습니다. */
(function () {
  'use strict';
  var D = window.FKD, IT = D.items, LV = D.levels, BY = {}, TY = {};
  IT.forEach(function (x) { BY[x.i] = x; });
  D.types.forEach(function (t) { TY[t.k] = t; });
  var LOGO = 'assets/logo.png', BRAND = 'SODA FEHLERKLINIK';
  var TITLE = document.title, APP_NAME = 'SODA Fehlerklinik';   /* 링크 이름(탭 제목): 「한국어 이름 | SODA 앱 이름 레벨」. 표지의 이름은 tools/seo.py 의 NAMES 가 정함(README 「링크 이름」) */
  var KEY = 'soda-fehler:v1', SKEY = 'soda-fehler:set', STKEY = 'soda-fehler:stats', SENT = 'soda-ans:sent';
  var API = 'https://soda-counter.windschlaf.workers.dev/ans', MIN_N = 5, N_SESSION = 20;
  var PRIO = { wo: 1.5, ar: 1.4, ka: 1.35, pr: 1.3, vf: 1.2, te: 1.2, aj: 1.1, kn: 1.05, wa: 1, rs: 0.95, po: 0.95, vk: 0.95, ng: 1, zs: 0.95 };
  var TEST = /[?&]fktest=1(&|$)/.test(location.search);
  var S20 = 'viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    left: '<svg ' + S20 + '><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>',
    right: '<svg ' + S20 + '><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
    ok: '<svg ' + S20 + '><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg>',
    no: '<svg ' + S20 + '><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    list: '<svg ' + S20 + '><path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9M3.6 5.5h.01M3.6 10h.01M3.6 14.5h.01"/></svg>',
    redo: '<svg ' + S20 + '><path d="M15.5 8A6 6 0 1 0 16 12"/><path d="M16 4v4h-4"/></svg>',
    book: '<svg ' + S20 + '><path d="M3.5 4.5h4.5a2 2 0 0 1 2 2v9a1.5 1.5 0 0 0-1.5-1.5h-5zM16.5 4.5H12a2 2 0 0 0-2 2v9a1.5 1.5 0 0 1 1.5-1.5h5z"/></svg>',
    find: '<svg ' + S20 + '><circle cx="8.5" cy="8.5" r="5"/><path d="M12.3 12.3 16.5 16.5"/></svg>',
    chart: '<svg ' + S20 + '><path d="M4 16.5V9.5M10 16.5V4.5M16 16.5v-4"/></svg>',
    users: '<svg ' + S20 + '><circle cx="7.5" cy="7" r="2.8"/><path d="M2.8 16c.6-2.7 2.4-4.2 4.7-4.2s4.1 1.5 4.7 4.2"/><path d="M13 4.6a2.6 2.6 0 0 1 0 5M14.5 11.9c1.4.5 2.4 1.9 2.8 4.1"/></svg>',
    print: '<svg ' + S20 + '><path d="M5.5 7.5v-4h9v4"/><rect x="2.8" y="7.5" width="14.4" height="6.5" rx="1.6"/><path d="M5.5 11.5h9v5h-9z"/></svg>'
  };
  var app = document.getElementById('app');
  var P = null;          /* 풀고 있는 회차 */
  var byKey = false;     /* 마지막 입력이 키보드였는가(키보드로 풀 때만 「다음」 단추로 초점을 옮김) */
  document.addEventListener('keydown', function () { byKey = true; }, true);
  document.addEventListener('pointerdown', function () { byKey = false; }, true);

  /* ───────── 도구 ───────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function num(n) { return (+n || 0).toLocaleString('ko-KR'); }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(); }
  function rnd() { var a = new Uint32Array(1); try { crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } }
  /* 답 비교: 대소문자 · 앞뒤 빈칸 · 끝의 문장부호 무시, ä ö ü ß 대신 ae oe ue ss로 써도 같게 */
  function norm(s) {
    return String(s || '').replace(/[’‘`´]/g, "'").replace(/[.!?,;:…]+\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  /* 대소문자 · 철자 문장(c): 끝의 문장부호와 빈칸만 무시 */
  function exact(s) { return String(s || '').replace(/[’‘`´]/g, "'").replace(/[.!?,;:…]+\s*$/, '').replace(/\s+/g, ' ').trim(); }
  function cap1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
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
  function saveItem(id, res) {
    var o = store(), x = Array.isArray(o.it[id]) ? o.it[id] : [0, 0, 0, 0];
    o.it[id] = [(+x[0] || 0) + 1, (+x[1] || 0) + (res === 2 ? 1 : 0), res, Date.now()];
    write(KEY, o);
  }
  function saveSession(mode, ty, n, s, sec) {
    if (!n) return;
    var o = store();
    o.log.push({ t: Date.now(), m: mode, ty: ty || '', n: n, s: s, sec: Math.round(sec) });
    if (o.log.length > 300) o.log = o.log.slice(-300);
    write(KEY, o);
  }
  function clearType(ty) {
    var o = store();
    Object.keys(o.it).forEach(function (id) { var x = BY[id]; if (!ty || (x && x.t === ty)) delete o.it[id]; });
    o.log = o.log.filter(function (l) { return ty ? l && l.ty !== ty : false; });
    write(KEY, o);
  }
  function settings() { var s = memSet || read(SKEY) || {}; return s; }
  function curLv() {   /* 고른 레벨 하나('A1' …), 전체면 '' */
    var v = settings().lv;
    if (typeof v === 'string') v = [v];
    v = Array.isArray(v) ? v.filter(function (x) { return LV.indexOf(x) >= 0; }) : [];
    return v.length === 1 ? v[0] : '';
  }
  function levelsOn() { var c = curLv(); return c ? [c] : LV.slice(); }
  function setLv(v) { var s = settings(); s.lv = v ? [v] : []; write(SKEY, s); }

  /* 문장 묶음 */
  function pool(ty) { var on = levelsOn(); return IT.filter(function (x) { return on.indexOf(x.l) >= 0 && (!ty || x.t === ty); }); }
  function missed(list) { return list.filter(function (x) { var r = rec(x.i); return r && r[2] < 2; }); }
  function sumRec(list) {
    var n = 0, c = 0, seen = 0, ok = 0;
    list.forEach(function (x) { var r = rec(x.i); if (r) { n += +r[0] || 0; c += +r[1] || 0; seen++; if (r[2] === 2) ok++; } });
    return { n: n, c: c, seen: seen, ok: ok };
  }
  function todayCount() { var t0 = today(), n = 0; store().log.forEach(function (l) { if (l && l.t >= t0) n += +l.n || 0; }); return n; }
  function weight(x, mixed) {
    var r = rec(x.i), w;
    if (!r) w = 1;
    else if (r[2] === 0) w = 2.4;
    else if (r[2] === 1) w = 1.7;
    else w = (r[1] / Math.max(1, r[0])) >= 0.75 ? 0.18 : 0.45;
    if (r && Date.now() - (+r[3] || 0) < 6 * 3600 * 1000) w *= 0.35;   /* 방금 푼 문장은 덜 */
    return w * (mixed ? (PRIO[x.t] || 1) : 1);
  }
  function pickList(list, n, mixed) {
    var a = list.map(function (x) { return { x: x, w: weight(x, mixed) }; }), out = [];
    while (out.length < n && a.length) {
      var tot = 0, i;
      for (i = 0; i < a.length; i++) tot += a[i].w;
      var r = rnd() * tot;
      for (i = 0; i < a.length - 1 && r >= a[i].w; i++) r -= a[i].w;
      out.push(a[i].x); a.splice(i, 1);
    }
    return out;
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ───────── 통계(이름 없이) ───────── */
  var ST = null, stTried = 0;   /* ST: { q: { id: [푼 사람, 틀린 사람] }, at 받은 시각 } */
  function loadStats() {   /* 시작할 때와 진료실을 그릴 때 부름. 받은 지 10분이 안 됐으면 그대로 쓰고, 못 받았으면 1분 뒤에 다시 */
    if (ST && Date.now() - ST.at < 600000) return;
    try { var c = JSON.parse(sessionStorage.getItem(STKEY) || 'null'); if (c && c.q && Date.now() - c.at < 600000) { ST = c; return; } } catch (e) {}
    if (!window.fetch || Date.now() - stTried < 60000) return;
    stTried = Date.now();
    fetch(API + '/stats?a=fk', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.q || typeof j.q !== 'object') return;
      ST = { q: j.q, at: Date.now() };
      try { sessionStorage.setItem(STKEY, JSON.stringify(ST)); } catch (e) {}
      refreshGrid();
    }).catch(function () {});
  }
  /* 유형마다 누적 틀린 횟수: 연구를 바탕으로 정한 기본값(base) + 그 유형 문장의 「틀린 사람」 수 합(모든 레벨, 문장마다 처음 푼 결과) */
  function wrongCounts() {
    var c = {};
    D.types.forEach(function (t) { c[t.k] = Math.max(0, +t.base || 0); });
    if (ST && ST.q) Object.keys(ST.q).forEach(function (id) { var x = BY[id], q = ST.q[id]; if (x && Array.isArray(q)) c[x.t] += Math.max(0, +q[1] || 0); });
    return c;
  }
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
    if (TEST || location.protocol === 'file:' || !sentOnce('fk:' + it.i)) return;
    var o = { a: 'fk', q: it.i, ok: ok ? 1 : 0 };
    if (!ok && given) o.g = String(given).replace(/\s+/g, ' ').trim().slice(0, 60);
    var body = JSON.stringify(o);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(API, new Blob([body], { type: 'text/plain' }))) return;
      if (window.fetch) fetch(API, { method: 'POST', body: body, mode: 'no-cors', keepalive: true, credentials: 'omit' }).catch(function () {});
    } catch (e) {}
  }
  function statHTML(it) {
    var q = ST && ST.q && ST.q[it.i], n, w, lab;
    if (Array.isArray(q) && +q[0] >= MIN_N) { n = +q[0]; w = +q[1] || 0; lab = ''; }
    else if (Array.isArray(it.n) && it.n[0] >= MIN_N) { n = it.n[0]; w = it.n[1]; lab = '<small>Lehrwerk 연습에서</small>'; }
    if (n) {
      return '<div class="fk-stat">' + ICON.users + '<div class="fk-stat-t">' + lab + '<span>풀어 본 사람 <b>' + num(n) + '명</b> · 틀린 사람 <b>' + num(w) + '명</b> (' + pct(w, n) + '%)</span>' +
        '<span class="fk-stat-b" aria-hidden="true"><i style="width:' + pct(w, n) + '%"></i></span></div></div>';
    }
    var t = TY[it.t];
    return t && t.res ? '<div class="fk-stat res">' + ICON.chart + '<p class="fk-stat-t">' + t.res + '</p></div>' : '';
  }

  /* ───────── 화면 조각 ───────── */
  function topBar() {
    return '<div class="top"><a class="top-brand" href="#/liste" aria-label="진료실로">' +
      '<img src="' + LOGO + '" alt=""><div><b>' + BRAND + '</b><span>Sophia Deutsch Akademie</span></div></a></div>';
  }
  function accBar(p) { return '<span class="ft-acc" aria-hidden="true"><i style="width:' + p + '%"></i></span>'; }
  function lessonLink(it, cls) {
    if (!it.L) return '';
    return '<a class="' + (cls || 'ft-les') + '" href="../grammatik/#/L' + it.L + '" target="_blank" rel="noopener">' + ICON.book +
      '<span>Syntalab L' + it.L + ' · ' + esc(D.lessons[it.L] || '') + '</span></a>';
  }
  function wrongHTML(it) {   /* 틀린 문장(틀린 곳 표시) */
    return esc(it.p) + '<span class="fk-x">' + esc(it.s) + '</span>' + esc(it.q);
  }
  function fixedHTML(it, fix) {
    return esc(it.p) + '<span class="fk-o">' + esc(fix) + '</span>' + esc(it.q);
  }
  function lvToggles(ty) {   /* 전체 + 레벨 하나 고르기. 단추의 작은 수는 그 레벨 문장 수(ty가 있으면 그 유형만) */
    var cur = curLv(), n0 = 0;
    var btn = function (v, n) {
      var on = v === cur;
      return '<button type="button" class="ft-t" data-lv="' + v + '" aria-pressed="' + on + '"' + (n || on ? '' : ' disabled') + '>' + (v || '전체') + '<small>' + n + '</small></button>';
    };
    var lv = LV.map(function (v) {
      var n = IT.filter(function (x) { return x.l === v && (!ty || x.t === ty); }).length;
      n0 += n;
      return btn(v, n);
    }).join('');
    return '<div class="ft-tg fk-lv" role="group" aria-label="레벨 고르기">' + btn('', n0) + lv + '</div>';
  }
  function lvNote(n) {
    var cur = curLv();
    if (!n) return '<p class="ft-note fk-none">이 유형에는 ' + cur + ' 문장이 없어요. 다른 레벨을 고르세요.</p>';
    return '<p class="ft-note">' + (cur ? cur + ' 문장만 나와요. ' + cur + ' 단추를 한 번 더 누르면 전체로 돌아가요.' : '레벨을 누르면 그 레벨 문장만 나와요.') + '</p>';
  }
  function modesHTML(ty, les) {   /* les: Syntalab 과 하나의 문장(#/L/05). 레벨은 가리지 않음 */
    var all = les ? lesOf(les) : pool(ty), ms = missed(all);
    return '<div class="ft-modes fk-modes">' +
      '<button type="button" class="ft-mode pri" data-mode="p"' + (all.length ? '' : ' disabled') + '><span class="ic">' + ICON.find + '</span><b>' + Math.min(N_SESSION, all.length) + '문장 진료</b><span>' +
      (les ? '이 과의 문장을 골고루' : ty ? '이 유형의 문장을 골고루' : '자주 틀리는 유형을 더 자주') + '</span></button>' +
      '<button type="button" class="ft-mode" data-mode="w"' + (ms.length ? '' : ' disabled') + '><span class="ic">' + ICON.redo + '</span><b>틀린 문장 다시</b><span>' +
      (ms.length ? '틀린 문장 ' + ms.length + '개' : '틀린 문장이 생기면 열려요') + '</span></button></div>';
  }

  /* ───────── 독일어 건강 체크(진료실 맨 위) ───────── */
  var KNUM = ['', '한', '두', '세'];
  function ymd(t) { var d = new Date(t); return d.getFullYear() + '. ' + (d.getMonth() + 1) + '. ' + d.getDate() + '.'; }
  function ymdK(t) { var d = new Date(t); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  function dayKey(t) { var d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
  function checkup() {
    var o = store(), by = {}, all = { n: 0, c: 0, seen: 0, f0: 0, f1: 0 }, first = 0, last = 0, days = {};
    function see(t) { if (!(t > 0)) return; if (!first || t < first) first = t; if (t > last) last = t; }
    Object.keys(o.it).forEach(function (id) {
      var x = BY[id], r = o.it[id];
      if (!x || !Array.isArray(r) || !(+r[0] > 0)) return;
      var b = by[x.t] || (by[x.t] = { t: x.t, n: 0, c: 0, seen: 0, miss: [] });
      b.n += +r[0]; b.c += +r[1] || 0; b.seen++;
      all.n += +r[0]; all.c += +r[1] || 0; all.seen++;
      if (+r[2] === 0) all.f0++; else if (+r[2] === 1) all.f1++;
      if (+r[2] !== 2) b.miss.push({ x: x, t: +r[3] || 0 });
      see(+r[3]);
    });
    var log = o.log.filter(function (l) { return l && +l.n > 0 && +l.t > 0; });
    log.forEach(function (l) { days[dayKey(+l.t)] = 1; see(+l.t); });
    var rows = D.types.filter(function (t) { return by[t.k]; }).map(function (t) {
      var b = by[t.k];
      b.acc = b.c / Math.max(1, b.n);
      b.sc = (1 - b.acc) * Math.min(1, b.seen / 4);   /* 적게 푼 유형은 덜 확실하니 점수를 낮춤 */
      b.miss.sort(function (p, q) { return q.t - p.t; });
      return b;
    });
    var care = rows.filter(function (b) { return b.seen >= 2 && b.acc < 0.8 && b.miss.length; })
      .sort(function (p, q) { return q.sc - p.sc || p.acc - q.acc; }).slice(0, 3);
    return { all: all, rows: rows, care: care, log: log, days: Object.keys(days).length, first: first, last: last, full: all.seen >= 20 };
  }
  function state(b) {   /* 푼 문장 2개부터: 정답률 80% 이상 좋음 · 60% 이상 주의 · 그 아래 관리 필요 */
    if (b.seen < 2) return ['판정 전', 0];
    return b.acc >= 0.8 ? ['좋음', 1] : b.acc >= 0.6 ? ['주의', 2] : ['관리 필요', 3];
  }
  function gaugeHTML(d) {
    var rest = D.types.length - d.rows.length;
    return '<ul class="fk-hc-gauge">' + d.rows.map(function (b) {
      var st = state(b), p = pct(b.c, b.n);
      return '<li class="s' + st[1] + '"><span class="nm">' + esc(TY[b.t].ko) + '</span><span class="bar" aria-hidden="true"><i style="width:' + p + '%"></i></span>' +
        '<span class="pc">' + p + '%</span><span class="st">' + st[0] + '</span></li>';
    }).join('') + '</ul>' + (rest ? '<p class="fk-hc-sm">아직 풀지 않은 유형 ' + rest + '개는 문장을 풀면 더해져요.</p>' : '');
  }
  function careHTML(d) {
    if (!d.care.length) return '<p class="fk-hc-txt">' + (d.full ? '지금 따로 챙길 유형이 없어요.' : '문장을 더 풀면 챙길 유형을 알려 드려요.') + '</p>';
    return '<ol class="fk-hc-care">' + d.care.map(function (b, i) {
      var t = TY[b.t], st = state(b), hs = [], x = b.miss[0].x;
      b.miss.forEach(function (m) { if (hs.length < 2 && hs.indexOf(m.x.h) < 0) hs.push(m.x.h); });
      return '<li><p class="fk-hc-cn"><b>' + esc(t.ko) + '</b><span lang="de">' + esc(t.de) + '</span><span class="fk-hc-st s' + st[1] + '">' + st[0] + '</span></p>' +
        '<p class="fk-hc-cs">정답률 <b>' + pct(b.c, b.n) + '%</b> · 푼 문장 ' + b.seen + '개 · 다시 볼 문장 ' + b.miss.length + '개</p>' +
        '<p class="fk-hc-cs">자주 놓친 곳 ' + hs.map(function (h) { return '<span class="fk-hc-h">' + h + '</span>'; }).join('') + '</p>' +
        (i === 0 ? '<div class="fk-hc-ex"><p class="w" lang="de">' + wrongHTML(x) + '</p><p class="f" lang="de"><span class="ar" aria-hidden="true">→</span>' + fixedHTML(x, x.f[0]) + '</p></div>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function opinionHTML(d) {
    var s = [], a = d.all, good = d.rows.filter(function (b) { return state(b)[1] === 1; }).sort(function (p, q) { return q.acc - p.acc || q.seen - p.seen; });
    var L = d.log.filter(function (l) { return l.m === 'p' && +l.n >= 5; }), k = L.length >= 4 ? Math.min(3, Math.floor(L.length / 2)) : 0;   /* 경과: 20문장 진료(5문장 이상 푼 것)가 네 번 이상일 때 */
    var ko = function (b) { return TY[b.t].ko; };
    if (good.length) s.push(good.slice(0, 3).map(ko).join(' · ') + ' 쪽은 튼튼해요.');
    if (d.care.length) s.push(d.care.map(ko).join(' · ') + ' 쪽을 조금 더 챙기면 좋아요.');
    else if (d.full) s.push('지금 따로 챙길 유형이 없어요. 레벨을 한 단계 올려 보세요.');
    else s.push('문장을 조금 더 풀면 더 정확하게 볼 수 있어요.');
    if (a.f1 >= 2 && a.f1 >= a.f0) s.push('고칠 말은 아는데 틀린 곳을 못 찾은 문장이 ' + a.f1 + '개예요. 문장을 끝까지 읽고 동사 자리부터 살펴보세요.');
    else if (a.f0 >= 2) s.push('바르게 고치지 못한 문장이 ' + a.f0 + '개예요. 풀이를 읽고 「틀린 문장 다시」로 한 번 더 풀어 보세요.');
    if (k) {
      var acc = function (arr) { var n = 0, c = 0; arr.forEach(function (l) { n += +l.n || 0; c += +l.s || 0; }); return pct(c, n); };
      var pa = acc(L.slice(0, k)), pb = acc(L.slice(-k));
      s.push('처음 ' + KNUM[k] + ' 번의 정답률 ' + pa + '% → 최근 ' + KNUM[k] + ' 번 ' + pb + '%' +
        (pb - pa >= 5 ? ', 나아지고 있어요.' : pb - pa <= -5 ? ', 조금 떨어졌어요. 틀린 문장부터 다시 풀어 보세요.' : ', 비슷해요.'));
    }
    if (!d.full) s.push('문장 ' + (20 - a.seen) + '개를 더 풀면 정밀 체크가 돼요.');
    return s.join(' ');
  }
  function goHTML(d) {   /* 추천 연습: 가장 챙길 유형 20문장 · 그 유형에서 많이 틀린 Syntalab 과 · 틀린 문장 다시 */
    var out = [], top = d.care[0], ms = missed(IT).length;
    if (top) {
      out.push('<button type="button" class="fk-hc-go pri" data-go="' + top.t + '">' + ICON.find + '<span>' + esc(TY[top.t].ko) + ' ' + N_SESSION + '문장 진료</span></button>');
      var cnt = {}, L = '';
      top.miss.forEach(function (m) { if (m.x.L) cnt[m.x.L] = (cnt[m.x.L] || 0) + 1; });
      Object.keys(cnt).sort().forEach(function (q) { if (!L || cnt[q] > cnt[L]) L = q; });
      if (L) out.push('<a class="fk-hc-go" href="../grammatik/#/L' + L + '" target="_blank" rel="noopener">' + ICON.book + '<span>Syntalab L' + L + ' 복습<small>' + esc(D.lessons[L] || '') + '</small></span></a>');
    } else out.push('<button type="button" class="fk-hc-go pri" data-mode="p">' + ICON.find + '<span>' + N_SESSION + '문장 진료</span></button>');
    if (ms) out.push('<button type="button" class="fk-hc-go" data-go="w">' + ICON.redo + '<span>틀린 문장 다시 ' + ms + '개</span></button>');
    return out.join('');
  }
  function checkHTML() {
    var d = checkup(), a = d.all, nm = esc(settings().nm || '');
    var chk = function (on, txt) {
      return '<span class="fk-hc-op' + (on ? ' on' : '') + '"><i aria-hidden="true">' + (on ? ICON.ok : '') + '</i>' + txt + (on ? '<span class="vh">(해당)</span>' : '') + '</span>';
    };
    var f = new Date(d.first || 0);
    var no = a.seen && d.first ? 'FK-' + String(f.getFullYear()).slice(2) + ('0' + (f.getMonth() + 1)).slice(-2) + ('0' + f.getDate()).slice(-2) +
      '-' + ('000' + (Math.floor(d.first / 1000) % 10000)).slice(-4) : '';
    var head = '<div class="fk-hc-top">' + (no ? '<span>체크 번호 <b>' + no + '</b></span><span><b>제 ' + d.log.length + ' 회</b></span>' : '<span>체크 번호 <b>발급 전</b></span>') + '</div>' +
      '<h2 class="fk-hc-t" id="hc-t">독일어 건강 체크</h2><p class="fk-hc-de" lang="de">Deutsch-Check-up</p>';
    var rows = '<div class="k"><label for="hc-nm">이름</label></div><div class="v"><input id="hc-nm" class="fk-hc-nm" type="text" maxlength="20" autocomplete="off" spellcheck="false" placeholder="이름 쓰기" value="' + nm + '"></div>' +
      '<div class="k">체크 항목</div><div class="v">독일어 문법 ' + D.types.length + '개 유형</div>';
    if (!a.seen) {
      return '<section class="fk-hc is-empty" aria-labelledby="hc-t">' + head + '<div class="fk-hc-g">' + rows +
        '<div class="k kw">체크 기록</div><div class="v w3">아직 없어요</div>' +
        '<div class="k kw">유형별 결과</div><div class="v w3"><p class="fk-hc-txt">문장을 풀면 유형마다 정답률과 상태(좋음 · 주의 · 관리 필요)를 보여 드려요.</p></div>' +
        '<div class="k kw">추천 연습</div><div class="v w3"><div class="fk-hc-gos"><button type="button" class="fk-hc-go pri" data-mode="p">' + ICON.find + '<span>첫 체크 받기 · ' + N_SESSION + '문장</span></button></div></div>' +
        '</div></section>';
    }
    var td = todayCount();
    rows += '<div class="k">첫 체크</div><div class="v num">' + ymd(d.first) + '</div>' +
      '<div class="k">최근 체크</div><div class="v num">' + ymd(d.last) + (td ? '<small>오늘 ' + td + '문장</small>' : '') + '</div>' +
      '<div class="k kw">체크 기록</div><div class="v w3 num"><p>체크 <b>' + d.log.length + '</b>회 · <b>' + d.days + '</b>일 · 푼 문장 <b>' + num(a.seen) + '</b>개 · 정답률 <b>' + pct(a.c, a.n) + '%</b></p></div>' +
      '<div class="k kw">유형별 결과</div><div class="v w3"><p class="fk-hc-ck">' + chk(!d.full, '간단 체크') + chk(d.full, '정밀 체크') + '</p>' + gaugeHTML(d) + '</div>' +
      '<div class="k kw">챙길 곳</div><div class="v w3">' + careHTML(d) + '</div>' +
      '<div class="k kw">종합 의견</div><div class="v w3"><p class="fk-hc-txt">' + opinionHTML(d) + '</p></div>' +
      '<div class="k kw">추천 연습<small>하루 한 번</small></div><div class="v w3"><div class="fk-hc-gos">' + goHTML(d) + '</div></div>';
    return '<section class="fk-hc" aria-labelledby="hc-t">' + head + '<div class="fk-hc-g">' + rows + '</div>' +
      '<div class="fk-hc-end"><p class="fk-hc-ok">위와 같이 체크했어요.</p><p class="fk-hc-date">' + ymdK(Date.now()) + '</p>' +
      '<dl class="fk-hc-org"><dt>체크한 곳</dt><dd>SODA 오류 클리닉<small>Sophia Deutsch Akademie</small></dd>' +
      '<dt>담당</dt><dd><span class="fk-hc-sign">SODA<span class="fk-hc-seal" aria-hidden="true">SO<br>DA</span></span></dd></dl>' +
      '<p class="fk-hc-note">이 브라우저에 남은 풀이 기록으로 만든 체크 결과예요.</p>' +
      '<p class="fk-hc-act"><button type="button" class="fk-hc-pr" data-act="print">' + ICON.print + '결과 인쇄</button></p></div></section>';
  }
  function printCheck() {
    var b = document.body;
    function off() { b.classList.remove('fk-print-hc'); window.removeEventListener('afterprint', off); }
    b.classList.add('fk-print-hc');
    window.addEventListener('afterprint', off);
    try { window.print(); } catch (e) { off(); }
  }

  /* ───────── 표지 ───────── */
  function renderCover() {
    document.title = TITLE;
    app.innerHTML =
      '<main id="main" class="cover view" tabindex="-1" aria-labelledby="cover-title">' +
      '<header class="brand"><img src="' + LOGO + '" alt="Sophia Deutsch Akademie 로고">' +
      '<div class="brand-t"><b>Sophia Deutsch Akademie</b><span>소피아 독일어학원</span></div></header>' +
      '<div class="hero"><h1 class="title" id="cover-title"><span class="t1">SODA</span><span class="t2 long">FEHLERKLINIK</span></h1><p class="hero-desc">한국인 학습자가 자주 틀리는 독일어 문장을 찾아 바르게 고쳐 쓰는 훈련입니다.</p>' +
      '<a class="cta" href="#/liste">진료 시작' + ICON.right + '</a></div>' +
      '<footer class="cover-foot"><span>Innovative Learning Beyond the Traditional</span><span>A1 – C1 · Fehler</span></footer></main>';
  }

  /* ───────── 진료실(목록) ───────── */
  /* 유형 카드: 누적 틀린 횟수가 많은 순서(같으면 연구 순서). 고른 레벨에 문장이 없는 유형은 뺌. still: 다시 그릴 때 등장 움직임 없이 */
  function typeGrid(still) {
    var cur = curLv(), wc = wrongCounts(), shown = [];
    D.types.forEach(function (t, i) { if (pool(t.k).length) shown.push({ t: t, i: i, w: wc[t.k] }); });
    shown.sort(function (a, b) { return b.w - a.w || a.i - b.i; });
    return '<ul class="ft-grid fk-grid' + (still ? ' still' : '') + '">' + shown.map(function (o, i) {
      var t = o.t, list = pool(t.k), r = sumRec(list);
      var st = r.seen ? '<span class="ft-st"><b>' + pct(r.c, r.n) + '%</b> · ' + r.seen + ' / ' + list.length + '문장</span>' + accBar(pct(r.ok, list.length))
        : '<span class="ft-st new">아직 풀지 않았어요</span>';
      return '<li style="--i:' + i + '"><a class="ft-card" href="#/t/' + t.k + '">' +
        '<span class="ft-card-h"><span class="ft-card-de" lang="de">' + esc(t.de) + '</span><span class="fk-n">' + (cur ? cur + ' · ' : '') + list.length + '문장</span></span>' +
        '<b class="ft-card-t">' + esc(t.ko) + '</b>' +
        '<span class="fk-wc">' + ICON.users + '<span>누적 틀린 횟수 <b>' + num(o.w) + '</b>회</span></span>' + st + '</a></li>';
    }).join('') + '</ul>';
  }
  function refreshGrid() {   /* 통계를 새로 받으면 진료실의 유형 카드만 다시 그림(카드에 초점이 있으면 그대로 둠) */
    if (P || hash() !== 'liste') return;
    var ul = app.querySelector('.fk-grid'), ae = document.activeElement;
    if (!ul || (ae && ul.contains(ae))) return;
    ul.outerHTML = typeGrid(true);
  }
  function renderList() {
    document.title = TITLE;
    loadStats();
    var cur = curLv(), all = pool(''), hid = D.types.filter(function (t) { return !pool(t.k).length; });   /* 고른 레벨 문장이 없는 유형은 숨김 */
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + topBar() +
      '<div class="sec-h"><span class="kicker">FEHLERKLINIK</span><h1>오류 클리닉</h1>' +
      '<p>한국인 학습자가 자주 틀리는 문장을 고쳐요. 틀린 낱말을 눌러 찾고, 그 자리를 바르게 고쳐 쓰면 풀이가 나와요. 유형은 학습자가 많이 틀린 순서로 놓았어요.</p></div>' +
      checkHTML() +
      '<div class="ft-box fk-lvbox"><h2 class="ft-box-h">레벨<small>' + (cur || '전체') + ' · ' + all.length + '문장</small></h2>' + lvToggles('') + lvNote(all.length) + '</div>' +
      '<h2 class="ft-sub fk-h2">모든 유형 섞어서' + (cur ? '<small>' + cur + '</small>' : '') + '</h2>' + modesHTML('') +
      '<section class="ft-grp" aria-labelledby="g-ty"><h2 class="ft-grp-h" id="g-ty">유형별로<small lang="de">Fehlertypen</small>' + (cur ? '<small>' + cur + ' 문장이 있는 유형 ' + (D.types.length - hid.length) + '개</small>' : '') + '</h2>' +
      '<p class="ft-note fk-order">많이 틀린 순서예요. 누적 틀린 횟수(모든 레벨)는 연구를 바탕으로 정한 기본값에서 시작해, 학습자가 문장을 처음 풀다 틀릴 때마다 1씩 늘어요.</p>' +
      (hid.length ? '<p class="ft-note fk-hid">' + cur + ' 문장이 없어 숨긴 유형: ' + hid.map(function (t) { return esc(t.ko); }).join(' · ') + '</p>' : '') +
      typeGrid(false) + '</section>' +
      '<p class="fk-foot">문장을 처음 푼 결과와 틀리게 고친 말은 이름 없이 모아 「풀어 본 사람 · 틀린 사람」 수, 유형별 누적 틀린 횟수, 새 문장을 만드는 데 써요.</p></main>';
  }

  /* ───────── 유형 하나 ───────── */
  function renderType(k) {
    var t = TY[k];
    if (!t) { location.replace('#/liste'); return; }
    stopPlay();
    document.title = t.ko + ' | ' + APP_NAME;
    var cur = curLv(), list = pool(k), tot = IT.filter(function (x) { return x.t === k; }), r = sumRec(list);
    var ms = missed(list).sort(function (a, b) { var ra = rec(a.i), rb = rec(b.i); return (ra[2] - rb[2]) || ((ra[1] / ra[0]) - (rb[1] / rb[0])) || (rb[3] - ra[3]); }).slice(0, 6);
    var recHTML = r.seen ? '<div class="ft-box"><h2 class="ft-box-h">내 기록<small>' + (cur || '전체') + '</small></h2><p class="ft-rec"><span><b>' + pct(r.c, r.n) + '%</b> 정답률</span><span><b>' + r.seen + '</b> / ' + list.length + ' 문장</span>' +
      '<span><b>' + r.ok + '</b> 맞힌 문장</span></p>' +
      (ms.length ? '<h3 class="ft-sub">다시 볼 문장</h3><ul class="fk-ml">' + ms.map(function (x) {
        var rr = rec(x.i);
        return '<li><p class="fk-ml-s" lang="de">' + wrongHTML(x) + '</p><span class="n">' + rr[1] + '/' + rr[0] + '</span></li>';
      }).join('') + '</ul>' : '<p class="ft-note">틀린 문장이 아직 없어요.</p>') +
      '<button type="button" class="ft-clear" data-act="clear">이 유형의 기록 지우기</button></div>' : '';
    app.innerHTML = '<main id="main" class="page view ft-lobby" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste">' + ICON.left + '진료실</a>' +
      '<header class="ft-head"><div class="ft-head-c"><span class="chip">' + tot.length + '문장</span><span class="ft-head-de" lang="de">' + esc(t.de) + '</span></div>' +
      '<h1 class="ft-head-t">' + esc(t.ko) + '</h1><p class="ft-head-s">' + esc(t.sub) + '</p></header>' +
      (t.res ? '<div class="fk-stat res fk-res">' + ICON.chart + '<p class="fk-stat-t">' + t.res + '</p></div>' : '') +
      modesHTML(k) +
      '<div class="ft-box"><h2 class="ft-box-h">레벨<small>' + (cur || '전체') + ' · 이 유형 ' + list.length + '문장</small></h2>' + lvToggles(k) + lvNote(list.length) + '</div>' + recHTML + '</main>';
  }
  /* ───────── Syntalab 과 하나(#/L/05) ─────────
     그 과에 이어진 문장만 고칩니다. Syntalab 과 끝의 「이 과 연습하기」에서 이 주소로 옵니다. 과마다 다루는 레벨이 정해져 있으므로 고른 레벨은 따지지 않습니다. */
  function lesOf(L) { return IT.filter(function (x) { return x.L === L; }); }
  function renderLesson(L) {
    var list = lesOf(L);
    if (!list.length || !D.lessons[L]) { location.replace('#/liste'); return; }
    stopPlay();
    document.title = 'Lektion ' + L + ' · ' + D.lessons[L] + ' | ' + APP_NAME;
    var r = sumRec(list);
    var ms = missed(list).sort(function (a, b) { var ra = rec(a.i), rb = rec(b.i); return (ra[2] - rb[2]) || ((ra[1] / ra[0]) - (rb[1] / rb[0])) || (rb[3] - ra[3]); }).slice(0, 6);
    var recHTML = r.seen ? '<div class="ft-box"><h2 class="ft-box-h">내 기록<small>Lektion ' + L + '</small></h2><p class="ft-rec"><span><b>' + pct(r.c, r.n) + '%</b> 정답률</span><span><b>' + r.seen + '</b> / ' + list.length + ' 문장</span>' +
      '<span><b>' + r.ok + '</b> 맞힌 문장</span></p>' +
      (ms.length ? '<h3 class="ft-sub">다시 볼 문장</h3><ul class="fk-ml">' + ms.map(function (x) {
        var rr = rec(x.i);
        return '<li><p class="fk-ml-s" lang="de">' + wrongHTML(x) + '</p><span class="n">' + rr[1] + '/' + rr[0] + '</span></li>';
      }).join('') + '</ul>' : '<p class="ft-note">틀린 문장이 아직 없어요.</p>') + '</div>' : '';
    app.innerHTML = '<main id="main" class="page view ft-lobby" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/liste">' + ICON.left + '진료실</a>' +
      '<header class="ft-head"><div class="ft-head-c"><span class="chip">' + list.length + '문장</span><span class="ft-head-de" lang="de">Syntalab Lektion ' + L + '</span></div>' +
      '<h1 class="ft-head-t">' + esc(D.lessons[L]) + '</h1><p class="ft-head-s">이 과에서 자주 틀리는 문장만 모았어요. 고른 레벨과 상관없이 이 과의 문장이 모두 나와요.</p></header>' +
      modesHTML('', L) +
      '<p class="fk-les-l">' + lessonLink({ L: L }) + '</p>' + recHTML + '</main>';
  }
  function lvClick(t) {   /* 레벨 하나 고르기. 고른 레벨을 다시 누르면 전체 */
    var b = t.closest('[data-lv]');
    if (!b || b.disabled) return false;
    var v = b.getAttribute('data-lv') || '';
    if (v && v === curLv()) v = '';
    setLv(v);
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    var nb = app.querySelector('[data-lv="' + v + '"]'); if (nb) nb.focus();
    return true;
  }

  /* ───────── 풀기 ───────── */
  function allOf(ty) { return IT.filter(function (x) { return !ty || x.t === ty; }); }
  function startPlay(mode, ty, any, les) {   /* any: 고른 레벨과 상관없이 모든 레벨 문장에서 · les: Syntalab 과 하나의 문장에서 */
    var list = les ? lesOf(les) : any ? allOf(ty) : pool(ty), items;
    if (mode === 'w') items = shuffle(missed(list)).slice(0, N_SESSION);
    else items = pickList(list, N_SESSION, !ty && !les);   /* 유형별 가중치는 모든 유형을 섞을 때만. 과 하나는 그 과의 문장을 골고루 */
    if (!items.length) return;
    P = { mode: mode, ty: ty || '', any: !!any, les: les || '', back: hash(), items: items, k: -1, it: null, n: 0, s: 0, found: 0, wrong: [], t0: Date.now(), done: false };
    document.title = (les ? 'Lektion ' + les : ty ? TY[ty].ko : '모든 유형') + ' · 진료 | ' + APP_NAME;
    app.innerHTML = '<main id="main" class="page view ft-play fk-play" tabindex="-1">' +
      '<div class="ft-bar"><button type="button" class="pill" data-act="quit">' + ICON.no + '그만하기</button>' +
      '<div class="ft-prog" aria-live="off"><span class="ft-prog-l" id="prog-l"></span><span class="ft-prog-t" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="100" id="prog-t"><i></i></span></div>' +
      '<span class="ft-score" id="score" aria-label="맞힌 수">' + ICON.ok + '<b>0</b></span></div>' +
      '<section class="q ft-q" aria-live="polite" aria-atomic="false">' +
      '<div class="fk-meta" id="meta"></div>' +
      '<p class="ft-ask" id="ask"></p>' +
      '<p class="ft-sent fk-sent" id="sent" lang="de"></p>' +
      '<p class="fk-ko" id="ko"></p>' +
      '<p class="fk-find" id="find" role="status"></p>' +
      '<div class="ft-ans" id="ans" hidden><form class="ft-in" id="form" autocomplete="off"><label class="vh" for="inp">고친 말</label>' +
      '<input id="inp" class="ft-inp" type="text" lang="de" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done">' +
      '<button type="submit" class="btn pri ft-go" id="go">확인</button></form>' +
      '<div class="ft-uml" role="group" aria-label="특수 문자 넣기">' + ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(function (c) {
        return '<button type="button" class="ft-k" data-ch="' + c + '" tabindex="-1">' + c + '</button>';
      }).join('') + '</div><p class="ft-in-h" id="in-h"></p></div>' +
      '<div class="ft-fb" id="fb"></div></section>' +
      '<div class="ft-foot" id="foot" hidden><div class="ft-foot-in"><button type="button" class="btn pri" data-act="next" id="next">다음' + ICON.right + '</button></div></div></main>';
    var f = document.getElementById('form');
    f.addEventListener('submit', function (e) { e.preventDefault(); if (P && P.it && P.stage === 'fix') check(document.getElementById('inp').value); else if (P && P.stage === 'done') nextItem(true); });
    var um = app.querySelector('.ft-uml');
    um.addEventListener('mousedown', function (e) { e.preventDefault(); });
    um.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ch]'); if (!b || !P || P.stage !== 'fix') return;
      var inp = document.getElementById('inp'), s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, t = inp.selectionEnd == null ? s : inp.selectionEnd;
      inp.value = inp.value.slice(0, s) + b.getAttribute('data-ch') + inp.value.slice(t);
      inp.focus(); try { inp.setSelectionRange(s + 1, s + 1); } catch (er) {}
    });
    nextItem();
  }
  function stopPlay() {
    if (P && !P.done && P.n) saveSession(P.mode, P.ty, P.n, P.s, (Date.now() - P.t0) / 1000);
    P = null;
  }
  function toks(it) {   /* 낱말 단추: [{w 보이는 글, s 틀린 곳이면 1}] */
    var out = [];
    it.p.split(' ').forEach(function (w) { if (w) out.push({ w: w, s: 0 }); });
    it.s.split(' ').forEach(function (w) { if (w) out.push({ w: w, s: 1 }); });
    var m = /^(\S*)([\s\S]*)$/.exec(it.q);
    if (m[1]) out[out.length - 1].w += m[1];
    m[2].split(' ').forEach(function (w) { if (w) out.push({ w: w, s: 0 }); });
    return out;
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
  function nextItem(focusIt) {
    if (!P) return;
    if (P.k + 1 >= P.items.length) { finish(); return; }
    P.k++;
    var it = P.it = P.items[P.k];
    P.stage = 'find'; P.hit = null; P.given = '';
    P.tk = toks(it);
    var t = TY[it.t];
    document.getElementById('meta').innerHTML = '<span class="chip">' + it.l + '</span><span class="fk-ty">' + esc(t.ko) + '</span>';
    document.getElementById('ask').innerHTML = '틀린 낱말을 눌러 보세요<small>빠진 말이 있으면 그 옆 낱말을 눌러요.</small>';
    document.getElementById('sent').innerHTML = P.tk.map(function (x, i) {
      return '<button type="button" class="fk-w" data-k="' + i + '">' + esc(x.w) + '</button>';
    }).join(' ');
    document.getElementById('ko').innerHTML = '<span class="fk-lab">뜻</span>' + esc(it.k);
    document.getElementById('find').innerHTML = '';
    document.getElementById('ans').hidden = true;
    document.getElementById('fb').innerHTML = '';
    document.getElementById('foot').hidden = true;
    var q = app.querySelector('.ft-q'); q.classList.remove('ok', 'no');
    var inp = document.getElementById('inp'); inp.value = ''; inp.className = 'ft-inp'; inp.readOnly = false; inp.removeAttribute('aria-invalid');
    document.getElementById('go').textContent = '확인';
    setProg();
    if (focusIt && byKey) { var b = app.querySelector('.fk-w'); if (b) b.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }
  function tap(k) {
    if (!P || P.stage !== 'find') return;
    var it = P.it, hit = !!P.tk[k].s;
    P.hit = hit; P.stage = 'fix';
    app.querySelectorAll('.fk-w').forEach(function (b, i) {
      b.disabled = true;
      if (P.tk[i].s) b.classList.add('is-span');
      if (i === k) b.classList.add(hit ? 'is-hit' : 'is-miss');
    });
    document.getElementById('find').innerHTML = hit ? '<span class="ok">' + ICON.ok + '찾았어요.</span> 이제 바르게 고쳐 써요.'
      : '<span class="no">' + ICON.no + '틀린 곳은 빨갛게 표시한 곳이에요.</span> 바르게 고쳐 써요.';
    document.getElementById('ask').innerHTML = '틀린 곳을 고쳐 쓰세요';
    var ans = document.getElementById('ans'); ans.hidden = false;
    var inp = document.getElementById('inp');
    inp.value = it.s;
    inp.placeholder = '고친 말';
    document.getElementById('in-h').textContent = '빨간 부분이 칸에 들어 있어요. 그 자리에 들어갈 말로 고치세요.';
    inp.focus({ preventScroll: true });
    try { inp.select(); } catch (e) {}
    var r = ans.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 20) ans.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function matchFix(it, given) {   /* 맞으면 맞은 고친 말, 아니면 null */
    var g = it.c ? exact(given) : norm(given);
    if (!g) return null;
    for (var i = 0; i < it.f.length; i++) {
      var f = it.f[i];
      if (it.c ? exact(f) === g : norm(f) === g) return f;
    }
    return null;
  }
  function check(given) {
    var it = P.it;
    if (!String(given).trim()) { document.getElementById('inp').focus(); return; }
    var fix = matchFix(it, given), fixOk = !!fix, ok = fixOk && P.hit;
    var res = ok ? 2 : fixOk ? 1 : 0;
    P.stage = 'done'; P.n++; if (ok) P.s++; if (P.hit) P.found++;
    P.given = given;
    saveItem(it.i, res);
    report(it, ok, fixOk ? '' : given);
    if (!ok) P.wrong.push({ it: it, given: given, hit: P.hit, fixOk: fixOk });
    var inp = document.getElementById('inp');
    inp.readOnly = true;
    inp.classList.add(fixOk ? 'is-ok' : 'is-no');
    if (!fixOk) inp.setAttribute('aria-invalid', 'true');
    app.querySelector('.ft-q').classList.add(ok ? 'ok' : 'no');
    setProg();
    showFeedback(it, fix, given, ok);
  }
  /* 맞은 답이지만 대소문자나 ä · ö · ü · ß를 다르게 썼을 때 정확한 꼴(첫 글자의 대소문자는 따지지 않음) */
  function tipHTML(fix, given) {
    var g = exact(given);
    if (!fix || g === fix || cap1(g) === cap1(fix)) return '';
    var why = g.toLowerCase() !== fix.toLowerCase() ? 'ä · ö · ü · ß를 그대로 써요' : '대문자 · 소문자를 구별해요(명사는 대문자로)';
    return '<p class="ft-alt ft-tip">정확한 표기 <span lang="de">' + esc(fix) + '</span><small>' + why + '</small></p>';
  }
  function showFeedback(it, fix, given, ok) {
    var fb = document.getElementById('fb'), show = fix || it.f[0];
    var head;
    if (ok) head = '<p class="fb-res ok">' + ICON.ok + '맞았어요</p>';
    else if (fix) head = '<p class="fb-res no">' + ICON.no + '고친 말은 맞았어요. 틀린 곳은 다른 낱말이었어요</p>';
    else head = '<p class="fb-res no">' + ICON.no + '정답은 <span class="ft-answ" lang="de">' + esc(it.f[0]) + '</span></p>';
    var mine = !fix ? '<p class="ft-mine">쓴 답 <span lang="de">' + esc(given) + '</span></p>' : '';
    var others = it.f.filter(function (x) { return x !== show; });
    var alts = others.length ? '<p class="ft-alt">이것도 맞아요: ' + others.map(function (a) { return '<span lang="de">' + esc(a) + '</span>'; }).join(' · ') + '</p>' : '';
    if (fix && !it.c) alts = tipHTML(fix, given) + alts;
    fb.innerHTML = head + mine + '<p class="ft-full" lang="de">' + fixedHTML(it, show) + '</p>' + alts +
      '<p class="fk-name"><span class="fk-lab">실수</span>' + it.h + '</p>' +
      '<ul class="ft-why"><li>' + it.w + '</li>' + (it.r ? '<li class="fk-kr"><span class="fk-lab">왜 헷갈릴까</span>' + it.r + '</li>' : '') + '</ul>' +
      statHTML(it) + '<div class="ft-fb-l">' + lessonLink(it, 'ft-les sm') + '</div>';
    var foot = document.getElementById('foot'); foot.hidden = false;
    var nx = document.getElementById('next');
    nx.innerHTML = (P.k + 1 >= P.items.length ? '결과 보기' : '다음') + ICON.right;
    document.getElementById('go').textContent = '다음';
    document.getElementById('inp').blur();
    if (byKey) nx.focus({ preventScroll: true });
    else if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body) document.activeElement.blur();
    var q = app.querySelector('.ft-q'), r = q.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 90) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finish() {
    if (!P || P.done) return;
    P.done = true;
    saveSession(P.mode, P.ty, P.n, P.s, (Date.now() - P.t0) / 1000);
    renderResult();
  }
  function renderResult() {
    var t = P.ty ? TY[P.ty] : null, label = (P.les ? 'Lektion ' + P.les : t ? t.ko : '모든 유형') + ' · ' + (P.mode === 'w' ? '틀린 문장 다시' : '진료');
    var back = /^(liste|t\/[a-z]{2}|L\/\d\d)$/.test(P.back) && (P.back === 'liste' || TY[P.back.slice(2)] || D.lessons[P.back.slice(2)]) ? P.back
      : (P.les ? 'L/' + P.les : P.ty ? 't/' + P.ty : 'liste');   /* 시작한 화면으로 */
    var backT = back === 'liste' ? '진료실' : back.charAt(0) === 'L' ? 'Lektion ' + back.slice(2) : esc(TY[back.slice(2)].ko);
    var wrong = P.wrong.map(function (x) {
      var it = x.it;
      return '<li><p class="fk-ml-s" lang="de">' + wrongHTML(it) + '</p><p class="ft-full" lang="de">' + fixedHTML(it, it.f[0]) + '</p>' +
        '<p class="ft-mine">' + (x.hit ? '찾기 맞음' : '찾기 틀림') + ' · 쓴 답 <span lang="de"' + (x.fixOk ? ' class="ok"' : '') + '>' + esc(x.given) + '</span></p>' +
        '<details><summary>풀이</summary><p class="fk-name"><span class="fk-lab">실수</span>' + it.h + '</p><ul class="ft-why"><li>' + it.w + '</li>' +
        (it.r ? '<li class="fk-kr"><span class="fk-lab">왜 헷갈릴까</span>' + it.r + '</li>' : '') + '</ul></details></li>';
    }).join('');
    var ms = missed(P.les ? lesOf(P.les) : P.any ? allOf(P.ty) : pool(P.ty));
    document.title = label + ' · 결과 | ' + APP_NAME;
    app.innerHTML = '<main id="main" class="page view ft-res" tabindex="-1">' + topBar() +
      '<a class="pill" href="#/' + back + '">' + ICON.left + backT + '</a>' +
      '<div class="score ft-score-box"><div><span class="ft-res-k">' + esc(label) + '</span><p class="ft-res-big"><b>' + P.s + '</b> / ' + P.n + '</p></div>' +
      '<span>정답률 ' + pct(P.s, P.n) + '% · 틀린 곳 찾기 ' + P.found + ' / ' + P.n + '</span></div>' +
      (wrong ? '<h2 class="ft-sub">다시 볼 문장 ' + P.wrong.length + '개</h2><ul class="ft-wl">' + wrong + '</ul>' : (P.n ? '<p class="ft-allok">모두 맞았어요.</p>' : '')) +
      '<div class="actions"><button type="button" class="btn pri" data-again="p">' + ICON.redo + '다시 하기</button>' +
      (ms.length ? '<button type="button" class="btn sec" data-again="w">' + ICON.find + '틀린 문장 다시</button>' : '') +
      '<a class="btn sec" href="#/liste">' + ICON.list + '진료실</a></div></main>';
    var m = document.getElementById('main'); if (m) m.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  /* ───────── 길 찾기 ───────── */
  function hash() { return location.hash.replace(/^#\/?/, ''); }
  function route(keepPlay) {
    var h = hash();
    if (!keepPlay) { if (P && !P.done) stopPlay(); P = null; }
    document.body.classList.remove('fk-print-hc');
    var m = /^t\/([a-z]{2})$/.exec(h), ml = /^L\/(\d\d)$/.exec(h);
    if (m) renderType(m[1]);
    else if (ml) renderLesson(ml[1]);
    else if (h === 'liste') renderList();
    else renderCover();
    if (!keepPlay) { var main = document.getElementById('main'); if (main) main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }
  window.addEventListener('hashchange', function () { route(false); });
  app.addEventListener('click', function (e) {
    var t = e.target;
    var same = t.closest('a[href^="#/"]');   /* 지금 주소와 같은 곳으로 가는 링크(결과 화면의 「진료실」 등): hashchange가 없으니 직접 다시 그림 */
    if (same && same.getAttribute('href') === '#/' + hash()) { e.preventDefault(); route(false); return; }
    if (P && !P.done) {
      var w = t.closest('.fk-w');
      if (w && !w.disabled) { tap(+w.getAttribute('data-k')); return; }
      if (t.closest('[data-act="next"]')) { if (P.stage === 'done') nextItem(true); return; }
      if (t.closest('[data-act="quit"]')) {
        if (P.n) finish(); else { P = null; route(true); window.scrollTo(0, 0); }   /* 하나도 안 풀었으면 지금 주소의 화면으로 */
        return;
      }
      return;
    }
    var ag = t.closest('[data-again]');
    if (ag && P) { var ty = P.ty, any = P.any, les = P.les; P = null; startPlay(ag.getAttribute('data-again'), ty, any, les); return; }
    var go = t.closest('[data-go]');   /* 건강 체크의 추천 연습: 그 유형 20문장(고른 레벨에 문장이 없으면 모든 레벨) · 틀린 문장 다시(모든 레벨) */
    if (go) { var v = go.getAttribute('data-go'); if (v === 'w') startPlay('w', '', true); else if (TY[v]) startPlay('p', v, !pool(v).length); return; }
    if (t.closest('[data-act="print"]')) { printCheck(); return; }
    var mo = t.closest('[data-mode]');
    if (mo && !mo.disabled) {
      var m = /^t\/([a-z]{2})$/.exec(hash()), ml = /^L\/(\d\d)$/.exec(hash());
      startPlay(mo.getAttribute('data-mode'), m ? m[1] : '', false, ml ? ml[1] : '');
      return;
    }
    if (lvClick(t)) return;
    if (t.closest('[data-act="clear"]')) {
      var mm = /^t\/([a-z]{2})$/.exec(hash());
      if (mm && window.confirm(TY[mm[1]].ko + ' 유형의 기록(정답률 · 다시 볼 문장)을 모두 지울까요?')) { clearType(mm[1]); renderType(mm[1]); }
    }
  });
  app.addEventListener('input', function (e) {   /* 건강 체크에 적을 이름 */
    if (e.target && e.target.id === 'hc-nm') { var s = settings(); s.nm = String(e.target.value || '').slice(0, 20); write(SKEY, s); }
  });
  document.addEventListener('keydown', function (e) {
    if (!P || P.done || e.altKey || e.ctrlKey || e.metaKey) return;
    if (P.stage === 'done' && (e.key === 'Enter' || (e.key === ' ' && e.target.tagName !== 'BUTTON' && e.target.id !== 'inp'))) {
      if (e.target && e.target.tagName === 'A') return;
      e.preventDefault(); nextItem(true);
    }
  });
  /* 학습 포탈이 다른 기기의 기록을 받았을 때: 풀고 있지 않으면 지금 화면을 다시 그림 */
  window.SODA_SYNC_RELOAD = function () {
    memRec = null; memSet = null;
    if (P) return true;
    var ae = document.activeElement;
    if (ae && ae.id === 'hc-nm') return true;   /* 이름을 쓰는 중이면 다시 그리지 않음 */
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    return true;
  };
  if (TEST) window.__fk = { cur: function () { return P && P.it; }, stage: function () { return P && P.stage; }, items: IT, counts: wrongCounts, setStats: function (q) { ST = { q: q, at: Date.now() }; refreshGrid(); } };
  loadStats();
  route(false);
})();
