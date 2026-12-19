/* SODA SATZWERKSTATT · 채점과 글 다루기(화면 없이 쓰는 부분). 브라우저에서는 window.SWE, node에서는 require()로 씁니다.
   모범 문장의 표시: [ ] 연결어 · { } 동사. 채점은 대소문자 · 문장부호 · ä/ae · ß/ss 차이를 보지 않습니다(tools/build.py의 norm과 같게). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SWE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PUNCT = /[.,;:!?…„“”"'’‘()«»]/g;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fold(s) { return String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss'); }
  /* 문장부호를 뺀 글(대소문자와 움라우트는 그대로) */
  function clean(s) { return String(s || '').replace(/[–—]/g, ' ').replace(PUNCT, ' ').replace(/\s+/g, ' ').trim(); }
  function norm(s) { return fold(clean(s)); }
  function words(s) { var c = clean(s); return c ? c.split(' ') : []; }
  /* 표시를 뺀 문장 */
  function plain(m) { return String(m || '').replace(/[\[\]{}]/g, ''); }
  /* 표시한 문장 → HTML: [ ] 연결어는 <b class="sw-k">, { } 동사는 <span class="sw-v"> */
  function html(m) {
    var out = '', s = String(m || ''), i, ch;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (ch === '[') out += '<b class="sw-k">';
      else if (ch === ']') out += '</b>';
      else if (ch === '{') out += '<span class="sw-v">';
      else if (ch === '}') out += '</span>';
      else out += esc(ch);
    }
    return out;
  }
  /* 받는 답 가운데 맞는 것의 번호, 없으면 -1 */
  function match(it, given) {
    var g = norm(given), i;
    if (!g) return -1;
    for (i = 0; i < it.a.length; i++) if (norm(plain(it.a[i])) === g) return i;
    return -1;
  }
  /* 문장으로는 맞지만 이 문형의 구조가 아닌 답(문항의 o)의 번호, 없으면 -1 */
  function off(it, given) {
    var g = norm(given), i;
    if (!g || !it.o) return -1;
    for (i = 0; i < it.o.length; i++) if (norm(it.o[i]) === g) return i;
    return -1;
  }
  /* 가장 긴 공통 낱말 줄(LCS): a · b는 접은 낱말 배열. 돌려주는 값 { n 길이, a: a에서 맞은 자리 표시, b: b에서 맞은 자리 표시 } */
  function lcs(a, b) {
    var n = a.length, m = b.length, t = [], i, j;
    for (i = 0; i <= n; i++) { t.push(new Array(m + 1)); for (j = 0; j <= m; j++) t[i][j] = 0; }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    var ma = [], mb = [];
    for (i = 0; i < n; i++) ma.push(false);
    for (j = 0; j < m; j++) mb.push(false);
    i = 0; j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { ma[i] = true; mb[j] = true; i++; j++; }
      else if (t[i + 1][j] >= t[i][j + 1]) i++;
      else j++;
    }
    return { n: t[0][0], a: ma, b: mb };
  }
  /* 쓴 답과 가장 가까운 받는 답의 번호(같은 낱말이 같은 순서로 가장 많이 겹치는 답, 같으면 길이가 가까운 답, 그래도 같으면 앞의 답) */
  function closest(it, given) {
    var g = words(given).map(fold), best = 0, bs = -1, i, w, l, sc;
    for (i = 0; i < it.a.length; i++) {
      w = words(plain(it.a[i])).map(fold);
      l = lcs(g, w);
      sc = l.n * 1000 - Math.abs(w.length - g.length) * 10 - i;
      if (sc > bs) { bs = sc; best = i; }
    }
    return best;
  }
  /* 쓴 답과 바른 문장을 낱말로 견줌: { g: [[낱말, 맞음]], t: [[낱말, 맞음]] } — 맞음 = 같은 순서로 겹치는 낱말 */
  function diff(given, target) {
    var gw = words(given), tw = words(target), l = lcs(gw.map(fold), tw.map(fold));
    return { g: gw.map(function (w, i) { return [w, l.a[i]]; }), t: tw.map(function (w, i) { return [w, l.b[i]]; }), n: l.n };
  }
  /* 맞은 답에서 대소문자 · 움라우트 표기가 다른 낱말: [[쓴 낱말, 바른 낱말]] (문장 첫 낱말의 첫 글자는 보지 않음) */
  function spelling(given, target) {
    var gw = words(given), tw = words(target), out = [], i, a, b;
    if (gw.length !== tw.length) return out;
    for (i = 0; i < gw.length; i++) {
      a = gw[i]; b = tw[i];
      if (a === b) continue;
      if (i === 0 && a.slice(1) === b.slice(1) && a.charAt(0).toLowerCase() === b.charAt(0).toLowerCase()) continue;
      if (fold(a) === fold(b)) out.push([a, b]);
    }
    return out;
  }
  function commas(s) { return (String(s || '').match(/,/g) || []).length; }
  return { esc: esc, fold: fold, clean: clean, norm: norm, words: words, plain: plain, html: html, match: match, off: off, closest: closest, diff: diff, spelling: spelling, commas: commas };
});
