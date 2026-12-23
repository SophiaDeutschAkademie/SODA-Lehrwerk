/* SODA Lehrwerk · PDF 교재의 「본문 보기」 창 — 표지나 「본문 보기」를 누르면 그 책의 몇 쪽을 크게 보여 줍니다(목록은 #pd-views).
   닫는 법: 닫기 단추, Esc, 그림 바깥 누르기, 휴대폰의 뒤로 가기. 아무 값도 저장하지 않습니다. */
(function () {
  'use strict';
  var D = document, W = window, pv = D.getElementById('pv'), box = D.getElementById('pv-s'), num = D.getElementById('pv-n'), V = {}, cur = null, from = null, pushed = false, tick = 0;
  try { V = JSON.parse(D.getElementById('pd-views').textContent); } catch (e) { return; }
  if (!pv || !pv.showModal) return;
  function img(x) {
    var i = new Image();
    i.width = 1000; i.height = 1414; i.alt = cur[0] + ' ' + x[1]; i.decoding = 'async';
    i.src = 'img/' + x[0] + '.webp?v=' + x[2];
    return i;
  }
  /* 가운데에 온 쪽의 번호 */
  function at() {
    var L = box.children, mid = box.scrollLeft + box.clientWidth / 2, k = 0, best = 1e9, i, d;
    for (i = 0; i < L.length; i++) { d = Math.abs(L[i].offsetLeft - box.offsetLeft + L[i].offsetWidth / 2 - mid); if (d < best) { best = d; k = i; } }
    return k;
  }
  function say() { tick = 0; if (!cur) return; var k = at(); num.textContent = cur[1][k][1] + ' (' + (k + 1) + ' / ' + cur[1].length + ')'; }
  function go(k) { var e = box.children[Math.max(0, Math.min(box.children.length - 1, k))]; if (e) e.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }
  function open(id, start) {
    cur = V[id];
    if (!cur) return;
    D.getElementById('pv-t').textContent = cur[0];
    box.textContent = '';
    cur[1].forEach(function (x) { box.appendChild(img(x)); });
    pv.showModal();
    D.documentElement.style.overflow = 'hidden';
    box.scrollLeft = 0;
    if (start) box.children[start].scrollIntoView({ inline: 'center', block: 'nearest' });
    box.focus();
    say();
    try { history.pushState({ pv: 1 }, ''); pushed = true; } catch (e) { pushed = false; }
  }
  pv.addEventListener('close', function () {
    D.documentElement.style.overflow = '';
    cur = null; box.textContent = '';
    if (pushed) { pushed = false; history.back(); }
    if (from) from.focus({ preventScroll: true });
  });
  W.addEventListener('popstate', function () { if (pv.open) { pushed = false; pv.close(); } });
  D.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-view]') : null;
    if (!b) return;
    from = b;
    open(b.getAttribute('data-view'), +b.getAttribute('data-k') || 0);   /* data-k: 누른 그림부터 */
  });
  D.getElementById('pv-x').addEventListener('click', function () { pv.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) pv.close(); });
  box.addEventListener('scroll', function () { if (!tick) tick = W.requestAnimationFrame(say); }, { passive: true });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(at() + (e.key === 'ArrowRight' ? 1 : -1)); }
  });
})();
