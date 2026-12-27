/* SODA 발음 채점 · 열쇠 없이 Azure 에 들어가기 — aus.js 가 불러 씁니다. 설명은 README 「발음 훈련」의 「채점을 켜는 방법」.

   Azure 의 열쇠(API key)를 어디에도 적지 않는 방법입니다(Microsoft 의 이름: workload identity federation, Cloudflare 의 이름: oidc_tokens).
     1. Cloudflare 가 「이 요청은 soda-counter Worker 가 보냈다」는 5분짜리 증명서(JWT)에 서명해 줍니다: env.AZURE_ID.getToken(). 바인딩은 wrangler.jsonc 의 oidc_tokens
     2. Microsoft 로그인 서버가 그 증명서를 Cloudflare 의 공개 열쇠로 확인하고 한동안 쓰는 토큰을 줍니다
     3. 그 토큰으로 Speech 자원의 전용 주소(<host>.cognitiveservices.azure.com)에 채점을 맡깁니다
   Azure 쪽 설정: 관리 ID(managed identity) soda-counter. 그 안의 연결(federated credential)에
     발급자 https://oidc.cloudflare.com/accounts/<Cloudflare 계정 ID> · 주체 worker:<Worker ID> · 대상 api://AzureADTokenExchange
   를 적고, Speech 자원에 「Cognitive Services Speech User」 역할을 줍니다. 그 ID 를 지우면 바로 끊깁니다.
   Worker 를 지웠다가 같은 이름으로 다시 만들면 Worker ID 가 바뀌므로 주체도 고쳐야 합니다(이름만 바꾸는 것은 괜찮음).

   연결할 곳은 D1 aus_meta 의 azure 에 적습니다(비밀은 아니지만 공개 저장소에 적지 않으려고): { "tenant", "client", "host", "id" }
     tenant 디렉터리 ID · client 관리 ID 의 클라이언트 ID · host Speech 자원의 전용 이름 · id Speech 자원의 리소스 ID(/subscriptions/…) */

const SCOPE = 'https://cognitiveservices.azure.com/.default';
const GUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const idBound = env => !!(env.AZURE_ID && typeof env.AZURE_ID.getToken === 'function');

/* ───────── 연결할 곳 ─────────  1분 동안 기억. 적혀 있지 않거나 꼴이 이상하면 null */
let place = { at: 0, v: null };
export async function idPlace(env, now, again) {
  if (!idBound(env)) return null;
  if (!again && place.at && now - place.at < 60000 && now >= place.at) return place.v;
  const row = await env.DB.prepare("SELECT v FROM aus_meta WHERE k = 'azure'").first();
  let v = null;
  try { v = row ? JSON.parse(row.v) : null; } catch (e) { v = null; }
  if (v && !(GUID.test(v.tenant) && GUID.test(v.client) && /^[a-z0-9-]{2,64}$/i.test(v.host) && /^\/subscriptions\/[\w./-]{20,300}$/.test(v.id))) v = null;
  place = { at: now, v };
  return v;
}

/* ───────── 토큰 ─────────  { token, why }. 이 서버의 메모리에만 두고, 끝나기 5분 전에(짧은 토큰은 3분의 1이 남았을 때) 새로 받습니다. 동시에 여럿이 청해도 한 번만.
   why: 'sign' Cloudflare 가 증명서를 만들지 못함 · 'net' 연결이 끊김 · 'http…' · 'AADSTS…' Microsoft 의 오류 번호 */
let tok = { client: '', token: '', till: 0 }, wait = null;
export async function idToken(env, p, now, again) {
  if (!again && tok.client === p.client && tok.token && now < tok.till) return { token: tok.token, why: '' };
  if (!wait) wait = ask(env, p, now).finally(() => { wait = null; });
  return wait;
}
async function ask(env, p, now) {
  const a = await once(env, p, now);
  return /^(sign|net|http5)/.test(a.why) ? once(env, p, now) : a;      /* 잠깐 끊긴 것이면 한 번 더 */
}
async function once(env, p, now) {
  let me, r, j = null;
  try { me = await env.AZURE_ID.getToken(); } catch (e) { return { token: '', why: 'sign' }; }
  try {
    r = await (env.AUS_FETCH || fetch)('https://login.microsoftonline.com/' + p.tenant + '/oauth2/v2.0/token', { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: p.client, scope: SCOPE, grant_type: 'client_credentials', client_assertion_type: 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer', client_assertion: me }).toString() });
    j = await r.json();
  } catch (e) { return { token: '', why: r && r.status !== 200 ? 'http' + r.status : 'net' }; }
  if (r.status !== 200 || !j || !j.access_token) return { token: '', why: (/AADSTS\d+/.exec(String((j && j.error_description) || '')) || ['http' + r.status])[0] };
  const s = Number(j.expires_in) > 0 ? Number(j.expires_in) : 3600;
  tok = { client: p.client, token: j.access_token, till: now + (s - Math.min(300, s / 3)) * 1000 };
  return { token: tok.token, why: '' };
}
