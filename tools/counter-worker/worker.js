/* SODA 접속자 카운터 서버 (Cloudflare Worker, 이름: soda-counter)

   SODA-Lehrwerk 목차 맨 위에 「누적 접속자」·「재방문율」·「지금 공부 중」을 보여 주고,
   선생님용 접속 통계 페이지(/report)에 고른 기간의 방문한 사람·처음 온 사람·다시 온 사람을 보여 줍니다.
   각 학습 앱 페이지가 1분마다 보내는 신호(ping)로 접속 중인 사람과 다시 온 사람을 셉니다.

   Cloudflare 설정
   - D1 데이터베이스 soda-counter를 이 Worker에 바인딩합니다. 변수 이름은 DB입니다. 표는 첫 요청 때 자동으로 만들고,
     예전 표에 없는 칸(방문 일수 days)과 표(온 학습일 visits)도 그때 더합니다.
   - (선택) 텍스트 변수 BASE_TOTAL에 숫자를 넣으면 누적 접속자에 더해서 보여 줍니다.
     이 카운터를 켜기 전의 접속자 수(예: GoatCounter의 방문자 수)를 이어서 보여 줄 때 씁니다.

   요청
   - POST /ping    본문: 브라우저가 만든 무작위 id(32자리 16진수). 응답은 쓰지 않습니다.
   - GET  /stats   {total, live, rate}  total: 누적 접속자(기기·브라우저 기준), live: 최근 2분 안에 신호를 보낸 사람 수,
                   rate: 재방문율(%, 소수 한 자리). 어제까지 처음 온 사람 가운데 다른 날 다시 온 사람의 비율.
                   한 번 와서 1분이 안 되어 나간 브라우저는 빼고 셉니다(아래 「재방문을 세는 법」)
   - GET  /report  선생님용 접속 통계 페이지. 기간은 ?from=2026-12-07&to=2026-12-13 처럼 날짜로 고르거나
                   ?range=today|7|14|30|month|lastmonth|all 로 고릅니다. 고르지 않으면 최근 14일입니다.
   - GET  /        상태 확인 {ok}
   - POST /ans     학습 앱의 답 하나(이름 없이). 본문(JSON, 1500자까지): {a 앱, q 문항 열쇠, ok 1 맞음 · 0 틀림, g 틀린 답(60자까지),
                   x 정답(80자까지), s 문장(200자까지)}. a는 fk(Fehlerklinik) · sx(Syntalab 문법 연습) · ft(Formentrainer).
                   앱이 같은 브라우저에서 같은 문항을 두 번 보내지 않습니다(처음 푼 결과만). 응답은 쓰지 않습니다.
   - GET  /ans/stats?a=fk   {a, t, q: {문항 열쇠: [푼 수, 틀린 수]}}  Fehlerklinik이 「풀어 본 사람 · 틀린 사람」을 보여 줄 때 씁니다(5분 캐시).
   - GET  /ans/top?a=sx&min=3&limit=200[&fmt=tsv]   많이 틀린 문항과 자주 나온 틀린 답(문항마다 5개). 주 2회 새 Fehlerklinik 문장을 만들 때 씁니다.

   재방문을 세는 법
   - 하루(학습일)는 한국 시간 새벽 4시에 바뀝니다. 밤 12시를 넘겨 이어서 공부한 것은 다시 온 것으로 세지 않습니다.
   - 브라우저가 어떤 학습일에 신호를 보내면 그 학습일을 visits 표에 한 번 적습니다.
     처음 온 학습일 뒤의 학습일에 적힌 방문이 「다시 온」 방문입니다.
   - 방문 일수(days)는 브라우저마다 온 학습일 수입니다. 2일 이상이면 재방문 학습자입니다.
   - 재방문율에서는 「한 번 와서 1분이 안 되어 나간 브라우저」(방문 일수 1일이고 첫 신호 뒤 40초 넘게 신호가 없어
     마지막 신호 시각이 처음 온 시각과 같은 브라우저)를 뺍니다. 페이지는 열자마자 한 번, 그 뒤 1분마다 신호를 보내므로
     1분 안에 닫은 브라우저가 여기에 들어갑니다. 잠깐 들른 사람, 다른 앱 안에서 잠깐 연 화면, 로봇이 대부분입니다(2026.12.17).

   로봇 가려내기(2026.12.17)
   - /ping 요청의 User-Agent로 브라우저 종류를 가립니다(kindOf). 검색 로봇·자동 확인 도구(HeadlessChrome 등)와
     User-Agent가 없는 요청은 접속자로 세지 않고, 학습일마다 신호 수만 bots 표에 적습니다(통계 페이지에 「세지 않은 로봇 신호」로 나옴).
   - 사람의 브라우저는 visitors 표의 kind 칸에 종류를 적습니다: web(일반 브라우저) · kakao(카카오톡 안에서 연 화면) ·
     app(네이버·인스타그램·밴드 등 다른 앱 안에서 연 화면). 그 전에 온 브라우저는 비어 있다가 다시 오면 그때 적힙니다.

   저장하는 것: 무작위 id, 처음 온 시각, 마지막 신호 시각, 방문 일수, 온 학습일, 브라우저 종류(위 세 가지 중 하나),
   학습일별 로봇 신호 수. 이름·IP·학습 기록·User-Agent 원문은 저장하지 않습니다.
   학습 앱의 답(/ans)은 문항마다 푼 수 · 틀린 수 · 마지막 정답 · 마지막 문장과, 서로 다른 틀린 답(문항마다 40개까지)과 그 수만 적습니다.
   누가 보냈는지(id · IP)는 적지 않습니다. */

const ORIGINS = ['https://sophiadeutschakademie.github.io'];
const LIVE_MS = 150 * 1000;   // 마지막 신호가 이 시간 안이면 접속 중
const THROTTLE_MS = 40 * 1000; // 같은 id의 쓰기는 이 간격보다 자주 하지 않음
const DAY_MS = 86400000;
const DAY_SHIFT = 5 * 3600000; // 한국 시간(UTC+9) 새벽 4시에 날이 바뀌게: (시각 + 5시간) ÷ 하루
const DEFAULT_RANGE = '14';    // 통계 페이지에서 기간을 고르지 않았을 때 보여 줄 기간(PRESETS의 키)
const ANS_APPS = { fk: 'Fehlerklinik', sx: 'Syntalab 문법 연습', ft: 'Formentrainer' };   // /ans를 쓰는 학습 앱
const ANS_MAX_G = 40;          // 문항마다 모아 두는 서로 다른 틀린 답의 수

const dayOf = t => Math.floor((t + DAY_SHIFT) / DAY_MS);           // 학습일 번호
const dayStart = d => d * DAY_MS - DAY_SHIFT;                     // 그 학습일이 시작되는 시각(새벽 4시)
const DAY_SQL = col => `CAST((${col} + ${DAY_SHIFT}) / ${DAY_MS} AS INTEGER)`;

/* 한 번 와서 1분이 안 되어 나간 브라우저(QUICK)와 그 나머지(STAYED: 40초 넘게 머물렀거나 다른 날 다시 옴). 재방문율의 분모는 STAYED */
const QUICK = '(days = 1 AND last = first)';
const STAYED = '(days >= 2 OR last > first)';

/* 브라우저 종류. 로봇은 접속자로 세지 않습니다. 순서대로 봅니다: 로봇 → 카카오톡 → 다른 앱 → 일반 브라우저 */
const BOT_UA = /bot\b|crawl|spider|slurp|yeti|daumoa|daum\/|headless|lighthouse|inspectiontool|googleother|mediapartners|adsbot|apis-google|storebot|feedfetcher|facebookexternalhit|scrap|bytespider|petalbot|python|curl|wget|httpclient|okhttp|axios|node-fetch|undici|go-http|java\/|phantomjs|puppeteer|playwright|selenium|prerender|ptst|gtmetrix|pingdom|uptime/i;
const APP_UA = /naver\(inapp|instagram|fban|fbav|fb_iab|line\/|daumapps|band\/|barcelona|everytimeapp|micromessenger|musical_ly|bytedancewebview|tiktok|; ?wv\)/i;
const KINDS = [['web', '일반 브라우저'], ['kakao', '카카오톡'], ['app', '다른 앱'], ['', '종류 기록 전']];
function kindOf(ua) {
  ua = String(ua || '');
  if (!ua || (BOT_UA.test(ua) && !/cubot/i.test(ua))) return 'bot';   // CUBOT은 휴대폰 상표
  if (/kakaotalk/i.test(ua)) return 'kakao';
  if (APP_UA.test(ua) || (/\b(iPhone|iPad|iPod)\b/.test(ua) && !/Safari\//.test(ua))) return 'app';   // 아이폰 앱 안의 화면은 Safari/가 없음
  return 'web';
}

let schemaReady = null;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = ORIGINS.indexOf(origin) >= 0;
    const cors = allowed ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {};
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: allowed ? 204 : 403, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    }
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    try {
      if (request.method === 'GET' && path === '/') return json({ ok: !!env.DB, service: 'soda-counter' }, 200, cors);
      if (!env.DB) return json({ error: 'nodb' }, 500, cors);
      if (origin && !allowed) return json({ error: 'origin' }, 403, cors);
      await schema(env);
      if (request.method === 'GET' && path === '/stats') return json(await stats(env), 200, { ...cors, 'Cache-Control': 'public, max-age=15' });
      if (request.method === 'GET' && path === '/report') return html(await report(env, url.searchParams));
      if (request.method === 'POST' && path === '/ans') {
        const st = await ansPost(env, await request.text());
        return json({ ok: st === 200 }, st, cors);
      }
      if (request.method === 'GET' && path === '/ans/stats') return json(await ansStats(env, url.searchParams), 200, { ...cors, 'Cache-Control': 'public, max-age=300' });
      if (request.method === 'GET' && path === '/ans/top') return ansTop(env, url.searchParams, cors);
      if (request.method === 'POST' && path === '/ping') {
        const vid = (await request.text()).trim();
        if (!/^[0-9a-f]{32}$/.test(vid)) return json({ error: 'input' }, 400, cors);
        const kind = kindOf(request.headers.get('User-Agent'));
        if (kind === 'bot') await botPing(env, Date.now());
        else await ping(env, vid, Date.now(), kind);
        return json({ ok: true }, 200, cors);
      }
      return json({ error: 'notfound' }, 404, cors);
    } catch (e) {
      return json({ error: 'server' }, 500, cors);
    }
  }
};

function json(o, status, extra) {
  return new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...extra } });
}

function html(body) {
  return new Response(body, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

function schema(env) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await env.DB.batch([
        env.DB.prepare('CREATE TABLE IF NOT EXISTS visitors (vid TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL, days INTEGER NOT NULL DEFAULT 1, kind TEXT)'),
        env.DB.prepare('CREATE INDEX IF NOT EXISTS visitors_last ON visitors (last)'),
        env.DB.prepare('CREATE INDEX IF NOT EXISTS visitors_first ON visitors (first)'),
        env.DB.prepare('CREATE TABLE IF NOT EXISTS visits (day INTEGER NOT NULL, vid TEXT NOT NULL, PRIMARY KEY (day, vid)) WITHOUT ROWID'),
        env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL)'),
        /* 학습 앱의 답(/ans): 문항마다 푼 수 · 틀린 수, 서로 다른 틀린 답과 그 수 */
        env.DB.prepare("CREATE TABLE IF NOT EXISTS ans_q (a TEXT NOT NULL, q TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, w INTEGER NOT NULL DEFAULT 0, x TEXT NOT NULL DEFAULT '', s TEXT NOT NULL DEFAULT '', t INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (a, q)) WITHOUT ROWID"),
        env.DB.prepare('CREATE TABLE IF NOT EXISTS ans_g (a TEXT NOT NULL, q TEXT NOT NULL, g TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (a, q, g)) WITHOUT ROWID'),
        /* 학습일별 로봇 신호 수(접속자로 세지 않음, 2026.12.17) */
        env.DB.prepare('CREATE TABLE IF NOT EXISTS bots (day INTEGER PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)')
      ]);
      /* 브라우저 종류(kind) 칸은 2026.12.17에 더했습니다. 칸이 이미 있으면 오류가 나므로 그냥 넘어갑니다.
         더한 시각을 meta의 kinds_since에 한 번만 적습니다(통계 페이지 안내에 씀) */
      try { await env.DB.prepare('ALTER TABLE visitors ADD COLUMN kind TEXT').run(); } catch (e) { /* 이미 있음 */ }
      await env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('kinds_since', ?1)").bind(Date.now()).run();
      /* 2026.12.13 전에 만든 visitors 표에는 방문 일수(days) 칸이 없어 더합니다. 칸이 이미 있으면 오류가 나므로 그냥 넘어갑니다.
         칸을 더할 때, 처음 온 학습일과 마지막 신호의 학습일이 다른 브라우저는 2일로 채웁니다(그 사이에 며칠 더 왔는지는 기록이 없음). */
      let added = false;
      try { await env.DB.prepare('ALTER TABLE visitors ADD COLUMN days INTEGER NOT NULL DEFAULT 1').run(); added = true; } catch (e) { /* 이미 있음 */ }
      if (added) await env.DB.prepare(`UPDATE visitors SET days = 2 WHERE ${DAY_SQL('last')} > ${DAY_SQL('first')}`).run();
      /* visits 표(온 학습일)는 2026.12.13에 더했습니다. 그 전 기록에는 처음 온 학습일과 마지막 신호의 학습일만 있어 그 둘을 적습니다.
         한 번만 하도록 meta의 visits_since(학습일을 빠짐없이 적기 시작한 시각)로 표시합니다.
         여러 곳에서 동시에 시작해도 겹치지 않도록 같은 트랜잭션 안에서 표시가 없는지 다시 확인합니다. */
      const done = await env.DB.prepare("SELECT 1 AS x FROM meta WHERE k = 'visits_since'").first();
      if (!done) {
        const once = "NOT EXISTS (SELECT 1 FROM meta WHERE k = 'visits_since')";
        await env.DB.batch([
          env.DB.prepare(`INSERT OR IGNORE INTO visits (day, vid) SELECT ${DAY_SQL('first')}, vid FROM visitors WHERE ${once}`),
          env.DB.prepare(`INSERT OR IGNORE INTO visits (day, vid) SELECT ${DAY_SQL('last')}, vid FROM visitors WHERE ${once}`),
          env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('visits_since', ?1)").bind(Date.now())
        ]);
      }
    })().catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}

/* 사람의 신호 하나를 적습니다. 두 문장은 한 번에(하나의 트랜잭션으로) 실행됩니다. kind는 web · kakao · app */
async function ping(env, vid, now, kind) {
  const d = dayOf(now), start = dayStart(d);
  await env.DB.batch([
    /* 오늘(학습일) 온 것을 적습니다. 이미 적혀 있으면 그대로 둡니다 */
    env.DB.prepare('INSERT OR IGNORE INTO visits (day, vid) VALUES (CAST(?1 AS INTEGER), ?2)').bind(d, vid),
    /* 처음 온 브라우저는 새로 적고, 전에 온 브라우저는 마지막 신호 시각을 고칩니다(40초에 한 번까지).
       오늘 처음 보낸 신호이면 40초가 안 지났어도 고치고 방문 일수를 1 늘립니다.
       브라우저 종류는 처음 적은 것을 그대로 두고, 비어 있으면(2026.12.17 전에 온 브라우저) 이번 종류로 채웁니다 */
    env.DB.prepare('INSERT INTO visitors (vid, first, last, days, kind) VALUES (?1, ?2, ?2, 1, ?5) ON CONFLICT (vid) DO UPDATE SET days = visitors.days + (visitors.last < ?3), last = excluded.last, kind = COALESCE(visitors.kind, excluded.kind) WHERE visitors.last < ?4 OR visitors.last < ?3').bind(vid, now, start, now - THROTTLE_MS, kind)
  ]);
}

/* 로봇의 신호: 접속자로 세지 않고 학습일별 신호 수만 셉니다 */
async function botPing(env, now) {
  await env.DB.prepare('INSERT INTO bots (day, n) VALUES (CAST(?1 AS INTEGER), 1) ON CONFLICT (day) DO UPDATE SET n = bots.n + 1').bind(dayOf(now)).run();
}

/* 목차 카운터용 숫자. rate(재방문율, %)는 통계 페이지의 「전체」 기간과 같은 기준입니다:
   어제까지 처음 온 사람 가운데 다른 날 다시 온 사람의 비율. 한 번 와서 1분이 안 되어 나간 브라우저(QUICK)는 빼고 셉니다.
   이전 기록 BASE_TOTAL은 넣지 않습니다. 셀 사람이 없으면 null */
async function stats(env) {
  const now = Date.now();
  const r = await env.DB.batch([
    env.DB.prepare(`SELECT COUNT(*) AS n, SUM(first < ?1 AND ${STAYED}) AS prior, SUM(first < ?1 AND days >= 2) AS back FROM visitors`).bind(dayStart(dayOf(now))),
    env.DB.prepare('SELECT COUNT(*) AS n FROM visitors WHERE last > ?1').bind(now - LIVE_MS)
  ]);
  const base = Math.max(0, Math.floor(Number(env.BASE_TOTAL) || 0));
  const a = r[0].results[0] || {}, prior = num(a.prior);
  return { total: base + num(a.n), live: num(r[1].results[0].n), rate: prior ? Math.round(num(a.back) / prior * 1000) / 10 : null };
}

/* ───── 학습 앱의 답(/ans) ───── */

/* 글자 칸 다듬기: 제어 문자 · 겹친 빈칸을 없애고 n자까지 */
function clip(v, n) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
}

/* 답 하나를 적습니다. 돌려주는 값은 HTTP 상태 */
async function ansPost(env, body) {
  if (!body || body.length > 1500) return 400;
  let o;
  try { o = JSON.parse(body); } catch (e) { return 400; }
  if (!o || typeof o !== 'object') return 400;
  const a = String(o.a || ''), q = String(o.q || '');
  if (!Object.prototype.hasOwnProperty.call(ANS_APPS, a) || !/^[\w|.:+\-]{1,80}$/.test(q)) return 400;
  const ok = o.ok === 1 || o.ok === true ? 1 : 0;
  const g = ok ? '' : clip(o.g, 60), x = clip(o.x, 80), s = clip(o.s, 200);
  const list = [
    env.DB.prepare("INSERT INTO ans_q (a, q, n, w, x, s, t) VALUES (?1, ?2, 1, ?3, ?4, ?5, ?6) ON CONFLICT (a, q) DO UPDATE SET n = ans_q.n + 1, w = ans_q.w + ?3, x = CASE WHEN ?4 <> '' THEN ?4 ELSE ans_q.x END, s = CASE WHEN ?5 <> '' THEN ?5 ELSE ans_q.s END, t = ?6")
      .bind(a, q, 1 - ok, x, s, Date.now())
  ];
  /* 서로 다른 틀린 답은 문항마다 ANS_MAX_G개까지만 새로 적고, 이미 있는 답은 수만 늘립니다 */
  if (g) list.push(env.DB.prepare('INSERT INTO ans_g (a, q, g, n) SELECT ?1, ?2, ?3, 1 WHERE (SELECT COUNT(*) FROM ans_g WHERE a = ?1 AND q = ?2) < ?4 OR EXISTS (SELECT 1 FROM ans_g WHERE a = ?1 AND q = ?2 AND g = ?3) ON CONFLICT (a, q, g) DO UPDATE SET n = ans_g.n + 1')
    .bind(a, q, g, ANS_MAX_G));
  await env.DB.batch(list);
  return 200;
}

/* 앱 하나의 문항별 [푼 수, 틀린 수] */
async function ansStats(env, p) {
  const a = p.get('a') || '';
  if (!Object.prototype.hasOwnProperty.call(ANS_APPS, a)) return { a, t: Date.now(), q: {} };
  const r = await env.DB.prepare('SELECT q, n, w FROM ans_q WHERE a = ?1 AND n > 0').bind(a).all();
  const q = {};
  (r.results || []).forEach(x => { q[x.q] = [num(x.n), num(x.w)]; });
  return { a, t: Date.now(), q };
}

/* 많이 틀린 문항(틀린 수 min 이상, 많은 순으로 limit개)과 문항마다 자주 나온 틀린 답 5개 */
async function ansTop(env, p, cors) {
  const a = p.get('a') || '';
  if (!Object.prototype.hasOwnProperty.call(ANS_APPS, a)) return json({ error: 'app' }, 400, cors);
  const min = Math.max(1, Math.min(1000, Math.floor(Number(p.get('min')) || 3)));
  const limit = Math.max(1, Math.min(500, Math.floor(Number(p.get('limit')) || 200)));
  const r = await env.DB.batch([
    env.DB.prepare('SELECT q, n, w, x, s, t FROM ans_q WHERE a = ?1 AND w >= ?2 ORDER BY w DESC, n DESC LIMIT ?3').bind(a, min, limit),
    env.DB.prepare('SELECT q, g, n FROM ans_g WHERE a = ?1 ORDER BY n DESC LIMIT 20000').bind(a)
  ]);
  const gs = {};
  (r[1].results || []).forEach(x => { const l = gs[x.q] || (gs[x.q] = []); if (l.length < 5) l.push([x.g, num(x.n)]); });
  const rows = (r[0].results || []).map(x => ({ q: x.q, n: num(x.n), w: num(x.w), x: x.x || '', s: x.s || '', t: num(x.t), g: gs[x.q] || [] }));
  const head = { ...cors, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
  if (p.get('fmt') === 'tsv') {
    const cell = v => String(v).replace(/[\t\n]/g, ' ');
    const lines = ['q\tn\tw\tx\ts\tg'].concat(rows.map(x => [x.q, x.n, x.w, x.x, x.s, x.g.map(y => y[0] + ' ×' + y[1]).join(' | ')].map(cell).join('\t')));
    return new Response(lines.join('\n') + '\n', { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...head } });
  }
  return json({ a, t: Date.now(), min, rows }, 200, head);
}

/* ───── 선생님용 접속 통계 페이지(/report) ───── */

/* 기간 바로가기: [?range= 값, 버튼 글자] */
const PRESETS = [['today', '오늘'], ['7', '최근 7일'], ['14', '최근 14일'], ['30', '최근 30일'], ['month', '이번 달'], ['lastmonth', '지난달'], ['all', '전체']];

/* 바로가기의 [첫 학습일, 끝 학습일]. 모르는 값이면 null */
function presetRange(key, today, firstDay) {
  const t = new Date(today * DAY_MS), y = t.getUTCFullYear(), m = t.getUTCMonth();
  if (key === 'today') return [today, today];
  if (key === '7' || key === '14' || key === '30') return [today - Number(key) + 1, today];
  if (key === 'month') return [Date.UTC(y, m, 1) / DAY_MS, today];
  if (key === 'lastmonth') return [Date.UTC(y, m - 1, 1) / DAY_MS, Date.UTC(y, m, 1) / DAY_MS - 1];
  if (key === 'all') return [Math.min(firstDay, today), today];
  return null;
}

/* '2026-12-13' → 학습일 번호. 없는 날짜(2026-02-30 등)나 다른 꼴이면 null */
function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]) - 1, d = Number(m[3]);
  const t = Date.UTC(y, mo, d), x = new Date(t);
  if (x.getUTCFullYear() !== y || x.getUTCMonth() !== mo || x.getUTCDate() !== d) return null;
  return t / DAY_MS;
}

/* 주소의 ?range= 또는 ?from=&to= 로 기간을 정합니다. 끝은 오늘을 넘지 않고, 시작이 끝보다 늦으면 서로 바꿉니다 */
function pickRange(q, today, firstDay) {
  let r = presetRange(q.get('range') || '', today, firstDay);
  if (!r) {
    let from = parseDay(q.get('from')), to = parseDay(q.get('to'));
    if (from == null && to == null) r = presetRange(DEFAULT_RANGE, today, firstDay);
    else {
      if (to == null) to = today;
      if (from == null) from = to - 13;
      r = from > to ? [to, from] : [from, to];
    }
  }
  const to = Math.min(r[1], today), from = Math.min(r[0], to);
  return { from, to };
}

async function report(env, q) {
  const now = Date.now(), today = dayOf(now);
  const h = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS total, MIN(first) AS since FROM visitors'),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'visits_since'"),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'kinds_since'")
  ]);
  const head = h[0].results[0] || {};
  const total = num(head.total);
  const firstDay = Math.min(dayOf(head.since == null ? now : Number(head.since)), today);   // 기록이 있는 첫 학습일
  const trackDay = dayOf(h[1].results[0] ? Number(h[1].results[0].v) : now);                 // 이 학습일부터 온 날이 빠짐없이 적혀 있음
  const kindsLabel = dateLabel(h[2].results[0] ? Number(h[2].results[0].v) : now);           // 브라우저 종류를 적고 로봇을 빼기 시작한 날
  const { from, to } = pickRange(q, today, firstDay);

  const fs = dayStart(from), te = dayStart(to + 1), ce = dayStart(Math.min(to, today - 1) + 1);
  const r = await env.DB.batch([
    /* 0 방문한 사람: 기간 안에 하루라도 온 브라우저 */
    env.DB.prepare('SELECT COUNT(DISTINCT vid) AS n FROM visits WHERE day BETWEEN ?1 AND ?2').bind(from, to),
    /* 1 처음 온 사람 */
    env.DB.prepare('SELECT COUNT(*) AS n FROM visitors WHERE first >= ?1 AND first < ?2').bind(fs, te),
    /* 2 다시 온 사람: 처음 온 학습일 뒤의 학습일에 기간 안에서 온 브라우저 */
    env.DB.prepare(`SELECT COUNT(DISTINCT v.vid) AS n FROM visits v JOIN visitors u ON u.vid = v.vid WHERE v.day BETWEEN ?1 AND ?2 AND v.day > ${DAY_SQL('u.first')}`).bind(from, to),
    /* 3 재방문율: 기간 안에 처음 온 사람(오늘 처음 온 사람 빼고) 가운데 그 뒤 다른 날 다시 온 사람.
         한 번 와서 1분이 안 되어 나간 브라우저(quick)는 분모에서 뺍니다 */
    env.DB.prepare(`SELECT SUM(${STAYED}) AS n, SUM(days >= 2) AS back, SUM(${QUICK}) AS quick FROM visitors WHERE first >= ?1 AND first < ?2`).bind(fs, ce),
    /* 4 날짜별 처음 온 사람 */
    env.DB.prepare(`SELECT ${DAY_SQL('first')} AS d, COUNT(*) AS n FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY d`).bind(fs, te),
    /* 5 날짜별 방문한 사람 */
    env.DB.prepare('SELECT day AS d, COUNT(*) AS n FROM visits WHERE day BETWEEN ?1 AND ?2 GROUP BY day').bind(from, to),
    /* 6 방문 일수: 기간 안에 며칠 왔는지 */
    env.DB.prepare('SELECT SUM(c = 1) AS d1, SUM(c = 2) AS d2, SUM(c BETWEEN 3 AND 6) AS d3, SUM(c >= 7) AS d7 FROM (SELECT COUNT(*) AS c FROM visits WHERE day BETWEEN ?1 AND ?2 GROUP BY vid)').bind(from, to),
    /* 7 브라우저 종류: 기간 안에 처음 온 사람을 종류마다 처음 온 수 · 1분 안에 나간 수 · 다른 날 다시 온 수로 */
    env.DB.prepare(`SELECT COALESCE(kind, '') AS k, COUNT(*) AS n, SUM(${QUICK}) AS quick, SUM(days >= 2) AS back FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY k`).bind(fs, te),
    /* 8 세지 않은 로봇 신호 */
    env.DB.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM bots WHERE day BETWEEN ?1 AND ?2').bind(from, to)
  ]);
  const one = i => r[i].results[0] || {};
  const visited = num(one(0).n), newcomers = num(one(1).n), back = num(one(2).n);
  const cohort = num(one(3).n), cohortBack = num(one(3).back), cohortQuick = num(one(3).quick);
  const byKind = {};
  for (const x of r[7].results) byKind[x.k] = { n: num(x.n), quick: num(x.quick), back: num(x.back) };
  const newQuick = Object.keys(byKind).reduce((a, k) => a + byKind[k].quick, 0);
  const botN = num(one(8).n);
  const newBy = {}, visBy = {};
  for (const x of r[4].results) newBy[x.d] = num(x.n);
  for (const x of r[5].results) visBy[x.d] = num(x.n);
  const base = Math.max(0, Math.floor(Number(env.BASE_TOTAL) || 0));
  const trackLabel = dateLabel(dayStart(trackDay));

  /* 학습일을 빠짐없이 적기 전 날짜가 들어가고 오늘까지 오지 않는 기간은 방문한 사람·다시 온 사람이 실제보다 적을 수 있음 */
  const partial = from < trackDay && to < today && to >= firstDay;
  const mk = partial ? '<sup class="mk">*</sup>' : '';
  const rate = cohort ? (Math.round(cohortBack / cohort * 1000) / 10).toFixed(1) + '<small>%</small>' : '—';
  const rateNote = cohort ? `${fmt(cohort)}명 중 ${fmt(cohortBack)}명` + (cohortQuick ? ` · 1분 안에 나간 ${fmt(cohortQuick)}명 뺌` : '')
    : (cohortQuick ? '처음 온 사람이 모두 1분 안에 나갔습니다'
      : (to >= today && newcomers > 0 ? '오늘 처음 온 사람은 내일부터 셉니다' : '이 기간에 처음 온 사람이 없습니다'));

  /* 브라우저 종류 표: 기록 전(종류 빈칸) 줄은 수가 있을 때만 */
  const kindRows = KINDS.filter(([k]) => k || (byKind[''] && byKind[''].n)).map(([k, label]) => {
    const x = byKind[k] || { n: 0, quick: 0, back: 0 };
    return `<tr><td>${label}</td><td>${fmt(x.n)}</td><td>${fmt(x.quick)}</td><td>${fmt(x.back)}</td></tr>`;
  }).join('');
  const kindNotes = [`카카오톡은 카카오톡 안에서 연 화면, 다른 앱은 네이버·인스타그램·밴드 등 앱 안에서 연 화면입니다. 같은 학생도 앱 안에서 열면 휴대폰 브라우저와 따로 셉니다.`,
    `검색 로봇·자동 확인 도구는 ${kindsLabel}부터 접속자로 세지 않습니다. 이 기간에 들어온 로봇 신호는 ${fmt(botN)}회입니다.`];
  if (byKind[''] && byKind[''].n) kindNotes.push(`종류 기록 전은 ${kindsLabel} 전에 처음 온 브라우저입니다. 다시 오면 그때 종류가 적힙니다. 이 가운데에는 로봇도 섞여 있을 수 있습니다.`);

  const rows = [];
  for (let d = to; d >= Math.max(from, firstDay); d--) {
    const nNew = newBy[d] || 0, nVis = Math.max(visBy[d] || 0, nNew), isToday = d === today;
    rows.push(`<tr${isToday ? ' class="today"' : ''}><td>${dayLabel(d)}${isToday ? ' <span class="tag">오늘</span>' : ''}</td><td>${fmt(nNew)}</td>` +
      (d >= trackDay ? `<td>${fmt(nVis - nNew)}</td><td>${fmt(nVis)}</td>` : '<td class="na">—</td><td class="na">—</td>') + '</tr>');
  }
  if (!rows.length) rows.push('<tr><td colspan="4" class="empty">이 기간에는 기록이 없습니다.</td></tr>');
  const tableNotes = [];
  if (Math.max(from, firstDay) < trackDay && to >= firstDay) tableNotes.push(`「다시 온 사람」과 「방문한 사람」은 ${trackLabel}부터 날마다 셉니다. 그 전 날짜는 「—」로 나옵니다.`);
  if (from < firstDay) tableNotes.push(`기록은 ${dateLabel(dayStart(firstDay))}부터 있습니다.`);

  const dist = [{ k: '1일', v: num(one(6).d1) }, { k: '2일', v: num(one(6).d2) }, { k: '3–6일', v: num(one(6).d3) }, { k: '7일 이상', v: num(one(6).d7) }];
  const distTotal = dist.reduce((a, x) => a + x.v, 0);
  const bars = dist.map(x => {
    const p = distTotal ? x.v / distTotal * 100 : 0;
    return `<div class="bar"><span class="bk">${x.k}</span><span class="bt"><i style="width:${p.toFixed(1)}%"></i></span><span class="bv">${fmt(x.v)}명 <em>${pct(p)}</em></span></div>`;
  }).join('');
  const barNote = '이 기간 안에 며칠 왔는지 셉니다.' + (from < trackDay && to >= firstDay ? ` ${trackLabel} 전 날짜는 사람마다 처음 온 날과 마지막으로 온 날만 기록되어 있어 실제보다 적게 나올 수 있습니다.` : '');

  /* 기간 바로가기, 이전·다음 기간 */
  const chips = PRESETS.map(([key, label]) => {
    const pr = presetRange(key, today, firstDay), on = !!pr && pr[0] === from && pr[1] === to;
    return `<a class="chip${on ? ' on' : ''}" href="?range=${key}"${on ? ' aria-current="true"' : ''}>${label}</a>`;
  }).join('');
  const len = to - from + 1;
  const prevR = to - len >= firstDay ? [from - len, to - len] : null;
  const nextR = to < today ? (to + len <= today ? [from + len, to + len] : [today - len + 1, today]) : null;
  const step = (rr, label, sym) => rr
    ? `<a class="step" href="?from=${isoDay(rr[0])}&amp;to=${isoDay(rr[1])}" title="${label}" aria-label="${label}">${sym}</a>`
    : `<span class="step off" aria-hidden="true">${sym}</span>`;
  const sameYear = ymd(from).y === ymd(to).y;
  const periodLabel = from === to ? fullDay(from) : `${fullDay(from)} – ${sameYear ? dayLabel(to) : fullDay(to)}`;

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>SODA Lehrwerk 접속 통계</title>
<style>
:root{color-scheme:light dark;--ink:#1E1E1E;--sub:#666;--faint:#8A8A86;--line:#E0E0DB;--card:#fff;--bg:#FAFAF8;--accent:#384568;--onAccent:#fff;--track:#ECEDF3}
@media (prefers-color-scheme:dark){:root{--ink:#ECEAE4;--sub:#A9B0BA;--faint:#7C8591;--line:#2A313B;--card:#1B2028;--bg:#14181E;--accent:#AEB9DD;--onAccent:#14181E;--track:#232A3D}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased;word-break:keep-all}
main{max-width:760px;margin:0 auto;padding:44px 20px 60px}
.eyebrow{margin:0;font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--sub)}
h1{margin:4px 0 6px;font-size:30px;line-height:1.25;letter-spacing:-.02em}
.meta{margin:0 0 22px;font-size:13.5px;color:var(--sub)}
.panel{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px 16px;margin:0 0 14px}
.period{display:flex;align-items:center;gap:10px}
.plabel{flex:1;min-width:0;text-align:center;font-variant-numeric:tabular-nums}
.plabel strong{font-size:17px;letter-spacing:-.01em}
.plabel span{margin-left:8px;font-size:13px;color:var(--sub);white-space:nowrap}
.step{flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border:1px solid var(--line);border-radius:10px;color:var(--ink);text-decoration:none;font-size:20px;line-height:1}
a.step:hover{border-color:var(--accent);color:var(--accent)}
.step.off{opacity:.28}
.pick{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 10px;margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}
.f{display:flex;flex-direction:column;gap:3px;flex:1 1 140px;min-width:0;font-size:12px;font-weight:600;color:var(--sub)}
.f input{width:100%;font:inherit;font-size:15px;font-weight:500;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:7px 10px}
.f input:focus{outline:2px solid var(--accent);outline-offset:1px}
.sep{padding-bottom:8px;color:var(--sub)}
.pick button{flex:none;font:inherit;font-size:14px;font-weight:700;color:var(--onAccent);background:var(--accent);border:0;border-radius:10px;padding:9px 18px;cursor:pointer}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.chip{padding:5px 11px;border:1px solid var(--line);border-radius:999px;color:var(--ink);text-decoration:none;font-size:13px;font-weight:600;line-height:1.5}
a.chip:hover{border-color:var(--accent)}
.chip.on{background:var(--accent);border-color:var(--accent);color:var(--onAccent)}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.k{font-size:13px;font-weight:600;color:var(--sub)}
.v{margin-top:2px;font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:var(--accent);font-variant-numeric:tabular-nums}
.v small{margin-left:2px;font-size:15px;font-weight:700}
.mk{margin-left:2px;font-size:15px;font-weight:700;color:var(--sub)}
.s{margin-top:4px;font-size:12.5px;color:var(--sub)}
.total{margin:10px 2px 0;font-size:13px;color:var(--sub)}
h2{margin:36px 0 10px;font-size:17px;letter-spacing:-.01em}
.box{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
table{width:100%;border-collapse:collapse;font-size:14.5px;font-variant-numeric:tabular-nums}
th,td{padding:9px 16px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}
th:first-child,td:first-child{text-align:left}
th{font-size:12.5px;font-weight:600;color:var(--sub)}
tr:last-child td{border-bottom:0}
tr.today td{font-weight:700}
td.empty{text-align:center;color:var(--sub);padding:22px 16px}
.tag{display:inline-block;margin-left:4px;padding:0 7px;border-radius:999px;background:var(--track);color:var(--accent);font-size:11.5px;font-weight:700;line-height:1.7;vertical-align:1px}
.na{color:var(--faint)}
.bars{padding:12px 16px}
.bar{display:grid;grid-template-columns:64px 1fr 108px;align-items:center;gap:12px;padding:7px 0;font-size:14px}
.bk{color:var(--sub);font-weight:600}
.bt{height:10px;border-radius:999px;background:var(--track);overflow:hidden}
.bt i{display:block;height:100%;border-radius:999px;background:var(--accent)}
.bv{text-align:right;font-variant-numeric:tabular-nums}
.bv em{font-style:normal;color:var(--sub);font-size:12.5px;margin-left:2px}
.note{margin:8px 2px 0;font-size:12.5px;color:var(--sub)}
.notes{margin:34px 0 0;padding:16px 0 0;border-top:1px solid var(--line);list-style:none;font-size:13px;color:var(--sub)}
.notes li{position:relative;margin:0 0 6px;padding-left:12px}
.notes li::before{content:"";position:absolute;left:0;top:.72em;width:4px;height:4px;border-radius:50%;background:var(--faint)}
@media (max-width:520px){main{padding:32px 16px 48px}h1{font-size:26px}.panel{padding:12px 12px 14px}.pick button{flex:1 1 100%;padding:10px 18px}.plabel strong{font-size:15.5px}.plabel span{display:block;margin:0}.cards{gap:10px}.card{padding:14px}.v{font-size:26px}table{font-size:13.5px}th,td{padding:8px 8px}th{white-space:normal;line-height:1.3;vertical-align:bottom}.tag{margin-left:3px;padding:0 6px}.bar{grid-template-columns:56px 1fr 92px;gap:10px}}
</style>
</head>
<body>
<main>
<p class="eyebrow">SODA LEHRWERK</p>
<h1>접속 통계</h1>
<p class="meta">${timeLabel(now)} 기준 · 기기·브라우저 기준</p>

<section class="panel" aria-label="기간">
  <div class="period">
    ${step(prevR, '이전 기간', '‹')}
    <div class="plabel"><strong>${periodLabel}</strong><span>${fmt(len)}일</span></div>
    ${step(nextR, '다음 기간', '›')}
  </div>
  <form class="pick" method="get" action="/report">
    <label class="f">시작<input type="date" name="from" value="${isoDay(from)}" max="${isoDay(today)}" required></label>
    <span class="sep">–</span>
    <label class="f">끝<input type="date" name="to" value="${isoDay(to)}" max="${isoDay(today)}" required></label>
    <button type="submit">보기</button>
  </form>
  <nav class="chips" aria-label="기간 바로가기">${chips}</nav>
</section>

<section class="cards">
  <div class="card"><div class="k">방문한 사람</div><div class="v">${fmt(visited)}<small>명</small>${mk}</div><div class="s">이 기간에 하루라도 온 사람</div></div>
  <div class="card"><div class="k">처음 온 사람</div><div class="v">${fmt(newcomers)}<small>명</small></div><div class="s">이 기간에 처음 온 사람${newQuick ? ` · 1분 안에 나간 ${fmt(newQuick)}명 포함` : ''}</div></div>
  <div class="card"><div class="k">다시 온 사람</div><div class="v">${fmt(back)}<small>명</small>${mk}</div><div class="s">처음 온 날 뒤에 이 기간 안에 다시 온 사람</div></div>
  <div class="card"><div class="k">재방문율</div><div class="v">${rate}</div><div class="s">${rateNote}</div></div>
</section>
${partial ? `<p class="note">* ${trackLabel} 전에는 사람마다 처음 온 날과 마지막으로 온 날만 기록되어 있어, 그 전 날짜가 들어간 기간은 실제보다 적게 나올 수 있습니다.</p>\n` : ''}<p class="total">전체 누적 접속자 ${fmt(total)}명${base ? ` · 목차에는 이전 기록(${fmt(base)})을 더해 ${fmt(base + total)}명으로 나옵니다` : ''}</p>

<h2>날짜별</h2>
<div class="box"><table>
<thead><tr><th>날짜</th><th>처음 온 사람</th><th>다시 온 사람</th><th>방문한 사람</th></tr></thead>
<tbody>${rows.join('')}</tbody>
</table></div>
${tableNotes.map(t => `<p class="note">${t}</p>`).join('\n')}

<h2>방문 일수</h2>
<div class="box bars">${bars}</div>
<p class="note">${barNote}</p>

<h2>브라우저 종류</h2>
<div class="box"><table>
<thead><tr><th>종류</th><th>처음 온 사람</th><th>1분 안에 나감</th><th>다른 날 다시 옴</th></tr></thead>
<tbody>${kindRows}</tbody>
</table></div>
${kindNotes.map(t => `<p class="note">${t}</p>`).join('\n')}

<ul class="notes">
  <li>하루는 한국 시간 새벽 4시에 바뀝니다. 밤 12시를 넘겨 이어서 공부한 것은 다시 온 것으로 세지 않습니다.</li>
  <li>재방문율은 이 기간에 처음 온 사람 가운데 그 뒤 다른 날 다시 온 사람의 비율입니다. 한 번 와서 1분이 안 되어 나간 브라우저와 오늘 처음 온 사람은 넣지 않습니다. 목차의 재방문율은 기간 「전체」의 값입니다.</li>
  <li>1분 안에 나간 브라우저: 다른 날 오지 않았고, 열자마자 보낸 신호 뒤로 40초 넘게 신호가 없는 브라우저입니다. 잠깐 들른 사람, 앱 안에서 잠깐 연 화면, 로봇이 대부분입니다.</li>
  <li>같은 학생도 휴대폰과 컴퓨터, 다른 브라우저(카카오톡 안에서 연 화면 포함)로 들어오면 따로 셉니다. 브라우저 기록을 지우거나 시크릿 창으로 들어와도 처음 온 사람으로 셉니다.</li>
  <li>아이폰·맥의 Safari는 7일 넘게 들어오지 않으면 처음 온 사람으로 다시 셉니다.</li>
  <li>이름·IP·학습 기록은 저장하지 않습니다. 브라우저마다 만든 무작위 번호와 브라우저 종류(일반 브라우저·카카오톡·다른 앱)만 씁니다.</li>
</ul>
</main>
</body>
</html>`;
}

const WD = ['일', '월', '화', '수', '목', '금', '토'];
function kst(t) { return new Date(t + 9 * 3600000); }
function two(n) { return (n < 10 ? '0' : '') + n; }
function num(v) { return Number(v) || 0; }
function fmt(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function pct(p) { return (Math.round(p * 10) / 10).toFixed(1) + '%'; }
function ymd(d) { const x = new Date(d * DAY_MS); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: WD[x.getUTCDay()] }; }
function isoDay(d) { const x = ymd(d); return `${x.y}-${two(x.m)}-${two(x.d)}`; }
function dayLabel(d) { const x = ymd(d); return `${two(x.m)}.${two(x.d)} (${x.w})`; }
function fullDay(d) { const x = ymd(d); return `${x.y}.${two(x.m)}.${two(x.d)} (${x.w})`; }
function dateLabel(t) { const x = kst(t); return `${x.getUTCFullYear()}.${two(x.getUTCMonth() + 1)}.${two(x.getUTCDate())}`; }
function timeLabel(t) { const x = kst(t); return `${dateLabel(t)} ${two(x.getUTCHours())}:${two(x.getUTCMinutes())}`; }
