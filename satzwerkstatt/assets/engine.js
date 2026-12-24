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

  /* ───── 틀린 까닭을 구조 규칙으로 ─────
     표시한 문장 → 낱말 줄: [{ w 낱말, f 접은 낱말, t '' · 'v' 동사 · 'k' 연결어 · 넣은 말, c 절 번호(표시 밖의 쉼표로 나눔), g 표시 묶음 번호 }] */
  function parse(m) {
    var out = [], s = String(m || ''), t = '', c = 0, g = 0, buf = '', i, ch;
    function flush() {
      var w = clean(buf); buf = '';
      if (w) w.split(' ').forEach(function (x) { out.push({ w: x, f: fold(x), t: t, c: c, g: t ? g : 0 }); });
    }
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (ch === '[' || ch === '{') { flush(); t = ch === '[' ? 'k' : 'v'; g++; }
      else if (ch === ']' || ch === '}') { flush(); t = ''; }
      else if (ch === ',' && !t) { flush(); c++; }
      else buf += ch;
    }
    flush();
    return out;
  }
  /* 절마다: ws 낱말, k 맨 앞의 표시한 말(없으면 null), vg 동사 묶음들(붙어 있는 동사 표시는 한 묶음),
     type 'sub' 맨 앞 연결어 + 맨 끝의 동사 묶음 하나(종속절 · 관계문) · 'main' 그 밖 */
  var SUBJ = ' weil dass ob wenn als obwohl damit bevor nachdem waehrend bis seit seitdem sobald solange indem falls da sodass ';
  function clauses(P) {
    var by = [], out = [];
    P.forEach(function (x) { (by[x.c] = by[x.c] || []).push(x); });
    by.forEach(function (ws) {
      var k = null, vg = [], cur = null, i;
      if (ws[0].t === 'k') { k = []; for (i = 0; i < ws.length && ws[i].t === 'k' && ws[i].g === ws[0].g; i++) k.push(ws[i]); }
      else if (by.length > 1 && SUBJ.indexOf(' ' + ws[0].f + ' ') >= 0) k = [ws[0]];   /* 표시하지 않은 접속사로 시작하는 절 */
      ws.forEach(function (x, j) {
        if (x.t !== 'v') { cur = null; return; }
        if (cur && ws[j - 1].t === 'v') cur.push(x); else { cur = [x]; vg.push(cur); }
      });
      var last = vg.length ? vg[vg.length - 1] : null;
      var sub = !!(k && vg.length === 1 && last[last.length - 1] === ws[ws.length - 1] && ws.indexOf(last[0]) > k.length);
      out.push({ ws: ws, k: k, vg: vg, type: sub ? 'sub' : 'main' });
    });
    return out;
  }
  function seqAt(gw, seq, from) {
    var i, j, ok;
    for (i = from || 0; i + seq.length <= gw.length; i++) {
      ok = true;
      for (j = 0; j < seq.length; j++) if (gw[i + j] !== seq[j]) { ok = false; break; }
      if (ok) return i;
    }
    return -1;
  }
  function qd(t) { return '「<span lang="de">' + esc(t) + '</span>」'; }
  function ww(a) { return a.map(function (x) { return x.w; }).join(' '); }
  /* 틀린 답에서 알려 줄 구조 규칙(HTML 문장, 둘까지). 확신할 수 있을 때만 말하고, 받는 답에는 아무것도 내지 않습니다.
     base: 기본 문장(그대로 쓴 답을 알아봄), reveal: 답을 본 뒤인지(다시 풀기 전에는 학생이 쓰지 않은 모범 문장의 낱말을 드러내지 않음) */
  function diagnose(it, given, base, reveal) {
    var out = [], gw = words(given).map(fold);
    if (!gw.length || match(it, given) >= 0) return out;
    if (base && norm(base) === norm(given)) return ['기본 문장 그대로예요. 과제에 맞게 바꿔 쓰세요.'];
    var P = parse(it.a[closest(it, given)]), cs = clauses(P), pf = P.map(function (x) { return x.f; });
    var posOf = function (seq, from) { return seqAt(gw, seq.map(function (x) { return x.f; }), from || 0); };
    (it.x || []).some(function (x) {
      var s = words(x).map(fold);
      if (s.length && seqAt(gw, s, 0) >= 0 && seqAt(pf, s, 0) < 0) { out.push('쓰지 않는 조각이 들어갔어요: ' + qd(x)); return true; }
      return false;
    });
    cs.forEach(function (c, ci) {
      var ws = c.ws, k = c.k, vg = c.vg;
      if (!vg.length || out.length >= 2) return;
      var first = vg[0], last = vg[vg.length - 1], v1 = first[0], p, q, j;
      if (c.type === 'sub') {
        p = posOf(k, 0); if (p < 0) return;
        var fin = last[last.length - 1];
        q = gw.indexOf(fin.f, p + k.length);
        if (q < 0) { if (gw.indexOf(fin.f) >= 0) out.push(qd(ww(k)) + ' 뒤에서는 동사 ' + qd(ww(last)) + ' 자리가 절의 맨 끝이에요.'); return; }
        var used = {}, mx = -1;
        ws.forEach(function (x) {
          if (x.t === 'v' || k.indexOf(x) >= 0) return;
          for (var n = p + k.length; n < gw.length; n++) if (!used[n] && gw[n] === x.f) { used[n] = 1; if (n > mx) mx = n; break; }
        });
        if (mx > q) out.push(qd(ww(k)) + ' 뒤에서는 동사 ' + qd(ww(last)) + ' 자리가 절의 맨 끝이에요.');
        return;
      }
      if (ws[0] === v1) {
        if (ci === 0) { if (gw.indexOf(v1.f) > 0) out.push('이 문장은 동사 ' + qd(v1.w) + ' 자리가 맨 앞이에요.'); }
        else if (cs[ci - 1].type === 'sub') {
          var pc = cs[ci - 1], pv = pc.vg[0][pc.vg[0].length - 1], pk = posOf(pc.k, 0);
          q = pk < 0 ? -1 : gw.indexOf(pv.f, pk + pc.k.length);
          if (q >= 0 && gw.indexOf(v1.f) >= 0 && gw[q + 1] !== v1.f) out.push('종속절이 첫 자리를 차지했어요. 그 바로 뒤가 동사 ' + qd(v1.w) + ' 자리예요.');
        }
      } else if (k && ws[k.length] === v1) {
        p = posOf(k, 0);
        if (p >= 0 && gw.indexOf(v1.f) >= 0 && gw[p + k.length] !== v1.f) out.push(qd(ww(k)) + ' 바로 뒤가 동사 ' + qd(v1.w) + ' 자리예요. 동사는 둘째 자리를 지켜요.');
      }
      if (out.length < 2 && vg.length >= 2 && ws[ws.length - 1] === last[last.length - 1]) {
        var a1 = gw.indexOf(v1.f), l0 = last[0];
        if (a1 >= 0 && gw.indexOf(l0.f) >= 0) {
          var a2 = gw.indexOf(l0.f, a1 + 1), bad = a2 < 0;
          if (!bad) for (j = ws.indexOf(first[first.length - 1]) + 1; j < ws.indexOf(l0) && !bad; j++) if (gw.indexOf(ws[j].f, a1 + 1) > a2) bad = true;
          if (bad) out.push('동사가 둘로 나뉘어요. ' + qd(ww(first)) + ' 자리는 앞, ' + qd(ww(last)) + ' 자리는 ' + (cs.length > 1 ? '절' : '문장') + '의 끝이에요.');
        }
      }
    });
    if (!out.length) {   /* 낱말은 그대로인데 표시한 말(연결어 · 넣은 말)이나 동사가 없을 때 */
      var gs = {}, order = [];
      P.forEach(function (x) { if (x.t) { if (!gs[x.g]) { gs[x.g] = []; order.push(x.g); } gs[x.g].push(x); } });
      order.some(function (g) {
        if (posOf(gs[g], 0) >= 0) return false;
        var v = gs[g][0].t === 'v';
        out.push(reveal ? (v ? '동사를 확인하세요: ' : '표시한 말을 확인하세요: ') + qd(ww(gs[g])) : v ? '동사가 빠졌거나 꼴이 달라요.' : '넣어야 할 말이 빠졌거나 꼴이 달라요.');
        return true;
      });
    }
    return out.slice(0, 2);
  }
  return { esc: esc, fold: fold, clean: clean, norm: norm, words: words, plain: plain, html: html, match: match, off: off, closest: closest, diff: diff, spelling: spelling, commas: commas, parse: parse, diagnose: diagnose };
});
