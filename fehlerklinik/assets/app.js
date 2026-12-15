/* SODA FEHLERKLINIK · Sophia Deutsch Akademie
   한국인 학습자가 자주 틀리는 문장을 찾아 고치는 연습. 문장은 assets/data.js(tools/build.py가 tools/*.txt에서 만듦).
   화면: 표지(#/) → 진료실(#/liste: 레벨 고르기 · 모든 유형 섞어서 · 유형 목록) → 유형 하나(#/t/<유형>) → 풀기 → 결과
   한 문장 풀기: ① 틀린 낱말 누르기(빠진 말이 있으면 그 옆 낱말) ② 그 자리를 고쳐 쓰기 ③ 풀이
     처음 누른 낱말이 틀린 곳이면 「찾기」 성공. 찾기와 고치기를 모두 맞혀야 맞힌 문장이에요.

   저장: localStorage 'soda-fehler:v1' 한 칸
     { v: 1, it: { <문장 번호>: [푼 횟수, 맞힌 횟수, 마지막 결과 0 틀리게 고침 · 1 고쳤지만 찾기는 틀림 · 2 맞힘, 마지막 시각] },
       log: [{ t 끝낸 시각, m 'p' 20문장 · 'w' 틀린 문장 다시, ty 유형(섞으면 ''), n 푼 수, s 맞힌 수, sec 걸린 초 }] (최근 300개) }
     문장 번호는 올린 뒤에 바꾸지 않습니다.
   설정: localStorage 'soda-fehler:set' { lv: [켠 레벨] }
   통계: 한 문장을 이 브라우저에서 처음 푼 결과(맞힘 · 틀림)와 틀리게 고친 말을 이름 없이 soda-counter Worker(POST /ans)로 보냅니다.
     /ans/stats?a=fk에서 문장마다 [푼 사람, 틀린 사람] 수를 받아 5명 이상이면 풀이에 보여 주고, 그 전에는 유형마다 연구에서 나온 내용을 보여 줍니다.
     받은 수는 sessionStorage 'soda-fehler:stats'에 10분 둡니다. 보낸 문장은 localStorage 'soda-ans:sent'(다른 Lehrwerk 앱과 같은 칸)에 적어 두 번 보내지 않습니다.
   학습 포탈 · 회원 로그인 브라우저에서는 /SODA-LERNPORTAL/sync.js가 'soda-fehler:' 값을 서버와 주고받습니다.
   이 앱은 기록을 쓸 때마다 바로 앞에서 다시 읽고 그 문장만 고치므로 다른 기기에서 받은 기록을 지우지 않습니다. */
(function () {
  'use strict';
  var D = window.FKD, IT = D.items, LV = D.levels, BY = {}, TY = {};
  IT.forEach(function (x) { BY[x.i] = x; });
  D.types.forEach(function (t) { TY[t.k] = t; });
  var LOGO = 'assets/logo.png', TITLE = document.title, BRAND = 'SODA FEHLERKLINIK';
  var KEY = 'soda-fehler:v1', SKEY = 'soda-fehler:set', STKEY = 'soda-fehler:stats', SENT = 'soda-ans:sent';
  var API = 'https://soda-counter.windschlaf.workers.dev/ans', MIN_N = 5, N_SESSION = 20;
  var PRIO = { wo: 1.5, ar: 1.4, ka: 1.35, pr: 1.3, vf: 1.2, te: 1.2, aj: 1.1, kn: 1.05, wa: 1, rs: 0.95, po: 0.95, vk: 0.95 };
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
    users: '<svg ' + S20 + '><circle cx="7.5" cy="7" r="2.8"/><path d="M2.8 16c.6-2.7 2.4-4.2 4.7-4.2s4.1 1.5 4.7 4.2"/><path d="M13 4.6a2.6 2.6 0 0 1 0 5M14.5 11.9c1.4.5 2.4 1.9 2.8 4.1"/></svg>'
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
  function levelsOn() {
    var v = settings().lv;
    v = Array.isArray(v) ? v.filter(function (x) { return LV.indexOf(x) >= 0; }) : [];
    return v.length ? v : LV.slice();
  }
  function setLevels(v) { var s = settings(); s.lv = v; write(SKEY, s); }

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
  var ST = null;   /* { q: { id: [푼 사람, 틀린 사람] } } */
  function loadStats() {
    try { var c = JSON.parse(sessionStorage.getItem(STKEY) || 'null'); if (c && c.q && Date.now() - c.at < 600000) { ST = c; return; } } catch (e) {}
    if (!window.fetch) return;
    fetch(API + '/stats?a=fk', { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.q || typeof j.q !== 'object') return;
      ST = { q: j.q, at: Date.now() };
      try { sessionStorage.setItem(STKEY, JSON.stringify(ST)); } catch (e) {}
    }).catch(function () {});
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
  function lvToggles(list) {
    var on = levelsOn();
    return '<div class="ft-tg fk-lv" role="group" aria-label="레벨">' + LV.map(function (v) {
      var n = IT.filter(function (x) { return x.l === v && (!list || x.t === list); }).length;
      return '<button type="button" class="ft-t" data-lv="' + v + '" aria-pressed="' + (on.indexOf(v) >= 0) + '"' + (n ? '' : ' disabled') + '>' + v + '<small>' + n + '</small></button>';
    }).join('') + '</div><p class="ft-note" id="lv-note">하나 이상 켜 두세요. 켠 레벨의 문장만 나와요.</p>';
  }
  function modesHTML(ty) {
    var all = pool(ty), ms = missed(all);
    return '<div class="ft-modes fk-modes">' +
      '<button type="button" class="ft-mode pri" data-mode="p"' + (all.length ? '' : ' disabled') + '><span class="ic">' + ICON.find + '</span><b>' + Math.min(N_SESSION, all.length) + '문장 진료</b><span>' +
      (ty ? '이 유형의 문장을 골고루' : '자주 틀리는 유형을 더 자주') + '</span></button>' +
      '<button type="button" class="ft-mode" data-mode="w"' + (ms.length ? '' : ' disabled') + '><span class="ic">' + ICON.redo + '</span><b>틀린 문장 다시</b><span>' +
      (ms.length ? '틀린 문장 ' + ms.length + '개' : '틀린 문장이 생기면 열려요') + '</span></button></div>';
  }

  /* ───────── 표지 ───────── */
  function renderCover() {
    document.title = TITLE;
    app.innerHTML =
      '<main id="main" class="cover view" tabindex="-1" aria-labelledby="cover-title">' +
      '<header class="brand"><img src="' + LOGO + '" alt="Sophia Deutsch Akademie 로고">' +
      '<div class="brand-t"><b>Sophia Deutsch Akademie</b><span>소피아 독일어학원</span></div></header>' +
      '<div class="hero"><h1 class="title" id="cover-title"><span class="t1">SODA</span><span class="t2 long">FEHLERKLINIK</span></h1>' +
      '<a class="cta" href="#/liste">진료 시작' + ICON.right + '</a></div>' +
      '<footer class="cover-foot"><span>Innovative Learning Beyond the Traditional</span><span>A1 – C1 · Fehler</span></footer></main>';
  }

  /* ───────── 진료실(목록) ───────── */
  function renderList() {
    document.title = '진료실 · ' + BRAND;
    var on = levelsOn(), all = pool(''), sr = sumRec(IT), td = todayCount();
    var cards = D.types.map(function (t, i) {
      var list = pool(t.k), tot = IT.filter(function (x) { return x.t === t.k; }).length, r = sumRec(list);
      var st = r.seen ? '<span class="ft-st"><b>' + pct(r.c, r.n) + '%</b> · ' + r.seen + ' / ' + list.length + '문장</span>' + accBar(pct(r.ok, list.length))
        : '<span class="ft-st new">' + (list.length ? list.length + '문장 · 아직 풀지 않았어요' : '켠 레벨에는 문장이 없어요') + '</span>';
      return '<li style="--i:' + i + '"><a class="ft-card' + (list.length ? '' : ' is-empty') + '" href="#/t/' + t.k + '">' +
        '<span class="ft-card-h"><span class="ft-card-de" lang="de">' + esc(t.de) + '</span><span class="fk-n">' + tot + '</span></span>' +
        '<b class="ft-card-t">' + esc(t.ko) + '</b><span class="ft-card-s">' + esc(t.sub) + '</span>' + st + '</a></li>';
    }).join('');
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + topBar() +
      '<div class="sec-h"><span class="kicker">FEHLERKLINIK</span><h1>오류 클리닉</h1>' +
      '<p>한국인 학습자가 자주 틀리는 문장을 고쳐요. 틀린 낱말을 눌러 찾고, 그 자리를 바르게 고쳐 쓰면 풀이가 나와요. 유형은 연구에서 한국인이 많이 틀린다고 본 순서로 놓았어요.</p></div>' +
      (sr.n ? '<p class="ft-sum">오늘 <b>' + td + '</b>문장 · 지금까지 <b>' + num(sr.n) + '</b>문장 · 정답률 <b>' + pct(sr.c, sr.n) + '%</b></p>' : '') +
      '<div class="ft-box"><h2 class="ft-box-h">레벨<small>켠 레벨 ' + on.length + '개 · ' + all.length + '문장</small></h2>' + lvToggles('') + '</div>' +
      '<h2 class="ft-sub fk-h2">모든 유형 섞어서</h2>' + modesHTML('') +
      '<section class="ft-grp" aria-labelledby="g-ty"><h2 class="ft-grp-h" id="g-ty">유형별로<small lang="de">Fehlertypen</small></h2><ul class="ft-grid">' + cards + '</ul></section>' +
      '<p class="fk-foot">문장을 처음 푼 결과와 틀리게 고친 말은 이름 없이 모아 「풀어 본 사람 · 틀린 사람」 수와 새 문장을 만드는 데 써요.</p></main>';
  }

  /* ───────── 유형 하나 ───────── */
  function renderType(k) {
    var t = TY[k];
    if (!t) { location.replace('#/liste'); return; }
    stopPlay();
    document.title = t.ko + ' · ' + BRAND;
    var list = pool(k), tot = IT.filter(function (x) { return x.t === k; }), r = sumRec(list);
    var ms = missed(list).sort(function (a, b) { var ra = rec(a.i), rb = rec(b.i); return (ra[2] - rb[2]) || ((ra[1] / ra[0]) - (rb[1] / rb[0])) || (rb[3] - ra[3]); }).slice(0, 6);
    var recHTML = r.seen ? '<div class="ft-box"><h2 class="ft-box-h">내 기록</h2><p class="ft-rec"><span><b>' + pct(r.c, r.n) + '%</b> 정답률</span><span><b>' + r.seen + '</b> / ' + list.length + ' 문장</span>' +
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
      '<div class="ft-box"><h2 class="ft-box-h">레벨<small>이 유형 ' + list.length + '문장</small></h2>' + lvToggles(k) + '</div>' + recHTML + '</main>';
  }
  function lvClick(t) {
    var b = t.closest('[data-lv]');
    if (!b || b.disabled) return false;
    var v = b.getAttribute('data-lv'), on = levelsOn().slice(), i = on.indexOf(v);
    if (i >= 0) {
      if (on.length === 1) { var n = document.getElementById('lv-note'); if (n) { n.classList.remove('warn'); void n.offsetWidth; n.classList.add('warn'); } return true; }
      on.splice(i, 1);
    } else on.push(v);
    setLevels(LV.filter(function (x) { return on.indexOf(x) >= 0; }));
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    var nb = app.querySelector('[data-lv="' + v + '"]'); if (nb) nb.focus();
    return true;
  }

  /* ───────── 풀기 ───────── */
  function startPlay(mode, ty) {
    var list = pool(ty), items;
    if (mode === 'w') items = shuffle(missed(list)).slice(0, N_SESSION);
    else items = pickList(list, N_SESSION, !ty);
    if (!items.length) return;
    P = { mode: mode, ty: ty || '', items: items, k: -1, it: null, n: 0, s: 0, found: 0, wrong: [], t0: Date.now(), done: false };
    document.title = (ty ? TY[ty].ko : '모든 유형') + ' · 진료 · ' + BRAND;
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
    var t = P.ty ? TY[P.ty] : null, label = (t ? t.ko : '모든 유형') + ' · ' + (P.mode === 'w' ? '틀린 문장 다시' : '진료');
    var wrong = P.wrong.map(function (x) {
      var it = x.it;
      return '<li><p class="fk-ml-s" lang="de">' + wrongHTML(it) + '</p><p class="ft-full" lang="de">' + fixedHTML(it, it.f[0]) + '</p>' +
        '<p class="ft-mine">' + (x.hit ? '찾기 맞음' : '찾기 틀림') + ' · 쓴 답 <span lang="de"' + (x.fixOk ? ' class="ok"' : '') + '>' + esc(x.given) + '</span></p>' +
        '<details><summary>풀이</summary><p class="fk-name"><span class="fk-lab">실수</span>' + it.h + '</p><ul class="ft-why"><li>' + it.w + '</li>' +
        (it.r ? '<li class="fk-kr"><span class="fk-lab">왜 헷갈릴까</span>' + it.r + '</li>' : '') + '</ul></details></li>';
    }).join('');
    var ms = missed(pool(P.ty));
    document.title = '결과 · ' + label + ' · ' + BRAND;
    app.innerHTML = '<main id="main" class="page view ft-res" tabindex="-1">' + topBar() +
      '<a class="pill" href="' + (P.ty ? '#/t/' + P.ty : '#/liste') + '">' + ICON.left + (t ? esc(t.ko) : '진료실') + '</a>' +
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
    var m = /^t\/([a-z]{2})$/.exec(h);
    if (m) renderType(m[1]);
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
        if (P.n) finish(); else { var ty0 = P.ty; P = null; if (ty0) renderType(ty0); else renderList(); window.scrollTo(0, 0); }
        return;
      }
      return;
    }
    var ag = t.closest('[data-again]');
    if (ag && P) { var ty = P.ty; P = null; startPlay(ag.getAttribute('data-again'), ty); return; }
    var mo = t.closest('[data-mode]');
    if (mo && !mo.disabled) { var m = /^t\/([a-z]{2})$/.exec(hash()); startPlay(mo.getAttribute('data-mode'), m ? m[1] : ''); return; }
    if (lvClick(t)) return;
    if (t.closest('[data-act="clear"]')) {
      var mm = /^t\/([a-z]{2})$/.exec(hash());
      if (mm && window.confirm(TY[mm[1]].ko + ' 유형의 기록(정답률 · 다시 볼 문장)을 모두 지울까요?')) { clearType(mm[1]); renderType(mm[1]); }
    }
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
    var y = window.scrollY;
    route(true);
    window.scrollTo(0, y);
    return true;
  };
  if (TEST) window.__fk = { cur: function () { return P && P.it; }, stage: function () { return P && P.stage; }, items: IT, setStats: function (q) { ST = { q: q, at: Date.now() }; } };
  loadStats();
  route(false);
})();
