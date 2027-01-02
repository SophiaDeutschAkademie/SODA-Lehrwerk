/* 눈치코치 · 코치 페이지(coach/): 칠판 브리핑, 진행 현황, 목표까지 브리핑, 코치 설정. 수는 모두 실제 기록에서 셉니다 */
(function (W, D) {
  'use strict';
  var C = W.SodaCoach, P = C.P, L = C.L, esc = C.esc, $ = C.$, all = C.all, img = C.img, ARROW = C.ARROW, pc = C.pc, dt = C.dt, root = $('#coach'), SPK = '#sprechen', view = location.hash === SPK ? 'v' : 'b', sc = 0, S, TD, G, WK, DN, WIDE = '(min-width:1000px)';
  function load() { TD = C.load(); S = C.S(); if (!S.lv) return; DN = P.done(S); G = P.goal(S, DN); WK = P.week(S, G, DN); }
  function end() { return S.ex || G.pace(S.hr); }
  function exam() { return S.ex ? '시험' : '마치는 날'; }
  function hrs(m) { return Math.max(1, Math.round(m / 60)); }

  /* ── 목표까지의 시간 막대 ── */
  function spans() {   /* 영역마다 공부하는 기간(시작 0 ~ 끝 1). 마지막 4주(길어야 3분의 1)는 실전 연습 */
    var n = Math.max(7, end() - G.start), b = 1 - Math.min(28, n / 3) / n; return { n: n, b: b, at: Math.max(0, Math.min(1, (G.T - G.start) / n)), of: function (k) { return k === 'mt' ? [b * 0.8, 1] : k === 'gr' ? [0, b] : [0, 1]; } };
  }
  function barHTML() {
    var s = spans(), now = pc(s.at, 1), b = s.b, slow = S.ex && P.plan(S, G).x !== 0;   /* 지금 속도로 충분하면 늦었다고 칠하지 않는다 */
    return '<div class="nc-tl full"><p class="nc-now" style="left:' + pc(Math.max(0.04, Math.min(0.94, s.at)), 1) + '">오늘</p><div class="nc-seg"><span class="' + (s.at < b ? 'on' : 'past') + '" style="flex:' + b + '">영역별 훈련</span><span class="' + (s.at >= b ? 'on' : '') + '" style="flex:' + (1 - b) + '">실전 연습</span></div><ul class="nc-gr">' + G.rows.map(function (r) {
      var o = s.of(r.k), w = o[1] - o[0], f = r.all ? r.n / r.all : 0, want = Math.max(0, Math.min(1, (s.at - o[0]) / w)), late = slow && want - f > 0.06 ? want - f : 0;
      return '<li><span style="left:' + pc(o[0], 1) + ';width:' + pc(w, 1) + '"><i style="width:' + pc(f, 1) + '"></i>' + (late ? '<u style="left:' + pc(f, 1) + ';width:' + pc(late, 1) + '"></u>' : '') + '<b class="' + (f > 0.3 ? 'in' : '') + '" style="left:' + (f > 0.3 || f + late > 0.75 ? '0' : pc(f + late, 1)) + '">' + r.t + ' ' + r.n + '/' + r.all + '</b></span></li>';
    }).join('') + '</ul><em class="nc-ln" style="left:' + now + '"></em><p class="nc-mk"><span style="left:0;transform:none">' + dt(G.start) + '</span><span class="end">' + exam() + ' ' + dt(end()) + '</span></p></div><p class="nc-lg"><i></i>마친 공부' + (slow ? '<i class="l"></i>늦은 공부' : '') + '<i class="p"></i>남은 공부</p>';
  }
  function head() { return '<h2>목표까지 <span>' + G.all + '개 중 <b>' + G.n + '개</b> 마침</span></h2>'; }
  var BFB = '<button type="button" class="nc-go nc-bb" data-tab="g">목표까지 브리핑 듣기' + ARROW + '</button>';
  function pGoal() {
    var s = spans(), b = Math.round(G.start + s.n * s.b), on = s.at < s.b;
    return head() + '<ol class="nc-v"><li class="ok"><i></i><b>시작</b><em>' + dt(G.start) + '</em></li><li class="' + (on ? 'on' : 'ok') + '"><i></i><b>영역별 훈련</b><em>' + (on ? '오늘 여기' : '마침') + '</em></li><li class="' + (on ? '' : 'on') + '"><i></i><b>실전 연습</b><em>' + (on ? dt(b) + '부터' : '오늘 여기') + '</em></li><li class="end"><i></i><b>' + S.lv + ' ' + exam() + '</b><em>' + dt(end()) + '</em></li></ol>' + BFB + '<button type="button" class="nc-more" aria-expanded="false">영역별로 보기</button>';
  }

  /* ── 오늘, 이번 주, 실력 ── */
  function why(j) {
    var N = { dd: ['시험까지', '일'], late: ['밀린 공부', '개'], miss: ['이어서 쉰 날', '일'], rep: ['같은 곳에서 틀린 횟수', '번'], acc: ['맞힌 비율', '%'], sec: ['한 문제에 쓴 시간', '초'], hint: ['열 문제에 본 힌트', '번'], gap: ['연습보다 낮은 실전 점수', '점'], night: ['밤에 떨어지는 비율', '%p'], due: ['오늘 다시 볼 복습', '개'] };
    return '<details class="nc-why"><summary>왜 이렇게 바꿨나요?</summary><dl><div><dt>코치가 본 것</dt><dd>' + j.saw.map(function (x) { return N[x[0]][0] + ' <b>' + x[1] + N[x[0]][1] + '</b>'; }).join('<br>') + '</dd></div><div><dt>이렇게 생각했어요</dt><dd>' + j.think.join('<br>') + '</dd></div></dl></details>';
  }
  function changed() {
    var d = TD.D, j = d.j; if (!j) return ''; if (C.nDone()) return '<div class="nc-ch">' + why(j) + '</div>';
    return '<div class="nc-ch"><p>' + (d.ask ? '<b>오늘 계획을 이렇게 바꿀까요?</b><br>' + j.say.join('<br>') : d.use ? '<b>코치가 계획을 바꿨어요.</b><br>' + j.did.join('.<br>') + '.' : '<b>원래 계획으로 돌려놓았어요.</b>') + '</p><button type="button" data-use="' + (d.use ? 0 : 1) + '">' + (d.ask ? '네, 바꿔 주세요' : d.use ? '원래대로' : '다시 바꾸기') + '</button>' + why(j) + '</div>';
  }
  function pToday() {
    var nx = P.next(TD), l = TD.list.filter(function (i) { return !i.d; }), m = P.total(l), n = C.nDone();
    return '<h2>' + (!nx ? '오늘 공부를 모두 마쳤어요' : TD.rest && !n ? '오늘은 쉬는 날이에요' : n ? l.length + '개 남았어요, ' + P.hm(m) : '오늘은 ' + ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][l.length] + ' 가지, ' + P.hm(m)) + '</h2>' + (TD.rest && !n ? '<p class="nc-nt" style="margin:0 0 6px">하고 싶으면 아래에서 하나만 골라도 좋아요.</p>' : '') + C.stepsHTML(1) + (nx ? '<a class="nc-go" href="' + esc(C.url(nx)) + '">' + (n ? '이어서 하기' : '시작하기') + ARROW + '</a>' : '') + speak() + changed();
  }
  /* 상대와 말하기: 지난번 평가에서 가장 낮았던 항목이 있으면 그것부터 하자고 먼저 말한다 */
  function speak() {
    if (!W.SodaCoachNet) return ''; var l = L.obj(L.obj(S.spk).sl), a = Object.keys(l).map(function (k) { return l[k]; }).filter(Array.isArray).sort(function (x, y) { return y[2] - x[2]; })[0];
    return '<button type="button" class="nc-spb" data-talk><span><b>상대와 말하기</b><small>' + (a && a[0] ? '지난번에 낮았던 「' + esc(a[0]) + '」부터 올려 봐요' : (S.ex ? S.lv + ' 시험' : S.lv + ' 일상 회화') + '처럼 말하고 바로 평가받아요') + '</small></span>' + ARROW + '</button>';
  }
  function wkn() { return WK.reduce(function (a, r) { return [a[0] + r.n, a[1] + Math.min(r.n, r.d)]; }, [0, 0]); }
  function pWeek() {
    var n = wkn(); return '<h2>이번 주 <span>' + n[0] + '개 중 <b>' + n[1] + '개</b> 마침</span></h2><ul class="nc-w5">' + WK.map(function (r) { var c = '', i; for (i = 0; i < r.n; i++) c += '<i class="' + (i < r.d ? 'on' : '') + '"></i>'; return '<li><b>' + r.t.replace('모의고사', '모의') + '</b><span aria-hidden="true">' + c + '</span><em>' + (r.d >= r.n ? '마침' : r.n - r.d + '개 남음') + '</em></li>'; }).join('') + '</ul><p class="nc-nt" style="margin-top:10px">단어와 복습은 매일 조금씩 따로 해요.</p>';
  }
  function pWeak() { var w = P.weak(); return '<h2>자주 틀리는 것</h2>' + (w.length ? '<ul class="nc-we">' + w.map(function (x) { return '<li><b>' + esc(x.t) + '</b><span>' + x.n + '번 틀림</span><em>복습 중</em></li>'; }).join('') + '</ul>' : '<p class="nc-nt" style="margin-top:4px">아직 없어요. 변화 훈련을 하면 여기에 모아 둘게요.</p>'); }
  function meter(a, b) { return '<i class="nc-mt" role="img" aria-label="처음 ' + a + '점, 지금 ' + b + '점, 기준 60점"><b style="width:' + b + '%"></b>' + (a !== b ? '<u style="left:' + a + '%"></u>' : '') + '<em></em></i>'; }
  function pScore() { var s = P.scores(); return '<h2>모의고사 점수 <span>기준 60점</span></h2>' + (s.length ? '<ul class="nc-ms">' + s.map(function (x) { return '<li><b>' + x.t + '</b>' + meter(x.a, x.b) + '<span>' + (x.n > 1 ? x.a + ' → ' : '') + '<b>' + x.b + '</b></span></li>'; }).join('') + '</ul>' : '<p class="nc-nt" style="margin-top:4px">' + (S.lv === 'B1' ? '괴테 B1 디지털 모의고사를 풀면 점수가 여기에 나와요.' : '모의고사 점수는 지금 괴테 B1만 보여요.') + '</p>'); }

  /* ── 코치의 말 ── */
  function pace() { var q = P.plan(S, G); return !S.ex ? '지금 속도면 ' + dt(q.e) + '에 이 계획을 마쳐요.' : q.x === 0 ? '지금 속도면 시험 전에 계획을 모두 마쳐요.' : q.x > 0 ? '하루 <b>' + q.x + '분</b>만 더하면 시험 전에 모두 마쳐요.' : '시험 전에 다 하기에는 조금 많아요. 브리핑에서 같이 정해요.'; }
  function talk(i) {
    var nx = P.next(TD), j = TD.D.j, n = wkn();
    return [!nx ? '오늘 몫을 다 했어요. 더 하고 싶으면 저와 한마디 말해 봐요.' : TD.rest && !C.nDone() ? '오늘은 쉬는 날이에요. 마음 편히 쉬어요.' : C.nDone() ? '잘하고 있어요. 이제 ' + esc(nx.t) + ' 차례예요.' : j && (TD.D.use || TD.D.ask) ? j.say[0] : '지금 속도가 딱 좋아요. 계획대로 하나씩 해요.', n[1] >= n[0] ? '이번 주 공부를 다 했어요. 정말 잘했어요.' : '이번 주에는 ' + (n[0] - n[1]) + '개가 남았어요. 하루에 조금씩이면 돼요.', pace(), P.weak().length ? '자주 틀리는 것은 제가 복습에 계속 넣어 둘게요.' : '공부한 만큼 여기에 쌓여요.'][i];
  }

  /* ── 목표까지 브리핑: 네 장면. 합격을 약속하는 말은 하지 않는다 ── */
  function scene(i) {
    var q = P.plan(S, G), dd = end() - G.T, w = WK.map(function (r) { return [r.t, Math.max(0, r.n - r.d)]; }).filter(function (r) { return r[1]; }), wn = w.reduce(function (a, r) { return a + r[1]; }, 0), nx = P.next(TD), mx, B, most;
    if (i === 0) return { t: '얼마나 남았나요?', a: 'talk', s: (S.ex ? '시험까지 ' + dd + '일' : '시험 날짜는 아직 없어요') + '. 계획한 공부는 <b>약 ' + hrs(G.left) + '시간</b> 남았어요.' + (G.n ? ' 벌써 ' + G.n + '개를 마쳤어요.' : ' 이제 하나씩 줄여 가요.'),
      h: '<div class="nc-big"><p><b>' + dd + '<small>일</small></b><span>' + exam() + ' ' + dt(end()) + '</span></p><p><b>' + hrs(G.left) + '<small>시간</small></b><span>남은 공부</span></p></div><div class="nc-hb"><p><span>모두 약 ' + hrs(G.allMin) + '시간</span><span>목표</span></p><i><b style="width:' + pc(G.allMin - G.left, G.allMin) + '"></b></i></div><p class="nc-nt">' + S.lv + ' 훈련 ' + G.all + '개를 한 번씩 하는 시간이에요. 매일 하는 단어와 복습, 수업 시간은 따로예요.</p>' };
    if (i === 1) { most = G.rows.slice().sort(function (a, b) { return a.n / a.all - b.n / b.all; }); return { t: '무엇이 더 필요한가요?', a: 'point', s: most[0].n === most[0].all ? '모든 영역을 마쳤어요. 이제 실전 연습만 남았어요.' : '지금은 <b>' + P.jo(most[0].t, '이', '가') + '</b> 가장 많이 남았어요. 그래서 계획에 먼저 넣고 있어요.',
      h: '<ul class="nc-sk">' + most.map(function (r) { return '<li><p><b>' + r.t + '</b><span>' + (r.n < r.all ? r.all - r.n + '개 더' : '마침') + '</span></p><i class="nc-mt" role="img" aria-label="' + r.all + '개 중 ' + r.n + '개 마침"><b style="width:' + pc(r.n, r.all) + '"></b></i></li>'; }).join('') + '</ul>' }; }
    if (i === 2) {
      mx = Math.max(dd, q.e - G.T, 1) * 1.06; B = function (k, d, c) { return '<li class="' + c + '"><p><span>' + k + '</span><b>' + dt(d) + '</b></p><i><b style="width:' + pc(d - G.T, mx) + '"></b></i></li>'; };
      return { t: '지금 속도면 언제 끝나나요?', a: 'think', s: !S.ex ? '하루 ' + P.hm(S.hr) + '이면 <b>' + dt(q.e) + '</b>에 마쳐요. 시험 날짜를 정하면 거기에 맞춰 드릴게요.' : q.x === 0 ? '네, 지금처럼 하면 시험 ' + P.ndays(S.ex - q.e) + ' 전에 계획을 마쳐요.' : q.x > 0 ? '지금처럼 하면 시험보다 ' + (q.e > S.ex ? '<b>' + P.ndays(q.e - S.ex) + ' 늦어요.</b>' : '빠듯해요.') + ' 하루 <b>' + q.x + '분</b>만 더하면 시험 전에 끝나요.' : '하루 ' + P.hm(S.hr) + '으로는 다 하기 어려워요. 공부 시간을 늘리거나, 약한 영역부터 골라서 해요.',
        h: '<ul class="nc-pa" style="--x:' + (S.ex ? pc(dd, mx) : '200%') + '">' + B('지금처럼 하루 ' + P.hm(S.hr), q.e, S.ex && q.e > S.ex - 2 ? 'late' : 'ok') + (q.x > 0 ? B('하루 ' + q.x + '분 더', q.f, 'ok') : '') + '</ul>' + (S.ex ? '<p class="nc-ex2" style="left:' + pc(dd, mx) + '"><span>시험 ' + dt(S.ex) + '</span></p>' : '') + (q.x > 0 ? '<button type="button" class="nc-go" data-more="' + q.x + '">하루 ' + q.x + '분 더 하기</button>' : q.x < 0 || !S.ex ? '<button type="button" class="nc-go" data-tab="s">' + (S.ex ? '공부 시간 바꾸기' : '시험 날짜 정하기') + '</button>' : '') + '<p class="nc-nt">계획한 공부를 마치는 날이에요. 실력은 모의고사로 따로 확인해요.</p>' };
    }
    return { t: '그래서 이번 주에는', a: 'happy', s: !wn ? '이번 주 공부를 다 했어요. 푹 쉬어요.' : '전체는 제가 챙길게요. 이번 주에는 <b>이 ' + wn + '개</b>만 하면 돼요.', h: '<ul class="nc-tw">' + w.map(function (r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '개</span></li>'; }).join('') + '</ul>' + (nx ? '<p class="nc-nt">먼저 할 것: ' + esc(nx.t) + ', ' + nx.m + '분</p>' : '') };
  }
  function body3() { return '<div class="nc-std"><img class="nc-still" src="' + img('body') + '" alt="' + C.co()[0] + ' 코치" width="474" height="600"><span class="nc-3d"></span></div>'; }
  var ASK = '<button type="button" class="nc-qb" data-ask>코치에게 물어보기</button>';
  function faceP(t, top) { return '<div class="nc-ft' + (top ? ' top' : '') + '"><div><p class="nc-sp" aria-live="polite">' + t + '</p>' + ASK + '</div><img src="' + img('face') + '" alt="' + C.co()[0] + ' 코치" width="336" height="336"></div>'; }
  function briefing(w) {
    var c = scene(sc), nx = P.next(TD);
    return (w ? '' : faceP(c.s, 1)) + '<div class="nc-brd nc-bf' + (w ? ' w' : '') + '"><div class="nc-bm"><p class="nc-dt" role="img" aria-label="네 장면 가운데 ' + (sc + 1) + '번째">' + [0, 1, 2, 3].map(function (k) { return '<i class="' + (k <= sc ? 'on' : '') + '"></i>'; }).join('') + '</p><h2 tabindex="-1">' + c.t + '</h2><div class="nc-sc">' + c.h + '</div><p class="nc-nv">' + (sc ? '<button type="button" data-sc="' + (sc - 1) + '">이전</button>' : '<span></span>') + (sc < 3 ? '<button type="button" class="pri" data-sc="' + (sc + 1) + '">다음' + ARROW + '</button>' : nx ? '<button type="button" class="pri" data-href="' + esc(C.url(nx)) + '">지금 시작하기' + ARROW + '</button>' : '<button type="button" class="pri" data-tab="b">칠판으로</button>') + '</p></div>' + (w ? '<div class="nc-rt wide"><p class="nc-sp" aria-live="polite">' + c.s + '</p>' + body3() + '</div>' : '') + '</div>';
  }
  function board(w) {
    if (w) return '<div class="nc-brd wide"><div>' + pToday() + '<div class="nc-wk2">' + pWeek() + '</div></div><div><div class="nc-hdr">' + head() + BFB + '</div>' + barHTML() + '<div class="nc-bot"><div>' + pWeak() + '</div><div>' + pScore() + '</div></div></div><div class="nc-rt"><p class="nc-sp">' + talk(0) + '<br>' + pace() + '</p>' + ASK + body3() + '</div></div>';
    return '<div class="nc-brd"><div class="nc-tab" role="tablist" aria-label="칠판">' + ['오늘', '이번 주', '목표까지', '실력'].map(function (x, i) { return '<button type="button" role="tab" aria-selected="' + !i + '">' + x + '</button>'; }).join('') + '</div><div class="nc-sw" tabindex="0">' + [pToday(), pWeek(), pGoal(), pWeak() + pScore()].map(function (x) { return '<div role="tabpanel">' + x + '</div>'; }).join('') + '</div></div>' + faceP(talk(0));
  }

  /* ── 설정과 첫 시작 ── */
  function seg(k, a, v) { return '<div class="nc-sg" role="group">' + a.map(function (x) { return '<button type="button" data-k="' + k + '" data-v="' + x[0] + '" aria-pressed="' + (String(v) === String(x[0])) + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  function iso(d) { var x = new Date(d * 864e5); return x.getUTCFullYear() + '-' + L.two(x.getUTCMonth() + 1) + '-' + L.two(x.getUTCDate()); }
  function common() {
    return '<section><h2>목표 레벨</h2>' + seg('lv', P.LV.map(function (x) { return [x, x]; }), S.lv) + '</section>' +
      '<section><h2><label for="nc-ex">시험 날짜</label></h2><input class="nc-date" id="nc-ex" type="date" min="' + iso(L.today()) + '" value="' + (S.ex ? iso(S.ex) : '') + '"><p class="nc-sm">아직 정하지 않았으면 비워 두세요.</p></section>' +
      '<section><h2><label for="nc-hr">하루 공부 시간</label> <output>' + P.hm(S.hr) + '</output></h2><input id="nc-hr" type="range" min="30" max="300" step="15" value="' + S.hr + '"></section>' +
      '<section><h2>쉬는 날</h2><div class="nc-sg nc-7" role="group">' + '월화수목금토일'.split('').map(function (x, i) { return '<button type="button" data-off="' + i + '" aria-pressed="' + (S.off.indexOf(i) >= 0) + '">' + x + '</button>'; }).join('') + '</div></section>';
  }
  function six() { return '<section><h2>함께할 코치</h2><div class="nc-six">' + Object.keys(C.CO).map(function (k) { return '<button type="button" data-who="' + k + '" aria-pressed="' + (k === S.who) + '"><img src="' + img('face', k) + '" alt="" width="336" height="336"><b>' + C.CO[k][0] + '</b><small>' + C.CO[k][1] + '</small></button>'; }).join('') + '</div></section>'; }
  function setHTML(first) {
    return '<div class="nc-set"><div class="nc-me2">' + body3() + '<p class="nc-sp" role="status">' + (first ? '반가워요. 네 가지만 알려 주면 오늘부터 할 것을 정해 드릴게요.<br><small>눈치코치는 AI로 답해요.</small>' : C.co()[3]) + '</p></div><div class="nc-rows">' + (first ? common() + six() + '<button type="button" class="nc-go" data-start>계획 만들기' + ARROW + '</button>' :
      six() + common() + '<section><h2>코치가 계획을 바꿀 때</h2>' + seg('auto', [[1, '알아서 바꾸기'], [0, '먼저 물어보기']], S.auto) + '</section><section><h2>Lehrwerk 화면의 코치</h2>' + seg('hide', [[0, '보이기'], [1, '숨기기']], S.hide ? 1 : 0) + '<p class="nc-sm">숨겨도 이 페이지는 그대로 쓸 수 있어요.</p></section>') + '</div></div>';
  }
  function setWire(first) {
    var sp = $('.nc-sp', root), chips;
    function re(s, a) { sp.innerHTML = s; C.act(a || 'talk', 3); }
    function put(k, v, again) { S = P.change(function (s) { s[k] = v; }); if (again && !first) { P.redo(); load(); } }
    function press(l, b) { l.forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
    chips = all('[data-who]', root); chips.forEach(function (b) { b.onclick = function () { put('who', b.getAttribute('data-who')); C.load(); if (C.S().who !== S.who) C.S().who = S.who; press(chips, b); $('.nc-still', root).src = img('body', S.who); if (C.live()) C.live().set(S.who); re(C.CO[S.who][3], 'happy'); }; });
    all('[data-k]', root).forEach(function (b) { b.onclick = function () {
      var k = b.getAttribute('data-k'), v = b.getAttribute('data-v'); press(all('button', b.parentNode), b);
      if (k === 'lv') { put('lv', v, 1); re(v + ' 훈련으로 계획을 세울게요.', 'think'); } else if (k === 'auto') { put('auto', +v, 1); re(+v ? '바꾼 다음에 까닭을 말할게요. 언제든 되돌릴 수 있어요.' : '바꾸기 전에 먼저 물어볼게요.'); } else { put('hide', +v); re(+v ? 'Lehrwerk에서는 잠시 숨어 있을게요.' : 'Lehrwerk 어디에서나 옆에 있을게요.'); }
    }; });
    $('#nc-ex', root).onchange = function () { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(this.value), d = m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : 0; if (d && d < L.today()) { re('오늘이나 그 뒤의 날짜를 골라 주세요.'); this.value = S.ex ? iso(S.ex) : ''; return; } put('ex', d, 1); re(d ? '시험까지 <b>' + (d - L.today()) + '일</b>이에요. 그날에 맞춰 계획할게요.' : '날짜가 정해지면 알려 주세요.', 'think'); };
    var r = $('#nc-hr', root); r.oninput = function () { $('output', root).textContent = P.hm(+r.value); }; r.onchange = function () { put('hr', +r.value, 1); re('하루 ' + P.hm(+r.value) + '에 맞춰 계획할게요.', 'think'); };
    all('[data-off]', root).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-off'), a = S.off.slice(), k = a.indexOf(i); if (k < 0 && a.length > 2) { re('쉬는 날은 사흘까지 고를 수 있어요.'); return; } if (k < 0) a.push(i); else a.splice(k, 1); b.setAttribute('aria-pressed', k < 0); put('off', a, 1); re(a.length ? '쉬는 날에는 마음 편히 쉬어요. 쉰 날로 세지 않아요.' : '쉬는 날 없이 계획할게요.'); }; });
    var go = $('[data-start]', root); if (go) go.onclick = function () { if (!S.lv) { re('먼저 <b>목표 레벨</b>을 골라 주세요.', 'point'); W.scrollTo(0, 0); return; } P.change(function (s) { s.on = L.today(); }); view = 'b'; draw(); W.scrollTo(0, 0); };
  }

  /* 말하기 연습(sprechen/)은 열 때 불러온다. 주소는 coach/#sprechen 이라 휴대폰의 뒤로 가기로도 칠판에 돌아온다 */
  var got = null;
  function need(u) { return new Promise(function (y, n) { var e = D.createElement(/css$/.test(u) ? 'link' : 'script'), q = C.B + 'sprechen/' + u + '?v=' + W.SodaCoachV; if (e.tagName === 'LINK') { e.rel = 'stylesheet'; e.href = q; } else e.src = q; e.onload = y; e.onerror = n; D.head.appendChild(e); }); }
  function talkView() {
    var el = $('.nc-spv', root), b3 = body3(), re = $('.nc-rpb', root); if (!got) got = Promise.all([need('sprechen.css'), need('sprechen.js')]);
    got.then(function () { if (!el.isConnected) return; W.SodaCoachSprechen.open(el, b3, function () { go('b'); }); re.onclick = W.SodaCoachSprechen.list; var d = $('.nc-3d', el); if (d) C.live3d(d, false); }, function () { got = null; if (el.isConnected) { el.innerHTML = '<p class="nc-nt">말하기 연습을 가져오지 못했어요. 인터넷 연결을 확인해 주세요.</p><button type="button" class="nc-go">다시 불러오기</button>'; $('.nc-go', el).onclick = talkView; } });
  }
  function go(v) { if (v === 'v') { if (location.hash !== SPK) location.hash = SPK; else { view = 'v'; draw(); } } else if (location.hash === SPK) { view = v; history.replaceState(null, '', location.pathname + location.search); draw(); } W.scrollTo(0, 0); }
  W.addEventListener('hashchange', function () { var v = location.hash === SPK ? 'v' : view === 'v' ? 'b' : view; if (v !== view) { view = v; draw(); W.scrollTo(0, 0); } });

  function draw() {
    if (W.SodaCoachSprechen && view !== 'v') W.SodaCoachSprechen.close(); load(); var w = W.matchMedia(WIDE).matches, first = !S.lv || !S.on, d3;
    root.innerHTML = '<header class="nc-hd">' + (view === 'b' || first ? '<a class="nc-bk" href="' + C.ROOT + '#inhalt">Lehrwerk</a>' : '<button type="button" class="nc-bk" data-tab="b">칠판</button>') + '<h1>' + (first || view === 'b' ? '눈치코치' : view === 'g' ? '목표까지' : view === 'v' ? '말하기' : '코치 설정') + '</h1>' + (view === 'v' && !first ? '<button type="button" class="nc-rpb">리포트</button>' : '') + (view === 'b' && !first ? '<button type="button" class="nc-gr2" data-tab="s" aria-label="코치 설정"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.500v3M21.500 12h-3M5.500 12h-3M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100M18.700 18.700l-2.100-2.100M7.400 7.400L5.300 5.300"/></svg></button>' : '') + '</header>' +
      (first ? setHTML(1) : view === 'b' ? '<section class="nc-k2" aria-label="칠판">' + board(w) + '</section>' : view === 'g' ? '<section class="nc-k2" aria-label="목표까지 브리핑">' + briefing(w) + '</section>' : view === 'v' ? '<div class="nc-spv"></div>' : setHTML());
    C.live(null); wire(); if (first || view === 's') setWire(first); if (view === 'v' && !first) { talkView(); return; } d3 = $('.nc-3d', root); if (d3) C.live3d(d3, view !== 's' && !first);
  }
  function wire() {
    all('[data-tab]', root).forEach(function (b) { b.onclick = function () { var v = b.getAttribute('data-tab'); sc = 0; if (view === 'v') { go(v); return; } view = v; draw(); W.scrollTo(0, 0); }; });
    all('[data-talk]', root).forEach(function (b) { b.onclick = function () { go('v'); }; });
    all('[data-ask]', root).forEach(function (b) { b.onclick = function () { D.documentElement.classList.add('nc-cp'); C.open(); var i = $('.nc-f input'); if (i) i.focus(); }; });
    all('[data-href]', root).forEach(function (b) { b.onclick = function () { location.href = b.getAttribute('data-href'); }; });
    all('[data-sc]', root).forEach(function (b) { b.onclick = function () { sc = +b.getAttribute('data-sc'); part(); }; });
    var m = $('[data-more]', root), u = $('[data-use]', root), sw = $('.nc-sw', root);
    if (m) m.onclick = function () { S = P.change(function (s) { s.hr = s.hr + +m.getAttribute('data-more'); }); P.redo(); load(); part('cheer'); };
    if (u) u.onclick = function () { P.change(function (s) { var d = s.days[L.today()]; d.use = +u.getAttribute('data-use'); d.ask = 0; d.t = Date.now(); }); var l = C.live(); draw(); void l; C.act('happy', 2); };
    if (sw) {
      var tb = all('.nc-tab button', root), sp = $('.nc-k2 .nc-sp', root), at = 0, mo = $('.nc-more', root), v = $('.nc-v', root);
      tb.forEach(function (b, i) { b.onclick = function () { sw.scrollTo({ left: i * sw.clientWidth, behavior: W.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }; });
      sw.addEventListener('scroll', function () { var i = Math.round(sw.scrollLeft / sw.clientWidth); if (i === at) return; at = i; tb.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); }); sp.innerHTML = talk(i); }, { passive: true });
      mo.onclick = function () { var on = mo.getAttribute('aria-expanded') !== 'true'; mo.setAttribute('aria-expanded', on); mo.textContent = on ? '단계로 보기' : '영역별로 보기'; v.hidden = on; if (on) mo.insertAdjacentHTML('beforebegin', '<div class="nc-tb">' + barHTML() + '</div>'); else $('.nc-tb', root).remove(); };
    }
  }
  /* 장면만 바꾼다: 3D 코치는 그대로 서 있다 */
  function part(a) {
    var t = D.createElement('div'), c = scene(sc); t.innerHTML = briefing(W.matchMedia(WIDE).matches); $('.nc-bm', root).replaceWith($('.nc-bm', t)); $('.nc-k2 .nc-sp', root).innerHTML = c.s; C.act(a || c.a, 3); wire(); $('.nc-bm h2', root).focus({ preventScroll: true }); if (!a) W.scrollTo(0, 0);
  }
  $('#coach').hidden = false; var off = $('#off'); if (off) off.remove();
  W.addEventListener('soda-coach-sync', function () { if (view === 'b') draw(); });
  draw(); W.matchMedia(WIDE).addEventListener('change', draw);
  D.addEventListener('visibilitychange', function () { if (!D.hidden && view === 'b' && S.lv && S.on) draw(); });
})(window, document);
