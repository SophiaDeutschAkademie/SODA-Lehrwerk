// 복습 알림 서버 시험(암호 · 서명 · 시간대 · 켜기와 끄기 · 15분마다 보내기): cd tools/counter-worker/test && node push.test.mjs ../worker.js   (Node 22.5 이상)
// 알림 회사로 나가는 요청은 env.PUSH_FETCH 로 가로채므로 실제 알림은 가지 않습니다. 본문은 이 파일의 풀기 함수(Node crypto, 서버 코드와 따로 만든 것)로 풀어 봅니다.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeD1 } from '../../members-worker/test/d1.mjs';

const file = path.resolve(process.argv[2] || '../worker.js');
const W = (await import(pathToFileURL(file).href)).default;
const P = await import(pathToFileURL(path.join(path.dirname(file), 'push.js')).href);
let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const DAY = 86400000, H = 3600000, SITE = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk/';
const u8 = s => Buffer.from(s, 'base64url');

/* ── 알림 본문 풀기(RFC 8291 · 8188): 받는 쪽 브라우저가 하는 일 ── */
function decrypt(body, ecdh, auth) {
  const b = Buffer.from(body), salt = b.subarray(0, 16), rs = b.readUInt32BE(16), idl = b[20], as = b.subarray(21, 21 + idl), ct = b.subarray(21 + idl);
  assert.ok(rs >= 18 && ct.length <= rs && idl === 65);
  const ikm = Buffer.from(crypto.hkdfSync('sha256', ecdh.computeSecret(as), auth, Buffer.concat([Buffer.from('WebPush: info\0'), ecdh.getPublicKey(), as]), 32));
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, 'Content-Encoding: aes128gcm\0', 16)), nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, 'Content-Encoding: nonce\0', 12));
  const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce);
  d.setAuthTag(ct.subarray(ct.length - 16));
  const pt = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]);
  let e = pt.length - 1; while (pt[e] === 0) e--;
  assert.equal(pt[e], 2);
  return pt.subarray(0, e).toString('utf8');
}
{ /* 풀기 함수부터 확인: RFC 8291 부록 A의 예 */
  const e = crypto.createECDH('prime256v1'); e.setPrivateKey(u8('q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94'));
  eq(decrypt(u8('DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN'), e, u8('BTBZMqHH6r4Tts7J_aSIgg')),
    'When I grow up, I want to be a watermelon', 'RFC 8291 예문');
}
let seq = 0;
function device(host = 'https://fcm.googleapis.com/fcm/send/') {
  const e = crypto.createECDH('prime256v1'); e.generateKeys();
  const auth = crypto.randomBytes(16), ep = host + 'dev' + (++seq);
  return { ep, e, auth, sub: { endpoint: ep, keys: { p256dh: e.getPublicKey().toString('base64url'), auth: auth.toString('base64url') } } };
}
{ const d = device(); eq(decrypt(await P.encrypt('안녕 😀 ü', d.sub.keys.p256dh, d.sub.keys.auth), d.e, d.auth), '안녕 😀 ü', '서버가 만든 본문을 풀 수 있음'); }

/* ── 시간대 ── */
const T = s => Date.parse(s);
eq(P.nextAt('Asia/Seoul', 1200, T('2026-12-27T10:00:00Z')), T('2026-12-27T11:00:00Z'), '서울 저녁 7시 → 오늘 8시');
eq(P.nextAt('Asia/Seoul', 1200, T('2026-12-27T11:00:00Z')), T('2026-12-28T11:00:00Z'), '서울 저녁 8시 정각 → 내일 8시');
eq(P.nextAt('Europe/Berlin', 1200, T('2026-12-27T10:00:00Z')), T('2026-12-27T19:00:00Z'), '베를린 겨울');
eq(P.nextAt('Europe/Berlin', 1200, T('2027-03-27T20:00:00Z')), T('2027-03-28T18:00:00Z'), '베를린 서머타임이 시작하는 날(3월 28일)');
eq(P.nextAt('Europe/Berlin', 1200, T('2026-10-24T20:00:00Z')), T('2026-10-25T19:00:00Z'), '베를린 서머타임이 끝나는 날(10월 25일)');
eq(P.nextAt('Europe/Berlin', 480, T('2027-03-28T00:30:00Z')), T('2027-03-28T06:00:00Z'), '바뀌는 날 아침 8시');
eq(P.nextAt('Asia/Kathmandu', 420, T('2026-12-27T00:00:00Z')), T('2026-12-27T01:15:00Z'), '45분 시차');
eq(P.nextAt('America/New_York', 1410, T('2026-12-28T04:00:00Z')), T('2026-12-28T04:30:00Z'), '뉴욕 밤 11시 30분(UTC로는 다음 날)');
eq(P.localDay('Asia/Seoul', T('2026-12-27T15:30:00Z')) - P.localDay('Asia/Seoul', T('2026-12-27T14:30:00Z')), 1, '서울 자정에 날짜가 바뀜');
eq([P.cleanTz('Asia/Seoul'), P.cleanTz('Mars/Olympus'), P.cleanTz('<x>'), P.cleanTz(3)], ['Asia/Seoul', '', '', ''], '시간대 거르기');
eq([P.clock(0), P.clock(450), P.clock(720), P.clock(1200), P.clock(1410)], ['오전 12시', '오전 7시 30분', '오후 12시', '오후 8시', '오후 11시 30분'], '시각 읽기');

/* ── 글 ── */
const M = (o, last) => { const m = P.message({ r: 0, s: 0, k: 0, w: 0, ...o }, last); return m && [m.notification.title, m.notification.body, m.notification.navigate.slice(SITE.length)]; };
eq(M({}), null, '남은 것이 없으면 알림 없음');
eq(M({ r: 12 }), ['오늘 복습할 것이 남아 있어요', '복습 문항 12개', 'wiederholung/?alarm=1'], '한 가지면 그 자료로');
eq(M({ k: 8 }), ['오늘 복습할 것이 남아 있어요', '표현 카드 8장', 'ausdruecke/?alarm=1#/heute'], '표현 카드만');
eq(M({ w: 20 }), ['오늘 외울 단어가 남아 있어요', '단어 20개', 'vokalab/?alarm=1'], '단어만');
eq(M({ r: 12, s: 2, k: 8, w: 20 }), ['오늘 복습할 것이 남아 있어요', '복습 문항 12개, 문형 2개, 표현 카드 8장, 단어 20개', '?alarm=1'], '여러 가지면 목차로');
ok(/쉬어요/.test(M({ r: 1 }, true)[1]), '마지막 알림에는 쉰다는 말');

/* ── 서버 ── */
const log = [];
let answer = () => 201;
const env = { DB: makeD1(), PUSH_FETCH: async (url, o) => { log.push({ url, ...o }); const s = answer(url); if (s === 0) throw new Error('net'); return new Response(null, { status: s }); } };
const db = env.DB._db, O = 'https://sophiadeutschakademie.github.io', UA = 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const call = async (m, p, body, h = {}) => { const r = await W.fetch(new Request('https://soda-counter.example' + p, { method: m, body: body == null ? undefined : JSON.stringify(body), headers: { Origin: O, 'User-Agent': UA, ...h } }), env); return [r.status, await r.json(), r]; };
const say = console.log; console.log = () => {};   /* 15분마다 적는 줄은 시험에서 보이지 않게 */
const realNow = Date.now; let clockNow = T('2026-12-27T09:00:00Z');   /* 서울 저녁 6시 */
Date.now = () => clockNow;
const run = async t => { clockNow = t; log.length = 0; await W.scheduled({}, env); return log.length; };
const G = i => String(i).padStart(32, 'a').replace(/[^0-9a-f]/g, 'b');
const d0 = P.localDay('Asia/Seoul', clockNow), row = d => db.prepare('SELECT * FROM push_sub WHERE ep = ?').get(d.ep);

let [s, j, r] = await call('GET', '/push/key');
ok(s === 200 && Buffer.from(j.key, 'base64url').length === 65 && Buffer.from(j.key, 'base64url')[0] === 4, '공개 열쇠');
ok(r.headers.get('access-control-allow-origin') === O, 'CORS');
const KEY = j.key;
{ /* 다른 isolate 에서도 같은 열쇠 */
  const W2 = (await import(pathToFileURL(file).href + '?isolate=2')).default;
  eq((await (await W2.fetch(new Request('https://soda-counter.example/push/key', { headers: { Origin: O } }), env)).json()).key, KEY, '열쇠는 하나');
}

/* 켜기 + 확인 알림 */
const A = device(), gA = G(1);
[s, j] = await call('POST', '/push/on', { g: gA, sub: A.sub, tz: 'Asia/Seoul', at: 1200, hi: 1, due: { d0, r: [3, 5, 5], s: [0, 1, 1], k: [0, 0, 2], v: null } });
ok(s === 200 && j.ok && j.at === 1200 && j.nx === T('2026-12-27T11:00:00Z'), '켜기 ' + JSON.stringify(j));
ok(log.length === 1 && log[0].url === A.ep && log[0].method === 'POST', '확인 알림 한 번');
let m = JSON.parse(decrypt(log[0].body, A.e, A.auth));
eq([m.web_push, m.notification.title, m.notification.body, m.notification.navigate], [8030, '복습 알림을 켰어요', '복습할 것이 남은 날 오후 8시에 알려 드려요.', SITE + 'wiederholung/'], '확인 알림 글');
{ /* 머리글과 서명 */
  const h = log[0].headers, [, t, k] = /^vapid t=([^,]+), k=(.+)$/.exec(h.Authorization), [a, b, c] = t.split('.'), pl = JSON.parse(u8(b));
  eq([h['Content-Encoding'], h.TTL, h.Urgency, k, JSON.parse(u8(a)).alg, pl.aud, pl.sub], ['aes128gcm', '21600', 'normal', KEY, 'ES256', 'https://fcm.googleapis.com', SITE], '머리글');
  ok(h.Topic.length <= 32 && /^[\w-]+$/.test(h.Topic) && pl.exp * 1000 - clockNow <= DAY && pl.exp * 1000 > clockNow, '주제 · 기한');
  const raw = Buffer.from(KEY, 'base64url'), pub = crypto.createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') } });
  ok(crypto.verify('sha256', Buffer.from(a + '.' + b), { key: pub, dsaEncoding: 'ieee-p1363' }, u8(c)), 'JWT 서명이 공개 열쇠와 맞음');
}

/* 정한 시각에 한 번만, 그날 남은 것이 있을 때만 */
eq(await run(T('2026-12-27T10:45:00Z')), 0, '시각 전에는 보내지 않음');
eq(await run(T('2026-12-27T11:00:02Z')), 1, '시각이 되면 보냄');
m = JSON.parse(decrypt(log[0].body, A.e, A.auth)).notification;
eq([m.title, m.body, m.navigate], ['오늘 복습할 것이 남아 있어요', '복습 문항 3개', SITE + 'wiederholung/?alarm=1'], '첫날 글');
eq(await run(T('2026-12-27T11:15:02Z')), 0, '같은 날 두 번 보내지 않음');
eq([row(A).miss, row(A).nx], [1, T('2026-12-28T11:00:00Z')], '열지 않은 횟수 1 · 다음 날');
eq(await run(T('2026-12-28T11:00:02Z')), 1, '다음 날');
eq(JSON.parse(decrypt(log[0].body, A.e, A.auth)).notification.body, '복습 문항 5개, 문형 1개', '둘째 날은 그날까지 밀린 수');

/* 학습 화면이 남은 수를 다시 보냄: 마친 날에는 보내지 않고 횟수도 0으로 */
clockNow = T('2026-12-29T02:00:00Z');
[s, j] = await call('POST', '/push/due', { g: gA, due: { d0: d0 + 2, r: [0, 0, 4], s: [0, 0, 0], k: [0, 0, 0], v: null } });
ok(s === 200 && j.on === 1 && row(A).miss === 0, '남은 수 받음');
eq(await run(T('2026-12-29T11:00:02Z')), 0, '복습을 마친 날에는 알림 없음');
eq([row(A).miss, row(A).nx], [0, T('2026-12-30T11:00:00Z')], '보내지 않은 날은 횟수에 넣지 않음');
eq(await run(T('2026-12-30T11:00:02Z')), 0, '이튿날도 없음');
eq(await run(T('2026-12-31T11:00:02Z')), 1, '다시 볼 문항이 생긴 날');

/* 열지 않으면 3번 뒤로는 일주일에 한 번, 6번이면 멈춤, 다시 열면 이어짐 */
let days = [], t = T('2027-01-01T11:00:02Z');
for (let i = 0; i < 60; i++) if (await run(t + i * DAY)) days.push(i + 1);
eq(days, [1, 2, 9, 16, 23], '날마다 두 번 더 → 일주일에 한 번 세 번');
eq([row(A).miss, row(A).nx], [6, null], '여섯 번째 뒤에는 쉼');
clockNow = t + 61 * DAY;
await call('POST', '/push/due', { g: gA, due: { d0: P.localDay('Asia/Seoul', clockNow), r: [2], s: [], k: [], v: null } });
ok(row(A).miss === 0 && row(A).nx > clockNow, '다시 열면 알림도 다시');
eq(await run(row(A).nx + 1000), 1, '다시 보냄');

/* 단어: 하루 목표에서 오늘 학습한 수를 뺌, 두 기기의 값은 나중에 연 쪽 */
clockNow = T('2027-03-10T03:00:00Z');
const D0 = P.localDay('Asia/Seoul', clockNow), B1 = device(), B2 = device('https://web.push.apple.com/'), gB = G(2);
await call('POST', '/push/on', { g: gB, sub: B1.sub, tz: 'Asia/Seoul', at: 1260, due: { d0: D0, r: [], s: [], k: [], v: [20, D0, 5, clockNow - 1000] } });
await call('POST', '/push/on', { g: gB, sub: B2.sub, tz: 'Europe/Berlin', at: 1260 });
[s, j] = await call('POST', '/push/due', { g: gB, due: { d0: D0, r: [], s: [], k: [], v: [20, D0 - 1, 3, clockNow - DAY] } });
eq(j.on, 2, '같은 묶음의 기기 두 대');
eq(await run(T('2027-03-10T12:00:02Z')), 2, '서울 21시: 이 기기와, 밀려 있던 A 기기');
m = log.find(x => x.url === B1.ep);
eq(JSON.parse(decrypt(m.body, B1.e, B1.auth)).notification.body, '단어 15개', '오늘 5개 했으면 15개 남음');
await call('POST', '/push/due', { g: gB, due: { d0: D0, r: [], s: [], k: [], v: [20, D0, 20, clockNow] } });
eq(await run(T('2027-03-10T20:00:02Z')), 0, '베를린 21시: 컴퓨터에서 목표를 채웠으면 휴대폰에도 보내지 않음');
eq(P.dueOn({ d0: 10, r: [1], s: [], k: [], v: [20, 10, 0, 0] }, 40, 15 * DAY), { r: 1, s: 0, k: 0, w: 0 }, 'Vokalab 을 2주 넘게 열지 않으면 단어는 뺌');

/* Vokalab 쉬는 날: 날마다의 하루 목표(q). 쉬는 날(0)에는 단어를 알리지 않음 */
{
  const v = [10, 10, 4, 10 * DAY], b = { d0: 20, r: [], s: [], k: [], v: [10, 20, 0, 20 * DAY] }, now = 20 * DAY + 5;
  eq([10, 11, 12, 13].map(d => P.dueOn({ d0: 10, r: [], s: [], k: [], v, q: [10, 12, 0, 14] }, d, 11 * DAY).w), [8, 0, 14, 10], '그날의 하루 목표 − 그날 학습한 수, 적힌 날이 지나면 v 의 하루 목표');
  eq(P.cleanDue({ ...b, q: [20, 12, 0] }, now).q, [20, 12, 0], '하루 목표 받기');
  ok([[20], [20, -1], [20, 5000], [30, 1], 'x', { 0: 20 }].every(q => !('q' in P.cleanDue({ ...b, q }, now))) && !('q' in P.cleanDue({ ...b, v: null, q: [20, 1] }, now)), '꼴이 틀린 것은 버림');
  const A = { v: [10, 20, 0, 5], q: [20, 12, 0] }, B = { v: [10, 20, 0, 9] };
  eq([P.mergeDue(A, { ...B }).q, P.mergeDue(B, { ...A }).q, P.mergeDue({ ...A, v: B.v }, { v: A.v }).q], [undefined, undefined, A.q], '두 기기: 나중에 연 쪽의 하루 목표와 쉬는 날을 함께');
  const R = device(), gR = G(8);
  clockNow = T('2027-03-11T03:00:00Z');
  const d = P.localDay('Asia/Seoul', clockNow), got = () => { const x = log.find(y => y.url === R.ep); return x ? JSON.parse(decrypt(x.body, R.e, R.auth)).notification.body : ''; };
  await call('POST', '/push/on', { g: gR, sub: R.sub, tz: 'Asia/Seoul', at: 1260, due: { d0: d, r: [], s: [], k: [], v: [10, d, 0, clockNow], q: [d, 0, 12] } });
  await run(T('2027-03-11T12:00:02Z'));
  eq(got(), '', '쉬는 날에는 알림 없음');
  await run(T('2027-03-12T12:00:02Z'));
  eq(got(), '단어 12개', '이튿날은 그 주의 하루 목표');
  await call('POST', '/push/off', { ep: R.ep });
}

/* 시각 바꾸기 · 읽기 · 끄기 */
[s, j] = await call('POST', '/push/on', { g: gA, sub: A.sub, tz: 'Asia/Seoul', at: 450 });
eq([j.at, new Date(row(A).nx).toISOString().slice(11, 16)], [450, '22:30'], '오전 7시 30분으로 바꿈');
[s, j] = await call('POST', '/push/on', { g: gA, sub: A.sub, tz: 'Asia/Seoul' });
eq(j.at, 450, '시각을 주지 않으면 그대로');
[s, j] = await call('POST', '/push/get', { ep: A.ep });
eq([j.on, j.at, j.g], [1, 450, gA], '설정 읽기');
[s, j] = await call('POST', '/push/off', { ep: A.ep });
ok(s === 200 && !row(A) && !db.prepare('SELECT 1 FROM push_due WHERE g = ?').get(gA), '끄면 기기와 복습 수를 모두 지움');
[s, j] = await call('POST', '/push/get', { ep: A.ep });
eq(j.on, 0, '꺼짐');
[s, j] = await call('POST', '/push/due', { g: gA, due: { d0: P.localDay('Asia/Seoul', clockNow), r: [1], s: [], k: [], v: null } });
ok(j.on === 0 && !db.prepare('SELECT 1 FROM push_due WHERE g = ?').get(gA), '켠 기기가 없으면 적지 않음');

/* 알림 주소가 새로 바뀐 기기: 예전 것을 지움 */
const C1 = device(), C2 = device(), gC = G(3);
[s, j] = await call('POST', '/push/on', { g: gC, sub: C1.sub, tz: 'Asia/Seoul', at: 1200 });
await call('POST', '/push/on', { g: gC, sub: C2.sub, tz: 'Asia/Seoul', at: 1200, was: j.id });
ok(!row(C1) && row(C2), '예전 주소를 지움');

{ /* 브라우저가 스스로 주소를 바꾼 경우(erinnerung-sw.js) */
  const X = device(), Y = device(), gX = G(7);
  await call('POST', '/push/on', { g: gX, sub: X.sub, tz: 'Europe/Berlin', at: 1110 });
  const x = row(X);
  eq((await call('POST', '/push/move', { old: X.ep, sub: Y.sub }))[0], 200, '주소 옮기기');
  eq([!!row(X), row(Y).g, row(Y).at, row(Y).tz, row(Y).nx], [false, gX, 1110, 'Europe/Berlin', x.nx], '설정을 그대로 가지고 옮김');
  eq((await call('POST', '/push/move', { old: 'https://fcm.googleapis.com/fcm/send/none', sub: device().sub }))[0], 200, '모르는 주소는 아무것도 하지 않음');
  eq(db.prepare('SELECT COUNT(*) AS n FROM push_sub WHERE g = ?').get(gX).n, 1, '한 대 그대로');
}

/* 없어진 기기 · 잠깐의 오류 */
clockNow = T('2027-04-01T03:00:00Z');
const due1 = { d0: P.localDay('Asia/Seoul', clockNow), r: [1], s: [], k: [], v: null };
await call('POST', '/push/due', { g: gC, due: due1 });
const nx0 = P.nextAt('Asia/Seoul', 1200, clockNow);
db.prepare('UPDATE push_sub SET nx = ? WHERE ep = ?').run(nx0, C2.ep);
db.prepare('DELETE FROM push_sub WHERE ep <> ?').run(C2.ep);
answer = () => 503;
eq(await run(nx0 + 1000), 1, '오류 답');
eq([row(C2).fail, row(C2).miss], [1, 0], '실패 1 · 열지 않은 횟수는 그대로');
eq([await run(nx0 + 15 * 60000 + 1000), await run(nx0 + 30 * 60000 + 1000), await run(nx0 + 45 * 60000 + 1000)], [1, 1, 0], '15분마다 두 번 더, 그 뒤에는 다음 날');
answer = () => 0;
eq(await run(nx0 + DAY + 1000), 1, '인터넷 오류도 실패로 셈');
ok(row(C2).fail === 4, '실패 4');
answer = () => 201;
eq(await run(nx0 + DAY + 16 * 60000), 1, '다시 되면 보냄');
eq([row(C2).fail, row(C2).miss], [0, 1], '실패 수를 되돌림');
answer = () => 410;
eq(await run(nx0 + 2 * DAY + 1000), 1, '없어진 기기');
ok(!row(C2), '지움');
answer = () => 403;
[s, j] = await call('POST', '/push/on', { g: gC, sub: C2.sub, tz: 'Asia/Seoul', at: 1200, hi: 1 });
ok(s === 502 && j.status === 403 && !row(C2), '확인 알림이 실패하면 켜지 않음');
answer = () => 201;

/* 겹친 실행에도 한 번만 */
const E = device(), gE = G(4);
clockNow = T('2027-05-01T03:00:00Z');
await call('POST', '/push/on', { g: gE, sub: E.sub, tz: 'Asia/Seoul', at: 1200, due: { d0: P.localDay('Asia/Seoul', clockNow), r: [1], s: [], k: [], v: null } });
clockNow = T('2027-05-01T11:00:05Z'); log.length = 0;
await Promise.all([W.scheduled({}, env), W.scheduled({}, env)]);
eq(log.length, 1, '동시에 두 번 실행돼도 한 번만');

/* 거르기 */
const bad = async (b, h) => (await call('POST', '/push/on', { g: gE, tz: 'Asia/Seoul', at: 1200, ...b }, h))[0];
const F = device();
eq([await bad({ sub: { ...F.sub, endpoint: 'https://example.com/x' } }), await bad({ sub: { ...F.sub, endpoint: 'http://fcm.googleapis.com/x' } }), await bad({ sub: { ...F.sub, endpoint: 'https://fcm.googleapis.com.evil.com/x' } }),
  await bad({ sub: { ...F.sub, endpoint: 'https://u:p@fcm.googleapis.com/x' } }), await bad({ sub: { ...F.sub, endpoint: 'https://fcm.googleapis.com:8443/x' } }), await bad({ sub: { ...F.sub, endpoint: 'https://127.0.0.1/x' } })],
[400, 400, 400, 400, 400, 400], '알림 회사가 아닌 주소');
eq([await bad({ sub: { endpoint: F.ep, keys: { p256dh: 'AAAA', auth: F.sub.keys.auth } } }), await bad({ sub: { endpoint: F.ep, keys: { p256dh: F.sub.keys.p256dh, auth: 'AA' } } }), await bad({ sub: null }), await bad({ g: 'x', sub: F.sub })], [400, 400, 400, 400], '잘못된 열쇠 · 묶음');
for (const h of ['https://web.push.apple.com/Qx', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://wns2-par02p.notify.windows.com/w/?token=x', 'https://jmt17.google.com/fcm/send/x']) {
  const d = device(); eq(await bad({ sub: { ...d.sub, endpoint: h } }), 200, h);
}
eq((await call('POST', '/push/due', { g: gE, due: { d0: 5, r: [1] } }))[0], 400, '날짜가 맞지 않는 복습 수');
eq((await call('POST', '/push/on', { g: gE, sub: F.sub, tz: 'Asia/Seoul', at: 1200 }, { 'User-Agent': 'Googlebot/2.1' }))[0], 403, '로봇');
eq((await call('POST', '/push/key'))[0], 404, '없는 주소');
{ const r0 = await W.fetch(new Request('https://soda-counter.example/push/on', { method: 'POST', body: '{', headers: { Origin: O, 'User-Agent': UA } }), env); eq(r0.status, 400, 'JSON 이 아님'); }
{ const r0 = await W.fetch(new Request('https://soda-counter.example/push/on', { method: 'POST', body: '{}', headers: { Origin: 'https://evil.example', 'User-Agent': UA } }), env); eq(r0.status, 403, '다른 사이트에서 온 요청'); }
{ /* 한 묶음의 기기는 10대까지 */
  const g = G(5);
  for (let i = 0; i < 12; i++) { clockNow += 1000; await call('POST', '/push/on', { g, sub: device().sub, tz: 'Asia/Seoul', at: 1200 }); }
  eq(db.prepare('SELECT COUNT(*) AS n FROM push_sub WHERE g = ?').get(g).n, 10, '기기 10대까지');
}
{ /* 많은 기기: 100대가 넘어도 한 번에 */
  const g = G(6), ins = db.prepare('INSERT INTO push_sub (id, g, ep, p256, auth, tz, at, nx, miss, fail, made) VALUES (?, ?, ?, ?, ?, ?, 1200, ?, 0, 0, 0)');
  db.exec('DELETE FROM push_sub');
  clockNow = T('2027-06-01T03:00:00Z');
  for (let i = 0; i < 230; i++) { const d = device(); ins.run('x' + i, g, d.ep, d.sub.keys.p256dh, d.sub.keys.auth, 'Asia/Seoul', clockNow); }
  db.prepare('INSERT INTO push_due (g, due, upd) VALUES (?, ?, ?)').run(g, JSON.stringify({ d0: P.localDay('Asia/Seoul', clockNow), r: [1], s: [], k: [], v: null }), clockNow);
  eq(await run(clockNow + 1000), 230, '230대 모두');
}

{ /* 점검(/push/check): 파이어폭스 알림 서버를 흉내 낸 것에 접속해 스스로에게 보내고 받음 */
  let on = null, reg = null; const sent = [];
  const back = m => queueMicrotask(() => on({ data: JSON.stringify(m) }));
  env.PUSH_WS = async () => ({ status: 101, webSocket: { accept() {}, close() {}, addEventListener: (k, f) => { on = f; }, send: t => {
    const m = JSON.parse(t); sent.push(m.messageType);
    if (m.messageType === 'hello') back({ messageType: 'hello', status: 200, uaid: 'u' });
    if (m.messageType === 'register') { reg = m; back({ messageType: 'register', status: 200, channelID: m.channelID, pushEndpoint: 'https://updates.push.services.mozilla.com/wpush/v2/test' }); }
  } } });
  const keep = env.PUSH_FETCH;
  env.PUSH_FETCH = async (url, o) => { back({ messageType: 'notification', channelID: reg.channelID, version: 'v', data: Buffer.from(o.body).toString('base64url'), headers: { encoding: 'aes128gcm' } }); return new Response(null, { status: 201 }); };
  const [cs, cj] = await call('GET', '/push/check');
  eq([cs, cj.ok, cj.step, cj.host], [200, true, 'done', 'updates.push.services.mozilla.com'], '점검 ' + JSON.stringify(cj));
  eq([sent, reg.key], [['hello', 'register', 'ack', 'unregister'], KEY], '접속 순서와 열쇠');
  eq((await call('GET', '/push/check'))[1].cached, true, '10분 동안 다시 씀');
  env.PUSH_FETCH = keep;
}

/* 눌러서 들어온 수 · 통계 페이지 */
await call('POST', '/push/hit', {});
const html = await (await W.fetch(new Request('https://soda-counter.example/report?range=all', { headers: { Cookie: 'soda_view=v1.zzzzzzz.' + 'V'.repeat(43) } }), { ...env, MEMBERS: { fetch: async () => new Response('{"ok":true}') } })).text();
ok(/복습 알림을 켜 둔 기기/.test(html) && /보낸 알림 \d/.test(html) && /눌러서 들어온 것 1건/.test(html), '통계 페이지');
ok(!JSON.stringify(db.prepare('SELECT * FROM push_day').all()).includes('null'), '날짜별 수');
Date.now = realNow;
say(`복습 알림 시험 ${n}개 통과`);
