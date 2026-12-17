/* SODA Lehrwerk · Mein Lernen 공통 화면 조각 — 상단, 네 화면을 오가는 줄, 알림. assets/lern/core.js 다음에 불러옵니다. */
(function (W) {
  'use strict';
  var L = W.SodaLern, D = W.document;
  if (!L || W.SodaLernUI) return;
  var S20 = 'viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    left: '<svg ' + S20 + '><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>',
    right: '<svg ' + S20 + '><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
    ok: '<svg ' + S20 + '><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg>',
    no: '<svg ' + S20 + '><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    redo: '<svg ' + S20 + '><path d="M15.5 8A6 6 0 1 0 16 12"/><path d="M16 4v4h-4"/></svg>',
    book: '<svg ' + S20 + '><path d="M3.5 4.5h4.5a2 2 0 0 1 2 2v9a1.5 1.5 0 0 0-1.5-1.5h-5zM16.5 4.5H12a2 2 0 0 0-2 2v9a1.5 1.5 0 0 1 1.5-1.5h5z"/></svg>',
    find: '<svg ' + S20 + '><circle cx="8.5" cy="8.5" r="5"/><path d="M12.3 12.3 16.5 16.5"/></svg>',
    chart: '<svg ' + S20 + '><path d="M4 16.5V9.5M10 16.5V4.5M16 16.5v-4"/></svg>',
    plus: '<svg ' + S20 + '><path d="M10 4.5v11M4.5 10h11"/></svg>',
    star: '<svg ' + S20 + '><path d="m10 3 2.1 4.4 4.9.6-3.6 3.4.9 4.8L10 13.9l-4.3 2.3.9-4.8L3 8l4.9-.6z"/></svg>',
    starOn: '<svg viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="m10 3 2.1 4.4 4.9.6-3.6 3.4.9 4.8L10 13.9l-4.3 2.3.9-4.8L3 8l4.9-.6z"/></svg>',
    play: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.5 4.2v11.6a.6.6 0 0 0 .9.5l9.2-5.8a.6.6 0 0 0 0-1L7.4 3.7a.6.6 0 0 0-.9.5z"/></svg>',
    trash: '<svg ' + S20 + '><path d="M4.5 6h11M8 6V4.5h4V6M6 6l.7 9.5h6.6L14 6"/></svg>',
    clock: '<svg ' + S20 + '><circle cx="10" cy="10" r="6.5"/><path d="M10 6.5V10l2.5 1.5"/></svg>',
    out: '<svg ' + S20 + '><path d="M8 4.5H5.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V12M11 4.5h4.5V9M15.5 4.5 9 11"/></svg>'
  };
  var NAV = [['wdh', 'wiederholung/', '오늘 복습', 'redo'], ['woerter', 'meine-woerter/', '내 단어', 'star'], ['lernen', 'mein-lernen/', '나의 학습', 'chart'], ['suche', 'suche/', '검색', 'find']];

  function top(brand, home) {
    return '<div class="top"><a class="top-brand" href="' + (home || '#/') + '"><img src="' + L.base + 'assets/logo.png" alt="">' +
      '<div><b>' + L.esc(brand) + '</b><span>Sophia Deutsch Akademie</span></div></a></div>';
  }
  /* cur: 지금 화면의 id. 오늘 복습 옆에는 오늘 복습할 수를 붙입니다 */
  function nav(cur) {
    var n = 0;
    try { n = L.q.due(L.q.load()).n; } catch (e) { n = 0; }
    return '<nav class="ml-nav" aria-label="Mein Lernen">' + NAV.map(function (x) {
      return '<a href="' + L.base + x[1] + '"' + (x[0] === cur ? ' aria-current="page"' : '') + '>' + ICON[x[3]] + x[2] +
        (x[0] === 'wdh' && n ? '<span class="n" aria-label="오늘 복습할 것 ' + n + '개">' + (n > 99 ? '99+' : n) + '</span>' : '') + '</a>';
    }).join('') + '</nav>';
  }
  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = D.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); }
    toastEl.textContent = msg;
    D.body.appendChild(toastEl);
    clearTimeout(toastT);
    toastT = setTimeout(function () { if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl); }, 2600);
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = D.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('load ' + src)); };
      D.head.appendChild(s);
    });
  }
  function fetchJSON(src) {
    return W.fetch(src, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  W.SodaLernUI = { ICON: ICON, top: top, nav: nav, toast: toast, loadScript: loadScript, fetchJSON: fetchJSON };
})(window);
