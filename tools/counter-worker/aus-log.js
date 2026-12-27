/* SODA 발음 채점 — 누가 무엇을 얼마나 채점받았는지(2026.12.27). aus.js(채점)가 적고, 접속 통계 페이지(worker.js 의 /report)가 「발음 채점」 칸으로 보여 줍니다.
   설명은 저장소 README 의 「발음 훈련」과 「접속자 카운터」에 있습니다.

   적는 것
     aus_log    학습일 · 사람 · 소리나 글 · 종류 · 말한 글마다 한 줄. 횟수와 소리 길이는 채점할 때(/aus/score), 연습 시간은 화면이 알려 올 때(/aus/score · /aus/zeit),
                점수는 화면이 학습자에게 보여 준 점수를 받아서(/aus/note) 더합니다. 채점 서비스의 점수를 그대로 쓰지 않는 까닭: 모범 발음도 낮게 나오는 자리가 있어
                화면이 그 기준으로 고쳐 보여 줍니다(aussprachetraining/assets/ton.js 의 fair). 학습자가 본 점수와 같아야 하므로 그것을 적습니다
     aus_name   사람의 아이디. 회원은 회원 서버가 알려 준 아이디, 학습 포탈 학생은 화면이 알려 준 포탈 아이디, 관리자 화면에서 연 선생님 로그인은 teacher
     1년이 지난 줄은 하루에 한 번 지웁니다(logClean). 회원이 탈퇴하면 회원 서버가 그 자리에서 지웁니다(tools/members-worker/worker.js 의 withdraw)

   보는 사람
     접속 통계 페이지는 주소를 알면 누구나 열 수 있습니다. 그래서 아이디와 내용은 회원관리 비밀번호를 넣은 기기에서만 보이고, 그 밖에는 사람 수와 횟수만 나옵니다.
     비밀번호는 회원 서버(soda-members 의 /admin/api, op: view)가 확인합니다. 맞으면 30일 쓰는 보기 전용 표시를 받아 쿠키 soda_view 에 둡니다. 이 표시로는 회원관리에 들어갈 수 없습니다 */

import { who } from './aus-wer.js';

const KEEP_DAYS = 366;                  /* 남겨 두는 날 수 */
const MAX_P = 200, MAX_I = 6000, MAX_U = 60;   /* 한 화면에 보여 줄 사람 · 낱말과 문장 전체 · 한 소리(글)의 낱말과 문장 */
const SINCE = '2026.12.27';

export const LOG_TABLES = [
  /* who: m회원 번호 · s학생 파일 번호. u: 소리 · 글의 id(모르면 빈 글자). k: w 낱말 · s 문장 · r 이어서 읽기 · z 연습 시간. i: 말한 낱말 · 문장(r · z 는 빈 글자).
     n 횟수, ms 소리 길이(z 는 연습 시간), c 점수를 받은 수, p 점수의 합, b 가장 높은 점수, l 마지막 점수, t 마지막 때 */
  "CREATE TABLE IF NOT EXISTS aus_log (day INTEGER NOT NULL, who TEXT NOT NULL, u TEXT NOT NULL DEFAULT '', k TEXT NOT NULL, i TEXT NOT NULL DEFAULT '', n INTEGER NOT NULL DEFAULT 0, ms INTEGER NOT NULL DEFAULT 0, c INTEGER NOT NULL DEFAULT 0, p INTEGER NOT NULL DEFAULT 0, b INTEGER NOT NULL DEFAULT 0, l INTEGER NOT NULL DEFAULT 0, t INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, who, u, k, i)) WITHOUT ROWID",
  'CREATE TABLE IF NOT EXISTS aus_name (who TEXT PRIMARY KEY, name TEXT NOT NULL, t INTEGER NOT NULL) WITHOUT ROWID'
];

/* 소리와 글의 이름: aussprachetraining/data/laute.js · texte.js 와 같게(시험이 맞춰 봄) */
const LAUTE = { laenge: '긴 모음과 짧은 모음', ue: 'ü', oe: 'ö', e: '긴 e와 짧은 e', ei: 'ei · ie · eu · au', ich: 'ich의 ch', ach: 'ach의 ch', r: '모음 앞의 r', er: '-er와 모음 뒤의 r', l: 'l과 r', w: 'f · v · w와 b', pf: 'p · pf · f', s: 's · ß · z', sch: 'sch · sp · st', h: 'h와 소리 없는 h', ptk: 'p · t · k와 b · d · g', ng: 'ng와 nk', aus: '낱말 끝의 b · d · g와 -ig', cluster: '이어지는 자음', en: '약한 -e와 -en', akzent: '단어의 강세', bindung: '끊어 읽기', melodie: '문장의 멜로디' };
const TEXTE = {
  a1: ['자기소개', '나의 하루', '시장에서', '우리 가족', '주말', '나의 집'],
  a2: ['이사', '호수로 간 소풍', '병원에 간 날', '생일 파티', '늦은 기차', '새 일자리'],
  b1: ['식탁 위의 휴대폰', '소리 내어 읽기', '동물 보호소의 하루', '적은 돈으로 여행하기', '건강한 습관', '쓰레기 분리하기'],
  b2: ['재택근무', '중고 옷', '잠이 하는 일', '자동차 없는 도심', '실수에서 배우기', '인터넷 뉴스'],
  c1: ['너무 많은 선택', '고요함', '예의라는 것', '사진과 기억', '인공지능과 일', '의심의 가치']
};
export function unitName(id) {
  const p = /^([abc][12])-(\d)$/.exec(id), t = p && TEXTE[p[1]] && TEXTE[p[1]][p[2] - 1];
  return t ? p[1].toUpperCase() + ' ' + t : Object.prototype.hasOwnProperty.call(LAUTE, id) ? LAUTE[id] : '';
}

const num = x => { x = Number(x); return Number.isFinite(x) ? x : 0; };
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ───────── 적기 ───────── */
/* 화면이 함께 보낸 것: u 소리 · 글의 id, m 종류(w · s · r), o 이어서 읽기의 몇 번째 토막(0부터. 긴 글은 나눠 보내므로 첫 토막만 한 번으로 셈).
   보내지 않는 예전 화면은 글을 보고 가림: 띄어쓰기가 없으면 낱말, 문장이 여럿이면 이어서 읽기 */
export function metaOf(f, text) {
  const g = k => String(f.get(k) || ''), u = unitName(g('u')) ? g('u') : '', m = g('m');
  const k = /^[wsr]$/.test(m) ? m : text.indexOf(' ') < 0 ? 'w' : /[.?!] /.test(text) ? 'r' : 's';
  return { u, k, i: k === 'r' ? '' : text.slice(0, 300), n: k === 'r' && num(g('o')) > 0 ? 0 : 1 };
}
/* 아이디: 회원은 서버가 확인한 것만 쓰고, 포탈 학생은 화면이 보낸 것(n)을 씀 */
function nameOf(w, f) { return w.name || (w.id[0] === 's' ? String(f.get('n') || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 40) : ''); }
/* 채점 하나 → 적을 문장들. w: aus-wer.js 의 { id, name }, secs: 소리 길이(초) */
export function logScore(env, day, now, w, f, text, secs) {
  const m = metaOf(f, text), name = nameOf(w, f);
  const st = [env.DB.prepare('INSERT INTO aus_log (day, who, u, k, i, n, ms, t) VALUES (CAST(?1 AS INTEGER), ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT (day, who, u, k, i) DO UPDATE SET n = aus_log.n + excluded.n, ms = aus_log.ms + excluded.ms, t = excluded.t')
    .bind(day, w.id, m.u, m.k, m.i, m.n, Math.round(secs * 1000), now)];
  if (name) st.push(env.DB.prepare('INSERT INTO aus_name (who, name, t) VALUES (?1, ?2, ?3) ON CONFLICT (who) DO UPDATE SET name = excluded.name, t = excluded.t WHERE aus_name.name <> excluded.name').bind(w.id, name, now));
  return st;
}
/* 연습 시간(초)을 그날의 한 줄에 더함 */
export function logZeit(env, day, now, id, z) {
  return z > 0 ? [env.DB.prepare("INSERT INTO aus_log (day, who, k, ms, t) VALUES (CAST(?1 AS INTEGER), ?2, 'z', ?3, ?4) ON CONFLICT (day, who, u, k, i) DO UPDATE SET ms = aus_log.ms + excluded.ms, t = excluded.t").bind(day, id, Math.round(z * 1000), now)] : [];
}
/* POST /aus/note { k 로그인 토큰, u, m, t 말한 낱말 · 문장, s 화면에 나온 점수 } → { ok }
   방금 채점한 줄에 점수를 더합니다. 채점한 적이 없는 줄은 만들지 않고, 채점한 수보다 많이 더하지도 않습니다. 채점한 줄이 아직 적히는 중이면 조금 기다렸다가 다시 봅니다 */
export async function ausNote(env, request, now, day) {
  if (num(request.headers.get('Content-Length')) > 6000) return [413, { ok: false, e: 'input' }];
  let f;
  try { f = await request.formData(); } catch (e) { return [400, { ok: false, e: 'input' }]; }
  const text = String(f.get('t') || '').trim(), s = f.get('s') === null || f.get('s') === '' ? NaN : Math.round(Number(f.get('s'))), m = metaOf(f, text);
  if (!(s >= 0 && s <= 100) || (m.k !== 'r' && !text)) return [400, { ok: false, e: 'input' }];
  const w = await who(env, f.get('k'), now);
  if (!w.id) return [200, { ok: false, e: w.e }];
  for (let k = 0; ; k++) {
    const r = await env.DB.prepare('UPDATE aus_log SET c = c + 1, p = p + ?6, b = MAX(b, ?6), l = ?6, t = ?7 WHERE day = CAST(?1 AS INTEGER) AND who = ?2 AND u = ?3 AND k = ?4 AND i = ?5 AND c < n RETURNING c')
      .bind(day, w.id, m.u, m.k, m.i, s, now).first();
    if (r || k >= 2) return [200, { ok: !!r }];
    await wait(env.AUS_WAITS ? 1 : 500 * (k + 1));
  }
}
export async function logClean(env, day) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM aus_log WHERE day < CAST(?1 AS INTEGER)').bind(day - KEEP_DAYS),
    env.DB.prepare('DELETE FROM aus_name WHERE who NOT IN (SELECT who FROM aus_log)')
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

/* ───────── 통계 페이지의 「발음 채점」 ───────── */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => String(Math.round(num(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const two = n => (n < 10 ? '0' : '') + n;
const at = t => { const x = new Date(num(t) + 9 * 3600000); return `${two(x.getUTCMonth() + 1)}.${two(x.getUTCDate())} ${two(x.getUTCHours())}:${two(x.getUTCMinutes())}`; };
const span = ms => { const s = Math.round(num(ms) / 1000); return s < 60 ? s + '초' : s < 3600 ? Math.floor(s / 60) + '분' + (s % 60 ? ' ' + s % 60 + '초' : '') : Math.floor(s / 3600) + '시간 ' + Math.floor(s % 3600 / 60) + '분'; };
const lv = s => s >= 80 ? 'ok' : s >= 60 ? 'mid' : 'no';      /* 화면(app.js)의 색과 같은 기준 */
const KIND = { w: '낱말', s: '문장', r: '이어서 읽기' };
const MSG = { pw: '비밀번호가 맞지 않습니다.', locked: '여러 번 틀려서 15분 동안 넣을 수 없습니다. 잠시 뒤에 다시 넣어 주세요.', noadmin: '회원관리 비밀번호가 아직 정해지지 않았습니다. Cloudflare 의 soda-members 설정에서 ADMIN_PASSWORD 를 넣어 주세요.', net: '회원 서버가 답하지 않습니다. 잠시 뒤에 다시 눌러 주세요.' };

export const LOG_CSS = `.al{padding:14px 16px}
.note a{color:inherit;font-weight:600}
.al p{margin:0}.al .pick{margin-top:12px;padding-top:12px}
.al .er{margin-top:10px;color:#C44B3A;font-weight:600;font-size:13.5px}
.al .emp{text-align:center;color:var(--sub);padding:8px 0;font-size:14.5px}
.pr{border-bottom:1px solid var(--line)}.pr:last-child{border-bottom:0}
.pr summary{display:grid;grid-template-columns:minmax(0,1fr) auto 14px;gap:2px 10px;align-items:baseline;padding:12px 16px;cursor:pointer;list-style:none}
.pr summary::-webkit-details-marker{display:none}
.pr summary:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.pr summary::after{content:"";grid-column:3;grid-row:1;align-self:center;width:7px;height:7px;border:solid var(--faint);border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px)}
.pr[open] summary::after{transform:rotate(225deg) translate(-2px,-2px)}
.pi{min-width:0;font-size:16px;font-weight:700;overflow-wrap:anywhere}
.pn{font-size:14.5px;font-weight:700;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.ps{grid-column:1/3;font-size:12.5px;line-height:1.5;color:var(--sub)}
.ps em,.un h3 em{font-style:normal;white-space:nowrap}
.pd{padding:0 16px 14px}
.un{padding:10px 0;border-top:1px solid var(--line)}
.un h3{display:flex;flex-wrap:wrap;gap:0 8px;align-items:baseline;margin:0;font-size:14px;font-weight:700}
.un h3 span{font-size:12.5px;font-weight:500;color:var(--sub)}
.un ul{display:flex;flex-wrap:wrap;gap:5px;margin:7px 0 0;padding:0;list-style:none}
.un li{max-width:100%;padding:3px 9px;border-radius:8px;background:var(--track);font-size:13px;line-height:1.5;word-break:normal;overflow-wrap:anywhere}
.un li b,.pn b{font-variant-numeric:tabular-nums}
.un li b{margin-left:5px}.un li i{margin-left:4px;font-style:normal;font-size:12px;color:var(--sub)}
.un li.mo{background:none;color:var(--sub)}
.ok{color:#2D7A56}.mid{color:#A8590B}.no{color:#C44B3A}
@media (prefers-color-scheme:dark){.ok{color:#7CC9A2}.mid{color:#E9A45B}.no,.al .er{color:#F0907F}}
.lk{margin:8px 2px 0;padding:6px 0;font:inherit;font-size:12.5px;color:var(--sub);background:none;border:0;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
`;

/* from · to: 고른 기간(학습일), q: 주소의 ? 뒤, me: 비밀번호를 넣은 기기인지 */
export async function logHtml(env, from, to, q, me) {
  const range = 'WHERE day BETWEEN CAST(?1 AS INTEGER) AND CAST(?2 AS INTEGER)', st = [
    env.DB.prepare('SELECT who, u, k, SUM(n) AS n, SUM(ms) AS ms, SUM(c) AS c, SUM(p) AS p, MAX(t) AS t FROM aus_log ' + range + ' GROUP BY who, u, k').bind(from, to)
  ];
  if (me) st.push(
    /* x: 점수를 받은 줄 가운데 가장 나중 것의 때 * 1000 + 마지막 점수 */
    env.DB.prepare("SELECT who, u, k, i, SUM(n) AS n, MAX(CASE WHEN c > 0 THEN t * 1000 + l END) AS x, MAX(t) AS t FROM aus_log " + range + " AND i <> '' GROUP BY who, u, k, i ORDER BY t DESC LIMIT " + MAX_I).bind(from, to),
    env.DB.prepare('SELECT who, name FROM aus_name')
  );
  const r = await env.DB.batch(st), by = new Map();
  for (const x of r[0].results) {
    let o = by.get(x.who);
    if (!o) by.set(x.who, o = { who: x.who, n: 0, w: 0, s: 0, r: 0, ms: 0, z: 0, c: 0, p: 0, t: 0, u: new Map() });
    if (x.k === 'z') { o.z += num(x.ms); continue; }
    /* 토막을 나눠 보낸 낭독의 첫 토막을 놓쳤어도 한 번으로 */
    const n = Math.max(num(x.n), x.k === 'r' ? 1 : 0);
    o.n += n; o[x.k] += n; o.ms += num(x.ms); o.c += num(x.c); o.p += num(x.p); o.t = Math.max(o.t, num(x.t));
    let v = o.u.get(x.u);
    if (!v) o.u.set(x.u, v = { id: x.u, n: 0, w: 0, s: 0, r: 0, c: 0, p: 0, t: 0, li: [] });
    v.n += n; v[x.k] += n; v.c += num(x.c); v.p += num(x.p); v.t = Math.max(v.t, num(x.t));
  }
  const all = [...by.values()].filter(o => o.n > 0).sort((a, b) => b.t - a.t || (a.who < b.who ? -1 : 1)), sum = all.reduce((a, o) => a + o.n, 0);
  const head = '<h2 id="aus">발음 채점</h2>\n', hid = `<input type="hidden" name="q" value="${esc(KEYS.filter(k => q.get(k)).map(k => k + '=' + encodeURIComponent(q.get(k))).join('&'))}">`;
  const out = me ? `\n<form method="post" action="/report">${hid}<button class="lk" type="submit" name="out" value="1">이 기기에서 아이디 가리기</button></form>` : '';
  if (!all.length) return head + `<div class="box al"><p class="emp">이 기간에 채점받은 사람이 없습니다.</p></div>\n<p class="note">${SINCE} 저녁부터 적습니다. 학습자가 점수를 받으면 바로 여기에 나옵니다.</p>` + out;
  if (!me) {
    const x = MSG[q.get('x')] ? q.get('x') : '', left = Math.floor(num(q.get('left')));
    return head + `<div class="box al"><p><b>${fmt(all.length)}명</b>이 모두 <b>${fmt(sum)}번</b> 채점받았습니다.</p>
  <form class="pick" method="post" action="/report">${hid}
    <label class="f">회원관리 비밀번호<input type="password" name="pw" autocomplete="current-password" maxlength="200" required></label>
    <button type="submit">아이디 보기</button>
  </form>${x ? `<p class="er" role="alert">${MSG[x]}${x === 'pw' && left > 0 && left < 6 ? ` ${left}번 더 틀리면 15분 동안 넣을 수 없습니다.` : ''}</p>` : ''}</div>
<p class="note">이 페이지는 주소를 알면 누구나 열 수 있어서, 누가 무엇을 채점받았는지는 <a href="https://soda-members.windschlaf.workers.dev/admin">회원관리</a> 비밀번호를 넣은 기기에서만 보입니다. 한 번 넣으면 이 기기에서 30일 동안 보입니다.</p>`;
  }
  const names = {};
  for (const x of r[2].results) names[x.who] = x.name;
  for (const x of r[1].results) { const o = by.get(x.who), v = o && o.u.get(x.u); if (v) v.li.push([x.i, num(x.n), x.x === null || x.x === undefined ? null : num(x.x) % 1000, num(x.t), x.k === 's' ? 1 : 0]); }
  const kinds = o => ['w', 's', 'r'].filter(k => o[k]).map(k => `<em>${KIND[k]} ${fmt(o[k])}번</em>`).join(' · ');
  const avg = o => o.c ? Math.round(o.p / o.c) : null, pt = s => s === null ? '' : `<b class="${lv(s)}">${s}</b>`;
  const list = all.slice(0, MAX_P).map(o => {
    const nm = names[o.who], t = nm === 'teacher' && o.who[0] === 's', id = t ? '선생님' : nm || '이름 기록 전', tag = t ? '관리자 로그인' : o.who[0] === 'm' ? '회원' : '수강생';
    const us = [...o.u.values()].sort((a, b) => b.t - a.t).map(v => {
      /* 낱말 다음에 문장. 점수가 낮은 것부터, 점수를 받지 못한 것은 뒤에 */
      const li = v.li.sort((a, b) => a[4] - b[4] || (a[2] === null ? 101 : a[2]) - (b[2] === null ? 101 : b[2]) || b[3] - a[3]), more = li.length - MAX_U;
      return `<div class="un"><h3>${esc(v.id ? unitName(v.id) || v.id : '그 밖')}<span>${kinds(v)}${v.c ? ` · 평균 ${pt(avg(v))}점` : ''}</span></h3>` +
        (li.length ? '<ul>' + li.slice(0, MAX_U).map(x => `<li><span lang="de">${esc(x[0])}</span>${pt(x[2])}${x[1] > 1 ? `<i>${fmt(x[1])}번</i>` : ''}</li>`).join('') + (more > 0 ? `<li class="mo">외 ${fmt(more)}개</li>` : '') + '</ul>' : '') + '</div>';
    }).join('');
    return `<details class="pr"${all.length <= 2 ? ' open' : ''}><summary><span class="pi">${esc(id)} <span class="tag">${tag}</span></span><span class="pn">${fmt(o.n)}번${o.c ? ` · 평균 ${pt(avg(o))}점` : ''}</span>` +
      `<span class="ps">${kinds(o)} · <em>채점한 소리 ${span(o.ms)}</em>${o.z ? ` · <em>연습 시간 ${span(o.z)}</em>` : ''} · <em>마지막 ${at(o.t)}</em></span></summary><div class="pd">${us}</div></details>`;
  }).join('');
  return head + `<p class="meta am"><b>${fmt(all.length)}명</b>이 모두 <b>${fmt(sum)}번</b> 채점받았습니다. 아이디를 누르면 무엇을 말했는지 나옵니다.</p>
<div class="box">${list}</div>
<p class="note">점수는 학습자의 화면에 나온 점수입니다. 낱말과 문장 옆의 수는 마지막 점수이고, 낮은 것부터 나옵니다. 연습 시간은 말하기 화면에 있던 시간입니다. ${SINCE}부터 적고, 1년이 지난 기록은 지웁니다.${all.length > MAX_P ? ` 최근에 채점받은 ${MAX_P}명까지 나옵니다.` : ''}</p>` + out;
}
