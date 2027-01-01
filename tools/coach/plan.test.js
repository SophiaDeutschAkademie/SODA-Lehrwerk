/* 눈치코치의 계획과 판단을 여러 기록으로 시험합니다: node tools/coach/plan.test.js [번 수] */
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '../..'), A = require('assert');
global.window = global; const st = {}; let NOW = new Date(2027, 0, 6, 20, 0).getTime(); const RD = Date;
global.localStorage = { getItem: k => (k in st ? st[k] : null), setItem: (k, v) => { st[k] = String(v); }, removeItem: k => { delete st[k]; }, key: i => Object.keys(st)[i] || null, get length() { return Object.keys(st).length; } };
['assets/lern/rec-lib.js', 'assets/lern/core.js', 'assets/coach/data.js', 'assets/coach/plan.js'].forEach(f => vm.runInThisContext(fs.readFileSync(path.join(R, f), 'utf8')));
const L = window.SodaLern, P = window.SodaCoachPlan.init(L, window.SodaCoachData); A(P.KEY);
const T = L.today(), D = 864e5, now = Date.now(), set = (k, v) => { st[k] = JSON.stringify(v); }, clear = () => Object.keys(st).forEach(k => delete st[k]);
const S = o => set(P.KEY, Object.assign({ v: 1, on: T - 30, lv: 'B1', ex: T + 54, hr: 60, off: [], auto: 1 }, o));
const act = ds => { ds.forEach(d => { const x = new Date(now - d * D), k = 'soda-act:' + x.getFullYear() + '-' + L.two(x.getMonth() + 1), o = JSON.parse(st[k] || '{"v":1,"d":{}}'); o.d[L.two(x.getDate())] = { lese: [100, 101, 102] }; set(k, o); }); };
const run = (n, s, sec, d = 'rel') => ({ t: now - D, d, m: 'p', n, s, sec });
let c = 0; const is = (m, x) => { A(x, m); c++; };
/* 1. 상황마다 맞는 규칙이 나오는가 */
const case1 = (name, s, f, rule) => { clear(); act([1, 2, 3]); S(s); if (f) f(); const d = P.today(); const r = d.D.j ? d.D.j.r : []; is(name + ' → ' + r, rule ? r.includes(rule) : !r.length); return d; };
case1('보통', {}, null, '');
case1('시험 이틀 전', { ex: T + 2 }, null, 'eve');
is('실전 회차', case1('시험 2주 전', { ex: T + 14 }, null, 'two').list.some(i => i.k === 'mt'));
{ clear(); act([2]); S({}); is('하루 쉼', P.today().D.j.r[0] === 'miss'); clear(); act([4]); S({}); const d = P.today(); is('사흘 쉼', d.D.j.r[0] === 'miss' && P.total(d.list) <= 35); }
{ clear(); act([2]); S({ off: [P.wd(T - 1)] }); is('쉬는 요일은 쉰 날이 아님', !P.today().D.j); }
{ const d = case1('되풀이 실수', {}, () => set('soda-formen:v1', { d: { rel: { n: 9, c: 5, cells: { 'D|m': [7, 3, 3] } } }, log: [run(9, 5, 120)] }), 'rep'); is('맨 앞', d.list[0].key === 'gr/rel' && /3격/.test(d.list[0].t)); }
case1('급하게', {}, () => set('soda-formen:v1', { d: {}, log: [run(20, 10, 80)] }), 'fast');
case1('오래', {}, () => set('soda-formen:v1', { d: {}, log: [run(20, 12, 700)] }), 'slow');
case1('실전 점수', { mx: [[now, 1, 'lesen', 'study', 27, 30], [now, 2, 'lesen', 'real', 18, 30]] }, null, 'gap');
{ clear(); act([1]); const q = {}; for (let i = 0; i < 6; i++) q['ft:rel|D|m|' + i] = [0, T - 1, now - 2 * D, 1]; S({}); set('soda-wdh:v1', { v: 1, q, log: [] }); const n = P.params(P.load()).due; is('복습 수 ' + n, n >= 3 && P.today().D.j.r.includes('due')); }
/* 2. 마친 것 알아보기 */
{ clear(); act([1]); S({}); const d = P.today(), le = d.list.filter(i => i.k === 'le')[0] || d.list.filter(i => i.k !== 'wo')[0]; is('다음', P.next(d).k === 'wo'); set('soda-formen:v1', { d: {}, log: [{ t: now, d: d.list.filter(i => i.k === 'gr')[0].key.slice(3), m: 'p', n: 20, s: 18, sec: 200 }] }); is('문법 마침', P.today().list.filter(i => i.k === 'gr')[0].d); set('voka-heute', { id: 'b1', q: 10, n: 10, t: now }); is('단어 마침', P.today().list[0].d); is('계획은 그대로', JSON.stringify(P.today().list.map(i => i.key)) === JSON.stringify(d.list.map(i => i.key))); void le; }
/* 3. 먼저 묻기와 되돌리기 */
{ clear(); act([4]); S({ auto: 0 }); const d = P.today(); is('먼저 묻기', d.D.use === 0 && d.D.ask && P.total(d.list) > P.total(d.D.now)); }
/* 4. 무작위 기록: 늘 계획이 있고, 시간과 두 가지 규칙을 지키고, 이상한 글자가 없다 */
const N = +process.argv[2] || 3000, r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), F = window.SodaCoachData.formen;
for (let i = 0; i < N; i++) {
  clear(); act([...Array(r(0, 6))].map(() => r(1, 12))); const lv = P.LV[r(0, 4)], hr = r(2, 20) * 15, Dd = {};
  for (let k = 0; k < r(0, 20); k++) { const f = F[r(0, F.length - 1)][0], n = r(1, 30), s = r(0, n); Dd[f] = { n, c: s, cells: { [['N', 'A', 'D', 'G'][r(0, 3)] + '|m']: [n, s, r(0, 3)] } }; }
  set('soda-formen:v1', { d: Dd, log: [...Array(r(0, 20))].map(() => { const n = r(5, 20); return { t: now - r(1, 20) * D + r(0, 23) * 36e5, d: F[r(0, F.length - 1)][0], m: 'p', n, s: r(0, n), sec: n * r(2, 50) }; }) });
  set('soda-lese-log', [...Array(r(0, 40))].map(() => ({ id: lv.toLowerCase() + '-' + L.two(r(1, 30)), ts: now - r(1, 30) * D, right: 4, total: 6 })));
  S({ lv, hr, ex: r(0, 3) ? T + r(0, 120) : 0, auto: r(0, 1), off: [r(0, 6)], mx: r(0, 1) ? [[now, 1, 'lesen', 'study', r(10, 30), 30], [now, 2, 'lesen', 'real', r(5, 30), 30]] : [] });
  const d = P.today(), j = d.D.j, t = JSON.stringify(d.D), g = P.goal(P.load()), w = P.week(P.load(), g);
  is('빈 계획 ' + t, d.D.was.length && d.D.now.length); is('규칙 수', !j || j.r.length <= 2); is('시간 ' + hr + ' ' + P.total(d.D.now) + t, P.total(d.D.now) <= hr * 1.25 + 15); is('글자 ' + t, !/undefined|NaN|null,"t"/.test(t));
  is('겹침 ' + t, new Set(d.D.now.map(x => x.key)).size === d.D.now.length); is('목표', g.n <= g.all && g.left >= 0 && w.every(x => x.d <= x.n && x.n <= 30)); const q = P.plan(P.load(), g); is('속도', isFinite(q.e) && q.x <= hr / 4);
}
console.log('눈치코치 계획 시험 ' + c + '개 통과');
