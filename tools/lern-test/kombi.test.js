/* SODA Lehrwerk · Vokalab 「결합 표현」(동사와 전치사 · 명사와 동사) 시험 — node tools/lern-test/kombi.test.js
   2026.12.29에 표현 카드(ausdruecke/)에서 옮긴 두 묶음을 브라우저 없이 봅니다: 낱말(vokalab/data/words.js 의 cat 'kombi'), 암기 자료(vokalab/data/kombi.js),
   화면에 붙는 글 · 예문 표시 · 틀린 보기 · 요약표(vokalab/index.html 의 voka-kombi-js), 표현 카드에서 공부한 기록 이어받기, 옛 주소 두 곳, 이름과 수를 적은 다른 파일.
   화면은 실제 브라우저로 봅니다. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let bad = 0, n = 0;
function ok(c, msg) { n++; if (!c) { bad++; if (bad <= 40) console.log('✗ ' + msg); } }
function eq(a, b, msg) { a = JSON.stringify(a); b = JSON.stringify(b); ok(a === b, msg + (a === b ? '' : '\n    나온 값 ' + a + '\n    맞는 값 ' + b)); }

/* 저장소가 있는 가짜 창. index.html 의 스크립트 블록을 그대로 꺼내 부릅니다 */
const mem = {}, W = { localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } } };
W.window = W; global.window = W;
const run = src => new Function('window', 'module', src)(W, undefined), page = rd('vokalab/index.html');
const block = id => { const a = page.indexOf('<script id="' + id + '">'), s = page.indexOf('>', a) + 1; if (a < 0) throw new Error(id + ' 가 없음'); return page.slice(s, page.indexOf('</script>', s)); };
run(rd('vokalab/data/words.js')); run(rd('vokalab/data/kombi.js'));
W.LEVELS = W.VOKA_DATA.levels;
run(block('voka-grade-js')); run(block('voka-kombi-js'));
const K = W.VokaKombi, V = W.VokaGrade, LV = K.levels(), GRP = ['verben', 'nomen'];
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const text = h => h.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/* 1. 레벨 여덟 개: 이미 있던 단어장 뒤에만 붙음(voka-last 와 알림이 자리 번호를 적어 두므로 앞에 끼우면 다른 단어장이 열림) */
eq(LV.map(L => [L.id, L.prefix, L.grp, L.lv]), [
  ['vpa', 'voka-vpa-', 'verben', 'A1·A2'], ['vpb1', 'voka-vpb1-', 'verben', 'B1'], ['vpb2', 'voka-vpb2-', 'verben', 'B2'], ['vpc', 'voka-vpc-', 'verben', 'C1·C2'],
  ['nva', 'voka-nva-', 'nomen', 'A1·A2'], ['nvb1', 'voka-nvb1-', 'nomen', 'B1'], ['nvb2', 'voka-nvb2-', 'nomen', 'B2'], ['nvc', 'voka-nvc-', 'nomen', 'C1·C2']], '결합 표현 레벨');
eq(W.LEVELS.slice(0, 12).map(L => L.id), ['a12', 'b1', 'b2', 'c1', 'biz', 'pfl', 'mus', 'phi', 'kun', 'tec', 'med', 'ges'], '앞의 단어장 열두 개');
ok(W.LEVELS.slice(0, 12).every(L => L.cat !== 'kombi'), '결합 표현은 앞의 단어장 열두 개 뒤에 있어야 함');
const N = g => LV.filter(L => L.grp === g).reduce((a, L) => a + L.words.length, 0);

/* 2. 낱말마다: 항목을 찾고, 예문에 외울 말이 표시되고, 카드에 붙는 글이 있음 */
LV.forEach(L => L.words.forEach(w => {
  const o = K.item(w), m = K.marks(w), t = L.id + ' ' + w.i + ' ' + w.de;
  ok(o && o.w === w && o.L === L, '항목을 찾지 못함: ' + t); if (!o) return;
  ok(m.map(x => x[0]).join('') === w.ex, '예문이 달라짐: ' + t);
  ok(m.some(x => x[1] === 'k'), '예문에 외울 말이 표시되지 않음: ' + t + ' ← ' + w.ex);
  ok(text(K.example(w)) === w.ex, '예문 HTML 이 달라짐: ' + t);
  ok(L.lv.split('·').includes(w.lv), '낱말의 레벨이 단어장의 레벨과 다름: ' + t + ' ' + w.lv);
  const h = K.html(w), q = K.hint(w);
  if (L.grp === 'verben') {
    ok(h.includes('의문사') && h.includes('암기 요령'), '의문사나 암기 요령이 없음: ' + t);
    ok(q && q.lab === '전치사' && text(q.html).startsWith(o.key), '힌트의 전치사가 다름: ' + t);
    ok(/ \+ [AD]$/.test(w.de) && w.ko.endsWith(o.cas === 'A' ? '[동사+4격]' : '[동사+3격]'), '격 표시가 다름: ' + t + ' ' + w.ko);
  } else ok(w.ko.endsWith(' · [숙어]'), '품사 표시가 다름: ' + t + ' ' + w.ko);
  /* 이월 단어처럼 레벨과 추가 정보가 빠진 사본도 번호로 찾음 */
}));
W.__WORD_BY_ID = i => LV[0].words.find(w => w.i === i) || null;
ok(K.item({ i: LV[0].words[3].i, de: LV[0].words[3].de, ko: LV[0].words[3].ko }).w === LV[0].words[3], '번호만 있는 사본에서 낱말을 찾음');
delete W.__WORD_BY_ID;
ok(K.item(W.LEVELS[0].words[0]) === null && K.html(W.LEVELS[0].words[0]) === '' && K.hint(W.LEVELS[0].words[0]) === null && K.marks(W.LEVELS[0].words[0]) === null, '다른 단어장의 낱말에는 아무것도 붙지 않음');

/* 3. 한→독 객관식의 틀린 보기: 셋이고 서로 다르며, 정답으로 받는 말이 아님 */
LV.forEach(L => L.words.forEach(w => {
  for (let s = 1; s <= 6; s++) {
    const x = K.wrong(w, rng(s * 7919 + w.i)), t = w.de + ' ✗ ' + JSON.stringify(x);
    ok(x && x.length === 3 && new Set(x.concat(w.de)).size === 4, '틀린 보기가 서로 다른 셋이 아님: ' + t); if (!x) return;
    ok(x.every(d => !(w.deAlt || []).includes(d) && !(w.syn || []).includes(d)), '정답으로 받는 말이 틀린 보기로 나옴: ' + t);
    ok(x.every(d => d.split(' + ')[1] === w.de.split(' + ')[1]), '틀린 보기의 격 표시가 정답과 다름(문제에 격이 보여 쉽게 걸러짐): ' + t);
  }
}));

/* 4. 요약표: 표현마다 한 줄 */
GRP.forEach(g => {
  const h = K.table(g), r = [...h.matchAll(/<tr><th scope="row" lang="de"><span class="kt-q">(.*?)<\/span><\/th>/g)].map(m => text(m[1])).sort();
  eq(r, [].concat(...LV.filter(L => L.grp === g).map(L => L.words.map(w => w.de))).sort(), '요약표의 표현: ' + g);
  [...h.matchAll(/data-go="([^"]+)"/g)].forEach(m => ok(h.includes('<section id="' + m[1] + '"'), '요약표 위쪽 이름이 가리키는 표가 없음: ' + m[1]));
});

/* 5. 표현 카드에서 공부한 기록: 상자 → 이 앱의 기록 */
const DAY = 86400000, dayNo = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY), T = dayNo(Date.now()), put = (k, v) => { mem[k] = JSON.stringify(v); }, JS = k => JSON.parse(mem[k]);
{
  const L = LV[0], w = L.words, nm = w.slice(0, 7).map(K.name), o = {};
  [[0, 0], [1, 1], [2, 3], [3, 7], [4, 14], [5, 30]].forEach(([b, gap], i) => { o[nm[i]] = { b, due: T - 2 + gap }; });      // 그저께 답한 카드
  o[nm[6]] = { b: 'x', due: T }; o['A1|없는 표현'] = { b: 3, due: T };
  put('soda-vmp-leitner-v3', o);
  const r = K.old(L), was = mem['soda-vmp-leitner-v3'];
  eq(Object.keys(r).map(Number), w.slice(0, 6).map(x => x.i), '알아볼 수 있는 기록만 읽음');
  eq(w.slice(0, 6).map(x => { const m = r[x.i]; return [m.learned, m.streak, m.rv === undefined ? null : m.rv, m.due - T, !!m.no, m.sr || 0, T - dayNo(m.ts)]; }),
    [[false, 0, null, -2, true, 1, 2], [false, 1, null, -1, false, 1, 2], [true, 2, 0, 1, false, 0, 2], [true, 2, 1, 5, false, 0, 2], [true, 2, 2, 12, false, 0, 2], [true, 2, 3, 28, false, 0, 2]],
    '상자 0 학습 필요 · 1 확인 대기 · 2–5 학습됨(복습 0–3단계), 복습할 날은 그대로, 때는 답한 날');
  ok(mem['soda-vmp-leitner-v3'] === was && Object.keys(mem).length === 1, '읽기만 하고 아무것도 쓰지 않음');
  eq(LV.slice(1).map(x => Object.keys(K.old(x)).length), [0, 0, 0, 0, 0, 0, 0], '다른 단어장에는 나오지 않음');
  K.forget(LV[1]); ok(mem['soda-vmp-leitner-v3'] === was, '다른 단어장을 초기화해도 그대로');
  K.forget(L); eq(Object.keys(JS('soda-vmp-leitner-v3')), ['A1|없는 표현', nm[6]].filter(k => k === 'A1|없는 표현'), '초기화하면 그 단어장의 기록만 지움');
}
{
  /* 더 옛 기록(soda-nvv-known-v1)은 상자 기록이 없을 때만: 한 번 안 카드로 보고 내일 복습 */
  const a = LV[4].words[0], b = LV[5].words[0], cut = x => { const s = K.name(x), i = s.indexOf('|'); return [s.slice(0, i), s.slice(i + 1)]; };
  put('soda-nvv-known-v1', { [cut(a)[0]]: [cut(a)[1]], [cut(b)[0]]: [cut(b)[1]] });
  let r = K.old(LV[4]); eq([Object.keys(r).map(Number), r[a.i].streak, r[a.i].due - T], [[a.i], 1, 1], '예전 목록에 있던 표현');
  K.forget(LV[4]); eq(JS('soda-nvv-known-v1'), { [cut(a)[0]]: [], [cut(b)[0]]: [cut(b)[1]] }, '초기화하면 예전 목록에서도 그 단어장의 표현만 뺌');
  put('soda-nvv-leitner-v2', {}); eq(Object.keys(K.old(LV[5])).length, 0, '상자 기록이 있으면 예전 목록은 보지 않음');
}
[null, 1, [], '글', { b: 1 }, { b: 1, due: null }, { b: NaN, due: 3 }].forEach(x => ok(K.conv(x) === null, '알 수 없는 기록은 건너뜀: ' + JSON.stringify(x)));

/* 6. 채점: 같은 뜻의 한 낱말(결정하다: entscheiden)은 까닭을 알려 주고 오답, 표제와 더 받는 답은 정답 */
{
  const w = LV[5].words.find(x => x.de === 'eine Entscheidung treffen');
  ok(w && w.syn.includes('entscheiden'), 'eine Entscheidung treffen 에 바꿔 쓰는 말이 있음');
  eq(V.de('entscheiden', w), { ok: false, reason: 'syn' }, 'entscheiden 은 까닭을 알려 주는 오답');
  eq([V.de('eine entscheidung treffen', w).ok, V.de('Entscheidung treffen', w).reason !== 'syn', V.sure('syn')], [true, true, false], '표제는 정답, 「정답으로 인정」 단추는 남음');
  /* 바꿔 쓰는 말은 까닭이 있는 오답. 그 말도 명사와 동사 표현이면(den Bus nehmen 의 mit dem Bus fahren) 더 받는 답에 있어 정답 */
  LV.filter(L => L.grp === 'nomen').forEach(L => L.words.forEach(x => (x.syn || []).forEach(s => { const r = V.de(s, x); ok(r.ok ? (x.deAlt || []).length > 0 : r.reason === 'syn', '바꿔 쓰는 말의 채점: ' + x.de + ' = ' + s + ' ' + JSON.stringify(r)); })));
}

/* 7. 옛 주소 두 곳: 옛 폴더에는 넘기는 페이지 하나만 있고 이 단어장의 묶음으로 감(ausdruecke/tools/umzug.py). 표현 카드 안의 옛 주소도 이리로 */
[['verben-mit-praepositionen', 'verben'], ['nomen-verb-verbindungen', 'nomen']].forEach(([f, g]) => {
  eq(fs.readdirSync(path.join(ROOT, f)), ['index.html'], f + '/ 에는 넘기는 페이지만 있어야 함');
  const s = rd(f + '/index.html');
  ok(s.includes('href="../vokalab/#' + g + '"') && s.includes('<link rel="canonical" href="https://sophiadeutschakademie.github.io/SODA-Lehrwerk/vokalab/">'), f + '/ 가 vokalab/#' + g + ' 로 가야 함');
  ok(!fs.existsSync(path.join(ROOT, 'ausdruecke/data', g + '.js')), '표현 카드에 옮긴 자료가 남아 있음: ausdruecke/data/' + g + '.js');
});
ok(/#\(verben\|nomen\)|verben\|nomen/.test(page) || page.includes("'#verben'"), '#verben · #nomen 주소를 읽는 곳이 있음');

/* 8. 이름과 수를 적은 다른 파일 */
const wk = rd('tools/members-worker/worker.js'), VL = (new Function('return ' + /var VL = (\{[^;]*\});/.exec(wk)[1]))(), fmt = x => x.toLocaleString('en-US');
W.LEVELS.forEach(L => eq(VL[L.prefix], L.cat === 'kombi' ? L.label : VL[L.prefix] || '없음', '회원 서버의 레벨 이름(VL) ' + L.prefix));
const core = rd('assets/lern/core.js'); LV.forEach(L => ok(core.includes("'" + L.prefix + "'"), 'core.js 의 레벨 짐작에 ' + L.prefix + ' 이 없음'));
LV.forEach(L => ok(fs.existsSync(path.join(ROOT, 'vokalab/pdf/vokalab-' + L.id + '-all.pdf')), '암기용 PDF 가 없음: ' + L.id));
const all = fmt(W.LEVELS.reduce((a, L) => a + L.words.length, 0));
['vokalab/index.html', 'README.md', 'tools/seo.py'].forEach(f => ok(rd(f).includes(all), f + ' 에 적힌 전체 단어 수가 ' + all + '개가 아님'));
eq([N('verben'), N('nomen')], [324, 587], '묶음의 표현 수');

console.log((bad ? '실패 ' + bad + '개 / ' : '모두 통과 · ') + n + '가지');
process.exit(bad ? 1 : 0);
