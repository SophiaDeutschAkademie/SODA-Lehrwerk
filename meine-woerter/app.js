/* SODA MEINE WÖRTER · 내 단어 — Sophia Deutsch Akademie
   독해 · 듣기 · 검색에서 담은 단어를 모아 보고, 오늘 복습(../wiederholung/)에서 1일 · 3일 · 7일 뒤에 다시 확인합니다.
   저장과 일정은 ../assets/lern/core.js(SodaLern.mw · SodaLern.q)에 있습니다. 저장 칸은 localStorage soda-woerter:v1.

   단어가 들어오는 길
     Lesetraining 어휘 탭의 별 단추(lesetraining/assets/app.js) · 검색 결과의 별 단추(suche/app.js) · 이 화면의 「직접 담기」
     Hörtraining 에서 체크한 단어: 그 앱의 기록(listening-loop-history-soda-hoertraining 의 words)을 읽어 이 화면에서 고른 것을 담습니다.
       낱말 뜻은 hoer/<지문 id>.json 에서 받습니다(tools/lern_build.py hoer 가 hoertraining/index.html 에서 만듦).
       가져온 표시: soda-woerter:v1 의 imp.hoer = 여기까지 살펴본 기록의 시각 */
(function () {
  'use strict';
  var L = window.SodaLern, U = window.SodaLernUI;
  if (!L || !U) return;
  var MW = L.mw, ICON = U.ICON, esc = L.esc, obj = L.obj, arr = L.arr, num = L.num;
  var app = document.getElementById('app');
  var HK = 'listening-loop-history-soda-hoertraining', FIRST_DAYS = 30;
  var state = { filter: 'all', q: '', hoer: null, hoerOpen: false, hoerAll: false, addOpen: false, pick: {} };
  var SRCN = { lese: 'Lesetraining', hoer: 'Hörtraining', suche: '검색', vokalab: 'Vokalab' };

  window.SODA_SYNC_BUSY = function () { return L.busy(); };
  window.SODA_SYNC_RELOAD = function () { var a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.value) return false; render(); return true; };

  function stageChip(w, T) {
    if (w.stage >= L.DONE) return '<span class="chip ok">익힘</span>';
    return '<span class="chip' + (w.due <= T ? '' : ' g') + '">' + (w.due <= T ? '오늘 복습' : L.inDays(w.due) + ' 복습') + '</span>';
  }
  function words() {
    var T = L.today(), all = MW.list(), q = MW.norm(state.q);
    var c = { all: all.length, due: 0, done: 0 };
    all.forEach(function (w) { if (w.stage >= L.DONE) c.done++; else if (w.due <= T) c.due++; });
    var list = all.filter(function (w) {
      if (state.filter === 'due' && !(w.stage < L.DONE && w.due <= T)) return false;
      if (state.filter === 'done' && w.stage < L.DONE) return false;
      if (q && MW.norm(w.de + ' ' + w.ko).indexOf(q) < 0) return false;
      return true;
    });
    return { c: c, list: list, T: T };
  }
  function rowHTML(w, T) {
    var src = w.ref || SRCN[w.src] || '';
    return '<li class="mw-row" data-id="' + esc(w.id) + '"><div class="mw-main"><p class="mw-de" lang="de">' + esc(w.de) + '</p>' +
      '<p class="mw-ko">' + (w.ko ? esc(w.ko) : '<span class="note">뜻 없음</span>') + '</p>' +
      (w.ex ? '<p class="mw-ex" lang="de">' + esc(w.ex) + '</p>' + (w.exko ? '<p class="mw-exko">' + esc(w.exko) + '</p>' : '') : '') +
      '<p class="mw-meta">' + stageChip(w, T) + (src ? (w.url ? '<a class="mw-src" href="' + esc(L.href(w.url)) + '">' + esc(src) + '</a>' : '<span class="mw-src">' + esc(src) + '</span>') : '') +
      '<span class="mw-t">' + L.ago(w.t) + '에 담음</span></p></div>' +
      '<button type="button" class="mw-del" data-act="del" aria-label="' + esc(w.de) + ' 지우기" title="지우기">' + ICON.trash + '</button></li>';
  }

  /* ───────── Hörtraining 에서 체크한 단어 ───────── */
  function hoerCandidates() {
    var H = arr(L.get(HK)), mark = MW.marked('hoer'), from = state.hoerAll ? 0 : (mark || (L.now() - FIRST_DAYS * 86400000)), seen = {}, out = [], older = 0, have = MW.load();
    var known = {};
    Object.keys(have.w).forEach(function (id) { known[MW.norm(have.w[id].de)] = 1; });
    H.forEach(function (r) {
      r = obj(r);
      var t = num(r.ts), id = String(r.itemId || '');
      if (!t || !/^[a-z0-9-]{3,60}$/.test(id) || !Array.isArray(r.words)) return;
      r.words.forEach(function (w) {
        w = String(w || '').trim();
        var k = MW.norm(w);
        if (!k || k.length > 60 || seen[k] || known[k]) return;
        if (t <= from) { if (!mark && !seen[k]) { seen[k] = 1; older++; } return; }
        seen[k] = 1;
        out.push({ w: w, item: id, t: t, label: [r.sectionLabel, r.topic].filter(Boolean).join(' · ') });
      });
    });
    return { list: out, older: older, last: H.length ? Math.max.apply(null, H.map(function (r) { return num(obj(r).ts); })) : 0 };
  }
  var vocabCache = {};
  function vocab(item) {
    if (!vocabCache[item]) vocabCache[item] = U.fetchJSON('hoer/' + item + '.json').then(function (j) { return obj(j); }, function () { return {}; });
    return vocabCache[item];
  }
  function lookup(V, w) {
    var v = obj(V.v), k = obj(V.k), key = k[w] || k[w.toLowerCase()] || (v[w] ? w : null);
    if (!key) { Object.keys(v).some(function (x) { if (x.toLowerCase() === w.toLowerCase()) { key = x; return true; } return false; }); }
    var e = key ? arr(v[key]) : null, ex = e && typeof e[1] === 'number' ? arr(arr(V.s)[e[1]]) : [];
    return e && e[0] ? { ko: String(e[0]), ex: String(ex[0] || ''), exko: String(ex[1] || '') } : null;
  }
  function loadHoer() {
    var c = hoerCandidates();
    state.hoer = { list: c.list, older: c.older, last: c.last, ready: !c.list.length };
    if (!c.list.length) return;
    var items = {};
    c.list.forEach(function (x) { items[x.item] = 1; });
    Promise.all(Object.keys(items).map(function (id) { return vocab(id).then(function (V) { items[id] = V; }); })).then(function () {
      c.list.forEach(function (x) { var V = items[x.item], hit = lookup(obj(V), x.w); x.m = hit; x.lv = obj(V).lv || ''; x.title = obj(V).t || ''; if (state.pick[x.w] === undefined) state.pick[x.w] = !!hit; });
      state.hoer.ready = true;
      render();
    });
  }
  function hoerHTML() {
    var h = state.hoer;
    if (!h || !h.list.length) return '';
    var n = h.list.filter(function (x) { return state.pick[x.w]; }).length;
    var chips = !h.ready ? '<p class="note">낱말 뜻을 받고 있어요…</p>' : '<ul class="mw-cand">' + h.list.map(function (x, i) {
      return '<li><button type="button" class="mw-c" data-act="pick" data-i="' + i + '" aria-pressed="' + !!state.pick[x.w] + '">' +
        '<b lang="de">' + esc(x.w) + '</b><span>' + (x.m ? esc(x.m.ko) : '뜻이 등록되지 않은 낱말') + '</span></button></li>';
    }).join('') + '</ul>';
    return '<section class="card mw-hoer"><div class="card-h">Hörtraining에서 체크한 단어 <small>' + h.list.length + '개</small></div>' +
      '<p class="note">듣기 훈련에서 뜻을 눌러 본 단어예요. 담을 단어를 고르세요. 고른 단어는 내일부터 오늘 복습에 나와요.' +
      (h.older ? ' ' + FIRST_DAYS + '일보다 오래된 기록의 단어 ' + h.older + '개는 넣지 않았어요. <button type="button" class="lnk" data-act="hall">모두 보기</button>' : '') + '</p>' +
      (state.hoerOpen || h.list.length <= 12 ? chips : '<p class="mw-more"><button type="button" class="lnk" data-act="hopen">단어 ' + h.list.length + '개 펼쳐 보기</button></p>') +
      '<div class="actions"><button type="button" class="btn pri sm" data-act="himport"' + (h.ready && n ? '' : ' disabled') + '>' + ICON.plus + '고른 단어 ' + n + '개 담기</button>' +
      '<button type="button" class="btn sec sm" data-act="hskip">담지 않기</button></div></section>';
  }
  function hoerDone(msg) {
    MW.mark('hoer');
    state.hoer = null; state.pick = {}; state.hoerOpen = false; state.hoerAll = false;
    L.q.scanSave();
    render();
    if (msg) U.toast(msg);
  }

  /* ───────── 화면 ───────── */
  function render() {
    L.q.scanSave();
    var W = words(), c = W.c, keep = document.activeElement && document.activeElement.id;
    var fb = function (id, label, n) { return '<button type="button" class="tg-b" data-act="filter" data-f="' + id + '" aria-pressed="' + (state.filter === id) + '">' + label + '<small>' + n + '</small></button>'; };
    var list = W.list.length ? '<ul class="mw-list">' + W.list.map(function (w) { return rowHTML(w, W.T); }).join('') + '</ul>'
      : c.all ? '<div class="empty">조건에 맞는 단어가 없어요.</div>'
      : '<div class="empty"><b>아직 담은 단어가 없어요</b>독해 훈련의 어휘 탭이나 검색 결과에서 별 단추를 누르면 여기에 모여요. 듣기 훈련에서 체크한 단어도 이 화면에서 담을 수 있어요.' +
        '<div class="actions"><a class="btn sec sm" href="' + L.base + 'lesetraining/">독해 훈련</a><a class="btn sec sm" href="' + L.base + 'hoertraining/">듣기 훈련</a><a class="btn sec sm" href="' + L.base + 'suche/">검색</a></div></div>';
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + U.top('SODA MEINE WÖRTER', L.base + '#inhalt') + U.nav('woerter') +
      '<header class="sec-h"><span class="kicker">MEINE WÖRTER</span><h1>내 단어</h1>' +
      '<p>읽고 듣다가 만난 모르는 단어를 담아 두는 곳이에요. 담은 단어는 오늘 복습에서 1일 · 3일 · 7일 뒤에 다시 나와요.</p></header>' +
      (c.all ? '<div class="stats mw-stats"><div class="stat"><b>' + c.all + '</b><span>담은 단어</span></div>' +
        '<a class="stat' + (c.due ? ' is-due' : '') + '" href="' + L.base + 'wiederholung/"><b>' + c.due + '</b><span>오늘 복습할 단어' + (c.due ? ' · 복습하러 가기' : '') + '</span></a>' +
        '<div class="stat"><b>' + c.done + '</b><span>익힌 단어</span></div></div>' : '') +
      hoerHTML() +
      '<details class="card mw-add"' + (state.addOpen ? ' open' : '') + '><summary>' + ICON.plus + '직접 담기</summary><form id="mw-form" autocomplete="off">' +
      '<label><span>독일어</span><input id="mw-de" type="text" lang="de" maxlength="200" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="der Dorfladen" required></label>' +
      '<label><span>뜻</span><input id="mw-ko" type="text" maxlength="300" placeholder="마을 가게"></label>' +
      '<label><span>예문 <small>없어도 돼요</small></span><input id="mw-ex" type="text" lang="de" maxlength="400" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Der Dorfladen ist jeden Tag geöffnet."></label>' +
      '<div class="actions"><button type="submit" class="btn pri sm">담기</button></div></form></details>' +
      (c.all ? '<div class="mw-tools"><div class="tg" role="group" aria-label="단어 거르기">' + fb('all', '전체', c.all) + fb('due', '오늘 복습', c.due) + fb('done', '익힘', c.done) + '</div>' +
        '<label class="mw-find"><span class="vh">단어 찾기</span>' + ICON.find + '<input id="mw-q" type="search" placeholder="단어 찾기" value="' + esc(state.q) + '"></label></div>' : '') +
      '<div id="mw-listbox">' + list + '</div>' +
      (c.all ? '<p class="mw-foot"><button type="button" class="lnk" data-act="copy">단어 목록 복사</button></p>' : '') +
      '<p class="foot-note">단어는 이 브라우저에 저장돼요. 학습 포탈이나 회원으로 로그인하면 다른 기기에서도 이어져요. 지운 단어는 오늘 복습에서도 빠져요.</p></main>';
    lastSig = sig();
    if (keep === 'mw-q') { var q = document.getElementById('mw-q'); if (q) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (e) {} } }
  }
  function renderList() {
    var W = words(), box = document.getElementById('mw-listbox');
    if (box) box.innerHTML = W.list.length ? '<ul class="mw-list">' + W.list.map(function (w) { return rowHTML(w, W.T); }).join('') + '</ul>' : '<div class="empty">조건에 맞는 단어가 없어요.</div>';
  }

  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act'), h = state.hoer;
    if (act === 'filter') { state.filter = b.getAttribute('data-f'); render(); }
    else if (act === 'del') {
      var li = b.closest('.mw-row'), id = li && li.getAttribute('data-id'), w = obj(MW.load().w[id]);
      if (!id) return;
      MW.remove(id);
      render();
      U.toast('「' + (w.de || '') + '」를 지웠어요.');
    }
    else if (act === 'pick' && h) { var x = h.list[+b.getAttribute('data-i')]; if (x) { state.pick[x.w] = !state.pick[x.w]; state.hoerOpen = true; render(); } }
    else if (act === 'hopen') { state.hoerOpen = true; render(); }
    else if (act === 'hall') { state.hoerAll = true; state.hoerOpen = true; loadHoer(); render(); }
    else if (act === 'hskip') hoerDone('담지 않았어요. 다음에 체크한 단어부터 다시 보여 드려요.');
    else if (act === 'himport' && h) {
      var n = 0;
      h.list.forEach(function (x2) {
        if (!state.pick[x2.w]) return;
        var m = x2.m || {};
        var r = MW.add({ de: x2.w, ko: m.ko || '', ex: m.ex || '', exko: m.exko || '', src: 'hoer', ref: 'Hörtraining' + (x2.lv ? ' ' + x2.lv : '') + (x2.title ? ' · ' + x2.title : ''), url: 'hoertraining/' });
        if (r && r.added) n++;
      });
      hoerDone('단어 ' + n + '개를 담았어요.');
    }
    else if (act === 'copy') {
      var txt = MW.list().map(function (w2) { return w2.de + '\t' + w2.ko + (w2.ex ? '\t' + w2.ex : ''); }).join('\n');
      var ok = function () { U.toast('단어 목록을 복사했어요.'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { U.toast('복사하지 못했어요.'); });
      else U.toast('이 브라우저에서는 복사할 수 없어요.');
    }
  });
  app.addEventListener('submit', function (e) {
    if (e.target.id !== 'mw-form') return;
    e.preventDefault();
    var de = document.getElementById('mw-de'), ko = document.getElementById('mw-ko'), ex = document.getElementById('mw-ex');
    if (!de.value.trim()) { de.focus(); return; }
    var r = MW.add({ de: de.value, ko: ko.value, ex: ex.value, ref: '직접 담은 단어' });
    state.addOpen = true;
    render();
    U.toast(r && r.added ? '담았어요. 내일부터 오늘 복습에 나와요.' : '이미 담은 단어예요.');
    var d2 = document.getElementById('mw-de'); if (d2) d2.focus();
  });
  app.addEventListener('input', function (e) { if (e.target.id === 'mw-q') { state.q = e.target.value; renderList(); } });
  app.addEventListener('toggle', function (e) { if (e.target.classList && e.target.classList.contains('mw-add')) state.addOpen = e.target.open; }, true);
  /* 다른 기기에서 받은 내용이 있을 때만 다시 그립니다 */
  var lastSig = '';
  function sig() { var o = MW.load(); return Object.keys(o.w).length + '|' + o.n + '|' + L.q.due().n; }
  window.addEventListener('soda-sync', function () {
    var a = document.activeElement, s2 = sig();
    if (s2 === lastSig || (a && /^(INPUT|TEXTAREA)$/.test(a.tagName))) return;
    render();
  });

  render();
  loadHoer();
  if (state.hoer && !state.hoer.list.length) state.hoer = null; else render();
})();
