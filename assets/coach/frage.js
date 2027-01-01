/* 눈치코치 · 공부하다가 묻기. 코치를 누르면 열리는 칸 아래의 한 줄에서 묻고, 답은 그 자리에서 읽습니다. 채팅 화면은 따로 두지 않습니다(중심은 계획과 진행).
   ctx(): 지금 화면을 글로 적어 함께 보냅니다. 아직 푸는 문제에는 「정답을 말하지 않는다」를 붙입니다(서버의 지시와 짝). 질문과 답은 이 화면을 떠나면 사라지고 서버에도 남지 않습니다. */
(function (W, D) {
  'use strict';
  var C = W.SodaCoach, P = C.P, L = C.L, $ = C.$, all = C.all, esc = C.esc, turns = [], asking = 0, SECRET = '학생이 아직 푸는 중이다. 정답을 말하지 않는다.';
  function plain(h) { var d = D.createElement('div'); d.innerHTML = String(h || '').replace(/<\/p>|<br>/g, '\n'); return d.textContent.replace(/[ \t]+/g, ' ').trim(); }
  function cut(t, n) { t = String(t || '').replace(/\s*\n\s*/g, '\n').replace(/[ \t]+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + ' …' : t; }
  function near(l) { var m = W.innerHeight * 0.45, b = null, x = 1e9; l.forEach(function (e) { var r = e.getBoundingClientRect(), d = Math.abs((r.top + Math.min(r.bottom, r.top + 300)) / 2 - m); if (r.height && d < x) { x = d; b = e; } }); return b; }
  /* 화면에 보이는 글 */
  function seen(n) {
    var o = [], w = D.createTreeWalker($('main') || D.body, NodeFilter.SHOW_TEXT), t, r, e; while ((t = w.nextNode()) && o.join(' ').length < n) { e = t.parentElement; if (!t.nodeValue.trim() || !e || e.closest('script,style,[hidden],nav,svg,' + (C.site() === 'coach' ? '.nc-pan' : '[class^="nc-"]'))) continue; r = e.getBoundingClientRect(); if (r.height && r.bottom > 0 && r.top < W.innerHeight) o.push(t.nodeValue.trim()); }
    return cut(o.join(' '), n);
  }
  function form() {
    var it = C.it(), q = $('#sent'), open = q && q.offsetParent && !($('#next') && $('#next').offsetParent), b, la = C.last(), o; if (!q || !it) return '변화 훈련의 고르기 화면. ' + seen(900);
    b = W.FTE && W.FTE.BY && W.FTE.BY[it.drill] || {}; o = $('#ans form') ? '' : all('#ans button').map(function (x) { return x.textContent.trim().replace(/^\d\s*/, ''); }).join(' / ');
    return '변화 훈련: ' + (b.title || b.t || C.P.cellName([it.drill, ''])) + '\n문제: ' + cut(q.textContent, 300) + (open ? (o ? '\n보기: ' + cut(o, 300) : '\n학생이 답을 직접 쓴다.') + '\n' + SECRET + ' (정답: ' + (it.alts || [it.ans]).join(', ') + ')' : '\n학생이 답을 골랐다. 정답: ' + (it.alts || [it.ans]).join(', ')) + '\n풀이: ' + cut(plain(W.SodaCoachForm.whyOf(it)), 700) + (open && la ? '\n바로 앞에서 틀린 문제: ' + cut(la.ko + '. ' + plain(la.why), 400) : '');
  }
  function lese() {
    var m = /^#\/?([abc]\d)\/(\d+)/i.exec(location.hash), a = m && W.LESE_DATA && W.LESE_DATA[m[1].toUpperCase()], T = a && a.filter(function (x) { return +x.no === +m[2]; })[0], e, i, q, done, s, w = C.word(); if (!T) return '독해 훈련의 글 고르기 화면. ' + seen(700);
    s = '독해 훈련: ' + T.title + ' (' + T.titleKo + ')\n글:\n' + cut(T.paragraphs.map(function (p) { return p.de; }).join('\n'), 4200); if (w) s += '\n방금 누른 단어: ' + w;
    e = near(all('[id^="q-"]').filter(function (x) { return x.offsetParent && /^q-\d+$/.test(x.id); })); if (!e) return s + '\n학생은 글을 읽고 있다. 아직 문제를 풀지 않았다. 글의 뜻은 물으면 알려 준다.';
    i = +e.id.slice(2); q = T.questions[i]; if (!q) return s; done = e.classList.contains('graded') || !!$('.graded', e);
    return s + '\n지금 보는 문제 ' + (i + 1) + '번: ' + cut(e.innerText, 600) + '\n' + (done ? '채점이 끝났다.' : SECRET) + '\n풀이: ' + cut(q.explain, 600);
  }
  var NM = { hoertraining: '듣기 훈련', schreibtraining: '쓰기 훈련', sprechtraining: '말하기 훈련', vokalab: '단어장 Vokalab', wiederholung: '오늘 복습', ausdruecke: '표현 카드', grammatik: '문법 교재' };
  function ctx() {
    var S = C.site(), d, t; if (C.ctx) return C.ctx(cut, near, SECRET); if (S === 'formentrainer') return form(); if (S === 'lesetraining') return lese();
    if (S === 'coach') return '코치 페이지의 칠판. ' + seen(1500);
    t = (NM[S] || 'SODA Lehrwerk') + ' 화면.\n' + seen(1800); if (S === 'schreibtraining') { d = all('textarea').filter(function (x) { return x.offsetParent && x.value.trim(); })[0]; t += '\n글을 대신 써 주지 않는다.' + (d ? '\n학생이 쓰고 있는 글:\n' + cut(d.value, 1500) : ''); }
    return t + (S === 'hoertraining' || S === 'wiederholung' || S === 'vokalab' ? '\n화면에 채점 결과가 없는 문제는 ' + SECRET : '');
  }
  function record() {
    var s = C.S(), T = C.TD(), w = P.weak(), o = []; if (!s.lv) return '아직 계획을 세우지 않았다.'; o.push('목표 ' + s.lv + (s.ex ? ', 시험까지 ' + (s.ex - L.today()) + '일' : ', 시험 날짜 없음') + ', 하루 ' + P.hm(s.hr));
    if (T) o.push('오늘 계획: ' + T.list.map(function (i) { return i.t + (i.d ? '(마침)' : ''); }).join(', ')); if (w.length) o.push('자주 틀리는 것: ' + w.map(function (x) { return x.t; }).join(', ')); return o.join('. ');
  }
  function build(q) { return '학생 기록: ' + cut(record(), 700) + '\n\n지금 화면:\n' + cut(ctx(), 6000) + (turns.length ? '\n\n지난 대화:\n' + turns.slice(-3).map(function (t) { return '학생: ' + cut(t[0], 300) + '\n코치: ' + cut(t[1], 500); }).join('\n') : '') + '\n\n지금 질문: ' + q; }
  function out(t) { return esc(t).replace(/\n+/g, '<br>'); }

  C.onopen = function (pan, hint) {
    if (!W.SodaCoachNet) return; var f = D.createElement('form'), box = $('.nc-b', pan), i, b; f.className = 'nc-f';
    f.innerHTML = '<input type="text" maxlength="400" autocomplete="off" enterkeyhint="send" aria-label="코치에게 물어보기" placeholder="궁금한 것을 물어보세요"><button type="submit" aria-label="물어보기">' + C.ARROW + '</button>'; pan.appendChild(f); i = $('input', f); b = $('button', f);
    if (turns.length) box.insertAdjacentHTML('beforeend', turns.slice(-2).map(function (t) { return '<p class="nc-me">' + esc(t[0]) + '</p><p>' + out(t[1]) + '</p>'; }).join(''));
    ['keydown', 'keyup', 'keypress'].forEach(function (k) { f.addEventListener(k, function (e) { if (e.key !== 'Escape') e.stopPropagation(); }); });   /* 훈련 화면의 숫자 단축키가 눌리지 않게 */
    f.onsubmit = function (e) {
      var q = i.value.trim(), text, p, l, no; e.preventDefault(); if (!q || asking) return; text = build(q); asking = 1; b.disabled = true; i.value = ''; l = $('.nc-st', box); if (l) l.remove(); all('.nc-two,.nc-go,.nc-ch', pan).forEach(function (x) { x.remove(); });
      p = D.createElement('p'); p.className = 'nc-me'; p.textContent = q; box.appendChild(p); p = D.createElement('p'); p.className = 'nc-wait'; p.textContent = '잠깐만요, 보고 있어요.'; box.appendChild(p); pan.scrollTop = pan.scrollHeight; C.act('think');
      no = function (t) { p.className = ''; p.innerHTML = t; };
      W.SodaCoachNet.ask(text, C.S()).then(function (r) {
        if (r.s === 200 && r.j.a) { turns.push([q, r.j.a]); no(out(r.j.a)); C.act('talk', 4); return; }
        no(r.s === 429 ? '오늘은 질문을 많이 했네요. ' + (hint ? '이 문제는 이렇게 보면 돼요.<br>' + hint : '이제 준비해 둔 힌트와 설명으로 도와드릴게요.') : '지금은 답을 가져오지 못했어요. 잠시 뒤에 다시 물어봐 주세요.'); if (r.s !== 429) i.value = q;
      }, function () { no('인터넷 연결을 확인하고 다시 물어봐 주세요.'); i.value = q; }).then(function () { asking = 0; b.disabled = false; p.scrollIntoView({ block: 'nearest' }); });
    };
  };
})(window, document);
