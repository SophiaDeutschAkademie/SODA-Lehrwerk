/* 눈치코치 부르기. 지금은 선생님만 미리 봅니다: 학습 포탈에 관리자로 로그인한 브라우저(soda-portal:session 의 t)에서만 나머지 파일을 부릅니다.
   이 파일도 관리자 로그인이 있을 때만 불립니다(assets/lern/track.js, 목차의 toc.js, 괴테 B1 디지털 모의고사). 학생에게 여는 날에는 on() 만 바꾸면 됩니다.
   쓰는 법  <script src="…/assets/coach/load.js" async></script>   README 「눈치코치」 */
(function (W, D) {
  'use strict';
  if (W.__sodaCoach) return; W.__sodaCoach = 1;
  try { if (W.top !== W) return; } catch (e) { return; }
  var me = D.currentScript && D.currentScript.src || '', i = me.indexOf('assets/coach/load.js'); if (i < 0) return;
  var ROOT = me.slice(0, i), B = ROOT + 'assets/coach/', V = '?v=edbf04f93d';
  function on() { try { var s = JSON.parse(W.localStorage.getItem('soda-portal:session') || 'null'); return !!(s && s.v === 1 && s.sid && s.t && s.exp > Date.now()); } catch (e) { return false; } }
  W.SodaCoachOn = on() ? 1 : 0; W.SodaCoachRoot = ROOT; W.SodaCoachV = V.slice(3);
  if (!on()) { W.dispatchEvent(new Event('soda-coach-off')); return; }
  var L = D.createElement('link'); L.rel = 'stylesheet'; L.href = B + 'coach.css' + V; D.head.appendChild(L);
  var Q = [W.SodaLern ? '' : ROOT + 'assets/lern/core.js', B + 'data.js' + V, B + 'plan.js' + V, B + 'netz.js' + V, B + 'form.js' + V, B + 'coach.js' + V, B + 'frage.js' + V, B + 'klick.js' + V].filter(Boolean);
  (function next() { var u = Q.shift(), s; if (!u) return; s = D.createElement('script'); s.src = u; if (/core\.js/.test(u)) s.setAttribute('data-base', ROOT); s.onload = next; D.head.appendChild(s); })();
})(window, document);
