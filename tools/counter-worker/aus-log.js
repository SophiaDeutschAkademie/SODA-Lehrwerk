/* SODA 발음 채점 — 어떤 회원이 얼마나 썼는지(2026.12.27), 언제 연습했는지(2026.12.31). aus.js(채점)가 적고, 접속 통계 페이지(worker.js 의 /report)가 「회원별 발음 채점」으로 보여 줍니다.
   설명은 저장소 README 의 「발음 훈련」과 「접속자 카운터」에 있습니다.

   적는 것
     aus_nutz   학습일 · 사람마다 한 줄: 채점한 횟수, 채점한 소리의 길이, 연습 시간. 말한 낱말 · 문장과 점수는 적지 않습니다(선생님 결정)
     aus_name   사람의 아이디. 회원은 회원 서버가 알려 준 아이디, 학습 포탈 학생은 화면이 알려 준 포탈 아이디, 관리자 화면에서 연 선생님 로그인은 teacher
     1년이 지난 줄은 하루에 한 번 지웁니다(logClean). 회원이 탈퇴하면 회원 서버가 그 자리에서 지웁니다(tools/members-worker/worker.js 의 withdraw)

   아이디가 나오지만 통계 페이지 전체가 관리자만 볼 수 있게 잠겨 있습니다(zugang.js) */

const KEEP_DAYS = 366;      /* 남겨 두는 날 수 */
const MAX_P = 200;          /* 회원별 표에 보여 줄 사람 */
const MAX_T = 1000;         /* 날짜별 표에 보여 줄 줄(한 사람이 하루에 한 줄) */
const OPEN_T = 7;           /* 날짜별 표에서 처음부터 펼쳐 둘 날 수. 그 전 날짜는 「더 보기」를 누르면 나옴 */
const MIN_Z = 30;           /* 채점받지 않은 날은 말하기 화면에 이만큼(초) 있었으면 연습한 날로 봄(연습 시간이 「1분」으로 나오는 때부터. 잠깐 열어 본 날은 뺌) */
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

/* ───────── 통계 페이지의 「회원별 발음 채점」 ───────── */
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => String(Math.round(num(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const zeit = s => { const m = Math.round(num(s) / 60), h = Math.floor(m / 60); return m < 1 ? '1분 미만' : (h ? h + '시간' : '') + (h && m % 60 ? ' ' : '') + (m % 60 ? m % 60 + '분' : ''); };

const UEB = `(a.n > 0 OR a.z >= ${MIN_Z})`;      /* 연습한 날인지 */
const COLS = '<colgroup><col><col class="c2"><col class="c3"></colgroup>';
/* 이름 칸: 아이디와 어떤 로그인인지 */
const person = o => { const t = o.name === 'teacher' && o.who[0] === 's'; return `${esc(t ? '선생님' : o.name || '이름 기록 전')} <span class="tag">${t ? '관리자 로그인' : o.who[0] === 'm' ? '회원' : '수강생'}</span>`; };

/* from · to: 고른 기간(학습일), today: 오늘(학습일), dayLabel: 학습일 → 「12.30 (수)」(worker.js 의 것) */
export async function logHtml(env, from, to, today, dayLabel) {
  const DAYS = 'day BETWEEN CAST(?1 AS INTEGER) AND CAST(?2 AS INTEGER)';
  const [all, tag] = (await env.DB.batch([
    /* 회원별: 채점받은 사람마다 횟수와 시간의 합, 연습한 날 수(t)와 마지막 날(l) */
    env.DB.prepare(`SELECT a.who, SUM(a.n) AS n, SUM(a.z) AS z, SUM(${UEB}) AS t, MAX(CASE WHEN ${UEB} THEN a.day END) AS l, b.name FROM aus_nutz a LEFT JOIN aus_name b ON b.who = a.who WHERE a.${DAYS} GROUP BY a.who HAVING SUM(a.n) > 0 ORDER BY SUM(a.n) DESC, SUM(a.z) DESC, a.who`).bind(from, to),
    /* 날짜별: 회원별 표에 나오는 사람이 연습한 날마다 한 줄. 최근 날짜부터, 그날 많이 쓴 사람부터 */
    env.DB.prepare(`SELECT a.day, a.who, a.n, a.z, b.name FROM aus_nutz a LEFT JOIN aus_name b ON b.who = a.who WHERE a.${DAYS} AND ${UEB} AND a.who IN (SELECT who FROM aus_nutz WHERE ${DAYS} GROUP BY who HAVING SUM(n) > 0) ORDER BY a.day DESC, a.n DESC, a.z DESC, a.who LIMIT ${MAX_T + 1}`).bind(from, to)
  ])).map(x => x.results);
  const rows = all.slice(0, MAX_P).map(o => `<tr><td>${person(o)}<small>${fmt(o.t)}일 연습 · 마지막 ${dayLabel(o.l).split(' ')[0]}</small></td><td>${fmt(o.n)}</td><td>${zeit(o.z)}</td></tr>`).join('\n') || '<tr><td colspan="3" class="empty">이 기간에 발음 채점을 받은 회원이 없습니다.</td></tr>';

  /* 날짜마다 묶기. 줄이 MAX_T 를 넘으면 다 나오지 못한 날짜부터 뺌 */
  const cut = tag.length > MAX_T && tag[MAX_T].day < tag[0].day ? tag[MAX_T].day : 0, days = [];
  for (const o of tag) {
    if (o.day <= cut) break;
    if (!days.length || days[days.length - 1].d !== o.day) days.push({ d: o.day, l: [] });
    days[days.length - 1].l.push(o);
  }
  const body = list => list.map(g => `<tbody>
<tr class="d"><th colspan="3" scope="rowgroup">${dayLabel(g.d)}${g.d === today ? ' <span class="tag">오늘</span>' : ''}</th></tr>
${g.l.map(o => `<tr><td>${person(o)}</td><td>${fmt(o.n)}</td><td>${zeit(o.z)}</td></tr>`).join('\n')}
</tbody>`).join('\n');
  const old = days.slice(OPEN_T);
  return `<h2 id="aus">회원별 발음 채점</h2>
<div class="box"><table class="wide aus">${COLS}
<thead><tr><th>아이디</th><th>채점 횟수</th><th>연습 시간</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>
${days.length ? `<h3 id="aus-tag">날짜별 발음 연습</h3>
<div class="box"><table class="wide aus">${COLS}
<thead><tr><th>날짜 · 아이디</th><th>채점 횟수</th><th>연습 시간</th></tr></thead>
${body(days.slice(0, OPEN_T))}
</table>${old.length ? `<details><summary><span class="zu">이전 날짜 ${fmt(old.length)}일 더 보기</span><span class="auf">이전 날짜 접기</span></summary>
<table class="wide aus">${COLS}
${body(old)}
</table></details>` : ''}</div>
` : ''}<p class="note">연습 시간은 말하기 화면에 있던 시간입니다(한 사람이 하루 30분까지). 새벽 4시 전에 한 연습은 전날로 셉니다. ${SINCE} 저녁부터 적고, 1년이 지난 기록은 지웁니다.${all.length > MAX_P ? ` 회원별은 많이 쓴 ${MAX_P}명까지 나옵니다.` : ''}${cut ? ` 날짜별은 ${dayLabel(cut + 1)}부터 나옵니다. 그 전 날짜는 위에서 기간을 좁히면 나옵니다.` : ''}</p>`;
}
