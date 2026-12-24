/* 문법 연습 인쇄용 PDF — 인쇄 직전에 한 번, 폭과 높이를 재서 맞춘다.
   pdf-ueb.py 가 이 파일을 HTML 끝에 그대로 넣고, 끝났다는 표시(data-pdf-fit)를 기다렸다가 인쇄한다.

   문장    한 문장은 한 줄에 놓는다. 들어가지 않으면 이 순서로 맞춘다: 온전한 문장 단위로 줄을 나눈다 → 그 줄의 빈칸을 좁힌다 →
           글자를 줄인다(12.6pt → 9pt 까지, 한 문항 안에서는 같은 크기) → 그래도 길면 쉼표 뒤에서 둘로 나누고 뒤를 들여 쓴다.
   보기    네 칸 → 두 칸 → 한 줄에 하나.   단어 조각  안쪽 여백과 글자를 조금 줄여 한 줄에, 그래도 넘치면 두 줄.
   높이    문항은 쪽을 같은 높이로 나눠 갖고(pdf-ueb.css 의 .its), 내용이 많은 문항만 더 높다.
   정답    두 쪽에 두 단씩. 문항 사이를 넉넉히 두고 시작해 들어갈 때까지 좁히고, 그래도 넘치면 문제 쪽에 그대로 있는 앞 문장을 빼고,
           그래도 넘치면 글자를 조금 줄인다.
   맞춘 뒤에도 넘친 것은 report 에 적어 pdf-build.py 가 「고칠 것」 으로 알린다. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var K_MIN = 0.72;                                    /* 한 문장을 한 줄에 넣으려고 글자를 줄이는 한계(12.6pt 의 0.72배 = 약 9pt) */
  var N = { items: 0, same: 0, small: 0, cut: 0, chips: 0, short: 0 }, over = [];
  function all(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function rect(e) { return e.getBoundingClientRect(); }
  function key(e) { var x = e.closest('.it') || e.closest('.pg'); return x ? x.id : ''; }
  function bad(e, tag, px) { over.push({ key: key(e), tag: tag, over: Math.round(px * 10) / 10, text: (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60) }); }

  /* ── 빈칸: 제 힌트보다 좁지 않게 ── */
  function blanks() {
    all('.pp .b').forEach(function (b) {
      var h = b.querySelector('i'), w = h ? rect(h).width + 5 : 0;
      if (w > rect(b).width) b.style.minWidth = w.toFixed(1) + 'px';
    });
  }

  /* ── 보기: 가장 긴 보기가 칸에 들어가는 만큼 네 칸 → 두 칸 → 한 칸. 조금 넘치면 글자를 줄인다 ── */
  function options() {
    var STEP = [[4, 0.9], [2, 0.93], [1, 0.7]];        /* 칸의 수, 글자를 줄이는 한계 */
    all('.op').forEach(function (g) {
      var os = all('.o', g), W = g.clientWidth, max = 0, i, c, f, cell;
      os.forEach(function (o) { max = Math.max(max, o.firstChild.offsetWidth + 8 + rect(o.lastChild).width); });
      function fits() { return os.every(function (o) { return rect(o.lastChild).right <= rect(o).right + 0.5; }); }
      for (i = 0; i < 3; i++) {
        c = STEP[i][0]; cell = (W - 16 * (c - 1)) / c;
        if (max * STEP[i][1] > cell && c > 1) continue;
        g.setAttribute('data-c', c);
        for (f = 1; !fits() && f > STEP[i][1]; ) { f -= 0.01; g.style.setProperty('--f', f.toFixed(2)); }
        if (fits()) return;
        g.style.removeProperty('--f');
      }
    });
  }

  /* ── 문장 ── */
  function ratio(ln) {                                 /* 줄의 폭 / 글의 폭. 1 이상이면 들어간다 */
    var p = parseFloat(getComputedStyle(ln).paddingLeft) || 0;
    return ln.scrollWidth > ln.clientWidth + 0.5 ? (ln.clientWidth - p) / (ln.scrollWidth - p) : 1;
  }
  function size(ln, k) { ln.__k = k; ln.style.fontSize = k ? 'calc(var(--ds) * ' + k.toFixed(3) + ')' : ''; }
  function hinted(ln) { ln.classList.toggle('h', !!ln.querySelector('.b i')); }      /* 빈칸 아래 힌트가 있는 줄은 아래를 띄운다 */
  /* 온전한 문장 단위로, 들어가는 만큼만 한 줄에 */
  function bySentence(ln, us, next) {
    var ws = us.map(function (u) { return rect(u).width; }), W = ln.clientWidth, used = ws[0], ref = ln, box = ln, nl, j;
    for (j = 1; j < us.length; j++) {
      if (used + ws[j] <= W) { used += ws[j]; if (box !== ln) box.appendChild(us[j]); continue; }
      nl = ln.cloneNode(false); nl.appendChild(us[j]);
      ref.parentNode.insertBefore(nl, ref.nextSibling);
      ref = box = nl; used = ws[j]; next.push(nl);
    }
    next.push(ln);
    all('.ln', ln.parentNode).forEach(hinted);
  }
  /* 한 문장이 너무 길 때 둘로: ① 쉼표·쌍반점·쌍점·줄표 뒤 ② und · oder · aber … 앞 ③ 낱말 사이. 두 조각의 길이가 가장 고른 곳을 고른다 */
  var CUTS = [/[,;:–—]\s+/g, /\s+(?=(?:und|oder|aber|denn|sondern|doch)\s)/g, /\s+/g];
  function byClause(ln) {
    var full = ln.scrollWidth, r = doc.createRange(), best = null, score = 1e9, t, tw, n, m, a, v, nl;
    for (t = 0; t < CUTS.length && !best; t++) {
      tw = doc.createTreeWalker(ln, 4, null, false);
      while ((n = tw.nextNode())) {
        if (n.parentNode.closest('.b,.g')) continue;
        CUTS[t].lastIndex = 0;
        while ((m = CUTS[t].exec(n.data))) {
          r.setStart(ln, 0); r.setEnd(n, m.index + m[0].length);
          a = rect(r).width;
          if (a < 40 || full - a < 40) continue;
          v = Math.max(a, full - a + 21);
          if (v * K_MIN <= ln.clientWidth && v < score) { score = v; best = { n: n, o: m.index + m[0].length }; }
        }
      }
    }
    if (!best) return null;
    r.setStart(best.n, best.o); r.setEndAfter(ln.lastChild);
    nl = ln.cloneNode(false); nl.appendChild(r.extractContents()); nl.classList.add('cl'); nl.removeAttribute('style');
    ln.parentNode.insertBefore(nl, ln.nextSibling);
    hinted(ln); hinted(nl);
    return nl;
  }
  function narrow(ln) {
    all('.b', ln).forEach(function (b) {
      var h = b.querySelector('i'), w = h ? rect(h).width + 5 : 0, mm = +b.getAttribute('data-w');
      b.style.minWidth = Math.max(w, (mm <= 22 ? 17 : mm * 0.78) * 96 / 25.4).toFixed(1) + 'px';
    });
  }
  function sentences() {
    var todo = all('.pp .ln'), pass, next;
    for (pass = 0; pass < 9 && todo.length; pass++) {
      next = [];
      todo.forEach(function (ln) {
        var f = ratio(ln), us, nl;
        if (f >= 1) return;
        us = all('.u', ln);
        if (us.length > 1) bySentence(ln, us, next);
        else if (!ln.__n && ln.querySelector('.b')) { ln.__n = 1; narrow(ln); next.push(ln); }
        else if ((ln.__k || 1) * f >= K_MIN) { size(ln, (ln.__k || 1) * f * 0.994); next.push(ln); }
        else if (!ln.__c) { size(ln, 0); nl = byClause(ln); if (nl) { ln.__c = nl.__c = 1; N.cut++; next.push(ln, nl); } else { ln.__c = 1; next.push(ln); } }
        else { size(ln, (ln.__k || 1) * f * 0.994); next.push(ln); }
      });
      todo = next;
    }
    all('.pp .it').forEach(function (it) {
      var ls = all('.ln.de', it), m = 1;
      ls.forEach(function (l) { if (l.__k) m = Math.min(m, l.__k); });
      if (m < 1) { ls.forEach(function (l) { size(l, m); }); N.small++; }
    });
  }

  /* ── 단어 조각 ── */
  function chips() {
    all('.ch').forEach(function (g) {
      var f = 1;
      while (g.scrollWidth > g.clientWidth + 0.5 && f > 0.62) { f -= 0.04; g.style.setProperty('--c', f.toFixed(2)); }
      if (g.scrollWidth > g.clientWidth + 0.5) { g.style.setProperty('--c', 0.8); g.classList.add('wrap'); N.chips++; }
    });
  }

  /* ── 문항의 자리: 첫 줄을 줄 위에서 같은 자리(13pt)에 놓는다. 그러면 번호가 같은 간격으로 놓인다. 내용이 높은 문항은 가운데 ── */
  function place() {
    all('.pp .its').forEach(function (g) {
      for (var gap = 10; g.scrollHeight > g.clientHeight + 1 && gap > 2;) g.style.setProperty('--g', (gap -= 0.5) + 'pt');      /* 글이 아주 많은 쪽은 사이를 좁혀 담는다 */
      var its = all('.it', g), hs = its.map(function (x) { return rect(x).height; }), base = Math.min.apply(null, hs);
      N.items += hs.length;
      N.same += hs.filter(function (h) { return h - base < 1; }).length;
      if (g.scrollHeight > g.clientHeight + 1) bad(g, '문제가 쪽보다 높음', g.scrollHeight - g.clientHeight);
      its.forEach(function (it, i) {
        var c = Math.max(rect(it.children[0]).height, rect(it.children[1]).height);
        it.style.paddingTop = Math.max(2.6, Math.min(17.3, (hs[i] - c) / 2)).toFixed(1) + 'px';
        it.style.paddingBottom = '0';
      });
    });
  }

  /* ── 쪽 머리의 제목(한 과의 쪽들에서 같게): 길면 「—」 앞까지만, 그래도 길면 글자를 줄인다 ── */
  function heads() {
    all('.unit').forEach(function (u) {
      var ts = all('.hd .ti', u), s = ts[0].textContent, k = 1;
      function long() { return ts.some(function (t) { return t.scrollWidth > t.clientWidth + 1; }); }
      if (long() && s.indexOf(' — ') > 0) ts.forEach(function (t) { t.textContent = s.slice(0, s.indexOf(' — ')); });
      while (long() && k > 0.8) { k -= 0.02; ts.forEach(function (t) { t.style.fontSize = (8.8 * k).toFixed(2) + 'pt'; }); }
      if (long()) bad(ts[0], '쪽 머리의 제목', ts[0].scrollWidth - ts[0].clientWidth);
    });
  }

  /* ── 목차: 긴 제목은 글자를 조금 줄이고, 독일어 제목이 그래도 길면 두 줄로 ── */
  function contents() {
    all('.tc-ko,.tc-de').forEach(function (e) {
      var fs = parseFloat(getComputedStyle(e).fontSize), k = 1;
      if (getComputedStyle(e).display !== 'block') return;
      e.style.overflow = 'hidden';
      while (e.scrollWidth > e.clientWidth && k > 0.92) { k -= 0.01; e.style.fontSize = (fs * k).toFixed(2) + 'px'; }
      if (e.scrollWidth > e.clientWidth && e.className === 'tc-de') { e.classList.add('wr'); e.style.fontSize = ''; }
      e.style.overflow = '';
    });
  }

  /* ── 시작 쪽: 제목은 한 줄에(21 → 14pt), 변화표는 나란히 놓아 8.4pt 밑으로 줄면 한 줄에 하나, 남는 높이는 오답 기록표에 ── */
  function starts() {
    all('.sp').forEach(function (p) {
      var h = p.querySelector('.hero h1'), t = h.firstChild, fs = 21, g = p.querySelector('.tb'), secs = all('.sec', p), y;
      while (h.scrollWidth > h.clientWidth + 1 && fs > 14) { fs -= 0.5; h.style.fontSize = fs + 'pt'; }
      if (h.scrollWidth > h.clientWidth + 1) bad(t, '시작 쪽의 제목', h.scrollWidth - h.clientWidth);
      function bottom() { return (rect(secs[secs.length - 1]).bottom - rect(p).top) * 0.75; }
      if (g) {
        var ts = all('table', g), f;
        var fit = function (W, min) {
          var k = 1.02, ok;
          do { k -= 0.02; g.style.setProperty('--t', k.toFixed(2)); ok = ts.every(function (x) { return x.scrollWidth <= W + 0.5 && rect(x).width <= W + 0.5; }); } while (!ok && k > min);
          return ok;
        };
        f = fit((g.clientWidth - 21.3) / 2, 0.89);
        if (!f) { g.classList.add('full'); if (!fit(g.clientWidth, 0.7)) bad(g, '시작 쪽의 표', 1); }
        while (ts.length > 1 && bottom() > 784) ts.pop().remove();
      }
      y = bottom();
      p.style.setProperty('--rh', Math.max(25, Math.min(42, 25 + (782 - y) / all('.rec tbody tr', p).length)).toFixed(1) + 'pt');
      if (bottom() > 798) bad(p.querySelector('.rec'), '시작 쪽이 넘침', bottom() - 798);
    });
  }

  /* ── 해설(양쪽 정렬): 띄어쓰기가 넓게 벌어진 줄과 한두 글자만 남은 마지막 줄을, 글자 사이(±3%)와 크기(±4%)를 조금 바꿔 고른다 ── */
  var TRY = [[0, 1], [-0.006, 1], [-0.012, 1], [0.012, 1], [-0.018, 1], [0.02, 1], [-0.012, 0.985], [0.028, 1], [0.01, 1.015], [-0.018, 0.975], [0.02, 1.02], [-0.022, 0.965]];
  function spacing(tank) {
    var r = doc.createRange();
    function look(e) {                                 /* 줄 수, 마지막 줄을 뺀 줄에서 가장 넓은 띄어쓰기(글자 크기의 몇 배), 마지막 줄의 폭(칸의 몇 배) */
      var q = rect(e), c = getComputedStyle(e), fs = parseFloat(c.fontSize), lh = parseFloat(c.lineHeight), n = Math.max(1, Math.round(q.height / lh));
      var tw = doc.createTreeWalker(e, 4, null, false), t, i, b, gap = 0, x = 0, bs;
      while ((t = tw.nextNode())) for (i = t.data.indexOf(' '); i >= 0; i = t.data.indexOf(' ', i + 1)) {
        r.setStart(t, i); r.setEnd(t, i + 1); b = r.getClientRects()[0];
        if (b && b.width >= 0.3 && Math.floor(((b.top + b.bottom) / 2 - q.top) / lh) < n - 1) gap = Math.max(gap, b.width / fs);
      }
      r.selectNodeContents(e); bs = r.getClientRects();
      for (i = 0; i < bs.length; i++) if (bs[i].bottom > q.bottom - lh * 0.7) x = Math.max(x, bs[i].right - q.left);
      return { n: n, gap: gap, x: x / q.width };
    }
    function cost(s, n0, t) { return (s.n > n0 ? 9 : 0) + Math.max(0, s.gap - 0.42) * 3 + (s.n > 1 && s.x < 0.13 ? 1.2 : 0) + Math.abs(t[0]) * 4 + Math.abs(1 - t[1]) * 4; }
    function set(e, t) { e.style.letterSpacing = t[0] ? t[0] + 'em' : ''; e.style.fontSize = t[1] !== 1 ? 'calc(9pt * var(--q,1) * ' + t[1] + ')' : ''; }
    all('.ae', tank).forEach(function (e) {
      var s = look(e), best = [cost(s, s.n, TRY[0]), 0], i, c;
      if (s.n < 2 || best[0] < 0.3) return;
      for (i = 1; i < TRY.length; i++) { set(e, TRY[i]); c = cost(look(e), s.n, TRY[i]); if (c < best[0] - 0.02) best = [c, i]; }
      set(e, TRY[best[1]]);
    });
  }

  /* 「준 문장 → 바꾼 문장」의 정답에서 준 문장을 뺀다(문제 쪽에 그대로 있다). 뺀 문항의 수를 돌려준다 */
  function shorten(tank) {
    var n = 0;
    all('.aa', tank).forEach(function (a) {
      var x = a.firstChild, br;
      while (x && x.nodeName !== 'B' && !(x.nodeName === 'BR' && x.nextSibling && /^\s*[→=]/.test(x.nextSibling.data || ''))) x = x.nextSibling;
      if (!x || x.nodeName !== 'BR') return;
      br = x; br.nextSibling.data = br.nextSibling.data.replace(/^\s*[→=]\s*/, '');
      while (a.firstChild !== br) a.removeChild(a.firstChild);
      a.removeChild(br); n++;
    });
    if (n) N.short++;
    return n;
  }

  /* ── 정답과 해설: 띠(.tank)의 문항들을 쪽마다 두 단에 나눠 담는다. 구역 이름은 다음 문항과 떨어지지 않는다 ── */
  function answers() {
    all('.tank').forEach(function (tank) {
      var u = tank.closest('.unit'), boxes = all('.as', u), max = +tank.getAttribute('data-pages') * 2, H = boxes[0].clientHeight, el = all(':scope>*', tank);
      var h, cols, q, lo, hi, mid, done = false;
      function measure() { h = el.map(function (e) { return rect(e).height; }); }
      function fill(lim) {
        var used = 0, i, need;
        cols = [[]];
        for (i = 0; i < el.length; i++) {
          need = h[i] + (el[i].classList.contains('ag') ? h[i + 1] : 0);
          if (used && used + need > lim) { cols.push([]); used = 0; }
          cols[cols.length - 1].push(el[i]); used += h[i];
        }
        return cols.length <= max;
      }
      function fit(q, pad) {
        for (; pad >= 2.6 && !done; pad -= 0.2) {
          tank.style.setProperty('--q', q.toFixed(3)); tank.style.setProperty('--p', pad.toFixed(1) + 'pt');
          measure(); done = fill(H);
        }
      }
      fit(1, 6);
      if (!done && shorten(tank)) fit(1, 6);
      for (q = 0.985; q > 0.86 && !done; q -= 0.015) fit(q, 2.6);
      spacing(tank); measure();
      if (!fill(H)) bad(boxes[0], '정답이 ' + max / 2 + '쪽에 들어가지 않음 ' + tank.getAttribute('data-key'), 1);
      else {                                           /* 단들의 길이를 고르게 */
        for (lo = H * 0.5, hi = H; hi - lo > 4;) { mid = (lo + hi) / 2; if (fill(mid)) hi = mid; else lo = mid; }
        fill(hi);
      }
      boxes.forEach(function (box, n) {
        box.style.setProperty('--q', tank.style.getPropertyValue('--q')); box.style.setProperty('--p', tank.style.getPropertyValue('--p'));
        [0, 1].forEach(function (c) {
          var d = doc.createElement('div'); d.className = 'ac';
          (cols[n * 2 + c] || []).forEach(function (e) { d.appendChild(e); });
          box.appendChild(d);
        });
        var no = all('.an', box);
        if (no.length) box.closest('.pg').querySelector('.hd u').textContent = no[0].textContent + '–' + no[no.length - 1].textContent;
      });
      tank.remove();
    });
  }

  /* ── 남은 문제: 줄이나 상자 밖으로 나간 것 ── */
  function report() {
    all('.pp .ln,.pp .op,.pp .k,.pp .ch,.aa,.ae,.tc-t,.tc p').forEach(function (e) {
      var d = e.scrollWidth - e.clientWidth;           /* 정답의 바탕색은 글보다 2px(1.5pt) 넓다 */
      if (d > (e.className === 'aa' ? 3 : 1.5)) bad(e, e.className, d);
    });
    all('.o').forEach(function (o) { var d = rect(o.lastChild).right - rect(o).right; if (d > 1) bad(o, '보기', d); });
    all('.hd,.ft,.sh').forEach(function (h) {
      var R = rect(h).right, kids = h.children, i;
      for (i = 0; i < kids.length; i++) if (rect(kids[i]).right > R + 1) { bad(h, '쪽 머리 · 꼬리', rect(kids[i]).right - R); break; }
    });
    all('.ap .ac').forEach(function (c) { var b = c.lastElementChild && rect(c.lastElementChild).bottom - rect(c.parentNode).bottom; if (b > 1) bad(c, '정답 단', b); });
    all('.tc').forEach(function (p) { var x = p.querySelector('.tc-x'), b = (rect(x).bottom - rect(p).top) * 0.75; if (b > 798) bad(x, '목차가 넘침', b - 798); });
    return { over: over, n: N };
  }

  function run() {
    try {
      var failed = [];
      if (doc.fonts && doc.fonts.forEach) doc.fonts.forEach(function (f) { if (f.status === 'error') failed.push(f.family + ' ' + f.weight); });
      if (failed.length) throw new Error('글꼴을 불러오지 못함: ' + failed.join(', '));
      heads(); contents(); blanks(); options(); sentences(); chips(); place(); starts(); answers();
      root.setAttribute('data-pdf-report', JSON.stringify(report()));
    } catch (e) { root.setAttribute('data-pdf-error', String(e && e.stack || e)); }
    root.setAttribute('data-pdf-fit', '1');
  }
  /* 재기 전에 쓰는 글꼴을 모두 불러 둔다(처음에는 화면에 보이는 글자의 글꼴만 불러온다) */
  function fonts() {
    var L = [];
    ['400', '700'].forEach(function (w) { L.push(doc.fonts.load(w + ' 12pt PLora', 'Aa')); });
    ['400', '500', '600', '700'].forEach(function (w) { L.push(doc.fonts.load(w + ' 10pt PInter', 'Aa'), doc.fonts.load(w + ' 10pt PPret', '가')); });
    return Promise.all(L);
  }
  new Promise(function (ok) { if (doc.readyState === 'complete') ok(); else window.addEventListener('load', ok); })
    .then(fonts).then(function () { return doc.fonts.ready; }).then(run, run);
})();
