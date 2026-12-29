/* SODA Lehrwerk · Mein Lernen 공통 모듈 시험 — node tools/lern-test/core.test.js
   assets/lern/core.js(복습 일정 · 내 단어 · 이어서 하기 · 오늘의 추천), assets/lern/rec-lib.js(학습 기록 요약), assets/lern/track.js 와 맞물리는 셈을
   브라우저 없이 봅니다. 화면은 따로 실제 브라우저에서 확인합니다(README 「Mein Lernen」). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const DAY = 86400000;
let fails = 0, n = 0;
function ok(c, msg) { n++; if (!c) { fails++; console.log('FAIL ' + msg); } else console.log('ok   ' + msg); }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), msg + (JSON.stringify(a) === JSON.stringify(b) ? '' : '\n       got  ' + JSON.stringify(a) + '\n       want ' + JSON.stringify(b))); }

/* 브라우저 흉내: localStorage 와 고칠 수 있는 시계 */
function makeEnv(seed, nowMs) {
  const store = new Map(Object.entries(seed || {}).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  let clock = nowMs;
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: k => { store.delete(k); },
    key: i => Array.from(store.keys())[i] ?? null, get length() { return store.size; }
  };
  class FakeDate extends Date {
    constructor(...a) { if (a.length) super(...a); else super(clock); }
    static now() { return clock; }
  }
  const win = { localStorage, document: { currentScript: { getAttribute: () => null } } };
  const ctx = vm.createContext({ window: win, globalThis: win, Date: FakeDate, console });
  ['assets/lern/rec-lib.js', 'assets/lern/core.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }));
  return { L: win.SodaLern, R: win.SodaRec, store, get: k => (store.has(k) ? JSON.parse(store.get(k)) : null), setNow: t => { clock = t; }, now: () => clock };
}
const T0 = new Date(2026, 11, 18, 10, 0, 0).getTime();    /* 2026-12-18 10:00 (이 기기의 시각) */

/* ── 날짜 ── */
{
  const { L } = makeEnv({}, T0);
  eq(L.today(), L.dnum(T0), '오늘의 날 번호');
  eq(L.dnum(new Date(2026, 11, 18, 0, 0, 5).getTime()), L.dnum(new Date(2026, 11, 18, 23, 59, 50).getTime()), '같은 날의 자정 직후와 자정 직전은 같은 날');
  eq(L.dnum(new Date(2026, 11, 19, 0, 0, 5).getTime()), L.today() + 1, '자정이 지나면 다음 날');
  eq([L.ago(T0), L.ago(T0 - DAY), L.ago(T0 - 3 * DAY), L.inDays(L.today()), L.inDays(L.today() + 1), L.inDays(L.today() + 3)], ['오늘', '어제', '3일 전', '오늘', '내일', '3일 뒤'], '오늘 · 어제 · n일 전 · 내일');
}

/* ── 복습 일정: 틀린 날 → 1일 → 3일 → 7일, 틀리면 처음부터 ── */
{
  const E = makeEnv({}, T0), L = E.L, T = L.today();
  const o = L.q.load();
  ok(L.q.put(o, 'fk:1', T0 - DAY), '어제 틀린 문장을 넣음');
  ok(!L.q.put(o, 'fk:1', T0 - 2 * DAY), '더 오래된 틀림은 다시 넣지 않음');
  L.q.put(o, 'fk:2', T0);
  L.q.save(o);
  eq(L.q.due().list.map(x => x.key), ['fk:1'], '어제 틀린 것은 오늘, 오늘 틀린 것은 내일');
  eq(L.q.upcoming(null, 7), [{ day: T + 1, n: 1 }], '다가오는 복습: 내일 1개');
  let e = L.q.answer('fk:1', true);
  eq([e[0], e[1]], [1, T + 3], '맞히면 2단계, 3일 뒤');
  E.setNow(T0 + 3 * DAY);
  e = E.L.q.answer('fk:1', true);
  eq([e[0], e[1]], [2, T + 3 + 7], '또 맞히면 3단계, 7일 뒤');
  E.setNow(T0 + 10 * DAY);
  e = E.L.q.answer('fk:1', true);
  eq(e[0], 3, '세 번 맞히면 익힘');
  eq(E.L.q.due().list.map(x => x.key), ['fk:2'], '익힌 것은 더 나오지 않음(밀린 것은 계속 나옴)');
  e = E.L.q.answer('fk:2', false);
  eq([e[0], e[1]], [0, T + 11], '틀리면 1단계로, 내일 다시');
  eq(E.L.q.counts(), { wait: 1, done: 1, stage: [1, 0, 0] }, '단계별 수');
}

/* ── 다른 앱의 기록에서 틀린 것 찾기: 읽기만 하고, 맞힌 것 · 지운 것은 넣지 않음 ── */
{
  const seed = {
    'soda-fehler:v1': { v: 1, it: { a1: [1, 0, 0, T0 - DAY], a2: [2, 2, 2, T0 - DAY], a3: [3, 1, 1, T0 - 2 * DAY] }, log: [] },
    'soda-formen:v1': { v: 1, d: { art: { n: 5, c: 3, cells: { 'm|N': [3, 1, 2], 'f|A': [2, 2, 0] } } }, log: [{ t: T0 - DAY, d: 'art', m: 'p', n: 5, s: 3, sec: 60 }] },
    'soda-diktat-v1': { sets: {}, prog: {}, rev: { s1: { lv: 'A2', ts: T0 - DAY } }, hist: [] },
    'soda-nuance:gehen': { a: { s: 4, t: 6, w: [1, 4], d: T0 - DAY }, sent: 1 },
    'soda-woerter:v1': { v: 1, n: 2, w: { 1: { de: 'die Abrechnung, -en', ko: '정산', t: T0 - DAY } }, imp: {} },
    'soda-satz:v1': { v: 1, it: { 'dk01.datakk': [2, 1, 0, T0 - DAY], 'dk02.datakk': [1, 1, 1, T0 - DAY], 'km02.angabe': [0, 0, 0, 0], x: 'kaputt' }, log: [] }
  };
  const E = makeEnv(seed, T0), L = E.L, before = JSON.stringify(Array.from(E.store.entries()));
  const o = L.q.load(), changed = L.q.scan(o);
  eq(Object.keys(o.q).sort(), ['dk:s1', 'fk:a1', 'fk:a3', 'ft:art|m|N', 'mw:1', 'nu:gehen:a:1', 'nu:gehen:a:4', 'sw:dk01.datakk'], '틀린 항목만 일정에 들어감(문장 강화는 마지막 결과가 틀림인 문장)');
  ok(changed === 8, '바뀐 수 8');
  eq(JSON.stringify(Array.from(E.store.entries())), before, 'scan 은 아무것도 저장하지 않음(다른 앱의 기록도 그대로)');
  eq(L.q.due(o).n, 8, '모두 어제 틀린 것이라 오늘 복습');
  eq(L.q.scan(o), 0, '다시 살펴도 새로 넣는 것 없음');
  eq([L.q.due().n, L.q.dueNow().n], [0, 8], 'dueNow 는 일정에 아직 넣지 않은 새 틀림까지 셈(저장된 일정만 보면 0)');
  eq(JSON.stringify(Array.from(E.store.entries())), before, 'dueNow 도 아무것도 저장하지 않음');
  /* 변화 훈련 칸을 다시 틀리면 새 틀림으로, 그 연습의 기록을 지우면 수만 맞춤 */
  L.q.save(o); L.q.answer('ft:art|m|N', true);
  const f = E.get('soda-formen:v1'); f.d.art.cells['m|N'] = [5, 2, 3]; f.log.push({ t: T0, d: 'art', m: 'p', n: 2, s: 1, sec: 30 }); E.store.set('soda-formen:v1', JSON.stringify(f));
  const o2 = L.q.load(); L.q.scan(o2);
  eq([o2.q['ft:art|m|N'][0], o2.q['ft:art|m|N'][1]], [0, L.today() + 1], '맞힌 뒤 원래 앱에서 다시 틀리면 처음 단계, 내일');
  /* 문장 강화: 복습에서 맞힌 뒤 그 앱에서 다시 틀리면 처음 단계로, 그 앱에서 맞혀도 일정은 그대로 */
  L.q.save(o2); L.q.answer('sw:dk01.datakk', true);
  const sz = E.get('soda-satz:v1'); sz.it['dk01.datakk'] = [3, 1, 0, T0]; sz.it['dk02.datakk'] = [2, 2, 1, T0]; E.store.set('soda-satz:v1', JSON.stringify(sz));
  const o4 = L.q.load(); L.q.scan(o4);
  eq([o4.q['sw:dk01.datakk'][0], o4.q['sw:dk01.datakk'][1], !!o4.q['sw:dk02.datakk']], [0, L.today() + 1, false], '문장 강화: 다시 틀린 문장은 처음 단계 · 내일, 맞힌 문장은 넣지 않음');
  L.q.save(o4); L.q.answer('sw:dk01.datakk', true);
  sz.it['dk01.datakk'] = [4, 2, 1, T0 + 60000]; E.store.set('soda-satz:v1', JSON.stringify(sz));
  const o5 = L.q.load(); L.q.scan(o5);
  eq(o5.q['sw:dk01.datakk'][0], 1, '문장 강화에서 맞혀도 복습 단계는 그대로');
  /* 내 단어를 지우면 일정에서도 빠짐 */
  L.mw.removeDe('die Abrechnung, -en');
  const o3 = L.q.load(); L.q.scan(o3);
  ok(!o3.q['mw:1'], '지운 단어는 복습 일정에서 빠짐');
}

/* ── 과정 과제(수강생 챕터의 문법 · 어휘에서 처음에 틀린 문항) ── */
{
  const mc = w => ({ k: 'mc', s: '문법', q: 'Ich ___ hier.', o: ['bin', 'ist', 'sind', 'seid'], a: 0, w });
  const E = makeEnv({
    'soda-kurs-w:a2-05': { v: 1, it: { g3: mc(T0 - DAY), g9: { k: 'gap', s: '문법', q: '___ du?', a: ['Kommst'], w: T0 }, 'x-1': mc(T0 - DAY) } },
    'soda-kurs-w:b1-17': { v: 1, it: { w2: mc(T0 - 20 * DAY) } },
    'soda-kurs-w:quatsch': { v: 1, it: { g1: mc(T0) } }, 'soda-kurs-w:c1-01': 'kaputt'
  }, T0), L = E.L, T = L.today(), before = JSON.stringify(Array.from(E.store.entries())), o = L.q.load();
  eq(L.q.scan(o), 3, '과정 과제: 틀린 문항 3개(이름이 맞지 않는 값은 넘어감)');
  eq(Object.keys(o.q).sort(), ['ku:a2-05:g3', 'ku:a2-05:g9', 'ku:b1-17:w2'], '과정 과제의 열쇠');
  eq([o.q['ku:a2-05:g3'][1], o.q['ku:a2-05:g9'][1]], [T, T + 1], '어제 틀린 것은 오늘, 오늘 틀린 것은 내일');
  eq(L.q.scan(o), 0, '과정 과제: 다시 살펴도 그대로');
  eq(JSON.stringify(Array.from(E.store.entries())), before, '과정 과제: 챕터가 적은 값은 고치지 않음');
  L.q.save(o); L.q.answer('ku:a2-05:g3', true);
  const k = E.get('soda-kurs-w:a2-05'); k.it.g3.w = T0 + 1000; E.store.set('soda-kurs-w:a2-05', JSON.stringify(k));
  const o2 = L.q.load(); L.q.scan(o2);
  eq([o2.q['ku:a2-05:g3'][0], o2.q['ku:a2-05:g3'][1]], [0, T + 1], '지난 과 복습에서 다시 틀리면 처음 단계');
  ok(E.R.appOf('soda-kurs-w:a2-05') === '', '틀린 문항 값은 학습 기록으로 세지 않음');
}

/* ── 내 단어 ── */
{
  const E = makeEnv({}, T0), L = E.L;
  const a = L.mw.add({ de: '  der  Termin, -e ', ko: '약속', ex: 'Ich habe einen Termin.', exko: '약속이 있어요.', src: 'suche', ref: 'Vokalab A1·A2', url: 'vokalab/' });
  ok(a.added && a.id === '1', '담기');
  eq(L.mw.add({ de: 'Der Termin, -e', ko: '다른 뜻' }), { id: '1', added: false }, '같은 말(대소문자 · 빈칸만 다름)은 다시 담지 않음');
  ok(L.mw.has('der termin, -e') && !L.mw.has('der Termin'), '담겼는지 보기');
  eq(L.mw.add({ de: '', ko: 'x' }), null, '독일어가 비면 담지 않음');
  const w = L.mw.list()[0];
  eq([w.de, w.ko, w.ex, w.src, w.stage, w.due], ['der Termin, -e', '약속', 'Ich habe einen Termin.', 'suche', 0, L.today() + 1], '목록: 담은 다음 날부터 복습');
  ok(L.mw.update('1', { ko: '약속, 일정' }) && L.mw.list()[0].ko === '약속, 일정', '뜻 고치기');
  ok(L.mw.removeDe('der Termin, -e') && !L.mw.list().length, '빼기');
  eq(L.mw.add({ de: 'schlendern', ko: '느긋하게 걷다' }).id, '2', '지운 번호는 다시 쓰지 않음');
}

/* ── 이어서 하기 ── */
{
  const seed = {
    'sda-lehrwerk-grammatik-v1': { v: 1, ls: { '20': { p: 0.6, seen: true, t: T0 - 5 * DAY } }, last: '20' },
    'soda-lese-log': [{ id: 'b1-07', level: 'B1', no: 7, title: 'Carsharing: Fragen und Antworten', ts: new Date(T0 - DAY).toISOString(), right: 5, total: 7 }],
    'soda-formen:v1': { v: 1, d: {}, log: [{ t: T0 - 2 * DAY, d: 'perf', m: 'p', n: 20, s: 15, sec: 300 }] },
    'voka-heute': { v: 1, id: 'b1', label: 'B1', x: 0, q: 30, n: 12, r: 9, t: T0 - 3600000 },
    'soda-act:last': { v: 1, a: { fehler: [T0 - 600000, 'fehlerklinik/#/t/wo', '어순 · SODA FEHLERKLINIK'], lese: [T0 - DAY + 60000, 'lesetraining/#/b1/07/aufgaben', 'Carsharing: Fragen und Antworten · B1 · SODA LESETRAINING'], wdh: [T0 - 1000, 'wiederholung/', '오늘 복습'] } }
  };
  const { L } = makeEnv(seed, T0), r = L.resume();
  eq(r.map(x => x.id), ['fehler', 'vokalab', 'lese', 'formen', 'syntalab'], '최근 것부터, 자료마다 하나(오늘 복습 같은 화면은 뺌)');
  eq([r[0].url, r[0].title], ['fehlerklinik/#/t/wo', '어순'], '학습 시각 칸의 주소와 제목(앱 이름은 뗌)');
  eq(r[2].url, 'lesetraining/#/b1/07/aufgaben', '같은 자료는 더 자세한 주소(학습 시각 칸) 쪽');
  eq([r[3].url, r[4].url], ['formentrainer/#/d/perf', 'grammatik/#/L20'], '앱 기록만 있을 때의 주소');
  eq(L.vokaToday(), { id: 'b1', label: 'B1', exam: false, quota: 30, n: 12, due: 9, fresh: true, t: T0 - 3600000 }, 'Vokalab 오늘');
  const E2 = makeEnv({ 'voka-heute': seed['voka-heute'] }, T0 + DAY);
  eq([E2.L.vokaToday().fresh, E2.L.vokaToday().n, E2.L.vokaToday().due], [false, 0, null], '어제 적은 값이면 오늘 수는 0, 목표만 남김');
  eq(makeEnv({}, T0).L.resume(), [], '기록이 없으면 빈 목록');
  /* 화면 제목(링크 이름) → 이어서 하기에 쓰는 글. 앞의 넷은 2026.12.24 전에 적힌 제목 */
  const T = (id, title) => makeEnv({ 'soda-act:last': { v: 1, a: { [id]: [T0 - 1000, '', title] } } }, T0).L.resume()[0].title;
  eq(['A2 · SODA SCHREIBTRAINING', 'Eine Einladung · A2 · SODA SCHREIBTRAINING', 'Lektion 05 · 현재형 동사변화와 명령형', 'VOKA B1 3주차 단어장 — Interactive'].map(x => T('schreib', x)),
    ['A2', 'Eine Einladung · A2', 'Lektion 05 · 현재형 동사변화와 명령형', 'VOKA B1 3주차 단어장'], '예전 형식의 제목');
  eq([T('schreib', '독일어 쓰기 훈련 | SODA Schreibtraining A1–C1'), T('schreib', '독일어 쓰기 훈련 | SODA Schreibtraining A2'), T('schreib', '03 Eine Einladung | SODA Schreibtraining A2')],
    ['', 'A2', '03 Eine Einladung · A2'], '링크 이름: 표지는 빈 글, 레벨 목록은 레벨, 챕터는 제목 · 레벨');
  eq([T('sprechtraining', '독일어 말하기 훈련 | SODA Sprechtraining MZ'), T('vokalab', '3주차 단어장 | SODA Vokalab A1·A2'), T('vokalab', '독일어 단어장 | SODA Vokalab Business'), T('nuance', 'sagen | SODA Nuancentraining')],
    ['MZ', '3주차 단어장 · A1·A2', '', 'sagen'], '링크 이름: 레벨이 아닌 묶음');
  eq([T('aussprache', '독일어 발음 훈련 | SODA Aussprachetraining'), T('aussprache', 'ü 따라 말하기 | SODA Aussprachetraining')], ['', 'ü 따라 말하기'], '링크 이름: 발음 훈련');
  eq(makeEnv({ 'soda-aussprache-v1': { v: 1, u: {}, log: [{ t: T0 - DAY, u: 'ue', k: 'h', n: 10, s: 8, sec: 60 }, { t: T0 - 5000, u: 'sch', k: 'w', n: 4, s: 80, sec: 60 }] } }, T0).L.resume().map(p => [p.id, p.url]), [['aussprache', 'aussprachetraining/#/sch']], '발음 훈련: 마지막으로 연습한 소리');
  eq([T('syntalab', '독일어 문법 교재 | SODA Syntalab A1–C1'), T('uebungen', '독일어 문법 연습 | SODA Grammatikübungen A1–C1'), T('basis', '성인 독일어 교재 | SODA Basis A1–B1'), T('basis', 'Lektion 1 Guten Tag! · 인사와 소개 | SODA Basis A1.1')],
    ['', '', '', 'Lektion 1 Guten Tag! · 인사와 소개'], '링크 이름: 교재');
}

/* ── 오늘의 추천 훈련 ── */
{
  const E = makeEnv({}, T0), L = E.L, p = L.pickTraining();
  ok(!p.known && !p.done && L.APP[p.id] && L.AREA[p.area], '기록이 없어도 하나를 권함: ' + p.id);
  eq(makeEnv({}, T0).L.pickTraining().id, p.id, '같은 날에는 같은 추천');
  const d = new Date(T0), mk = 'soda-act:' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  const day = dd => String(new Date(T0 - dd * DAY).getDate()).padStart(2, '0');
  /* 지난 2주: 읽기 60분, 듣기 30분, 문법 20분, 말하기 10분, 쓰기 0분 → 쓰기를 권함 */
  const act = { v: 1, d: {} };
  act.d[day(1)] = { lese: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], hoer: [20, 21, 22, 23, 24, 25] };
  act.d[day(2)] = { fehler: [1, 2, 3, 4], sprechtraining: [5, 6] };
  const E2 = makeEnv({ [mk]: act, 'soda-lern:set': { lv: 'B1' } }, T0), p2 = E2.L.pickTraining();
  eq([p2.area, p2.id, p2.known, p2.done, p2.lv], ['sc', 'schreib', true, false, 'B1'], '가장 적게 한 영역(쓰기)');
  act.d[day(0)] = { schreib: [100] };
  const p3 = makeEnv({ [mk]: act, 'soda-lern:set': { lv: 'B1' } }, T0).L.pickTraining();
  eq([p3.area, p3.done], ['sc', true], '오늘 그 영역을 하면 같은 추천에 마침 표시');
  eq(E2.L.areasLite(14).le, [60, 0], '영역별 분: 지난 2주 · 오늘');
  eq(E2.L.level(), 'B1', '고른 레벨');
  E2.L.setLevel(''); eq(E2.L.level(), '', '레벨을 지우면 기록으로(기록이 없으면 빈 값)');
}

/* ── 학습 기록 요약(나의 학습) ── */
{
  const d = new Date(T0), mk = 'soda-act:' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  const seed = {
    'soda-fehler:v1': { v: 1, it: { a1: [1, 0, 0, T0 - 3600000] }, log: [{ t: T0 - 3600000, m: 'p', ty: 'wo', n: 20, s: 14, sec: 540 }] },
    'soda-wdh:v1': { v: 1, q: { 'fk:1': [3, 0, T0 - 20 * DAY], 'mw:1': [1, 0, T0 - 3 * DAY], 'sw:dk01.datakk': [0, 0, T0 - DAY] }, s: {}, log: [{ t: T0 - 1800000, n: 8, s: 7, sec: 180 }] },
    'soda-woerter:v1': { v: 1, n: 3, w: { 1: { de: 'a', ko: 'b', src: 'lese', t: T0 - 2 * DAY }, 2: { de: 'c', ko: 'd', src: 'suche', t: T0 - 2 * DAY } }, imp: {} },
    'soda-lern:set': { lv: 'B1' }, 'voka-heute': { v: 1, id: 'b1', q: 30, n: 1, r: 0, t: T0 },
    [mk]: { v: 1, d: { [dd]: { fehler: [118, 119, 120], praepositionen: [100] } } },
    'soda-act:last': { v: 1, a: {} }
  };
  const { L, R } = makeEnv(seed, T0), S = L.summary(true), by = {};
  S.apps.forEach(a => { by[a.id] = a; });
  eq(Object.keys(by).sort(), ['fehler', 'praepositionen', 'wdh', 'woerter'], '설정 · 학습 시각 칸 · voka-heute 는 자료로 세지 않음');
  eq(by.wdh.amount, '복습 항목 3개 · 익힘 1개', '오늘 복습 요약');
  ok(by.wdh.items.indexOf('문장 강화 · 1개 · 익힘 0개') >= 0, '오늘 복습 요약: 문장 강화 항목을 이름으로 셈');
  eq(by.woerter.amount, '담은 단어 2개', '내 단어 요약(낱말은 싣지 않음)');
  ok(!JSON.stringify(S).includes('"de"') && !/\ba\b.*\bc\b/.test(by.woerter.items.join(' ')), '요약에 담은 낱말이 들어가지 않음');
  eq([by.fehler.area, by.fehler.url, by.wdh.area, by.woerter.area], ['gr', 'fehlerklinik/', 'rv', 'wo'], '자료의 영역과 주소');
  const today = S.days.find(x => x.day === L.today());
  eq(today.apps.find(x => x.id === 'fehler').mins, 15, '학습 시간: 풀이 기록(9분)과 5분 칸(15분) 가운데 큰 쪽');
  eq(L.areas(30, S).gr.mins, 15, '영역별 분');
  eq([S.d30 >= 1, R.dur(75)], [true, '1시간 15분'], '최근 30일 · 시간 적기');
  ok(R.appOf('soda-act:2026-12') === '' && R.appOf('soda-lern:set') === '' && R.appOf('voka-heute') === '' && R.appOf('soda-wdh:v1') === 'wdh', '키 → 자료');
}

/* ── 문장 강화(Satzwerkstatt): 자료 목록 · 이어서 하기 · 학습 기록 요약 ── */
{
  const seed = {
    'soda-satz:v1': { v: 1, it: { 'dk01.datakk': [1, 1, 1, T0 - 2 * 3600000], 'dk02.datakk': [1, 0, 0, T0 - 2 * 3600000] }, log: [{ t: T0 - 2 * 3600000, m: 'p', k: 'datakk', n: 2, s: 1, sec: 120 }] },
    'soda-satz:set': { lv: ['A2'], tab: 'mu' }
  };
  const { L, R } = makeEnv(seed, T0), r = L.resume(), S = L.summary(true), a = S.apps.find(x => x.id === 'satz');
  eq([L.APP.satz.url, L.APP.satz.ko, L.APP.satz.area], ['satzwerkstatt/', '문장 강화', 'gr'], '자료 목록에 문장 강화');
  eq(r.map(x => [x.id, x.url]), [['satz', 'satzwerkstatt/#/s/datakk']], '이어서 하기: 마지막으로 푼 문형');
  eq([a.amount, a.area, a.url], ['푼 문장 2개 · 맞힌 문장 1개 · 정답률 50%', 'gr', 'satzwerkstatt/'], '문장 강화 요약');
  ok(R.appOf('soda-satz:v1') === 'satz' && R.appOf('soda-satz:set') === '', '키 → 자료(화면 설정은 세지 않음)');
  const E2 = makeEnv({ 'soda-satz:v1': { v: 1, it: {}, log: [{ t: T0 - 3600000, m: 'm', k: '', n: 10, s: 8, sec: 300 }] } }, T0);
  eq(E2.L.resume()[0].url, 'satzwerkstatt/#/liste', '섞어서 푼 회차는 목록으로');
  /* 다시 볼 문형: 1 · 3 · 7일 일정(sch)과, 일정이 없는 예전 기록 */
  const it4 = (k, t) => Object.fromEntries(['a1', 'a2', 'a3', 'a4'].map(b => [b + '.' + k, [1, 1, 1, t]]));
  const satz = (it, sch) => { const o = { v: 1, it, log: [] }; if (sch) o.sch = sch; return makeEnv({ 'soda-satz:v1': o }, T0).L.satzDue(); };
  const TD = L.today();
  eq(makeEnv({}, T0).L.satzDue(), { due: 0, next: 0 }, '다시 볼 문형: 기록이 없으면 0');
  eq(satz(it4('sub', T0 - 2 * DAY)), { due: 1, next: 0 }, '일정이 없는 예전 기록: 마지막으로 푼 다음 날부터');
  eq(satz(it4('sub', T0 - 3600000)), { due: 0, next: TD + 1 }, '오늘 푼 문형은 내일부터');
  eq(satz({ 'a1.sub': [1, 1, 1, T0 - 5 * DAY], 'a2.sub': [1, 1, 1, T0 - 5 * DAY] }), { due: 0, next: 0 }, '두 문장만 푼 문형은 아직 세지 않음');
  eq(satz(Object.assign(it4('sub', T0 - DAY), it4('adv', T0 - DAY), it4('dat', T0 - DAY), it4('inv', T0 - DAY)), { sub: [0, TD, T0], adv: [1, TD + 2, T0], dat: [3, 0, T0], inv: [2, TD - 4, T0] }), { due: 2, next: TD + 2 }, '일정: 오늘 · 지난 날은 세고, 앞으로 올 날과 익힌 문형은 세지 않음');
}

/* ── 표현 카드(ausdruecke): 2026.12.26에 합친 카드 앱 다섯 개의 기록을 한 자료로. 동사와 전치사 · 명사와 동사는 2026.12.29에 Vokalab으로 옮김 ── */
{
  const TD = Math.floor(Date.UTC(2026, 11, 18) / DAY), seed = {
    'soda-act:2026-12': { v: 1, d: { '17': { nvv: [100, 101], vmp: [101, 102], lese: [100] }, '18': { ausdruecke: [110], redemittel: [110] } } },
    'soda-act:last': { v: 1, a: { nvv: [T0 - DAY, 'nomen-verb-verbindungen/', '명사와 동사 연어 | SODA Nomen-Verb-Verbindungen A1–C2'], vmp: [T0 - DAY - 30000, 'verben-mit-praepositionen/', ''], lese: [T0 - 2 * DAY, 'lesetraining/#/a1/01', ''] } },
    'soda-vmp-leitner-v3': { 'A1|warten auf + Akk.': { b: 1, due: TD }, 'A1|denken an + Akk.': { b: 0, due: TD - 3 } },
    'soda-nvv-leitner-v2': { 'A1|Hunger haben': { b: 2, due: TD + 2 }, bad: 'x' },
    'soda-kuerze-leitner-v1': { 1: { b: 3, due: TD + 5 }, 2: { b: 1, due: TD }, 3: { b: 0, due: TD - 3 }, bad: 'x' }, 'soda-business-leitner-v1': '{broken'
  };
  const { L, R } = makeEnv(seed, T0), S = L.summary(true), a = S.apps.find(x => x.id === 'ausdruecke');
  eq([L.APP.ausdruecke.url, L.APP.ausdruecke.ko, L.APP.ausdruecke.area], ['ausdruecke/', '표현 카드', 'wo'], '자료 목록에 표현 카드');
  eq(L.actRows().map(x => [x[0] - TD, x[1], x[2]]).sort(), [[-1, 'ausdruecke', 3], [-1, 'lese', 1], [0, 'ausdruecke', 1]], '학습 시각: 예전 앱들의 칸을 합치고 같은 5분 칸은 한 번만');
  eq(L.resume().map(x => [x.id, x.url]), [['vokalab', 'vokalab/#nomen'], ['lese', 'lesetraining/#/a1/01']], '이어서 하기: 예전 앱에서 마지막으로 본 묶음으로(명사와 동사는 Vokalab)');
  const at = u => makeEnv({ 'soda-act:last': { v: 1, a: { ausdruecke: [T0, u, '표현 카드 | SODA Ausdrücke A2'] } } }, T0).L.resume().map(x => [x.id, x.url])[0];
  eq([at('ausdruecke/#/verben/A2/1'), at('ausdruecke/#/heute/nomen'), at('ausdruecke/#/msg/1.4/1'), at('ausdruecke/')],
    [['vokalab', 'vokalab/#verben'], ['vokalab', 'vokalab/#nomen'], ['ausdruecke', 'ausdruecke/#/msg/1.4/1'], ['ausdruecke', 'ausdruecke/']], '이어서 하기: 표현 카드에서 옮긴 두 묶음을 보던 자리는 Vokalab으로');
  eq(L.cardsDue(), { due: 2, next: TD + 5 }, '오늘 복습할 카드: 오늘과 지난 날은 세고 앞으로 올 날은 다음 날로. 옮긴 두 묶음은 세지 않음(Vokalab의 오늘 복습이 맡음)');
  eq(makeEnv({}, T0).L.cardsDue(), { due: 0, next: 0 }, '카드 기록이 없으면 0');
  eq([a.amount, a.area, a.url], ['카드 6장 공부 · 익힌 카드 4장 (전체 4,071장)', 'wo', 'ausdruecke/'], '표현 카드 요약: 옮기기 전에 공부한 기록도 함께');
  eq(a.items, ['일상을 위한 MSG · 공부한 카드 3/400장 · 익힌 카드 2장', '동사와 전치사(Vokalab으로 옮기기 전) · 공부한 카드 2/324장 · 익힌 카드 1장', '명사와 동사(Vokalab으로 옮기기 전) · 공부한 카드 1/587장 · 익힌 카드 1장'], '표현 카드의 묶음별 기록');
  eq(['vpa', 'vpb1', 'nvb2', 'nvc', 'b1', 'a12', 'biz'].map(id => makeEnv({ 'voka-heute': { v: 1, id, t: T0 } }, T0).L.guessLevel()), ['A2', 'B1', 'B2', 'C1', 'B1', 'A2', ''], '레벨 짐작: 결합 표현의 단어장도 그 레벨로');
  eq(makeEnv({ 'voka-nvb1-plan': { weeks: [{}] } }, T0).L.guessLevel(), 'B1', '레벨 짐작: 결합 표현의 목표만 있을 때');
  eq(['an|fangen mit + D', 'anfangen  mit + Dat.', 'Warten auf + Akk.'].map(L.mw.norm), ['anfangen mit + d', 'anfangen mit + d', 'warten auf + a'], '내 단어: 분리 표시와 격 표시가 달라도 같은 말로 봄');
  ok(['soda-vmp-leitner-v3', 'soda-nvv-leitner-v2', 'soda-nvv-known-v1', 'soda-redemittel-leitner-v1', 'soda-chunking-known', 'soda-kuerze-leitner-v1', 'soda-muster-leitner-v1', 'soda-mir-leitner-v1', 'soda-genitiv-leitner-v1', 'soda-redewendung-leitner-v1', 'soda-adjektiv-leitner-v1', 'soda-business-leitner-v1'].every(k => R.appOf(k) === 'ausdruecke') && R.appOf('soda-ausdruecke:set') === '', '키 → 자료(화면 설정은 세지 않음)');
}

/* ── 앞으로 날마다 복습할 수(복습 알림이 서버에 보내는 값) ── */
{
  const TD = Math.floor(Date.UTC(2026, 11, 18) / DAY);
  eq(makeEnv({}, T0).L.ahead(4), { d0: TD, r: [0, 0, 0, 0], s: [0, 0, 0, 0], k: [0, 0, 0, 0], v: null }, '날마다 복습할 수: 기록이 없으면 모두 0');
  const E = makeEnv({
    'soda-wdh:v1': { v: 1, q: { 'fk:1': [0, TD - 3, T0 - 4 * DAY], 'fk:2': [1, TD + 2, T0], 'fk:3': [3, TD, T0] }, s: {}, log: [] },
    'soda-fehler:v1': { it: { 9: [1, 0, 0, T0 - 3600000] } },                                     /* 오늘 틀린 문장: 아직 일정에 없어도 내일부터 */
    'soda-satz:v1': { v: 1, it: { 'a1.sub': [1, 1, 1, T0] }, sch: { sub: [0, TD + 1, T0] }, log: [] },
    'soda-kuerze-leitner-v1': { 1: { b: 2, due: TD + 3 }, 2: { b: 0, due: TD } },
    'voka-heute': { v: 1, id: 'all', label: 'A2', q: 20, n: 7, r: 4, t: T0 - 60000 }
  }, T0), a = E.L.ahead(5);
  eq(a, { d0: TD, r: [1, 2, 3, 3, 3], s: [0, 1, 1, 1, 1], k: [1, 1, 1, 2, 2], v: [20, TD, 7, T0 - 60000] }, '그날까지 밀린 것을 더함 · 익힌 문항은 뺌 · 새로 틀린 것도 셈');
  eq([a.r[0], a.s[0], a.k[0]], [E.L.q.dueNow().n, E.L.satzDue().due, E.L.cardsDue().due], '첫날 수는 목차가 보여 주는 수와 같음');
  eq(E.get('soda-wdh:v1').q['fk:9'], undefined, '세기만 하고 저장하지 않음');
}

/* ── Vokalab 쉬는 날(voka-rest): 목차의 단어 줄과 복습 알림이 쓰는 하루 목표 ── */
{
  const TD = Math.floor(Date.UTC(2026, 11, 18) / DAY);                                             /* 12월 18일은 금요일, 그 주는 14–20일 */
  const at = (rest, h) => makeEnv({ 'voka-heute': { v: 1, id: 'a2', label: 'A2', q: 10, g: 70, n: 3, r: 0, t: T0 - 3600000, ...h }, ...(rest ? { 'voka-rest': { v: 1, w: {}, d: {}, ...rest } } : {}) }, T0).L;
  const q = (...a) => { const v = at(...a).vokaToday(); return [v.quota, v.rest === true]; };
  eq(q(null), [10, false], '쉬는 날을 정하지 않으면 주 70개 ÷ 7');
  eq(q({ d: { '2026-12-16': 1, '2026-12-20': 1 } }), [10, false], '그 주에 이틀 쉬어도 하루 목표는 70 ÷ 7');
  eq(q({ d: { '2026-12-13': 1, '2026-12-21': 1 } }), [10, false], '다른 주의 쉬는 날은 상관없음');
  eq(q({ w: { 4: '2026-12-14' } }), [10, true], '매주 금요일을 쉬면 오늘은 쉬는 날');
  eq(q({ w: { 4: '2026-12-14' }, d: { '2026-12-18': 0 } }), [10, false], '이번 금요일만 공부하는 날로 바꿈');
  eq(q({ w: { 4: '2026-12-21' } }), [10, false], '쉬기 시작한 날 전에는 쉬는 날이 아님');
  eq(q({ d: Object.fromEntries([14, 15, 16, 17, 18, 19, 20].map(x => ['2026-12-' + x, 1])) }), [10, true], '한 주를 모두 쉬는 주');
  eq(q({ d: { '2026-12-16': 1 } }, { g: undefined }), [10, false], '주 목표(g)가 없는 예전 값은 적힌 하루 목표 그대로');
  eq(q({ d: { '2026-12-16': 1 } }, { q: 12 }), [10, false], '2026.12.28 저녁에 공부하는 날 수로 나누어 적은 값(q)은 쓰지 않음');
  eq(at({ w: { 6: '2026-12-14' }, d: { '2026-12-21': 1 } }).ahead(5).q, [TD, 10, 10, 0, 0, 10], '앞으로의 하루 목표: 쉬는 날은 0, 그 밖의 날은 같음');
  ok(!('q' in at(null).ahead(5)) && !('q' in at({ d: { '2026-12-01': 1 } }).ahead(5)), '쉬는 날이 없으면 보내지 않음');
}

console.log('\n' + (fails ? fails + '개 실패 / ' : '') + n + '개 ' + (fails ? '가운데' : '통과'));
process.exit(fails ? 1 : 0);
