/* SODA WIEDERHOLUNG · 오늘 복습 — Sophia Deutsch Akademie
   과정 과제 · 문법 연습 · 변화 훈련 · 오류 클리닉 · 문장 강화 · 받아쓰기 · 뉘앙스 훈련에서 틀린 문항과 내 단어를 1일 · 3일 · 7일 뒤에 한 화면에서 섞어 다시 냅니다.
   화면: 오늘 복습(#/) → 풀기(#/run) → 결과. 일정과 기록 읽기는 ../assets/lern/core.js(SodaLern.q)에 있습니다.

   다른 앱의 기록은 읽기만 하고 고치지 않습니다. 문항은 각 앱의 자료 파일을 그대로 받아 씁니다.
     오류 클리닉  fehlerklinik/assets/data.js(window.FKD)            — 틀린 낱말 누르기 → 고쳐 쓰기(그 앱과 같은 채점)
     변화 훈련    formentrainer/assets/data.js · engine.js(FTD · FTE) — 틀린 칸의 문항을 새로 만들어 냄(그 앱의 엔진이 만들고 채점)
     문법 연습    grammatik/uebungen/U<번호>.json(문항이 들어 있는 HTML) — 고르기 · 빈칸 · 단어 배열 · 바꿔 쓰기 · 틀린 곳 찾기
     문장 강화    satzwerkstatt/assets/data.js · engine.js(SWD · SWE)   — 문형에 맞게 문장 만들기: 조각 배열이나 직접 쓰기(그 앱과 같은 채점)
     받아쓰기     diktattraining/data/saetze.js · assets/grade.js      — 문장 음성을 듣고 받아쓰기(그 앱과 같은 채점)
     뉘앙스 훈련  nuancentraining/data/<세트>.js(window.NU_SETS)        — 고르기 문제(순서 놓기 문제는 복습에 내지 않음)
     과정 과제    localStorage soda-kurs-w:<과정-챕터>                  — 수강생 챕터의 문법 · 어휘 문항(고르기 · 빈칸). 챕터는 잠겨 있어 문항 내용도 그 값에서 읽음
     내 단어      localStorage soda-woerter:v1                          — 뜻을 떠올린 뒤 알아요 · 몰라요
   각 앱의 자료 형식이나 채점 규칙을 바꾸면 이 파일의 해당 부분(A.fk · A.ft · A.sx · A.sw · A.dk · A.nu · A.ku)도 함께 봅니다.

   한 회차: 오늘까지 복습할 문항에서 20개까지, 종류를 번갈아 냅니다. 그날 처음 낸 답만 일정에 적고(맞으면 다음 단계, 틀리면 내일부터 다시),
   틀린 문항은 세 문제 뒤에 한 번 더 냅니다(이 답은 일정에 적지 않음). */
(function () {
  'use strict';
  var L = window.SodaLern, U = window.SodaLernUI;
  if (!L || !U) return;
  var Q = L.q, ICON = U.ICON, esc = L.esc, obj = L.obj, arr = L.arr, num = L.num;
  var app = document.getElementById('app');
  var N_SESSION = 20, AGAIN_GAP = 3;
  var SRC = {
    ku: { ko: '과정 과제', url: 'https://sophiadeutschakademie.github.io/SODA-LERNPORTAL/' },
    fk: { ko: '오류 클리닉', url: 'fehlerklinik/' },
    ft: { ko: '변화 훈련', url: 'formentrainer/' },
    sx: { ko: '문법 연습', url: 'grammatik/#/uebungen' },
    sw: { ko: '문장 강화', url: 'satzwerkstatt/' },
    dk: { ko: '받아쓰기', url: 'diktattraining/' },
    nu: { ko: '뉘앙스 훈련', url: 'nuancentraining/' },
    mw: { ko: '내 단어', url: 'meine-woerter/' }
  };
  var ORDER = ['ku', 'sx', 'ft', 'fk', 'sw', 'dk', 'nu', 'mw'];
  var STAGE = ['1차 복습', '2차 복습', '3차 복습'];
  var TEST = /[?&]wdtest=1(&|$)/.test(location.search);   /* 검사용: window.__wd 로 지금 문항의 정답을 읽음 */
  var P = null;          /* 풀고 있는 회차 */
  var byKey = false;
  document.addEventListener('keydown', function () { byKey = true; }, true);
  document.addEventListener('pointerdown', function () { byKey = false; }, true);

  /* 학습 포탈 저장(sync.js): 쓰는 순간과 푸는 동안에는 페이지를 새로 불러오지 않게 하고, 그 밖에는 화면만 다시 그립니다 */
  window.SODA_SYNC_BUSY = function () { return L.busy() || !!(P && !P.done); };
  window.SODA_SYNC_RELOAD = function () { if (P && !P.done) return false; route(); return true; };

  /* ───────── 도구 ───────── */
  function $(sel, el) { return (el || document).querySelector(sel); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36) + '.' + s.length.toString(36); }
  function cap1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  /* 답 쓰는 칸: 입력 칸 + 확인 단추 + 특수 문자 단추. onSubmit(값)은 확인을 누를 때, 답한 뒤에는 Enter 가 「다음」 */
  function inputBox(host, o) {
    var chars = o.chars || ['ä', 'ö', 'ü', 'ß'];
    host.innerHTML = '<form class="ft-in" autocomplete="off"><label class="vh" for="wd-inp">' + esc(o.label || '답') + '</label>' +
      (o.area ? '<textarea id="wd-inp" class="ft-inp wd-ta" rows="2" lang="de" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"></textarea>'
        : '<input id="wd-inp" class="ft-inp" type="text" lang="de" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done">') +
      '<button type="submit" class="btn pri ft-go">확인</button></form>' +
      '<div class="ft-uml" role="group" aria-label="특수 문자 넣기">' + chars.map(function (c) { return '<button type="button" class="ft-k" data-ch="' + c + '" tabindex="-1">' + c + '</button>'; }).join('') + '</div>' +
      '<p class="ft-in-h"></p>';
    var form = $('form', host), inp = $('#wd-inp', host), um = $('.ft-uml', host), locked = false;
    if (o.placeholder) inp.placeholder = o.placeholder;
    if (o.hint) $('.ft-in-h', host).textContent = o.hint;
    function ins(txt) {
      if (locked) return;
      var s = inp.selectionStart == null ? inp.value.length : inp.selectionStart, t = inp.selectionEnd == null ? s : inp.selectionEnd;
      inp.value = inp.value.slice(0, s) + txt + inp.value.slice(t);
      inp.focus(); try { inp.setSelectionRange(s + txt.length, s + txt.length); } catch (e) {}
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); if (locked) nextItem(); else o.onSubmit(inp.value); });
    if (o.area) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (locked) nextItem(); else o.onSubmit(inp.value); } });
    um.addEventListener('mousedown', function (e) { e.preventDefault(); });
    um.addEventListener('click', function (e) { var b = e.target.closest('[data-ch]'); if (b) ins(b.getAttribute('data-ch')); });
    return {
      input: inp, insert: ins,
      lock: function (ok) { locked = true; inp.readOnly = true; inp.classList.add(ok ? 'is-ok' : 'is-no'); if (!ok) inp.setAttribute('aria-invalid', 'true'); $('.ft-go', host).textContent = '다음'; inp.blur(); }
    };
  }
  function lessonLink(n, name) {
    if (!n) return '';
    return '<a class="ft-les sm" href="' + L.base + 'grammatik/#/L' + esc(n) + '" target="_blank" rel="noopener">' + ICON.book + '<span>Syntalab L' + esc(n) + (name ? ' · ' + esc(name) : '') + '</span></a>';
  }
  function resHead(ok, html) { return '<p class="fb-res ' + (ok ? 'ok' : 'no') + '">' + (ok ? ICON.ok : ICON.no) + html + '</p>'; }

  /* ═════════ 문항 종류마다: load(문항 열쇠들) → has(열쇠) → render(열쇠, 자리, 답했을 때) ═════════ */
  var A = {};

  /* ───── 오류 클리닉 ───── */
  var FK = null;
  function fkNorm(s) {
    return String(s || '').replace(/[’‘`´]/g, "'").replace(/[.!?,;:…]+\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  function fkExact(s) { return String(s || '').replace(/[’‘`´]/g, "'").replace(/[.!?,;:…]+\s*$/, '').replace(/\s+/g, ' ').trim(); }
  function fkMatch(it, given) {
    var g = it.c ? fkExact(given) : fkNorm(given), i, f;
    if (!g) return null;
    for (i = 0; i < it.f.length; i++) { f = it.f[i]; if (it.c ? fkExact(f) === g : fkNorm(f) === g) return f; }
    return null;
  }
  function fkToks(it) {
    var out = [];
    it.p.split(' ').forEach(function (w) { if (w) out.push({ w: w, s: 0 }); });
    it.s.split(' ').forEach(function (w) { if (w) out.push({ w: w, s: 1 }); });
    var m = /^(\S*)([\s\S]*)$/.exec(it.q);
    if (m[1] && out.length) out[out.length - 1].w += m[1];
    m[2].split(' ').forEach(function (w) { if (w) out.push({ w: w, s: 0 }); });
    return out;
  }
  A.fk = {
    load: function () {
      var p = window.FKD ? Promise.resolve() : U.loadScript(L.base + 'fehlerklinik/assets/data.js');
      return p.then(function () {
        if (!window.FKD || !Array.isArray(window.FKD.items)) throw new Error('FKD');
        if (!FK) { FK = { by: {}, ty: {} }; window.FKD.items.forEach(function (x) { FK.by[x.i] = x; }); window.FKD.types.forEach(function (t) { FK.ty[t.k] = t; }); }
      });
    },
    has: function (key) { return !!FK.by[key.slice(3)]; },
    answerOf: function (key) { var it = FK.by[key.slice(3)]; return { kind: 'fk', span: fkToks(it).map(function (x) { return x.s; }).indexOf(1), fix: it.f[0] }; },
    render: function (key, host, done) {
      var it = FK.by[key.slice(3)], tk = fkToks(it), hit = false, stage = 'find', box = null, ty = FK.ty[it.t];
      host.innerHTML = '<div class="fk-meta"><span class="chip g">' + esc(it.l) + '</span><span class="fk-ty">' + esc(ty ? ty.ko : '') + '</span></div>' +
        '<p class="ft-ask">틀린 낱말을 눌러 보세요<small>빠진 말이 있으면 그 옆 낱말을 눌러요.</small></p>' +
        '<p class="ft-sent fk-sent" lang="de">' + tk.map(function (x, i) { return '<button type="button" class="fk-w" data-k="' + i + '">' + esc(x.w) + '</button>'; }).join(' ') + '</p>' +
        '<p class="fk-ko"><span class="fk-lab">뜻</span>' + esc(it.k) + '</p><p class="fk-find" role="status"></p>' +
        '<div class="ft-ans" hidden></div><div class="ft-fb"></div>';
      var sent = $('.fk-sent', host), ans = $('.ft-ans', host), fb = $('.ft-fb', host);
      sent.addEventListener('click', function (e) {
        var b = e.target.closest('.fk-w');
        if (!b || stage !== 'find') return;
        var k = +b.getAttribute('data-k');
        hit = !!tk[k].s; stage = 'fix';
        sent.querySelectorAll('.fk-w').forEach(function (w, i) { w.disabled = true; if (tk[i].s) w.classList.add('is-span'); if (i === k) w.classList.add(hit ? 'is-hit' : 'is-miss'); });
        $('.fk-find', host).innerHTML = hit ? '<span class="ok">' + ICON.ok + '찾았어요.</span> 이제 바르게 고쳐 써요.'
          : '<span class="no">' + ICON.no + '틀린 곳은 빨갛게 표시한 곳이에요.</span> 바르게 고쳐 써요.';
        $('.ft-ask', host).innerHTML = '틀린 곳을 고쳐 쓰세요';
        ans.hidden = false;
        box = inputBox(ans, { label: '고친 말', placeholder: '고친 말', chars: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'], hint: '빨간 부분이 칸에 들어 있어요. 그 자리에 들어갈 말로 고치세요.', onSubmit: check });
        box.input.value = it.s;
        box.input.focus({ preventScroll: true });
        try { box.input.select(); } catch (er) {}
      });
      function check(given) {
        if (stage !== 'fix') return;
        if (!String(given).trim()) { box.input.focus(); return; }
        var fix = fkMatch(it, given), fixOk = !!fix, ok = fixOk && hit, show = fix || it.f[0], head;
        stage = 'done';
        box.lock(fixOk);
        if (ok) head = resHead(true, '맞았어요');
        else if (fix) head = resHead(false, '고친 말은 맞았어요. 틀린 곳은 다른 낱말이었어요');
        else head = resHead(false, '정답은 <span class="ft-answ" lang="de">' + esc(it.f[0]) + '</span>');
        var mine = !fix ? '<p class="ft-mine">쓴 답 <span lang="de">' + esc(given) + '</span></p>' : '';
        var others = it.f.filter(function (x) { return x !== show; });
        var alts = others.length ? '<p class="ft-alt">이것도 맞아요: ' + others.map(function (a) { return '<span lang="de">' + esc(a) + '</span>'; }).join(' · ') + '</p>' : '';
        if (fix && !it.c) {
          var g = fkExact(given);
          if (g !== fix && cap1(g) !== cap1(fix)) alts = '<p class="ft-alt ft-tip">정확한 표기 <span lang="de">' + esc(fix) + '</span><small>' +
            (g.toLowerCase() !== fix.toLowerCase() ? 'ä · ö · ü · ß를 그대로 써요' : '대문자 · 소문자를 구별해요(명사는 대문자로)') + '</small></p>' + alts;
        }
        fb.innerHTML = head + mine + '<p class="ft-full" lang="de">' + esc(it.p) + '<span class="fk-o">' + esc(show) + '</span>' + esc(it.q) + '</p>' + alts +
          '<p class="fk-name"><span class="fk-lab">실수</span>' + it.h + '</p>' +
          '<ul class="ft-why"><li>' + it.w + '</li>' + (it.r ? '<li class="fk-kr"><span class="fk-lab">왜 헷갈릴까</span>' + it.r + '</li>' : '') + '</ul>' +
          '<div class="ft-fb-l">' + lessonLink(it.L, obj(window.FKD.lessons)[it.L]) + '</div>';
        done(ok);
      }
    }
  };

  /* ───── 문장 강화 ─────
     satzwerkstatt/assets/data.js(SWD)의 문항을 그 앱의 풀기 화면처럼 냅니다: 기본 문장(만들기 문항은 한국어 뜻) + 제시어 → 조각 배열이나 직접 쓰기.
     채점과 풀이 글은 그 앱의 engine.js(SWE)를 씁니다. 문장으로는 맞지만 이 문형의 구조가 아닌 답은 그 앱처럼 틀림으로 셉니다.
     답하는 방식은 문장 강화에서 이 기기 종류로 고른 것(soda-satz:set)을 따르고, 여기서 바꾸면 이 화면을 닫을 때까지만 갑니다(그 설정은 고치지 않음). */
  var SW = null;
  var SW_TOUCH = (function () { try { return !!(window.matchMedia && matchMedia('(pointer:coarse)').matches) || window.innerWidth <= 620; } catch (e) { return false; } })();
  var SW_S20 = 'viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var SW_ICON = {
    key: '<svg ' + SW_S20 + '><rect x="2.5" y="5.5" width="15" height="9" rx="2"/><path d="M5.5 8.5h.01M8.5 8.5h.01M11.5 8.5h.01M14.5 8.5h.01M6.5 11.5h7"/></svg>',
    tiles: '<svg ' + SW_S20 + '><rect x="2.5" y="4" width="9" height="5" rx="1.4"/><rect x="14" y="4" width="3.5" height="5" rx="1.4"/><rect x="2.5" y="11" width="4.5" height="5" rx="1.4"/><rect x="9.5" y="11" width="8" height="5" rx="1.4"/></svg>'
  };
  var SW_LEGEND = '<p class="sw-leg"><span class="sw-v">색칠</span> 동사 · <b class="sw-k">밑줄</b> 연결어 · 넣은 말</p>';
  var SW_LAT = /[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9'’\-]*(?: [A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß0-9'’\-]*)*/g;
  function swMix(t) {   /* 한국어와 독일어가 섞인 제시어: 독일어 낱말 묶음만 lang 표시 */
    var out = '', last = 0, m;
    t = String(t == null ? '' : t); SW_LAT.lastIndex = 0;
    while ((m = SW_LAT.exec(t))) { out += esc(t.slice(last, m.index)) + '<span lang="de">' + esc(m[0]) + '</span>'; last = m.index + m[0].length; }
    return out + esc(t.slice(last));
  }
  /* 제시어와 그 뜻(문형의 gl. 문장 강화와 같음) */
  function swCue(s, c) { var g = s.gl && s.gl[c]; return '<span class="sw-cue sw-t">' + swMix(c) + (g ? '<small>' + esc(g) + '</small>' : '') + '</span>'; }
  function swDe(a) { return a.map(function (t) { return '<span class="sw-de" lang="de">' + esc(t) + '</span>'; }).join(' · '); }
  function swInMode() {   /* 't' 조각 배열 · 'w' 직접 쓰기 */
    if (SW.mode) return SW.mode;
    var m = obj(obj(L.get('soda-satz:set')).in)[SW_TOUCH ? 't' : 'd'];
    return m === 't' || m === 'w' ? m : (SW_TOUCH ? 't' : 'w');
  }
  function swSkel(s) {   /* 구조 그림의 자리 이름만 */
    return '<span class="sw-sk" role="img" aria-label="구조">' + arr(s.slots).map(function (row) {
      var cells = arr(row).filter(function (c) { return c && c[0]; });
      return cells.length ? '<span class="sw-sk-r">' + cells.map(function (c) { return '<i class="sw-t' + (c[2] ? ' ' + c[2] : '') + '">' + c[0] + '</i>'; }).join('') + '</span>' : '';
    }).join('') + '</span>';
  }
  /* 섞은 조각이 쓰지 않는 조각을 빼고 보면 모범 문장 순서 그대로인지(문장 강화와 같음) */
  function swInOrder(it, order) {
    if (it.t.length < 2) return false;
    var rest = (it.x || []).slice();
    return order.filter(function (t) { var k = rest.indexOf(t); if (k < 0) return true; rest.splice(k, 1); return false; }).join('\n') === it.t.join('\n');
  }
  function swDiffHTML(d) { return d.g.map(function (x) { return x[1] ? esc(x[0]) : '<span class="sw-dx">' + esc(x[0]) + '</span>'; }).join(' '); }
  /* 쓴 답과 모범 문장의 차이를 한두 줄로: 낱말은 같고 자리만 다르면 자리만, 낱말이 다르면 확인할 낱말을 알려 줌 */
  function swDiffNote(d) {
    var E = window.SWE;
    var gx = d.g.filter(function (x) { return !x[1]; }).map(function (x) { return E.fold(x[0]); }).sort();
    var tw = d.t.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; });
    var tx = tw.map(E.fold).sort();
    if (!gx.length && !tx.length) return '';
    if (gx.join(' ') === tx.join(' ')) return '<p class="sw-dn">빨간 낱말의 자리가 달라요.</p>';
    return (gx.length ? '<p class="sw-dn">빨간 낱말은 모범 문장과 다르거나 자리가 달라요.</p>' : '') +
      (tw.length > 4 ? '<p class="sw-dn">모범 문장과 다른 낱말이 ' + tw.length + '개 있어요.</p>'
        : tw.length ? '<p class="sw-dn">모범 문장에서 확인할 낱말: <span lang="de">' + tw.map(esc).join(' · ') + '</span></p>' : '');
  }
  A.sw = {
    load: function () {
      var b = L.base + 'satzwerkstatt/assets/';
      return Promise.all([window.SWD ? null : U.loadScript(b + 'data.js'), window.SWE ? null : U.loadScript(b + 'engine.js')]).then(function () {
        var D = window.SWD;
        if (!D || !Array.isArray(D.items) || !Array.isArray(D.structs) || !Array.isArray(D.bases) || !window.SWE) throw new Error('SWD');
        if (!SW) {
          SW = { by: {}, st: {}, ba: {}, mode: '' };
          D.items.forEach(function (x) { SW.by[x.i] = x; });
          D.structs.forEach(function (s) { SW.st[s.k] = s; });
          D.bases.forEach(function (x) { SW.ba[x.i] = x; });
        }
      });
    },
    has: function (key) { var it = SW.by[key.slice(3)]; return !!(it && SW.st[it.s] && SW.ba[it.b]); },
    answerOf: function (key) { var it = SW.by[key.slice(3)]; return { kind: 'sw', text: window.SWE.plain(it.a[0]), tiles: it.t.slice(), make: !!it.m, mode: swInMode() }; },
    render: function (key, host, done) {
      var E = window.SWE, D = window.SWD, it = SW.by[key.slice(3)], s = SW.st[it.s], b = SW.ba[it.b];
      /* 조각이 우연히 모범 문장 순서로 섞였으면(쓰지 않는 조각은 빼고 봄) 다시 섞음 */
      var order = shuffle(it.t.concat(it.x || []));
      for (var tries = 0; tries < 10 && swInOrder(it, order); tries++) shuffle(order);
      var st = { stage: 'ans', in: '', line: [], bank: order.map(function (t) { return { t: t, u: false }; }) };
      host.innerHTML = '<div class="fk-meta"><span class="chip g">' + esc(s.l) + '</span><span class="fk-ty sw-t">' + s.t1 + '</span></div>' +
        '<div class="sw-base' + (it.m ? ' make' : '') + '" role="group" aria-label="' + (it.m ? '이 뜻의 문장' : '기본 문장') + '">' +
        (it.m ? '' : '<p class="sw-base-de" lang="de">' + esc(b.b) + '</p>') + '<p class="sw-base-ko">' + esc(b.k) + '</p></div>' +
        '<div class="sw-task">' + (it.c ? swCue(s, it.c) : '') + '<p class="sw-ask">' + esc(it.m ? D.askMake : s.ask) + '</p></div>' +
        '<div class="sw-ans"></div><div class="ft-fb"></div>';
      var ans = $('.sw-ans', host), fb = $('.ft-fb', host);
      function reset() { st.line = []; st.bank.forEach(function (x) { x.u = false; }); }
      /* 조각 배열로 만든 답: 답 줄과 똑같이 첫 조각의 첫 글자는 대문자로 */
      function lineText() { return st.line.map(function (bi, i) { return i === 0 ? cap1(st.bank[bi].t) : st.bank[bi].t; }).join(' '); }
      function drawTiles(fin) {
        var line = $('.sw-line', ans), bank = $('.sw-bank', ans);
        if (!line || !bank) return;
        line.innerHTML = st.line.length ? st.line.map(function (bi, i) {
          return '<button type="button" class="sw-tile on" data-li="' + i + '" lang="de"' + (fin ? ' disabled' : '') + '>' + esc(i === 0 ? cap1(st.bank[bi].t) : st.bank[bi].t) + '</button>';
        }).join('') : '<span class="sw-line-ph">아래 조각을 차례로 눌러 문장을 만드세요</span>';
        bank.innerHTML = st.bank.map(function (x, i) {
          return '<button type="button" class="sw-tile' + (x.u ? ' used' : '') + '" data-bi="' + i + '" lang="de"' + (x.u || fin ? ' disabled' : '') + (x.u ? ' aria-hidden="true" tabindex="-1"' : '') + '>' + esc(x.t) + '</button>';
        }).join('');
      }
      function drawInput(focusIt) {
        var m = st.in = swInMode(), extra = (it.x || []).length;
        if (m === 't') {
          ans.innerHTML = '<div class="sw-line" role="group" aria-label="만든 문장"></div><div class="sw-bank" role="group" aria-label="성분 조각"></div>' +
            (extra ? '<p class="ft-in-h">쓰지 않는 조각이 ' + extra + '개 섞여 있어요.</p>' : '') +
            '<div class="sw-act"><button type="button" class="sw-sw" data-in="w">' + SW_ICON.key + '<span>직접 쓰기</span></button>' +
            '<button type="button" class="btn sec" data-sw="clear">지우기</button><button type="button" class="btn pri" data-sw="check">확인</button></div>';
          drawTiles();
          if (focusIt && byKey) { var bt = $('.sw-bank .sw-tile', ans); if (bt) bt.focus({ preventScroll: true }); }
          return;
        }
        /* 만들기 문항은 직접 쓸 때도 주어진 말(성분 조각)을 보여 줌 */
        var given = it.m ? '<div class="sw-given"><p lang="de" aria-label="주어진 말">' + st.bank.map(function (x) { return '<span>' + esc(x.t) + '</span>'; }).join('') + '</p>' +
          (extra ? '<p class="ft-in-h">쓰지 않는 말이 ' + extra + '개 섞여 있어요.</p>' : '') + '</div>' : '';
        ans.innerHTML = given + '<form class="sw-form" autocomplete="off"><label class="vh" for="sw-inp">만든 문장</label>' +
          '<textarea id="sw-inp" class="sw-ta" rows="2" lang="de" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="문장을 쓰세요"></textarea>' +
          '<div class="ft-uml" role="group" aria-label="특수 문자 넣기">' + ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map(function (c) {
            return '<button type="button" class="ft-k" data-ch="' + c + '" tabindex="-1">' + c + '</button>';
          }).join('') + '</div>' +
          '<div class="sw-act"><button type="button" class="sw-sw" data-in="t">' + SW_ICON.tiles + '<span>조각 배열</span></button><button type="submit" class="btn pri">확인</button></div></form>';
        var f = $('form', ans), inp = $('#sw-inp', ans), um = $('.ft-uml', ans);
        var growInp = function () { inp.style.height = 'auto'; inp.style.height = (inp.scrollHeight + 2) + 'px'; };   /* 글이 길어지면 칸이 따라 커짐(문장 강화와 같음) */
        inp.addEventListener('input', growInp);
        f.addEventListener('submit', function (e) { e.preventDefault(); if (st.stage === 'ans') check(inp.value); });
        inp.addEventListener('keydown', function (e) {   /* Enter = 확인(줄바꿈 없음), 답한 뒤에는 「다음」 */
          if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (st.stage === 'ans') check(inp.value); else nextItem(); }
        });
        um.addEventListener('mousedown', function (e) { e.preventDefault(); });
        um.addEventListener('click', function (e) {
          var k = e.target.closest('[data-ch]');
          if (!k || st.stage !== 'ans') return;
          var a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
          inp.value = inp.value.slice(0, a) + k.getAttribute('data-ch') + inp.value.slice(z);
          growInp();
          inp.focus(); try { inp.setSelectionRange(a + 1, a + 1); } catch (er) {}
        });
        if (!SW_TOUCH || focusIt) inp.focus({ preventScroll: true });
      }
      function tap(t) {
        var foc;
        if (t.hasAttribute('data-bi')) {
          var bi = +t.getAttribute('data-bi');
          if (st.bank[bi].u) return;
          st.bank[bi].u = true; st.line.push(bi);
          drawTiles();
          if (byKey) { foc = $('.sw-bank .sw-tile:not(.used)', ans) || $('[data-sw="check"]', ans); if (foc) foc.focus({ preventScroll: true }); }
        } else if (t.hasAttribute('data-li')) {
          st.bank[st.line[+t.getAttribute('data-li')]].u = false; st.line.splice(+t.getAttribute('data-li'), 1);
          drawTiles();
          if (byKey) { foc = $('.sw-line .sw-tile', ans) || $('.sw-bank .sw-tile:not(.used)', ans); if (foc) foc.focus({ preventScroll: true }); }
        }
      }
      ans.addEventListener('click', function (e) {
        if (st.stage !== 'ans') return;
        var t = e.target.closest('.sw-tile, [data-in], [data-sw]');
        if (!t || t.disabled) return;
        if (t.classList.contains('sw-tile')) { if (st.in === 't') tap(t); return; }
        if (t.hasAttribute('data-in')) {   /* 답하는 방식 바꾸기: 조각 배열 ↔ 직접 쓰기 */
          var m0 = t.getAttribute('data-in');
          if (m0 !== st.in) { SW.mode = m0; reset(); drawInput(true); }
          return;
        }
        if (t.getAttribute('data-sw') === 'clear') { reset(); drawTiles(); }
        else check(lineText());
      });
      P.keys = function (e) {   /* 조각 배열: Backspace = 마지막 조각 빼기, Enter = 확인(조각 · 단추 위에서는 그 단추) */
        if (st.stage !== 'ans' || st.in !== 't') return false;
        if (e.key === 'Backspace' && st.line.length) { st.bank[st.line.pop()].u = false; drawTiles(); return true; }
        if (e.key === 'Enter' && !(e.target && e.target.tagName === 'BUTTON')) { check(lineText()); return true; }
        return false;
      };
      function check(given) {
        if (st.stage !== 'ans') return;
        given = String(given == null ? '' : given).replace(/\s+/g, ' ').trim();
        var inp = $('#sw-inp', ans), line = $('.sw-line', ans);
        if (!given) {
          if (inp) inp.focus();
          if (line) { line.classList.remove('nudge'); void line.offsetWidth; line.classList.add('nudge'); }
          return;
        }
        var hit = E.match(it, given), ok = hit >= 0, off = !ok && E.off(it, given) >= 0, typed = st.in === 'w';
        st.stage = 'done';
        if (inp) { inp.readOnly = true; inp.classList.add(ok ? 'is-ok' : 'is-no'); if (!ok) inp.setAttribute('aria-invalid', 'true'); inp.blur(); }
        if (line) { line.classList.add(ok ? 'is-ok' : 'is-no'); drawTiles(true); $('.sw-bank', ans).hidden = true; }
        ans.querySelectorAll('.sw-act, .ft-uml, .ft-in-h, .sw-given').forEach(function (x) { x.hidden = true; });
        var show = ok ? hit : (off ? 0 : E.closest(it, given)), model = it.a[show], mp = E.plain(model);
        var head = ok ? resHead(true, '맞았어요')
          : off ? '<p class="fb-res no off">' + ICON.no + '문장은 되지만, 이 문형의 구조가 아니에요</p>'
            : resHead(false, '모범 문장과 견주어 보세요');
        var mine = '';
        if (!ok) {
          var d = E.diff(given, mp);
          mine = '<p class="sw-mine"><span class="sw-lab">쓴 답</span><span class="sw-mine-t" lang="de">' + (off ? esc(given) : swDiffHTML(d)) + '</span></p>' + (off ? '' : swDiffNote(d));
          /* 틀린 까닭을 구조 규칙과 쓰지 않는 조각의 까닭으로(문장 강화의 engine.js diagnose) */
          var rules = !off && E.diagnose ? E.diagnose(it, given, b.b, true) : [];
          if (rules.length) mine += '<ul class="sw-rules">' + rules.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
        }
        var tips = '';
        if (ok && typed) {
          var sp = E.spelling(given, mp);
          if (sp.length) tips += '<p class="ft-alt ft-tip">정확한 표기 <span lang="de">' + sp.slice(0, 4).map(function (x) { return esc(x[1]); }).join(' · ') + '</span><small>' +
            (sp.some(function (x) { return x[0].toLowerCase() !== x[1].toLowerCase(); }) ? swDe(['ä', 'ö', 'ü', 'ß']) + ' 글자를 그대로 써요' : '명사는 대문자로 써요') + '</small></p>';
          if (E.commas(given) < E.commas(mp)) tips += '<p class="ft-alt ft-tip">쉼표 <small>모범 문장의 쉼표 자리를 확인하세요</small></p>';
        }
        var others = it.a.filter(function (x, i) { return i !== show; });
        var alts = others.length ? '<p class="ft-alt">이것도 맞아요: ' + others.slice(0, 3).map(function (a) { return '<span lang="de">' + esc(E.plain(a)) + '</span>'; }).join(' · ') +
          (others.length > 3 ? ' 외 ' + (others.length - 3) + '개' : '') + '</p>' : '';
        /* 완성 문장의 뜻(기본 문장의 뜻과 다를 때) */
        fb.innerHTML = head + mine + '<p class="ft-full sw-full" lang="de">' + E.html(model) + '</p>' + (!it.m && it.k ? '<p class="sw-mean">' + esc(it.k) + '</p>' : '') + SW_LEGEND + tips + alts +
          '<div class="sw-why"><span class="sw-lab">구조</span>' + swSkel(s) + '<ul class="ft-why"><li>' + s.note + '</li>' + (it.n ? '<li>' + it.n + '</li>' : '') + '</ul></div>' +
          '<div class="ft-fb-l wd-sw-l">' + lessonLink(s.L, obj(D.lessons)[s.L]) +
          '<a class="ft-les sm" href="' + L.base + 'satzwerkstatt/#/s/' + esc(s.k) + '" target="_blank" rel="noopener">' + SW_ICON.tiles + '<span>문장 강화 · ' + esc(s.tp) + '</span></a></div>';
        done(ok);
      }
      drawInput(false);
    }
  };

  /* ───── 변화 훈련 ───── */
  var FT = null, FT_OPT = { 'case': 'cases', vcls: 'vcls', pcls: 'pcls', tcls: 'tcls', ptense: 'ptense', pxt: 'pxt' };
  function ftParse(key) { var s = key.slice(3), i = s.indexOf('|'); return { id: s.slice(0, i), cell: s.slice(i + 1) }; }
  /* 그 칸의 문항 하나. 범위(격 · 동사 종류 …)는 모두 켜고 그 칸만 무게를 줍니다. 칸이 없어졌으면 null */
  function ftGen(key) {
    var p = ftParse(key), E = FT.E, d = E.BY[p.id], o = {}, w = {}, t, it;
    if (!d) return null;
    if (d.opt && E.OPTS[d.opt] && FT_OPT[d.opt]) o[FT_OPT[d.opt]] = E.OPTS[d.opt].map(function (x) { return x.k; });
    w[p.cell] = 1; o.weights = w;
    for (t = 0; t < 8; t++) { try { it = E.gen(p.id, o, FT.R, FT.recent); } catch (e) { it = null; } if (it && it.cell === p.cell) { FT.recent.push(it.sig); if (FT.recent.length > 30) FT.recent.shift(); return it; } }
    return null;
  }
  /* 빈칸에 붙은 글자(앞의 어간, 뒤의 쉼표 · 마침표)는 빈칸과 같은 줄에 둔다(.ft-nb). */
  function ftSent(it, st) {
    var end = it.padPre ? ' end' : '';
    return it.parts.map(function (p) { return typeof p === 'string' ? esc(p) : '\u0001' + p.b + '\u0001'; }).join('')
      .replace(/([^\s\u0001]*)\u0001(\d+)\u0001([.,!?:;\u2026\u201c\u201d)]*)/g, function (m, pre, b, suf) {
        var g = st ? '<span class="ft-bl f ' + (st.ok ? 'ok' : 'no') + end + '">' + esc(it.fills[b]) + '</span>'
          : '<span class="ft-bl' + end + '"><span class="vh">빈칸</span></span>';
        return pre || suf ? '<span class="ft-nb">' + pre + g + suf + '</span>' : g;
      });
  }
  function ftCue(it, d) {
    var a = [];
    if (it.chips) {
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
  function ftTable(t, verb) {
    if (!t) return '';
    return '<div class="ft-tb' + (verb ? ' v' : '') + '"><b class="ft-tb-h">' + esc(t.h) + '</b><table><tbody>' + t.rows.map(function (r) {
      return '<tr' + (r[2] ? ' class="hit"' : '') + (r[3] ? ' class="dim"' : '') + '><th scope="row">' + esc(r[0]) + '</th><td lang="de">' + esc(r[1]) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  A.ft = {
    load: function () {
      var p = window.FTD ? Promise.resolve() : U.loadScript(L.base + 'formentrainer/assets/data.js');
      return p.then(function () { return window.FTE ? null : U.loadScript(L.base + 'formentrainer/assets/engine.js'); }).then(function () {
        if (!window.FTD || !window.FTE) throw new Error('FTE');
        if (!FT) { var E = window.FTE.init(window.FTD), a = new Uint32Array(1); try { crypto.getRandomValues(a); } catch (e) { a[0] = Math.random() * 4294967295; } FT = { E: E, R: E.rng(a[0] >>> 0), recent: [], it: {}, cur: null }; }
      });
    },
    has: function (key) { var it = ftGen(key); if (it) FT.it[key] = it; return !!it; },
    answerOf: function () { var it = FT.cur; return it ? { kind: 'ft', input: it.input, ans: it.ans, pad: it.pad || null } : null; },
    render: function (key, host, done) {
      var E = FT.E, p = ftParse(key), d = E.BY[p.id], it = FT.it[key] || ftGen(key), answered = false, box = null;
      delete FT.it[key];
      if (!it) { host.innerHTML = '<p class="ft-err">이 문항은 지금 낼 수 없어요.</p>'; done(null); return; }
      FT.cur = it;
      host.innerHTML = '<div class="fk-meta"><span class="chip g">' + esc(d.lv) + '</span><span class="fk-ty">' + esc(d.ko) + ' · ' + esc(it.cellKo) + '</span></div>' +
        '<p class="ft-ask">' + esc(d.ask) + '</p><div class="ft-cue">' + ftCue(it, d) + '</div>' +
        (it.src ? '<p class="ft-src">' + (d.srcL ? '<span class="ft-src-l">' + esc(d.srcL) + '</span>' : '') + '<span class="ft-src-t" lang="de">' + esc(it.src) + '</span></p>' : '') +
        '<p class="ft-sent" lang="de">' + ftSent(it, null) + '</p><div class="ft-ans"></div><div class="ft-fb" role="status"></div>';
      var ans = $('.ft-ans', host), fb = $('.ft-fb', host);
      if (it.input === 'pad') {
        var cols = it.pad.length > 6 ? 4 : it.pad.length === 5 && !it.pad.some(function (x) { return x.length > 4; }) ? 5 : 3;
        ans.innerHTML = '<div class="ft-pad c' + cols + '" role="group" aria-label="보기">' + it.pad.map(function (x, i) {
          return '<button type="button" class="ft-o" data-o="' + i + '"><span class="k" aria-hidden="true">' + (i + 1) + '</span><span class="w" lang="de">' + esc((it.padPre || '') + x) + '</span></button>';
        }).join('') + '</div>';
        ans.addEventListener('click', function (e) { var b = e.target.closest('.ft-o'); if (b && !answered) answer(it.pad[+b.getAttribute('data-o')]); });
        P.keys = function (e) { var n = +e.key; if (!answered && n >= 1 && n <= it.pad.length) { answer(it.pad[n - 1]); return true; } return false; };
      } else {
        box = inputBox(ans, { placeholder: it.two ? '낱말 ' + (it.two + 1) + '개를 차례로' : '답을 쓰세요', onSubmit: answer,
          hint: it.two ? (d.eg ? d.eg : d.id === 'perf' ? '예: hat gemacht · ist gefahren' : d.id === 'pass' ? '빈칸에 들어갈 말을 모두 쓰세요.' : it.form === 'würde + 원형' ? '예: würde fahren' : d.id === 'imp' ? '예: mach auf' : '') : '' });
        box.input.focus({ preventScroll: true });
      }
      function answer(given) {
        if (answered) return;
        if (it.input === 'text' && !String(given).trim()) { box.input.focus(); return; }
        var res = E.check(it, given);
        answered = true;
        $('.ft-sent', host).innerHTML = ftSent(it, res);
        if (it.input === 'pad') {
          ans.querySelectorAll('.ft-o').forEach(function (b) { var x = it.pad[+b.getAttribute('data-o')]; b.disabled = true; if (x === it.ans) b.classList.add('is-ok'); else if (x === given) b.classList.add('is-no'); });
        } else box.lock(res.ok);
        var head = res.ok ? resHead(true, '맞았어요') : resHead(false, '정답은 <span class="ft-answ" lang="de">' + esc((it.padPre || '') + it.ans) + '</span>');
        var mine = !res.ok ? '<p class="ft-mine">' + (it.input === 'pad' ? '고른 답' : '쓴 답') + ' <span lang="de">' + esc((it.padPre && given ? it.padPre : '') + given) + '</span></p>' : '';
        var alts = '';
        if (it.input === 'text') {
          var others = it.alts.filter(function (a) { return E.norm(a) !== E.norm(res.ok ? given : it.ans); });
          if (others.length) alts = '<p class="ft-alt">이것도 맞아요: ' + others.map(function (a) { return '<span lang="de">' + esc(a) + '</span>'; }).join(' · ') + '</p>';
          if (res.ok) {
            var g = String(given).replace(/[,;…]|\.{2,}/g, ' ').replace(/[!.?。]+\s*$/, '').replace(/\s+/g, ' ').trim(), n = E.norm(g), a0 = null;
            it.alts.forEach(function (x) { if (!a0 && E.norm(x) === n) a0 = x; });
            if (a0 && g !== a0 && E.cap(g) !== E.cap(a0)) alts = '<p class="ft-alt ft-tip">정확한 표기 <span lang="de">' + esc(a0) + '</span><small>' +
              (g.toLowerCase() !== a0.toLowerCase() ? 'ä · ö · ü · ß를 그대로 써요' : '대문자 · 소문자를 구별해요(명사는 대문자로)') + '</small></p>' + alts;
          }
        }
        fb.innerHTML = head + mine + '<p class="ft-full" lang="de">' + esc(res.full) + '</p>' + alts +
          '<ul class="ft-why">' + arr(it.why).map(function (w) { return '<li>' + w + '</li>'; }).join('') + '</ul>' +
          ftTable(it.table || it.para, !!it.para) + '<div class="ft-fb-l">' + arr(d.link).map(function (n) { return lessonLink(n, ''); }).join(' ') + '</div>';
        done(res.ok);
      }
    }
  };

  /* ───── 문법 연습(Grammatikübungen) ───── */
  var UX = {};   /* 연습 번호 → Promise<문항이 든 문서> */
  function nz(s) {
    return String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/^[\s.,!?;:]+|[\s.,!?;:]+$/g, '').replace(/\s+/g, ' ');
  }
  function nzs(s) {
    return String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[.,!?;:"„“”'’‘‚«»`´]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function uxOk(n) { return /^(\d{2}|W\d{1,2})$/.test(n); }
  function uxDoc(n) {
    if (!UX[n]) {
      UX[n] = U.fetchJSON(L.base + 'grammatik/uebungen/' + (/^W/.test(n) ? n : 'U' + n) + '.json').then(function (html) {
        if (typeof html !== 'string') throw new Error('ux');
        return new DOMParser().parseFromString('<!DOCTYPE html><html><body>' + html + '</body></html>', 'text/html');
      });
      UX[n].catch(function () { delete UX[n]; });
    }
    return UX[n];
  }
  function sxParse(key) { var m = /^sx:([^:]+):([0-9a-f]+)$/.exec(key); return m ? { n: m[1], id: m[2] } : null; }
  function sxAns(el) { try { var a = JSON.parse(el.getAttribute('data-a')); return Array.isArray(a) ? a : null; } catch (e) { return null; } }
  /* 저장된 답이 틀렸는가: true 틀림(답만 본 문항 포함) · false 맞음 · null 아직 확인하지 않음 */
  function sxWrong(el, rec) {
    if (!el || !rec || typeof rec !== 'object') return null;
    if (rec.p) return true;
    var t = el.getAttribute('data-t') || 'mc', A0, b, s, v, words;
    if (t === 'mc') { if (typeof rec.k !== 'number') return null; b = el.querySelector('.qo[data-k="' + rec.k + '"]'); return b ? b.getAttribute('data-c') !== '1' : null; }
    if (t === 'err') { if (typeof rec.w !== 'number') return null; return String(rec.w) !== el.getAttribute('data-x'); }
    if (!rec.c) return null;
    A0 = sxAns(el);
    if (!A0) return null;
    if (t === 'fill') { v = arr(rec.v); return !A0.every(function (alts, k) { var x = nz(v[k] || ''); return !!x && arr(alts).some(function (a) { return nz(a) === x; }); }); }
    if (t === 'tr') { s = nzs(rec.v || ''); return !(s && A0.some(function (a) { return nzs(a) === s; })); }
    if (t === 'order') {
      words = {};
      el.querySelectorAll('.qc').forEach(function (c) { words[c.getAttribute('data-i')] = c.textContent; });
      s = arr(rec.b).map(function (i) { return words[i] || ''; }).join(' ');
      return !(s.trim() && A0.some(function (a) { return nz(a) === nz(s); }));
    }
    return null;
  }
  /* 문법 연습의 저장된 답에서 틀린 문항 찾기(연습 파일을 받아 채점). 답이 바뀐 연습만 다시 봅니다. 새로 넣은 문항 수 */
  function scanSx() {
    var u = obj(obj(L.get('sda-lehrwerk-grammatik-ueb-v1')).u), o = Q.load(), first = !o.s.sx, snap = obj(o.s.sx), jobs = [];
    Object.keys(u).forEach(function (n) {
      if (!uxOk(n)) return;
      var h = hash(JSON.stringify(u[n]));
      if (snap[n] === h) return;
      jobs.push(uxDoc(n).then(function (doc) { return { n: n, doc: doc }; }, function () { return null; }));
    });
    if (!jobs.length) { if (first) { o.s.sx = {}; Q.save(o); } return Promise.resolve(0); }
    return Promise.all(jobs).then(function (res) {
      var o2 = Q.load(), s2 = obj(o2.s.sx), u2 = obj(obj(L.get('sda-lehrwerk-grammatik-ueb-v1')).u), n = 0, T = L.today();
      res.forEach(function (r) {
        if (!r) return;
        var bag = obj(u2[r.n]);
        Object.keys(bag).forEach(function (id) {
          if (!/^[0-9a-f]{4,20}$/.test(id)) return;
          var rec = bag[id], key = 'sx:' + r.n + ':' + id, rs, e;
          if (sxWrong(r.doc.querySelector('.qi[data-id="' + id + '"]'), rec) !== true) return;
          rs = JSON.stringify(rec).slice(0, 300); e = o2.q[key];
          if (Array.isArray(e) && e[3] === rs) return;
          o2.q[key] = [0, first ? T : T + L.GAP[0], L.now(), rs];
          n++;
        });
        s2[r.n] = hash(JSON.stringify(bag));
      });
      o2.s.sx = s2;
      Q.save(o2);
      return n;
    });
  }
  A.sx = {
    load: function (keys) {
      var ns = {};
      keys.forEach(function (k) { var p = sxParse(k); if (p && uxOk(p.n)) ns[p.n] = 1; });
      return Promise.all(Object.keys(ns).map(function (n) { return uxDoc(n).then(function (d) { A.sx.docs[n] = d; }, function () {}); }));
    },
    docs: {},
    el: function (key) { var p = sxParse(key), d = p && A.sx.docs[p.n]; return d ? d.querySelector('.qi[data-id="' + p.id + '"]') : null; },
    has: function (key) { var p = sxParse(key); if (!p || !A.sx.docs[p.n]) return null; return !!A.sx.el(key); },   /* null: 파일을 받지 못함(이번에는 건너뜀) */
    answerOf: function (key) {
      var el = A.sx.el(key), t = el.getAttribute('data-t') || 'mc', a = sxAns(el);
      if (t === 'mc') return { kind: 'mc', k: +el.querySelector('.qo[data-c="1"]').getAttribute('data-k') };
      if (t === 'err') return { kind: 'err', w: +el.getAttribute('data-x') };
      if (t === 'fill') return { kind: 'fill', v: a.map(function (x) { return x[0]; }) };
      if (t === 'tr') return { kind: 'tr', v: a[0] };
      return { kind: 'order', v: a[0] };
    },
    render: function (key, host, done) {
      var p = sxParse(key), src = A.sx.el(key), it = document.importNode(src, true), t = it.getAttribute('data-t') || 'mc', answered = false;
      var qn = it.querySelector('.qn'); if (qn) qn.parentNode.removeChild(qn);
      it.className = 'qi wd-qi t-' + t;
      it.removeAttribute('data-id');
      var qa = it.querySelector('.qa');
      if (qa) qa.innerHTML = (t === 'err') ? '' : '<button type="button" class="qb" data-q="chk">확인</button>' + (t === 'order' ? '<button type="button" class="qb is-ghost" data-q="clr">지우기</button>' : '');
      host.innerHTML = '<div class="fk-meta"><span class="fk-ty">' + (/^W/.test(p.n) ? '통합 복습 ' + esc(p.n.slice(1)) : '연습 ' + esc(p.n)) + '</span></div>';
      host.appendChild(it);
      var link = document.createElement('div');
      link.className = 'ft-fb-l wd-sxl'; link.hidden = true;
      link.innerHTML = /^W/.test(p.n) ? '' : lessonLink(p.n, '');
      host.appendChild(link);
      function finish(ok) {
        if (answered) return;
        answered = true;
        it.classList.add('done'); if (ok) it.classList.add('ok');
        var ex = it.querySelector('.qe'); if (ex) ex.style.display = 'block';
        if (qa) qa.innerHTML = '';
        link.hidden = false;
        done(ok);
      }
      var A0 = sxAns(it), pool = it.querySelector('.qpool'), bd = it.querySelector('.qbuild');
      function check() {
        var good = false, v, s;
        if (t === 'fill') {
          var ins = it.querySelectorAll('.qin'), any = false;
          ins.forEach(function (i) { if (i.value.trim()) any = true; });
          if (!any) { ins[0].focus(); return; }
          good = true;
          ins.forEach(function (inp, k) {
            v = nz(inp.value);
            var hit = !!v && arr(A0[k]).some(function (x) { return nz(x) === v; });
            inp.className = 'qin ' + (hit ? 'right' : 'wrong'); inp.readOnly = true;
            if (!hit) good = false;
          });
        } else if (t === 'tr') {
          var ta = it.querySelector('.qtr');
          s = nzs(ta.value);
          if (!s) { ta.focus(); return; }
          good = A0.some(function (x) { return nzs(x) === s; });
          ta.className = 'qtr ' + (good ? 'right' : 'wrong'); ta.readOnly = true;
        } else if (t === 'order') {
          s = Array.prototype.map.call(bd.children, function (c) { return c.textContent; }).join(' ');
          if (!s) return;
          good = A0.some(function (x) { return nz(x) === nz(s); });
          bd.className = 'qbuild ' + (good ? 'right' : 'wrong');
        } else return;
        finish(good);
      }
      it.addEventListener('click', function (e) {
        if (answered) return;
        var b = e.target.closest('.qo'), w = e.target.closest('.qw'), c = e.target.closest('.qc'), q = e.target.closest('.qb');
        if (b && t === 'mc') {
          var good = b.getAttribute('data-c') === '1';
          b.classList.add(good ? 'right' : 'wrong');
          it.querySelectorAll('.qo[data-c="1"]').forEach(function (x) { x.classList.add('right'); });
          it.querySelectorAll('.qo:not(.right):not(.wrong)').forEach(function (x) { x.classList.add('dim'); });
          finish(good);
        } else if (w && t === 'err') {
          var x = it.getAttribute('data-x'), ok = w.getAttribute('data-w') === x, r = it.querySelector('.qw[data-w="' + x + '"]');
          w.classList.add('picked', ok ? 'right' : 'wrong');
          if (r) r.classList.add('right');
          finish(ok);
        } else if (c && t === 'order') {
          bd.className = 'qbuild';
          if (c.parentNode === pool) bd.appendChild(c);
          else {
            var i = +c.getAttribute('data-i'), before = null;
            Array.prototype.some.call(pool.children, function (y) { if (+y.getAttribute('data-i') > i) { before = y; return true; } return false; });
            pool.insertBefore(c, before);
          }
        } else if (q) {
          var act = q.getAttribute('data-q');
          if (act === 'chk') check();
          else if (act === 'clr' && bd) { Array.prototype.slice.call(bd.children).sort(function (a, b2) { return +a.getAttribute('data-i') - +b2.getAttribute('data-i'); }).forEach(function (y) { pool.appendChild(y); }); bd.className = 'qbuild'; }
        }
      });
      it.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' || e.shiftKey) return;
        if (e.target.classList.contains('qin') || e.target.classList.contains('qtr')) { e.preventDefault(); if (answered) nextItem(); else check(); }
      });
      var f = it.querySelector('.qin, .qtr');
      if (f && byKey) f.focus({ preventScroll: true });
    }
  };

  /* ───── 받아쓰기 ───── */
  var DK = null;
  function dkMarkUser(g) {
    var G = window.DiktatGrade;
    return g.ops.map(function (o) {
      if (o.type === 'space') return '<span class="w no" title="' + G.LABEL.space + '">' + esc(o.us.map(function (z) { return z.raw; }).join(' ')) + '</span>';
      if (o.op === 'ok') return '<span class="w">' + esc(o.us ? o.us.map(function (z) { return z.raw; }).join(' ') : o.u.raw) + '</span>';
      if (o.op === 'sub') return '<span class="w no" title="' + G.LABEL[o.type] + '">' + esc(o.u.raw) + '</span>';
      if (o.op === 'del') return '<span class="w gap" title="' + G.LABEL.miss + '"><span class="vh">빠진 단어</span></span>';
      if (o.op === 'ins') return '<span class="w xt" title="' + G.LABEL.extra + '">' + esc(o.u.raw) + '</span>';
      return o.u ? '<span class="w">' + esc(o.u.raw) + '</span>' : '';
    }).filter(Boolean).join(' ');
  }
  function dkMarkTarget(de, g) {
    var bad = {}, i = 0;
    g.ops.forEach(function (o) {
      if (o.type === 'space') o.ts.forEach(function (t) { bad[t.i] = 1; });
      else if (o.op === 'sub' || o.op === 'del') bad[o.t.i] = 1;
    });
    return de.split(/\s+/).map(function (w) {
      var has = /[0-9A-Za-zÀ-ÖØ-öø-ÿ]/.test(w), cls = '';
      if (has) { if (bad[i]) cls = ' hl'; i++; }
      return '<span class="w' + cls + '">' + esc(w) + '</span>';
    }).join(' ');
  }
  A.dk = {
    load: function () {
      var p = window.DIKTAT_DATA ? Promise.resolve() : U.loadScript(L.base + 'diktattraining/data/saetze.js');
      return p.then(function () { return window.DiktatGrade ? null : U.loadScript(L.base + 'diktattraining/assets/grade.js'); }).then(function () {
        if (!window.DIKTAT_DATA || !window.DiktatGrade) throw new Error('DK');
        if (!DK) { DK = { by: {}, au: null }; arr(window.DIKTAT_DATA.sets).forEach(function (s) { arr(s.items).forEach(function (it) { DK.by[it.id] = { it: it, lv: s.lv }; }); }); }
      });
    },
    has: function (key) { return !!DK.by[key.slice(3)]; },
    answerOf: function (key) { return { kind: 'dk', de: DK.by[key.slice(3)].it.de }; },
    stop: function () { if (DK && DK.au) { try { DK.au.pause(); } catch (e) {} } },
    render: function (key, host, done) {
      var x = DK.by[key.slice(3)], it = x.it, tp = obj(arr(window.DIKTAT_DATA.topics)[it.tp]), G = window.DiktatGrade, plays = 0, answered = false;
      var au = DK.au = new Audio(L.base + 'diktattraining/audio/' + String(x.lv).toLowerCase() + '/' + it.id + '.mp3?v=2');
      au.preload = 'auto';
      host.innerHTML = '<div class="fk-meta"><span class="chip g">' + esc(x.lv) + '</span><span class="fk-ty">' + esc(tp.ko || '') + (tp.kind ? ' · ' + esc(tp.kind) : '') + '</span></div>' +
        '<p class="ft-ask">문장을 듣고 그대로 받아쓰세요<small>문장부호는 채점하지 않아요.</small></p>' +
        '<div class="wd-au"><button type="button" class="btn sec sm wd-play-b">' + ICON.play + '<span>듣기</span></button><span class="wd-au-n" role="status"></span></div>' +
        (arr(it.nm).length ? '<div class="wd-names"><span>이름</span>' + it.nm.map(function (n) { return '<button type="button" class="ft-k wd-nm" data-nm="' + esc(n) + '" lang="de">' + esc(n) + '</button>'; }).join('') + '</div>' : '') +
        '<div class="ft-ans"></div><div class="ft-fb"></div>';
      var pb = $('.wd-play-b', host), pn = $('.wd-au-n', host), fb = $('.ft-fb', host);
      var box = inputBox($('.ft-ans', host), { area: true, label: '받아쓴 문장', placeholder: '들은 문장을 쓰세요', chars: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'], onSubmit: check });
      function play() {
        try { au.currentTime = 0; } catch (e) {}
        var pr = au.play();
        if (pr && pr.catch) pr.catch(function () { pn.textContent = '음성을 받지 못했어요. 인터넷 연결을 확인하세요.'; });
        plays++; pn.textContent = plays + '번 들었어요';
        if (!answered) box.input.focus({ preventScroll: true });
      }
      pb.addEventListener('click', play);
      host.addEventListener('click', function (e) {
        var b = e.target.closest('.wd-nm');
        if (!b || answered) return;
        var v = box.input.value, s = box.input.selectionStart == null ? v.length : box.input.selectionStart, k = b.getAttribute('data-nm');
        if (s > 0 && !/\s$/.test(v.slice(0, s))) k = ' ' + k;
        box.insert(k);
      });
      au.addEventListener('error', function () { pn.textContent = '음성을 받지 못했어요. 인터넷 연결을 확인하세요.'; });
      function check(text) {
        if (answered) return;
        if (!String(text).trim()) { box.input.focus(); return; }
        var g = G.grade(it.de, text);
        answered = true;
        box.lock(g.perfect);
        var errs = '';
        if (!g.perfect && g.errs.length) {
          var c = {};
          g.errs.forEach(function (e) { c[e.type] = (c[e.type] || 0) + 1; });
          errs = '<p class="wd-chips">' + G.ORDER.filter(function (t) { return c[t]; }).map(function (t) { return '<span class="chip no">' + G.LABEL[t] + ' ' + c[t] + '</span>'; }).join('') + '</p>';
        }
        fb.innerHTML = (g.perfect ? resHead(true, '맞았어요') : resHead(false, '틀린 곳이 있어요 · 정확도 ' + g.pct + '%')) +
          '<div class="wd-line"><span class="fk-lab">정답</span><p class="wd-s" lang="de">' + dkMarkTarget(it.de, g) + '</p></div>' +
          (g.perfect ? '' : '<div class="wd-line"><span class="fk-lab">내가 쓴 문장</span><p class="wd-s" lang="de">' + dkMarkUser(g) + '</p></div>' + errs) +
          (it.ko ? '<p class="fk-ko"><span class="fk-lab">뜻</span>' + esc(it.ko) + '</p>' : '');
        done(g.perfect);
      }
    }
  };

  /* ───── 뉘앙스 훈련 ───── */
  var NU = { by: {}, sig: {} };
  var NU_KIND = { pick: '고르기', pair: '한 단어 차이', frame: '결합 고치기', reg: '격식 맞추기' };
  var NU_ASK = { pick: '상황에 맞는 단어를 고르세요.', frame: '밑줄 친 부분이 틀렸어요. 바르게 고친 것을 고르세요.' };
  function nuPlain(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function nuParse(key) { var m = /^nu:([a-z0-9-]+):([a-z0-9]+):(\d+)$/.exec(key); return m ? { set: m[1], lv: m[2], i: +m[3] } : null; }
  /* 그 앱의 sig · fresh 와 같은 셈: 문제를 고쳤으면 옛 기록의 문제 번호를 쓰지 않음 */
  function nuSig(set, l, n) {
    var k = set.id + '/' + l.id + (n ? '/' + n : '');
    if (!NU.sig[k]) { var t = JSON.stringify([n ? l.qs.slice(0, n) : l.qs, l.rws]), h = 0, i; for (i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; NU.sig[k] = (h >>> 0).toString(36); }
    return NU.sig[k];
  }
  function nuQ(key) {
    var p = nuParse(key), set = p && NU.by[p.set], l = null, d;
    if (!set) return null;
    arr(set.levels).forEach(function (x) { if (x.id === p.lv) l = x; });
    if (!l) return null;
    d = obj(obj(L.get('soda-nuance:' + p.set))[p.lv]);
    if (d.g && !(d.g === nuSig(set, l) || (num(d.t) > 0 && num(d.t) < l.qs.length && d.g === nuSig(set, l, num(d.t))))) return null;
    var q = l.qs[p.i];
    return q && NU_KIND[q.type] && Array.isArray(q.opts) ? { q: q, set: set, l: l } : null;
  }
  A.nu = {
    load: function (keys) {
      var sets = {};
      keys.forEach(function (k) { var p = nuParse(k); if (p) sets[p.set] = 1; });
      return Promise.all(Object.keys(sets).map(function (id) {
        if (NU.by[id]) return null;
        return U.loadScript(L.base + 'nuancentraining/data/' + id + '.js').then(function () { arr(window.NU_SETS).forEach(function (s) { NU.by[s.id] = s; }); }, function () {});
      }));
    },
    has: function (key) { var p = nuParse(key); if (!p) return false; if (!NU.by[p.set]) return null; return !!nuQ(key); },
    answerOf: function (key) { return { kind: 'nu', ans: nuQ(key).q.ans }; },
    render: function (key, host, done) {
      var x = nuQ(key), q = x.q, perm = shuffle(q.opts.map(function (_, i) { return i; })), answered = false;
      var isList = Math.max.apply(null, q.opts.map(function (o) { return nuPlain(o).length; })) > 11;
      function deHTML(a) {
        if (!q.de) return '';
        var de = q.type === 'frame' ? (a ? q.fixed : q.de) : q.de.replace('___', a ? '<span class="ft-bl f ok">' + esc(nuPlain(q.opts[q.ans])) + '</span>' : '<span class="ft-bl"><span class="vh">빈칸</span></span>');
        return '<p class="ft-sent wd-nu-de" lang="de">' + de + '</p>';
      }
      host.innerHTML = '<div class="fk-meta"><span class="chip g">' + esc(x.l.code) + '</span><span class="fk-ty"><span lang="de">' + esc(x.set.word) + '</span> · ' + NU_KIND[q.type] + '</span></div>' +
        (q.sit ? '<p class="wd-sit">' + esc(q.sit) + '</p>' : '') + '<p class="ft-ask">' + esc(q.ask || NU_ASK[q.type] || '') + '</p>' +
        '<div class="wd-nu-q">' + deHTML(false) + '</div>' +
        '<div class="wd-opts' + (isList ? '' : ' row') + '" role="group" aria-label="보기">' + perm.map(function (oi, di) {
          return '<button type="button" class="wd-opt" data-i="' + di + '">' + (isList ? '<span class="k">' + 'ABCD'.charAt(di) + '</span>' : '') + '<span lang="de">' + q.opts[oi] + '</span></button>';
        }).join('') + '</div><div class="ft-fb"></div>';
      P.keys = function (e) { var n = +e.key; if (!answered && n >= 1 && n <= perm.length) { pick(n - 1); return true; } return false; };
      P.perm = perm;
      $('.wd-opts', host).addEventListener('click', function (e) { var b = e.target.closest('.wd-opt'); if (b) pick(+b.getAttribute('data-i')); });
      function pick(di) {
        if (answered) return;
        answered = true;
        var oi = perm[di], ok = oi === q.ans;
        host.querySelectorAll('.wd-opt').forEach(function (b, k) { b.disabled = true; if (perm[k] === q.ans) b.classList.add('is-ok'); else if (k === di) b.classList.add('is-no'); });
        $('.wd-nu-q', host).innerHTML = deHTML(true);
        var why = [];
        if (q.why) q.opts.forEach(function (o, i) { if (q.why[i]) why.push('<li><span lang="de">' + esc(nuPlain(o)) + '</span><span>' + esc(q.why[i]) + '</span></li>'); });
        $('.ft-fb', host).innerHTML = resHead(ok, ok ? '맞았어요' : '틀렸어요') + '<p>' + esc(q.exp) + '</p>' +
          (why.length ? '<span class="wd-fbl">다른 선지</span><ul class="wd-why' + (isList ? ' st' : '') + '">' + why.join('') + '</ul>' : '') + (q.ko ? '<p class="fk-ko"><span class="fk-lab">해석</span>' + esc(q.ko) + '</p>' : '');
        done(ok);
      }
    }
  };

  /* ───── 과정 과제(SODA A2–C1 과정의 수강생 챕터) ─────
     챕터 화면(SODA-LERNPORTAL kurs/uebungen.js 의 keepWrong)이 처음에 틀린 문법 · 어휘 문항을 soda-kurs-w:<과정-챕터> 에 적어 둡니다.
       { v:1, it: { g3: { k: 'mc' 고르기 · 'gap' 빈칸, s: 파트, q: 문제, o: 보기, a: 정답(보기 차례 · 맞는 답 목록), m: 뜻, r: 설명, x: 다른 보기의 이유 { a–d }, c: 주어진 말, e: 틀린 답의 설명, w: 처음 푼 때 } } }
     풀이 글은 챕터의 해설 그대로라 합니다체입니다. */
  var KU = {};
  function kuParse(key) { var m = /^ku:([abc][12])-(\d\d):([a-z]\d+)$/.exec(key); return m ? { ch: m[1] + '-' + m[2], lv: m[1].toUpperCase(), no: m[2], id: m[3] } : null; }
  function kuQ(key) {
    var p = kuParse(key), q;
    if (!p) return null;
    if (!KU[p.ch]) KU[p.ch] = obj(obj(L.get('soda-kurs-w:' + p.ch)).it);
    q = KU[p.ch][p.id];
    if (!q || typeof q !== 'object' || typeof q.q !== 'string') return null;
    if (q.k === 'mc' ? !(Array.isArray(q.o) && q.o[q.a] !== undefined) : !(Array.isArray(q.a) && q.a.length)) return null;
    return { p: p, q: q };
  }
  function kuRich(s) { return esc(s || '').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  /* 빈칸 표기는 A.nu 와 같은 모양. a: 빈칸에 넣을 말(답한 뒤) */
  function kuSent(q, a) {
    var parts = q.split(/_{2,}/);
    if (parts.length < 2) return esc(q);
    return parts.map(esc).join(a && parts.length === 2 ? '<span class="ft-bl f ok">' + esc(a) + '</span>' : '<span class="ft-bl"><span class="vh">빈칸</span></span>');
  }
  function kuFold(s) {
    return String(s || '').replace(/[„“”"»«]/g, '').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim().replace(/[.,;:!?]+$/, '')
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss');
  }
  A.ku = {
    load: function () { KU = {}; return Promise.resolve(); },
    has: function (key) { return !!kuQ(key); },
    answerOf: function (key) { var q = kuQ(key).q; return q.k === 'mc' ? { kind: 'nu', ans: q.a } : { kind: 'gap', v: q.a[0] }; },
    render: function (key, host, done) {
      var x = kuQ(key), q = x.q, answered = false, mc = q.k === 'mc';
      host.innerHTML = '<div class="fk-meta"><span class="chip g">' + esc(x.p.lv) + '</span><span class="fk-ty">Kapitel ' + esc(x.p.no) + ' · ' + esc(q.s) + '</span></div>' +
        '<p class="ft-ask">' + (mc ? '알맞은 답을 고르세요.' : '빈칸에 알맞은 말을 쓰세요.' + (q.c ? '<small lang="de">(' + esc(q.c) + ')</small>' : '')) + '</p>' +
        '<div class="wd-nu-q"><p class="ft-sent wd-nu-de" lang="de">' + kuSent(q.q) + '</p></div>' + (mc ? '<div class="wd-opts" role="group" aria-label="보기"></div>' : '<div class="ft-ans"></div>') + '<div class="ft-fb"></div>';
      function full(a) { $('.wd-nu-q', host).innerHTML = '<p class="ft-sent wd-nu-de" lang="de">' + kuSent(q.q, a) + '</p>'; }
      function fb(ok, extra, why) {
        $('.ft-fb', host).innerHTML = resHead(ok, ok ? '맞았어요' : '틀렸어요') + (extra || '') + (q.r ? '<p>' + kuRich(q.r) + '</p>' : '') + (why || '') + (q.m ? '<p class="fk-ko"><span class="fk-lab">뜻</span>' + kuRich(q.m) + '</p>' : '');
        done(ok);
      }
      if (mc) {
        var perm = shuffle(q.o.map(function (_, i) { return i; })), box = $('.wd-opts', host), isList = Math.max.apply(null, q.o.map(function (o) { return String(o).length; })) > 11;
        if (!isList) box.classList.add('row');
        box.innerHTML = perm.map(function (oi, di) { return '<button type="button" class="wd-opt" data-i="' + di + '">' + (isList ? '<span class="k">' + 'ABCD'.charAt(di) + '</span>' : '') + '<span lang="de">' + esc(q.o[oi]) + '</span></button>'; }).join('');
        P.perm = perm;
        P.keys = function (e) { var n = +e.key; if (!answered && n >= 1 && n <= perm.length) { pick(n - 1); return true; } return false; };
        box.addEventListener('click', function (e) { var b = e.target.closest('.wd-opt'); if (b) pick(+b.getAttribute('data-i')); });
        return;
      }
      var inp = inputBox($('.ft-ans', host), { label: '빈칸에 들어갈 말', placeholder: '빈칸에 들어갈 말', onSubmit: check });
      if (byKey) inp.input.focus({ preventScroll: true });
      function pick(di) {
        if (answered) return;
        answered = true;
        var oi = perm[di], ok = oi === q.a, why = [];
        box.querySelectorAll('.wd-opt').forEach(function (b, k) { b.disabled = true; if (perm[k] === q.a) b.classList.add('is-ok'); else if (k === di) b.classList.add('is-no'); });
        full(q.o[q.a]);
        perm.forEach(function (k) { var t = obj(q.x)['abcd'.charAt(k)]; if (t && k !== q.a) why.push('<li><span lang="de">' + esc(q.o[k]) + '</span><span>' + kuRich(t) + '</span></li>'); });
        fb(ok, '', why.length ? '<span class="wd-fbl">다른 보기</span><ul class="wd-why' + (isList ? ' st' : '') + '">' + why.join('') + '</ul>' : '');
      }
      function check(given) {
        if (answered) return;
        var g = kuFold(given), init = /^\s*_{2,}/.test(q.q), hit = null, note = '';
        if (!g) { inp.input.focus(); return; }
        answered = true;
        function same(a) { var f = kuFold(a); return f === g || (init && f.charAt(0).toLowerCase() + f.slice(1) === g.charAt(0).toLowerCase() + g.slice(1)); }
        q.a.forEach(function (a) { if (hit === null && same(a)) hit = a; });
        if (hit === null) Object.keys(obj(q.e)).forEach(function (k) { if (!note && kuFold(k).toLowerCase() === g.toLowerCase()) note = q.e[k]; });
        inp.lock(hit !== null);
        full(hit === null ? q.a[0] : hit);
        fb(hit !== null, (hit === null ? '<p class="ft-mine">쓴 답 <span lang="de">' + esc(given) + '</span></p>' + (note ? '<p>' + kuRich(note) + '</p>' : '') : '') +
          (q.a.length > 1 ? '<p class="ft-alt">이것도 맞아요: ' + q.a.filter(function (a) { return a !== (hit === null ? q.a[0] : hit); }).map(function (a) { return '<span lang="de">' + esc(a) + '</span>'; }).join(' · ') + '</p>' : ''));
      }
    }
  };

  /* ───── 내 단어 ───── */
  A.mw = {
    load: function () { A.mw.w = L.mw.load().w; return Promise.resolve(); },
    has: function (key) { return !!A.mw.w[key.slice(3)]; },
    answerOf: function () { return { kind: 'mw' }; },
    render: function (key, host, done) {
      var w = A.mw.w[key.slice(3)], answered = false;
      host.innerHTML = '<div class="fk-meta"><span class="fk-ty">' + (w.ref ? esc(w.ref) : '직접 담은 단어') + '</span></div>' +
        '<p class="ft-ask">뜻을 떠올린 뒤 눌러 확인하세요</p>' +
        '<p class="ft-sent wd-mw-de" lang="de">' + esc(w.de) + '</p>' +
        (w.ex ? '<p class="wd-mw-ex" lang="de">' + esc(w.ex) + '</p>' : '') +
        '<div class="wd-mw-b" hidden><p class="wd-mw-ko">' + (w.ko ? esc(w.ko) : '<span class="note">뜻을 적어 두지 않은 단어예요.</span>') + '</p>' + (w.exko ? '<p class="fk-ko">' + esc(w.exko) + '</p>' : '') + '</div>' +
        '<div class="ft-ans"><button type="button" class="btn sec wd-show">뜻 보기</button>' +
        '<div class="wd-rate" hidden><button type="button" class="btn sec" data-r="0">' + ICON.no + '몰라요</button><button type="button" class="btn pri" data-r="1">' + ICON.ok + '알아요</button></div></div>';
      var show = $('.wd-show', host), rate = $('.wd-rate', host);
      function reveal() { if (!show.hidden) { show.hidden = true; $('.wd-mw-b', host).hidden = false; rate.hidden = false; } }
      show.addEventListener('click', reveal);
      rate.addEventListener('click', function (e) {
        var b = e.target.closest('[data-r]');
        if (!b || answered) return;
        answered = true;
        var ok = b.getAttribute('data-r') === '1';
        rate.querySelectorAll('button').forEach(function (x) { x.disabled = true; if (x === b) x.classList.add(ok ? 'is-ok' : 'is-no'); });
        done(ok);
      });
      P.keys = function (e) {
        if (answered) return false;
        if (!show.hidden && (e.key === ' ' || e.key === 'Enter')) { reveal(); return true; }
        if (show.hidden && (e.key === '1' || e.key === '2')) { rate.querySelector('[data-r="' + (e.key === '2' ? 1 : 0) + '"]').click(); return true; }
        return false;
      };
      if (byKey) show.focus({ preventScroll: true });
    }
  };

  /* ═════════ 오늘 복습 화면 ═════════ */
  var scanning = false, sxNote = '';
  function byLine(by) {
    return ORDER.filter(function (s) { return by[s]; }).map(function (s) { return '<li><span>' + SRC[s].ko + '</span><b>' + by[s] + '</b></li>'; }).join('');
  }
  function renderHub() {
    P = null;
    document.title = '오늘 복습 | SODA Lehrwerk';
    var o = Q.scanSave(), d = Q.due(o), c = Q.counts(o), up = Q.upcoming(o, 14), vt = L.vokaToday(), T = L.today();
    var sess = Math.min(N_SESSION, d.n), main;
    if (d.n) {
      main = '<section class="card wd-today"><div class="wd-big"><b>' + d.n + '</b><span>오늘 복습할 문항</span></div>' +
        '<ul class="wd-by">' + byLine(d.by) + '</ul>' +
        '<div class="actions"><button type="button" class="btn pri" data-act="start">' + ICON.redo + '복습 시작' + (d.n > sess ? ' · ' + sess + '문항' : '') + '</button></div>' +
        (d.n > sess ? '<p class="note">한 번에 ' + N_SESSION + '문항씩 풀어요. 오래 기다린 문항부터 나와요.</p>' : '') + '</section>';
    } else if (c.wait) {
      main = '<section class="card wd-today is-none"><div class="wd-big"><b>' + ICON.ok + '</b><span>오늘 복습할 문항이 없어요</span></div>' +
        '<p class="note">' + (up.length ? '다음 복습은 ' + L.inDays(up[0].day) + '(' + L.mmdd(up[0].day) + ') ' + up[0].n + '문항이에요.' : '') + '</p></section>';
    } else {
      main = '<div class="empty"><b>아직 복습할 문항이 없어요</b>과정 과제 · 문법 연습 · 변화 훈련 · 오류 클리닉 · 문장 강화 · 받아쓰기 · 뉘앙스 훈련을 풀다가 틀린 문항이 생기면 다음 날부터 여기에 나와요.' +
        '<div class="actions"><a class="btn sec sm" href="' + L.base + 'grammatik/#/uebungen">문법 연습</a><a class="btn sec sm" href="' + L.base + 'formentrainer/">변화 훈련</a><a class="btn sec sm" href="' + L.base + 'fehlerklinik/">오류 클리닉</a><a class="btn sec sm" href="' + L.base + 'satzwerkstatt/">문장 강화</a></div></div>';
    }
    var voka = '';
    if (vt) {
      voka = '<a class="card wd-voka" href="' + L.base + 'vokalab/"><div><b>Vokalab ' + esc(vt.label) + '</b><span>' +
        (vt.fresh && vt.due ? '오늘 복습할 단어 ' + vt.due + '개 · ' : '') + '단어 복습은 Vokalab의 「오늘 복습」에서 해요</span></div>' + ICON.right + '</a>';
    }
    /* 문장 강화의 다시 볼 문형: 배운 문형을 1 · 3 · 7일 뒤 새 문장으로 다시 봄(그 앱에서 풀기) */
    var sz = L.satzDue().due, satz = '';
    if (sz) satz = '<a class="card wd-voka" href="' + L.base + 'satzwerkstatt/#/heute"><div><b>문장 강화 · 다시 볼 문형 ' + sz + '개</b><span>배운 문형을 새 문장 두 개씩으로 다시 봐요</span></div>' + ICON.right + '</a>';
    var ka = L.cardsDue().due;
    if (ka) satz += '<a class="card wd-voka" href="' + L.base + 'ausdruecke/#/heute"><div><b>표현 카드 · 오늘 복습 ' + ka + '장</b><span>회화 · 일상 표현, mir로 말하는 표현, 관용구, 형용사와 명사, 비즈니스 표현을 카드로 다시 봐요</span></div>' + ICON.right + '</a>';
    if (d.n) voka = satz + voka; else main = satz + main;   /* 틀린 문항이 없는 날에는 문형 칸을 맨 앞에 */
    var upHTML = '';
    if (up.length) {
      var mx = Math.max.apply(null, up.map(function (x) { return x.n; }));
      upHTML = '<h2 class="h2">앞으로 올 복습 <small>2주</small></h2><ul class="wd-up">' + up.map(function (x) {
        return '<li><span class="d">' + L.mmdd(x.day) + ' (' + L.wday(x.day) + ')' + (x.day === T + 1 ? ' · 내일' : '') + '</span><span class="bar"><i style="width:' + Math.max(6, Math.round(x.n / mx * 100)) + '%"></i></span><b>' + x.n + '</b></li>';
      }).join('') + '</ul>';
    }
    var stats = (c.wait || c.done) ? '<h2 class="h2">지금까지</h2><div class="stats wd-stats">' +
      '<div class="stat"><b>' + c.wait + '</b><span>복습을 기다리는 문항</span></div>' +
      '<div class="stat"><b>' + c.done + '</b><span>세 번 맞혀 익힌 문항</span></div>' +
      '<div class="stat"><b>' + o.log.length + '<small>번</small></b><span>복습한 횟수</span></div></div>' : '';
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + U.top('SODA WIEDERHOLUNG', L.base + '#inhalt') + U.nav('wdh') +
      '<header class="sec-h"><span class="kicker">WIEDERHOLUNG</span><h1>오늘 복습</h1>' +
      '<p>틀린 문항을 1일 · 3일 · 7일 뒤에 다시 풀어요. 세 번 모두 맞히면 익힌 문항으로 옮겨요.</p></header>' +
      main + '<p class="note wd-sx" role="status">' + (scanning ? '문법 연습의 틀린 문항을 확인하고 있어요…' : esc(sxNote)) + '</p>' + voka + '<section class="card wd-er" id="alarm"></section>' + upHTML + stats +
      '<p class="foot-note">과정 과제(수강생 챕터의 문법 · 어휘) · 문법 연습 · 변화 훈련 · 오류 클리닉 · 문장 강화 · 받아쓰기 · 뉘앙스 훈련에서 틀린 문항과 내 단어가 모여요. 틀린 다음 날 처음 나오고, 맞히면 3일 뒤, 또 맞히면 7일 뒤에 나와요. 틀리면 다음 날부터 다시 시작해요. ' +
      '변화 훈련은 틀린 칸의 문항을 새로 만들어 내요. 기록은 이 브라우저에 저장되고, 학습 포탈이나 회원으로 로그인하면 다른 기기에서도 이어져요.</p></main>';
    hubSig = sigNow();
    alarmCard();
  }
  /* 복습 알림 칸(assets/lern/erinnerung.js). offer 는 복습을 마친 화면: 켤 수 있는데 아직 켜지 않은 사람에게만 */
  function alarmCard(o) { var h = $('#alarm'); if (h && window.SodaErin) window.SodaErin.card(h, o); else if (h) h.hidden = true; }
  /* 다른 탭 · 다른 기기에서 기록이 바뀌었을 때만 다시 그립니다(읽고 있는 화면이 깜빡이지 않게) */
  var hubSig = '';
  function sigNow() { var o = Q.load(), d = Q.due(o), c = Q.counts(o); return [d.n, c.wait, c.done, o.log.length, L.satzDue().due, L.cardsDue().due, scanning ? 1 : 0, sxNote].join('|'); }
  function hubSoon(force) {
    if (P || parse() !== 'hub') return;
    var o = Q.load();
    if (Q.scan(o)) Q.save(o);
    if (force || sigNow() !== hubSig) renderHub();
  }

  /* ═════════ 풀기 ═════════ */
  function pickItems(list) {
    var by = {}, order = [], out = [];
    list.forEach(function (x) { if (!by[x.src]) { by[x.src] = []; order.push(x.src); } by[x.src].push(x); });
    for (;;) {
      var any = false;
      order.forEach(function (s) { if (out.length < N_SESSION && by[s].length) { out.push(by[s].shift()); any = true; } });
      if (!any || out.length >= N_SESSION) break;
    }
    return out;
  }
  var starting = false;
  function start() {
    if (starting) return;
    var list = Q.due(Q.scanSave()).list.filter(function (x) { return !!A[x.src]; });
    if (!list.length) { renderHub(); return; }
    starting = true;
    app.innerHTML = '<main class="page view"><p class="wd-wait" role="status">문항을 준비하고 있어요…</p></main>';
    /* 종류마다 자료를 받고, 없어진 문항은 일정에서 지웁니다. 받지 못한 종류는 이번 회차에서 뺍니다 */
    var bySrc = {}, failed = {};
    list.forEach(function (x) { (bySrc[x.src] = bySrc[x.src] || []).push(x.key); });
    Promise.all(Object.keys(bySrc).map(function (s) {
      return Promise.resolve().then(function () { return A[s].load(bySrc[s]); }).then(null, function () { failed[s] = 1; });
    })).then(function () {
      var gone = [], good = [];
      list.forEach(function (x) {
        if (failed[x.src]) return;
        var h; try { h = A[x.src].has(x.key); } catch (e) { h = null; }
        if (h === true) good.push(x); else if (h === false) gone.push(x.key);
      });
      if (gone.length) Q.drop(gone);
      starting = false;
      var items = pickItems(good);
      if (!items.length) {
        sxNote = Object.keys(failed).length ? '문항 자료를 받지 못했어요. 인터넷 연결을 확인한 뒤 다시 눌러 주세요.' : '';
        location.hash = '#/';
        renderHub();
        return;
      }
      P = { items: items.map(function (x) { return { key: x.key, src: x.src, stage: x.stage, again: 0 }; }), k: -1, n: 0, s: 0, total: items.length, t0: Date.now(), done: false, answered: false, keys: null, wrong: [], left: Math.max(0, good.length - items.length) };
      if (location.hash !== '#/run') history.pushState(null, '', '#/run');
      document.title = '오늘 복습 · 복습 중 | SODA Lehrwerk';
      app.innerHTML = '<main id="main" class="page view ft-play wd-play" tabindex="-1">' +
        '<div class="ft-bar"><button type="button" class="pill" data-act="quit">' + ICON.no + '그만하기</button>' +
        '<div class="ft-prog" aria-live="off"><span class="ft-prog-l" id="prog-l"></span><span class="ft-prog-t" role="progressbar" aria-label="진행" aria-valuemin="0" aria-valuemax="100" id="prog-t"><i></i></span></div>' +
        '<span class="ft-score" id="score" aria-label="맞힌 수">' + ICON.ok + '<b>0</b></span></div>' +
        '<section class="q ft-q" id="q" aria-live="polite" aria-atomic="false"><div class="wd-meta" id="meta"></div><div id="host"></div><p class="wd-next" id="wd-next" role="status"></p></section>' +
        '<div class="ft-foot" id="foot" hidden><div class="ft-foot-in"><button type="button" class="btn pri" data-act="next" id="next">다음' + ICON.right + '</button></div></div></main>';
      nextItem();
    });
  }
  function setProg() {
    var l = $('#prog-l'), t = $('#prog-t');
    if (!l || !P) return;
    l.innerHTML = '<b>' + Math.min(P.total, P.n + (P.answered ? 0 : (P.items[P.k] && !P.items[P.k].again ? 1 : 0))) + '</b> / ' + P.total;
    var p = P.n / P.total * 100;
    t.setAttribute('aria-valuenow', Math.round(p));
    t.firstChild.style.width = p + '%';
    $('#score').lastChild.textContent = P.s;
  }
  function nextItem() {
    if (!P || P.done) return;
    if (P.k >= 0 && !P.answered) return;
    if (A.dk.stop) A.dk.stop();
    if (P.k + 1 >= P.items.length) { finish(); return; }
    P.k++;
    P.answered = false; P.keys = null;
    var it = P.items[P.k], q = $('#q');
    q.classList.remove('ok', 'no');
    $('#foot').hidden = true;
    $('#wd-next').textContent = '';
    $('#meta').innerHTML = '<span class="chip">' + SRC[it.src].ko + '</span>' + (it.again ? '<span class="chip no">한 번 더</span>' : '<span class="wd-st">' + STAGE[Math.min(2, it.stage)] + '</span>');
    var host = $('#host');
    host.innerHTML = '';
    setProg();
    window.scrollTo(0, 0);
    if (TEST) window.__wd = { cur: function () { return it; }, answer: function () { try { return A[it.src].answerOf(it.key); } catch (e) { return null; } }, perm: function () { return P.perm; }, state: function () { return P; } };
    try { A[it.src].render(it.key, host, function (ok) { onAnswer(it, ok); }); }
    catch (e) { host.innerHTML = '<p class="ft-err">이 문항은 지금 낼 수 없어요.</p>'; onAnswer(it, null); }
  }
  /* ok: true 맞음 · false 틀림 · null 낼 수 없는 문항(일정은 그대로) */
  function onAnswer(it, ok) {
    if (!P || P.answered) return;
    P.answered = true;
    var note = '';
    if (ok !== null) {
      if (!it.again) {
        P.n++; if (ok) P.s++;
        var e = Q.answer(it.key, ok);
        if (ok) note = e && num(e[0]) >= L.DONE ? '세 번 모두 맞혔어요. 익힌 문항으로 옮겼어요.' : '다음 복습은 ' + L.GAP[Math.min(2, it.stage + 1)] + '일 뒤예요.';
        else { note = '내일 다시 나와요. 잠시 뒤에 한 번 더 풀어 봐요.'; P.wrong.push(it.key); }
      } else if (!ok) note = '한 번 더 나와요.';
      if (!ok && it.again < 2) P.items.splice(Math.min(P.items.length, P.k + 1 + AGAIN_GAP), 0, { key: it.key, src: it.src, stage: it.stage, again: it.again + 1 });
      $('#q').classList.add(ok ? 'ok' : 'no');
    }
    $('#wd-next').textContent = note;
    var foot = $('#foot'), nx = $('#next');
    foot.hidden = false;
    nx.innerHTML = (P.k + 1 >= P.items.length ? '결과 보기' : '다음') + ICON.right;
    setProg();
    if (byKey) nx.focus({ preventScroll: true });
    else if (document.activeElement && document.activeElement.blur && document.activeElement !== document.body && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) document.activeElement.blur();
    var q = $('#q'), r = q.getBoundingClientRect(), fb = q.querySelector('.ft-fb, .qe');
    if (fb && r.bottom > window.innerHeight - 90) fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function finish() {
    if (!P || P.done) return;
    P.done = true;
    Q.log(P.n, P.s, (Date.now() - P.t0) / 1000);
    renderResult();
  }
  function quit() {
    if (P && !P.done) { if (A.dk.stop) A.dk.stop(); if (P.n) Q.log(P.n, P.s, (Date.now() - P.t0) / 1000); }
    P = null;
    if (location.hash === '#/run') history.replaceState(null, '', '#/');
    renderHub();
  }
  function renderResult() {
    var o = Q.load(), d = Q.due(o), up = Q.upcoming(o, 7), n = P.n, s = P.s;
    document.title = '오늘 복습 · 결과 | SODA Lehrwerk';
    if (location.hash === '#/run') history.replaceState(null, '', '#/');
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + U.top('SODA WIEDERHOLUNG', L.base + '#inhalt') + U.nav('wdh') +
      '<header class="sec-h"><span class="kicker">ERGEBNIS</span><h1>복습을 마쳤어요</h1></header>' +
      '<div class="wd-score"><b>' + s + '<small> / ' + n + '</small></b><span>처음 낸 답으로 맞힌 문항</span></div>' +
      '<div class="card"><ul class="wd-res">' +
      (s ? '<li>' + ICON.ok + '<span>맞힌 ' + s + '문항은 다음 단계로 넘어갔어요.</span></li>' : '') +
      (n - s ? '<li>' + ICON.redo + '<span>틀린 ' + (n - s) + '문항은 내일 다시 나와요.</span></li>' : '') +
      (up.length ? '<li>' + ICON.clock + '<span>다음 복습은 ' + L.inDays(up[0].day) + ' ' + up[0].n + '문항이에요.</span></li>' : '') + '</ul></div>' +
      '<div class="actions">' + (d.n ? '<button type="button" class="btn pri" data-act="start">' + ICON.redo + '이어서 복습 · 남은 ' + d.n + '문항</button>' : '') +
      '<a class="btn sec" href="#/" data-act="hub">오늘 복습으로</a><a class="btn sec" href="' + L.base + '#inhalt">목차로</a></div><section class="card wd-er" id="alarm" hidden></section></main>';
    var m = $('#main'); if (m) m.focus({ preventScroll: true });
    alarmCard({ offer: true });
  }

  /* ═════════ 주소와 누르기 ═════════ */
  function parse() { return location.hash === '#/run' ? 'run' : 'hub'; }
  function route() {
    if (parse() === 'run') { if (P && !P.done) return; start(); return; }
    if (P && !P.done) { quit(); return; }
    renderHub();
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (act === 'start') { e.preventDefault(); P = null; start(); }
    else if (act === 'next') nextItem();
    else if (act === 'quit') quit();
    else if (act === 'hub') { e.preventDefault(); P = null; history.replaceState(null, '', '#/'); renderHub(); }
  });
  document.addEventListener('keydown', function (e) {
    if (!P || P.done || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = e.target && e.target.tagName;
    if (/^(INPUT|TEXTAREA)$/.test(tag)) return;
    if (P.answered) { if (e.key === 'Enter' && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); nextItem(); } return; }
    if (P.keys && P.keys(e)) e.preventDefault();
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('soda-sync', function () { hubSoon(); });
  /* 문법 연습은 연습 파일을 받아 채점해야 해서 화면을 먼저 그린 뒤에 봅니다 */
  function sxSoon() {
    if (scanning) return;
    scanning = true;
    scanSx().then(function () { scanning = false; hubSoon(); }, function () { scanning = false; hubSoon(); });
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { hubSoon(); if (!P) sxSoon(); } });

  route();
  sxSoon();
  hubSoon(true);
  if (TEST) window.__wdScan = scanSx;
})();
