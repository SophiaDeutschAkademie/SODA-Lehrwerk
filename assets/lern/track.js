/* SODA Lehrwerk · 학습 시각 적기 — 학습 앱 페이지가 불러옵니다(<script id="soda-track" src="../assets/lern/track.js" async>).
   「나의 학습」(mein-lernen/)과 목차의 「이어서 하기」가 읽습니다. 화면에는 아무것도 그리지 않습니다.

   적는 것(이 브라우저의 localStorage, 학습 포탈 · 회원 로그인 브라우저에서는 sync.js 가 서버와 주고받음)
     soda-act:<YYYY-MM>  { v:1, d: { <날짜 DD>: { <자료 id>: [공부한 5분 칸 번호 0–287] } } }
     soda-act:last       { v:1, a: { <자료 id>: [마지막으로 본 시각, 주소(목차 기준), 그때의 제목] } }
   5분 칸은 화면이 보이고 최근 5분 안에 누르기 · 쓰기 · 넘기기가 있었을 때만 적습니다(페이지를 열어만 둔 시간은 세지 않음). 무엇을 풀었는지, 쓴 글은 적지 않습니다.
   자료 id 는 assets/lern/core.js 의 APPS 와 같습니다.

   sync.js 는 "이 페이지가 읽은 값"이 다른 기기에서 바뀌면 페이지를 새로 불러옵니다. 그래서 여기서는 SodaSync._get(지켜보지 않는 읽기)으로만 읽고,
   쓸 때마다 바로 앞에서 다시 읽어 합칩니다. */
(function (W, D) {
  'use strict';
  if (W.__sodaTrack) return;
  W.__sodaTrack = 1;
  try { if (W.top !== W) return; } catch (e) { return; }
  if (!/^https?:$/.test(location.protocol)) return;

  var IDS = { grammatik: 'syntalab', formentrainer: 'formen', fehlerklinik: 'fehler', satzwerkstatt: 'satz', lesetraining: 'lese', hoertraining: 'hoer',
    diktattraining: 'diktat', schreibtraining: 'schreib', sprechtraining: 'sprechtraining', aussprachetraining: 'aussprache', sprechen: 'sprechen', nuancentraining: 'nuance',
    vokalab: 'vokalab', 'meine-woerter': 'woerter', praepositionen: 'praepositionen', praefixe: 'praefixe',
    ausdruecke: 'ausdruecke', kinder: 'kinder', jugend: 'jugend', basis: 'basis', studium: 'studium', beruf: 'beruf',
    testdaf: 'testdaf', dtz: 'dtz', wiederholung: 'wdh', lernmethoden: 'lernmethoden' };
  var IDLE = 5 * 60000, TICK = 30000, MAX_LAST = 14, KEEP_MONTHS = 12;   /* 열두 달이 지난 달은 지움(회원 안내문의 보관 기간 1년과 같게) */

  /* 저장소 루트(…/SODA-Lehrwerk/): 이 파일의 주소에서 assets/lern/track.js 를 뺀 것 */
  var me = D.currentScript && D.currentScript.src || '', root = '';
  var cut = me.indexOf('assets/lern/track.js');
  if (cut < 0) return;
  try { root = new URL(me.slice(0, cut)).pathname; } catch (e) { return; }
  if (location.pathname.lastIndexOf(root, 0) !== 0) return;
  var rel = location.pathname.slice(root.length), folder = rel.split('/')[0];
  /* 표현 카드 · Vokalab으로 옮긴 예전 폴더: 홈 화면에 추가해 둔 옛 아이콘으로 열면 옛 주소 그대로 새 앱이 나옴(ausdruecke/tools/umzug.py) */
  if (/^(redemittel|kuerze-wuerze|business-deutsch)$/.test(folder)) { rel = 'ausdruecke/'; folder = 'ausdruecke'; }
  else if (/^(verben-mit-praepositionen|nomen-verb-verbindungen)$/.test(folder)) { rel = 'vokalab/'; folder = 'vokalab'; }
  if (!IDS[folder]) return;

  /* 눈치코치: 아직 선생님만 미리 봅니다. 학습 포탈 관리자 로그인일 때만 부릅니다(README 「눈치코치」) */
  try { var pt = JSON.parse(W.localStorage.getItem('soda-portal:session') || 'null'); if (pt && pt.t && pt.exp > Date.now()) { var nc = D.createElement('script'); nc.src = me.slice(0, cut) + 'assets/coach/load.js'; nc.async = true; D.head.appendChild(nc); } } catch (e) {}

  function appId() {
    if (folder === 'grammatik') return /^#\/(U|W|uebungen)/.test(location.hash) ? 'uebungen' : 'syntalab';
    return IDS[folder];
  }
  function get(k) {
    var s = null;
    try { s = W.SodaSync && typeof W.SodaSync._get === 'function' ? W.SodaSync._get(k) : W.localStorage.getItem(k); } catch (e) { return null; }
    if (!s) return null;
    try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (e2) { return null; }
  }
  function set(k, o) { try { W.localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} }
  function two(n) { return (n < 10 ? '0' : '') + n; }

  /* lastAct: 마지막으로 누르거나 쓰거나 넘긴 시각. 페이지를 열기만 한 것은 공부한 것으로 치지 않습니다(처음 손을 댄 뒤부터 칸을 적음) */
  var lastAct = 0, opened = Date.now(), lastSlot = '', lastPlace = '', placeTimer = 0;
  function touch() {
    var first = !lastAct;
    lastAct = Date.now();
    if (first) setTimeout(mark, Math.max(0, 4000 - (lastAct - opened)));
  }
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) { W.addEventListener(ev, touch, { capture: true, passive: true }); });
  W.addEventListener('scroll', touch, { capture: true, passive: true });

  /* 지금의 5분 칸을 적습니다(이미 적은 칸이면 아무것도 쓰지 않음) */
  function mark() {
    if (D.visibilityState === 'hidden' || !lastAct || Date.now() - lastAct > IDLE) return;
    var d = new Date(), id = appId(), slot = Math.floor((d.getHours() * 60 + d.getMinutes()) / 5);
    var mk = 'soda-act:' + d.getFullYear() + '-' + two(d.getMonth() + 1), dd = two(d.getDate()), tag = mk + '/' + dd + '/' + id + '/' + slot;
    if (tag === lastSlot) return;
    var o = get(mk) || {};
    if (!o.d || typeof o.d !== 'object' || Array.isArray(o.d)) o.d = {};
    var day = o.d[dd], a;
    if (!day || typeof day !== 'object' || Array.isArray(day)) day = o.d[dd] = {};
    a = Array.isArray(day[id]) ? day[id] : (day[id] = []);
    lastSlot = tag;
    if (a.indexOf(slot) >= 0) return;
    a.push(slot);
    a.sort(function (x, y) { return x - y; });
    o.v = 1;
    set(mk, o);
  }
  /* 마지막으로 본 곳. 같은 곳이면 다시 쓰지 않습니다 */
  function place() {
    placeTimer = 0;
    if (D.visibilityState === 'hidden') return;
    var id = appId(), url = rel + location.search + location.hash, title = String(D.title || '').slice(0, 160), tag = id + '\n' + url + '\n' + title;
    if (tag === lastPlace) return;
    lastPlace = tag;
    var o = get('soda-act:last') || {};
    if (!o.a || typeof o.a !== 'object' || Array.isArray(o.a)) o.a = {};
    o.a[id] = [Date.now(), url.slice(0, 240), title];
    var ks = Object.keys(o.a);
    if (ks.length > MAX_LAST) {
      ks.sort(function (x, y) { return (+(o.a[x] || [])[0] || 0) - (+(o.a[y] || [])[0] || 0); });
      ks.slice(0, ks.length - MAX_LAST).forEach(function (k) { delete o.a[k]; });
    }
    o.v = 1;
    set('soda-act:last', o);
  }
  function placeSoon(ms) { if (placeTimer) clearTimeout(placeTimer); placeTimer = setTimeout(place, ms); }
  /* 오래된 달 지우기(페이지를 열 때 한 번) */
  function prune() {
    try {
      var LS = W.localStorage, d = new Date(), lim = d.getFullYear() * 12 + d.getMonth() - KEEP_MONTHS, i, k, m, old = [];
      for (i = 0; i < LS.length; i++) { k = LS.key(i); m = /^soda-act:(\d{4})-(\d{2})$/.exec(k || ''); if (m && (+m[1]) * 12 + (+m[2]) - 1 < lim) old.push(k); }
      old.forEach(function (x) { LS.removeItem(x); });
    } catch (e) {}
  }

  /* 복습 알림을 켠 사람에게만: 남은 복습 수를 알림 서버에 보내는 파일을 부릅니다(assets/lern/erinnerung.js, README 「복습 알림」).
     주소의 ?alarm=1 은 알림을 눌러 들어온 표시이고, 그 파일이 세고 지웁니다 */
  setTimeout(function () {
    if (W.SodaErin || !(get('soda-erin:v1') || /[?&]alarm=1(&|$)/.test(location.search))) return;
    var s = D.createElement('script');
    s.src = me.slice(0, cut) + 'assets/lern/erinnerung.js';
    s.async = true;
    D.head.appendChild(s);
  }, 1500);

  /* 페이지를 연 직후 3초 동안 쓴 값은 sync.js 가 서버의 새 값에 양보하므로, 그 뒤에 처음 적습니다 */
  setTimeout(function () { prune(); place(); }, 4000);
  setInterval(mark, TICK);
  W.addEventListener('hashchange', function () { placeSoon(1500); });
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'visible') placeSoon(1500); });
  /* 제목만 바뀌는 화면 전환(주소는 그대로)도 따라갑니다 */
  setInterval(function () { if (!placeTimer && D.visibilityState !== 'hidden' && lastAct && Date.now() - lastAct < 60000) placeSoon(0); }, 60000);
})(window, document);
