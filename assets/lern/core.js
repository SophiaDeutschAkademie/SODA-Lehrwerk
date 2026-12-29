/* SODA Lehrwerk · Mein Lernen 공통 — 오늘 복습(wiederholung/) · 내 단어(meine-woerter/) · 나의 학습(mein-lernen/) · 검색(suche/)과
   목차의 Mein Lernen 칸이 함께 씁니다. 화면은 그리지 않고, 기록을 읽고 복습 일정을 셉니다.

   ■ 다른 앱의 기록은 읽기만 합니다. 이 파일이 쓰는 값은 아래 네 가지뿐입니다.
     soda-wdh:v1      복습 일정   { v:1, q: { <열쇠>: [단계, 다음 복습 날, 틀린 시각, 덧붙임] }, s: { 살펴본 흔적 }, log: [{ t, n, s, sec }] }
     soda-woerter:v1  내 단어     { v:1, n: 다음 번호, w: { <번호>: { de, ko, ex, exko, src, ref, t } }, imp: { 가져온 표시 } }
     soda-lern:set    설정        { lv: 'A1' … 'C1' }
     (soda-act:* 는 assets/lern/track.js 가 씁니다)
     학습 포탈 · 회원으로 로그인한 브라우저에서는 /SODA-LERNPORTAL/sync.js 가 이 값들을 서버와 주고받습니다.
     그 스크립트가 "이 페이지가 읽은 값"이 다른 기기에서 바뀌면 페이지를 새로 불러오므로, 다른 앱의 기록은 SodaSync._get(지켜보지 않는 읽기)으로 읽습니다.
     쓸 때는 바로 앞에서 다시 읽어 그 칸만 고칩니다(다른 기기에서 받은 내용을 지우지 않게).

   ■ 복습 일정(Vokalab 관사 · 복수 훈련과 같음): 틀린 날 → 1일 뒤 → 3일 뒤 → 7일 뒤. 그날 처음 낸 답이 맞으면 다음 단계, 틀리면 다음 날부터 다시.
     세 번(1 · 3 · 7일 뒤) 모두 맞히면 익힘(단계 3). 단계 0–2 = 다음에 볼 복습 차례.
     열쇠: fk:<문장 번호> 오류 클리닉 · ft:<연습 id>|<칸> 변화 훈련 · sx:<연습 번호>:<문항 id> 문법 연습 · sw:<문항 id> 문장 강화 ·
           dk:<문장 id> 받아쓰기 · nu:<세트>:<단계>:<문제 번호> 뉘앙스 훈련 · ku:<과정-챕터>:<문항> 과정 과제 · mw:<번호> 내 단어 */
(function (W) {
  'use strict';
  if (W.SodaLern) return;
  var DAY = 86400000;
  var K = { wdh: 'soda-wdh:v1', mw: 'soda-woerter:v1', set: 'soda-lern:set', actLast: 'soda-act:last', actPre: 'soda-act:' };
  var GAP = [1, 3, 7], DONE = GAP.length;       /* 단계마다 다음 복습까지 날 수 */
  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];

  /* ───────── 저장소 ───────── */
  function rawGet(k) {
    try { var S = W.SodaSync; return S && typeof S._get === 'function' ? S._get(k) : W.localStorage.getItem(k); } catch (e) { return null; }
  }
  function jget(k) {
    var s = rawGet(k);
    if (!s) return null;
    try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (e) { return null; }
  }
  var writing = false;
  function jset(k, o) {
    var ok = true;
    writing = true;
    try { W.localStorage.setItem(k, JSON.stringify(o)); } catch (e) { ok = false; }
    writing = false;
    return ok;
  }
  function allKeys() {
    var out = [], LS, n, i, k;
    try { LS = W.localStorage; n = LS.length; for (i = 0; i < n; i++) { k = LS.key(i); if (typeof k === 'string') out.push(k); } } catch (e) {}
    return out;
  }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function num(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ───────── 날짜(이 기기의 시각) ───────── */
  function now() { return Date.now(); }
  function dnum(t) { t = num(t) || now(); return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY); }
  function today() { return dnum(now()); }
  function dayStart(d) { var x = new Date(d * DAY); return new Date(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()).getTime(); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function mmdd(d) { var x = new Date(d * DAY); return (x.getUTCMonth() + 1) + '월 ' + x.getUTCDate() + '일'; }
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function wday(d) { return WD[new Date(d * DAY).getUTCDay()]; }
  /* 오늘 · 어제 · n일 전 · m월 d일 */
  function ago(t) {
    if (!num(t)) return '';
    var d = today() - dnum(t);
    if (d <= 0) return '오늘';
    if (d === 1) return '어제';
    if (d < 7) return d + '일 전';
    return mmdd(dnum(t));
  }
  function inDays(d) { var n = d - today(); return n <= 0 ? '오늘' : n === 1 ? '내일' : n + '일 뒤'; }

  /* ───────── 학습 자료 ─────────
     id 는 tools/members-worker/worker.js 의 APP_LIST 와 같게 씁니다(학습 기록을 그 id 로 읽음). 기록이 없는 자료는 이 파일에서 정한 id.
     [id, 주소(목차 기준), 독일어 이름, 한국어 이름, 영역] */
  var AREAS = [['wo', '어휘', 'Wortschatz'], ['gr', '문법', 'Grammatik'], ['le', '읽기', 'Lesen'], ['ho', '듣기', 'Hören'],
    ['sc', '쓰기', 'Schreiben'], ['sp', '말하기', 'Sprechen'], ['lb', '교재', 'Lehrbuch'], ['mt', '모의고사', 'Modelltest'], ['rv', '복습', 'Wiederholung']];
  var SKILLS = ['wo', 'gr', 'le', 'ho', 'sc', 'sp'];   /* 「비어 있는 영역」을 볼 때 쓰는 여섯 영역 */
  var APPS = [
    ['syntalab', 'grammatik/', 'Syntalab', '문법 교재', 'gr'],
    ['uebungen', 'grammatik/#/uebungen', 'Grammatikübungen', '문법 연습', 'gr'],
    ['formen', 'formentrainer/', 'Formentrainer', '변화 훈련', 'gr'],
    ['fehler', 'fehlerklinik/', 'Fehlerklinik', '오류 클리닉', 'gr'],
    ['satz', 'satzwerkstatt/', 'Satzwerkstatt', '문장 강화', 'gr'],
    ['lese', 'lesetraining/', 'Lesetraining', '독해 훈련', 'le'],
    ['hoer', 'hoertraining/', 'Hörtraining', '듣기 훈련', 'ho'],
    ['diktat', 'diktattraining/', 'Diktattraining', '받아쓰기 훈련', 'ho'],
    ['schreib', 'schreibtraining/', 'Schreibtraining', '쓰기 훈련', 'sc'],
    ['sprechtraining', 'sprechtraining/', 'Sprechtraining', '말하기 훈련', 'sp'],
    ['aussprache', 'aussprachetraining/', 'Aussprachetraining', '발음 훈련', 'sp'],
    ['sprechen', 'sprechen/', 'SODA Sprechen', '말하기 실전 연습', 'sp'],
    ['nuance', 'nuancentraining/', 'Nuancentraining', '뉘앙스 훈련', 'wo'],
    ['vokalab', 'vokalab/', 'Vokalab', '독일어 단어장', 'wo'],
    ['woerter', 'meine-woerter/', 'Meine Wörter', '내 단어', 'wo'],
    ['praepositionen', 'praepositionen/', 'Präpositionen', '독일어 전치사의 모든 것', 'wo'],
    ['praefixe', 'praefixe/', 'Präfixe', '독일어 전철의 모든 것', 'wo'],
    ['ausdruecke', 'ausdruecke/', 'Ausdrücke', '표현 카드', 'wo'],
    ['kinder', 'kinder/', 'SODA Kinder', '어린이 독일어', 'lb'],
    ['jugend', 'jugend/', 'SODA Jugendliche', '청소년 독일어', 'lb'],
    ['basis', 'basis/', 'SODA Basis', '성인 독일어', 'lb'],
    ['studium', 'studium/', 'SODA Studium', '대학생 독일어', 'lb'],
    ['beruf', 'beruf/', 'SODA Beruf', '직장인 독일어', 'lb'],
    ['goethe', 'https://sophiadeutschakademie.github.io/SODA-Goethe/', 'Goethe-Zertifikat', 'Modelltest', 'mt'],
    ['telc', 'https://sophiadeutschakademie.github.io/SODA-TELC/', 'telc Deutsch', 'Modelltest', 'mt'],
    ['testdaf', 'testdaf/', 'TestDaF', 'Modelltest', 'mt'],
    ['dtz', 'dtz/', 'DTZ', 'Modelltest', 'mt'],
    ['wdh', 'wiederholung/', 'Wiederholung', '오늘 복습', 'rv'],
    ['lernmethoden', 'lernmethoden/', 'Lernmethoden', '독일어 공부법', ''],
    ['suche', 'suche/', 'Suche', '검색', ''],
    ['lernen', 'mein-lernen/', 'Mein Lernen', '나의 학습', '']
  ];
  var APP = {};
  APPS.forEach(function (a) { APP[a[0]] = { id: a[0], url: a[1], de: a[2], ko: a[3], area: a[4] }; });
  var AREA = {};
  AREAS.forEach(function (a) { AREA[a[0]] = { id: a[0], ko: a[1], de: a[2] }; });
  /* 2026.12.26에 표현 카드(ausdruecke/)로 합친 카드 앱 다섯 개. 학습 시각 칸과 마지막으로 본 곳에 예전 id 로 남아 있는 것을 새 자료로 읽음: 예전 id → [학습 시각을 합칠 자료, 새 주소].
     동사와 전치사(vmp) · 명사와 동사(nvv)는 2026.12.29에 표현 카드에서 Vokalab으로 옮겼으므로 마지막으로 본 곳은 Vokalab으로 넘김(카드로 공부한 시간은 표현 카드에 그대로) */
  var OLD = { vmp: ['ausdruecke', 'vokalab/#verben'], nvv: ['ausdruecke', 'vokalab/#nomen'], redemittel: ['ausdruecke', 'ausdruecke/#/redemittel'],
    kuerze: ['ausdruecke', 'ausdruecke/#/msg'], business: ['ausdruecke', 'ausdruecke/#/business'] };
  function idOf(id) { return OLD[id] ? OLD[id][0] : id; }

  /* ───────── 설정 · 레벨 ───────── */
  function settings() { return obj(jget(K.set)); }
  function setLevel(lv) {
    var s = settings();
    if (LEVELS.indexOf(lv) >= 0) s.lv = lv; else delete s.lv;
    jset(K.set, s);
  }
  /* 고른 레벨. 고르지 않았으면 기록에서 짐작(가장 최근에 공부한 Vokalab · 독해 · 듣기 레벨), 그것도 없으면 '' */
  function level() {
    var lv = settings().lv;
    if (LEVELS.indexOf(lv) >= 0) return lv;
    return guessLevel();
  }
  function guessLevel() {
    var best = '', bt = 0, m, log, i, x, t;
    var VL = { 'voka-all-': 'A2', 'voka-b1n-': 'B1', 'voka-b2n-': 'B2', 'voka-c1n-': 'C1', 'voka-ex-a12-': 'A2', 'voka-ex-b1-': 'B1', 'voka-ex-b2-': 'B2', 'voka-ex-c1-': 'C1',
      'voka-vpa-': 'A2', 'voka-vpb1-': 'B1', 'voka-vpb2-': 'B2', 'voka-vpc-': 'C1', 'voka-nva-': 'A2', 'voka-nvb1-': 'B1', 'voka-nvb2-': 'B2', 'voka-nvc-': 'C1' };   /* 둘째 줄: 결합 표현(동사와 전치사 · 명사와 동사) */
    var h = obj(jget('voka-heute'));
    if (h.id && num(h.t)) { m = /^(?:vp|nv)?(a12|all|a$|b1|b2|c1|c$)/.exec(String(h.id).toLowerCase()); if (m) { best = ({ a12: 'A2', all: 'A2', a: 'A2', b1: 'B1', b2: 'B2', c1: 'C1', c: 'C1' })[m[1]]; bt = num(h.t); } }
    log = arr(jget('soda-lese-log'));
    for (i = log.length - 1; i >= 0 && i >= log.length - 5; i--) {
      x = obj(log[i]); t = Date.parse(x.ts);
      if (isFinite(t) && t > bt && LEVELS.indexOf(String(x.level).toUpperCase()) >= 0) { bt = t; best = String(x.level).toUpperCase(); }
    }
    log = arr(jget('listening-loop-history-soda-hoertraining'));
    for (i = 0; i < log.length && i < 5; i++) {
      x = obj(log[i]); t = num(x.ts); m = /^([ABC][12])/.exec(String(x.level || x.sectionLabel || ''));
      if (m && t > bt) { bt = t; best = m[1]; }
    }
    if (!best) {
      allKeys().forEach(function (k) { var p = /^(voka-(?:ex-[a-z0-9]+|[a-z0-9]+)-)plan$/.exec(k); if (p && VL[p[1]] && (!best || LEVELS.indexOf(VL[p[1]]) > LEVELS.indexOf(best))) best = VL[p[1]]; });
    }
    return best;
  }

  /* ───────── 학습 기록 요약(rec-lib.js) ───────── */
  function rows() {
    var R = W.SodaRec, out = [];
    if (!R) return out;
    allKeys().forEach(function (k) {
      var a = R.appOf(k);
      if (!a || a === 'other') return;
      var v = rawGet(k);
      if (typeof v === 'string' && v) out.push({ k: k, v: v, t: 0, a: a });
    });
    return out;
  }
  /* track.js 가 적은 날짜별 학습 시각 → rec-lib 의 act 꼴 [[날, 자료, 저장 수, 처음, 마지막, 5분 칸 수]] */
  function actRows() {
    var out = [];
    allKeys().forEach(function (k) {
      var m = /^soda-act:(\d{4})-(\d{2})$/.exec(k);
      if (!m) return;
      var d = obj(obj(jget(k)).d);
      Object.keys(d).forEach(function (dd) {
        var day = Math.floor(Date.UTC(+m[1], +m[2] - 1, +dd) / DAY), raws = obj(d[dd]), apps = {};
        if (!isFinite(day)) return;
        Object.keys(raws).forEach(function (id) {   /* 합친 자료의 칸은 한데 모음(같은 5분 칸은 한 번) */
          var k = idOf(id), l = apps[k] || (apps[k] = []);
          arr(raws[id]).forEach(function (x) { if (l.indexOf(x) < 0) l.push(x); });
        });
        Object.keys(apps).forEach(function (id) {
          var s = apps[id];
          if (!s.length) return;
          var t0 = dayStart(day) + Math.min.apply(null, s) * 300000, t1 = dayStart(day) + (Math.max.apply(null, s) + 1) * 300000;
          out.push([day, id, s.length, t0, t1, s.length]);
        });
      });
    });
    return out;
  }
  function lastPlaces() {
    var a = obj(obj(jget(K.actLast)).a), out = [];
    Object.keys(a).forEach(function (id) {
      var x = arr(a[id]), o = OLD[id], u = o ? o[1] : String(x[1] || ''), m = /^ausdruecke\/[^#]*#\/(?:heute\/)?(verben|nomen)\b/.exec(u);   /* 표현 카드에 있던 두 묶음의 주소 */
      if (!num(x[0])) return;
      if (m) u = 'vokalab/#' + m[1];
      if (o || m) out.push({ id: u.split('/')[0], t: num(x[0]), url: u, title: '' });
      else if (APP[id]) out.push({ id: id, t: num(x[0]), url: String(x[1] || ''), title: String(x[2] || '') });
    });
    var had = {};
    return out.sort(function (p, q) { return q.t - p.t; }).filter(function (p) { if (had[p.id]) return false; had[p.id] = 1; return true; });
  }
  var sumCache = null;
  /* { apps, days, d30, m30, dAll, last } — rec-lib 의 summarize 결과에 자료 이름과 영역을 붙임 */
  function summary(fresh) {
    if (sumCache && !fresh && now() - sumCache.at < 5000) return sumCache.v;
    var R = W.SodaRec, names = {}, out;
    APPS.forEach(function (a) { names[a[0]] = [a[2], a[3]]; });
    if (!R) out = { apps: [], days: [], d30: 0, m30: 0, dAll: 0, last: 0 };
    else {
      try { out = R.summarize({ rows: rows(), act: actRows(), names: names, now: now() }); }
      catch (e) { out = { apps: [], days: [], d30: 0, m30: 0, dAll: 0, last: 0 }; }
    }
    out.apps.forEach(function (a) { var x = APP[a.id]; a.area = x ? x.area : ''; a.url = x ? x.url : ''; a.ko = x ? x.ko : a.sub; });
    sumCache = { at: now(), v: out };
    return out;
  }
  /* 최근 n일의 영역별 학습: { 영역: { days: 공부한 날 수, mins: 대략의 분, last: 마지막 날, apps: { 자료: 분 } } } */
  function areas(n, sum) {
    var S = sum || summary(), T = today(), out = {};
    AREAS.forEach(function (a) { out[a[0]] = { days: 0, mins: 0, last: 0, apps: {} }; });
    S.days.forEach(function (d) {
      if (d.day > T || d.day <= T - n) return;
      var seen = {};
      d.apps.forEach(function (x) {
        var ap = APP[x.id], ar = ap && ap.area;
        if (!ar || !out[ar]) return;
        out[ar].mins += x.mins;
        out[ar].apps[x.id] = (out[ar].apps[x.id] || 0) + x.mins;
        if (!seen[ar]) { seen[ar] = 1; out[ar].days++; }
        if (d.day > out[ar].last) out[ar].last = d.day;
      });
    });
    return out;
  }

  /* ───────── 복습 일정 ───────── */
  function qLoad() {
    var o = jget(K.wdh) || {};
    if (!o.q || typeof o.q !== 'object' || Array.isArray(o.q)) o.q = {};
    if (!o.s || typeof o.s !== 'object' || Array.isArray(o.s)) o.s = {};
    if (!Array.isArray(o.log)) o.log = [];
    o.v = 1;
    return o;
  }
  function qSave(o) { return jset(K.wdh, o); }
  function srcOf(key) { return String(key).slice(0, String(key).indexOf(':')); }
  /* 틀린 항목을 일정에 넣기(이미 아는 틀림이면 그대로). t: 틀린 시각(모르면 0), x: 덧붙임. 넣었으면 true */
  function qPut(o, key, t, x, dueDay) {
    var e = o.q[key];
    t = num(t);
    if (Array.isArray(e) && num(e[2]) >= t && t > 0) return false;
    var due = dueDay != null ? dueDay : dnum(t || now()) + GAP[0];
    o.q[key] = x === undefined ? [0, due, t] : [0, due, t, x];
    return true;
  }
  /* 다른 앱의 기록에서 새로 틀린 항목 찾기(인터넷 없이 되는 것만: 과정 과제 · 오류 클리닉 · 변화 훈련 · 문장 강화 · 받아쓰기 · 뉘앙스 훈련 · 내 단어).
     문법 연습은 문항 파일을 받아야 채점할 수 있어 오늘 복습 화면(wiederholung/app.js)이 따로 봅니다. 바뀐 항목 수를 돌려줍니다. */
  function scan(o) {
    var n = 0, S;
    /* 오류 클리닉: it { 문장 번호: [푼 횟수, 맞힌 횟수, 마지막 결과(2 = 맞힘), 마지막 시각] } */
    S = obj(obj(jget('soda-fehler:v1')).it);
    Object.keys(S).forEach(function (id) {
      var x = S[id];
      if (!Array.isArray(x) || !num(x[0]) || num(x[2]) === 2) return;
      if (qPut(o, 'fk:' + id, num(x[3]) || 1)) n++;
    });
    /* 변화 훈련: d { 연습: { cells: { 칸: [푼 수, 맞힌 수, 최근 틀림 0–3] } } }, log [{ t, d }] — 칸에는 시각이 없어 그 연습의 마지막 회차 시각을 씁니다 */
    S = obj(jget('soda-formen:v1'));
    var last = {};
    arr(S.log).forEach(function (l) { l = obj(l); if (l.d && num(l.t) > (last[l.d] || 0)) last[l.d] = num(l.t); });
    Object.keys(obj(S.d)).forEach(function (id) {
      var cells = obj(obj(S.d[id]).cells);
      Object.keys(cells).forEach(function (c) {
        var x = cells[c];
        if (!Array.isArray(x)) return;
        var wrong = num(x[0]) - num(x[1]), key = 'ft:' + id + '|' + c, e = o.q[key];
        if (!Array.isArray(e)) { if (!(num(x[2]) > 0)) return; }
        else if (wrong < num(e[3])) { e[3] = wrong; n++; return; }   /* 그 연습의 기록을 지운 경우: 수만 맞춰 둠 */
        else if (wrong === num(e[3])) return;
        var t = last[id] || 0;
        o.q[key] = [0, dnum(t || now()) + GAP[0], t, wrong];
        n++;
      });
    });
    /* 문장 강화: it { 문항 id: [푼 횟수, 맞힌 횟수, 마지막 결과(1 = 맞힘), 마지막 시각] } */
    S = obj(obj(jget('soda-satz:v1')).it);
    Object.keys(S).forEach(function (id) {
      var x = S[id];
      if (!Array.isArray(x) || !num(x[0]) || num(x[2]) === 1) return;
      if (qPut(o, 'sw:' + id, num(x[3]) || 1)) n++;
    });
    /* 받아쓰기: rev { 문장 id: { lv, ts } } — 1차에서 틀린 문장 */
    S = obj(obj(jget('soda-diktat-v1')).rev);
    Object.keys(S).forEach(function (id) { if (qPut(o, 'dk:' + id, num(obj(S[id]).ts) || 1)) n++; });
    /* 뉘앙스 훈련: soda-nuance:<세트> { <단계>: { w: [틀린 문제 번호], d: 푼 때 } } */
    allKeys().forEach(function (k) {
      if (k.lastIndexOf('soda-nuance:', 0) !== 0) return;
      var set = k.slice(12), R = obj(jget(k));
      Object.keys(R).forEach(function (lv) {
        var x = R[lv];
        if (lv === 'rev' || lv === 'sent' || !x || typeof x !== 'object' || !Array.isArray(x.w)) return;
        x.w.forEach(function (qi) { if (isFinite(qi) && qPut(o, 'nu:' + set + ':' + lv + ':' + (+qi), num(x.d) || 1)) n++; });
      });
    });
    /* 과정 과제(수강생 챕터의 Übungen): soda-kurs-w:<과정-챕터> { it: { <문항>: { …, w: 처음 푼 때 } } } — 처음에 틀린 문법 · 어휘 문항만 적혀 있음 */
    allKeys().forEach(function (k) {
      var m = /^soda-kurs-w:([abc][12]-\d\d)$/.exec(k);
      if (!m) return;
      var it = obj(obj(jget(k)).it);
      Object.keys(it).forEach(function (id) { if (/^[a-z]\d+$/.test(id) && qPut(o, 'ku:' + m[1] + ':' + id, num(obj(it[id]).w) || 1)) n++; });
    });
    /* 내 단어: 담은 날의 다음 날부터 */
    S = obj(obj(jget(K.mw)).w);
    Object.keys(S).forEach(function (id) {
      var key = 'mw:' + id;
      if (o.q[key]) return;
      o.q[key] = [0, dnum(num(obj(S[id]).t) || now()) + GAP[0], num(obj(S[id]).t)];
      n++;
    });
    /* 지운 단어 치우기. 익힌 항목은 남겨 둡니다(지우면 다른 앱에 남은 예전 틀림 기록 때문에 다시 들어옴) */
    Object.keys(o.q).forEach(function (key) {
      var e = o.q[key];
      if (!Array.isArray(e)) { delete o.q[key]; n++; return; }
      if (key.lastIndexOf('mw:', 0) === 0 && !S[key.slice(3)]) { delete o.q[key]; n++; }
    });
    return n;
  }
  /* 살펴보고 바뀌었으면 저장. 일정 값을 돌려줍니다 */
  function scanSave() {
    var o = qLoad();
    if (scan(o)) qSave(o);
    return o;
  }
  /* 오늘까지 복습할 항목: { n, by: { 종류: 수 }, list: [{ key, src, stage, due, t }] } (오래 기다린 것부터) */
  function due(o, day) {
    o = o || qLoad();
    var T = day == null ? today() : day, list = [], by = {};
    Object.keys(o.q).forEach(function (key) {
      var e = o.q[key];
      if (!Array.isArray(e) || num(e[0]) >= DONE || num(e[1]) > T) return;
      var s = srcOf(key);
      by[s] = (by[s] || 0) + 1;
      list.push({ key: key, src: s, stage: num(e[0]), due: num(e[1]), t: num(e[2]) });
    });
    list.sort(function (a, b) { return a.due - b.due || a.t - b.t || (a.key < b.key ? -1 : 1); });
    return { n: list.length, by: by, list: list };
  }
  /* 저장하지 않고 지금 기준으로 센 오늘 복습: 일정에 아직 넣지 않은 새 틀림까지 셉니다.
     목차 · 네 화면의 줄 · 나의 학습이 같은 수를 보여 주도록 모두 이 함수를 씁니다(문법 연습의 새 틀림은 오늘 복습 화면을 연 뒤부터 들어감) */
  function dueNow() { var o = qLoad(); scan(o); return due(o); }
  /* 앞으로 올 복습(내일부터 n일): [{ day, n }] */
  function upcoming(o, n) {
    o = o || qLoad();
    var T = today(), m = {}, out = [];
    Object.keys(o.q).forEach(function (key) {
      var e = o.q[key];
      if (!Array.isArray(e) || num(e[0]) >= DONE) return;
      var d = num(e[1]);
      if (d > T && d <= T + n) m[d] = (m[d] || 0) + 1;
    });
    Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).forEach(function (d) { out.push({ day: d, n: m[d] }); });
    return out;
  }
  function counts(o) {
    o = o || qLoad();
    var c = { wait: 0, done: 0, stage: [0, 0, 0] };
    Object.keys(o.q).forEach(function (key) {
      var e = o.q[key];
      if (!Array.isArray(e)) return;
      if (num(e[0]) >= DONE) c.done++; else { c.wait++; c.stage[Math.max(0, Math.min(2, num(e[0])))]++; }
    });
    return c;
  }
  /* 복습에서 답한 결과를 적습니다(그날 처음 낸 답만 부릅니다). 맞으면 다음 단계, 틀리면 내일부터 다시. 새 항목 값을 돌려줍니다 */
  function answer(key, ok) {
    var o = qLoad(), e = o.q[key], T = today();
    if (!Array.isArray(e)) return null;
    var st = Math.max(0, Math.min(DONE - 1, num(e[0])));
    if (ok) { st++; e[0] = st; e[1] = st >= DONE ? T : T + GAP[st]; }
    else { e[0] = 0; e[1] = T + GAP[0]; }
    o.q[key] = e;
    qSave(o);
    return e;
  }
  function drop(keys) {
    var o = qLoad(), n = 0;
    arr(keys).forEach(function (k) { if (o.q[k]) { delete o.q[k]; n++; } });
    if (n) qSave(o);
    return n;
  }
  function logSession(n, s, sec) {
    if (!n) return;
    var o = qLoad();
    o.log.push({ t: now(), n: n, s: s, sec: Math.round(sec) });
    if (o.log.length > 200) o.log = o.log.slice(-200);
    qSave(o);
  }

  /* ───────── 내 단어 ───────── */
  function mwLoad() {
    var o = jget(K.mw) || {};
    if (!o.w || typeof o.w !== 'object' || Array.isArray(o.w)) o.w = {};
    if (!o.imp || typeof o.imp !== 'object' || Array.isArray(o.imp)) o.imp = {};
    o.n = Math.max(1, Math.round(num(o.n)) || 1);
    o.v = 1;
    return o;
  }
  /* 견주는 꼴. 분리 표시(an|fangen)와 격 표시는 자료마다 달라 맞춤(+ Akk. = + A) */
  function mwNorm(s) { return String(s || '').toLowerCase().replace(/\|/g, '').replace(/\s+/g, ' ').trim().replace(/ \+ (akk|dat)\.?$/, function (m, c) { return ' + ' + c.charAt(0); }); }
  function mwFind(o, de) {
    var n = mwNorm(de), hit = null;
    if (!n) return null;
    Object.keys(o.w).forEach(function (id) { if (!hit && mwNorm(o.w[id].de) === n) hit = id; });
    return hit;
  }
  /* 단어 담기. w: { de, ko, ex, exko, src(자료 id), ref(어디서: 글 제목 등), url }. 이미 있으면 그 번호를 돌려주고 고치지 않습니다 */
  function mwAdd(w) {
    var de = String(obj(w).de || '').replace(/\s+/g, ' ').trim();
    if (!de) return null;
    var o = mwLoad(), id = mwFind(o, de);
    if (id) return { id: id, added: false };
    id = String(o.n); o.n++;
    var e = { de: de.slice(0, 200), ko: String(w.ko || '').trim().slice(0, 300), t: now() };
    ['ex', 'exko', 'src', 'ref', 'url'].forEach(function (k) { var v = String(w[k] || '').trim(); if (v) e[k] = v.slice(0, 400); });
    o.w[id] = e;
    jset(K.mw, o);
    return { id: id, added: true };
  }
  function mwHas(de) { return !!mwFind(mwLoad(), de); }
  function mwRemove(id) {
    var o = mwLoad();
    if (!o.w[id]) return false;
    delete o.w[id];
    jset(K.mw, o);
    drop(['mw:' + id]);
    return true;
  }
  function mwRemoveDe(de) { var o = mwLoad(), id = mwFind(o, de); return id ? mwRemove(id) : false; }
  function mwUpdate(id, patch) {
    var o = mwLoad(), e = o.w[id];
    if (!e) return false;
    ['de', 'ko', 'ex', 'exko'].forEach(function (k) { if (typeof patch[k] === 'string') { var v = patch[k].replace(/\s+/g, ' ').trim(); if (v || k !== 'de') e[k] = v; } });
    jset(K.mw, o);
    return true;
  }
  /* [{ id, de, ko, ex, exko, src, ref, url, t, stage, due }] 최근에 담은 것부터 */
  function mwList() {
    var o = mwLoad(), q = qLoad().q, out = [];
    Object.keys(o.w).forEach(function (id) {
      var w = obj(o.w[id]), e = arr(q['mw:' + id]);
      out.push({ id: id, de: w.de || '', ko: w.ko || '', ex: w.ex || '', exko: w.exko || '', src: w.src || '', ref: w.ref || '', url: w.url || '', t: num(w.t),
        stage: e.length ? num(e[0]) : 0, due: e.length ? num(e[1]) : dnum(num(w.t) || now()) + GAP[0] });
    });
    return out.sort(function (a, b) { return b.t - a.t || (+b.id) - (+a.id); });
  }
  function mwMark(tag) { var o = mwLoad(); o.imp[tag] = now(); jset(K.mw, o); }
  function mwMarked(tag) { return num(mwLoad().imp[tag]); }

  /* ───────── 이어서 하기 · 오늘 할 것(목차) ─────────
     rec-lib.js 없이 가볍게 셉니다(목차는 열 때마다 이 셈을 하므로 큰 기록을 다 풀지 않음). */
  /* 화면 제목(링크 이름, README 「링크 이름」)을 이어서 하기에 쓸 글로 다듬습니다. 앱 이름은 떼고 레벨은 남깁니다.
       「03 Beim Bäcker | SODA Lesetraining A2」 → 「03 Beim Bäcker · A2」,  레벨 목록 「독일어 독해 훈련 | SODA Lesetraining A2」 → 「A2」,  표지 → 빈 글
     2026.12.24 전에 적힌 제목(「어순 · SODA FEHLERKLINIK」, 「A2 · SODA LESETRAINING」)도 읽습니다 */
  function plainName(s) { return String(s || '').replace(/^독일어 /, '').replace(/ 교재$/, ''); }
  function cleanTitle(s, id) {
    s = String(s || '').replace(/\s+[—|]\s+Interactive$/i, '').replace(/\s+/g, ' ').trim();
    var m = /^(.*?) \| SODA [^|]*?(?: (MZ|[A-C][12](?:·[A-C][12])?))?$/.exec(s), a = APP[id];
    if (!m) return s.replace(/\s*[·|—–-]\s*(SODA|Sophia)\b[^·|]*$/i, '').trim();
    return [a && plainName(m[1]) === plainName(a.ko) ? '' : m[1], m[2]].filter(Boolean).join(' · ');
  }
  /* 마지막으로 공부한 자리: 학습 시각 칸(track.js)이 적은 주소가 가장 정확하고, 없으면 앱이 남긴 기록의 마지막 시각으로 그 앱(가능하면 그 자리)을 가리킵니다.
     [{ id, t, url(목차 기준), title }] 최근 것부터, 자료마다 하나 */
  function resume() {
    var by = {};
    function put(id, tm, url, title) {
      tm = num(tm);
      if (!APP[id] || !(tm > 0) || tm > now() + DAY) return;
      if (!by[id] || tm > by[id].t) by[id] = { id: id, t: tm, url: url || APP[id].url, title: cleanTitle(title, id) };
    }
    try {
      var o = obj(jget('sda-lehrwerk-grammatik-v1')), n = String(o.last || ''), r = obj(obj(o.ls)[n]);
      if (/^\d\d$/.test(n)) put('syntalab', r.t, 'grammatik/#/L' + n, 'Lektion ' + n);
      var log = arr(jget('soda-lese-log')), x = obj(log[log.length - 1]);
      if (x.ts) put('lese', Date.parse(x.ts), /^[A-Ca-c][12]$/.test(String(x.level)) && num(x.no) ? 'lesetraining/#/' + String(x.level).toLowerCase() + '/' + two(num(x.no)) : '', String(x.level || '').toUpperCase() + ' · ' + (x.title || ''));
      x = obj(arr(jget('listening-loop-history-soda-hoertraining'))[0]);
      put('hoer', x.ts, '', [x.sectionLabel, x.topic].filter(Boolean).join(' · '));
      log = arr(obj(jget('soda-fehler:v1')).log); x = obj(log[log.length - 1]);
      put('fehler', x.t, 'fehlerklinik/#/liste', '');
      log = arr(obj(jget('soda-satz:v1')).log); x = obj(log[log.length - 1]);
      put('satz', x.t, x.m === 'p' && /^[a-z0-9]+$/.test(String(x.k)) ? 'satzwerkstatt/#/s/' + x.k : 'satzwerkstatt/#/liste', '');
      log = arr(obj(jget('soda-formen:v1')).log); x = obj(log[log.length - 1]);
      put('formen', x.t, /^[a-z0-9]+$/.test(String(x.d)) ? 'formentrainer/#/d/' + x.d : '', '');
      log = arr(obj(jget('soda-diktat-v1')).hist); x = obj(log[log.length - 1]);
      put('diktat', x.ts, '', x.name || '');
      log = arr(obj(jget('soda-aussprache-v1')).log); x = obj(log[log.length - 1]);
      put('aussprache', x.t, /^([a-z]+|[abc][12]-\d+)$/.test(String(x.u)) ? 'aussprachetraining/#/' + x.u : '', /^[abc][12]-/.test(String(x.u)) ? x.u.slice(0, 2).toUpperCase() + ' 문단 읽기' : '');
      x = obj(jget('voka-heute'));
      put('vokalab', x.t, '', x.label ? x.label + (x.x ? ' 시험용' : '') : '');
    } catch (e) {}
    lastPlaces().forEach(function (p) { if (!by[p.id] || p.t >= by[p.id].t - 60000) by[p.id] = { id: p.id, t: p.t, url: p.url || APP[p.id].url, title: cleanTitle(p.title, p.id) }; });
    return Object.keys(by).map(function (k) { return by[k]; }).filter(function (p) { return ['wdh', 'woerter', 'lernen', 'suche', 'lernmethoden'].indexOf(p.id) < 0; })
      .sort(function (a, b) { return b.t - a.t; });
  }
  /* 학습 시각 칸만으로 본 영역별 분: { 영역: [지난 n일(오늘 빼고), 오늘] } */
  function areasLite(n) {
    var T = today(), out = {};
    AREAS.forEach(function (a) { out[a[0]] = [0, 0]; });
    actRows().forEach(function (x) {
      var ap = APP[x[1]], ar = ap && ap.area;
      if (!ar || !out[ar] || x[0] > T || x[0] < T - n) return;
      out[ar][x[0] === T ? 1 : 0] += num(x[5]) * 5;
    });
    return out;
  }
  /* 오늘 권하는 훈련 하나: 지난 2주 동안 가장 적게 한 영역(기록이 아직 없으면 날마다 돌아가며). 오늘 그 영역을 했으면 done */
  var PICK = [['le', 'lese'], ['ho', 'hoer'], ['gr', 'fehler'], ['sc', 'schreib'], ['sp', 'sprechtraining'], ['ho', 'diktat'], ['gr', 'formen'], ['sp', 'aussprache']];
  function pickTraining() {
    var A = areasLite(14), lv = level(), T = today(), any = false, i, best = -1, bm = Infinity;
    for (i = 0; i < PICK.length; i++) if (A[PICK[i][0]][0] > 0) any = true;
    if (!any) best = T % PICK.length;
    else {
      /* 같은 분이면 날마다 다른 것이 앞에 오게 T 에서부터 돌며 봄 */
      for (i = 0; i < PICK.length; i++) { var k = (T + i) % PICK.length, m = A[PICK[k][0]][0]; if (m < bm) { bm = m; best = k; } }
    }
    var p = PICK[best], ap = APP[p[1]], url = ap.url;
    if (p[1] === 'lese' && lv) url = 'lesetraining/#/' + lv.toLowerCase();
    return { area: p[0], id: p[1], url: url, lv: lv, done: A[p[0]][1] > 0, known: any };
  }

  /* ───────── Vokalab 쉬는 날(voka-rest) ─────────
     학생이 Vokalab 의 달력에서 고른 날입니다: { w: { 요일(0 월 … 6 일): 쉬기 시작한 날 }, d: { '2026-12-30': 1 쉬는 날 · 0 공부하는 날 } }.
     vokalab/index.html 의 voka-rest-js 와 같은 셈이므로 한쪽을 고치면 다른 쪽도 고칩니다.
     vokaOff(d) 그날이 쉬는 날인지, vokaGoal(h) 하루 목표(주차별 목표 g ÷ 7, 올림. 쉬는 날이 있는 주에도 같음. g 가 없는 예전 값이면 q) */
  function vokaOff(d) {
    var o = obj(jget('voka-rest')), t = new Date(d * DAY), k = t.toISOString().slice(0, 10), x = obj(o.d)[k], s = obj(o.w)[(t.getUTCDay() + 6) % 7];
    return x === 1 || (x !== 0 && typeof s === 'string' && s <= k);
  }
  function vokaGoal(h) { return num(h.g) ? Math.ceil(num(h.g) / 7) : num(h.q); }

  /* ───────── Vokalab 오늘(Vokalab 허브가 적어 둔 값: voka-heute). 쉬는 날이면 rest: true ───────── */
  function vokaToday() {
    var h = obj(jget('voka-heute')), T = today(), same, v;
    if (!h.id || !num(h.q)) return null;
    same = dnum(num(h.t)) === T;
    v = { id: h.id, label: String(h.label || ''), exam: !!h.x, quota: vokaGoal(h), n: same ? num(h.n) : 0, due: same ? num(h.r) : null, fresh: same, t: num(h.t) };
    if (vokaOff(T)) v.rest = true;
    return v;
  }

  /* ───────── 문장 강화의 다시 볼 문형 ─────────
     문장 강화(satzwerkstatt/)는 문형을 1 · 3 · 7일 뒤에 새 문장으로 다시 봅니다: soda-satz:v1 의 sch { 문형: [단계 0–3(3 = 익힘), 다시 볼 날, 시각] }.
     일정이 없는 예전 기록은 세 문장 이상 푼 문형이면 마지막으로 푼 다음 날부터(그 앱의 planOf 와 같은 셈).
     { due: 오늘까지 다시 볼 문형 수, next: 그다음으로 다시 볼 날(없으면 0) } */
  function satzDays() {   /* 문형마다 다시 볼 날 하나 */
    var S = obj(jget('soda-satz:v1')), sch = obj(S.sch), I = obj(S.it), by = {}, out = [];
    Object.keys(I).forEach(function (id) {
      var x = I[id], k = id.slice(id.indexOf('.') + 1), b;
      if (!Array.isArray(x) || !k) return;
      b = by[k] || (by[k] = [0, 0]); b[0]++; b[1] = Math.max(b[1], num(x[3]));
    });
    Object.keys(by).forEach(function (k) {
      var p = sch[k];
      if (Array.isArray(p) && p.length >= 2) { if (num(p[0]) < 3) out.push(num(p[1])); }
      else if (by[k][0] >= 3) out.push(dnum(by[k][1]) + GAP[0]);
    });
    return out;
  }
  function tally(days) {
    var T = today(), n = 0, next = 0;
    days.forEach(function (d) { if (d <= T) n++; else if (!next || d < next) next = d; });
    return { due: n, next: next };
  }
  function satzDue() { return tally(satzDays()); }

  /* ───────── 표현 카드의 오늘 복습 ─────────
     표현 카드(ausdruecke/)의 묶음마다 { 카드: { b: 상자, due: 다음 복습 날 } }. 저장 이름은 ausdruecke/assets/engine.js 의 DECKS 와 같게 둡니다.
     { due: 오늘까지 복습할 카드 수, next: 그다음으로 복습할 날(없으면 0) } */
  var CARD_KEYS = ['soda-redemittel-leitner-v1', 'soda-kuerze-leitner-v1', 'soda-muster-leitner-v1', 'soda-mir-leitner-v1', 'soda-genitiv-leitner-v1', 'soda-redewendung-leitner-v1', 'soda-adjektiv-leitner-v1', 'soda-business-leitner-v1'];   /* 동사와 전치사 · 명사와 동사의 기록은 Vokalab이 이어받음(2026.12.29) */
  function cardDays() {   /* 카드마다 다음 복습 날 하나 */
    var out = [];
    CARD_KEYS.forEach(function (k) {
      var o = obj(jget(k));
      Object.keys(o).forEach(function (c) { var x = o[c]; if (x && typeof x === 'object' && isFinite(+x.due)) out.push(+x.due); });
    });
    return out;
  }
  function cardsDue() { return tally(cardDays()); }

  /* ───────── 앞으로 n일 동안 날마다 복습할 수(복습 알림 assets/lern/erinnerung.js 가 서버에 보냄) ─────────
     그동안 아무것도 하지 않았을 때 그날까지 밀린 것을 더한 수. { d0: 오늘, r: [틀린 문항 · 내 단어], s: [문형], k: [표현 카드], v: Vokalab [하루 목표, 센 날, 그날 학습한 수, 시각] | null }
     Vokalab 쉬는 날을 정한 사람은 q: [첫날, 그날의 하루 목표, …](쉬는 날은 0)도 보냅니다 */
  function ahead(n) {
    var T = today(), o = qLoad(), h = obj(jget('voka-heute')), r = [];
    scan(o);
    Object.keys(o.q).forEach(function (key) { var e = o.q[key]; if (Array.isArray(e) && num(e[0]) < DONE) r.push(num(e[1])); });
    function line(days) {
      var a = [], i, j;
      for (i = 0; i < n; i++) a.push(0);
      for (j = 0; j < days.length; j++) for (i = Math.max(0, days[j] - T); i < n; i++) a[i]++;
      return a;
    }
    var out = { d0: T, r: line(r), s: line(satzDays()), k: line(cardDays()), v: h.id && num(h.q) > 0 && num(h.t) > 0 ? [num(h.q), dnum(num(h.t)), num(h.n), num(h.t)] : null }, q = [T], i;
    if (out.v) {
      for (i = 0; i < n; i++) q.push(vokaOff(T + i) ? 0 : vokaGoal(h));
      if (q.slice(1).some(function (x) { return x !== out.v[0]; })) out.q = q;
    }
    return out;
  }

  /* 주소: 이 페이지에서 목차(저장소 루트)까지의 경로. 새 페이지는 한 폴더 아래에 있으므로 '../', 목차는 '' */
  var BASE = (function () {
    var s = W.document && W.document.currentScript && W.document.currentScript.getAttribute('data-base');
    return typeof s === 'string' ? s : '../';
  })();
  function href(u) { return /^https?:/.test(u) ? u : BASE + u; }

  W.SodaLern = {
    K: K, GAP: GAP, DONE: DONE, LEVELS: LEVELS, APPS: APPS, APP: APP, AREAS: AREAS, AREA: AREA, SKILLS: SKILLS, base: BASE, href: href,
    get: jget, raw: rawGet, set: jset, keys: allKeys, esc: esc, num: num, obj: obj, arr: arr,
    now: now, dnum: dnum, today: today, dayStart: dayStart, mmdd: mmdd, wday: wday, ago: ago, inDays: inDays, two: two,
    settings: settings, level: level, setLevel: setLevel, guessLevel: guessLevel,
    summary: summary, areas: areas, lastPlaces: lastPlaces, actRows: actRows,
    q: { load: qLoad, save: qSave, put: qPut, scan: scan, scanSave: scanSave, due: due, dueNow: dueNow, upcoming: upcoming, counts: counts, answer: answer, drop: drop, log: logSession, src: srcOf },
    mw: { load: mwLoad, add: mwAdd, has: mwHas, remove: mwRemove, removeDe: mwRemoveDe, update: mwUpdate, list: mwList, mark: mwMark, marked: mwMarked, norm: mwNorm },
    vokaToday: vokaToday, satzDue: satzDue, cardsDue: cardsDue, ahead: ahead, resume: resume, areasLite: areasLite, pickTraining: pickTraining,
    busy: function () { return writing; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
