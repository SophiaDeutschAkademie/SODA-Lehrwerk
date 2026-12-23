/* SODA Lehrwerk · PDF 교재의 「필요한 과만 받기」 — 과를 골라 한 권으로 받는 화면. PDF를 묶는 일은 buch.js 가 합니다.
   고른 과는 주소에 남습니다(#buch=24.30). 레벨 테스트(저장소 test)와 다른 브라우저로 열기가 이 주소로 같은 과를 고른 채 엽니다.
   카카오톡 · 스레드 같은 앱 안에서는 받기 전에 다른 브라우저로 여는 법을 먼저 알려 줍니다. */
(function () {
  'use strict';
  var D = document, W = window, B = W.SodaBuch, box = D.getElementById('lektion'), bar = D.getElementById('bar');
  if (!B || !box || !bar) return;
  var ck = [].slice.call(box.querySelectorAll('input[type=checkbox]')), t = D.getElementById('bar-t'), go = D.getElementById('bar-go'), txt = go.querySelector('span'), zero = D.getElementById('bar-0'), open = D.getElementById('bar-o'), ask = D.getElementById('ask');
  var data = null, busy = false, blob = '', run = 0;

  function list() { return ck.filter(function (c) { return c.checked; }).map(function (c) { return c.value; }); }
  function name() { var d = new Date(), z = function (n) { return ('0' + n).slice(-2); }; return 'SODA 내 문법책 ' + d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + '.pdf'; }
  function drop() { if (blob) { URL.revokeObjectURL(blob); blob = ''; } open.hidden = true; }
  function count() {
    var L = list(), s = data && B.sum(data, L);
    return '<b>' + (L.length > 5 ? L.length + '개 과' : L.map(Number).join(', ') + '과') + '</b>' + (s ? ' · ' + s.n + '쪽' : '');   /* 몇 개 안 되면 과 번호를 적음 */
  }
  function paint() {
    var L = list();
    bar.hidden = !L.length;
    t.innerHTML = count();
    txt.textContent = 'PDF 한 권으로 받기'; go.disabled = false; go.style.removeProperty('--p'); zero.hidden = false;
    [].forEach.call(box.querySelectorAll('.pd-all'), function (b) {
      var c = [].slice.call(b.closest('section').querySelectorAll('input'));
      b.textContent = c.every(function (x) { return x.checked; }) ? '모두 빼기' : '모두 고르기';
    });
  }
  function address() {
    var L = list();
    try { history.replaceState(history.state, '', L.length ? '#buch=' + L.join('.') : location.pathname + location.search); } catch (e) {}
  }
  function changed() { run++; busy = false; drop(); address(); paint(); if (list().length) { load(); B.warm(); } }
  function load() { return B.data().then(function (d) { if (!data) { data = d; if (!busy) t.innerHTML = count(); } return d; }, function () {}); }

  function make() {
    var L = list(), me = ++run;
    if (!L.length || busy) return;
    busy = true; drop();
    go.disabled = true; txt.textContent = '만드는 중'; zero.hidden = true;
    B.make(L, { line: '고른 과 ' + L.length + '개' }, function (a, b) {
      if (me !== run) return;
      var p = Math.round(a / b * 100);
      go.style.setProperty('--p', p + '%'); txt.textContent = '만드는 중 ' + p + '%';
    }).then(function (bytes) {
      if (me !== run) return;
      busy = false;
      blob = B.save(bytes, name());
      paint();
      open.href = blob; open.hidden = false; zero.hidden = true;
      t.innerHTML = '<b>저장했습니다</b>';
      txt.textContent = '다시 받기';
    }).catch(function () {
      if (me !== run) return;
      busy = false; paint();
      t.textContent = '만들지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주세요.';
    });
  }
  function start() {
    if (!B.inapp || !ask || !ask.showModal) { make(); return; }
    var u = B.url(list()), k = D.getElementById('ask-k');
    k.hidden = !B.kakao; k.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(u);
    D.getElementById('ask-c').textContent = '주소 복사';
    D.getElementById('ask-c').className = B.kakao ? 'pd-v' : 'pd-dl';
    ask.showModal();
  }
  function copy(b) {
    var u = B.url(list()), ok = function () { b.textContent = '복사했습니다'; };
    function old() {
      var i = D.createElement('textarea'); i.value = u; i.style.cssText = 'position:fixed;opacity:0';
      ask.appendChild(i); i.select();
      try { if (D.execCommand('copy')) ok(); } catch (e) {}
      i.remove();
    }
    if (navigator.clipboard && W.isSecureContext) navigator.clipboard.writeText(u).then(ok, old); else old();
  }

  ck.forEach(function (c) { c.addEventListener('change', changed); });
  box.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.pd-all') : null, c, on;
    if (!b) return;
    c = [].slice.call(b.closest('section').querySelectorAll('input'));
    on = !c.every(function (x) { return x.checked; });
    c.forEach(function (x) { x.checked = on; });
    changed();
  });
  box.addEventListener('toggle', function () { if (box.open) load(); });
  zero.addEventListener('click', function () { ck.forEach(function (c) { c.checked = false; }); changed(); });
  go.addEventListener('click', start);
  if (ask) {
    D.getElementById('ask-c').addEventListener('click', function () { copy(this); });
    D.getElementById('ask-go').addEventListener('click', function () { ask.close(); make(); });
    D.getElementById('ask-x').addEventListener('click', function () { ask.close(); });
    ask.addEventListener('click', function (e) { if (e.target === ask) ask.close(); });
  }
  function show() { box.open = true; box.scrollIntoView({ block: 'start' }); }
  [].forEach.call(D.querySelectorAll('[data-pick]'), function (b) { b.addEventListener('click', function () { show(); box.querySelector('summary').focus({ preventScroll: true }); }); });

  /* 주소의 #buch=24.30 · #lektion */
  function hash() {
    var m = /^#buch=([\d.,]+)$/.exec(location.hash), L;
    if (m) {
      L = B.clean(m[1].split(/[.,]/).filter(Boolean));
      ck.forEach(function (c) { c.checked = L.indexOf(c.value) >= 0; });
      run++; busy = false; drop(); paint(); load(); B.warm(); show();
    } else if (location.hash === '#lektion') show();
  }
  W.addEventListener('hashchange', hash);
  paint(); hash();
})();
