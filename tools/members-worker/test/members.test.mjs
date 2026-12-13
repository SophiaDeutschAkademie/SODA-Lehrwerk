// 회원 서버(soda-members) 회원 기능 시험: 가입·로그인·잠금·비밀번호·복구 코드·탈퇴·관리자 화면 API
// 사용: node members.test.mjs ../worker.js   (Node 22.5 이상, node:sqlite 사용)
import assert from 'node:assert/strict';
import { makeD1 } from './d1.mjs';
import { createHash } from 'node:crypto';

const W = process.argv[2];
let iso = 0;
const load = async () => (await import(W + '?i=' + (++iso))).default;
const ORIGIN = 'https://sophiadeutschakademie.github.io';
const realNow = Date.now;
let NOW = Date.UTC(2026, 11, 13, 9, 0); // 2026-12-13 18:00 한국 시간
Date.now = () => NOW;

let pass = 0;
async function t(name, fn) { try { await fn(); pass++; console.log('  ok  ' + name); } catch (e) { console.log('FAIL  ' + name + '\n      ' + (e && e.stack || e)); process.exitCode = 1; } }
function mk(env) {
  return async function call(w, path, body, opt = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const o = opt.origin === undefined ? ORIGIN : opt.origin;
    if (o) headers.Origin = o;
    const before = env.DB._stats.queries;
    const r = await w.fetch(new Request('https://soda-members.example' + path, { method: opt.method || 'POST', headers, body: opt.method === 'GET' ? undefined : JSON.stringify(body || {}) }), env);
    const q = env.DB._stats.queries - before;
    assert.ok(q <= 50, 'queries ' + q + ' ' + path);
    const text = new TextDecoder('utf-8', { ignoreBOM: true }).decode(new Uint8Array(await r.arrayBuffer()));
    let j = null; try { j = JSON.parse(text); } catch (e) {}
    return { st: r.status, j, text, h: r.headers };
  };
}
const pk = (n) => Buffer.alloc(32, n).toString('base64'); // 시험용 비밀번호 키(브라우저가 PBKDF2로 만드는 값과 같은 꼴)

const env = { DB: makeD1() }, call = mk(env), w = await load();
const db = env.DB._db;
let A;

await t('상태 확인', async () => {
  const r = await call(w, '/', null, { method: 'GET' });
  assert.equal(r.st, 200); assert.deepEqual([r.j.ok, r.j.service, r.j.admin], [true, 'soda-members', false]);
});
await t('회원 수(GET /stats): 처음에는 0명', async () => {
  const r = await call(w, '/stats', null, { method: 'GET' });
  assert.equal(r.st, 200); assert.deepEqual(r.j, { ok: true, members: 0 }); assert.equal(r.h.get('access-control-allow-origin'), ORIGIN);
});
await t('가입: 아이디는 소문자로, 토큰·복구 코드를 줌', async () => {
  const r = await call(w, '/signup', { login: '  Mina.Kim ', pk: pk(1), hp: '' });
  assert.equal(r.st, 200, r.text);
  assert.equal(r.j.login, 'mina.kim'); assert.match(r.j.uid, /^[0-9a-f]{20}$/); assert.match(r.j.tok, /^[A-Za-z0-9_-]{43}$/);
  assert.match(r.j.rc, /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/);
  assert.equal(r.h.get('access-control-allow-origin'), ORIGIN);
  A = r.j;
  const row = db.prepare('SELECT * FROM members WHERE uid = ?').get(A.uid);
  assert.match(row.ph, /^[A-Za-z0-9+/]{22}==\$[0-9a-f]{64}$/); assert.ok(!row.ph.includes(pk(1)));
  assert.ok(!row.rh.includes(A.rc.replace(/-/g, '')));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE uid = ?').get(A.uid).n, 1);
  assert.ok(!db.prepare('SELECT th FROM sessions').get().th.includes(A.tok));
  assert.equal(db.prepare('SELECT signups FROM daily').get().signups, 1);
});
await t('회원 수: 가입하면 늘어남', async () => {
  assert.equal((await call(w, '/stats', null, { method: 'GET' })).j.members, 1);
});
await t('가입: 같은 아이디(대소문자 달라도)·예약어는 409', async () => {
  assert.equal((await call(w, '/signup', { login: 'MINA.KIM', pk: pk(2) })).j.error, 'taken');
  const r = await call(w, '/signup', { login: 'admin', pk: pk(2) }); assert.equal(r.st, 409);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM members').get().n, 1);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions').get().n, 1, '실패한 가입은 로그인을 만들지 않음');
  assert.equal(db.prepare('SELECT signups FROM daily').get().signups, 1);
});
await t('가입: 형식이 틀린 아이디·비밀번호 키·숨은 칸은 400', async () => {
  for (const login of ['abc', '-abcd', 'ab cd', 'abcd!', 'a'.repeat(21), '한글아이디', ''])
    assert.equal((await call(w, '/signup', { login, pk: pk(3) })).j.error, 'login-format', login);
  assert.equal((await call(w, '/signup', { login: 'good_name', pk: 'abc' })).st, 400);
  assert.equal((await call(w, '/signup', { login: 'good_name', pk: pk(3), hp: 'http://spam' })).st, 400);
  assert.equal((await call(w, '/signup', 'not json')).st, 400);
});
await t('로그인: 맞으면 새 토큰, 틀리면 남은 횟수', async () => {
  const ok = await call(w, '/login', { login: 'Mina.Kim', pk: pk(1) });
  assert.equal(ok.st, 200); assert.notEqual(ok.j.tok, A.tok); assert.equal(ok.j.uid, A.uid);
  const bad = await call(w, '/login', { login: 'mina.kim', pk: pk(9) });
  assert.equal(bad.st, 401); assert.equal(bad.j.error, 'login'); assert.equal(bad.j.left, 9);
  assert.equal((await call(w, '/login', { login: 'nobody', pk: pk(1) })).j.error, 'login');
  assert.equal((await call(w, '/login', { login: 'mina.kim', pk: pk(1) })).st, 200, '맞히면 틀린 횟수를 지움');
  assert.equal(db.prepare('SELECT fails FROM members WHERE uid = ?').get(A.uid).fails, 0);
});
await t('로그인: 10번 틀리면 15분 잠김, 지나면 풀림', async () => {
  let r;
  for (let i = 0; i < 10; i++) r = await call(w, '/login', { login: 'mina.kim', pk: pk(9) });
  assert.equal(r.j.left, 0);
  r = await call(w, '/login', { login: 'mina.kim', pk: pk(1) });
  assert.equal(r.st, 429); assert.equal(r.j.error, 'locked'); assert.ok(r.j.wait > 14 * 60000 && r.j.wait <= 15 * 60000);
  NOW += 15 * 60000 + 1000;
  assert.equal((await call(w, '/login', { login: 'mina.kim', pk: pk(1) })).st, 200);
});
await t('로그인 기기는 20대까지(오래 안 쓴 것부터 끝남)', async () => {
  for (let i = 0; i < 25; i++) { NOW += 1000; await call(w, '/login', { login: 'mina.kim', pk: pk(1) }); }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE uid = ?').get(A.uid).n, 20);
  assert.equal((await call(w, '/me', { tok: A.tok })).st, 401, '처음 토큰은 끝남');
});
let tok1, tok2;
await t('me: 아이디·가입 시각·저장 기록 수', async () => {
  tok1 = (await call(w, '/login', { login: 'mina.kim', pk: pk(1) })).j.tok;
  tok2 = (await call(w, '/login', { login: 'mina.kim', pk: pk(1) })).j.tok;
  const kv = await call(w, '/kv', { tok: tok1, now: NOW, since: 0, items: [{ k: 'soda-lese:a', v: '{"x":1}', t: NOW }, { k: 'soda-lese:b', v: '2', t: NOW }] });
  assert.equal(kv.st, 200, kv.text);
  const r = await call(w, '/me', { tok: tok2 });
  assert.equal(r.st, 200); assert.equal(r.j.login, 'mina.kim'); assert.equal(r.j.recs, 2); assert.ok(r.j.lastSync > 0);
  assert.equal((await call(w, '/me', { tok: 'x'.repeat(43) })).st, 401);
});
await t('로그인 사용 시각은 12시간에 한 번, 180일 안 쓰면 끝남', async () => {
  const th = db.prepare('SELECT th, used FROM sessions WHERE th = ?').get(createHash('sha256').update(tok2).digest('hex'));
  NOW += 3600000; await call(w, '/me', { tok: tok2 });
  assert.equal(db.prepare('SELECT used FROM sessions WHERE th = ?').get(th.th).used, th.used);
  NOW += 13 * 3600000; await call(w, '/me', { tok: tok2 });
  assert.equal(db.prepare('SELECT used FROM sessions WHERE th = ?').get(th.th).used, NOW);
  const saveNow = NOW;
  NOW += 181 * 86400000;
  assert.equal((await call(w, '/me', { tok: tok2 })).st, 401);
  NOW = saveNow;
});
await t('로그아웃: 그 기기의 토큰만 끝남', async () => {
  assert.equal((await call(w, '/logout', { tok: tok1 })).st, 200);
  assert.equal((await call(w, '/me', { tok: tok1 })).st, 401);
  assert.equal((await call(w, '/me', { tok: tok2 })).st, 200);
  assert.equal((await call(w, '/logout', { tok: 'garbage' })).st, 200);
});
await t('비밀번호 바꾸기: 지금 비밀번호 확인, 다른 기기 로그인은 끝남', async () => {
  const other = (await call(w, '/login', { login: 'mina.kim', pk: pk(1) })).j.tok;
  assert.equal((await call(w, '/password', { tok: tok2, pk: pk(8), npk: pk(4) })).j.error, 'pw');
  assert.equal((await call(w, '/password', { tok: tok2, pk: pk(1), npk: 'short' })).st, 400);
  const r = await call(w, '/password', { tok: tok2, pk: pk(1), npk: pk(4) });
  assert.equal(r.st, 200, r.text);
  assert.equal((await call(w, '/me', { tok: tok2 })).st, 200, '이 기기는 그대로');
  assert.equal((await call(w, '/me', { tok: other })).st, 401, '다른 기기는 끝남');
  assert.equal((await call(w, '/login', { login: 'mina.kim', pk: pk(1) })).st, 401);
  assert.equal((await call(w, '/login', { login: 'mina.kim', pk: pk(4) })).st, 200);
});
let rc;
await t('복구 코드로 새 비밀번호(소문자·공백·붙임표 무관), 새 복구 코드', async () => {
  assert.equal((await call(w, '/recover', { login: 'mina.kim', rc: 'AAAA-BBBB-CCCC-DDDD', npk: pk(5) })).j.error, 'rc');
  const loose = A.rc.toLowerCase().replace(/-/g, ' ');
  const r = await call(w, '/recover', { login: 'Mina.Kim', rc: loose, npk: pk(5) });
  assert.equal(r.st, 200, r.text); assert.match(r.j.tok, /^[A-Za-z0-9_-]{43}$/); assert.notEqual(r.j.rc, A.rc); rc = r.j.rc;
  assert.equal((await call(w, '/me', { tok: tok2 })).st, 401, '전에 로그인한 기기는 모두 끝남');
  assert.equal((await call(w, '/me', { tok: r.j.tok })).st, 200);
  assert.equal((await call(w, '/login', { login: 'mina.kim', pk: pk(5) })).st, 200);
  assert.equal((await call(w, '/recover', { login: 'mina.kim', rc: A.rc, npk: pk(6) })).j.error, 'rc', '예전 복구 코드는 못 씀');
  tok2 = r.j.tok;
});
await t('복구 코드도 10번 틀리면 잠김', async () => {
  const fresh = await call(w, '/signup', { login: 'lock.test', pk: pk(7) });
  let r;
  for (let i = 0; i < 10; i++) r = await call(w, '/recover', { login: 'lock.test', rc: 'AAAA-BBBB-CCCC-DDD' + (i % 8 + 2), npk: pk(6) });
  r = await call(w, '/recover', { login: 'lock.test', rc: fresh.j.rc, npk: pk(6) });
  assert.equal(r.st, 429);
  r = await call(w, '/login', { login: 'lock.test', pk: pk(7) });
  assert.equal(r.st, 429, '로그인도 같이 잠김');
  NOW += 16 * 60000;
});
await t('복구 코드 새로 만들기: 비밀번호 확인 필요', async () => {
  assert.equal((await call(w, '/recovery-code', { tok: tok2, pk: pk(1) })).st, 403);
  const r = await call(w, '/recovery-code', { tok: tok2, pk: pk(5) });
  assert.equal(r.st, 200); assert.notEqual(r.j.rc, rc);
  assert.equal((await call(w, '/recover', { login: 'mina.kim', rc, npk: pk(6) })).j.error, 'rc');
  rc = r.j.rc;
});
await t('회원 탈퇴: 비밀번호 확인 후 계정·로그인·학습 기록을 지움', async () => {
  await call(w, '/sync', { tok: tok2, app: 'vokalab', rev: 0, ch: [['voka-a1-plan', '{"t":1}', NOW]] });
  const uid = A.uid;
  assert.ok(db.prepare('SELECT COUNT(*) AS n FROM rec WHERE sid = ?').get(uid).n > 0);
  assert.equal((await call(w, '/withdraw', { tok: tok2, pk: pk(1) })).st, 403);
  const r = await call(w, '/withdraw', { tok: tok2, pk: pk(5) });
  assert.equal(r.st, 200, r.text);
  for (const tb of ['kv', 'kvrev', 'rec', 'head']) assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM ${tb} WHERE sid = ?`).get(uid).n, 0, tb);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM members WHERE uid = ?').get(uid).n, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE uid = ?').get(uid).n, 0);
  assert.equal(db.prepare('SELECT SUM(withdrawals) AS n FROM daily').get().n, 1);
  assert.equal((await call(w, '/login', { login: 'mina.kim', pk: pk(5) })).st, 401);
  assert.equal((await call(w, '/signup', { login: 'mina.kim', pk: pk(1) })).st, 200, '탈퇴한 아이디는 다시 쓸 수 있음');
});
await t('허용하지 않은 출처는 403, 모르는 주소는 404', async () => {
  const r = await call(w, '/login', { login: 'mina.kim', pk: pk(1) }, { origin: 'https://evil.example' });
  assert.equal(r.st, 403); assert.equal(r.h.get('access-control-allow-origin'), null);
  assert.equal((await call(w, '/nothing', {})).st, 404);
  assert.equal((await call(w, '/login', null, { method: 'GET' })).st, 405);
});
await t('가입은 1시간에 60명까지', async () => {
  const env2 = { DB: makeD1() }, c2 = mk(env2), w2 = await load();
  for (let i = 0; i < 60; i++) assert.equal((await c2(w2, '/signup', { login: 'user' + i, pk: pk(1) })).st, 200);
  const r = await c2(w2, '/signup', { login: 'user60', pk: pk(1) });
  assert.equal(r.st, 429); assert.equal(r.j.error, 'busy');
  NOW += 3600000 + 1;
  assert.equal((await c2(w2, '/signup', { login: 'user60', pk: pk(1) })).st, 200);
});

/* ───── 회원관리(/admin) ───── */
const SELF = 'https://soda-members.example';
await t('회원관리 화면: 검색 제외, 비밀번호 없으면 들어갈 수 없음', async () => {
  const r = await call(w, '/admin', null, { method: 'GET', origin: '' });
  assert.equal(r.st, 200); assert.equal(r.h.get('x-robots-tag'), 'noindex, nofollow'); assert.match(r.text, /회원관리/);
  assert.doesNotMatch(r.text, /\$\{/);
  const l = await call(w, '/admin/api', { op: 'login', pw: 'x' }, { origin: SELF });
  assert.equal(l.st, 503); assert.equal(l.j.error, 'noadmin');
});
env.ADMIN_PASSWORD = 'Ki2!correct-horse';
let atok;
await t('회원관리: 다른 사이트에서 부르면 403, 틀리면 남은 횟수, 10번이면 잠김', async () => {
  assert.equal((await call(w, '/admin/api', { op: 'login', pw: env.ADMIN_PASSWORD }, { origin: ORIGIN })).st, 403);
  const bad = await call(w, '/admin/api', { op: 'login', pw: 'nope' }, { origin: SELF });
  assert.equal(bad.st, 401); assert.equal(bad.j.left, 9);
  for (let i = 0; i < 9; i++) await call(w, '/admin/api', { op: 'login', pw: 'nope' }, { origin: SELF });
  assert.equal((await call(w, '/admin/api', { op: 'login', pw: env.ADMIN_PASSWORD }, { origin: SELF })).st, 429);
  NOW += 16 * 60000;
  const ok = await call(w, '/admin/api', { op: 'login', pw: env.ADMIN_PASSWORD }, { origin: SELF });
  assert.equal(ok.st, 200); assert.match(ok.j.atok, /^a1\.[0-9a-z]+\.[A-Za-z0-9_-]{43}$/); atok = ok.j.atok;
  /* 서명 가운데 한 글자를 바꿈(마지막 글자는 남는 비트만 바뀔 수 있어 쓰지 않음) */
  const i = atok.length - 10, forged = atok.slice(0, i) + (atok[i] === 'A' ? 'B' : 'A') + atok.slice(i + 1);
  assert.equal((await call(w, '/admin/api', { op: 'stats', atok: forged }, { origin: SELF })).st, 401);
  assert.equal((await call(w, '/admin/api', { op: 'stats' }, { origin: SELF })).st, 401);
});
await t('회원관리: 가입 통계', async () => {
  // 회원 몇 명을 날짜를 달리해 더 가입시킴
  const base = NOW;
  for (let i = 0; i < 3; i++) { NOW = base - (i + 2) * 86400000; await call(w, '/signup', { login: 'old' + i, pk: pk(1) }); }
  NOW = base;
  const r = await call(w, '/admin/api', { op: 'stats', atok }, { origin: SELF });
  assert.equal(r.st, 200, r.text);
  const total = db.prepare('SELECT COUNT(*) AS n FROM members').get().n;
  assert.equal(r.j.total, total); assert.equal(r.j.days.length, 30); assert.equal(r.j.withdrawals, 1);
  assert.equal(r.j.signups, total + 1, '지금까지 가입 = 지금 회원 + 탈퇴');
  assert.equal(r.j.days.reduce((a, x) => a + x.s, 0), r.j.new30, '그래프와 카드가 같은 수');
  assert.equal(r.j.new30, r.j.signups, '최근 30일 가입에는 탈퇴한 사람의 가입도 들어감');
  assert.equal(r.j.newToday, r.j.days[29].s);
  assert.ok(r.j.new7 >= 3 && r.j.active7 >= 1);
});
await t('회원관리: 명단 검색·정렬·쪽 나누기', async () => {
  for (let i = 0; i < 55; i++) await call(w, '/signup', { login: 'page' + String(i).padStart(2, '0'), pk: pk(1) });
  let r = await call(w, '/admin/api', { op: 'list', atok, q: 'PAGE', sort: 'login', page: 0 }, { origin: SELF });
  assert.equal(r.j.total, 55); assert.equal(r.j.rows.length, 50); assert.equal(r.j.rows[0].login, 'page00');
  r = await call(w, '/admin/api', { op: 'list', atok, q: 'page', sort: 'login', page: 1 }, { origin: SELF });
  assert.equal(r.j.rows.length, 5); assert.equal(r.j.rows[4].login, 'page54');
  r = await call(w, '/admin/api', { op: 'list', atok, q: 'mina', sort: 'weird' }, { origin: SELF });
  assert.equal(r.j.total, 1); assert.equal(r.j.rows[0].recs, 0);
  r = await call(w, '/admin/api', { op: 'list', atok, q: "x' OR 1=1 --" }, { origin: SELF });
  assert.equal(r.j.total, 0);
});
await t('회원관리: CSV 내려받기(엑셀용 BOM, 한국 시간)', async () => {
  const r = await call(w, '/admin/api', { op: 'csv', atok }, { origin: SELF });
  assert.equal(r.st, 200); assert.match(r.h.get('content-type'), /text\/csv/);
  assert.equal(r.text.charCodeAt(0), 0xFEFF);
  const lines = r.text.slice(1).trim().split('\r\n');
  assert.equal(lines[0], '아이디,가입(한국 시간),마지막 로그인,마지막 학습,저장된 학습 기록 수');
  assert.equal(lines.length - 1, db.prepare('SELECT COUNT(*) AS n FROM members').get().n);
  assert.match(lines[1], /^[a-z0-9][a-z0-9._-]+,2026-12-\d\d \d\d:\d\d,/);
});
/* ───── 복구 신청(복구 코드도 잃어버린 회원) ───── */
const mails = [];
let mailOk = true;
globalThis.fetch = async (url, init) => { // 선생님 메일(Apps Script)로 가는 요청을 가로챔
  mails.push({ url: String(url), pl: JSON.parse(init.body) });
  if (!mailOk) throw new Error('down');
  return new Response(JSON.stringify({ ok: true }), { headers: { 'Content-Type': 'application/json' } });
};
env.MAIL_URL = 'https://mail.test/exec';
let R, Rtok, Ruid;
await t('복구 신청: 없는 아이디·연락처 없음·형식 오류·숨은 칸', async () => {
  const s = await call(w, '/signup', { login: 'lost.one', pk: pk(3) });
  Rtok = s.j.tok; Ruid = s.j.uid;
  assert.equal((await call(w, '/recovery-request', { login: 'nobody9', contact: 'a@b.cd' })).j.error, 'nologin');
  assert.equal((await call(w, '/recovery-request', { login: 'lost.one', contact: ' x ' })).j.error, 'contact');
  assert.equal((await call(w, '/recovery-request', { login: 'bad id', contact: 'a@b.cd' })).j.error, 'login-format');
  const hp = await call(w, '/recovery-request', { login: 'lost.one', contact: 'a@b.cd', hp: 'spam' });
  assert.equal(hp.st, 200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM recovery_requests').get().n, 0); assert.equal(mails.length, 0);
});
await t('복구 신청: 저장하고 선생님 메일(Apps Script의 lehrwerk 형식)로 알림, 기기 확인', async () => {
  const r = await call(w, '/recovery-request', { login: 'Lost.One', contact: '  mia@example.com ', note: '12월에 가입\r\n\n\n\nVokalab A1', dev: { tok: Rtok, uids: [] } });
  assert.equal(r.st, 200, r.text); assert.equal(r.j.mailed, true); assert.equal(r.j.notice, undefined);
  const row = db.prepare('SELECT * FROM recovery_requests').get();
  assert.deepEqual([row.login, row.uid, row.contact, row.note, row.ev, row.status, row.mailed], ['lost.one', Ruid, 'mia@example.com', '12월에 가입\n\nVokalab A1', 'session', 'open', 1]);
  assert.match(row.id, /^[0-9a-f]{12}$/);
  assert.equal(mails.length, 1);
  const m = mails[0];
  assert.equal(m.url, 'https://mail.test/exec');
  assert.deepEqual([m.pl.v, m.pl.app, m.pl.appName, m.pl.name], [1, 'lehrwerk', '회원 복구 신청', 'lost.one']);
  assert.match(m.pl.body, /아이디: lost\.one/); assert.match(m.pl.body, /연락처: mia@example\.com/); assert.match(m.pl.body, /지금도 로그인되어 있는 기기/);
  assert.match(m.pl.body, /마지막 로그인/); assert.match(m.pl.body, /1번째/);
  assert.equal(m.pl.page, 'https://soda-members.example/admin#r=' + row.id); assert.ok(m.pl.body.includes(m.pl.page));
  R = row;
});
await t('복구 신청: 10분 안에 다시 누르면 새로 받지 않음, 기기 확인 종류, 메일 실패 때 대신 보낼 알림, 하루 3번까지', async () => {
  let r = await call(w, '/recovery-request', { login: 'lost.one', contact: 'mia@example.com' });
  assert.equal(r.j.again, true); assert.equal(mails.length, 1);
  NOW += 11 * 60000;
  r = await call(w, '/recovery-request', { login: 'lost.one', contact: '010-1234-5678', dev: { tok: 'x'.repeat(43), uids: ['f'.repeat(20), Ruid] } });
  assert.equal(r.st, 200, r.text); assert.equal(mails.length, 2);
  assert.equal(db.prepare('SELECT ev FROM recovery_requests ORDER BY created DESC').get().ev, 'device');
  assert.match(mails[1].pl.body, /2번째/);
  NOW += 11 * 60000;
  mailOk = false;
  r = await call(w, '/recovery-request', { login: 'lost.one', contact: 'kakao: mia', dev: { uids: ['a'.repeat(20), 'not-a-uid'] } });
  assert.equal(r.j.mailed, false); assert.equal(r.j.notice.to, 'https://mail.test/exec'); assert.equal(r.j.notice.pl.app, 'lehrwerk');
  assert.match(r.j.notice.pl.body, /연락처: kakao: mia/);
  assert.doesNotMatch(r.j.notice.pl.body, /마지막 로그인|신청한 기기:/, '신청 화면으로 주는 알림에는 계정 정보가 없음');
  assert.deepEqual({ ...db.prepare('SELECT ev, mailed FROM recovery_requests ORDER BY created DESC').get() }, { ev: 'other', mailed: 0 });
  mailOk = true;
  NOW += 11 * 60000;
  r = await call(w, '/recovery-request', { login: 'lost.one', contact: 'x@y.zz' });
  assert.equal(r.st, 429); assert.equal(r.j.error, 'many');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM recovery_requests').get().n, 3);
});
await t('복구 신청: 한 시간에 20건까지(모든 아이디), 메일 끔(off)', async () => {
  const env3 = { DB: makeD1(), MAIL_URL: 'off' }, c3 = mk(env3), w3 = await load(), before = mails.length;
  for (let i = 0; i < 21; i++) assert.equal((await c3(w3, '/signup', { login: 'rqx' + i, pk: pk(1) })).st, 200);
  for (let i = 0; i < 20; i++) {
    const r = await c3(w3, '/recovery-request', { login: 'rqx' + i, contact: 'rqx' + i + '@example.com' });
    assert.equal(r.st, 200, r.text); assert.equal(r.j.mailed, false); assert.equal(r.j.notice, undefined);
  }
  const r = await c3(w3, '/recovery-request', { login: 'rqx20', contact: 'rqx20@example.com' });
  assert.equal(r.st, 429); assert.equal(r.j.error, 'busy');
  assert.equal(mails.length, before, '메일을 끄면 보내지 않음');
});
await t('회원관리: 복구 신청 목록, 임시 복구 코드(7일), 닫기', async () => {
  let r = await call(w, '/admin/api', { op: 'requests', atok }, { origin: SELF });
  assert.equal(r.st, 200, r.text); assert.equal(r.j.open, 3); assert.equal(r.j.rows.length, 3);
  const first = r.j.rows.find(x => x.id === R.id);
  assert.deepEqual([first.ev, first.member, first.n30, first.contact, first.mailed], ['session', true, 3, 'mia@example.com', true]);
  assert.equal(r.j.rows.filter(x => !x.mailed).length, 1);
  assert.equal((await call(w, '/admin/api', { op: 'requests' }, { origin: SELF })).st, 401, '관리자 로그인 없이는 못 봄');
  assert.equal((await call(w, '/admin/api', { op: 'issue', atok, id: 'zz' }, { origin: SELF })).st, 400);
  assert.equal((await call(w, '/admin/api', { op: 'issue', atok, id: '0'.repeat(12) }, { origin: SELF })).j.error, 'noreq');
  const is = await call(w, '/admin/api', { op: 'issue', atok, id: R.id }, { origin: SELF });
  assert.equal(is.st, 200, is.text); assert.match(is.j.rc, /^[A-HJ-NP-Z2-9]{4}(-[A-HJ-NP-Z2-9]{4}){3}$/);
  assert.deepEqual([is.j.exp, is.j.login, is.j.contact], [NOW + 7 * 86400000, 'lost.one', 'mia@example.com']);
  assert.deepEqual({ ...db.prepare('SELECT status, handled FROM recovery_requests WHERE id = ?').get(R.id) }, { status: 'sent', handled: NOW });
  assert.equal(db.prepare('SELECT rc_exp FROM members WHERE uid = ?').get(Ruid).rc_exp, NOW + 7 * 86400000);
  const other = r.j.rows.find(x => x.id !== R.id && x.status === 'open');
  assert.equal((await call(w, '/admin/api', { op: 'close', atok, id: other.id }, { origin: SELF })).st, 200);
  r = await call(w, '/admin/api', { op: 'requests', atok }, { origin: SELF });
  assert.equal(r.j.open, 1); assert.equal(r.j.rows.find(x => x.id === other.id).status, 'closed');
  assert.equal(r.j.rows[0].status, 'open', '처리할 신청이 맨 위');
  R.rc = is.j.rc;
});
await t('임시 복구 코드로 새 비밀번호: 7일 지나면 못 쓰고, 쓰면 신청은 used', async () => {
  const save = NOW; NOW += 8 * 86400000;
  let r = await call(w, '/recover', { login: 'lost.one', rc: R.rc, npk: pk(4) });
  assert.equal(r.st, 401); assert.equal(r.j.error, 'rc-expired');
  NOW = save + 3600000;
  r = await call(w, '/recover', { login: 'lost.one', rc: R.rc.toLowerCase(), npk: pk(4) });
  assert.equal(r.st, 200, r.text); assert.notEqual(r.j.rc, R.rc);
  assert.equal(db.prepare('SELECT rc_exp FROM members WHERE uid = ?').get(Ruid).rc_exp, 0, '새 복구 코드는 기한 없음');
  assert.deepEqual({ ...db.prepare('SELECT status, used FROM recovery_requests WHERE id = ?').get(R.id) }, { status: 'used', used: NOW });
  assert.equal((await call(w, '/login', { login: 'lost.one', pk: pk(4) })).st, 200);
  assert.equal((await call(w, '/recover', { login: 'lost.one', rc: R.rc, npk: pk(5) })).j.error, 'rc', '쓴 임시 코드는 다시 못 씀');
  assert.equal((await call(w, '/recover', { login: 'lost.one', rc: r.j.rc, npk: pk(4) })).st, 200, '새 복구 코드는 기한 없이 씀');
  NOW += 400 * 86400000;
  const late = await call(w, '/recover', { login: 'lost.one', rc: 'AAAA-AAAA-AAAA-AAAA', npk: pk(4) });
  assert.equal(late.j.error, 'rc');
  NOW = save + 3600000;
});
await t('복구 신청: 처리한 신청은 30일, 처리하지 않은 신청은 90일 뒤 지움', async () => {
  const save = NOW, relogin = async () => (await call(w, '/admin/api', { op: 'login', pw: env.ADMIN_PASSWORD }, { origin: SELF })).j.atok;
  NOW += 31 * 86400000; atok = await relogin();
  let r = await call(w, '/admin/api', { op: 'requests', atok }, { origin: SELF });
  assert.deepEqual(r.j.rows.map(x => x.status), ['open']);
  NOW = save + 91 * 86400000; atok = await relogin();
  r = await call(w, '/admin/api', { op: 'requests', atok }, { origin: SELF });
  assert.equal(r.j.rows.length, 0); assert.equal(r.j.open, 0);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM recovery_requests').get().n, 0, '연락처도 함께 지워짐');
  NOW = save; atok = await relogin();
});
await t('탈퇴하면 그 회원의 복구 신청도 지움', async () => {
  const s = await call(w, '/signup', { login: 'bye.bye', pk: pk(2) });
  assert.equal((await call(w, '/recovery-request', { login: 'bye.bye', contact: 'bye@example.com' })).st, 200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM recovery_requests WHERE uid = ?').get(s.j.uid).n, 1);
  assert.equal((await call(w, '/withdraw', { tok: s.j.tok, pk: pk(2) })).st, 200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM recovery_requests WHERE uid = ?').get(s.j.uid).n, 0);
});
await t('회원관리 화면: 복구 신청 칸과 메일 링크(#r=)', async () => {
  const r = await call(w, '/admin', null, { method: 'GET', origin: '' });
  assert.match(r.text, /id="reqBox"/); assert.match(r.text, /#r=\(\[0-9a-f\]\{12\}\)/); assert.doesNotMatch(r.text, /\$\{/);
});
await t('첫 버전이 만든 표(members에 rc_exp 없음)에서도 그대로 동작: 칸을 더함', async () => {
  const env4 = { DB: makeD1(), MAIL_URL: 'off' }, c4 = mk(env4), db4 = env4.DB._db;
  /* 첫 버전(2026-12-13 배포)의 members 표 그대로 */
  db4.exec('CREATE TABLE members (uid TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, ph TEXT NOT NULL, rh TEXT, created INTEGER NOT NULL, last_login INTEGER, last_sync INTEGER, fails INTEGER NOT NULL DEFAULT 0, fail_at INTEGER NOT NULL DEFAULT 0)');
  db4.prepare("INSERT INTO members (uid, login, ph, rh, created) VALUES ('0123456789abcdef0123', 'early.bird', 'x$y', 'x$y', ?)").run(NOW);
  const w4 = await load();
  const r = await c4(w4, '/signup', { login: 'after.update', pk: pk(1) });
  assert.equal(r.st, 200, r.text);
  assert.ok(db4.prepare('PRAGMA table_info(members)').all().some(c => c.name === 'rc_exp'));
  assert.equal(db4.prepare("SELECT rc_exp FROM members WHERE login = 'early.bird'").get().rc_exp, 0, '전에 있던 회원은 0');
  assert.equal((await c4(w4, '/login', { login: 'after.update', pk: pk(1) })).st, 200);
  assert.equal((await c4(w4, '/recover', { login: 'after.update', rc: r.j.rc, npk: pk(2) })).st, 200);
  assert.equal((await c4(w4, '/recovery-request', { login: 'early.bird', contact: 'eb@example.com' })).st, 200);
  const w5 = await load(); /* 새 Worker 인스턴스: 칸이 이미 있으면 그대로 */
  assert.equal((await c4(w5, '/login', { login: 'after.update', pk: pk(2) })).st, 200);
});
await t('관리자 비밀번호를 바꾸면 전에 준 토큰은 무효', async () => {
  env.ADMIN_PASSWORD = 'another-secret-9';
  assert.equal((await call(w, '/admin/api', { op: 'stats', atok }, { origin: SELF })).st, 401);
});

Date.now = realNow;
console.log(`\n${pass}개 통과` + (process.exitCode ? ' (실패 있음)' : ''));
