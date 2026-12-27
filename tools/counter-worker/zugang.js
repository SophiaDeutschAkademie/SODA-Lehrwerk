/* 접속 통계 페이지(/report)에 들어가는 사람 — 관리자만(2026.12.27 선생님 결정). worker.js 가 불러 씁니다.
   주소를 알아도 관리자 비밀번호를 넣은 브라우저에서만 열립니다. 그 밖에는 비밀번호 칸만 나오고, 통계는 읽지도 보내지도 않습니다.

   비밀번호는 회원관리와 같은 것(soda-members 의 ADMIN_PASSWORD)이고 회원 서버(/admin/api, op: view)가 확인합니다. 틀린 횟수도 회원관리와 함께 셉니다(10번이면 15분 동안 막힘).
   맞으면 30일 쓰는 보기 전용 표시를 받아 쿠키 soda_view 에 둡니다. 스크립트가 읽을 수 없고 이 페이지에만 보내집니다. 이 표시로는 회원관리에 들어갈 수 없고, 비밀번호를 바꾸면 무효가 됩니다 */

const COOKIE = 'soda_view', VIEW = /^v1\.[0-9a-z]{1,12}\.[A-Za-z0-9_-]{43}$/, KEYS = ['range', 'from', 'to', 'trange', 'tfrom', 'tto'];
const MSG = { pw: '비밀번호가 맞지 않습니다.', locked: '여러 번 틀려서 15분 동안 넣을 수 없습니다. 잠시 뒤에 다시 넣어 주세요.', noadmin: '관리자 비밀번호가 아직 정해지지 않았습니다. Cloudflare 의 soda-members 설정에서 ADMIN_PASSWORD 를 넣어 주세요.', net: '비밀번호를 확인하는 회원 서버가 답하지 않습니다. 잠시 뒤에 다시 열어 주세요.' };

const num = x => { x = Number(x); return Number.isFinite(x) ? x : 0; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

async function admin(env, b) {
  const r = await env.MEMBERS.fetch('https://soda.internal/admin/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) });
  let j = null;
  try { j = await r.json(); } catch (e) {}
  return { st: r.status, j: j || {} };
}
/* 들어올 수 있는지: true 예 · false 아니요 · null 회원 서버가 답하지 않음 */
export async function viewer(env, request) {
  const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)').exec(request.headers.get('Cookie') || '');
  try { const r = await admin(env, { op: 'viewok', vtok: m && VIEW.test(m[1]) ? m[1] : '' }); return r.st === 200 ? r.j.ok === true : null; } catch (e) { return null; }
}

/* 보던 기간: 주소의 ? 뒤에서 아는 것만 */
function keep(old) { const q = new URLSearchParams(); for (const k of KEYS) if (old.get(k)) q.set(k, old.get(k)); return q; }
const hid = q => `<input type="hidden" name="q" value="${esc(keep(q).toString())}">`;

/* POST /report: pw 비밀번호 · out 나가기, q 보던 기간. 끝나면 보던 기간으로 돌아감 */
export async function viewPost(env, request, url) {
  const o = request.headers.get('Origin');
  if (o && o !== 'null' && o !== url.origin) return new Response('origin', { status: 403 });      /* 다른 사이트에서 보낸 것 */
  let f;
  try { f = await request.formData(); } catch (e) { return new Response('input', { status: 400 }); }
  const q = keep(new URLSearchParams(String(f.get('q') || '').slice(0, 300)));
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
  const h = { Location: '/report' + (q.toString() ? '?' + q.toString() : ''), 'Cache-Control': 'no-store' };
  if (cookie) h['Set-Cookie'] = cookie + '; Path=/report; Secure; HttpOnly; SameSite=Lax';
  return new Response(null, { status: 303, headers: h });
}

/* 통계 페이지 오른쪽 위의 「나가기」 */
export const outForm = q => `<form method="post" action="/report">${hid(q)}<button type="submit" name="out" value="1">나가기</button></form>`;
/* 비밀번호 화면(worker.js 의 page() 안에 들어감). down: 회원 서버가 답하지 않음 */
export function lockMain(q, down) {
  const x = down ? 'net' : Object.hasOwn(MSG, q.get('x') || '') ? q.get('x') : '', left = Math.floor(num(q.get('left')));
  return `<p class="eyebrow">SODA LEHRWERK</p>
<h1>접속 통계</h1>
<p class="meta">관리자 전용 화면입니다.</p>
<form class="panel lock" method="post" action="/report">${hid(q)}
  <label class="f">관리자 비밀번호<input type="password" name="pw" autocomplete="current-password" maxlength="200" required autofocus></label>
  <button type="submit">들어가기</button>${x ? `
  <p class="er" role="alert">${MSG[x]}${x === 'pw' && left > 0 && left < 6 ? ` ${left}번 더 틀리면 15분 동안 넣을 수 없습니다.` : ''}</p>` : ''}
</form>
<p class="note">회원관리에 들어갈 때 쓰는 비밀번호와 같습니다. 한 번 넣으면 이 브라우저에서 30일 동안 열립니다.</p>`;
}
