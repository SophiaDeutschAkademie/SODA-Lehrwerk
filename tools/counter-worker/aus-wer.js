/* SODA 발음 채점 — 채점을 받을 수 있는 사람인지 확인합니다(aus.js 가 불러 씁니다. 2026.12.27)

   발음 점수는 로그인한 사람만 받습니다. 화면은 로그인 정보에서 꺼낸 토큰 하나를 채점할 때마다 함께 보냅니다(aussprachetraining/assets/wer.js).
     Lehrwerk 회원      회원 로그인 토큰(43자). 회원 서버 soda-members 의 /me 에 물어봅니다
     학습 포탈 학생       저장 토큰(「v1.」로 시작). 학습 저장 서버 soda-sync 가 포탈 로그인을 확인하고 준 것이라, 그 서버의 /kv 에 빈 요청을 보내 봅니다(기록은 바꾸지 않음)
   두 서버에는 인터넷을 거치지 않고 Cloudflare 안에서 묻습니다(wrangler.jsonc 의 services: MEMBERS, PORTAL).
   맞는 토큰은 10분 동안 기억해 두고 다시 묻지 않습니다(그래서 로그아웃한 토큰도 길면 10분 동안 통합니다). 토큰은 어디에도 적지 않습니다.

   돌려주는 것: { id: 'm' + 회원 번호 · 's' + 학생 파일 번호, name: 회원 아이디(포탈 학생은 서버가 이름을 모르므로 빈 글자) } · { e: 'login' } 로그인하지 않았거나 끝남 · { e: 'azure' } 확인하는 서버가 답하지 않음 */

const KEEP = 600000, MAX = 400;
const MEMBER = /^[A-Za-z0-9_-]{43}$/, PORTAL = /^v1\.([0-9a-f]{20})\.[0-9a-z]{1,12}\.[A-Za-z0-9_-]{43}$/;
const known = new Map();      /* 토큰의 해시 → { id, name, till } */

async function hash(s) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(x => x.toString(16).padStart(2, '0')).join(''); }
async function ask(srv, path, body) {
  const r = await srv.fetch('https://soda.internal' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  let j = null;
  try { j = await r.json(); } catch (e) {}
  return { st: r.status, j };
}
export async function who(env, tok, now) {
  tok = String(tok || '');
  const p = PORTAL.exec(tok), m = !p && MEMBER.test(tok);
  if (!p && !m) return { e: 'login' };
  const h = await hash(tok), k = known.get(h);
  if (k && k.till > now) return { id: k.id, name: k.name };
  known.delete(h);
  let id = '', name = '';
  try {
    const r = p ? await ask(env.PORTAL, '/kv', { tok, now, since: 1e15 }) : await ask(env.MEMBERS, '/me', { tok });
    if (r.st === 401) return { e: 'login' };
    if (r.st === 200 && r.j && r.j.ok) id = p ? 's' + p[1] : /^[0-9a-f]{20}$/.test(r.j.uid) ? 'm' + r.j.uid : '';
    if (id && !p) name = String(r.j.login || '').slice(0, 40);
  } catch (e) {}
  if (!id) return { e: 'azure' };
  if (known.size >= MAX) known.delete(known.keys().next().value);
  known.set(h, { id, name, till: now + KEEP });
  return { id, name };
}
/* 점검(/aus/check): 두 서버가 답하는지. 있을 수 없는 토큰을 물어 「로그인하지 않음」이 돌아오면 이어져 있는 것 */
export async function whoCheck(env, now) {
  const [m, p] = await Promise.all([who(env, 'x'.repeat(43), now), who(env, 'v1.' + '0'.repeat(20) + '.zzzzzzzz.' + 'x'.repeat(43), now)]);
  return { member: m.e === 'login', portal: p.e === 'login' };
}
