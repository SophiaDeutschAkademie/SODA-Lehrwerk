/* 문법 교재 PDF(pdf-seite.py)를 인쇄하기 직전에 한 번 맞춘다.
   ① 표 · 예문 · 문제의 글을 한 줄에 맞추고 ② 줄바꿈을 다듬고 ③ 한 쪽을 넘는 항목을 뜻이 끊기지 않는 곳에서 나눈다.
   글자 크기와 간격은 어느 쪽에서나 같다: 넘친다고 줄이지 않고 쪽을 나눈다.
   끝나면 <html> 에 data-pdf-fit="1" 과 data-pdf-report(센 것 n, 고칠 것 over · warn)를 적는다. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, PX = 96 / 25.4;
  var N = { tbl: 0, tblGap: 0, tblStack: 0, tblGrid: 0, tblWrap: 0, tblBad: 0, brk: 0, exWord: 0, exWrap: 0, qWrap: 0, opt4: 0, opt2: 0, opt1: 0, sec: 0, split: 0, tight: 0, pic: 0, fig: 0, line: 0, lone: 0 };
  var WARN = [];                                      /* 사람이 손봐야 하는 것 */
  var PH = parseFloat(getComputedStyle(root).getPropertyValue('--ph')) * PX;   /* 쪽에서 본문이 차지하는 높이 */
  function all(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function w(el) { return el.getBoundingClientRect().width; }
  function h(el) { return el.getBoundingClientRect().height; }
  function rangeW(el) { var r = doc.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; }
  function has(el, names) { return !!el && names.split(' ').some(function (n) { return el.classList.contains(n); }); }

  /* 표: 모든 칸을 한 줄로 놓아 본다. 쪽보다 넓으면 ① 칸 사이를 좁히고(글자는 많아야 4%) ② 그래도 넓으면 나누는 칸이 가장 적게 되도록 고른 칸만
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
  /* 격변화표: 성마다 칸의 폭이 같다. 그렇게 해서 쪽보다 넓으면 칸마다 글에 맞추고, 그래도 넓으면 글자를 줄인다(많아야 8%) */
  function cases(t) {
    var W = w(t.parentNode), head = t.rows[0].cells, n = head.length - 1, k, m, mx, sum;
    for (k = 1; k > 0.915; k -= 0.01) {
      t.style.setProperty('--tk', k.toFixed(2)); m = [].map.call(head, function () { return 0; });
      all('tr', t).forEach(function (r) { [].forEach.call(r.cells, function (c, i) { m[i] = Math.max(m[i], rangeW(c)); }); });
      m[0] = Math.max(m[0] + 5 * PX, 18 * PX); mx = Math.max(Math.max.apply(null, m.slice(1)) + 4 * PX, 31 * PX);
      if (m[0] + n * mx <= W + 4 * PX) { m = m.map(function (x, i) { return i ? mx : x; }); break; }
      sum = m.reduce(function (a, b) { return a + b; }, 0);
      if (sum + (n - 1) * 4 * PX <= W) { m = m.map(function (x, i) { return i ? x + (W - sum) / (n - 1) : x; }); m[n] = W - m.slice(0, n).reduce(function (a, b) { return a + b; }, 0); break; }
    }
    if (k < 1) N.tblGap++;
    if (k <= 0.915) WARN.push('쪽보다 넓은 격변화표 — 「' + t.textContent.slice(0, 40) + '」');
    m.forEach(function (x, i) { head[i].style.width = x + 'px'; }); t.style.width = m.reduce(function (a, b) { return a + b; }, 0) + 'px';
  }
  /* 칸의 글보다 넓은 머리글을 두 줄로: 괄호 앞에서, 없으면 「독일어 뜻」 의 뜻을 아랫줄에 */
  function heads(t) {
    var n = 0, R = Array.prototype.slice.call(t.rows, 1);
    all('th', t).forEach(function (c, i) {
      var d = c.textContent.replace(/\u00a0/g, ' '), m = c.children.length ? null : /^(.{2,}?) (\(.*)$/.exec(d) || /^([A-Za-zÄÖÜäöüß·. -]{3,}) ((?:~|[가-힣]).*)$/.exec(d);
      if (!m || rangeW(c) <= Math.max.apply(null, R.map(function (r) { return r.cells[i] ? rangeW(r.cells[i]) : 0; }))) return;
      c.textContent = m[1]; c.appendChild(doc.createElement('br')); c.appendChild(doc.createTextNode(m[2])); n++;
    });
    return n;
  }
  /* 예문이 든 칸(머리글 예 · 예문, 맨 끝의 문장). 첫 칸은 아니다 */
  function exCol(t) {
    var at = -1, H = t.rows[0].cells; [].forEach.call(H, function (c, i) { var n = c.textContent.trim(); if (i && (/^예문?$/.test(n) || n === '문장' && i === H.length - 1)) at = i; }); return at;
  }
  /* 독일어로 시작하는 글 안의 한국어 뜻을 싸 둔다 */
  function soft(el, cls) {
    var tw = doc.createTreeWalker(el, 4, null, false), T = [], z; if (!/^[A-Za-zÄÖÜäöüß]/.test(el.textContent.trim())) return;
    while ((z = tw.nextNode())) T.push(z);
    var re = cls === 'w4' ? /(?<![\d가-힣])[~(\u2060]*[가-힣](?:[^·]*[^·\s])?/ : /[~(\u2060]*\d*[가-힣](?:[^·]*[^·\s])?/;      /* 첫 칸의 「auf + 4격」 은 한 덩어리로 굵게 둔다 */
    T.forEach(function (z) {
      var m, y, o; while ((m = re.exec(z.data))) { y = m.index ? z.splitText(m.index) : z; z = y.splitText(m[0].length); o = doc.createElement('span'); o.className = cls; y.parentNode.insertBefore(o, y); o.appendChild(y); }
    });
  }
  /* 굵은 첫 칸의 「독일어 뜻」 에서 뜻은 보통 굵기로. 첫 칸이 모두 독일어로 시작하는 표에서만 한다(「형용사 + genug」 처럼 섞인 표는 모두 굵게) */
  function names(t) {
    var C = [].map.call(t.tBodies[0].rows, function (r) { return r.cells[0]; }).filter(function (c) { return c && c.textContent.trim(); });
    if (!C.every(function (c) { return /^[^가-힣]*[A-Za-zÄÖÜäöüß]/.test(c.textContent) && !has(c, 'd'); })) return;
    C.forEach(function (c) { var ls = all('.ln', c); (ls.length ? ls : [c]).forEach(function (e) { soft(e, 'w4'); }); });
  }
  /* 예문을 옆 칸이 아니라 제 행의 아랫줄에 놓는다: 줄마다 「낱말 | 뜻」, 그 아래에 예문. 해석은 예문 바로 뒤에 */
  function stack(t, at) {
    var H = t.rows[0], ko = has(H.cells[at + 1], 'ko') ? at + 1 : -1, up = H.cells.length - (ko > 0 ? 2 : 1);
    [].slice.call(t.tBodies[0].rows).forEach(function (r) {
      var b = doc.createElement('tr'), x = r.cells[at], y = ko > 0 ? r.cells[ko] : null, ls = all('.ln:not(.s)', x), ks;
      if (y) {
        ks = all('.ln', y); if (!ks.length) ks = [y];
        ks.forEach(function (k, i) { var q = doc.createElement('span'); q.className = 'ks'; while (k.firstChild) q.appendChild(k.firstChild); if (q.textContent.trim()) (ls[i] || x).appendChild(q); });
        y.remove();
      }
      all('.ln.s', x).forEach(function (k) { var p = k.previousElementSibling; k.className = 'ks'; if (has(p, 'ln')) p.appendChild(k); });
      r.className = 'a'; b.className = 'b'; if (up > 1) { b.appendChild(doc.createElement('td')); x.colSpan = up - 1; }
      b.appendChild(x); r.parentNode.insertBefore(b, r.nextSibling);
    });
    if (ko > 0) H.cells[ko].remove(); H.cells[at].remove(); t.classList.add('st'); N.tblStack++;
  }
  /* 「낱말 뜻 · 낱말 뜻 · …」 이 이어진 칸들: 가운뎃점으로 잇지 않고 둘에서 max 개씩 줄을 맞춰 놓는다(폭 R 에 들어갈 때만).
     뜻이 하나인 낱말들(「böse · wütend 화난」)은 함께. 뜻은 흐리게. → 바꿨는지 */
  function grid(cells, R, max) {
    var GAP = 5 * PX, groups = cells.map(function (c) {
      var ps = all('.pc', c), g = [], cur = [], each = !/[가-힣]/.test(c.textContent); if (!ps.length) ps = [c];
      ps.forEach(function (p) { cur.push(p.textContent.replace(/\s*·\s*$/, '')); if (each || /[가-힣]/.test(p.textContent)) { g.push(cur); cur = []; } }); if (cur.length) g.push(cur); return g;
    }), flat = [].concat.apply([], groups), pairs = flat.every(function (x) { return x.length === 1 && !/[.!?]$/.test(x[0]); }) && flat.filter(function (x) { return /→/.test(x[0]); }).length > 0.8 * flat.length;
    if (cells.some(function (c) { return c.querySelector('.ln,.ko'); }) || groups.filter(function (g) { return g.length > 3; }).length < 2 && !(pairs && max < 4) || !/[가-힣]/.test(cells.map(function (c) { return c.textContent; }).join('')) && !pairs
      || !pairs && !groups.every(function (g) { return g.every(function (x) { return x.length < 4 && /^[^가-힣]*[A-Za-zÄÖÜäöüß]/.test(x[0]) && (/[가-힣]/.test(x[x.length - 1]) || x.length === 1) && !/[.!?]$/.test(x[x.length - 1]); }); })) return false;
    var old = cells.map(function (c) { return c.innerHTML; }), k, n, m, box = [], items = groups.map(function (g, i) {
      var c = cells[i], ps = all('.pc', c), b = box[i] = doc.createElement('span'), at = 0, out = []; b.className = 'gr';
      g.forEach(function (x) {
        var s = doc.createElement('span'), T = [], tw, z;
        if (!ps.length) while (c.firstChild) s.appendChild(c.firstChild);
        else x.forEach(function (q, y) { var p = ps[at++], l = p.lastChild; if (l && l.nodeType === 3 && y === x.length - 1) l.data = l.data.replace(/\s*·\s*$/, ''); if (y) s.appendChild(doc.createTextNode(' ')); while (p.firstChild) s.appendChild(p.firstChild); });
        tw = doc.createTreeWalker(s, 4, null, false); while ((z = tw.nextNode())) T.push(z);
        T.forEach(function (z) { var a = z.data.search(/[~(\u2060]*[가-힣]/), y, o; if (a < 0) return; y = a ? z.splitText(a) : z; o = doc.createElement('span'); o.className = 'ko'; y.parentNode.insertBefore(o, y); o.appendChild(y); });
        b.appendChild(s); out.push(s);
      });
      while (c.firstChild) c.removeChild(c.firstChild); c.appendChild(b); return out;
    });
    for (n = max; n > 1; n--) {
      m = []; for (k = 0; k < n; k++) m[k] = 0;
      items.forEach(function (g) { g.forEach(function (x, q) { m[q % n] = Math.max(m[q % n], Math.ceil(rangeW(x))); }); });
      if (m.reduce(function (a, b) { return a + b; }, 0) + (n - 1) * GAP <= R) { box.forEach(function (b) { b.style.gridTemplateColumns = m.map(function (x) { return x + 'px'; }).join(' '); }); N.tblGrid++; return true; }
    }
    cells.forEach(function (c, i) { c.innerHTML = old[i]; }); return false;
  }
  /* loose: 다른 칸에서 가장 긴 것 둘까지는 두 줄로 나눌 셈 치고 자리를 구한다(나누는 일은 wrapPlan 이 한다) */
  function lists(t, W, loose) {
    var rows = [].slice.call(t.rows, 1).filter(function (r) { return !has(r, 'b'); }), nc = t.rows[0].cells.length, j, k, done = false;
    function pad(c) { return parseFloat(getComputedStyle(c).paddingRight) || 0; }
    function wid(k) {
      var L = rows.map(function (r) { return r.cells[k] ? { el: r.cells[k], w: rangeW(r.cells[k]) } : { w: 0 }; }).sort(function (a, b) { return b.w - a.w; });
      if (loose) L.slice(0, 2).forEach(function (g) { var o = g.el && !g.el.querySelector('.ln,.gr') && split({ el: g.el, w0: g.w }, 2); if (o && o.pen <= 0.1) g.w = Math.ceil(o.w) + 1; });
      return Math.max.apply(null, L.map(function (g) { return g.w; }).concat(rangeW(t.rows[0].cells[k])));
    }
    for (j = 1; j < nc; j++) {
      var R = W - pad(rows[0].cells[j]);
      for (k = 0; k < nc; k++) if (k !== j) R -= wid(k) + pad(rows[0].cells[k]);
      if (R > 60 * PX) done = grid(rows.map(function (r) { return r.cells[j]; }), R, 3) || done;
    }
    return done;
  }
  /* 칸 나누기: 칸마다 폭의 후보(그 폭에 맞추려면 칸 안의 글을 몇 줄로 나눠야 하는지)를 만들고, 폭의 합이 쪽에 들어가는 조합 가운데
     여러 줄이 되는 행이 가장 적은 것을 고른다. → { n: 여러 줄이 되는 행의 수, go: 실제로 나누는 함수 } */
  function wrapPlan(t, W) {
    var rows = Array.prototype.slice.call(t.rows, 1).filter(function (r) { return !has(r, 'b'); }), nc = t.rows[0].cells.length, col = [], pad = [], floor = [], base = rows.map(function () { return 1; }), cand = [], j, k;
    for (j = 0; j < nc; j++) { col[j] = []; pad[j] = parseFloat(getComputedStyle(rows[0].cells[j]).paddingRight) || 0; floor[j] = rangeW(t.rows[0].cells[j]); }
    rows.forEach(function (tr, ri) {
      Array.prototype.forEach.call(tr.cells, function (c, cj) {
        var ls = all('.ln', c); if (!ls.length) ls = [c];
        ls.forEach(function (e) { var ww = rangeW(e); col[cj].push({ el: e, r: ri, w0: ww, op: e.querySelector('.gr') ? [] : null }); });
        base[ri] = Math.max(base[ri], ls.length);
      });
    });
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
        var v = 0, n = 0; for (var r2 = 0; r2 < rows.length; r2++) { var mx = 0; for (var c2 = 0; c2 < nc; c2++) mx = Math.max(mx, pick[c2].rl[r2]); v += mx - base[r2]; if (mx > base[r2]) n++; }
        for (c2 = 0; c2 < nc; c2++) v += pick[c2].pen;
        if (!best || v < best.v - 1e-6) best = { v: v, n: n, p: pick.slice() };
        return;
      }
      for (var c = 0; c < cand[q].length; c++) { pick[q] = cand[q][c]; rec(q + 1, sum + cand[q][c].T); }
    })(0, P0);
    return best && { n: best.n, go: function () {
      for (var j = 0; j < nc; j++) col[j].forEach(function (g, gi) { var m = best.p[j].m[gi]; if (m > 1) cutLine(g, g.op2[m].at, m); });
    } };
  }
  function cutLine(g, at, m) {
    at.slice().sort(function (a, b) { return b - a; }).forEach(function (q) { var p = g.op[q], rest = p.n.splitText(p.k + 1); rest.parentNode.insertBefore(doc.createElement('br'), rest); });
    g.el.setAttribute('data-br', m); N.brk++;
  }
  /* 아랫줄에 놓은 예문이 길면 ① 해석을 예문 아래로 내리고 ② 둘째 칸 아래에 들어가지 않는 것이 넷에 하나보다 많으면 왼쪽 끝에서 시작하게 하고
     (둘 다 표마다 하나로 맞춘다) ③ 그래도 긴 것은 두 줄로 나눈다 */
  function lower(t, W) {
    function room() { var c = t.rows[2].cells; return W - (c.length > 1 ? c[1].getBoundingClientRect().left - t.getBoundingClientRect().left : 0); }
    function seg() { var o = []; all('.b td', t).forEach(function (c) { var ls = all('.ln', c); if (!ls.length && c.textContent.trim()) ls = [c]; o = o.concat(ls); }); return o; }
    function wide() { var r = room() + 1; return seg().filter(function (e) { return rangeW(e) > r; }); }
    if (wide().length && t.querySelector('.b .ks')) t.classList.add('lo');
    if (wide().length > 0.25 * seg().length && t.rows[2].cells.length > 1) {
      all('.b', t).forEach(function (r) { r.cells[0].remove(); r.cells[0].colSpan = t.rows[0].cells.length; });
      t.classList.add('le'); t.classList.remove('lo'); if (wide().length && t.querySelector('.b .ks')) t.classList.add('lo');
    }
    var R = room() + 1;
    if (wide().length && grid(all('.b td', t).filter(function (c) { return c.textContent.trim(); }), R, 3)) return;
    wide().forEach(function (e) {
      if (all('.ks', e).length) { var q = doc.createElement('span'); q.className = 'l1'; while (e.firstChild && !has(e.firstChild, 'ks')) q.appendChild(e.firstChild); e.insertBefore(q, e.firstChild); e = q; if (rangeW(e) <= R) return; }
      var g = { el: e, w0: rangeW(e) }, o = split(g, 2); g.op = g.op || []; if (o) cutLine(g, o.at, 2);
    });
  }
  function tuck(t) {
    all('.a', t).forEach(function (r) {
      var c = r.cells[r.cells.length - 1], b = r.nextSibling, x = b.cells[b.cells.length - 1]; if (r.cells.length < 3 || x.colSpan < 2 || !c.querySelector('br') || r.cells[1].querySelector('br')) return;
      if (rangeW(x) > c.getBoundingClientRect().left - x.getBoundingClientRect().left - 3 * PX) return;
      x.colSpan -= 1; c.rowSpan = 2; c.classList.add('two');
    });
  }
  function tables() {
    all('.kTb').forEach(function (t) {
      N.tbl++;
      var W = w(t.parentNode), over = function () { return w(t) > W + 1; }, k, at, p, H0;
      function gap(a, b) { for (k = a; k >= b; k -= 1) { t.style.setProperty('--cp', k + 'mm'); if (!over()) return true; } return false; }
      if (t.classList.contains('dc')) { cases(t); return; }
      if (has(t, 'f')) names(t);
      if (!over()) { lists(t, W); return; }
      at = exCol(t); H0 = t.rows[0].innerHTML;
      if (gap(9, 7) || (heads(t) && !over()) || gap(6, 5)) { N.tblGap++; return; }
      for (k = 0; k < 5; k++) { t.style.setProperty('--cp', (k ? 5 : 7) + 'mm'); if (k) t.style.setProperty('--tk', (1.02 - k * 0.02).toFixed(2)); if (lists(t, W) && !over()) return; }
      t.style.removeProperty('--tk');
      if (lists(t, W, true)) { p = wrapPlan(t, W); if (p) { p.go(); if (!over()) return; } }
      p = wrapPlan(t, W);
      if (at > 0 && (!p || p.n >= Math.max(2, 0.3 * t.tBodies[0].rows.length))) {
        t.rows[0].innerHTML = H0; t.style.removeProperty('--cp'); if (!has(t, 'f')) names(t); stack(t, at);
        lower(t, W); if (has(t, 'le')) grid(all('.b td', t), W, 4); if (!over()) return;
        t.style.setProperty('--cp', '7mm'); if (lists(t, W)) { lower(t, W); if (!over()) return; } t.style.removeProperty('--cp');
        if (gap(9, 6)) return;
        p = wrapPlan(t, W); if (p) p.go(); lower(t, W); tuck(t); if (!over()) return;
        p = null;
      }
      for (k = 0.99; !has(t, 'st') && k >= 0.959; k -= 0.01) { t.style.setProperty('--tk', k.toFixed(3)); if (!over()) { N.tblGap++; return; } }
      t.style.removeProperty('--tk');
      N.tblWrap++;
      if (p) p.go();
      else { N.tblBad++; WARN.push('줄을 나눠도 폭에 들어가지 않는 표 — 「' + t.textContent.slice(0, 40) + '」'); all('td', t).forEach(function (c) { c.style.whiteSpace = 'normal'; }); }
    });
  }

  /* 표의 예에 붙은 한국어 뜻은 흐리게(「für dich 너를 위해」). 폭을 다 맞춘 뒤에 한다(글자가 조금 작아질 뿐이라 넘치지 않는다) */
  function glosses() {
    all('.kTb:not(.dc)').forEach(function (t) {
      var at = exCol(t), C = has(t, 'st') ? all('.b td', t) : at > 0 ? [].slice.call(t.rows, 1).map(function (r) { return r.cells[at]; }) : [];
      C.forEach(function (c) { if (!c || c.querySelector('.ko,.ks,.gr,.s')) return; var ls = all('.ln', c); (ls.length ? ls : [c]).forEach(function (e) { soft(e, 'ko'); }); });
    });
  }
  /* 예문: 「문장. → 바꾼 문장.」 은 화살표에서 두 줄로 나눈다. 쪽보다 긴 줄도 그렇게 하고, 그래도 길면 두 줄로 접는다 */
  function atArrow(l) {
    var t = Array.prototype.filter.call(l.childNodes, function (c) { return c.nodeType === 3 && /[ \u00a0][→=][ \u00a0]/.test(c.data); })[0], n, r; if (!t) return;
    r = t.splitText(t.data.search(/[ \u00a0][→=][ \u00a0]/)); n = doc.createElement('div'); n.className = 'kE-l to'; n.setAttribute('data-s', r.data[1]); r.data = r.data.slice(3);
    while (r) { var q = r.nextSibling; n.appendChild(r); r = q; }
    l.parentNode.insertBefore(n, l.nextSibling);
  }
  /* 문장이 아니라 짧은 낱말의 보기(「der Tag → die Tage」)이면 뜻을 아래가 아니라 오른쪽 한 줄에 맞춘다 */
  function words(e) {
    var L = all('.kE-l', e), K = all('.kE-k', e), n = e.children.length, a, b;
    if (n < 2 || L.length !== n || K.length !== n || L.some(function (l) { return /[.!?…]["”“)]?\s*$|,/.test(l.textContent); })) return false;
    a = Math.max.apply(null, L.map(rangeW)); e.classList.add('w'); b = Math.max.apply(null, K.map(rangeW));
    if (a > 86 * PX || a + 10 * PX + b > 146 * PX) { e.classList.remove('w'); return false; }
    e.style.setProperty('--ew', (a / PX + 10).toFixed(1) + 'mm'); N.exWord++; return true;
  }
  function examples() {
    all('.kE').forEach(function (e) {
      if (words(e)) return;
      var W = w(e), long = function () { return all('.kE-l', e).filter(function (l) { return rangeW(l) > W; }); };
      all('.kE-l:not(.to)', e).forEach(function (l) { if (rangeW(l) > W || /[.!?][ \u00a0]→[ \u00a0]/.test(l.textContent)) atArrow(l); });
      long().forEach(function (l) { l.style.whiteSpace = 'normal'; l.style.textWrap = 'balance'; N.exWrap++; });
    });
  }

  /* 문제: 한국어 힌트는 문장 바로 뒤에, 자리가 없으면 다음 줄에. 「문장. → 바꾼 문장」 이 한 줄에 안 들어가면 화살표에서 나눈다.
     선지가 놓이는 자리는 어느 쪽에서나 같다: 묶음의 선지가 모두 짧으면 넷이 한 줄, 아니면 둘씩 두 줄, 긴 문항만 하나씩. */
  function quiz() {
    all('.kQ').forEach(function (q) {
      var W = w(q) - 8 * PX, O = W / 4, os, c4;
      all('.kQ-i', q).forEach(function (it) {
        var s = it.querySelector('.kQ-s'), k = it.querySelector('.kQ-k'), sw = rangeW(s);
        if (sw > W) {
          if (s.querySelector('.b')) { s.classList.add('brk'); sw = Math.max.apply(null, all('.a,.b', s).map(rangeW)); }
          if (sw > W) { s.classList.remove('brk'); s.classList.add('wrap'); }
          N.qWrap++;
        }
        if (k && (has(s, 'brk wrap') || sw + 5 * PX + rangeW(k) > W)) k.classList.add('lo');
      });
      os = all('.kQ-o', q).map(function (o) { return { o: o, m: Math.max.apply(null, [].map.call(o.children, function (x) { return rangeW(x); })) }; });
      c4 = os.every(function (x) { return x.m + 3 * PX <= O; });
      os.forEach(function (x) { var c = c4 ? 4 : x.m + 3 * PX <= 2 * O ? 2 : 1; x.o.setAttribute('data-cols', c); N['opt' + c]++; });
    });
  }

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
  /* 여러 줄이 되는 글: ① 「a → b · c → d · …」 처럼 짝을 늘어놓은 것은 한 줄에 한 짝씩(여섯까지)
     ② 그 밖에는 줄이 늘지 않으면 문장마다 줄을 바꾼다: 한국어 문장이 끝난 뒤, 「문장. 뜻. · 문장. 뜻.」 의 가운뎃점 뒤, 줄표 뒤.
     줄이 바뀌면 이어 주던 가운뎃점과 줄표는 필요 없으므로 뺀다. */
  function cutAt(el, c, at) {
    var rest = c.splitText(at), br = doc.createElement('br'); el.insertBefore(br, rest); return { c: c, rest: rest, br: br };
  }
  /* 틀린 문장 옆의 짧은 까닭이 다음 줄로 넘어가면 문장의 첫 글자에 맞춘다 */
  function hints() { all('.kR-x.no .k').forEach(function (k) { var d = k.previousElementSibling; if (k.getBoundingClientRect().top > d.getBoundingClientRect().bottom - 4) k.classList.add('lo'); }); }
  function tidy(x) { x.c.data = x.c.data.replace(/[ \u00a0]*[·—\/] ?$/, ''); N.line++; }
  function spots(el, re) {
    var at = [];
    Array.prototype.forEach.call(el.childNodes, function (x) {
      if (x.nodeType !== 3) return;
      var m, pre = x.previousSibling ? x.previousSibling.textContent.slice(-2) : '', d = pre + x.data; re.lastIndex = 0;
      while ((m = re.exec(d))) if (m.index + m[0].length > pre.length && (m.index + m[0].length < d.length || x.nextSibling)) at.push([x, m.index + m[0].length - pre.length]);
    });
    return at;
  }
  function prose() {
    all('.kN-i,.kX-l,.kG-n,.kK-r,.kK-x,.kR p,.kR-x .d,.kI-k,.kI-d,.kP-c').forEach(function (el) {
      var n0 = rowsOf(el).length, W = w(el), at, i, x, R; if (n0 < 2) return;
      /* 핵심의 예가 길면 한국어 뜻을 다음 줄에 */
      if (has(el, 'kK-x') && all('.ko', el).length === 1 && el.lastElementChild.className === 'ko' && !(el.lastElementChild.nextSibling || {}).data) { el.insertBefore(doc.createElement('br'), el.lastElementChild); N.line++; return; }
      var t = el.textContent, pairs = (t.match(/→| = /g) || []).length, bar = pairs > 1 && / \/ /.test(t), DOT = bar ? /[ \u00a0]\/ /g : /[ \u00a0]· /g, dots = spots(el, DOT);
      if (pairs >= 2 && (bar || t.length / pairs > 26) && dots.length >= pairs - 1 && dots.length <= 5 && dots.length === (t.match(DOT) || []).length) {
        dots.reverse().forEach(function (d) { tidy(cutAt(el, d[0], d[1])); });
        n0 = 1e9;
      } else if (!dots.length && (pairs === 1 || /[.!?] = /.test(t.replace(/\u00a0/g, ' ')))) {
        at = spots(el, /[^ \u00a0—][ \u00a0](?=[→=])/g);
        if (at.length === 1 && !/\([^)]*→/.test(t) && !/[가-힣][^.—]*[→=]/.test(t)) { x = cutAt(el, at[0][0], at[0][1]); if (rowsOf(el).length > n0) { x.br.remove(); x.c.appendData(x.rest.data); x.rest.remove(); } else { N.line++; return; } }
      }
      at = spots(el, has(el, 'kK-x') ? /[.!?)][ \u00a0](?:· |\/ )/g : /[.!?)][ \u00a0]· |[가-힣)][.!?]['"’”]?[ \u00a0](?!·)|— /g);
      for (i = at.length - 1; i >= 0; i--) {
        x = cutAt(el, at[i][0], at[i][1]); R = rowsOf(el);
        if (R.length > n0 || R[0].r - R[0].l < 0.25 * W) { x.br.remove(); x.c.appendData(x.rest.data); x.rest.remove(); } else tidy(x);
      }
    });
    /* 두 줄이 되는 제목은 줄표에서 나눈다 */
    all('.kH h2,.kO h1').forEach(function (el) {
      if (rowsOf(el).length < 2) return;
      var at = spots(el, /[ \u00a0]— /g); if (at.length === 1) cutAt(el, at[0][0], at[0][1]);
    });
  }
  /* 마지막 줄에 짧은 낱말 하나만 남으면 줄의 길이를 고르게 한다(줄 수는 같다) */
  function lonely() {
    all('.kE-k,.kB-t,.kP-c,.kP-t,.kD span,.kI-k,.kX-l,.kN-i,.kZ-i,.kR p,.kK p').forEach(function (el) {
      if (el.querySelector('br')) return;
      var R = rowsOf(el), z = R[R.length - 1]; if (R.length < 2 || z.r - z.l > 16 * PX) return;
      el.style.textWrap = 'balance'; if (rowsOf(el).length > R.length) el.style.textWrap = ''; else N.lone++;
    });
  }

  /* ── 쪽 나누기 ──
     항목마다 새 쪽에서 시작한다. 한 쪽을 넘거나, 넘지 않아도 여러 가지가 빽빽하게 들어찬 항목은 뜻이 끊기지 않는 곳에서 나눈다.
     나누는 방법은 점수로 고른다(plan): 빈 쪽 · 빽빽한 쪽 · 나누기 나쁜 자리 · 쪽 수에 벌점. */
  /* 항목 안의 i 번째 요소 앞에서 나누기에 얼마나 나쁜지. null: 나누지 않는다 */
  function level(kids, i) {
    var c = kids[i], p = kids[i - 1];
    if (!i || has(p, 'kT kK kH kJ') || has(c, 'kS-go') || (has(p, 'kX') && has(kids[i - 2], 'kT'))) return null;      /* 소제목과 그 설명은 뒤의 표와 함께 */
    if (has(c, 'kT kQ kR kA-g')) return 0;
    if (has(c, 'kE') && !has(p, 'kX')) return 6;
    if (has(c, 'kX') && !has(p, 'kX') && has(kids[i + 1], 'kW kE kB kG kD kP')) return 10;          /* 다음 표 · 예문을 여는 설명 */
    if (has(c, 'kX') || has(p, 'kX') || (has(c, 'kB') && has(p, 'kB'))) return 40;                  /* 설명 바로 뒤의 표, 이어진 문장 틀 */
    return 12;
  }
  function places(sec, P) {
    var kids = Array.prototype.slice.call(sec.children), r0 = sec.getBoundingClientRect().top, C = [];
    kids.forEach(function (c, i) {
      var v = level(kids, i), y = c.getBoundingClientRect().top - r0;
      if (v !== null) C.push({ y: y, el: c, add: 0, pen: v });
      var rows = has(c, 'kW') ? c.firstChild.tBodies[0].rows : has(c, 'kE kZ-l kV-l') ? c.children : has(c, 'kQ') ? all('.kQ-i', c) : null, min = has(c, 'kQ') ? 2 : has(c, 'kE') ? 2 : 4;
      if (rows && rows.length >= 2 * min) for (var r = min; r <= rows.length - min; r++) if (!has(rows[r], 'b'))
        C.push({ y: rows[r].getBoundingClientRect().top - r0, in: c, row: r, add: has(c, 'kW') ? h(c.firstChild.tHead) : 0, pen: has(c, 'kQ') ? (h(c) < 0.6 * P ? 120 : 30) : has(c, 'kE') ? 16 : 30 });
    });
    return C.sort(function (a, b) { return a.y - b.y; });
  }
  function plan(sec, P, head) {
    var C = places(sec, P), H = h(sec), r0 = sec.getBoundingClientRect().top, B = [], j, k, topic = !!sec.querySelector('.kK'), page = topic ? 15 : 40;
    var tops = [].filter.call(sec.children, function (c) { return !has(c, 'kH kK kT kS-go kJ'); }).map(function (c) { return c.getBoundingClientRect().top - r0; });
    function part(a, y) { return a ? y - a.y + head + a.add : y; }
    function cost(a, y) {
      var x = part(a, y) / P; if (x > 1) return Infinity;
      var y0 = a ? a.y : 0, n = tops.filter(function (t) { return t >= y0 - 1 && t < y - 1; }).length;
      return page + Math.pow(1 - x, 2) * 60 + (topic && n > 3 ? Math.max(0, x - 0.8) * 200 : 0);
    }
    for (j = 0; j <= C.length; j++) {
      var y = j < C.length ? C[j].y : H, b = { v: cost(null, y), from: -1 };
      for (k = 0; k < j; k++) { var v = B[k].v + C[k].pen + cost(C[k], y); if (v < b.v) b = { v: v, from: k }; }
      B[j] = b;
    }
    var x = B[C.length], cuts = []; if (x.v === Infinity) return null;
    while (x.from >= 0) { cuts.unshift(C[x.from]); x = B[x.from]; }
    return { cuts: cuts, last: cuts.length ? part(cuts[cuts.length - 1], H) : H };
  }
  function cutTable(kw, row) {
    var t = kw.firstChild, n = kw.cloneNode(false), u = t.cloneNode(false), body = doc.createElement('tbody'), R = t.tBodies[0].rows;
    u.appendChild(t.tHead.cloneNode(true)); while (R.length > row) body.appendChild(R[row]);
    u.appendChild(body); n.appendChild(u); kw.parentNode.insertBefore(n, kw.nextSibling);
    /* 나눈 표의 칸 폭을 앞 표와 같게 */
    [].forEach.call(t.rows[0].cells, function (c, i) { u.rows[0].cells[i].style.width = w(c) + 'px'; });
    return n;
  }
  /* 묶음(예문 · 문제 · 정리)을 r 번째 앞에서 둘로 */
  function cutList(box, r, sel) {
    var n = box.cloneNode(false), L = sel ? all(sel, box) : Array.prototype.slice.call(box.children);
    n.removeAttribute('id'); L.slice(r).forEach(function (x) { n.appendChild(x); });
    box.parentNode.insertBefore(n, box.nextSibling); return n;
  }
  function cont(sec, el) {
    var j = doc.createElement('div'), H2 = sec.querySelector('.kH h2'), L = sec.querySelector('.kH .kL');
    j.className = 'kJ';
    if (L) { j.appendChild(doc.createElement('b')).textContent = L.textContent; }
    j.appendChild(doc.createTextNode(H2.textContent)); sec.insertBefore(j, el); return j;
  }
  function pages() {
    var P = PH - 6, HEAD = 11.6 * PX;
    all('article.lk .kS').forEach(function (s) {
      N.sec++;
      var H = h(s), m;
      if (H > P && H < P * 1.16 && has(s, 'kV')) { s.classList.add('tight'); if (h(s) <= P) { N.tight++; return; } s.classList.remove('tight'); }
      m = plan(s, P, HEAD);
      /* 사진 하나만 다음 쪽으로 밀려나는 항목은 사진을 핵심 바로 뒤로 옮겨 앞쪽에 둔다 */
      if (m && m.cuts.length && has(m.cuts[m.cuts.length - 1].el, 'kI') && m.last < P * 0.4 && s.querySelector('.kK')) {
        var pic = m.cuts[m.cuts.length - 1].el, nx = pic.nextElementSibling;
        if (!nx || has(nx, 'kS-go')) { s.insertBefore(pic, s.querySelector('.kK').nextSibling); m = plan(s, P, HEAD); N.pic++; }
      }
      /* 조금 넘쳐서 끝의 몇 줄만 다음 쪽으로 가게 되면 덩어리 사이를 조금 좁혀 한 쪽에 넣는다 */
      if (H > P && m && m.cuts.length === 1 && m.last < P * 0.3) { s.classList.add('tight'); if (h(s) <= P) { N.tight++; return; } s.classList.remove('tight'); }
      if (!m) { WARN.push('한 쪽보다 긴데 나눌 곳을 찾지 못한 항목 ' + s.id); return; }
      if (!m.cuts.length) return;
      m.cuts.slice().reverse().forEach(function (c) {
        cont(s, c.in ? has(c.in, 'kW') ? cutTable(c.in, c.row) : cutList(c.in, c.row, has(c.in, 'kQ') ? '.kQ-i' : null) : c.el);
      });
      N.split++;
    });
  }

  function report() {
    var over = [], toc = doc.querySelector('.kM'), R = root.getBoundingClientRect().left + w(root);
    if (toc && h(toc) > PH - 2) WARN.push('목차가 한 쪽을 넘음(' + Math.round((h(toc) - PH + 2) / PX) + 'mm)');
    all('article.lk').forEach(function (art) {
      var o = art.querySelector('.kO'); if (o && h(o) > PH - 2) WARN.push('첫 쪽을 넘음 ' + art.id + '(' + Math.round((h(o) - PH + 2) / PX) + 'mm)');
      all('.kS *, .kO *', art).forEach(function (el) {
        if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
        var b = el.getBoundingClientRect();
        if (b.width && b.right > R + 1.5) over.push({ key: art.id, over: +(b.right - R).toFixed(1), tag: el.tagName.toLowerCase() + '.' + (typeof el.className === 'string' ? el.className : ''), text: (el.textContent || '').slice(0, 50) });
      });
      all('.kE-l,.kQ-s,.kQ-k,.kR-x .d,.kQ-o span,.kN-i,.kP-t,.kP-c,.kK p,.kE-k,.kB-w,.kTb td,.kO-r a span', art).forEach(function (el) {
        var e = rangeW(el) - w(el); if (e > 1) over.push({ key: art.id, over: +e.toFixed(1), tag: 'line.' + el.className, text: (el.textContent || '').slice(0, 60) });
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
      v.style.setProperty('--fw', Math.min((b.width + 2 * p) * 0.216, 160).toFixed(2) + 'mm');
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

  /* 문장 틀이 쪽보다 넓으면 칸 안팎의 빈자리를 줄인다 */
  function frames() {
    all('.kB-r').forEach(function (r) {
      var W = w(r), sum = function () { var c = r.children; return c[c.length - 1].getBoundingClientRect().right - c[0].getBoundingClientRect().left; };
      if (sum() > W) r.classList.add('tight');
    });
  }
  /* 항목이 많은 과의 첫 쪽: 차례의 줄 사이를 좁혀 한 쪽에 */
  function openers() {
    all('.kO').forEach(function (o) { for (var i = 1; i < 6 && h(o) > PH - 2; i++) o.style.setProperty('--oy', (1.25 - i * 0.17).toFixed(2) + 'mm'), o.style.setProperty('--ot', (14 - i * 1.6).toFixed(1) + 'mm'); });
  }

  function run() {
    try {
      frames(); figText(); pictures(); tables(); glosses(); examples(); quiz(); prose(); hints(); lonely(); openers(); pages();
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
