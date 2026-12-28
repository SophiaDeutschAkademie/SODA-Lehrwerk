/* SODA MEIN LERNEN · 나의 학습 — Sophia Deutsch Akademie
   이 브라우저에 남은 학습 기록(로그인한 브라우저에서는 계정에 저장된 기록과 같음)을 학습자에게 보여 줍니다.
     최근 30일: 공부한 날 · 학습 시간 · 날마다의 막대
     영역별 학습량(어휘 · 문법 · 읽기 · 듣기 · 쓰기 · 말하기)과 비어 있는 영역
     자료별 기록(선생님 회원관리 화면의 「학습별 요약」과 같은 셈)
   셈은 ../assets/lern/rec-lib.js(회원 서버 tools/members-worker/worker.js 의 recLib 을 옮긴 것)와 ../assets/lern/core.js 가 합니다.
   학습 시간: 앱이 남긴 풀이 기록의 시간과, 학습 시각 칸(../assets/lern/track.js 가 적는 5분 칸) 가운데 큰 쪽입니다(어림값).
   이 화면이 쓰는 것은 레벨 하나(soda-lern:set)뿐입니다. 다른 앱의 기록은 읽기만 합니다. */
(function () {
  'use strict';
  var L = window.SodaLern, U = window.SodaLernUI, R = window.SodaRec;
  if (!L || !U) return;
  var ICON = U.ICON, esc = L.esc, app = document.getElementById('app');
  var DAYS = 30, SHOW_APPS = 6, SHOW_DAYS = 5;
  var state = { allApps: false, allDays: false };
  /* 영역이 비어 있을 때 권하는 자료(목차의 순서) */
  var START = { wo: ['vokalab', 'nuance', 'ausdruecke'], gr: ['syntalab', 'formen', 'fehler'], le: ['lese'], ho: ['hoer', 'diktat'], sc: ['schreib'], sp: ['sprechtraining', 'aussprache', 'sprechen'] };

  window.SODA_SYNC_BUSY = function () { return L.busy(); };
  window.SODA_SYNC_RELOAD = function () { render(true); return true; };

  function dur(m) { m = Math.round(m); return R ? R.dur(m) : m + '분'; }
  function durShort(m) {   /* 통계 칸: 큰 숫자와 작은 단위 */
    m = Math.round(m);
    if (m < 60) return m + '<small>분</small>';
    var h = Math.floor(m / 60), r = m % 60;
    return h + '<small>시간</small>' + (r ? ' ' + r + '<small>분</small>' : '');
  }
  function appLink(id, cls) {
    var a = L.APP[id];
    return a ? '<a class="' + (cls || 'lnk') + '" href="' + esc(L.href(a.url)) + '">' + esc(a.de) + '</a>' : '';
  }
  /* 오늘(또는 어제)까지 이어서 공부한 날 수 */
  function streak(S, T) {
    var has = {}, n = 0, d;
    S.days.forEach(function (x) { if (x.mins > 0 || x.apps.length) has[x.day] = 1; });
    d = has[T] ? T : T - 1;
    while (has[d]) { n++; d--; }
    return n;
  }

  function levelCard() {
    var set = L.settings().lv, guess = L.guessLevel(), cur = L.LEVELS.indexOf(set) >= 0 ? set : '';
    return '<section class="card ml-lv" aria-labelledby="ml-lv-h"><h2 class="card-h" id="ml-lv-h">내 레벨<small>' + (cur ? '고른 레벨' : guess ? '기록으로 본 레벨 ' + guess : '아직 고르지 않았어요') + '</small></h2>' +
      '<div class="tg" role="group" aria-label="레벨 고르기">' + L.LEVELS.map(function (lv) {
        return '<button type="button" class="tg-b" data-lv="' + lv + '" aria-pressed="' + (lv === cur) + '">' + lv + '</button>';
      }).join('') + '</div>' +
      '<p class="note ml-lv-n">' + (cur ? '목차의 「오늘 할 것」과 검색의 문장 순서를 ' + cur + '에 맞춰요. 고른 레벨을 한 번 더 누르면 기록으로 정해요.'
        : '레벨을 고르면 목차의 「오늘 할 것」과 검색의 문장 순서를 그 레벨에 맞춰요.' + (guess ? ' 고르지 않으면 ' + guess + '로 봐요.' : '')) + '</p></section>';
  }
  function chart(S, T) {
    var by = {}, max = 0, bars = '', act = 0, i, d, m;
    S.days.forEach(function (x) { by[x.day] = x; });
    for (i = DAYS - 1; i >= 0; i--) { m = by[T - i] ? by[T - i].mins : 0; if (m > max) max = m; }
    for (i = DAYS - 1; i >= 0; i--) {
      d = T - i; m = by[d] ? by[d].mins : 0;
      var on = !!by[d] && (m > 0 || by[d].apps.length > 0), h = on ? Math.max(8, Math.round(m / (max || 1) * 100)) : 0, wd = L.wday(d);
      if (on) act++;
      bars += '<span class="ml-bar' + (on ? ' on' : '') + (i === 0 ? ' today' : '') + (wd === '일' ? ' sun' : '') + '" title="' + L.mmdd(d) + ' (' + wd + ')' + (on ? ' · ' + dur(m) : ' · 기록 없음') + '">' +
        '<i style="height:' + h + '%"></i>' + (i === 0 ? '<em>오늘</em>' : wd === '월' ? '<em>' + L.mmdd(d).replace('월 ', '.').replace('일', '') + '</em>' : '') + '</span>';
    }
    return '<div class="ml-chart" role="img" aria-label="최근 ' + DAYS + '일 가운데 ' + act + '일 공부했어요.">' + bars + '</div>';
  }
  function areaRows(S) {
    var A = L.areas(DAYS, S), ids = L.SKILLS.slice(), max = 1, empty = [];
    L.AREAS.forEach(function (a) { if (ids.indexOf(a[0]) < 0 && A[a[0]].mins > 0) ids.push(a[0]); });
    ids.forEach(function (id) { if (A[id].mins > max) max = A[id].mins; });
    var rows = ids.map(function (id) {
      var a = A[id], info = L.AREA[id], none = !a.days;
      if (none && L.SKILLS.indexOf(id) >= 0) empty.push(info.ko);
      var apps = Object.keys(a.apps).sort(function (x, y) { return a.apps[y] - a.apps[x]; }).slice(0, 3).map(function (x) { return appLink(x, 'ml-app'); }).join('');
      return '<li class="ml-area' + (none ? ' none' : '') + '"><div class="ml-area-h"><b>' + esc(info.ko) + '</b><span lang="de">' + esc(info.de) + '</span>' +
        '<em>' + (none ? '기록 없음' : dur(a.mins) + ' · ' + a.days + '일') + '</em></div>' +
        '<span class="bar" aria-hidden="true"><i style="width:' + (none ? 0 : Math.max(3, Math.round(a.mins / max * 100))) + '%"></i></span>' +
        '<p class="ml-area-a">' + (none ? '<span>시작하기</span>' + (START[id] || []).map(function (x) { return appLink(x, 'ml-app'); }).join('') : apps) + '</p></li>';
    }).join('');
    return { html: '<ul class="ml-areas">' + rows + '</ul>', empty: empty };
  }
  function appRows(S) {
    var list = S.apps.filter(function (a) { return L.APP[a.id]; }), shown = state.allApps ? list : list.slice(0, SHOW_APPS);
    if (!list.length) return '';
    return '<h2 class="h2">자료별 기록<small>' + list.length + '개 · 최근에 한 것부터</small></h2><ul class="ml-apps">' + shown.map(function (a) {
      var items = a.items.slice(0, 8), more = a.items.length - items.length;
      return '<li class="ml-approw"><div class="ml-app-h"><a href="' + esc(L.href(a.url)) + '"><b lang="de">' + esc(a.name) + '</b><span>' + esc(a.ko || a.sub) + '</span></a>' +
        '<em>' + (a.last ? L.ago(a.last) : '') + '</em></div>' +
        (a.recs ? '<p class="ml-amount">' + esc(a.amount) + '</p>' : '') +
        (a.d30 ? '<p class="note">최근 30일 ' + a.d30 + '일' + (a.m30 ? ' · ' + dur(a.m30) : '') + '</p>' : '') +
        (items.length ? '<details class="ml-det"><summary>자세히</summary><ul>' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
          (more > 0 ? '<li class="note">그 밖에 ' + more + '개</li>' : '') + '</ul></details>' : '') + '</li>';
    }).join('') + '</ul>' +
      (list.length > shown.length ? '<button type="button" class="ml-moreb" data-act="apps">모두 보기 · ' + (list.length - shown.length) + '개 더</button>' : '');
  }
  function dayRows(S, T) {
    var list = S.days.filter(function (d) { return d.day <= T && d.apps.length; }), shown = state.allDays ? list.slice(0, 30) : list.slice(0, SHOW_DAYS);
    if (!list.length) return '';
    return '<h2 class="h2">최근 학습<small>공부한 날 ' + S.dAll + '일</small></h2><ul class="ml-days">' + shown.map(function (d) {
      return '<li class="ml-day"><div class="ml-day-h"><b>' + L.mmdd(d.day) + '</b><span>' + L.wday(d.day) + '요일</span><em>' + (d.mins ? dur(d.mins) : '') + '</em></div><ul>' +
        d.apps.map(function (x) {
          var notes = x.notes.slice(0, 2).join(' · ');
          return '<li><span lang="de">' + esc(x.name) + '</span>' + (x.mins ? '<em>' + dur(x.mins) + '</em>' : '') + (notes ? '<small>' + esc(notes) + (x.notes.length > 2 ? ' 외 ' + (x.notes.length - 2) + '건' : '') + '</small>' : '') + '</li>';
        }).join('') + '</ul></li>';
    }).join('') + '</ul>' +
      (!state.allDays && list.length > shown.length ? '<button type="button" class="ml-moreb" data-act="days">더 보기 · ' + Math.min(30, list.length) + '일까지</button>' : '');
  }
  function render(keep) {
    var y = window.scrollY, S = L.summary(true), T = L.today(), has = S.apps.length || S.days.length;
    document.title = '나의 학습 | SODA Lehrwerk';
    var ar = areaRows(S), st = streak(S, T), due = 0;
    try { due = L.q.dueNow().n; } catch (e) { due = 0; }
    var body = !has
      ? '<div class="empty"><b>아직 학습 기록이 없어요</b>학습 앱에서 공부하면 이 화면에 날마다의 학습량이 쌓여요.<div class="actions"><a class="btn pri sm" href="' + L.href('#inhalt') + '">목차에서 고르기' + ICON.right + '</a></div></div>'
      : '<div class="stats ml-stats"><div class="stat"><b>' + S.d30 + '<small>일</small></b><span>최근 30일에 공부한 날</span></div>' +
        '<div class="stat"><b>' + durShort(S.m30) + '</b><span>최근 30일 학습 시간</span></div>' +
        '<div class="stat"><b>' + st + '<small>일</small></b><span>' + (st ? '이어서 공부한 날' : '오늘 공부하면 1일') + '</span></div></div>' +
        '<section class="card ml-c"><h2 class="card-h">최근 30일<small>막대가 높을수록 오래 공부한 날</small></h2>' + chart(S, T) + '</section>' +
        '<h2 class="h2">영역별 학습<small>최근 30일</small></h2>' +
        (ar.empty.length ? '<p class="ml-gap">' + ICON.find + '<span>최근 30일 동안 <b>' + ar.empty.map(esc).join(' · ') + '</b> 기록이 없어요.</span></p>' : '') +
        ar.html + dayRows(S, T) + appRows(S);
    app.innerHTML = '<main id="main" class="page' + (keep ? '' : ' view') + '" tabindex="-1">' + U.top('SODA MEIN LERNEN', L.base + '#inhalt') + U.nav('lernen') +
      '<div class="sec-h"><span class="kicker">MEIN LERNEN</span><h1>나의 학습</h1>' +
      '<p>무엇을 얼마나 공부했는지, 어느 영역이 비어 있는지 한눈에 봐요.' + (due ? ' 오늘 복습할 것이 <a class="lnk" href="' + L.href('wiederholung/') + '">' + due + '개</a> 있어요.' : '') + '</p></div>' +
      levelCard() + body +
      '<p class="foot-note">학습 시간은 풀이 기록과 화면을 쓰고 있던 5분 칸으로 어림한 값이에요. 쓴 글과 답의 내용은 여기에 나오지 않아요. ' +
      '기록은 이 브라우저에 저장되고, 학습 포탈이나 Lehrwerk 회원으로 로그인한 브라우저에서는 계정에도 저장돼 다른 기기에서 이어 볼 수 있어요.</p></main>';
    if (keep) window.scrollTo(0, y);
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lv]');
    if (b) {
      var lv = b.getAttribute('data-lv');
      L.setLevel(b.getAttribute('aria-pressed') === 'true' ? '' : lv);
      render(true);
      var nb = app.querySelector('[data-lv="' + lv + '"]'); if (nb) nb.focus({ preventScroll: true });
      return;
    }
    b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.getAttribute('data-act') === 'apps') state.allApps = true;
    if (b.getAttribute('data-act') === 'days') state.allDays = true;
    render(true);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) render(true); });
  render(false);
})();
