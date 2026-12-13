/* SODA Lehrwerk 회원 서버 (Cloudflare Worker, 이름: soda-members)

   SODA-Lehrwerk의 회원 가입·로그인과, 회원이 학습 앱에서 공부한 기록의 저장(다른 기기에서 이어 하기)을 맡습니다.
   소피아 독일어학원 수강생의 학습 포탈(SODA-LERNPORTAL, 저장 서버 soda-sync)과는 계정도 기록도 따로입니다.
   학습 기록 저장 부분(readBody, sync, kv)은 학습 포탈 저장 서버(SODA-LERNPORTAL/sync-server/soda-sync.js)와 같은 코드이고
   회원 확인(auth)만 다릅니다. 그쪽 저장 방식을 고치면 여기도 같이 고칩니다.

   Cloudflare 설정
   - D1 데이터베이스 soda-members를 이 Worker에 바인딩합니다. 변수 이름은 DB입니다. 표는 첫 요청 때 자동으로 만듭니다.
   - 비밀 변수 ADMIN_PASSWORD: 선생님용 회원관리 화면(/admin)의 비밀번호. 넣지 않으면 회원관리 화면에 들어갈 수 없습니다.

   회원 정보
   - 아이디: 영문 소문자·숫자·마침표·밑줄·붙임표 4–20자(처음은 영문이나 숫자). 대문자로 넣어도 소문자로 바꿔 씁니다.
   - 비밀번호 키(pk): 브라우저가 비밀번호와 아이디로 PBKDF2-SHA256을 돌려 만든 32바이트 값(konto/ 페이지). 비밀번호 자체는 서버로 오지 않습니다.
     서버는 회원마다 무작위 소금값을 붙인 SHA-256만 저장합니다.
   - 복구 코드: 가입할 때 서버가 만들어 한 번만 보여 줍니다(16자). 비밀번호를 잊으면 아이디와 복구 코드로 새 비밀번호를 만듭니다. 서버에는 해시만 저장합니다.
   - 복구 신청: 복구 코드도 잃어버린 회원은 회원 화면에서 선생님께 복구를 신청합니다(아이디, 연락받을 곳, 남긴 말).
     신청은 표 recovery_requests에 두고 선생님 메일로 알립니다(SODA Modelltest 제출 받기 Apps Script의 lehrwerk 형식, MAIL_URL).
     선생님이 회원관리 화면에서 「임시 복구 코드 만들기」를 누르면 7일 동안 쓰는 복구 코드가 나오고, 그 코드를 신청자의 연락처로 보냅니다.
     본인 확인을 돕도록 신청한 기기에 남은 회원 표시(로그인 토큰, 기기 주인 표시 m-uid)를 이 계정과 맞춰 봅니다.
   - 같은 아이디로 비밀번호를 10번 틀리면 15분 동안 그 아이디로 로그인·복구를 할 수 없습니다. 가입은 1시간에 60명까지 받습니다.

   요청 (본문은 JSON)
   - GET  /                 상태 확인
   - GET  /stats            {ok, members}  지금 회원 수(Lehrwerk 목차 맨 위 카운터 줄의 맨 오른쪽에 보임)
   - POST /signup           {login, pk, hp} → {ok, uid, login, tok, exp, rc}       hp: 사람에게 보이지 않는 칸(채워져 오면 거절)
   - POST /login            {login, pk} → {ok, uid, login, tok, exp}
   - POST /me               {tok} → {ok, uid, login, created, lastSync, recs}
   - POST /logout           {tok}
   - POST /password         {tok, pk, npk}  비밀번호 바꾸기. 이 기기 말고 다른 기기의 로그인은 끝납니다
   - POST /recover          {login, rc, npk} → {ok, uid, login, tok, exp, rc}       복구 코드로 새 비밀번호. 새 복구 코드를 줍니다
   - POST /recovery-code    {tok, pk} → {ok, rc}  복구 코드 새로 만들기
   - POST /withdraw         {tok, pk}  회원 탈퇴. 계정과 학습 기록을 바로 지웁니다
   - POST /recovery-request {login, contact, note, dev:{tok, uids}, hp} → {ok, mailed[, again][, notice]}  복구 신청
                            서버가 메일을 보내지 못하면 notice(계정 정보를 뺀 알림)를 주어 신청 화면이 대신 보냅니다
   - POST /kv, /sync        학습 기록 저장. 학습 포탈 저장 서버(soda-sync)와 같은 형식이고 tok만 회원 로그인 토큰입니다.
                            /kv: SODA-LERNPORTAL/sync.js(모든 학습 앱), /sync: VOKALAB
   - GET  /admin            선생님용 회원관리 화면(복구 신청·명단·검색·가입 통계·CSV 내려받기). ADMIN_PASSWORD로 들어갑니다
                            복구 신청 메일의 링크는 /admin#r=신청번호 로 그 신청을 바로 보여 줍니다
   - POST /admin/api        회원관리 화면이 씁니다(이 서버 주소에서 연 화면만)

   저장하는 것: 아이디, 비밀번호 키의 해시, 복구 코드의 해시, 가입·마지막 로그인·마지막 학습 시각, 학습 앱이 브라우저에 저장하던 학습 기록,
   날짜별 가입·탈퇴 수. 회원 정보로 이름·이메일·전화번호·IP는 받지 않습니다.
   복구 신청을 할 때만 신청자가 적은 연락처와 남긴 말을 받고, 처리하고 30일(처리하지 않은 신청은 90일)이 지나면 지웁니다. */

const ORIGINS = ['https://sophiadeutschakademie.github.io'];
const APPS = ['vokalab'];
const MAX_IN = 4 * 1024 * 1024;       // 받는 본문 최대 크기(압축을 푼 뒤)
const MAX_VAL = 1900000;              // 기록 하나의 최대 길이(D1 한 행 2MB 제한)
const MAX_CH = 36;                    // 한 번에 받는 기록 수(D1 무료 요금제의 요청당 쿼리 50개 제한 안쪽)
const PAGE_ROWS = 60, PAGE_CHARS = 500000; // 한 번에 돌려주는 양. 넘으면 more=1과 cur를 주어 이어 받게 함

const DAY = 86400000, KST = 9 * 3600000;
const SESSION_MS = 180 * DAY;          // 마지막으로 쓴 뒤 이만큼 지나면 로그인이 끝남
const SESSION_TOUCH_MS = 12 * 3600000; // 로그인을 쓴 시각은 12시간에 한 번만 고침
const MAX_SESSIONS = 20;               // 회원 한 명이 로그인해 둘 수 있는 기기 수(넘으면 오래 안 쓴 것부터 끝남)
const LOCK_FAILS = 10, LOCK_MS = 15 * 60000;
const SIGNUP_PER_HOUR = 60;
const RC_TEMP_MS = 7 * DAY;            // 선생님이 만든 임시 복구 코드를 쓸 수 있는 기간
const REQ_PER_HOUR = 20;               // 한 시간에 받는 복구 신청 수(모든 아이디 합계)
const REQ_PER_DAY = 3;                 // 한 아이디로 24시간에 받는 복구 신청 수
const REQ_GAP_MS = 10 * 60000;         // 같은 아이디로 이 시간 안에 다시 신청하면 새로 받지 않음(두 번 누름)
const REQ_KEEP_MS = 30 * DAY;          // 처리한 복구 신청(연락처 포함)을 남겨 두는 기간
const REQ_MAX_MS = 90 * DAY;           // 처리하지 않은 복구 신청도 이만큼 지나면 지움
/* 복구 신청 알림 메일: SODA Modelltest 제출 받기(Apps Script, SODA-Goethe tools/제출 받기/Code.gs)의 lehrwerk 형식으로 보내면
   선생님 메일(info@sophiadeutsch.com)로 「[SODA 학습 기록] 회원 복구 신청 · 아이디」가 갑니다.
   Worker 변수 MAIL_URL을 넣으면 그 주소를 쓰고, off로 두면 메일을 보내지 않습니다(신청은 회원관리 화면에서만 보임). */
const MAIL_URL = 'https://script.google.com/macros/s/AKfycbxMAWjrhVgLqgKBYa3tZBIxbfnQ7Y1DYzmKO9fOonJbSdHE6_g1TDEXeykziZo1ujTt7g/exec';
const SYNC_TOUCH_MS = 10 * 60000;      // 마지막 학습 시각은 10분에 한 번만 고침
const ADMIN_TTL = 12 * 3600000;
const LIST_PAGE = 50;
const LOGIN_RE = /^[a-z0-9][a-z0-9._-]{3,19}$/;
const PK_RE = /^[A-Za-z0-9+/]{43}=$/;
const TOK_RE = /^[A-Za-z0-9_-]{43}$/;
const RC_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 헷갈리는 I·O·0·1을 뺀 32자
const RESERVED = ['admin', 'administrator', 'root', 'system', 'soda', 'sodadeutsch', 'sophia', 'sophiadeutsch', 'teacher', 'lehrer', 'support', 'info', 'null', 'undefined'];

const enc = new TextEncoder(), dec = new TextDecoder();
let schemaReady = null, hmacKey = null;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const origin = request.headers.get('Origin') || '';
    if (path === '/admin' || path.indexOf('/admin/') === 0) return admin(request, env, url, path, origin);
    const allowed = allowOrigin(origin, env);
    const cors = allowed ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {};
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: allowed ? 204 : 403,
        headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' }
      });
    }
    try {
      if (request.method === 'GET' && (path === '/' || path === '/health')) return json(await health(env), 200, cors);
      if (request.method === 'GET' && path === '/stats') return json(await publicStats(env), env.DB ? 200 : 500, cors);
      if (request.method !== 'POST') return json({ error: 'method' }, 405, cors);
      if (origin && !allowed) return json({ error: 'origin' }, 403, cors);
      if (!env.DB) return json({ error: 'nodb', message: 'D1 바인딩(DB)이 없습니다.' }, 500, cors);
      const route = ROUTES[path];
      if (!route) return json({ error: 'notfound' }, 404, cors);
      const body = await readBody(request);
      await schema(env);
      return await route(body, env, cors, url);
    } catch (e) {
      const status = (e && e.status) || 500;
      return json({ error: (e && e.code) || 'server', message: status === 500 ? '서버에서 처리하지 못했습니다.' : '' }, status, cors);
    }
  }
};

function allowOrigin(origin, env) {
  if (!origin) return false;
  if (ORIGINS.indexOf(origin) >= 0) return true;
  const extra = String((env && env.EXTRA_ORIGINS) || '').split(',').map(s => s.trim()).filter(Boolean); // 시험용. 보통은 비워 둡니다
  return extra.indexOf(origin) >= 0;
}
function json(o, status, cors) {
  return new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors } });
}
function html(body) {
  return new Response(body, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });
}
function fail(status, code) { const e = new Error(code); e.status = status; e.code = code; return e; }


/* 본문 읽기: gzip(1f 8b로 시작)이면 풀어서 읽습니다. 풀린 크기도 MAX_IN까지만 받습니다 */
async function readBody(request) {
  const raw = new Uint8Array(await request.arrayBuffer());
  if (raw.length > MAX_IN) throw fail(413, 'large');
  let bytes = raw;
  if (raw.length > 2 && raw[0] === 0x1f && raw[1] === 0x8b) {
    const reader = new Response(raw).body.pipeThrough(new DecompressionStream('gzip')).getReader();
    const parts = []; let n = 0;
    for (;;) {
      let r;
      try { r = await reader.read(); } catch (e) { throw fail(400, 'gzip'); }
      if (r.done) break;
      n += r.value.length;
      if (n > MAX_IN) { try { reader.cancel(); } catch (e) {} throw fail(413, 'large'); }
      parts.push(r.value);
    }
    bytes = new Uint8Array(n); let o = 0;
    for (const p of parts) { bytes.set(p, o); o += p.length; }
  }
  try { return JSON.parse(dec.decode(bytes)) || {}; } catch (e) { throw fail(400, 'json'); }
}

async function health(env) {
  if (!env.DB) return { ok: false, service: 'soda-members', db: 'missing' };
  try { await schema(env); return { ok: true, service: 'soda-members', db: 'ok', kv: true, admin: !!env.ADMIN_PASSWORD }; }
  catch (e) { return { ok: false, service: 'soda-members', db: 'error' }; }
}

/* 목차 카운터에 보이는 회원 수(탈퇴한 회원은 빠짐) */
async function publicStats(env) {
  if (!env.DB) return { ok: false };
  await schema(env);
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM members').first('n');
  return { ok: true, members: Number(n) || 0 };
}

function schema(env) {
  if (!schemaReady) {
    const DB = env.DB;
    schemaReady = DB.batch([
      /* rc_exp: 선생님이 만든 임시 복구 코드의 끝 시각(0이면 기한 없는 복구 코드) */
      DB.prepare('CREATE TABLE IF NOT EXISTS members (uid TEXT PRIMARY KEY, login TEXT NOT NULL UNIQUE, ph TEXT NOT NULL, rh TEXT, rc_exp INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, last_login INTEGER, last_sync INTEGER, fails INTEGER NOT NULL DEFAULT 0, fail_at INTEGER NOT NULL DEFAULT 0)'),
      DB.prepare('CREATE INDEX IF NOT EXISTS members_created ON members (created)'),
      DB.prepare('CREATE TABLE IF NOT EXISTS sessions (th TEXT PRIMARY KEY, uid TEXT NOT NULL, created INTEGER NOT NULL, used INTEGER NOT NULL, exp INTEGER NOT NULL)'),
      DB.prepare('CREATE INDEX IF NOT EXISTS sessions_uid ON sessions (uid)'),
      DB.prepare('CREATE TABLE IF NOT EXISTS daily (day INTEGER PRIMARY KEY, signups INTEGER NOT NULL DEFAULT 0, withdrawals INTEGER NOT NULL DEFAULT 0)'),
      DB.prepare('CREATE TABLE IF NOT EXISTS sys (k TEXT PRIMARY KEY, v TEXT NOT NULL)'),
      /* 복구 신청. status: open(처리할 신청) · sent(임시 복구 코드를 만듦) · used(회원이 그 코드로 새 비밀번호를 만듦) · closed(닫음)
         ev: 신청한 기기 확인(session · device · other · none), mailed: 서버가 알림 메일을 보냈는지 */
      DB.prepare('CREATE TABLE IF NOT EXISTS recovery_requests (id TEXT PRIMARY KEY, uid TEXT NOT NULL, login TEXT NOT NULL, contact TEXT NOT NULL, note TEXT, ev TEXT, created INTEGER NOT NULL, status TEXT NOT NULL, handled INTEGER, used INTEGER, mailed INTEGER NOT NULL DEFAULT 0)'),
      DB.prepare('CREATE INDEX IF NOT EXISTS recovery_requests_uid ON recovery_requests (uid, created)'),
      DB.prepare('CREATE INDEX IF NOT EXISTS recovery_requests_created ON recovery_requests (created)'),
      /* 학습 기록: 학습 포탈 저장 서버(soda-sync)와 같은 표. sid 칸에는 회원 uid가 들어갑니다 */
      DB.prepare('CREATE TABLE IF NOT EXISTS head (sid TEXT NOT NULL, app TEXT NOT NULL, rev INTEGER NOT NULL, up INTEGER NOT NULL, PRIMARY KEY (sid, app))'),
      DB.prepare('CREATE TABLE IF NOT EXISTS rec (sid TEXT NOT NULL, app TEXT NOT NULL, k TEXT NOT NULL, v TEXT, t INTEGER NOT NULL, r INTEGER NOT NULL, up INTEGER NOT NULL, PRIMARY KEY (sid, app, k))'),
      DB.prepare('CREATE INDEX IF NOT EXISTS rec_r ON rec (sid, app, r, k)'),
      DB.prepare('CREATE TABLE IF NOT EXISTS kvrev (sid TEXT PRIMARY KEY, rev INTEGER NOT NULL DEFAULT 0, up INTEGER)'),
      DB.prepare('CREATE TABLE IF NOT EXISTS kv (sid TEXT NOT NULL, k TEXT NOT NULL, v TEXT, t INTEGER NOT NULL, rev INTEGER NOT NULL, sz INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (sid, k))'),
      DB.prepare('CREATE INDEX IF NOT EXISTS kv_rev ON kv (sid, rev, k)')
    ]).then(() => migrate(DB)).catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}
/* 앞 버전이 만든 표에 새 칸 더하기. 2026-12-13 복구 신청: members.rc_exp(첫 버전의 members 표에는 없음) */
async function migrate(DB) {
  try { await DB.prepare('SELECT rc_exp FROM members LIMIT 1').all(); return; } catch (e) { /* 칸이 없음 */ }
  try { await DB.prepare('ALTER TABLE members ADD COLUMN rc_exp INTEGER NOT NULL DEFAULT 0').run(); }
  catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; } /* 다른 요청이 먼저 더한 경우 */
}

/* ---------- 암호 도우미 ---------- */
function hex(u8) { let s = ''; for (let i = 0; i < u8.length; i++) s += (u8[i] < 16 ? '0' : '') + u8[i].toString(16); return s; }
function rand(n) { return crypto.getRandomValues(new Uint8Array(n)); }
function b64(u8) { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
function b64u(u8) { return b64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64Dec(t) { const s = atob(t); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
function b64uDec(t) { return b64Dec(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); }
async function sha256(u8) { return new Uint8Array(await crypto.subtle.digest('SHA-256', u8)); }
function cat(a, b) { const o = new Uint8Array(a.length + b.length); o.set(a); o.set(b, a.length); return o; }
/* 길이가 같은 두 문자열을 처음부터 끝까지 비교(어디서 달라지는지 시간으로 드러나지 않게) */
function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
/* 비밀 값(비밀번호 키, 복구 코드)을 무작위 소금값과 함께 해시해 '소금$해시'로 저장합니다 */
async function seal(secret) { const salt = rand(16); return b64(salt) + '$' + hex(await sha256(cat(salt, secret))); }
async function opens(stored, secret) {
  const s = String(stored || ''), i = s.indexOf('$');
  if (i < 1) return false;
  let salt;
  try { salt = b64Dec(s.slice(0, i)); } catch (e) { return false; }
  return same(s.slice(i + 1), hex(await sha256(cat(salt, secret))));
}
function normLogin(x) { return String(x == null ? '' : x).trim().toLowerCase(); }
function pkBytes(x) { const s = String(x == null ? '' : x); return PK_RE.test(s) ? b64Dec(s) : null; }
/* 복구 코드: 32자 알파벳에서 16자(80비트). 보여 줄 때는 4자씩 끊어 ABCD-EFGH-JKLM-NPQR */
function newRc() { const r = rand(16); let s = ''; for (let i = 0; i < 16; i++) s += RC_ABC[r[i] & 31]; return s.replace(/(.{4})(?=.)/g, '$1-'); }
function rcNorm(x) { const s = String(x == null ? '' : x).toUpperCase().replace(/[\s-]/g, ''); return /^[A-HJ-NP-Z2-9]{16}$/.test(s) ? s : ''; }
function kstDay(t) { return Math.floor((t + KST) / DAY); }

/* ---------- 로그인 토큰 ---------- */
/* 토큰은 무작위 32바이트. 서버에는 SHA-256만 저장합니다 */
async function newSession(env, uid, now) {
  const tok = b64u(rand(32)), th = hex(await sha256(enc.encode(tok))), exp = now + SESSION_MS;
  return { tok, th, exp, st: env.DB.prepare('INSERT INTO sessions (th, uid, created, used, exp) VALUES (?1, ?2, ?3, ?3, ?4)').bind(th, uid, now, exp) };
}
/* 토큰으로 회원 찾기. 학습 기록 저장(opt.sync)이면 마지막 학습 시각도 고칩니다 */
async function auth(env, tok, opt) {
  if (typeof tok !== 'string' || !TOK_RE.test(tok)) return null;
  const DB = env.DB, th = hex(await sha256(enc.encode(tok))), now = Date.now();
  const r = await DB.prepare('SELECT s.uid, s.used, s.exp, m.login, m.created, m.last_sync, m.ph FROM sessions s JOIN members m ON m.uid = s.uid WHERE s.th = ?1').bind(th).first();
  if (!r || !(r.exp > now)) return null;
  const st = [];
  if (now - r.used > SESSION_TOUCH_MS) st.push(DB.prepare('UPDATE sessions SET used = ?2, exp = ?3 WHERE th = ?1').bind(th, now, now + SESSION_MS));
  if (opt && opt.sync && !(now - (r.last_sync || 0) < SYNC_TOUCH_MS)) st.push(DB.prepare('UPDATE members SET last_sync = ?2 WHERE uid = ?1').bind(r.uid, now));
  if (st.length) await DB.batch(st);
  return { uid: r.uid, login: r.login, th, ph: r.ph, created: r.created, lastSync: r.last_sync };
}
/* 같은 아이디로 비밀번호·복구 코드를 연달아 틀린 경우 */
function lockLeft(m, now) { return m.fails >= LOCK_FAILS && now - m.fail_at < LOCK_MS ? LOCK_MS - (now - m.fail_at) : 0; }
async function bump(DB, m, now) {
  await DB.prepare('UPDATE members SET fails = CASE WHEN ?2 - fail_at > ?3 THEN 1 ELSE fails + 1 END, fail_at = ?2 WHERE uid = ?1').bind(m.uid, now, LOCK_MS).run();
  const n = now - m.fail_at > LOCK_MS ? 1 : m.fails + 1;
  return Math.max(0, LOCK_FAILS - n);
}
async function member(DB, login) {
  return DB.prepare('SELECT uid, login, ph, rh, rc_exp, fails, fail_at FROM members WHERE login = ?1').bind(login).first();
}
/* 회원의 로그인을 모두 또는 keep(토큰 해시) 하나만 남기고 끝냅니다 */
function endSessions(DB, uid, keep) {
  return keep ? DB.prepare('DELETE FROM sessions WHERE uid = ?1 AND th <> ?2').bind(uid, keep) : DB.prepare('DELETE FROM sessions WHERE uid = ?1').bind(uid);
}

/* ---------- 회원 가입·로그인 ---------- */
async function signup(b, env, cors) {
  if (b.hp) return json({ error: 'input' }, 400, cors);
  const login = normLogin(b.login), pk = pkBytes(b.pk);
  if (!LOGIN_RE.test(login)) return json({ error: 'login-format' }, 400, cors);
  if (!pk) return json({ error: 'input' }, 400, cors);
  if (RESERVED.indexOf(login) >= 0) return json({ error: 'taken' }, 409, cors);
  const DB = env.DB, now = Date.now();
  const recent = await DB.prepare('SELECT COUNT(*) AS n FROM members WHERE created > ?1').bind(now - 3600000).first('n');
  if (recent >= SIGNUP_PER_HOUR) return json({ error: 'busy' }, 429, cors);
  const uid = hex(rand(10)), rc = newRc();
  const ph = await seal(pk), rh = await seal(enc.encode(rcNorm(rc)));
  const s = await newSession(env, uid, now);
  const out = await DB.batch([
    DB.prepare('INSERT OR IGNORE INTO members (uid, login, ph, rh, created, last_login) VALUES (?1, ?2, ?3, ?4, ?5, ?5) RETURNING uid').bind(uid, login, ph, rh, now),
    DB.prepare('INSERT INTO sessions (th, uid, created, used, exp) SELECT ?1, ?2, ?3, ?3, ?4 WHERE EXISTS (SELECT 1 FROM members WHERE uid = ?2)').bind(s.th, uid, now, s.exp),
    DB.prepare('INSERT INTO daily (day, signups, withdrawals) SELECT CAST(?1 AS INTEGER), 1, 0 WHERE EXISTS (SELECT 1 FROM members WHERE uid = ?2) ON CONFLICT (day) DO UPDATE SET signups = signups + 1').bind(kstDay(now), uid)
  ]);
  if (!out[0].results || !out[0].results.length) return json({ error: 'taken' }, 409, cors);
  return json({ ok: true, uid, login, tok: s.tok, exp: s.exp, rc }, 200, cors);
}

async function login(b, env, cors) {
  const name = normLogin(b.login), pk = pkBytes(b.pk);
  if (!LOGIN_RE.test(name) || !pk) return json({ error: 'login' }, 401, cors);
  const DB = env.DB, now = Date.now(), m = await member(DB, name);
  if (!m) return json({ error: 'login' }, 401, cors);
  const wait = lockLeft(m, now);
  if (wait) return json({ error: 'locked', wait }, 429, cors);
  if (!(await opens(m.ph, pk))) return json({ error: 'login', left: await bump(DB, m, now) }, 401, cors);
  const s = await newSession(env, m.uid, now);
  await DB.batch([
    DB.prepare('UPDATE members SET fails = 0, fail_at = 0, last_login = ?2 WHERE uid = ?1').bind(m.uid, now),
    s.st,
    DB.prepare('DELETE FROM sessions WHERE uid = ?1 AND (exp <= ?2 OR th NOT IN (SELECT th FROM sessions WHERE uid = ?1 ORDER BY used DESC LIMIT ?3))').bind(m.uid, now, MAX_SESSIONS)
  ]);
  return json({ ok: true, uid: m.uid, login: m.login, tok: s.tok, exp: s.exp }, 200, cors);
}

async function me(b, env, cors) {
  const u = await auth(env, b.tok);
  if (!u) return json({ error: 'token' }, 401, cors);
  const r = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS n FROM kv WHERE sid = ?1 AND v IS NOT NULL').bind(u.uid),
    env.DB.prepare('SELECT COUNT(*) AS n FROM rec WHERE sid = ?1 AND v IS NOT NULL').bind(u.uid)
  ]);
  return json({ ok: true, uid: u.uid, login: u.login, created: u.created, lastSync: u.lastSync || 0, recs: r[0].results[0].n + r[1].results[0].n }, 200, cors);
}

async function logout(b, env, cors) {
  if (typeof b.tok === 'string' && TOK_RE.test(b.tok)) await env.DB.prepare('DELETE FROM sessions WHERE th = ?1').bind(hex(await sha256(enc.encode(b.tok)))).run();
  return json({ ok: true }, 200, cors);
}

/* 로그인한 회원의 비밀번호 확인(비밀번호 바꾸기·복구 코드·탈퇴). 틀리면 로그인과 같이 횟수를 셉니다 */
async function confirmPk(env, u, pk, cors) {
  if (!pk) return json({ error: 'pw' }, 400, cors);
  const DB = env.DB, now = Date.now(), m = await member(DB, u.login);
  if (!m) return json({ error: 'token' }, 401, cors);
  const wait = lockLeft(m, now);
  if (wait) return json({ error: 'locked', wait }, 429, cors);
  if (!(await opens(m.ph, pk))) return json({ error: 'pw', left: await bump(DB, m, now) }, 403, cors);
  return null;
}

async function password(b, env, cors) {
  const u = await auth(env, b.tok);
  if (!u) return json({ error: 'token' }, 401, cors);
  const npk = pkBytes(b.npk);
  if (!npk) return json({ error: 'input' }, 400, cors);
  const bad = await confirmPk(env, u, pkBytes(b.pk), cors);
  if (bad) return bad;
  const DB = env.DB;
  await DB.batch([
    DB.prepare('UPDATE members SET ph = ?2, fails = 0, fail_at = 0 WHERE uid = ?1').bind(u.uid, await seal(npk)),
    endSessions(DB, u.uid, u.th)
  ]);
  return json({ ok: true }, 200, cors);
}

async function recover(b, env, cors) {
  const name = normLogin(b.login), rc = rcNorm(b.rc), npk = pkBytes(b.npk);
  if (!LOGIN_RE.test(name) || !npk) return json({ error: 'input' }, 400, cors);
  const DB = env.DB, now = Date.now(), m = await member(DB, name);
  if (!m) return json({ error: 'rc' }, 401, cors);
  const wait = lockLeft(m, now);
  if (wait) return json({ error: 'locked', wait }, 429, cors);
  if (!rc || !(await opens(m.rh, enc.encode(rc)))) return json({ error: 'rc', left: await bump(DB, m, now) }, 401, cors);
  if (m.rc_exp && now > m.rc_exp) return json({ error: 'rc-expired' }, 401, cors); /* 선생님이 만든 임시 복구 코드의 기한(7일)이 지남 */
  const nrc = newRc(), s = await newSession(env, m.uid, now);
  await DB.batch([
    DB.prepare('UPDATE members SET ph = ?2, rh = ?3, rc_exp = 0, fails = 0, fail_at = 0, last_login = ?4 WHERE uid = ?1').bind(m.uid, await seal(npk), await seal(enc.encode(rcNorm(nrc))), now),
    endSessions(DB, m.uid),
    s.st,
    DB.prepare("UPDATE recovery_requests SET status = 'used', used = ?2 WHERE uid = ?1 AND status = 'sent'").bind(m.uid, now)
  ]);
  return json({ ok: true, uid: m.uid, login: m.login, tok: s.tok, exp: s.exp, rc: nrc }, 200, cors);
}

async function recoveryCode(b, env, cors) {
  const u = await auth(env, b.tok);
  if (!u) return json({ error: 'token' }, 401, cors);
  const bad = await confirmPk(env, u, pkBytes(b.pk), cors);
  if (bad) return bad;
  const rc = newRc();
  await env.DB.prepare('UPDATE members SET rh = ?2, rc_exp = 0, fails = 0, fail_at = 0 WHERE uid = ?1').bind(u.uid, await seal(enc.encode(rcNorm(rc)))).run();
  return json({ ok: true, rc }, 200, cors);
}

async function withdraw(b, env, cors) {
  const u = await auth(env, b.tok);
  if (!u) return json({ error: 'token' }, 401, cors);
  const bad = await confirmPk(env, u, pkBytes(b.pk), cors);
  if (bad) return bad;
  const DB = env.DB, now = Date.now();
  await DB.batch([
    DB.prepare('DELETE FROM kv WHERE sid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM kvrev WHERE sid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM rec WHERE sid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM head WHERE sid = ?1').bind(u.uid),
    endSessions(DB, u.uid),
    DB.prepare('DELETE FROM members WHERE uid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM recovery_requests WHERE uid = ?1').bind(u.uid),
    DB.prepare('INSERT INTO daily (day, signups, withdrawals) VALUES (CAST(?1 AS INTEGER), 0, 1) ON CONFLICT (day) DO UPDATE SET withdrawals = withdrawals + 1').bind(kstDay(now))
  ]);
  return json({ ok: true }, 200, cors);
}

/* ---------- 복구 신청: 복구 코드도 잃어버린 회원이 선생님께 ---------- */
function cleanText(v, n, multi) {
  let s = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
  s = multi ? s.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, n);
}
/* 신청한 기기에 남은 회원 표시를 이 계정과 맞춰 봅니다. dev.tok: 그 기기의 회원 로그인 토큰, dev.uids: 그 기기의 기기 주인 표시(m-uid)에서 읽은 회원 번호 */
async function evidence(env, uid, dev) {
  const d = dev && typeof dev === 'object' ? dev : {};
  if (typeof d.tok === 'string' && TOK_RE.test(d.tok)) {
    const s = await env.DB.prepare('SELECT uid, exp FROM sessions WHERE th = ?1').bind(hex(await sha256(enc.encode(d.tok)))).first();
    if (s && s.uid === uid && s.exp > Date.now()) return 'session';
  }
  const uids = Array.isArray(d.uids) ? d.uids.filter(x => typeof x === 'string' && /^[0-9a-f]{20}$/.test(x)).slice(0, 20) : [];
  if (uids.indexOf(uid) >= 0) return 'device';
  return uids.length ? 'other' : 'none';
}
const EV_TEXT = {
  session: '이 아이디로 지금도 로그인되어 있는 기기에서 신청했습니다(가장 확실).',
  device: '이 아이디로 공부한 기록이 남아 있는 기기에서 신청했습니다.',
  other: '다른 회원의 기록만 남아 있는 기기에서 신청했습니다(공용 기기이거나 본인이 아닐 수 있음).',
  none: '회원 기록이 없는 기기에서 신청했습니다(새 기기나 다른 브라우저이거나 브라우저 데이터를 지운 경우).'
};
function cleanupRequests(DB, now) {
  return DB.prepare("DELETE FROM recovery_requests WHERE (status <> 'open' AND COALESCE(used, handled, created) < ?1) OR created < ?2").bind(now - REQ_KEEP_MS, now - REQ_MAX_MS);
}
function mailUrl(env) { const u = env.MAIL_URL === undefined ? MAIL_URL : String(env.MAIL_URL || '').trim(); return u === 'off' ? '' : u; }
function mailPayload(login, at, body, link) { return { v: 1, app: 'lehrwerk', appName: '회원 복구 신청', name: login, finished: at, body, count: '1', page: link }; }
async function sendMail(env, pl) {
  const to = mailUrl(env);
  if (!to) return false;
  try {
    const r = await fetch(to, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(pl), signal: AbortSignal.timeout(10000) });
    const j = await r.json().catch(() => null);
    return !!(j && j.ok);
  } catch (e) { return false; }
}
async function recoveryRequest(b, env, cors, url) {
  if (b.hp) return json({ ok: true, mailed: true }, 200, cors); /* 사람에게 보이지 않는 칸이 채워져 오면 받은 척만 합니다 */
  const name = normLogin(b.login), contact = cleanText(b.contact, 100), note = cleanText(b.note, 500, true);
  if (!LOGIN_RE.test(name)) return json({ error: 'login-format' }, 400, cors);
  if (contact.length < 3) return json({ error: 'contact' }, 400, cors);
  const DB = env.DB, now = Date.now();
  await cleanupRequests(DB, now).run();
  const m = await DB.prepare('SELECT uid, login, created, last_login, last_sync FROM members WHERE login = ?1').bind(name).first();
  if (!m) return json({ error: 'nologin' }, 404, cors);
  const r = await DB.batch([
    DB.prepare('SELECT COUNT(*) AS n FROM recovery_requests WHERE created > ?1').bind(now - 3600000),
    DB.prepare('SELECT COUNT(*) AS n, MAX(created) AS last FROM recovery_requests WHERE uid = ?1 AND created > ?2').bind(m.uid, now - DAY),
    DB.prepare(`SELECT ${RECS} AS n FROM members m WHERE m.uid = ?1`).bind(m.uid)
  ]);
  const mine = r[1].results[0] || {}, recs = Number((r[2].results[0] || {}).n) || 0;
  if (mine.last && now - mine.last < REQ_GAP_MS) return json({ ok: true, again: true, mailed: true }, 200, cors);
  if ((Number(mine.n) || 0) >= REQ_PER_DAY) return json({ error: 'many' }, 429, cors);
  if ((Number(r[0].results[0].n) || 0) >= REQ_PER_HOUR) return json({ error: 'busy' }, 429, cors);
  const ev = await evidence(env, m.uid, b.dev), id = hex(rand(6)), at = kstTime(now), link = url.origin + '/admin#r=' + id;
  await DB.prepare("INSERT INTO recovery_requests (id, uid, login, contact, note, ev, created, status, mailed) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 'open', 0)")
    .bind(id, m.uid, m.login, contact, note, ev, now).run();
  const head = [
    '아이디: ' + m.login,
    '신청 시각: ' + at + ' (한국 시간)',
    '연락처: ' + contact,
    '남긴 말: ' + (note ? '\n' + note : '없음')
  ];
  const body = ['SODA Lehrwerk 회원 복구 신청', '복구 코드를 잃어버린 회원이 회원 화면에서 보낸 신청입니다.', ''].concat(head, [
    '',
    '본인 확인 참고',
    '- 신청한 기기: ' + EV_TEXT[ev],
    '- 계정: 가입 ' + kstTime(m.created) + ' · 마지막 로그인 ' + (kstTime(m.last_login) || '없음') + ' · 마지막 학습 ' + (kstTime(m.last_sync) || '없음') + ' · 서버에 저장된 학습 기록 ' + recs + '개',
    '- 이 아이디로 최근 24시간에 받은 신청: ' + ((Number(mine.n) || 0) + 1) + '번째',
    '',
    '처리하기',
    link,
    '회원관리 화면에서 「임시 복구 코드 만들기」를 누르면 7일 동안 쓸 수 있는 복구 코드와 보낼 안내문이 나옵니다. 그 안내문을 위 연락처로 보내 주십시오.',
    '본인인지 확실하지 않으면 연락처로 먼저 확인하거나 「신청 닫기」를 누르십시오.'
  ]).join('\n');
  const mailed = await sendMail(env, mailPayload(m.login, at, body, link));
  if (mailed) await DB.prepare('UPDATE recovery_requests SET mailed = 1 WHERE id = ?1').bind(id).run();
  const out = { ok: true, mailed };
  /* 서버가 메일을 보내지 못하면(Apps Script 연결 실패 등) 계정 정보를 뺀 알림을 신청 화면이 대신 보냅니다 */
  if (!mailed && mailUrl(env)) out.notice = { to: mailUrl(env), pl: mailPayload(m.login, at, ['SODA Lehrwerk 회원 복구 신청 (신청 화면에서 보냄)', ''].concat(head, ['', '본인 확인 참고 정보와 처리: ' + link]).join('\n'), link) };
  return json(out, 200, cors);
}

const ROUTES = { '/signup': signup, '/login': login, '/me': me, '/logout': logout, '/password': password, '/recover': recover, '/recovery-code': recoveryCode, '/withdraw': withdraw, '/recovery-request': recoveryRequest, '/kv': kv, '/sync': sync };

/* ---------- 기록 저장·불러오기 (VOKALAB, /sync) ---------- */
async function sync(b, env, cors) {
  const me = await auth(env, b.tok, { sync: true }); /* 회원 서버: 학습 포탈 토큰 대신 회원 로그인 토큰 */
  if (!me) return json({ error: 'token' }, 401, cors);
  const sid = me.uid;
  const app = String(b.app || '');
  if (APPS.indexOf(app) < 0) return json({ error: 'app' }, 400, cors);
  let base = Number(b.rev);
  if (!Number.isSafeInteger(base) || base < 0) base = 0;
  const ch = Array.isArray(b.ch) ? b.ch : [];
  if (ch.length > MAX_CH) return json({ error: 'many' }, 413, cors);
  const now = Date.now(), seen = {}, list = [];
  for (let i = ch.length - 1; i >= 0; i--) { // 같은 키가 두 번 오면 뒤의 것
    const c = ch[i];
    if (!Array.isArray(c) || typeof c[0] !== 'string' || !c[0] || c[0].length > 200) return json({ error: 'input' }, 400, cors);
    if (c[1] !== null && typeof c[1] !== 'string') return json({ error: 'input' }, 400, cors);
    if (c[1] && c[1].length > MAX_VAL) return json({ error: 'large', k: c[0] }, 413, cors);
    if (seen[c[0]]) continue;
    seen[c[0]] = 1;
    let t = Number(c[2]);
    if (!Number.isFinite(t) || t < 0) t = now;
    list.push([c[0], c[1], Math.round(Math.min(t, now + 86400000))]);
  }
  await schema(env);
  const DB = env.DB;
  let rev = (await DB.prepare('SELECT rev FROM head WHERE sid = ?1 AND app = ?2').bind(sid, app).first('rev')) || 0;
  if (base > rev) return json({ reset: 1, rev, rows: [], acc: [], more: 0 }, 200, cors); // 서버 기록이 앱이 아는 것보다 뒤처짐(데이터베이스를 새로 만든 경우). 앱이 처음부터 다시 맞춥니다
  const acc = [];
  if (list.length) {
    const st = [DB.prepare('INSERT INTO head (sid, app, rev, up) VALUES (?1, ?2, 1, ?3) ON CONFLICT (sid, app) DO UPDATE SET rev = head.rev + 1, up = excluded.up').bind(sid, app, now)];
    for (const [k, v, t] of list) {
      st.push(DB.prepare('INSERT INTO rec (sid, app, k, v, t, r, up) VALUES (?1, ?2, ?3, ?4, ?5, (SELECT rev FROM head WHERE sid = ?1 AND app = ?2), ?6) ' +
        'ON CONFLICT (sid, app, k) DO UPDATE SET v = excluded.v, t = excluded.t, r = excluded.r, up = excluded.up WHERE rec.r <= ?7 RETURNING k').bind(sid, app, k, v, t, now, base));
    }
    st.push(DB.prepare('SELECT rev FROM head WHERE sid = ?1 AND app = ?2').bind(sid, app));
    const out = await DB.batch(st);
    for (let i = 1; i <= list.length; i++) { const rs = (out[i] && out[i].results) || []; if (rs.length) acc.push(rs[0].k); }
    rev = out[out.length - 1].results[0].rev;
  }
  // rev 뒤에 바뀐 기록(방금 저장한 것과 '~'로 시작하는 보관용 기록은 빼고). (r, k) 순서로 나누어 돌려줍니다
  let cr = base + 1, ck = '';
  if (Array.isArray(b.cur) && Number.isSafeInteger(Number(b.cur[0])) && typeof b.cur[1] === 'string') { cr = Number(b.cur[0]); ck = b.cur[1]; }
  const q = await DB.prepare("SELECT k, v, t, r FROM rec WHERE sid = ?1 AND app = ?2 AND (r > ?3 OR (r = ?3 AND k > ?4)) AND substr(k, 1, 1) <> '~' ORDER BY r, k LIMIT ?5")
    .bind(sid, app, cr, ck, PAGE_ROWS + 1).all();
  const found = q.results || [], rows = [], mine = {};
  acc.forEach(k => { mine[k] = 1; });
  let chars = 0, more = 0, cur = null;
  for (let i = 0; i < found.length; i++) {
    const x = found[i], len = x.v ? x.v.length : 0;
    if (i >= PAGE_ROWS || (rows.length && chars + len > PAGE_CHARS)) { more = 1; break; }
    cur = [x.r, x.k];
    if (mine[x.k] && x.r === rev) continue;
    rows.push([x.k, x.v, x.t, x.r]);
    chars += len;
  }
  return json({ rev, rows, acc, more, cur }, 200, cors);
}

/* ---------- 학습 저장: 모든 학습 앱의 localStorage 값 (/kv, SODA-LERNPORTAL/sync.js) ----------
   - 회원 확인은 /sync와 같은 회원 로그인 토큰입니다.
   - 값 하나(localStorage 키 하나)가 한 줄입니다. 저장할 때마다 학생별 번호(kvrev.rev)가 1씩 오르고,
     기기는 자기가 받은 마지막 번호(since) 뒤의 줄만 받아 갑니다. 한 번호의 줄을 다 주지 못하고 끊기면 cur(키)부터 이어 줍니다.
   - 같은 키를 두 기기가 고치면 나중에 고친 쪽이 남습니다. 기기 시계가 틀려도 요청의 now로 서버 시계에 맞춰 비교합니다.
   - 쿼리는 요청마다 6개 이하입니다(D1 무료 요금제 제한 50개). */
const KV_MAX_ITEMS = 200, KV_MAX_KEY = 400, KV_MAX_VAL = 1000000; // 값 하나의 최대 크기(UTF-8 바이트). 더 크면 저장하지 않고 skip으로 알림
const KV_PAGE_ROWS = 60, KV_PAGE_CHARS = 400000;

function utf8len(s) {
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    if (c < 0x80) n += 1; else if (c < 0x800) n += 2; else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++; } else n += 3;
  }
  return n;
}

async function kv(b, env, cors) {
  const me = await auth(env, b.tok, { sync: true }); /* 회원 서버: 학습 포탈 토큰 대신 회원 로그인 토큰 */
  if (!me) return json({ error: 'token' }, 401, cors);
  const sid = me.uid;
  await schema(env);
  const DB = env.DB, now = Date.now();
  const off = Number.isFinite(b.now) ? now - b.now : 0;
  const items = [], skip = [];
  if (Array.isArray(b.items)) {
    if (b.items.length > KV_MAX_ITEMS) return json({ error: 'many' }, 413, cors);
    const seen = new Set();
    for (let i = b.items.length - 1; i >= 0; i--) { // 같은 키가 두 번 오면 뒤의 것
      const it = b.items[i];
      if (!it || typeof it.k !== 'string' || !it.k || it.k.length > KV_MAX_KEY || seen.has(it.k)) continue;
      if (it.v !== null && it.v !== undefined && typeof it.v !== 'string') continue;
      const v = typeof it.v === 'string' ? it.v : null;
      if (v !== null && v.length > KV_MAX_VAL / 3 && utf8len(v) > KV_MAX_VAL) { skip.push(it.k); continue; }
      let t = Number(it.t);
      t = Number.isFinite(t) && t > 1 ? Math.round(t + off) : 1;
      if (t > now) t = now;
      if (t < 1) t = 1;
      seen.add(it.k);
      items.push({ k: it.k, v, t });
    }
  }
  const since = Math.max(0, Math.floor(Number(b.since) || 0));
  const cur = typeof b.cur === 'string' ? b.cur : '';
  const keys = JSON.stringify(items.map(x => x.k));
  const S = [];
  if (items.length) {
    S.push(DB.prepare('INSERT INTO kvrev (sid, rev, up) VALUES (?1, 1, ?2) ON CONFLICT (sid) DO UPDATE SET rev = kvrev.rev + 1, up = excluded.up').bind(sid, now));
    S.push(DB.prepare(
      "INSERT INTO kv (sid, k, v, t, rev, sz) " +
      "SELECT ?1, json_extract(value, '$.k'), json_extract(value, '$.v'), json_extract(value, '$.t'), (SELECT rev FROM kvrev WHERE sid = ?1), " +
      "COALESCE(length(CAST(json_extract(value, '$.v') AS BLOB)), 0) FROM json_each(?2) WHERE true " +
      "ON CONFLICT (sid, k) DO UPDATE SET v = excluded.v, t = excluded.t, rev = excluded.rev, sz = excluded.sz WHERE excluded.t >= kv.t"
    ).bind(sid, JSON.stringify(items)));
  }
  S.push(DB.prepare('SELECT COALESCE((SELECT rev FROM kvrev WHERE sid = ?1), 0) AS rev').bind(sid));
  /* 이 요청이 방금 쓴 줄은 빼고 받은 번호 뒤의 줄 */
  S.push(DB.prepare(
    "SELECT k, v, t, rev FROM kv WHERE sid = ?1 AND (rev > ?2 OR (rev = ?2 AND ?3 <> '' AND k > ?3)) " +
    "AND NOT (rev = COALESCE((SELECT rev FROM kvrev WHERE sid = ?1), 0) AND k IN (SELECT value FROM json_each(?4))) " +
    "ORDER BY rev, k LIMIT ?5"
  ).bind(sid, since, cur, keys, KV_PAGE_ROWS + 1));
  /* 서버에 더 나중에 고친 값이 있어 받아들이지 않은 값: 서버의 값을 돌려줍니다 */
  if (items.length) {
    S.push(DB.prepare(
      "SELECT k, v, t, rev FROM kv WHERE sid = ?1 AND k IN (SELECT value FROM json_each(?2)) AND rev <> (SELECT rev FROM kvrev WHERE sid = ?1)"
    ).bind(sid, keys));
  }
  const R = await DB.batch(S);
  const at = items.length ? 2 : 0;
  const rev = R[at].results[0].rev;
  let rows = R[at + 1].results || [], more = false, chars = 0;
  if (rows.length > KV_PAGE_ROWS) { rows = rows.slice(0, KV_PAGE_ROWS); more = true; }
  for (let i = 0; i < rows.length; i++) {
    chars += (rows[i].v ? rows[i].v.length : 0) + rows[i].k.length + 40;
    if (chars > KV_PAGE_CHARS && i > 0) { rows = rows.slice(0, i); more = true; break; }
  }
  const out = { ok: true, now, rev, more, items: rows.map(r => ({ k: r.k, v: r.v, t: r.t, r: r.rev })) };
  if (more) { const last = rows[rows.length - 1]; out.next = { since: last.rev, cur: last.k }; }
  if (items.length) {
    const rej = (R[R.length - 1].results || []).map(r => ({ k: r.k, v: r.v, t: r.t, r: r.rev }));
    if (rej.length) out.rej = rej;
  }
  if (skip.length) out.skip = skip;
  return json(out, 200, cors);
}

/* ---------- 선생님용 회원관리 (/admin) ----------
   - 화면(GET /admin)은 이 서버 주소에서 열고, 같은 주소의 /admin/api로만 숫자를 받습니다(다른 사이트에서 부르면 거절).
   - 비밀번호는 Cloudflare의 비밀 변수 ADMIN_PASSWORD와 비교합니다. 맞으면 12시간 쓰는 관리자 토큰을 줍니다.
     같은 비밀번호를 10번 틀리면 15분 동안 받지 않습니다. ADMIN_PASSWORD를 바꾸면 전에 준 토큰은 모두 무효입니다.
   - 보여 주는 것: 가입 통계(전체·오늘·최근 7일·30일, 최근 이용, 날짜별 가입·탈퇴), 회원 명단(검색·정렬), 명단 CSV 내려받기. */

async function signKey(env) {
  if (hmacKey) return hmacKey;
  await env.DB.prepare("INSERT OR IGNORE INTO sys (k, v) VALUES ('secret', ?1)").bind(b64u(rand(32))).run();
  const raw = await env.DB.prepare("SELECT v FROM sys WHERE k = 'secret'").first('v');
  if (!raw) throw fail(500, 'secret');
  hmacKey = await crypto.subtle.importKey('raw', enc.encode(raw), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return hmacKey;
}
async function pwPrint(env) { return hex(await sha256(enc.encode('soda-members-admin|' + String(env.ADMIN_PASSWORD || '')))).slice(0, 16); }
async function adminToken(env, exp) {
  const p = 'a1.' + exp.toString(36) + '.' + await pwPrint(env);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', await signKey(env), enc.encode(p)));
  return 'a1.' + exp.toString(36) + '.' + b64u(sig);
}
async function adminOk(env, atok) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = /^a1\.([0-9a-z]{1,12})\.([A-Za-z0-9_-]{43})$/.exec(String(atok || ''));
  if (!m || !(parseInt(m[1], 36) > Date.now())) return false;
  try { return await crypto.subtle.verify('HMAC', await signKey(env), b64uDec(m[2]), enc.encode('a1.' + m[1] + '.' + await pwPrint(env))); }
  catch (e) { return false; }
}

async function admin(request, env, url, path, origin) {
  try {
    if (request.method === 'GET' && path === '/admin') return html(ADMIN_PAGE);
    if (request.method !== 'POST' || path !== '/admin/api') return json({ error: 'notfound' }, 404, {});
    if (origin && origin !== url.origin) return json({ error: 'origin' }, 403, {});
    if (!env.DB) return json({ error: 'nodb' }, 500, {});
    const b = await readBody(request);
    await schema(env);
    const op = String(b.op || '');
    if (op === 'login') return await adminLogin(b, env);
    if (!(await adminOk(env, b.atok))) return json({ error: 'auth' }, 401, {});
    if (op === 'stats') return json(await adminStats(env), 200, {});
    if (op === 'list') return json(await adminList(env, b), 200, {});
    if (op === 'csv') return new Response(await adminCsv(env), { status: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store' } });
    if (op === 'requests') return json(await adminRequests(env), 200, {});
    if (op === 'issue') return await adminIssue(env, b);
    if (op === 'close') return await adminClose(env, b);
    return json({ error: 'op' }, 400, {});
  } catch (e) {
    const status = (e && e.status) || 500;
    return json({ error: (e && e.code) || 'server' }, status, {});
  }
}

async function adminLogin(b, env) {
  if (!env.ADMIN_PASSWORD) return json({ error: 'noadmin' }, 503, {});
  const DB = env.DB, now = Date.now();
  let f = { n: 0, at: 0 };
  try { f = JSON.parse((await DB.prepare("SELECT v FROM sys WHERE k = 'admin-fails'").first('v')) || '{"n":0,"at":0}'); } catch (e) {}
  if (f.n >= LOCK_FAILS && now - f.at < LOCK_MS) return json({ error: 'locked', wait: LOCK_MS - (now - f.at) }, 429, {});
  const ok = same(hex(await sha256(enc.encode(String(b.pw == null ? '' : b.pw)))), hex(await sha256(enc.encode(String(env.ADMIN_PASSWORD)))));
  if (!ok) {
    const n = now - f.at > LOCK_MS ? 1 : f.n + 1;
    await DB.prepare("INSERT INTO sys (k, v) VALUES ('admin-fails', ?1) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(JSON.stringify({ n, at: now })).run();
    return json({ error: 'pw', left: Math.max(0, LOCK_FAILS - n) }, 401, {});
  }
  await DB.prepare("DELETE FROM sys WHERE k = 'admin-fails'").run();
  const exp = now + ADMIN_TTL;
  return json({ ok: true, atok: await adminToken(env, exp), exp }, 200, {});
}

const ACTIVE = 'MAX(COALESCE(m.last_login, 0), COALESCE(m.last_sync, 0))';
const RECS = '(SELECT COUNT(*) FROM kv WHERE sid = m.uid AND v IS NOT NULL) + (SELECT COUNT(*) FROM rec WHERE sid = m.uid AND v IS NOT NULL)';

async function adminStats(env) {
  const DB = env.DB, now = Date.now(), today = kstDay(now);
  const r = await DB.batch([
    DB.prepare(`SELECT COUNT(*) AS total, SUM(${ACTIVE} >= ?1) AS a7, SUM(${ACTIVE} >= ?2) AS a30, SUM(m.last_sync IS NOT NULL) AS synced FROM members m`)
      .bind(now - 7 * DAY, now - 30 * DAY),
    DB.prepare('SELECT day, signups, withdrawals FROM daily WHERE day >= ?1 ORDER BY day').bind(today - 29),
    DB.prepare('SELECT COALESCE(SUM(signups), 0) AS s, COALESCE(SUM(withdrawals), 0) AS w FROM daily'),
    DB.prepare('SELECT (SELECT COUNT(*) FROM kv WHERE v IS NOT NULL) + (SELECT COUNT(*) FROM rec WHERE v IS NOT NULL) AS n')
  ]);
  const a = r[0].results[0] || {}, n = x => Number(x) || 0, by = {};
  for (const x of r[1].results || []) by[x.day] = x;
  const days = [];
  for (let d = today - 29; d <= today; d++) days.push({ day: d, s: by[d] ? n(by[d].signups) : 0, w: by[d] ? n(by[d].withdrawals) : 0 });
  const all = r[2].results[0] || {};
  /* 가입 수는 날짜별 기록(daily)으로 셉니다. 그 뒤 탈퇴한 사람의 가입도 들어갑니다(그래프와 같은 수) */
  const sum = k => days.slice(30 - k).reduce((acc, x) => acc + x.s, 0);
  return {
    ok: true, now, today, total: n(a.total), newToday: sum(1), new7: sum(7), new30: sum(30),
    active7: n(a.a7), active30: n(a.a30), synced: n(a.synced), signups: n(all.s), withdrawals: n(all.w), recs: n(r[3].results[0].n), days
  };
}

async function adminList(env, b) {
  const DB = env.DB, q = normLogin(b.q).slice(0, 40), page = Math.max(0, Math.min(100000, Math.floor(Number(b.page) || 0)));
  const SORTS = { new: 'm.created DESC', old: 'm.created ASC', login: 'm.login ASC', active: ACTIVE + ' DESC' };
  const order = SORTS[b.sort] || SORTS.new;
  const where = "WHERE (?1 = '' OR instr(m.login, ?1) > 0)";
  const r = await DB.batch([
    DB.prepare(`SELECT COUNT(*) AS n FROM members m ${where}`).bind(q),
    DB.prepare(`SELECT m.login, m.created, m.last_login, m.last_sync, ${RECS} AS recs FROM members m ${where} ORDER BY ${order}, m.login LIMIT ?2 OFFSET ?3`).bind(q, LIST_PAGE, page * LIST_PAGE)
  ]);
  return { ok: true, total: r[0].results[0].n, page, per: LIST_PAGE, rows: r[1].results || [] };
}

/* 복구 신청 목록: 처리할 신청 먼저, 그다음 최근 처리한 신청 */
async function adminRequests(env) {
  const DB = env.DB, now = Date.now();
  await cleanupRequests(DB, now).run();
  const r = await DB.batch([
    DB.prepare(`SELECT r.id, r.login, r.contact, r.note, r.ev, r.created, r.status, r.handled, r.used, r.mailed,
        m.uid AS m_uid, m.created AS m_created, m.last_login, m.last_sync, CASE WHEN m.uid IS NULL THEN 0 ELSE ${RECS} END AS recs,
        (SELECT COUNT(*) FROM recovery_requests x WHERE x.uid = r.uid AND x.created > ?1) AS n30
      FROM recovery_requests r LEFT JOIN members m ON m.uid = r.uid
      ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END, r.created DESC LIMIT 60`).bind(now - 30 * DAY),
    DB.prepare("SELECT COUNT(*) AS n FROM recovery_requests WHERE status = 'open'")
  ]);
  const rows = (r[0].results || []).map(x => ({
    id: x.id, login: x.login, contact: x.contact, note: x.note || '', ev: x.ev || 'none', created: x.created, status: x.status,
    handled: x.handled || 0, used: x.used || 0, mailed: !!x.mailed, member: !!x.m_uid, mCreated: x.m_created || 0,
    lastLogin: x.last_login || 0, lastSync: x.last_sync || 0, recs: Number(x.recs) || 0, n30: Number(x.n30) || 0
  }));
  return { ok: true, now, open: Number(r[1].results[0].n) || 0, rows };
}
/* 임시 복구 코드 만들기: 회원의 복구 코드를 바꾸고 7일 기한을 붙입니다. 코드는 이 응답에서만 보입니다 */
async function adminIssue(env, b) {
  const DB = env.DB, now = Date.now(), id = String(b.id || '');
  if (!/^[0-9a-f]{12}$/.test(id)) return json({ error: 'input' }, 400, {});
  const r = await DB.prepare('SELECT r.id, r.uid, r.login, r.contact, m.uid AS m_uid FROM recovery_requests r LEFT JOIN members m ON m.uid = r.uid WHERE r.id = ?1').bind(id).first();
  if (!r) return json({ error: 'noreq' }, 404, {});
  if (!r.m_uid) return json({ error: 'nomember' }, 404, {});
  const rc = newRc(), exp = now + RC_TEMP_MS;
  await DB.batch([
    DB.prepare('UPDATE members SET rh = ?2, rc_exp = ?3, fails = 0, fail_at = 0 WHERE uid = ?1').bind(r.uid, await seal(enc.encode(rcNorm(rc))), exp),
    DB.prepare("UPDATE recovery_requests SET status = 'sent', handled = ?2, used = NULL WHERE id = ?1").bind(id, now)
  ]);
  return json({ ok: true, rc, exp, login: r.login, contact: r.contact }, 200, {});
}
async function adminClose(env, b) {
  const id = String(b.id || '');
  if (!/^[0-9a-f]{12}$/.test(id)) return json({ error: 'input' }, 400, {});
  await env.DB.prepare("UPDATE recovery_requests SET status = 'closed', handled = ?2 WHERE id = ?1 AND status = 'open'").bind(id, Date.now()).run();
  return json({ ok: true }, 200, {});
}

function kstTime(t) {
  if (!t) return '';
  const x = new Date(Number(t) + KST), p = v => (v < 10 ? '0' : '') + v;
  return x.getUTCFullYear() + '-' + p(x.getUTCMonth() + 1) + '-' + p(x.getUTCDate()) + ' ' + p(x.getUTCHours()) + ':' + p(x.getUTCMinutes());
}
async function adminCsv(env) {
  const rows = (await env.DB.prepare(`SELECT m.login, m.created, m.last_login, m.last_sync, ${RECS} AS recs FROM members m ORDER BY m.created, m.login`).all()).results || [];
  const cell = v => { const s = String(v == null ? '' : v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const lines = [['아이디', '가입(한국 시간)', '마지막 로그인', '마지막 학습', '저장된 학습 기록 수'].join(',')];
  for (const x of rows) lines.push([x.login, kstTime(x.created), kstTime(x.last_login), kstTime(x.last_sync), x.recs].map(cell).join(','));
  return '﻿' + lines.join('\r\n') + '\r\n'; // 엑셀이 한글을 바르게 읽도록 BOM을 붙입니다
}

/* 회원관리 화면. 이 안의 스크립트에는 템플릿 문자열(백틱)을 쓰지 않습니다 */
const ADMIN_PAGE = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>SODA Lehrwerk 회원관리</title>
<style>
:root{color-scheme:light dark;--ink:#1E1E1E;--sub:#666;--faint:#8A8A86;--line:#E0E0DB;--card:#fff;--bg:#FAFAF8;--accent:#384568;--onAccent:#fff;--track:#ECEDF3;--warn:#B5382C}
@media (prefers-color-scheme:dark){:root{--ink:#ECEAE4;--sub:#A9B0BA;--faint:#7C8591;--line:#2A313B;--card:#1B2028;--bg:#14181E;--accent:#AEB9DD;--onAccent:#14181E;--track:#232A3D;--warn:#F08A7E}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased;word-break:keep-all}
main{max-width:920px;margin:0 auto;padding:44px 20px 60px}
.eyebrow{margin:0;font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--sub)}
h1{margin:4px 0 6px;font-size:30px;line-height:1.25;letter-spacing:-.02em}
.meta{margin:0 0 22px;font-size:13.5px;color:var(--sub)}
.top{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.panel{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px}
.login{max-width:380px}
label{display:block;font-size:12.5px;font-weight:600;color:var(--sub);margin-bottom:4px}
input,select{font:inherit;font-size:15px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:8px 11px}
input:focus,select:focus{outline:2px solid var(--accent);outline-offset:1px}
.login input{width:100%}
button{font:inherit;font-size:14px;font-weight:700;border-radius:10px;padding:9px 16px;cursor:pointer;border:1px solid var(--line);background:var(--card);color:var(--ink)}
button.primary{background:var(--accent);border-color:var(--accent);color:var(--onAccent)}
button:disabled{opacity:.45;cursor:default}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:12px}
.err{margin:10px 0 0;font-size:13.5px;color:var(--warn);min-height:1.4em}
.cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px}
.k{font-size:12.5px;font-weight:600;color:var(--sub)}
.v{margin-top:2px;font-size:28px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:var(--accent);font-variant-numeric:tabular-nums}
.v small{margin-left:2px;font-size:14px;font-weight:700}
.s{margin-top:2px;font-size:12px;color:var(--sub)}
h2{margin:32px 0 10px;font-size:17px;letter-spacing:-.01em}
.chart{display:flex;align-items:flex-end;gap:3px;height:120px;padding:14px 14px 0}
.chart .c{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;min-width:0;height:100%}
.chart .b{width:100%;max-width:18px;border-radius:4px 4px 0 0;background:var(--accent);min-height:1px}
.chart .b.z{background:var(--track)}
.axis{display:flex;justify-content:space-between;padding:6px 14px 12px;font-size:11.5px;color:var(--faint);font-variant-numeric:tabular-nums}
.tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
.tools input{flex:1 1 180px;min-width:0}
.box{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
th,td{padding:9px 14px;text-align:left;border-bottom:1px solid var(--line);white-space:nowrap}
th{font-size:12.5px;font-weight:600;color:var(--sub)}
td.n,th.n{text-align:right}
tr:last-child td{border-bottom:0}
td.empty{text-align:center;color:var(--sub);padding:22px 14px}
.na{color:var(--faint)}
.pager{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;font-size:13px;color:var(--sub)}
.note{margin:8px 2px 0;font-size:12.5px;color:var(--sub)}
#reqBox{margin-bottom:30px}
h2.first{margin-top:0;display:flex;align-items:center;gap:8px}
.badge{padding:2px 10px;border-radius:999px;background:var(--warn);color:#fff;font-size:12px;font-weight:700;letter-spacing:0}
.req{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:10px}
.req.is-open{border-color:var(--accent)}
.req.focus{box-shadow:0 0 0 3px var(--track)}
.req-h{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}
.req-h b{font-size:16px}
.req-t{font-size:13px;color:var(--sub)}
.tag{margin-left:auto;font-size:12px;font-weight:700;padding:3px 10px;border-radius:999px;background:var(--track);color:var(--sub)}
.tag.open{background:var(--accent);color:var(--onAccent)}
.tag.ok{color:var(--accent)}
.req-d{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;margin:12px 0 0;font-size:14px}
.req-d dt{color:var(--sub);font-weight:600;white-space:nowrap}
.req-d dd{margin:0;min-width:0;overflow-wrap:anywhere}
.ev-session,.ev-device{color:var(--accent);font-weight:600}
.ev-other,.warn{color:var(--warn)}
button.mini{padding:2px 9px;font-size:12px;margin-left:4px;border-radius:8px}
a.btn{display:inline-block;font-size:14px;font-weight:700;border-radius:10px;padding:9px 16px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-decoration:none}
.issued{margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--bg);border:1px dashed var(--line)}
.issued .code{margin:2px 0 4px;font:700 22px/1.3 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.06em;color:var(--accent)}
.issued .s{margin:0 0 10px}
.issued textarea{width:100%;font:inherit;font-size:13.5px;line-height:1.55;color:var(--ink);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:8px 10px;resize:vertical}
@media (max-width:720px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){main{padding:32px 16px 48px}h1{font-size:26px}.card{padding:12px}.v{font-size:23px}th,td{padding:8px 10px}}
</style>
</head>
<body>
<main>
<div class="top"><div><p class="eyebrow">SODA LEHRWERK</p><h1>회원관리</h1><p class="meta" id="meta">선생님 전용 화면입니다.</p></div>
<button id="out" hidden>나가기</button></div>

<section class="panel login" id="loginBox" hidden>
  <form id="loginForm">
    <label for="pw">관리자 비밀번호</label>
    <input id="pw" type="password" autocomplete="current-password" required>
    <div class="row"><button class="primary" type="submit">들어가기</button></div>
    <p class="err" id="loginErr" role="alert"></p>
  </form>
</section>

<div id="dash" hidden>
  <section id="reqBox" hidden>
    <h2 class="first">복구 신청 <span class="badge" id="reqBadge" hidden></span></h2>
    <div id="reqList"></div>
    <p class="note">복구 코드를 잃어버린 회원이 회원 화면에서 보낸 신청입니다. 신청이 오면 선생님 메일로도 알림이 갑니다. 「임시 복구 코드 만들기」를 누르면 7일 동안 쓸 수 있는 코드와 보낼 안내문이 나옵니다. 본인인지 확실하지 않으면 연락처로 먼저 확인하십시오. 처리한 신청은 30일, 처리하지 않은 신청은 90일이 지나면 연락처와 함께 지워집니다.</p>
  </section>
  <section class="cards" id="cards"></section>
  <h2>날짜별 가입 (최근 30일)</h2>
  <div class="box"><div class="chart" id="chart"></div><div class="axis"><span id="ax0"></span><span id="ax1"></span></div></div>
  <p class="note" id="chartNote"></p>
  <h2>회원 명단</h2>
  <div class="tools">
    <input id="q" type="search" placeholder="아이디 검색" autocomplete="off">
    <select id="sort" aria-label="정렬">
      <option value="new">최근 가입 순</option><option value="old">오래된 가입 순</option><option value="active">최근 이용 순</option><option value="login">아이디 순</option>
    </select>
    <button id="csv">명단 내려받기 (CSV)</button>
  </div>
  <div class="box"><div class="scroll"><table>
    <thead><tr><th>아이디</th><th>가입</th><th>마지막 로그인</th><th>마지막 학습</th><th class="n">저장된 기록</th></tr></thead>
    <tbody id="rows"></tbody>
  </table></div></div>
  <div class="pager"><span id="count"></span><span><button id="prev">이전</button> <button id="next">다음</button></span></div>
  <p class="note">「마지막 학습」은 회원으로 로그인한 채 학습 앱을 연 마지막 시각입니다(10분 단위). 「저장된 기록」은 서버에 저장된 학습 기록의 개수입니다.</p>
</div>
</main>
<script>
(function () {
  var KEY = 'soda-members-admin', st = { page: 0, total: 0 }, $ = function (id) { return document.getElementById(id); };
  function tok() { try { var x = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return x && x.exp > Date.now() ? x.atok : ''; } catch (e) { return ''; } }
  function fmt(n) { return String(Math.round(Number(n) || 0)).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ','); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function when(t) { if (!t) return ''; var x = new Date(Number(t) + 9 * 3600000); return x.getUTCFullYear() + '.' + two(x.getUTCMonth() + 1) + '.' + two(x.getUTCDate()) + ' ' + two(x.getUTCHours()) + ':' + two(x.getUTCMinutes()); }
  function dayLabel(d) { var x = new Date(d * 86400000); return two(x.getUTCMonth() + 1) + '.' + two(x.getUTCDate()); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(op, data, raw) {
    var b = data || {}; b.op = op; if (op !== 'login') b.atok = tok();
    return fetch('/admin/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b), credentials: 'omit', cache: 'no-store' }).then(function (r) {
      if (r.status === 401 && op !== 'login') { show(false); throw new Error('auth'); }
      if (raw && r.ok) return r.text();
      return r.json().then(function (j) { j._s = r.status; return j; });
    });
  }
  function show(on) {
    $('loginBox').hidden = on; $('dash').hidden = !on; $('out').hidden = !on;
    if (!on) { try { sessionStorage.removeItem(KEY); } catch (e) {} setTimeout(function () { $('pw').focus(); }, 0); }
  }
  function card(k, v, s) { return '<div class="card"><div class="k">' + k + '</div><div class="v">' + v + '</div><div class="s">' + (s || '') + '</div></div>'; }
  function stats() {
    return api('stats').then(function (j) {
      $('meta').textContent = when(j.now) + ' 기준 · 탈퇴한 회원은 명단에서 빠집니다';
      $('cards').innerHTML =
        card('전체 회원', fmt(j.total) + '<small>명</small>', '지금까지 가입 ' + fmt(j.signups) + ' · 탈퇴 ' + fmt(j.withdrawals)) +
        card('오늘 가입', fmt(j.newToday) + '<small>명</small>', '최근 7일 ' + fmt(j.new7) + '명') +
        card('최근 30일 가입', fmt(j.new30) + '<small>명</small>', '하루 평균 ' + (j.new30 / 30).toFixed(1) + '명') +
        card('최근 7일 이용', fmt(j.active7) + '<small>명</small>', '최근 30일 ' + fmt(j.active30) + '명 · 기록 저장 회원 ' + fmt(j.synced) + '명');
      var max = 1, i, h = '';
      for (i = 0; i < j.days.length; i++) max = Math.max(max, j.days[i].s);
      for (i = 0; i < j.days.length; i++) {
        var x = j.days[i], p = x.s / max * 100;
        h += '<div class="c" title="' + dayLabel(x.day) + ' 가입 ' + x.s + '명' + (x.w ? ' · 탈퇴 ' + x.w + '명' : '') + '"><div class="b' + (x.s ? '' : ' z') + '" style="height:' + (x.s ? Math.max(4, p) : 2) + '%"></div></div>';
      }
      $('chart').innerHTML = h;
      $('ax0').textContent = dayLabel(j.days[0].day); $('ax1').textContent = dayLabel(j.days[j.days.length - 1].day) + ' (오늘)';
      var s30 = 0, w30 = 0; for (i = 0; i < j.days.length; i++) { s30 += j.days[i].s; w30 += j.days[i].w; }
      $('chartNote').textContent = '최근 30일 가입 ' + s30 + '명, 탈퇴 ' + w30 + '명. 막대에 손가락이나 마우스를 올리면 그날의 수가 나옵니다.';
    });
  }
  var qT = 0;
  function list() {
    return api('list', { q: $('q').value.trim(), sort: $('sort').value, page: st.page }).then(function (j) {
      st.total = j.total;
      var h = '', i, x;
      for (i = 0; i < j.rows.length; i++) {
        x = j.rows[i];
        h += '<tr><td>' + esc(x.login) + '</td><td>' + when(x.created) + '</td><td>' + (x.last_login ? when(x.last_login) : '<span class="na">—</span>') + '</td><td>' + (x.last_sync ? when(x.last_sync) : '<span class="na">—</span>') + '</td><td class="n">' + fmt(x.recs) + '</td></tr>';
      }
      $('rows').innerHTML = h || '<tr><td colspan="5" class="empty">' + ($('q').value.trim() ? '찾는 아이디가 없습니다.' : '아직 회원이 없습니다.') + '</td></tr>';
      var from = j.total ? j.page * j.per + 1 : 0, to = Math.min(j.total, (j.page + 1) * j.per);
      $('count').textContent = fmt(j.total) + '명 중 ' + fmt(from) + '–' + fmt(to);
      $('prev').disabled = j.page <= 0; $('next').disabled = to >= j.total;
    });
  }
  /* ---------- 복구 신청 ---------- */
  var EV = {
    session: '이 아이디로 지금도 로그인되어 있는 기기에서 신청했습니다(가장 확실).',
    device: '이 아이디로 공부한 기록이 남아 있는 기기에서 신청했습니다.',
    other: '다른 회원의 기록만 남아 있는 기기에서 신청했습니다(공용 기기이거나 본인이 아닐 수 있음).',
    none: '회원 기록이 없는 기기에서 신청했습니다(새 기기나 다른 브라우저이거나 브라우저 데이터를 지운 경우).'
  };
  var KONTO = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk/konto/#login';
  function opt(t) { return t ? when(t) : '<span class="na">—</span>'; }
  function tagOf(x) {
    if (x.status === 'open') return '<span class="tag open">처리할 신청</span>';
    if (x.status === 'sent') return '<span class="tag">임시 복구 코드 만듦 · ' + when(x.handled) + '</span>';
    if (x.status === 'used') return '<span class="tag ok">회원이 새 비밀번호를 만듦 · ' + when(x.used) + '</span>';
    return '<span class="tag">닫음 · ' + when(x.handled) + '</span>';
  }
  function reqItem(x) {
    var acct = x.member ? '가입 ' + when(x.mCreated) + ' · 마지막 로그인 ' + opt(x.lastLogin) + ' · 마지막 학습 ' + opt(x.lastSync) + ' · 저장된 기록 ' + fmt(x.recs) + '개'
      : '<span class="warn">탈퇴했거나 없는 회원입니다.</span>';
    var btns = '';
    if (x.member) btns += '<button class="' + (x.status === 'open' ? 'primary' : '') + '" data-issue="' + x.id + '">' + (x.status === 'open' ? '임시 복구 코드 만들기' : '임시 복구 코드 다시 만들기') + '</button>';
    if (x.status === 'open') btns += '<button data-close="' + x.id + '">신청 닫기</button>';
    return '<article class="req' + (x.status === 'open' ? ' is-open' : '') + '" data-r="' + x.id + '">' +
      '<div class="req-h"><b>' + esc(x.login) + '</b><span class="req-t">' + when(x.created) + ' 신청' + (x.n30 > 1 ? ' · 최근 30일 신청 ' + x.n30 + '번' : '') + (x.mailed ? '' : ' · 서버에서 알림 메일을 보내지 못함') + '</span>' + tagOf(x) + '</div>' +
      '<dl class="req-d"><dt>연락처</dt><dd>' + esc(x.contact) + ' <button class="mini" data-copy="' + esc(x.contact) + '">복사</button></dd>' +
      '<dt>남긴 말</dt><dd>' + (x.note ? esc(x.note).replace(/\\n/g, '<br>') : '<span class="na">없음</span>') + '</dd>' +
      '<dt>신청한 기기</dt><dd class="ev-' + esc(x.ev) + '">' + (EV[x.ev] || EV.none) + '</dd>' +
      '<dt>계정</dt><dd>' + acct + '</dd></dl>' +
      (btns ? '<div class="row">' + btns + '</div>' : '') + '<div class="issued" hidden></div></article>';
  }
  function badge(n) { $('reqBadge').hidden = !n; $('reqBadge').textContent = '처리할 신청 ' + n + '건'; }
  function requests() {
    return api('requests').then(function (j) {
      var rows = j.rows || [];
      $('reqBox').hidden = !rows.length;
      badge(j.open || 0);
      $('reqList').innerHTML = rows.map(reqItem).join('');
      focusReq();
    });
  }
  /* 메일의 링크(/admin#r=신청번호)로 들어오면 그 신청을 보여 줍니다 */
  function focusReq() {
    var m = /^#r=([0-9a-f]{12})$/.exec(location.hash || ''), el = m && document.querySelector('[data-r="' + m[1] + '"]');
    if (!el) return;
    el.classList.add('focus');
    setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 60);
  }
  function guide(login, rc, exp) {
    return '안녕하세요. 소피아 독일어학원입니다.\\nSODA Lehrwerk 회원 복구 신청을 확인했습니다.\\n\\n아이디: ' + login + '\\n임시 복구 코드: ' + rc + '\\n사용 기한: ' + when(exp) + '까지\\n\\n' +
      KONTO + ' 에서 「비밀번호를 잊었어요」를 누르고 아이디, 임시 복구 코드, 새 비밀번호를 넣어 주십시오. 새 비밀번호를 만들면 새 복구 코드가 나오니 따로 보관해 주십시오.';
  }
  function sendLink(contact, msg) {
    var c = String(contact || '').trim(), tel = c.replace(/[\\s().-]/g, '');
    if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$/.test(c)) return '<a class="btn" href="mailto:' + c + '?subject=' + encodeURIComponent('[SODA Lehrwerk] 회원 복구 코드 안내') + '&body=' + encodeURIComponent(msg) + '">메일 쓰기</a>';
    if (/^\\+?[0-9]{9,15}$/.test(tel)) return '<a class="btn" href="sms:' + tel + '?&body=' + encodeURIComponent(msg) + '">문자 쓰기</a>';
    return '';
  }
  function copy(text, btn) {
    var label = btn.getAttribute('data-label') || btn.textContent;
    btn.setAttribute('data-label', label);
    var done = function (ok) { btn.textContent = ok ? '복사했습니다' : '복사하지 못했습니다'; setTimeout(function () { btn.textContent = label; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    else done(false);
  }
  $('reqList').addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    var art = b.closest('.req');
    if (b.hasAttribute('data-copy')) { copy(b.getAttribute('data-copy'), b); return; }
    if (b.hasAttribute('data-copytext')) { copy(art.querySelector('.issued textarea').value, b); return; }
    if (b.hasAttribute('data-close')) {
      if (!confirm('이 신청을 닫습니다. 임시 복구 코드는 만들지 않습니다. 계속할까요?')) return;
      b.disabled = true;
      api('close', { id: b.getAttribute('data-close') }).then(function () { requests(); }, function () { b.disabled = false; });
      return;
    }
    if (!b.hasAttribute('data-issue')) return;
    var login = art.querySelector('.req-h b').textContent;
    if (!confirm(login + '의 임시 복구 코드를 만듭니다.\\n지금 쓰던 복구 코드는 더 쓸 수 없게 되고, 새 코드는 7일 동안 쓸 수 있습니다. 계속할까요?')) return;
    b.disabled = true;
    api('issue', { id: b.getAttribute('data-issue') }).then(function (j) {
      b.disabled = false;
      if (!j.ok) { alert(j.error === 'nomember' ? '탈퇴했거나 없는 회원이라 만들 수 없습니다.' : '만들지 못했습니다. 다시 해 주십시오.'); return; }
      var msg = guide(j.login, j.rc, j.exp), box = art.querySelector('.issued');
      box.innerHTML = '<div class="k">임시 복구 코드</div><p class="code">' + esc(j.rc) + '</p>' +
        '<p class="s">' + when(j.exp) + '까지 쓸 수 있습니다. 이 코드는 지금 이 화면에서만 보입니다. 다시 만들면 앞 코드는 쓸 수 없습니다.</p>' +
        '<label>보낼 안내문</label><textarea readonly rows="10">' + esc(msg) + '</textarea>' +
        '<div class="row"><button class="primary" data-copytext>안내문 복사</button>' + sendLink(j.contact, msg) + '</div>';
      box.hidden = false;
      art.classList.remove('is-open');
      var tag = art.querySelector('.tag'); tag.className = 'tag'; tag.textContent = '임시 복구 코드 만듦 · ' + when(Date.now());
      var cl = art.querySelector('[data-close]'); if (cl) cl.remove();
      b.className = ''; b.textContent = '임시 복구 코드 다시 만들기';
      api('requests').then(function (r) { badge(r.open || 0); }, function () {});
    }, function () { b.disabled = false; });
  });
  window.addEventListener('hashchange', focusReq);

  function load() { show(true); return Promise.all([requests(), stats(), list()]).catch(function () {}); }
  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = this.querySelector('button'); btn.disabled = true; $('loginErr').textContent = '';
    api('login', { pw: $('pw').value }).then(function (j) {
      btn.disabled = false;
      if (j.ok) { try { sessionStorage.setItem(KEY, JSON.stringify({ atok: j.atok, exp: j.exp })); } catch (e) {} $('pw').value = ''; load(); return; }
      $('loginErr').textContent = j.error === 'noadmin' ? '관리자 비밀번호가 아직 없습니다. Cloudflare의 soda-members 설정에서 비밀 변수 ADMIN_PASSWORD를 넣어 주십시오.'
        : j.error === 'locked' ? '비밀번호를 여러 번 틀려 ' + Math.ceil(j.wait / 60000) + '분 뒤에 다시 넣을 수 있습니다.'
        : '비밀번호가 맞지 않습니다.' + (j.left <= 5 ? ' ' + j.left + '번 더 틀리면 15분 동안 들어갈 수 없습니다.' : '');
    }, function () { btn.disabled = false; $('loginErr').textContent = '서버에 연결하지 못했습니다.'; });
  });
  $('q').addEventListener('input', function () { clearTimeout(qT); qT = setTimeout(function () { st.page = 0; list(); }, 250); });
  $('sort').addEventListener('change', function () { st.page = 0; list(); });
  $('prev').addEventListener('click', function () { if (st.page > 0) { st.page--; list(); } });
  $('next').addEventListener('click', function () { st.page++; list(); });
  $('out').addEventListener('click', function () { show(false); });
  $('csv').addEventListener('click', function () {
    var btn = this; btn.disabled = true;
    api('csv', null, true).then(function (text) {
      btn.disabled = false;
      if (typeof text !== 'string') return;
      var d = new Date(Date.now() + 9 * 3600000), name = 'SODA Lehrwerk 회원 명단 ' + d.getUTCFullYear() + '-' + two(d.getUTCMonth() + 1) + '-' + two(d.getUTCDate()) + '.csv';
      /* 브라우저가 글자로 읽으면서 앞의 BOM을 떼므로 다시 붙입니다(엑셀이 한글을 바르게 읽도록) */
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\\ufeff' + text.replace(/^\\ufeff/, '')], { type: 'text/csv;charset=utf-8' })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }, function () { btn.disabled = false; });
  });
  if (tok()) load(); else show(false);
})();
</script>
</body>
</html>`;
