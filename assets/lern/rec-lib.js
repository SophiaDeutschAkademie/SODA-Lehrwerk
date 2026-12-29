/* SODA Lehrwerk · 학습 기록 읽기 — tools/lern_build.py rec 가 tools/members-worker/worker.js 의
   APP_LIST · APP_SKIP · recLib() 를 그대로 옮겨 적은 파일입니다. 직접 고치지 마세요.
   다른 점 하나: 날짜를 한국 시각이 아니라 이 기기의 시각으로 나눕니다(KST 줄). */
(function (W) {
  'use strict';
  var APP_LIST = [
    ['syntalab', 'Syntalab', '문법 교재', /^sda-lehrwerk-grammatik-v1$/],
    ['uebungen', 'Grammatikübungen', '문법 연습', /^sda-lehrwerk-grammatik-ueb-v1$/],
    ['kinder', 'SODA Kinder', '어린이 독일어', /^soda-kinder-v1$/],
    ['jugend', 'SODA Jugendliche', '청소년 독일어', /^soda-jugend-v1$/],
    ['basis', 'SODA Basis', '성인 독일어', /^soda-basis-v1$/],
    ['studium', 'SODA Studium', '대학생 독일어', /^soda-studium-v1$/],
    ['beruf', 'SODA Beruf', '직장인 독일어', /^soda-beruf-v1$/],
    ['lese', 'Lesetraining', '독해 훈련', /^soda-lese-(done|log|sent)$/],
    ['hoer', 'Hörtraining', '듣기 훈련', /^(listening-loop-history-soda-hoertraining(-lv|-merged|-sent)?$|soda-hoertraining-web-)/],
    ['schreib', 'Schreibtraining', '쓰기 훈련', /^soda-schreib-(draft:|ueb$|sent$)/],
    ['diktat', 'Diktattraining', '받아쓰기 훈련', /^soda-diktat-v1$/],
    ['aussprache', 'Aussprachetraining', '발음 훈련', /^soda-aussprache-v1$/],
    ['nuance', 'Nuancentraining', '뉘앙스 훈련', /^soda-nuance:/],
    ['formen', 'Formentrainer', '변화 훈련', /^soda-formen:/],
    ['fehler', 'Fehlerklinik', '오류 클리닉', /^soda-fehler:/],
    ['satz', 'Satzwerkstatt', '문장 강화', /^soda-satz:/],
    ['vokalab', 'Vokalab', '독일어 단어장', /^voka-/],
    ['woerter', 'Meine Wörter', '내 단어', /^soda-woerter:v1$/],
    ['wdh', 'Wiederholung', '오늘 복습', /^soda-wdh:v1$/],
    ['ausdruecke', 'Ausdrücke', '표현 카드', /^soda-(vmp-leitner|nvv-(leitner|known)|adjektiv-leitner|redemittel-leitner|chunking-known$|kuerze-leitner|muster-leitner|mir-leitner|genitiv-leitner|redewendung-leitner|business-leitner)/],
    ['goethe', 'Goethe-Zertifikat', 'Modelltest', /^sodaGZ[A-Z0-9]+\.v\d+\.mt\d/],
    ['telc', 'telc Deutsch', 'Modelltest', /^sodaTelc[A-Za-z0-9]+\.v\d+\.mt\d/],
    ['testdaf', 'TestDaF', 'Modelltest', /^sodaTestDaF\.v\d+\.mt\d/],
    ['sprechen', 'SODA Sprechen', '말하기 실전 연습', /^soda-sprechen:/],
    ['kurs', 'SODA A2–C1 과정', '수강생 챕터', /_answers|_ab_v\d|^soda-xl\||^sda-explikation:/],
    ['gkurs', 'SODA GRAMMATIK KURS', '수강생 과정', /^(uebung-lektion-|soda-gk-quiz:|soda-ueb-|soda-zus-|soda-merkheft-|soda-grammatik-progress)/],
    ['zdz', 'Zwischen den Zeilen', '독해 텍스트', /^zdz-ans:/],
    ['einstufung', 'Einstufungstest', '레벨 테스트', /^soda-einstufungstest/]
  ];
  var APP_SKIP = /(^|[-_.:])name$|\.v\d+\.font$|^(zdz-level|soda-lese-scale|soda-formen:set|soda-fehler:set|soda-satz:set|soda-ausdruecke:set|soda-aussprache:set|soda-erin:v1|soda-ans:sent|soda-lern:set|voka-heute)$|^soda-act:|^soda-kurs-w:/;
  function appOf(k) {
    if (typeof k !== 'string' || !k || APP_SKIP.test(k)) return '';
    for (var i = 0; i < APP_LIST.length; i++) if (APP_LIST[i][3].test(k)) return APP_LIST[i][0];
    return 'other';
  }
  var lib = (function recLib() {
  'use strict';
  var DAY = 86400000, KST = -new Date().getTimezoneOffset() * 60000, MAX_MIN = 180, SLOT_MIN = 5; /* SLOT_MIN: 서버의 5분 칸(SLOT_MS) */
  /* Syntalab Lektion 이름과 연습 문항 수: grammatik/index.html의 sx-meta·sx-c1·sx-wx(이름), sx-ux·sx-wx·sx-c1(문항 수) */
  var LT = { '01': '명사의 성과 관사', '02': '명사의 복수', '03': '격과 관사 변화', '04': '인칭대명사', '05': '현재형 동사변화와 명령형', '06': '어순과 의문문', '07': '수와 시간', '08': '소유관사', '09': '부정 — kein과 nicht', '10': '화법조동사', '11': '분리동사와 비분리동사', '12': '현재완료', '13': '과거형', '14': '전치사 1 — 4격 지배와 3격 지배', '15': '전치사 2 — 3·4격 지배와 장소 표현', '16': '2격과 n-변화 명사', '17': '재귀동사', '18': '동사의 목적어 — 3격 동사·전치사 동사·비인칭 es', '19': '등위접속사와 접속부사', '20': '종속절', '21': '화법 불변화사', '22': 'dieser·welcher와 부정대명사', '23': '형용사 어미 1 — 약변화', '24': '형용사 어미 2 — 혼합변화·강변화', '25': '비교급과 최상급', '26': '과거완료와 미래', '27': '시간의 종속절', '28': 'zu 부정형', '29': '관계문', '30': '접속법 II', '31': '수동태', '32': '분사', '33': '접속법 I과 간접화법', '34': '형용사·명사와 전치사', '35': '단어 만들기', '36': '화법조동사의 추측 용법', '37': '고급 연결어와 2격 전치사', '38': '명사체 1 — 부사절을 전치사구로', '39': '명사체 2 — dass 문장을 명사구로', '40': '기능동사 구문', '41': '분사 구문 심화 — zu + 현재분사와 분사구문', '42': '수동의 확장과 대체 표현', '43': '화법조동사 바꿔 쓰기', '44': '양보와 조건의 고급 구문', '45': '어순 심화 — 가운데 자리와 뒷자리', '46': '2격의 격식 표현과 동격', W1: '통합 복습 1', W2: '통합 복습 2', W3: '통합 복습 3', W4: '통합 복습 4', W5: '통합 복습 5' };
  var UQ = { '01': 38, '02': 36, '03': 36, '04': 36, '05': 36, '06': 36, '07': 36, '08': 36, '09': 36, '10': 36, '11': 36, '12': 36, '13': 36, '14': 36, '15': 36, '16': 36, '17': 36, '18': 38, '19': 37, '20': 38, '21': 37, '22': 36, '23': 36, '24': 36, '25': 36, '26': 37, '27': 37, '28': 36, '29': 36, '30': 36, '31': 36, '32': 36, '33': 36, '34': 36, '35': 37, '36': 36, '37': 36, '38': 36, '39': 36, '40': 36, '41': 36, '42': 36, '43': 36, '44': 36, '45': 36, '46': 36, W1: 16, W2: 16, W3: 16, W4: 16, W5: 27 };
  /* Vokalab 레벨: vokalab/data/words.js의 levels(prefix → label). 시험용은 voka-ex-레벨 id- */
  var VL = { 'voka-all-': 'A1·A2', 'voka-b1n-': 'B1', 'voka-b2n-': 'B2', 'voka-c1n-': 'C1', 'voka-biz-': 'Business', 'voka-pfl-': 'Pflege', 'voka-mus-': 'Musik', 'voka-phi-': 'Philosophie', 'voka-kun-': 'Kunst', 'voka-tec-': 'Technik', 'voka-med-': 'Medizin', 'voka-ges-': 'Geschichte',
    'voka-vpa-': '동사와 전치사 A1·A2', 'voka-vpb1-': '동사와 전치사 B1', 'voka-vpb2-': '동사와 전치사 B2', 'voka-vpc-': '동사와 전치사 C1·C2', 'voka-nva-': '명사와 동사 A1·A2', 'voka-nvb1-': '명사와 동사 B1', 'voka-nvb2-': '명사와 동사 B2', 'voka-nvc-': '명사와 동사 C1·C2' };
  var VX = { a12: 'A1·A2', b1: 'B1', b2: 'B2', c1: 'C1' };
  /* 표현 카드(ausdruecke/)의 묶음 이름과 전체 카드 수(저장 키의 가운데 이름 → [이름, 수]), 상자별 다음 복습까지 날 수(engine.js의 GAP).
     WAS 는 2026.12.29에 Vokalab으로 옮긴 두 묶음: 표현 카드에서 공부한 기록이 남아 있을 때만 보임(옮긴 뒤의 기록은 Vokalab의 voka-vp… · voka-nv… 레벨에) */
  var CARDS = { redemittel: ['회화 패턴과 반응', 279], kuerze: ['일상을 위한 MSG', 400], muster: ['말끝으로 찾는 독일어', 410], mir: ['mir로 말하는 표현', 416], genitiv: ['2격으로 굳은 말', 304], redewendung: ['관용구', 556], adjektiv: ['형용사와 명사', 525], business: ['비즈니스', 270] };
  var WAS = { vmp: ['동사와 전치사', 324], nvv: ['명사와 동사', 587] };
  var GAP = [0, 1, 3, 7, 14, 30];
  /* 2026.12.26에 표현 카드 하나로 합친 카드 앱 다섯 개의 예전 이름(날짜별 학습 시각에 남아 있음) */
  var OLD = { vmp: 'ausdruecke', nvv: 'ausdruecke', redemittel: 'ausdruecke', kuerze: 'ausdruecke', business: 'ausdruecke' };
  var NL = { a: 'A1·A2', b1: 'B1', b2: 'B2', c1: 'C1', rev: '복습' };   /* Nuancentraining 단계 */
  /* Aussprachetraining 소리 이름(aussprachetraining/data/laute.js 의 id 와 t) */
  var AU = { laenge: '긴 모음과 짧은 모음', ue: 'ü', oe: 'ö', e: '긴 e와 짧은 e', ei: 'ei · ie · eu · au', ich: 'ich의 ch', ach: 'ach의 ch', r: '모음 앞의 r', er: '-er와 모음 뒤의 r', l: 'l과 r', w: 'f · v · w와 b', pf: 'p · pf · f', s: 's · ß · z', sch: 'sch · sp · st', h: 'h와 소리 없는 h', ptk: 'p · t · k와 b · d · g', ng: 'ng와 nk', aus: '낱말 끝의 b · d · g와 -ig', cluster: '이어지는 자음', en: '약한 -e와 -en', akzent: '단어의 강세', bindung: '끊어 읽기', melodie: '문장의 멜로디' };
  /* Aussprachetraining 레벨별 글의 제목(aussprachetraining/data/texte.js, 번호 차례) */
  var AT = { a1: ['자기소개', '나의 하루', '시장에서', '우리 가족', '주말', '나의 집'], a2: ['이사', '호수로 간 소풍', '병원에 간 날', '생일 파티', '늦은 기차', '새 일자리'], b1: ['식탁 위의 휴대폰', '소리 내어 읽기', '동물 보호소의 하루', '적은 돈으로 여행하기', '건강한 습관', '쓰레기 분리하기'], b2: ['재택근무', '중고 옷', '잠이 하는 일', '자동차 없는 도심', '실수에서 배우기', '인터넷 뉴스'], c1: ['너무 많은 선택', '고요함', '예의라는 것', '사진과 기억', '인공지능과 일', '의심의 가치'] };
  function auName(id) { var p = /^([abc][12])-(\d+)$/.exec(String(id || '')), t = p && AT[p[1]][p[2] - 1]; return t ? p[1].toUpperCase() + ' ' + t : AU[id] || String(id || ''); }
  /* Formentrainer 연습 이름(formentrainer/assets/engine.js의 DRILLS)과 푸는 방식 */
  var FM = { art: '정관사', ein: '부정관사와 kein', poss: '소유관사', pron: '인칭대명사', refl: '재귀대명사', rel: '관계대명사',
    adjw: '형용사 어미(정관사 뒤)', adjm: '형용사 어미(ein·kein·mein 뒤)', adjs: '형용사 어미(관사 없이)', adjx: '형용사 어미(섞어서)',
    praes: '현재형', modal: '화법조동사', imp: '명령형', perf: '현재완료', praet: '과거형', k2: '접속법 II', pass: '수동태',
    part: '분사를 형용사로', pattr: '확장된 분사 수식어', k1: '접속법 I', vermut: '추측과 전언의 화법조동사', passx: '수동의 확장과 대체',
    gpr: '2격 전치사', appos: '동격', nom: '명사체',
    dies: 'dieser·jeder·welcher', indef: '명사 없이: einer·meiner', dawo: 'darauf·worauf', plural: '복수형', praep: '전치사와 관사', wechsel: '3·4격 전치사',
    ngen: '2격과 n-변화 명사', adjp: '형용사·명사 + 전치사', nomb: '명사 만들기', genx: '2격의 격식 표현', ord: '서수와 날짜', komp: '비교급과 최상급',
    adjk: '비교급·최상급의 어미', adjn: '명사처럼 쓰는 형용사', psatz: '분사구문', trenn: '분리동사', plusq: '과거완료', fut: '미래형',
    k2v: '접속법 II 과거', zuinf: 'zu 부정형', modp: '화법조동사의 완료', modx: '화법조동사 바꿔 쓰기' };
  var FMM = { p: '20문항', t: '60초 도전', w: '약한 칸' };
  /* Fehlerklinik 유형 이름(fehlerklinik/tools/build.py의 TYPES)과 푸는 방식 */
  var FK = { wo: '어순', ar: '관사와 명사', ka: '격', pr: '전치사', vf: '동사 변화', te: '시제', aj: '형용사', kn: '문장 잇기', wa: '낱말 고르기', rs: '철자', po: '대명사', vk: '동사 구문' };
  var FKM = { p: '진료', w: '틀린 문장 다시' };
  /* Satzwerkstatt 문형 이름(satzwerkstatt/tools/build.py의 PATS, 화면 제목 tp) */
  var SW = { sein: '주어 + sein + 명사 · 형용사', akk: '주어 + 동사 + 4격', dat: '주어 + 동사 + 3격', datakk: '주어 + 동사 + 3격 + 4격', ort: '장소 (어디에) · 방향 (어디로)', es: 'es 문형', refl: '주어 + 동사 + sich', infv: '동사 + 원형',
    prap: '주어 + 동사 + 전치사 목적어', akkadj: '4격 + 설명하는 말', lassen: 'lassen + 원형', als: '주어 + 동사 + als + 명사', brauchen: 'brauchen + nicht · nur + zu + 원형', scheinen: 'scheinen + zu + 원형', inv: '첫 자리 바꾸기',
    frage: '묻는 문장', imp: '시키는 문장', klammer: '문장 괄호', mitte: '가운데 자리', nicht: '부정어 nicht', vergl: '비교하는 말의 자리', nsverb: '종속절 끝의 동사', angabe: '언제 · 어떻게 · 어디서 넣기', partikel: '작은 말 넣기', nomen: '명사 늘리기',
    objsatz: '문장을 목적어로', zuinf: 'zu + 원형', rel: '관계문', appos: '동격', part: '명사 앞 긴 수식어', gerundiv: '명사 앞 긴 수식어 2', null: '그대로 잇기', adv: '연결어가 첫 자리', sub: '종속절 잇기 1', sub2: '종속절 잇기 2', sub3: '종속절 잇기 3',
    vorn: '종속절을 앞에', umzu: 'zu + 원형으로 잇기', kurz: '문장을 전치사구로 줄이기', kurz2: '종속절을 명사구로', bitte: '공손한 부탁', esist: 'Es ist + 형용사, … zu + 원형', sodass: 'so + 형용사, dass …', zuum: 'zu + 형용사, um … zu + 원형',
    je: 'je + 비교급, desto + 비교급', paar: '짝 연결어', einer: 'einerseits …, andererseits …', dadass: 'da(r)- + dass · zu', wenn2: '가정의 틀', wunsch: '소망을 말하는 틀', v1: '동사로 시작하는 조건문', alsob: 'als ob + 가정의 형태',
    passiv: 'werden … 과거분사', lassen2: 'sich lassen · sein + zu + 원형', wer: 'Wer …, (der) …', soauch: 'so + 형용사 … auch', was: '강조하는 틀', gern: '좋아하는 일', adjadv: '형용사로 동사 꾸미기', satzadv: '생각을 부사 하나로',
    infnom: '동사를 명사로', adjnom: '형용사를 명사로', partadv: '분사로 동작 덧붙이기', fvg: '동사를 명사 + 동사로', verbal: '명사구를 문장으로 풀기', vonbis: '짝으로 쓰는 전치사', klprap: '전치사구와 분리 전철', pfrage: '전치사로 묻기', dapro: '전치사 + 대명사',
    akkprap: '사람 + 전치사 목적어', relprap: '전치사 + 관계대명사', adjprap: '형용사 · 명사에 딸린 전치사', postp: '명사 뒤에 오는 전치사', zirkum: '명사를 감싸는 전치사',
    gen: '주어 + 동사 + 2격', kein: '없다고 말하기', platz: '첫 자리를 채우는 es', oft: '얼마나 자주', indir: '남의 말 옮기기', moechte: 'möchte … + 원형', vermut: '짐작을 조동사로',
    umformen: '조동사를 풀어 쓰기', nomdass: 'dass 문장을 명사구로', zeit: '때를 말하는 전치사', genprap: '2격 전치사',
    kmd: 'können · müssen · dürfen + 원형', trenn: '분리동사', wie: 'wie + 형용사로 묻기', lokal: '장소를 말하는 전치사', komp: '비교하기', soll: '시키는 말 전하기', zeit2: '때와 기간의 전치사',
    wasf: 'Was für ein …? · Welcher …?', mir: '사람(3격) + sein + 형용사', wdass: 'Ich möchte, dass du …', genug: '형용사 + genug, um … zu + 원형', relw: 'wo · was 관계문',
    zustand: 'sein … 과거분사', futur: 'werden … 원형', fokus: '「~도 · ~만 · ~조차」의 자리', zutun: 'etwas · viel · nichts + zu + 원형', wenn3: '지난 일의 가정',
    haette: 'hätte … 원형 + sollen', wasrel: '앞 문장 전체를 받는 관계문', odass: '종속절 잇기 4', adv2: '첫 자리 연결어 2', bekom: 'bekommen … 과거분사', adjzu: 'sein + 형용사 + zu + 원형',
    betr: 'Was … betrifft, …', jenach: 'je nachdem, ob · wie · wann …', partsatz: '분사구문', oboder: 'Ob … oder …, …', insof: 'insofern …, als …',
    modzu: '조동사처럼 쓰는 동사 + zu + 원형', sub4: '종속절 잇기 5', seidenn: 'es sei denn, … · geschweige denn' };
  /* 쓰임 묶음(satzwerkstatt/tools/lernen.py의 GROUPS)과 틀린 까닭의 갈래(CODES) 이름 */
  var SWG = { grund: '이유 말하기', gegen: '양보하기', ziel: '목적 말하기', falls: '조건과 가정', wann: '때 말하기', dass: '말과 생각 옮기기', welch: '명사 꾸미기', nein: '부정하기', will: '바람과 부탁', viell: '짐작하기',
    man: '하는 사람 빼고 말하기', mehr: '견주기와 정도', praep: '동사와 전치사', verb: '동사 자리',
    frag: '묻기', wo: '장소 말하기', modal: '할 수 있다 · 해야 한다', kontr: '대조하기', ohne: '하지 않고 · 대신', mittel: '방법과 결과', fall: '경우 나누기' };
  var SWC = { v: '동사 자리', k: '격과 어미', p: '전치사', f: '동사 꼴', w: '낱말과 품사', c: '연결어 고르기', o: '말의 순서', m: '빠진 말' };
  var MOD = { lesen: 'Lesen', hoeren: 'Hören', schreiben: 'Schreiben', sprechen: 'Sprechen', gesamt: '전체 시험' };

  function num(x) { x = Number(x); return isFinite(x) ? x : 0; }
  function J(s) { if (typeof s !== 'string') return null; try { return JSON.parse(s); } catch (e) { return null; } }
  function obj(x) { return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; }
  function arr(x) { return Array.isArray(x) ? x : []; }
  function kday(t) { return Math.floor((num(t) + KST) / DAY); }
  /* 앱이 기기 시각으로 적은 'YYYY-MM-DD'·'YYYY-MM-DD HH:MM'(한국 시각으로 봄) */
  function sday(s) { var m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || '')); return m ? Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY) : null; }
  function stime(s) { var m = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - KST : 0; }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function mmdd(d) { var x = new Date(d * DAY); return two(x.getUTCMonth() + 1) + '.' + two(x.getUTCDate()); }
  function pct(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function n0(n) { return String(Math.round(num(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function words(s) { var m = String(s || '').trim().match(/\S+/g); return m ? m.length : 0; }
  function dur(m) { m = Math.round(num(m)); if (m < 1) return '1분 미만'; var h = Math.floor(m / 60), r = m % 60; return h ? h + '시간' + (r ? ' ' + r + '분' : '') : r + '분'; }
  function mins(x) { return Math.max(0, Math.min(MAX_MIN, num(x))); }
  function ev(list, t, day, note, m) { if (day == null || !isFinite(day)) return; list.push({ day: day, t: num(t), note: note, mins: mins(m) }); }
  /* 번호 순(01, 02, … 다음에 W1 같은 글자 번호) */
  function byNum(a, b) { var x = parseFloat(a), y = parseFloat(b), xn = isFinite(x), yn = isFinite(y); if (xn && yn && x !== y) return x - y; if (xn !== yn) return xn ? -1 : 1; return a < b ? -1 : a > b ? 1 : 0; }
  function plain(R) { return { amount: '저장된 기록 ' + R.length + '개', items: [], events: [] }; }
  function first(R, k) { for (var i = 0; i < R.length; i++) if (R[i].k === k) return J(R[i].v); return null; }

  var P = {};
  /* Syntalab: { ls: { Lektion 번호: { p: 읽은 비율, done, seen } } } */
  P.syntalab = function (R) {
    var ls = obj(obj(first(R, 'sda-lehrwerk-grammatik-v1')).ls), done = 0, on = 0, items = [];
    Object.keys(ls).sort(byNum).forEach(function (n) {
      var r = obj(ls[n]), p = Math.round(Math.max(0, Math.min(1, num(r.p))) * 100);
      if (r.done) { done++; items.push(lesson(n) + ' · 다 읽음'); }
      else if (r.seen || p > 0) { on++; items.push(lesson(n) + ' · ' + p + '% 읽음'); }
    });
    return { amount: '다 읽은 Lektion ' + done + '개' + (on ? ' · 읽는 중 ' + on + '개' : ''), items: items, events: [] };
  };
  function lesson(n) { return (/^W/.test(n) ? '' : 'Lektion ' + n + ' ') + (LT[n] || n); }
  /* Grammatikübungen: { u: { 연습 번호: { 문항 id: 답(p: 답만 봄) } }, l: { Lektion 번호: { 교재 속 문제 id: 고른 답 } } } */
  P.uebungen = function (R) {
    var a = obj(first(R, 'sda-lehrwerk-grammatik-ueb-v1')), u = obj(a.u), l = obj(a.l), qn = 0, ln = 0, items = [];
    Object.keys(u).sort(byNum).forEach(function (n) {
      var bag = obj(u[n]), c = 0, p = 0;
      Object.keys(bag).forEach(function (q) { if (obj(bag[q]).p) p++; else c++; });
      qn += c;
      items.push((/^W/.test(n) ? '' : '연습 ') + lesson(n).replace(/^Lektion /, '') + ' · ' + c + (UQ[n] ? '/' + UQ[n] : '') + '문항' + (p ? ' · 답만 본 문항 ' + p + '개' : ''));
    });
    Object.keys(l).forEach(function (n) { ln += Object.keys(obj(l[n])).length; });
    return { amount: '연습 ' + Object.keys(u).length + '개 · ' + n0(qn) + '문항 풀이' + (ln ? ' · 교재 속 문제 ' + ln + '개' : ''), items: items, events: [] };
  };
  /* SODA Kinder: { k: { 챕터: { done: { 단계: true }, stars } } } */
  P.kinder = function (R) {
    var k = obj(obj(first(R, 'soda-kinder-v1')).k), ch = Object.keys(k).sort(byNum), steps = 0, stars = 0, items = [];
    ch.forEach(function (n) {
      var p = obj(k[n]), dn = obj(p.done), d = Object.keys(dn).filter(function (x) { return dn[x]; }).length;
      steps += d; stars += num(p.stars);
      items.push('챕터 ' + n + ' · 마친 단계 ' + d + '개' + (num(p.stars) ? ' · 별 ' + num(p.stars) + '개' : ''));
    });
    return { amount: '챕터 ' + ch.length + '개 · 마친 단계 ' + steps + '개' + (stars ? ' · 별 ' + stars + '개' : ''), items: items, events: [] };
  };
  /* SODA Jugendliche·Basis·Studium·Beruf(lektion.js): { l: { "a1-1/3": { d: [본 순서], x: { 문제 묶음: [0–1 또는 null] }, fin: "YYYY-MM-DD", t: 시각 } } } */
  function lehrbuch(R) {
    var L = obj(obj(J(R[0].v)).l), fin = 0, on = 0, got = 0, tot = 0, items = [], events = [];
    Object.keys(L).sort().forEach(function (id) {
      var r = obj(L[id]), q = quiz(r.x), nm = lid(id), fd = sday(r.fin), td = num(r.t) > 0 ? kday(r.t) : null, qs = q[1] ? ' · 문제 ' + Math.round(q[0]) + '/' + q[1] : '';
      got += q[0]; tot += q[1];
      if (r.fin) fin++; else on++;
      items.push(nm + ' · ' + (r.fin ? '마침' + (fd != null ? ' ' + mmdd(fd) : '') : '보는 중') + ' · 본 순서 ' + arr(r.d).length + '개' + qs);
      if (td != null) ev(events, r.t, td, nm + qs + (fd === td ? ' · 마침' : ''));
      if (fd != null && fd !== td) ev(events, 0, fd, nm + ' 마침');
    });
    return { amount: '마친 과 ' + fin + '개 · 보는 중 ' + on + '개' + (tot ? ' · 문제 ' + Math.round(got) + '/' + tot : ''), items: items, events: events };
  }
  function quiz(x) {
    var g = 0, t = 0;
    Object.keys(obj(x)).forEach(function (k) { arr(x[k]).forEach(function (r) { if (r === null || r === undefined || r === '' || !isFinite(r)) return; t++; g += Math.max(0, Math.min(1, Number(r))); }); });
    return [g, t];
  }
  function lid(id) { var m = /^(?:[a-z]-)?([a-z]\d(?:-\d)?)\/(\d+)$/i.exec(String(id)); return m ? m[1].toUpperCase() + ' · ' + m[2] + '과' : String(id); }
  P.jugend = P.basis = P.studium = P.beruf = lehrbuch;
  /* Lesetraining: done { 텍스트 id: { r, n } }(가장 잘한 채점), log [{ id, level, no, title, ts, right, total }](채점할 때마다) */
  P.lese = function (R) {
    var done = obj(first(R, 'soda-lese-done')), log = arr(first(R, 'soda-lese-log')), names = {}, cnt = {}, events = [], r = 0, n = 0, items = [];
    log.forEach(function (x) {
      x = obj(x); var t = Date.parse(x.ts); if (!isFinite(t)) return;
      var nm = [String(x.level || '').toUpperCase(), x.no ? 'Text ' + x.no : '', x.title ? '「' + x.title + '」' : ''].filter(Boolean).join(' ') || String(x.id || '');
      names[x.id] = nm; cnt[x.id] = (cnt[x.id] || 0) + 1;
      ev(events, t, kday(t), nm + ' ' + num(x.right) + '/' + num(x.total));
    });
    Object.keys(done).sort().forEach(function (id) {
      var d = obj(done[id]); r += num(d.r); n += num(d.n);
      items.push((names[id] || id) + ' · 가장 잘한 채점 ' + num(d.r) + '/' + num(d.n) + (cnt[id] ? ' · 채점 ' + cnt[id] + '번' : ''));
    });
    return { amount: '텍스트 ' + items.length + '개' + (n ? ' · 정답률 ' + pct(r, n) + '%' : '') + (log.length ? ' · 채점 ' + log.length + '번' : ''), items: items, events: events };
  };
  /* Hörtraining: 기록 [{ ts, itemId, sectionLabel, level, topic, first: { correct, total }, final: { correct, total }, seconds }](최근 것이 앞) */
  P.hoer = function (R) {
    var H = arr(first(R, 'listening-loop-history-soda-hoertraining')), by = {}, order = [], total = 0, events = [];
    H.forEach(function (x) {
      x = obj(x); var t = num(x.ts); if (t <= 0) return;
      var f = obj(x.first), g = obj(x.final), m = mins(num(x.seconds) / 60), id = String(x.itemId || ''), nm = [x.sectionLabel || String(x.level || '').toUpperCase(), x.topic].filter(Boolean).join(' · ') || id;
      total += m;
      ev(events, t, kday(t), nm + ' · 처음 ' + num(f.correct) + '/' + num(f.total) + (num(g.total) ? ' → 마지막 ' + num(g.correct) + '/' + num(g.total) : ''), m);
      if (!by[id]) { by[id] = { nm: nm, n: 0, f: num(f.correct) + '/' + num(f.total) }; order.push(id); }
      by[id].n++;
    });
    var items = order.map(function (id) { var b = by[id]; return b.nm + ' · ' + b.n + '번 · 최근 처음 풀이 ' + b.f; });
    return { amount: '지문 ' + items.length + '개 · ' + events.length + '번' + (total >= 1 ? ' · 약 ' + dur(total) : ''), items: items, events: events };
  };
  /* Schreibtraining: draft:과제 id { text, secs, ts }, ueb { id: { r, n } }, sent { id: … } */
  P.schreib = function (R) {
    var drafts = [], ueb = obj(first(R, 'soda-schreib-ueb')), sent = obj(first(R, 'soda-schreib-sent')), W = 0, items = [], events = [];
    R.forEach(function (r) { if (r.k.indexOf('soda-schreib-draft:') === 0) drafts.push([r.k.slice(19), obj(J(r.v))]); });
    drafts.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; }).forEach(function (d) {
      var w = words(d[1].text), m = num(d[1].secs) / 60, nm = String(d[0]).toUpperCase();
      W += w;
      items.push(nm + ' · 단어 ' + w + '개' + (m >= 1 ? ' · 쓴 시간 약 ' + dur(m) : '') + (sent[d[0]] ? ' · 제출함' : ''));
      if (num(d[1].ts) > 0) ev(events, d[1].ts, kday(d[1].ts), nm + ' 글 · 단어 ' + w + '개');
    });
    var un = Object.keys(ueb).sort();
    un.forEach(function (id) { var x = obj(ueb[id]); items.push(String(id).toUpperCase() + ' 연습 · ' + num(x.r) + '/' + num(x.n)); });
    var sn = Object.keys(sent).length;
    return { amount: '글 ' + drafts.length + '편 · 단어 ' + n0(W) + '개' + (un.length ? ' · 연습 ' + un.length + '개' : '') + (sn ? ' · 제출 ' + sn + '편' : ''), items: items, events: events };
  };
  /* Diktattraining: { sets: { 세트: { n, best } }, hist: [{ ts, name, key, n: 문장 수, a1: 정확도, secs }] } */
  P.diktat = function (R) {
    var S = obj(first(R, 'soda-diktat-v1')), sets = obj(S.sets), hist = arr(S.hist), total = 0, sents = 0, events = [];
    hist.forEach(function (h) {
      h = obj(h); var t = num(h.ts); if (t <= 0) return;
      var m = mins(num(h.secs) / 60); total += m; sents += num(h.n);
      ev(events, t, kday(t), (h.name || String(h.key || '')) + ' · 문장 ' + num(h.n) + '개 · 정확도 ' + Math.round(num(h.a1)) + '%', m);
    });
    var items = Object.keys(sets).sort().map(function (id) { var x = obj(sets[id]); return String(id).toUpperCase() + ' · ' + num(x.n) + '번 · 가장 좋은 정확도 ' + Math.round(num(x.best)) + '%'; });
    return { amount: '세트 ' + items.length + '개 · 연습 ' + events.length + '번 · 문장 ' + n0(sents) + '개' + (total >= 1 ? ' · 약 ' + dur(total) : ''), items: items, events: events };
  };
  /* Aussprachetraining: soda-aussprache-v1 { u: { 소리: { h: { s: 맞힌 수, t: 문제 수 }, w: { 낱말 번호: [마지막 점수(채점하지 않았으면 null), …] }, s: { 문장 번호: 같은 꼴 } } },
       레벨별 글은 { 글 id(a1-1): { s: 문장, r: 이어서 읽기 [마지막 점수(채점하지 않았으면 null), 가장 높은 점수, 때, 스스로 확인, 매끄러움, 읽은 시간(초)] } }
       log: [{ t, u: 소리 · 글, k: 'h' 듣기 · 'w' 낱말 · 's' 문장 · 'r' 이어서 읽기, n, s: 맞힌 수 · 평균 점수(채점하지 않았으면 0), sec }] } (soda-aussprache:set은 화면 설정이라 APP_SKIP) */
  P.aussprache = function (R) {
    var S = obj(first(R, 'soda-aussprache-v1')), I = obj(S.u), hs = 0, ht = 0, said = 0, read = 0, laut = 0, all = [], items = [], events = [];
    function avg(l) { return Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length); }
    Object.keys(I).forEach(function (id) {
      var x = obj(I[id]), h = obj(x.h), n = 0, pts = [], p = [];
      ['w', 's'].forEach(function (k) { var o = obj(x[k]); Object.keys(o).forEach(function (i) { if (!Array.isArray(o[i])) return; n++; if (typeof o[i][0] === 'number') pts.push(num(o[i][0])); }); });
      if (num(h.t)) { hs += num(h.s); ht += num(h.t); p.push('듣기 ' + num(h.s) + '/' + num(h.t)); }
      if (n) p.push('말하기 ' + n + '개' + (pts.length ? ' · 평균 ' + avg(pts) + '점' : ''));
      if (Array.isArray(x.r)) { read++; if (typeof x.r[0] === 'number') pts.push(num(x.r[0])); p.push('이어서 읽기' + (typeof x.r[0] === 'number' ? ' ' + num(x.r[0]) + '점' : '') + (num(x.r[5]) ? '(' + num(x.r[5]) + '초)' : '')); }
      said += n; all = all.concat(pts);
      if (!p.length) return;
      if (!/-/.test(id)) laut++;
      items.push(auName(id) + ' · ' + p.join(' · '));
    });
    arr(S.log).forEach(function (l) {
      l = obj(l); var t = num(l.t); if (t <= 0) return;
      ev(events, t, kday(t), auName(l.u) + ' · ' + (l.k === 'h' ? '듣고 구별하기 ' + num(l.s) + '/' + num(l.n) : l.k === 'r' ? '이어서 읽기' + (num(l.s) ? ' ' + num(l.s) + '점' : '') : (l.k === 's' ? '문장 ' : '낱말 ') + num(l.n) + '개 말하기' + (num(l.s) ? ' · 평균 ' + num(l.s) + '점' : '')), num(l.sec) / 60);
    });
    return { amount: (laut || !read ? '소리 ' + laut + '개' : '') + (read ? (laut ? ' · ' : '') + '읽은 글 ' + read + '개' : '') + (ht ? ' · 듣기 정답률 ' + pct(hs, ht) + '%' : '') + (said ? ' · 말하기 ' + n0(said) + '개' + (all.length ? ' · 평균 ' + avg(all) + '점' : '') : ''), items: items, events: events };
  };
  /* Nuancentraining: soda-nuance:세트 { 단계(a·b1·b2·c1·rev): { s: 맞힌 수, t: 문제 수, d: 시각 } } */
  P.nuance = function (R) {
    var st = 0, s = 0, t = 0, items = [], events = [];
    R.forEach(function (r) {
      var id = cap(r.k.slice(r.k.indexOf(':') + 1)), o = obj(J(r.v)), parts = [];
      Object.keys(o).forEach(function (lv) {
        var x = obj(o[lv]), nm = NL[lv] || lv.toUpperCase();
        if (!num(x.t)) return;
        st++; s += num(x.s); t += num(x.t); parts.push(nm + ' ' + num(x.s) + '/' + num(x.t));
        if (num(x.d) > 0) ev(events, x.d, kday(x.d), id + ' · ' + nm + ' ' + num(x.s) + '/' + num(x.t));
      });
      if (parts.length) items.push(id + ' · ' + parts.join(', '));
    });
    return { amount: '세트 ' + items.length + '개 · 단계 ' + st + '개' + (t ? ' · 정답 ' + s + '/' + t : ''), items: items, events: events };
  };
  /* Formentrainer: soda-formen:v1 { d: { 연습 id: { n: 푼 문항, c: 맞힌 문항, best: 60초 최고 } }, log: [{ t, d: 연습 id, m: 'p'·'t'·'w', n, s, sec }] }
     (soda-formen:set은 화면 설정이라 APP_SKIP) */
  P.formen = function (R) {
    var S = obj(first(R, 'soda-formen:v1')), D = obj(S.d), n = 0, c = 0, items = [], events = [];
    Object.keys(D).forEach(function (id) {
      var x = obj(D[id]); if (!num(x.n)) return;
      n += num(x.n); c += num(x.c);
      items.push((FM[id] || id) + ' · ' + num(x.c) + '/' + num(x.n) + ' · 정답률 ' + pct(num(x.c), num(x.n)) + '%' + (num(x.best) ? ' · 60초 최고 ' + num(x.best) + '개' : ''));
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      ev(events, t, kday(t), (FM[x.d] || String(x.d || '')) + ' · ' + (FMM[x.m] || '') + ' ' + num(x.s) + '/' + num(x.n), num(x.sec) / 60);
    });
    return { amount: '연습 ' + items.length + '개 · 문항 ' + n0(n) + '개' + (n ? ' · 정답률 ' + pct(c, n) + '%' : ''), items: items, events: events };
  };
  /* Fehlerklinik: soda-fehler:v1 { it: { 문장 번호: [푼 횟수, 맞힌 횟수, 마지막 결과 0 · 1 · 2(맞힘), 마지막 시각] },
       log: [{ t, m: 'p' · 'w', ty: 유형(섞어서 풀면 ''), n, s, sec }] } (soda-fehler:set은 화면 설정이라 APP_SKIP)
     문장 번호만으로는 유형을 알 수 없어 유형별 숫자는 회차 기록(log)으로 셉니다. */
  P.fehler = function (R) {
    var S = obj(first(R, 'soda-fehler:v1')), I = obj(S.it), n = 0, c = 0, ok = 0, seen = 0, items = [], events = [], by = {};
    Object.keys(I).forEach(function (id) {
      var x = arr(I[id]); if (!num(x[0])) return;
      seen++; n += num(x[0]); c += num(x[1]); if (num(x[2]) === 2) ok++;
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      var nm = x.ty ? (FK[x.ty] || String(x.ty)) : '모든 유형', b = by[nm] || (by[nm] = { n: 0, s: 0 });
      b.n += num(x.n); b.s += num(x.s);
      ev(events, t, kday(t), nm + ' · ' + (FKM[x.m] || '') + ' ' + num(x.s) + '/' + num(x.n), num(x.sec) / 60);
    });
    Object.keys(by).forEach(function (k) { items.push(k + ' · ' + by[k].s + '/' + by[k].n + ' · 정답률 ' + pct(by[k].s, by[k].n) + '%'); });
    return { amount: '푼 문장 ' + n0(seen) + '개 · 맞힌 문장 ' + n0(ok) + '개' + (n ? ' · 정답률 ' + pct(c, n) + '%' : ''), items: items, events: events };
  };
  /* Satzwerkstatt(문장 강화): soda-satz:v1 { it: { 문항 번호(기본 문장 번호.문형): [푼 횟수, 맞힌 횟수, 마지막 결과 0 · 1(맞힘), 마지막 시각] },
       sch: { 문형: [단계 0–3(3 = 익힘), 다시 볼 날, 시각] },
       log: [{ t, m: 'p' 문형 하나 · 'm' 섞어서 · 'w' 틀린 문장 다시 · 'c' 문장 키우기 · 'v' 바꿔 말하기 · 'L' Syntalab 과 · 'r' 다시 보기 · 'g' 쓰임 묶음 · 't' 자주 틀리는 곳 · 'x' 쓰기 과제의 문형 · 'f' 빨리 말하기,
               k: 문형 · 문장 키우기 줄(k01 …) · 과 번호 · 묶음 · 갈래 · 챕터(없으면 ''), n, s, sec }] }
     (soda-satz:set은 화면 설정이라 APP_SKIP) 문항 번호의 점 뒤가 문형이라 문형별 숫자는 문항 기록으로 셉니다. */
  P.satz = function (R) {
    var S = obj(first(R, 'soda-satz:v1')), I = obj(S.it), sch = obj(S.sch), n = 0, c = 0, ok = 0, seen = 0, done = 0, items = [], events = [], by = {}, order = [];
    var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
    Object.keys(sch).forEach(function (k) { if (num(arr(sch[k])[0]) >= 3) done++; });
    Object.keys(I).forEach(function (id) {
      var x = arr(I[id]); if (!num(x[0])) return;
      seen++; n += num(x[0]); c += num(x[1]); if (num(x[2]) === 1) ok++;
      var k = id.slice(id.indexOf('.') + 1), b = by[k];
      if (!b) { b = by[k] = { n: 0, ok: 0 }; order.push(k); }
      b.n++; if (num(x[2]) === 1) b.ok++;
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      var k = String(x.k || ''), m = String(x.m || ''), nm = m === 'g' && has(SWG, k) ? SWG[k] : m === 't' && has(SWC, k) ? '자주 틀리는 곳: ' + SWC[k] : m === 'x' ? '쓰기 과제 ' + k + '의 문형' : m === 'v' ? '바꿔 말하기' : m === 'f' ? '빨리 말하기'
        : has(SW, k) ? SW[k] : /^\d\d$/.test(k) ? 'Lektion ' + k : /^k\d+$/.test(k) ? '문장 키우기' : m === 'r' ? '배운 문형' : '모든 문형';
      ev(events, t, kday(t), nm + ' · ' + (m === 'f' ? num(x.n) + '문장' : (m === 'w' ? '틀린 문장 다시 ' : m === 'r' ? '다시 보기 ' : '') + num(x.s) + '/' + num(x.n)), num(x.sec) / 60);
    });
    Object.keys(SW).concat(order.filter(function (k) { return !has(SW, k); })).forEach(function (k) {
      if (by[k]) items.push((has(SW, k) ? SW[k] : k) + ' · 맞힌 문장 ' + by[k].ok + '/' + by[k].n + (num(arr(sch[k])[0]) >= 3 ? ' · 익힘' : ''));
    });
    return { amount: '푼 문장 ' + n0(seen) + '개 · 맞힌 문장 ' + n0(ok) + '개' + (n ? ' · 정답률 ' + pct(c, n) + '%' : '') + (done ? ' · 익힌 문형 ' + n0(done) + '개' : ''), items: items, events: events };
  };
  /* 오늘 복습(wiederholung/): soda-wdh:v1 { q: { 항목: [단계 0–3(3 = 익힘), 다음 복습 날, 틀린 시각] }, log: [{ t, n, s, sec }] }
     항목 이름의 앞머리가 어느 학습에서 왔는지입니다(assets/lern/core.js). */
  P.wdh = function (R) {
    var SRC = { fk: '오류 클리닉', ft: '변화 훈련', sx: '문법 연습', sw: '문장 강화', dk: '받아쓰기', nu: '뉘앙스 훈련', ku: '과정 과제', mw: '내 단어' };
    var S = obj(first(R, 'soda-wdh:v1')), Q = obj(S.q), n = 0, done = 0, by = {}, items = [], events = [];
    Object.keys(Q).forEach(function (k) {
      var x = arr(Q[k]), s = SRC[k.slice(0, k.indexOf(':'))] || '그 밖', b = by[s] || (by[s] = { n: 0, d: 0 });
      n++; b.n++;
      if (num(x[0]) >= 3) { done++; b.d++; }
    });
    arr(S.log).forEach(function (x) {
      x = obj(x); var t = num(x.t); if (t <= 0) return;
      ev(events, t, kday(t), '복습 ' + num(x.s) + '/' + num(x.n), num(x.sec) / 60);
    });
    Object.keys(by).forEach(function (k) { items.push(k + ' · ' + by[k].n + '개 · 익힘 ' + by[k].d + '개'); });
    return { amount: '복습 항목 ' + n0(n) + '개 · 익힘 ' + n0(done) + '개', items: items, events: events };
  };
  /* 내 단어(meine-woerter/): soda-woerter:v1 { w: { 번호: { de, ko, src, t 담은 시각 } } } — 담은 낱말은 보여 주지 않고 수만 셉니다 */
  P.woerter = function (R) {
    var SRC = { lese: 'Lesetraining', hoer: 'Hörtraining', suche: '검색' };
    var Wd = obj(obj(first(R, 'soda-woerter:v1')).w), ids = Object.keys(Wd), by = {}, days = {}, items = [], events = [];
    ids.forEach(function (id) {
      var x = obj(Wd[id]), s = SRC[x.src] || '직접 담음', t = num(x.t);
      by[s] = (by[s] || 0) + 1;
      if (t > 0) { var d = kday(t), g = days[d] || (days[d] = { n: 0, t: 0 }); g.n++; if (t > g.t) g.t = t; }
    });
    Object.keys(days).forEach(function (d) { ev(events, days[d].t, +d, '단어 ' + days[d].n + '개 담음', 0); });
    Object.keys(by).forEach(function (k) { items.push(k + ' · ' + by[k] + '개'); });
    return { amount: '담은 단어 ' + n0(ids.length) + '개', items: items, events: events };
  };
  /* Vokalab(/sync): 레벨 접두어마다 plan { weeks, cur }, w주-state { mastery: { 단어 자리: { rated, learned } } }, w주-log [{ ts, type, msg }] */
  P.vokalab = function (R) {
    var G = {}, seenAll = 0, learnedAll = 0, items = [], events = [];
    R.forEach(function (r) {
      var m = /^(voka-(?:ex-[a-z0-9]+|[a-z0-9]+)-)(plan|w(\d+)-(state|log))$/.exec(r.k); if (!m) return;
      var g = G[m[1]] = G[m[1]] || { plan: null, st: [], log: [] };
      if (m[2] === 'plan') g.plan = obj(J(r.v));
      else if (m[4] === 'state') g.st.push(obj(J(r.v)));
      else g.log = g.log.concat(arr(J(r.v)));
    });
    Object.keys(G).sort().forEach(function (px) {
      var g = G[px], seen = 0, learned = 0, nm = vname(px), weeks = g.plan && Array.isArray(g.plan.weeks) ? g.plan.weeks.length : 0;
      g.st.forEach(function (st) { var m = obj(st.mastery); Object.keys(m).forEach(function (i) { var x = obj(m[i]); if (x.rated || x.learned) seen++; if (x.learned) learned++; }); });
      seenAll += seen; learnedAll += learned;
      items.push(nm + ' · 공부한 단어 ' + n0(seen) + '개 · 학습됨 ' + n0(learned) + '개' + (weeks ? ' · ' + (Math.min(num(g.plan.cur), weeks - 1) + 1) + '/' + weeks + '주차' : ''));
      var ds = dayStats(g.log);
      Object.keys(ds).forEach(function (d) {
        var x = ds[d], p = [];
        if (x.r) p.push('평가 ' + x.r + '번');
        if (x.ld) p.push('학습됨 ' + (x.ld > 0 ? '+' : '') + x.ld);
        if (x.tn) p.push('테스트 ' + x.tc + '/' + x.tn);
        if (p.length || x.ms >= 60000) ev(events, x.at, +d, nm + (p.length ? ' · ' + p.join(' · ') : ''), x.ms / 60000);
      });
    });
    return { amount: '공부한 단어 ' + n0(seenAll) + '개 · 학습됨 ' + n0(learnedAll) + '개', items: items, events: events };
  };
  function vname(px) { var m = /^voka-ex-([a-z0-9]+)-$/.exec(px); return m ? (VX[m[1]] || m[1].toUpperCase()) + ' 시험용' : VL[px] || px.replace(/^voka-|-$/g, ''); }
  /* Vokalab의 dayStats와 같은 셈: 날짜별 평가(알아요·몰라요) 수, 학습됨 증감, 테스트 정답, 학습 시간(다음 기록까지 5분 안의 간격만 더함).
     예전 주차 기록은 앱이 하루 요약(type sum, s: { d, r, ld, ms, tc, tn })으로 줄여 두므로 요약과 계산 가운데 더 많이 담은 쪽을 씁니다 */
  function dayStats(log) {
    var L = log.filter(function (e) { return e && e.ts; }).sort(function (a, b) { return a.ts - b.ts; }), days = {}, sums = {};
    var plainLog = L.filter(function (e) { return e.type !== 'sum'; });
    plainLog.forEach(function (e, i) {
      var d = kday(e.ts), r = days[d] || (days[d] = { r: 0, ld: 0, ms: 0, tc: 0, tn: 0, at: 0 }), msg = String(e.msg || ''), m, nx = plainLog[i + 1];
      if (e.ts > r.at) r.at = e.ts;
      if (e.type === 'complete' && msg.indexOf('학습됨 —') === 0) r.ld++;
      if (e.type === 'review' && msg.indexOf('학습됨 → 학습 필요') === 0) r.ld--;
      if ((e.type === 'study' || e.type === 'complete' || e.type === 'review') && /· (알아요|몰라요)/.test(msg)) r.r++;
      if ((e.type === 'test' || e.type === 'rtest') && (m = /— (\d+)\/(\d+) 정답/.exec(msg))) { r.tc += +m[1]; r.tn += +m[2]; }
      if (nx && e.type !== 'stop' && e.type !== 'pause') { var gap = nx.ts - e.ts; if (gap > 0 && gap <= 5 * 60000) r.ms += gap; }
    });
    L.forEach(function (e) {
      if (e.type !== 'sum' || !e.s || e.s.d == null) return;
      var s = { r: num(e.s.r), ld: num(e.s.ld), ms: num(e.s.ms), tc: num(e.s.tc), tn: num(e.s.tn), at: num(e.ts) }, o = sums[e.s.d];
      if (!o || s.r > o.r || (s.r === o.r && s.ms > o.ms)) sums[e.s.d] = s;
    });
    Object.keys(sums).forEach(function (d) { var a = days[d], b = sums[d]; if (!a || b.r > a.r || (b.r === a.r && b.ms > a.ms)) days[d] = b; });
    return days;
  }
  /* 표현 카드: 묶음마다 { 카드: { b: 상자 0–5, due: 다음 복습 날 번호(, m: 1 옛 기록에서 옮긴 카드라 공부한 날을 모름) } }. 마지막으로 답한 날 = due − GAP[b].
     옛 Alltagsredemittel 기록(soda-chunking-known { 카드: true })은 새 앱을 아직 열지 않아 옮기지 않았을 때만 셉니다 */
  P.ausdruecke = function (R) {
    var by = {}, T = {}, n = 0, known = 0, all = 0;
    R.forEach(function (r) {
      var m = /^soda-([a-z]+)-leitner/.exec(r.k); if (!m || !(CARDS[m[1]] || WAS[m[1]])) return;
      var o = obj(J(r.v)), t = T[m[1]] || (T[m[1]] = { n: 0, k: 0 });
      Object.keys(o).forEach(function (c) {
        var x = o[c]; if (!x || typeof x !== 'object') return;
        var b = Math.max(0, Math.min(GAP.length - 1, Math.round(num(x.b)))), d = num(x.due) - GAP[b];
        t.n++; if (b >= 1) t.k++;
        if (d > 0 && !x.m) by[d] = (by[d] || 0) + 1;
      });
    });
    if (!T.redemittel) {
      var o = obj(first(R, 'soda-chunking-known')), k = Object.keys(o).filter(function (c) { return o[c]; }).length;
      if (k) T.redemittel = { n: k, k: k };
    }
    var items = Object.keys(CARDS).concat(Object.keys(WAS)).filter(function (k) { var on = !!(T[k] && T[k].n); if (on || CARDS[k]) all += (CARDS[k] || WAS[k])[1]; return on; }).map(function (k) {
      var d = CARDS[k] || WAS[k]; n += T[k].n; known += T[k].k;
      return d[0] + (CARDS[k] ? '' : '(Vokalab으로 옮기기 전)') + ' · 공부한 카드 ' + n0(T[k].n) + '/' + n0(d[1]) + '장 · 익힌 카드 ' + n0(T[k].k) + '장';
    });
    return {
      amount: '카드 ' + n0(n) + '장 공부 · 익힌 카드 ' + n0(known) + '장 (전체 ' + n0(all) + '장)', items: items,
      events: Object.keys(by).map(function (d) { return { day: +d, t: 0, mins: 0, note: '카드 ' + by[d] + '장 확인' }; })
    };
  };
  /* Modelltest(Goethe·telc·TestDaF 디지털 시험): 시험.v1.mtN.영역.result { finished: 'YYYY-MM-DD HH:MM', used: 쓴 초, score: { pts, max } }, .state는 푸는 중 */
  function mtest(R) {
    var res = [], prog = [], events = [];
    R.forEach(function (r) {
      var m = /^soda(GZ|Telc|TestDaF)([A-Za-z0-9]*)\.v\d+\.mt(\d+)\.([a-z]+)\.(result|state)$/.exec(r.k); if (!m) return;
      var nm = (m[1] === 'GZ' ? 'Goethe ' + m[2] : m[1] === 'Telc' ? 'telc ' + m[2].replace(/HS$/, ' HS') : 'TestDaF') + ' Modelltest ' + m[3] + ' ' + (MOD[m[4]] || cap(m[4]));
      if (m[5] === 'state') { prog.push(nm + ' · 푸는 중'); return; }
      var o = obj(J(r.v)), sc = o.score && isFinite(o.score.pts) && num(o.score.max) ? ' · ' + num(o.score.pts) + '/' + num(o.score.max) + '점' : '';
      var t = stime(o.finished) || num(r.t), d = sday(o.finished);
      if (d == null) d = kday(t);
      res.push([t, d, nm + sc]);
      ev(events, t, d, nm + ' 마침' + sc, num(o.used) / 60);
    });
    res.sort(function (a, b) { return b[0] - a[0]; });
    return { amount: '마친 영역 ' + res.length + '개' + (prog.length ? ' · 푸는 중 ' + prog.length + '개' : ''), items: res.map(function (x) { return x[2] + ' · ' + mmdd(x[1]); }).concat(prog), events: events };
  }
  P.goethe = P.telc = P.testdaf = mtest;

  /* o: { rows: [{ k, v, t, a }], act: [[날짜, 앱, 저장 수, 처음, 마지막, 5분 칸 수]], names: { 앱: [이름, 부제] }, now } */
  function summarize(o) {
    var rows = arr(o.rows), act = arr(o.act), names = obj(o.names), now = num(o.now) || Date.now(), today = kday(now), by = {}, apps = [], D = {};
    function nameOf(id) { return arr(names[id])[0] || id; }
    function slot(day, id) { var x = D[day] || (D[day] = {}); return x[id] || (x[id] = { ev: 0, act: 0, n: 0, t0: 0, t1: 0, notes: [] }); }
    var actLast = {};
    function idOf(x) { x = String(x); return OLD[x] || x; }
    rows.forEach(function (r) { if (r && r.a) { var id = idOf(r.a); (by[id] = by[id] || []).push(r); } });
    act.forEach(function (x) { var id = idOf(x[1]); if (!by[id]) by[id] = []; if (num(x[4]) > (actLast[id] || 0)) actLast[id] = num(x[4]); });
    Object.keys(by).forEach(function (id) {
      var R = by[id], out, evLast = 0, rowLast = 0;
      try { out = R.length ? (P[id] || plain)(R) : { amount: '서버에 남은 기록 없음', items: [], events: [] }; } catch (e) { out = plain(R); }
      R.forEach(function (r) { if (num(r.t) > rowLast) rowLast = num(r.t); });
      arr(out.events).sort(function (a, b) { return a.t - b.t; }).forEach(function (e) {
        if (e.day > today + 1) return;                       /* 기기 시계가 틀려 미래 날짜인 기록 */
        if (e.t > evLast && e.t <= now) evLast = e.t;
        var s = slot(e.day, id); s.ev += e.mins; s.notes.push(e.note);
      });
      /* 마지막 학습: 앱이 남긴 시각과 서버가 모은 학습 시각. 둘 다 없을 때만 값이 서버에 저장된 시각
         (이 기기에 전부터 있던 기록을 처음 올린 시각은 공부한 시각이 아니므로) */
      var last = evLast || actLast[id] ? Math.max(evLast, actLast[id] || 0) : rowLast;
      apps.push({ id: id, name: nameOf(id), sub: arr(names[id])[1] || '', amount: out.amount, items: arr(out.items), last: last, recs: R.length, d30: 0, m30: 0 });
    });
    act.forEach(function (x) {
      var s = slot(num(x[0]), idOf(x[1]));                    /* 한 날에 합친 자료의 줄이 여럿이면 더함 */
      s.n += num(x[2]); s.t0 = s.t0 ? Math.min(s.t0, num(x[3])) : num(x[3]); s.t1 = Math.max(s.t1, num(x[4])); s.act += num(x[5]) * SLOT_MIN;
    });
    var days = Object.keys(D).map(Number).sort(function (a, b) { return b - a; }).map(function (d) {
      var list = Object.keys(D[d]).map(function (id) {
        var s = D[d][id];
        return { id: id, name: nameOf(id), mins: Math.max(s.ev, s.act), t0: s.t0, t1: s.t1, n: s.n, notes: s.notes };
      }).sort(function (a, b) { return b.mins - a.mins || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
      return { day: d, mins: list.reduce(function (a, x) { return a + x.mins; }, 0), apps: list };
    });
    var d30 = 0, m30 = 0, last = 0, ix = {};
    apps.forEach(function (a) { ix[a.id] = a; if (a.last > last) last = a.last; });
    days.forEach(function (x) {
      if (x.day <= today - 30) return;
      d30++; m30 += x.mins;
      x.apps.forEach(function (y) { var a = ix[y.id]; if (a) { a.d30++; a.m30 += y.mins; } });
    });
    apps.sort(function (a, b) { return b.last - a.last || (a.name < b.name ? -1 : 1); });
    return { apps: apps, days: days, d30: d30, m30: m30, dAll: days.length, last: last };
  }
  return { summarize: summarize, dur: dur };
})();
  W.SodaRec = { list: APP_LIST, appOf: appOf, summarize: lib.summarize, dur: lib.dur };
})(typeof window !== "undefined" ? window : globalThis);
