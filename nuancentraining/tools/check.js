#!/usr/bin/env node
/* SODA Nuancentraining 세트 내용 점검.

   node nuancentraining/tools/check.js            모든 세트(data/*.js)를 점검합니다. 오류가 있으면 끝날 때 1을 돌려줍니다.
   node nuancentraining/tools/check.js --de gut   그 세트의 독일어 문장만 한 줄씩 찍습니다(소리 내어 읽으며 교정할 때).
   node nuancentraining/tools/check.js --fmt      모든 세트 파일을 같은 줄 모양으로 다시 적습니다(내용은 그대로).
   node nuancentraining/tools/check.js --voka Grund Ursache anfragen
                                                  단어마다 Vokalab 레벨을 찍습니다(없으면 '-'). 새 세트의 단어를 단계에 나눌 때 씁니다.

   보는 것
   - 세트 구조: 단계 a·b1·b2·c1, 단계마다 카드 3~5개 · 문제 6~7개(단어를 더할 때는 문제를 맨 뒤에 덧붙임 — 그래야 옛 기록의 문제 번호가 그대로 맞음) · 바꿔 쓰기 2개, 기본 단어는 첫 단계 첫 카드 하나
   - 카드: 동사는 변화(forms), 명사는 관사(art)와 복수(pl), 기본 단어가 아니면 더해진 뜻(plus), 예문 강조(<b>)
   - 단어 레벨: ../vokalab/data/words.js 의 레벨별 단어장(A1–C1)에서 찾음. "(sich) ändern", "gewähren + D" 처럼 적힌 표제어는 ändern, gewähren 으로 찾고,
     재귀동사 카드는 voka 에 sich 를 뺀 표제어를 적음. 레벨보다 앞 단계에 나오면 오류. 없는 단어(분야별 단어장에만 있는 단어 포함)는 neu: true 가 있어야 함
   - 문제: 유형마다 필요한 칸, 오답마다 풀이(why), 정답 선지가 혼자 눈에 띄게 길지 않은지
   - 단계마다 새 단어가 그 단계의 문제나 바꿔 쓰기에서 한 번은 답이 되는지(풀이·정답 선지·모범 문장에서 단어를 찾음)
   - 바꿔 쓰기: 모범 문장은 key 를 통과하고, 바탕 문장은 통과하지 않는지(앱과 같은 판정)
   - 한국어 설명이 해요체인지('~다.' 끝맺음 찾기) */
'use strict';
const fs = require('fs');
const path = require('path');

const APP = path.dirname(__dirname);
const DATA = path.join(APP, 'data');
const WORDS = path.join(APP, '..', 'vokalab', 'data', 'words.js');
/* Vokalab에서 더 높은 레벨로 옮긴 단어(2026.12.23)인데 이미 올린 단계에 있는 카드: 단어 → 단계.
   카드를 다른 단계로 옮기면 학생 기록의 문제 번호가 어긋나므로 그 단계에 그대로 둡니다 */
const MOVED_UP = { albern: 'a', 'Gemüt': 'b2' };
const args = process.argv.slice(2);
const deOnly = args[0] === '--de' ? args[1] : null;
const fmt = args[0] === '--fmt';
const vokaAsk = args[0] === '--voka' ? args.slice(1) : null;

const RANK = { a12: 0, b1: 1, b2: 2, c1: 3 }, STAGE = { a: 0, b1: 1, b2: 2, c1: 3 };
const TAGS = ['base', 'manner', 'degree', 'stance', 'scope', 'register', 'frame'];
const strip = s => String(s).replace(/<[^>]+>/g, '');

/* ── Vokalab 표제어 → 가장 낮은 레벨 (레벨 구분 없는 분야 단어는 보지 않음) ── */
/* 표제어 뒤의 전치사 표시를 떼어 냄. 움라우트도 글자로 세도록 \b 대신 유니코드 글자 검사를 씀(gegenüber 의 gegen 을 전치사로 보지 않게) */
const PREP = /\s+(?:(?:auf|über|an|von|mit|zu|für|um|nach|bei|vor|aus|in|gegen|unter|als)(?![\p{L}\p{N}_])|\+\s*(?=[\p{L}\p{N}_])).*$/u;
function headOf(de) {
  let h = de.replace(/^\((sich|sich \(D\)|sich \(A\))\)\s+/, '').split(/[,/(]/)[0].replace(/\|/g, '').trim();
  h = h.replace(/^(sich|der|die|das)\s+/, '');
  return h.replace(PREP, '').trim();
}
function vokaIndex() {
  const idx = {};
  let level = null;
  for (const line of fs.readFileSync(WORDS, 'utf8').split('\n')) {
    const m = line.match(/^\{"id":"([a-z0-9]+)"/);
    if (m && line.includes('"words":[')) { level = m[1]; continue; }
    if (!(level in RANK)) continue;
    const d = line.match(/"de":"([^"]*)"/);
    if (!d) continue;
    const h = headOf(d[1]);
    if (h && (!(h in idx) || RANK[level] < RANK[idx[h]])) idx[h] = level;
  }
  return idx;
}

if (vokaAsk) {
  const V = vokaIndex(), low = {};
  for (const k in V) if (!(k.toLowerCase() in low)) low[k.toLowerCase()] = V[k];
  /* 대소문자만 다른 낱말로 찾았으면 '?' 를 붙임(wagen ↔ der Wagen 처럼 다른 단어일 수 있음) */
  console.log(vokaAsk.map(w => w + ':' + (V[w] || (low[w.toLowerCase()] ? low[w.toLowerCase()] + '?' : '-'))).join('  '));
  process.exit(0);
}

/* ── 바꿔 쓰기 판정: assets/app.js 의 keyRe·hasKey 와 같아야 합니다 ── */
function keyRe(part) {
  const open = part.endsWith('*'); if (open) part = part.slice(0, -1);
  const p = part.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/ä/g, '(?:ä|ae)').replace(/ö/g, '(?:ö|oe)').replace(/ü/g, '(?:ü|ue)').replace(/ß/g, '(?:ß|ss)');
  return new RegExp('(^|[^a-zäöüß])' + p + (open ? '[a-zäöüß]*' : '') + '(?=$|[^a-zäöüß])', 'g');
}
function hasKey(text, parts) {
  const t = String(text).toLowerCase().normalize('NFC'); let from = 0;
  for (const part of parts) { const re = keyRe(part); re.lastIndex = from; const m = re.exec(t); if (!m) return false; from = m.index + m[0].length; }
  return true;
}
/* 해요체·합니다체가 아닌 '~다.' 끝맺음 찾기 */
function plainEnding(s) {
  return String(s).split(/(?<=[.!?])\s+/).some(x => /[가-힣]다[.!]?$/.test(x.trim()) && !/니다[.!]?$/.test(x.trim()));
}

/* ── 세트 읽기 ── */
function readSet(file) {
  const win = {};
  new Function('window', fs.readFileSync(file, 'utf8'))(win);
  if (!win.NU_SETS || win.NU_SETS.length !== 1) throw new Error('세트는 파일 하나에 하나');
  return win.NU_SETS[0];
}
const files = fs.readdirSync(DATA).filter(f => f.endsWith('.js')).sort();
const NU_SETS = [];
for (const f of files) {
  try {
    const st = readSet(path.join(DATA, f));
    if (st.id + '.js' !== f) { console.log('!! ' + f + ': 파일 이름과 id(' + st.id + ')가 다름'); process.exitCode = 1; }
    NU_SETS.push(st);
  } catch (e) { console.log('!! ' + f + ' 읽기 실패: ' + e.message); process.exitCode = 1; }
}

/* ── --fmt: 같은 줄 모양으로 다시 적기 ── */
if (fmt) {
  const q = v => JSON.stringify(v);
  const arr = a => '[' + a.map(q).join(', ') + ']';
  const obj = o => '{ ' + Object.keys(o).map(k => k + ': ' + q(o[k])).join(', ') + ' }';
  const kv = (o, keys) => keys.filter(k => o[k] !== undefined).map(k => k + ': ' + (Array.isArray(o[k]) ? arr(o[k]) : (typeof o[k] === 'object' ? obj(o[k]) : q(o[k])))).join(', ');
  const known = (o, keys, where) => Object.keys(o).forEach(k => { if (!keys.includes(k)) throw new Error('모르는 칸 ' + k + ' (' + where + ')'); });
  const canon = v => Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : (v && typeof v === 'object') ? '{' + Object.keys(v).sort().map(k => q(k) + ':' + canon(v[k])).join(',') + '}' : q(v);
  for (const set of NU_SETS) {
    const L = ['/* 세트: ' + set.word + ' (' + set.ko + ') */', 'window.NU_SETS = window.NU_SETS || [];', 'window.NU_SETS.push({'];
    known(set, ['id', 'pos', 'word', 'art', 'ko', 'intro', 'lineKo', 'line', 'levels'], set.id);
    L.push('  ' + kv(set, ['id', 'pos', 'word', 'art', 'ko']) + ',', '  intro: ' + q(set.intro) + ',', '  lineKo: ' + q(set.lineKo) + ',', '  line: [');
    set.line.forEach((x, i) => { known(x, ['c', 'de', 'ko'], set.id + ' line'); L.push('    { ' + kv(x, ['c', 'de', 'ko']) + ' }' + (i < set.line.length - 1 ? ',' : '')); });
    L.push('  ],', '  levels: [');
    set.levels.forEach((lv, li) => {
      known(lv, ['id', 'code', 'add', 'cards', 'qs', 'rws'], set.id + ' ' + lv.id);
      L.push('  { ' + kv(lv, ['id', 'code', 'add']) + ',', '    cards: [');
      lv.cards.forEach((c, i) => {
        known(c, ['w', 'art', 'pl', 'forms', 'voka', 'tags', 'neu', 'ko', 'plus', 'nu', 'frame', 'ex', 'exKo', 'vsT', 'vs'], set.id + ' ' + c.w);
        const rows = ['{ ' + kv(c, ['w', 'art', 'pl', 'forms', 'voka', 'tags', 'neu', 'ko']) + ','];
        if (c.plus !== undefined) rows.push('  plus: ' + q(c.plus) + ',');
        rows.push('  nu: ' + q(c.nu) + ',', '  frame: ' + arr(c.frame) + ',');
        const last = kv(c, ['vsT', 'vs']);
        rows.push('  ' + kv(c, ['ex', 'exKo']) + (last ? ',' : ' }'));
        if (last) rows.push('  ' + last + ' }');
        L.push(rows.map(r => '      ' + r).join('\n') + (i < lv.cards.length - 1 ? ',' : ''));
      });
      L.push('    ],', '    qs: [');
      lv.qs.forEach((x, i) => {
        known(x, ['type', 'sit', 'ask', 'lo', 'hi', 'de', 'opts', 'ans', 'items', 'order', 'tag', 'fixed', 'exp', 'why', 'ko'], set.id + ' ' + lv.id + ' 문제 ' + (i + 1));
        const rows = [];
        if (x.type === 'order') rows.push('{ ' + kv(x, ['type', 'ask', 'lo', 'hi']) + ',', '  ' + kv(x, ['items', 'order', 'tag']) + ',', '  exp: ' + q(x.exp) + ' }');
        else if (x.type === 'pair' || x.type === 'reg') rows.push('{ ' + kv(x, ['type', 'ask']) + ',', '  ' + kv(x, ['opts', 'ans', 'tag']) + ',', '  exp: ' + q(x.exp) + ',', '  ko: ' + q(x.ko) + ' }');
        else {
          rows.push('{ ' + kv(x, ['type', 'sit', 'ask']) + ',', '  ' + kv(x, ['de', 'opts', 'ans', 'tag']) + ',');
          if (x.fixed !== undefined) rows.push('  fixed: ' + q(x.fixed) + ',');
          rows.push('  exp: ' + q(x.exp) + ',', '  why: ' + obj(x.why) + ',', '  ko: ' + q(x.ko) + ' }');
        }
        L.push(rows.map(r => '      ' + r).join('\n') + (i < lv.qs.length - 1 ? ',' : ''));
      });
      L.push('    ],', '    rws: [');
      lv.rws.forEach((x, i) => {
        known(x, ['base', 'cond', 'model', 'key', 'exp', 'ko'], set.id + ' ' + lv.id + ' 바꿔 쓰기 ' + (i + 1));
        L.push(['{ ' + kv(x, ['base', 'cond']) + ',', '  ' + kv(x, ['model', 'key']) + ',', '  ' + kv(x, ['exp', 'ko']) + ' }'].map(r => '      ' + r).join('\n') + (i < lv.rws.length - 1 ? ',' : ''));
      });
      L.push('    ]', '  }' + (li < set.levels.length - 1 ? ',' : ''));
    });
    L.push('  ]', '});', '');
    const text = L.join('\n'), file = path.join(DATA, set.id + '.js');
    const win = {}; new Function('window', text)(win);
    if (canon(win.NU_SETS[0]) !== canon(set)) { console.log('!! ' + set.id + ': 다시 적은 내용이 원래와 달라서 그대로 둠'); process.exitCode = 1; continue; }
    if (fs.readFileSync(file, 'utf8') !== text) { fs.writeFileSync(file, text); console.log('다시 적음  ' + set.id + '.js'); }
  }
  console.log('줄 모양 맞춤 끝. tools/build.py 를 실행해 ?v= 값을 맞추세요.');
  process.exit();
}

/* ── --de: 독일어 문장만 찍기 ── */
if (deOnly) {
  const st = NU_SETS.find(s => s.id === deOnly); if (!st) { console.log('세트 없음: ' + deOnly); process.exit(1); }
  for (const x of st.line) console.log('L ' + x.c + ' | ' + strip(x.de));
  for (const lv of st.levels) {
    console.log('== ' + lv.code);
    for (const c of lv.cards) console.log('C ' + (c.art ? c.art + ' ' : '') + c.w + (c.pl ? ', ' + c.pl : '') + (c.forms ? ' [' + c.forms + ']' : '') + ' | ' + c.frame.join(' · ') + ' | ' + strip(c.ex));
    lv.qs.forEach((q, i) => {
      if (q.type === 'order') console.log('Q' + (i + 1) + ' order | ' + q.order.join(' < '));
      else if (q.type === 'pair' || q.type === 'reg') console.log('Q' + (i + 1) + ' ' + q.type + ' | ' + q.opts.map((o, k) => (k === q.ans ? '●' : '○') + strip(o)).join(' | '));
      else if (q.type === 'frame') console.log('Q' + (i + 1) + ' frame | ✗ ' + strip(q.de) + ' → ' + strip(q.fixed) + ' | ' + q.opts.map((o, k) => (k === q.ans ? '●' : '○') + strip(o)).join(' '));
      else console.log('Q' + (i + 1) + ' pick | ' + q.de.replace('___', '[' + strip(q.opts[q.ans]) + ']') + ' | ✗ ' + q.opts.filter((o, k) => k !== q.ans).map(strip).join(', '));
    });
    lv.rws.forEach((w, i) => console.log('R' + (i + 1) + ' | ' + strip(w.base) + ' → ' + strip(w.model)));
  }
  process.exit(0);
}

/* ── 점검 ── */
const VOKA = vokaIndex();
let errors = 0, warns = 0;
const E = (w, m) => { errors++; console.log('  오류 [' + w + '] ' + m); };
const W = (w, m) => { warns++; console.log('  주의 [' + w + '] ' + m); };
const ids = new Set();
let allWords = 0, allQs = 0, allRws = 0;
for (const st of NU_SETS) {
  const at = st.id; let nWords = 0;
  console.log('■ ' + st.id + ' (' + st.pos + ') ' + st.word + ' — ' + st.ko);
  if (!/^[a-z][a-z0-9-]*$/.test(st.id)) E(at, '세트 id 는 영문 소문자·숫자·붙임표');
  if (ids.has(st.id)) E(at, '세트 이름 중복'); ids.add(st.id);
  if (!['verb', 'noun', 'adj'].includes(st.pos)) E(at, 'pos');
  for (const k of ['word', 'ko', 'intro', 'lineKo']) if (!st[k]) E(at, k + ' 없음');
  if (st.pos === 'noun' && !st.art) E(at, '명사 세트에 관사 없음');
  if (!Array.isArray(st.line) || st.line.length < 4) E(at, 'line 4줄 이상 필요');
  (st.line || []).forEach((x, i) => { if (!/<b>/.test(x.de)) E(at, 'line ' + i + ' 강조 없음'); if (plainEnding(x.ko)) W(at, 'line ' + i + ' 끝맺음: ' + x.ko); });
  if (plainEnding(st.intro)) W(at, 'intro 끝맺음');
  if (!st.levels || st.levels.map(l => l.id).join() !== 'a,b1,b2,c1') { E(at, '단계는 a,b1,b2,c1'); continue; }
  const seen = new Set();
  st.levels.forEach((lv, li) => {
    const L = at + ' ' + lv.code;
    if (!lv.add) E(L, 'add 없음');
    if (lv.cards.length < 3 || lv.cards.length > 5) E(L, '카드 수 ' + lv.cards.length);
    if (lv.qs.length < 6 || lv.qs.length > 7) E(L, '문제 수 ' + lv.qs.length);
    if (lv.rws.length !== 2) E(L, '바꿔 쓰기 수 ' + lv.rws.length);
    allQs += lv.qs.length; allRws += lv.rws.length;
    lv.cards.forEach((c, ci) => {
      const C = L + ' 카드 ' + c.w; nWords++;
      if (seen.has(c.w)) E(C, '단어 중복'); seen.add(c.w);
      for (const k of ['w', 'ko', 'nu', 'ex', 'exKo']) if (!c[k]) E(C, k + ' 없음');
      if (!Array.isArray(c.tags) || !c.tags.length || c.tags.some(t => !TAGS.includes(t))) E(C, 'tags');
      const base = (c.tags || []).includes('base');
      if (base !== (li === 0 && ci === 0)) E(C, '기본 단어는 첫 단계 첫 카드 하나');
      if (!base && !c.plus) E(C, 'plus 없음');
      if (!Array.isArray(c.frame) || !c.frame.length) E(C, 'frame 없음');
      if (!/<b>/.test(c.ex)) E(C, '예문 강조 없음');
      if (st.pos === 'verb' && !c.forms) E(C, '동사 변화 없음');
      if (st.pos === 'noun' && !c.art) E(C, '관사 없음');
      if (st.pos === 'noun' && c.pl === undefined) E(C, '복수형 없음');
      for (const k of ['nu', 'vs', 'exKo']) if (c[k] && plainEnding(c[k])) W(C, k + ' 끝맺음: ' + c[k]);
      const vk = c.voka || c.w;
      /* 명사 카드(Stolz)가 Vokalab에 소문자 낱말(stolz)로만 있으면 아는 단어로 봄. 반대(wagen ↔ der Wagen)는 다른 단어라 보지 않음 */
      const v = VOKA[vk] || (/^\p{Lu}/u.test(vk) ? VOKA[vk.toLowerCase()] : undefined);
      if (!v) { if (!c.neu) E(C, 'Vokalab에 없는데 새 단어 표시(neu)가 없음'); }
      else {
        if (RANK[v] > STAGE[lv.id] && MOVED_UP[c.w] !== lv.id) E(C, 'Vokalab ' + v + ' 단어가 앞 단계에 있음');
        if (c.neu) W(C, 'Vokalab ' + v + '에 있는데 새 단어 표시(neu)가 있음');
      }
    });
    lv.qs.forEach((q, qi) => {
      const Q = L + ' 문제 ' + (qi + 1);
      if (!['pick', 'pair', 'order', 'frame', 'reg'].includes(q.type)) { E(Q, 'type'); return; }
      if (!TAGS.includes(q.tag) || q.tag === 'base') E(Q, 'tag');
      if (!q.exp) E(Q, 'exp 없음'); else if (plainEnding(q.exp)) W(Q, 'exp 끝맺음');
      if (q.ko && plainEnding(q.ko)) W(Q, 'ko 끝맺음: ' + q.ko);
      if (q.sit && plainEnding(q.sit)) W(Q, 'sit 끝맺음: ' + q.sit);
      if (q.type === 'order') {
        if (!q.ask) E(Q, 'ask 없음');
        if (!q.items || q.items.length < 3 || q.items.length > 4) E(Q, 'items 3~4개');
        else if ([...q.items].sort().join() !== [...q.order].sort().join()) E(Q, 'items와 order가 다름');
        else if (q.items.join() === q.order.join()) E(Q, '처음부터 정답 순서');
        return;
      }
      if (!Array.isArray(q.opts)) { E(Q, 'opts'); return; }
      if (!(q.ans >= 0 && q.ans < q.opts.length)) E(Q, 'ans 범위');
      if (new Set(q.opts.map(strip)).size !== q.opts.length) E(Q, '선지 중복');
      if (!q.ko) E(Q, '해석 없음');
      if (q.type === 'pick') {
        if (q.opts.length !== 3) E(Q, '선지 3개');
        if (!q.de || q.de.split('___').length !== 2) E(Q, '빈칸 하나');
        if (!q.sit) W(Q, '상황 없음');
      }
      if (q.type === 'frame') {
        if (q.opts.length !== 3) E(Q, '선지 3개');
        if (!q.de || (q.de.match(/<u>/g) || []).length !== 1) E(Q, '밑줄 하나');
        if (!q.fixed || !/<b>/.test(q.fixed)) E(Q, 'fixed 강조');
      }
      if (q.type === 'pair' || q.type === 'reg') {
        if (q.opts.length !== 2) E(Q, '문장 2개');
        if (!q.ask) E(Q, 'ask 없음');
        if (q.opts.some(o => !/<b>/.test(o))) E(Q, '문장 강조 없음');
      }
      if (q.type === 'pick' || q.type === 'frame') {
        q.opts.forEach((o, k) => {
          if (k === q.ans) { if (q.why && q.why[k]) E(Q, '정답에 오답 풀이'); }
          else if (!q.why || !q.why[k]) E(Q, '선지 ' + strip(o) + ' 풀이 없음');
          else if (plainEnding(q.why[k])) W(Q, 'why 끝맺음: ' + q.why[k]);
        });
        const len = q.opts.map(o => strip(o).length), mx = Math.max(...len);
        if (mx > 11) { const others = len.filter((x, k) => k !== q.ans); if (len[q.ans] > Math.max(...others) * 1.25) W(Q, '정답 선지가 눈에 띄게 김'); }
      }
    });
    /* 새 단어마다 이 단계의 문제나 바꿔 쓰기에서 한 번은 답이 되어야 함(풀이·정답 선지·견주는 두 문장·순서·모범 문장에서 단어의 앞부분을 찾음) */
    {
      const hay = (lv.qs.map(q => [q.exp, q.fixed, (q.type === 'pair' || q.type === 'reg') ? q.opts.join(' ') : (q.opts ? q.opts[q.ans] : ''), (q.items || []).join(' ')].join(' ')).join(' ') + ' ' +
        lv.rws.map(w => [w.model, w.exp, (w.key || []).join(' ')].join(' ')).join(' ')).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u');
      lv.cards.forEach(c => {
        if ((c.tags || []).includes('base')) return;
        const head = c.w.replace(/^sich\s+/, '').split(/\s+/).sort((x, y) => y.length - x.length)[0].toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u'); /* 복수형의 움라우트(Grund → Gründe)도 찾게 */
        const stem = head.length > 6 ? head.slice(0, head.length - 2) : head;
        if (!hay.includes(stem)) W(L + ' 카드 ' + c.w, '이 단계의 문제와 바꿔 쓰기에서 이 단어가 답이 되는 곳이 없음');
      });
    }
    lv.rws.forEach((w, wi) => {
      const R = L + ' 바꿔 쓰기 ' + (wi + 1);
      for (const k of ['base', 'cond', 'model', 'exp', 'ko']) if (!w[k]) E(R, k + ' 없음');
      if (!/<u>/.test(w.base || '')) E(R, 'base 밑줄 없음');
      if (!/<b>/.test(w.model || '')) E(R, 'model 강조 없음');
      if (!Array.isArray(w.key) || !w.key.length) E(R, 'key 없음');
      else { if (!hasKey(strip(w.model), w.key)) E(R, '모범 문장이 key와 맞지 않음'); if (hasKey(strip(w.base), w.key)) E(R, '바탕 문장이 이미 key를 가짐'); }
      for (const k of ['cond', 'exp', 'ko']) if (w[k] && plainEnding(w[k])) W(R, k + ' 끝맺음: ' + w[k]);
    });
  });
  allWords += nWords;
  console.log('  단어 ' + nWords + '개');
}
/* 두 문장 가운데 고르는 문제(pair·reg)에서 긴 문장만 고르면 맞는 일이 없도록 */
let two = 0, longer = 0;
NU_SETS.forEach(s => s.levels.forEach(l => l.qs.forEach(q => {
  if (q.type !== 'pair' && q.type !== 'reg') return;
  two++; const len = q.opts.map(o => strip(o).length); if (len[q.ans] > len[1 - q.ans]) longer++;
})));
if (two >= 10 && longer / two > 0.65) { warns++; console.log('  주의 [전체] 두 문장 고르기 ' + two + '문제 가운데 ' + longer + '문제에서 정답 문장이 더 김 (65%를 넘지 않게)'); }
console.log('\n세트 ' + NU_SETS.length + '개 · 단어 ' + allWords + ' · 문제 ' + allQs + ' · 바꿔 쓰기 ' + allRws + ' · 오류 ' + errors + ' · 주의 ' + warns);
if (errors) process.exitCode = 1;
