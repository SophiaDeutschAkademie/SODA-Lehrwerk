// 복습 알림 화면 시험(alarm.test.py)이 켜는 시험 서버. 저장소를 /SODA-Lehrwerk/ 로 내주고, /worker/* 는 실제 tools/counter-worker/worker.js 로 처리합니다.
// D1은 메모리 안의 시험용이고, 알림 회사로 가는 요청은 여기서 받아 본문을 풀어 봅니다(실제 알림은 가지 않음).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { makeD1 } from '../members-worker/test/d1.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'), PORT = +process.argv[2] || 8123;
const W = (await import('../counter-worker/worker.js')).default;
const pushes = []; let dev = null; let status = 201;
const env = { DB: makeD1(), PUSH_FETCH: async (url, o) => {
  let msg = null;
  try { msg = JSON.parse(decrypt(o.body)); } catch (e) { msg = { error: String(e) }; }
  pushes.push({ url, msg }); return new Response(null, { status });
} };
function decrypt(body) {
  const b = Buffer.from(body), salt = b.subarray(0, 16), idl = b[20], as = b.subarray(21, 21 + idl), ct = b.subarray(21 + idl);
  const e = crypto.createECDH('prime256v1'); e.setPrivateKey(Buffer.from(dev.d, 'base64url'));
  const ikm = Buffer.from(crypto.hkdfSync('sha256', e.computeSecret(as), Buffer.from(dev.auth, 'base64url'), Buffer.concat([Buffer.from('WebPush: info\0'), e.getPublicKey(), as]), 32));
  const cek = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, 'Content-Encoding: aes128gcm\0', 16)), nonce = Buffer.from(crypto.hkdfSync('sha256', ikm, salt, 'Content-Encoding: nonce\0', 12));
  const d = crypto.createDecipheriv('aes-128-gcm', cek, nonce); d.setAuthTag(ct.subarray(ct.length - 16));
  const pt = Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]); return pt.subarray(0, pt.length - 1).toString('utf8');
}
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
let shift = 0; const real = Date.now;
http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'); const chunks = []; for await (const c of q) chunks.push(c); const body = Buffer.concat(chunks);
  const send = (s, h, b) => { r.writeHead(s, { 'Access-Control-Allow-Origin': '*', ...h }); r.end(b); };
  if (u.pathname === '/__/state') return send(200, { 'Content-Type': 'application/json' }, JSON.stringify({ pushes, subs: env.DB._db.prepare("SELECT * FROM sqlite_master WHERE name='push_sub'").get() ? env.DB._db.prepare('SELECT * FROM push_sub').all() : [], due: env.DB._db.prepare("SELECT * FROM sqlite_master WHERE name='push_due'").get() ? env.DB._db.prepare('SELECT * FROM push_due').all() : [], day: env.DB._db.prepare("SELECT * FROM sqlite_master WHERE name='push_day'").get() ? env.DB._db.prepare('SELECT * FROM push_day').all() : [] }));
  if (u.pathname === '/__/dev') { dev = JSON.parse(body); return send(200, {}, 'ok'); }
  if (u.pathname === '/__/status') { status = +body.toString(); return send(200, {}, 'ok'); }
  if (u.pathname === '/__/cron') { shift = +body.toString() - real(); Date.now = () => real() + shift; const n = pushes.length; await W.scheduled({}, env); Date.now = real; return send(200, {}, String(pushes.length - n)); }
  if (u.pathname.startsWith('/worker/')) {
    const res = await W.fetch(new Request('https://soda-counter.windschlaf.workers.dev' + u.pathname.slice(7) + u.search, { method: q.method, body: body.length ? body : undefined, headers: { Origin: 'https://sophiadeutschakademie.github.io', 'User-Agent': q.headers['x-ua'] || 'Mozilla/5.0 (Linux; Android 14) Chrome/131.0.0.0 Mobile Safari/537.36' } }), env);
    return send(res.status, { 'Content-Type': res.headers.get('content-type') || 'text/plain' }, Buffer.from(await res.arrayBuffer()));
  }
  if (!u.pathname.startsWith('/SODA-Lehrwerk/')) return send(404, {}, 'no');
  let f = path.join(ROOT, decodeURIComponent(u.pathname.slice('/SODA-Lehrwerk/'.length)));
  if (!f.startsWith(ROOT)) return send(403, {}, 'no');
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); const b = fs.readFileSync(f); send(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }, b); } catch (e) { send(404, {}, 'nf'); }
}).listen(PORT, '127.0.0.1', () => console.log('ready ' + PORT));
