/* 눈치코치 · 변화 훈련의 단서와 설명. 지금 문제의 문장을 읽고 만듭니다(AI 없음). 모르는 꼴이면 아무 말도 하지 않습니다(틀린 말을 하지 않으려고).
   시험: node tools/coach/form.test.js */
(function (W) {
  'use strict';
  var RG = { m: '남성', f: '여성', n: '중성', p: '복수' }, RC = { N: '1격', A: '4격', D: '3격', G: '2격' };
  /* 관계문의 동사와 전치사마다 [문장에서 찾을 말, 단서(답은 말하지 않음), 설명] */
  var RV = {
    N: [[/ gefällt?| gefallen/, '<b>mir</b>는 3격이에요. 그러면 관계문의 주어는 무엇인가요?', '<b>gefallen</b>은 마음에 드는 것이 주어예요. 그래서 1격이에요. mir는 3격이에요.'],
      [/./, '관계문에 주어가 보이나요?', '관계문에 다른 주어가 없어요. 빈칸이 주어라서 1격이에요.']],
    A: [[/ getroffen /, '주어는 ich예요. <b>treffen</b>은 몇 격과 쓰나요?', '<b>treffen</b>은 4격 목적어와 써요. 주어는 ich예요.'],
      [/ gekauft /, '주어는 ich예요. <b>kaufen</b>은 몇 격과 쓰나요?', '<b>kaufen</b>은 4격 목적어와 써요. 주어는 ich예요.'],
      [/ empfehlen /, '주어는 ich이고, dir는 「너에게」예요. 추천하는 것은 몇 격인가요?', '<b>empfehlen</b>에서 추천하는 것은 4격이에요. 추천받는 사람 dir는 3격이에요.'],
      [/ besuche/, '주어는 ich예요. <b>besuchen</b>은 몇 격과 쓰나요?', '<b>besuchen</b>은 4격 목적어와 써요. 주어는 ich예요.'],
      [/ suche/, '주어는 ich예요. <b>suchen</b>은 몇 격과 쓰나요?', '<b>suchen</b>은 4격 목적어와 써요. 주어는 ich예요.']],
    D: [[/ helfe/, '<b>helfen</b>은 몇 격과 쓰나요? 우리말 「~를 돕다」와 달라요.', '<b>helfen</b>은 우리말로 「~를 돕다」이지만 독일어에서는 3격과 써요.'],
      [/ gehört/, '주어는 das Fahrrad예요. <b>gehören</b>은 주인을 몇 격으로 말하나요?', '<b>gehören</b>은 주인을 3격으로 말해요. 주어는 das Fahrrad예요.'],
      [/ gegeben /, '주어는 ich이고, 준 것은 das Buch예요. 받는 사람은 몇 격인가요?', '<b>geben</b>에서 받는 사람은 3격이에요. 준 것(das Buch)은 4격이에요.']]
  };
  var RP = {
    mit: ['빈칸 앞에 <b>mit</b>가 있어요. mit 뒤에는 몇 격이 오나요?', '<b>mit</b> 뒤에는 늘 3격이 와요.'],
    von: ['빈칸 앞에 <b>von</b>이 있어요. von 뒤에는 몇 격이 오나요?', '<b>von</b> 뒤에는 늘 3격이 와요.'],
    'in': ['빈칸 앞에 <b>in</b>이 있어요. 위치(Wo?)인가요, 방향(Wohin?)인가요?', '위치(Wo?)를 말하는 <b>in</b> 뒤에는 3격이 와요.'],
    auf: ['<b>warten auf</b> 뒤에는 몇 격이 오나요?', '<b>warten auf</b> 뒤에는 4격이 와요.'],
    'für': ['빈칸 앞에 <b>für</b>가 있어요. für 뒤에는 몇 격이 오나요?', '<b>für</b> 뒤에는 늘 4격이 와요.']
  };
  /* 관계대명사 문제 하나 → { ant 앞 명사, g 성, c 격, h 단서, e 설명 }. 모르는 꼴이면 null(틀린 말을 하지 않는다) */
  function relOf(it) {
    var s = it && it.full && it.full[0][1], p = String(it && it.cell).split('|'), m = /^Das (?:ist|sind) (.+?), (?:(mit|von|in|auf|für) )?(der|die|das|den|dem|denen|dessen|deren) (.+)\.$/.exec(s || ''), x = null, h, e, n, r;
    if (!m || !RG[p[1]] || !RC[p[0]]) return null;
    r = ' ' + m[4] + ' ';
    if (m[2]) x = RP[m[2]];
    else if (p[0] === 'G') { n = m[4].split(' ')[0]; x = ['빈칸 바로 뒤에 관사 없이 <b lang="de">' + n + '</b>가 왔어요. 누구의 ' + n + '인가요?', '「' + m[1] + '의 ' + n + '」처럼 「~의」를 말해서 2격이에요. 뒤에 오는 명사의 성은 상관없고 앞 명사만 봐요.']; }
    else (RV[p[0]] || []).some(function (v) { if (v[0].test(r)) { x = [v[1], v[2]]; return true; } });
    return x ? { ant: m[1], g: RG[p[1]], c: RC[p[0]], h: x[0], e: x[1], a: m[3] } : null;
  }
  function yeyo(w) { return w + (w === '복수' ? '예요' : '이에요'); }
  /* 다른 연습: 그 문제의 풀이 가운데 답이 들어 있지 않은 첫 줄만 단서로 쓴다 */
  function clueOf(it) {
    var a = [], o = '';
    (it.alts || [it.ans]).concat(it.fills || []).forEach(function (x) { String(x).split(/[ |]+/).forEach(function (w) { if (w) a.push(w.toLowerCase()); }); });
    (it.why || []).some(function (w) {
      var t = w.replace(/<[^>]+>/g, ''), l = t.toLowerCase();
      if (/→/.test(t) || a.some(function (x) { return (' ' + l.replace(/[^a-zäöüß0-9-]+/g, ' ') + ' ').indexOf(' ' + x + ' ') >= 0; })) return false;
      o = w; return true;
    });
    return o;
  }
  function hintOf(it) {
    var r, c;
    if (!it) return '';
    if (it.drill === 'rel') { r = relOf(it); return r ? '앞 명사는 <b>' + yeyo(r.g).replace(r.g, r.g + '</b>') + '. ' + r.h : ''; }
    c = /^(k2|praet|perf|modal|komp)$/.test(it.drill) ? '' : clueOf(it); return c ? c : '';
  }
  function whyOf(it) {
    var r;
    if (it && it.drill === 'rel') { r = relOf(it); return r ? '<p>' + r.e + '</p><p>앞 명사 <span lang="de">' + r.ant + '</span> → ' + r.g + '<br>' + r.g + ' ' + r.c + ' → <b lang="de">' + r.a + '</b></p>' : ''; }
    return it ? '<p>' + it.why.join('</p><p>') + '</p>' : '';
  }
  
  /* 맞혔을 때의 까닭 한 줄: 그 문제의 풀이에서 짧은 첫 줄 */
  function okOf(it) {
    var r, o = ''; if (!it) return ''; if (it.drill === 'rel') { r = relOf(it); return r ? r.e.split(/(?<=요\.)\s/)[0] : ''; }
    (it.why || []).some(function (w) { var t = w.replace(/<[^>]+>/g, ''); if (t.length > 80) return false; o = w; return true; }); return o;
  }
  W.SodaCoachForm = { okOf: okOf, relOf: relOf, clueOf: clueOf, hintOf: hintOf, whyOf: whyOf };
})(typeof window !== 'undefined' ? window : globalThis);
