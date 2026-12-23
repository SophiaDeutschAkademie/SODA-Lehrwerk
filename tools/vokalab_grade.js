#!/usr/bin/env node
/* VOKALAB 주관식 채점 점검 도구.

  node tools/vokalab_grade.js                      모든 단어로 채점을 시험합니다. 어긋난 것이 있으면 목록을 보이고 1로 끝납니다.
  node tools/vokalab_grade.js 표제어 답 [답 …]      한 단어에 답을 넣어 봅니다. 예) node tools/vokalab_grade.js "der/die Tote, -n" "der/die Tote" Tote

python3 tools/vokalab_data.py 가 단어 파일을 점검할 때마다 이 도구도 함께 실행합니다. 채점 코드(vokalab/index.html 의 voka-grade-js)만 고쳤을 때는 이 도구를 바로 실행합니다.

확인하는 것(README 「VOKALAB 테스트·복습 테스트」의 채점과 같습니다)
  1. 화면에 「정답」으로 보이는 글과 더 받는 답(deAlt·koAlt)을 그대로 쓰면 정답인가
  2. 표제어의 표기를 모두 읽는가(새 형식의 표제어를 넣었는데 채점기가 모르면 여기서 걸립니다)
  3. 학생이 쓰는 여러 표기(der/die Tote · der, die Tote · (die) Gurke · die-Gurke · Gurke, die · Sänger/in …)가 정답인가
  4. 틀린 답은 오답이고, 이유가 사실인가. 관사를 쓴 답에는 「관사가 빠졌습니다」가 나오지 않는가
  5. 전치사 문항, 관사·복수 훈련의 복수형, 지난 오답 바로잡기(VFIX)
  6. 학습 화면(eng-1 · eng-2)이 다른 채점 코드를 쓰지 않는가
답의 여러 표기는 채점기의 해석을 빌리지 않고 표제어 글자에서 따로 만듭니다. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.dirname(__dirname), html = fs.readFileSync(path.join(ROOT, 'vokalab', 'index.html'), 'utf8');

/* ---------- 앱에서 코드와 단어 꺼내기 ---------- */
function block(id) {
  const a = html.indexOf('id="' + id + '">');
  if (a < 0) { console.log('오류: index.html 에 ' + id + ' 가 없습니다'); process.exit(1); }
  const s = html.indexOf('>', a) + 1;
  return html.slice(s, html.indexOf('</script>', s));
}
const win = {}, mem = {};
win.window = win;
const store = { getItem: (k) => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const run = (code, tail) => new Function('window', 'localStorage', 'module', code + (tail || ''))(win, store, undefined);
run(block('voka-grade-js'));
const END = "})(typeof window !== 'undefined' ? window : this);", art = block('voka-art-js');
run(art.slice(0, art.indexOf(END) + END.length));   // 화면을 뺀 앞부분(VokaArtCore)
const cut = (a, b) => { const i = html.indexOf(a), j = html.indexOf(b, i); if (i < 0 || j < 0) { console.log('오류: index.html 에서 「' + a.slice(0, 40) + '」를 찾지 못했습니다'); process.exit(1); } return html.slice(i, j); };
const VFIX = run(cut('var VokaSpan = (function () {', '/* ---------- 단어별 기록 모으기'), ';return VFIX;');
const V = win.VokaGrade, ART = win.VokaArtCore;
run(fs.readFileSync(path.join(ROOT, 'vokalab', 'data', 'words.js'), 'utf8'));
const LV = win.VOKA_DATA.levels;

/* ---------- 한 단어에 답 넣어 보기 ---------- */
const args = process.argv.slice(2);
if (args.length) {
  const hit = [];
  LV.forEach((L) => L.words.forEach((w) => { if (w.de === args[0]) hit.push([L.id, w]); }));
  if (!hit.length) LV.forEach((L) => L.words.forEach((w) => { if (hit.length < 5 && w.de.indexOf(args[0]) >= 0) hit.push([L.id, w]); }));
  if (!hit.length) { console.log('단어장에 없는 표제어입니다: ' + args[0]); process.exit(1); }
  hit.forEach(([id, w]) => {
    console.log(id + '#' + w.i + '  ' + w.de + '  |  ' + w.ko + (w.deAlt ? '  |  더 받는 답: ' + w.deAlt.join(', ') : ''));
    args.slice(1).forEach((a) => {
      const ko = /[가-힣]/.test(a), r = ko ? V.ko(a, w) : V.de(a, w);
      console.log('   ' + (r.ok ? '정답' : '오답') + '  ' + a + (r.reason ? '   → ' + V.why[r.reason] : ''));
    });
  });
  process.exit(0);
}

/* ---------- 답의 여러 표기 만들기 ---------- */
const uml = (w) => {
  let i = -1;
  for (let k = w.length - 1; k >= 0; k--) if (/[aouAOU]/.test(w[k])) { i = k; break; }
  if (i < 0) return w;
  const M = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü' };
  if (i > 0 && w[i - 1].toLowerCase() === w[i]) return w.slice(0, i - 1) + M[w[i]] + w.slice(i + 1);
  if (i > 0 && /a/i.test(w[i - 1]) && /u/i.test(w[i])) return w.slice(0, i - 1) + (w[i - 1] === 'A' ? 'Äu' : 'äu') + w.slice(i + 1);
  return w.slice(0, i) + M[w[i]] + w.slice(i + 1);
};
function noun(de) {   // 「die Gurke, -n」 · 「der/die Tote, -n」 꼴
  const m = /^((?:der|die|das)(?:\s*\/\s*(?:der|die|das))*)\s+([^,/()↔+]+?)(?:,\s*(\/|[-⸚]*[A-Za-zÄÖÜäöüß]*))?$/.exec(de);
  if (!m) return null;
  const n = m[2], p = m[3] || '';
  const pl = p === '-' ? n : p[0] === '⸚' ? uml(n) + p.slice(1) : p[0] === '-' && p.length < 5 ? n + p.slice(1) : /^[A-ZÄÖÜ]/.test(p) ? p : '';
  return { arts: m[1].split(/\s*\/\s*/), n, mark: p, pl };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const ONE = [(a, n) => `${a} ${n}`, (a, n) => `(${a}) ${n}`, (a, n) => `${a}, ${n}`, (a, n) => `${a}. ${n}`, (a, n) => `${a}: ${n}`, (a, n) => `${a}-${n}`, (a, n) => a + n, (a, n) => `${n}, ${a}`, (a, n) => `${n} (${a})`,
  (a, n) => `${cap(a)} ${n}`, (a, n) => `${a} ${n}.`, (a, n) => `"${a} ${n}"`, (a, n) => `${a}\u00a0${n}`, (a, n) => `${a} \u200b${n}`, (a, n) => `${a}\u3000${n} `, (a, n) => `${a} ${n.toLowerCase()}`,
  (a, n) => `${a} ${n}`.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'), (a, n) => `${a} ${n}`.normalize('NFD')];
const PLU = [(a, n, m) => `${a} ${n}, ${m}`, (a, n, m) => `${a} ${n},${m}`, (a, n, m) => `${a} ${n} ${m}`, (a, n, m) => `${a} ${n} (${m})`, (a, n, m) => `${a} ${n}/${m}`,
  (a, n, m, p) => `${a} ${n}, ${p}`, (a, n, m, p) => `${a} ${n}, die ${p}`, (a, n, m, p) => `${a} ${n} / die ${p}`, (a, n, m, p) => `${a} ${n} (die ${p})`, (a, n, m, p) => `${a} ${n} – die ${p}`, (a, n, m, p) => `${a} ${n} die ${p}`, (a, n, m, p) => `${a} ${n} (Pl. ${p})`];
const TWO = [(a, b, n) => `${a}/${b} ${n}`, (a, b, n) => `${a} / ${b} ${n}`, (a, b, n) => `${a}/ ${b} ${n}`, (a, b, n) => `${a} /${b} ${n}`, (a, b, n) => `${a}, ${b} ${n}`, (a, b, n) => `${a},${b} ${n}`, (a, b, n) => `${a} oder ${b} ${n}`, (a, b, n) => `${a} und ${b} ${n}`,
  (a, b, n) => `(${a}/${b}) ${n}`, (a, b, n) => `${a} (${b}) ${n}`, (a, b, n) => `${a}(${b}) ${n}`, (a, b, n) => `${a} ${b} ${n}`, (a, b, n) => `${a}-${b} ${n}`, (a, b, n) => `${a}·${b} ${n}`, (a, b, n) => `${a}|${b} ${n}`, (a, b, n) => `${a}\\${b} ${n}`, (a, b, n) => `${a}&${b} ${n}`,
  (a, b, n) => `${a}/${b}${n}`, (a, b, n) => `${a} ${n}, ${b} ${n}`, (a, b, n) => `${a} ${n} / ${b} ${n}`, (a, b, n) => `${n} (${a}/${b})`, (a, b, n) => `${n}, ${a}/${b}`, (a, b, n) => `${cap(a)}/${cap(b)} ${n}`, (a, b, n) => `${a}／${b} ${n}`];
const PAIR = [(m, f) => `der ${m}`, (m, f) => `die ${f}`, (m, f) => `der ${m} / die ${f}`, (m, f) => `der ${m}/die ${f}`, (m, f) => `der ${m}, die ${f}`, (m, f) => `der ${m} (die ${f})`, (m, f) => `die ${f}, der ${m}`, (m, f) => `der/die ${m}/${f}`, (m, f) => `der ${m} oder die ${f}`];
/* 읽어 낸 명사 이름이 제대로 된 말인지: 「Katze -n」(쉼표 빠짐), 「o. die Neue」, 「Tisch 2」, 「[die] Neue」 같은 것을 가려낸다 */
const clear = (n) => { const x = n.replace(/-(?:,|\/| und)(?=\s*[A-ZÄÖÜ])/g, '-'); return /^[A-Za-z\u00c0-\u024f0-9%°§]+(?:[- ']+[A-Za-z\u00c0-\u024f0-9%°§]+)*$/.test(x) && !/(?:^| )-| \d+$|^(?:o|od|oder|bzw|der|die|das) /i.test(x); };
const FEM = ['/in', '/-in', '(in)', '*in', ':in', '_in', 'In', ' / in', ', -in'];

/* ---------- 시험 ---------- */
const bad = [];
let count = 0, words = 0, nouns = 0;
V.onError = (e, a, w) => { bad.push('채점 중 오류: ' + (w && w.de || w) + ' ← ' + JSON.stringify(a) + ' ' + e.message); };
const say = (what, L, w, inp, r) => { bad.push(what + ': ' + L.id + '#' + w.i + ' ' + w.de + ' [' + w.ko + '] ← ' + JSON.stringify(inp) + (r && r.reason ? ' (' + r.reason + ')' : '')); };
const yes = (what, L, w, inp) => { count++; const r = V.de(inp, w); if (!r.ok) say('정답인데 오답 — ' + what, L, w, inp, r); };
/* 오답이어야 하는 답. why: 나와야 하는 이유(여럿 가능). 관사가 있는 답에 noart 가 나오면 안 된다 */
const no = (what, L, w, inp, why) => { count++; const r = V.de(inp, w); if (r.ok) say('오답인데 정답 — ' + what, L, w, inp); else if (why && why.indexOf(r.reason) < 0) say('이유가 틀림 — ' + what, L, w, inp, r); };

LV.forEach((L) => L.words.forEach((w) => {
  words++;
  const prep = V.readPrep(w.de), K = V.keyOf(w), mean = V.meaning(w.ko);
  /* 1. 화면의 정답 */
  if (!prep) { yes('화면의 정답', L, w, w.de); (w.deAlt || []).forEach((a) => yes('더 받는 답', L, w, a)); }
  [w.ko, mean].concat(w.koAlt || []).forEach((k) => { count++; if (!V.ko(k, w).ok) say('정답인데 오답 — 화면의 뜻', L, w, k); });
  mean.replace(/\([^()]*\)/g, ' ').split(/[,;]/).map((x) => x.trim()).filter(Boolean).forEach((k) => { count++; if (!V.ko(k, w).ok) say('정답인데 오답 — 뜻 하나', L, w, k); });
  /* 2. 표기 */
  K.unread.forEach((x) => say('읽지 못한 표제어(표기를 맞추거나 voka-grade-js 의 readNoun 을 고치세요)', L, w, x));
  if (V.posOf(w.ko) === '명사') {
    (V.readNoun(w.de) || []).forEach((o) => o.names.forEach((n) => { count++; if (!clear(n)) say('명사를 잘못 읽은 표제어(관사 · 쉼표 · 복수 표시를 확인하세요)', L, w, n); }));
    if (!/^(?:der|die|das)[\s/]/.test(w.de) && !V.FREE_ART[w.de.replace(/,.*$/, '').trim()]) say('관사 없이 실린 명사(관사를 적거나 voka-grade-js 의 FREE_ART 에 더하세요)', L, w, w.de);
  }
  /* 5. 전치사 문항 */
  if (prep) {
    const go = (b, p, c) => { count++; return V.prep({ b, p, c }, w); };
    prep.alts.forEach((a) => {
      [a.base, a.base.replace(/\|/g, ''), a.base.replace(/^\(?sich\)? /, ''), a.base + ' ' + a.preps[0], a.base + '.'].forEach((b) => { const r = go(b, a.preps, a.c); if (!r.ok) say('정답인데 오답 — 전치사 문항', L, w, b, r); });
      const other = ['an', 'auf', 'für', 'mit', 'von', 'zu', 'bei'].find((x) => prep.preps.indexOf(x) < 0), oc = ['A', 'D', 'G'].find((x) => !prep.alts.some((y) => y.c === x));
      if (go(a.base, [other], a.c).ok) say('오답인데 정답 — 다른 전치사', L, w, other);
      if (go(a.base, a.preps, oc).ok) say('오답인데 정답 — 다른 격', L, w, oc);
      if (go('xyz', a.preps, a.c).ok) say('오답인데 정답 — 다른 말', L, w, 'xyz');
    });
    return;
  }
  /* 3. 명사가 아닌 말: 분리 표시 · sich · 격 표시를 빼고 쓴 답, 나란히 적힌 말 가운데 하나 */
  if (V.posOf(w.ko) !== '명사') {
    const s = w.de.replace(/\|/g, ''), c = s.replace(/\s*\+\s*[ADG](?![A-Za-z])/g, '');
    [s, c, c.replace(/^\(?sich\)? /, ''), s + '.', '"' + s + '"', s + '\u200b'].forEach((a) => yes('표시를 뺀 답', L, w, a));
    if (/ ↔ /.test(s)) s.split(/\s*↔\s*/).concat(s.replace(/\s*↔\s*/g, ', '), s.replace(/\s*↔\s*/g, ' - ')).forEach((a) => yes('반의어 짝', L, w, a));
    else if (/^[^()\/+↔]+(?:, [^()\/+↔]+)+$/.test(s)) s.split(', ').forEach((a) => yes('나란히 적힌 말 하나', L, w, a));
    return;
  }
  /* 3·4. 명사 */
  nouns++;
  const it = noun(w.de);
  if (it) {
    const n = it.n, own = [].concat.apply([], K.items.map((o) => o.f === V.key(n) ? o.arts : []));
    it.arts.forEach((a) => {
      ONE.forEach((f) => yes('관사와 명사', L, w, f(a, n)));
      if (it.pl) PLU.forEach((f) => yes('복수형을 함께 쓴 답', L, w, f(a, n, it.mark, it.pl)));
    });
    if (it.arts.length > 1) [it.arts, it.arts.slice().reverse()].forEach((A) => TWO.forEach((f) => { yes('관사 두 개', L, w, f(A[0], A[1], n)); if (it.pl) yes('관사 두 개와 복수형', L, w, f(A[0], A[1], n) + ', ' + it.mark); }));
    const syn = (w.deAlt || []).map((x) => V.key(x));                                      // 관사 없이도 받는 말로 적힌 동의어는 뺀다
    if (syn.indexOf(V.key(n)) < 0 && !/\b(?:der|die|das|des|dem|den)\b/i.test(n)) no('관사 없는 답', L, w, n, ['noart']);
    ['der', 'die', 'das'].filter((a) => own.indexOf(a) < 0).forEach((a) => {
      no('틀린 관사', L, w, a + ' ' + n, ['wrongart', 'plsame']);
      if (a !== 'die') { no('맞는 관사와 틀린 관사', L, w, it.arts[0] + '/' + a + ' ' + n, ['wrongart']); no('맞는 답과 틀린 답', L, w, it.arts[0] + ' ' + n + ', ' + a + ' ' + n, ['wrongart']); }
    });
    if (it.pl && it.pl !== n && syn.indexOf(V.key('die ' + it.pl)) < 0 && !/\s/.test(n)) no('복수형만 쓴 답', L, w, 'die ' + it.pl, ['plonly', 'wrongart']);
    if (!K.items.some((o) => o.adj)) no('부정관사', L, w, (it.arts[0] === 'die' ? 'eine ' : 'ein ') + n, ['indef']);
  }
  const p = /^der ([A-ZÄÖÜ][^\s,/()]*), \S+ \/ die ([A-ZÄÖÜ][^\s,/()]*), \S+$/.exec(w.de);
  if (p) {
    PAIR.forEach((f) => yes('남녀 짝', L, w, f(p[1], p[2])));
    if (p[2] === p[1] + 'in') FEM.forEach((s) => { yes('줄여 쓴 여성형', L, w, 'der/die ' + p[1] + s); yes('줄여 쓴 여성형', L, w, 'der ' + p[1] + s); });
    no('관사 없는 답', L, w, p[1], ['noart']); no('관사 없는 답', L, w, p[2], ['noart']);
    no('틀린 관사', L, w, 'das ' + p[1], ['wrongart']); if (p[2] !== p[1]) no('틀린 관사', L, w, 'der ' + p[2], ['wrongart']);
  }
}));

/* 이유는 사실일 때만: 관사와 명사를 아무 기호로나 섞어 쓴 답에 「관사가 빠졌습니다」가 나오지 않는지 */
(function () {
  let s = 20261222;
  const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; }, pick = (a) => a[Math.floor(rnd() * a.length)];
  const list = [], SEP = ['/', ' / ', ', ', ',', ' ', ' oder ', ' und ', '-', ' - ', '(', ')', ' (', ') ', '; ', '|', '·', '&', ' = ', '. ', ': ', '\u200b ', '"', ' + '], A = ['der', 'die', 'das', 'Der', 'ein', 'eine', 'den', 'dem'];
  LV.forEach((L) => L.words.forEach((w) => { const it = noun(w.de); if (it && V.posOf(w.ko) === '명사' && !/\b(?:der|die|das|des|dem|den|ein|eine)\b/i.test(it.n)) list.push([L, w, it]); }));
  for (let i = 0; i < 60000; i++) {
    const [L, w, it] = pick(list);
    let t = '', art = false, def = false;
    for (let k = 1 + Math.floor(rnd() * 6); k > 0; k--) {
      const r = rnd();
      if (r < 0.45) { const a = pick(A); t += a; art = true; if (/^d(?:er|ie|as)$/i.test(a)) def = true; } else t += r < 0.85 ? it.n : pick(['-n', '-in', '⸚e', 'Pl.', 'schön', 'Katze']);
      t += pick(SEP);
    }
    count++;
    const r = V.de(t, w);
    if (art && r.reason === 'noart') say('관사가 있는데 빠졌다고 함', L, w, t, r);
    if (!def && r.reason === 'wrongart') say('관사가 없는데 틀렸다고 함', L, w, t, r);
  }
})();

/* 학생이 알려 준 답과 고치면서 정한 답 */
const word = (de) => { for (const L of LV) for (const w of L.words) if (w.de === de) return [L, w]; return [{ id: '-' }, { i: '-', de, ko: /^(?:der|die|das)\b/.test(de) ? '· [명사]' : '' }]; };
[
  ['der/die Tote, -n', ['der/die Tote', 'der/die Tote, -n', 'der Tote', 'die Tote', 'der, die Tote', 'der Tote, die Tote', '(der/die) Tote', 'der oder die Tote', 'ein Toter', 'eine Tote'], [['Tote', 'noart'], ['das Tote', 'wrongart'], ['der/die/das Tote', 'wrongart'], ['der Toter', 'adjend'], ['die Toten', 'plonly'], ['Totte', '']]],
  ['der/das Laptop, -s', ['der/das Laptop', 'das/der Laptop', 'der Laptop', 'das Laptop'], [['die Laptop', 'wrongart'], ['Laptop', 'noart']]],
  ['der Sänger, - / die Sängerin, -nen', ['der/die Sänger/in', 'der/die Sänger(in)', 'der Sänger/die Sängerin'], [['die Sänger', 'plsame'], ['der/die Sänger', 'fem'], ['Sänger/in', 'noart'], ['Sängerin', 'noart']]],
  ['das Wohn-, Schlaf-, Kinderzimmer, -', ['das Wohnzimmer', 'das Schlafzimmer', 'das Wohn-, Schlaf-, Kinderzimmer'], [['der Wohnzimmer', 'wrongart'], ['Wohnzimmer', 'noart']]],
  ['der Großvater, ⸚ (Opa)', ['der Opa', 'der Großvater'], [['das Opa', 'wrongart']]],
  ['der siebte', ['der siebte', 'die siebte', 'siebte', 'das siebte'], []],
  ['Silvester', ['Silvester', 'das Silvester', 'der Silvester'], []]
].forEach(([de, ok, ng]) => { const [L, w] = word(de); ok.forEach((a) => yes('정해 둔 답', L, w, a)); ng.forEach(([a, why]) => no('정해 둔 답', L, w, a, [why])); });

/* 관사·복수 훈련 */
LV.forEach((L) => { const B = ART.buildList(L.words, ART.verbSet(L.words), ART.adjSet(L.words)); B.p.forEach((it) => it.pl.forEach((p) => {
  [p, 'die ' + p, 'die' + p, p + '.', ' ' + p.toLowerCase() + '\u200b', p.normalize('NFD')].forEach((a) => { count++; if (!ART.gradeP(a, it)) bad.push('정답인데 오답 — 복수형 훈련: ' + L.id + ' ' + it.id + ' ← ' + a); });
  count++; if (ART.gradeP(p + 'x', it) || it.pl.indexOf(it.sg) < 0 && V.key(it.sg) !== V.key(p) && ART.gradeP(it.sg, it)) bad.push('오답인데 정답 — 복수형 훈련: ' + L.id + ' ' + it.id);
})); });

/* 지난 오답 바로잡기: 맞는 답 하나와 틀린 답 하나가 오답으로 적힌 주차 */
(function () {
  const [L, w] = word('der/die Tote, -n'), o = L.words && L.words.find((x) => x.i > w.i && V.posOf(x.ko) === '명사' && noun(x.de));
  if (!o) { bad.push('오류: 「der/die Tote, -n」이 단어장에 없어 지난 오답 바로잡기를 시험하지 못했습니다'); return; }
  const lab = (x) => x.de + ' (' + V.meaning(x.ko) + ')', seq = [w, o], px = 'voka-pruefung-';
  mem[px + 'plan'] = JSON.stringify({ weeks: [{ start: 0, size: 2 }], cur: 0, target: 70 });
  mem[px + 'w1-state'] = JSON.stringify({ span: [0, 2], results: { 'fkd-0-n-0': false, 'fkd-1-n-0': false, 'rvfkd-g0': false }, answers: { 'fkd-0-n-0': 'der/die Tote', 'fkd-1-n-0': 'xyz', 'rvfkd-g0': 'der, die Tote' }, wrongMap: { 0: { ts: 3, n: 2, last: 'der, die Tote' }, 1: { ts: 2, n: 1, last: 'xyz' } }, reviewCleared: {}, tally: { fkd: [2, 0], rvf: [1, 0] } });
  mem[px + 'w1-log'] = JSON.stringify([{ ts: 1, type: 'wrong', msg: '오답 — ' + lab(w) + ' · 입력: "der/die Tote"' }, { ts: 2, type: 'wrong', msg: '오답 — ' + lab(o) + ' · 입력: "xyz"' }, { ts: 3, type: 'rtest', msg: '복습 오답 — ' + lab(w) + ' · 입력: "der, die Tote"' }]);
  const lv = { prefix: px, seq, words: seq };
  VFIX.level(lv);
  const one = mem[px + 'w1-state'] + mem[px + 'w1-log'], st = JSON.parse(mem[px + 'w1-state']), log = JSON.parse(mem[px + 'w1-log']);
  VFIX.forget(); VFIX.level(lv);
  count++;
  const want = JSON.stringify([true, false, true, undefined, 1, true, [2, 1], [1, 1], ['fix', 'wrong', 'fix']]);
  const got = JSON.stringify([st.results['fkd-0-n-0'], st.results['fkd-1-n-0'], st.results['rvfkd-g0'], st.wrongMap[0], (st.wrongMap[1] || {}).n, st.reviewCleared[0], st.tally.fkd, st.tally.rvf, log.map((e) => e.type)]);
  if (got !== want) bad.push('지난 오답 바로잡기가 다름: ' + got + ' ≠ ' + want);
  if (one !== mem[px + 'w1-state'] + mem[px + 'w1-log']) bad.push('지난 오답 바로잡기를 두 번 하면 결과가 달라짐');
})();

/* 6. 화면 코드: 채점은 VokaGrade 만 한다 */
const eng1 = block('eng-1'), eng2 = block('eng-2');
['.de(', '.ko(', '.prep('].forEach((f) => { count++; if ((eng1 + eng2).indexOf(f) < 0) bad.push('화면 코드가 VokaGrade' + f + '…) 를 부르지 않습니다'); });
if (/관사가 (?:빠졌|틀렸)|function (?:gradeDE|gradePrep|fuzzyMatch\w*|deForms)\b/.test(eng1 + eng2)) bad.push('화면 코드(eng-1 · eng-2)에 다른 채점 코드가 있습니다. 채점은 voka-grade-js 한 곳에만 둡니다');

console.log('주관식 채점: 단어 %d개(명사 %d개)에 답 %s개를 넣어 보았습니다. 어긋난 것 %d개', words, nouns, String(count).replace(/\B(?=(\d{3})+(?!\d))/g, ','), bad.length);
bad.slice(0, 40).forEach((b) => console.log('오류: ' + b));
if (bad.length > 40) console.log('… 외 ' + (bad.length - 40) + '개');
process.exit(bad.length ? 1 : 0);
