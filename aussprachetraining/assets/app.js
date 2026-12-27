/* SODA AUSSPRACHETRAINING(발음 훈련) · 화면 — Sophia Deutsch Akademie
   자료는 ../data/laute.js(소리 23가지)와 texte.js(레벨별 글), 입 안 그림은 mund.js, 녹음과 소리 계산은 ton.js, 로그인한 사람은 wer.js, 모양은 aus.css.
   화면     표지 → 레벨 선택 → 알파벳 발음(소리 목록 → 소리 하나: 1 소리 알기 → 2 듣고 구별하기 → 3 따라 말하기 → 4 문장 말하기)
                       → A1 … C1(글 목록 → 글 하나: 1 듣기 → 2 한 문장씩 말하기 → 3 이어서 읽기). 다시 말할 것 모아서 하기 · 내 기록 · 공부하는 법
   주소     #/  #/levels  #/laute  #/<소리 id>  #/<소리 id>/2 · 3 · 4  #/a1  #/a1-1  #/a1-1/2 · 3  #/wieder  #/record  #/guide
   저장     soda-aussprache-v1  { v: 1,
              u: { <소리 id>: { a: 1단계를 본 때, h: { s 맞힌 수, t 문제 수, ts } (가장 잘한 것),
                                w: { <낱말 번호>: [마지막 점수, 가장 높은 점수, 때, 스스로 확인 1 비슷함 · 0 다시, 연습한 소리의 점수] }, s: { <문장 번호>: 같은 꼴 } },
                   <글 id>: { a, s: { <문장 번호>: 같은 꼴 }, r: 이어서 읽기 [마지막 점수, 가장 높은 점수, 때, 스스로 확인, 매끄러움, 읽은 시간(초)] } },
              log: [ { t, u, k: 'h' · 'w' · 's' · 'r'(이어서 읽기), n 문제 · 말한 수, s 맞힌 수 · 평균 점수(채점하지 않았으면 0), sec } ] }     최근 300개
            soda-aussprache:set { v: 목소리 'f' · 'm', slow: 1 천천히, ok: 0 이면 발음 점수를 받지 않음, ko: 1 글의 뜻 보기, rest: 1 쉬는 곳 보기 }
            soda-aussprache:zeit(sessionStorage) 오늘 말하기를 연습한 시간 가운데 서버에 아직 알리지 않은 것. 아래 「하루 연습 시간」
            소리 · 글의 id 와 낱말 · 문장의 차례(번호)를 바꾸면 기록이 다른 것을 가리킵니다. 더할 때는 끝에 더합니다
   채점     녹음을 채점 서버(tools/counter-worker/aus.js)에 보내 점수를 받습니다. 로그인한 회원과 학습 포탈 학생만 받고, 그 밖에는 모범 발음과 번갈아 들으며 스스로 확인합니다
            누가 무엇을 채점받았는지 선생님이 접속 통계 페이지에서 볼 수 있게, 녹음과 함께 소리 · 글의 id 와 종류를, 점수가 나오면 그 점수를 알립니다(tell)
   하루 30분  로그인한 사람은 말하기를 하루 30분까지 연습합니다(zFull). 다 쓰면 마이크 자리에 안내가 나옵니다(zBox)
   마이크    말하기 단계를 열면 허용 창이 먼저 뜹니다(askMic). 막혀 있으면 마이크 단추 자리에 푸는 방법이 나옵니다(micNo)
   점검     ?autest=1 이면 window.__aus 로 안을 볼 수 있습니다 */
(function () {
  'use strict';
  var W = window, D = document, T = W.AusTon, M = W.AusMund, K = W.AusWer, DATA = W.AUS_DATA, TX = W.AUS_TEXTE, app = D.getElementById('app');
  if (!T || !K || !DATA || !TX || !app) return;
  var TEST = /[?&]autest=1(&|$)/.test(location.search);
  var APP = 'SODA Aussprachetraining', KEY = 'soda-aussprache-v1', SKEY = 'soda-aussprache:set', AUDIO_V = '1';
  var SRV = 'https://soda-counter.windschlaf.workers.dev/aus/';
  var SUBMIT_URL = 'https://script.google.com/macros/s/AKfycbxMAWjrhVgLqgKBYa3tZBIxbfnQ7Y1DYzmKO9fOonJbSdHE6_g1TDEXeykziZo1ujTt7g/exec';
  var GOOD = 80, NEAR = 60, ROUND = 10, MAXLOG = 300;
  var UNITS = DATA.units, U = {}, STEP = { 1: ['소리 알기', '소리'], 2: ['듣고 구별하기', '듣기'], 3: ['따라 말하기', '낱말'], 4: ['문장 말하기', '문장'] };
  UNITS.forEach(function (u, i) { u.no = i; U[u.id] = u; u.steps = u.w.length ? [1, 2, 3, 4] : [1, 2, 4]; });
  /* 레벨별 글도 소리와 같은 꼴로 만들어 함께 씀. txt 글이라는 표시, lv 레벨 id, ws 글의 낱말 전부, so 문장마다 첫 낱말의 차례 */
  var LV = TX.levels, TEXTS = TX.texte, TSTEP = { 1: ['듣기', '듣기'], 2: ['한 문장씩 말하기', '문장'], 3: ['이어서 읽기', '문단'] };
  TEXTS.forEach(function (u, i) {
    u.no = i; u.txt = true; u.lv = u.id.slice(0, 2); u.w = []; u.steps = [1, 2, 3]; u.ws = []; u.so = []; u.how = u.tip;
    u.s.forEach(function (x) { u.so.push(u.ws.length); u.ws = u.ws.concat(x[0].split(' ')); });
    U[u.id] = u;
  });
  var ALL = UNITS.concat(TEXTS), ZEIT = T.zeit(W.AUS_ZEIT);      /* ZEIT: 문단 음성의 낱말마다의 때와 쉬는 자리(data/zeit.js) */
  function step(u, k) { return (u.txt ? TSTEP : STEP)[k]; }
  function nameOf(u) { return (u.txt ? u.lv.toUpperCase() + ' ' : '') + u.t; }
  function listOf(u) { return u.txt ? ['#/' + u.lv, u.lv.toUpperCase() + ' 글 목록'] : ['#/laute', '소리 목록']; }

  /* ───────── 저장소 ───────── */
  var mem = {};
  function rd(k) { var s = null; try { s = W.localStorage.getItem(k); } catch (e) { s = mem[k] || null; } if (!s) return null; try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } }
  function wr(k, o) { var s = JSON.stringify(o); mem[k] = s; try { W.localStorage.setItem(k, s); } catch (e) {} }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  var S = null;
  function load() { S = obj(rd(KEY)); S.v = 1; S.u = obj(S.u); if (!Array.isArray(S.log)) S.log = []; }
  function save() { wr(KEY, S); }
  /* 쓰기 바로 앞에서 다시 읽어(다른 창 · 다른 기기에서 바뀌었을 수 있음) 고치고 저장 */
  function put(fn) { load(); fn(S); save(); }
  function un(id) { return obj(S.u[id]); }
  function unW(id) { var x = S.u[id] = obj(S.u[id]); return x; }
  function pref() { return obj(rd(SKEY)); }
  function setPref(k, v) { var o = pref(); if (v === undefined) delete o[k]; else o[k] = v; wr(SKEY, o); }
  load();

  /* ───────── 글 · 그림 조각 ───────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* 설명 글: {…} 는 독일어 글자. 「b · d · g」처럼 짧은 글자를 늘어놓은 곳은 줄이 바뀌며 갈라지지 않게 붙임 */
  var KURZ = /(^|[\s(「])(\{?-?[A-Za-zÄÖÜäöüßㄱ-ㅎ]{1,5}-?\}?)((?: · \{?-?[A-Za-zÄÖÜäöüßㄱ-ㅎ]{1,5}-?\}?)+)/g;
  function txt(s) {
    return esc(String(s).replace(KURZ, function (m) { return m.replace(/ · /g, '\u00a0·\u00a0'); })).replace(/\{([^}]*)\}/g, '<b class="dl" lang="de">$1</b>');
  }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function dstr(t) { var d = new Date(t); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); }
  function svg(p, w) { return '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var IC = {
    left: svg('<path d="M12.5 4.5 7 10l5.5 5.5"/>'), right: svg('<path d="M7.5 4.5 13 10l-5.5 5.5"/>'), go: svg('<path d="M4 10h12M11 5l5 5-5 5"/>'),
    ok: svg('<path d="M4.5 10.5 8.5 14.5 15.5 6"/>'), no: svg('<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>'), redo: svg('<path d="M15.5 8A6 6 0 1 0 16 12"/><path d="M16 4v4h-4"/>'),
    say: svg('<path d="M4 8v4h2.8L10.5 15V5L6.8 8z"/><path d="M13.2 7.6a3.4 3.4 0 0 1 0 4.8M15.3 5.6a6.2 6.2 0 0 1 0 8.8"/>'),
    mic: svg('<rect x="7.4" y="2.5" width="5.2" height="9.5" rx="2.6"/><path d="M4.6 9.6a5.4 5.4 0 0 0 10.8 0M10 15v2.6M7.4 17.6h5.2"/>', 1.7),
    stop: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><rect x="5.5" y="5.5" width="9" height="9" rx="1.8"/></svg>',
    swap: svg('<path d="M4 7h11M12 4l3 3-3 3M16 13H5M8 10l-3 3 3 3"/>', 1.8), chart: svg('<path d="M4 16.5V9.5M10 16.5V4.5M16 16.500v-4"/>'),
    book: svg('<path d="M3.5 4.5h4.500a2 2 0 0 1 2 2v9a1.500 1.500 0 0 0-1.500-1.500h-5zM16.500 4.500H12a2 2 0 0 0-2 2v9a1.500 1.500 0 0 1 1.500-1.500h5z"/>', 1.8),
    lock: svg('<rect x="4.5" y="9" width="11" height="8" rx="2"/><path d="M7 9V6.500a3 3 0 0 1 6 0V9"/>', 1.8),
    mail: svg('<rect x="2.5" y="4.5" width="15" height="11" rx="2"/><path d="m3 5.5 7 5.5 7-5.5"/>', 1.8)
  };
  function title(t) { D.title = t + ' | ' + APP; }
  function de(s) { return '<span lang="de">' + esc(s) + '</span>'; }
  /* 낱말 표기 → 연습하는 글자에 밑줄 */
  function mark(w) { return T.segs(w).map(function (s) { return s.z ? '<u class="z">' + esc(s.t) + '</u>' : esc(s.t); }).join(''); }
  function big(u) { var n = u.zg.length; return '<span class="zg' + (n > 6 ? ' xs' : n > 3 ? ' sm' : '') + '" lang="de" aria-hidden="true">' + esc(u.zg) + '</span>'; }
  function avg(a) { return a.length ? Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length) : 0; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function level(n) { return n < 0 ? 'nn' : n >= GOOD ? 'ok' : n >= NEAR ? 'mid' : 'no'; }      /* -1: 채점 서버가 재지 못하는 자리(색 없음) */
  /* 한마디 평: 낱말 전체와 연습하는 소리 가운데 낮은 쪽을 따름 */
  function verdict(n, z) {
    var low = z === undefined ? n : Math.min(n, z);
    return '<p class="vd ' + level(low) + '">' + (low >= GOOD ? '좋아요' : z !== undefined && n >= GOOD ? '연습하는 소리만 다시 해 보세요' : low >= NEAR ? '거의 됐어요' : '다시 해 볼까요?') + '</p>';
  }

  /* ───────── 진행 ───────── */
  function items(u, k) { return k === 'w' ? u.w : u.s; }
  function entries(id, k) { var x = obj(un(id)[k]); return Object.keys(x).map(function (i) { return x[i]; }).filter(Array.isArray); }
  function stepDone(u, n) {
    var x = un(u.id), k;
    if (n === 1) return !!x.a;
    if (u.txt) return n === 2 ? entries(u.id, 's').length >= u.s.length : Array.isArray(x.r);
    if (n === 2) return !!(x.h && x.h.t);
    k = n === 3 ? 'w' : 's';
    return entries(u.id, k).length >= items(u, k).length;
  }
  function doneSteps(u) { return u.steps.filter(function (n) { return stepDone(u, n); }).length; }
  function nextStep(u) { if (u.txt && stepDone(u, 3)) return 0; for (var i = 0; i < u.steps.length; i++) if (!stepDone(u, u.steps[i])) return u.steps[i]; return 0; }
  /* 다시 말할 것: 마지막 점수가 낮거나(전체 80 미만, 연습하는 소리 60 미만) 스스로 「다시」를 고른 것 */
  function weak(e) { return !!e && (e[0] === null || e[0] === undefined ? e[3] === 0 : e[0] < GOOD || (typeof e[4] === 'number' && e[4] < NEAR)); }
  /* 다시 말할 것 옆에 적을 것: [글, 색]. 낱말 전체와 연습하는 소리 가운데 낮은 점수, 멜로디는 끝의 방향이 달랐다는 표시 */
  function shown(id, e) {
    if (id === 'melodie' && e[4] === 0) return ['끝 높낮이', 'no'];
    if (typeof e[0] !== 'number') return ['다시', 'mid'];
    var n = typeof e[4] === 'number' ? Math.min(e[0], e[4]) : e[0];
    return [n + '점', level(n)];
  }
  function weakList() {
    var out = [];
    ALL.forEach(function (u) { ['w', 's'].forEach(function (k) { var x = obj(un(u.id)[k]); items(u, k).forEach(function (it, i) { if (weak(x[i])) out.push({ u: u, k: k, i: i, t: x[i][2] || 0 }); }); }); });
    return out.sort(function (a, b) { return a.t - b.t; });
  }
  function scores(id) { return entries(id, 'w').concat(entries(id, 's')).map(function (e) { return e[0]; }).filter(function (n) { return typeof n === 'number'; }); }

  /* ───────── 듣기 ───────── */
  var au = new Audio(), auN = 0;
  au.preload = 'auto';
  /* t: 낱말이나 문장의 글, 또는 글의 문장 't/a1-1-1' */
  function src(t, v) { return 'audio/' + (/^t\//.test(t) ? t : T.slug(t)) + '-' + v + '.mp3?v=' + AUDIO_V; }
  function unmark() { D.querySelectorAll('.cur,.now').forEach(function (b) { b.classList.remove('cur', 'now'); }); }
  function hush() { auN++; try { au.pause(); } catch (e) {} D.querySelectorAll('.on-air').forEach(function (b) { b.classList.remove('on-air'); }); unmark(); }
  /* list: 주소들을 차례로(나중에 정해질 주소는 Promise 로). gap: 사이의 조용한 시간(1000분의 1초). on(i): i 번째 소리가 시작될 때 */
  function play(list, el, rate, gap, on) {
    hush();
    var my = auN, i = 0;
    if (el) el.classList.add('on-air');
    return new Promise(function (res) {
      function end() { if (el) el.classList.remove('on-air'); if (my === auN) unmark(); res(my === auN); }
      function next() {
        if (my !== auN) { res(false); return; }
        if (i >= list.length) { end(); return; }
        var s = list[i++];
        if (s && s.then) s.then(start, end); else start(s);
      }
      function start(s) {
        if (my !== auN) { res(false); return; }
        if (!s) { next(); return; }
        if (on) on(i - 1);
        au.src = s; au.defaultPlaybackRate = au.playbackRate = rate || 1;
        au.onended = function () { setTimeout(next, i < list.length ? (gap === undefined ? 350 : gap) : 0); };
        au.onerror = function () { if (my === auN) { toast('소리를 불러오지 못했어요. 인터넷 연결을 확인해 주세요.'); end(); } };
        var p = au.play(); if (p && p.catch) p.catch(function () { if (my === auN) end(); });
      }
      next();
    });
  }
  function voice() { return pref().v === 'm' ? 'm' : 'f'; }
  function rate() { return pref().slow ? .75 : 1; }
  var warm = {};
  function preload(t, v) { var s = src(t, v), a; if (warm[s]) return; warm[s] = 1; try { a = new Audio(); a.preload = 'auto'; a.src = s; warm[s] = a; } catch (e) {} }
  /* 지금 나는 소리의 낱말에 표시. at: 낱말마다의 시작 초와 끝(마지막 낱말의 끝), els: 낱말 칸들(없는 낱말은 null) */
  var foN = 0;
  function follow(at, els) {
    var id = ++foN, my = auN, last = null;
    (function look() {
      if (id !== foN || my !== auN) return;
      var t = au.currentTime, i = 0, e;
      while (i < els.length - 1 && !(t < at[i + 1])) i++;
      e = t >= at[0] - .05 && !au.ended ? els[i] : null;
      if (e !== last) { if (last) last.classList.remove('now'); if (e) e.classList.add('now'); last = e; }
      W.requestAnimationFrame(look);
    })();
  }
  /* 소리의 한 부분을 잘라 들려줄 주소로(앞뒤에 조금 남기고, 끊기는 소리가 나지 않게 처음과 끝을 줄임). 화면을 떠날 때 버림 */
  var CLIPS = [];
  function clip(x, a, b) {
    var i = Math.max(0, Math.round((a - .03) * T.SR)), y = x.slice(i, Math.min(x.length, Math.round((b + .05) * T.SR))), n = Math.min(160, y.length >> 1), k, u;
    for (k = 0; k < n; k++) { y[k] *= k / n; y[y.length - 1 - k] *= k / n; }
    u = URL.createObjectURL(new Blob([T.wav(y, T.SR)], { type: 'audio/wav' })); CLIPS.push(u);
    return u;
  }
  function unclip() { CLIPS.forEach(function (u) { URL.revokeObjectURL(u); }); CLIPS = []; }
  /* 낱말 하나를 내 소리와 모범 발음으로 차례로. x · a · b: 내 소리와 그 안의 자리(없으면 모범 발음만), key: 문장의 음성, i: 그 문장의 몇째 낱말 */
  function sayWord(el, x, a, b, key, i) {
    var v = voice(), z = ZEIT[key] && ZEIT[key][v], l = [];
    if (x && b > a) l.push(clip(x, a, b));
    if (z) l.push(modelX(key, v).then(function (y) { return clip(y, z[i] / 100, z[i + 1] / 100); }, function () { return ''; }));
    play(l, el, 1, 250);
  }
  var MX = {};
  function modelX(key, v) { var s = src(key, v); return MX[s] || (MX[s] = T.file(s).catch(function (e) { delete MX[s]; throw e; })); }

  /* ───────── 알림 · 창 ───────── */
  var toastEl = null, toastT = 0, sheet = null, sheetFrom = null;
  function toast(m) {
    if (!toastEl) { toastEl = D.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); }
    toastEl.textContent = m; D.body.appendChild(toastEl); clearTimeout(toastT);
    toastT = setTimeout(function () { if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl); }, 3200);
  }
  function openSheet(html, cls) {
    closeSheet(true);
    sheetFrom = D.activeElement;
    sheet = D.createElement('div'); sheet.className = 'shb'; sheet.setAttribute('data-act', 'close');
    sheet.innerHTML = '<div class="shi' + (cls ? ' ' + cls : '') + '" role="dialog" aria-modal="true" aria-labelledby="sh-h" tabindex="-1">' + html + '</div>';
    D.body.appendChild(sheet); D.documentElement.classList.add('au-lock');
    try { sheet.firstChild.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeSheet(mute) {
    if (!sheet) return;
    sheet.parentNode.removeChild(sheet); sheet = null; D.documentElement.classList.remove('au-lock');
    if (!mute && sheetFrom && D.body.contains(sheetFrom)) try { sheetFrom.focus({ preventScroll: true }); } catch (e) {}
    sheetFrom = null;
  }

  /* ───────── 화면 바꾸기 ───────── */
  var P = null, Q = null, H = null, L = null, R = null, view = null, seen = 0;   /* P 말하기, Q 듣기 문제, H 글 듣기, L 이어서 읽기, R 녹음 중인 것, view 지금 주소 */
  var ONLY = null;      /* 「이 문장만 연습하기」로 고른 것: 다음에 열리는 말하기 화면이 씀 */
  function parse(h) {
    var p = String(h || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!p.length) return { v: 'cover' };
    if (/^(levels|laute|record|guide|wieder)$/.test(p[0])) return { v: p[0] };
    for (var i = 0; i < LV.length; i++) if (LV[i][0] === p[0]) return { v: 'level', l: LV[i] };
    if (Object.prototype.hasOwnProperty.call(U, p[0])) { var n = +p[1] || 1; return { v: 'unit', u: U[p[0]], n: U[p[0]].steps.indexOf(n) >= 0 ? n : 1 }; }
    return { v: 'cover' };
  }
  function top() { return '<header class="top"><a class="top-brand" href="#/"><img src="../assets/logo.png" alt=""><div><b>SODA AUSSPRACHE</b><span>Sophia Deutsch Akademie</span></div></a></header>'; }
  function back(h, t) { return '<a class="pill bk" href="' + h + '">' + IC.left + esc(t) + '</a>'; }
  function page(html, cls) { app.innerHTML = '<div class="page' + (cls ? ' ' + cls : '') + '">' + top() + '<main tabindex="-1">' + html + '</main></div>'; }
  function leave() { if (P || L) zSend(); hush(); if (R) { R.kill(); R = null; } endLog(); if (L) stopRead(); P = null; Q = null; H = null; L = null; unclip(); }
  function route(keep) {
    var y = keep ? W.pageYOffset || 0 : 0;
    leave(); closeSheet(true);
    D.documentElement.classList.remove('au-hash');
    view = parse(location.hash);
    ({ cover: vCover, levels: vLevels, laute: vLaute, level: vLevel, unit: vUnit, wieder: vWieder, record: vRecord, guide: vGuide })[view.v](view);
    W.scrollTo(0, y);
    if (seen++ && !keep) { var m = app.querySelector('main'); if (m) try { m.focus({ preventScroll: true }); } catch (e) {} }
  }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }

  /* ── 표지(같은 글이 index.html 에도 있음) ── */
  var COVER = app.innerHTML;
  function vCover() { title('독일어 발음 훈련'); if (!app.querySelector('.cover')) app.innerHTML = COVER; seenIn(); }
  /* 로그인했으면 표지의 회원 가입 버튼을 숨김 */
  function seenIn() { D.documentElement.classList.toggle('au-in', K.on()); }

  /* ── 레벨 선택 ── */
  function vLevels() {
    title('독일어 발음 훈련');
    load();
    var w = weakList().length, l = S.log[S.log.length - 1], u = l && U[l.u], n = u && nextStep(u), h;
    if (u && !n) { var a = u.txt ? TEXTS : UNITS, i = u.no + 1; while (i < a.length && !nextStep(a[i])) i++; u = a[i]; n = u && nextStep(u); }
    function card(href, code, de, ko, desc, done) {
      return '<li><a class="lv" href="' + href + '"><span class="lv-code">' + code + '</span><div><div class="lv-de" lang="de">' + esc(de) + '</div><div class="lv-ko">' + esc(ko) + '</div><p class="lv-desc">' + esc(desc) + '</p></div>' +
        '<div class="lv-side">' + (done ? '<span class="lv-done">' + done + '</span>' : '') + '<span class="arrow">' + IC.right + '</span></div></a></li>';
    }
    h = back('#/', '표지') + '<div class="hh"><span class="kicker" lang="de">STUFE</span><h1>레벨 선택</h1><p>소리를 하나씩 익힌 다음, 내 레벨의 글을 소리 내어 읽어요.</p></div>';
    if (w) h += '<a class="due" href="#/wieder"><span class="tx"><small>다시 말해 볼 것</small><b>' + w + '개</b></span><i>' + IC.go + '</i></a>';
    if (u) h += '<a class="lst" href="#/' + u.id + (n > 1 ? '/' + n : '') + '"><span class="tx"><small>이어서 하기</small><b>' + esc(nameOf(u)) + ' · ' + step(u, n)[0] + '</b></span>' + IC.right + '</a>';
    i = UNITS.filter(function (x) { return !nextStep(x); }).length;
    h += '<ul class="levels">' + card('#/laute', 'ABC', 'Laute des Deutschen', '알파벳 발음', '모음과 자음부터 강세와 억양까지', i ? '마친 소리 ' + i + '개' : '') + LV.map(function (x) {
      var k = TEXTS.filter(function (t) { return t.lv === x[0] && !nextStep(t); }).length;
      return card('#/' + x[0], x[1], x[2], x[3], x[4], k ? '읽은 글 ' + k + '개' : '');
    }).join('') + '</ul>';
    page(h + '<div class="ln2"><a class="pill" href="#/guide">' + IC.book + '공부하는 법</a><a class="pill" href="#/record">' + IC.chart + '내 기록</a></div>');
  }
  /* 목록의 한 줄. t: 왼쪽 칸, sc: 점수(없으면 빈 글자) */
  function dots(u) { return '<span class="dts" aria-hidden="true">' + u.steps.map(function (n) { return '<i' + (stepDone(u, n) ? ' class="on"' : '') + '></i>'; }).join('') + '</span>'; }
  function row(u, t, sc) {
    return '<li><a href="#/' + u.id + '" aria-label="' + esc(u.t) + ', ' + u.steps.length + '단계 가운데 ' + doneSteps(u) + '단계 마침">' + t + '<span class="tx"><b>' + esc(u.t) + '</b><small lang="de">' + esc(u.de) + '</small></span><span class="st">' + (sc !== '' ? '<em>' + sc + '점</em>' : '') + dots(u) + '</span></a></li>';
  }
  /* ── 알파벳 발음: 소리 목록 ── */
  function vLaute() {
    title('알파벳 발음');
    load();
    page(back('#/levels', '레벨') + '<div class="hh"><h1>알파벳 발음</h1><p>연습할 소리를 고르세요. 처음이라면 위에서부터 차례대로 하면 돼요.</p></div>' + DATA.groups.map(function (g) {
      return '<section><h2 class="h2">' + esc(g[1]) + ' <small lang="de">' + esc(g[2]) + '</small></h2><ul class="us">' + UNITS.filter(function (u) { return u.g === g[0]; }).map(function (u) { var sc = scores(u.id); return row(u, big(u), sc.length ? avg(sc) : ''); }).join('') + '</ul></section>';
    }).join(''));
  }
  /* ── 한 레벨의 글 목록 ── */
  function vLevel(r) {
    var l = r.l;
    title(l[1] + ' 문단 읽기');
    load();
    page(back('#/levels', '레벨') + '<div class="hh lh"><span class="lv-code">' + l[1] + '</span><div><span class="kicker" lang="de">' + esc(l[2].toUpperCase()) + '</span><h1>' + esc(l[3]) + '</h1></div></div><p class="ld">' + esc(l[4]) + '</p><ul class="us">' + TEXTS.filter(function (u) { return u.lv === l[0]; }).map(function (u, i) {
      var x = un(u.id).r; return row(u, '<span class="zg" aria-hidden="true">' + (i + 1) + '</span>', x && typeof x[0] === 'number' ? x[0] : '');
    }).join('') + '</ul>');
  }

  /* ── 소리 하나 · 글 하나 ── */
  function vUnit(r) {
    var u = r.u, n = r.n, up = listOf(u);
    title(nameOf(u) + (n > 1 ? ' ' + step(u, n)[0] : ''));
    /* 2 · 3 · 4단계는 연습 칸이 한눈에 들어오게 이름을 한 줄로 */
    page('<div class="uh">' + (n > 1 ? '<div class="us1"><a class="ib" href="' + up[0] + '" aria-label="' + up[1] + '으로">' + IC.left + '</a><h1>' + esc(u.t) + '</h1><span lang="de">' + esc(u.de) + '</span></div>'
      : back(up[0], up[1]) + '<div class="ut">' + (u.txt ? '<span class="zg" aria-hidden="true">' + u.lv.toUpperCase() + '</span>' : big(u)) + '<div><h1>' + esc(u.t) + '</h1><p><span lang="de">' + esc(u.de) + '</span>' + (u.ipa || []).map(function (x) { return '<span class="ipa">' + (/[↘↗ˈ]/.test(x) ? esc(x) : '[' + esc(x) + ']') + '</span>'; }).join('') + '</p></div></div>') +
      '<nav class="sg n' + u.steps.length + '" aria-label="단계">' + u.steps.map(function (k, i) {
        return '<a href="#/' + u.id + (k > 1 ? '/' + k : '') + '"' + (k === n ? ' aria-current="step"' : '') + (stepDone(u, k) ? ' class="dn"' : '') + '><i>' + (stepDone(u, k) ? IC.ok : i + 1) + '</i>' + step(u, k)[1] + '</a>';
      }).join('') + '</nav></div><div id="bd"></div>', 'un');
    if (u.txt) { if (n === 1) textHear(u); else if (n === 2) { if (ONLY && ONLY[0].u === u) openSay({ u: u, k: 's', list: ONLY, i: 0 }); else startSay(u, 's'); } else startRead(u); ONLY = null; }
    else if (n === 1) step1(u);
    else if (n === 2) startQuiz(u);
    else startSay(u, n === 3 ? 'w' : 's');
  }
  function bd() { return D.getElementById('bd'); }
  function ctaTo(u, k) { return '<a class="btn pri" href="#/' + u.id + (k > 1 ? '/' + k : '') + '">' + step(u, k)[0] + IC.go + '</a>'; }
  function after(u, n) { var i = u.steps.indexOf(n); return u.steps[i + 1] || 0; }

  /* 1 소리 알기 */
  function step1(u) {
    var h = '<p class="sum">' + txt(u.sum) + '</p>';
    if (u.mund.length) h += '<div class="mds n' + u.mund.length + '">' + u.mund.map(function (m) { return '<figure>' + M.svg(m[0], m[1]) + '<figcaption>' + txt(m[1]) + '</figcaption></figure>'; }).join('') + '</div>';
    h += '<section class="bx"><h2>소리 내는 법</h2><ol>' + u.how.map(function (x) { return '<li>' + txt(x) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="bx dif"><h2>한국어와 다른 점</h2><p>' + txt(u.dif) + '</p></section>' +
      '<section class="bx"><h2>' + (u.g === 's' ? '어디에서' : u.id === 'akzent' ? '강세의 자리' : '글자와 소리') + '</h2><p class="note">낱말을 누르면 소리가 나요.</p><dl class="rl">' + u.rule.map(function (x) {
        return '<div><dt>' + txt(x[0]) + '</dt>' + (x[1].length ? '<dd>' + x[1].map(function (w) { return '<button type="button" class="wd" data-say="' + esc(T.plain(w)) + '"><span lang="de">' + mark(w) + '</span>' + IC.say + '</button>'; }).join('') + '</dd>' : '') + '</div>';
      }).join('') + '</dl></section>' +
      '<div class="actions">' + ctaTo(u, 2) + '</div>';
    bd().innerHTML = h;
    put(function () { var x = unW(u.id); if (!x.a) x.a = Date.now(); });
  }

  /* ───────── 2 듣고 구별하기 ───────── */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function startQuiz(u, only) {
    var kind = u.q || 'wahl', all = u.p.map(function (p, i) { return i; });
    var pick = only || shuffle(all).slice(0, ROUND);
    Q = { u: u, kind: kind, i: 0, t0: Date.now(), qs: pick.map(function (i) {
      var p = u.p[i], q = { p: p, pi: i, v: rnd(2) ? 'f' : 'm', a: null };
      if (kind === 'wahl' || kind === 'melodie') { q.right = rnd(2); q.say = T.plain(p[q.right * 2]); }
      else if (kind === 'silben') { q.right = p[2] - 1; q.say = T.plain(p[0]); }
      else { q.right = p[2]; q.say = p[0].replace(/-/g, ''); }
      return q;
    }), only: !!only };
    drawQuiz(true);
  }
  function quizOpts(q) {
    var p = q.p, k = Q.kind;
    if (k === 'wahl') return [0, 1].map(function (i) { return '<b lang="de">' + mark(p[i * 2]) + '</b><small>' + esc(p[i * 2 + 1]) + '</small>'; });
    if (k === 'melodie') return ['<b>말하는 문장</b><small>끝이 내려가요 ↘</small>', '<b>묻는 문장</b><small>끝이 올라가요 ↗</small>'];
    if (k === 'silben') return [1, 2, 3, 4].map(function (n) { return '<b>' + n + '음절</b>'; });
    return p[0].split('-').map(function (s) { return '<b lang="de">' + esc(s) + '</b>'; });
  }
  function playQ(el) { var q = Q.qs[Q.i]; return play([src(q.say, q.v)], el || D.getElementById('pl'), rate()); }
  function drawQuiz(auto) {
    var u = Q.u, q = Q.qs[Q.i], n = Q.qs.length, k = Q.kind, o, h, done;
    if (!q) { endQuiz(); return; }
    done = q.a !== null; o = quizOpts(q);
    h = '<div class="qz"><div class="pg"><span><b>' + (Q.i + 1) + '</b> / ' + n + '</span><i><u style="width:' + ((Q.i + (done ? 1 : 0)) / n * 100) + '%"></u></i></div>' +
      '<p class="qq">' + esc(u.qt || '어느 낱말일까요?') + '</p>' +
      (k === 'silben' ? '<p class="qw" lang="de">' + esc(T.plain(q.p[0])) + '</p>' : k === 'melodie' ? '<p class="qw s" lang="de">' + esc(q.p[0].replace(/[.?!]$/, '')) + '</p>' : k === 'akzent' ? '<p class="qw" lang="de">' + esc(q.say) + '</p>' : '') +
      (k === 'silben' || k === 'akzent' ? '<p class="qk">' + esc(q.p[1]) + '</p>' : '') +
      '<button type="button" class="pl" id="pl" data-act="playq">' + IC.say + '<span>다시 듣기</span></button>' +
      '<div class="op ' + k + ' n' + o.length + '">' + o.map(function (x, i) {
        var c = done ? (i === q.right ? ' ok' : i === q.a ? ' no' : ' dim') : '';
        return '<button type="button" class="o' + c + '" data-act="' + (done && k === 'wahl' ? 'hear' : 'pick') + '" data-i="' + i + '"' + (done && k !== 'wahl' ? ' disabled' : '') + '><span>' + x + '</span>' + (done ? (i === q.right ? '<em>' + IC.ok + '</em>' : i === q.a ? '<em>' + IC.no + '</em>' : '') : '') + '</button>';
      }).join('') + '</div><div class="fb" aria-live="polite">' + (done ? quizNote(q) : '') + '</div></div>' +
      '<div class="au-foot q">' + (done ? '<button type="button" class="btn pri" data-act="nextq">' + (Q.i + 1 < n ? '다음' : '결과 보기') + IC.go + '</button>' : '') + '</div>';
    bd().innerHTML = h;
    if (Q.qs[Q.i + 1]) preload(Q.qs[Q.i + 1].say, Q.qs[Q.i + 1].v);
    if (auto) playQ();
  }
  function quizNote(q) {
    var ok = q.a === q.right, k = Q.kind, p = q.p, t = '<b class="' + (ok ? 'ok' : 'no') + '">' + (ok ? '맞았어요' : '다시 들어 보세요') + '</b>';
    if (k === 'wahl') return '<p>' + t + ' <span>두 낱말을 눌러 번갈아 들어 보세요.</span></p>';
    if (k === 'silben') return '<p>' + t + ' <span>모음이 ' + p[2] + '개라 ' + p[2] + '음절이에요.</span></p>';
    if (k === 'akzent') return '<p>' + t + ' <span>강세는 ' + '<b lang="de">' + esc(p[0].split('-')[p[2]]) + '</b>에 있어요.</span></p>';
    return '<p>' + t + ' <span lang="de">' + esc(p[q.right * 2]) + '</span> <span>' + esc(p[q.right * 2 + 1]) + '</span></p>';
  }
  function endQuiz() {
    var u = Q.u, n = Q.qs.length, s = Q.qs.filter(function (q) { return q.a === q.right; }).length, bad = Q.qs.filter(function (q) { return q.a !== q.right; }), nx = after(u, 2), sec = Math.min(1200, Math.round((Date.now() - Q.t0) / 1000)), only = Q.only;
    if (!Q.saved) {
      Q.saved = true;
      put(function () {
        var x = unW(u.id), h = x.h;
        if (!only && (!h || !h.t || s / n >= h.s / h.t)) x.h = { s: s, t: n, ts: Date.now() };
        S.log.push({ t: Date.now(), u: u.id, k: 'h', n: n, s: s, sec: sec }); S.log = S.log.slice(-MAXLOG);
      });
      markSteps(u);
    }
    var rows = Q.kind === 'wahl' ? Q.qs.map(function (q) {
      var ok = q.a === q.right;
      return '<li class="' + (ok ? 'ok' : 'no') + '"><i>' + (ok ? IC.ok : IC.no) + '</i>' + [0, 1].map(function (i) { return '<button type="button" class="wd" data-say="' + esc(T.plain(q.p[i * 2])) + '"><span lang="de">' + mark(q.p[i * 2]) + '</span>' + IC.say + '</button>'; }).join('') + '</li>';
    }).join('') : bad.map(function (q) { return '<li class="no"><i>' + IC.no + '</i><button type="button" class="wd" data-say="' + esc(q.say) + '"><span lang="de">' + esc(q.say) + '</span>' + IC.say + '</button></li>'; }).join('');
    bd().innerHTML = '<div class="end"><h2 tabindex="-1">' + n + '문제 가운데 ' + s + '개 맞혔어요</h2><p>' + (s === n ? '두 소리를 또렷하게 구별하고 있어요.' : s >= n * .7 ? '거의 다 구별해요. 틀린 것만 다시 들어 보세요.' : '아직 비슷하게 들릴 수 있어요. 아래에서 번갈아 들어 본 다음 다시 해 보세요.') + '</p>' +
      (rows ? '<ul class="prs">' + rows + '</ul>' : '') + '<div class="actions">' + (nx ? ctaTo(u, nx) : '') + (bad.length ? '<button type="button" class="btn sec" data-act="badq">' + IC.redo + '틀린 것만 다시</button>' : '<button type="button" class="btn sec" data-act="againq">' + IC.redo + '한 번 더</button>') + '</div></div>';
    focusEnd();
  }
  function focusEnd() { var h = bd().querySelector('.end h2'); if (h) { W.scrollTo(0, 0); try { h.focus({ preventScroll: true }); } catch (e) {} } }
  /* 위쪽 단계 줄의 끝낸 표시만 새로 */
  function markSteps(u) {
    D.querySelectorAll('.sg a').forEach(function (a, i) { var k = u.steps[i], d = stepDone(u, k); a.classList.toggle('dn', d); a.querySelector('i').innerHTML = d ? IC.ok : i + 1; });
  }

  /* ───────── 3 · 4 말하기 ─────────
     글의 「한 문장씩 말하기」도 같은 화면입니다.
     P { u 소리 · 글(모아서 하면 null), k, list: [{ u, k, i, seg 낱말 표기, de, ko, keys, au 음성의 이름 }], i, st: 'idle' · 'ask' · 'rec' · 'send' · 'res', res, x 내 소리(글의 문장만), model 모범 발음의 모양 } */
  var srv = { on: null, at: 0, why: '' };   /* 채점할 수 있는지(열 때 한 번 물어봄) */
  function askSrv() {
    if (srv.on !== null && Date.now() - srv.at < 600000) return Promise.resolve(srv.on);
    return new Promise(function (res) {
      var over = false, tm = setTimeout(function () { end(false); }, 6000);
      function end(on) { if (over) return; over = true; clearTimeout(tm); srv.on = on; srv.at = Date.now(); res(on); }
      try { W.fetch(SRV + 'state', { credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (j) { end(!!(j && j.on)); }, function () { end(false); }); } catch (e) { end(false); }
    });
  }
  /* ───────── 하루 연습 시간(2026.12.27 선생님 결정: 한 회원이 하루 30분까지) ─────────
     말하기 화면(소리의 3 · 4단계, 글의 2 · 3단계, 다시 말해 볼 것)에 있던 시간만 재고, 듣기와 소리 설명은 세지 않습니다.
     마이크 허용이나 채점을 기다리는 시간, 1분 넘게 아무것도 하지 않은 시간, 다른 창을 보던 시간도 세지 않습니다. 새벽 4시에 새로 시작합니다.
     사람마다의 합은 서버가 가지고 있어서(tools/counter-worker/aus.js 의 z) 다른 기기에서 연습한 시간도 더해집니다. 채점할 때와 화면을 열고 떠날 때 새로 늘어난 만큼 알립니다.
     Z { d 날, w 누구(wer.js 의 id), s 서버가 알려 준 합, p 알리는 중, n 아직 알리지 않은 것(모두 초), t 이미 한 안내: 1 얼마 남지 않음 · 2 다 씀 } */
  var ZKEY = 'soda-aussprache:zeit', Z = null, zMax = 1800, zAct = 0, zAsk = 0, zPrev = 0, zSaved = 0;
  function zNow() {
    var d = Math.floor((Date.now() + 18000000) / 86400000), w = K.id(), o = null;
    if (Z && Z.d === d && Z.w === w) return Z;
    try { o = JSON.parse(W.sessionStorage.getItem(ZKEY)); } catch (e) {}
    Z = { d: d, w: w, s: 0, p: 0, n: 0, t: 0 }; zAsk = 0;
    if (o && o.d === d && o.w === w) { Z.s = +o.s || 0; Z.n = +o.n || 0; Z.t = +o.t || 0; }
    return Z;
  }
  function zKeep() { zSaved = Date.now(); try { W.sessionStorage.setItem(ZKEY, JSON.stringify({ d: Z.d, w: Z.w, s: Z.s, n: Z.n, t: Z.t })); } catch (e) {} }
  function zSum() { if (!K.on()) return 0; var z = zNow(); return z.s + z.p + z.n; }
  function zFull() { return zSum() >= zMax; }
  function zMin() { return Math.round(zMax / 60); }
  function zText() { return '오늘 말하기 연습 ' + Math.floor(Math.min(zSum(), zMax) / 60) + '분 · 하루 ' + zMin() + '분까지'; }
  /* 얼마 남지 않았을 때와 다 썼을 때 한 번씩 알림(말하는 동안에는 두었다가 끝난 뒤에). 다 썼으면 마이크를 닫음: 말하고 있던 것까지는 하고 채점도 받음 */
  function zTell() {
    var z = zNow(), left = zMax - zSum(), t = left <= 0 ? 2 : left <= 300 ? 1 : 0, o = P || L, el = D.getElementById('zl');
    if (el) el.textContent = zText();
    if (t <= z.t || (o && /^(ask|rec|send)$/.test(o.st))) return;
    z.t = t; zKeep();
    if (!o) return;
    if (t === 2) { if (o.st === 'idle') idle(); else toast('오늘 말하기 연습 ' + zMin() + '분을 다 했어요.'); } else toast('오늘 말하기 연습 시간이 ' + Math.ceil(left / 60) + '분 남았어요.');
  }
  /* 알릴 만큼 꺼냄 → [초, 답을 받았을 때 부를 것]. 답에 z 가 있으면 서버가 더한 것이고, 없으면 돌려놓음 */
  function zTake() {
    var z = zNow(), m = Math.floor(z.n), over = false;
    z.n -= m; z.p += m; zKeep();
    return [m, function (r) {
      if (over) return;
      over = true; z.p -= m;
      if (Array.isArray(r)) { z.s = Math.max(z.s, +r[0] || 0); if (+r[1] > 0) zMax = +r[1]; } else z.n += m;
      if (z === Z) { zKeep(); zTell(); }
    }];
  }
  /* 채점 없이 알리기. all: 새로 늘어난 것이 없어도 물어봄(다른 기기에서 한 시간을 알려고) */
  function zSend(all) {
    if (!K.on() || (!all && zNow().n < 5)) return;
    var o = zTake();
    zAsk = Date.now();
    K.token().then(function (t) {
      if (!t) { o[1](); return null; }
      var f = new FormData();
      f.append('k', t); f.append('z', o[0]);
      return W.fetch(SRV + 'zeit', { method: 'POST', body: f, credentials: 'omit', keepalive: true }).then(function (r) { return r.json(); }).then(function (j) { o[1](j && j.z); });
    }).catch(function () { o[1](); });
  }
  function zOpen() { zAct = Date.now(); if (K.on()) { zNow(); if (Date.now() - zAsk > 300000) zSend(true); } }
  function zBox() { return '<div class="mn" id="zv"><p class="mt">오늘 말하기 연습 ' + zMin() + '분을 다 했어요</p><p class="zv">새벽 4시부터 다시 말할 수 있어요. 듣기와 소리 설명은 지금도 볼 수 있어요.</p><a class="btn sec" href="#/record">내 기록 보기</a></div>'; }
  setInterval(function () {
    var t = Date.now(), dt = Math.min(2, (t - zPrev) / 1000), o = P || L;
    zPrev = t;
    if (!o || !K.on()) return;
    if (D.getElementById('zv')) { if (!zFull()) idle(); return; }      /* 안내가 나와 있는데 새벽 4시가 지났으면 마이크를 다시 엶 */
    if (D.visibilityState === 'hidden' || !/^(idle|rec|res)$/.test(o.st)) return;
    if (R || !au.paused) zAct = t;
    if (zFull()) { zTell(); return; }
    if (t - zAct > 60000) return;
    zNow().n += dt;
    if (t - zSaved > 5000) zKeep();
    zTell();
  }, 1000);
  ['pointerdown', 'keydown', 'scroll', 'touchmove'].forEach(function (e) { W.addEventListener(e, function () { zAct = Date.now(); }, { passive: true, capture: true }); });
  /* 로그인한 사람의 소리만 채점함(서버도 로그인을 확인함). 「공부하는 법」에서 점수를 껐으면 보내지 않음 */
  function scoring() { return srv.on === true && !srv.why && pref().ok !== 0 && K.on(); }
  /* 점수를 받을 수 있는데 받지 않는 까닭과 받는 길 */
  function joinLinks() { return '<div class="jb"><a class="btn sec" href="' + esc(K.join()) + '">회원 가입 · 로그인</a><a class="lnk" href="' + esc(K.portal()) + '">학습 포탈로 로그인</a></div>'; }
  function joinBox() {
    if (srv.on !== true || srv.why) return '';
    if (!K.on()) return '<div class="jn"><p>' + (K.ended() ? '로그인이 끝났어요. 다시 로그인하면 발음 점수가 나와요.' : IC.lock + '발음 점수는 회원만 받을 수 있어요.') + '</p>' + joinLinks() + '</div>';
    return pref().ok === 0 ? '<div class="jn"><p>발음 점수를 꺼 두었어요.</p><div class="jb"><button type="button" class="btn sec" data-act="scoreon">발음 점수 켜기</button></div></div>' : '';
  }
  function item(u, k, i) {
    var x = items(u, k)[i], seg = k === 'w' && x[0].indexOf('|') >= 0 ? x[0] : '';
    return { u: u, k: k, i: i, seg: seg, de: seg ? T.plain(x[0]) : x[0], ko: x[1], keys: x[2] ? x[2].split(' ') : [], au: u.txt ? 't/' + u.id + '-' + (i + 1) : seg ? T.plain(x[0]) : x[0] };
  }
  function startSay(u, k) {
    var list = items(u, k).map(function (x, i) { return item(u, k, i); }), e = obj(un(u.id)[k]), i, at = 0;
    for (i = 0; i < list.length; i++) if (!e[i]) { at = i; break; }
    if (i === list.length) { at = 0; for (i = 0; i < list.length; i++) if (weak(e[i])) { at = i; break; } }
    openSay({ u: u, k: k, list: list, i: at });
  }
  function openSay(p) {
    P = p; P.st = 'idle'; P.res = null; P.t0 = Date.now(); P.did = {}; P.sc = {}; P.nw = {};
    zOpen();
    drawSay();
    askMic();
    askSrv().then(function () { if (P === p && P.st === 'idle') drawSay(); });
  }
  function vWieder() {
    title('다시 말해 볼 것');
    load();
    var l = weakList().slice(0, 20).map(function (x) { return item(x.u, x.k, x.i); });
    page('<div class="uh">' + back('#/levels', '레벨') + '<div class="hh"><h1>다시 말해 볼 것</h1>' + (l.length ? '<p>점수가 낮았거나 「다시」를 고른 낱말과 문장이에요. 오래된 것부터 나와요.</p>' : '') + '</div></div><div id="bd"></div>', 'un');
    if (!l.length) { bd().innerHTML = '<div class="empty"><b>다시 말해 볼 것이 없어요</b>점수가 낮은 낱말이나 문장이 있으면 여기에 모여요.<div class="actions"><a class="btn pri" href="#/levels">연습 고르기' + IC.go + '</a></div></div>'; return; }
    openSay({ u: null, k: 'w', list: l, i: 0 });
  }
  function sayText(c) {   /* 큰 글씨: 낱말은 연습하는 글자에, 문장은 그 소리가 든 낱말에 밑줄 */
    var n = c.de.length, cls = 'bw' + (c.k === 's' ? n > 80 ? ' s l' : ' s' : n > 14 ? ' sm' : '');
    if (P.st === 'res' && P.res && P.res.html) return '<p class="' + cls + '" lang="de">' + P.res.html + '</p>';
    if (c.seg) return '<p class="' + cls + '" lang="de">' + mark(c.seg) + '</p>';
    return '<p class="' + cls + '" lang="de">' + c.de.split(' ').map(function (w) { return c.keys.indexOf(w.replace(/[.,?!]/g, '')) >= 0 ? '<u class="z">' + esc(w) + '</u>' : esc(w); }).join(' ') + '</p>';
  }
  function dotRow() {
    if (P.list.length < 2) return '';
    return '<div class="dr" role="group" aria-label="' + P.list.length + '개 가운데 고르기">' + P.list.map(function (c, i) {
      var e = obj(un(c.u.id)[c.k])[c.i], cl = !e ? '' : weak(e) ? ' ' + shown(c.u.id, e)[1] : ' ok';
      return '<button type="button" class="dt' + cl + '" data-act="goto" data-i="' + i + '"' + (i === P.i ? ' aria-current="true"' : '') + ' aria-label="' + (i + 1) + '번 ' + esc(c.de) + '"><i></i></button>';
    }).join('') + '</div>';
  }
  function voices() {
    var v = voice();
    return '<div class="tw" role="group" aria-label="목소리"><button type="button" data-act="voice" data-v="f" aria-pressed="' + (v === 'f') + '">여자</button><button type="button" data-act="voice" data-v="m" aria-pressed="' + (v === 'm') + '">남자</button></div>';
  }
  /* 켜고 끄는 것(slow 천천히 · ko 뜻 보기 · rest 쉬는 곳). 다음에도 그대로 */
  function flag(k, t) { return '<button type="button" class="tg-b" data-act="flag" data-v="' + k + '" aria-pressed="' + !!pref()[k] + '">' + t + '</button>'; }
  function voiceBar() { return '<div class="vb"><button type="button" class="pl" id="pl" data-act="model">' + IC.say + '<span>듣기</span></button>' + voices() + flag('slow', '천천히') + '</div>'; }
  function micBox() {
    var st = P.st, lab;
    if (st === 'res') return '';
    if (st === 'idle' && zFull()) return zBox();
    if (st === 'idle' && MIC === 'no') return micNo();
    lab = { idle: ASK ? '마이크를 「허용」해 주세요' : '눌러서 말하기', ask: MIC === 'ok' ? '마이크를 켜고 있어요' : '마이크를 「허용」해 주세요', rec: '말하세요. 다 말하면 저절로 멈춰요', send: scoring() ? '채점하고 있어요' : '소리를 정리하고 있어요' }[st];
    return '<div class="mic ' + st + '"><button type="button" class="mb" id="mb" data-act="mic"' + (st === 'send' || st === 'ask' ? ' disabled' : '') + ' aria-label="' + (st === 'rec' ? '녹음 멈추기' : '눌러서 말하기') + '"><i id="lv"></i><span>' + (st === 'rec' ? IC.stop : IC.mic) + '</span></button><p aria-live="polite">' + lab + '</p></div>' + (st === 'idle' ? joinBox() : '');
  }
  function drawSay() {
    var c = P.list[P.i], n = P.list.length, r = P.res, h;
    h = '<div class="sy">' + dotRow() + '<div class="sc ' + P.st + '">' + (P.u ? '' : '<p class="from">' + esc(nameOf(c.u)) + '</p>') + sayText(c) + '<p class="ko">' + esc(c.ko) + '</p>' +
      (P.st === 'res' ? resBox(c, r) : voiceBar() + micBox()) + '</div></div>' +
      '<div class="au-foot">' + (P.st === 'res' ? (r.self && r.mark === undefined ? '<button type="button" class="btn sec" data-act="self" data-v="0">' + IC.redo + '다시 할래요</button><button type="button" class="btn pri" data-act="self" data-v="1">' + IC.ok + '비슷해요</button>'
        : '<button type="button" class="btn sec" data-act="retry">' + IC.mic + '다시 말하기</button><button type="button" class="btn pri" data-act="next">' + (P.i + 1 < n ? '다음' : '마치기') + IC.go + '</button>')
        : '<button type="button" class="btn sec" data-act="prev"' + (P.i ? '' : ' disabled') + ' aria-label="이전">' + IC.left + '이전</button><span class="ct"><b>' + (P.i + 1) + '</b> / ' + n + '</span><button type="button" class="btn sec" data-act="next">' + (P.i + 1 < n ? '건너뛰기' : '마치기') + IC.right + '</button>') + '</div>';
    bd().innerHTML = h;
    bindMic();
    preload(c.au, voice());
    if (P.list[P.i + 1]) preload(P.list[P.i + 1].au, voice());
  }
  /* 말한 뒤: 점수(또는 스스로 확인), 두 소리의 모양, 듣기 단추 */
  function resBox(c, r) {
    var h = '';
    if (r.score !== undefined) {
      h += '<div class="rs ' + level(r.score) + '" role="status"><b class="nm">' + r.score + '<small>점</small></b><div>' + verdict(r.score, r.zone) +
        (r.zone !== undefined ? '<p class="zn">연습하는 소리 <b class="' + level(r.zone) + '">' + r.zone + '점</b></p>' : r.miss && r.miss.length ? '<p class="zn">빠진 말 <span lang="de">' + esc(r.miss.join(', ')) + '</span></p>' : '') + '</div></div>';
      if (r.html && /class="l (mid|no)"/.test(r.html)) h += '<p class="lg"><span class="l mid">주황</span> 조금 달라요 <span class="l no">빨강</span> 많이 달라요</p>';
    } else h += '<p class="ms" role="status">' + esc(r.msg || (r.mark === undefined ? '번갈아 들으며 얼마나 비슷한지 확인해 보세요.' : '')) + '</p>';
    if (r.end) h += '<p class="md ' + (r.end.ok === true ? 'ok' : r.end.ok === false ? 'no' : '') + '">' + r.end.t + '</p>';
    h += '<div class="cmp"><div class="cr"><button type="button" class="cb" data-act="mine">' + IC.say + '<span>내 소리</span></button><div class="wv' + (tuned(c) ? ' t' : '') + '">' + wave(r.mine, 'me') + '</div></div>' +
      '<div class="cr"><button type="button" class="cb" data-act="model">' + IC.say + '<span>모범 발음</span></button><div class="wv' + (tuned(c) ? ' t' : '') + '">' + wave(P.model, 'or') + '</div></div>' +
      '<button type="button" class="sw2" data-act="both">' + IC.swap + '번갈아 듣기</button></div>';
    if (r.tap) h += '<p class="note">낱말을 누르면 내 소리와 모범 발음이 차례로 나와요.</p>';
    if (r.score === undefined) h += joinBox();
    if (c.u.id === 'akzent' && r.score !== undefined) h += '<p class="note">점수에는 강세의 자리가 들어 있지 않아요. 위의 두 그림에서 어느 음절이 가장 길고 높은지 비교해 보세요.</p>';
    if (c.u.id === 'bindung' && r.score !== undefined) h += '<p class="note">점수에는 끊어 읽었는지가 들어 있지 않아요. 번갈아 들으며 모음 앞이 끊기는지 비교해 보세요.</p>';
    if (r.score === undefined ? r.self : r.score < GOOD || (r.zone !== undefined && r.zone < GOOD) || (r.end && r.end.ok === false)) h += '<details class="tip"><summary>' + (c.u.txt ? '읽는 요령 다시 보기' : '소리 내는 법 다시 보기') + '</summary><ol>' + c.u.how.map(function (x) { return '<li>' + txt(x) + '</li>'; }).join('') + '</ol></details>';
    return h;
  }
  /* 소리의 모양: 위아래로 같은 막대, 높낮이는 선. 두 소리의 가로 길이는 긴 쪽에 맞춘 같은 시간입니다 */
  function wave(s, cls) {
    if (!s) return '<span class="wn">…</span>';
    var n = s.n || s.e.length, H = 40, h = '', i, x, v, d = '', pen = false, md = s.md;
    for (i = 0; i < s.e.length; i++) { v = Math.max(1, s.e[i] * (H - 6)); h += '<rect x="' + (i * 3) + '" y="' + ((H - v) / 2).toFixed(1) + '" width="2" height="' + v.toFixed(1) + '" rx="1"/>'; }
    if (s.f && md) for (i = 0; i < s.f.length; i++) { if (!s.f[i]) { pen = false; continue; } x = i * 1.5; v = H / 2 - Math.max(-9, Math.min(9, T.st(s.f[i], md))) * (H / 2 - 4) / 9; d += (pen ? 'L' : 'M') + x.toFixed(1) + ' ' + v.toFixed(1); pen = true; }
    return '<svg class="' + cls + '" viewBox="0 0 ' + (n * 3) + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><g>' + h + '</g>' + (d ? '<path d="' + d + '" vector-effect="non-scaling-stroke"/>' : '') + '</svg>';
  }
  function shapeOf(x, tune) {
    var o = { e: T.shape(x, T.SR) }, v;
    if (tune) { o.f = T.pitch(x, T.SR); v = o.f.filter(Boolean).sort(function (a, b) { return a - b; }); o.md = v.length ? v[Math.floor(v.length / 2)] : 0; o.end = T.ende(o.f); }
    return o;
  }
  function tuned(c) { return c.u.id === 'melodie' || c.u.id === 'akzent'; }
  function sameScale() { if (P && P.res && P.res.mine && P.model) P.res.mine.n = P.model.n = Math.max(P.res.mine.e.length, P.model.e.length); }
  /* 모범 발음의 모양(한 번 셈한 것은 둠) */
  var MODEL = {};
  function loadModel(c) {
    var k = src(c.au, voice()), my = P;
    if (MODEL[k]) { P.model = Object.assign({}, MODEL[k]); return Promise.resolve(); }
    P.model = null;
    return T.file(k).then(function (x) { MODEL[k] = shapeOf(x, tuned(c)); if (P === my && P.list[P.i] === c) P.model = Object.assign({}, MODEL[k]); }, function () {});
  }

  /* ── 녹음 ── */
  function micText(n) {
    return n === 'nomic' ? '연결된 마이크가 없어요. 마이크를 연결한 다음 다시 눌러 주세요.' : '녹음하지 못했어요. 다시 한 번 눌러 주세요.';
  }
  /* 다른 앱 안에서 연 화면: 마이크가 없거나, 있어도 그 앱이 허락하지 않음 */
  var INAPP = /KAKAOTALK|NAVER\(inapp|Instagram|Barcelona|FBAN|FBAV|FB_IAB|Line\/|DaumApps|; wv\)/i.test(navigator.userAgent || '');
  function noMicSheet() {
    openSheet('<h2 id="sh-h">이 화면에서는 녹음할 수 없어요</h2><p>' + (INAPP ? '카카오톡 같은 앱 안에서 연 화면은 마이크를 쓰지 못해요. 화면 위나 아래의 메뉴에서 「다른 브라우저로 열기」(아이폰은 「Safari로 열기」)를 눌러 주세요.' : '이 브라우저는 녹음을 지원하지 않아요. 크롬이나 사파리의 최신 버전에서 열어 주세요.') +
      '</p><p>듣고 구별하기와 모범 발음 듣기는 여기에서도 할 수 있어요.</p><div class="shf"><button type="button" class="btn pri" data-act="close">확인</button></div>');
  }
  /* 마이크 허용. MIC: 'ok' 허용됨 · 'no' 막힘 · '' 아직 모름. ASK: 브라우저의 허용 창을 띄워 둔 동안 */
  var MIC = '', ASK = false, asked = false, UA = navigator.userAgent || '';
  var IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), SAFARI = !IOS && /Safari\//.test(UA) && !/Chrom|Edg|Android/.test(UA);
  function idle() { if (P && P.st === 'idle') drawSay(); else if (L && L.st === 'idle') drawRead(); }
  function setMic(v) { if (MIC === v) return; MIC = v; idle(); }
  /* 허용 상태가 바뀔 때마다 브라우저가 알려 줌(설정에서 바꿨을 때, 「이번에만 허용」이 끝났을 때) */
  function permChange(s) { if (s === 'prompt') asked = false; else ASK = false; setMic(s === 'granted' ? 'ok' : s === 'denied' ? 'no' : ''); }
  /* 말하기 단계를 열면 허용 창을 먼저 띄움. 창만 닫았으면 화면을 다시 열 때까지 또 띄우지 않고, 마이크를 누르면 다시 뜸 */
  function askMic() {
    if (!T.can() || INAPP || asked || MIC === 'ok' || zFull()) return;
    T.perm(permChange).then(function (s) {
      if (s === 'granted' || s === 'denied') { setMic(s === 'granted' ? 'ok' : 'no'); return; }
      if (asked || !(P || L)) return;
      asked = true; ask();
    });
  }
  /* 허용 창 띄우기. tap: 단추를 눌러서 묻는 것(사파리는 누른 그 자리에서 바로 물어야 거절한 뒤에도 다시 물어봄) */
  function ask(tap) {
    var t = Date.now();
    MIC = ''; ASK = true; idle();
    T.allow().then(function (r) {
      ASK = false;
      if (r === 'ok') { MIC = 'ok'; idle(); }
      else if (r === 'denied') refused(tap, Date.now() - t < 300);
      else { idle(); if (tap) toast(micText(r)); }
    });
  }
  /* 허용하지 않았을 때: 창을 닫기만 했으면 마이크 단추를 그대로 두고(누르면 다시 물음), 막혔으면 푸는 방법을 보여 줌.
     tap: 단추를 눌러서 물은 것, quick: 창도 뜨지 않고 바로 거절된 것(설정에서 막아 둠) */
  function refused(tap, quick) {
    T.perm().then(function (s) {
      var no = s === 'denied' || s === 'granted' || (tap && quick);      /* 'granted' 인데 거절되면 휴대폰 · 컴퓨터가 브라우저의 마이크를 막은 것 */
      if (no && MIC === 'no' && tap) toast('아직 막혀 있어요.');
      MIC = no ? 'no' : ''; idle();
      if (!no && tap) toast('마이크를 「허용」해야 말할 수 있어요.');
    });
  }
  /* 「다시 확인」: 푸는 방법은 그대로 둔 채 물어보고, 되면 마이크 단추로 바꿈 */
  function again() {
    var t = Date.now(), my = P || L;
    T.allow().then(function (r) { if ((P || L) !== my) return; if (r === 'ok') setMic('ok'); else if (r === 'denied') refused(true, Date.now() - t < 300); else { idle(); toast(micText(r)); } });
  }
  function micNo() {
    var el = 'HTMLMicrophoneElement' in W, st = IOS ? ['주소 옆의 메뉴를 누르고 「웹 사이트 설정」에서 마이크를 「허용」으로 바꾸세요.', '그래도 안 되면 아이폰의 「설정」에서 이 브라우저를 찾아 마이크를 켜세요.']
      : SAFARI ? ['Safari 메뉴의 「설정」에서 「웹 사이트」를 누르세요.', '「마이크」에서 이 사이트를 「허용」으로 바꾸세요.']
      : ['주소 옆의 자물쇠나 설정 그림을 누르세요.', '「권한」에서 마이크를 「허용」으로 바꾸세요.', /Android/.test(UA) ? '이미 허용이면 휴대폰의 「설정」 → 「애플리케이션」에서 이 브라우저를 찾아 마이크를 허용하세요.' : '이미 허용이면 컴퓨터의 설정에서 이 브라우저의 마이크를 켜세요.'];
    st = '<ol>' + st.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><button type="button" class="btn ' + (el ? 'sec' : 'pri') + '" data-act="micagain">' + IC.redo + '다시 확인</button>';
    return '<div class="mn"><p class="mt">마이크가 막혀 있어요</p>' + (el ? '<microphone id="mi"></microphone><details class="tip"><summary>단추를 눌러도 안 되면</summary>' + st + '</details>' : st) + '</div>';
  }
  /* 브라우저가 그려 주는 마이크 단추 <microphone>(크롬 · 엣지 153부터): 막힌 뒤에도 허용 창을 다시 띄울 수 있음. 허용하면 켜진 마이크는 바로 끔 */
  function bindMic() {
    var m = D.getElementById('mi');
    if (!m) return;
    m.addEventListener('track', function () { try { m.track.stop(); } catch (e) {} setMic('ok'); });
    m.addEventListener('error', function () { var d = m.parentNode && m.parentNode.querySelector('details'); if (d) d.open = true; });
  }
  function mic() {
    if (!P) return;
    if (P.st === 'rec') { if (R) R.stop(); return; }
    if (P.st === 'send' || P.st === 'ask') return;
    if (zFull()) { P.st = 'idle'; P.res = null; drawSay(); return; }
    if (!T.can()) { noMicSheet(); return; }
    if (MIC === 'no') { P.st = 'idle'; P.res = null; drawSay(); return; }
    hush();
    var my = P, c = P.list[P.i], r, t0 = Date.now(), n = c.k === 's' ? c.de.length : 0;      /* 긴 문장은 더 오래 녹음하고, 쉼표에서 쉬는 것도 더 기다림 */
    P.st = 'ask'; P.res = null; drawSay();
    loadModel(c);
    r = R = T.rec({ max: n ? Math.max(11, Math.min(28, Math.ceil(n / 4.5))) : 6, quiet: n ? Math.max(1.1, Math.min(2.4, .4 + n / 70)) : .9,
      on: function (e) { if (P !== my || R !== r) return; MIC = 'ok'; P.st = e === 'rec' ? 'rec' : 'send'; drawSay(); },
      level: function (v) { var i = D.getElementById('lv'); if (i) i.style.transform = 'scale(' + (1 + v * .55).toFixed(2) + ')'; } });
    r.done.then(function (o) { if (P === my && R === r) { R = null; got(c, o); } }, function (e) {
      if (P !== my || R !== r) return;
      R = null; P.st = 'idle'; drawSay();
      if (e.name === 'denied') { if (INAPP) noMicSheet(); else refused(true, Date.now() - t0 < 300); }
      else if (e.name !== 'kill') toast(micText(e.name));
    });
  }
  function got(c, o) {
    if (!o.ok) { P.st = 'idle'; drawSay(); toast('소리가 들리지 않았어요. 마이크에 조금 더 가까이 대고 말해 보세요.'); return; }
    /* 글의 문장은 길어서 중간에 쉬기도 하므로 처음부터 끝까지 남기고, 보낼 때만 오래 쉰 곳을 줄임 */
    var l = c.u.txt && o.raw ? T.lese(o.raw, T.SR, 29) : null, x = l && l.ok ? l.x : o.x;
    var my = P, res = { mine: shapeOf(x, tuned(c)) }, blob = new Blob([T.wav(x, T.SR)], { type: 'audio/wav' }), out = l && l.ok ? new Blob([T.wav(l.parts[0].x, T.SR)], { type: 'audio/wav' }) : blob;
    P.x = l && l.ok ? x : null; P.map = l && l.ok ? l.parts[0].map : null;
    if (P.url) URL.revokeObjectURL(P.url);
    P.url = URL.createObjectURL(blob);
    if (tuned(c) && c.u.id === 'melodie') res.end = endNote(c, res.mine.end);
    function show(x) {
      if (P !== my || P.list[P.i] !== c) return;
      for (var k in x) res[k] = x[k];
      P.st = 'res'; P.res = res; sameScale();
      /* 멜로디는 채점 없이도 끝의 방향으로 맞았는지 알 수 있음 */
      if (res.end && res.self && res.end.ok !== null) res.mark = res.end.ok ? 1 : 0;
      if (res.score !== undefined || res.mark !== undefined) keep(c, res);
      drawSay();
      /* 모범 발음의 모양이 늦게 오면 그때 그림만 다시 */
      if (!P.model) loadModel(c).then(function () { if (P === my && P.st === 'res' && P.res === res && P.model) { sameScale(); drawSay(); } });
    }
    if (!scoring()) { show({ self: true, msg: (srv.why || '').trim() }); return; }
    score(c, out).then(show);
  }
  var WHY = { full: '이번 달에 채점할 수 있는 양을 다 썼어요. 다음 달까지는 모범 발음과 비교하며 연습해 주세요.', day: '오늘 받을 수 있는 채점을 다 받았어요. 점수는 내일 다시 나와요. 비교하며 듣기는 계속할 수 있어요.', zeit: '오늘 말하기 연습 시간을 다 썼어요. 점수는 새벽 4시부터 다시 나와요.', off: '', login: '',
    silent: '무슨 말인지 알아듣지 못했어요. 조금 더 크고 또렷하게 다시 말해 보세요.', busy: '지금 채점하는 사람이 많아요. 잠시 뒤에 다시 말해 보세요.', time: '채점이 오래 걸려서 멈췄어요. 모범 발음과 비교해 보거나 다시 말해 보세요.',
    net: '인터넷 연결이 끊겨 채점하지 못했어요. 모범 발음과 비교해 보세요.', who: '지금은 로그인을 확인할 수 없어요. 모범 발음과 비교해 보세요.', azure: '지금은 채점할 수 없어요. 모범 발음과 비교해 보세요.' };
  /* 채점 서버에 묻기. 서버의 답 { ok: true, s, w } 이나 { e: 까닭 }: 위의 이름 가운데 하나. m: [소리 · 글의 id, 종류 w · s · r, 이어서 읽기의 몇 번째 토막] */
  function ask1(text, blob, ms, m) {
    return new Promise(function (res) {
      var over = false, tm = setTimeout(function () { end({ e: 'time' }); }, ms);
      function end(x) { if (over) return; over = true; clearTimeout(tm); res(x); }
      /* no: 서버가 받지 않은 로그인 토큰. 한 번은 다른 것(새로 받은 것)으로 다시 보냄 */
      function go(no) { K.token(no).then(function (t) { if (t) send(t, no); else end({ e: K.on() ? 'who' : 'login' }); }); }
      function send(tok, second) {
        var f = new FormData(), z = zTake();
        f.append('t', text); f.append('k', tok); f.append('a', blob, 'a.wav'); f.append('z', z[0]);
        f.append('u', m[0]); f.append('m', m[1]); f.append('o', m[2] || 0); f.append('n', K.name());
        try {
          W.fetch(SRV + 'score', { method: 'POST', body: f, credentials: 'omit' }).then(function (r) { return r.json(); }).then(function (j) {
            var e = j && j.e;
            z[1](j && j.z);
            if (j && j.ok) end(j);
            else if (e !== 'login') end({ e: WHY[e] === undefined ? 'azure' : e });
            else if (second) K.token(tok).then(function () { end({ e: 'login' }); });
            else go(tok);
          }, function () { z[1](); end({ e: 'net' }); });
        } catch (e) { z[1](); end({ e: 'azure' }); }
      }
      go();
    });
  }
  /* 화면에 나온 점수를 채점 기록에 적기(tools/counter-worker/aus-log.js). 답은 기다리지 않음 */
  function tell(id, k, text, s) {
    if (typeof s !== 'number') return;
    K.token().then(function (tok) {
      var f = new FormData();
      if (!tok) return;
      f.append('k', tok); f.append('u', id); f.append('m', k); f.append('t', text); f.append('s', s);
      return W.fetch(SRV + 'note', { method: 'POST', body: f, credentials: 'omit', keepalive: true });
    }).catch(function () {});
  }
  /* 채점하지 못했을 때 보여 줄 것. 이번 달 · 오늘 양을 다 썼으면 그다음부터는 보내지 않음 */
  function fehl(e) {
    if (e === 'full' || e === 'day') srv.why = WHY[e];
    if (e === 'off') { srv.on = false; srv.why = ''; }
    return e === 'silent' ? { msg: WHY.silent } : { self: true, msg: WHY[e] };
  }
  function score(c, blob) {
    return ask1(c.de, blob, c.de.length > 90 ? 35000 : 20000, [c.u.id, c.k]).then(function (j) {
      var x = j.ok ? readScore(c, j) : fehl(j.e);
      if (j.ok) tell(c.u.id, c.k, c.de, x.score);
      return x;
    });
  }
  /* 점수 읽기: 낱말은 글자마다(소리 수가 맞을 때), 문장은 낱말마다 색 */
  var MASS = T.mass(W.AUS_MASS);
  function readScore(c, j) {
    j = T.fair(c.de, j, c.u.txt ? ZEIT : MASS, c.au);      /* 모범 발음도 낮게 나오는 자리는 그 기준으로 */
    var out = { score: j.s[0] }, sg, a, g, z = [], ws;
    if (c.seg) {
      sg = T.segs(c.seg); g = T.match([c.de], j.w)[0]; a = g && T.align(sg, g[3]);
      if (a) {
        out.html = sg.map(function (s, i) { if (s.z && a[i] >= 0) z.push(a[i]); return '<span class="l ' + level(a[i]) + '">' + (s.z ? '<u class="z">' + esc(s.t) + '</u>' : esc(s.t)) + '</span>'; }).join('');
        if (z.length && c.u.id !== 'akzent') out.zone = avg(z);   /* 강세는 채점 서버가 재지 않음 */
      } else out.html = '<span class="l ' + level(out.score) + '">' + mark(c.seg) + '</span>';
    } else {
      ws = c.de.split(' '); a = T.match(ws, j.w); out.miss = []; out.words = a;
      out.tap = !!(c.u.txt && ZEIT[c.au]);      /* 글의 문장: 낱말을 누르면 그 낱말만 들을 수 있음 */
      if (a.some(Boolean)) out.html = ws.map(function (w, i) {
        var x = a[i], key = c.keys.indexOf(w.replace(/[.,?!]/g, '')) >= 0, t = key ? '<u class="z">' + esc(w) + '</u>' : esc(w);
        if (x && x[2] === 'o') out.miss.push(w.replace(/[.,?!]/g, '')); else if (x && key && x[1] >= 0) z.push(x[1]);
        return wordTag(t, x, i, out.tap);
      }).join(' ');
    }
    return out;
  }
  /* 채점한 낱말 하나: 색, 빠진 낱말은 줄을 그음. tap 이면 눌러서 들을 수 있음(키보드로는 다시 볼 낱말만 차례가 옴) */
  function wordTag(t, x, i, tap) {
    var om = x && x[2] === 'o', c = x ? 'l ' + (om ? 'no om' : level(x[1])) : 'l';
    return tap ? '<button type="button" class="' + c + '" data-act="word" data-i="' + i + '"' + (x && !om && (x[1] >= GOOD || x[1] < 0) ? ' tabindex="-1"' : '') + '>' + t + '</button>' : x ? '<span class="' + c + '">' + t + '</span>' : t;
  }
  /* 문장의 멜로디: 끝이 올라갔는지 내려갔는지 스스로 잰 것(채점 서버를 쓰지 않음) */
  function wantUp(c) { return /\?$/.test(c.de) && !/^(w|W)(er|o|as|ann|ie|oher|ohin|arum|elche[rs]?|em|en)\b/.test(c.de); }
  function endNote(c, e) {
    var up = wantUp(c), arrow = { up: '올라갔어요 ↗', down: '내려갔어요 ↘' };
    if (!e || !e.d) return { t: '끝의 높낮이가 뚜렷하지 않아요. 끝을 더 분명하게 ' + (up ? '올려' : '내려') + ' 보세요.', ok: null };
    if ((e.d === 'up') === up) return { t: '끝이 ' + arrow[e.d] + ' 이 문장에 맞는 멜로디예요.', ok: true };
    return { t: '끝이 ' + arrow[e.d] + (up ? ' 예나 아니요로 답하는 질문은 끝을 올려요.' : /\?$/.test(c.de) ? ' W로 시작하는 질문은 대개 끝을 내려요.' : ' 말을 마칠 때는 끝을 내려요.'), ok: false };
  }
  /* 결과 적기 */
  function keep(c, r) {
    var s = r.score, z = r.end && r.end.ok !== null ? (r.end.ok ? 100 : 0) : r.zone;
    put(function () {
      var x = unW(c.u.id), k = x[c.k] = obj(x[c.k]), e = Array.isArray(k[c.i]) ? k[c.i] : [null, null, 0, null];
      if (s !== undefined) { e[0] = s; e[1] = Math.max(s, typeof e[1] === 'number' ? e[1] : 0); e[3] = null; if (z !== undefined) e[4] = z; else e.length = Math.min(e.length, 4); }
      else { e[0] = null; e[3] = r.mark; e.length = Math.min(e.length, 4); }
      e[2] = Date.now(); k[c.i] = e;
    });
    var id = c.u.id + ':' + c.k + ':' + c.i;
    P.did[id] = c; P.last = Date.now();
    if (s !== undefined) P.sc[id] = s; else delete P.sc[id];
    P.nw[id] = [c.u.id, c.k, s];
  }
  /* 말하기를 마치거나 화면을 떠날 때(다른 앱으로 갈 때도): 아직 적지 않은 것(P.nw)을 소리 · 종류마다 한 줄씩 기록. 시간은 하나에 90초까지만 셈 */
  function endLog() {
    var ids = P ? Object.keys(P.nw) : [], by = {}, sec;
    if (!ids.length) return;
    sec = Math.max(1, Math.min(3600, 90 * ids.length, Math.round((P.last - P.t0) / 1000)));
    ids.forEach(function (id) { var x = P.nw[id], g = x[0] + ':' + x[1]; (by[g] = by[g] || { u: x[0], k: x[1], n: 0, s: [] }).n++; if (x[2] !== undefined) by[g].s.push(x[2]); });
    P.nw = {}; P.t0 = Date.now();
    put(function () {
      Object.keys(by).forEach(function (g) { var b = by[g]; S.log.push({ t: Date.now(), u: b.u, k: b.k, n: b.n, s: avg(b.s), sec: Math.round(sec * b.n / ids.length) }); });
      S.log = S.log.slice(-MAXLOG);
    });
  }
  function move(d) {
    var i = P.i + d;
    if (R) { R.kill(); R = null; }
    hush();
    if (i < 0) return;
    if (i >= P.list.length) { endSay(); return; }
    P.i = i; P.st = 'idle'; P.res = null; P.model = null; drawSay(); W.scrollTo(0, 0);
    if (d > 0) play([src(P.list[i].au, voice())], D.getElementById('pl'), rate());
  }
  function endSay() {
    var p = P, u = P.u, ids = Object.keys(P.did), sc = Object.keys(P.sc).map(function (k) { return P.sc[k]; }), nx, h, bad;
    endLog(); hush();
    bad = p.list.filter(function (c) { return weak(obj(un(c.u.id)[c.k])[c.i]); });
    P = null;
    if (u) markSteps(u);
    nx = u ? after(u, u.txt ? 2 : p.k === 'w' ? 3 : 4) : 0;
    var next = u && !nx ? UNITS[u.no + 1] : null, title2 = !ids.length ? '아직 말해 본 것이 없어요' : u && !nx && doneSteps(u) === u.steps.length ? '「' + esc(u.t) + '」를 마쳤어요' : ids.length + '개를 말해 봤어요';
    h = '<div class="end"><h2 tabindex="-1">' + title2 + '</h2><p>' + (sc.length ? '이번에 채점한 ' + sc.length + '개의 평균은 ' + avg(sc) + '점이에요.' : ids.length ? '모범 발음과 비교하며 연습했어요.' : '마이크를 누르고 따라 말해 보세요. 모범 발음은 몇 번이든 들을 수 있어요.') + '</p>' +
      (bad.length ? '<h3>다시 말해 볼 것</h3><ul class="prs">' + bad.slice(0, 10).map(function (c) { var x = shown(c.u.id, obj(un(c.u.id)[c.k])[c.i]); return '<li class="' + x[1] + '"><em>' + x[0] + '</em><button type="button" class="wd" data-say="' + esc(c.au) + '"><span lang="de">' + (c.seg ? mark(c.seg) : esc(c.de)) + '</span>' + IC.say + '</button></li>'; }).join('') + '</ul>' : '') +
      '<div class="actions">' + (nx ? ctaTo(u, nx) : next ? '<a class="btn pri" href="#/' + next.id + '">다음 소리: ' + esc(next.t) + IC.go + '</a>' : '<a class="btn pri" href="' + (u ? '#/laute">소리 목록' : '#/levels">레벨 선택') + IC.go + '</a>') +
      (bad.length ? '<button type="button" class="btn sec" data-act="badsay">' + IC.redo + '이것만 다시</button>' : u ? '<button type="button" class="btn sec" data-act="againsay">' + IC.redo + '한 번 더</button>' : '') + '</div></div>';
    bd().innerHTML = h;
    ENDED = { u: u, k: p.k, bad: bad, list: p.list };
    focusEnd();
  }
  var ENDED = null;

  /* ───────── 글: 1 듣기 ─────────
     H { u }: 듣기 화면이 떠 있을 때 */
  /* 글을 낱말 칸으로. o: { tap 문장을 눌러 들을 수 있음, ko 뜻도 넣어 둠, word(낱말, 차례) 낱말의 HTML, after(차례) 낱말 뒤에 붙일 것 }.
     쉬는 자리(.ps)와 뜻(.sk)은 늘 넣어 두고, 켰을 때만 보임(.rt 의 br · ko) */
  function textHtml(u, o) {
    return u.s.map(function (x, q) {
      var k = u.so[q];
      return '<span class="sn" data-q="' + q + '"' + (o.tap ? ' data-act="sent" role="button" tabindex="0"' : '') + '>' + x[0].split(' ').map(function (w, i) {
        var a = (o.after ? o.after(k + i) : '') + (x[3].indexOf(i) >= 0 ? '<i class="ps" aria-hidden="true"></i>' : '');
        w = o.word ? o.word(w, k + i) : '<span class="wo">' + esc(w) + '</span>';
        return a ? '<span class="nb">' + w + a + '</span>' : w;      /* 표시가 다음 줄로 넘어가지 않게 낱말에 붙임 */
      }).join(' ') + (o.ko ? '<span class="sk" lang="ko">' + esc(x[1]) + '</span>' : '') + '</span>';
    }).join(' ');
  }
  function rtCls() { var o = pref(); return 'rt' + (o.ko ? ' ko' : '') + (o.rest ? ' br' : ''); }
  function hearBtn(t) { return '<button type="button" class="pl" id="pl" data-act="hear">' + IC.say + '<span class="x0">' + t + '</span><span class="x1">멈추기</span></button>'; }
  function textHear(u) {
    H = { u: u };
    bd().innerHTML = '<div class="sc rd"><div class="' + rtCls() + '" id="rt" lang="de">' + textHtml(u, { tap: true, ko: true }) + '</div><div class="vb">' + hearBtn('전체 듣기') + voices() + flag('slow', '천천히') + '</div>' +
      '<div class="tgs">' + flag('ko', '뜻 보기') + flag('rest', '쉬는 곳') + '</div><p class="note">문장을 누르면 그 문장만 나와요.</p></div>' +
      '<section class="bx"><h2>읽는 요령</h2><ul>' + u.tip.map(function (x) { return '<li>' + txt(x) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="bx"><h2>이 글에 많은 소리</h2><p class="note">어려우면 소리부터 따로 연습하세요.</p><div class="zs">' + u.z.map(function (z) { return '<a class="wd" href="#/' + z + '">' + esc(U[z].t) + IC.right + '</a>'; }).join('') + '</div></section>' +
      '<div class="actions">' + ctaTo(u, 2) + '</div>';
    preload('t/' + u.id + '-1', voice());
    put(function () { var x = unW(u.id); if (!x.a) x.a = Date.now(); });
  }
  /* 글의 모범 음성: q 문장부터 끝까지, one 이면 그 문장만. 지금 나는 문장과 낱말에 표시 */
  function hear(u, el, q, one) {
    var v = voice(), l = u.s.map(function (x, i) { return 't/' + u.id + '-' + (i + 1); });
    if (!one) l.slice(q + 1).forEach(function (k) { preload(k, v); });
    play((one ? [l[q]] : l.slice(q)).map(function (k) { return src(k, v); }), el, rate(), 450, function (i) {
      var e = D.querySelector('#rt [data-q="' + (q + i) + '"]'), z = ZEIT[l[q + i]];
      unmark();
      if (!e) return;
      e.classList.add('cur');
      if (z) follow(z[v].map(function (t) { return t / 100; }), e.querySelectorAll('.wo,[data-i]'));
      try { e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (x) {}
    });
  }

  /* ───────── 글: 3 이어서 읽기 ─────────
     L { u, st: 'idle' · 'ask' · 'rec' · 'send' · 'err' · 'res', l 내 낭독(ton.js 의 lese), url 내 낭독의 주소, got 토막마다의 답, out 낱말마다의 결과,
         res: { score 점수, flu 매끄러움, sent 문장마다의 점수, miss 빠진 낱말 수, stop 문장 가운데에서 멈춘 곳, self 채점하지 않음, mark 스스로 확인, msg } } */
  function startRead(u) {
    var my = L = { u: u, st: 'idle', t0: Date.now() };
    zOpen();
    drawRead();
    askMic();
    askSrv().then(function () { if (L === my && L.st === 'idle') drawRead(); });
  }
  function stopRead() { clearInterval(L.tm); if (L.url) URL.revokeObjectURL(L.url); D.documentElement.classList.remove('au-rec'); }
  function drawRead() {
    var u = L.u, st = L.st, r = L.res, h, f, nx;
    if (st === 'res') {
      h = readRes();
      nx = TEXTS[u.no + 1]; if (nx && nx.lv !== u.lv) nx = null;
      f = r.self && r.mark === undefined ? '<button type="button" class="btn sec" data-act="rself" data-v="0">' + IC.redo + '다시 읽을래요</button><button type="button" class="btn pri" data-act="rself" data-v="1">' + IC.ok + '비슷해요</button>'
        : '<button type="button" class="btn sec" data-act="read">' + IC.mic + '다시 읽기</button><a class="btn pri" href="#/' + (nx ? nx.id : u.lv) + '">' + (nx ? '다음 글' : '글 목록') + IC.go + '</a>';
    } else {
      h = '<div class="sc rd ' + st + '"><div class="' + rtCls().replace(' ko', '') + '" id="rt" lang="de">' + textHtml(u, {}) + '</div>' +
        (st === 'idle' ? '<div class="vb">' + hearBtn('모범 낭독') + voices() + flag('rest', '쉬는 곳') + '</div>' + (zFull() ? zBox() : MIC === 'no' ? micNo() : joinBox()) : st === 'err' ? '<p class="ms" role="status">' + esc(L.msg) + '</p>' : '') + '</div>';
      f = st === 'idle' ? zFull() || MIC === 'no' ? '' : '<button type="button" class="btn pri" data-act="read">' + IC.mic + (ASK ? '마이크를 「허용」해 주세요' : '읽기 시작') + '</button>'
        : st === 'ask' ? '<button type="button" class="btn pri" disabled>' + IC.mic + (MIC === 'ok' ? '마이크를 켜고 있어요' : '마이크를 「허용」해 주세요') + '</button>'
        : st === 'rec' ? '<span class="rc" aria-live="off"><i><u id="lv"></u></i><b id="tm">0:00</b></span><button type="button" class="btn stp" data-act="read">' + IC.stop + '다 읽었어요</button>'
        : st === 'send' ? '<p class="wt" role="status"><i></i><span id="wt">' + (scoring() ? '채점하고 있어요' : '소리를 정리하고 있어요') + '</span></p>'
        : '<button type="button" class="btn sec" data-act="read">' + IC.mic + '다시 읽기</button><button type="button" class="btn pri" data-act="rescore">' + IC.redo + '다시 채점받기</button>';
    }
    bd().innerHTML = '<div class="sy">' + h + '</div><div class="au-foot r">' + f + '</div>';
    D.documentElement.classList.toggle('au-rec', st === 'rec');      /* 읽는 동안에는 오른쪽 위에 떠 있는 단추를 숨김(글을 가리지 않게) */
    bindMic();
  }
  function clock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + two(s % 60); }
  function readMic() {
    if (L.st === 'rec') { if (R) R.stop(); return; }
    if (L.st === 'send' || L.st === 'ask') return;
    if (zFull()) { L.st = 'idle'; L.res = null; drawRead(); return; }
    if (!T.can()) { noMicSheet(); return; }
    hush();
    var my = L, r, t0 = Date.now(), at = 0;
    L.st = 'ask'; L.res = null; drawRead();
    /* 끝까지 읽고 단추를 누르는 것이 먼저이고, 6초 동안 조용하면 스스로 멈춤 */
    r = R = T.rec({ max: 100, quiet: 6,
      on: function (e) {
        if (L !== my || R !== r) return;
        MIC = 'ok'; L.st = e === 'rec' ? 'rec' : 'send'; clearInterval(L.tm); drawRead();
        if (e !== 'rec') return;
        at = Date.now(); L.tm = setInterval(function () { var b = D.getElementById('tm'); if (b) b.textContent = clock((Date.now() - at) / 1000); }, 250);
        try { bd().querySelector('.sc').scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) {}
      },
      level: function (v) { var i = D.getElementById('lv'); if (i) i.style.transform = 'scaleY(' + (.15 + v * .85).toFixed(2) + ')'; } });
    r.done.then(function (o) { if (L === my && R === r) { R = null; readGot(o); } }, function (e) {
      if (L !== my || R !== r) return;
      R = null; clearInterval(L.tm); L.st = 'idle'; drawRead();
      if (e.name === 'denied') { if (INAPP) noMicSheet(); else refused(true, Date.now() - t0 < 300); }
      else if (e.name !== 'kill') toast(micText(e.name));
    });
  }
  function readGot(o) {
    var l = o.raw ? T.lese(o.raw, T.SR) : null;
    if (!l || !l.ok || l.secs < 2.5) { L.st = 'idle'; drawRead(); toast(l && l.ok ? '너무 짧아요. 글을 처음부터 끝까지 읽어 주세요.' : '소리가 들리지 않았어요. 마이크에 조금 더 가까이 대고 읽어 보세요.'); return; }
    if (L.url) URL.revokeObjectURL(L.url);
    L.l = l; L.out = null; L.got = []; L.url = URL.createObjectURL(new Blob([T.wav(l.x, T.SR)], { type: 'audio/wav' }));
    if (scoring()) readSend(); else readShow({ self: true, msg: (srv.why || '').trim() });
  }
  /* 토막을 차례로 채점: 앞 토막이 어디까지 읽었는지 알아야 다음 토막에 댈 글이 정해짐. 중간에 끊기면 받은 데까지 두고 거기서부터 다시 */
  function readSend() {
    var my = L, u = L.u, ps = L.l.parts;
    L.st = 'send'; drawRead();
    (function next() {
      var k = L.got.length, pos = k ? L.got[k - 1].to : 0, ref = u.ws.slice(pos), w = D.getElementById('wt');
      if (k >= ps.length || !ref.length) { readDone(); return; }
      if (w && ps.length > 1) w.textContent = '채점하고 있어요 ' + (k + 1) + ' / ' + ps.length;
      ask1(ref.join(' '), new Blob([T.wav(ps[k].x, T.SR)], { type: 'audio/wav' }), 60000, [u.id, 'r', k]).then(function (j) {
        if (L !== my || L.st !== 'send') return;
        if (!j.ok && j.e !== 'silent') { readFail(j.e); return; }
        var g = T.match(ref, j.ok ? j.w : []), n = k === ps.length - 1 ? ref.length : T.reach(g);
        L.got.push({ to: pos + n, secs: ps[k].x.length / T.SR, flu: j.ok ? j.s[1] : 0, w: g.slice(0, n).map(function (x) {
          if (!x) return null;
          x = x.slice();
          if (x[4] !== undefined) { var a = T.inAll(ps[k].map, x[4] / 100); x[5] = T.inAll(ps[k].map, (x[4] + x[5]) / 100); x[4] = a; }      /* 토막 안의 때 → 낭독 안의 시작과 끝(초) */
          return x;
        }) });
        next();
      });
    })();
  }
  function readFail(e) {
    var f = fehl(e);
    if (/^(full|day|zeit|off|login)$/.test(e)) { readShow(f); return; }
    L.msg = (e === 'busy' ? '지금 채점하는 사람이 많아요.' : e === 'net' ? '인터넷 연결이 끊겼어요.' : e === 'time' ? '채점이 오래 걸려서 멈췄어요.' : '채점하지 못했어요.') + ' 읽은 소리는 그대로 있으니 잠시 뒤에 「다시 채점받기」를 눌러 주세요.';
    L.st = 'err'; drawRead();
  }
  function readDone() {
    var u = L.u, out = [], flu = 0, t = 0, ok = [], r;
    L.got.forEach(function (g) { out = out.concat(g.w); flu += g.flu * g.secs; t += g.secs; });
    while (out.length < u.ws.length) out.push(null);
    if (!out.some(function (x) { return x && x[2] !== 'o'; })) { L.st = 'idle'; drawRead(); toast('무슨 말인지 알아듣지 못했어요. 조금 더 크고 또렷하게 다시 읽어 보세요.'); return; }
    u.s.forEach(function (x, q) { x[3].forEach(function (i) { ok.push(u.so[q] + i); }); });
    r = { score: T.fairAll(u.s.map(function (x, q) { return 't/' + u.id + '-' + (q + 1); }), u.s.map(function (x) { return x[0]; }), out, ZEIT), flu: Math.round(flu / t) };
    r.miss = out.filter(function (x) { return !x || x[2] === 'o'; }).length;
    r.stop = T.stops(u.ws, out, L.l.rest, ok);
    r.sent = u.s.map(function (x, q) { return T.score(out.slice(u.so[q], u.so[q] + x[0].split(' ').length)); });
    L.out = out; tell(u.id, 'r', '', r.score); readShow(r);
  }
  function readShow(r) {
    L.res = r; L.st = 'res';
    keepRead(); drawRead(); W.scrollTo(0, 0);
  }
  function keepRead() {
    var r = L.res, u = L.u, now = Date.now(), sec = Math.max(1, Math.min(1800, Math.round((now - L.t0) / 1000)));
    if (r.score === undefined && r.mark === undefined) return;
    put(function () {
      var x = unW(u.id), e = Array.isArray(x.r) ? x.r : [], best = typeof e[1] === 'number' ? e[1] : null;
      x.r = r.score !== undefined ? [r.score, Math.max(r.score, best || 0), now, null, r.flu, Math.round(L.l.secs)] : [null, best, now, r.mark, null, Math.round(L.l.secs)];
      S.log.push({ t: now, u: u.id, k: 'r', n: 1, s: r.score || 0, sec: sec }); S.log = S.log.slice(-MAXLOG);
    });
    L.t0 = now; markSteps(u);
  }
  function span(s) { s = Math.round(s); return s < 60 ? s + '초' : Math.floor(s / 60) + '분 ' + s % 60 + '초'; }
  /* 모범 낭독의 길이: 문장 사이는 0.6초로 셈 */
  function modelSecs(u) { var v = voice(); return u.s.reduce(function (t, x, q) { var z = ZEIT['t/' + u.id + '-' + (q + 1)]; return t + (z ? (z[v][z.n] - z[v][0]) / 100 : 0); }, .6 * (u.s.length - 1)); }
  function readSaid(r, o) {
    var smooth = r.flu >= GOOD && r.stop.length <= Math.max(1, o.length / 20), said = T.score(o.filter(function (x) { return x && x[2] !== 'o'; }));
    return r.miss > o.length * .25 ? '빠뜨린 낱말이 많아요' : r.score >= GOOD ? smooth ? '또렷하고 매끄럽게 읽었어요' : '발음이 좋아요. 더 매끄럽게 이어 읽어 보세요' : said >= GOOD ? '발음은 좋아요. 빠뜨린 낱말이 있어요' : r.score >= NEAR ? '거의 됐어요' : '다시 읽어 볼까요?';
  }
  function weakSents() {
    var r = L.res; if (!r.sent) return [];
    return r.sent.map(function (n, q) { return [n, q]; }).filter(function (x) { return x[0] < GOOD; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 3);
  }
  function readRes() {
    var u = L.u, r = L.res, o = L.out, on = r.score !== undefined, h, lg = [], wk = weakSents();
    h = '<div class="sc rd res">' + (on ? '<div class="rs ' + level(r.score) + '" role="status"><b class="nm">' + r.score + '<small>점</small></b><div><p class="vd ' + level(r.score) + '">' + readSaid(r, o) + '</p><p class="zn">매끄러움 <b class="' + level(r.flu) + '">' + r.flu + '점</b></p></div></div>'
      : '<p class="ms" role="status">' + esc(r.msg || (r.mark === undefined ? '번갈아 들으며 얼마나 비슷한지 확인해 보세요.' : '')) + '</p>') +
      '<dl class="fx"><div><dt>읽은 시간</dt><dd>' + span(L.l.secs) + '</dd></div><div><dt>모범 낭독</dt><dd>' + span(modelSecs(u)) + '</dd></div>' + (on ? '<div><dt>빠진 낱말</dt><dd>' + r.miss + '개</dd></div><div><dt>멈춘 곳</dt><dd>' + r.stop.length + '군데</dd></div>' : '') + '</dl>' +
      '<div class="rt" id="rt" lang="de">' + textHtml(u, on ? { word: function (w, k) { return wordTag(esc(w), o[k] || [w, 0, 'o'], k, true); }, after: function (k) { return r.stop.indexOf(k) >= 0 ? '<i class="stop" title="멈춘 곳">‖</i>' : ''; } } : {}) + '</div>';
    if (on) {
      if (o.some(function (x) { return x && x[2] !== 'o' && level(x[1]) === 'mid'; })) lg.push('<span class="l mid">주황</span> 조금 달라요');
      if (o.some(function (x) { return x && x[2] !== 'o' && level(x[1]) === 'no'; })) lg.push('<span class="l no">빨강</span> 많이 달라요');
      if (r.miss) lg.push('<span class="l no om">줄</span> 빠졌어요');
      if (r.stop.length) lg.push('<b class="stop">‖</b> 멈췄어요');
      h += (lg.length ? '<p class="lg">' + lg.join('<span class="sp"></span>') + '</p>' : '') + '<p class="note">낱말을 누르면 내 소리와 모범 발음이 차례로 나와요.</p>';
    }
    h += '<div class="vb"><button type="button" class="pl" data-act="rmine">' + IC.say + '<span class="x0">내 낭독</span><span class="x1">멈추기</span></button>' + hearBtn('모범 낭독') + '</div>' + (on ? '' : joinBox()) + '</div>';
    if (wk.length) h += '<section class="bx wk"><h2>더 연습할 문장</h2><ul class="prs">' + wk.map(function (x) { return '<li class="' + level(x[0]) + '"><em>' + (x[0] ? x[0] + '점' : '빠짐') + '</em><button type="button" class="wd" data-say="t/' + u.id + '-' + (x[1] + 1) + '"><span lang="de">' + esc(u.s[x[1]][0]) + '</span>' + IC.say + '</button></li>'; }).join('') + '</ul><button type="button" class="btn sec" data-act="rweak">' + IC.mic + '이 문장만 연습하기</button></section>';
    return h;
  }
  /* 내 낭독을 들으며 지금 나는 낱말에 표시 */
  function hearMine(el) {
    var o = L.out;
    play([L.url], el, 1, 0, function () { if (o) follow(o.map(function (x) { return x ? x[4] : undefined; }).concat(L.l.secs + 1), D.querySelectorAll('#rt [data-i]')); });
  }
  function readWord(b) {
    var k = +b.getAttribute('data-i'), u = L.u, x = L.out && L.out[k], q = 0;
    while (q + 1 < u.so.length && u.so[q + 1] <= k) q++;
    sayWord(b, x && x[4] !== undefined ? L.l.x : null, x ? x[4] : 0, x ? x[5] : 0, 't/' + u.id + '-' + (q + 1), k - u.so[q]);
  }

  /* ───────── 내 기록 ───────── */
  function total() {
    var o = { units: 0, texts: 0, hs: 0, ht: 0, sc: [], said: 0, sec: 0 };
    ALL.forEach(function (u) {
      var x = un(u.id), w = entries(u.id, 'w').length + entries(u.id, 's').length;
      if (!u.txt) { if (x.h || w) o.units++; } else if (Array.isArray(x.r)) { o.texts++; if (typeof x.r[0] === 'number') o.sc.push(x.r[0]); }
      if (x.h && x.h.t) { o.hs += x.h.s; o.ht += x.h.t; }
      o.said += w; o.sc = o.sc.concat(scores(u.id));
    });
    S.log.forEach(function (l) { o.sec += +l.sec || 0; });
    return o;
  }
  function mins(s) { return s < 60 ? '1분' : Math.round(s / 60) + '분'; }
  function vRecord() {
    title('내 기록');
    load();
    var o = total(), rows = UNITS.filter(function (u) { var x = un(u.id); return x.h || entries(u.id, 'w').length || entries(u.id, 's').length; }), tx = TEXTS.filter(function (u) { return Array.isArray(un(u.id).r) || entries(u.id, 's').length; }), any = rows.length + tx.length;
    function cell(u, k) { var l = items(u, k).length, e = entries(u.id, k), s = e.map(function (x) { return x[0]; }).filter(function (n) { return typeof n === 'number'; }); return !l ? '–' : !e.length ? '<i>0/' + l + '</i>' : (s.length ? '<b class="' + level(avg(s)) + '">' + avg(s) + '점</b>' : '') + '<i>' + e.length + '/' + l + '</i>'; }
    function read(u) { var r = un(u.id).r; return !Array.isArray(r) ? '–' : (typeof r[0] === 'number' ? '<b class="' + level(r[0]) + '">' + r[0] + '점</b>' : '') + '<i>' + (r[5] ? span(r[5]) : '읽음') + '</i>'; }
    if (K.on() && Date.now() - zAsk > 60000) zSend(true);
    page(back('#/levels', '레벨') + '<div class="hh"><h1>내 기록</h1>' + (K.on() ? '<p id="zl">' + zText() + '</p>' : '') + '</div>' + (any ?
      '<div class="stats"><div class="stat"><b>' + o.units + '<small>/' + UNITS.length + '</small></b><span>연습한 소리</span></div><div class="stat"><b>' + o.texts + '<small>/' + TEXTS.length + '</small></b><span>읽은 글</span></div>' +
      '<div class="stat"><b>' + (o.ht ? Math.round(o.hs / o.ht * 100) + '<small>%</small>' : '–') + '</b><span>듣고 구별하기</span></div><div class="stat"><b>' + (o.sc.length ? avg(o.sc) + '<small>점</small>' : '–') + '</b><span>말하기 평균</span></div></div>' +
      (tx.length ? '<h2 class="h2">레벨별 글</h2><div class="tb t3"><table><thead><tr><th>글</th><th>문장</th><th>문단</th></tr></thead><tbody>' + tx.map(function (u) { return '<tr><th><a href="#/' + u.id + '">' + esc(nameOf(u)) + '</a></th><td>' + cell(u, 's') + '</td><td>' + read(u) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
      (rows.length ? '<h2 class="h2">알파벳 발음</h2><div class="tb"><table><thead><tr><th>소리</th><th>듣기</th><th>낱말</th><th>문장</th></tr></thead><tbody>' + rows.map(function (u) { var h = un(u.id).h; return '<tr><th><a href="#/' + u.id + '">' + esc(u.t) + '</a></th><td>' + (h && h.t ? h.s + '/' + h.t : '–') + '</td><td>' + cell(u, 'w') + '</td><td>' + cell(u, 's') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '')
      : '<div class="empty"><b>아직 기록이 없어요</b>소리나 글을 하나 골라 듣고 말해 보세요.<div class="actions"><a class="btn pri" href="#/levels">연습 고르기' + IC.go + '</a></div></div>') +
      '<div class="actions"><button type="button" class="btn ' + (any ? 'pri' : 'sec') + '" data-act="submit">' + IC.mail + '선생님께 제출하기</button></div>' +
      '<p class="foot-note">기록은 이 브라우저에 저장되고, 학습 포탈이나 회원으로 로그인하면 다른 기기에서도 이어져요.' + (any ? ' <button type="button" class="lnk" data-act="wipe">기록 지우기</button>' : '') + '</p>');
  }
  function portalUser() { return W.SODAPortal ? W.SODAPortal.user() : null; }
  function unsent() { var t = +S.sentAt || 0, l = S.log.filter(function (x) { return x.t > t; }); return l.length ? l : S.log.slice(-20); }
  function openSubmit() {
    var has = S.log.length > 0, o = total();
    openSheet('<h2 id="sh-h">선생님께 제출하기</h2><p><b>소피아 독일어학원 수강생을 위한 기능이에요.</b> 연습한 것과 점수가 선생님 메일로 가요. 학습 포탈에 로그인해야 제출할 수 있고, 녹음한 소리는 가지 않아요.</p>' +
      (has ? '<p class="note">이번에 보낼 연습 ' + unsent().length + '회 · 연습한 소리 ' + o.units + '개 · 읽은 글 ' + o.texts + '개' + (o.sc.length ? ' · 말하기 평균 ' + avg(o.sc) + '점' : '') + '</p>' : '<p class="note">아직 연습한 기록이 없어요. 소리나 글을 하나 연습한 다음 제출하세요.</p>') +
      (W.SODAPortal ? W.SODAPortal.lineHtml() : '') +
      '<button type="button" class="btn pri wide" data-act="send"' + (has ? ' data-portal-gate' : '') + (has && portalUser() ? '' : ' disabled') + '>' + IC.mail + '메일로 제출하기</button><p class="xm" aria-live="polite">' + (S.sentAt ? '마지막으로 제출한 때: ' + dstr(S.sentAt) : '') + '</p>' +
      '<div class="shf"><button type="button" class="btn sec" data-act="copyrec"' + (has ? '' : ' disabled') + '>기록 복사</button><button type="button" class="btn sec" data-act="saverec"' + (has ? '' : ' disabled') + '>파일로 저장</button></div><textarea class="xt" readonly hidden aria-label="기록 내용"></textarea>' +
      '<div class="shf"><button type="button" class="btn sec" data-act="close">닫기</button></div>', 'tall');
  }
  var KIND = { h: '듣고 구별하기', w: '따라 말하기', s: '문장 말하기', r: '이어서 읽기' };
  function report(nm, now, list) {
    var o = total(), out = ['학생: ' + nm, '앱: SODA-Lehrwerk Aussprachetraining (발음 훈련)', '보낸 시각: ' + dstr(now), '연습한 소리: ' + o.units + '/' + UNITS.length + ' · 읽은 글: ' + o.texts + '/' + TEXTS.length + (o.ht ? ' · 듣고 구별하기 ' + o.hs + '/' + o.ht : '') + (o.sc.length ? ' · 말하기 평균 ' + avg(o.sc) + '점' : '') + ' · 말해 본 낱말과 문장 ' + o.said + '개'];
    [['레벨별 글', TEXTS], ['알파벳 발음', UNITS]].forEach(function (g) {
      var rows = [];
      g[1].forEach(function (u) {
        var x = un(u.id), a = [], b = [];
        if (x.h && x.h.t) a.push('듣기 ' + x.h.s + '/' + x.h.t);
        ['w', 's'].forEach(function (k) {
          var e = obj(x[k]), n = 0, s = [];
          items(u, k).forEach(function (it, i) { if (!Array.isArray(e[i])) return; n++; if (typeof e[i][0] === 'number') s.push(e[i][0]); if (weak(e[i])) b.push(T.plain(it[0]) + ' ' + shown(u.id, e[i])[0]); });
          if (n) a.push((k === 'w' ? '낱말 ' : '문장 ') + n + '/' + items(u, k).length + (s.length ? ' 평균 ' + avg(s) + '점' : ''));
        });
        if (u.txt && Array.isArray(x.r)) a.push('문단 ' + (typeof x.r[0] === 'number' ? x.r[0] + '점(매끄러움 ' + x.r[4] + '점, ' + span(x.r[5]) + ')' : '읽음(' + span(x.r[5]) + ')'));
        if (!a.length) return;
        rows.push('- ' + nameOf(u) + ': ' + a.join(' · '));
        if (b.length) rows.push('    다시 말해 볼 것: ' + b.join(', '));
      });
      if (rows.length) out = out.concat(['', '==== ' + g[0] + ' ===='], rows);
    });
    out.push('', '==== 이번에 보내는 연습 ' + list.length + '회 ====');
    list.forEach(function (l) { var u = U[l.u]; out.push('[' + dstr(l.t) + '] ' + (u ? nameOf(u) : l.u) + ' · ' + KIND[l.k] + ' ' + (l.k === 'h' ? l.s + '/' + l.n : l.k === 'r' ? (l.s ? l.s + '점' : '스스로 확인') : l.n + '개' + (l.s ? ' · 평균 ' + l.s + '점' : '')) + ' · ' + mins(+l.sec || 0)); });
    return out.join('\n');
  }
  function xm(t, c) { var m = sheet && sheet.querySelector('.xm'); if (m) { m.textContent = t; m.className = 'xm' + (c ? ' ' + c : ''); } }
  function send() {
    var u = portalUser(), nm = u ? u.id : '', bt = sheet && sheet.querySelector('[data-act="send"]'), over = false, now = Date.now(), list = unsent(), o = total(), tm;
    if (!nm) { xm('학습 포탈에 로그인해야 제출할 수 있어요.', 'no'); return; }
    function fail(m) { if (over) return; over = true; clearTimeout(tm); if (bt) bt.disabled = false; xm(m + ' 계속 안 되면 「파일로 저장」으로 받은 파일을 선생님께 보내 주세요.', 'no'); }
    tm = setTimeout(function () { fail('응답이 없어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); }, 60000);
    if (bt) bt.disabled = true;
    xm('보내고 있어요…');
    var pl = { v: 1, kind: 'modelltest', app: 'lehrwerk', appName: 'Aussprachetraining', exam: 'Lehrwerk Aussprachetraining', mt: '기록', module: '학습 기록', name: nm, finished: dstr(now), used: '-', byTime: false, body: report(nm, now, list), speaking: null, count: list.length,
      data: JSON.stringify({ app: 'aussprachetraining', format: 1, student: nm, sentAt: new Date(now).toISOString(), total: { units: o.units, texts: o.texts, hear: [o.hs, o.ht], score: avg(o.sc), said: o.said }, units: S.u, sessions: list }), page: location.href.split('#')[0] };
    try {
      W.fetch(SUBMIT_URL, { method: 'POST', body: JSON.stringify(pl) }).then(function (r) { return r.json(); }).then(function (j) {
        if (over) return;
        if (!j || !j.ok) { fail((j && j.message) || '보내지 못했어요.'); return; }
        over = true; clearTimeout(tm); if (bt) bt.disabled = false;
        put(function () { S.sentAt = now; }); xm(dstr(now) + ' 선생님께 메일로 보냈어요.', 'ok');
      }, function () { fail('서버에 연결하지 못했어요.'); });
    } catch (e) { fail('이 브라우저에서는 보낼 수 없어요.'); }
  }
  function recText() { var u = portalUser(); return report(u ? u.id : '학생', Date.now(), S.log.slice(-40)); }
  function copyRec() {
    var t = recText();
    function hand() { var a = sheet && sheet.querySelector('.xt'); if (a) { a.hidden = false; a.value = t; a.focus(); a.select(); xm('아래 내용을 길게 눌러 복사하세요.'); } }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { xm('기록을 복사했어요.', 'ok'); }, hand); else hand();
  }
  function saveRec() {
    var u = portalUser(), d = new Date(), b = new Blob([recText()], { type: 'text/plain;charset=utf-8' }), l = URL.createObjectURL(b), a = D.createElement('a');
    a.href = l; a.download = ((u ? u.id : '학생') + ' Aussprachetraining ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate())).replace(/[\\/:*?"<>|_]+/g, ' ').replace(/\s+/g, ' ').trim() + '.txt';
    D.body.appendChild(a); a.click(); D.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(l); }, 4000);
    xm('파일을 저장했어요. 이 파일을 선생님께 보내세요.', 'ok');
  }

  /* ───────── 공부하는 법 ───────── */
  function vGuide() {
    title('공부하는 법');
    var ok = pref().ok;
    page(back('#/levels', '레벨') + '<div class="hh"><h1>공부하는 법</h1></div>' +
      '<section class="bx"><h2>알파벳 발음: 소리 하나를 네 단계로</h2><ol><li><b>소리 알기</b> 혀와 입술의 자리를 그림으로 보고, 낱말을 눌러 들어요.</li><li><b>듣고 구별하기</b> 비슷한 두 소리 가운데 어느 쪽인지 골라요. 구별이 되어야 따라 말할 수 있어요.</li><li><b>따라 말하기</b> 낱말을 듣고 마이크를 누른 다음 말해요.</li><li><b>문장 말하기</b> 그 소리가 여러 번 나오는 문장을 말해요.</li></ol></section>' +
      '<section class="bx"><h2>A1 – C1: 글 하나를 세 단계로</h2><ol><li><b>듣기</b> 글을 보며 끝까지 들어요. 「쉬는 곳」을 켜면 어디에서 끊어 읽는지 나와요.</li><li><b>한 문장씩 말하기</b> 문장을 듣고 따라 말해요.</li><li><b>이어서 읽기</b> 글 전체를 한 번에 소리 내어 읽어요. 다 읽고 나면 낱말마다 색이 나오고, 낱말을 누르면 내 소리와 모범 발음을 견줘 들을 수 있어요.</li></ol></section>' +
      '<section class="bx"><h2>점수 읽기</h2><p>점수는 원어민의 소리와 얼마나 비슷한지를 0점에서 100점으로 나타낸 것이에요. 이 앱은 80점이 넘으면 좋은 발음으로 봐요. 글자의 색으로 어느 소리가 달랐는지 볼 수 있어요. 색이 없는 낱말은 점수를 매기지 못한 것이에요.</p><p>「이어서 읽기」에는 「매끄러움」이 함께 나와요. 낱말 사이가 끊기지 않고 고르게 이어졌는지를 본 점수예요. 「멈춘 곳」은 쉼표나 「쉬는 곳」이 아닌데 멈춘 자리예요.</p><p>주변이 시끄럽거나 마이크가 멀면 점수가 낮게 나와요. 같은 낱말도 말할 때마다 몇 점씩 달라지니, 한 번의 점수보다 여러 번 말하면서 나아지는지를 보세요.</p></section>' +
      '<section class="bx"><h2>소리의 모양</h2><p>말한 다음에 나오는 두 그림은 내 소리와 모범 발음의 세기를 같은 시간 길이로 그린 것이에요. 긴 모음을 충분히 길게 냈는지, 자음 사이에 없는 모음이 들어가지 않았는지 비교해 보세요. 「단어의 강세」와 「문장의 멜로디」에서는 높낮이가 선으로 함께 나와요.</p></section>' +
      '<section class="bx"><h2>하루 연습 시간</h2><p>회원은 말하기를 하루 ' + zMin() + '분까지 연습할 수 있어요. 말하는 화면에서 연습한 시간만 세고, 듣기와 소리 설명, 채점을 기다리는 시간은 세지 않아요. 시간은 새벽 4시에 새로 시작돼요.</p></section>' +
      '<section class="bx"><h2>발음 점수</h2>' + (K.on() ? '<button type="button" class="sw" role="switch" aria-checked="' + (ok !== 0) + '" data-act="okswitch"><span>말하고 나서 점수 받기</span><i></i></button>'
        : '<p>' + (K.ended() ? '로그인이 끝났어요. 다시 로그인하면 발음 점수가 나와요.' : '회원으로 로그인하면 말하고 나서 점수가 나와요. 로그인하지 않아도 모범 발음과 번갈아 들으며 연습할 수 있어요.') + '</p>' + joinLinks()) + '</section>' +
      '<div class="actions"><a class="btn pri" href="#/levels">연습 고르기' + IC.go + '</a></div>');
  }

  /* ───────── 누르기 ───────── */
  D.addEventListener('click', function (e) {
    var t = e.target, b, k, v;
    if (!t || !t.closest) return;
    if ((b = t.closest('[data-say]'))) { play([src(b.getAttribute('data-say'), voice())], b, rate()); return; }
    b = t.closest('[data-act]');
    if (!b) return;
    k = b.getAttribute('data-act'); v = b.getAttribute('data-v');
    if (k === 'close') { if (t === sheet || b !== sheet) closeSheet(); return; }
    if (k === 'okswitch') { setPref('ok', pref().ok === 0 ? undefined : 0); b.setAttribute('aria-checked', String(pref().ok !== 0)); return; }
    if (k === 'submit') { openSubmit(); return; }
    if (k === 'send') { send(); return; }
    if (k === 'copyrec') { copyRec(); return; }
    if (k === 'saverec') { saveRec(); return; }
    if (k === 'wipe') { if (W.confirm('이 브라우저에 저장된 발음 훈련 기록을 모두 지울까요? 지운 기록은 되돌릴 수 없어요.')) { S = { v: 1, u: {}, log: [] }; save(); vRecord(); } return; }
    if (Q) {
      var q = Q.qs[Q.i];
      if (k === 'playq') { playQ(b); return; }
      if (k === 'pick' && q && q.a === null) { q.a = +b.getAttribute('data-i'); drawQuiz(); var f = bd().querySelector('[data-act="nextq"]'); if (f) f.focus({ preventScroll: true }); return; }
      if (k === 'hear' && q) { play([src(T.plain(q.p[+b.getAttribute('data-i') * 2]), q.v)], b, rate()); return; }
      if (k === 'nextq') { Q.i++; hush(); drawQuiz(true); return; }
      if (k === 'badq') { startQuiz(Q.u, shuffle(Q.qs.filter(function (x) { return x.a !== x.right; }).map(function (x) { return x.pi; }))); return; }
      if (k === 'againq') { startQuiz(Q.u); return; }
    }
    if (H || L) {
      var w = (H || L).u, pl = D.getElementById('pl');
      if (k === 'hear') { if (b.classList.contains('on-air')) hush(); else hear(w, b, 0); return; }
      if (k === 'sent') { hear(w, null, +b.getAttribute('data-q'), true); return; }
      if (k === 'voice') { setPref('v', v); D.querySelectorAll('[data-act="voice"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === v)); }); if (pl) hear(w, pl, 0); return; }
      if (k === 'flag') { setPref(v, pref()[v] ? undefined : 1); b.setAttribute('aria-pressed', String(!!pref()[v])); if (v === 'slow') { au.defaultPlaybackRate = au.playbackRate = rate(); } else D.getElementById('rt').classList.toggle(v === 'ko' ? 'ko' : 'br', !!pref()[v]); return; }
    }
    if (L) {
      if (k === 'read') readMic();
      else if (k === 'rescore') readSend();
      else if (k === 'word') readWord(b);
      else if (k === 'rmine') { if (b.classList.contains('on-air')) hush(); else hearMine(b); }
      else if (k === 'rself') { L.res.mark = +v; keepRead(); if (+v) drawRead(); else readMic(); }
      else if (k === 'rweak') { ONLY = weakSents().map(function (x) { return item(L.u, 's', x[1]); }); go('#/' + L.u.id + '/2'); }
      else if (k === 'micagain') { b.disabled = true; MIC = 'no'; again(); }
      else if (k === 'scoreon') { setPref('ok', undefined); drawRead(); }
      return;
    }
    if (ENDED && !P) {
      if (k === 'badsay') { openSay({ u: ENDED.u, k: ENDED.k, list: ENDED.bad, i: 0 }); return; }
      if (k === 'againsay') { openSay({ u: ENDED.u, k: ENDED.k, list: ENDED.list, i: 0 }); return; }
    }
    if (!P) return;
    var c = P.list[P.i], my = P;
    if (k === 'mic') mic();
    else if (k === 'micagain') { b.disabled = true; MIC = 'no'; again(); }
    else if (k === 'scoreon') { setPref('ok', undefined); drawSay(); }
    else if (k === 'retry') { P.st = 'idle'; P.res = null; mic(); }
    else if (k === 'next') move(1);
    else if (k === 'prev') move(-1);
    else if (k === 'goto') move(+b.getAttribute('data-i') - P.i || 0);
    else if (k === 'model') play([src(c.au, voice())], b, rate());
    else if (k === 'word') { var i = +b.getAttribute('data-i'), x = P.res && P.res.words && P.res.words[i], on = P.x && P.map && x && x[4] !== undefined; sayWord(b, on ? P.x : null, on ? T.inAll(P.map, x[4] / 100) : 0, on ? T.inAll(P.map, (x[4] + x[5]) / 100) : 0, c.au, i); }
    else if (k === 'mine') { if (P.url) play([P.url], b); }
    else if (k === 'both') { if (P.url) play([P.url, src(c.au, voice()), P.url, src(c.au, voice())], b, 1, 300); }
    else if (k === 'voice') { setPref('v', v); P.model = null; drawSay(); play([src(c.au, v)], D.getElementById('pl'), rate()); }
    else if (k === 'flag') { setPref(v, pref()[v] ? undefined : 1); b.setAttribute('aria-pressed', String(!!pref()[v])); play([src(c.au, voice())], D.getElementById('pl'), rate()); }
    else if (k === 'self') { P.res.mark = +v; keep(c, P.res); if (+v) move(1); else { P.st = 'idle'; P.res = null; mic(); } }
    if (P === my && k === 'goto') return;
  });
  D.addEventListener('keydown', function (e) {
    var k = e.key, tag = e.target && e.target.tagName;
    if (sheet) {
      if (k === 'Escape') { e.preventDefault(); closeSheet(); }
      else if (k === 'Tab') { var l = sheet.querySelectorAll('button:not([disabled]),a[href],textarea:not([hidden])'); if (!l.length) return; var z = e.shiftKey ? l[0] : l[l.length - 1]; if (D.activeElement === z) { e.preventDefault(); (e.shiftKey ? l[l.length - 1] : l[0]).focus(); } }
      return;
    }
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat || /^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    if (Q && Q.qs[Q.i] && Q.qs[Q.i].a === null && /^[1-4]$/.test(k)) { var o = bd().querySelectorAll('.o')[+k - 1]; if (o) { e.preventDefault(); o.click(); } return; }
    if ((k === ' ' || k === 'Enter') && e.target.getAttribute && e.target.getAttribute('data-act') === 'sent') { e.preventDefault(); e.target.click(); return; }
    if (k === ' ' && tag !== 'BUTTON' && tag !== 'A' && tag !== 'SUMMARY') { if (H) { e.preventDefault(); D.getElementById('pl').click(); } else if (L) { e.preventDefault(); if (MIC !== 'no') readMic(); } else if (Q && Q.qs[Q.i]) { e.preventDefault(); playQ(); } else if (P) { e.preventDefault(); if (P.st === 'res') { P.st = 'idle'; P.res = null; } mic(); } }
  });
  W.addEventListener('hashchange', function () { route(); });

  /* 학습 포탈 · 회원 로그인에서 다른 기기의 기록을 받았을 때: 연습하고 있지 않으면 다시 그림 */
  W.SODA_SYNC_BUSY = function () { return !!(R || (P && P.st !== 'idle') || (L && L.st !== 'idle') || (Q && Q.i > 0 && Q.qs[Q.i])); };
  W.SODA_SYNC_RELOAD = function () { load(); if (!P && !Q && !H && !L && !sheet) route(true); return true; };
  if (W.SODAPortal && W.SODAPortal.onChange) W.SODAPortal.onChange(function () { load(); });
  /* 다른 창에서 로그인하거나 로그아웃했을 때: 점수 안내를 새로 */
  var was = K.on();
  function login() { var o = K.on(); if (o === was) return; was = o; seenIn(); if (o && (P || L)) zSend(true); if (P && (P.st === 'idle' || P.st === 'res')) drawSay(); else if (L && (L.st === 'idle' || L.st === 'res')) drawRead(); else if (view && view.v === 'guide') vGuide(); }
  W.addEventListener('storage', login); W.addEventListener('focus', login);
  D.addEventListener('visibilitychange', function () {
    if (D.visibilityState === 'hidden') { hush(); if (R) R.stop(); endLog(); if (P || L) zSend(); }
    else if (P && !Object.keys(P.nw).length) P.t0 = Date.now();
  });
  W.addEventListener('pagehide', function () { if (P || L) zSend(); hush(); if (R) { R.kill(); R = null; } endLog(); });
  if (TEST) W.__aus = { P: function () { return P; }, Q: function () { return Q; }, L: function () { return L; }, H: function () { return H; }, au: au, ZEIT: ZEIT, TEXTS: TEXTS, S: function () { return S; }, srv: srv, T: T, U: U, UNITS: UNITS, readScore: readScore, item: item, endNote: endNote, wantUp: wantUp, src: src, weakList: weakList, K: K, mic: function (v) { if (v !== undefined) setMic(v); return [MIC, ASK, asked]; }, zeit: function (n) { if (n) { zNow().n += n; zTell(); } return [zSum(), zMax, zNow()]; } };
  route();
})();
