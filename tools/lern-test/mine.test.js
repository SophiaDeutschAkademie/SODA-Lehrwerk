/* SODA Lehrwerk · SODA 캐기 공통 모듈 시험 — node tools/lern-test/mine.test.js
   assets/lern/mine.js(학습 시간 → 광석, 광석 값, 캔 기록 읽기)를 브라우저 없이 봅니다.
   캐는 동작과 화면은 Vokalab 농장 쪽 시험에서 봅니다(README 「SODA 캐기」). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
let fails = 0, n = 0;
function ok(c, msg) { n++; if (!c) { fails++; console.log('FAIL ' + msg); } else console.log('ok   ' + msg); }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), msg + (JSON.stringify(a) === JSON.stringify(b) ? '' : '\n       got  ' + JSON.stringify(a) + '\n       want ' + JSON.stringify(b))); }

function makeEnv(seed, nowMs, withSync) {
  const store = new Map(Object.entries(seed || {}).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  let clock = nowMs;
  const reads = [];
  const localStorage = {
    getItem: k => { reads.push(k); return store.has(k) ? store.get(k) : null; }, setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); },
    key: i => Array.from(store.keys())[i] ?? null, get length() { return store.size; }
  };
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(clock); }
    static now() { return clock; }
  }
  const quiet = [];
  const win = { localStorage };
  if (withSync) win.SodaSync = { _get: k => { quiet.push(k); return store.has(k) ? store.get(k) : null; } };
  const ctx = vm.createContext({ window: win, Date: FakeDate, console, Math, JSON, Object, Array, Number, String });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/lern/mine.js'), 'utf8'), ctx, { filename: 'mine.js' });
  return { M: win.SodaMine, store, reads, quiet, setNow: t => { clock = t; } };
}
function two(x) { return (x < 10 ? '0' : '') + x; }
/* track.js 와 같은 모양으로 5분 칸 넣기: when = 그날의 Date, slots = { 자료: [칸] } */
function act(store, when, slots) {
  const mk = 'soda-act:' + when.getFullYear() + '-' + two(when.getMonth() + 1), dd = two(when.getDate());
  const o = store.has(mk) ? JSON.parse(store.get(mk)) : { v: 1, d: {} };
  o.d[dd] = Object.assign(o.d[dd] || {}, slots);
  store.set(mk, JSON.stringify(o));
}
function farm(lv, cl, extra) { return Object.assign({ v: 1, lv: lv, c: 1, m: 1, an: {}, cl: cl || {}, bank: { e: {}, s: {} }, inv: {}, own: {} }, extra || {}); }
const T0 = new Date(2026, 11, 20, 15, 0, 0).getTime();    /* 2026-12-20 15:00 (이 기기의 시각) */
const today = new Date(T0);
const range = k => Array.from({ length: k }, (_, i) => i);

/* ── 날짜: 농장 dnum 과 track.js 날짜가 같은 날 ── */
{
  const { M } = makeEnv({}, T0);
  const farmDnum = ts => { const d = new Date(ts); return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86400000); };
  eq(M.dnum(T0), farmDnum(T0), '날 번호가 농장의 dnum 과 같음');
  eq(M.dnum(new Date(2026, 11, 20, 0, 0, 1).getTime()), M.dnum(new Date(2026, 11, 20, 23, 59, 59).getTime()), '자정 직후와 자정 직전은 같은 날');
  eq(M.dnum(new Date(2026, 11, 21, 0, 0, 1).getTime()), M.dnum(T0) + 1, '자정이 지나면 다음 날');
  const T = M.dnum(T0);
  eq([M.dayLabel(T, T), M.dayLabel(T - 1, T), M.dayLabel(T - 2, T)], ['오늘', '어제', '12월 18일(금)'], '날 이름: 오늘 · 어제 · 날짜(요일)');
}

/* ── 광석 수: 학습 앱의 5분 칸, 같은 칸은 한 번, Vokalab 빼기, 하루 24개 ── */
{
  const { M, store } = makeEnv({}, T0);
  act(store, today, { syntalab: [100, 101, 102], lese: [102, 103], vokalab: [104, 105, 106], hoer: ['107', 9999, -1, 1.5, 107] });
  const T = M.dnum(T0), s = M.slotsOf(T);
  eq(s.n, 5, '같은 5분 칸은 한 번, Vokalab 과 잘못된 칸은 세지 않음(100·101·102·103·107)');
  eq(s.apps, { syntalab: 3, lese: 2, hoer: 1 }, '자료마다 칸 수(Vokalab 빼고)');
  act(store, new Date(2026, 11, 19, 12), { fehler: range(30) });
  const st = M.state(T0);
  eq(st.days.map(x => x.ore), [0, 0, 0, 0, 0, 24, 5], '하루 광석은 24개까지(어제 30칸 → 24개)');
  eq([st.days[5].raw, st.days[5].min], [30, 150], '공부한 시간은 줄이지 않고 그대로(30칸 = 150분)');
  eq(st.left, 29, '남은 광석 = 24 + 5');
  eq(st.list.length, 29, '캘 광석 목록의 길이');
  eq(st.list[0].d, T - 1, '캐는 차례는 오래된 날부터');
  eq(st.leftSoda, st.list.reduce((a, o) => a + o.y, 0), '남은 SODA = 남은 광석 값의 합');
  eq(st.farm, false, '농장이 없으면 farm 은 false');
}

/* ── 7일: 그날을 포함해 7일 동안만 ── */
{
  const { M, store } = makeEnv({}, T0);
  act(store, new Date(2026, 11, 13, 12), { lese: [1, 2, 3] });       /* 7일 전 */
  act(store, new Date(2026, 11, 14, 12), { lese: [1, 2] });          /* 6일 전 */
  const st = M.state(T0);
  eq(st.days.length, 7, '7일을 봄');
  eq(st.days[0].d, M.dnum(T0) - 6, '가장 오래된 날은 6일 전');
  eq(st.left, 2, '7일 전 광석은 캘 수 없음');
}

/* ── 달이 바뀌는 날: 지난달 칸 읽기 ── */
{
  const T1 = new Date(2027, 0, 2, 9).getTime();
  const { M, store } = makeEnv({}, T1);
  act(store, new Date(2026, 11, 31, 20), { satz: [240, 241] });
  act(store, new Date(2027, 0, 1, 10), { lese: [120] });
  const st = M.state(T1);
  eq(st.days.map(x => x.ore), [0, 0, 0, 0, 2, 1, 0], '12월 31일과 1월 1일 칸을 각 달의 기록에서 읽음');
}

/* ── 광석 값: 날짜와 순서로 정해짐, 큰 광석은 여섯 개 중 하나꼴 ── */
{
  const { M } = makeEnv({}, T0);
  let big = 0, all = 0, same = true;
  for (let d = 20000; d < 20400; d++) for (let i = 0; i < 24; i++) { all++; if (M.isBig(d, i)) big++; if (M.val(d, i) !== M.val(d, i)) same = false; }
  ok(same, '같은 날·순서의 광석 값은 늘 같음');
  ok(Math.abs(big / all - 1 / 6) < 0.01, '큰 광석 비율 ' + (big / all).toFixed(4) + ' ≈ 1/6');
  ok([2, 5].every(v => range(24).some(i => M.val(20442, i) === v)), '하루 24개 안에 보통 광석과 큰 광석이 함께 나옴(예: 2026-12-20)');
  let inv = true;
  for (let d = 20430; d < 20450; d++) for (let k = 0; k <= 24; k++) if (M.minedOf(d, M.sum(d, k)) !== k) inv = false;
  ok(inv, '캔 기록(SODA 합)으로 캔 광석 수를 되찾음');
  eq(M.minedOf(20442, 0), 0, '캔 기록이 없으면 0개');
}

/* ── 캔 기록: 농장 기록의 cl.m<날>, 농장이 여럿이면 날마다 가장 큰 값 ── */
{
  const T = Math.round(new Date(2026, 11, 20).getTime() / 86400000);
  const { M, store } = makeEnv({}, T0);
  act(store, today, { lese: range(10) });
  act(store, new Date(2026, 11, 19, 12), { hoer: range(4) });
  const s3 = M.sum(T, 3), s5 = M.sum(T, 5), y4 = M.sum(T - 1, 4);
  store.set('voka-all-farm', JSON.stringify(farm('a12', { g20441: 30, ['m' + T]: s3, w1: 50 })));
  store.set('voka-b1n-farm', JSON.stringify(farm('b1', { ['m' + T]: s5, ['m' + (T - 1)]: y4 })));
  store.set('voka-ex-a12-farm', JSON.stringify(farm('a12', { ['m' + T]: 999 })));   /* 농장 열쇠 모양이 아님 */
  store.set('voka-c1n-farm', '{"v":1,"lv":"zz","cl":{"m20442":999}}');            /* 농장이 아닌 레벨 */
  eq(M.claims(), { [T - 1]: y4, [T]: s5 }, '날마다 가장 큰 캔 기록(다른 열쇠·레벨은 읽지 않음)');
  const st = M.state(T0);
  eq([st.days[5].mined, st.days[5].left, st.days[6].mined, st.days[6].left], [4, 0, 5, 5], '캔 광석 수와 남은 광석');
  eq(st.list.map(o => o.i), [5, 6, 7, 8, 9], '남은 광석은 그날 6번째부터');
  eq(st.farm, true, '켜 둔 농장이 있으면 farm 은 true');
  eq(st.farms, 2, '농장 수(올바른 농장만)');
}

/* ── 공부한 칸이 줄어도(다른 기기 기록과 합치다 잃음) 남은 광석은 0 아래로 가지 않음 ── */
{
  const T = Math.round(new Date(2026, 11, 20).getTime() / 86400000);
  const { M, store } = makeEnv({}, T0);
  act(store, today, { lese: [1, 2] });
  store.set('voka-all-farm', JSON.stringify(farm('a12', { ['m' + T]: M.sum(T, 6) })));
  const st = M.state(T0);
  eq([st.today.ore, st.today.mined, st.today.left, st.left], [2, 2, 0, 0], '캔 수가 광석보다 많으면 남은 광석 0');
}

/* ── 꺼 둔 농장만 있으면 farm 은 false ── */
{
  const { M, store } = makeEnv({}, T0);
  store.set('voka-all-farm', JSON.stringify(farm('a12', {}, { off: [1, 5] })));
  eq(M.state(T0).farm, false, '모든 농장을 꺼 두면 farm 은 false');
  store.set('voka-b2n-farm', JSON.stringify(farm('b2', {}, { off: [0, 9] })));
  eq(M.state(T0).farm, true, '다시 켠 농장이 있으면 true');
}

/* ── 표현 카드로 합친 카드 앱 다섯 개: 예전 id 로 적힌 칸도 한 자료로 ── */
{
  const { M, store } = makeEnv({}, T0), T = M.dnum(T0);
  act(store, today, { nvv: [1, 2], vmp: [2, 3], ausdruecke: [3, 4], lese: [4] });
  const s = M.slotsOf(T);
  eq([s.n, s.apps], [4, { ausdruecke: 4, lese: 1 }], '예전 카드 앱의 칸을 표현 카드로 모음(같은 5분 칸은 한 번)');
  eq(M.name('ausdruecke'), 'Ausdrücke', '표현 카드의 이름');
}

/* ── 학습 포탈 sync.js 가 있는 페이지: 지켜보지 않는 읽기(SodaSync._get) ── */
{
  const { M, store, reads, quiet } = makeEnv({}, T0, true);
  act(store, today, { lese: [1] });
  M.state(T0);
  ok(quiet.some(k => /^soda-act:/.test(k)), 'soda-act 를 SodaSync._get 으로 읽음');
  ok(!reads.some(k => /^soda-act:/.test(k)), 'localStorage.getItem 으로는 읽지 않음(페이지가 다시 불러와지지 않게)');
  eq(M.name('lese'), 'Lesetraining', '자료 이름');
  eq(M.name('xyz'), 'xyz', '모르는 자료는 id 그대로');
}

console.log('\n' + (n - fails) + ' / ' + n + ' 통과' + (fails ? ' · 실패 ' + fails : ''));
process.exit(fails ? 1 : 0);
