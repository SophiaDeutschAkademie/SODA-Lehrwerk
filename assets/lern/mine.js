/* SODA Lehrwerk · SODA 캐기(광산) — README 「SODA 캐기」
   Lehrwerk 학습 앱에서 공부한 시간을 SODA 광석으로 셉니다. Vokalab 농장(vokalab/index.html 의 voka-farm-js)이 광석을 캐서 SODA 로 바꾸고,
   목차의 Mein Lernen 칸(assets/lern/toc.js)이 쌓인 광석을 알립니다. 이 파일은 읽기만 합니다(아무 값도 쓰지 않음).

   ■ 광석
     공부한 5분 칸마다 광석 1개. 5분 칸은 assets/lern/track.js 가 적는 soda-act:<YYYY-MM> 의 칸(화면을 보며 누르거나 쓰거나 넘긴 5분)입니다.
     같은 5분에 학습 앱을 여러 개 열었어도 1개. Vokalab 의 시간은 세지 않습니다(Vokalab 은 오늘의 목표와 단어 퀴즈로 SODA 를 줌).
     하루에 CAP 개까지 쌓이고, 그날을 포함해 DAYS 일 동안 캘 수 있습니다.
     그날 i번째(0부터) 광석의 값은 날짜와 순서로 정해집니다. 보통 SODA 2, 여섯 개 중 하나꼴로 큰 광석 SODA 5. 어느 기기에서 셈해도 같습니다.
   ■ 캔 기록
     농장 기록(voka-<레벨>-farm)의 cl['m' + 날 번호] = 그날 광석을 순서대로 캔 만큼의 SODA 합(앞에서부터 n개의 합).
     기기끼리 합칠 때는 큰 값(농장 merge 의 cl), 농장이 여럿이면 날마다 가장 큰 값 하나만 셉니다(농장 wallet 과 같음).
     그래서 두 기기에서 따로 캐도 같은 광석을 두 번 받지 않고, 덜 캔 쪽은 합친 뒤 남은 광석으로 다시 캡니다.
   ■ 날 번호: 이 기기의 날짜(년·월·일)를 UTC 자정으로 본 날 수. 농장의 dnum, track.js 의 날짜와 같은 날입니다.
   학습 포탈 · 회원 로그인 브라우저에서는 soda-act 를 /SODA-LERNPORTAL/sync.js 가 서버와 주고받으므로, 그 스크립트가 있는 페이지에서는
   SodaSync._get(지켜보지 않는 읽기)으로 읽습니다(core.js 와 같음). */
(function (W) {
  'use strict';
  if (W.SodaMine) return;
  var DAY = 86400000, MIN = 5, CAP = 24, DAYS = 7, SODA = 2, BIG = 5, BIG_P = 1 / 6, MAXN = 400;
  var SKIP = { vokalab: 1 };                                  /* 광석으로 세지 않는 자료 */
  var FARM_LV = { a12: 1, b1: 1, b2: 1, c1: 1 };              /* 농장이 있는 레벨(농장 코드의 FM) */
  /* 자료 이름(assets/lern/core.js 의 APPS 독일어 이름과 같게) */
  var NAMES = {
    syntalab: 'Syntalab', uebungen: 'Grammatikübungen', formen: 'Formentrainer', fehler: 'Fehlerklinik', satz: 'Satzwerkstatt',
    lese: 'Lesetraining', hoer: 'Hörtraining', diktat: 'Diktattraining', schreib: 'Schreibtraining', sprechtraining: 'Sprechtraining',
    aussprache: 'Aussprachetraining', sprechen: 'SODA Sprechen', nuance: 'Nuancentraining', woerter: 'Meine Wörter', praepositionen: 'Präpositionen', praefixe: 'Präfixe',
    ausdruecke: 'Ausdrücke', kinder: 'SODA Kinder', jugend: 'SODA Jugendliche', basis: 'SODA Basis', studium: 'SODA Studium',
    beruf: 'SODA Beruf', testdaf: 'TestDaF', dtz: 'DTZ', wdh: 'Wiederholung', lernmethoden: 'Lernmethoden'
  };

  var OLD = { vmp: 1, nvv: 1, redemittel: 1, kuerze: 1, business: 1 };   /* 2026.12.26에 표현 카드(ausdruecke)로 합친 카드 앱의 예전 id */

  /* ───────── 저장소(읽기만) ───────── */
  function rawGet(k) {
    try { var S = W.SodaSync; return S && typeof S._get === 'function' ? S._get(k) : W.localStorage.getItem(k); } catch (e) { return null; }
  }
  function jget(k) {
    var s = rawGet(k);
    if (!s) return null;
    try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (e) { return null; }
  }
  function keys() {
    var out = [], LS, n, i, k;
    try { LS = W.localStorage; n = LS.length; for (i = 0; i < n; i++) { k = LS.key(i); if (typeof k === 'string') out.push(k); } } catch (e) {}
    return out;
  }

  /* ───────── 날짜 ───────── */
  function dnum(t) { var d = new Date(+t || Date.now()); return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / DAY); }
  function ymd(d) { var x = new Date(d * DAY); return [x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()]; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  /* 오늘 · 어제 · 12월 18일(목) */
  function dayLabel(d, T) {
    if (d === T) return '오늘';
    if (d === T - 1) return '어제';
    var a = ymd(d);
    return a[1] + '월 ' + a[2] + '일(' + WD[new Date(d * DAY).getUTCDay()] + ')';
  }

  /* ───────── 광석 ───────── */
  /* 그날 공부한 5분 칸: 학습 앱(Vokalab 빼고)의 칸을 합친 수(같은 칸은 한 번)와 자료마다 칸 수 */
  function slotsOf(d, memo) {
    var a = ymd(d), mk = 'soda-act:' + a[0] + '-' + two(a[1]), o;
    if (memo && Object.prototype.hasOwnProperty.call(memo, mk)) o = memo[mk];
    else { o = jget(mk); if (memo) memo[mk] = o; }
    var day = o && o.d && typeof o.d === 'object' ? o.d[two(a[2])] : null, seen = {}, n = 0, apps = {}, own = {};
    if (!day || typeof day !== 'object' || Array.isArray(day)) return { n: 0, apps: apps };
    Object.keys(day).forEach(function (id) {
      var v = day[id], c = 0, k = OLD[id] ? 'ausdruecke' : id, mine = own[k] || (own[k] = {});
      if (SKIP[id] || !Array.isArray(v)) return;
      v.forEach(function (s) {
        s = Number(s);
        if (!(s >= 0 && s < 288) || s !== Math.floor(s) || mine[s]) return;
        mine[s] = 1; c++;
        if (!seen[s]) { seen[s] = 1; n++; }
      });
      if (c) apps[k] = (apps[k] || 0) + c;
    });
    return { n: n, apps: apps };
  }
  /* 날짜와 순서로 정해지는 0 이상 1 미만의 수(어느 기기에서나 같음) */
  function mix(d, i) {
    var h = Math.imul((d | 0) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(((i | 0) + 0x632BE5AB) | 0, 0xC2B2AE35);
    h ^= h >>> 16; h = Math.imul(h, 0x7FEB352D); h ^= h >>> 15; h = Math.imul(h, 0x846CA68B); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function isBig(d, i) { return mix(d, i) < BIG_P; }
  function val(d, i) { return isBig(d, i) ? BIG : SODA; }
  /* 그날 앞에서부터 n개를 캤을 때의 SODA 합 */
  function sum(d, n) { var s = 0; for (var i = 0; i < n && i < MAXN; i++) s += val(d, i); return s; }
  /* 캔 기록(SODA 합) → 캔 광석 수 */
  function minedOf(d, c) {
    c = Number(c) || 0;
    var n = 0, acc = 0, y;
    while (n < MAXN) { y = val(d, n); if (acc + y > c) break; acc += y; n++; }
    return n;
  }

  /* ───────── 농장 기록(읽기만) ───────── */
  function farms() {
    var out = [];
    keys().forEach(function (k) {
      if (!/^voka-[a-z0-9]+-farm$/.test(k)) return;
      var F = jget(k);
      if (!F || F.v !== 1 || !FARM_LV[F.lv] || !F.cl || typeof F.cl !== 'object' || Array.isArray(F.cl)) return;
      out.push(F);
    });
    return out;
  }
  function isOff(F) { return Array.isArray(F.off) && +F.off[0] === 1; }
  /* 날마다 캔 기록(모든 농장에서 가장 큰 값) */
  function claims(list) {
    var o = {};
    (list || farms()).forEach(function (F) {
      for (var k in F.cl) {
        if (k.charAt(0) !== 'm' || !/^m\d+$/.test(k)) continue;
        var d = +k.slice(1), v = Number(F.cl[k]) || 0;
        if (v > (o[d] || 0)) o[d] = v;
      }
    });
    return o;
  }

  /* ───────── 지금 상태 ─────────
     days: 캘 수 있는 날(오래된 날부터) { d, label, min(공부한 분), raw(5분 칸 수), ore(광석, 하루 CAP까지), mined(캔 수), got(받은 SODA), left, apps }
     list: 아직 캐지 않은 광석(캐는 차례: 오래된 날부터) { d, i, y(SODA), big }
     left · leftSoda: 남은 광석 수와 그 SODA 합. today: 오늘 칸. farm: 켜 둔 농장이 있는지 */
  function state(t) {
    t = +t || Date.now();
    var T = dnum(t), F = farms(), cl = claims(F), memo = {}, days = [], list = [], left = 0, leftSoda = 0, d, i;
    for (d = T - DAYS + 1; d <= T; d++) {
      var s = slotsOf(d, memo), ore = Math.min(CAP, s.n), got = +cl[d] || 0, n = minedOf(d, got), l = Math.max(0, ore - n);
      for (i = n; i < ore; i++) { var y = val(d, i); list.push({ d: d, i: i, y: y, big: y > SODA }); leftSoda += y; }
      left += l;
      days.push({ d: d, label: dayLabel(d, T), min: s.n * MIN, raw: s.n, ore: ore, mined: Math.min(n, ore), got: got, left: l, apps: s.apps });
    }
    return { T: T, days: days, list: list, left: left, leftSoda: leftSoda, today: days[days.length - 1],
      farm: F.some(function (x) { return !isOff(x); }), farms: F.length };
  }
  function name(id) { return NAMES[id] || id; }

  W.SodaMine = {
    MIN: MIN, CAP: CAP, DAYS: DAYS, SODA: SODA, BIG: BIG,
    dnum: dnum, dayLabel: dayLabel, slotsOf: slotsOf, val: val, isBig: isBig, sum: sum, minedOf: minedOf,
    farms: farms, claims: claims, state: state, name: name
  };
})(window);
