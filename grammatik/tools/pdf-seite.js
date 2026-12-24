/* 「한 쪽 한 항목」 PDF(pdf-seite.py)를 인쇄하기 직전에 한 번 맞춘다.
   ① 표 · 예문 · 문제의 글을 한 줄에 맞추고 ② 줄바꿈을 다듬고 ③ 항목마다 한 쪽에 들어가게 맞춰 쪽을 나눈다.
   끝나면 <html> 에 data-pdf-fit="1" 과 data-pdf-report(센 것 n, 고칠 것 over · warn)를 적는다. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, PX = 96 / 25.4;
  var N = { tbl: 0, tblSmall: 0, tblWrap: 0, tblBad: 0, brk: 0, exSmall: 0, two: 0, qSmall: 0, opt4: 0, opt4w: 0, opt2: 0, opt1: 0, d0: 0, d1: 0, d2: 0, d3: 0, split: 0, mine: 0, dash: 0, left: 0, just: 0 };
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
          if (/[,;:.!?]$/.test(t) || /·$/.test(t)) pen = 0;
          else if (/^[→=]/.test(rest)) pen = 0;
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
  function examples() {
    all('.kE').forEach(function (e) {
      var W = 1e9, m = 0;
      all('.kE-d', e).forEach(function (d) { W = Math.min(W, w(d)); all('.kE-l', d).forEach(function (l) { m = Math.max(m, rangeW(l)); }); });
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
          var sum = 0, W = w(o), os = all('span', o); os.forEach(function (s) { sum += rangeW(s); });
          var gap = 5 * PX; if (sum + gap * (os.length - 1) > W) { gap = 3 * PX; o.style.columnGap = '3mm'; }
          if (sum + gap * (os.length - 1) > W) { o.style.columnGap = ''; var mx = 0; os.forEach(function (s) { mx = Math.max(mx, rangeW(s)); });
            if (mx > (W - 4 * PX) / 2) { o.setAttribute('data-cols', '1'); N.opt1++; } else { o.setAttribute('data-cols', '2'); N.opt2++; } } else N.opt4++;
        });
        return;
      }
      var os = all('.kQ-o', q).map(function (o) {
        var mx = 0; o.setAttribute('data-cols', '4'); var A = w(o); o.setAttribute('data-cols', '4w'); var B = w(o), g = parseFloat(getComputedStyle(o).columnGap) || 0;
        all('span', o).forEach(function (s) { mx = Math.max(mx, rangeW(s)); });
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
      at = t.data.search(/[→=]/); rest = t.splitText(at); br = doc.createElement('br'); rest.parentNode.insertBefore(br, rest);
      if (rowsOf(el).length > n0) { br.remove(); el.normalize(); } else N.dash++;
    });
  }
  /* 양쪽 맞춤은 쪽을 다 나눈 뒤에 살핀다(줄인 쪽은 낱말 사이가 달라진다). 맞춤을 바꿔도 줄 수는 그대로다 */
  function align() {
    all('.kN-i.j,.kX-l,.kO-i .kX-l').forEach(function (el) {
      if (getComputedStyle(el).textAlign !== 'justify') return;
      el.style.textAlign = 'left';
      var R = rowsOf(el), W = el.clientWidth, em = parseFloat(getComputedStyle(el).fontSize), bad = false;
      for (var i = 0; i < R.length - 1; i++) { var gap = W - (R[i].r - R[i].l); if (R[i].sp && gap / R[i].sp > 0.16 * em) bad = true; }
      el.style.textAlign = ''; if (bad) { el.classList.add('lft'); N.left++; } else if (R.length > 1) N.just++;
    });
  }

  /* ── 쪽 나누기 ──
     항목(section)은 쪽을 넘기지 않는다. 남은 자리에 통째로 들어가면 이어 놓고, 아니면 새 쪽에서 시작한다.
     한 쪽보다 긴 항목은 간격(d1 → d3, 글자는 많아야 5%)을 줄여 한 쪽에 넣고, 그래도 길면 뜻이 끊기지 않는 곳에서 두 쪽으로 나눈다. */
  var D = ['', 'd1', 'd2', 'd3'];
  function setD(els, i) { els.forEach(function (e) { e.classList.remove('d1', 'd2', 'd3'); if (i) e.classList.add(D[i]); }); }
  function mt(el) { return parseFloat(getComputedStyle(el).marginTop) || 0; }
  function cost(el, top) { return h(el) + (top ? 0 : mt(el)); }
  function fit(els, room, top, max) {
    for (var i = 0; i <= max; i++) {
      setD(els, i);
      var s = 0; els.forEach(function (e, k) { s += cost(e, top && !k); });
      if (s <= room) return { d: i, h: s };
    }
    setD(els, 0);
    return null;
  }
  function splitAt(sec, P, whole) {
    /* 두 쪽에 놓을 때: 설명이 모두 첫 쪽에 들어가면 문제부터 둘째 쪽(설명 한 쪽 · 연습 한 쪽).
       설명만으로도 한 쪽이 넘으면(whole=false) 소제목 · 표 · 예문 · 도식 앞에서 나누되 두 쪽의 길이가 고른 곳을 고른다. */
    var kids = Array.prototype.slice.call(sec.children), r0 = sec.getBoundingClientRect().top, best = null, i;
    for (i = 2; i < kids.length; i++) {
      var c = kids[i], cl = c.classList, pv = kids[i - 1].classList, isQ = cl.contains('kQ');
      if (whole !== isQ) continue;
      if (pv.contains('kT') || pv.contains('kK') || pv.contains('kH')) continue;
      var good = isQ || cl.contains('kT') || cl.contains('kE') || cl.contains('kW') || cl.contains('kG') || cl.contains('kB') || cl.contains('kP');
      if (!good && !cl.contains('kN')) continue;
      var a = c.getBoundingClientRect().top - r0, b = h(sec) - a + 46;
      if (a > P || b > P) continue;
      var pen = Math.abs(a - b) + (a < b ? 140 : 0) + (good ? 0 : 60);
      if (!best || pen < best.pen) best = { pen: pen, el: c, a: a, b: b };
    }
    return best;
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
          var end = secs.slice(i), fe = end.length > 1 ? fit(end, P - 6, true, 3) : null;
          if (fe) { close(); s.classList.add('pb', 'top'); y = fe.h; page = end; break; }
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
        for (k = 0; k < 2 && !b && !sub; k++) { setD([s], k); b = splitAt(s, P, true); }
        for (k = 0; k < 4 && !b; k++) { setD([s], k); b = splitAt(s, P, false); }
        if (!b) { WARN.push('한 쪽보다 긴데 나눌 곳을 찾지 못한 항목 ' + s.id); y = h(s) % P; page = [s]; continue; }
        var j = doc.createElement('div'), H2 = s.querySelector('.kH h2'), L = s.querySelector('.kH .kL');
        j.className = 'kJ'; j.innerHTML = '<b></b><span></span><em>이어서</em>';
        j.firstChild.textContent = L.textContent; j.children[1].textContent = H2.textContent;
        s.insertBefore(j, b.el);
        N.split++;
        left.push({ last: s, room: P - b.a, n: 1, part: 1 });
        y = b.b; page = [s];
      }
      close();
      /* 남는 자리: 문법 항목으로 끝나는 쪽에 「내 문장」 을 쓰는 줄 */
      left.forEach(function (x) {
        var s = x.last;
        if (x.part || !s.querySelector('.kK')) return;
        var n = Math.min(8, Math.floor((x.room / PX - 13) / 9.5));
        if (n < 2) return;
        var d = doc.createElement('div'); d.className = 'kY';
        d.innerHTML = '<h3>내 문장<em>이 항목의 표현으로 내 이야기를 써 봐요.</em></h3>' + new Array(n + 1).join('<i></i>');
        s.appendChild(d); N.mine++;
      });
    });
  }

  function report() {
    var over = [], toc = doc.querySelector('.kM');
    if (toc && h(toc) > PH - 2) WARN.push('목차가 한 쪽을 넘음(' + Math.round((h(toc) - PH + 2) / PX) + 'mm)');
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
    return over.slice(0, 60);
  }

  function run() {
    try {
      tables(); examples(); quiz(); prose();
      pages(); align();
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
