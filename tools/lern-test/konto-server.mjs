// konto.test.py 가 부르는 시험 서버: node konto-server.mjs <포트> <SODA-LERNPORTAL 폴더> <학생 파일 폴더> <학생 정보 json>
//   /m/…  회원 서버(tools/members-worker/worker.js)를 시험용 D1으로 돌림
//   /s/…  학습 포탈 저장 서버(SODA-LERNPORTAL/sync-server/soda-sync.js)를 시험용 D1으로 돌림
//   /sp/… 말하기 서버 흉내: /login 과 /portal/seen 만. 답은 /__ctl?sp=ok(계정을 맞춰 줌) · no(받지 않음) · busy(429) · net(끊김)
//   /__log 그동안 받은 요청, /__sql?db=m|s&q=… 시험용 D1 보기
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { makeD1 } from '../members-worker/test/d1.mjs';

const [PORT, PORTAL, DATA, INFO] = process.argv.slice(2), HERE = path.dirname(fileURLToPath(import.meta.url));
const load = async (f) => (await import(pathToFileURL(path.resolve(f)).href)).default;
const info = JSON.parse(fs.readFileSync(INFO, 'utf8')), db = { m: makeD1(), s: makeD1() };
const app = { m: await load(path.join(HERE, '../members-worker/worker.js')), s: await load(path.join(PORTAL, 'sync-server/soda-sync.js')) };
const env = { m: { DB: db.m, SYNC: db.s, MAIL_URL: 'off' }, s: { DB: db.s, PORTAL_DATA: `http://127.0.0.1:${PORT}/data/` } };
const log = [], ctl = { sp: 'ok' };

http.createServer(async (q, a) => {
  const u = new URL(q.url, 'http://x'), parts = []; for await (const c of q) parts.push(c);
  const body = Buffer.concat(parts), send = (st, o, h) => { a.writeHead(st, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', ...h }); a.end(typeof o === 'string' || Buffer.isBuffer(o) ? o : JSON.stringify(o)); };
  if (u.pathname.startsWith('/data/')) { const f = path.join(DATA, path.basename(u.pathname)); return fs.existsSync(f) ? send(200, fs.readFileSync(f)) : send(404, '404'); }
  if (u.pathname === '/__log') return send(200, log.splice(0));
  if (u.pathname === '/__ctl') { ctl.sp = u.searchParams.get('sp') || 'ok'; return send(200, ctl); }
  if (u.pathname === '/__sql') return send(200, db[u.searchParams.get('db')]._db.prepare(u.searchParams.get('q')).all());
  const w = u.pathname.split('/')[1], p = u.pathname.slice(w.length + 1) || '/', rec = { w, m: q.method, p, b: null, st: 0 };
  try { rec.b = JSON.parse(body.toString()); } catch (e) {}
  log.push(rec);
  if (w === 'sp') {
    if (q.method === 'OPTIONS') return send(204, '', { 'Access-Control-Allow-Headers': 'content-type' });
    if (ctl.sp === 'net') return q.socket.destroy();
    const j = rec.b || {}, mine = Object.values(info).find((x) => x.sid === j.sid && x.k === j.k);
    if (p === '/portal/seen') return send(rec.st = mine ? 200 : 403, {});
    if (ctl.sp === 'busy') return send(rec.st = 429, {});
    const good = ctl.sp === 'ok' && mine && mine.name === j.id && mine.pw === j.pw;
    return send(rec.st = good ? 200 : 401, good ? { id: j.id, levels: ['A2', 'Goethe-A2'], kapitel: [] } : {});
  }
  if (!app[w]) return send(404, {});
  const H = new Headers(); for (const [k, v] of Object.entries(q.headers)) if (/^(content-type|origin)$/.test(k)) H.set(k, v);
  const r = await app[w].fetch(new Request('https://x' + p + u.search, { method: q.method, headers: H, body: /GET|HEAD/.test(q.method) ? undefined : body }), env[w], { waitUntil() {} });
  const h = {}; r.headers.forEach((v, k) => { h[k] = v; }); rec.st = r.status;
  a.writeHead(r.status, h); a.end(Buffer.from(await r.arrayBuffer()));
}).listen(+PORT, '127.0.0.1', () => console.log('ready'));
