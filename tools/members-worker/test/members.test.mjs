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
  assert.ok(db4.prepare("SELECT name FROM sqlite_master WHERE name = 'act'").get(), '날짜별 학습 시각 표');
  assert.ok(Number(db4.prepare("SELECT v FROM sys WHERE k = 'act_since'").get().v) > 0, '날짜별 학습 시각을 모으기 시작한 때');
  assert.equal((await c4(w4, '/login', { login: 'after.update', pk: pk(1) })).st, 200);
  assert.equal((await c4(w4, '/recover', { login: 'after.update', rc: r.j.rc, npk: pk(2) })).st, 200);
  assert.equal((await c4(w4, '/recovery-request', { login: 'early.bird', contact: 'eb@example.com' })).st, 200);
  const w5 = await load(); /* 새 Worker 인스턴스: 칸이 이미 있으면 그대로 */
  assert.equal((await c4(w5, '/login', { login: 'after.update', pk: pk(2) })).st, 200);
});
/* ───── 회원별 학습 기록: 회원 안내 동의, 날짜별 학습 시각(act), 회원관리 화면 ───── */
const H = 3600000, DAYMS = 86400000;
const kday = (t) => Math.floor((t + 9 * H) / DAYMS);
const slotOf = (t) => Math.floor(((t + 9 * H) % DAYMS) / 300000);
let B, C;
await t('회원 가입(날짜별 학습 시각 시험용)', async () => {
  B = (await call(w, '/signup', { login: 'rec.new', pk: pk(1) })).j;
  C = (await call(w, '/signup', { login: 'rec.old', pk: pk(1) })).j;
  assert.ok(B.tok && C.tok);
  assert.equal((await call(w, '/agree', { tok: B.tok })).st, 404, '동의 경로는 없음');
});
await t('날짜별 학습 시각: 한국 날짜·앱·5분 칸으로. 전부터 있던 값(o:1)·이름·설정·지운 값·모르는 키는 빼고 셈', async () => {
  const t0 = NOW;
  let r = await call(w, '/kv', { tok: B.tok, now: NOW, since: 0, items: [
    { k: 'sda-lehrwerk-grammatik-v1', v: '{"v":1,"ls":{"03":{"p":0.4}}}', t: t0 - 20 * 60000 },
    { k: 'soda-lese-log', v: '[]', t: t0 - 2 * 60000 },
    { k: 'soda-lese-done', v: '{}', t: t0 - 60000 },
    { k: 'soda-lese-name', v: '"민아"', t: t0 },
    { k: 'zdz-level', v: '"b1"', t: t0 },
    { k: 'soda-basis-v1', v: '{"v":1,"l":{}}', t: t0, o: 1 },
    { k: 'soda-kinder-v1', v: null, t: t0 },
    { k: 'something-else', v: '1', t: t0 }
  ] });
  assert.equal(r.st, 200, r.text);
  const rows = db.prepare('SELECT * FROM act WHERE uid = ? ORDER BY app').all(B.uid);
  assert.deepEqual(rows.map(x => x.app), ['lese', 'syntalab']);
  assert.deepEqual([rows[0].day, rows[0].n, rows[0].t0, rows[0].t1], [kday(t0), 2, t0 - 2 * 60000, t0 - 60000]);
  assert.deepEqual(JSON.parse(rows[0].sl).sort((a, b) => a - b), [...new Set([slotOf(t0 - 2 * 60000), slotOf(t0 - 60000)])].sort((a, b) => a - b));
  assert.deepEqual(JSON.parse(rows[1].sl), [slotOf(t0 - 20 * 60000)]);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM kv WHERE sid = ?').get(B.uid).n, 8, '값 저장은 그대로');
  r = await call(w, '/kv', { tok: C.tok, now: NOW, since: 0, items: [{ k: 'soda-lese-log', v: '[]', t: NOW }] });
  assert.equal(r.st, 200);
  assert.deepEqual(db.prepare('SELECT app, n FROM act WHERE uid = ?').all(C.uid).map(x => [x.app, x.n]), [['lese', 1]], '모든 회원');
});
await t('날짜별 학습 시각: 같은 날·앱이면 더하고 시각을 넓히고 5분 칸을 합침. 기기 시계 차이는 맞추고 30일보다 오래된 시각은 뺌', async () => {
  const before = db.prepare("SELECT * FROM act WHERE uid = ? AND app = 'lese'").get(B.uid);
  const late = NOW - 40 * 60000; /* 서버 시각으로 40분 전 */
  const r = await call(w, '/kv', { tok: B.tok, now: NOW - 2 * H, since: 0, items: [ /* 기기 시계가 2시간 늦음 */
    { k: 'soda-lese-log', v: '[1]', t: late - 2 * H },
    { k: 'soda-lese-done', v: '{"a":1}', t: NOW - 2 * H - 40 * DAYMS }
  ] });
  assert.equal(r.st, 200, r.text);
  const after = db.prepare("SELECT * FROM act WHERE uid = ? AND app = 'lese'").get(B.uid);
  assert.equal(after.n, before.n + 1);
  assert.equal(after.t0, Math.min(before.t0, late)); assert.equal(after.t1, before.t1);
  const sl = JSON.parse(after.sl).sort((a, b) => a - b);
  assert.deepEqual(sl, [...new Set([...JSON.parse(before.sl), slotOf(late)])].sort((a, b) => a - b));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM act WHERE uid = ?').get(B.uid).n, 2, '40일 전 시각은 날짜별 학습에 넣지 않음');
});
await t('회원관리: 회원별 학습 기록(member·vals)', async () => {
  let r = await call(w, '/admin/api', { op: 'member', atok, login: 'rec.old' }, { origin: SELF });
  assert.equal(r.st, 200, r.text); assert.equal(r.j.recs, 1); assert.deepEqual(r.j.act.map(x => x[1]), ['lese']);
  r = await call(w, '/admin/api', { op: 'vals', atok, login: 'rec.old' }, { origin: SELF });
  assert.equal(r.st, 200, r.text); assert.deepEqual(r.j.rows.map(x => [x[1], x[4]]), [['soda-lese-log', 'lese']]);
  assert.equal((await call(w, '/admin/api', { op: 'member', atok, login: 'nobody.here' }, { origin: SELF })).st, 404);
  assert.equal((await call(w, '/admin/api', { op: 'member', atok, login: 'x' }, { origin: SELF })).st, 400);
  assert.equal((await call(w, '/admin/api', { op: 'member', login: 'rec.new' }, { origin: SELF })).st, 401);
  await call(w, '/sync', { tok: B.tok, app: 'vokalab', rev: 0, ch: [['voka-all-plan', '{"weeks":[{}],"cur":0}', NOW], ['~bak:x:s:voka-all-w1-state', '{}', NOW]] });
  r = await call(w, '/admin/api', { op: 'member', atok, login: 'REC.new' }, { origin: SELF });
  assert.equal(r.j.login, 'rec.new');
  assert.deepEqual(r.j.act.map(x => x[1]).sort(), ['lese', 'syntalab']);
  const lese = r.j.act.find(x => x[1] === 'lese');
  assert.equal(lese[0], kday(NOW)); assert.equal(lese[5], JSON.parse(db.prepare("SELECT sl FROM act WHERE uid = ? AND app = 'lese'").get(B.uid).sl).length);
  assert.deepEqual(r.j.names.vokalab, ['Vokalab', '독일어 단어장']); assert.equal(r.j.actSince, Number(db.prepare("SELECT v FROM sys WHERE k = 'act_since'").get().v));
  r = await call(w, '/admin/api', { op: 'vals', atok, login: 'rec.new' }, { origin: SELF });
  assert.equal(r.st, 200, r.text); assert.equal(r.j.more, false);
  const ks = r.j.rows.map(x => x[0] + ':' + x[1] + ':' + x[4]);
  for (const k of ['0:soda-lese-log:lese', '0:sda-lehrwerk-grammatik-v1:syntalab', '0:soda-lese-name:', '0:something-else:other', '1:voka-all-plan:vokalab']) assert.ok(ks.includes(k), k);
  assert.ok(!ks.some(k => k.includes('~bak')), '보관용 기록은 뺌');
  assert.ok(!ks.some(k => k.includes('soda-kinder-v1')), '지운 값은 뺌');
});
await t('회원관리: 학습 기록 값은 나누어 줌(60줄·50만 자까지)', async () => {
  const big = JSON.stringify('x'.repeat(200000)), items = [];
  for (let i = 0; i < 70; i++) items.push({ k: 'zz-test-' + String(i).padStart(3, '0'), v: i < 3 ? big : '1', t: NOW });
  assert.equal((await call(w, '/kv', { tok: B.tok, now: NOW, since: 0, items })).st, 200);
  const got = []; let cur = null, pages = 0;
  for (;;) {
    const r = await call(w, '/admin/api', { op: 'vals', atok, login: 'rec.new', cur }, { origin: SELF });
    assert.equal(r.st, 200, r.text); assert.ok(r.text.length < 700000, '한 번에 너무 많이 주지 않음');
    r.j.rows.forEach(x => got.push(x[0] + ':' + x[1]));
    pages++;
    if (!r.j.more) break;
    cur = r.j.next; assert.ok(pages < 20);
  }
  const n = db.prepare('SELECT COUNT(*) AS n FROM kv WHERE sid = ? AND v IS NOT NULL').get(B.uid).n + db.prepare("SELECT COUNT(*) AS n FROM rec WHERE sid = ? AND v IS NOT NULL AND substr(k, 1, 1) <> '~'").get(B.uid).n;
  assert.equal(got.length, n); assert.equal(new Set(got).size, n); assert.ok(pages >= 3, 'pages ' + pages);
  assert.equal(got[got.length - 1], '1:voka-all-plan');
});
await t('회원관리 화면: 학습 기록 읽기(recLib) — 앱별 요약과 날짜별 학습', async () => {
  const page = (await call(w, '/admin', null, { method: 'GET', origin: '' })).text;
  assert.doesNotMatch(page, /\$\{/);
  const m = /<script id="rec-lib">var REC = \(([\s\S]*?)\)\(\);<\/script>/.exec(page);
  assert.ok(m, 'rec-lib');
  const REC = new Function('return (' + m[1] + ')();')();
  const now = Date.UTC(2026, 11, 13, 9, 0), today = kday(now), at = (d, h, mi) => (today + d) * DAYMS - 9 * H + h * H + (mi || 0) * 60000;
  const names = (await call(w, '/admin/api', { op: 'member', atok, login: 'rec.new' }, { origin: SELF })).j.names;
  const R = (k, v, a, t) => ({ k, v: typeof v === 'string' ? v : JSON.stringify(v), t: t || at(0, 12), a });
  const rows = [
    R('sda-lehrwerk-grammatik-v1', { v: 1, ls: { '03': { p: 0.42, seen: true }, '01': { p: 1, done: true }, '05': { p: 0 } } }, 'syntalab', at(0, 17)),
    R('sda-lehrwerk-grammatik-ueb-v1', { v: 1, u: { W1: { a: { k: 0 } }, '01': { q1: { k: 2 }, q2: { v: ['a'], c: 1 }, q3: { p: 1 } } }, l: { '03': { x1: 1, x2: 0 } } }, 'uebungen'),
    R('soda-kinder-v1', { ko: true, name: '하늘', city: '부천', k: { 1: { done: { 1: true, 2: true, 3: false }, stars: 2 }, 2: { done: {} } } }, 'kinder'),
    R('soda-basis-v1', { v: 1, o: {}, l: { 'a1-1/1': { d: [0, 1, 2], x: { e1: [1, 0, 1, null] }, f: { name: '민아' }, fin: '2026-12-10', t: at(-1, 20) }, 'a1-1/2': { d: [0], t: at(0, 10) } } }, 'basis'),
    R('soda-lese-done', { 'b1-03': { r: 8, n: 10 } }, 'lese'),
    R('soda-lese-log', [{ id: 'b1-03', level: 'b1', no: '03', title: 'Der Mauerfall', ts: new Date(at(0, 9, 30)).toISOString(), right: 8, total: 10 }, { id: 'b1-03', level: 'b1', no: '03', title: 'Der Mauerfall', ts: new Date(at(-1, 21)).toISOString(), right: 6, total: 10 }], 'lese'),
    R('listening-loop-history-soda-hoertraining', [{ v: 2, ts: at(0, 8), itemId: 'A2_03_A', sectionLabel: 'A2', topic: 'Im Café', first: { correct: 5, total: 8 }, final: { correct: 8, total: 8 }, seconds: 720 }], 'hoer'),
    R('soda-schreib-draft:b1-02', { text: 'Ich wohne in Bucheon und lerne Deutsch.', check: [], secs: 1500, ts: at(-2, 19) }, 'schreib'),
    R('soda-schreib-ueb', { 'b1-02': { r: 4, n: 5 } }, 'schreib'),
    R('soda-schreib-sent', { 'b1-02': { at: '2026-12-11 19:30' } }, 'schreib'),
    R('soda-diktat-v1', { v: 1, sets: { 'a1-01': { n: 2, ts: at(0, 7), best: 92 } }, hist: [{ ts: at(0, 7), name: 'A1 · Set 01', n: 15, a1: 88.4, secs: 600 }], prog: {}, rev: {} }, 'diktat'),
    R('soda-aussprache-v1', { v: 1, u: { ue: { a: 1, h: { s: 8, t: 10, ts: at(0, 5) }, w: { 0: [86, 90, at(0, 5), null, 72], 1: [64, 64, at(0, 5), null], 2: [null, null, at(0, 5), 1], x: 'bad' } }, melodie: { s: { 0: [90, 90, at(-2, 5), null] } }, neu: { a: 1 }, 'b1-2': { a: 1, s: { 0: [70, 80, at(0, 5), null] }, r: [80, 84, at(0, 5), null, 77, 41] }, 'c1-6': { r: [null, null, at(0, 5), 1, null, 52] }, 'a2-99': { s: { 1: [null, null, 5, 1] } } },
      log: [{ t: at(0, 5), u: 'ue', k: 'h', n: 10, s: 8, sec: 90 }, { t: at(0, 5, 4), u: 'ue', k: 'w', n: 3, s: 75, sec: 180 }, { t: at(-2, 5), u: 'melodie', k: 's', n: 1, s: 0, sec: 60 }, { t: at(0, 5, 8), u: 'b1-2', k: 'r', n: 1, s: 80, sec: 100 }, { t: at(0, 5, 9), u: 'c1-6', k: 'r', n: 1, s: 0, sec: 60 }] }, 'aussprache'),
    R('soda-aussprache:set', { v: 'm', ok: 1 }, ''), R('soda-erin:v1', { g: 'x' }, ''),
    R('soda-nuance:teil', { a: { s: 7, t: 8, d: at(0, 6) }, b1: { s: 5, t: 8, d: at(-3, 6) } }, 'nuance'),
    R('soda-fehler:v1', { v: 1, it: { rwo01: [2, 1, 2, at(0, 10)], s011: [1, 0, 0, at(0, 10)], x: 'bad' }, log: [{ t: at(0, 10), m: 'p', ty: '', n: 3, s: 1, sec: 300 }, { t: at(-1, 20), m: 'w', ty: 'wo', n: 2, s: 2, sec: 120 }] }, 'fehler'),
    R('soda-satz:v1', { v: 1, it: { 'dk01.datakk': [2, 1, 1, at(0, 12)], 'dk02.datakk': [1, 0, 0, at(0, 12)], 'su01.sub': [1, 1, 1, at(-1, 21)], 'nu01.null': [1, 1, 1, at(-1, 21)], 'zz01.neu': [1, 0, 0, at(-1, 21)], x: 'bad' },
      log: [{ t: at(0, 12), m: 'p', k: 'datakk', n: 3, s: 1, sec: 240 }, { t: at(-1, 21), m: 'm', k: '', n: 3, s: 2, sec: 180 }, { t: at(-1, 21, 5), m: 'c', k: 'k05', n: 5, s: 5, sec: 200 }, { t: at(-1, 21, 9), m: 'L', k: '20', n: 4, s: 3, sec: 100 }, { t: at(-1, 21, 12), m: 'w', k: 'null', n: 1, s: 1, sec: 20 },
        { t: at(-1, 21, 15), m: 'r', k: '', n: 4, s: 3, sec: 90 }, { t: at(-1, 21, 17), m: 'r', k: 'sub', n: 2, s: 2, sec: 40 }, { t: at(-1, 21, 19), m: 'g', k: 'grund', n: 8, s: 6, sec: 200 },
        { t: at(-1, 21, 23), m: 't', k: 'k', n: 6, s: 4, sec: 120 }, { t: at(-1, 21, 26), m: 'x', k: 'b1-07', n: 9, s: 7, sec: 210 }, { t: at(-1, 21, 30), m: 'f', k: '', n: 5, s: 5, sec: 80 }],
      sch: { datakk: [1, today + 2, at(0, 12)], null: [3, 0, at(-1, 21)], x: 'bad' } }, 'satz'),
    R('soda-satz:set', { lv: ['B1'], tab: 've', in: { t: 't' } }, ''),
    R('voka-all-plan', { weeks: [{ start: 0, size: 50 }, { start: 50, size: 50 }], cur: 1 }, 'vokalab'),
    R('voka-all-w1-state', { mastery: { 0: { rated: 1 }, 1: { learned: true }, 2: {} } }, 'vokalab'),
    R('voka-all-w1-log', [
      { ts: at(0, 11), type: 'complete', msg: '학습됨 — Haus (집) · 알아요' },
      { ts: at(0, 11, 1), type: 'review', msg: '학습 필요 — Baum (나무) · 몰라요' },
      { ts: at(0, 11, 2), type: 'test', msg: '단어 테스트 — 8/10 정답' },
      { ts: at(-5, 12), type: 'sum', msg: '평가 30회', s: { d: today - 5, r: 30, ld: 5, ms: 900000, tc: 0, tn: 0 } }
    ], 'vokalab'),
    R('voka-ex-b1-plan', { weeks: [{}], cur: 0 }, 'vokalab'),
    R('voka-nvb1-plan', { weeks: [{}, {}], cur: 0 }, 'vokalab'),
    R('soda-vmp-leitner-v3', { 'auf|denken an': { b: 1, due: today + 1 }, 'an|glauben an': { b: 3, due: today + 7 }, 'für|sorgen für': { b: 0, due: today - 1 }, 'A2|옮긴 카드': { b: 1, due: today + 4, m: 1 } }, 'ausdruecke'),
    R('soda-chunking-known', { c1: true, c2: true, c3: false }, 'ausdruecke'),
    R('soda-ausdruecke:set', { m: { nomen: 'ko' }, a: 1 }, ''),
    R('sodaGZB1.v1.mt3.lesen.result', { v: 1, mod: 'lesen', finished: '2026-12-11 19:40', used: 3600, name: '민아', score: { pts: 22, max: 30 } }, 'goethe'),
    R('sodaGZB1.v1.mt4.hoeren.state', { v: 1 }, 'goethe'),
    R('zz-unknown', '1', 'other'),
    R('soda-jugend-v1', '{broken', 'jugend')
  ];
  const act = [[today, 'syntalab', 3, at(0, 17), at(0, 17, 20), 4], [today, 'hoer', 2, at(0, 8), at(0, 8, 12), 1], [today - 1, 'kuerze', 5, at(-1, 22), at(-1, 22, 9), 2],
    /* 표현 카드로 합치기 전의 이름과 뒤의 이름이 한 날에 섞여 있어도 한 자료로 */
    [today - 1, 'ausdruecke', 3, at(-1, 21), at(-1, 21, 4), 1]];
  const S = REC.summarize({ rows, act, names, now });
  const A = {}; S.apps.forEach(a => { A[a.id] = a; });
  assert.equal(A.syntalab.amount, '다 읽은 Lektion 1개 · 읽는 중 1개');
  assert.deepEqual(A.syntalab.items, ['Lektion 01 명사의 성과 관사 · 다 읽음', 'Lektion 03 격과 관사 변화 · 42% 읽음']);
  assert.equal(A.uebungen.amount, '연습 2개 · 3문항 풀이 · 교재 속 문제 2개');
  assert.deepEqual(A.uebungen.items, ['연습 01 명사의 성과 관사 · 2/38문항 · 답만 본 문항 1개', '통합 복습 1 · 1/16문항']);
  assert.equal(A.kinder.amount, '챕터 2개 · 마친 단계 2개 · 별 2개');
  assert.equal(A.basis.amount, '마친 과 1개 · 보는 중 1개 · 문제 2/3');
  assert.equal(A.basis.items[0], 'A1-1 · 1과 · 마침 12.10 · 본 순서 3개 · 문제 2/3');
  assert.equal(A.lese.amount, '텍스트 1개 · 정답률 80% · 채점 2번');
  assert.equal(A.hoer.amount, '지문 1개 · 1번 · 약 12분');
  assert.equal(A.schreib.amount, '글 1편 · 단어 7개 · 연습 1개 · 제출 1편');
  assert.equal(A.diktat.amount, '세트 1개 · 연습 1번 · 문장 15개 · 약 10분');
  assert.equal(A.aussprache.amount, '소리 2개 · 읽은 글 2개 · 듣기 정답률 80% · 말하기 6개 · 평균 78점'); assert.equal(A.aussprache.name, 'Aussprachetraining'); assert.equal(A.aussprache.sub, '발음 훈련');
  assert.deepEqual(A.aussprache.items, ['ü · 듣기 8/10 · 말하기 3개 · 평균 75점', '문장의 멜로디 · 말하기 1개 · 평균 90점', 'B1 소리 내어 읽기 · 말하기 1개 · 평균 70점 · 이어서 읽기 80점(41초)', 'C1 의심의 가치 · 이어서 읽기(52초)', 'a2-99 · 말하기 1개']);
  assert.deepEqual(S.days.reduce((l, d) => l.concat(d.apps.filter(x => x.id === 'aussprache').map(x => x.notes)), []), [['ü · 듣고 구별하기 8/10', 'ü · 낱말 3개 말하기 · 평균 75점', 'B1 소리 내어 읽기 · 이어서 읽기 80점', 'C1 의심의 가치 · 이어서 읽기'], ['문장의 멜로디 · 문장 1개 말하기']]);
  assert.equal(A.nuance.amount, '세트 1개 · 단계 2개 · 정답 12/16'); assert.deepEqual(A.nuance.items, ['Teil · A1·A2 7/8, B1 5/8']);
  assert.equal(A.fehler.amount, '푼 문장 2개 · 맞힌 문장 1개 · 정답률 33%'); assert.equal(A.fehler.name, 'Fehlerklinik'); assert.equal(A.fehler.sub, '오류 클리닉');
  assert.deepEqual(A.fehler.items, ['모든 유형 · 1/3 · 정답률 33%', '어순 · 2/2 · 정답률 100%']);
  assert.equal(A.satz.amount, '푼 문장 5개 · 맞힌 문장 3개 · 정답률 50% · 익힌 문형 1개'); assert.equal(A.satz.name, 'Satzwerkstatt'); assert.equal(A.satz.sub, '문장 강화');
  assert.deepEqual(A.satz.items, ['주어 + 동사 + 3격 + 4격 · 맞힌 문장 1/2', '그대로 잇기 · 맞힌 문장 1/1 · 익힘', '종속절 잇기 1 · 맞힌 문장 1/1', 'neu · 맞힌 문장 0/1']);
  assert.deepEqual(S.days.reduce((l, d) => l.concat(d.apps.filter(x => x.id === 'satz').map(x => x.notes)), []).reduce((l, n) => l.concat(n), []).sort(),
    ['Lektion 20 · 3/4', '그대로 잇기 · 틀린 문장 다시 1/1', '모든 문형 · 2/3', '문장 키우기 · 5/5', '주어 + 동사 + 3격 + 4격 · 1/3',
      '배운 문형 · 다시 보기 3/4', '종속절 잇기 1 · 다시 보기 2/2', '이유 말하기 · 6/8', '자주 틀리는 곳: 격과 어미 · 4/6', '쓰기 과제 b1-07의 문형 · 7/9', '빨리 말하기 · 5문장'].sort());
  assert.equal(A.vokalab.amount, '공부한 단어 2개 · 학습됨 1개');
  assert.deepEqual(A.vokalab.items, ['A1·A2 · 공부한 단어 2개 · 학습됨 1개 · 2/2주차', 'B1 시험용 · 공부한 단어 0개 · 학습됨 0개 · 1/1주차', '명사와 동사 B1 · 공부한 단어 0개 · 학습됨 0개 · 1/2주차']);
  /* 동사와 전치사는 Vokalab으로 옮겼지만, 옮기기 전에 표현 카드에서 공부한 기록은 그대로 보임(전체 = 지금의 3,160장 + 그 묶음 324장) */
  assert.equal(A.ausdruecke.amount, '카드 6장 공부 · 익힌 카드 5장 (전체 3,484장)'); assert.equal(A.ausdruecke.name, 'Ausdrücke'); assert.equal(A.ausdruecke.sub, '표현 카드');
  assert.deepEqual(A.ausdruecke.items, ['회화 패턴과 반응 · 공부한 카드 2/279장 · 익힌 카드 2장', '동사와 전치사(Vokalab으로 옮기기 전) · 공부한 카드 4/324장 · 익힌 카드 3장']);
  assert.equal(REC.summarize({ rows: [R('soda-chunking-known', { c1: true, c2: true }, 'ausdruecke'), R('soda-redemittel-leitner-v1', { c1: { b: 2, due: today + 3 }, c2: { b: 1, due: today + 1, m: 1 } }, 'ausdruecke')], act: [], names, now }).apps[0].amount,
    '카드 2장 공부 · 익힌 카드 2장 (전체 3,160장)', '옮긴 뒤에는 새 기록만 셈');
  assert.deepEqual(REC.summarize({ rows: [R('soda-adjektiv-leitner-v1', { 1: { b: 2, due: today + 3 }, 7: { b: 0, due: today } }, 'ausdruecke'), R('soda-redewendung-leitner-v1', { 12: { b: 1, due: today + 1 } }, 'ausdruecke'), R('soda-mir-leitner-v1', { 1: { b: 3, due: today + 7 }, 2: { b: 0, due: today } }, 'ausdruecke'), R('soda-muster-leitner-v1', { 5: { b: 1, due: today + 1 } }, 'ausdruecke'), R('soda-genitiv-leitner-v1', { 9: { b: 0, due: today } }, 'ausdruecke')], act: [], names, now }).apps[0].items,
    ['말끝으로 찾는 독일어 · 공부한 카드 1/410장 · 익힌 카드 1장', 'mir로 말하는 표현 · 공부한 카드 2/416장 · 익힌 카드 1장', '2격으로 굳은 말 · 공부한 카드 1/304장 · 익힌 카드 0장', '관용구 · 공부한 카드 1/556장 · 익힌 카드 1장', '형용사와 명사 · 공부한 카드 2/525장 · 익힌 카드 1장'], '새 다섯 묶음의 이름과 카드 수');
  assert.equal(REC.summarize({ rows: [], act: [[today, 'nvv', 1, 1, 2, 1]], names, now }).apps[0].amount, '서버에 남은 기록 없음', '날짜별 학습 시각만 있는 앱');
  assert.equal(A.goethe.amount, '마친 영역 1개 · 푸는 중 1개');
  assert.deepEqual(A.goethe.items, ['Goethe B1 Modelltest 3 Lesen · 22/30점 · 12.11', 'Goethe B1 Modelltest 4 Hören · 푸는 중']);
  assert.equal(A.other.amount, '저장된 기록 1개'); assert.equal(A.other.name, '그 밖의 기록');
  assert.equal(A.jugend.amount, '마친 과 0개 · 보는 중 0개', '읽지 못한 값도 화면을 멈추지 않음');
  assert.equal(A.syntalab.name, 'Syntalab'); assert.equal(A.syntalab.sub, '문법 교재');
  assert.equal(S.apps[0].id, 'syntalab', '마지막 학습이 늦은 앱부터');
  /* 날짜별 학습 */
  const D = {}; S.days.forEach(d => { D[d.day] = d; });
  const d0 = D[today], ap = {}; d0.apps.forEach(x => { ap[x.id] = x; });
  assert.equal(S.days[0].day, today);
  assert.equal(ap.syntalab.mins, 20); assert.equal(ap.syntalab.n, 3); assert.deepEqual(ap.syntalab.notes, []);
  assert.equal(ap.hoer.mins, 12, '앱이 잰 시간(12분)이 5분 칸(5분)보다 크면 앱의 시간');
  assert.deepEqual(ap.hoer.notes, ['A2 · Im Café · 처음 5/8 → 마지막 8/8']);
  assert.equal(ap.vokalab.mins, 2); assert.deepEqual(ap.vokalab.notes, ['A1·A2 · 평가 2번 · 학습됨 +1 · 테스트 8/10']);
  assert.deepEqual(ap.basis.notes, ['A1-1 · 2과']);
  assert.deepEqual(ap.lese.notes, ['B1 Text 03 「Der Mauerfall」 8/10']);
  assert.deepEqual(ap.ausdruecke.notes, ['카드 2장 확인']); assert.deepEqual(D[today - 1].apps.find(x => x.id === 'ausdruecke').notes, ['카드 1장 확인']);
  assert.ok(!S.days.some(d => d.apps.some(x => ['vmp', 'nvv', 'redemittel', 'kuerze', 'business'].includes(x.id))), '예전 카드 앱 이름은 나오지 않음');
  assert.deepEqual(D[today - 3].apps.find(x => x.id === 'basis').notes, ['A1-1 · 1과 마침']);
  assert.deepEqual(D[today - 1].apps.find(x => x.id === 'basis').notes, ['A1-1 · 1과 · 문제 2/3']);
  assert.deepEqual(D[today - 5].apps.find(x => x.id === 'vokalab').notes, ['A1·A2 · 평가 30번 · 학습됨 +5'], '앱이 줄여 둔 하루 요약');
  assert.equal(D[today - 5].apps.find(x => x.id === 'vokalab').mins, 15);
  assert.equal(D[today - 2].apps.find(x => x.id === 'goethe').mins, 60);
  const dk = D[today - 1].apps.find(x => x.id === 'ausdruecke');
  assert.equal(dk.mins, 15); assert.equal(dk.n, 8); assert.equal(dk.t0, at(-1, 21)); assert.equal(dk.t1, at(-1, 22, 9));
  assert.equal(d0.mins, d0.apps.reduce((a, x) => a + x.mins, 0));
  assert.equal(S.d30, S.days.length); assert.equal(S.dAll, S.days.length);
  assert.equal(S.last, at(0, 17, 20), '마지막 학습: 서버가 모은 학습 시각(17:20)');
  assert.equal(A.basis.last, at(0, 10), '앱이 남긴 시각이 있으면 값이 서버에 저장된 시각(12:00)보다 그 시각');
  assert.equal(A.kinder.last, at(0, 12), '시각이 없는 앱은 저장된 시각');
  assert.equal(A.vokalab.last, at(0, 11, 2), 'Vokalab: 그날 마지막 기록 시각');
  assert.deepEqual(D[today - 1].apps.find(x => x.id === 'lese').notes, ['B1 Text 03 「Der Mauerfall」 6/10']);
  const txt = JSON.stringify(S);
  for (const secret of ['민아', '하늘', '부천', 'Bucheon']) assert.ok(!txt.includes(secret), '학습자가 쓴 글·이름은 보이지 않음: ' + secret);
  assert.equal(REC.dur(75), '1시간 15분'); assert.equal(REC.dur(0.4), '1분 미만'); assert.equal(REC.dur(60), '1시간');
});
await t('날짜별 학습 시각: 1년이 지난 줄은 지움, 탈퇴하면 모두 지움', async () => {
  const today = kday(NOW);
  db.prepare("INSERT INTO act (uid, day, app, n, t0, t1, sl) VALUES (?, ?, 'lese', 1, 1, 1, '[0]')").run(B.uid, today - 400);
  db.prepare("INSERT INTO act (uid, day, app, n, t0, t1, sl) VALUES (?, ?, 'lese', 1, 1, 1, '[0]')").run('ffffffffffffffffffff', today - 400);
  await call(w, '/admin/api', { op: 'member', atok, login: 'rec.new' }, { origin: SELF });
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM act WHERE uid = ? AND day < ?').get(B.uid, today - 366).n, 0);
  await call(w, '/admin/api', { op: 'stats', atok }, { origin: SELF });
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM act WHERE day < ?').get(today - 366).n, 0);
  assert.ok(db.prepare('SELECT COUNT(*) AS n FROM act WHERE uid = ?').get(B.uid).n > 0);
  assert.equal((await call(w, '/withdraw', { tok: B.tok, pk: pk(1) })).st, 200);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM act WHERE uid = ?').get(B.uid).n, 0);
});
await t('회원관리: 명단·CSV는 예전 그대로', async () => {
  const r = await call(w, '/admin/api', { op: 'list', atok, q: 'rec.' }, { origin: SELF });
  assert.deepEqual(r.j.rows.map(x => x.login).sort(), ['rec.old']);
  assert.equal(r.j.rows[0].agree, undefined);
  const csv = (await call(w, '/admin/api', { op: 'csv', atok }, { origin: SELF })).text;
  assert.match(csv, /\r\nrec\.old,[^,\r\n]*,[^,\r\n]*,[^,\r\n]*,\d+\r\n/);
});
await t('/kv: 날짜별 학습 시각을 모아도 더 나중에 고친 값(rej)·쪽 나누기는 그대로', async () => {
  await call(w, '/kv', { tok: C.tok, now: NOW, since: 0, items: [{ k: 'soda-diktat-v1', v: '{"v":1,"new":1}', t: NOW }] });
  const r = await call(w, '/kv', { tok: C.tok, now: NOW, since: 0, items: [{ k: 'soda-diktat-v1', v: '{"v":1,"old":1}', t: NOW - 60000 }, { k: 'soda-lese-log', v: '[2]', t: NOW }] });
  assert.equal(r.st, 200, r.text);
  assert.deepEqual(r.j.rej.map(x => [x.k, x.v]), [['soda-diktat-v1', '{"v":1,"new":1}']]);
  assert.equal(db.prepare("SELECT v FROM kv WHERE sid = ? AND k = 'soda-diktat-v1'").get(C.uid).v, '{"v":1,"new":1}');
  assert.ok(r.j.rev > 0 && Array.isArray(r.j.items));
  assert.deepEqual(db.prepare('SELECT app FROM act WHERE uid = ? ORDER BY app').all(C.uid).map(x => x.app), ['diktat', 'lese']);
  assert.equal(db.prepare("SELECT n FROM act WHERE uid = ? AND app = 'diktat'").get(C.uid).n, 2, '받아들이지 않은 값도 그 시각에 공부한 것');
});
let vtok;
await t('보기 전용 표시(접속 통계 페이지): 비밀번호로 받고, 회원관리에는 쓸 수 없음', async () => {
  const api = (b, o = '') => call(w, '/admin/api', b, { origin: o });
  let r = await api({ op: 'view', pw: 'nope' }); assert.deepEqual([r.st, r.j.error, r.j.left], [401, 'pw', 9]);
  r = await api({ op: 'view', pw: env.ADMIN_PASSWORD }); vtok = r.j.vtok;
  assert.equal(r.st, 200); assert.match(vtok, /^v1\.[0-9a-z]{1,12}\.[A-Za-z0-9_-]{43}$/); assert.equal(r.j.exp, NOW + 30 * 86400000);
  assert.equal(r.j.atok, undefined);
  assert.deepEqual((await api({ op: 'viewok', vtok })).j, { ok: true });
  for (const x of ['', 'v1.zzzzzzzz.' + 'A'.repeat(43), vtok.slice(0, -1) + (vtok.endsWith('A') ? 'E' : 'A'), vtok.replace('v1.', 'a1.'), atok]) assert.deepEqual((await api({ op: 'viewok', vtok: x })).j, { ok: false }, '맞지 않는 표시');
  assert.equal((await api({ op: 'stats', atok: vtok })).st, 401, '회원관리에는 쓸 수 없음');
  assert.equal((await api({ op: 'stats', atok: vtok.replace('v1.', 'a1.') })).st, 401, '앞 글자를 바꿔도 안 됨');
  assert.equal((await api({ op: 'view', pw: env.ADMIN_PASSWORD }, ORIGIN)).st, 403, '다른 사이트에서 부르면 거절');
  const save = NOW; NOW += 30 * 86400000 + 1000; assert.deepEqual((await api({ op: 'viewok', vtok })).j, { ok: false }, '30일이 지나면 끝'); NOW = save;
  /* 틀린 횟수는 회원관리와 함께 셈 */
  for (let i = 0; i < 10; i++) await api({ op: i % 2 ? 'view' : 'login', pw: 'nope' }, i % 2 ? '' : SELF);
  assert.equal((await api({ op: 'view', pw: env.ADMIN_PASSWORD })).st, 429); NOW += 16 * 60000;
  assert.equal((await api({ op: 'view', pw: env.ADMIN_PASSWORD })).st, 200);
});
await t('탈퇴하면 접속자 카운터에 적힌 발음 채점 사용량도 지움', async () => {
  const count = makeD1(); count._db.exec('CREATE TABLE aus_nutz (who TEXT, n INTEGER); CREATE TABLE aus_name (who TEXT, name TEXT)');
  const X = (await call(w, '/signup', { login: 'aus.weg', pk: pk(1) })).j, Y = (await call(w, '/signup', { login: 'aus.bleibt', pk: pk(1) })).j;
  for (const u of [X.uid, Y.uid]) { count._db.prepare('INSERT INTO aus_nutz VALUES (?, ?)').run('m' + u, 3); count._db.prepare('INSERT INTO aus_name VALUES (?, ?)').run('m' + u, 'x'); }
  env.COUNT = count; assert.equal((await call(w, '/withdraw', { tok: X.tok, pk: pk(1) })).st, 200);
  assert.deepEqual(['aus_nutz', 'aus_name'].map(t => count._db.prepare('SELECT who FROM ' + t).all().map(x => x.who)), [['m' + Y.uid], ['m' + Y.uid]]);
  /* 그쪽이 답하지 않아도 탈퇴는 됨 */
  const err = console.error; console.error = () => {}; env.COUNT = { prepare: () => ({ bind: () => ({}) }), batch: async () => { throw new Error('down'); } };
  assert.equal((await call(w, '/withdraw', { tok: Y.tok, pk: pk(1) })).st, 200); console.error = err; delete env.COUNT;
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM members WHERE login LIKE 'aus.%'").get().n, 0);
});
await t('관리자 비밀번호를 바꾸면 전에 준 토큰은 무효', async () => {
  env.ADMIN_PASSWORD = 'another-secret-9';
  assert.deepEqual((await call(w, '/admin/api', { op: 'viewok', vtok }, { origin: '' })).j, { ok: false }, '보기 전용 표시도');
  assert.equal((await call(w, '/admin/api', { op: 'stats', atok }, { origin: SELF })).st, 401);
});

Date.now = realNow;
console.log(`\n${pass}개 통과` + (process.exitCode ? ' (실패 있음)' : ''));
