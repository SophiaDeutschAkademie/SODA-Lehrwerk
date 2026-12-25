#!/usr/bin/env node
/* SODA SATZWERKSTATT 문항 확인 — 화면과 같은 채점(assets/engine.js)으로 assets/data.js의 모든 문항을 풀어 봅니다.
   실행: node satzwerkstatt/tools/verify.js            (build.py를 먼저 실행해 data.js를 새로 만든 뒤)
         UNIMORPH_DEU=/…/deu node satzwerkstatt/tools/verify.js   (낱말 꼴을 UniMorph 독일어 사전과도 견줌. 사전 파일은 저장소에 넣지 않음: https://github.com/unimorph/deu 의 deu)
   보는 것
     1. 받는 답은 모두 정답으로, 기본 문장 · 낱말을 하나 뺀 문장 · 종속절 동사를 둘째 자리에 둔 문장은 오답으로 채점되는지
     2. 성분 조각을 모범 문장 순서로 놓으면 정답인지, 덤 조각은 어느 답에도 없는 말인지, 덤 조각을 넣은 배열이 정답이 되지 않는지
     3. 「~」 문장(문장은 되지만 이 문형의 구조가 아닌 답)이 정답으로 채점되지 않고 따로 잡히는지
     4. 옆 낱말 둘을 바꾼 문장 가운데 정답으로 받는 것(받는 답끼리 그만큼만 다른 경우)을 찍어 눈으로 확인
     5. 소문자로만 쓴 답 · 문장부호 없는 답 · ae/oe/ue/ss로 쓴 답도 정답인지, 표시([ ] { })가 HTML로 바르게 바뀌는지
     6. 문장 키우기: 단계가 이어지는지(앞 단계의 모범 문장이 다음 단계 기본 문장의 앞부분인지)
     7. Syntalab 교재 · 문법 연습(../grammatik)에 똑같은 문장이 있는지(있으면 문장을 바꿈)
     8. (사전이 있으면) 문장에 쓴 낱말이 사전이나 아래 낱말 목록에 있는지 — 없는 낱말은 오타일 수 있으니 확인하고, 바른 낱말이면 OK_WORDS에 더함
     9. 구조 규칙(engine.js diagnose · why): 받는 답에는 아무 말도 하지 않는지, 알려진 틀린 답에는 바른 규칙과 갈래를 말하는지
    10. 배우는 데 쓰는 자료: 뜻 · 까닭 · 보기 · 순서 · 쓰임 묶음 · 쓰기 훈련 연결이 빠짐없이 이어지는지
    11. 날을 나눠 다시 보기(engine.js planFirst · planNext · pickFirst · pickReview): 1 · 3 · 7일 일정과 문장 고르기 */
'use strict';
const fs = require('fs');
const path = require('path');
const APP = path.dirname(__dirname);
global.window = {};
require(path.join(APP, 'assets', 'data.js'));
const E = require(path.join(APP, 'assets', 'engine.js'));
const D = global.window.SWD;
const ST = {}, BA = {}, BY = {};
D.structs.forEach(s => { ST[s.k] = s; });
D.bases.forEach(b => { BA[b.i] = b; });
D.items.forEach(it => { BY[it.i] = it; });
let bad = 0;
const err = (...a) => { bad++; console.log('✗', ...a); };
const note = (...a) => console.log('  ', ...a);

let nAns = 0, nMut = 0, nMake = 0, nOff = 0;
const swapsOk = [];
const SUB = { sub: 1, sub2: 1, sub3: 1, vorn: 1, objsatz: 1, sodass: 1, dadass: 1, wenn2: 1, nsverb: 1, alsob: 1, verbal: 1, wdass: 1, relw: 1, wasrel: 1, odass: 1, wenn3: 1, insof: 1, sub4: 1 };   /* 종속절이 있는 문형: 동사를 둘째 자리로 옮긴 문장은 오답이어야 함 */
for (const it of D.items) {
  const st = ST[it.s], base = BA[it.b];
  if (!st || !base) { err(it.i, '문형이나 기본 문장이 없음'); continue; }
  if (!!it.m !== !base.b) err(it.i, '만들기 표시와 기본 문장이 맞지 않음');
  if (it.m) { nMake++; if (!base.k) err(it.i, '만들기 문항에 뜻이 없음'); if (it.c) err(it.i, '만들기 문항에 제시어가 있음'); }
  else if (!st.how) err(it.i, '만들기만 하는 문형인데 기본 문장이 있음');
  const canon = E.plain(it.a[0]);
  if (/ \+ /.test(it.a.join(' '))) err(it.i, '받는 답에 나눔 표시( + )가 남음');
  it.a.forEach((a, k) => {
    nAns++;
    const p = E.plain(a);
    if (E.match(it, p) !== k) err(it.i, '받는 답이 제 번호로 채점되지 않음:', p);
    if (E.match(it, p.toLowerCase().replace(/[.,?!]/g, '')) !== k) err(it.i, '소문자 · 문장부호 없는 답:', p);
    if (E.match(it, p.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss')) !== k) err(it.i, 'ae/oe/ue/ss로 쓴 답:', p);
    const h = E.html(a);
    if ((h.match(/<b class="sw-k">/g) || []).length !== (h.match(/<\/b>/g) || []).length || (h.match(/<span class="sw-v">/g) || []).length !== (h.match(/<\/span>/g) || []).length || /[\[\]{}]/.test(h)) err(it.i, '표시 HTML:', a);
    if (h.replace(/<[^>]+>/g, '') !== E.esc(p)) err(it.i, '표시를 뺀 글이 다름:', a);
    /* 낱말 하나 빼기 */
    const w = E.words(p);
    for (let i = 0; i < w.length; i++) {
      const cut = w.slice(0, i).concat(w.slice(i + 1)).join(' ');
      nMut++;
      const m = E.match(it, cut);
      if (m >= 0 && E.norm(E.plain(it.a[m])) !== E.norm(cut)) err(it.i, '낱말을 뺀 문장이 정답:', cut);
    }
    /* 옆 낱말 둘 바꾸기 */
    for (let i = 0; i + 1 < w.length; i++) {
      if (E.fold(w[i]) === E.fold(w[i + 1])) continue;
      const sw = w.slice(); const t = sw[i]; sw[i] = sw[i + 1]; sw[i + 1] = t;
      nMut++;
      if (E.match(it, sw.join(' ')) >= 0 && k === 0) swapsOk.push(it.i + ': ' + sw.join(' '));
    }
  });
  if (base.b && E.match(it, base.b) >= 0) err(it.i, '기본 문장이 정답으로 채점됨');
  if (SUB[it.s]) {
    const m = /\[([^\]]+)\] (\S+) (.*?)\{([^}]+)\}([,.?])/.exec(it.a[0]);
    if (m && m[3].trim() && !/[\[\]{}]/.test(m[2] + m[3])) {
      const wrong = E.plain(it.a[0].replace(m[0], '[' + m[1] + '] ' + m[2] + ' {' + m[4] + '} ' + m[3].trim() + m[5]));
      nMut++;
      if (E.match(it, wrong) >= 0) err(it.i, '종속절 동사를 둘째 자리에 둔 문장이 정답:', wrong);
    }
  }
  /* 성분 조각 */
  if (!Array.isArray(it.t) || it.t.some(t => !t || /[\[\]{}+]/.test(t))) err(it.i, '성분 조각이 이상함', JSON.stringify(it.t));
  else {
    if (E.norm(it.t.join(' ')) !== E.norm(canon)) err(it.i, '성분 조각 ≠ 모범 문장');
    if (E.match(it, it.t.join(' ')) !== 0) err(it.i, '성분 조각을 차례로 놓아도 모범 문장으로 채점되지 않음');
    if (it.t.length < 3) err(it.i, '성분 조각이 3개 미만');
    const all = it.a.map(a => ' ' + E.norm(E.plain(a)) + ' ');
    (it.x || []).forEach(x => {
      const nx = ' ' + E.norm(x) + ' ';
      if (all.some(a => a.indexOf(nx) >= 0)) err(it.i, '덤 조각이 받는 답에 들어 있는 말:', x);
      /* 덤 조각을 모범 문장의 조각 하나와 바꿔 놓은 배열은 오답이어야 함 */
      it.t.forEach((t, k) => { const arr = it.t.slice(); arr[k] = x; nMut++; if (E.match(it, arr.join(' ')) >= 0) err(it.i, '덤 조각을 넣은 배열이 정답:', arr.join(' ')); });
    });
  }
  /* 「~」 문장 */
  (it.o || []).forEach(o => {
    nOff++;
    if (E.match(it, o) >= 0) err(it.i, '「~」 문장이 정답으로 채점됨:', o);
    if (E.off(it, o) < 0 || E.off(it, o.toLowerCase().replace(/[.,?!]/g, '')) < 0) err(it.i, '「~」 문장이 잡히지 않음:', o);
  });
  /* spelling: 명사를 소문자로 쓴 답에서 그 낱말을 짚는지 */
  const low = canon.replace(/(\s)([A-ZÄÖÜ])/g, (m, a, b) => a + b.toLowerCase());
  if (low !== canon && !E.spelling(low, canon).length) err(it.i, 'spelling이 소문자로 쓴 명사를 못 찾음');
  const df = E.diff(canon, canon);
  if (df.g.some(x => !x[1]) || df.t.some(x => !x[1])) err(it.i, 'diff: 같은 문장인데 다른 낱말이 있음');
}
/* 채점 예 */
/* 구조 규칙(engine.js diagnose): 받는 답 · 「~」 문장에는 아무 말도 하지 않아야 하고, 알려진 틀린 답에는 바른 규칙을 말해야 함 */
(function () {
  let said = 0;
  const strip = h => h.replace(/<[^>]+>/g, '');
  D.items.forEach(it => {
    it.a.forEach(a => { const r = E.diagnose(it, E.plain(a), BA[it.b].b, true); if (r.length) { said++; err(it.i, '받는 답에 구조 규칙을 말함:', E.plain(a), '→', r.map(strip).join(' / ')); } });
    it.a.forEach(a => { const p = E.parse(a).map(x => x.w).join(' '); if (E.norm(p) !== E.norm(E.plain(a))) err(it.i, 'parse 가 낱말을 잃음:', a); });
  });
  const T = [   /* [문항, 틀린 답, 규칙 글에 들어 있어야 할 말(없으면 규칙이 없어야 함)] — 학생들이 실제로 쓴 틀린 답에서 */
    ['ge02.sub', 'Obwohl ist er krank geht er zur Arbeit', ['「Obwohl」 뒤에서는 동사 「ist」 자리가 절의 맨 끝']],
    ['kc05.rel', 'Seit drei Monaten suche ich eine helle Wohnung mit Balkon die ist nicht zu teuer', ['「die」 뒤에서는 동사 「ist」']],
    ['kd04.klammer', 'Weil er erkältet ist er muss heute zu Hause bleiben', ['그 바로 뒤가 동사 「muss」']],
    ['la03.lassen', 'Wir liefern uns eine Pizza lassen', ['「lassen」 자리는 앞, 「liefern」 자리는 문장의 끝']],
    ['la05.lassen', 'Das Auto stehen hier lass', ['동사 「Lass」 자리가 맨 앞']],
    ['pr04.prap', 'Meine Schwester interessiert sich über moderne Kunst', ['쓰지 않는 조각이 들어갔어요: 「über moderne Kunst」']],
    ['kc04.inv', 'Ich suche seit drei Monaten eine helle Wohnung mit Balkon', ['기본 문장 그대로']],
    ['sb04.inv', 'Am Abend ich rufe meine Eltern an', ['「Am Abend」 바로 뒤가 동사 「rufe」']],
    ['ni02.nicht', 'Ich habe gelesen den Artikel nicht', ['「habe」 자리는 앞, 「gelesen」 자리는 문장의 끝']],
    ['vg04.vergl', 'Wir sind als geplant früher angekommen', []],
    /* 직접 쓴 답: 2026-12-25에 더한 문형에서 흔한 틀린 답 */
    ['rw01.relw', 'Das ist die Stadt, wo ich habe studiert', ['활용한 동사 「habe」 자리가 절의 맨 끝']],
    ['wn04.wenn3', 'Wenn sie mich hätte angerufen, wäre ich gekommen', ['활용한 동사 「hätte」 자리가 절의 맨 끝']],
    ['wn04.wenn3', 'Wenn sie mich angerufen hätte, ich wäre gekommen', ['그 바로 뒤가 동사 「wäre」']],
    ['ht01.haette', 'Du hättest mich sollen anrufen', ['「anrufen」 → 「sollen」']],
    ['px01.partsatz', 'Zu Hause angekommen, sie machte sofort das Licht an', ['덩어리가 첫 자리를 차지했어요. 그 바로 뒤가 동사 「machte」']],
    ['wi01.wie', 'Wie dauert lange der Kurs?', ['한 덩어리로 붙여 써요: 「Wie lange」']],
    ['wr01.wasrel', 'Sie hat die Prüfung bestanden, was freut mich sehr', ['「was」 뒤에서는 동사 「freut」']],
    ['av01.adv2', 'Das Zimmer gefällt mir, allerdings es ist zu teuer', ['「allerdings」 바로 뒤가 동사 「ist」']],
    ['bk01.bekom', 'Ich bekomme geschickt die Unterlagen per Post', ['「geschickt」 자리는 문장의 끝']],
    ['gg08.genug', 'Das Wasser ist warm genug, zu baden um', []],
    ['sx06.seidenn', 'Er kann seinen Namen nicht lesen, schreiben geschweige denn', []]
  ];
  T.forEach(([id, g, want]) => {
    const it = BY[id]; if (!it) { err('구조 규칙 시험: 없는 문항', id); return; }
    const r = E.diagnose(it, g, BA[it.b].b, true).map(strip);
    if (!want.length ? r.length : want.some(w => !r.some(x => x.indexOf(w) >= 0))) err(id, '구조 규칙이 다름:', g, '→', JSON.stringify(r));
  });
  if (!E.diagnose(BY['al04.als'], 'Ich wollte Pilot als Kind', '', false).join('').includes('동사가 빠졌')) err('구조 규칙: 빠진 동사를 알리지 않음');
  if (E.diagnose(BY['al04.als'], 'Ich wollte Pilot als Kind', '', false).join('').includes('werden')) err('구조 규칙: 다시 풀기 전에 모범 문장의 낱말을 드러냄');
  note('구조 규칙: 받는 답 ' + nAns + '개에 말한 규칙 ' + said + '개 · 틀린 답 시험 ' + T.length + '개');
})();

(function () {
  const it = BY['gr01.sub'];
  if (!it) { err('예로 쓰는 문항 gr01.sub가 없음'); return; }
  if (E.match(it, 'ich gehe früh ins bett weil ich müde bin') < 0) err('예: 소문자 답');
  if (E.match(it, 'Ich gehe früh ins Bett, weil ich bin müde.') >= 0) err('예: weil + 주문장 어순이 정답');
  if (E.match(it, 'Weil ich müde bin, ich gehe früh ins Bett.') >= 0) err('예: 종속절 뒤 도치 없음이 정답');
  const d = E.diff('Ich gehe früh ins Bett, weil ich bin müde.', E.plain(it.a[E.closest(it, 'Ich gehe früh ins Bett, weil ich bin müde.')]));
  if (d.g.filter(x => !x[1]).length !== 1) err('예: diff가 틀린 낱말 하나를 짚지 못함', JSON.stringify(d.g));
  /* 형제자매: 동생 · 언니처럼 나눠 말하는 한국어를 그대로 옮긴 답도 어미가 맞으면 받음 */
  [['se10.sein', 'Mein jüngerer Bruder ist noch Schüler.', 1], ['se10.sein', 'Mein älterer Bruder ist noch Schüler.', 0], ['se10.sein', 'Mein jüngeren Bruder ist noch Schüler.', 0], ['ak18.akk', 'Ich habe zwei jüngere Schwestern.', 1], ['ak07.akk', 'Ich habe einen großen Bruder.', 1], ['ak07.akk', 'Ich habe ein älterer Bruder.', 0]]
    .forEach(([id, g, ok]) => { if ((E.match(BY[id], g) >= 0) !== !!ok) err('예: 형제자매', id, g); });
  const v = BY['vo01.vorn'];
  if (!v || E.match(v, 'Ich gehe früh ins Bett, weil ich müde bin.') >= 0 || E.off(v, 'Ich gehe früh ins Bett, weil ich müde bin.') < 0) err('예: 종속절을 앞에 두는 문형에서 뒤에 둔 답이 따로 잡히지 않음');
})();

/* 10 · 배우는 데 쓰는 자료 */
(function () {
  const strip = h => String(h || '').replace(/<[^>]+>/g, '');
  const CO = {}; (D.codes || []).forEach(c => { CO[c[0]] = 1; });
  let nk = 0, nw = 0, ncs = 0;
  D.items.forEach(it => {
    const st = ST[it.s], b = BA[it.b];
    if (it.k) { nk++; if (it.m) err(it.i, '만들기 문항에 따로 쓴 뜻이 있음'); if (it.k === b.k) err(it.i, '뜻이 기본 문장의 뜻과 같은데 따로 들어 있음'); }
    if (!(it.k || b.k)) err(it.i, '완성 문장의 뜻이 없음');
    if (!!it.x !== !!it.w || (it.x && it.w.length !== it.x.length)) err(it.i, '덤 조각과 까닭의 수가 다름');
    (it.w || []).forEach((w, i) => {
      nw++;
      if (!CO[w[0]] || !strip(w[1])) err(it.i, '까닭이 이상함', JSON.stringify(w));
      /* 그 조각을 넣은 답에서 갈래를 바르게 알려 주는지, 다시 풀기 전에는 까닭(바른 꼴)을 드러내지 않는지 */
      const arr = it.t.slice(); let best = 0, bs = -1;
      it.t.forEach((t, k) => { let n = 0; const a = E.fold(t), c = E.fold(it.x[i]); while (n < a.length && a[n] === c[n]) n++; if (n > bs) { bs = n; best = k; } });
      arr[best] = it.x[i];
      const g = arr.join(' '), r1 = E.why(it, g, { base: b.b }), r2 = E.why(it, g, { base: b.b, reveal: true });
      if (r1.code !== w[0] && (it.x || []).length === 1) err(it.i, '덤 조각을 넣은 답의 갈래가 다름:', g, '→', r1.code, '≠', w[0]);
      if (r1.msg.join(' ').indexOf(w[1]) >= 0) err(it.i, '다시 풀기 전에 까닭을 드러냄:', g);
      if ((it.x || []).length === 1 && r2.msg.join(' ').indexOf(w[1]) < 0) err(it.i, '채점 뒤에 까닭이 나오지 않음:', g);
    });
    if (it.cs) {
      ncs++;
      if (!st.ch || !st.gl) err(it.i, '연결어 후보가 있는데 문형에 과제나 뜻이 없음');
      if (it.cs.length !== 2 || new Set(it.cs.concat([it.c])).size !== 3) err(it.i, '연결어 후보가 셋이 아님', JSON.stringify(it.cs));
      it.cs.forEach(c => {
        if (!st.gl[c]) err(it.i, '뜻이 없는 연결어 후보', c);
        it.a.forEach(a => { if ((' ' + E.norm(E.plain(a)) + ' ').indexOf(' ' + E.fold(c) + ' ') >= 0) err(it.i, '연결어 후보가 받는 답에 들어 있음', c); });
        const g = E.plain(it.a[0]).split(' ').map(w => E.fold(E.clean(w)) === E.fold(it.c) ? c : w).join(' ');
        if (E.match(it, g) >= 0) err(it.i, '다른 연결어를 쓴 답이 정답:', g);
        const r = E.why(it, g, { base: b.b, gl: st.gl });
        if (r.code !== 'c') err(it.i, '다른 연결어를 쓴 답의 갈래가 c가 아님:', g, '→', r.code);
      });
    } else if (st.ch) err(it.i, '연결어를 고르는 문형인데 후보가 없음');
  });
  const rk = {};
  D.structs.forEach(s => {
    if (typeof s.r !== 'number' || rk[s.r]) err('문형', s.k, '배우는 순서가 없거나 겹침'); rk[s.r] = s.k;
    (s.pre || []).forEach(p => { if (!ST[p] || ST[p].r >= s.r) err('문형', s.k, '먼저 익힐 문형이 뒤에 옴:', p); });
    if (!Array.isArray(s.exs) || s.exs.length !== 3 || s.exs.some(x => !x.d || !x.k)) err('문형', s.k, '보기가 세 문장이 아님');
    else s.exs.forEach(x => { if (/[\[\]{}]/.test(E.html(x.d))) err('문형', s.k, '보기 표시', x.d); });
    if (!!s.how !== !!s.mx) err('문형', s.k, '섞어 풀 때의 과제가 없음');
    if (s.gl) D.items.forEach(it => { if (it.s === s.k && it.c && !s.gl[it.c]) err('문형', s.k, '뜻이 없는 제시어', it.c); });
  });
  (D.groups || []).forEach(g => {
    if (g.m.length < 2) err('쓰임 묶음', g.k, '문형이 둘보다 적음');
    g.m.forEach(m => { if (!ST[m.s] || !BY[m.e] || BY[m.e].s !== m.s) err('쓰임 묶음', g.k, m.s, m.e); });
    if (new Set(g.m.map(m => m.s)).size !== g.m.length) err('쓰임 묶음', g.k, '같은 문형이 두 번');
  });
  (D.texts || []).forEach(t => t.s.forEach(k => { if (!ST[k]) err('쓰기 훈련', t.i, k); }));
  note('뜻 ' + nk + '개 · 덤 조각의 까닭 ' + nw + '개 · 연결어 고르기 ' + ncs + '문항 · 쓰임 묶음 ' + (D.groups || []).length + '개 · 쓰기 훈련 챕터 ' + (D.texts || []).length + '개');
  const T = [   /* [문항, 틀린 답, 갈래] — 직접 쓴 답 */
    ['gr01.sub', 'Ich gehe früh ins Bett, weil ich bin müde', 'v'], ['of01.oft', 'Wir essen Reis oft', 'o'], ['ge01.sub', 'Die Kinder spielt draußen, obwohl es schneit', 'f'],
    ['jp01.adjprap', 'Ich bin von der neuen Wohnung zufrieden', 'p'], ['nk02.kein', 'Ich habe heute nicht Zeit', 'm'], ['kc02.nomen', 'Ich suche eine heller Wohnung mit Balkon', 'k'],
    ['zd02.zeit2', 'Sie arbeitet vor drei Jahren hier', 'p'], ['co01.komp', 'Meine Tasche ist schwerer wie deine Tasche', 'w'], ['wd01.wdass', 'Ich möchte, dass du aufräumst dein Zimmer', 'v'], ['mz03.modzu', 'Die alte Brücke droht zu einstürzen', 'f'], ['fo01.fokus', 'Ich auch habe den Film gesehen', 'o']
  ];
  T.forEach(([id, g, want]) => { const r = E.why(BY[id], g, { base: BA[BY[id].b].b }); if (r.code !== want) err(id, '틀린 까닭의 갈래가 다름:', g, '→', r.code, '≠', want); });
})();

/* 11 · 날을 나눠 다시 보기 */
(function () {
  const eq = (a, b, w) => { if (JSON.stringify(a) !== JSON.stringify(b)) err('일정:', w, JSON.stringify(a), '≠', JSON.stringify(b)); };
  let p = E.planFirst(100, 1); eq(p, [0, 101, 1], '첫날');
  p = E.planNext(p, true, 101, 2); eq(p, [1, 104, 2], '첫째 복습을 맞힘');
  eq(E.planNext(p, false, 104, 3), [1, 105, 3], '둘째 복습을 틀림');
  p = E.planNext(p, true, 104, 3); eq(p, [2, 111, 3], '둘째 복습을 맞힘');
  p = E.planNext(p, true, 111, 4); eq(p, [3, 0, 4], '셋째 복습을 맞힘');
  const key = x => BA[x.b].b || x.b;
  D.structs.forEach(s => {
    const list = D.items.filter(x => x.s === s.k), f = E.pickFirst(list, E.N_FIRST, key);
    if (f.length !== Math.min(E.N_FIRST, new Set(list.map(key)).size) || new Set(f.map(key)).size !== f.length) err('첫날 문장', s.k, f.map(x => x.i).join(' '));
    const cu = new Set(list.map(x => x.c || '')), cf = new Set(f.map(x => x.c || ''));
    if (cu.size <= 4 && cf.size < cu.size) err('첫날 문장에 빠진 제시어', s.k, [...cu].filter(c => !cf.has(c)).join(' · '));
    /* 배운 뒤 세 번의 복습에서 새 문장이 두 개씩 나오는지 */
    const R = {}; f.forEach(x => { R[x.i] = [1, 1, 1, 1]; });
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let n = 0; n < 3; n++) {
      const a = E.pickReview(list, E.N_REV, x => R[x.i] || null, key, rnd);
      if (a.length !== 2 || a[0] === a[1]) err('복습 문장 수', s.k, n);
      if (new Set(list.filter(x => !R[x.i]).map(key)).size >= 2 && a.some(x => R[x.i])) err('복습에 푼 문장이 나옴', s.k, n, a.map(x => x.i).join(' '));
      a.forEach(x => { R[x.i] = [1, 1, 1, 2 + n]; });
    }
  });
  const il = E.interleave(D.items.filter(x => ['sub', 'adv', 'null'].indexOf(x.s) >= 0).slice(0, 40));
  if (il.length !== 40) err('interleave가 문항을 잃음');
  note('날을 나눠 다시 보기: 문형마다 첫날 ' + E.N_FIRST + '문장 + 복습 ' + E.N_REV + '문장씩 세 번');
})();

/* 문형 · 묶음 */
const perS = {};
D.items.forEach(it => { perS[it.s] = (perS[it.s] || 0) + 1; });
const FK = {}; D.fams.forEach(f => { FK[f.k] = 1; });
D.structs.forEach(s => {
  if ((perS[s.k] || 0) < 2) err('문형', s.k, '문항이 2개 미만');
  if (!FK[s.f]) err('문형', s.k, '묶음 없음');
  if (s.L && !D.lessons[s.L]) err('문형', s.k, 'Lektion 이름 없음');
  if (!s.t1 || !s.tp || !s.note || !s.mini) err('문형', s.k, '이름 · 설명 · 보기 문장이 빔');
  if (!Array.isArray(s.slots) || !s.slots.length || s.slots.some(r => !r.length || r.some(c => c.length !== 3 || !c[1]))) err('문형', s.k, '구조 그림이 이상함');
  else {
    const rows = s.slots.map(r => r.map(c => c[1]).join(' '));
    if (s.alt ? rows.indexOf(s.mini) < 0 : rows.join(' ') !== s.mini) err('문형', s.k, 'mini가 구조 그림의 문장과 다름');
    if (s.ex && rows.concat([rows.join(' ')]).indexOf(E.plain(s.ex.a)) < 0) err('문형', s.k, '보기의 모범 문장이 구조 그림의 문장과 다름');
  }
  if (!!s.how !== !!s.ex || !!s.how !== !!s.ask) err('문형', s.k, 'how · ask · ex가 맞지 않음');
  if (s.ex && /[\[\]{}]/.test(E.html(s.ex.a))) err('문형', s.k, '보기 표시');
  if (/[①②③]/.test(JSON.stringify(s))) err('문형', s.k, '동그라미 숫자(글꼴에 없음)');
});

/* 6 · 문장 키우기 */
(D.chains || []).forEach(c => {
  if (!c.steps || c.steps.length < 3) err('사슬', c.k, '단계가 3개 미만');
  c.steps.forEach((id, n) => {
    const it = BY[id];
    if (!it) { err('사슬', c.k, '없는 문항', id); return; }
    if (it.m) err('사슬', c.k, id, '만들기 문항은 단계로 쓰지 않음');
    if (n > 0) {
      const prev = E.plain(BY[c.steps[n - 1]].a[0]), b = BA[it.b].b;
      if (b !== prev && b.indexOf(prev + ' ') !== 0) err('사슬', c.k, id, '앞 단계의 모범 문장으로 시작하지 않음');
    }
  });
});

/* 7 · Syntalab과 같은 문장 */
(function () {
  const G = path.join(APP, '..', 'grammatik');
  if (!fs.existsSync(path.join(G, 'lessons'))) { note('grammatik/ 이 없어 교재와 견주지 않았어요.'); return; }
  let corpus = '';
  for (const dir of ['lessons', 'uebungen']) {
    for (const f of fs.readdirSync(path.join(G, dir))) {
      if (!/\.json$/.test(f)) continue;
      let s = fs.readFileSync(path.join(G, dir, f), 'utf8');
      try { const j = JSON.parse(s); s = typeof j === 'string' ? j : JSON.stringify(j); } catch (e) {}
      s = s.replace(/\\n|\\t|\\"/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ');
      corpus += ' ' + E.norm(s) + ' ';
    }
  }
  const seen = new Set();
  let hits = 0;
  const look = (id, txt, what) => {
    const n = E.norm(txt);
    if (n.split(' ').length < 4 || seen.has(n)) return;
    seen.add(n);
    if (corpus.indexOf(' ' + n + ' ') >= 0) { hits++; console.log('  Syntalab에 같은 문장:', id, what, '|', txt); }
  };
  D.items.forEach(it => it.a.forEach(a => look(it.i, E.plain(a), '답')));
  D.structs.forEach(s => { if (s.ex) look(s.k, E.plain(s.ex.a), '보기'); look(s.k, s.mini, '구조 그림'); if (s.alt) s.slots.forEach(r => look(s.k, r.map(c => c[1]).join(' '), '구조 그림')); });   /* 줄은 절 하나라 문장 조각임: 따로 선 문장(alt)일 때만 줄마다 견줌 */
  D.bases.forEach(b => { if (b.b) look(b.i, b.b, '기본'); });
  D.structs.forEach(s => (s.exs || []).forEach(x => look(s.k, E.plain(x.d), '보기 문장')));
  note('Syntalab 교재 · 문법 연습과 같은 문장: ' + hits + '개(네 낱말 이상인 문장만 견줌)');
  if (hits) err('교재와 같은 문장이 있어요. 문장을 바꾸세요.');
})();

/* 8 · 낱말 */
(function () {
  const p = process.env.UNIMORPH_DEU;
  if (!p || !fs.existsSync(p)) { note('UNIMORPH_DEU가 없어 낱말 검사는 건너뛰었어요.'); return; }
  const forms = new Set();
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const f = line.split('\t');
    if (f.length < 2) continue;
    forms.add(f[0].toLowerCase()); forms.add(f[1].toLowerCase());
  }
  /* 사전에 없는 기능어 · 부사 · 수 · 이름과, 눈으로 확인한 낱말 */
  const FUNC = ('der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner mein meine meinen meinem meiner meines dein deine sein seine seiner seines seinem seinen ihr ihre ihren ihrer ihres ihrem unser unsere unserer unseres unserem euer ' +
    'ich du er sie es wir ihr mich dich sich uns euch mir dir ihm ihn ihnen man jemand niemand alle aller alles nichts etwas viel viele vielen wenig mehr diese dieser dieses diesem ' +
    'und oder aber denn sondern weil da dass ob wenn falls als obwohl damit bevor nachdem während seit bis um zu ohne statt anstatt je desto umso so auch zwar trotzdem deshalb dann nicht nur sowohl weder noch entweder ' +
    'in im ins an am ans auf aus bei beim mit nach von vom vor zur zum über unter neben durch für wegen trotz gegen ' +
    'wo wann wie warum was wer worüber darüber dabei vorher hier dort heute morgen gestern jetzt bald schon noch sehr gerade früh früher spät später oft öfter immer ständig weiter kaum leicht gern bitte genau pünktlich draußen links rechts weg ' +
    'sieben neun zwanzig zwei 1900 1990 b1-prüfung ja nein').split(' ');
  const OK_WORDS = ('busan seoul korea berlin hamburg münchen wien österreich japan deutschland maria anna peter paul ' +
    'zugverspätung straßensperrung pilotenstreiks studienabschluss sitzungsbeginn schlafengehen luftqualität energieverbrauch abendessen mittagessen ' +
    'infrage einzukaufen wiederzusehen abzuschließen auszugehen abzuholen aufzuräumen anzuschnallen auszufüllende ' +
    'zusammenarbeite podcast wecker picknick gitarre klavier feiertag umweg filialen nachfrage rückgangs ' +
    'bügle bügele bügeln geöffnet unterschrift unterschreiben unterschreibenden lösenden lösendes beachtenden erreichbar lesbar ' +
    'heirat hochzeit abreise ankunft zunahme arbeitslosigkeit ehrlichkeit rücksicht einfluss wirtschaft opposition ' +
    /* UniMorph에 없지만 바른 낱말(2026-12 눈으로 확인) */
    'firma indem jede jeden kritik nein-frage pasta regens sitzung sprecherin tennis vielleicht bin ist sind war sei wäre wären ' +
    'abgeschickt abschicken angekommen ankamen arbeite arbeitet arbeiten bellende deren dessen einschläft ersten freuen freut ganzen gebaute gefreut gekaufte gesunkenen ' +
    'frankfurt leipzig halb online freue kennenlerne jemandem kommende nächste plötzlich plötzliche plötzlichen schließt sinkenden sofort stehe steht steigenden telefonierende wartenden wiedersehe wohnende zunimmt zusammen').split(' ');
  /* 문형 중심으로 다시 짜면서 더한 낱말(2026-12 눈으로 확인) */
  const NEW_WORDS = ('chef damals deutschkurs einmal ferien praxis rückenschmerzen schultag schweiz seitdem spanien stimmung studierenden volkshochschule zuerst zweimal ' +
    'ab allein allem außerdem dafür danach daran darauf davon deinen halben losfahre nachts pro rechtzeitig sonst tut unseren versteht viert ' +
    'weiterarbeiten weiterzuarbeiten wieder zufriert zurück').split(' ');
  /* 구조 · 품사 · 전치사 묶음을 더하면서 넣은 낱말(2026-12-19 눈으로 확인) */
  const MORE_WORDS = ('berger dresden euro jan kim köln lisa lotto mia tom zugspitze deutschlands internet stress podcasts ' +
    'autofahren autofirma geldautomaten großstadt lieblingsessen lieblingsgetränk läuferin lügnerin unterstützung wanderweg überraschung ' +
    'angeblich anscheinend einerseits andererseits hoffentlich unbedingt jederzeit genauso täglich tägliches hierher herum vorbei entlang zufolge zuliebe aufs ' +
    'sobald solange sodass doch her ganz ganze gerne weniger darum denen wem wen wobei wofür womit woran worauf wovor zwischen ' +
    'angestellten arbeitslose erwachsene studierende schönste bester höchste höchsten dritten letztes nächstes liebsten andere ' +
    'abfährt abreisten ankomme ankommt arbeitest arbeitete aufhört ausschaltet besteht bist gearbeitet gewesen verstehst wärest wärst bestandenen ' +
    'auszufüllenden einzuhaltenden klärenden lösende unterschätzendes zahlende übersetzende lesende singende unten reisende reisenden').split(' ');
  /* 문형마다 12문장 이상으로 늘리고 새 문형 · 문장 키우기를 더하면서 넣은 낱말(2026-12-24 눈으로 확인) */
  const ADD_WORDS = ('heidelberg lee service unpünktlichkeit weltreise arbeiterin ' +
    'vermutlich wohin anderen davor meisten koreanische schönsten schüchtern wohler zwölf ' +
    'aufsteht seid verließ verstehe geschriebene gestiegenen gewaschene singenden spielenden ' +
    'aufzuhaltende beantwortenden einzureichenden überweisende ' +
    'italien mimi anfrage beliebtheit energiekosten million preiserhöhung rückkehr stellvertreterin unfallzahlen veröffentlichung öffnungszeiten ' +
    'anhand anlässlich anstelle aufgrund außerhalb bezüglich hinsichtlich infolge innerhalb mithilfe zugunsten imstande ' +
    'manchmal meistens nie dazu nächsten abzubrechen zurückkehrt').split(' ');
  /* 문형마다 보기 세 문장을 쓰면서 넣은 낱말(2026-12-24 눈으로 확인) */
  const EX_WORDS = 'bern bonn ankam ankommst besten endlich erst gelieferten kaufenden lesenden schlafende umzog ziemlich'.split(' ');
  /* 문형 31가지와 문장 · 문장 키우기를 더하면서 넣은 낱말(2026-12-25 눈으로 확인. altesten · gutesten · vermögte는 일부러 틀리게 쓴 덤 조각) */
  const MEHR_WORDS = ('abgenommen abnahm absieht achtzig alleine allerdings altesten anderer anderes anders angeht anmachst anrufst anruft anzusprechen aufpasst aufräume ' +
    'aufräumst aufstehst ausdrückt ausgebucht bauarbeiten beantwortende beide beiden beste bezahlbar bezahlbare bio-produkte brandfall buslinie dadurch ' +
    'dagegen daraus darin deinem dennoch diesen dreihundert dreitausend drinnen einkauft einstürzt einverstanden erwartenden fernsieht flecken folglich ' +
    'frühesten fünfzig ganzes gefallene genug geschweige größere grüßt gutesten halbe hindurch hinein hineinpasst insofern insoweit inzwischen italienische ' +
    'jedem jeder jedes klimaschutz konto kopfschmerzen kostenlos lena lieblingsspiel lieblingssport luden max miteinander mitgefahren mitkommst mitkommt ' +
    'mitspielt momo mut per pleitegeht pleitezugehen polizeilicher pool reisekosten respekt rhein schauspielerin schließlich schnellsten schwindlig selber ' +
    'selbst siebzig siegerin sofern sogar solche sortierende spanierin standen stattdessen stehst ständige ständiger tanzkurs tickets ulm ums umtauschbar ' +
    'verließen vermögte verzollen vieles wachsende warst wartezimmer welche welchem welchen welcher welches wenige wenngleich wlan wochenlang wogegen woher ' +
    'wohingegen worum wovon yoga zumal zurzeit ältesten').split(' ');
  const ok = new Set(FUNC.concat(OK_WORDS, NEW_WORDS, MORE_WORDS, ADD_WORDS, EX_WORDS, MEHR_WORDS));
  const unknown = {};
  const see = (id, txt) => E.words(String(txt || '')).forEach(w => {
    const l = w.toLowerCase();
    if (forms.has(l) || ok.has(l) || /^\d+$/.test(l) || /[가-힣]/.test(l)) return;
    (unknown[w] = unknown[w] || []).push(id);
  });
  D.items.forEach(it => {
    it.a.forEach(a => see(it.i, E.plain(a))); (it.x || []).forEach(x => see(it.i, x)); (it.o || []).forEach(o => see(it.i, o));
    if (it.c) see(it.i, it.c.replace(/[+…/·→]|-bar/g, ' '));
  });
  D.bases.forEach(b => see(b.i, b.b));
  D.structs.forEach(s => { if (s.ex) { see(s.k, s.ex.b); see(s.k, E.plain(s.ex.a)); } see(s.k, s.mini); s.slots.forEach(r => r.forEach(c => see(s.k, c[1]))); (s.exs || []).forEach(x => see(s.k, E.plain(x.d))); });
  const ks = Object.keys(unknown).sort();
  note('사전 · 낱말 목록에 없는 낱말 ' + ks.length + '개' + (ks.length ? ' (오타가 아니면 NEW_WORDS에 더하세요):' : ''));
  ks.forEach(k => console.log('    ' + k + '  ← ' + unknown[k].slice(0, 3).join(', ')));
})();

console.log('문형 ' + D.structs.length + '가지 · 문항 ' + D.items.length + '개(만들기 ' + nMake + ') · 받는 답 ' + nAns + '개 · 「~」 문장 ' + nOff + '개 · 문장 키우기 ' + (D.chains || []).length + '줄 · 바꿔 본 문장 ' + nMut + '개');
console.log('옆 낱말을 바꿔도 정답인 문장 ' + swapsOk.length + '개(받는 답끼리 그만큼만 다른 경우, 눈으로 확인):');
swapsOk.forEach(s => console.log('    ' + s));
console.log(bad ? '잘못 ' + bad + '개' : '잘못 0');
process.exit(bad ? 1 : 0);
