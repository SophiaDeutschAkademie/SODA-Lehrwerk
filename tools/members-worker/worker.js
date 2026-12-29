/* SODA Lehrwerk 회원 서버 (Cloudflare Worker, 이름: soda-members)

   SODA-Lehrwerk의 회원 가입·로그인과, 회원이 학습 앱에서 공부한 기록의 저장(다른 기기에서 이어 하기)을 맡습니다.
   소피아 독일어학원 수강생의 학습 포탈(SODA-LERNPORTAL, 저장 서버 soda-sync)과는 계정도 기록도 따로입니다.
   학습 기록 저장 부분(readBody, sync, kv)은 학습 포탈 저장 서버(SODA-LERNPORTAL/sync-server/soda-sync.js)와 같은 코드이고
   회원 확인(auth)만 다릅니다. 그쪽 저장 방식을 고치면 여기도 같이 고칩니다.
   한 가지, 목차의 단어 암기 랭킹(/rang)은 회원과 수강생의 VOKALAB 기록을 함께 셉니다(학습 포탈 저장 서버의 D1은 읽기만 함).

   Cloudflare 설정
   - D1 데이터베이스 soda-members를 이 Worker에 바인딩합니다. 변수 이름은 DB입니다. 표는 첫 요청 때 자동으로 만듭니다.
   - 학습 포탈 저장 서버의 D1 soda-sync를 변수 이름 SYNC로 함께 바인딩합니다. 단어 암기 랭킹에서 읽기만 하고, 없으면 회원만으로 셉니다.
   - 접속자 카운터의 D1 soda-counter를 변수 이름 COUNT로 바인딩합니다. 회원이 탈퇴할 때 그 회원의 발음 채점 사용량(aus_nutz · aus_name)을 지우는 데만 씁니다.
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
   - 회원별 학습 기록: 선생님이 회원관리 화면에서 모든 회원의 학습 현황(어떤 학습을 언제 얼마나 했는지)을 봅니다. 따로 동의를 묻지 않고
     회원 화면(konto)의 가입 안내 「수집하는 정보와 쓰는 곳」에 적어 둡니다(2026-12-14). 앱별로 공부한 날짜·시각(표 act)을 모으고 1년이 지나면 지웁니다.

   요청 (본문은 JSON)
   - GET  /                 상태 확인
   - GET  /stats            {ok, members}  지금 회원 수(Lehrwerk 목차 맨 위 카운터 줄의 맨 오른쪽에 보임)
   - GET  /rang             {ok, days, n, top:[{n, d}]}  단어 암기 랭킹(Lehrwerk 목차 홈 탭). 아이디는 일부를 가리고 줍니다
   - POST /signup           {login, pk, hp} → {ok, uid, login, tok, exp, rc}       hp: 사람에게 보이지 않는 칸(채워져 오면 거절)
   - POST /login            {login, pk} → {ok, uid, login, tok, exp}
   - POST /me               {tok} → {ok, uid, login, created, lastSync, recs}
   - POST /logout           {tok}
   - POST /password         {tok, pk, npk}  비밀번호 바꾸기. 이 기기 말고 다른 기기의 로그인은 끝납니다
   - POST /recover          {login, rc, npk} → {ok, uid, login, tok, exp, rc}       복구 코드로 새 비밀번호. 새 복구 코드를 줍니다
   - POST /recovery-code    {tok, pk} → {ok, rc}  복구 코드 새로 만들기
   - POST /withdraw         {tok, pk}  회원 탈퇴. 계정과 학습 기록, 접속자 카운터에 적힌 발음 채점 사용량을 바로 지웁니다
   - POST /recovery-request {login, contact, note, dev:{tok, uids}, hp} → {ok, mailed[, again][, notice]}  복구 신청
                            서버가 메일을 보내지 못하면 notice(계정 정보를 뺀 알림)를 주어 신청 화면이 대신 보냅니다
   - POST /kv, /sync        학습 기록 저장. 학습 포탈 저장 서버(soda-sync)와 같은 형식이고 tok만 회원 로그인 토큰입니다.
                            /kv: SODA-LERNPORTAL/sync.js(모든 학습 앱), /sync: VOKALAB
                            /kv로 받은 값의 키·시각으로 날짜별 학습 시각(act)을 더합니다. 이 기기에 전부터 있던 값(o:1)은 빼고 셉니다
   - GET  /admin            선생님용 회원관리 화면(복구 신청·명단·검색·가입 통계·CSV 내려받기·회원별 학습 기록). ADMIN_PASSWORD로 들어갑니다
                            복구 신청 메일의 링크는 /admin#r=신청번호, 회원별 학습 기록은 /admin#m=아이디 로 바로 보여 줍니다
   - POST /admin/api        회원관리 화면이 씁니다(이 서버 주소에서 연 화면만)
                            op view · viewok 는 접속 통계 페이지(soda-counter 의 /report)에 들어갈 때 그 서버가 Cloudflare 안에서 부릅니다

   저장하는 것: 아이디, 비밀번호 키의 해시, 복구 코드의 해시, 가입·마지막 로그인·마지막 학습 시각, 학습 앱이 브라우저에 저장하던 학습 기록,
   날짜별 가입·탈퇴 수, 앱별 학습 날짜·시각(1년이 지나면 지움). 회원 정보로 이름·이메일·전화번호·IP는 받지 않습니다.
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
const VIEW_TTL = 30 * DAY;             // 접속 통계 페이지의 보기 전용 표시를 쓰는 기간
const LIST_PAGE = 50;
const LOGIN_RE = /^[a-z0-9][a-z0-9._-]{3,19}$/;
const PK_RE = /^[A-Za-z0-9+/]{43}=$/;
const TOK_RE = /^[A-Za-z0-9_-]{43}$/;
const RC_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 헷갈리는 I·O·0·1을 뺀 32자
const RESERVED = ['admin', 'administrator', 'root', 'system', 'soda', 'sodadeutsch', 'sophia', 'sophiadeutsch', 'teacher', 'lehrer', 'support', 'info', 'null', 'undefined'];

/* 회원별 학습 기록(회원관리 화면) */
const ACT_KEEP_DAYS = 366;              // 날짜별 학습 시각(act)을 남겨 두는 기간
const ACT_PAST_MS = 30 * DAY;           // 이보다 오래된 시각이 적힌 값은 날짜별 학습에 넣지 않음(오래 꺼 둔 기기, 틀린 시계)
const SLOT_MS = 5 * 60000;              // 학습 시간은 값을 저장한 5분 칸의 수로 셉니다
const VAL_ROWS = 60;                    // 회원관리 화면에 학습 기록 값을 한 번에 주는 줄 수(글자 수는 PAGE_CHARS까지)
/* 학습 앱: 학습 앱이 브라우저에 저장하는 키 → 앱. 이름은 Lehrwerk 목차와 같게 씁니다. 회원관리 화면이 이 순서·이름을 씁니다.
   앱을 새로 만들거나 저장 키를 바꾸면 여기와 recLib(앱별 요약)를 함께 고칩니다 */
const APP_LIST = [
  ['syntalab', 'Syntalab', '문법 교재', /^sda-lehrwerk-grammatik-v1$/],
  ['uebungen', 'Grammatikübungen', '문법 연습', /^sda-lehrwerk-grammatik-ueb-v1$/],
  ['kinder', 'SODA Kinder', '어린이 독일어', /^soda-kinder-v1$/],
  ['jugend', 'SODA Jugendliche', '청소년 독일어', /^soda-jugend-v1$/],
  ['basis', 'SODA Basis', '성인 독일어', /^soda-basis-v1$/],
  ['studium', 'SODA Studium', '대학생 독일어', /^soda-studium-v1$/],
  ['beruf', 'SODA Beruf', '직장인 독일어', /^soda-beruf-v1$/],
  ['lese', 'Lesetraining', '독해 훈련', /^soda-lese-(done|log|sent)$/],
  ['hoer', 'Hörtraining', '듣기 훈련', /^(listening-loop-history-soda-hoertraining(-lv|-merged|-sent)?$|soda-hoertraining-web-)/],
  ['schreib', 'Schreibtraining', '쓰기 훈련', /^soda-schreib-(draft:|ueb$|sent$)/],
  ['diktat', 'Diktattraining', '받아쓰기 훈련', /^soda-diktat-v1$/],
  ['aussprache', 'Aussprachetraining', '발음 훈련', /^soda-aussprache-v1$/],
  ['nuance', 'Nuancentraining', '뉘앙스 훈련', /^soda-nuance:/],
  ['formen', 'Formentrainer', '변화 훈련', /^soda-formen:/],
  ['fehler', 'Fehlerklinik', '오류 클리닉', /^soda-fehler:/],
  ['satz', 'Satzwerkstatt', '문장 강화', /^soda-satz:/],
  ['vokalab', 'Vokalab', '독일어 단어장', /^voka-/],
  ['woerter', 'Meine Wörter', '내 단어', /^soda-woerter:v1$/],
  ['wdh', 'Wiederholung', '오늘 복습', /^soda-wdh:v1$/],
  ['ausdruecke', 'Ausdrücke', '표현 카드', /^soda-(vmp-leitner|nvv-(leitner|known)|adjektiv-leitner|redemittel-leitner|chunking-known$|kuerze-leitner|muster-leitner|mir-leitner|genitiv-leitner|redewendung-leitner|business-leitner)/],
  ['goethe', 'Goethe-Zertifikat', 'Modelltest', /^sodaGZ[A-Z0-9]+\.v\d+\.mt\d/],
  ['telc', 'telc Deutsch', 'Modelltest', /^sodaTelc[A-Za-z0-9]+\.v\d+\.mt\d/],
  ['testdaf', 'TestDaF', 'Modelltest', /^sodaTestDaF\.v\d+\.mt\d/],
  ['sprechen', 'SODA Sprechen', '말하기 실전 연습', /^soda-sprechen:/],
  ['kurs', 'SODA A2–C1 과정', '수강생 챕터', /_answers|_ab_v\d|^soda-xl\||^sda-explikation:/],
  ['gkurs', 'SODA GRAMMATIK KURS', '수강생 과정', /^(uebung-lektion-|soda-gk-quiz:|soda-ueb-|soda-zus-|soda-merkheft-|soda-grammatik-progress)/],
  ['zdz', 'Zwischen den Zeilen', '독해 텍스트', /^zdz-ans:/],
  ['einstufung', 'Einstufungstest', '레벨 테스트', /^soda-einstufungstest/]
];
const APP_SKIP = /(^|[-_.:])name$|\.v\d+\.font$|^(zdz-level|soda-lese-scale|soda-formen:set|soda-fehler:set|soda-satz:set|soda-ausdruecke:set|soda-aussprache:set|soda-erin:v1|soda-ans:sent|soda-lern:set|voka-heute)$|^soda-act:|^soda-kurs-w:/; // 이름 칸과 화면 설정, 이름 없이 보낸 답의 목록, 「나의 학습」의 설정과 학습 시각 칸(학습 기록이 아님)
const APP_NAMES = {};
APP_LIST.forEach(x => { APP_NAMES[x[0]] = [x[1], x[2]]; });
APP_NAMES.other = ['그 밖의 기록', ''];
function appOf(k) {
  if (typeof k !== 'string' || !k || APP_SKIP.test(k)) return '';
  for (let i = 0; i < APP_LIST.length; i++) if (APP_LIST[i][3].test(k)) return APP_LIST[i][0];
  return 'other';
}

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
      if (request.method === 'GET' && path === '/rang') return json(await rang(env), env.DB ? 200 : 500, cors);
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

/* ---------- 단어 암기 랭킹 (GET /rang) ----------
   목차 홈 탭의 「단어 암기 랭킹」이 부릅니다(assets/lern/toc.js의 rangHTML). 누구나 보는 화면이라 아이디는 일부를 가리고 줍니다(rangName).
   - 세는 것: 최근 7일 동안 VOKALAB에서 알아요·몰라요로 학습한 서로 다른 단어 수 ÷ 7(하루 평균). 앱의 「오늘의 목표」가 세는 단어와 같습니다.
     주차 상태(…-state)의 mastery[자리].ts(그 단어를 마지막으로 누른 시각)로 셉니다. 한 단어의 기록이 전체 학습과 시험용 학습에
     같은 시각으로 함께 적히는 일이 있어, 시각이 서로 다른 것만 셉니다.
   - 누구를: 회원(DB)과 학습 포탈 학생(SYNC). 로그인하지 않고 한 학습은 서버에 기록이 없어 들어가지 않습니다.
   - 순위에는 실제 학습 기록만 넣습니다. n은 최근 7일에 한 단어라도 학습한 사람 수입니다.
   - 셈은 10분에 한 번만 하고 결과를 sys의 rang에 둡니다. 셈에 실패하면 지난 결과를 주고 1분 뒤에 다시 셉니다. */
const RANG_DAYS = 7, RANG_TOP = 5, RANG_TTL = 10 * 60000, RANG_RETRY = 60000;
const RANG_VER = 7; // 답의 내용(가리는 법, 넣는 사람)을 바꾸면 1 올립니다. 저장해 둔 예전 결과를 쓰지 않고 바로 다시 셉니다
const RANG_SQL =
  "SELECT r.sid AS u, COUNT(DISTINCT json_extract(e.value, '$.ts')) AS n " +
  "FROM rec AS r, json_each(CASE WHEN json_valid(r.v) THEN r.v ELSE '{}' END, '$.mastery') AS e " +
  "WHERE r.app = 'vokalab' AND r.k LIKE 'voka-%-state' AND r.up > ?1 AND r.v IS NOT NULL " +
  "AND e.type = 'object' AND json_extract(e.value, '$.ts') > ?1 AND json_extract(e.value, '$.ts') <= ?2 GROUP BY r.sid";
let rangMem = null; // {ver, at, body} 이 Worker가 들고 있는 마지막 결과

async function rang(env) {
  if (!env.DB) return { ok: false };
  const now = Date.now();
  if (rangMem && now - rangMem.at < RANG_TTL) return rangMem.body;
  await schema(env);
  let old = null;
  try { old = JSON.parse(await env.DB.prepare("SELECT v FROM sys WHERE k = 'rang'").first('v')); } catch (e) { old = null; }
  if (!old || old.ver !== RANG_VER || !old.body) old = null;
  if (old && now - old.at < RANG_TTL) { rangMem = old; return old.body; }
  try {
    const body = await rangCount(env, now);
    rangMem = { ver: RANG_VER, at: now, body };
    await env.DB.prepare("INSERT INTO sys (k, v) VALUES ('rang', ?1) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(JSON.stringify(rangMem)).run();
    return body;
  } catch (e) {
    if (!old) throw e;
    rangMem = { ver: RANG_VER, at: now - RANG_TTL + RANG_RETRY, body: old.body };
    return old.body;
  }
}
async function rangCount(env, now) {
  const since = now - RANG_DAYS * DAY, all = [];
  for (const db of [env.DB, env.SYNC]) {
    if (!db) continue;
    const q = await db.prepare(RANG_SQL).bind(since, now + DAY).all(); // 시계가 조금 빠른 기기의 기록까지
    (q.results || []).forEach(r => { if (r.n > 0) all.push({ db, u: r.u, n: r.n }); });
  }
  all.sort((a, b) => b.n - a.n);
  const top = all.slice(0, RANG_TOP);
  await rangNames(env.DB, top, 'SELECT uid AS u, login AS s FROM members WHERE uid IN (SELECT value FROM json_each(?1))');
  if (env.SYNC) await rangNames(env.SYNC, top, "SELECT sid AS u, v AS s FROM rec WHERE app = 'vokalab' AND k = 'voka-name' AND sid IN (SELECT value FROM json_each(?1))");
  const as = await rangAs(env.DB);
  return { ok: true, days: RANG_DAYS, n: all.length, top: top.map(x => ({ n: as[x.u] || rangName(x.name), d: Math.max(1, Math.round(x.n / RANG_DAYS)) })) };
}
/* 표시를 따로 정한 사람. sys의 rang_as에 {"번호": "보일 글자"}로 적습니다(번호는 학생의 sid나 회원의 uid).
   누구의 표시인지 공개 저장소에 남지 않도록 이 파일에는 적지 않습니다. 없거나 읽을 수 없는 글이면 모두 rangName대로 냅니다. */
async function rangAs(db) {
  const v = await db.prepare("SELECT v FROM sys WHERE k = 'rang_as'").first('v'), out = {};
  let o = null;
  try { o = JSON.parse(v); } catch (e) { /* 없는 것으로 봄 */ }
  if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (typeof o[k] === 'string' && o[k].trim()) out[k] = o[k].trim(); });
  return out;
}
async function rangNames(db, top, sql) {
  const mine = top.filter(x => x.db === db);
  if (!mine.length) return;
  const q = await db.prepare(sql).bind(JSON.stringify(mine.map(x => x.u))).all(), by = {};
  (q.results || []).forEach(r => { by[r.u] = r.s; });
  mine.forEach(x => { x.name = by[x.u]; });
}
/* 보이는 아이디
   - 회원: 앞 두 글자와 ***. 로그인에 쓰는 것이라 길이도 알 수 없게 별표 수를 늘 같게 둡니다.
   - 학습 포탈 학생: 아이디가 이름이라 이니셜로 바꾸고 가운데를 별표로 가립니다(홍길동 → HKD → H*D, 남궁민수 → N**S). 두 글자 이름은 가운데가 없어 이니셜 둘(이수 → LS).
     이름이 같은 학생을 구별하려고 붙인 글자(홍길동2)는 내지 않습니다. 같은 이니셜로 나오는 사람을 구별하려면 표시를 따로 정합니다(rangAs).
     이니셜은 음절의 첫소리, ㅇ이면 모음의 로마자 첫 글자입니다. 성은 흔히 쓰는 표기를 따라 이 · 임은 L, 박은 P입니다. */
const INI_C = 'KKNDTRMBPSS-JJCKTPH', INI_V = 'AAYYEEYYOWWOYWWWWYEEI', INI_S = { 이: 'L', 임: 'L', 박: 'P' }; // 첫소리 19개, 모음 21개, 성
function initial(ch, i) {
  const k = ch.charCodeAt(0) - 0xac00, c = INI_C[Math.floor(k / 588)];
  return (i === 0 && INI_S[ch]) || (c === '-' ? INI_V[Math.floor(k / 28) % 21] : c);
}
function rangName(s) {
  let t = s;
  if (typeof t === 'string' && t[0] === '"') { try { t = JSON.parse(t); } catch (e) { /* 그대로 */ } } // voka-name은 JSON 글자
  t = String(t == null ? '' : t).normalize('NFC').replace(/\s+/g, '');
  const m = /^[\uac00-\ud7a3]+/.exec(t);
  if (m) {
    const h = Array.from(m[0], initial), n = h.length;
    return h[0] + '*'.repeat(Math.min(Math.max(n - 2, 0), 2)) + (n > 1 ? h[n - 1] : '');
  }
  const a = Array.from(t.replace(/[^\p{L}\p{N}]/gu, ''));
  return a.length ? a.slice(0, 2).join('') + '***' : '학습자';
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
      DB.prepare('CREATE INDEX IF NOT EXISTS kv_rev ON kv (sid, rev, k)'),
      /* 날짜별 학습 시각: 회원·날짜(한국 날짜)·학습 앱마다 한 줄. n: 저장한 값의 수, t0·t1: 그날 처음·마지막으로 저장한 시각,
         sl: 값을 저장한 5분 칸(하루 0–287)의 JSON 목록. 1년(ACT_KEEP_DAYS)이 지나면 지웁니다 */
      DB.prepare('CREATE TABLE IF NOT EXISTS act (uid TEXT NOT NULL, day INTEGER NOT NULL, app TEXT NOT NULL, n INTEGER NOT NULL, t0 INTEGER NOT NULL, t1 INTEGER NOT NULL, sl TEXT NOT NULL, PRIMARY KEY (uid, day, app))'),
      DB.prepare('CREATE INDEX IF NOT EXISTS act_day ON act (day)')
    ]).then(() => migrate(DB)).catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}
/* 앞 버전이 만든 표에 새 칸 더하기. 2026-12-13 복구 신청: members.rc_exp(첫 버전의 members 표에는 없음).
   날짜별 학습 시각을 모으기 시작한 때는 sys의 act_since.
   2026-12-14 아침에 잠깐 배포한 버전(회원 안내 동의)이 members에 agree·agree_at 칸을 더했습니다. 지금은 쓰지 않고, 있어도 문제없습니다 */
async function migrate(DB) {
  const cols = [['rc_exp', 'INTEGER NOT NULL DEFAULT 0']];
  for (const [c, type] of cols) {
    try { await DB.prepare('SELECT ' + c + ' FROM members LIMIT 1').all(); continue; } catch (e) { /* 칸이 없음 */ }
    try { await DB.prepare('ALTER TABLE members ADD COLUMN ' + c + ' ' + type).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e && e.message))) throw e; } /* 다른 요청이 먼저 더한 경우 */
  }
  await DB.prepare("INSERT OR IGNORE INTO sys (k, v) VALUES ('act_since', ?1)").bind(String(Date.now())).run();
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
  await forgetAus(env, 'm' + u.uid);
  await DB.batch([
    DB.prepare('DELETE FROM kv WHERE sid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM kvrev WHERE sid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM rec WHERE sid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM head WHERE sid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM act WHERE uid = ?1').bind(u.uid),
    endSessions(DB, u.uid),
    DB.prepare('DELETE FROM members WHERE uid = ?1').bind(u.uid),
    DB.prepare('DELETE FROM recovery_requests WHERE uid = ?1').bind(u.uid),
    DB.prepare('INSERT INTO daily (day, signups, withdrawals) VALUES (CAST(?1 AS INTEGER), 0, 1) ON CONFLICT (day) DO UPDATE SET withdrawals = withdrawals + 1').bind(kstDay(now))
  ]);
  return json({ ok: true }, 200, cors);
}
/* 접속자 카운터에 적힌 이 회원의 발음 채점 사용량 지우기. 그쪽 데이터베이스가 답하지 않아도 탈퇴는 막지 않음(한 번 더 해 보고 넘어감) */
async function forgetAus(env, who) {
  if (!env.COUNT) return;
  for (let i = 0; i < 2; i++) {
    try { await env.COUNT.batch(['aus_nutz', 'aus_name'].map(t => env.COUNT.prepare(`DELETE FROM ${t} WHERE who = ?1`).bind(who))); return; }
    catch (e) { if (i) console.error('탈퇴: 발음 채점 사용량을 지우지 못함 ' + who + ' ' + (e && e.message)); }
  }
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
   - 받은 값의 키와 고친 시각으로 날짜별 학습 시각(act)을 더합니다(actGroups).
     sync.js가 o:1을 붙여 보낸 값(이 기능 전부터 이 기기에 있던 값을 처음 올리는 것)과 지운 값은 공부한 것이 아니라 세지 않습니다.
   - 쿼리는 요청마다 8개 이하입니다(D1 무료 요금제 제한 50개). */
const KV_MAX_ITEMS = 200, KV_MAX_KEY = 400, KV_MAX_VAL = 1000000; // 값 하나의 최대 크기(UTF-8 바이트). 더 크면 저장하지 않고 skip으로 알림
const KV_PAGE_ROWS = 60, KV_PAGE_CHARS = 400000;

/* 날짜별 학습 시각: 받은 값([키, 고친 시각])을 한국 날짜·학습 앱으로 묶습니다. 이름 칸·화면 설정·모르는 키는 세지 않습니다 */
function actGroups(list, now) {
  const by = new Map();
  for (const [k, t] of list) {
    const a = appOf(k);
    if (!a || a === 'other' || !(t > now - ACT_PAST_MS) || t > now) continue;
    const d = kstDay(t), id = d + '|' + a;
    let g = by.get(id);
    if (!g) by.set(id, g = { d, a, n: 0, t0: t, t1: t, s: new Set() });
    g.n++;
    if (t < g.t0) g.t0 = t;
    if (t > g.t1) g.t1 = t;
    g.s.add(Math.floor((t + KST - d * DAY) / SLOT_MS));
  }
  return Array.from(by.values(), g => ({ d: g.d, a: g.a, n: g.n, t0: g.t0, t1: g.t1, s: Array.from(g.s).sort((x, y) => x - y) }));
}
/* 이미 있는 줄에는 수를 더하고 처음·마지막 시각을 넓히고 5분 칸을 합칩니다 */
const ACT_SQL =
  "INSERT INTO act (uid, day, app, n, t0, t1, sl) " +
  "SELECT ?1, json_extract(value, '$.d'), json_extract(value, '$.a'), json_extract(value, '$.n'), json_extract(value, '$.t0'), json_extract(value, '$.t1'), json_extract(value, '$.s') " +
  "FROM json_each(?2) WHERE true " +
  "ON CONFLICT (uid, day, app) DO UPDATE SET n = act.n + excluded.n, t0 = MIN(act.t0, excluded.t0), t1 = MAX(act.t1, excluded.t1), " +
  "sl = (SELECT json_group_array(x) FROM (SELECT value AS x FROM json_each(act.sl) UNION SELECT value FROM json_each(excluded.sl)))";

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
  const items = [], skip = [], studied = [];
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
      if (v !== null && it.o !== 1) studied.push([it.k, t]);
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
  const rejAt = S.length;
  if (items.length) {
    S.push(DB.prepare(
      "SELECT k, v, t, rev FROM kv WHERE sid = ?1 AND k IN (SELECT value FROM json_each(?2)) AND rev <> (SELECT rev FROM kvrev WHERE sid = ?1)"
    ).bind(sid, keys));
  }
  if (studied.length) {
    const groups = actGroups(studied, now);
    if (groups.length) {
      S.push(DB.prepare(ACT_SQL).bind(sid, JSON.stringify(groups)));
      S.push(DB.prepare('DELETE FROM act WHERE uid = ?1 AND day < ?2').bind(sid, kstDay(now) - ACT_KEEP_DAYS)); /* 1년이 지난 줄 */
    }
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
    const rej = (R[rejAt].results || []).map(r => ({ k: r.k, v: r.v, t: r.t, r: r.rev }));
    if (rej.length) out.rej = rej;
  }
  if (skip.length) out.skip = skip;
  return json(out, 200, cors);
}

/* ---------- 선생님용 회원관리 (/admin) ----------
   - 화면(GET /admin)은 이 서버 주소에서 열고, 같은 주소의 /admin/api로만 숫자를 받습니다(다른 사이트에서 부르면 거절).
   - 비밀번호는 Cloudflare의 비밀 변수 ADMIN_PASSWORD와 비교합니다. 맞으면 12시간 쓰는 관리자 토큰을 줍니다.
     같은 비밀번호를 10번 틀리면 15분 동안 받지 않습니다. ADMIN_PASSWORD를 바꾸면 전에 준 토큰은 모두 무효입니다.
   - 보여 주는 것: 가입 통계(전체·오늘·최근 7일·30일, 최근 이용, 날짜별 가입·탈퇴), 회원 명단(검색·정렬), 명단 CSV 내려받기,
     회원별 학습 기록(명단에서 아이디를 누름): 학습별 요약과 날짜별 학습.
     서버는 기록 값을 그대로 넘기고(member·vals), 화면이 학습 앱마다 읽어 요약합니다(recLib). Worker의 CPU 시간을 아끼려고 서버에서는 값을 풀지 않습니다. */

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
/* 보기 전용 표시(2026.12.27): 접속 통계 페이지에서 비밀번호를 넣은 브라우저가 30일 동안 그 페이지를 볼 때 씁니다.
   관리자 토큰(a1)과 꼴이 달라 회원관리에는 쓸 수 없고, ADMIN_PASSWORD를 바꾸면 함께 무효가 됩니다 */
async function viewToken(env, exp) {
  const p = 'v1.' + exp.toString(36), sig = new Uint8Array(await crypto.subtle.sign('HMAC', await signKey(env), enc.encode(p + '.' + await pwPrint(env))));
  return p + '.' + b64u(sig);
}
async function viewOk(env, tok) {
  const m = env.ADMIN_PASSWORD && /^v1\.([0-9a-z]{1,12})\.([A-Za-z0-9_-]{43})$/.exec(String(tok || ''));
  if (!m || !(parseInt(m[1], 36) > Date.now())) return false;
  try { return await crypto.subtle.verify('HMAC', await signKey(env), b64uDec(m[2]), enc.encode('v1.' + m[1] + '.' + await pwPrint(env))); }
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
    if (op === 'view') return await adminView(b, env);
    if (op === 'viewok') return json({ ok: await viewOk(env, b.vtok) }, 200, {});
    if (!(await adminOk(env, b.atok))) return json({ error: 'auth' }, 401, {});
    if (op === 'stats') return json(await adminStats(env), 200, {});
    if (op === 'list') return json(await adminList(env, b), 200, {});
    if (op === 'csv') return new Response(await adminCsv(env), { status: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store' } });
    if (op === 'requests') return json(await adminRequests(env), 200, {});
    if (op === 'issue') return await adminIssue(env, b);
    if (op === 'close') return await adminClose(env, b);
    if (op === 'member') return await adminMember(env, b);
    if (op === 'vals') return await adminVals(env, b);
    return json({ error: 'op' }, 400, {});
  } catch (e) {
    const status = (e && e.status) || 500;
    return json({ error: (e && e.code) || 'server' }, status, {});
  }
}

/* 관리자 비밀번호 확인. 맞으면 null, 아니면 돌려줄 답 */
async function adminPw(b, env) {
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
  return null;
}
async function adminLogin(b, env) {
  const bad = await adminPw(b, env);
  if (bad) return bad;
  const exp = Date.now() + ADMIN_TTL;
  return json({ ok: true, atok: await adminToken(env, exp), exp }, 200, {});
}
async function adminView(b, env) {
  const bad = await adminPw(b, env);
  if (bad) return bad;
  const exp = Date.now() + VIEW_TTL;
  return json({ ok: true, vtok: await viewToken(env, exp), exp }, 200, {});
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
    DB.prepare('SELECT (SELECT COUNT(*) FROM kv WHERE v IS NOT NULL) + (SELECT COUNT(*) FROM rec WHERE v IS NOT NULL) AS n'),
    DB.prepare('DELETE FROM act WHERE day < ?1').bind(today - ACT_KEEP_DAYS) /* 1년이 지난 날짜별 학습 시각 */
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

/* 회원별 학습 기록 1: 계정과 날짜별 학습 시각.
   act: [한국 날짜 번호, 학습 앱, 저장한 값의 수, 처음 시각, 마지막 시각, 5분 칸 수], actSince: 날짜별 학습 시각을 모으기 시작한 때 */
async function adminMember(env, b) {
  const DB = env.DB, now = Date.now(), login = normLogin(b.login);
  if (!LOGIN_RE.test(login)) return json({ error: 'input' }, 400, {});
  const m = await DB.prepare(`SELECT m.uid, m.login, m.created, m.last_login, m.last_sync, ${RECS} AS recs FROM members m WHERE m.login = ?1`).bind(login).first();
  if (!m) return json({ error: 'nomember' }, 404, {});
  const out = {
    ok: true, now, login: m.login, created: m.created, lastLogin: m.last_login || 0, lastSync: m.last_sync || 0,
    recs: Number(m.recs) || 0, names: APP_NAMES
  };
  const r = await DB.batch([
    DB.prepare('DELETE FROM act WHERE uid = ?1 AND day < ?2').bind(m.uid, kstDay(now) - ACT_KEEP_DAYS),
    DB.prepare('SELECT day, app, n, t0, t1, json_array_length(sl) AS s FROM act WHERE uid = ?1 ORDER BY day DESC, app').bind(m.uid),
    DB.prepare("SELECT v FROM sys WHERE k = 'act_since'")
  ]);
  out.act = (r[1].results || []).map(x => [x.day, x.app, x.n, x.t0, x.t1, x.s]);
  out.actSince = Number((r[2].results[0] || {}).v) || 0;
  return json(out, 200, {});
}
/* 회원별 학습 기록 2: 저장된 학습 기록 값(kv 다음 rec, 키 순서). 한 번에 VAL_ROWS줄·PAGE_CHARS자까지, 넘으면 more와 next(cur)를 줍니다.
   rows: [0 kv | 1 rec, 키, 값, 고친 시각, 학습 앱]. '~'로 시작하는 보관용 기록(VOKALAB)은 뺍니다 */
async function adminVals(env, b) {
  const DB = env.DB, login = normLogin(b.login);
  if (!LOGIN_RE.test(login)) return json({ error: 'input' }, 400, {});
  const m = await DB.prepare('SELECT uid FROM members WHERE login = ?1').bind(login).first();
  if (!m) return json({ error: 'nomember' }, 404, {});
  let ph = 0, ck = '';
  if (Array.isArray(b.cur) && (b.cur[0] === 0 || b.cur[0] === 1) && typeof b.cur[1] === 'string') { ph = b.cur[0]; ck = b.cur[1]; }
  const rows = [];
  let chars = 0, next = null;
  for (; ph <= 1 && !next; ph++, ck = '') {
    const q = ph === 0
      ? DB.prepare('SELECT k, v, t FROM kv WHERE sid = ?1 AND v IS NOT NULL AND k > ?2 ORDER BY k LIMIT ?3').bind(m.uid, ck, VAL_ROWS + 1)
      : DB.prepare("SELECT k, v, t FROM rec WHERE sid = ?1 AND v IS NOT NULL AND substr(k, 1, 1) <> '~' AND k > ?2 ORDER BY k LIMIT ?3").bind(m.uid, ck, VAL_ROWS + 1);
    const found = (await q.all()).results || [];
    let last = ck;
    for (let i = 0; i < found.length; i++) {
      const x = found[i], len = (x.v ? x.v.length : 0) + x.k.length + 40;
      if (rows.length >= VAL_ROWS || (rows.length && chars + len > PAGE_CHARS)) { next = [ph, last]; break; }
      rows.push([ph, x.k, x.v, x.t, appOf(x.k)]);
      chars += len; last = x.k;
    }
  }
  return json({ ok: true, rows, more: !!next, next }, 200, {});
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

/* 회원별 학습 기록 읽기(회원관리 화면의 브라우저에서 돎). 학습 앱이 저장한 값을 앱마다 읽어 「학습별 요약」(학습량·자세히)과
   「날짜별 학습」(그날 무엇을 했는지, 대략 몇 분)을 만듭니다. ADMIN_PAGE가 이 함수의 글을 그대로 넣으므로 이 파일의 다른 이름을 쓰지 않습니다.
   - 앱마다 저장 형식은 그 앱 코드의 주석을 따릅니다. 형식을 바꾸면 여기도 고칩니다. 읽지 못한 값은 「저장된 기록 n개」로만 보입니다.
   - 날짜: 앱이 값에 남긴 시각(풀이·채점·마친 날 등)과, 서버가 모은 날짜별 학습 시각(act: 값을 저장한 5분 칸)을 합칩니다.
   - 학습 시간: 앱이 잰 시간(Hörtraining·Diktattraining·Vokalab·Modelltest)과 5분 칸 수×5분 가운데 큰 쪽. 한 번에 3시간까지만 셉니다.
   - 학습자가 쓴 글·답·이름은 보여 주지 않고 수만 셉니다. */
function recLib() {
  'use strict';
  var DAY = 86400000, KST = 9 * 3600000, MAX_MIN = 180, SLOT_MIN = 5; /* SLOT_MIN: 서버의 5분 칸(SLOT_MS) */
  /* Syntalab Lektion 이름과 연습 문항 수: grammatik/index.html의 sx-meta·sx-c1·sx-wx(이름), sx-ux·sx-wx·sx-c1(문항 수) */
  var LT = { '01': '명사의 성과 관사', '02': '명사의 복수', '03': '격과 관사 변화', '04': '인칭대명사', '05': '현재형 동사변화와 명령형', '06': '어순과 의문문', '07': '수와 시간', '08': '소유관사', '09': '부정 — kein과 nicht', '10': '화법조동사', '11': '분리동사와 비분리동사', '12': '현재완료', '13': '과거형', '14': '전치사 1 — 4격 지배와 3격 지배', '15': '전치사 2 — 3·4격 지배와 장소 표현', '16': '2격과 n-변화 명사', '17': '재귀동사', '18': '동사의 목적어 — 3격 동사·전치사 동사·비인칭 es', '19': '등위접속사와 접속부사', '20': '종속절', '21': '화법 불변화사', '22': 'dieser·welcher와 부정대명사', '23': '형용사 어미 1 — 약변화', '24': '형용사 어미 2 — 혼합변화·강변화', '25': '비교급과 최상급', '26': '과거완료와 미래', '27': '시간의 종속절', '28': 'zu 부정형', '29': '관계문', '30': '접속법 II', '31': '수동태', '32': '분사', '33': '접속법 I과 간접화법', '34': '형용사·명사와 전치사', '35': '단어 만들기', '36': '화법조동사의 추측 용법', '37': '고급 연결어와 2격 전치사', '38': '명사체 1 — 부사절을 전치사구로', '39': '명사체 2 — dass 문장을 명사구로', '40': '기능동사 구문', '41': '분사 구문 심화 — zu + 현재분사와 분사구문', '42': '수동의 확장과 대체 표현', '43': '화법조동사 바꿔 쓰기', '44': '양보와 조건의 고급 구문', '45': '어순 심화 — 가운데 자리와 뒷자리', '46': '2격의 격식 표현과 동격', W1: '통합 복습 1', W2: '통합 복습 2', W3: '통합 복습 3', W4: '통합 복습 4', W5: '통합 복습 5' };
  var UQ = { '01': 38, '02': 36, '03': 36, '04': 36, '05': 36, '06': 36, '07': 36, '08': 36, '09': 36, '10': 36, '11': 36, '12': 36, '13': 36, '14': 36, '15': 36, '16': 36, '17': 36, '18': 38, '19': 37, '20': 38, '21': 37, '22': 36, '23': 36, '24': 36, '25': 36, '26': 37, '27': 37, '28': 36, '29': 36, '30': 36, '31': 36, '32': 36, '33': 36, '34': 36, '35': 37, '36': 36, '37': 36, '38': 36, '39': 36, '40': 36, '41': 36, '42': 36, '43': 36, '44': 36, '45': 36, '46': 36, W1: 16, W2: 16, W3: 16, W4: 16, W5: 27 };
  /* Vokalab 레벨: vokalab/data/words.js의 levels(prefix → label). 시험용은 voka-ex-레벨 id- */
  var VL = { 'voka-all-': 'A1·A2', 'voka-b1n-': 'B1', 'voka-b2n-': 'B2', 'voka-c1n-': 'C1', 'voka-biz-': 'Business', 'voka-pfl-': 'Pflege', 'voka-mus-': 'Musik', 'voka-phi-': 'Philosophie', 'voka-kun-': 'Kunst', 'voka-tec-': 'Technik', 'voka-med-': 'Medizin', 'voka-ges-': 'Geschichte',
    'voka-vpa-': '동사와 전치사 A1·A2', 'voka-vpb1-': '동사와 전치사 B1', 'voka-vpb2-': '동사와 전치사 B2', 'voka-vpc-': '동사와 전치사 C1·C2', 'voka-nva-': '명사와 동사 A1·A2', 'voka-nvb1-': '명사와 동사 B1', 'voka-nvb2-': '명사와 동사 B2', 'voka-nvc-': '명사와 동사 C1·C2' };
  var VX = { a12: 'A1·A2', b1: 'B1', b2: 'B2', c1: 'C1' };
  /* 표현 카드(ausdruecke/)의 묶음 이름과 전체 카드 수(저장 키의 가운데 이름 → [이름, 수]), 상자별 다음 복습까지 날 수(engine.js의 GAP).
     WAS 는 2026.12.29에 Vokalab으로 옮긴 두 묶음: 표현 카드에서 공부한 기록이 남아 있을 때만 보임(옮긴 뒤의 기록은 Vokalab의 voka-vp… · voka-nv… 레벨에) */
  var CARDS = { redemittel: ['회화 패턴과 반응', 279], kuerze: ['일상을 위한 MSG', 400], muster: ['말끝으로 찾는 독일어', 410], mir: ['mir로 말하는 표현', 416], genitiv: ['2격으로 굳은 말', 304], redewendung: ['관용구', 556], adjektiv: ['형용사와 명사', 525], business: ['비즈니스', 270] };
  var WAS = { vmp: ['동사와 전치사', 324], nvv: ['명사와 동사', 587] };
  var GAP = [0, 1, 3, 7, 14, 30];
  /* 2026.12.26에 표현 카드 하나로 합친 카드 앱 다섯 개의 예전 이름(날짜별 학습 시각에 남아 있음) */
  var OLD = { vmp: 'ausdruecke', nvv: 'ausdruecke', redemittel: 'ausdruecke', kuerze: 'ausdruecke', business: 'ausdruecke' };
  var NL = { a: 'A1·A2', b1: 'B1', b2: 'B2', c1: 'C1', rev: '복습' };   /* Nuancentraining 단계 */
  /* Aussprachetraining 소리 이름(aussprachetraining/data/laute.js 의 id 와 t) */
  var AU = { laenge: '긴 모음과 짧은 모음', ue: 'ü', oe: 'ö', e: '긴 e와 짧은 e', ei: 'ei · ie · eu · au', ich: 'ich의 ch', ach: 'ach의 ch', r: '모음 앞의 r', er: '-er와 모음 뒤의 r', l: 'l과 r', w: 'f · v · w와 b', pf: 'p · pf · f', s: 's · ß · z', sch: 'sch · sp · st', h: 'h와 소리 없는 h', ptk: 'p · t · k와 b · d · g', ng: 'ng와 nk', aus: '낱말 끝의 b · d · g와 -ig', cluster: '이어지는 자음', en: '약한 -e와 -en', akzent: '단어의 강세', bindung: '끊어 읽기', melodie: '문장의 멜로디' };
  /* Aussprachetraining 레벨별 글의 제목(aussprachetraining/data/texte.js, 번호 차례) */
  var AT = { a1: ['자기소개', '나의 하루', '시장에서', '우리 가족', '주말', '나의 집'], a2: ['이사', '호수로 간 소풍', '병원에 간 날', '생일 파티', '늦은 기차', '새 일자리'], b1: ['식탁 위의 휴대폰', '소리 내어 읽기', '동물 보호소의 하루', '적은 돈으로 여행하기', '건강한 습관', '쓰레기 분리하기'], b2: ['재택근무', '중고 옷', '잠이 하는 일', '자동차 없는 도심', '실수에서 배우기', '인터넷 뉴스'], c1: ['너무 많은 선택', '고요함', '예의라는 것', '사진과 기억', '인공지능과 일', '의심의 가치'] };
  function auName(id) { var p = /^([abc][12])-(\d+)$/.exec(String(id || '')), t = p && AT[p[1]][p[2] - 1]; return t ? p[1].toUpperCase() + ' ' + t : AU[id] || String(id || ''); }
  /* Formentrainer 연습 이름(formentrainer/assets/engine.js의 DRILLS)과 푸는 방식 */
  var FM = { art: '정관사', ein: '부정관사와 kein', poss: '소유관사', pron: '인칭대명사', refl: '재귀대명사', rel: '관계대명사',
    adjw: '형용사 어미(정관사 뒤)', adjm: '형용사 어미(ein·kein·mein 뒤)', adjs: '형용사 어미(관사 없이)', adjx: '형용사 어미(섞어서)',
    praes: '현재형', modal: '화법조동사', imp: '명령형', perf: '현재완료', praet: '과거형', k2: '접속법 II', pass: '수동태',
    part: '분사를 형용사로', pattr: '확장된 분사 수식어', k1: '접속법 I', vermut: '추측과 전언의 화법조동사', passx: '수동의 확장과 대체',
    gpr: '2격 전치사', appos: '동격', nom: '명사체',
    dies: 'dieser·jeder·welcher', indef: '명사 없이: einer·meiner', dawo: 'darauf·worauf', plural: '복수형', praep: '전치사와 관사', wechsel: '3·4격 전치사',
    ngen: '2격과 n-변화 명사', adjp: '형용사·명사 + 전치사', nomb: '명사 만들기', genx: '2격의 격식 표현', ord: '서수와 날짜', komp: '비교급과 최상급',
    adjk: '비교급·최상급의 어미', adjn: '명사처럼 쓰는 형용사', psatz: '분사구문', trenn: '분리동사', plusq: '과거완료', fut: '미래형',
    k2v: '접속법 II 과거', zuinf: 'zu 부정형', modp: '화법조동사의 완료', modx: '화법조동사 바꿔 쓰기' };
  var FMM = { p: '20문항', t: '60초 도전', w: '약한 칸' };
  /* Fehlerklinik 유형 이름(fehlerklinik/tools/build.py의 TYPES)과 푸는 방식 */
  var FK = { wo: '어순', ar: '관사와 명사', ka: '격', pr: '전치사', vf: '동사 변화', te: '시제', aj: '형용사', kn: '문장 잇기', wa: '낱말 고르기', rs: '철자', po: '대명사', vk: '동사 구문' };
  var FKM = { p: '진료', w: '틀린 문장 다시' };
  /* Satzwerkstatt 문형 이름(satzwerkstatt/tools/build.py의 PATS, 화면 제목 tp) */
  var SW = { sein: '주어 + sein + 명사 · 형용사', akk: '주어 + 동사 + 4격', dat: '주어 + 동사 + 3격', datakk: '주어 + 동사 + 3격 + 4격', ort: '장소 (어디에) · 방향 (어디로)', es: 'es 문형', refl: '주어 + 동사 + sich', infv: '동사 + 원형',
    prap: '주어 + 동사 + 전치사 목적어', akkadj: '4격 + 설명하는 말', lassen: 'lassen + 원형', als: '주어 + 동사 + als + 명사', brauchen: 'brauchen + nicht · nur + zu + 원형', scheinen: 'scheinen + zu + 원형', inv: '첫 자리 바꾸기',
    frage: '묻는 문장', imp: '시키는 문장', klammer: '문장 괄호', mitte: '가운데 자리', nicht: '부정어 nicht', vergl: '비교하는 말의 자리', nsverb: '종속절 끝의 동사', angabe: '언제 · 어떻게 · 어디서 넣기', partikel: '작은 말 넣기', nomen: '명사 늘리기',
    objsatz: '문장을 목적어로', zuinf: 'zu + 원형', rel: '관계문', appos: '동격', part: '명사 앞 긴 수식어', gerundiv: '명사 앞 긴 수식어 2', null: '그대로 잇기', adv: '연결어가 첫 자리', sub: '종속절 잇기 1', sub2: '종속절 잇기 2', sub3: '종속절 잇기 3',
    vorn: '종속절을 앞에', umzu: 'zu + 원형으로 잇기', kurz: '문장을 전치사구로 줄이기', kurz2: '종속절을 명사구로', bitte: '공손한 부탁', esist: 'Es ist + 형용사, … zu + 원형', sodass: 'so + 형용사, dass …', zuum: 'zu + 형용사, um … zu + 원형',
    je: 'je + 비교급, desto + 비교급', paar: '짝 연결어', einer: 'einerseits …, andererseits …', dadass: 'da(r)- + dass · zu', wenn2: '가정의 틀', wunsch: '소망을 말하는 틀', v1: '동사로 시작하는 조건문', alsob: 'als ob + 가정의 형태',
    passiv: 'werden … 과거분사', lassen2: 'sich lassen · sein + zu + 원형', wer: 'Wer …, (der) …', soauch: 'so + 형용사 … auch', was: '강조하는 틀', gern: '좋아하는 일', adjadv: '형용사로 동사 꾸미기', satzadv: '생각을 부사 하나로',
    infnom: '동사를 명사로', adjnom: '형용사를 명사로', partadv: '분사로 동작 덧붙이기', fvg: '동사를 명사 + 동사로', verbal: '명사구를 문장으로 풀기', vonbis: '짝으로 쓰는 전치사', klprap: '전치사구와 분리 전철', pfrage: '전치사로 묻기', dapro: '전치사 + 대명사',
    akkprap: '사람 + 전치사 목적어', relprap: '전치사 + 관계대명사', adjprap: '형용사 · 명사에 딸린 전치사', postp: '명사 뒤에 오는 전치사', zirkum: '명사를 감싸는 전치사',
    gen: '주어 + 동사 + 2격', kein: '없다고 말하기', platz: '첫 자리를 채우는 es', oft: '얼마나 자주', indir: '남의 말 옮기기', moechte: 'möchte … + 원형', vermut: '짐작을 조동사로',
    umformen: '조동사를 풀어 쓰기', nomdass: 'dass 문장을 명사구로', zeit: '때를 말하는 전치사', genprap: '2격 전치사',
    kmd: 'können · müssen · dürfen + 원형', trenn: '분리동사', wie: 'wie + 형용사로 묻기', lokal: '장소를 말하는 전치사', komp: '비교하기', soll: '시키는 말 전하기', zeit2: '때와 기간의 전치사',
    wasf: 'Was für ein …? · Welcher …?', mir: '사람(3격) + sein + 형용사', wdass: 'Ich möchte, dass du …', genug: '형용사 + genug, um … zu + 원형', relw: 'wo · was 관계문',
    zustand: 'sein … 과거분사', futur: 'werden … 원형', fokus: '「~도 · ~만 · ~조차」의 자리', zutun: 'etwas · viel · nichts + zu + 원형', wenn3: '지난 일의 가정',
    haette: 'hätte … 원형 + sollen', wasrel: '앞 문장 전체를 받는 관계문', odass: '종속절 잇기 4', adv2: '첫 자리 연결어 2', bekom: 'bekommen … 과거분사', adjzu: 'sein + 형용사 + zu + 원형',
    betr: 'Was … betrifft, …', jenach: 'je nachdem, ob · wie · wann …', partsatz: '분사구문', oboder: 'Ob … oder …, …', insof: 'insofern …, als …',
    modzu: '조동사처럼 쓰는 동사 + zu + 원형', sub4: '종속절 잇기 5', seidenn: 'es sei denn, … · geschweige denn' };
  /* 쓰임 묶음(satzwerkstatt/tools/lernen.py의 GROUPS)과 틀린 까닭의 갈래(CODES) 이름 */
  var SWG = { grund: '이유 말하기', gegen: '양보하기', ziel: '목적 말하기', falls: '조건과 가정', wann: '때 말하기', dass: '말과 생각 옮기기', welch: '명사 꾸미기', nein: '부정하기', will: '바람과 부탁', viell: '짐작하기',
    man: '하는 사람 빼고 말하기', mehr: '견주기와 정도', praep: '동사와 전치사', verb: '동사 자리',
    frag: '묻기', wo: '장소 말하기', modal: '할 수 있다 · 해야 한다', kontr: '대조하기', ohne: '하지 않고 · 대신', mittel: '방법과 결과', fall: '경우 나누기' };
  var SWC = { v: '동사 자리', k: '격과 어미', p: '전치사', f: '동사 꼴', w: '낱말과 품사', c: '연결어 고르기', o: '말의 순서', m: '빠진 말' };
  var MOD = { lesen: 'Lesen', hoeren: 'Hören', schreiben: 'Schreiben', sprechen: 'Sprechen', gesamt: '전체 시험' };

  function num(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function J(s) { if (typeof s !== 'string') return null; try { return JSON.parse(s); } catch (e) { return null; } }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function kday(t) { return Math.floor((num(t) + KST) / DAY); }
  /* 앱이 기기 시각으로 적은 'YYYY-MM-DD'·'YYYY-MM-DD HH:MM'(한국 시각으로 봄) */
  function sday(s) { var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || '')); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY) : null; }
  function stime(s) { var m = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - KST : 0; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function mmdd(d) { var x = new Date(d * DAY); return two(x.getUTCMonth() + 1) + '.' + two(x.getUTCDate()); }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function n0(n) { return String(Math.round(num(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function words(s) { var m = String(s || '').trim().match(/\S+/g); return m ? m.length : 0; }
  function dur(m) { m = Math.round(num(m)); if (m < 1) return '1분 미만'; var h = Math.floor(m / 60), r = m % 60; return h ? h + '시간' + (r ? ' ' + r + '분' : '') : r + '분'; }
  function mins(x) { return Math.max(0, Math.min(MAX_MIN, num(x))); }
  function ev(list, t, day, note, m) { if (day == null || !isFinite(day)) return; list.push({ day: day, t: num(t), note: note, mins: mins(m) }); }
  /* 번호 순(01, 02, … 다음에 W1 같은 글자 번호) */
  function byNum(a, b) { var x = parseFloat(a), y = parseFloat(b), xn = isFinite(x), yn = isFinite(y); if (xn && yn && x !== y) return x - y; if (xn !== yn) return xn ? -1 : 1; return a < b ? -1 : a > b ? 1 : 0; }
  function plain(R) { return { amount: '저장된 기록 ' + R.length + '개', items: [], events: [] }; }
  function first(R, k) { for (var i = 0; i < R.length; i++) if (R[i].k === k) return J(R[i].v); return null; }

  var P = {};
  /* Syntalab: { ls: { Lektion 번호: { p: 읽은 비율, done, seen } } } */
  P.syntalab = function (R) {
    var ls = obj(obj(first(R, 'sda-lehrwerk-grammatik-v1')).ls), done = 0, on = 0, items = [];
    Object.keys(ls).sort(byNum).forEach(function (n) {
      var r = obj(ls[n]), p = Math.round(Math.max(0, Math.min(1, num(r.p))) * 100);
      if (r.done) { done++; items.push(lesson(n) + ' · 다 읽음'); }
      else if (r.seen || p > 0) { on++; items.push(lesson(n) + ' · ' + p + '% 읽음'); }
    });
    return { amount: '다 읽은 Lektion ' + done + '개' + (on ? ' · 읽는 중 ' + on + '개' : ''), items: items, events: [] };
  };
  function lesson(n) { return (/^W/.test(n) ? '' : 'Lektion ' + n + ' ') + (LT[n] || n); }
  /* Grammatikübungen: { u: { 연습 번호: { 문항 id: 답(p: 답만 봄) } }, l: { Lektion 번호: { 교재 속 문제 id: 고른 답 } } } */
  P.uebungen = function (R) {
    var a = obj(first(R, 'sda-lehrwerk-grammatik-ueb-v1')), u = obj(a.u), l = obj(a.l), qn = 0, ln = 0, items = [];
    Object.keys(u).sort(byNum).forEach(function (n) {
      var bag = obj(u[n]), c = 0, p = 0;
      Object.keys(bag).forEach(function (q) { if (obj(bag[q]).p) p++; else c++; });
      qn += c;
      items.push((/^W/.test(n) ? '' : '연습 ') + lesson(n).replace(/^Lektion /, '') + ' · ' + c + (UQ[n] ? '/' + UQ[n] : '') + '문항' + (p ? ' · 답만 본 문항 ' + p + '개' : ''));
    });
    Object.keys(l).forEach(function (n) { ln += Object.keys(obj(l[n])).length; });
    return { amount: '연습 ' + Object.keys(u).length + '개 · ' + n0(qn) + '문항 풀이' + (ln ? ' · 교재 속 문제 ' + ln + '개' : ''), items: items, events: [] };
  };
  /* SODA Kinder: { k: { 챕터: { done: { 단계: true }, stars } } } */
  P.kinder = function (R) {
    var k = obj(obj(first(R, 'soda-kinder-v1')).k), ch = Object.keys(k).sort(byNum), steps = 0, stars = 0, items = [];
    ch.forEach(function (n) {
      var p = obj(k[n]), dn = obj(p.done), d = Object.keys(dn).filter(function (x) { return dn[x]; }).length;
      steps += d; stars += num(p.stars);
      items.push('챕터 ' + n + ' · 마친 단계 ' + d + '개' + (num(p.stars) ? ' · 별 ' + num(p.stars) + '개' : ''));
    });
    return { amount: '챕터 ' + ch.length + '개 · 마친 단계 ' + steps + '개' + (stars ? ' · 별 ' + stars + '개' : ''), items: items, events: [] };
  };
  /* SODA Jugendliche·Basis·Studium·Beruf(lektion.js): { l: { "a1-1/3": { d: [본 순서], x: { 문제 묶음: [0–1 또는 null] }, fin: "YYYY-MM-DD", t: 시각 } } } */
  function lehrbuch(R) {
    var L = obj(obj(J(R[0].v)).l), fin = 0, on = 0, got = 0, tot = 0, items = [], events = [];
    Object.keys(L).sort().forEach(function (id) {
      var r = obj(L[id]), q = quiz(r.x), nm = lid(id), fd = sday(r.fin), td = num(r.t) > 0 ? kday(r.t) : null, qs = q[1] ? ' · 문제 ' + Math.round(q[0]) + '/' + q[1] : '';
      got += q[0]; tot += q[1];
      if (r.fin) fin++; else on++;
      items.push(nm + ' · ' + (r.fin ? '마침' + (fd != null ? ' ' + mmdd(fd) : '') : '보는 중') + ' · 본 순서 ' + arr(r.d).length + '개' + qs);
      if (td != null) ev(events, r.t, td, nm + qs + (fd === td ? ' · 마침' : ''));
      if (fd != null && fd !== td) ev(events, 0, fd, nm + ' 마침');
    });
    return { amount: '마친 과 ' + fin + '개 · 보는 중 ' + on + '개' + (tot ? ' · 문제 ' + Math.round(got) + '/' + tot : ''), items: items, events: events };
  }
  function quiz(x) {
    var g = 0, t = 0;
    Object.keys(obj(x)).forEach(function (k) { arr(x[k]).forEach(function (r) { if (r === null || r === undefined || r === '' || !isFinite(r)) return; t++; g += Math.max(0, Math.min(1, Number(r))); }); });
    return [g, t];
  }
  function lid(id) { var m = /^(?:[a-z]-)?([a-z]\d(?:-\d)?)\/(\d+)$/i.exec(String(id)); return m ? m[1].toUpperCase() + ' · ' + m[2] + '과' : String(id); }
  P.jugend = P.basis = P.studium = P.beruf = lehrbuch;
  /* Lesetraining: done { 텍스트 id: { r, n } }(가장 잘한 채점), log [{ id, level, no, title, ts, right, total }](채점할 때마다) */
  P.lese = function (R) {
    var done = obj(first(R, 'soda-lese-done')), log = arr(first(R, 'soda-lese-log')), names = {}, cnt = {}, events = [], r = 0, n = 0, items = [];
    log.forEach(function (x) {
      x = obj(x); var t = Date.parse(x.ts); if (!isFinite(t)) return;
      var nm = [String(x.level || '').toUpperCase(), x.no ? 'Text ' + x.no : '', x.title ? '「' + x.title + '」' : ''].filter(Boolean).join(' ') || String(x.id || '');
      names[x.id] = nm; cnt[x.id] = (cnt[x.id] || 0) + 1;
      ev(events, t, kday(t), nm + ' ' + num(x.right) + '/' + num(x.total));
    });
    Object.keys(done).sort().forEach(function (id) {
      var d = obj(done[id]); r += num(d.r); n += num(d.n);
      items.push((names[id] || id) + ' · 가장 잘한 채점 ' + num(d.r) + '/' + num(d.n) + (cnt[id] ? ' · 채점 ' + cnt[id] + '번' : ''));
    });
    return { amount: '텍스트 ' + items.length + '개' + (n ? ' · 정답률 ' + pct(r, n) + '%' : '') + (log.length ? ' · 채점 ' + log.length + '번' : ''), items: items, events: events };
  };
  /* Hörtraining: 기록 [{ ts, itemId, sectionLabel, level, topic, first: { correct, total }, final: { correct, total }, seconds }](최근 것이 앞) */
  P.hoer = function (R) {
    var H = arr(first(R, 'listening-loop-history-soda-hoertraining')), by = {}, order = [], total = 0, events = [];
    H.forEach(function (x) {
      x = obj(x); var t = num(x.ts); if (t <= 0) return;
      var f = obj(x.first), g = obj(x.final), m = mins(num(x.seconds) / 60), id = String(x.itemId || ''), nm = [x.sectionLabel || String(x.level || '').toUpperCase(), x.topic].filter(Boolean).join(' · ') || id;
      total += m;
      ev(events, t, kday(t), nm + ' · 처음 ' + num(f.correct) + '/' + num(f.total) + (num(g.total) ? ' → 마지막 ' + num(g.correct) + '/' + num(g.total) : ''), m);
      if (!by[id]) { by[id] = { nm: nm, n: 0, f: num(f.correct) + '/' + num(f.total) }; order.push(id); }
      by[id].n++;
    });
    var items = order.map(function (id) { var b = by[id]; return b.nm + ' · ' + b.n + '번 · 최근 처음 풀이 ' + b.f; });
    return { amount: '지문 ' + items.length + '개 · ' + events.length + '번' + (total >= 1 ? ' · 약 ' + dur(total) : ''), items: items, events: events };
  };
  /* Schreibtraining: draft:과제 id { text, secs, ts }, ueb { id: { r, n } }, sent { id: … } */
  P.schreib = function (R) {
    var drafts = [], ueb = obj(first(R, 'soda-schreib-ueb')), sent = obj(first(R, 'soda-schreib-sent')), W = 0, items = [], events = [];
    R.forEach(function (r) { if (r.k.indexOf('soda-schreib-draft:') === 0) drafts.push([r.k.slice(19), obj(J(r.v))]); });
    drafts.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (d) {
      var w = words(d[1].text), m = num(d[1].secs) / 60, nm = String(d[0]).toUpperCase();
      W += w;
      items.push(nm + ' · 단어 ' + w + '개' + (m >= 1 ? ' · 쓴 시간 약 ' + dur(m) : '') + (sent[d[0]] ? ' · 제출함' : ''));
      if (num(d[1].ts) > 0) ev(events, d[1].ts, kday(d[1].ts), nm + ' 글 · 단어 ' + w + '개');
    });
    var un = Object.keys(ueb).sort();
    un.forEach(function (id) { var x = obj(ueb[id]); items.push(String(id).toUpperCase() + ' 연습 · ' + num(x.r) + '/' + num(x.n)); });
    var sn = Object.keys(sent).length;
    return { amount: '글 ' + drafts.length + '편 · 단어 ' + n0(W) + '개' + (un.length ? ' · 연습 ' + un.length + '개' : '') + (sn ? ' · 제출 ' + sn + '편' : ''), items: items, events: events };
  };
  /* Diktattraining: { sets: { 세트: { n, best } }, hist: [{ ts, name, key, n: 문장 수, a1: 정확도, secs }] } */
  P.diktat = function (R) {
    var S = obj(first(R, 'soda-diktat-v1')), sets = obj(S.sets), hist = arr(S.hist), total = 0, sents = 0, events = [];
    hist.forEach(function (h) {
      h = obj(h); var t = num(h.ts); if (t <= 0) return;
      var m = mins(num(h.secs) / 60); total += m; sents += num(h.n);
      ev(events, t, kday(t), (h.name || String(h.key || '')) + ' · 문장 ' + num(h.n) + '개 · 정확도 ' + Math.round(num(h.a1)) + '%', m);
    });
    var items = Object.keys(sets).sort().map(function (id) { var x = obj(sets[id]); return String(id).toUpperCase() + ' · ' + num(x.n) + '번 · 가장 좋은 정확도 ' + Math.round(num(x.best)) + '%'; });
    return { amount: '세트 ' + items.length + '개 · 연습 ' + events.length + '번 · 문장 ' + n0(sents) + '개' + (total >= 1 ? ' · 약 ' + dur(total) : ''), items: items, events: events };
  };
  /* Aussprachetraining: soda-aussprache-v1 { u: { 소리: { h: { s: 맞힌 수, t: 문제 수 }, w: { 낱말 번호: [마지막 점수(채점하지 않았으면 null), …] }, s: { 문장 번호: 같은 꼴 } } },
       레벨별 글은 { 글 id(a1-1): { s: 문장, r: 이어서 읽기 [마지막 점수(채점하지 않았으면 null), 가장 높은 점수, 때, 스스로 확인, 매끄러움, 읽은 시간(초)] } }
       log: [{ t, u: 소리 · 글, k: 'h' 듣기 · 'w' 낱말 · 's' 문장 · 'r' 이어서 읽기, n, s: 맞힌 수 · 평균 점수(채점하지 않았으면 0), sec }] } (soda-aussprache:set은 화면 설정이라 APP_SKIP) */
  P.aussprache = function (R) {
    var S = obj(first(R, 'soda-aussprache-v1')), I = obj(S.u), hs = 0, ht = 0, said = 0, read = 0, laut = 0, all = [], items = [], events = [];
    function avg(l) { return Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length); }
    Object.keys(I).forEach(function (id) {
      var x = obj(I[id]), h = obj(x.h), n = 0, pts = [], p = [];
      ['w', 's'].forEach(function (k) { var o = obj(x[k]); Object.keys(o).forEach(function (i) { if (!Array.isArray(o[i])) return; n++; if (typeof o[i][0] === 'number') pts.push(num(o[i][0])); }); });
      if (num(h.t)) { hs += num(h.s); ht += num(h.t); p.push('듣기 ' + num(h.s) + '/' + num(h.t)); }
      if (n) p.push('말하기 ' + n + '개' + (pts.length ? ' · 평균 ' + avg(pts) + '점' : ''));
      if (Array.isArray(x.r)) { read++; if (typeof x.r[0] === 'number') pts.push(num(x.r[0])); p.push('이어서 읽기' + (typeof x.r[0] === 'number' ? ' ' + num(x.r[0]) + '점' : '') + (num(x.r[5]) ? '(' + num(x.r[5]) + '초)' : '')); }
      said += n; all = all.concat(pts);
      if (!p.length) return;
      if (!/-/.test(id)) laut++;
      items.push(auName(id) + ' · ' + p.join(' · '));
    });
    arr(S.log).forEach(function (l) {
      l = obj(l); var t = num(l.t); if (t <= 0) return;
      ev(events, t, kday(t), auName(l.u) + ' · ' + (l.k === 'h' ? '듣고 구별하기 ' + num(l.s) + '/' + num(l.n) : l.k === 'r' ? '이어서 읽기' + (num(l.s) ? ' ' + num(l.s) + '점' : '') : (l.k === 's' ? '문장 ' : '낱말 ') + num(l.n) + '개 말하기' + (num(l.s) ? ' · 평균 ' + num(l.s) + '점' : '')), num(l.sec) / 60);
    });
    return { amount: (laut || !read ? '소리 ' + laut + '개' : '') + (read ? (laut ? ' · ' : '') + '읽은 글 ' + read + '개' : '') + (ht ? ' · 듣기 정답률 ' + pct(hs, ht) + '%' : '') + (said ? ' · 말하기 ' + n0(said) + '개' + (all.length ? ' · 평균 ' + avg(all) + '점' : '') : ''), items: items, events: events };
  };
  /* Nuancentraining: soda-nuance:세트 { 단계(a·b1·b2·c1·rev): { s: 맞힌 수, t: 문제 수, d: 시각 } } */
  P.nuance = function (R) {
    var st = 0, s = 0, t = 0, items = [], events = [];
    R.forEach(function (r) {
      var id = cap(r.k.slice(r.k.indexOf(':') + 1)), o = obj(J(r.v)), parts = [];
      Object.keys(o).forEach(function (lv) {
        var x = obj(o[lv]), nm = NL[lv] || lv.toUpperCase();
        if (!num(x.t)) return;
        st++; s += num(x.s); t += num(x.t); parts.push(nm + ' ' + num(x.s) + '/' + num(x.t));
        if (num(x.d) > 0) ev(events, x.d, kday(x.d), id + ' · ' + nm + ' ' + num(x.s) + '/' + num(x.t));
      });
      if (parts.length) items.push(id + ' · ' + parts.join(', '));
    });
    return { amount: '세트 ' + items.length + '개 · 단계 ' + st + '개' + (t ? ' · 정답 ' + s + '/' + t : ''), items: items, events: events };
  };
  /* Formentrainer: soda-formen:v1 { d: { 연습 id: { n: 푼 문항, c: 맞힌 문항, best: 60초 최고 } }, log: [{ t, d: 연습 id, m: 'p'·'t'·'w', n, s, sec }] }
     (soda-formen:set은 화면 설정이라 APP_SKIP) */
  P.formen = function (R) {
    var S = obj(first(R, 'soda-formen:v1')), D = obj(S.d), n = 0, c = 0, items = [], events = [];
    Object.keys(D).forEach(function (id) {
      var x = obj(D[id]); if (!num(x.n)) return;
      n += num(x.n); c += num(x.c);
      items.push((FM[id] || id) + ' · ' + num(x.c) + '/' + num(x.n) + ' · 정답률 ' + pct(num(x.c), num(x.n)) + '%' + (num(x.best) ? ' · 60초 최고 ' + num(x.best) + '개' : ''));
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      ev(events, t, kday(t), (FM[x.d] || String(x.d || '')) + ' · ' + (FMM[x.m] || '') + ' ' + num(x.s) + '/' + num(x.n), num(x.sec) / 60);
    });
    return { amount: '연습 ' + items.length + '개 · 문항 ' + n0(n) + '개' + (n ? ' · 정답률 ' + pct(c, n) + '%' : ''), items: items, events: events };
  };
  /* Fehlerklinik: soda-fehler:v1 { it: { 문장 번호: [푼 횟수, 맞힌 횟수, 마지막 결과 0 · 1 · 2(맞힘), 마지막 시각] },
       log: [{ t, m: 'p' · 'w', ty: 유형(섞어서 풀면 ''), n, s, sec }] } (soda-fehler:set은 화면 설정이라 APP_SKIP)
     문장 번호만으로는 유형을 알 수 없어 유형별 숫자는 회차 기록(log)으로 셉니다. */
  P.fehler = function (R) {
    var S = obj(first(R, 'soda-fehler:v1')), I = obj(S.it), n = 0, c = 0, ok = 0, seen = 0, items = [], events = [], by = {};
    Object.keys(I).forEach(function (id) {
      var x = arr(I[id]); if (!num(x[0])) return;
      seen++; n += num(x[0]); c += num(x[1]); if (num(x[2]) === 2) ok++;
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      var nm = x.ty ? (FK[x.ty] || String(x.ty)) : '모든 유형', b = by[nm] || (by[nm] = { n: 0, s: 0 });
      b.n += num(x.n); b.s += num(x.s);
      ev(events, t, kday(t), nm + ' · ' + (FKM[x.m] || '') + ' ' + num(x.s) + '/' + num(x.n), num(x.sec) / 60);
    });
    Object.keys(by).forEach(function (k) { items.push(k + ' · ' + by[k].s + '/' + by[k].n + ' · 정답률 ' + pct(by[k].s, by[k].n) + '%'); });
    return { amount: '푼 문장 ' + n0(seen) + '개 · 맞힌 문장 ' + n0(ok) + '개' + (n ? ' · 정답률 ' + pct(c, n) + '%' : ''), items: items, events: events };
  };
  /* Satzwerkstatt(문장 강화): soda-satz:v1 { it: { 문항 번호(기본 문장 번호.문형): [푼 횟수, 맞힌 횟수, 마지막 결과 0 · 1(맞힘), 마지막 시각] },
       sch: { 문형: [단계 0–3(3 = 익힘), 다시 볼 날, 시각] },
       log: [{ t, m: 'p' 문형 하나 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'v' 바꿔 말하기 · 'L' Syntalab 과 · 'r' 다시 보기 · 'g' 쓰임 묶음 · 't' 자주 틀리는 곳 · 'x' 쓰기 과제의 문형 · 'f' 빨리 말하기,
               k: 문형 · 문장 키우기 줄(k01 …) · 과 번호 · 묶음 · 갈래 · 챕터(없으면 ''), n, s, sec }] }
     (soda-satz:set은 화면 설정이라 APP_SKIP) 문항 번호의 점 뒤가 문형이라 문형별 숫자는 문항 기록으로 셉니다. */
  P.satz = function (R) {
    var S = obj(first(R, 'soda-satz:v1')), I = obj(S.it), sch = obj(S.sch), n = 0, c = 0, ok = 0, seen = 0, done = 0, items = [], events = [], by = {}, order = [];
    var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
    Object.keys(sch).forEach(function (k) { if (num(arr(sch[k])[0]) >= 3) done++; });
    Object.keys(I).forEach(function (id) {
      var x = arr(I[id]); if (!num(x[0])) return;
      seen++; n += num(x[0]); c += num(x[1]); if (num(x[2]) === 1) ok++;
      var k = id.slice(id.indexOf('.') + 1), b = by[k];
      if (!b) { b = by[k] = { n: 0, ok: 0 }; order.push(k); }
      b.n++; if (num(x[2]) === 1) b.ok++;
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      var k = String(x.k || ''), m = String(x.m || ''), nm = m === 'g' && has(SWG, k) ? SWG[k] : m === 't' && has(SWC, k) ? '자주 틀리는 곳: ' + SWC[k] : m === 'x' ? '쓰기 과제 ' + k + '의 문형' : m === 'v' ? '바꿔 말하기' : m === 'f' ? '빨리 말하기'
        : has(SW, k) ? SW[k] : /^\d\d$/.test(k) ? 'Lektion ' + k : /^k\d+$/.test(k) ? '문장 키우기' : m === 'r' ? '배운 문형' : '모든 문형';
      ev(events, t, kday(t), nm + ' · ' + (m === 'f' ? num(x.n) + '문장' : (m === 'w' ? '틀린 문장 다시 ' : m === 'r' ? '다시 보기 ' : '') + num(x.s) + '/' + num(x.n)), num(x.sec) / 60);
    });
    Object.keys(SW).concat(order.filter(function (k) { return !has(SW, k); })).forEach(function (k) {
      if (by[k]) items.push((has(SW, k) ? SW[k] : k) + ' · 맞힌 문장 ' + by[k].ok + '/' + by[k].n + (num(arr(sch[k])[0]) >= 3 ? ' · 익힘' : ''));
    });
    return { amount: '푼 문장 ' + n0(seen) + '개 · 맞힌 문장 ' + n0(ok) + '개' + (n ? ' · 정답률 ' + pct(c, n) + '%' : '') + (done ? ' · 익힌 문형 ' + n0(done) + '개' : ''), items: items, events: events };
  };
  /* 오늘 복습(wiederholung/): soda-wdh:v1 { q: { 항목: [단계 0–3(3 = 익힘), 다음 복습 날, 틀린 시각] }, log: [{ t, n, s, sec }] }
     항목 이름의 앞머리가 어느 학습에서 왔는지입니다(assets/lern/core.js). */
  P.wdh = function (R) {
    var SRC = { fk: '오류 클리닉', ft: '변화 훈련', sx: '문법 연습', sw: '문장 강화', dk: '받아쓰기', nu: '뉘앙스 훈련', ku: '과정 과제', mw: '내 단어' };
    var S = obj(first(R, 'soda-wdh:v1')), Q = obj(S.q), n = 0, done = 0, by = {}, items = [], events = [];
    Object.keys(Q).forEach(function (k) {
      var x = arr(Q[k]), s = SRC[k.slice(0, k.indexOf(':'))] || '그 밖', b = by[s] || (by[s] = { n: 0, d: 0 });
      n++; b.n++;
      if (num(x[0]) >= 3) { done++; b.d++; }
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      ev(events, t, kday(t), '복습 ' + num(x.s) + '/' + num(x.n), num(x.sec) / 60);
    });
    Object.keys(by).forEach(function (k) { items.push(k + ' · ' + by[k].n + '개 · 익힘 ' + by[k].d + '개'); });
    return { amount: '복습 항목 ' + n0(n) + '개 · 익힘 ' + n0(done) + '개', items: items, events: events };
  };
  /* 내 단어(meine-woerter/): soda-woerter:v1 { w: { 번호: { de, ko, src, t 담은 시각 } } } — 담은 낱말은 보여 주지 않고 수만 셉니다 */
  P.woerter = function (R) {
    var SRC = { lese: 'Lesetraining', hoer: 'Hörtraining', suche: '검색' };
    var Wd = obj(obj(first(R, 'soda-woerter:v1')).w), ids = Object.keys(Wd), by = {}, days = {}, items = [], events = [];
    ids.forEach(function (id) {
      var x = obj(Wd[id]), s = SRC[x.src] || '직접 담음', t = num(x.t);
      by[s] = (by[s] || 0) + 1;
      if (t > 0) { var d = kday(t), g = days[d] || (days[d] = { n: 0, t: 0 }); g.n++; if (t > g.t) g.t = t; }
    });
    Object.keys(days).forEach(function (d) { ev(events, days[d].t, +d, '단어 ' + days[d].n + '개 담음', 0); });
    Object.keys(by).forEach(function (k) { items.push(k + ' · ' + by[k] + '개'); });
    return { amount: '담은 단어 ' + n0(ids.length) + '개', items: items, events: events };
  };
  /* Vokalab(/sync): 레벨 접두어마다 plan { weeks, cur }, w주-state { mastery: { 단어 자리: { rated, learned } } }, w주-log [{ ts, type, msg }] */
  P.vokalab = function (R) {
    var G = {}, seenAll = 0, learnedAll = 0, items = [], events = [];
    R.forEach(function (r) {
      var m = /^(voka-(?:ex-[a-z0-9]+|[a-z0-9]+)-)(plan|w(\d+)-(state|log))$/.exec(r.k); if (!m) return;
      var g = G[m[1]] = G[m[1]] || { plan: null, st: [], log: [] };
      if (m[2] === 'plan') g.plan = obj(J(r.v));
      else if (m[4] === 'state') g.st.push(obj(J(r.v)));
      else g.log = g.log.concat(arr(J(r.v)));
    });
    Object.keys(G).sort().forEach(function (px) {
      var g = G[px], seen = 0, learned = 0, nm = vname(px), weeks = g.plan && Array.isArray(g.plan.weeks) ? g.plan.weeks.length : 0;
      g.st.forEach(function (st) { var m = obj(st.mastery); Object.keys(m).forEach(function (i) { var x = obj(m[i]); if (x.rated || x.learned) seen++; if (x.learned) learned++; }); });
      seenAll += seen; learnedAll += learned;
      items.push(nm + ' · 공부한 단어 ' + n0(seen) + '개 · 학습됨 ' + n0(learned) + '개' + (weeks ? ' · ' + (Math.min(num(g.plan.cur), weeks - 1) + 1) + '/' + weeks + '주차' : ''));
      var ds = dayStats(g.log);
      Object.keys(ds).forEach(function (d) {
        var x = ds[d], p = [];
        if (x.r) p.push('평가 ' + x.r + '번');
        if (x.ld) p.push('학습됨 ' + (x.ld > 0 ? '+' : '') + x.ld);
        if (x.tn) p.push('테스트 ' + x.tc + '/' + x.tn);
        if (p.length || x.ms >= 60000) ev(events, x.at, +d, nm + (p.length ? ' · ' + p.join(' · ') : ''), x.ms / 60000);
      });
    });
    return { amount: '공부한 단어 ' + n0(seenAll) + '개 · 학습됨 ' + n0(learnedAll) + '개', items: items, events: events };
  };
  function vname(px) { var m = /^voka-ex-([a-z0-9]+)-$/.exec(px); return m ? (VX[m[1]] || m[1].toUpperCase()) + ' 시험용' : VL[px] || px.replace(/^voka-|-$/g, ''); }
  /* Vokalab의 dayStats와 같은 셈: 날짜별 평가(알아요·몰라요) 수, 학습됨 증감, 테스트 정답, 학습 시간(다음 기록까지 5분 안의 간격만 더함).
     예전 주차 기록은 앱이 하루 요약(type sum, s: { d, r, ld, ms, tc, tn })으로 줄여 두므로 요약과 계산 가운데 더 많이 담은 쪽을 씁니다 */
  function dayStats(log) {
    var L = log.filter(function (e) { return e && e.ts; }).sort(function (a, b) { return a.ts - b.ts; }), days = {}, sums = {};
    var plainLog = L.filter(function (e) { return e.type !== 'sum'; });
    plainLog.forEach(function (e, i) {
      var d = kday(e.ts), r = days[d] || (days[d] = { r: 0, ld: 0, ms: 0, tc: 0, tn: 0, at: 0 }), msg = String(e.msg || ''), m, nx = plainLog[i + 1];
      if (e.ts > r.at) r.at = e.ts;
      if (e.type === 'complete' && msg.indexOf('학습됨 —') === 0) r.ld++;
      if (e.type === 'review' && msg.indexOf('학습됨 → 학습 필요') === 0) r.ld--;
      if ((e.type === 'study' || e.type === 'complete' || e.type === 'review') && /· (알아요|몰라요)/.test(msg)) r.r++;
      if ((e.type === 'test' || e.type === 'rtest') && (m = /— (\d+)\/(\d+) 정답/.exec(msg))) { r.tc += +m[1]; r.tn += +m[2]; }
      if (nx && e.type !== 'stop' && e.type !== 'pause') { var gap = nx.ts - e.ts; if (gap > 0 && gap <= 5 * 60000) r.ms += gap; }
    });
    L.forEach(function (e) {
      if (e.type !== 'sum' || !e.s || e.s.d == null) return;
      var s = { r: num(e.s.r), ld: num(e.s.ld), ms: num(e.s.ms), tc: num(e.s.tc), tn: num(e.s.tn), at: num(e.ts) }, o = sums[e.s.d];
      if (!o || s.r > o.r || (s.r === o.r && s.ms > o.ms)) sums[e.s.d] = s;
    });
    Object.keys(sums).forEach(function (d) { var a = days[d], b = sums[d]; if (!a || b.r > a.r || (b.r === a.r && b.ms > a.ms)) days[d] = b; });
    return days;
  }
  /* 표현 카드: 묶음마다 { 카드: { b: 상자 0–5, due: 다음 복습 날 번호(, m: 1 옛 기록에서 옮긴 카드라 공부한 날을 모름) } }. 마지막으로 답한 날 = due − GAP[b].
     옛 Alltagsredemittel 기록(soda-chunking-known { 카드: true })은 새 앱을 아직 열지 않아 옮기지 않았을 때만 셉니다 */
  P.ausdruecke = function (R) {
    var by = {}, T = {}, n = 0, known = 0, all = 0;
    R.forEach(function (r) {
      var m = /^soda-([a-z]+)-leitner/.exec(r.k); if (!m || !(CARDS[m[1]] || WAS[m[1]])) return;
      var o = obj(J(r.v)), t = T[m[1]] || (T[m[1]] = { n: 0, k: 0 });
      Object.keys(o).forEach(function (c) {
        var x = o[c]; if (!x || typeof x !== 'object') return;
        var b = Math.max(0, Math.min(GAP.length - 1, Math.round(num(x.b)))), d = num(x.due) - GAP[b];
        t.n++; if (b >= 1) t.k++;
        if (d > 0 && !x.m) by[d] = (by[d] || 0) + 1;
      });
    });
    if (!T.redemittel) {
      var o = obj(first(R, 'soda-chunking-known')), k = Object.keys(o).filter(function (c) { return o[c]; }).length;
      if (k) T.redemittel = { n: k, k: k };
    }
    var items = Object.keys(CARDS).concat(Object.keys(WAS)).filter(function (k) { var on = !!(T[k] && T[k].n); if (on || CARDS[k]) all += (CARDS[k] || WAS[k])[1]; return on; }).map(function (k) {
      var d = CARDS[k] || WAS[k]; n += T[k].n; known += T[k].k;
      return d[0] + (CARDS[k] ? '' : '(Vokalab으로 옮기기 전)') + ' · 공부한 카드 ' + n0(T[k].n) + '/' + n0(d[1]) + '장 · 익힌 카드 ' + n0(T[k].k) + '장';
    });
    return {
      amount: '카드 ' + n0(n) + '장 공부 · 익힌 카드 ' + n0(known) + '장 (전체 ' + n0(all) + '장)', items: items,
      events: Object.keys(by).map(function (d) { return { day: +d, t: 0, mins: 0, note: '카드 ' + by[d] + '장 확인' }; })
    };
  };
  /* Modelltest(Goethe·telc·TestDaF 디지털 시험): 시험.v1.mtN.영역.result { finished: 'YYYY-MM-DD HH:MM', used: 쓴 초, score: { pts, max } }, .state는 푸는 중 */
  function mtest(R) {
    var res = [], prog = [], events = [];
    R.forEach(function (r) {
      var m = /^soda(GZ|Telc|TestDaF)([A-Za-z0-9]*)\.v\d+\.mt(\d+)\.([a-z]+)\.(result|state)$/.exec(r.k); if (!m) return;
      var nm = (m[1] === 'GZ' ? 'Goethe ' + m[2] : m[1] === 'Telc' ? 'telc ' + m[2].replace(/HS$/, ' HS') : 'TestDaF') + ' Modelltest ' + m[3] + ' ' + (MOD[m[4]] || cap(m[4]));
      if (m[5] === 'state') { prog.push(nm + ' · 푸는 중'); return; }
      var o = obj(J(r.v)), sc = o.score && isFinite(o.score.pts) && num(o.score.max) ? ' · ' + num(o.score.pts) + '/' + num(o.score.max) + '점' : '';
      var t = stime(o.finished) || num(r.t), d = sday(o.finished);
      if (d == null) d = kday(t);
      res.push([t, d, nm + sc]);
      ev(events, t, d, nm + ' 마침' + sc, num(o.used) / 60);
    });
    res.sort(function (a, b) { return b[0] - a[0]; });
    return { amount: '마친 영역 ' + res.length + '개' + (prog.length ? ' · 푸는 중 ' + prog.length + '개' : ''), items: res.map(function (x) { return x[2] + ' · ' + mmdd(x[1]); }).concat(prog), events: events };
  }
  P.goethe = P.telc = P.testdaf = mtest;

  /* o: { rows: [{ k, v, t, a }], act: [[날짜, 앱, 저장 수, 처음, 마지막, 5분 칸 수]], names: { 앱: [이름, 부제] }, now } */
  function summarize(o) {
    var rows = arr(o.rows), act = arr(o.act), names = obj(o.names), now = num(o.now) || Date.now(), today = kday(now), by = {}, apps = [], D = {};
    function nameOf(id) { return arr(names[id])[0] || id; }
    function slot(day, id) { var x = D[day] || (D[day] = {}); return x[id] || (x[id] = { ev: 0, act: 0, n: 0, t0: 0, t1: 0, notes: [] }); }
    var actLast = {};
    function idOf(x) { x = String(x); return OLD[x] || x; }
    rows.forEach(function (r) { if (r && r.a) { var id = idOf(r.a); (by[id] = by[id] || []).push(r); } });
    act.forEach(function (x) { var id = idOf(x[1]); if (!by[id]) by[id] = []; if (num(x[4]) > (actLast[id] || 0)) actLast[id] = num(x[4]); });
    Object.keys(by).forEach(function (id) {
      var R = by[id], out, evLast = 0, rowLast = 0;
      try { out = R.length ? (P[id] || plain)(R) : { amount: '서버에 남은 기록 없음', items: [], events: [] }; } catch (e) { out = plain(R); }
      R.forEach(function (r) { if (num(r.t) > rowLast) rowLast = num(r.t); });
      arr(out.events).sort(function (a, b) { return a.t - b.t; }).forEach(function (e) {
        if (e.day > today + 1) return;                       /* 기기 시계가 틀려 미래 날짜인 기록 */
        if (e.t > evLast && e.t <= now) evLast = e.t;
        var s = slot(e.day, id); s.ev += e.mins; s.notes.push(e.note);
      });
      /* 마지막 학습: 앱이 남긴 시각과 서버가 모은 학습 시각. 둘 다 없을 때만 값이 서버에 저장된 시각
         (이 기기에 전부터 있던 기록을 처음 올린 시각은 공부한 시각이 아니므로) */
      var last = evLast || actLast[id] ? Math.max(evLast, actLast[id] || 0) : rowLast;
      apps.push({ id: id, name: nameOf(id), sub: arr(names[id])[1] || '', amount: out.amount, items: arr(out.items), last: last, recs: R.length, d30: 0, m30: 0 });
    });
    act.forEach(function (x) {
      var s = slot(num(x[0]), idOf(x[1]));                    /* 한 날에 합친 자료의 줄이 여럿이면 더함 */
      s.n += num(x[2]); s.t0 = s.t0 ? Math.min(s.t0, num(x[3])) : num(x[3]); s.t1 = Math.max(s.t1, num(x[4])); s.act += num(x[5]) * SLOT_MIN;
    });
    var days = Object.keys(D).map(Number).sort(function (a, b) { return b - a; }).map(function (d) {
      var list = Object.keys(D[d]).map(function (id) {
        var s = D[d][id];
        return { id: id, name: nameOf(id), mins: Math.max(s.ev, s.act), t0: s.t0, t1: s.t1, n: s.n, notes: s.notes };
      }).sort(function (a, b) { return b.mins - a.mins || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
      return { day: d, mins: list.reduce(function (a, x) { return a + x.mins; }, 0), apps: list };
    });
    var d30 = 0, m30 = 0, last = 0, ix = {};
    apps.forEach(function (a) { ix[a.id] = a; if (a.last > last) last = a.last; });
    days.forEach(function (x) {
      if (x.day <= today - 30) return;
      d30++; m30 += x.mins;
      x.apps.forEach(function (y) { var a = ix[y.id]; if (a) { a.d30++; a.m30 += y.mins; } });
    });
    apps.sort(function (a, b) { return b.last - a.last || (a.name < b.name ? -1 : 1); });
    return { apps: apps, days: days, d30: d30, m30: m30, dAll: days.length, last: last };
  }
  return { summarize: summarize, dur: dur };
}

/* 회원관리 화면. 이 안의 스크립트에는 템플릿 문자열(백틱)을 쓰지 않습니다. 회원별 학습 기록 읽기(recLib)는 함수의 글을 그대로 넣습니다 */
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
button.link{padding:0;border:0;border-radius:4px;background:none;color:var(--accent);font-size:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
.mem{margin-top:34px;padding-top:22px;border-top:2px solid var(--line)}
.mem-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}
.mem-h h2{margin:2px 0 4px;font-size:24px;letter-spacing:-.02em;overflow-wrap:anywhere}
.mem-h .meta{margin:0}
.mem h3{margin:26px 0 10px;font-size:15.5px;letter-spacing:-.01em}
.mem .v.d{font-size:24px}
table.sum td{white-space:normal;vertical-align:top}
table.sum td.app{min-width:140px}
table.sum td.app b{display:block}
table.sum td.app span{display:block;font-size:12.5px;color:var(--sub)}
table.sum td.amt{min-width:220px;line-height:1.5}
table.sum td.when{white-space:nowrap}
table.sum details{margin-top:4px;font-size:13px;color:var(--sub)}
table.sum summary{cursor:pointer;color:var(--accent);font-weight:600;width:max-content}
table.sum details ul{margin:6px 0 2px;padding-left:18px}
table.sum details li{margin:2px 0}
table.sum .m30{display:block}
.days{list-style:none;margin:0;padding:0}
.days>li{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:11px 14px;margin-bottom:8px}
.d-h{display:flex;align-items:baseline;justify-content:space-between;gap:10px;font-size:14.5px}
.d-h span{color:var(--accent);font-weight:700;font-variant-numeric:tabular-nums}
.days ul{margin:6px 0 0;padding:0;list-style:none;font-size:13.5px;line-height:1.5}
.days ul li{padding:6px 0;border-top:1px dashed var(--line)}
.days ul li:first-child{border-top:0;padding-top:2px}
.days .t{display:block;font-size:12px;color:var(--sub);font-variant-numeric:tabular-nums}
@media (max-width:720px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:520px){main{padding:32px 16px 48px}h1{font-size:26px}.card{padding:12px}.v{font-size:23px}th,td{padding:8px 10px}.mem .v.d{font-size:20px}}
/* 휴대폰: 학습별 요약은 표 대신 앱마다 한 덩어리(이름 → 학습량 → 마지막 학습 · 최근 30일) */
@media (max-width:620px){
table.sum thead{display:none}
table.sum,table.sum tbody,table.sum tr{display:block;width:100%}
table.sum tr{padding:11px 14px;border-bottom:1px solid var(--line)}
table.sum tr:last-child{border-bottom:0}
table.sum td{display:block;padding:0;border:0;min-width:0}
table.sum td.app{min-width:0}
table.sum td.app b{display:inline;margin-right:6px}
table.sum td.app span{display:inline}
table.sum td.amt{min-width:0;margin-top:3px}
table.sum td.when,table.sum td.n{display:inline;font-size:12.5px;color:var(--sub);text-align:left}
table.sum td.when::before{content:'마지막 학습 '}
table.sum td.n::before{content:' · 최근 30일 '}
table.sum .m30{display:inline}
table.sum .m30::before{content:' · '}
}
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
  <p class="note">아이디를 누르면 그 회원의 학습 기록(학습별 요약과 날짜별 학습)이 아래에 열립니다. 「마지막 학습」은 회원으로 로그인한 채 학습 앱을 연 마지막 시각입니다(10분 단위). 「저장된 기록」은 서버에 저장된 학습 기록의 개수입니다.</p>

  <section class="mem" id="memBox" hidden>
    <div class="mem-h"><div><p class="eyebrow">학습 기록</p><h2 id="memTitle"></h2><p class="meta" id="memMeta"></p></div><button id="memClose">닫기</button></div>
    <div id="memBody" aria-live="polite"></div>
  </section>
</div>
</main>
<script id="rec-lib">var REC = (${recLib.toString()})();</script>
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
        h += '<tr><td><button class="link" data-m="' + esc(x.login) + '" title="학습 기록 보기">' + esc(x.login) + '</button></td><td>' + when(x.created) + '</td><td>' + (x.last_login ? when(x.last_login) : '<span class="na">—</span>') + '</td><td>' + (x.last_sync ? when(x.last_sync) : '<span class="na">—</span>') + '</td><td class="n">' + fmt(x.recs) + '</td></tr>';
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
  /* ---------- 회원별 학습 기록 ---------- */
  var WD = ['일', '월', '화', '수', '목', '금', '토'], mem = { login: '', show: 30, data: null, j: null };
  function dlabel(d) { var x = new Date(d * 86400000); return x.getUTCFullYear() + '.' + two(x.getUTCMonth() + 1) + '.' + two(x.getUTCDate()) + ' (' + WD[x.getUTCDay()] + ')'; }
  function hm(t) { var x = new Date(Number(t) + 9 * 3600000); return two(x.getUTCHours()) + ':' + two(x.getUTCMinutes()); }
  function memMsg(h) { $('memBody').innerHTML = h; }
  function openMember(login) {
    mem = { login: login, show: 30, data: null, j: null };
    var box = $('memBox');
    box.hidden = false;
    $('memTitle').textContent = login; $('memMeta').textContent = '';
    memMsg('<p class="note">학습 기록을 불러오고 있습니다…</p>');
    try { history.replaceState(null, '', '#m=' + encodeURIComponent(login)); } catch (e) {}
    setTimeout(function () { box.scrollIntoView({ block: 'start' }); }, 30);
    api('member', { login: login }).then(function (j) {
      if (mem.login !== login) return;
      if (!j.ok) { memMsg('<p class="err">' + (j.error === 'nomember' ? '탈퇴했거나 없는 회원입니다.' : '학습 기록을 불러오지 못했습니다. 다시 눌러 주십시오.') + '</p>'); return; }
      $('memMeta').innerHTML = '가입 ' + when(j.created) + ' · 마지막 로그인 ' + opt(j.lastLogin) + ' · 마지막 학습 ' + opt(j.lastSync) + ' · 저장된 기록 ' + fmt(j.recs) + '개';
      var rows = [];
      function page(cur) {
        return api('vals', { login: login, cur: cur }).then(function (v) {
          if (mem.login !== login) return;
          if (!v.ok) throw new Error(v.error || 'vals');
          for (var i = 0; i < v.rows.length; i++) rows.push({ k: v.rows[i][1], v: v.rows[i][2], t: v.rows[i][3], a: v.rows[i][4] });
          if (v.more) { memMsg('<p class="note">학습 기록을 불러오고 있습니다… ' + fmt(rows.length) + '개</p>'); return page(v.next); }
          mem.j = j;
          mem.data = REC.summarize({ rows: rows, act: j.act || [], names: j.names || {}, now: j.now });
          paintMember();
        });
      }
      return page(null);
    }).catch(function (e) {
      if (mem.login === login && String(e && e.message) !== 'auth') memMsg('<p class="err">학습 기록을 불러오지 못했습니다. 아이디를 다시 눌러 주십시오.</p>');
    });
  }
  function paintMember() {
    var S = mem.data, j = mem.j, h = '', since = j.actSince ? when(j.actSince).slice(0, 10) : '';
    h += '<section class="cards">' +
      card('최근 30일 공부한 날', fmt(S.d30) + '<small>일</small>', '날짜가 남은 날 모두 ' + fmt(S.dAll) + '일') +
      card('최근 30일 학습 시간', S.m30 >= 1 ? REC.dur(S.m30).replace(/(시간|분)/g, '<small>$1</small>') : '<span class="na">—</span>', '대략의 시간(아래 설명)') +
      card('공부한 학습 자료', fmt(S.apps.length) + '<small>개</small>', '저장된 기록 ' + fmt(j.recs) + '개') +
      '<div class="card"><div class="k">마지막 학습</div><div class="v d">' + (S.last ? when(S.last).slice(5, 10) : '—') + '</div><div class="s">' + (S.last ? when(S.last).slice(0, 4) + '년 · ' + when(S.last).slice(11) : '') + '</div></div></section>';
    h += '<h3>학습별 요약</h3>';
    if (!S.apps.length) h += '<p class="note">서버에 저장된 학습 기록이 아직 없습니다.</p>';
    else {
      h += '<div class="box"><div class="scroll"><table class="sum"><thead><tr><th>학습</th><th>학습량</th><th>마지막 학습</th><th class="n">최근 30일</th></tr></thead><tbody>';
      S.apps.forEach(function (a) {
        var it = a.items.slice(0, 300).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
        h += '<tr><td class="app"><b>' + esc(a.name) + '</b>' + (a.sub ? '<span>' + esc(a.sub) + '</span>' : '') + '</td><td class="amt">' + esc(a.amount) +
          (it ? '<details><summary>자세히 (' + fmt(a.items.length) + ')</summary><ul>' + it + '</ul></details>' : '') +
          '</td><td class="when">' + (a.last ? when(a.last) : '<span class="na">—</span>') + '</td><td class="n">' +
          (a.d30 ? a.d30 + '일' + (a.m30 >= 1 ? '<span class="na m30">' + REC.dur(a.m30) + '</span>' : '') : '<span class="na">—</span>') + '</td></tr>';
      });
      h += '</tbody></table></div></div>';
    }
    h += '<h3>날짜별 학습</h3>';
    if (!S.days.length) h += '<p class="note">날짜가 남은 학습 기록이 아직 없습니다.</p>';
    else {
      h += '<ol class="days">';
      S.days.slice(0, mem.show).forEach(function (d) {
        h += '<li><div class="d-h"><b>' + dlabel(d.day) + '</b>' + (d.mins >= 1 ? '<span>약 ' + REC.dur(d.mins) + '</span>' : '') + '</div><ul>';
        d.apps.forEach(function (x) {
          var notes = x.notes.slice(0, 4), more = x.notes.length - notes.length, meta = [];
          if (!notes.length && x.n) notes = ['저장 ' + x.n + '번'];
          if (x.t0) meta.push(hm(x.t0) + (x.t1 - x.t0 >= 60000 ? '–' + hm(x.t1) : ''));
          if (x.mins >= 1) meta.push('약 ' + REC.dur(x.mins));
          h += '<li><b>' + esc(x.name) + '</b>' + (notes.length ? ' · ' + notes.map(esc).join(' · ') + (more > 0 ? ' 외 ' + more + '건' : '') : '') +
            (meta.length ? '<span class="t">' + meta.join(' · ') + '</span>' : '') + '</li>';
        });
        h += '</ul></li>';
      });
      h += '</ol>';
      if (S.days.length > mem.show) h += '<div class="row"><button id="memMore">이전 날짜 더 보기 (' + fmt(S.days.length - mem.show) + '일)</button></div>';
    }
    h += '<p class="note">날짜별 학습은 학습 앱이 기록에 남긴 날짜(채점·풀이·마친 날)와 서버가 모은 저장 시각' + (since ? '(' + since + '부터)' : '') + '을 합친 것입니다. ' +
      '학습 시간은 대략의 시간입니다. Hörtraining·Diktattraining·Vokalab·Modelltest는 앱이 잰 시간이고, 다른 학습은 기록이 저장된 5분 칸을 셉니다. ' +
      'Syntalab·Grammatikübungen·SODA Kinder는 날짜를 남기지 않아 ' + (since ? since + ' 전의' : '그 전의') + ' 학습은 「마지막 학습」으로만 보이고, 단어 카드 앱은 카드마다 마지막으로 확인한 날만 남습니다. ' +
      '기록을 남기지 않는 학습(Sprechtraining, Präpositionen, Präfixe, Lernmethoden)과 이 기기에서 로그인하지 않고 한 학습은 보이지 않습니다.</p>';
    memMsg(h);
  }
  $('rows').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-m]'); if (b) openMember(b.getAttribute('data-m')); });
  $('memBody').addEventListener('click', function (e) { if (e.target && e.target.id === 'memMore') { mem.show += 30; paintMember(); } });
  $('memClose').addEventListener('click', function () {
    mem = { login: '', show: 30, data: null, j: null };
    $('memBox').hidden = true;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  });
  /* /admin#m=아이디 로 들어오면 그 회원의 학습 기록을 엽니다 */
  function focusMember() {
    var m = /^#m=([^&]+)$/.exec(location.hash || ''), id = '';
    if (!m) return;
    try { id = decodeURIComponent(m[1]); } catch (e) { return; }
    if (id && id !== mem.login) openMember(id);
  }
  window.addEventListener('hashchange', focusReq);
  window.addEventListener('hashchange', function () { if (!$('dash').hidden) focusMember(); });

  function load() { show(true); focusMember(); return Promise.all([requests(), stats(), list()]).catch(function () {}); }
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
