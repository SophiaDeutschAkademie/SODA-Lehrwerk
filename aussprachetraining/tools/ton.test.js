/* 발음 훈련의 자료와 소리 계산(assets/ton.js)을 시험합니다.   node aussprachetraining/tools/ton.test.js
   ffmpeg 가 있으면 실제 음성으로 「문장의 멜로디」의 방향을 재는 것까지 봅니다. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const APP = path.dirname(__dirname), AUDIO = path.join(APP, 'audio');
const T = require('../assets/ton.js');
global.window = {};
require('../data/laute.js');
require('../data/texte.js');
require('../data/mass.js');
require('../data/zeit.js');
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
  const G = t => t.split(' ').map(x => [x, 90, '', []]), M2 = (a, b) => T.match(a.split(' '), G(b)).map(x => x && x[0]);
  eq(M2('Brot und Käse und Milch', 'brot käse und milch'), ['brot', null, 'käse', 'und', 'milch'], '빠진 낱말 하나 때문에 뒤의 같은 낱말로 건너뛰지 않음');
  eq(M2('Das ist gut, und das ist neu.', 'das äh ist gut und ist neu'), ['das', 'ist', 'gut', 'und', null, 'ist', 'neu'], '글에 없는 말이 섞여도 가장 많이 이어지게');
  eq(M2('Um 24 Uhr im Café', 'um vierundzwanzig uhr im kaffee'), ['um', 'vierundzwanzig', 'uhr', 'im', 'kaffee'], '서버가 다르게 적은 낱말은 자리로');
  eq([M2('ja nein', ''), M2('Café am See', 'cafe am see schön')], [[null, null], ['cafe', 'am', 'see']], '빈 답, é');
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
  eq(T.fair('In der Stadt.', J(73, [['In', 100, '', []], ['der', 80, '', []], ['Stadt', 40, 'm', []]]), m), J(100, [['In', 100, '', []], ['der', 100, '', []], ['Stadt', -1, 'm', []]]), '문장: 낱말마다. 원어민도 50점이 안 되는 낱말은 재지 않음(-1)');
  eq(T.fair('In der Stadt.', J(60, [['In', 60, '', []], ['der', 80, '', []], ['Stadt', 40, 'm', []]]), m).s[0], 80, '재지 않는 낱말은 나머지의 평균으로 셈');
  eq(T.fair('Kunst.', J(70, [['Kunst', 70, '', [100, 90, 20, 80]]]), { 'Kunst.': { n: 4, b: { 2: 30, 3: 80 } } }), J(94, [['Kunst', 94, '', [100, 90, -1, 100]]]), '낱말: 재지 못하는 소리는 나머지의 평균으로 셈');
  eq([T.align(T.segs('Z|*ei|t'), [90, -1, 60, 50, 80]), T.align(T.segs('T|*ü|r'), [-1, 40, 80])], [[90, 50, 80], [-1, 40, 80]], '재지 못하는 소리와 짝이면 다른 쪽');
  const z = T.zeit('a1-1-1|5 30 52 90|4 28 60 95|1=80,2=30\na1-1-2|1 2 3|1 2 4|\nkaputt|1');
  eq(z, { 't/a1-1-1': { f: [5, 30, 52, 90], m: [4, 28, 60, 95], n: 3, b: { 1: 80, 2: 30 } }, 't/a1-1-2': { f: [1, 2, 3], m: [1, 2, 4], n: 2, b: {} } }, '문단 음성을 잰 값 읽기');
  eq(T.fair('In der Stadt.', J(73, [['In', 100, '', []], ['der', 80, '', []], ['Stadt', 40, '', []]]), z, 't/a1-1-1').w.map(x => x[1]), [100, 100, -1], '이름으로 찾은 기준');
  const o = [['in', 90, '', []], ['der', 40, '', []], ['stadt', 10, '', []], null, ['gut', 0, 'o', []]];
  eq([T.fairAll(['t/a1-1-1', 't/a1-1-2'], ['In der Stadt.', 'Sehr gut.'], o, z), o.map(x => x && x[1])], [35, [90, 50, -1, null, 0]], '문단: 기준을 맞추고 평균. 빠진 낱말은 0점, 재지 못하는 낱말은 뺌');
  eq([T.score([]), T.score([['x', -1, '', []]])], [0, 0], '잴 낱말이 없음');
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

/* ── 문단 낭독: 나누기와 이어 붙이기 ── */
{
  const say = (sec, a) => tone(sec, 150, a || .2), L = (...a) => T.lese(join(...a), SR), sum = p => p.map(x => +(x.x.length / SR).toFixed(2));
  let o = L(still(1), say(2), still(1.5), say(1), still(.2), say(1), still(2));
  ok(o.ok && near(o.secs, 5.7, .05) && near(o.x.length / SR, 6.1, .06), '오래 쉬어도 끝까지 남김: ' + o.secs + ' · ' + o.x.length / SR);
  ok(o.rest.length === 1 && near(o.rest[0][1] - o.rest[0][0], 1.5, .03) && near(o.rest[0][0], 2.15, .03), '0.3초 넘게 쉰 곳: ' + JSON.stringify(o.rest));
  ok(o.parts.length === 1 && near(o.parts[0].x.length / SR, 6.1 - .8, .06) && o.parts[0].map.length === 2, '오래 쉰 곳은 0.7초로 줄여 보냄: ' + sum(o.parts));
  ok(near(T.inAll(o.parts[0].map, 1), 1, .001) && near(T.inAll(o.parts[0].map, 4), 4.8, .03), '보낸 소리의 때를 낭독의 때로: ' + T.inAll(o.parts[0].map, 4));
  o = L(still(.4), tone(.03, 900, .9), still(1.2), say(1.5, .1), still(1), tone(.04, 900, .9), still(.5));
  ok(near(o.secs, 1.5, .05), '멀리 떨어진 딸깍 소리는 뺌: ' + o.secs);
  ok(!L(still(3)).ok && !L(join(still(1), tone(.03, 900, .001), still(1))).ok, '소리가 없음');
  { const x = join(still(.3), say(3, .02), still(.3)), v = Math.max(...x); x[Math.round(1.5 * SR)] = .95; const q = Math.max(...T.lese(x, SR).x.slice(0, SR)); ok(near(q, v * 12, .01), '마이크를 친 소리 하나가 있어도 작은 말소리를 키움(12배까지): ' + q); }
  /* 긴 낭독: 28초까지 나누고, 가장 오래 쉰 자리에서 */
  o = L(still(.5), say(9), still(.5), say(9), still(.6), say(6), still(.4), say(9), still(.5), say(5), still(.5));
  eq(o.parts.length, 2, '40초는 두 토막'); ok(near(o.parts[0].x.length / SR, 18.95, .1) && o.parts.every(p => p.x.length / SR <= 28.01), '가장 오래 쉰 자리(0.6초)에서 나눔: ' + sum(o.parts));
  ok(near(sum(o.parts).reduce((a, b) => a + b), o.x.length / SR, .05), '빠지는 곳이 없음'); ok(near(T.inAll(o.parts[1].map, 0), 18.95, .1), '둘째 토막의 처음');
  o = L(still(.5), say(70), still(.5)); ok(o.parts.length === 3 && o.parts.every(p => p.x.length / SR <= 28.01) && near(sum(o.parts).reduce((a, b) => a + b), 70.4, .1), '쉬지 않고 읽어도 나눔: ' + sum(o.parts));
  o = L(...Array.from({ length: 12 }, () => [say(4), still(3)]).flat()); ok(o.parts.length === 2 && o.parts.every(p => p.x.length / SR <= 28.01) && near(o.secs, 12 * 7 - 3, .1), '많이 쉬면 쉰 만큼 덜 보냄: ' + sum(o.parts));
  { let good = true; for (let k = 0; k < 40; k++) { const a = [still(.5)]; for (let i = 0; i < 6 + k % 9; i++) a.push(say(1 + (k * 7 + i * 13) % 11), still(.1 + ((k * 3 + i * 5) % 14) / 10)); const q = L(...a), t = sum(q.parts);
      good = good && q.ok && t.every(x => x <= 28.05) && t.length === Math.ceil(t.reduce((x, y) => x + y, 0) / 28 - .01); } ok(good, '여러 길이의 낭독: 모두 28초까지, 토막 수는 가장 적게'); }
  /* 어디까지 읽었나 */
  const g = t => t.split('').map(c => c === '.' ? null : ['x', 90, c === 'o' ? 'o' : '', []]);
  eq(['xxxxx', 'xxxooo', 'xxoxxooooooox', 'oooxxxx', 'xxxoooxxxxx', 'ooo', '...', '', 'xx.x..'].map(t => T.reach(g(t))), [5, 3, 5, 7, 11, 0, 0, 0, 4], '토막이 글의 어디까지인지');
  /* 멈춘 곳 */
  const w = 'Ich gehe heute, weil es regnet, nicht aus. Und du?'.split(' '), at = w.map((x, i) => [x, 90, '', [], i, i + .5]);
  eq(T.stops(w, at, [[.5, 1.0], [1.5, 1.8], [2.5, 3.4], [4.5, 5.2], [7.5, 8.4]], []), [0, 4], '문장 부호 앞이 아닌 곳에서 0.45초 넘게 멈춤');
  eq(T.stops(w, at, [[.5, 1.0], [4.5, 5.2]], [4]), [0], '모범 음성도 쉬는 자리는 뺌');
  eq(T.stops(w, at.map((x, i) => i === 4 ? ['es', 0, 'o', []] : i > 7 ? null : x), [[3.5, 5.2], [7.5, 9]], []), [3], '빠진 낱말은 건너뜀, 마지막 낱말 뒤는 멈춘 것이 아님');
}

/* ── 원어민 기준표(data/mass.js) ── */
{
  const L = window.AUS_MASS ? window.AUS_MASS.split('\n') : [], m = T.mass(window.AUS_MASS), W = {}, S = {};
  D.units.forEach(u => { u.w.forEach(x => { W[T.plain(x[0])] = x[0]; }); u.s.forEach(x => { S[x[0]] = 1; }); }); window.AUS_TEXTE.texte.forEach(t => t.s.forEach(x => { S[x[0]] = 1; }));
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
const TEXT = /^[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüßé ,.?!'-]{0,599}$/;      /* 채점 서버(aus.js)가 받는 글 */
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
/* 레벨별 문단(data/texte.js) */
{
  const X = window.AUS_TEXTE, lv = X.levels.map(l => l[0]), ids = X.texte.map(t => t.id), have = new Set(fs.readdirSync(path.join(AUDIO, 't'))), miss = [], once = {}, Z = T.zeit(window.AUS_ZEIT);
  eq([lv, ids.filter((x, i) => ids.indexOf(x) !== i)], [['a1', 'a2', 'b1', 'b2', 'c1'], []], '레벨과 문단 id');
  lv.forEach(l => { const t = ids.filter(x => x.startsWith(l + '-')); ok(t.length >= 6 && t.every((x, i) => x === l + '-' + (i + 1)), l + ': 문단이 여섯 개 이상, 번호는 차례대로'); });
  X.texte.forEach(t => {
    const w = t.id + ': ', all = t.s.map(x => x[0]).join(' ');
    ok(t.t && t.de && t.z.length && t.z.every(z => D.units.some(u => u.id === z)) && t.tip.length > 1 && t.s.length >= 4, w + '빠진 것이 없음');
    ok(TEXT.test(all) && all.split(' ').length <= 80, w + '문단 전체를 채점 서버가 받음 ' + all.length);
    t.tip.forEach(x => ok(x.replace(/\{[^{}]+\}/g, '').search(/[{}]/) < 0, w + '요령의 묶음표 ' + x));
    t.s.forEach((x, i) => {
      ok(x.length === 4 && x[1] && TEXT.test(x[0]) && !/\|/.test(x[0]) && /[.?!]$/.test(x[0]) && !once[x[0]], w + '문장 ' + x[0]); once[x[0]] = 1;
      { const q = x[0].split(' '), p = [-1, ...x[3], q.length - 1], z = Z['t/' + t.id + '-' + (i + 1)]; ok(p.every((k, j) => !j || k > p[j - 1]) && p.slice(1).every((k, j) => k - p[j] <= 8), w + '쉬는 자리는 차례대로, 여덟 낱말 안에 하나 ' + x[3] + ' ' + x[0]);
        ok(z && z.n === q.length && z.m.length === z.f.length && [z.f, z.m].every(v => v.every((y, j) => !j || y >= v[j - 1])) && Object.keys(z.b).every(k => +k < z.n && z.b[k] < 90), w + '음성을 잰 값 ' + x[0]); }
      const ws = x[0].split(' ').map(y => y.replace(/[.,?!]/g, '')); x[2].split(' ').filter(Boolean).forEach(k => ok(ws.indexOf(k) >= 0, w + '밑줄 낱말 ' + k + ' / ' + x[0]));
      voices.forEach(v => { if (!have.delete(t.id + '-' + (i + 1) + '-' + v + '.mp3')) miss.push(t.id + '-' + (i + 1) + '-' + v); });
    });
  });
  eq([miss, [...have]], [[], []], '문단의 음성이 빠지거나 남지 않음');
  eq(Object.keys(Z).length, Object.keys(once).length, '음성을 잰 값은 문장마다 한 줄');
}
{
  const have = new Set(fs.readdirSync(AUDIO).filter(f => f !== 't')), miss = [];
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
