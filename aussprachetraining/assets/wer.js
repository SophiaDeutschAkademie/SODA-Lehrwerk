/* SODA AUSSPRACHETRAINING(발음 훈련) · 누가 로그인했는지 — Sophia Deutsch Akademie
   발음 점수는 로그인한 사람만 받습니다: Lehrwerk 회원과 학습 포탈 학생(2026.12.27). 여기서는 채점 서버에 함께 보낼 로그인 토큰을 꺼내기만 하고,
   그 토큰이 맞는지는 서버(tools/counter-worker/aus-wer.js)가 확인합니다. app.js 와 tools/probe.html 이 불러 씁니다.
   로그인 정보는 같은 주소의 localStorage 에 있고, 읽기만 합니다
     soda-portal:session   학습 포탈 { v: 1, sid, k, exp }. 관리자 화면에서 연 선생님 로그인(t: 1)도 받음
     soda-portal:sync      포탈 학생의 저장 토큰 { v: 1, sid, tok, exp }. /SODA-LERNPORTAL/sync.js 가 받아 둔 것. 없으면 학습 저장 서버에서 받아 이 화면에서만 씀
     soda-member:session   회원(konto/) { v: 1, uid, login, tok, exp }
   on()       지금 로그인했는지
   ended()    로그인 정보는 남아 있지만 서버가 받지 않았는지(다른 기기에서 비밀번호를 바꿨을 때 등)
   id()       누구인지: 포탈 학생 's' + 번호 · 회원 'm' + 번호, 로그인하지 않았으면 ''. 하루 연습 시간을 사람마다 셀 때 씀
   name()     학습 포탈 아이디(관리자 화면에서 연 선생님 로그인은 'teacher'). 회원은 서버가 아이디를 알므로 ''. 어떤 회원이 얼마나 썼는지 셀 때 쓰게 채점 서버에 함께 보냄
   token(no)  Promise<토큰 또는 ''>. no: 서버가 받지 않은 토큰. 그것은 빼고 다시 찾음
   join() · portal()   회원 가입 · 로그인 주소와 학습 포탈 로그인 주소. 로그인하면 보던 화면으로 돌아옴 */
(function (W) {
  'use strict';
  var TOKEN = 'https://soda-sync.windschlaf.workers.dev/token', bad = {}, own = null;
  function get(k) { try { return JSON.parse(W.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function sess() { var s = get('soda-portal:session'); return s && s.v === 1 && s.sid && s.k && s.exp > Date.now() ? s : null; }
  function mem() { var m = get('soda-member:session'); return m && m.v === 1 && typeof m.tok === 'string' && m.tok && m.exp > Date.now() ? m : null; }
  function key(s) { return s.sid + '|' + s.k; }
  function on() { var s = sess(), m = mem(); return !!((s && !bad[key(s)]) || (m && !bad[m.tok])); }
  function id() { var s = sess(), m = mem(); return s && !bad[key(s)] ? 's' + s.sid : m && !bad[m.tok] ? 'm' + m.uid : ''; }
  function name() { var s = sess(); return s && !bad[key(s)] ? s.t ? 'teacher' : String(s.id || s.name || '') : ''; }
  function ended() { return !on() && !!(sess() || mem()); }
  /* 포탈 학생의 저장 토큰: sync.js 가 받아 둔 것 → 이 화면에서 받은 것 → 새로 받기 */
  function ofPortal(s) {
    function good(c) { return c && c.sid === s.sid && typeof c.tok === 'string' && c.tok && c.exp > Date.now() + 60000 && !bad[c.tok]; }
    var c = get('soda-portal:sync');
    if (good(c)) return Promise.resolve(c.tok);
    if (good(own)) return Promise.resolve(own.tok);
    return W.fetch(TOKEN, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ sid: s.sid, k: s.k }), credentials: 'omit' }).then(function (r) {
      if (r.status === 401 || r.status === 404) bad[key(s)] = 1;      /* 포탈 로그인이 더는 맞지 않음 */
      return r.json();
    }).then(function (j) { if (!j || !j.tok) return ''; own = { sid: s.sid, tok: j.tok, exp: j.exp }; return j.tok; }).catch(function () { return ''; });
  }
  function token(no) {
    var s, m;
    if (no) bad[no] = 1;
    s = sess(); m = mem();
    function member() { return m && !bad[m.tok] ? m.tok : ''; }
    if (!s || bad[key(s)]) return Promise.resolve(member());
    return ofPortal(s).then(function (t) {
      if (t && bad[t]) { bad[key(s)] = 1; t = ''; }                     /* 새로 받은 것도 받지 않으면 그만 */
      return t || member();
    });
  }
  function here() { return W.location.pathname + W.location.search + W.location.hash; }
  function join() { return '../konto/?next=' + encodeURIComponent(here()); }
  function portal() { return '/SODA-LERNPORTAL/?next=' + encodeURIComponent(here()); }
  W.AusWer = { on: on, id: id, name: name, ended: ended, token: token, join: join, portal: portal };
})(window);
