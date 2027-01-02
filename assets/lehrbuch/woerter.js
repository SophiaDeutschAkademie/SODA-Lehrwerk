/* SODA Lehrbuch · 낱말 복습 화면(<교재>/woerter/). 낱말은 <교재>/woerter.json 에서, 단계와 다시 볼 날은 그 교재의 기록 안 b 에서 읽습니다(wort.js).
   woerter.json: { 과: [[낱말, 뜻, 예문, 예문 뜻, 음성 이름(없으면 ''), 1(더 알아 둘 낱말)]] } */
(function () {
  'use strict';
  var d = document, body = d.body, SW = window.SodaWort, $ = function (s, r) { return (r || d).querySelector(s); }, esc = SW.esc;
  var KEY = body.getAttribute('data-store'), BX = SW.Box(KEY), AUD = body.getAttribute('data-audio'), L = [], W = null, JE = 30;
  try { L = JSON.parse($('#daten').textContent).l || []; } catch (e) { }
  d.documentElement.classList.add('js');
  var heute = $('#heute'), los = $('[data-wb="los"]'), feld = $('.quiz-feld', heute), stufen = $('.wb-stufen'), X = {}, alle = [];

  /* 음성: 과마다 폴더가 달라서 「과/이름」으로 적는다 */
  var player = new Audio();
  function ton(a) { if (!a) return; try { player.pause(); player.src = AUD + a + '.mp3'; var p = player.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  d.addEventListener('click', function (e) { var b = e.target.closest('.ton[data-a]'); if (b) ton(b.getAttribute('data-a')); });

  function laden() {
    return fetch('../woerter.json?v=' + body.getAttribute('data-v')).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (o) {
      W = {};
      Object.keys(o).forEach(function (id) { W[id] = o[id].map(function (x) { var w = { d: x[0], k: x[1], e: x[2], f: x[3], a: x[4] ? id + '/' + x[4] : '', p: x[5] || 0, l: id }; X[id + '|' + w.d] = w; alle.push(w); return w; }); });
    });
  }
  function wann(n) { return n <= 1 ? '내일' : n + '일 뒤'; }
  function malen() {
    var s = BX.read(), t = SW.tag(), f = BX.faellig(s, t).filter(function (x) { return X[x[0] + '|' + x[1]]; }), da = 0, fest = 0, naechst = {}, nt = 0, ges = 0;
    L.forEach(function (x) {
      var n = 0; (W[x.id] || []).forEach(function (w) { var v = BX.val(s, x.id, w.d); if (!v) return; n++; if (v[0] >= SW.FEST) fest++; else if (v[1] > t) { naechst[v[1]] = (naechst[v[1]] || 0) + 1; if (!nt || v[1] < nt) nt = v[1]; } });
      da += n; ges += x.n;
      var k = $('.wb-k[data-id="' + x.id + '"]'); if (k) { $('b', k).textContent = n + ' / ' + x.n + (n >= x.n ? ' ✓' : ''); k.classList.toggle('ok', n >= x.n); }
    });
    $('.wb-n b').textContent = f.length;
    $('.wb-info').textContent = f.length ? '맞히면 다음에 볼 날이 3일, 7일, 21일, 60일 뒤로 멀어지고, 틀리면 내일 다시 나와요.' + (f.length > JE ? ' 한 번에 ' + JE + '개씩 해요.' : '')
      : da ? (nt ? '오늘 몫을 다 했어요. 다음 복습은 ' + wann(nt - t) + ' ' + naechst[nt] + '개예요.' : '복습할 낱말이 없어요. 아래에서 새 낱말을 확인해 보세요.') : '아직 확인한 낱말이 없어요. 과의 「단어 확인」이나 아래 목록에서 낱말을 확인하면 다음 날부터 여기에 나와요.';
    los.disabled = !f.length; los.hidden = !f.length;
    $('.wb-ges').textContent = '확인한 낱말 ' + da + ' / ' + ges + ' · 오래 기억한 낱말 ' + fest;
    Array.prototype.forEach.call(d.querySelectorAll('.wb-stufe'), function (x) { var c = x.getAttribute('data-c'), a = 0, n = 0; L.forEach(function (l) { if (l.c !== c) return; n += l.n; a += Math.min(l.n, (W[l.id] || []).filter(function (w) { return BX.val(s, l.id, w.d); }).length); }); $('summary b', x).textContent = a + ' / ' + n; });
    return f;
  }
  function start() {
    var f = malen().slice(0, JE); if (!f.length) return;
    heute.classList.add('laeuft'); los.hidden = true;
    SW.wiederholen({ box: BX, liste: f, pool: alle, feld: feld, ton: ton, such: function (id, w) { return X[id + '|' + w]; }, fertig: function (gut, ges) {
      heute.classList.remove('laeuft'); feld.hidden = true; feld.innerHTML = ''; var r = malen().length;
      $('.wb-info').insertAdjacentHTML('beforebegin', '<p class="qz-end" id="wb-e">' + ges + '개 가운데 ' + gut + '개를 한 번에 맞혔어요.</p>'); los.textContent = r ? '이어서 복습' : '복습 시작';
    } });
    var e = $('#wb-e'); if (e) e.parentNode.removeChild(e);
  }
  los.addEventListener('click', start);

  /* 과마다: 누르면 그 자리에서 낱말 묶음을 확인한다. 「빠르게 확인」은 낱말마다 뜻만 한 번 묻고, 맞힌 낱말은 21일 뒤에 나온다 */
  var C = []; L.forEach(function (x) { if (C.indexOf(x.c) < 0) C.push(x.c); });
  var auf = location.hash.slice(1);
  stufen.innerHTML = C.map(function (c, i) {
    var ls = L.filter(function (x) { return x.c === c; }), st = ls[0].id.split('/')[0], offen = auf ? auf === st : i === 0;
    return '<details class="wb-stufe" data-c="' + esc(c) + '" id="' + esc(st) + '"' + (offen ? ' open' : '') + '><summary><span lang="de">' + esc(c) + ' ' + esc(ls[0].s) + '</span><b></b></summary>' + ls.map(function (x) {
      return '<div class="wb-l"><button type="button" class="wb-k" data-id="' + x.id + '" aria-expanded="false"><span lang="de">' + x.nr + ' ' + esc(x.de) + '</span><small>' + esc(x.ko) + '</small><b></b></button><div class="wb-o" hidden></div></div>';
    }).join('') + '</details>';
  }).join('');
  stufen.addEventListener('click', function (e) {
    var k = e.target.closest('.wb-k'); if (k && W) { oeffnen(k); return; }
    var a = e.target.closest('[data-art]'); if (a) { var o = a.closest('.wb-o'); o._s = a.getAttribute('data-art') === 's'; fuellen(o, a.closest('.wb-l').querySelector('.wb-k').getAttribute('data-id')); }
  });
  function oeffnen(k) {
    var o = k.nextElementSibling, zu = o.hidden; k.setAttribute('aria-expanded', zu ? 'true' : 'false'); o.hidden = !zu; if (zu) fuellen(o, k.getAttribute('data-id')); else o.innerHTML = '';
  }
  function fuellen(o, id) {
    var x = L.filter(function (l) { return l.id === id; })[0];
    o.innerHTML = '<div class="wb-art" role="group" aria-label="확인하는 방법"><button type="button" class="chip" data-art="g" aria-pressed="' + (!o._s) + '">꼼꼼히 확인</button><button type="button" class="chip" data-art="s" aria-pressed="' + (!!o._s) + '">아는 낱말 빠르게 확인</button></div><div class="sets-feld"></div><div class="quiz-feld" hidden></div><a class="link" href="' + x.h + '">' + x.nr + '과로 가기</a>';
    SW.sets({ box: BX, id: id, words: W[id], feld: $('.quiz-feld', o), sets: $('.sets-feld', o), ton: ton, je: o._s ? 20 : 10, schnell: o._s, pool: alle, neu: function () { malen(); } });
  }
  laden().then(function () { malen(); var z = auf && d.getElementById(auf); if (z) z.scrollIntoView({ block: 'start' }); window.addEventListener('pageshow', function (e) { if (e.persisted) malen(); }); })
    .catch(function () { $('.wb-info').textContent = '낱말을 불러오지 못했어요. 인터넷 연결을 확인하고 화면을 새로 열어 주세요.'; });
})();
