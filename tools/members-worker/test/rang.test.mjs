// 회원 서버(soda-members)의 단어 암기 랭킹(GET /rang) 시험
// 사용: node rang.test.mjs ../worker.js   (Node 22.5 이상, node:sqlite 사용)
import assert from 'node:assert/strict';
import { makeD1 } from './d1.mjs';

const W = process.argv[2];
let iso = 0;
const load = async () => (await import(W + '?r=' + (++iso))).default; // 부를 때마다 새 Worker(들고 있는 결과가 없음)
const ORIGIN = 'https://sophiadeutschakademie.github.io';
const DAY = 86400000, MIN = 60000, realNow = Date.now;
let NOW = Date.UTC(2026, 11, 26, 3, 0); // 2026-12-26 12:00 한국 시간
Date.now = () => NOW;

let pass = 0;
async function t(name, fn) { try { await fn(); pass++; console.log('  ok  ' + name); } catch (e) { console.log('FAIL  ' + name + '\n      ' + (e && e.stack || e)); process.exitCode = 1; } }
async function get(w, env, path = '/rang', origin = ORIGIN) {
  const r = await w.fetch(new Request('https://soda-members.example' + path, { headers: origin ? { Origin: origin } : {} }), env);
  return { st: r.status, j: await r.json(), h: r.headers };
}

/* 학습 포탈 저장 서버의 표(이 서버는 만들지 않음) */
function syncDb() {
  const d = makeD1();
  d._db.exec('CREATE TABLE rec (sid TEXT NOT NULL, app TEXT NOT NULL, k TEXT NOT NULL, v TEXT, t INTEGER NOT NULL, r INTEGER NOT NULL, up INTEGER NOT NULL, PRIMARY KEY (sid, app, k))');
  return d;
}
const post = async (w, env, path, body) => (await w.fetch(new Request('https://soda-members.example' + path, { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }), env)).json();
const real = j => j.top.filter(x => !x.v), bots = j => j.top.filter(x => x.v);
const put = (d, sid, k, v, up = NOW) => d._db.prepare("INSERT OR REPLACE INTO rec (sid, app, k, v, t, r, up) VALUES (?, 'vokalab', ?, ?, ?, 1, ?)").run(sid, k, typeof v === 'string' ? v : JSON.stringify(v), up, up);
/* 단어 n개를 days일 전에 누른 주차 상태. 자리마다 시각이 1초씩 다름 */
const state = (n, days = 1, from = 0) => ({ mastery: Object.fromEntries(Array.from({ length: n }, (_, i) => [from + i, { streak: 1, learned: false, rated: true, ts: NOW - days * DAY + i * 1000 }])) });
let no = 0;
async function member(env, login, n, days) {
  const uid = (++no).toString(16).padStart(20, '0');
  env.DB._db.prepare('INSERT INTO members (uid, login, ph, created) VALUES (?, ?, ?, ?)').run(uid, login, 'x', NOW);
  if (n) put(env.DB, uid, 'voka-all-w1-state', state(n, days));
  return uid;
}
async function fresh(sync = true) { const env = { DB: makeD1() }; if (sync) env.SYNC = syncDb(); const w = await load(); await get(w, env, '/stats'); return { env, w }; }
const again = async env => { env.DB._db.exec("DELETE FROM sys WHERE k = 'rang'"); return (await get(await load(), env)).j; }; // 저장해 둔 결과 없이 다시 셈

await t('기록이 없으면 실제 학습자 0명, 평균 0', async () => {
  const { env, w } = await fresh(), r = await get(w, env);
  assert.equal(r.st, 200); assert.equal(r.h.get('access-control-allow-origin'), ORIGIN);
  assert.deepEqual([r.j.ok, r.j.days, r.j.n, r.j.avg, real(r.j)], [true, 7, 0, 0, []]);
});

await t('회원과 수강생을 함께 세어 하루 평균으로 다섯까지, 아이디는 일부를 가림', async () => {
  const { env } = await fresh();
  await member(env, 'mina.kim', 700); await member(env, 'jun2004', 560); await member(env, 'a_long-login.name99', 350);
  put(env.SYNC, 's1', 'voka-b1n-w3-state', state(840)); put(env.SYNC, 's1', 'voka-name', '"김하늘"');
  put(env.SYNC, 's2', 'voka-b1n-w1-state', state(630)); put(env.SYNC, 's2', 'voka-name', '"남궁민수"');
  put(env.SYNC, 's3', 'voka-b1n-w1-state', state(490));
  const j = await again(env);
  assert.deepEqual(j.top, [{ n: 'KON', d: 120 }, { n: 'mi***', d: 100 }, { n: 'NOOS', d: 90 }, { n: 'ju***', d: 80 }, { n: '학습자', d: 70 }]);
  assert.equal(j.n, 6); assert.equal(j.avg, Math.round((700 + 560 + 350 + 840 + 630 + 490) / 6 / 7)); assert.equal(j.days, 7);
  assert.ok(!/[가-힣]|kim|2004|long/.test(JSON.stringify(j).replace('학습자', '')), '이름과 가린 글자가 답에 없어야 함');
});

await t('수강생은 이니셜(가운데는 O): 두 글자 · 숫자가 붙은 이름 · 띄어쓰기 · 긴 글 · 빈 값 · 영문, 거북한 낱말이 되면 X', async () => {
  const names = [['"홍길동"', 'HOD'], ['"홍길동2"', 'HOD'], ['"홍길동b"', 'HOD'], ['"이수"', 'LS'], ['"남궁민수"', 'NOOS'], ['" 박 하 나 "', 'PON'], ['"임하영(부천 B1반)"', 'LOY'], ['"유아인"', 'YOI'], ['"강이완"', 'KOW'],
    ['"김하태"', 'KXT'], ['"한가은"', 'HXE'], ['"최가우"', 'CXW'], ['"박가오"', 'PXO'], ['""', '학습자'], ['"Tom Lee"', 'To***'], ['정', 'J'], [null, '학습자']];
  for (const [v, want] of names) {
    const { env } = await fresh(); put(env.SYNC, 's', 'voka-all-w1-state', state(7 * 300));
    env.SYNC._db.prepare("INSERT INTO rec (sid, app, k, v, t, r, up) VALUES ('s', 'vokalab', 'voka-name', ?, 1, 1, ?)").run(v, NOW);
    assert.equal((await again(env)).top[0].n, want, String(v));
  }
});

await t('최근 7일에 누른 단어만, 전체 학습과 시험용에 함께 적힌 단어는 한 번', async () => {
  const { env } = await fresh();
  const a = await member(env, 'anna99', 0), b = await member(env, 'boris1', 0), c = await member(env, 'carla1', 0);
  put(env.DB, a, 'voka-b1n-w1-state', state(140)); put(env.DB, a, 'voka-ex-b1-w1-state', state(140));   // 같은 시각 = 같은 단어
  put(env.DB, a, 'voka-b1n-w2-state', state(70, 2));
  put(env.DB, a, '~bak:1:s:voka-b1n-w3-state', state(500, 3)); put(env.DB, a, 'voka-b1n-w1-log', [{ ts: NOW, msg: 'x' }]);   // 보관용 기록과 로그는 세지 않음
  const old = state(300, 8); old.mastery[900] = { ts: NOW - DAY, rated: true }; put(env.DB, b, 'voka-all-w1-state', old);     // 8일 전 300개 + 어제 1개
  put(env.DB, c, 'voka-all-w1-state', state(90, 20), NOW - 20 * DAY);
  const j = await again(env);
  assert.equal(j.n, 2, '20일 전 기록만 있는 사람은 빠짐');
  assert.deepEqual(real(j), [{ n: 'an***', d: 30 }, { n: 'bo***', d: 1 }]); assert.equal(j.avg, Math.round((210 + 1) / 2 / 7));
});

await t('망가진 기록이 있어도 나머지를 셈', async () => {
  const { env } = await fresh();
  const a = await member(env, 'dora55', 70), b = await member(env, 'emil55', 0);
  put(env.DB, a, 'voka-all-w2-state', '{"mastery":{"0":{"ts":'); put(env.DB, a, 'voka-all-w3-state', 'null'); put(env.DB, a, 'voka-all-w4-state', '{"mastery":[1,null,"x",{"ts":"abc"}]}');
  put(env.DB, b, 'voka-all-w1-state', { mastery: { 0: null, 1: 5, 2: { rated: true }, 3: { ts: NOW + 400 * DAY } } });   // 시각이 없거나 먼 앞날
  env.DB._db.prepare("INSERT INTO rec (sid, app, k, v, t, r, up) VALUES (?, 'vokalab', 'voka-all-w5-state', NULL, 1, 1, ?)").run(a, NOW);
  const j = await again(env);
  assert.deepEqual([j.n, real(j)], [1, [{ n: 'do***', d: 10 }]]);
});

await t('봇: 표시가 붙고, 평균과 사람 수에 들지 않고, 실제 평균보다 적으면 나오지 않음', async () => {
  const { env } = await fresh();
  await member(env, 'frida1', 7 * 45); await member(env, 'gustav', 7 * 25);
  const j = await again(env);
  assert.deepEqual([j.n, j.avg, real(j)], [2, 35, [{ n: 'fr***', d: 45 }, { n: 'gu***', d: 25 }]]);
  assert.ok(bots(j).length >= 1 && bots(j).length <= 2 && bots(j).every(x => x.v === 1 && x.d >= 35), '상은 나오고 하(하루 20단어)는 평균 35보다 적어 나오지 않음: ' + JSON.stringify(j.top));
  for (let i = 0; i < 5; i++) await member(env, 'strong' + i, 7 * 150);
  assert.equal(bots(await again(env)).length, 0, '다섯째 안에 들지 못하면 나오지 않음');
});

await t('봇의 양: 날마다 다르고, 가끔 덜 하고 가끔 더 하며, 상·중·하의 차이는 유지', async () => {
  const { env } = await fresh(), by = {}, start = NOW;
  for (let d = 0; d < 120; d++) { NOW = start + d * DAY; (await again(env)).top.forEach(x => { assert.equal(x.v, 1); (by[x.n] = by[x.n] || []).push(x.d); }); }
  NOW = start;
  const a = Object.values(by); assert.equal(a.length, 3); a.forEach(x => assert.equal(x.length, 120));
  const mid = x => x.slice().sort((p, q) => p - q)[60], m = a.map(mid).sort((p, q) => q - p);
  assert.ok(m[0] > m[1] * 1.3 && m[1] > m[2] * 1.5, '차이: ' + m);
  a.forEach(x => { assert.ok(new Set(x).size > 5, '늘 같은 양'); assert.ok(Math.min(...x) + .5 > (mid(x) - .5) * .55 && Math.max(...x) - .5 < (mid(x) + .5) * 1.6, '이레 평균이 너무 크게 흔들림(반올림한 값이라 0.5의 차이는 봐줌): ' + Math.min(...x) + '–' + Math.max(...x)); });
  assert.deepEqual((await again(env)).top, (await again(env)).top, '같은 날에는 늘 같은 값');
});

await t('답의 내용이 바뀌면(RANG_VER) 저장해 둔 예전 결과를 쓰지 않음', async () => {
  const { env } = await fresh(); await member(env, 'greta1', 700);
  const save = v => env.DB._db.prepare("INSERT OR REPLACE INTO sys (k, v) VALUES ('rang', ?)").run(JSON.stringify(v)), alt = { ok: true, days: 7, n: 1, avg: 1, top: [{ n: 'alt', d: 1, v: 1 }] };
  save({ at: NOW - MIN, body: alt }); assert.equal((await get(await load(), env)).j.top[0].n, 'gr***');
  save({ ver: 1, at: NOW - MIN, body: alt }); assert.equal((await get(await load(), env)).j.top[0].n, 'gr***');
  save({ ver: 1, at: NOW - MIN, body: alt }); env.SYNC = { prepare() { throw new Error('D1 down'); } };
  assert.equal((await get(await load(), env)).st, 500, '셈에 실패해도 예전 내용은 주지 않음');
});

await t('10분에 한 번만 셈, 다른 Worker도 저장해 둔 결과를 씀', async () => {
  const { env, w } = await fresh();
  await member(env, 'hanna1', 700);
  assert.equal((await get(w, env)).j.top[0].d, 100);
  await member(env, 'ida1234', 840);
  const q = env.DB._stats.queries;
  assert.equal((await get(w, env)).j.top[0].n, 'ha***'); assert.equal(env.DB._stats.queries, q, '들고 있는 결과는 D1을 읽지 않음');
  assert.equal((await get(await load(), env)).j.top[0].n, 'ha***');
  NOW += 10 * MIN + 1;
  assert.equal((await get(w, env)).j.top[0].n, 'id***');
});

await t('학습 포탈 쪽을 읽지 못하면 지난 결과를 주고 1분 뒤에 다시 셈', async () => {
  const { env, w } = await fresh();
  await member(env, 'karla1', 700); put(env.SYNC, 's1', 'voka-all-w1-state', state(840)); put(env.SYNC, 's1', 'voka-name', '"이도현"');
  assert.equal((await get(w, env)).j.top[0].n, 'LOH');
  const good = env.SYNC; let tries = 0;
  env.SYNC = { prepare() { tries++; throw new Error('D1 down'); } };
  NOW += 11 * MIN;
  assert.equal((await get(w, env)).j.top[0].n, 'LOH'); await get(w, env); assert.equal(tries, 1);
  env.SYNC = good; put(env.SYNC, 's2', 'voka-all-w1-state', state(980)); put(env.SYNC, 's2', 'voka-name', '"Tom"');
  NOW += MIN + 1;
  assert.equal((await get(w, env)).j.top[0].n, 'To***');
  delete env.SYNC;
  assert.deepEqual(real(await again(env)).map(x => x.n), ['ka***'], '바인딩이 없으면 회원만');
  env.SYNC = { prepare() { throw new Error('D1 down'); } }; env.DB._db.exec("DELETE FROM sys WHERE k = 'rang'");
  assert.equal((await get(await load(), env)).st, 500, '지난 결과도 없으면 오류(목차는 칸을 숨김)');
});

await t('다른 사이트에는 CORS를 주지 않고, 봇의 아이디로는 가입할 수 없음', async () => {
  const { env, w } = await fresh();
  assert.equal((await get(w, env, '/rang', 'https://evil.example')).h.get('access-control-allow-origin'), null);
  const pk = Buffer.alloc(32, 1).toString('base64'), b = bots((await get(w, env)).j);
  assert.equal(b.length, 3);
  for (const x of b) assert.equal((await post(w, env, '/signup', { login: x.n, pk, hp: '' })).error, 'taken', x.n);
  assert.equal((await post(w, env, '/signup', { login: 'normal.id', pk, hp: '' })).ok, true);
});

Date.now = realNow;
console.log(`\n${pass}개 통과` + (process.exitCode ? ' (실패 있음)' : ''));
