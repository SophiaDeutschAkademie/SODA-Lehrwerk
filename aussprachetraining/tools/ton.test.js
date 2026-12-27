/* 발음 훈련의 자료와 소리 계산(assets/ton.js)을 시험합니다.   node aussprachetraining/tools/ton.test.js
   ffmpeg 가 있으면 실제 음성으로 「문장의 멜로디」의 방향을 재는 것까지 봅니다. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const APP = path.dirname(__dirname), AUDIO = path.join(APP, 'audio');
const T = require('../assets/ton.js');
global.window = {};
require('../data/laute.js');
require('../data/mass.js');
require('../assets/mund.js');
const D = window.AUS_DATA, M = window.AusMund || require('../assets/mund.js');
let n = 0, bad = 0;
function ok(c, m) { n++; if (!c) { bad++; console.log('실패:', m); } }
function eq(a, b, m) { const x = JSON.stringify(a), y = JSON.stringify(b); ok(x === y, m + '\n   나온 것 ' + x + '\n   맞는 것 ' + y); }

/* ── 글자와 이름 ── */
eq([T.slug('Tür'), T.slug('Kommst du aus Korea?'), T.slug('Straße'), T.slug('Um acht Uhr abends esse ich ein Eis.'), T.slug('24 Öl!')], ['tuer', 'kommst-du-aus-korea-q', 'strasse', 'um-acht-uhr-abends-esse-ich-ein-eis', '24-oel'], '음성 파일 이름');
eq(T.segs('F|r|*üh'), [{ t: 'F', z: 0, d: 0 }, { t: 'r', z: 0, d: 0 }, { t: 'üh', z: 1, d: 0 }], '낱말 표기 나누기');
eq(T.segs('C|*u+|t|er').map(s => [s.t, s.z, s.d]), [['C', 0, 0], ['u', 1, 2], ['t', 0, 0], ['er', 0, 1]], '소리가 둘로 세어질 수 있는 글자');
eq(T.plain('Sch|l|*ü|ss|e|l'), 'Schlüssel', '표기를 뺀 낱말');
eq(T.align(T.segs('T|*ü|r'), [90, 40, 80]), [90, 40, 80], '소리 수가 같으면 하나씩');
eq(T.align(T.segs('Z|*ei|t'), [90, 70, 60, 50, 80]), [70, 50, 80], '둘로 센 글자는 낮은 쪽');
eq(T.align(T.segs('C|o|m|p|*u+|t|er'), [100, 97, 100, 100, 100, 60, 100, 96]), [100, 97, 100, 100, 60, 100, 96], '늘 둘로 세는 글자(+)만 둘로');
eq(T.align(T.segs('C|o|m|p|*u+|t|er'), [100, 97, 100, 100, 100, 60, 100, 96, 80]), [100, 97, 100, 100, 60, 100, 80], '나머지도 둘로 세었을 때');
eq([T.align(T.segs('Z|*ei|t'), [90, 70, 60, 50]), T.align(T.segs('T|*ü|r'), [90, 40]), T.align(T.segs('T|*ü|r'), [])], [null, null, null], '수가 맞지 않으면 나누지 않음');
{
  const g = [['die', 90, '', []], ['ähm', 0, 'i', []], ['tür', 50, '', []], ['ist', 80, '', []], ['grün', 0, 'o', []]];
  eq(T.match(['Die', 'Tür', 'ist', 'grün.'], g).map(x => x && x[0]), ['die', 'tür', 'ist', 'grün'], '글에 없는 말은 건너뜀');
  eq(T.match(['Die', 'Tür', 'ist', 'grün.'], [['Die', 90, '', []], ['ist', 80, '', []], ['Grün', 70, '', []]]).map(x => x && x[0]), ['Die', null, 'ist', 'Grün'], '수가 다르면 글자가 같은 것끼리');
}

/* ── 원어민 기준 ── */
{
  const m = T.mass('kommen|5|4=67\nIn der Stadt.|3|2=40,1=80\nkaputt\n'), J = (s, w) => ({ ok: true, s: [s, 100, 100, 90], w });
  eq(m, { kommen: { n: 5, b: { 4: 67 } }, 'In der Stadt.': { n: 3, b: { 1: 80, 2: 40 } } }, '기준표 읽기');
  const a = J(92, [['kommen', 92, '', [100, 100, 100, 100, 67]]]), b = T.fair('kommen', a, m);
  eq(b, J(99, [['kommen', 99, '', [100, 100, 100, 100, 100]]]), '모범 발음과 같으면 100');
  eq(a.w[0][3][4], 67, '받은 답은 그대로 둠');
  eq(T.fair('kommen', J(60, [['kommen', 60, '', [100, 20, 90, 60, 30]]]), m).w[0].slice(1), [63, '', [100, 20, 90, 60, 45]], '낮은 점수는 그만큼만 올림. 기준이 없는 자리는 그대로');
  eq(T.fair('kommen', J(80, [['äh', 0, 'i', [5]], ['kommen', 80, '', [100, 100, 100, 100, 0]]]), m).w, [['äh', 0, 'i', [5]], ['kommen', 80, '', [100, 100, 100, 100, 0]]], '글에 없는 말은 건너뜀, 내지 않은 소리는 0 그대로');
  eq(T.fair('kommen', J(80, [['kommen', 80, '', [100, 100, 60]]]), m), J(80, [['kommen', 80, '', [100, 100, 60]]]), '소리 수가 다르면 그대로');
  eq(T.fair('In der Stadt.', J(73, [['In', 100, '', []], ['der', 80, '', []], ['Stadt', 40, 'm', []]]), m), J(93, [['In', 100, '', []], ['der', 100, '', []], ['Stadt', 80, 'm', []]]), '문장: 낱말마다, 기준은 50점까지만 낮춰 봄');
  eq(T.fair('In der Stadt.', J(50, [['In', 100, '', []], ['Stadt', 0, 'o', []]]), m).w, [['In', 100, '', []], ['Stadt', 0, 'o', []]], '빠진 말은 0 그대로');
  eq([T.fair('Tür', a, m) === a, T.fair('kommen', a, null) === a, T.fair('kommen', null, m)], [true, true, null], '기준이 없으면 그대로');
  eq(T.fair('In der Stadt.', J(0, [['In', 0, '', []], ['der', 0, '', []], ['Stadt', 0, '', []]]), m).s[0], 0, '0점');
}

/* ── 소리 ── */
const SR = T.SR;
function tone(sec, hz, amp) { const x = new Float32Array(Math.round(sec * SR)); for (let i = 0; i < x.length; i++) { const t = i / SR; x[i] = amp * (Math.sin(2 * Math.PI * hz * t) + .5 * Math.sin(4 * Math.PI * hz * t) + .3 * Math.sin(6 * Math.PI * hz * t)) / 1.8; } return x; }
function join(...a) { const o = new Float32Array(a.reduce((s, x) => s + x.length, 0)); let k = 0; a.forEach(x => { o.set(x, k); k += x.length; }); return o; }
const still = s => new Float32Array(Math.round(s * SR)), near = (a, b, d) => Math.abs(a - b) <= d;
{
  const t = T.trim(join(still(1), tone(.5, 150, .1), still(1.2)), SR);
  ok(t.ok && near(t.secs, .5, .03) && near(t.x.length / SR, .9, .04), '앞뒤의 조용한 곳을 자름: ' + t.secs + ' · ' + t.x.length / SR);
  ok(near(Math.max(...t.x), .7, .02), '크기를 맞춤');
  ok(!T.trim(still(2), SR).ok, '소리가 없으면 알림');
  const c = T.trim(join(still(.5), tone(.02, 900, .3), still(1), tone(.6, 150, .2), still(.4)), SR);
  ok(near(c.secs, .6, .04), '딸깍 소리는 버림: ' + c.secs);
  const g = T.trim(join(still(.3), tone(.4, 150, .2), still(.3), tone(.4, 150, .2), still(.5)), SR);
  ok(near(g.secs, 1.1, .05), '말하는 중간의 짧은 틈은 이어진 것: ' + g.secs);
  ok(T.trim(tone(20, 150, .2), SR, 11).x.length <= 11 * SR, '너무 긴 녹음은 앞 11초만');
  [90, 140, 220, 330].forEach(hz => { const f = T.pitch(tone(.5, hz, .3), SR).filter(Boolean); ok(f.length > 30 && f.every(v => near(v, hz, hz * .02)), hz + 'Hz 를 잼: ' + f.slice(0, 4)); });
  const glide = (a, b) => { const x = new Float32Array(SR * .8); let p = 0; for (let i = 0; i < x.length; i++) { const u = Math.max(0, (i / x.length - .5) * 2); p += 2 * Math.PI * (a + (b - a) * u) / SR; x[i] = .3 * (Math.sin(p) + .5 * Math.sin(2 * p) + .3 * Math.sin(3 * p)); } return x; };
  eq([T.ende(T.pitch(glide(120, 190), SR)).d, T.ende(T.pitch(glide(150, 90), SR)).d, T.ende(T.pitch(glide(220, 340), SR)).d, T.ende([]).d], ['up', 'down', 'up', ''], '끝의 방향');
  eq([T.resample(tone(1, 200, .3), 48000, 16000).length, T.resample(tone(1, 200, .3), 16000, 16000).length], [Math.floor(SR / 3), SR], '표본 수 바꾸기');
}

/* ── 원어민 기준표(data/mass.js) ── */
{
  const L = window.AUS_MASS ? window.AUS_MASS.split('\n') : [], m = T.mass(window.AUS_MASS), W = {}, S = {};
  D.units.forEach(u => { u.w.forEach(x => { W[T.plain(x[0])] = x[0]; }); u.s.forEach(x => { S[x[0]] = 1; }); });
  eq(Object.keys(m).length, L.length, '한 줄에 글 하나');
  Object.keys(m).forEach(t => {
    const many = /\s/.test(t), k = Object.keys(m[t].b).map(Number);
    ok(W[t] || S[t], '기준표의 글이 자료에 있음: ' + t);
    ok(!many || m[t].n === t.split(' ').length, '낱말 수: ' + t);
    ok(k.length && k.every(i => i >= 0 && i < m[t].n && m[t].b[i] >= 0 && m[t].b[i] < 90), '차례와 점수: ' + t);
    ok(many || !W[t] || W[t].indexOf('|') < 0 || !!T.align(T.segs(W[t]), Array(m[t].n).fill(1)), '소리 수가 표기와 맞음: ' + W[t] + ' ' + m[t].n);
  });
  let h = 2166136261; for (const b of Buffer.from(L.join('\n'))) { h ^= b; h = Math.imul(h, 16777619) >>> 0; }
  if (process.argv.includes('mass')) console.log('기준표 ' + L.length + '줄 · 확인 ' + h.toString(16) + ' (tools/probe.html 의 「확인」과 같아야 함)');
}

/* ── 자료 ── */
const all = {}, voices = ['f', 'm'], need = t => { all[T.slug(t)] = t; };
const TEXT = /^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß ,.?!'-]{0,89}$/;      /* 채점 서버(aus.js)가 받는 글 */
eq(D.units.map(u => u.id).filter((x, i, a) => a.indexOf(x) !== i), [], '소리 id 는 하나씩');
D.units.forEach(u => {
  const w = u.id + ': ';
  ok(D.groups.some(g => g[0] === u.g) && u.zg && u.t && u.de && u.k && u.sum && u.dif && u.how.length > 1 && u.ipa.length, w + '빠진 것이 없음');
  u.mund.forEach(m => { let s = ''; try { s = M.svg(m[0], m[1]); } catch (e) {} ok(/^<svg/.test(s), w + '입 안 그림 ' + m[0]); });
  ok(u.p.length >= 8, w + '듣기 문제가 여덟 개 이상');
  u.p.forEach(p => {
    if (u.q === 'silben') { const v = T.segs(p[0]).filter(s => /[aeiouyäöü]/i.test(s.t)).length; ok(p.length === 3 && p[2] >= 1 && p[2] <= 4 && v === p[2], w + '음절 수 ' + p[0] + ' ' + v); need(T.plain(p[0])); }
    else if (u.q === 'akzent') { ok(p.length === 3 && p[2] >= 0 && p[2] < p[0].split('-').length, w + '강세 자리 ' + p[0]); need(p[0].replace(/-/g, '')); }
    else { ok(p.length === 4 && p.every(Boolean) && T.slug(T.plain(p[0])) !== T.slug(T.plain(p[2])), w + '두 낱말 ' + p); need(T.plain(p[0])); need(T.plain(p[2])); }
  });
  u.rule.forEach(r => r[1].forEach(x => need(T.plain(x))));
  ok(u.id === 'melodie' ? !u.w.length : u.w.length === 10, w + '낱말 열 개');
  u.w.forEach(x => { need(T.plain(x[0])); ok(x[1] && TEXT.test(T.plain(x[0])), w + '낱말 ' + x[0]); ok(x[0].indexOf('|') < 0 || T.segs(x[0]).some(s => s.z), w + '연습할 소리 표시 ' + x[0]); });
  ok(u.s.length >= 4, w + '문장이 네 개 이상');
  u.s.forEach(x => {
    need(x[0]); ok(x[1] && TEXT.test(x[0]) && /[.?!]$/.test(x[0]), w + '문장 ' + x[0]);
    const ws = x[0].split(' ').map(y => y.replace(/[.,?!]/g, '')); (x[2] || '').split(' ').forEach(k => ok(ws.indexOf(k) >= 0, w + '밑줄 낱말 ' + k + ' / ' + x[0]));
  });
});
{
  const have = new Set(fs.readdirSync(AUDIO)), miss = [];
  Object.keys(all).forEach(s => voices.forEach(v => { if (!have.delete(s + '-' + v + '.mp3')) miss.push(s + '-' + v); }));
  have.delete('probe.wav');
  eq([miss, [...have]], [[], []], '음성이 빠지거나 남지 않음(글 ' + Object.keys(all).length + '개)');
}

/* ── 채점 서버와 맞는지 ── */
(async () => {
  const srv = path.join(APP, '..', 'tools', 'counter-worker', 'aus.js');
  if (fs.existsSync(srv)) {
    const { wavSecs } = await import(srv), w = new Uint8Array(T.wav(tone(1.5, 200, .3), SR));
    ok(near(wavSecs(w), 1.5, .001), '서버가 화면의 WAV 를 읽음');
    ok(near(wavSecs(new Uint8Array(fs.readFileSync(path.join(AUDIO, 'probe.wav')))), 1.4, .7), '점검용 음성의 형식');
  }
  let ff = true;
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch (e) { ff = false; }
  if (ff) {
    const u = D.units.find(x => x.id === 'melodie'), S = [], up = t => /\?$/.test(t) && !/^(Wo|Wann|Was|Wer|Wie)\b/.test(t);
    u.p.forEach(p => S.push([p[0], 'down'], [p[2], 'up'])); u.s.forEach(s => S.push([s[0], up(s[0]) ? 'up' : 'down']));
    voices.forEach(v => S.forEach(([t, want]) => {
      const b = execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(AUDIO, T.slug(t) + '-' + v + '.mp3'), '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 1e8 });
      eq(T.ende(T.pitch(T.trim(new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), SR).x, SR)).d, want, '멜로디 ' + v + ' ' + t);
    }));
  } else console.log('ffmpeg 가 없어 음성의 멜로디는 재지 않았습니다');
  console.log('ton.test: ' + (bad ? bad + '개 실패, ' : '') + (n - bad) + '개 통과');
  process.exit(bad ? 1 : 0);
})();
