/* SODA Lehrbuch · 낱말 확인과 복습, 도달 확인. 청소년 교재(jugend/)와 성인 교재 세 권(basis/, studium/, beruf/)의 과 화면과 「낱말 복습」(<교재>/woerter/)이 함께 씁니다.
   기록은 그 교재의 저장 이름(soda-jugend-v1, soda-basis-v1 …) 안의 b 에 남습니다. 과 화면의 기록(l, o)은 건드리지 않습니다.
     b: { "a1-1/3": { "der Stift": "2.20455" } }   과 → 낱말 → "단계.다시 볼 날"
     단계 0–5: 다음에 볼 때까지 1 · 3 · 7 · 21 · 60 · 120일(GAP). 여섯 번 이어서 맞히면 6(익힘)이고 더 나오지 않습니다. 틀리면 0으로 돌아가 다음 날 다시 나옵니다.
     날은 1970-01-01부터 센 날 수(이 기기의 시각) */
(function (W) {
  'use strict';
  var d = document, GAP = [1, 3, 7, 21, 60, 120], FEST = GAP.length, JE = 10;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function tag() { var n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5); }

  /* ---------- 상자: 낱말마다의 단계와 다시 볼 날 ---------- */
  function Box(key) {
    var B = { key: key };
    B.read = function () {
      var o = null; try { o = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { }
      if (!o || typeof o !== 'object') o = { v: 1, o: {}, l: {} };
      if (!o.l || typeof o.l !== 'object') o.l = {};
      if (!o.b || typeof o.b !== 'object' || Array.isArray(o.b)) o.b = {};
      return o;
    };
    B.les = function (o, id) { var x = o.b[id]; return x && typeof x === 'object' ? x : {}; };
    B.val = function (o, id, w) { var s = B.les(o, id)[w]; if (typeof s !== 'string') return null; var p = s.split('.'); return [+p[0] || 0, +p[1] || 0]; };
    /* list: [[과, 낱말, 단계]] */
    B.put = function (list) {
      var o = B.read(), t = tag();
      list.forEach(function (x) { var l = o.b[x[0]]; if (!l || typeof l !== 'object') l = o.b[x[0]] = {}; l[x[1]] = x[2] + '.' + (x[2] >= FEST ? 0 : t + GAP[x[2]]); });
      try { localStorage.setItem(key, JSON.stringify(o)); return true; } catch (e) { return false; }
    };
    B.faellig = function (o, t) {
      var r = []; o = o || B.read(); t = t == null ? tag() : t;
      Object.keys(o.b).forEach(function (id) { var l = B.les(o, id); Object.keys(l).forEach(function (w) { var v = B.val(o, id, w); if (v && v[0] < FEST && v[1] <= t) r.push([id, w, v[0], v[1]]); }); });
      return r.sort(function (a, b) { return a[3] - b[3] || a[2] - b[2]; });
    };
    return B;
  }

  /* ---------- 문제 ---------- */
  function norm(s) { return String(s).toLowerCase().replace(/ß/g, 'ss').replace(/ae/g, 'ä').replace(/oe/g, 'ö').replace(/ue/g, 'ü').replace(/[^a-zäöü ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function ohne(s) { return String(s).replace(/^(der|die|das) /, ''); }
  /* 답으로 받는 꼴: 적힌 그대로. 「machen, hat gemacht」 는 machen 만 써도, 「mancher, manche, manches」 는 하나만 써도 맞다 */
  function formen(d) {
    var t = String(d).split(/,\s+/), F = [d], st = function (x) { return x.replace(/^(der|die|das)/, '').slice(0, 4).toLowerCase(); };
    if (t.length > 1) {
      if (/^(hat|ist|er|es|sie|du|der|dass|bitte)\b/.test(t[1])) F.push(t[0]);
      else if (t.every(function (x) { return st(x) === st(t[0]); })) F = F.concat(t);
    }
    return F;
  }
  function stimmt(w, v) {
    var b = norm(v);
    return !!b && formen(w.d).some(function (x) { var a = norm(x); return a === b || norm(ohne(x)) === b || a.replace(/^sich /, '') === b.replace(/^sich /, ''); });
  }
  /* 명사는 명사끼리, 그 밖의 말은 그 밖의 말끼리 보기로 낸다 */
  function art(w) { return /^(der|die|das) /.test(w.d) ? 1 : 0; }
  function falsche(w, pool, rev) {
    var k = {}, r = [];
    k[rev ? w.d : w.k] = 1;
    shuffle(pool.slice()).sort(function (a, b) { return (art(b) === art(w)) - (art(a) === art(w)); }).some(function (x) {
      var s = rev ? x.d : x.k; if (!x.d || !x.k || x.d === w.d || x.k === w.k || k[s]) return false; k[s] = 1; r.push(x); return r.length === 3;
    });
    return r;
  }
  /* c: { feld, liste: [{ d, k, a, e, f, m: 'k'(뜻 고르기) · 'd'(독일어 고르기) · 's'(쓰기) }], pool, ton(id), jede(w, 처음에 맞힘), fertig(맞힌 수, 전체) }
     틀린 낱말은 세 문제 뒤에 다시 나오고, 맞혀야 끝난다 */
  function lauf(c) {
    var q = c.liste.slice(), ges = q.length, weg = 0, gut = 0, feld = c.feld, lock = false, akt = null;
    feld.hidden = false;
    function weiter() {
      if (!q.length) { feld.onclick = feld.onsubmit = null; c.fertig(gut, ges); return; }
      akt = q.shift(); lock = false;
      var w = akt, rev = w.m !== 'k', h = '<p class="qz-n">' + Math.min(weg + 1, ges) + ' / ' + ges + (w._f ? ' · 다시' : '') + '</p><p class="qz-q' + (rev ? ' k' : '') + '"' + (rev ? '' : ' lang="de"') + '>'
        + (!rev && w.a && c.ton ? '<button type="button" class="ton" data-a="' + esc(w.a) + '" aria-label="듣기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button>' : '') + '<span>' + esc(rev ? w.k : w.d) + '</span></p>';
      if (w.m === 's') h += '<form class="qz-s"><input type="text" lang="de" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="독일어 낱말"><button type="submit" class="btn">확인</button></form><p class="klein">독일어로 쓰세요. 관사는 안 써도 돼요.</p><button type="button" class="chip" data-wq="weiss">모르겠어요</button>';
      else {
        var o = shuffle(falsche(w, c.pool, rev).concat([w]));
        h += '<div class="qz-o">' + o.map(function (x) { return '<button type="button" class="opt"' + (rev ? ' lang="de"' : '') + ' data-wr="' + (x === w ? 1 : 0) + '">' + esc(rev ? x.d : x.k) + '</button>'; }).join('') + '</div>';
      }
      feld.innerHTML = h;
      var i = $('.qz-s input', feld); if (i) { try { i.focus({ preventScroll: true }); } catch (e) { i.focus(); } }
      if (!rev && w.a && c.ton) c.ton(w.a);
    }
    function antwort(ok) {
      var w = akt; lock = true;
      if (!w._f) { if (ok) gut++; c.jede(w, ok); }
      if (ok) { weg++; setTimeout(weiter, w.m === 's' ? 800 : 600); return; }
      w._f = 1; q.splice(Math.min(3, q.length), 0, w);
      feld.insertAdjacentHTML('beforeend', '<div class="qz-l" role="status"><p><b lang="de">' + esc(w.d) + '</b> <span>' + esc(w.k) + '</span></p>' + (w.e ? '<p class="qz-e"><span lang="de">' + esc(w.e) + '</span><span class="ko">' + esc(w.f) + '</span></p>' : '') + '<button type="button" class="btn" data-wq="weiter">다음</button></div>');
      var b = $('[data-wq="weiter"]', feld); if (b) { try { b.focus({ preventScroll: true }); } catch (e) { } var r = b.getBoundingClientRect(); if (r.bottom > innerHeight - 90) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    }
    feld.onclick = function (e) {
      var b = e.target.closest('[data-wr],[data-wq]'); if (!b) return;
      if (b.getAttribute('data-wq') === 'weiter') { weiter(); return; }
      if (lock) return;
      if (b.getAttribute('data-wq') === 'weiss') { var s = $('.qz-s', feld); if (s) s.hidden = true; b.hidden = true; antwort(false); return; }
      var ok = b.getAttribute('data-wr') === '1'; b.classList.add(ok ? 'r' : 'f');
      if (!ok) { var x = $('[data-wr="1"]', feld); if (x) x.classList.add('r'); }
      antwort(ok);
    };
    feld.onsubmit = function (e) {
      e.preventDefault(); if (lock) return; var i = $('.qz-s input', feld), v = i.value.trim(); if (!v) { i.focus(); return; }
      var ok = stimmt(akt, v); i.disabled = true; $('.qz-s .btn', feld).hidden = true; var k = $('[data-wq="weiss"]', feld); if (k) k.hidden = true; i.classList.add(ok ? 'r' : 'f');
      if (ok && i.value !== akt.d) i.value = akt.d;
      antwort(ok);
    };
    weiter();
  }
  /* 복습할 때 묻는 방법: 처음에는 뜻, 다음에는 독일어 고르기, 네 번째부터는 쓰기 (문장이나 긴 표현은 쓰지 않고 고른다) */
  function frage(st, w) { return st < 1 ? 'k' : st < 3 || /[.?!…]$/.test(w.d) || w.d.split(' ').length > 3 ? 'd' : 's'; }
  function klon(w, m) { return { d: w.d, k: w.k, a: w.a, e: w.e, f: w.f, l: w.l, m: m }; }

  /* ---------- 단어 확인: 열 개씩 묶어 전부 ----------
     o: { box, id, words: [{ d, k, a, p(더 알아 둘 낱말) }], feld, sets, stand, ton, neu() } */
  function sets(o) {
    var W_ = o.words.filter(function (w) { return w.d && w.k; }), G = [], je = o.je || JE;
    [W_.filter(function (w) { return !w.p; }), W_.filter(function (w) { return w.p; })].forEach(function (L, g) { var n = Math.max(1, Math.round(L.length / je)); if (!L.length) return; for (var i = 0; i < n; i++) G.push({ g: g, von: Math.round(i * L.length / n), l: L.slice(Math.round(i * L.length / n), Math.round((i + 1) * L.length / n)) }); });
    function da(s, w) { return !!o.box.val(s, o.id, w.d); }
    function malen() {
      var s = o.box.read(), ges = 0, h = '', g0 = -1;
      G.forEach(function (x, i) {
        var n = x.l.filter(function (w) { return da(s, w); }).length, f = n === x.l.length; ges += n;
        if (x.g !== g0) { h += (g0 >= 0 ? '</div>' : '') + '<p class="sets-l">' + (x.g ? '더 알아 둘 낱말' : '이 과의 낱말') + '</p><div class="sets">'; g0 = x.g; }
        h += '<button type="button" class="chip set' + (f ? ' ok' : '') + '" data-ws="' + i + '" aria-label="낱말 ' + (x.von + 1) + '번부터 ' + (x.von + x.l.length) + '번까지' + (f ? ', 확인함' : '') + '">' + (x.von + 1) + '–' + (x.von + x.l.length) + (f ? ' ✓' : n ? ' <i>' + n + '</i>' : '') + '</button>';
      });
      o.sets.innerHTML = h + (g0 >= 0 ? '</div>' : '');
      if (o.stand) o.stand.textContent = ges + ' / ' + W_.length;
      if (o.neu) o.neu(ges, W_.length);
    }
    o.sets.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ws]'); if (!b) return; var i = +b.getAttribute('data-ws'), x = G[i], ok = {}, kurz = o.schnell;
      o.sets.hidden = true;
      var s = o.box.read(), L = shuffle(x.l.slice()).map(function (w) { return klon(w, kurz && !da(s, w) ? 'k' : 'k'); });
      if (!kurz) L = L.concat(shuffle(x.l.slice()).map(function (w) { return klon(w, 'd'); }));
      L.forEach(function (w) { ok[w.d] = true; });
      lauf({ feld: o.feld, liste: L, pool: W_.length > 7 ? W_ : o.pool || W_, ton: o.ton, jede: function (w, r) { if (!r) ok[w.d] = false; },
        fertig: function (gut, ges) {
          var s2 = o.box.read(); o.box.put(x.l.filter(function (w) { var v = o.box.val(s2, o.id, w.d); return !v || !ok[w.d]; }).map(function (w) { return [o.id, w.d, ok[w.d] ? (kurz ? 3 : 1) : 0]; }));
          var n = x.l.filter(function (w) { return ok[w.d]; }).length;
          o.feld.innerHTML = '<p class="qz-end">' + (n === x.l.length ? '낱말 ' + n + '개를 모두 맞혔어요.' : '낱말 ' + x.l.length + '개 가운데 ' + n + '개를 한 번에 맞혔어요. 틀린 낱말은 내일 복습에 나와요.') + '</p><div class="qz-b">' + (G[i + 1] ? '<button type="button" class="btn" data-wn="' + (i + 1) + '">다음 묶음</button>' : '') + '<button type="button" class="btn hell" data-wn="-1">묶음 고르기</button></div>';
          malen();
        } });
    });
    o.feld.addEventListener('click', function (e) { var b = e.target.closest('[data-wn]'); if (!b) return; var n = +b.getAttribute('data-wn'); o.feld.hidden = true; o.feld.innerHTML = ''; o.sets.hidden = false; if (n >= 0) { var c = $('[data-ws="' + n + '"]', o.sets); if (c) c.click(); } });
    malen(); return { malen: malen };
  }
  /* 복습 한 번: liste 는 [과, 낱말, 단계]. 낱말 정보는 such(과, 낱말) 이 준다 */
  function wiederholen(o) {
    var L = []; o.liste.forEach(function (x) { var w = o.such(x[0], x[1]); if (w) { var k = klon(w, frage(x[2], w)); k.l = x[0]; k.st = x[2]; L.push(k); } });
    if (!L.length) { o.fertig(0, 0); return; }
    lauf({ feld: o.feld, liste: L, pool: o.pool, ton: o.ton, jede: function (w, ok) { o.box.put([[w.l, w.d, ok ? Math.min(FEST, w.st + 1) : 0]]); }, fertig: o.fertig });
  }
  /* 과마다 확인한 낱말 수 */
  function zahl(o, B, id, namen) { var l = B.les(o, id), n = 0; if (namen) { namen.forEach(function (w) { if (typeof l[w] === 'string') n++; }); return n; } return Object.keys(l).length; }

  W.SodaWort = { Box: Box, tag: tag, sets: sets, lauf: lauf, wiederholen: wiederholen, zahl: zahl, GAP: GAP, FEST: FEST, esc: esc, shuffle: shuffle, stimmt: stimmt };
})(window);
