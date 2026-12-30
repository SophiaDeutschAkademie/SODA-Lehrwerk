// 발음 채점 서버 시험(녹음 검사 · Azure 로 보내는 것 · 점수 추리기 · 하루와 한 달의 한도): cd tools/counter-worker/test && node aus.test.mjs ../worker.js   (Node 22.5 이상)
// Azure 로 나가는 요청은 env.AUS_FETCH 로 가로채므로 실제 채점은 하지 않습니다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeD1 } from '../../members-worker/test/d1.mjs';

const file = path.resolve(process.argv[2] || '../worker.js');
/* 표를 만들었는지는 모듈마다 한 번만 봅니다. 새 DB 로 시험할 때마다 서버를 새로 불러옵니다 */
let W = null, turn = 0;
const fresh = async () => { W = (await import(pathToFileURL(file).href + '?t=' + (++turn))).default; };
const A = await import(pathToFileURL(path.join(path.dirname(file), 'aus.js')).href);
let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };
const HOST = 'https://soda-counter.windschlaf.workers.dev', SITE = 'https://sophiadeutschakademie.github.io';
const UA = 'Mozilla/5.0 (Linux; Android 15; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36';

function wav(secs, { rate = 16000, ch = 1, bits = 16, fmt = 1, extra = false } = {}) {
  const data = Buffer.alloc(Math.round(secs * rate) * ch * bits / 8, 7), h = Buffer.alloc(36);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(fmt, 20); h.writeUInt16LE(ch, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * ch * bits / 8, 28); h.writeUInt16LE(ch * bits / 8, 32); h.writeUInt16LE(bits, 34);
  const d = Buffer.alloc(8); d.write('data', 0); d.writeUInt32LE(data.length, 4);
  const x = extra ? Buffer.concat([Buffer.from('LIST'), Buffer.from([5, 0, 0, 0]), Buffer.from('abcde\0')]) : Buffer.alloc(0);
  return new Uint8Array(Buffer.concat([h, x, d, data]));
}
/* ── 녹음 검사 ── */
eq(A.wavSecs(wav(1.5)), 1.5, '길이');
eq(A.wavSecs(wav(1.5, { extra: true })), 1.5, '중간에 다른 칸이 있어도(홀수 길이) 읽음');
eq([A.wavSecs(wav(1, { rate: 44100 })), A.wavSecs(wav(1, { ch: 2 })), A.wavSecs(wav(1, { bits: 8 })), A.wavSecs(wav(1, { fmt: 3 })), A.wavSecs(new Uint8Array(10)), A.wavSecs(new Uint8Array(100)), A.wavSecs('x')], [0, 0, 0, 0, 0, 0, 0], '다른 형식은 받지 않음');
{ const w = wav(1); w[w.length - 32000 - 4] = 255; w[w.length - 32000 - 3] = 255; w[w.length - 32000 - 2] = 255; eq(A.wavSecs(w), 1, '머리글의 길이가 실제보다 길면 실제 길이로'); }

/* ── 점수 추리기 ── */
const REST = { RecognitionStatus: 'Success', NBest: [{ Lexical: 'müde', AccuracyScore: 81.4, FluencyScore: 100, CompletenessScore: 100, PronScore: 88.6,
  Words: [{ Word: 'müde', AccuracyScore: 81.4, ErrorType: 'None', Phonemes: [{ Phoneme: '', AccuracyScore: 99.6 }, { AccuracyScore: 44.2 }, { AccuracyScore: 90 }, { AccuracyScore: 91 }] }] }] };
const SDK = { RecognitionStatus: 'Success', NBest: [{ PronunciationAssessment: { AccuracyScore: 70, FluencyScore: 60, CompletenessScore: 50, PronScore: 61 },
  Words: [{ Word: 'Tür', PronunciationAssessment: { AccuracyScore: 70, ErrorType: 'Mispronunciation' }, Phonemes: [{ PronunciationAssessment: { AccuracyScore: 12 } }] }, { Word: 'ist', PronunciationAssessment: { AccuracyScore: 0, ErrorType: 'Omission' } }, { Word: 'äh', PronunciationAssessment: { AccuracyScore: 9, ErrorType: 'Insertion' } }] }] };
eq(A.pick(REST), { s: [81, 100, 100, 89], w: [['müde', 81, '', [100, 44, 90, 91]]] }, 'REST 꼴');
eq(A.pick(SDK), { s: [70, 60, 50, 61], w: [['Tür', 70, 'm', [12]], ['ist', 0, 'o', []], ['äh', 9, 'i', []]] }, 'SDK 꼴');
{ const j = JSON.parse(JSON.stringify(REST)), w = j.NBest[0].Words; Object.assign(w[0], { Offset: 3400000, Duration: 5350000 }); w.push({ Word: 'ja', AccuracyScore: 0, ErrorType: 'Omission', Offset: -1, Duration: 0 });
  eq(A.pick(j).w, [['müde', 81, '', [100, 44, 90, 91], 34, 54], ['ja', 0, 'o', []]], '낱말의 시작과 길이(100분의 1초). 읽지 않은 낱말에는 없음');
  w.length = 0; for (let i = 0; i < 250; i++) w.push({ Word: 'x' + i, AccuracyScore: 90 }); eq(A.pick(j).w.length, 200, '낱말 수의 끝'); }
eq([A.pick(null), A.pick({}), A.pick({ NBest: [] }), A.pick({ NBest: [{ Lexical: 'x' }] })], [null, null, null, null], '점수가 없으면 없음');

/* ── 서버 ── */
const VT = 'v1.zzzzzzz.' + 'V'.repeat(43), OPEN = { headers: { Cookie: 'soda_view=' + VT } };      /* 통계 페이지에 들어간 브라우저(zugang.js) */
async function make(vars = {}) {
  await fresh();
  const env = { DB: makeD1(), AUS_WAITS: [1, 1], ...vars }, log = [];
  env.asked = []; env.gone = new Set();   /* asked: 두 서버에 물어본 것, gone: 끝난 로그인 */
  const srv = (name, answer) => ({ fetch: async (u, o) => { const b = JSON.parse(o.body); env.asked.push([name, String(u), o.method, b]); if (env.down) { if (env.down === 'net') throw new Error('net'); return new Response('<html>', { status: 500 }); }
    return env.gone.has(b.tok) ? new Response('{"error":"token"}', { status: 401 }) : new Response(JSON.stringify(answer(b)), { status: 200 }); } });
  env.gone.add('x'.repeat(43)); env.gone.add('v1.' + '0'.repeat(20) + '.zzzzzzzz.' + 'x'.repeat(43));      /* 점검이 물어보는 있을 수 없는 토큰 */
  if (!('MEMBERS' in env)) env.MEMBERS = srv('MEMBERS', b => b.op === 'viewok' ? { ok: b.vtok === VT } : { ok: true, uid: Buffer.from(b.tok[0]).toString('hex').repeat(10), login: 'x', recs: 0 });
  if (!('PORTAL' in env)) env.PORTAL = srv('PORTAL', () => ({ ok: true, now: 1, rev: 0, more: false, items: [] }));
  env.answers = []; env.knocks = []; env.home = '';   /* home: 열쇠가 통하는 지역 */
  env.AUS_FETCH = async (url, o) => {
    const k = /^https:\/\/([a-z0-9]+)\.api\.cognitive\.microsoft\.com\/sts\/v1\.0\/issueToken$/.exec(String(url));
    if (k) { env.knocks.push([k[1], o.method, o.headers['Ocp-Apim-Subscription-Key']]); if (env.home === 'net') throw new Error('net'); return new Response(k[1] === env.home ? 'token' : '', { status: k[1] === env.home ? 200 : 401 }); }
    log.push({ url: String(url), ...(o || {}) });
    const a = env.answers.length ? env.answers.shift() : { status: 200, j: REST };
    if (a.throw) throw new Error('net');
    return new Response(a.raw !== undefined ? a.raw : JSON.stringify(a.j || {}), { status: a.status });
  };
  return { env, log };
}
const KEY = { AZURE_SPEECH_KEY: 'geheim123', AZURE_SPEECH_REGION: 'Korea Central' };
/* 로그인 토큰(aus-wer.js): 회원 서버와 학습 저장 서버는 흉내 냄. 토큰의 첫 글자가 회원을 가림 */
const TOK = 'a'.repeat(43), PTOK = 'v1.' + 'c'.repeat(20) + '.mabc12.' + 'S'.repeat(43);
async function get(env, p, h = {}) { const r = await W.fetch(new Request(HOST + p, { headers: h }), env); return { st: r.status, h: r.headers, j: await r.json().catch(() => null) }; }
/* z: 화면이 알리는 연습 시간(초). 답의 z 는 따로 꺼내 두고 j 에서는 뺌 */
async function score(env, { t = 'müde', k = TOK, a = wav(1.2), origin = SITE, ua = UA, ip = '1.2.3.4', raw, z, to = '/aus/score' } = {}) {
  const f = new FormData();
  if (t !== null) f.append('t', t); if (k !== null) f.append('k', k); if (a) f.append('a', new Blob([a], { type: 'audio/wav' }), 'a.wav'); if (z !== undefined) f.append('z', String(z));
  const h = { 'User-Agent': ua, 'CF-Connecting-IP': ip }; if (origin) h.Origin = origin;
  const r = await W.fetch(new Request(HOST + to, { method: 'POST', headers: h, body: raw === undefined ? f : raw }), env), { z: zz, ...j } = await r.json();
  return { st: r.status, h: r.headers, j, z: zz };
}
{
  const { env, log } = await make();
  eq((await get(env, '/aus/state')).j, { on: false }, '열쇠가 없으면 꺼짐');
  eq((await score(env)).j, { ok: false, e: 'off' }, '꺼져 있을 때 채점 요청');
  eq((await get(env, '/aus/check')).j.step, 'key', '점검: 열쇠 없음');
  eq([log.length, env.knocks.length], [0, 0], 'Azure 로 보내지 않음');
}
{ /* 열쇠만 넣었을 때: 통하는 지역을 스스로 찾음 */
  const { env, log } = await make({ AZURE_SPEECH_KEY: ' key-korea\n' });
  env.home = 'koreacentral';
  eq((await get(env, '/aus/state')).j, { on: true }, '한국 지역: 켜짐');
  ok(env.knocks.length === 5 && env.knocks.every(x => x[1] === 'POST' && x[2] === 'key-korea'), '가까운 지역 다섯 곳만 물어봄(열쇠 앞뒤의 빈칸은 뺌)');
  ok((await score(env)).j.ok && log[0].url.startsWith('https://koreacentral.stt.speech.microsoft.com/'), '찾은 지역으로 채점');
  eq(env.knocks.length, 5, '한 번 찾으면 다시 묻지 않음');
  const m = await env.DB.prepare("SELECT v FROM aus_meta WHERE k = 'region'").first();
  ok(/^[0-9a-f]{16}\|koreacentral\|\d+$/.test(m.v) && !m.v.includes('key'), '찾은 지역은 적어 두고, 열쇠는 해시로만');
  /* 다른 열쇠로 바꾸면 다시 찾음 */
  env.AZURE_SPEECH_KEY = 'key-europa'; env.home = 'westeurope';
  eq((await get(env, '/aus/state')).j, { on: true }, '열쇠를 바꾸면 다시 찾음');
  ok((await score(env)).j.ok && log[1].url.startsWith('https://westeurope.stt.speech.microsoft.com/'), '유럽 지역');
  const k = env.knocks.length;
  env.AZURE_SPEECH_KEY = 'key-korea'; env.home = 'koreacentral'; await get(env, '/aus/state');
  env.AZURE_SPEECH_KEY = 'key-europa'; env.home = 'westeurope'; await get(env, '/aus/state');
  ok(env.knocks.length > k, '적어 둔 것은 마지막 열쇠 하나');
  /* 다른 서버(isolate)에서는 적어 둔 것을 읽음: 모듈 안의 기억을 다른 열쇠로 지운 다음 */
  const o = await make({ AZURE_SPEECH_KEY: 'key-ander' }); o.env.home = 'japaneast'; await get(o.env, '/aus/state');
  const k2 = env.knocks.length; eq([(await get(env, '/aus/state')).j.on, env.knocks.length], [true, k2], '적어 둔 지역을 읽음');
}
{ /* 틀린 열쇠 */
  const { env, log } = await make({ AZURE_SPEECH_KEY: 'key-falsch' }), T = Date.now();
  eq((await get(env, '/aus/state')).j, { on: false }, '받아 주는 지역이 없으면 꺼짐');
  const all = env.knocks.length; ok(all >= 30 && new Set(env.knocks.map(x => x[0])).size === all, '모든 지역에 한 번씩');
  eq([(await score(env)).j.e, env.knocks.length, log.length], ['off', all, 0], '5분 안에는 다시 찾지 않음');
  let r = await A.ausCheck(env, T + 30000, 1); eq([r.ok, r.step, env.knocks.length], [false, 'region', all * 2], '점검하면 바로 다시 찾아봄'); ok(/키 1/.test(r.msg) && !JSON.stringify(r).includes('falsch'), '안내');
  eq((await A.ausState(env, T + 60000)).on, false, '아직 5분이 안 됨'); eq(env.knocks.length, all * 2, '다시 찾지 않음');
  env.home = 'eastus'; eq((await A.ausState(env, T + 30000 + 301000)).on, true, '5분 뒤에는 다시 찾음');
  const n2 = await make({ AZURE_SPEECH_KEY: 'key-netz' }); n2.env.home = 'net'; eq((await get(n2.env, '/aus/state')).j, { on: false }, '연결 오류에도 멈추지 않음');
}
{
  const { env, log } = await make(KEY);
  const s = await get(env, '/aus/state', { Origin: SITE });
  eq([s.j, s.h.get('access-control-allow-origin')], [{ on: true }, SITE], '켜짐');
  const r = await score(env, { t: 'müde' });
  eq([r.st, r.j, r.h.get('access-control-allow-origin')], [200, { ok: true, s: [81, 100, 100, 89], w: [['müde', 81, '', [100, 44, 90, 91]]] }, SITE], '채점');
  const q = log[0], pa = JSON.parse(Buffer.from(q.headers['Pronunciation-Assessment'], 'base64').toString('utf8'));
  eq(q.url, 'https://koreacentral.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=de-DE&format=detailed', '지역 이름을 다듬어 주소를 만듦');
  eq([pa.ReferenceText, pa.GradingSystem, pa.Granularity, pa.Dimension, pa.EnableMiscue], ['müde', 'HundredMark', 'Phoneme', 'Comprehensive', 'True'], '읽을 글(움라우트 그대로)과 평가 방법');
  eq([q.method, q.headers['Ocp-Apim-Subscription-Key'], q.body.length], ['POST', 'geheim123', 44 + 38400], '열쇠와 녹음');
  ok(!JSON.stringify(r.j).includes('geheim'), '열쇠는 돌려주지 않음');
  const u = await env.DB.prepare('SELECT * FROM aus_use').first();
  eq([u.n, u.ms, u.err, u.ym], [1, 2000, 0, new Date().toISOString().slice(0, 7)], '이번 달 쓴 양(1초 단위로 올림)');
  const who = (await env.DB.prepare('SELECT * FROM aus_who').all()).results;
  eq(who.find(x => x.who[0] === 's').n, 2, '오늘 말한 길이(초)');
  ok(who.length === 4 && who.every(x => /^[vsiz][0-9a-f]{24}$/.test(x.who)) && !JSON.stringify(who).includes('61616161') && !JSON.stringify(who).includes(TOK) && !JSON.stringify(who).includes('1.2.3.4'), '누구인지와 인터넷 주소는 해시로만');
}
{ /* 받지 않는 요청 */
  const { env, log } = await make(KEY);
  eq([(await score(env, { origin: null })).st, (await score(env, { origin: 'https://evil.example' })).st, (await score(env, { ua: 'curl/8' })).st], [403, 403, 403], '다른 사이트 · 주소 없음 · 로봇');
  for (const t of ['', 'x'.repeat(601), '안녕', '<b>x', '{"a":1}', null, '1234', ' ']) eq((await score(env, { t })).st, 400, '읽을 글: ' + t);
  eq([(await score(env, { a: null })).st, (await score(env, { a: wav(30.5) })).st, (await score(env, { a: wav(1, { rate: 44100 }) })).st, (await score(env, { a: new Uint8Array(600000) })).st, (await score(env, { raw: 'hallo' })).st], [400, 400, 400, 400, 400], '녹음이 없거나 길거나 다른 형식');
  eq((await score(env, { a: wav(0.1) })).j, { ok: false, e: 'silent' }, '너무 짧은 녹음');
  eq(log.length, 0, '모두 Azure 로 보내지 않음');
  eq((await get(env, '/aus/score')).st, 404, 'GET 은 없음');
  ok((await score(env, { t: "Guten Tag, eine Karte nach Dresden, bitte." })).j.ok && (await score(env, { t: 'Gute Nacht und bis nächste Woche!' })).j.ok && (await score(env, { t: 'Du kommst morgen?' })).j.ok, '문장 부호');
  ok((await score(env, { t: 'Seit zwei Wochen arbeite ich in einem kleinen Café. ' + 'Und so geht es weiter. '.repeat(20), a: wav(30) })).j.ok, '한 문단, 30초');
  eq((await score(env, { t: 'Hallo', raw: undefined, a: wav(33) })).st, 400, '30초를 넘으면 받지 않음');
}
{ /* 로그인한 사람만 */
  const { env, log } = await make(KEY), w = await import(pathToFileURL(path.join(path.dirname(file), 'aus-wer.js')).href), NO = { ok: false, e: 'login' };
  const no = [null, '', 'zz', 'a'.repeat(42), 'a'.repeat(44), 'a'.repeat(42) + '!', 'v1.' + 'c'.repeat(19) + '.m.' + 'S'.repeat(43), 'v2.' + 'c'.repeat(20) + '.m.' + 'S'.repeat(43), PTOK + 'x', '{"tok":1}'];
  for (const k of no) eq((await score(env, { k })).j, NO, '토큰이 아니면 채점하지 않음: ' + k);
  eq([env.asked.length, log.length], [0, 0], '모양이 다른 토큰은 서버에 묻지도 않음');
  const a = 'd'.repeat(43), b = 'e'.repeat(43);
  ok((await score(env, { k: a })).j.ok, '회원');
  eq(env.asked, [['MEMBERS', 'https://soda.internal/me', 'POST', { tok: a }]], '회원 서버에 물음');
  ok((await score(env, { k: a })).j.ok && env.asked.length === 1, '10분 동안은 다시 묻지 않음');
  ok((await score(env, { k: PTOK })).j.ok, '학습 포탈 학생');
  eq([env.asked[1][0], env.asked[1][1], env.asked[1][3].tok, env.asked[1][3].items, env.asked[1][3].since > 1e14], ['PORTAL', 'https://soda.internal/kv', PTOK, undefined, true], '학습 저장 서버에 물음(기록은 보내지 않음)');
  eq((await env.DB.prepare("SELECT COUNT(*) AS n FROM aus_who WHERE who LIKE 'v%'").first()).n, 2, '사람마다 따로 셈');
  env.gone.add(b); eq([(await score(env, { k: b })).j, log.length], [NO, 3], '끝난 로그인은 채점하지 않음');
  env.gone.delete(b); ok((await score(env, { k: b })).j.ok, '틀린 답은 기억하지 않음');
  env.gone.add(a); const T = Date.now();
  eq([await w.who(env, a, T + 500000), await w.who(env, a, T + 700000)], [{ id: 'm' + '64'.repeat(10), name: 'x' }, { e: 'login' }], '10분이 지나면 다시 물어봄');
  for (const d of ['net', '500']) { env.down = d; eq((await score(env, { k: 'f'.repeat(43) })).j, { ok: false, e: 'azure' }, '확인하는 서버가 답하지 않으면 채점하지 않음: ' + d); }
  env.down = '';
  eq([await w.who({ ...env, MEMBERS: undefined }, 'g'.repeat(43), T), await w.who({ ...env, PORTAL: undefined }, PTOK.replace('S', 'T'), T)], [{ e: 'azure' }, { e: 'azure' }], '바인딩이 없으면 채점하지 않음');
  eq(await w.who({ MEMBERS: { fetch: async () => new Response('{"ok":true,"uid":"../x"}') } }, 'h'.repeat(43), T), { e: 'azure' }, '이상한 답');
  { let c = 0; const E = { MEMBERS: { fetch: async () => { c++; return new Response(JSON.stringify({ ok: true, uid: 'ab'.repeat(10) })); } } }; for (let i = 0; i < 420; i++) await w.who(E, String(i).padStart(43, 'q'), T); await w.who(E, String(419).padStart(43, 'q'), T); eq(c, 420, '기억하는 수에 끝이 있음'); await w.who(E, String(0).padStart(43, 'q'), T); eq(c, 421, '오래된 것부터 잊음'); }
}
{ /* 기준 재기: aus_pass 에 적어 둔 글만 로그인 없이 */
  const { env, log } = await make(KEY), sc = async (t, v, k = null) => { const f = new FormData(); f.append('t', t); if (v) f.append('v', v); if (k) f.append('k', k); f.append('a', new Blob([wav(1.2)]), 'a.wav');
    return (await W.fetch(new Request(HOST + '/aus/score', { method: 'POST', headers: { 'User-Agent': UA, Origin: SITE, 'CF-Connecting-IP': '1.2.3.4' }, body: f }), env)).json(); };
  eq([(await sc('Guten Tag.', 'f')).e, log.length], ['login', 0], '비어 있으면 로그인 없이는 안 됨');
  await env.DB.prepare("INSERT INTO aus_pass (t, v, n) VALUES ('Guten Tag.', 'f', 2)").run();
  eq([(await sc('Guten Tag.', '')).e, (await sc('Guten Tag.', 'm')).e, (await sc('Guten Tag', 'f')).e, (await sc('Guten Tag.', 'x')).e, log.length], ['login', 'login', 'login', 'login', 0], '글과 목소리가 똑같아야 함');
  env.answers = [{ status: 200, j: { ...REST, NBest: [{ ...REST.NBest[0], Words: [{ ...REST.NBest[0].Words[0], Offset: 3400000, Duration: 5350000 }, { Word: 'ja', AccuracyScore: 0, ErrorType: 'Omission' }] }] } }];
  ok((await sc('Guten Tag.', 'f')).ok, '적어 둔 글은 채점');
  eq(await env.DB.prepare('SELECT n, r FROM aus_pass').first(), { n: 1, r: '81 100 100 89|müde:81::34:54 ja:0:o:0:0' }, '남은 횟수와 결과');
  eq([(await sc('Guten Tag.', 'f')).ok, (await sc('Guten Tag.', 'f')).e, log.length], [true, 'login', 2], '적어 둔 수만큼만');
  eq((await env.DB.prepare('SELECT COUNT(*) AS n FROM aus_who').first()).n, 0, '사람의 하루 한도에는 세지 않음');
  eq((await env.DB.prepare('SELECT n, ms FROM aus_use').first()), { n: 2, ms: 4000 }, '이번 달 양에는 셈');
  ok((await sc('Guten Tag.', 'f', TOK)).ok, '횟수가 다하면 로그인한 사람은 그대로 됨');
}
{ /* Azure 의 여러 답 */
  const { env, log } = await make(KEY);
  env.answers = [{ status: 429 }, { status: 503 }, { status: 200, j: REST }];
  eq([(await score(env)).j.ok, log.length], [true, 3], '붐비면 기다렸다가 다시');
  env.answers = [{ status: 429 }, { status: 429 }, { status: 429 }];
  eq((await score(env)).j, { ok: false, e: 'busy', st: 429 }, '계속 붐빔');
  env.answers = [{ status: 401, raw: '' }];
  eq([(await score(env)).j, log.length], [{ ok: false, e: 'azure', st: 401 }, 7], '열쇠가 틀리면 다시 보내지 않음');
  env.answers = [{ throw: 1 }, { throw: 1 }, { throw: 1 }];
  eq((await score(env)).j, { ok: false, e: 'azure', st: 0 }, '연결 오류');
  env.answers = [{ status: 200, j: { RecognitionStatus: 'InitialSilenceTimeout' } }];
  eq((await score(env)).j, { ok: false, e: 'silent' }, '소리가 없음');
  env.answers = [{ status: 200, j: { RecognitionStatus: 'NoMatch', NBest: REST.NBest } }];
  eq((await score(env)).j, { ok: false, e: 'silent' }, '알아듣지 못함');
  const u = await env.DB.prepare('SELECT n, err FROM aus_use').first();
  eq([u.n, u.err], [3, 3], '채점한 수와 실패한 수');
}
{ /* 한 달의 한도 */
  const { env, log } = await make({ ...KEY, AZURE_SPEECH_HOURS: '0.0017' });   /* 6.12초. 녹음 하나(1.2초)는 2초로 셈 */
  ok((await score(env)).j.ok && (await score(env)).j.ok && (await score(env)).j.ok, '세 번까지(6초)');
  eq([(await score(env)).j, (await get(env, '/aus/state')).j, log.length], [{ ok: false, e: 'full' }, { on: false }, 3], '한 달 양을 다 씀');
  await env.DB.prepare("UPDATE aus_use SET ym = '2020-01'").run();
  ok((await score(env)).j.ok, '다음 달에는 다시');
}
{ /* 하루의 한도 */
  const { env } = await make(KEY);
  await score(env);
  await env.DB.prepare("UPDATE aus_who SET n = 299 WHERE who LIKE 'v%'").run();
  eq([(await score(env)).j.ok, (await score(env)).j], [true, { ok: false, e: 'day' }], '한 사람 300번');
  ok((await score(env, { k: 'b'.repeat(43) })).j.ok, '다른 사람은 됨');
  await env.DB.prepare("UPDATE aus_who SET n = 3000 WHERE who LIKE 'i%'").run();
  eq((await score(env, { k: 'c'.repeat(43) })).j, { ok: false, e: 'day' }, '한 주소 3,000번');
  await env.DB.prepare('UPDATE aus_who SET day = day - 1').run();
  ok((await score(env)).j.ok, '다음 날에는 다시');
  eq((await env.DB.prepare('SELECT COUNT(*) AS n FROM aus_who').first()).n, 4, '지난 날의 줄은 지움');
  await env.DB.prepare("UPDATE aus_who SET n = 571 WHERE who LIKE 's%'").run();
  eq([(await score(env, { a: wav(28.4) })).j.ok, (await score(env)).j, (await score(env, { k: 'e'.repeat(43) })).j.ok], [true, { ok: false, e: 'day' }, true], '한 사람이 하루 소리 10분까지, 다른 사람은 됨');
}
{ /* 하루 연습 시간 30분: 화면이 알린 만큼 사람마다 더함 */
  const { env, log } = await make(KEY), tell = (z, o = {}) => score(env, { a: null, t: null, z, to: '/aus/zeit', ...o });
  eq([(await score(env)).z, (await score(env, { z: 40 })).z, (await score(env, { z: 25 })).z], [[0, 1800], [40, 1800], [65, 1800]], '채점하면서 알린 시간을 더함');
  { const r = await tell(35); eq([r.st, r.j, r.z], [200, { ok: true }, [100, 1800]], '채점 없이도 알림'); }
  eq([(await tell(0)).z, (await tell()).z, (await tell(-50)).z, (await tell('x')).z, (await tell('12.9')).z, (await tell(999999, { k: 'q'.repeat(43) })).z], [[100, 1800], [100, 1800], [100, 1800], [100, 1800], [112, 1800], [3600, 1800]], '묻기만 하거나 이상한 값, 한 번에 한 시간까지');
  eq([(await tell(7, { k: 'b'.repeat(43) })).z, (await tell(7, { k: PTOK })).z, (await tell(0)).z], [[7, 1800], [7, 1800], [112, 1800]], '사람마다 따로');
  eq([(await tell(5, { k: null })).j, (await tell(5, { k: 'kurz' })).j, (await tell(5, { origin: 'https://evil.example' })).st, (await tell(5, { ua: 'curl/8' })).st, (await tell(5, { raw: 'x' })).st], [{ ok: false, e: 'login' }, { ok: false, e: 'login' }, 403, 403, 400], '로그인하지 않은 사람 · 다른 사이트 · 로봇 · 이상한 본문');
  env.down = 'net'; eq([(await tell(5, { k: 'r'.repeat(43) })).j, (await tell(0, { k: 'r'.repeat(43) })).z], [{ ok: false, e: 'azure' }, undefined], '로그인을 확인하지 못하면 더하지 않고 z 도 없음'); env.down = '';
  const at = log.length;
  await tell(1688); eq((await score(env, { z: 200 })).j.ok, true, '30분이 되기 바로 앞에 시작한 낭독은 채점함'); eq(log.length, at + 1, '보냄');
  { const r = await score(env, { z: 41 }); eq([r.j, r.z, log.length], [{ ok: false, e: 'zeit' }, [2041, 1800], at + 1], '그보다 더 오면 채점하지 않음'); }
  ok((await score(env, { k: 'b'.repeat(43) })).j.ok, '다른 사람은 됨');
  env.answers = [{ status: 500 }, { status: 500 }, { status: 500 }]; { const r = await score(env, { k: 'b'.repeat(43), z: 3 }); eq([r.j.e, r.z], ['azure', [10, 1800]], '채점하지 못해도 더한 시간은 알려 줌'); }
  env.answers = [{ status: 200, j: { RecognitionStatus: 'InitialSilenceTimeout' } }]; { const r = await score(env, { k: 'b'.repeat(43), z: 3 }); eq([r.j.e, r.z], ['silent', [13, 1800]], '소리가 없을 때도'); }
  await env.DB.prepare('UPDATE aus_who SET day = day - 1').run();
  eq([(await tell(4)).z, (await score(env, { z: 1 })).j.ok], [[4, 1800], true], '다음 날에는 처음부터');
  eq((await env.DB.prepare("SELECT COUNT(*) AS n FROM aus_who WHERE who LIKE 'z%'").first()).n, 1, '지난 날의 시간은 지움');
}
{ /* 날마다 채점한 양(aus_tag): 한 달 셈(aus_use)과 같은 양 */
  const { env } = await make(KEY), row = q => env.DB.prepare(q).first();
  await score(env); await score(env, { a: wav(2.5) }); env.answers = [{ status: 500 }, { status: 500 }, { status: 500 }]; await score(env);
  eq([{ ...await row('SELECT n, ms FROM aus_tag') }, { ...await row('SELECT n, ms, err FROM aus_use') }], [{ n: 2, ms: 5000 }, { n: 2, ms: 5000, err: 1 }], '두 셈이 같고, 실패한 것은 날마다의 셈에 넣지 않음');
  eq((await row('SELECT day FROM aus_tag')).day, Math.floor((Date.now() + 5 * 3600000) / 86400000), '새벽 4시에 바뀌는 날');
  await env.DB.prepare('UPDATE aus_tag SET day = day - 1').run(); await score(env); eq((await row('SELECT COUNT(*) AS n FROM aus_tag')).n, 2, '날마다 한 줄, 지난 날의 줄은 남김');
}
{ /* 점검 주소. 20초에 한 번만 보내므로 시각을 앞으로 옮겨 가며 봄 */
  const { env, log } = await make(KEY), T = Date.now(), probe = Buffer.from(wav(1));
  const C = async k => A.ausCheck(env, T + k * 60000, 5);
  const bin = env.AUS_FETCH;
  env.AUS_FETCH = async (u, o) => String(u).endsWith('probe.wav') ? (log.push({ url: String(u) }), new Response(probe, { status: 200 })) : bin(u, o);
  await get(env, '/');   /* 표 만들기는 /aus/state 가 */
  await get(env, '/aus/state');
  let r = await C(1);
  eq([r.ok, r.step, r.region, r.score, r.words, r.login], [true, 'done', 'koreacentral', [81, 100, 100, 89], [['müde', 81, '', [100, 44, 90, 91]]], { member: true, portal: true }], '점검 성공');
  eq(JSON.parse(Buffer.from(log[1].headers['Pronunciation-Assessment'], 'base64').toString('utf8')).ReferenceText, 'Guten Abend', '보기 음성의 글');
  eq((await A.ausCheck(env, T + 60000 + 5000, 5)).step, 'wait', '20초 안에는 다시 보내지 않음');
  env.down = 'net'; r = await C(1.5); eq([r.ok, r.step, r.login], [false, 'login', { member: false, portal: false }], '점검: 로그인을 확인하는 서버가 답하지 않음'); ok(/soda-members/.test(r.msg), '어느 서버인지'); env.down = '';
  { const old = env.PORTAL; env.PORTAL = undefined; r = await C(1.9); eq([r.ok, r.login], [false, { member: true, portal: false }], '점검: 학습 저장 서버만 없음'); ok(/soda-sync/.test(r.msg), '어느 서버인지'); env.PORTAL = old; }
  env.answers = [{ status: 401 }]; r = await C(2.3); ok(!r.ok && r.status === 401 && /열쇠/.test(r.msg), '열쇠가 틀림');
  env.answers = [{ status: 403 }]; r = await C(3); ok(!r.ok && /무료 양/.test(r.msg), '양을 다 씀');
  env.answers = [{ status: 429 }, { status: 429 }, { status: 429 }]; r = await C(4); ok(!r.ok && /붐빕/.test(r.msg), '붐빔');
  ok(!JSON.stringify(r).includes('geheim'), '점검에도 열쇠는 나오지 않음');
  env.AUS_FETCH = async () => new Response('', { status: 404 });
  r = await C(5); eq([r.ok, r.step, r.status], [false, 'site', 404], '보기 음성을 읽지 못함');
  await env.DB.prepare("UPDATE aus_who SET n = 60 WHERE who = 'check'").run();
  r = await C(6); eq([r.ok, r.step], [false, 'wait'], '점검은 하루 60번까지'); ok(/내일/.test(r.msg), '내일 다시');
}
{ /* 열쇠 없이 들어가기(aus-id.js): Cloudflare 가 서명한 증명서 → Microsoft 로그인 서버의 토큰 → Speech 자원의 전용 주소. 증명서(AZURE_ID)는 흉내 냄 */
  const G = '11111111-2222-3333-4444-555555555555', C = '66666666-7777-8888-9999-aaaaaaaaaaaa', RID = '/subscriptions/' + G + '/resourceGroups/soda/providers/Microsoft.CognitiveServices/accounts/soda-x';
  const AZ = { tenant: G, client: C, host: 'soda-x', id: RID }, ID = await import(pathToFileURL(path.join(path.dirname(file), 'aus-id.js')).href);
  const put = async (env, v) => { await env.DB.prepare("INSERT INTO aus_meta (k, v) VALUES ('azure', ?1) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(typeof v === 'string' ? v : JSON.stringify(v)).run(); await ID.idPlace(env, Date.now(), true); };
  let signs = 0, sign = async () => 'jwt' + (++signs);
  const { env, log } = await make({ AZURE_ID: { getToken: () => sign() } });
  /* 연결하기 전 */
  eq((await get(env, '/aus/state')).j, { on: false }, '연결하기 전에는 꺼짐');
  /* 이상하게 적힌 것은 쓰지 않음 */
  for (const bad of ['{', '{}', { ...AZ, tenant: 'common' }, { ...AZ, client: '' }, { ...AZ, host: 'evil.example/x' }, { ...AZ, host: 'a.b' }, { ...AZ, id: 'x' }, { ...AZ, id: RID + '#x' }]) { await put(env, bad); eq((await get(env, '/aus/state')).j, { on: false }, '잘못 적힌 연결은 쓰지 않음: ' + JSON.stringify(bad).slice(0, 60)); }
  /* 바인딩이 없으면(옛 설정으로 배포했으면) 꺼짐 */
  await put(env, AZ);
  eq((await get({ ...env, AZURE_ID: undefined }, '/aus/state')).j, { on: false }, '바인딩이 없으면 꺼짐');
  /* 연결 */
  eq((await get(env, '/aus/state')).j, { on: true }, '연결하면 켜짐'); eq(signs, 0, '켜졌는지만 볼 때는 증명서를 만들지 않음');
  const base = env.AUS_FETCH, asks = []; let give = () => ({ status: 200, j: { token_type: 'Bearer', expires_in: 3599, access_token: 'tok' + asks.length } });
  env.AUS_FETCH = async (url, o) => {
    if (!String(url).startsWith('https://login.microsoftonline.com/')) return base(url, o);
    asks.push({ url: String(url), ...o, f: new URLSearchParams(o.body) });
    const a = give(); if (a.throw) throw new Error('net');
    return new Response(a.raw !== undefined ? a.raw : JSON.stringify(a.j), { status: a.status });
  };
  let r = await score(env);
  eq([r.st, r.j.ok, r.j.s], [200, true, [81, 100, 100, 89]], '채점');
  eq([asks.length, asks[0].url, asks[0].method, asks[0].redirect], [1, 'https://login.microsoftonline.com/' + G + '/oauth2/v2.0/token', 'POST', 'manual'], '토큰을 청하는 곳');
  eq([...asks[0].f.entries()], [['client_id', C], ['scope', 'https://cognitiveservices.azure.com/.default'], ['grant_type', 'client_credentials'], ['client_assertion_type', 'urn:ietf:params:oauth:client-assertion-type:jwt-bearer'], ['client_assertion', 'jwt1']], '토큰을 청하는 내용');
  eq([log.length, log[0].url], [1, 'https://soda-x.cognitiveservices.azure.com/stt/speech/recognition/conversation/cognitiveservices/v1?language=de-DE&format=detailed'], '전용 주소로 보냄');
  eq([log[0].headers.Authorization, log[0].headers['Ocp-Apim-Subscription-Key']], ['Bearer aad#' + RID + '#tok1', undefined], '토큰만 보냄');
  ok(/^audio\/wav/.test(log[0].headers['Content-Type']) && JSON.parse(Buffer.from(log[0].headers['Pronunciation-Assessment'], 'base64').toString()).ReferenceText === 'müde', '채점할 글');
  await score(env); eq([asks.length, log.length, signs], [1, 2, 1], '토큰은 다시 씀');
  /* 토큰을 적는 꼴: 앞의 것을 받지 않으면 다른 꼴로, 그리고 기억 */
  env.answers = [{ status: 401 }]; r = await score(env);
  eq([r.j.ok, log[2].headers.Authorization, log[3].headers.Authorization, asks.length], [true, 'Bearer aad#' + RID + '#tok1', 'Bearer tok1', 1], '받지 않으면 다른 꼴로');
  await score(env); eq(log[4].headers.Authorization, 'Bearer tok1', '통한 꼴을 기억');
  /* 토큰이 못 쓰게 되면 새로 받음 */
  env.answers = [{ status: 401 }, { status: 401 }]; r = await score(env);
  eq([r.j.ok, asks.length, log[7].headers.Authorization], [true, 2, 'Bearer tok2'], '못 쓰게 된 토큰은 새로');
  env.answers = [{ status: 401 }, { status: 401 }, { status: 401 }]; r = await score(env);
  eq([r.j.ok, r.j.e, r.j.st, asks.length], [false, 'azure', 401, 3], '끝내 받지 않으면 오류');
  /* 여럿이 같이 청해도 토큰은 한 번만 */
  { const k = asks.length; await Promise.all([1, 2, 3].map(() => ID.idToken(env, AZ, Date.now(), true))); eq(asks.length, k + 1, '같이 청해도 한 번'); }
  /* 끝나기 5분 전부터는 새로. 짧은 토큰은 3분의 1이 남았을 때 */
  { const k = asks.length, t = Date.now(); await ID.idToken(env, AZ, t + 3290000); eq(asks.length, k, '아직 쓸 수 있음'); await ID.idToken(env, AZ, t + 3310000); eq(asks.length, k + 1, '끝나기 전에 새로');
    give = () => ({ status: 200, j: { access_token: 'kurz', expires_in: 300 } }); await ID.idToken(env, AZ, t, true); await ID.idToken(env, AZ, t + 199000); eq(asks.length, k + 2, '짧은 토큰: 아직'); await ID.idToken(env, AZ, t + 201000); eq(asks.length, k + 3, '짧은 토큰: 새로'); }
  /* 다른 관리 ID 로 바꾸면 새로 */
  { const k = asks.length; await ID.idToken(env, { ...AZ, client: G }, Date.now()); eq([asks.length, asks[k].f.get('client_id')], [k + 1, G], 'ID 를 바꾸면 새로'); }
  /* 로그인 서버가 거절 · 끊김, Cloudflare 가 서명하지 못함 */
  give = () => ({ status: 401, j: { error: 'invalid_client', error_description: 'AADSTS700213: No matching federated identity record found for presented assertion subject. Trace ID: abc' } });
  { const k = asks.length; eq([await ID.idToken(env, AZ, Date.now(), true), asks.length - k], [{ token: '', why: 'AADSTS700213' }, 1], '거절한 까닭은 번호만, 다시 묻지 않음'); }
  { let k = 0; give = () => (k++ ? { status: 200, j: { access_token: 'neu', expires_in: 3599 } } : { throw: 1 }); eq(await ID.idToken(env, AZ, Date.now(), true), { token: 'neu', why: '' }, '끊기면 한 번 더'); }
  give = () => ({ status: 503, raw: '<html>' }); { const k = asks.length; eq([await ID.idToken(env, AZ, Date.now(), true), asks.length - k], [{ token: '', why: 'http503' }, 2], '두 번 해도 안 되면 그만'); }
  { const old = sign, k = asks.length; let c = 0; sign = async () => { c++; throw new Error('Internal error (reference: x)'); }; eq([await ID.idToken(env, AZ, Date.now(), true), c, asks.length - k], [{ token: '', why: 'sign' }, 2, 0], '증명서를 만들지 못함'); sign = old; }
  /* 점검 */
  const real = Date.now, T = real() + 9e5; let k = 0; const CK = async e => { Date.now = () => T + (++k) * 30000; try { return (await get(e || env, '/aus/check')).j; } finally { Date.now = real; } };
  const bf = env.AUS_FETCH; env.AUS_FETCH = async (u, o) => (/probe\.wav$/.test(String(u)) ? new Response(wav(1.1)) : bf(u, o));
  give = () => ({ status: 200, j: { access_token: 'gut', expires_in: 3599 } }); await ID.idToken(env, AZ, T, true);
  let c = await CK(); eq([c.ok, c.step, c.host, c.region], [true, 'done', 'soda-x', undefined], '점검: 켜짐');
  ok(!/gut|jwt|aad#|subscriptions/.test(JSON.stringify(c)), '점검에 토큰과 리소스 ID 는 나오지 않음');
  env.answers = [{ status: 401 }, { status: 401 }, { status: 401 }]; c = await CK(); ok(!c.ok && c.step === 'azure' && /Cognitive Services Speech User/.test(c.msg), '점검: 역할이 없음');
  give = () => ({ status: 401, j: { error_description: 'AADSTS70021: x' } }); env.answers = [{ status: 401 }, { status: 401 }]; c = await CK(); ok(!c.ok && c.status === 401, '점검: 새 토큰을 받지 못함');
  await env.DB.prepare("DELETE FROM aus_meta WHERE k = 'azure'").run(); c = await CK(); eq([c.ok, c.step, c.bound], [false, 'key', true], '연결을 지우면 바로 꺼짐');
  c = await CK({ ...env, AZURE_ID: undefined }); eq([c.ok, c.step, c.bound], [false, 'key', false], '점검: 바인딩이 없음');
  await put(env, { ...AZ, client: C.replace('6', '5') }); c = await CK(); ok(!c.ok && c.step === 'token' && /AADSTS70021/.test(c.msg), '점검: 로그인 서버가 거절');
  /* 증명서와 토큰은 어느 주소에서도 나오지 않음 */
  for (const q of ['/aus/state', '/aus/check', '/aus/id', '/report', '/stats']) { const t = await (await W.fetch(new Request(HOST + q, OPEN), env)).text(); ok(!/jwt\d|tok\d|gut|subscriptions\//.test(t), '비밀이 나오지 않음: ' + q); }
  /* 열쇠가 있으면 열쇠로 */
  const two = await make({ ...KEY, AZURE_ID: env.AZURE_ID }); await get(two.env, '/aus/state'); await put(two.env, AZ); await score(two.env);
  ok(/koreacentral\.stt/.test(two.log[0].url) && two.log[0].headers['Ocp-Apim-Subscription-Key'] === 'geheim123' && !two.log[0].headers.Authorization, '둘 다 있으면 열쇠');
}
{ /* 통계 페이지 */
  const { env } = await make(KEY);
  await score(env);
  const h = async e => (await (await W.fetch(new Request(HOST + '/report', OPEN), e)).text());
  let t = await h(env); ok(/이번 달 발음 채점<\/div><div class="v">1<small>번/.test(t) && /한 달 288분까지/.test(t), '통계: 채점한 수와 한 달 양');
  const off = await make(); t = await h(off.env); ok(/이번 달 발음 채점<\/div><div class="v">0<small>번/.test(t) && /Azure 와 연결하면 켜집니다/.test(t), '통계: 꺼져 있을 때 안내');
}
{ /* 어떤 회원이 언제 얼마나 썼는지(aus-log.js) */
  const G = await import(pathToFileURL(path.join(path.dirname(file), 'aus-log.js')).href), { env } = await make(KEY), M1 = 'm' + '61'.repeat(10), S1 = 's' + 'c'.repeat(20);
  const post = async (to, o, { k = TOK, origin = SITE, ctx, a } = {}) => { const f = new FormData(); if (k) f.append('k', k); for (const x in o) f.append(x, String(o[x])); if (a) f.append('a', new Blob([a], { type: 'audio/wav' }), 'a.wav');
    const r = await W.fetch(new Request(HOST + to, { method: 'POST', headers: { 'User-Agent': UA, 'CF-Connecting-IP': '1.2.3.4', ...(origin ? { Origin: origin } : {}) }, body: f }), env, ctx); return { st: r.status, j: await r.json() }; };
  const say = (o, x = {}) => post('/aus/score', { t: 'müde', z: 0, ...o }, { a: wav(1.5), ...x }), all = async q => (await env.DB.prepare(q).all()).results.map(x => Object.values(x));
  const rows = () => all('SELECT who, n, ms, z FROM aus_nutz ORDER BY who'), card = async () => (await all('SELECT n, ms FROM aus_use'))[0];
  /* 회원: 아이디는 회원 서버가 알려 준 것만 */
  ok((await say({ t: 'Tür', n: 'falsch', z: 20 })).j.ok, '채점'); eq(await rows(), [[M1, 1, 2000, 20]], '횟수 · 소리(1초 단위로 올림) · 연습 시간');
  await say({ t: 'Ich bin müde.', z: 5 }); eq(await rows(), [[M1, 2, 4000, 25]], '더함'); eq(await all('SELECT who, name FROM aus_name'), [[M1, 'x']], '회원의 아이디');
  await post('/aus/zeit', { z: 35 }); await post('/aus/zeit', { z: 0 }); eq(await rows(), [[M1, 2, 4000, 60]], '연습 시간만 알림');
  /* 학습 포탈 학생: 화면이 알려 준 아이디. 나눠 보낸 긴 글은 한 번 */
  const T1 = 'Hallo, ich heiße Mina und komme aus Korea.';
  await say({ t: T1, o: 0, n: '  홍길동<b>\n' }, { k: PTOK }); await say({ t: 'Ich wohne in Bonn.', o: 1, n: '홍길동<b>' }, { k: PTOK }); await say({ t: 'Ich lerne Deutsch.', o: 2, n: '홍길동<b>' }, { k: PTOK });
  eq((await rows())[1], [S1, 1, 6000, 0], '나눠 보낸 글은 한 번, 소리는 모두'); eq((await all("SELECT name FROM aus_name WHERE who = '" + S1 + "'"))[0][0], '홍길동<b>', '포탈 아이디(앞뒤 빈칸과 줄바꿈은 뺌)');
  /* 알아듣지 못한 것도 채점한 것. 오류와 기준 재기는 회원의 것이 아님 */
  env.answers = [{ status: 200, j: { RecognitionStatus: 'InitialSilenceTimeout' } }]; eq((await say({ t: 'Öl' })).j.e, 'silent', '알아듣지 못함'); eq((await rows())[0], [M1, 3, 6000, 60], '알아듣지 못한 것도 셈');
  env.answers = [{ status: 400 }]; eq((await say({ t: 'Öl' })).j.e, 'azure', '오류'); eq((await rows())[0], [M1, 3, 6000, 60], '오류는 세지 않음');
  eq(await card(), [4, 12000], '「이번 달 발음 채점」과 회원별 합이 같음'); eq(await all('SELECT n, ms FROM aus_tag'), [[4, 12000]], '날마다의 수도 같음');
  await env.DB.prepare("INSERT INTO aus_pass (t, v, n) VALUES ('Öl', 'f', 1)").run(); ok((await say({ t: 'Öl', v: 'f' }, { k: '' })).j.ok, '기준 재기'); eq([(await rows()).length, (await card())[0]], [2, 5], '기준 재기는 이번 달 수에만');
  /* 말한 글과 점수는 어디에도 적지 않음. 점수를 받던 주소도 없음 */
  { const t = (await all("SELECT name FROM sqlite_master WHERE type = 'table'")).map(x => x[0]), z = []; ok(!t.includes('aus_log'), '예전 표를 만들지 않음'); eq((await all("SELECT name FROM pragma_table_info('aus_nutz')")).map(x => x[0]), ['day', 'who', 'n', 'ms', 'z'], '적는 칸');
    await env.DB.prepare('DELETE FROM aus_pass').run(); for (const x of t) z.push(JSON.stringify(await all('SELECT * FROM "' + x + '"'))); ok(!/Tür|müde|Bonn|Hallo|Deutsch|Öl/.test(z.join('')), '말한 글이 없음'); }
  eq((await post('/aus/note', { u: 'ue', m: 'w', t: 'Tür', s: 48 })).st, 404, '점수를 받지 않음');
  /* 답을 먼저 보내고 적음 */
  { const jobs = [], a = await say({ t: 'schön' }, { ctx: { waitUntil: p => jobs.push(p) } }); eq([a.j.ok, jobs.length], [true, 1], '적는 일은 뒤로 미룸'); await Promise.all(jobs); eq((await rows())[0][1], 4, '적힘'); }

  /* ── 통계 페이지의 표 ── */
  const part = async (q = '?range=all') => { const t = await (await W.fetch(new Request(HOST + '/report' + q, OPEN), env)).text(); return t.slice(t.indexOf('<h2 id="aus">'), t.indexOf('<h2 id="trend">')); }, day = Math.floor((Date.now() + 5 * 36e5) / 864e5);
  await env.DB.prepare('INSERT INTO aus_nutz (day, who, n, ms, z) VALUES (?1, ?2, 0, 0, 900)').bind(day, 'mnur').run();
  const iso = d => new Date(d * 864e5).toISOString().slice(0, 10), lab = d => iso(d).slice(5).replace('-', '.'), wd = d => `${lab(d)} (${'일월화수목금토'[new Date(d * 864e5).getUTCDay()]})`;
  const zeilen = t => [...t.matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map(x => x.slice(1)), TAGE = '<h3 id="aus-tag">날짜별 발음 연습</h3>';
  /* 회원별 표 · 날짜별 표([날짜, 줄들]) */
  const teile = t => { const [m, d = ''] = t.split(TAGE); return [zeilen(m), [...d.matchAll(/<tbody>\n<tr class="d"><th colspan="3" scope="rowgroup">(.*?)<\/th><\/tr>\n([\s\S]*?)\n<\/tbody>/g)].map(x => [x[1], zeilen(x[2])])]; };
  const X = 'x <span class="tag">회원</span>', H = '홍길동&lt;b&gt; <span class="tag">수강생</span>', heute = ' <span class="tag">오늘</span>', wann = (k, d) => `<small>${k}일 연습 · 마지막 ${lab(d)}</small>`;
  let q = await part(); ok(/회원별 발음 채점<\/h2>/.test(q) && !/평균|점수/.test(q), '점수는 나오지 않음');
  eq(teile(q), [[[X + wann(1, day), '4', '1분'], [H + wann(1, day), '1', '1분 미만']], [[wd(day) + heute, [[X, '4', '1분'], [H, '1', '1분 미만']]]]], '아이디 · 연습한 날 · 채점 횟수 · 연습 시간. 많이 쓴 사람부터, 채점받지 않은 사람은 빼고, 글자는 안전하게');
  { q = await part(`?from=${iso(day - 3)}&to=${iso(day - 2)}`); ok(/<td colspan="3" class="empty">이 기간에 발음 채점을 받은 회원이 없습니다/.test(q) && !/홍길동/.test(q) && !q.includes(TAGE), '다른 기간에는 없음. 날짜별 표도 나오지 않음'); }
  /* 언제 연습했는지 */
  { const put = (d, who, n, z) => env.DB.prepare('INSERT INTO aus_nutz (day, who, n, z) VALUES (?1, ?2, ?3, ?4)').bind(day - d, who, n, z).run(), von = (a, b) => part(`?from=${iso(day - a)}&to=${iso(day - b)}`);
    await put(1, M1, 2, 100); await put(1, S1, 5, 61); await put(1, 'mnur', 0, 1200); await put(2, M1, 0, 29); await put(4, M1, 0, 30); await put(4, S1, 1, 1800);
    q = await von(9, 0); let [m, t] = teile(q);
    eq(m, [[H + wann(3, day), '7', '31분'], [X + wann(3, day), '6', '4분']], '연습한 날 수와 마지막 날');
    eq(t, [[wd(day) + heute, [[X, '4', '1분'], [H, '1', '1분 미만']]], [wd(day - 1), [[H, '5', '1분'], [X, '2', '2분']]], [wd(day - 4), [[H, '1', '30분'], [X, '0', '1분']]]], '최근 날짜부터, 그날 많이 쓴 사람부터. 채점받지 않은 날은 30초 넘게 있었을 때만');
    ok(!/mnur|이름 기록 전/.test(q) && !/<details/.test(q), '채점받은 적이 없는 사람은 빼고, 날이 적으면 접지 않음');
    ok(/새벽 4시 전에 한 연습은 전날로 셉니다/.test(q) && !/부터 나옵니다/.test(q), '설명');
    eq(teile(await von(1, 1)), [[[H + wann(1, day - 1), '5', '1분'], [X + wann(1, day - 1), '2', '2분']], [[wd(day - 1), [[H, '5', '1분'], [X, '2', '2분']]]]], '고른 기간만'); eq(teile(await von(4, 2))[0], [[H + wann(1, day - 4), '1', '30분']], '그 기간에 채점받지 않은 사람은 빠짐');
    /* 여드레째부터는 접어 둠 */
    for (let d = 5; d < 9; d++) await put(d, M1, 1, 60); q = await von(20, 0); [m, t] = teile(q); eq([t.length, /<details/.test(q)], [7, false], '이레까지는 모두 펼침');
    await put(10, M1, 1, 60); await put(12, M1, 1, 60); q = await von(20, 0); [m, t] = teile(q); eq(t.map(x => x[0].slice(0, 5)), [0, 1, 4, 5, 6, 7, 8, 10, 12].map(d => lab(day - d)), '날짜 순서'); ok(/이전 날짜 2일 더 보기/.test(q), '접어 둔 날 수');
    eq(teile(q.slice(0, q.indexOf('<details>')))[1].length, 7, '펼쳐 둔 날'); eq(m.map(x => x[0]), [X + wann(9, day), H + wann(3, day)], '접어 둔 날도 회원별 합에는 들어감');
    /* 줄이 아주 많으면 다 나오지 못한 날짜부터 빼고 알림 */
    { const st = []; for (let i = 0; i < 400; i++) for (const d of [30, 31, 32]) st.push(env.DB.prepare('INSERT INTO aus_nutz (day, who, n, z) VALUES (?1, ?2, 1, 60)').bind(day - d, 'mviel' + i)); await env.DB.batch(st); }
    q = await von(40, 0); [m, t] = teile(q); eq([m.length, t[t.length - 1][0], t[t.length - 1][1].length], [200, wd(day - 31), 400], '날짜 하나가 잘려 나오지 않음'); ok(q.includes(` 회원별은 많이 쓴 200명까지 나옵니다. 날짜별은 ${wd(day - 31)}부터 나옵니다. 그 전 날짜는 위에서 기간을 좁히면 나옵니다.</p>`), '줄였다는 안내');
    eq(teile(await von(40, 32))[1].map(x => [x[0], x[1].length]), [[wd(day - 32), 400]], '기간을 좁히면 나옴');
    await env.DB.prepare("DELETE FROM aus_nutz WHERE day < ?1 OR who = 'mnur'").bind(day).run(); }
  { const z = async s => { await env.DB.prepare('UPDATE aus_nutz SET z = ?1 WHERE who = ?2').bind(s, M1).run(); return />4<\/td><td>(.*?)<\/td>/.exec(await part('?range=today'))[1]; }, o = []; for (const s of [0, 29, 30, 89, 1799, 3599, 3660, 7200, 90061]) o.push(await z(s)); eq(o, ['1분 미만', '1분 미만', '1분', '1분', '30분', '1시간', '1시간 1분', '2시간', '25시간 1분'], '연습 시간의 꼴'); }
  await env.DB.prepare("UPDATE aus_name SET name = 'teacher' WHERE who = ?1").bind(S1).run(); ok(/선생님 <span class="tag">관리자 로그인/.test(await part('?range=today')), '관리자 화면에서 연 로그인');
  await env.DB.prepare('DELETE FROM aus_name WHERE who = ?1').bind(S1).run(); ok(/이름 기록 전 <span class="tag">수강생/.test(await part('?range=today')), '아이디를 모르는 수강생');
  /* 1년이 지나면 지움 */
  await env.DB.prepare("INSERT INTO aus_nutz (day, who, n) VALUES (?1, 'malt', 1), (?2, 'mneu', 1)").bind(day - 367, day - 366).run();
  await env.DB.prepare("INSERT INTO aus_name (who, name, t) VALUES ('malt', 'alt', 1), ('mneu', 'neu', 1)").run(); await G.logClean(env, day);
  eq([await all("SELECT who FROM aus_nutz WHERE who IN ('malt', 'mneu')"), await all("SELECT who FROM aus_name WHERE who IN ('malt', 'mneu')")], [[['mneu']], [['mneu']]], '366일까지 남김');
}
{ /* 통계 페이지는 관리자만(zugang.js) */
  const { env } = await make(KEY); await score(env, { t: 'Tür' }); let seen = [], pwAns = null, down = '';
  env.MEMBERS = { fetch: async (u, o) => { const b = JSON.parse(o.body); seen.push([String(u), o.method, b]); if (down === 'net') throw new Error('net'); if (down) return new Response('<html>', { status: 500 });
    if (b.op === 'viewok') return new Response(JSON.stringify({ ok: b.vtok === VT }));
    if (pwAns) return new Response(JSON.stringify(pwAns[1]), { status: pwAns[0] });
    return b.pw === 'richtig' ? new Response(JSON.stringify({ ok: true, vtok: VT, exp: Date.now() + 30 * 864e5 })) : new Response('{"error":"pw","left":4}', { status: 401 }); } };
  const get = async (q = '?range=all', cookie, m = 'GET') => { const x = await W.fetch(new Request(HOST + '/report' + q, { method: m, headers: cookie ? { Cookie: cookie } : {} }), env); return { st: x.status, h: x.headers, t: await x.text() }; };
  const q0 = env.DB._stats.queries; let p = await get();
  eq([p.st, /type="password"/.test(p.t), /관리자 전용 화면/.test(p.t), /role="alert"/.test(p.t)], [200, true, true, false], '비밀번호 화면'); eq(env.DB._stats.queries, q0, '통계를 읽지도 않음');
  ok(!/<table|class="card|방문한 사람|누적 접속자|발음 채점|<svg|\d+명|\d+번/.test(p.t.slice(p.t.indexOf('<main>'))), '숫자도 표도 나오지 않음'); eq([p.h.get('cache-control'), p.h.get('x-robots-tag')], ['no-store', 'noindex, nofollow'], '저장하지 않고 검색에도 나오지 않음');
  eq(seen, [['https://soda.internal/admin/api', 'POST', { op: 'viewok', vtok: '' }]], '회원 서버에 물음'); ok(p.t.includes('<input type="hidden" name="q" value="range=all">'), '보던 기간');
  for (const c of ['soda_view=v1.zzzzzzz.' + 'W'.repeat(43), 'soda_view=x', 'soda_view=', 'xsoda_view=' + VT, 'other=1']) ok(/type="password"/.test((await get('?range=all', c)).t), '맞지 않는 쿠키: ' + c.slice(0, 20));
  eq((await get('', '', 'DELETE')).st, 404, '다른 방법');
  p = await get('?range=7&trange=30', 'a=1; soda_view=' + VT + '; b=2'); ok(/방문한 사람/.test(p.t) && /<h2 id="aus">/.test(p.t) && !/type="password"/.test(p.t), '들어간 브라우저'); ok(p.t.includes('<form method="post" action="/report"><input type="hidden" name="q" value="range=7&amp;trange=30"><button type="submit" name="out" value="1">나가기'), '나가기');
  eq(p.h.get('cache-control'), 'no-store', '저장하지 않음');
  for (const d of ['net', '500']) { down = d; p = await get('?range=all', 'soda_view=' + VT); ok(/type="password"/.test(p.t) && /회원 서버가 답하지 않습니다/.test(p.t) && !/방문한 사람/.test(p.t), '회원 서버가 답하지 않으면 열지 않고 알림: ' + d); } down = '';
  { const m = env.MEMBERS; env.MEMBERS = undefined; p = await get('?range=all', 'soda_view=' + VT); ok(/회원 서버가 답하지 않습니다/.test(p.t) && !/방문한 사람/.test(p.t), '바인딩이 없어도 열지 않음'); env.MEMBERS = m; }
  /* 비밀번호 넣기 */
  const form = async (o, origin = HOST) => { const x = await W.fetch(new Request(HOST + '/report', { method: 'POST', headers: { ...(origin ? { Origin: origin } : {}), 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o).toString() }), env); return [x.status, x.headers.get('location'), x.headers.get('set-cookie')]; };
  let f = await form({ pw: 'richtig', q: 'range=7&trange=30' }); eq(f.slice(0, 2), [303, '/report?range=7&trange=30'], '맞으면 보던 기간으로');
  ok(new RegExp('^soda_view=' + VT.replace(/\./g, '\\.') + '; Max-Age=(259\\d{4}); Path=/report; Secure; HttpOnly; SameSite=Lax$').test(f[2]), '쿠키: 30일, 스크립트가 읽지 못함');
  f = await form({ pw: 'falsch', q: 'range=all' }); eq(f, [303, '/report?range=all&x=pw&left=4', null], '틀림'); ok(/비밀번호가 맞지 않습니다\. 4번 더 틀리면/.test((await get('?range=all&x=pw&left=4')).t), '틀렸다는 안내'); ok(!/번 더 틀리면/.test((await get('?x=pw&left=9')).t), '많이 남았으면 수는 말하지 않음');
  pwAns = [429, { error: 'locked', wait: 1 }]; eq((await form({ pw: 'x' }))[1], '/report?x=locked', '잠김'); pwAns = [503, { error: 'noadmin' }]; eq((await form({ pw: 'x' }))[1], '/report?x=noadmin', '비밀번호가 없음'); pwAns = [500, {}]; eq((await form({ pw: 'x' }))[1], '/report?x=net', '회원 서버 오류'); pwAns = null;
  eq((await form({ pw: 'richtig', q: 'range=all&next=https://boese.example&x=pw' }))[1], '/report?range=all', '아는 칸만 돌려줌');
  eq([(await form({ pw: 'richtig' }, 'https://boese.example'))[0], (await form({ pw: 'richtig' }, SITE))[0], (await form({ pw: 'richtig' }, ''))[0], (await form({ pw: 'richtig' }, 'null'))[0]], [403, 403, 303, 303], '다른 사이트에서 보낸 것은 받지 않음. 보낸 곳을 알려 주지 않는 브라우저는 받음');
  eq(await form({ out: 1, q: 'range=all' }), [303, '/report?range=all', 'soda_view=; Max-Age=0; Path=/report; Secure; HttpOnly; SameSite=Lax'], '나가기');
  for (const x of ['<script>', 'constructor', '__proto__']) { const t = (await get('?range=' + encodeURIComponent('"><script>') + '&x=' + encodeURIComponent(x) + '&left=' + encodeURIComponent('<script>'))).t; ok(!/<script|native code|role="alert"/i.test(t), '주소에 넣은 글은 나오지 않음: ' + x); }
  /* 목차가 쓰는 수는 그대로 누구나 */
  { const x = await W.fetch(new Request(HOST + '/stats', { headers: { Origin: SITE } }), env); eq([x.status, Object.keys(await x.json()).slice(0, 3)], [200, ['total', 'live', 'rate']], '목차의 접속자 수는 그대로'); }
}
console.log('aus.test: '  + n + '개 통과');
