/* SODA 발음 채점 — 접속자 카운터 Worker(soda-counter) 안에 있는 채점 서버. worker.js 가 불러 씁니다.
   설명은 저장소 README 의 「발음 훈련」에 있습니다. 화면은 aussprachetraining/.

   하는 일: 학습자가 따라 말한 짧은 녹음을 받아 Microsoft Azure Speech 의 발음 평가에 넘기고, 돌아온 점수를 추려서 돌려줍니다.
   녹음은 이 서버에도 Azure 에도 저장하지 않습니다(Azure 는 실시간 음성 인식 · 발음 평가의 자료를 남기지 않는다고 밝힘). 적는 것은 달마다 채점한 수와 길이, 그리고 누가 무엇을 몇 번 말해 몇 점을 받았는지입니다(aus-log.js. 선생님이 접속 통계 페이지에서 봄).

   Azure 에 들어가는 방법 두 가지. 둘 다 있으면 열쇠를 씁니다
     열쇠 없이   aus-id.js 의 설명대로 Azure 의 관리 ID 와 연결합니다(지금 쓰는 방법). 적어 둘 비밀이 없습니다
     열쇠로      Cloudflare 대시보드 → Workers & Pages → soda-counter → Settings → Variables and Secrets
              AZURE_SPEECH_KEY     Secret. Azure Speech 자원의 KEY 1. 코드나 저장소에 적지 않습니다. 이것 하나만 넣으면 켜집니다
              AZURE_SPEECH_REGION  Text.   그 자원의 지역(예: koreacentral). 적지 않으면 열쇠가 통하는 지역을 스스로 찾아 적어 둡니다(아래 where)
              AZURE_SPEECH_HOURS   Text.   한 달에 채점할 음성의 길이(시간). 적지 않으면 4.8. 무료 등급(F0)은 한 달 5시간까지입니다
            둘 다 없으면 채점은 꺼져 있고, 화면은 모범 발음과 번갈아 들으며 스스로 확인하는 방식으로 움직입니다.

   주소     GET  /aus/state   { on }            채점할 수 있는지. Azure 와 연결되어 있고 이번 달 양이 남았으면 true
            GET  /aus/check   { ok, … }         점검: 사이트의 짧은 보기 음성(aussprachetraining/audio/probe.wav, 「Guten Abend」)을 실제로 채점해 봄. 연결을 고친 뒤 이 주소를 열어 보면 됩니다
            POST /aus/score   multipart/form-data  t 읽은 글(낱말부터 한 문단까지), k 로그인 토큰(aus-wer.js), a 녹음(WAV, 16kHz 모노 16비트, 30초까지)
                              u 소리 · 글의 id, m 종류(w 낱말 · s 문장 · r 이어서 읽기), o 이어서 읽기의 몇 번째 토막, n 학습 포탈 아이디: 누가 무엇을 채점받았는지 적을 때 씀(aus-log.js)
                              → { ok: true, s: [정확도, 유창성, 빠짐없이 읽은 정도, 종합], w: [[낱말, 정확도, 표시, [소리마다 점수], 시작, 길이]] }
                              표시: '' 정상, 'o' 읽지 않음, 'i' 글에 없는 말, 'm' 잘못 읽음. 시작 · 길이는 100분의 1초(읽지 않은 낱말에는 없음)
                              30초는 Microsoft 가 발음 평가에 정한 끝이라, 더 긴 글은 화면이 쉬는 자리에서 나눠 보냅니다
            POST /aus/note    { k, u, m, t, s 화면에 나온 점수 } 방금 채점한 것의 점수를 적음(aus-log.js)
                              → { ok: false, e: 'login' 로그인하지 않았거나 끝남 · 'silent' 소리가 없음 · 'off' 꺼져 있음 · 'full' 이번 달 양을 다 씀 · 'day' 오늘 양을 다 씀 · 'zeit' 오늘 연습 시간 30분을 다 씀 · 'busy' 붐빔 · 'azure' 그 밖의 오류 }

   하루 연습 시간(2026.12.27): 한 사람이 말하기를 연습하는 시간은 하루 30분까지입니다(ZEIT). 말하기 화면에 있던 시간은 화면이 재어서 새로 늘어난 만큼(초)을 z 로 알리고,
   서버는 사람마다 더해 둡니다. 그래서 휴대폰과 컴퓨터를 함께 써도 하루 30분입니다. 답에는 z: [오늘 연습한 시간(초), 하루에 할 수 있는 시간(초)] 이 들어 있고, z 가 없으면 더하지 않은 것입니다.
     POST /aus/score 의 z   채점하면서 알림
     POST /aus/zeit        { k 로그인 토큰, z } 채점 없이 알리거나 물어봄 → { ok: true, z } · { ok: false, e: 'login' · 'azure' }
   막는 것은 화면이고(30분이 되면 마이크가 닫힘), 서버는 그보다 4분 넘게 더 온 것만 돌려보냅니다: 30분이 되기 바로 앞에 시작한 낭독은 채점합니다.

   누가 쓰나: Lehrwerk 회원과 학습 포탈 학생만 채점받습니다(2026.12.27). 화면이 보낸 로그인 토큰을 aus-wer.js 가 회원 서버 · 학습 저장 서버에 물어 확인합니다.
   막아 둔 것: 사이트에서 보낸 요청만 받고(Origin), 읽은 글은 사이트의 문단 길이까지만, 한 사람이 하루 300번 · 소리 10분 · 한 인터넷 주소에서 하루 3,000번까지입니다.
   하루의 끝을 셀 때 쓰는 표(aus_who)에는 누구인지와 인터넷 주소를 그날의 날짜를 섞은 해시로만 적고 다음 날 지웁니다.
   기준 재기: 모범 음성을 재는 일(tools/probe.html)에만 쓰는 표 aus_pass 가 있습니다. 여기에 적어 둔 글은 로그인 없이 적어 둔 수만큼 채점하고 결과를 그 줄에 적습니다.
   평소에는 비어 있고, 잴 때 D1 에 줄을 넣었다가 끝나면 지웁니다. */

import { idBound, idPlace, idToken } from './aus-id.js';
import { who, whoCheck } from './aus-wer.js';
import { LOG_TABLES, logScore, logZeit } from './aus-log.js';

const SITE = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk/';
const HOURS = 4.8, MAX_S = 30, MIN_S = 0.2, PER_WHO = 300, WHO_S = 600, PER_IP = 3000, PER_CHECK = 60;
const ZEIT = 1800, ZEIT_MORE = 240;             /* 한 사람이 하루에 말하기를 연습하는 시간(초)과, 넘은 뒤에도 받아 주는 시간 */
const WAITS = [350, 700, 1200, 1800, 2600];   /* 붐빌 때 다시 보내기까지 기다리는 시간. 무료 등급은 한 번에 하나만 채점하므로 여럿이 같이 말하면 차례를 기다림 */
const LONG = [...WAITS, 3500, 4500];                /* 문단은 채점도 오래 걸리므로 조금 더 */
const TEXT = /^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüßé ,.?!'-]{0,599}$/;

export const AUS_TABLES = [
  /* 달마다 채점한 수 · 음성 길이(1000분의 1초, 하나마다 1초 단위로 올림) · 실패한 수 */
  'CREATE TABLE IF NOT EXISTS aus_use (ym TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, ms INTEGER NOT NULL DEFAULT 0, err INTEGER NOT NULL DEFAULT 0)',
  /* 오늘 쓴 횟수: who = 날짜를 섞은 해시(v 사람의 횟수, s 사람의 소리 길이(초), i 인터넷 주소의 횟수, z 사람의 연습 시간(초)). 지난 날의 줄은 지움 */
  'CREATE TABLE IF NOT EXISTS aus_who (day INTEGER NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, who)) WITHOUT ROWID',
  /* 날마다 채점한 수와 음성 길이(aus_use 와 같은 셈). day 는 새벽 4시에 바뀌는 학습일 번호. 한 달 양에 언제 닿을지 볼 때 씀 */
  'CREATE TABLE IF NOT EXISTS aus_tag (day INTEGER PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, ms INTEGER NOT NULL DEFAULT 0)',
  /* region = 「열쇠의 해시 앞 16자|찾은 지역(없으면 빈 글자)|찾아본 때」. azure 는 aus-id.js */
  'CREATE TABLE IF NOT EXISTS aus_meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
  /* 기준 재기: t 글, v 목소리(f · m), n 남은 횟수, r 마지막 결과(정확도 · 유창성 · 완성도 · 종합|낱말마다 「낱말:정확도:표시:시작:길이」) */
  "CREATE TABLE IF NOT EXISTS aus_pass (t TEXT NOT NULL, v TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, r TEXT NOT NULL DEFAULT '', PRIMARY KEY (t, v))",
  /* 누가 무엇을 얼마나 채점받았는지 */
  ...LOG_TABLES
];
/* 음성 서비스가 있는 지역. 앞의 것부터 찾아봅니다 */
const REGIONS = ('koreacentral japaneast southeastasia eastasia japanwest australiaeast centralindia eastus eastus2 westus westus2 westus3 centralus northcentralus southcentralus westcentralus ' +
  'westeurope northeurope germanywestcentral swedencentral switzerlandnorth switzerlandwest francecentral italynorth norwayeast uksouth canadacentral canadaeast brazilsouth uaenorth qatarcentral southafricanorth').split(' ');

const num = x => { x = Number(x); return Number.isFinite(x) ? x : 0; };
const r1 = x => Math.max(0, Math.min(100, Math.round(num(x))));
const ymOf = t => new Date(t).toISOString().slice(0, 7);
const wait = ms => new Promise(r => setTimeout(r, ms));
const bill = s => Math.ceil(s) * 1000;      /* Azure 는 1초 단위로 셈. 짧은 낱말도 1초나 2초로 올려 적음 */
async function conf(env, now, again) {
  const key = String(env.AZURE_SPEECH_KEY || '').trim(), h = Number(env.AZURE_SPEECH_HOURS);
  let region = String(env.AZURE_SPEECH_REGION || '').toLowerCase().replace(/[^a-z0-9]/g, '');   /* 「Korea Central」로 적어도 koreacentral 로 읽음 */
  if (region.length < 4 || region.length > 30) region = '';
  if (key && !region) region = await where(env, key, now, again);
  const id = key ? null : await idPlace(env, now, again);
  return { key, region, id, on: (!!key && !!region) || !!id, max: (h > 0 ? h : HOURS) * 3600000 };
}
async function hash(s) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}

/* 열쇠가 통하는 지역: 지역마다 토큰을 청해 보고(소리를 보내지 않아 쓴 양에 들지 않음) 받아 주는 곳을 aus_meta 에 적어 둡니다.
   열쇠가 바뀌면 다시 찾고, 찾지 못했으면 5분 뒤에 다시 찾아봅니다(again: 점검할 때는 바로) */
let seen = { fp: '', region: '', at: 0 };
async function where(env, key, now, again) {
  const fp = (await hash('aus|' + key)).slice(0, 16), fresh = (r, t) => !!r || (!again && now - t < 300000);
  if (seen.fp === fp && fresh(seen.region, seen.at)) return seen.region;
  const row = await env.DB.prepare("SELECT v FROM aus_meta WHERE k = 'region'").first(), [f, r, t] = String((row && row.v) || '').split('|');
  if (f === fp && fresh(r, num(t))) { seen = { fp, region: r, at: num(t) }; return r; }
  let region = '';
  for (let i = 0; i < REGIONS.length && !region; i += 5) {
    const part = REGIONS.slice(i, i + 5), got = await Promise.all(part.map(x => knock(env, x, key)));
    region = part[got.indexOf(true)] || '';
  }
  seen = { fp, region, at: now };
  await env.DB.prepare("INSERT INTO aus_meta (k, v) VALUES ('region', ?1) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(fp + '|' + region + '|' + now).run();
  return region;
}
async function knock(env, region, key) {
  try {
    const r = await (env.AUS_FETCH || fetch)('https://' + region + '.api.cognitive.microsoft.com/sts/v1.0/issueToken', { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': key }, body: '' });
    await r.text();
    return r.status === 200;
  } catch (e) { return false; }
}

/* ───────── WAV ─────────
   화면이 만든 파일만 받습니다: RIFF/WAVE, PCM 16비트, 모노, 16kHz. 길이(초)를 돌려주고, 아니면 0 */
export function wavSecs(u) {
  if (!(u instanceof Uint8Array) || u.length < 44) return 0;
  const d = new DataView(u.buffer, u.byteOffset, u.length), tag = i => String.fromCharCode(u[i], u[i + 1], u[i + 2], u[i + 3]);
  if (tag(0) !== 'RIFF' || tag(8) !== 'WAVE') return 0;
  let i = 12, ok = false;
  while (i + 8 <= u.length) {
    const id = tag(i), n = d.getUint32(i + 4, true);
    if (id === 'fmt ' && i + 24 <= u.length) ok = d.getUint16(i + 8, true) === 1 && d.getUint16(i + 10, true) === 1 && d.getUint32(i + 12, true) === 16000 && d.getUint16(i + 22, true) === 16;
    if (id === 'data') return ok ? Math.min(n, u.length - i - 8) / 32000 : 0;
    i += 8 + n + (n & 1);
  }
  return 0;
}

/* ───────── Azure ─────────
   답: { st: 상태 번호, j: 내용(JSON) }. 붐빔(429)과 서버의 잠깐 오류(5xx)는 조금씩 더 기다렸다가 다시 보냅니다 */
function b64(s) { let o = ''; for (const c of new TextEncoder().encode(s)) o += String.fromCharCode(c); return btoa(o); }
const V1 = '/speech/recognition/conversation/cognitiveservices/v1?language=de-DE&format=detailed';
/* 토큰을 적는 꼴 두 가지: Microsoft 문서대로 리소스 ID 를 앞에 붙인 꼴(aad#…#토큰)이 먼저이고, 받지 않으면 토큰만. 통한 쪽을 기억해 둠 */
let form = 1;
const bearer = (c, t, k) => 'Bearer ' + (k ? 'aad#' + c.id.id + '#' + t : t);
async function assess(env, c, text, wav, waits, now) {
  if (!c.key) return assessId(env, c, text, wav, waits, now);
  return send(env, 'https://' + c.region + '.stt.speech.microsoft.com' + V1, { 'Ocp-Apim-Subscription-Key': c.key }, text, wav, waits);
}
async function assessId(env, c, text, wav, waits, now) {
  const url = 'https://' + c.id.host + '.cognitiveservices.azure.com/stt' + V1;
  let t = await idToken(env, c.id, now), r;
  if (!t.token) return { st: 0, j: null, why: t.why };
  r = await send(env, url, { Authorization: bearer(c, t.token, form) }, text, wav, waits);
  if (r.st !== 401) return r;
  r = await send(env, url, { Authorization: bearer(c, t.token, 1 - form) }, text, wav, waits);
  if (r.st !== 401) { form = 1 - form; return r; }
  t = await idToken(env, c.id, now, true);      /* 토큰이 못 쓰게 되었으면(역할을 막 바꿨을 때 등) 새로 받아 한 번 더 */
  return t.token ? send(env, url, { Authorization: bearer(c, t.token, form) }, text, wav, waits) : r;
}
async function send(env, url, auth, text, wav, waits) {
  const head = { ...auth, 'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000', Accept: 'application/json',
    'Pronunciation-Assessment': b64(JSON.stringify({ ReferenceText: text, GradingSystem: 'HundredMark', Granularity: 'Phoneme', Dimension: 'Comprehensive', EnableMiscue: 'True' })) };
  let st = 0, j = null;
  for (let k = 0; ; k++) {
    try {
      const r = await (env.AUS_FETCH || fetch)(url, { method: 'POST', headers: head, body: wav });
      st = r.status;
      const t = await r.text();
      try { j = JSON.parse(t); } catch (e) { j = null; }
    } catch (e) { st = 0; j = null; }
    if (!(st === 0 || st === 429 || st >= 500) || k >= waits.length) return { st, j };
    await wait(waits[k] * (0.7 + Math.random() * 0.6));
  }
}
/* 돌아온 것 추리기. 점수가 NBest 바로 아래에 있는 꼴(REST)과 PronunciationAssessment 안에 든 꼴(SDK)을 모두 읽습니다 */
const FLAG = { None: '', Omission: 'o', Insertion: 'i', Mispronunciation: 'm' };
export function pick(j) {
  const b = j && Array.isArray(j.NBest) && j.NBest[0];
  if (!b) return null;
  const pa = x => (x && x.PronunciationAssessment) || x || {}, a = pa(b);
  if (a.AccuracyScore === undefined) return null;
  const w = (Array.isArray(b.Words) ? b.Words : []).slice(0, 200).map(x => {
    const p = pa(x), o = [String(x.Word || '').slice(0, 40), r1(p.AccuracyScore), FLAG[p.ErrorType] || '', (Array.isArray(x.Phonemes) ? x.Phonemes : []).slice(0, 40).map(y => r1(pa(y).AccuracyScore))];
    if (num(x.Duration) > 0) o.push(Math.round(num(x.Offset) / 1e5), Math.round(num(x.Duration) / 1e5));      /* 1000만분의 1초 → 100분의 1초 */
    return o;
  });
  return { s: [r1(a.AccuracyScore), r1(a.FluencyScore), r1(a.CompletenessScore), r1(a.PronScore)], w };
}

/* ───────── 쓴 양 ───────── */
async function used(env, now) { return num((await env.DB.prepare('SELECT ms FROM aus_use WHERE ym = ?1').bind(ymOf(now)).first() || {}).ms); }
/* more: 함께 적을 문장들(aus-log.js) */
function add(env, now, day, ms, err, more) {
  const st = [env.DB.prepare('INSERT INTO aus_use (ym, n, ms, err) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (ym) DO UPDATE SET n = aus_use.n + excluded.n, ms = aus_use.ms + excluded.ms, err = aus_use.err + excluded.err').bind(ymOf(now), err ? 0 : 1, Math.round(ms), err ? 1 : 0)];
  if (!err) st.push(env.DB.prepare('INSERT INTO aus_tag (day, n, ms) VALUES (CAST(?1 AS INTEGER), 1, ?2) ON CONFLICT (day) DO UPDATE SET n = aus_tag.n + 1, ms = aus_tag.ms + excluded.ms').bind(day, Math.round(ms)));
  return env.DB.batch(st.concat(more || []));
}
/* 답을 보낸 뒤에 적기(데이터베이스가 멀어 적는 동안 학습자가 기다리지 않게). 시험처럼 ctx 가 없으면 다 적고 답함 */
async function later(ctx, p) {
  if (ctx && typeof ctx.waitUntil === 'function') ctx.waitUntil(p.catch(e => console.error('발음 채점 기록: ' + (e && e.message))));
  else await p;
}
/* 오늘 쓴 횟수를 하나 올림(소리 길이는 secs 초, 연습 시간은 z 초만큼) → { ok: 아직 넘지 않음, z: 오늘 연습한 시간(초) } */
const UP = 'INSERT INTO aus_who (day, who, n) VALUES (CAST(?1 AS INTEGER), ?2, CAST(?3 AS INTEGER)) ON CONFLICT (day, who) DO UPDATE SET n = aus_who.n + excluded.n RETURNING n';
async function room(env, now, day, id, ip, secs, z) {
  const a = await hash(day + '|' + id), b = 'i' + await hash(day + '|' + ip), up = (k, n) => env.DB.prepare(UP).bind(day, k, n);
  const r = await env.DB.batch([env.DB.prepare('DELETE FROM aus_who WHERE day < CAST(?1 AS INTEGER)').bind(day), up('v' + a, 1), up('s' + a, secs), up(b, 1), up('z' + a, z), ...logZeit(env, day, now, id, z)]);
  const n = r.map(x => num((x.results && x.results[0] || {}).n));
  return { ok: n[1] <= PER_WHO && n[2] <= WHO_S && n[3] <= PER_IP, z: n[4] };
}
/* 화면이 새로 알린 연습 시간(초). 한 번에 한 시간까지만 */
const secsOf = x => Math.max(0, Math.min(3600, Math.floor(num(x))));
/* 기준 재기: aus_pass 에 적어 둔 글이면 남은 횟수를 하나 줄이고 true */
async function pass(env, text, v) {
  return /^[fm]$/.test(v) && !!await env.DB.prepare('UPDATE aus_pass SET n = n - 1 WHERE t = ?1 AND v = ?2 AND n > 0 RETURNING n').bind(text, v).first();
}
/* 점검은 하루 PER_CHECK 번까지 */
async function checkRoom(env, day) {
  const r = await env.DB.prepare("INSERT INTO aus_who (day, who, n) VALUES (CAST(?1 AS INTEGER), 'check', 1) ON CONFLICT (day, who) DO UPDATE SET n = aus_who.n + 1 RETURNING n").bind(day).first();
  return num((r || {}).n) <= PER_CHECK;
}

/* ───────── 주소 ───────── */
export async function ausState(env, now) {
  const c = await conf(env, now);
  return { on: c.on && await used(env, now) + bill(3) <= c.max };      /* 문장 하나를 채점할 만큼은 남아 있을 때 */
}
/* 채점 없이 연습 시간만: 말하기 화면을 열 때(다른 기기에서 얼마나 했는지)와 떠날 때 */
export async function ausZeit(env, request, now, day) {
  if (num(request.headers.get('Content-Length')) > 4000) return [413, { ok: false, e: 'input' }];
  let f;
  try { f = await request.formData(); } catch (e) { return [400, { ok: false, e: 'input' }]; }
  const w = await who(env, f.get('k'), now);
  if (!w.id) return [200, { ok: false, e: w.e }];
  const z = secsOf(f.get('z')), r = await env.DB.batch([env.DB.prepare(UP).bind(day, 'z' + await hash(day + '|' + w.id), z), ...logZeit(env, day, now, w.id, z)]);
  return [200, { ok: true, z: [num((r[0].results[0] || {}).n), ZEIT] }];
}
export async function ausScore(env, request, now, day, ctx) {
  const c = await conf(env, now);
  if (!c.on) return [200, { ok: false, e: 'off' }];
  if (num(request.headers.get('Content-Length')) > 1000000) return [413, { ok: false, e: 'input' }];
  let f;
  try { f = await request.formData(); } catch (e) { return [400, { ok: false, e: 'input' }]; }
  const text = String(f.get('t') || '').trim(), a = f.get('a');
  if (!TEXT.test(text) || !a || typeof a.arrayBuffer !== 'function') return [400, { ok: false, e: 'input' }];
  const wav = new Uint8Array(await a.arrayBuffer()), secs = wavSecs(wav);
  if (!secs || secs > MAX_S) return [400, { ok: false, e: 'input' }];
  const v = String(f.get('v') || ''), free = v ? await pass(env, text, v) : false, w = free ? { id: 'pass' } : await who(env, f.get('k'), now);
  if (!w.id) return [200, { ok: false, e: w.e }];
  if (secs < MIN_S) return [200, { ok: false, e: 'silent' }];
  if (await used(env, now) + bill(secs) > c.max) return [200, { ok: false, e: 'full' }];
  let z = {};
  if (!free) {
    const r = await room(env, now, day, w.id, request.headers.get('CF-Connecting-IP') || '', Math.ceil(secs), secsOf(f.get('z')));
    z = { z: [r.z, ZEIT] };
    if (r.z > ZEIT + ZEIT_MORE) return [200, { ok: false, e: 'zeit', ...z }];
    if (!r.ok) return [200, { ok: false, e: 'day', ...z }];
  }
  const { st, j } = await assess(env, c, text, wav, env.AUS_WAITS || (text.length > 90 ? LONG : WAITS), now);
  if (st !== 200) {
    await add(env, now, day, 0, true);
    return [200, { ok: false, e: st === 429 ? 'busy' : 'azure', st, ...z }];
  }
  const o = pick(j), good = !!o && (!j.RecognitionStatus || j.RecognitionStatus === 'Success');
  await later(ctx, add(env, now, day, bill(secs), false, good && !free ? logScore(env, day, now, w, f, text, secs) : []));
  if (!good) return [200, { ok: false, e: 'silent', ...z }];
  if (free) await env.DB.prepare('UPDATE aus_pass SET r = ?3 WHERE t = ?1 AND v = ?2').bind(text, v, o.s.join(' ') + '|' + o.w.map(x => [x[0], x[1], x[2], x[4] || 0, x[5] || 0].join(':')).join(' ')).run();
  return [200, { ok: true, ...o, ...z }];
}

/* 점검. 스무 초에 한 번, 하루 60번까지만 실제로 보냅니다 */
let lastCheck = 0;
export async function ausCheck(env, now, day) {
  if (!String(env.AZURE_SPEECH_KEY || '').trim() && !await idPlace(env, now, true)) return { ok: false, step: 'key', bound: idBound(env), msg: 'Azure 와 연결되어 있지 않습니다. README 「발음 훈련」의 「채점을 켜는 방법」을 보세요.' };
  if (now - lastCheck < 20000) return { ok: false, step: 'wait', msg: '20초 뒤에 다시 열어 주세요.' };
  lastCheck = now;
  if (!await checkRoom(env, day)) return { ok: false, step: 'wait', msg: '오늘 할 수 있는 점검을 다 했습니다. 내일 다시 열어 주세요.' };
  const c = await conf(env, now, true);
  if (!c.on) return { ok: false, step: 'region', msg: '넣은 열쇠를 받아 주는 지역이 없습니다. Azure 의 「키 및 엔드포인트」에서 키 1 을 다시 복사해 넣으세요.' };
  const ms = await used(env, now), out = { ok: false, step: 'site', ...(c.key ? { region: c.region } : { host: c.id.host }), usedMinutes: Math.round(ms / 6000) / 10, monthMinutes: Math.round(c.max / 60000) };
  let wav;
  try {
    const r = await (env.AUS_FETCH || fetch)(SITE + 'aussprachetraining/audio/probe.wav');
    if (!r.ok) return { ...out, status: r.status, msg: '사이트의 보기 음성을 읽지 못했습니다.' };
    wav = new Uint8Array(await r.arrayBuffer());
  } catch (e) { return { ...out, msg: '사이트의 보기 음성을 읽지 못했습니다.' }; }
  const secs = wavSecs(wav);
  if (!secs) return { ...out, msg: '보기 음성의 형식이 맞지 않습니다.' };
  const t0 = Date.now(), { st, j, why } = await assess(env, c, 'Guten Abend', wav, [500, 1200], now), o = st === 200 ? pick(j) : null;
  await add(env, now, day, st === 200 ? bill(secs) : 0, st !== 200);
  if (!o) {
    const msg = why === 'sign' ? 'Cloudflare 가 증명서를 만들지 못했습니다. 잠시 뒤에 다시 열어 주세요.' : why ? 'Microsoft 로그인 서버가 토큰을 주지 않았습니다(' + why + '). 관리 ID 의 연결(federated credential)과 aus_meta 의 azure 줄을 확인하세요.'
      : !c.key && (st === 401 || st === 403) ? '토큰은 받았지만 Speech 자원이 받아 주지 않습니다. 관리 ID 의 역할(Cognitive Services Speech User)을 확인하세요. 역할은 준 뒤 몇 분이 걸립니다. 이번 달 무료 양을 다 썼을 때도 이렇게 나올 수 있습니다.'
      : st === 401 ? '열쇠가 맞지 않거나 지역이 다릅니다. KEY 1 과 지역 이름을 다시 확인하세요.' : st === 403 ? '이 자원으로 채점할 수 없습니다. 이번 달 무료 양을 다 썼거나 자원이 꺼져 있습니다.'
      : st === 429 ? '채점 서버가 붐빕니다. 잠시 뒤에 다시 열어 주세요.' : st === 0 ? '채점 서버에 연결하지 못했습니다. 지역 이름을 확인하세요.' : '채점 서버가 점수를 돌려주지 않았습니다.';
    return { ...out, step: why ? 'token' : 'azure', status: st, msg };
  }
  const ms1 = Date.now() - t0, login = await whoCheck(env, now), all = login.member && login.portal;      /* login: 로그인을 확인하는 두 서버가 답하는지 */
  return { ...out, ok: all, step: all ? 'done' : 'login', status: st, ms: ms1, score: o.s, words: o.w, login, msg: all ? '발음 채점이 켜져 있습니다.' : (login.member ? '학습 저장 서버(soda-sync)' : '회원 서버(soda-members)') + '가 답하지 않아 로그인을 확인하지 못합니다. wrangler.jsonc 의 services 를 확인하세요.' };
}
/* 통계 페이지(/report)에 쓸 이번 달 양 */
export async function ausReport(env, now) {
  const c = await conf(env, now), u = await env.DB.prepare('SELECT n, ms, err FROM aus_use WHERE ym = ?1').bind(ymOf(now)).first() || {};
  return { on: c.on, ym: ymOf(now), n: num(u.n), min: num(u.ms) / 60000, err: num(u.err), max: c.max / 60000 };
}
