// 학습 앱 답 모으기(/ans) 시험: cd tools/counter-worker/test && node ans.test.mjs ../worker.js   (Node 22.5 이상)
// 시험용 D1은 회원 서버 시험의 것(../../members-worker/test/d1.mjs)을 씁니다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeD1 } from '../../members-worker/test/d1.mjs';

const W = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href)).default;
const env = { DB: makeD1() };
const O = 'https://sophiadeutschakademie.github.io';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';   // 로봇이 아닌 브라우저(2026.12.17부터 User-Agent 없는 신호는 세지 않음)
const req = (m, p, body, origin = O) => W.fetch(new Request('https://soda-counter.example' + p, { method: m, body, headers: origin ? { Origin: origin, 'User-Agent': UA } : { 'User-Agent': UA } }), env);
const post = (o, origin) => req('POST', '/ans', typeof o === 'string' ? o : JSON.stringify(o), origin);
let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };

ok((await post({ a: 'fk', q: 'rwo01', ok: 0, g: 'ich  fahre ' })).status === 200, '틀린 답 적기');
ok((await post({ a: 'fk', q: 'rwo01', ok: 1, g: '무시' })).status === 200, '맞은 답 적기');
let st = await (await req('GET', '/ans/stats?a=fk')).json();
ok(JSON.stringify(st.q.rwo01) === '[2,1]', '푼 수 · 틀린 수 ' + JSON.stringify(st.q));
let g = env.DB._db.prepare("SELECT g, n FROM ans_g WHERE a='fk' AND q='rwo01'").all();
ok(g.length === 1 && g[0].g === 'ich fahre' && g[0].n === 1, '맞은 답의 g는 적지 않고, 빈칸은 다듬음 ' + JSON.stringify(g));
ok((await post({ a: 'xx', q: 'a', ok: 0 })).status === 400, '모르는 앱');
ok((await post({ a: 'fk', q: 'a b', ok: 0 })).status === 400, '문항 열쇠의 글자');
ok((await post({ a: 'fk', q: 'x'.repeat(81), ok: 0 })).status === 400, '문항 열쇠 길이');
ok((await post('{"a":"fk"' + ' '.repeat(1600) + '}')).status === 400, '본문 길이');
ok((await post('not json')).status === 400, 'JSON 아님');
ok((await post({ a: 'fk', q: 'rwo02', ok: 0 }, 'https://evil.example')).status === 403, '다른 사이트에서 보냄');
ok((await post({ a: 'ft', q: 'adj|w|D|m', ok: 0, g: 'em', x: 'en', s: 'mit dem alt___ Mann' }, '')).status === 200, 'Origin 없이(앱 밖) · ft 열쇠');
// 문장 강화(sw): 문항 열쇠는 「기본 문장 번호.문형」, 틀린 답은 문장이라 160자까지(다른 앱은 60자)
const long = 'Ich habe gestern Abend mit meiner Schwester lange telefoniert, weil sie nächste Woche nach Hamburg umzieht und noch viele Fragen zu ihrer neuen Wohnung hatte, aber dann';
ok(long.length > 160 && (await post({ a: 'sw', q: 'dk01.datakk', ok: 0, g: long })).status === 200, 'sw 열쇠 · 긴 틀린 답');
ok((await post({ a: 'fk', q: 'rwo09', ok: 0, g: long })).status === 200, '다른 앱의 긴 틀린 답');
g = env.DB._db.prepare("SELECT a, LENGTH(g) AS l FROM ans_g WHERE (a='sw' AND q='dk01.datakk') OR (a='fk' AND q='rwo09') ORDER BY a").all();
ok(g.length === 2 && g[0].a === 'fk' && g[0].l === 60 && g[1].a === 'sw' && g[1].l === 160, '틀린 답 길이: sw 160자 · 다른 앱 60자 ' + JSON.stringify(g));
st = await (await req('GET', '/ans/stats?a=sw')).json();
ok(JSON.stringify(st.q) === '{"dk01.datakk":[1,1]}', 'sw 통계 ' + JSON.stringify(st.q));
// 서로 다른 틀린 답은 40개까지
for (let i = 0; i < 45; i++) await post({ a: 'sx', q: 'abc123', ok: 0, g: 'w' + i });
for (let i = 0; i < 3; i++) await post({ a: 'sx', q: 'abc123', ok: 0, g: 'w0' });
await post({ a: 'sx', q: 'abc123', ok: 0, g: 'w44' });
g = env.DB._db.prepare("SELECT COUNT(*) AS c, SUM(n) AS s FROM ans_g WHERE a='sx' AND q='abc123'").get();
ok(g.c === 40 && g.s === 43, '40개까지 · 있던 답은 수만 늘림 ' + JSON.stringify(g));
const q = env.DB._db.prepare("SELECT n, w FROM ans_q WHERE a='sx' AND q='abc123'").get();
ok(q.n === 49 && q.w === 49, '문항 수는 모두 셈 ' + JSON.stringify(q));
let top = await (await req('GET', '/ans/top?a=sx&min=1')).json();
ok(top.rows.length === 1 && top.rows[0].g.length === 5 && top.rows[0].g[0][0] === 'w0' && top.rows[0].g[0][1] === 4, '많이 틀린 문항과 자주 나온 답 ' + JSON.stringify(top.rows[0].g));
top = await (await req('GET', '/ans/top?a=ft&min=1&fmt=tsv')).text();
ok(top.split('\n')[1].startsWith('adj|w|D|m\t1\t1\ten\tmit dem alt___ Mann\tem ×1'), 'tsv ' + JSON.stringify(top));
ok((await req('GET', '/ans/top?a=zz')).status === 400, 'top: 모르는 앱');
st = await (await req('GET', '/ans/stats?a=zz')).json();
ok(JSON.stringify(st.q) === '{}', 'stats: 모르는 앱은 빈 값');
// 원래 기능
ok((await req('POST', '/ping', '0123456789abcdef0123456789abcdef')).status === 200, 'ping');
const s2 = await (await req('GET', '/stats')).json();
ok(s2.total === 1 && s2.live === 1, 'stats ' + JSON.stringify(s2));
ok((await req('OPTIONS', '/ans')).status === 204, 'CORS 사전 요청');
console.log('ans 시험 %d개 통과', n);
