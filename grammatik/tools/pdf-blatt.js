/* 문법 연습 「하루 한 장」: 인쇄하기 직전에 Chrome 안에서 폭과 높이를 맞춘다 (pdf-blatt.py 가 읽는다)

   1. 독일어 문장은 글자 크기를 바꾸지 않고 한 줄에 넣는다. 들어가지 않으면
      문장마다 나누기 → 빈칸 줄이기(손글씨 한 글자에 2.5mm 까지) → 글자 사이 좁히기(1.5% 까지) → 쉼표 뒤에서 한 번 나누기 차례로 한다.
   2. 보기는 네 칸 → 한 줄에 제 폭대로 → 두 줄 → 한 줄에 하나. 문장이 보기이면(.one) 언제나 한 줄에 하나.
   3. 앞면의 문항 줄은 한 쪽 안에서 높이가 같다. 자리가 더 드는 문항만 높고, 나머지가 남은 높이를 똑같이 나눈다.
   4. 뒷면의 남는 자리는 틀린 문장을 다시 쓰는 줄로 채운다.
   끝나면 <html> 에 data-pdf-report(넘친 곳과 맞춘 개수)와 data-pdf-fit="1" 을 적는다. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, PT = 96 / 72, MM = 96 / 25.4;
  var N = { bk: 0, ls: 0, cl: 0, sp: 0, tl: 0 }, OVER = [];
  function all(s, r) { return [].slice.call((r || doc).querySelectorAll(s)); }
  function tooWide(e) { return e.scrollWidth > e.clientWidth + .6; }
  function bad(e, tag, px, text) {
    var n = e.closest('.row,.a'), pg = e.closest('.pg');
    n = n && n.querySelector('.no,.ref');
    OVER.push({ key: pg.id.slice(1) + '쪽' + (n ? ' ' + parseInt(n.textContent, 10) + '번' : ''), tag: tag, over: Math.round(px * 10) / 10,
      text: (text == null ? e.textContent : text).replace(/\s+/g, ' ').trim().slice(0, 60) });
  }

  /* ── 1. 문장 ── */
  function setBlanks(ln, k) {
    all('.bk[data-w]', ln).forEach(function (b) {
      var w = +b.getAttribute('data-w'), n = +b.getAttribute('data-n') || 99, i = b.querySelector('i');
      b.style.width = Math.max(w * MM * k, Math.min(w, 2.5 * n + 1.5) * MM, i ? i.getBoundingClientRect().width + 3 * PT : 0) + 'px';
    });
  }
  function kind(ln) {
    ln.classList.toggle('t', !!ln.querySelector('.bk'));
    ln.classList.toggle('h', !!ln.querySelector('.bk i'));
  }
  /* 쉼표 뒤에서 나눈다. 쉼표가 없으면 접속사 앞, 정동사 앞(앞자리와 나머지가 갈리는 곳), 그래도 없으면 낱말 사이.
     두 조각이 다 들어가는 곳 가운데 앞 조각이 긴 곳을 고른다. 뒤 조각은 들여 쓴다. */
  var CUTS = [/[,;:]\s+/g, /\s+(?=(?:und|oder|aber|sondern)\s)/g,
    /\s+(?=(?:ist|sind|war|waren|wird|werden|wurde|wurden|hat|haben|hatte|hatten|kann|können|muss|müssen|soll|sollen)\s)/g, /\s+/g];
  function clause(ln) {
    var r = doc.createRange(), full = ln.scrollWidth, max = ln.clientWidth, best = null, t, tw, n, m, o, a, nx;
    for (t = 0; t < CUTS.length && !best; t++) {
      tw = doc.createTreeWalker(ln, 4, null, false);
      while ((n = tw.nextNode())) {
        if (n.parentNode.closest('.bk')) continue;
        CUTS[t].lastIndex = 0;
        while ((m = CUTS[t].exec(n.data))) {
          o = m.index + m[0].length;
          r.setStart(ln, 0); r.setEnd(n, o);
          a = r.getBoundingClientRect().width;
          if (a < 60 || a > max || full - a + 16 * PT > max || (t === 3 && full - a < .3 * full)) continue;
          if (!best || a > best.a) best = { n: n, o: o, a: a };
        }
      }
    }
    if (!best) return false;
    r.setStart(best.n, best.o); r.setEndAfter(ln.lastChild);
    nx = ln.cloneNode(false); nx.removeAttribute('data-mk'); nx.classList.add('c');
    nx.appendChild(r.extractContents());
    ln.parentNode.insertBefore(nx, ln.nextSibling);
    kind(ln); kind(nx);
    return true;
  }
  function fitLine(ln) {
    var sg = [].slice.call(ln.children), prev = ln, list = [ln], k = [.92, .85, .78, .7, .6], l = [-.006, -.011, -.015], i;
    setBlanks(ln, 1);
    if (!tooWide(ln)) return;
    if (sg.length > 1) {
      N.sp++;
      sg.slice(1).forEach(function (s) {
        var nx = ln.cloneNode(false);
        nx.removeAttribute('data-mk'); nx.appendChild(s);
        prev.parentNode.insertBefore(nx, prev.nextSibling); prev = nx; list.push(nx);
      });
      list.forEach(function (x) { kind(x); fitLine(x); });
      return;
    }
    for (i = 0; i < k.length; i++) { setBlanks(ln, k[i]); if (!tooWide(ln)) { N.bk++; return; } }
    for (i = 0; i < l.length; i++) { ln.style.letterSpacing = l[i] + 'em'; if (!tooWide(ln)) { N.ls++; return; } }
    ln.style.letterSpacing = ''; setBlanks(ln, 1);
    if (clause(ln)) N.cl++; else bad(ln, '문장', ln.scrollWidth - ln.clientWidth);
  }

  /* ── 2. 보기와 단어 조각 ── */
  function fitOptions(op) {
    var list = op.classList.contains('one') ? ['1'] : ['4', 'f', '2', '1'], i, os, sum;
    for (i = 0; i < list.length; i++) {
      op.setAttribute('data-c', list[i]);
      os = all('.o', op);
      if (list[i] === 'f') {
        sum = os.reduce(function (s, o) { return s + o.scrollWidth; }, 3 * 12 * PT);
        if (sum <= op.clientWidth) return;
      } else if (!os.some(tooWide)) return;
    }
    bad(op, '보기', op.scrollWidth - op.clientWidth);
  }
  function fitChips(c) {
    if (tooWide(c)) c.classList.add('s');
    if (tooWide(c)) c.classList.add('w');
  }

  /* ── 3. 문항 줄의 높이 ── */
  function rowHeights(box) {
    var pads = [6.5, 5.5, 4.5], rows = all('.row', box), H = box.clientHeight, p, need, sum, left, n, big, unit, i;
    for (p = 0; p < pads.length; p++) {
      need = rows.map(function (r) { return r.querySelector('.bd').offsetHeight + 2 * pads[p] * PT; });
      sum = need.reduce(function (s, h) { return s + h; }, 0);
      if (sum <= H + 1) break;
    }
    if (sum > H + 1) bad(box, '문항 줄의 높이', sum - H, '문항이 한 쪽에 다 들어가지 않습니다');
    left = H; n = rows.length; big = {}; unit = left / n;
    for (i = 0; i < rows.length; i++) {
      if (big[i] || need[i] <= unit + .1) continue;
      big[i] = need[i]; left -= need[i]; n--;
      if (!n) break;
      unit = left / n; i = -1;                        /* 한 줄이 커지면 나머지의 몫이 줄어드니 처음부터 다시 본다 */
    }
    rows.forEach(function (r, i) { r.style.height = (big[i] || unit) + 'px'; });
  }

  /* ── 4. 뒷면 ── */
  /* 해설의 마지막 줄에 짧은 낱말만 남으면 글자 사이를 2.4% 까지 좁혀 한 줄을 줄인다 */
  function tail(e) {
    var lh = parseFloat(getComputedStyle(e).lineHeight), n = Math.round(e.offsetHeight / lh), r, q, b, x = 0, i, l = [-.006, -.012, -.018, -.024];
    if (n < 2) return;
    r = doc.createRange(); r.selectNodeContents(e); q = e.getBoundingClientRect(); b = r.getClientRects();
    for (i = 0; i < b.length; i++) if (b[i].bottom > q.bottom - lh * .6) x = Math.max(x, b[i].right - q.left);
    if (x / q.width > .3) return;
    for (i = 0; i < l.length; i++) { e.style.letterSpacing = l[i] + 'em'; if (Math.round(e.offsetHeight / lh) < n) { N.tl++; return; } }
    e.style.letterSpacing = '';
  }
  function rewrite(as) {
    var rw = as.querySelector('.rw'), used = all('.a', as).reduce(function (s, a) { return s + a.offsetHeight; }, 0);
    var left = as.clientHeight - used - 26 * PT, n = Math.min(7, Math.floor(left / (30 * PT))), i, d;
    if (used > as.clientHeight + 1) bad(as, '정답과 해설의 높이', used - as.clientHeight, '정답과 해설이 한 쪽에 다 들어가지 않습니다');
    if (n < 1) { rw.style.display = 'none'; return; }
    for (i = 0; i < n; i++) { d = doc.createElement('div'); d.innerHTML = '<i></i>번<u></u>'; rw.appendChild(d); }
  }

  /* ── 남은 문제 찾기 ── */
  function look() {
    all('.pr,.cl,.rw div,.hd,.sh').forEach(function (e) { if (tooWide(e)) bad(e, e.className, e.scrollWidth - e.clientWidth); });
    all('.ln .bk i').forEach(function (i) {            /* 힌트가 문장 밖으로 나가거나 옆 힌트와 겹치지 않는지 */
      var a = i.getBoundingClientRect(), ln = i.closest('.ln'), l = ln.getBoundingClientRect(), all_ = all('.bk i', ln), nx = all_[all_.indexOf(i) + 1];
      if (a.left < l.left - 1 || a.right > l.right + 1) bad(i, '힌트', Math.max(l.left - a.left, a.right - l.right));
      if (nx && a.right > nx.getBoundingClientRect().left - 1) bad(i, '힌트 겹침', a.right - nx.getBoundingClientRect().left);
    });
    all('.pg.open,.pg.fp').forEach(function (p) {
      var last = all('section', p).pop().getBoundingClientRect(), f = p.querySelector('.ft'), end = f ? f.getBoundingClientRect().top : p.getBoundingClientRect().bottom - 28 * PT;
      if (last.bottom > end) bad(p, '쪽 높이', last.bottom - end, '내용이 쪽 아래로 넘칩니다');
    });
  }

  function run() {
    try {
      var failed = [];
      doc.fonts.forEach(function (f) { if (f.status === 'error') failed.push(f.family + ' ' + f.weight); });
      if (failed.length) throw new Error('글꼴을 불러오지 못함: ' + failed.join(', '));
      all('.front .ln,.check .ln').forEach(fitLine);
      all('.op').forEach(fitOptions);
      all('.ch').forEach(fitChips);
      all('.row .no').forEach(function (n) { n.style.lineHeight = getComputedStyle(n.nextElementSibling).lineHeight; });   /* 번호는 문항의 첫 줄에 맞춘다 */
      all('.rows').forEach(rowHeights);
      all('.ex,.al').forEach(tail);
      all('.as').forEach(rewrite);
      look();
      var ref = doc.querySelector('.ft a');
      root.setAttribute('data-pdf-report', JSON.stringify({ over: OVER, small: [], n: N, ref: ref ? ref.getBoundingClientRect().width : 0 }));
    } catch (e) {
      root.setAttribute('data-pdf-error', String(e && e.stack || e));
    }
    root.setAttribute('data-pdf-fit', '1');
  }
  new Promise(function (res) {
    if (doc.readyState === 'complete') res(); else window.addEventListener('load', function () { res(); });
  }).then(function () { return doc.fonts.ready; }).then(run, run);
})();
