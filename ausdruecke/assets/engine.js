/* SODA Ausdrücke(표현 카드) · 자료와 셈 — 화면이 없는 부분. 화면은 app.js, 자료는 ../data/*.js, 시험은 tools/lern-test/ausdruecke.test.js
   2026.12.26에 카드 앱 다섯 개(verben-mit-praepositionen · nomen-verb-verbindungen · redemittel · kuerze-wuerze · business-deutsch)를 하나로 합쳤고,
   2026.12.29에 동사와 전치사(verben) · 명사와 동사(nomen)를 Vokalab으로 옮긴 뒤(vokalab/#verben · #nomen. 여기 있던 두 묶음의 주소는 parse() 가 그리로 넘김) 관용구 · 형용사와 명사 · mir로 말하는 표현 · 말끝으로 찾는 독일어 · 2격으로 굳은 말을 새로 만들어 더했습니다.

   묶음(이름은 주소에도 씀)   redemittel 회화 패턴과 반응 · msg 일상을 위한 MSG · muster 말끝으로 찾는 독일어 · mir mir로 말하는 표현 · genitiv 2격으로 굳은 말 · redewendung 관용구 · adjektiv 형용사와 명사 · business 비즈니스
   학습 기록(localStorage)     묶음마다 옛 앱이 쓰던 이름 그대로 { 카드 이름: { b: 상자 0–5, due: 다음 복습 날 } }. due 는 GAP[b] 를 더한 날
     redemittel  soda-redemittel-leitner-v1   카드의 마지막 칸 (옛 기록 soda-chunking-known { 이름: true } 은 열 때마다 빠진 것을 옮김. m:1 은 옮긴 표시)
     msg         soda-kuerze-leitner-v1       카드 번호
     muster      soda-muster-leitner-v1       카드 번호
     mir         soda-mir-leitner-v1          카드 번호
     genitiv     soda-genitiv-leitner-v1      카드 번호
     redewendung soda-redewendung-leitner-v1  카드 번호
     adjektiv    soda-adjektiv-leitner-v1     카드 번호
     business    soda-business-leitner-v1     카드 id
   옮긴 두 묶음의 기록(soda-vmp-leitner-v3 · soda-nvv-leitner-v2 · soda-nvv-known-v1)은 여기서 읽지도 지우지도 않습니다. Vokalab이 읽어 이어받습니다(vokalab/index.html 의 voka-kombi-js).
   카드 이름 · 저장 이름 · 형식을 바꾸면 회원 서버의 recLib(tools/members-worker/worker.js)와 assets/lern/core.js 의 cardsDue 도 함께 고칩니다. */
(function (W) {
  'use strict';
  var DAY = 86400000;
  var GAP = [0, 1, 3, 7, 14, 30];                         /* 상자마다 다음 복습까지 날 수 */
  var GAPL = ['오늘', '1일', '3일', '1주', '2주', '한 달'];
  var SET = 20, SPLIT = 30, REST = 5;                     /* SPLIT 장보다 많은 묶음은 SET 장씩 나누고, 끝에 REST 장보다 적게 남으면 앞 세트에 붙임 */
  var RUN = 30;                                           /* 오늘 복습에서 한 번에 내는 카드 수 */
  var LVN = { A1: '기초', A2: '초급', B1: '중급', B2: '중상급', C1: '상급' };
  var TASTE = [null, ['mild', '순한맛', 'A2·B1'], ['mittel', '중간맛', 'B1·B2'], ['scharf', '매운맛', 'B2·C1']];

  /* Vokalab으로 옮긴 묶음: 예전 주소 → 새 주소 */
  var MOVED = { verben: '../vokalab/#verben', nomen: '../vokalab/#nomen' };

  /* 요약표가 있는 묶음 */
  var TAB = { muster: 1, mir: 1, genitiv: 1, adjektiv: 1 };

  /* 묶음의 이름 · 저장 이름 · 보는 방법. by 는 레벨 말고 나누는 기준의 이름 */
  var DECKS = [
    { k: 'redemittel', ko: '회화 패턴과 반응', de: 'Alltagsredemittel', key: 'soda-redemittel-leitner-v1', modes: ['ko', 'de'], by: '상황별',
      lead: '한국어로 적힌 상황을 보고 독일어로 먼저 말해 본 뒤 뒤집어요. 같은 상황에 쓰는 표현이 함께 나와요.' },
    { k: 'msg', ko: '일상을 위한 MSG', de: 'In der Kürze liegt die Würze', key: 'soda-kuerze-leitner-v1', modes: ['de', 'ko', 'quiz'], by: '장별', lv: '맛 단계별',
      lead: '대화에 바로 넣는 짧은 표현이에요. 상대의 말을 받아치는 표현과 내 문장에 끼워 넣는 표현으로 나눴어요.' },
    { k: 'muster', ko: '말끝으로 찾는 독일어', de: 'Fast hätte ich es vergessen', key: 'soda-muster-leitner-v1', modes: ['ko', 'de', 'gap', 'quiz', 'fill'], by: '말끝별', what: '갈래',
      lead: '「~할 뻔했다」, 「~하는 김에」, 「~하기는 하는데」처럼 한국어 말끝에 담긴 뜻을 독일어로 옮기는 틀이에요. 한국어 문장을 보고 먼저 말해 본 뒤 뒤집어요.' },
    { k: 'mir', ko: 'mir로 말하는 표현', de: 'Mir ist kalt, das freut mich', key: 'soda-mir-leitner-v1', modes: ['de', 'ko', 'gap', 'quiz', 'fill'], by: '상황별', what: '갈래',
      lead: '「나는 추워요」를 독일어로는 「나에게 춥다」처럼 Mir ist kalt.라고 말해요. 느끼거나 겪는 사람을 3격으로 나타내는 문장과 4격 mich를 쓰는 문장을 견주며 익혀요.',
      abk: [['jdm.', '누구에게(3격)'], ['jdn.', '누구를(4격)'], ['etw.', '무엇']] },
    { k: 'genitiv', ko: '2격으로 굳은 말', de: 'Eines Tages, schweren Herzens', key: 'soda-genitiv-leitner-v1', modes: ['de', 'ko', 'gap', 'quiz', 'fill'], by: '쓰임별', what: '갈래',
      lead: 'eines Tages(어느 날), schweren Herzens(무거운 마음으로)처럼 2격이 그대로 굳은 말이에요. 어미를 하나씩 따지지 않고 바로 쓸 수 있게 덩어리로 외워요.',
      abk: [['jdn.', '누구를(4격)'], ['jds.', '누구의(2격)'], ['einer Sache', '무엇의(2격)']] },
    { k: 'redewendung', ko: '관용구', de: 'Redewendungen', key: 'soda-redewendung-leitner-v1', modes: ['de', 'ko', 'gap', 'quiz', 'fill'], by: '주제별', what: '주제',
      lead: '낱말 뜻만으로는 알 수 없는 표현이에요. 직역한 장면을 떠올리면 오래 기억나요.',
      abk: [['jdm.', '누구에게'], ['jdn.', '누구를'], ['jds.', '누구의'], ['etw.', '무엇']] },
    { k: 'adjektiv', ko: '형용사와 명사', de: 'Adjektiv-Nomen-Verbindungen', key: 'soda-adjektiv-leitner-v1', modes: ['de', 'ko', 'gap', 'quiz', 'fill'], by: '형용사별', what: '형용사',
      lead: '진한 커피는 starker Kaffee, 비싼 값은 hohe Preise예요. 한국어를 그대로 옮기지 말고 명사와 함께 쓰는 형용사를 한 덩어리로 외워요.' },
    { k: 'business', ko: '비즈니스', de: 'Business-Deutsch', key: 'soda-business-leitner-v1', modes: ['de', 'ko', 'quiz'], by: '상황별',
      lead: '메일, 전화, 회의, 발표, 협상, 면접에서 쓰는 표현이에요. 격식체와 구어체를 카드에 표시했어요.' }
  ];
  var MODES = {
    de: ['독일어 → 한국어', '독일어를 보고 뜻을 떠올려요'],
    ko: ['한국어 → 독일어', '뜻을 보고 독일어로 말해 봐요'],
    gap: ['맞히기', '빈칸에 들어갈 말을 떠올려요'],
    quiz: ['고르기', '보기 네 개에서 골라요'],
    fill: ['쓰기', '예문의 빈칸에 직접 써요']
  };

  /* ───────── 기기의 독일어 음성 고르기 ─────────
     기준은 Vokalab(vokalab/index.html 의 VokaTTS score · pick)과 같습니다. 한쪽을 바꾸면 다른 쪽도 고칩니다(ausdruecke.test.js 가 둘을 견줌).
     기계음이 나는 목소리는 맨 뒤로, 내려받은 고품질 음성과 de-DE 는 앞으로. sel: Vokalab의 음성 설정에서 고른 것, off: 인터넷이 끊겼을 때(온라인 음성을 뒤로). 독일어 음성이 없으면 null */
  var TOY = /eddy|\bflo\b|grandma|grandpa|\breed\b|rocko|\bsandy\b|shelley|eloquence|bahh|bells|boing|bubbles|cellos|\borgan\b|trinoids|whisper|zarvox|jester|good news|bad news|wobble|superstar|albert|\bfred\b|junior|kathy|ralph/;
  var VOX = [[/natural|neural/, 500], [/enhanced|premium|erweitert/, 450], [/siri/, 450], [/google/, 300], [/network/, 250], [/\banna\b/, 120], [/katja/, 115], [/conrad|seraphina/, 110],
    [/florian|vicki|hannah|louisa|maja|amala|killian|christoph|klaus|ralf|tanja|bernd|kasper|gisela|klarissa|leonie|elke|conradine/, 90], [/helena|martin|petra|viktor|markus/, 60], [/hedda|stefan|michael|karsten|marlene/, 40], [/compact/, -30]];
  function voice(list, sel, off) {
    var best = null, top = 0;
    list = [].slice.call(list || []).filter(function (v) { return /^de([-_]|$)/i.test(v.lang || ''); });
    if (sel && sel !== 'auto') for (var i = 0; i < list.length; i++) if (list[i].voiceURI === sel || list[i].name === sel) return list[i];
    list.forEach(function (v) {
      var n = ((v.name || '') + ' ' + (v.voiceURI || '')).toLowerCase(), s = TOY.test(n) ? -1000 : 0;
      VOX.forEach(function (x) { if (x[0].test(n)) s += x[1]; });
      s += (/^de[-_]de/i.test(v.lang) ? 30 : /^de[-_]at/i.test(v.lang) ? 10 : 0) + (v.default ? 5 : 0) - (off && v.localService === false ? 800 : 0);
      if (!best || s > top) { best = v; top = s; }
    });
    return best;
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function dayOf(t) { var d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 60000) / DAY); }
  function dots(s) { return String(s).replace(/\s*·\s*/g, ' · '); }   /* 화면에 쓰는 이름: 가운뎃점 양옆을 띄움 */
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  /* 찾을 때 견주는 꼴: 소문자, 움라우트 없이도 찾게 ä→a … ß→ss */
  function fold(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss')
      .replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
  }
  /* 쓰기 문제의 답을 견주는 꼴: ä 는 ae 로 써도 맞음 */
  function norm(s) { return String(s).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[\s.,!?]+/g, ''); }
  function shuffled(a, rnd) {
    a = a.slice(); rnd = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* 외울 말이 있는 묶음(말끝으로 찾는 독일어 · mir로 말하는 표현 · 2격으로 굳은 말 · 관용구 · 형용사와 명사)의 표시: [외울 말] {함께 쓰는 말} → [[글, 'k' | 'n' | ''], …] */
  function mark(t) {
    var out = [], re = /\[([^\]]+)\]|\{([^}]+)\}/g, i = 0, m;
    while ((m = re.exec(t))) { if (m.index > i) out.push([t.slice(i, m.index), '']); out.push(m[1] !== undefined ? [m[1], 'k'] : [m[2], 'n']); i = re.lastIndex; }
    if (i < t.length) out.push([t.slice(i), '']);
    return out;
  }
  function bare(l) { return l.map(function (x) { return x[0]; }).join(''); }
  /* 표제 → 외울 말의 앞(lead) · 외울 말(key) · 뒤(tail) · 격(cas)과 그 앞의 전치사(prep). 앞뒤의 빈칸은 그대로 둠 */
  var PRE = { auf: 1, an: 1, 'für': 1, 'über': 1, um: 1, mit: 1, von: 1, zu: 1, bei: 1, 'in': 1, vor: 1, nach: 1, gegen: 1, aus: 1, wegen: 1 };
  function head(t) {
    var m = / \+ (Akk|Dat|Gen)\.$/.exec(t), l = mark(m ? t.slice(0, m.index) : t), i = 0, w;
    while (l[i][1] !== 'k') i++;
    w = bare(l).split(' ').pop();
    return { de: bare(l) + (m ? m[0] : ''), lead: bare(l.slice(0, i)), key: l[i][0], tail: bare(l.slice(i + 1)), cas: m ? m[1] + '.' : '', prep: m && PRE[w] ? w : '' };
  }
  /* 줄여 적은 말을 풀어 씀: 소리 낼 글과 찾기에 씀 */
  function full(t) { return String(t).replace(/\bjdm\./g, 'jemandem').replace(/\bjdn\./g, 'jemanden').replace(/\bjds\./g, 'jemandes').replace(/\betw\./g, 'etwas'); }
  /* 고르기의 틀린 형용사: 기본형(또는 최상급 · 비교급의 어미 앞)에 정답과 같은 어미를 붙임 */
  var STEM = { hoch: 'hoh', dunkel: 'dunkl', edel: 'edl', teuer: 'teur', sauer: 'saur', 'übel': 'übl' };
  function bend(w, key) {
    var e = (/(er|es|en|em|e)$/.exec(key) || [''])[0], s = (STEM[w] || w.replace(/e$/, '')) + e;
    return /^[A-ZÄÖÜ]/.test(key) ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  }

  /* 대명사의 꼴 [1격, 고르기의 틀린 꼴…]. 1격은 쓰기의 도움말로도 보여 줌. 틀린 꼴은 문장이 되지 않거나 해석과 뜻이 뚜렷이 다른 것만: ihr 의 보기에 ihm 을 넣지 않고, euch 의 보기에는 1격 ihr 도 넣지 않음(여성 3격으로 읽혀 Hat ihr der Film gefallen? 이 맞는 문장이 됨) */
  var KASUS = {
    mir: ['ich', 'mich', 'mein'], dir: ['du', 'dich', 'dein'], ihm: ['er', 'ihn', 'sein'], ihr: ['sie', 'ihre', 'ihn'], euch: ['ihr', 'euer', 'eure', 'dich'], ihnen: ['sie', 'ihre', 'ihren'], Ihnen: ['Sie', 'Ihr', 'Ihre'],
    mich: ['ich', 'mir', 'mein'], dich: ['du', 'dir', 'dein'], ihn: ['er', 'ihm', 'sein'], Sie: ['Sie', 'Ihnen', 'Ihr', 'Ihre'], ich: ['ich', 'mir', 'mich', 'mein']
  };
  function low(t) { return t === 'Ihnen' || t === 'Sie' ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function cap(t, like) { return /^[A-ZÄÖÜ]/.test(like) ? t.charAt(0).toUpperCase() + t.slice(1) : t; }

  function init(A) {
    var D = {}, ALL = [];
    DECKS.forEach(function (d) {
      var x = { cards: [], groups: {}, axes: [[], []], pairs: [] };
      Object.keys(d).forEach(function (k) { x[k] = d[k]; });
      D[d.k] = x;
    });
    function group(b, ax, k, ko, more) {
      var d = D[b], g = d.groups[k];
      if (!g) { g = d.groups[k] = { b: b, k: k, ko: ko, ax: ax, cards: [] }; if (more) Object.keys(more).forEach(function (m) { g[m] = more[m]; }); d.axes[ax].push(k); }
      return g;
    }
    function put(b, c, keys) {
      c.b = b; c.n = D[b].cards.length; c.uid = b + ':' + c.id; c.g = keys;
      D[b].cards.push(c); ALL.push(c);
      keys.forEach(function (k) { D[b].groups[k].cards.push(c); });
    }

    /* ── 회화 패턴과 반응 ── */
    var sit = {}, sn = 0;
    ['A1', 'A2', 'B1', 'B2'].forEach(function (L) { group('redemittel', 0, L, L, { sub: LVN[L], lv: L }); });
    A.redemittel.cards.forEach(function (d) {
      var k = sit[d[0]];
      if (!k) { k = sit[d[0]] = 't' + (++sn); group('redemittel', 1, k, dots(d[0]), { part: A.redemittel.reaction.indexOf(d[0]) >= 0 ? '상황별 반응' : '회화 패턴' }); }
      var de = d[5].split(' – '), ko = d[6].split(' – '), ex = de.map(function (x, i) { return [de.length > 1 ? (i % 2 ? 'B' : 'A') : 'E', x, ko[i] || '']; });
      put('redemittel', { id: d[8], lv: d[1], de: d[3].join(' / '), all: d[3], ko: d[2], ex: ex, slot: d[4] || '', notes: d[7] ? [['n', d[7]]] : [] }, [d[1], k]);
    });
    /* ── 일상을 위한 MSG ── 번호는 올린 차례(기록의 이름), 보이는 차례는 Teil 과 장의 순서 */
    var M = A.msg, LIES = M.lies || {}, ord = M.chapters.map(function (c, i) { return i; }).sort(function (a, b) { return M.chapters[a][3] - M.chapters[b][3] || a - b; }), pos = [];
    [1, 2, 3].forEach(function (i) { group('msg', 0, TASTE[i][0], TASTE[i][1], { sub: TASTE[i][2].replace('·', ' · '), lv: TASTE[i][2] }); });
    ord.forEach(function (i, p) { var c = M.chapters[i]; pos[i] = p; group('msg', 1, c[0], dots(c[1]), { no: c[0], sub: c[2], part: c[3] === 1 ? 'Teil 1 · 받아치기' : 'Teil 2 · 끼워넣기' }); });
    M.cards.slice().sort(function (a, b) { return pos[a[1]] - pos[b[1]] || a[0] - b[0]; }).forEach(function (d) {
      put('msg', { id: String(d[0]), lv: TASTE[d[2]][2], taste: d[2], tag: d[3] || '', de: d[4], ko: d[5], ex: d[6], notes: d[7] || [] }, [TASTE[d[2]][0], M.chapters[d[1]][0]]);
    });
    D.msg.pairs = M.pairs;
    /* 관용구 · 형용사와 명사: 레벨과, 색 · 그림이 있는 갈래 */
    function themes(b, lv, src) {
      lv.forEach(function (L) { group(b, 0, L, L, { sub: LVN[L], lv: L }); });
      src.groups.forEach(function (g) { group(b, 1, g[0], g[1], { part: g[2], col: g[3], icon: g[4], hook: g[5], de: /[가-힣]/.test(g[1]) ? 0 : 1 }); });
    }
    function card(b, d, ko, ex, tr, more) {
      var c = head(d[3]), g = D[b].groups[d[1]], m = mark(ex);
      c.id = String(d[0]); c.lv = d[2]; c.ko = ko; c.ex = [['E', bare(m), tr]]; c.mk = m; c.col = g.col; c.icon = g.icon;
      Object.keys(more).forEach(function (k) { c[k] = more[k]; });
      put(b, c, [d[2], d[1]]);
    }
    /* ── 말끝으로 찾는 독일어 ── end 한국어 말끝 · km 뜻과 xm 해석에서 말끝의 자리 [[글, 'k' | '']…] · alt 쓰기에서 함께 맞는 말 */
    var U = A.muster;
    ['A1', 'A2', 'B1', 'B2', 'C1'].forEach(function (L) { group('muster', 0, L, L, { sub: LVN[L], lv: L }); });
    U.groups.forEach(function (g) { group('muster', 1, g[0], g[1], { part: g[2], col: 'var(--accent)', sub: g[3], hook: g[4] }); });
    U.cards.forEach(function (d) {
      var c = head(d[4]), m = mark(d[7]);
      c.id = String(d[0]); c.lv = d[2]; c.end = d[3]; c.km = mark(d[5]); c.ko = bare(c.km); c.form = d[6]; c.xm = mark(d[8]); c.ex = [['E', bare(m), bare(c.xm)]]; c.mk = m; c.hm = mark(d[4]);
      c.wrong = d[9]; c.notes = d[10] || []; c.alt = d[11] || []; c.col = 'var(--accent)';
      put('muster', c, [d[2], d[1]]);
    });
    D.muster.pairs = U.pairs;
    /* ── mir로 말하는 표현 ── 카드의 색은 격을 나타냄(3격 파랑 · 4격 빨강). case 3격 'dat' · 4격 'akk' · 1격 'nom' */
    var N = A.mir, KCOL = { dat: 'var(--dat)', akk: 'var(--akk)', nom: 'var(--text-m)' };
    ['A1', 'A2', 'B1', 'B2', 'C1'].forEach(function (L) { group('mir', 0, L, L, { sub: LVN[L], lv: L }); });
    N.groups.forEach(function (g) { group('mir', 1, g[0], g[1], { part: g[2], col: KCOL[g[3]], sub: g[4], hook: g[5] }); });
    N.cards.forEach(function (d) {
      var c = head(d[3]), m = mark(d[7]), w = m.filter(function (x) { return x[1] === 'k'; })[0][0], f = d[9] || KASUS[low(w)], k = low(c.key);
      c.id = String(d[0]); c.lv = d[2]; c.ko = d[4]; c.form = d[5]; c.verb = d[6]; c.ex = [['E', bare(m), d[8]]]; c.mk = m; c.hm = mark(d[3]); c.notes = d[10] || [];
      c.kase = k === 'mich' ? 'akk' : k === 'ich' ? 'nom' : 'dat'; c.col = KCOL[c.kase];
      c.nom = f[0]; c.wrong = f.filter(function (x, i) { return x !== low(w) && !(w === 'euch' && !i); }).slice(0, 3).map(function (x) { return cap(x, w); });
      put('mir', c, [d[2], d[1]]);
    });
    D.mir.pairs = N.pairs; D.mir.forms = N.forms;
    /* ── 2격으로 굳은 말 ── nom 예문 속 2격(gen)의 1격(쓰기의 도움말) · hn 표제 속 2격의 1격(맞히기의 도움말) · one 한 낱말이 된 말(jedenfalls) */
    var Q = A.genitiv;
    ['A2', 'B1', 'B2', 'C1'].forEach(function (L) { group('genitiv', 0, L, L, { sub: LVN[L], lv: L }); });
    Q.groups.forEach(function (g) { group('genitiv', 1, g[0], g[1], { part: g[2], col: 'var(--gen)', sub: g[3], hook: g[4] }); });
    Q.cards.forEach(function (d) {
      var c = head(d[3]), m = mark(d[6]);
      c.id = String(d[0]); c.lv = d[2]; c.ko = d[4]; c.form = d[5]; c.ex = [['E', bare(m), d[7]]]; c.mk = m; c.nom = d[8]; c.wrong = d[9]; c.notes = d[10] || []; c.hn = d[11] || d[8]; c.alt = d[12] || [];
      c.gen = m[0][1] === 'k' ? low(m[0][0]) : m.filter(function (x) { return x[1] === 'k'; })[0][0];   /* 예문 속 2격. 문장 맨 앞에서 대문자가 된 것은 소문자로 */
      c.kase = 'gen'; c.col = 'var(--gen)'; c.one = D.genitiv.groups[d[1]].part === '한 낱말이 된 2격';
      put('genitiv', c, [d[2], d[1]]);
    });
    D.genitiv.pairs = Q.pairs; D.genitiv.forms = Q.forms;
    /* ── 관용구 ── */
    var I = A.redewendung, TAG = { '구어': '구어체', '격식': '격식체' }, byId = {}, kin = {};
    themes('redewendung', ['B1', 'B2', 'C1'], I);
    I.cards.forEach(function (d) { card('redewendung', d, d[4], d[6], d[7], { lit: d[5], tag: TAG[d[8]] || d[8], notes: d[9] || [] }); });
    D.redewendung.cards.forEach(function (c) { byId[c.id] = c; });
    D.redewendung.pairs = I.syn.map(function (g, i) { return [g[0], g[1].map(function (n) { var c = byId[n]; kin[n] = i; return [c.de, c.ko, '직역: ' + c.lit]; }), g[2]]; });
    /* ── 형용사와 명사 ── */
    var J = A.adjektiv;
    themes('adjektiv', ['A2', 'B1', 'B2', 'C1'], J);
    J.cards.forEach(function (d) {
      var n = d[7].split(' ').pop();
      card('adjektiv', d, d[4], d[5], d[6], { noun: d[7] + (d[10] ? ' (복수)' : ''), nk: J.noun1[n] || n, wrong: d[8], notes: d[9] || [] });
    });
    D.adjektiv.pairs = J.pairs;
    /* ── 비즈니스 ── */
    var B = A.business;
    ['A2', 'B1', 'B2', 'C1'].forEach(function (L) { group('business', 0, L, L, { sub: LVN[L], lv: L }); });
    B.chapters.forEach(function (c) { group('business', 1, c[0], dots(c[2]), { no: c[1], sub: c[3] }); });
    B.cards.forEach(function (d) {
      put('business', { id: d[0], lv: d[2], tag: d[3] === '격식' ? '격식체' : d[3] === '구어' ? '구어체' : '', de: d[4], ko: d[5], ex: d[6], notes: d[7] || [] }, [d[2], B.chapters[d[1]][0]]);
    });
    D.business.pairs = B.pairs;

    /* 카드가 없는 자리는 뺌(어느 상황 · 레벨에 카드가 아직 없을 때) */
    DECKS.forEach(function (x) {
      var d = D[x.k];
      d.axes = d.axes.map(function (a) { return a.filter(function (k) { if (d.groups[k].cards.length) return true; delete d.groups[k]; return false; }); });
      d.lvs = d.axes[0].map(function (k) { return d.groups[k].lv; });
      d.groups.alle = { b: x.k, k: 'alle', ko: '전체', ax: -1, cards: d.cards };
    });

    /* ── 같은 표현 · 이웃한 표현 ── */
    function plain(s) {
      return fold(s).replace(/\s*\+\s*(akk|dat|gen)\.?.*$/, '').replace(/\([^)]*\)/g, ' ').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    var byText = {};
    ALL.forEach(function (c) { (c.all || [c.de]).forEach(function (t) { var p = plain(t); if (p) { var l = byText[p] || (byText[p] = []); if (l.indexOf(c) < 0) l.push(c); } }); });
    /* 다른 묶음에 있는 같은 표현: [{ c 그 카드, t 이 카드의 표현 }] */
    function same(c) {
      var out = [];
      (c.all || [c.de]).forEach(function (t) { (byText[plain(t)] || []).forEach(function (o) { if (o.b !== c.b && !out.some(function (x) { return x.c === o; })) out.push({ c: o, t: t }); }); });
      return out;
    }

    /* 뜻이 비슷한 관용구 · 같은 명사의 다른 형용사 · 같은 말끝을 옮기는 다른 틀 */
    function related(c) {
      if (c.b === 'muster') return D.muster.groups[c.g[1]].cards.filter(function (o) { return o !== c && o.end === c.end; });
      if (c.b === 'redewendung' && has(kin, c.id)) return I.syn[kin[c.id]][1].map(function (n) { return byId[n]; }).filter(function (o) { return o !== c; });
      if (c.b === 'adjektiv') return D.adjektiv.cards.filter(function (o) { return o !== c && o.nk === c.nk; });
      return [];
    }

    /* ── 세트 ── */
    function sets(list) {
      var a = [], n = list.length, i = 0, e;
      if (n <= SPLIT) return [{ no: 1, from: 1, to: n, cards: list }];
      while (i < n) { e = n - i - SET < REST ? n : i + SET; a.push({ no: a.length + 1, from: i + 1, to: e, cards: list.slice(i, e) }); i = e; }
      return a;
    }

    /* ── 외울 말(key)이 있는 카드 ── 표제의 세 토막 [앞, 외울 말, 뒤]. 이어 붙이면 표제 그대로 */
    function parts(c) { return [c.lead, c.key, c.tail]; }
    /* 낱말 맞히기에서 비는 자리: [[글, 비나]…]. mir로 말하는 표현은 표제의 { }(없으면 사람을 나타내는 말), 말끝으로 찾는 독일어는 틀에 드는 말 모두, 나머지는 외울 말 */
    function gaps(c) {
      if (!c.hm) return parts(c).map(function (t, i) { return [t, i === 1]; });
      if (c.b === 'muster') return c.hm.map(function (x) { return [x[0], !!x[1]]; });
      var n = c.hm.some(function (x) { return x[1] === 'n'; });
      return c.hm.map(function (x) { return [x[0], n ? x[1] === 'n' : x[1] === 'k']; });
    }
    /* 쓰기 문제: 예문에서 외울 말의 자리가 빈칸. 예문의 표시(c.mk)는 [글, 'k' 외울 말 | 'n' 함께 쓰는 말 | ''] */
    function blank(c) {
      var i = 0;
      while (c.mk[i][1] !== 'k') i++;
      return { pre: bare(c.mk.slice(0, i)), word: c.mk[i][0], post: bare(c.mk.slice(i + 1)) };
    }
    /* 2격의 남성 · 중성 명사는 -s와 -es가 둘 다 맞음(des Raums · des Raumes). s · x · z 로 끝나는 명사(des Hauses)와 -en · -er · -el 로 끝나는 명사(des Lebens)는 한 가지뿐 */
    function soft(w) { return w.replace(/([^sxz])es$/, '$1s'); }
    function right(c, v) {
      v = norm(v);
      return !!v && [blank(c).word].concat(c.alt || []).some(function (w) { w = norm(w); return w === v || c.kase === 'gen' && !/e[nrl]s$/.test(w) && soft(w) === soft(v); });
    }

    /* ── 고르기 문제 ── 보기 [{ t 글, ok, c 카드 }]. 형용사와 명사는 형용사를, mir로 말하는 표현 · 2격으로 굳은 말 · 말끝으로 찾는 독일어는 예문의 빈칸에 들어갈 말을, 나머지는 뜻을 고름. 회화 카드는 문제로 내지 않음 */
    function alike(a, b) { return a.b === 'redewendung' ? has(kin, a.id) && kin[a.id] === kin[b.id] : a.b === 'msg' && M.syn.some(function (g) { return g.indexOf(+a.id) >= 0 && g.indexOf(+b.id) >= 0; }); }
    function options(c, pool, rnd) {
      rnd = rnd || Math.random;
      var out, seen, list;
      if (c.b === 'redemittel') return null;
      if (c.b === 'mir' || c.b === 'genitiv' || c.b === 'muster') return shuffled([{ t: blank(c).word, ok: true }].concat(c.wrong.map(function (w) { return { t: w, ok: false }; })), rnd);
      if (c.b === 'adjektiv') return shuffled([{ t: c.key, ok: true }].concat(c.wrong.map(function (w) { return { t: bend(w, c.key), ok: false }; })), rnd);
      /* 뜻 고르기: 지금 보는 카드 가운데 같은 장에서, 모자라면 그 장 전체, 그래도 모자라면 묶음 전체에서 */
      function cand(l) { seen = {}; seen[c.ko] = 1; return l.filter(function (o) { if (o.b !== c.b || o === c || seen[o.ko] || alike(o, c) || same2(o, c)) return false; seen[o.ko] = 1; return true; }); }
      var ch = c.g[1];
      list = cand((pool || []).filter(function (o) { return o.b === c.b && o.g[1] === ch; }));
      if (list.length < 3) list = cand(D[c.b].groups[ch].cards);
      if (list.length < 3) list = cand(D[c.b].cards);
      out = shuffled(list, rnd).slice(0, 3).map(function (o) { return { t: o.ko, ok: false, c: o }; });
      out.push({ t: c.ko, ok: true, c: c });
      return shuffled(out, rnd);
    }
    function same2(a, b) { return plain(a.de) === plain(b.de); }

    /* ── 찾기 ── 표현이 꼭 맞음 > 뜻이 꼭 맞음 > 한국어 말끝이 꼭 맞음 > 동사의 기본형(mir로 말하는 표현) > 그 말로 시작 > 말끝 안 > 표현 안 > 뜻 > 예문 · 노트 */
    /* 한국어 말끝을 견주는 꼴: ~ㄹ까 봐 → ㄹ까봐 · 할까봐. 띄어쓰기는 보지 않음 */
    function ends(t) {
      var l = [];
      t.replace(/\s*\([^)]*\)/g, '').replace(/~(?=하|했)/g, '').split(/,\s*/).forEach(function (x) {   /* 자꾸 ~하다 → 자꾸 하다 */
        l.push(x, x.replace(/~아\/어/g, '해').replace(/~ㄹ/g, '할').replace(/~ㄴ/g, '한').replace(/~(?=\S)/g, '하'));
      });
      return l.map(tight);
    }
    function tight(t) { return fold(t).replace(/[~…?!.\s-]/g, ''); }
    function hay(c) {
      if (!c._h) {
        var all = c.all || (full(c.de) === c.de ? [c.de] : [c.de, full(c.de)]);
        c._h = { d: fold(all.join(' / ')), p: all.map(plain), k: fold(c.ko), x: fold(c.ex.map(function (l) { return l[1] + ' ' + l[2]; }).join(' ') + ' ' + (c.notes || []).map(function (n) { return n[1]; }).join(' ') + ' ' + [c.lit, c.noun, c.form && full(c.form), c.verb, c.end, c.nom].filter(Boolean).join(' ')), e: c.end ? ends(c.end) : [] };
      }
      return c._h;
    }
    function find(q) {
      var f = fold(q), p = plain(q), e = tight(q), out = [];
      if (!f) return out;
      var wb = new RegExp('(^|[^a-z가-힣])' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      ALL.forEach(function (c) {
        var h = hay(c), s = 0;
        if (p && h.p.indexOf(p) >= 0) s = 100;
        else if (h.k === f) s = 95;
        else if (e.length > 1 && h.e.indexOf(e) >= 0) s = 92;   /* 한국어 말끝(할까 봐) */
        else if (c.verb && fold(c.verb.split(' · ')[0]) === f) s = 90;   /* 동사의 기본형(einfallen) */
        else if (h.d.indexOf(f) === 0) s = 80;
        else if (e.length > 1 && h.e.some(function (x) { return x.indexOf(e) >= 0; })) s = 75;
        else if (wb.test(h.d)) s = 70;
        else if (h.d.indexOf(f) >= 0) s = 55;
        else if (h.k.indexOf(f) >= 0) s = 50;
        else if (h.x.indexOf(f) >= 0) s = 20;
        if (s) out.push({ c: c, s: s });
      });
      return out.sort(function (a, b) { return b.s - a.s || a.c.de.length - b.c.de.length; });
    }

    /* ── 기기의 음성이 읽을 글 ── 한국어 표시(+ 3격)와 격, 빗금, 줄임표는 빼고 LG 와 jdm. 같은 줄임말은 풀어 읽음. 이것으로 모자란 문장은 자료의 lies 에 읽을 글을 적음(msg.js) */
    function say(t) {
      if (has(LIES, t)) return LIES[t];
      return full(t).replace(/([.,;:!?])\s*\n+/g, '$1 ').replace(/\n+/g, '. ').replace(/\s*\([^)]*[가-힣][^)]*\)/g, '').replace(/\s*\+\s*(?:Akk|Dat|Gen)\.?/g, '').replace(/\s*\+\s*(?:\d\s*)?[가-힣]+/g, '')
        .replace(/\bLG\b/g, 'Liebe Grüße').replace(/([!?])\s*\/\s*/g, '$1 ').replace(/\s*\/\s*/g, ', ').replace(/\s*…\s*([,?.!])/g, '$1').replace(/\s*…$/, '').replace(/\s*…\s*/g, ' ')
        .replace(/^[\s…,.]+/, '').replace(/\s+([,.!?:])/g, '$1').replace(/\s+/g, ' ').trim();
    }

    /* ── 주소 ──
       ''  표지 · liste 목록 · heute(/묶음) 오늘 복습 · <묶음> · <묶음>/<갈래> · <묶음>/<갈래>/<세트 번호 | alle>(/rest) 풀기 · <묶음>/tabelle 요약표(TAB 에 있는 묶음) · <묶음>/paare 헷갈리는 짝(관용구는 뜻으로 찾기) · q=<말> 찾기.
       옮긴 묶음의 주소(verben… · nomen… · heute/verben)는 { v: 'umzug', to: Vokalab 주소 }, 그 표제를 찾는 주소는 Lehrwerk 검색으로 */
    function parse(h) {
      h = String(h || '').replace(/^#/, '');
      var m = /^\/?q=(.*)$/.exec(h), p, d, g, s;
      function dec(x) { try { return decodeURIComponent(x); } catch (e) { return x; } }
      if (m) {
        m = dec(m[1].replace(/\+/g, ' '));
        /* 옮긴 묶음의 표제(warten auf + Akk.)를 찾는 예전 링크. 지금 있는 카드의 표제(den Hut ziehen vor + Dat.)는 여기서 찾음 */
        if (/ \+ (Akk|Dat)\.?$/.test(m) && !(byText[plain(m)] || []).length) return { v: 'umzug', to: '../suche/#q=' + encodeURIComponent(m) };
        return { v: 'suche', q: m };
      }
      p = h.replace(/^\/+|\/+$/g, '').split('/').map(dec);
      if (!p[0]) return { v: 'cover' };
      m = p[0] === 'heute' ? p[1] : p[0];
      if (has(MOVED, m)) return { v: 'umzug', to: MOVED[m] + (p[1] === 'tabelle' ? '/tabelle' : '') };
      if (p[0] === 'heute') return { v: 'heute', b: D[p[1]] ? p[1] : '' };
      d = D[p[0]];
      if (!d) return { v: 'liste' };
      if (!p[1]) return { v: 'deck', b: d.k };
      if (p[1] === 'tabelle' && has(TAB, d.k)) return { v: 'tabelle', b: d.k };
      if (p[1] === 'paare' && d.pairs.length) return { v: 'paare', b: d.k };
      g = has(d.groups, p[1]) ? d.groups[p[1]] : null;
      if (!g) return { v: 'deck', b: d.k };
      if (!p[2]) return { v: 'group', b: d.k, g: g.k };
      if (p[2] === 'alle') return { v: 'run', b: d.k, g: g.k, s: 0, rest: p[3] === 'rest' };
      s = parseInt(p[2], 10);
      if (!(s >= 1 && s <= sets(g.cards).length)) return { v: 'group', b: d.k, g: g.k };
      return { v: 'run', b: d.k, g: g.k, s: s, rest: p[3] === 'rest' };
    }
    function url(b, g, s, rest) { return '#/' + [b, g, s === 0 ? 'alle' : s, rest ? 'rest' : ''].filter(function (x) { return x !== undefined && x !== ''; }).map(function (x) { return encodeURIComponent(x); }).join('/'); }
    /* 갈래의 이름: 레벨은 「A2」, 형용사는 그 말, 상황 · 장 · 주제는 한국어 이름 */
    function gname(b, g) { var x = D[b].groups[g]; return x ? x.ko : ''; }

    return { D: D, DECKS: DECKS.map(function (d) { return D[d.k]; }), ALL: ALL, same: same, related: related, sets: sets, parts: parts, gaps: gaps, blank: blank, right: right, options: options, find: find, say: say, parse: parse, url: url, gname: gname };
  }

  /* ───────── 학습 기록 ─────────
     store: { get(이름) → 객체 또는 null, set(이름, 객체) }. now: 지금 시각(시험할 때만 넣음) */
  function records(E, store, now) {
    var R = {};
    function T() { return dayOf(now ? now() : Date.now()); }
    function valid(r) { return r && typeof r === 'object' && isFinite(+r.b) && isFinite(+r.due) ? r : null; }
    function load() {
      E.DECKS.forEach(function (d) { R[d.k] = obj(store.get(d.key)); });
      move();
    }
    /* 옛 기록 옮기기. 옛 값은 지우지 않습니다 */
    function move() {
      var o, n = 0, t = T();
      /* Alltagsredemittel 의 「외웠어요」: 하루에 스무 장씩 복습에 나오게 날을 나눔 */
      o = obj(store.get('soda-chunking-known'));
      E.D.redemittel.cards.forEach(function (c) { if (o[c.id] === true && !has(R.redemittel, c.id)) { R.redemittel[c.id] = { b: 1, due: t + 1 + Math.floor(n / 20), m: 1 }; n++; } });
      if (n) store.set(E.D.redemittel.key, R.redemittel);
    }
    function rec(c) { return valid(R[c.b][c.id]); }
    function box(c) { var r = rec(c); return r ? Math.max(0, Math.min(GAP.length - 1, Math.round(+r.b))) : 0; }
    function known(c) { return box(c) >= 1; }
    function isDue(c, t) { var r = rec(c); return !!r && +r.due <= (t === undefined ? T() : t); }
    /* 답을 적음. 다른 탭이 그 사이 적은 것을 지우지 않게 저장된 값을 다시 읽어 고칩니다.
       맞으면 상자가 하나 올라가되 하루에 한 번만(같은 날 다시 맞혀도 그대로), 틀리면 0번 상자로 */
    function answer(c, ok) {
      var d = E.D[c.b], o = store.get(d.key), t = T(), r, b;
      o = R[c.b] = o ? obj(o) : R[c.b];
      r = valid(o[c.id]);
      b = r ? Math.max(0, Math.min(GAP.length - 1, Math.round(+r.b))) : 0;
      if (!ok) o[c.id] = { b: 0, due: t };
      else if (!(r && b >= 1 && !r.m && +r.due - GAP[b] === t)) { b = Math.min(b + 1, GAP.length - 1); o[c.id] = { b: b, due: t + GAP[b] }; }
      store.set(d.key, o);
      return box(c);
    }
    function stat(list) {
      var s = { n: list.length, known: 0, seen: 0, due: 0 }, t = T();
      list.forEach(function (c) { var r = rec(c); if (!r) return; s.seen++; if (+r.b >= 1) s.known++; if (+r.due <= t) s.due++; });
      return s;
    }
    /* 오늘까지 복습할 카드: 오래 밀린 것부터 */
    function due(b) {
      var t = T();
      return (b ? E.D[b].cards : E.ALL).filter(function (c) { return isDue(c, t); }).sort(function (x, y) { return rec(x).due - rec(y).due || (x.b === y.b ? x.n - y.n : 0); });
    }
    /* 다음에 복습할 날: { day, n } 또는 null */
    function next(b) {
      var t = T(), m = 0, n = 0;
      (b ? E.D[b].cards : E.ALL).forEach(function (c) { var r = rec(c), d = r ? +r.due : 0; if (!r || d <= t) return; if (!m || d < m) { m = d; n = 1; } else if (d === m) n++; });
      return m ? { day: m, n: n, inDays: m - t } : null;
    }
    /* 오늘 복습 한 번: 밀린 카드 RUN 장을 골라 묶음이 번갈아 나오게 섞음. skip { uid: 1 } 은 방금 답한 카드 */
    function run(b, skip, rnd) {
      var by = {}, ks = [], out = [], i = 0;
      shuffled(due(b).filter(function (c) { return !skip || !skip[c.uid]; }).slice(0, RUN), rnd).forEach(function (c) { if (!by[c.b]) { by[c.b] = []; ks.push(c.b); } by[c.b].push(c); });
      while (ks.length) { i = i % ks.length; out.push(by[ks[i]].pop()); if (!by[ks[i]].length) ks.splice(i, 1); else i++; }
      return out;
    }
    /* 묶음 하나의 기록 지우기 */
    function reset(b) {
      var d = E.D[b]; R[b] = {}; store.set(d.key, {});
      if (b === 'redemittel' && store.get('soda-chunking-known')) store.set('soda-chunking-known', {});
    }
    load();
    return { load: load, rec: rec, box: box, known: known, isDue: isDue, answer: answer, stat: stat, due: due, next: next, run: run, reset: reset, today: T };
  }

  var out = { init: init, records: records, DECKS: DECKS, MODES: MODES, GAP: GAP, GAPL: GAPL, LVN: LVN, SET: SET, SPLIT: SPLIT, RUN: RUN, TASTE: TASTE, MOVED: MOVED, esc: esc, fold: fold, norm: norm, shuffled: shuffled, dayOf: dayOf, voice: voice };
  if (typeof module === 'object' && module.exports) module.exports = out;
  else W.AusdE = out;
})(typeof window !== 'undefined' ? window : globalThis);
