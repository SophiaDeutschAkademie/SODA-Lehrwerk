/* 눈치코치 · 괴테 B1 디지털 모의고사(SODA-Goethe/goethe-b1/digital.html). 읽기는 먼저 모드를 고른다.
   공부 모드: 코치가 이끈다(유형마다 방법 → 막히면 단서 → 틀리면 답 대신 단서 → 두 번 틀리면 설명). 실전 모드와 듣기 · 쓰기: 끝날 때까지 나오지 않는다.
   EV1: 1회 읽기 Teil 1, 2 의 [글의 근거 문장, 단서, 풀이]. 나머지 문제는 함정 유형(FALLE, 눈치코치 앱의 자료)으로 단서를 준다. 먼저 하는 말은 모두 미리 쓴 것이고, 학생이 물을 때만 AI 가 답한다(frage.js). */
(function (W, D) {
  'use strict';
  var C = W.SodaCoach, P = C.P, L = C.L, $ = C.$, esc = C.esc, tell = C.tell, shut = C.shut, free = C.free, words = C.words, showEv = C.showEv, mount = C.mount, img = C.img, co = C.co, ARROW = C.ARROW, PAUSE = C.PAUSE;
  var R = /^#?(\d{1,2})-(lesen|hoeren|schreiben)(?:-(ergebnis))?$/.exec(location.hash), MK; if (!R || R[3]) return; MK = 'soda-coach-mode:' + R[1] + '-' + R[2];
  var FALLE = {"1":"023104636674730023705-54552273","2":"042034630627700230250451473263","3":"046010630634030632057051752203","4":"403415600600023003205175752700","5":"620300600600030600250517772207","6":"362302600600270076050751700232","7":"061004600600020032700571502700","8":"400140600600000002005571700077","9":"230050600670202002050577100702","10":"104620600620200200705571702072","11":"420454600607000002350001053007","12":"400014600600220000205500050300","13":"021004600600000220000505052202","14":"100000600600002000000550057732","15":"003420670600000002000055057030","16":"040040600640007000005000500000","17":"002420605600000300000500500700","18":"032400604605000730005055707300","19":"340500605600000002770557500203","20":"004030604605007000000550700007"};
  var TRAP = { 0: '글에는 같은 뜻이 다른 말로 적혀 있어요. 같은 단어보다 뜻이 같은 문장을 찾아보세요.', 1: '누가 한 말인지 확인해 보세요. 다른 사람의 생각일 수 있어요.', 2: '숫자와 시간, 날짜를 다시 비교해 보세요.', 3: '<b lang="de">nicht, kein, nur, erst</b> 같은 말이 있는지 보세요.', 4: '하려고 한 것인지, 실제로 한 것인지 구별해 보세요.', 5: '<b lang="de">zwar, aber, obwohl, trotzdem</b>이 있으면 진짜 생각이 어느 쪽인지 보세요.', 6: '문제와 같은 단어가 있어도 답이 아닐 수 있어요. 문장 전체의 뜻을 보세요.', 7: '언제만, 누구에게만 같은 조건이나 예외가 있는지 찾아보세요.' };
  var EV1 = {
    1: ['Den Flug hatte ich bereits vor drei Monaten gebucht', '<b lang="de">kurzfristig</b>는 「급하게, 바로 전에」라는 뜻이에요. 언제 예약했는지 찾아보세요.', '석 달 전에 예약했어요. 급하게 예약한 것이 아니에요.'],
    2: ['Am Montag wäre die Feier aber längst vorbei gewesen!', '다음 비행기는 무슨 요일이었나요? 파티는 토요일이에요.', '월요일에 갔다면 파티는 이미 끝났을 거예요.'],
    3: ['die Fahrkarte für denselben Tag war beträchtlich teurer als mein Flugticket', '<b lang="de">teurer</b>가 있는 문장을 찾아보세요. 무엇이 더 비쌌나요?', '기차표가 훨씬 더 비쌌어요. <b lang="de">weniger</b>(더 적게)와 반대예요.'],
    4: ['Mein Vater riet mir am Telefon hartnäckig, lieber einen Mietwagen zu nehmen', '아버지가 권한 것은 무엇인가요? <b lang="de">riet</b>는 <b lang="de">raten</b>(권하다)의 과거예요.', '아버지는 기차가 아니라 렌터카를 권했어요.'],
    5: ['in Nürnberg stieg eine ältere Dame zu, die mir bis Passau von ihrer Zeit als Schiffsköchin erzählte', '기차 안에서 누구를 만났나요?', '한 여성이 Passau까지 이야기를 들려줬어요. 그래서 대화하며 간 것이 맞아요.'],
    6: ['Ob das Geld tatsächlich auf meinem Konto eingeht, erzähle ich euch dann hier', '마지막 단락에서 <b lang="de">Konto</b>를 찾아보세요.', '돌려준다는 약속만 받았고, 돈은 아직 들어오지 않았어요.'],
    7: ['Seit fünf Jahren bepflanzt die Stadtverwaltung Grünstreifen und Brachflächen mit Obst und Gemüse', '글 전체의 주제를 묻는 문제예요. 한 부분에만 나오는 내용은 답이 아니에요.', '도시가 누구나 가져갈 수 있는 채소를 심는다는 이야기예요.'],
    8: ['aber die Bevölkerung hat einen Nutzen davon', '비용은 더 적지 않다고 했어요. 그럼 무엇이 좋은가요?', '시민에게 이득이 있어요. <b lang="de">zugutekommen</b>도 「도움이 되다」라는 뜻이에요.'],
    9: ['klein anzufangen, mit einem einzigen Beet an einer belebten Stelle', '<b lang="de">Sein Rat lautet</b> 다음을 읽어 보세요.', '밭 하나로 작게 시작하라고 했어요.'],
    10: ['die ausgediente Kabine am Bahnhofplatz in eine Tauschbibliothek umgewandelt', '전화 부스가 무엇으로 바뀌었나요?', '낡은 전화 부스가 책을 바꿔 보는 곳이 됐어요. 새로운 쓰임이 생긴 거예요.'],
    11: ['Bei mir zu Hause stapelten sich Hunderte Bücher, die ich nie mehr lesen würde', '집에 책이 얼마나 있었나요?', '다시 읽지 않을 책이 수백 권이었어요. 필요한 것보다 많았던 거예요.'],
    12: ['die Betreuung soll diesmal die Schule übernehmen', '마지막 문장에서 <b lang="de">diesmal</b>(이번에는)을 찾아보세요.', '이번에는 학교가 맡아요. 그래서 돌보는 사람이 달라요.']
  };
  var TIP = { 1: '<b>Teil 1은 블로그 글이에요.</b> 문제가 글의 순서대로 나와요. 1번부터 읽고, 그 내용이 나오는 자리를 찾아요.', 2: '<b>Teil 2는 신문 글이에요.</b> 첫 문제는 글 전체의 주제를 물어요. 작은 내용에 속지 마세요.',
    3: '<b>Teil 3은 광고 고르기예요.</b> 사람마다 꼭 필요한 조건 두 가지를 먼저 찾아요.', 4: '<b>Teil 4는 의견 글이에요.</b> 그 사람이 찬성인지 반대인지만 보면 돼요.', 5: '<b>Teil 5는 규칙이에요.</b> 문제의 핵심 단어를 작은 제목에서 먼저 찾아요.' };
  var EV = R[1] === '1' ? EV1 : {}, F = FALLE[R[1]] || '', ITEM = C.mine(), S0 = C.S();
  function hideAll() { shut(); all('.nc-face,.nc-bub,.nc-pan').forEach(function (e) { e.hidden = true; }); }
  var all = C.all;
  function advice() { var d = S0.ex ? S0.ex - L.today() : 99; return ITEM && ITEM.real || d <= 14 ? (d <= 14 ? '시험이 ' + d + '일 남았어요. ' : '') + '이제 <b>실전 모드</b>로 시간을 재고 풀어요.' : (d < 99 ? '시험까지 ' + d + '일 남았어요. ' : '') + '지금은 <b>공부 모드</b>가 좋아요.'; }
  /* 끝낸 순간: 어느 모드로 풀었는지와 점수를 적고, 다음을 말한다 */
  var nset = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) { try { return nset.apply(this, arguments); } finally { if (this === W.localStorage && new RegExp('^sodaGZB1\\.v\\d+\\.mt' + R[1] + '\\.' + R[2] + '\\.result$').test(k)) try { end(JSON.parse(v)); } catch (e) {} } };
  var ended = '';
  /* 실전 모드는 끝난 뒤에 한꺼번에 평가한다: 가장 약한 Teil 과 틀린 문제에 많은 함정 */
  function review(an) {
    var t = {}, tr = {}, w = null, k, n; if (!an || !A) return '';
    Object.keys(A).forEach(function (no) { var x = TE[no], ok = String(an[no]) === String(A[no]), f; t[x] = t[x] || [0, 0]; t[x][1]++; if (ok) t[x][0]++; else { f = F[no - 1]; if (TRAP[f]) tr[f] = (tr[f] || 0) + 1; } });
    for (k in t) if (t[k][0] < t[k][1] && (!w || t[k][0] / t[k][1] < t[w][0] / t[w][1])) w = k;
    if (!w) return '<p>모든 문제를 맞혔어요. 정말 잘했어요.</p>';
    n = Object.keys(tr).sort(function (a, b) { return tr[b] - tr[a]; })[0];
    return '<p class="nc-tl">' + Object.keys(t).map(function (x) { return '<span>Teil ' + x + ' <b>' + t[x][0] + '/' + t[x][1] + '</b></span>'; }).join(' ') + '</p><p><b>Teil ' + w + '부터 다시 봐요.</b>' + (n && tr[n] > 1 ? ' 틀린 문제 가운데 ' + tr[n] + '개는 비슷한 함정이에요. ' + TRAP[n] : '') + '</p>';
  }
  function end(o) {
    if (o.finished === ended) return; ended = o.finished; var s = o.score ? { pts: o.score.points, max: o.score.total ? 100 : 0 } : {}, m = 'real', u; try { m = sessionStorage.getItem(MK) || 'real'; sessionStorage.removeItem(MK); } catch (e) {} if (R[2] !== 'lesen') m = 'real';
    P.change(function (x) { x.mx.push([Date.now(), +R[1], R[2], m, +s.pts || 0, +s.max || 0]); });
    var rv = m === 'real' && R[2] === 'lesen' ? review(o.answers) : '';
    setTimeout(function () { D.documentElement.classList.remove('nc-study'); mount(); C.all('.nc-face').forEach(function (e) { e.hidden = false; }); C.load(); u = P.next(C.TD()); tell('<p><b>끝까지 풀었네요. 수고했어요.</b></p>' + (s.max ? '<p>' + s.max + '점 가운데 <b>' + s.pts + '점</b>이에요.' + (m === 'study' ? ' 공부 모드라서 점수 변화에는 넣지 않을게요.' : '') + '</p>' : '') + (rv || '<p>틀린 문제는 결과 화면에서 이유를 한 번씩 보세요.</p>'), [u ? C.goTo(u) : ['칠판 보기', function () { location.href = C.ROOT + 'coach/'; }]], 0, 'cheer'); }, 1200);
  }
  if (R[2] !== 'lesen') return;
  var E = JSON.parse(D.getElementById('exam-data').textContent).tests[R[1]].lesen, A = {}, TE = {}, N = {}, first = {}, teil = 0, t0 = 0, asked = 0, mode = '', doneT = {};
  (function walk(o, k) { if (!o || typeof o !== 'object') return; if (o.no && o.answer && +o.no) { A[o.no] = o.answer; TE[o.no] = k; } for (var x in o) walk(o[x], /^t[1-5]$/.test(x) ? +x[1] : k); })(E, 0);
  function card() {
    var r = $('.sheet .rules'); if (!r || $('.nc-mode') || mode) return;
    r.insertAdjacentHTML('beforebegin', '<section class="nc-mode" aria-label="모드 고르기"><div class="nc-hi"><img src="' + img('face') + '" alt="" width="336" height="336"><p>' + advice() + '</p></div>' +
      '<button type="button" class="nc-go nc-s1"><span>공부 모드<small>코치와 함께, 시간을 재지 않고</small></span>' + ARROW + '</button><button type="button" class="nc-sub nc-s2"><span>실전 모드<small>시험처럼 혼자, 65분</small></span></button></section>');
    $('.nc-s1').onclick = function () { begin('study'); }; $('.nc-s2').onclick = function () { begin('real'); };
  }
  function begin(m) {
    mode = m; try { sessionStorage.setItem(MK, m); } catch (e) {} var b = $('#go') || $('#restart') || $('#resume');
    if (b && b.id === 'restart') { b.click(); setTimeout(function () { var x = [].slice.call(D.querySelectorAll('button')).filter(function (y) { return y.textContent === 'Neu beginnen' && y.id !== 'restart'; })[0]; if (x) x.click(); setTimeout(function () { $('#go').click(); go2(); }, 60); }, 60); return; }
    b.click(); go2();
  }
  function go2() {
    if (mode !== 'study') { hideAll(); return; }
    D.documentElement.classList.add('nc-study'); mount(); if (C.klick) C.klick(); words('#pbL p,#pbL h3,#pbR .qt', function () { return { ref: '괴테 B1 모의고사 ' + R[1] + '회' }; }); enter();
    setInterval(tick, 500);
  }
  C.ctx = function (cut, near, secret) {
    var q = near([].slice.call(D.querySelectorAll('#pbR .q:not(.ex)'))), n = q && q.id.slice(2), got = n && q.querySelector('input:checked,select'), v = got && got.value, ok = v && String(v) === String(A[n]);
    return '괴테 B1 모의고사 읽기 Teil ' + cur() + ', 공부 모드\n글:\n' + cut(($('#pbL') || {}).innerText, 4200) + (n ? '\n지금 보는 문제 ' + n + '번: ' + cut(q.innerText, 500) + '\n' + (ok ? '학생이 맞혔다.' : secret) + ' (정답: ' + ({ R: 'Richtig', F: 'Falsch', J: 'Ja', N: 'Nein' }[A[n]] || A[n]) + ')' + (EV[n] ? '\n풀이: ' + EV[n][2].replace(/<[^>]+>/g, '') : '') : '');
  };
  function cur() { var b = $('#tabs [aria-selected="true"]'); return b ? +b.getAttribute('data-teil') : 0; }
  function enter() {
    teil = cur(); t0 = Date.now(); asked = 0;
    tell('<p>' + TIP[teil] + '</p>' + (teil === 1 ? '<p>모르는 단어는 누르세요. 제가 바로 알려 드려요.</p>' : ''), [['시작할게요', function () { shut(); var q = $('#pbR .q:not(.ex)'); if (q && innerWidth <= 900) q.scrollIntoView({ block: 'center', behavior: 'smooth' }); }]], 0, 'point');
  }
  function open1() { return [].slice.call(D.querySelectorAll('#pbR .q:not(.ex)')).filter(function (q) { return !q.classList.contains('ans'); })[0]; }
  function tick() {
    if (!$('#exam')) return;
    if (cur() !== teil && cur()) enter();
    if (!asked && Date.now() - t0 > PAUSE && free()) {   /* 오래 멈추면 먼저 단서를 준다 */
      var q = open1(), n = q && q.id.slice(2); if (n) { asked = 1; if (!EV[n]) { tell('<p><b>' + n + '번에서 멈췄나요?</b> ' + (TRAP[F[n - 1]] || '모르겠으면 다음 문제부터 풀어도 괜찮아요.') + '</p>', [['알겠어요', shut]], 0, 'think'); return; } tell('<p><b>' + n + '번에서 멈췄나요?</b> ' + EV[n][1] + '</p>', [['찾아볼게요', shut], ['자리 보여 주세요', function () { ev(n); }]], 0, 'think'); }
    }
  }
  function ev(n) {
    var m = showEv($('#pbL'), EV[n][0]), q = D.getElementById('q-' + n);
    tell('<p><b>' + n + '번</b>은 칠한 문장에 답이 있어요. 문제와 뜻이 같은가요?</p>' + (innerWidth <= 900 && q ? '<p lang="de" class="nc-qq">' + esc(q.querySelector('.qt').textContent) + '</p>' : ''), [['문제로 돌아가기', function () { shut(); q.scrollIntoView({ block: 'center', behavior: 'smooth' }); }]], 0, 'point');
    return m;
  }
  ['pointerdown', 'keydown', 'scroll'].forEach(function (x) { D.addEventListener(x, function () { t0 = Date.now(); asked = 0; }, true); });
  D.addEventListener('change', function (e) {
    var n = e.target.getAttribute && e.target.getAttribute('data-no'); if (mode !== 'study' || !n || !A[n] || !e.target.value) return;
    var ok = String(e.target.value) === String(A[n]), x = EV[n], tr = TRAP[(F[n - 1] || '-')] || '문제의 조건을 하나씩 맞춰 보세요.'; N[n] = (N[n] || 0) + 1; if (N[n] === 1) first[n] = ok; t0 = Date.now(); asked = 0;
    if (ok) {
      if (x && innerWidth > 900) showEv($('#pbL'), x[0], 'ok');
      var mine = Object.keys(A).filter(function (k) { return TE[k] === teil; }), got = mine.filter(function (k) { var i = D.querySelector('#q-' + k + '.ans'); return i || N[k]; }).length;
      if (got === mine.length && !doneT[teil]) {
        doneT[teil] = 1; var f = mine.filter(function (k) { return first[k]; }).length, T = teil;
        setTimeout(function () { tell('<p><b>Teil ' + T + '을 마쳤어요.</b> ' + mine.length + '개 중 ' + f + '개를 한 번에 맞혔어요.</p><p>' + (f < mine.length ? '틀렸던 ' + mine.filter(function (k) { return !first[k]; }).join(', ') + '번은 글에서 근거를 한 번 더 찾아보세요.' : '다음 Teil도 같은 방법으로 풀면 돼요.') + '</p>', T < 5 ? [['Teil ' + (T + 1) + '로 가기', function () { shut(); $('#tabs [data-teil="' + (T + 1) + '"]').click(); }]] : [], 0, 'cheer'); }, 200);
      } else tell('<p><b>맞아요.</b> ' + (x ? x[2] : '다음 문제로 가요.') + '</p>', x && innerWidth <= 900 ? [['근거 보기', function () { showEv($('#pbL'), x[0], 'ok'); shut(); }]] : [], x ? 9000 : 2600, 'happy');
    } else if (N[n] === 1 || !x) tell('<p>' + co()[2] + (x ? x[1] : N[n] > 1 ? '답은 <b>' + esc({ R: 'Richtig', F: 'Falsch', J: 'Ja', N: 'Nein' }[A[n]] || A[n]) + '</b>예요.' : tr) + '</p>', x ? [['자리 보여 주세요', function () { ev(n); }]] : [], 0, 'think');
    else { if (innerWidth > 900) showEv($('#pbL'), x[0]); tell('<p>답은 <b>' + esc({ R: 'Richtig', F: 'Falsch' }[A[n]] || A[n]) + '</b>예요. ' + x[2] + '</p>', innerWidth <= 900 ? [['근거 보기', function () { ev(n); }]] : [], 0, 'talk'); }
  }, true);
  card(); new MutationObserver(card).observe(D.body, { childList: true, subtree: true });
})(window, document);
