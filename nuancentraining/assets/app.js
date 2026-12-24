/* SODA NUANCENTRAINING · Sophia Deutsch Akademie
   세트 = 기본 단어 1개 + 레벨마다 더해지는 단어 (data/<세트 id>.js 가 window.NU_SETS 에 하나씩 더함).
   한 회차 = 한 세트의 한 단계(되짚기 → 단어 카드 → 문제 → 바꿔 쓰기 → 결과).
   세트 복습 = 끝낸 단계의 문제를 섞어 다시 풀기(틀렸던 문제 먼저).

   저장: localStorage 'soda-nuance:<세트 id>' 에 세트마다 한 칸.
     { <단계 id>: { s 맞은 수, t 문제 수, w [틀린 문제 번호], p {문제 번호: 고른 답}, rw [{ t 쓴 문장, ok 목표 단어 있음 }],
                   g 그때의 문제 지문 표시(문제를 고치면 달라짐), d 푼 때, m 선생님께 보낸 때 },
       rev: { s, t, d } 세트 복습, sent: 세트 기록을 보낸 때 }
     세트 id 와 단계 id(a, b1, b2, c1)가 저장 이름이므로 올린 뒤에는 바꾸지 않습니다.
     학습 포탈에 로그인한 브라우저에서는 /SODA-LERNPORTAL/sync.js 가 이 값을 서버와 주고받습니다(아래 SODA_SYNC_BUSY 설명).
   풀던 단계: sessionStorage 'soda-nuance-run' 한 칸(그 탭에서만). 페이지가 새로 불러와져도 풀던 곳에서 이어서 풉니다(아래 keepRun).
   제출: 다른 Training 앱과 같은 Apps Script 주소. 학습 포탈에 로그인해야 눌리고 이름은 포탈 아이디 (../assets/portal-login.js). */
(function () {
  'use strict';
  var LOGO = 'assets/logo.png';
  var KEY = 'soda-nuance:';
  /* 제출 주소: Lesetraining·Hörtraining·Schreibtraining·Diktattraining 과 같은 Google Apps Script 웹 앱 */
  var SUBMIT_URL = 'https://script.google.com/macros/s/AKfycbxMAWjrhVgLqgKBYa3tZBIxbfnQ7Y1DYzmKO9fOonJbSdHE6_g1TDEXeykziZo1ujTt7g/exec';
  var REVIEW_N = 8;
  var TITLE = document.title, APP_NAME = 'SODA Nuancentraining';   /* 링크 이름(탭 제목): 「한국어 이름 | SODA 앱 이름 레벨」. 표지의 이름은 tools/seo.py 의 NAMES 가 정함(README 「링크 이름」) */
  var SETS = window.NU_SETS || [], SET_BY = {};
  SETS.forEach(function (s) { SET_BY[s.id] = s; });

  var TAG = {
    base: { ko: '기본', q: '세트의 기본 단어' },
    manner: { ko: '방식', q: '어떤 방식·모습인가' },
    degree: { ko: '강도', q: '정도가 얼마나 센가' },
    stance: { ko: '태도', q: '말하는 사람이 그것을 어떻게 보는가' },
    scope: { ko: '범위', q: '무엇에 대해 쓰는 말인가' },
    register: { ko: '격식', q: '어떤 자리와 글에서 쓰는가' },
    frame: { ko: '결합', q: '어떤 단어·문장 틀과 함께 쓰는가' }
  };
  var TAG_ORDER = ['manner', 'degree', 'stance', 'scope', 'register', 'frame'];
  var KIND = { pick: '고르기', pair: '한 단어 차이', order: '순서 놓기', frame: '결합 고치기', reg: '격식 맞추기' };
  var ASK = { pick: '상황에 맞는 단어를 고르세요.', frame: '밑줄 친 부분이 틀렸어요. 바르게 고친 것을 고르세요.' };
  var POS = [{ id: 'verb', ko: '동사', de: 'Verben', one: 'Verb' }, { id: 'noun', ko: '명사', de: 'Nomen', one: 'Nomen' }, { id: 'adj', ko: '형용사', de: 'Adjektive', one: 'Adjektiv' }];
  var POS_BY = {}; POS.forEach(function (p) { POS_BY[p.id] = p; });

  var S20 = 'viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON = {
    left: '<svg ' + S20 + '><path d="M12.5 4.5 7 10l5.5 5.5"/></svg>',
    right: '<svg ' + S20 + '><path d="M4 10h12M11 5l5 5-5 5"/></svg>',
    arrowR: '<svg ' + S20 + '><path d="M7.5 4.5 13 10l-5.5 5.5"/></svg>',
    ok: '<svg ' + S20 + '><path d="M4.5 10.5 8.5 14.5 15.5 6"/></svg>',
    no: '<svg ' + S20 + '><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>',
    mail: '<svg ' + S20 + '><rect x="3" y="4.5" width="14" height="11" rx="2"/><path d="m3.5 6 6.5 5 6.5-5"/></svg>',
    copy: '<svg ' + S20 + '><rect x="7" y="7" width="9.5" height="9.5" rx="2"/><path d="M13 7V5.5a2 2 0 0 0-2-2H5.5a2 2 0 0 0-2 2V11a2 2 0 0 0 2 2H7"/></svg>',
    info: '<svg ' + S20 + '><circle cx="10" cy="10" r="7"/><path d="M10 9v4.5M10 6.4v.2"/></svg>',
    list: '<svg ' + S20 + '><path d="M7.5 5.5h9M7.5 10h9M7.5 14.5h9M3.6 5.5h.01M3.6 10h.01M3.6 14.5h.01"/></svg>'
  };

  var app = document.getElementById('app');
  var state = { route: { v: 'cover' }, tab: 'verb', words: false };
  /* 세트 목록에서 단어를 펼쳐 두었는지. 그 탭에서만 기억합니다(sessionStorage). localStorage 에 두지 않는 까닭:
     학습 포탈에 로그인한 브라우저에서는 localStorage 의 값이 학습 기록과 함께 서버로 가기 때문 */
  var WORDS = 'soda-nuance-words';
  try { state.words = sessionStorage.getItem(WORDS) === '1'; } catch (e) {}
  var S = null;            /* 진행 중인 회차 */
  var mem = {};            /* 저장소를 쓸 수 없을 때의 기록 (세트 id → 기록) */
  var M = null;            /* 열려 있는 제출 창이 보내는 범위 { set, lvs } */

  /* ───────── 도구 ───────── */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function plain(s) { return String(s).replace(/<[^>]+>/g, ''); }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dstr(t) {
    var d = new Date(t);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function rec(id) {
    if (mem[id]) return mem[id];
    try { var s = localStorage.getItem(KEY + id); if (s) { var o = JSON.parse(s); if (o && typeof o === 'object') return o; } } catch (e) {}
    return {};
  }
  var writing = false;
  function saveRec(id, o) {
    mem[id] = o; writing = true;
    try { localStorage.setItem(KEY + id, JSON.stringify(o)); delete mem[id]; } catch (e) {}
    writing = false;
  }
  /* 학습 포탈 저장(sync.js)은 다른 기기에서 바뀐 기록을 받으면, 페이지를 새로 불러올 때까지 이 페이지가 그 기록을 다시 쓰지 못하게 막습니다
     (막힌 쓰기는 버려짐). 이 앱은 기록을 쓸 때마다 저장된 값을 바로 앞에서 다시 읽어 그 단계 칸만 고치므로(rec → saveRec) 받은 내용을 지우지 않습니다.
     그래서 쓰는 그 순간에만 '쓰는 중'이라고 알려, 방금 끝낸 단계의 결과가 버려지지 않게 합니다.
     단계를 푸는 내내 '쓰는 중'이라고 하면 안 됩니다. 그러면 이 페이지가 읽어 둔 다른 세트의 옛 기록이 서버의 새 기록을 덮어씁니다. */
  window.SODA_SYNC_BUSY = function () { return writing; };

  /* 풀던 단계를 이 탭에 적어 둡니다(sessionStorage 'soda-nuance-run', 한 칸). 휴대폰이 탭을 다시 불러오거나, 새로 고치거나, 뒤로 갔다 오거나,
     학습 포탈 저장이 다른 기기의 기록을 받아 페이지를 새로 불러와도 풀던 곳에서 이어서 풉니다. 탭을 닫으면 없어지고 서버로 올라가지 않습니다.
     복습(섞어 풀기)은 적어 두지 않습니다. */
  var RUN = 'soda-nuance-run', RUN_MAX = 24 * 3600 * 1000;
  function keepRun() {
    if (!S || S.kind !== 'stage' || S.saved) return;
    try {
      sessionStorage.setItem(RUN, JSON.stringify({ set: S.set.id, lv: S.lv.id, g: sig(S.set, S.lv), pos: S.pos,
        q: S.q, ord: S.ord, rw: S.rw, draft: S.draft, perm: S.perm, t: Date.now() }));
    } catch (e) {}
  }
  function dropRun() { try { sessionStorage.removeItem(RUN); } catch (e) {} }
  /* 방금 시작한 단계(S)에 적어 둔 답을 되돌림. 같은 세트·단계이고 문제가 그대로일 때만. 정답 여부는 다시 계산합니다. */
  function resumeRun() {
    var o = null, i, n, a, q, st;
    try { o = JSON.parse(sessionStorage.getItem(RUN) || 'null'); } catch (e) { o = null; }
    if (!o || typeof o !== 'object' || o.set !== S.set.id || o.lv !== S.lv.id || o.g !== sig(S.set, S.lv) || !(Date.now() - o.t < RUN_MAX)) return false;
    for (i = 0; i < S.qs.length; i++) {
      q = S.qs[i];
      if (q.opts && o.perm && Array.isArray(o.perm[i]) &&
          o.perm[i].slice().sort(function (x, y) { return x - y; }).join() === range(q.opts.length).join()) S.perm[i] = o.perm[i];
      if (q.items && o.ord && Array.isArray(o.ord[i])) S.ord[i] = o.ord[i].filter(function (w, j, all) { return q.items.indexOf(w) >= 0 && all.indexOf(w) === j; });
      a = o.q && o.q[i];
      if (!a || typeof a !== 'object') continue;
      if (q.type === 'order') {
        if (Array.isArray(a.order) && a.order.length === q.items.length) S.q[i] = { order: a.order.map(String), ok: a.order.join('|') === q.order.join('|') };
      } else if (typeof a.pick === 'number' && q.opts[a.pick] !== undefined) S.q[i] = { pick: a.pick, ok: a.pick === q.ans };
    }
    for (i = 0; i < S.rws.length; i++) {
      a = o.rw && o.rw[i];
      if (a && a.done && typeof a.text === 'string') S.rw[i] = { text: a.text, ok: hasKey(a.text, S.rws[i].key), done: true };
      if (o.draft && typeof o.draft[i] === 'string') S.draft[i] = o.draft[i];
    }
    /* 풀던 자리: 적어 둔 자리와 아직 답하지 않은 첫 문제 가운데 앞쪽 */
    var first = S.steps.length - 2;
    for (n = 0; n < S.steps.length - 1; n++) {
      st = S.steps[n];
      if ((st.k === 'q' && !S.q[st.i]) || (st.k === 'rw' && !(S.rw[st.i] && S.rw[st.i].done))) { first = n; break; }
    }
    S.pos = Math.max(0, Math.min(Math.floor(+o.pos) || 0, first));
    return S.pos > 0;
  }
  /* 단계의 문제와 바꿔 쓰기 지문으로 만든 짧은 표시. 문제를 고치면 달라져서, 옛 기록의 문제 번호를 새 문제에 잘못 잇지 않음 */
  var sigs = {};
  function sig(set, l, n) {
    var k = set.id + '/' + l.id + (n ? '/' + n : '');
    if (!sigs[k]) {
      var t = JSON.stringify([n ? l.qs.slice(0, n) : l.qs, l.rws]), h = 0, i;
      for (i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
      sigs[k] = (h >>> 0).toString(36);
    }
    return sigs[k];
  }
  /* 기록이 지금의 문제와 맞는지. 문제를 뒤에 덧붙이기만 했으면 옛 기록의 문제 번호가 그대로 맞으므로, 그때의 문제 수(d.t)만큼만 견주어 맞는 것으로 봄 */
  function fresh(set, l, d) {
    if (!d) return false;
    if (d.g === sig(set, l)) return true;
    return d.t > 0 && d.t < l.qs.length && d.g === sig(set, l, d.t);
  }
  /* 제출은 학습 포탈에 로그인한 학생만 할 수 있고, 이름은 포탈 아이디로 갑니다 (../assets/portal-login.js) */
  function portalUser() { return window.SODAPortal ? window.SODAPortal.user() : null; }
  function portalLine() { return window.SODAPortal ? window.SODAPortal.lineHtml() : '<p class="pl-line pl-need">학습 포탈에 로그인해야 제출할 수 있어요.</p>'; }
  function levelOf(set, id) { for (var i = 0; i < set.levels.length; i++) if (set.levels[i].id === id) return set.levels[i]; return null; }
  function prog(set) {
    var by = rec(set.id), done = 0;
    set.levels.forEach(function (l) { if (by[l.id]) done++; });
    return { done: done, total: set.levels.length, by: by };
  }
  function progAll() {
    var d = 0, t = 0;
    SETS.forEach(function (s) { var p = prog(s); d += p.done; t += p.total; });
    return { done: d, total: t, pct: t ? Math.round(d / t * 100) : 0 };
  }
  var toastT = null;
  function toast(msg) {
    var el = document.getElementById('nu-toast');
    if (!el) { el = document.createElement('div'); el.id = 'nu-toast'; el.className = 'nu-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2600);
  }
  function isBase(c) { return c.tags.indexOf('base') >= 0; }
  function headHTML(c) {
    return (c.art ? '<small>' + esc(c.art) + '</small> ' : '') + esc(c.w) + (c.pl ? ' <small>' + esc(c.pl) + '</small>' : '');
  }
  function withArt(c) { return (c.art ? c.art + ' ' : '') + c.w; }

  /* 바꿔 쓰기: 목표 단어(분리동사는 두 조각)가 차례대로 들어 있는지 확인.
     ae·oe·ue·ss로 쓴 것도 받고, 끝에 * 가 붙은 조각은 어미가 달라도 받음 */
  function keyRe(part) {
    var open = part.charAt(part.length - 1) === '*';
    if (open) part = part.slice(0, -1);
    var p = part.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/ä/g, '(?:ä|ae)').replace(/ö/g, '(?:ö|oe)').replace(/ü/g, '(?:ü|ue)').replace(/ß/g, '(?:ß|ss)');
    return new RegExp('(^|[^a-zäöüß])' + p + (open ? '[a-zäöüß]*' : '') + '(?=$|[^a-zäöüß])', 'g');
  }
  function hasKey(text, parts) {
    var t = String(text).toLowerCase(); if (t.normalize) t = t.normalize('NFC');
    var from = 0;
    for (var i = 0; i < parts.length; i++) {
      var re = keyRe(parts[i]); re.lastIndex = from;
      var m = re.exec(t); if (!m) return false;
      from = m.index + m[0].length;
    }
    return true;
  }
  window.NU_hasKey = hasKey;   /* 내용 점검 도구가 같은 판정을 쓰도록 내놓음 */

  /* ───────── 이동 ───────── */
  function parse() {
    var p = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!p.length) return { v: 'cover' };
    if (p[0] === 'sets') { if (POS_BY[p[1]]) state.tab = p[1]; return { v: 'sets' }; }
    var set = SET_BY[p[0]]; if (!set) return { v: 'cover' };
    if (p[1] === 'review' && prog(set).done) return { v: 'run', set: set.id, lv: 'review' };
    if (p[1] && levelOf(set, p[1])) return { v: 'run', set: set.id, lv: p[1] };
    return { v: 'set', set: set.id };
  }
  function pathOf(r) { return r.v === 'cover' ? '#/' : r.v === 'sets' ? '#/sets/' + state.tab : r.v === 'set' ? '#/' + r.set : '#/' + r.set + '/' + r.lv; }
  function enter(r) {
    closeModal();
    state.route = r;
    if (r.v === 'run') { if (r.lv === 'review') startReview(SET_BY[r.set]); else startStage(SET_BY[r.set], levelOf(SET_BY[r.set], r.lv)); }
    else S = null;
    if (r.v === 'set' || r.v === 'run') state.tab = SET_BY[r.set].pos;
    render(true); window.scrollTo(0, 0);
    if (S && S.resumed) { S.resumed = false; toast('풀던 곳에서 이어서 해요.'); }
  }
  /* 뒤로 가기 기록에 번호를 붙여 둠. 결과 화면의 주소는 세트 화면과 같아서(아래 renderRun) 같은 세트 화면이
     기록에 연달아 놓일 수 있는데, 그때 뒤로 가기를 한 번 눌러 한 번에 지나가게 하려고 방향을 알아야 함 */
  var hix = 0;
  try {
    if (history.state && typeof history.state.nu === 'number') hix = history.state.nu;
    else history.replaceState({ nu: 0 }, '', location.href);
  } catch (e) {}
  function hPush(h) { try { history.pushState({ nu: hix + 1 }, '', h); hix += 1; } catch (e) {} }
  function hRepl(h) { try { history.replaceState({ nu: hix }, '', h); } catch (e) {} }
  function go(r) {
    enter(r);
    var h = pathOf(r); if (location.hash !== h) hPush(h);
  }
  window.addEventListener('popstate', function (e) {
    var n = e.state && typeof e.state.nu === 'number' ? e.state.nu : null;
    var dir = n === null ? 0 : n < hix ? -1 : n > hix ? 1 : 0;
    if (n !== null) hix = n;
    var r = parse(), now = state.route;
    if (dir && !S && r.v === 'set' && now.v === 'set' && r.set === now.set) { try { history.go(dir); return; } catch (e2) {} }
    enter(r);
  });
  window.addEventListener('resize', fitOrd);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(fitOrd);

  function render(anim) {
    var r = state.route;
    document.documentElement.classList.toggle('has-prog', r.v !== 'cover');
    if (r.v === 'cover') renderCover();
    else if (r.v === 'sets') renderSets();
    else if (r.v === 'set') renderSet(SET_BY[r.set]);
    else renderRun(anim);
    updateProg();
  }

  function updateProg() {
    var bar = document.getElementById('lprog');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'lprog'; bar.className = 'lprog';
      bar.innerHTML = '<div class="lprog-in"><span class="lprog-l"></span>' +
        '<span class="lprog-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></span>' +
        '<span class="lprog-n"></span></div>';
      document.body.insertBefore(bar, document.body.firstChild);
    }
    var r = state.route; if (r.v === 'cover') return;
    var pct;
    if (r.v === 'run' && S) {
      var total = S.steps.length - 1, cur = Math.min(S.pos, total);
      pct = Math.round(cur / total * 100);
      bar.querySelector('.lprog-l').innerHTML = '<b lang="de">' + esc(S.set.word) + '</b> ' + esc(S.kind === 'review' ? '복습' : S.lv.code);
      bar.querySelector('.lprog-n').innerHTML = '<b>' + cur + '</b> / ' + total;
    } else {
      var p = progAll(); pct = p.pct;
      bar.querySelector('.lprog-l').innerHTML = '완료한 단계 <b>전체</b>';
      bar.querySelector('.lprog-n').innerHTML = '<b>' + p.done + '</b> / ' + p.total + ' · ' + p.pct + '%';
    }
    var tr = bar.querySelector('.lprog-track');
    tr.setAttribute('aria-valuenow', pct);
    tr.firstChild.style.width = pct + '%';
  }

  function brandTop(goTo, label) {
    return '<div class="top"><button class="top-brand" data-go="sets" aria-label="세트 선택으로">' +
      '<img src="' + LOGO + '" alt=""><div><b>SODA NUANCENTRAINING</b><span>Sophia Deutsch Akademie</span></div></button>' +
      '<button class="pill" data-go="' + goTo + '">' + ICON.left + esc(label) + '</button></div>';
  }
  function tagsHTML(tags) { return tags.map(function (t) { return '<span class="nu-tag">' + TAG[t].ko + '</span>'; }).join(''); }
  /* 단어 표의 한 줄: 단어 · 뜻 · 더해지는 뜻 · 표시(레벨별로 볼 때는 차이의 종류, 차이별로 볼 때는 레벨).
     줄마다 칸이 같은 자리에 오므로 세로로 훑으며 견줄 수 있음 */
  function rowHTML(c, mark) {
    return '<li><span class="l"><span class="w" lang="de">' + (c.art ? '<small>' + esc(c.art) + '</small> ' : '') + esc(c.w) + '</span>' +
      '<span class="m">' + esc(c.ko) + '</span></span>' +
      '<span class="r"><span class="p">' + (c.plus ? '<i>＋</i> ' + esc(c.plus) : (isBase(c) ? '기본 단어' : '')) + '</span>' +
      '<span class="g">' + mark + '</span></span></li>';
  }
  function rowsHTML(l) {
    return '<ul class="nu-map">' + l.cards.map(function (c) {
      return rowHTML(c, tagsHTML(c.tags.filter(function (t) { return t !== 'base'; })));
    }).join('') + '</ul>';
  }
  /* 앞 단계 되짚기: 레벨마다 표 하나 */
  function mapHTML(levels) {
    return levels.map(function (l) { return '<div class="nu-grp"><h2 class="nu-gh"><b>' + esc(l.code) + '</b></h2>' + rowsHTML(l) + '</div>'; }).join('');
  }
  /* 차이별로 보기: 레벨과 상관없이 차이의 종류(첫 번째 표시)가 같은 단어끼리 모음 */
  function kindHTML(set) {
    return ['base'].concat(TAG_ORDER).map(function (t) {
      var li = '', n = 0;
      set.levels.forEach(function (l) {
        l.cards.forEach(function (c) {
          if (c.tags[0] !== t) return;
          n++; li += rowHTML(c, '<span class="nu-lvc">' + esc(l.code) + '</span>');
        });
      });
      return n ? '<section class="nu-stage"><h3 class="nu-gh"><b>' + TAG[t].ko + '</b><span>' + esc(TAG[t].q) + '</span><small>' + n + '개</small></h3><ul class="nu-map">' + li + '</ul></section>' : '';
    }).join('');
  }

  /* ───────── 표지 ───────── */
  function renderCover() {
    document.title = TITLE;
    app.innerHTML =
      '<main id="main" class="cover view" tabindex="-1" aria-labelledby="cover-title">' +
      '<header class="brand"><img src="' + LOGO + '" alt="Sophia Deutsch Akademie 로고">' +
      '<div class="brand-t"><b>Sophia Deutsch Akademie</b><span>소피아 독일어학원</span></div></header>' +
      '<div class="hero"><h1 class="title" id="cover-title"><span class="t1">SODA</span><span class="t2 long">NUANCENTRAINING</span></h1><p class="hero-desc">뜻이 비슷한 독일어 동사, 명사, 형용사의 차이를 레벨별로 구별하는 뉘앙스 훈련입니다.</p>' +
      '<button class="cta" data-go="sets">세트 고르기' + ICON.right + '</button></div>' +
      '<footer class="cover-foot"><span>Innovative Learning Beyond the Traditional</span>' +
      '<span>A1 – C1 · Wortfelder</span></footer></main>';
  }

  /* ───────── 세트 선택 ─────────
     세트를 목록으로 보여 줍니다. 한 줄에 한 세트: 기본 단어와 뜻, 끝낸 단계(막대), 단어 수.
     「단어 펼치기」를 누르면 세트마다 들어 있는 단어가 단계별로 펼쳐집니다(목록을 다시 그리지 않고 클래스만 바꿈).
     줄 전체가 눌리도록 단추의 ::after 가 줄을 덮고, 단어 목록은 단추 밖에 둡니다(화면 낭독기가 단어를 따로 읽을 수 있게) */
  function renderSets() {
    document.title = TITLE;
    var tabs = POS.map(function (p) {
      return '<button class="tab" role="tab" aria-selected="' + (state.tab === p.id) + '" data-tab="' + p.id + '">' + p.ko + '<small lang="de">' + p.de + '</small></button>';
    }).join('');
    var list = SETS.filter(function (s) { return s.pos === state.tab; }), all = 0;
    var rows = list.map(function (s, i) {
      var p = prog(s), nw = 0;
      s.levels.forEach(function (l) { nw += l.cards.length; });
      all += nw;
      var words = s.levels.map(function (l) {
        var d = p.by[l.id];
        return '<li><b class="sw-c' + (d ? ' on' : '') + '">' + esc(l.code) + (d ? ICON.ok + '<span class="vh">끝냄</span>' : '') + '</b>' +
          '<span class="sw-w" lang="de">' + l.cards.map(function (c) {
            var long = withArt(c).length > 17;
            return '<span class="w' + (long ? ' long' : '') + '">' + (c.art ? '<small>' + esc(c.art) + '</small> ' : '') + esc(c.w) + '</span>';
          }).join(' ') + '</span></li>';
      }).join('');
      return '<li class="sitem" style="--i:' + i + '"><button class="srow" data-go="set:' + s.id + '">' +
        '<span class="srow-main"><span class="srow-de de" lang="de">' + (s.art ? '<small>' + esc(s.art) + '</small> ' : '') + esc(s.word) + '</span><span class="srow-ko">' + esc(s.ko) + '</span></span>' +
        '<span class="srow-side"><span class="steps" aria-hidden="true">' + s.levels.map(function (l) { return '<i class="' + (p.by[l.id] ? 'on' : '') + '"></i>'; }).join('') + '</span>' +
        '<span class="srow-n">' + (p.done ? '<span class="vh">완료 ' + p.done + ' / ' + p.total + ', </span>' : '') + '단어 ' + nw + '개</span></span>' +
        '<span class="srow-go">' + ICON.arrowR + '</span></button>' +
        '<ul class="swords" aria-label="' + esc(s.word) + ' 세트의 단어">' + words + '</ul></li>';
    }).join('');
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + brandTop('cover', '표지') +
      '<div class="sec-h"><span class="kicker">WORTFELD</span><h1>세트 선택</h1>' +
      '<p>기본 단어 하나가 레벨마다 어떻게 넓어지는지 연습해요. 레벨이 오르면 같은 세트로 돌아와 다음 단계를 풀어요.</p></div>' +
      '<div class="tablist" role="tablist">' + tabs + '</div>' +
      (list.length ? '<div class="sl-bar"><span class="sl-n">세트 ' + list.length + '개 · 단어 ' + all + '개</span>' +
        '<button class="pill sl-tog" id="nu-words-btn" data-act="words" aria-expanded="' + state.words + '" aria-controls="nu-sets">' + ICON.list +
        '<span>' + (state.words ? '단어 접기' : '단어 펼치기') + '</span></button></div>' +
        '<ul class="slist' + (state.words ? ' open' : '') + '" id="nu-sets" style="--rows:' + Math.ceil(list.length / 2) + '">' + rows + '</ul>'
        : '<p class="nu-empty">이 품사는 아직 세트가 없어요.</p>') + '</main>';
  }
  function toggleWords() {
    state.words = !state.words;
    try { if (state.words) sessionStorage.setItem(WORDS, '1'); else sessionStorage.removeItem(WORDS); } catch (e) {}
    var ul = document.getElementById('nu-sets'), b = document.getElementById('nu-words-btn');
    if (ul) ul.classList.toggle('open', state.words);
    if (b) { b.setAttribute('aria-expanded', String(state.words)); b.querySelector('span').textContent = state.words ? '단어 접기' : '단어 펼치기'; }
  }

  /* ───────── 세트 화면 ───────── */
  function renderSet(set) {
    document.title = set.word + ' | ' + APP_NAME;
    var p = prog(set);
    var lvs = set.levels.map(function (l) {
      var d = p.by[l.id];
      return '<li class="nu-stage"><button class="nu-lv" data-go="run:' + set.id + ':' + l.id + '" aria-label="' + esc(l.code) + ' 단계 시작">' +
        '<span class="nu-code">' + esc(l.code) + '</span>' +
        '<span class="nu-body"><span class="nu-add">' + esc(l.add) + '</span>' + (d ? '<span class="nu-st">' + ICON.ok + d.s + ' / ' + d.t + '</span>' : '') + '</span>' +
        '<span class="nu-start">' + (d ? '다시 풀기' : '시작') + ICON.arrowR + '</span></button>' + rowsHTML(l) + '</li>';
    }).join('');
    var rev = p.by.rev;
    lvs += '<li class="nu-stage rev"><button class="nu-lv rev" data-go="run:' + set.id + ':review"' + (p.done ? '' : ' disabled') + ' aria-label="세트 복습 시작">' +
      '<span class="nu-code">복습' + (rev ? '<span class="nu-st">' + ICON.ok + rev.s + ' / ' + rev.t + '</span>' : '') + '</span>' +
      '<span class="nu-body"><span class="nu-words">섞어 풀기</span><span class="nu-add">' +
      (p.done ? '끝낸 단계의 문제를 섞어 다시 풀어요. 틀렸던 문제가 먼저 나와요.' : '단계를 하나 끝내면 열려요.') + '</span></span>' +
      '<span class="arrow">' + ICON.arrowR + '</span></button></li>';
    var line = set.line.map(function (x) {
      return '<li><span class="c">' + esc(x.c) + '</span><div><p class="d" lang="de">' + x.de + '</p><p class="k">' + esc(x.ko) + '</p></div></li>';
    }).join('');
    var tags = TAG_ORDER.map(function (t) { return '<li><span class="nu-tag">' + TAG[t].ko + '</span>' + esc(TAG[t].q) + '</li>'; }).join('');
    app.innerHTML = '<main id="main" class="rd view" tabindex="-1">' + brandTop('sets', '세트 목록') +
      '<div class="rd-head"><div class="rd-type"><span class="chip" lang="de">' + POS_BY[set.pos].one + '</span>' +
      '<span class="tag">' + POS_BY[set.pos].ko + '</span></div>' +
      '<h1 class="rd-title" lang="de">' + (set.art ? '<small>' + esc(set.art) + '</small> ' : '') + esc(set.word) + '</h1><p class="rd-title-ko">' + esc(set.ko) + '</p></div>' +
      '<p class="intro">' + esc(set.intro) + '</p>' +
      '<section class="nu-wl"><div class="nu-wl-h"><h2 class="st-h">단어 <small>WORTSCHATZ</small></h2>' +
      '<div class="nu-by" role="group" aria-label="단어를 묶는 기준">' +
      '<button data-act="by" data-by="lv" aria-pressed="true">레벨별</button><button data-act="by" data-by="kind" aria-pressed="false">차이별</button></div></div>' +
      '<ol class="nu-lvs" id="nu-by-lv">' + lvs + '</ol><div class="nu-kinds" id="nu-by-kind" hidden>' + kindHTML(set) + '</div></section>' +
      (p.done ? submitHTML({ set: set, lvs: doneLvs(set) }, '선생님께 기록 보내기 <small>ABGABE</small>', '선생님께 기록 보내기', lastSent(set)) + '</section>' : '') +
      '<section class="st-box"><h2 class="st-h">한 문장으로 보기 <small>EIN SATZ</small></h2>' +
      '<p class="nu-base-ko">' + esc(set.lineKo) + '</p><ol class="nu-line">' + line + '</ol></section>' +
      '<section class="st-box"><h2 class="st-h">차이의 종류 <small>MERKMALE</small></h2><ul class="nu-tags">' + tags + '</ul></section>' +
      '</main>';
  }

  /* 레벨별 ↔ 차이별. 세트를 열 때마다 레벨별로 시작합니다(단계를 시작하는 단추가 레벨별에 있으므로) */
  function groupBy(by) {
    document.getElementById('nu-by-lv').hidden = by !== 'lv';
    document.getElementById('nu-by-kind').hidden = by !== 'kind';
    [].forEach.call(document.querySelectorAll('.nu-by button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-by') === by)); });
  }

  /* ───────── 회차 ───────── */
  function begin(o) {
    o.pos = 0; o.q = {}; o.ord = {}; o.rw = {}; o.draft = {}; o.perm = {}; o.saved = false; o.resumed = false;
    o.qs.forEach(function (q, i) { if (q.opts) o.perm[i] = shuffle(range(q.opts.length)); });
    S = o;
  }
  function startStage(set, lv, again) {   /* again: 「다시 풀기」. 적어 둔 답을 되돌리지 않고 처음부터 */
    var idx = set.levels.indexOf(lv), steps = [];
    if (idx > 0) steps.push({ k: 'recap' });
    lv.cards.forEach(function (c, i) { steps.push({ k: 'card', i: i }); });
    lv.qs.forEach(function (q, i) { steps.push({ k: 'q', i: i }); });
    lv.rws.forEach(function (w, i) { steps.push({ k: 'rw', i: i }); });
    steps.push({ k: 'res' });
    begin({ kind: 'stage', set: set, lv: lv, idx: idx, cards: lv.cards, qs: lv.qs, qlv: null, rws: lv.rws, steps: steps });
    if (!again) S.resumed = resumeRun();
  }
  function startReview(set) {
    var by = rec(set.id), wrong = [], rest = [];
    set.levels.forEach(function (l) {
      var d = by[l.id]; if (!d) return;
      var w = fresh(set, l, d) && d.w ? d.w : [];
      l.qs.forEach(function (q, i) { (w.indexOf(i) >= 0 ? wrong : rest).push({ q: q, lv: l }); });
    });
    var pick = shuffle(shuffle(wrong).concat(shuffle(rest)).slice(0, REVIEW_N));
    var steps = pick.map(function (x, i) { return { k: 'q', i: i }; }); steps.push({ k: 'res' });
    begin({ kind: 'review', set: set, lv: null, idx: -1, cards: [], qs: pick.map(function (x) { return x.q; }), qlv: pick.map(function (x) { return x.lv; }), rws: [], steps: steps });
  }
  function foot(inner) { return '<div class="nu-foot"><div class="nu-foot-in">' + inner + '</div></div>'; }
  function btn(kind, act, label, dis) { return '<button class="btn ' + kind + '" data-act="' + act + '"' + (dis ? ' disabled' : '') + '>' + label + '</button>'; }
  function runTop() {
    return '<div class="nu-top"><button class="pill" data-go="set:' + S.set.id + '">' + ICON.left + '<span lang="de">' + esc(S.set.word) + '</span></button>' +
      '<span class="nu-where">' + (S.kind === 'review' ? '세트 복습 · 섞어 풀기' : esc(S.lv.code) + ' · ' + esc(S.lv.add)) + '</span></div>';
  }
  function nextLabel() { return S.steps[S.pos + 1] && S.steps[S.pos + 1].k === 'res' ? '결과 보기' : '다음'; }

  function renderRun(anim) {
    var st = S.steps[S.pos], body, ft;
    if (st.k === 'recap') { body = recapHTML(); ft = btn('pri', 'next', '새 단어 보기'); }
    else if (st.k === 'card') { body = cardHTML(S.cards[st.i], st.i); ft = cardFoot(st.i); }
    else if (st.k === 'q') { body = qHTML(S.qs[st.i], st.i); ft = qFoot(S.qs[st.i], st.i); }
    else if (st.k === 'rw') { body = rwHTML(S.rws[st.i], st.i); ft = rwFoot(st.i); }
    else {
      finish(); if (S.kind === 'stage') dropRun();
      /* 결과 화면에서 새로 고치거나 학습 포탈에 로그인하고 돌아오면 세트 화면이 열리게 주소를 먼저 바꿔 둠
         (그 화면에서 기록을 보낼 수 있음. 로그인 링크가 이 주소를 읽으므로 결과 화면을 그리기 전에 바꿈) */
      hRepl(pathOf({ v: 'set', set: S.set.id }));
      body = resHTML(); ft = resFoot();
    }
    document.title = S.set.word + (S.kind === 'review' ? ' · 복습 | ' + APP_NAME : ' | ' + APP_NAME + ' ' + S.lv.code);
    app.innerHTML = '<main id="main" class="rd nu-run' + (anim ? ' view' : '') + '" tabindex="-1">' + runTop() + body + '</main>' + foot(ft);
    if (st.k !== 'res') keepRun();
    fitOrd();
  }

  /* 앞 단계 되짚기 */
  function recapHTML() {
    return '<article class="q nu-recap"><div class="q-h"><span class="q-kind">지금까지 배운 단어</span></div>' +
      '<p class="nu-ask">이번 단계의 단어는 아래 단어들과 구별해서 써야 해요.</p>' +
      mapHTML(S.set.levels.slice(0, S.idx)) + '</article>';
  }

  /* 단어 카드 */
  function cardHTML(c, i) {
    var n = S.cards.length;
    return '<article class="q nu-card"><div class="q-h"><span class="q-kind">단어 ' + (i + 1) + ' / ' + n + '</span>' + tagsHTML(c.tags) +
      (c.neu ? '<span class="nu-new">새 단어</span>' : '') + '</div>' +
      '<h1 class="nu-w' + (withArt(c).length > 16 ? ' long' : '') + '" lang="de">' + headHTML(c) + '</h1>' +
      (c.forms ? '<p class="nu-forms" lang="de">' + esc(c.forms) + '</p>' : '') +
      '<p class="nu-ko">' + esc(c.ko) + '</p>' +
      (c.neu ? '<p class="nu-newl">Vokalab 레벨별 단어장(A1–C1)에 없는 단어예요.</p>' : '') +
      (c.plus ? '<p class="nu-plus"><b>' + esc(S.set.ko) + '</b><i>＋</i><span>' + esc(c.plus) + '</span></p>' : '') +
      '<p class="nu-nu">' + esc(c.nu) + '</p>' +
      '<p class="pattern" lang="de">' + c.frame.map(esc).join('<span class="sep"> · </span>') + '</p>' +
      '<div class="nu-ex"><p class="d" lang="de">' + c.ex + '</p><p class="k">' + esc(c.exKo) + '</p></div>' +
      (c.vs ? '<p class="nu-vs"><b>' + esc(c.vsT || '기본 단어와 비교') + '</b>' + esc(c.vs) + '</p>' : '') + '</article>';
  }
  function cardFoot(i) {
    var n = S.cards.length;
    return (i > 0 ? btn('sec', 'prev', '이전') : '') + btn('pri', 'next', i < n - 1 ? '다음 단어' : '문제 풀기');
  }

  /* 문제 */
  function maxLen(a) { var m = 0; a.forEach(function (x) { m = Math.max(m, plain(x).length); }); return m; }
  function qHTML(q, i) {
    var a = S.q[i];
    var h = '<article class="q"><div class="q-h"><span class="q-no">' + (i + 1) + '</span><span class="q-kind">' + KIND[q.type] + '</span>' +
      (S.qlv ? '<span class="tag">' + esc(S.qlv[i].code) + '</span>' : '') + '</div>';
    if (q.sit) h += '<p class="nu-sit">' + esc(q.sit) + '</p>';
    h += '<p class="nu-ask">' + esc(q.ask || ASK[q.type]) + '</p>';
    if (q.type === 'order') h += orderHTML(q, i, a);
    else {
      if (q.de) {
        var de;
        if (q.type === 'frame') de = a ? q.fixed : q.de;
        else de = q.de.replace('___', a ? '<span class="nu-blank f">' + esc(plain(q.opts[q.ans])) + '</span>' : '<span class="nu-blank">&nbsp;</span>');
        h += '<p class="q-t" lang="de">' + de + '</p>';
      }
      /* 짧은 선지는 한 줄에 셋. 긴 단어가 겹치면(합쳐 29자 이상) 390px 화면 밖으로 나가므로 세로로 놓는다 */
      var isList = maxLen(q.opts) > 11 || q.opts.map(plain).join('').length > 28;
      h += '<div class="opts' + (isList ? '' : ' row') + '">' + S.perm[i].map(function (oi, di) {
        var cls = 'opt';
        if (a) { if (oi === q.ans) cls += ' is-ok'; else if (oi === a.pick) cls += ' is-no'; }
        return '<button class="' + cls + '" data-act="pick" data-i="' + di + '"' + (a ? ' disabled' : '') + ' aria-pressed="' + (!!a && a.pick === oi) + '">' +
          (isList ? '<span class="k">' + 'ABCD'.charAt(di) + '</span>' : '') + '<span lang="de">' + q.opts[oi] + '</span></button>';
      }).join('') + '</div>';
    }
    if (a) h += fbHTML(q, a);
    return h + '</article>';
  }
  function orderHTML(q, i, a) {
    var cur = a ? a.order : (S.ord[i] || []), n = q.items.length;
    var h = '<div class="nu-ord" style="--n:' + n + '"><span class="nu-lo">' + esc(q.lo || '약함') + '</span><span class="nu-hi">' + esc(q.hi || '강함') + '</span><div class="nu-slots">';
    for (var k = 0; k < n; k++) {
      var w = cur[k], cls = 'nu-slot' + (w ? ' on' : '');
      if (a && w) cls += (w === q.order[k]) ? ' is-ok' : ' is-no';
      h += w ? '<button class="' + cls + '" data-act="ordrem" data-w="' + esc(w) + '"' + (a ? ' disabled' : '') + ' lang="de"><small>' + (k + 1) + '</small>' + esc(w) + '</button>'
             : '<span class="' + cls + '"><small>' + (k + 1) + '</small></span>';
    }
    h += '</div>';
    if (!a) {
      h += '<div class="nu-pool">' + q.items.filter(function (w) { return cur.indexOf(w) < 0; }).map(function (w) {
        return '<button class="nu-chipbtn" data-act="ordadd" data-w="' + esc(w) + '" lang="de">' + esc(w) + '</button>';
      }).join('') + '</div>';
    } else if (!a.ok) {
      h += '<p class="nu-right" lang="de">' + q.order.map(esc).join(' → ') + '</p>';
    }
    /* 폭 재기용(보이지 않음): 낱말이 한 줄 칸에 다 들어가지 않으면 fitOrd가 세로 배치로 바꿈 */
    h += '<div class="nu-probe" aria-hidden="true">' + q.items.map(function (w) { return '<span><i lang="de">' + esc(w) + '</i></span>'; }).join('') + '</div>';
    return h + '</div>';
  }
  function fitOrd() {
    var o = document.querySelector('.nu-ord'); if (!o) return;
    var sp = o.querySelectorAll('.nu-probe span'), v = false, k;
    for (k = 0; k < sp.length; k++) if (sp[k].firstChild.offsetWidth > sp[k].clientWidth) v = true;
    if (v) o.classList.add('v'); else o.classList.remove('v');
  }
  function fbHTML(q, a) {
    var h = '<div class="fb" id="fb" tabindex="-1"><div class="fb-res ' + (a.ok ? 'ok' : 'no') + '">' + (a.ok ? ICON.ok + '맞았어요' : ICON.no + '틀렸어요') + '</div>' +
      '<p><span class="nu-fbt">' + TAG[q.tag].ko + '</span>' + esc(q.exp) + '</p>';
    if (q.why) {
      var items = [];
      q.opts.forEach(function (o, oi) { if (q.why[oi]) items.push('<li><span lang="de">' + esc(plain(o)) + '</span>' + esc(q.why[oi]) + '</li>'); });
      if (items.length) h += '<span class="fb-l">다른 선지</span><ul class="nu-why' + (maxLen(q.opts) > 11 ? ' st' : '') + '">' + items.join('') + '</ul>';
    }
    if (q.ko) h += '<span class="fb-l">해석</span><p>' + esc(q.ko) + '</p>';
    return h + '</div>';
  }
  function qFoot(q, i) {
    var a = S.q[i];
    if (!a && q.type === 'order') return btn('pri', 'ordcheck', '확인', (S.ord[i] || []).length < q.items.length);
    return btn('pri', 'next', nextLabel(), !a);
  }

  /* 바꿔 쓰기 */
  function rwHTML(w, i) {
    var r = S.rw[i] || {}, n = S.rws.length;
    var words = S.cards.filter(function (c) { return !isBase(c); }).map(function (c) { return '<span lang="de">' + esc(withArt(c)) + '</span>'; }).join('');
    var h = '<article class="q"><div class="q-h"><span class="q-no">' + (i + 1) + '</span><span class="q-kind">바꿔 쓰기 ' + (i + 1) + ' / ' + n + '</span></div>' +
      '<p class="nu-ask">밑줄 친 부분을 조건에 맞는 단어로 바꿔, 문장 전체를 다시 쓰세요.</p>' +
      '<p class="nu-base" lang="de">' + w.base + '</p>' +
      '<p class="nu-sit">' + esc(w.cond) + '</p>' +
      '<p class="nu-hint"><b>이 단계의 단어</b>' + words + '</p>' +
      '<textarea class="nu-ta" id="rw-ta" lang="de" rows="3" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="바꿔 쓴 문장" placeholder="여기에 독일어 문장을 쓰세요"' +
      (r.done ? ' readonly' : '') + '>' + esc(r.done ? r.text || '' : S.draft[i] || '') + '</textarea>';
    if (r.done) {
      h += '<div class="fb" id="fb" tabindex="-1"><div class="fb-res ' + (r.ok ? 'ok' : 'no') + '">' +
        (r.ok ? ICON.ok + '목표 단어를 썼어요' : ICON.no + '목표 단어가 보이지 않아요') + '</div>' +
        '<span class="fb-l">모범 문장</span><p class="fb-ev" lang="de">' + w.model + '</p>' +
        '<p style="margin-top:8px">' + esc(w.exp) + '</p><span class="fb-l">해석</span><p>' + esc(w.ko) + '</p></div>';
    }
    return h + '</article>';
  }
  function rwFoot(i) {
    var r = S.rw[i] || {};
    return r.done ? btn('pri', 'next', nextLabel()) : btn('pri', 'rwcheck', '확인');
  }

  /* ───────── 결과 저장 ───────── */
  function pickedText(q, a) { return q.type === 'order' ? a.order.join(' → ') : plain(q.opts[a.pick]); }
  function rightText(q) { return q.type === 'order' ? q.order.join(' → ') : plain(q.opts[q.ans]); }
  function finish() {
    if (S.saved) return;
    var s = 0, wrong = [], picked = {};
    S.qs.forEach(function (q, i) {
      if (S.q[i] && S.q[i].ok) s++;
      else { wrong.push(i); if (S.q[i]) picked[i] = pickedText(q, S.q[i]); }
    });
    S.score = s;
    var P = rec(S.set.id);
    if (S.kind === 'review') P.rev = { s: s, t: S.qs.length, d: Date.now() };
    else {
      var rw = S.rws.map(function (w, i) { var r = S.rw[i] || {}; return { t: r.text || '', ok: !!r.ok }; });
      P[S.lv.id] = { s: s, t: S.qs.length, w: wrong, p: picked, rw: rw, g: sig(S.set, S.lv), d: Date.now() };
    }
    saveRec(S.set.id, P); S.saved = true;
  }

  /* ───────── 선생님께 제출하기 (소피아 독일어학원 수강생 전용 안내 창) ───────── */
  function doneLvs(set) { var by = rec(set.id); return set.levels.filter(function (l) { return by[l.id]; }).map(function (l) { return l.id; }); }
  function lastSent(set) {
    var by = rec(set.id), t = by.sent || 0;
    set.levels.forEach(function (l) { if (by[l.id] && by[l.id].m > t) t = by[l.id].m; });
    return t;
  }
  /* 지금 화면에서 보낼 범위: 결과 화면은 방금 끝낸 단계, 세트 화면은 그 세트에서 끝낸 단계 모두 */
  function scopeNow() {
    var r = state.route;
    if (r.v === 'run' && S && S.kind === 'stage' && S.saved) return { set: S.set, lvs: [S.lv.id] };
    if (r.v === 'set') return { set: SET_BY[r.set], lvs: doneLvs(SET_BY[r.set]) };
    return null;
  }
  function unitName(sc) { return sc.set.word + (sc.lvs.length === 1 ? ' ' + levelOf(sc.set, sc.lvs[0]).code : ''); }
  function stageLines(set, l, d) {
    var o = ['', '==== ' + l.code + ' · ' + l.cards.map(function (c) { return c.w; }).join(', ') + ' ====',
      '푼 때: ' + dstr(d.d), '문제: ' + d.s + ' / ' + d.t];
    var same = fresh(set, l, d), w = d.w || [];
    if (w.length && !same) o.push('틀린 문제: ' + w.length + '개 (그 뒤에 문제가 바뀌어 내용은 적지 않음)');
    else if (w.length) {
      o.push('틀린 문제:');
      w.forEach(function (i) {
        var q = l.qs[i]; if (!q) return;
        o.push('  ' + (i + 1) + '번 ' + KIND[q.type] + ' [' + TAG[q.tag].ko + '] ' + plain(q.de || q.ask || ''));
        o.push('      고른 답: ' + ((d.p && d.p[i]) || '(기록 없음)') + '  /  정답: ' + rightText(q));
      });
    }
    var rw = d.rw || [], n = 0;
    rw.forEach(function (r) { if (r.ok) n++; });
    o.push('바꿔 쓰기: ' + rw.length + '문장 가운데 ' + n + '문장에 목표 단어');
    rw.forEach(function (r, i) {
      var m = same ? l.rws[i] : null;
      if (m) o.push('  ' + (i + 1) + '. 조건: ' + m.cond, '     바탕: ' + plain(m.base));
      o.push((m ? '     ' : '  ' + (i + 1) + '. ') + '학생: ' + (r.t || '(쓰지 않음)') + (r.ok ? '' : '   [목표 단어 없음]'));
      if (m) o.push('     모범: ' + plain(m.model));
    });
    return o;
  }
  function reportText(set, lvs, nm, now) {
    var by = rec(set.id);
    var o = ['학생: ' + nm, '앱: SODA-Lehrwerk Nuancentraining (뉘앙스 훈련)',
      '세트: ' + set.word + ' (' + set.ko + ') · ' + POS_BY[set.pos].ko,
      '보낸 시각: ' + dstr(now),
      '끝낸 단계: ' + set.levels.map(function (l) { var d = by[l.id]; return l.code + ' ' + (d ? d.s + '/' + d.t : '–'); }).join(' · ')];
    if (by.rev) o.push('세트 복습: ' + by.rev.s + '/' + by.rev.t + ' (' + dstr(by.rev.d) + ')');
    lvs.forEach(function (id) { var l = levelOf(set, id), d = by[id]; if (l && d) o = o.concat(stageLines(set, l, d)); });
    return o.join('\n');
  }
  /* 화면의 제출 칸: 제출 단추(로그인해야 켜짐), 기록 복사, 안내 줄. 닫는 </section> 은 부르는 쪽이 붙임 */
  function submitHTML(sc, title, label, sent) {
    var has = !!(sc && sc.lvs.length);
    return '<section class="st-box nu-sub"><h2 class="st-h">' + title + '</h2><div class="nu-submit">' +
      '<button class="btn pri" data-act="submit"' + (has ? ' data-portal-gate' : '') + (has && portalUser() ? '' : ' disabled') + '>' + ICON.mail + label + '</button>' +
      '<button class="btn sec" data-act="copyrec"' + (has ? '' : ' disabled') + '>' + ICON.copy + '기록 복사</button>' +
      '<p class="nu-sent" id="nu-sent">' + (sent ? '마지막으로 보낸 때: ' + dstr(sent) : '') + '</p>' +
      portalLine() +
      '<p class="nu-subnote">' + ICON.info + '<span>제출하기는 소피아 독일어학원 수강생을 위한 기능이에요. 학습 포탈에 로그인하면 누를 수 있어요.</span></p></div>';
  }
  var mFrom = null;
  function closeModal() {
    var b = document.getElementById('xp');
    M = null;
    if (!b) return;
    b.parentNode.removeChild(b);
    if (mFrom && mFrom.focus && document.body.contains(mFrom)) mFrom.focus();
    mFrom = null;
  }
  function openModal(html) {
    closeModal();
    mFrom = document.activeElement;
    var box = document.createElement('div');
    box.className = 'xp'; box.id = 'xp';
    box.innerHTML = '<div class="xp-in" role="dialog" aria-modal="true" aria-labelledby="xp-t">' + html +
      '<button class="xp-x" data-act="xpclose" aria-label="닫기">닫기</button></div>';
    document.body.appendChild(box);
    var f = box.querySelector('h2');
    if (f) { f.setAttribute('tabindex', '-1'); try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } }
  }
  var NOTICE = '<div class="nu-only"><span class="nu-only-i">' + ICON.info + '</span><div>' +
    '<b>소피아 독일어학원 수강생을 위한 기능이에요.</b>' +
    '<p>제출한 기록은 소피아 독일어학원 선생님 메일로 바로 가고, 선생님이 바꿔 쓴 문장을 읽고 첨삭해요. 학습 포탈에 로그인해야 제출할 수 있고, 학습 포탈 아이디로 제출돼요.</p>' +
    '<p>수강생이 아니어도 단어 카드, 문제, 바꿔 쓰기, 세트 복습은 모두 자유롭게 쓸 수 있어요. 기록은 「기록 복사」나 「파일로 저장」으로 보관하세요.</p>' +
    '</div></div>';
  function openSubmit() {
    var sc = scopeNow();
    if (!sc || !sc.lvs.length) return;
    var by = rec(sc.set.id), s = 0, t = 0, nrw = 0;
    sc.lvs.forEach(function (id) { var d = by[id]; s += d.s; t += d.t; nrw += (d.rw || []).length; });
    var sent = sc.lvs.length === 1 ? by[sc.lvs[0]].m : lastSent(sc.set);
    openModal('<h2 id="xp-t">선생님께 제출하기</h2>' + NOTICE +
      '<div class="nu-sum"><p class="nu-sum-t"><b lang="de">' + esc(sc.set.word) + '</b>' + esc(sc.set.ko) + ' · ' +
      esc(sc.lvs.map(function (id) { return levelOf(sc.set, id).code; }).join(', ')) + '</p>' +
      '<ul><li><span>단계</span><b>' + sc.lvs.length + '</b><small>개</small></li>' +
      '<li><span>문제</span><b>' + s + ' / ' + t + '</b><small>맞은 수</small></li>' +
      '<li><span>바꿔 쓰기</span><b>' + nrw + '</b><small>문장</small></li></ul></div>' +
      portalLine() +
      '<button class="btn pri xp-mail" data-act="send" data-portal-gate' + (portalUser() ? '' : ' disabled') + '>' + ICON.mail + '메일로 제출하기</button>' +
      '<p class="xp-msg" aria-live="polite">' + (sent ? '마지막으로 보낸 때: ' + dstr(sent) : '') + '</p>' +
      '<div class="xp-b"><button class="btn sec" data-act="copyrec">기록 복사</button><button class="btn sec" data-act="saverec">파일로 저장</button></div>' +
      '<textarea class="xp-ta" data-xp-text readonly hidden aria-label="제출 내용"></textarea>' +
      '<p class="xp-note">메일이 보내지지 않을 때는 「파일로 저장」으로 받은 파일을 선생님께 보내 주세요.</p>');
    M = sc;   /* openModal 이 먼저 닫으면서 M 을 비우므로 연 뒤에 넣음 */
  }
  function xpMsg(t, cl) {
    var m = document.querySelector('#xp .xp-msg');
    if (!m) { toast(t); return; }
    m.textContent = t;
    m.className = 'xp-msg' + (cl ? ' ' + cl : '');
  }
  function sendMail() {
    var sc = M;
    if (!sc) return;
    var u = portalUser(), nm = u ? u.id : '';
    var bt = document.querySelector('#xp [data-act="send"]');
    if (!nm) { xpMsg('학습 포탈에 로그인해야 제출할 수 있어요.', 'no'); return; }
    var done = false, now = Date.now();
    var tm = setTimeout(function () { fail('응답이 없어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); }, 60000);
    function fail(m) {
      if (done) return;
      done = true; clearTimeout(tm);
      if (bt) bt.disabled = false;
      xpMsg(m + ' 계속 안 되면 「파일로 저장」으로 받은 파일을 선생님께 보내 주세요.', 'no');
    }
    if (bt) bt.disabled = true;
    xpMsg('보내고 있어요…', '');
    var by = rec(sc.set.id), unit = unitName(sc);
    var data = JSON.stringify({ app: 'nuancentraining', format: 1, student: nm, sentAt: new Date(now).toISOString(),
      set: sc.set.id, word: sc.set.word, pos: sc.set.pos,
      stages: sc.lvs.map(function (id) {
        var l = levelOf(sc.set, id), d = by[id];
        return { lv: id, code: l.code, s: d.s, t: d.t, wrong: d.w || [], picked: d.p || {}, rw: d.rw || [], same: fresh(sc.set, l, d), doneAt: new Date(d.d).toISOString() };
      }), review: by.rev || null });
    var pl = { v: 1, kind: 'modelltest', app: 'lehrwerk', appName: 'Nuancentraining ' + unit, exam: 'Lehrwerk Nuancentraining', mt: unit, module: '학습 기록',
      name: nm, finished: dstr(now), used: '-', byTime: false, body: reportText(sc.set, sc.lvs, nm, now), speaking: null,
      count: sc.lvs.length, data: data, page: location.href.split('#')[0] };
    try {
      fetch(SUBMIT_URL, { method: 'POST', body: JSON.stringify(pl) }).then(function (r) { return r.json(); }).then(function (j) {
        if (done) return;
        if (!j || !j.ok) { fail((j && j.message) || '보내지 못했어요.'); return; }
        done = true; clearTimeout(tm);
        if (bt) bt.disabled = false;
        var P = rec(sc.set.id);
        sc.lvs.forEach(function (id) { if (P[id]) P[id].m = now; });
        P.sent = now;
        saveRec(sc.set.id, P);
        xpMsg(dstr(now) + ' 선생님께 메일로 제출했어요.', 'ok');
        var e = document.getElementById('nu-sent');
        if (e) e.textContent = '마지막으로 보낸 때: ' + dstr(now);
      }, function () { fail('서버에 연결하지 못했어요.'); });
    } catch (e) { fail('이 브라우저에서는 보낼 수 없어요.'); }
  }
  function recText(sc) { var u = portalUser(); return reportText(sc.set, sc.lvs, u ? u.id : '학생', Date.now()); }
  function fallbackCopy(txt) {
    var ta = document.querySelector('#xp [data-xp-text]');
    if (ta) { ta.hidden = false; ta.value = txt; ta.focus(); ta.select(); xpMsg('아래 내용을 길게 눌러 복사하세요.'); return; }
    var t = document.createElement('textarea'), ok = false;
    t.value = txt; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(t);
    xpMsg(ok ? '기록을 복사했어요.' : '복사하지 못했어요.', ok ? 'ok' : 'no');
  }
  function copyRec() {
    var sc = M || scopeNow();
    if (!sc || !sc.lvs.length) return;
    var txt = recText(sc);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { xpMsg('기록을 복사했어요.', 'ok'); }, function () { fallbackCopy(txt); });
    } else fallbackCopy(txt);
  }
  function saveFile() {
    var sc = M || scopeNow();
    if (!sc || !sc.lvs.length) return;
    var u = portalUser(), nm = u ? u.id : '학생', txt = recText(sc);
    try {
      var b = new Blob([txt], { type: 'text/plain;charset=utf-8' }), url = URL.createObjectURL(b), a = document.createElement('a'), dd = new Date();
      a.href = url;
      a.download = (nm + ' Nuancentraining ' + unitName(sc) + ' ' + dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()))
        .replace(/[\\/:*?"<>|_·]+/g, ' ').replace(/\s+/g, ' ').trim() + '.txt';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      xpMsg('파일을 저장했어요. 이 파일을 선생님께 보내세요.', 'ok');
    } catch (e) { fallbackCopy(txt); }
  }

  /* ───────── 결과 ───────── */
  function resHTML() {
    var nq = S.qs.length, nr = S.rws.length, rok = 0;
    S.rws.forEach(function (w, i) { if (S.rw[i] && S.rw[i].ok) rok++; });
    var wrong = [];
    S.qs.forEach(function (q, i) {
      var a = S.q[i]; if (!a || a.ok) return;
      wrong.push('<li><p class="t"><span class="no">' + (i + 1) + '번</span>' + KIND[q.type] + '<span class="nu-tag">' + TAG[q.tag].ko + '</span></p>' +
        '<p class="d mine"><span class="l">고른 답</span><span lang="de">' + esc(pickedText(q, a)) + '</span></p>' +
        '<p class="d model"><span class="l">정답</span><span lang="de">' + esc(rightText(q)) + '</span></p>' +
        '<p class="e">' + esc(q.exp) + '</p></li>');
    });
    var h = '<div class="score"><div><b>' + S.score + ' / ' + nq + '</b> <span>문제</span></div>' +
      '<span>' + (S.kind === 'review' ? '세트 복습' : '바꿔 쓰기 ' + nr + '문장 중 ' + rok + '문장에 목표 단어') + '</span></div>' +
      '<section class="st-box"><h2 class="st-h">다시 볼 문제</h2>' +
      (wrong.length ? '<ul class="nu-rl">' + wrong.join('') + '</ul><p class="nu-note">틀린 문제는 세트 복습에서 먼저 나와요.</p>' : '<p class="nu-allok">틀린 문제가 없어요.</p>') + '</section>';
    if (S.kind === 'review') return h;
    var rws = S.rws.map(function (w, i) {
      var r = S.rw[i] || {};
      return '<li><p class="t"><span class="' + (r.ok ? 'ok' : 'no') + '">' + (r.ok ? '목표 단어 있음' : '목표 단어 없음') + '</span></p>' +
        '<p class="d mine"><span class="l">내 문장</span><span lang="de">' + esc(r.text || '(쓰지 않음)') + '</span></p>' +
        '<p class="d model"><span class="l">모범 문장</span><span lang="de">' + w.model + '</span></p></li>';
    }).join('');
    var u = portalUser(), d = rec(S.set.id)[S.lv.id] || {};
    return h + '<section class="st-box"><h2 class="st-h">바꿔 쓰기</h2><ul class="nu-rl">' + rws + '</ul></section>' +
      submitHTML(scopeNow(), '선생님께 제출하기', '선생님께 제출하기', d.m) +
      '<details class="nu-det"><summary>제출될 내용 미리 보기</summary><pre class="nu-pre">' +
      esc(reportText(S.set, [S.lv.id], u ? u.id : '(학습 포탈 아이디)', Date.now())) + '</pre></details></section>';
  }
  function resFoot() {
    if (S.kind === 'review') return btn('sec', 'retry', '다시 풀기') + '<button class="btn pri" data-go="set:' + S.set.id + '">세트로 돌아가기</button>';
    var nx = S.set.levels[S.idx + 1];
    return btn('sec', 'retry', '다시 풀기') +
      (nx ? '<button class="btn pri" data-go="run:' + S.set.id + ':' + nx.id + '">다음 단계 ' + esc(nx.code) + '</button>'
          : '<button class="btn pri" data-go="set:' + S.set.id + '">세트로 돌아가기</button>');
  }

  /* ───────── 동작 ───────── */
  function showFb() {
    var fb = document.getElementById('fb');
    if (fb && fb.scrollIntoView) { try { fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { fb.scrollIntoView(false); } }
  }
  function act(name, el) {
    if (!S) return;
    var st = S.steps[S.pos], q, i = st.i, w;
    if (name === 'next') {
      if (st.k === 'q' && !S.q[i]) return;
      if (st.k === 'rw' && !(S.rw[i] && S.rw[i].done)) return;
      if (S.pos < S.steps.length - 1) { S.pos++; renderRun(true); updateProg(); window.scrollTo(0, 0); }
    } else if (name === 'prev') {
      if (S.pos > 0 && (S.steps[S.pos - 1].k === 'card' || S.steps[S.pos - 1].k === 'recap')) { S.pos--; renderRun(true); updateProg(); window.scrollTo(0, 0); }
    } else if (name === 'pick' && st.k === 'q') {
      q = S.qs[i]; if (S.q[i]) return;
      var orig = S.perm[i][+el.getAttribute('data-i')];
      S.q[i] = { pick: orig, ok: orig === q.ans };
      renderRun(false); showFb();
    } else if (name === 'ordadd' && st.k === 'q') {
      q = S.qs[i]; w = el.getAttribute('data-w'); S.ord[i] = S.ord[i] || [];
      if (S.ord[i].indexOf(w) < 0 && S.ord[i].length < q.items.length) S.ord[i].push(w);
      renderRun(false);
    } else if (name === 'ordrem' && st.k === 'q') {
      w = el.getAttribute('data-w'); S.ord[i] = (S.ord[i] || []).filter(function (x) { return x !== w; });
      renderRun(false);
    } else if (name === 'ordcheck' && st.k === 'q') {
      q = S.qs[i]; var cur = S.ord[i] || [];
      if (cur.length < q.items.length) return;
      S.q[i] = { order: cur.slice(), ok: cur.join('|') === q.order.join('|') };
      renderRun(false); showFb();
    } else if (name === 'rwcheck' && st.k === 'rw') {
      var ta = document.getElementById('rw-ta'), text = ta ? ta.value.replace(/\s+/g, ' ').trim() : '';
      if (text.split(' ').length < 3) { toast('문장 전체를 먼저 써 주세요.'); if (ta) ta.focus(); return; }
      S.rw[i] = { text: text, ok: hasKey(text, S.rws[i].key), done: true };
      renderRun(false); showFb();
    } else if (name === 'retry') {
      if (S.kind === 'review') startReview(S.set); else startStage(S.set, S.lv, true);
      hRepl(pathOf({ v: 'run', set: S.set.id, lv: S.kind === 'review' ? 'review' : S.lv.id }));
      renderRun(true); updateProg(); window.scrollTo(0, 0);
    }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-go],[data-tab],[data-act]') : null;
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-go')) {
      var g = t.getAttribute('data-go').split(':');
      if (g[0] === 'cover') go({ v: 'cover' });
      else if (g[0] === 'sets') go({ v: 'sets' });
      else if (g[0] === 'set') go({ v: 'set', set: g[1] });
      else if (g[0] === 'run') go({ v: 'run', set: g[1], lv: g[2] });
      return;
    }
    if (t.hasAttribute('data-tab')) {
      state.tab = t.getAttribute('data-tab'); renderSets();
      hRepl(pathOf({ v: 'sets' }));
      return;
    }
    var a = t.getAttribute('data-act');
    if (a === 'words') toggleWords();
    else if (a === 'by') groupBy(t.getAttribute('data-by'));
    else if (a === 'submit') openSubmit();
    else if (a === 'send') sendMail();
    else if (a === 'copyrec') copyRec();
    else if (a === 'saverec') saveFile();
    else if (a === 'xpclose') closeModal();
    else act(a, t);
  });
  /* 바꿔 쓰기에 쓰던 글도 적어 둠(확인을 누르기 전에 페이지가 새로 불러와져도 남게) */
  document.addEventListener('input', function (e) {
    var t = e.target, st = S && S.steps[S.pos];
    if (!st || !t || t.id !== 'rw-ta' || st.k !== 'rw' || (S.rw[st.i] && S.rw[st.i].done)) return;
    S.draft[st.i] = t.value; keepRun();
  });
  /* 제출 창: 바깥을 누르거나 Esc 를 누르면 닫음 */
  document.addEventListener('click', function (e) { if (e.target && e.target.id === 'xp') closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  enter(parse());
})();
