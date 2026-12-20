/* SODA Lehrwerk · 목차의 Mein Lernen 칸 — index.html 이 불러옵니다(assets/lern/core.js 다음에).
   목차 맨 위(접속자 카운터 아래)의 <section id="ml"> 를 채웁니다.
     검색 칸        suche/#q=낱말 로 보냄
     이어서 하기    마지막으로 공부한 자리(학습 시각 칸 soda-act:last, 없으면 앱 기록의 마지막 시각)
     오늘 할 것     단어(Vokalab 이 적어 둔 voka-heute) · 복습(오늘 복습할 수) · 추천 훈련(지난 2주 동안 가장 적게 한 영역)
                    · SODA(학습 5분마다 쌓인 광석, assets/lern/mine.js. 켜 둔 Vokalab 농장이 있을 때만, vokalab/#mine 으로 바로 SODA 캐기)
     내 단어 · 나의 학습으로 가는 링크
     처음 온 사람   이 기기에 공부한 기록이 없으면 「이어서 하기」 · 「오늘 할 것」 대신 「어디서 시작할까요?」 네 칸(교재 · 단어 · 문법 · 시험)
   이 칸은 읽기만 합니다(아무 값도 쓰지 않음). 모양은 assets/lern/toc.css. 셈은 assets/lern/core.js. */
(function () {
  'use strict';
  var L = window.SodaLern, box = document.getElementById('ml');
  if (!L || !box) return;
  var esc = L.esc;
  var S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var IC = {
    find: '<svg ' + S + '><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    go: '<svg ' + S + '><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ok: '<svg ' + S + '><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };
  var MAX_AGE = 45 * 86400000;      /* 이보다 오래된 자리는 「이어서 하기」에 내지 않음 */

  function resumeHTML() {
    var list = L.resume().filter(function (p) { return L.now() - p.t < MAX_AGE; }).slice(0, 2);
    if (!list.length) return '<p class="ml-hint">학습을 시작하면 마지막으로 하던 자리가 여기에 나와요.</p>';
    return list.map(function (p, i) {
      var a = L.APP[p.id], t = p.title && p.title !== a.de && p.title !== a.ko ? p.title : a.ko;
      return '<a class="ml-res' + (i ? ' sub' : '') + '" href="' + esc(p.url) + '"><span class="ml-res-b"><b lang="de">' + esc(a.de) + '</b><span>' + esc(t) + '</span></span>' +
        '<em>' + esc(L.ago(p.t)) + '</em>' + IC.go + '</a>';
    }).join('');
  }
  function row(href, done, label, text, right) {
    return '<li><a class="ml-do' + (done ? ' done' : '') + '" href="' + esc(href) + '"><i aria-hidden="true">' + (done ? IC.ok : '') + '</i><b>' + label + '</b><span>' + text + '</span>' +
      (right ? '<em>' + right + '</em>' : '') + (done ? '<span class="ml-vh">마침</span>' : '') + '</a></li>';
  }
  function todoHTML() {
    var out = '', v = L.vokaToday(), o, d, n = 0, up = [];
    /* 단어 */
    if (v) {
      var name = 'Vokalab ' + esc(v.label) + (v.exam ? ' 시험용' : ''), done = v.fresh && v.n >= v.quota;
      out += row('vokalab/', done, '단어', name + (v.fresh && v.due ? ' · 복습 ' + v.due + '개' : ''), v.fresh ? (done ? v.quota + '단어 마침' : v.n + ' / ' + v.quota + '단어') : '하루 ' + v.quota + '단어');
    } else out += row('vokalab/', false, '단어', 'Vokalab', '하루 목표 정하기');
    /* 복습: 다른 앱의 기록에서 새로 틀린 것까지 세되 저장하지는 않음 */
    try { o = L.q.load(); L.q.scan(o); d = L.q.due(o); n = d.n; up = L.q.upcoming(o, 7); } catch (e) { n = 0; }
    if (n) out += row('wiederholung/', false, '복습', '틀린 문항 · 내 단어', n + '개');
    else out += row('wiederholung/', !!up.length, '복습', up.length ? '오늘 복습할 것은 없어요' : '틀린 문항과 담은 단어가 여기에 모여요', up.length ? '다음 ' + L.inDays(up[0].day) + ' ' + up[0].n + '개' : '');
    /* 추천 훈련 */
    var p = L.pickTraining(), ap = L.APP[p.id], ar = L.AREA[p.area];
    out += row(p.url, p.done, esc(ar.ko), '<span lang="de">' + esc(ap.de) + '</span>' + (p.id === 'lese' && p.lv ? ' ' + p.lv : ''), p.done ? '오늘 했어요' : p.known ? '요즘 가장 적게 한 영역' : '오늘의 추천');
    out += mineRow();
    return '<ol class="ml-list">' + out + '</ol>';
  }
  /* SODA 캐기: 학습 앱에서 공부한 5분마다 쌓인 광석. Vokalab 농장을 켜 둔 사람에게만 보입니다 */
  function mineRow() {
    var M = window.SodaMine, st;
    if (!M) return '';
    try { st = M.state(); } catch (e) { return ''; }
    if (!st.farm) return '';
    if (st.left) return row('vokalab/#mine', false, 'SODA', '광석 캐기 · Vokalab 농장', '광석 ' + st.left + '개');
    if (st.today.ore) return row('vokalab/#mine', true, 'SODA', '오늘 쌓인 광석을 모두 캤어요', '');
    return row('vokalab/#mine', false, 'SODA', '학습 5분마다 광석이 하나 쌓여요', 'Vokalab 농장');
  }
  /* 처음 온 사람: 어디서 시작할지 네 칸. 교재와 시험은 목차의 그 묶음으로 내려가고(주소는 그대로), 단어와 문법은 그 자료로 갑니다 */
  function startHTML() {
    var it = [
      ['cat-lehrbuch', '', '처음 배워요', '나이에 맞는 교재로 A1부터'],
      ['', 'vokalab/', '단어', 'Vokalab 단어장'],
      ['', 'grammatik/', '문법', 'Syntalab 문법 교재'],
      ['cat-modelltest', '', '시험 준비', 'Goethe · telc · TestDaF 모의고사']
    ];
    return '<div class="ml-b ml-new"><h3>어디서 시작할까요?</h3><ul class="ml-start">' + it.map(function (x) {
      var inner = '<b>' + x[2] + '</b><span>' + x[3] + '</span>';
      return '<li>' + (x[0] ? '<button type="button" class="ml-go" data-jump="' + x[0] + '">' + inner + '</button>' : '<a class="ml-go" href="' + x[1] + '">' + inner + '</a>') + '</li>';
    }).join('') + '</ul><p class="ml-hint">공부를 시작하면 이 자리에 마지막으로 하던 곳과 오늘 할 것이 나와요.</p></div>';
  }
  function isNew(words) {
    try { return !words && !L.resume().length && !L.vokaToday(); } catch (e) { return false; }
  }
  function render() {
    var q = box.querySelector('#ml-q'), val = q ? q.value : '', had = q && document.activeElement === q, words = 0;
    try { words = Object.keys(L.mw.load().w).length; } catch (e) { words = 0; }
    var fresh = isNew(words);
    box.innerHTML =
      '<div class="ml-a"><h2 id="ml-h">Mein Lernen</h2>' +
        '<form class="ml-s" id="ml-f" role="search" action="suche/" autocomplete="off"><label class="ml-vh" for="ml-q">낱말이나 문법 찾기</label>' + IC.find +
        '<input id="ml-q" type="search" inputmode="search" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="낱말 · 문법 찾기" maxlength="60">' +
        '<button type="submit" aria-label="찾기">' + IC.go + '</button></form>' +
        '<p class="ml-links"><a href="meine-woerter/">내 단어' + (words ? '<b>' + words + '</b>' : '') + '</a><a href="mein-lernen/">나의 학습</a></p></div>' +
      (fresh ? startHTML() :
      '<div class="ml-b"><h3>이어서 하기</h3>' + resumeHTML() + '</div>' +
      '<div class="ml-c"><h3>오늘 할 것</h3>' + todoHTML() + '</div>');
    q = box.querySelector('#ml-q');
    q.value = val;
    if (had) q.focus();
    box.hidden = false;
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-jump]') : null, h, sec, calm;
    if (!b || !(h = document.getElementById(b.getAttribute('data-jump')))) return;
    sec = h.closest('section') || h;
    calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    try { sec.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); } catch (x) { sec.scrollIntoView(); }
    h.setAttribute('tabindex', '-1');
    try { h.focus({ preventScroll: true }); } catch (x) {}
  });
  box.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = String(box.querySelector('#ml-q').value || '').replace(/\s+/g, ' ').trim();
    location.href = 'suche/' + (q ? '#q=' + encodeURIComponent(q) : '');
  });
  function soon() { if (box.contains(document.activeElement) && document.activeElement.id === 'ml-q' && document.activeElement.value) return; try { render(); } catch (e) {} }
  try { render(); } catch (e) { box.hidden = true; return; }
  /* 다른 기기의 기록을 받았거나, 학습 앱에서 돌아왔을 때 다시 셈 */
  window.addEventListener('soda-sync', soon);
  window.addEventListener('pageshow', function (e) { if (e.persisted) soon(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') soon(); });
})();
