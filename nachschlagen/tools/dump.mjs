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
/* 표현 카드의 다섯 묶음 */
{
  const A = loadWindow(['verben', 'nomen', 'redemittel', 'msg', 'business'].map(k => 'ausdruecke/data/' + k + '.js')).AUSD;
  out.vmp = A.verben.cards;
  out.nvv = A.nomen.cards;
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
out.verben = loadWindow(['formentrainer/assets/data.js']).FTD.verbs;

process.stdout.write(JSON.stringify(out));
