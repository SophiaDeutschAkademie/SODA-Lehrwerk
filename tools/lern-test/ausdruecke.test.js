/* SODA Lehrwerk · 표현 카드(ausdruecke/) 시험 — node tools/lern-test/ausdruecke.test.js
   카드 자료(ausdruecke/data)와 engine.js(세트 · 문제 · 찾기 · 주소 · 학습 기록), 다른 화면이 같은 저장 이름을 읽는지, 옛 주소 다섯 곳을 브라우저 없이 봅니다. 화면은 실제 브라우저에서 확인합니다.
   동사와 전치사 · 명사와 동사는 2026.12.29에 Vokalab으로 옮겨서 kombi.test.js 가 봅니다. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..'), rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
let bad = 0, n = 0;
function ok(c, msg) { n++; if (!c) { bad++; if (bad <= 40) console.log('✗ ' + msg); } }
function eq(a, b, msg) { a = JSON.stringify(a); b = JSON.stringify(b); ok(a === b, msg + (a === b ? '' : '\n    나온 값 ' + a + '\n    맞는 값 ' + b)); }

global.window = {};
['redemittel', 'msg', 'muster', 'mir', 'genitiv', 'redewendung', 'adjektiv', 'business', 'ton'].forEach(k => require(path.join(ROOT, 'ausdruecke/data', k + '.js')));
const X = require(path.join(ROOT, 'ausdruecke/assets/engine.js')), E = X.init(window.AUSD), TON = window.AUSD_TON;
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* 1. 카드: 이름(기록이 남는 id)이 묶음 안에서 겹치지 않고 빈칸이 없는지 */
E.DECKS.forEach(d => {
  const ids = {};
  d.cards.forEach(c => { ok(c.id && !ids[c.id], d.k + ': 기록용 이름이 비었거나 겹침 ' + c.id); ids[c.id] = 1; ok(c.de && c.ko && c.ex, d.k + ': 독일어 · 뜻 · 예문이 빈 카드 ' + c.id); });
});

/* 2. 저장 이름과 카드 수: 홈 · 오늘 복습(core.js cardsDue)과 학습 기록 요약(회원 서버의 recLib)이 같은 것을 보는지 */
const core = /var CARD_KEYS = \[([^\]]*)\]/.exec(rd('assets/lern/core.js')), wk = rd('tools/members-worker/worker.js');
eq((core ? core[1].match(/'[^']+'/g) : []).map(s => s.slice(1, -1)), E.DECKS.map(d => d.key), 'core.js 의 CARD_KEYS 와 engine.js 의 DECKS 가 다름');
const cards = (new Function('return ' + /var CARDS = (\{[^;]*\});/.exec(wk)[1]))(), gap = JSON.parse(/var GAP = (\[[^\]]*\]);/.exec(wk)[1]);
eq(gap, X.GAP, '회원 서버의 복습 간격(GAP)이 다름');
E.DECKS.forEach(d => { const k = /^soda-([a-z]+)-/.exec(d.key)[1]; ok(cards[k] && cards[k][1] === d.cards.length, '회원 서버의 카드 수가 다름: ' + d.k + ' ' + d.cards.length + '장, 적힌 수 ' + (cards[k] || [])[1]); });
const all = E.ALL.length.toLocaleString('en-US');
ok(rd('tools/seo.py').includes('독일어 표현 카드 ' + all + '장'), 'tools/seo.py 의 표현 카드 제목에 적힌 카드 수가 ' + all + '장이 아님');

/* 3. 문제: 보기는 서로 다른 네 개이고 맞는 것이 하나 */
E.ALL.forEach(c => {
  const D = E.D[c.b];
  if (!D.modes.includes('quiz')) return;
  for (let i = 0; i < 3; i++) {
    const o = E.options(c, D.cards, rnd), t = o.map(x => x.t);
    ok(o.length === 4 && new Set(t).size === 4, '보기가 서로 다른 네 개가 아님: ' + c.b + ' ' + c.id + ' ' + JSON.stringify(t));
    ok(o.filter(x => x.ok).length === 1, '맞는 보기가 하나가 아님: ' + c.b + ' ' + c.id + ' ' + JSON.stringify(t));
  }
});

/* 3-1. 형용사와 명사 · 관용구: 표시([ ] · { })를 옳게 읽고, 틀린 형용사는 정답과 어미가 같고, 비슷한 관용구는 보기에 함께 나오지 않음 */
['adjektiv', 'redewendung'].forEach(b => {
  const A = window.AUSD[b], gs = A.groups.map(g => g[0]);
  A.cards.forEach((d, i) => {
    const w = b + ' ' + d[0] + ' ' + d[3], ex = b === 'adjektiv' ? d[5] : d[6];
    ok(d[0] === i + 1, '번호는 1부터 차례로: ' + w);
    ok(gs.includes(d[1]), '없는 갈래: ' + w);
    [d[3], ex].forEach(t => ok((t.match(/\[[^\]]+\]/g) || []).length === 1 && !/[\[\]{}]/.test(t.replace(/\[[^\]]+\]|\{[^}]+\}/g, '')), '외울 말의 표시는 하나: ' + w + ' · ' + t));
  });
  E.D[b].cards.forEach(c => { ok(E.parts(c).join('') + (c.cas ? ' + ' + c.cas : '') === c.de && !/[\[\]{}]/.test(c.de + c.ex[0][1]), '표제를 세 토막으로 나눔: ' + c.de); ok(!/\b(jdm|jdn|jds|etw)\./.test(E.say(c.de)), '줄임말을 풀어 읽음: ' + E.say(c.de)); 
    const q = E.blank(c); ok(q.pre + q.word + q.post === c.ex[0][1] && E.right(c, q.word) && E.right(c, q.word.toUpperCase().replace('Ä', 'AE').replace('Ö', 'OE').replace('Ü', 'UE')) && !E.right(c, '') && !E.right(c, 'xyz'), '쓰기의 빈칸과 답: ' + c.de + ' · ' + q.word); });
});
E.D.adjektiv.cards.forEach(c => {
  const end = s => (/(er|es|en|em|e)$/.exec(s) || [''])[0], o = E.options(c, null, rnd);
  ok(c.wrong.length === 3 && o.every(x => end(x.t) === end(c.key) && /^[A-ZÄÖÜ]/.test(x.t) === /^[A-ZÄÖÜ]/.test(c.key)), '틀린 형용사의 어미: ' + c.de + ' · ' + o.map(x => x.t));
});
{
  const seen = {}, S = window.AUSD.redewendung.syn, by = {};
  E.D.redewendung.cards.forEach(c => { by[c.id] = c; });
  S.forEach((g, i) => { ok(g[1].length > 1, '비슷한 관용구가 하나뿐인 묶음: ' + g[0]); g[1].forEach(n => { ok(by[n] && seen[n] === undefined, '없거나 두 묶음에 든 관용구: ' + g[0] + ' ' + n); seen[n] = i; }); });
  E.D.redewendung.cards.forEach(c => { for (let i = 0; i < 5; i++) ok(E.options(c, null, rnd).every(o => o.ok || seen[c.id] === undefined || seen[o.c.id] !== seen[c.id]), '비슷한 관용구가 보기에 함께 나옴: ' + c.de); });
  eq(E.find('jemandem auf den Keks gehen')[0].c.de, 'jdm. auf den Keks gehen', '줄임말을 풀어 써도 찾음');
}

/* 3-2. mir로 말하는 표현: 표시와 틀, 격(표제의 mir · mich 와 예문의 사람이 같은 격), 고르기의 보기와 쓰기의 도움말(1격) */
{
  const A = window.AUSD.mir, gs = A.groups.map(g => g[0]), DAT = ['mir', 'dir', 'ihm', 'ihr', 'euch', 'ihnen', 'Ihnen'], AKK = ['mich', 'dich', 'ihn', 'Sie', 'euch'], PRON = DAT.concat(AKK, ['ich']);
  const low = t => (/^(Ihnen|Sie)$/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1)), key = t => (/\[([^\]]+)\]/.exec(t) || [])[1];
  A.groups.forEach(g => ok(g.length === 6 && /^(dat|akk)$/.test(g[3]) && g[4] && /다\.$/.test(g[5].replace(/<[^>]+>/g, '')), '갈래의 격 · 본보기 · 요령: ' + g[0]));
  A.cards.forEach((d, i) => {
    const w = 'mir ' + d[0] + ' ' + d[3], k = low(key(d[3]) || ''), x = low(key(d[7]) || '');
    ok(d[0] === i + 1, '번호는 1부터 차례로: ' + w); ok(gs.includes(d[1]), '없는 갈래: ' + w);
    [d[3], d[7]].forEach(t => ok((t.match(/\[[^\]]+\]/g) || []).length === 1 && !/[\[\]{}]/.test(t.replace(/\[[^\]]+\]|\{[^}]+\}/g, '')), '사람을 나타내는 말의 표시는 하나: ' + w + ' · ' + t));
    ok(d[5] && (!d[6] || /^[a-zäöüß][a-zäöüß ]*n( · [^·]+){1,2}$/.test(d[6])), '틀과 동사의 기본형: ' + w + ' · ' + d[6]);
    if (PRON.includes(x)) ok(k === 'ich' ? x === 'ich' : (k === 'mich' ? AKK : DAT).includes(x), '예문의 격이 표제와 다름: ' + w + ' · ' + x);
    else ok(Array.isArray(d[9]) && d[9].length >= 3 && d[9].every(y => low(y) === y), '명사는 [1격, 틀린 꼴…]을 소문자로 적음: ' + w);
  });
  E.D.mir.cards.forEach(c => {
    const q = E.blank(c), g = E.gaps(c), o = E.options(c, null, rnd);
    ok(E.parts(c).join('') === c.de && g.map(x => x[0]).join('') === c.de && g.some(x => x[1]) && g.some(x => !x[1]), '맞히기의 빈칸: ' + c.de);
    ok(q.pre + q.word + q.post === c.ex[0][1] && E.right(c, q.word) && E.right(c, q.word.toUpperCase()) && !E.right(c, '') && !c.wrong.some(x => E.right(c, x)), '쓰기의 빈칸과 답: ' + c.de + ' · ' + q.word);
    ok(c.nom && c.wrong.length === 3 && o.every(x => /^[A-ZÄÖÜ]/.test(x.t) === /^[A-ZÄÖÜ]/.test(q.word)), '1격의 도움말과 틀린 꼴: ' + c.de + ' · ' + c.nom + ' · ' + c.wrong);
    ok(/^(dat|akk|nom)$/.test(c.kase) && (c.g[1] === 'auch' || A.groups.find(x => x[0] === c.g[1])[3] === c.kase), '갈래와 카드의 격: ' + c.de);
  });
  ok(A.forms.length === 15 && A.forms.every(f => f.length === 3 && f.every(Boolean)) && A.forms[10][0] === 'Wer?' && A.forms[11][0] === 'der Mann', '격 표: 대명사 열한 줄 뒤에 명사(app.js 의 formTable 이 열한 줄에서 나눔)');
  eq(E.find('einfallen')[0].c.b, 'mir', '동사의 기본형으로 찾음'); eq(E.find('Mir ist kalt')[0].c.uid, 'mir:1', '표제로 찾음');
  eq(E.parse('#/mir/tabelle'), { v: 'tabelle', b: 'mir' }, 'mir · mich 요약표의 주소');
}

/* 3-3. 말끝으로 찾는 독일어: 표시(표제 · 예문의 틀, 뜻 · 해석의 말끝), 보기와 함께 맞는 말, 한국어 말끝으로 찾기 */
{
  const A = window.AUSD.muster, gs = A.groups.map(g => g[0]), one = t => (t.match(/\[[^\]]+\]/g) || []).length === 1 && !/[\[\]{}]/.test(t.replace(/\[[^\]]+\]|\{[^}]+\}/g, ''));
  A.groups.forEach(g => ok(g.length === 5 && g[1] && g[2] && /^~/.test(g[3]) && /다\.$/.test(g[4]), '갈래의 본보기 말끝 · 요령: ' + g[0]));
  A.cards.forEach((d, i) => {
    const w = 'muster ' + d[0] + ' ' + d[4];
    ok(d[0] === i + 1, '번호는 1부터 차례로: ' + w); ok(gs.includes(d[1]), '없는 갈래: ' + w); ok(/[~가-힣]/.test(d[3]) && d[6], '말끝과 틀: ' + w);
    [d[4], d[7]].forEach(t => ok(one(t) && /[.!?“]$/.test(t), '틀의 표시는 하나이고 문장 부호로 끝남: ' + w + ' · ' + t));
    [d[5], d[8]].forEach(t => ok(/\[[^\]]+\]/.test(t) && !/[{}A-Za-z]/.test(t) && /[.!?]$/.test(t), '말끝의 표시와 문장 부호: ' + w + ' · ' + t));
    ok(d[9].length === 3 && (d[11] || []).every(x => !d[9].includes(x)), '틀린 말 셋, 함께 맞는 말은 보기에 없음: ' + w);
  });
  E.D.muster.cards.forEach(c => {
    const q = E.blank(c), g = E.gaps(c);
    ok(g.map(x => x[0]).join('') === c.de && g.some(x => x[1]) && c.km.map(x => x[0]).join('') === c.ko && c.xm.map(x => x[0]).join('') === c.ex[0][2] && !/[\[\]{}]/.test(c.de + c.ko + c.ex[0].join('')), '표시를 뺀 글: ' + c.de);
    ok(q.pre + q.word + q.post === c.ex[0][1] && [q.word].concat(c.alt).every(x => E.right(c, x) && E.right(c, x.toUpperCase())) && !E.right(c, '') && !c.wrong.some(x => E.right(c, x)), '쓰기의 빈칸과 답: ' + c.de + ' · ' + q.word + ' · ' + c.wrong);
    ok(E.related(c).every(o => o !== c && o.end === c.end && o.g[1] === c.g[1]), '같은 말끝의 다른 틀: ' + c.de);
  });
  [['할 뻔했다', '~ㄹ 뻔했다'], ['할까봐', '~ㄹ까 봐'], ['하는 김에', '~는 김에'], ['자꾸 하다', '자꾸 ~하다'], ['했어야 했다', '~했어야 했다'], ['~는 척하다', '~는 척하다'], ['해 버리다', '~아/어 버리다'], ['말고는', '~ 말고는']].forEach(([q, e]) => eq((E.find(q)[0] || { c: {} }).c.end, e, '한국어 말끝으로 찾음: ' + q));
  ok(A.pairs.every(p => p.length === 3 && p[1].length > 1 && p[1].every(x => x.length === 3 && x.every(Boolean)) && A.groups.some(g => g[2] === p[2])), '헷갈리는 말끝의 부분 이름');
}

/* 3-4. 2격으로 굳은 말: 표시, 1격의 도움말, 틀린 꼴, -s와 -es를 함께 맞게 봄 */
{
  const A = window.AUSD.genitiv, gs = A.groups.map(g => g[0]), low = t => t.charAt(0).toLowerCase() + t.slice(1), key = t => (/\[([^\]]+)\]/.exec(t) || [])[1];
  A.groups.forEach(g => ok(g.length === 5 && g.every(Boolean) && /다\.$/.test(g[4]), '갈래의 본보기 · 요령: ' + g[0]));
  A.cards.forEach((d, i) => {
    const w = 'genitiv ' + d[0] + ' ' + d[3];
    ok(d[0] === i + 1, '번호는 1부터 차례로: ' + w); ok(gs.includes(d[1]), '없는 갈래: ' + w);
    [d[3], d[6]].forEach(t => ok((t.match(/\[[^\]]+\]/g) || []).length === 1 && !/[\[\]{}]/.test(t.replace(/\[[^\]]+\]|\{[^}]+\}/g, '')), '2격의 표시는 하나: ' + w + ' · ' + t));
    ok(d[4] && d[7] && d[8] && d[9].length === 3, '뜻 · 해석 · 1격 · 틀린 꼴 셋: ' + w);
    ok((low(key(d[3])) === low(key(d[6]))) === !d[11], '표제와 예문의 2격이 다를 때만 표제의 1격을 적음: ' + w);
  });
  E.D.genitiv.cards.forEach(c => {
    const q = E.blank(c), g = E.gaps(c);
    ok(E.parts(c).join('') === c.de && g.filter(x => x[1]).length === 1 && c.hn && c.nom && c.kase === 'gen', '맞히기의 빈칸과 1격: ' + c.de);
    ok(q.pre + q.word + q.post === c.ex[0][1] && [q.word].concat(c.alt).every(x => E.right(c, x)) && !E.right(c, '') && !c.wrong.some(x => E.right(c, x)), '쓰기의 빈칸과 답: ' + c.de + ' · ' + q.word + ' · ' + c.wrong);
    ok(!/\b(jdm|jdn|jds)\./.test(E.say(c.de)) && c.gen && (!/^\[/.test(A.cards[+c.id - 1][6]) || c.gen === low(q.word)), '소리 낼 글과 문장 맨 앞의 2격: ' + c.de);
  });
  const by = t => E.D.genitiv.cards.find(c => c.de === t);
  eq([E.right(by('in der Mitte des Raumes'), 'des Raums'), E.right(by('in der Nähe des Bahnhofs'), 'des Bahnhofes'), E.right(by('auf der anderen Seite des Flusses'), 'des Fluss'), E.right(by('zeit seines Lebens'), 'seines Lebenes'), E.right(by('am Ersten jedes Monats'), 'jeden Monats')], [true, true, false, false, true], '-s와 -es');
  ok(A.forms.length === 2 && A.forms.every(f => f.length === 3 && f[1].every(x => x.length === 2 && x.every(Boolean))), '2격 표');
  ok(A.pairs.every(p => p.length === 3 && p[1].length > 1 && p[1].every(x => x.length === 3 && x.every(Boolean)) && A.groups.some(g => g[2] === p[2])), '2격 견주기의 부분 이름');
}
eq(['muster', 'mir', 'genitiv', 'adjektiv', 'msg'].map(b => E.parse('#/' + b + '/tabelle').v), ['tabelle', 'tabelle', 'tabelle', 'tabelle', 'deck'], '요약표가 있는 묶음의 주소');

/* 4. 주소: 만든 주소를 다시 읽으면 같은 화면 */
E.DECKS.forEach(d => {
  eq(E.parse('#/' + d.k), { v: 'deck', b: d.k }, '묶음 주소 ' + d.k);
  Object.keys(d.groups).forEach(g => {
    const u = E.url(d.k, g), p = E.parse(u);
    ok(p.v === 'group' && p.b === d.k && p.g === g, '갈래 주소 ' + u + ' → ' + JSON.stringify(p));
    E.sets(d.groups[g].cards).forEach((s, i) => { const q = E.parse(E.url(d.k, g, i + 1)); ok(q.v === 'run' && q.g === g && q.s === i + 1, '세트 주소 ' + E.url(d.k, g, i + 1)); });
    ok(E.sets(d.groups[g].cards).reduce((a, s) => a + s.cards.length, 0) === d.groups[g].cards.length, '세트를 모으면 갈래의 카드 수와 같아야 함: ' + d.k + '/' + g);
  });
});
eq([E.parse(''), E.parse('#/liste'), E.parse('#/heute'), E.parse('#/heute/msg'), E.parse('#q=Bis%20gleich!'), E.parse('#/xyz'), E.parse('#/msg/9.9')],
  [{ v: 'cover' }, { v: 'liste' }, { v: 'heute', b: '' }, { v: 'heute', b: 'msg' }, { v: 'suche', q: 'Bis gleich!' }, { v: 'liste' }, { v: 'deck', b: 'msg' }], '표지 · 목록 · 오늘 복습 · 찾기 주소');
/* 옮긴 두 묶음의 주소는 Vokalab으로, 옮긴 표제를 찾는 주소는 Lehrwerk 검색으로 */
[['#/verben', 'verben'], ['#/verben/A2', 'verben'], ['#/verben/auf/2/rest', 'verben'], ['#/verben/%C3%BCber', 'verben'], ['#/heute/verben', 'verben'], ['#/verben/tabelle', 'verben/tabelle'],
  ['#/nomen', 'nomen'], ['#/nomen/B1/3', 'nomen'], ['#/heute/nomen', 'nomen'], ['#/nomen/tabelle', 'nomen/tabelle']].forEach(([a, b]) => eq(E.parse(a), { v: 'umzug', to: '../vokalab/#' + b }, '옮긴 묶음의 주소 ' + a));
eq([E.parse('#q=warten%20auf%20%2B%20Akk.'), E.parse('#q=denken+an+%2B+Akk.')], [{ v: 'umzug', to: '../suche/#q=' + encodeURIComponent('warten auf + Akk.') }, { v: 'umzug', to: '../suche/#q=' + encodeURIComponent('denken an + Akk.') }], '옮긴 표제를 찾는 예전 링크');
eq(E.parse('#q=den%20Hut%20ziehen%20vor%20%2B%20Dat.'), { v: 'suche', q: 'den Hut ziehen vor + Dat.' }, '격이 붙은 표제라도 여기 있는 카드면 이 앱에서 찾음');
ok(E.DECKS.every(d => !/verben|nomen/.test(d.k)) && !E.D.verben && !E.D.nomen, '옮긴 묶음이 남아 있음');

/* 5. 찾기: 검색(suche/)이 넘기는 표현(카드의 독일어, 회화는 첫 표현)으로 그 카드가 넷째 안에 나옴 */
E.ALL.forEach(c => {
  const q = E.parse('#q=' + encodeURIComponent(c.b === 'redemittel' ? c.all[0] : c.de)).q, i = E.find(q).findIndex(x => x.c.uid === c.uid);
  ok(i >= 0 && i < 4, '찾기에서 넷째 안에 나오지 않음: ' + q + ' → ' + (i + 1) + '번째');
});

/* 6. 학습 기록 */
function env(o, day) {
  const s = {}; let t = day || 20000;
  Object.keys(o || {}).forEach(k => { s[k] = JSON.stringify(o[k]); });
  const st = { get: k => (s[k] ? JSON.parse(s[k]) : null), set: (k, v) => { s[k] = JSON.stringify(v); } };
  const off = new Date().getTimezoneOffset() * 60000, R = X.records(E, st, () => t * 86400000 + off + 43200000);
  return { R, st, raw: s, go: d => { t += d; } };
}
{
  const c = E.D.msg.cards[0], k = E.D.msg.key, e = env();
  const at = () => { const r = e.st.get(k)[c.id]; return [r.b, r.due - e.R.today()]; };
  e.R.answer(c, true); eq(at(), [1, 1], '처음 맞히면 1번 상자, 내일');
  e.R.answer(c, true); eq(at(), [1, 1], '같은 날 다시 맞혀도 그대로(하루에 한 번만 올라감)');
  e.go(1); e.R.answer(c, true); eq(at(), [2, 3], '다음 날 맞히면 3일 뒤');
  e.go(3); e.R.answer(c, false); eq(at(), [0, 0], '틀리면 0번 상자, 오늘 다시');
  ok(e.R.isDue(c), '틀린 카드는 오늘 복습에 나옴');
  e.R.answer(c, true); eq(at(), [1, 1], '틀린 날 다시 맞히면 1번 상자');
  [2, 3, 4, 5, 5].forEach(b => { e.go(at()[1]); e.R.answer(c, true); eq(at(), [b, X.GAP[b]], '날이 되어 맞히면 ' + b + '번 상자'); });
}
{
  /* 옛 앱의 기록: 회화의 「외웠어요」 → 하루 20장씩. 옮긴 두 묶음의 기록은 읽지도 고치지도 지우지도 않음(Vokalab이 읽음) */
  const rm = E.D.redemittel.cards.slice(0, 45), old = { 'soda-nvv-known-v1': { A1: ['Hunger haben'] }, 'soda-nvv-leitner-v2': { 'A1|Hunger haben': { b: 2, due: 20000 } }, 'soda-vmp-leitner-v3': { 'A1|warten auf + Akk.': { b: 1, due: 19999 } } };
  const e = env(Object.assign({ 'soda-chunking-known': Object.fromEntries(rm.map(c => [c.id, true])) }, old));
  eq(e.R.due().length, 0, '옮긴 두 묶음의 카드는 표현 카드의 오늘 복습에 나오지 않음');
  ok(rm.every(c => e.R.known(c)), '회화의 「외웠어요」를 익힌 카드로 옮김');
  const by = {}; rm.forEach(c => { const d = e.R.rec(c).due - e.R.today(); by[d] = (by[d] || 0) + 1; });
  eq(by, { 1: 20, 2: 20, 3: 5 }, '옮긴 회화 카드는 하루 20장씩 복습에 나옴');
  const was = e.raw[E.D.redemittel.key]; e.R.load(); eq(e.raw[E.D.redemittel.key], was, '다시 열어도 한 번만 옮김');
  ok(e.raw['soda-chunking-known'], '옛 값은 지우지 않음');
  E.DECKS.forEach(d => e.R.reset(d.k)); e.R.load(); ok(!rm.some(c => e.R.known(c)), '회화의 기록을 지우면 옛 기록에서 다시 살아나지 않음');
  Object.keys(old).forEach(x => eq(e.raw[x], JSON.stringify(old[x]), '묶음마다 기록을 모두 지워도 옮긴 묶음의 기록은 그대로: ' + x));
}
{
  /* 오늘 복습: 30장까지, 오래 밀린 것부터 골라 묶음을 번갈아(묶음마다 20장씩 밀림) */
  const o = {}, T = 20000;
  E.DECKS.forEach(d => { o[d.key] = {}; d.cards.slice(0, 20).forEach((c, i) => { o[d.key][c.id] = { b: 1, due: T - i }; }); });
  const e = env(o, T), r = e.R.run('', null, rnd), u = new Set(r.map(c => c.uid));
  eq([e.R.due().length, r.length, u.size], [E.DECKS.length * 20, X.RUN, X.RUN], '밀린 카드 가운데 30장');
  ok(Math.min(...r.map(c => e.R.today() - e.R.rec(c).due)) >= 14, '오래 밀린 카드부터');
  ok(r.slice(0, 20).every((c, i) => !i || r[i - 1].b !== c.b), '묶음이 번갈아 나옴');
  ok(e.R.run('', Object.fromEntries(r.map(c => [c.uid, 1])), rnd).every(c => !u.has(c.uid)), '이어서 할 때 방금 답한 카드는 나오지 않음');
}

/* 7. 소리: 여덟 묶음 모두 기기의 독일어 음성으로 읽음(2027.01.01). 음성 파일을 부르지 않는지, 읽을 글에 표시가 남지 않는지, 음성을 고르는 기준이 Vokalab과 같은지 */
{
  ok(!/ton\.js|AUSD_TON|new Audio|<audio|\.mp3/.test(rd('ausdruecke/index.html') + rd('ausdruecke/assets/app.js') + rd('ausdruecke/assets/engine.js')), '표현 카드가 음성 파일을 부름');
  const M = window.AUSD.msg, msg = new Set(M.cards.flatMap(c => [c[4], ...c[6].map(l => l[1])])), alle = new Set(msg);
  E.ALL.forEach(c => [c.de, ...(c.all || []), ...c.ex.map(l => l[1])].forEach(t => alle.add(t)));
  alle.forEach(t => { const z = E.say(t); ok(z && E.say(z) === z && !/[가-힣…\/+\[\]{}\n]/.test(z), '읽을 글에 표시가 남음: ' + t + ' → ' + z); });
  msg.forEach(t => ok(!/\d\.(\s|$)|\d,\d|\bbzw\.|\bz\. ?B\./.test(E.say(t)), '기기의 음성이 다르게 읽을 수 있음(msg.js 의 lies 에 읽을 글을 적음): ' + t));
  Object.keys(M.lies).forEach(t => ok(msg.has(t) && M.lies[t] !== t, 'msg.js 의 lies 에 카드에 없는 문장이 있음: ' + t));

  const src = rd('vokalab/index.html'), i = src.indexOf('window.VokaTTS = (function(){'), code = src.slice(i, src.indexOf('\n})();', i) + 6), nix = () => {};
  const v = (name, lang, uri, online) => ({ name, lang, voiceURI: uri || name, localService: !online }), ko = v('Yuna', 'ko-KR', 'com.apple.voice.compact.ko-KR.Yuna');
  const ios = [ko, v('Eddy(독일어(독일))', 'de-DE', 'com.apple.eloquence.de-DE.Eddy'), v('할머니(독일어(독일))', 'de-DE', 'com.apple.eloquence.de-DE.Grandma'), v('Anna', 'de-DE', 'com.apple.voice.compact.de-DE.Anna')];
  const edge = [v('Microsoft Heami - Korean (Korean)', 'ko-KR'), v('Microsoft Ingrid Online (Natural) - German (Austria)', 'de-AT', '', 1), v('Microsoft Leni Online (Natural) - German (Switzerland)', 'de-CH', '', 1), v('Microsoft Hedda - German (Germany)', 'de-DE'), v('Microsoft Katja Online (Natural) - German (Germany)', 'de-DE', '', 1)];
  [[ios, 'Anna'], [[...ios, v('Petra(프리미엄)', 'de-DE', 'com.apple.voice.premium.de-DE.Petra')], 'Petra(프리미엄)'], [ios, '할머니(독일어(독일))', 'com.apple.eloquence.de-DE.Grandma'], [ios, 'Anna', '없어진 음성'],
   [[v('한국어 대한민국', 'ko_KR'), v('독일어 오스트리아', 'de_AT'), v('독일어 독일', 'de_DE')], '독일어 독일'], [edge, 'Microsoft Katja Online (Natural) - German (Germany)'], [edge, 'Microsoft Hedda - German (Germany)', null, 1],
   [[v('Google 한국의', 'ko-KR', '', 1), v('Google Deutsch', 'de-DE', '', 1)], 'Google Deutsch', null, 1], [[ko, v('Dena', 'den-US')], undefined], [[], undefined]].forEach(([list, soll, sel, off]) => {
    const w = { speechSynthesis: { getVoices: () => list, addEventListener: nix }, SpeechSynthesisUtterance: nix, addEventListener: nix };
    require('vm').runInNewContext(code, { window: w, document: { addEventListener: nix }, localStorage: { getItem: k => k === 'voka-tts-voice' ? sel || null : null }, navigator: { onLine: !off, userAgent: '' }, setTimeout: nix });
    eq([(X.voice(list, sel, off) || {}).name, (w.VokaTTS.pick() || {}).name], [soll, soll], '기기의 음성 고르기(표현 카드, Vokalab): ' + list.map(x => x.name));
  });

  /* 예전 녹음은 찾아보기만 씀: 표에 적힌 파일이 있고 남는 파일이 없는지 */
  const mp3 = new Set(fs.readdirSync(path.join(ROOT, 'ausdruecke/audio')).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)));
  Object.keys(TON).forEach(t => ok(mp3.has(TON[t]), '녹음 파일이 없음: ' + t));
  const used = new Set(Object.values(TON)); mp3.forEach(f => ok(used.has(f), '표에 없는 녹음 파일: ' + f + '.mp3'));
}

/* 8. 옛 주소: 폴더마다 넘기는 페이지 하나만 있고 알맞은 묶음으로 감(ausdruecke/tools/umzug.py). 앞의 둘은 Vokalab으로 */
[['verben-mit-praepositionen', 'vokalab', '#verben'], ['nomen-verb-verbindungen', 'vokalab', '#nomen'], ['redemittel', 'ausdruecke', '#/redemittel'], ['kuerze-wuerze', 'ausdruecke', '#/msg'], ['business-deutsch', 'ausdruecke', '#/business']].forEach(([f, app, k]) => {
  eq(fs.readdirSync(path.join(ROOT, f)), ['index.html'], f + '/ 에는 넘기는 페이지만 있어야 함');
  const s = rd(f + '/index.html');
  ok(s.includes("'" + k + "'") && s.includes('href="../' + app + '/' + k + '"') && s.includes('<link rel="canonical" href="https://sophiadeutschakademie.github.io/SODA-Lehrwerk/' + app + '/">'), f + '/ 가 ' + app + '/' + k + ' 로 가지 않음');
  ok(rd('assets/lern/track.js').includes(f), 'track.js 가 옛 폴더를 모름: ' + f);
});

/* 9. 자료 · 코드 파일의 주소에 ?v= 가 있고 파일 내용과 맞음(lern_build.py stamp 는 이미 붙어 있는 ?v= 만 고침) */
{ const s = rd('ausdruecke/index.html'), md5 = f => require('crypto').createHash('md5').update(fs.readFileSync(path.join(ROOT, 'ausdruecke', f))).digest('hex').slice(0, 10);
  const L = s.match(/(?:src|href)="(?:data|assets)\/[^"]+\.(?:js|css)[^"]*"/g) || [];
  ok(L.length >= 11, 'ausdruecke/index.html 이 부르는 파일이 너무 적음: ' + L.length);
  L.forEach(t => { const m = /"([^"?]+)(?:\?v=([0-9a-f]+))?"/.exec(t); ok(m && m[2] === md5(m[1]), '?v= 가 없거나 파일과 다름: ' + t); }); }

console.log((bad ? '실패 ' + bad + '개 / ' : '모두 통과 · ') + n + '가지');
process.exit(bad ? 1 : 0);
