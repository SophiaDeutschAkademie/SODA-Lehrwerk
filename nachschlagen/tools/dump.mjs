/* 찾아보기(nachschlagen/)가 쓰는 자료를 각 앱의 파일에서 읽어 JSON 하나로 내보냅니다.
   build.py 가 부릅니다: node nachschlagen/tools/dump.mjs > 파일.json
   앱의 자료 파일을 그대로 실행해서 읽으므로, 앱에서 자료를 고치면 여기는 고칠 것이 없습니다. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const ls = p => fs.readdirSync(path.join(ROOT, p)).sort();

/* 앱 index.html 안에서 가장 큰 스크립트(자료가 든 스크립트)를 찾습니다 */
function bigScript(p) {
  let best = '';
  for (const m of rd(p).matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)) if (m[2].length > best.length) best = m[2];
  return best;
}
/* src 를 실행하고 names 에 적은 이름의 값을 돌려줍니다. const 로 만든 이름도 읽을 수 있게 끝에 붙여 꺼냅니다 */
function grab(src, names, before = '') {
  const ctx = { console, window: {}, document: { querySelector() { return null; } } };
  vm.createContext(ctx);
  vm.runInContext(before + '\n' + src + '\n;globalThis.__out={' + names.map(n => JSON.stringify(n) + ':' + n).join(',') + '}', ctx, { filename: 'nachschlagen-dump' });
  return ctx.__out;
}
function loadWindow(files) {
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(rd(f), ctx, { filename: f });
  return ctx.window;
}
function until(src, end) {
  const i = src.indexOf(end);
  if (i < 0) throw new Error('자료의 끝을 찾지 못했습니다: ' + end);
  return src.slice(0, i);
}

const out = {};

/* 전치사: 항목 · 비교 · 자세한 설명 · 그림 */
{
  const g = grab(until(bigScript('praepositionen/index.html'), 'const QZ'), ['P', 'PAIRS', 'DETAIL', 'svg']);
  out.praep = { P: g.P, PAIRS: g.PAIRS, DETAIL: g.DETAIL, svg: {} };
  for (const e of g.P) { const k = e.k || e.p; out.praep.svg[k] = String(g.svg(k)); }
}
/* 전철 */
{
  const src = ls('praefixe/src/daten').filter(f => f.endsWith('.js') && !/quiz/.test(f)).map(f => rd('praefixe/src/daten/' + f)).join('\n');
  const g = grab(src, ['P', 'F', 'V', 'IL'], 'const P=[],F=[],V=[],Q=[],IL={};');
  out.praefixe = g;
}
/* 표현 카드의 여덟 묶음 */
{
  const A = loadWindow(['redemittel', 'msg', 'muster', 'mir', 'genitiv', 'redewendung', 'adjektiv', 'business'].map(k => 'ausdruecke/data/' + k + '.js')).AUSD;
  out.muster = { groups: A.muster.groups, cards: A.muster.cards, pairs: A.muster.pairs };
  out.genitiv = { groups: A.genitiv.groups, cards: A.genitiv.cards, forms: A.genitiv.forms, pairs: A.genitiv.pairs };
  out.mir = { groups: A.mir.groups, cards: A.mir.cards, forms: A.mir.forms, pairs: A.mir.pairs };
  out.redewendung = { groups: A.redewendung.groups, cards: A.redewendung.cards, syn: A.redewendung.syn };
  out.adjektiv = { groups: A.adjektiv.groups, cards: A.adjektiv.cards, pairs: A.adjektiv.pairs };
  out.redemittel = { cards: A.redemittel.cards, reaction: A.redemittel.reaction };
  out.kuerze = { chapters: A.msg.chapters, cards: A.msg.cards };
  out.business = { chapters: A.business.chapters, cards: A.business.cards };
}

/* 레벨별 훈련 앱 */
out.sprech = loadWindow(['a1', 'a2', 'b1', 'b2', 'c1', 'mz'].map(l => 'sprechtraining/data/' + l + '.js')).DIALOG_DATA;
out.schreib = loadWindow(['schreibtraining/data/chapters.js']).SCHREIB_DATA;
out.lese = loadWindow(['a1', 'a2', 'b1', 'b2', 'c1'].map(l => 'lesetraining/data/' + l + '.js')).LESE_DATA;
out.nuance = loadWindow(ls('nuancentraining/data').filter(f => f.endsWith('.js')).map(f => 'nuancentraining/data/' + f)).NU_SETS;
out.voka = loadWindow(['vokalab/data/words.js']).VOKA_DATA;
/* Vokalab 의 결합 표현(cat 이 kombi 인 레벨): 동사와 전치사 vmp · 명사와 동사 nvv 를 { 레벨: [[표제, 뜻, 예문, 해석, 의문사 | 바꿔 쓰는 말]] } 로. 표제의 격은 + A 를 + Akk. 로 풀어 적음 */
for (const [k, g] of [['vmp', 'verben'], ['nvv', 'nomen']]) {
  out[k] = {};
  for (const L of out.voka.levels) if (L.cat === 'kombi' && L.grp === g) for (const w of L.words)
    (out[k][w.lv] = out[k][w.lv] || []).push([w.de.replace(/\|/g, '').replace(/ \+ ([ADG])$/, (m, c) => ' + ' + { A: 'Akk.', D: 'Dat.', G: 'Gen.' }[c]), w.ko.replace(/ · \[[^\]]+\]$/, ''), w.ex, w.exKo, w.wo || (w.syn || []).join(' / ').replace(/\|/g, '')]);
}
out.verben = loadWindow(['formentrainer/assets/data.js']).FTD.verbs;

/* 발음 훈련의 소리 23가지와 입 안 그림 */
{
  const A = loadWindow(['aussprachetraining/data/laute.js']).AUS_DATA;
  const M = loadWindow(['aussprachetraining/assets/mund.js']).AusMund;
  out.laute = { units: A.units, svg: {} };
  for (const u of A.units) for (const [n] of u.mund || []) out.laute.svg[n] = M.svg(n, '');
}
/* 듣기 훈련의 세트(자료는 앱 index.html 안의 routine-data) */
{
  const m = rd('hoertraining/index.html').match(/<script type="application\/json" id="routine-data">([\s\S]*?)<\/script>/);
  const R = JSON.parse(m[1]);
  out.hoer = R.sections.map(s => {
    if (s.items.length !== 1) throw new Error('듣기 세트에 지문이 하나가 아닙니다: ' + s.id);
    const i = R.items[s.items[0]];
    return { id: s.id, kurz: s.description, meta: s.meta, audio: i.audio, dur: i.dur, de: i.topic, ko: i.topicKo, lage: i.situation, plays: i.plays,
      lines: i.lines.map(l => ({ sp: l.sp, de: l.text, ko: l.ko, t: l.t })), voc: i.keyVocab, satz: i.keySentences,
      q: i.questions.filter(q => !q.isExample).map(q => ({ de: q.de, ko: q.ko, o: (q.options || []).map(o => o.t), a: q.answer, e: q.explain })) };
  });
}

/* 글 → 음성: 표현 카드, 말하기 훈련, 어린이 교재(부엉이 Sofi)의 음성을 글로 찾습니다(hand.py 의 pfad) */
{
  const M = {}, T = loadWindow(['ausdruecke/data/ton.js']).AUSD_TON;
  for (const lv in out.sprech) for (const d of out.sprech[lv]) d.turns.forEach((t, i) => { M[t.de] = M[t.de] || `sprechtraining/assets/audio/${lv.toLowerCase()}-${String(d.no).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}.mp3`; });
  for (const t in T) M[t] = `ausdruecke/audio/${T[t]}.mp3`;
  const K = { put(n, d) { for (const k in d.aud || {}) { const [wer, ...r] = k.split('|'), t = r.join('|'); if (wer === 'sofi' && !M[t]) M[t] = `kinder/audio/k${String(n).padStart(2, '0')}/${d.aud[k]}.mp3`; } } };
  for (const f of ls('kinder/data').filter(f => /^k\d+\.js$/.test(f))) vm.runInNewContext(rd('kinder/data/' + f), { KINDER: K });
  out.ton = M;
}

process.stdout.write(JSON.stringify(out));
