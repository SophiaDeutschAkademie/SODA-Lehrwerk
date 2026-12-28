/* SODA 복습 알림 — 접속자 카운터 Worker(soda-counter) 안에 있는 알림 서버. worker.js 가 불러 씁니다.
   설명은 저장소 README 의 「복습 알림」에 있습니다. 화면은 assets/lern/erinnerung.js, 기기에서 알림을 띄우는 것은 assets/lern/erinnerung-sw.js.

   하는 일
   - 학습자가 알림을 켜면 그 브라우저의 알림 주소와 열쇠, 시간대, 알림 시각, 앞으로 2주 동안 날마다 복습할 수를 적어 둡니다.
   - 15분마다(wrangler.jsonc 의 triggers.crons) 알림 시각이 된 기기를 찾아, 그날 복습할 것이 남아 있을 때만 알림을 보냅니다.
   - 학습 화면을 떠날 때마다 화면이 남은 수를 다시 보내므로, 그날 복습을 마친 사람에게는 보내지 않습니다.
   - 알림을 받고도 열지 않은 것이 3번 이어지면 그 뒤로는 일주일에 한 번, 6번 이어지면 다음에 열 때까지 보내지 않습니다.

   주소(모두 POST 이고 본문은 JSON 글자. 화면이 닫히는 순간에도 보낼 수 있게 Content-Type 은 text/plain)
     GET  /push/key  { key }                                  알림을 켤 때 브라우저에 주는 공개 열쇠(VAPID)
     GET  /push/check { ok, … }                               점검: 파이어폭스의 알림 서버에 시험용 기기를 하나 만들어 실제로 보내고 받아 풀어 봄
     POST /push/on   { g, sub, tz, at?, due?, hi?, was? }     켜기 · 시각 바꾸기. hi 가 있으면 확인 알림을 바로 하나 보냄
     POST /push/due  { g, due }                               남은 수 알리기(학습 화면이 보냄)
     POST /push/get  { ep }                                   이 기기의 설정 읽기
     POST /push/off  { ep }                                   끄기
     POST /push/move { old, sub }                             브라우저가 알림 주소를 새로 만들었을 때(erinnerung-sw.js 가 보냄)
     POST /push/hit  {}                                       알림을 눌러 들어온 수 세기

   저장하는 것: 알림 주소(브라우저 회사가 준 주소)와 열쇠, 시간대, 알림 시각, 날마다 복습할 수, 무작위 묶음 번호 g(같은 학습자의 기기를 잇는 값), 보낸 시각과 횟수.
   이름 · 아이디 · 접속자 번호 · 무엇을 틀렸는지는 받지도 적지도 않습니다. */

const DAY = 86400000;
const SITE = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk/';
const TTL_S = 6 * 3600;                 /* 기기가 꺼져 있으면 6시간까지만 기다렸다가 버림(다음 날 아침에 어제 알림이 오지 않게) */
const WORDS_REST = 14 * DAY;            /* Vokalab 을 이보다 오래 열지 않았으면 단어는 알림에 넣지 않음(목차의 「오늘 할 것」과 같음) */
const WEEKLY = 3, STOP = 6;             /* 열지 않고 지나간 알림이 이만큼 이어지면: 일주일에 한 번 → 멈춤 */
const MAX_G = 10;                       /* 한 묶음의 기기 수 */
/* 알림을 받아 주는 브라우저 회사의 주소만 받습니다(다른 주소로 요청을 보내게 하는 데 쓰이지 않게).
   크롬 · 삼성 인터넷 · 엣지(안드로이드) = Google, 사파리 · 아이폰 = Apple, 파이어폭스 = Mozilla, 엣지(윈도우) = Microsoft */
const HOSTS = /^(fcm\.googleapis\.com|jmt17\.google\.com|android\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/;

/* ───────── 글자 · 숫자 ───────── */
const enc = new TextEncoder();
const num = x => { x = Number(x); return Number.isFinite(x) ? x : 0; };
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
export function b64(buf) {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function unb64(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  const b = atob(s + '==='.slice((s.length + 3) % 4)), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}
async function idOf(ep) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(ep)))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 40);
}

/* ───────── 표 ───────── */
export const PUSH_TABLES = [
  /* 알림을 켠 기기마다 한 줄. id = 알림 주소의 해시, at = 알림 시각(그 시간대의 0시부터 분), nx = 다음에 볼 시각(비어 있으면 다음에 열 때까지 보내지 않음),
     miss = 보낸 뒤 한 번도 열지 않은 횟수, fail = 이어서 실패한 횟수 */
  "CREATE TABLE IF NOT EXISTS push_sub (id TEXT PRIMARY KEY, g TEXT NOT NULL, ep TEXT NOT NULL, p256 TEXT NOT NULL, auth TEXT NOT NULL, tz TEXT NOT NULL, at INTEGER NOT NULL, nx INTEGER, miss INTEGER NOT NULL DEFAULT 0, fail INTEGER NOT NULL DEFAULT 0, made INTEGER NOT NULL, sent INTEGER)",
  'CREATE INDEX IF NOT EXISTS push_sub_nx ON push_sub (nx)',
  'CREATE INDEX IF NOT EXISTS push_sub_g ON push_sub (g)',
  /* 묶음마다 앞으로 복습할 수(JSON, 아래 cleanDue) */
  'CREATE TABLE IF NOT EXISTS push_due (g TEXT PRIMARY KEY, due TEXT NOT NULL, upd INTEGER NOT NULL)',
  /* 서버의 열쇠(VAPID). 처음 쓸 때 스스로 만들어 적습니다. 지우면 이미 켠 기기에 알림이 가지 않습니다 */
  'CREATE TABLE IF NOT EXISTS push_key (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
  /* 학습일별: 보낸 알림 · 눌러서 들어온 수 · 켠 수 · 끈 수 */
  'CREATE TABLE IF NOT EXISTS push_day (day INTEGER PRIMARY KEY, sent INTEGER NOT NULL DEFAULT 0, hit INTEGER NOT NULL DEFAULT 0, turn_on INTEGER NOT NULL DEFAULT 0, turn_off INTEGER NOT NULL DEFAULT 0)'
];

/* ───────── 시간대 ───────── */
const FMT = {};
function fmtOf(tz) {
  return FMT[tz] || (FMT[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
}
export function cleanTz(tz) {
  if (typeof tz !== 'string' || tz.length > 60 || !/^[A-Za-z0-9_+\-/]+$/.test(tz)) return '';
  try { fmtOf(tz); return tz; } catch (e) { return ''; }
}
/* 그 시각에 그 시간대가 UTC보다 몇 분 앞서는지 */
function offMin(tz, t) {
  const p = {};
  for (const x of fmtOf(tz).formatToParts(new Date(t))) p[x.type] = +x.value;
  return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / 60000) * 60000) / 60000);
}
/* 현지 날짜 번호(화면의 assets/lern/core.js dnum 과 같은 셈) */
export function localDay(tz, t) { return Math.floor((t + offMin(tz, t) * 60000) / DAY); }
/* 현지 날짜 day 의 at 분을 UTC 시각으로. 서머타임이 바뀌는 날도 맞게 두 번 셈 */
function atOn(tz, day, at) {
  const w = day * DAY + at * 60000, o = offMin(tz, w - offMin(tz, w) * 60000);
  return w - o * 60000;
}
export function nextAt(tz, at, now) {
  const d = localDay(tz, now);
  for (let i = 0; i < 3; i++) { const t = atOn(tz, d + i, at); if (t > now) return t; }
  return now + DAY;
}

/* ───────── 복습할 수 ─────────
   { d0: 첫날의 날짜 번호, r: [틀린 문항 · 내 단어], s: [다시 볼 문형], k: [표현 카드], v: [하루 목표 단어, 센 날, 그날 학습한 수, Vokalab 을 연 시각] | null }
   r · s · k 는 첫날부터 하루에 하나씩, 그날까지 밀린 것을 더한 수입니다(그동안 아무것도 하지 않았을 때).
   q: [첫날의 날짜 번호, 그날의 하루 목표, 다음 날의 하루 목표, …] Vokalab 쉬는 날을 정한 사람만. 쉬는 날은 0 이고, 없거나 그 밖의 날은 v 의 하루 목표 */
export function cleanDue(x, now) {
  x = x && typeof x === 'object' ? x : {};
  const list = a => (Array.isArray(a) ? a : []).slice(0, 31).map(n => Math.max(0, Math.min(9999, Math.round(num(n)))));
  const o = { d0: Math.round(num(x.d0)), r: list(x.r), s: list(x.s), k: list(x.k), v: null };
  const today = Math.floor(now / DAY);
  if (Math.abs(o.d0 - today) > 2) return null;
  if (Array.isArray(x.v)) {
    const v = x.v.map(num);
    if (v[0] > 0 && v[0] < 2000 && v[3] > 0 && v[3] < now + DAY) o.v = [Math.round(v[0]), Math.round(v[1]), Math.max(0, Math.round(v[2])), v[3]];
  }
  if (o.v && Array.isArray(x.q) && x.q.length > 1) {
    const q = x.q.slice(0, 32).map(n => Math.round(num(n)));
    if (Math.abs(q[0] - o.d0) <= 2 && q.slice(1).every(n => n >= 0 && n < 2000)) o.q = q;
  }
  return o;
}
/* 두 기기가 같은 묶음이면 단어(Vokalab 의 오늘 값은 기기마다 따로 있음)는 더 나중에 연 쪽을 남깁니다 */
export function mergeDue(old, neu) {
  if (old && old.v && (!neu.v || old.v[3] > neu.v[3])) { neu.v = old.v; if (old.q) neu.q = old.q; else delete neu.q; }
  return neu;
}
export function dueOn(due, day, now) {
  const at = a => a.length ? a[Math.max(0, Math.min(a.length - 1, day - due.d0))] : 0;
  let w = 0;
  if (due.v && now - due.v[3] < WORDS_REST) {
    const i = due.q ? day - due.q[0] + 1 : 0, goal = i > 0 && i < due.q.length ? due.q[i] : due.v[0];
    w = due.v[1] === day ? Math.max(0, goal - due.v[2]) : goal;
  }
  return { r: at(due.r), s: at(due.s), k: at(due.k), w };
}
/* 알림 글. 한 가지만 남았으면 그 자료로, 여러 가지면 목차의 홈(오늘 할 것)으로 갑니다.
   주소의 ?alarm=1 은 눌러서 들어온 수를 세는 표시입니다(화면의 erinnerung.js 가 /push/hit 로 세고 주소에서 지움) */
export function message(n, last) {
  const p = [];
  if (n.r) p.push(['복습 문항 ' + n.r + '개', 'wiederholung/']);
  if (n.s) p.push(['문형 ' + n.s + '개', 'satzwerkstatt/#/heute']);
  if (n.k) p.push(['표현 카드 ' + n.k + '장', 'ausdruecke/#/heute']);
  if (n.w) p.push(['단어 ' + n.w + '개', 'vokalab/']);
  if (!p.length) return null;
  const words = p.length === 1 && n.w;
  return note(words ? '오늘 외울 단어가 남아 있어요' : '오늘 복습할 것이 남아 있어요',
    p.map(x => x[0]).join(', ') + (last ? '\n다음에 열 때까지 알림을 쉬어요.' : ''), (p.length === 1 ? p[0][1] : '').replace(/(#|$)/, '?alarm=1$1'));
}
/* 사파리 18.4부터는 이 꼴(Declarative Web Push)이면 브라우저가 직접 띄우고, 다른 브라우저는 erinnerung-sw.js 가 읽어 띄웁니다 */
function note(title, body, path) {
  return { web_push: 8030, notification: { title, body, lang: 'ko', dir: 'ltr', navigate: SITE + path } };
}

/* ───────── 보내기: VAPID(RFC 8292) + 본문 암호(RFC 8291 · 8188 aes128gcm) ───────── */
let KEYS = null;
async function keysOf(env) {
  if (KEYS && KEYS.db === env.DB) return KEYS;
  const read = () => env.DB.prepare("SELECT v FROM push_key WHERE k = 'vapid'").first();
  let row = await read();
  if (!row) {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const j = await crypto.subtle.exportKey('jwk', kp.privateKey);
    await env.DB.prepare("INSERT OR IGNORE INTO push_key (k, v) VALUES ('vapid', ?1)").bind(JSON.stringify({ kty: j.kty, crv: j.crv, x: j.x, y: j.y, d: j.d })).run();
    row = await read();                 /* 두 곳에서 동시에 만들었어도 먼저 적힌 것을 함께 씀 */
  }
  const jwk = JSON.parse(row.v);
  KEYS = { db: env.DB, priv: await crypto.subtle.importKey('jwk', { ...jwk, ext: true }, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']),
    pub: b64(cat(Uint8Array.of(4), unb64(jwk.x), unb64(jwk.y))), jwt: {} };
  return KEYS;
}
export async function pushKey(env) { return (await keysOf(env)).pub; }
/* 서명한 표(JWT)는 받는 회사마다 12시간짜리를 만들어 두고 다시 씁니다(Apple 은 한 시간에 한 번보다 자주 새로 만들지 말라고 함) */
async function jwtFor(env, aud, now) {
  const K = await keysOf(env), k = 'jwt:' + aud, s = Math.floor(now / 1000);
  let c = K.jwt[aud];
  if (!c) { const row = await env.DB.prepare('SELECT v FROM push_key WHERE k = ?1').bind(k).first(); if (row) { try { c = JSON.parse(row.v); } catch (e) { c = null; } } }
  if (!c || c.pub !== K.pub || c.exp - s < 3600 || c.exp - s > 86000) {
    const exp = s + 12 * 3600, part = o => b64(enc.encode(JSON.stringify(o)));
    const data = part({ typ: 'JWT', alg: 'ES256' }) + '.' + part({ aud, exp, sub: SITE });
    c = { t: data + '.' + b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, K.priv, enc.encode(data))), exp, pub: K.pub };
    await env.DB.prepare('INSERT INTO push_key (k, v) VALUES (?1, ?2) ON CONFLICT (k) DO UPDATE SET v = excluded.v').bind(k, JSON.stringify(c)).run();
  }
  K.jwt[aud] = c;
  return c.t;
}
async function hmac(key, data) {
  return new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), data));
}
export async function encrypt(text, p256, auth) {
  const ua = unb64(p256), sec = unb64(auth);
  const uaKey = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const as = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, kp.privateKey, 256));
  const one = Uint8Array.of(1), z = Uint8Array.of(0);
  const ikm = await hmac(await hmac(sec, shared), cat(enc.encode('WebPush: info'), z, ua, as, one));
  const salt = crypto.getRandomValues(new Uint8Array(16)), prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(enc.encode('Content-Encoding: aes128gcm'), z, one))).slice(0, 16);
  const nonce = (await hmac(prk, cat(enc.encode('Content-Encoding: nonce'), z, one))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, tagLength: 128 }, key, cat(enc.encode(text), Uint8Array.of(2))));
  return cat(salt, Uint8Array.of(0, 0, 16, 0, as.length), as, body);
}
/* 알림 하나를 보내고 답 번호를 돌려줍니다(인터넷 오류는 0) */
async function send(env, sub, msg, now) {
  const u = new URL(sub.ep), body = await encrypt(JSON.stringify(msg), sub.p256, sub.auth);
  const jwt = await jwtFor(env, u.origin, now), K = await keysOf(env);
  try {
    const r = await (env.PUSH_FETCH || fetch)(sub.ep, { method: 'POST', body, headers: { 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream',
      TTL: String(TTL_S), Urgency: 'normal', Topic: 'soda-erinnerung', Authorization: 'vapid t=' + jwt + ', k=' + K.pub } });
    try { await r.arrayBuffer(); } catch (e) {}
    return r.status;
  } catch (e) { return 0; }
}
const okStatus = s => s >= 200 && s < 300;
const gone = s => s === 404 || s === 410;

/* ───────── 주소 ───────── */
function cleanSub(s) {
  if (!s || typeof s !== 'object' || typeof s.endpoint !== 'string' || s.endpoint.length > 1200) return null;
  let u;
  try { u = new URL(s.endpoint); } catch (e) { return null; }
  if (u.protocol !== 'https:' || u.port || u.username || !HOSTS.test(u.hostname)) return null;
  const k = s.keys || {};
  try { const p = unb64(k.p256dh), a = unb64(k.auth); if (p.length !== 65 || p[0] !== 4 || a.length !== 16) return null; return { ep: s.endpoint, p256: b64(p), auth: b64(a) }; } catch (e) { return null; }
}
const isG = g => typeof g === 'string' && /^[0-9a-f]{32}$/.test(g);
const cleanAt = a => { a = Number(a); return Number.isInteger(a) && a >= 0 && a < 1440 ? a : null; };
function count(env, day, col) {
  return env.DB.prepare(`INSERT INTO push_day (day, ${col}) VALUES (CAST(?1 AS INTEGER), 1) ON CONFLICT (day) DO UPDATE SET ${col} = push_day.${col} + 1`).bind(day);
}
async function saveDue(env, g, due, now) {
  const row = await env.DB.prepare('SELECT due FROM push_due WHERE g = ?1').bind(g).first();
  let old = null;
  if (row) { try { old = JSON.parse(row.due); } catch (e) {} }
  await env.DB.prepare('INSERT INTO push_due (g, due, upd) VALUES (?1, ?2, ?3) ON CONFLICT (g) DO UPDATE SET due = excluded.due, upd = excluded.upd').bind(g, JSON.stringify(mergeDue(old, due)), now).run();
}

/* 답: [상태 번호, 내용]. day 는 오늘의 학습일(worker.js dayOf) */
export async function pushPost(env, path, text, now, day) {
  if (text.length > 6000) return [413, { error: 'input' }];
  let b;
  try { b = JSON.parse(text || '{}'); } catch (e) { return [400, { error: 'input' }]; }
  if (!b || typeof b !== 'object') return [400, { error: 'input' }];

  if (path === '/push/on') {
    const sub = cleanSub(b.sub), tz = cleanTz(b.tz) || 'Asia/Seoul';
    if (!sub || !isG(b.g)) return [400, { error: 'input' }];
    const id = await idOf(sub.ep), old = await env.DB.prepare('SELECT at, made FROM push_sub WHERE id = ?1').bind(id).first();
    let at = cleanAt(b.at);
    if (at === null) at = old ? num(old.at) : 1200;
    if (b.due) { const due = cleanDue(b.due, now); if (due) await saveDue(env, b.g, due, now); }
    const nx = nextAt(tz, at, now);
    if (b.hi) {
      /* 확인 알림: 여기서 실패하면 켜지 않은 것으로 답합니다 */
      const s = await send(env, sub, note('복습 알림을 켰어요', '복습할 것이 남은 날 ' + clock(at) + '에 알려 드려요.', 'wiederholung/'), now);
      if (!okStatus(s)) return [502, { error: 'push', status: s }];
    }
    const q = [env.DB.prepare('INSERT INTO push_sub (id, g, ep, p256, auth, tz, at, nx, miss, fail, made) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0, 0, ?9) ON CONFLICT (id) DO UPDATE SET g = excluded.g, p256 = excluded.p256, auth = excluded.auth, tz = excluded.tz, at = excluded.at, nx = excluded.nx, miss = 0, fail = 0').bind(id, b.g, sub.ep, sub.p256, sub.auth, tz, at, nx, now)];
    if (!old) q.push(count(env, day, 'turn_on'));
    /* 브라우저가 알림 주소를 새로 만든 경우: 예전 주소를 지움(두 번 오지 않게) */
    if (typeof b.was === 'string' && /^[0-9a-f]{40}$/.test(b.was) && b.was !== id) q.push(env.DB.prepare('DELETE FROM push_sub WHERE id = ?1').bind(b.was));
    q.push(env.DB.prepare('DELETE FROM push_sub WHERE g = ?1 AND id NOT IN (SELECT id FROM push_sub WHERE g = ?1 ORDER BY made DESC LIMIT ?2)').bind(b.g, MAX_G));
    await env.DB.batch(q);
    return [200, { ok: true, id, at, tz, nx }];
  }

  if (path === '/push/due') {
    if (!isG(b.g)) return [400, { error: 'input' }];
    const due = cleanDue(b.due, now);
    if (!due) return [400, { error: 'input' }];
    const subs = (await env.DB.prepare('SELECT id, tz, at, nx, miss FROM push_sub WHERE g = ?1').bind(b.g).all()).results;
    if (!subs.length) return [200, { ok: true, on: 0 }];
    await saveDue(env, b.g, due, now);
    /* 학습 화면을 열었으므로 「열지 않은 횟수」를 0으로 되돌리고, 쉬고 있던 알림을 다시 날마다로 */
    const q = subs.filter(x => num(x.miss) > 0 || x.nx == null).map(x => env.DB.prepare('UPDATE push_sub SET miss = 0, nx = ?2 WHERE id = ?1').bind(x.id, nextAt(x.tz, num(x.at), now)));
    if (q.length) await env.DB.batch(q);
    return [200, { ok: true, on: subs.length }];
  }

  if (path === '/push/get' || path === '/push/off') {
    if (typeof b.ep !== 'string' || !b.ep || b.ep.length > 1200) return [400, { error: 'input' }];
    const id = await idOf(b.ep), row = await env.DB.prepare('SELECT g, at, tz, nx FROM push_sub WHERE id = ?1').bind(id).first();
    if (path === '/push/get') return [200, row ? { ok: true, on: 1, id, g: row.g, at: num(row.at), tz: row.tz, nx: row.nx } : { ok: true, on: 0 }];
    if (row) {
      await env.DB.batch([env.DB.prepare('DELETE FROM push_sub WHERE id = ?1').bind(id), count(env, day, 'turn_off'),
        env.DB.prepare('DELETE FROM push_due WHERE g = ?1 AND NOT EXISTS (SELECT 1 FROM push_sub WHERE g = ?1)').bind(row.g)]);
    }
    const left = row ? num((await env.DB.prepare('SELECT COUNT(*) AS n FROM push_sub WHERE g = ?1').bind(row.g).first()).n) : 0;
    return [200, { ok: true, on: left }];
  }

  if (path === '/push/move') {
    const sub = cleanSub(b.sub);
    if (!sub || typeof b.old !== 'string' || !b.old || b.old.length > 1200) return [400, { error: 'input' }];
    const id = await idOf(sub.ep), was = await idOf(b.old);
    if (id !== was) await env.DB.batch([
      env.DB.prepare('INSERT OR IGNORE INTO push_sub (id, g, ep, p256, auth, tz, at, nx, miss, fail, made, sent) SELECT ?1, g, ?2, ?3, ?4, tz, at, nx, miss, 0, made, sent FROM push_sub WHERE id = ?5').bind(id, sub.ep, sub.p256, sub.auth, was),
      env.DB.prepare('DELETE FROM push_sub WHERE id = ?1').bind(was)
    ]);
    return [200, { ok: true }];
  }

  if (path === '/push/hit') { await count(env, day, 'hit').run(); return [200, { ok: true }]; }
  return [404, { error: 'notfound' }];
}
export function clock(at) {
  const h = Math.floor(at / 60), m = at % 60;
  return (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + '시' + (m ? ' ' + m + '분' : '');
}

/* ───────── 15분마다 ─────────
   알림 시각이 된 기기를 100개씩 봅니다. 보내기 전에 다음 시각을 먼저 적어 두므로, 실행이 겹치거나 중간에 끊겨도 같은 알림이 두 번 가지 않습니다 */
export async function pushRun(env, now, day) {
  const out = { seen: 0, sent: 0, gone: 0, fail: 0 };
  for (let turn = 0; turn < 40; turn++) {
    const rows = (await env.DB.prepare('SELECT s.id, s.ep, s.p256, s.auth, s.tz, s.at, s.nx, s.miss, s.fail, d.due FROM push_sub s LEFT JOIN push_due d ON d.g = s.g WHERE s.nx IS NOT NULL AND s.nx <= ?1 ORDER BY s.nx LIMIT 100').bind(now).all()).results;
    if (!rows.length) break;
    for (let i = 0; i < rows.length; i += 20) await Promise.all(rows.slice(i, i + 20).map(r => one(env, r, now, day, out).catch(() => { out.fail++; })));
    if (rows.length < 100) break;
  }
  return out;
}
async function one(env, r, now, day, out) {
  out.seen++;
  let due = null;
  try { due = r.due ? JSON.parse(r.due) : null; } catch (e) {}
  const n = due ? dueOn(due, localDay(r.tz, now), now) : { r: 0, s: 0, k: 0, w: 0 };
  const miss = num(r.miss) + 1, msg = message(n, miss >= STOP);
  /* 다음 시각: 보통 다음 날, 3번 이어서 열지 않았으면 일주일 뒤, 6번이면 없음(다음에 열 때 다시 켜짐) */
  let nx = nextAt(r.tz, num(r.at), now);
  if (msg && miss >= STOP) nx = null;
  else if (msg && miss >= WEEKLY) nx = nextAt(r.tz, num(r.at), now + 6 * DAY);
  const got = await env.DB.prepare('UPDATE push_sub SET nx = ?2 WHERE id = ?1 AND nx = ?3').bind(r.id, nx, r.nx).run();
  if (!got.meta || !num(got.meta.changes) || !msg) return;
  const s = await send(env, r, msg, now);
  if (okStatus(s)) {
    out.sent++;
    await env.DB.batch([env.DB.prepare('UPDATE push_sub SET miss = ?2, fail = 0, sent = ?3 WHERE id = ?1').bind(r.id, miss, now), count(env, day, 'sent')]);
  } else if (gone(s)) {                 /* 알림을 껐거나 앱을 지운 기기 */
    out.gone++;
    await env.DB.prepare('DELETE FROM push_sub WHERE id = ?1').bind(r.id).run();
  } else {                              /* 잠깐의 오류는 다음 15분에 다시(하루 세 번까지), 열 번 이어지면 지움 */
    out.fail++;
    const fail = num(r.fail) + 1;
    if (fail >= 10) await env.DB.prepare('DELETE FROM push_sub WHERE id = ?1').bind(r.id).run();
    else await env.DB.prepare('UPDATE push_sub SET fail = ?2, nx = ?3 WHERE id = ?1').bind(r.id, fail, fail % 3 ? now + 14 * 60000 : nextAt(r.tz, num(r.at), now)).run();
  }
}

/* ───────── 점검 ─────────
   파이어폭스 알림 서버(Mozilla autopush)에 이 Worker가 시험용 기기로 접속해, 스스로에게 알림을 하나 보내고 받아서 풀어 봅니다.
   서명(VAPID)과 본문 암호가 실제 알림 회사에서 받아들여지는지 휴대폰 없이 알 수 있습니다. 결과는 10분 동안 다시 씁니다 */
let checked = null;
export async function pushCheck(env, now) {
  if (checked && now - checked.t < 600000) return { ...checked.r, cached: true };
  const r = await runCheck(env, now).catch(e => ({ ok: false, step: 'error', error: String(e && e.message || e).slice(0, 200) }));
  checked = { t: now, r };
  return r;
}
async function runCheck(env, now) {
  const res = await (env.PUSH_WS || fetch)('https://push.services.mozilla.com/', { headers: { Upgrade: 'websocket', 'Sec-WebSocket-Protocol': 'push-notification' } });
  const ws = res.webSocket;
  if (!ws) return { ok: false, step: 'connect', status: res.status };
  ws.accept();
  const box = [], wait = [];
  ws.addEventListener('message', e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } const i = wait.findIndex(w => w.type === m.messageType); if (i >= 0) wait.splice(i, 1)[0].res(m); else box.push(m); });
  const next = type => { const i = box.findIndex(m => m.messageType === type); if (i >= 0) return Promise.resolve(box.splice(i, 1)[0]);
    return new Promise((res2, rej) => { wait.push({ type, res: res2 }); setTimeout(() => rej(new Error('timeout ' + type)), 10000); }); };
  try {
    ws.send(JSON.stringify({ messageType: 'hello', uaid: '', use_webpush: true, broadcasts: {} }));
    const hello = await next('hello');
    if (hello.status !== 200) return { ok: false, step: 'hello', status: hello.status };
    const id = crypto.randomUUID();
    ws.send(JSON.stringify({ messageType: 'register', channelID: id, key: await pushKey(env) }));
    const reg = await next('register');
    if (reg.status !== 200 || !reg.pushEndpoint) return { ok: false, step: 'register', status: reg.status };
    const kp = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const ua = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)), auth = crypto.getRandomValues(new Uint8Array(16)), msg = note('복습 알림 점검', '독일어 äöüß ' + now, '');
    const status = await send(env, { ep: reg.pushEndpoint, p256: b64(ua), auth: b64(auth) }, msg, now);
    if (!okStatus(status)) return { ok: false, step: 'send', status };
    const got = await next('notification'), text = await decrypt(unb64(got.data), kp.privateKey, ua, auth);
    ws.send(JSON.stringify({ messageType: 'ack', updates: [{ channelID: got.channelID, version: got.version }] }));
    ws.send(JSON.stringify({ messageType: 'unregister', channelID: id }));
    return { ok: text === JSON.stringify(msg), step: 'done', status, host: new URL(reg.pushEndpoint).hostname };
  } finally { try { ws.close(1000, 'done'); } catch (e) {} }
}
async function decrypt(b, priv, ua, auth) {
  const salt = b.slice(0, 16), n = b[20], as = b.slice(21, 21 + n), one = Uint8Array.of(1), z = Uint8Array.of(0);
  const asKey = await crypto.subtle.importKey('raw', as, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: asKey }, priv, 256));
  const prk = await hmac(salt, await hmac(await hmac(auth, shared), cat(enc.encode('WebPush: info'), z, ua, as, one)));
  const cek = (await hmac(prk, cat(enc.encode('Content-Encoding: aes128gcm'), z, one))).slice(0, 16), iv = (await hmac(prk, cat(enc.encode('Content-Encoding: nonce'), z, one))).slice(0, 12);
  const pt = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv, tagLength: 128 }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['decrypt']), b.slice(21 + n)));
  let e = pt.length - 1;
  while (e > 0 && pt[e] === 0) e--;
  return new TextDecoder().decode(pt.slice(0, e));
}
