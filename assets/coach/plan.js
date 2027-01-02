/* 눈치코치 · 계획과 판단. 화면과 상관없는 계산만 있습니다(AI 없음). 시험: node tools/coach/plan.test.js
   읽는 것: 훈련 앱이 이미 저장하는 기록(assets/lern/core.js 로 읽음), 쓰는 것: localStorage 'soda-coach:v1' 하나.
     { v, on(시작한 날), lv, ex(시험 날, 없으면 0), hr(하루 분), off[쉬는 요일 0=월], who, auto(1 알아서 · 0 먼저 묻기), mb, hide,
       cf(설정을 바꾼 시각), ac: { 공부한 날: 1 }(다른 기기에서 한 날도 들어 있음), days: { 날: { was, now, use, j, late, t(정한 시각) } }, mk: { 열쇠: 마친 시각 }, hi: { 날: [힌트, 문제] }, mx: [[시각, 회차, 영역, 모드, 점수, 만점]], spk(말하기 연습을 어디까지 했는지, sprechen/sprechen.js) }
   지키는 것: 한 번에 두 가지까지만 바꾼다 · 하루 시간은 많아야 4분의 1만 늘린다 · 빠진 날을 나무라지 않는다 · 합격을 약속하지 않는다.
   날은 모두 core.js 의 dnum(그 지역의 1970년부터 센 날 수)입니다. */
(function (W) {
  'use strict';
  var KEY = 'soda-coach:v1', LV = ['A1', 'A2', 'B1', 'B2', 'C1'], LERN, X;
  /* 영역: [이름, 앱, 주소, 한 번에 드는 분] */
  var AR = { wo: ['단어', 'Vokalab', 'vokalab/', 10], rv: ['복습', '오늘 복습', 'wiederholung/', 10], gr: ['문법', '변화 훈련', 'formentrainer/', 10], le: ['읽기', '독해 훈련', 'lesetraining/', 15],
    ho: ['듣기', '듣기 훈련', 'hoertraining/', 15], sc: ['쓰기', '쓰기 훈련', 'schreibtraining/', 30], sp: ['말하기', '말하기 훈련', 'sprechtraining/', 15], mt: ['모의고사', '모의고사', '', 40] };
  var SK = ['le', 'ho', 'sc', 'sp'], SRC = { le: 'lese', ho: 'hoer', sc: 'schreib', sp: 'sprech' }, GZ = 'https://sophiadeutschakademie.github.io/SODA-Goethe/goethe-b1/';
  var MT = [['lesen', '읽기', 65], ['hoeren', '듣기', 40]];
  function num(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function r5(x) { return Math.max(5, Math.round(x / 5) * 5); }
  function jo(w, a, b) { var c = String(w).replace(/<[^>]+>/g, '').slice(-1).charCodeAt(0) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); }
  function ndays(n) { return ['', '하루', '이틀', '사흘', '나흘', '닷새', '엿새', '이레'][n] || n + '일'; }
  function hm(m) { return (m >= 60 ? Math.floor(m / 60) + '시간' : '') + (m % 60 || m < 60 ? (m >= 60 ? ' ' : '') + m % 60 + '분' : ''); }
  function wd(d) { return (((d + 3) % 7) + 7) % 7; }   /* 1970-01-01 은 목요일 → 월요일이 0 */

  function load() { var s = obj(LERN.get(KEY)); s.days = obj(s.days); s.mk = obj(s.mk); s.hi = obj(s.hi); s.ac = obj(s.ac); s.mx = arr(s.mx); s.off = arr(s.off); s.hr = num(s.hr) || 60; s.who = s.who || 'klara'; if (s.auto == null) s.auto = 1; if (s.mb == null) s.mb = '8'; return s; }
  var CONF = ['on', 'lv', 'ex', 'hr', 'off', 'who', 'auto', 'mb', 'hide'];
  function conf(s) { return JSON.stringify(CONF.map(function (k) { return s[k] == null ? 0 : s[k]; })); }
  function save(s) { if (conf(s) !== conf(load())) s.cf = LERN.now(); s = write(s); if (API.onsave) API.onsave(); return s; }
  function write(s) {
    var T = LERN.today(); s.v = 1; Object.keys(s.ac = obj(s.ac)).forEach(function (d) { if (+d < T - 30) delete s.ac[d]; });
    Object.keys(s.days).forEach(function (d) { if (+d < T - 60) delete s.days[d]; }); Object.keys(s.hi).forEach(function (d) { if (+d < T - 14) delete s.hi[d]; }); s.mx = s.mx.slice(-60);
    return LERN.set(KEY, s);
  }
  function change(fn) { var s = load(); fn(s); save(s); return s; }

  /* ── 여러 기기: 서버로 보낼 것과 합치기(netz.js 가 씀) ── */
  function collect() {   /* 이 브라우저의 훈련 기록에서 마친 것과 공부한 날을 함께 담는다 */
    var s = load(), T = LERN.today(), A = act(), d; s.mk = done(s); for (d in A) if (+d >= T - 30 && Object.keys(A[d]).length) s.ac[d] = 1; d = weak(); if (d.length) s.wk = d; d = scores(); if (d.length) s.sc = d; return s;
  }
  function merge(a, b) {   /* a 이 기기, b 서버. 설정은 나중에 바꾼 것, 마친 것은 둘 다, 하루 계획은 공부를 시작한 쪽 */
    var o, x = obj(a), y = obj(b), k, d, p, q, n, by = {};
    function fin(D) { return list(D).filter(function (i) { return i.d; }).length; }
    o = JSON.parse(JSON.stringify(!x.on ? y : !y.on ? x : num(y.cf) > num(x.cf) ? y : x)); if (!o.lv && x.lv) o = JSON.parse(JSON.stringify(x));
    o.cf = Math.max(num(x.cf), num(y.cf)); o.lf = Math.max(num(x.lf), num(y.lf)); o.drop = Math.max(num(x.drop), num(y.drop)); q = num(obj(y.spk).t) > num(obj(x.spk).t) ? y.spk : x.spk; if (q) o.spk = JSON.parse(JSON.stringify(q)); else delete o.spk; ['wk', 'sc'].forEach(function (i) { o[i] = arr(y[i]).length ? y[i] : arr(x[i]); }); o.mk = {}; o.ac = {}; o.hi = {}; o.days = {};
    [x, y].forEach(function (s) {
      for (k in obj(s.mk)) o.mk[k] = Math.max(num(o.mk[k]), num(s.mk[k])); for (k in obj(s.ac)) o.ac[k] = 1;
      for (k in obj(s.hi)) { n = o.hi[k] || [0, 0]; o.hi[k] = [Math.max(n[0], num(s.hi[k][0])), Math.max(n[1], num(s.hi[k][1]))]; }
      arr(s.mx).forEach(function (r) { by[r.slice(0, 3).join()] = r; });
    });
    o.mx = Object.keys(by).map(function (i) { return by[i]; }).sort(function (r, t) { return r[0] - t[0]; }).slice(-60);
    for (d in obj(x.days)) o.days[d] = x.days[d];
    for (d in obj(y.days)) { p = o.days[d]; q = y.days[d]; if (!p) { o.days[d] = q; continue; }
      if (fin(q) && !fin(p) || !!fin(q) === !!fin(p) && num(q.t) > num(p.t)) { n = p; p = q; q = n; } o.days[d] = p; n = {};
      arr(q.was).concat(arr(q.now)).forEach(function (i) { if (i.d) n[i.key] = 1; }); arr(p.was).concat(arr(p.now)).forEach(function (i) { if (n[i.key]) i.d = 1; }); }
    return o;
  }

  /* ── 훈련마다 마친 것: { 열쇠: 마지막 시각 }. 열쇠는 'le/b1/3', 'gr/rel', 'mt/3/lesen' ── */
  function done(s) {
    var o = {}, k, m, x;
    function put(key, t) { if (!(o[key] > t)) o[key] = num(t); }
    for (k in s.mk) put(k, s.mk[k]);
    arr(LERN.get('soda-lese-log')).forEach(function (r) { r = obj(r); m = /^([abc]\d)-(\d+)$/.exec(r.id || ''); if (m) put('le/' + m[1] + '/' + +m[2], r.ts); });
    arr(LERN.get('listening-loop-history-soda-hoertraining')).forEach(function (r) { r = obj(r); m = /^([ABC]\d)_(\d+)$/.exec(r.section || r.level || ''); if (m) put('ho/' + m[1].toLowerCase() + '/' + +m[2], r.ts); });
    arr(LERN.keys()).forEach(function (q) { m = /^soda-schreib-draft:([abc]\d)-(\d+)$/.exec(q); if (!m) return; x = obj(LERN.get(q)); if (String(x.text || '').trim().split(/\s+/).length >= 20) put('sc/' + m[1] + '/' + +m[2], x.ts); });
    arr(obj(LERN.get('soda-formen:v1')).log).forEach(function (r) { r = obj(r); if (num(r.n) >= 8) put('gr/' + r.d, r.t); });
    s.mx.forEach(function (r) { put('mt/' + r[1] + '/' + r[2], r[0]); });
    arr(LERN.keys()).forEach(function (q) { m = /^sodaGZB1\.v\d+\.mt(\d+)\.(lesen|hoeren|schreiben)\.result$/.exec(q); if (m && !o['mt/' + m[1] + '/' + m[2]]) { x = Date.parse(obj(LERN.get(q)).finished); put('mt/' + m[1] + '/' + m[2], isFinite(x) ? x : 1); } });
    return o;
  }
  /* 날마다 앱을 쓴 5분 칸: { 날: { 앱: 수 } } */
  function act() {
    var o = {}; arr(LERN.keys()).forEach(function (k) { var m = /^soda-act:(\d{4})-(\d{2})$/.exec(k), d, a, x; if (!m) return; x = obj(obj(LERN.get(k)).d);
      for (d in x) { a = Math.floor(Date.UTC(+m[1], +m[2] - 1, +d) / 864e5); o[a] = {}; for (var i in obj(x[d])) o[a][i] = arr(x[d][i]).length; } }); return o;
  }

  /* ── 기록에서 읽는 열 가지 ── */
  function params(s) {
    var T = LERN.today(), A = act(), F = obj(LERN.get('soda-formen:v1')), log = arr(F.log).map(obj).filter(function (r) { return num(r.n) >= 5 && r.m !== 't'; }), p = { dd: s.ex ? s.ex - T : 99, late: 0, miss: 0, rep: 0, acc: 0, sec: 0, hint: 0, gap: 0, night: 0, due: 0 }, d, n, ok, c, x, i, h, q;
    /* 쉰 날: 쉬는 요일은 세지 않는다 */
    for (d = T - 1, n = 0; d >= s.on && n < 10; d--) { if (s.ac[d] || A[d] && Object.keys(A[d]).length) break; if (s.off.indexOf(wd(d)) < 0) n++; } p.miss = n;
    for (d in s.days) if (+d < T && +d >= Math.max(T - 14, num(s.lf))) list(s.days[d]).forEach(function (i2) { if (!i2.d && i2.k !== 'wo' && i2.k !== 'rv') p.late++; });
    for (d in s.days) if (+d >= num(s.lf)) list(s.days[d]).forEach(function (i2) { if (i2.x && i2.d) p.late--; }); p.late = Math.max(0, p.late - num(s.drop));
    for (x in obj(F.d)) for (c in obj(obj(F.d[x]).cells)) { i = arr(F.d[x].cells[c]); if (num(i[2]) >= 3 && num(i[0]) - num(i[1]) > p.rep && drill(x)) { p.rep = Math.max(3, num(i[0]) - num(i[1])); p.rc = [x, c]; } }
    q = log.slice(-5); n = ok = h = 0; q.forEach(function (r) { n += num(r.n); ok += num(r.s); h += num(r.sec); }); p.n = n; if (n) { p.acc = Math.round(ok / n * 100); p.sec = Math.round(h / n); p.last = q[q.length - 1].d; }
    n = h = 0; for (d = T - 7; d <= T; d++) if (s.hi[d]) { h += num(s.hi[d][0]); n += num(s.hi[d][1]); } p.hint = n >= 10 ? Math.round(h / n * 10) : 0;
    x = [0, 0]; c = [0, 0]; s.mx.slice(-8).forEach(function (r) { if (!num(r[5])) return; i = r[3] === 'real' ? 1 : 0; x[i] += r[4] / r[5] * 100; c[i]++; }); if (c[0] && c[1]) p.gap = Math.max(0, Math.round(x[0] / c[0] - x[1] / c[1]));
    x = [0, 0]; c = [0, 0]; log.slice(-60).forEach(function (r) { h = new Date(num(r.t)).getHours(); i = h >= 22 || h < 4 ? 1 : 0; x[i] += num(r.s); c[i] += num(r.n); }); if (c[0] >= 40 && c[1] >= 40) p.night = Math.max(0, Math.round((x[0] / c[0] - x[1] / c[1]) * 100));
    try { p.due = num(LERN.q.dueNow().n); } catch (e) {}
    return p;
  }
  function list(D) { return D ? D.use === 0 ? D.was : D.now : []; }

  /* ── 자료에서 다음 것 고르기 ── */
  function drill(id) { return X.formen.filter(function (x) { return x[0] === id; })[0]; }
  function pool(k, lv) { return arr(obj(X[SRC[k]])[lv]); }
  function item(k, lv, x) { var l = lv.toLowerCase(), a = AR[k], t = x[1]; if (k === 'sp') t = '대화: ' + t;
    return { k: k, key: k + '/' + l + '/' + x[0], t: t, a: a[1], m: k === 'ho' ? Math.max(10, r5((num(x[2]) || 150) * 4 / 60 + 5)) : k === 'sc' ? Math.min(45, num(x[2]) || 30) : a[3], u: a[2] + '#/' + l + '/' + (k === 'ho' ? two(x[0]) : x[0]) }; }
  function fitem(x) { return { k: 'gr', key: 'gr/' + x[0], t: x[2], a: AR.gr[1], m: AR.gr[3], u: 'formentrainer/#/d/' + x[0] }; }
  function grams(lv) { return X.formen.filter(function (x) { return x[1] === lv; }); }
  function acc(id) { var d = obj(obj(obj(LERN.get('soda-formen:v1')).d)[id]); return num(d.n) ? num(d.c) / num(d.n) : -1; }
  function nextGr(s, Dn, skip) {   /* 아직 안 한 것 → 정답률이 낮은 것. 둘 다 없으면 가장 오래된 것 */
    var g = grams(s.lv), a = g.filter(function (x) { return !Dn['gr/' + x[0]] && skip.indexOf('gr/' + x[0]) < 0; })[0]; if (a) return a;
    return g.filter(function (x) { return skip.indexOf('gr/' + x[0]) < 0; }).sort(function (x, y) { return acc(x[0]) - acc(y[0]); })[0] || g[0];
  }
  function nextOf(s, k, Dn, skip) { var P = pool(k, s.lv), i, key; for (i = 0; i < P.length; i++) { key = k + '/' + s.lv.toLowerCase() + '/' + P[i][0]; if (!Dn[key] && skip.indexOf(key) < 0) return item(k, s.lv, P[i]); } return null; }
  function share(k, s, Dn) { var P = pool(k, s.lv), n = P.filter(function (x) { return Dn[k + '/' + s.lv.toLowerCase() + '/' + x[0]]; }).length; return P.length ? n / P.length : 1; }
  function weakest(s, Dn) { return SK.slice().sort(function (a, b) { return share(a, s, Dn) - share(b, s, Dn) || SK.indexOf(a) - SK.indexOf(b); }); }
  function word(s) { return { k: 'wo', key: 'wo', t: '오늘 단어', a: AR.wo[1], m: Math.min(20, r5(s.hr / 6)), u: AR.wo[2] }; }
  function review(n) { return { k: 'rv', key: 'rv', t: '복습 ' + n + '개', a: AR.rv[1], m: Math.min(15, Math.max(5, r5(n / 2))), u: AR.rv[2], n: n }; }
  function mock(s, Dn, real) {   /* 괴테 B1 디지털 모의고사. 마지막 2주는 뒤쪽 회차를 쓴다 */
    var a, i, n; if (s.lv !== 'B1') return null;
    for (a = 0; a < 20; a++) { n = real ? 17 + a : a + 1; if (n > 20) n -= 20; for (i = 0; i < MT.length; i++) if (!Dn['mt/' + n + '/' + MT[i][0]]) return { k: 'mt', key: 'mt/' + n + '/' + MT[i][0], t: '모의고사 ' + n + '회 ' + MT[i][1], a: '괴테 B1', m: MT[i][2], u: GZ + 'digital.html#' + n + '-' + MT[i][0], real: real ? 1 : 0 }; }
    return null;
  }

  /* 원래 계획: 단어 → 문법 → 가장 덜 한 영역부터. 어제 한 영역은 뒤로 보낸다 */
  function base(s, Dn, T) {
    var L = [word(s)], left = s.hr - L[0].m, skip = [], y = list(s.days[T - 1]).map(function (i) { return i.k; }), W0 = weakest(s, Dn), o, i, n = 0, x;
    W0 = W0.filter(function (k) { return y.indexOf(k) < 0; }).concat(W0.filter(function (k) { return y.indexOf(k) >= 0; }));
    if (left >= 10) { x = nextGr(s, Dn, skip); if (x) { L.push(fitem(x)); skip.push('gr/' + x[0]); left -= 10; } }
    for (i = 0; i < 12 && left >= 8; i++) { o = nextOf(s, W0[i % 4], Dn, skip); if (!o) continue; if (o.m > left + 5 && n) continue; if (o.m > left + 5 && o.k === 'sc' && i < 4) continue; L.push(o); skip.push(o.key); left -= o.m; n++; if (L.length >= 9) break; }
    return L;
  }
  function at(L, k) { for (var i = 0; i < L.length; i++) if (L[i].k === k) return i; return -1; }
  function total(L) { return L.reduce(function (a, x) { return a + x.m; }, 0); }
  function tag(o, t, why, e) { o.tag = t; o.why = why; for (var k in e || {}) o[k] = e[k]; return o; }
  function cellName(rc) { var d = drill(rc[0]), g = { N: '1격', A: '4격', D: '3격', G: '2격' }[String(rc[1]).split('|')[0]]; return (d ? d[2] : '문법') + (g ? ' ' + g : ''); }

  /* 규칙: 위에 있을수록 먼저. g 가 같으면 하나만 쓴다 */
  var RULES = [
    { id: 'eve', g: 'load', see: ['dd'], if: function (p) { return p.dd >= 0 && p.dd <= 3; }, go: function (p, L, s) {
      var m = Math.min(30, s.hr); L.length = 0; L.push(tag(review(p.due || 10), '가볍게', '이미 아는 것을 다시 확인하면 마음이 놓여요.', { t: '틀렸던 것만 훑어보기', m: r5(m * 2 / 3) }), { k: 'ex', key: 'ex', t: '표현 소리 내어 읽기', a: '표현 카드', m: r5(m / 3), u: 'ausdruecke/', tag: '가볍게', why: '입에 붙은 표현은 긴장해도 나와요.' });
      return { did: '새로운 공부를 모두 빼고 ' + total(L) + '분으로 줄였어요', say: (p.dd ? '시험이 ' + ndays(p.dd) + ' 남았어요.' : '오늘이 시험 날이에요.') + ' 오늘은 새로운 것을 하지 않아요. 틀렸던 것만 훑어보고 푹 쉬어요.', think: '시험 바로 앞에서 새로운 것을 배우면 아는 것까지 헷갈리기 쉬워요. 지금은 잠이 공부만큼 중요해요.', rev: 1 }; } },
    { id: 'two', g: 'load', see: ['dd'], if: function (p) { return p.dd > 3 && p.dd <= 14; }, go: function (p, L, s, Dn) {
      var x = mock(s, Dn, 1), k = weakest(s, Dn), i, o, n = []; L.length = 0;
      if (x && s.hr >= 40) { tag(x, '실전처럼', '시험 시간에 익숙해지는 연습이에요.'); L.push(x); } if (p.due) L.push(tag(review(p.due), '꼭 하기', '틀렸던 것을 고치면 점수가 가장 잘 올라요.'));
      for (i = 0; i < 4 && total(L) + 10 <= s.hr; i++) { o = nextOf(s, k[i], Dn, n); if (o && total(L) + o.m <= s.hr + 5) { L.push(tag(o, '실전처럼', '시험처럼 한 번에 끝까지 해요.')); n.push(o.key); } }
      if (!L.length) return null;
      return { did: '새로운 문법을 멈추고 실전 연습으로 바꿨어요', say: '시험이 ' + p.dd + '일 남았어요. 이제 새로운 문법은 그만하고, <b>실전처럼 풀고 틀린 것을 고쳐요.</b>', think: '남은 시간에는 새로 배우는 것보다 아는 것을 시간 안에 꺼내는 연습이 더 도움이 돼요.', rev: 1 }; } },
    { id: 'miss', g: 'load', see: ['miss', 'late'], if: function (p) { return p.miss >= 1; }, go: function (p, L, s) {
      var goal, w = L[at(L, 'wo')]; if (p.miss === 1) { tag(w, '가볍게 시작', '5분만 하고 멈춰도 괜찮아요.', { m: 5 }); return { did: '첫 공부를 5분으로 줄였어요', say: '어제는 쉬었네요. 괜찮아요. <b>단어 5분</b>으로 가볍게 시작해요.', think: '하루 쉬면 다시 앉는 것이 가장 어려워요. 그래서 시작을 작게 만들었어요.' }; }
      goal = r5(s.hr * (p.miss < 4 ? 0.5 : 1 / 3)); while (L.length > 1 && total(L) > goal + 5) L.pop(); tag(w, '', '쉬는 동안 흐려진 단어부터 깨워요.');
      return { did: '오늘 분량을 ' + total(L) + '분으로 줄이고, 밀린 공부는 얹지 않았어요', say: '다시 와서 반가워요. 오늘은 <b>' + total(L) + '분만</b> 해요. 밀린 것은 제가 다음 날들에 나눌게요.', think: ndays(p.miss) + ' 쉰 뒤에 밀린 것까지 한꺼번에 하면 또 쉬기 쉬워요. 먼저 다시 시작하는 것이 중요해요.', rev: 1 }; } },
    { id: 'late', g: 'load', see: ['late'], if: function (p) { return p.late >= 4; }, go: function (p, L, s, Dn) {
      var x = Math.max(5, Math.floor(s.hr * 0.25 / 5) * 5), skip = Math.ceil(p.late / 4), o = null; weakest(s, Dn).some(function (k) { o = nextOf(s, k, Dn, L.map(function (i) { return i.key; })); return o && k !== 'sc'; }); if (!o) return null;
      L.push(tag(o, '더함', '한 번에 몰지 않고 조금씩 따라잡아요.', { m: Math.min(o.m, x), x: 1 }));
      return { did: '오늘 하나를 더하고, 덜 급한 ' + skip + '개는 계획에서 뺐어요', say: '밀린 ' + p.late + '개를 다 하지 않아도 돼요. 덜 급한 ' + skip + '개는 뺐어요. 나머지는 <b>하루에 하나씩</b> 따라잡아요.', think: '밀린 것을 하루에 몰면 오늘 공부까지 무너져요. 그래서 하루 공부 시간의 4분의 1까지만 더해요.', drop: skip }; } },
    { id: 'rep', g: 'form', see: ['rep'], no: ['two', 'eve'], if: function (p) { return p.rep >= 3 && p.rc; }, go: function (p, L) {
      var i = at(L, 'gr'), d = drill(p.rc[0]), n = cellName(p.rc); if (i >= 0) L.splice(i, 1); L.unshift(tag(fitem(d), '맨 앞으로', '문제를 풀기 전에 표와 까닭을 먼저 봐요.', { t: n + ', 설명부터', c: p.rc[1] }));
      return { did: jo(n, '을', '를') + ' 맨 앞에 넣고 설명부터 시작해요', say: '<b>' + n + '</b>에서 ' + p.rep + '번 틀렸어요. 많이 푸는 것보다 이유를 아는 게 먼저예요. 오늘은 설명부터 봐요.', think: '같은 곳에서 세 번 넘게 틀리면 실수가 아니라 규칙이 아직 헷갈리는 거예요. 문제만 더 풀면 틀린 방법이 굳어요.' }; } },
    { id: 'fast', g: 'form', see: ['sec', 'acc'], no: ['two', 'eve'], if: function (p) { return p.n >= 15 && p.sec <= 6 && p.acc < 70; }, go: function (p, L) {
      var i = at(L, 'gr'); if (i < 0) return null; tag(L[i], '방법 바꿈', '답보다 먼저 문장에서 단서를 찾아요.', { max: 10, m: 5 });
      return { did: '문제를 반으로 줄이고, 단서를 먼저 찾게 바꿨어요', say: '한 문제에 ' + p.sec + '초예요. 조금만 천천히 가요. 오늘은 <b>10문제만</b> 풀고, 답보다 단서를 먼저 찾아요.', think: '빨리 풀고 많이 틀리면 모르는 것이 아니라 문장을 끝까지 안 읽은 것일 수 있어요. 그래서 문제 수를 줄이고 읽을 시간을 늘렸어요.' }; } },
    { id: 'slow', g: 'form', see: ['sec', 'hint'], no: ['two', 'eve'], if: function (p) { return p.n >= 15 && (p.sec >= 25 || p.hint >= 5) && p.acc < 85; }, go: function (p, L, s) {
      var i = at(L, 'gr'), d = drill(p.last), l, g; if (i < 0 || !d) return null; l = Math.max(0, LV.indexOf(d[1]) - 1); g = grams(LV[l]).sort(function (a, b) { return acc(a[0]) - acc(b[0]); }).filter(function (x) { return x[0] !== p.last; })[0]; if (!g) return null;
      L[i] = tag(fitem(g), '쉽게', '기초를 먼저 단단히 하면 다음이 빨라져요.');
      return { did: '문법을 한 단계 쉬운 것으로 바꿨어요', say: '지난번에는 많이 고민했네요. 오늘은 <b>한 단계 쉬운 것</b>부터 해요. 막히면 제가 먼저 도울게요.', think: '오래 고민하고 힌트를 자주 보면 지금 문제가 조금 어려운 거예요. 아래 단계를 단단히 하면 다음이 빨라져요.' }; } },
    { id: 'easy', g: 'form', see: ['acc', 'sec'], no: ['two', 'eve', 'miss'], if: function (p) { return p.n >= 30 && p.acc >= 92 && p.sec <= 12 && p.hint <= 2 && p.rep < 2; }, go: function (p, L, s, Dn) {
      var i = at(L, 'gr'), l = LV.indexOf(s.lv) + 1, g; if (i < 0 || l >= LV.length) return null; if (grams(s.lv).some(function (x) { return !Dn['gr/' + x[0]]; })) return null; g = grams(LV[l]).filter(function (x) { return !Dn['gr/' + x[0]]; })[0]; if (!g) return null;
      L[i] = tag(fitem(g), '어렵게', '쉬운 것은 그만하고 한 단계 올라가요.');
      return { did: '문법을 한 단계 올렸어요', say: '지금 문법은 이제 쉬워 보여요. 오늘은 <b>한 단계 올려요.</b>', think: p.acc + '%를 맞혔어요. 아는 것을 더 푸는 것보다 다음 단계로 가는 것이 좋아요.' }; } },
    { id: 'gap', g: 'real', see: ['gap'], no: ['two', 'eve'], if: function (p) { return p.gap >= 10; }, go: function (p, L, s) {
      var i = at(L, 'le'); if (i < 0) return null; tag(L[i], '실전처럼', '도움 없이 시간 안에 푸는 연습이에요.', { solo: 1 });
      return { did: '읽기 하나를 코치 없이 풀게 바꿨어요', say: '연습 때는 잘하는데 실전에서는 <b>' + p.gap + '점</b> 낮아요. 시간이 부담될 수 있어요. 오늘 읽기는 혼자 풀어 봐요.', think: '제가 옆에서 도울 때만 잘되면 시험에서 힘들어요. 그래서 제 도움을 조금씩 줄여요.' }; } },
    { id: 'night', g: 'order', see: ['night'], no: ['two', 'eve'], if: function (p) { return p.night >= 15; }, go: function (p, L) {
      var i = Math.max(at(L, 'sc'), at(L, 'sp'), at(L, 'le')), w = at(L, 'wo'), x; if (i < 1 || w < 0) return null; x = L.splice(i, 1)[0]; L.unshift(tag(x, '먼저', '가장 힘이 드는 것을 머리가 맑을 때 해요.')); w = at(L, 'wo'); x = L.splice(w, 1)[0]; L.push(tag(x, '맨 뒤로', '단어는 피곤해도 할 수 있어요.'));
      return { did: '어려운 공부를 앞으로, 단어를 맨 뒤로 옮겼어요', say: '밤 10시가 넘으면 평소보다 <b>' + p.night + '%p</b> 덜 맞혀요. 어려운 것을 먼저 하고 단어는 맨 뒤에 해요.', think: '같은 시간을 공부해도 언제 하느냐에 따라 남는 것이 달라요.' }; } },
    { id: 'due', g: 'rev', see: ['due'], if: function (p) { return p.due >= 3; }, go: function (p, L) {
      var w = at(L, 'wo'), n = Math.min(20, p.due), r; if (w < 0 || at(L, 'rv') >= 0) return null; r = tag(review(n), '복습 넣음', '잊기 바로 전에 다시 보면 오래 남아요.'); r.m = Math.min(r.m, Math.max(5, L[w].m)); L.splice(w, 0, r); if (L[w + 1].m > 5) L[w + 1].m = Math.max(5, L[w + 1].m - r.m);
      return { did: '잊을 때가 된 복습 ' + n + '개를 넣고 단어를 줄였어요', say: '오늘 다시 볼 것이 ' + n + '개 있어요. 새 단어보다 먼저 해요.', think: '배운 것은 며칠 지나면 흐려져요. 그래서 흐려지기 전에 다시 내요.' }; } }
  ];
  function copy(L) { return JSON.parse(JSON.stringify(L)); }
  function judge(p, L0, s, Dn) {
    var L = copy(L0), out = { saw: [], did: [], think: [], say: [], rules: [], drop: 0 }, used = {};
    RULES.forEach(function (r) {
      if (out.rules.length >= 2 || !r.if(p) || used[r.g] || (r.no || []).some(function (x) { return out.rules.indexOf(x) >= 0; })) return;
      var o = r.go(p, L, s, Dn); if (!o) return;
      used[r.g] = 1; if (o.rev) used.rev = 1; out.rules.push(r.id); out.drop += o.drop || 0; r.see.forEach(function (x) { if (p[x] && out.saw.indexOf(x) < 0) out.saw.push(x); });
      out.did.push(o.did); out.think.push(o.think); out.say.push(o.say);
    });
    out.list = L; return out;
  }

  /* ── 오늘: 처음 열 때 한 번 정하고, 마친 것만 표시한다 ── */
  function today() {
    var s = load(), T = LERN.today(), D, j, p, Dn, ch = 0; if (!s.lv || s.lv && LV.indexOf(s.lv) < 0) return null;
    Dn = done(s); D = s.days[T];
    if (!D) { p = params(s); D = { was: base(s, Dn, T) }; j = judge(p, D.was, s, Dn); D.now = j.list; D.use = j.rules.length && !s.auto ? 0 : 1; D.ask = D.use ? 0 : 1; delete p.rc; D.j = { r: j.rules, did: j.did, think: j.think, say: j.say, saw: j.saw.map(function (k) { return [k, p[k]]; }) }; if (!j.rules.length) D.j = null; s.drop = num(s.drop) + j.drop; D.t = LERN.now(); s.days[T] = D; ch = 1; }
    [D.was, D.now].forEach(function (L) { L.forEach(function (i) { if (!i.d) { i.d = isDone(i, s, Dn, T) ? 1 : 0; if (i.d) ch = 1; } }); });
    if (ch) save(s);
    return { s: s, D: D, list: list(D), T: T, rest: s.off.indexOf(wd(T)) >= 0 };
  }
  function isDone(i, s, Dn, T) {
    var v, a, n = 0, t0 = LERN.dayStart(T);
    if (Dn[i.key] >= t0) return true;
    if (i.k === 'wo') { v = LERN.vokaToday && LERN.vokaToday(); if (v && v.n > 0 && v.n >= v.quota) return true; a = act()[T] || {}; return num(a.vokalab) * 5 >= Math.max(10, i.m); }
    if (i.k === 'rv') { arr(obj(LERN.get('soda-wdh:v1')).log).forEach(function (r) { if (num(r.t) >= t0) n += num(r.n); }); return n >= Math.min(i.n || 5, 10); }
    return false;
  }
  function next(d) { return d ? d.list.filter(function (i) { return !i.d; })[0] || null : null; }
  function mark(key, t) { return change(function (s) { s.mk[key] = t || LERN.now(); }); }
  function redo() { return change(function (s) { var T = LERN.today(), D = s.days[T]; if (D && !list(D).some(function (i) { return i.d; })) delete s.days[T]; }); }   /* 설정을 바꾸면 아직 시작하지 않은 오늘만 다시 짠다 */

  /* ── 목표까지: 이 레벨의 훈련(과 B1 모의고사 다섯 회)을 기준으로 센다 ── */
  function goal(s, Dn) {
    var l, R = [], T = LERN.today(), end = s.ex || 0, left = 0, all = 0, x, per, days, n;
    s = s || load(); Dn = Dn || done(s); l = s.lv.toLowerCase();
    x = grams(s.lv); R.push({ k: 'gr', t: '문법', all: x.length, n: x.filter(function (g) { return Dn['gr/' + g[0]]; }).length, m: 10 });
    ['ho', 'le', 'sc', 'sp'].forEach(function (k) { var P = pool(k, s.lv); R.push({ k: k, t: AR[k][0], all: P.length, n: P.filter(function (g) { return Dn[k + '/' + l + '/' + g[0]]; }).length, m: AR[k][3] }); });
    if (s.lv === 'B1') { n = 0; for (x in Dn) if (/^mt\/\d+\/(lesen|hoeren)$/.test(x)) n++; R.push({ k: 'mt', t: '모의고사', all: 10, n: Math.min(10, n), m: 50 }); }
    R.forEach(function (r) { left += (r.all - r.n) * r.m; all += r.all * r.m; });
    return { rows: R, all: R.reduce(function (a, r) { return a + r.all; }, 0), n: R.reduce(function (a, r) { return a + r.n; }, 0), left: left, allMin: all, end: end, T: T, start: s.on || T, pace: function (hr) { return pace(hr, left, s, T); } };
  }
  /* 하루 hr 분으로 공부하면 남은 것을 마치는 날. 단어와 복습에 쓰는 6분의 1은 뺀다 */
  function pace(hr, left, s, T) { var per = hr - Math.min(20, r5(hr / 6)), d = T - 1, guard = 0; if (left <= 0) return T; while (left > 0 && guard++ < 1500) { d++; if (s.off.indexOf(wd(d)) < 0) left -= per; } return d; }
  function plan(s, g) {   /* 늦으면 하루에 몇 분을 더하면 되는지(5분 단위, 4분의 1까지). -1: 그래도 부족 */
    var b = s.hr, e = g.pace(b), x = 0, f = e, cap = Math.floor(b * 0.25 / 5) * 5; if (!s.ex) return { e: e, x: 0, f: e };
    if (e > s.ex - 2) { for (x = 5; x <= cap; x += 5) { f = g.pace(b + x); if (f <= s.ex - 2) break; } if (x > cap) x = -1; } return { e: e, x: x, f: f };
  }
  /* 이번 주(월~일): 영역마다 몇 개를 하면 되는지와 마친 수 */
  function week(s, g, Dn) {
    var T = LERN.today(), mo = T - wd(T), t0 = LERN.dayStart(mo), end = s.ex && s.ex > T ? Math.min(s.ex, Math.max(g.pace(s.hr), T + 6)) : Math.max(g.pace(s.hr), T + 6), wk = Math.max(1, (end - mo + 1) / 7), dn = {}, k, m; Dn = Dn || done(s);
    for (k in Dn) if (Dn[k] >= t0) { m = k.split('/')[0]; dn[m] = (dn[m] || 0) + 1; }
    return g.rows.map(function (r) { var d = dn[r.k] || 0, left = r.all - r.n, n = Math.max(d, Math.min(7, left + d, Math.ceil((left + d) / wk))); return { k: r.k, t: r.t, n: n, d: d }; }).filter(function (r) { return r.n; });
  }
  /* 자주 틀리는 것(변화 훈련의 칸)과 모의고사 점수 */
  function weak() { var F = obj(obj(LERN.get('soda-formen:v1')).d), o = []; for (var x in F) for (var c in obj(obj(F[x]).cells)) { var v = arr(F[x].cells[c]); if (num(v[2]) >= 2 && drill(x)) o.push({ t: cellName([x, c]), n: num(v[0]) - num(v[1]), id: x }); } var by = {}; o.forEach(function (i) { if (!by[i.t]) by[i.t] = i; else by[i.t].n += i.n; }); o = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 4); return o.length ? o : arr(load().wk); }   /* 이 기기에 없으면 다른 기기에서 본 것 */
  function scores() {
    var o = {}; arr(LERN.keys()).forEach(function (q) { var m = /^sodaGZB1\.v\d+\.mt(\d+)\.(lesen|hoeren)\.result$/.exec(q), r, c, t; if (!m) return; r = obj(LERN.get(q)); c = obj(r.score); t = Date.parse(r.finished) || 0; if (num(c.max)) (o[m[2]] = o[m[2]] || []).push([t, Math.round(num(c.pts) / num(c.max) * 100)]); });
    if (!Object.keys(o).length) return arr(load().sc);
    return MT.filter(function (x) { return o[x[0]]; }).map(function (x) { var a = o[x[0]].sort(function (p, q) { return p[0] - q[0]; }); return { t: x[1], a: a[0][1], b: a[a.length - 1][1], n: a.length }; });
  }
  var API = W.SodaCoachPlan = { KEY: KEY, write: write, collect: collect, merge: merge, LV: LV, AR: AR, init: function (l, x) { LERN = l; X = x; return this; }, load: load, save: save, change: change, today: today, next: next, list: list, mark: mark, redo: redo, done: done, params: params, judge: judge, base: base, goal: goal, plan: plan, week: week, weak: weak, scores: scores, wd: wd, hm: hm, jo: jo, ndays: ndays, total: total, drill: drill, cellName: cellName };
})(typeof window !== 'undefined' ? window : globalThis);
