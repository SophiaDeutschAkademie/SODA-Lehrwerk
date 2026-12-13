/* SODA 접속자 카운터 서버 (Cloudflare Worker, 이름: soda-counter)

   SODA-Lehrwerk 목차 맨 위에 「누적 접속자」와 「지금 공부 중」 인원을 보여 주고,
   선생님용 접속 통계 페이지(/report)에 재방문 학습자를 보여 줍니다.
   각 학습 앱 페이지가 1분마다 보내는 신호(ping)로 접속 중인 사람과 다시 온 사람을 셉니다.

   Cloudflare 설정
   - D1 데이터베이스 soda-counter를 이 Worker에 바인딩합니다. 변수 이름은 DB입니다. 표는 첫 요청 때 자동으로 만들고,
     예전 표에 없는 칸(방문 일수 days)도 그때 더합니다.
   - (선택) 텍스트 변수 BASE_TOTAL에 숫자를 넣으면 누적 접속자에 더해서 보여 줍니다.
     이 카운터를 켜기 전의 접속자 수(예: GoatCounter의 방문자 수)를 이어서 보여 줄 때 씁니다.

   요청
   - POST /ping    본문: 브라우저가 만든 무작위 id(32자리 16진수). 응답은 쓰지 않습니다.
   - GET  /stats   {total, live}  total: 누적 접속자(기기·브라우저 기준), live: 최근 2분 안에 신호를 보낸 사람 수
   - GET  /report  선생님용 접속 통계 페이지: 재방문 학습자, 재방문율, 날짜별 처음 온 사람·다시 온 사람, 방문 일수
   - GET  /        상태 확인 {ok}

   재방문을 세는 법
   - 하루(학습일)는 한국 시간 새벽 4시에 바뀝니다. 밤 12시를 넘겨 이어서 공부한 것은 다시 온 것으로 세지 않습니다.
   - 처음 온 학습일 뒤의 다른 학습일에 첫 신호가 오면, 그날의 「다시 온 사람」(returns 표)에 1을 더하고
     그 브라우저의 방문 일수(days)를 1 늘립니다. 방문 일수가 2일 이상이면 재방문 학습자입니다.

   저장하는 것: 무작위 id, 처음 온 시각, 마지막 신호 시각, 방문 일수, 날짜별 다시 온 사람 수.
   이름·IP·학습 기록은 저장하지 않습니다. */

const ORIGINS = ['https://sophiadeutschakademie.github.io'];
const LIVE_MS = 150 * 1000;   // 마지막 신호가 이 시간 안이면 접속 중
const THROTTLE_MS = 40 * 1000; // 같은 id의 쓰기는 이 간격보다 자주 하지 않음
const DAY_MS = 86400000;
const DAY_SHIFT = 5 * 3600000; // 한국 시간(UTC+9) 새벽 4시에 날이 바뀌게: (시각 + 5시간) ÷ 하루
const REPORT_DAYS = 14;        // 통계 페이지의 날짜별 표에 보여 줄 날 수

const dayOf = t => Math.floor((t + DAY_SHIFT) / DAY_MS);           // 학습일 번호
const dayStart = d => d * DAY_MS - DAY_SHIFT;                     // 그 학습일이 시작되는 시각(새벽 4시)
const DAY_SQL = col => `CAST((${col} + ${DAY_SHIFT}) / ${DAY_MS} AS INTEGER)`;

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
      if (request.method === 'GET' && path === '/report') return html(await report(env));
      if (request.method === 'POST' && path === '/ping') {
        const vid = (await request.text()).trim();
        if (!/^[0-9a-f]{32}$/.test(vid)) return json({ error: 'input' }, 400, cors);
        await ping(env, vid, Date.now());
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
        env.DB.prepare('CREATE TABLE IF NOT EXISTS visitors (vid TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL, days INTEGER NOT NULL DEFAULT 1)'),
        env.DB.prepare('CREATE INDEX IF NOT EXISTS visitors_last ON visitors (last)'),
        env.DB.prepare('CREATE TABLE IF NOT EXISTS returns (day INTEGER PRIMARY KEY, n INTEGER NOT NULL)'),
        env.DB.prepare('CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL)')
      ]);
      /* 2026.12.13 전에 만든 visitors 표에는 방문 일수(days) 칸이 없어 더합니다. 칸이 이미 있으면 오류가 나므로 그냥 넘어갑니다.
         칸을 더할 때, 처음 온 학습일과 마지막 신호의 학습일이 다른 브라우저는 2일로 채웁니다(그 사이에 며칠 더 왔는지는 기록이 없음). */
      let added = false;
      try { await env.DB.prepare('ALTER TABLE visitors ADD COLUMN days INTEGER NOT NULL DEFAULT 1').run(); added = true; } catch (e) { /* 이미 있음 */ }
      if (added) await env.DB.prepare(`UPDATE visitors SET days = 2 WHERE ${DAY_SQL('last')} > ${DAY_SQL('first')}`).run();
      /* 방문 일수와 날짜별 「다시 온 사람」을 세기 시작한 시각. 통계 페이지가 그 전 날짜를 「—」로 보여 줍니다 */
      await env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('returns_since', ?1)").bind(Date.now()).run();
    })().catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}

/* 신호 하나를 적습니다. 두 문장은 한 번에(하나의 트랜잭션으로) 실행되어, 같은 브라우저의 신호가 겹쳐도 하루에 한 번만 셉니다 */
async function ping(env, vid, now) {
  const d = dayOf(now), start = dayStart(d);
  await env.DB.batch([
    /* 전에 온 브라우저가 오늘(학습일) 처음 보낸 신호이면 오늘의 「다시 온 사람」에 1을 더합니다 */
    env.DB.prepare('INSERT INTO returns (day, n) SELECT CAST(?2 AS INTEGER), 1 WHERE EXISTS (SELECT 1 FROM visitors WHERE vid = ?1 AND last < ?3) ON CONFLICT (day) DO UPDATE SET n = n + 1').bind(vid, d, start),
    /* 처음 온 브라우저는 새로 적고, 전에 온 브라우저는 마지막 신호 시각을 고칩니다(40초에 한 번까지).
       오늘 처음 보낸 신호이면 40초가 안 지났어도 고치고 방문 일수를 1 늘립니다 */
    env.DB.prepare('INSERT INTO visitors (vid, first, last, days) VALUES (?1, ?2, ?2, 1) ON CONFLICT (vid) DO UPDATE SET days = visitors.days + (visitors.last < ?3), last = excluded.last WHERE visitors.last < ?4 OR visitors.last < ?3').bind(vid, now, start, now - THROTTLE_MS)
  ]);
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

/* ───── 선생님용 접속 통계 페이지(/report) ───── */

async function report(env) {
  const now = Date.now(), today = dayOf(now), from = today - (REPORT_DAYS - 1);
  const D = DAY_SQL('first');
  const r = await env.DB.batch([
    env.DB.prepare(`SELECT COUNT(*) AS total, SUM(days >= 2) AS back, SUM(${D} < ?1) AS prior, SUM(${D} = ?1) AS newToday,
      SUM(days = 1) AS d1, SUM(days = 2) AS d2, SUM(days BETWEEN 3 AND 6) AS d3, SUM(days >= 7) AS d7, MIN(first) AS since FROM visitors`).bind(today),
    env.DB.prepare(`SELECT ${D} AS d, COUNT(*) AS n FROM visitors WHERE first >= ?1 GROUP BY d`).bind(dayStart(from)),
    env.DB.prepare('SELECT day AS d, n FROM returns WHERE day >= ?1').bind(from),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'returns_since'")
  ]);
  const s = r[0].results[0] || {};
  const num = k => Number(s[k]) || 0;
  const total = num('total'), back = num('back'), prior = num('prior');
  const newBy = {}, backBy = {};
  for (const x of r[1].results) newBy[x.d] = x.n;
  for (const x of r[2].results) backBy[x.d] = x.n;
  const sinceT = s.since == null ? now : Number(s.since);
  const trackT = r[3].results[0] ? Number(r[3].results[0].v) : now;
  const trackDay = dayOf(trackT);
  const base = Math.max(0, Math.floor(Number(env.BASE_TOTAL) || 0));

  const rows = [];
  for (let d = today; d >= Math.max(from, dayOf(sinceT)); d--) {
    const nNew = newBy[d] || 0, known = d >= trackDay, nBack = backBy[d] || 0;
    rows.push(`<tr${d === today ? ' class="today"' : ''}><td>${dayLabel(d)}${d === today ? ' <span class="tag">오늘</span>' : ''}</td><td>${fmt(nNew)}</td>` +
      (known ? `<td>${fmt(nBack)}</td><td>${fmt(nNew + nBack)}</td>` : '<td class="na">—</td><td class="na">—</td>') + '</tr>');
  }
  const dist = [['1일', num('d1')], ['2일', num('d2')], ['3–6일', num('d3')], ['7일 이상', num('d7')]];
  const bars = dist.map(([k, v]) => {
    const p = total ? v / total * 100 : 0;
    return `<div class="bar"><span class="bk">${k}</span><span class="bt"><i style="width:${p.toFixed(1)}%"></i></span><span class="bv">${fmt(v)}명 <em>${pct(p)}</em></span></div>`;
  }).join('');
  const rate = prior ? (Math.round(back / prior * 1000) / 10).toFixed(1) + '<small>%</small>' : '—';
  const backToday = today >= trackDay ? fmt(backBy[today] || 0) : '—';

  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>SODA Lehrwerk 접속 통계</title>
<style>
:root{--ink:#1E1E1E;--sub:#666;--faint:#8A8A86;--line:#E0E0DB;--card:#fff;--bg:#FAFAF8;--accent:#384568;--track:#ECEDF3}
@media (prefers-color-scheme:dark){:root{--ink:#ECEAE4;--sub:#A9B0BA;--faint:#7C8591;--line:#2A313B;--card:#1B2028;--bg:#14181E;--accent:#AEB9DD;--track:#232A3D}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased;word-break:keep-all}
main{max-width:760px;margin:0 auto;padding:44px 20px 60px}
.eyebrow{margin:0;font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--sub)}
h1{margin:4px 0 6px;font-size:30px;line-height:1.25;letter-spacing:-.02em}
.meta{margin:0 0 26px;font-size:13.5px;color:var(--sub)}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.k{font-size:13px;font-weight:600;color:var(--sub)}
.v{margin-top:2px;font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:var(--accent);font-variant-numeric:tabular-nums}
.v small{margin-left:2px;font-size:15px;font-weight:700}
.s{margin-top:4px;font-size:12.5px;color:var(--sub)}
h2{margin:36px 0 10px;font-size:17px;letter-spacing:-.01em}
.box{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
table{width:100%;border-collapse:collapse;font-size:14.5px;font-variant-numeric:tabular-nums}
th,td{padding:9px 16px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}
th:first-child,td:first-child{text-align:left}
th{font-size:12.5px;font-weight:600;color:var(--sub)}
tr:last-child td{border-bottom:0}
tr.today td{font-weight:700}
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
@media (max-width:520px){main{padding:32px 16px 48px}h1{font-size:26px}.cards{gap:10px}.card{padding:14px}.v{font-size:26px}table{font-size:13.5px}th,td{padding:8px 8px}th{white-space:normal;line-height:1.3;vertical-align:bottom}.tag{margin-left:3px;padding:0 6px}.bar{grid-template-columns:56px 1fr 92px;gap:10px}}
</style>
</head>
<body>
<main>
<p class="eyebrow">SODA LEHRWERK</p>
<h1>접속 통계</h1>
<p class="meta">${dateLabel(sinceT)}부터 · 기기·브라우저 기준 · ${timeLabel(now)} 기준</p>

<section class="cards">
  <div class="card"><div class="k">재방문 학습자</div><div class="v">${fmt(back)}<small>명</small></div><div class="s">처음 온 날 뒤에 다른 날 다시 온 사람</div></div>
  <div class="card"><div class="k">재방문율</div><div class="v">${rate}</div><div class="s">어제까지 처음 온 ${fmt(prior)}명 중</div></div>
  <div class="card"><div class="k">오늘 다시 온 사람</div><div class="v">${backToday}<small>명</small></div><div class="s">오늘 처음 온 사람 ${fmt(num('newToday'))}명</div></div>
  <div class="card"><div class="k">누적 접속자</div><div class="v">${fmt(total)}<small>명</small></div><div class="s">${base ? `목차에는 이전 기록(${fmt(base)})을 더해 ${fmt(base + total)}명으로 나옵니다` : '목차의 누적 접속자와 같은 수'}</div></div>
</section>

<h2>날짜별</h2>
<div class="box"><table>
<thead><tr><th>날짜</th><th>처음 온 사람</th><th>다시 온 사람</th><th>방문한 사람</th></tr></thead>
<tbody>${rows.join('')}</tbody>
</table></div>
<p class="note">「다시 온 사람」은 ${timeLabel(trackT)}부터 셉니다. 그 전 날짜는 「—」로 나옵니다.</p>

<h2>방문 일수</h2>
<div class="box bars">${bars}</div>
<p class="note">${dateLabel(trackT)} 전에 다시 온 사람은 몇 번 왔든 2일에서 시작합니다.</p>

<ul class="notes">
  <li>하루는 한국 시간 새벽 4시에 바뀝니다. 밤 12시를 넘겨 이어서 공부한 것은 다시 온 것으로 세지 않습니다.</li>
  <li>같은 학생도 휴대폰과 컴퓨터, 다른 브라우저(카카오톡 안에서 연 화면 포함)로 들어오면 따로 셉니다. 브라우저 기록을 지우거나 시크릿 창으로 들어와도 처음 온 사람으로 셉니다.</li>
  <li>아이폰·맥의 Safari는 7일 넘게 들어오지 않으면 처음 온 사람으로 다시 셉니다.</li>
  <li>이름·IP·학습 기록은 저장하지 않습니다. 브라우저마다 만든 무작위 번호만 씁니다.</li>
</ul>
</main>
</body>
</html>`;
}

const WD = ['일', '월', '화', '수', '목', '금', '토'];
function kst(t) { return new Date(t + 9 * 3600000); }
function two(n) { return (n < 10 ? '0' : '') + n; }
function fmt(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function pct(p) { return (Math.round(p * 10) / 10).toFixed(1) + '%'; }
function dayLabel(d) { const x = new Date(d * DAY_MS); return `${two(x.getUTCMonth() + 1)}.${two(x.getUTCDate())} (${WD[x.getUTCDay()]})`; }
function dateLabel(t) { const x = kst(t); return `${x.getUTCFullYear()}.${two(x.getUTCMonth() + 1)}.${two(x.getUTCDate())}`; }
function timeLabel(t) { const x = kst(t); return `${dateLabel(t)} ${two(x.getUTCHours())}:${two(x.getUTCMinutes())}`; }
