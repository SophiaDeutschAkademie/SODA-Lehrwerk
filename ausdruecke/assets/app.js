/* SODA Ausdrücke(표현 카드) · 화면 — Sophia Deutsch Akademie
   자료는 ../data/*.js, 자료를 카드로 만드는 것 · 세트 · 문제 · 학습 기록은 engine.js, 모양은 ausd.css. 주소는 engine.js 의 parse() 설명에 있습니다.
   화면     표지 → 목록(여덟 묶음과 레벨) → 묶음(레벨 · 상황 · 장 · 말끝 · 주제 · 형용사) → 갈래(세트와 카드 목록) → 카드 풀기 → 마침
            오늘 복습(#/heute)은 여덟 묶음의 복습할 카드를 섞어 30장씩 냅니다
   저장     학습 기록은 묶음마다 옛 카드 앱의 이름 그대로(engine.js 맨 위). soda-ausdruecke:set { m: { 묶음: 보기 방식 }, a: 자동 듣기, last: { r: 주소, t: 시각 } }
            풀던 자리는 그 창의 sessionStorage soda-ausd:run 에만 둡니다(핸드폰이 화면을 다시 읽어도 이어짐)
   소리     기기의 독일어 음성(speechSynthesis)
   점검     ?autest=1 이면 window.__au 로 안을 볼 수 있습니다 */
(function () {
  'use strict';
  var W = window, D = document, X = W.AusdE, app = D.getElementById('app');
  if (!X || !W.AUSD || !app) return;
  var E = X.init(W.AUSD), esc = X.esc, TEST = /[?&]autest=1(&|$)/.test(location.search);
  var APP = 'SODA Ausdrücke', SKEY = 'soda-ausdruecke:set', RKEY = 'soda-ausd:run', HOUR = 3600000;

  /* ───────── 저장소 ───────── */
  var mem = {};
  function raw(k) { try { return W.localStorage.getItem(k); } catch (e) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; } }
  var store = {
    get: function (k) { var s = raw(k); if (!s) return null; try { var o = JSON.parse(s); return o && typeof o === 'object' ? o : null; } catch (e) { return null; } },
    set: function (k, o) { var s = JSON.stringify(o); mem[k] = s; try { W.localStorage.setItem(k, s); } catch (e) {} }
  };
  var R = X.records(E, store);
  function pref() { var o = store.get(SKEY) || {}; if (!o.m || typeof o.m !== 'object') o.m = {}; return o; }
  function setPref(fn) { var o = pref(); fn(o); store.set(SKEY, o); }

  /* ───────── 그림 ───────── */
  function svg(p, b) { return '<svg viewBox="0 0 ' + (b || 20) + ' ' + (b || 20) + '" fill="none" stroke="currentColor" stroke-width="' + (b ? 1.8 : 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var IC = {
    left: svg('<path d="M12.5 4.5 7 10l5.5 5.5"/>'), right: svg('<path d="M7.5 4.5 13 10l-5.5 5.5"/>'), go: svg('<path d="M4 10h12M11 5l5 5-5 5"/>'), down: svg('<path d="M5.5 8 10 12.5 14.5 8"/>'),
    ok: svg('<path d="M4.5 10.5 8.5 14.5 15.5 6"/>'), no: svg('<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>'), find: svg('<circle cx="8.5" cy="8.5" r="5"/><path d="M12.3 12.3 16.5 16.5"/>'),
    say: svg('<path d="M4 8v4h2.8L10.5 15V5L6.8 8z"/><path d="M13.2 7.6a3.4 3.4 0 0 1 0 4.8M15.3 5.6a6.2 6.2 0 0 1 0 8.8"/>'), print: svg('<path d="M6 7V3.5h8V7M6 14H4.2A1.2 1.2 0 0 1 3 12.8V8.2A1.2 1.2 0 0 1 4.2 7h11.6A1.2 1.2 0 0 1 17 8.2v4.6a1.2 1.2 0 0 1-1.2 1.2H14"/><path d="M6 12h8v4.5H6z"/>'),
    redo: svg('<path d="M15.5 8A6 6 0 1 0 16 12"/><path d="M16 4v4h-4"/>')
  };
  var DI = {
    adjektiv: svg('<circle cx="6.8" cy="12" r="3.6"/><rect x="12.5" y="7" width="8.5" height="10" rx="2"/>', 24),
    redemittel: svg('<path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 16h-7l-4.5 3.5V16H5a1.5 1.5 0 0 1-1.5-1.5v-8A1.5 1.5 0 0 1 5 5z"/><path d="M8 9h8M8 12h5"/>', 24),
    msg: svg('<path d="M8.4 9.5h7.2l1.2 8.8a2 2 0 0 1-2 2.2H9.2a2 2 0 0 1-2-2.2z"/><path d="M8.7 9.5V7a3.3 3.3 0 0 1 6.6 0v2.5"/><path d="M10.8 6.6h.01M13.2 6.6h.01"/>', 24),
    muster: svg('<path d="M3.5 8.2c1.8-2.6 3.6-2.6 5.4 0s3.6 2.6 5.4 0"/><path d="M4 16.2h15.5M15.8 12.4l3.8 3.8-3.8 3.8"/>', 24),
    genitiv: svg('<path d="M3.5 13h5"/><path d="M19.6 8.8c-.9-1.3-2.3-2-4-2-2.2 0-3.7 1.1-3.7 2.7 0 3.9 8 1.6 8 5.6 0 1.8-1.7 2.9-4 2.9-1.9 0-3.4-.8-4.3-2.3"/>', 24),
    mir: svg('<circle cx="16" cy="7.5" r="3.2"/><path d="M10 20v-1a6 6 0 0 1 11 0v1"/><path d="M2.5 11.5h6.5M6.5 8.8l2.7 2.7-2.7 2.7"/>', 24),
    redewendung: svg('<path d="M10 7.5c-3.2 1-5 3.2-5 6.2V17h5.2v-5.2H7.2"/><path d="M19 7.5c-3.2 1-5 3.2-5 6.2V17h5.2v-5.2h-3"/>', 24),
    business: svg('<rect x="3.5" y="8" width="17" height="11.5" rx="2"/><path d="M9 8V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2M3.5 13h17M12 12v2"/>', 24)
  };
  function pic(s) { return '<span class="pi" aria-hidden="true"><svg viewBox="0 0 24 24">' + (s || '') + '</svg></span>'; }

  /* ───────── 글 조각 ───────── */
  function cnt(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function days(n) { return n <= 1 ? '내일' : n + '일 뒤'; }
  function de(s) { return '<span lang="de">' + esc(s) + '</span>'; }
  function br(s) { return esc(s).replace(/\n/g, '<br>'); }
  /* 어미(-en · -es)가 줄 끝에서 줄표와 떨어지지 않게 */
  function nb(h) { return h.replace(/(^|[\s(,·])(-[a-zäöüß]+)/g, '$1<span class="nw">$2</span>'); }
  function pct(k, n) { return n ? Math.round(k / n * 100) : 0; }
  function meter(k, n) { return '<i class="mt" aria-hidden="true"><u style="width:' + pct(k, n) + '%"></u></i>'; }
  function cas(c) { return c === 'Akk.' ? '4격' : c === 'Gen.' ? '2격' : '3격'; }
  /* 묶음마다 외울 말의 이름. 여기 있는 다섯 묶음은 표제에 외울 말(key)이 있어 맞히기와 쓰기를 할 수 있음. mir로 말하는 표현은 맞히기에서 낱말을, 고르기와 쓰기에서 격(mir · mich)을 물음 */
  var KEYN = { muster: '낱말', mir: '낱말', genitiv: '2격', redewendung: '낱말', adjektiv: '형용사' }, KASN = 'mir · mich';
  /* 고르기에서 예문의 빈칸에 들어갈 말을 고르는 묶음 */
  function clozeQ(b) { return b === 'muster' || b === 'mir' || b === 'genitiv'; }
  /* 고르기에서 뜻을 고르는 묶음(형용사와 명사는 형용사를 고름) */
  function wideQ(b) { return b !== 'adjektiv' && !clozeQ(b); }
  var GAPH = '<span class="gp" role="img" aria-label="빈칸"></span>';
  /* 외울 말에 색을 넣은 표제. 말끝으로 찾는 독일어는 틀에 드는 나머지 말에도 바탕색 */
  function headH(c, st) {
    if (c.b === 'muster') return c.hm.map(function (x) { return x[1] ? '<b class="' + (x[1] === 'k' ? 'pp' : 'pn') + '"' + st + '>' + esc(x[0]) + '</b>' : esc(x[0]); }).join('');
    var p = E.parts(c);
    return esc(p[0]) + '<b class="pp"' + st + '>' + esc(p[1]) + '</b>' + esc(p[2]);
  }
  /* 표제를 한 줄로 */
  function phrase(c) { return c.key ? headH(c, ' style="--pc:' + c.col + '"') + (c.cas ? ' <span class="cs">+ ' + c.cas + '</span>' : '') : esc(c.de); }
  /* 뜻과 예문의 해석. 말끝으로 찾는 독일어는 한국어 말끝에 색 */
  function endH(l) { return l.map(function (x) { return x[1] ? '<b class="ke">' + esc(x[0]) + '</b>' : esc(x[0]); }).join(''); }
  function koH(c) { return c.km ? endH(c.km) : esc(c.ko); }
  function exH(c) { return c.xm ? endH(c.xm) : esc(c.ex[0][2]); }
  /* 화면 이름: 「형용사와 명사 3세트 | SODA Ausdrücke A2」(README 「링크 이름」) */
  function title(t, lv) { D.title = t + ' | ' + APP + (lv ? ' ' + lv : ''); }
  function deckLv(b) { var l = E.D[b].lvs, z = l[l.length - 1]; return b === 'msg' ? 'A2–C1' : l[0] + '–' + z; }
  function gLabel(b, g) { return g === 'alle' ? '전체' : E.gname(b, g); }
  /* 갈래의 온 이름: 「비즈니스 · B1」 */
  function gFull(b, g) { return E.D[b].ko + ' · ' + gLabel(b, g); }
  function modeName(m, b) {
    if (b === 'mir' && (m === 'quiz' || m === 'fill')) return KASN + ' ' + X.MODES[m][0];
    if (m === 'quiz') return !b ? '문제로 풀기' : wideQ(b) ? '뜻 고르기' : KEYN[b] + ' 고르기';
    if (m === 'gap' || m === 'fill') return KEYN[b] + ' ' + X.MODES[m][0];
    return X.MODES[m][0];
  }
  function modeHint(m, b) {
    if (b === 'mir' && m === 'quiz') return '문장의 빈칸에 맞는 격을 골라요';
    if (b === 'mir' && m === 'fill') return '괄호 안의 1격을 알맞은 격으로 바꿔 써요';
    if (b === 'genitiv' && m === 'fill') return '괄호 안의 말을 2격으로 바꿔 써요';
    if (m === 'quiz' && clozeQ(b)) return '문장의 빈칸에 맞는 말을 골라요';
    return m === 'quiz' && !b ? '뜻이나 빈칸에 들어갈 말을 보기에서 골라요. 회화 카드는 뒤집기로 나와요' : X.MODES[m][1];
  }

  /* ───────── 소리 ─────────
     여덟 묶음 모두 기기의 독일어 음성으로 읽습니다. 음성 파일은 만들지도 부르지도 않습니다(2027.01.01 선생님 말씀). 어느 음성으로 읽을지는 engine.js 의 voice(), 읽을 글은 say() */
  var SY = W.speechSynthesis, CAN = !!(SY && W.SpeechSynthesisUtterance), qn = 0, utt = null, told = false;
  if (CAN) try { SY.getVoices(); } catch (e) {}   /* 목록은 한 번 불러 둬야 채워지는 브라우저가 있음 */
  function hush() { qn++; utt = null; if (CAN) try { SY.cancel(); } catch (e) {} }
  function speak(list, self) {   /* self: 자동 듣기 */
    var busy = false, vs = [], i = 0, v, my;
    if (CAN) try { busy = SY.speaking || SY.pending; vs = SY.getVoices() || []; } catch (e) {}
    hush(); my = qn;
    if (!CAN) { mute('이 창에서는 소리를 들을 수 없어요. 메뉴(⋮)에서 크롬 같은 다른 브라우저로 열어 주세요.'); return; }   /* 안드로이드의 카카오톡 · 인스타그램 안에서 열린 창 */
    v = X.voice(vs, raw('voka-tts-voice'), W.navigator.onLine === false);
    if (vs.length && !v) { none(); return; }
    list = [].concat(list).map(E.say).filter(Boolean);
    function none() { mute('독일어 음성을 읽지 못했어요. 기기 설정에서 독일어 음성을 내려받으면 들을 수 있어요.'); }
    function mute(t) { if (!self || !told) tell(t); told = true; }   /* 자동 듣기에서는 한 번만 알림 */
    function step() {
      if (my !== qn || i >= list.length) return;
      try {
        var u = utt = new W.SpeechSynthesisUtterance(list[i++]);   /* 붙잡아 두지 않으면 끝난 것을 알려 주지 않는 브라우저가 있음 */
        u.lang = 'de-DE'; u.rate = .9; if (v) u.voice = v;
        u.onend = step;
        u.onerror = function (e) { if (my === qn && /unavailable|failed|network/.test(e.error)) none(); };
        SY.resume(); SY.speak(u);
      } catch (e) {}
    }
    if (busy) setTimeout(step, 60); else step();   /* 읽던 것을 멈춘 바로 뒤에 시키면 새 말까지 지우는 브라우저가 있음. 쉬고 있을 때는 누른 그 자리에서 읽어야 아이폰에서 소리가 남 */
  }
  /* 아래에 잠깐 보이는 안내 */
  function tell(t) {
    var o = D.getElementById('tell');
    if (!o) { o = D.createElement('p'); o.id = 'tell'; o.className = 'tell np'; o.setAttribute('role', 'status'); D.body.appendChild(o); }
    o.textContent = t; o.classList.add('on');
    clearTimeout(o._t); o._t = setTimeout(function () { o.classList.remove('on'); }, 6000);
  }
  /* 카드의 「듣기」: 표현을 읽고, 예문이 하나인 다섯 묶음(KEYN)은 예문까지 */
  function sayOf(c) { return c.key ? [E.say(c.de), c.ex[0][1]] : c.all ? c.all.map(E.say) : [c.de]; }
  function sayBtn(list, label) { return '<button type="button" class="sy" data-say="' + esc(JSON.stringify(list)) + '" aria-label="' + esc(label || '듣기') + '">' + IC.say + '</button>'; }

  /* ───────── 카드 내용 ───────── */
  function sz(s) { var n = s.length; return n > 58 ? ' xs' : n > 32 ? ' sm' : ''; }
  function chip(t, k) { return '<span class="chp' + (k ? ' ' + k : '') + '">' + t + '</span>'; }
  var KAS = { dat: 'Dat. 3격', akk: 'Akk. 4격', nom: 'Nom. 1격', gen: 'Gen. 2격' };
  function chips(c) {
    if (c.end) return '<p class="cps">' + chip(esc(c.end), 'en') + '</p>';   /* 한국어 말끝 */
    if (c.kase) return '<p class="cps">' + chip(c.one ? '2격에서 온 말' : KAS[c.kase], c.kase) + '</p>';
    var h = '', k = c.cas === 'Akk.' ? 'akk' : c.cas === 'Dat.' ? 'dat' : '';
    h = (c.cas ? chip('+ ' + (c.prep ? c.prep + ' + ' : '사람 ') + c.cas + ' ' + cas(c.cas), k) : '') + (c.tag ? chip(esc(c.tag)) : '');
    return h ? '<p class="cps">' + h + '</p>' : '';
  }
  /* 큰 글씨의 독일어. gap 이면 외울 말 자리를 비움 */
  function big(c, gap, mute) {
    var t, h;
    if (c.key) {
      t = gap ? E.gaps(c).map(function (x) { return x[1] ? GAPH + (c.hn ? ' <small class="nh">(' + esc(c.hn) + ')</small>' : '') : esc(x[0]); }).join('') : headH(c, '');
      return '<div class="bg' + (gap || !c.icon ? '' : ' w') + '">' + (gap || !c.icon ? '' : pic(c.icon)) + '<div><p class="bt' + sz(c.de) + '" lang="de">' + t + '</p>' + (gap ? '' : chips(c)) + '</div>' + (gap || mute ? '' : sayBtn(sayOf(c), '표현과 예문 듣기')) + '</div>';
    }
    if (c.all) {
      h = '<ul class="xp">' + c.all.map(function (x) { return '<li><button type="button" class="xl" data-say="' + esc(JSON.stringify([E.say(x)])) + '" aria-label="듣기: ' + esc(x) + '"><span lang="de">' + esc(x) + '</span>' + IC.say + '</button></li>'; }).join('') + '</ul>';
      return h + (c.slot ? '<p class="sl">… 자리: ' + esc(c.slot) + '</p>' : '');
    }
    return '<div class="bg"><div><p class="bt' + sz(c.de) + '" lang="de">' + esc(c.de) + '</p>' + chips(c) + '</div>' + (mute ? '' : sayBtn(sayOf(c), '표현 듣기')) + '</div>';
  }
  function koBig(c) { return '<p class="kb' + (c.ko.length > 26 ? ' sm' : '') + '">' + koH(c) + '</p>'; }
  var NOTE = { n: '노트', w: '주의', r: '지역', c: '비교', g: '문법', l: '사다리', a: '바꿔 말하기' };
  var CUT = { 173: 1, 197: 1, 241: 1 };   /* 세 줄 가운데 마지막 줄이 대화가 아니라 따로 든 예문인 MSG 카드 */
  function lines(c) {
    var n = c.ex.length;
    if (c.key) {
      var l = c.ex[0], t = c.mk.map(function (x) { return x[1] ? '<b class="' + x[1] + '">' + esc(x[0]) + '</b>' : esc(x[0]); }).join('');
      return '<div class="lns"><button type="button" class="ln e" data-say="' + esc(JSON.stringify([l[1]])) + '" aria-label="예문 듣기: ' + esc(l[1]) + '"><span class="tx"><span class="g" lang="de">' + t + '</span><span class="k">' + exH(c) + '</span></span></button></div>';
    }
    return '<div class="lns">' + c.ex.map(function (l, i) {
      var cut = i && l[0] === 'A' && c.ex[i - 1][0] === 'B' && c.b !== 'redemittel' && (n === 4 || (c.b === 'msg' && CUT[c.id]));
      return (cut ? '<hr>' : '') + '<button type="button" class="ln ' + (l[0] === 'E' ? 'e' : l[0] === 'B' ? 'b' : 'a') + '" data-say="' + esc(JSON.stringify([l[1]])) + '" aria-label="듣기: ' + esc(l[1]) + '">' +
        (l[0] === 'E' ? '' : '<span class="rl" aria-hidden="true">' + l[0] + '</span>') + '<span class="tx"><span class="g" lang="de">' + br(l[1]) + '</span><span class="k">' + br(l[2]) + '</span></span></button>';
    }).join('') + '</div>';
  }
  function box(lab, html, k) { return '<div class="nb' + (k ? ' ' + k : '') + '"><span class="lb">' + lab + '</span><div>' + html + '</div></div>'; }
  var RELN = { muster: '같은 말끝을 옮기는 다른 틀', redewendung: '뜻이 비슷한 관용구', adjektiv: '같은 명사, 다른 형용사' };
  /* 표현과 뜻 아래에 붙는 것: 명사 · 직역, 예문이나 대화, 이웃한 표현, 요령 · 노트, 다른 묶음의 같은 표현 */
  function detail(c, noEx) {
    var h = '', a = [], rel = E.related(c), o = E.same(c), on = [];
    if (c.noun) a.push('명사 <b lang="de">' + esc(c.noun) + '</b>');
    if (c.lit) a.push('직역 <b>' + esc(c.lit) + '</b>');
    if (c.verb) a.push('동사 <b lang="de">' + esc(c.verb) + '</b>');
    if (c.form) a.push('틀 <b' + (/[가-힣]/.test(c.form) ? '' : ' lang="de"') + '>' + esc(c.form) + '</b>');
    if (c.kase === 'gen') a.push((c.one ? '본래 말' : '1격') + ' <b lang="de">' + esc(c.nom) + '</b> → <b lang="de">' + esc(c.gen) + '</b>');
    if (c.alt && c.alt.length && c.b === 'muster') a.push('예문에서 바꿔 쓸 말 <b lang="de">' + esc(c.alt.join(' · ')) + '</b>');
    if (a.length) h += '<p class="fm">' + a.map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</p>';
    if (!noEx) h += lines(c);
    if (rel.length) h += '<div class="rl2"><span class="lb">' + RELN[c.b] + '</span>' + rel.slice(0, 5).map(function (o) { return '<p><span lang="de">' + phrase(o) + '</span> ' + koH(o) + '</p>'; }).join('') + '</div>';
    if (c.b === 'adjektiv') h += box('암기 요령', nb(E.D.adjektiv.groups[c.g[1]].hook));
    if (c.kase && !(c.notes || []).some(function (n) { return n[0] === 'w' || n[0] === 'g'; })) h += box('요령', nb(E.D[c.b].groups[c.g[1]].hook));   /* mir로 말하는 표현 · 2격으로 굳은 말: 격을 설명한 노트가 없는 카드에만 갈래의 요령 */
    (c.notes || []).forEach(function (n) { h += box(NOTE[n[0]] || '노트', nb(esc(n[1])), n[0]); });
    o.forEach(function (x) { if (on.indexOf(E.D[x.c.b].ko) < 0) on.push(E.D[x.c.b].ko); });
    if (on.length) h += '<p class="sm2"><a href="#q=' + encodeURIComponent(o[0].t) + '"><span lang="de">' + esc(o[0].t) + '</span> 카드가 「' + esc(on.join('」 · 「')) + '」에도 있어요</a></p>';
    return h;
  }

  /* ───────── 화면 바꾸기 ─────────
     trail: 이 창에서 지나온 주소(앱 안의 「돌아가기」가 방문 기록을 늘리지 않고 뒤로 가게). pos: 주소마다 보던 높이 */
  var trail = [], pos = {}, P = null, sheet = null, SQ = { q: '', open: {} };
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
  function cur() { return location.hash || '#'; }
  function go(h, rep) {
    if (h === cur()) { route(); return; }
    if (rep) { pos[cur()] = 0; try { history.replaceState(null, '', location.pathname + location.search + h); } catch (e) { location.hash = h; return; } trail[trail.length - 1] = h; route(); }
    else location.hash = h;
  }
  function back(h) { if (trail.length > 1 && trail[trail.length - 2] === h) history.back(); else go(h, true); }
  W.addEventListener('hashchange', function () {
    var h = cur(), was = trail[trail.length - 1];
    if (was !== undefined) pos[was] = lastY;
    if (trail.length > 1 && trail[trail.length - 2] === h) trail.pop();
    else { trail.push(h); pos[h] = 0; }
    route(pos[h]);
  });
  var lastY = 0;
  W.addEventListener('scroll', function () { lastY = W.pageYOffset || 0; }, { passive: true });
  function route(y) {
    var r = E.parse(location.hash), v = r.v;
    if (v === 'umzug') { location.replace(r.to); return; }   /* Vokalab으로 옮긴 묶음의 예전 주소 */
    hush(); closeSheet(true);
    D.documentElement.classList.remove('au-hash');
    if (v === 'run' || v === 'heute') { if (!openRun(r)) return; }
    else { P = null; ({ cover: vCover, liste: vListe, deck: vDeck, group: vGroup, tabelle: vTabelle, paare: vPaare, suche: vSuche })[v](r); }
    W.scrollTo(0, y || 0); lastY = y || 0;
    if (y === undefined || trail.length < 2) return;
    var m = app.querySelector('main'); if (m && v !== 'suche') try { m.focus({ preventScroll: true }); } catch (e) {}
  }
  function top() { return '<header class="top"><a class="top-brand" href="#/"><img src="../assets/logo.png" alt=""><div><b>SODA AUSDRÜCKE</b><span>Sophia Deutsch Akademie</span></div></a></header>'; }
  function backPill(h, t) { return '<a class="pill bk" href="' + h + '" data-back="1">' + IC.left + esc(t) + '</a>'; }
  function page(html) { app.innerHTML = '<div class="page">' + top() + '<main tabindex="-1">' + html + '</main></div>'; }

  /* ── 표지 ── (같은 글이 index.html 에도 있습니다: 자료를 받기 전에 먼저 보임) */
  function vCover() {
    title('독일어 표현 카드', 'A1–C1');
    if (!app.querySelector('.cover')) app.innerHTML = COVER;
  }
  var COVER = app.querySelector('.cover') ? app.innerHTML : '';

  /* ── 목록 ── */
  function lvBar(d, cls) {
    return '<nav class="lv n' + d.axes[0].length + (cls || '') + '" aria-label="' + esc(d.ko) + ' ' + (d.lv ? '맛 단계' : '레벨') + '">' + d.axes[0].map(function (k) {
      var g = d.groups[k], s = R.stat(g.cards);
      return '<a href="' + E.url(d.k, k) + '" aria-label="' + esc(g.ko + (d.lv ? ', ' + g.sub : '')) + ', 카드 ' + s.n + '장, 익힘 ' + s.known + '장"><b>' + esc(g.ko) + '</b><small>' + (d.lv ? esc(g.sub) : s.n) + '</small>' + meter(s.known, s.n) + '</a>';
    }).join('') + '</nav>';
  }
  function dueCard(b) {
    var l = R.due(b), by = {}, s = R.stat(b ? E.D[b].cards : E.ALL), up;
    if (l.length) {
      l.forEach(function (c) { by[c.b] = (by[c.b] || 0) + 1; });
      return '<a class="due" href="#/heute' + (b ? '/' + b : '') + '"><span class="tx"><small>오늘 복습</small><b>' + cnt(l.length) + '장</b>' +
        (b ? '' : '<em>' + E.DECKS.filter(function (d) { return by[d.k]; }).map(function (d) { return '<span>' + esc(d.ko) + ' ' + by[d.k] + '</span>'; }).join(' · ') + '</em>') + '</span><i>' + IC.go + '</i></a>';
    }
    if (!s.seen) return '';
    up = R.next(b);
    return '<p class="due off"><b>오늘 복습할 카드가 없어요</b>' + (up ? '<span>다음 복습은 ' + days(up.inDays) + ' ' + cnt(up.n) + '장이에요</span>' : '') + '</p>';
  }
  /* 마지막으로 풀던 세트. 다 익혔으면 같은 갈래의 다음 세트 */
  function lastCard() {
    var l = pref().last, r = l && E.parse('#' + l.r), g, ss, s, st;
    if (!r || r.v !== 'run' || Date.now() - (+l.t || 0) > 45 * 24 * HOUR) return '';
    g = E.D[r.b].groups[r.g]; ss = E.sets(g.cards);
    s = nextSet(ss, r.s ? r.s - 1 : 0);
    if (!s) return '';
    st = R.stat(s.cards);
    return '<a class="lst" href="' + E.url(r.b, r.g, s.no, st.known > 0) + '"><span class="tx"><small>이어서 하기</small><b>' + esc(gFull(r.b, r.g)) + (ss.length > 1 ? ' ' + s.no + '세트' : '') + '</b></span><em>' + (st.known ? '남은 ' + (st.n - st.known) + '장' : st.n + '장') + '</em>' + IC.right + '</a>';
  }
  /* from 번째 세트부터 차례로 보아 아직 다 익히지 않은 첫 세트. 끝까지 없으면 앞에서 찾고, 모두 익혔으면 null */
  function nextSet(ss, from) { for (var i = 0; i < ss.length; i++) { var s = ss[(from + i) % ss.length]; if (R.stat(s.cards).known < s.cards.length) return s; } return null; }
  function finder(q) {
    return '<form class="fnd" role="search" data-form="find" autocomplete="off">' + IC.find + '<input id="q" type="search" inputmode="search" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80" placeholder="표현이나 뜻 찾기" aria-label="표현이나 뜻 찾기" value="' + esc(q || '') + '"></form>';
  }
  function vListe() {
    title('독일어 표현 카드', 'A1–C1');
    page('<div class="hh"><h1>표현 카드</h1><p>한 덩어리로 외우면 바로 쓸 수 있는 표현 ' + cnt(E.ALL.length) + '장이에요. 레벨이나 상황을 골라 시작하세요.</p></div>' +
      finder('') + dueCard('') + lastCard() +
      '<div class="dks">' + E.DECKS.map(function (d) {
        var s = R.stat(d.cards);
        return '<section class="dk" aria-label="' + esc(d.ko) + '"><a class="dh" href="#/' + d.k + '"><span class="ic">' + DI[d.k] + '</span><span class="tx"><b>' + esc(d.ko) + '</b><small lang="de">' + esc(d.de) + '</small></span><em>' + (s.known ? '<b>' + cnt(s.known) + '</b> / ' : '') + cnt(s.n) + '장</em>' + IC.right + '</a>' + lvBar(d) + '</section>';
      }).join('') +
      '<section class="dk see" aria-label="한눈에 보기"><h2>한눈에 보기</h2><ul>' +
        '<li><a href="#/muster/tabelle"><b>' + TABN.muster + '</b><small>말끝 ' + endsOf(E.D.muster.cards).length + '가지</small>' + IC.right + '</a></li>' +
        '<li><a href="#/muster/paare"><b>' + PAARE.muster[0] + '</b><small>' + E.D.muster.pairs.length + '묶음</small>' + IC.right + '</a></li>' +
        '<li><a href="#/mir/paare"><b>' + PAARE.mir[0] + '</b><small>' + E.D.mir.pairs.length + '묶음</small>' + IC.right + '</a></li>' +
        '<li><a href="#/mir/tabelle"><b>' + TABN.mir + '</b><small>격 표와 표현 ' + E.D.mir.cards.length + '개</small>' + IC.right + '</a></li>' +
        '<li><a href="#/genitiv/tabelle"><b>' + TABN.genitiv + '</b><small>격 표와 표현 ' + E.D.genitiv.cards.length + '개</small>' + IC.right + '</a></li>' +
        '<li><a href="#/genitiv/paare"><b>' + PAARE.genitiv[0] + '</b><small>' + E.D.genitiv.pairs.length + '묶음</small>' + IC.right + '</a></li>' +
        '<li><a href="#/redewendung/paare"><b>뜻으로 찾는 관용구</b><small>' + E.D.redewendung.pairs.length + '묶음</small>' + IC.right + '</a></li>' +
        '<li><a href="#/adjektiv/paare"><b>헷갈리는 형용사</b><small>' + E.D.adjektiv.pairs.length + '묶음</small>' + IC.right + '</a></li>' +
        '<li><a href="#/adjektiv/tabelle"><b>' + TABN.adjektiv + '</b><small>형용사 묶음 ' + E.D.adjektiv.axes[1].length + '개</small>' + IC.right + '</a></li>' +
        '<li><a href="#/msg/paare"><b>헷갈리는 짝</b><small>' + E.D.msg.pairs.length + '묶음</small>' + IC.right + '</a></li>' +
        '<li><a href="#/business/paare"><b>헷갈리는 비즈니스 어휘</b><small>' + E.D.business.pairs.length + '묶음</small>' + IC.right + '</a></li></ul></section>' +
      '<section class="dk see umz" aria-label="Vokalab으로 옮긴 묶음"><h2>Vokalab으로 옮긴 묶음</h2><ul>' +
        '<li><a href="' + X.MOVED.verben + '"><b>동사와 전치사</b><small>324개</small>' + IC.right + '</a></li>' +
        '<li><a href="' + X.MOVED.nomen + '"><b>명사와 동사</b><small>587개</small>' + IC.right + '</a></li></ul><p>공부하던 기록도 Vokalab에서 이어져요.</p></section></div>' +
      '<p class="ft">「알아요」를 누른 카드는 1일 · 3일 · 1주 · 2주 · 한 달 뒤에 오늘 복습에 다시 나와요. 간격은 하루에 한 번만 늘어나고, 「다시 볼래요」를 누르면 처음부터 다시 시작해요. 기록은 이 브라우저에 저장되고, 학습 포탈이나 회원으로 로그인하면 다른 기기에서도 이어져요.</p>');
  }

  /* 짝을 모은 화면의 이름과 설명 */
  var TABN = { muster: '말끝 요약표', mir: KASN + ' 요약표', genitiv: '2격 요약표', adjektiv: '형용사 요약표' };
  var TABH = { muster: '말끝마다 독일어 틀을 모은 표', mir: '격 표와 갈래마다 표현을 모은 표', genitiv: '격 표와 갈래마다 표현을 모은 표', adjektiv: '형용사마다 표현을 모은 표' };
  var PAARE = {
    muster: ['헷갈리는 말끝', '한국어로는 비슷하지만 독일어로는 다르게 말하는 문장'],
    genitiv: ['2격 견주기', '2격과 다른 꼴의 뜻과 쓰임이 갈리는 표현'],
    mir: [KASN + ' 견주기', '비슷해 보이지만 뜻이나 격이 다른 문장'],
    adjektiv: ['헷갈리는 형용사', '한국어로는 같아도 독일어로는 다른 형용사'],
    msg: ['헷갈리는 짝', '비슷해 보이지만 쓰임이 다른 말'],
    redewendung: ['뜻으로 찾는 관용구', '뜻이 비슷한 관용구끼리 모은 것'],
    business: ['헷갈리는 비즈니스 어휘', '비슷해 보이지만 쓰임이 다른 말']
  };

  /* ── 묶음 ── */
  function vDeck(r) {
    var d = E.D[r.b], s = R.stat(d.cards), parts = {}, names = [], tiles = d.k === 'redewendung' || d.k === 'adjektiv', tab = TABN[d.k], pn = PAARE[d.k];
    title(d.ko, deckLv(d.k));
    d.axes[1].forEach(function (k) { var p = d.groups[k].part || ''; if (!parts[p]) { parts[p] = []; names.push(p); } parts[p].push(d.groups[k]); });
    function tile(g) { var x = R.stat(g.cards); return '<li><a href="' + E.url(d.k, g.k) + '" style="--pc:' + g.col + '" aria-label="' + esc(g.ko) + ', ' + x.n + '장, 익힘 ' + x.known + '장">' + pic(g.icon) + '<b' + (g.de ? ' lang="de"' : '') + '>' + esc(g.ko) + '</b><small>' + x.n + '</small>' + meter(x.known, x.n) + '</a></li>'; }
    function row(g) { var x = R.stat(g.cards); return '<li><a href="' + E.url(d.k, g.k) + '"><span class="tx"><b>' + esc(g.ko) + '</b>' + (g.sub ? '<small' + deL(g.sub) + '>' + esc(g.sub) + '</small>' : '') + '</span><em>' + (x.known ? '<b>' + x.known + '</b> / ' : '') + x.n + '장</em>' + IC.right + meter(x.known, x.n) + '</a></li>'; }
    page(backPill('#/liste', '표현 카드') +
      '<div class="hh"><h1>' + esc(d.ko) + '</h1><p class="sb"><span lang="de">' + esc(d.de) + '</span> · ' + cnt(s.n) + '장' + (s.known ? ' · 익힘 ' + cnt(s.known) + '장' : '') + '</p><p>' + esc(d.lead) + '</p>' + (d.abk ? '<p class="fm">' + d.abk.map(function (a) { return '<span><b lang="de">' + esc(a[0]) + '</b> ' + esc(a[1]) + '</span>'; }).join('') + '</p>' : '') + '</div>' + dueCard(d.k) +
      '<h2 class="h2">' + (d.lv || '레벨별') + '</h2>' + lvBar(d, ' lg') +
      names.map(function (p) { return '<h2 class="h2">' + (p ? esc(p) : d.by) + (p ? ' <small>' + parts[p].reduce(function (a, g) { return a + g.cards.length; }, 0) + '장</small>' : tiles ? ' <small>' + d.what + '마다 색과 그림을 정해 두었어요</small>' : '') + '</h2><ul class="' + (tiles ? 'gt' + (d.k === 'adjektiv' ? ' w' : '') : 'gl') + '">' + parts[p].map(tiles ? tile : row).join('') + '</ul>'; }).join('') +
      '<h2 class="h2">더 보기</h2><ul class="gl">' +
        (tab ? '<li><a href="#/' + d.k + '/tabelle"><span class="tx"><b>' + tab + '</b><small>' + TABH[d.k] + ' · 인쇄할 수 있어요</small></span>' + IC.right + '</a></li>' : '') +
        (d.pairs.length ? '<li><a href="#/' + d.k + '/paare"><span class="tx"><b>' + pn[0] + '</b><small>' + pn[1] + ' ' + d.pairs.length + '묶음</small></span>' + IC.right + '</a></li>' : '') +
        '<li><a href="#/' + d.k + '/alle"><span class="tx"><b>전체 카드</b><small>' + cnt(s.n) + '장을 20장씩 차례로</small></span>' + IC.right + '</a></li></ul>' +
      (s.seen ? '<p class="ft"><button type="button" class="lk" data-act="reset" data-b="' + d.k + '">이 묶음의 학습 기록 지우기</button></p>' : ''));
  }

  /* ── 갈래: 세트와 카드 목록 ── */
  function vGroup(r) {
    var d = E.D[r.b], g = d.groups[r.g], ss = E.sets(g.cards), s = R.stat(g.cards), one = ss.length === 1, nx = nextSet(ss, 0), ns = nx && R.stat(nx.cards), nm = gLabel(r.b, r.g), h = '';
    title(d.ko + (g.lv ? '' : ' ' + nm), g.lv || '');
    h += '<div class="hh"><h1' + (g.de ? ' lang="de"' : '') + '>' + (g.icon ? '<span class="hi" style="--pc:' + g.col + '">' + pic(g.icon) + '</span>' : '') + esc(nm) + (g.sub ? ' <small' + (g.ax === 1 ? deL(g.sub) : '') + '>' + esc(g.sub) + '</small>' : '') + '</h1><p class="sb">' + cnt(s.n) + '장' + (s.known ? ' · 익힘 ' + cnt(s.known) + '장' : '') + (one ? '' : ' · 20장씩 ' + ss.length + '세트') + '</p>' + (g.hook ? '<p>' + nb(g.hook) + '</p>' : '') + '</div>';
    h += '<div class="gos">' + (nx ? '<a class="btn pri" href="' + E.url(r.b, r.g, nx.no, ns.known > 0) + '">' + (ns.known ? (one ? '' : nx.no + '세트 ') + '이어서 하기 · 남은 ' + (ns.n - ns.known) + '장' : (one ? '' : nx.no + '세트 ') + '시작하기' + (one ? ' · ' + ns.n + '장' : '')) + '</a>' : '<p class="fin">' + IC.ok + '모두 익혔어요. 복습할 때가 되면 오늘 복습에 나와요.</p>') +
      (one ? (s.known ? '<a class="btn sec" href="' + E.url(r.b, r.g, 1) + '">처음부터 ' + s.n + '장</a>' : '') : '') + '</div>';
    if (!one) h += '<ul class="sts">' + ss.map(function (x) {
      var t = R.stat(x.cards), done = t.known === t.n, a = x.cards[0].lv, z = x.cards[x.cards.length - 1].lv;
      return '<li><a href="' + E.url(r.b, r.g, x.no) + '"' + (x === nx ? ' class="on"' : '') + ' aria-label="' + x.no + '세트, ' + x.from + '번부터 ' + x.to + '번, 익힘 ' + t.known + ' / ' + t.n + '"><b>' + x.no + '<span>세트</span></b><em' + (done ? ' class="ok">익힘' : '>' + (t.known ? t.known + '/' + t.n : t.n + '장')) + '</em><small>' + (g.lv || g.k === 'alle' ? x.from + '–' + x.to + '번' : a === z ? a : a + '–' + z) + '</small>' + meter(t.known, t.n) + '</a></li>';
    }).join('') + '</ul><p class="al"><a class="lk" href="' + E.url(r.b, r.g, 0) + '">' + cnt(s.n) + '장을 나누지 않고 한 번에 보기</a></p>';
    h += '<h2 class="h2">카드 목록 <small>누르면 예문이 열려요</small></h2><ul class="cl" id="cl"></ul><p class="al" id="mo"></p>';
    page(backPill('#/' + r.b, d.ko) + h);
    listInto(g.cards, 60);
  }
  /* 카드 목록: 처음에는 max 장까지, 나머지는 「더 보기」 */
  var LC = [];
  function listInto(cards, max) {
    LC = cards;
    var ul = D.getElementById('cl'), mo = D.getElementById('mo');
    if (!ul) return;
    ul.insertAdjacentHTML('beforeend', cards.slice(ul.children.length, max).map(function (c, i) { return cardRow(c, i + ul.children.length); }).join(''));
    mo.innerHTML = cards.length > max ? '<button type="button" class="btn sec" data-act="more" data-n="' + (max + 100) + '">나머지 ' + cnt(cards.length - max) + '장 더 보기</button>' : '';
  }
  function cardRow(c, i, lab) {
    var b = R.box(c), r = R.rec(c);
    return '<li><button type="button" class="cr" data-act="open" data-i="' + i + '" aria-expanded="false"><span class="g" lang="de">' + phrase(c) + '</span><span class="k">' + koH(c) + '</span>' +
      (lab ? '<span class="lb">' + lab + '</span>' : '') + (r ? '<span class="bx" title="' + boxTip(b) + '">' + dots(b) + '</span>' : '') + '</button></li>';
  }
  /* 한국어가 든 글에는 lang="de" 를 붙이지 않음 */
  function deL(t) { return /[ㄱ-ㅎ가-힣]/.test(t) ? '' : ' lang="de"'; }
  /* 카드를 한국어 말끝마다 모음: [[말끝, [카드…]]…] */
  function endsOf(l) { var o = [], by = {}; l.forEach(function (c) { var k = c.g[1] + ' ' + c.end; if (!by[k]) o.push(by[k] = [c.end, []]); by[k][1].push(c); }); return o; }
  function dots(b) { var h = '', i; for (i = 1; i <= 5; i++) h += '<i' + (i <= b ? ' class="on"' : '') + '></i>'; return h; }
  function boxTip(b) { return b ? '다음 복습 간격 ' + X.GAPL[b] : '다시 볼 카드'; }
  function toggleRow(btn, c) {
    var li = btn.parentNode, m = li.querySelector('.mr'), on = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (!m && on) { m = D.createElement('div'); m.className = 'mr'; m.style.setProperty('--pc', c.col || 'var(--accent)'); m.innerHTML = '<div class="mh">' + chips(c) + sayBtn(sayOf(c), '듣기: ' + c.de) + '</div>' + (c.slot ? '<p class="sl">… 자리: ' + esc(c.slot) + '</p>' : '') + detail(c); li.appendChild(m); }
    if (m) m.hidden = !on;
  }

  /* ── 찾기 ── */
  function vSuche(r) {
    title('독일어 표현 카드', 'A1–C1');
    SQ.q = r.q; SQ.all = {};
    page('<div class="sq">' + backPill('#/liste', '표현 카드') + '</div><h1 class="vh">표현 찾기</h1>' + finder(r.q) + '<div id="res" aria-live="polite"></div>');
    results(true);
    var i = D.getElementById('q'); if (!r.q && i) i.focus();
  }
  var RC = [];
  function results(first) {
    var el = D.getElementById('res'), q = SQ.q.trim(), hit = q ? E.find(q) : [], by = {}, h = '';
    if (!el) return;
    RC = hit.map(function (x) { return x.c; });
    hit.forEach(function (x, i) { (by[x.c.b] = by[x.c.b] || []).push(i); });
    if (!q) h = '<p class="emp">독일어 표현이나 한국어 뜻을 넣어 보세요. 움라우트는 a · o · u로 써도 찾아요.</p>';
    else if (!hit.length) h = '<p class="emp"><b>「' + esc(q) + '」이(가) 든 카드가 없어요</b>낱말 하나만 넣거나 다른 뜻으로 찾아 보세요. <a href="../suche/#q=' + encodeURIComponent(q) + '">Lehrwerk 전체에서 찾기</a></p>';
    else h = Object.keys(by).sort(function (a, b) { return by[a][0] - by[b][0]; }).map(function (b) {
      var l = by[b], n = SQ.all[b] ? l.length : 8;
      return '<h2 class="h2">' + esc(E.D[b].ko) + ' <small>' + l.length + '장</small></h2><ul class="cl">' + l.slice(0, n).map(function (i) { return cardRow(RC[i], i, esc(RC[i].lv)); }).join('') + '</ul>' + (l.length > n ? '<p class="al"><button type="button" class="btn sec" data-act="all" data-b="' + b + '">나머지 ' + (l.length - n) + '장 더 보기</button></p>' : '');
    }).join('') + '<p class="al"><a class="btn sec" href="../suche/#q=' + encodeURIComponent(q) + '">Lehrwerk 전체에서 찾기</a></p>';   /* 동사와 전치사 · 명사와 동사는 Vokalab에 있음 */
    el.innerHTML = h;
    /* 다른 화면에서 이 표현을 찾아 왔을 때: 꼭 맞는 첫 카드를 펼쳐 둠 */
    if (first && hit.length && hit[0].s === 100) { var f = el.querySelector('.cr[data-i="0"]'); if (f) toggleRow(f, RC[0]); }
  }

  /* ── 요약표: 말끝으로 찾는 독일어 · mir로 말하는 표현 · 2격으로 굳은 말 · 형용사와 명사 ── */
  /* 격 표: forms 의 앞 열한 줄은 대명사, 나머지는 명사 */
  function formTable(f) {
    function t(name, l) {
      return '<section><h2>' + name + '</h2><table><thead><tr><th scope="col">1격 <small>누가</small></th><th scope="col" class="d">3격 <small>누구에게</small></th><th scope="col" class="a">4격 <small>누구를</small></th></tr></thead><tbody>' + l.map(function (x) {
        var m = /^(.*) \((.*)\)$/.exec(x[0]);
        return '<tr><th scope="row" lang="de">' + esc(m ? m[1] : x[0]) + (m ? ' <small lang="ko">' + esc(m[2]) + '</small>' : '') + '</th><td class="d" lang="de">' + esc(x[1]) + '</td><td class="a" lang="de">' + esc(x[2]) + '</td></tr>';
      }).join('') + '</tbody></table></section>';
    }
    return '<div class="kt">' + t('대명사', f.slice(0, 11)) + t('명사', f.slice(11)) + '</div>';
  }
  /* 2격 표: forms [이름, [[1격, 2격]…], 설명] */
  function genTable(f) {
    return '<div class="kt">' + f.map(function (x) {
      return '<section><h2>' + x[0] + '</h2><table><thead><tr><th scope="col">1격 <small>누가</small></th><th scope="col" class="g">2격 <small>누구의</small></th></tr></thead><tbody>' + x[1].map(function (y) {
        var m = /^(.*) \((.*)\)$/.exec(y[0]);
        return '<tr><th scope="row" lang="de">' + esc(m ? m[1] : y[0]) + (m ? ' <small lang="ko">' + esc(m[2]) + '</small>' : '') + '</th><td class="g" lang="de">' + esc(y[1]) + '</td></tr>';
      }).join('') + '</tbody></table><p>' + nb(esc(x[2])) + '</p></section>';
    }).join('') + '</div>';
  }
  var TABT = {
    muster: '한국어 말끝마다 쓸 수 있는 독일어 틀을 모았어요. 말끝을 찾아 틀을 읽고 문장을 덩어리로 외워요.',
    mir: '격 표를 먼저 보고, 갈래마다 모은 표현을 덩어리로 외워요. 파란색은 3격, 빨간색은 4격이에요.',
    genitiv: '격 표를 먼저 보고, 갈래마다 모은 표현을 덩어리로 외워요. 밑줄 친 말이 2격이에요.',
    adjektiv: '형용사마다 함께 쓰는 명사를 모았어요. 형용사의 요령을 먼저 읽고 표현을 덩어리로 외워요.'
  };
  function vTabelle(r) {
    var d = E.D[r.b], gs = d.axes[1].map(function (k) { return d.groups[k]; }), over = [], adj = r.b === 'adjektiv';
    function line(c) { return '<tr><th scope="row" lang="de">' + phrase(c) + (c.end ? '<small' + deL(c.form) + '>' + esc(c.form) + '</small>' : '') + '</th><td>' + koH(c) + '</td><td class="l">' + c.lv + '</td></tr>'; }
    title(TABN[r.b], deckLv(r.b));
    gs.forEach(function (g) { var o = over[over.length - 1]; if (!o || o[0] !== g.part) over.push(o = [g.part, []]); o[1].push(g); });
    page('<div class="np">' + backPill('#/' + r.b, d.ko) + '</div><div class="hh"><h1>' + TABN[r.b] + '</h1><p>' + TABT[r.b] + '</p></div><p class="np"><button type="button" class="btn sec" data-act="print">' + IC.print + '인쇄하기</button></p>' + (r.b === 'mir' ? formTable(d.forms) : r.b === 'genitiv' ? genTable(d.forms) : '') +
      '<div class="ov">' + over.map(function (o) { return '<section><h2>' + esc(o[0]) + ' · ' + o[1].length + '</h2><p>' + o[1].map(function (g) { return '<span style="--pc:' + g.col + '"' + (adj ? ' lang="de"' : ' class="t"') + '>' + (g.icon ? pic(g.icon) : '') + esc(g.ko) + ' <small>' + g.cards.length + '</small></span>'; }).join('') + '</p></section>'; }).join('') + '</div>' +
      '<div class="sh">' + gs.map(function (g) {
        return '<section style="--pc:' + g.col + '"><header>' + (g.icon ? pic(g.icon) : '') + '<h2' + (g.de ? ' lang="de"' : '') + '>' + esc(g.ko) + (adj ? '' : ' <small' + deL(g.sub) + '>' + esc(g.sub) + '</small>') + '</h2><span>' + g.cards.length + '개</span></header><p class="hk">' + nb(g.hook) + '</p><table><tbody>' +
          (r.b === 'muster' ? endsOf(g.cards).map(function (e) { return '<tr class="eh"><th colspan="3" scope="colgroup">' + esc(e[0]) + '</th></tr>' + e[1].map(line).join(''); }) : g.cards.map(line)).join('') + '</tbody></table></section>';
      }).join('') + '</div>');
  }

  /* ── 헷갈리는 짝 · 뜻으로 찾는 관용구 ── */
  function vPaare(r) {
    var d = E.D[r.b], t = PAARE[r.b][0], parts = [], n = d.pairs.reduce(function (a, g) { return a + g[1].length; }, 0);
    d.pairs.forEach(function (g) { var p = parts[parts.length - 1], k = g[2] || ''; if (!p || p[0] !== k) parts.push(p = [k, []]); p[1].push(g); });
    title(t, deckLv(r.b));
    page(backPill('#/' + r.b, d.ko) + '<div class="hh"><h1>' + t + '</h1><p>' + (r.b === 'redewendung' ? '하고 싶은 말의 뜻으로 관용구를 찾아요. 뜻이 비슷한 관용구 ' + n + '개를 ' + d.pairs.length + '묶음으로 모았어요.' : r.b === 'adjektiv' ? '한국어로는 같은 말인데 독일어로는 다른 형용사를 쓰는 표현 ' + n + '개를 ' + d.pairs.length + '묶음으로 견줬어요.' : PAARE[r.b][1] + ' ' + n + '개를 ' + d.pairs.length + '묶음으로 견줬어요.') + ' 독일어를 누르면 소리가 나요.</p></div>' +
      (parts.length > 1 ? '<div class="jp">' + parts.map(function (p, i) { return '<button type="button" class="chp" data-act="jump" data-i="' + i + '">' + esc(p[0]) + '</button>'; }).join('') + '</div>' : '') +
      parts.map(function (p, i) {
        return (p[0] ? '<h2 class="h2" id="pt' + i + '" tabindex="-1">' + esc(p[0]) + '</h2>' : '') + '<div class="prs' + (p[0] ? ' l' : '') + '">' + p[1].map(function (g) {
          return '<section><h' + (p[0] ? 3 : 2) + (/[가-힣]/.test(g[0]) ? '' : ' lang="de"') + '>' + esc(g[0]) + '</h' + (p[0] ? 3 : 2) + '><ul>' + g[1].map(function (e) { return '<li><button type="button" class="pb" data-say="' + esc(JSON.stringify([E.say(e[0].replace(/[①②]/g, ''))])) + '" aria-label="듣기: ' + esc(e[0]) + '"><b lang="de">' + esc(e[0]) + '</b></button><span>' + esc(e[1]) + '</span><p>' + esc(e[2]) + '</p></li>'; }).join('') + '</ul></section>';
        }).join('') + '</div>';
      }).join(''));
  }

  /* ───────── 카드 풀기 ─────────
     P { h 주소, back 돌아갈 곳, b 묶음(오늘 복습이면 ''), g · s 갈래와 세트, name · sub 제목, all 이 자리의 카드, ids 지금 도는 카드, i 몇째, mode, flip, ask 문제 { o 보기, pick, ok }, res { uid: 'k' 알아요 | 'a' 다시 }, st 갈래별 맞힌 수, mix · hide 섞기 · 아는 카드 빼기, done } */
  function openRun(r) {
    var h = cur(), d, g, ss, all, name, sub, bk, run;
    if (r.v === 'heute') {
      all = R.due(r.b); name = '오늘 복습'; sub = r.b ? E.D[r.b].ko : ''; bk = r.b ? '#/' + r.b : '#/liste';
      title('오늘 복습' + (r.b ? ' ' + E.D[r.b].ko : ''));
      run = saved(h);
      if (!run && !all.length) { P = null; doneToday(r.b, bk); return true; }
      P = { h: h, back: bk, b: r.b, heute: true, name: name, sub: sub, all: all, res: {}, st: {} };
      if (!run) { P.ids = R.run(r.b); P.i = 0; }
    } else {
      d = E.D[r.b]; g = d.groups[r.g]; ss = E.sets(g.cards); all = r.s ? ss[r.s - 1].cards : g.cards;
      name = gLabel(r.b, r.g); sub = d.ko;
      title(d.ko + (g.lv ? '' : ' ' + name) + (r.s && ss.length > 1 ? ' ' + r.s + '세트' : ''), g.lv || '');
      P = { h: h, back: E.url(r.b, r.g), b: r.b, g: r.g, s: r.s, n: ss.length, name: name + (r.s ? (ss.length > 1 ? ' · ' + r.s + '세트' : '') : ' · 전체'), sub: sub, all: all, res: {}, st: {}, hide: r.rest };
      run = saved(h);
      if (!run) queue();
      setPref(function (o) { o.last = { r: h.slice(1), t: Date.now() }; });
    }
    if (run) { P.ids = run.ids; P.i = run.i; P.res = run.res || {}; P.mix = run.mix; P.hide = run.hide; P.sub2 = run.sub2; }
    P.mode = modeFor(P.b);
    P.flip = false; P.ask = null; P.done = false;
    frame(); draw(true);
    return true;
  }
  function modesOf(b) { return b ? E.D[b].modes : ['de', 'ko', 'quiz']; }
  function modeFor(b) { var m = pref().m[b || 'heute'], l = modesOf(b); return l.indexOf(m) >= 0 ? m : l[0]; }
  /* 이 카드에 쓸 방식: 오늘 복습의 문제로 풀기에서 회화 카드는 뒤집기로 */
  function modeOf(c) { return P.mode === 'quiz' && c.b === 'redemittel' ? 'ko' : P.mode; }
  function queue(list) {
    var l = list || P.all;
    if (!list && P.hide) l = l.filter(function (c) { return !R.known(c); });
    P.ids = P.mix ? X.shuffled(l) : l.slice(); P.i = 0; P.res = {}; P.st = {}; P.flip = false; P.ask = null; P.done = false; P.sub2 = !!list;
  }
  function saved(h) {
    try {
      var s = JSON.parse(W.sessionStorage.getItem(RKEY) || 'null'), by, l;
      if (!s || s.h !== h || !(s.i > 0) || Date.now() - s.t > 12 * HOUR) return null;
      by = {}; E.ALL.forEach(function (c) { by[c.uid] = c; });
      l = s.ids.map(function (u) { return by[u]; }).filter(Boolean);
      return l.length === s.ids.length && s.i < l.length ? { ids: l, i: s.i, res: s.res, mix: s.mix, hide: s.hide, sub2: s.sub2 } : null;
    } catch (e) { return null; }
  }
  function keep() {
    try {
      if (!P || P.done || !P.ids.length) W.sessionStorage.removeItem(RKEY);
      else W.sessionStorage.setItem(RKEY, JSON.stringify({ h: P.h, t: Date.now(), i: P.i, ids: P.ids.map(function (c) { return c.uid; }), res: P.res, mix: P.mix, hide: P.hide, sub2: P.sub2 }));
    } catch (e) {}
  }
  function frame() {
    app.innerHTML = '<div class="run"><header class="rt"><a class="ib" href="' + P.back + '" data-back="1" aria-label="돌아가기">' + IC.left + '</a><div><h1>' + esc(P.name) + '</h1>' + (P.sub ? '<p>' + esc(P.sub) + '</p>' : '') + '</div></header>' +
      '<div class="rb"><button type="button" class="pill" id="md" data-act="sheet" aria-haspopup="dialog"></button><span id="ct"></span></div><div class="pb2" role="progressbar" aria-label="지난 카드" aria-valuemin="0" id="pb"><i></i></div>' +
      '<main class="stg" id="stg" tabindex="-1" aria-live="polite"></main><footer class="foot" id="ft"></footer></div>';
  }
  function btn(act, t, k, ex) { return '<button type="button" class="ab' + (k ? ' ' + k : '') + '" data-act="' + act + '"' + (ex || '') + '>' + t + '</button>'; }
  function draw(fresh) {
    var stg = D.getElementById('stg'), ft = D.getElementById('ft'), n = P.ids.length, k = 0, a = 0, c, m, h, f, had;
    Object.keys(P.res).forEach(function (u) { if (P.res[u] === 'k') k++; else a++; });
    D.getElementById('md').innerHTML = esc(modeName(P.mode, P.b)) + IC.down;
    D.getElementById('md').setAttribute('aria-label', '보기 방식: ' + modeName(P.mode, P.b) + '. 바꾸기');
    D.getElementById('ct').innerHTML = n ? '<b>' + (P.done ? n : P.i + 1) + '</b> / ' + n : '';
    var pb = D.getElementById('pb'); pb.setAttribute('aria-valuemax', n); pb.setAttribute('aria-valuenow', P.done ? n : P.i); pb.firstChild.style.width = pct(P.done ? n : P.i, n) + '%';
    keep();
    if (!n || P.done) { finish(stg, ft, k, a); return; }
    c = P.ids[P.i]; m = modeOf(c);
    stg.className = 'stg';
    h = '<article class="cd' + (m === 'quiz' || m === 'fill' ? ' qz' : '') + (P.flip || P.ask && P.ask.done ? ' bk' : '') + '" style="--pc:' + (c.col || 'var(--accent)') + '"' + (m === 'quiz' || m === 'fill' ? '' : ' data-act="flip"') + '><p class="ch"><span>' + (P.b ? '' : esc(E.D[c.b].ko) + ' · ') + where(c) + '</span><span class="bx"' + (R.rec(c) ? ' title="' + boxTip(R.box(c)) + '">' + dots(R.box(c)) : '>새 카드') + '</span></p><div class="cf">';
    if (m === 'quiz') {
      if (!P.ask) P.ask = { o: E.options(c, P.all) };
      var ask = P.ask, wide = wideQ(c.b), kas = clozeQ(c.b);
      if (kas) h += cloze(c, ask) + '<p class="fk">' + exH(c) + '</p>';
      else h += (wide ? big(c) : big(c, !ask.done)) + (wide ? '' : '<p class="mn' + (ask.done ? '' : ' q') + '">' + esc(c.ko) + '</p>');
      h += '<div class="op' + (wide ? ' w' : kas && ask.o.some(function (o) { return o.t.length > 9; }) ? ' w l' : '') + '" role="group" aria-label="' + modeName('quiz', c.b) + '">' + ask.o.map(function (o, i) {
        var cl = ask.done ? (o.ok ? ' ok' : i === ask.pick ? ' no' : ' dim') : '';
        return '<button type="button" class="o' + cl + '" data-act="pick" data-i="' + i + '"' + (ask.done ? ' disabled' : '') + '><i>' + (ask.done && o.ok ? IC.ok : ask.done && i === ask.pick ? IC.no : i + 1) + '</i><span' + (wide ? '' : ' lang="de"') + '>' + esc(o.t) + '</span></button>';
      }).join('') + '</div>';
      if (ask.done) h += kas ? verdict(ask, E.blank(c).word) + big(c) + '<p class="mn">' + koH(c) + '</p>' + detail(c, true) : verdict(ask, wide ? '' : c.key) + detail(c);
      f = asked(ask);
    } else if (m === 'fill') {
      var b = E.blank(c), q = P.ask || (P.ask = {});
      h += '<form class="fl" data-form="fill" autocomplete="off">' + cloze(c, q, '<input id="fi" type="text" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="30" size="' + Math.max(6, b.word.length + 2) + '" aria-label="빈칸에 들어갈 ' + (c.nom ? c.nom + '의 ' + (c.kase === 'gen' ? '2격' : '격') : KEYN[c.b]) + '" lang="de">' + (c.nom ? ' <small class="nh">(' + esc(c.nom) + ')</small>' : '')) + '<p class="fk">' + exH(c) + '</p></form>' +
        (q.done ? verdict(q, b.word, q.v) + big(c) + '<p class="mn">' + koH(c) + '</p>' + detail(c, true) : c.nom ? '' : c.end ? chips(c) : '<p class="mn q"><span lang="de">' + esc(E.parts(c)[0]) + GAPH + esc(E.parts(c)[2]) + '</span> ' + esc(c.ko) + '</p>');
      f = asked(q, true);
    } else {
      if (!P.flip) h += m === 'de' ? big(c) : m === 'gap' ? big(c, true) + '<p class="mn q">' + koH(c) + '</p>' : (c.b === 'redemittel' ? '<p class="as">이럴 때 독일어로 어떻게 말할까요?</p>' : '') + koBig(c) + (c.lit ? '<p class="as">직역: ' + esc(c.lit) + '</p>' : '') + (c.b === 'business' || c.end ? chips(c) : '');
      else h += (m === 'ko' && c.b === 'redemittel' ? '<p class="as">' + esc(c.ko) + '</p>' + big(c) : big(c) + '<p class="mn">' + koH(c) + '</p>') + detail(c);
      f = P.flip ? btn('again', '다시 볼래요', 'ag') + btn('know', '알아요', 'pr') : btn('flip', '답 보기', 'pr w2');
    }
    stg.innerHTML = h + '</div></article>';
    had = kb && ft.contains(D.activeElement);
    ft.innerHTML = btn('prev', IC.left, 'nv', ' aria-label="이전 카드"' + (P.i ? '' : ' disabled')) + f + btn('next', IC.right, 'nv', ' aria-label="' + (P.i < n - 1 ? '답하지 않고 다음 카드' : '마치기') + '"');
    if (had && !sheet) { var pr = ft.querySelector('.pr') || ft.querySelector('button'); pr.focus({ preventScroll: true }); }   /* 자판으로 누르던 사람은 그 자리에서 이어서 */
    if (!fresh) W.scrollTo(0, 0);
    if (m === 'fill' && !P.ask.done && !fresh && !sheet) { var fi = D.getElementById('fi'); if (fi) try { fi.focus({ preventScroll: true }); } catch (e) {} }
    if (pref().a) auto(c, m);
  }
  /* 예문의 빈칸: 답하기 전에는 slot(없으면 밑줄), 답한 뒤에는 정답 */
  function cloze(c, q, slot) {
    var b = E.blank(c);
    return '<p class="fs" lang="de">' + esc(b.pre) + (q.done ? '<mark class="' + (q.ok ? 'ok' : 'no') + '">' + esc(b.word) + '</mark>' : slot || GAPH) + esc(b.post) + '</p>';
  }
  /* 카드 머리의 자리: 레벨과 상황 · 장(갈래 화면에서 왔으면 그 갈래가 아닌 쪽) */
  function where(c) {
    var g = E.D[c.b].groups[c.g[1]], lv = c.b === 'msg' ? X.TASTE[c.taste][1] : c.lv;
    if (P.heute || c.key) return esc(lv);
    return P.g === c.g[1] ? esc(lv) : esc(lv) + ' · ' + esc(g.ko);
  }
  function asked(q, fill) {
    if (!q.done) return btn('idk', '모르겠어요', 'ag' + (fill ? '' : ' w2')) + (fill ? btn('check', '확인', 'pr') : '');
    return q.ok ? btn('again', '다시 볼래요', 'ag') + btn('nextcard', '다음', 'pr') : btn('nextcard', '다음', 'pr w2');
  }
  function verdict(q, ans, v) {
    return '<p class="vd ' + (q.ok ? 'ok' : 'no') + '" role="status">' + (q.ok ? IC.ok + '맞았어요' + (v && X.norm(v) !== X.norm(ans) ? ' <span>(쓴 답: ' + esc(v) + ')</span>' : '') : IC.no + (ans ? '정답은 <b lang="de">' + esc(ans) + '</b>' + (v ? ' <span>(쓴 답: ' + esc(v) + ')</span>' : '') : '초록색 칸이 정답이에요')) + '</p>';
  }
  function auto(c, m) {   /* 자동 듣기: 독일어가 처음 보일 때 */
    var q = P.ask, wide = wideQ(c.b);
    if ((m === 'de' && !P.flip) || ((m === 'ko' || m === 'gap') && P.flip) || (m === 'quiz' && (wide ? !q.done : q.done)) || (m === 'fill' && q.done)) speak(sayOf(c), true);
  }
  function setAns(c, ok) {
    R.answer(c, ok); P.res[c.uid] = ok ? 'k' : 'a';
  }
  function tally(c, ok) { if (!c.key) return; var k = c.b + ':' + c.g[1], s = P.st[k] || (P.st[k] = { n: 0, ok: 0 }); s.n++; if (ok) s.ok++; }
  function step(n) { hush(); P.flip = false; P.ask = null; P.i += n; if (P.i >= P.ids.length) { P.i = P.ids.length; P.done = true; } if (P.i < 0) P.i = 0; draw(); }
  function act(k, el) {
    var c, i, v, o;
    if (!P) return;
    c = P.ids[P.i];
    if (k === 'flip') { if (!P.done && c) { P.flip = !P.flip; hush(); draw(); } }
    else if (k === 'prev') { if (P.done) { P.done = false; step(-1); } else if (P.i) step(-1); }
    else if (k === 'next' || k === 'nextcard') { if (!P.done) step(1); }
    else if (k === 'know') { setAns(c, true); step(1); }
    else if (k === 'again') { setAns(c, false); step(1); }
    else if (k === 'pick') {
      i = +el; if (!P.ask || P.ask.done || !P.ask.o[i]) return;
      o = P.ask; o.pick = i; o.ok = !!o.o[i].ok; o.done = true; setAns(c, o.ok); tally(c, o.ok); draw();
    } else if (k === 'check') {
      v = String((D.getElementById('fi') || {}).value || '').trim(); if (!v || !P.ask || P.ask.done) { var f = D.getElementById('fi'); if (f) f.focus(); return; }
      o = P.ask; o.v = v; o.ok = E.right(c, v); o.done = true; setAns(c, o.ok); tally(c, o.ok); draw(); D.getElementById('stg').focus({ preventScroll: true });
    } else if (k === 'idk') { o = P.ask || (P.ask = {}); if (o.done) return; o.ok = false; o.done = true; o.pick = -1; setAns(c, false); tally(c, false); draw(); }
  }

  /* ── 마침 ── */
  function finish(stg, ft, k, a) {
    var again = P.ids.filter(function (c) { return P.res[c.uid] === 'a'; }), skip = P.ids.length - k - a, h, b = '', nx = null, ss, left, st;
    stg.className = 'stg end'; ft.innerHTML = '';
    if (P.heute) left = R.due(P.b).filter(function (c) { return !P.res[c.uid]; }).length;
    else if (P.s) { ss = E.sets(E.D[P.b].groups[P.g].cards); nx = nextSet(ss, P.s); if (nx && nx.no === P.s) nx = null; }
    st = R.stat(P.all);
    if (!P.ids.length) {
      h = '<h2>카드를 모두 익혔어요</h2><p>「아는 카드 빼기」가 켜져 있어 보여 줄 카드가 없어요.</p>';
    } else {
      h = '<h2>' + (P.heute ? (left ? '한 묶음을 마쳤어요' : a ? '오늘 복습을 마쳤어요' : '오늘 복습을 모두 맞혔어요') : !a && st.known === st.n ? '모두 익혔어요' : '한 바퀴를 마쳤어요') + '</h2>' +
        '<dl><div><dt>알아요</dt><dd>' + k + '</dd></div><div><dt>다시 볼 카드</dt><dd>' + a + '</dd></div>' + (skip ? '<div><dt>넘긴 카드</dt><dd>' + skip + '</dd></div>' : '') + '</dl>' + weak();
    }
    if (a) b += btn('redo', '다시 볼 카드 ' + a + '장 보기', 'pr');
    if (left) b += btn('morerun', '남은 복습 ' + cnt(left) + '장 이어서', a ? '' : 'pr');
    if (nx) { var ns = R.stat(nx.cards); b += '<a class="ab' + (a ? '' : ' pr') + '" href="' + E.url(P.b, P.g, nx.no, ns.known > 0) + '" data-rep="1">다음 세트 · ' + nx.no + '세트' + (ns.known ? ' 남은 ' + (ns.n - ns.known) + '장' : '') + '</a>'; }
    if (!P.heute) b += btn('restart', (P.s && P.n > 1 ? '이 세트 ' : '') + '처음부터 다시', b ? '' : 'pr');
    b += '<a class="ab' + (b ? '' : ' pr') + '" href="' + P.back + '" data-back="1">' + (P.heute ? (P.b ? E.D[P.b].ko : '표현 카드') + '로 돌아가기' : gLabel(P.b, P.g) + ' 목록으로') + '</a>';
    stg.innerHTML = '<div class="dn">' + h + '<div class="dbs">' + b + '</div></div>';
    P.again = again;
    try { stg.focus({ preventScroll: true }); } catch (e) {}
    W.scrollTo(0, 0);
  }
  /* 문제로 푼 주제 · 형용사 가운데 많이 틀린 것부터 */
  function weak() {
    var ks = Object.keys(P.st).filter(function (k) { return P.st[k].ok < P.st[k].n; }).sort(function (x, y) { return P.st[x].ok / P.st[x].n - P.st[y].ok / P.st[y].n || P.st[y].n - P.st[x].n; }).slice(0, 5);
    if (!ks.length) return '';
    return '<div class="wk"><h3>더 볼 것</h3><ul>' + ks.map(function (k) { var b = k.split(':')[0], g = E.D[b].groups[k.slice(b.length + 1)], s = P.st[k]; return '<li><a href="' + E.url(b, g.k) + '" style="--pc:' + g.col + '">' + (g.icon ? pic(g.icon) : '') + '<b' + (g.de ? ' lang="de"' : '') + '>' + esc(g.ko) + '</b><span>' + s.n + '문제 가운데 ' + s.ok + '개 맞힘</span></a></li>'; }).join('') + '</ul></div>';
  }
  function doneToday(b, bk) {
    var up = R.next(b);
    title('오늘 복습' + (b ? ' ' + E.D[b].ko : ''));
    page(backPill(bk, b ? E.D[b].ko : '표현 카드') + '<div class="dn lone"><h2>오늘 복습할 카드가 없어요</h2><p>' + (up ? '다음 복습은 ' + days(up.inDays) + ' ' + cnt(up.n) + '장이에요.' : '카드를 넘기며 「알아요」를 누르면 다음 날부터 여기에 나와요.') + '</p><div class="dbs"><a class="ab pr" href="' + bk + '" data-back="1">카드 고르러 가기</a></div></div>');
  }

  /* ── 보기 방식 창 ── */
  function openSheet() {
    closeSheet(true);
    var ms = modesOf(P.b), o = pref();
    function sw(k, t, on) { return '<button type="button" class="sw" role="switch" aria-checked="' + !!on + '" data-act="' + k + '"><span>' + t + '</span><i></i></button>'; }
    sheet = D.createElement('div'); sheet.className = 'shb'; sheet.setAttribute('data-act', 'close');
    sheet.innerHTML = '<div class="shi" role="dialog" aria-modal="true" aria-labelledby="sh-h" tabindex="-1"><h2 id="sh-h">보기 방식</h2><div role="radiogroup" aria-labelledby="sh-h">' + ms.map(function (m) {
      return '<button type="button" class="ra" role="radio" aria-checked="' + (m === P.mode) + '" data-act="mode" data-m="' + m + '"><i></i><span><b>' + esc(modeName(m, P.b)) + '</b><small>' + esc(modeHint(m, P.b)) + '</small></span></button>';
    }).join('') + '</div><div class="sws">' + (P.heute ? '' : sw('mix', '카드 섞기', P.mix) + sw('hide', '아는 카드 빼기', P.hide)) + sw('auto', '독일어 자동으로 듣기', o.a) + '</div><div class="shf">' + (P.heute ? '' : '<button type="button" class="btn sec" data-act="restart">' + IC.redo + '처음부터</button>') + '<button type="button" class="btn pri" data-act="close">닫기</button></div></div>';
    D.body.appendChild(sheet); D.documentElement.classList.add('au-lock');
    var x = sheet.querySelector('[aria-checked="true"]') || sheet.querySelector('button'); x.focus();
  }
  function closeSheet(mute) {
    if (!sheet) return;
    sheet.parentNode.removeChild(sheet); sheet = null; D.documentElement.classList.remove('au-lock');
    if (!mute) { var m = D.getElementById('md'); if (m) m.focus(); }
  }

  /* ───────── 누르기 · 쓰기 · 자판 ───────── */
  var swiped = 0, kb = false;   /* kb: 마지막 조작이 자판이었나 */
  D.addEventListener('pointerdown', function () { kb = false; }, true);
  D.addEventListener('keydown', function () { kb = true; }, true);
  D.addEventListener('click', function (e) {
    var t = e.target, a, k, b;
    if (!t || !t.closest) return;
    if ((b = t.closest('[data-say]'))) { e.preventDefault(); try { speak(JSON.parse(b.getAttribute('data-say'))); } catch (x) {} return; }
    if ((a = t.closest('a[href]')) && (app.contains(a))) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      k = a.getAttribute('href');
      if (k.charAt(0) !== '#') return;
      e.preventDefault();   /* 주소의 # 뒤만 바꿈(<base> 가 있는 예전 앱의 창에서도 이 창에 머물게) */
      if (a.hasAttribute('data-back')) back(k); else go(k, a.hasAttribute('data-rep'));
      return;
    }
    b = t.closest('[data-act]');
    if (!b) return;
    k = b.getAttribute('data-act');
    if (k === 'close') { if (t === sheet || b !== sheet) closeSheet(); return; }
    if (k === 'flip' && b.tagName === 'ARTICLE') { if (Date.now() - swiped < 350 || String(W.getSelection ? W.getSelection() : '')) return; }
    if (k === 'open') { toggleRow(b, (b.closest('#res') ? RC : LC)[+b.getAttribute('data-i')]); return; }
    if (k === 'more') { listInto(LC, +b.getAttribute('data-n')); return; }
    if (k === 'all') { SQ.all[b.getAttribute('data-b')] = 1; results(); return; }
    if (k === 'print') { try { W.print(); } catch (x) {} return; }
    if (k === 'jump') { a = D.getElementById('pt' + b.getAttribute('data-i')); if (a) { a.scrollIntoView({ block: 'start' }); a.focus({ preventScroll: true }); } return; }
    if (k === 'reset') { var d = E.D[b.getAttribute('data-b')]; if (W.confirm('「' + d.ko + '」의 학습 기록을 모두 지울까요? 되돌릴 수 없어요.')) { R.reset(d.k); route(); } return; }
    if (k === 'sheet') { openSheet(); return; }
    if (k === 'mode') { P.mode = b.getAttribute('data-m'); setPref(function (o) { o.m[P.b || 'heute'] = P.mode; }); P.flip = false; P.ask = null; closeSheet(true); draw(); if (P.mode !== 'fill' || P.done) D.getElementById('stg').focus({ preventScroll: true }); return; }
    if (k === 'mix') { P.mix = !P.mix; b.setAttribute('aria-checked', P.mix); queue(); draw(); return; }
    if (k === 'hide') { P.hide = !P.hide; b.setAttribute('aria-checked', P.hide); queue(); draw(); return; }
    if (k === 'auto') { setPref(function (o) { o.a = o.a ? 0 : 1; }); b.setAttribute('aria-checked', !!pref().a); if (!pref().a) hush(); return; }
    if (k === 'restart') { closeSheet(true); P.hide = false; queue(); draw(); return; }
    if (k === 'redo') { queue(P.again); draw(); return; }
    if (k === 'morerun') { P.all = R.due(P.b); P.ids = R.run(P.b, P.res); P.i = 0; P.res = {}; P.st = {}; P.done = false; P.flip = false; P.ask = null; draw(); return; }
    act(k, b.getAttribute('data-i'));
  });
  D.addEventListener('submit', function (e) {
    var f = e.target.getAttribute && e.target.getAttribute('data-form');
    if (!f) return;
    e.preventDefault();
    if (f === 'fill') act('check');
    else { var i = D.getElementById('q'), q = i.value.replace(/\s+/g, ' ').trim(); if (E.parse(location.hash).v === 'suche') { i.blur(); } else if (q) go('#q=' + encodeURIComponent(q)); }
  });
  /* 찾기: 쓰는 동안 바로 찾고, 주소는 방문 기록을 늘리지 않고 바꿈 */
  var typeT = 0;
  D.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'q') return;
    clearTimeout(typeT);
    typeT = setTimeout(function () {
      var i = D.getElementById('q'), q = i ? i.value.replace(/\s+/g, ' ').trim() : '';
      if (!i || E.parse(location.hash).v !== 'suche') return;
      SQ.q = q; SQ.all = {}; results();
      var h = '#q=' + encodeURIComponent(q);
      try { history.replaceState(null, '', location.pathname + location.search + h); trail[trail.length - 1] = h; } catch (x) {}
    }, 160);
  });
  D.addEventListener('keydown', function (e) {
    var t = e.target, tag = t && t.tagName, k = e.key, m;
    if (sheet) {
      if (k === 'Escape') { e.preventDefault(); closeSheet(); }
      else if (k === 'Tab') { var l = sheet.querySelectorAll('button'), z = e.shiftKey ? l[0] : l[l.length - 1]; if (D.activeElement === z) { e.preventDefault(); (e.shiftKey ? l[l.length - 1] : l[0]).focus(); } }
      else if ((k === 'ArrowDown' || k === 'ArrowUp') && t.getAttribute('role') === 'radio') { m = k === 'ArrowDown' ? t.nextElementSibling : t.previousElementSibling; if (m) { e.preventDefault(); m.focus(); } }
      return;
    }
    if (!P || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;
    if (P.done || !P.ids.length) return;
    m = modeOf(P.ids[P.i]);
    var press = tag === 'BUTTON' || tag === 'A';
    if (k === 'ArrowRight') { e.preventDefault(); act('next'); }
    else if (k === 'ArrowLeft') { e.preventDefault(); act('prev'); }
    else if (k === ' ' || k === 'Enter') { if (press && !t.disabled && t.getAttribute('data-act') !== 'flip') return; e.preventDefault(); if (m === 'quiz' || m === 'fill') { if (P.ask && P.ask.done) act('nextcard'); } else act('flip'); }
    else if (m === 'quiz' && P.ask && !P.ask.done) { if (/^[1-4]$/.test(k)) { e.preventDefault(); act('pick', +k - 1); } }
    else if (k === '1' && (P.flip || P.ask && P.ask.done || m === 'de' || m === 'ko' || m === 'gap')) { e.preventDefault(); act('again'); }
    else if (k === '2' && m !== 'quiz' && m !== 'fill') { e.preventDefault(); act('know'); }
  });
  /* 핸드폰: 카드를 옆으로 밀어 넘기기(왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전) */
  var tx = 0, ty = 0, ton = false;
  D.addEventListener('touchstart', function (e) { ton = !!(P && !P.done && !sheet && e.touches.length === 1 && e.target.closest && e.target.closest('.cd') && !e.target.closest('input')); if (ton) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } }, { passive: true });
  D.addEventListener('touchend', function (e) {
    if (!ton || !P || P.done) return;
    ton = false;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.8 || tx < 24 && dx > 0) return;   /* 화면 왼쪽 끝에서 시작한 밀기는 브라우저의 뒤로 가기 */
    swiped = Date.now(); act(dx < 0 ? 'next' : 'prev');
  }, { passive: true });

  /* 학습 포탈 · 회원 로그인에서 다른 기기의 기록을 받았을 때: 기록만 다시 읽고, 풀고 있지 않으면 화면도 다시 그림 */
  W.SODA_SYNC_RELOAD = function () { R.load(); if (!P) { var y = W.pageYOffset || 0; route(y); } return true; };
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') hush(); else if (!P) { R.load(); } });
  W.addEventListener('pagehide', hush);
  if (TEST) W.__au = { E: E, R: R, X: X, P: function () { return P; }, act: act, draw: draw, store: store };

  trail.push(cur());
  route();
})();
