/* 눈치코치 · 누를 때마다 반응하기. 학생이 무엇을 누르면 코치가 바로 반응한다(AI 없음).
   1) 답을 고른 것이면 맞았는지와 그 까닭 한 줄: 까닭은 그 앱이 이미 화면에 적는 풀이에서 가져온다(새로 지어내지 않는다).
   2) 뜻이 있는 단추면 한마디(같은 말은 두 번까지), 그 밖에는 표정과 몸짓. 누른 쪽을 바라본다.
   변화 훈련의 답은 coach.js 의 answered(), 독해와 모의고사의 답은 lese()와 exam.js 가 먼저 말하고, 여기서는 아무 반응이 없었던 누름만 맡는다.
   모의고사 실전 모드와 시험처럼 푸는 화면에서는 반응하지 않는다. */
(function (W, D) {
  'use strict';
  var C = W.SodaCoach, $ = C.$, all = C.all, esc = C.esc, SITE = C.site(), told = {}, row = 0, nth = 0, T = 0;
  var OK = { klara: ['맞아요.', '정확해요.', '잘 골랐어요.'], emil: ['맞았어요!', '해냈네요!', '좋아요!'], greta: ['맞아요.', '좋아요.', '정확해요.'], albert: ['맞아요.', '그렇죠.', '잘 찾았어요.'], romi: ['Richtig!', 'Genau!', 'Super!'], anton: ['맞아요.', '정확해요.', '확인했어요. 맞아요.'] },
    NO = { klara: ['다른 답이에요.', '아쉬워요.'], emil: ['괜찮아요! 다른 답이에요.', '다시 보면 돼요!'], greta: ['아니에요.', '다른 답이에요.'], albert: ['다른 답이에요. 왜일까요?', '이건 아니에요.'], romi: ['앗, 달라요.', '아깝네요.'], anton: ['다른 답이에요.', '이건 아니에요.'] };
  C.head = function (ok) { var a = (ok ? OK : NO)[C.S().who] || (ok ? OK : NO).klara; return a[nth++ % a.length]; };
  /* 풀이의 첫 문장. 길면 쓰지 않는다 */
  C.first = function (t, n) { t = String(t || '').replace(/\s+/g, ' ').trim(); var m = /^.*?[요다]\.(?=\s|$)/.exec(t); t = m ? m[0] : t; return t.length > (n || 110) ? '' : t; };
  /* 앱마다 [맞음, 틀림, 까닭을 찾는 법] */
  var near = function (e, box, s) { var b = e.closest(box) || e.parentNode, x = b && b.querySelector(s); return x ? C.first(x.textContent) : ''; }, V = {
    hoertraining: ['.fb.ok:not([data-locked])', '.fb.no', function (e) { var x = e, q; while ((x = x.nextElementSibling)) { q = x.querySelector('.ev q') || x.matches('.ev') && x.querySelector('q'); if (q || x.querySelector('.fb')) break; } return q && q.textContent.length < 100 ? '들은 말: <span lang="de">' + esc(q.textContent) + '</span>' : ''; }, 1],
    schreibtraining: ['.fb-res.ok', '.fb-res.no', function (e) { return near(e, '.fb', '.st-why'); }],
    wiederholung: ['.fb-res.ok', '.fb-res.no', function (e) { var x = e, t, l = e.parentNode.querySelectorAll('.ft-why li'); if (l.length) return C.first(l[/^앞 명사/.test(l[0].textContent) ? l.length - 1 : 0].textContent, 90); while ((x = x.nextElementSibling)) { t = x.textContent.trim(); if (t && !/^(정답|쓴 답|모범)/.test(t) && !x.querySelector('a,button') && (t = C.first(t, 90)) && /[요다]\.$/.test(t)) return t; } return ''; }],
    grammatik: ['.qi.ok', '.qi.done:not(.ok)', function (e) { var x = e.querySelector('.qe'); return x ? C.first(x.textContent.replace(/^\s*(정답|풀이|해설)\s*[:：]?\s*/, '')) : ''; }],
    vokalab: ['.fq-fb.ok,.art-res.ok', '.fq-fb.no,.art-res.no', function (e) { var p = e.matches('.art-res') ? e.nextElementSibling : e.querySelector('span'); return p ? C.first(p.textContent, 90) : ''; }],
    ausdruecke: ['.vd.ok', '.vd.no', function (e) { var b = e.querySelector('b'); return b && e.matches('.no') ? '<span lang="de">' + esc(b.textContent) + '</span>' : ''; }, 1]
  }[SITE];
  function count() { return V ? [all(V[0]).filter(vis).length, all(V[1]).filter(vis).length] : [0, 0]; }
  function vis(e) { return e.getClientRects().length > 0; }
  /* 단추의 글이나 이름으로 고르는 한마디: [찾을 말, 할 말, 몸짓] */
  var ACT = [
    [/다크 모드|라이트 모드|밝은 화면|어두운 화면/, ['눈이 편한 쪽으로 보세요.'], 'happy'],
    [/해석 가리기/, ['해석 없이 읽어 볼까요? 아는 낱말부터 보면 돼요.'], 'point'],
    [/차례|목차/, ['보고 싶은 곳으로 바로 가도 돼요.'], 'point'],
    [/가리기$|모두 가리기/, ['가렸어요. 빈 자리를 소리 내어 말해 보세요.'], 'point'],
    [/^전체 보기/, ['모두 보여요. 한 번 읽고 다시 가려 보세요.'], 'talk'],
    [/단계별 연습/, ['한 줄씩 듣고 따라 말해요. 급하지 않아도 돼요.'], 'point'],
    [/원문 듣기|^듣기|🔊/, ['듣고 나서 소리 내어 따라 해 보세요.'], 'talk'],
    [/몰라요|모르겠어요|정답 보기/, ['괜찮아요. 답을 보고 한 번 소리 내어 읽어요.', '괜찮아요. 모르는 것을 찾은 것도 공부예요.'], 'talk'],
    [/^알아요/, ['좋아요. 이 단어는 조금 쉬었다가 다시 나와요.'], 'happy'],
    [/녹음 (정지|멈)/, ['녹음했어요. 들어 보고 원래 소리와 비교해 보세요.'], 'happy'],
    [/녹음/, ['듣고 있어요. 천천히 말해도 돼요.'], 'point'],
    [/1차 답안 확정/, ['1차 답을 정했어요. 이제 얼마나 들었는지 확인해요.'], 'happy'],
    [/해석|번역/, ['뜻을 봤으면 독일어 문장을 한 번 더 읽어 보세요.'], 'talk'],
    [/이 줄만 듣기|발음|따라|다시 듣기/, ['듣고 나서 소리 내어 따라 해 보세요.'], 'talk'],
    [/재생|전체 듣기|^▶/, ['안 들린 곳은 그냥 지나가도 돼요. 끝까지 들어 봐요.'], 'talk'],
    [/속도|^\d[.,]\d+ ?[x×배]/i, ['속도를 바꿨어요. 익숙해지면 원래 속도로 들어 봐요.'], 'talk'],
    [/모범|예시 글|예시 답/, ['그대로 외우기보다 쓸 만한 표현 하나를 골라 보세요.'], 'point'],
    [/힌트/, ['힌트를 봤으면 먼저 스스로 답해 보세요.'], 'think'],
    [/글자 (크게|작게)|^가[+−-]/, ['읽기 편한 크기로 맞추세요.'], 'happy'],
    [/담기|저장|즐겨/, ['담아 두었어요.'], 'happy'],
    [/인쇄|내보내기|복사/, ['종이로 봐도 좋아요. 다 하면 다시 와요.'], 'talk'],
    [/다시 (풀|하|시작)|처음부터|한 번 더/, ['좋아요. 두 번째는 더 쉬울 거예요.'], 'cheer'],
    [/그만하기|끝내기/, ['수고했어요. 여기까지 한 것도 적어 두었어요.'], 'happy']
  ], TAB = { text: '글부터 읽어요. 모르는 단어는 누르면 돼요.', aufgaben: '글에서 근거를 찾으면서 풀어요.', grammatik: '글에 나온 문법이에요. 예문 하나를 소리 내어 읽어 보세요.', wortschatz: '모르는 단어만 골라서 봐요.', grammar: '글에 나온 문법이에요. 예문 하나를 소리 내어 읽어 보세요.', vocab: '모르는 단어만 골라서 봐요.' };
  function quiet() { return C.off || D.hidden || D.documentElement.classList.contains('voka-exam') || $('.xmode') && vis($('.xmode')); }
  function label(b) { return ((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '')).replace(/\s+/g, ' ').trim().slice(0, 60); }
  function speak(t, ms, a, now) { C.react(t, ms, a, now); }
  function verdict(ok, y) {
    var l = all(V[ok ? 0 : 1]).filter(vis), e = null, d = 1e9, w; l.forEach(function (x) { var k = Math.abs(x.getBoundingClientRect().top - y); if (k < d) { d = k; e = x; } });
    row = ok ? row + 1 : 0; w = e ? V[2](e) : ''; if (w && !V[3]) w = esc(w);
    speak('<b>' + (row > 2 && row % 5 === 3 ? row + '개 이어서 맞혔어요.' : C.head(ok)) + '</b>' + (w ? ' ' + w : ''), ok ? 4500 : 8000, ok ? row > 2 ? 'cheer' : 'happy' : 'think', 1);
  }
  function chosen(b) {   /* 아직 채점하지 않는 답: 몇 개를 골랐는지 */
    var q = b.closest('.card,section,main'), g, n; if (!q || !/^(radio|option)$/.test(b.getAttribute('role') || '') && !b.matches('.opt,.op,[data-act="opt"],[data-act="item"],[data-act="pick"],input[type=radio]')) return '';
    g = {}; all('.qq,.q,fieldset,[role=radiogroup]', q).filter(vis).forEach(function (x, i) { g[i] = x.querySelector('.on,[aria-pressed=true],[aria-checked=true],input:checked,.sel') ? 1 : 0; }); n = Object.keys(g).length;
    var k = Object.keys(g).filter(function (i) { return g[i]; }).length; return n > 1 && k ? k < n ? '골랐어요. ' + (n - k) + '문제 남았어요.' : '모두 골랐어요. 이제 확인해요.' : '';
  }
  var CAUSE = { vocab: '그 단어를 담아 두고 소리까지 한 번 들어 보세요.', sound: '그 줄만 골라 세 번 듣고 따라 말하면 소리가 익숙해져요.', speed: '조금 느리게 듣고, 그다음에 원래 속도로 들어 보세요.', length: '긴 문장은 쉼표에서 나눠 들어 보세요.', trap: '듣기 전에 문항의 핵심 낱말에 줄을 그어 보세요.', focus: '5분 쉬고 짧은 줄 하나부터 다시 들어요.', none: '좋아요. 그럼 다음 세트로 가도 돼요.' };
  /* 글이 아니라 하는 일로 고르는 한마디: [이름, 할 말, 몸짓, 몇 번까지] */
  function kind(b, txt) {
    var a = b.getAttribute('data-act') || '', l, n, de = b.querySelector && b.querySelector('[lang=de],b');
    if (b.isConnected && b.matches('.chk') || /^c\d$/.test(a)) { l = all('.chk').filter(vis); n = l.filter(function (x) { return !x.classList.contains('on'); }).length; if (b.isConnected && b.matches('.chk:not(.on)')) return ['unchk', '표시를 지웠어요.', 'talk', 3]; return ['chk', n ? '좋아요. ' + n + '개 남았어요.' : '준비가 다 됐어요. 다음으로 가요.', n ? 'happy' : 'cheer', 30]; }
    if (/^rate/.test(a)) { n = b.getAttribute('data-arg'); return ['rate' + n, { 상: '잘 들었어요. 이제 작은 말까지 확인해 봐요.', 중: '절반이면 좋은 시작이에요. 안 들린 곳만 다시 들으면 돼요.', 하: '괜찮아요. 글을 보면서 들으면 훨씬 잘 들려요.' }[n] || '좋아요.', n === '하' ? 'talk' : 'happy', 2]; }
    if (a === 'tok') return ['tok', '뜻을 봤으면 그 줄을 한 번 들어 보세요. 소리까지 알아야 들려요.', 'talk', 2];
    if (a === 'und') return ['und', '좋아요. 이제 글 없이 들어도 더 잘 들릴 거예요.', 'happy', 2];
    if (a === 'cause') { n = b.getAttribute('data-arg'); l = CAUSE[n]; return l ? [a + n, l, 'talk', 3] : null; }
    if (a === 'peek' || a === 'blank' || a === 'flip') return ['peek', '확인했으면 보지 않고 한 번 말해 보세요.', 'talk', 2];
    if (a === 'open' && SITE === 'ausdruecke') return ['open', '예문까지 읽으면 오래 기억나요.', 'point', 2];
    if (b.matches('.lv,.lvrow')) return ['lv', (txt.match(/[ABC][12]/) || ['이 레벨'])[0] + '부터 봐요.', 'happy', 3];
    if (b.matches('.card,.secbtn')) return ['card', '좋아요. 이것부터 해 봐요.', 'happy', 2];
    return null;
  }
  function after(b, t0, c0, y, txt, tab) {
    if (quiet()) return; var c1 = count(), i, s, k; if (c1[1] > c0[1]) { verdict(false, y); return; } if (c1[0] > c0[0]) { verdict(true, y); return; }
    if (C.beat() >= t0) return;   /* 다른 곳에서 이미 반응함 */
    if (!b) return;
    s = tab && TAB[tab] || chosen(b); if (s && !(tab && told['t' + tab])) { told['t' + tab] = tab ? 1 : 0; speak(s, 3500, 'talk'); return; }
    s = kind(b, txt); if (s) { k = told[s[0]] = (told[s[0]] || 0) + 1; if (k <= (s[3] || 2)) { speak(s[1], 4000, s[2]); return; } C.act(s[2], 1.2); return; }
    for (i = 0; i < ACT.length; i++) if (ACT[i][0].test(txt)) { k = told[i] = (told[i] || 0) + 1; if (k <= 2 && ACT[i][1][(k - 1) % ACT[i][1].length] && (k === 1 || ACT[i][1].length > 1)) speak(ACT[i][1][(k - 1) % ACT[i][1].length], 4000, ACT[i][2]); else C.act(ACT[i][2], 1.2); return; }
    C.act(['talk', 'happy', 'point'][T++ % 3], 1.2);
  }
  function hit(e) {
    if (quiet()) return; var x = e.target && e.target.closest ? e.target : null, b = x && x.closest('button,a[href],input,select,textarea,label,summary,[role=button],[role=tab],[role=option],[data-act],[data-w],[onclick]'), t0 = Date.now(), c0, y, txt, tab;
    if (!x || x.closest('.nc-face,.nc-bub,.nc-pan,.nc-tk')) return; if (e.type === 'click' && !e.isTrusted) return;
    if (e.type === 'keydown' && !(e.key === 'Enter' || /^[1-9]$/.test(e.key) && !/INPUT|TEXTAREA/.test(x.tagName))) return;
    if (e.type === 'click' && C.live() && C.live().look) try { C.live().look((e.clientX - W.innerWidth + 100) / W.innerWidth * 1.6, (e.clientY - W.innerHeight + 200) / W.innerHeight); } catch (q) {}
    if (b && b.matches('input[type=text],textarea,select')) b = null;
    c0 = count(); y = e.clientY || (x.getBoundingClientRect().top || 0); txt = b ? label(b) : ''; tab = b && b.getAttribute('data-tab'); setTimeout(function () { after(b, t0, c0, y, txt, tab); }, 160);
  }
  C.klick = function () { D.addEventListener('click', hit, true); D.addEventListener('keydown', hit, true); };
  if (SITE !== 'exam') C.klick();
})(window, document);
