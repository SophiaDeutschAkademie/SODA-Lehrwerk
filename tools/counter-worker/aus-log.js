/* SODA 발음 채점 — 어떤 회원이 얼마나 썼는지(2026.12.27). aus.js(채점)가 적고, 접속 통계 페이지(worker.js 의 /report)가 「회원별 발음 채점」으로 보여 줍니다.
   설명은 저장소 README 의 「발음 훈련」과 「접속자 카운터」에 있습니다.

   적는 것
     aus_nutz   학습일 · 사람마다 한 줄: 채점한 횟수, 채점한 소리의 길이, 연습 시간. 말한 낱말 · 문장과 점수는 적지 않습니다(선생님 결정)
     aus_name   사람의 아이디. 회원은 회원 서버가 알려 준 아이디, 학습 포탈 학생은 화면이 알려 준 포탈 아이디, 관리자 화면에서 연 선생님 로그인은 teacher
     1년이 지난 줄은 하루에 한 번 지웁니다(logClean). 회원이 탈퇴하면 회원 서버가 그 자리에서 지웁니다(tools/members-worker/worker.js 의 withdraw)

   보는 사람
     접속 통계 페이지는 주소를 알면 누구나 열 수 있습니다. 그래서 아이디는 회원관리 비밀번호를 넣은 기기에서만 보이고, 그 밖에는 사람 수와 횟수만 나옵니다.
     비밀번호는 회원 서버(soda-members 의 /admin/api, op: view)가 확인합니다. 맞으면 30일 쓰는 보기 전용 표시를 받아 쿠키 soda_view 에 둡니다. 이 표시로는 회원관리에 들어갈 수 없습니다 */

const KEEP_DAYS = 366;      /* 남겨 두는 날 수 */
const MAX_P = 200;          /* 한 화면에 보여 줄 사람 */
const SINCE = '2026.12.27';

export const LOG_TABLES = [
  /* who: m회원 번호 · s학생 파일 번호. n 채점한 횟수, ms 채점한 소리의 길이(1000분의 1초, 하나마다 1초 단위로 올림. 화면에는 나오지 않고 한 달 양에 가까워졌을 때 누가 많이 썼는지 볼 때 씀), z 연습 시간(초) */
  'CREATE TABLE IF NOT EXISTS aus_nutz (day INTEGER NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, ms INTEGER NOT NULL DEFAULT 0, z INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, who)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS aus_name (who TEXT PRIMARY KEY, name TEXT NOT NULL, t INTEGER NOT NULL) WITHOUT ROWID'
];

const num = x => { x = Number(x); return Number.isFinite(x) ? x : 0; };

/* ───────── 적기 ───────── */
/* 아이디: 회원은 서버가 확인한 것만 쓰고, 포탈 학생은 화면이 보낸 것(n)을 씀 */
function nameOf(w, f) { return w.name || (w.id[0] === 's' ? String(f.get('n') || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 40) : ''); }
/* 채점 하나 → 적을 문장들. w: aus-wer.js 의 { id, name }, n: 횟수(긴 글을 나눠 보낸 둘째 토막부터는 0), ms: 소리의 길이 */
export function logScore(env, day, now, w, f, n, ms) {
  const name = nameOf(w, f), st = [env.DB.prepare('INSERT INTO aus_nutz (day, who, n, ms) VALUES (CAST(?1 AS INTEGER), ?2, ?3, ?4) ON CONFLICT (day, who) DO UPDATE SET n = aus_nutz.n + excluded.n, ms = aus_nutz.ms + excluded.ms').bind(day, w.id, n, Math.round(ms))];
  if (name) st.push(env.DB.prepare('INSERT INTO aus_name (who, name, t) VALUES (?1, ?2, ?3) ON CONFLICT (who) DO UPDATE SET name = excluded.name, t = excluded.t WHERE aus_name.name <> excluded.name').bind(w.id, name, now));
  return st;
}
/* 새로 늘어난 연습 시간(초)을 그날의 줄에 더함 */
export function logZeit(env, day, id, z) {
  return z > 0 ? [env.DB.prepare('INSERT INTO aus_nutz (day, who, z) VALUES (CAST(?1 AS INTEGER), ?2, ?3) ON CONFLICT (day, who) DO UPDATE SET z = aus_nutz.z + excluded.z').bind(day, id, z)] : [];
}
export async function logClean(env, day) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM aus_nutz WHERE day < CAST(?1 AS INTEGER)').bind(day - KEEP_DAYS),
    env.DB.prepare('DELETE FROM aus_name WHERE who NOT IN (SELECT who FROM aus_nutz)')
  ]);
}

/* ───────── 선생님 확인 ───────── */
const COOKIE = 'soda_view', VIEW = /^v1\.[0-9a-z]{1,12}\.[A-Za-z0-9_-]{43}$/, KEYS = ['range', 'from', 'to', 'trange', 'tfrom', 'tto'];
async function admin(env, b) {
  const r = await env.MEMBERS.fetch('https://soda.internal/admin/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  let j = null;
  try { j = await r.json(); } catch (e) {}
  return { st: r.status, j: j || {} };
}
/* 이 요청이 비밀번호를 넣은 기기에서 왔는지 */
export async function viewer(env, request) {
  const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)').exec(request.headers.get('Cookie') || '');
  if (!m || !VIEW.test(m[1])) return false;
  try { const r = await admin(env, { op: 'viewok', vtok: m[1] }); return r.st === 200 && r.j.ok === true; } catch (e) { return false; }
}
/* 통계 페이지의 비밀번호 칸(POST /report): pw 비밀번호 · out 이 기기에서 가리기, q 보고 있던 기간. 끝나면 보던 기간으로 돌아감 */
export async function viewPost(env, request, url) {
  if ((request.headers.get('Origin') || '') !== url.origin) return new Response('origin', { status: 403 });
  let f;
  try { f = await request.formData(); } catch (e) { return new Response('input', { status: 400 }); }
  const q = new URLSearchParams(), old = new URLSearchParams(String(f.get('q') || '').slice(0, 300));
  for (const k of KEYS) if (old.get(k)) q.set(k, old.get(k));
  let cookie = '';
  if (f.get('out')) cookie = COOKIE + '=; Max-Age=0';
  else {
    let r = { st: 0, j: {} };
    try { r = await admin(env, { op: 'view', pw: String(f.get('pw') || '').slice(0, 200) }); } catch (e) {}
    if (r.st === 200 && r.j.ok && VIEW.test(r.j.vtok)) cookie = COOKIE + '=' + r.j.vtok + '; Max-Age=' + Math.max(60, Math.floor((num(r.j.exp) - Date.now()) / 1000));
    else {
      q.set('x', { 401: 'pw', 429: 'locked', 503: 'noadmin' }[r.st] || 'net');
      if (num(r.j.left) > 0) q.set('left', String(Math.floor(num(r.j.left))));
    }
  }
  const h = { Location: '/report' + (q.toString() ? '?' + q.toString() : '') + '#aus', 'Cache-Control': 'no-store' };
  if (cookie) h['Set-Cookie'] = cookie + '; Path=/report; Secure; HttpOnly; SameSite=Lax';
  return new Response(null, { status: 303, headers: h });
}

/* ───────── 통계 페이지의 「회원별 발음 채점」 ───────── */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => String(Math.round(num(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const zeit = s => { const m = Math.round(num(s) / 60), h = Math.floor(m / 60); return m < 1 ? '1분 미만' : (h ? h + '시간' : '') + (h && m % 60 ? ' ' : '') + (m % 60 ? m % 60 + '분' : ''); };
const MSG = { pw: '비밀번호가 맞지 않습니다.', locked: '여러 번 틀려서 15분 동안 넣을 수 없습니다. 잠시 뒤에 다시 넣어 주세요.', noadmin: '회원관리 비밀번호가 아직 정해지지 않았습니다. Cloudflare 의 soda-members 설정에서 ADMIN_PASSWORD 를 넣어 주세요.', net: '회원 서버가 답하지 않습니다. 잠시 뒤에 다시 눌러 주세요.' };

export const LOG_CSS = `.al{padding:14px 16px}
.al p{margin:0}.al .pick{margin-top:12px;padding-top:12px}
.al .er{margin-top:10px;color:#C44B3A;font-weight:600;font-size:13.5px}
.al .emp{text-align:center;color:var(--sub);padding:8px 0;font-size:14.5px}
.note a{color:inherit;font-weight:600}
@media (prefers-color-scheme:dark){.al .er{color:#F0907F}}
.lk{margin:8px 2px 0;padding:6px 0;font:inherit;font-size:12.5px;color:var(--sub);background:none;border:0;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
`;

/* from · to: 고른 기간(학습일), q: 주소의 ? 뒤, me: 비밀번호를 넣은 기기인지 */
export async function logHtml(env, from, to, q, me) {
  const all = (await env.DB.prepare('SELECT a.who, SUM(a.n) AS n, SUM(a.z) AS z, b.name FROM aus_nutz a LEFT JOIN aus_name b ON b.who = a.who WHERE a.day BETWEEN CAST(?1 AS INTEGER) AND CAST(?2 AS INTEGER) GROUP BY a.who HAVING SUM(a.n) > 0 ORDER BY SUM(a.n) DESC, SUM(a.z) DESC, a.who').bind(from, to).all()).results;
  const head = '<h2 id="aus">회원별 발음 채점</h2>\n', hid = `<input type="hidden" name="q" value="${esc(KEYS.filter(k => q.get(k)).map(k => k + '=' + encodeURIComponent(q.get(k))).join('&'))}">`;
  const out = me ? `\n<form method="post" action="/report">${hid}<button class="lk" type="submit" name="out" value="1">이 기기에서 아이디 가리기</button></form>` : '';
  if (!all.length) return head + `<div class="box al"><p class="emp">이 기간에 발음 채점을 받은 회원이 없습니다.</p></div>\n<p class="note">${SINCE} 저녁부터 적습니다.</p>` + out;
  if (!me) {
    const x = MSG[q.get('x')] ? q.get('x') : '', left = Math.floor(num(q.get('left')));
    return head + `<div class="box al"><p><b>${fmt(all.length)}명</b>이 모두 <b>${fmt(all.reduce((a, o) => a + num(o.n), 0))}번</b> 채점받았습니다.</p>
  <form class="pick" method="post" action="/report">${hid}
    <label class="f">회원관리 비밀번호<input type="password" name="pw" autocomplete="current-password" maxlength="200" required></label>
    <button type="submit">아이디 보기</button>
  </form>${x ? `<p class="er" role="alert">${MSG[x]}${x === 'pw' && left > 0 && left < 6 ? ` ${left}번 더 틀리면 15분 동안 넣을 수 없습니다.` : ''}</p>` : ''}</div>
<p class="note">이 페이지는 주소를 알면 누구나 열 수 있어서, 아이디는 <a href="https://soda-members.windschlaf.workers.dev/admin">회원관리</a> 비밀번호를 넣은 기기에서만 보입니다. 한 번 넣으면 이 기기에서 30일 동안 보입니다.</p>`;
  }
  const rows = all.slice(0, MAX_P).map(o => {
    const t = o.name === 'teacher' && o.who[0] === 's';
    return `<tr><td>${esc(t ? '선생님' : o.name || '이름 기록 전')} <span class="tag">${t ? '관리자 로그인' : o.who[0] === 'm' ? '회원' : '수강생'}</span></td><td>${fmt(o.n)}</td><td>${zeit(o.z)}</td></tr>`;
  }).join('\n');
  return head + `<div class="box"><table class="wide">
<thead><tr><th>아이디</th><th>채점 횟수</th><th>연습 시간</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>
<p class="note">연습 시간은 말하기 화면에 있던 시간입니다(한 사람이 하루 30분까지). ${SINCE} 저녁부터 적고, 1년이 지난 기록은 지웁니다.${all.length > MAX_P ? ` 많이 쓴 ${MAX_P}명까지 나옵니다.` : ''}</p>` + out;
}
