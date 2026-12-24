/* SODA Lehrwerk · 고른 과를 PDF 한 권으로 묶기 — PDF 교재(pdf/)와 레벨 테스트(저장소 test)가 함께 부릅니다.
   과별 PDF(grammatik-pdf/syntalab-L24.pdf · uebungen-U24.pdf)를 브라우저 안에서 이어 붙이고 앞에 표지 겸 차례를 넣습니다. 서버로 보내는 것은 없습니다.
     SodaBuch.data()                   과 목록(pdf/lektionen.json, tools/pdf_page.py 가 만듦) — Promise
     SodaBuch.sum(d, ['24','30'])      { n 쪽수(차례와 빈 쪽 포함), bytes }
     SodaBuch.make(['24','30'], o, f)  PDF 바이트 — Promise. o: { line 표지의 둘째 줄, name 이름 }, f(한 것, 모두) 진행
     SodaBuch.save(bytes, 이름)        내려받기를 시작하고 그 파일의 blob 주소를 돌려줌
     SodaBuch.url(['24','30'])         같은 과가 골라진 PDF 교재 화면의 주소(…/pdf/#buch=24.30)
     SodaBuch.inapp                    카카오톡 · 스레드 같은 앱 안에서 연 화면인지(내려받기가 막히는 앱이 있음)
   차례의 줄, PDF 책갈피, 과별 파일 안의 「↑ 차례」 같은 링크는 묶은 책 안에서도 그 자리로 갑니다. 쪽마다 아래 가운데에 책 전체의 쪽 번호를 찍습니다.
   연습(파일 정보의 다섯째 값이 1)은 종이 한 장 단위로 짜여 있어(정답은 마지막 장), 양면으로 인쇄할 때 앞뒤가 맞도록 홀수 쪽에서 시작합니다. 짝수 쪽 차례이면 그 앞에 빈 쪽을 하나 넣습니다. */
(function (W, D) {
  'use strict';
  if (W.SodaBuch) return;
  var me = D.currentScript && D.currentScript.src || '', HERE = me.replace(/buch\.js.*$/, ''), ROOT = HERE.replace(/pdf\/$/, '');
  var ua = navigator.userAgent || '', kakao = /KAKAOTALK/i.test(ua);
  var inapp = kakao || /NAVER\(inapp|Instagram|Barcelona|Threads|FBAN|FBAV|FB_IAB|Line\/|DaumApps/i.test(ua);
  var A4 = [595.28, 841.89], NAVY = '#384568', INK = '#1E1E1E', GREY = '#6A6A6A', FF = "'Pretendard Variable','Pretendard','Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',sans-serif";
  var FIRST = 13, NEXT = 21, STEP = 33;      /* 차례 첫 쪽 · 다음 쪽에 들어가는 줄 수, 줄 높이(pt) */
  var dataP = null, libP = null;

  function get(url, as) {
    return W.fetch(url, as === 'json' ? { cache: 'no-cache' } : undefined).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url); return as === 'json' ? r.json() : r.arrayBuffer(); });
  }
  function data() {
    if (!dataP) { dataP = get(HERE + 'lektionen.json', 'json'); dataP.catch(function () { dataP = null; }); }
    return dataP;
  }
  function lib() {
    if (W.PDFLib) return Promise.resolve(W.PDFLib);
    if (!libP) {
      libP = new Promise(function (ok, no) {
        var s = D.createElement('script');
        s.src = HERE + 'lib/pdf-lib.min.js'; s.async = true;
        s.onload = function () { if (W.PDFLib) ok(W.PDFLib); else no(new Error('pdf-lib')); };
        s.onerror = function () { libP = null; s.remove(); no(new Error('pdf-lib')); };
        D.head.appendChild(s);
      });
    }
    return libP;
  }
  function clean(list) { return list.map(function (n) { return ('0' + String(n).replace(/\D/g, '')).slice(-2); }).filter(function (n, i, a) { return a.indexOf(n) === i; }).sort(); }
  function tocPages(k) { return k <= FIRST ? 1 : 1 + Math.ceil((k - FIRST) / NEXT); }
  function gap(n, u) { return u[4] && n % 2 ? 1 : 0; }      /* 앞에 n쪽이 있을 때 연습 u 앞에 넣을 빈 쪽의 수 */
  function sum(d, list) {
    var n, b = 0;
    list = clean(list).filter(function (x) { return d.lek[x]; });
    n = tocPages(list.length);
    list.forEach(function (x) { var l = d.lek[x]; n += l.L[2]; n += gap(n, l.U) + l.U[2]; b += l.L[3] + l.U[3]; });
    return { n: list.length ? n : 0, bytes: b };
  }

  /* ── 표지 겸 차례(그림으로 그려 넣음: 한글 글꼴을 PDF에 따로 넣지 않으려고) ── */
  function fonts(text) {
    if (!D.fonts || !D.fonts.load) return Promise.resolve();
    if (!D.querySelector('link[href*="assets/pretendard.css"]')) {
      var l = D.createElement('link');
      l.rel = 'stylesheet'; l.href = ROOT + 'assets/pretendard.css';
      D.head.appendChild(l);
      var css = new Promise(function (ok) { l.onload = ok; l.onerror = ok; });
    }
    var late = new Promise(function (ok) { setTimeout(ok, 6000); });
    return Promise.race([late, Promise.resolve(css).then(function () {
      return Promise.all(['300', '400', '700', '800'].map(function (w) { return D.fonts.load(w + ' 20px "Pretendard Variable"', text); }));
    })]).catch(function () {});
  }
  function logo() {
    return new Promise(function (ok) {
      var i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = function () { ok(i); }; i.onerror = function () { ok(null); };
      i.src = ROOT + 'assets/logo.png';
    });
  }
  function sheet(rows, first, o, mark, last) {
    var K = 3, c = D.createElement('canvas'), x, y, X0 = 44, X1 = A4[0] - 44, CU = X1, CL = X1 - 52, hit = [];
    c.width = Math.round(A4[0] * K); c.height = Math.round(A4[1] * K);
    x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.scale(K, K); x.textBaseline = 'alphabetic';
    function t(s, px, py, w, size, col, al, sp) {
      x.font = w + ' ' + size + 'px ' + FF; x.fillStyle = col; x.textAlign = al || 'left';
      if ('letterSpacing' in x) x.letterSpacing = (sp || 0) + 'px';
      x.fillText(s, px, py);
    }
    function fit(s, w, size, max) {      /* 칸보다 길면 글자를 줄이고, 그래도 길면 끝을 자름 */
      x.font = w + ' ' + size + 'px ' + FF; if ('letterSpacing' in x) x.letterSpacing = '0px';
      while (x.measureText(s).width > max && size > 9) { size -= .25; x.font = w + ' ' + size + 'px ' + FF; }
      while (x.measureText(s).width > max && s.length > 4) s = s.slice(0, -2) + '…';
      return [s, size];
    }
    function line(yy, col, h) { x.fillStyle = col; x.fillRect(X0, yy, X1 - X0, h); }
    if (first) {
      if (mark) { var h = 34, w = mark.width / mark.height * h; x.drawImage(mark, X0, 46, w, h); }
      t('Sophia Deutsch Akademie', X0 + 46, 62, 700, 12.5, INK);
      t('소피아 독일어학원', X0 + 46, 76, 400, 9.5, GREY);
      t('SODA', X0 - 2, 162, 800, 45, NAVY, 'left', -1.6);
      t('SYNTALAB', X0 - 2, 206, 300, 45, INK, 'left', -1.6);
      t('내 문법책', X0, 240, 700, 14.5, NAVY);
      x.font = '700 14.5px ' + FF;
      var at = X0 + x.measureText('내 문법책').width + 12, sub = fit([o.name, o.line].filter(Boolean).join(' · '), 400, 13, X1 - at);
      t(sub[0], at, 240, 400, sub[1], GREY);
      y = 296;
    } else { t('SODA Syntalab', X0, 44, 700, 9.5, NAVY); t('내 문법책', X1, 44, 400, 9.5, GREY, 'right'); y = 92; }
    t('차례', X0, y, 700, 17, NAVY); t('Inhalt', X0 + 42, y, 400, 11, GREY);
    t('교재', CL, y, 400, 10, GREY, 'right'); t('연습', CU, y, 400, 10, GREY, 'right');
    line(y + 11, NAVY, 1.4);
    y += 12;
    rows.forEach(function (r, i) {
      var top = y + i * STEP, a = fit(r.ko, 700, 12.5, CL - 34 - (X0 + 34)), b = fit(r.de, 400, 9, CL - 34 - (X0 + 34));
      t(r.n, X0, top + 21, 700, 12.5, NAVY);
      t(a[0], X0 + 34, top + 16, 700, a[1], INK); t(b[0], X0 + 34, top + 27, 400, b[1], GREY);
      t(String(r.pL), CL, top + 21, 700, 12.5, INK, 'right'); t(String(r.pU), CU, top + 21, 700, 12.5, INK, 'right');
      if (i < rows.length - 1) line(top + STEP - .5, '#E3E3DF', .6);
      hit.push([X0, A4[1] - top - STEP, CL - 36, A4[1] - top, r.iL], [CL - 34, A4[1] - top - STEP, CL + 4, A4[1] - top, r.iL], [CU - 34, A4[1] - top - STEP, CU + 4, A4[1] - top, r.iU]);
    });
    if (last) {
      t('쪽 번호는 각 쪽 아래 가운데에 있습니다.', X0, A4[1] - 72, 400, 9, GREY);
      line(A4[1] - 62, '#CFCFCA', .8);
      t('INNOVATIVE LEARNING BEYOND THE TRADITIONAL', X0, A4[1] - 46, 400, 7, GREY, 'left', 1.2);
      t('sophiadeutschakademie.github.io/SODA-Lehrwerk', X1, A4[1] - 46, 400, 7.5, GREY, 'right');
    }
    return new Promise(function (ok, no) {
      c.toBlob(function (b) { if (b) new Response(b).arrayBuffer().then(function (u) { ok({ jpg: u, hit: hit }); }, no); else no(new Error('canvas')); }, 'image/jpeg', .93);
    });
  }

  /* ── 묶기 ── */
  function make(list, o, say) {
    var dead = false;      /* 하나라도 받지 못하면 나머지를 멈추고 진행도 더 알리지 않음 */
    o = o || {};
    function step(a, b) { if (!dead && say) say(a, b); }
    list = clean(list);
    return Promise.all([data(), lib(), logo()]).then(function (z) {
      var d = z[0], P = z[1], mark = z[2], N = P.PDFName, files = [], done = 0, all;
      list = list.filter(function (n) { return d.lek[n]; });
      if (!list.length) throw new Error('leer');
      list.forEach(function (n) { files.push(d.lek[n].L, d.lek[n].U); });
      all = files.length + 1;
      step(0, all);
      /* 네 개씩 받음 */
      var buf = new Array(files.length), at = 0;
      function worker() {
        if (dead || at >= files.length) return Promise.resolve();
        var i = at++;
        return get(ROOT + 'grammatik-pdf/' + files[i][0] + '?v=' + files[i][1]).then(function (b) { buf[i] = b; step(++done, all); return worker(); });
      }
      return Promise.all([worker(), worker(), worker(), worker()]).then(function () { return P.PDFDocument.create(); }).then(function (out) {
        var ctx = out.context, k = tocPages(list.length), pages = [], i;
        for (i = 0; i < k; i++) pages.push(out.addPage(A4));      /* 차례 자리. 뒤에서 그림을 얹음 */
        function add(b) {
          return P.PDFDocument.load(b, { updateMetadata: false }).then(function (src) {
            var sp = src.getPages(), idx = {}, from = pages.length;
            sp.forEach(function (p, j) { idx[p.ref.toString()] = j; });
            return out.copyPages(src, src.getPageIndices()).then(function (cp) {
              cp.forEach(function (p) { out.addPage(p); pages.push(p); });
              /* 과 안의 링크(↑ 차례, 이 과의 차례): 옮긴 쪽을 가리키게 고침 */
              sp.forEach(function (p, j) {
                var a = p.node.Annots(), c = cp[j].node.Annots(), m, da, dc, to, old;
                if (!a || !c) return;
                for (m = 0; m < a.size(); m++) {
                  da = a.lookup(m).get(N.of('Dest')); dc = c.lookup(m).get(N.of('Dest'));
                  if (!da || !dc || !da.get || !dc.set) continue;
                  to = idx[String(da.get(0))];
                  if (to == null) continue;
                  old = dc.get(0); dc.set(0, cp[to].ref);
                  if (old instanceof P.PDFRef) ctx.delete(old);
                }
              });
              return from;
            });
          });
        }
        var rows = [], seq = Promise.resolve();
        list.forEach(function (n, j) {
          seq = seq.then(function () { return add(buf[2 * j]); }).then(function (f) { rows[j] = { n: n, ko: d.lek[n].ko, de: d.lek[n].de, iL: f, pL: f + 1 }; if (gap(pages.length, d.lek[n].U)) pages.push(out.addPage(A4)); return add(buf[2 * j + 1]); }).then(function (f) { rows[j].iU = f; rows[j].pU = f + 1; });
        });
        return seq.then(function () {
          return fonts('SODA SYNTALAB 내 문법책 차례 Inhalt 교재 연습 쪽 번호는 각 아래 가운데에 있습니다. INNOVATIVE LEARNING BEYOND THE TRADITIONAL sophiadeutschakademie.github.io 소피아 독일어학원 Sophia Deutsch Akademie 0123456789 ·' + (o.name || '') + (o.line || '') + rows.map(function (r) { return r.ko + r.de; }).join(''));
        }).then(function () {
          var parts = [rows.slice(0, FIRST)], q;
          for (q = FIRST; q < rows.length; q += NEXT) parts.push(rows.slice(q, q + NEXT));
          return Promise.all(parts.map(function (r, j) { return sheet(r, j === 0, o, mark, j === parts.length - 1); }));
        }).then(function (S) {
          return Promise.all(S.map(function (s, j) {
            return out.embedJpg(s.jpg).then(function (im) {
              pages[j].drawImage(im, { x: 0, y: 0, width: A4[0], height: A4[1] });
              pages[j].node.set(N.of('Annots'), ctx.obj(s.hit.map(function (h) {
                return ctx.register(ctx.obj({ Type: 'Annot', Subtype: 'Link', Rect: h.slice(0, 4), Border: [0, 0, 0], Dest: [pages[h[4]].ref, 'Fit'] }));
              })));
            });
          }));
        }).then(function () { return out.embedFont(P.StandardFonts.Helvetica); }).then(function (f) {
          var tot = pages.length, col = P.rgb(.42, .42, .42);
          pages.forEach(function (p, j) {
            if (j < k) return;
            var s = (j + 1) + ' / ' + tot, w = f.widthOfTextAtSize(s, 7.5);
            p.drawText(s, { x: (p.getWidth() - w) / 2, y: 24, size: 7.5, font: f, color: col });
          });
          outline(P, out, rows, pages);
          out.setTitle('SODA Syntalab 내 문법책' + (o.line ? ' · ' + o.line : ''), { showInWindowTitleBar: true });
          out.setAuthor('Sophia Deutsch Akademie'); out.setSubject('Lektion ' + list.join(', ')); out.setLanguage('ko');
          out.setCreator('SODA Lehrwerk'); out.setProducer('SODA Lehrwerk');
          return out.save();
        }).then(function (b) { step(all, all); return b; });
      });
    }).catch(function (e) { dead = true; throw e; });
  }
  /* 책갈피: 과 → 교재 · 연습 */
  function outline(P, out, rows, pages) {
    var c = out.context, T = function (s) { return P.PDFHexString.fromText(s); }, root = c.nextRef(), R = rows.map(function () { return c.nextRef(); });
    rows.forEach(function (r, i) {
      var a = c.nextRef(), b = c.nextRef(), o = { Title: T(r.n + ' ' + r.ko), Parent: root, Dest: [pages[r.iL].ref, 'Fit'], First: a, Last: b, Count: -2 };
      c.assign(a, c.obj({ Title: T('교재'), Parent: R[i], Dest: [pages[r.iL].ref, 'Fit'], Next: b }));
      c.assign(b, c.obj({ Title: T('연습'), Parent: R[i], Dest: [pages[r.iU].ref, 'Fit'], Prev: a }));
      if (i) o.Prev = R[i - 1];
      if (i < rows.length - 1) o.Next = R[i + 1];
      c.assign(R[i], c.obj(o));
    });
    c.assign(root, c.obj({ Type: 'Outlines', First: R[0], Last: R[R.length - 1], Count: R.length }));
    out.catalog.set(P.PDFName.of('Outlines'), root);
  }

  function save(bytes, name) {
    var u = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), a = D.createElement('a');
    a.href = u; a.download = name;
    D.body.appendChild(a); a.click(); a.remove();
    try { if (W.goatcounter && W.goatcounter.count) W.goatcounter.count({ path: 'pdf/buch', title: 'PDF · 내 문법책', event: true }); } catch (e) {}
    return u;
  }
  function url(list) { list = clean(list); return ROOT + 'pdf/#' + (list.length ? 'buch=' + list.join('.') : 'lektion'); }

  W.SodaBuch = { data: data, sum: sum, make: make, save: save, url: url, clean: clean, inapp: inapp, kakao: kakao, ios: /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), warm: function () { lib().catch(function () {}); } };
})(window, document);
