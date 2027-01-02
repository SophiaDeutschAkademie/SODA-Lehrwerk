/* 눈치코치 · 화면. load.js 가 부르고, 계획과 판단은 plan.js, 변화 훈련의 설명은 form.js, 모의고사는 exam.js 에 있습니다.
   원칙(README 「눈치코치」): 코치가 먼저 제안하고 먼저 알려 주고 먼저 반응한다 · 나무라지 않는다 · 말하는 정도는 「자주」로 고정 · 모의고사 실전 모드에서는 끝날 때까지 나오지 않는다.
   앱이 기록을 저장하는 순간(localStorage.setItem)을 지켜보므로 앱 코드는 고치지 않습니다. 먼저 하는 말은 모두 규칙이고, 학생이 물을 때만 AI 가 답합니다(frage.js). */
(function (W, D) {
  'use strict';
  var L = W.SodaLern, P = W.SodaCoachPlan.init(L, W.SodaCoachData), FM = W.SodaCoachForm, ROOT = W.SodaCoachRoot, B = ROOT + 'assets/coach/', DATA = W.SodaCoachData;
  var rel = location.href.split(/[?#]/)[0], SITE = rel.indexOf(ROOT) === 0 ? rel.slice(ROOT.length).split('/')[0] : /\/goethe-b1\/digital\.html$/.test(rel) ? 'exam' : 'x';
  if (SITE === 'index.html') SITE = '';
  var S = P.load(), TD = null, WB = '(min-width:1100px) and (min-height:600px)';
  function $(s, r) { return (r || D).querySelector(s); }
  function all(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  var esc = L.esc;
  /* 코치 여섯 명. 이름과 성격은 눈치코치 앱과 같다: [이름, 성격, 틀렸을 때 먼저 하는 말, 인사] */
  var CO = { klara: ['클라라', '차분한', '다시 한번 볼까요? ', '클라라예요. 오늘 할 것을 차분하게 짚어 드릴게요.'], emil: ['에밀', '응원하는', '괜찮아요! 한 번 더 봐요. ', '에밀이에요! 하나를 해낼 때마다 바로 알아보고 말해 줄게요.'],
    greta: ['그레타', '단호한', '아니에요. 다시 봐요. ', '그레타예요. 지금 할 것 하나만 말할게요.'], albert: ['알베르트', '질문하는', '왜 아닐까요? ', '알베르트예요. 답을 바로 말하지 않고 질문을 먼저 할게요.'],
    romi: ['로미', '재미있는', '앗, 다른 답이에요. ', '로미예요! 오늘도 즐겁게 해 봐요.'], anton: ['안톤', '꼼꼼한', '아직이에요. ', '안톤이에요. 몇 분, 몇 개인지 숫자로 알려 드릴게요.'] };
  if (!CO[S.who]) S.who = 'klara';
  function co() { return CO[S.who]; }
  function img(k, who) { return B + 'braunbaer/still/' + (who || S.who) + '-' + k + '.webp'; }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    XX = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function url(i) { return /^https?:/.test(i.u) ? i.u : ROOT + i.u; }
  function dt(d) { return L.mmdd(d); }
  function pc(x, n) { return (n ? Math.max(0, Math.min(100, x / n * 100)) : 0).toFixed(2) + '%'; }
  function r10(x) { return x >= 20 ? Math.round(x / 5) * 5 : Math.max(1, Math.round(x)); }
  function jb(w, a, b) { return '<b>' + esc(w) + '</b>' + P.jo(w, a, b).slice(w.length); }   /* 굵은 말 뒤의 조사 */
  var calm = W.matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ── 3D 코치: 화면마다 하나만. 못 쓰면 그림이 그대로 남는다 ── */
  var live3;
  function live3d(box, dark) {
    var who = S.who;
    import(B + 'braunbaer/coach3d.js').then(function (m) { return m.Coach3D.mount(box, { who: who, view: 'full', base: B + 'braunbaer/', dark: !!dark }); }).then(function (c) { live3 = c; var s = $('.nc-still', box.parentNode); if (s) s.style.visibility = 'hidden'; if (who !== S.who) c.set(S.who); }).catch(function () {});
  }
  var BT = 0, GA = { happy: 'hp', cheer: 'hp', think: 'th' };   /* BT: 마지막으로 반응한 때 */
  function act(a, sec) {
    BT = Date.now(); if (face && !face.hidden) { face.classList.remove('nd', 'hp', 'th'); void face.offsetWidth; face.classList.add(GA[a] || 'nd'); }
    try { if (live3) { if (sec) live3.say(sec, a); else live3.act(a); } } catch (e) {}
  }

  /* ── 오늘 ── */
  function load() { S = P.load(); if (!CO[S.who]) S.who = 'klara'; TD = S.lv ? P.today() : null; if (TD) S = TD.s; return TD; }
  function nDone() { return TD ? TD.list.filter(function (i) { return i.d; }).length : 0; }
  function here(i) { return !/^https?:/.test(i.u) && i.u.split('/')[0] === SITE || SITE === 'exam' && i.k === 'mt'; }
  function exact(i) { return location.href.indexOf(url(i)) === 0 && !/\d/.test(location.href.charAt(url(i).length)); }
  /* 지금 화면에 맞는 오늘의 공부 */
  function mine() { var a = TD ? TD.list.filter(function (i) { return !i.d && here(i); }) : []; return a.filter(exact)[0] || a[0] || null; }
  function stepsHTML(why) {
    var nx = P.next(TD);
    return '<ol class="nc-st">' + TD.list.map(function (p, i) {
      return '<li class="' + (p.d ? 'ok' : p === nx ? 'cur' : '') + '"><a href="' + esc(url(p)) + '"><i aria-hidden="true">' + (p.d ? CHECK : i + 1) + '</i><span><b>' + esc(p.t) + '</b><small>' + esc(p.a) + (p.tag ? ' · ' + p.tag : '') + '</small>' + (why && !p.d && p.why ? '<small class="nc-y">' + p.why + '</small>' : '') + '</span><em>' + (p.d ? '마침' : p.m + '분') + '</em></a></li>';
    }).join('') + '</ol>';
  }

  /* ── 떠 있는 코치 ── */
  var face, bub, pan, tk, tkT = 0, bubT = 0;
  function mount() {
    if (face) return;
    face = D.createElement('button'); face.type = 'button'; face.className = 'nc-face'; face.setAttribute('aria-label', '눈치코치 열기'); face.setAttribute('aria-expanded', 'false');
    face.innerHTML = '<img class="nc-fc" src="' + img('face') + '" alt="" width="64" height="64"><img class="nc-body nc-still" src="' + img('body') + '" alt="" width="474" height="600"><span class="nc-3d"></span>';   /* 넓은 화면은 온몸, 좁은 화면은 얼굴 */
    if (SITE !== 'coach' && W.matchMedia(WB).matches) live3d($('.nc-3d', face));
    bub = D.createElement('button'); bub.type = 'button'; bub.className = 'nc-bub'; bub.hidden = true;
    pan = D.createElement('section'); pan.className = 'nc-pan'; pan.hidden = true; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', '눈치코치');
    D.body.appendChild(pan); D.body.appendChild(bub); D.body.appendChild(face);
    face.onclick = bub.onclick = function () { if (pan.hidden) open(); else close(); };
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!pan.hidden) { close(); face.focus(); } else if (tk && !tk.hidden) shut(); } });
    W.addEventListener('scroll', function () { if (!bub.hidden && Date.now() - bubT > 1500) hide(); }, { passive: true });
    setInterval(function () { if (!D.hidden) lift(); }, 700); lift();
  }
  /* 화면 아래에 고정된 단추나 탭이 있으면 그 위로 올라간다 */
  function lift() {
    var h = W.innerHeight, y = 0;
    all('.soda-tabs,nav,[class*="foot"],.pager,[class*="bar"],[class*="player"]').forEach(function (e) {
      if (e.closest('.nc-pan,.nc-bar,.nc-brd,.nc-tk')) return;
      var s = getComputedStyle(e), r; if (!(/fixed|sticky/.test(s.position) || SITE === 'exam' && e.className === 'foot') || s.display === 'none' || s.visibility === 'hidden') return;
      r = e.getBoundingClientRect(); if (r.height && r.bottom > h - 4 && r.top > h * 0.6) y = Math.max(y, h - r.top);
    });
    D.documentElement.style.setProperty('--nc-y', y + 'px');
    face.classList.toggle('thin', pan.hidden && hits(face.getBoundingClientRect(), guard().filter(function (r) { return r.height < 90; })));
  }
  /* 가리면 안 되는 것: 지금 보이는 문제와 단추 */
  function guard() { return all('button,main label,input,textarea,select,main a,[role=button],[data-act],.ft-sent,.qq,.nc-hl').filter(function (e) { return !e.closest('.nc-face,.nc-bub,.nc-pan,.nc-tk,.nc-bar') && !(e.contains(bub)); }).map(function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width && r.bottom > 0 && r.top < W.innerHeight; }); }
  function hits(a, l) { return l.some(function (r) { return a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top; }); }
  function place() { var g = guard(), up; for (up = 0; up < W.innerHeight * 0.75; up += 12) { bub.style.marginBottom = up + 'px'; if (!hits(bub.getBoundingClientRect(), g)) return true; } bub.style.marginBottom = 0; return false; }
  function say(t, ms, again) {
    BT = Date.now();
    if (!bub || !pan.hidden || tk && !tk.hidden) return;
    bub.innerHTML = '<span>' + t + '</span>'; bub.hidden = false; bub.style.animation = 'none'; var ok = place(), my; bub.style.animation = '';
    if (!ok) { bub.hidden = true; if ((again || 0) < 8) { var q = R.n; setTimeout(function () { if (bub.hidden && q === R.n) say(t, ms, (again || 0) + 1); }, 700); } return; }
    if (ln) ln.hidden = true; bubT = my = Date.now(); act('talk', 3); clearInterval(keepT); keepT = setInterval(keep, 250);
    if (ms) setTimeout(function () { if (bubT === my) hide(); }, ms);
  }
  /* 화면이 바뀌어 말풍선이 단추를 가리게 되면 비켜서고, 비킬 곳이 없으면 맨 위의 줄로 옮긴다 */
  var keepT = 0;
  function keep() { if (!bub || bub.hidden) { clearInterval(keepT); return; } if (!hits(bub.getBoundingClientRect(), guard()) || place()) return; var t = bub.firstChild.innerHTML; hide(); line(t, 4000); }
  function hide() { if (bub) bub.hidden = true; if (ln) ln.hidden = true; }
  /* 누름에 바로 하는 짧은 말. 가리지 않는 자리가 없으면 맨 위의 줄에 보이고, 줄도 없으면 몸짓만 한다 */
  var ln = null, lnT = 0;
  function line(t, ms) {
    if (!ln) { ln = D.createElement('div'); ln.className = 'nc-ln'; ln.setAttribute('role', 'status'); D.body.appendChild(ln); }
    ln.innerHTML = '<span>' + t + '</span>'; ln.hidden = false; clearTimeout(lnT); lnT = setTimeout(function () { ln.hidden = true; }, ms || 4000);
  }
  function react(t, ms, a, now) { if (!face) return;   /* now: 답의 평가. 떠 있는 안내 카드를 닫고 말한다 */
    if (tk && !tk.hidden) { if (!now && !tk.soft && tk.querySelector('.nc-bt button')) { act(a, 1.5); return; } shut(); }
    if (pan && !pan.hidden) { act(a, 1.5); return; } lift(); say(t, ms, 9); act(a, 3);
    if (bub && bub.hidden) line(t, ms);
  }
  /* 단추가 있는 말: 좁은 화면은 아래에, 넓은 화면은 코치 머리 위에 */
  function tell(html, btns, ms, a) {
    BT = Date.now(); mount(); hide(); close(); if (tk) tk.soft = 0;
    if (!tk) { tk = D.createElement('section'); tk.className = 'nc-tk'; tk.setAttribute('aria-label', '눈치코치의 말'); D.body.appendChild(tk); }
    tk.innerHTML = '<img src="' + img('face') + '" alt="" width="48" height="48"><div><div class="nc-t" role="status">' + html + '</div><p class="nc-bt"></p></div><button type="button" class="nc-x" aria-label="닫기">' + XX + '</button>';
    var p = $('.nc-bt', tk); (btns || []).forEach(function (b) { var e = D.createElement('button'); e.type = 'button'; e.textContent = b[0]; e.onclick = function () { b[1](e); }; p.appendChild(e); });
    $('.nc-x', tk).onclick = shut; tk.hidden = false; D.documentElement.classList.add('nc-on'); act(a || 'talk', 3); clearTimeout(tkT); if (ms) tkT = setTimeout(shut, ms);
  }
  function shut() { clearTimeout(tkT); if (tk) tk.hidden = true; D.documentElement.classList.remove('nc-on'); }
  function free() { return (!tk || tk.hidden) && (!pan || pan.hidden); }
  function close() { if (pan) { pan.hidden = true; face.setAttribute('aria-expanded', 'false'); } }
  function goTo(i) { return [i.t.length > 14 ? '다음: ' + P.AR[i.k === 'ex' ? 'wo' : i.k][0] : '다음: ' + i.t, function () { shut(); location.href = url(i); }]; }
  function open() {
    mount(); hide(); shut(); load();
    var nx = P.next(TD), m = mine(), html, hint = '', g;
    if (!TD) { location.href = ROOT + 'coach/'; return; }
    g = SITE === 'formentrainer' && IT && $('#sent') ? FM.hintOf(IT) : '';
    if (last) html = '<p><b>' + esc(last.ko) + '</b></p>' + last.why; else html = '<p>' + (!nx ? '오늘 계획을 모두 마쳤어요.' : m ? '지금 할 것은 ' + jb(m.t, '이에요', '예요') + '.' : '오늘 공부가 ' + (TD.list.length - nDone()) + '개 남았어요.') + '</p>' + (m && nx ? '' : stepsHTML());   /* 공부하는 중에는 짧게: 문제를 가리지 않는다 */
    pan.innerHTML = '<header><img src="' + img('face') + '" alt="" width="44" height="44"><b>' + co()[0] + '</b><button type="button" class="nc-x" aria-label="닫기">' + XX + '</button></header><div class="nc-b" aria-live="polite">' + html + '</div>' +
      (nx && !(m && nx === m) ? '<a class="nc-go" href="' + esc(url(nx)) + '">' + esc(goTo(nx)[0]) + ARROW + '</a>' : '') + (g && !last ? '<div class="nc-ch"><button type="button" data-h>힌트 주세요</button></div>' : '') +
      '<div class="nc-two"><a class="nc-ask" href="' + ROOT + 'coach/">코치 페이지</a>' + (m && !AUTO[m.k] ? '<button type="button" class="nc-ask" data-ok>다 했어요</button>' : '') + '</div>';
    pan.hidden = false; face.setAttribute('aria-expanded', 'true'); $('.nc-x', pan).onclick = function () { close(); face.focus(); };
    if (W.SodaCoach.onopen) W.SodaCoach.onopen(pan, g);
    hint = $('[data-h]', pan); if (hint) hint.onclick = function () { R.hint++; R.t = Date.now(); $('.nc-b', pan).innerHTML = '<p>' + g + '</p>'; hint.parentNode.remove(); };
    hint = $('[data-ok]', pan); if (hint) hint.onclick = function () { close(); P.mark(m.key); check(); };
  }
  var AUTO = { gr: 1, le: 1, ho: 1, rv: 1, mt: 1 };   /* 마친 것을 기록에서 알 수 있는 영역 */

  /* ── 기록 보기: 앱이 저장하는 순간 방금 한 일을 읽는다 ── */
  var SP = W.Storage && Storage.prototype, nset = SP && SP.setItem, ckT = 0, RES = null, busy = 0;
  function peek(k) { try { return JSON.parse(L.raw ? L.raw(k) || 'null' : 'null'); } catch (e) { return null; } }
  var WATCH = /^(soda-formen:v1|soda-lese-log|soda-wdh:v1|voka-heute|listening-loop-history-soda-hoertraining|soda-schreib-draft:.*|sodaGZB1\..*\.result)$/;
  if (nset) SP.setItem = function (k, v) {
    var w = !busy && this === W.localStorage && WATCH.test(k), old = w && k === 'soda-formen:v1' ? peek(k) : null;
    try { return nset.apply(this, arguments); } finally { if (w) try { saw(String(k), v, old); } catch (e) {} }
  };
  function saw(k, v, old) {
    var o = JSON.parse(v), a, l, c, d, nw, was;
    if (k === 'soda-formen:v1' && SITE === 'formentrainer') {
      a = o.log || []; l = a[a.length - 1];
      if (l && (!old || !(old.log || []).length || l.t !== old.log[old.log.length - 1].t) && Date.now() - l.t < 5000) RES = { k: 'gr', n: l.n, s: l.s };
      else for (d in o.d || {}) { nw = (o.d[d] || {}).cells || {}; was = (((old || {}).d || {})[d] || {}).cells || {}; for (c in nw) if (nw[c][0] > (was[c] || [0])[0]) answered(d, c, nw[c][1] > (was[c] || [0, 0])[1]); }
    } else if (k === 'soda-lese-log') { a = o[0] && o[o.length - 1] && o[0].ts > o[o.length - 1].ts ? o[0] : o[o.length - 1]; if (a && Date.now() - a.ts < 5000) RES = { k: 'le', n: a.total, s: a.right }; }
    else if (/^listening/.test(k)) { a = o[0]; if (a && a.first && Date.now() - a.ts < 8000) RES = { k: 'ho', n: a.first.total, s: a.first.correct }; }
    else if (/draft/.test(k)) { writing(String(o.text || '')); return; }
    clearTimeout(ckT); ckT = setTimeout(check, 900);
  }
  var SEEN = null;
  /* 방금 마친 것이 있으면 먼저 알아보고 다음을 권한다 */
  function check() {
    var before = SEEN, n = [], i, r = RES; RES = null; load(); if (!TD) return;
    SEEN = {}; TD.list.forEach(function (x) { if (x.d) { SEEN[x.key] = 1; if (before && !before[x.key]) n.push(x); } });
    if (bar) strip();
    if (SITE === '' || SITE === 'coach' || SITE === 'exam') return;
    i = n[0]; if (i) doneMsg(i, r && r.k === i.k ? r : null); else if (r && before) doneMsg({ k: r.k, extra: 1 }, r);
  }
  function doneMsg(i, r) {
    var nx = P.next(TD), t, bad = r ? r.n - r.s : 0, good = r && r.s / r.n >= 0.8;
    hints();
    t = r ? '<p><b>' + r.n + '개 가운데 ' + r.s + '개를 맞혔어요.</b> ' + (!bad ? '정말 잘했어요.' : i.k === 'gr' ? good ? '틀린 ' + bad + '개는 내일부터 복습에 다시 나와요.' : '많이 푸는 것보다 이유를 아는 게 먼저예요. 틀린 것은 내일 복습에서 천천히 다시 봐요.' : good ? '흐름을 잘 따라갔어요.' : '틀린 문제는 근거가 되는 문장을 한 번 더 보세요.') + '</p>'
      : '<p><b>' + (i.t ? P.jo(esc(i.t), '을', '를') + ' 마쳤어요.' : '마쳤어요.') + '</b> ' + ['수고했어요.', '잘했어요.', '꾸준히 잘하고 있어요.'][nDone() % 3] + '</p>';
    if (i.extra) t += '<p>계획에는 없던 공부예요. 하나 더 해냈네요.</p>';
    tell(t + (nx ? '<p>이제 ' + (TD.list.length - nDone()) + '개 남았어요.</p>' : '<p>오늘 계획을 모두 마쳤어요. 오늘 기록을 보고 내일 계획을 맞춰 둘게요.</p>'), nx ? [goTo(nx), ['조금 쉴게요', shut]] : [['칠판 보기', function () { location.href = ROOT + 'coach/'; }]], 0, 'cheer');
  }

  /* ── 변화 훈련: 시작 · 정답 · 오답 · 같은 곳에서 두 번 · 급하게 · 오래 멈춤 · 절반 · 충분함 ── */
  var R = { n: 0, ok: 0, row: 0, miss: {}, said: {}, t: 0, hint: 0 }, PAUSE = 25000, IT = null, last = null;
  function timed() { return !!$('.is-timed'); }
  function hints() { var h = R.hint, n = R.n; if (!n) return; R.hint = 0; R.n = 0; busy = 1; try { P.change(function (s) { var T = L.today(), x = s.hi[T] || [0, 0]; s.hi[T] = [x[0] + h, x[1] + n]; }); } catch (e) {} busy = 0; }
  function cellKo(d, c) { try { return W.FTE.cellKo(d, c); } catch (e) { return ''; } }
  function answered(d, c, ok) {
    var it = IT && IT.drill === d && IT.cell === c ? IT : null, ko = cellKo(d, c), where = d === 'rel' ? (/[1-4]격/.exec(ko) || [''])[0] : ko, k = d + where, why, s = '', ms = 5000, n, e = '', sec = (Date.now() - (R.qt || R.t)) / 1000, m = mine();
    R.fast = !ok && sec < 4 ? (R.fast || 0) + 1 : ok ? 0 : R.fast || 0; n = ++R.n; R.t = Date.now(); R.wait = 0; hide();
    if (ok) { R.ok++; R.row++; last = null; } else { R.row = 0; R.miss[k] = (R.miss[k] || 0) + 1; why = FM.whyOf(it); last = why ? { ko: ko, why: why } : null; }
    if (timed()) { act(ok ? 'happy' : 'think', 1); return; }
    if (!ok && it) e = d === 'rel' ? (FM.relOf(it) || {}).e || '' : FM.clueOf(it);
    if (m && m.max && n >= m.max) { later(n, function () { tell('<p><b>' + n + '문제를 풀었어요.</b> ' + R.ok + '개를 맞혔어요. 오늘은 여기까지가 좋아요.</p>', [['마치기', function () { shut(); RES = { k: 'gr', n: n, s: R.ok }; P.mark(m.key); check(); }], ['더 풀래요', function () { m.max = 0; shut(); }]], 0, 'happy'); }); return; }
    if (!ok && where && R.miss[k] === 2) { R.miss[k] = 0; ms = 10000; s = '<b>' + esc(where) + '에서 두 번 틀렸어요.</b> ' + (e || it && FM.okOf(it) || ''); act('think'); }
    else if (R.fast >= 2 && !R.said.fast) { R.said.fast = 1; ms = 9000; s = '<b>조금 빨리 가고 있어요.</b> ' + (d === 'rel' ? e : (it && FM.okOf(it) || '') + ' 다음 문장은 끝까지 읽고 골라 보세요.'); act('think'); }
    else if (R.row === 8 && !R.said.up && n < 18 && m) { R.said.up = 1; later(n, function () { tell('<p><b>여덟 개 이어서 맞혔어요.</b> 이 정도면 충분해요. 다음 공부로 가 볼까요?</p>', [['다음으로', function () { shut(); RES = { k: 'gr', n: n, s: R.ok }; P.mark(m.key); check(); }], ['더 풀래요', shut]], 0, 'happy'); }); return; }
    else if (n === 10) s = '절반 왔어요. 지금까지 ' + R.ok + '개 맞혔어요.';
    else if (R.row === 3 && !R.said.row) { R.said.row = 1; s = '세 개 이어서 맞혔어요. 잘하고 있어요.'; }
    /* 답마다 반드시 평가한다: 맞으면 왜 맞았는지, 틀리면 무엇을 봐야 하는지 */
    if (!s) { s = '<b>' + W.SodaCoach.head(ok) + '</b>'; ms = ok ? 4500 : 8000; if (it && (ok || !e)) e = FM.okOf(it); if (e) s += ' ' + e; } else if (ok && it && (e = FM.okOf(it)) && s.length < 40) s = '<b>' + s + '</b> ' + e;
    setTimeout(function () { if (n === R.n) react(s, ms, ok ? R.row > 2 ? 'cheer' : 'happy' : 'think', 1); }, 120);
  }
  function later(n, f) { setTimeout(function () { if (n === R.n) f(); }, 900); }
  function form() {
    var g = W.FTE && W.FTE.gen, at = '';
    if (g) W.FTE.gen = function () { return (IT = g.apply(this, arguments)); };
    setInterval(function () {
      var q = $('#sent'), nx = $('#next'), op = q && !(nx && nx.offsetParent), b;
      if (!q) { if (R.t) { hints(); R.t = 0; } if (location.hash !== at) { at = location.hash; last = null; lobby(); } return; }
      at = '';
      if (!R.t) { shut(); all('.nc-hl').forEach(function (x) { x.classList.remove('nc-hl'); }); R = { n: 0, ok: 0, row: 0, miss: {}, said: {}, t: Date.now(), hint: 0 }; if (timed()) return; b = IT && W.FTE.BY && W.FTE.BY[IT.drill]; say(IT && IT.drill === 'rel' ? '천천히 해요. 앞 명사의 성을 보고, 관계문의 동사나 전치사를 보세요.' : b && b.sub ? '천천히 해요. 여기서 볼 것: <b>' + esc(b.sub) + '</b>' : '천천히 해요. 문장을 끝까지 읽어요.', 7000); return; }
      if (R.q !== q.textContent) { R.q = q.textContent; R.qt = Date.now(); if (R.n) { R.t = Date.now(); R.wait = 0; } }
      if (op && !R.wait && !timed() && free() && Date.now() - R.t > PAUSE) { R.wait = 1; say(FM.hintOf(IT) || '서두르지 않아도 돼요. 떠오르는 답을 먼저 골라 보세요.', 10000); act('point'); }
    }, 500);
    ['pointerdown', 'keydown'].forEach(function (e) { D.addEventListener(e, function () { if (R.t) R.t = Date.now(); }, true); });
    W.addEventListener('pagehide', hints);
  }
  /* 고르기 화면: 오늘의 연습이면 할 것을 짚고, 자꾸 틀린 칸이면 예문으로 까닭부터 설명한다 */
  function lobby() {
    var m = mine(), b = $('.ft-mode.pri'), x, i, g = W.FTE && W.FTE.gen;
    if (!m || !exact(m) || !b) return;
    b.classList.add('nc-hl');
    if (m.c && g) { try { i = {}; i[m.c] = 1; x = g(m.key.slice(3), { weights: i }, W.FTE.rng(L.today()), []); if (x && x.cell !== m.c) x = null; if (x) x.drill = m.key.slice(3); } catch (e) {} IT = null; }
    if (x && x.full && x.full[0]) tell('<p><b>풀기 전에 한 문장만 같이 봐요.</b></p><p lang="de">' + esc(x.full[0][1]) + '</p>' + FM.whyOf(x), [['이해했어요', shut]], 0, 'point');
    else say('「20문항 연습」을 눌러 시작해요.' + (m.max ? ' 오늘은 ' + m.max + '문제만 풀어요.' : ''), 8000);
  }

  /* ── 단어: 지문에서 누르면 바로 알려 준다. 뜻은 미리 만든 자료(gloss/)라 누를 때 비용이 없다 ── */
  var lastW = '', wm, seenW = {}, paraN = {}, GL = null;
  function gloss(lv) { if (W.SodaCoachGloss) { GL = W.SodaCoachGloss; return; } var s = D.createElement('script'); s.src = B + 'gloss/' + lv.toLowerCase() + '.js?v=' + W.SodaCoachV; s.onload = function () { GL = W.SodaCoachGloss; }; D.head.appendChild(s); }
  function unmark() { if (wm && wm.parentNode) { var p = wm.parentNode; while (wm.firstChild) p.insertBefore(wm.firstChild, wm); p.removeChild(wm); p.normalize(); } wm = null; }
  function wordAt(e) {
    var n, o, r, s, w = /[A-Za-zÄÖÜäöüßé-]/, a, b, q;
    if (D.caretPositionFromPoint) { r = D.caretPositionFromPoint(e.clientX, e.clientY); n = r && r.offsetNode; o = r && r.offset; } else if (D.caretRangeFromPoint) { r = D.caretRangeFromPoint(e.clientX, e.clientY); n = r && r.startContainer; o = r && r.startOffset; }
    if (!n || n.nodeType !== 3) return null;
    s = n.nodeValue; a = b = o; while (a > 0 && w.test(s[a - 1])) a--; while (b < s.length && w.test(s[b])) b++; if (b <= a) return null;
    r = D.createRange(); r.setStart(n, a); r.setEnd(n, b); q = r.getBoundingClientRect(); return e.clientX < q.left - 6 || e.clientX > q.right + 6 ? null : r;
  }
  function find(w, no) { var g = GL, l = [w, w.toLowerCase(), w.charAt(0).toUpperCase() + w.slice(1)], t = g && no && g.T[no] || {}, i; if (!g) return null; for (i = 0; i < 3; i++) if (t[l[i]] != null) return g.M[t[l[i]]]; for (i = 0; i < 3; i++) if (g.G[l[i]] != null) return g.M[g.G[l[i]]]; return null; }
  /* 오늘 같은 단어를 몇 번째 묻는지. 두 번째에는 「내 단어」에 담아 내일 복습에 나오게 한다 */
  function again(h) { var k = 'soda-coach:w', o = L.get(k), T = L.today(); if (!o || o.d !== T) o = { d: T, w: {} }; o.w[h] = (o.w[h] || 0) + 1; try { localStorage.setItem(k, JSON.stringify(o)); } catch (e) {} return o.w[h]; }
  function word(r, o) {
    var w = lastW = r.toString().replace(/^-+|-+$/g, ''), g = find(w, o.no), el = r.startContainer.parentNode.closest('p,.pde'), k = el && el.textContent.slice(0, 30), b = [], extra = '', head, has;
    unmark(); wm = D.createElement('mark'); wm.className = 'nc-w1'; try { r.surroundContents(wm); } catch (e) { wm = null; }
    if (k && !seenW[k + w]) { seenW[k + w] = 1; paraN[k] = (paraN[k] || 0) + 1; }
    if (o.ko) { b.push(['단락 해석 보기', function () { shut(); o.ko(el); }]); if (paraN[k] === 3) extra = '<p class="nc-of">이 단락에서 세 단어를 물어봤어요. 전체 뜻을 먼저 볼까요?</p>'; else if (g) b = []; }
    else if (paraN[k] === 3) extra = '<p class="nc-of">모르는 단어가 많아도 괜찮아요. 문제에 나온 내용만 찾으면 돼요.</p>';
    if (!g) { tell('<p>「<span lang="de">' + esc(w) + '</span>」는 이름이거나 단어장에 없는 말이에요.' + (o.ko ? ' 단락의 해석에서 확인할 수 있어요.' : ' 몰라도 문제를 푸는 데 괜찮아요.') + '</p>', b, o.ko ? 0 : 6000); return; }
    head = g[0] === '-' ? w : g[0]; has = L.mw.has(head);
    var nt = g[0] !== '-' ? again(head) : 0, ent = { de: head, ko: g[1], ex: o.ex ? o.ex(el, w) : '', src: 'lese', ref: o.ref || '', url: o.url || '' };
    if (nt > 1 && !has) { L.mw.add(ent); extra = '<p>아까도 본 단어예요. 내일 복습에 넣어 둘게요.</p>' + extra; b.push(['빼기', function (e) { L.mw.removeDe(head); e.textContent = '복습에서 뺐어요'; e.disabled = true; }]); }
    else if (nt > 1) extra = '<p>' + (nt > 2 ? '한 번 더 보면 더 오래 남아요. 예문을 소리 내어 읽어 보세요.' : '아까도 본 단어예요. 복습에 들어 있어요.') + '</p>' + extra;
    if (g[0] !== '-' && !(nt > 1 && !has)) b.push([has ? '내 단어에 있어요' : '내 단어에 담기', function (e) { L.mw.add(ent); e.textContent = '담았어요. 내일 복습에 나와요'; e.disabled = true; }]);
    tell('<p class="nc-wd"><b lang="de">' + esc(head) + '</b> ' + esc(g[1]) + '</p>' + (g[2] ? '<p>' + esc(g[2]) + '</p>' : '') + extra, b, 0, 'talk');
    if (has) { all('.nc-bt button', tk).pop().disabled = true; }
  }
  function words(sel, o, skip) {
    D.documentElement.classList.add('nc-rd');
    D.addEventListener('click', function (e) {
      var s = W.getSelection(), r; if (!e.target.closest(sel) || e.target.closest('button,a,label,input,select') || s && !s.isCollapsed || skip && skip()) return;
      r = wordAt(e); if (r) word(r, o());
    });
  }
  /* 글에서 근거가 되는 자리를 칠하고 보여 준다 */
  function showEv(root, txt, cls) {
    var i, n, w, r, m; all('mark.nc-ev').forEach(function (x) { var p = x.parentNode; while (x.firstChild) p.insertBefore(x.firstChild, x); p.removeChild(x); p.normalize(); }); unmark();
    if (!root || !txt) return null; root.normalize(); w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while ((n = w.nextNode())) { i = n.nodeValue.indexOf(txt); if (i >= 0) { r = D.createRange(); r.setStart(n, i); r.setEnd(n, i + txt.length); m = D.createElement('mark'); m.className = 'nc-ev ' + (cls || ''); r.surroundContents(m); m.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); return m; } }
    return null;
  }

  /* ── 독해: 읽기 전에 중요한 단어 셋, 읽는 중에는 문제와 이어 주고, 틀리면 답 대신 근거 자리를 보여 준다 ── */
  function lese() {
    var T = null, cur = '', at = {}, idle = 0;
    function tab(id) { location.hash = location.hash.replace(/^#?\/?([^/]+)\/([^/]+).*$/, '#/$1/$2/' + id); }
    function text() { var m = /^#\/?([abc]\d)\/(\d+)/i.exec(location.hash), a = m && W.LESE_DATA && W.LESE_DATA[m[1].toUpperCase()]; return a ? a.filter(function (x) { return +x.no === +m[2]; })[0] : null; }
    function koBtn(el) { var x = el && el.closest('[id^="p-"]'), b = x && $('[data-act="ko"]', x); if (b) { if (b.getAttribute('aria-expanded') !== 'true') b.click(); setTimeout(function () { x.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); }, 60); } }
    function solo() { var m = mine(); return m && m.solo && exact(m); }
    words('#textbox .pde,.q-t', function () { return { no: T && T.no, ko: koBtn, ref: T ? T.title : '', url: 'lesetraining/' + location.hash, ex: function (el, w) { var s = el ? el.textContent.replace(/^\d+/, '').split(/(?<=[.!?])\s+/).filter(function (x) { return x.indexOf(w) >= 0; })[0] : ''; return s || ''; } }; }, function () { return $('.pb.mk') || !T; });
    function enter() {
      at = {}; paraN = {}; seenW = {}; gloss(T.level); var qs = T.questions.map(function (q) { return q.q + ' ' + (q.evidence || ''); }).join(' ').toLowerCase(), v = T.vocab.filter(function (x) { return !/\s\+|…/.test(x.de); }), h, three;
      if (solo()) { tell('<p><b>이번에는 혼자 풀어 봐요.</b> 시험처럼 ' + Math.round(T.words / 25) + '분 안에 읽고 풀어요. 다 마치면 제가 다시 올게요.</p>', [['시작할게요', shut]], 0, 'cheer'); return; }
      if (peekDone(T)) return;
      h = v.filter(function (x) { var s = x.de.replace(/^(der\/die|der|die|das|sich)\s+/, '').split(',')[0].replace(/[|(].*$/, '').toLowerCase(); return s.length > 4 && qs.indexOf(s.slice(0, Math.max(5, s.length - 2))) >= 0; }); three = h.concat(v.filter(function (x) { return h.indexOf(x) < 0; })).slice(0, 3);
      tell('<p><b>읽기 전에 세 단어만 알고 가요.</b></p><p class="nc-3w">' + three.map(function (x) { return '<b lang="de">' + esc(x.de) + '</b> ' + esc(x.ko.replace(/\s*\(.*\)$/, '')); }).join('<br>') + '</p><p>다른 단어는 글에서 누르면 바로 알려 드려요.</p>', [['읽기 시작', shut]], 0, 'point');
    }
    function peekDone(t) { return L.arr(L.get('soda-lese-log')).some(function (r) { return r.id === t.id && L.dnum(r.ts) === L.today(); }); }
    setInterval(function () {
      var t = text(), k = t ? t.id : ''; if (k !== cur && (!t || $('#textbox'))) { cur = k; T = t; shut(); if (t) enter(); }
      if (T && $('#textbox') && $('#textbox').offsetParent && !solo() && free() && !at.idle && Date.now() - idle > 75000 && idle) { at.idle = 1; say('모르는 단어가 있으면 누르세요. 바로 알려 드려요.', 8000); }
    }, 500);
    ['pointerdown', 'keydown', 'scroll'].forEach(function (x) { W.addEventListener(x, function () { idle = Date.now(); }, { passive: true, capture: true }); });
    W.addEventListener('scroll', function () {
      if (!T || solo() || peekDone(T)) return;
      T.paragraphs.forEach(function (p, i) {
        var e = D.getElementById('p-' + i), q, n, z = T.paragraphs.length - 1; if (!e || !e.offsetParent || at[i] || e.getBoundingClientRect().bottom > W.innerHeight * 0.55) return; at[i] = 1;
        if (i === z) { tell('<p><b>다 읽었어요.</b> 이제 문제를 같이 풀어요.</p>', [['문제 풀기', function () { shut(); tab('aufgaben'); W.scrollTo(0, 0); }]], 0, 'cheer'); return; }
        T.questions.some(function (x, j) { if (x.evidence && p.de.indexOf(x.evidence) >= 0) { q = x; n = j + 1; return true; } return false; });
        if (q && free() && (at.q = (at.q || 0) + 1) < 4) tell('<p>방금 읽은 단락에 <b>' + n + '번 문제</b>의 답이 있어요.</p><p lang="de" class="nc-qq">' + esc(q.q) + '</p>', [], 7000);
      });
    }, { passive: true });
    D.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act="pick"]'), i, q; if (!b || b.disabled || !T || solo()) return; i = +b.getAttribute('data-q'); q = T.questions[i]; if (!q || $('#q-' + i + ' .graded,#q-' + i + '.graded')) return;
      if (+b.getAttribute('data-o') === +q.answer) { var fx = W.SodaCoach.first(q.explain, 120); tell('<p><b>' + W.SodaCoach.head(1) + '</b> ' + esc(fx || '근거를 잘 찾았어요.') + '</p>', [], 5000, 'happy'); }
      else tell('<p>' + co()[2] + (q.evidence ? (i + 1) + '번은 글의 이 자리를 보면 풀려요.' : '글에서 같은 내용을 한 번 더 찾아보세요.') + '</p>', q.evidence ? [['그 자리 보기', function () {
        tab('text'); setTimeout(function () { var m = showEv($('#textbox'), q.evidence); tell('<p><b>' + (i + 1) + '번</b> <span lang="de">' + esc(q.q) + '</span></p><p>' + (m ? '칠한 문장과 뜻이 같은지 비교해 보세요.' : '이 내용이 나오는 단락을 다시 읽어 보세요.') + '</p>', [['문제로 돌아가기', function () { shut(); tab('aufgaben'); setTimeout(function () { var x = D.getElementById('q-' + i); if (x) x.scrollIntoView({ block: 'center' }); }, 150); }]], 0, 'point'); }, 250);
      }]] : [], 0, 'think');
    });
  }

  /* ── 그 밖의 훈련: 시작할 때 방법을 알려 주고, 중간에 알아보고, 마치면 다음으로 이끈다 ── */
  var TIP = { hoertraining: '먼저 문제를 읽고, 글은 보지 않은 채로 들어요. 안 들린 곳은 나중에 다시 들으면 돼요.', schreibtraining: '글의 구조를 먼저 보고, 세 문장만 쓴다고 생각하고 시작해요.', sprechtraining: '소리 내어 읽어요. 처음에는 천천히, 두 번째는 대화하듯이 해요.', vokalab: '오늘 몫만 해요. 모르는 단어는 한 번에 외우지 않아도 다시 나와요.', wiederholung: '전에 틀렸던 것들이에요. 기억나지 않아도 괜찮아요. 지금 다시 보면 오래 남아요.', ausdruecke: '표현을 소리 내어 읽어요. 쓸 것 같은 표현만 골라도 좋아요.', grammatik: '설명을 읽고 예문 하나를 소리 내어 읽어 보세요.' };
  function other() {
    var t0 = Date.now(), act0 = Date.now(), on = 0, told = {}, where = '';
    ['pointerdown', 'keydown', 'scroll', 'wheel'].forEach(function (x) { W.addEventListener(x, function () { act0 = Date.now(); }, { passive: true, capture: true }); });
    function greet() {
      var m = mine(), nx = P.next(TD), k = SITE + (m && exact(m) ? m.key : m ? '' : 'x'); if (told[k] || where === location.hash && told[k]) return; where = location.hash;
      if (m && (exact(m) || !/#/.test(m.u))) { told[k] = 1; if (TIP[SITE]) say('<b>' + esc(m.t) + '</b><br>' + TIP[SITE], 11000); }
      else if (m && !told[k]) { told[k] = 1; tell('<p>오늘 여기서 할 것은 ' + jb(m.t, '이에요', '예요') + '.</p>', [['바로 가기', function () { shut(); location.href = url(m); }]], 0, 'point'); tk.soft = 1; }
      else if (!m && nx && !told.x) { told.x = 1; if (!once('x')) say('계획에 없는 공부도 좋아요. 오늘 계획에서 먼저 할 것은 ' + jb(nx.t, '이에요', '예요') + '.', 8000); }
    }
    setTimeout(greet, 900); W.addEventListener('hashchange', function () { setTimeout(greet, 900); });
    setInterval(function () {
      if (D.hidden || Date.now() - act0 > 90000) return; on += 5; var m = mine(); if (!m) return;
      if (on === 480 && free()) say('벌써 8분 했어요. 집중을 잘하고 있어요.', 6000);
      if (!AUTO[m.k] && m.k !== 'wo' && m.k !== 'sc' && exact(m) && on >= 240 && !told.end && free()) { told.end = 1; tell('<p><b>끝까지 해 봤나요?</b> 다 했으면 알려 주세요.</p>', [['다 했어요', function () { shut(); P.mark(m.key); check(); }], ['조금 더 할게요', function () { shut(); on = 120; told.end = 0; }]], 0, 'talk'); }
    }, 5000);
  }
  function once(k) { k = 'soda-coach-said:' + k; try { var t = String(L.today()), o = W.sessionStorage.getItem(k) === t; W.sessionStorage.setItem(k, t); return o; } catch (e) { return false; } }
  var wrote = -1;
  function writing(t) {   /* 쓰기: 처음 열 단어, 목표의 절반, 목표를 채운 때 */
    var m = /^#\/?([abc]\d)\/(\d+)/i.exec(location.hash), x = m && (DATA.schreib[m[1].toUpperCase()] || []).filter(function (c) { return +c[0] === +m[2]; })[0], goal = x && x[3] && x[3][0] || 80, n = t.trim() ? t.trim().split(/\s+/).length : 0, step = n >= goal ? 3 : n >= goal / 2 ? 2 : n >= 10 ? 1 : 0;
    if (wrote < 0) { wrote = step; return; } if (step <= wrote || SITE !== 'schreibtraining') return; wrote = step;
    if (step === 3) { clearTimeout(ckT); tell('<p><b>' + n + '단어를 썼어요.</b> 필요한 만큼 다 썼어요. 이제 동사의 자리와 어미만 한 번 훑어보세요.</p>', [['다 봤어요', function () { shut(); var i = mine(); if (i) P.mark(i.key); check(); }]], 0, 'cheer'); }
    else say(step === 2 ? '절반을 썼어요. 다음 문장은 deshalb나 außerdem으로 이어 보세요.' : '시작이 가장 어려운데 벌써 ' + n + '단어예요.', 7000);
  }

  /* ── 휴대폰 공부 화면 맨 위의 얇은 줄: 오늘 진도. 누르면 코치 페이지 ── */
  var bar, STRIP = { formentrainer: 1, lesetraining: 1 };
  function strip() {
    var on = TD && STRIP[SITE] && !W.matchMedia(WB).matches, n = nDone(), t = TD ? TD.list.length : 0; if (bar) bar.remove(); bar = null;
    if (on) { bar = D.createElement('a'); bar.href = ROOT + 'coach/'; bar.className = 'nc-bar'; bar.style.textDecoration = 'none'; bar.style.boxSizing = 'border-box'; bar.setAttribute('aria-label', '코치 페이지 열기. 오늘 ' + t + '개 중 ' + n + '개 마침'); bar.innerHTML = '<span><b>오늘</b><i><u style="width:' + pc(n, t) + '"></u></i><em>' + n + '/' + t + '</em></span>' + ARROW; D.body.appendChild(bar); }
    D.documentElement.classList.toggle('nc-strip', !!on); push();
  }
  function push() {   /* 페이지가 위에 고정해 둔 것을 줄 아래로 내린다 */
    var on = D.documentElement.classList.contains('nc-strip');
    all('body *').forEach(function (e) {
      var c = typeof e.className === 'string' ? e.className : ''; if (/^nc-/.test(c)) return;
      if (e.hasAttribute('data-nc-top')) { if (!on) { e.style.top = ''; e.removeAttribute('data-nc-top'); } return; } if (!on) return;
      var s = getComputedStyle(e), y = parseFloat(s.top); if (!/fixed|sticky/.test(s.position) || !(y < 200) || s.position === 'fixed' && s.bottom === '0px') return;
      e.setAttribute('data-nc-top', ''); e.style.setProperty('top', y + 38 + 'px', 'important');
    });
  }

  /* ── 목차 첫 화면: 한마디, 오늘 첫 공부, 코치 페이지 ── */
  function homeHTML() {
    var nx = P.next(TD), s, D0 = TD && TD.D;
    if (!TD) return '<section class="nc-h nc-hm" aria-label="눈치코치"><div class="nc-hi"><img src="' + img('face') + '" alt="' + co()[0] + ' 코치" width="336" height="336"><p>시험까지 함께 계획을 세워요.</p></div><div class="nc-bd"><a class="nc-one" href="' + ROOT + 'coach/"><span><b>코치와 시작하기</b><small>네 가지만 고르면 돼요 · 1분</small></span><i>' + ARROW + '</i></a></div></section>';
    s = !nx ? '오늘 공부를 모두 마쳤어요.' : TD.rest && !nDone() ? '오늘은 쉬는 날이에요. 푹 쉬어요.' : nDone() ? TD.list.length - nDone() === 1 ? '이제 하나만 더 하면 끝나요.' : '잘하고 있어요. ' + (TD.list.length - nDone()) + '개 남았어요.' : D0.j && D0.use ? short(D0.j.r[0]) : '오늘은 ' + (nx.k === 'wo' ? '단어로 가볍게' : P.AR[nx.k === 'ex' ? 'wo' : nx.k][0] + '부터') + ' 시작해요.';
    return '<section class="nc-h nc-hm" aria-label="눈치코치"><div class="nc-hi"><img src="' + img('face') + '" alt="' + co()[0] + ' 코치" width="336" height="336"><p>' + s + '</p></div><div class="nc-bd">' +
      (nx ? '<a class="nc-one" href="' + esc(url(nx)) + '"><span><b>' + esc(nx.t) + '</b><small>' + esc(nx.a) + ' · ' + nx.m + '분</small></span><i>' + ARROW + '</i></a>' : '') + '<a class="nc-sub" href="' + ROOT + 'coach/">코치 페이지에서 브리핑 보기</a></div></section>';
  }
  function short(r) { return { eve: '오늘은 가볍게 훑어보고 푹 쉬어요.', two: '이제 실전처럼 연습해요.', miss: '다시 와서 반가워요. 가볍게 시작해요.', late: '밀린 공부는 조금씩 따라잡아요.', rep: '자꾸 틀리던 것부터 잡고 가요.', fast: '오늘은 천천히, 적게 풀어요.', slow: '오늘은 한 단계 쉬운 것부터 해요.', easy: '오늘은 한 단계 올라가요.', gap: '오늘 읽기는 혼자 풀어 봐요.', night: '어려운 것을 먼저 해요.', due: '잊기 전에 복습부터 해요.' }[r] || '오늘도 함께해요.'; }
  function home() {
    var box = $('#ml'), io; if (!box) return;
    function draw() {
      if ($('.nc-h', box)) return; load(); all('.ml-h,.ml-now,.ml-w,.ml-rest,.ml-re,.ml-ziel,.ml-st', box).forEach(function (e) { e.remove(); });
      box.insertAdjacentHTML('afterbegin', homeHTML()); box.hidden = false; if (!TD) return;
      mount(); if (io) io.disconnect(); if (!W.IntersectionObserver) return;
      io = new IntersectionObserver(function (e) { var on = e[e.length - 1].isIntersecting; face.hidden = on; if (on) { hide(); close(); } }, { threshold: 0.15 }); io.observe($('.nc-h', box));
    }
    draw(); new MutationObserver(draw).observe(box, { childList: true });
    function again() { var h = $('.nc-h', box); if (h) h.remove(); }
    D.addEventListener('visibilitychange', function () { if (!D.hidden) again(); }); W.addEventListener('soda-coach-sync', again);
  }

  W.SodaCoach = { P: P, L: L, B: B, ROOT: ROOT, CO: CO, ARROW: ARROW, PAUSE: PAUSE, $: $, all: all, esc: esc, url: url, dt: dt, pc: pc, r10: r10, img: img, act: act, live3d: live3d, live: function (x) { if (x !== undefined) live3 = x; return live3; }, load: load, S: function () { return S; }, TD: function () { return TD; }, nDone: nDone, stepsHTML: stepsHTML, mount: mount, tell: tell, shut: shut, free: free, say: say, words: words, showEv: showEv, gloss: gloss, goTo: goTo, mine: mine, check: check, co: co, react: react, beat: function () { return BT; }, open: open, close: close, face: function () { return face; }, it: function () { return IT; }, last: function () { return last; }, word: function () { return lastW; }, site: function () { return SITE; } };
  function script(f) { var s = D.createElement('script'); s.src = B + f + '?v=' + (W.SodaCoachV || '1'); D.head.appendChild(s); }
  /* 오늘 계획이 아직 없으면 다른 기기에서 한 것을 잠깐 기다린다(서버가 늦으면 그냥 시작) */
  function start() {
    var s = P.load(), N = W.SodaCoachNet; if (!N || s.lv && s.days[L.today()]) { begin(); return; }
    var on = 0, go = function () { if (!on) { on = 1; begin(); } }; N.first.then(go, go); setTimeout(go, s.lv ? 1800 : 4000);
  }
  function begin() {
    if (SITE === 'coach') { script('page.js'); return; }
    load(); if (S.hide) return;
    if (SITE === '') { home(); return; }
    if (!TD) return;   /* 계획을 세우기 전에는 공부 화면에 나오지 않는다 */
    if (SITE === 'exam') { script('exam.js'); return; }
    if (SITE === 'x' || SITE === 'mein-lernen' || SITE === 'konto') return;
    SEEN = {}; TD.list.forEach(function (x) { if (x.d) SEEN[x.key] = 1; });
    W.addEventListener('soda-coach-sync', function () { SEEN = null; load(); SEEN = {}; if (TD) TD.list.forEach(function (x) { if (x.d) SEEN[x.key] = 1; }); strip(); });
    mount(); strip(); W.matchMedia(WB).addEventListener('change', strip); W.addEventListener('hashchange', function () { setTimeout(push, 80); });
    if (SITE === 'formentrainer') form(); else if (SITE === 'lesetraining') lese(); else other();
    setInterval(check, 30000);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})(window, document);
