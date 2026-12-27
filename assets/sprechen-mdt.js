/* Modelltest 제출에 함께 들어가는 말하기 실전 연습 기록 (2026-12-27)
 *
 * SODA-Goethe · SODA-TELC의 디지털 시험과 페이퍼 목록, 이 저장소의 dtz/가 모두 /SODA-Lehrwerk/assets/sprechen-mdt.js 하나를 불러 씁니다(사본을 두지 않습니다).
 * 말하기 앱(sprechen/index.html의 saveMdt)은 시험마다 제출용 글을 localStorage 'soda-sprechen:mdt:<시험 id>'에 적어 둡니다.
 *   { v, user, exam, label, teile, updated, text, parts: [[Teil, 그 Teil의 마지막 연습·평가 시각(UTC), text 안의 시작, 끝], …] }
 *
 * SodaSp.ready(id, cb)      그 글이 없거나 연습 기록('soda-sprechen:u:<말하기 계정>')보다 오래되었으면, 말하기 앱을 보이지 않는 창으로 열어(?mdt=1)
 *                           글을 적게 한 뒤 cb를 부릅니다. 말하기 앱에 로그인하지 않아도 됩니다. 이미 있으면 바로 부릅니다.
 * SodaSp.rec(id)            제출에 넣을 { label, teile, user, updated, text } 또는 null. 앞서 보낸 Teil은 빼고, 모두 보냈으면 어느 메일에 있는지만 적습니다.
 * SodaSp.sent(id, rec, name) 제출이 끝났을 때 부릅니다. 이번에 보낸 Teil을 'soda-sprechen:mdt-sent:<시험 id>'에 적습니다. name: 어느 제출이었는지(Lesen, 풀이 PDF …)
 * SodaSp.line(id)           제출 상자에 보일 한 줄(글자만)
 *
 * 이 파일을 불러오지 못하면 각 페이지는 예전처럼 저장된 글을 그대로 보냅니다. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.SodaSp) return;
  var APP = '/SODA-Lehrwerk/sprechen/?mdt=1';
  var KU = 'soda-sprechen:u:', KM = 'soda-sprechen:mdt:', KS = 'soda-sprechen:mdt-sent:';
  function get(k) { try { return JSON.parse(W.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function flat(s) { s = String(s == null ? '' : s); try { s = s.normalize('NFC'); } catch (e) {} return s.toLowerCase().replace(/\s+/g, ''); }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function nowStr() { var d = new Date(); return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + ':' + two(d.getMinutes()); }

  /* 학습 포탈에 로그인한 학생의 말하기 계정. 말하기 계정을 모르면(포탈에 연결되지 않음) 이 브라우저에 기록이 하나뿐일 때만 그것을 씁니다. */
  function owner() {
    var s = get('soda-portal:session'), all = [], i, j, k, want;
    try { for (i = 0; i < W.localStorage.length; i++) { k = W.localStorage.key(i); if (k && k.indexOf(KU) === 0) all.push(k.slice(KU.length)); } } catch (e) {}
    if (!s || !all.length) return '';
    want = [s.sp && s.sp.id, s.id, s.name];
    for (i = 0; i < want.length; i++) if (want[i]) for (j = 0; j < all.length; j++) if (flat(all[j]) === flat(want[i])) return all[j];
    return !(s.sp && s.sp.id) && all.length === 1 ? all[0] : '';
  }
  /* 저장된 글이 지금 로그인한 학생의 것인지. 같은 기기를 쓴 다른 학생의 글은 보내지도 보이지도 않습니다. 로그인 전에는 가리지 않습니다(제출은 로그인해야 됩니다). */
  function mine(user) {
    var s = get('soda-portal:session'), a = s && [s.sp && s.sp.id, s.id, s.name], i;
    if (!s) return true;
    for (i = 0; i < a.length; i++) if (a[i] && flat(a[i]) === flat(user)) return true;
    return !(s.sp && s.sp.id) && flat(owner()) === flat(user);
  }
  /* 연습 기록에서 Teil마다 마지막 연습·평가 시각. 말하기 앱의 mdtAt과 같은 계산입니다. */
  function times(ex) {
    var out = {}, n;
    for (n in ex) {
      var r = ex[n], m = 0;
      ((r && r.attempts) || []).forEach(function (a) {
        if (!a || !a.turns || !a.turns.some(function (x) { return x.role === 'student'; })) return;
        m = Math.max(m, (Date.parse(a.startedAt) || 0) + (a.durationSec || 0) * 1000);
      });
      if (!m) continue;
      if (r.evaluatedAt) m = Math.max(m, Date.parse(r.evaluatedAt) || 0);
      out[n] = new Date(Math.floor(m / 1000) * 1000).toISOString();
    }
    return out;
  }
  function need(id) {
    var u = owner(), r = u && get(KU + u), ex = r && r.ex && r.ex[id], o, L, n;
    if (!ex) return false;
    L = times(ex); o = get(KM + id);
    for (n in L) {
      if (!o || !o.text || !o.parts || flat(o.user) !== flat(u)) return true;
      if (!o.parts.some(function (p) { return String(p[0]) === String(n) && p[1] === L[n]; })) return true;
    }
    return false;
  }

  var jobs = {}, tries = {};
  function ready(id, cb) {
    cb = cb || function () {};
    if (!id || !D.body || (tries[id] || 0) > 1 || !need(id)) { cb(); return; }
    if (jobs[id]) { jobs[id].push(cb); return; }
    jobs[id] = [cb]; tries[id] = (tries[id] || 0) + 1;
    var f = D.createElement('iframe'), end = false, timer;
    function fin() {
      if (end) return; end = true; clearTimeout(timer);
      var l = jobs[id]; delete jobs[id];
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 0);
      l.forEach(function (c) { c(); });
    }
    f.title = '말하기 연습 기록 준비'; f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
    f.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;border:0;visibility:hidden';
    f.onload = function () { try { f.contentWindow.sodaMdt(owner(), id); } catch (e) {} fin(); };
    f.onerror = fin;
    timer = setTimeout(fin, 15000);
    f.src = APP; D.body.appendChild(f);
  }

  /* 저장된 글과 보낸 기록을 견줍니다. neu: 아직 보내지 않은 Teil, alt: 앞서 보낸 Teil */
  function state(id) {
    var o = id && get(KM + id), s, ps, neu = [], alt = [];
    if (!o || !o.text || !mine(o.user)) return null;
    s = get(KS + id); if (!s || flat(s.user) !== flat(o.user)) s = null;
    ps = o.parts || (o.teile || []).map(function (t) { return [t, 'alt ' + o.updated, 0, 0]; });
    ps.forEach(function (p) { var q = s && s.teile && s.teile[p[0]]; if (q && q[0] === p[1]) alt.push([p[0], q[1], q[2]]); else neu.push(p); });
    return { o: o, s: s, neu: neu, alt: alt };
  }
  function mails(alt, name) {   // [[Teil, 보낸 때, 이름], …] → 메일마다(name이면 이름마다) 한 묶음
    var by = [];
    alt.forEach(function (a) { var k = (name ? '' : a[1] + '|') + a[2], g = by.filter(function (x) { return x.k === k; })[0]; if (g) g.t.push(a[0]); else by.push({ k: k, at: a[1], in: a[2], t: [a[0]] }); });
    return by;
  }
  function rec(id) {
    var st = state(id), o, text, old;
    if (!st) return null;
    o = st.o;
    old = mails(st.alt).map(function (g) { return 'Teil ' + g.t.join(', ') + ': ' + g.at + '에 보낸 「' + g.in + '」 메일'; });
    if (!st.neu.length) {
      return { label: o.label || '', teile: [st.alt.map(function (a) { return a[0]; }).join(', ') + ': 앞서 보낸 메일에'], user: o.user || '', updated: o.updated || '', _neu: [],
        text: '이 Modelltest의 말하기 기록은 앞서 보낸 메일에 있습니다. 그 뒤로 새로 한 연습과 평가는 없습니다.\n' + old.join('\n') };
    }
    if (!st.alt.length || !o.parts) text = o.text;
    else text = o.text.slice(0, o.parts[0][2]) + '\n앞서 보낸 기록은 뺐습니다. ' + old.join(' · ') + st.neu.map(function (p) { return o.text.slice(p[2], p[3]); }).join('');
    return { label: o.label || '', teile: st.neu.map(function (p) { return p[0]; }), user: o.user || '', updated: o.updated || '', text: text, _neu: st.neu.map(function (p) { return [p[0], p[1]]; }) };
  }
  function sent(id, r, name) {
    if (!id || !r || !r._neu || !r._neu.length) return;
    var s = get(KS + id), at = nowStr();
    if (!s || flat(s.user) !== flat(r.user) || !s.teile) s = { v: 1, user: r.user, teile: {} };
    r._neu.forEach(function (p) { s.teile[p[0]] = [p[1], at, name || '제출']; });
    try { W.localStorage.setItem(KS + id, JSON.stringify(s)); } catch (e) {}
  }
  function line(id) {
    var st = state(id);
    if (!st) return '말하기 기록: 이 브라우저에는 이 Modelltest의 말하기 연습 기록이 없습니다.';
    var old = mails(st.alt, true).map(function (g) { return 'Teil ' + g.t.join(', ') + ' 기록은 앞서 「' + g.in + '」 메일로 보냈습니다.'; }).join(' ');
    if (!st.neu.length) return '말하기 기록: ' + old + ' 새로 연습하면 다음 제출에 들어갑니다.';
    return '말하기 기록 포함: Teil ' + st.neu.map(function (p) { return p[0]; }).join(', ') + ' (' + (st.o.user || '') + ' · ' + String(st.o.updated || '').slice(0, 10) + ')' + (old ? ' · ' + old : '');
  }
  W.SodaSp = { ready: ready, rec: rec, sent: sent, line: line };
})();
