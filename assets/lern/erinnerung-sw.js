/* SODA 복습 알림 — 기기에서 알림을 띄우는 서비스워커. assets/lern/erinnerung.js 가 알림을 켤 때 등록합니다.
   설명은 README 「복습 알림」, 보내는 쪽은 tools/counter-worker/push.js.

   - 이 파일이 맡는 범위(scope)는 assets/lern/ 뿐입니다. 그 아래에는 화면이 없으므로 어떤 페이지도 맡지 않고, 파일을 저장하거나 가로채지도 않습니다(fetch 없음).
     grammatik/sw.js · hoertraining/sw.js 와 겹치지 않게 하려고 일부러 여기에 둡니다. 저장소 맨 위로 옮기지 않습니다.
   - 알림을 받으면 반드시 하나를 띄웁니다. 띄우지 않으면 사파리는 알림 허락을 거두고, 크롬은 「백그라운드에서 업데이트됨」을 대신 띄웁니다. */
'use strict';
var ROOT = new URL('../../', self.location.href).href;
var API = 'https://soda-counter.windschlaf.workers.dev/push/';

self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('push', function (e) {
  if (e.notification) return;                 /* 사파리 18.4부터는 서버가 보낸 글을 브라우저가 직접 띄움(Declarative Web Push) */
  var n = {};
  try { n = (e.data ? e.data.json() : {}).notification || {}; } catch (x) { n = {}; }
  e.waitUntil(self.registration.showNotification(String(n.title || '오늘 복습할 것이 남아 있어요'), {
    body: String(n.body || ''), lang: 'ko', dir: 'ltr', tag: 'soda-erinnerung', icon: ROOT + 'assets/icons/icon-192.png', data: { url: here(n.navigate) }
  }));
});
/* 이 사이트 안의 주소만 엽니다 */
function here(u) { return typeof u === 'string' && u.lastIndexOf(ROOT, 0) === 0 ? u : ROOT; }

self.addEventListener('notificationclick', function (e) {
  var url = here(e.notification.data && e.notification.data.url);
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    /* 같은 화면이 이미 열려 있으면 그 창으로, 없으면 새로 엽니다 */
    for (var i = 0; i < list.length; i++) if (bare(list[i].url) === bare(url) && list[i].focus) return list[i].focus();
    return self.clients.openWindow(url);
  }));
});
/* ?alarm=1 은 알림을 눌러 들어온 수를 세는 표시(erinnerung.js 가 세고 주소에서 지움) */
function bare(u) { return String(u).replace(/\?alarm=1(?=#|$)/, ''); }

/* 브라우저가 알림 주소를 새로 만들었을 때: 서버에 새 주소를 알림 */
self.addEventListener('pushsubscriptionchange', function (e) {
  var old = e.oldSubscription;
  var get = e.newSubscription ? Promise.resolve(e.newSubscription)
    : old && old.options && old.options.applicationServerKey ? self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: old.options.applicationServerKey })
      : self.registration.pushManager.getSubscription();
  e.waitUntil(get.then(function (s) {
    if (!s || !old) return null;              /* 예전 주소를 모르면 다음에 화면을 열 때 erinnerung.js 가 고침 */
    return fetch(API + 'move', { method: 'POST', credentials: 'omit', body: JSON.stringify({ old: old.endpoint, sub: s.toJSON() }) });
  }).catch(function () {}));
});
