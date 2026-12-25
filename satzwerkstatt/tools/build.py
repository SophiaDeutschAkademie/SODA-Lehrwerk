#!/usr/bin/env python3
"""SODA SATZWERKSTATT(문장 강화) 문항 만들기: tools/saetze.txt → assets/data.js
   만들기 전에 모든 문항을 검사하고, 틀린 곳이 있으면 data.js를 쓰지 않고 멈춥니다. 끝에 tools/stamp.py를 부릅니다.
   실행: python3 satzwerkstatt/tools/build.py   (검사만: --check, 성분 조각까지 찍어 보기: --dump)
   함께 읽는 파일: bedeutung.txt(완성 문장의 뜻) · warum.txt(쓰지 않는 조각의 까닭) · beispiele.txt(문형마다 보기 세 문장) · lernen.py(배우는 순서 · 제시어의 뜻 · 섞어 풀 때의 과제 · 쓰임 묶음 · 쓰기 훈련과의 연결).
   새 문항을 넣으면 뜻(bedeutung.txt)과, 쓰지 않는 조각이 있으면 까닭(warum.txt)도 씁니다. 빠지면 아래 검사에서 멈춥니다.

   묶음(FAMS: 문형 · 자리 · 늘리기 · 잇기 · 구문 · 품사 · 전치사) → 문형(PATS) → 문항. 문법 항목이 아니라 문장의 구조(자리 · 틀)로 나눕니다.
   품사 묶음은 같은 뜻을 다른 품사로 바꿔 말하는 문형(형용사 → 부사, 동사 → 명사 …), 전치사 묶음은 전치사와 전치사구가 놓이는 자리를 다룹니다.
   문항은 두 가지: (1) 기본 문장이 있는 문항(바꾸기 · 늘리기 · 잇기) (2) 한국어 뜻과 성분 조각만 주는 문항(만들기, 기본 문장 자리에 -).
   「문장 키우기」(% 줄)는 뼈대 문장 하나를 단계마다 키우는 사슬로, 앞 단계의 모범 문장이 다음 단계의 기본 문장이 됩니다.
   문형의 k(열쇠)와 기본 문장 번호는 학생 기록의 열쇠라서 올린 뒤에는 바꾸지 않습니다."""
import hashlib
import html
import json
import os
import re
import subprocess
import sys

TOOLS = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(TOOLS)
sys.path.insert(0, TOOLS)
sys.dont_write_bytecode = True
import lernen as LN  # noqa: E402  배우는 순서와 쓰임(같은 폴더의 lernen.py)

LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
LESSONS = {
    '01': '명사의 성과 관사', '02': '명사의 복수', '03': '격과 관사 변화', '04': '인칭대명사', '05': '현재형 동사변화와 명령형',
    '06': '어순과 의문문', '07': '수와 시간', '08': '소유관사', '09': '부정 — kein과 nicht', '10': '화법조동사',
    '11': '분리동사와 비분리동사', '12': '현재완료', '13': '과거형', '14': '전치사 1 — 4격 지배와 3격 지배',
    '15': '전치사 2 — 3·4격 지배와 장소 표현', '16': '2격과 n-변화 명사', '17': '재귀동사',
    '18': '동사의 목적어 — 3격 동사·전치사 동사·비인칭 es', '19': '등위접속사와 접속부사', '20': '종속절', '21': '화법 불변화사',
    '22': 'dieser·welcher와 부정대명사', '23': '형용사 어미 1 — 약변화', '24': '형용사 어미 2 — 혼합변화·강변화',
    '25': '비교급과 최상급', '26': '과거완료와 미래', '27': '시간의 종속절', '28': 'zu 부정형', '29': '관계문', '30': '접속법 II',
    '31': '수동태', '32': '분사', '33': '접속법 I과 간접화법', '34': '형용사·명사와 전치사', '35': '단어 만들기',
    '36': '화법조동사의 추측 용법', '37': '고급 연결어와 2격 전치사', '38': '명사체 1 — 부사절을 전치사구로',
    '39': '명사체 2 — dass 문장을 명사구로', '40': '기능동사 구문', '41': '분사 구문 심화 — zu + 현재분사와 분사구문', '42': '수동의 확장과 대체 표현',
    '43': '화법조동사 바꿔 쓰기', '44': '양보와 조건의 고급 구문', '45': '어순 심화 — 가운데 자리와 뒷자리', '46': '2격의 격식 표현과 동격',
}

FAMS = [
    {'k': 'mu', 'ko': '문형', 'de': 'Satzmuster', 'sub': '동사가 정하는 문장의 뼈대'},
    {'k': 'po', 'ko': '자리', 'de': 'Wortstellung', 'sub': '첫 자리 · 동사 · 가운데 자리 · 문장 끝'},
    {'k': 'er', 'ko': '늘리기', 'de': 'Erweitern', 'sub': '뼈대에 말을 더해 길게'},
    {'k': 've', 'ko': '잇기', 'de': 'Verbinden', 'sub': '연결어마다 다른 동사 자리'},
    {'k': 'ra', 'ko': '구문', 'de': 'Satzrahmen', 'sub': '통째로 익혀 두는 문장 틀'},
    {'k': 'wa', 'ko': '품사', 'de': 'Wortarten', 'sub': '같은 뜻을 다른 품사로 바꿔 말하기'},
    {'k': 'pp', 'ko': '전치사', 'de': 'Präpositionen', 'sub': '전치사와 전치사구가 놓이는 자리'},
]

# 문형: k 열쇠 · f 묶음 · l 레벨 · L Syntalab 과(없으면 '') · t 이름 「이름 — 한 줄 풀이」 · ko 덧붙이는 풀이(없으면 '') · how 기본 문장이 있는 문항의 방식(바꾸기 · 늘리기 · 잇기, 없으면 만들기만)
#       ask 기본 문장이 있는 문항의 지시문 · note 구조 설명
#       slots 구조 그림: 줄마다 [(자리 이름, 보기 글, 종류 '' · 'v' 동사 · 'k' 연결어 · 넣은 말)]. 한 줄이 절 하나(주문장 한 줄, 종속절 한 줄)이고,
#             줄은 휴대폰 화면 한 줄에 들어가는 길이로 씁니다(아래 row_px로 검사). 자리 이름이 ''이면 이름 없이 글만 나옵니다.
#       alt  줄들이 한 문장이 아니라 따로따로인 보기 문장일 때 1(그때는 mini를 따로 적음). 없으면 줄을 이은 것이 한 문장이고 그 문장이 mini
#       ex   보기(기본 문장, 모범 문장[, 제시어]) — 모범 문장은 구조 그림의 문장과 같아야 함. 보기는 문항으로 내지 않는 문장
PATS = [
    # ── 문형: 동사가 정하는 뼈대
    {'k': 'sein', 'f': 'mu', 'l': 'A1', 'L': '', 't': '주어 + sein + 명사 · 형용사 — ~이다 · ~하다 · ~이 되다', 'ko': '', 'how': '',
     'note': 'sein · werden · bleiben 뒤에는 주어를 설명하는 말이 와요. 명사는 1격 그대로 쓰고, 직업 · 국적 앞에는 관사를 쓰지 않아요.',
     'slots': [[('주어', 'Mein Bruder'), ('동사', 'ist', 'v'), ('설명하는 말', 'Koch.')]]},
    {'k': 'akk', 'f': 'mu', 'l': 'A1', 'L': '03', 't': '주어 + 동사 + 4격 — ~을 ~하다', 'ko': '', 'how': '',
     'note': '대부분의 동사는 4격 목적어를 받아요. 4격에서는 남성 명사의 관사만 바뀌어요: der → den, ein → einen.',
     'slots': [[('주어', 'Ich'), ('동사', 'suche', 'v'), ('4격 · 무엇을', 'meinen Schlüssel.')]]},
    {'k': 'dat', 'f': 'mu', 'l': 'A2', 'L': '18', 't': '주어 + 동사 + 3격 — ~에게 맞다 · ~을 돕다 · ~의 것이다', 'ko': '', 'how': '바꾸기',
     'ask': '표시한 동사로 같은 뜻의 문장을 쓰세요.',
     'note': '3격만 받는 동사가 있어요: helfen · danken · gefallen · gehören · passen · schmecken · antworten · gratulieren. 한국어로는 「~를」이라도 3격으로 써요.',
     'slots': [[('주어', 'Das Lied'), ('동사', 'gefällt', 'v'), ('3격 · 누구에게', 'mir.')]],
     'ex': ('Ich mag das Lied.', 'Das Lied {gefällt} mir.', 'gefallen')},
    {'k': 'datakk', 'f': 'mu', 'l': 'A2', 'L': '18', 't': '주어 + 동사 + 3격 + 4격 — ~에게 ~을 주다 · 보여 주다', 'ko': '', 'how': '늘리기',
     'ask': '표시한 말을 알맞은 자리에 넣으세요.',
     'note': '「누구에게」(3격)가 먼저, 「무엇을」(4격)이 뒤예요: geben · schenken · zeigen · schicken · erklären · leihen · empfehlen · bringen.',
     'slots': [[('주어', 'Ich'), ('동사', 'schreibe', 'v'), ('3격 · 누구에게', 'meiner Oma', 'k'), ('4격 · 무엇을', 'eine Karte.')]],
     'ex': ('Ich schreibe eine Karte.', 'Ich {schreibe} [meiner Oma] eine Karte.', 'meiner Oma')},
    {'k': 'ort', 'f': 'mu', 'l': 'A2', 'L': '15', 't': '장소 (어디에) · 방향 (어디로) — 어디에는 3격, 어디로는 4격', 'ko': '있다 + 3격 · 놓다 · 가다 + 4격', 'how': '', 'alt': 1,
     'note': '「어디에」는 3격, 「어디로」는 4격이에요. 어디에: liegen · stehen · hängen · sitzen · sein. 어디로: legen · stellen · hängen · setzen · gehen · fahren.',
     'slots': [[('주어', 'Das Handy'), ('동사', 'liegt', 'v'), ('어디에 · 3격', 'auf dem Bett.')],
               [('주어', 'Ich'), ('동사', 'lege', 'v'), ('4격', 'das Handy'), ('어디로 · 4격', 'auf das Bett.')]],
     'mini': 'Ich lege das Handy auf das Bett.'},
    {'k': 'es', 'f': 'mu', 'l': 'A2', 'L': '18', 't': 'es 문형 — Es gibt · Es geht um · Es ist', 'ko': '~이 있다 · ~에 관한 것이다 · 날씨와 상태', 'how': '',
     'note': '이 문형의 es(뜻 없는 주어)는 빠지지 않아요. 다른 말이 첫 자리에 오면 동사 바로 뒤로 가요. Es gibt 뒤에는 4격이 와요.',
     'slots': [[('첫 자리', 'In der Nähe'), ('동사', 'gibt', 'v'), ('', 'es', 'k'), ('4격', 'einen Park.')]]},
    {'k': 'refl', 'f': 'mu', 'l': 'A2', 'L': '17', 't': '주어 + 동사 + sich — 씻다 · 앉다 · 만나다 · 서두르다', 'ko': '재귀대명사는 동사 바로 뒤, 4격 목적어가 따로 있으면 3격', 'how': '',
     'note': 'sich(mich · dich · sich · uns · euch)는 주어와 같은 사람을 가리켜요. 자리는 동사 바로 뒤이고, 주어가 동사 뒤로 가면 대명사 주어 다음에 와요: Heute fühle ich mich gut. 4격 목적어가 따로 있으면 3격을 써요: Ich wasche mir die Hände.',
     'slots': [[('주어', 'Ich'), ('동사', 'ziehe', 'v'), ('sich · 4격', 'mich', 'k'), ('', 'warm'), ('전철 · 끝', 'an.', 'v')]]},
    {'k': 'infv', 'f': 'mu', 'l': 'A2', 'L': '', 't': '동사 + 원형 — gehen · bleiben · lernen · sehen · hören', 'ko': 'zu 없이 원형을 문장 끝에', 'how': '',
     'note': 'gehen · bleiben · lernen · sehen · hören 뒤에는 zu 없이 원형이 문장 끝에 와요. 화법조동사 문장, lassen 문형과 같은 틀이에요. sehen · hören 뒤의 4격은 그 동작을 하는 사람이에요: 아이들이 웃는 소리를 들어요.',
     'slots': [[('주어', 'Ich'), ('동사', 'höre', 'v'), ('4격 · 누가', 'die Kinder'), ('원형 · 끝', 'lachen.', 'v')]]},
    {'k': 'mir', 'f': 'mu', 'l': 'A2', 'L': '18', 't': '사람(3격) + sein + 형용사 — Mir ist kalt · Das ist mir neu', 'ko': '느끼는 사람 · 의견을 가진 사람은 3격', 'how': '',
     'note': '추위 · 어지러움처럼 몸으로 느끼는 것은 느끼는 사람을 3격으로 써요: Mir ist kalt. 「나한테는 ~하다」라는 의견도 같아요: Das ist mir zu teuer. 동사는 사람에 맞추지 않아요. Ich bin kalt 문장은 「나는 차가운 사람이다」라는 다른 뜻이 돼요.',
     'slots': [[('3격 · 누가 느끼나', 'Mir', 'k'), ('동사', 'ist', 'v'), ('', 'heute'), ('형용사', 'kalt.')]]},
    {'k': 'prap', 'f': 'mu', 'l': 'B1', 'L': '18', 't': '주어 + 동사 + 전치사 목적어 — 동사마다 정해진 전치사', 'ko': '', 'how': '',
     'note': '동사와 전치사는 한 묶음이에요: warten auf · denken an · sich freuen auf · sich interessieren für · teilnehmen an · sich kümmern um · träumen von · sich erinnern an.',
     'slots': [[('주어', 'Wir'), ('동사', 'warten', 'v'), ('전치사 + 명사', 'auf den Bus.')]]},
    {'k': 'akkadj', 'f': 'mu', 'l': 'B1', 'L': '', 't': '4격 + 설명하는 말 — finden · halten für · nennen', 'ko': '~을 ~라고 생각하다 · 부르다', 'how': '',
     'note': '4격 목적어 뒤에 그것을 설명하는 말(형용사 · 명사)이 와요. 「~라고 여기다」는 halten + 4격 + für 순서예요.',
     'slots': [[('주어', 'Ich'), ('동사', 'finde', 'v'), ('4격', 'den Film'), ('설명하는 말', 'spannend.')]]},
    {'k': 'lassen', 'f': 'mu', 'l': 'B1', 'L': '', 't': 'lassen + 원형 — 맡기기 · 시키기 · 그대로 두기', 'ko': '직접 하지 않고 하게 하다', 'how': '',
     'note': '직접 하지 않고 맡기거나 시킬 때, 그대로 둘 때(stehen lassen) 써요. 둘째 자리에는 lassen, 문장 끝에는 원형이 와요. 자기 몸이나 자기 것에 해 주는 일이면 sich(3격)를 넣어요.',
     'slots': [[('주어', 'Wir'), ('동사', 'lassen', 'v'), ('4격', 'die Küche'), ('원형 · 끝', 'renovieren.', 'v')]]},
    {'k': 'als', 'f': 'mu', 'l': 'B1', 'L': '', 't': '주어 + 동사 + als + 명사 — ~로 일하다 · ~로 쓰다 · ~로 통하다', 'ko': '자격 · 역할은 관사 없이', 'how': '',
     'note': '자격 · 역할 · 쓰임을 말할 때 als + 명사를 써요. 직업 · 역할을 나타내는 명사 앞에는 관사를 쓰지 않아요: arbeiten als · benutzen als · gelten als · dienen als. als 뒤의 명사는 가리키는 말과 격이 같아요.',
     'slots': [[('주어', 'Sie'), ('동사', 'arbeitet', 'v'), ('als + 명사', 'als Ärztin', 'k'), ('', 'in Köln.')]]},
    {'k': 'brauchen', 'f': 'mu', 'l': 'B1', 'L': '10', 't': 'brauchen + nicht · nur + zu + 원형 — ~할 필요 없다 · ~하기만 하면 된다', 'ko': '', 'how': '바꾸기',
     'ask': 'brauchen … zu 틀로 같은 뜻의 문장을 쓰세요.',
     'note': '「~할 필요 없다」(nicht müssen)는 brauchen + nicht · kein + zu + 원형으로도 말해요. nur(~만)와 함께 쓰면 「~하기만 하면 된다」예요. 둘째 자리에 brauchen, 문장 끝에 zu + 원형이 와요.',
     'slots': [[('주어', 'Du'), ('동사', 'brauchst', 'v'), ('nicht · nur', 'nicht', 'k'), ('zu + 원형 · 끝', 'zu bezahlen.', 'v')]],
     'ex': ('Du musst nicht bezahlen.', 'Du {brauchst} [nicht] {zu bezahlen}.')},
    {'k': 'scheinen', 'f': 'mu', 'l': 'B2', 'L': '28', 't': 'scheinen + zu + 원형 — ~인 것 같다', 'ko': '', 'how': '바꾸기',
     'ask': 'scheinen … zu 틀로 같은 뜻의 문장을 쓰세요.',
     'note': '「~인 것 같다」를 한 문장으로 말하는 틀이에요. 둘째 자리에 scheinen, 문장 끝에 zu + 원형이 와요. 기본 문장에만 있는 말(anscheinend · Es scheint, dass)은 빼요. 이미 끝난 일은 과거분사 + zu haben · zu sein 꼴로 써요.',
     'slots': [[('주어', 'Er'), ('동사', 'scheint', 'v'), ('가운데 자리', 'krank'), ('zu + 원형 · 끝', 'zu sein.', 'v')]],
     'ex': ('Er ist anscheinend krank.', 'Er {scheint} krank {zu sein}.')},

    {'k': 'gen', 'f': 'mu', 'l': 'C1', 'L': '46', 't': '주어 + 동사 + 2격 — bedürfen · sich bedienen', 'ko': '격식 있는 글에서 2격을 받는 동사와 형용사', 'how': '바꾸기',
     'ask': '표시한 말로 같은 뜻의 문장을 쓰세요.',
     'note': '격식 있는 글에서는 몇몇 동사가 2격 목적어를 받아요: bedürfen(~이 필요하다) · sich bedienen(~을 쓰다) · sich enthalten(~을 삼가다) · sich erfreuen(~을 누리다) · gedenken(~을 기리다). 법률 문장에서는 사람은 4격, 죄목은 2격이에요: jemanden des Diebstahls beschuldigen · verdächtigen · anklagen. 형용사 가운데도 2격을 받는 것이 있어요: sich einer Sache bewusst · sicher sein.',
     'slots': [[('주어', 'Der Plan'), ('동사', 'bedarf', 'v'), ('2격', 'einer Prüfung.', 'k')]],
     'ex': ('Der Plan braucht eine Prüfung.', 'Der Plan {bedarf} [einer Prüfung].', 'bedürfen')},
    {'k': 'modzu', 'f': 'mu', 'l': 'C1', 'L': '43', 't': '조동사처럼 쓰는 동사 + zu + 원형 — wissen · pflegen · drohen', 'ko': '~할 줄 알다 · ~하곤 하다 · ~할 위험이 있다', 'how': '바꾸기',
     'ask': '표시한 동사로 같은 뜻의 문장을 쓰세요.',
     'note': '몇몇 동사는 zu + 원형과 함께 조동사처럼 쓰여요: wissen(~할 줄 알다) · pflegen(~하곤 하다) · drohen(~할 위험이 있다) · vermögen(~할 수 있다). 둘째 자리에 이 동사, 문장 끝에 zu + 원형이 오고 사이에 쉼표를 쓰지 않아요. 글에서 자주 만나는 틀이에요.',
     'slots': [[('주어', 'Er'), ('동사', 'weiß', 'v'), ('가운데 자리', 'sich immer'), ('zu + 원형 · 끝', 'zu helfen.', 'v')]],
     'ex': ('Er kann sich immer helfen.', 'Er {weiß} sich immer {zu helfen}.', 'wissen')},
    # ── 자리: 동사와 첫 자리
    {'k': 'inv', 'f': 'po', 'l': 'A1', 'L': '06', 't': '첫 자리 바꾸기 — 동사는 그대로 둘째', 'ko': '시간 · 장소로 문장 시작하기', 'how': '바꾸기',
     'ask': '표시한 말을 첫 자리에 두고 다시 쓰세요.',
     'note': '평서문에서 동사는 늘 둘째 자리예요. 주어가 아닌 말이 첫 자리에 오면 주어는 동사 바로 뒤로 가요.',
     'slots': [[('첫 자리', 'Morgens', 'k'), ('동사', 'trinke', 'v'), ('주어', 'ich'), ('가운데 자리', 'Kaffee.')]],
     'ex': ('Ich trinke morgens Kaffee.', '[Morgens] {trinke} ich Kaffee.', 'morgens')},
    {'k': 'frage', 'f': 'po', 'l': 'A1', 'L': '06', 't': '묻는 문장 — 동사가 맨 앞 · 의문사 다음', 'ko': '예 · 아니요 질문과 의문사 질문', 'how': '바꾸기', 'alt': 1,
     'ask': '표시한 종류의 질문으로 바꿔 쓰세요.',
     'note': '예 · 아니요로 답하는 질문은 동사가 맨 앞에 와요. 의문사가 있는 질문은 의문사가 첫 자리, 동사가 둘째 자리예요.',
     'slots': [[('동사', 'Wohnst', 'v'), ('주어', 'du'), ('가운데 자리', 'in Seoul?')], [('의문사', 'Wo', 'k'), ('동사', 'wohnst', 'v'), ('주어', 'du?')]],
     'mini': 'Wohnst du in Seoul?', 'ex': ('Du wohnst in Seoul.', '{Wohnst} du in Seoul?', 'Ja/Nein-Frage')},
    {'k': 'imp', 'f': 'po', 'l': 'A1', 'L': '05', 't': '시키는 문장 — 동사가 맨 앞', 'ko': 'du · ihr에게는 주어 없이, Sie에게는 동사 + Sie', 'how': '바꾸기',
     'ask': '명령문으로 바꿔 쓰세요.',
     'note': '명령문은 동사가 맨 앞에 와요. du · ihr에게 말할 때는 주어를 쓰지 않고, Sie에게 말할 때는 동사 + Sie 순서로 써요. 분리 전철은 문장 끝으로 가요. bitte 자리는 맨 앞이나 가운데 자리예요.',
     'slots': [[('동사 · 맨 앞', 'Ruf', 'v'), ('가운데 자리', 'mich morgen'), ('전철 · 끝', 'an!', 'v')]],
     'ex': ('Du sollst mich morgen anrufen.', '{Ruf} mich morgen {an}!')},
    {'k': 'trenn', 'f': 'po', 'l': 'A1', 'L': '11', 't': '분리동사 — 떨어진 전철은 문장 끝으로', 'ko': 'aufmachen → Der Laden macht … auf', 'how': '',
     'note': '분리동사(aufstehen · anrufen · einkaufen · mitnehmen)는 문장에서 둘로 나뉘어요. 활용한 동사는 둘째 자리, 떨어진 전철은 문장 끝에 와요. 때 · 장소 · 목적어는 모두 그 사이에 들어가요. 예 · 아니요 질문과 명령문에서는 동사가 맨 앞에 오고, 전철은 그대로 문장 끝이에요.',
     'slots': [[('주어', 'Der Laden'), ('동사', 'macht', 'v'), ('가운데 자리', 'um neun'), ('전철 · 끝', 'auf.', 'v')]]},
    {'k': 'wie', 'f': 'po', 'l': 'A1', 'L': '06', 't': 'wie + 형용사로 묻기 — Wie lange …? · Wie oft …? · Wie viel …?', 'ko': '얼마나 오래 · 얼마나 자주 · 얼마나', 'how': '바꾸기',
     'ask': '표시한 부분을 묻는 질문으로 바꿔 쓰세요.',
     'note': '의문사 wie 바로 뒤에 형용사를 붙여 한 덩어리로 물어요. 이 덩어리가 첫 자리를 차지하고 바로 뒤가 동사예요. 기간: wie lange · 횟수: wie oft · 나이: wie alt · 키와 크기: wie groß · 거리: wie weit · 값과 양: wie viel · 수: wie viele + 복수.',
     'slots': [[('wie + 형용사', 'Wie lange', 'k'), ('동사', 'dauert', 'v'), ('주어', 'der Film?')]],
     'ex': ('Der Film dauert zwei Stunden.', '[Wie lange] {dauert} der Film?', 'zwei Stunden')},
    {'k': 'kein', 'f': 'po', 'l': 'A1', 'L': '09', 't': '없다고 말하기 — ein → kein', 'ko': '부정관사가 있거나 관사가 없는 명사는 kein', 'how': '바꾸기',
     'ask': '문장을 부정하세요.',
     'note': '명사 앞에 부정관사가 있거나 관사가 없으면 부정어 nicht 대신 kein + 명사 꼴로 부정해요. 어미는 부정관사와 같아요: ein Auto → kein Auto · einen Hund → keinen Hund · Zeit → keine Zeit.',
     'slots': [[('주어', 'Er'), ('동사', 'hat', 'v'), ('kein + 명사', 'keinen Hund.', 'k')]],
     'ex': ('Er hat einen Hund.', 'Er {hat} [keinen] Hund.')},
    {'k': 'klammer', 'f': 'po', 'l': 'A2', 'L': '10', 't': '문장 괄호 — 동사가 둘로 나뉘어요', 'ko': '조동사 … 원형 · haben … 분사 · 분리동사', 'how': '바꾸기',
     'ask': '표시한 조동사를 넣거나 현재완료(Perfekt)로 바꿔 다시 쓰세요.',
     'note': '동사가 두 부분이면 하나는 둘째 자리, 하나는 문장 끝에 와요. 나머지 말은 모두 그 사이에 들어가요.',
     'slots': [[('첫 자리', 'Sie'), ('동사 1', 'kann', 'v'), ('가운데 자리', 'sehr gut'), ('동사 2 · 끝', 'tanzen.', 'v')]],
     'ex': ('Sie tanzt sehr gut.', 'Sie {kann} sehr gut {tanzen}.', 'können')},
    {'k': 'mitte', 'f': 'po', 'l': 'A2', 'L': '06', 't': '가운데 자리 — 대명사가 먼저', 'ko': '3격과 4격의 순서', 'how': '바꾸기', 'alt': 1,
     'ask': '표시한 명사를 대명사로 바꿔 다시 쓰세요.',
     'note': '대명사는 가운데 자리의 맨 앞에 와요. 명사 둘이면 3격 → 4격, 대명사 둘이면 4격 → 3격 순서예요.',
     'slots': [[('주어', 'Ich'), ('동사', 'schicke', 'v'), ('대명사', 'es', 'k'), ('명사', 'dem Kunden.')],
               [('주어', 'Ich'), ('동사', 'schicke', 'v'), ('4격', 'es', 'k'), ('3격', 'ihm.', 'k')]],
     'mini': 'Ich schicke es dem Kunden.', 'ex': ('Ich schicke dem Kunden das Angebot.', 'Ich {schicke} [es] dem Kunden.', 'das Angebot → es')},
    {'k': 'wasf', 'f': 'po', 'l': 'A2', 'L': '22', 't': 'Was für ein …? · Welcher …? — 종류와 선택을 묻기', 'ko': '어떤 ~ (종류) · 어느 ~ (여럿 가운데 하나)', 'how': '바꾸기', 'alt': 1,
     'ask': '표시한 부분을 묻는 질문으로 바꿔 쓰세요.',
     'note': '「어떤 종류의 ~」는 Was für ein + 명사, 정해진 것 가운데 「어느 ~」는 Welcher + 명사 꼴로 물어요. 명사까지 한 덩어리로 첫 자리에 오고 바로 뒤가 동사예요. 어미는 관사처럼 격에 맞춰요: Was für einen Mantel? · Welchen Mantel? 복수 명사 앞에서는 ein 없이 Was für Schuhe? 꼴이에요.',
     'slots': [[('묻는 말 + 명사', 'Was für ein Auto', 'k'), ('동사', 'fährst', 'v'), ('주어', 'du?')], [('묻는 말 + 명사', 'Welches Auto', 'k'), ('동사', 'gehört', 'v'), ('3격', 'dir?')]],
     'mini': 'Was für ein Auto fährst du?', 'ex': ('Du fährst ein altes Auto.', '[Was für ein Auto] {fährst} du?', 'ein altes Auto')},
    {'k': 'nicht', 'f': 'po', 'l': 'A2', 'L': '09', 't': '부정어 nicht — 어디에 놓나요', 'ko': '문장 전체를 부정하기', 'how': '바꾸기',
     'ask': '문장 전체를 부정하세요.',
     'note': '문장 전체를 부정할 때 nicht 자리는 가운데 자리의 끝이에요. 문장 끝의 동사(분사 · 원형 · 접두어), 형용사, 방향 · 전치사 목적어보다는 앞에 와요.',
     'slots': [[('주어', 'Ich'), ('동사 1', 'habe', 'v'), ('가운데 자리', 'den Film'), ('부정어', 'nicht', 'k'), ('동사 2 · 끝', 'gesehen.', 'v')]],
     'ex': ('Ich habe den Film gesehen.', 'Ich {habe} den Film [nicht] {gesehen}.')},
    {'k': 'vergl', 'f': 'po', 'l': 'B1', 'L': '45', 't': '비교하는 말의 자리 — 문장 끝 동사 뒤에 als · wie', 'ko': '문장 괄호 밖(뒷자리)', 'how': '늘리기',
     'ask': '표시한 비교 대상을 알맞은 자리에 넣으세요.',
     'note': '비교 대상(als … · wie …)은 문장 괄호 밖, 문장 끝의 동사(분사 · 원형 · 전철) 뒤에 와요. 종속절에서도 맨 끝 동사 뒤에 둬요.',
     'slots': [[('주어', 'Er'), ('동사 1', 'kann', 'v'), ('', 'besser'), ('동사 2 · 끝', 'kochen', 'v'), ('뒷자리', 'als ich.', 'k')]],
     'ex': ('Er kann besser kochen.', 'Er {kann} besser {kochen} [als ich].', 'als ich')},
    {'k': 'fokus', 'f': 'po', 'l': 'B1', 'L': '45', 't': '「~도 · ~만 · ~조차」의 자리 — auch · nur · sogar', 'ko': '강조할 말 바로 앞에', 'how': '', 'alt': 1,
     'note': 'auch(~도) · nur(~만) · sogar(~조차 · ~까지) · erst(~에야) · schon(벌써) 같은 말은 강조할 말 바로 앞에 와요. 자리가 바뀌면 뜻도 바뀌어요: Nur ich trinke Wasser.(나만) · Ich trinke nur Wasser.(물만) 첫 자리에서는 강조할 말과 한 덩어리가 되고, 동사는 그대로 둘째 자리예요.',
     'slots': [[('auch + 주어', 'Auch mein Bruder', 'k'), ('동사', 'tanzt.', 'v')], [('주어', 'Er'), ('동사', 'trinkt', 'v'), ('nur + 4격', 'nur Wasser.', 'k')]],
     'mini': 'Auch mein Bruder tanzt.'},
    {'k': 'nsverb', 'f': 'po', 'l': 'B2', 'L': '20', 't': '종속절 끝의 동사 — 활용된 동사가 맨 끝', 'ko': '원형 · 분사 다음에 화법조동사 · haben · werden', 'how': '잇기',
     'ask': '기본 문장을 표시한 말에 이어 종속절로 쓰세요.',
     'note': '종속절에서는 동사가 모두 끝에 모여요. 주문장에서 문장 끝에 있던 원형 · 분사가 먼저 오고, 둘째 자리에 있던 활용된 동사(화법조동사 · haben · sein · werden)가 맨 끝으로 가요. 분리동사는 붙여 써요.',
     'slots': [[('주문장', 'Ich weiß,')], [('연결어', 'dass', 'k'), ('주어 …', 'er heute'), ('원형', 'kommen', 'v'), ('활용된 동사 · 끝', 'kann.', 'v')]],
     'ex': ('Er kann heute kommen.', 'Ich {weiß}, [dass] er heute {kommen} {kann}.', 'Ich weiß, dass …')},

    {'k': 'platz', 'f': 'po', 'l': 'C1', 'L': '', 't': '첫 자리를 채우는 es — Es kamen viele Gäste', 'ko': '주어를 뒤로 보내 새 정보로 내세우기', 'how': '바꾸기',
     'ask': '표시한 말을 첫 자리에 두고 다시 쓰세요.',
     'note': '주어를 뒤로 보내 새 정보로 내세울 때, 비어 있는 첫 자리에 es 한 낱말을 넣어요. 여기서 es 자체는 주어가 아니라서 동사는 뒤에 오는 진짜 주어에 맞춰요: Es kamen viele Gäste. 다른 말이 첫 자리에 오면 자리만 채우던 이 낱말은 빠져요: Gestern kamen viele Gäste. 주어 없는 수동문도 같아요: Es wurde viel gelacht. → Gestern wurde viel gelacht.',
     'slots': [[('첫 자리', 'Es', 'k'), ('동사', 'kamen', 'v'), ('주어', 'viele Gäste.')]],
     'ex': ('Viele Gäste kamen.', '[Es] {kamen} viele Gäste.', 'es')},
    # ── 늘리기: 뼈대에 말을 더하기
    {'k': 'oft', 'f': 'er', 'l': 'A1', 'L': '06', 't': '얼마나 자주 — immer · oft · manchmal · nie', 'ko': '횟수를 말하는 부사는 동사 바로 뒤', 'how': '늘리기',
     'ask': '표시한 말을 알맞은 자리에 넣으세요.',
     'note': '얼마나 자주 하는지 말하는 부사(immer · meistens · oft · manchmal · selten · nie)는 동사 바로 뒤, 명사 목적어 앞에 와요. 대명사 목적어가 있으면 그 뒤에 와요: Ich sehe ihn oft. 문장을 manchmal · oft 같은 부사로 시작할 수도 있어요. 그때도 동사는 둘째 자리예요: Manchmal trinke ich Tee.',
     'slots': [[('주어', 'Ich'), ('동사', 'trinke', 'v'), ('얼마나 자주', 'oft', 'k'), ('4격', 'Tee.')]],
     'ex': ('Ich trinke Tee.', 'Ich {trinke} [oft] Tee.', 'oft')},
    {'k': 'angabe', 'f': 'er', 'l': 'A2', 'L': '06', 't': '언제 · 어떻게 · 어디서 넣기 — 시간 → 이유 → 방법 → 장소', 'ko': '', 'how': '늘리기',
     'ask': '표시한 말을 기본 순서(시간 → 이유 → 방법 → 장소)에 맞게 넣으세요. 하나를 첫 자리에 둬도 돼요.',
     'note': '가운데 자리에서는 시간 → 이유 → 방법 → 장소 순서가 기본이에요. 그중 하나를 첫 자리로 옮겨도 돼요.',
     'slots': [[('주어', 'Ich'), ('동사', 'gehe', 'v'), ('시간', 'heute', 'k'), ('방법', 'zu Fuß', 'k'), ('장소', 'zur Uni.')]],
     'ex': ('Ich gehe zur Uni.', 'Ich {gehe} [heute] [zu Fuß] zur Uni.', 'zu Fuß · heute')},
    {'k': 'partikel', 'f': 'er', 'l': 'B1', 'L': '21', 't': '작은 말 넣기 — doch · mal · ja · denn · eigentlich', 'ko': '말투를 바꾸는 말은 동사 · 대명사 바로 뒤', 'how': '늘리기',
     'ask': '표시한 말을 알맞은 자리에 넣으세요.',
     'note': '말투를 부드럽게 하거나 놀람 · 궁금함을 더하는 작은 말이에요. 첫 자리에는 오지 못하고, 동사와 대명사 바로 뒤, 가운데 자리의 앞쪽에 와요.',
     'slots': [[('동사', 'Komm', 'v'), ('작은 말', 'doch mal', 'k'), ('전철 · 끝', 'her!', 'v')]],
     'ex': ('Komm her!', '{Komm} [doch mal] {her}!', 'doch mal')},
    {'k': 'nomen', 'f': 'er', 'l': 'B1', 'L': '', 't': '명사 늘리기 — 형용사 · 전치사구 · 2격', 'ko': '명사 앞뒤에 말 붙이기', 'how': '늘리기',
     'ask': '표시한 말로 명사를 꾸며 다시 쓰세요.',
     'note': '형용사는 관사와 명사 사이에 들어가고, 전치사구와 2격은 명사 바로 뒤에 붙어요. 꾸미는 말이 붙어도 한 성분이라 함께 움직여요.',
     'slots': [[('주어 + 동사', 'Wir mieten'), ('관사', 'ein'), ('형용사', 'kleines', 'k'), ('명사', 'Haus'), ('뒤에 붙는 말', 'am See.', 'k')]],
     'ex': ('Wir mieten ein Haus.', 'Wir {mieten} ein [kleines] Haus [am See].', 'klein · am See')},
    {'k': 'objsatz', 'f': 'er', 'l': 'A2', 'L': '20', 't': '문장을 목적어로 — dass · ob · 의문사', 'ko': '~라고 · ~인지 말하고 묻기', 'how': '잇기',
     'ask': '표시한 말을 써서, 문장을 종속절로 만들어 주문장 뒤에 이으세요.',
     'note': '「무엇을」 자리에 문장이 통째로 들어가요. 들어간 문장은 종속절이라 동사가 맨 끝으로 가요. 예 · 아니요 질문은 ob, 의문사 질문은 그 의문사로 시작해요.',
     'slots': [[('주문장', 'Paul sagt,'), ('연결어', 'dass', 'k'), ('주어 …', 'er müde'), ('동사 · 끝', 'ist.', 'v')]],
     'ex': ('Paul sagt: „Ich bin müde.“', 'Paul {sagt}, [dass] er müde {ist}.')},
    {'k': 'soll', 'f': 'er', 'l': 'A2', 'L': '10', 't': '시키는 말 전하기 — Der Arzt sagt, ich soll …', 'ko': '명령문 → sollen + 원형', 'how': '바꾸기',
     'ask': '따옴표 안의 시키는 말을 sollen 문장으로 바꿔 전하세요.',
     'note': '남이 시키거나 부탁한 말을 전할 때는 명령문을 sollen + 원형으로 바꿔요. 주어는 그 말을 들은 사람이에요: „Trinken Sie viel!“ → ich soll viel trinken. dein · mir 같은 말도 지금 말하는 사람에 맞춰 바꿔요. dass 문장으로 이어도 돼요: Der Arzt sagt, dass ich viel schlafen soll.',
     'slots': [[('옮기는 말', 'Der Arzt sagt,')], [('주어', 'ich'), ('조동사', 'soll', 'v'), ('가운데 자리', 'viel'), ('원형 · 끝', 'schlafen.', 'v')]],
     'ex': ('Der Arzt sagt zu mir: „Schlafen Sie viel!“', 'Der Arzt {sagt}, ich {soll} viel {schlafen}.')},
    {'k': 'zuinf', 'f': 'er', 'l': 'B1', 'L': '28', 't': 'zu + 원형 — 문장을 줄여 붙이기', 'ko': '~하는 것을 · ~하기를', 'how': '바꾸기',
     'ask': 'zu 부정형을 써서 한 문장으로 쓰세요.',
     'note': '주문장과 주어가 같으면 주어와 접속사를 빼고 줄여 붙여요. zu + 원형은 맨 끝에 오고, 분리동사는 한 단어로 써요(kennenzulernen).',
     'slots': [[('주문장', 'Ich hoffe,'), ('가운데 자리', 'bald fertig'), ('zu + 원형 · 끝', 'zu sein.', 'v')]],
     'ex': ('Ich hoffe, dass ich bald fertig bin.', 'Ich {hoffe}, bald fertig {zu sein}.')},
    {'k': 'rel', 'f': 'er', 'l': 'B1', 'L': '29', 't': '관계문 — 명사 바로 뒤에 문장 붙이기', 'ko': '~하는 · ~한 + 명사', 'how': '잇기',
     'ask': '둘째 문장을 관계문으로 바꿔 첫 문장의 명사 뒤에 넣으세요.',
     'note': '관계문은 꾸미는 명사 바로 뒤에 와요. 관계대명사(전치사가 있으면 전치사 + 관계대명사)로 시작하고 동사는 맨 끝이에요. 앞뒤에 쉼표를 써요.',
     'slots': [[('주문장', 'Das ist'), ('명사', 'die Kollegin,')], [('관계대명사', 'die', 'k'), ('가운데 자리', 'aus Wien'), ('동사 · 끝', 'kommt.', 'v')]],
     'ex': ('Das ist die Kollegin. Sie kommt aus Wien.', 'Das {ist} die Kollegin, [die] aus Wien {kommt}.')},
    {'k': 'relw', 'f': 'er', 'l': 'B1', 'L': '29', 't': 'wo · was 관계문 — der Ort, wo … · alles, was …', 'ko': '장소에는 wo, alles · etwas · nichts 뒤에는 was', 'how': '잇기',
     'ask': '둘째 문장을 표시한 말로 시작하는 관계문으로 바꿔 앞 문장에 이으세요.',
     'note': '장소를 꾸밀 때는 in dem · in der 대신 wo 한 낱말로 이을 수 있어요. 도시 · 나라 이름 뒤에는 wo만 써요: Ulm, wo … alles · etwas · nichts · vieles · das Beste 같은 말 뒤에는 관계대명사 was 꼴을 써요. 둘 다 종속절이라 동사는 맨 끝이에요. 둘째 문장의 dort · es 같은 말은 빼요.',
     'slots': [[('주문장', 'Das ist'), ('명사', 'das Haus,')], [('관계부사', 'wo', 'k'), ('주어 …', 'ich'), ('동사 · 끝', 'geboren bin.', 'v')]],
     'ex': ('Das ist das Haus. Ich bin dort geboren.', 'Das {ist} das Haus, [wo] ich {geboren} {bin}.', 'wo')},
    {'k': 'appos', 'f': 'er', 'l': 'B2', 'L': '46', 't': '동격 — 명사 뒤에 쉼표로 설명 붙이기', 'ko': '설명하는 명사구는 앞 명사와 같은 격', 'how': '잇기',
     'ask': '둘째 문장을 동격으로 줄여 첫 문장의 명사 뒤에 넣으세요.',
     'note': '명사 바로 뒤에 쉼표를 찍고 그 명사를 설명하는 명사구를 붙여요. 둘째 문장의 주어와 동사는 빼요. 설명하는 명사구는 앞 명사와 격이 같고, 문장 가운데에 오면 뒤에도 쉼표를 써요.',
     'slots': [[('주문장', 'Das ist'), ('명사', 'Tom,'), ('동격 · 같은 격', 'mein Nachbar.', 'k')]],
     'ex': ('Das ist Tom. Er ist mein Nachbar.', 'Das {ist} Tom, [mein Nachbar].')},
    {'k': 'wasrel', 'f': 'er', 'l': 'B2', 'L': '29', 't': '앞 문장 전체를 받는 관계문 — …, was mich freut', 'ko': '앞 문장의 내용에 한마디 덧붙이기', 'how': '잇기',
     'ask': '둘째 문장을 앞 문장 전체를 받는 관계문으로 바꿔 이으세요.',
     'note': '명사 하나가 아니라 앞 문장의 내용 전체를 받아 덧붙일 때는 was 또는 wo(r) + 전치사로 시작해요. 둘째 문장의 das → was, darüber → worüber, damit → womit. 이 관계문은 늘 앞 문장 뒤에 오고 동사는 맨 끝이에요.',
     'slots': [[('앞 문장', 'Er hat abgesagt,')], [('was · wo(r)-', 'was', 'k'), ('가운데 자리', 'mich sehr'), ('동사 · 끝', 'ärgert.', 'v')]],
     'ex': ('Er hat abgesagt. Das ärgert mich sehr.', 'Er {hat} {abgesagt}, [was] mich sehr {ärgert}.')},
    {'k': 'part', 'f': 'er', 'l': 'B2', 'L': '32', 't': '명사 앞 긴 수식어 — 관계문을 명사 앞으로', 'ko': '현재분사 · 과거분사', 'how': '바꾸기',
     'ask': '둘째 문장을 분사 수식어로 바꿔 첫 문장의 명사 앞에 넣으세요.',
     'note': '관사와 명사 사이에 수식어가 통째로 들어가요: 관사 + 딸린 말 + 분사 + 명사. 지금 하고 있는 일은 현재분사, 끝난 일과 수동은 과거분사예요.',
     'slots': [[('관사', 'Der'), ('딸린 말 + 분사', 'laut bellende', 'k'), ('명사', 'Hund'), ('동사', 'gehört', 'v'), ('', 'mir.')]],
     'ex': ('Der Hund gehört mir. Er bellt laut.', 'Der [laut bellende] Hund {gehört} mir.')},
    {'k': 'indir', 'f': 'er', 'l': 'B2', 'L': '33', 't': '남의 말 옮기기 — Er sagt, er habe …', 'ko': '간접화법: 접속법 I, 꼴이 같으면 접속법 II', 'how': '바꾸기',
     'ask': '따옴표 안의 말을 간접화법으로 옮기세요.',
     'note': '남의 말을 옮길 때 글에서는 접속법 I 꼴을 써요: er habe · sie sei · er komme · sie könne. 말하는 사람에 맞춰 대명사도 바꿔요: ich → er · sie, mein → sein · ihr. 접속법 I 꼴이 직설법과 같으면(sie haben) 접속법 II 꼴로 바꿔요: sie hätten. 접속사 없이 주문장 어순으로 쓰거나, dass + 동사 맨 끝으로 써요.',
     'slots': [[('옮기는 말', 'Sie sagt,')], [('주어', 'sie'), ('접속법 I', 'habe', 'v'), ('', 'keine Lust.')]],
     'ex': ('Sie sagt: „Ich habe keine Lust.“', 'Sie {sagt}, sie {habe} keine Lust.')},
    {'k': 'gerundiv', 'f': 'er', 'l': 'C1', 'L': '41', 't': '명사 앞 긴 수식어 2 — zu + 현재분사', 'ko': '~되어야 하는 · ~될 수 있는 + 명사', 'how': '바꾸기',
     'ask': '둘째 문장을 zu + 현재분사 수식어로 바꿔 첫 문장의 명사 앞에 넣으세요.',
     'note': '「~되어야 하는 · ~될 수 있는」을 명사 앞에서 말하는 글말 틀이에요: 관사 + 딸린 말 + zu + 현재분사 + 명사. 둘째 문장의 화법조동사와 수동의 조동사(müssen · können · werden)는 빼요. 분리동사는 한 단어로 써요: auszufüllend.',
     'slots': [[('주문장', 'Das ist'), ('관사', 'ein'), ('zu + 현재분사', 'zu lösendes', 'k'), ('명사', 'Problem.')]],
     'ex': ('Das ist ein Problem. Es muss gelöst werden.', 'Das {ist} ein [zu lösendes] Problem.')},

    {'k': 'partsatz', 'f': 'er', 'l': 'C1', 'L': '41', 't': '분사구문 — In Köln angekommen, …', 'ko': '종속절을 분사 하나로 줄여 앞에 두기', 'how': '바꾸기',
     'ask': '종속절을 분사구문으로 줄여, 분사구문으로 문장을 시작하세요.',
     'note': '종속절과 주문장의 주어가 같을 때, 연결어 · 주어 · 조동사를 빼고 분사를 맨 끝에 둬요. 끝난 일과 당한 일은 과거분사(in Köln angekommen), 동시에 하는 일은 현재분사(laut lachend)예요. 분사구문이 첫 자리를 차지해서 바로 뒤에 주문장의 동사가 와요. 쉼표는 써도 되고 빼도 돼요. genau genommen 같은 굳은 표현에는 보통 쓰지 않아요.',
     'slots': [[('분사구문 = 첫 자리', 'In Köln angekommen,', 'k')], [('동사', 'rief', 'v'), ('주어', 'sie'), ('', 'ihn'), ('전철', 'an.', 'v')]],
     'ex': ('Als sie in Köln angekommen war, rief sie ihn an.', '[In Köln angekommen], {rief} sie ihn {an}.')},
    # ── 잇기: 두 문장을 하나로
    {'k': 'null', 'f': 've', 'l': 'A1', 'L': '19', 't': '그대로 잇기 — und · aber · oder · denn', 'ko': '뒤 문장의 순서는 그대로', 'how': '잇기',
     'ask': '표시한 연결어로 두 문장을 이으세요.',
     'note': '이 연결어(und · aber · oder · denn · sondern)는 자리를 차지하지 않아요(0자리). 뒤 문장은 순서 그대로예요: 연결어 + 첫 자리 + 동사.',
     'slots': [[('앞 문장', 'Ich esse ein Brötchen,')], [('0자리', 'denn', 'k'), ('첫 자리', 'ich'), ('동사', 'habe', 'v'), ('', 'Hunger.')]],
     'ex': ('Ich habe Hunger. Ich esse ein Brötchen.', 'Ich {esse} ein Brötchen, [denn] ich {habe} Hunger.', 'denn')},
    {'k': 'adv', 'f': 've', 'l': 'A2', 'L': '19', 't': '연결어가 첫 자리 — deshalb · trotzdem · dann', 'ko': '연결어 바로 뒤에 동사', 'how': '잇기',
     'ask': '둘째 문장을 표시한 연결어로 시작해 이으세요.',
     'note': '이 연결어(deshalb · trotzdem · dann · außerdem · sonst)는 첫 자리를 차지해요. 그래서 바로 뒤에 동사가 오고 주어는 그 뒤로 가요.',
     'slots': [[('앞 문장', 'Ich habe Hunger,')], [('첫 자리', 'deshalb', 'k'), ('동사', 'esse', 'v'), ('주어', 'ich'), ('', 'ein Brötchen.')]],
     'ex': ('Ich habe Hunger. Ich esse ein Brötchen.', 'Ich {habe} Hunger, [deshalb] {esse} ich ein Brötchen.', 'deshalb')},
    {'k': 'sub', 'f': 've', 'l': 'A2', 'L': '20', 't': '종속절 잇기 1 — weil · wenn · obwohl', 'ko': '연결어 뒤에서는 동사가 맨 끝', 'how': '잇기',
     'ask': '표시한 연결어로 종속절을 만들어 두 문장을 이으세요.',
     'note': 'weil · wenn · obwohl 뒤는 종속절이라 활용된 동사가 맨 끝으로 가요. 주문장과 종속절 사이에는 쉼표를 써요.',
     'slots': [[('주문장', 'Ich esse ein Brötchen,')], [('연결어', 'weil', 'k'), ('주어 …', 'ich Hunger'), ('동사 · 끝', 'habe.', 'v')]],
     'ex': ('Ich habe Hunger. Ich esse ein Brötchen.', 'Ich {esse} ein Brötchen, [weil] ich Hunger {habe}.', 'weil')},
    {'k': 'sub2', 'f': 've', 'l': 'B1', 'L': '27', 't': '종속절 잇기 2 — als · bevor · nachdem · während · damit · falls', 'ko': '때 · 목적 · 조건도 같은 틀', 'how': '잇기',
     'ask': '표시한 연결어로 종속절을 만들어 두 문장을 이으세요.',
     'note': '연결어가 달라도 틀은 같아요: 연결어 + 주어 + … + 동사(끝). 기본 문장에만 있는 말(dann · vorher · vielleicht · sollen)은 빼요.',
     'slots': [[('주문장', 'Ich rufe dich an,')], [('연결어', 'bevor', 'k'), ('주어 …', 'ich'), ('동사 · 끝', 'losfahre.', 'v')]],
     'ex': ('Ich fahre los. Vorher rufe ich dich an.', 'Ich {rufe} dich {an}, [bevor] ich {losfahre}.', 'bevor')},
    {'k': 'sub3', 'f': 've', 'l': 'B2', 'L': '27', 't': '종속절 잇기 3 — indem · sobald · solange · bis · sodass', 'ko': '방법 · 시점 · 결과도 같은 틀', 'how': '잇기',
     'ask': '표시한 연결어로 종속절을 만들어 두 문장을 이으세요.',
     'note': '틀은 같아요: 연결어 + 주어 + … + 동사(끝). indem: ~함으로써(방법) · sobald: ~하자마자 · solange: ~하는 동안은 · bis: ~할 때까지 · sodass: 그래서 ~(결과). 기본 문장에만 있는 말(dann · so lange · deshalb · sofort)은 빼요.',
     'slots': [[('주문장', 'Wir warten,')], [('연결어', 'bis', 'k'), ('주어 …', 'der Regen'), ('동사 · 끝', 'aufhört.', 'v')]],
     'ex': ('Wir warten. Dann hört der Regen auf.', 'Wir {warten}, [bis] der Regen {aufhört}.', 'bis')},
    {'k': 'vorn', 'f': 've', 'l': 'B1', 'L': '20', 't': '종속절을 앞에 — 동사와 동사가 만나요', 'ko': '종속절이 첫 자리', 'how': '잇기',
     'ask': '표시한 연결어로 종속절을 만들고, 종속절로 문장을 시작하세요.',
     'note': '종속절 전체가 첫 자리를 차지해요. 그래서 쉼표 바로 뒤에 주문장의 동사가 와요: … 동사, 동사 + 주어 ….',
     'slots': [[('종속절 = 첫 자리', 'Da heute Feiertag ist,', 'k')], [('동사', 'sind', 'v'), ('주어', 'die Geschäfte'), ('', 'geschlossen.')]],
     'ex': ('Heute ist Feiertag. Die Geschäfte sind geschlossen.', '[Da] heute Feiertag {ist}, {sind} die Geschäfte geschlossen.', 'da')},
    {'k': 'umzu', 'f': 've', 'l': 'B1', 'L': '28', 't': 'zu + 원형으로 잇기 — um … zu · ohne … zu · statt … zu', 'ko': '~하려고 · ~하지 않고 · ~하는 대신', 'how': '잇기',
     'ask': '둘째 문장을 표시한 틀로 바꿔 이으세요.',
     'note': '두 문장의 주어가 같을 때 써요. 둘째 문장의 주어(와 wollen · möchten · nicht)를 빼고, 맨 끝에 zu + 원형을 둬요.',
     'slots': [[('주문장', 'Ich gehe zur Post,')], [('연결어', 'um', 'k'), ('가운데 자리', 'ein Paket'), ('zu + 원형 · 끝', 'abzuholen.', 'v')]],
     'ex': ('Ich gehe zur Post. Ich will ein Paket abholen.', 'Ich {gehe} zur Post, [um] ein Paket {abzuholen}.', 'um … zu')},
    {'k': 'kurz', 'f': 've', 'l': 'B2', 'L': '37', 't': '문장을 전치사구로 줄이기 — wegen · trotz · bei · nach · vor', 'ko': '종속절 대신 전치사 + 명사', 'how': '바꾸기',
     'ask': '문장 하나를 표시한 전치사구로 줄여 한 문장으로 쓰세요.',
     'note': '문장 하나가 성분 하나(전치사 + 명사)로 줄어요. 전치사구가 첫 자리에 오면 바로 뒤에 동사가 와요. 동사 · 형용사는 명사로, 부사는 형용사로 바꿔요.',
     'slots': [[('전치사구 = 첫 자리', 'Wegen des Staus', 'k'), ('동사', 'kommen', 'v'), ('주어', 'wir'), ('', 'später.')]],
     'ex': ('Es gibt einen Stau. Wir kommen später.', '[Wegen des Staus] {kommen} wir später.', 'wegen')},
    {'k': 'adv2', 'f': 've', 'l': 'B2', 'L': '37', 't': '첫 자리 연결어 2 — dennoch · folglich · stattdessen', 'ko': '글에 어울리는 연결어, 바로 뒤에 동사', 'how': '잇기',
     'ask': '둘째 문장을 표시한 연결어로 시작해 이으세요.',
     'note': 'deshalb · trotzdem 같은 자리예요. 첫 자리를 차지하니까 바로 뒤에 동사가 오고 주어는 그 뒤로 가요. dennoch: 그럼에도 · folglich: 따라서 · allerdings: 다만 · stattdessen: 그 대신 · dagegen: 반면에 · inzwischen: 그사이에 · schließlich: 어쨌든 ~이니까. 앞 문장을 마침표로 끝내고 새 문장으로 시작해도 돼요.',
     'slots': [[('앞 문장', 'Der Weg ist lang,')], [('첫 자리', 'dennoch', 'k'), ('동사', 'gehen', 'v'), ('주어', 'wir'), ('', 'zu Fuß.')]],
     'ex': ('Der Weg ist lang. Wir gehen zu Fuß.', 'Der Weg {ist} lang, [dennoch] {gehen} wir zu Fuß.', 'dennoch')},
    {'k': 'odass', 'f': 've', 'l': 'B2', 'L': '37', 't': '종속절 잇기 4 — ohne dass · anstatt dass · dadurch, dass', 'ko': '두 문장의 주어가 다를 때', 'how': '잇기',
     'ask': '표시한 연결어로 종속절을 만들어 두 문장을 이으세요.',
     'note': '두 문장의 주어가 같으면 ohne … zu · statt … zu 틀로 줄이고, 다르면 ohne dass · anstatt dass 문장으로 써요. 이 연결어에는 부정이 들어 있어서 둘째 문장의 부정어는 빼거나 바꿔요: niemand → jemand · nichts → etwas. dadurch, dass …: ~함으로써(방법 · 원인). dadurch 자리는 주문장의 가운데이거나 맨 앞이에요.',
     'slots': [[('주문장', 'Er ging,')], [('연결어', 'ohne dass', 'k'), ('주어 …', 'wir es'), ('동사 · 끝', 'merkten.', 'v')]],
     'ex': ('Er ging. Wir merkten es nicht.', 'Er {ging}, [ohne dass] wir es {merkten}.', 'ohne dass')},
    {'k': 'kurz2', 'f': 've', 'l': 'C1', 'L': '38', 't': '종속절을 명사구로 — 명사 중심 문장', 'ko': '접속사 → 전치사, 동사 → 명사', 'how': '바꾸기',
     'ask': '표시한 전치사가 이끄는 명사구로 줄여 한 문장으로 쓰세요.',
     'note': '네 가지가 바뀌어요: 접속사 → 전치사, 동사 → 명사, 주어 → 명사 뒤의 2격(대명사면 소유관사), 부사 → 형용사. 명사구가 첫 자리에 오면 바로 뒤에 동사가 와요.',
     'slots': [[('명사구 = 첫 자리', 'Nach der Abfahrt des Zuges', 'k')], [('동사', 'wurde', 'v'), ('주어', 'der Bahnsteig'), ('', 'leer.')]],
     'ex': ('Nachdem der Zug abgefahren war, wurde der Bahnsteig leer.', '[Nach der Abfahrt des Zuges] {wurde} der Bahnsteig leer.', 'nach')},

    {'k': 'sub4', 'f': 've', 'l': 'C1', 'L': '37', 't': '종속절 잇기 5 — zumal · ehe · sofern · wohingegen · wenngleich', 'ko': '글에 어울리는 연결어', 'how': '잇기',
     'ask': '표시한 연결어로 종속절을 만들어 두 문장을 이으세요.',
     'note': '뜻은 새로워도 틀은 다른 종속절과 같아요: 연결어 + 주어 + … + 동사(끝). zumal: 게다가 ~하니까 · ehe: ~하기 전에 · sofern: ~한다면 · wohingegen: ~하는 반면 · wenngleich: 비록 ~하지만. zumal 절과 wohingegen 절은 주문장 뒤에 와요.',
     'slots': [[('주문장', 'Ich gehe zu Fuß,')], [('연결어', 'zumal', 'k'), ('주어 …', 'das Wetter schön'), ('동사 · 끝', 'ist.', 'v')]],
     'ex': ('Ich gehe zu Fuß. Außerdem ist das Wetter schön.', 'Ich {gehe} zu Fuß, [zumal] das Wetter schön {ist}.', 'zumal')},
    {'k': 'insof', 'f': 've', 'l': 'C1', 'L': '37', 't': 'insofern …, als … — ~라는 점에서', 'ko': '어떤 점에서 그런지 좁혀 말하기', 'how': '잇기',
     'ask': 'insofern …, als … 틀로 두 문장을 이으세요.',
     'note': '먼저 평가하고, 어떤 점에서 그런지 als 절로 좁혀 말해요. insofern 자리는 평가하는 말 바로 앞이고, als 뒤는 종속절이라 동사가 맨 끝이에요. 같은 뜻으로 insoweit …, als … 틀도 써요.',
     'slots': [[('주문장', 'Das ist'), ('', 'insofern', 'k'), ('평가', 'gut,')], [('연결어', 'als', 'k'), ('주어 …', 'es Zeit'), ('동사 · 끝', 'spart.', 'v')]],
     'ex': ('Das ist gut. Es spart Zeit.', 'Das {ist} [insofern] gut, [als] es Zeit {spart}.')},

    # ── 구문: 통째로 익히는 틀
    {'k': 'moechte', 'f': 'ra', 'l': 'A1', 'L': '10', 't': 'möchte … + 원형 — 하고 싶은 일', 'ko': '동사 möchte + 문장 끝의 원형', 'how': '바꾸기',
     'ask': '하고 싶은 일로 바꿔 쓰세요(möchte + 원형).',
     'note': 'möchte(~하고 싶다)는 둘째 자리에 오고, 원래 동사는 원형이 되어 문장 끝으로 가요. 주어에 맞춰 써요: ich möchte · du möchtest · er möchte · wir möchten · ihr möchtet. 명사만 붙여 「~을 원해요」라고도 해요: Ich möchte einen Kaffee.',
     'slots': [[('주어', 'Ich'), ('동사 1', 'möchte', 'v'), ('가운데 자리', 'einen Tee'), ('원형 · 끝', 'trinken.', 'v')]],
     'ex': ('Ich trinke einen Tee.', 'Ich {möchte} einen Tee {trinken}.')},
    {'k': 'kmd', 'f': 'ra', 'l': 'A1', 'L': '10', 't': 'können · müssen · dürfen + 원형 — ~할 수 있다 · 해야 하다 · 해도 되다', 'ko': '둘째 자리에 조동사, 문장 끝에 원형', 'how': '',
     'note': '조동사는 주어에 맞춰 둘째 자리에 오고, 원래 동사는 원형이 되어 문장 끝으로 가요. können: ~할 수 있다 · müssen: ~해야 하다 · dürfen: ~해도 되다 · nicht dürfen: ~하면 안 되다 · wollen: ~하려고 하다. 주어가 ich · er · sie일 때는 꼴이 같아요: ich kann · er kann.',
     'slots': [[('주어', 'Er'), ('조동사', 'muss', 'v'), ('가운데 자리', 'morgen'), ('원형 · 끝', 'arbeiten.', 'v')]]},
    {'k': 'bitte', 'f': 'ra', 'l': 'A2', 'L': '30', 't': '공손한 부탁 — Könnten Sie …? · Würden Sie …?', 'ko': '명령문 대신 질문으로', 'how': '바꾸기',
     'ask': '표시한 틀로 공손하게 부탁하는 문장을 쓰세요.',
     'note': '부탁을 명령문 대신 질문으로 하면 부드러워져요. 가정의 형태(könnten · würden)가 맨 앞에 오고, 원형은 문장 끝으로 가요. bitte 자리는 가운데 자리예요. 「~을 주세요」는 Ich hätte gern + 4격으로 말해요.',
     'slots': [[('동사 · 맨 앞', 'Könnten', 'v'), ('주어', 'Sie'), ('가운데 자리', 'mir bitte'), ('원형 · 끝', 'folgen?', 'v')]],
     'ex': ('Folgen Sie mir bitte!', '{Könnten} Sie mir bitte {folgen}?', 'Könnten Sie …?')},
    {'k': 'komp', 'f': 'ra', 'l': 'A2', 'L': '25', 't': '비교하기 — größer als · so groß wie · am größten', 'ko': '~보다 더 · ~만큼 · 가장', 'how': '잇기', 'alt': 1,
     'ask': '표시한 말로 비교하는 한 문장을 쓰세요.',
     'note': '차이가 있으면 비교급(형용사 + -er) + als, 서로 같으면 so + 형용사 + wie, 셋 이상 가운데 「가장」은 am + 최상급(-sten)이에요. als · wie 뒤의 말은 견주는 말과 격이 같아요: Er verdient mehr als ich. 불규칙한 꼴은 외워요: gut – besser – am besten · viel – mehr – am meisten · hoch – höher – am höchsten.',
     'slots': [[('주어', 'Köln'), ('동사', 'ist', 'v'), ('비교급', 'kleiner', 'k'), ('비교 대상', 'als Berlin.', 'k')], [('주어', 'Ich'), ('동사', 'bin', 'v'), ('so + 형용사', 'so alt', 'k'), ('비교 대상', 'wie Sie.', 'k')], [('주어', 'Lisa'), ('동사', 'kommt', 'v'), ('최상급', 'am frühesten.', 'k')]],
     'mini': 'Köln ist kleiner als Berlin.', 'ex': ('Berlin ist sehr groß. Köln ist nicht so groß.', 'Köln {ist} [kleiner] [als] Berlin.', 'kleiner')},
    {'k': 'esist', 'f': 'ra', 'l': 'B1', 'L': '28', 't': 'Es ist + 형용사, … zu + 원형 — ~하는 것은 ~하다', 'ko': '', 'how': '',
     'note': '먼저 평가(Es ist wichtig · schwer · schön)를 말하고, 쉼표 뒤에 무엇이 그런지를 zu + 원형으로 이어요. zu + 원형은 맨 끝에 와요. Es lohnt sich · Es macht Spaß도 같은 틀이에요.',
     'slots': [[('Es ist + 형용사', 'Es ist wichtig,', 'k'), ('가운데 자리', 'viel'), ('zu + 원형 · 끝', 'zu lesen.', 'v')]]},
    {'k': 'wdass', 'f': 'ra', 'l': 'B1', 'L': '20', 't': 'Ich möchte, dass du … — 남에게 바라는 일', 'ko': '바라는 사람과 할 사람이 다를 때', 'how': '바꾸기',
     'ask': '표시한 말로 시작해, 바라는 것을 한 문장으로 쓰세요.',
     'note': '바라는 사람이 직접 하면 möchte + 원형이고(Ich möchte schlafen), 다른 사람이 하기를 바라면 dass 문장으로 써요(Ich möchte, dass du schläfst). dass 뒤는 종속절이라 동사가 맨 끝이에요. 명령문은 주어를 살려 보통 문장으로 바꾸고 bitte · sollen 같은 말은 빼요.',
     'slots': [[('주문장', 'Ich möchte,')], [('연결어', 'dass', 'k'), ('주어 …', 'du mehr'), ('동사 · 끝', 'schläfst.', 'v')]],
     'ex': ('Schlaf bitte mehr!', 'Ich {möchte}, [dass] du mehr {schläfst}.', 'Ich möchte, dass …')},
    {'k': 'zutun', 'f': 'ra', 'l': 'B1', 'L': '28', 't': 'etwas · viel · nichts + zu + 원형 — 할 일 · 먹을 것', 'ko': 'haben · es gibt 문장에서', 'how': '',
     'note': '「~할 것 · ~할 일」은 etwas · viel · nichts + zu + 원형으로 말해요. zu + 원형은 문장 끝에 오고 쉼표를 쓰지 않아요: Ich habe etwas zu trinken. 목적을 말하는 um … zu 틀과 달리 um 없이 써요.',
     'slots': [[('주어', 'Ich'), ('동사', 'habe', 'v'), ('가운데 자리', 'heute viel'), ('zu + 원형 · 끝', 'zu tun.', 'v')]]},
    {'k': 'genug', 'f': 'ra', 'l': 'B1', 'L': '28', 't': '형용사 + genug, um … zu + 원형 — ~할 만큼 ~하다', 'ko': '', 'how': '잇기',
     'ask': '… genug, um … zu 틀로 두 문장을 이으세요.',
     'note': 'genug 자리는 형용사 바로 뒤예요: alt genug. 명사와 함께 쓰면 명사 앞에 와요: genug Zeit. 둘째 문장에서는 주어와 화법조동사, 부정어(nicht)를 빼고 um … zu + 원형으로 이어요.',
     'slots': [[('형용사 + genug', 'Sie ist alt genug,', 'k')], [('연결어', 'um', 'k'), ('가운데 자리', 'allein'), ('zu + 원형 · 끝', 'zu reisen.', 'v')]],
     'ex': ('Sie ist alt genug. Sie kann allein reisen.', 'Sie {ist} alt [genug], [um] allein {zu reisen}.')},
    {'k': 'sodass', 'f': 'ra', 'l': 'B1', 'L': '20', 't': 'so + 형용사, dass … — 너무 ~해서 …하다', 'ko': '', 'how': '잇기',
     'ask': 'so …, dass … 틀로 두 문장을 이으세요.',
     'note': '첫 문장에서는 sehr 대신 so + 형용사를 써요. 결과는 쉼표 뒤 dass 문장으로 말하고, 그 동사는 맨 끝에 와요.',
     'slots': [[('so + 형용사', 'Es ist so kalt,', 'k')], [('연결어', 'dass', 'k'), ('주어 …', 'der See'), ('동사 · 끝', 'zufriert.', 'v')]],
     'ex': ('Es ist sehr kalt. Der See friert zu.', 'Es {ist} [so] kalt, [dass] der See {zufriert}.')},
    {'k': 'zuum', 'f': 'ra', 'l': 'B2', 'L': '28', 't': 'zu + 형용사, um … zu + 원형 — ~하기에는 너무 ~하다', 'ko': '', 'how': '잇기',
     'ask': 'zu …, um … zu 틀로 두 문장을 이으세요.',
     'note': '「너무 ~해서 ~할 수 없다」를 한 문장으로 말하는 틀이에요. 첫 문장의 sehr 대신 zu + 형용사를 쓰고, 둘째 문장에서는 주어, 화법조동사, 부정어(nicht)를 빼고 um … zu + 원형으로 바꿔요.',
     'slots': [[('zu + 형용사', 'Der Tee ist zu heiß,', 'k')], [('연결어', 'um', 'k'), ('가운데 자리', 'ihn gleich'), ('zu + 원형 · 끝', 'zu trinken.', 'v')]],
     'ex': ('Der Tee ist sehr heiß. Ich kann ihn nicht gleich trinken.', 'Der Tee {ist} [zu] heiß, [um] ihn gleich {zu trinken}.')},
    {'k': 'je', 'f': 'ra', 'l': 'B1', 'L': '25', 't': 'je + 비교급, desto + 비교급 — ~할수록 더 ~하다', 'ko': '', 'how': '잇기',
     'ask': 'je …, desto … 틀로 두 문장을 이으세요.',
     'note': '앞은 종속절이라 동사가 맨 끝, 뒤는 desto + 비교급 바로 다음에 동사가 와요.',
     'slots': [[('je + 비교급', 'Je länger', 'k'), ('주어 …', 'ich'), ('동사 · 끝', 'schlafe,', 'v')], [('desto + 비교급', 'desto besser', 'k'), ('동사', 'fühle', 'v'), ('주어 …', 'ich mich.')]],
     'ex': ('Ich schlafe länger. Ich fühle mich besser.', '[Je länger] ich {schlafe}, [desto besser] {fühle} ich mich.')},
    {'k': 'paar', 'f': 'ra', 'l': 'B1', 'L': '19', 't': '짝 연결어 — nicht nur … sondern auch · weder … noch', 'ko': '둘 다 · 둘 다 아님 · 둘 중 하나', 'how': '잇기',
     'ask': '표시한 짝 연결어로 한 문장으로 쓰세요.',
     'note': '겹치는 부분(주어 · 동사)은 한 번만 쓰고, 달라지는 두 부분 앞에 짝 연결어를 하나씩 놓아요. sondern · aber 앞에는 쉼표를 써요. 짝은 다섯 가지예요: nicht nur … sondern auch · sowohl … als auch · weder … noch · entweder … oder · zwar … aber.',
     'slots': [[('주어 + 동사', 'Sie liest'), ('짝 1', 'nicht nur', 'k'), ('첫 부분', 'Romane,')], [('짝 2', 'sondern auch', 'k'), ('둘째 부분', 'Gedichte.')]],
     'ex': ('Sie liest Romane. Sie liest auch Gedichte.', 'Sie {liest} [nicht nur] Romane, [sondern auch] Gedichte.', 'nicht nur … sondern auch')},
    {'k': 'einer', 'f': 'ra', 'l': 'B2', 'L': '19', 't': 'einerseits …, andererseits … — 한편으로는 ~, 다른 한편으로는 ~', 'ko': '', 'how': '잇기',
     'ask': 'einerseits …, andererseits … 틀로 두 문장을 이으세요.',
     'note': '서로 맞서는 두 면을 나란히 말하는 틀이에요. 두 연결어 모두 첫 자리를 차지해서 바로 뒤에 동사가 오고, 주어는 그 뒤로 가요. einerseits 자리는 가운데 자리여도 돼요.',
     'slots': [[('첫 자리', 'Einerseits', 'k'), ('동사', 'verdient', 'v'), ('주어 …', 'er gut,')], [('첫 자리', 'andererseits', 'k'), ('동사', 'hat', 'v'), ('주어 …', 'er kaum Freizeit.')]],
     'ex': ('Er verdient gut. Er hat kaum Freizeit.', '[Einerseits] {verdient} er gut, [andererseits] {hat} er kaum Freizeit.')},
    {'k': 'dadass', 'f': 'ra', 'l': 'B2', 'L': '18', 't': 'da(r)- + dass · zu — 전치사 뒤에 문장 잇기', 'ko': 'darauf, dass … · davon, ob …', 'how': '',
     'note': '전치사와 함께 쓰는 동사 뒤에 문장을 이을 때는 전치사 자리에 da(r) + 전치사를 두고, 쉼표 뒤에 dass 문장 · ob 문장 · zu 부정형을 이어요.',
     'slots': [[('주문장', 'Ich freue mich'), ('da(r) + 전치사', 'darauf,', 'k')], [('가운데 자리', 'euch'), ('zu + 원형 · 끝', 'zu besuchen.', 'v')]]},
    {'k': 'wenn2', 'f': 'ra', 'l': 'B1', 'L': '30', 't': '가정의 틀 — Wenn … hätte · wäre, würde …', 'ko': '사실과 반대로 가정하기', 'how': '바꾸기',
     'ask': '사실과 반대로 가정하는 문장으로 쓰세요.',
     'note': '틀은 조건문과 같아요: Wenn + 주어 + … + 동사(끝), 동사 + 주어 + …. 동사만 가정의 형태(hätte · wäre · könnte · würde + 원형)로 바꾸고, 부정과 긍정을 뒤집어요.',
     'slots': [[('연결어', 'Wenn', 'k'), ('주어 …', 'ich einen Hund'), ('동사 · 끝', 'hätte,', 'v')], [('동사', 'würde', 'v'), ('주어 …', 'ich jeden Tag'), ('끝', 'spazieren gehen.', 'v')]],
     'ex': ('Ich habe keinen Hund. Ich gehe nicht jeden Tag spazieren.', '[Wenn] ich einen Hund {hätte}, {würde} ich jeden Tag {spazieren gehen}.')},
    {'k': 'wunsch', 'f': 'ra', 'l': 'B1', 'L': '30', 't': '소망을 말하는 틀 — Wenn … doch …! · Hätte ich doch …!', 'ko': '~라면 좋을 텐데', 'how': '바꾸기', 'alt': 1,
     'ask': '사실과 반대되는 소망을 말하는 문장으로 쓰세요.',
     'note': '이루어지지 않은 바람은 가정의 형태(hätte · wäre · könnte · würde + 원형)로 말하고, doch · nur 같은 말을 넣어요. Wenn 문장은 동사가 맨 끝, Wenn 없이 쓰면 동사가 맨 앞이에요. 기본 문장에만 있는 말(leider)은 빼고, 부정과 긍정을 뒤집어요.',
     'slots': [[('연결어', 'Wenn', 'k'), ('주어', 'ich'), ('', 'doch', 'k'), ('', 'Urlaub'), ('동사 · 끝', 'hätte!', 'v')], [('동사 · 맨 앞', 'Hätte', 'v'), ('주어', 'ich'), ('', 'doch', 'k'), ('', 'Urlaub!')]],
     'mini': 'Wenn ich doch Urlaub hätte!', 'ex': ('Ich habe leider keinen Urlaub.', '[Wenn] ich [doch] Urlaub {hätte}!')},
    {'k': 'v1', 'f': 'ra', 'l': 'B2', 'L': '44', 't': '동사로 시작하는 조건문 — Sollte … · Hätte … · Wäre …', 'ko': '접속사 없이 조건 · 가정 말하기', 'how': '바꾸기',
     'ask': '접속사를 빼고 동사로 시작하는 조건문으로 쓰세요.',
     'note': '접속사(wenn · falls)를 빼면 동사가 문장 맨 앞으로 와요. 뒤의 주문장은 그대로 동사로 시작해요. sollte + 원형은 「혹시 ~한다면」이라는 뜻이에요.',
     'slots': [[('동사 · 맨 앞', 'Sollte', 'v'), ('주어 …', 'der Laden geschlossen'), ('끝', 'sein,', 'v')], [('동사', 'bestellen', 'v'), ('주어 …', 'wir online.')]],
     'ex': ('Vielleicht ist der Laden geschlossen. Dann bestellen wir online.', '{Sollte} der Laden geschlossen {sein}, {bestellen} wir online.', 'Sollte …')},
    {'k': 'wenn3', 'f': 'ra', 'l': 'B2', 'L': '30', 't': '지난 일의 가정 — Wenn … hätte, wäre … gekommen', 'ko': '~했더라면 ~했을 것이다', 'how': '바꾸기',
     'ask': '지난 일을 사실과 반대로 가정하는 문장으로 쓰세요.',
     'note': '이미 지나간 일을 반대로 상상할 때는 두 절 모두 과거분사 + hätte · wäre 꼴이에요. 현재완료의 조동사만 바꾸면 돼요: habe → hätte, bin → wäre. 종속절에서는 과거분사가 먼저, hätte · wäre 자리가 맨 끝이에요. 주문장에서는 쉼표 바로 뒤가 hätte · wäre, 과거분사는 문장 끝이에요. 부정과 긍정은 뒤집어요.',
     'slots': [[('연결어', 'Wenn', 'k'), ('주어 …', 'ich Zeit'), ('분사 + hätte · 끝', 'gehabt hätte,', 'v')], [('동사', 'wäre', 'v'), ('주어', 'ich'), ('과거분사 · 끝', 'gekommen.', 'v')]],
     'ex': ('Ich hatte keine Zeit. Ich bin nicht gekommen.', '[Wenn] ich Zeit {gehabt} {hätte}, {wäre} ich {gekommen}.')},
    {'k': 'haette', 'f': 'ra', 'l': 'B2', 'L': '30', 't': 'hätte … 원형 + sollen — ~했어야 했는데', 'ko': '지난 일을 아쉬워하거나 나무라기', 'how': '바꾸기',
     'ask': '표시한 조동사를 써서 지난 일을 아쉬워하는 문장으로 쓰세요.',
     'note': '하지 않은 일이나 할 수 있었던 일을 돌아보며 말해요: hätte … sollen(~했어야 했다) · hätte … können(~할 수도 있었다) · hätte nicht … dürfen(~하면 안 됐다). 문장 끝은 원형 둘이에요. 본동사가 먼저, 조동사가 맨 끝이에요. aufstehen · fahren 같은 동사도 wäre 대신 hätte 꼴을 써요.',
     'slots': [[('주어', 'Du'), ('동사', 'hättest', 'v'), ('4격', 'mich'), ('원형 + 조동사 · 끝', 'fragen sollen.', 'v')]],
     'ex': ('Du hast mich nicht gefragt. Das war ein Fehler.', 'Du {hättest} mich {fragen} {sollen}.', 'sollen')},
    {'k': 'alsob', 'f': 'ra', 'l': 'B2', 'L': '30', 't': 'als ob + 가정의 형태 — 마치 ~인 것처럼', 'ko': 'so tun, als ob … · aussehen, als ob …', 'how': '',
     'note': '실제와 다른 겉모습 · 느낌을 말하는 틀이에요. als ob 뒤는 종속절이라 동사(가정의 형태: wäre · hätte · wüsste · könnte)가 맨 끝에 와요. ob 없이 쓰면 als 바로 뒤에 동사가 와요: als wäre sie krank.',
     'slots': [[('주문장', 'Sie sieht aus,')], [('연결어', 'als ob', 'k'), ('주어 …', 'sie krank'), ('동사 · 끝', 'wäre.', 'v')]]},
    {'k': 'passiv', 'f': 'ra', 'l': 'B1', 'L': '31', 't': 'werden … 과거분사 — 하는 사람 없이 말하기', 'ko': '~되다 · ~되어야 하다', 'how': '바꾸기',
     'ask': '하는 사람(man · jemand)을 빼고 werden + 과거분사로 바꿔 쓰세요. 시제와 화법조동사는 그대로 둬요.',
     'note': '「무엇을」이던 말이 주어 자리에 와요. 둘째 자리에는 werden, 문장 끝에는 과거분사가 와요. 화법조동사가 있으면 화법조동사가 둘째 자리, 끝은 과거분사 + werden 순서예요.',
     'slots': [[('주어 · 대상', 'Die Schule'), ('werden', 'wird', 'v'), ('가운데 자리', 'gerade'), ('과거분사 · 끝', 'renoviert.', 'v')]],
     'ex': ('Man renoviert gerade die Schule.', 'Die Schule {wird} gerade {renoviert}.')},
    {'k': 'zustand', 'f': 'ra', 'l': 'B1', 'L': '31', 't': 'sein … 과거분사 — ~되어 있다', 'ko': '일이 끝난 뒤의 상태', 'how': '바꾸기',
     'ask': '지금의 상태를 말하는 문장으로 바꿔 쓰세요(sein + 과거분사).',
     'note': 'werden + 과거분사는 일이 일어나는 과정이고(Die Tür wird geschlossen: 문이 닫힌다), sein + 과거분사는 그 일이 끝난 뒤의 상태예요(Die Tür ist geschlossen: 문이 닫혀 있다). 4격이던 말이 주어가 되고, 과거분사는 문장 끝에 와요.',
     'slots': [[('주어 · 대상', 'Der Tisch'), ('sein', 'ist', 'v'), ('가운데 자리', 'schon'), ('과거분사 · 끝', 'gedeckt.', 'v')]],
     'ex': ('Man hat den Tisch schon gedeckt.', 'Der Tisch {ist} schon {gedeckt}.')},
    {'k': 'futur', 'f': 'ra', 'l': 'B1', 'L': '26', 't': 'werden … 원형 — ~할 것이다', 'ko': '앞일을 예측하거나 약속하기', 'how': '바꾸기',
     'ask': '앞일을 말하는 werden + 원형 문장으로 바꿔 쓰세요.',
     'note': '앞으로 일어날 일을 예측하거나 약속할 때 써요. 둘째 자리에 werden, 문장 끝에 원형이 와요. 정해진 일정은 현재형으로 충분해요: Morgen fahre ich nach Köln. 문장 끝이 과거분사면 수동이에요: wird gebaut(지어진다) · wird bauen(지을 것이다).',
     'slots': [[('주어', 'Ich'), ('werden', 'werde', 'v'), ('가운데 자리', 'Ihnen morgen'), ('원형 · 끝', 'helfen.', 'v')]],
     'ex': ('Ich helfe Ihnen morgen.', 'Ich {werde} Ihnen morgen {helfen}.')},
    {'k': 'lassen2', 'f': 'ra', 'l': 'B2', 'L': '42', 't': 'sich lassen · sein + zu + 원형 — ~될 수 있다 · ~되어야 한다', 'ko': '', 'how': '바꾸기',
     'ask': '표시한 틀로 같은 뜻을 나타내세요.',
     'note': '「~될 수 있다」는 sich lassen + 원형, sein + zu + 원형, -bar 형용사로 말할 수 있어요. 「~되어야 한다」는 sein + zu + 원형이에요. 세 틀 모두 화법조동사 없이 써요.',
     'slots': [[('주어 · 대상', 'Das Glas'), ('동사', 'lässt', 'v'), ('', 'sich', 'k'), ('', 'nicht'), ('원형 · 끝', 'öffnen.', 'v')]],
     'ex': ('Man kann das Glas nicht öffnen.', 'Das Glas {lässt} [sich] nicht {öffnen}.', 'sich lassen')},
    {'k': 'bekom', 'f': 'ra', 'l': 'B2', 'L': '42', 't': 'bekommen … 과거분사 — 받는 사람을 주어로', 'ko': '~을 선물 받다 · 설명받다', 'how': '바꾸기',
     'ask': '받는 사람을 주어로 해서 bekommen + 과거분사로 바꿔 쓰세요.',
     'note': '3격이던 받는 사람이 주어가 되는 수동이에요. 4격은 그대로 4격으로 남아요. 둘째 자리에 bekommen, 문장 끝에 과거분사가 와요. 주는 사람은 von + 3격으로 덧붙여요. schenken · schicken · erklären · zeigen · bezahlen처럼 3격과 4격을 함께 받는 동사에 써요.',
     'slots': [[('주어 · 받는 사람', 'Sie'), ('동사', 'bekommt', 'v'), ('4격', 'Blumen'), ('과거분사 · 끝', 'geschenkt.', 'v')]],
     'ex': ('Man schenkt ihr Blumen.', 'Sie {bekommt} Blumen {geschenkt}.')},
    {'k': 'adjzu', 'f': 'ra', 'l': 'B2', 'L': '42', 't': 'sein + 형용사 + zu + 원형 — ~하기 쉽다 · 어렵다', 'ko': '목적어를 주어로 올리기', 'how': '바꾸기',
     'ask': '대상을 주어로 해서 바꿔 쓰세요(sein + 형용사 + zu + 원형).',
     'note': 'Es ist schwer, den Text zu verstehen. 이 문장의 4격(den Text)을 주어로 올리면 짧아져요: Der Text ist schwer zu verstehen. es 한 낱말은 빠지고, zu + 원형 앞에 쉼표를 쓰지 않아요. leicht · schwer · schwierig · einfach · angenehm · gefährlich 같은 형용사와 함께 써요.',
     'slots': [[('주어 · 대상', 'Der Text'), ('동사', 'ist', 'v'), ('형용사', 'schwer', 'k'), ('zu + 원형 · 끝', 'zu verstehen.', 'v')]],
     'ex': ('Es ist schwer, den Text zu verstehen.', 'Der Text {ist} [schwer] {zu verstehen}.')},
    {'k': 'betr', 'f': 'ra', 'l': 'B2', 'L': '', 't': 'Was … betrifft, … — ~에 관해서는', 'ko': '화제를 먼저 꺼내기', 'how': '바꾸기',
     'ask': '표시한 말을 화제로 먼저 꺼내, Was … betrifft 틀로 바꿔 쓰세요.',
     'note': '말할 거리를 먼저 꺼내고 의견을 잇는 틀이에요. 화제는 4격이고, 주어는 was 한 낱말이라 화제가 복수여도 betrifft 꼴 그대로예요: Was die Kosten betrifft, … 이 종속절이 첫 자리를 차지해서 쉼표 바로 뒤에 주문장의 동사가 와요. betrifft 대신 angeht 꼴도 써요.',
     'slots': [[('', 'Was', 'k'), ('화제 · 4격', 'die Miete'), ('동사 · 끝', 'betrifft,', 'v')], [('동사', 'sind', 'v'), ('주어 …', 'wir uns einig.')]],
     'ex': ('Über die Miete sind wir uns einig.', '[Was] die Miete {betrifft}, {sind} wir uns einig.', 'die Miete')},
    {'k': 'jenach', 'f': 'ra', 'l': 'B2', 'L': '44', 't': 'je nachdem, ob · wie · wann … — ~에 따라', 'ko': '조건에 따라 달라지는 일 말하기', 'how': '',
     'note': '조건에 따라 결과가 달라질 때 써요. je nachdem 뒤에 쉼표를 찍고 ob(~인지 아닌지)이나 의문사(wie · wann · wer · wo)로 종속절을 이어요. 동사는 맨 끝이에요. 앞에 올 수도, 뒤에 올 수도 있어요. 명사와 함께 짧게 말할 때는 je nach + 3격이에요: je nach Wetter.',
     'slots': [[('주문장', 'Wir laufen oder fahren,')], [('', 'je nachdem,', 'k'), ('ob · 의문사', 'wie spät', 'k'), ('주어', 'es'), ('동사 · 끝', 'ist.', 'v')]]},
    {'k': 'wer', 'f': 'ra', 'l': 'B2', 'L': '29', 't': 'Wer …, (der) … — ~하는 사람은 누구나', 'ko': '', 'how': '바꾸기',
     'ask': 'Wer …, … 틀로 바꿔 쓰세요.',
     'note': '「~하는 사람은 누구나」를 말하는 틀이에요. Wer 문장은 종속절이라 동사가 끝에 오고, 쉼표 뒤에는 바로 주문장의 동사가 와요. 쉼표 뒤의 der(그 사람은)는 보통 빼지만, 격이 다르면(dem · den) 꼭 써요.',
     'slots': [[('', 'Wer', 'k'), ('가운데 자리', 'viel'), ('동사 · 끝', 'liest,', 'v')], [('동사', 'lernt', 'v'), ('', 'viele Wörter.')]],
     'ex': ('Wenn man viel liest, lernt man viele Wörter.', '[Wer] viel {liest}, {lernt} viele Wörter.')},
    {'k': 'soauch', 'f': 'ra', 'l': 'C1', 'L': '44', 't': 'so + 형용사 … auch — 아무리 ~해도', 'ko': '양보를 강하게 말하기', 'how': '바꾸기',
     'ask': '「아무리 ~해도」 틀로 바꿔 쓰세요.',
     'note': 'so + 형용사가 맨 앞에 오고, 주어 뒤에 auch, 맨 끝에 동사가 와요. 뒤의 주문장은 보통 도치하지 않고 주어부터 시작해요.',
     'slots': [[('so + 형용사', 'So hoch', 'k'), ('주어', 'die Miete'), ('', 'auch', 'k'), ('동사 · 끝', 'ist,', 'v')], [('주문장 · 주어부터', 'wir bleiben in der Wohnung.')]],
     'ex': ('Die Miete ist hoch. Wir bleiben in der Wohnung.', '[So hoch] die Miete [auch] {ist}, wir {bleiben} in der Wohnung.')},
    {'k': 'oboder', 'f': 'ra', 'l': 'C1', 'L': '44', 't': 'Ob … oder …, … — ~이든 ~이든', 'ko': '어느 쪽이든 결과는 같다', 'how': '잇기',
     'ask': '「~이든 ~이든」 틀로 한 문장으로 쓰세요.',
     'note': '어떤 경우든 결과가 같다고 말하는 틀이에요. 두 경우를 ob … oder … 절로 묶고, 겹치는 말은 한 번만 써요. 뒤의 주문장은 보통 도치하지 않고 주어부터 시작해요. 「~이든 아니든」은 끝에 oder nicht 두 낱말을 붙여요: Ob du willst oder nicht, …',
     'slots': [[('', 'Ob', 'k'), ('첫째 경우', 'es regnet'), ('', 'oder', 'k'), ('둘째 경우', 'schneit,')], [('주문장 · 주어부터', 'er geht spazieren.')]],
     'ex': ('Vielleicht regnet es. Vielleicht schneit es. Er geht spazieren.', '[Ob] es regnet [oder] schneit, er {geht} spazieren.')},
    {'k': 'seidenn', 'f': 'ra', 'l': 'C1', 'L': '44', 't': 'es sei denn, … · geschweige denn — ~하지 않는 한 · ~은커녕', 'ko': '예외 말하기 · 더 강하게 부정하기', 'how': '잇기',
     'ask': '표시한 표현으로 두 문장을 이으세요.',
     'note': 'es sei denn 뒤에는 예외를 말해요(~하지 않는 한). 쉼표 뒤에 주문장 순서 그대로 잇거나, dass 문장으로 이어요: …, es sei denn, es regnet. · …, es sei denn, dass es regnet. geschweige denn 앞에는 부정문이 오고, 뒤에는 더 어려운 쪽을 부정어 없이 써요(~은커녕).',
     'slots': [[('주문장', 'Wir gehen wandern,')], [('예외', 'es sei denn,', 'k'), ('주어', 'es'), ('동사', 'regnet.', 'v')]],
     'ex': ('Wir gehen wandern. Nur wenn es regnet, gehen wir nicht.', 'Wir {gehen} {wandern}, [es sei denn], es {regnet}.', 'es sei denn')},
    {'k': 'was', 'f': 'ra', 'l': 'C1', 'L': '', 't': '강조하는 틀 — Was …, ist …', 'ko': '~하는 것은 바로 ~이다', 'how': '바꾸기',
     'ask': 'Was …, ist … 틀로 표시한 말을 강조해서 쓰세요.',
     'note': '강조할 말을 맨 뒤로 보내는 틀이에요. 앞부분(Was + … + 동사)은 종속절이라 동사가 끝에 오고, 쉼표 뒤에 ist + 강조할 말이 와요.',
     'slots': [[('', 'Was', 'k'), ('가운데 자리', 'mir hier'), ('동사 · 끝', 'fehlt,', 'v'), ('동사', 'ist', 'v'), ('강조할 말', 'das Meer.', 'k')]],
     'ex': ('Mir fehlt hier das Meer.', '[Was] mir hier {fehlt}, {ist} das Meer.', 'das Meer')},

    # ── 품사: 같은 뜻을 다른 품사로
    {'k': 'gern', 'f': 'wa', 'l': 'A1', 'L': '25', 't': '좋아하는 일 — 동사 + gern · lieber · am liebsten', 'ko': '「좋아하다」를 부사로 말해요', 'how': '바꾸기',
     'ask': '표시한 말을 써서 같은 뜻의 문장을 쓰세요.',
     'note': '한국어의 「~하기를 좋아하다」는 독일어에서 동사 + gern(부사)으로 말해요. gern 자리는 가운데 자리이고, 관사 없는 목적어(Kaffee · Pizza)보다 보통 앞이에요. 더 좋아하면 lieber, 가장 좋아하면 am liebsten.',
     'slots': [[('주어', 'Ich'), ('동사', 'esse', 'v'), ('부사', 'gern', 'k'), ('4격', 'Schokolade.')]],
     'ex': ('Ich mag Schokolade.', 'Ich {esse} [gern] Schokolade.', 'gern essen')},
    {'k': 'adjadv', 'f': 'wa', 'l': 'A2', 'L': '', 't': '형용사로 동사 꾸미기 — 어미 없이 그대로', 'ko': 'ein guter Koch sein → gut kochen', 'how': '바꾸기',
     'ask': '표시한 동사로 같은 뜻의 문장을 쓰세요.',
     'note': '독일어 형용사는 모양을 바꾸지 않고 부사로도 써요. 명사 앞에서는 어미가 붙지만(ein guter Koch), 동사를 꾸밀 때는 어미가 없어요(kocht gut). 부정은 nicht + 형용사예요.',
     'slots': [[('주어', 'Er'), ('동사', 'kocht', 'v'), ('꾸미는 말 · 어미 없음', 'gut.', 'k')]],
     'ex': ('Er ist ein guter Koch.', 'Er {kocht} [gut].', 'kochen')},
    {'k': 'satzadv', 'f': 'wa', 'l': 'A2', 'L': '', 't': '생각을 부사 하나로 — hoffentlich · vielleicht · leider · bestimmt', 'ko': 'Ich hoffe, dass … → Hoffentlich …', 'how': '바꾸기',
     'ask': '주문장을 표시한 부사로 바꿔 한 문장으로 쓰세요.',
     'note': '말하는 사람의 바람 · 추측 · 아쉬움을 주문장 대신 부사 하나로 말할 수 있어요. 그러면 dass 문장이 주문장이 되어 동사가 둘째 자리로 와요. 부사는 첫 자리나 동사 뒤(nicht 앞)에 둬요.',
     'slots': [[('부사 = 첫 자리', 'Hoffentlich', 'k'), ('동사', 'kommt', 'v'), ('주어 …', 'er pünktlich.')]],
     'ex': ('Ich hoffe, dass er pünktlich kommt.', '[Hoffentlich] {kommt} er pünktlich.', 'hoffentlich')},
    {'k': 'infnom', 'f': 'wa', 'l': 'B1', 'L': '35', 't': '동사를 명사로 — beim Essen · zum Lesen · das Rauchen', 'ko': '원형을 대문자로 쓰면 중성 명사', 'how': '바꾸기',
     'ask': '표시한 꼴로 동사를 명사로 바꿔 한 문장으로 쓰세요.',
     'note': '동사의 원형을 대문자로 쓰면 중성 명사가 돼요(das Lesen). 「~할 때 · ~하다가」: beim, 「~하려고 · ~하는 데」: zum, 「~해서」: vom. 주어 자리에도 올 수 있어요: Rauchen ist verboten.',
     'slots': [[('전치사 + 명사', 'Beim Essen', 'k'), ('동사', 'lese', 'v'), ('주어 …', 'ich nicht.')]],
     'ex': ('Wenn ich esse, lese ich nicht.', '[Beim Essen] {lese} ich nicht.', 'beim')},
    {'k': 'adjnom', 'f': 'wa', 'l': 'B1', 'L': '24', 't': '형용사를 명사로 — etwas Neues · der Bekannte · alles Gute', 'ko': '대문자로 쓰고 어미는 형용사 그대로', 'how': '바꾸기',
     'ask': '형용사를 명사로 바꿔 다시 쓰세요. 꾸밈을 받던 명사는 빼요.',
     'note': '형용사를 대문자로 쓰면 사람이나 일을 가리키는 명사가 돼요. 어미는 형용사일 때와 같아서 관사에 따라 바뀌어요(der Bekannte · ein Bekannter). etwas · nichts · viel · wenig 뒤에는 -es(etwas Neues), alles 뒤에는 -e(alles Gute)가 붙어요.',
     'slots': [[('주어', 'Ich'), ('동사', 'koche', 'v'), ('etwas + 형용사 (대문자)', 'etwas Leckeres.', 'k')]],
     'ex': ('Ich koche ein leckeres Essen.', 'Ich {koche} [etwas Leckeres].', 'etwas')},
    {'k': 'partadv', 'f': 'wa', 'l': 'B2', 'L': '32', 't': '분사로 동작 덧붙이기 — lachend · erschöpft', 'ko': '~하면서 · ~한 채로', 'how': '바꾸기',
     'ask': '둘째 문장을 분사 하나로 줄여 첫 문장에 넣으세요.',
     'note': '분사는 어미 없이 부사처럼 쓸 수 있어요. 동시에 하는 일은 현재분사(원형 + d: lachend), 이미 그렇게 된 상태는 과거분사(erschöpft)예요. 자리는 가운데 자리나 첫 자리예요. 둘째 문장에서는 분사가 될 말만 남겨요.',
     'slots': [[('주어', 'Er'), ('동사', 'kam', 'v'), ('분사 · 어미 없음', 'lachend', 'k'), ('', 'ins Zimmer.')]],
     'ex': ('Er kam ins Zimmer. Er lachte dabei.', 'Er {kam} [lachend] ins Zimmer.')},
    {'k': 'fvg', 'f': 'wa', 'l': 'B2', 'L': '40', 't': '동사를 명사 + 동사로 — eine Entscheidung treffen', 'ko': '기능동사 구문: 뜻은 명사에, 활용은 동사에', 'how': '바꾸기',
     'ask': '표시한 표현으로 같은 뜻의 문장을 쓰세요.',
     'note': '동사 하나 대신 명사 + 뜻이 옅은 동사(treffen · stellen · nehmen · kommen · stehen)로 말하는 틀이에요. 격식 있는 글에 자주 나와요. 명사(전치사 + 명사)는 가운데 자리의 끝, 문장 끝 동사 바로 앞에 와요.',
     'slots': [[('주어', 'Er'), ('기능동사', 'stellt', 'v'), ('3격', 'mir'), ('명사 · 끝', 'eine Frage.', 'k')]],
     'ex': ('Er fragt mich.', 'Er {stellt} mir [eine Frage].', 'eine Frage stellen')},
    {'k': 'vermut', 'f': 'wa', 'l': 'B2', 'L': '36', 't': '짐작을 조동사로 — müssen · dürfte · können · sollen', 'ko': 'bestimmt · wahrscheinlich · vielleicht → 화법조동사', 'how': '바꾸기',
     'ask': '표시한 조동사로 같은 뜻의 문장을 쓰세요.',
     'note': '얼마나 확실한지를 부사 대신 화법조동사로 말해요: 확실하면 müssen, 그럴 것 같으면 dürfte, 그럴 수도 있으면 können · könnte, 남에게 들은 말이면 sollen, 본인이 그렇게 주장하면 wollen. 지난 일은 문장 끝에 과거분사 + haben · sein: Er muss den Zug verpasst haben.',
     'slots': [[('주어', 'Der Schlüssel'), ('조동사', 'muss', 'v'), ('', 'im Auto'), ('원형 · 끝', 'sein.', 'v')]],
     'ex': ('Der Schlüssel ist bestimmt im Auto.', 'Der Schlüssel {muss} im Auto {sein}.', 'müssen')},
    {'k': 'verbal', 'f': 'wa', 'l': 'C1', 'L': '38', 't': '명사구를 문장으로 풀기 — 전치사 → 접속사, 명사 → 동사', 'ko': 'wegen → weil · trotz → obwohl · nach → nachdem', 'how': '바꾸기',
     'ask': '전치사구를 표시한 연결어의 종속절로 풀어 쓰세요.',
     'note': '명사 중심의 문장을 말하듯 풀어 쓰는 틀이에요. 전치사 → 접속사, 명사 → 동사, 명사 뒤의 2격 · 소유관사 → 주어, 형용사 → 부사로 바꿔요. 종속절이 첫 자리에 오면 쉼표 뒤에 바로 주문장의 동사가 와요.',
     'slots': [[('연결어', 'Weil', 'k'), ('주어 …', 'es stark'), ('동사 · 끝', 'regnete,', 'v')], [('동사', 'fiel', 'v'), ('주어', 'das Spiel'), ('끝', 'aus.', 'v')]],
     'ex': ('Wegen des starken Regens fiel das Spiel aus.', '[Weil] es stark {regnete}, {fiel} das Spiel {aus}.', 'weil')},

    {'k': 'umformen', 'f': 'wa', 'l': 'C1', 'L': '43', 't': '조동사를 풀어 쓰기 — können → in der Lage sein', 'ko': '화법조동사 → 형용사 · 명사 + zu + 원형', 'how': '바꾸기',
     'ask': '표시한 표현으로 같은 뜻의 문장을 쓰세요.',
     'note': '글에서는 화법조동사를 형용사 · 명사 표현으로 풀어 써요: können → in der Lage sein · fähig sein · imstande sein, müssen → gezwungen sein · notwendig sein, dürfen → erlaubt sein · berechtigt sein, nicht dürfen → verboten sein, wollen → die Absicht haben · beabsichtigen, sollen → verpflichtet sein. 원래 동사는 zu + 원형이 되어 쉼표 뒤로 가요.',
     'slots': [[('주어', 'Er'), ('동사', 'ist', 'v'), ('표현', 'in der Lage,', 'k')], [('', 'uns'), ('zu + 원형', 'zu helfen.', 'v')]],
     'ex': ('Er kann uns helfen.', 'Er {ist} [in der Lage], uns {zu helfen}.', 'in der Lage sein')},
    {'k': 'nomdass', 'f': 'wa', 'l': 'C1', 'L': '39', 't': 'dass 문장을 명사구로 — der Anstieg der Preise', 'ko': '동사 → 명사, 주어 → 2격 · 소유관사', 'how': '바꾸기',
     'ask': '표시한 명사를 써서 dass 문장을 명사구로 줄이세요.',
     'note': 'dass 문장을 명사구로 줄이면 글이 짧고 단단해져요. 동사는 명사가 되고(steigen → der Anstieg), 주어는 명사 뒤의 2격(der Preise)이나 소유관사(sein · ihr · dein)가 돼요. 부사는 형용사가 되어 명사 앞에 와요: plötzlich abreisen → die plötzliche Abreise. 동사가 전치사를 받으면 명사구 앞에 그 전치사를 써요: sich freuen über + 4격.',
     'slots': [[('명사구', 'Der Anstieg der Preise', 'k'), ('동사', 'stört', 'v'), ('4격', 'viele.')]],
     'ex': ('Dass die Preise steigen, stört viele.', '[Der Anstieg der Preise] {stört} viele.', 'der Anstieg')},
    # ── 전치사: 전치사와 전치사구의 자리
    {'k': 'zeit', 'f': 'pp', 'l': 'A1', 'L': '07', 't': '때를 말하는 전치사 — um · am · im', 'ko': '시각 um · 요일과 하루의 때 am · 달과 계절 im', 'how': '',
     'note': '시각 앞에는 um(um acht Uhr), 요일 · 날짜 · 하루의 때 앞에는 am(am Montag · am Abend), 달 · 계절 앞에는 im(im Juli · im Winter)을 써요. 밤은 in der Nacht, 연도 앞에는 전치사를 쓰지 않아요.',
     'slots': [[('주어', 'Wir'), ('동사', 'essen', 'v'), ('때', 'um zwölf Uhr.', 'k')]]},
    {'k': 'lokal', 'f': 'pp', 'l': 'A1', 'L': '14', 't': '장소를 말하는 전치사 — nach · zu · in · bei · aus', 'ko': '어디로 · 어디에 · 어디에서', 'how': '',
     'note': '어디로: 도시 · 나라 이름 앞에는 nach, 사람 · 건물 앞에는 zu + 3격(zum · zur). 어디에: 도시 · 나라 이름 앞에는 in, 사람 앞에는 bei + 3격. 어디에서: aus + 3격, 사람에게서 올 때는 von + 3격. 집은 따로 외워요: zu Hause(집에) · nach Hause(집으로).',
     'slots': [[('주어', 'Wir'), ('동사', 'fahren', 'v'), ('어디로', 'nach Wien.', 'k')]]},
    {'k': 'vonbis', 'f': 'pp', 'l': 'A2', 'L': '14', 't': '짝으로 쓰는 전치사 — von … bis · von … nach · zwischen … und', 'ko': '~부터 ~까지 · ~에서 ~로 · ~와 ~ 사이', 'how': '',
     'note': '시작과 끝, 두 기준을 전치사 둘로 묶어 말해요. 시간: von … bis, 이동: von … nach · von … zu, 둘 사이: zwischen … und. 장소 앞에서는 bis zu + 3격: bis zum Bahnhof.',
     'slots': [[('주어', 'Ich'), ('동사', 'arbeite', 'v'), ('~부터', 'von neun', 'k'), ('~까지', 'bis fünf.', 'k')]]},
    {'k': 'klprap', 'f': 'pp', 'l': 'A2', 'L': '11', 't': '전치사구와 분리 전철 — 전치사구는 가운데, 전철은 끝', 'ko': 'auf … auf · mit … an · zu … ein', 'how': '늘리기',
     'ask': '표시한 전치사구를 알맞은 자리에 넣으세요.',
     'note': '분리동사에 딸린 전치사구는 문장 괄호 안, 문장 끝의 전철 앞에 와요. 그래서 같은 낱말이 두 번 나오기도 해요: Pass auf die Kinder auf! 앞의 auf(전치사)와 끝의 auf(전철)는 서로 다른 말이에요.',
     'slots': [[('동사', 'Pass', 'v'), ('전치사구', 'auf die Kinder', 'k'), ('전철 · 끝', 'auf!', 'v')]],
     'ex': ('Pass auf!', '{Pass} [auf die Kinder] {auf}!', 'auf die Kinder')},
    {'k': 'zeit2', 'f': 'pp', 'l': 'A2', 'L': '14', 't': '때와 기간의 전치사 — vor · seit · in · nach · ab · bis', 'ko': '~ 전에 · ~ 전부터 · ~ 뒤에 · ~부터 · ~까지', 'how': '',
     'note': 'vor + 3격: 지금보다 앞선 때(~ 전에) · seit + 3격: 그때부터 지금까지(~ 전부터, 동사는 현재형) · in + 3격: 지금부터 얼마 뒤(~ 뒤에) · nach + 3격: 어떤 일이 끝난 뒤 · ab + 3격: 앞으로 시작하는 때 · bis: 끝나는 때. 얼마 동안인지는 전치사 없이 4격으로 써요: zwei Stunden · einen Monat.',
     'slots': [[('주어', 'Ich'), ('동사', 'tanze', 'v'), ('언제부터', 'seit einem Jahr.', 'k')]]},
    {'k': 'pfrage', 'f': 'pp', 'l': 'B1', 'L': '18', 't': '전치사로 묻기 — 전치사는 의문사 앞에', 'ko': 'Mit wem …? · Auf wen …? · Worauf …?', 'how': '바꾸기', 'alt': 1,
     'ask': '표시한 부분을 묻는 질문으로 바꿔 쓰세요.',
     'note': '전치사가 붙은 부분을 물을 때는 전치사가 의문사 앞, 문장 맨 앞에 와요. 사람은 전치사 + wen(4격) · wem(3격), 사물은 wo(r) + 전치사 한 낱말이에요: Auf wen? · Worauf? 전치사를 문장 끝에 남겨 두지 않아요.',
     'slots': [[('전치사 + 의문사', 'Mit wem', 'k'), ('동사', 'lernst', 'v'), ('주어', 'du?')], [('wo(r) + 전치사', 'Worauf', 'k'), ('동사', 'wartest', 'v'), ('주어', 'du?')]],
     'mini': 'Mit wem lernst du?', 'ex': ('Du lernst mit Anna.', '[Mit wem] {lernst} du?', 'mit Anna')},
    {'k': 'dapro', 'f': 'pp', 'l': 'B1', 'L': '18', 't': '전치사 + 대명사 — 사물은 darauf, 사람은 auf ihn', 'ko': 'da(r) + 전치사 · 전치사 + 대명사', 'how': '바꾸기', 'alt': 1,
     'ask': '표시한 전치사구를 대명사로 바꿔 다시 쓰세요.',
     'note': '전치사 뒤의 명사를 대명사로 바꿀 때, 사물 · 일이면 da(r) + 전치사 한 낱말로 쓰고(darauf · damit), 사람이면 전치사 + 대명사로 써요(auf ihn · mit ihr). 모음으로 시작하는 전치사 앞에서는 dar-: darauf · darüber · daran.',
     'slots': [[('주어', 'Wir'), ('동사', 'warten', 'v'), ('da(r) + 전치사', 'darauf.', 'k')], [('주어', 'Wir'), ('동사', 'warten', 'v'), ('전치사 + 대명사', 'auf ihn.', 'k')]],
     'mini': 'Wir warten darauf.', 'ex': ('Wir warten auf die Antwort.', 'Wir {warten} [darauf].', 'auf die Antwort')},
    {'k': 'akkprap', 'f': 'pp', 'l': 'B1', 'L': '18', 't': '사람 + 전치사 목적어 — bitten um · danken für · fragen nach', 'ko': '사람(4격 · 3격)이 먼저, 전치사구는 그 뒤', 'how': '',
     'note': '사람(4격 · 3격)이 먼저 오고, 동사가 정한 전치사구는 그 뒤, 가운데 자리의 끝에 와요: jemanden um etwas bitten · jemandem für etwas danken · jemanden nach etwas fragen · jemanden an etwas erinnern. 전치사구가 둘이면 사람(mit · bei)이 먼저예요.',
     'slots': [[('주어', 'Ich'), ('동사', 'danke', 'v'), ('사람 · 3격', 'dir', 'k'), ('전치사 + 명사', 'für die Hilfe.')]]},
    {'k': 'relprap', 'f': 'pp', 'l': 'B1', 'L': '29', 't': '전치사 + 관계대명사 — 전치사는 관계문의 맨 앞', 'ko': 'der Kollege, mit dem … · das Thema, über das …', 'how': '잇기',
     'ask': '둘째 문장을 관계문으로 바꿔 첫 문장의 명사 뒤에 넣으세요.',
     'note': '관계문 안의 동사 · 형용사에 전치사가 딸려 있으면, 그 전치사가 관계대명사 앞, 관계문의 맨 앞에 와요. 관계대명사의 격은 전치사가 정해요(mit dem · auf den). etwas · alles · nichts 뒤에서는 wo(r) + 전치사를 써요.',
     'slots': [[('주문장', 'Das ist'), ('명사', 'der Kollege,')], [('전치사 + 관계대명사', 'mit dem', 'k'), ('가운데 자리', 'ich das Büro'), ('동사 · 끝', 'teile.', 'v')]],
     'ex': ('Das ist der Kollege. Ich teile mit ihm das Büro.', 'Das {ist} der Kollege, [mit dem] ich das Büro {teile}.')},
    {'k': 'adjprap', 'f': 'pp', 'l': 'B1', 'L': '34', 't': '형용사 · 명사에 딸린 전치사 — zufrieden mit · stolz auf · Angst vor', 'ko': '전치사구는 형용사 앞뒤, 명사 바로 뒤', 'how': '',
     'note': '형용사도 동사처럼 정해진 전치사와 한 묶음이에요: zufrieden mit · stolz auf · abhängig von · bekannt für. 전치사구는 형용사 앞에도 뒤에도 올 수 있어요. 명사에 딸린 전치사구는 늘 명사 바로 뒤에 와요: Angst vor · Lust auf · Interesse an.',
     'slots': [[('주어', 'Ich'), ('동사', 'bin', 'v'), ('전치사 + 명사', 'mit dem Hotel', 'k'), ('형용사', 'zufrieden.')]]},
    {'k': 'postp', 'f': 'pp', 'l': 'B2', 'L': '37', 't': '명사 뒤에 오는 전치사 — meiner Meinung nach · den Fluss entlang', 'ko': 'nach · entlang · gegenüber · zuliebe · zufolge', 'how': '',
     'note': '몇몇 전치사는 명사 뒤에 와요: nach(~에 따르면) · entlang(~을 따라) · gegenüber(~ 맞은편에 · ~에게) · zuliebe(~을 위해) · zufolge(~에 따르면) · über · lang(~ 동안 내내). 명사의 격은 그대로 지켜요: meiner Meinung nach(3격) · den Fluss entlang(4격). 대명사와 쓰는 gegenüber 자리는 늘 뒤예요.',
     'slots': [[('명사 · 3격', 'Meiner Meinung'), ('전치사 · 뒤', 'nach', 'k'), ('동사', 'stimmt', 'v'), ('', 'das.')]]},
    {'k': 'zirkum', 'f': 'pp', 'l': 'B2', 'L': '', 't': '명사를 감싸는 전치사 — um … herum · von … aus · von … an', 'ko': '앞뒤 두 낱말이 한 짝', 'how': '',
     'note': '앞뒤 두 낱말이 한 짝이 되어 명사를 감싸는 전치사가 있어요: um … herum(~ 둘레에) · von … aus(~에서 보면 · ~에서부터) · von … an(~부터 쭉) · an … vorbei(~ 옆을 지나) · um … willen(~을 위해). 뒤의 낱말을 빠뜨리지 않아요.',
     'slots': [[('앞 낱말', 'Von', 'k'), ('명사', 'hier'), ('뒤 낱말', 'aus', 'k'), ('동사', 'sieht', 'v'), ('', 'man alles.')]]},
    {'k': 'genprap', 'f': 'pp', 'l': 'C1', 'L': '37', 't': '2격 전치사 — aufgrund · angesichts · infolge', 'ko': '격식 있는 글에서 이유 · 근거 · 계기를 말하는 전치사 + 2격', 'how': '',
     'note': '격식 있는 글에서는 2격을 받는 전치사로 이유 · 근거 · 계기를 짧게 말해요: aufgrund(~ 때문에) · infolge(~의 결과로) · angesichts(~을 생각하면) · anlässlich(~을 맞아) · anhand(~을 근거로) · mithilfe(~의 도움으로) · zugunsten(~을 위해) · hinsichtlich · bezüglich(~에 관해) · innerhalb · außerhalb(~ 안에 · 밖에) · anstelle(~ 대신). 남성 · 중성 명사 끝에는 -(e)s: aufgrund des Wetters.',
     'slots': [[('전치사', 'Infolge', 'k'), ('2격', 'des Unfalls'), ('동사', 'gibt', 'v'), ('', 'es Stau.')]]},
]

HOWS = ['잇기', '바꾸기', '늘리기']
CUE = {'dat', 'datakk', 'inv', 'frage', 'klammer', 'mitte', 'angabe', 'nomen', 'null', 'adv', 'sub', 'sub2', 'vorn', 'umzu', 'kurz', 'kurz2', 'paar', 'v1', 'lassen2', 'was',
       'vergl', 'nsverb', 'partikel', 'sub3', 'bitte', 'gern', 'adjadv', 'satzadv', 'infnom', 'fvg', 'verbal', 'klprap', 'pfrage', 'dapro',
       'gen', 'platz', 'oft', 'vermut', 'umformen', 'nomdass',
       'wie', 'komp', 'wasf', 'wdass', 'relw', 'haette', 'odass', 'adv2', 'betr', 'modzu', 'sub4', 'seidenn'}   # 기본 문장이 있는 문항마다 제시어가 있어야 하는 문형
CUE_OPT = {'objsatz', 'adjnom'}   # 제시어가 있어도 되고 없어도 되는 문형
MAIN_FIRST = {'sub', 'sub2', 'sub3', 'sub4'}   # 주문장이 앞인 답을 모범 문장으로 삼는 문형(종속절이 앞인 답도 받음. 종속절을 앞에 두는 연습은 vorn)
AUTO_DANN = {'sub', 'sub2', 'vorn', 'v1', 'wenn2', 'wenn3', 'verbal'}   # 「…, dann + 동사 …」 꼴도 받는 문형(조건 · 가정이 앞에 올 때)
NAMES = {'Anna', 'Peter', 'Maria', 'Paul', 'Jan', 'Max', 'Tom', 'Lena', 'Lisa', 'Herr', 'Erwachsene', 'Arbeitslose'}   # 문장 맨 앞에만 나와도 대문자로 두는 이름 · 호칭 · 명사가 된 형용사
ASK_MAKE = '주어진 말로 이 뜻의 문장을 만드세요.'
ASK_FREE = '이 뜻의 문장을 쓰세요.'   # 만들기 문항의 마지막 단계: 주어진 말 없이
# 구조만 바뀌고 뜻은 그대로인 문형: bedeutung.txt에 뜻이 없으면 기본 문장의 뜻을 그대로 씀
SAME = {'bekom', 'adjzu', 'modzu', 'partsatz', 'dat', 'brauchen', 'scheinen', 'gen', 'inv', 'imp', 'platz', 'kurz2', 'lassen2', 'satzadv', 'infnom', 'adjnom', 'fvg', 'vermut', 'verbal', 'umformen'}

LAT = 'A-Za-zÄÖÜäöüßéè'
# 독일어 낱말 바로 뒤에 붙으면 안 되는 조사(받침에 따라 모양이 바뀌는 것). 띄어 써도 안 됩니다(BAD_GAP).
BAD_PART = re.compile(r'[%s][.…\'’]?(은|는|이|가|을|를|와|과|로|으|예|라|나|랑|란|야)' % LAT)
BAD_GAP = re.compile(r'[%s] (은|는|이|가|을|를|와|과|로|으로|예요|이에요|이라서|라서|이면|이나|이란|란)(?=[\s.,·:)]|$)' % LAT)
RUN = re.compile(r"(?:(?<=\s)|(?<=^)|(?<=[(\[“‘'\"·→=/+「]))([%s0-9][%s0-9'’\-]*[.?!,…]*(?: [%s0-9][%s0-9'’\-]*[.?!,…]*)*)" % (LAT, LAT, LAT, LAT))
PUNCT = '.,;:!?…„“”"\'’‘()«»'


def fold(s):
    return s.lower().replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'ss')


def clean(s):
    """문장부호를 뺀 글(assets/engine.js의 clean과 같게)."""
    s = re.sub(r'[–—]', ' ', s or '')
    s = re.sub('[%s]' % re.escape(PUNCT), ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def norm(s):
    return fold(clean(s))


def plain(m):
    return re.sub(r'[\[\]{}]', '', m)


def ko_html(s):
    """한국어 글 → HTML: 독일어 낱말 묶음을 lang 표시한 span으로 감쌉니다."""
    t = html.escape(s, quote=False)
    out, last = [], 0
    for m in RUN.finditer(t):
        w = m.group(1)
        if not re.search('[%s]' % LAT, w):
            continue
        tail = re.search(r'[.?!,…]+$', w)   # 묶음 끝의 문장부호는 span 밖에 둠
        end = m.end() - (len(tail.group(0)) if tail else 0)
        out.append(t[last:m.start()])
        out.append('<span lang="de">%s</span>' % t[m.start():end])
        last = end
    out.append(t[last:])
    return ''.join(out)


def bad_ko(txt):
    return [b.group(0) for b in BAD_PART.finditer(txt)] + [b.group(0) for b in BAD_GAP.finditer(txt)]


def marks_ok(m):
    """[ ] · { } 가 짝이 맞고 겹치지 않는지."""
    depth = ''
    for ch in m:
        if ch in '[{':
            if depth:
                return False
            depth = ch
        elif ch in ']}':
            if depth != {']': '[', '}': '{'}[ch]:
                return False
            depth = ''
    return not depth


def marked_words(m):
    """표시된 낱말: [(접은 낱말, 'k' 또는 'v')]"""
    out = []
    for g in re.finditer(r'\[([^\]]*)\]|\{([^}]*)\}', m):
        kind = 'k' if g.group(1) is not None else 'v'
        for w in clean(g.group(1) if kind == 'k' else g.group(2)).split():
            out.append((fold(w), kind))
    return out


def auto_mark(canon, variant):
    """표시가 없는 변형 문장에, 모범 문장에서 표시한 낱말과 같은 낱말을 찾아 표시합니다. 못 하면 (None, 까닭)."""
    need = {}
    for w, k in marked_words(canon):
        need.setdefault(w, []).append(k)
    for w, ks in need.items():
        if len(set(ks)) > 1:
            return None, '낱말 %r 가 연결어와 동사 두 가지로 표시됨' % w
    toks = variant.split(' ')
    have = {}
    for t in toks:
        w = fold(clean(t))
        if w:
            have[w] = have.get(w, 0) + 1
    for w, ks in need.items():
        if have.get(w, 0) < len(ks):
            return None, '표시한 낱말 %r 가 이 문장에 없음(직접 표시하세요)' % w
        if have.get(w, 0) > len(ks):
            return None, '낱말 %r 가 표시한 수보다 많이 나옴(직접 표시하세요)' % w
    kinds = [(need[fold(clean(t))][0] if fold(clean(t)) in need else '') for t in toks]
    out, i = [], 0
    while i < len(toks):
        k = kinds[i]
        if not k:
            out.append(toks[i])
            i += 1
            continue
        j = i
        # 같은 종류가 붙어 있으면(사이에 쉼표가 없을 때) 한 묶음으로. 동사는 낱말마다 따로.
        while k == 'k' and j + 1 < len(toks) and kinds[j + 1] == 'k' and not re.search(r'[,;:]$', toks[j]):
            j += 1
        seg = ' '.join(toks[i:j + 1])
        lead = re.match(r'^[„“"(]*', seg).group(0)
        trail = re.search(r'[.,;:!?…“”")]*$', seg).group(0)
        core = seg[len(lead):len(seg) - len(trail)] if trail else seg[len(lead):]
        out.append(lead + ('[%s]' if k == 'k' else '{%s}') % core + trail)
        i = j + 1
    return ' '.join(out), ''


def sentence_tokens(text):
    """[(낱말(문장부호 뺌), 문장의 첫 낱말인가)]"""
    out, start = [], True
    for t in text.split():
        w = t.strip(PUNCT)
        if w:
            out.append((w, start))
            start = False
        if re.search(r'[.?!:]["“”]?$', t) or t.endswith('„'):
            start = True
        if t.startswith('„'):
            # 인용문의 첫 낱말은 문장의 첫 낱말
            if out and out[-1][0] == w:
                out[-1] = (w, True)
    return out


FORMAL = {'Sie', 'Ihnen', 'Ihr', 'Ihre', 'Ihren', 'Ihrem', 'Ihrer', 'Ihres'}


def tiles_of(sentence, keep):
    """모범 문장 → 낱말 조각. 문장 맨 앞 낱말은 명사 · 이름이 아니면 소문자로(첫 낱말이 무엇인지 드러나지 않게)."""
    toks = sentence_tokens(sentence)
    out = []
    for i, (w, start) in enumerate(toks):
        if start and w[:1].isupper():
            if w == 'Sie':
                if not any(x in FORMAL for x, _ in toks[:i] + toks[i + 1:]):
                    w = 'sie'
            elif w not in keep:
                w = w[:1].lower() + w[1:]
        out.append(w)
    return out


# ── 성분 조각: 모범 문장을 성분(관사 + 형용사 + 명사, 전치사구, 표시한 묶음)으로 나눕니다. 모범 문장에 「 + 」가 있으면 그 자리에서만 나눕니다.
DET = set('''der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner keines mein meine meinen meinem meiner meines
dein deine deinen deinem deiner deines seine seinen seinem seiner seines ihre ihren ihrem ihrer ihres unser unsere unseren unserem unserer unseres
euer eure euren eurem eurer eures dieser diese dieses diesen diesem jeder jede jedes jeden jedem alle allen viele vielen einige wenige mehrere beide beiden
manche welche welcher welches welchen welchem'''.split())
GEN_DET = {'des', 'eines', 'meines', 'deines', 'seines', 'ihres', 'unseres', 'eures', 'keines'}
NUM = set('zwei drei vier fünf sechs sieben acht neun zehn elf zwölf fünfzehn zwanzig dreißig vierzig fünfzig hundert tausend halb'.split())
PREP = set('''in an auf unter über vor hinter neben zwischen mit nach bei von zu aus seit gegenüber für durch gegen ohne um bis ab wegen trotz während
statt außer innerhalb außerhalb laut dank pro im am ins ans aufs vom zum zur beim fürs ums'''.split())
PRON_OBJ = set('mir dir ihm ihr uns euch ihnen Ihnen mich dich ihn sie es sich dem der denen'.split())
ADV_AFTER = set('gestern heute morgen dort hier oben unten links rechts damals jetzt dahin dorthin hinten vorn draußen drinnen'.split())
DEGREE = {'sehr', 'ganz', 'besonders', 'ziemlich', 'wirklich', 'viel'}
QUANT = {'viel', 'wenig', 'mehr', 'weniger', 'etwas', 'genug'}   # 관사 없이 명사 앞에 오는 양 표현
NOT_ADJ = set('''aber oder immer wieder gestern morgen heute gerne lange leider später weiter lieber besser eher außer ohne unter hinter über neben gegen wegen
zwischen diesen einen keinen meinen deinen seinen ihren unseren euren jeden allen vielen beiden welchen er es wir sie nie schon noch gerade
werden wurden worden waren wären hätten haben hatten können konnten müssen mussten wollen wollten sollen sollten dürfen durften mögen
gehen gegangen kommen gekommen machen gemacht sehen gesehen geben gegeben nehmen genommen bleiben geblieben fahren gefahren essen gegessen
lesen gelesen kaufen lernen arbeiten spielen bringen holen zeigen schenken schicken erklären helfen'''.split())
TITLES = {'Herr', 'Herrn', 'Frau', 'Familie', 'Dr.', 'Professor', 'Professorin'}
DAYPART = {'Morgen', 'Vormittag', 'Mittag', 'Nachmittag', 'Abend', 'Nacht', 'früh'}
DAYS = {'heute', 'gestern', 'morgen', 'übermorgen', 'vorgestern'}
FORCE_LOWER = {'Morgen', 'Pass', 'Unterschreiben', 'Warten'}   # 문장 맨 앞에 관사 없이 오면 부사(내일) · 명령문의 동사(다른 문장에서는 명사)라서 소문자 조각으로


def mark_tokens(m):
    """표시한 문장 → 낱말 줄: [{'t' 글(문장부호 포함), 'w' 낱말(문장부호 뺌), 'k' '' · 'k' 연결어 · 'v' 동사, 'start' 문장의 첫 낱말, 'end' 뒤에 문장부호}]
    표시한 묶음([ ] · { })은 낱말이 여럿이어도 한 낱말로 칩니다."""
    out, start = [], True
    for g in re.finditer(r'\[([^\]]*)\]|\{([^}]*)\}|([^\s\[\]{}]+)', m):
        kind = 'k' if g.group(1) is not None else 'v' if g.group(2) is not None else ''
        txt = g.group(1) if kind == 'k' else g.group(2) if kind == 'v' else g.group(3)
        w = txt.strip(PUNCT + '–—')
        if not w:   # 문장부호만: 앞 낱말에 붙임
            if out:
                out[-1]['t'] += txt
                out[-1]['end'] = True
                if re.search(r'[.?!:]', txt):
                    start = True
            if txt.startswith('„'):
                start = True
            continue
        if kind == '' and out and m[g.start() - 1:g.start()] not in (' ', ''):   # 표시 바로 뒤에 붙은 글자(문장부호가 아닌 것)는 없어야 함
            pass
        end = kind == '' and bool(re.search(r'[.,;:!?…]["“”]?$', txt))
        out.append({'t': txt, 'w': w, 'k': kind, 'start': start, 'end': end})
        start = bool(re.search(r'[.?!:]["“”]?$', txt)) if kind == '' else False
        if kind == '' and txt.startswith('„'):
            out[-1]['start'] = True
    return out


def chunk_groups(toks, keep):
    n, i, groups = len(toks), 0, []

    def low(j):
        return toks[j]['w'].lower()

    def plain_tok(j):
        return j < n and toks[j]['k'] == ''

    def is_noun(j):
        w = toks[j]['w']
        return plain_tok(j) and w[:1].isupper() and (not toks[j]['start'] or w in keep)

    def adjlike(j):
        w = toks[j]['w']
        if not plain_tok(j) or toks[j]['end'] or not w[:1].islower():
            return False
        if low(j) in NUM or low(j) in DEGREE or re.match(r'^\d+$', w):
            return True
        return low(j) not in NOT_ADJ and low(j) not in DET and low(j) not in PREP and bool(re.search(r'(e|en|er|es|em)$', w))

    def np_end(j):   # j부터 (형용사 · 수)* + 명사 — 명사의 자리, 없으면 -1
        k = j
        while k < n and k - j < 4 and adjlike(k):
            k += 1
        if k < n and is_noun(k):
            return k
        return -1

    while i < n:
        t = toks[i]
        e = i
        if low(i) == 'zu' and not t['end'] and i + 1 < n and toks[i + 1]['k'] == 'v':   # zu + 원형은 한 조각
            e = i + 1
        elif t['k'] == '' and not t['end']:
            w = low(i)
            if w in PREP and plain_tok(i + 1):
                j = i + 1
                if low(j) in PREP and not toks[j]['end'] and plain_tok(j + 1):   # bis zum …
                    j += 1
                if j < n and low(j) in DET and not toks[j]['end'] and np_end(j + 1) >= 0:
                    e = np_end(j + 1)
                elif j < n and np_end(j) >= 0:
                    e = np_end(j)
                elif j < n and (toks[j]['w'] in PRON_OBJ or low(j) in ADV_AFTER):
                    e = j
                elif j < n and (low(j) in NUM or re.match(r'^\d', toks[j]['w'])):   # um halb sechs · bis zehn
                    k = j
                    while k < n and plain_tok(k) and (low(k) in NUM or re.match(r'^\d', toks[k]['w'])):
                        k += 1
                        if toks[k - 1]['end']:
                            break
                    e = k - 1
                elif w == 'zu' and j == i + 1:
                    e = j
                elif w == 'am' and j == i + 1 and low(j).endswith('sten'):
                    e = j
            elif w == 'ein' and plain_tok(i + 1) and low(i + 1) in ('paar', 'bisschen', 'wenig'):
                e = i + 1
                if low(i + 1) == 'paar' and not toks[i + 1]['end'] and np_end(i + 2) >= 0:
                    e = np_end(i + 2)
            elif w in DET and np_end(i + 1) >= 0:
                e = np_end(i + 1)
            elif w in NUM and np_end(i + 1) >= 0:
                e = np_end(i + 1)
            elif w in DAYS and plain_tok(i + 1) and toks[i + 1]['w'] in DAYPART:
                e = i + 1
            elif t['w'] in TITLES and plain_tok(i + 1) and toks[i + 1]['w'][:1].isupper():
                e = i + 1
            elif w in QUANT and plain_tok(i + 1) and is_noun(i + 1):   # viel Verkehr · wenig Zeit · mehr Praxis
                e = i + 1
            elif adjlike(i) and w not in NUM and w not in DEGREE and np_end(i) >= 0 and np_end(i) > i:   # 관사 없는 형용사 + 명사(letzte Woche · gutes Wetter)
                e = np_end(i)
            # 명사 뒤의 2격(des … · eines …)은 앞 성분에 붙임
            while e + 1 < n and not toks[e]['end'] and is_noun(e) and plain_tok(e + 1) and low(e + 1) in GEN_DET and np_end(e + 2) >= 0:
                e = np_end(e + 2)
        groups.append(list(range(i, e + 1)))
        i = e + 1
    return groups


def tile_text(toks, idx, keep, all_toks):
    s = ' '.join(toks[j]['t'] for j in idx).strip(PUNCT + '–— ')
    first = toks[idx[0]]
    w = first['w']
    if first['start'] and w[:1].isupper():
        lower = False
        if w == 'Sie':
            lower = not any(x['w'] in FORMAL for x in all_toks if x is not first)
        elif w not in keep or w in FORCE_LOWER:
            lower = True
        if lower:
            k = s.find(w)
            s = s[:k] + w[:1].lower() + w[1:] + s[k + len(w):]
    return re.sub(r'\s+', ' ', s)


def chunk_tiles(model, keep):
    """모범 문장(표시 포함, 「 + 」로 직접 나눌 수 있음) → 성분 조각"""
    if ' + ' in model:
        out, all_toks, parts = [], mark_tokens(model.replace(' + ', ' ')), []
        pos = 0
        for part in model.split(' + '):
            pt = mark_tokens(part)
            parts.append(list(range(pos, pos + len(pt))))
            pos += len(pt)
        if pos != len(all_toks):
            return None
        return [tile_text(all_toks, idx, keep, all_toks) for idx in parts if idx]
    toks = mark_tokens(model)
    return [tile_text(toks, idx, keep, toks) for idx in chunk_groups(toks, keep)]


ROW_MAX = 326   # 구조 그림 한 줄의 어림 너비 한도(px): 390px 휴대폰의 문형 화면에서 한 줄에 들어가는 폭


def row_px(row):
    """구조 그림 한 줄의 어림 너비: 칸마다 max(보기 글, 자리 이름) + 칸 사이 12px. 보기 글은 17px(글자당 약 7.9px인데 여유를 두어 8.3px로 셈), 자리 이름은 11px(한글 11, 그 밖 6)."""
    tot = 0
    for c in row:
        lab = sum(11 if '가' <= ch <= '힣' else 4 if ch == ' ' else 6 for ch in c[0])
        tot += max(lab, round(len(c[1]) * 8.3))
    return tot + 12 * (len(row) - 1)


def sections(name, cols, errs):
    """「= 문형」 아래에 「칸 | 칸 …」 줄이 이어지는 파일(bedeutung.txt · warum.txt · beispiele.txt) → [(문형, [칸 …], 줄 번호 글)]"""
    out, sk = [], ''
    for no, line in enumerate(open(os.path.join(TOOLS, name), encoding='utf-8'), 1):
        line = line.rstrip('\n')
        where = '%s:%d' % (name, no)
        if not line.strip() or line.startswith('#'):
            continue
        if '  ' in line or line != line.strip():
            errs.append('%s 빈칸이 이상함' % where)
        if line.startswith('= '):
            sk = line[2:].strip()
            continue
        f = [x.strip() for x in line.split(' | ')]
        if not sk or len(f) != cols or not all(f):
            errs.append('%s 줄 모양이 다름(%d칸): %s' % (where, cols, line))
            continue
        out.append((sk, f, where))
    return out


def learn_data(items, BY_BASE, SK, errs, warns):
    """뜻 · 까닭 · 보기 · 배우는 순서 · 쓰임 묶음 · 쓰기 훈련 연결을 읽고 검사해, 문항에는 k(완성 문장의 뜻) · w(덤 조각의 까닭) · cs(섞어 풀 때의 연결어 후보)를 달고,
    문형마다 덧붙일 값과 data.js의 groups · texts · codes를 돌려줍니다."""
    BY = {it['i']: it for it in items}
    extra = {k: {} for k in SK}

    def ko_ok(where, txt):
        for b in bad_ko(txt):
            errs.append('%s 낱말 뒤 조사 「%s」: %s' % (where, b, txt))

    # 뜻
    seen = set()
    for sk, (bid, ko), where in sections('bedeutung.txt', 2, errs):
        iid = '%s.%s' % (bid, sk)
        it = BY.get(iid)
        if it is None or it['m']:
            errs.append('%s 기본 문장이 있는 문항이 아님: %s' % (where, iid))
            continue
        if iid in seen:
            errs.append('%s 뜻이 두 번: %s' % (where, iid))
        seen.add(iid)
        if ko == '=':
            continue
        ko_ok(where, ko)
        if not re.search(r'[.?!]$', ko):
            errs.append('%s 뜻 끝에 문장부호가 없음: %s' % (where, ko))
        if ko != BY_BASE[it['b']]['k']:
            it['k'] = ko
    for it in items:
        if not it['m'] and it['i'] not in seen and it['s'] not in SAME:
            errs.append('bedeutung.txt: %s 뜻이 없음' % it['i'])

    # 덤 조각의 까닭
    codes = {c[0] for c in LN.CODES}
    why = {}
    for sk, (bid, piece, code, txt), where in sections('warum.txt', 4, errs):
        iid = '%s.%s' % (bid, sk)
        it = BY.get(iid)
        if it is None:
            errs.append('%s 없는 문항: %s' % (where, iid))
            continue
        if piece not in it['x']:
            errs.append('%s 이 문항에 없는 조각: %s — %s (있는 조각: %s)' % (where, iid, piece, ' / '.join(it['x'])))
            continue
        if code not in codes:
            errs.append('%s 갈래 %r' % (where, code))
        if (iid, piece) in why:
            errs.append('%s 까닭이 두 번: %s — %s' % (where, iid, piece))
        ko_ok(where, txt)
        if not re.search(r'[.!?]$', txt):
            errs.append('%s 까닭 끝에 문장부호가 없음: %s' % (where, txt))
        if len(txt) > 78:
            errs.append('%s 까닭이 길어요(%d자): %s' % (where, len(txt), txt))
        why[(iid, piece)] = [code, ko_html(txt)]
    for it in items:
        if it['x']:
            miss = [x for x in it['x'] if (it['i'], x) not in why]
            for x in miss:
                errs.append('warum.txt: %s 까닭이 없음 — %s' % (it['i'], x))
            if not miss:
                it['w'] = [why[(it['i'], x)] for x in it['x']]

    # 보기 세 문장
    ans = {norm(plain(a)) for it in items for a in it['a']}
    exs = {}
    for sk, (de, ko), where in sections('beispiele.txt', 2, errs):
        if sk not in SK:
            errs.append('%s 문형 %r' % (where, sk))
            continue
        st, l = SK[sk], exs.setdefault(sk, [])
        ko_ok(where, ko)
        if not re.search(r'[.?!]$', ko):
            errs.append('%s 뜻 끝에 문장부호가 없음' % where)
        if de == '*':
            rows = [' '.join(c[1] for c in row) for row in st['slots']] if st.get('alt') else [st['mini']]
            n = sum(1 for x in l if x.get('g'))
            if n >= len(rows):
                errs.append('%s * 가 구조 그림의 줄보다 많음' % where)
                continue
            l.append({'d': rows[n], 'k': ko, 'g': 1})
        else:
            if not marks_ok(de) or not marked_words(de):
                errs.append('%s 표시 [ ] { } 가 맞지 않음: %s' % (where, de))
            if not re.search(r'[.?!]$', plain(de)):
                errs.append('%s 문장 끝에 문장부호가 없음: %s' % (where, de))
            if norm(plain(de)) in ans:
                errs.append('%s 문항으로 내는 문장: %s' % (where, plain(de)))
            l.append({'d': de, 'k': ko})
    for k, st in SK.items():
        l = exs.get(k, [])
        if len(l) != 3 or sum(1 for x in l if x.get('g')) != (len(st['slots']) if st.get('alt') else 1):
            errs.append('beispiele.txt: 문형 %s 보기가 세 문장이 아니거나 구조 그림의 문장(*)이 빠짐' % k)
        extra[k]['exs'] = l

    # 배우는 순서
    rank = {}
    for lv in LEVELS:
        for k in LN.ORDER.get(lv, '').split():
            if k not in SK or SK[k]['l'] != lv or k in rank:
                errs.append('lernen.py ORDER %s: %r' % (lv, k))
                continue
            rank[k] = len(rank)
    for k in SK:
        if k not in rank:
            errs.append('lernen.py ORDER: 문형 %s 가 없음' % k)
    for k, pre in LN.PRE.items():
        for q in pre.split():
            if k not in SK or q not in SK:
                errs.append('lernen.py PRE: %s ← %s' % (k, q))
            elif rank.get(q, 0) >= rank.get(k, 0):
                errs.append('lernen.py: %s 는 %s 보다 앞에 와야 함' % (q, k))
        extra.get(k, {})['pre'] = pre.split()
    for k in rank:
        extra[k]['r'] = rank[k]

    # 제시어의 뜻
    cues = {}
    for it in items:
        if it['c']:
            cues.setdefault(it['s'], set()).add(it['c'])
    for k, g in LN.GLOSS.items():
        for c, ko in g.items():
            ko_ok('lernen.py GLOSS %s' % k, ko)
            if c not in cues.get(k, ()):
                errs.append('lernen.py GLOSS %s: 문항에 없는 제시어 %r' % (k, c))
        for c in cues.get(k, ()):
            if c not in g:
                errs.append('lernen.py GLOSS %s: 뜻이 없는 제시어 %r' % (k, c))
        extra[k]['gl'] = g

    # 섞어 풀 때의 과제와 연결어 후보
    for k, st in SK.items():
        if bool(st['how']) != (k in LN.MIX):
            errs.append('lernen.py MIX: 기본 문장이 있는 문형마다 하나씩 있어야 함 — %s' % k)
            continue
        if k in LN.MIX:
            m = LN.MIX[k]
            ko_ok('lernen.py MIX %s' % k, m[0])
            extra[k]['mx'] = m[0]
            if len(m) > 1:
                extra[k]['mc'] = m[1]
            if k in LN.HIDE_CUE:
                extra[k]['mh'] = 1
    nopair = {frozenset(p) for p in LN.NOPAIR}
    for k, ask in LN.CHOOSE.items():
        extra[k]['ch'] = ask
        cs = list(LN.GLOSS[k])
        for n, it in enumerate(x for x in items if x['s'] == k):
            c = it['c']
            ok = [x for x in cs if x != c and frozenset((x, c)) not in nopair]
            inans = {w for a in it['a'] for w in norm(plain(a)).split()}
            ok = [x for x in ok if fold(x) not in inans]
            pick = [x for x in ok if x == LN.RIVAL.get(c)]
            rest = [x for x in ok if x not in pick]
            while len(pick) < 2 and rest:   # 문항마다 후보가 달라지게 돌려 가며 고름
                pick.append(rest.pop(n % len(rest)))
            if len(pick) < 2:
                errs.append('lernen.py CHOOSE %s: %s 후보가 모자람(%s)' % (k, it['i'], c))
            it['cs'] = pick

    # 쓰임 묶음
    groups, gk = [], set()
    for g in LN.GROUPS:
        w = 'lernen.py GROUPS %s' % g['k']
        if not re.match(r'^[a-z]+$', g['k']) or g['k'] in gk:
            errs.append('%s: 열쇠' % w)
        gk.add(g['k'])
        for t in (g['ko'], g['sub']):
            ko_ok(w, t)
        ms = []
        for sk, flt, txt, bid in g['m']:
            ko_ok(w, txt)
            if sk not in SK:
                errs.append('%s: 문형 %r' % (w, sk))
                continue
            its = [it for it in items if it['s'] == sk and (flt is None or it['c'] in flt or it['b'] in flt)]
            if not its:
                errs.append('%s: %s 문항이 없음' % (w, sk))
            for f in flt or []:
                if not any(it['c'] == f or it['b'] == f for it in its):
                    errs.append('%s: %s 거르는 말 %r 에 맞는 문항이 없음' % (w, sk, f))
            e = '%s.%s' % (bid, sk)
            if e not in BY or BY[e] not in its:
                errs.append('%s: 견주어 볼 문항 %s' % (w, e))
            o = {'s': sk, 'n': ko_html(txt), 'e': e}
            if flt is not None:
                o['f'] = flt
            ms.append(o)
        ms.sort(key=lambda o: LEVELS.index(SK[o['s']]['l']))   # 쉬운 레벨부터(같은 레벨은 적은 순서대로)
        groups.append({'k': g['k'], 'ko': g['ko'], 'sub': g['sub'], 'm': ms})

    # 쓰기 훈련의 챕터
    texts, src = [], open(os.path.join(APP, '..', 'schreibtraining', 'data', 'chapters.js'), encoding='utf-8').read()
    chap = [m.groups() for m in re.finditer(r"id: '([abc][12]-\d\d)'.*?titleKo: '([^']*)'.*?typeKo: '([^']*)'", src, re.S)]
    ids = [c[0] for c in chap]
    if len(set(ids)) != len(ids) or set(ids) != set(LN.TEXTS):
        errs.append('lernen.py TEXTS: 쓰기 훈련의 챕터와 다름 — %s' % ' '.join(sorted(set(ids) ^ set(LN.TEXTS))))
    for cid, ko, ty in chap:
        lv, ss = cid[:2].upper(), LN.TEXTS.get(cid, '').split()
        for k in ss:
            if k not in SK:
                errs.append('lernen.py TEXTS %s: 문형 %r' % (cid, k))
            elif LEVELS.index(SK[k]['l']) > LEVELS.index(lv):
                warns.append('쓰기 훈련 %s: %s 문형이 챕터보다 높은 레벨(%s)' % (cid, k, SK[k]['l']))
        if len(set(ss)) != len(ss) or not 2 <= len(ss) <= 4:
            errs.append('lernen.py TEXTS %s: 문형이 두 개에서 네 개여야 함' % cid)
        texts.append({'i': cid, 'l': lv, 'ko': ko, 'ty': ty, 's': ss})
    for c in LN.CODES:
        ko_ok('lernen.py CODES', c[1] + ' ' + c[2])
    return extra, {'groups': groups, 'texts': texts, 'codes': [list(c) for c in LN.CODES]}


def write_texts(texts, SK):
    """쓰기 훈련의 쓰기 탭에 나오는 「이 글에 도움이 되는 문형」: schreibtraining/data/saetze.js (챕터 → [[문형, 이름, 레벨]]). 그 페이지의 ?v= 도 내용이 바뀌면 바꿉니다."""
    root = os.path.join(APP, '..', 'schreibtraining')
    d = {t['i']: [[k, SK[k]['t'].split(' — ', 1)[0], SK[k]['l']] for k in t['s']] for t in texts}
    s = ('/* 쓰기 훈련 챕터마다 도움이 되는 문장 강화 문형 — satzwerkstatt/tools/build.py가 lernen.py의 TEXTS에서 만듭니다. 직접 고치지 마세요. */\n'
         'window.SCHREIB_SATZ=' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(root, 'data', 'saetze.js'), 'w', encoding='utf-8').write(s)
    page = os.path.join(root, 'index.html')
    h = open(page, encoding='utf-8').read()
    v = hashlib.sha1(s.encode('utf-8')).hexdigest()[:10]
    n = re.sub(r'data/saetze\.js\?v=\w+', 'data/saetze.js?v=' + v, h)
    if 'data/saetze.js?v=' not in h:
        print('참고 schreibtraining/index.html에 data/saetze.js를 부르는 줄이 없음')
    elif n != h:
        open(page, 'w', encoding='utf-8').write(n)
    print('schreibtraining/data/saetze.js?v=%s' % v)


def check_worker(data):
    """회원관리 화면의 이름표(tools/members-worker/worker.js의 SW 문형 · SWG 쓰임 묶음 · SWC 까닭의 갈래)가 자료와 같은지 봅니다. 다르면 회원관리와 「나의 학습」에 id가 그대로 나오므로 알려 줍니다."""
    p = os.path.join(APP, '..', 'tools', 'members-worker', 'worker.js')
    if not os.path.exists(p):
        return
    w = open(p, encoding='utf-8').read()
    for name, want in (('SW', {s['k']: s['tp'] for s in data['structs']}), ('SWG', {g['k']: g['ko'] for g in data['groups']}), ('SWC', {c[0]: c[1] for c in data['codes']})):
        m = re.search(r'var %s = \{(.*?)\};' % name, w, re.S)
        have = dict(re.findall(r"(\w+): '([^']*)'", m.group(1))) if m else {}
        for k in want:
            if have.get(k) != want[k]:
                print('참고 tools/members-worker/worker.js의 %s에 %s: %r 을(를) 적으세요(지금 %r). 적은 다음 python3 tools/lern_build.py rec' % (name, k, want[k], have.get(k)))


def sibling(ko, de):
    """만들기 문항의 뜻이 동생이면 'j', 언니 · 오빠 · 형 · 누나면 'a'. 채점(engine.js의 sib)이 jüngerer · kleiner / älterer · großer 를 붙인 답도 받습니다."""
    if not re.search(r'\b(Brüder|Bruder|Schwester)', plain(de)):
        return ''
    if '동생' in ko:
        return 'j'
    return 'a' if re.search(r'언니|오빠|누나|(?:^|\s)형(?=[이은을에과도의]|\s|$)', ko) else ''


def main():
    errs, warns = [], []
    SK = {s['k']: s for s in PATS}
    FK = {f['k']: f for f in FAMS}
    order = {s['k']: i for i, s in enumerate(PATS)}
    if len(SK) != len(PATS):
        errs.append('문형 열쇠가 겹침')
    for s in PATS:
        w = '문형 %s' % s['k']
        if s['f'] not in FK:
            errs.append('%s: 묶음 %r' % (w, s['f']))
        if s['l'] not in LEVELS:
            errs.append('%s: 레벨 %r' % (w, s['l']))
        if s['L'] and s['L'] not in LESSONS:
            errs.append('%s: Lektion %r' % (w, s['L']))
        if s['how'] and s['how'] not in HOWS:
            errs.append('%s: 방식 %r' % (w, s['how']))
        if bool(s['how']) != ('ask' in s) or bool(s['how']) != ('ex' in s):
            errs.append('%s: 기본 문장이 있는 문형은 how · ask · ex가 모두 있어야 하고, 만들기만 하는 문형은 모두 없어야 함' % w)
        for key in ('t', 'ko', 'ask', 'note'):
            for b in bad_ko(s.get(key, '')):
                errs.append('%s %s: 낱말 뒤 조사 「%s」' % (w, key, b))
        for row in s['slots']:
            for cell in row:
                for b in bad_ko(cell[0]):
                    errs.append('%s 구조 그림: 낱말 뒤 조사 「%s」' % (w, b))
                if len(cell) == 3 and cell[2] not in ('v', 'k'):
                    errs.append('%s 구조 그림: 종류 %r' % (w, cell[2]))
        rows = [' '.join(c[1] for c in row) for row in s['slots']]
        if s.get('alt'):
            if s.get('mini') not in rows:
                errs.append('%s: alt 문형의 mini는 구조 그림의 한 줄이어야 함' % w)
        else:
            if 'mini' in s and s['mini'] != ' '.join(rows):
                errs.append('%s: mini가 구조 그림의 문장과 다름' % w)
            s['mini'] = ' '.join(rows)
        if not re.search(r'[.?!]$', s.get('mini', '')):
            errs.append('%s: mini 끝에 문장부호가 없음' % w)
        for row in s['slots']:
            px = row_px(row)
            if px > ROW_MAX:
                errs.append('%s 구조 그림: 한 줄이 길어요(어림 %dpx > %d) — %s' % (w, px, ROW_MAX, ' '.join(c[1] for c in row)))
        if 'ex' in s and plain(s['ex'][1]) not in rows + [' '.join(rows)]:
            errs.append('%s: 보기의 모범 문장이 구조 그림의 문장과 다름' % w)
        if 'ex' in s:
            ex = s['ex']
            if not marks_ok(ex[1]) or not marked_words(ex[1]):
                errs.append('%s: 보기의 표시' % w)
            if len(ex) == 3 and s['k'] not in CUE and s['k'] not in CUE_OPT:
                errs.append('%s: 보기에 제시어가 필요 없음' % w)
            if len(ex) == 2 and s['k'] in CUE:
                errs.append('%s: 보기에 제시어가 없음' % w)
            if norm(plain(ex[1])) == norm(ex[0]):
                errs.append('%s: 보기의 모범 문장이 기본 문장과 같음' % w)
    for f in FAMS:
        for b in bad_ko(f['ko'] + ' ' + f['sub']):
            errs.append('묶음 %s: 낱말 뒤 조사 「%s」' % (f['k'], b))

    bases, items, cur = [], [], None
    seen_base, seen_item = {}, {}
    chains, chain = [], None
    last_model = None
    for no, line in enumerate(open(os.path.join(TOOLS, 'saetze.txt'), encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        where = 'saetze.txt:%d' % no
        if '  ' in line or line != line.strip():
            errs.append('%s 빈칸이 이상함' % where)
        f = [x.strip() for x in line.split(' | ')]
        if line.startswith('%'):
            if line.strip() == '%end':
                if chain is None:
                    errs.append('%s 열린 사슬이 없음' % where)
                chain = None
                continue
            if len(f) != 4 or chain is not None:
                errs.append('%s 사슬 줄은 「%% 번호 | 레벨 | 이름 | 다 키운 문장의 뜻」, 앞 사슬은 %%end로 닫아야 함' % where)
                continue
            cid = f[0][1:].strip()
            if not re.match(r'^k\d{2}$', cid) or any(c['k'] == cid for c in chains):
                errs.append('%s 사슬 번호 %r' % (where, cid))
            if f[1] not in LEVELS:
                errs.append('%s 사슬 레벨 %r' % (where, f[1]))
            for b in bad_ko(f[2] + ' ' + f[3]):
                errs.append('%s 낱말 뒤 조사 「%s」' % (where, b))
            chain = {'k': cid, 'l': f[1], 'ko': f[2], 'end': f[3], 'steps': []}
            chains.append(chain)
            last_model = None
            continue
        if line.startswith('@'):
            plus = line.startswith('@+')
            if len(f) != 3:
                errs.append('%s 기본 문장 줄은 「@ 번호 | 문장(만들기는 -) | 뜻」' % where)
                cur = None
                continue
            bid = f[0][2 if plus else 1:].strip()
            if not re.match(r'^[a-z]{1,3}\d{2}[a-z]?$', bid):
                errs.append('%s 번호 %r' % (where, bid))
            if bid in seen_base:
                errs.append('%s 번호 겹침 %s' % (where, bid))
            seen_base[bid] = 1
            btxt = f[1]
            if plus:
                if last_model is None:
                    errs.append('%s @+ 앞에 문항이 없음' % where)
                    cur = None
                    continue
                btxt = last_model + ('' if f[1] == '-' else ' ' + f[1])
            make = btxt == '-'
            if not make and not re.search(r'[.?!“]$', btxt):
                errs.append('%s 기본 문장 끝에 문장부호가 없음' % where)
            for b in bad_ko(f[2]):
                errs.append('%s 뜻: 낱말 뒤 조사 「%s」' % (where, b))
            cur = {'i': bid, 'b': '' if make else btxt, 'k': f[2], 'm': make}
            bases.append(cur)
            continue
        if cur is None:
            errs.append('%s 기본 문장(@) 없이 문항이 나옴' % where)
            continue
        if len(f) not in (2, 3):
            errs.append('%s 문항 줄은 「문형 | 모범 문장 [| 풀이]」' % where)
            continue
        m = re.match(r'^([a-z0-9]+)(?:\((.+)\))?$', f[0])
        if not m or m.group(1) not in SK:
            errs.append('%s 문형 %r' % (where, f[0]))
            continue
        sk, cue = m.group(1), (m.group(2) or '')
        st = SK[sk]
        if cur['m']:
            if cue:
                errs.append('%s 만들기 문항에는 제시어를 쓰지 않음' % where)
        else:
            if not st['how']:
                errs.append('%s 문형 %s는 만들기만 하는 문형인데 기본 문장이 있음' % (where, sk))
            if sk in CUE and not cue:
                errs.append('%s 제시어가 없음' % where)
            if cue and sk not in CUE and sk not in CUE_OPT:
                errs.append('%s 제시어가 필요 없음' % where)
        iid = '%s.%s' % (cur['i'], sk)
        if iid in seen_item:
            errs.append('%s 문항 겹침 %s' % (where, iid))
        seen_item[iid] = 1
        raw = [x.strip() for x in f[1].split(' / ')]
        if not all(raw):
            errs.append('%s 빈 모범 문장' % where)
            continue
        extra = [x[1:].strip() for x in raw if x.startswith('^')]
        off = [x[1:].strip() for x in raw if x.startswith('~')]
        raw = [x for x in raw if x[:1] not in '^~']
        if not raw:
            errs.append('%s 모범 문장이 없음' % where)
            continue
        model_src = raw[0]
        raw = [x.replace(' + ', ' ') for x in raw]
        ans = []
        for k, a in enumerate(raw):
            if not marks_ok(a):
                errs.append('%s 표시 [ ] { } 가 맞지 않음: %s' % (where, a))
                continue
            if not re.search(r'[.?!]$', plain(a)):
                errs.append('%s 문장 끝에 문장부호가 없음: %s' % (where, a))
            if k == 0:
                if not marked_words(a):
                    errs.append('%s 모범 문장에 표시가 없음' % where)
            elif not re.search(r'[\[{]', a):
                am, why = auto_mark(raw[0], a)
                if am is None:
                    errs.append('%s 변형 문장 자동 표시 실패 — %s: %s' % (where, why, a))
                    continue
                a = am
            ans.append(a)
        if not ans:
            continue
        if sk in MAIN_FIRST and ans[0].startswith('['):   # 구조 그림(주문장, 연결어 … 동사)과 같은 순서를 모범 문장으로
            for k2 in range(1, len(ans)):
                if not ans[k2].startswith('['):
                    ans.insert(0, ans.pop(k2)); model_src = ans[0]
                    break
        if sk in AUTO_DANN:
            for a in list(ans):
                mm = re.match(r'^((?:\[(?:Wenn|Falls)\]|\{[A-ZÄÖÜ][a-zäöüß]+\})[^,]*,) (\{)', a)   # 조건이 앞, 쉼표 뒤가 동사
                if mm:
                    ans.append(a[:mm.end(1)] + ' dann ' + a[mm.start(2):])
        ns = [norm(plain(a)) for a in ans]
        if len(set(ns)) != len(ns):
            errs.append('%s 같은 모범 문장이 두 번' % where)
        if not cur['m'] and norm(cur['b']) in ns:
            errs.append('%s 모범 문장이 기본 문장과 같음' % where)
        for o in off:
            if norm(o) in ns:
                errs.append('%s 「~」 문장이 받는 답과 같음: %s' % (where, o))
            if not re.search(r'[.?!]$', o):
                errs.append('%s 「~」 문장 끝에 문장부호가 없음: %s' % (where, o))
        note = f[2] if len(f) == 3 else ''
        for b in bad_ko(note):
            errs.append('%s 풀이: 낱말 뒤 조사 「%s」 → 바꿔 쓰세요' % (where, b))
        it = {'i': iid, 'b': cur['i'], 's': sk, 'c': cue, 'a': ans, 'n': note, 'x0': extra, 'o': off, 'm': cur['m'], 'src': model_src if ' + ' in model_src else ans[0], '_w': where}
        items.append(it)
        last_model = plain(ans[0])
        if chain is not None:
            chain['steps'].append(iid)

    if chain is not None:
        errs.append('마지막 사슬을 %end로 닫지 않음')
    for c in chains:
        if len(c['steps']) < 3:
            errs.append('사슬 %s: 단계가 %d개(3개 이상이어야 함)' % (c['k'], len(c['steps'])))
    used = {}
    for it in items:
        used[it['s']] = used.get(it['s'], 0) + 1
    for s in PATS:
        if used.get(s['k'], 0) < 2:
            errs.append('문형 %s: 문항이 %d개(2개 이상이어야 함)' % (s['k'], used.get(s['k'], 0)))
    for b in bases:
        if not any(it['b'] == b['i'] for it in items):
            errs.append('기본 문장 %s: 문항이 없음' % b['i'])

    # 문장 가운데에서도 대문자로 쓰는 낱말(명사 · 이름): 문장 맨 앞에서도 대문자 그대로 둠
    keep = set(NAMES)
    texts = [b['b'] for b in bases if b['b']] + [plain(a) for it in items for a in it['a']] + [s['mini'] for s in PATS]
    texts += [s['ex'][0] for s in PATS if 'ex' in s] + [plain(s['ex'][1]) for s in PATS if 'ex' in s]
    for t in texts:
        for w, start in sentence_tokens(t):
            if not start and w[:1].isupper():
                keep.add(w)
    BY_BASE = {b['i']: b for b in bases}
    for it in items:
        canon = plain(it['a'][0])
        tl = chunk_tiles(it['src'], keep)
        if tl is None or norm(' '.join(tl)) != norm(canon):
            errs.append('%s 성분 조각이 모범 문장과 다름: %s' % (it['_w'], tl))
            continue
        it['t'] = tl
        inans = set()
        for a in it['a']:
            inans.update(fold(w) for w in clean(plain(a)).split())
        extra = list(it['x0'])
        for x in extra:
            if norm(x) in [norm(t) for t in tl]:
                errs.append('%s 덤 조각 %r 가 모범 문장의 조각과 같음' % (it['_w'], x))
        if not it['m']:
            # 덤 조각: 기본 문장의 낱말 가운데 어느 답에도 없고, 모범 문장의 낱말과 앞 세 글자 이상이 같은 것(꼴만 바뀐 낱말) 두 개까지
            ct = [fold(w) for w in clean(canon).split()]
            auto = []
            for w in tiles_of(BY_BASE[it['b']]['b'], keep):
                fw = fold(w)
                if fw in inans or len(fw) < 4 or fw in [fold(x) for x in auto + extra]:
                    continue
                for c in ct:
                    if len(c) >= 4 and c != fw and len(os.path.commonprefix([c, fw])) >= 3:
                        auto.append(w)
                        break
            extra += auto[:max(0, 2 - len(extra))]
        it['x'] = extra

    more, learn = ({}, {}) if errs else learn_data(items, BY_BASE, SK, errs, warns)

    for w in warns:
        print('참고', w)
    if errs:
        print('\n'.join(errs))
        print('틀린 곳 %d개 — data.js를 쓰지 않았어요.' % len(errs))
        sys.exit(1)

    by = {}
    for it in items:
        s = SK[it['s']]
        by.setdefault(s['f'], {}).setdefault(s['l'], 0)
        by[s['f']][s['l']] += 1
    print('문형 %d가지 · 문항 %d개(만들기 %d) · 받는 답 %d개 · 문장 키우기 %d줄(%d단계)' % (
        len(PATS), len(items), sum(1 for it in items if it['m']), sum(len(it['a']) for it in items), len(chains), sum(len(c['steps']) for c in chains)))
    for f in FAMS:
        print('  %-2s %-4s %3d  %s' % (f['k'], f['ko'], sum(by.get(f['k'], {}).values()), ' '.join('%s %d' % (l, by.get(f['k'], {}).get(l, 0)) for l in LEVELS)))
    print('  레벨별: ' + ' · '.join('%s %d' % (l, sum(1 for it in items if SK[it['s']]['l'] == l)) for l in LEVELS))
    print('  문형별: ' + ' '.join('%s %d' % (s['k'], used.get(s['k'], 0)) for s in PATS))
    print('  뜻 %d개 · 덤 조각의 까닭 %d개 · 보기 %d문장 · 쓰임 묶음 %d개 · 쓰기 훈련 챕터 %d개' % (
        sum(1 for it in items if it.get('k')), sum(len(it['x']) for it in items), sum(len(more[k]['exs']) for k in more), len(learn['groups']), len(learn['texts'])))
    if '--dump' in sys.argv:
        only = [a for a in sys.argv[1:] if not a.startswith('--')]
        for it in sorted(items, key=lambda o: (order[o['s']], o['i'])):
            if only and it['s'] not in only:
                continue
            b = BY_BASE[it['b']]
            print('%s%s | %s ‖ %s' % (it['i'], '(%s)' % it['c'] if it['c'] else '', b['b'] or '—', b['k']))
            print('      [' + '] ['.join(it['t']) + ']' + (('  덤: ' + ' / '.join(it['x'])) if it['x'] else ''))
            for a in it['a'][1:]:
                print('      = ' + plain(a))
            for o in it['o']:
                print('      ~ ' + o)
            if it['n']:
                print('      ※ ' + it['n'])
    if '--check' in sys.argv:
        return

    pats = []
    for s in PATS:
        tt = s['t'].split(' — ', 1)
        p = {'k': s['k'], 'f': s['f'], 'l': s['l'], 'L': s['L'], 't1': ko_html(tt[0]), 't2': ko_html(tt[1]) if len(tt) == 2 else '', 'tp': tt[0], 'ko': s['ko'], 'how': s['how'],
             'note': ko_html(s['note']), 'slots': [[[ko_html(c[0]), c[1], c[2] if len(c) == 3 else ''] for c in row] for row in s['slots']], 'mini': s['mini']}
        if s.get('alt'):
            p['alt'] = 1
        if 'ask' in s:
            p['ask'] = s['ask']
            p['ex'] = {'b': s['ex'][0], 'a': s['ex'][1]}
            if len(s['ex']) == 3:
                p['ex']['c'] = s['ex'][2]
        p.update(more[s['k']])
        pats.append(p)
    out_items, ko_of = [], {b['i']: b['k'] for b in bases}
    for it in items:
        o = {'i': it['i'], 'b': it['b'], 's': it['s'], 'a': it['a'], 't': it['t']}
        if it['c']:
            o['c'] = it['c']
        if it['n']:
            o['n'] = ko_html(it['n'])
        if it.get('k'):
            o['k'] = it['k']
        if it['x']:
            o['x'] = it['x']
            o['w'] = it['w']
        if it.get('cs'):
            o['cs'] = it['cs']
        if it['o']:
            o['o'] = it['o']
        if it['m']:
            o['m'] = 1
            g = sibling(it.get('k') or ko_of[it['b']], it['a'][0])
            if g:
                o['sb'] = g
        out_items.append(o)
    out_items.sort(key=lambda o: (order[o['s']], o['i']))
    lessons = {k: v for k, v in LESSONS.items() if any(s['L'] == k for s in PATS)}
    data = {'levels': LEVELS, 'lessons': lessons, 'fams': FAMS, 'structs': pats,
            'bases': [{'i': b['i'], 'b': b['b'], 'k': b['k']} for b in bases], 'items': out_items, 'chains': chains, 'askMake': ASK_MAKE, 'askFree': ASK_FREE}
    data.update(learn)
    out = os.path.join(APP, 'assets', 'data.js')
    s = ('/* SODA SATZWERKSTATT 문항 — tools/build.py가 tools/saetze.txt에서 만듭니다. 직접 고치지 마세요. */\n'
         'window.SWD=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(out, 'w', encoding='utf-8').write(s)
    print('assets/data.js %d KB' % (len(s.encode('utf-8')) // 1024))
    write_texts(learn['texts'], SK)
    check_worker(data)
    if os.path.exists(os.path.join(APP, 'index.html')):
        subprocess.run([sys.executable, os.path.join(TOOLS, 'stamp.py')], check=False)


if __name__ == '__main__':
    main()
