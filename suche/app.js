/* SODA SUCHE · 검색 — Sophia Deutsch Akademie
   낱말이나 문법 용어를 넣으면 Lehrwerk 의 자료를 한 번에 찾습니다.
     단어            Vokalab(모든 레벨 · 분야별 단어)
     표현            전치사 · 전철(전철 동사) · Vokalab 의 결합 표현(동사와 전치사 · 명사와 동사) · 표현 카드(회화 · MSG · 비즈니스) · 뉘앙스
     문법            Syntalab 과 · 변화 훈련 · 오류 클리닉 유형 · Lesetraining 문법 설명
     문장            Lesetraining 본문 · Hörtraining 대본
     학습법          Lernmethoden 글
   색인은 data/ 에 있고 저장소의 tools/lern_build.py suche 가 만듭니다(직접 고치지 않음). 자료를 고친 뒤 그 도구를 다시 실행하면 검색 결과가 따라옵니다.
   받는 순서: 화면을 열면 w.json · k.json → 첫 검색 뒤 s-lese.json · s-hoer.json → 결과에 나온 단어의 레벨만 wx-<레벨>.json(예문).
   주소: #q=낱말 (목차의 검색 칸이 이 주소로 보냅니다. ?q= 가 아니라 # 을 쓰는 까닭: 방문 통계에 검색어마다 다른 주소가 쌓이지 않게)
   별 단추는 「내 단어」(../meine-woerter/)에 담습니다(공통 모듈 ../assets/lern/core.js 의 SodaLern.mw). */
(function () {
  'use strict';
  var L = window.SodaLern, U = window.SodaLernUI;
  if (!L || !U) return;
  var MW = L.mw, ICON = U.ICON, esc = L.esc;
  var app = document.getElementById('app');
  var VER = encodeURIComponent(window.SUCHE_V || '1');
  var SHOW = 6, MORE = 40;            /* 묶음마다 처음 보여 주는 수 · 「더 보기」를 누른 뒤 */
  var D = { w: null, k: null, lese: null, hoer: null, wx: {} };
  var P = {};                          /* 받는 중인 것 */
  var state = { q: '', open: {}, err: '', res: null, seq: 0 };
  var TEST = /[?&]sutest=1(&|$)/.test(location.search);

  window.SODA_SYNC_BUSY = function () { return L.busy(); };
  window.SODA_SYNC_RELOAD = function () { paintStars(); return true; };

  /* ───────── 글자 맞추기 ───────── */
  /* 비교용: 소문자, ä→a ö→o ü→u ß→ss (자판에 움라우트가 없어도 찾게) */
  function fold(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss')
      .replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
  }
  function isKo(s) { return /[\u3131-\u318E\uAC00-\uD7A3]/.test(s); }
  function lower(s) { return String(s == null ? '' : s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim(); }
  /* 복수 표시 ⸚ : 줄기의 마지막 a · o · u · au 를 움라우트로(Haus, ⸚er → Häuser) */
  function umlaut(s) {
    var i = s.toLowerCase().lastIndexOf('au');
    if (i >= 0 && !/[aou]/i.test(s.slice(i + 2))) return s.slice(0, i) + (s.charAt(i) === 'A' ? 'Äu' : 'äu') + s.slice(i + 2);
    for (i = s.length - 1; i >= 0; i--) {
      var c = s.charAt(i), k = 'aouAOU'.indexOf(c);
      if (k >= 0) return s.slice(0, i) + 'äöüÄÖÜ'.charAt(k) + s.slice(i + 1);
    }
    return s;
  }
  /* 표제어에서 찾을 말: 관사 · 복수 꼬리 · 격 표시를 뺀 것과 그 첫 낱말, 명사는 복수형도(das Haus, ⸚er → haus · häuser).
     raw 가 참이면 움라우트를 그대로 둔 소문자, 아니면 fold() 한 것. 두 목록은 같은 순서 */
  function lemmaKeys(de, raw) {
    var out = [], nz = raw ? lower : fold;
    String(de).split(' / ').forEach(function (part) {
      var noun = /^(der|die|das)\s/i.test(part), pl = noun ? /,\s*(?:([-⸚])([a-zäöü]{0,4})(?![a-zäöü])|([A-ZÄÖÜ][^\s,\/(]+))/.exec(part) : null;
      var s = part.replace(/\|/g, '').replace(/\([^)]*\)/g, ' ').replace(/,.*$/, ' ').replace(/\s\+\s.*$/, ' ').replace(/[….!?⸚]/g, ' ').replace(/\s+/g, ' ').trim();
      s = s.replace(/^(der|die|das|sich)\s+/i, '').trim();
      if (!s) return;
      out.push(nz(s));
      var first = s.split(' ')[0];
      if (first !== s && first.length > 2) out.push(nz(first));
      if (pl && s.indexOf(' ') < 0) {
        var p = pl[3] ? pl[3] : (pl[1] === '⸚' ? umlaut(s) : s) + (pl[2] || '');
        if (p && nz(p) !== nz(s)) out.push(nz(p));
      }
    });
    return out;
  }
  /* 뜻에서 찾을 말: 쉼표 · 가운뎃점으로 나눈 조각(앞의 「~에」 같은 말과 괄호는 뺌) */
  function koKeys(ko) {
    return String(ko || '').replace(/\([^)]*\)/g, ' ').split(/[,;·\/]/).map(function (t) {
      return t.replace(/^\s*[~…]\S*\s+/, '').replace(/[~…]/g, '').replace(/\s+/g, ' ').trim();
    }).filter(Boolean);
  }
  /* 원문에서 찾은 곳을 표시하는 정규식: a 는 ä 도, ss 는 ß 도 */
  function rxOf(q) {
    var src = String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')
      .replace(/ss/gi, '(?:ss|ß)').replace(/ae/gi, '(?:ae|ä)').replace(/oe/gi, '(?:oe|ö)').replace(/ue/gi, '(?:ue|ü)')
      .replace(/a(?![e)])/gi, '[aä]').replace(/o(?![e)])/gi, '[oö]').replace(/u(?![e)])/gi, '[uü]');
    try { return new RegExp(src, 'i'); } catch (e) { return null; }
  }
  function mark(text, rx) {
    text = String(text == null ? '' : text);
    if (!rx) return esc(text);
    var m = rx.exec(text);
    if (!m || !m[0]) return esc(text);
    return esc(text.slice(0, m.index)) + '<mark>' + esc(m[0]) + '</mark>' + esc(text.slice(m.index + m[0].length));
  }

  /* ───────── 자료 받기 ───────── */
  function get(name) {
    if (!P[name]) P[name] = U.fetchJSON('data/' + name + '.json?v=' + VER).catch(function (e) { delete P[name]; throw e; });
    return P[name];
  }
  function prepW(raw) {
    var out = [];
    raw.L.forEach(function (lv, li) {
      lv.w.forEach(function (r, i) {
        out.push({ de: r[0], ko: r[1], pos: raw.pos[r[2]] || '', alt: r[3] || '', lv: li, i: i,
          f: fold(r[0].replace(/\|/g, '')), keys: lemmaKeys(r[0]), rk: lemmaKeys(r[0], true), kk: koKeys(r[1] + (r[3] ? ';' + r[3] : '')), fa: r[3] ? fold(r[3]) : '' });
      });
    });
    return { levels: raw.L.map(function (x) { return { id: x.id, label: x.label }; }), list: out };
  }
  /* 문법 · 표현 색인을 한 가지 모양으로: { g 묶음, src 자료 이름, de, ko, lv, url, ex, exko, more, keys, kk, f, kw, save } */
  function prepK(raw) {
    var out = [];
    out.vf = raw.vf || {};                /* 변화형 → 원형 */
    function add(o) {
      o.f = fold(o.de.replace(/\|/g, '') + (o.fx ? ' ' + o.fx : ''));   /* 분리 표시(an|fangen mit)는 떼고 견줌 */
      if (!o.keys) { o.keys = lemmaKeys(o.de); o.rk = lemmaKeys(o.de, true); }
      o.kk = koKeys(o.kt || o.ko);         /* 이름에서 찾을 말 */
      o.k2 = o.kx ? koKeys(o.kx) : [];     /* 설명 · 소제목에서 찾을 말(낮은 점수) */
      out.push(o);
    }
    (raw.sx || []).forEach(function (r) {
      var kw = {};
      String(r[4] || '').split(' ').forEach(function (x) { var p = x.split(':'); if (p[0]) kw[fold(p[0])] = +p[1] || 0; });
      add({ g: 'gr', src: 'Syntalab', de: r[2], ko: 'Lektion ' + r[0] + ' · ' + r[1], kt: r[1], lv: '', url: 'grammatik/#/L' + r[0], more: r[3], kx: r[3].replace(/ \| /g, ';'), fx: r[3], kw: kw,
        keys: lemmaKeys(r[2]).concat(fold(r[2]).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; })), rank: 3 });
    });
    (raw.ft || []).forEach(function (r) { add({ g: 'gr', src: '변화 훈련', de: r[2], ko: r[1], lv: r[4], url: 'formentrainer/#/d/' + r[0], more: r[3], kx: r[3], rank: 2 }); });
    (raw.fk || []).forEach(function (r) { add({ g: 'gr', src: '오류 클리닉', de: r[2], ko: r[1] + ' 실수 고치기', kt: r[1], lv: '', url: 'fehlerklinik/#/t/' + r[0], more: r[3], kx: r[3], rank: 1 }); });
    (raw.sw || []).forEach(function (r) { add({ g: 'gr', src: '문장 강화', de: r[2], ko: r[1], lv: r[4], url: 'satzwerkstatt/#/s/' + r[0], more: r[3], kx: r[3], ex: r[5], rank: 2 }); });
    (raw.lg || []).forEach(function (r) { add({ g: 'gr', src: 'Lesetraining 문법', de: r[0], ko: r[1], lv: r[2], url: 'lesetraining/#/' + r[3] + '/grammatik', sx: r[4], rank: 0 }); });
    (raw.pp || []).forEach(function (r) { add({ g: 'ex', src: '전치사', de: r[0], ko: r[1], lv: r[3], url: 'praepositionen/#inhalt', ex: r[4], exko: r[5], tag: r[2], keys: [fold(r[0])], rank: 3 }); });
    (raw.px || []).forEach(function (r) { add({ g: 'ex', src: '전철', de: r[1], ko: r[2], lv: r[3], url: 'praefixe/#p/' + r[0], keys: [fold(r[0])], rank: 3 }); });
    (raw.pv || []).forEach(function (r) { add({ g: 'ex', src: '전철 동사', de: r[0], ko: r[1], lv: '', url: 'praefixe/#' + r[2], tag: r[3], save: 1, rank: 1 }); });
    /* Vokalab 의 결합 표현(2026.12.29에 표현 카드에서 옮김). 단어가 아니라 표현 묶음에 보임 */
    (raw.vp || []).forEach(function (r) { add({ g: 'ex', src: '동사와 전치사', de: r[0], ko: r[1], lv: r[4], url: 'vokalab/#verben', ex: r[2], exko: r[3], save: 1, rank: 2 }); });
    (raw.nv || []).forEach(function (r) { add({ g: 'ex', src: '명사와 동사', de: r[0], ko: r[1], lv: r[4], url: 'vokalab/#nomen', ex: r[2], exko: r[3], save: 1, rank: 2 }); });
    /* 표현 카드(ausdruecke/)의 여덟 묶음. 누르면 그 앱의 찾기에 이 표현을 넣어 엶(#q=) */
    function ka(de) { return 'ausdruecke/#q=' + encodeURIComponent(de); }
    (raw.an || []).forEach(function (r) { add({ g: 'ex', src: '형용사와 명사', de: r[0], ko: r[1], lv: r[4], url: ka(r[0]), ex: r[2], exko: r[3], save: 1, rank: 2 }); });
    (raw.mu || []).forEach(function (r) { add({ g: 'ex', src: '말끝으로 찾는 독일어', de: r[0], ko: r[1], kt: r[1].replace(/[.!?]/g, ''), kx: r[6], lv: r[4], url: ka(r[0]), ex: r[2], exko: r[3], more: '틀: ' + r[5], save: 1, keys: [], rank: 2 }); });   /* 한국어 말끝(할 뻔했다)으로도 찾게 */
    (raw.ge || []).forEach(function (r) { add({ g: 'ex', src: '2격으로 굳은 말', de: r[0], ko: r[1], lv: r[4], url: ka(r[0]), ex: r[2], exko: r[3], more: '1격: ' + r[5], save: 1, keys: lemmaKeys(r[0]).slice(0, 1), rank: 2 }); });
    (raw.mi || []).forEach(function (r) { add({ g: 'ex', src: 'mir로 말하는 표현', de: r[0], ko: r[1], kt: r[1].replace(/[.!?]/g, ''), lv: r[4], url: ka(r[0]), ex: r[2], exko: r[3], more: '틀: ' + r[5], save: 1, keys: lemmaKeys(r[0]).slice(0, 1).concat(r[6] ? [fold(r[6])] : []), rank: 2 }); });   /* 동사의 기본형(einfallen)으로도 찾게 */
    (raw.rw || []).forEach(function (r) { add({ g: 'ex', src: '관용구', de: r[0], ko: r[1], lv: r[4], url: ka(r[0]), ex: r[2], exko: r[3], more: '직역: ' + r[5], tag: r[6], save: 1, rank: 2 }); });
    (raw.rm || []).forEach(function (r) { add({ g: 'ex', src: '회화 패턴과 반응', de: r[1], ko: r[0], lv: r[4], url: ka(r[1].split(' / ')[0]), ex: r[2], exko: r[3], tag: r[5], save: 1, keys: [], rank: 1 }); });
    (raw.kw || []).forEach(function (r) { add({ g: 'ex', src: '일상을 위한 MSG', de: r[0], ko: r[1], lv: r[2], url: ka(r[0]), ex: r[4], exko: r[5], tag: r[3], save: 1, rank: 1 }); });
    (raw.bd || []).forEach(function (r) { add({ g: 'ex', src: '비즈니스 표현', de: r[0], ko: r[1], lv: r[2], url: ka(r[0]), ex: r[4], exko: r[5], tag: r[3], save: 1, keys: [], rank: 1 }); });
    (raw.nu || []).forEach(function (r) { add({ g: 'ex', src: '뉘앙스 훈련', de: r[0], ko: r[1], lv: '', url: 'nuancentraining/#/' + r[2], more: r[4], tag: r[3] + ' 세트', save: 1, rank: 1 }); });
    (raw.lm || []).forEach(function (r) { add({ g: 'lm', src: 'Lernmethoden', de: '', ko: r[1], lv: '', url: 'lernmethoden/#a/' + r[0], more: r[2], kx: r[2] + ';' + r[3].replace(/ \| /g, ';'), keys: [], rank: 0 }); });
    function wk(de) { return lemmaKeys(de).concat(fold(de).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; })); }
    L.APPS.forEach(function (a) {
      if (a[0] === 'suche') return;
      add({ g: 'app', src: '', de: a[2], ko: a[3], lv: '', url: a[1], keys: wk(a[2]), rank: 0 });
    });
    /* Vokalab 의 결합 표현과 표현 카드의 묶음: 이름으로도 찾게 */
    [['verben', 'Verben mit Präpositionen', '동사와 전치사', '전치사 결합;동사 전치사'], ['nomen', 'Nomen-Verb-Verbindungen', '명사와 동사', '연어;명사 동사;기능동사']].forEach(function (b) {
      add({ g: 'app', src: '', de: b[1], ko: 'Vokalab · ' + b[2], kt: b[2], kx: '결합 표현;' + b[3], lv: '', url: 'vokalab/#' + b[0], keys: wk(b[1]), rank: 0 });
    });
    [['redewendung', 'Redewendungen', '관용구', '숙어;속담;관용 표현;쌍둥이 표현'], ['adjektiv', 'Adjektiv-Nomen-Verbindungen', '형용사와 명사', '연어;형용사 명사;콜로케이션'],
      ['muster', 'Satzmuster', '말끝으로 찾는 독일어', '한국어 말끝;말끝;어미;문장 틀;문형;할 뻔했다;하는 김에'],
      ['mir', 'Mir ist kalt', 'mir로 말하는 표현', 'mir;mich;3격;여격;3격 동사;4격'],
      ['genitiv', 'Genitiv', '2격으로 굳은 말', '2격;소유격;2격 표현;2격 동사;2격 전치사'],
      ['redemittel', 'Alltagsredemittel', '회화 패턴과 반응', '회화;반응;말하기 표현'], ['msg', 'In der Kürze liegt die Würze', '일상을 위한 MSG', 'MSG;짧은 표현;일상 표현'],
      ['business', 'Business-Deutsch', '비즈니스', '비즈니스 독일어;회사;이메일']].forEach(function (b) {
      add({ g: 'app', src: '', de: b[1], ko: '표현 카드 · ' + b[2], kt: b[2], kx: '표현 카드;' + b[3], lv: '', url: 'ausdruecke/#/' + b[0], keys: wk(b[1]), rank: 0 });
    });
    /* 발음 훈련의 소리: 「움라우트」 · 「억양」 · 「ch 발음」처럼 찾게. 찾을 말은 aussprachetraining/data/laute.js 의 k */
    (raw.au || []).forEach(function (r) {
      var de = [], ko = [];
      r[3].split(';').forEach(function (x) { (isKo(x) ? ko : de).push(x); });
      add({ g: 'app', src: '', de: r[2], ko: '발음 훈련 · ' + r[1], kt: r[1], kx: ko.join(';'), lv: '', url: 'aussprachetraining/#/' + r[0], keys: de.map(fold), rank: 0 });
      out[out.length - 1].f = '';           /* 독일어는 찾을 말로만(「er」 · 「das」를 찾을 때 나오지 않게) */
    });
    /* 발음 훈련의 레벨별 글과 레벨 */
    (raw.at || []).forEach(function (r) {
      var lv = r[0].slice(0, 2).toUpperCase(), one = r[0].length > 2;
      add({ g: 'app', src: '', de: r[2], ko: '발음 훈련 · ' + (one ? r[1] : lv + ' 문단 읽기'), kt: one ? r[1] : lv + ' 문단 읽기', kx: '문단 읽기;낭독;소리 내어 읽기', lv: lv, url: 'aussprachetraining/#/' + r[0], keys: one ? wk(r[2]) : [], rank: 0 });
      if (!one) out[out.length - 1].f = '';
    });
    add({ g: 'app', src: '', de: 'PDF', ko: 'PDF 교재', lv: '', url: 'pdf/', more: '', kx: '인쇄;프린트;내려받기;다운로드;문법책;단어장 PDF', keys: ['pdf', 'drucken'], rank: 0 });
    return out;
  }
  function loadMain() {
    return Promise.all([
      D.w ? D.w : get('w').then(function (r) { D.w = prepW(r); return D.w; }),
      D.k ? D.k : get('k').then(function (r) { D.k = prepK(r); return D.k; })
    ]);
  }
  function loadSent() {
    return Promise.all([
      D.lese ? D.lese : get('s-lese').then(function (r) { D.lese = r; return r; }),
      D.hoer ? D.hoer : get('s-hoer').then(function (r) { D.hoer = r; return r; })
    ]);
  }
  function loadWx(li) {
    var id = D.w.levels[li].id;
    if (D.wx[id]) return Promise.resolve(D.wx[id]);
    return get('wx-' + id).then(function (r) { D.wx[id] = r; return r; });
  }

  /* ───────── 찾기 ───────── */
  /* 독일어: 표제어가 꼭 맞음 100 · 표제어가 그 말로 시작 80↓ · 낱말 경계에서 시작 60 · 안에 들어 있음 45 · 다른 말(동의어)에 있음 35 */
  function scoreDe(o, fq, wb, fk, rq) {   /* fk: 앞의 관사 · sich 를 뗀 것(표제어와 맞출 때) · rq: 움라우트를 그대로 둔 것 */
    var i, k, best = 0;
    for (i = 0; i < o.keys.length; i++) {
      k = o.keys[i];
      /* 꼭 맞음: 움라우트까지 같으면 100, 접어서 같으면 96(Nöte → die Not 이 die Note 보다 앞) */
      if (k === fk) best = Math.max(best, 96 - (i ? 2 : 0) + (!o.rk || o.rk[i] === rq ? 4 : 0));
      else if (k.lastIndexOf(fk, 0) === 0) best = Math.max(best, 80 - Math.min(18, k.length - fk.length));
    }
    if (best) return best;
    var at = o.f.indexOf(fq);
    if (at >= 0) return wb.test(o.f) ? 60 : 45;
    if (o.fa && o.fa.indexOf(fq) >= 0) return 35;
    if (o.kw && o.kw[fq] >= 3) return 40 + Math.min(25, o.kw[fq]);
    return 0;
  }
  /* 한국어: 뜻 조각이 꼭 맞음 100 · 그 말로 시작 82 · 그 말로 끝남 74 · 안에 들어 있음 55 */
  function scoreKo(o, q) {
    var i, t, best = 0;
    for (i = 0; i < o.kk.length; i++) {
      t = o.kk[i];
      if (t === q) return 100 - Math.min(6, i);
      if (t.lastIndexOf(q, 0) === 0) best = Math.max(best, 82 - Math.min(12, t.length - q.length));
      else if (t.length > q.length && t.indexOf(q, t.length - q.length) >= 0) best = Math.max(best, 74);
      else if (t.indexOf(q) >= 0) best = Math.max(best, 55);
    }
    if (best >= 74 || !o.k2) return best;
    for (i = 0; i < o.k2.length; i++) {
      t = o.k2[i];
      if (t === q) return Math.max(best, 72);
      if (t.lastIndexOf(q, 0) === 0) best = Math.max(best, 62);
      else if (t.indexOf(q) >= 0) best = Math.max(best, 50);
    }
    return best;
  }
  /* 굴절형으로 넣었을 때(gehst, gemacht, Häuser): 꼬리를 떼어 표제어의 앞부분과 맞춰 봄 */
  function stems(fq) {
    var out = [], base = [fq];
    if (/^ge[a-z]{4,}/.test(fq)) base.push(fq.slice(2));
    base.forEach(function (b) {
      ['est', 'ern', 'ten', 'tet', 'st', 'en', 'em', 'er', 'es', 'te', 'et', 't', 'e', 'n', 's'].forEach(function (end) {
        if (b.length - end.length >= 3 && b.slice(-end.length) === end) { var s = b.slice(0, -end.length); if (out.indexOf(s) < 0) out.push(s); }
      });
    });
    return out;
  }
  function search(q) {
    var ko = isKo(q), fq = fold(q).replace(/ \+ (akk|dat)\.?$/, function (m, c) { return ' + ' + c.charAt(0); }),   /* 예전 카드의 격 표시(+ Akk.)로 찾아도 지금 표제어(+ A)와 맞게 */
      fk = fq.replace(/^(der|die|das|sich)\s+(?=\S)/, ''), rq = lower(q).replace(/^(der|die|das|sich)\s+(?=\S)/, '');
    var res = { q: q, ko: ko, w: [], ex: [], gr: [], lm: [], app: [], s: null, stem: false, form: '', rx: ko ? null : rxOf(fq) };
    var wb = ko ? null : new RegExp('(^|[^a-z])' + fq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    function sc(o) { return ko ? scoreKo(o, q) : scoreDe(o, fq, wb, fk, rq); }
    if (D.w) {
      var had = {}, top = 0;
      D.w.list.forEach(function (o) { var s = sc(o); if (s) { res.w.push({ o: o, s: s }); had[o.lv + ':' + o.i] = 1; if (s > top) top = s; } });
      /* 변화형으로 넣었을 때(ging, gegessen): 원형의 단어를 함께 */
      var inf = !ko && D.k && D.k.vf[fk];
      if (inf) {
        var fi = fold(inf);
        D.w.list.forEach(function (o) { if (!had[o.lv + ':' + o.i] && o.keys.indexOf(fi) >= 0) { res.w.push({ o: o, s: 92 }); had[o.lv + ':' + o.i] = 1; res.form = inf; top = Math.max(top, 92); } });
      }
      /* 꼭 맞는 표제어가 없으면 꼬리를 떼어 다시(gehst → gehen, Häuser → Haus) */
      if (top < 80 && !ko && fk.length >= 4) {
        var st = stems(fk), was = res.w.length;
        D.w.list.forEach(function (o) {
          if (had[o.lv + ':' + o.i]) return;
          for (var j = 0; j < st.length; j++) for (var i = 0; i < o.keys.length; i++) {
            var k = o.keys[i], s = st[j];
            if (k.lastIndexOf(s, 0) !== 0 || k.length - s.length > 3) continue;
            res.w.push({ o: o, s: (k === s || k === s + 'en' || k === s + 'n' || k === s + 'e' ? 34 : 26) - j });
            return;
          }
        });
        res.stem = !was && res.w.length > 0;
      }
      res.w.sort(function (a, b) { return b.s - a.s || a.o.lv - b.o.lv || a.o.de.length - b.o.de.length || a.o.i - b.o.i; });
      /* 같은 표제어가 여러 레벨에 있으면 앞의 것 하나만 */
      var seen = {};
      res.w = res.w.filter(function (x) { var k = x.o.f + '|' + x.o.ko; if (seen[k]) return false; seen[k] = 1; return true; });
    }
    if (D.k) {
      D.k.forEach(function (o) { var s = sc(o); if (s) res[o.g].push({ o: o, s: s }); });
      ['ex', 'gr', 'lm', 'app'].forEach(function (g) {
        res[g].sort(function (a, b) { return b.s - a.s || b.o.rank - a.o.rank || a.o.de.length - b.o.de.length; });
      });
    }
    if (D.lese && D.hoer) res.s = sentences(q, ko, fq);
    return res;
  }
  /* 문단을 문장으로 나눔. 「3. Mai」 · 「z. B.」 · 「ca.」 뒤에서는 나누지 않음 */
  var ABBR = /^(z|b|u|a|d|h|s|v|usw|ca|nr|dr|bzw|evtl|ggf|inkl|str|tel|mo|di|mi|do|fr|sa|so|st|mio|mrd|vgl|bspw|etc|prof|hr|jh|sog|max|min|zzgl|geb|abs)$/i;
  function splitSent(text) {
    var out = [], start = 0, re = /[.!?…]+["“”»«')\]]*\s+/g, m;
    while ((m = re.exec(text))) {
      var end = m.index + m[0].length, last = (/(\S+)$/.exec(text.slice(start, m.index)) || ['', ''])[1], next = text.charAt(end);
      if (text.charAt(m.index) === '.' && m[0].charAt(1) !== '.' && (/^\d+$/.test(last) || ABBR.test(last))) continue;
      if (next && /[a-zäöüß]/.test(next)) continue;
      out.push(text.slice(start, end).trim());
      start = end;
    }
    if (start < text.length) out.push(text.slice(start).trim());
    return out;
  }
  /* 문단에서 그 말이 든 문장 하나를 골라 냄 */
  function cut(de, rx) {
    var parts = splitSent(de);
    if (parts.length < 2 || !rx) return de;
    for (var i = 0; i < parts.length; i++) if (rx.test(parts[i])) return parts[i];
    return de;
  }
  function sentences(q, ko, fq) {
    var out = [], rxw = ko ? null : rxOf(fq), rxb = null, rxe = null, my = L.LEVELS.indexOf(L.level());
    if (!ko) {
      try { rxb = new RegExp('(^|[^A-Za-zÄÖÜäöüß])' + rxw.source, 'i'); rxe = new RegExp('(^|[^A-Za-zÄÖÜäöüß])' + rxw.source + '(?![A-Za-zÄÖÜäöüß])', 'i'); } catch (e) { rxb = rxe = rxw; }
    }
    [[D.lese, 'Lesetraining'], [D.hoer, 'Hörtraining']].forEach(function (pair) {
      var S = pair[0];
      S.p.forEach(function (r) {
        var hit = ko ? (r[0].length <= 320 && r[1].indexOf(q) >= 0) : rxb.test(r[0]);
        if (!hit) return;
        var src = S.src[r[2]], de = ko ? r[0] : cut(r[0], rxw), whole = de === r[0];
        out.push({ de: de, ko: whole || ko ? r[1] : '', koAll: r[1], whole: whole, src: src[0], url: src[1], lv: src[2], n: de.length,
          x: ko || rxe.test(de) ? 0 : 1,       /* 낱말 전체가 맞은 문장을 앞에 */
          d: my < 0 ? L.LEVELS.indexOf(src[2]) : Math.abs(L.LEVELS.indexOf(src[2]) - my) });
      });
    });
    out.sort(function (a, b) { return a.x - b.x || a.d - b.d || a.n - b.n; });
    return out;
  }

  /* ───────── 화면 ───────── */
  var GROUPS = [['app', '자료', 'Lehrwerk'], ['w', '단어', 'Vokalab'], ['ex', '표현', '전치사 · 전철 · 결합 표현 · 표현 카드'], ['gr', '문법', 'Syntalab · 연습'], ['s', '문장', '독해 · 듣기'], ['lm', '학습법', 'Lernmethoden']];
  var TIPS = ['weil', 'sich freuen', 'Termin', '약속', '수동태', 'Konjunktiv II', 'ab-'];

  function shell() {
    document.title = '검색 | SODA Lehrwerk';
    app.innerHTML = '<main id="main" class="page view" tabindex="-1">' + U.top('SODA SUCHE', L.base + '#inhalt') + U.nav('suche') +
      '<div class="sec-h"><span class="kicker">SUCHE</span><h1>검색</h1>' +
      '<p>독일어 낱말이나 한국어 뜻, 문법 용어를 넣으면 단어 · 표현 · 문법 · 문장을 한 번에 찾아요.</p></div>' +
      '<form class="su-box" id="su-form" role="search" autocomplete="off"><label class="vh" for="su-q">찾을 말</label>' + ICON.find +
      '<input id="su-q" type="search" inputmode="search" enterkeyhint="search" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="예: weil · 약속 · 수동태" maxlength="60">' +
      '<button type="button" class="su-x" id="su-x" aria-label="지우기" hidden>' + ICON.no + '</button></form>' +
      '<div id="su-res" aria-live="polite"></div></main>';
    var inp = document.getElementById('su-q');
    inp.value = state.q;
    var t = 0;
    inp.addEventListener('input', function () {
      clearTimeout(t);
      t = setTimeout(function () { setQuery(inp.value, true); }, 140);
    });
    document.getElementById('su-form').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(t); setQuery(inp.value, true); inp.blur(); });
    document.getElementById('su-x').addEventListener('click', function () { inp.value = ''; setQuery('', true); inp.focus(); });
    if (!state.q && window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) inp.focus();
  }
  function valid(q) { return isKo(q) ? q.length >= 1 : fold(q).replace(/[^a-z0-9]/g, '').length >= 2; }
  function setQuery(q, fromInput) {
    q = String(q || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (q === state.q && state.res) return;
    state.q = q; state.open = {};
    var x = document.getElementById('su-x'); if (x) x.hidden = !q;
    if (fromInput) { try { history.replaceState(null, '', q ? '#q=' + encodeURIComponent(q) : location.pathname + location.search); } catch (e) {} }
    run();
  }
  function run() {
    var q = state.q, seq = ++state.seq, box = document.getElementById('su-res');
    if (!box) return;
    if (!q || !valid(q)) { state.res = null; box.innerHTML = emptyHTML(q); return; }
    if (!D.w || !D.k) box.innerHTML = '<p class="su-wait">찾는 중…</p>';
    loadMain().then(function () {
      if (seq !== state.seq) return;
      state.err = '';
      state.res = search(q);
      paint();
      if (!state.res.s) loadSent().then(function () { if (seq !== state.seq) return; state.res.s = sentences(q, state.res.ko, fold(q)); paint(); }).catch(function () { if (seq === state.seq) { state.res.s = []; state.res.sErr = true; paint(); } });
    }).catch(function () {
      if (seq !== state.seq) return;
      state.res = null;
      box.innerHTML = '<div class="card su-err"><p>검색 자료를 받지 못했어요. 인터넷 연결을 확인한 뒤 다시 해 보세요.</p><div class="actions"><button type="button" class="btn sec sm" data-act="retry">' + ICON.redo + '다시 받기</button></div></div>';
    });
  }
  function emptyHTML(q) {
    return (q ? '<p class="su-wait">' + (isKo(q) ? '' : '독일어는 두 글자부터 찾아요.') + '</p>' : '') +
      '<div class="su-tips"><span>이렇게 찾아보세요</span>' + TIPS.map(function (t) { return '<button type="button" class="tg-b" data-tip="' + esc(t) + '"' + (isKo(t) ? '' : ' lang="de"') + '>' + esc(t) + '</button>'; }).join('') + '</div>' +
      '<p class="foot-note">움라우트가 없는 자판에서는 a · o · u · ss 로 넣어도 ä · ö · ü · ß 를 함께 찾아요. 한국어는 단어의 뜻에서 찾아요.</p>';
  }
  function lvChip(lv) { return lv ? '<span class="chip g">' + esc(lv) + '</span>' : ''; }
  function starBtn(key, de) {
    return '<button type="button" class="su-star" data-act="star" data-k="' + key + '" aria-pressed="false" title="내 단어에 담기" aria-label="내 단어에 담기: ' + esc(de) + '">' + ICON.star + '</button>';
  }
  function wordRow(x, n, R) {
    var o = x.o, lv = D.w.levels[o.lv], wx = D.wx[lv.id], e = wx && wx[o.i];
    return '<li class="su-row" data-k="w' + n + '"><div class="su-main"><p class="su-de" lang="de">' + mark(o.de, R.rx) + '</p>' +
      '<p class="su-ko">' + (R.ko ? markKo(o.ko, R.q) : esc(o.ko)) + '</p>' +
      '<div class="su-exb" data-wx="' + o.lv + ':' + o.i + '">' + (e && e[0] ? exHTML(e[0], e[1], R) : '') + '</div>' +
      '<p class="su-meta"><span class="chip">' + esc(lv.label) + '</span>' + (o.pos ? '<span class="chip g">' + esc(o.pos) + '</span>' : '') +
      '<a class="su-src" href="' + L.href('vokalab/') + '">Vokalab' + ICON.right + '</a></p></div>' + starBtn('w' + n, o.de) + '</li>';
  }
  function markKo(text, q) {
    text = String(text || '');
    var i = text.indexOf(q);
    return i < 0 ? esc(text) : esc(text.slice(0, i)) + '<mark>' + esc(q) + '</mark>' + esc(text.slice(i + q.length));
  }
  function exHTML(de, ko, R) {
    return '<p class="su-ex" lang="de">' + mark(de, R.rx) + '</p>' + (ko ? '<p class="su-exko">' + (R.ko ? markKo(ko, R.q) : esc(ko)) + '</p>' : '');
  }
  function kRow(x, n, g, R) {
    var o = x.o, title = o.de || o.ko, sub = o.de ? o.ko : '';
    var more = o.more ? '<p class="su-more">' + (R.ko ? markKo(clip(o.more, R.q, R.ko), R.q) : mark(clip(o.more, R.rx, false), R.rx)) + '</p>' : '';
    return '<li class="su-row" data-k="' + g + n + '"><div class="su-main">' +
      '<p class="' + (o.de ? 'su-de' : 'su-ti') + '"' + (o.de ? ' lang="de"' : '') + '>' + (o.de ? mark(title, R.rx) : (R.ko ? markKo(title, R.q) : esc(title))) + '</p>' +
      (sub ? '<p class="su-ko">' + (R.ko ? markKo(sub, R.q) : esc(sub)) + '</p>' : '') + more +
      (o.ex ? '<div class="su-exb">' + exHTML(o.ex, o.exko, R) + '</div>' : '') +
      '<p class="su-meta">' + lvChip(o.lv) + (o.tag ? '<span class="chip g">' + esc(o.tag) + '</span>' : '') +
      '<a class="su-src" href="' + esc(L.href(o.url)) + '">' + esc(o.src || '열기') + ICON.right + '</a>' +
      (o.sx ? '<a class="su-src" href="' + L.href('grammatik/#/L' + o.sx) + '">Syntalab L' + esc(o.sx) + ICON.right + '</a>' : '') + '</p></div>' +
      (o.save ? starBtn(g + n, o.de) : '') + '</li>';
  }
  /* 긴 소제목 줄에서 찾은 말 둘레만 */
  function clip(text, key, ko) {
    text = String(text || '');
    if (text.length <= 120) return text;
    var parts = text.split(' | '), i;
    for (i = 0; i < parts.length; i++) if (ko ? parts[i].indexOf(key) >= 0 : (key && key.test(parts[i]))) return parts[i];
    return parts.slice(0, 3).join(' · ');
  }
  function sRow(x, R) {
    return '<li class="su-row"><div class="su-main"><p class="su-ex is-main" lang="de">' + mark(x.de, R.rx) + '</p>' +
      (x.ko ? '<p class="su-exko">' + (R.ko ? markKo(x.ko, R.q) : esc(x.ko)) + '</p>'
        : (x.koAll ? '<details class="su-tr"><summary>문단 해석</summary><p class="su-exko">' + esc(x.koAll) + '</p></details>' : '')) +
      '<p class="su-meta">' + lvChip(x.lv) + '<a class="su-src" href="' + esc(L.href(x.url)) + '">' + esc(x.src) + ICON.right + '</a></p></div></li>';
  }
  function paint() {
    var R = state.res, box = document.getElementById('su-res');
    if (!R || !box) return;
    var total = R.app.length + R.w.length + R.ex.length + R.gr.length + R.lm.length + (R.s ? R.s.length : 0);
    var counts = GROUPS.map(function (g) {
      var n = g[0] === 's' ? (R.s ? R.s.length : -1) : R[g[0]].length;
      return n ? '<a href="#g-' + g[0] + '" class="su-cnt" data-jump="' + g[0] + '">' + g[1] + ' <b>' + (n < 0 ? '…' : n) + '</b></a>' : '';
    }).join('');
    var html = '';
    GROUPS.forEach(function (g) {
      var id = g[0], list = id === 's' ? R.s : R[id];
      if (id === 's' && !R.s) { html += '<section class="su-g" id="g-s"><h2 class="h2">문장<small>' + g[2] + '</small></h2><p class="su-wait">문장을 찾는 중…</p></section>'; return; }
      if (!list.length) return;
      var lim = state.open[id] ? MORE : SHOW, shown = list.slice(0, lim);
      html += '<section class="su-g" id="g-' + id + '"><h2 class="h2">' + g[1] + '<small>' + g[2] + ' · ' + list.length + '개</small></h2>' +
        (id === 'w' && R.form ? '<p class="note su-note"><span lang="de">' + esc(R.q) + '</span>' + ' → <b lang="de">' + esc(R.form) + '</b>의 변화형이에요.</p>' : '') +
        (id === 'w' && R.stem ? '<p class="note su-note">꼭 맞는 단어가 없어 비슷한 표제어를 찾았어요.</p>' : '') +
        '<ul class="su-list">' + shown.map(function (x, n) { return id === 'w' ? wordRow(x, n, R) : id === 's' ? sRow(x, R) : kRow(x, n, id, R); }).join('') + '</ul>' +
        (list.length > shown.length ? '<button type="button" class="su-moreb" data-act="more" data-g="' + id + '">더 보기 · ' + (Math.min(list.length, MORE) - shown.length) + '개 더</button>'
          : (list.length > MORE && state.open[id] ? '<p class="note su-note">가장 가까운 ' + MORE + '개만 보여요. 말을 더 길게 넣으면 줄어들어요.</p>' : '')) + '</section>';
    });
    box.innerHTML = total || !R.s ? '<nav class="su-cnts" aria-label="결과 묶음">' + counts + '</nav>' + html +
      (R.sErr ? '<p class="note su-note">문장 자료는 받지 못했어요.</p>' : '')
      : '<div class="card su-none"><p><b lang="' + (R.ko ? 'ko' : 'de') + '">' + esc(R.q) + '</b> 에 맞는 것을 찾지 못했어요.</p>' +
        '<p class="note">철자를 확인하거나, 동사는 원형(gehen), 명사는 단수(Haus)로 넣어 보세요.</p></div>' + emptyHTML('');
    paintStars();
    fillExamples();
  }
  function rowObj(key) {
    var R = state.res, m = /^(w|ex|gr|lm|app)(\d+)$/.exec(key || '');
    if (!R || !m) return null;
    var x = R[m[1]][+m[2]];
    return x ? { g: m[1], o: x.o } : null;
  }
  function paintStars() {
    var set = {};
    try { var w = MW.load().w; Object.keys(w).forEach(function (id) { set[MW.norm(w[id].de)] = 1; }); } catch (e) {}
    app.querySelectorAll('.su-star').forEach(function (b) {
      var r = rowObj(b.getAttribute('data-k'));
      if (r) b.setAttribute('aria-pressed', String(!!set[MW.norm(saveDe(r.o))]));
    });
  }
  function saveDe(o) { return String(o.de || ''); }
  /* 화면에 나온 Vokalab 단어의 예문: 그 레벨의 예문 파일을 받아 채움 */
  function fillExamples() {
    var R = state.res, need = {};
    if (!R) return;
    app.querySelectorAll('.su-exb[data-wx]').forEach(function (el) { if (!el.firstChild) need[el.getAttribute('data-wx').split(':')[0]] = 1; });
    Object.keys(need).forEach(function (li) {
      loadWx(+li).then(function (wx) {
        if (state.res !== R) return;
        app.querySelectorAll('.su-exb[data-wx^="' + li + ':"]').forEach(function (el) {
          if (el.firstChild) return;
          var e = wx[+el.getAttribute('data-wx').split(':')[1]];
          if (e && e[0]) el.innerHTML = exHTML(e[0], e[1], R);
        });
      }).catch(function () {});
    });
  }
  function toggleStar(b) {
    var r = rowObj(b.getAttribute('data-k'));
    if (!r) return;
    var o = r.o, de = saveDe(o);
    if (b.getAttribute('aria-pressed') === 'true') { MW.removeDe(de); paintStars(); U.toast('내 단어에서 뺐어요.'); return; }
    function add(ex, exko) {
      var lv = r.g === 'w' ? D.w.levels[o.lv] : null;
      MW.add({ de: de, ko: o.ko, ex: ex || '', exko: exko || '', src: 'suche',
        ref: r.g === 'w' ? 'Vokalab ' + lv.label : o.src + (o.lv ? ' ' + o.lv : ''), url: r.g === 'w' ? 'vokalab/' : o.url });
      paintStars();
      U.toast('내 단어에 담았어요. 내일 「오늘 복습」에 나와요.');
    }
    if (r.g !== 'w') { add(o.ex, o.exko); return; }
    b.disabled = true;
    loadWx(o.lv).then(function (wx) { var e = wx[o.i] || []; add(e[0], e[1]); }).catch(function () { add('', ''); }).then(function () { b.disabled = false; });
  }

  app.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-tip]'))) { var inp = document.getElementById('su-q'); inp.value = b.getAttribute('data-tip'); setQuery(inp.value, true); window.scrollTo(0, 0); return; }
    if ((b = t.closest('[data-act="star"]'))) { toggleStar(b); return; }
    if ((b = t.closest('[data-act="more"]'))) { state.open[b.getAttribute('data-g')] = true; var y = window.scrollY; paint(); window.scrollTo(0, y); return; }
    if ((b = t.closest('[data-act="retry"]'))) { run(); return; }
    if ((b = t.closest('[data-jump]'))) {
      e.preventDefault();
      var el = document.getElementById('g-' + b.getAttribute('data-jump'));
      if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  });
  function fromHash() {
    var m = /^#q=(.*)$/.exec(location.hash || ''), q = '';
    if (m) { try { q = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { q = m[1]; } }
    return q.replace(/\s+/g, ' ').trim().slice(0, 60);
  }
  window.addEventListener('hashchange', function () {
    var q = fromHash();
    if (q === state.q) return;
    var inp = document.getElementById('su-q'); if (inp) inp.value = q;
    setQuery(q, false);
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paintStars(); });

  state.q = fromHash();
  shell();
  var x0 = document.getElementById('su-x'); if (x0) x0.hidden = !state.q;
  run();
  /* 검색어가 없어도 색인을 미리 받아 둠(첫 검색이 바로 나오게) */
  if (!state.q) loadMain().catch(function () {});
  if (TEST) window.__su = { D: D, state: state, search: search, fold: fold, lemmaKeys: lemmaKeys, koKeys: koKeys, stems: stems, splitSent: splitSent, rxOf: rxOf };
})();
