/* SODA Formentrainer · 문항 만들기
   data.js(window.FTD)의 낱말과 변화형으로 연습 문항을 만들고 답을 확인합니다. 화면과 따로 돌아가므로 Node에서도 씁니다
   (tools/dump.js가 문항을 모두 꺼내고 tools/verify.py가 따로 만든 표로 다시 채점합니다).
   처음의 A1–B1 연습은 문장 틀에 낱말을 넣어 그때그때 만들고, cur: 1 을 단 연습은 tools/a1b1.py(A1–B1) · tools/b2c1.py(B2 · C1)가 미리 만든 문항(D.cur)에서 고릅니다.

   문항의 「칸」(cell): 한 연습 안에서 같은 규칙을 묻는 문항 묶음. 예) 형용사 어미 'w|D|m' = 약변화 · 3격 · 남성,
   현재형 'vc|1' = 모음이 바뀌는 동사 · du. 칸마다 푼 수와 맞힌 수를 기록하고, 문항은 칸을 고르게 돌아가며 냅니다(약한 칸 연습은 틀린 칸을 더 자주). */
(function (root, factory) {
  var E = factory();
  if (typeof module === 'object' && module.exports) module.exports = E; else root.FTE = E;
})(this, function () {
  'use strict';

  var D = null;
  var CK = { N: '1격', A: '4격', D: '3격', G: '2격' };
  var GK = { m: '남성', f: '여성', n: '중성', p: '복수' };
  var CASES = ['N', 'G', 'D', 'A'];   /* 표와 범위 단추는 1 · 2 · 3 · 4격 순서 */
  var GENS = ['m', 'f', 'n', 'p'];

  /* ───── 관사 · 대명사 · 형용사 어미 표 ───── */
  var DEF = { N: { m: 'der', f: 'die', n: 'das', p: 'die' }, A: { m: 'den', f: 'die', n: 'das', p: 'die' },
              D: { m: 'dem', f: 'der', n: 'dem', p: 'den' }, G: { m: 'des', f: 'der', n: 'des', p: 'der' } };
  var DIES = { N: { m: 'er', f: 'e', n: 'es', p: 'e' }, A: { m: 'en', f: 'e', n: 'es', p: 'e' },
               D: { m: 'em', f: 'er', n: 'em', p: 'en' }, G: { m: 'es', f: 'er', n: 'es', p: 'er' } };
  var EIN = { N: { m: '', f: 'e', n: '', p: 'e' }, A: { m: 'en', f: 'e', n: '', p: 'e' },
              D: { m: 'em', f: 'er', n: 'em', p: 'en' }, G: { m: 'es', f: 'er', n: 'es', p: 'er' } };
  var WEAK = { N: { m: 'e', f: 'e', n: 'e', p: 'en' }, A: { m: 'en', f: 'e', n: 'e', p: 'en' },
               D: { m: 'en', f: 'en', n: 'en', p: 'en' }, G: { m: 'en', f: 'en', n: 'en', p: 'en' } };
  var MIXED = { N: { m: 'er', f: 'e', n: 'es', p: 'en' }, A: { m: 'en', f: 'e', n: 'es', p: 'en' },
                D: { m: 'en', f: 'en', n: 'en', p: 'en' }, G: { m: 'en', f: 'en', n: 'en', p: 'en' } };
  var STRONG = { N: { m: 'er', f: 'e', n: 'es', p: 'e' }, A: { m: 'en', f: 'e', n: 'es', p: 'e' },
                 D: { m: 'em', f: 'er', n: 'em', p: 'en' }, G: { m: 'en', f: 'er', n: 'en', p: 'er' } };
  var DECL = { w: WEAK, m: MIXED, s: STRONG };
  var DECL_KO = { w: '약변화', m: '혼합변화', s: '강변화' };
  var REL = { N: { m: 'der', f: 'die', n: 'das', p: 'die' }, A: { m: 'den', f: 'die', n: 'das', p: 'die' },
              D: { m: 'dem', f: 'der', n: 'dem', p: 'denen' }, G: { m: 'dessen', f: 'deren', n: 'dessen', p: 'deren' } };
  var POSS = { ich: 'mein', du: 'dein', er: 'sein', sie3: 'ihr', es: 'sein', wir: 'unser', ihr: 'euer', sie6: 'ihr', Sie: 'Ihr' };
  var POSS_OWN = ['ich', 'du', 'er', 'sie3', 'wir', 'ihr', 'sie6', 'Sie'];
  var REFL = { A: ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'], D: ['mir', 'dir', 'sich', 'uns', 'euch', 'sich'] };
  var PRON_KEYS = ['ich', 'du', 'er', 'sie3', 'es', 'wir', 'ihr', 'sie6', 'Sie'];

  /* 동사 변화표의 칸(0 ich … 5 sie)과 화면의 주어 */
  var SUBJ = [
    { i: 0, de: 'ich', tag: '' }, { i: 1, de: 'du', tag: '' }, { i: 2, de: 'er', tag: '' }, { i: 2, de: 'sie', tag: '그녀' },
    { i: 3, de: 'wir', tag: '' }, { i: 4, de: 'ihr', tag: '' }, { i: 5, de: 'sie', tag: '그들' }, { i: 5, de: 'Sie', tag: '존칭' }
  ];
  var PK = ['ich', 'du', 'er · sie · es', 'wir', 'ihr', 'sie · Sie'];

  /* ───── 연습 목록 ─────
     link: Syntalab 과 번호(../grammatik/#/L05). cases: 기본으로 켜 둘 격. opt: 범위 고르기 묶음(아래 OPTS). input: 1 이면 써 넣기, 없으면 고르기.
     cur: 1 은 미리 만든 문항(D.cur). srcL: 바꾸기 전 문장의 이름, eg: 낱말이 여럿인 답의 보기.
     목록에는 묶음(grp)마다 여기 적은 차례로, 레벨이 낮은 것부터 나옵니다 */
  var DRILLS = [
    /* 관사와 대명사 */
    { id: 'art', grp: 'art', lv: 'A1', ko: '정관사', de: 'der · die · das', link: ['03'], sub: '명사의 성과 격에 맞는 정관사', ask: '알맞은 정관사를 고르세요.', cases: 'N A D', opt: 'case' },
    { id: 'ein', grp: 'art', lv: 'A1', ko: '부정관사와 kein', de: 'ein · kein', link: ['03', '09'], sub: 'ein과 kein의 끝을 성과 격에 맞게', ask: '알맞은 형태를 고르세요.', cases: 'N A D', opt: 'case' },
    { id: 'poss', grp: 'art', lv: 'A1', ko: '소유관사', de: 'mein · sein · ihr …', link: ['08'], sub: '누구의 것인지 고르고 끝을 맞게', ask: '괄호 속 사람의 소유관사를 고르세요.', cases: 'N A D', opt: 'case' },
    { id: 'pron', grp: 'art', lv: 'A1', ko: '인칭대명사', de: 'mich · mir · ihn · ihm …', link: ['04'], sub: '동사와 전치사가 정하는 3격과 4격', ask: '괄호 속 사람을 알맞은 격으로 고르세요.' },
    { id: 'dies', grp: 'art', lv: 'A2', ko: 'dieser · jeder · welcher', de: 'dieser · jeden · welchem', link: ['22'], sub: '정관사처럼 끝이 바뀌는 말과 was für ein', ask: '빈칸에 알맞은 꼴을 고르세요.', opt: 'dst', cur: 1 },
    { id: 'indef', grp: 'art', lv: 'A2', ko: '명사 없이: einer · meiner', de: 'einer · keins · meine', link: ['22', '08'], sub: '명사를 다시 말하지 않을 때의 끝', ask: '명사 없이 쓰는 꼴을 고르세요.', opt: 'cas3', cur: 1 },
    { id: 'refl', grp: 'art', lv: 'A2', ko: '재귀대명사', de: 'mich · mir · sich …', link: ['17'], sub: '재귀대명사의 3격과 4격', ask: '알맞은 재귀대명사를 고르세요.' },
    { id: 'dawo', grp: 'art', lv: 'A2', ko: 'darauf · worauf', de: 'darauf · worauf · auf ihn', link: ['18'], sub: '사물은 da(r)- · wo(r)-, 사람은 전치사 + 대명사', ask: '사물인지 사람인지 보고 빈칸을 채우세요.', input: 1, opt: 'dwo', cur: 1 },
    { id: 'rel', grp: 'art', lv: 'B1', ko: '관계대명사', de: 'der · den · dem · dessen …', link: ['29'], sub: '앞 명사의 성 · 수와 관계문 속 역할', ask: '알맞은 관계대명사를 고르세요.' },
    /* 명사와 전치사 */
    { id: 'plural', grp: 'np', lv: 'A1', ko: '복수형', de: 'die Häuser · den Kindern', link: ['02'], sub: '명사의 복수 어미와 3격 복수의 -n', ask: '명사를 복수형으로 쓰세요.', input: 1, opt: 'plu', cur: 1 },
    { id: 'praep', grp: 'np', lv: 'A2', ko: '전치사와 관사', de: 'mit dem Bus · zum Arzt', link: ['14'], sub: '4격 전치사 · 3격 전치사와 zum · zur · beim · vom', ask: '빈칸에 알맞은 꼴을 고르세요.', opt: 'prp', cur: 1 },
    { id: 'wechsel', grp: 'np', lv: 'A2', ko: '3 · 4격 전치사', de: 'auf dem · auf den Tisch', link: ['15'], sub: '위치(Wo?)는 3격, 방향(Wohin?)은 4격', ask: '위치인지 방향인지 보고 고르세요.', opt: 'wdir', cur: 1 },
    { id: 'ngen', grp: 'np', lv: 'B1', ko: '2격과 n-변화 명사', de: 'des Kindes · den Jungen', link: ['16'], sub: '2격의 -(e)s와 끝에 -(e)n이 붙는 명사', ask: '명사를 알맞은 격으로 쓰세요.', input: 1, opt: 'ngn', cur: 1 },
    { id: 'adjp', grp: 'np', lv: 'B1', ko: '형용사 · 명사 + 전치사', de: 'stolz auf seinen Sohn', link: ['34'], sub: 'stolz auf · Angst vor … 뒤의 격에 맞게', ask: '위 명사구를 전치사에 맞는 격으로 쓰세요.', input: 1, opt: 'cas2', eg: '예: seinen Sohn', cur: 1 },
    { id: 'gpr', grp: 'np', lv: 'B2', ko: '2격 전치사', de: 'trotz des Regens', link: ['37', '16'], sub: 'aufgrund · innerhalb · statt · während … 뒤의 2격', ask: '전치사 뒤의 명사를 2격으로 쓰세요.', input: 1, cur: 1, eg: '예: des Streiks' },
    { id: 'nomb', grp: 'np', lv: 'B2', ko: '명사 만들기', de: 'die Freiheit · die Lösung', link: ['35'], sub: '동사 · 형용사에서 명사로: -ung · -heit · -keit · -e · -er', ask: '위 낱말을 명사로 바꿔 쓰세요.', input: 1, opt: 'nbl', cur: 1 },
    { id: 'appos', grp: 'np', lv: 'C1', ko: '동격', de: 'dem neuen Chef', link: ['46'], sub: '동격 명사구를 앞 명사와 같은 격으로', ask: '앞 명사와 같은 격으로 관사와 형용사를 쓰세요.', input: 1, cur: 1, eg: '예: dem neuen' },
    { id: 'nom', grp: 'np', lv: 'C1', ko: '명사체', de: 'nach seiner Ankunft', link: ['38', '39'], sub: '부사절 · dass 문장을 전치사 + 명사구로', ask: '위 명사를 알맞은 꼴로 바꿔 빈칸을 채우세요(관사 · 소유관사까지).', input: 1, cur: 1, srcL: '바꾸기 전', eg: '예: seiner Ankunft', opt: 'nmt' },
    { id: 'genx', grp: 'np', lv: 'C1', ko: '2격의 격식 표현', de: 'der Hilfe bedürfen', link: ['46'], sub: 'bedürfen · bewusst · kraft · meines Erachtens …', ask: '위 명사를 2격으로 쓰세요(관사 · 형용사까지).', input: 1, opt: 'gx', eg: '예: einer sorgfältigen Planung', cur: 1 },
    /* 형용사와 분사 */
    { id: 'ord', grp: 'adj', lv: 'A1', ko: '서수와 날짜', de: 'am dritten Mai', link: ['07'], sub: '-te · -ste와 am … -en', ask: '수를 서수로 쓰세요.', input: 1, opt: 'ort', cur: 1 },
    { id: 'adjw', grp: 'adj', lv: 'A2', ko: '정관사 뒤', de: 'der neue Tisch', link: ['23'], sub: 'der · dieser · jeder · alle 뒤의 약변화', ask: '형용사 어미를 고르세요.', cases: 'N A D G', opt: 'case', decl: 'w' },
    { id: 'komp', grp: 'adj', lv: 'A2', ko: '비교급과 최상급', de: 'schneller · am besten', link: ['25'], sub: '-er · am … -sten과 불규칙', ask: '형용사를 비교급이나 최상급으로 쓰세요.', input: 1, opt: 'kmp', cur: 1 },
    { id: 'adjm', grp: 'adj', lv: 'B1', ko: 'ein · kein · mein 뒤', de: 'ein neuer Tisch', link: ['24'], sub: 'ein · kein · 소유관사 뒤의 혼합변화', ask: '형용사 어미를 고르세요.', cases: 'N A D G', opt: 'case', decl: 'm' },
    { id: 'adjs', grp: 'adj', lv: 'B1', ko: '관사 없이', de: 'neue Tische', link: ['24'], sub: '복수 · 물질명사 · 수량사 뒤의 강변화', ask: '형용사 어미를 고르세요.', cases: 'N A D G', opt: 'case', decl: 's' },
    { id: 'adjx', grp: 'adj', lv: 'B1', ko: '세 가지 섞어서', de: 'der · ein · 관사 없음', link: ['23', '24'], sub: '약변화 · 혼합변화 · 강변화를 섞어서', ask: '형용사 어미를 고르세요.', cases: 'N A D G', opt: 'case', decl: 'x' },
    { id: 'adjk', grp: 'adj', lv: 'B1', ko: '비교급 · 최상급의 어미', de: 'der höchste Berg', link: ['25', '24'], sub: '명사 앞의 비교급 · 최상급에 형용사 어미까지', ask: '비교급이나 최상급에 어미까지 붙여 쓰세요.', input: 1, opt: 'kmp', cur: 1 },
    { id: 'adjn', grp: 'adj', lv: 'B1', ko: '명사처럼 쓰는 형용사', de: 'Deutsche · etwas Neues', link: ['24', '32'], sub: '사람을 나타내는 형용사와 etwas · nichts 뒤', ask: '형용사를 명사로 바꿔 쓰세요.', input: 1, opt: 'ajn', cur: 1 },
    { id: 'part', grp: 'adj', lv: 'B2', ko: '분사를 형용사로', de: 'der bellende Hund', link: ['32'], sub: '관계문을 현재분사 · 과거분사로 바꾸고 어미까지', ask: '관계문을 분사로 바꿔 빈칸에 쓰세요.', input: 1, cur: 1, srcL: '관계문' },
    { id: 'pattr', grp: 'adj', lv: 'C1', ko: '확장된 분사 수식어', de: 'zu lösende Probleme', link: ['41'], sub: '긴 관계문을 분사 수식어로 · zu + 현재분사', ask: '관계문을 분사 수식어로 바꿔 빈칸에 쓰세요.', input: 1, cur: 1, srcL: '관계문', opt: 'ptr' },
    { id: 'psatz', grp: 'adj', lv: 'C1', ko: '분사구문', de: 'In Berlin angekommen, …', link: ['41'], sub: '종속절을 분사로 줄이기 · ehrlich gesagt 같은 굳은 표현', ask: '위 동사를 분사로 바꿔 빈칸을 채우세요.', input: 1, opt: 'psz', srcL: '바꾸기 전', cur: 1 },
    /* 동사 변화와 시제 */
    { id: 'praes', grp: 'verb', lv: 'A1', ko: '현재형', de: 'Präsens', link: ['05'], sub: '규칙 동사 · e 넣기 · 모음이 바뀌는 동사', ask: '동사를 현재형으로 쓰세요.', opt: 'vcls', input: 1 },
    { id: 'modal', grp: 'verb', lv: 'A1', ko: '화법조동사', de: 'Modalverben', link: ['10'], sub: 'können · müssen · dürfen …의 현재형', ask: '화법조동사를 현재형으로 쓰세요.', input: 1 },
    { id: 'imp', grp: 'verb', lv: 'A1', ko: '명령형', de: 'Imperativ', link: ['05'], sub: 'du · ihr · Sie에게 하는 말', ask: '명령형을 쓰세요.', input: 1 },
    { id: 'trenn', grp: 'verb', lv: 'A1', ko: '분리동사', de: 'Ich stehe um sieben auf.', link: ['11'], sub: '접두어는 문장 끝으로, 화법조동사와는 한 낱말로', ask: '분리동사를 알맞은 꼴로 쓰세요.', input: 1, opt: 'trn', eg: '예: stehe auf', cur: 1 },
    { id: 'perf', grp: 'verb', lv: 'A2', ko: '현재완료', de: 'Perfekt', link: ['12'], sub: 'haben · sein과 과거분사', ask: '보조 동사와 과거분사를 쓰세요.', opt: 'pcls', input: 1 },
    { id: 'praet', grp: 'verb', lv: 'A2', ko: '과거형', de: 'Präteritum', link: ['13'], sub: '규칙 · 불규칙 · 혼합 동사의 과거형', ask: '동사를 과거형으로 쓰세요.', opt: 'tcls', input: 1 },
    { id: 'plusq', grp: 'verb', lv: 'B1', ko: '과거완료', de: 'hatte gegessen', link: ['26'], sub: '과거보다 먼저 일어난 일: hatte · war + 과거분사', ask: '과거완료로 쓰세요.', input: 1, opt: 'ax', eg: '예: hatte gegessen', cur: 1 },
    { id: 'fut', grp: 'verb', lv: 'B1', ko: '미래형', de: 'Ich werde dich anrufen.', link: ['26'], sub: 'werden + 원형: 계획 · 예측 · 짐작', ask: '미래형으로 쓰세요.', input: 1, eg: '예: werde anrufen', cur: 1 },
    /* 접속법 · 수동태 · 부정형 */
    { id: 'k2', grp: 'mod', lv: 'B1', ko: '접속법 II', de: 'Konjunktiv II', link: ['30'], sub: 'wäre · hätte · könnte와 würde + 원형', ask: '접속법 II로 쓰세요.', input: 1 },
    { id: 'k2v', grp: 'mod', lv: 'B1', ko: '접속법 II 과거', de: 'hätte geholfen', link: ['30'], sub: '사실과 다른 지난 일: hätte · wäre + 과거분사', ask: '접속법 II의 과거로 쓰세요.', input: 1, opt: 'ax', eg: '예: hätte geholfen', cur: 1 },
    { id: 'pass', grp: 'mod', lv: 'B1', ko: '수동태', de: 'Passiv', link: ['31'], sub: 'wird · wurde · ist … worden', ask: '수동태로 쓰세요.', opt: 'ptense', input: 1 },
    { id: 'zuinf', grp: 'mod', lv: 'B1', ko: 'zu 부정형', de: 'zu lernen · aufzustehen', link: ['28'], sub: 'zu를 띄어 쓰는 동사와 한 낱말로 쓰는 동사', ask: '동사를 zu 부정형으로 쓰세요.', input: 1, opt: 'zui', cur: 1 },
    { id: 'k1', grp: 'mod', lv: 'B2', ko: '접속법 I', de: 'Konjunktiv I', link: ['33'], sub: '간접 화법: er sei · sie hätten · würden + 원형', ask: '간접 화법(접속법 I)으로 바꿔 쓰세요.', input: 1, cur: 1, srcL: '직접 화법', eg: '예: hätten · würden arbeiten', opt: 'k1t' },
    { id: 'modp', grp: 'mod', lv: 'B2', ko: '화법조동사의 완료', de: 'habe arbeiten müssen', link: ['13', '28', '30'], sub: '원형 둘이 오는 현재완료 · hätte … sollen · lassen', ask: '위 두 동사를 알맞은 꼴로 쓰세요.', input: 1, opt: 'mdp', eg: '예: habe arbeiten müssen', cur: 1 },
    { id: 'vermut', grp: 'mod', lv: 'B2', ko: '추측과 전언의 화법조동사', de: 'muss vergessen haben', link: ['36'], sub: 'muss · dürfte · könnte로 짐작하기 · soll · will로 남의 말 전하기', ask: '위 상황을 보고 주어진 화법조동사로 문장을 완성하세요.', input: 1, cur: 1, srcL: '상황', eg: '예: muss vergessen haben', opt: 'vrm' },
    { id: 'passx', grp: 'mod', lv: 'C1', ko: '수동의 확장과 대체', de: 'lässt sich lösen', link: ['42'], sub: 'sich lassen · sein + zu · -bar · 접속법 II 수동 · bekommen', ask: '같은 뜻이 되게 빈칸을 채우세요.', opt: 'pxt', input: 1, cur: 1, srcL: '바꾸기 전', eg: '빈칸에 들어갈 말을 모두 쓰세요.' },
    { id: 'modx', grp: 'mod', lv: 'C1', ko: '화법조동사 바꿔 쓰기', de: 'ist in der Lage zu lösen', link: ['43'], sub: 'können · müssen · dürfen …을 격식 있는 표현으로', ask: '위 표현을 써서 같은 뜻으로 바꿔 쓰세요.', input: 1, opt: 'mdx', srcL: '바꾸기 전', eg: '빈칸에 들어갈 말을 차례로 쓰세요.', cur: 1 }
  ];
  var BY = {};
  DRILLS.forEach(function (d) { BY[d.id] = d; });
  var GROUPS = [
    { id: 'art', ko: '관사와 대명사', de: 'Artikel · Pronomen' },
    { id: 'np', ko: '명사와 전치사', de: 'Nomen · Präpositionen · Nominalstil' },
    { id: 'adj', ko: '형용사와 분사', de: 'Adjektive · Partizipien' },
    { id: 'verb', ko: '동사 변화와 시제', de: 'Konjugation · Tempus' },
    { id: 'mod', ko: '접속법 · 수동태 · 부정형', de: 'Konjunktiv · Passiv · Infinitiv' }
  ];
  var LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  /* 범위 고르기: 연습마다 켜고 끄는 묶음. 하나도 켜지 않으면 모두 냅니다 */
  var OPTS = {
    case: [{ k: 'N', ko: '1격' }, { k: 'G', ko: '2격' }, { k: 'D', ko: '3격' }, { k: 'A', ko: '4격' }],
    vcls: [{ k: 'reg', ko: '규칙' }, { k: 't', ko: 'e 넣기 · -t만' }, { k: 'vc', ko: '모음 변화' }, { k: 'irr', ko: 'sein · haben …' }],
    pcls: [{ k: 'h', ko: 'haben' }, { k: 's', ko: 'sein' }, { k: 'reg', ko: '규칙' }, { k: 'str', ko: '불규칙 · 혼합' }, { k: 'sep', ko: '분리동사' }, { k: 'insep', ko: '비분리 · -ieren' }],
    tcls: [{ k: 'reg', ko: '규칙' }, { k: 'str', ko: '불규칙' }, { k: 'mix', ko: '혼합' }, { k: 'aux', ko: 'sein · haben · 화법조동사' }],
    ptense: [{ k: 'prs', ko: '현재' }, { k: 'prt', ko: '과거' }, { k: 'prf', ko: '현재완료' }, { k: 'mod', ko: 'müssen +' }, { k: 'mpt', ko: 'musste +' }, { k: 'zst', ko: '상태수동' }],
    pxt: [{ k: 'lassen', ko: 'sich lassen' }, { k: 'zu', ko: 'sein + zu' }, { k: 'bar', ko: '-bar' }, { k: 'k2', ko: '접속법 II 수동' }, { k: 'bek', ko: 'bekommen' }],
    /* 아래는 미리 만든 문항(cur)의 범위: k 는 칸 이름의 첫 마디 */
    dst: [{ k: 'N', ko: '1격' }, { k: 'D', ko: '3격' }, { k: 'A', ko: '4격' }, { k: 'wf', ko: 'was für ein' }],
    cas3: [{ k: 'N', ko: '1격' }, { k: 'D', ko: '3격' }, { k: 'A', ko: '4격' }],
    cas2: [{ k: 'D', ko: '3격' }, { k: 'A', ko: '4격' }],
    dwo: [{ k: 'da', ko: 'da(r)-' }, { k: 'wo', ko: 'wo(r)-' }, { k: 'pd', ko: '전치사 + 대명사' }, { k: 'pw', ko: '전치사 + wen · wem' }],
    plu: [{ k: 'e', ko: '-e' }, { k: 'n', ko: '-(e)n' }, { k: 'er', ko: '-er' }, { k: 's', ko: '-s' }, { k: '0', ko: '어미 없음' }, { k: 'dat', ko: '3격 복수' }],
    prp: [{ k: 'A', ko: '4격 전치사' }, { k: 'D', ko: '3격 전치사' }, { k: 'k', ko: 'zum · zur · beim · vom' }],
    wdir: [{ k: 'wo', ko: '위치 · 3격' }, { k: 'wohin', ko: '방향 · 4격' }, { k: 'k', ko: 'im · ins · am · ans' }],
    ngn: [{ k: 'g', ko: '2격' }, { k: 'n', ko: 'n-변화 명사' }],
    nbl: [{ k: 'ung', ko: '-ung' }, { k: 'heit', ko: '-heit · -keit' }, { k: 'e', ko: '-e' }, { k: 'stamm', ko: '어간으로' }, { k: 'er', ko: '-er · -erin' }],
    nmt: [{ k: 'temp', ko: '시간' }, { k: 'kaus', ko: '이유' }, { k: 'konz', ko: '양보' }, { k: 'kond', ko: '조건' }, { k: 'zweck', ko: '목적 · 방법' }, { k: 'dass', ko: 'dass 문장' }],
    gx: [{ k: 'v', ko: '동사' }, { k: 'a', ko: '형용사' }, { k: 'p', ko: '전치사' }, { k: 'r', ko: '관용 표현' }],
    ort: [{ k: 'te', ko: '-te' }, { k: 'ste', ko: '-ste' }, { k: 'irr', ko: '불규칙' }],
    kmp: [{ k: 'k', ko: '비교급' }, { k: 's', ko: '최상급' }],
    ajn: [{ k: 'w', ko: '정관사 뒤' }, { k: 'm', ko: 'ein · mein 뒤' }, { k: 's', ko: '관사 없이' }, { k: 'etw', ko: 'etwas · nichts 뒤' }],
    ptr: [{ k: 'I', ko: '현재분사' }, { k: 'II', ko: '과거분사' }, { k: 'G', ko: 'zu + 현재분사' }],
    psz: [{ k: 'I', ko: '현재분사' }, { k: 'II', ko: '과거분사' }, { k: 'fix', ko: '굳은 표현' }],
    trn: [{ k: 'h', ko: '평서문' }, { k: 'vc', ko: '모음 변화' }, { k: 'f', ko: '의문문' }, { k: 'm', ko: '화법조동사와 함께' }],
    ax: [{ k: 'h', ko: 'haben' }, { k: 's', ko: 'sein' }],
    zui: [{ k: 'reg', ko: 'zu + 원형' }, { k: 'sep', ko: '분리동사' }, { k: 'insep', ko: '비분리 · -ieren' }, { k: 'um', ko: 'um · ohne · statt … zu' }],
    k1t: [{ k: 'prs', ko: '지금 일' }, { k: 'perf', ko: '지난 일' }, { k: 'fut', ko: '앞으로의 일' }],
    mdp: [{ k: 'pf', ko: '현재완료' }, { k: 'k2', ko: '접속법 II 과거' }, { k: 'neb', ko: '종속절' }, { k: 'las', ko: 'lassen' }],
    vrm: [{ k: 'muss', ko: 'muss' }, { k: 'dürfte', ko: 'dürfte' }, { k: 'könnte', ko: 'könnte' }, { k: 'kann', ko: 'kann nicht' }, { k: 'wird', ko: 'wird' }, { k: 'soll', ko: 'soll' }, { k: 'will', ko: 'will' }],
    mdx: [{ k: 'können', ko: 'können' }, { k: 'müssen', ko: 'müssen' }, { k: 'dürfen', ko: 'dürfen' }, { k: 'sollen', ko: 'sollen' }, { k: 'wollen', ko: 'wollen' }]
  };
  var PASS_SUBJ = {
    bauen: ['das Haus', 'die Häuser'], reparieren: ['das Auto', 'die Autos'], schreiben: ['der Brief', 'die Briefe'],
    öffnen: ['die Tür', 'die Türen'], schließen: ['das Fenster', 'die Fenster'], putzen: ['die Wohnung', 'die Fenster'],
    kochen: ['das Essen', 'die Kartoffeln'], verkaufen: ['das Auto', 'die Bücher'], einladen: ['der neue Kollege', 'die Gäste'],
    abholen: ['das Kind', 'die Kinder'], bezahlen: ['die Rechnung', 'die Rechnungen'], waschen: ['das Auto', 'die Hemden'],
    renovieren: ['die Schule', 'die Wohnungen'], organisieren: ['das Fest', 'die Kurse'], erklären: ['die Regel', 'die Regeln'],
    übersetzen: ['der Text', 'die Texte'], finden: ['der Schlüssel', 'die Schlüssel']
  };
  var PTENSE = ['prs', 'prt', 'prf', 'mod', 'mpt', 'zst'];
  var PTENSE_KO = { prs: '현재', prt: '과거', prf: '현재완료', mod: 'müssen +', mpt: 'musste +', zst: '상태수동' };
  /* 상태수동(ist geöffnet)으로 말하기 어색한 동사 */
  var NO_ZST = ['abholen', 'finden', 'erklären'];

  /* ───── 도우미 ───── */
  function rng(seed) {   /* mulberry32: 같은 씨앗이면 같은 문항(검사용) */
    var a = (seed >>> 0) || 1;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function pick(R, a) { return a[Math.floor(R() * a.length)]; }
  function shuffle(R, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function alts(s) { return String(s).split('|'); }
  function first(s) { return alts(s)[0]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function de(s) { return '<span lang="de">' + esc(s) + '</span>'; }
  /* 답 비교: 대소문자 · 앞뒤 빈칸 · 쉼표 · 줄임표 · 끝의 ! . ? 무시, ä ö ü ß 대신 ae oe ue ss로 써도 같게 */
  function norm(s) {
    return String(s || '').replace(/[’‘`´]/g, "'").replace(/[,;…]|\.{2,}/g, ' ').replace(/[!.?。]+\s*$/, '').replace(/\s+/g, ' ').trim().toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  }
  function join(parts, fills) {
    return parts.map(function (p) { return typeof p === 'string' ? p : fills[p.b]; }).join('');
  }
  function mergeStr(parts) {
    var out = [];
    parts.forEach(function (p) {
      if (p === '') return;
      if (typeof p === 'string' && typeof out[out.length - 1] === 'string') out[out.length - 1] += p;
      else out.push(p);
    });
    return out;
  }

  /* 명사의 격 형태 */
  function nform(n, c, num) {
    if (num === 'p') {
      var b = n.pl;
      if (c === 'D' && !/[ns]$/.test(b)) b += 'n';
      return b;
    }
    if (c === 'N') return n.w;
    if (n.nd) return n.nd;
    return c === 'G' ? n.gen : n.w;
  }
  function gkey(n, num) { return num === 'p' ? 'p' : n.g; }
  function countable(n) { return n.g !== 'p' && !!n.pl; }
  function isMass(n) { return n.g !== 'p' && !n.pl; }
  /* 틀이 정한 형용사가 있으면 그중에서만 (trotz 뒤에는 schlecht · kalt …) */
  function adjFor(t, n) {
    return n.adj.filter(function (a) { return (!t.adj || t.adj.indexOf(a) >= 0) && (!t.adjno || t.adjno.indexOf(a) < 0); });
  }
  /* 사람 명사의 쓰임: 가족은 ein · kein과 함께 Ich habe … 에서만(eine Tochter …), 대중교통과 Herr · Junge · Mädchen · Leute는 소유관사와 쓰지 않음
     (mein Mädchen · meine Leute는 「내 여자 친구 · 우리 식구」 같은 다른 뜻이 되기 쉬움) */
  var PUBLIC = ['Bus', 'Zug', 'Taxi', 'Straßenbahn', 'U-Bahn'];
  var NO_POSS = ['Herr', 'Junge', 'Mädchen', 'Leute'];
  function kindOK(t, n, kind) {
    if ((kind === 'ein' || kind === 'kein') && n.cats.indexOf('family') >= 0 && t.id !== 'a-habe') return false;
    if (kind === 'dies' && n.cats.indexOf('family') >= 0) return false;
    if (kind === 'poss' && (PUBLIC.indexOf(n.w) >= 0 || NO_POSS.indexOf(n.w) >= 0)) return false;
    return true;
  }
  function nounOK(t, n) {
    if (t.only && t.only.indexOf(n.w) < 0) return false;
    if (t.no && t.no.indexOf(n.w) >= 0) return false;
    if (t.also && t.also.indexOf(n.w) >= 0) return true;
    if (t.cats[0] === '*') return true;
    for (var i = 0; i < n.cats.length; i++) if (t.cats.indexOf(n.cats[i]) >= 0) return true;
    return false;
  }
  /* 이 틀 · 관사로 쓸 수 있는 수(단수 sg · 복수 p) */
  function numsFor(n, t, kind) {
    if (n.g === 'p') return t.pl && kind !== 'ein' && !(kind === 'kein' && (n.w === 'Eltern' || n.w === 'Leute')) ? ['p'] : [];
    var out = [];
    var sg = !!t.sg, pl = !!t.pl && !!n.pl;
    /* 한 사람뿐인 가족(Vater · Mutter)과 남편 · 아내(소유관사와 함께 쓴 Mann · Frau)는 단수만 */
    if (n.w === 'Vater' || n.w === 'Mutter' || (kind === 'poss' && (n.w === 'Mann' || n.w === 'Frau'))) pl = false;
    if (kind === 'ein') { pl = false; sg = sg && countable(n); }
    if (kind === 'none') sg = sg && isMass(n);
    if (kind === 'dies' && isMass(n) && t.c === 'G') sg = false;
    if (sg) out.push('sg');
    if (pl) out.push('p');
    return out;
  }
  /* 관사를 고르는 문항(정관사 · kein · 소유관사)에서 단수로도 복수로도 읽히는 명사: 문장과 명사 꼴이 같은데 관사(끝)만 다르면
     두 답이 모두 맞으므로 그 칸에는 내지 않습니다(dem · den Jungen, das · die Fenster, des · der Taxis …, 2027.01.01).
     1격은 동사의 수(ist · sind)가 갈라 주고, ein은 복수가 없어서 그대로 둡니다 */
  function twoWay(t, n, num, kind) {
    if (t.c === 'N' || kind === 'ein' || n.g === 'p' || !n.pl) return false;
    var o = num === 'p' ? 'sg' : 'p', here = num === 'p' ? t.pl : t.sg, there = o === 'p' ? t.pl : t.sg;
    if (there && there !== here) return false;
    if (nform(n, t.c, num) !== nform(n, t.c, o)) return false;
    var tab = kind === 'def' ? DEF : EIN;
    return tab[t.c][gkey(n, num)] !== tab[t.c][gkey(n, o)];
  }

  function artForm(kind, c, gk, owner, word) {
    if (kind === 'def') return DEF[c][gk];
    if (kind === 'dies') return (word || 'dies') + DIES[c][gk];
    if (kind === 'ein') return 'ein' + EIN[c][gk];
    if (kind === 'kein') return 'kein' + EIN[c][gk];
    if (kind === 'poss') return possWith(POSS[owner], EIN[c][gk]);
    return '';
  }
  function possWith(st, e) { if (st === 'euer' && e) st = 'eur'; return st + e; }
  function quantForm(q, c) {
    if (q === 'zwei' || q === 'drei') return q;
    return q.slice(0, -1) + { N: 'e', A: 'e', D: 'en', G: 'er' }[c];
  }
  /* 소유관사의 주인: 틀이 정한 사람(ohne … → mein)만, Mann · Frau(남편 · 아내)에는 한 사람 주인만 */
  function ownersFor(n, t) {
    var a = n.w === 'Mann' || n.w === 'Frau' ? ['ich', 'du', 'er', 'sie3', 'Sie'] : POSS_OWN;
    return t && t.own ? a.filter(function (x) { return t.own.indexOf(x) >= 0; }) : a;
  }

  /* 명사구 문항의 바탕: 틀 · 명사 · 수 · 관사. tg {c, gk}가 있으면 그 격 · 성에 맞는 것만 */
  function frame(R, kinds, cases, needAdj, tg) {
    for (var tries = 0; tries < 60; tries++) {
      var kind = pick(R, kinds);
      var ts = D.tpl.filter(function (t) { return t.arts.indexOf(kind) >= 0 && (tg ? t.c === tg.c : cases.indexOf(t.c) >= 0); });
      if (!ts.length) continue;
      var t = pick(R, ts), cand = [];
      D.nouns.forEach(function (n) {
        if (!nounOK(t, n) || !kindOK(t, n, kind) || (needAdj && !adjFor(t, n).length)) return;
        /* 가족 + 형용사는 소유관사(meinen kleinen Bruder)나 Ich habe einen …에서만: den jungen Sohn · junge Töchter는 어색함 */
        if (needAdj && n.cats.indexOf('family') >= 0 && (kind === 'def' || kind === 'dies' || kind === 'none')) return;
        numsFor(n, t, kind).forEach(function (num) {
          if (!needAdj && twoWay(t, n, num, kind)) return;   /* 관사가 빈칸인 연습만: 형용사 연습은 관사가 수를 보여 줌 */
          if (!tg || gkey(n, num) === tg.gk) cand.push([n, num]);
        });
      });
      if (!cand.length) continue;
      var x = pick(R, cand);
      return { t: t, n: x[0], num: x[1], kind: kind, c: t.c, gk: gkey(x[0], x[1]) };
    }
    return null;
  }
  /* 틀 문장의 {NP} 자리에 조각을 넣습니다. 문장 첫머리면 첫 글자를 대문자로 */
  function fillNP(f, np) {
    var text = f.num === 'p' ? f.t.pl : f.t.sg;
    var i = text.indexOf('{NP}'), start = i === 0;
    var parts = [text.slice(0, i)];
    np.forEach(function (p, k) { parts.push(k === 0 && start && typeof p === 'string' ? cap(p) : p); });
    parts.push(text.slice(i + 4));
    return { parts: mergeStr(parts), start: start };
  }

  /* 풀이에 쓰는 문장. 독일어 낱말 바로 뒤에는 조사를 붙이지 않습니다(받침을 알 수 없으므로 괄호 · 쌍점 · 화살표로) */
  function nounLine(n, num) {
    if (num === 'p') return '명사 ' + de(n.pl) + ' → 복수' + (n.g === 'p' ? '(늘 복수로만 써요)' : '');
    return '명사 ' + de(n.w) + ' → ' + GK[n.g] + (isMass(n) ? '(셀 수 없는 명사)' : '');
  }
  function nounNote(n, c, num) {
    if (num === 'sg' && n.nd && c !== 'N') return 'n-변화 명사: 1격이 아니면 명사에도 -(e)n이 붙어요 → ' + de(n.nd);
    if (num === 'p' && c === 'D' && !/[ns]$/.test(n.pl)) return '3격 복수: 명사 끝에 -n을 더해요 → ' + de(nform(n, 'D', 'p'));
    if (num === 'sg' && c === 'G' && n.g !== 'f' && n.gen !== n.w) return '2격 남성 · 중성: 명사 끝에 -(e)s를 더해요 → ' + de(n.gen);
    return '';
  }
  function col(tab, gk, c, pre) { return CASES.map(function (k) { return [CK[k], (pre || '') + tab[k][gk], k === c]; }); }
  function cueOf(own) { var P = D.pron[own]; return { de: P[0], ko: P[1] }; }

  /* ───── 관사 연습 ───── */
  function genArt(R, d, o, tg) {
    var f = frame(R, ['def'], o.cases, false, tg && { c: tg[0], gk: tg[1] });
    if (!f) return null;
    var ans = DEF[f.c][f.gk];
    var fr = fillNP(f, [{ b: 0 }, ' ' + nform(f.n, f.c, f.num)]);
    var why = [esc(f.t.why), nounLine(f.n, f.num), GK[f.gk] + ' · ' + CK[f.c] + ' 정관사 → ' + de(ans)];
    var nn = nounNote(f.n, f.c, f.num); if (nn) why.push(nn);
    return {
      parts: fr.parts, fills: [fr.start ? cap(ans) : ans], ans: ans, pad: ['der', 'die', 'das', 'den', 'dem', 'des'],
      why: why, table: { h: '정관사 · ' + GK[f.gk], rows: col(DEF, f.gk, f.c) },
      cell: f.c + '|' + f.gk, sig: f.t.id + '|' + f.n.w + '|' + f.num,
      meta: { k: 'np', kind: 'def', c: f.c, g: f.gk, n: f.n.w, num: f.num, tpl: f.t.id, art: ans }
    };
  }
  function genEin(R, d, o, tg) {
    var w = tg ? tg[0] : (R() < 0.5 ? 'ein' : 'kein');
    var f = frame(R, [w], o.cases, false, tg && { c: tg[1], gk: tg[2] });
    if (!f) return null;
    var ans = artForm(w, f.c, f.gk);
    var fr = fillNP(f, [{ b: 0 }, ' ' + nform(f.n, f.c, f.num)]);
    var e = EIN[f.c][f.gk];
    var why = [esc(f.t.why), nounLine(f.n, f.num), GK[f.gk] + ' · ' + CK[f.c] + ' → ' + de(ans) + (e ? '' : '(끝 없음)')];
    if (!e) why.push('남성 1격과 중성 1 · 4격에서는 ' + w + '에 끝이 붙지 않아요.');
    if (w === 'kein' && f.gk === 'p') why.push('kein은 복수에도 써요. 복수의 끝은 정관사 복수(1 · 2 · 3 · 4격 die · der · den · die)와 같아요.');
    if (w === 'ein' && f.c === 'A' && f.gk === 'm') why.push('4격 남성만 1격과 달라요: ein → einen.');
    var nn = nounNote(f.n, f.c, f.num); if (nn) why.push(nn);
    return {
      parts: fr.parts, fills: [fr.start ? cap(ans) : ans], ans: ans, pad: ['', 'e', 'en', 'em', 'er', 'es'].map(function (x) { return w + x; }),
      why: why, table: { h: w + ' · ' + GK[f.gk], rows: col(EIN, f.gk, f.c, w) },
      cell: w + '|' + f.c + '|' + f.gk, sig: w + '|' + f.t.id + '|' + f.n.w + '|' + f.num,
      meta: { k: 'np', kind: w, c: f.c, g: f.gk, n: f.n.w, num: f.num, tpl: f.t.id, art: ans }
    };
  }
  var POSS_MATES = { ich: ['dein', 'unser'], du: ['mein', 'euer'], er: ['ihr'], sie3: ['sein'], wir: ['euer', 'mein'], ihr: ['unser', 'Ihr'], sie6: ['Ihr', 'sein'], Sie: ['ihr', 'euer'] };
  function genPoss(R, d, o, tg) {
    var f = frame(R, ['poss'], o.cases, false, tg && { c: tg[0], gk: tg[1] });
    if (!f) return null;
    var own = pick(R, ownersFor(f.n, f.t));
    var ans = artForm('poss', f.c, f.gk, own), e = EIN[f.c][f.gk];
    var fr = fillNP(f, [{ b: 0 }, ' ' + nform(f.n, f.c, f.num)]);
    /* 보기 여섯: 정답 · 헷갈리는 주인(sein ↔ ihr …)의 같은 끝 · 같은 주인의 다른 끝 */
    var opts = [ans];
    POSS_MATES[own].forEach(function (m) { var x = possWith(m, e); if (opts.indexOf(x) < 0) opts.push(x); });
    shuffle(R, ['', 'e', 'en', 'em', 'er', 'es']).forEach(function (x) { var y = possWith(POSS[own], x); if (opts.length < 6 && opts.indexOf(y) < 0) opts.push(y); });
    var cue = cueOf(own);
    var why = [esc(f.t.why), nounLine(f.n, f.num),
      cue.de + (cue.ko ? '(' + cue.ko + ')' : '') + '의 소유관사 → ' + de(POSS[own]) + ' · ' + GK[f.gk] + ' ' + CK[f.c] + '의 끝 → ' + (e ? de('-' + e) : '없음') + ' · 합쳐서 ' + de(ans)];
    if (own === 'er' || own === 'sie3') why.push('주인이 남성이면 sein, 여성이나 복수면 ihr. 뒤에 오는 명사의 성과는 상관없어요.');
    if (own === 'ihr' && e) why.push('euer 뒤에 끝이 붙으면 가운데 e가 빠져요 → ' + de('eure · euren · eurem · eurer'));
    if (own === 'Sie') why.push('존칭 Sie의 소유관사는 대문자로 써요 → ' + de('Ihr'));
    var nn = nounNote(f.n, f.c, f.num); if (nn) why.push(nn);
    return {
      parts: fr.parts, fills: [fr.start ? cap(ans) : ans], ans: ans, pad: shuffle(R, opts), cue: cue.de, cueKo: cue.ko,
      why: why,
      table: { h: POSS[own] + '- · ' + GK[f.gk], rows: CASES.map(function (k) { return [CK[k], possWith(POSS[own], EIN[k][f.gk]), k === f.c]; }) },
      cell: f.c + '|' + f.gk, sig: own + '|' + f.t.id + '|' + f.n.w + '|' + f.num,
      meta: { k: 'np', kind: 'poss', own: own, c: f.c, g: f.gk, n: f.n.w, num: f.num, tpl: f.t.id, art: ans }
    };
  }

  var PRON_MATES = { ich: ['du', 'wir'], du: ['ich', 'ihr'], er: ['sie3', 'sie6'], sie3: ['er', 'sie6', 'Sie'], es: ['er', 'sie3'], wir: ['ihr', 'sie6'], ihr: ['wir', 'sie6', 'Sie'], sie6: ['Sie', 'sie3', 'er'], Sie: ['sie6', 'ihr'] };
  function genPron(R, d, o, tg) {
    var c = tg && tg[1], who = tg && tg[0];
    var ts = D.pronT.filter(function (t) { return (!c || t.c === c) && (!who || t.ex.indexOf(who) < 0); });
    if (!ts.length) return null;
    var t = pick(R, ts);
    if (!who) who = pick(R, PRON_KEYS.filter(function (k) { return t.ex.indexOf(k) < 0; }));
    var P = D.pron[who], ans = t.c === 'A' ? P[3] : P[4];
    var i = t.t.indexOf('{P}');
    var parts = mergeStr([t.t.slice(0, i), { b: 0 }, t.t.slice(i + 3)]);
    var opts = [];
    [P[2], P[3], P[4]].forEach(function (x) { if (opts.indexOf(x) < 0) opts.push(x); });
    PRON_MATES[who].forEach(function (r) { var Q = D.pron[r]; [Q[3], Q[4]].forEach(function (x) { if (opts.length < 6 && opts.indexOf(x) < 0) opts.push(x); }); });
    var why = [esc(t.why), P[0] + (P[1] ? '(' + P[1] + ')' : '') + ' → ' + CK[t.c] + ' ' + de(ans)];
    if (who === 'er' && t.c === 'A') why.push('er의 4격만 모양이 크게 달라요: er → ihn.');
    if (who === 'sie3' && t.c === 'D') why.push('그녀(sie)의 3격 → ihr. 너희(ihr)와 모양이 같아요.');
    if (who === 'sie6' && t.c === 'D') why.push('그들(sie)의 3격 → ihnen. 존칭 Sie의 3격 → Ihnen.');
    return {
      parts: parts, fills: [i === 0 ? cap(ans) : ans], ans: ans, pad: shuffle(R, opts), cue: P[0], cueKo: P[1],
      why: why,
      table: { h: P[0] + (P[1] ? '(' + P[1] + ')' : ''), rows: [['1격', P[2], false], ['3격', P[4], t.c === 'D'], ['4격', P[3], t.c === 'A']] },
      cell: who + '|' + t.c, sig: t.t + '|' + who, meta: { k: 'pron', who: who, c: t.c, t: t.t }
    };
  }

  function genRefl(R, d, o, tg) {
    var c = tg && tg[0], pi = tg ? +tg[1] : -1;
    var ts = D.reflT.filter(function (t) { return !c || t.c === c; });
    var t = pick(R, ts);
    var s = pick(R, SUBJ.filter(function (x) { return pi < 0 || x.i === pi; }));
    var v = D.verbs[t.v];
    var sp = v.prs[s.i].split(' ');
    var ans = REFL[t.c][s.i];
    var txt = t.t.replace('{S}', cap(s.de)).replace('{V}', sp[0]).replace(' {P}', sp[1] ? ' ' + sp[1] : '');
    var i = txt.indexOf('{R}');
    var why = [t.c === 'D' ? '문장에 다른 4격 목적어가 있어서 재귀대명사는 3격이에요.' : t.why ? esc(t.why) : '다른 4격 목적어가 없으면 재귀대명사는 4격이에요.',
      PK[s.i] + '의 재귀대명사 → 3격 ' + de(REFL.D[s.i]) + ' · 4격 ' + de(REFL.A[s.i])];
    if (s.i === 2 || s.i === 5) why.push('3인칭과 존칭 Sie의 재귀대명사는 3격 · 4격 모두 sich예요.');
    else if (s.i === 3 || s.i === 4) why.push('wir · ihr의 재귀대명사는 3격과 4격이 같아요(uns · euch).');
    return {
      parts: mergeStr([txt.slice(0, i), { b: 0 }, txt.slice(i + 3)]), fills: [ans], ans: ans,
      pad: ['mir', 'mich', 'dir', 'dich', 'sich', 'uns', 'euch'], cueTag: s.tag,
      why: why,
      table: { h: PK[s.i], rows: [['3격', REFL.D[s.i], t.c === 'D'], ['4격', REFL.A[s.i], t.c === 'A']] },
      cell: t.c + '|' + s.i, sig: t.t + '|' + t.v + '|' + s.i, meta: { k: 'refl', c: t.c, i: s.i, v: t.v, subj: s.de }
    };
  }

  function genRel(R, d, o, tg) {
    var c = tg && tg[0], g = tg && tg[1];
    var ts = D.relT.filter(function (t) { return !c || t.c === c; });
    for (var tries = 0; tries < 30; tries++) {
      var t = pick(R, ts), cand = [];
      D.nouns.forEach(function (n) {
        if (t.only.length && t.only.indexOf(n.w) < 0) return;
        var ok = false;
        for (var i = 0; i < n.cats.length; i++) if (t.cats.indexOf(n.cats[i]) >= 0) ok = true;
        if (!ok) return;
        var nums = n.g === 'p' ? (t.pl ? ['p'] : []) : ['sg'].concat(t.pl && n.pl ? ['p'] : []);
        nums.forEach(function (num) { if (!g || gkey(n, num) === g) cand.push([n, num]); });
      });
      if (!cand.length) continue;
      var x = pick(R, cand), n = x[0], num = x[1], gk = gkey(n, num);
      var ant = DEF.N[gk] + ' ' + (num === 'p' ? n.pl : n.w);
      var src = num === 'p' ? t.pl : t.sg;
      var txt = src.replace('{ANT}', ant);
      var ans = REL[t.c][gk];
      var k = txt.indexOf('{R}');
      var role = { N: '관계문의 주어', A: '관계문의 4격 목적어', D: '관계문 속 3격', G: '뒤 명사의 주인(~의)' }[t.c];
      var why = ['앞 명사 ' + de(ant) + ' → ' + GK[gk], '관계대명사의 역할 → ' + role + '(' + CK[t.c] + ')', GK[gk] + ' · ' + CK[t.c] + ' → ' + de(ans)];
      var prep = /(?:^|\s)([A-Za-zÄÖÜäöüß]+) \{R\}/.exec(src);
      if (prep) why.push('관계대명사 앞의 전치사 ' + prep[1] + ' → ' + CK[t.c]);
      if (t.c === 'D' && gk === 'p') why.push('3격 복수 관계대명사는 정관사(den)와 달라요 → ' + de('denen'));
      if (t.c === 'G') why.push('2격: 남성 · 중성 → ' + de('dessen') + ', 여성 · 복수 → ' + de('deren'));
      return {
        parts: mergeStr([txt.slice(0, k), { b: 0 }, txt.slice(k + 3)]), fills: [ans], ans: ans,
        pad: ['der', 'die', 'das', 'den', 'dem', 'dessen', 'deren', 'denen'],
        why: why, table: { h: '관계대명사 · ' + GK[gk], rows: col(REL, gk, t.c) },
        cell: t.c + '|' + gk, sig: t.sg + '|' + n.w + '|' + num, meta: { k: 'rel', c: t.c, g: gk, n: n.w, num: num }
      };
    }
    return null;
  }

  /* ───── 형용사 어미 ───── */
  var DECL_KINDS = { w: ['def', 'def', 'dies'], m: ['ein', 'kein', 'poss'], s: ['none'] };
  function genAdj(R, d, o, tg) {
    var decl = tg ? tg[0] : (d.decl === 'x' ? pick(R, ['w', 'm', 's']) : d.decl);
    var f = frame(R, DECL_KINDS[decl], o.cases, true, tg && { c: tg[1], gk: tg[2] });
    if (!f) return null;
    var adj = pick(R, adjFor(f.t, f.n));
    var end = DECL[decl][f.c][f.gk];
    var own = null, art = '', word = null, q = null;
    if (f.kind === 'dies') { word = pick(R, f.gk === 'p' ? (f.t.all ? ['dies', 'all'] : ['dies']) : (f.t.jed ? ['dies', 'dies', 'jed'] : ['dies'])); art = artForm('dies', f.c, f.gk, null, word); }
    else if (f.kind === 'poss') { own = pick(R, ownersFor(f.n, f.t)); art = artForm('poss', f.c, f.gk, own); }
    else if (f.kind === 'none') { if (f.num === 'p' && R() < 0.4) { q = pick(R, f.c === 'G' ? ['viele', 'einige'] : D.quant); art = quantForm(q, f.c); } }
    else art = artForm(f.kind, f.c, f.gk);
    var np = (art ? [art + ' '] : []).concat([adj, { b: 0 }, ' ' + nform(f.n, f.c, f.num)]);
    var fr = fillNP(f, np);
    var aw = art ? '관사 ' + de(art) : '관사 없음';
    var why = [esc(f.t.why), nounLine(f.n, f.num)];
    if (decl === 'w') {
      why.push(aw + ' → 약변화. 관사에서 격과 성을 이미 알 수 있어서 형용사에는 -e나 -en만 붙여요.');
      why.push('약변화 -e: 1격 남성 · 여성 · 중성, 4격 여성 · 중성. 나머지는 모두 -en.');
    } else if (decl === 'm') {
      if ((f.c === 'N' && (f.gk === 'm' || f.gk === 'n')) || (f.c === 'A' && f.gk === 'n')) {
        why.push(aw + ' → 혼합변화. 이 관사에는 끝이 없어서 형용사 어미로 ' + GK[f.gk] + '을 나타내요(' + (f.gk === 'm' ? 'der → -er' : 'das → -es') + ').');
      } else {
        why.push(aw + ' → 혼합변화. 관사에서 격과 성을 알 수 있는 칸이라서 약변화와 같아요.');
      }
      why.push('혼합변화는 남성 1격 -er, 중성 1 · 4격 -es만 약변화와 달라요.');
    } else {
      if (q) why.push(de(q) + ' 같은 수량사 뒤에서도 관사가 없을 때처럼 강변화예요.');
      else why.push(aw + ' → 강변화. 형용사에 정관사의 끝글자를 붙여요.');
      if (f.c === 'G' && (f.gk === 'm' || f.gk === 'n')) why.push('예외: 2격 남성 · 중성은 명사의 -(e)s에서 격을 알 수 있어서 형용사는 -en이에요.');
      else why.push(GK[f.gk] + ' · ' + CK[f.c] + ' 정관사 ' + de(DEF[f.c][f.gk]) + ' → 형용사 어미 ' + de('-' + end));
    }
    var nn = nounNote(f.n, f.c, f.num); if (nn) why.push(nn);
    return {
      parts: fr.parts, fills: [end], ans: end, pad: ['e', 'en', 'em', 'er', 'es'], padPre: '-',
      why: why,
      table: { h: DECL_KO[decl] + ' · ' + GK[f.gk], rows: col(DECL[decl], f.gk, f.c, '-') },
      cell: decl + '|' + f.c + '|' + f.gk, sig: f.t.id + '|' + f.n.w + '|' + f.num + '|' + decl + '|' + f.kind,
      meta: { k: 'adj', decl: decl, kind: f.kind, art: art, adj: adj, c: f.c, g: f.gk, n: f.n.w, num: f.num, tpl: f.t.id, q: q, own: own }
    };
  }

  /* ───── 동사 ───── */
  var VCACHE = {};
  function verbsFor(use) { return VCACHE[use] || (VCACHE[use] = Object.keys(D.verbs).filter(function (k) { return D.verbs[k].use.indexOf(use) >= 0; })); }
  function paradigm(forms, hi, skip) { return forms.map(function (f, i) { return [PK[i], first(f), i === hi, skip && skip.indexOf(i) >= 0]; }); }
  function subjOf(R, i, allow) {
    return pick(R, SUBJ.filter(function (s) { return (i < 0 || s.i === i) && (!allow || allow.indexOf(s.i) >= 0); }));
  }
  function stemOf(inf) { return inf.replace(/(e?n)$/, ''); }
  function textItem(o) {
    o.input = 'text';
    o.full = o.full || [[o.alts, join(o.parts, o.fills)]];
    return o;
  }

  var PRS_KO = { reg: '규칙 동사', t: 'e 넣기', s: '-s · -ß · -z 어간', vc: '모음 변화', irr: '불규칙' };
  function prsCls(v) {
    if (v.cls === 'irr') return 'irr';
    if (v.cls === 'mod') return 'mod';
    if (v.vc) return 'vc';
    if (v.t) return 't';
    if (v.s) return 's';
    return 'reg';
  }
  function genPraes(R, d, o, tg, modal) {
    var want = tg ? tg[0] : null, pi = tg ? +tg[1] : -1;
    var vs = verbsFor('praes').filter(function (k) {
      var c = prsCls(D.verbs[k]);
      if (modal) return c === 'mod' && (!want || k === want);
      if (c === 'mod') return false;
      if (want) return c === want;
      return !o.vcls || !o.vcls.length || o.vcls.indexOf(c === 's' ? 't' : c) >= 0;
    });
    if (!vs.length) return null;
    var inf = pick(R, vs), v = D.verbs[inf], c = prsCls(v);
    var s = subjOf(R, pi);
    var ans = v.prs[s.i];
    var why = [];
    if (c === 'reg') why.push('규칙 동사: 어간 ' + de(stemOf(inf) + '-') + ' + 인칭어미(-e · -st · -t · -en · -t · -en)');
    if (c === 't') why.push('어간이 -t · -d로 끝나거나 öffn- · rechn-처럼 자음 + n · m으로 끝나면(l · r · h 뒤는 빼고) du · er · ihr의 어미 앞에 e를 넣어요 → ' + de(v.prs[1]) + ' · ' + de(v.prs[2]) + ' · ' + de(v.prs[4]));
    if (c === 's') why.push('어간이 -s · -ß · -z로 끝나면 du에는 -t만 붙여요 → ' + de(v.prs[1]));
    if (c === 'vc') why.push('du · er에서만 모음이 바뀌어요(' + esc(v.vc) + ') → ' + de(v.prs[1]) + ' · ' + de(v.prs[2]) + '. 나머지는 원형의 모음 그대로예요.');
    if (c === 'irr') why.push(inf + ' → 불규칙 동사. 변화표를 통째로 외워요.');
    if (c === 'mod') {
      why.push((inf === 'möchten' ? 'möchten: ich와 er · sie · es의 형태가 같아요 → ' : '화법조동사: ich와 er · sie · es의 형태가 같고 어미가 없어요 → ') + de(v.prs[0]));
      if (v.prs[0].charAt(1) !== inf.charAt(1) && inf !== 'möchten') why.push('단수(ich · du · er)에서 모음이 바뀌고 복수는 원형 모음 그대로예요.');
      if (/(^|\s)[a-zäöüß]+en$/.test(v.ctx || '')) why.push('함께 쓰는 본동사는 원형으로 문장 끝에 와요.');
    }
    return textItem({
      parts: mergeStr([cap(s.de) + ' ', { b: 0 }, (v.ctx ? ' ' + v.ctx : '') + '.']), fills: [first(ans)], ans: first(ans), alts: alts(ans),
      cue: inf, cueKo: v.ko, cueTag: s.tag, why: why, para: { h: inf + ' · 현재', rows: paradigm(v.prs, s.i) },
      cell: (modal ? inf : c) + '|' + s.i, sig: inf + '|' + s.i + '|' + s.de, meta: { k: 'prs', v: inf, i: s.i, subj: s.de }
    });
  }

  var IMP_T = ['du', 'ihr', 'Sie'];
  function impType(inf, v) { return v.vc ? 'vc' : v.sep ? 'sep' : v.cls === 'irr' ? 'irr' : (v.t || /igen$/.test(inf)) ? 't' : 'reg'; }
  var IMP_KO = { vc: '모음 변화', sep: '분리동사', irr: 'sein · haben', t: 'e 붙이기', reg: '규칙' };
  function genImp(R, d, o, tg) {
    var ti = tg ? IMP_T.indexOf(tg[0]) : Math.floor(R() * 3), ty = tg && tg[1];
    var vs = verbsFor('imp').filter(function (k) { return !ty || impType(k, D.verbs[k]) === ty; });
    if (!vs.length) return null;
    var inf = pick(R, vs), v = D.verbs[inf], type = impType(inf, v);
    var form = v.imp[ti], f0 = first(form);
    var parts, fills;
    if (v.sep && v.ictx) {
      var w = f0.split(' '), pre = w.pop();
      parts = [{ b: 0 }, ' ' + v.ictx + ' ', { b: 1 }, '!']; fills = [cap(w.join(' ')), pre];
    } else {
      parts = mergeStr([{ b: 0 }, (v.ictx ? ' ' + v.ictx : '') + '!']); fills = [cap(f0)];
    }
    var why = [];
    if (ti === 0) {
      if (inf === 'sein') why.push('sein의 du 명령형 → ' + de('Sei!'));
      else if (inf === 'haben') why.push('haben의 du 명령형 → ' + de('Hab!') + ' (' + de('Habe!') + '도 맞아요)');
      else if (type === 'vc' && v.vc.charAt(0) === 'e') why.push('e → i(e)로 바뀌는 동사: du 현재형 ' + de(v.prs[1]) + '에서 -st를 빼요 → ' + de(cap(f0) + '!') + ' (끝에 -e를 붙이지 않아요)');
      else if (type === 'vc') why.push('a → ä로 바뀌는 동사도 명령형에는 움라우트가 없어요 → ' + de(cap(f0) + '!'));
      else if (type === 't') why.push('어간이 -t · -d · -ig 등으로 끝나면 -e를 붙여요 → ' + de(cap(f0) + '!'));
      else why.push('du 명령형: 어간만, 주어 없이 → ' + de(cap(f0) + '!') + (alts(form).length > 1 ? ' (-e를 붙여 ' + de(cap(alts(form)[1]) + '!') + '도 맞아요)' : ''));
    } else if (ti === 1) why.push('ihr 명령형: ihr의 현재형 그대로, 주어 없이 → ' + de(cap(f0) + '!'));
    else why.push('Sie 명령형: 원형 + Sie → ' + de(cap(f0) + '!') + (inf === 'sein' ? ' (sein만 seien Sie)' : ''));
    if (v.sep) why.push('분리동사의 접두어(' + v.sep + ')는 문장 끝으로 가요.');
    return textItem({
      parts: parts, fills: fills, ans: f0, alts: alts(form), who: IMP_T[ti],
      cue: inf, cueKo: v.ko, why: why, two: v.sep ? 1 : 0,
      para: { h: inf + ' · 명령형', rows: v.imp.map(function (f, i) { return [IMP_T[i], cap(first(f)) + '!', i === ti]; }) },
      cell: IMP_T[ti] + '|' + type, sig: inf + '|' + ti, meta: { k: 'imp', v: inf, t: ti }
    });
  }

  var PCLS_KO = { reg: '규칙', str: '불규칙', mix: '혼합', sep: '분리동사', insep: '비분리 · -ieren', irr: 'sein · haben · werden' };
  function perfType(v) {
    if (v.sep) return 'sep';
    if (v.insep || v.ieren) return 'insep';
    if (v.cls === 'irr') return 'irr';
    if (v.cls === 'mix') return 'mix';
    if (v.cls === 'str') return 'str';
    return 'reg';
  }
  function genPerf(R, d, o, tg) {
    var vs = verbsFor('perf').filter(function (k) {
      var v = D.verbs[k];
      return !tg || (v.aux === tg[0] && perfType(v) === tg[1]);
    });
    if (!vs.length) return null;
    var inf = pick(R, vs), v = D.verbs[inf], ty = perfType(v);
    var s = subjOf(R, -1);
    var aux = D.aux[v.aux][s.i];
    var why = [];
    var auxN = v.aux === 's' ? 'sein' : 'haben', auxP = aux === auxN ? '' : ' → ' + de(aux);
    if (inf === 'sein' || inf === 'bleiben') why.push(inf + ' → 보조 동사 sein' + auxP);
    else if (v.aux === 's') why.push('장소 이동이나 상태 변화를 나타내는 동사 → 보조 동사 sein' + auxP);
    else why.push('이동 · 상태 변화가 아닌 동사 → 보조 동사 haben' + auxP);
    if (ty === 'reg') why.push('규칙 동사의 과거분사: ge- + 어간 + ' + (v.t ? '-et' : '-t') + ' → ' + de(v.pp));
    if (ty === 'str') why.push('불규칙 동사의 과거분사: 대개 ge- … -en, 모음이 바뀌기도 해요 → ' + de(v.pp));
    if (ty === 'mix') why.push('혼합 동사의 과거분사: 모음이 바뀌고 -t로 끝나요 → ' + de(v.pp));
    if (ty === 'sep') why.push('분리동사: 접두어 뒤에 ge-가 들어가요 → ' + de(v.pp));
    if (ty === 'insep') why.push(v.ieren ? '-ieren 동사: ge-를 붙이지 않아요 → ' + de(v.pp) : '비분리 접두어(be- · ver- · er- · emp- · ent- · ge- · miss- · zer-)이 있으면 ge-를 붙이지 않아요 → ' + de(v.pp));
    if (ty === 'irr') why.push(inf + '의 과거분사 → ' + de(v.pp));
    why.push('보조 동사는 둘째 자리, 과거분사는 문장 끝.');
    return textItem({
      parts: mergeStr([cap(s.de) + ' ', { b: 0 }, ' ' + v.pctx + ' ', { b: 1 }, '.']), fills: [aux, v.pp], ans: aux + ' ' + v.pp, alts: [aux + ' ' + v.pp],
      cue: inf, cueKo: v.ko, cueTag: s.tag, why: why, two: 1,
      para: { h: inf + ' · 현재완료', rows: D.aux[v.aux].map(function (a, i) { return [PK[i], a + ' … ' + v.pp, i === s.i]; }) },
      cell: v.aux + '|' + ty, sig: inf + '|' + s.i + '|' + s.de, meta: { k: 'perf', v: inf, i: s.i, subj: s.de }
    });
  }

  var TCLS_KO = { reg: '규칙', str: '불규칙', mix: '혼합', aux: 'sein · haben · 화법조동사' };
  function prtType(v) {
    if (v.cls === 'irr' || v.cls === 'mod') return 'aux';
    if (v.cls === 'mix') return 'mix';
    if (v.cls === 'str') return 'str';
    return 'reg';
  }
  function genPraet(R, d, o, tg) {
    var want = tg && tg[0], pi = tg ? +tg[1] : -1;
    var vs = verbsFor('praet').filter(function (k) {
      var v = D.verbs[k];
      if (want && prtType(v) !== want) return false;
      if (pi === 1 || pi === 4) return !v.p2;
      return true;
    });
    if (!vs.length) return null;
    var inf = pick(R, vs), v = D.verbs[inf], ty = prtType(v);
    var s = subjOf(R, pi, v.p2 ? [0, 2, 3, 5] : null);
    var ans = v.prt[s.i];
    var why = [];
    if (ty === 'reg') why.push(v.t ? '어간이 -t · -d 등으로 끝나는 규칙 동사: 어간 + -ete + 어미 → ' + de(v.prt[0]) : '규칙 동사: 어간 + -te + 어미 → ' + de(v.prt[0]) + ' · ' + de(v.prt[3]));
    if (ty === 'str') why.push('불규칙 동사: 과거 어간 ' + de(first(v.prt[0])) + ' + 어미(ich · er 없음, du -st, wir · sie -en, ihr -t)');
    if (ty === 'mix') why.push('혼합 동사: 모음이 바뀌고 -te가 붙어요 → ' + de(inf) + ' → ' + de(v.prt[0]));
    if (ty === 'aux') why.push(v.cls === 'mod' ? '화법조동사의 과거형: 움라우트를 빼고 -te → ' + de(v.prt[0]) : inf + '의 과거형 → ' + de(v.prt[0]) + '. 말할 때도 과거형을 많이 써요.');
    why.push('과거형의 ich와 er · sie · es에는 어미가 없어요 → ' + de(first(v.prt[0])));
    if (v.p2) why.push('du · ihr의 과거형(' + de(first(v.prt[1])) + ' · ' + de(first(v.prt[4])) + ')은 잘 쓰지 않아서 묻지 않아요.');
    return textItem({
      parts: mergeStr([cap(s.de) + ' ', { b: 0 }, (v.ctx ? ' ' + v.ctx : '') + '.']), fills: [first(ans)], ans: first(ans), alts: alts(ans),
      cue: inf, cueKo: v.ko, cueTag: s.tag, why: why, para: { h: inf + ' · 과거', rows: paradigm(v.prt, s.i, v.p2 ? [1, 4] : null) },
      cell: ty + '|' + s.i, sig: inf + '|' + s.i + '|' + s.de, meta: { k: 'prt', v: inf, i: s.i, subj: s.de }
    });
  }

  function k2Kind(v) { return v.k2.syn && v.k2.wuerde ? 'str' : v.k2.syn ? (v.cls === 'mod' ? 'mod' : 'sh') : 'wuerde'; }
  var K2_KO = { sh: 'sein · haben · wissen', mod: '화법조동사', str: '고유 형태 또는 würde', wuerde: 'würde + 원형' };
  function genK2(R, d, o, tg) {
    var vs = verbsFor('k2').filter(function (k) { return !tg || k2Kind(D.verbs[k]) === tg[0]; });
    if (!vs.length) return null;
    var inf = pick(R, vs), v = D.verbs[inf], kind = k2Kind(v), k = v.k2;
    var allow = v.k2p ? v.k2p.map(function (p) { return ['ich', 'du', 'er', 'wir', 'ihr', 'sie'].indexOf(p); }) : null;
    var s = subjOf(R, -1, allow), S = cap(s.de);
    var syn = k.syn ? k.syn[s.i] : null, wu = k.wuerde ? k.wuerde[s.i] : null;
    /* 고유 형태가 과거형과 같으면(wir gingen = 과거 wir gingen) 구별이 안 돼서 würde + 원형만 받습니다 */
    var dup = kind === 'str' && syn && v.prt && first(syn) === first(v.prt[s.i]) ? first(syn) : '';
    if (dup) syn = null;
    var w1 = wu ? wu.split(' ')[0] : '';
    /* 고유 형태 문장과 würde 문장. str 동사(gehen · kommen · finden)는 둘 다 맞고, 어느 꼴로 묻든 다른 꼴로 써도 맞게 합니다 */
    var synParts = v.k2q ? mergeStr([{ b: 0 }, ' ' + s.de + ' ' + v.k2ctx + '?']) : mergeStr([S + ' ', { b: 0 }, ' ' + v.k2ctx + '.']);
    var wuParts = mergeStr([S + ' ', { b: 0 }, ' ' + v.k2ctx + ' ', { b: 1 }, '.']);
    var useWu = kind === 'wuerde' || (kind === 'str' && (!!dup || R() < 0.5));
    var full = [];
    if (syn) full.push([alts(syn), join(synParts, [v.k2q ? cap(first(syn)) : first(syn)])]);
    if (wu) full.push([[wu], join(wuParts, [w1, inf])]);
    if (useWu) full.reverse();
    var prt = v.prt ? first(v.prt[0]) : '';
    var why = [];
    if (kind === 'sh') why.push(inf + ' → würde 대신 고유 형태를 써요. 과거형' + (prt ? '(' + de(prt) + ')' : '') + '에 ' + (inf === 'sein' ? '움라우트 + -e' : '움라우트') + ' → ' + de(first(syn)));
    if (kind === 'mod') why.push('화법조동사는 고유 형태를 써요. 과거형' + (prt ? '(' + de(prt) + ')' : '') + '에 움라우트를 더해요' + (inf === 'sollen' ? '(sollen · wollen은 움라우트 없음)' : inf === 'mögen' ? '(mögen → möchte)' : '') + ' → ' + de(first(syn)));
    if (kind === 'str' && dup) why.push('고유 형태(' + de(dup) + ')가 과거형과 같아서 헷갈려요 → würde + 원형으로 써요 → ' + de(wu));
    else if (kind === 'str') why.push('고유 형태(' + de(first(syn)) + ')와 würde + 원형(' + de(wu) + ') 모두 맞아요. 말할 때는 würde를 더 많이 써요.');
    if (kind === 'wuerde') why.push('일반 동사는 würde + 원형으로 말해요 → ' + de(wu) + '.' + (v.cls === 'reg' ? ' 규칙 동사의 고유 형태는 과거형과 같아서 쓰지 않아요.' : ' 이 동사의 고유 형태는 말할 때 거의 쓰지 않아요.'));
    if (wu) why.push('würde는 둘째 자리, 원형은 문장 끝.');
    var rows = (syn ? k.syn : k.wuerde).map(function (f, i) { return [PK[i], first(f), i === s.i]; });
    return textItem({
      parts: useWu ? wuParts : synParts, fills: useWu ? [w1, inf] : [v.k2q ? cap(first(syn)) : first(syn)],
      ans: useWu ? wu : first(syn), alts: (syn ? alts(syn) : []).concat(wu ? [wu] : []), full: full,
      form: useWu ? 'würde + 원형' : (kind === 'str' ? '고유 형태' : ''), two: useWu ? 1 : 0,
      cue: inf, cueKo: v.ko, cueTag: s.tag, why: why, para: { h: inf + ' · 접속법 II', rows: rows },
      cell: kind, sig: inf + '|' + s.i + '|' + (useWu ? 'w' : 's'), meta: { k: 'k2', v: inf, i: s.i, subj: s.de, wu: useWu }
    });
  }

  function genPass(R, d, o, tg) {
    var tense = tg ? tg[0] : pick(R, o.ptense && o.ptense.length ? o.ptense : PTENSE);
    var pl = tg ? tg[1] === 'p' : R() < 0.4;
    /* finden의 수동 현재(Der Schlüssel wird gefunden)는 어색해서 과거 · 현재완료 · müssen과만 */
    var inf = pick(R, verbsFor('pass').filter(function (k) { return !(k === 'finden' && tense === 'prs') && !(tense === 'zst' && NO_ZST.indexOf(k) >= 0); })), v = D.verbs[inf];
    var subj = PASS_SUBJ[inf][pl ? 1 : 0], i = pl ? 5 : 2;
    var forms = {
      prs: D.werden[i] + ' ' + v.pp, prt: D.wurde[i] + ' ' + v.pp,
      prf: (pl ? 'sind' : 'ist') + ' ' + v.pp + ' worden', mod: (pl ? 'müssen' : 'muss') + ' ' + v.pp + ' werden',
      mpt: (pl ? 'mussten' : 'musste') + ' ' + v.pp + ' werden', zst: (pl ? 'sind' : 'ist') + ' ' + v.pp
    };
    var ans = forms[tense];
    var why = [];
    if (tense === 'prs') why.push('수동태 현재: werden + 과거분사 → ' + de(ans));
    if (tense === 'prt') why.push('수동태 과거: wurde + 과거분사 → ' + de(ans));
    if (tense === 'prf') why.push('수동태 현재완료: sein + 과거분사 + worden → ' + de(ans) + '. geworden이 아니라 worden.');
    if (tense === 'mod') why.push('화법조동사가 있으면 과거분사 + werden(원형)이 문장 끝에 와요 → ' + de(ans));
    if (tense === 'mpt') why.push('지난 일은 화법조동사만 과거형으로 바꿔요. 과거분사 + werden은 그대로 → ' + de(ans));
    if (tense === 'zst') why.push('이미 끝난 결과의 상태: sein + 과거분사(werden · worden 없이) → ' + de(ans));
    why.push(inf + '의 과거분사 → ' + de(v.pp));
    why.push('주어 ' + de(subj) + ' → ' + (pl ? '복수라서 동사도 복수형' : '단수라서 동사는 3인칭 단수형'));
    return textItem({
      parts: [cap(subj) + ' ', { b: 0 }, '.'], fills: [ans], ans: ans, alts: [ans],
      cue: inf, cueKo: v.ko, tense: PTENSE_KO[tense], why: why, two: ans.split(' ').length - 1,
      para: { h: subj + ' · 수동태', rows: PTENSE.filter(function (t) { return t === tense || !(t === 'zst' && NO_ZST.indexOf(inf) >= 0); }).map(function (t) { return [PTENSE_KO[t], forms[t], t === tense]; }) },
      cell: tense + '|' + (pl ? 'p' : 's'), sig: inf + '|' + tense + '|' + pl, meta: { k: 'pass', v: inf, tense: tense, pl: pl }
    });
  }

  /* ───── 미리 만든 문항(D.cur) ─────
     문항 하나: c 칸 · p 문장 조각 · f 빈칸마다 들어갈 말 · a 받는 답(첫째가 정답) · fu 답마다 완성 문장 · src 바꾸기 전 문장 ·
     ch 칩 [[독일어, 한국어]] · w 풀이 · t 표 [종류, 성, 격] · tb 표 [D.tp 의 번호, 맞는 줄] · o 보기(고르는 문항) · pp 보기 앞에 붙는 말 · tw 답의 낱말 수 - 1
     되풀이되는 풀이 줄은 D.wp 의 번호로, 풀이의 독일어는 ‹ › 로 싸서 적혀 있고, f 와 a 가 같으면 한쪽만 있습니다(tools/build.py 의 pack) */
  var HV = { h: 'haben', s: 'sein' }, DEG = { k: '비교급', s: '최상급' };
  function cg(p) { return CK[p[0]] + ' · ' + GK[p[1]]; }
  function hn(p) { return HV[p[0]] + ' · ' + (p[1] === 'n' ? '종속절' : '주문장'); }
  var CUR_KO = {
    dies: function (p) { return p[0] === 'wf' ? 'was für ein · ' + CK[p[1]] : cg(p); },
    indef: cg, adjp: cg, appos: cg,
    dawo: { da: 'da(r)- · 사물', wo: 'wo(r)- · 사물', pd: '전치사 + 대명사 · 사람', pw: '전치사 + wen · wem · 사람' },
    plural: { e: '-e', n: '-(e)n', er: '-er', s: '-s', '0': '어미 없음', dat: '3격 복수' },
    praep: function (p) { return p[0] === 'k' ? { zu: 'zum · zur', bei: 'beim · bei der', von: 'vom · von der' }[p[1]] : CK[p[0]] + ' 전치사 · ' + GK[p[1]]; },
    wechsel: function (p) { return p[0] === 'k' ? (p[1] === 'wo' ? '위치 · im · am' : '방향 · ins · ans') : (p[0] === 'wo' ? '위치 · 3격 · ' : '방향 · 4격 · ') + GK[p[1]]; },
    ngen: function (p) { return p[0] === 'n' ? 'n-변화 명사 · ' + CK[p[1]] : p[1] === 's' ? '2격 · 남성 · 중성 -(e)s' : '2격 · 여성 · 복수'; },
    gpr: function (p) { return GK[p[0]] + ' · ' + (p[1] === 'ein' ? '부정관사' : '정관사'); },
    nomb: { ung: '-ung', heit: '-heit · -keit', e: '-e', stamm: '동사 어간으로', er: '-er · -erin' },
    nom: { temp: '시간 · nachdem · bevor · während', kaus: '이유 · weil', konz: '양보 · obwohl', kond: '조건 · wenn · falls', zweck: '목적 · 방법 · um … zu · indem', dass: 'dass 문장' },
    genx: { v: '동사 + 2격', a: '형용사 + 2격', p: '전치사 + 2격', r: '관용 표현' },
    ord: function (p) { return { irr: '불규칙', te: '-te', ste: '-ste' }[p[0]] + ' · 어미 -' + p[1]; },
    komp: function (p) { return DEG[p[0]] + ' · ' + { reg: '규칙', um: '움라우트', irr: '불규칙', el: 'e가 빠지는 말', est: '-esten' }[p[1]]; },
    adjk: function (p) { return DEG[p[0]] + ' · ' + DECL_KO[p[1]]; },
    adjn: { w: '정관사 뒤', m: 'ein · kein · mein 뒤', s: '관사 없이', etw: 'etwas · nichts · viel 뒤' },
    part: function (p) { return (p[0] === 'I' ? '현재분사' : '과거분사') + ' · ' + DECL_KO[p[1]]; },
    pattr: { I: '현재분사', II: '과거분사', G: 'zu + 현재분사' },
    psatz: { I: '현재분사', II: '과거분사', fix: '굳은 표현' },
    trenn: { h: '평서문', vc: '모음 변화', f: '의문문', m: '화법조동사와 함께' },
    plusq: hn, k2v: hn,
    fut: function (p) { return 'werden · ' + PK[+p[1]]; },
    zuinf: { sep: '분리동사', reg: 'zu + 원형', insep: '비분리 · -ieren', um: 'um · ohne · statt … zu' },
    k1: function (p) { return { prs: '지금 일', perf: '지난 일', fut: '앞으로의 일' }[p[0]] + ' · ' + (p[1] === 'sg' ? '단수' : '복수'); },
    modp: { pf: '현재완료', k2: '접속법 II 과거', neb: '종속절의 어순', las: 'lassen의 현재완료' },
    vermut: { muss: 'muss · 틀림없이', 'dürfte': 'dürfte · 아마', 'könnte': 'könnte · 어쩌면', kann: 'kann nicht · ~일 리 없음', wird: 'wird · 짐작', soll: 'soll · 남의 말', will: 'will · 본인의 주장' },
    passx: { lassen: 'sich lassen + 부정형', zu: 'sein + zu + 부정형', bar: '-bar 형용사', k2: '접속법 II 수동', bek: 'bekommen 수동' },
    modx: { 'können': 'können 바꿔 쓰기', 'müssen': 'müssen 바꿔 쓰기', 'dürfen': 'dürfen 바꿔 쓰기', sollen: 'sollen 바꿔 쓰기', wollen: 'wollen 바꿔 쓰기' }
  };
  /* 켠 범위에 드는 문항 번호: 칸 이름의 첫 마디로 봅니다('prs|sg' → prs) */
  function curList(id, o) {
    var L = (D.cur && D.cur[id]) || [], k = BY[id].opt, on = k && o[k] && o[k].length ? o[k] : null, out = [];
    L.forEach(function (x, i) { if (!on || on.indexOf(x.c.split('|')[0]) >= 0) out.push(i); });
    return out;
  }
  function deMark(s) { return s.replace(/‹(.*?)›/g, '<span lang="de">$1</span>'); }
  function curTb(tb) {
    var t = D.tp[tb[0]];
    return { h: t[0], rows: t[1].map(function (r, i) { return [r[0], r[1], i === tb[1]]; }) };
  }
  function curTable(t) {
    var k = t[0], g = t[1], c = t[2];
    if (k === 'def') return { h: '정관사 · ' + GK[g], rows: col(DEF, g, c) };
    if (k === 'ein') return { h: 'ein · ' + GK[g], rows: col(EIN, g, c, 'ein') };
    return { h: DECL_KO[k] + ' · ' + GK[g], rows: col(DECL[k], g, c, '-') };
  }
  function curItem(id, i) {
    var x = D.cur[id][i], f = x.f || [x.a[0]], al = x.a || [f.join(' ')];   /* 서로 같으면 한쪽만 적혀 있음 */
    var start = typeof x.p[0] !== 'string' && f[0] === cap(f[0]);   /* 문장 첫머리(대문자로 쓴 답)만 대문자로 */
    /* 빈칸이 하나면 받는 답마다 완성 문장을 만들어 둡니다(des Streiks · des Streikes) */
    var full = x.fu || (f.length === 1 ? al.map(function (a) { return [[a], join(x.p, [start ? cap(a) : a])]; }) : [[al, join(x.p, f)]]);
    return {
      parts: x.p, fills: f, ans: al[0], alts: al, full: full, input: x.o ? 'pad' : 'text', pad: x.o || null, padPre: x.pp || '', two: x.tw || 0,
      why: x.w.map(function (w) { return deMark(typeof w === 'number' ? D.wp[w] : w); }),
      table: x.t ? curTable(x.t) : x.tb ? curTb(x.tb) : null, src: x.src || '', chips: x.ch || null,
      cell: x.c, sig: id + ':' + i, meta: { k: 'cur', d: id, i: i }
    };
  }
  /* 칸 고르기: 약한 칸 연습이면 무게대로, 아니면 칸마다 문항 수의 제곱근만큼(문항이 적은 칸이 너무 자주 나오지 않게) */
  function genCur(id, o, R, avoid) {
    var idx = curList(id, o);
    if (!idx.length) return null;
    var byC = {}, cs = [];
    idx.forEach(function (i) { var c = D.cur[id][i].c; if (!byC[c]) { byC[c] = []; cs.push(c); } byC[c].push(i); });
    var W = o.weights, tot = 0;
    var ws = cs.map(function (c) { var w = W ? Math.max(0, +W[c] || 0) : Math.sqrt(byC[c].length); tot += w; return w; });
    if (!tot) { ws = cs.map(function (c) { return Math.sqrt(byC[c].length); }); tot = ws.reduce(function (a, b) { return a + b; }, 0); }
    var x = R() * tot, cell = cs[cs.length - 1];
    for (var k = 0; k < cs.length; k++) { x -= ws[k]; if (x < 0) { cell = cs[k]; break; } }
    var pool = byC[cell], fresh = pool.filter(function (i) { return !avoid || avoid.indexOf(id + ':' + i) < 0; });
    return curItem(id, pick(R, fresh.length ? fresh : pool));
  }

  var GEN = { art: genArt, ein: genEin, poss: genPoss, pron: genPron, refl: genRefl, rel: genRel,
    adjw: genAdj, adjm: genAdj, adjs: genAdj, adjx: genAdj,
    praes: function (R, d, o, tg) { return genPraes(R, d, o, tg, false); }, modal: function (R, d, o, tg) { return genPraes(R, d, o, tg, true); },
    imp: genImp, perf: genPerf, praet: genPraet, k2: genK2, pass: genPass };

  /* ───── 칸 ───── */
  function sel(list, all) { return list && list.length ? list : all; }
  function grid(id, o) {
    var d = BY[id], out = [], cs = sel(o.cases, d.cases ? d.cases.split(' ') : CASES);
    function each(a, b, f) { a.forEach(function (x) { b.forEach(function (y) { f(x, y); }); }); }
    var P6 = [0, 1, 2, 3, 4, 5];
    switch (id) {
      case 'art': case 'poss': each(cs, GENS, function (c, g) { out.push(c + '|' + g); }); break;
      case 'ein': ['ein', 'kein'].forEach(function (w) { each(cs, GENS, function (c, g) { out.push(w + '|' + c + '|' + g); }); }); break;
      case 'pron': each(PRON_KEYS, ['A', 'D'], function (w, c) { out.push(w + '|' + c); }); break;
      case 'refl': each(['A', 'D'], P6, function (c, i) { out.push(c + '|' + i); }); break;
      case 'rel': each(CASES, GENS, function (c, g) { out.push(c + '|' + g); }); break;
      case 'adjw': case 'adjm': case 'adjs': case 'adjx':
        (d.decl === 'x' ? ['w', 'm', 's'] : [d.decl]).forEach(function (k) { each(cs, GENS, function (c, g) { out.push(k + '|' + c + '|' + g); }); }); break;
      case 'praes':
        var pc = [];
        sel(o.vcls, ['reg', 't', 'vc', 'irr']).forEach(function (k) { pc.push(k); if (k === 't') pc.push('s'); });
        each(pc, P6, function (k, i) { out.push(k + '|' + i); }); break;
      case 'modal': each(verbsFor('praes').filter(function (k) { return D.verbs[k].cls === 'mod'; }), P6, function (k, i) { out.push(k + '|' + i); }); break;
      case 'imp': each(IMP_T, ['reg', 't', 'vc', 'sep', 'irr'], function (w, t) { out.push(w + '|' + t); }); break;
      case 'perf':
        var pa = (o.pcls || []).filter(function (k) { return k === 'h' || k === 's'; }), pt = (o.pcls || []).filter(function (k) { return k !== 'h' && k !== 's'; });
        var tys = [];
        sel(pt, ['reg', 'str', 'sep', 'insep']).forEach(function (k) { tys.push(k); if (k === 'str') tys.push('mix', 'irr'); });
        each(sel(pa, ['h', 's']), tys, function (a, t) { out.push(a + '|' + t); }); break;
      case 'praet': each(sel(o.tcls, ['reg', 'str', 'mix', 'aux']), P6, function (k, i) { out.push(k + '|' + i); }); break;
      case 'k2': out = ['sh', 'mod', 'str', 'wuerde']; break;
      case 'pass': each(sel(o.ptense, PTENSE), ['s', 'p'], function (t, n) { out.push(t + '|' + n); }); break;
    }
    return out;
  }
  function normO(id, o) {
    var d = BY[id], r = {};
    o = o || {};
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k];
    if (d.cases && (!r.cases || !r.cases.length)) r.cases = d.cases.split(' ');
    return r;
  }
  var FEAS = {};
  function optKey(id, o) { var k = BY[id].opt, x = k ? o[k === 'case' ? 'cases' : k] : null; return id + '|' + (x || []).join(','); }
  /* 이 연습 · 범위에서 실제로 낼 수 있는 칸 */
  function cells(id, o) {
    o = normO(id, o);
    var key = optKey(id, o);
    if (FEAS[key]) return FEAS[key];
    if (BY[id].cur) {
      var seen = {}, cc = [];
      curList(id, o).forEach(function (i) { var c = D.cur[id][i].c; if (!seen[c]) { seen[c] = 1; cc.push(c); } });
      return (FEAS[key] = cc);
    }
    var R = rng(20261215), out = [];
    grid(id, o).forEach(function (c) {
      var tg = c.split('|');
      for (var t = 0; t < 12; t++) { var it = GEN[id](R, BY[id], o, tg); if (it && it.cell === c) { out.push(c); break; } }
    });
    return (FEAS[key] = out);
  }
  /* 칸 이름(기록 화면) */
  function cellKo(id, cell) {
    var p = String(cell).split('|');
    if (CUR_KO[id]) { var f = CUR_KO[id]; return typeof f === 'function' ? f(p) : (f[cell] || cell); }
    switch (id) {
      case 'art': case 'poss': case 'rel': return CK[p[0]] + ' · ' + GK[p[1]];
      case 'ein': return p[0] + ' · ' + CK[p[1]] + ' · ' + GK[p[2]];
      case 'pron': var P = D.pron[p[0]]; return P ? P[0] + (P[1] ? '(' + P[1] + ')' : '') + ' · ' + CK[p[1]] : cell;
      case 'refl': return PK[+p[1]] + ' · ' + CK[p[0]];
      case 'adjw': case 'adjm': case 'adjs': case 'adjx': return (id === 'adjx' ? DECL_KO[p[0]] + ' · ' : '') + CK[p[1]] + ' · ' + GK[p[2]];
      case 'praes': return PRS_KO[p[0]] + ' · ' + PK[+p[1]];
      case 'modal': return p[0] + ' · ' + PK[+p[1]];
      case 'imp': return p[0] + ' · ' + IMP_KO[p[1]];
      case 'perf': return (p[0] === 's' ? 'sein' : 'haben') + ' · ' + PCLS_KO[p[1]];
      case 'praet': return TCLS_KO[p[0]] + ' · ' + PK[+p[1]];
      case 'k2': return K2_KO[p[0]];
      case 'pass': return PTENSE_KO[p[0]] + ' · ' + (p[1] === 'p' ? '복수' : '단수');
    }
    return cell;
  }

  /* 문항 하나. o: { cases, 범위 묶음 이름(vcls · pxt · plu …): [켠 것], weights: {칸: 무게} }, avoid: 최근 문항의 sig 목록 */
  function gen(id, o, R, avoid) {
    var d = BY[id];
    o = normO(id, o);
    if (d.cur) {
      var ci = genCur(id, o, R, avoid);
      if (ci) { ci.drill = id; ci.link = d.link; ci.cellKo = cellKo(id, ci.cell); }
      return ci;
    }
    var cs = cells(id, o), target = null;
    if (cs.length) {
      var W = o.weights, tot = 0, ws = cs.map(function (c) { var w = W ? Math.max(0, +W[c] || 0) : 1; tot += w; return w; });
      if (!tot) { ws = cs.map(function () { return 1; }); tot = cs.length; }
      var x = R() * tot;
      for (var i = 0; i < cs.length; i++) { x -= ws[i]; if (x < 0) { target = cs[i]; break; } }
      if (!target) target = cs[cs.length - 1];
    }
    var best = null;
    for (var t = 0; t < 40; t++) {
      var it = GEN[id](R, d, o, target ? target.split('|') : null);
      if (!it) continue;
      if (target && it.cell !== target) { best = best || it; continue; }
      best = it;
      if (avoid && avoid.indexOf(it.sig) >= 0 && t < 30) continue;
      break;
    }
    if (!best) return null;
    best.drill = id; best.link = d.link; best.input = best.input || 'pad';
    best.cellKo = cellKo(id, best.cell);
    if (best.input === 'pad') best.full = [[[best.ans], join(best.parts, best.fills)]];
    return best;
  }

  /* 답 확인: { ok, full: 보여 줄 완성 문장 } */
  function check(it, answer) {
    var ok, full = it.full[0][1];
    if (it.input === 'pad') ok = answer === it.ans;
    else {
      var a = norm(answer);
      ok = !!a && it.alts.some(function (x) { return norm(x) === a; });
      if (ok) it.full.forEach(function (f) { if (f[0].some(function (x) { return norm(x) === a; })) full = f[1]; });
    }
    return { ok: ok, full: full };
  }

  return {
    init: function (data) { D = data; VCACHE = {}; FEAS = {}; return this; },   /* 다른 앱(오늘 복습)도 씁니다 */
    DRILLS: DRILLS, BY: BY, GROUPS: GROUPS, LEVELS: LEVELS, OPTS: OPTS, CK: CK, GK: GK,
    gen: gen, check: check, cells: cells, cellKo: cellKo, rng: rng, norm: norm, cap: cap,
    /* 검사용: 미리 만든 문항을 모두 화면의 꼴로 */
    curAll: function (id) { return ((D.cur && D.cur[id]) || []).map(function (x, i) { var it = curItem(id, i); it.drill = id; it.link = BY[id].link; it.cellKo = cellKo(id, it.cell); return it; }); },
    tables: { DEF: DEF, EIN: EIN, DIES: DIES, WEAK: WEAK, MIXED: MIXED, STRONG: STRONG, REL: REL, POSS: POSS, REFL: REFL }
  };
});
