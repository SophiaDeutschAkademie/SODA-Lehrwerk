/* 「한 쪽 한 항목」 PDF(pdf-seite.py)를 인쇄하기 직전에 한 번 맞춘다.
   ① 표 · 예문 · 문제의 글을 한 줄에 맞추고 ② 줄바꿈을 다듬고 ③ 항목마다 한 쪽에 들어가게 맞춰 쪽을 나눈다.
   끝나면 <html> 에 data-pdf-fit="1" 과 data-pdf-report(센 것 n, 고칠 것 over · warn)를 적는다. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, PX = 96 / 25.4;
  var N = { tbl: 0, tblSmall: 0, tblWrap: 0, tblBad: 0, brk: 0, exSmall: 0, two: 0, qSmall: 0, opt4: 0, opt4w: 0, opt2: 0, opt1: 0, d0: 0, d1: 0, d2: 0, d3: 0, split: 0, many: 0, mine: 0, fig: 0, dash: 0, left: 0, just: 0, lone: 0, sh: 0 };
  var WARN = [];                                      /* 사람이 손봐야 하는 것 */
  var PH = parseFloat(getComputedStyle(root).getPropertyValue('--ph')) * PX;   /* 쪽에서 본문이 차지하는 높이 */
  function all(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function w(el) { return el.getBoundingClientRect().width; }
  function h(el) { return el.getBoundingClientRect().height; }
  function rangeW(el) { var r = doc.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; }

  /* 표: 모든 칸을 한 줄로 놓아 본다. 넘치면 ① 글자를 조금 줄이고(많아야 5%) ② 그래도 넘치면 나누는 칸이 가장 적게 되도록 고른 칸만
     뜻이 끊기지 않는 자리(쉼표 · 가운뎃점 뒤, 화살표 앞)에서 줄을 나눈다. 관사와 전치사 뒤에서는 되도록 나누지 않는다. */
  var HOLD = /(?:^|[\s(„])(?:der|die|das|des|dem|den|ein|eine|einen|einem|einer|eines|im|in|ins|am|an|auf|von|vom|zu|zum|zur|mit|bei|beim|nach|vor|aus|für|durch|um|über|unter|gegen|sich|nicht|kein|keine|keinen|seine|seiner|ihre|ihrer|\+)$/;
  var HINT = JSON.parse((doc.getElementById('brk') || { textContent: '{}' }).textContent);
  function opps(el) {
    /* 줄을 나눌 수 있는 자리(낱말 사이): 앞에서부터의 폭과, 나누기에 얼마나 나쁜지(pen) */
    var x0 = el.getBoundingClientRect().left, r = doc.createRange(), tw = doc.createTreeWalker(el, 4, null, false), n, out = [], txt = '', k;
    var full = el.textContent.replace(/\s+/g, ' ').trim(), hint = HINT[full];
    while ((n = tw.nextNode())) {
      for (k = 0; k < n.data.length; k++) {
        if (n.data[k] === ' ' && txt.trim()) {
          r.setStart(el, 0); r.setEnd(n, k);
          var a = r.getBoundingClientRect().right - x0; r.setEnd(n, k + 1); var b = r.getBoundingClientRect().right - x0;
          var rest = n.data.slice(k + 1); if (!rest) { var nx = tw.nextNode(); rest = nx ? nx.data : ''; if (nx) tw.previousNode(); }
          var t = txt.replace(/\u00a0/g, ' '), pen = 0.35;
          if (/^·/.test(rest)) pen = 0.8;
          else if (/[,;:.!?]$/.test(t) || /·$/.test(t)) pen = 0;
          else if (/^[→=]/.test(rest)) pen = / · /.test(full) ? 0.5 : 0;
          else if (/—$/.test(t) || /^\(/.test(rest)) pen = 0.05;
          else if (/^(?:und|oder|aber) /.test(rest)) pen = 0.1;
          else if (HOLD.test(t) || /^[·—+]/.test(rest)) pen = 0.8;
          if (hint) pen = t.replace(/\s+/g, ' ').trim().slice(-hint.length) === hint ? -0.5 : 0.9;
          out.push({ n: n, k: k, a: a, b: b, pen: pen });
        }
        txt += n.data[k];
      }
    }
    return out;
  }
  function split(sg, m) {
    /* sg 를 m 줄로 나누는 가장 좋은 방법 → { w: 가장 긴 줄의 폭, at: [자리] } */
    if (!sg.op) sg.op = opps(sg.el);
    var o = sg.op, L = sg.w0, best = null, i, j;
    var tryit = function (at) {
      var x = 0, mx = 0, pen = 0; at.forEach(function (q) { mx = Math.max(mx, o[q].a - x); x = o[q].b; pen = Math.max(pen, o[q].pen); }); mx = Math.max(mx, L - x);
      var v = mx * (1 + pen); if (!best || v < best.v) best = { v: v, w: mx, at: at, pen: pen };
    };
    if (m === 2) for (i = 0; i < o.length; i++) tryit([i]);
    if (m === 3) for (i = 0; i < o.length; i++) for (j = i + 1; j < o.length; j++) tryit([i, j]);
    return best;
  }
  function tables() {
    all('.kTb').forEach(function (t) {
      N.tbl++;
      var W = w(t.parentNode), over = function () { return w(t) > W + 1; }, k, r, j;
      if (!over()) return;
      for (k = 0.985; k >= 0.949; k -= 0.0125) { t.style.setProperty('--tk', k.toFixed(4)); if (!over()) { N.tblSmall++; return; } }
      N.tblWrap++;
      var rows = Array.prototype.slice.call(t.rows, 1), nc = t.rows[0].cells.length, col = [], pad = [], floor = [], lines = rows.map(function () { return 1; });
      for (j = 0; j < nc; j++) { col[j] = []; pad[j] = parseFloat(getComputedStyle(rows[0].cells[j]).paddingRight) || 0; floor[j] = rangeW(t.rows[0].cells[j]); }
      rows.forEach(function (tr, ri) {
        Array.prototype.forEach.call(tr.cells, function (c, cj) {
          var ls = all('.ln', c); if (!ls.length) ls = [c];
          ls.forEach(function (e) { var ww = rangeW(e); col[cj].push({ el: e, r: ri, c: cj, w0: ww, w: ww, m: 1, base: ls.length }); });
          lines[ri] = Math.max(lines[ri], ls.length);
        });
      });
      /* 칸마다 폭의 후보(그 폭에 맞추려면 칸 안의 글을 몇 줄로 나눠야 하는지)를 만들고, 폭의 합이 쪽에 들어가는 조합 가운데
         여러 줄이 되는 행이 가장 적은 것을 고른다. */
      var base = rows.map(function (x, ri) { return lines[ri]; }), cand = [];
      for (j = 0; j < nc; j++) {
        var ws = {}, F = floor[j];
        col[j].forEach(function (g) { g.op2 = [null, { w: g.w0, pen: 0, at: [] }, split(g, 2), split(g, 3)]; for (k = 1; k < 4; k++) if (g.op2[k]) ws[Math.ceil(Math.max(F, g.op2[k].w))] = 1; });
        cand[j] = Object.keys(ws).map(Number).sort(function (a, b) { return b - a; }).map(function (T) {
          var ok = true, m = [], pen = 0, rl = rows.map(function () { return 0; });
          col[j].forEach(function (g) { var q = 1; while (q < 4 && (!g.op2[q] || g.op2[q].w > T + 0.5)) q++; if (q > 3) { ok = false; return; } m.push(q); if (q > 1) pen += 0.05 + Math.max(0, g.op2[q].pen) * 0.45; rl[g.r] += q; });
          return ok ? { T: T, m: m, pen: pen, rl: rl } : null;
        }).filter(Boolean);
        /* 줄 수가 같은 후보는 가장 좁은 것 하나만 */
        var seen = {}; cand[j].forEach(function (c) { seen[c.m.join('')] = c; }); cand[j] = Object.keys(seen).map(function (q) { return seen[q]; });
      }
      var P0 = pad.reduce(function (a, b) { return a + b; }, 0), best = null, pick = [];
      (function rec(q, sum) {
        if (sum > W - 1) return;
        if (q === nc) {
          var v = 0; for (var r2 = 0; r2 < rows.length; r2++) { var mx = 0; for (var c2 = 0; c2 < nc; c2++) mx = Math.max(mx, pick[c2].rl[r2]); v += mx - base[r2]; }
          for (c2 = 0; c2 < nc; c2++) v += pick[c2].pen;
          if (!best || v < best.v - 1e-6) best = { v: v, p: pick.slice() };
          return;
        }
        for (var c = 0; c < cand[q].length; c++) { pick[q] = cand[q][c]; rec(q + 1, sum + cand[q][c].T); }
      })(0, P0);
      if (best) for (j = 0; j < nc; j++) col[j].forEach(function (g, gi) { var m = best.p[j].m[gi]; if (m > 1) { g.m = m; g.at = g.op2[m].at; g.op = g.op; } });
      var fix = !best;
      for (j = 0; j < nc; j++) col[j].forEach(function (g) {
        if (!g.at) return;
        g.at.slice().sort(function (a, b) { return b - a; }).forEach(function (q) {
          var p = g.op[q], rest = p.n.splitText(p.k + 1); rest.parentNode.insertBefore(doc.createElement('br'), rest);
        });
        g.el.setAttribute('data-br', g.m); N.brk++;
      });
      if (fix) { N.tblBad++; WARN.push('줄을 나눠도 폭에 들어가지 않는 표 — 「' + t.textContent.slice(0, 40) + '」'); all('td', t).forEach(function (c) { c.style.whiteSpace = 'normal'; }); }
    });
  }

  /* 예문: 가장 긴 줄이 독일어 칸을 넘으면 그 묶음의 글자를 함께 줄인다(묶음 안에서는 크기가 같다). */
  function atArrow(l) {
    var t = Array.prototype.filter.call(l.childNodes, function (c) { return c.nodeType === 3 && /[ \u00a0][→=][ \u00a0]/.test(c.data); })[0], n, r; if (!t) return;
    r = t.splitText(t.data.search(/[ \u00a0][→=][ \u00a0]/)); n = doc.createElement('div'); n.className = 'kE-l to'; n.setAttribute('data-s', r.data[1]); r.data = r.data.slice(3);
    while (r) { var q = r.nextSibling; n.appendChild(r); r = q; }
    l.parentNode.insertBefore(n, l.nextSibling);
  }
  function examples() {
    all('.kE').forEach(function (e) {
      var W = 1e9, m = 0, size = function () { m = 0; all('.kE-d', e).forEach(function (d) { W = Math.min(W, w(d)); all('.kE-l', d).forEach(function (l) { m = Math.max(m, rangeW(l)); }); }); };
      size();
      /* 7% 넘게 줄여야 하는 묶음은 글자를 줄이지 않고 「문장 → 바꾼 문장」 을 화살표에서 두 줄로 */
      if (m > (W - 6) / 0.93) { all('.kE-l:not(.to)', e).forEach(atArrow); size(); }
      if (m > W - 6) { e.style.setProperty('--ek', ((W - 6) / m).toFixed(4)); N.exSmall++; }
    });
    all('.kR').forEach(function (e) {
      var k = 1; all('.kR-x .d', e).forEach(function (d) { k = Math.min(k, (w(d) - 4) / rangeW(d)); });
      if (k < 1) { e.style.setProperty('--rk', k.toFixed(4)); N.exSmall++; }
    });
  }

  /* 문제: 「문장. → 바꾼 문장」 이 한 줄에 다 들어가지 않는 문항이 하나라도 있으면 그 묶음은 모두 두 줄로 놓는다.
     선지: 독일어 칸에 넷이 한 줄(4) → 쪽 너비에 넷(4w) → 둘씩(2) → 하나씩(1). 한 묶음에서 넷씩 놓는 문항은 폭이 같다. */
  function quiz() {
    all('.kQ').forEach(function (q) {
      var ss = all('.kQ-s', q), k = 1, wide = false;
      if (!q.closest('.kS-rev') && ss.some(function (s) { return s.querySelector('.b') && rangeW(s) > w(s) - 4; })) { q.classList.add('two'); N.two++; }
      var rev = !!q.closest('.kS-rev');
      ss.forEach(function (s) {
        var m = 0;
        if (rev) {
          /* 복습: 긴 문항은 화살표에서 줄을 나눈다. 글자는 묶음 전체가 같다 */
          var A0 = w(s.parentNode) - 6.5 * PX - 2;
          m = rangeW(s);
          if (m > A0 / 0.95 && s.querySelector('.b')) { s.classList.add('brk'); m = 0; all('.a,.b', s).forEach(function (x) { m = Math.max(m, rangeW(x)); }); }
          k = Math.min(k, A0 / m); return;
        }
        if (q.classList.contains('two')) all('.a,.b', s).forEach(function (x) { m = Math.max(m, rangeW(x)); }); else m = rangeW(s);
        k = Math.min(k, (w(s) - 3) / m);
      });
      if (k < 1) { q.style.setProperty('--qk', k.toFixed(4)); N.qSmall++; }
      if (rev) {
        /* 복습(두 단): 넷이 제 폭대로 한 줄에 들어가면 한 줄, 아니면 둘씩 */
        all('.kQ-o', q).forEach(function (o) {
          o.setAttribute('data-cols', 'f');
          var sum = 0, W = w(o), os = [].slice.call(o.children); os.forEach(function (s) { sum += rangeW(s); });
          var gap = 5 * PX; if (sum + gap * (os.length - 1) > W) { gap = 3 * PX; o.style.columnGap = '3mm'; }
          if (sum + gap * (os.length - 1) > W) { o.style.columnGap = ''; var mx = 0; os.forEach(function (s) { mx = Math.max(mx, rangeW(s)); });
            if (mx > (W - 4 * PX) / 2) { o.setAttribute('data-cols', '1'); N.opt1++; } else { o.setAttribute('data-cols', '2'); N.opt2++; } } else N.opt4++;
        });
        return;
      }
      var os = all('.kQ-o', q).map(function (o) {
        var mx = 0; o.setAttribute('data-cols', '4'); var A = w(o); o.setAttribute('data-cols', '4w'); var B = w(o), g = parseFloat(getComputedStyle(o).columnGap) || 0;
        [].forEach.call(o.children, function (s) { mx = Math.max(mx, rangeW(s)); });
        var c = mx <= (A - 3 * g) / 4 ? '4' : mx <= (B - 3 * g) / 4 ? '4w' : mx <= (B - g) / 2 ? '2' : '1';
        if (c === '4w') wide = true;
        return [o, c];
      });
      os.forEach(function (x) { var c = x[1] === '4' && wide ? '4w' : x[1]; x[0].setAttribute('data-cols', c); N['opt' + c]++; });
    });
  }

  /* 글줄: ① 두 줄이 되는 글에 줄표(—)가 있으면 규칙과 보기를 줄표에서 나눈다(줄 수가 늘지 않을 때만)
     ② 양쪽 맞춤 때문에 낱말 사이가 많이 벌어지는 문단은 왼쪽 맞춤으로 둔다. */
  function rowsOf(el) {
    var r = doc.createRange(), tw = doc.createTreeWalker(el, 4, null, false), n, m = {}, k, q, out;
    while ((n = tw.nextNode())) {
      r.selectNodeContents(n);
      Array.prototype.forEach.call(r.getClientRects(), function (b) { if (b.width < 0.5) return; var y = Math.round((b.top + b.bottom) / 2 / 6), z = m[y] || m[y - 1] || m[y + 1]; if (!z) z = m[y] = { l: b.left, r: b.right, y: (b.top + b.bottom) / 2, sp: 0 }; z.l = Math.min(z.l, b.left); z.r = Math.max(z.r, b.right); });
    }
    out = Object.keys(m).map(function (y) { return m[y]; }).sort(function (a, b) { return a.y - b.y; });
    tw = doc.createTreeWalker(el, 4, null, false);
    while ((n = tw.nextNode())) for (k = 0; k < n.data.length; k++) if (n.data[k] === ' ' || n.data[k] === '\u00a0') {
      r.setStart(n, k); r.setEnd(n, k + 1); q = r.getBoundingClientRect(); if (!q.width) continue;
      for (var i = 0; i < out.length; i++) if (Math.abs(out[i].y - (q.top + q.bottom) / 2) < 6) { out[i].sp++; break; }
    }
    return out;
  }
  function prose() {
    all('.kK p,.kN-i,.kG-n').forEach(function (el) {
      var n0 = rowsOf(el).length; if (n0 < 2) return;
      var t = Array.prototype.filter.call(el.childNodes, function (c) { return c.nodeType === 3 && /— ?/.test(c.data); })[0]; if (!t) return;
      var at = t.data.indexOf('— ') + 2; if (at < 2) return;
      var rest = t.splitText(at), br = doc.createElement('br'); rest.parentNode.insertBefore(br, rest);
      if (rowsOf(el).length > n0) { br.remove(); el.normalize(); } else N.dash++;
    });
    /* 문장 두 개를 → 나 = 로 이은 줄이 두 줄이 되면 그 기호 앞에서 나눈다 */
    all('.kN-i').forEach(function (el) {
      var x = el.textContent, n0, t, at, rest, br;
      if (el.querySelector('br') || / · /.test(x) || (x.match(/[→=]/g) || []).length !== 1) return;
      n0 = rowsOf(el).length; if (n0 < 2) return;
      t = Array.prototype.filter.call(el.childNodes, function (c) { return c.nodeType === 3 && /[ \u00a0][→=]/.test(c.data); })[0]; if (!t) return;
      at = t.data.search(/[→=]/); if (x.search(/[→=]/) < 12) return;
      rest = t.splitText(at); br = doc.createElement('br'); rest.parentNode.insertBefore(br, rest);
      if (rowsOf(el).length > n0) { br.remove(); el.normalize(); } else N.dash++;
    });
    /* 여러 줄이 되는 글은 줄이 늘지 않으면 문장마다 줄을 바꾼다: 한국어 문장이 끝난 뒤, 「문장. 뜻. · 문장. 뜻.」 의 가운뎃점 뒤 */
    all('.kN-i,.kX-l,.kG-n,.kK p').forEach(function (el) {
      var n0 = rowsOf(el).length, W = w(el), at = [], i, c, rest, br, R; if (n0 < 2) return;
      Array.prototype.forEach.call(el.childNodes, function (x) {
        if (x.nodeType !== 3) return;
        var re = /[.!?)][ \u00a0]· |[가-힣)][.!?]['"’”]?[ \u00a0](?!·)/g, m, pre = x.previousSibling ? x.previousSibling.textContent.slice(-2) : '', d = pre + x.data;
        while ((m = re.exec(d))) if (m.index + m[0].length > pre.length && (m.index + m[0].length < d.length || x.nextSibling)) at.push([x, m.index + m[0].length - pre.length]);
      });
      for (i = at.length - 1; i >= 0; i--) {
        c = at[i][0]; rest = c.splitText(at[i][1]); br = doc.createElement('br'); br.className = 's'; el.insertBefore(br, rest);
        R = rowsOf(el);
        if (R.length > n0 || R[0].r - R[0].l < 0.25 * W) { br.remove(); c.appendData(rest.data); rest.remove(); } else N.dash++;
      }
    });
  }
  /* 좁은 칸의 글: 마지막 줄에 짧은 낱말 하나만 남으면 줄의 길이를 고르게 한다(줄 수는 같다) */
  function lonely() {
    all('.kE-k>span,.kQ-k,.kB-t,.kP-c,.kP-t,.kD b,.kD span,.kR-x .k,.kI-k,.kO-g li').forEach(function (el) {
      var R = rowsOf(el), z = R[R.length - 1]; if (R.length < 2 || z.r - z.l > 13 * PX) return;
      el.style.textWrap = 'balance'; if (rowsOf(el).length > R.length) el.style.textWrap = ''; else N.lone++;
    });
  }
  /* 양쪽 맞춤은 쪽을 다 나눈 뒤에 살핀다(줄인 쪽은 낱말 사이가 달라진다). 맞춤을 바꿔도 줄 수는 그대로다 */
  function align() {
    all('.kN-i.j,.kX-l,.kO-i .kX-l').forEach(function (el) {
      if (getComputedStyle(el).textAlign !== 'justify') return;
      el.style.textAlign = 'left';
      var R = rowsOf(el), W = el.clientWidth, em = parseFloat(getComputedStyle(el).fontSize), bad = false;
      all('br', el).forEach(function (b) { var q = b.getBoundingClientRect(), y = (q.top + q.bottom) / 2; R.forEach(function (z) { if (Math.abs(z.y - y) < 6) z.end = 1; }); });
      for (var i = 0; i < R.length - 1; i++) { var gap = W - (R[i].r - R[i].l); if (!R[i].end && R[i].sp && gap / R[i].sp > 0.16 * em) bad = true; }
      el.style.textAlign = ''; if (bad) { el.classList.add('lft'); N.left++; } else if (R.length > 1) N.just++;
    });
  }

  /* ── 쪽 나누기 ──
     항목(section)은 쪽을 넘기지 않는다. 남은 자리에 통째로 들어가면 이어 놓고, 아니면 새 쪽에서 시작한다.
     한 쪽보다 긴 항목은 간격(d1 → d3, 글자는 많아야 5%)을 줄여 한 쪽에 넣고, 그래도 길면 뜻이 끊기지 않는 곳에서 두 쪽으로 나눈다. */
  var D = ['', 'd1', 'd2', 'd3'];
  function setD(els, i, ns) { els.forEach(function (e) { e.classList.remove('d1', 'd2', 'd3', 'ns'); if (i) e.classList.add(D[i]); if (ns) e.classList.add('ns'); }); }
  function mt(el) { return parseFloat(getComputedStyle(el).marginTop) || 0; }
  function cost(el, top) { return h(el) + (top ? 0 : mt(el)); }
  function fit(els, room, top, max) {
    for (var i = 0; i <= max; i++) for (var ns = 0; ns < 2; ns++) {
      setD(els, i, ns);                                                        /* ns: 문장마다 바꾼 줄(br.s)을 도로 잇는다 */
      var s = 0; els.forEach(function (e, k) { s += cost(e, top && !k); });
      if (s <= room) return { d: i, h: s };
    }
    setD(els, 0);
    return null;
  }
  /* 항목 안의 i 번째 요소 앞에서 쪽을 나눠도 되는 정도: 0 문제 앞 · 1 소제목 앞 · 2 표 · 예문 · 도식 앞 · 3 되도록 안 나눔 · null 안 됨 */
  function has(el, names) { return names.split(' ').some(function (n) { return el.classList.contains(n); }); }
  function level(kids, i) {
    var c = kids[i], p = kids[i - 1];
    if (i < 2 || has(p, 'kT kK kH') || (has(p, 'kX') && has(kids[i - 2], 'kT'))) return null;      /* 소제목과 그 설명은 뒤의 표와 함께 */
    if (has(c, 'kQ')) return 0;
    if (has(c, 'kT')) return 1;
    if (has(c, 'kN kX') || has(p, 'kX') || (has(c, 'kB') && has(p, 'kB'))) return 3;                 /* 표에 딸린 말, 설명 바로 뒤의 표, 이어진 문장 틀 */
    return 2;
  }
  function splitAt(sec, P, max) {
    /* 두 쪽에 놓을 때: 설명이 모두 첫 쪽에 들어가면 문제부터 둘째 쪽(설명 한 쪽 · 연습 한 쪽).
       설명만으로도 한 쪽이 넘으면 소제목 앞, 그다음으로 표 · 예문 · 도식 앞에서 나누되 두 쪽의 길이가 고른 곳을 고른다. */
    var kids = Array.prototype.slice.call(sec.children), r0 = sec.getBoundingClientRect().top, best = null, i;
    for (i = 2; i < kids.length; i++) {
      var v = level(kids, i);
      if (v === null || v > max) continue;
      var a = kids[i].getBoundingClientRect().top - r0, b = h(sec) - a + 46;
      if (a > P || b > P || (max === 1 && a < P * 0.38)) continue;
      var pen = Math.abs(a - b) + (a < b ? 140 : 0) + (v === 3 ? 60 : 0);
      if (!best || pen < best.pen) best = { pen: pen, el: kids[i], a: a, b: b };
    }
    return best;
  }
  /* 두 쪽으로도 모자란 항목: 나눌 수 있는 자리를 모두 모아, 쪽 수가 가장 적고 쪽마다 고르게 차도록 나눈다.
     긴 표는 줄과 줄 사이에서도 나눈다(뒤쪽에 머리글을 다시 단다). */
  function splitMany(sec, P) {
    var kids = Array.prototype.slice.call(sec.children), r0 = sec.getBoundingClientRect().top, C = [], H = h(sec), HEAD = 46;
    kids.forEach(function (c, i) {
      var v = level(kids, i);
      if (v !== null) C.push({ y: c.getBoundingClientRect().top - r0, el: c, add: 0, pen: [0, 0, 12, 45][v] });
      if (has(c, 'kW') && h(c) > P * 0.45) {
        var t = c.firstChild, R = t.tBodies[0].rows;
        for (var r = 6; r <= R.length - 6; r++) C.push({ y: R[r].getBoundingClientRect().top - r0, tb: c, row: r, add: h(t.tHead), pen: 30 });
      }
    });
    C.sort(function (a, b) { return a.y - b.y; });
    var B = C.map(function () { return null; }), end = null, j, k;
    function part(a, y) { return a ? y - a.y + HEAD + a.add : y; }
    function cost(x) { return x > P ? Infinity : Math.pow((P - x) / P, 2) * 100; }
    function better(a, b) { return !b || a.n < b.n || (a.n === b.n && a.v < b.v); }
    for (j = 0; j <= C.length; j++) {
      var y = j < C.length ? C[j].y : H, best = null, v = cost(part(null, y));
      if (v < Infinity) best = { n: 1, v: v, from: -1 };
      for (k = 0; k < j; k++) if (B[k]) { v = cost(part(C[k], y)); if (v < Infinity) { var q = { n: B[k].n + 1, v: B[k].v + C[k].pen + v, from: k }; if (better(q, best)) best = q; } }
      if (j < C.length) B[j] = best; else end = best;
    }
    if (!end) return null;
    var cuts = [], x = end; while (x.from >= 0) { cuts.unshift(C[x.from]); x = B[x.from]; }
    return { cuts: cuts, last: part(cuts[cuts.length - 1], H), bad: cuts.filter(function (c) { return c.pen >= 45; }).length };
  }
  function cutTable(kw, row) {
    var t = kw.firstChild, n = kw.cloneNode(false), u = t.cloneNode(false), body = doc.createElement('tbody'), R = t.tBodies[0].rows;
    u.appendChild(t.tHead.cloneNode(true)); while (R.length > row) body.appendChild(R[row]);
    u.appendChild(body); n.appendChild(u); kw.parentNode.insertBefore(n, kw.nextSibling);
    /* 나눈 표의 칸 폭을 앞 표와 같게 */
    [].forEach.call(t.rows[0].cells, function (c, i) { u.rows[0].cells[i].style.width = w(c) + 'px'; });
    return n;
  }
  function cont(sec, el) {
    var j = doc.createElement('div'), H2 = sec.querySelector('.kH h2'), L = sec.querySelector('.kH .kL');
    j.className = 'kJ'; j.innerHTML = '<b></b><span></span><em>이어서</em>';
    j.firstChild.textContent = L.textContent; j.children[1].textContent = H2.textContent;
    sec.insertBefore(j, el);
  }

  /* 용어 풀이의 예를 이름 옆으로 올려 줄 수를 줄인다 */
  function short(v, on) {
    v.classList.toggle('sh', on);
    all('.kV-i', v).forEach(function (x) { var e = x.querySelector('span[lang]'); if (e) x.children[on ? 0 : 1].appendChild(e); });
  }
  function pages() {
    var P = PH - 5;
    all('article.lk').forEach(function (art) {
      var op = art.querySelector('.kO'); if (!op) return;
      var secs = all('.kC > .kS', art), y = 0, page = [], left = [];
      var close = function () { if (page.length) left.push({ last: page[page.length - 1], room: P - y, n: page.length }); page = []; };
      var i = 0, f;
      /* 첫 쪽: 첫머리 + 복습 + 첫 항목 */
      y = 0;
      f = fit([op, secs[0], secs[1]], P, true, 3);
      if (f) { y = f.h; page = [secs[0], secs[1]]; i = 2; N['d' + f.d]++; }
      else { y = h(op); f = fit([secs[0]], P - y, false, 3); y += f.h; page = [secs[0]]; i = 1; }
      for (; i < secs.length; i++) {
        var s = secs[i], flow = s.classList.contains('kA') || s.classList.contains('kV');
        if (flow) {
          /* 한 과 파일의 끝: 정답과 해설 · 용어 풀이를 되도록 한 쪽에 */
          var end = secs.slice(i), v = end[1], fe = v ? fit(end, P - 6, true, 3) : null;
          if (v && !fe) { short(v, true); fe = fit(end, P - 6, true, 3); if (fe) N.sh++; else short(v, false); }
          if (fe) { close(); s.classList.add('pb', 'top'); y = fe.h; page = end; break; }
          if (end.length > 1 && fit([s], P - 6, true, 1) && fit([end[1]], P - 6, true, 1)) {      /* 둘이 한 쪽에 안 들어가면 한 쪽씩 */
            close(); s.classList.add('pb', 'top'); end[1].classList.add('pb', 'top'); page = [end[1]]; break;
          }
          if (y + mt(s) + 60 * PX > P) { close(); s.classList.add('pb', 'top'); y = h(s) % P; }
          else y = (y + mt(s) + h(s)) % P;
          page.push(s); continue;
        }
        var tail = secs.slice(i).filter(function (e) { return !e.classList.contains('kA') && !e.classList.contains('kV'); });
        if (tail.length > 1 && tail.length <= 3 && !s.querySelector('.kQ') && tail[tail.length - 1].id.slice(-7) === 'summary') {
          var ff = fit(tail, P, true, 3);
          if (ff) { close(); s.classList.add('pb', 'top'); y = ff.h; page = tail.slice(); i += tail.length - 1; N['d' + ff.d]++; continue; }
        }
        f = fit([s], P - y, false, 1);
        if (f) { y += f.h; page.push(s); N['d' + f.d]++; continue; }
        close();
        s.classList.add('pb', 'top');
        f = fit([s], P, true, 3);
        if (f) { y = f.h; page = [s]; N['d' + f.d]++; continue; }
        var b = null, k;
        var sub = Array.prototype.some.call(s.children, function (e) { return e.classList.contains('kT'); });
        for (var v = sub ? 1 : 0; v < 4 && !b; v++) for (k = 0; k < (v === 3 ? 4 : 3) && !b; k++) { setD([s], k); b = splitAt(s, P, v); }
        if (!b) {
          var m = null, mk = 0;
          for (k = 0; k < 4; k++) { setD([s], k); var m2 = splitMany(s, P); if (m2 && (!m || m2.cuts.length < m.cuts.length || (m2.cuts.length === m.cuts.length && m2.bad < m.bad))) { m = m2; mk = k; } }
          setD([s], mk); if (m) m = splitMany(s, P);
          if (!m) { WARN.push('한 쪽보다 긴데 나눌 곳을 찾지 못한 항목 ' + s.id); y = h(s) % P; page = [s]; continue; }
          m.cuts.reverse().forEach(function (c) { cont(s, c.tb ? cutTable(c.tb, c.row) : c.el); });
          N.split++; N.many++;
          y = m.last; page = [s]; continue;
        }
        cont(s, b.el);
        N.split++;
        left.push({ last: s, room: P - b.a, n: 1, part: 1 });
        y = b.b; page = [s];
      }
      close();
      /* 남는 자리: 문법 항목으로 끝나는 쪽에 「내 문장」 을 쓰는 줄 */
      left.forEach(function (x) {
        var s = x.last;
        if (x.part || !s.querySelector('.kK')) return;
        var n = Math.min(+root.getAttribute('data-mine-n') || 8, Math.floor((x.room / PX - 13) / 9.5));
        if (n < 2) return;
        var d = doc.createElement('div'); d.className = 'kY';
        d.innerHTML = '<h3>내 문장<em>' + root.getAttribute('data-mine') + '</em></h3>' + new Array(n + 1).join('<i></i>');
        s.appendChild(d); N.mine++;
      });
    });
  }

  function report() {
    var over = [], toc = doc.querySelector('.kM');
    if (toc && all('.kM .m').length < 20 && h(toc) > PH - 2) WARN.push('목차가 한 쪽을 넘음(' + Math.round((h(toc) - PH + 2) / PX) + 'mm)');
    all('article.lk').forEach(function (art) {
      var R = root.getBoundingClientRect().left + w(root);
      all('.kC *, .kO *', art).forEach(function (el) {
        if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
        var b = el.getBoundingClientRect();
        if (b.width && b.right > R + 1.5) over.push({ key: art.id, over: +(b.right - R).toFixed(1), tag: el.tagName.toLowerCase() + '.' + (typeof el.className === 'string' ? el.className : ''), text: (el.textContent || '').slice(0, 50) });
      });
      all('.kE-l,.kQ-s .a,.kQ-s .b,.kR-x .d,.kQ-o span,.kS-rev .kQ-k,.kN-l,.kN-i,.kZ-i b,.kP-t,.kP-c,.kK p,.kE-k span,.kB-w,.kTb td,.kO-r a span', art).forEach(function (el) {
        var p = el.matches('.kE-l,.kQ-s .a,.kQ-s .b,.kB-w') ? el.parentNode : el, r = doc.createRange(); r.selectNodeContents(el);
        var e = r.getBoundingClientRect().right - p.getBoundingClientRect().right;
        if (e > 1) over.push({ key: art.id, over: +e.toFixed(1), tag: 'line.' + el.className, text: (el.textContent || '').slice(0, 60) });
      });
    });
    /* 그림 속 글자: 제 상자 밖으로 나가거나 다른 글자와 겹치는 것 */
    all('.kF.o svg').forEach(function (v) {
      if (v.querySelector('[transform]')) return;
      var rs = all('rect', v).map(function (r) { return r.getBBox(); }), key = v.closest('article').id, T = all('text', v).map(function (t) { return { b: t.getBBox(), s: t.textContent }; });
      T.forEach(function (t, i) {
        var r = boxOf(rs, t.b), o = r ? Math.max(r.x - t.b.x, t.b.x + t.b.width - r.x - r.width) + 2 : -1;
        if (o > 0) over.push({ key: key, over: +o.toFixed(1), tag: 'svg.box', text: t.s.slice(0, 50) });
        for (var j = i + 1; j < T.length; j++) {
          var q = T[j].b, dx = Math.min(t.b.x + t.b.width, q.x + q.width) - Math.max(t.b.x, q.x), dy = Math.min(t.b.y + t.b.height, q.y + q.height) - Math.max(t.b.y, q.y);
          if (dx > 1 && dy > Math.min(t.b.height, q.height) * 0.36) over.push({ key: key, over: +dx.toFixed(1), tag: 'svg.text', text: (t.s + ' / ' + T[j].s).slice(0, 60) });
        }
      });
    });
    return over.slice(0, 60);
  }

  /* 1~37과의 그림: 둘레의 빈자리를 자르고, 어느 그림이나 글자가 같은 크기로 찍히게 폭을 정한다(그림의 1칸 = 0.216mm, 13칸 글자가 8pt) */
  function pictures() {
    all('.kF.o svg').forEach(function (v) {
      var b = v.getBBox(), p = 5;
      v.setAttribute('viewBox', [b.x - p, b.y - p, b.width + 2 * p, b.height + 2 * p].map(function (x) { return x.toFixed(1); }).join(' '));
      v.style.setProperty('--fw', Math.min((b.width + 2 * p) * 0.216, 178).toFixed(2) + 'mm');
    });
  }

  /* 그림 속 글자가 제 상자의 테두리에 닿으면 조금 줄인다. 같은 줄에 나란한 상자들의 같은 크기 글자는 함께 줄여 크기를 맞춘다 */
  function boxOf(rs, b) {
    var x = b.x + b.width / 2, y = b.y + b.height / 2, best = null;
    rs.forEach(function (r) { if (x > r.x && x < r.x + r.width && y > r.y && y < r.y + r.height && b.height < r.height + 6 && (!best || r.width * r.height < best.width * best.height)) best = r; });
    return best;
  }
  function figText() {
    all('.kF.o svg').forEach(function (v) {
      if (v.querySelector('[transform]')) return;
      var rs = all('rect', v).map(function (r) { return r.getBBox(); }), G = {};
      all('text', v).forEach(function (t) {
        var b = t.getBBox(), r = boxOf(rs, b), fs = parseFloat(getComputedStyle(t).fontSize); if (!r) return;
        var g = G[[fs, r.y, r.height].join()] || (G[[fs, r.y, r.height].join()] = { fs: fs, k: 1, t: [] });
        g.t.push(t); g.k = Math.min(g.k, (r.width - 13) / b.width);
      });
      Object.keys(G).forEach(function (q) { var g = G[q]; if (g.k < 1) { N.fig++; g.t.forEach(function (t) { t.style.fontSize = (g.fs * Math.max(g.k, 0.8)).toFixed(2) + 'px'; }); } });
    });
  }

  /* 사진 설명: 독일어 문장이 두 줄이 되면 글자를 조금 줄여(많아야 14%) 한 줄에 넣는다. 장면이 둘인 사진은 두 설명의 크기가 같다 */
  function captions() {
    all('.kI').forEach(function (f) {
      var k = 1;
      all('.kI-d', f).forEach(function (d) { d.style.whiteSpace = 'nowrap'; k = Math.min(k, (w(d) - 1) / rangeW(d)); d.style.whiteSpace = ''; });
      if (k < 1 && k >= 0.86) all('.kI-d', f).forEach(function (d) { d.style.whiteSpace = 'nowrap'; d.style.fontSize = (parseFloat(getComputedStyle(d).fontSize) * k * 0.995).toFixed(3) + 'px'; });
    });
  }

  function titles() {
    all('.kO-b').forEach(function (b) {
      var t = b.parentNode.querySelector('h1'), k = (b.getBoundingClientRect().left - 5 * PX - t.getBoundingClientRect().left) / rangeW(t);
      if (k < 1) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * Math.max(k, 0.8)).toFixed(2) + 'px';
    });
    /* 두 줄로 나란히 놓은 칸(.g2)은 한 표 안에서 둘째 줄의 자리가 같게 */
    all('.kTb').forEach(function (t) {
      var g = all('.g2', t), m = 0; if (!g.length) return;
      g.forEach(function (x) { [].forEach.call(x.children, function (s) { m = Math.max(m, rangeW(s)); }); });
      g.forEach(function (x) { x.style.gridTemplateColumns = 'repeat(2,' + Math.ceil(m) + 'px)'; });
    });
  }

  function run() {
    try {
      titles(); figText(); pictures(); captions(); tables(); examples(); quiz(); prose();
      pages(); lonely(); align();
      var a = doc.querySelector('.kO-r a'), over = report();
      root.setAttribute('data-pdf-report', JSON.stringify({ n: N, over: over, warn: WARN, ref: a ? w(a) : 0 }));
    } catch (e) { root.setAttribute('data-pdf-error', String(e && e.stack || e)); }
    root.setAttribute('data-pdf-fit', '1');
  }
  /* 쪽 여백에 쓰는 글자의 글꼴도 미리 불러 둔다 */
  var t = root.getAttribute('data-margin-text') || '';
  var need = ['400 10px PInter', '500 10px PInter', '600 10px PInter', '700 10px PInter', '800 10px PInter', '400 10px PPret', '500 10px PPret', '600 10px PPret', '700 10px PPret', '800 10px PPret',
    '400 10px PLora', '600 10px PLora', '700 10px PLora', '800 10px PDisplay', '300 10px PDisplay'];
  Promise.all(need.map(function (f) { return doc.fonts.load(f, t + 'Aß'); })).then(function () { return doc.fonts.ready; }).then(function () {
    return Promise.all(all('img').filter(function (i) { return !i.complete; }).map(function (i) { return new Promise(function (ok) { i.onload = i.onerror = ok; }); }));
  }).then(run);
})();
