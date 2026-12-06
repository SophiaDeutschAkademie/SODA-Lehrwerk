/* SODA 접속자 카운터 서버 (Cloudflare Worker, 이름: soda-counter)

   SODA-Lehrwerk 목차 맨 위에 「누적 접속자」와 「지금 공부 중」 인원을 보여 줍니다.
   각 학습 앱 페이지가 1분마다 보내는 신호(ping)로 접속 중인 사람을 셉니다.

   Cloudflare 설정
   - D1 데이터베이스 soda-counter를 이 Worker에 바인딩합니다. 변수 이름은 DB입니다. 표는 첫 요청 때 자동으로 만듭니다.
   - (선택) 텍스트 변수 BASE_TOTAL에 숫자를 넣으면 누적 접속자에 더해서 보여 줍니다.
     이 카운터를 켜기 전의 접속자 수(예: GoatCounter의 방문자 수)를 이어서 보여 줄 때 씁니다.

   요청
   - POST /ping   본문: 브라우저가 만든 무작위 id(32자리 16진수). 응답은 쓰지 않습니다.
   - GET  /stats  {total, live}  total: 누적 접속자(기기·브라우저 기준), live: 최근 2분 안에 신호를 보낸 사람 수
   - GET  /       상태 확인 {ok}

   저장하는 것: 무작위 id, 처음 온 시각, 마지막 신호 시각. 이름·IP·학습 기록은 저장하지 않습니다. */

const ORIGINS = ['https://sophiadeutschakademie.github.io'];
const LIVE_MS = 150 * 1000;   // 마지막 신호가 이 시간 안이면 접속 중
const THROTTLE_MS = 40 * 1000; // 같은 id의 쓰기는 이 간격보다 자주 하지 않음

let schemaReady = null;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = ORIGINS.indexOf(origin) >= 0;
    const cors = allowed ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {};
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: allowed ? 204 : 403, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    }
    const path = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    try {
      if (request.method === 'GET' && path === '/') return json({ ok: !!env.DB, service: 'soda-counter' }, 200, cors);
      if (!env.DB) return json({ error: 'nodb' }, 500, cors);
      if (origin && !allowed) return json({ error: 'origin' }, 403, cors);
      await schema(env);
      if (request.method === 'GET' && path === '/stats') return json(await stats(env), 200, { ...cors, 'Cache-Control': 'public, max-age=15' });
      if (request.method === 'POST' && path === '/ping') {
        const vid = (await request.text()).trim();
        if (!/^[0-9a-f]{32}$/.test(vid)) return json({ error: 'input' }, 400, cors);
        const now = Date.now();
        await env.DB.prepare(
          'INSERT INTO visitors (vid, first, last) VALUES (?1, ?2, ?2) ON CONFLICT (vid) DO UPDATE SET last = excluded.last WHERE visitors.last < ?3'
        ).bind(vid, now, now - THROTTLE_MS).run();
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

function schema(env) {
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      env.DB.prepare('CREATE TABLE IF NOT EXISTS visitors (vid TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS visitors_last ON visitors (last)')
    ]).catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}

async function stats(env) {
  const now = Date.now();
  const r = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS n FROM visitors'),
    env.DB.prepare('SELECT COUNT(*) AS n FROM visitors WHERE last > ?1').bind(now - LIVE_MS)
  ]);
  const base = Math.max(0, Math.floor(Number(env.BASE_TOTAL) || 0));
  return { total: base + r[0].results[0].n, live: r[1].results[0].n };
}
