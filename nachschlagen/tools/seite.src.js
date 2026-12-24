/* 찾아보기 페이지가 함께 쓰는 스크립트. 원본은 nachschlagen/tools/seite.src.js 이고, build.py 가 접속자 신호 코드를 붙여
   nachschlagen/seite.js 를 만듭니다. seite.js 를 직접 고치지 마세요.
   - 오른쪽 위의 다크 모드 · 목차 단추(다른 앱과 같은 자리 · 같은 모양 · 같은 저장 이름 soda-theme)
   - 문법 페이지의 문제: 선지를 누르면 맞고 틀림과 풀이를 보여 줌(기록은 남기지 않음) */
(function () {
  'use strict';
  var d = document, R = d.documentElement, KEY = 'soda-theme', me = d.currentScript, UP = (me && me.getAttribute('data-up')) || '../../';
  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var SUN = SVG + '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = SVG + '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  var HOME = SVG + '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>';

  function dark() { return R.getAttribute('data-theme') === 'dark'; }
  var b = d.createElement('button');
  b.type = 'button'; b.id = 'soda-theme-btn'; b.className = 'soda-theme-btn';
  function paint() {
    b.innerHTML = dark() ? SUN : MOON;
    b.setAttribute('aria-pressed', String(dark()));
    b.setAttribute('aria-label', '다크 모드 ' + (dark() ? '끄기' : '켜기'));
    b.title = '다크 모드 ' + (dark() ? '켜짐' : '꺼짐');
  }
  b.addEventListener('click', function () {
    var n = dark() ? 'light' : 'dark';
    R.setAttribute('data-theme', n); R.style.colorScheme = n;
    try { localStorage.setItem(KEY, n); } catch (e) {}
    paint();
  });
  paint();
  var a = d.createElement('a');
  a.id = 'soda-toc-btn'; a.className = 'soda-toc-btn'; a.href = UP + '#inhalt'; a.title = '홈 · 목차로';
  a.setAttribute('aria-label', '홈(목차)으로 돌아가기'); a.innerHTML = HOME;
  d.body.appendChild(a); d.body.appendChild(b);

  d.addEventListener('click', function (e) {
    var o = e.target.closest && e.target.closest('.qo'); if (!o) return;
    var it = o.closest('.qi'); if (!it) return;
    var all = it.querySelectorAll('.qo'), done = it.getAttribute('data-done'), i;
    if (done) {                                                    /* 푼 문제를 다시 누르면 처음으로 */
      for (i = 0; i < all.length; i++) all[i].className = 'qo';
      it.removeAttribute('data-done');
      var x = it.querySelector('.qe'); if (x) x.style.display = '';
      return;
    }
    it.setAttribute('data-done', '1');
    for (i = 0; i < all.length; i++) all[i].classList.add(all[i].getAttribute('data-c') === '1' ? 'right' : all[i] === o ? 'wrong' : 'dim');
    var q = it.querySelector('.qe'); if (q) q.style.display = 'block';
  });
})();
