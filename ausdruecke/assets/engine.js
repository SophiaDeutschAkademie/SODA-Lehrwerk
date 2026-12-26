/* SODA Ausdrücke(표현 카드) · 자료와 셈 — 화면이 없는 부분. 화면은 app.js, 자료는 ../data/*.js, 시험은 tools/lern-test/ausdruecke.test.js
   2026.12.26에 카드 앱 다섯 개(verben-mit-praepositionen · nomen-verb-verbindungen · redemittel · kuerze-wuerze · business-deutsch)를 하나로 합쳤습니다.

   묶음(이름은 주소에도 씀)   verben 동사와 전치사 · nomen 명사와 동사 · redemittel 회화 패턴과 반응 · msg 일상을 위한 MSG · business 비즈니스
   학습 기록(localStorage)     묶음마다 옛 앱이 쓰던 이름 그대로 { 카드 이름: { b: 상자 0–5, due: 다음 복습 날 } }. due 는 GAP[b] 를 더한 날
     verben      soda-vmp-leitner-v3          「레벨|표제」
     nomen       soda-nvv-leitner-v2          「레벨|표제」   (더 옛 기록 soda-nvv-known-v1 은 처음 열 때 옮김)
     redemittel  soda-redemittel-leitner-v1   카드의 마지막 칸 (옛 기록 soda-chunking-known { 이름: true } 은 열 때마다 빠진 것을 옮김. m:1 은 옮긴 표시)
     msg         soda-kuerze-leitner-v1       카드 번호
     business    soda-business-leitner-v1     카드 id
   카드 이름 · 저장 이름 · 형식을 바꾸면 회원 서버의 recLib(tools/members-worker/worker.js)와 assets/lern/core.js 의 cardsDue 도 함께 고칩니다. */
(function (W) {
  'use strict';
  var DAY = 86400000;
  var GAP = [0, 1, 3, 7, 14, 30];                         /* 상자마다 다음 복습까지 날 수 */
  var GAPL = ['오늘', '1일', '3일', '1주', '2주', '한 달'];
  var SET = 20, SPLIT = 30, REST = 5;                     /* SPLIT 장보다 많은 묶음은 SET 장씩 나누고, 끝에 REST 장보다 적게 남으면 앞 세트에 붙임 */
  var RUN = 30;                                           /* 오늘 복습에서 한 번에 내는 카드 수 */
  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  var LVN = { A1: '기초', A2: '초급', B1: '중급', B2: '중상급', C1: '상급', C2: '최상급' };
  var TASTE = [null, ['mild', '순한맛', 'A2·B1'], ['mittel', '중간맛', 'B1·B2'], ['scharf', '매운맛', 'B2·C1']];

  /* 묶음의 이름 · 저장 이름 · 보는 방법. by 는 레벨 말고 나누는 기준의 이름 */
  var DECKS = [
    { k: 'verben', ko: '동사와 전치사', de: 'Verben mit Präpositionen', key: 'soda-vmp-leitner-v3', modes: ['de', 'ko', 'gap', 'quiz', 'fill'], by: '전치사별', what: '전치사',
      lead: '같은 동사라도 전치사가 바뀌면 뜻이 달라져요. 동사와 전치사, 격을 한 덩어리로 외워요.' },
    { k: 'nomen', ko: '명사와 동사', de: 'Nomen-Verb-Verbindungen', key: 'soda-nvv-leitner-v2', modes: ['de', 'ko', 'gap', 'quiz', 'fill'], by: '동사별', what: '동사',
      lead: '명사마다 함께 쓰는 동사가 정해져 있어요. A1 · A2는 일상 표현이고, 기능동사 결합은 B1부터 늘어나요.' },
    { k: 'redemittel', ko: '회화 패턴과 반응', de: 'Alltagsredemittel', key: 'soda-redemittel-leitner-v1', modes: ['ko', 'de'], by: '상황별', what: '상황',
      lead: '한국어로 적힌 상황을 보고 독일어로 먼저 말해 본 뒤 뒤집어요. 같은 상황에 쓰는 표현이 함께 나와요.' },
    { k: 'msg', ko: '일상을 위한 MSG', de: 'In der Kürze liegt die Würze', key: 'soda-kuerze-leitner-v1', modes: ['de', 'ko', 'quiz'], by: '장별', what: '장', lv: '맛 단계별',
      lead: '대화에 바로 넣는 짧은 표현이에요. 상대의 말을 받아치는 표현과 내 문장에 끼워 넣는 표현으로 나눴어요.' },
    { k: 'business', ko: '비즈니스', de: 'Business-Deutsch', key: 'soda-business-leitner-v1', modes: ['de', 'ko', 'quiz'], by: '상황별', what: '상황',
      lead: '메일, 전화, 회의, 발표, 협상, 면접에서 쓰는 표현이에요. 격식체와 구어체를 카드에 표시했어요.' }
  ];
  var MODES = {
    de: ['독일어 → 한국어', '독일어를 보고 뜻을 떠올려요'],
    ko: ['한국어 → 독일어', '뜻을 보고 독일어로 말해 봐요'],
    gap: ['맞히기', '빈칸에 들어갈 말을 떠올려요'],
    quiz: ['고르기', '보기 네 개에서 골라요'],
    fill: ['쓰기', '예문의 빈칸에 직접 써요']
  };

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

    /* ── 동사와 전치사 ── */
    var V = A.verben;
    LEVELS.forEach(function (L) { group('verben', 0, L, L, { sub: LVN[L], lv: L }); });
    V.order.forEach(function (p) { group('verben', 1, p, p, { col: V.col[p], icon: V.icon[p], de: 1 }); });
    LEVELS.forEach(function (L) {
      (V.cards[L] || []).forEach(function (d) {
        var seg = d[0].split(' + '), w = seg[0].split(' '), prep = w.pop();
        put('verben', { id: L + '|' + d[0], lv: L, de: d[0], ko: d[1], ex: [['E', d[2], d[3]]], lead: w.join(' '), key: prep, tail: '', cas: seg[1] || '', wo: d[4] || '', col: V.col[prep], icon: V.icon[prep] }, [L, prep]);
      });
    });
    /* ── 명사와 동사 ── */
    var N = A.nomen, PREP = { vor: 1, auf: 1, an: 1, um: 1, 'über': 1, 'für': 1, zu: 1, mit: 1, bei: 1, nach: 1, von: 1, 'in': 1, gegen: 1, aus: 1, durch: 1, unter: 1, zwischen: 1, hinter: 1 };
    var PPS = /^(?:sich\s+)?(in|im|ins|an|am|ans|auf|aufs|aus|bei|beim|zu|zum|zur|unter|außer|um|ums|für|mit|von|vor|nach|durch|gegen|zwischen|hinter)\s/;
    function nounKey(lead) {   /* 표제의 마지막 명사. 아홉 글자가 넘고 -en 으로 끝나면 단수 꼴로(Schwierigkeiten → schwierigkeit) */
      var t = lead.split(' ').filter(function (w) { return /^[A-ZÄÖÜ]/.test(w); }), h = (t.length ? t[t.length - 1] : '').toLowerCase();
      if (h.length >= 9 && /en$/.test(h)) h = h.slice(0, -2);
      return N.noun1[h] || h;
    }
    var nc = [], count = {};
    LEVELS.forEach(function (L) {
      (N.cards[L] || []).forEach(function (d) {
        var seg = d[0].split(' + '), t = seg[0].split(' '), cas = seg[1] || '', prep = '', verb, lead;
        if (cas && PREP[t[t.length - 1]]) { prep = t[t.length - 1]; verb = t[t.length - 2]; lead = t.slice(0, -2).join(' '); }
        else { verb = t[t.length - 1]; lead = t.slice(0, -1).join(' '); }
        var fam = N.family[verb] || verb;
        count[fam] = (count[fam] || 0) + 1;
        nc.push({ id: L + '|' + d[0], lv: L, de: d[0], ko: d[1], ex: [['E', d[2], d[3]]], lead: lead, key: verb, tail: prep, cas: cas, fam: fam, nk: nounKey(lead), pp: PPS.test(d[0]), syn: d[4] || '', vh: d[5] || [], nh: d[6] || [] });
      });
    });
    var MAJOR = Object.keys(count).filter(function (f) { return count[f] >= 3 && N.col[f]; }).sort(function (a, b) { return count[b] - count[a] || (a < b ? -1 : 1); });
    LEVELS.forEach(function (L) { group('nomen', 0, L, L, { sub: LVN[L], lv: L }); });
    MAJOR.forEach(function (f) { group('nomen', 1, f, f, { col: N.col[f], icon: N.icon[f], de: 1 }); });
    group('nomen', 1, 'etc', '그 밖의 동사', { col: '#6b7280', icon: N.icon.etc });
    nc.forEach(function (c) { var f = MAJOR.indexOf(c.fam) >= 0 ? c.fam : 'etc', g = D.nomen.groups[f]; c.col = g.col; c.icon = g.icon; put('nomen', c, [c.lv, f]); });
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
    var M = A.msg, ord = M.chapters.map(function (c, i) { return i; }).sort(function (a, b) { return M.chapters[a][3] - M.chapters[b][3] || a - b; }), pos = [];
    [1, 2, 3].forEach(function (i) { group('msg', 0, TASTE[i][0], TASTE[i][1], { sub: TASTE[i][2].replace('·', ' · '), lv: TASTE[i][2] }); });
    ord.forEach(function (i, p) { var c = M.chapters[i]; pos[i] = p; group('msg', 1, c[0], dots(c[1]), { no: c[0], sub: c[2], part: c[3] === 1 ? 'Teil 1 · 받아치기' : 'Teil 2 · 끼워넣기' }); });
    M.cards.slice().sort(function (a, b) { return pos[a[1]] - pos[b[1]] || a[0] - b[0]; }).forEach(function (d) {
      put('msg', { id: String(d[0]), lv: TASTE[d[2]][2], taste: d[2], tag: d[3] || '', de: d[4], ko: d[5], ex: d[6], notes: d[7] || [] }, [TASTE[d[2]][0], M.chapters[d[1]][0]]);
    });
    D.msg.pairs = M.pairs;
    /* ── 비즈니스 ── */
    var B = A.business;
    ['A2', 'B1', 'B2', 'C1'].forEach(function (L) { group('business', 0, L, L, { sub: LVN[L], lv: L }); });
    B.chapters.forEach(function (c) { group('business', 1, c[0], dots(c[2]), { no: c[1], sub: c[3] }); });
    B.cards.forEach(function (d) {
      put('business', { id: d[0], lv: d[2], tag: d[3] === '격식' ? '격식체' : d[3] === '구어' ? '구어체' : '', de: d[4], ko: d[5], ex: d[6], notes: d[7] || [] }, [d[2], B.chapters[d[1]][0]]);
    });
    D.business.pairs = B.pairs;

    /* 카드가 없는 자리는 뺌(어느 전치사 · 레벨에 카드가 아직 없을 때) */
    DECKS.forEach(function (x) {
      var d = D[x.k];
      d.axes = d.axes.map(function (a) { return a.filter(function (k) { if (d.groups[k].cards.length) return true; delete d.groups[k]; return false; }); });
      d.lvs = d.axes[0].map(function (k) { return d.groups[k].lv; });
      d.groups.alle = { b: x.k, k: 'alle', ko: '전체', ax: -1, cards: d.cards };
    });

    /* ── 같은 표현 · 이웃한 표현 ── */
    function plain(s) {
      return fold(s).replace(/\s*\+\s*(akk|dat)\.?.*$/, '').replace(/\([^)]*\)/g, ' ').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    var byText = {};
    ALL.forEach(function (c) { (c.all || [c.de]).forEach(function (t) { var p = plain(t); if (p) { var l = byText[p] || (byText[p] = []); if (l.indexOf(c) < 0) l.push(c); } }); });
    /* 다른 묶음에 있는 같은 표현: [{ c 그 카드, t 이 카드의 표현 }] */
    function same(c) {
      var out = [];
      (c.all || [c.de]).forEach(function (t) { (byText[plain(t)] || []).forEach(function (o) { if (o.b !== c.b && !out.some(function (x) { return x.c === o; })) out.push({ c: o, t: t }); }); });
      return out;
    }
    /* 같은 동사의 다른 전치사 · 같은 명사의 다른 동사 */
    function related(c) {
      if (c.b === 'verben') return D.verben.cards.filter(function (o) { return o !== c && o.lead === c.lead; });
      if (c.b === 'nomen' && c.nk) return D.nomen.cards.filter(function (o) { return o !== c && o.nk === c.nk; });
      return [];
    }

    /* ── 세트 ── */
    function sets(list) {
      var a = [], n = list.length, i = 0, e;
      if (n <= SPLIT) return [{ no: 1, from: 1, to: n, cards: list }];
      while (i < n) { e = n - i - SET < REST ? n : i + SET; a.push({ no: a.length + 1, from: i + 1, to: e, cards: list.slice(i, e) }); i = e; }
      return a;
    }

    /* ── 예문의 빈칸과 강조 ── */
    var FORMS = { zu: ['zu', 'zum', 'zur'], von: ['von', 'vom'], an: ['an', 'am', 'ans'], 'in': ['in', 'im', 'ins'], bei: ['bei', 'beim'], auf: ['auf', 'aufs'] };
    function core(t) { return t.replace(/[.,!?:;"„“]/g, ''); }
    function tail(t) { var m = t.match(/[.,!?:;"„“]+$/); return m ? m[0] : ''; }
    /* 예문을 낱말로 나눔: [[글, 표시, 뒤의 문장부호]]. 표시 k 외울 말(전치사 · 동사) · n 명사 · '' 보통 */
    function tokens(c) {
      var out = [], hit = false, vs = (c.vh || []).slice(), ns = (c.nh || []).slice(), fs = c.b === 'verben' ? FORMS[c.key] || [c.key] : null;
      c.ex[0][1].split(/(\s+)/).forEach(function (t) {
        var w = core(t), f = '', i;
        if (w && fs) { if (!hit && fs.indexOf(w.toLowerCase()) >= 0) { f = 'k'; hit = true; } }
        else if (w && (i = vs.indexOf(w)) >= 0) { vs.splice(i, 1); f = 'k'; }
        else if (w && (i = ns.indexOf(w)) >= 0) { ns.splice(i, 1); f = 'n'; }
        out.push(f ? [t.slice(0, t.length - tail(t).length), f, tail(t)] : [t, '', '']);
      });
      return out;
    }
    /* 쓰기 문제: 빈칸은 첫 k 자리. 예문에 없으면 표제로 냄 */
    function blank(c) {
      var t = tokens(c), at = -1, i;
      for (i = 0; i < t.length; i++) if (t[i][1] === 'k') { at = i; break; }
      if (at < 0) return { pre: c.lead + ' ', post: c.tail ? ' ' + c.tail : '', word: c.key, ok: [c.key] };
      return { pre: t.slice(0, at).map(function (x) { return x[0] + x[2]; }).join(''), post: t[at][2] + t.slice(at + 1).map(function (x) { return x[0] + x[2]; }).join(''),
        word: t[at][0], ok: c.b === 'verben' ? (FORMS[c.key] || [c.key]) : [c.key, t[at][0]] };
    }
    function right(c, v) { var b = blank(c); v = norm(v); return !!v && b.ok.some(function (x) { return norm(x) === v; }); }

    /* ── 고르기 문제 ── 보기 [{ t 글, s 덧붙이는 말, ok, c 카드 }] */
    var TWO = { auf: 1, an: 1, 'in': 1, 'über': 1, vor: 1, unter: 1 };
    var CAS = { 'für': 'Akk.', um: 'Akk.', gegen: 'Akk.', durch: 'Akk.', mit: 'Dat.', nach: 'Dat.', bei: 'Dat.', von: 'Dat.', zu: 'Dat.', aus: 'Dat.', zwischen: 'Dat.', hinter: 'Dat.' };
    function alike(a, b) { return M.syn.some(function (g) { return g.indexOf(+a.id) >= 0 && g.indexOf(+b.id) >= 0; }); }
    function options(c, pool, rnd) {
      rnd = rnd || Math.random;
      var out, seen, list;
      if (c.b === 'verben') {
        out = [{ t: c.key, s: c.cas, ok: true }];
        /* 같은 동사가 다른 뜻으로 쓰는 전치사(sich freuen auf · über)는 하나 꼭 넣고, 뜻이 통하는 전치사(alt)는 뺌 */
        var ban = {}, al = V.alt[c.lead] || [], kin = related(c), near = shuffled(kin.filter(function (o) { return o.key !== c.key && al.indexOf(o.key) < 0; }), rnd)[0];
        ban[c.key] = 1; al.forEach(function (p) { ban[p] = 1; }); kin.forEach(function (o) { ban[o.key] = 1; });
        if (near) out.push({ t: near.key, s: near.cas, ok: false });
        if (TWO[c.key] && rnd() < .6) out.push({ t: c.key, s: c.cas === 'Akk.' ? 'Dat.' : 'Akk.', ok: false });
        list = shuffled(D.verben.axes[1].filter(function (p) { return !ban[p]; }), rnd);
        while (out.length < 4 && list.length) { var p = list.pop(); out.push({ t: p, s: CAS[p] || (rnd() < .5 ? 'Akk.' : 'Dat.'), ok: false }); }
        return shuffled(out, rnd);
      }
      if (c.b === 'nomen') {
        var no = {}; no[c.key] = 1; no[c.fam] = 1;
        related(c).forEach(function (o) { no[o.key] = 1; no[o.fam] = 1; });
        (N.alt[c.nk] || []).forEach(function (v) { no[v] = 1; });
        if (N.basic.indexOf(c.key) >= 0) list = N.basic.filter(function (v) { return !no[v]; });
        else { seen = {}; list = []; D.nomen.cards.forEach(function (o) { if (N.basic.indexOf(o.key) < 0 && !no[o.key] && !seen[o.key]) { seen[o.key] = 1; list.push(o.key); } }); }
        list = shuffled(list, rnd); out = [{ t: c.key, s: '', ok: true }];
        while (out.length < 4 && list.length) out.push({ t: list.pop(), s: '', ok: false });
        return shuffled(out, rnd);
      }
      if (c.b === 'redemittel') return null;
      /* 뜻 고르기: 지금 보는 카드 가운데 같은 장에서, 모자라면 그 장 전체, 그래도 모자라면 묶음 전체에서 */
      function cand(l) { seen = {}; seen[c.ko] = 1; return l.filter(function (o) { if (o.b !== c.b || o === c || seen[o.ko] || (c.b === 'msg' && alike(o, c)) || same2(o, c)) return false; seen[o.ko] = 1; return true; }); }
      var ch = c.g[1];
      list = cand((pool || []).filter(function (o) { return o.b === c.b && o.g[1] === ch; }));
      if (list.length < 3) list = cand(D[c.b].groups[ch].cards);
      if (list.length < 3) list = cand(D[c.b].cards);
      out = shuffled(list, rnd).slice(0, 3).map(function (o) { return { t: o.ko, s: '', ok: false, c: o }; });
      out.push({ t: c.ko, s: '', ok: true, c: c });
      return shuffled(out, rnd);
    }
    function same2(a, b) { return plain(a.de) === plain(b.de); }

    /* ── 찾기 ── 표현이 꼭 맞음 > 그 말로 시작 > 표현 안 > 뜻 > 예문 · 노트 */
    function hay(c) {
      if (!c._h) c._h = { d: fold((c.all || [c.de]).join(' / ')), p: (c.all || [c.de]).map(plain), k: fold(c.ko), x: fold(c.ex.map(function (l) { return l[1] + ' ' + l[2]; }).join(' ') + ' ' + (c.notes || []).map(function (n) { return n[1]; }).join(' ') + ' ' + (c.syn || '') + ' ' + (c.wo || '')) };
      return c._h;
    }
    function find(q) {
      var f = fold(q), p = plain(q), out = [];
      if (!f) return out;
      var wb = new RegExp('(^|[^a-z가-힣])' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      ALL.forEach(function (c) {
        var h = hay(c), s = 0;
        if (p && h.p.indexOf(p) >= 0) s = 100;
        else if (h.k === f) s = 95;
        else if (h.d.indexOf(f) === 0) s = 80;
        else if (wb.test(h.d)) s = 70;
        else if (h.d.indexOf(f) >= 0) s = 55;
        else if (h.k.indexOf(f) >= 0) s = 50;
        else if (h.x.indexOf(f) >= 0) s = 20;
        if (s) out.push({ c: c, s: s });
      });
      return out.sort(function (a, b) { return b.s - a.s || a.c.de.length - b.c.de.length; });
    }

    /* ── 소리 낼 글 ── 한국어 표시(+ 3격)와 격, 빗금, 줄임표는 빼고 LG 는 풀어 읽음 */
    function say(t) {
      return String(t).replace(/([.,;:!?])\s*\n+/g, '$1 ').replace(/\n+/g, '. ').replace(/\s*\([^)]*[가-힣][^)]*\)/g, '').replace(/\s*\+\s*(?:Akk|Dat)\.?/g, '').replace(/\s*\+\s*(?:\d\s*)?[가-힣]+/g, '')
        .replace(/\bLG\b/g, 'Liebe Grüße').replace(/([!?])\s*\/\s*/g, '$1 ').replace(/\s*\/\s*/g, ', ').replace(/\s*…\s*([,?.!])/g, '$1').replace(/\s*…$/, '').replace(/\s*…\s*/g, ' ')
        .replace(/^[\s…,.]+/, '').replace(/\s+([,.!?:])/g, '$1').replace(/\s+/g, ' ').trim();
    }

    /* ── 주소 ──
       ''  표지 · liste 목록 · heute(/묶음) 오늘 복습 · <묶음> · <묶음>/<갈래> · <묶음>/<갈래>/<세트 번호 | alle>(/rest) 풀기 · <묶음>/tabelle 요약표 · <묶음>/paare 헷갈리는 짝 · q=<말> 찾기 */
    function parse(h) {
      h = String(h || '').replace(/^#/, '');
      var m = /^\/?q=(.*)$/.exec(h), p, d, g, s;
      function dec(x) { try { return decodeURIComponent(x); } catch (e) { return x; } }
      if (m) return { v: 'suche', q: dec(m[1].replace(/\+/g, ' ')) };
      p = h.replace(/^\/+|\/+$/g, '').split('/').map(dec);
      if (!p[0]) return { v: 'cover' };
      if (p[0] === 'heute') return { v: 'heute', b: D[p[1]] ? p[1] : '' };
      d = D[p[0]];
      if (!d) return { v: 'liste' };
      if (!p[1]) return { v: 'deck', b: d.k };
      if (p[1] === 'tabelle' && (d.k === 'verben' || d.k === 'nomen')) return { v: 'tabelle', b: d.k };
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
    /* 갈래의 이름: 레벨은 「A2」, 전치사 · 동사는 그 말, 상황 · 장은 한국어 이름 */
    function gname(b, g) { var x = D[b].groups[g]; return x ? x.ko : ''; }

    return { D: D, DECKS: DECKS.map(function (d) { return D[d.k]; }), ALL: ALL, MAJOR: MAJOR, V: V, N: N, same: same, related: related, sets: sets, tokens: tokens, blank: blank, right: right, options: options, find: find, say: say, parse: parse, url: url, gname: gname };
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
      var o, n = 0, t = T(), L;
      if (store.get('soda-nvv-leitner-v2') === null) {
        o = store.get('soda-nvv-known-v1');
        if (o) {
          for (L in o) if (has(o, L)) [].concat(o[L] || []).forEach(function (p) { R.nomen[L + '|' + p] = { b: 1, due: t + 1, m: 1 }; n++; });
          if (n) store.set('soda-nvv-leitner-v2', R.nomen);
        }
      }
      /* Alltagsredemittel 의 「외웠어요」: 하루에 스무 장씩 복습에 나오게 날을 나눔 */
      o = obj(store.get('soda-chunking-known')); n = 0;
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

  var out = { init: init, records: records, DECKS: DECKS, MODES: MODES, GAP: GAP, GAPL: GAPL, LVN: LVN, SET: SET, SPLIT: SPLIT, RUN: RUN, TASTE: TASTE, esc: esc, fold: fold, norm: norm, shuffled: shuffled, dayOf: dayOf };
  if (typeof module === 'object' && module.exports) module.exports = out;
  else W.AusdE = out;
})(typeof window !== 'undefined' ? window : globalThis);
