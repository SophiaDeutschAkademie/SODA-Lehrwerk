/* 눈치코치 · 서버와 주고받기(tools/coach/server/worker.js). 코치의 기록(soda-coach:v1)을 계정마다 하나 저장해 다른 기기에서 이어 하고, 코치에게 묻는 말을 보냅니다.
   서버가 안 되면 조용히 이 브라우저의 기록만 씁니다. localStorage 'soda-coach:net' = { sid, tok, exp, rev, d(아직 못 보낸 것이 있음) } */
(function (W, D) {
  'use strict';
  var L = W.SodaLern, P = W.SodaCoachPlan.init(L, W.SodaCoachData), API = W.SODA_COACH_API || 'https://soda-coach.windschlaf.workers.dev', NK = 'soda-coach:net', off = 0, tm = 0, busy = null, again = 0;
  function sess() { try { var s = JSON.parse(W.localStorage.getItem('soda-portal:session') || 'null'); return s && s.sid && s.k && s.exp > Date.now() ? s : null; } catch (e) { return null; } }
  function net() { var s = sess(), n = L.obj(L.get(NK)); return !s ? null : n.sid === s.sid ? n : { sid: s.sid, rev: 0, old: n.sid || '' }; }
  function put(n) { L.set(NK, n); }
  function post(p, o, ms, keep) {
    var c = W.AbortController ? new AbortController() : null, t = c && setTimeout(function () { c.abort(); }, ms || 12000);
    return fetch(API + '/' + p, { method: 'POST', body: JSON.stringify(o), signal: c ? c.signal : undefined, keepalive: !!keep, credentials: 'omit' }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { clearTimeout(t); return { s: r.status, j: j }; }); }, function (e) { clearTimeout(t); throw e; });
  }
  function token(fresh) {
    var n = net(), s = sess(); if (!n || off) return Promise.reject(new Error('off')); if (!fresh && n.tok && n.exp > Date.now() + 6e4) return Promise.resolve(n.tok);
    return post('in', { sid: s.sid, k: s.k }).then(function (r) { if (r.s !== 200) { if (r.s === 401 || r.s === 403) off = 1; throw new Error('in ' + r.s); } n = net(); if (!n) throw new Error('off'); n.tok = r.j.tok; n.exp = r.j.exp; if (!n.old) put(n); else { swap(n); } return n.tok; });
  }
  /* 이 브라우저에서 다른 계정이 코치를 썼으면 그 기록은 옆에 두고 새로 시작한다(섞이지 않게) */
  function swap(n) { var o = L.raw(P.KEY); try { if (o) W.localStorage.setItem(P.KEY + '@' + n.old, o); W.localStorage.removeItem(P.KEY); } catch (e) {} delete n.old; put(n); }
  function call(p, o, ms) { return token().then(function (t) { o.tok = t; return post(p, o, ms); }).then(function (r) { return r.s !== 401 ? r : token(1).then(function (t) { o.tok = t; return post(p, o, ms); }); }); }

  function take(r) {   /* 서버의 기록을 이 기기의 것과 합친다. 바뀐 것이 있으면 화면에 알린다 */
    var n = net(), a = L.raw(P.KEY), m; if (!n) return; if (r.s) { m = P.merge(P.load(), r.s); P.write(m); } n.rev = r.rev || 0; put(n); if (r.s && L.raw(P.KEY) !== a) W.dispatchEvent(new Event('soda-coach-sync'));
  }
  function send(i) {
    var n = net(), s = P.collect(), x; if (!n || !s.lv) return Promise.resolve(); n.d = 0; put(n); x = JSON.stringify(s);
    return call('put', { rev: n.rev || 0, s: s }).then(function (r) {
      if (r.s === 200) { n = net(); if (n) { n.rev = r.j.rev; n.h = hash(x); put(n); } return; }
      if (r.s === 409 && i < 3) { take(r.j); return send(i + 1); } throw new Error('put ' + r.s);
    }).catch(function (e) { n = net(); if (n) { n.d = 1; put(n); } throw e; });
  }
  function hash(t) { var h = 5381, i; for (i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h; }
  function push() { clearTimeout(tm); if (busy) { again = 1; return busy; } busy = send(0).catch(function () {}).then(function () { busy = null; if (again) { again = 0; later(); } }); return busy; }
  function later() { var n = net(); if (!n) return; if (!n.d) { n.d = 1; if (!n.old) put(n); } clearTimeout(tm); tm = setTimeout(push, 2500); }
  function pull() {
    if (busy) return busy; busy = call('get', {}).then(function (r) { if (r.s !== 200) throw new Error('get ' + r.s); take(r.j); var n = net(), s = P.collect(); return s.lv && (n.d || n.h !== hash(JSON.stringify(s))) ? send(0) : null; }).catch(function () {}).then(function () { busy = null; if (again) { again = 0; later(); } }); return busy;
  }
  P.onsave = later;
  /* 떠날 때 못 보낸 것이 있으면 바로 보낸다. 못 보내도 표시(d)가 남아 다음 화면에서 보낸다 */
  W.addEventListener('pagehide', function () { var n = net(), b; if (!n || !n.d || !n.tok || busy) return; b = JSON.stringify({ tok: n.tok, rev: n.rev || 0, s: P.collect() }); if (b.length < 20000) try { fetch(API + '/put', { method: 'POST', body: b, keepalive: true, credentials: 'omit' }).catch(function () {}); } catch (e) {} });
  D.addEventListener('visibilitychange', function () { if (!D.hidden) { if (Date.now() - last > 6e4) { last = Date.now(); pull(); } } else if ((net() || {}).d) push(); });
  var last = Date.now(), first = pull();
  W.SodaCoachNet = { first: first, call: call, pull: pull, push: push, ask: function (t, s) { return call('ask', { in: t, l: P.LV.indexOf(s.lv) + 1, co: s.who }, 60000); } };
})(window, document);
