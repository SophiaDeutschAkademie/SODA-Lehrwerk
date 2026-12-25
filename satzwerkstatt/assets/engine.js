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
  /* 형제자매: 한국어는 동생(it.sb 'j') · 언니 · 오빠 · 형 · 누나(it.sb 'a')를 나누지만 모범 문장은 Bruder · Schwester 하나라서,
     jüngerer · kleiner / älterer · großer 를 붙인 답도 받습니다. 어미가 앞말과 맞을 때만 뺍니다. */
  var SIB = { j: '(?:juenger|klein)', a: '(?:aelter|gross)' };
  function sib(it, g) {
    var s = SIB[it.sb];
    return s ? g.replace(new RegExp('\\b((?:[mds]ein|k?ein|ihr|unser|euer) )' + s + 'er (?=bruder\\b)|\\b(\\w+e )' + s + 'e (?=schwester\\b)|\\b(\\w+e[nmrs] )' + s + 'en (?=bruder|brueder|schwester)|\\b((?:zwei|drei) )' + s + 'e (?=brueder\\b|schwestern\\b)', 'g'),
      function (m, a, b, c, d) { return a || b || c || d; }) : g;
  }
  /* 받는 답 가운데 맞는 것의 번호, 없으면 -1 */
  function match(it, given) {
    var g = norm(given), h, i;
    if (!g) return -1;
    for (i = 0; i < it.a.length; i++) if (norm(plain(it.a[i])) === g) return i;
    h = it.sb ? sib(it, g) : g;
    if (h !== g) for (i = 0; i < it.a.length; i++) if (norm(plain(it.a[i])) === h) return i;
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
  var SUBJ = ' weil dass ob wenn als obwohl damit bevor nachdem waehrend bis seit seitdem sobald solange indem falls da sodass ehe sofern zumal wohingegen wenngleich ';
  /* 바로 뒤에 동사 표시가 와도 「첫 자리 + 둘째 자리 동사」가 아닌 말: um zu lesen · geschweige denn schreiben · aber haben keine Zeit */
  var NOINV = ' und aber oder denn sondern um ohne statt anstatt geschweige ';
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
  function same(a, b) { return a.slice().sort().join(' ') === b.slice().sort().join(' '); }
  function qd(t) { return '「<span lang="de">' + esc(t) + '</span>」'; }
  function ww(a) { return a.map(function (x) { return x.w; }).join(' '); }
  /* 틀린 까닭의 갈래(data.js의 codes와 같은 열쇠): v 동사 자리 · k 격과 어미 · p 전치사 · f 동사 꼴 · w 낱말과 품사 · c 연결어 고르기 · o 말의 순서 · m 빠진 말 */
  var HINT = { k: '격이나 어미를 확인하세요.', p: '어떤 전치사와 쓰는지 확인하세요.', f: '동사의 꼴을 확인하세요.', w: '이 문형에 맞는 낱말인지 확인하세요.' };
  var DETS = (' der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner keines mein meine meinen meinem meiner meines dein deine deinen deinem deiner deines ' +
    'sein seine seinen seinem seiner seines ihr ihre ihren ihrem ihrer ihres unser unsere unseren unserem unserer unseres euer eure euren eurem eurer eures dieser diese dieses diesen diesem ' +
    'mich mir dich dir ihn ihm sich uns euch sie ihnen er wer wen wem wessen denen deren dessen im ins am ans zum zur beim vom ');
  var PREPS = ' in im ins an am ans auf aufs aus bei beim mit nach seit von vom vor zu zum zur durch fuer gegen ohne um ueber unter neben zwischen hinter waehrend wegen trotz bis ab statt laut ';
  function has(set, w) { return set.indexOf(' ' + w + ' ') >= 0; }
  function stem(a, b) {   /* 어미만 다른 같은 낱말인지: 앞이 네 글자 이상(짧은 낱말은 끝 두 글자를 뺀 만큼) 같고 끝만 다름 */
    var n = 0, m = Math.min(a.length, b.length);
    while (n < m && a.charAt(n) === b.charAt(n)) n++;
    return n >= 3 && n >= Math.max(a.length, b.length) - 3;
  }
  /* 틀린 답을 살펴 { msg: [HTML 문장, 둘까지], code: 갈래(모르면 '') }. 확신할 수 있을 때만 말하고, 받는 답에는 아무것도 내지 않습니다.
     o.base: 기본 문장(그대로 쓴 답을 알아봄) · o.reveal: 답을 본 뒤인지(다시 풀기 전에는 학생이 쓰지 않은 모범 문장의 낱말을 드러내지 않음)
     o.gl: 연결어의 뜻(뜻을 보고 연결어를 고르는 문제일 때, 문형의 gl) */
  function why(it, given, o) {
    o = o || {};
    var msg = [], codes = [], gw = words(given).map(fold), reveal = !!o.reveal;
    var none = { msg: [], code: '' };
    function add(c, h) { codes.push(c); if (h) msg.push(h); }
    if (!gw.length || match(it, given) >= 0) return none;
    /* 기본 문장 그대로 쓴 답. 따옴표가 있는 기본 문장(남의 말)은 아래에서 동사 꼴의 까닭을 알려 줌 */
    if (o.base && norm(o.base) === norm(given) && !(/„/.test(o.base) && it.x)) return { msg: ['기본 문장 그대로예요. 과제에 맞게 바꿔 쓰세요.'], code: '' };
    var P = parse(it.a[closest(it, given)]), cs = clauses(P), pf = P.map(function (x) { return x.f; });
    var posOf = function (seq, from) { return seqAt(gw, seq.map(function (x) { return x.f; }), from || 0); };
    if (o.gl) (it.cs || []).some(function (x) {   /* 뜻이 다른 연결어를 고른 답 */
      if (gw.indexOf(fold(x)) < 0 || pf.indexOf(fold(x)) >= 0) return false;
      add('c', '연결어의 뜻이 달라요: ' + qd(x) + (o.gl[x] ? ' ' + esc(o.gl[x]) : ''));
      return true;
    });
    (it.x || []).some(function (x, i) {
      var s = words(x).map(fold), w = (it.w || [])[i];
      if (!(s.length && seqAt(gw, s, 0) >= 0 && seqAt(pf, s, 0) < 0)) return false;
      add(w ? w[0] : 'w', '쓰지 않는 조각이 들어갔어요: ' + qd(x) + (w ? '<span class="sw-rw">' + (reveal ? w[1] : HINT[w[0]] || '') + '</span>' : ''));
      return true;
    });
    /* 끝에 모인 동사들의 차례(anrufen sollen · gestrichen worden)가 바뀐 답 */
    function turn(vs, from, wo) {
      for (var n = 0; n + 1 < vs.length; n++) {
        var x = gw.indexOf(vs[n].f, from), y = gw.indexOf(vs[n + 1].f, from);
        if (vs[n].f !== vs[n + 1].f && x >= 0 && y >= 0 && y < x) { add('v', wo + ' 끝의 동사 차례를 확인하세요: ' + qd(vs[n].w) + ' → ' + qd(vs[n + 1].w)); return; }
      }
    }
    cs.forEach(function (c, ci) {
      var ws = c.ws, k = c.k, vg = c.vg;
      if (!vg.length || msg.length >= 2) return;
      var first = vg[0], last = vg[vg.length - 1], v1 = first[0], p, q, j;
      if (c.type === 'sub') {
        p = posOf(k, 0); if (p < 0) return;
        var fin = last[last.length - 1];
        q = gw.indexOf(fin.f, p + k.length);
        if (q < 0) { if (gw.indexOf(fin.f) >= 0) add('v', qd(ww(k)) + ' 뒤에서는 동사 ' + qd(ww(last)) + ' 자리가 절의 맨 끝이에요.'); return; }
        var used = {}, mx = -1;
        ws.forEach(function (x) {
          if (x.t === 'v' || k.indexOf(x) >= 0) return;
          for (var n = p + k.length; n < gw.length; n++) if (!used[n] && gw[n] === x.f) { used[n] = 1; if (n > mx) mx = n; break; }
        });
        if (mx > q) add('v', qd(ww(k)) + ' 뒤에서는 동사 ' + qd(ww(last)) + ' 자리가 절의 맨 끝이에요.');
        else if (last.some(function (x) { return x !== fin && gw.indexOf(x.f, p + k.length) > q; })) add('v', qd(ww(k)) + ' 뒤에서는 활용한 동사 ' + qd(fin.w) + ' 자리가 절의 맨 끝이에요.');
        else turn(last, p + k.length, '절');
        return;
      }
      if (ws[0] === v1) {
        if (ci === 0) { if (gw.indexOf(v1.f) > 0) add('v', '이 문장은 동사 ' + qd(v1.w) + ' 자리가 맨 앞이에요.'); }
        else if (cs[ci - 1].type === 'sub') {
          var pc = cs[ci - 1], pv = pc.vg[0][pc.vg[0].length - 1], pk = posOf(pc.k, 0);
          q = pk < 0 ? -1 : gw.indexOf(pv.f, pk + pc.k.length);
          if (q >= 0 && same(gw.slice(pk, pk + pc.ws.length), pc.ws.map(function (x) { return x.f; }))) q = pk + pc.ws.length - 1;   /* 종속절 안의 순서만 틀린 답: 절이 끝난 다음 자리를 봄 */
          if (q >= 0 && gw.indexOf(v1.f) >= 0 && gw[q + 1] !== v1.f) add('v', '종속절이 첫 자리를 차지했어요. 그 바로 뒤가 동사 ' + qd(v1.w) + ' 자리예요.');
        } else if (!cs[ci - 1].vg.length && cs[ci - 1].k && cs[ci - 1].k.length === cs[ci - 1].ws.length) {   /* 동사 없이 쉼표로 끝나는 첫 덩어리: 분사구문 */
          p = posOf(cs[ci - 1].k, 0);
          if (p >= 0 && gw.indexOf(v1.f) >= 0 && gw[p + cs[ci - 1].k.length] !== v1.f) add('v', qd(ww(cs[ci - 1].k)) + ' 덩어리가 첫 자리를 차지했어요. 그 바로 뒤가 동사 ' + qd(v1.w) + ' 자리예요.');
        }
      } else if (k && ws[k.length] === v1 && !has(NOINV, k[0].f)) {
        p = posOf(k, 0);
        if (p >= 0 && gw.indexOf(v1.f) >= 0 && gw[p + k.length] !== v1.f) add('v', qd(ww(k)) + ' 바로 뒤가 동사 ' + qd(v1.w) + ' 자리예요. 동사는 둘째 자리를 지켜요.');
      }
      if (msg.length < 2 && vg.length >= 2 && ws[ws.length - 1] === last[last.length - 1]) {
        var a1 = gw.indexOf(v1.f), l0 = last[0];
        if (a1 >= 0 && gw.indexOf(l0.f) >= 0) {
          var a2 = gw.indexOf(l0.f, a1 + 1), bad = a2 < 0;
          if (!bad) for (j = ws.indexOf(first[first.length - 1]) + 1; j < ws.indexOf(l0) && !bad; j++) if (gw.indexOf(ws[j].f, a1 + 1) > a2) bad = true;
          if (bad) add('v', '동사가 둘로 나뉘어요. ' + qd(ww(first)) + ' 자리는 앞, ' + qd(ww(last)) + ' 자리는 ' + (cs.length > 1 ? '절' : '문장') + '의 끝이에요.');
          else turn(last, a1 + 1, cs.length > 1 ? '절' : '문장');
        }
      }
    });
    if (!codes.length) {   /* 자리는 맞는데 낱말이 다르거나 빠졌을 때: 직접 쓴 답의 격 · 어미 · 전치사 · 동사 꼴 */
      var l = lcs(gw, pf), ug = gw.filter(function (x, i) { return !l.a[i]; }), ut = P.filter(function (x, i) { return !l.b[i]; });
      var uf = ut.map(function (x) { return x.f; });
      if (same(ug, uf)) {   /* 낱말은 모두 같고 차례만 다름. 한 덩어리로 붙어야 하는 말(Wie lange · Auch ich)이 떨어졌으면 알려 줌 */
        var gk = {}, sp = '';
        P.forEach(function (x) { if (x.t === 'k') (gk[x.g] = gk[x.g] || []).push(x); });
        Object.keys(gk).some(function (g) { if (gk[g].length > 1 && posOf(gk[g], 0) < 0) sp = '한 덩어리로 붙여 써요: ' + qd(ww(gk[g])); return !!sp; });
        add('o', sp);
      }
      else {
        var hit = '';
        ug.some(function (g) {
          return ut.some(function (x) {
            if (g === x.f || uf.indexOf(g) >= 0) return false;
            if (x.t === 'v' && stem(g, x.f)) hit = 'f';
            else if (has(PREPS, g) && has(PREPS, x.f)) hit = 'p';
            else if (x.t !== 'v' && ((has(DETS, g) && has(DETS, x.f)) || stem(g, x.f))) hit = 'k';
            return !!hit;
          });
        });
        if (hit) add(hit, HINT[hit]);
      }
    }
    if (!msg.length && codes[0] !== 'o') {   /* 낱말은 그대로인데 표시한 말(연결어 · 넣은 말)이나 동사가 없을 때 */
      var gs = {}, order = [];
      P.forEach(function (x) { if (x.t) { if (!gs[x.g]) { gs[x.g] = []; order.push(x.g); } gs[x.g].push(x); } });
      order.some(function (g) {
        if (posOf(gs[g], 0) >= 0) return false;
        var v = gs[g][0].t === 'v';
        add(v ? 'f' : 'm', reveal ? (v ? '동사를 확인하세요: ' : '표시한 말을 확인하세요: ') + qd(ww(gs[g])) : v ? '동사가 빠졌거나 꼴이 달라요.' : '넣어야 할 말이 빠졌거나 꼴이 달라요.');
        return true;
      });
    }
    return { msg: msg.slice(0, 2), code: codes[0] || '' };
  }
  function diagnose(it, given, base, reveal) { return why(it, given, { base: base, reveal: reveal }).msg; }

  /* ───── 날을 나눠 다시 보기 ─────
     문형 하나의 일정 [단계, 날, 시각]: 단계 0 · 1 · 2 = 첫째 · 둘째 · 셋째 복습을 기다림(배운 날부터 1 · 3 · 7일 뒤), 3 = 익힘(날은 0).
     날은 그 기기의 날짜 번호(dayNo). 복습은 아직 풀지 않은 문장 두 개로 하고, 둘 다 처음에 맞혀야 다음 단계로 갑니다. */
  var GAP = [1, 3, 7], N_FIRST = 6, N_REV = 2;
  function dayNo(t) { var d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 60000) / 86400000); }
  function planFirst(day, t) { return [0, day + GAP[0], t]; }
  function planNext(p, ok, day, t) {
    var st = Math.max(0, Math.min(2, +p[0] || 0));
    if (!ok) return [st, day + 1, t];
    return st >= 2 ? [3, 0, t] : [st + 1, day + GAP[st + 1], t];
  }
  /* 문장의 어려움 어림: 낱말 수 + 쓰지 않는 조각 + 절의 수 */
  function load(it) { var p = plain(it.a[0]); return words(p).length + (it.x || []).length + commas(p) * 2; }
  /* 첫날 풀 문장: 쉬운 것부터, 제시어(연결어)가 골고루 나오게, 같은 기본 문장은 한 번만. keyOf(문항) = 같은 문장으로 보는 열쇠 */
  function pickFirst(list, n, keyOf) {
    var by = {}, order = [], out = [], used = {}, i = 0, left;
    list.slice().sort(function (a, b) { return load(a) - load(b); }).forEach(function (x) { var c = x.c || ''; if (!by[c]) { by[c] = []; order.push(c); } by[c].push(x); });
    left = list.length;
    while (out.length < n && left > 0) {
      var q = by[order[i % order.length]], x = null; i++;
      while (q.length && !x) { x = q.shift(); left--; if (used[keyOf(x)]) x = null; }
      if (x) { used[keyOf(x)] = 1; out.push(x); }
    }
    return out.sort(function (a, b) { return load(a) - load(b); });
  }
  /* 복습할 문장: 아직 풀지 않은 문장 먼저(첫날 고르지 않은 것), 모자라면 마지막에 틀린 것 · 오래된 것. recOf(문항) = 기록 또는 null */
  function pickReview(list, n, recOf, keyOf, rnd) {
    var a = list.map(function (x) {
      var r = recOf(x);
      return { x: x, g: !r ? 0 : !r[2] ? 1 : 2, t: r ? +r[3] || 0 : 0, z: rnd() };
    }).sort(function (p, q) { return p.g - q.g || (p.g === 2 ? p.t - q.t : p.z - q.z); });
    var out = [], used = {}, cue = {};
    function take(g, pass) {   /* pass 0: 기본 문장도 제시어도 다르게 · 1: 기본 문장만 다르게 · 2: 아무거나 */
      a.forEach(function (o) {
        if (out.length >= n || o.g !== g || out.indexOf(o.x) >= 0) return;
        if (pass < 2 && used[keyOf(o.x)]) return;
        if (pass < 1 && o.x.c && cue[o.x.c]) return;
        used[keyOf(o.x)] = 1; cue[o.x.c || ''] = 1; out.push(o.x);
      });
    }
    [0, 1, 2].forEach(function (g) { take(g, 0); take(g, 1); });
    [0, 1, 2].forEach(function (g) { take(g, 2); });
    return out;
  }
  /* 같은 문형이 이어서 나오지 않게 놓기: 문형마다 한 줄로 세워 돌아가며 하나씩(남은 수가 많은 줄 먼저) */
  function interleave(list) {
    var by = {}, ks = [], out = [], last = '';
    list.forEach(function (x) { if (!by[x.s]) { by[x.s] = []; ks.push(x.s); } by[x.s].push(x); });
    while (out.length < list.length) {
      var c = ks.filter(function (k) { return by[k].length && k !== last; });
      if (!c.length) c = ks.filter(function (k) { return by[k].length; });
      c.sort(function (a, b) { return by[b].length - by[a].length || ks.indexOf(a) - ks.indexOf(b); });
      last = c[0]; out.push(by[last].shift());
    }
    return out;
  }
  return { esc: esc, fold: fold, clean: clean, norm: norm, words: words, plain: plain, html: html, match: match, off: off, closest: closest, diff: diff, spelling: spelling, commas: commas, parse: parse, why: why, diagnose: diagnose,
    GAP: GAP, N_FIRST: N_FIRST, N_REV: N_REV, dayNo: dayNo, planFirst: planFirst, planNext: planNext, pickFirst: pickFirst, pickReview: pickReview, interleave: interleave, load: load };
});
