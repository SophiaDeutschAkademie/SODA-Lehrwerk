/* SODA Lehrwerk · 목차의 홈 탭 「오늘 먼저」 — index.html 이 불러옵니다(assets/lern/core.js 다음에).
   홈 탭의 <div id="ml"> 를 채웁니다. 모양은 assets/lern/toc.css, 셈은 assets/lern/core.js.
     단어 암기 랭킹   Vokalab 단어를 많이 학습한 다섯 사람(최근 7일의 하루 평균 단어 수). 숫자는 회원 서버의 /rang(tools/members-worker). 누르면 Vokalab.
                      핸드폰과 컴퓨터의 왼쪽 열에서는 한 줄(왼쪽에 제목과 「7일 하루 평균」, 오른쪽에 다섯 사람)이고, 다섯 사람이 그 옆에 다 들어가지 않으면 아랫줄로 내려갑니다(toc.css 의 「핸드폰」 · 「컴퓨터」)
     검색             위쪽 띠의 돋보기(#tb-f)를 누르면 띠 아래(#tb-q)에 검색 칸이 열림. 넣은 말은 suche/#q=낱말 로 보냄
     PDF 교재         인쇄용 문법책 · 단어장 · 모의고사를 모은 pdf/ 로 가는, 색을 채운 칸. 책 그림은 assets/lern/pdf-buecher-1x · 2x · 3x.webp(화면 배율마다 하나)
     학원 홈페이지    학원 로고 · 이름 · 「홈페이지 바로가기」. sophiadeutsch.com 이 새 창으로 열림. 누른 수는 접속 통계 페이지와 GoatCounter 에 homepage/banner 로 남음.
                      핸드폰과 컴퓨터의 왼쪽 열에서는 PDF 교재와 반 칸씩 나란히, 폭 901~1239px 에서는 PDF 교재 바로 아래의 낮은 배너
     날짜 · 제목      「오늘 할 것이 2가지 남았어요」, 이번 주에 공부한 날(누르면 나의 학습)
     지금 할 것       낮은 칸 하나(폭 901~1239px 에서는 큰 칸). 아래 순서에서 아직 안 한 첫째: 오늘의 단어(Vokalab 에 하루 목표가 있고 2주 안에 열었을 때) → 오늘 복습 → 문장 강화의 다시 볼 문형 → 표현 카드의 오늘 복습 → 이어서 하기(마지막으로 공부한 자리) → 추천 훈련
     오늘 할 것       나머지 일. 단어(Vokalab 이 적어 둔 voka-heute. Vokalab 의 쉬는 날에는 「쉬는 날」로 보이고 할 일로 세지 않음) · 복습(오늘 복습할 수) · 문형(문장 강화에서 오늘 다시 볼 문형이 있을 때만) · 표현(표현 카드에서 오늘 복습할 카드가 있을 때만)
                      · 추천 훈련(지난 2주 동안 가장 적게 한 영역)
                      · SODA(학습 5분마다 쌓인 광석, assets/lern/mine.js. 켜 둔 Vokalab 농장이 있을 때만, vokalab/#mine 으로 바로 SODA 캐기)
                      · 알림(복습 알림 켜기, assets/lern/erinnerung.js. 켤 수 있고 아직 켜지 않은 사람에게 처음 2주 동안만. 누르면 그 자리에서 켬)
     이어서 하기      마지막으로 공부한 자리 두 곳. 핸드폰에서는 제목 옆에 자료 이름만 한 줄로(두 이름이 다 들어가지 않으면 하나만)
                      (학습 시각 칸 soda-act:last, 없으면 앱 기록의 마지막 시각). 큰 칸에 나온 자리와 단어 줄에 있는 Vokalab 은 빼고
     내 단어 · 나의 학습 · 공부법 으로 가는 버튼
     처음 온 사람     이 기기에 공부한 기록이 없으면 오늘 할 것 대신 「무엇을 하러 오셨나요?」(목표 여섯 가지)와 그 목표에 맞는 시작 순서 네 단계(「처음 배워요」는 레벨 테스트를 더해 다섯 단계).
                      컴퓨터에서는 그 위에 안내 한 줄(.ml-zp)
   컴퓨터(폭 1240px 이상)에서는 홈이 왼쪽 열 하나이고 늘 보입니다(index.html 의 「컴퓨터(폭 1240px 이상)」). 내 단어 · 나의 학습은 위쪽 띠(#tb-l)에 그리고,
   나머지는 보이는 차례대로(날짜 · 제목 → 지금 할 것 → 오늘 할 것 → 이어서 하기 → 이번 주 → PDF 교재 · 학원 홈페이지 → 단어 암기 랭킹) 그립니다. 공부법 버튼은 내지 않습니다(연구 탭에 있음).
   이 칸은 학습 기록을 읽기만 합니다(localStorage 에 아무 값도 쓰지 않음). 고른 목표('soda-ziel')와 마지막으로 받은 랭킹('soda-rang')만 그 창의 sessionStorage 에 둡니다. */
(function () {
  'use strict';
  var L = window.SodaLern, box = document.getElementById('ml');
  if (!L || !box) return;
  var esc = L.esc, home = box.parentNode;
  /* 컴퓨터(폭 1240px 이상)인가. 위쪽 띠에 링크 자리(#tb-l)가 있을 때만 */
  var mq = window.matchMedia ? window.matchMedia('(min-width:1240px)') : null, slotL = document.getElementById('tb-l');
  function wide() { return !!(mq && mq.matches && slotL); }
  var S = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var IC = {
    find: '<svg ' + S + '><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    go: '<svg ' + S + '><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    out: '<svg ' + S + '><path d="M7 17L17 7M8.5 7H17v8.5"/></svg>',
    ok: '<svg ' + S + '><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    plus: '<svg ' + S + '><path d="M12 6v12M6 12h12"/></svg>',
    off: '<svg ' + S + '><path d="M7 12h10"/></svg>',
    bell: '<svg ' + S + '><path d="M18 9a6 6 0 1 0-12 0c0 6-2.5 7.5-2.5 7.5h17S18 15 18 9"/><path d="M10 20.5a2.3 2.3 0 0 0 4 0"/></svg>'
  };
  var MAX_AGE = 45 * 86400000;      /* 이보다 오래된 자리는 「이어서 하기」에 내지 않음 */
  var REST = 14 * 86400000;         /* Vokalab 을 이보다 오래 열지 않았으면 단어를 큰 칸에 먼저 내지 않음 */

  /* 처음 온 사람의 목표 여섯 가지와 시작 순서. [주소(목차 기준, # 은 목차의 다른 탭), 할 일, 자료 이름] */
  var GOALS = [
    ['처음 배워요', 'A1부터 차례대로', [['https://sophiadeutschakademie.github.io/test/', '내 레벨 확인하기', '레벨 테스트 15분 · 배운 적이 있으면 먼저'],
      ['#grammatik', '나이에 맞는 교재', '어린이 · 청소년 · 성인 독일어'], ['vokalab/', '기초 단어', 'Vokalab A1–A2'],
      ['grammatik/#/L01', '문법 1과부터', 'Syntalab Lektion 1 명사의 성과 관사'], ['sprechtraining/#/a1', '첫 대화 말하기', 'Sprechtraining A1']]],
    ['시험을 준비해요', 'Goethe · telc · TestDaF', [['vokalab/', '시험에 꼭 필요한 단어', 'Vokalab 시험용'], ['lesetraining/', '독해 훈련', 'Lesetraining'],
      ['hoertraining/', '듣기 훈련', 'Hörtraining'], ['#modelltest', '모의고사 풀기', 'SODA Modelltest']]],
    ['단어를 외워요', '하루 목표를 정해서', [['vokalab/', '레벨별 단어장', 'Vokalab A1–C1'], ['praepositionen/', '전치사의 모든 것', 'Präpositionen'],
      ['praefixe/', '전철의 모든 것', 'Präfixe'], ['ausdruecke/#/liste', '표현 카드', 'Ausdrücke A1–C1']]],
    ['문법을 정리해요', '읽고, 풀고, 고치기', [['grammatik/', '문법 교재', 'Syntalab'], ['grammatik/#/uebungen', '문법 연습', 'Grammatikübungen'],
      ['formentrainer/', '변화 훈련', 'Formentrainer'], ['fehlerklinik/', '오류 클리닉', 'Fehlerklinik']]],
    ['듣고 말하고 싶어요', '소리와 대화 중심', [['aussprachetraining/', '발음 훈련', 'Aussprachetraining'], ['hoertraining/', '듣기 훈련', 'Hörtraining'], ['diktattraining/', '받아쓰기 훈련', 'Diktattraining'],
      ['sprechtraining/', '말하기 훈련', 'Sprechtraining'], ['ausdruecke/#/redemittel', '회화 패턴과 반응', '표현 카드 A1–B2']]],
    ['독일에서 살아요', '생활과 일에 쓰는 표현', [['ausdruecke/#/redemittel', '회화 패턴과 반응', '표현 카드 A1–B2'], ['ausdruecke/#/msg', '일상을 위한 MSG', '표현 카드 A2–C1'],
      ['ausdruecke/#/business', '비즈니스 표현', '표현 카드 A2–C1'], ['dtz/', 'DTZ 모의고사', 'Deutsch-Test für Zuwanderer']]]
  ];
  var goal = 0;
  try { goal = Math.min(GOALS.length - 1, Math.max(0, parseInt(sessionStorage.getItem('soda-ziel'), 10) || 0)); } catch (e) {}

  /* ── 오늘 할 것 ──
     { ko 짧은 이름, de 자료, right 오른쪽 글, url, done, soft(세지 않는 줄), first(큰 칸에 먼저 낼 일), title · info · cta · pct 큰 칸에 쓸 글 } */
  function tasks(v) {
    var out = [], o, d, n = 0, up = [];
    /* 단어 */
    if (v) {
      var name = 'Vokalab ' + v.label + (v.exam ? ' 시험용' : ''), done = v.fresh && v.n >= v.quota, rest = Math.max(0, v.quota - v.n), due = v.fresh && v.due ? '복습 ' + v.due + '개' : '';
      if (v.rest && !done) out.push({ id: 'vokalab', ko: '단어', de: name, url: 'vokalab/', soft: true, off: true, right: '쉬는 날' });
      else out.push({ id: 'vokalab', ko: '단어', de: name + (due ? ' · ' + due : ''), url: 'vokalab/', done: done, first: L.now() - v.t < REST,
        right: done ? v.quota + '단어 마침' : v.n ? rest + '단어 남음' : '하루 ' + v.quota + '단어',
        title: name, info: '오늘 ' + v.n + ' / ' + v.quota + '단어 · ' + (due || rest + '단어 남음'), pct: Math.min(1, v.n / v.quota), cta: v.n ? '이어서 하기' : '시작하기' });
    }
    /* 복습: 다른 앱의 기록에서 새로 틀린 것까지 세되 저장하지는 않음. 복습할 것도 다음 복습도 없으면 줄을 내지 않음 */
    try { o = L.q.load(); L.q.scan(o); d = L.q.due(o); n = d.n; up = L.q.upcoming(o, 7); } catch (e) { n = 0; }
    if (n) out.push({ id: 'wdh', ko: '복습', de: '틀린 문항 · 내 단어', url: 'wiederholung/', first: true, right: n + '개', title: '오늘 복습', kt: true, info: '틀린 문항과 내 단어 ' + n + '개', cta: '복습 시작하기' });
    else if (up.length) out.push({ id: 'wdh', ko: '복습', de: '오늘 복습할 것은 없어요', url: 'wiederholung/', done: true, right: '다음 ' + L.inDays(up[0].day) + ' ' + up[0].n + '개' });
    /* 문형: 문장 강화에서 배운 문형을 1 · 3 · 7일 뒤 새 문장으로 다시 보기. 한 번에 다섯 문형까지 */
    var sz = 0;
    try { sz = L.satzDue().due; } catch (e) { sz = 0; }
    if (sz) out.push({ id: 'satz', ko: '문형', de: '문장 강화 · 배운 문형 다시 보기', url: 'satzwerkstatt/#/heute', first: true, right: sz + '개', title: '문형 다시 보기', kt: true, info: '문장 강화 · 다시 볼 문형 ' + sz + '개' + (sz > 5 ? ', 한 번에 5개씩' : ''), cta: '다시 보기' });
    /* 표현: 표현 카드(ausdruecke/)에서 복습할 때가 된 카드. 한 번에 30장까지 */
    var ka = 0;
    try { ka = L.cardsDue().due; } catch (e) { ka = 0; }
    if (ka) out.push({ id: 'ausdruecke', ko: '표현', de: '표현 카드 · 오늘 복습', url: 'ausdruecke/#/heute', first: true, right: ka + '장', title: '표현 카드 복습', kt: true, info: '복습할 때가 된 카드 ' + ka + '장' + (ka > 30 ? ' · 한 번에 30장씩' : ''), cta: '복습 시작하기' });
    /* 추천 훈련 */
    var p = L.pickTraining(), ap = L.APP[p.id], nm = ap.de + (p.id === 'lese' && p.lv ? ' ' + p.lv : '');
    out.push({ id: p.id, ko: L.AREA[p.area].ko, de: nm, url: p.url, done: p.done, right: p.done ? '오늘 했어요' : p.known ? '요즘 적게 한 영역' : '오늘의 추천',
      title: nm, info: ap.ko + ' · ' + (p.known ? '요즘 가장 적게 한 영역이에요' : '오늘의 추천이에요'), cta: '시작하기' });
    var m = mine();
    if (m) out.push(m);
    /* 하루 목표를 정하지 않은 사람: 맨 아래에 권하는 줄. 할 일로 세지 않음 */
    if (!v) out.push({ id: 'vokalab', ko: '단어', de: 'Vokalab', url: 'vokalab/', soft: true, right: '하루 목표 정하기' });
    /* 복습 알림: 알릴 것이 생긴 사람(하루 목표 · 복습 · 문형 · 표현 카드 가운데 하나라도 있음)에게만 권함. 할 일로 세지 않음 */
    if (window.SodaErin && (v || n || up.length || sz || ka)) { var er = null; try { er = window.SodaErin.offer(); } catch (e) {} if (er) out.push(er); }
    return out;
  }
  /* SODA 캐기: 학습 앱에서 공부한 5분마다 쌓인 광석. Vokalab 농장을 켜 둔 사람에게만 보입니다 */
  function mine() {
    var M = window.SodaMine, st;
    if (!M) return null;
    try { st = M.state(); } catch (e) { return null; }
    if (!st.farm) return null;
    if (st.left) return { id: 'mine', ko: 'SODA', de: '광석 캐기 · Vokalab 농장', url: 'vokalab/#mine', right: '광석 ' + st.left + '개' };
    if (st.today.ore) return { id: 'mine', ko: 'SODA', de: '오늘 쌓인 광석을 모두 캤어요', url: 'vokalab/#mine', done: true, right: '' };
    return { id: 'mine', ko: 'SODA', de: '학습 5분마다 광석이 하나 쌓여요', url: 'vokalab/#mine', soft: true, right: '' };
  }
  function places() { return L.resume().filter(function (p) { return L.now() - p.t < MAX_AGE; }); }
  /* 자리의 이름: 앱 이름과 다른 제목이 있으면 그 제목, 없으면 한국어 이름 */
  function where(p) { var a = L.APP[p.id]; return p.title && p.title !== a.de && p.title !== a.ko ? p.title : a.ko; }
  /* 큰 칸에 낼 것 */
  function pick(T, P, v) {
    var i, a, own = v && (v.rest || v.fresh && v.n >= v.quota) ? 'vokalab' : '';   /* 오늘 목표를 채웠거나 쉬는 날인 Vokalab 은 이어서 하기로 다시 권하지 않음 */
    for (i = 0; i < T.length; i++) if (T[i].first && !T[i].done) return T[i];
    for (i = 0; i < P.length; i++) if (P[i].id !== own) {
      a = L.APP[P[i].id];
      return { id: a.id, place: P[i], title: a.de, info: where(P[i]) + ' · ' + L.ago(P[i].t), url: P[i].url, cta: '이어서 하기' };
    }
    for (i = 0; i < T.length; i++) if (T[i].title && !T[i].done) return T[i];
    return { id: 'lernen', title: '나의 학습', info: '이번 주에 무엇을 얼마나 공부했는지 볼 수 있어요', url: 'mein-lernen/', cta: '나의 학습 보기', end: true };
  }

  /* ── 화면 조각 ── */
  function weekHTML(v) {
    var T = L.today(), mon = T - (new Date(T * 86400000).getUTCDay() + 6) % 7, has = {}, n = 0, out = '', i, d;
    L.actRows().forEach(function (r) { has[r[0]] = 1; });
    L.resume().forEach(function (p) { if (p.id !== 'vokalab') has[L.dnum(p.t)] = 1; });
    if (v && v.fresh && v.n) has[T] = 1;
    for (i = 0; i < 7; i++) {
      d = mon + i;
      if (has[d] && d <= T) n++;
      out += '<span class="' + (has[d] && d <= T ? 'on' : '') + (d === T ? ' now' : '') + '"><small>' + L.wday(d) + '</small><b>' + new Date(d * 86400000).getUTCDate() + '</b></span>';
    }
    return '<a class="ml-w" href="mein-lernen/" aria-label="이번 주에 공부한 날 ' + n + '일, 나의 학습 보기">' + out + '</a>';
  }
  function heroHTML(h, T) {
    var all = T.filter(function (t) { return !t.soft; }), done = all.filter(function (t) { return t.done; }).length;
    return '<section class="ml-now" aria-label="' + (h.place ? '이어서 하기' : '지금 할 것') + '">' +
      '<p class="ml-now-l"><span>' + (h.end ? '모두 마친 날' : h.place ? '마지막으로 공부한 곳' : '지금 할 것 · ' + esc(h.ko)) + '</span>' + (h.place || h.end ? '' : '<span>' + (done + 1) + ' / ' + all.length + '</span>') + '</p>' +
      '<h2' + (h.end || h.kt ? '' : ' lang="de"') + '>' + esc(h.title) + '</h2><p class="ml-now-i">' + esc(h.info) + '</p>' +
      (typeof h.pct === 'number' ? '<span class="ml-bar" aria-hidden="true"><i style="width:' + Math.round(h.pct * 100) + '%"></i></span>' : '') +
      '<a class="ml-now-b" href="' + esc(h.url) + '"><span>' + h.cta + '</span>' + IC.go + '</a></section>';
  }
  function restHTML(T, h) {
    var rest = T.filter(function (t) { return t !== h; });
    if (!rest.length) return '';
    return '<section class="ml-rest" aria-labelledby="ml-rest-h"><h2 id="ml-rest-h">오늘 할 것</h2><ul>' + rest.map(function (t) {
      return '<li><a class="' + (t.done ? 'done' : t.soft ? 'soft' : '') + '" href="' + esc(t.url) + '"' + (t.act ? ' role="button" data-er' : '') + '><i aria-hidden="true">' + (t.done || t.on ? IC.ok : t.id === 'alarm' ? IC.bell : t.off ? IC.off : t.soft ? IC.plus : '') + '</i><b>' + esc(t.ko) + '</b><span>' + esc(t.de) + '</span>' +
        (t.right ? '<em>' + esc(t.right) + '</em>' : '') + (t.done ? '<span class="vh">마침</span>' : '') + '</a></li>';
    }).join('') + '</ul></section>';
  }
  function resumeHTML(P, h, v) {   /* 큰 칸에 나온 자리와, 단어 줄이 이미 있는 Vokalab 은 뺌 */
    var list = P.filter(function (p) { return p !== h.place && p.id !== h.id && !(v && p.id === 'vokalab'); }).slice(0, 2);
    if (!list.length) return '';
    return '<section class="ml-re" aria-labelledby="ml-re-h"><h2 id="ml-re-h">이어서 하기</h2><ul>' + list.map(function (p) {
      return '<li><a href="' + esc(p.url) + '"><b lang="de">' + esc(L.APP[p.id].de) + '</b><span>' + esc(where(p)) + '</span><em>' + esc(L.ago(p.t)) + '</em></a></li>';
    }).join('') + '</ul></section>';
  }
  function stepsHTML() {
    return '<h2 id="ml-st-h">이 순서로 시작하세요</h2><ol>' + GOALS[goal][2].map(function (x, i) {
      return '<li><a href="' + x[0] + '"><i aria-hidden="true">' + (i + 1) + '</i><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span>' + IC.go + '</a></li>';
    }).join('') + '</ol>';
  }
  /* PDF 교재: 왼쪽에 이름 · 들어 있는 것 · 화살표, 오른쪽에 책 그림. 핸드폰과 컴퓨터의 왼쪽 열에서는 반 칸(이름 옆에 작은 책 그림, 아래에 들어 있는 것. 화살표는 없음) */
  function pdfHTML() {
    return '<a class="ml-pdf" href="pdf/"><span class="ml-pdf-t"><b>PDF 교재</b><small>문법 · 단어장 · 모의고사</small><i aria-hidden="true">' + IC.go + '</i></span>' +
      '<img src="assets/lern/pdf-buecher-2x.webp" srcset="assets/lern/pdf-buecher-1x.webp 1x,assets/lern/pdf-buecher-2x.webp 2x,assets/lern/pdf-buecher-3x.webp 3x" width="150" height="103" alt="" decoding="async"></a>';
  }
  /* 학원 홈페이지 바로가기: 왼쪽에 학원 로고(원래 색 그대로), 가운데에 이름 · 할 일, 오른쪽에 새 창 화살표. 핸드폰과 컴퓨터의 왼쪽 열에서는 반 칸(이름 옆에 로고, 아래에 할 일과 작은 화살표) */
  function hpHTML() {
    return '<a class="ml-hp" href="https://www.sophiadeutsch.com/" target="_blank" rel="noopener"><img src="assets/logo.png" width="38" height="44" alt="">' +
      '<span class="ml-hp-t"><b>소피아 독일어학원</b><small>홈페이지 바로가기<span class="vh"> (새 창)</span></small></span><i aria-hidden="true">' + IC.out + '</i></a>';
  }
  /* 만든 사람: 선생님의 학력과 경력(autor/)으로 가는 낮은 배너. 이름은 필기체 그림(흰색이라 밝은 화면과 어두운 화면 모두 남색 바탕). 누른 수는 접속 통계 페이지에 autor/banner 로 남음 */
  function autorHTML() {
    return '<a class="ml-au" href="autor/"><b>만든 사람</b><img src="assets/lern/kim-jonghoon.svg" width="106" height="33" alt="Kim Jonghoon">' +
      '<small>독일·스위스 12년, C2<br>수업 17년, 육사 강의</small><i aria-hidden="true"><svg ' + S + '><path d="M9 5l7 7-7 7"/></svg></i></a>';
  }
  /* PDF 교재 · 홈페이지 배너 · 만든 사람은 모든 폭에서 한 묶음(.ml-k). 핸드폰과 컴퓨터(1240px 이상)에서는 앞의 둘이 옆으로 나란히, 만든 사람은 그 아래 한 줄. 그 사이 폭에서는 셋 다 위아래로 */
  function cardsHTML() { return '<div class="ml-k">' + pdfHTML() + hpHTML() + autorHTML() + '</div>'; }
  function goalsHTML() {
    return '<section class="ml-ziel"><p class="ml-zp">처음 오셨나요? 목표를 고르면 시작 순서를 알려 드려요</p><h2 class="ml-t">무엇을 하러 오셨나요?</h2><div class="ml-ziele" role="group" aria-label="목표 고르기">' + GOALS.map(function (g, i) {
      return '<button type="button" data-ziel="' + i + '" aria-pressed="' + (i === goal) + '"><b>' + g[0] + '</b><span>' + g[1] + '</span></button>';
    }).join('') + '</div></section><section class="ml-st" id="ml-st" aria-labelledby="ml-st-h">' + stepsHTML() + '</section>';
  }
  function isNew(words, v) {
    try { return !words && !v && !L.resume().length; } catch (e) { return false; }
  }
  /* 단어 암기 랭킹. RG 는 회원 서버가 준 { top [{ n 가린 아이디(수강생은 이니셜), d 하루 단어 수 }] }.
     실제 학습 기록만 냅니다. v 가 붙은 줄은 2026.12.26에 뺀 봇입니다(그 창에 남아 있는 예전 답). 내지 않습니다.
     받기 전에는 같은 크기의 빈 칸을 보여 아래 내용이 밀리지 않게 하고, 받지 못하면 칸을 내지 않습니다 */
  var RG_URL = 'https://soda-members.windschlaf.workers.dev/rang', RG_TTL = 600000, RG = null, rgAt = 0, rgNo = false;
  function rgTop(r) { return r && Array.isArray(r.top) ? r.top.filter(function (x) { return x && !x.v; }).slice(0, 5) : []; }
  function rgOk(r) { return !!r && r.ok === true && rgTop(r).length > 0; }
  try { var rgS = JSON.parse(sessionStorage.getItem('soda-rang') || 'null'); if (rgS && rgOk(rgS.r)) { RG = rgS.r; rgAt = +rgS.at || 0; } } catch (e) {}
  function rangHTML() {
    if (rgNo && !RG) return '';
    var top = RG ? rgTop(RG) : [0, 0, 0, 0, 0];
    return '<section class="ml-rk' + (RG ? '' : ' leer') + '" aria-labelledby="ml-rk-h"' + (RG ? '' : ' aria-busy="true"') + '><div class="rk-h"><h2 id="ml-rk-h"><a href="vokalab/">단어 암기 랭킹</a></h2><p><span>최근 7일 하루 평균 단어 수</span><span aria-hidden="true">7일 하루 평균</span></p></div>' +
      '<ol>' + top.map(function (x, i) {
        return '<li><span><i>' + (i + 1) + '</i><b>' + (x ? esc(x.n) : '') + '</b></span><em>' + (x ? (+x.d || 0) + '<span class="vh">단어</span>' : '') + '</em></li>';
      }).join('') + '</ol></section>';
  }
  function rangLoad() {
    if (!window.fetch || document.visibilityState === 'hidden' || L.now() - rgAt < RG_TTL) return;
    rgAt = L.now();
    fetch(RG_URL, { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(function (r) {
      if (!rgOk(r)) return Promise.reject();
      RG = r;
      try { sessionStorage.setItem('soda-rang', JSON.stringify({ at: rgAt, r: r })); } catch (e) {}
      rangShow();
    }).catch(function () { rgNo = true; if (!RG) rangShow(); });
  }
  /* 랭킹만 다시 그림(다른 칸은 그대로). 자리는 render() 와 같게: 컴퓨터에서는 맨 아래, 그 밖에서는 맨 위 */
  function rangShow() {
    var at = box.querySelector('.ml-rk'), h = rangHTML();
    if (at) { at.insertAdjacentHTML('beforebegin', h); at.parentNode.removeChild(at); }
    else box.insertAdjacentHTML(wide() ? 'beforeend' : 'afterbegin', h);
  }
  function searchHTML() {
    return '<form class="ml-s" id="ml-f" role="search" action="suche/" autocomplete="off"><label class="vh" for="ml-q">낱말이나 문법 찾기</label>' + IC.find +
      '<input id="ml-q" type="search" inputmode="search" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="낱말 · 문법 찾기" maxlength="60">' +
      '<button type="submit" aria-label="찾기">' + IC.go + '</button></form>';
  }
  function render() {
    var words = 0, v = null, T, P, h, left, head, body, links, w = wide();
    try { words = Object.keys(L.mw.load().w).length; } catch (e) { words = 0; }
    try { v = L.vokaToday(); } catch (e) { v = null; }
    var fresh = isNew(words, v);
    if (fresh) body = goalsHTML();
    else {
      T = tasks(v); P = places(); h = pick(T, P, v);
      left = T.filter(function (t) { return !t.done && !t.soft; }).length;
      head = '<div class="ml-h"><p>' + L.mmdd(L.today()) + ' ' + L.wday(L.today()) + '요일</p><h2 class="ml-t">' + (left ? '오늘 할 것이 ' + left + '가지 남았어요' : '오늘 할 것을 모두 마쳤어요') + '</h2></div>';
      body = w ? head + heroHTML(h, T) + restHTML(T, h) + resumeHTML(P, h, v) + weekHTML(v)
               : head + weekHTML(v) + heroHTML(h, T) + restHTML(T, h) + resumeHTML(P, h, v);
    }
    links = '<a href="meine-woerter/">내 단어' + (words ? '<b>' + words + '</b>' : '') + '</a><a href="mein-lernen/">나의 학습</a>';
    if (w) {
      /* 컴퓨터: 내 단어 · 나의 학습은 위쪽 띠에, 랭킹은 왼쪽 열의 맨 아래(PDF 교재 · 학원 홈페이지 다음)에 */
      slotL.innerHTML = links;
      box.innerHTML = body + cardsHTML() + rangHTML();
    } else {
      if (slotL && slotL.firstChild) slotL.innerHTML = '';
      box.innerHTML = rangHTML() + cardsHTML() + body + '<p class="ml-links">' + links + '<a href="lernmethoden/">공부법</a></p>';
    }
    home.classList.toggle('first', fresh);
    box.hidden = false;
  }
  /* 목표를 고르면 그 버튼과 시작 순서만 바꿉니다(초점과 화면 높이가 그대로) */
  box.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-ziel]') : null;
    if (!b) return;
    goal = +b.getAttribute('data-ziel') || 0;
    try { sessionStorage.setItem('soda-ziel', String(goal)); } catch (x) {}
    Array.prototype.forEach.call(box.querySelectorAll('[data-ziel]'), function (z) { z.setAttribute('aria-pressed', z === b ? 'true' : 'false'); });
    box.querySelector('#ml-st').innerHTML = stepsHTML();
  });
  /* 학원 홈페이지 배너와 만든 사람 배너(2026.12.31)를 누른 수: 접속 통계 서버(tools/counter-worker 의 /click)로 보냄. 번호는 접속자 신호가 쓰는 쿠키 soda_vid 그대로.
     만든 사람은 같은 창에서 autor/ 로 넘어가므로, 화면이 바뀌어도 끝까지 가도록 keepalive 로 보냄.
     GoatCounter 이벤트는 홈페이지 배너만(만든 사람은 autor/ 를 연 수가 GoatCounter 에 따로 남음).
     이 칸은 자주 다시 그려지므로 배너가 아니라 #ml 에서 받음. auxclick 은 휠 버튼(새 탭으로 열기)만 */
  function onBanner(e) {
    var a = e.type === 'auxclick' && e.button !== 1 || !e.target.closest ? null : e.target.closest('.ml-hp,.ml-au');
    if (!a) return;
    var hp = a.classList.contains('ml-hp');
    try { if (hp && window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: 'homepage/banner', title: '학원 홈페이지 · 홈의 배너', event: true }); } catch (x) {}
    try {
      var v = /(?:^|; )soda_vid=([0-9a-f]{32})/.exec(document.cookie || '');
      fetch('https://soda-counter.windschlaf.workers.dev/click', { method: 'POST', body: (v ? v[1] : '') + (hp ? '\nhomepage/banner' : '\nautor/banner') + (navigator.webdriver ? '\nw' : ''), mode: 'no-cors', keepalive: true, credentials: 'omit' }).catch(function () {});
    } catch (x) {}
  }
  box.addEventListener('click', onBanner);
  box.addEventListener('auxclick', onBanner);
  /* 검색: 돋보기를 누르면 검색 칸이 열리고, 다시 누르거나 Esc · 다른 곳을 누르면 닫힘. 이 스크립트가 없으면 돋보기는 검색 화면(suche/)으로 가는 링크 */
  (function () {
    var b = document.getElementById('tb-f'), p = document.getElementById('tb-q');
    if (!b || !p) return;
    function show(on, back) {
      if (on && !p.firstChild) p.innerHTML = searchHTML();
      p.hidden = !on; b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.classList.toggle('on', on);
      if (on) { var i = document.getElementById('ml-q'); i.focus(); i.select(); } else if (back) b.focus();
    }
    b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'tb-q');
    b.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); show(p.hidden, true); });
    b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); b.click(); } });
    p.addEventListener('submit', function (e) {
      e.preventDefault();
      var q = String(document.getElementById('ml-q').value || '').replace(/\s+/g, ' ').trim();
      location.href = 'suche/' + (q ? '#q=' + encodeURIComponent(q) : '');
    });
    document.addEventListener('keydown', function (e) { if ((e.key === 'Escape' || e.key === 'Esc') && !p.hidden) show(false, p.contains(document.activeElement)); });
    document.addEventListener('click', function (e) { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) show(false); });
    window.addEventListener('pageshow', function (e) { if (e.persisted && !p.hidden) show(false); });
  })();
  function soon() { try { render(); } catch (e) {} rangLoad(); }
  try { render(); } catch (e) { box.hidden = true; return; }
  rangLoad();
  setInterval(rangLoad, 60000);
  /* 창 폭이 1240px 을 넘나들 때: 랭킹과 링크의 자리, 그리는 차례가 달라지므로 다시 그림 */
  if (mq) { var onMq = function () { try { render(); } catch (e) {} }; if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq); }
  /* 복습 알림 줄: 누르면 그 자리에서 켭니다(허락 창은 누른 순간에만 뜨므로 다른 화면으로 보내지 않음). 켜지거나 막히면 줄의 글이 바뀝니다 */
  box.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-er]') : null;
    if (!a || !window.SodaErin || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.SodaErin.turnOn();
  });
  window.addEventListener('soda-erin', function () {
    var had = document.activeElement && document.activeElement.hasAttribute && document.activeElement.hasAttribute('data-er');
    try { render(); } catch (e) {}
    if (had) { var r = box.querySelector('[data-er],[href="wiederholung/#alarm"]'); if (r) r.focus({ preventScroll: true }); }
  });
  /* 다른 기기의 기록을 받았거나, 학습 앱에서 돌아왔을 때 다시 셈 */
  window.addEventListener('soda-sync', soon);
  window.addEventListener('pageshow', function (e) { if (e.persisted) soon(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') soon(); });
  /* 눈치코치: 아직 선생님만 미리 봅니다. 학습 포탈 관리자 로그인일 때만 부릅니다(README 「눈치코치」) */
  try { var pt = JSON.parse(window.localStorage.getItem('soda-portal:session') || 'null'); if (pt && pt.t && pt.exp > Date.now()) { var nc = document.createElement('script'); nc.src = '' + 'assets/coach/load.js'; nc.async = true; document.head.appendChild(nc); } } catch (e) {}
})();
