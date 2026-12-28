/* SODA Lehrwerk · Metricool 방문 통계 — 페이지를 열 때 한 번, 어느 페이지가 열렸는지 Metricool(app.metricool.com 의 「웹」)에 알립니다. README 「Metricool 방문 통계」
   쓰는 법    페이지에 <script id="soda-metricool" src="../assets/metricool.js" async></script> 한 줄(?v= 없이. python3 tools/metricool.py --write 가 넣음)
   보내는 것   페이지 주소와 들어온 경로(둘 다 ? 와 # 뒤는 뺌), 창 크기. 쿠키를 주고받지 않고, 이 기기에 아무것도 저장하지 않습니다.
   공식 태그를 그대로 쓰지 않는 까닭
             공식 태그(be.js)는 주소를 # 뒤까지 통째로 보냅니다. 그러면 검색 화면(suche/#q=낱말)에 넣은 낱말이 밖으로 나가고, 낱말마다 다른 페이지로 세어집니다.
             그리고 로그인하는 사이트에서 바깥 스크립트를 실행하게 됩니다. 그래서 공식 태그가 보내는 것과 같은 신호(c3po.jpg)를 여기서 직접 보냅니다.
   보내지 않는 때  실제 주소가 아닐 때(내 컴퓨터에서 열었을 때, 시험할 때), 자동화 브라우저일 때.
   끄려면     아래 HASH 를 빈 글자('')로 바꿉니다. 페이지의 태그는 그대로 두어도 됩니다. */
(function (W, D) {
  'use strict';
  var HASH = 'f2893b48909704dee2b10f36ea1636f5';     /* Metricool 브랜드 soda.sophiadeutsch 의 추적 코드 번호(공개되는 값) */
  var L = W.location;
  if (!HASH || L.hostname !== 'sophiadeutschakademie.github.io' || W.navigator.webdriver || !W.fetch) return;

  function send() {
    var q = 'hash=' + HASH +
      '&u=' + encodeURIComponent(L.origin + L.pathname.replace(/\/index\.html$/, '/')) +
      '&bw=' + W.innerWidth + '&bh=' + W.innerHeight;
    var from = (D.referrer || '').split(/[?#]/)[0];
    if (from) q += '&ref=' + encodeURIComponent(from);
    try {
      W.fetch('https://tracker.metricool.com/c3po.jpg?' + q, { mode: 'no-cors', credentials: 'omit', keepalive: true })
        .catch(function () {});
    } catch (e) {}
  }

  /* 브라우저가 미리 열어 둔 화면은 실제로 보일 때 셉니다 */
  if (D.prerendering) D.addEventListener('prerenderingchange', send, { once: true });
  else send();
})(window, document);
