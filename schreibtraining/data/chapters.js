/* SODA SCHREIBTRAINING · 쓰기 훈련 데이터 (A1–C1, 레벨별 20챕터)
 *
 * 챕터 하나의 구조
 *   id, level, no, title(독일어), titleKo, type, typeKo, exam(어떤 시험 유형과 같은지), time(권장 분), words[최소, 최대]
 *   intro        이 챕터에서 쓰는 글 소개
 *   goals        이 챕터의 목표
 *   aufbau       글의 구조: [{ de: 독일어 이름, ko: 한국어 이름, ex: 예시 }]
 *   tipps        쓰기 요령
 *   fehler       자주 하는 실수: [{ f: 틀린 문장, r: 고친 문장, e: 설명 }]
 *   redemittel   표현: [{ g: 묶음 이름, items: [[독일어, 한국어], …] }]
 *   uebung       연습: { t:'mc'|'fill'|'fix', q, o(객관식 보기), a(정답 번호 또는 인정 답 목록), e(설명) }
 *                fill의 빈칸은 ___, fix는 q의 틀린 문장을 고쳐 쓰는 문제
 *   aufgabe      쓰기 과제: { lead, brief?, chart?, punkte, close, ko: { lead, brief?, punkte, close } }
 *   check        스스로 점검하기
 *   muster       모범답안: { de: [문단], ko: [문단], notes: [{ de, ko }] }
 *
 * 말투: 한국어 설명과 해석은 해요체로 써요. B1 이상 격식 편지의 해석(표현, 모범답안)만 합니다체로 써요.
 * 모범답안에서 40자보다 짧은 문단(부르는 말, 끝인사)은 화면에 「해석」 단추가 나오지 않아요.
 */
window.SCHREIB_DATA = [

/* ═══════════════════════ A1 ═══════════════════════ */
{
  id: 'a1-01', level: 'A1', no: 1,
  title: 'Eine Nachricht an eine Freundin', titleKo: '친구에게 짧은 메시지 쓰기',
  type: 'Kurznachricht', typeKo: '짧은 메시지',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [20, 40],
  intro: '친구에게 약속에 갈 수 없다고 알리는 짧은 메시지를 써요. 과제에 나온 세 가지 내용을 하나도 빠뜨리지 않고 쓰는 연습을 해요.',
  goals: ['친구를 부르는 말과 끝인사를 바르게 써요', '못 가는 이유를 짧은 문장으로 말해요', '다른 날을 질문으로 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Lena,' },
    { de: 'Entschuldigung', ko: '사과', ex: 'es tut mir leid, aber ich kann am Samstag nicht kommen.' },
    { de: 'Grund', ko: '이유', ex: 'Ich bin krank.' },
    { de: 'Vorschlag', ko: '새 제안', ex: 'Hast du am Sonntag Zeit?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Liebe Grüße / Minji' }
  ],
  tipps: [
    '과제의 점 세 개가 곧 채점 기준이에요. 점마다 한 문장 이상 쓰세요.',
    '부르는 말 뒤에는 쉼표를 찍고, 다음 줄은 소문자로 시작해요. Liebe Lena, → es tut mir leid …',
    '여자 친구에게는 Liebe, 남자 친구에게는 Lieber를 써요. Hallo는 둘 다 쓸 수 있어요.',
    '이유는 weil 없이 짧은 문장 하나로 충분해요. Ich bin krank. / Ich muss arbeiten.'
  ],
  fehler: [
    { f: 'Liebe Tom,', r: 'Lieber Tom,', e: '남자에게는 Lieber를 써요.' },
    { f: 'Leider ich kann nicht kommen.', r: 'Leider kann ich nicht kommen.', e: 'Leider가 첫 자리에 오면 동사 kann이 바로 두 번째 자리에 와요.' },
    { f: 'Ich kann nicht kommen am Samstag.', r: 'Ich kann am Samstag nicht kommen.', e: '화법조동사와 함께 쓰는 원형 kommen은 문장 맨 끝에 와요.' },
    { f: 'Liebe Lena, Es tut mir leid …', r: 'Liebe Lena, es tut mir leid …', e: '부르는 말 뒤 쉼표 다음 줄은 소문자로 시작해요.' }
  ],
  redemittel: [
    { g: '부르는 말', items: [['Liebe Lena,', '레나에게 (여자)'], ['Lieber Jonas,', '요나스에게 (남자)'], ['Hallo Lena,', '레나, 안녕하세요']] },
    { g: '사과하기', items: [['Es tut mir leid.', '미안해요.'], ['Leider kann ich am Samstag nicht kommen.', '아쉽지만 토요일에 못 가요.'], ['Entschuldige bitte!', '미안해요!']] },
    { g: '이유 말하기', items: [['Ich bin krank.', '아파요.'], ['Ich muss arbeiten.', '일해야 해요.'], ['Meine Eltern besuchen mich.', '부모님이 저를 보러 오세요.'], ['Ich habe einen Termin beim Arzt.', '병원 예약이 있어요.']] },
    { g: '새로 제안하기', items: [['Hast du am Sonntag Zeit?', '일요일에 시간 있어요?'], ['Können wir am Montag ins Kino gehen?', '월요일에 영화 보러 갈 수 있을까요?'], ['Geht es am Freitag um 18 Uhr?', '금요일 6시는 어때요?']] },
    { g: '끝인사', items: [['Bis bald!', '곧 만나요!'], ['Liebe Grüße', '안부를 전해요 (다정한 끝인사)'], ['Viele Grüße', '안부를 전해요 (무난한 끝인사)']] }
  ],
  uebung: [
    { t: 'mc', q: '남자 친구 Jonas에게 쓸 때 알맞은 부르는 말은?', o: ['Liebe Jonas,', 'Lieber Jonas,', 'Liebes Jonas,'], a: 1, e: '남자에게는 Lieber, 여자에게는 Liebe를 써요.' },
    { t: 'mc', q: '어순이 바른 문장은?', o: ['Leider ich kann nicht kommen.', 'Leider kann ich nicht kommen.', 'Leider kann ich kommen nicht.'], a: 1, e: 'Leider가 첫 자리에 오면 동사 kann이 두 번째 자리에 와요. 원형 kommen은 맨 끝이에요.' },
    { t: 'fill', q: '___ du am Sonntag Zeit?', a: ['Hast'], e: 'du와 함께 쓰는 haben은 hast예요. 질문이라 동사가 맨 앞에 와요.' },
    { t: 'fill', q: 'Ich ___ am Samstag arbeiten. (müssen)', a: ['muss'], e: 'ich와 함께 쓰는 müssen은 muss예요.' },
    { t: 'mc', q: '친구에게 보내는 메시지의 끝인사로 알맞은 것은?', o: ['Sehr geehrte Damen und Herren', 'Liebe Grüße', 'Mit freundlichen Grüßen'], a: 1, e: 'Mit freundlichen Grüßen은 기관이나 잘 모르는 사람에게 쓰는 격식 있는 끝인사예요.' },
    { t: 'fix', q: 'Am Samstag ich habe keine Zeit.', a: ['Am Samstag habe ich keine Zeit.'], e: 'Am Samstag이 첫 자리에 오면 동사 habe가 두 번째, 주어 ich가 그 뒤에 와요.' }
  ],
  aufgabe: {
    lead: 'Sie haben am Samstag eine Verabredung mit Ihrer Freundin Lena. Sie können nicht kommen. Schreiben Sie Lena eine Nachricht.',
    punkte: ['Entschuldigen Sie sich.', 'Warum können Sie nicht kommen?', 'Machen Sie einen neuen Termin.'],
    close: 'Schreiben Sie 20–40 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '토요일에 친구 레나와 약속이 있어요. 그런데 갈 수 없어요. 레나에게 메시지를 쓰세요.',
      punkte: ['사과하세요.', '왜 갈 수 없나요?', '새 약속을 잡으세요.'],
      close: '20–40단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Liebe Lena, 또는 Hallo Lena,로 시작했어요.', '사과하는 문장을 썼어요.', '못 가는 이유를 썼어요.', '새 날짜나 시간을 제안했어요.', '끝인사와 내 이름을 썼어요.', '모든 문장에서 동사가 두 번째 자리에 있어요. (질문은 맨 앞)'],
  muster: {
    de: [
      'Liebe Lena,',
      'es tut mir leid, aber ich kann am Samstag nicht kommen. Ich bin krank und muss im Bett bleiben. Hast du am Sonntag Zeit? Dann können wir ins Café gehen.',
      'Liebe Grüße\nMinji'
    ],
    ko: [
      '레나에게,',
      '미안하지만 토요일에 못 가요. 아파서 침대에 누워 있어야 해요. 일요일에 시간 있어요? 그러면 카페에 갈 수 있어요.',
      '안부를 전하며,\n민지'
    ],
    notes: [
      { de: 'es tut mir leid, aber …', ko: '부르는 말 다음 줄이라 소문자로 시작해요. aber 앞에는 쉼표를 찍어요.' },
      { de: 'muss im Bett bleiben', ko: '화법조동사 muss와 함께 쓰는 원형 bleiben은 문장 끝에 와요.' },
      { de: 'Hast du am Sonntag Zeit?', ko: '새 약속은 질문으로 제안하면 자연스러워요.' },
      { de: 'Dann können wir …', ko: 'Dann이 첫 자리라 동사 können이 두 번째, 주어 wir가 세 번째예요.' }
    ]
  }
},
{
  id: 'a1-02', level: 'A1', no: 2,
  title: 'Eine E-Mail an die Sprachschule', titleKo: '어학원에 문의 메일 쓰기',
  type: 'Formelle E-Mail', typeKo: '격식 이메일',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '모르는 사람이나 기관에 보내는 짧은 격식 이메일을 써요. 친구에게 쓰는 메시지와 무엇이 다른지 부르는 말, 끝인사, Sie를 중심으로 익혀요.',
  goals: ['Sehr geehrte …와 Mit freundlichen Grüßen을 바르게 써요', '처음부터 끝까지 Sie로 써요', 'W-질문으로 궁금한 것을 물어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Vorstellung', ko: '나와 용건', ex: 'mein Name ist Jisu Park. Ich möchte einen Deutschkurs machen.' },
    { de: 'Fragen', ko: '질문', ex: 'Wann beginnt der Kurs? Was kostet er?' },
    { de: 'Bitte', ko: '부탁', ex: 'Bitte schicken Sie mir Informationen.' },
    { de: 'Gruß und Name', ko: '끝인사와 이름(성까지)', ex: 'Mit freundlichen Grüßen / Jisu Park' }
  ],
  tipps: [
    '받는 사람의 이름을 모르면 Sehr geehrte Damen und Herren,으로 시작해요.',
    '이름을 알면 여자는 Sehr geehrte Frau …, 남자는 Sehr geehrter Herr …예요.',
    '격식 이메일에서는 du를 쓰지 않아요. 동사도 Sie에 맞춰요. Können Sie …?',
    '끝에는 이름과 성을 모두 써요.'
  ],
  fehler: [
    { f: 'Sehr geehrte Herr Klein,', r: 'Sehr geehrter Herr Klein,', e: '남자에게는 geehrter예요.' },
    { f: 'Hallo Damen und Herren,', r: 'Sehr geehrte Damen und Herren,', e: '격식 이메일에서는 Hallo를 쓰지 않아요.' },
    { f: 'Kannst du mir Informationen schicken?', r: 'Können Sie mir Informationen schicken?', e: '어학원 직원에게는 Sie를 써요.' },
    { f: 'Wann der Kurs beginnt?', r: 'Wann beginnt der Kurs?', e: 'W-질문에서는 동사가 의문사 바로 뒤에 와요.' }
  ],
  redemittel: [
    { g: '부르는 말', items: [['Sehr geehrte Damen und Herren,', '담당자님께 (이름을 모를 때)'], ['Sehr geehrte Frau Becker,', '베커 님께 (여자)'], ['Sehr geehrter Herr Klein,', '클라인 님께 (남자)']] },
    { g: '나와 용건', items: [['Mein Name ist Jisu Park.', '제 이름은 박지수예요.'], ['Ich möchte einen Deutschkurs machen.', '독일어 수업을 듣고 싶어요.'], ['Ich habe eine Frage.', '질문이 하나 있어요.']] },
    { g: '질문하기', items: [['Wann beginnt der Kurs?', '수업은 언제 시작해요?'], ['Was kostet der Kurs?', '수업료는 얼마예요?'], ['Wie lange dauert der Kurs?', '수업은 얼마 동안 해요?'], ['Gibt es auch Kurse am Abend?', '저녁 수업도 있어요?']] },
    { g: '부탁하기', items: [['Bitte schicken Sie mir Informationen.', '안내 자료를 보내 주세요.'], ['Können Sie mir bitte antworten?', '답장해 주실 수 있어요?']] },
    { g: '끝인사', items: [['Vielen Dank!', '감사합니다!'], ['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'mc', q: '이름을 모르는 어학원 직원에게 쓰는 부르는 말은?', o: ['Liebe Damen und Herren,', 'Sehr geehrte Damen und Herren,', 'Hallo Leute,'], a: 1, e: '이름을 모르는 사람에게 쓰는 격식 있는 부르는 말이에요.' },
    { t: 'mc', q: 'Herr Klein에게 쓸 때 알맞은 것은?', o: ['Sehr geehrte Herr Klein,', 'Sehr geehrter Herr Klein,', 'Sehr geehrtes Herr Klein,'], a: 1, e: '남자에게는 geehrter, 여자에게는 geehrte예요.' },
    { t: 'fill', q: '___ Sie mir bitte Informationen schicken?', a: ['Können'], e: 'Sie와 함께 쓰는 können은 können이에요. 질문이라 맨 앞에 와요.' },
    { t: 'fill', q: 'Was ___ der Kurs?', a: ['kostet'], e: 'der Kurs는 er와 같아서 kosten이 kostet가 돼요.' },
    { t: 'fix', q: 'Wann der Kurs beginnt?', a: ['Wann beginnt der Kurs?'], e: 'W-질문에서는 의문사 바로 뒤에 동사가 와요.' },
    { t: 'mc', q: '격식 이메일의 끝인사로 알맞은 것은?', o: ['Bis bald!', 'Mit freundlichen Grüßen', 'Tschüss'], a: 1, e: 'Bis bald와 Tschüss는 친구에게 쓰는 말이에요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten in Berlin einen Deutschkurs machen. Schreiben Sie eine E-Mail an die Sprachschule „Deutsch aktiv“.',
    punkte: ['Sie möchten einen Kurs am Abend besuchen.', 'Wann beginnt der Kurs?', 'Was kostet der Kurs?'],
    close: 'Schreiben Sie 25–45 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '베를린에서 독일어 수업을 듣고 싶어요. 어학원 „Deutsch aktiv“에 이메일을 쓰세요.',
      punkte: ['저녁 수업을 듣고 싶어요.', '수업은 언제 시작하나요?', '수업료는 얼마인가요?'],
      close: '25–45단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '이름과 용건을 밝혔어요.', '저녁 수업을 듣고 싶다고 썼어요.', '시작 날짜와 수업료를 물었어요.', '처음부터 끝까지 Sie로 썼어요.', 'Mit freundlichen Grüßen과 이름·성으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'mein Name ist Jisu Park. Ich möchte in Berlin einen Deutschkurs am Abend machen. Wann beginnt der Kurs? Und was kostet er? Bitte schicken Sie mir Informationen.',
      'Mit freundlichen Grüßen\nJisu Park'
    ],
    ko: [
      '담당자님께,',
      '제 이름은 박지수예요. 베를린에서 저녁 독일어 수업을 듣고 싶어요. 수업은 언제 시작하나요? 그리고 수업료는 얼마인가요? 안내 자료를 보내 주세요.',
      '안녕히 계세요.\n박지수 드림'
    ],
    notes: [
      { de: 'mein Name ist …', ko: '부르는 말 다음 줄이라 소문자로 시작해요.' },
      { de: 'einen Deutschkurs am Abend machen', ko: '화법조동사 möchte와 함께 쓰는 원형 machen은 맨 끝에 와요.' },
      { de: 'Und was kostet er?', ko: 'der Kurs를 대명사 er로 받아서 같은 말을 되풀이하지 않았어요.' },
      { de: 'Bitte schicken Sie mir …', ko: 'Sie에게 하는 부탁이에요. Bitte를 붙이면 정중해져요.' }
    ]
  }
},
{
  id: 'a1-03', level: 'A1', no: 3,
  title: 'Ich stelle mich vor', titleKo: '나를 소개하는 글 쓰기',
  type: 'Vorstellung', typeKo: '자기소개',
  exam: '수업 단체 채팅방에 올리는 소개 글 · Goethe-Zertifikat A1 쓰기 Teil 2와 비슷한 분량',
  time: 10, words: [30, 50],
  intro: '새 독일어 반의 단체 채팅방에 나를 소개하는 글을 써요. 이름, 출신, 사는 곳, 하는 일, 취미를 짧은 문장으로 차례대로 말해요.',
  goals: ['이름·출신·사는 곳을 heißen, kommen aus, wohnen in으로 말해요', '직업은 관사 없이, 취미는 gern과 함께 말해요', '인사로 시작하고 인사로 끝내요'],
  aufbau: [
    { de: 'Begrüßung', ko: '인사', ex: 'Hallo zusammen!' },
    { de: 'Name und Herkunft', ko: '이름과 출신', ex: 'Ich heiße Jiho Kim und komme aus Korea.' },
    { de: 'Wohnort', ko: '사는 곳', ex: 'Jetzt wohne ich in Köln.' },
    { de: 'Beruf', ko: '하는 일', ex: 'Ich bin Koch und arbeite in einem Restaurant.' },
    { de: 'Hobbys', ko: '취미', ex: 'Ich koche gern. Am Wochenende spiele ich Fußball.' },
    { de: 'Schluss und Gruß', ko: '끝맺는 말과 인사', ex: 'Ich freue mich auf den Kurs! / Viele Grüße / Jiho' }
  ],
  tipps: [
    '직업이나 신분 앞에는 관사를 쓰지 않아요. Ich bin Lehrerin. Ich bin Student.',
    '나라 이름 앞에는 보통 관사가 없어요. aus Korea, aus Japan. 하지만 aus der Türkei, aus der Schweiz, aus den USA는 관사가 있어요.',
    '좋아하는 일은 「동사 + gern」으로 말해요. Ich schwimme gern.',
    '모든 문장을 Ich로 시작하면 단조로워요. Jetzt wohne ich …, Am Wochenende spiele ich …처럼 다른 말로 시작하면 동사가 두 번째, ich가 세 번째예요.'
  ],
  fehler: [
    { f: 'Ich bin ein Student.', r: 'Ich bin Student.', e: '직업·신분 앞에는 관사를 쓰지 않아요.' },
    { f: 'Ich komme von Korea.', r: 'Ich komme aus Korea.', e: '출신 나라는 aus로 말해요.' },
    { f: 'Ich gern koche.', r: 'Ich koche gern.', e: '동사는 두 번째 자리예요. gern은 동사 뒤에 와요.' },
    { f: 'Jetzt ich wohne in Köln.', r: 'Jetzt wohne ich in Köln.', e: 'Jetzt가 첫 자리에 오면 동사 wohne가 두 번째예요.' }
  ],
  redemittel: [
    { g: '인사', items: [['Hallo zusammen!', '여러분, 안녕하세요!'], ['Guten Tag!', '안녕하세요!'], ['Hallo, ich bin neu hier.', '안녕하세요, 저는 여기 새로 왔어요.']] },
    { g: '이름과 출신', items: [['Ich heiße Jiho Kim.', '제 이름은 김지호예요.'], ['Mein Name ist Jiho Kim.', '제 이름은 김지호예요.'], ['Ich komme aus Korea.', '저는 한국에서 왔어요.'], ['Ich bin 27 Jahre alt.', '스물일곱 살이에요.']] },
    { g: '사는 곳', items: [['Ich wohne in Köln.', '쾰른에 살아요.'], ['Jetzt wohne ich in Deutschland.', '지금은 독일에 살아요.'], ['Ich wohne allein.', '혼자 살아요.']] },
    { g: '하는 일', items: [['Ich bin Studentin.', '대학생이에요. (여자)'], ['Ich bin Koch von Beruf.', '직업은 요리사예요.'], ['Ich arbeite als Koch.', '요리사로 일해요.'], ['Ich lerne seit drei Monaten Deutsch.', '석 달 전부터 독일어를 배워요.']] },
    { g: '취미', items: [['Ich koche gern.', '요리하는 것을 좋아해요.'], ['Meine Hobbys sind Lesen und Schwimmen.', '취미는 독서와 수영이에요.'], ['Am Wochenende spiele ich Fußball.', '주말에는 축구를 해요.']] },
    { g: '끝맺기', items: [['Ich freue mich auf den Kurs!', '수업이 기대돼요!'], ['Bis bald!', '곧 만나요!'], ['Viele Grüße', '안부를 전해요']] }
  ],
  uebung: [
    { t: 'mc', q: '직업을 바르게 말한 문장은?', o: ['Ich bin ein Koch.', 'Ich bin Koch.', 'Ich bin der Koch.'], a: 1, e: '직업 앞에는 관사를 쓰지 않아요.' },
    { t: 'fill', q: 'Ich komme ___ Korea.', a: ['aus'], e: '출신 나라는 aus로 말해요.' },
    { t: 'fill', q: 'Ich ___ in Köln. (wohnen)', a: ['wohne'], e: 'ich와 함께 쓰는 동사는 -e로 끝나요.' },
    { t: 'fix', q: 'Ich gern schwimme.', a: ['Ich schwimme gern.'], e: '동사 schwimme가 두 번째 자리, gern은 그 뒤에 와요.' },
    { t: 'mc', q: 'Am Wochenende로 시작할 때 어순이 바른 문장은?', o: ['Am Wochenende ich spiele Tennis.', 'Am Wochenende spiele ich Tennis.', 'Am Wochenende spiele Tennis ich.'], a: 1, e: 'Am Wochenende가 첫 자리를 차지하므로 동사 spiele가 두 번째, 주어 ich가 세 번째예요.' },
    { t: 'fill', q: 'Meine Hobbys ___ Kochen und Lesen. (sein)', a: ['sind'], e: '주어 Meine Hobbys가 복수라서 sind예요.' }
  ],
  aufgabe: {
    lead: 'Sie besuchen einen neuen Deutschkurs. Die Lehrerin sagt: „Bitte stellen Sie sich in unserer Chatgruppe vor.“ Schreiben Sie einen kurzen Text über sich.',
    punkte: ['Wie heißen Sie und woher kommen Sie?', 'Wo wohnen Sie? Was sind Sie von Beruf?', 'Was machen Sie gern?'],
    close: 'Schreiben Sie 30–50 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '새 독일어 수업을 듣게 됐어요. 선생님이 「우리 단체 채팅방에 자기소개를 올려 주세요.」라고 해요. 나를 소개하는 짧은 글을 쓰세요.',
      punkte: ['이름이 무엇이고 어디에서 왔나요?', '어디에 사나요? 직업은 무엇인가요?', '무엇을 즐겨 하나요?'],
      close: '30–50단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['인사로 시작했어요.', '이름과 출신을 썼어요.', '사는 곳과 하는 일을 썼어요.', '좋아하는 일을 gern이나 Hobbys로 말했어요.', '직업 앞에 관사를 쓰지 않았어요.', '모든 문장에서 동사가 두 번째 자리에 있어요.'],
  muster: {
    de: [
      'Hallo zusammen!',
      'Ich heiße Jiho Kim und komme aus Korea. Ich bin 27 Jahre alt. Jetzt wohne ich in Köln. Ich bin Koch und arbeite in einem Restaurant. Ich koche gern. Am Wochenende spiele ich Fußball.',
      'Ich freue mich auf den Kurs!\nViele Grüße\nJiho'
    ],
    ko: [
      '여러분, 안녕하세요!',
      '제 이름은 김지호이고 한국에서 왔어요. 스물일곱 살이에요. 지금은 쾰른에 살아요. 요리사이고 식당에서 일해요. 요리하는 것을 좋아해요. 주말에는 축구를 해요.',
      '수업이 기대돼요!\n안부를 전하며,\n지호'
    ],
    notes: [
      { de: 'Ich heiße … und komme aus …', ko: '주어가 같으면 und 뒤에서 ich를 다시 쓰지 않아도 돼요.' },
      { de: 'Jetzt wohne ich in Köln.', ko: 'Jetzt가 첫 자리라 동사 wohne가 두 번째, 주어 ich가 세 번째예요.' },
      { de: 'Ich bin Koch …', ko: '직업 앞에는 관사가 없어요.' },
      { de: 'Am Wochenende spiele ich Fußball.', ko: '시간 표현으로 문장을 시작하면 글이 단조롭지 않아요.' }
    ]
  }
},
{
  id: 'a1-04', level: 'A1', no: 4,
  title: 'Eine Einladung zum Geburtstag', titleKo: '생일 파티에 초대하기',
  type: 'Einladung', typeKo: '초대 메시지',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '친구를 생일 파티에 초대하는 짧은 메시지를 써요. 언제, 어디서 하는지 정확히 알리고, 가져올 것을 부탁해요.',
  goals: ['요일은 am, 시각은 um으로 써요', '「우리 집에서」를 bei mir zu Hause로 말해요', 'Bring bitte … mit!로 부탁해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber Tim,' },
    { de: 'Einladung', ko: '초대', ex: 'ich habe am Samstag Geburtstag und mache eine Party.' },
    { de: 'Zeit und Ort', ko: '시간과 장소', ex: 'Die Party beginnt um 19 Uhr. Wir feiern bei mir zu Hause.' },
    { de: 'Bitte', ko: '부탁', ex: 'Bring bitte einen Salat mit!' },
    { de: 'Frage', ko: '올 수 있는지 묻기', ex: 'Kannst du kommen?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Liebe Grüße / Yuna' }
  ],
  tipps: [
    '요일과 날짜 앞에는 am, 시각 앞에는 um을 써요. am Samstag, um 19 Uhr.',
    '「우리 집에서」는 bei mir zu Hause예요. in meinem Haus보다 자연스러워요.',
    'mitbringen은 분리동사예요. 명령문에서 mit은 문장 끝으로 가요. Bring bitte Getränke mit!',
    '끝에 Kannst du kommen?을 쓰고 답장 기한(bis Donnerstag)을 알리면 초대가 완성돼요.'
  ],
  fehler: [
    { f: 'Ich habe im Samstag Geburtstag.', r: 'Ich habe am Samstag Geburtstag.', e: '요일 앞에는 am이에요.' },
    { f: 'Die Party beginnt am 19 Uhr.', r: 'Die Party beginnt um 19 Uhr.', e: '시각 앞에는 um이에요.' },
    { f: 'Bitte mitbring einen Kuchen!', r: 'Bitte bring einen Kuchen mit!', e: '분리동사는 명령문에서 접두어 mit이 문장 끝으로 가요.' },
    { f: 'Die Party ist in mein Haus.', r: 'Die Party ist bei mir zu Hause.', e: '「우리 집에서」는 bei mir zu Hause라고 해요.' }
  ],
  redemittel: [
    { g: '초대하기', items: [['Ich habe am Samstag Geburtstag.', '토요일이 제 생일이에요.'], ['Ich mache eine Party.', '파티를 해요.'], ['Ich möchte dich einladen.', '초대하고 싶어요.'], ['Kommst du auch?', '같이 올 거죠?']] },
    { g: '시간과 장소', items: [['Die Party beginnt um 19 Uhr.', '파티는 저녁 7시에 시작해요.'], ['Wir feiern bei mir zu Hause.', '우리 집에서 해요.'], ['Meine Adresse ist Gartenstraße 12.', '주소는 가르텐슈트라세 12번지예요.'], ['Wir treffen uns im Restaurant „Roma“.', '레스토랑 「로마」에서 만나요.']] },
    { g: '부탁하기', items: [['Bring bitte einen Salat mit!', '샐러드를 하나 가져와 주세요!'], ['Kannst du Getränke mitbringen?', '음료를 좀 가져올 수 있어요?'], ['Du musst nichts mitbringen.', '아무것도 안 가져와도 돼요.']] },
    { g: '묻고 끝맺기', items: [['Kannst du kommen?', '올 수 있어요?'], ['Ich hoffe, du hast Zeit.', '시간이 되면 좋겠어요.'], ['Bitte antworte bis Donnerstag.', '목요일까지 답장해 주세요.'], ['Liebe Grüße', '안부를 전해요']] }
  ],
  uebung: [
    { t: 'fill', q: 'Ich habe ___ Samstag Geburtstag.', a: ['am'], e: '요일 앞에는 am을 써요.' },
    { t: 'fill', q: 'Die Party beginnt ___ 19 Uhr.', a: ['um'], e: '시각 앞에는 um을 써요.' },
    { t: 'mc', q: '「우리 집에서 파티해요.」를 바르게 쓴 문장은?', o: ['Wir feiern in mir.', 'Wir feiern bei mir zu Hause.', 'Wir feiern zu mir.'], a: 1, e: '「우리 집에서」는 bei mir zu Hause예요.' },
    { t: 'fix', q: 'Bitte mitbring einen Kuchen!', a: ['Bitte bring einen Kuchen mit!', 'Bring bitte einen Kuchen mit!'], e: '명령문에서 분리동사의 접두어 mit은 문장 끝으로 가요.' },
    { t: 'mc', q: 'Kannst du Getränke ___?', o: ['mitbringen', 'bringen mit', 'mitbringst'], a: 0, e: '화법조동사 kannst와 함께 쓰면 분리동사는 원형 그대로 문장 끝에 와요.' },
    { t: 'fill', q: 'Du ___ nichts mitbringen. (müssen)', a: ['musst'], e: 'du와 함께 쓰는 müssen은 musst예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben am Samstag Geburtstag und machen eine Party. Schreiben Sie Ihrem Freund Tim eine Einladung.',
    punkte: ['Wann und wo ist die Party?', 'Was soll Tim mitbringen?', 'Fragen Sie: Kann Tim kommen?'],
    close: 'Schreiben Sie 25–45 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '토요일이 생일이라 파티를 해요. 친구 팀에게 초대 메시지를 쓰세요.',
      punkte: ['파티는 언제, 어디서 하나요?', '팀은 무엇을 가져와야 하나요?', '팀이 올 수 있는지 물어보세요.'],
      close: '25–45단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Lieber Tim, 또는 Hallo Tim,으로 시작했어요.', '요일(am)과 시각(um)을 썼어요.', '장소를 썼어요.', '가져올 것을 부탁했어요.', '올 수 있는지 물었어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Lieber Tim,',
      'ich habe am Samstag Geburtstag und mache eine Party. Wir feiern bei mir zu Hause, in der Gartenstraße 12. Die Party beginnt um 19 Uhr. Bring bitte einen Salat mit! Kannst du kommen? Bitte antworte bis Donnerstag.',
      'Liebe Grüße\nYuna'
    ],
    ko: [
      '팀에게,',
      '토요일이 제 생일이라 파티를 해요. 우리 집에서 해요. 주소는 가르텐슈트라세 12번지예요. 파티는 저녁 7시에 시작해요. 샐러드를 하나 가져와 주세요! 올 수 있어요? 목요일까지 답장해 주세요.',
      '안부를 전하며,\n유나'
    ],
    notes: [
      { de: 'ich habe am Samstag Geburtstag und mache eine Party.', ko: '부르는 말 다음 줄이라 소문자로 시작해요. und로 두 동사를 이었어요.' },
      { de: 'Wir feiern bei mir zu Hause, in der Gartenstraße 12.', ko: '「우리 집에서」는 bei mir zu Hause예요. 주소를 덧붙여 장소를 정확히 알렸어요.' },
      { de: 'Bring bitte einen Salat mit!', ko: 'mitbringen의 mit이 문장 끝에 왔어요. Salat는 남성 4격이라 einen이에요.' },
      { de: 'Bitte antworte bis Donnerstag.', ko: '「bis + 요일」로 답장 기한을 알려요.' }
    ]
  }
},
{
  id: 'a1-05', level: 'A1', no: 5,
  title: 'Ein Hotelzimmer reservieren', titleKo: '호텔 방 예약 메일 쓰기',
  type: 'Formelle E-Mail', typeKo: '격식 이메일',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '호텔에 방을 예약하는 짧은 격식 이메일을 써요. 언제부터 언제까지, 몇 명이, 어떤 방을 원하는지 정확히 쓰고 가격을 물어요.',
  goals: ['Ich möchte … reservieren으로 예약해요', 'vom … bis zum …으로 기간을 말해요', 'Einzelzimmer, Doppelzimmer, pro Nacht 같은 예약 낱말을 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Reservierung', ko: '예약', ex: 'ich möchte ein Doppelzimmer reservieren.' },
    { de: 'Zeitraum', ko: '기간', ex: 'Wir bleiben vom 3. bis zum 5. August.' },
    { de: 'Frage', ko: '질문', ex: 'Was kostet das Zimmer pro Nacht?' },
    { de: 'Bitte um Antwort', ko: '답장 부탁', ex: 'Bitte antworten Sie mir per E-Mail.' },
    { de: 'Gruß und Name', ko: '끝인사와 이름(성까지)', ex: 'Mit freundlichen Grüßen / Minho Lee' }
  ],
  tipps: [
    '날짜 기간은 vom 3. bis zum 5. August처럼 써요. 숫자 뒤의 점은 「~번째」라는 뜻이에요.',
    '한 사람이 쓰는 방은 Einzelzimmer, 두 사람이 쓰는 방은 Doppelzimmer예요.',
    '1박은 eine Nacht, 2박은 zwei Nächte예요. 「1박에」는 pro Nacht라고 해요.',
    '예약 메일에는 이름과 성을 모두 쓰고, 끝인사는 Mit freundlichen Grüßen으로 해요.'
  ],
  fehler: [
    { f: 'Ich möchte reservieren ein Zimmer.', r: 'Ich möchte ein Zimmer reservieren.', e: 'möchte와 함께 쓰는 원형은 문장 끝에 와요.' },
    { f: 'Wir bleiben von 3. bis zum 5. August.', r: 'Wir bleiben vom 3. bis zum 5. August.', e: '날짜 앞에서는 von이 아니라 vom(von + dem)을 써요.' },
    { f: 'Was kostet das Zimmer für ein Nacht?', r: 'Was kostet das Zimmer für eine Nacht?', e: 'Nacht는 여성이라 eine Nacht예요.' },
    { f: 'Hallo Hotel,', r: 'Sehr geehrte Damen und Herren,', e: '호텔처럼 모르는 사람에게 쓰는 메일은 격식 있는 부르는 말로 시작해요.' }
  ],
  redemittel: [
    { g: '예약하기', items: [['Ich möchte ein Einzelzimmer reservieren.', '1인실을 예약하고 싶어요.'], ['Ich brauche ein Doppelzimmer für zwei Nächte.', '2인실이 2박 필요해요.'], ['Haben Sie noch ein Zimmer frei?', '빈 방이 아직 있나요?']] },
    { g: '기간 말하기', items: [['Ich komme am 3. August.', '8월 3일에 가요.'], ['Wir bleiben vom 3. bis zum 5. August.', '8월 3일부터 5일까지 머물러요.'], ['Wir sind zwei Personen.', '저희는 두 명이에요.']] },
    { g: '묻기', items: [['Was kostet das Zimmer pro Nacht?', '방은 1박에 얼마인가요?'], ['Ist das Frühstück inklusive?', '조식이 포함되어 있나요?'], ['Gibt es einen Parkplatz?', '주차장이 있나요?']] },
    { g: '부탁과 끝인사', items: [['Bitte antworten Sie mir per E-Mail.', '이메일로 답장해 주세요.'], ['Vielen Dank im Voraus!', '미리 감사드려요!'], ['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'mc', q: '두 사람이 쓰는 방은?', o: ['das Einzelzimmer', 'das Doppelzimmer', 'das Wohnzimmer'], a: 1, e: 'Doppel-은 「둘」이라는 뜻이에요. Wohnzimmer는 거실이에요.' },
    { t: 'fill', q: 'Wir bleiben vom 3. ___ zum 5. August.', a: ['bis'], e: '기간은 vom … bis zum …으로 말해요.' },
    { t: 'fix', q: 'Ich möchte reservieren ein Zimmer.', a: ['Ich möchte ein Zimmer reservieren.'], e: 'möchte가 두 번째 자리, 원형 reservieren은 문장 끝이에요.' },
    { t: 'fill', q: 'Was ___ das Zimmer pro Nacht?', a: ['kostet'], e: 'das Zimmer는 es와 같아서 kosten이 kostet가 돼요.' },
    { t: 'mc', q: '호텔에 보내는 메일의 부르는 말로 알맞은 것은?', o: ['Liebes Hotel,', 'Sehr geehrte Damen und Herren,', 'Hallo zusammen,'], a: 1, e: '이름을 모르는 담당자에게는 Sehr geehrte Damen und Herren,으로 써요.' },
    { t: 'fill', q: 'Ich brauche ein Zimmer für zwei ___. (Nacht)', a: ['Nächte'], e: 'Nacht의 복수는 Nächte예요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten im August drei Tage in Hamburg bleiben. Schreiben Sie eine E-Mail an das Hotel „Alster“.',
    punkte: ['Sie brauchen ein Zimmer: Für wie viele Personen?', 'Wann kommen Sie und wie lange bleiben Sie?', 'Fragen Sie nach dem Preis.'],
    close: 'Schreiben Sie 25–45 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '8월에 함부르크에서 사흘 동안 머물고 싶어요. 호텔 „Alster“에 이메일을 쓰세요.',
      punkte: ['방이 필요해요. 몇 명이 쓰나요?', '언제 가서 얼마 동안 머무나요?', '가격을 물어보세요.'],
      close: '25–45단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '어떤 방인지(몇 명인지) 썼어요.', '오는 날과 머무는 기간을 썼어요.', '가격을 물었어요.', '처음부터 끝까지 Sie로 썼어요.', 'Mit freundlichen Grüßen과 이름·성으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'ich möchte ein Doppelzimmer reservieren. Wir sind zwei Personen und bleiben vom 3. bis zum 5. August. Was kostet das Zimmer pro Nacht? Ist das Frühstück inklusive? Bitte antworten Sie mir per E-Mail.',
      'Mit freundlichen Grüßen\nMinho Lee'
    ],
    ko: [
      '담당자님께,',
      '2인실을 예약하고 싶어요. 저희는 두 명이고 8월 3일부터 5일까지 머물러요. 방은 1박에 얼마인가요? 조식이 포함되어 있나요? 이메일로 답장해 주세요.',
      '안녕히 계세요.\n이민호 드림'
    ],
    notes: [
      { de: 'ich möchte ein Doppelzimmer reservieren.', ko: 'möchte가 두 번째 자리, 원형 reservieren이 문장 끝이에요.' },
      { de: 'vom 3. bis zum 5. August', ko: '날짜 기간을 말하는 표현이에요. 읽을 때는 vom dritten bis zum fünften August라고 해요.' },
      { de: 'Was kostet das Zimmer pro Nacht?', ko: 'pro Nacht는 「1박에」라는 뜻이에요. für eine Nacht라고 해도 돼요.' },
      { de: 'Ist das Frühstück inklusive?', ko: 'Ja/Nein 질문이라 동사가 맨 앞에 와요.' }
    ]
  }
},

{
  id: 'a1-06', level: 'A1', no: 6,
  title: 'Einen Arzttermin absagen', titleKo: '병원 예약 취소하고 다시 잡기',
  type: 'Formelle E-Mail', typeKo: '격식 이메일',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '병원에 예약한 시간에 갈 수 없다고 알리고 새 예약을 부탁하는 짧은 격식 이메일을 써요. 요일과 시각을 정확하게 쓰는 연습을 해요.',
  goals: ['요일에는 am, 시각에는 um을 써요', '갈 수 없다고 알리고 이유를 한 문장으로 말해요', 'Haben Sie …?로 새 예약을 정중하게 물어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Termin', ko: '내 예약', ex: 'ich habe am Dienstag um 10 Uhr einen Termin bei Dr. Weber.' },
    { de: 'Absage und Grund', ko: '취소와 이유', ex: 'Leider kann ich nicht kommen. Ich muss arbeiten.' },
    { de: 'Bitte um einen neuen Termin', ko: '새 예약 부탁', ex: 'Haben Sie am Donnerstag einen Termin frei?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Mit freundlichen Grüßen / Sora Kim' }
  ],
  tipps: [
    '먼저 내 예약이 언제인지 써요. 병원은 그 정보로 내 예약을 찾아요.',
    '요일 앞에는 am, 시각 앞에는 um이에요. am Dienstag um 10 Uhr',
    '병원이나 기관에는 Sie로 써요. Sie와 Ihnen은 언제나 대문자로 시작해요.',
    '이름을 모르는 사람에게는 Sehr geehrte Damen und Herren,으로 시작해요.'
  ],
  fehler: [
    { f: 'Ich habe im Dienstag einen Termin.', r: 'Ich habe am Dienstag einen Termin.', e: '요일 앞에는 am을 써요.' },
    { f: 'Ich habe am 10 Uhr einen Termin.', r: 'Ich habe um 10 Uhr einen Termin.', e: '시각 앞에는 um을 써요.' },
    { f: 'Ich habe ein Termin.', r: 'Ich habe einen Termin.', e: 'der Termin은 남성 명사예요. haben 뒤에서는 4격 einen이 돼요.' },
    { f: 'Hast du am Donnerstag einen Termin frei?', r: 'Haben Sie am Donnerstag einen Termin frei?', e: '병원에는 du가 아니라 Sie로 물어요.' }
  ],
  redemittel: [
    { g: '내 예약 말하기', items: [['Ich habe am Dienstag um 10 Uhr einen Termin.', '화요일 10시에 예약이 있어요.'], ['Ich habe einen Termin bei Dr. Weber.', '베버 선생님께 예약이 있어요.'], ['Mein Name ist Sora Kim.', '제 이름은 김소라예요.']] },
    { g: '취소하기', items: [['Leider kann ich nicht kommen.', '아쉽지만 갈 수 없어요.'], ['Ich kann am Dienstag leider nicht kommen.', '화요일에는 아쉽지만 갈 수 없어요.'], ['Ich muss den Termin absagen.', '예약을 취소해야 해요.']] },
    { g: '이유 말하기', items: [['Ich muss arbeiten.', '일해야 해요.'], ['Ich habe einen Deutschkurs.', '독일어 수업이 있어요.'], ['Mein Kind ist krank.', '아이가 아파요.']] },
    { g: '새 예약 부탁하기', items: [['Haben Sie am Donnerstag einen Termin frei?', '목요일에 빈 예약 시간이 있나요?'], ['Kann ich am Freitag kommen?', '금요일에 가도 될까요?'], ['Ich habe am Nachmittag Zeit.', '오후에 시간이 있어요.']] },
    { g: '끝인사', items: [['Vielen Dank!', '감사합니다!'], ['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Ich habe ___ Dienstag einen Termin.', a: ['am'], e: '요일 앞에는 am을 써요.' },
    { t: 'fill', q: 'Der Termin ist ___ 10 Uhr.', a: ['um'], e: '시각 앞에는 um을 써요.' },
    { t: 'mc', q: '알맞은 것은? Ich habe ___ Termin bei Dr. Weber.', o: ['ein', 'einen', 'eine'], a: 1, e: 'der Termin은 남성 명사라서 4격은 einen이에요.' },
    { t: 'mc', q: '병원에 새 예약을 물을 때 알맞은 문장은?', o: ['Hast du am Donnerstag Zeit?', 'Haben Sie am Donnerstag einen Termin frei?', 'Ich will einen Termin!'], a: 1, e: '병원에는 Sie로 정중하게 물어요.' },
    { t: 'fix', q: 'Leider ich kann nicht kommen.', a: ['Leider kann ich nicht kommen.'], e: 'Leider가 첫 자리에 오면 동사 kann이 두 번째 자리에 와요.' },
    { t: 'mc', q: '병원에 보내는 이메일의 끝인사로 알맞은 것은?', o: ['Tschüs!', 'Liebe Grüße', 'Mit freundlichen Grüßen'], a: 2, e: '기관에 쓰는 글은 Mit freundlichen Grüßen으로 끝내요.' }
  ],
  aufgabe: {
    lead: 'Sie haben am Dienstag um 10 Uhr einen Termin bei Dr. Weber. Sie können nicht kommen. Schreiben Sie eine E-Mail an die Arztpraxis.',
    punkte: ['Warum schreiben Sie?', 'Warum können Sie nicht kommen?', 'Bitten Sie um einen neuen Termin.'],
    close: 'Schreiben Sie 25–45 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '화요일 10시에 베버 선생님께 예약이 있어요. 그런데 갈 수 없어요. 병원에 이메일을 쓰세요.',
      punkte: ['왜 메일을 쓰나요?', '왜 갈 수 없나요?', '새 예약을 부탁하세요.'],
      close: '25–45단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '내 예약의 요일과 시각을 썼어요.', '갈 수 없는 이유를 썼어요.', '새 예약을 물었어요.', '처음부터 끝까지 Sie로 썼어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'ich habe am Dienstag um 10 Uhr einen Termin bei Dr. Weber. Leider kann ich nicht kommen. Ich muss am Dienstag arbeiten. Haben Sie am Donnerstag einen Termin frei? Vielen Dank!',
      'Mit freundlichen Grüßen\nSora Kim'
    ],
    ko: [
      '담당자님께,',
      '화요일 10시에 베버 선생님께 예약이 있어요. 아쉽지만 갈 수 없어요. 화요일에 일해야 해요. 목요일에 빈 예약 시간이 있나요? 감사합니다!',
      '안녕히 계세요.\n김소라'
    ],
    notes: [
      { de: 'am Dienstag um 10 Uhr', ko: '요일은 am, 시각은 um이에요. 요일을 먼저, 시각을 나중에 써요.' },
      { de: 'einen Termin bei Dr. Weber', ko: '사람에게 가는 예약은 bei + 사람으로 말해요.' },
      { de: 'Leider kann ich nicht kommen.', ko: 'Leider가 첫 자리라 동사 kann이 두 번째, 원형 kommen은 맨 끝이에요.' },
      { de: 'Haben Sie am Donnerstag einen Termin frei?', ko: '질문이라 동사 Haben이 맨 앞에 와요. 새 날짜를 직접 제안하면 답을 빨리 받을 수 있어요.' }
    ]
  }
},
{
  id: 'a1-07', level: 'A1', no: 7,
  title: 'Eine Postkarte aus dem Urlaub', titleKo: '휴가지에서 엽서 쓰기',
  type: 'Postkarte', typeKo: '엽서',
  exam: '휴가지에서 친구에게 보내는 엽서 · Goethe-Zertifikat A1 쓰기 Teil 2와 비슷한 분량',
  time: 10, words: [30, 50],
  intro: '휴가지에서 친구에게 엽서를 써요. 어디에 있는지, 날씨가 어떤지, 무엇을 하는지를 짧은 문장으로 전해요.',
  goals: ['Viele Grüße aus …로 엽서를 시작해요', '날씨를 Das Wetter ist …, Es regnet. 같은 문장으로 말해요', '시간 표현을 문장 앞에 두고 동사를 두 번째 자리에 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber Paul,' },
    { de: 'Gruß aus dem Urlaub', ko: '휴가지 인사', ex: 'viele Grüße aus Hamburg!' },
    { de: 'Wetter', ko: '날씨', ex: 'Das Wetter ist schön, die Sonne scheint.' },
    { de: 'Aktivitäten', ko: '하는 일', ex: 'Ich gehe viel spazieren und esse jeden Tag Fisch.' },
    { de: 'Rückkehr', ko: '돌아가는 날', ex: 'Am Sonntag komme ich zurück.' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Bis bald! / Deine Yuna' }
  ],
  tipps: [
    '도시와 나라 이름 앞에는 aus(~에서 보내는)와 in(~에 있는)을 써요. Grüße aus Hamburg / Ich bin in Hamburg.',
    '엽서는 짧아요. 한 문장에 한 가지 내용만 쓰세요.',
    'Morgen, Am Sonntag 같은 시간 표현으로 문장을 시작하면 동사가 바로 뒤에 와요. Morgen fahre ich …',
    '끝에는 Dein(남자가 쓸 때) 또는 Deine(여자가 쓸 때)와 이름을 써요.'
  ],
  fehler: [
    { f: 'Viele Grüße von Hamburg!', r: 'Viele Grüße aus Hamburg!', e: '도시에서 보내는 인사는 aus를 써요.' },
    { f: 'Das Wetter ist schon.', r: 'Das Wetter ist schön.', e: 'schon은 「이미」, schön은 「좋은, 아름다운」이에요. 움라우트를 꼭 써요.' },
    { f: 'Morgen ich fahre mit dem Schiff.', r: 'Morgen fahre ich mit dem Schiff.', e: 'Morgen이 첫 자리에 오면 동사 fahre가 두 번째 자리에 와요.' },
    { f: 'Ich bin in Hamburg seit Montag.', r: 'Ich bin seit Montag in Hamburg.', e: '시간(seit Montag)을 장소(in Hamburg)보다 먼저 써요.' }
  ],
  redemittel: [
    { g: '휴가지에서 인사하기', items: [['Viele Grüße aus Hamburg!', '함부르크에서 인사를 보내요!'], ['Ich bin seit Montag hier.', '월요일부터 여기 있어요.'], ['Ich bin mit meiner Familie in Wien.', '가족과 함께 빈에 있어요.']] },
    { g: '날씨 말하기', items: [['Das Wetter ist schön.', '날씨가 좋아요.'], ['Die Sonne scheint.', '해가 나요.'], ['Es regnet leider.', '아쉽게도 비가 와요.'], ['Es ist kalt, aber schön.', '춥지만 좋아요.']] },
    { g: '하는 일 말하기', items: [['Ich gehe viel spazieren.', '산책을 많이 해요.'], ['Ich esse jeden Tag Fisch.', '매일 생선을 먹어요.'], ['Ich besuche viele Museen.', '박물관에 많이 가요.'], ['Morgen fahre ich mit dem Schiff.', '내일은 배를 타요.']] },
    { g: '돌아가는 날 말하기', items: [['Am Sonntag komme ich zurück.', '일요일에 돌아가요.'], ['Ich bleibe noch drei Tage.', '사흘 더 있어요.']] },
    { g: '끝인사', items: [['Bis bald!', '곧 만나요!'], ['Dein Minsu', '민수가 (남자가 쓸 때)'], ['Deine Yuna', '유나가 (여자가 쓸 때)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Viele Grüße ___ Hamburg!', a: ['aus'], e: '도시에서 보내는 인사는 aus를 써요.' },
    { t: 'mc', q: '어순이 바른 문장은?', o: ['Morgen ich fahre mit dem Schiff.', 'Morgen fahre ich mit dem Schiff.', 'Morgen fahre mit dem Schiff ich.'], a: 1, e: '시간 표현이 첫 자리에 오면 동사가 두 번째, 주어가 그 뒤에 와요.' },
    { t: 'fill', q: 'Die Sonne ___. (scheinen)', a: ['scheint'], e: 'die Sonne는 3인칭 단수라서 동사에 -t가 붙어요.' },
    { t: 'mc', q: '여자인 Yuna가 엽서 끝에 쓰는 말은?', o: ['Dein Yuna', 'Deine Yuna', 'Deiner Yuna'], a: 1, e: '쓰는 사람이 여자이면 Deine, 남자이면 Dein을 써요.' },
    { t: 'fix', q: 'Am Sonntag ich komme zurück.', a: ['Am Sonntag komme ich zurück.'], e: 'Am Sonntag이 첫 자리라 동사 komme가 두 번째 자리에 와요. zurück은 문장 끝이에요.' },
    { t: 'fill', q: 'Ich ___ jeden Tag Fisch. (essen)', a: ['esse'], e: 'ich와 함께 쓰는 essen은 esse예요.' }
  ],
  aufgabe: {
    lead: 'Sie machen Urlaub in Hamburg. Schreiben Sie eine Postkarte an Ihren Freund Paul.',
    punkte: ['Wie ist das Wetter?', 'Was machen Sie in Hamburg?', 'Wann kommen Sie zurück?'],
    close: 'Schreiben Sie 30–50 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '함부르크에서 휴가를 보내고 있어요. 친구 파울에게 엽서를 쓰세요.',
      punkte: ['날씨가 어떤가요?', '함부르크에서 무엇을 하나요?', '언제 돌아가나요?'],
      close: '30–50단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Lieber Paul, 또는 Hallo Paul,로 시작했어요.', '날씨를 썼어요.', '하는 일을 두 가지 이상 썼어요.', '돌아가는 날을 썼어요.', '시간 표현 뒤에 동사를 바로 썼어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Lieber Paul,',
      'viele Grüße aus Hamburg! Ich bin seit Montag hier. Das Wetter ist schön, die Sonne scheint. Ich gehe viel spazieren und esse jeden Tag Fisch. Morgen fahre ich mit dem Schiff. Am Sonntag komme ich zurück.',
      'Bis bald!\nDeine Yuna'
    ],
    ko: [
      '파울에게,',
      '함부르크에서 인사를 보내요! 월요일부터 여기 있어요. 날씨가 좋고 해가 나요. 산책을 많이 하고 매일 생선을 먹어요. 내일은 배를 타요. 일요일에 돌아가요.',
      '곧 만나요!\n유나가'
    ],
    notes: [
      { de: 'viele Grüße aus Hamburg!', ko: '부르는 말 다음 줄이라 소문자로 시작해요. 엽서에서 가장 많이 쓰는 첫 문장이에요.' },
      { de: 'Ich bin seit Montag hier.', ko: 'seit + 시점은 「~부터 지금까지」예요. 현재형과 함께 써요.' },
      { de: 'Ich gehe viel spazieren und esse jeden Tag Fisch.', ko: '주어가 같으면 und 뒤에서 ich를 다시 쓰지 않아도 돼요.' },
      { de: 'Am Sonntag komme ich zurück.', ko: 'zurückkommen은 분리동사예요. zurück이 문장 끝으로 가요.' }
    ]
  }
},
{
  id: 'a1-08', level: 'A1', no: 8,
  title: 'Wann kommst du an?', titleKo: '놀러 오는 친구에게 메시지 쓰기',
  type: 'Kurznachricht', typeKo: '짧은 메시지',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [30, 50],
  intro: '주말에 나를 찾아오는 친구에게 메시지를 써요. 도착 시간을 묻고, 어디에서 만나는지와 함께 무엇을 할지 알려요.',
  goals: ['ankommen, abholen 같은 분리동사를 바르게 써요', 'W-질문과 Ja/Nein 질문을 구별해 써요', 'können wir …로 함께 할 일을 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Jan,' },
    { de: 'Freude', ko: '기쁜 마음', ex: 'ich freue mich sehr auf deinen Besuch!' },
    { de: 'Frage nach der Ankunft', ko: '도착 시간 묻기', ex: 'Wann kommst du am Samstag an?' },
    { de: 'Treffpunkt', ko: '만나는 곳', ex: 'Ich hole dich am Bahnhof ab.' },
    { de: 'Programm', ko: '함께 할 일', ex: 'Am Nachmittag können wir in die Stadt gehen.' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Bis Samstag! / Jiho' }
  ],
  tipps: [
    '분리동사는 앞부분이 문장 끝으로 가요. ankommen → Wann kommst du an? / abholen → Ich hole dich ab.',
    'W-질문은 의문사 다음에 동사, Ja/Nein 질문은 동사로 시작해요. Wann kommst du? / Isst du gern scharf?',
    '어디에서 만나는지는 am Bahnhof, am Flughafen, vor dem Kino처럼 써요.',
    '끝인사에 만나는 날을 넣으면 자연스러워요. Bis Samstag!'
  ],
  fehler: [
    { f: 'Wann ankommst du?', r: 'Wann kommst du an?', e: 'ankommen은 분리동사예요. an이 문장 끝으로 가요.' },
    { f: 'Ich abhole dich am Bahnhof.', r: 'Ich hole dich am Bahnhof ab.', e: 'abholen도 분리동사예요. ab이 문장 끝으로 가요.' },
    { f: 'Ich hole du ab.', r: 'Ich hole dich ab.', e: 'abholen의 목적어는 4격이에요. du의 4격은 dich예요.' },
    { f: 'Wir können gehen in die Stadt.', r: 'Wir können in die Stadt gehen.', e: 'können과 함께 쓰는 원형 gehen은 문장 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '기쁜 마음 말하기', items: [['Ich freue mich sehr auf deinen Besuch!', '와 준다니 정말 기대돼요!'], ['Schön, dass du kommst!', '온다니 좋아요!'], ['Ich freue mich auf Samstag.', '토요일이 기대돼요.']] },
    { g: '도착 묻기', items: [['Wann kommst du an?', '언제 도착해요?'], ['Um wie viel Uhr kommst du an?', '몇 시에 도착해요?'], ['Kommst du mit dem Zug oder mit dem Bus?', '기차로 와요, 버스로 와요?']] },
    { g: '만나는 곳 말하기', items: [['Ich hole dich am Bahnhof ab.', '역으로 데리러 갈게요.'], ['Wir treffen uns am Flughafen.', '공항에서 만나요.'], ['Ich warte vor dem Bahnhof.', '역 앞에서 기다릴게요.']] },
    { g: '함께 할 일 말하기', items: [['Am Nachmittag können wir in die Stadt gehen.', '오후에 시내에 갈 수 있어요.'], ['Am Abend koche ich koreanisch.', '저녁에는 제가 한국 음식을 해요.'], ['Am Sonntag können wir ins Museum gehen.', '일요일에는 박물관에 갈 수 있어요.'], ['Isst du gern scharf?', '매운 음식 좋아해요?']] },
    { g: '끝인사', items: [['Bis Samstag!', '토요일에 만나요!'], ['Bis bald!', '곧 만나요!'], ['Viele Grüße', '안부를 전해요']] }
  ],
  uebung: [
    { t: 'fix', q: 'Wann ankommst du am Samstag?', a: ['Wann kommst du am Samstag an?'], e: '분리동사 ankommen의 an은 문장 끝으로 가요.' },
    { t: 'fill', q: 'Ich hole ___ am Bahnhof ab. (du)', a: ['dich'], e: 'du의 4격은 dich예요.' },
    { t: 'mc', q: '어순이 바른 문장은?', o: ['Wir können in die Stadt gehen.', 'Wir können gehen in die Stadt.', 'Wir in die Stadt gehen können.'], a: 0, e: '화법조동사가 두 번째 자리, 원형은 맨 끝이에요.' },
    { t: 'mc', q: 'Ja/Nein 질문으로 바른 것은?', o: ['Du isst gern scharf?', 'Isst du gern scharf?', 'Gern isst du scharf?'], a: 1, e: 'Ja/Nein 질문은 동사로 시작해요.' },
    { t: 'fill', q: 'Ich freue mich ___ deinen Besuch.', a: ['auf'], e: '앞으로 올 일을 기대할 때는 sich freuen auf + 4격을 써요.' },
    { t: 'fill', q: 'Am Abend ___ ich koreanisch. (kochen)', a: ['koche'], e: 'Am Abend이 첫 자리라 동사 koche가 두 번째 자리에 와요.' }
  ],
  aufgabe: {
    lead: 'Ihr Freund Jan besucht Sie am Wochenende. Schreiben Sie Jan eine Nachricht.',
    punkte: ['Fragen Sie: Wann kommt er an?', 'Wo treffen Sie Jan?', 'Was möchten Sie zusammen machen?'],
    close: 'Schreiben Sie 30–50 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '친구 얀이 주말에 찾아와요. 얀에게 메시지를 쓰세요.',
      punkte: ['언제 도착하는지 물어보세요.', '얀을 어디에서 만나나요?', '함께 무엇을 하고 싶나요?'],
      close: '30–50단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Hallo Jan, 또는 Lieber Jan,으로 시작했어요.', '도착 시간을 질문으로 물었어요.', '만나는 곳을 썼어요.', '함께 할 일을 한 가지 이상 썼어요.', '분리동사의 앞부분을 문장 끝에 썼어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Hallo Jan,',
      'ich freue mich sehr auf deinen Besuch! Wann kommst du am Samstag an? Ich hole dich am Bahnhof ab. Am Nachmittag können wir in die Stadt gehen. Am Abend koche ich koreanisch. Isst du gern scharf?',
      'Bis Samstag!\nJiho'
    ],
    ko: [
      '얀, 안녕하세요.',
      '와 준다니 정말 기대돼요! 토요일에 언제 도착해요? 역으로 데리러 갈게요. 오후에는 시내에 갈 수 있어요. 저녁에는 제가 한국 음식을 해요. 매운 음식 좋아해요?',
      '토요일에 만나요!\n지호'
    ],
    notes: [
      { de: 'ich freue mich sehr auf deinen Besuch!', ko: 'sich freuen auf + 4격이에요. der Besuch가 남성이라 deinen이 돼요.' },
      { de: 'Wann kommst du am Samstag an?', ko: '분리동사 ankommen의 an이 문장 맨 끝에 있어요.' },
      { de: 'Ich hole dich am Bahnhof ab.', ko: 'abholen도 분리동사예요. 목적어 dich는 4격이에요.' },
      { de: 'Am Nachmittag können wir in die Stadt gehen.', ko: '시간 표현이 첫 자리, können이 두 번째, 원형 gehen이 맨 끝이에요.' }
    ]
  }
},
{
  id: 'a1-09', level: 'A1', no: 9,
  title: 'Mein Tag', titleKo: '나의 하루 쓰기',
  type: 'Tagesablauf', typeKo: '하루 일과',
  exam: '수업에서 쓰는 하루 일과 글 · Goethe-Zertifikat A1 쓰기 Teil 2보다 조금 긴 분량',
  time: 15, words: [35, 55],
  intro: '아침부터 밤까지 나의 하루를 순서대로 써요. 시각과 하루의 때를 나타내는 말, 그리고 분리동사를 익혀요.',
  goals: ['um sieben Uhr, am Nachmittag처럼 시각과 때를 말해요', 'aufstehen, einkaufen, fernsehen 같은 분리동사를 바르게 써요', 'Dann, Danach로 문장을 순서대로 이어요'],
  aufbau: [
    { de: 'Titel', ko: '제목', ex: 'Mein Tag' },
    { de: 'Morgen', ko: '아침', ex: 'Ich stehe um sieben Uhr auf.' },
    { de: 'Vormittag', ko: '오전', ex: 'Der Kurs beginnt um neun Uhr.' },
    { de: 'Nachmittag', ko: '오후', ex: 'Am Nachmittag kaufe ich ein oder lerne zu Hause.' },
    { de: 'Abend', ko: '저녁', ex: 'Am Abend koche ich und sehe fern.' },
    { de: 'Nacht', ko: '밤', ex: 'Um elf Uhr gehe ich ins Bett.' }
  ],
  tipps: [
    '모든 문장을 Ich로 시작하지 마세요. Dann, Am Abend, Um elf Uhr로 시작하면 글이 자연스러워요.',
    '시각은 um, 하루의 때는 am이에요. um sieben Uhr / am Morgen, am Nachmittag, am Abend. 밤만 in der Nacht예요.',
    '분리동사는 앞부분을 문장 끝에 써요. Ich stehe um sieben Uhr auf.',
    '「집에서」는 zu Hause, 「집으로」는 nach Hause예요.'
  ],
  fehler: [
    { f: 'Ich aufstehe um sieben Uhr.', r: 'Ich stehe um sieben Uhr auf.', e: 'aufstehen은 분리동사예요. auf가 문장 끝으로 가요.' },
    { f: 'Dann ich frühstücke.', r: 'Dann frühstücke ich.', e: 'Dann이 첫 자리에 오면 동사가 두 번째 자리에 와요.' },
    { f: 'Ich lerne nach Hause.', r: 'Ich lerne zu Hause.', e: '「집에서」는 zu Hause예요. nach Hause는 「집으로」예요.' },
    { f: 'Ich sehe fern am Abend.', r: 'Am Abend sehe ich fern.', e: '분리동사의 앞부분 fern은 문장 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '아침', items: [['Ich stehe um sieben Uhr auf.', '7시에 일어나요.'], ['Dann frühstücke ich.', '그다음에 아침을 먹어요.'], ['Ich trinke Kaffee und esse Brot.', '커피를 마시고 빵을 먹어요.']] },
    { g: '오전', items: [['Ich fahre mit dem Bus zum Deutschkurs.', '버스를 타고 독일어 수업에 가요.'], ['Der Kurs beginnt um neun Uhr.', '수업은 9시에 시작해요.'], ['Ich arbeite von neun bis fünf Uhr.', '9시부터 5시까지 일해요.']] },
    { g: '오후', items: [['Am Nachmittag kaufe ich ein.', '오후에 장을 봐요.'], ['Ich lerne zu Hause.', '집에서 공부해요.'], ['Danach treffe ich Freunde.', '그 뒤에 친구들을 만나요.']] },
    { g: '저녁과 밤', items: [['Am Abend koche ich.', '저녁에 요리해요.'], ['Ich sehe fern.', '텔레비전을 봐요.'], ['Um elf Uhr gehe ich ins Bett.', '11시에 자러 가요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Ich aufstehe um sieben Uhr.', a: ['Ich stehe um sieben Uhr auf.'], e: '분리동사 aufstehen의 auf는 문장 끝으로 가요.' },
    { t: 'fill', q: 'Der Kurs beginnt ___ neun Uhr.', a: ['um'], e: '시각 앞에는 um을 써요.' },
    { t: 'fill', q: '___ Nachmittag kaufe ich ein.', a: ['Am'], e: '하루의 때 앞에는 am을 써요. 문장 처음이라 대문자로 써요.' },
    { t: 'mc', q: '「집에서 공부해요」로 알맞은 문장은?', o: ['Ich lerne nach Hause.', 'Ich lerne zu Hause.', 'Ich lerne im Hause.'], a: 1, e: '「집에서」는 zu Hause예요.' },
    { t: 'mc', q: '어순이 바른 문장은?', o: ['Dann ich frühstücke.', 'Dann frühstücke ich.', 'Ich dann frühstücke.'], a: 1, e: 'Dann이 첫 자리, 동사가 두 번째 자리예요.' },
    { t: 'fill', q: 'Am Abend sehe ich ___. (fernsehen)', a: ['fern'], e: 'fernsehen은 분리동사예요. fern이 문장 끝으로 가요.' }
  ],
  aufgabe: {
    lead: 'Ihre Lehrerin möchte wissen: Wie ist Ihr Tag? Schreiben Sie einen kurzen Text für den Deutschkurs.',
    punkte: ['Wann stehen Sie auf?', 'Was machen Sie am Vormittag und am Nachmittag?', 'Was machen Sie am Abend?'],
    close: 'Schreiben Sie 35–55 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '선생님이 여러분의 하루가 어떤지 알고 싶어 해요. 독일어 수업에 낼 짧은 글을 쓰세요.',
      punkte: ['언제 일어나나요?', '오전과 오후에 무엇을 하나요?', '저녁에 무엇을 하나요?'],
      close: '35–55단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['일어나는 시각을 썼어요.', '오전과 오후에 하는 일을 썼어요.', '저녁에 하는 일을 썼어요.', '분리동사의 앞부분을 문장 끝에 썼어요.', 'Ich가 아닌 말로 시작하는 문장이 두 개 이상 있어요.', '시각에는 um, 하루의 때에는 am을 썼어요.'],
  muster: {
    de: [
      'Mein Tag',
      'Ich stehe um sieben Uhr auf. Dann frühstücke ich und fahre mit dem Bus zum Deutschkurs. Der Kurs beginnt um neun Uhr. Am Nachmittag kaufe ich ein oder lerne zu Hause. Am Abend koche ich und sehe fern. Um elf Uhr gehe ich ins Bett.'
    ],
    ko: [
      '나의 하루',
      '저는 7시에 일어나요. 그다음에 아침을 먹고 버스를 타고 독일어 수업에 가요. 수업은 9시에 시작해요. 오후에는 장을 보거나 집에서 공부해요. 저녁에는 요리하고 텔레비전을 봐요. 11시에 자러 가요.'
    ],
    notes: [
      { de: 'Ich stehe um sieben Uhr auf.', ko: '분리동사 aufstehen이에요. stehe는 두 번째 자리, auf는 맨 끝이에요.' },
      { de: 'Dann frühstücke ich und fahre mit dem Bus zum Deutschkurs.', ko: 'Dann 뒤에 동사가 바로 와요. frühstücken은 분리동사가 아니에요.' },
      { de: 'Am Nachmittag kaufe ich ein oder lerne zu Hause.', ko: 'einkaufen은 분리동사예요. oder로 두 가지 일을 이었어요.' },
      { de: 'Um elf Uhr gehe ich ins Bett.', ko: 'ins Bett gehen은 「자러 가다」예요. ins = in das.' }
    ]
  }
},
{
  id: 'a1-10', level: 'A1', no: 10,
  title: 'Eine E-Mail an die Touristeninformation', titleKo: '관광 안내소에 정보 부탁하기',
  type: 'Formelle E-Mail', typeKo: '격식 이메일',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '여행 가려는 도시의 관광 안내소에 이메일을 써서 정보를 부탁해요. A1 시험에 자주 나오는 과제예요. Bitte schicken Sie mir …를 익혀요.',
  goals: ['언제 어디에 가려는지 ich möchte …로 말해요', 'Bitte schicken Sie mir …로 정중하게 부탁해요', 'Informationen über + 4격을 바르게 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Plan', ko: '내 계획', ex: 'ich möchte im Mai Dresden besuchen.' },
    { de: 'Bitte um Informationen', ko: '정보 부탁', ex: 'Bitte schicken Sie mir Informationen über die Museen.' },
    { de: 'Frage nach Hotels', ko: '호텔 묻기', ex: 'Haben Sie Adressen von günstigen Hotels?' },
    { de: 'Dank', ko: '감사', ex: 'Vielen Dank!' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Mit freundlichen Grüßen / Minho Lee' }
  ],
  tipps: [
    '달 이름 앞에는 im을 써요. im Mai, im August',
    'Bitte로 시작하는 부탁은 동사가 바로 뒤에 와요. Bitte schicken Sie mir …',
    'Informationen은 언제나 복수로 써요. Informationen über die Stadt',
    '부탁을 한 뒤에는 Vielen Dank!로 미리 고마움을 말하면 좋아요.'
  ],
  fehler: [
    { f: 'Ich möchte am Mai Dresden besuchen.', r: 'Ich möchte im Mai Dresden besuchen.', e: '달 이름 앞에는 im을 써요.' },
    { f: 'Bitte Sie schicken mir Informationen.', r: 'Bitte schicken Sie mir Informationen.', e: 'Sie에게 하는 부탁은 동사가 Sie 앞에 와요.' },
    { f: 'Bitte schicken Sie mich Informationen.', r: 'Bitte schicken Sie mir Informationen.', e: '「나에게」는 3격 mir예요.' },
    { f: 'Ich möchte besuchen Dresden.', r: 'Ich möchte Dresden besuchen.', e: 'möchte와 함께 쓰는 원형 besuchen은 문장 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '계획 말하기', items: [['Ich möchte im Mai Dresden besuchen.', '5월에 드레스덴에 가고 싶어요.'], ['Ich komme im August nach Wien.', '8월에 빈에 가요.'], ['Ich bleibe drei Tage.', '사흘 동안 있어요.']] },
    { g: '정보 부탁하기', items: [['Bitte schicken Sie mir Informationen über die Museen.', '박물관 정보를 보내 주세요.'], ['Was kann man in Dresden sehen?', '드레스덴에서 무엇을 볼 수 있나요?'], ['Haben Sie einen Stadtplan?', '시내 지도가 있나요?'], ['Gibt es im Mai Konzerte?', '5월에 음악회가 있나요?']] },
    { g: '호텔 묻기', items: [['Ich brauche auch ein Hotel.', '호텔도 필요해요.'], ['Haben Sie Adressen von günstigen Hotels?', '싼 호텔 주소가 있나요?'], ['Was kostet ein Zimmer?', '방 하나에 얼마예요?']] },
    { g: '감사와 끝인사', items: [['Vielen Dank!', '감사합니다!'], ['Vielen Dank für Ihre Hilfe.', '도와주셔서 감사합니다.'], ['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Ich möchte ___ Mai Dresden besuchen.', a: ['im'], e: '달 이름 앞에는 im을 써요.' },
    { t: 'fix', q: 'Bitte Sie schicken mir Informationen.', a: ['Bitte schicken Sie mir Informationen.'], e: 'Sie에게 하는 부탁은 동사가 먼저, Sie가 그 뒤에 와요.' },
    { t: 'mc', q: '알맞은 것은? Bitte schicken Sie ___ einen Stadtplan.', o: ['ich', 'mich', 'mir'], a: 2, e: '「나에게 보내다」는 3격 mir를 써요.' },
    { t: 'mc', q: '어순이 바른 문장은?', o: ['Ich möchte besuchen Dresden.', 'Ich möchte Dresden besuchen.', 'Ich Dresden möchte besuchen.'], a: 1, e: 'möchte가 두 번째 자리, 원형 besuchen이 맨 끝이에요.' },
    { t: 'fill', q: 'Was ___ man in Dresden sehen? (können)', a: ['kann'], e: 'man과 함께 쓰는 können은 kann이에요.' },
    { t: 'fill', q: 'Vielen Dank ___ Ihre Hilfe.', a: ['für'], e: '고마운 이유는 danken für, Dank für로 말해요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten im Mai Dresden besuchen. Schreiben Sie eine E-Mail an die Touristeninformation in Dresden.',
    punkte: ['Warum schreiben Sie?', 'Bitten Sie um Informationen über Museen.', 'Fragen Sie nach Hoteladressen.'],
    close: 'Schreiben Sie 25–45 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '5월에 드레스덴에 가고 싶어요. 드레스덴 관광 안내소에 이메일을 쓰세요.',
      punkte: ['왜 메일을 쓰나요?', '박물관 정보를 부탁하세요.', '호텔 주소를 물어보세요.'],
      close: '25–45단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '언제 드레스덴에 가는지 썼어요.', '박물관 정보를 부탁했어요.', '호텔 주소를 물었어요.', '처음부터 끝까지 Sie로 썼어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'ich möchte im Mai Dresden besuchen. Was kann man in Dresden sehen? Bitte schicken Sie mir Informationen über die Museen. Ich brauche auch ein Hotel. Haben Sie Adressen von günstigen Hotels? Vielen Dank!',
      'Mit freundlichen Grüßen\nMinho Lee'
    ],
    ko: [
      '담당자님께,',
      '5월에 드레스덴에 가고 싶어요. 드레스덴에서 무엇을 볼 수 있나요? 박물관 정보를 보내 주세요. 호텔도 필요해요. 싼 호텔 주소가 있나요? 감사합니다!',
      '안녕히 계세요.\n이민호'
    ],
    notes: [
      { de: 'ich möchte im Mai Dresden besuchen.', ko: '첫 문장이 「왜 쓰나요?」의 답이에요. möchte는 두 번째, besuchen은 맨 끝이에요.' },
      { de: 'Was kann man in Dresden sehen?', ko: 'man은 「사람들, 누구나」예요. 동사는 3인칭 단수로 써요.' },
      { de: 'Bitte schicken Sie mir Informationen über die Museen.', ko: 'Sie에게 하는 부탁이에요. über 뒤는 4격이에요.' },
      { de: 'Haben Sie Adressen von günstigen Hotels?', ko: 'von 뒤는 3격이에요. 복수 3격이라 형용사 어미가 -en이에요.' }
    ]
  }
},
{
  id: 'a1-11', level: 'A1', no: 11,
  title: 'Meine neue Wohnung', titleKo: '친구에게 새집 소개하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: '친구에게 보내는 짧은 이메일 · Goethe-Zertifikat A1 쓰기 Teil 2와 비슷한 분량',
  time: 15, words: [30, 50],
  intro: '새로 이사한 집을 친구에게 소개하는 짧은 이메일을 써요. 방이 몇 개인지, 집이 어떤지, 동네에 무엇이 있는지 es gibt와 형용사로 말하는 연습을 해요.',
  goals: ['es gibt + 4격으로 집과 동네에 있는 것을 말해요', 'groß, hell, ruhig 같은 형용사로 집을 묘사해요', '친구를 집에 초대하며 글을 마쳐요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Anna,' },
    { de: 'Neuigkeit', ko: '새 소식', ex: 'ich habe jetzt eine neue Wohnung in Köln!' },
    { de: 'Die Wohnung', ko: '집 묘사', ex: 'Sie hat zwei Zimmer. Die Küche ist klein, aber das Wohnzimmer ist groß und hell.' },
    { de: 'Die Umgebung', ko: '동네', ex: 'In der Nähe gibt es einen Park und einen Supermarkt.' },
    { de: 'Einladung', ko: '초대', ex: 'Besuch mich doch bald!' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Viele Grüße / Seoyeon' }
  ],
  tipps: [
    '집은 die Wohnung이라서 대명사 sie로 받아요. Die Wohnung ist neu. Sie hat zwei Zimmer.',
    'es gibt 뒤에는 4격이 와요. 남성 명사는 ein → einen으로 바뀌어요. Es gibt einen Park.',
    '형용사가 sein 뒤에 오면 어미가 붙지 않아요. Das Zimmer ist groß. (groß 그대로)',
    '좋은 점과 아쉬운 점을 aber로 이으면 글이 살아나요. Die Küche ist klein, aber schön.'
  ],
  fehler: [
    { f: 'Es gibt ein Park in der Nähe.', r: 'Es gibt einen Park in der Nähe.', e: 'es gibt 뒤에는 4격이 와요. der Park는 남성이라 einen이 돼요.' },
    { f: 'Die Wohnung ist groß. Er hat drei Zimmer.', r: 'Die Wohnung ist groß. Sie hat drei Zimmer.', e: 'die Wohnung은 여성 명사라서 sie로 받아요.' },
    { f: 'Das Wohnzimmer ist großes.', r: 'Das Wohnzimmer ist groß.', e: 'sein 뒤의 형용사에는 어미를 붙이지 않아요.' },
    { f: 'Die Wohnung hat zwei Zimmer und ein Bad und ein Balkon.', r: 'Die Wohnung hat zwei Zimmer, ein Bad und einen Balkon.', e: 'haben 뒤도 4격이에요. der Balkon → einen Balkon. 여럿을 늘어놓을 때는 쉼표를 쓰고 마지막에만 und를 써요.' }
  ],
  redemittel: [
    { g: '새 소식 전하기', items: [['Ich habe eine neue Wohnung!', '나 새집이 생겼어요!'], ['Ich wohne jetzt in Köln.', '나 이제 쾰른에 살아요.'], ['Ich bin letzte Woche umgezogen.', '지난주에 이사했어요.']] },
    { g: '집 묘사하기', items: [['Die Wohnung hat zwei Zimmer.', '집에는 방이 두 개 있어요.'], ['Das Wohnzimmer ist groß und hell.', '거실은 넓고 밝아요.'], ['Die Küche ist klein, aber schön.', '부엌은 작지만 예뻐요.'], ['Es gibt auch einen Balkon.', '발코니도 있어요.']] },
    { g: '동네 말하기', items: [['In der Nähe gibt es einen Park.', '근처에 공원이 있어요.'], ['Der Supermarkt ist nur fünf Minuten weg.', '슈퍼마켓은 5분 거리밖에 안 돼요.'], ['Die Straße ist sehr ruhig.', '길이 아주 조용해요.']] },
    { g: '초대하기', items: [['Besuch mich doch bald!', '곧 놀러 와요!'], ['Hast du am Samstag Zeit?', '토요일에 시간 있어요?'], ['Ich koche für dich.', '내가 요리해 줄게요.']] },
    { g: '끝인사', items: [['Viele Grüße', '안녕 (친구에게 쓰는 끝인사)'], ['Bis bald!', '곧 봐요!']] }
  ],
  uebung: [
    { t: 'mc', q: 'In der Nähe gibt es ___ Supermarkt.', o: ['ein', 'einen', 'eine'], a: 1, e: 'der Supermarkt는 남성 명사이고 es gibt 뒤는 4격이라 einen이에요.' },
    { t: 'mc', q: 'Die Wohnung ist neu. ___ hat drei Zimmer.', o: ['Er', 'Es', 'Sie'], a: 2, e: 'die Wohnung은 여성 명사라 sie로 받아요.' },
    { t: 'fill', q: 'Das Wohnzimmer ist groß, ___ die Küche ist klein.', a: ['aber'], e: '서로 반대되는 내용을 aber로 이어요.' },
    { t: 'fix', q: 'Das Bad ist kleines.', a: ['Das Bad ist klein.'], e: 'sein 뒤의 형용사는 어미 없이 써요.' },
    { t: 'fill', q: 'Es gibt auch ___ Balkon. (der Balkon)', a: ['einen'], e: 'es gibt + 4격, 남성 명사라 einen이에요.' },
    { t: 'mc', q: '친구를 집에 초대하는 문장은?', o: ['Besuch mich doch bald!', 'Ich bin umgezogen.', 'Die Straße ist ruhig.'], a: 0, e: 'besuchen의 du 명령형 Besuch에 doch를 붙이면 친근한 권유가 돼요.' }
  ],
  aufgabe: {
    lead: 'Sie haben eine neue Wohnung. Schreiben Sie Ihrer Freundin Anna eine E-Mail.',
    punkte: ['Wie ist die Wohnung? (Zimmer, Küche …)', 'Was gibt es in der Nähe?', 'Laden Sie Anna ein.'],
    close: 'Schreiben Sie 30–50 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '새집으로 이사했어요. 친구 안나에게 이메일을 쓰세요.',
      punkte: ['집은 어떤가요? (방, 부엌 …)', '근처에 무엇이 있나요?', '안나를 초대하세요.'],
      close: '30–50단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Liebe Anna,로 시작하고 다음 줄은 소문자로 썼어요.', '새집이 생겼다는 소식을 전했어요.', '방이나 부엌이 어떤지 형용사로 썼어요.', 'es gibt로 근처에 있는 것을 썼어요.', '남성 명사 앞에 einen을 썼어요.', '안나를 초대하고 끝인사와 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Liebe Anna,',
      'ich habe jetzt eine neue Wohnung in Köln! Sie hat zwei Zimmer und einen Balkon. Das Wohnzimmer ist groß und hell, aber die Küche ist klein. In der Nähe gibt es einen Park und einen Supermarkt. Hast du am Samstag Zeit? Besuch mich doch!',
      'Viele Grüße\nSeoyeon'
    ],
    ko: [
      '안나에게,',
      '나 이제 쾰른에 새집이 생겼어요! 방이 두 개고 발코니도 있어요. 거실은 넓고 밝은데 부엌은 작아요. 근처에 공원이랑 슈퍼마켓이 있어요. 토요일에 시간 있어요? 놀러 와요!',
      '안녕,\n서연'
    ],
    notes: [
      { de: 'Sie hat zwei Zimmer und einen Balkon.', ko: 'die Wohnung을 Sie로 받았어요. haben 뒤라 der Balkon이 einen Balkon이 됐어요.' },
      { de: 'groß und hell, aber die Küche ist klein', ko: '좋은 점과 아쉬운 점을 aber로 이었어요. sein 뒤라 형용사에 어미가 없어요.' },
      { de: 'In der Nähe gibt es einen Park …', ko: 'In der Nähe가 첫 자리라 동사 gibt가 두 번째, es가 그 뒤에 와요.' },
      { de: 'Besuch mich doch!', ko: 'du 명령형은 동사 줄기만 써요. doch가 「꼭 와」 하는 친근한 느낌을 더해요.' }
    ]
  }
},
{
  id: 'a1-12', level: 'A1', no: 12,
  title: 'Kannst du meine Katze füttern?', titleKo: '친구에게 고양이 밥 부탁하기',
  type: 'Kurznachricht', typeKo: '짧은 메시지',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '여행을 가는 동안 친구에게 고양이 밥을 부탁하는 메시지를 써요. können으로 부탁하고, 명령형으로 할 일을 알려 주고, 날짜와 시간을 정확하게 쓰는 연습을 해요.',
  goals: ['Kannst du …?로 친구에게 부탁해요', 'du 명령형으로 할 일을 짧게 알려 줘요', 'von … bis …로 기간을 말해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Tim,' },
    { de: 'Situation', ko: '사정', ex: 'ich fahre von Freitag bis Montag nach Hamburg.' },
    { de: 'Bitte', ko: '부탁', ex: 'Kannst du meine Katze füttern?' },
    { de: 'Was ist zu tun?', ko: '할 일', ex: 'Gib ihr bitte morgens und abends Futter.' },
    { de: 'Schlüssel und Dank', ko: '열쇠와 고마움', ex: 'Der Schlüssel ist bei Frau Weber. Vielen Dank!' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Liebe Grüße / Hana' }
  ],
  tipps: [
    '부탁은 질문으로 써요. 동사 kannst가 맨 앞에 오고, 원형 füttern은 맨 끝에 와요.',
    'du 명령형은 동사 줄기에 주어 없이 써요. du gibst → Gib! / du machst → Mach!',
    '명령형에 bitte를 넣으면 부드러워져요. Gib ihr bitte Wasser.',
    '기간은 von Freitag bis Montag, 시간은 um 8 Uhr처럼 써요. 요일 앞에는 am을 써요. am Freitag'
  ],
  fehler: [
    { f: 'Kannst du meine Katze füttern am Wochenende?', r: 'Kannst du am Wochenende meine Katze füttern?', e: '화법조동사와 함께 쓰는 원형 füttern은 문장 맨 끝에 와요.' },
    { f: 'Du gib ihr bitte Wasser.', r: 'Gib ihr bitte Wasser.', e: 'du 명령형에는 주어 du를 쓰지 않아요.' },
    { f: 'Ich fahre von Freitag zu Montag weg.', r: 'Ich fahre von Freitag bis Montag weg.', e: '「~부터 ~까지」는 von … bis …예요.' },
    { f: 'Gibst ihr bitte Futter.', r: 'Gib ihr bitte Futter.', e: 'geben의 du 명령형은 gibst가 아니라 Gib예요. 어미 -st를 떼요.' }
  ],
  redemittel: [
    { g: '사정 말하기', items: [['Ich fahre von Freitag bis Montag nach Hamburg.', '금요일부터 월요일까지 함부르크에 가요.'], ['Ich bin am Wochenende nicht zu Hause.', '주말에 집에 없어요.'], ['Ich besuche meine Eltern.', '부모님 댁에 가요.']] },
    { g: '부탁하기', items: [['Kannst du meine Katze füttern?', '우리 고양이 밥 좀 줄 수 있어요?'], ['Kannst du mir helfen?', '나 좀 도와줄 수 있어요?'], ['Hast du am Samstag Zeit?', '토요일에 시간 있어요?']] },
    { g: '할 일 알려 주기', items: [['Gib ihr bitte morgens und abends Futter.', '아침저녁으로 밥을 주세요.'], ['Gib ihr bitte auch frisches Wasser.', '신선한 물도 주세요.'], ['Mach bitte das Fenster zu.', '창문을 닫아 주세요.']] },
    { g: '열쇠와 고마움', items: [['Der Schlüssel ist bei Frau Weber.', '열쇠는 베버 씨네 있어요.'], ['Ich bringe dir den Schlüssel am Donnerstag.', '목요일에 열쇠를 갖다줄게요.'], ['Vielen Dank! Du bist super!', '정말 고마워요! 최고예요!']] },
    { g: '끝인사', items: [['Liebe Grüße', '안녕 (친구에게)'], ['Bis bald!', '곧 봐요!']] }
  ],
  uebung: [
    { t: 'fix', q: 'Kannst du füttern meine Katze?', a: ['Kannst du meine Katze füttern?'], e: '원형 füttern은 문장 맨 끝에 와요.' },
    { t: 'mc', q: 'geben의 du 명령형은?', o: ['Gibst!', 'Gib!', 'Geb!'], a: 1, e: 'du gibst에서 -st를 떼면 Gib예요.' },
    { t: 'fill', q: 'Ich fahre von Freitag ___ Montag nach Hamburg.', a: ['bis'], e: 'von … bis … = ~부터 ~까지예요.' },
    { t: 'fill', q: 'Der Schlüssel ist ___ Frau Weber.', a: ['bei'], e: '「누구에게 있다」는 bei + 사람이에요.' },
    { t: 'mc', q: 'machen의 du 명령형으로 알맞은 문장은?', o: ['Machst bitte das Fenster zu.', 'Du mach bitte das Fenster zu.', 'Mach bitte das Fenster zu.'], a: 2, e: '주어 없이 동사 줄기 Mach로 시작해요.' },
    { t: 'mc', q: '친구에게 부탁할 때 가장 알맞은 문장은?', o: ['Können Sie meine Katze füttern?', 'Kannst du meine Katze füttern?', 'Du musst meine Katze füttern.'], a: 1, e: '친구에게는 du를 쓰고, 부탁은 질문으로 해요. müssen은 명령처럼 들려요.' }
  ],
  aufgabe: {
    lead: 'Sie fahren am Wochenende weg. Ihr Freund Tim soll Ihre Katze füttern. Schreiben Sie Tim eine Nachricht.',
    punkte: ['Wann sind Sie weg?', 'Was soll Tim machen?', 'Wo ist der Schlüssel?'],
    close: 'Schreiben Sie 25–45 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '주말에 여행을 가요. 친구 팀이 고양이 밥을 주면 좋겠어요. 팀에게 메시지를 쓰세요.',
      punkte: ['언제 집에 없나요?', '팀이 무엇을 하면 되나요?', '열쇠는 어디에 있나요?'],
      close: '25–45단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Hallo Tim, 또는 Lieber Tim,으로 시작했어요.', '언제부터 언제까지 집에 없는지 썼어요.', 'Kannst du …?로 부탁했어요.', '할 일을 명령형으로 썼어요.', '열쇠가 어디 있는지 썼어요.', '고맙다고 하고 끝인사와 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Hallo Tim,',
      'ich fahre von Freitag bis Montag nach Hamburg. Kannst du meine Katze füttern? Gib ihr bitte morgens und abends Futter und frisches Wasser. Der Schlüssel ist bei Frau Weber im Erdgeschoss. Vielen Dank!',
      'Liebe Grüße\nHana'
    ],
    ko: [
      '팀, 안녕,',
      '나 금요일부터 월요일까지 함부르크에 가요. 우리 고양이 밥 좀 줄 수 있어요? 아침저녁으로 밥이랑 신선한 물을 주세요. 열쇠는 1층 베버 씨네 있어요. 정말 고마워요!',
      '안녕,\n하나'
    ],
    notes: [
      { de: 'von Freitag bis Montag', ko: '기간을 정확하게 써서 첫 번째 점에 답했어요.' },
      { de: 'Kannst du meine Katze füttern?', ko: 'kannst가 맨 앞, 원형 füttern이 맨 끝에 왔어요.' },
      { de: 'Gib ihr bitte …', ko: 'geben의 du 명령형 Gib에 bitte를 넣어 부드럽게 했어요. ihr는 「고양이에게」(3격)예요.' },
      { de: 'bei Frau Weber im Erdgeschoss', ko: 'bei + 사람으로 열쇠가 있는 곳을 알렸어요. im Erdgeschoss = 1층(지상층)이에요.' }
    ]
  }
},
{
  id: 'a1-13', level: 'A1', no: 13,
  title: 'Tandempartner gesucht', titleKo: '게시판에 언어 교환 광고 쓰기',
  type: 'Kleinanzeige', typeKo: '게시판 광고',
  exam: '어학원·대학 게시판에 붙이는 짧은 광고 · Goethe-Zertifikat A1 쓰기 Teil 2와 비슷한 분량',
  time: 15, words: [30, 50],
  intro: '독일어를 함께 연습할 언어 교환(Tandem) 짝을 찾는 게시판 광고를 써요. 나를 짧게 소개하고, 무엇을 원하는지, 언제 만날 수 있는지, 어떻게 연락하면 되는지를 빠짐없이 쓰는 연습을 해요.',
  goals: ['광고 제목과 짧은 자기소개를 써요', 'Ich suche …, Ich spreche …로 원하는 것을 말해요', '연락 방법을 분명하게 적어요'],
  aufbau: [
    { de: 'Überschrift', ko: '제목', ex: 'Tandempartner gesucht! Koreanisch – Deutsch' },
    { de: 'Wer bin ich?', ko: '나 소개', ex: 'Ich heiße Minho, bin 24 Jahre alt und komme aus Seoul.' },
    { de: 'Was suche ich?', ko: '찾는 것', ex: 'Ich suche einen Tandempartner. Ich spreche Koreanisch und lerne Deutsch.' },
    { de: 'Wann?', ko: '만날 수 있는 때', ex: 'Ich habe am Dienstag und am Donnerstag Zeit.' },
    { de: 'Kontakt', ko: '연락처', ex: 'Schreib mir: minho.k@mail.de' }
  ],
  tipps: [
    '광고는 짧은 문장을 여러 개 쓰는 글이에요. 한 문장에 한 가지 정보만 담으세요.',
    '게시판 광고는 보통 du로 써요. 끝에 Schreib mir! 또는 Ruf mich an!으로 연락을 부탁해요.',
    'Tandempartner는 남성 명사라 4격에서 einen Tandempartner예요. 여성만 찾으면 eine Tandempartnerin이에요.',
    '언어 이름과 나라 이름을 헷갈리지 마세요. Korea(나라) – Koreanisch(언어), Deutschland – Deutsch'
  ],
  fehler: [
    { f: 'Ich suche ein Tandempartner.', r: 'Ich suche einen Tandempartner.', e: 'suchen 뒤는 4격이에요. 남성 명사라 einen이에요.' },
    { f: 'Ich spreche Korea.', r: 'Ich spreche Koreanisch.', e: 'Korea는 나라 이름이에요. 언어는 Koreanisch예요.' },
    { f: 'Ich habe Zeit am Dienstag und Donnerstag.', r: 'Ich habe am Dienstag und am Donnerstag Zeit.', e: '시간 표현은 보통 Zeit 앞에 와요. 요일마다 am을 붙이면 더 분명해요.' },
    { f: 'Ich bin 24 Jahre.', r: 'Ich bin 24 Jahre alt.', e: '나이를 말할 때는 끝에 alt를 붙여요.' }
  ],
  redemittel: [
    { g: '제목', items: [['Tandempartner gesucht!', '언어 교환 짝 구해요!'], ['Wer möchte mit mir Deutsch sprechen?', '저랑 독일어로 이야기할 분 있나요?']] },
    { g: '나 소개', items: [['Ich heiße Minho und bin 24 Jahre alt.', '저는 민호고 스물네 살이에요.'], ['Ich komme aus Seoul.', '서울에서 왔어요.'], ['Ich studiere hier Informatik.', '여기서 정보학을 공부해요.']] },
    { g: '찾는 것', items: [['Ich suche einen Tandempartner.', '언어 교환 짝을 찾아요.'], ['Ich spreche Koreanisch und Englisch.', '한국어와 영어를 해요.'], ['Ich lerne seit drei Monaten Deutsch.', '석 달 전부터 독일어를 배워요.'], ['Möchtest du Koreanisch lernen?', '한국어를 배우고 싶나요?']] },
    { g: '시간', items: [['Ich habe am Dienstag Zeit.', '화요일에 시간이 있어요.'], ['Wir können im Café sprechen.', '카페에서 이야기할 수 있어요.']] },
    { g: '연락', items: [['Schreib mir eine E-Mail: …', '이메일 보내 주세요: …'], ['Ruf mich an: …', '전화 주세요: …'], ['Ich freue mich auf deine Nachricht!', '연락 기다릴게요!']] }
  ],
  uebung: [
    { t: 'mc', q: 'Ich suche ___ Tandempartner.', o: ['ein', 'einen', 'einem'], a: 1, e: 'suchen + 4격, 남성 명사라 einen이에요.' },
    { t: 'mc', q: '「한국어를 해요」로 맞는 것은?', o: ['Ich spreche Korea.', 'Ich spreche Koreanisch.', 'Ich spreche Koreaner.'], a: 1, e: '언어는 Koreanisch예요. Koreaner는 한국 사람이에요.' },
    { t: 'fill', q: 'Ich bin 24 Jahre ___.', a: ['alt'], e: '나이는 … Jahre alt로 말해요.' },
    { t: 'fill', q: 'Ich lerne ___ drei Monaten Deutsch.', a: ['seit'], e: '지금까지 이어지는 기간은 seit + 3격이에요.' },
    { t: 'fix', q: 'Ich habe Zeit am Dienstag.', a: ['Ich habe am Dienstag Zeit.'], e: '시간 표현 am Dienstag는 Zeit 앞에 두는 것이 자연스러워요.' },
    { t: 'mc', q: '광고 끝에 연락을 부탁하는 문장은?', o: ['Schreib mir!', 'Ich heiße Minho.', 'Ich komme aus Seoul.'], a: 0, e: 'schreiben의 du 명령형이에요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten mehr Deutsch sprechen. Schreiben Sie eine Anzeige für das schwarze Brett in Ihrer Sprachschule.',
    punkte: ['Wer sind Sie?', 'Was suchen Sie und was können Sie anbieten?', 'Wann haben Sie Zeit, und wie kann man Sie erreichen?'],
    close: 'Schreiben Sie 30–50 Wörter. Schreiben Sie auch eine Überschrift.',
    ko: {
      lead: '독일어로 더 많이 이야기하고 싶어요. 어학원 게시판에 붙일 광고를 쓰세요.',
      punkte: ['나는 누구인가요?', '무엇을 찾고, 나는 무엇을 해 줄 수 있나요?', '언제 시간이 있고, 어떻게 연락하면 되나요?'],
      close: '30–50단어로 쓰세요. 제목도 쓰세요.'
    }
  },
  check: ['광고 제목을 썼어요.', '이름, 나이, 출신을 썼어요.', 'einen Tandempartner(eine Tandempartnerin)를 찾는다고 썼어요.', '내가 할 수 있는 언어를 썼어요.', '만날 수 있는 요일을 썼어요.', '연락처를 쓰고 Schreib mir!로 끝냈어요.'],
  muster: {
    de: [
      'Tandempartner gesucht! Koreanisch – Deutsch',
      'Hallo! Ich heiße Minho, bin 24 Jahre alt und komme aus Seoul. Ich lerne seit drei Monaten Deutsch. Ich suche einen Tandempartner. Möchtest du Koreanisch lernen? Ich habe am Dienstag und am Donnerstag Zeit. Wir können im Café sprechen.',
      'Schreib mir: minho.k@mail.de'
    ],
    ko: [
      '언어 교환 짝 구해요! 한국어 – 독일어',
      '안녕하세요! 저는 민호고 스물네 살이고 서울에서 왔어요. 석 달 전부터 독일어를 배우고 있어요. 언어 교환 짝을 찾아요. 한국어를 배우고 싶나요? 화요일과 목요일에 시간이 있어요. 카페에서 이야기할 수 있어요.',
      '연락 주세요: minho.k@mail.de'
    ],
    notes: [
      { de: 'Tandempartner gesucht!', ko: '광고 제목에서는 「gesucht(찾음)」를 뒤에 붙이는 짧은 형태를 많이 써요.' },
      { de: 'Ich lerne seit drei Monaten Deutsch.', ko: '아직 배우는 중이니 현재형 + seit를 썼어요. 한국어 「~해 왔어요」와 달리 현재형이에요.' },
      { de: 'Möchtest du Koreanisch lernen?', ko: '내가 줄 수 있는 것을 질문으로 제안했어요. 언어 교환은 서로 가르쳐 주는 것이에요.' },
      { de: 'Schreib mir: …', ko: 'schreiben의 du 명령형이에요. 게시판 광고는 du로 써도 괜찮아요.' }
    ]
  }
},
{
  id: 'a1-14', level: 'A1', no: 14,
  title: 'Ein Zettel für die Mitbewohnerin', titleKo: '룸메이트에게 장보기 메모 남기기',
  type: 'Notiz', typeKo: '메모',
  exam: '함께 사는 사람에게 남기는 메모 · Goethe-Zertifikat A1 쓰기 Teil 2와 비슷한 분량',
  time: 10, words: [25, 45],
  intro: '저녁에 함께 요리하려고 룸메이트에게 장 볼 것을 부탁하는 메모를 써요. 무엇을 얼마나 사야 하는지 4격과 양을 나타내는 말(ein Kilo, eine Flasche)로 정확하게 쓰는 연습을 해요.',
  goals: ['ein Kilo, eine Packung, eine Flasche로 양을 말해요', '4격 einen, eine, ein과 kein을 바르게 써요', 'Kannst du …?와 bitte로 부탁해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Julia,' },
    { de: 'Plan', ko: '계획', ex: 'heute Abend koche ich Bibimbap für uns.' },
    { de: 'Bitte', ko: '부탁', ex: 'Kannst du bitte einkaufen?' },
    { de: 'Einkaufsliste', ko: '살 것', ex: 'Wir brauchen ein Kilo Reis, zwei Karotten und sechs Eier.' },
    { de: 'Geld und Zeit', ko: '돈과 시간', ex: 'Das Geld liegt auf dem Tisch. Ich bin um 19 Uhr zu Hause.' },
    { de: 'Gruß', ko: '끝인사', ex: 'Danke! / Jiwoo' }
  ],
  tipps: [
    'brauchen 뒤는 4격이에요. 남성 명사만 ein → einen으로 바뀌어요. einen Apfel, eine Gurke, ein Ei',
    '양을 말할 때는 양 단위 바로 뒤에 물건 이름을 써요. 사이에 von을 넣지 않아요. ein Kilo Reis',
    '「없다」는 kein으로 말해요. Wir haben keinen Reis mehr. (남성 4격 keinen)',
    '메모는 짧게 써요. 살 것은 한 문장에 쉼표로 늘어놓고 마지막에만 und를 써요.'
  ],
  fehler: [
    { f: 'Wir brauchen ein Kilo von Reis.', r: 'Wir brauchen ein Kilo Reis.', e: '양 단위 뒤에 바로 물건 이름을 써요. von을 넣지 않아요.' },
    { f: 'Wir haben nicht Milch.', r: 'Wir haben keine Milch.', e: '명사를 부정할 때는 nicht가 아니라 kein을 써요.' },
    { f: 'Kannst du ein Brokkoli kaufen?', r: 'Kannst du einen Brokkoli kaufen?', e: 'der Brokkoli는 남성 명사라 4격은 einen이에요.' },
    { f: 'Heute Abend ich koche Bibimbap.', r: 'Heute Abend koche ich Bibimbap.', e: 'Heute Abend가 첫 자리면 동사 koche가 두 번째, 주어 ich가 그 뒤에 와요.' }
  ],
  redemittel: [
    { g: '계획 말하기', items: [['Heute Abend koche ich für uns.', '오늘 저녁에 내가 우리 둘 먹을 걸 요리해요.'], ['Ich möchte Bibimbap machen.', '비빔밥을 만들고 싶어요.']] },
    { g: '부탁하기', items: [['Kannst du bitte einkaufen?', '장 좀 봐 줄 수 있어요?'], ['Bring bitte auch Brot mit.', '빵도 사 와 주세요.']] },
    { g: '양 말하기', items: [['ein Kilo Reis', '쌀 1킬로'], ['eine Flasche Öl', '기름 한 병'], ['eine Packung Tofu', '두부 한 팩'], ['sechs Eier', '달걀 여섯 개'], ['200 Gramm Spinat', '시금치 200그램']] },
    { g: '있는 것 / 없는 것', items: [['Wir haben noch Zwiebeln.', '양파는 아직 있어요.'], ['Wir haben keinen Reis mehr.', '쌀이 다 떨어졌어요.'], ['Wir brauchen keine Milch.', '우유는 필요 없어요.']] },
    { g: '돈과 시간', items: [['Das Geld liegt auf dem Tisch.', '돈은 식탁 위에 있어요.'], ['Ich bin um 19 Uhr zu Hause.', '7시에 집에 와요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Wir brauchen ein Kilo von Reis.', a: ['Wir brauchen ein Kilo Reis.'], e: '양 단위 뒤에는 von 없이 바로 물건 이름을 써요.' },
    { t: 'mc', q: 'Wir haben ___ Reis mehr. (der Reis)', o: ['kein', 'keinen', 'keine'], a: 1, e: '남성 명사 4격이라 keinen이에요.' },
    { t: 'mc', q: '「기름 한 병」은?', o: ['eine Flasche Öl', 'ein Flasche Öl', 'eine Flasche von Öl'], a: 0, e: 'die Flasche는 여성 명사라 eine Flasche예요.' },
    { t: 'fill', q: 'Kannst du ___ Gurke kaufen? (die Gurke)', a: ['eine'], e: '여성 명사는 4격에서도 eine예요.' },
    { t: 'fix', q: 'Heute Abend ich koche Bibimbap.', a: ['Heute Abend koche ich Bibimbap.'], e: '동사는 언제나 두 번째 자리예요.' },
    { t: 'fill', q: 'Wir haben ___ Milch. Bitte kauf Milch! (없다)', a: ['keine'], e: 'die Milch는 여성 명사라 keine예요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten heute Abend mit Ihrer Mitbewohnerin Julia kochen, aber Sie haben keine Zeit zum Einkaufen. Schreiben Sie Julia einen Zettel.',
    punkte: ['Was kochen Sie heute Abend?', 'Was soll Julia kaufen? (Menge!)', 'Wo ist das Geld, und wann sind Sie zu Hause?'],
    close: 'Schreiben Sie 25–45 Wörter.',
    ko: {
      lead: '오늘 저녁에 룸메이트 율리아와 요리하고 싶은데 장 볼 시간이 없어요. 율리아에게 메모를 쓰세요.',
      punkte: ['오늘 저녁에 무엇을 요리하나요?', '율리아가 무엇을 사면 되나요? (양도 쓰세요!)', '돈은 어디 있고, 언제 집에 오나요?'],
      close: '25–45단어로 쓰세요.'
    }
  },
  check: ['Hallo Julia,로 시작했어요.', '무엇을 요리할지 썼어요.', '살 것을 양과 함께 썼어요(ein Kilo, eine Flasche …).', '남성 명사 앞에 einen 또는 keinen을 썼어요.', '돈이 있는 곳과 집에 오는 시간을 썼어요.', '고맙다고 하고 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Hallo Julia,',
      'heute Abend koche ich Bibimbap! Kannst du bitte einkaufen? Wir haben keinen Reis mehr. Wir brauchen ein Kilo Reis, eine Packung Tofu, zwei Karotten und sechs Eier. Das Geld liegt auf dem Tisch. Ich bin um 19 Uhr zu Hause.',
      'Danke!\nJiwoo'
    ],
    ko: [
      '율리아, 안녕,',
      '오늘 저녁에 내가 비빔밥을 만들어요! 장 좀 봐 줄 수 있어요? 쌀이 다 떨어졌어요. 쌀 1킬로, 두부 한 팩, 당근 두 개, 달걀 여섯 개가 필요해요. 돈은 식탁 위에 있어요. 나는 7시에 집에 와요.',
      '고마워요!\n지우'
    ],
    notes: [
      { de: 'heute Abend koche ich …', ko: '부르는 말 뒤 쉼표 다음이라 소문자로 시작했어요. 동사 koche가 두 번째 자리예요.' },
      { de: 'Wir haben keinen Reis mehr.', ko: 'kein … mehr = 「더는 없다, 다 떨어졌다」. der Reis라 keinen이에요.' },
      { de: 'ein Kilo Reis, eine Packung Tofu, zwei Karotten und sechs Eier', ko: '양 + 물건 이름을 쉼표로 늘어놓고 마지막에만 und를 썼어요.' },
      { de: 'Das Geld liegt auf dem Tisch.', ko: '물건이 놓여 있을 때는 liegen을 써요. auf dem Tisch = 식탁 위에(3격).' }
    ]
  }
},
{
  id: 'a1-15', level: 'A1', no: 15,
  title: 'Das ist meine Familie', titleKo: '펜팔에게 가족 소개하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: '펜팔에게 보내는 첫 이메일 · Goethe-Zertifikat A1 쓰기 Teil 2보다 조금 긴 분량',
  time: 15, words: [35, 55],
  intro: '새로 사귄 독일 펜팔에게 가족을 소개하는 이메일을 써요. mein, meine, meinen 같은 소유관사와 가족 이름, 직업, 나이를 말하는 표현을 익혀요.',
  goals: ['mein / meine를 명사의 성에 맞게 써요', '가족의 이름, 나이, 직업을 말해요', '상대에게 질문을 하며 글을 마쳐요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Clara,' },
    { de: 'Dank', ko: '답장 인사', ex: 'danke für deine E-Mail!' },
    { de: 'Familie', ko: '가족 소개', ex: 'Meine Familie ist nicht groß. Mein Vater heißt …, meine Mutter …' },
    { de: 'Geschwister', ko: '형제자매', ex: 'Ich habe einen Bruder. Er ist 17 und geht noch zur Schule.' },
    { de: 'Frage', ko: '상대에게 질문', ex: 'Und du? Hast du Geschwister?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Viele Grüße / Yuna' }
  ],
  tipps: [
    '남성·중성 명사 앞에서는 mein, 여성·복수 앞에서는 meine예요. mein Vater, meine Mutter, meine Eltern',
    'haben 뒤는 4격이라 남성 명사 앞의 ein/mein이 einen/meinen으로 바뀌어요. Ich habe einen Bruder.',
    '직업 앞에는 관사를 쓰지 않아요. Sie ist Lehrerin. (eine Lehrerin ✕)',
    '마지막에 Und du?로 질문을 하면 답장을 받기 쉬워요.'
  ],
  fehler: [
    { f: 'Meine Vater ist 52 Jahre alt.', r: 'Mein Vater ist 52 Jahre alt.', e: 'der Vater는 남성 명사라 mein이에요.' },
    { f: 'Meine Mutter ist eine Lehrerin.', r: 'Meine Mutter ist Lehrerin.', e: '직업을 말할 때는 관사를 쓰지 않아요.' },
    { f: 'Ich habe ein Bruder.', r: 'Ich habe einen Bruder.', e: 'haben 뒤는 4격이에요. 남성 명사라 einen이에요.' },
    { f: 'Meine Schwester arbeitet als Krankenschwester in Busan und sie ist 26 Jahre.', r: 'Meine Schwester ist 26 Jahre alt und arbeitet als Krankenschwester in Busan.', e: '나이 뒤에는 alt를 붙여요. 주어가 같으면 und 뒤에 sie를 다시 쓰지 않아도 돼요.' }
  ],
  redemittel: [
    { g: '가족 소개하기', items: [['Meine Familie ist nicht groß.', '우리 가족은 크지 않아요.'], ['Wir sind vier Personen.', '우리는 네 식구예요.'], ['Meine Eltern wohnen in Daegu.', '부모님은 대구에 사세요.']] },
    { g: '이름과 나이', items: [['Mein Vater heißt Junho.', '아버지 이름은 준호예요.'], ['Meine Mutter ist 50 Jahre alt.', '어머니는 쉰 살이에요.']] },
    { g: '직업', items: [['Er ist Ingenieur.', '아버지는 엔지니어예요.'], ['Sie ist Lehrerin.', '어머니는 선생님이에요.'], ['Sie arbeitet als Krankenschwester.', '간호사로 일해요.'], ['Er geht noch zur Schule.', '아직 학교에 다녀요.']] },
    { g: '형제자매', items: [['Ich habe einen Bruder und eine Schwester.', '남자 형제 하나와 여자 형제 하나가 있어요.'], ['Ich habe keine Geschwister.', '형제자매가 없어요.']] },
    { g: '질문하기', items: [['Und du? Hast du Geschwister?', '너는요? 형제자매 있어요?'], ['Was machen deine Eltern?', '부모님은 무슨 일 하세요?'], ['Schreib mir bald!', '곧 답장 줘요!']] }
  ],
  uebung: [
    { t: 'mc', q: '___ Mutter heißt Mina.', o: ['Mein', 'Meine', 'Meinen'], a: 1, e: 'die Mutter는 여성 명사라 meine예요.' },
    { t: 'mc', q: 'Ich habe ___ Bruder.', o: ['ein', 'eine', 'einen'], a: 2, e: 'haben + 4격, der Bruder는 남성이라 einen이에요.' },
    { t: 'fix', q: 'Mein Vater ist ein Ingenieur.', a: ['Mein Vater ist Ingenieur.'], e: '직업 앞에는 관사를 쓰지 않아요.' },
    { t: 'fill', q: '___ Eltern wohnen in Daegu.', a: ['Meine'], e: '복수 명사 앞에서는 meine예요.' },
    { t: 'fill', q: 'Sie arbeitet ___ Krankenschwester.', a: ['als'], e: 'arbeiten als + 직업 = ~로 일하다예요.' },
    { t: 'mc', q: '「형제자매가 없어요」는?', o: ['Ich habe nicht Geschwister.', 'Ich habe keine Geschwister.', 'Ich habe kein Geschwister.'], a: 1, e: 'Geschwister는 복수라 keine예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben eine neue Brieffreundin, Clara, aus Deutschland. Sie möchte etwas über Ihre Familie wissen. Antworten Sie Clara.',
    punkte: ['Wer gehört zu Ihrer Familie?', 'Was machen Ihre Eltern oder Geschwister? (Beruf, Alter …)', 'Stellen Sie Clara eine Frage.'],
    close: 'Schreiben Sie 35–55 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '독일에 사는 클라라와 새로 펜팔을 시작했어요. 클라라가 내 가족에 대해 알고 싶어 해요. 클라라에게 답장을 쓰세요.',
      punkte: ['가족은 누구누구인가요?', '부모님이나 형제자매는 무엇을 하나요? (직업, 나이 …)', '클라라에게 질문을 하나 하세요.'],
      close: '35–55단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Liebe Clara,로 시작하고 다음 줄은 소문자로 썼어요.', '가족이 누구누구인지 썼어요.', 'mein / meine를 바르게 썼어요.', '직업 앞에 관사를 쓰지 않았어요.', '나이 뒤에 alt를 붙였어요.', '클라라에게 질문하고 끝인사와 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Liebe Clara,',
      'danke für deine E-Mail! Meine Familie ist nicht groß. Wir sind vier Personen. Mein Vater heißt Junho und ist Ingenieur. Meine Mutter ist Lehrerin. Ich habe einen Bruder. Er ist 17 Jahre alt und geht noch zur Schule. Meine Eltern wohnen in Daegu. Und du? Hast du Geschwister?',
      'Viele Grüße\nYuna'
    ],
    ko: [
      '클라라에게,',
      '이메일 고마워요! 우리 가족은 크지 않아요. 네 식구예요. 아버지 이름은 준호고 엔지니어예요. 어머니는 선생님이에요. 나는 남동생이 하나 있어요. 동생은 열일곱 살이고 아직 학교에 다녀요. 부모님은 대구에 사세요. 너는요? 형제자매 있어요?',
      '안녕,\n유나'
    ],
    notes: [
      { de: 'Mein Vater … Meine Mutter …', ko: 'der Vater → mein, die Mutter → meine. 명사의 성에 따라 소유관사가 달라요.' },
      { de: 'ist Ingenieur / ist Lehrerin', ko: '직업 앞에 관사가 없어요. 여자는 -in을 붙여요(Lehrer → Lehrerin).' },
      { de: 'Ich habe einen Bruder.', ko: 'haben 뒤라 4격 einen이에요. 독일어는 형·동생을 따로 나누지 않고 Bruder라고 해요.' },
      { de: 'Und du? Hast du Geschwister?', ko: '마지막 점(질문하기)에 답했어요. Geschwister는 형제자매를 모두 아우르는 말이에요.' }
    ]
  }
},
{
  id: 'a1-16', level: 'A1', no: 16,
  title: 'Gute Besserung!', titleKo: '아픈 친구에게 메시지 쓰기',
  type: 'Kurznachricht', typeKo: '짧은 메시지',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '아파서 수업에 못 온 친구에게 안부를 묻고 도와주겠다고 말하는 메시지를 써요. 몸 상태를 묻는 Wie geht es dir?와 도움을 제안하는 Ich kann …을 익혀요.',
  goals: ['Wie geht es dir?로 안부를 물어요', 'Ich kann …으로 도움을 제안해요', 'Gute Besserung!으로 빨리 낫기를 빌어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber Tim,' },
    { de: 'Anlass', ko: '연락한 이유', ex: 'du bist krank. Das tut mir leid.' },
    { de: 'Frage', ko: '안부 묻기', ex: 'Wie geht es dir heute?' },
    { de: 'Hilfe', ko: '도움 제안', ex: 'Ich kann für dich einkaufen.' },
    { de: 'Wunsch', ko: '바라는 말', ex: 'Gute Besserung!' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Liebe Grüße / Sora' }
  ],
  tipps: [
    '안부를 물을 때는 「누구에게」를 뜻하는 3격 dir를 써요. Wie geht es dir?',
    '도움은 Ich kann … + 동사 원형으로 제안해요. 원형은 문장 맨 끝에 와요.',
    '「너를 위해」는 für dich예요. für 뒤에는 4격이 와요.',
    'Gute Besserung!은 아픈 사람에게만 쓰는 말이에요. 통째로 외워 두세요.'
  ],
  fehler: [
    { f: 'Wie geht es du?', r: 'Wie geht es dir?', e: '이 표현에서는 3격 dir를 써요.' },
    { f: 'Ich kann einkaufen für dich.', r: 'Ich kann für dich einkaufen.', e: '원형 einkaufen은 문장 맨 끝에 와요.' },
    { f: 'Gut Besserung!', r: 'Gute Besserung!', e: 'die Besserung은 여성 명사라 Gute예요.' },
    { f: 'Brauchst du etwas Hilfe von Supermarkt?', r: 'Brauchst du etwas aus dem Supermarkt?', e: '「슈퍼에서 사 올 것」은 etwas aus dem Supermarkt라고 해요.' }
  ],
  redemittel: [
    { g: '안부 묻기', items: [['Wie geht es dir heute?', '오늘은 좀 어때요?'], ['Hast du noch Fieber?', '아직 열이 있어요?'], ['Warst du schon beim Arzt?', '병원에는 다녀왔어요?']] },
    { g: '위로하기', items: [['Das tut mir leid.', '안됐어요.'], ['Bleib im Bett und trink viel Tee!', '누워서 쉬고 차를 많이 마셔요!']] },
    { g: '도움 제안하기', items: [['Ich kann für dich einkaufen.', '내가 대신 장을 볼 수 있어요.'], ['Brauchst du etwas aus dem Supermarkt?', '슈퍼에서 필요한 것 있어요?'], ['Ich bringe dir die Hausaufgaben.', '숙제를 가져다줄게요.']] },
    { g: '바라는 말', items: [['Gute Besserung!', '빨리 나아요!'], ['Werd schnell gesund!', '얼른 건강해져요!'], ['Hoffentlich sehen wir uns bald.', '곧 만나면 좋겠어요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Wie geht es ___ heute?', o: ['du', 'dich', 'dir'], a: 2, e: 'Wie geht es …? 뒤에는 3격 dir가 와요.' },
    { t: 'mc', q: '아픈 친구에게 하는 말은?', o: ['Gute Besserung!', 'Guten Appetit!', 'Gute Reise!'], a: 0, e: 'Guten Appetit!은 식사 전에, Gute Reise!는 여행 가는 사람에게 해요.' },
    { t: 'fill', q: 'Hast du noch ___? (열)', a: ['Fieber'], e: '「열이 있다」는 Fieber haben이에요. 관사 없이 써요.' },
    { t: 'fix', q: 'Ich kann einkaufen für dich.', a: ['Ich kann für dich einkaufen.'], e: 'kann과 함께 쓰는 원형 einkaufen은 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich ___ dir die Hausaufgaben. (bringen)', a: ['bringe'], e: 'ich와 함께 쓰면 bringen이 bringe가 돼요.' },
    { t: 'mc', q: 'Brauchst du etwas ___ dem Supermarkt?', o: ['aus', 'für', 'nach'], a: 0, e: '「슈퍼에서 (사 온) 무엇」은 aus dem Supermarkt예요.' }
  ],
  aufgabe: {
    lead: 'Ihr Freund Tim ist krank und kommt nicht zum Deutschkurs. Schreiben Sie Tim eine Nachricht.',
    punkte: ['Fragen Sie: Wie geht es Tim?', 'Wie können Sie helfen?', 'Wünschen Sie Tim etwas Gutes.'],
    close: 'Schreiben Sie 25–45 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '친구 팀이 아파서 독일어 수업에 못 왔어요. 팀에게 메시지를 쓰세요.',
      punkte: ['팀의 상태가 어떤지 물으세요.', '어떻게 도와줄 수 있나요?', '팀에게 좋은 말을 해 주세요.'],
      close: '25–45단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Lieber Tim, 또는 Hallo Tim,으로 시작했어요.', 'Wie geht es dir?를 바르게 썼어요.', '도와줄 수 있는 일을 하나 이상 썼어요.', 'kann 문장에서 원형이 맨 끝에 있어요.', 'Gute Besserung!을 썼어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Lieber Tim,',
      'du bist krank. Das tut mir leid! Wie geht es dir heute? Hast du noch Fieber? Ich kann für dich einkaufen. Brauchst du Obst oder Tee? Am Abend bringe ich dir auch die Hausaufgaben. Gute Besserung!',
      'Liebe Grüße\nSora'
    ],
    ko: [
      '팀에게,',
      '아프다니 안됐어요! 오늘은 좀 어때요? 아직 열이 있어요? 내가 대신 장을 볼 수 있어요. 과일이나 차가 필요해요? 저녁에 숙제도 가져다줄게요. 빨리 나아요!',
      '안녕,\n소라'
    ],
    notes: [
      { de: 'Das tut mir leid!', ko: '「미안해요」뿐 아니라 「안됐어요」라는 뜻으로도 써요. 여기서는 위로하는 말이에요.' },
      { de: 'Wie geht es dir heute?', ko: '3격 dir를 써요. heute를 붙이면 「오늘은 좀 어때요?」가 돼요.' },
      { de: 'Ich kann für dich einkaufen.', ko: 'für 뒤라 4격 dich이고, 원형 einkaufen은 맨 끝이에요.' },
      { de: 'Am Abend bringe ich dir …', ko: 'Am Abend가 첫 자리라 동사 bringe가 두 번째, 주어 ich가 그 뒤에 와요.' }
    ]
  }
},
{
  id: 'a1-17', level: 'A1', no: 17,
  title: 'Mein Lieblingsessen', titleKo: '좋아하는 음식 소개하기',
  type: 'Kurzer Text', typeKo: '짧은 소개 글',
  exam: '수업 게시판에 올리는 짧은 글 · Goethe-Zertifikat A1 쓰기 Teil 2와 비슷한 분량',
  time: 15, words: [30, 50],
  intro: '독일어반 게시판에 좋아하는 음식을 소개하는 글을 써요. 재료를 말하는 mit, 맛을 말하는 형용사, 「즐겨 먹다」를 뜻하는 gern을 익혀요.',
  goals: ['Mein Lieblingsessen ist …로 음식을 소개해요', '재료와 맛을 짧은 문장으로 말해요', 'gern과 oft를 알맞은 자리에 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo zusammen,' },
    { de: 'Lieblingsessen', ko: '좋아하는 음식', ex: 'mein Lieblingsessen ist Bibimbap.' },
    { de: 'Zutaten', ko: '재료', ex: 'Das ist Reis mit Gemüse und Ei.' },
    { de: 'Geschmack', ko: '맛', ex: 'Es schmeckt sehr gut und ist ein bisschen scharf.' },
    { de: 'Wann und mit wem?', ko: '언제, 누구와', ex: 'Am Sonntag koche ich oft mit meiner Mutter.' },
    { de: 'Frage und Gruß', ko: '질문과 끝인사', ex: 'Was esst ihr gern? / Viele Grüße / Doyun' }
  ],
  tipps: [
    '「좋아하는 음식」은 Lieblings-를 앞에 붙여 한 단어로 써요. Lieblingsessen, Lieblingsgetränk',
    '「…을 즐겨 먹어요」는 동사 뒤에 gern을 넣어요. Ich esse gern Fisch.',
    '재료는 mit으로 이어요. Reis mit Gemüse처럼 관사 없이 써도 돼요.',
    '반 친구 여러 명에게 묻는 글이라 du가 아니라 ihr를 써요. Was esst ihr gern?'
  ],
  fehler: [
    { f: 'Meine Lieblingsessen ist Bibimbap.', r: 'Mein Lieblingsessen ist Bibimbap.', e: 'das Essen은 중성 명사라 mein이에요.' },
    { f: 'Ich gern esse Fisch.', r: 'Ich esse gern Fisch.', e: '동사가 두 번째 자리, gern은 그 뒤에 와요.' },
    { f: 'Es ist schmeckt gut.', r: 'Es schmeckt gut.', e: 'schmecken이 동사라서 ist를 함께 쓰지 않아요.' },
    { f: 'Was isst ihr gern?', r: 'Was esst ihr gern?', e: 'ihr와 함께 쓰면 esst예요. isst는 du와 er/sie/es에 써요.' }
  ],
  redemittel: [
    { g: '좋아하는 음식', items: [['Mein Lieblingsessen ist Bibimbap.', '제가 가장 좋아하는 음식은 비빔밥이에요.'], ['Ich esse gern Suppe.', '저는 국을 즐겨 먹어요.'], ['Ich esse kein Fleisch.', '저는 고기를 안 먹어요.']] },
    { g: '재료 말하기', items: [['Das ist Reis mit Gemüse und Ei.', '밥에 채소와 달걀을 넣은 음식이에요.'], ['Man braucht Nudeln, Tomaten und Käse.', '면, 토마토, 치즈가 필요해요.']] },
    { g: '맛 말하기', items: [['Es schmeckt sehr gut.', '아주 맛있어요.'], ['Es ist ein bisschen scharf.', '조금 매워요.'], ['Es ist süß und nicht teuer.', '달고 비싸지 않아요.']] },
    { g: '언제, 누구와', items: [['Am Sonntag koche ich mit meiner Mutter.', '일요일에 어머니와 요리해요.'], ['Ich esse das oft im Restaurant.', '그 음식을 식당에서 자주 먹어요.']] },
    { g: '질문하기', items: [['Was esst ihr gern?', '여러분은 무엇을 즐겨 먹어요?'], ['Kocht ihr auch gern?', '여러분도 요리를 좋아해요?']] }
  ],
  uebung: [
    { t: 'mc', q: '___ Lieblingsessen ist Pizza.', o: ['Mein', 'Meine', 'Meinen'], a: 0, e: 'das Essen은 중성 명사라 mein이에요.' },
    { t: 'fix', q: 'Ich gern esse Suppe.', a: ['Ich esse gern Suppe.'], e: '동사 esse가 두 번째 자리에 오고 gern이 그 뒤에 와요.' },
    { t: 'fill', q: 'Das ist Reis ___ Gemüse und Ei.', a: ['mit'], e: '음식의 재료는 mit으로 이어요.' },
    { t: 'fill', q: 'Es ___ sehr gut. (schmecken)', a: ['schmeckt'], e: 'es와 함께 쓰면 schmeckt예요.' },
    { t: 'mc', q: '반 친구 여러 명에게 묻는 문장은?', o: ['Was isst du gern?', 'Was isst er gern?', 'Was esst ihr gern?'], a: 2, e: '친한 사람 여러 명은 ihr예요. 동사는 esst예요.' },
    { t: 'mc', q: '「조금 매워요」는?', o: ['Es ist ein bisschen süß.', 'Es ist ein bisschen scharf.', 'Es ist sehr salzig.'], a: 1, e: 'scharf = 맵다, süß = 달다, salzig = 짜다예요.' }
  ],
  aufgabe: {
    lead: 'Ihr Deutschkurs hat eine Online-Seite. Das Thema ist heute: „Mein Lieblingsessen“. Schreiben Sie einen Text für die Gruppe.',
    punkte: ['Was ist Ihr Lieblingsessen?', 'Was ist in dem Essen? Wie schmeckt es?', 'Stellen Sie der Gruppe eine Frage.'],
    close: 'Schreiben Sie 30–50 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '독일어반에 온라인 게시판이 있어요. 오늘 주제는 「내가 좋아하는 음식」이에요. 반 친구들에게 글을 쓰세요.',
      punkte: ['가장 좋아하는 음식은 무엇인가요?', '음식에 무엇이 들어가나요? 맛은 어떤가요?', '반 친구들에게 질문을 하나 하세요.'],
      close: '30–50단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Hallo zusammen,으로 시작했어요.', 'Mein Lieblingsessen ist …를 썼어요.', '재료를 두 가지 이상 썼어요.', '맛을 schmeckt나 형용사로 말했어요.', 'gern을 동사 뒤에 썼어요.', 'ihr로 질문하고 끝인사와 이름을 썼어요.'],
  muster: {
    de: [
      'Hallo zusammen,',
      'mein Lieblingsessen ist Bibimbap. Das ist ein Essen aus Korea: Reis mit Gemüse, Fleisch und Ei. Es schmeckt sehr gut und ist ein bisschen scharf. Am Sonntag koche ich oft mit meiner Mutter. Dann essen wir zusammen. Und ihr? Was esst ihr gern?',
      'Viele Grüße\nDoyun'
    ],
    ko: [
      '모두 안녕하세요,',
      '제가 가장 좋아하는 음식은 비빔밥이에요. 한국 음식이고, 밥에 채소와 고기, 달걀을 넣어요. 아주 맛있고 조금 매워요. 일요일에는 어머니와 자주 요리해요. 그리고 함께 먹어요. 여러분은요? 무엇을 즐겨 먹어요?',
      '안녕,\n도윤'
    ],
    notes: [
      { de: 'mein Lieblingsessen ist Bibimbap', ko: 'das Essen이라 mein이에요. 부르는 말 다음 줄이라 소문자로 시작해요.' },
      { de: 'Reis mit Gemüse, Fleisch und Ei', ko: '재료는 관사 없이 늘어놓아도 돼요. 마지막 재료 앞에만 und를 써요.' },
      { de: 'Es schmeckt sehr gut', ko: 'schmecken은 음식이 주어예요. Ich schmecke gut이라고 하지 않아요.' },
      { de: 'Was esst ihr gern?', ko: '반 친구 여러 명에게 묻는 말이라 ihr와 esst를 써요.' }
    ]
  }
},
{
  id: 'a1-18', level: 'A1', no: 18,
  title: 'Wo ist mein Paket?', titleKo: '이웃에게 택배 쪽지 남기기',
  type: 'Notiz', typeKo: '메모',
  exam: '이웃집 문에 붙이는 쪽지 · Goethe-Zertifikat A1 쓰기 Teil 2와 비슷한 분량',
  time: 10, words: [25, 45],
  intro: '독일에서는 집에 없으면 택배를 이웃이 대신 받아 주는 일이 많아요. 내 택배를 맡아 준 이웃에게 고맙다고 하고, 언제 찾으러 갈지 묻는 쪽지를 써요.',
  goals: ['Sie haben mein Paket처럼 이웃에게 Sie로 말해요', '집에 있는 시간을 요일과 시각으로 써요', 'abholen 같은 분리동사를 바르게 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Frau Wolf,' },
    { de: 'Vorstellung', ko: '나는 누구', ex: 'ich bin Ihr Nachbar aus dem dritten Stock.' },
    { de: 'Anlass', ko: '용건', ex: 'Sie haben mein Paket. Vielen Dank!' },
    { de: 'Frage', ko: '찾으러 갈 시간 묻기', ex: 'Kann ich es heute Abend abholen?' },
    { de: 'Zeit und Telefon', ko: '내 시간과 전화번호', ex: 'Ich bin ab 18 Uhr zu Hause.' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Viele Grüße / Minho Seo' }
  ],
  tipps: [
    '이웃 어른에게는 Liebe Frau Wolf, / Lieber Herr Wolf,로 시작하고 Sie로 써요.',
    '「찾으러 가다」는 abholen이에요. kann과 함께 쓰면 붙여서 맨 끝에 와요.',
    'das Paket은 중성 명사라 다시 말할 때 es를 써요. Kann ich es abholen?',
    '「집에 있다」는 zu Hause sein이에요. nach Hause는 「집으로 (가다)」예요.'
  ],
  fehler: [
    { f: 'Sie haben meinen Paket.', r: 'Sie haben mein Paket.', e: 'das Paket은 중성 명사라 4격도 mein이에요.' },
    { f: 'Kann ich abholen es heute?', r: 'Kann ich es heute abholen?', e: '원형 abholen은 맨 끝에 와요.' },
    { f: 'Ich bin ab 18 Uhr nach Hause.', r: 'Ich bin ab 18 Uhr zu Hause.', e: '「집에 있다」는 zu Hause예요.' },
    { f: 'Vielen Dank für deine Hilfe, Frau Wolf!', r: 'Vielen Dank für Ihre Hilfe, Frau Wolf!', e: 'Frau Wolf에게는 Sie를 쓰니까 「당신의」도 Ihre예요. 첫 글자를 크게 써요.' }
  ],
  redemittel: [
    { g: '나를 소개하기', items: [['Ich bin Ihr Nachbar aus dem dritten Stock.', '4층에 사는 이웃이에요. (남자)'], ['Ich bin Ihre Nachbarin.', '저는 이웃이에요. (여자)'], ['Ich wohne in Wohnung 12.', '12호에 살아요.']] },
    { g: '용건 말하기', items: [['Sie haben mein Paket.', '제 택배를 갖고 계세요.'], ['Heute war ich nicht zu Hause.', '오늘 집에 없었어요.'], ['Vielen Dank für Ihre Hilfe!', '도와주셔서 정말 감사해요!']] },
    { g: '시간 묻기', items: [['Kann ich es heute Abend abholen?', '오늘 저녁에 찾으러 가도 돼요?'], ['Wann sind Sie zu Hause?', '언제 집에 계세요?']] },
    { g: '내 시간 말하기', items: [['Ich bin ab 18 Uhr zu Hause.', '저는 6시부터 집에 있어요.'], ['Am Samstag habe ich den ganzen Tag Zeit.', '토요일에는 하루 종일 시간이 있어요.'], ['Meine Telefonnummer ist …', '제 전화번호는 …예요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Sie haben ___ Paket.', o: ['meinen', 'mein', 'meine'], a: 1, e: 'das Paket은 중성 명사라 4격도 mein이에요.' },
    { t: 'fix', q: 'Kann ich abholen es heute?', a: ['Kann ich es heute abholen?'], e: 'kann과 함께 쓰는 원형은 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich bin ab 18 Uhr ___ Hause.', a: ['zu'], e: '「집에 있다」는 zu Hause sein이에요.' },
    { t: 'mc', q: '이웃 Frau Wolf에게 알맞은 문장은?', o: ['Wann bist du zu Hause?', 'Wann seid ihr zu Hause?', 'Wann sind Sie zu Hause?'], a: 2, e: '성을 부르는 이웃에게는 Sie를 써요.' },
    { t: 'fill', q: 'Vielen Dank ___ Ihre Hilfe!', a: ['für'], e: '무엇에 고마운지는 für로 말해요.' },
    { t: 'fill', q: 'Heute ___ ich nicht zu Hause. (sein, 과거)', a: ['war'], e: 'sein의 과거는 ich war예요.' }
  ],
  aufgabe: {
    lead: 'Sie waren heute nicht zu Hause. Ihre Nachbarin, Frau Wolf, hat Ihr Paket. Sie klingeln, aber Frau Wolf ist nicht da. Schreiben Sie eine Notiz.',
    punkte: ['Wer sind Sie und warum schreiben Sie?', 'Wann möchten Sie das Paket abholen?', 'Wie kann Frau Wolf Sie erreichen?'],
    close: 'Schreiben Sie 25–45 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '오늘 집에 없었어요. 이웃 볼프 씨가 내 택배를 갖고 있어요. 벨을 눌렀지만 볼프 씨가 집에 없어요. 쪽지를 쓰세요.',
      punkte: ['누구이고 왜 쪽지를 쓰나요?', '언제 택배를 찾으러 가고 싶나요?', '볼프 씨가 어떻게 연락할 수 있나요?'],
      close: '25–45단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Liebe Frau Wolf,로 시작했어요.', '내가 누구인지 썼어요.', '택배 이야기를 하고 고맙다고 했어요.', '찾으러 갈 시간을 묻거나 제안했어요.', '전화번호나 집에 있는 시간을 썼어요.', '처음부터 끝까지 Sie로 썼어요.'],
  muster: {
    de: [
      'Liebe Frau Wolf,',
      'ich bin Ihr Nachbar aus dem dritten Stock. Sie haben mein Paket. Vielen Dank für Ihre Hilfe! Kann ich es heute Abend abholen? Ich bin ab 18 Uhr zu Hause. Meine Telefonnummer ist 0151 234567.',
      'Viele Grüße\nMinho Seo'
    ],
    ko: [
      '볼프 씨께,',
      '저는 4층에 사는 이웃이에요. 제 택배를 갖고 계시지요. 도와주셔서 정말 감사해요! 오늘 저녁에 찾으러 가도 돼요? 저는 6시부터 집에 있어요. 제 전화번호는 0151 234567이에요.',
      '안녕히 계세요,\n서민호'
    ],
    notes: [
      { de: 'aus dem dritten Stock', ko: '독일의 dritter Stock은 한국의 4층이에요. 독일은 1층을 Erdgeschoss라고 하고 그 위부터 세요.' },
      { de: 'Vielen Dank für Ihre Hilfe!', ko: 'Ihre는 「당신의」라는 뜻이라 첫 글자를 크게 써요.' },
      { de: 'Kann ich es heute Abend abholen?', ko: 'das Paket을 es로 받았어요. abholen은 맨 끝에 붙여 써요.' },
      { de: 'Ich bin ab 18 Uhr zu Hause.', ko: 'ab 18 Uhr = 6시부터예요. um 18 Uhr는 「6시에」예요.' }
    ]
  }
},
{
  id: 'a1-19', level: 'A1', no: 19,
  title: 'Meine Stadt', titleKo: '내가 사는 도시 소개하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: '친구에게 보내는 짧은 이메일 · Goethe-Zertifikat A1 쓰기 Teil 2보다 조금 긴 분량',
  time: 15, words: [35, 55],
  intro: '독일 친구에게 내가 사는 도시를 소개하는 이메일을 써요. 어디에 있는지, 무엇이 있는지, 무엇을 할 수 있는지를 Es gibt …와 Man kann …으로 말해요.',
  goals: ['Es gibt + 4격으로 도시에 있는 것을 말해요', 'Man kann …으로 할 수 있는 일을 말해요', '형용사로 도시가 어떤지 말해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber Felix,' },
    { de: 'Ort', ko: '어디', ex: 'ich wohne in Busan. Die Stadt liegt am Meer.' },
    { de: 'Beschreibung', ko: '어떤 도시', ex: 'Busan ist groß und sehr schön.' },
    { de: 'Was gibt es?', ko: '무엇이 있나', ex: 'Es gibt einen Hafen und viele Märkte.' },
    { de: 'Was kann man machen?', ko: '무엇을 할 수 있나', ex: 'Im Sommer kann man im Meer schwimmen.' },
    { de: 'Einladung und Gruß', ko: '초대와 끝인사', ex: 'Besuch mich doch mal! / Viele Grüße / Jiwon' }
  ],
  tipps: [
    'Es gibt 뒤에는 4격이 와요. 남성 명사만 모양이 바뀌어요. Es gibt einen Park.',
    'man은 「사람들, 누구나」라는 뜻이고 동사는 er와 같아요. Man kann …',
    '계절은 im으로 말해요. im Sommer, im Winter',
    '형용사가 sein 뒤에 오면 모양이 바뀌지 않아요. Die Stadt ist schön.'
  ],
  fehler: [
    { f: 'Es gibt ein Hafen.', r: 'Es gibt einen Hafen.', e: 'es gibt 뒤에는 4격이 와요. der Hafen은 남성 명사라 einen이에요.' },
    { f: 'Es geben viele Märkte.', r: 'Es gibt viele Märkte.', e: '여러 개라도 es gibt는 모양이 바뀌지 않아요.' },
    { f: 'Man kann schwimmen im Meer.', r: 'Man kann im Meer schwimmen.', e: '원형 schwimmen은 맨 끝에 와요.' },
    { f: 'Im Sommer man kann schwimmen.', r: 'Im Sommer kann man schwimmen.', e: 'Im Sommer가 첫 자리라 동사 kann이 바로 와요.' }
  ],
  redemittel: [
    { g: '어디에 있나', items: [['Ich wohne in Busan.', '저는 부산에 살아요.'], ['Die Stadt liegt am Meer.', '도시는 바닷가에 있어요.'], ['Die Stadt liegt im Süden von Korea.', '도시는 한국 남쪽에 있어요.']] },
    { g: '어떤 도시인가', items: [['Die Stadt ist groß und modern.', '도시는 크고 현대적이에요.'], ['Meine Stadt ist klein, aber schön.', '제가 사는 도시는 작지만 아름다워요.'], ['Es ist immer viel los.', '늘 활기차요.']] },
    { g: '무엇이 있나', items: [['Es gibt einen Hafen.', '항구가 있어요.'], ['Es gibt viele Märkte und Cafés.', '시장과 카페가 많이 있어요.'], ['Es gibt leider keinen Flughafen.', '아쉽게도 공항은 없어요.']] },
    { g: '무엇을 할 수 있나', items: [['Man kann im Meer schwimmen.', '바다에서 수영할 수 있어요.'], ['Im Winter kann man wandern.', '겨울에는 등산을 할 수 있어요.'], ['Man kann sehr gut essen.', '맛있는 것을 먹을 수 있어요.']] },
    { g: '초대하기', items: [['Besuch mich doch mal!', '한번 놀러 와요!'], ['Wie ist deine Stadt?', '네가 사는 도시는 어때요?']] }
  ],
  uebung: [
    { t: 'mc', q: 'Es gibt ___ Park.', o: ['ein', 'einen', 'einem'], a: 1, e: 'es gibt + 4격, der Park는 남성이라 einen이에요.' },
    { t: 'fill', q: 'Es ___ viele Cafés. (geben)', a: ['gibt'], e: 'es gibt는 뒤에 복수가 와도 바뀌지 않아요.' },
    { t: 'fix', q: 'Im Sommer man kann schwimmen.', a: ['Im Sommer kann man schwimmen.'], e: 'Im Sommer가 첫 자리에 오면 동사 kann이 두 번째 자리에 와요.' },
    { t: 'fill', q: 'Die Stadt liegt ___ Meer.', a: ['am'], e: '「바닷가에」는 am Meer예요.' },
    { t: 'mc', q: '「한번 놀러 와요!」는?', o: ['Besuch mich doch mal!', 'Ich besuche dich nicht.', 'Du besuchst Busan heute.'], a: 0, e: 'doch mal이 붙으면 명령이 아니라 친근한 권유가 돼요.' },
    { t: 'mc', q: 'Man ___ hier gut essen.', o: ['können', 'kannst', 'kann'], a: 2, e: 'man은 er와 같은 동사 모양을 써요.' }
  ],
  aufgabe: {
    lead: 'Ihr Freund Felix aus Deutschland fragt: „Wie ist deine Stadt?“ Antworten Sie Felix.',
    punkte: ['Wo wohnen Sie? Wie ist die Stadt?', 'Was gibt es dort?', 'Was kann man dort machen?'],
    close: 'Schreiben Sie 35–55 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '독일 친구 펠릭스가 「네가 사는 도시는 어때?」라고 물어요. 펠릭스에게 답장을 쓰세요.',
      punkte: ['어디에 사나요? 도시는 어떤가요?', '그곳에 무엇이 있나요?', '그곳에서 무엇을 할 수 있나요?'],
      close: '35–55단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Lieber Felix,로 시작했어요.', '도시 이름과 위치를 썼어요.', '도시가 어떤지 형용사로 말했어요.', 'Es gibt 뒤에 4격을 썼어요.', 'Man kann … 문장에서 원형이 맨 끝에 있어요.', '끝인사와 이름을 썼어요.'],
  muster: {
    de: [
      'Lieber Felix,',
      'ich wohne in Busan. Die Stadt liegt im Süden von Korea am Meer. Busan ist groß und sehr schön. Es gibt einen Hafen, viele Märkte und viele Cafés. Im Sommer kann man im Meer schwimmen. Man kann auch sehr gut Fisch essen. Besuch mich doch mal!',
      'Viele Grüße\nJiwon'
    ],
    ko: [
      '펠릭스에게,',
      '나는 부산에 살아요. 부산은 한국 남쪽 바닷가에 있어요. 크고 아주 아름다워요. 항구가 있고 시장과 카페가 많이 있어요. 여름에는 바다에서 수영할 수 있어요. 맛있는 생선도 먹을 수 있어요. 한번 놀러 와요!',
      '안녕,\n지원'
    ],
    notes: [
      { de: 'Die Stadt liegt … am Meer.', ko: '도시나 건물의 위치는 liegen으로 말해요. am Meer = 바닷가에예요.' },
      { de: 'Es gibt einen Hafen, viele Märkte …', ko: 'es gibt 뒤는 4격이라 남성 명사 Hafen 앞이 einen이에요.' },
      { de: 'Im Sommer kann man im Meer schwimmen.', ko: 'Im Sommer가 첫 자리라 kann이 두 번째예요. 원형은 맨 끝이에요.' },
      { de: 'Besuch mich doch mal!', ko: 'du에게 하는 명령형이에요. doch mal이 말을 부드럽게 해요.' }
    ]
  }
},
{
  id: 'a1-20', level: 'A1', no: 20,
  title: 'Kommst du mit ins Schwimmbad?', titleKo: '친구에게 같이 운동하자고 하기',
  type: 'Kurznachricht', typeKo: '짧은 메시지',
  exam: 'Goethe-Zertifikat A1 쓰기 Teil 2와 같은 유형',
  time: 10, words: [25, 45],
  intro: '친구에게 토요일에 같이 수영장에 가자고 제안하는 메시지를 써요. 분리동사 mitkommen으로 묻고, 만날 시간과 장소, 가져올 물건을 알려 주는 연습을 해요.',
  goals: ['Kommst du mit?으로 같이 가자고 물어요', 'um과 am으로 시간과 요일을 말해요', '만날 장소와 가져올 물건을 알려요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Nina,' },
    { de: 'Plan', ko: '내 계획', ex: 'am Samstag gehe ich ins Schwimmbad.' },
    { de: 'Frage', ko: '제안', ex: 'Kommst du mit?' },
    { de: 'Treffpunkt', ko: '만날 시간과 장소', ex: 'Wir treffen uns um 10 Uhr am Bahnhof.' },
    { de: 'Information', ko: '비용과 준비물', ex: 'Das kostet 5 Euro. Bring bitte ein Handtuch mit!' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Bis bald! / Haeun' }
  ],
  tipps: [
    'mitkommen은 분리동사예요. 질문에서는 Kommst가 맨 앞, mit이 맨 끝에 와요.',
    '요일은 am, 시각은 um이에요. am Samstag um 10 Uhr',
    '「…에 간다」는 ins Schwimmbad, ins Kino처럼 in + 4격이에요.',
    '가져올 물건은 mitbringen의 명령형으로 말해요. Bring bitte … mit!'
  ],
  fehler: [
    { f: 'Mitkommst du?', r: 'Kommst du mit?', e: 'mitkommen은 나뉘어서 mit이 맨 끝에 와요.' },
    { f: 'Ich gehe im Schwimmbad.', r: 'Ich gehe ins Schwimmbad.', e: '「어디로」 가는지 말할 때는 in + 4격, ins예요.' },
    { f: 'Wir treffen uns am 10 Uhr.', r: 'Wir treffen uns um 10 Uhr.', e: '시각 앞에는 um을 써요.' },
    { f: 'Wir treffen um 10 Uhr.', r: 'Wir treffen uns um 10 Uhr.', e: '「우리 만나요」는 sich treffen이라 uns가 필요해요.' }
  ],
  redemittel: [
    { g: '계획과 제안', items: [['Am Samstag gehe ich ins Schwimmbad.', '토요일에 수영장에 가요.'], ['Kommst du mit?', '같이 갈래요?'], ['Hast du Lust?', '하고 싶어요?']] },
    { g: '만날 시간과 장소', items: [['Wir treffen uns um 10 Uhr am Bahnhof.', '10시에 역에서 만나요.'], ['Ich hole dich um halb zehn ab.', '9시 반에 데리러 갈게요.']] },
    { g: '비용과 준비물', items: [['Das kostet 5 Euro.', '5유로예요.'], ['Bring bitte ein Handtuch mit!', '수건을 가져와요!'], ['Ich bringe Wasser und Obst mit.', '내가 물과 과일을 가져갈게요.']] },
    { g: '답 부탁하고 마치기', items: [['Antworte mir bitte bis Freitag.', '금요일까지 답장 줘요.'], ['Bis Samstag!', '토요일에 만나요!'], ['Bis bald!', '곧 만나요!']] }
  ],
  uebung: [
    { t: 'fix', q: 'Mitkommst du ins Schwimmbad?', a: ['Kommst du mit ins Schwimmbad?', 'Kommst du ins Schwimmbad mit?'], e: 'mitkommen은 분리동사라 Kommst가 맨 앞에 오고 mit이 떨어져요.' },
    { t: 'mc', q: 'Ich gehe am Samstag ___ Schwimmbad.', o: ['ins', 'im', 'am'], a: 0, e: '「어디로」 가는지는 in + 4격, ins예요.' },
    { t: 'fill', q: 'Wir treffen uns ___ 10 Uhr.', a: ['um'], e: '시각 앞에는 um이 와요.' },
    { t: 'fill', q: 'Wir treffen ___ am Bahnhof.', a: ['uns'], e: 'sich treffen은 wir와 함께 쓰면 uns예요.' },
    { t: 'mc', q: '「수건을 가져와요!」는?', o: ['Bring ein Handtuch mit!', 'Mitbring ein Handtuch!', 'Du bringen ein Handtuch.'], a: 0, e: 'mitbringen의 명령형은 Bring … mit!이에요.' },
    { t: 'mc', q: '「하고 싶어요?」라고 친구의 마음을 묻는 말은?', o: ['Hast du Hunger?', 'Hast du Lust?', 'Hast du Durst?'], a: 1, e: 'Lust haben = 하고 싶다예요. Hunger는 배고픔, Durst는 목마름이에요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten am Samstag ins Schwimmbad gehen. Ihre Freundin Nina soll mitkommen. Schreiben Sie Nina eine Nachricht.',
    punkte: ['Was möchten Sie am Samstag machen?', 'Wann und wo treffen Sie sich?', 'Was soll Nina mitbringen?'],
    close: 'Schreiben Sie 25–45 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '토요일에 수영장에 가고 싶어요. 친구 니나도 같이 가면 좋겠어요. 니나에게 메시지를 쓰세요.',
      punkte: ['토요일에 무엇을 하고 싶나요?', '언제 어디에서 만나나요?', '니나가 무엇을 가져와야 하나요?'],
      close: '25–45단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Hallo Nina, 또는 Liebe Nina,로 시작했어요.', '무엇을 할지 썼어요.', 'Kommst du mit?으로 물었어요.', '만날 시간(um)과 장소를 썼어요.', '가져올 물건을 썼어요.', '끝인사와 이름을 썼어요.'],
  muster: {
    de: [
      'Hallo Nina,',
      'am Samstag gehe ich ins Schwimmbad. Kommst du mit? Wir treffen uns um 10 Uhr am Bahnhof. Das Schwimmbad kostet 5 Euro. Bring bitte ein Handtuch mit! Ich bringe Wasser und Obst mit. Hast du Lust?',
      'Bis bald!\nHaeun'
    ],
    ko: [
      '니나, 안녕,',
      '토요일에 수영장에 가요. 같이 갈래요? 10시에 역에서 만나요. 수영장은 5유로예요. 수건을 가져와요! 내가 물과 과일을 가져갈게요. 어때요, 가고 싶어요?',
      '곧 만나요!\n하은'
    ],
    notes: [
      { de: 'am Samstag gehe ich ins Schwimmbad', ko: 'am Samstag이 첫 자리라 동사 gehe가 바로 와요. 「어디로」라서 ins예요.' },
      { de: 'Kommst du mit?', ko: '짧지만 완전한 질문이에요. mit이 맨 끝에 와요.' },
      { de: 'Wir treffen uns um 10 Uhr am Bahnhof.', ko: '시간(um 10 Uhr) 다음에 장소(am Bahnhof)를 써요.' },
      { de: 'Bring bitte ein Handtuch mit!', ko: '명령형에서도 mit은 맨 끝이에요. bitte를 넣으면 부드러워요.' }
    ]
  }
},

/* ═══════════════════════ A2 ═══════════════════════ */
{
  id: 'a2-01', level: 'A2', no: 1,
  title: 'Ich bin umgezogen!', titleKo: '친구에게 이사 소식 전하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 유형',
  time: 15, words: [40, 60],
  intro: '지난주에 있었던 일을 친구에게 이메일로 전해요. 현재완료로 지난 일을 말하고, 새집을 설명하고, 친구를 초대해요.',
  goals: ['현재완료로 지난 일을 말해요', 'haben과 sein 가운데 맞는 것을 골라요', '친구를 초대하고 시간을 정해요'],
  aufbau: [
    { de: 'Anrede und Einstieg', ko: '부르는 말과 첫 문장', ex: 'Lieber Paul, wie geht es dir?' },
    { de: 'Was ist passiert?', ko: '무슨 일이 있었는지', ex: 'Ich bin letzte Woche umgezogen!' },
    { de: 'Beschreibung', ko: '새집 설명', ex: 'Die Wohnung ist hell und ruhig.' },
    { de: 'Wer hat geholfen?', ko: '누가 도와줬는지', ex: 'Meine Schwester hat mir geholfen.' },
    { de: 'Einladung', ko: '초대', ex: 'Hast du am Samstag Zeit?' },
    { de: 'Gruß', ko: '끝인사', ex: 'Viele Grüße / Hana' }
  ],
  tipps: [
    '지난 일은 현재완료로 써요. haben 또는 sein이 두 번째 자리, 과거분사가 맨 끝이에요.',
    '장소가 바뀌는 동사(umziehen, fahren, kommen)는 sein과 함께 써요.',
    'wie geht es dir? 같은 첫 문장 하나를 넣으면 이메일이 자연스러워져요.',
    '초대할 때는 요일과 시간을 정확히 써요.'
  ],
  fehler: [
    { f: 'Ich habe umgezogen.', r: 'Ich bin umgezogen.', e: 'umziehen은 사는 곳이 바뀌는 동사라서 sein과 함께 써요.' },
    { f: 'Meine Schwester hat mir geholft.', r: 'Meine Schwester hat mir geholfen.', e: 'helfen의 과거분사는 geholfen이에요.' },
    { f: 'Letzte Woche ich bin umgezogen.', r: 'Letzte Woche bin ich umgezogen.', e: 'Letzte Woche가 첫 자리면 동사 bin이 두 번째예요.' },
    { f: 'Ich freue mich über deinen Besuch.', r: 'Ich freue mich auf deinen Besuch.', e: '앞으로 올 방문을 기다릴 때는 auf, 이미 온 방문이 기쁠 때는 über예요.' }
  ],
  redemittel: [
    { g: '시작하기', items: [['Lieber Paul,', '파울에게'], ['wie geht es dir?', '잘 지내요?'], ['Ich habe tolle Neuigkeiten!', '좋은 소식이 있어요!']] },
    { g: '지난 일 말하기', items: [['Ich bin letzte Woche umgezogen.', '지난주에 이사했어요.'], ['Wir haben den ganzen Tag Kisten getragen.', '우리는 하루 종일 상자를 날랐어요.'], ['Am Abend haben wir Pizza bestellt.', '저녁에는 피자를 시켰어요.']] },
    { g: '집 설명하기', items: [['Die Wohnung ist hell und ruhig.', '집이 밝고 조용해요.'], ['Sie hat zwei Zimmer und einen Balkon.', '방 두 개에 발코니가 하나 있어요.'], ['Sie liegt direkt am Park.', '공원 바로 옆에 있어요.']] },
    { g: '초대하기', items: [['Hast du am Samstag Zeit?', '토요일에 시간 있어요?'], ['Komm doch um 18 Uhr vorbei!', '6시에 들러요!'], ['Ich koche für uns.', '제가 요리할게요.']] },
    { g: '끝맺기', items: [['Ich freue mich auf deinen Besuch.', '오는 날을 기다릴게요.'], ['Schreib mir bald!', '곧 답장해 주세요!'], ['Viele Grüße', '안부를 전해요']] }
  ],
  uebung: [
    { t: 'mc', q: 'umziehen(이사하다)의 현재완료로 바른 것은?', o: ['Ich habe umgezogen.', 'Ich bin umgezogen.', 'Ich bin umgezieht.'], a: 1, e: '사는 곳이 바뀌니까 sein, 과거분사는 umgezogen이에요.' },
    { t: 'fill', q: 'Mein Bruder hat mir beim Umzug ___. (helfen)', a: ['geholfen'], e: 'helfen의 과거분사는 geholfen이에요.' },
    { t: 'fill', q: 'Am Abend ___ wir Pizza bestellt.', a: ['haben'], e: 'bestellen은 haben과 함께 현재완료를 만들어요. wir와 함께 쓰니까 haben이에요.' },
    { t: 'mc', q: '친구가 놀러 오기를 기다린다고 말할 때 알맞은 것은?', o: ['Ich freue mich über deinen Besuch.', 'Ich freue mich auf deinen Besuch.', 'Ich freue mich an deinen Besuch.'], a: 1, e: '앞으로 일어날 일을 기다리며 기뻐할 때는 sich freuen auf예요.' },
    { t: 'fix', q: 'Letzte Woche ich bin umgezogen.', a: ['Letzte Woche bin ich umgezogen.'], e: '시간 표현이 첫 자리에 오면 동사가 두 번째, 주어가 그 뒤에 와요.' },
    { t: 'fill', q: 'Die Wohnung ___ zwei Zimmer und einen Balkon. (haben)', a: ['hat'], e: 'die Wohnung은 sie와 같아서 haben이 hat이 돼요.' }
  ],
  aufgabe: {
    lead: 'Sie sind letzte Woche in eine neue Wohnung umgezogen. Schreiben Sie Ihrem Freund Paul eine E-Mail.',
    punkte: ['Wie ist die neue Wohnung?', 'Wer hat beim Umzug geholfen?', 'Laden Sie Paul ein: Wann soll er kommen?'],
    close: 'Schreiben Sie 40–60 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '지난주에 새집으로 이사했어요. 친구 파울에게 이메일을 쓰세요.',
      punkte: ['새집은 어떤가요?', '이사할 때 누가 도와줬나요?', '파울을 초대하세요. 언제 오면 되나요?'],
      close: '40–60단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['부르는 말과 첫 문장(wie geht es dir?)을 썼어요.', '새집을 두 가지 이상 설명했어요.', '누가 도와줬는지 현재완료로 썼어요.', '요일이나 시간을 넣어 초대했어요.', 'umziehen은 sein, helfen은 haben으로 썼어요.', '끝인사와 이름을 썼어요.'],
  muster: {
    de: [
      'Lieber Paul,',
      'wie geht es dir? Ich bin letzte Woche umgezogen! Die neue Wohnung ist hell und ruhig und hat einen kleinen Balkon. Meine Schwester und zwei Freunde haben mir beim Umzug geholfen.',
      'Hast du am Samstag Zeit? Dann koche ich für uns. Komm doch um 18 Uhr vorbei!',
      'Viele Grüße\nHana'
    ],
    ko: [
      '파울에게,',
      '잘 지내요? 저 지난주에 이사했어요! 새집은 밝고 조용하고 작은 발코니도 있어요. 언니와 친구 두 명이 이사를 도와줬어요.',
      '토요일에 시간 있어요? 그러면 제가 요리할게요. 6시에 들러요!',
      '안부를 전하며,\n하나'
    ],
    notes: [
      { de: 'Ich bin … umgezogen!', ko: 'umziehen은 sein과 함께 현재완료를 만들어요.' },
      { de: 'ist hell und ruhig und hat …', ko: '주어 하나에 동사 두 개를 und로 이어서 짧게 설명했어요.' },
      { de: 'haben mir beim Umzug geholfen', ko: 'helfen은 3격을 써서 mir예요. beim Umzug = 이사할 때.' },
      { de: 'Komm doch … vorbei!', ko: 'doch를 넣은 명령문은 부드러운 초대가 돼요. vorbeikommen의 vorbei는 맨 끝으로 가요.' }
    ]
  }
},
{
  id: 'a2-02', level: 'A2', no: 2,
  title: 'Krank – eine E-Mail an die Kursleiterin', titleKo: '선생님께 결석 알리기',
  type: 'Halbformelle E-Mail', typeKo: '반격식 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 유형',
  time: 15, words: [40, 60],
  intro: '이미 아는 선생님께 결석을 알리는 반격식 이메일을 써요. Sie를 쓰면서도 친근한 부르는 말과 끝인사를 쓰는 방법을 익혀요.',
  goals: ['Liebe Frau …처럼 반격식 부르는 말을 써요', 'Sie로 정중하게 부탁해요', 'zum, beim처럼 줄여 쓰는 전치사를 바르게 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Frau Wagner,' },
    { de: 'Entschuldigung und Grund', ko: '결석 알림과 이유', ex: 'leider kann ich morgen nicht zum Kurs kommen. Ich bin krank.' },
    { de: 'Frage', ko: '질문', ex: 'Welche Hausaufgaben haben wir?' },
    { de: 'Bitte', ko: '부탁', ex: 'Können Sie mir bitte die Seiten schicken?' },
    { de: 'Rückkehr', ko: '언제 다시 오는지', ex: 'Am Montag bin ich wieder da.' },
    { de: 'Gruß', ko: '끝인사', ex: 'Viele Grüße / Seojun Lee' }
  ],
  tipps: [
    '아는 선생님, 이웃, 직장 동료에게는 반격식으로 써요. 부르는 말은 Liebe Frau … / Lieber Herr …, 문장은 Sie예요.',
    '끝인사는 Viele Grüße나 Herzliche Grüße가 알맞아요.',
    'zu + dem = zum, bei + dem = beim처럼 줄여 쓰는 형태를 그대로 외워 두세요.',
    '부탁은 Können Sie mir bitte …?로 시작하면 정중해요.'
  ],
  fehler: [
    { f: 'Liebe Frau Wagner, kannst du mir helfen?', r: 'Liebe Frau Wagner, können Sie mir helfen?', e: '부르는 말이 Liebe여도 선생님께는 Sie를 써요.' },
    { f: 'Ich kann morgen nicht zu Kurs kommen.', r: 'Ich kann morgen nicht zum Kurs kommen.', e: 'der Kurs는 남성이라 zu dem → zum이에요.' },
    { f: 'Gestern war ich bei dem Arzt.', r: 'Gestern war ich beim Arzt.', e: 'bei dem은 보통 beim으로 줄여 써요.' },
    { f: 'Am Montag ich bin wieder da.', r: 'Am Montag bin ich wieder da.', e: '시간 표현이 첫 자리면 동사가 두 번째예요.' }
  ],
  redemittel: [
    { g: '부르는 말', items: [['Liebe Frau Wagner,', '바그너 선생님께'], ['Lieber Herr Schmidt,', '슈미트 선생님께'], ['Sehr geehrte Frau Wagner,', '바그너 선생님께 (더 격식 있게)']] },
    { g: '결석 알리기', items: [['Leider kann ich morgen nicht zum Kurs kommen.', '아쉽지만 내일 수업에 못 가요.'], ['Ich bin krank und habe Fieber.', '아프고 열이 나요.'], ['Gestern war ich beim Arzt.', '어제 병원에 다녀왔어요.']] },
    { g: '묻고 부탁하기', items: [['Welche Hausaufgaben haben wir?', '숙제가 뭐예요?'], ['Können Sie mir bitte die Seiten schicken?', '교재 쪽수를 보내 주실 수 있어요?'], ['Ich mache die Aufgaben zu Hause.', '숙제는 집에서 할게요.']] },
    { g: '다시 오기', items: [['Am Montag bin ich wieder da.', '월요일에는 다시 나갈게요.'], ['Ich komme nächste Woche wieder in den Kurs.', '다음 주에 다시 수업에 갈게요.']] },
    { g: '끝인사', items: [['Viele Grüße', '안녕히 계세요'], ['Herzliche Grüße', '따뜻한 안부를 전해요']] }
  ],
  uebung: [
    { t: 'mc', q: '이미 아는 여자 선생님께 쓰는 반격식 부르는 말은?', o: ['Lieber Frau Wagner,', 'Liebe Frau Wagner,', 'Liebes Frau Wagner,'], a: 1, e: '여자에게는 Liebe예요. 반격식에서는 Liebe Frau + 성으로 불러요.' },
    { t: 'fill', q: 'Ich kann morgen leider nicht ___ Kurs kommen.', a: ['zum'], e: 'zu + dem Kurs = zum Kurs.' },
    { t: 'fill', q: 'Gestern war ich ___ Arzt.', a: ['beim'], e: 'bei + dem Arzt = beim Arzt. 병원에 갔다고 할 때 자주 써요.' },
    { t: 'mc', q: '선생님께 정중하게 부탁하는 문장은?', o: ['Schick mir bitte die Hausaufgaben!', 'Können Sie mir bitte die Hausaufgaben schicken?', 'Du musst mir die Hausaufgaben schicken.'], a: 1, e: '선생님께는 Sie를 쓰고 질문 형식으로 부탁해요.' },
    { t: 'fix', q: 'Am Montag ich bin wieder da.', a: ['Am Montag bin ich wieder da.'], e: 'Am Montag가 첫 자리면 동사 bin이 두 번째예요.' },
    { t: 'mc', q: '반격식 이메일에 가장 알맞은 끝인사는?', o: ['Tschüss!', 'Viele Grüße', 'Hochachtungsvoll'], a: 1, e: 'Tschüss는 친구에게, Hochachtungsvoll은 아주 딱딱한 공문서에 써요.' }
  ],
  aufgabe: {
    lead: 'Sie sind krank und können morgen nicht zum Deutschkurs kommen. Schreiben Sie Ihrer Kursleiterin Frau Wagner eine E-Mail.',
    punkte: ['Entschuldigen Sie sich und sagen Sie, warum Sie nicht kommen.', 'Fragen Sie nach den Hausaufgaben.', 'Wann kommen Sie wieder?'],
    close: 'Schreiben Sie 40–60 Wörter.',
    ko: {
      lead: '아파서 내일 독일어 수업에 갈 수 없어요. 담당 선생님 바그너 선생님께 이메일을 쓰세요.',
      punkte: ['사과하고 왜 못 오는지 말하세요.', '숙제를 물어보세요.', '언제 다시 오나요?'],
      close: '40–60단어로 쓰세요.'
    }
  },
  check: ['Liebe Frau Wagner,로 시작했어요.', '결석 이유를 썼어요.', '숙제를 물어보거나 부탁했어요.', '다시 오는 날을 썼어요.', '처음부터 끝까지 Sie로 썼어요.', 'zum, beim을 바르게 썼어요.'],
  muster: {
    de: [
      'Liebe Frau Wagner,',
      'leider kann ich morgen nicht zum Kurs kommen. Ich bin krank und habe Fieber. Gestern war ich schon beim Arzt.',
      'Welche Hausaufgaben haben wir? Können Sie mir bitte die Seiten schicken? Ich mache die Aufgaben zu Hause. Am Montag bin ich wieder da.',
      'Viele Grüße\nSeojun Lee'
    ],
    ko: [
      '바그너 선생님께,',
      '아쉽지만 내일 수업에 갈 수 없어요. 아프고 열이 나요. 어제 이미 병원에 다녀왔어요.',
      '숙제는 무엇인가요? 교재 쪽수를 보내 주실 수 있을까요? 숙제는 집에서 할게요. 월요일에는 다시 수업에 나갈게요.',
      '안녕히 계세요.\n이서준 드림'
    ],
    notes: [
      { de: 'leider kann ich …', ko: 'leider가 첫 자리라 동사 kann이 두 번째예요. 부르는 말 다음 줄이라 소문자로 시작해요.' },
      { de: 'Gestern war ich schon beim Arzt.', ko: 'sein은 현재완료보다 과거형 war를 더 자주 써요.' },
      { de: 'Welche Hausaufgaben …?', ko: 'welche는 여러 개 가운데 어느 것인지 물을 때 써요.' },
      { de: 'Viele Grüße', ko: '반격식 이메일에 알맞은 끝인사예요.' }
    ]
  }
},
{
  id: 'a2-03', level: 'A2', no: 3,
  title: 'Danke für das Geschenk!', titleKo: '선물에 고맙다고 답장하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 유형',
  time: 15, words: [40, 60],
  intro: '생일 선물을 보내 준 친구에게 고맙다는 이메일을 써요. 고마움을 전하고, 선물이 왜 마음에 드는지 weil로 이유를 말하고, 만나자고 제안해요.',
  goals: ['danken, gefallen과 함께 3격(mir, dir)을 써요', 'weil 문장에서 동사를 끝에 둬요', 'Wollen wir …?로 만남을 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Sophie,' },
    { de: 'Dank', ko: '고마움', ex: 'vielen Dank für dein Geschenk!' },
    { de: 'Freude und Grund', ko: '마음에 드는 이유', ex: 'Der Schal gefällt mir sehr, weil Blau meine Lieblingsfarbe ist.' },
    { de: 'Bericht', ko: '생일 이야기', ex: 'Meine Feier war schön, aber du hast uns gefehlt.' },
    { de: 'Vorschlag', ko: '만남 제안', ex: 'Wollen wir uns nächste Woche treffen?' },
    { de: 'Gruß', ko: '끝인사', ex: 'Liebe Grüße / Junho' }
  ],
  tipps: [
    'danken, gefallen, schmecken 뒤에는 3격이 와요. Ich danke dir. Der Schal gefällt mir.',
    'gefallen은 선물이 주어예요. 선물이 하나면 Der Schal gefällt mir, 여러 개면 Die Blumen gefallen mir.',
    'weil 뒤에서는 동사가 문장 끝으로 가요. …, weil Blau meine Lieblingsfarbe ist.',
    '고맙다는 말만 쓰면 글이 짧아요. 선물을 어떻게 쓰고 있는지 한 문장을 더하세요. Ich trage ihn jeden Tag.'
  ],
  fehler: [
    { f: 'Ich danke dich für das Geschenk.', r: 'Ich danke dir für das Geschenk.', e: 'danken 뒤에는 3격 dir가 와요.' },
    { f: 'Ich gefalle den Schal.', r: 'Der Schal gefällt mir.', e: 'gefallen은 마음에 드는 물건이 주어이고, 사람은 3격이에요.' },
    { f: 'Danke für dem Buch!', r: 'Danke für das Buch!', e: 'für 뒤에는 4격이 와요.' },
    { f: 'Ich freue mich, weil ich mag Schokolade.', r: 'Ich freue mich, weil ich Schokolade mag.', e: 'weil 문장에서는 동사 mag이 끝으로 가요.' }
  ],
  redemittel: [
    { g: '고마움 전하기', items: [['Vielen Dank für dein Geschenk!', '선물 정말 고마워요!'], ['Ich danke dir für das Paket.', '소포 고마워요.'], ['Ich habe mich sehr über das Buch gefreut.', '책을 받고 정말 기뻤어요.'], ['Das ist sehr lieb von dir.', '마음 써 줘서 고마워요.']] },
    { g: '마음에 든다고 말하기', items: [['Der Schal gefällt mir sehr.', '목도리가 정말 마음에 들어요.'], ['Die Farbe ist wunderschön.', '색이 정말 예뻐요.'], ['Die Schokolade schmeckt mir sehr gut.', '초콜릿이 아주 맛있어요.'], ['Ich trage ihn jeden Tag.', '날마다 하고 다녀요.']] },
    { g: '이유 말하기', items: [['…, weil Blau meine Lieblingsfarbe ist.', '파란색이 제가 가장 좋아하는 색이라서요.'], ['…, weil ich gern lese.', '책 읽기를 좋아해서요.'], ['Das kann ich gut gebrauchen.', '저한테 꼭 필요한 물건이에요.']] },
    { g: '생일 이야기', items: [['Meine Feier war sehr schön.', '생일 파티는 정말 즐거웠어요.'], ['Wir haben zusammen gegessen und gefeiert.', '같이 밥을 먹고 축하했어요.'], ['Schade, dass du nicht da warst.', '오지 못해서 아쉬웠어요.'], ['Du hast uns gefehlt.', '없어서 허전했어요.']] },
    { g: '만남 제안하기', items: [['Wollen wir uns nächste Woche treffen?', '다음 주에 만날까요?'], ['Hast du am Samstag Zeit?', '토요일에 시간 있어요?'], ['Ich lade dich zum Kaffee ein.', '제가 커피 살게요.']] },
    { g: '끝인사', items: [['Liebe Grüße', '안부를 전해요'], ['Bis bald!', '곧 만나요!']] }
  ],
  uebung: [
    { t: 'mc', q: 'Ich danke ___ für das Geschenk.', o: ['dich', 'dir', 'du'], a: 1, e: 'danken 뒤에는 3격이 와요. du의 3격은 dir예요.' },
    { t: 'fill', q: 'Der Schal ___ mir sehr. (gefallen)', a: ['gefällt'], e: '주어 der Schal이 단수라서 gefällt예요. a가 ä로 바뀌어요.' },
    { t: 'fill', q: 'Vielen Dank ___ das Buch!', a: ['für'], e: '고마운 대상은 für + 4격으로 말해요.' },
    { t: 'fix', q: 'Ich freue mich, weil ich mag Schokolade.', a: ['Ich freue mich, weil ich Schokolade mag.'], e: 'weil 문장에서는 동사가 끝에 와요.' },
    { t: 'mc', q: 'Ich habe mich sehr ___ dein Geschenk gefreut.', o: ['auf', 'über', 'für'], a: 1, e: '이미 받은 것에 기뻐할 때는 sich freuen über예요. auf는 앞으로 올 일을 기다릴 때 써요.' },
    { t: 'fill', q: 'Die Blumen ___ mir sehr gut. (gefallen)', a: ['gefallen'], e: '주어 die Blumen이 복수라서 gefallen이에요.' }
  ],
  aufgabe: {
    lead: 'Sie hatten Geburtstag. Ihre Freundin Sophie konnte nicht kommen, aber sie hat Ihnen ein Geschenk geschickt. Schreiben Sie Sophie eine E-Mail.',
    punkte: ['Bedanken Sie sich für das Geschenk.', 'Warum gefällt Ihnen das Geschenk?', 'Schlagen Sie ein Treffen vor.'],
    close: 'Schreiben Sie 40–60 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '얼마 전이 생일이었어요. 친구 조피는 오지 못했지만 선물을 보내 줬어요. 조피에게 이메일을 쓰세요.',
      punkte: ['선물에 고맙다고 말하세요.', '선물이 왜 마음에 드나요?', '만나자고 제안하세요.'],
      close: '40–60단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Liebe Sophie,로 시작했어요.', '선물에 고맙다고 썼어요.', '마음에 드는 이유를 weil로 썼어요.', '만나자고 제안했어요.', 'danken, gefallen 뒤에 3격을 썼어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Liebe Sophie,',
      'vielen Dank für dein Geschenk! Ich habe mich sehr über das Paket gefreut. Der Schal gefällt mir sehr, weil Blau meine Lieblingsfarbe ist. Ich trage ihn jeden Tag.',
      'Meine Feier war schön, aber du hast uns gefehlt. Wollen wir uns nächste Woche treffen? Ich lade dich zum Kaffee ein.',
      'Liebe Grüße\nJunho'
    ],
    ko: [
      '조피에게,',
      '선물 정말 고마워요! 소포를 받고 무척 기뻤어요. 목도리가 정말 마음에 들어요. 파란색이 제가 가장 좋아하는 색이라서요. 날마다 하고 다녀요.',
      '생일 파티는 즐거웠지만 조피가 없어서 허전했어요. 다음 주에 만날까요? 제가 커피 살게요.',
      '안부를 전하며,\n준호'
    ],
    notes: [
      { de: 'vielen Dank für dein Geschenk!', ko: 'für 뒤는 4격이에요. das Geschenk는 중성이라 dein Geschenk예요.' },
      { de: 'Ich habe mich sehr über das Paket gefreut.', ko: 'sich freuen über + 4격은 이미 받은 것에 기뻐할 때 써요.' },
      { de: 'Der Schal gefällt mir sehr, weil Blau meine Lieblingsfarbe ist.', ko: '선물이 주어, 나는 3격 mir예요. weil 문장의 동사 ist는 끝에 왔어요.' },
      { de: 'Ich trage ihn jeden Tag.', ko: 'der Schal을 4격 대명사 ihn으로 받았어요.' },
      { de: 'Wollen wir uns nächste Woche treffen?', ko: 'Wollen wir …?는 「우리 ~할까요?」 하고 제안하는 표현이에요.' }
    ]
  }
},
{
  id: 'a2-04', level: 'A2', no: 4,
  title: 'Ist das Fahrrad noch da?', titleKo: '중고 거래 광고에 문의하기',
  type: 'Anfrage auf eine Anzeige', typeKo: '광고 문의 메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 유형',
  time: 15, words: [40, 60],
  intro: '중고 자전거 광고를 보고 판매자에게 문의하는 이메일을 써요. 모르는 사람에게 쓰는 글이라 Sie로 쓰고, 물건에 대해 묻고 보러 갈 시간을 제안해요.',
  goals: ['모르는 판매자에게 Sie와 Ihr로 써요', 'sich interessieren für로 관심을 말해요', '물건의 상태를 묻는 질문을 만들어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrter Herr Braun,' },
    { de: 'Grund', ko: '메일을 쓰는 이유', ex: 'ich habe Ihre Anzeige im Internet gelesen und interessiere mich für das Fahrrad.' },
    { de: 'Fragen', ko: '질문', ex: 'Wie alt ist das Fahrrad? Funktioniert das Licht?' },
    { de: 'Termin', ko: '보러 갈 시간', ex: 'Kann ich das Fahrrad am Samstag ansehen?' },
    { de: 'Dank', ko: '감사', ex: 'Vielen Dank für Ihre Antwort!' },
    { de: 'Gruß', ko: '끝인사', ex: 'Mit freundlichen Grüßen / Sena Park' }
  ],
  tipps: [
    '광고를 낸 사람은 모르는 사람이에요. du가 아니라 Sie, dein이 아니라 Ihr로 써요. Ihr, Ihre는 항상 대문자로 시작해요.',
    '이름을 알면 Sehr geehrter Herr Braun, / Sehr geehrte Frau Braun,으로 불러요. 조금 가볍게 Guten Tag, Herr Braun,이라고 써도 돼요.',
    '관심이 있다고 할 때는 sich interessieren für + 4격을 써요. Ich interessiere mich für das Fahrrad.',
    '물건은 성에 맞는 대명사로 받아요. das Fahrrad → es, der Tisch → er, die Lampe → sie.'
  ],
  fehler: [
    { f: 'Ich habe deine Anzeige gelesen.', r: 'Ich habe Ihre Anzeige gelesen.', e: '모르는 사람에게는 Sie를 쓰니까 소유관사도 Ihre예요.' },
    { f: 'Ich interessiere mich an das Fahrrad.', r: 'Ich interessiere mich für das Fahrrad.', e: 'sich interessieren은 für와 함께 써요.' },
    { f: 'Wie alt ist der Fahrrad?', r: 'Wie alt ist das Fahrrad?', e: 'Fahrrad는 중성 명사예요.' },
    { f: 'Kann ich ansehen das Fahrrad am Samstag?', r: 'Kann ich das Fahrrad am Samstag ansehen?', e: 'kann과 함께 쓰는 원형 ansehen은 문장 끝에 와요.' }
  ],
  redemittel: [
    { g: '시작하기', items: [['Ich habe Ihre Anzeige im Internet gelesen.', '인터넷에서 올리신 광고를 읽었어요.'], ['Ich interessiere mich für das Fahrrad.', '자전거에 관심이 있어요.'], ['Ist das Fahrrad noch da?', '자전거가 아직 있나요?'], ['Ist es noch zu haben?', '아직 살 수 있나요?']] },
    { g: '물건에 대해 묻기', items: [['Wie alt ist das Fahrrad?', '자전거는 몇 년 됐나요?'], ['Funktioniert das Licht?', '전조등은 잘 켜지나요?'], ['Ist etwas kaputt?', '고장 난 데가 있나요?'], ['Sind 80 Euro auch möglich?', '80유로에도 될까요?']] },
    { g: '약속 잡기', items: [['Kann ich das Fahrrad am Samstag ansehen?', '토요일에 자전거를 보러 가도 될까요?'], ['Ich habe ab 14 Uhr Zeit.', '오후 2시부터 시간이 돼요.'], ['Wann haben Sie Zeit?', '언제 시간이 되시나요?'], ['Wo kann ich das Fahrrad abholen?', '자전거는 어디에서 받으면 되나요?']] },
    { g: '끝맺기', items: [['Vielen Dank für Ihre Antwort!', '답장 미리 감사드려요!'], ['Ich freue mich auf Ihre Antwort.', '답장 기다릴게요.'], ['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'mc', q: '모르는 판매자에게 쓰는 문장으로 알맞은 것은?', o: ['Ich habe deine Anzeige gelesen.', 'Ich habe Ihre Anzeige gelesen.', 'Ich habe ihre Anzeige gelesen.'], a: 1, e: '존칭 Sie의 소유관사 Ihre는 대문자로 써요. 소문자 ihre는 「그녀의, 그들의」예요.' },
    { t: 'fill', q: 'Ich interessiere mich ___ das Fahrrad.', a: ['für'], e: 'sich interessieren für + 4격이에요.' },
    { t: 'fill', q: 'Ich habe Ihre Anzeige im Internet ___. (lesen)', a: ['gelesen'], e: 'lesen의 과거분사는 gelesen이에요. 현재완료는 haben + 과거분사로 만들어요.' },
    { t: 'fix', q: 'Kann ich ansehen das Fahrrad am Samstag?', a: ['Kann ich das Fahrrad am Samstag ansehen?', 'Kann ich am Samstag das Fahrrad ansehen?'], e: '원형 ansehen은 문장 끝에 와요.' },
    { t: 'mc', q: 'Das Fahrrad ist rot. Ist ___ noch da?', o: ['er', 'sie', 'es'], a: 2, e: 'das Fahrrad는 중성이라 es로 받아요.' },
    { t: 'fill', q: 'Wann ___ Sie Zeit? (haben)', a: ['haben'], e: '존칭 Sie와 함께 쓰는 동사는 원형과 모양이 같아요.' }
  ],
  aufgabe: {
    lead: 'Sie suchen ein Fahrrad und lesen im Internet diese Anzeige. Schreiben Sie Herrn Braun eine E-Mail.',
    brief: 'Verkaufe Damenfahrrad, rot, wenig gefahren. 90 Euro.\nThomas Braun, Köln',
    punkte: ['Warum schreiben Sie?', 'Stellen Sie zwei Fragen zum Fahrrad.', 'Wann können Sie das Fahrrad ansehen?'],
    close: 'Schreiben Sie 40–60 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '자전거를 구하고 있는데 인터넷에서 이 광고를 봤어요. 브라운 씨에게 이메일을 쓰세요.',
      brief: '여성용 자전거 팝니다. 빨간색, 거의 타지 않았어요. 90유로.\n토마스 브라운, 쾰른',
      punkte: ['왜 메일을 쓰나요?', '자전거에 대해 두 가지를 물어보세요.', '언제 자전거를 보러 갈 수 있나요?'],
      close: '40–60단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Sehr geehrter Herr Braun,으로 시작했어요.', '광고를 보고 쓴다고 밝혔어요.', '자전거에 대해 두 가지를 물었어요.', '보러 갈 수 있는 때를 썼어요.', '처음부터 끝까지 Sie와 Ihr로 썼어요.', 'Mit freundlichen Grüßen과 이름·성으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrter Herr Braun,',
      'ich habe Ihre Anzeige im Internet gelesen und interessiere mich für das Fahrrad. Ist es noch da? Ich habe zwei Fragen: Wie alt ist das Fahrrad? Und funktioniert das Licht?',
      'Kann ich das Fahrrad am Samstag ansehen? Ich habe ab 14 Uhr Zeit. Vielen Dank für Ihre Antwort!',
      'Mit freundlichen Grüßen\nSena Park'
    ],
    ko: [
      '브라운 님께,',
      '인터넷에서 올리신 광고를 읽었고 자전거에 관심이 있어요. 아직 있나요? 두 가지 질문이 있어요. 자전거는 몇 년 됐나요? 그리고 전조등은 잘 켜지나요?',
      '토요일에 자전거를 보러 가도 될까요? 오후 2시부터 시간이 돼요. 답장 미리 감사드려요!',
      '안녕히 계세요.\n박세나 드림'
    ],
    notes: [
      { de: 'ich habe Ihre Anzeige im Internet gelesen', ko: '현재완료(haben + gelesen)로 이미 한 일을 말해요. Ihre는 대문자예요.' },
      { de: 'interessiere mich für das Fahrrad', ko: 'sich interessieren für + 4격이에요. 주어가 ich라서 재귀대명사는 mich예요.' },
      { de: 'Ist es noch da?', ko: 'das Fahrrad를 es로 받았어요. noch da는 「아직 남아 있다」는 뜻이에요.' },
      { de: 'Ich habe zwei Fragen: …', ko: '질문이 몇 개인지 먼저 말하면 읽는 사람이 답하기 쉬워요.' },
      { de: 'Ich habe ab 14 Uhr Zeit.', ko: '「ab + 시각」은 「~부터」예요.' }
    ]
  }
},
{
  id: 'a2-05', level: 'A2', no: 5,
  title: 'Wollen wir einen Ausflug machen?', titleKo: '친구들에게 나들이 제안하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 유형',
  time: 15, words: [40, 60],
  intro: '친구 두 명에게 주말 나들이를 제안하는 이메일을 써요. 여러 명에게 쓰는 글이라 ihr로 쓰고, 어디로 가는지, 언제 어디서 만나는지, 무엇을 가져오는지 알려요.',
  goals: ['여러 친구에게 ihr로 써요', 'Wollen wir …?로 제안해요', '가는 곳을 an den See, in die Berge, nach Potsdam처럼 말해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Mia, hallo Jonas,' },
    { de: 'Vorschlag', ko: '제안', ex: 'Wollen wir einen Ausflug an den See machen?' },
    { de: 'Programm', ko: '할 일', ex: 'Dort können wir schwimmen und grillen.' },
    { de: 'Treffpunkt', ko: '만나는 시간과 장소', ex: 'Wir treffen uns um 9 Uhr am Bahnhof.' },
    { de: 'Mitbringen', ko: '가져올 것', ex: 'Bringt bitte Badesachen mit!' },
    { de: 'Bitte um Antwort und Gruß', ko: '답장 부탁과 끝인사', ex: 'Schreibt mir bitte bis Donnerstag. / Viele Grüße / Dahye' }
  ],
  tipps: [
    '친구 여러 명에게는 ihr를 써요. 동사는 -t로 끝나요. Habt ihr Zeit? Kommt ihr mit?',
    'ihr에게 하는 명령문은 ihr 형태에서 ihr만 빼면 돼요. Bringt Getränke mit! Schreibt mir!',
    '「어디로」는 4격이에요. an den See, in die Berge, in den Park. 도시 이름 앞에는 nach를 써요. nach Potsdam.',
    '「어디에서」는 3격이에요. am See, in den Bergen, am Bahnhof. 만나는 장소는 3격으로 말해요.'
  ],
  fehler: [
    { f: 'Wollen wir fahren an den See?', r: 'Wollen wir an den See fahren?', e: 'wollen과 함께 쓰는 원형 fahren은 문장 끝에 와요.' },
    { f: 'Wir fahren an dem See.', r: 'Wir fahren an den See.', e: '「호수로」 가는 방향은 4격 an den See예요. am See는 「호숫가에서」예요.' },
    { f: 'Wir fahren zu Potsdam.', r: 'Wir fahren nach Potsdam.', e: '도시 이름 앞에는 nach를 써요.' },
    { f: 'Mia und Jonas, bring bitte Getränke mit!', r: 'Mia und Jonas, bringt bitte Getränke mit!', e: '여러 명에게 하는 명령문은 -t로 끝나요.' }
  ],
  redemittel: [
    { g: '제안하기', items: [['Habt ihr am Samstag Zeit?', '토요일에 시간 있어요?'], ['Wollen wir einen Ausflug machen?', '우리 나들이 갈까요?'], ['Ich habe eine Idee: Wir fahren an den See.', '좋은 생각이 있어요. 호수로 가요.'], ['Kommt ihr mit?', '같이 갈래요?']] },
    { g: '가는 곳과 할 일', items: [['Wir fahren an den See.', '호수로 가요.'], ['Wir fahren in die Berge.', '산으로 가요.'], ['Wir fahren nach Potsdam.', '포츠담으로 가요.'], ['Dort können wir schwimmen und grillen.', '거기서 수영하고 바비큐를 할 수 있어요.']] },
    { g: '만나는 시간과 장소', items: [['Wir treffen uns um 9 Uhr am Bahnhof.', '아침 9시에 역에서 만나요.'], ['Wir fahren mit dem Zug.', '기차를 타고 가요.'], ['Die Fahrt dauert eine Stunde.', '가는 데 한 시간 걸려요.']] },
    { g: '가져올 것', items: [['Bringt bitte Badesachen mit!', '수영 준비물을 가져오세요!'], ['Ich bringe Würstchen und Getränke mit.', '저는 소시지와 음료를 가져갈게요.'], ['Vergesst die Sonnencreme nicht!', '선크림 잊지 마세요!']] },
    { g: '답장 부탁하고 끝맺기', items: [['Schreibt mir bitte bis Donnerstag.', '목요일까지 답장해 주세요.'], ['Ich freue mich auf euch!', '만날 날이 기다려져요!'], ['Viele Grüße', '안부를 전해요']] }
  ],
  uebung: [
    { t: 'fix', q: 'Wollen wir fahren an den See?', a: ['Wollen wir an den See fahren?'], e: '원형 fahren은 문장 끝에 와요.' },
    { t: 'mc', q: 'Am Samstag fahren wir ___.', o: ['am See', 'an den See', 'in dem See'], a: 1, e: '「호수로」 가는 방향은 an + 4격이에요. am See는 「호숫가에서」라는 위치예요.' },
    { t: 'fill', q: 'Wir fahren ___ Potsdam.', a: ['nach'], e: '도시 이름 앞에는 nach를 써요.' },
    { t: 'fill', q: 'Wann ___ ihr Zeit? (haben)', a: ['habt'], e: 'ihr와 함께 쓰는 haben은 habt예요.' },
    { t: 'mc', q: '친구 두 명에게 부탁하는 문장은?', o: ['Bring bitte Getränke mit!', 'Bringt bitte Getränke mit!', 'Bringen bitte Getränke mit!'], a: 1, e: '여러 친구(ihr)에게 하는 명령문은 Bringt …!예요. Bring …!은 한 명(du)에게 써요.' },
    { t: 'fill', q: 'Wir treffen ___ um 9 Uhr am Bahnhof.', a: ['uns'], e: 'sich treffen은 재귀동사예요. wir의 재귀대명사는 uns예요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten am Samstag mit Ihren Freunden Mia und Jonas einen Ausflug machen. Schreiben Sie den beiden eine E-Mail.',
    punkte: ['Wohin möchten Sie fahren?', 'Wann und wo treffen Sie sich?', 'Was sollen Mia und Jonas mitbringen?'],
    close: 'Schreiben Sie 40–60 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '토요일에 친구 미아, 요나스와 나들이를 가고 싶어요. 두 사람에게 이메일을 쓰세요.',
      punkte: ['어디로 가고 싶나요?', '언제 어디서 만나나요?', '미아와 요나스는 무엇을 가져와야 하나요?'],
      close: '40–60단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['두 친구를 부르는 말로 시작했어요.', '어디로 가는지 썼어요.', '만나는 시간과 장소를 썼어요.', '가져올 것을 썼어요.', '처음부터 끝까지 ihr로 썼어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Hallo Mia, hallo Jonas,',
      'habt ihr am Samstag Zeit? Das Wetter wird schön. Wollen wir einen Ausflug an den See machen? Dort können wir schwimmen und grillen.',
      'Wir treffen uns um 9 Uhr am Bahnhof und fahren mit dem Zug. Bringt bitte Badesachen mit! Ich bringe Würstchen und Getränke mit. Schreibt mir bitte bis Donnerstag.',
      'Viele Grüße\nDahye'
    ],
    ko: [
      '미아, 요나스에게,',
      '토요일에 시간 있어요? 날씨가 좋을 거예요. 우리 호수로 나들이 갈까요? 거기서 수영도 하고 바비큐도 할 수 있어요.',
      '아침 9시에 역에서 만나서 기차를 타고 가요. 수영 준비물을 가져오세요! 저는 소시지와 음료를 가져갈게요. 목요일까지 답장해 주세요.',
      '안부를 전하며,\n다혜'
    ],
    notes: [
      { de: 'habt ihr am Samstag Zeit?', ko: '여러 친구에게 묻는 질문이라 habt ihr예요.' },
      { de: 'Wollen wir einen Ausflug an den See machen?', ko: 'Wollen wir …?로 제안해요. 「호수로」는 방향이라 4격 an den See예요.' },
      { de: 'Wir treffen uns um 9 Uhr am Bahnhof', ko: '만나는 장소는 위치라서 3격 am Bahnhof예요.' },
      { de: 'Bringt bitte Badesachen mit!', ko: 'ihr에게 하는 명령문이에요. mitbringen의 mit은 끝으로 가요.' },
      { de: 'Ich bringe Würstchen und Getränke mit.', ko: '내가 무엇을 가져가는지도 알리면 준비물이 겹치지 않아요.' }
    ]
  }
},

{
  id: 'a2-06', level: 'A2', no: 6,
  title: 'Ich komme später!', titleKo: '늦는다고 알리는 문자 쓰기',
  type: 'SMS', typeKo: '문자 메시지',
  exam: 'Goethe-Zertifikat A2 쓰기 Teil 1(SMS)과 같은 유형',
  time: 10, words: [20, 30],
  intro: '약속에 늦는다고 친구에게 알리는 문자를 써요. 20–30단어 안에 사과, 이유, 새 시간이나 장소를 모두 담는 연습을 해요.',
  goals: ['짧은 글 안에 요구 사항 세 가지를 모두 써요', 'weil 문장에서 동사를 끝에 둬요', 'zu spät, Verspätung, erst um … 같은 표현을 익혀요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Anna,' },
    { de: 'Entschuldigung', ko: '사과', ex: 'entschuldige, ich komme leider zu spät,' },
    { de: 'Grund', ko: '이유', ex: 'weil mein Bus Verspätung hat.' },
    { de: 'Neue Zeit', ko: '새 시간', ex: 'Ich bin erst um halb acht da.' },
    { de: 'Neuer Ort', ko: '새 장소', ex: 'Wartest du im Café neben dem Kino?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Bis gleich / Dami' }
  ],
  tipps: [
    '문자는 20–30단어예요. 요구 사항 하나에 한 문장이면 충분해요.',
    'weil 다음에는 동사가 맨 끝에 와요. …, weil mein Bus Verspätung hat.',
    '「늦게 가요」는 Ich komme zu spät. 또는 Ich komme später.로 써요. spät만 쓰면 뜻이 달라져요.',
    '곧 만날 사람에게는 Bis gleich! 또는 Bis später!로 끝내요.'
  ],
  fehler: [
    { f: 'Ich komme zu spät, weil mein Bus hat Verspätung.', r: 'Ich komme zu spät, weil mein Bus Verspätung hat.', e: 'weil 문장에서는 동사 hat이 맨 끝에 와요.' },
    { f: 'Ich bin zu spät kommen.', r: 'Ich komme zu spät.', e: '「늦게 가요」는 현재형 Ich komme zu spät.로 써요.' },
    { f: 'Ich bin um halb acht dort erst.', r: 'Ich bin erst um halb acht da.', e: 'erst(~에야)는 시각 앞에 써요.' },
    { f: 'Wartest du in Café?', r: 'Wartest du im Café?', e: 'das Café이므로 in dem을 줄인 im을 써요.' }
  ],
  redemittel: [
    { g: '사과하기', items: [['Entschuldige, ich komme leider zu spät.', '미안해요, 아쉽지만 늦어요.'], ['Tut mir leid, ich schaffe es nicht pünktlich.', '미안해요, 제시간에 못 가요.'], ['Sei bitte nicht böse!', '화내지 말아요!']] },
    { g: '이유 말하기', items: [['Mein Bus hat Verspätung.', '버스가 늦어요.'], ['Ich habe die Bahn verpasst.', '전철을 놓쳤어요.'], ['Ich muss noch länger arbeiten.', '일을 더 해야 해요.'], ['Ich stehe im Stau.', '길이 막혀요.']] },
    { g: '새 시간 말하기', items: [['Ich bin erst um halb acht da.', '7시 반에야 도착해요.'], ['Ich komme 20 Minuten später.', '20분 늦게 가요.'], ['Können wir uns um acht Uhr treffen?', '8시에 만날 수 있을까요?']] },
    { g: '새 장소 말하기', items: [['Wartest du im Café neben dem Kino?', '영화관 옆 카페에서 기다려 줄래요?'], ['Treffen wir uns vor dem Eingang?', '입구 앞에서 만날까요?'], ['Geh schon rein, ich komme nach.', '먼저 들어가요, 뒤따라 갈게요.']] },
    { g: '끝인사', items: [['Bis gleich!', '곧 만나요!'], ['Bis später!', '나중에 만나요!']] }
  ],
  uebung: [
    { t: 'fix', q: 'Ich komme zu spät, weil mein Bus hat Verspätung.', a: ['Ich komme zu spät, weil mein Bus Verspätung hat.'], e: 'weil 문장에서는 동사가 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich habe die Bahn ___. (verpassen)', a: ['verpasst'], e: 'verpassen의 과거분사는 verpasst예요. ver-로 시작하는 동사에는 ge-가 붙지 않아요.' },
    { t: 'mc', q: '「7시 반에야 도착해요」로 알맞은 문장은?', o: ['Ich bin nur um halb acht da.', 'Ich bin erst um halb acht da.', 'Ich bin schon um halb acht da.'], a: 1, e: '예상보다 늦은 시각은 erst로 말해요. schon은 「벌써」예요.' },
    { t: 'fill', q: 'Wartest du ___ Café neben dem Kino?', a: ['im'], e: 'das Café, 어디에서 기다리는지이므로 in dem = im이에요.' },
    { t: 'mc', q: '곧 만날 친구에게 보내는 문자의 끝인사로 알맞은 것은?', o: ['Mit freundlichen Grüßen', 'Bis gleich!', 'Hochachtungsvoll'], a: 1, e: '곧 만날 때는 Bis gleich!가 자연스러워요.' },
    { t: 'fill', q: 'Können wir ___ um acht Uhr treffen?', a: ['uns'], e: 'sich treffen은 재귀동사예요. wir의 재귀대명사는 uns예요.' }
  ],
  aufgabe: {
    lead: 'Sie sind um 19 Uhr mit Ihrer Freundin Anna vor dem Kino verabredet, aber Sie kommen zu spät. Schreiben Sie Anna eine SMS.',
    punkte: ['Entschuldigen Sie sich, dass Sie zu spät kommen.', 'Schreiben Sie, warum.', 'Nennen Sie eine neue Uhrzeit oder einen neuen Ort für das Treffen.'],
    close: 'Schreiben Sie 20–30 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '저녁 7시에 영화관 앞에서 친구 안나와 만나기로 했는데 늦어요. 안나에게 문자를 쓰세요.',
      punkte: ['늦는 것을 사과하세요.', '왜 늦는지 쓰세요.', '만날 새 시간이나 새 장소를 알려 주세요.'],
      close: '20–30단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['사과하는 말을 썼어요.', '늦는 이유를 썼어요.', '새 시간이나 새 장소를 썼어요.', 'weil 문장에서 동사가 맨 끝에 있어요.', '20–30단어로 썼어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Hallo Anna,',
      'entschuldige, ich komme leider zu spät, weil mein Bus Verspätung hat. Ich bin erst um halb acht da. Wartest du im Café neben dem Kino?',
      'Bis gleich\nDami'
    ],
    ko: [
      '안나, 안녕하세요.',
      '미안해요, 버스가 늦어서 아쉽지만 늦어요. 7시 반에야 도착해요. 영화관 옆 카페에서 기다려 줄래요?',
      '곧 만나요.\n다미'
    ],
    notes: [
      { de: 'entschuldige, ich komme leider zu spät', ko: 'entschuldige는 du에게 하는 사과예요. Sie에게는 Entschuldigen Sie를 써요.' },
      { de: '…, weil mein Bus Verspätung hat.', ko: 'weil 문장이라 동사 hat이 맨 끝이에요. weil 앞에는 쉼표를 찍어요.' },
      { de: 'Ich bin erst um halb acht da.', ko: 'halb acht는 7시 반이에요. erst는 예상보다 늦다는 뜻을 더해요.' },
      { de: 'Wartest du im Café neben dem Kino?', ko: '새 장소를 질문으로 제안했어요. neben + 3격(어디에)이에요.' }
    ]
  }
},
{
  id: 'a2-07', level: 'A2', no: 7,
  title: 'Antwort auf die Einladung der Chefin', titleKo: '상사의 초대에 답장하기',
  type: 'Halbformelle E-Mail', typeKo: '반격식 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기 Teil 2와 같은 유형',
  time: 15, words: [35, 50],
  intro: '상사가 보낸 초대에 고맙다고 하고, 가겠다고 알리고, 궁금한 것을 묻는 이메일을 써요. Sie로 쓰는 A2 시험 Teil 2의 대표 과제예요.',
  goals: ['Sehr geehrte Frau …로 시작하고 Sie로 써요', 'Vielen Dank für + 4격으로 고마움을 말해요', 'Darf ich …?, Soll ich …?로 정중하게 물어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Frau Sommer,' },
    { de: 'Dank', ko: '감사', ex: 'vielen Dank für die Einladung zum Sommerfest.' },
    { de: 'Zusage', ko: '가겠다는 말', ex: 'Ich komme sehr gern.' },
    { de: 'Frage', ko: '질문', ex: 'Darf ich meinen Mann mitbringen?' },
    { de: 'Angebot', ko: '제안', ex: 'Soll ich einen Salat oder einen Kuchen machen?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Mit freundlichen Grüßen / Hana Choi' }
  ],
  tipps: [
    '상사에게는 이름을 알아도 Sie로 써요. Sehr geehrte Frau Sommer, / Sehr geehrter Herr Sommer,',
    'Darf ich …?는 허락을, Soll ich …?는 상대가 원하는지를 묻는 말이에요.',
    'mitbringen은 분리동사지만 dürfen, sollen과 함께 쓰면 문장 끝에 붙여 써요. Darf ich … mitbringen?',
    'Teil 2는 30–40단어가 기준이에요. 요구 사항마다 한두 문장을 쓰세요.'
  ],
  fehler: [
    { f: 'Sehr geehrte Herr Sommer,', r: 'Sehr geehrter Herr Sommer,', e: '남자에게는 geehrter, 여자에게는 geehrte예요.' },
    { f: 'Vielen Dank für der Einladung.', r: 'Vielen Dank für die Einladung.', e: 'für 뒤는 4격이에요. die Einladung은 4격에서도 die예요.' },
    { f: 'Darf ich mitbringen meinen Mann?', r: 'Darf ich meinen Mann mitbringen?', e: '화법조동사와 함께 쓰는 원형은 문장 맨 끝에 와요.' },
    { f: 'Ich komme sehr gern zu Ihre Party.', r: 'Ich komme sehr gern zu Ihrer Party.', e: 'zu 뒤는 3격이에요. die Party의 3격은 Ihrer Party예요.' }
  ],
  redemittel: [
    { g: '감사하기', items: [['Vielen Dank für die Einladung.', '초대해 주셔서 감사합니다.'], ['Ich habe mich sehr über Ihre Einladung gefreut.', '초대를 받고 무척 기뻤습니다.'], ['Das ist sehr nett von Ihnen.', '정말 친절하세요.']] },
    { g: '가겠다고 말하기', items: [['Ich komme sehr gern.', '기꺼이 가겠습니다.'], ['Natürlich komme ich.', '물론 가겠습니다.'], ['Ich freue mich schon auf das Fest.', '벌써 잔치가 기대됩니다.']] },
    { g: '허락 구하기', items: [['Darf ich meinen Mann mitbringen?', '남편을 데려가도 될까요?'], ['Darf ich meine Kinder mitbringen?', '아이들을 데려가도 될까요?'], ['Kann ich etwas später kommen?', '조금 늦게 가도 될까요?']] },
    { g: '도움 제안하기', items: [['Soll ich einen Salat machen?', '샐러드를 만들어 갈까요?'], ['Ich möchte etwas zum Essen mitbringen.', '먹을 것을 가져가고 싶습니다.'], ['Kann ich Ihnen helfen?', '도와드릴까요?'], ['Brauchen Sie noch Getränke?', '음료가 더 필요하신가요?']] },
    { g: '끝인사', items: [['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)'], ['Viele Grüße', '안부를 전합니다 (조금 편한 끝인사)']] }
  ],
  uebung: [
    { t: 'mc', q: 'Herr Sommer에게 쓸 때 알맞은 부르는 말은?', o: ['Sehr geehrte Herr Sommer,', 'Sehr geehrter Herr Sommer,', 'Lieber Sommer,'], a: 1, e: '남자에게는 Sehr geehrter Herr + 성으로 써요.' },
    { t: 'fill', q: 'Vielen Dank ___ die Einladung.', a: ['für'], e: '고마운 이유는 für + 4격으로 말해요.' },
    { t: 'fix', q: 'Darf ich mitbringen meinen Mann?', a: ['Darf ich meinen Mann mitbringen?'], e: '원형 mitbringen은 문장 맨 끝에 와요.' },
    { t: 'mc', q: '「샐러드를 만들어 갈까요?」로 알맞은 문장은?', o: ['Muss ich einen Salat machen?', 'Soll ich einen Salat machen?', 'Will ich einen Salat machen?'], a: 1, e: '상대가 원하는지 물을 때는 Soll ich …?를 써요.' },
    { t: 'fill', q: 'Ich freue mich schon ___ das Fest.', a: ['auf'], e: '앞으로 올 일을 기대할 때는 sich freuen auf + 4격이에요.' },
    { t: 'fill', q: 'Ich komme gern zu ___ Party. (Ihr)', a: ['Ihrer'], e: 'zu + 3격이에요. die Party의 3격이라 Ihrer가 돼요.' }
  ],
  aufgabe: {
    lead: 'Ihre Chefin, Frau Sommer, macht ein Sommerfest in ihrem Garten und hat Sie eingeladen. Schreiben Sie Frau Sommer eine E-Mail.',
    punkte: ['Bedanken Sie sich und schreiben Sie, dass Sie kommen.', 'Fragen Sie, ob Sie jemanden mitbringen dürfen.', 'Fragen Sie, was Sie mitbringen sollen.'],
    close: 'Schreiben Sie 35–50 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '상사인 좀머 씨가 정원에서 여름 잔치를 열고 여러분을 초대했어요. 좀머 씨에게 이메일을 쓰세요.',
      punkte: ['고맙다고 하고, 가겠다고 쓰세요.', '누군가를 데려가도 되는지 물어보세요.', '무엇을 가져가면 좋을지 물어보세요.'],
      close: '35–50단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Sehr geehrte Frau Sommer,로 시작했어요.', '초대에 고맙다고 썼어요.', '가겠다고 썼어요.', '누군가를 데려가도 되는지 물었어요.', '무엇을 가져갈지 물었어요.', '처음부터 끝까지 Sie로 쓰고 Mit freundlichen Grüßen으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Frau Sommer,',
      'vielen Dank für die Einladung zum Sommerfest. Ich komme sehr gern. Darf ich meinen Mann mitbringen? Ich möchte auch etwas zum Essen mitbringen. Soll ich einen Salat oder einen Kuchen machen?',
      'Mit freundlichen Grüßen\nHana Choi'
    ],
    ko: [
      '좀머 씨께,',
      '여름 잔치에 초대해 주셔서 감사합니다. 기꺼이 가겠습니다. 남편을 데려가도 될까요? 먹을 것도 가져가고 싶습니다. 샐러드를 만들어 갈까요, 케이크를 만들어 갈까요?',
      '안녕히 계세요.\n최하나 드림'
    ],
    notes: [
      { de: 'vielen Dank für die Einladung zum Sommerfest.', ko: 'für + 4격, zu + 3격이에요. zum = zu dem.' },
      { de: 'Darf ich meinen Mann mitbringen?', ko: 'dürfen으로 허락을 구해요. 4격 목적어 meinen Mann, 원형은 맨 끝이에요.' },
      { de: 'etwas zum Essen', ko: '「먹을 것」이에요. 동사를 명사로 쓰면 대문자로 시작하고 중성이에요.' },
      { de: 'Soll ich einen Salat oder einen Kuchen machen?', ko: 'Soll ich …?로 상대가 원하는 것을 물었어요. 두 가지를 주면 답하기 쉬워요.' }
    ]
  }
},
{
  id: 'a2-08', level: 'A2', no: 8,
  title: 'Die Heizung ist kaputt', titleKo: '집주인에게 고장 알리기',
  type: 'Halbformelle E-Mail', typeKo: '반격식 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기 Teil 2와 비슷한 유형 · 독일 생활에서 자주 쓰는 메일',
  time: 15, words: [40, 60],
  intro: '집에 고장 난 것이 있을 때 집주인에게 알리고 수리를 부탁하는 이메일을 써요. 무엇이, 언제부터, 어떻게 안 되는지를 정확하게 전해요.',
  goals: ['funktioniert nicht, ist kaputt로 문제를 설명해요', 'seit + 3격으로 언제부터인지 말해요', 'Können Sie bitte …?로 수리를 부탁하고 내가 집에 있는 시간을 알려요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrter Herr Krause,' },
    { de: 'Wer und wo', ko: '누구이고 어디에 사는지', ex: 'ich wohne in der Gartenstraße 12 im zweiten Stock.' },
    { de: 'Problem', ko: '문제', ex: 'Seit Montag funktioniert meine Heizung nicht mehr.' },
    { de: 'Bitte', ko: '부탁', ex: 'Können Sie bitte einen Handwerker schicken?' },
    { de: 'Zeit', ko: '집에 있는 시간', ex: 'Ich bin diese Woche jeden Tag ab 16 Uhr zu Hause.' },
    { de: 'Dank und Gruß', ko: '감사와 끝인사', ex: 'Vielen Dank für Ihre Hilfe. / Mit freundlichen Grüßen' }
  ],
  tipps: [
    '집주인은 집이 여러 채일 수 있어요. 주소와 층을 먼저 써요.',
    'seit 뒤는 3격이에요. seit Montag, seit einer Woche, seit drei Tagen',
    '문제 때문에 무엇이 불편한지 한 문장 더 쓰면 급한 일인지 알 수 있어요. In der Wohnung ist es sehr kalt.',
    '수리 기사가 올 수 있게 내가 집에 있는 시간을 알려 주세요. ab 16 Uhr, am Vormittag'
  ],
  fehler: [
    { f: 'Seit Montag meine Heizung funktioniert nicht mehr.', r: 'Seit Montag funktioniert meine Heizung nicht mehr.', e: 'Seit Montag이 첫 자리에 오면 동사 funktioniert가 두 번째 자리에 와요.' },
    { f: 'Seit eine Woche ist die Heizung kaputt.', r: 'Seit einer Woche ist die Heizung kaputt.', e: 'seit 뒤는 3격이에요. die Woche의 3격은 einer Woche예요.' },
    { f: 'Ich wohne im zweite Stock.', r: 'Ich wohne im zweiten Stock.', e: 'im(in dem) 뒤의 형용사와 서수는 어미 -en을 가져요.' },
    { f: 'Können Sie bitte schicken einen Handwerker?', r: 'Können Sie bitte einen Handwerker schicken?', e: '원형 schicken은 문장 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '누구인지 말하기', items: [['Ich wohne in der Gartenstraße 12 im zweiten Stock.', '가르텐 거리 12번지 3층에 삽니다. (독일의 2층은 한국의 3층)'], ['Ich bin Ihre Mieterin. / Ich bin Ihr Mieter.', '세입자입니다.']] },
    { g: '문제 말하기', items: [['Meine Heizung funktioniert nicht mehr.', '난방이 더는 안 됩니다.'], ['Die Waschmaschine ist kaputt.', '세탁기가 고장 났습니다.'], ['Aus dem Wasserhahn kommt kein warmes Wasser.', '수도꼭지에서 따뜻한 물이 안 나옵니다.'], ['Das Licht im Flur geht nicht.', '복도 불이 안 켜집니다.'], ['In der Wohnung ist es sehr kalt.', '집 안이 무척 춥습니다.']] },
    { g: '언제부터인지 말하기', items: [['seit Montag', '월요일부터'], ['seit drei Tagen', '사흘 전부터'], ['seit einer Woche', '일주일 전부터']] },
    { g: '부탁하기', items: [['Können Sie bitte einen Handwerker schicken?', '수리 기사를 보내 주실 수 있나요?'], ['Könnten Sie das bitte schnell reparieren lassen?', '빨리 수리하게 해 주실 수 있을까요?'], ['Ich bin jeden Tag ab 16 Uhr zu Hause.', '매일 오후 4시부터 집에 있습니다.']] },
    { g: '감사와 끝인사', items: [['Vielen Dank für Ihre Hilfe.', '도와주셔서 감사합니다.'], ['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Seit ___ Woche ist die Heizung kaputt. (eine)', a: ['einer'], e: 'seit + 3격이에요. die Woche의 3격은 einer Woche예요.' },
    { t: 'fill', q: 'Ich wohne im ___ Stock. (zweite)', a: ['zweiten'], e: 'im 뒤에서 서수는 어미 -en을 가져요.' },
    { t: 'mc', q: '「난방이 더는 안 돼요」로 알맞은 문장은?', o: ['Die Heizung funktioniert nicht mehr.', 'Die Heizung funktioniert kein mehr.', 'Die Heizung funktioniert nicht noch.'], a: 0, e: '「더는 ~하지 않다」는 nicht mehr예요.' },
    { t: 'fix', q: 'Können Sie bitte schicken einen Handwerker?', a: ['Können Sie bitte einen Handwerker schicken?'], e: '화법조동사와 함께 쓰는 원형은 문장 맨 끝에 와요.' },
    { t: 'mc', q: '「오후 4시부터」로 알맞은 것은?', o: ['seit 16 Uhr', 'ab 16 Uhr', 'bis 16 Uhr'], a: 1, e: '앞으로의 시작 시점은 ab으로 말해요. seit는 과거에 시작해 지금까지 이어지는 일에 써요.' },
    { t: 'fill', q: 'Aus dem Wasserhahn kommt ___ warmes Wasser.', a: ['kein'], e: '관사 없는 명사는 kein으로 부정해요. das Wasser라서 kein이에요.' }
  ],
  aufgabe: {
    lead: 'Ihre Heizung funktioniert nicht. Schreiben Sie eine E-Mail an Ihren Vermieter, Herrn Krause.',
    punkte: ['Was ist das Problem?', 'Seit wann haben Sie das Problem?', 'Worum bitten Sie? Wann sind Sie zu Hause?'],
    close: 'Schreiben Sie 40–60 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '난방이 안 돼요. 집주인 크라우제 씨에게 이메일을 쓰세요.',
      punkte: ['무엇이 문제인가요?', '언제부터 그런가요?', '무엇을 부탁하나요? 언제 집에 있나요?'],
      close: '40–60단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Sehr geehrter Herr Krause,로 시작했어요.', '주소나 층을 썼어요.', '무엇이 안 되는지 썼어요.', '언제부터인지 seit로 썼어요.', '수리를 부탁하고 집에 있는 시간을 썼어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrter Herr Krause,',
      'ich wohne in der Gartenstraße 12 im zweiten Stock. Seit Montag funktioniert meine Heizung nicht mehr und in der Wohnung ist es sehr kalt.',
      'Können Sie bitte einen Handwerker schicken? Ich bin diese Woche jeden Tag ab 16 Uhr zu Hause. Vielen Dank für Ihre Hilfe.',
      'Mit freundlichen Grüßen\nSeojun Park'
    ],
    ko: [
      '크라우제 씨께,',
      '저는 가르텐 거리 12번지 3층에 삽니다. 월요일부터 난방이 안 되어서 집 안이 무척 춥습니다.',
      '수리 기사를 보내 주실 수 있나요? 이번 주에는 매일 오후 4시부터 집에 있습니다. 도와주셔서 감사합니다.',
      '안녕히 계세요.\n박서준 드림'
    ],
    notes: [
      { de: 'im zweiten Stock', ko: '독일에서는 1층이 Erdgeschoss라서 zweiter Stock은 한국식으로 3층이에요.' },
      { de: 'Seit Montag funktioniert meine Heizung nicht mehr', ko: 'Seit Montag이 첫 자리라 동사가 두 번째예요. 지금도 이어지는 일이라 현재형으로 써요.' },
      { de: '… und in der Wohnung ist es sehr kalt.', ko: '문제 때문에 생긴 불편을 덧붙였어요. 급한 일이라는 것이 전해져요.' },
      { de: 'Können Sie bitte einen Handwerker schicken?', ko: 'Können Sie bitte …?는 정중한 부탁이에요. 원형 schicken이 맨 끝이에요.' },
      { de: 'jeden Tag ab 16 Uhr', ko: 'ab + 시각은 「~부터」예요. 수리 기사가 올 시간을 정하기 쉬워져요.' }
    ]
  }
},
{
  id: 'a2-09', level: 'A2', no: 9,
  title: 'Mein Urlaub an der Ostsee', titleKo: '친구에게 휴가 이야기 전하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 지난 일을 현재완료로 전하는 연습',
  time: 15, words: [40, 60],
  intro: '지난 휴가에 어디에 갔고 무엇을 했는지 친구에게 이메일로 전해요. 현재완료(Perfekt)에서 haben과 sein을 고르는 연습을 해요.',
  goals: ['지난 일을 현재완료로 써요', '이동과 상태 변화 동사는 sein과 함께 써요', 'war, hatte로 날씨와 느낌을 말해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber Felix,' },
    { de: 'Einstieg', ko: '첫 문장', ex: 'wie geht es dir?' },
    { de: 'Wo und mit wem', ko: '어디에, 누구와', ex: 'Ich war letzte Woche mit meiner Schwester an der Ostsee.' },
    { de: 'Aktivitäten', ko: '한 일', ex: 'Wir sind jeden Tag geschwommen und haben viel Fisch gegessen.' },
    { de: 'Bewertung', ko: '느낌', ex: 'Der Urlaub hat mir sehr gefallen.' },
    { de: 'Frage und Gruß', ko: '질문과 끝인사', ex: 'Was hast du in den Ferien gemacht? / Viele Grüße' }
  ],
  tipps: [
    '현재완료는 haben 또는 sein + 과거분사예요. 과거분사는 문장 맨 끝에 와요.',
    '이동(fahren, gehen, fliegen, schwimmen)과 상태 변화(aufstehen, einschlafen), 그리고 sein, bleiben은 sein과 함께 써요.',
    'sein과 haben은 현재완료보다 과거형 war, hatte를 더 많이 써요. Das Wetter war gut.',
    '끝에 친구에게 질문을 하나 하면 답장을 받기 쉬운 이메일이 돼요.'
  ],
  fehler: [
    { f: 'Ich habe nach Rostock gefahren.', r: 'Ich bin nach Rostock gefahren.', e: 'fahren은 이동 동사라서 sein과 함께 써요.' },
    { f: 'Wir haben gegessen viel Fisch.', r: 'Wir haben viel Fisch gegessen.', e: '과거분사 gegessen은 문장 맨 끝에 와요.' },
    { f: 'Der Urlaub hat mich sehr gefallen.', r: 'Der Urlaub hat mir sehr gefallen.', e: 'gefallen은 3격과 함께 써요. ich의 3격은 mir예요.' },
    { f: 'Wir haben eine Radtour gemachen.', r: 'Wir haben eine Radtour gemacht.', e: 'machen은 규칙동사라서 과거분사가 gemacht예요.' }
  ],
  redemittel: [
    { g: '어디에 갔는지 말하기', items: [['Ich war letzte Woche an der Ostsee.', '지난주에 발트해에 있었어요.'], ['Ich bin mit dem Zug nach Rostock gefahren.', '기차를 타고 로스토크에 갔어요.'], ['Wir sind fünf Tage geblieben.', '닷새 동안 있었어요.'], ['Ich war mit meiner Schwester dort.', '언니(여동생)와 함께 갔어요.']] },
    { g: '한 일 말하기', items: [['Wir sind jeden Tag geschwommen.', '매일 수영했어요.'], ['Wir haben viel Fisch gegessen.', '생선을 많이 먹었어요.'], ['Am Mittwoch haben wir eine Radtour gemacht.', '수요일에는 자전거 여행을 했어요.'], ['Ich habe viele Fotos gemacht.', '사진을 많이 찍었어요.']] },
    { g: '날씨와 느낌 말하기', items: [['Das Wetter war leider nicht so gut.', '날씨는 아쉽게도 별로 좋지 않았어요.'], ['Der Urlaub hat mir sehr gefallen.', '휴가가 정말 마음에 들었어요.'], ['Es war wunderschön.', '정말 좋았어요.'], ['Das Hotel war klein, aber gemütlich.', '호텔은 작지만 아늑했어요.']] },
    { g: '질문하기', items: [['Was hast du in den Ferien gemacht?', '방학에 뭐 했어요?'], ['Wie war dein Urlaub?', '휴가는 어땠어요?'], ['Warst du auch am Meer?', '바다에도 갔어요?']] },
    { g: '끝인사', items: [['Viele Grüße', '안부를 전해요'], ['Schreib mir bald!', '곧 답장해요!']] }
  ],
  uebung: [
    { t: 'mc', q: '알맞은 것은? Ich ___ mit dem Zug nach Rostock gefahren.', o: ['habe', 'bin', 'war'], a: 1, e: 'fahren은 이동 동사라서 현재완료를 sein으로 만들어요.' },
    { t: 'fill', q: 'Wir haben viel Fisch ___. (essen)', a: ['gegessen'], e: 'essen의 과거분사는 gegessen이에요.' },
    { t: 'fill', q: 'Wir sind jeden Tag ___. (schwimmen)', a: ['geschwommen'], e: 'schwimmen의 과거분사는 geschwommen이에요. sein과 함께 써요.' },
    { t: 'fix', q: 'Wir haben gemacht eine Radtour.', a: ['Wir haben eine Radtour gemacht.'], e: '과거분사는 문장 맨 끝에 와요.' },
    { t: 'mc', q: '알맞은 것은? Der Urlaub hat ___ sehr gefallen.', o: ['ich', 'mich', 'mir'], a: 2, e: 'gefallen은 3격과 함께 써요.' },
    { t: 'fill', q: 'Das Wetter ___ leider nicht so gut. (sein, 과거)', a: ['war'], e: 'sein의 과거형은 war예요. 현재완료보다 과거형을 더 많이 써요.' }
  ],
  aufgabe: {
    lead: 'Sie waren letzte Woche im Urlaub. Schreiben Sie Ihrem Freund Felix eine E-Mail.',
    punkte: ['Wo waren Sie und mit wem?', 'Was haben Sie dort gemacht?', 'Wie hat Ihnen der Urlaub gefallen?'],
    close: 'Schreiben Sie 40–60 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '지난주에 휴가를 다녀왔어요. 친구 펠릭스에게 이메일을 쓰세요.',
      punkte: ['어디에 누구와 갔나요?', '거기에서 무엇을 했나요?', '휴가가 어땠나요?'],
      close: '40–60단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Lieber Felix, 또는 Hallo Felix,로 시작했어요.', '어디에 누구와 갔는지 썼어요.', '한 일을 두 가지 이상 썼어요.', '휴가가 어땠는지 썼어요.', '이동 동사를 sein과 함께 썼어요.', '과거분사를 문장 맨 끝에 썼어요.'],
  muster: {
    de: [
      'Lieber Felix,',
      'wie geht es dir? Ich war letzte Woche mit meiner Schwester an der Ostsee. Wir sind jeden Tag geschwommen und haben viel Fisch gegessen. Am Mittwoch haben wir eine Radtour gemacht.',
      'Das Wetter war leider nicht so gut, aber der Urlaub hat mir sehr gefallen. Was hast du in den Ferien gemacht?',
      'Viele Grüße\nEunji'
    ],
    ko: [
      '펠릭스에게,',
      '잘 지내요? 저는 지난주에 언니와 발트해에 다녀왔어요. 매일 수영하고 생선을 많이 먹었어요. 수요일에는 자전거 여행을 했어요.',
      '날씨는 아쉽게도 별로 좋지 않았지만 휴가는 정말 마음에 들었어요. 방학에 뭐 했어요?',
      '안부를 전하며,\n은지'
    ],
    notes: [
      { de: 'Ich war letzte Woche … an der Ostsee.', ko: 'sein은 과거형 war로 써요. 바다와 호수는 an + 3격이에요.' },
      { de: 'Wir sind jeden Tag geschwommen und haben viel Fisch gegessen.', ko: 'schwimmen은 sein, essen은 haben과 함께 써요. 조동사가 다르면 둘 다 써야 해요.' },
      { de: 'Am Mittwoch haben wir eine Radtour gemacht.', ko: 'Am Mittwoch이 첫 자리, haben이 두 번째, 과거분사가 맨 끝이에요.' },
      { de: '…, aber der Urlaub hat mir sehr gefallen.', ko: 'gefallen + 3격이에요. aber 앞에는 쉼표를 찍어요.' },
      { de: 'Was hast du in den Ferien gemacht?', ko: '친구에게 되물으면서 이메일을 마무리했어요.' }
    ]
  }
},
{
  id: 'a2-10', level: 'A2', no: 10,
  title: 'Anmeldung zum Schwimmkurs', titleKo: '강좌에 등록 문의하기',
  type: 'Formelle E-Mail', typeKo: '격식 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기 Teil 2와 비슷한 유형',
  time: 15, words: [40, 60],
  intro: '스포츠 클럽의 수영 강좌에 등록하고 싶다고 알리고, 가능한 시간과 수강료를 묻는 격식 이메일을 써요. deshalb로 이유와 결과를 잇는 연습을 해요.',
  goals: ['sich anmelden für + 4격을 바르게 써요', 'deshalb 뒤에 동사를 바로 써요', '시간과 가격을 W-질문으로 물어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Grund', ko: '메일을 쓰는 이유', ex: 'ich möchte mich für den Schwimmkurs für Anfänger anmelden.' },
    { de: 'Zeit', ko: '가능한 시간', ex: 'Ich arbeite bis 17 Uhr, deshalb habe ich nur am Abend Zeit.' },
    { de: 'Fragen', ko: '질문', ex: 'Gibt es einen Kurs am Samstag? Wie viel kostet der Kurs?' },
    { de: 'Dank', ko: '감사', ex: 'Vielen Dank für Ihre Antwort.' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Mit freundlichen Grüßen / Taeyang Kim' }
  ],
  tipps: [
    'sich anmelden은 재귀동사이면서 분리동사예요. Ich melde mich an. / Ich möchte mich anmelden.',
    'deshalb는 문장의 첫 자리를 차지해요. 바로 뒤에 동사가 와요. …, deshalb habe ich …',
    '어디에서 광고를 봤는지 쓰면 첫 문장이 자연스러워요. im Internet, in der Zeitung',
    '가격은 pro Monat(한 달에), pro Stunde(한 시간에)로 물어요.'
  ],
  fehler: [
    { f: 'Ich möchte anmelden für den Kurs.', r: 'Ich möchte mich für den Kurs anmelden.', e: 'sich anmelden은 재귀동사예요. mich를 꼭 쓰고, 원형은 맨 끝에 둬요.' },
    { f: 'Ich arbeite bis 17 Uhr, deshalb ich habe nur am Abend Zeit.', r: 'Ich arbeite bis 17 Uhr, deshalb habe ich nur am Abend Zeit.', e: 'deshalb 바로 뒤에 동사가 와요.' },
    { f: 'Wie viel kostet der Kurs für Monat?', r: 'Wie viel kostet der Kurs pro Monat?', e: '「한 달에」는 pro Monat 또는 im Monat예요.' },
    { f: 'Ich habe Ihre Anzeige im Internet gesehen und ich möchte mich für der Kurs anmelden.', r: 'Ich habe Ihre Anzeige im Internet gesehen und möchte mich für den Kurs anmelden.', e: 'für 뒤는 4격이라 den Kurs예요. 주어가 같으면 und 뒤의 ich는 빼도 돼요.' }
  ],
  redemittel: [
    { g: '메일을 쓰는 이유', items: [['Ich habe Ihre Anzeige im Internet gesehen.', '인터넷에서 광고를 봤습니다.'], ['Ich möchte mich für den Schwimmkurs anmelden.', '수영 강좌에 등록하고 싶습니다.'], ['Ich interessiere mich für den Kurs für Anfänger.', '초보자 강좌에 관심이 있습니다.']] },
    { g: '가능한 시간 말하기', items: [['Ich arbeite bis 17 Uhr.', '오후 5시까지 일합니다.'], ['Deshalb habe ich nur am Abend Zeit.', '그래서 저녁에만 시간이 있습니다.'], ['Am Wochenende kann ich immer.', '주말에는 언제든 됩니다.'], ['Vormittags habe ich leider keine Zeit.', '오전에는 아쉽게도 시간이 없습니다.']] },
    { g: '질문하기', items: [['Gibt es einen Kurs am Samstag?', '토요일에 강좌가 있습니까?'], ['Wie viel kostet der Kurs pro Monat?', '수강료가 한 달에 얼마입니까?'], ['Wann beginnt der nächste Kurs?', '다음 강좌는 언제 시작합니까?'], ['Was muss ich mitbringen?', '무엇을 가져가야 합니까?']] },
    { g: '감사와 끝인사', items: [['Vielen Dank für Ihre Antwort.', '답변에 감사드립니다.'], ['Mit freundlichen Grüßen', '안녕히 계세요 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fix', q: 'Ich möchte anmelden für den Kurs.', a: ['Ich möchte mich für den Kurs anmelden.'], e: '재귀대명사 mich를 쓰고 원형 anmelden을 맨 끝에 둬요.' },
    { t: 'mc', q: '어순이 바른 문장은?', o: ['Ich arbeite viel, deshalb ich habe wenig Zeit.', 'Ich arbeite viel, deshalb habe ich wenig Zeit.', 'Ich arbeite viel, deshalb ich wenig Zeit habe.'], a: 1, e: 'deshalb 바로 뒤에 동사가 와요.' },
    { t: 'fill', q: 'Ich möchte mich ___ den Schwimmkurs anmelden.', a: ['für'], e: 'sich anmelden für + 4격이에요.' },
    { t: 'fill', q: 'Wie viel kostet der Kurs ___ Monat?', a: ['pro', 'im'], e: '「한 달에」는 pro Monat 또는 im Monat예요.' },
    { t: 'mc', q: '알맞은 것은? ___ es einen Kurs am Samstag?', o: ['Ist', 'Gibt', 'Hat'], a: 1, e: '「~이 있다」는 es gibt + 4격으로 말해요.' },
    { t: 'fill', q: 'Ich melde ___ für den Kurs an.', a: ['mich'], e: 'ich의 재귀대명사는 mich예요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten schwimmen lernen und haben im Internet die Anzeige von einem Sportverein gesehen. Schreiben Sie eine E-Mail an den Sportverein.',
    punkte: ['Warum schreiben Sie?', 'Wann haben Sie Zeit?', 'Fragen Sie nach dem Preis.'],
    close: 'Schreiben Sie 40–60 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '수영을 배우고 싶은데 인터넷에서 스포츠 클럽의 광고를 봤어요. 스포츠 클럽에 이메일을 쓰세요.',
      punkte: ['왜 메일을 쓰나요?', '언제 시간이 있나요?', '가격을 물어보세요.'],
      close: '40–60단어로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '등록하고 싶다고 썼어요.', '시간이 되는 때를 썼어요.', '가격을 물었어요.', 'deshalb 뒤에 동사를 바로 썼어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'ich habe Ihre Anzeige im Internet gesehen und möchte mich für den Schwimmkurs für Anfänger anmelden.',
      'Ich arbeite bis 17 Uhr, deshalb habe ich nur am Abend oder am Wochenende Zeit. Gibt es einen Kurs am Samstag? Wie viel kostet der Kurs pro Monat?',
      'Vielen Dank für Ihre Antwort.\nMit freundlichen Grüßen\nTaeyang Kim'
    ],
    ko: [
      '담당자님께,',
      '인터넷에서 광고를 보았고 초보자 수영 강좌에 등록하고 싶습니다.',
      '저는 오후 5시까지 일해서 저녁이나 주말에만 시간이 있습니다. 토요일에 강좌가 있습니까? 수강료는 한 달에 얼마입니까?',
      '답변에 감사드립니다.\n안녕히 계세요.\n김태양 드림'
    ],
    notes: [
      { de: '… und möchte mich für den Schwimmkurs für Anfänger anmelden.', ko: 'sich anmelden für + 4격이에요. mich는 möchte 바로 뒤, 원형은 맨 끝이에요.' },
      { de: 'Ich arbeite bis 17 Uhr, deshalb habe ich …', ko: '이유를 먼저 쓰고 deshalb로 결과를 이었어요. deshalb 뒤에 동사가 바로 와요.' },
      { de: 'nur am Abend oder am Wochenende', ko: '시간이 되는 때를 두 가지 써서 답을 받기 쉽게 했어요.' },
      { de: 'Gibt es einen Kurs am Samstag?', ko: 'es gibt 뒤는 4격이에요. 질문이라 동사 Gibt가 맨 앞이에요.' },
      { de: 'Wie viel kostet der Kurs pro Monat?', ko: '가격을 묻는 W-질문이에요. 요구 사항 「Preis」에 답하는 문장이에요.' }
    ]
  }
},
{
  id: 'a2-11', level: 'A2', no: 11,
  title: 'Herzlichen Glückwunsch!', titleKo: '시험에 붙은 친구 축하하기',
  type: 'Glückwunsch', typeKo: '축하 메시지',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 축하 카드와 메시지에 그대로 쓸 수 있는 표현',
  time: 15, words: [40, 60],
  intro: '운전면허 시험에 붙은 친구에게 축하 메시지를 써요. 축하 인사, 지난 일을 묻는 현재완료 질문, 함께 축하하자는 제안까지 넣어 짧지만 따뜻한 글을 완성해요.',
  goals: ['Herzlichen Glückwunsch zum / zur …와 gratulieren + 3격을 바르게 써요', '현재완료로 지난 일을 물어요', 'Wollen wir …?로 축하 자리를 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber David,' },
    { de: 'Glückwunsch', ko: '축하', ex: 'herzlichen Glückwunsch zur bestandenen Führerscheinprüfung!' },
    { de: 'Reaktion', ko: '내 기분', ex: 'Ich freue mich sehr für dich. Ich habe es gewusst!' },
    { de: 'Fragen', ko: '궁금한 것', ex: 'War die Prüfung schwer? Was hast du danach gemacht?' },
    { de: 'Vorschlag', ko: '축하 제안', ex: 'Wollen wir am Wochenende zusammen feiern?' },
    { de: 'Gruß', ko: '끝인사', ex: 'Liebe Grüße / Eunji' }
  ],
  tipps: [
    'Glückwunsch zu + 3격이에요. zu dem → zum(남성·중성), zu der → zur(여성)로 줄여 써요. zum Geburtstag, zur Hochzeit',
    'gratulieren은 3격을 받아요. Ich gratuliere dir! (dich ✕)',
    '축하 다음에는 내 기분을 한 문장 넣으면 글이 따뜻해져요. Ich freue mich für dich.',
    '지난 일을 물을 때는 현재완료를 써요. sein 동사만은 과거형 war가 더 자연스러워요. War die Prüfung schwer?'
  ],
  fehler: [
    { f: 'Ich gratuliere dich!', r: 'Ich gratuliere dir!', e: 'gratulieren은 3격을 받아요. du의 3격은 dir예요.' },
    { f: 'Herzlichen Glückwunsch für die Prüfung!', r: 'Herzlichen Glückwunsch zur Prüfung!', e: 'Glückwunsch 뒤에는 für가 아니라 zu를 써요. die Prüfung이라 zur예요.' },
    { f: 'Was hast du danach gemacht hast?', r: 'Was hast du danach gemacht?', e: '현재완료는 haben을 두 번째 자리에 한 번만 쓰고, 과거분사를 맨 끝에 둬요.' },
    { f: 'Wollen wir zusammen feiern am Samstag?', r: 'Wollen wir am Samstag zusammen feiern?', e: '화법조동사와 함께 쓰는 원형 feiern은 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '축하하기', items: [['Herzlichen Glückwunsch zur bestandenen Prüfung!', '시험 합격 진심으로 축하해요!'], ['Ich gratuliere dir!', '축하해요!'], ['Herzlichen Glückwunsch zum Geburtstag!', '생일 축하해요!'], ['Alles Gute zur Hochzeit!', '결혼 축하해요!']] },
    { g: '기쁨 나누기', items: [['Ich freue mich sehr für dich.', '정말 내 일처럼 기뻐요.'], ['Ich habe es gewusst!', '그럴 줄 알았어요!'], ['Du hast so viel geübt.', '그렇게 많이 연습했잖아요.']] },
    { g: '물어보기', items: [['War die Prüfung schwer?', '시험 어려웠어요?'], ['Was hast du danach gemacht?', '끝나고 뭐 했어요?'], ['Hast du schon ein Auto?', '벌써 차도 있어요?']] },
    { g: '제안하기', items: [['Wollen wir am Wochenende zusammen feiern?', '주말에 같이 축하할까요?'], ['Ich lade dich zum Essen ein.', '내가 밥 살게요.'], ['Wie wäre es mit Samstagabend?', '토요일 저녁은 어때요?']] }
  ],
  uebung: [
    { t: 'mc', q: 'Herzlichen Glückwunsch ___ Geburtstag!', o: ['zum', 'zur', 'für'], a: 0, e: 'der Geburtstag는 남성이라 zu dem → zum이에요.' },
    { t: 'mc', q: 'Ich gratuliere ___!', o: ['dich', 'dir', 'du'], a: 1, e: 'gratulieren + 3격, du의 3격은 dir예요.' },
    { t: 'fill', q: 'Herzlichen Glückwunsch ___ Hochzeit! (die Hochzeit)', a: ['zur'], e: 'die Hochzeit는 여성이라 zu der → zur예요.' },
    { t: 'fix', q: 'Was hast du danach gemacht hast?', a: ['Was hast du danach gemacht?'], e: 'haben은 두 번째 자리에 한 번만 써요.' },
    { t: 'fill', q: 'Ich freue mich sehr ___ dich.', a: ['für'], e: 'sich freuen für + 4격 = 누구 일로 기뻐하다예요.' },
    { t: 'fix', q: 'Wollen wir zusammen feiern am Samstag?', a: ['Wollen wir am Samstag zusammen feiern?'], e: '원형 feiern은 맨 끝에 와요.' }
  ],
  aufgabe: {
    lead: 'Ihr Freund David hat gestern die Führerscheinprüfung bestanden. Schreiben Sie ihm eine Nachricht.',
    punkte: ['Gratulieren Sie David.', 'Fragen Sie nach der Prüfung.', 'Machen Sie einen Vorschlag zum Feiern.'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '친구 다비트가 어제 운전면허 시험에 붙었어요. 다비트에게 메시지를 쓰세요.',
      punkte: ['다비트를 축하하세요.', '시험이 어땠는지 물어보세요.', '함께 축하하자고 제안하세요.'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Lieber David,로 시작했어요.', 'Herzlichen Glückwunsch zur …로 축하했어요.', '내 기분을 한 문장 넣었어요.', '시험에 대해 현재완료나 war로 물었어요.', '축하할 날짜를 넣어 제안했어요.', '끝인사와 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Lieber David,',
      'herzlichen Glückwunsch zur bestandenen Führerscheinprüfung! Ich freue mich sehr für dich. Du hast so viel geübt! War die Prüfung schwer? Und was hast du danach gemacht? Wollen wir am Samstagabend zusammen feiern? Ich lade dich zum Essen ein. Vielleicht kannst du ja fahren!',
      'Liebe Grüße\nEunji'
    ],
    ko: [
      '다비트에게,',
      '운전면허 시험 합격 진심으로 축하해요! 정말 내 일처럼 기뻐요. 그렇게 많이 연습했잖아요! 시험 어려웠어요? 그리고 끝나고 뭐 했어요? 토요일 저녁에 같이 축하할까요? 내가 밥 살게요. 어쩌면 운전은 다비트가 해도 되겠네요!',
      '안녕,\n은지'
    ],
    notes: [
      { de: 'zur bestandenen Führerscheinprüfung', ko: 'die Prüfung이라 zur예요. bestanden(합격한)이 형용사처럼 쓰여 어미 -en이 붙었어요.' },
      { de: 'Du hast so viel geübt!', ko: '현재완료로 친구가 노력한 과정을 칭찬했어요.' },
      { de: 'War die Prüfung schwer?', ko: 'sein은 현재완료보다 과거형 war를 더 자주 써요.' },
      { de: 'Vielleicht kannst du ja fahren!', ko: '면허를 딴 친구에게 건네는 가벼운 농담이에요. ja가 「그렇잖아요」 하는 느낌을 더해요.' }
    ]
  }
},
{
  id: 'a2-12', level: 'A2', no: 12,
  title: 'Meine Tasche ist weg', titleKo: '분실물 센터에 메일 쓰기',
  type: 'Formelle E-Mail', typeKo: '격식 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기 Teil 2와 비슷한 유형 · 독일 생활에서 쓰는 분실물 문의',
  time: 15, words: [40, 60],
  intro: '버스에 가방을 두고 내려서 분실물 센터(Fundbüro)에 메일을 써요. 언제 어디서 잃어버렸는지 현재완료로 말하고, 가방이 어떻게 생겼는지 형용사 어미를 붙여 정확하게 묘사하는 연습을 해요.',
  goals: ['verlieren, liegen lassen을 현재완료로 써요', 'eine schwarze Tasche처럼 형용사 어미를 붙여 물건을 묘사해요', '격식 있게 질문하고 연락처를 남겨요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Was ist passiert?', ko: '무슨 일인지', ex: 'gestern habe ich im Bus Nr. 12 meine Tasche liegen lassen.' },
    { de: 'Wann und wo?', ko: '언제, 어디서', ex: 'Das war am Montag gegen 18 Uhr zwischen Hauptbahnhof und Uni.' },
    { de: 'Beschreibung', ko: '물건 묘사', ex: 'Es ist eine schwarze Tasche aus Stoff. Darin sind …' },
    { de: 'Frage und Kontakt', ko: '질문과 연락처', ex: 'Haben Sie die Tasche gefunden? Sie erreichen mich unter …' },
    { de: 'Gruß', ko: '끝인사', ex: 'Mit freundlichen Grüßen / Sumin Lee' }
  ],
  tipps: [
    '모르는 기관에 쓰니까 Sehr geehrte Damen und Herren,과 Mit freundlichen Grüßen을 써요.',
    '형용사가 명사 앞에 오면 어미가 붙어요. 4격 부정관사 뒤에서: einen schwarzen Rucksack, eine schwarze Tasche, ein kleines Portemonnaie',
    '「두고 왔다」는 liegen lassen이에요. 현재완료는 Ich habe … liegen lassen.처럼 lassen 원형을 그대로 써요.',
    '안에 든 것은 Darin sind … 또는 In der Tasche sind …로 늘어놓아요.'
  ],
  fehler: [
    { f: 'Es ist eine schwarz Tasche.', r: 'Es ist eine schwarze Tasche.', e: '형용사가 명사 앞에 오면 어미가 붙어요. 여성 명사라 -e예요.' },
    { f: 'Ich habe meine Tasche verlieren.', r: 'Ich habe meine Tasche verloren.', e: 'verlieren의 과거분사는 verloren이에요.' },
    { f: 'Ich habe meine Tasche im Bus liegen gelassen.', r: 'Ich habe meine Tasche im Bus liegen lassen.', e: '다른 동사 원형과 함께 쓰는 lassen은 현재완료에서도 원형 lassen을 그대로 써요.' },
    { f: 'In der Tasche ist mein Schlüssel und mein Handy.', r: 'In der Tasche sind mein Schlüssel und mein Handy.', e: '주어가 두 개면 동사는 복수 sind예요.' }
  ],
  redemittel: [
    { g: '무슨 일인지', items: [['Ich habe meine Tasche verloren.', '가방을 잃어버렸어요.'], ['Ich habe meine Tasche im Bus liegen lassen.', '버스에 가방을 두고 내렸어요.'], ['Vielleicht hat jemand sie gefunden.', '혹시 누가 주웠을지도 몰라요.']] },
    { g: '언제, 어디서', items: [['Das war am Montag gegen 18 Uhr.', '월요일 저녁 6시쯤이었어요.'], ['im Bus Nr. 12 zwischen Hauptbahnhof und Uni', '중앙역과 대학 사이 12번 버스에서'], ['Ich bin am Rathaus ausgestiegen.', '시청에서 내렸어요.']] },
    { g: '물건 묘사하기', items: [['Es ist eine schwarze Tasche aus Stoff.', '천으로 된 검은 가방이에요.'], ['Sie ist ziemlich groß.', '꽤 커요.'], ['Darin sind ein blaues Portemonnaie und ein Buch.', '안에는 파란 지갑 하나와 책 한 권이 있어요.']] },
    { g: '묻기와 연락처', items: [['Haben Sie die Tasche gefunden?', '가방을 찾으셨어요?'], ['Sie erreichen mich unter 0176 1234567.', '0176 1234567로 연락하시면 돼요.'], ['Wann kann ich sie abholen?', '언제 찾으러 가면 돼요?']] }
  ],
  uebung: [
    { t: 'mc', q: 'Es ist eine ___ Tasche.', o: ['schwarz', 'schwarze', 'schwarzen'], a: 1, e: 'eine + 여성 명사 앞의 형용사는 -e예요.' },
    { t: 'mc', q: 'Darin ist ein ___ Portemonnaie. (blau)', o: ['blaues', 'blaue', 'blauen'], a: 0, e: 'ein + 중성 명사 앞의 형용사는 -es예요.' },
    { t: 'fill', q: 'Ich habe meine Tasche ___. (verlieren, 현재완료)', a: ['verloren'], e: 'verlieren → verloren이에요.' },
    { t: 'fix', q: 'Ich habe meine Tasche im Bus liegen gelassen.', a: ['Ich habe meine Tasche im Bus liegen lassen.'], e: 'liegen lassen의 현재완료는 lassen 원형을 그대로 써요.' },
    { t: 'fill', q: 'Sie erreichen mich ___ 0176 1234567.', a: ['unter'], e: '전화번호 앞에는 unter를 써요.' },
    { t: 'mc', q: 'Ich habe einen ___ Rucksack verloren. (rot)', o: ['rote', 'rotes', 'roten'], a: 2, e: 'einen + 남성 명사 4격 앞의 형용사는 -en이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben gestern Ihre Tasche im Bus vergessen. Schreiben Sie eine E-Mail an das Fundbüro der Verkehrsbetriebe.',
    punkte: ['Wann und wo haben Sie die Tasche verloren?', 'Wie sieht die Tasche aus, und was ist darin?', 'Wie kann man Sie erreichen?'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '어제 버스에 가방을 두고 내렸어요. 교통공사 분실물 센터에 메일을 쓰세요.',
      punkte: ['언제, 어디서 가방을 잃어버렸나요?', '가방은 어떻게 생겼고, 안에 무엇이 있나요?', '어떻게 연락하면 되나요?'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '언제, 몇 번 버스에서 잃어버렸는지 썼어요.', '가방의 색과 크기를 형용사 어미를 붙여 썼어요.', '안에 든 물건을 썼어요.', '전화번호나 이메일 주소를 남겼어요.', 'Mit freundlichen Grüßen과 이름·성으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'gestern gegen 18 Uhr habe ich meine Tasche im Bus Nr. 12 liegen lassen. Ich bin am Rathaus ausgestiegen. Es ist eine schwarze Tasche aus Stoff. Darin sind ein blaues Portemonnaie und ein Deutschbuch. Haben Sie die Tasche vielleicht gefunden? Sie erreichen mich unter 0176 1234567.',
      'Mit freundlichen Grüßen\nSumin Lee'
    ],
    ko: [
      '담당자님께,',
      '어제 저녁 6시쯤 12번 버스에 가방을 두고 내렸어요. 시청에서 내렸어요. 천으로 된 검은 가방이에요. 안에는 파란 지갑 하나와 독일어 책 한 권이 있어요. 혹시 가방을 찾으셨나요? 0176 1234567로 연락하시면 돼요.',
      '안녕히 계세요.\n이수민 드림'
    ],
    notes: [
      { de: 'gestern gegen 18 Uhr habe ich …', ko: '시간 표현이 첫 자리라 habe가 두 번째, ich가 그 뒤예요. gegen = 「~쯤」이에요.' },
      { de: '… liegen lassen.', ko: '「두고 오다」는 liegen lassen이에요. 현재완료에서도 lassen 원형을 써요.' },
      { de: 'eine schwarze Tasche / ein blaues Portemonnaie', ko: '여성 명사 앞은 -e, 중성 명사 앞은 -es예요.' },
      { de: 'Darin sind …', ko: '물건이 두 개라 동사가 복수 sind예요. darin = 「그 안에」예요.' }
    ]
  }
},
{
  id: 'a2-13', level: 'A2', no: 13,
  title: 'Kannst du meine Schicht übernehmen?', titleKo: '동료에게 근무 바꿔 달라고 부탁하기',
  type: 'Halbformelle Nachricht', typeKo: '동료에게 보내는 메시지',
  exam: 'Goethe-Zertifikat A2 쓰기 Teil 2와 같은 유형 · 아르바이트·직장에서 자주 쓰는 메시지',
  time: 15, words: [40, 60],
  intro: '카페 아르바이트 동료에게 내 근무를 대신해 줄 수 있는지 묻는 메시지를 써요. weil과 deshalb로 이유를 말하고, 대신 무엇을 해 줄 수 있는지 제안하는 연습을 해요.',
  goals: ['weil(동사 끝)과 deshalb(동사 두 번째)를 구별해 써요', 'übernehmen, tauschen으로 근무를 바꾸자고 말해요', '고마움과 보답을 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Paul,' },
    { de: 'Bitte', ko: '부탁', ex: 'ich habe eine große Bitte: Kannst du am Freitag meine Schicht übernehmen?' },
    { de: 'Grund', ko: '이유', ex: 'Meine Schwester kommt aus Korea, deshalb muss ich zum Flughafen.' },
    { de: 'Angebot', ko: '보답 제안', ex: 'Dafür kann ich am Sonntag für dich arbeiten.' },
    { de: 'Bitte um Antwort', ko: '답 부탁', ex: 'Sag mir bitte bis Mittwoch Bescheid.' },
    { de: 'Gruß', ko: '끝인사', ex: 'Danke und viele Grüße / Jun' }
  ],
  tipps: [
    'weil 문장은 동사가 맨 끝, deshalb 문장은 동사가 deshalb 바로 뒤에 와요.',
    '근무 시간을 정확하게 써요. am Freitag von 14 bis 20 Uhr',
    '부탁만 하지 말고 대신 해 줄 수 있는 것을 제안하면 상대가 들어주기 쉬워요. Dafür …',
    '같은 또래 동료에게는 du를 써도 돼요. 하지만 Hey!보다는 Hallo …,가 무난해요.'
  ],
  fehler: [
    { f: 'Ich kann nicht arbeiten, weil meine Schwester kommt aus Korea.', r: 'Ich kann nicht arbeiten, weil meine Schwester aus Korea kommt.', e: 'weil 문장에서는 동사 kommt가 맨 끝에 와요.' },
    { f: 'Meine Schwester kommt, deshalb ich muss zum Flughafen.', r: 'Meine Schwester kommt, deshalb muss ich zum Flughafen.', e: 'deshalb 바로 뒤에 동사 muss가 와요.' },
    { f: 'Kannst du meine Schicht am Freitag übernimmst?', r: 'Kannst du am Freitag meine Schicht übernehmen?', e: 'kannst와 함께 쓰는 동사는 원형 übernehmen으로 맨 끝에 와요.' },
    { f: 'Sag mir bitte Bescheid bis Mittwoch.', r: 'Sag mir bitte bis Mittwoch Bescheid.', e: 'Bescheid sagen은 한 덩어리라 Bescheid가 끝에 와요.' }
  ],
  redemittel: [
    { g: '부탁하기', items: [['Ich habe eine große Bitte.', '큰 부탁이 하나 있어요.'], ['Kannst du am Freitag meine Schicht übernehmen?', '금요일에 내 근무를 대신해 줄 수 있어요?'], ['Können wir die Schicht tauschen?', '근무를 서로 바꿀 수 있을까요?']] },
    { g: '이유 말하기', items: [['…, weil meine Schwester zu Besuch kommt.', '언니가 놀러 와서'], ['Ich muss zum Flughafen, deshalb kann ich nicht arbeiten.', '공항에 가야 해서 일할 수 없어요.'], ['Ich habe an dem Tag einen Arzttermin.', '그날 병원 예약이 있어요.']] },
    { g: '보답 제안하기', items: [['Dafür kann ich am Sonntag für dich arbeiten.', '그 대신 일요일에 내가 대신 일할게요.'], ['Ich übernehme gern mal eine Schicht von dir.', '언제든 네 근무 하나 맡을게요.'], ['Ich lade dich auf einen Kaffee ein.', '커피 한잔 살게요.']] },
    { g: '답 부탁하기', items: [['Sag mir bitte bis Mittwoch Bescheid.', '수요일까지 알려 줘요.'], ['Das wäre super!', '그러면 정말 좋겠어요!'], ['Danke im Voraus!', '미리 고마워요!']] }
  ],
  uebung: [
    { t: 'fix', q: 'Ich kann nicht kommen, weil ich muss zum Flughafen.', a: ['Ich kann nicht kommen, weil ich zum Flughafen muss.'], e: 'weil 문장에서는 동사 muss가 맨 끝에 와요.' },
    { t: 'mc', q: 'Meine Schwester kommt, ___ kann ich nicht arbeiten.', o: ['weil', 'deshalb', 'aber'], a: 1, e: '뒤 문장의 동사 kann이 바로 와서 결과를 나타내는 deshalb예요.' },
    { t: 'fill', q: 'Kannst du am Freitag meine Schicht ___? (übernehmen)', a: ['übernehmen'], e: 'kannst와 함께 쓰니 원형이 맨 끝에 와요.' },
    { t: 'fill', q: '___ kann ich am Sonntag für dich arbeiten. (그 대신)', a: ['Dafür'], e: 'dafür = 「그 대가로, 그 대신」이에요.' },
    { t: 'fix', q: 'Sag mir bitte Bescheid bis Mittwoch.', a: ['Sag mir bitte bis Mittwoch Bescheid.'], e: 'Bescheid는 문장 끝으로 가요.' },
    { t: 'mc', q: '동료에게 근무를 「서로 바꾸자」고 할 때 쓰는 동사는?', o: ['tauschen', 'kaufen', 'bezahlen'], a: 0, e: 'tauschen = 바꾸다, 교환하다예요.' }
  ],
  aufgabe: {
    lead: 'Sie arbeiten in einem Café. Am Freitag können Sie nicht arbeiten. Schreiben Sie Ihrem Kollegen Paul.',
    punkte: ['Bitten Sie Paul, Ihre Schicht zu übernehmen.', 'Erklären Sie, warum.', 'Machen Sie Paul ein Angebot.'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '카페에서 일하고 있어요. 금요일에 일할 수 없어요. 동료 파울에게 메시지를 쓰세요.',
      punkte: ['파울에게 근무를 대신해 달라고 부탁하세요.', '이유를 설명하세요.', '파울에게 보답을 제안하세요.'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Hallo Paul,로 시작했어요.', '근무 날짜와 시간을 정확하게 썼어요.', 'weil 또는 deshalb로 이유를 썼어요.', 'weil 문장은 동사가 끝, deshalb 뒤는 동사가 바로 와요.', 'Dafür …로 보답을 제안했어요.', '답을 부탁하고 끝인사로 끝냈어요.'],
  muster: {
    de: [
      'Hallo Paul,',
      'ich habe eine große Bitte: Kannst du am Freitag von 14 bis 20 Uhr meine Schicht übernehmen? Meine Schwester kommt an dem Tag aus Korea, deshalb muss ich zum Flughafen. Dafür kann ich am Sonntag für dich arbeiten. Sag mir bitte bis Mittwoch Bescheid.',
      'Danke und viele Grüße\nJun'
    ],
    ko: [
      '파울, 안녕,',
      '큰 부탁이 하나 있어요. 금요일 2시부터 8시까지 내 근무를 대신해 줄 수 있어요? 그날 누나가 한국에서 와서 공항에 가야 해요. 그 대신 일요일에 내가 대신 일할게요. 수요일까지 알려 줘요.',
      '고마워요, 안녕,\n준'
    ],
    notes: [
      { de: 'ich habe eine große Bitte:', ko: '부탁을 꺼내기 전에 미리 알리는 말이에요. 콜론 뒤에 부탁을 바로 이어요.' },
      { de: 'von 14 bis 20 Uhr', ko: '근무 시간을 정확하게 써서 상대가 바로 판단할 수 있게 했어요.' },
      { de: '…, deshalb muss ich zum Flughafen.', ko: 'deshalb 바로 뒤에 동사 muss가 와요. zum Flughafen 뒤에 fahren이 생략됐어요.' },
      { de: 'Dafür kann ich am Sonntag für dich arbeiten.', ko: 'Dafür(그 대신)와 für dich(너를 위해)는 다른 뜻이에요. 보답을 제안해서 부탁이 공평해졌어요.' }
    ]
  }
},
{
  id: 'a2-14', level: 'A2', no: 14,
  title: 'So kommst du zu mir', titleKo: '파티에 오는 친구에게 길 알려 주기',
  type: 'Wegbeschreibung', typeKo: '길 안내 메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 집으로 오는 길을 알려 주는 메일',
  time: 15, words: [40, 60],
  intro: '처음 우리 집에 오는 친구에게 역에서 집까지 오는 길을 알려 주는 메일을 써요. zuerst, dann, danach로 순서를 정하고, 3격 전치사(mit, an, bis zu)와 명령형으로 길을 설명해요.',
  goals: ['zuerst, dann, danach로 순서를 정해 설명해요', 'mit der U-Bahn, an der Ampel처럼 3격 전치사를 써요', 'du 명령형으로 길을 알려 줘요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Sofia,' },
    { de: 'Freude', ko: '반가움', ex: 'schön, dass du am Samstag zu meiner Party kommst!' },
    { de: 'Verkehrsmittel', ko: '교통수단', ex: 'Nimm am Hauptbahnhof die U-Bahn Linie 3.' },
    { de: 'Weg', ko: '길 설명', ex: 'Steig am Marktplatz aus. Geh dann geradeaus bis zur Ampel …' },
    { de: 'Hausbeschreibung', ko: '집 찾기', ex: 'Ich wohne in einem gelben Haus im dritten Stock.' },
    { de: 'Kontakt und Gruß', ko: '연락처와 끝인사', ex: 'Ruf mich an, wenn du dich verläufst. Bis Samstag!' }
  ],
  tipps: [
    '순서를 나타내는 말이 첫 자리에 오면 동사가 바로 뒤에 와요. Dann gehst du … / Danach siehst du …',
    'mit, an, bei, zu 뒤에는 3격이 와요. mit der U-Bahn, an der Ampel, zum Supermarkt(zu dem)',
    '명령형으로 써도 되고 du + 동사로 써도 돼요. Geh geradeaus. = Du gehst geradeaus.',
    'links(왼쪽), rechts(오른쪽), geradeaus(곧장), bis zu(~까지)를 정확하게 써요.'
  ],
  fehler: [
    { f: 'Fahr mit die U-Bahn.', r: 'Fahr mit der U-Bahn.', e: 'mit 뒤에는 3격이 와요. die U-Bahn → der U-Bahn이에요.' },
    { f: 'Dann du gehst nach links.', r: 'Dann gehst du nach links.', e: 'Dann이 첫 자리면 동사 gehst가 두 번째에 와요.' },
    { f: 'Geh geradeaus bis die Ampel.', r: 'Geh geradeaus bis zur Ampel.', e: '장소 앞에서는 bis zu + 3격을 써요. zu der → zur예요.' },
    { f: 'Steig am Marktplatz aussteigen.', r: 'Steig am Marktplatz aus.', e: '분리동사 aussteigen의 명령형은 Steig … aus예요. 접두사 aus가 끝으로 가요.' }
  ],
  redemittel: [
    { g: '반가움', items: [['Schön, dass du kommst!', '온다니 좋아요!'], ['Ich freue mich auf dich.', '만나는 거 기대돼요.']] },
    { g: '교통수단', items: [['Nimm am Hauptbahnhof die U3.', '중앙역에서 U3을 타요.'], ['Fahr mit der U-Bahn bis zum Marktplatz.', '지하철을 타고 마르크트플라츠까지 와요.'], ['Steig am Marktplatz aus.', '마르크트플라츠에서 내려요.']] },
    { g: '길 설명', items: [['Geh zuerst geradeaus.', '먼저 곧장 가요.'], ['Dann gehst du an der Ampel nach links.', '그다음 신호등에서 왼쪽으로 가요.'], ['Danach siehst du rechts einen Supermarkt.', '그러면 오른쪽에 슈퍼마켓이 보여요.'], ['Geh bis zur Kirche.', '교회까지 가요.']] },
    { g: '집 찾기', items: [['Ich wohne in einem gelben Haus.', '노란 집에 살아요.'], ['Meine Wohnung ist im dritten Stock.', '우리 집은 4층이에요(3. Stock).'], ['Klingel bei „Kim“.', '「Kim」이라고 적힌 초인종을 눌러요.']] },
    { g: '연락처', items: [['Ruf mich an, wenn du dich verläufst.', '길을 잃으면 전화해요.'], ['Meine Nummer ist 0151 2345678.', '내 번호는 0151 2345678이에요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Fahr mit ___ U-Bahn bis zum Marktplatz.', o: ['die', 'der', 'den'], a: 1, e: 'mit + 3격, 여성 명사라 der예요.' },
    { t: 'fix', q: 'Dann du gehst nach links.', a: ['Dann gehst du nach links.'], e: 'Dann 다음에 동사가 와요.' },
    { t: 'fill', q: 'Geh geradeaus bis ___ Ampel. (zu + der)', a: ['zur'], e: 'zu der → zur예요.' },
    { t: 'mc', q: 'aussteigen의 du 명령형으로 맞는 문장은?', o: ['Aussteig am Marktplatz.', 'Steig am Marktplatz aus.', 'Steigst am Marktplatz aus.'], a: 1, e: '분리동사는 명령형에서도 접두사가 끝으로 가요.' },
    { t: 'fill', q: '___ siehst du rechts einen Supermarkt. (그다음에)', a: ['Danach', 'Dann'], e: 'Danach / Dann이 첫 자리라 siehst가 바로 와요.' },
    { t: 'mc', q: 'Ich wohne in einem ___ Haus. (gelb)', o: ['gelbe', 'gelben', 'gelbes'], a: 1, e: 'in einem(3격) 뒤의 형용사는 -en이에요.' }
  ],
  aufgabe: {
    lead: 'Ihre Freundin Sofia kommt am Samstag zum ersten Mal zu Ihrer Party. Sie kommt mit dem Zug am Hauptbahnhof an. Schreiben Sie ihr eine E-Mail.',
    punkte: ['Wie kommt Sofia vom Hauptbahnhof zu Ihnen?', 'Wie findet sie Ihr Haus?', 'Was soll sie machen, wenn sie den Weg nicht findet?'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '친구 소피아가 토요일에 처음으로 우리 집 파티에 와요. 기차를 타고 중앙역에 도착해요. 소피아에게 메일을 쓰세요.',
      punkte: ['소피아는 중앙역에서 우리 집까지 어떻게 오나요?', '우리 집을 어떻게 찾나요?', '길을 못 찾으면 어떻게 하면 되나요?'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Liebe Sofia,로 시작했어요.', '어떤 교통수단을 타고 어디서 내리는지 썼어요.', 'zuerst, dann, danach로 순서를 정했어요.', 'mit, an, zu 뒤에 3격을 썼어요.', '집을 찾는 방법(색, 층, 초인종)을 썼어요.', '연락처를 남기고 끝인사로 끝냈어요.'],
  muster: {
    de: [
      'Liebe Sofia,',
      'schön, dass du am Samstag kommst! Nimm am Hauptbahnhof die U3 und steig am Marktplatz aus. Geh zuerst geradeaus bis zur Ampel. Dann gehst du nach links. Ich wohne im gelben Haus neben der Apotheke, im dritten Stock. Ruf mich an, wenn du dich verläufst: 0151 2345678.',
      'Bis Samstag!\nHyejin'
    ],
    ko: [
      '소피아에게,',
      '토요일에 온다니 좋아요! 중앙역에서 U3을 타고 마르크트플라츠에서 내려요. 먼저 신호등까지 곧장 와요. 그다음 왼쪽으로 가요. 나는 약국 옆 노란 집 4층에 살아요. 길을 잃으면 전화해요: 0151 2345678.',
      '토요일에 봐요!\n혜진'
    ],
    notes: [
      { de: 'Nimm … und steig … aus.', ko: 'nehmen의 du 명령형은 Nimm, aussteigen은 Steig … aus예요.' },
      { de: 'bis zur Ampel', ko: 'bis zu + 3격, zu der → zur로 줄였어요.' },
      { de: 'Dann gehst du nach links.', ko: 'Dann이 첫 자리라 동사 gehst가 두 번째예요. 명령형과 섞어 써도 자연스러워요.' },
      { de: 'im dritten Stock', ko: '독일은 지상층(Erdgeschoss)을 세지 않아서 dritter Stock은 한국식으로 4층이에요.' }
    ]
  }
},
{
  id: 'a2-15', level: 'A2', no: 15,
  title: 'Mein Filmtipp', titleKo: '게시판에 영화 추천 글 쓰기',
  type: 'Forumsbeitrag', typeKo: '추천 글',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 수업 게시판·SNS에 올리는 짧은 추천 글',
  time: 15, words: [40, 60],
  intro: '어학원 게시판의 「이번 주 추천」 코너에 좋아하는 영화를 소개하는 글을 써요. 무엇에 관한 영화인지, 왜 좋은지, 누구에게 추천하는지를 비교급·최상급과 weil로 말하는 연습을 해요.',
  goals: ['영화의 내용을 현재형으로 짧게 소개해요', '비교급(spannender als)과 최상급(am besten)을 써요', 'weil로 추천하는 이유를 말해요'],
  aufbau: [
    { de: 'Titel', ko: '제목', ex: 'Mein Filmtipp: „Parasite“' },
    { de: 'Worum geht es?', ko: '무슨 이야기인지', ex: 'In dem Film geht es um zwei Familien in Seoul.' },
    { de: 'Meine Meinung', ko: '내 생각', ex: 'Der Film ist lustig, aber auch traurig.' },
    { de: 'Vergleich', ko: '비교', ex: 'Er ist spannender als viele Hollywood-Filme.' },
    { de: 'Empfehlung', ko: '추천', ex: 'Ich empfehle den Film allen, weil …' }
  ],
  tipps: [
    '내용 소개는 현재형으로 써요. In dem Film geht es um + 4격 = 「~에 관한 영화예요」',
    '비교급은 형용사 + -er + als예요. spannend → spannender als. gut → besser, viel → mehr처럼 불규칙도 있어요.',
    '최상급 「가장 ~해요」는 am + 형용사 + -sten이에요. Am besten gefällt mir das Ende.',
    'gefallen은 「마음에 들다」예요. 좋아하는 대상이 주어, 나는 3격 mir예요. Der Film gefällt mir.'
  ],
  fehler: [
    { f: 'Der Film ist mehr spannend als das Buch.', r: 'Der Film ist spannender als das Buch.', e: '독일어 비교급은 mehr를 쓰지 않고 형용사에 -er를 붙여요.' },
    { f: 'Ich gefalle den Film.', r: 'Der Film gefällt mir.', e: 'gefallen은 좋아하는 대상이 주어예요. 나는 3격 mir로 써요.' },
    { f: 'Der Film ist gut als „Titanic“.', r: 'Der Film ist besser als „Titanic“.', e: 'gut의 비교급은 besser예요. als 앞에는 비교급이 와야 해요.' },
    { f: 'In dem Film geht es über zwei Familien.', r: 'In dem Film geht es um zwei Familien.', e: 'es geht um + 4격이에요. über를 쓰지 않아요.' }
  ],
  redemittel: [
    { g: '소개하기', items: [['Mein Filmtipp: „…“', '나의 추천 영화: 「…」'], ['In dem Film geht es um …', '이 영화는 …에 관한 이야기예요.'], ['Der Film ist aus Korea / von 2019.', '한국 영화예요 / 2019년 영화예요.']] },
    { g: '내 생각', items: [['Der Film gefällt mir sehr gut.', '이 영화가 정말 마음에 들어요.'], ['Die Schauspieler sind toll.', '배우들이 훌륭해요.'], ['Der Film ist lustig, aber auch traurig.', '웃기지만 슬프기도 해요.']] },
    { g: '비교하기', items: [['Er ist spannender als viele andere Filme.', '다른 많은 영화보다 더 긴장감이 있어요.'], ['Das Ende ist besser als der Anfang.', '끝이 시작보다 더 좋아요.'], ['Am besten gefällt mir die Musik.', '음악이 가장 마음에 들어요.']] },
    { g: '추천하기', items: [['Ich empfehle den Film allen, weil …', '…해서 모두에게 추천해요.'], ['Seht euch den Film unbedingt an!', '이 영화 꼭 보세요!'], ['Es gibt ihn auch mit deutschen Untertiteln.', '독일어 자막으로도 볼 수 있어요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Der Film ist ___ als das Buch.', o: ['mehr spannend', 'spannender', 'am spannendsten'], a: 1, e: '비교급은 형용사 + -er + als예요.' },
    { t: 'fix', q: 'Ich gefalle den Film sehr gut.', a: ['Der Film gefällt mir sehr gut.', 'Mir gefällt der Film sehr gut.'], e: 'gefallen은 대상이 주어, 나는 3격 mir예요.' },
    { t: 'fill', q: 'In dem Film geht es ___ zwei Familien.', a: ['um'], e: 'es geht um + 4격이에요.' },
    { t: 'mc', q: 'gut의 비교급은?', o: ['guter', 'besser', 'mehr gut'], a: 1, e: 'gut – besser – am besten. 불규칙이에요.' },
    { t: 'fill', q: 'Am ___ gefällt mir die Musik. (gut, 최상급)', a: ['besten'], e: 'am besten = 가장 좋게예요.' },
    { t: 'fix', q: 'Ich empfehle den Film, weil er ist sehr spannend.', a: ['Ich empfehle den Film, weil er sehr spannend ist.'], e: 'weil 문장에서 동사 ist는 맨 끝에 와요.' }
  ],
  aufgabe: {
    lead: 'Im Forum Ihrer Sprachschule gibt es die Rubrik „Unser Tipp der Woche“. Schreiben Sie einen Beitrag über Ihren Lieblingsfilm.',
    punkte: ['Worum geht es in dem Film?', 'Was gefällt Ihnen besonders gut?', 'Warum sollen die anderen den Film sehen?'],
    close: 'Schreiben Sie 40–60 Wörter.',
    ko: {
      lead: '어학원 게시판에 「이번 주 추천」 코너가 있어요. 가장 좋아하는 영화를 소개하는 글을 쓰세요.',
      punkte: ['무엇에 관한 영화인가요?', '무엇이 특히 마음에 드나요?', '다른 사람들이 왜 이 영화를 봐야 하나요?'],
      close: '40–60단어로 쓰세요.'
    }
  },
  check: ['제목에 영화 이름을 썼어요.', 'In dem Film geht es um …으로 내용을 소개했어요.', 'gefallen을 바르게 썼어요(… gefällt mir).', '비교급이나 최상급을 한 번 이상 썼어요.', 'weil로 추천하는 이유를 썼어요.', 'weil 문장에서 동사가 맨 끝에 있어요.'],
  muster: {
    de: [
      'Mein Filmtipp: „Parasite“',
      'In dem Film geht es um zwei Familien in Seoul. Eine Familie ist sehr reich, die andere ist arm. Der Film ist lustig, aber auch traurig. Er ist spannender als viele Hollywood-Filme. Am besten gefällt mir das Ende. Ich empfehle den Film allen, weil er viel über unsere Gesellschaft zeigt. Es gibt ihn auch mit deutschen Untertiteln!'
    ],
    ko: [
      '나의 추천 영화: 「기생충」',
      '서울에 사는 두 가족 이야기예요. 한 가족은 아주 부자고, 다른 가족은 가난해요. 영화는 웃기지만 슬프기도 해요. 많은 할리우드 영화보다 더 긴장감이 있어요. 마지막 장면이 가장 마음에 들어요. 우리 사회에 대해 많은 것을 보여 주기 때문에 모두에게 추천해요. 독일어 자막으로도 볼 수 있어요!'
    ],
    notes: [
      { de: 'In dem Film geht es um zwei Familien …', ko: '영화 내용을 소개하는 기본 문장이에요. um 뒤는 4격이에요.' },
      { de: 'Eine Familie …, die andere …', ko: 'eine … die andere로 두 대상을 나눠 설명했어요.' },
      { de: 'spannender als viele Hollywood-Filme', ko: 'spannend + -er + als로 비교했어요. mehr spannend라고 하지 않아요.' },
      { de: 'Am besten gefällt mir das Ende.', ko: '최상급 am besten이 첫 자리라 gefällt가 바로 와요. 주어는 das Ende예요.' }
    ]
  }
},
{
  id: 'a2-16', level: 'A2', no: 16,
  title: 'Tut mir leid, ich habe es vergessen!', titleKo: '약속을 잊은 친구에게 사과하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 친구에게 사과하는 개인 이메일',
  time: 15, words: [40, 60],
  intro: '친구와 한 약속을 깜빡 잊었어요. 사과하고, 무슨 일이 있었는지 현재완료로 설명하고, 만회할 방법을 제안하는 이메일을 써요.',
  goals: ['Es tut mir leid, dass …로 무엇이 미안한지 말해요', '무슨 일이 있었는지 현재완료로 설명해요', '만회할 방법을 구체적으로 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Marie,' },
    { de: 'Entschuldigung', ko: '사과', ex: 'es tut mir sehr leid, dass ich gestern nicht gekommen bin.' },
    { de: 'Erklärung', ko: '설명', ex: 'Ich habe bis 19 Uhr gearbeitet und unser Treffen vergessen.' },
    { de: 'Gefühl', ko: '상대 마음 헤아리기', ex: 'Du hast bestimmt lange gewartet.' },
    { de: 'Vorschlag', ko: '만회 제안', ex: 'Darf ich dich am Samstag zum Essen einladen?' },
    { de: 'Gruß', ko: '끝인사', ex: 'Liebe Grüße / Taeyang' }
  ],
  tipps: [
    '무엇이 미안한지는 dass 문장으로 말해요. 동사는 맨 끝에 와요.',
    'kommen은 현재완료에 sein을 써요. Ich bin nicht gekommen.',
    '핑계를 길게 쓰지 말고 한두 문장으로 솔직하게 설명해요.',
    '사과로 끝내지 말고 새 약속이나 식사를 제안하면 마음이 더 잘 전해져요.'
  ],
  fehler: [
    { f: 'Es tut mir leid, dass ich bin nicht gekommen.', r: 'Es tut mir leid, dass ich nicht gekommen bin.', e: 'dass 문장에서는 bin이 맨 끝에 와요.' },
    { f: 'Ich habe nicht gekommen.', r: 'Ich bin nicht gekommen.', e: 'kommen은 현재완료에 sein을 써요.' },
    { f: 'Ich habe unser Treffen vergesst.', r: 'Ich habe unser Treffen vergessen.', e: 'vergessen의 과거분사는 원형과 같은 vergessen이에요.' },
    { f: 'Ich bin leid.', r: 'Es tut mir leid.', e: '「미안해요」는 Es tut mir leid로 통째로 외워요.' }
  ],
  redemittel: [
    { g: '사과하기', items: [['Es tut mir sehr leid, dass ich nicht gekommen bin.', '못 가서 정말 미안해요.'], ['Entschuldige bitte!', '용서해 줘요!'], ['Das war mein Fehler.', '내 잘못이에요.']] },
    { g: '설명하기', items: [['Ich habe unser Treffen vergessen.', '우리 약속을 잊었어요.'], ['Ich hatte so viel Stress.', '너무 정신이 없었어요.'], ['Mein Handy war aus.', '휴대폰이 꺼져 있었어요.']] },
    { g: '마음 헤아리기', items: [['Du hast bestimmt lange gewartet.', '분명 오래 기다렸겠지요.'], ['Bist du noch böse?', '아직 화났어요?'], ['Ich kann gut verstehen, dass du sauer bist.', '화난 것 충분히 이해해요.']] },
    { g: '만회 제안하기', items: [['Darf ich dich zum Essen einladen?', '밥 한번 사도 될까요?'], ['Wollen wir uns am Samstag treffen?', '토요일에 만날까요?'], ['Das passiert nicht noch einmal!', '다시는 이런 일 없을 거예요!']] }
  ],
  uebung: [
    { t: 'fix', q: 'Es tut mir leid, dass ich bin nicht gekommen.', a: ['Es tut mir leid, dass ich nicht gekommen bin.'], e: 'dass 문장에서는 활용한 동사 bin이 맨 끝에 와요.' },
    { t: 'mc', q: 'Ich ___ gestern nicht gekommen.', o: ['habe', 'bin', 'war'], a: 1, e: 'kommen은 이동을 나타내서 sein과 현재완료를 만들어요.' },
    { t: 'fill', q: 'Ich habe unser Treffen ___. (vergessen)', a: ['vergessen'], e: 'ver-로 시작하는 동사는 과거분사에 ge-가 붙지 않아요.' },
    { t: 'fill', q: 'Darf ich dich ___ Essen einladen?', a: ['zum'], e: '「식사에 초대하다」는 zum Essen einladen이에요.' },
    { t: 'mc', q: '상대의 마음을 헤아리는 문장은?', o: ['Du bist immer zu früh.', 'Warum hast du nicht angerufen?', 'Du hast bestimmt lange gewartet.'], a: 2, e: 'bestimmt는 「분명히」라는 뜻으로 미안한 마음을 잘 보여 줘요.' },
    { t: 'fill', q: 'Das ___ mein Fehler. (sein, 과거)', a: ['war'], e: 'sein의 과거는 war예요. 잘못을 깨끗하게 인정하는 말이에요.' }
  ],
  aufgabe: {
    lead: 'Sie wollten gestern Abend Ihre Freundin Marie im Café treffen, aber Sie haben es vergessen. Schreiben Sie Marie eine E-Mail.',
    punkte: ['Entschuldigen Sie sich.', 'Erklären Sie, was passiert ist.', 'Machen Sie einen Vorschlag für ein neues Treffen.'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '어제저녁에 친구 마리와 카페에서 만나기로 했는데 잊어버렸어요. 마리에게 이메일을 쓰세요.',
      punkte: ['사과하세요.', '무슨 일이 있었는지 설명하세요.', '다시 만날 약속을 제안하세요.'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Liebe Marie,로 시작했어요.', '무엇이 미안한지 썼어요.', '무슨 일이 있었는지 현재완료나 과거로 썼어요.', 'dass 문장에서 동사가 맨 끝에 있어요.', '새 약속을 날짜와 함께 제안했어요.', '끝인사와 이름을 썼어요.'],
  muster: {
    de: [
      'Liebe Marie,',
      'es tut mir sehr leid, dass ich gestern nicht gekommen bin. Ich habe bis 19 Uhr gearbeitet und unser Treffen einfach vergessen. Du hast bestimmt lange gewartet. Das war mein Fehler! Darf ich dich am Samstag zum Essen einladen? Ich kenne ein gutes Restaurant in der Altstadt. Hast du Zeit?',
      'Liebe Grüße\nTaeyang'
    ],
    ko: [
      '마리에게,',
      '어제 못 가서 정말 미안해요. 7시까지 일하고 우리 약속을 그만 잊어버렸어요. 분명 오래 기다렸겠지요. 내 잘못이에요! 토요일에 밥 한번 사도 될까요? 구시가지에 있는 좋은 식당을 알아요. 시간 있어요?',
      '안녕,\n태양'
    ],
    notes: [
      { de: '…, dass ich gestern nicht gekommen bin.', ko: 'dass 문장이라 과거분사 뒤에 bin이 맨 끝으로 가요.' },
      { de: 'Ich habe … gearbeitet und unser Treffen einfach vergessen.', ko: 'habe 하나로 과거분사 두 개를 이었어요. einfach는 여기서 「그만, 깜빡」이라는 느낌이에요.' },
      { de: 'Du hast bestimmt lange gewartet.', ko: '상대가 겪은 일을 헤아리면 사과에 진심이 담겨요.' },
      { de: 'Darf ich dich am Samstag zum Essen einladen?', ko: 'Darf ich …?로 허락을 구하듯 정중하게 제안했어요.' }
    ]
  }
},
{
  id: 'a2-17', level: 'A2', no: 17,
  title: 'Mein neuer Job', titleKo: '친구에게 새 일자리 이야기하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 친구에게 근황을 전하는 이메일',
  time: 15, words: [40, 60],
  intro: '새로 시작한 일에 대해 친구에게 이야기하는 이메일을 써요. 언제부터 어디서 일하는지, 무엇을 해야 하는지, 무엇이 마음에 드는지를 seit, müssen, gefallen으로 말해요.',
  goals: ['seit + 3격으로 언제부터 하는지 말해요', 'müssen과 dürfen으로 해야 할 일과 해도 되는 일을 말해요', '좋은 점과 힘든 점을 aber로 이어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Hallo Ben,' },
    { de: 'Neuigkeit', ko: '새 소식', ex: 'ich habe einen neuen Job! Seit zwei Wochen arbeite ich in einer Bäckerei.' },
    { de: 'Aufgaben', ko: '하는 일', ex: 'Ich verkaufe Brot und muss auch Kaffee machen.' },
    { de: 'Meinung', ko: '좋은 점과 힘든 점', ex: 'Die Kollegen sind nett, aber ich muss früh aufstehen.' },
    { de: 'Einladung', ko: '초대', ex: 'Komm doch mal vorbei!' },
    { de: 'Gruß', ko: '끝인사', ex: 'Viele Grüße / Yejin' }
  ],
  tipps: [
    '지금도 하고 있는 일은 seit + 현재형으로 말해요. Seit zwei Wochen arbeite ich …',
    'seit 뒤에는 3격이 와요. seit einem Monat, seit einer Woche',
    'gefallen은 물건이나 일이 주어예요. Die Arbeit gefällt mir.',
    '좋은 점만 쓰지 말고 aber로 힘든 점도 하나 쓰면 글이 생생해져요.'
  ],
  fehler: [
    { f: 'Seit zwei Wochen habe ich in einer Bäckerei gearbeitet.', r: 'Seit zwei Wochen arbeite ich in einer Bäckerei.', e: '지금도 계속하는 일은 seit와 함께 현재형을 써요.' },
    { f: 'Ich gefalle die Arbeit.', r: 'Die Arbeit gefällt mir.', e: 'gefallen은 마음에 드는 것이 주어이고, 사람은 3격이에요.' },
    { f: 'Ich muss aufstehen um 5 Uhr.', r: 'Ich muss um 5 Uhr aufstehen.', e: '원형 aufstehen은 맨 끝에 와요.' },
    { f: 'Ich habe ein neuer Job.', r: 'Ich habe einen neuen Job.', e: 'haben 뒤는 4격이에요. 남성 명사라 einen neuen이에요.' }
  ],
  redemittel: [
    { g: '새 소식 전하기', items: [['Ich habe einen neuen Job!', '새 일자리를 구했어요!'], ['Seit zwei Wochen arbeite ich in einer Bäckerei.', '2주 전부터 빵집에서 일해요.'], ['Ich arbeite dreimal pro Woche.', '일주일에 세 번 일해요.']] },
    { g: '하는 일 말하기', items: [['Ich verkaufe Brot und Kuchen.', '빵과 케이크를 팔아요.'], ['Ich muss auch Kaffee machen.', '커피도 만들어야 해요.'], ['Ich darf Brot mit nach Hause nehmen.', '빵을 집에 가져가도 돼요.']] },
    { g: '좋은 점', items: [['Die Arbeit gefällt mir sehr gut.', '일이 아주 마음에 들어요.'], ['Meine Kollegen sind nett.', '동료들이 친절해요.'], ['Ich lerne viel Deutsch.', '독일어를 많이 배워요.']] },
    { g: '힘든 점', items: [['Leider muss ich um 5 Uhr aufstehen.', '아쉽게도 5시에 일어나야 해요.'], ['Am Wochenende ist es oft stressig.', '주말에는 정신없을 때가 많아요.']] },
    { g: '초대와 질문', items: [['Komm doch mal vorbei!', '한번 들러요!'], ['Und wie läuft es bei dir?', '너는 어떻게 지내요?']] }
  ],
  uebung: [
    { t: 'mc', q: '___ zwei Wochen arbeite ich in einer Bäckerei.', o: ['Vor', 'Seit', 'In'], a: 1, e: '2주 전부터 지금까지 계속하는 일이라 seit예요. vor zwei Wochen은 「2주 전에」예요.' },
    { t: 'fill', q: 'Die Arbeit gefällt ___ sehr gut. (ich)', a: ['mir'], e: 'gefallen과 함께 쓰는 사람은 3격이에요. ich → mir예요.' },
    { t: 'fix', q: 'Ich muss aufstehen um 5 Uhr.', a: ['Ich muss um 5 Uhr aufstehen.'], e: '화법조동사와 함께 쓰는 원형은 맨 끝에 와요.' },
    { t: 'mc', q: 'Ich habe ___ Job.', o: ['ein neuer', 'einen neuen', 'einem neuen'], a: 1, e: 'haben + 4격, der Job은 남성이라 einen neuen이에요.' },
    { t: 'fill', q: 'Ich ___ Brot mit nach Hause nehmen. (dürfen)', a: ['darf'], e: 'ich와 함께 쓰는 dürfen은 darf예요.' },
    { t: 'fill', q: 'Komm doch mal ___! (들르다: vorbeikommen)', a: ['vorbei'], e: 'vorbeikommen은 분리동사라 vorbei가 맨 끝에 와요.' }
  ],
  aufgabe: {
    lead: 'Sie haben einen neuen Job. Schreiben Sie Ihrem Freund Ben eine E-Mail.',
    punkte: ['Wo arbeiten Sie und seit wann?', 'Was müssen Sie dort machen?', 'Was gefällt Ihnen (nicht)?'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '새 일자리를 구했어요. 친구 벤에게 이메일을 쓰세요.',
      punkte: ['어디에서 언제부터 일하나요?', '그곳에서 무엇을 해야 하나요?', '무엇이 마음에 드나요? (들지 않나요?)'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Hallo Ben, 또는 Lieber Ben,으로 시작했어요.', 'seit를 현재형과 함께 썼어요.', '하는 일을 두 가지 이상 썼어요.', '좋은 점이나 힘든 점을 썼어요.', '화법조동사 문장에서 원형이 맨 끝에 있어요.', '끝인사와 이름을 썼어요.'],
  muster: {
    de: [
      'Hallo Ben,',
      'ich habe einen neuen Job! Seit zwei Wochen arbeite ich in einer Bäckerei. Ich verkaufe Brot und muss auch Kaffee machen. Die Arbeit gefällt mir sehr gut, weil meine Kollegen nett sind. Aber ich muss immer um 5 Uhr aufstehen. Das ist hart! Komm doch mal vorbei!',
      'Viele Grüße\nYejin'
    ],
    ko: [
      '벤, 안녕,',
      '나 새 일자리를 구했어요! 2주 전부터 빵집에서 일해요. 빵을 팔고 커피도 만들어야 해요. 동료들이 친절해서 일이 아주 마음에 들어요. 하지만 늘 5시에 일어나야 해요. 그건 힘들어요! 한번 들러요!',
      '안녕,\n예진'
    ],
    notes: [
      { de: 'Seit zwei Wochen arbeite ich …', ko: '지금도 하는 일이라 현재형이에요. 한국어로는 「2주 전부터」라고 해요.' },
      { de: 'Die Arbeit gefällt mir sehr gut', ko: '일이 주어이고 나는 3격 mir예요.' },
      { de: 'weil meine Kollegen nett sind', ko: 'weil 문장이라 동사 sind가 맨 끝에 와요.' },
      { de: 'Komm doch mal vorbei!', ko: 'vorbeikommen(들르다)의 명령형이에요. doch mal이 친근한 느낌을 더해요.' }
    ]
  }
},
{
  id: 'a2-18', level: 'A2', no: 18,
  title: 'Meine Bestellung ist nicht da', titleKo: '안 온 주문에 대해 문의하기',
  type: 'Formelle E-Mail', typeKo: '격식 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기 Teil 2와 비슷한 유형 · 독일 생활에서 자주 쓰는 문의 메일',
  time: 15, words: [40, 60],
  intro: '온라인으로 주문한 물건이 오지 않아 고객 센터에 문의하는 이메일을 써요. 주문 날짜와 번호를 정확히 쓰고, 문제를 설명하고, 정중하게 답을 부탁하는 연습을 해요.',
  goals: ['주문 날짜와 물건, 번호를 정확하게 써요', 'noch nicht로 아직 안 된 일을 말해요', 'Können Sie bitte …?로 정중하게 부탁해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Bestellung', ko: '주문 내용', ex: 'am 3. März habe ich bei Ihnen eine Lampe bestellt.' },
    { de: 'Problem', ko: '문제', ex: 'Die Lampe ist leider noch nicht angekommen.' },
    { de: 'Fragen', ko: '질문', ex: 'Wo ist mein Paket? Wann kommt es?' },
    { de: 'Bitte', ko: '부탁', ex: 'Können Sie das bitte prüfen?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Mit freundlichen Grüßen / Seojun Lim' }
  ],
  tipps: [
    '주문 번호(Bestellnummer)와 날짜를 쓰면 담당자가 바로 찾을 수 있어요.',
    'ankommen은 현재완료에 sein을 써요. Das Paket ist nicht angekommen.',
    '「아직 …않다」는 noch nicht예요. nicht noch라고 하지 않아요.',
    '화가 나도 정중하게 써요. Können Sie bitte …?가 Schicken Sie sofort …!보다 효과적이에요.'
  ],
  fehler: [
    { f: 'Das Paket hat nicht angekommen.', r: 'Das Paket ist nicht angekommen.', e: 'ankommen은 현재완료에 sein을 써요.' },
    { f: 'Die Lampe ist nicht noch da.', r: 'Die Lampe ist noch nicht da.', e: '「아직 …않다」는 noch nicht 순서예요.' },
    { f: 'Am 3. März ich habe eine Lampe bestellt.', r: 'Am 3. März habe ich eine Lampe bestellt.', e: '날짜가 첫 자리에 오면 habe가 바로 와요.' },
    { f: 'Ich habe eine Lampe gebestellt.', r: 'Ich habe eine Lampe bestellt.', e: 'be-로 시작하는 동사는 과거분사에 ge-를 붙이지 않아요.' }
  ],
  redemittel: [
    { g: '주문 내용', items: [['Am 3. März habe ich bei Ihnen eine Lampe bestellt.', '3월 3일에 램프를 주문했어요.'], ['Meine Bestellnummer ist 45812.', '주문 번호는 45812예요.'], ['Ich habe schon bezahlt.', '이미 결제했어요.']] },
    { g: '문제 설명하기', items: [['Das Paket ist noch nicht angekommen.', '택배가 아직 도착하지 않았어요.'], ['Ich warte schon seit zwei Wochen.', '벌써 2주째 기다리고 있어요.'], ['Ich habe keine Information bekommen.', '아무 안내도 받지 못했어요.']] },
    { g: '질문하기', items: [['Wo ist mein Paket?', '제 택배는 어디에 있어요?'], ['Wann kann ich die Lampe bekommen?', '램프를 언제 받을 수 있어요?']] },
    { g: '부탁과 마무리', items: [['Können Sie das bitte prüfen?', '확인해 주실 수 있어요?'], ['Bitte antworten Sie mir bald.', '곧 답장해 주세요.'], ['Vielen Dank für Ihre Hilfe.', '도와주셔서 감사해요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Das Paket ___ noch nicht angekommen.', o: ['hat', 'ist', 'wird'], a: 1, e: 'ankommen은 sein과 현재완료를 만들어요.' },
    { t: 'fix', q: 'Am 3. März ich habe eine Lampe bestellt.', a: ['Am 3. März habe ich eine Lampe bestellt.'], e: '첫 자리에 날짜가 있으니 동사 habe가 두 번째 자리에 와요.' },
    { t: 'fill', q: 'Ich warte schon ___ zwei Wochen.', a: ['seit'], e: '지금까지 계속 기다리는 중이라 seit예요.' },
    { t: 'fill', q: 'Ich habe eine Lampe ___. (bestellen)', a: ['bestellt'], e: 'be-로 시작하는 동사라 ge- 없이 bestellt예요.' },
    { t: 'mc', q: '「아직 안 왔어요」의 바른 어순은?', o: ['Die Lampe ist nicht noch da.', 'Die Lampe noch ist nicht da.', 'Die Lampe ist noch nicht da.'], a: 2, e: 'noch nicht가 한 덩어리예요.' },
    { t: 'mc', q: '고객 센터에 가장 정중한 부탁은?', o: ['Können Sie das bitte prüfen?', 'Prüf das mal!', 'Sie müssen das sofort machen!'], a: 0, e: 'Können Sie bitte …?는 정중한 부탁이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben vor zwei Wochen im Online-Shop „Wohnfix“ eine Lampe bestellt. Die Lampe ist noch nicht angekommen. Schreiben Sie an den Kundenservice.',
    punkte: ['Was haben Sie wann bestellt?', 'Was ist das Problem?', 'Bitten Sie um eine Antwort.'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '2주 전에 온라인 쇼핑몰 「본픽스」에서 램프를 주문했어요. 램프가 아직 오지 않았어요. 고객 센터에 메일을 쓰세요.',
      punkte: ['무엇을 언제 주문했나요?', '무엇이 문제인가요?', '답장을 부탁하세요.'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '주문한 날짜와 물건을 썼어요.', '주문 번호를 썼어요.', 'noch nicht로 문제를 설명했어요.', '정중하게 확인과 답장을 부탁했어요.', 'Mit freundlichen Grüßen과 이름, 성으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'am 3. März habe ich bei Ihnen eine Lampe bestellt. Meine Bestellnummer ist 45812. Ich habe schon bezahlt, aber die Lampe ist leider noch nicht angekommen. Ich warte jetzt seit zwei Wochen. Wo ist mein Paket? Können Sie das bitte prüfen und mir bald antworten?',
      'Mit freundlichen Grüßen\nSeojun Lim'
    ],
    ko: [
      '담당자님께,',
      '3월 3일에 램프를 주문했어요. 주문 번호는 45812예요. 이미 결제했지만 아쉽게도 램프가 아직 도착하지 않았어요. 2주째 기다리고 있어요. 제 택배는 어디에 있어요? 확인하시고 곧 답장해 주실 수 있어요?',
      '안녕히 계세요.\n임서준'
    ],
    notes: [
      { de: 'am 3. März habe ich bei Ihnen … bestellt', ko: '「그쪽 가게에서」는 bei Ihnen이에요. 날짜 뒤의 점은 「…일」을 뜻해요.' },
      { de: 'Ich habe schon bezahlt, aber …', ko: 'schon(이미)과 noch nicht(아직 안)를 견줘서 문제가 또렷해졌어요.' },
      { de: 'ist leider noch nicht angekommen', ko: 'ankommen은 sein과 써요. leider가 말투를 부드럽게 해요.' },
      { de: 'Können Sie das bitte prüfen und mir bald antworten?', ko: 'Können 하나에 원형 두 개를 이었어요. antworten은 사람을 3격(mir)으로 받아요.' }
    ]
  }
},
{
  id: 'a2-19', level: 'A2', no: 19,
  title: 'Ein Rezept für dich', titleKo: '친구에게 요리법 알려 주기',
  type: 'Rezept per E-Mail', typeKo: '요리법 이메일',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 순서대로 설명하는 연습',
  time: 15, words: [40, 60],
  intro: '친구가 지난번에 먹은 김치볶음밥 요리법을 물어봐요. 재료를 알려 주고 Zuerst, dann, danach, zum Schluss로 순서를 설명하는 이메일을 써요. du에게 쓰는 명령형도 익혀요.',
  goals: ['재료와 양을 말해요', 'zuerst, dann, danach, zum Schluss로 순서를 말해요', 'du 명령형(Schneide …, Gib …)을 바르게 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Paula,' },
    { de: 'Einleitung', ko: '시작', ex: 'hier ist mein Rezept für gebratenen Reis mit Kimchi.' },
    { de: 'Zutaten', ko: '재료', ex: 'Du brauchst Reis, Kimchi, eine Zwiebel und ein Ei.' },
    { de: 'Schritte', ko: '순서', ex: 'Schneide zuerst die Zwiebel klein. Brate sie dann in Öl.' },
    { de: 'Schluss', ko: '마지막 단계', ex: 'Zum Schluss kommt das Ei auf den Reis.' },
    { de: 'Wunsch und Gruß', ko: '바라는 말과 끝인사', ex: 'Guten Appetit! / Liebe Grüße / Hana' }
  ],
  tipps: [
    'du 명령형은 du와 -st를 떼고 만들어요. du brätst처럼 a가 ä로 바뀌는 동사는 명령형에서 다시 a예요. Brate!',
    'geben처럼 e가 i로 바뀌는 동사는 명령형에서도 i를 써요. Gib den Reis dazu!',
    '순서 말이 첫 자리에 오면 동사가 바로 뒤에 와요. Dann kommt der Reis dazu.',
    '앞에 나온 재료는 sie, ihn, es로 받아요. die Zwiebel → sie'
  ],
  fehler: [
    { f: 'Geb den Reis in die Pfanne.', r: 'Gib den Reis in die Pfanne.', e: 'geben의 du 명령형은 Gib이에요.' },
    { f: 'Schneidest die Zwiebel klein.', r: 'Schneide die Zwiebel klein.', e: 'du 명령형에서는 어미 -st를 떼요.' },
    { f: 'Zum Schluss das Ei kommt auf den Reis.', r: 'Zum Schluss kommt das Ei auf den Reis.', e: 'Zum Schluss가 첫 자리라 동사 kommt가 두 번째예요.' },
    { f: 'Die Zwiebel ist fertig. Nimm ihn aus der Pfanne.', r: 'Die Zwiebel ist fertig. Nimm sie aus der Pfanne.', e: 'die Zwiebel은 여성 명사라 sie로 받아요.' }
  ],
  redemittel: [
    { g: '재료 말하기', items: [['Du brauchst Reis, eine Zwiebel und ein Ei.', '밥, 양파 하나, 달걀 하나가 필요해요.'], ['200 Gramm Kimchi', '김치 200그램'], ['ein bisschen Öl', '기름 조금']] },
    { g: '순서 말하기', items: [['Schneide zuerst die Zwiebel klein.', '먼저 양파를 잘게 썰어요.'], ['Danach kommt der Reis dazu.', '그다음 밥을 넣어요.'], ['Zum Schluss kommt das Ei auf den Reis.', '마지막으로 달걀을 밥 위에 얹어요.']] },
    { g: '요리 동작', items: [['Brate alles fünf Minuten.', '모두 5분 동안 볶아요.'], ['Gib den Reis in die Pfanne.', '밥을 프라이팬에 넣어요.'], ['Koch die Nudeln zehn Minuten.', '면을 10분 삶아요.']] },
    { g: '마치는 말', items: [['Guten Appetit!', '맛있게 먹어요!'], ['Das ist ganz einfach.', '아주 간단해요.'], ['Schreib mir, wie es geschmeckt hat.', '맛이 어땠는지 알려 줘요.']] }
  ],
  uebung: [
    { t: 'fill', q: '___ den Reis in die Pfanne. (geben, du)', a: ['Gib'], e: 'geben은 du 명령형에서 e가 i로 바뀌어요.' },
    { t: 'mc', q: '요리 순서로 알맞은 것은?', o: ['zum Schluss – zuerst – danach', 'zuerst – danach – zum Schluss', 'danach – zum Schluss – zuerst'], a: 1, e: '먼저 – 그다음 – 마지막으로 순서예요.' },
    { t: 'fix', q: 'Zum Schluss das Ei kommt auf den Reis.', a: ['Zum Schluss kommt das Ei auf den Reis.'], e: '동사 kommt가 두 번째 자리에 와야 해요.' },
    { t: 'mc', q: 'Schneide die Zwiebel klein und brate ___ in Öl.', o: ['ihn', 'es', 'sie'], a: 2, e: 'die Zwiebel은 여성 명사라 sie예요.' },
    { t: 'fill', q: '___ zuerst die Zwiebel klein. (schneiden, du)', a: ['Schneide'], e: 'schneiden은 어간이 d로 끝나서 명령형에 -e를 붙여요.' },
    { t: 'fill', q: 'Du ___ Reis, Kimchi und ein Ei. (brauchen)', a: ['brauchst'], e: '재료를 말할 때 brauchen + 4격을 써요.' }
  ],
  aufgabe: {
    lead: 'Ihre Freundin Paula hat bei Ihnen gegessen und möchte jetzt das Rezept haben. Schreiben Sie Paula eine E-Mail.',
    punkte: ['Was braucht Paula?', 'Was muss sie machen? (zuerst, dann, zum Schluss …)', 'Geben Sie einen Tipp oder wünschen Sie guten Appetit.'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '친구 파울라가 우리 집에서 밥을 먹고 요리법을 알고 싶어 해요. 파울라에게 이메일을 쓰세요.',
      punkte: ['파울라에게 무엇이 필요한가요?', '무엇을 해야 하나요? (먼저, 그다음, 마지막으로 …)', '요령을 알려 주거나 맛있게 먹으라고 말하세요.'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Liebe Paula,로 시작했어요.', '재료를 세 가지 이상 썼어요.', 'zuerst, dann, zum Schluss로 순서를 말했어요.', 'du 명령형을 바르게 썼어요.', '앞에 나온 재료를 sie, ihn, es로 받았어요.', 'Guten Appetit!과 끝인사로 끝냈어요.'],
  muster: {
    de: [
      'Liebe Paula,',
      'hier ist mein Rezept. Es ist ganz einfach! Du brauchst Reis, Kimchi, eine Zwiebel und ein Ei. Schneide zuerst die Zwiebel klein und brate sie in Öl. Gib dann das Kimchi und den Reis dazu und brate alles fünf Minuten. Zum Schluss kommt das Ei auf den Reis. Guten Appetit!',
      'Liebe Grüße\nHana'
    ],
    ko: [
      '파울라에게,',
      '여기 내 요리법이에요. 아주 간단해요! 밥, 김치, 양파 하나, 달걀 하나가 필요해요. 먼저 양파를 잘게 썰어서 기름에 볶아요. 그다음 김치와 밥을 넣고 모두 5분 동안 볶아요. 마지막으로 달걀을 밥 위에 얹어요. 맛있게 먹어요!',
      '안녕,\n하나'
    ],
    notes: [
      { de: 'Schneide zuerst die Zwiebel klein und brate sie …', ko: '명령형 두 개를 und로 이었어요. die Zwiebel은 sie로 받아 반복을 피했어요.' },
      { de: 'Gib dann das Kimchi und den Reis dazu', ko: 'dazugeben(더 넣다)의 명령형이에요. dazu가 뒤에 떨어져 나와요.' },
      { de: 'Zum Schluss kommt das Ei auf den Reis.', ko: '「어디로」 얹는지 말하니까 auf + 4격, auf den Reis예요.' },
      { de: 'Guten Appetit!', ko: '4격이라 Guten이에요. 식사하기 전에 하는 인사예요.' }
    ]
  }
},
{
  id: 'a2-20', level: 'A2', no: 20,
  title: 'Kannst du meine Cousine abholen?', titleKo: '마중 부탁하며 생김새 설명하기',
  type: 'Persönliche Nachricht', typeKo: '개인 메시지',
  exam: 'Goethe-Zertifikat A2 쓰기와 같은 분량 · 사람의 생김새를 설명하는 연습',
  time: 15, words: [40, 60],
  intro: '친구에게 역으로 사촌을 마중 나가 달라고 부탁하는 메시지를 써요. 친구가 사촌을 알아볼 수 있게 머리, 키, 옷차림을 설명하면서 형용사 어미를 연습해요.',
  goals: ['머리와 키, 옷차림을 설명해요', 'mit + 3격, tragen + 4격에서 형용사 어미를 써요', '도착 시간과 장소를 정확하게 알려요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber Leon,' },
    { de: 'Bitte', ko: '부탁', ex: 'kannst du morgen meine Cousine vom Bahnhof abholen?' },
    { de: 'Grund', ko: '이유', ex: 'Ich muss leider bis 18 Uhr arbeiten.' },
    { de: 'Ankunft', ko: '도착 정보', ex: 'Ihr Zug kommt um 16.20 Uhr auf Gleis 7 an.' },
    { de: 'Aussehen', ko: '생김새', ex: 'Sie ist klein, hat lange schwarze Haare und trägt eine rote Jacke.' },
    { de: 'Dank und Gruß', ko: '감사와 끝인사', ex: 'Vielen Dank! / Liebe Grüße / Eunwoo' }
  ],
  tipps: [
    '생김새는 눈에 띄는 것 두세 가지만 골라 써요. 머리, 키, 옷 색깔이면 충분해요.',
    '머리카락은 보통 복수로 써요. Sie hat lange schwarze Haare.',
    'tragen은 「입다, 들다」예요. sie와 함께 쓰면 trägt가 돼요.',
    '기차 도착은 ankommen, 승강장은 auf Gleis 7처럼 관사 없이 말해요.'
  ],
  fehler: [
    { f: 'Sie hat langen schwarzen Haare.', r: 'Sie hat lange schwarze Haare.', e: '관사 없는 복수 4격에서 형용사 어미는 -e예요.' },
    { f: 'Sie tragt eine rote Jacke.', r: 'Sie trägt eine rote Jacke.', e: 'tragen은 du, er/sie/es에서 a가 ä로 바뀌어요.' },
    { f: 'Sie hat einen großer Koffer.', r: 'Sie hat einen großen Koffer.', e: '남성 4격에서는 einen + 형용사 -en이에요.' },
    { f: 'Der Zug ankommt um 16.20 Uhr.', r: 'Der Zug kommt um 16.20 Uhr an.', e: 'ankommen은 분리동사라 an이 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '부탁하기', items: [['Kannst du meine Cousine vom Bahnhof abholen?', '제 사촌을 역에서 데려와 줄 수 있어요?'], ['Ich muss leider arbeiten.', '아쉽게도 일해야 해요.'], ['Das wäre sehr nett von dir!', '그래 주면 정말 고맙겠어요!']] },
    { g: '도착 정보', items: [['Ihr Zug kommt um 16.20 Uhr an.', '사촌이 탄 기차는 4시 20분에 도착해요.'], ['Der Zug kommt auf Gleis 7 an.', '기차는 7번 승강장에 도착해요.'], ['Sie wartet am Ausgang.', '사촌은 출구에서 기다려요.']] },
    { g: '생김새', items: [['Sie ist klein und schlank.', '키가 작고 날씬해요.'], ['Sie hat lange schwarze Haare.', '머리가 길고 검은색이에요.'], ['Er hat kurze braune Haare und einen Bart.', '머리가 짧고 갈색이고 수염이 있어요.'], ['Sie trägt eine Brille.', '안경을 썼어요.']] },
    { g: '옷차림과 짐', items: [['Sie trägt eine rote Jacke.', '빨간 재킷을 입었어요.'], ['Sie hat einen großen blauen Koffer.', '큰 파란색 여행 가방이 있어요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Sie hat ___ Haare.', o: ['langen schwarzen', 'lange schwarze', 'langer schwarzer'], a: 1, e: '관사 없는 복수 4격이라 형용사 어미가 -e예요.' },
    { t: 'fill', q: 'Sie ___ eine rote Jacke. (tragen)', a: ['trägt'], e: 'sie와 함께 쓰면 a가 ä로 바뀌어요.' },
    { t: 'fix', q: 'Der Zug ankommt um 16.20 Uhr.', a: ['Der Zug kommt um 16.20 Uhr an.'], e: '분리동사라 an이 맨 끝에 와요.' },
    { t: 'mc', q: 'Sie hat einen ___ Koffer.', o: ['großen', 'großer', 'großes'], a: 0, e: '남성 4격 einen 뒤에는 형용사 어미 -en이에요.' },
    { t: 'fill', q: 'Kannst du sie ___ Bahnhof abholen?', a: ['vom'], e: '「역에서 데려오다」는 vom Bahnhof abholen이에요. von + dem = vom이에요.' },
    { t: 'mc', q: '「안경을 썼어요」는?', o: ['Sie macht eine Brille.', 'Sie trägt eine Brille.', 'Sie zieht eine Brille.'], a: 1, e: '안경, 옷, 모자는 모두 tragen으로 말해요.' }
  ],
  aufgabe: {
    lead: 'Ihre Cousine besucht Sie. Morgen kommt sie am Bahnhof an, aber Sie müssen arbeiten. Schreiben Sie Ihrem Freund Leon eine Nachricht.',
    punkte: ['Bitten Sie Leon um Hilfe und nennen Sie den Grund.', 'Wann und wo kommt Ihre Cousine an?', 'Wie sieht Ihre Cousine aus?'],
    close: 'Schreiben Sie 40–60 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '사촌이 놀러 와요. 내일 역에 도착하는데 나는 일해야 해요. 친구 레온에게 메시지를 쓰세요.',
      punkte: ['레온에게 도움을 부탁하고 이유를 말하세요.', '사촌은 언제 어디에 도착하나요?', '사촌은 어떻게 생겼나요?'],
      close: '40–60단어로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Lieber Leon,으로 시작했어요.', '부탁과 이유를 썼어요.', '도착 시간과 승강장을 썼어요.', '생김새를 두 가지 이상 썼어요.', '형용사 어미를 확인했어요.', '고맙다고 하고 끝인사로 끝냈어요.'],
  muster: {
    de: [
      'Lieber Leon,',
      'kannst du morgen meine Cousine Yuri vom Bahnhof abholen? Ich muss leider bis 18 Uhr arbeiten. Ihr Zug kommt um 16.20 Uhr auf Gleis 7 an. Yuri ist klein und hat lange schwarze Haare. Sie trägt eine rote Jacke und hat einen großen blauen Koffer. Das wäre sehr nett von dir!',
      'Liebe Grüße\nEunwoo'
    ],
    ko: [
      '레온에게,',
      '내일 제 사촌 유리를 역에서 데려와 줄 수 있어요? 나는 아쉽게도 6시까지 일해야 해요. 유리가 탄 기차는 4시 20분에 7번 승강장에 도착해요. 유리는 키가 작고 머리가 길고 검은색이에요. 빨간 재킷을 입고 큰 파란색 여행 가방을 갖고 있어요. 그래 주면 정말 고맙겠어요!',
      '안녕,\n은우'
    ],
    notes: [
      { de: 'Ihr Zug kommt um 16.20 Uhr auf Gleis 7 an.', ko: '여기서 Ihr는 「그녀의」라는 뜻이고 문장 첫 자리라 대문자예요. an은 맨 끝에 와요.' },
      { de: 'lange schwarze Haare', ko: '관사 없는 복수라 형용사 두 개 모두 -e로 끝나요.' },
      { de: 'einen großen blauen Koffer', ko: '남성 4격이라 형용사 두 개 모두 -en으로 끝나요.' },
      { de: 'Das wäre sehr nett von dir!', ko: 'wäre를 쓰면 「그래 주면 고맙겠어요」라는 정중한 부탁이 돼요.' }
    ]
  }
},

/* ═══════════════════════ B1 ═══════════════════════ */
{
  id: 'b1-01', level: 'B1', no: 1,
  title: 'Antwort auf eine Einladung', titleKo: '집들이 초대에 답장하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'telc Deutsch B1 · Goethe-Zertifikat B1 개인 이메일 유형',
  time: 25, words: [80, 110],
  intro: '친구의 이메일을 읽고 네 가지 요구 사항에 모두 답하는 개인 이메일을 써요. 요구 사항마다 두세 문장으로 쓰고, 접속사로 문장을 이어 글의 흐름을 만드는 연습을 해요.',
  goals: ['네 가지 요구 사항을 빠짐없이, 요구 사항마다 두세 문장으로 써요', 'weil, deshalb, aber로 이유와 결과를 이어요', '도입 문장과 마무리 문장을 넣어 편지 모양을 갖춰요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Lieber Max,' },
    { de: 'Einleitung', ko: '도입 (받은 편지에 반응)', ex: 'vielen Dank für deine Einladung!' },
    { de: 'Leitpunkt 1–4', ko: '요구 사항 1–4 (단락마다 하나)', ex: 'Natürlich komme ich gern. / Soll ich etwas mitbringen? …' },
    { de: 'Schluss', ko: '마무리 문장', ex: 'Ich freue mich schon sehr auf Samstag!' },
    { de: 'Gruß', ko: '끝인사와 이름', ex: 'Liebe Grüße / Sora' }
  ],
  tipps: [
    '요구 사항 하나에 단락 하나를 쓰면 빠뜨린 내용이 없는지 한눈에 보여요.',
    '요구 사항의 단어를 그대로 베끼지 말고 내 문장으로 바꿔 쓰세요.',
    '이유는 weil(동사 맨 끝) 또는 deshalb(동사 바로 뒤)로 이어요.',
    '도입 한 문장과 마무리 한 문장은 점수를 주는 부분이에요. 꼭 넣으세요.'
  ],
  fehler: [
    { f: 'Ich freue mich auf deine Einladung.', r: 'Ich habe mich über deine Einladung gefreut.', e: '초대는 이미 받았으니 über예요. auf는 앞으로 올 일을 기다릴 때 써요.' },
    { f: 'Ich komme später, weil ich muss bis 20 Uhr arbeiten.', r: 'Ich komme später, weil ich bis 20 Uhr arbeiten muss.', e: 'weil 문장에서는 변화한 동사 muss가 맨 끝에 와요.' },
    { f: 'Herzlichen Glückwunsch für die neue Wohnung!', r: 'Herzlichen Glückwunsch zur neuen Wohnung!', e: 'Glückwunsch는 zu와 함께 써요. zu der → zur.' },
    { f: 'Deshalb ich komme etwas später.', r: 'Deshalb komme ich etwas später.', e: 'deshalb는 첫 자리를 차지하므로 동사가 바로 뒤에 와요.' }
  ],
  redemittel: [
    { g: '도입', items: [['Vielen Dank für deine Einladung!', '초대해 줘서 고마워요!'], ['Ich habe mich sehr über deine Nachricht gefreut.', '메시지 받고 정말 기뻤어요.'], ['Herzlichen Glückwunsch zur neuen Wohnung!', '새집 축하해요!']] },
    { g: '가겠다고 말하기', items: [['Natürlich komme ich gern.', '당연히 기꺼이 갈게요.'], ['Ich komme auf jeden Fall.', '꼭 갈게요.'], ['Leider kann ich nicht kommen, weil …', '아쉽지만 … 때문에 못 가요.']] },
    { g: '묻기', items: [['Soll ich etwas mitbringen?', '뭐 좀 가져갈까요?'], ['Ich kann zum Beispiel einen Salat machen.', '예를 들면 샐러드를 만들 수 있어요.'], ['Brauchst du noch etwas für die Wohnung?', '집에 필요한 것이 더 있어요?']] },
    { g: '늦는 이유 말하기', items: [['Leider kann ich erst gegen 21 Uhr kommen.', '아쉽지만 9시쯤에야 갈 수 있어요.'], ['…, weil ich bis 20 Uhr arbeiten muss.', '8시까지 일해야 해서 …'], ['Ich habe vorher noch einen Termin, deshalb komme ich später.', '그 전에 약속이 있어서 늦게 가요.']] },
    { g: '부탁하기', items: [['Kannst du mir bitte erklären, wie ich zu dir komme?', '집까지 어떻게 가는지 설명해 줄래요?'], ['Könntest du mir den Weg beschreiben?', '가는 길을 알려 줄 수 있어요?'], ['Welche Straßenbahn muss ich nehmen?', '어떤 트램을 타야 해요?']] },
    { g: '마무리', items: [['Ich freue mich schon auf die Party!', '파티가 벌써 기대돼요!'], ['Bis Samstag!', '토요일에 만나요!'], ['Liebe Grüße', '안부를 전해요']] }
  ],
  uebung: [
    { t: 'fill', q: 'Ich komme etwas später, weil ich bis 20 Uhr arbeiten ___.', a: ['muss'], e: 'weil 문장에서는 변화한 동사가 맨 끝에 와요.' },
    { t: 'mc', q: 'Herzlichen Glückwunsch ___ neuen Wohnung!', o: ['für die', 'zur', 'an die'], a: 1, e: 'Glückwunsch zu + 3격. zu der neuen Wohnung → zur neuen Wohnung.' },
    { t: 'mc', q: '이미 받은 초대에 고맙다고 할 때 알맞은 것은?', o: ['Ich freue mich auf deine Einladung.', 'Ich habe mich über deine Einladung gefreut.', 'Ich freue mich an deiner Einladung.'], a: 1, e: '이미 일어난 일이 기쁠 때는 sich freuen über예요.' },
    { t: 'fix', q: 'Deshalb ich komme erst um 21 Uhr.', a: ['Deshalb komme ich erst um 21 Uhr.'], e: 'deshalb 뒤에는 동사가 바로 와요.' },
    { t: 'fill', q: 'Kannst du mir erklären, ___ ich zu dir komme?', a: ['wie'], e: '간접의문문이에요. 의문사 wie로 시작하고 동사 komme는 맨 끝이에요.' },
    { t: 'mc', q: '요구 사항 「길 안내를 부탁하세요」에 맞는 문장은?', o: ['Wie geht es dir in der neuen Wohnung?', 'Kannst du mir bitte den Weg vom Bahnhof zu dir beschreiben?', 'Ich weiß, wo du wohnst.'], a: 1, e: '첫 문장은 안부, 셋째 문장은 길을 안다는 말이라 부탁이 아니에요.' }
  ],
  aufgabe: {
    lead: 'Ihr Freund Max hat Ihnen geschrieben:',
    brief: 'Hallo!\nEndlich habe ich eine eigene Wohnung gefunden – mitten in der Stadt! Am Samstag, den 22. November, feiere ich eine Einweihungsparty. Kommst du? Ich würde mich riesig freuen!\nMax',
    punkte: ['Gratulieren Sie und sagen Sie, ob Sie kommen.', 'Fragen Sie, was Sie mitbringen können.', 'Sie kommen später: Erklären Sie, warum.', 'Bitten Sie Max um eine Wegbeschreibung.'],
    close: 'Antworten Sie Max. Schreiben Sie etwa 80–110 Wörter. Schreiben Sie etwas zu allen vier Punkten. Denken Sie an Anrede, Einleitung, Schluss und Gruß.',
    ko: {
      lead: '친구 막스가 이메일을 보냈어요.',
      brief: '안녕하세요!\n드디어 제 집을 구했어요. 시내 한가운데예요! 11월 22일 토요일에 집들이를 해요. 올 거죠? 와 주면 정말 기쁠 거예요!\n막스',
      punkte: ['축하하고, 갈 수 있는지 말하세요.', '무엇을 가져가면 좋을지 물어보세요.', '늦게 가요. 이유를 설명하세요.', '막스에게 길 안내를 부탁하세요.'],
      close: '막스에게 답장하세요. 80–110단어 정도로 쓰세요. 네 가지 내용을 모두 쓰세요. 부르는 말, 도입, 마무리, 끝인사를 잊지 마세요.'
    }
  },
  check: ['도입 문장(초대에 대한 감사나 반응)을 썼어요.', '축하하고 갈 수 있다고 말했어요.', '무엇을 가져갈지 물었어요.', '늦는 이유를 weil이나 deshalb로 설명했어요.', '길 안내를 부탁했어요.', '마무리 문장과 끝인사를 썼어요.', '80단어 이상 썼어요.'],
  muster: {
    de: [
      'Lieber Max,',
      'vielen Dank für deine Einladung! Herzlichen Glückwunsch zur neuen Wohnung – mitten in der Stadt, das ist ja toll! Natürlich komme ich gern zu deiner Party.',
      'Soll ich etwas mitbringen? Ich kann zum Beispiel einen Kartoffelsalat machen oder Getränke kaufen.',
      'Leider kann ich erst gegen 21 Uhr kommen, weil ich am Samstag bis 20 Uhr im Café arbeiten muss. Ich hoffe, das ist kein Problem.',
      'Kannst du mir noch erklären, wie ich zu dir komme? Ich kenne die Gegend nicht so gut. Welche Straßenbahn muss ich nehmen?',
      'Ich freue mich schon sehr auf Samstag!',
      'Liebe Grüße\nSora'
    ],
    ko: [
      '막스에게,',
      '초대해 줘서 고마워요! 새집 축하해요. 시내 한가운데라니 정말 좋네요! 당연히 파티에 기꺼이 갈게요.',
      '뭐 좀 가져갈까요? 예를 들면 감자샐러드를 만들거나 음료를 사 갈 수 있어요.',
      '아쉽지만 9시쯤에야 갈 수 있어요. 토요일에 카페에서 8시까지 일해야 하거든요. 괜찮으면 좋겠어요.',
      '집까지 어떻게 가는지 알려 줄래요? 그 동네를 잘 몰라서요. 어떤 트램을 타야 해요?',
      '토요일이 벌써 정말 기대돼요!',
      '안부를 전하며,\n소라'
    ],
    notes: [
      { de: 'vielen Dank für deine Einladung!', ko: '받은 편지에 반응하는 도입 문장이에요.' },
      { de: 'das ist ja toll!', ko: 'ja는 놀라움이나 감탄을 더하는 화법 불변화사예요.' },
      { de: '…, weil ich … arbeiten muss.', ko: '늦는 이유를 weil로 이었어요. 변화한 동사 muss가 맨 끝이에요.' },
      { de: 'Kannst du mir noch erklären, wie ich zu dir komme?', ko: '간접의문문으로 부탁해서 자연스러워요.' },
      { de: 'Ich freue mich schon sehr auf Samstag!', ko: '앞으로 올 일이라 auf를 썼어요. 마무리 문장 역할을 해요.' }
    ]
  }
},
{
  id: 'b1-02', level: 'B1', no: 2,
  title: 'Eine E-Mail an die Nachbarin', titleKo: '이웃에게 파티 알리고 부탁하기',
  type: 'Halbformelle E-Mail', typeKo: '반격식 이메일',
  exam: 'telc Deutsch B1 반격식 편지 유형',
  time: 25, words: [80, 110],
  intro: '이웃에게 파티를 알리고, 미리 사과하고, 초대하고, 부탁까지 하는 반격식 이메일을 써요. Sie로 정중하게 쓰면서도 딱딱하지 않게 쓰는 표현을 익혀요.',
  goals: ['Sie, Ihnen, Ihr를 대문자로 바르게 써요', 'sich entschuldigen, Könnten Sie …?로 정중하게 사과하고 부탁해요', 'wenn 문장으로 조건과 바람을 말해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Frau Schulz,' },
    { de: 'Information', ko: '파티 알림', ex: 'am Samstag feiere ich meinen 30. Geburtstag.' },
    { de: 'Entschuldigung', ko: '미리 사과', ex: 'Dafür möchte ich mich schon jetzt entschuldigen.' },
    { de: 'Einladung', ko: '초대', ex: 'Ich würde mich freuen, wenn Sie auch vorbeikommen.' },
    { de: 'Bitte', ko: '부탁', ex: 'Könnten Sie vielleicht ein Paket für mich annehmen?' },
    { de: 'Gruß', ko: '끝인사', ex: 'Herzliche Grüße / Ihre Mina Choi' }
  ],
  tipps: [
    '존칭 Sie와 Ihnen, Ihr, Ihre는 문장 가운데서도 대문자로 써요. 소문자로 쓰면 「그들」이라는 뜻이 돼요.',
    'Könnten Sie …?, Ich hätte eine Bitte, Das wäre sehr nett는 반격식 편지에서 그대로 쓰는 정중한 표현이에요.',
    '사과에는 해결책을 함께 쓰면 좋아요. Ab 22 Uhr machen wir die Musik leiser.',
    '끝에 Ihre(여자) 또는 Ihr(남자)를 이름 앞에 붙이면 반격식다운 마무리가 돼요.'
  ],
  fehler: [
    { f: 'Ich entschuldige für den Lärm.', r: 'Ich entschuldige mich für den Lärm.', e: 'sich entschuldigen은 재귀동사라 mich가 꼭 필요해요.' },
    { f: 'Ich danke ihnen sehr.', r: 'Ich danke Ihnen sehr.', e: '존칭 Ihnen은 대문자예요. ihnen은 「그들에게」예요.' },
    { f: 'Könnten Sie für mich ein Paket nehmen?', r: 'Könnten Sie ein Paket für mich annehmen?', e: '택배를 대신 받아 주는 것은 annehmen이에요.' },
    { f: 'Vielen Dank in Voraus!', r: 'Vielen Dank im Voraus!', e: '「미리 감사합니다」는 im Voraus예요.' }
  ],
  redemittel: [
    { g: '알리기', items: [['ich möchte Ihnen kurz Bescheid sagen: …', '짧게 알려 드리고 싶어요.'], ['Am Samstag feiere ich meinen Geburtstag.', '토요일에 생일 파티를 해요.'], ['Die Feier beginnt um 19 Uhr.', '파티는 7시에 시작해요.']] },
    { g: '사과하기', items: [['Es kann leider etwas lauter werden.', '아쉽지만 조금 시끄러울 수 있어요.'], ['Dafür möchte ich mich schon jetzt entschuldigen.', '미리 사과드리고 싶어요.'], ['Wenn es Sie stört, klingeln Sie bitte einfach bei mir.', '방해가 되면 그냥 벨을 눌러 주세요.']] },
    { g: '초대하기', items: [['Ich würde mich freuen, wenn Sie auch vorbeikommen.', '들러 주시면 기쁘겠어요.'], ['Sie sind herzlich eingeladen!', '진심으로 초대할게요!']] },
    { g: '부탁하기', items: [['Außerdem hätte ich noch eine Bitte: …', '그리고 부탁이 하나 있어요.'], ['Könnten Sie vielleicht ein Paket für mich annehmen?', '혹시 택배를 대신 받아 주실 수 있을까요?'], ['Das wäre sehr nett von Ihnen.', '그래 주시면 정말 고맙겠어요.'], ['Vielen Dank im Voraus!', '미리 감사드려요!']] },
    { g: '끝인사', items: [['Herzliche Grüße', '따뜻한 안부를 전해요'], ['Ihre Mina Choi', '최미나 드림 (여자)'], ['Ihr Daniel Han', '한다니엘 드림 (남자)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Ich möchte ___ schon jetzt für den Lärm entschuldigen.', a: ['mich'], e: 'sich entschuldigen은 재귀동사예요. ich와 함께 쓰면 mich예요.' },
    { t: 'mc', q: 'Frau Schulz에게 쓴 문장에서 바른 것은?', o: ['Ich danke ihnen sehr.', 'Ich danke Ihnen sehr.', 'Ich danke dir sehr.'], a: 1, e: '존칭은 대문자 Ihnen이에요.' },
    { t: 'fill', q: 'Könnten Sie vielleicht ein Paket für mich ___?', a: ['annehmen'], e: '택배를 대신 받다 = ein Paket annehmen. 원형이라 맨 끝에 붙여 써요.' },
    { t: 'mc', q: '정중한 부탁 뒤에 붙이기 좋은 문장은?', o: ['Das wäre sehr nett von Ihnen.', 'Das ist Ihre Aufgabe.', 'Machen Sie das!'], a: 0, e: '접속법 II wäre로 부드럽게 고마움을 미리 전해요.' },
    { t: 'fix', q: 'Vielen Dank in Voraus!', a: ['Vielen Dank im Voraus!'], e: 'in + dem → im. im Voraus는 굳은 표현이에요.' },
    { t: 'fill', q: 'Ich würde mich freuen, ___ Sie auch kommen.', a: ['wenn'], e: '「…하면 기쁘겠다」는 wenn 문장으로 이어요. 동사 kommen은 맨 끝이에요.' }
  ],
  aufgabe: {
    lead: 'Sie feiern am Samstag Ihren Geburtstag in Ihrer Wohnung. Schreiben Sie Ihrer Nachbarin Frau Schulz eine E-Mail.',
    punkte: ['Informieren Sie Frau Schulz über die Feier.', 'Entschuldigen Sie sich schon jetzt für den Lärm.', 'Laden Sie Frau Schulz ein.', 'Sie sind am Samstagvormittag nicht zu Hause: Bitten Sie Frau Schulz, ein Paket für Sie anzunehmen.'],
    close: 'Schreiben Sie etwa 80–110 Wörter. Denken Sie an Anrede, Einleitung, Schluss und Gruß.',
    ko: {
      lead: '토요일에 집에서 생일 파티를 해요. 이웃 슐츠 씨에게 이메일을 쓰세요.',
      punkte: ['슐츠 씨에게 파티를 알리세요.', '시끄러울 수 있다고 미리 사과하세요.', '슐츠 씨를 초대하세요.', '토요일 오전에 집에 없어요. 택배를 대신 받아 달라고 부탁하세요.'],
      close: '80–110단어 정도로 쓰세요. 부르는 말, 도입, 마무리, 끝인사를 잊지 마세요.'
    }
  },
  check: ['Liebe Frau Schulz,로 시작했어요.', '파티 날짜와 시간을 알렸어요.', 'sich entschuldigen으로 미리 사과했어요.', '슐츠 씨를 초대했어요.', '택배를 받아 달라고 정중하게 부탁했어요.', 'Sie, Ihnen, Ihr를 모두 대문자로 썼어요.', '80단어 이상 썼어요.'],
  muster: {
    de: [
      'Liebe Frau Schulz,',
      'ich möchte Ihnen kurz Bescheid sagen: Am Samstag feiere ich meinen 30. Geburtstag in meiner Wohnung. Die Feier beginnt um 19 Uhr, und ich erwarte etwa fünfzehn Gäste.',
      'Es kann leider etwas lauter werden. Dafür möchte ich mich schon jetzt entschuldigen. Ab 22 Uhr machen wir die Musik leiser.',
      'Ich würde mich sehr freuen, wenn Sie auch vorbeikommen. Es gibt Kuchen und koreanisches Essen!',
      'Außerdem hätte ich noch eine Bitte: Am Samstagvormittag bin ich nicht zu Hause, aber ich erwarte ein Paket. Könnten Sie es vielleicht für mich annehmen? Das wäre sehr nett.',
      'Herzliche Grüße\nIhre Mina Choi'
    ],
    ko: [
      '슐츠 씨께,',
      '짧게 알려 드리고 싶은 것이 있어요. 토요일에 저희 집에서 서른 번째 생일 파티를 해요. 파티는 7시에 시작하고, 손님은 열다섯 명쯤 올 거예요.',
      '아쉽지만 조금 시끄러울 수 있어요. 미리 사과드려요. 10시부터는 음악 소리를 줄일게요.',
      '슐츠 씨도 들러 주시면 정말 기쁘겠어요. 케이크와 한국 음식이 있어요!',
      '그리고 부탁이 하나 있어요. 토요일 오전에 제가 집에 없는데 택배가 올 예정이에요. 혹시 대신 받아 주실 수 있을까요? 그래 주시면 정말 고맙겠어요.',
      '따뜻한 안부를 전하며,\n최미나 드림'
    ],
    notes: [
      { de: 'ich möchte Ihnen kurz Bescheid sagen:', ko: 'Bescheid sagen = 알려 주다. 반격식 편지의 무난한 도입이에요.' },
      { de: 'Dafür möchte ich mich … entschuldigen.', ko: 'dafür가 앞 문장의 「시끄러운 것」을 가리켜요. 재귀대명사 mich를 빠뜨리지 않았어요.' },
      { de: 'Ab 22 Uhr machen wir die Musik leiser.', ko: '사과 뒤에 해결책을 붙여 상대를 배려했어요.' },
      { de: 'Außerdem hätte ich noch eine Bitte:', ko: '접속법 II hätte로 부탁을 부드럽게 꺼냈어요.' },
      { de: 'Ihre Mina Choi', ko: '여자가 쓴 편지라 Ihre예요. 남자라면 Ihr예요.' }
    ]
  }
},
{
  id: 'b1-03', level: 'B1', no: 3,
  title: 'Online einkaufen – ja oder nein?', titleKo: '토론 게시판에 의견 쓰기',
  type: 'Diskussionsbeitrag', typeKo: '토론 글',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 2와 같은 유형',
  time: 25, words: [80, 110],
  intro: '방송 토론을 보고 온라인 게시판에 내 의견을 쓰는 글이에요. 편지가 아니라서 부르는 말과 끝인사가 없어요. 의견을 밝히고, 이유를 대고, 내 경험에서 예를 하나 들어요.',
  goals: ['Meiner Meinung nach, Ich finde, dass …로 의견을 말해요', '다른 사람의 의견에 동의하거나 반대해요', '이유와 경험을 weil, zum Beispiel, deshalb로 이어요'],
  aufbau: [
    { de: 'Bezug', ko: '읽은 의견에 반응', ex: 'Ich kann Paul verstehen, aber ich sehe das anders.' },
    { de: 'Meinung', ko: '내 의견', ex: 'Meiner Meinung nach ist Online-Shopping sehr praktisch.' },
    { de: 'Begründung', ko: '이유', ex: '…, weil man viel Zeit spart.' },
    { de: 'Beispiel', ko: '내 경험에서 든 예', ex: 'Letzten Monat habe ich zum Beispiel einen Rucksack gekauft.' },
    { de: 'Schluss', ko: '마무리 (정리하는 한 문장)', ex: 'Deshalb finde ich: Am besten ist eine Mischung aus beidem.' }
  ],
  tipps: [
    '토론 글은 편지가 아니에요. Liebe …나 Viele Grüße 없이 바로 의견으로 시작해요.',
    '게시판에 올라온 의견의 문장을 그대로 베끼지 마세요. 그 의견에 동의하는지 반대하는지 내 말로 밝혀요.',
    '의견만 쓰면 내용이 부족해요. 이유 하나와 내 경험에서 나온 예 하나를 꼭 넣으세요.',
    '실제 시험에는 요구 사항이 따로 주어지지 않아요. 의견 → 이유 → 예 → 마무리 순서를 외워 두면 바로 쓸 수 있어요.'
  ],
  fehler: [
    { f: 'Meiner Meinung nach Online-Shopping ist praktisch.', r: 'Meiner Meinung nach ist Online-Shopping praktisch.', e: 'Meiner Meinung nach가 첫 자리를 차지하므로 동사 ist가 바로 뒤에 와요.' },
    { f: 'Ich finde, dass Online-Shopping ist praktisch.', r: 'Ich finde, dass Online-Shopping praktisch ist.', e: 'dass 문장에서는 동사가 맨 끝에 와요.' },
    { f: 'Ich stimme diese Meinung zu.', r: 'Ich stimme dieser Meinung zu.', e: 'zustimmen은 3격과 함께 써요.' },
    { f: 'Obwohl es praktisch ist, aber ich kaufe lieber im Geschäft.', r: 'Obwohl es praktisch ist, kaufe ich lieber im Geschäft.', e: 'obwohl과 aber를 함께 쓰지 않아요. obwohl 문장 뒤의 주문장은 동사로 시작해요.' }
  ],
  redemittel: [
    { g: '다른 의견에 반응하기', items: [['Ich bin ganz Pauls Meinung.', '파울의 의견에 전적으로 동의해요.'], ['Ich stimme Paul zu.', '파울의 말에 동의해요.'], ['Ich kann Paul verstehen, aber ich sehe das anders.', '파울의 말은 이해하지만 저는 다르게 생각해요.'], ['Da bin ich anderer Meinung.', '그 점에서는 생각이 달라요.']] },
    { g: '의견 말하기', items: [['Meiner Meinung nach ist Online-Shopping praktisch.', '제 생각에는 온라인 쇼핑이 편리해요.'], ['Ich finde, dass man im Internet viel Zeit spart.', '인터넷에서는 시간을 많이 아낄 수 있다고 생각해요.'], ['Ich bin der Meinung, dass …', '저는 …라고 생각해요.'], ['Für mich ist wichtig, dass …', '저에게는 …이 중요해요.']] },
    { g: '이유 대기', items: [['…, weil man die Preise vergleichen kann.', '가격을 비교할 수 있어서요.'], ['Der Grund dafür ist, dass …', '그 이유는 …이기 때문이에요.'], ['Ein Vorteil ist, dass …', '한 가지 장점은 …이라는 점이에요.'], ['Ein Nachteil ist, dass …', '한 가지 단점은 …이라는 점이에요.']] },
    { g: '예 들기', items: [['Letzten Monat habe ich zum Beispiel …', '예를 들어 지난달에 저는 …'], ['Ich habe selbst erlebt, dass …', '…을 직접 겪은 적이 있어요.'], ['Bei mir ist es so: …', '제 경우는 이래요. …']] },
    { g: '반대쪽도 인정하기', items: [['Natürlich gibt es auch Nachteile.', '물론 단점도 있어요.'], ['Obwohl es praktisch ist, kaufe ich lieber im Geschäft.', '편리하기는 하지만 저는 가게에서 사는 것을 더 좋아해요.'], ['Auf der anderen Seite …', '다른 한편으로는 …']] },
    { g: '마무리하기', items: [['Deshalb finde ich: …', '그래서 저는 이렇게 생각해요. …'], ['Am besten ist eine Mischung aus beidem.', '두 가지를 섞는 것이 가장 좋아요.'], ['Das muss jeder selbst entscheiden.', '그건 각자 정할 일이에요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Meiner Meinung nach Online-Shopping ist praktisch.', a: ['Meiner Meinung nach ist Online-Shopping praktisch.'], e: 'Meiner Meinung nach 뒤에는 동사가 바로 와요.' },
    { t: 'fill', q: 'Ich finde, dass man im Internet viel Zeit ___. (sparen)', a: ['spart'], e: 'dass 문장에서는 동사가 맨 끝에 와요. 주어 man에 맞춰 spart예요.' },
    { t: 'mc', q: 'Ich stimme ___ zu.', o: ['diese Meinung', 'dieser Meinung', 'diesen Meinung'], a: 1, e: 'zustimmen + 3격이에요. die Meinung의 3격은 dieser Meinung이에요.' },
    { t: 'fill', q: 'Ich kaufe lieber im Geschäft, ___ Online-Shopping praktisch ist.', a: ['obwohl', 'auch wenn'], e: '「~이지만」으로 반대되는 내용을 잇는 접속사예요. 동사 ist가 끝에 있어요.' },
    { t: 'mc', q: '「내 경험에서 든 예」로 알맞은 문장은?', o: ['Viele Leute kaufen heute im Internet ein.', 'Letzte Woche habe ich online Schuhe bestellt, aber sie waren zu klein.', 'Online-Shopping hat Vorteile und Nachteile.'], a: 1, e: '내가 직접 겪은 일을 과거 시제로 쓴 문장이 경험에서 든 예예요. 나머지 둘은 일반적인 말이에요.' },
    { t: 'fix', q: 'Obwohl es praktisch ist, aber ich kaufe lieber im Geschäft.', a: ['Obwohl es praktisch ist, kaufe ich lieber im Geschäft.', 'Es ist praktisch, aber ich kaufe lieber im Geschäft.'], e: 'obwohl 문장 뒤에서는 aber 없이 동사 kaufe가 바로 와요. obwohl을 빼고 aber만 써도 돼요.' }
  ],
  aufgabe: {
    lead: 'Sie haben im Fernsehen eine Diskussionssendung zum Thema „Online einkaufen“ gesehen. Im Online-Gästebuch der Sendung finden Sie folgende Meinung:',
    brief: 'Paul: Ich kaufe fast nichts mehr im Internet. Die Kleidung passt oft nicht, und dann muss ich alles zurückschicken. Außerdem schließen immer mehr kleine Geschäfte in unserer Stadt. Das finde ich sehr schade.',
    punkte: ['Sagen Sie Ihre Meinung zum Thema.', 'Begründen Sie Ihre Meinung.', 'Nennen Sie ein Beispiel aus Ihrer eigenen Erfahrung.'],
    close: 'Schreiben Sie nun Ihre Meinung zum Thema (circa 80 Wörter).',
    ko: {
      lead: '텔레비전에서 「온라인 쇼핑」을 주제로 한 토론 프로그램을 봤어요. 프로그램의 온라인 게시판에 이런 의견이 올라와 있어요.',
      brief: '파울: 저는 이제 인터넷에서 거의 아무것도 사지 않아요. 옷이 안 맞을 때가 많고, 그러면 전부 반품해야 해요. 게다가 우리 도시에서는 작은 가게들이 점점 더 많이 문을 닫고 있어요. 그게 정말 안타까워요.',
      punkte: ['주제에 대한 내 의견을 말하세요.', '의견의 이유를 대세요.', '내 경험에서 예를 하나 드세요.'],
      close: '이제 이 주제에 대한 내 의견을 쓰세요. (80단어 정도)'
    }
  },
  check: ['부르는 말과 끝인사 없이 썼어요.', '게시판의 의견에 동의하는지 반대하는지 밝혔어요.', '내 의견을 분명하게 썼어요.', '이유를 weil이나 dass로 이었어요.', '내 경험에서 예를 하나 들었어요.', '마무리 문장을 썼어요.', '80단어 이상 썼어요.'],
  muster: {
    de: [
      'Ich kann Paul verstehen, aber ich sehe das anders. Meiner Meinung nach ist Online-Shopping sehr praktisch, weil man viel Zeit spart. Ich arbeite bis 19 Uhr, und danach sind viele Geschäfte schon geschlossen. Im Internet kann ich auch abends bestellen und in Ruhe die Preise vergleichen.',
      'Letzten Monat habe ich zum Beispiel einen Rucksack gekauft. Im Internet war er 20 Euro billiger als im Geschäft.',
      'Natürlich gibt es auch Nachteile. Schuhe und Hosen kaufe ich lieber im Laden, weil ich sie dort anprobieren kann. Deshalb finde ich: Am besten ist eine Mischung aus beidem.'
    ],
    ko: [
      '파울의 말은 이해하지만 저는 다르게 생각해요. 제 생각에는 온라인 쇼핑이 아주 편리해요. 시간을 많이 아낄 수 있어서요. 저는 저녁 7시까지 일하는데, 그 뒤에는 많은 가게가 이미 문을 닫아요. 인터넷에서는 저녁에도 주문할 수 있고 가격도 차분히 비교할 수 있어요.',
      '예를 들어 지난달에 배낭을 하나 샀어요. 인터넷에서는 가게보다 20유로 더 쌌어요.',
      '물론 단점도 있어요. 신발과 바지는 가게에서 사는 것을 더 좋아해요. 거기서는 입어 보고 신어 볼 수 있어서요. 그래서 저는 이렇게 생각해요. 두 가지를 섞는 것이 가장 좋아요.'
    ],
    notes: [
      { de: 'Ich kann Paul verstehen, aber ich sehe das anders.', ko: '게시판의 의견에 먼저 반응한 뒤 내 의견으로 넘어가요.' },
      { de: 'Meiner Meinung nach ist Online-Shopping sehr praktisch, weil …', ko: 'Meiner Meinung nach 뒤에 동사 ist가 바로 왔어요. 이유는 weil로 이었어요.' },
      { de: 'Letzten Monat habe ich zum Beispiel einen Rucksack gekauft.', ko: '내 경험에서 든 예예요. 지난 일이라 현재완료로 썼어요.' },
      { de: '20 Euro billiger als im Geschäft', ko: '「비교급 + als」로 두 곳의 가격을 비교했어요.' },
      { de: 'Natürlich gibt es auch Nachteile.', ko: '반대쪽도 인정하면 글이 균형 있어 보여요.' },
      { de: 'Deshalb finde ich: …', ko: '쌍점(:) 뒤에 결론을 한 문장으로 정리했어요.' }
    ]
  }
},
{
  id: 'b1-04', level: 'B1', no: 4,
  title: 'Wie war der Kochkurs?', titleKo: '친구에게 경험 전하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 1과 같은 유형',
  time: 20, words: [80, 110],
  intro: '함께 가지 못한 친구에게 요리 수업이 어땠는지 전하는 이메일을 써요. 이 유형의 요구 사항은 늘 같은 순서로 나와요. 설명하기, 이유 대기, 제안하기예요.',
  goals: ['지난 일을 현재완료와 과거형(war, hatte)으로 설명해요', 'am besten과 weil로 가장 좋았던 것과 이유를 말해요', 'Wie wäre es, wenn …?로 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Julia,' },
    { de: 'Einleitung', ko: '도입', ex: 'schade, dass du am Samstag nicht dabei sein konntest!' },
    { de: 'Beschreiben', ko: '설명하기', ex: 'Der Kochkurs war wirklich toll. Wir waren zu acht.' },
    { de: 'Begründen', ko: '이유 대기', ex: 'Am besten hat mir das Curry geschmeckt, weil es scharf war.' },
    { de: 'Vorschlag', ko: '제안하기', ex: 'Wie wäre es, wenn wir nächsten Samstag zusammen kochen?' },
    { de: 'Schluss und Gruß', ko: '마무리와 끝인사', ex: 'Melde dich bald! / Liebe Grüße / Minseo' }
  ],
  tipps: [
    '과제의 동사를 보세요. Beschreiben Sie는 어땠는지 두세 문장으로, Begründen Sie는 weil로 이유를, Machen Sie einen Vorschlag는 언제 어디서 할지 구체적으로 제안하라는 뜻이에요.',
    '지난 일은 현재완료로 쓰고, sein과 haben은 과거형 war, hatte를 써요. Der Kurs war toll. Wir haben gekocht.',
    '「좋았다」만 쓰지 말고 누가 있었는지, 무엇을 했는지, 분위기가 어땠는지 가운데 두 가지를 쓰면 설명이 충분해요.',
    '채점 기준에 글의 짜임이 들어 있어요. 부르는 말, 도입 한 문장, 마무리 한 문장, 끝인사를 빠뜨리지 마세요.'
  ],
  fehler: [
    { f: 'Der Kurs hat mir sehr gefallt.', r: 'Der Kurs hat mir sehr gefallen.', e: 'gefallen의 과거분사는 gefallen이에요.' },
    { f: 'Das Curry war lecker, weil es war scharf.', r: 'Das Curry war lecker, weil es scharf war.', e: 'weil 문장에서는 동사 war가 맨 끝에 와요.' },
    { f: 'Wie wäre es, wenn wir kochen zusammen?', r: 'Wie wäre es, wenn wir zusammen kochen?', e: 'wenn 문장에서도 동사가 맨 끝에 와요.' },
    { f: 'Hast du Lust, zusammen kochen?', r: 'Hast du Lust, zusammen zu kochen?', e: 'Lust haben 뒤에는 zu + 원형이 와요.' }
  ],
  redemittel: [
    { g: '도입', items: [['Schade, dass du nicht dabei sein konntest!', '함께하지 못해서 아쉬웠어요!'], ['Wie geht es dir? Ich habe am Samstag an dich gedacht.', '어떻게 지내요? 토요일에 생각이 났어요.'], ['Ich muss dir unbedingt vom Kochkurs erzählen.', '요리 수업 이야기를 꼭 해 주고 싶어요.']] },
    { g: '설명하기', items: [['Der Kochkurs war wirklich toll.', '요리 수업은 정말 좋았어요.'], ['Wir waren zu acht.', '우리는 여덟 명이었어요.'], ['Wir haben zusammen ein Menü gekocht.', '함께 코스 요리를 만들었어요.'], ['Die Köchin hat alles sehr gut erklärt.', '요리사 선생님이 모든 것을 아주 잘 설명해 줬어요.'], ['Die Stimmung war super.', '분위기가 아주 좋았어요.']] },
    { g: '가장 좋았던 것과 이유', items: [['Am besten hat mir das Curry geschmeckt, weil …', '카레가 가장 맛있었어요. …해서요.'], ['Besonders gut hat mir gefallen, dass …', '…이 특히 마음에 들었어요.'], ['So etwas hatte ich noch nie gegessen.', '그런 음식은 한 번도 먹어 본 적이 없었어요.']] },
    { g: '제안하기', items: [['Wie wäre es, wenn wir zusammen kochen?', '우리 같이 요리하면 어때요?'], ['Hast du Lust, nächsten Samstag zu mir zu kommen?', '다음 토요일에 우리 집에 올래요?'], ['Wir könnten das Curry zusammen kochen.', '카레를 같이 만들 수도 있어요.'], ['Ich schlage vor, dass wir uns am Wochenende treffen.', '주말에 만나면 좋겠어요.']] },
    { g: '마무리', items: [['Melde dich bald!', '곧 연락 주세요!'], ['Ich freue mich auf deine Antwort.', '답장 기다릴게요.'], ['Liebe Grüße', '안부를 전해요']] }
  ],
  uebung: [
    { t: 'fill', q: 'Der Kochkurs hat mir sehr gut ___. (gefallen)', a: ['gefallen'], e: 'gefallen은 원형과 과거분사의 모양이 같아요.' },
    { t: 'fix', q: 'Wie wäre es, wenn wir kochen zusammen?', a: ['Wie wäre es, wenn wir zusammen kochen?'], e: 'wenn 문장에서는 동사가 맨 끝에 와요.' },
    { t: 'mc', q: 'Hast du Lust, ___?', o: ['mitkommen', 'mitzukommen', 'zu mitkommen'], a: 1, e: '분리동사는 zu가 접두어와 동사 사이에 들어가요. mit + zu + kommen.' },
    { t: 'fill', q: 'Schade, dass du nicht dabei sein ___. (können, 과거형)', a: ['konntest'], e: 'können의 과거형은 konnte예요. du에 맞춰 konntest가 되고, dass 문장이라 맨 끝에 와요.' },
    { t: 'mc', q: '요구 사항 「Begründen Sie: Welches Gericht hat Ihnen am besten geschmeckt und warum?」에 가장 알맞은 문장은?', o: ['Wir haben drei Gerichte gekocht.', 'Am besten hat mir die Suppe geschmeckt, weil sie schön scharf war.', 'Die Suppe war das erste Gericht.'], a: 1, e: 'Begründen은 이유를 대라는 뜻이에요. 가장 맛있었던 음식과 weil로 이은 이유가 함께 있어야 해요.' },
    { t: 'fill', q: 'Am ___ hat mir die Nachspeise geschmeckt. (gut, 최상급)', a: ['besten'], e: 'gut의 최상급은 am besten이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben am Samstag einen Kochkurs besucht. Ihre Freundin Julia wollte mitkommen, hatte aber keine Zeit.',
    punkte: ['Beschreiben Sie: Wie war der Kochkurs?', 'Begründen Sie: Welches Gericht hat Ihnen am besten geschmeckt und warum?', 'Machen Sie einen Vorschlag für einen gemeinsamen Kochabend.'],
    close: 'Schreiben Sie eine E-Mail (circa 80 Wörter). Schreiben Sie etwas zu allen drei Punkten. Achten Sie auf den Textaufbau (Anrede, Einleitung, Reihenfolge der Inhaltspunkte, Schluss).',
    ko: {
      lead: '토요일에 요리 수업에 다녀왔어요. 친구 율리아도 같이 가고 싶어 했지만 시간이 없었어요.',
      punkte: ['설명하세요: 요리 수업은 어땠나요?', '이유를 대세요: 어떤 음식이 가장 맛있었고, 왜 그랬나요?', '함께 요리하는 저녁 모임을 제안하세요.'],
      close: '이메일을 쓰세요. (80단어 정도) 세 가지 내용을 모두 쓰세요. 글의 짜임(부르는 말, 도입, 내용 순서, 마무리)에 신경 쓰세요.'
    }
  },
  check: ['부르는 말과 도입 문장을 썼어요.', '요리 수업이 어땠는지 두 문장 이상으로 설명했어요.', '가장 맛있었던 음식과 이유를 썼어요.', '언제, 어디서 할지 구체적으로 제안했어요.', '지난 일을 현재완료나 과거형으로 썼어요.', '마무리 문장과 끝인사를 썼어요.', '80단어 이상 썼어요.'],
  muster: {
    de: [
      'Liebe Julia,',
      'schade, dass du am Samstag nicht dabei sein konntest! Der Kochkurs war wirklich toll. Wir waren zu acht und haben zusammen ein thailändisches Menü gekocht. Die Köchin hat alles sehr gut erklärt, und die Stimmung war super.',
      'Am besten hat mir das grüne Curry geschmeckt, weil es scharf und gleichzeitig ein bisschen süß war. So etwas hatte ich noch nie gegessen.',
      'Ich habe alle Rezepte mitgenommen. Wie wäre es, wenn wir nächsten Samstag bei mir zusammen kochen? Dann kannst du das Curry selbst probieren. Melde dich bald!',
      'Liebe Grüße\nMinseo'
    ],
    ko: [
      '율리아에게,',
      '토요일에 함께하지 못해서 아쉬웠어요! 요리 수업은 정말 좋았어요. 여덟 명이서 태국식 코스 요리를 함께 만들었어요. 요리사 선생님이 모든 것을 아주 잘 설명해 줬고 분위기도 아주 좋았어요.',
      '그린 카레가 가장 맛있었어요. 매우면서도 살짝 달았거든요. 그런 음식은 한 번도 먹어 본 적이 없었어요.',
      '요리법을 전부 가져왔어요. 다음 토요일에 우리 집에서 같이 요리하면 어때요? 그러면 카레를 직접 맛볼 수 있어요. 곧 연락 주세요!',
      '안부를 전하며,\n민서'
    ],
    notes: [
      { de: 'schade, dass du … nicht dabei sein konntest!', ko: '도입 문장이에요. dass 문장이라 과거형 konntest가 맨 끝에 왔어요.' },
      { de: 'Wir waren zu acht …', ko: '「zu + 숫자」는 「~명이서」라는 뜻이에요. zu zweit, zu dritt, zu acht.' },
      { de: 'Am besten hat mir das grüne Curry geschmeckt, weil …', ko: '가장 좋았던 것(am besten)과 이유(weil)를 한 문장에 담아 두 번째 요구 사항에 정확히 답했어요.' },
      { de: 'So etwas hatte ich noch nie gegessen.', ko: '과거완료(hatte + 과거분사)예요. 그날보다 더 이전의 경험을 말해요.' },
      { de: 'Wie wäre es, wenn wir nächsten Samstag bei mir zusammen kochen?', ko: '언제(nächsten Samstag), 어디서(bei mir)가 들어 있어서 구체적인 제안이 돼요.' }
    ]
  }
},
{
  id: 'b1-05', level: 'B1', no: 5,
  title: 'Anfrage an die Volkshochschule', titleKo: '정보를 요청하는 격식 메일 쓰기',
  type: 'Formelle Anfrage', typeKo: '격식 문의 메일',
  exam: 'telc Deutsch B1 · DTZ 쓰기처럼 요구 사항 네 가지에 답하는 문의 메일 유형',
  time: 30, words: [80, 110],
  intro: '강좌 광고를 보고 시민대학(Volkshochschule)에 정보를 요청하는 격식 메일을 써요. 직접 묻는 질문을 간접의문문으로 바꿔 정중하게 묻는 연습을 해요.',
  goals: ['Könnten Sie mir bitte mitteilen, …로 정중하게 물어요', '간접의문문에서 동사를 끝에 두고, 의문사가 없으면 ob을 써요', '격식 메일의 첫 문장과 마무리 문장을 익혀요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Grund für das Schreiben', ko: '메일을 쓰는 이유', ex: 'in Ihrem Programm habe ich die Anzeige für den Fotokurs gelesen.' },
    { de: 'Eigene Situation', ko: '내 상황', ex: 'Ich fotografiere seit einem Jahr in meiner Freizeit.' },
    { de: 'Fragen', ko: '질문', ex: 'Könnten Sie mir bitte mitteilen, wie viel der Kurs kostet?' },
    { de: 'Schlusssatz', ko: '마무리 문장', ex: 'Über eine baldige Antwort würde ich mich freuen.' },
    { de: 'Gruß', ko: '끝인사', ex: 'Mit freundlichen Grüßen / Hyunwoo Jang' }
  ],
  tipps: [
    '격식 메일에서는 질문을 간접의문문으로 바꾸면 정중해요. Was kostet der Kurs? → Könnten Sie mir bitte mitteilen, was der Kurs kostet?',
    '간접의문문에서는 동사가 맨 끝에 와요. 의문사가 없는 질문(Ja/Nein 질문)은 ob으로 시작해요.',
    '첫 문장에서 무엇을 보고 쓰는지 밝혀요. in Ihrem Programm, auf Ihrer Internetseite, in der Zeitung.',
    '요구 사항 하나에 단락 하나를 쓰고, 질문이 여러 개면 Außerdem으로 이어 주세요.'
  ],
  fehler: [
    { f: 'Können Sie mir sagen, was kostet der Kurs?', r: 'Können Sie mir sagen, was der Kurs kostet?', e: '간접의문문에서는 동사 kostet가 맨 끝에 와요.' },
    { f: 'Ich möchte wissen, wenn es noch freie Plätze gibt.', r: 'Ich möchte wissen, ob es noch freie Plätze gibt.', e: '「~인지 아닌지」는 wenn이 아니라 ob이에요.' },
    { f: 'Ich freue mich auf Ihre Antwort bald.', r: 'Ich freue mich auf Ihre baldige Antwort.', e: 'bald는 부사라서 명사를 꾸밀 수 없어요. 형용사 baldig를 명사 앞에 써요.' },
    { f: 'Ich habe Ihre Anzeige mit großes Interesse gelesen.', r: 'Ich habe Ihre Anzeige mit großem Interesse gelesen.', e: 'mit 뒤는 3격이에요. 관사 없는 중성 3격의 형용사 어미는 -em이에요.' }
  ],
  redemittel: [
    { g: '메일을 쓰는 이유', items: [['In Ihrem Programm habe ich die Anzeige für den Fotokurs gelesen.', '프로그램 안내에서 사진 강좌 광고를 읽었습니다.'], ['Ich interessiere mich sehr für diesen Kurs.', '이 강좌에 관심이 많습니다.'], ['Ich schreibe Ihnen, weil ich noch einige Fragen habe.', '몇 가지 여쭤볼 것이 있어 메일을 드립니다.']] },
    { g: '내 상황 말하기', items: [['Ich fotografiere seit einem Jahr in meiner Freizeit.', '1년 전부터 여가 시간에 사진을 찍고 있습니다.'], ['Ich habe noch nie einen Kurs besucht.', '강좌를 들어 본 적은 아직 없습니다.'], ['Ich habe schon etwas Erfahrung mit …', '…에 경험이 조금 있습니다.'], ['Ich bin Anfänger. / Ich bin Anfängerin.', '저는 초보자입니다.']] },
    { g: '정중하게 묻기', items: [['Könnten Sie mir bitte mitteilen, wie viel der Kurs kostet?', '수강료가 얼마인지 알려 주실 수 있겠습니까?'], ['Ich möchte gern wissen, ob der Kurs für mich geeignet ist.', '이 강좌가 저에게 맞는지 알고 싶습니다.'], ['Außerdem würde mich interessieren, ob …', '또한 …인지도 궁금합니다.'], ['Können Sie mir sagen, um wie viel Uhr der Kurs beginnt?', '강좌가 몇 시에 시작하는지 알려 주실 수 있습니까?']] },
    { g: '등록 묻기', items: [['Wie kann ich mich anmelden?', '등록은 어떻게 하면 됩니까?'], ['Gibt es ein Formular auf Ihrer Internetseite?', '홈페이지에 신청서가 있습니까?'], ['Bis wann muss ich mich anmelden?', '언제까지 등록해야 합니까?'], ['Gibt es noch freie Plätze?', '아직 자리가 남아 있습니까?']] },
    { g: '마무리와 끝인사', items: [['Über eine baldige Antwort würde ich mich freuen.', '빠른 답변을 주시면 감사하겠습니다.'], ['Vielen Dank im Voraus für Ihre Mühe.', '수고에 미리 감사드립니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fix', q: 'Können Sie mir sagen, was kostet der Kurs?', a: ['Können Sie mir sagen, was der Kurs kostet?'], e: '간접의문문에서는 동사가 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich möchte wissen, ___ es noch freie Plätze gibt.', a: ['ob'], e: '의문사가 없는 질문은 ob으로 시작하는 간접의문문이 돼요.' },
    { t: 'mc', q: '「Wann beginnt der Kurs?」를 간접의문문으로 바르게 바꾼 것은?', o: ['Könnten Sie mir mitteilen, wann beginnt der Kurs?', 'Könnten Sie mir mitteilen, wann der Kurs beginnt?', 'Könnten Sie mir mitteilen, ob wann der Kurs beginnt?'], a: 1, e: '의문사 wann은 그대로 두고 동사 beginnt를 맨 끝으로 보내요.' },
    { t: 'fill', q: 'Über eine baldige Antwort ___ ich mich freuen.', a: ['würde'], e: 'würde + 원형은 접속법 II예요. 바람을 정중하게 말할 때 써요.' },
    { t: 'fill', q: 'Ich habe Ihre Anzeige mit ___ Interesse gelesen. (groß)', a: ['großem'], e: 'mit + 3격이에요. 관사가 없으면 형용사가 관사 어미 -em을 가져요.' },
    { t: 'mc', q: '격식 메일의 마무리 문장으로 알맞은 것은?', o: ['Schreib mir bald!', 'Über eine baldige Antwort würde ich mich freuen.', 'Antworten Sie sofort!'], a: 1, e: '첫 문장은 친구에게 쓰는 말이고, 셋째 문장은 명령처럼 들려요.' }
  ],
  aufgabe: {
    lead: 'Sie haben im Programm der Volkshochschule diese Anzeige gelesen:',
    brief: 'Fotokurs für Anfänger\nLernen Sie an vier Samstagen, bessere Fotos zu machen!\nBeginn: 6. März · Informationen und Anmeldung: Volkshochschule Mitte',
    punkte: ['Grund für Ihr Schreiben', 'Ihre Erfahrungen mit dem Fotografieren', 'Fragen zu Preis und Kurszeiten', 'Anmeldung'],
    close: 'Schreiben Sie eine E-Mail an die Volkshochschule. Schreiben Sie etwas zu allen vier Punkten (etwa 80–110 Wörter). Denken Sie an Anrede, Einleitung, Schluss und Gruß.',
    ko: {
      lead: '시민대학(Volkshochschule) 프로그램 안내에서 이 광고를 읽었어요.',
      brief: '초보자를 위한 사진 강좌\n토요일 네 번에 걸쳐 사진을 더 잘 찍는 법을 배워 보세요!\n시작: 3월 6일 · 안내와 등록: 미테 시민대학',
      punkte: ['메일을 쓰는 이유', '사진 촬영 경험', '가격과 수업 시간에 대한 질문', '등록'],
      close: '시민대학에 이메일을 쓰세요. 네 가지 내용을 모두 쓰세요(80–110단어 정도). 부르는 말, 도입, 마무리, 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '무엇을 보고 쓰는지 밝혔어요.', '내 사진 촬영 경험을 썼어요.', '가격과 수업 시간을 물었어요.', '등록 방법을 물었어요.', '질문 가운데 하나 이상을 간접의문문으로 썼어요.', '마무리 문장과 Mit freundlichen Grüßen으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'in Ihrem Programm habe ich die Anzeige für den Fotokurs gelesen und interessiere mich sehr dafür.',
      'Ich fotografiere seit einem Jahr in meiner Freizeit, habe aber noch nie einen Kurs besucht. Deshalb möchte ich gern wissen, ob der Kurs auch für mich geeignet ist.',
      'Könnten Sie mir bitte mitteilen, wie viel der Kurs kostet und um wie viel Uhr er beginnt? Außerdem würde mich interessieren, ob ich eine eigene Kamera mitbringen muss.',
      'Wie kann ich mich anmelden? Gibt es ein Formular auf Ihrer Internetseite?',
      'Über eine baldige Antwort würde ich mich freuen.',
      'Mit freundlichen Grüßen\nHyunwoo Jang'
    ],
    ko: [
      '담당자님께,',
      '프로그램 안내에서 사진 강좌 광고를 읽었고, 이 강좌에 관심이 많습니다.',
      '저는 1년 전부터 여가 시간에 사진을 찍고 있지만 강좌를 들어 본 적은 없습니다. 그래서 이 강좌가 저에게도 맞는지 알고 싶습니다.',
      '수강료가 얼마인지, 그리고 몇 시에 시작하는지 알려 주실 수 있겠습니까? 또한 제 카메라를 가져가야 하는지도 궁금합니다.',
      '등록은 어떻게 하면 됩니까? 홈페이지에 신청서가 있습니까?',
      '빠른 답변을 주시면 감사하겠습니다.',
      '안녕히 계십시오.\n장현우 드림'
    ],
    notes: [
      { de: 'in Ihrem Programm habe ich die Anzeige … gelesen', ko: '첫 문장에서 무엇을 보고 쓰는지 밝혔어요. 요구 사항 「Grund für Ihr Schreiben」에 답하는 문장이에요.' },
      { de: '… und interessiere mich sehr dafür.', ko: 'dafür = für den Fotokurs. 앞에 나온 말을 「da + 전치사」로 받았어요.' },
      { de: 'Deshalb möchte ich gern wissen, ob der Kurs auch für mich geeignet ist.', ko: '의문사 없는 질문이라 ob으로 시작하고 동사 ist가 맨 끝이에요.' },
      { de: 'Könnten Sie mir bitte mitteilen, wie viel der Kurs kostet und um wie viel Uhr er beginnt?', ko: '질문 두 개를 간접의문문으로 만들어 und로 이었어요. 두 동사 모두 끝에 있어요.' },
      { de: 'Außerdem würde mich interessieren, ob …', ko: '질문을 하나 더 할 때 쓰는 정중한 표현이에요.' },
      { de: 'Über eine baldige Antwort würde ich mich freuen.', ko: '격식 메일의 대표적인 마무리 문장이에요. 통째로 외워 두세요.' }
    ]
  }
},

{
  id: 'b1-06', level: 'B1', no: 6,
  title: 'Einen Termin höflich absagen', titleKo: '약속을 정중하게 취소하기',
  type: 'Formelle Absage', typeKo: '격식 있는 취소 메일',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 3과 같은 유형',
  time: 15, words: [40, 60],
  intro: '선생님이 잡아 준 상담 약속에 갈 수 없을 때 정중하게 사과하고 이유를 알리는 짧은 격식 메일을 써요. 40단어 안팎의 짧은 글에서 격식을 지키는 연습을 해요.',
  goals: ['고마움, 취소, 이유, 새 제안을 네다섯 문장에 담아요', 'da, leider, Wäre es möglich, …로 정중하게 말해요', 'absagen과 verschieben을 구별해 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Frau Hoffmann,' },
    { de: 'Dank', ko: '감사', ex: 'vielen Dank für die Einladung zum Beratungsgespräch am Donnerstag.' },
    { de: 'Absage und Grund', ko: '취소와 이유', ex: 'Leider muss ich den Termin absagen, da ich …' },
    { de: 'Entschuldigung', ko: '사과', ex: 'Das tut mir sehr leid.' },
    { de: 'Neuer Vorschlag', ko: '새 제안', ex: 'Wäre es möglich, das Gespräch auf Freitag zu verschieben?' },
    { de: 'Gruß', ko: '끝인사', ex: 'Mit freundlichen Grüßen / Jimin Seo' }
  ],
  tipps: [
    '이 과제는 40단어 정도예요. 부르는 말과 끝인사를 빼면 서너 문장이니, 문장마다 할 일을 하나씩 맡기세요.',
    '이유는 구체적으로 한 가지만 써요. 「시간이 없어서」보다 「그날 관청에 약속이 있어서」가 설득력이 있어요.',
    'absagen은 「취소하다」, verschieben auf + 4격은 「~로 미루다」예요.',
    '취소만 하지 말고 새 날짜를 제안하면 성의가 전해져요.'
  ],
  fehler: [
    { f: 'Leider ich muss den Termin absagen.', r: 'Leider muss ich den Termin absagen.', e: 'Leider가 첫 자리에 오면 동사 muss가 두 번째 자리에 와요.' },
    { f: 'Ich muss den Termin absagen, da ich habe einen anderen Termin.', r: 'Ich muss den Termin absagen, da ich einen anderen Termin habe.', e: 'da는 weil처럼 종속접속사예요. 동사가 맨 끝에 와요.' },
    { f: 'Wäre es möglich, das Gespräch auf Freitag verschieben?', r: 'Wäre es möglich, das Gespräch auf Freitag zu verschieben?', e: 'Es ist möglich 뒤에는 zu + 원형을 써요.' },
    { f: 'Können wir das Gespräch am Freitag verschieben?', r: 'Können wir das Gespräch auf Freitag verschieben?', e: '「~로 미루다」는 verschieben auf + 4격이에요.' }
  ],
  redemittel: [
    { g: '감사하기', items: [['Vielen Dank für die Einladung zum Beratungsgespräch.', '상담에 불러 주셔서 감사합니다.'], ['Vielen Dank für Ihre Nachricht.', '연락 주셔서 감사합니다.']] },
    { g: '취소하기', items: [['Leider muss ich den Termin absagen.', '죄송하지만 약속을 취소해야 합니다.'], ['Leider kann ich an diesem Tag nicht kommen.', '죄송하지만 그날은 갈 수 없습니다.'], ['Zu meinem Bedauern kann ich den Termin nicht wahrnehmen.', '유감스럽게도 그 약속에 갈 수 없습니다.']] },
    { g: '이유 말하기', items: [['…, da ich an diesem Tag einen Termin bei der Ausländerbehörde habe.', '그날 외국인청에 약속이 있어서'], ['…, weil ich an diesem Tag arbeiten muss.', '그날 일해야 해서'], ['Ich habe an diesem Tag eine Prüfung.', '그날 시험이 있습니다.']] },
    { g: '사과하기', items: [['Das tut mir sehr leid.', '정말 죄송합니다.'], ['Ich bitte um Ihr Verständnis.', '양해를 부탁드립니다.'], ['Ich möchte mich dafür entschuldigen.', '그 점 사과드립니다.']] },
    { g: '새로 제안하기', items: [['Wäre es möglich, das Gespräch auf Freitag zu verschieben?', '상담을 금요일로 미룰 수 있겠습니까?'], ['Hätten Sie nächste Woche Zeit?', '다음 주에 시간이 있으십니까?'], ['Ich könnte am Montag nach dem Unterricht kommen.', '월요일 수업 뒤에는 갈 수 있습니다.']] },
    { g: '끝인사', items: [['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fix', q: 'Ich muss absagen, da ich habe einen anderen Termin.', a: ['Ich muss absagen, da ich einen anderen Termin habe.'], e: 'da 문장에서는 동사가 맨 끝에 와요.' },
    { t: 'fill', q: 'Wäre es möglich, das Gespräch auf Freitag ___ verschieben?', a: ['zu'], e: 'Es ist möglich, … 뒤에는 zu + 원형이 와요.' },
    { t: 'mc', q: '「약속을 금요일로 미루다」로 알맞은 것은?', o: ['den Termin am Freitag verschieben', 'den Termin auf Freitag verschieben', 'den Termin für Freitag absagen'], a: 1, e: 'verschieben auf + 4격이에요.' },
    { t: 'mc', q: '선생님께 쓰는 취소 메일에 가장 알맞은 문장은?', o: ['Ich komme nicht. Tschüs!', 'Leider muss ich den Termin absagen.', 'Der Termin passt mir überhaupt nicht.'], a: 1, e: 'leider와 müssen을 쓰면 어쩔 수 없는 사정이라는 뜻이 전해져요.' },
    { t: 'fill', q: '___ Sie nächste Woche Zeit? (haben, 접속법 II)', a: ['Hätten'], e: 'haben의 접속법 II는 hätten이에요. 정중하게 물을 때 써요.' },
    { t: 'fill', q: 'Ich bitte ___ Ihr Verständnis.', a: ['um'], e: 'bitten um + 4격이에요.' }
  ],
  aufgabe: {
    lead: 'Ihre Kursleiterin, Frau Hoffmann, hat Sie für Donnerstag zu einem Beratungsgespräch über Ihre Lernfortschritte eingeladen. Zu dem Termin können Sie nicht kommen. Schreiben Sie an Frau Hoffmann.',
    punkte: ['Entschuldigen Sie sich höflich.', 'Berichten Sie, warum Sie nicht kommen können.', 'Schlagen Sie einen neuen Termin vor.'],
    close: 'Schreiben Sie eine E-Mail (etwa 40–60 Wörter). Vergessen Sie nicht die Anrede und den Gruß am Schluss.',
    ko: {
      lead: '담당 선생님인 호프만 선생님이 목요일에 학습 상담을 하자고 했어요. 그런데 그 시간에 갈 수 없어요. 호프만 선생님께 메일을 쓰세요.',
      punkte: ['정중하게 사과하세요.', '왜 갈 수 없는지 알리세요.', '새 날짜를 제안하세요.'],
      close: '이메일을 쓰세요(40–60단어 정도). 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Frau Hoffmann,으로 시작했어요.', '초대에 고맙다고 하거나 사과하는 말을 썼어요.', '갈 수 없는 이유를 구체적으로 썼어요.', '새 날짜를 제안했어요.', 'da·weil 문장에서 동사가 맨 끝에 있어요.', '처음부터 끝까지 Sie로 썼어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Frau Hoffmann,',
      'vielen Dank für die Einladung zum Beratungsgespräch am Donnerstag. Leider muss ich den Termin absagen, da ich an diesem Tag einen wichtigen Termin bei der Ausländerbehörde habe. Das tut mir sehr leid.',
      'Wäre es möglich, das Gespräch auf Freitag zu verschieben?',
      'Mit freundlichen Grüßen\nJimin Seo'
    ],
    ko: [
      '호프만 선생님께,',
      '목요일 상담에 불러 주셔서 감사합니다. 죄송하지만 그날 외국인청에 중요한 약속이 있어서 상담 약속을 취소해야 합니다. 정말 죄송합니다.',
      '상담을 금요일로 미룰 수 있겠습니까?',
      '안녕히 계십시오.\n서지민 드림'
    ],
    notes: [
      { de: 'vielen Dank für die Einladung zum Beratungsgespräch am Donnerstag.', ko: '취소하는 메일도 감사로 시작하면 정중해요. 어떤 약속인지도 함께 밝혔어요.' },
      { de: 'Leider muss ich den Termin absagen, da ich …', ko: 'leider + müssen으로 어쩔 수 없다는 뜻을 전해요. da는 weil보다 조금 격식 있는 말이에요.' },
      { de: '… einen wichtigen Termin bei der Ausländerbehörde habe.', ko: '이유를 구체적으로 썼어요. da 문장이라 동사 habe가 맨 끝이에요.' },
      { de: 'Wäre es möglich, das Gespräch auf Freitag zu verschieben?', ko: '접속법 II로 정중하게 제안했어요. verschieben auf + 4격, zu + 원형이에요.' },
      { de: 'Mit freundlichen Grüßen', ko: '끝인사 뒤에는 쉼표나 마침표를 찍지 않아요.' }
    ]
  }
},
{
  id: 'b1-07', level: 'B1', no: 7,
  title: 'Handyverbot an Schulen?', titleKo: '방송 게시판에 의견 쓰기',
  type: 'Diskussionsbeitrag', typeKo: '토론 글',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 2와 같은 유형',
  time: 25, words: [80, 110],
  intro: '다른 사람의 의견을 읽고 부분적으로만 동의하는 의견 글을 써요. 상대의 말을 인정한 뒤 trotzdem으로 내 입장을 밝히고, 경험에서 나온 예로 뒷받침해요.',
  goals: ['Ich kann … nur teilweise zustimmen.으로 부분 동의를 말해요', 'Natürlich …, trotzdem …으로 인정한 뒤 반박해요', 'statt … zu + 원형, seit 문장을 써서 예를 들어요'],
  aufbau: [
    { de: 'Bezug', ko: '상대 의견에 반응', ex: 'Ich kann Lukas nur teilweise zustimmen.' },
    { de: 'Zugeständnis', ko: '인정하는 점', ex: 'Natürlich gehören Handys heute zum Alltag, …' },
    { de: 'Eigene Meinung', ko: '내 의견', ex: 'Trotzdem bin ich dafür, dass Handys im Unterricht ausgeschaltet bleiben.' },
    { de: 'Begründung und Beispiel', ko: '이유와 예', ex: 'Mein jüngerer Bruder zum Beispiel …' },
    { de: 'Schluss', ko: '결론', ex: 'Deshalb finde ich klare Regeln sinnvoll.' }
  ],
  tipps: [
    '토론 글에는 부르는 말과 끝인사가 없어요. 상대 의견에 반응하는 문장으로 바로 시작해요.',
    '상대 의견을 조금 인정한 다음 내 의견을 쓰면 글이 균형 있게 보여요. Natürlich …, trotzdem …',
    'trotzdem은 문장의 첫 자리를 차지해요. 바로 뒤에 동사가 와요. Trotzdem bin ich dafür, …',
    '예는 내 주변 이야기가 좋아요. Mein Bruder zum Beispiel …, In meinem Heimatland …'
  ],
  fehler: [
    { f: 'Trotzdem ich bin dafür.', r: 'Trotzdem bin ich dafür.', e: 'trotzdem 바로 뒤에 동사가 와요.' },
    { f: 'Ich stimme mit Lukas zu.', r: 'Ich stimme Lukas zu.', e: 'zustimmen은 전치사 없이 3격과 함께 써요.' },
    { f: 'Viele Schüler schauen auf ihr Handy, statt zuhören.', r: 'Viele Schüler schauen auf ihr Handy, statt zuzuhören.', e: 'statt … zu + 원형이에요. 분리동사는 zu가 가운데에 들어가요.' },
    { f: 'Ich bin dafür, dass Handys bleiben ausgeschaltet.', r: 'Ich bin dafür, dass Handys ausgeschaltet bleiben.', e: 'dass 문장에서는 동사 bleiben이 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '상대 의견에 반응하기', items: [['Ich kann Lukas nur teilweise zustimmen.', '루카스의 말에 일부만 동의해요.'], ['Ich bin ganz anderer Meinung als Lukas.', '저는 루카스와 생각이 아주 달라요.'], ['Lukas hat recht, wenn er sagt, dass …', '…라고 한 루카스의 말은 맞아요.']] },
    { g: '인정한 뒤 반박하기', items: [['Natürlich gehören Handys heute zum Alltag.', '물론 휴대폰은 오늘날 일상의 일부예요.'], ['Es stimmt zwar, dass …, aber …', '…인 것은 맞지만 …'], ['Trotzdem bin ich dafür, dass …', '그래도 저는 …에 찬성해요.'], ['Auf der anderen Seite …', '다른 한편으로는 …']] },
    { g: '내 의견 말하기', items: [['Meiner Meinung nach lenken Handys zu stark ab.', '제 생각에 휴대폰은 주의를 너무 많이 빼앗아요.'], ['Ich bin dafür. / Ich bin dagegen.', '찬성해요. / 반대해요.'], ['Ich halte ein komplettes Verbot für übertrieben.', '전면 금지는 지나치다고 생각해요.'], ['Ich finde klare Regeln sinnvoll.', '분명한 규칙이 의미 있다고 생각해요.']] },
    { g: '이유와 예 들기', items: [['Viele Schüler schauen ständig auf ihre Nachrichten, statt zuzuhören.', '많은 학생이 듣지 않고 계속 메시지를 봐요.'], ['Mein jüngerer Bruder zum Beispiel …', '예를 들어 제 남동생은 …'], ['Seit seine Schule die Handys einsammelt, …', '학교에서 휴대폰을 걷은 뒤로 …'], ['Ein weiterer Vorteil ist, dass …', '또 하나의 좋은 점은 …라는 거예요.']] },
    { g: '결론 맺기', items: [['Deshalb finde ich klare Regeln sinnvoll.', '그래서 분명한 규칙이 의미 있다고 생각해요.'], ['Insgesamt bin ich der Meinung, dass …', '전체적으로 저는 …라고 생각해요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Trotzdem ich bin für klare Regeln.', a: ['Trotzdem bin ich für klare Regeln.'], e: 'trotzdem 바로 뒤에 동사가 와요.' },
    { t: 'mc', q: '바른 문장은?', o: ['Ich stimme mit Lukas zu.', 'Ich stimme Lukas zu.', 'Ich stimme den Lukas zu.'], a: 1, e: 'zustimmen + 3격이에요. 전치사를 쓰지 않아요.' },
    { t: 'fill', q: 'Viele Schüler schauen aufs Handy, statt ___. (zuhören)', a: ['zuzuhören'], e: '분리동사의 zu는 앞부분과 동사 사이에 들어가요. zu + zu + hören' },
    { t: 'fill', q: 'Ich halte ein Verbot ___ übertrieben.', a: ['für'], e: 'etwas für + 형용사 halten은 「~을 ~라고 생각하다」예요.' },
    { t: 'mc', q: '「~인 것은 맞지만」으로 알맞은 것은?', o: ['Es stimmt zwar, dass …, aber …', 'Es stimmt weil, dass …, aber …', 'Es stimmt obwohl, dass …'], a: 0, e: 'zwar … aber는 인정한 뒤 반박할 때 쓰는 짝이에요.' },
    { t: 'fix', q: 'Ich bin dafür, dass Handys bleiben ausgeschaltet.', a: ['Ich bin dafür, dass Handys ausgeschaltet bleiben.'], e: 'dass 문장에서는 동사가 맨 끝에 와요.' }
  ],
  aufgabe: {
    lead: 'Sie haben im Fernsehen eine Diskussionssendung zum Thema „Handyverbot an Schulen“ gesehen. Im Online-Gästebuch der Sendung finden Sie folgende Meinung:',
    brief: 'Lukas: Ich finde ein Handyverbot an Schulen falsch. Handys gehören heute einfach zum Leben. Die Schüler sollen lieber lernen, wie man sie sinnvoll benutzt. Verbote bringen doch nichts!',
    punkte: ['Reagieren Sie auf die Meinung von Lukas.', 'Schreiben Sie Ihre eigene Meinung.', 'Begründen Sie Ihre Meinung und nennen Sie ein Beispiel.'],
    close: 'Schreiben Sie nun Ihre Meinung (etwa 80–110 Wörter).',
    ko: {
      lead: '텔레비전에서 「학교의 휴대폰 금지」를 주제로 한 토론 방송을 봤어요. 방송의 온라인 게시판에 이런 의견이 있어요.',
      brief: '루카스: 저는 학교에서 휴대폰을 금지하는 것이 잘못이라고 생각해요. 휴대폰은 이제 삶의 일부예요. 학생들은 휴대폰을 의미 있게 쓰는 법을 배우는 편이 나아요. 금지는 아무 소용이 없어요!',
      punkte: ['루카스의 의견에 반응하세요.', '내 의견을 쓰세요.', '이유를 대고 예를 하나 드세요.'],
      close: '이제 내 의견을 쓰세요(80–110단어 정도).'
    }
  },
  check: ['루카스의 의견에 동의하는지 밝혔어요.', '내 의견을 분명하게 썼어요.', '이유를 두 가지 이상 썼어요.', '예를 하나 들었어요.', '결론 문장으로 끝냈어요.', 'trotzdem, deshalb 뒤에 동사를 바로 썼어요.', '부르는 말과 끝인사 없이 썼어요.'],
  muster: {
    de: [
      'Ich kann Lukas nur teilweise zustimmen. Natürlich gehören Handys heute zum Alltag, und im Unterricht kann man damit schnell etwas recherchieren. Trotzdem bin ich dafür, dass Handys während des Unterrichts ausgeschaltet bleiben.',
      'Meiner Meinung nach lenken sie zu stark ab: Viele Schüler schauen ständig auf ihre Nachrichten, statt zuzuhören. Mein jüngerer Bruder zum Beispiel kann sich viel besser konzentrieren, seit seine Schule die Handys morgens einsammelt. In den Pausen sprechen die Schüler außerdem wieder mehr miteinander.',
      'Deshalb finde ich klare Regeln sinnvoll. Ein komplettes Verbot auf dem ganzen Schulgelände halte ich aber für übertrieben.'
    ],
    ko: [
      '루카스의 말에 일부만 동의해요. 물론 휴대폰은 오늘날 일상의 일부이고, 수업에서 휴대폰으로 무언가를 빨리 찾아볼 수도 있어요. 그래도 저는 수업 시간에는 휴대폰을 꺼 두는 데 찬성해요.',
      '제 생각에 휴대폰은 주의를 너무 많이 빼앗아요. 많은 학생이 듣지 않고 계속 메시지를 봐요. 예를 들어 제 남동생은 학교에서 아침마다 휴대폰을 걷은 뒤로 훨씬 잘 집중해요. 게다가 쉬는 시간에 학생들이 다시 서로 이야기를 더 많이 해요.',
      '그래서 분명한 규칙이 의미 있다고 생각해요. 하지만 학교 안 어디에서나 전면 금지하는 것은 지나치다고 생각해요.'
    ],
    notes: [
      { de: 'Ich kann Lukas nur teilweise zustimmen.', ko: '첫 문장에서 상대 의견에 반응했어요. zustimmen + 3격이에요.' },
      { de: 'Natürlich …, Trotzdem bin ich dafür, dass …', ko: '먼저 인정하고, trotzdem으로 내 입장을 밝혔어요. trotzdem 뒤에 동사가 바로 와요.' },
      { de: 'während des Unterrichts', ko: 'während + 2격이에요. 「수업 동안」' },
      { de: '…, statt zuzuhören.', ko: 'statt … zu + 원형은 「~하지 않고」예요. 분리동사 zuhören이라 zuzuhören이 돼요.' },
      { de: '… kann sich viel besser konzentrieren, seit seine Schule die Handys morgens einsammelt.', ko: 'seit가 접속사로 쓰였어요. 동사 einsammelt가 맨 끝이고 분리동사가 다시 붙어요.' },
      { de: 'Ein komplettes Verbot … halte ich aber für übertrieben.', ko: '4격 목적어가 첫 자리에 왔어요. 마지막에 내 입장의 한계를 밝혀 균형을 잡았어요.' }
    ]
  }
},
{
  id: 'b1-08', level: 'B1', no: 8,
  title: 'Reklamation: Die neue Waschmaschine', titleKo: '고장 난 물건에 대해 항의 메일 쓰기',
  type: 'Formelle Reklamation', typeKo: '격식 항의 메일',
  exam: 'telc Deutsch B1 · DTZ 쓰기의 항의(Reklamation) 유형',
  time: 30, words: [80, 110],
  intro: '새로 산 세탁기가 고장 났을 때 가게에 보내는 항의 메일을 써요. 언제 무엇을 샀는지, 무엇이 문제인지, 무엇을 원하는지를 차분하고 분명하게 전해요.',
  goals: ['구입 날짜와 물건을 첫 문장에서 밝혀요', '문제를 구체적으로 설명해요', 'Ich bitte Sie, … zu + 원형으로 요구를 정중하게 말해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Kauf', ko: '언제 무엇을 샀는지', ex: 'am 3. Mai habe ich in Ihrem Geschäft eine Waschmaschine gekauft.' },
    { de: 'Problem', ko: '문제', ex: 'Die Maschine verliert Wasser, und die Tür lässt sich nur schwer öffnen.' },
    { de: 'Forderung', ko: '요구', ex: 'Ich bitte Sie, einen Techniker zu schicken oder die Maschine umzutauschen.' },
    { de: 'Erreichbarkeit', ko: '연락 방법', ex: 'Sie erreichen mich am besten per E-Mail.' },
    { de: 'Schluss und Gruß', ko: '마무리와 끝인사', ex: 'Ich hoffe auf eine schnelle Lösung. / Mit freundlichen Grüßen' }
  ],
  tipps: [
    '화가 나도 말투는 정중하게 유지해요. 사실을 정확하게 쓰는 것이 가장 강한 항의예요.',
    '날짜, 물건 이름, 영수증 번호를 쓰면 가게가 바로 확인할 수 있어요.',
    '요구는 하나로 분명하게 써요. 수리(reparieren), 교환(umtauschen), 환불(das Geld zurückbekommen) 가운데 무엇을 원하는지 밝혀요.',
    'Ich bitte Sie, … 뒤에는 zu + 원형이 와요. 분리동사는 umzutauschen처럼 zu가 가운데에 들어가요.'
  ],
  fehler: [
    { f: 'Ich habe am 3. Mai eine Waschmaschine in Ihrem Geschäft kaufen.', r: 'Ich habe am 3. Mai in Ihrem Geschäft eine Waschmaschine gekauft.', e: '현재완료는 haben + 과거분사예요. kaufen의 과거분사는 gekauft예요.' },
    { f: 'Ich bin mit das Gerät nicht zufrieden.', r: 'Ich bin mit dem Gerät nicht zufrieden.', e: 'zufrieden mit + 3격이에요. das Gerät의 3격은 dem Gerät예요.' },
    { f: 'Ich bitte Sie, die Maschine umtauschen.', r: 'Ich bitte Sie, die Maschine umzutauschen.', e: 'bitten 뒤에는 zu + 원형이에요. 분리동사 umtauschen은 umzutauschen이 돼요.' },
    { f: 'Die Tür kann man nur schwer sich öffnen.', r: 'Die Tür lässt sich nur schwer öffnen.', e: '「~이 잘 안 된다」는 sich lassen + 원형으로 말해요.' }
  ],
  redemittel: [
    { g: '구입 밝히기', items: [['Am 3. Mai habe ich in Ihrem Geschäft eine Waschmaschine gekauft.', '5월 3일에 귀하의 가게에서 세탁기를 샀습니다.'], ['Die Rechnungsnummer lautet 48215.', '영수증 번호는 48215입니다.'], ['Leider bin ich mit dem Gerät nicht zufrieden.', '유감스럽게도 이 제품에 만족하지 못합니다.']] },
    { g: '문제 설명하기', items: [['Schon nach einer Woche ist das erste Problem aufgetreten.', '일주일 만에 벌써 첫 문제가 생겼습니다.'], ['Die Maschine verliert Wasser.', '세탁기에서 물이 샙니다.'], ['Die Tür lässt sich nur schwer öffnen.', '문이 잘 열리지 않습니다.'], ['Außerdem ist sie beim Schleudern extrem laut.', '게다가 탈수할 때 몹시 시끄럽습니다.']] },
    { g: '요구하기', items: [['Da das Gerät noch Garantie hat, bitte ich Sie, einen Techniker zu schicken.', '제품의 보증 기간이 남아 있으니 수리 기사를 보내 주시기 바랍니다.'], ['Ich bitte Sie, die Maschine umzutauschen.', '세탁기를 교환해 주시기 바랍니다.'], ['Andernfalls möchte ich mein Geld zurückbekommen.', '그렇지 않으면 환불을 받고 싶습니다.'], ['Bitte teilen Sie mir mit, wann der Techniker kommen kann.', '수리 기사가 언제 올 수 있는지 알려 주십시오.']] },
    { g: '연락 방법 알리기', items: [['Sie erreichen mich am besten per E-Mail.', '이메일로 연락 주시는 것이 가장 좋습니다.'], ['Nachmittags ab 15 Uhr bin ich auch telefonisch erreichbar.', '오후 3시부터는 전화도 받을 수 있습니다.']] },
    { g: '마무리와 끝인사', items: [['Ich hoffe auf eine schnelle Lösung.', '빠른 해결을 기대합니다.'], ['Ich erwarte Ihre Antwort bis zum 20. Mai.', '5월 20일까지 답변을 기다리겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Leider bin ich mit ___ Gerät nicht zufrieden. (das)', a: ['dem'], e: 'zufrieden mit + 3격이에요.' },
    { t: 'fix', q: 'Ich bitte Sie, die Maschine umtauschen.', a: ['Ich bitte Sie, die Maschine umzutauschen.'], e: '분리동사의 zu는 앞부분과 동사 사이에 들어가요.' },
    { t: 'mc', q: '「문이 잘 열리지 않습니다」로 알맞은 문장은?', o: ['Die Tür lässt sich nur schwer öffnen.', 'Die Tür lässt nur schwer öffnen.', 'Die Tür ist nur schwer sich öffnen.'], a: 0, e: 'sich lassen + 원형은 수동의 뜻(~될 수 있다)을 나타내요.' },
    { t: 'fill', q: 'Schon nach einer Woche ist das erste Problem ___. (auftreten)', a: ['aufgetreten'], e: 'auftreten의 과거분사는 aufgetreten이에요. sein과 함께 써요.' },
    { t: 'mc', q: '항의 메일의 말투로 가장 알맞은 문장은?', o: ['Ihre Maschine ist Schrott!', 'Leider bin ich mit dem Gerät nicht zufrieden.', 'Ich kaufe nie wieder bei Ihnen!'], a: 1, e: '격식 항의 메일에서는 사실을 차분하게 말해요.' },
    { t: 'fill', q: 'Ich hoffe ___ eine schnelle Lösung.', a: ['auf'], e: 'hoffen auf + 4격이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben vor zwei Wochen in einem Elektrogeschäft eine Waschmaschine gekauft. Die Maschine funktioniert nicht richtig. Schreiben Sie eine E-Mail an das Geschäft.',
    punkte: ['Grund für Ihr Schreiben', 'Was genau ist das Problem?', 'Was soll das Geschäft tun?', 'Wie kann man Sie erreichen?'],
    close: 'Schreiben Sie etwas zu allen vier Punkten (etwa 80–110 Wörter). Denken Sie an Anrede, Einleitung, Schluss und Gruß.',
    ko: {
      lead: '2주 전에 전자제품 가게에서 세탁기를 샀어요. 그런데 세탁기가 제대로 작동하지 않아요. 가게에 이메일을 쓰세요.',
      punkte: ['메일을 쓰는 이유', '정확히 무엇이 문제인가요?', '가게가 무엇을 해 주기를 원하나요?', '어떻게 연락하면 되나요?'],
      close: '네 가지 내용을 모두 쓰세요(80–110단어 정도). 부르는 말, 도입, 마무리, 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '언제 무엇을 샀는지 썼어요.', '문제를 두 가지 이상 구체적으로 썼어요.', '원하는 해결(수리, 교환, 환불)을 분명히 썼어요.', '연락 방법을 썼어요.', '정중한 말투를 끝까지 지켰어요.', '마무리 문장과 Mit freundlichen Grüßen으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'am 3. Mai habe ich in Ihrem Geschäft eine Waschmaschine gekauft (Rechnungsnummer 48215). Leider bin ich mit dem Gerät nicht zufrieden.',
      'Schon nach einer Woche ist das erste Problem aufgetreten: Die Maschine verliert Wasser, und die Tür lässt sich nur schwer öffnen. Außerdem ist sie beim Schleudern extrem laut.',
      'Da das Gerät noch Garantie hat, bitte ich Sie, einen Techniker zu schicken oder die Maschine umzutauschen.',
      'Sie erreichen mich am besten per E-Mail oder nachmittags ab 15 Uhr telefonisch.',
      'Ich hoffe auf eine schnelle Lösung.',
      'Mit freundlichen Grüßen\nYerin Han'
    ],
    ko: [
      '담당자님께,',
      '5월 3일에 귀하의 가게에서 세탁기를 샀습니다(영수증 번호 48215). 유감스럽게도 이 제품에 만족하지 못합니다.',
      '일주일 만에 벌써 첫 문제가 생겼습니다. 세탁기에서 물이 새고 문이 잘 열리지 않습니다. 게다가 탈수할 때 몹시 시끄럽습니다.',
      '제품의 보증 기간이 남아 있으니 수리 기사를 보내 주시거나 세탁기를 교환해 주시기 바랍니다.',
      '이메일로 연락 주시는 것이 가장 좋고, 오후 3시부터는 전화도 받을 수 있습니다.',
      '빠른 해결을 기대합니다.',
      '안녕히 계십시오.\n한예린 드림'
    ],
    notes: [
      { de: 'am 3. Mai habe ich in Ihrem Geschäft eine Waschmaschine gekauft', ko: '날짜, 장소, 물건을 첫 문장에 모두 담았어요. 날짜가 첫 자리라 habe가 두 번째예요.' },
      { de: 'Leider bin ich mit dem Gerät nicht zufrieden.', ko: '항의의 뜻을 차분하게 밝히는 문장이에요. zufrieden mit + 3격.' },
      { de: '… die Tür lässt sich nur schwer öffnen.', ko: 'sich lassen + 원형은 「~될 수 있다」예요. 여기서는 「잘 열리지 않는다」.' },
      { de: 'beim Schleudern', ko: 'beim + 명사가 된 동사는 「~할 때」예요.' },
      { de: 'Da das Gerät noch Garantie hat, bitte ich Sie, einen Techniker zu schicken oder die Maschine umzutauschen.', ko: 'da 문장이 앞에 와서 주절의 동사 bitte가 바로 뒤에 왔어요. 요구는 zu + 원형으로 썼어요.' },
      { de: 'Ich hoffe auf eine schnelle Lösung.', ko: '항의 메일을 정중하게 마무리하는 문장이에요.' }
    ]
  }
},
{
  id: 'b1-09', level: 'B1', no: 9,
  title: 'Ein Rat für eine Freundin', titleKo: '고민하는 친구에게 조언하기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'telc Deutsch B1 · Goethe-Zertifikat B1 개인 이메일 유형',
  time: 25, words: [80, 110],
  intro: '새 도시에서 외로워하는 친구의 메일에 답장하면서 조언을 해요. 접속법 II로 부드럽게 권하는 표현을 익혀요.',
  goals: ['친구의 상황에 공감하는 말로 시작해요', 'An deiner Stelle würde ich …, Du könntest …로 조언해요', '내 경험을 이유로 덧붙여요'],
  aufbau: [
    { de: 'Anrede und Dank', ko: '부르는 말과 감사', ex: 'Liebe Sara, vielen Dank für deine E-Mail.' },
    { de: 'Mitgefühl', ko: '공감', ex: 'Es tut mir leid, dass du dich in Leipzig noch so allein fühlst.' },
    { de: 'Ratschläge', ko: '조언', ex: 'An deiner Stelle würde ich mich in einem Sportverein anmelden.' },
    { de: 'Eigene Erfahrung', ko: '내 경험', ex: 'Ich habe so meine beste Freundin kennengelernt.' },
    { de: 'Angebot', ko: '제안', ex: 'Wenn du Lust hast, besuche ich dich nächsten Monat.' },
    { de: 'Gruß', ko: '끝인사', ex: 'Kopf hoch und bis bald! / Deine Nari' }
  ],
  tipps: [
    '조언하기 전에 먼저 공감하는 문장을 써요. 바로 조언부터 하면 차갑게 들려요.',
    '명령문(Mach das!)보다 접속법 II가 부드러워요. Du könntest …, Du solltest …, An deiner Stelle würde ich …',
    '조언마다 이유나 내 경험을 한 문장 덧붙이면 설득력이 생겨요.',
    '요구 사항 하나에 단락 하나를 쓰면 빠뜨리지 않아요.'
  ],
  fehler: [
    { f: 'An deiner Stelle ich würde in einen Verein gehen.', r: 'An deiner Stelle würde ich in einen Verein gehen.', e: 'An deiner Stelle가 첫 자리라 동사 würde가 두 번째 자리에 와요.' },
    { f: 'Es tut mir leid, dass du fühlst dich allein.', r: 'Es tut mir leid, dass du dich allein fühlst.', e: 'dass 문장에서는 동사 fühlst가 맨 끝에 와요.' },
    { f: 'Du solltest einen Tandempartner zu suchen.', r: 'Du solltest einen Tandempartner suchen.', e: 'sollen은 화법조동사라서 zu 없이 원형과 함께 써요.' },
    { f: 'Ich habe meine beste Freundin kennenlernt.', r: 'Ich habe meine beste Freundin kennengelernt.', e: 'kennenlernen은 분리동사라서 과거분사는 kennen + ge + lernt예요.' }
  ],
  redemittel: [
    { g: '공감하기', items: [['Es tut mir leid, dass du dich so allein fühlst.', '그렇게 외롭다니 마음이 아파요.'], ['Das kann ich gut verstehen.', '그 마음 잘 알아요.'], ['Am Anfang ging es mir genauso.', '저도 처음에는 똑같았어요.'], ['Mach dir keine Sorgen!', '걱정하지 마요!']] },
    { g: '조언하기', items: [['An deiner Stelle würde ich mich in einem Sportverein anmelden.', '나라면 스포츠 클럽에 등록하겠어요.'], ['Du könntest auch einen Tandempartner suchen.', '탄뎀 파트너를 찾아볼 수도 있어요.'], ['Du solltest öfter rausgehen.', '더 자주 밖에 나가는 게 좋겠어요.'], ['Wie wäre es, wenn du einen Kochkurs machst?', '요리 강좌를 들어 보면 어때요?']] },
    { g: '이유와 경험 말하기', items: [['Dort lernt man schnell Leute kennen.', '거기서는 사람을 금방 사귀어요.'], ['Ich habe so meine beste Freundin kennengelernt.', '저는 그렇게 가장 친한 친구를 사귀었어요.'], ['Mir hat das damals sehr geholfen.', '저에게는 그때 그게 큰 도움이 됐어요.']] },
    { g: '제안하기', items: [['Wenn du Lust hast, besuche ich dich nächsten Monat.', '원하면 다음 달에 찾아갈게요.'], ['Dann erkunden wir zusammen die Stadt.', '그러면 같이 도시를 구경해요.'], ['Ruf mich an, wenn du reden möchtest.', '이야기하고 싶으면 전화해요.']] },
    { g: '끝인사', items: [['Kopf hoch!', '힘내요!'], ['Bis bald!', '곧 만나요!'], ['Deine Nari', '나리가']] }
  ],
  uebung: [
    { t: 'fix', q: 'An deiner Stelle ich würde einen Kurs machen.', a: ['An deiner Stelle würde ich einen Kurs machen.'], e: 'An deiner Stelle 바로 뒤에 동사 würde가 와요.' },
    { t: 'fill', q: 'Du ___ auch einen Tandempartner suchen. (können, 접속법 II)', a: ['könntest'], e: 'du와 함께 쓰는 können의 접속법 II는 könntest예요.' },
    { t: 'mc', q: '가장 부드러운 조언은?', o: ['Geh in einen Verein!', 'Du musst in einen Verein gehen.', 'Du könntest in einen Verein gehen.'], a: 2, e: '접속법 II könntest를 쓰면 권하는 말투가 돼요.' },
    { t: 'fix', q: 'Es tut mir leid, dass du fühlst dich allein.', a: ['Es tut mir leid, dass du dich allein fühlst.'], e: 'dass 문장에서는 동사가 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich habe so meine beste Freundin ___. (kennenlernen)', a: ['kennengelernt'], e: '분리동사의 과거분사는 앞부분 + ge + 동사예요.' },
    { t: 'mc', q: '알맞은 것은? Wie wäre es, ___ du einen Kochkurs machst?', o: ['wenn', 'ob', 'dass'], a: 0, e: 'Wie wäre es, wenn …?은 제안할 때 쓰는 굳은 표현이에요.' }
  ],
  aufgabe: {
    lead: 'Ihre Freundin Sara hat Ihnen diese E-Mail geschrieben:',
    brief: 'Hallo!\nSeit zwei Monaten wohne ich jetzt in Leipzig. Die Arbeit gefällt mir, aber ich kenne hier noch niemanden. Am Wochenende sitze ich meistens allein zu Hause. Wie hast du das damals in Berlin gemacht? Hast du einen Tipp für mich?\nLiebe Grüße\nSara',
    punkte: ['Reagieren Sie auf Saras Situation.', 'Geben Sie Sara zwei Ratschläge.', 'Berichten Sie von Ihren eigenen Erfahrungen.', 'Machen Sie einen Vorschlag für ein Treffen.'],
    close: 'Schreiben Sie eine Antwort an Sara (etwa 80–110 Wörter). Schreiben Sie etwas zu allen vier Punkten.',
    ko: {
      lead: '친구 사라가 이런 이메일을 보냈어요.',
      brief: '안녕하세요!\n라이프치히에 산 지 이제 두 달이 됐어요. 일은 마음에 드는데 여기 아는 사람이 아직 아무도 없어요. 주말에는 거의 집에 혼자 있어요. 그때 베를린에서는 어떻게 했어요? 저에게 해 줄 조언이 있나요?\n안부를 전하며\n사라',
      punkte: ['사라의 상황에 반응하세요.', '사라에게 조언을 두 가지 하세요.', '내 경험을 이야기하세요.', '만나자고 제안하세요.'],
      close: '사라에게 답장을 쓰세요(80–110단어 정도). 네 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Liebe Sara,로 시작했어요.', '사라의 상황에 공감하는 말을 썼어요.', '조언을 두 가지 썼어요.', '내 경험을 썼어요.', '만나자고 제안했어요.', '접속법 II(würde, könntest, solltest)를 한 번 이상 썼어요.', '끝인사와 내 이름을 썼어요.'],
  muster: {
    de: [
      'Liebe Sara,',
      'vielen Dank für deine E-Mail. Es tut mir leid, dass du dich in Leipzig noch so allein fühlst. Das kann ich gut verstehen, denn am Anfang ging es mir in Berlin genauso.',
      'An deiner Stelle würde ich mich in einem Sportverein anmelden. Dort lernt man schnell Leute kennen, weil man jede Woche zusammen trainiert. Du könntest auch einen Tandempartner suchen. Ich habe so meine beste Freundin kennengelernt.',
      'Wenn du Lust hast, besuche ich dich nächsten Monat. Dann erkunden wir zusammen die Stadt.',
      'Kopf hoch und bis bald!\nDeine Nari'
    ],
    ko: [
      '사라에게,',
      '메일 고마워요. 라이프치히에서 아직 그렇게 외롭다니 마음이 아파요. 그 마음 잘 알아요. 저도 처음에 베를린에서 똑같았거든요.',
      '나라면 스포츠 클럽에 등록하겠어요. 매주 같이 운동하니까 거기서는 사람을 금방 사귀어요. 탄뎀 파트너를 찾아볼 수도 있어요. 저는 그렇게 가장 친한 친구를 사귀었어요.',
      '원하면 다음 달에 찾아갈게요. 그러면 같이 도시를 구경해요.',
      '힘내요, 곧 만나요!\n나리가'
    ],
    notes: [
      { de: 'Es tut mir leid, dass du dich in Leipzig noch so allein fühlst.', ko: '조언하기 전에 공감부터 했어요. dass 문장이라 동사 fühlst가 맨 끝이에요.' },
      { de: '…, denn am Anfang ging es mir in Berlin genauso.', ko: 'denn 뒤는 어순이 그대로예요. ging은 gehen의 과거형이에요.' },
      { de: 'An deiner Stelle würde ich mich in einem Sportverein anmelden.', ko: '「나라면 ~하겠다」는 조언의 대표 표현이에요. würde + 원형으로 써요.' },
      { de: 'Du könntest auch einen Tandempartner suchen.', ko: 'könntest로 두 번째 조언을 부드럽게 권했어요.' },
      { de: 'Wenn du Lust hast, besuche ich dich nächsten Monat.', ko: 'wenn 문장이 앞에 오면 주절은 동사로 시작해요. nächsten Monat은 4격으로 때를 나타내요.' }
    ]
  }
},
{
  id: 'b1-10', level: 'B1', no: 10,
  title: 'Auf eine Wohnungsanzeige antworten', titleKo: '집 광고에 문의 메일 쓰기',
  type: 'Formelle Anfrage', typeKo: '격식 문의 메일',
  exam: 'telc Deutsch B1 · DTZ 쓰기처럼 요구 사항 네 가지에 답하는 메일 유형 · 독일에서 집을 구할 때 쓰는 메일',
  time: 30, words: [80, 110],
  intro: '집 광고를 보고 집주인에게 보내는 문의 메일을 써요. 나를 믿을 만한 세입자로 소개하고, 집에 대해 묻고, 집을 볼 날짜를 제안해요.',
  goals: ['나이, 직업, 생활 방식을 짧게 소개해요', '간접의문문으로 집에 대해 물어요', 'Ich würde mir die Wohnung gern ansehen.으로 방문을 부탁해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Frau Lindner,' },
    { de: 'Bezug auf die Anzeige', ko: '광고를 봤다는 말', ex: 'mit großem Interesse habe ich Ihre Anzeige … gelesen.' },
    { de: 'Angaben zur Person', ko: '나에 대한 소개', ex: 'Ich bin 29 Jahre alt und arbeite seit zwei Jahren als Ingenieur.' },
    { de: 'Fragen zur Wohnung', ko: '집에 대한 질문', ex: 'Könnten Sie mir bitte mitteilen, ob die Wohnung einen Balkon hat?' },
    { de: 'Besichtigung', ko: '집 보기', ex: 'Ich würde mir die Wohnung gern ansehen.' },
    { de: 'Schluss und Gruß', ko: '마무리와 끝인사', ex: 'Über eine Antwort würde ich mich sehr freuen. / Mit freundlichen Grüßen' }
  ],
  tipps: [
    '집주인은 믿을 만한 세입자를 찾아요. 직업, 일한 기간, 흡연과 반려동물 여부를 짧게 쓰면 좋아요.',
    '집에 대한 말을 익혀요. die Kaution(보증금), die Nebenkosten(관리비), warm(난방비 포함), kalt(난방비 제외), die Besichtigung(집 보기)',
    'sich etwas ansehen에서 sich는 3격이에요. Ich würde mir die Wohnung gern ansehen.',
    '집을 볼 수 있는 날을 내가 먼저 제안하면 약속이 빨리 잡혀요.'
  ],
  fehler: [
    { f: 'Ich würde mich die Wohnung gern ansehen.', r: 'Ich würde mir die Wohnung gern ansehen.', e: '4격 목적어(die Wohnung)가 있으면 재귀대명사는 3격 mir예요.' },
    { f: 'Ich arbeite seit zwei Jahren als ein Ingenieur.', r: 'Ich arbeite seit zwei Jahren als Ingenieur.', e: '직업 앞에는 관사를 쓰지 않아요.' },
    { f: 'Könnten Sie mir mitteilen, wie hoch ist die Kaution?', r: 'Könnten Sie mir mitteilen, wie hoch die Kaution ist?', e: '간접의문문에서는 동사 ist가 맨 끝에 와요.' },
    { f: 'Die Wohnung liegt in der Nähe vom Hauptbahnhofs.', r: 'Die Wohnung liegt in der Nähe des Hauptbahnhofs.', e: 'in der Nähe 뒤는 2격(des Hauptbahnhofs) 또는 von + 3격(vom Hauptbahnhof)이에요. 둘을 섞지 않아요.' }
  ],
  redemittel: [
    { g: '광고를 봤다고 말하기', items: [['Mit großem Interesse habe ich Ihre Anzeige gelesen.', '광고를 큰 관심을 갖고 읽었습니다.'], ['Ich suche zum 1. Juli eine neue Wohnung.', '7월 1일부터 살 새 집을 찾고 있습니다.'], ['Die Wohnung gefällt mir sehr gut.', '집이 무척 마음에 듭니다.']] },
    { g: '나를 소개하기', items: [['Ich bin 29 Jahre alt und komme aus Korea.', '저는 29살이고 한국에서 왔습니다.'], ['Ich arbeite seit zwei Jahren als Ingenieur bei einer Firma in Stuttgart.', '2년 전부터 슈투트가르트의 한 회사에서 엔지니어로 일하고 있습니다.'], ['Ich bin Nichtraucher und habe keine Haustiere.', '담배를 피우지 않고 반려동물도 없습니다.'], ['Ich habe ein festes Einkommen.', '고정 수입이 있습니다.']] },
    { g: '집에 대해 묻기', items: [['Könnten Sie mir bitte mitteilen, ob die Wohnung einen Balkon hat?', '집에 발코니가 있는지 알려 주실 수 있겠습니까?'], ['Ich möchte gern wissen, wie hoch die Kaution ist.', '보증금이 얼마인지 알고 싶습니다.'], ['Sind die Nebenkosten im Preis enthalten?', '관리비가 가격에 포함되어 있습니까?'], ['Gibt es eine Einbauküche?', '붙박이 주방이 있습니까?']] },
    { g: '집 보기 부탁하기', items: [['Ich würde mir die Wohnung gern ansehen.', '집을 보고 싶습니다.'], ['Wäre ein Termin am Samstagvormittag möglich?', '토요일 오전에 볼 수 있겠습니까?'], ['Wann wäre eine Besichtigung möglich?', '언제 집을 볼 수 있겠습니까?']] },
    { g: '마무리와 끝인사', items: [['Über eine Antwort würde ich mich sehr freuen.', '답변을 주시면 무척 감사하겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'mc', q: '알맞은 것은? Ich würde ___ die Wohnung gern ansehen.', o: ['mich', 'mir', 'mein'], a: 1, e: '4격 목적어가 따로 있으면 재귀대명사는 3격이에요.' },
    { t: 'fix', q: 'Könnten Sie mir mitteilen, wie hoch ist die Kaution?', a: ['Könnten Sie mir mitteilen, wie hoch die Kaution ist?'], e: '간접의문문에서는 동사가 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich arbeite seit zwei ___ als Ingenieur. (Jahr)', a: ['Jahren'], e: 'seit + 3격이에요. 복수 3격에는 -n이 붙어요.' },
    { t: 'fill', q: 'Ich möchte wissen, ___ die Wohnung einen Balkon hat.', a: ['ob'], e: '의문사가 없는 질문은 ob으로 시작하는 간접의문문이 돼요.' },
    { t: 'mc', q: '「650 € warm」의 뜻은?', o: ['난방비를 뺀 월세 650유로', '난방비 등 관리비를 포함한 월세 650유로', '보증금 650유로'], a: 1, e: 'warm은 난방비 같은 관리비가 포함된 월세(Warmmiete)를 말해요.' },
    { t: 'fill', q: 'Die Wohnung liegt in der Nähe ___ Hauptbahnhofs.', a: ['des'], e: 'in der Nähe + 2격이에요. 남성 2격 관사는 des이고 명사에 -s가 붙어요.' }
  ],
  aufgabe: {
    lead: 'Sie suchen eine Wohnung und haben im Internet diese Anzeige gelesen:',
    brief: '2-Zimmer-Wohnung, 55 m², Nähe Hauptbahnhof\n650 € warm, ab 1. Juli frei\nKontakt: Frau Lindner',
    punkte: ['Grund für Ihr Schreiben', 'Angaben zu Ihrer Person', 'Fragen zur Wohnung', 'Termin für eine Besichtigung'],
    close: 'Schreiben Sie eine E-Mail an Frau Lindner. Schreiben Sie etwas zu allen vier Punkten (etwa 80–110 Wörter). Denken Sie an Anrede, Einleitung, Schluss und Gruß.',
    ko: {
      lead: '집을 구하고 있는데 인터넷에서 이 광고를 읽었어요.',
      brief: '방 2개 집, 55 m², 중앙역 근처\n월세 650유로(관리비 포함), 7월 1일부터 입주 가능\n연락: 린트너 씨',
      punkte: ['메일을 쓰는 이유', '나에 대한 소개', '집에 대한 질문', '집을 볼 날짜'],
      close: '린트너 씨에게 이메일을 쓰세요. 네 가지 내용을 모두 쓰세요(80–110단어 정도). 부르는 말, 도입, 마무리, 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Frau Lindner,로 시작했어요.', '어떤 광고를 보고 쓰는지 밝혔어요.', '나이나 직업 등 나를 소개했어요.', '집에 대해 한 가지 이상 물었어요.', '집을 볼 날짜를 제안했어요.', '질문 가운데 하나 이상을 간접의문문으로 썼어요.', '마무리 문장과 Mit freundlichen Grüßen으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Frau Lindner,',
      'mit großem Interesse habe ich Ihre Anzeige für die 2-Zimmer-Wohnung in der Nähe des Hauptbahnhofs gelesen. Ich suche zum 1. Juli eine neue Wohnung.',
      'Ich bin 29 Jahre alt, komme aus Korea und arbeite seit zwei Jahren als Ingenieur bei einer Firma in Stuttgart. Ich bin Nichtraucher und habe keine Haustiere.',
      'Könnten Sie mir bitte mitteilen, ob die Wohnung einen Balkon hat und wie hoch die Kaution ist?',
      'Ich würde mir die Wohnung gern ansehen. Wäre ein Termin am Samstagvormittag möglich?',
      'Über eine Antwort würde ich mich sehr freuen.',
      'Mit freundlichen Grüßen\nDohyun Lim'
    ],
    ko: [
      '린트너 씨께,',
      '중앙역 근처 방 2개 집 광고를 큰 관심을 갖고 읽었습니다. 저는 7월 1일부터 살 새 집을 찾고 있습니다.',
      '저는 29살이고 한국에서 왔으며, 2년 전부터 슈투트가르트의 한 회사에서 엔지니어로 일하고 있습니다. 담배를 피우지 않고 반려동물도 없습니다.',
      '집에 발코니가 있는지, 그리고 보증금이 얼마인지 알려 주실 수 있겠습니까?',
      '집을 보고 싶습니다. 토요일 오전에 볼 수 있겠습니까?',
      '답변을 주시면 무척 감사하겠습니다.',
      '안녕히 계십시오.\n임도현 드림'
    ],
    notes: [
      { de: 'mit großem Interesse habe ich Ihre Anzeige … gelesen.', ko: '격식 문의 메일의 대표적인 첫 문장이에요. mit + 3격이라 großem이에요.' },
      { de: 'in der Nähe des Hauptbahnhofs', ko: 'in der Nähe + 2격이에요. 남성 명사에 -s가 붙어요.' },
      { de: 'Ich suche zum 1. Juli eine neue Wohnung.', ko: 'zum + 날짜는 「그 날짜부터, 그 날짜에 맞춰」예요. 계약과 이사에서 자주 써요.' },
      { de: '… arbeite seit zwei Jahren als Ingenieur', ko: '직업 앞에는 관사를 쓰지 않아요. seit + 3격, 현재형이에요.' },
      { de: 'Könnten Sie mir bitte mitteilen, ob … hat und wie hoch … ist?', ko: '질문 두 개를 간접의문문으로 묶었어요. 두 동사가 모두 끝에 있어요.' },
      { de: 'Ich würde mir die Wohnung gern ansehen.', ko: 'sich(3격) etwas(4격) ansehen이에요. würde gern으로 정중하게 바람을 말했어요.' }
    ]
  }
},
{
  id: 'b1-11', level: 'B1', no: 11,
  title: 'Sollen Kinder im Haushalt helfen?', titleKo: '토론 게시판에 의견 쓰기: 아이와 집안일',
  type: 'Diskussionsbeitrag', typeKo: '토론 글',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 2와 같은 유형',
  time: 25, words: [80, 110],
  intro: '「아이들도 집안일을 도와야 할까요?」라는 방송 게시판 주제에 의견을 남겨요. 내 의견을 밝히고, 내 경험과 우리나라의 모습을 예로 들고, 반대 의견도 한 번 짚은 뒤 결론을 내는 B1 토론 글의 흐름을 익혀요.',
  goals: ['Meiner Meinung nach, Ich bin der Ansicht, dass …로 의견을 밝혀요', '내 경험과 고향의 예를 근거로 써요', 'Einerseits … andererseits …로 반대 의견까지 다뤄요'],
  aufbau: [
    { de: 'Einleitung', ko: '주제 언급', ex: 'Ich finde das Thema sehr interessant, denn ich habe selbst zwei Kinder.' },
    { de: 'Meinung', ko: '내 의견', ex: 'Meiner Meinung nach sollten Kinder unbedingt im Haushalt helfen.' },
    { de: 'Begründung und Beispiel', ko: '근거와 예', ex: 'So lernen sie früh, Verantwortung zu übernehmen. Als ich klein war, …' },
    { de: 'Situation im Heimatland', ko: '우리나라의 모습', ex: 'In Korea haben viele Schüler wenig Zeit, weil sie …' },
    { de: 'Gegenargument', ko: '반대 의견', ex: 'Andererseits dürfen Kinder nicht zu viel arbeiten müssen.' },
    { de: 'Schluss', ko: '결론', ex: 'Ich bin also dafür, aber …' }
  ],
  tipps: [
    '토론 글은 부르는 말과 끝인사가 없어요. 첫 문장부터 주제에 대한 생각으로 시작해요.',
    '의견은 처음에 분명히 밝히고 마지막에 한 번 더 정리해요. 처음과 끝의 의견이 다르면 안 돼요.',
    '내 경험은 현재완료나 과거형으로 써요. Als ich zehn Jahre alt war, musste ich …',
    '반대 의견을 한 문장 넣으면 B1에서 점수를 받기 쉬워요. Einerseits … Andererseits …'
  ],
  fehler: [
    { f: 'Meiner Meinung nach Kinder sollten helfen.', r: 'Meiner Meinung nach sollten Kinder helfen.', e: 'Meiner Meinung nach가 첫 자리를 차지하니 동사 sollten이 바로 뒤에 와요.' },
    { f: 'Wenn ich klein war, musste ich mein Zimmer aufräumen.', r: 'Als ich klein war, musste ich mein Zimmer aufräumen.', e: '과거에 한 번 이어진 시기(어렸을 때)는 als를 써요. wenn은 현재나 되풀이된 일에 써요.' },
    { f: 'Kinder lernen, Verantwortung übernehmen.', r: 'Kinder lernen, Verantwortung zu übernehmen.', e: 'lernen 뒤의 부정사 문장에는 zu가 필요해요.' },
    { f: 'Ich bin dafür, dass Kinder sollen im Haushalt helfen.', r: 'Ich bin dafür, dass Kinder im Haushalt helfen sollen.', e: 'dass 문장에서는 동사 sollen이 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '의견 밝히기', items: [['Meiner Meinung nach sollten Kinder …', '제 생각에 아이들은 …해야 해요.'], ['Ich bin der Ansicht, dass …', '저는 …라고 생각해요.'], ['Ich bin dafür / dagegen, dass …', '저는 …에 찬성해요 / 반대해요.']] },
    { g: '근거 대기', items: [['So lernen sie früh, Verantwortung zu übernehmen.', '그렇게 하면 일찍부터 책임을 지는 법을 배워요.'], ['Ein wichtiger Grund ist, dass …', '중요한 이유는 …라는 거예요.'], ['Außerdem …', '게다가 …']] },
    { g: '경험과 예', items: [['Als ich klein war, musste ich …', '어렸을 때 저는 …해야 했어요.'], ['In meinem Heimatland ist das anders.', '우리나라에서는 달라요.'], ['In Korea haben viele Schüler wenig Freizeit.', '한국에서는 많은 학생이 여가가 별로 없어요.']] },
    { g: '반대 의견', items: [['Einerseits …, andererseits …', '한편으로는 …, 다른 한편으로는 …'], ['Man muss aber auch bedenken, dass …', '하지만 …라는 점도 생각해야 해요.']] },
    { g: '결론', items: [['Ich bin also dafür, aber …', '그러니까 저는 찬성하지만 …'], ['Zum Schluss möchte ich sagen, dass …', '끝으로 …라고 말하고 싶어요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Meiner Meinung nach Kinder sollten im Haushalt helfen.', a: ['Meiner Meinung nach sollten Kinder im Haushalt helfen.'], e: 'Meiner Meinung nach 뒤에 동사 sollten이 바로 와요.' },
    { t: 'mc', q: '___ ich zehn Jahre alt war, musste ich jeden Tag den Tisch decken.', o: ['Wenn', 'Als', 'Wann'], a: 1, e: '과거의 한 시기는 als예요.' },
    { t: 'fill', q: 'Kinder lernen so, Verantwortung ___ übernehmen.', a: ['zu'], e: 'lernen + zu 부정사예요.' },
    { t: 'fix', q: 'Ich bin dafür, dass Kinder sollen helfen.', a: ['Ich bin dafür, dass Kinder helfen sollen.'], e: 'dass 문장에서 화법조동사 sollen은 맨 끝에 와요.' },
    { t: 'mc', q: '반대 의견을 꺼낼 때 알맞은 것은?', o: ['Andererseits …', 'Deshalb …', 'Zum Beispiel …'], a: 0, e: 'Einerseits … andererseits …로 양쪽을 견줘요.' },
    { t: 'fill', q: 'Man muss aber auch ___, dass Schüler viel lernen müssen. (생각하다, 고려하다)', a: ['bedenken'], e: 'bedenken = 깊이 생각하다, 고려하다예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben im Radio eine Sendung zum Thema „Sollen Kinder im Haushalt helfen?“ gehört. Im Online-Gästebuch der Sendung finden Sie folgende Meinung:',
    brief: 'Kinder sollen spielen und lernen. Hausarbeit ist Sache der Eltern. – Marco, 41',
    punkte: ['Schreiben Sie Ihre Meinung zum Thema.', 'Berichten Sie von eigenen Erfahrungen oder von der Situation in Ihrem Heimatland.'],
    close: 'Schreiben Sie etwa 80–110 Wörter.',
    ko: {
      lead: '라디오에서 「아이들도 집안일을 도와야 할까요?」라는 방송을 들었어요. 방송의 온라인 게시판에 이런 의견이 있어요.',
      brief: '아이들은 놀고 공부해야 해요. 집안일은 부모가 할 일이에요. – 마르코, 41세',
      punkte: ['이 주제에 대한 내 의견을 쓰세요.', '내 경험이나 우리나라의 모습을 이야기하세요.'],
      close: '80–110단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문장에서 주제를 언급했어요.', '내 의견을 분명하게 밝혔어요.', '근거를 두 가지 이상 썼어요.', '내 경험이나 우리나라의 예를 썼어요.', '반대 의견을 한 번 짚었어요.', '결론에서 의견을 다시 정리했어요.', 'dass·weil·als 문장에서 동사가 맨 끝에 있어요.'],
  muster: {
    de: [
      'Ich finde das Thema sehr wichtig. Meiner Meinung nach sollten Kinder auf jeden Fall im Haushalt helfen. So lernen sie früh, Verantwortung zu übernehmen. Außerdem ist die Arbeit für die Eltern dann nicht so anstrengend.',
      'Als ich klein war, musste ich jeden Abend den Tisch decken und am Wochenende mein Zimmer aufräumen. Das hat mir nicht immer gefallen, aber heute bin ich dankbar dafür. In Korea haben allerdings viele Schüler sehr wenig Freizeit, weil sie bis spät abends lernen.',
      'Einerseits sollen Kinder also helfen, andererseits dürfen sie nicht zu viel arbeiten müssen. Kleine Aufgaben wie Müll rausbringen oder Wäsche falten sind aber für jedes Kind möglich.'
    ],
    ko: [
      '저는 이 주제가 아주 중요하다고 생각해요. 제 생각에 아이들은 꼭 집안일을 도와야 해요. 그렇게 하면 일찍부터 책임을 지는 법을 배워요. 게다가 부모님의 일도 덜 힘들어져요.',
      '어렸을 때 저는 매일 저녁 상을 차리고 주말마다 제 방을 치워야 했어요. 늘 좋지는 않았지만 지금은 고맙게 생각해요. 하지만 한국에서는 많은 학생이 밤늦게까지 공부하느라 여가가 아주 적어요.',
      '그러니까 한편으로는 아이들이 도와야 하지만, 다른 한편으로는 너무 많은 일을 해서는 안 돼요. 그래도 쓰레기 버리기나 빨래 개기 같은 작은 일은 어떤 아이든 할 수 있어요.'
    ],
    notes: [
      { de: 'Meiner Meinung nach sollten Kinder …', ko: '첫 문단에서 의견을 분명하게 밝혔어요. sollten(접속법 II)은 sollen보다 부드러운 권고예요.' },
      { de: 'Als ich klein war, musste ich …', ko: '과거의 한 시기라 als를 썼어요. 화법조동사는 과거형 musste로 써요.' },
      { de: 'In Korea haben allerdings viele Schüler …', ko: '두 번째 과제(우리나라의 모습)에 답했어요. allerdings가 「하지만」의 뜻으로 반대 방향을 예고해요.' },
      { de: 'Einerseits …, andererseits dürfen sie nicht …', ko: '반대 의견을 받아들이며 결론을 균형 있게 정리했어요. nicht dürfen = 「~해서는 안 된다」예요.' }
    ]
  }
},
{
  id: 'b1-12', level: 'B1', no: 12,
  title: 'Beschwerde über Lärm', titleKo: '관리 회사에 소음 문제 알리기',
  type: 'Formelle Beschwerde', typeKo: '격식 항의 메일',
  exam: 'telc Deutsch B1 · DTZ 쓰기의 격식 편지 유형 · 독일 생활에서 실제로 쓰는 메일',
  time: 30, words: [80, 110],
  intro: '위층에서 밤마다 나는 소음 때문에 집 관리 회사(Hausverwaltung)에 메일을 써요. 감정적으로 따지지 않고, 무슨 문제가 언제부터 있었는지 사실대로 알리고, 무엇을 해 달라고 정중하게 요구하는 연습을 해요.',
  goals: ['seit, schon mehrmals로 문제가 얼마나 계속됐는지 알려요', '이미 시도한 일을 현재완료로 써요', 'Ich bitte Sie, … zu …, Könnten Sie …?로 정중하게 요구해요'],
  aufbau: [
    { de: 'Betreff', ko: '제목', ex: 'Betreff: Lärm in der Wohnung über mir (Lindenstraße 8)' },
    { de: 'Anrede und Vorstellung', ko: '부르는 말과 나', ex: 'Sehr geehrte Damen und Herren, ich wohne seit März in der Lindenstraße 8 im zweiten Stock.' },
    { de: 'Problem', ko: '문제', ex: 'Leider gibt es seit einem Monat fast jede Nacht laute Musik …' },
    { de: 'Folgen und Versuche', ko: '영향과 이미 해 본 일', ex: 'Ich kann deshalb schlecht schlafen. Ich habe schon mit den Nachbarn gesprochen, aber …' },
    { de: 'Bitte', ko: '요구', ex: 'Ich bitte Sie daher, mit den Mietern zu sprechen.' },
    { de: 'Schluss', ko: '마무리', ex: 'Ich hoffe auf eine schnelle Lösung. Mit freundlichen Grüßen' }
  ],
  tipps: [
    '격식 메일은 제목(Betreff)부터 써요. 무엇에 관한 메일인지 한눈에 알게 해요.',
    '화가 나도 사실만 써요. 언제부터, 몇 시에, 얼마나 자주인지 구체적으로 쓰면 요구에 힘이 생겨요.',
    '「~부터 지금까지」는 seit + 3격과 현재형이에요. seit einem Monat gibt es …',
    '요구는 Ich bitte Sie, … zu + 원형 또는 Könnten Sie bitte …?로 정중하게 해요.'
  ],
  fehler: [
    { f: 'Seit einem Monat ich kann nicht schlafen.', r: 'Seit einem Monat kann ich nicht gut schlafen.', e: 'Seit einem Monat가 첫 자리라 동사 kann이 바로 와요.' },
    { f: 'Seit einen Monat gibt es Lärm.', r: 'Seit einem Monat gibt es Lärm.', e: 'seit 뒤에는 3격이 와요. einen → einem이에요.' },
    { f: 'Ich bitte Sie, mit den Nachbarn sprechen.', r: 'Ich bitte Sie, mit den Nachbarn zu sprechen.', e: 'Ich bitte Sie, … 뒤에는 zu + 원형이 와요.' },
    { f: 'Das ist eine Frechheit! Machen Sie sofort etwas!', r: 'Ich bitte Sie, sich so bald wie möglich darum zu kümmern.', e: '격식 메일에서는 감정적인 말과 명령형을 피하고 정중하게 요구해요.' }
  ],
  redemittel: [
    { g: '나 소개하기', items: [['Ich wohne seit März in der Lindenstraße 8.', '저는 3월부터 린덴 거리 8번지에 살고 있습니다.'], ['Ich wende mich an Sie, weil …', '…해서 연락드립니다.']] },
    { g: '문제 알리기', items: [['Leider gibt es seit einem Monat ein Problem.', '유감스럽게도 한 달 전부터 문제가 있습니다.'], ['Fast jede Nacht hört man bis 2 Uhr laute Musik.', '거의 매일 밤 새벽 2시까지 시끄러운 음악이 들립니다.'], ['Das ist schon mehrmals passiert.', '이미 여러 번 있었던 일입니다.']] },
    { g: '영향과 이미 해 본 일', items: [['Deshalb kann ich nachts kaum schlafen.', '그래서 밤에 거의 잠을 잘 수 없습니다.'], ['Ich habe schon mit den Nachbarn gesprochen.', '이미 이웃과 이야기해 보았습니다.'], ['Leider hat sich nichts geändert.', '유감스럽게도 달라진 것이 없습니다.']] },
    { g: '요구하기', items: [['Ich bitte Sie daher, mit den Mietern zu sprechen.', '그래서 세입자분들과 이야기해 주시기를 부탁드립니다.'], ['Könnten Sie bitte an die Hausordnung erinnern?', '공동주택 규칙을 다시 알려 주실 수 있겠습니까?'], ['Ich hoffe auf eine schnelle Lösung.', '빨리 해결되기를 바랍니다.']] },
    { g: '끝인사', items: [['Für Ihre Hilfe bedanke ich mich im Voraus.', '도와주시는 데 미리 감사드립니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'mc', q: 'Seit ___ Monat gibt es jede Nacht Lärm.', o: ['ein', 'einen', 'einem'], a: 2, e: 'seit + 3격, der Monat는 남성이라 einem이에요.' },
    { t: 'fix', q: 'Seit einem Monat ich kann nicht gut schlafen.', a: ['Seit einem Monat kann ich nicht gut schlafen.'], e: '첫 자리 다음에 동사가 와요.' },
    { t: 'fill', q: 'Ich bitte Sie, mit den Mietern ___ sprechen.', a: ['zu'], e: 'Ich bitte Sie, … zu + 원형이에요.' },
    { t: 'mc', q: '관리 회사에 쓰는 메일에 가장 알맞은 문장은?', o: ['Das ist eine Frechheit!', 'Machen Sie sofort etwas!', 'Ich hoffe auf eine schnelle Lösung.'], a: 2, e: '격식 메일에서는 감정을 드러내기보다 해결을 바라는 말로 마무리해요.' },
    { t: 'fill', q: 'Ich habe schon mit den Nachbarn ___. (sprechen, 현재완료)', a: ['gesprochen'], e: 'sprechen → gesprochen이에요.' },
    { t: 'mc', q: '「여러 번」을 뜻하는 말은?', o: ['mehrmals', 'manchmal nicht', 'niemals'], a: 0, e: 'mehrmals = 여러 번이에요.' }
  ],
  aufgabe: {
    lead: 'In der Wohnung über Ihnen gibt es seit einigen Wochen fast jede Nacht laute Musik. Schreiben Sie eine E-Mail an Ihre Hausverwaltung.',
    punkte: ['Beschreiben Sie das Problem.', 'Was haben Sie schon versucht?', 'Was sind die Folgen für Sie?', 'Was soll die Hausverwaltung tun?'],
    close: 'Schreiben Sie etwa 80–110 Wörter. Denken Sie an einen Betreff, die Anrede und den Gruß.',
    ko: {
      lead: '몇 주 전부터 위층 집에서 거의 매일 밤 시끄러운 음악이 들려요. 집 관리 회사에 메일을 쓰세요.',
      punkte: ['문제를 설명하세요.', '이미 무엇을 해 보았나요?', '나에게 어떤 영향이 있나요?', '관리 회사가 무엇을 해 주면 좋겠나요?'],
      close: '80–110단어 정도로 쓰세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['Betreff를 썼어요.', '어디에 사는지 밝혔어요.', '언제부터, 몇 시에 소음이 있는지 구체적으로 썼어요.', '이미 해 본 일을 현재완료로 썼어요.', '나에게 생긴 영향을 썼어요.', 'Ich bitte Sie, … zu …로 정중하게 요구했어요.', '감정적인 말을 쓰지 않았어요.'],
  muster: {
    de: [
      'Betreff: Lärm in der Wohnung über mir (Lindenstraße 8)',
      'Sehr geehrte Damen und Herren,',
      'ich wohne seit März in der Lindenstraße 8 im zweiten Stock. Leider gibt es seit etwa vier Wochen ein Problem: Fast jede Nacht hört man aus der Wohnung über mir bis 2 Uhr laute Musik. Deshalb kann ich kaum schlafen und bin morgens bei der Arbeit sehr müde.',
      'Ich habe schon zweimal mit den Nachbarn gesprochen, aber leider hat sich nichts geändert. Ich bitte Sie daher, mit den Mietern zu sprechen und an die Nachtruhe ab 22 Uhr zu erinnern. Ich hoffe auf eine schnelle Lösung.',
      'Mit freundlichen Grüßen\nDaeho Kang'
    ],
    ko: [
      '제목: 위층 집 소음 문제 (린덴 거리 8번지)',
      '담당자님께,',
      '저는 3월부터 린덴 거리 8번지 3층에 살고 있습니다. 유감스럽게도 약 4주 전부터 문제가 있습니다. 거의 매일 밤 위층 집에서 새벽 2시까지 시끄러운 음악이 들립니다. 그래서 잠을 거의 자지 못하고 아침에 일할 때 몹시 피곤합니다.',
      '이미 두 번 이웃과 이야기했지만 유감스럽게도 달라진 것이 없습니다. 그래서 세입자분들과 이야기하시고 밤 10시부터인 야간 정숙 시간을 다시 알려 주시기를 부탁드립니다. 빨리 해결되기를 바랍니다.',
      '안녕히 계십시오.\n강대호 드림'
    ],
    notes: [
      { de: 'Betreff: Lärm in der Wohnung über mir (Lindenstraße 8)', ko: '제목에 문제와 주소를 함께 써서 담당자가 바로 알 수 있게 했어요.' },
      { de: 'seit etwa vier Wochen … bis 2 Uhr', ko: '기간과 시간을 구체적으로 써서 문제가 심각하다는 것을 사실로 보여 줬어요.' },
      { de: 'Ich habe schon zweimal … gesprochen, aber …', ko: '이미 직접 해결하려고 했다는 것을 알려서 요구에 정당성을 더했어요.' },
      { de: 'Ich bitte Sie daher, … zu sprechen und … zu erinnern.', ko: 'zu 부정사 두 개를 und로 이었어요. Nachtruhe는 독일 공동주택의 야간 정숙 시간이에요.' }
    ]
  }
},
{
  id: 'b1-13', level: 'B1', no: 13,
  title: 'Ich möchte ehrenamtlich helfen', titleKo: '동물 보호소에 봉사 지원 메일 쓰기',
  type: 'Formelle E-Mail', typeKo: '격식 지원 메일',
  exam: 'telc Deutsch B1 격식 편지 유형 · 봉사·아르바이트에 지원하는 짧은 메일',
  time: 30, words: [80, 110],
  intro: '동물 보호소(Tierheim)가 봉사자를 찾는다는 광고를 보고 지원하는 메일을 써요. 어디서 광고를 봤는지, 왜 돕고 싶은지, 어떤 경험이 있는지, 언제 시간이 되는지를 격식 있게 쓰고 질문으로 마무리하는 연습을 해요.',
  goals: ['광고를 언급하며 지원 목적을 밝혀요', '경험을 현재완료로, 가능한 시간을 정확하게 써요', 'Ich würde gern …, Ich hätte noch eine Frage로 정중하게 말해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Frau Schulz,' },
    { de: 'Anlass', ko: '연락한 이유', ex: 'auf Ihrer Webseite habe ich gelesen, dass Sie ehrenamtliche Helfer suchen.' },
    { de: 'Motivation', ko: '돕고 싶은 이유', ex: 'Ich liebe Tiere und würde gern etwas Sinnvolles in meiner Freizeit machen.' },
    { de: 'Erfahrung', ko: '경험', ex: 'In Korea habe ich zwei Jahre lang einen Hund gehabt.' },
    { de: 'Zeit', ko: '가능한 시간', ex: 'Ich hätte samstags und sonntags Zeit.' },
    { de: 'Frage und Schluss', ko: '질문과 마무리', ex: 'Ich hätte noch eine Frage: … Über eine Antwort würde ich mich freuen.' }
  ],
  tipps: [
    '첫 문장에서 어디서 무엇을 보고 연락하는지 밝혀요. 광고를 봤다면 auf Ihrer Webseite / in der Zeitung',
    '동기는 한두 문장으로 진심을 담아요. Ich liebe Tiere.처럼 짧은 말 뒤에 이유를 하나 더 붙이면 좋아요.',
    '접속법 II(würde, hätte, könnte)를 쓰면 지원 메일이 겸손하고 정중해져요.',
    '마지막에 질문을 하나 넣고 Über eine Antwort würde ich mich freuen.으로 끝내면 깔끔해요.'
  ],
  fehler: [
    { f: 'Ich habe auf Ihre Webseite gelesen.', r: 'Ich habe auf Ihrer Webseite gelesen.', e: '「웹사이트에서 읽었다」는 장소를 나타내니 auf + 3격이에요. Ihre → Ihrer예요.' },
    { f: 'Ich würde gern helfen bei Ihnen.', r: 'Ich würde gern bei Ihnen helfen.', e: 'würde와 함께 쓰는 원형 helfen은 문장 맨 끝에 와요.' },
    { f: 'In Korea ich habe einen Hund gehabt.', r: 'In Korea habe ich einen Hund gehabt.', e: 'In Korea가 첫 자리라 habe가 바로 와요.' },
    { f: 'Über eine Antwort freue ich mich auf.', r: 'Über eine Antwort würde ich mich freuen.', e: 'sich freuen über는 이미 일어난 일, sich freuen auf는 앞으로의 일이에요. 전치사는 한 번만 써요.' }
  ],
  redemittel: [
    { g: '연락한 이유', items: [['Auf Ihrer Webseite habe ich gelesen, dass Sie Helfer suchen.', '웹사이트에서 봉사자를 찾으신다는 글을 읽었습니다.'], ['Ich interessiere mich für eine ehrenamtliche Mitarbeit.', '봉사 활동에 관심이 있습니다.']] },
    { g: '동기 말하기', items: [['Ich liebe Tiere.', '저는 동물을 아주 좋아합니다.'], ['Ich würde gern etwas Sinnvolles in meiner Freizeit machen.', '여가 시간에 보람 있는 일을 하고 싶습니다.'], ['Außerdem kann ich so mein Deutsch verbessern.', '또 그렇게 하면 독일어도 늘릴 수 있습니다.']] },
    { g: '경험', items: [['Ich habe zwei Jahre lang einen Hund gehabt.', '2년 동안 개를 키웠습니다.'], ['Ich habe schon in einem Tierheim geholfen.', '동물 보호소에서 도운 적이 있습니다.']] },
    { g: '가능한 시간', items: [['Ich hätte samstags Zeit.', '토요일마다 시간이 있습니다.'], ['Ich könnte zweimal im Monat kommen.', '한 달에 두 번 갈 수 있습니다.']] },
    { g: '질문과 마무리', items: [['Ich hätte noch eine Frage: …', '질문이 하나 더 있습니다.'], ['Muss ich vorher an einer Schulung teilnehmen?', '미리 교육을 받아야 합니까?'], ['Über eine Antwort würde ich mich sehr freuen.', '답장을 주시면 정말 기쁘겠습니다.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Ich habe ___ Ihrer Webseite gelesen, dass Sie Helfer suchen.', o: ['auf', 'in', 'an'], a: 0, e: '웹사이트에서는 auf + 3격을 써요.' },
    { t: 'fix', q: 'Ich würde gern helfen bei Ihnen.', a: ['Ich würde gern bei Ihnen helfen.'], e: '원형 helfen이 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich ___ samstags Zeit. (haben, 접속법 II)', a: ['hätte'], e: 'haben의 접속법 II는 hätte예요.' },
    { t: 'fill', q: 'Ich interessiere mich ___ eine ehrenamtliche Mitarbeit.', a: ['für'], e: 'sich interessieren für + 4격이에요.' },
    { t: 'mc', q: '지원 메일의 마지막 문장으로 알맞은 것은?', o: ['Antworten Sie schnell!', 'Über eine Antwort würde ich mich freuen.', 'Bis dann!'], a: 1, e: '정중하게 답장을 바라는 표현이에요.' },
    { t: 'fill', q: 'Muss ich vorher ___ einer Schulung teilnehmen?', a: ['an'], e: 'teilnehmen an + 3격이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben auf der Webseite des Tierheims „Pfotenhilfe“ gelesen, dass man dort ehrenamtliche Helferinnen und Helfer sucht. Schreiben Sie eine E-Mail an Frau Schulz, die Leiterin.',
    punkte: ['Warum möchten Sie helfen?', 'Welche Erfahrungen haben Sie?', 'Wann haben Sie Zeit?', 'Stellen Sie eine Frage.'],
    close: 'Schreiben Sie etwa 80–110 Wörter. Vergessen Sie die Anrede und den Gruß nicht.',
    ko: {
      lead: '동물 보호소 「포텐힐페」 웹사이트에서 봉사자를 찾는다는 글을 읽었어요. 보호소장 슐츠 씨에게 메일을 쓰세요.',
      punkte: ['왜 돕고 싶나요?', '어떤 경험이 있나요?', '언제 시간이 있나요?', '질문을 하나 하세요.'],
      close: '80–110단어 정도로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrte Frau Schulz,로 시작했어요.', '어디서 광고를 봤는지 밝혔어요.', '돕고 싶은 이유를 썼어요.', '관련 경험을 현재완료로 썼어요.', '가능한 요일이나 횟수를 썼어요.', '질문을 하나 했어요.', 'Über eine Antwort würde ich mich freuen.처럼 정중하게 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrte Frau Schulz,',
      'auf Ihrer Webseite habe ich gelesen, dass Sie ehrenamtliche Helfer suchen. Ich interessiere mich sehr für diese Arbeit, denn ich liebe Tiere und würde gern etwas Sinnvolles in meiner Freizeit machen. Außerdem kann ich so mein Deutsch verbessern.',
      'In Korea habe ich viele Jahre einen Hund gehabt und weiß deshalb, wie man mit Hunden umgeht. Ich hätte samstags und sonntags Zeit und könnte etwa zweimal im Monat kommen.',
      'Ich hätte noch eine Frage: Muss ich vorher an einer Schulung teilnehmen? Über eine Antwort würde ich mich sehr freuen.',
      'Mit freundlichen Grüßen\nSoyeon Han'
    ],
    ko: [
      '슐츠 님께,',
      '웹사이트에서 봉사자를 찾으신다는 글을 읽었습니다. 저는 동물을 아주 좋아하고 여가 시간에 보람 있는 일을 하고 싶어서 이 일에 관심이 많습니다. 또 그렇게 하면 독일어도 늘릴 수 있습니다.',
      '한국에서 오랫동안 개를 키워서 개를 어떻게 돌봐야 하는지 알고 있습니다. 토요일과 일요일에 시간이 있고, 한 달에 두 번쯤 갈 수 있습니다.',
      '질문이 하나 더 있습니다. 미리 교육을 받아야 합니까? 답장을 주시면 정말 기쁘겠습니다.',
      '안녕히 계십시오.\n한소연 드림'
    ],
    notes: [
      { de: 'auf Ihrer Webseite habe ich gelesen, dass …', ko: '어디서 무엇을 보고 연락하는지 첫 문장에서 밝혔어요.' },
      { de: 'denn ich liebe Tiere und würde gern …', ko: 'denn 뒤에는 동사가 두 번째 자리에 와요(weil과 달라요). 동기를 두 가지로 말했어요.' },
      { de: '… weiß deshalb, wie man mit Hunden umgeht.', ko: '경험이 이 일에 어떻게 도움이 되는지까지 이었어요. umgehen mit = 다루다, 돌보다예요.' },
      { de: 'Ich hätte … und könnte …', ko: '접속법 II로 가능한 시간을 겸손하게 제안했어요.' }
    ]
  }
},
{
  id: 'b1-14', level: 'B1', no: 14,
  title: 'Ein Fest in meinem Heimatland', titleKo: '반 소식지에 고향 명절 소개하기',
  type: 'Bericht', typeKo: '소개 글',
  exam: '수업 소식지·발표 원고로 쓰는 소개 글 · telc·Goethe B1 쓰기와 같은 분량',
  time: 25, words: [80, 110],
  intro: '어학원 반 소식지(Kurszeitung)에 한국의 명절 추석을 소개하는 글을 써요. 언제, 어떻게 지내는지 수동태(wird gefeiert)와 man으로 설명하고, 내 추억 한 가지를 덧붙여 읽는 사람이 관심을 갖게 만드는 연습을 해요.',
  goals: ['수동태 현재(wird … gefeiert)로 풍습을 설명해요', 'man으로 사람들이 하는 일을 일반적으로 말해요', '독일 사람이 모르는 말을 짧게 풀어 설명해요'],
  aufbau: [
    { de: 'Überschrift', ko: '제목', ex: 'Chuseok – das koreanische Erntedankfest' },
    { de: 'Wann?', ko: '언제', ex: 'Chuseok wird im Herbst gefeiert, am 15. Tag des achten Mondmonats.' },
    { de: 'Was macht man?', ko: '무엇을 하는지', ex: 'Viele Menschen fahren zu ihren Familien. Man besucht die Gräber der Vorfahren …' },
    { de: 'Essen', ko: '음식', ex: 'Typisch sind Songpyeon, kleine Reiskuchen mit süßer Füllung.' },
    { de: 'Persönliche Erinnerung', ko: '내 추억', ex: 'Als Kind habe ich mit meiner Oma …' },
    { de: 'Schluss', ko: '마무리', ex: 'Gibt es in Ihrem Land auch ein Erntedankfest?' }
  ],
  tipps: [
    '풍습을 설명할 때는 누가 하는지보다 무엇을 하는지가 중요해요. 이럴 때 수동태(werden + 과거분사)나 man을 써요.',
    '독일 사람이 모르는 한국어 낱말은 쉼표 뒤에 짧게 풀어 줘요. Songpyeon, kleine Reiskuchen …',
    '일반적인 설명은 현재형, 내 추억은 현재완료나 과거형으로 써요.',
    '마지막에 독자에게 질문을 던지면 소식지 글다운 마무리가 돼요.'
  ],
  fehler: [
    { f: 'Chuseok wird im Herbst feiern.', r: 'Chuseok wird im Herbst gefeiert.', e: '수동태는 werden + 과거분사예요. feiern → gefeiert예요.' },
    { f: 'Man besuchen die Familie.', r: 'Man besucht die Familie.', e: 'man은 3인칭 단수처럼 써요. 동사는 -t로 끝나요.' },
    { f: 'An Chuseok werden Songpyeon gemacht von die Familie.', r: 'An Chuseok macht die ganze Familie Songpyeon.', e: '누가 하는지 말하고 싶으면 능동태가 더 자연스러워요. von 뒤에는 3격이 와야 해요(von der Familie).' },
    { f: 'Als Kind ich habe Songpyeon gemacht.', r: 'Als Kind habe ich Songpyeon gemacht.', e: 'Als Kind가 첫 자리라 habe가 바로 와요.' }
  ],
  redemittel: [
    { g: '소개하기', items: [['Ich möchte Ihnen ein Fest aus Korea vorstellen.', '한국의 명절 하나를 소개하고 싶어요.'], ['Chuseok ist eines der wichtigsten Feste in Korea.', '추석은 한국에서 가장 중요한 명절 가운데 하나예요.']] },
    { g: '언제', items: [['Es wird im Herbst gefeiert.', '가을에 지내요.'], ['Das Fest dauert drei Tage.', '명절은 사흘 동안 이어져요.'], ['Das Datum ändert sich jedes Jahr.', '날짜는 해마다 달라져요.']] },
    { g: '풍습 설명하기', items: [['Man besucht die Familie.', '가족을 찾아가요.'], ['Die Gräber der Vorfahren werden besucht.', '조상의 묘를 찾아가요.'], ['Es wird viel gegessen und gespielt.', '많이 먹고 놀아요.']] },
    { g: '낯선 말 풀어 주기', items: [['Songpyeon, kleine Reiskuchen mit süßer Füllung', '송편, 달콤한 소를 넣은 작은 떡'], ['das ist so ähnlich wie …', '…와 비슷한 거예요']] },
    { g: '추억과 마무리', items: [['Als Kind habe ich immer …', '어렸을 때 저는 늘 …했어요.'], ['Daran erinnere ich mich gern.', '그때를 즐겁게 떠올려요.'], ['Gibt es in Ihrem Land ein ähnliches Fest?', '여러분 나라에도 비슷한 명절이 있나요?']] }
  ],
  uebung: [
    { t: 'mc', q: 'Chuseok ___ im Herbst gefeiert.', o: ['ist', 'wird', 'hat'], a: 1, e: '수동태 현재는 werden + 과거분사예요. 주어 Chuseok에 맞춰 wird예요.' },
    { t: 'fill', q: 'Die Gräber der Vorfahren werden ___. (besuchen)', a: ['besucht'], e: 'besuchen의 과거분사는 ge- 없이 besucht예요.' },
    { t: 'fix', q: 'Man besuchen die Familie.', a: ['Man besucht die Familie.'], e: 'man은 3인칭 단수 동사와 써요.' },
    { t: 'mc', q: '「송편」을 독일 사람에게 풀어 준 것으로 알맞은 것은?', o: ['Songpyeon, kleine Reiskuchen mit süßer Füllung', 'Songpyeon ist Songpyeon.', 'Songpyeon, sehr koreanisch'], a: 0, e: '모르는 낱말은 무엇인지 구체적으로 풀어 줘요.' },
    { t: 'fill', q: 'Es ___ viel gegessen und gespielt. (werden)', a: ['wird'], e: '주어 없는 수동태도 es + wird로 써요.' },
    { t: 'fix', q: 'Als Kind ich habe mit meiner Oma Songpyeon gemacht.', a: ['Als Kind habe ich mit meiner Oma Songpyeon gemacht.'], e: '동사 habe가 두 번째 자리예요.' }
  ],
  aufgabe: {
    lead: 'Ihre Kursleiterin möchte eine Kurszeitung machen. Das Thema der ersten Ausgabe ist „Feste in unseren Heimatländern“. Schreiben Sie einen Beitrag.',
    punkte: ['Wann wird das Fest gefeiert?', 'Was machen die Menschen an diesem Fest? Was isst man?', 'Erzählen Sie von einer persönlichen Erinnerung.'],
    close: 'Schreiben Sie etwa 80–110 Wörter. Schreiben Sie auch eine Überschrift.',
    ko: {
      lead: '선생님이 반 소식지를 만들려고 해요. 첫 호의 주제는 「우리 고향의 명절」이에요. 글을 쓰세요.',
      punkte: ['명절은 언제 지내나요?', '사람들은 그날 무엇을 하나요? 무엇을 먹나요?', '내 추억 한 가지를 이야기하세요.'],
      close: '80–110단어 정도로 쓰세요. 제목도 쓰세요.'
    }
  },
  check: ['제목을 썼어요.', '명절이 언제인지 썼어요.', '수동태(wird … gefeiert)를 한 번 이상 썼어요.', 'man으로 사람들이 하는 일을 썼어요.', '한국어 낱말을 독일어로 풀어 줬어요.', '내 추억을 현재완료나 과거형으로 썼어요.', '독자에게 질문하며 끝냈어요.'],
  muster: {
    de: [
      'Chuseok – das koreanische Erntedankfest',
      'Chuseok ist eines der wichtigsten Feste in Korea. Es wird im Herbst gefeiert und dauert drei Tage. Viele Menschen fahren dann zu ihren Familien, deshalb sind die Straßen sehr voll. Man besucht die Gräber der Vorfahren und dankt für die Ernte. Typisch sind Songpyeon, kleine Reiskuchen mit süßer Füllung.',
      'Als Kind habe ich jedes Jahr mit meiner Oma Songpyeon gemacht. Meine waren immer zu groß, und alle haben gelacht. Daran erinnere ich mich sehr gern.',
      'Gibt es in Ihrem Land auch ein Erntedankfest?'
    ],
    ko: [
      '추석 – 한국의 추수 감사 명절',
      '추석은 한국에서 가장 중요한 명절 가운데 하나예요. 가을에 지내고 사흘 동안 이어져요. 그때 많은 사람이 가족에게 가기 때문에 길이 몹시 막혀요. 사람들은 조상의 묘를 찾아가고 수확에 감사해요. 대표 음식은 송편, 곧 달콤한 소를 넣은 작은 떡이에요.',
      '어렸을 때 저는 해마다 할머니와 송편을 빚었어요. 제 송편은 늘 너무 커서 모두가 웃었어요. 그때를 아주 즐겁게 떠올려요.',
      '여러분 나라에도 추수 감사 명절이 있나요?'
    ],
    notes: [
      { de: 'Es wird im Herbst gefeiert …', ko: '누가 지내는지보다 언제 지내는지가 중요해서 수동태를 썼어요.' },
      { de: '…, deshalb sind die Straßen sehr voll.', ko: '독일 사람에게 낯선 귀성길 풍경을 deshalb로 덧붙였어요.' },
      { de: 'Songpyeon, kleine Reiskuchen mit süßer Füllung', ko: '한국어 낱말 뒤에 쉼표를 찍고 풀이를 붙였어요(동격).' },
      { de: 'Meine waren immer zu groß …', ko: 'Meine = meine Songpyeon. 같은 명사를 되풀이하지 않으려고 소유대명사만 썼어요.' }
    ]
  }
},
{
  id: 'b1-15', level: 'B1', no: 15,
  title: 'Urlaub beantragen', titleKo: '상사에게 휴가 신청하기',
  type: 'Formelle Nachricht', typeKo: '격식 있는 짧은 메일',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 3과 같은 유형',
  time: 15, words: [40, 60],
  intro: '상사에게 휴가를 신청하는 짧은 격식 메일을 써요. 언제부터 언제까지 쉬고 싶은지, 왜 그런지, 그동안 일은 어떻게 할지를 40단어 안팎에 담는 연습을 해요.',
  goals: ['vom … bis zum …로 날짜를 정확하게 써요', 'Ich möchte … beantragen, Wäre das möglich?로 정중하게 신청해요', '업무 대리를 제안해 신청에 책임감을 보여요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrter Herr Wagner,' },
    { de: 'Antrag', ko: '신청', ex: 'ich möchte vom 3. bis zum 7. Juni Urlaub beantragen.' },
    { de: 'Grund', ko: '이유', ex: 'Meine Schwester heiratet in Seoul.' },
    { de: 'Vertretung', ko: '업무 대리', ex: 'Frau Becker hat schon zugesagt, mich zu vertreten.' },
    { de: 'Frage', ko: '확인 부탁', ex: 'Wäre das möglich?' },
    { de: 'Gruß', ko: '끝인사', ex: 'Mit freundlichen Grüßen / Minsu Choi' }
  ],
  tipps: [
    '40–60단어 과제는 문장마다 할 일을 하나씩 맡겨요. 신청 → 이유 → 대리 → 질문 순서면 충분해요.',
    '날짜는 vom 3. bis zum 7. Juni처럼 써요. vom = von dem, zum = zu dem이에요. 서수 뒤에는 점을 찍어요.',
    '「휴가를 신청하다」는 Urlaub beantragen 또는 Urlaub nehmen이에요.',
    '상사에게는 대리할 사람이나 일을 미리 끝내 두겠다는 말을 넣으면 신청이 쉽게 받아들여져요.'
  ],
  fehler: [
    { f: 'Ich möchte von 3. bis 7. Juni Urlaub beantragen.', r: 'Ich möchte vom 3. bis zum 7. Juni Urlaub beantragen.', e: '날짜 앞에서는 vom … bis zum …을 써요.' },
    { f: 'Ich möchte Urlaub beantragen vom 3. bis zum 7. Juni.', r: 'Ich möchte vom 3. bis zum 7. Juni Urlaub beantragen.', e: '원형 beantragen은 맨 끝에 와요.' },
    { f: 'Frau Becker kann mich vertreten mich.', r: 'Frau Becker kann mich vertreten.', e: 'mich를 두 번 썼어요. 목적어는 한 번만 써요.' },
    { f: 'Ist das möglich, dass ich Urlaub nehme?', r: 'Wäre es möglich, dass ich in dieser Zeit Urlaub nehme?', e: '상사에게는 접속법 II Wäre es möglich …?가 더 정중해요.' }
  ],
  redemittel: [
    { g: '신청하기', items: [['Ich möchte vom 3. bis zum 7. Juni Urlaub beantragen.', '6월 3일부터 7일까지 휴가를 신청하고 싶습니다.'], ['Ich würde gern eine Woche Urlaub nehmen.', '한 주 휴가를 내고 싶습니다.']] },
    { g: '이유 말하기', items: [['Meine Schwester heiratet in Seoul.', '언니가 서울에서 결혼합니다.'], ['Ich muss aus familiären Gründen nach Korea fliegen.', '집안 사정으로 한국에 가야 합니다.']] },
    { g: '업무 대리', items: [['Frau Becker hat schon zugesagt, mich zu vertreten.', '베커 씨가 저를 대신해 주기로 이미 약속했습니다.'], ['Ich erledige alle wichtigen Aufgaben vorher.', '중요한 일은 미리 모두 끝내 두겠습니다.']] },
    { g: '확인 부탁', items: [['Wäre das möglich?', '가능하겠습니까?'], ['Ich freue mich auf Ihre Rückmeldung.', '답을 기다리겠습니다.']] }
  ],
  uebung: [
    { t: 'fill', q: 'Ich möchte vom 3. bis ___ 7. Juni Urlaub nehmen.', a: ['zum'], e: 'bis zu dem → bis zum이에요.' },
    { t: 'fix', q: 'Ich möchte Urlaub beantragen vom 3. bis zum 7. Juni.', a: ['Ich möchte vom 3. bis zum 7. Juni Urlaub beantragen.'], e: '원형 beantragen이 맨 끝에 와요.' },
    { t: 'mc', q: '상사에게 묻는 가장 정중한 문장은?', o: ['Geht das?', 'Wäre das möglich?', 'Das ist okay, oder?'], a: 1, e: '접속법 II wäre로 정중하게 물어요.' },
    { t: 'fill', q: 'Frau Becker hat schon zugesagt, mich ___ vertreten.', a: ['zu'], e: 'zusagen 뒤의 부정사 문장에는 zu가 와요.' },
    { t: 'mc', q: '「휴가를 신청하다」로 알맞은 것은?', o: ['Urlaub beantragen', 'Urlaub bestellen', 'Urlaub buchen beim Chef'], a: 0, e: 'beantragen = 신청하다예요. buchen은 여행을 예약할 때 써요.' },
    { t: 'fill', q: 'Ich muss aus familiären ___ nach Korea fliegen.', a: ['Gründen'], e: 'aus … Gründen = …한 이유로. aus + 3격 복수라 Gründen이에요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten im Juni eine Woche Urlaub nehmen. Schreiben Sie Ihrem Chef, Herrn Wagner.',
    punkte: ['Nennen Sie die genauen Daten.', 'Begründen Sie Ihren Wunsch.', 'Schreiben Sie, wer Ihre Arbeit in dieser Zeit macht.'],
    close: 'Schreiben Sie eine E-Mail (etwa 40–60 Wörter). Vergessen Sie nicht die Anrede und den Gruß am Schluss.',
    ko: {
      lead: '6월에 한 주 휴가를 내고 싶어요. 상사 바그너 씨에게 메일을 쓰세요.',
      punkte: ['정확한 날짜를 쓰세요.', '휴가가 필요한 이유를 쓰세요.', '그동안 누가 내 일을 하는지 쓰세요.'],
      close: '이메일을 쓰세요(40–60단어 정도). 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrter Herr Wagner,로 시작했어요.', 'vom … bis zum …로 날짜를 썼어요.', '휴가가 필요한 이유를 썼어요.', '업무 대리나 준비를 썼어요.', 'Wäre das möglich?처럼 정중하게 물었어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrter Herr Wagner,',
      'ich möchte vom 3. bis zum 7. Juni Urlaub beantragen. Meine Schwester heiratet in Seoul, und ich möchte gern dabei sein. Frau Becker hat schon zugesagt, mich in dieser Zeit zu vertreten. Wäre das möglich?',
      'Mit freundlichen Grüßen\nMinsu Choi'
    ],
    ko: [
      '바그너 님께,',
      '6월 3일부터 7일까지 휴가를 신청하고 싶습니다. 여동생이 서울에서 결혼하는데 꼭 함께하고 싶습니다. 베커 씨가 그동안 저를 대신해 주기로 이미 약속했습니다. 가능하겠습니까?',
      '안녕히 계십시오.\n최민수 드림'
    ],
    notes: [
      { de: 'vom 3. bis zum 7. Juni', ko: '날짜를 정확하게 써서 첫 번째 점에 답했어요. 서수 뒤에 점을 찍어요.' },
      { de: '…, und ich möchte gern dabei sein.', ko: 'dabei sein = 그 자리에 함께하다. 이유를 따뜻하게 덧붙였어요.' },
      { de: 'Frau Becker hat schon zugesagt, mich … zu vertreten.', ko: '대리할 사람을 미리 정해 두어서 상사가 결정하기 쉬워요.' },
      { de: 'Wäre das möglich?', ko: '짧지만 정중한 질문으로 결정을 상사에게 맡겼어요.' }
    ]
  }
},
{
  id: 'b1-16', level: 'B1', no: 16,
  title: 'Bargeld oder Karte?', titleKo: '토론 게시판에 의견 쓰기: 현금과 카드',
  type: 'Diskussionsbeitrag', typeKo: '토론 글',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 2와 같은 유형',
  time: 25, words: [80, 110],
  intro: '현금을 없애고 카드로만 계산해야 하는지에 대한 토론 글을 써요. 다른 사람의 글에 반응하고, 장점과 단점을 견주고, 내 경험을 예로 들어 결론까지 이끄는 연습을 해요.',
  goals: ['다른 사람의 의견에 동의하거나 반대해요', '장점과 단점을 einerseits … andererseits로 견줘요', '내 경험을 예로 들어 의견을 뒷받침해요'],
  aufbau: [
    { de: 'Reaktion und Meinung', ko: '반응과 의견', ex: 'Ich kann Oliver nur zum Teil zustimmen.' },
    { de: 'Vorteile', ko: '장점', ex: 'Einerseits ist die Karte sehr praktisch, weil man kein Kleingeld braucht.' },
    { de: 'Nachteile', ko: '단점', ex: 'Andererseits gibt man mit der Karte schneller zu viel Geld aus.' },
    { de: 'Eigene Erfahrung', ko: '내 경험', ex: 'In meinem Heimatland bezahlt man fast alles mit der Karte.' },
    { de: 'Schluss', ko: '결론', ex: 'Deshalb finde ich, dass beides möglich sein sollte.' }
  ],
  tipps: [
    '첫 문장에서 앞 사람의 글에 반응하면 진짜 토론처럼 읽혀요. Ich bin (nicht) der gleichen Meinung wie Oliver.',
    'einerseits와 andererseits가 첫 자리에 오면 동사가 바로 뒤에 와요.',
    '「한국에서는 …」 같은 비교는 시험에서 내용을 늘리기 좋은 방법이에요.',
    '마지막 문장은 Deshalb finde ich, dass …로 의견을 한 번 더 정리해요.'
  ],
  fehler: [
    { f: 'Einerseits die Karte ist praktisch.', r: 'Einerseits ist die Karte praktisch.', e: 'Einerseits가 첫 자리에 오면 동사가 바로 와요.' },
    { f: 'Ich stimme Olivers Meinung nicht.', r: 'Ich stimme Olivers Meinung nicht zu.', e: 'zustimmen은 분리동사라 zu가 맨 끝에 와요.' },
    { f: 'Man bezahlt mit die Karte.', r: 'Man bezahlt mit der Karte.', e: 'mit 뒤에는 3격이 와요. die Karte → der Karte예요.' },
    { f: 'Viele alte Leute haben Probleme, weil sie benutzen kein Handy.', r: 'Viele alte Leute haben Probleme, weil sie kein Handy benutzen.', e: 'weil 문장에서는 동사가 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '다른 의견에 반응하기', items: [['Ich kann Oliver nur zum Teil zustimmen.', '올리버의 말에 일부만 동의해요.'], ['Ich bin ganz anderer Meinung.', '저는 생각이 전혀 달라요.'], ['Oliver hat recht, wenn er sagt, dass …', '올리버가 …라고 한 것은 맞아요.']] },
    { g: '장점 말하기', items: [['Einerseits ist die Karte sehr praktisch.', '한편으로 카드는 아주 편리해요.'], ['Ein großer Vorteil ist, dass man kein Kleingeld braucht.', '큰 장점은 잔돈이 필요 없다는 거예요.']] },
    { g: '단점 말하기', items: [['Andererseits gibt man schneller zu viel Geld aus.', '다른 한편으로 돈을 더 쉽게 많이 쓰게 돼요.'], ['Das ist ein Problem für ältere Menschen.', '나이 드신 분들에게는 문제가 돼요.'], ['Ohne Internet funktioniert das nicht.', '인터넷이 없으면 안 돼요.']] },
    { g: '경험 말하기', items: [['In meinem Heimatland bezahlt man fast alles mit der Karte.', '우리나라에서는 거의 모든 것을 카드로 계산해요.'], ['Ich habe selbst erlebt, dass …', '저도 …를 직접 겪었어요.']] },
    { g: '결론', items: [['Deshalb finde ich, dass beides möglich sein sollte.', '그래서 저는 둘 다 가능해야 한다고 생각해요.'], ['Jeder sollte selbst entscheiden können.', '누구나 스스로 결정할 수 있어야 해요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Einerseits die Karte ist sehr praktisch.', a: ['Einerseits ist die Karte sehr praktisch.'], e: 'Einerseits가 첫 자리라 동사 ist가 두 번째예요.' },
    { t: 'fill', q: 'Einerseits spart man Zeit, ___ gibt man schneller Geld aus.', a: ['andererseits'], e: 'einerseits … andererseits는 짝을 이루는 표현이에요.' },
    { t: 'mc', q: 'In Deutschland bezahlen viele noch ___ Bargeld.', o: ['bei', 'von', 'mit'], a: 2, e: '지불 수단은 mit + 3격으로 말해요. Bargeld는 관사 없이 써요.' },
    { t: 'fix', q: 'Ich finde Bargeld gut, weil man hat eine bessere Kontrolle.', a: ['Ich finde Bargeld gut, weil man eine bessere Kontrolle hat.'], e: 'weil 문장에서 동사 hat은 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich stimme dir nicht ___. (zustimmen)', a: ['zu'], e: 'zustimmen은 분리동사이고 사람을 3격으로 받아요.' },
    { t: 'mc', q: '앞 사람의 의견에 일부만 동의하는 말은?', o: ['Ich kann dir nur zum Teil zustimmen.', 'Du hast völlig recht.', 'Das ist mir egal.'], a: 0, e: 'zum Teil = 일부는. 장단점을 모두 다루는 글의 첫 문장으로 좋아요.' }
  ],
  aufgabe: {
    lead: 'Sie haben im Fernsehen eine Sendung zum Thema „Brauchen wir noch Bargeld?“ gesehen. Im Online-Gästebuch der Sendung finden Sie diese Meinung. Schreiben Sie nun Ihre Meinung.',
    brief: 'Oliver: Bargeld ist altmodisch und unpraktisch. In jedem Geschäft, in jedem Café und auf jedem Markt sollte man nur noch mit Karte oder Handy bezahlen. Dann müsste niemand mehr zum Geldautomaten gehen.',
    punkte: ['Wie finden Sie Olivers Meinung?', 'Welche Vor- und Nachteile hat die Kartenzahlung?', 'Welche Erfahrungen haben Sie gemacht?'],
    close: 'Schreiben Sie etwa 80–110 Wörter.',
    ko: {
      lead: '텔레비전에서 「현금이 아직 필요할까요?」라는 주제의 방송을 봤어요. 방송 온라인 게시판에 이런 의견이 있어요. 여러분의 의견을 쓰세요.',
      brief: '올리버: 현금은 구식이고 불편해요. 모든 가게와 카페, 시장에서 카드나 휴대폰으로만 계산해야 해요. 그러면 아무도 현금 인출기에 갈 필요가 없을 거예요.',
      punkte: ['올리버의 의견을 어떻게 생각하나요?', '카드 결제의 장점과 단점은 무엇인가요?', '어떤 경험이 있나요?'],
      close: '80–110단어 정도로 쓰세요.'
    }
  },
  check: ['올리버의 의견에 반응했어요.', '카드의 장점을 썼어요.', '카드의 단점을 썼어요.', 'einerseits, andererseits 뒤에 동사를 바로 썼어요.', '내 경험이나 우리나라 이야기를 썼어요.', '결론에서 의견을 정리했어요.', '80단어 이상 썼어요.'],
  muster: {
    de: [
      'Ich kann Oliver nur zum Teil zustimmen. Einerseits ist die Karte wirklich sehr praktisch, weil man kein Kleingeld braucht und schneller fertig ist. In meinem Heimatland Korea bezahlt man fast alles mit der Karte oder mit dem Handy.',
      'Andererseits gibt es auch Nachteile. Ich habe selbst erlebt, dass ich mit der Karte viel mehr Geld ausgebe als geplant. Mit Bargeld habe ich eine bessere Kontrolle. Außerdem ist es für manche ältere Menschen schwierig, mit dem Handy zu bezahlen. Und was macht man, wenn das Internet nicht funktioniert?',
      'Deshalb finde ich, dass in jedem Geschäft beides möglich sein sollte. Jeder sollte selbst entscheiden können.'
    ],
    ko: [
      '저는 올리버의 말에 일부만 동의해요. 한편으로 카드는 정말 아주 편리해요. 잔돈이 필요 없고 계산이 더 빨리 끝나니까요. 우리나라 한국에서는 거의 모든 것을 카드나 휴대폰으로 계산해요.',
      '다른 한편으로 단점도 있어요. 저도 카드를 쓰면 계획보다 돈을 훨씬 많이 쓰는 일을 직접 겪었어요. 현금을 쓰면 관리가 더 잘돼요. 게다가 휴대폰으로 계산하는 것이 어려운 어르신들도 있어요. 그리고 인터넷이 안 되면 어떻게 하지요?',
      '그래서 저는 모든 가게에서 두 가지 다 가능해야 한다고 생각해요. 누구나 스스로 결정할 수 있어야 해요.'
    ],
    notes: [
      { de: 'Ich kann Oliver nur zum Teil zustimmen.', ko: '앞 사람의 글에 바로 반응했어요. zustimmen은 3격(Oliver)을 받아요.' },
      { de: 'Einerseits ist … Andererseits gibt es …', ko: '두 문단의 첫머리에 짝을 이루는 말을 놓아 구성이 한눈에 보여요.' },
      { de: '… viel mehr Geld ausgebe als geplant', ko: '비교급 mehr … als예요. als geplant는 「계획한 것보다」라는 짧은 표현이에요.' },
      { de: 'Und was macht man, wenn …?', ko: '질문을 던져서 읽는 사람을 토론에 끌어들였어요.' }
    ]
  }
},
{
  id: 'b1-17', level: 'B1', no: 17,
  title: 'Lange nichts gehört!', titleKo: '오래 연락 못 한 친구에게 이메일 쓰기',
  type: 'Persönliche E-Mail', typeKo: '개인 이메일',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 1과 같은 유형',
  time: 20, words: [80, 110],
  intro: '오랫동안 연락하지 못한 친구에게 다시 소식을 전하는 이메일을 써요. 연락이 뜸했던 이유를 설명하고, 그동안 있었던 변화를 이야기하고, 다시 만나자고 제안하는 연습을 해요.',
  goals: ['오래 연락하지 못한 이유를 자연스럽게 말해요', '그동안의 변화를 현재완료와 과거로 이야기해요', '만남을 구체적으로 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Liebe Hannah,' },
    { de: 'Einstieg', ko: '시작', ex: 'wir haben schon so lange nichts mehr voneinander gehört!' },
    { de: 'Grund', ko: '연락 못 한 이유', ex: 'Leider hatte ich in den letzten Monaten sehr viel zu tun.' },
    { de: 'Neuigkeiten', ko: '그동안의 변화', ex: 'Im Sommer habe ich meine Ausbildung abgeschlossen.' },
    { de: 'Vorschlag', ko: '만남 제안', ex: 'Hättest du Lust, mich im Mai zu besuchen?' },
    { de: 'Fragen und Gruß', ko: '질문과 끝인사', ex: 'Wie geht es dir? Was gibt es Neues? / Liebe Grüße / Areum' }
  ],
  tipps: [
    '「서로」를 뜻하는 voneinander, miteinander를 쓰면 다시 연락하는 글에 잘 어울려요.',
    '소식을 여러 개 늘어놓기보다 두 가지를 골라 한두 문장씩 자세히 써요.',
    '제안은 Hättest du Lust, … zu …?로 하면 친근하면서도 부담스럽지 않아요.',
    '내 이야기만 하지 말고 상대에게 질문을 꼭 넣어요.'
  ],
  fehler: [
    { f: 'Ich habe nichts von dich gehört.', r: 'Ich habe nichts von dir gehört.', e: 'von 뒤에는 3격이 와요. dich → dir예요.' },
    { f: 'Hättest du Lust, mich im Mai besuchen?', r: 'Hättest du Lust, mich im Mai zu besuchen?', e: 'Lust haben 뒤에는 zu + 원형이 와요.' },
    { f: 'Seit ich bin umgezogen, habe ich wenig Zeit.', r: 'Seit ich umgezogen bin, habe ich wenig Zeit.', e: 'seit가 문장을 이끌면 동사가 맨 끝에 와요.' },
    { f: 'Ich freue mich über unser Treffen im Mai.', r: 'Ich freue mich auf unser Treffen im Mai.', e: '앞으로 있을 일은 sich freuen auf예요.' }
  ],
  redemittel: [
    { g: '다시 연락하기', items: [['Wir haben schon so lange nichts mehr voneinander gehört!', '우리 정말 오랫동안 서로 소식이 없었네요!'], ['Ich habe in letzter Zeit oft an dich gedacht.', '요즘 네 생각을 자주 했어요.'], ['Entschuldige, dass ich mich so lange nicht gemeldet habe.', '이렇게 오래 연락 못 해서 미안해요.']] },
    { g: '이유 말하기', items: [['Leider hatte ich sehr viel zu tun.', '아쉽게도 할 일이 아주 많았어요.'], ['Seit ich umgezogen bin, habe ich wenig Zeit.', '이사한 뒤로 시간이 별로 없어요.']] },
    { g: '소식 전하기', items: [['Bei mir hat sich viel verändert.', '나한테 많은 변화가 있었어요.'], ['Im Sommer habe ich meine Ausbildung abgeschlossen.', '여름에 직업 교육을 마쳤어요.'], ['Stell dir vor, ich habe …', '있잖아요, 나 …했어요.']] },
    { g: '만남 제안하기', items: [['Hättest du Lust, mich im Mai zu besuchen?', '5월에 나를 보러 올 마음 있어요?'], ['Du könntest bei mir übernachten.', '우리 집에서 자도 돼요.']] },
    { g: '질문과 마무리', items: [['Was gibt es Neues bei dir?', '새로운 소식 있어요?'], ['Wohnst du noch in Leipzig?', '아직 라이프치히에 살아요?'], ['Ich freue mich auf deine Antwort!', '답장 기다릴게요!']] }
  ],
  uebung: [
    { t: 'mc', q: 'Wir haben lange nichts ___ gehört.', o: ['einander', 'voneinander', 'zueinander'], a: 1, e: 'von jemandem hören → voneinander hören(서로 소식을 듣다)이에요.' },
    { t: 'fill', q: 'Hättest du Lust, mich im Mai ___ besuchen?', a: ['zu'], e: 'Lust haben 뒤에는 zu + 원형을 써요.' },
    { t: 'fix', q: 'Seit ich bin umgezogen, habe ich wenig Zeit.', a: ['Seit ich umgezogen bin, habe ich wenig Zeit.'], e: 'seit가 이끄는 문장에서는 bin이 맨 끝에 와요.' },
    { t: 'fill', q: 'Bei mir hat ___ viel verändert.', a: ['sich'], e: 'sich verändern(변하다)은 재귀동사예요.' },
    { t: 'mc', q: 'Ich freue mich ___ deine Antwort. (아직 안 받음)', o: ['über', 'für', 'auf'], a: 2, e: '앞으로 올 답장이라 auf + 4격이에요.' },
    { t: 'fill', q: 'Ich habe oft ___ dich gedacht.', a: ['an'], e: 'denken an + 4격 = …을 생각하다예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben Ihre Freundin Hannah in einem Sprachkurs kennengelernt. Seit einem Jahr hatten Sie keinen Kontakt mehr. Schreiben Sie Hannah eine E-Mail.',
    punkte: ['Erklären Sie: Warum haben Sie so lange nicht geschrieben?', 'Beschreiben Sie: Was hat sich in Ihrem Leben verändert?', 'Machen Sie einen Vorschlag für ein Treffen.'],
    close: 'Schreiben Sie etwa 80–110 Wörter. Schreiben Sie zu allen drei Punkten.',
    ko: {
      lead: '어학 수업에서 친구 한나를 알게 됐어요. 1년째 연락이 없었어요. 한나에게 이메일을 쓰세요.',
      punkte: ['왜 오랫동안 연락하지 않았는지 설명하세요.', '생활에 어떤 변화가 있었는지 쓰세요.', '만남을 제안하세요.'],
      close: '80–110단어 정도로 쓰세요. 세 가지 내용을 모두 쓰세요.'
    }
  },
  check: ['Liebe Hannah,로 시작했어요.', '오래 연락 못 한 이유를 썼어요.', '변화를 두 가지 정도 자세히 썼어요.', '현재완료의 haben과 sein을 확인했어요.', '언제 어디서 만날지 제안했어요.', '한나에게 질문을 했어요.', '끝인사와 이름을 썼어요.'],
  muster: {
    de: [
      'Liebe Hannah,',
      'wir haben schon so lange nichts mehr voneinander gehört! Entschuldige, dass ich mich nicht gemeldet habe. Leider hatte ich in den letzten Monaten sehr viel zu tun.',
      'Bei mir hat sich viel verändert: Im Sommer habe ich meine Ausbildung abgeschlossen und danach eine Stelle in Köln gefunden. Deshalb bin ich im Oktober umgezogen. Meine neue Wohnung ist zwar klein, aber sehr gemütlich.',
      'Hättest du Lust, mich im Mai zu besuchen? Du könntest bei mir übernachten, und ich zeige dir die Stadt. Und wie geht es dir? Wohnst du noch in Leipzig? Ich freue mich auf deine Antwort!',
      'Liebe Grüße\nAreum'
    ],
    ko: [
      '한나에게,',
      '우리 정말 오랫동안 서로 소식이 없었네요! 연락 못 해서 미안해요. 아쉽게도 지난 몇 달 동안 할 일이 아주 많았어요.',
      '나한테 많은 변화가 있었어요. 여름에 직업 교육을 마치고 그 뒤에 쾰른에서 일자리를 찾았어요. 그래서 10월에 이사했어요. 새집은 작기는 하지만 아주 아늑해요.',
      '5월에 나를 보러 올 마음 있어요? 우리 집에서 자도 되고, 내가 도시를 구경시켜 줄게요. 그런데 어떻게 지내요? 아직 라이프치히에 살아요? 답장 기다릴게요!',
      '안녕,\n아름'
    ],
    notes: [
      { de: '… nichts mehr voneinander gehört', ko: 'voneinander = 서로에게서. 오랜만에 쓰는 이메일의 첫 문장으로 아주 좋아요.' },
      { de: 'dass ich mich nicht gemeldet habe', ko: 'sich melden = 연락하다예요. dass 문장이라 habe가 맨 끝이에요.' },
      { de: 'habe … abgeschlossen … bin … umgezogen', ko: 'abschließen은 haben, 장소가 바뀌는 umziehen은 sein과 써요.' },
      { de: 'Hättest du Lust, mich im Mai zu besuchen?', ko: '접속법 II로 부담 없이 제안했어요. 뒤에 zu + 원형이 와요.' }
    ]
  }
},
{
  id: 'b1-18', level: 'B1', no: 18,
  title: 'Einladung an den früheren Lehrer', titleKo: '예전 선생님을 수료 파티에 초대하기',
  type: 'Formelle Einladung', typeKo: '격식 있는 초대 메일',
  exam: 'Goethe-Zertifikat B1 쓰기 Aufgabe 3과 같은 유형',
  time: 15, words: [40, 60],
  intro: '예전 독일어 선생님을 반 수료 파티에 초대하는 짧은 격식 메일을 써요. 짧은 글 안에 행사 안내, 초대하는 이유, 참석 여부를 묻는 말을 정중하게 담는 연습을 해요.',
  goals: ['친구가 아닌 선생님을 정중하게 초대해요', '날짜, 시간, 장소를 한 문장에 담아요', 'ob으로 올 수 있는지 물어요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrter Herr Maurer,' },
    { de: 'Anlass', ko: '행사 안내', ex: 'am 28. Juni feiern wir das Ende unseres B1-Kurses.' },
    { de: 'Einladung und Grund', ko: '초대와 이유', ex: 'Wir möchten Sie herzlich einladen, weil wir bei Ihnen viel gelernt haben.' },
    { de: 'Bitte um Antwort', ko: '답 부탁', ex: 'Könnten Sie mir bitte bis Freitag sagen, ob Sie kommen können?' },
    { de: 'Gruß und Name', ko: '끝인사와 이름', ex: 'Mit freundlichen Grüßen / Jihun Bae' }
  ],
  tipps: [
    '40단어짜리 글이라 인사말을 길게 쓰지 않아요. 바로 용건으로 들어가요.',
    '「초대하다」는 einladen + 4격이에요. Wir möchten Sie einladen.',
    '「올 수 있는지」처럼 예/아니요로 답할 내용을 물을 때는 ob을 써요. 동사는 맨 끝이에요.',
    '친한 선생님이라도 격식 과제에서는 Sehr geehrter Herr …와 Sie를 써요.'
  ],
  fehler: [
    { f: 'Wir möchten Ihnen einladen.', r: 'Wir möchten Sie einladen.', e: 'einladen은 4격을 받아요. Ihnen → Sie예요.' },
    { f: 'Könnten Sie mir sagen, ob können Sie kommen?', r: 'Könnten Sie mir sagen, ob Sie kommen können?', e: 'ob 문장에서는 화법조동사가 맨 끝에 와요.' },
    { f: 'Wir feiern am 28. Juni um das Ende unseres Kurses.', r: 'Wir feiern am 28. Juni das Ende unseres Kurses.', e: 'feiern은 전치사 없이 4격을 바로 받아요.' },
    { f: 'Die Party beginnt am 18 Uhr.', r: 'Die Feier beginnt um 18 Uhr.', e: '시각은 um이에요. 격식 글에는 Party보다 Feier가 어울려요.' }
  ],
  redemittel: [
    { g: '행사 안내', items: [['Am 28. Juni feiern wir das Ende unseres B1-Kurses.', '6월 28일에 저희 B1 수업 수료를 축하하는 자리를 엽니다.'], ['Die Feier beginnt um 18 Uhr in Raum 12.', '행사는 6시에 12호실에서 시작합니다.']] },
    { g: '초대하기', items: [['Wir möchten Sie herzlich einladen.', '진심으로 초대하고 싶습니다.'], ['Wir würden uns sehr freuen, wenn Sie kommen könnten.', '와 주시면 정말 기쁘겠습니다.']] },
    { g: '이유 말하기', items: [['Wir haben bei Ihnen sehr viel gelernt.', '선생님께 정말 많이 배웠습니다.'], ['Ihr Unterricht hat uns viel Spaß gemacht.', '선생님 수업은 저희에게 아주 즐거웠습니다.']] },
    { g: '답 부탁하기', items: [['Könnten Sie mir bitte bis Freitag sagen, ob Sie kommen können?', '오실 수 있는지 금요일까지 알려 주시겠습니까?'], ['Ich freue mich auf Ihre Antwort.', '답장 기다리겠습니다.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Wir möchten ___ herzlich einladen.', o: ['Ihnen', 'Ihr', 'Sie'], a: 2, e: 'einladen + 4격이라 Sie예요.' },
    { t: 'fix', q: 'Könnten Sie mir sagen, ob können Sie kommen?', a: ['Könnten Sie mir sagen, ob Sie kommen können?'], e: 'ob 문장에서는 활용한 동사 können이 맨 끝에 와요.' },
    { t: 'fill', q: 'Die Feier beginnt ___ 18 Uhr in Raum 12.', a: ['um'], e: '시각 앞에는 um이에요.' },
    { t: 'fill', q: 'Wir haben ___ Ihnen sehr viel gelernt.', a: ['bei', 'von'], e: '선생님께 배웠다는 말은 bei 또는 von + 3격이에요.' },
    { t: 'mc', q: 'Wir feiern das Ende ___ Kurses.', o: ['unser', 'unseres', 'unserem'], a: 1, e: '「수업의 끝」이라 2격이에요. der Kurs → unseres Kurses예요.' },
    { t: 'fill', q: 'Wir würden ___ sehr freuen, wenn Sie kommen könnten.', a: ['uns'], e: 'sich freuen은 wir와 함께 쓰면 uns예요.' }
  ],
  aufgabe: {
    lead: 'Ihr Deutschkurs ist bald zu Ende und Sie organisieren eine Feier. Sie möchten auch Ihren früheren Lehrer, Herrn Maurer, einladen. Schreiben Sie an Herrn Maurer.',
    punkte: ['Laden Sie ihn höflich ein und nennen Sie Zeit und Ort.', 'Sagen Sie, warum Sie ihn einladen.', 'Bitten Sie um eine Antwort.'],
    close: 'Schreiben Sie etwa 40–60 Wörter. Vergessen Sie die Anrede und den Gruß am Schluss nicht.',
    ko: {
      lead: '독일어 수업이 곧 끝나서 파티를 준비하고 있어요. 예전 선생님인 마우러 씨도 초대하고 싶어요. 마우러 씨에게 메일을 쓰세요.',
      punkte: ['정중하게 초대하고 시간과 장소를 알리세요.', '왜 초대하는지 말하세요.', '답장을 부탁하세요.'],
      close: '40–60단어 정도로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['Sehr geehrter Herr Maurer,로 시작했어요.', '날짜, 시간, 장소를 모두 썼어요.', 'einladen 뒤에 4격 Sie를 썼어요.', '초대하는 이유를 썼어요.', 'ob 문장에서 동사가 맨 끝에 있어요.', '답을 언제까지 달라고 썼어요.', 'Mit freundlichen Grüßen으로 끝냈어요.'],
  muster: {
    de: [
      'Sehr geehrter Herr Maurer,',
      'am 28. Juni feiern wir das Ende unseres B1-Kurses. Die Feier beginnt um 18 Uhr in Raum 12. Wir möchten Sie herzlich einladen, weil wir bei Ihnen sehr viel gelernt haben. Könnten Sie mir bitte bis Freitag sagen, ob Sie kommen können? Wir würden uns sehr freuen!',
      'Mit freundlichen Grüßen\nJihun Bae'
    ],
    ko: [
      '마우러 선생님께,',
      '6월 28일에 저희 B1 수업 수료를 축하하는 자리를 엽니다. 행사는 6시에 12호실에서 시작합니다. 선생님께 정말 많이 배웠기에 진심으로 초대하고 싶습니다. 오실 수 있는지 금요일까지 알려 주시겠습니까? 와 주시면 정말 기쁘겠습니다!',
      '안녕히 계십시오.\n배지훈 드림'
    ],
    notes: [
      { de: 'das Ende unseres B1-Kurses', ko: '2격이에요. 남성 명사 Kurs에 -es가 붙어요.' },
      { de: '…, weil wir bei Ihnen sehr viel gelernt haben.', ko: '초대하는 이유를 넣으면 정해진 문구보다 훨씬 진심이 느껴져요.' },
      { de: 'Könnten Sie mir bitte bis Freitag sagen, ob …?', ko: '접속법 II와 ob으로 정중하게 참석 여부를 물었어요.' },
      { de: 'Wir würden uns sehr freuen!', ko: '뒤에 올 말(wenn Sie kommen könnten)을 줄인 표현이에요.' }
    ]
  }
},
{
  id: 'b1-19', level: 'B1', no: 19,
  title: 'Mein Fahrrad wurde gestohlen', titleKo: '보험사에 자전거 도난 신고하기',
  type: 'Schadensmeldung', typeKo: '보험 피해 신고 메일',
  exam: 'telc Deutsch B1 · DTZ 쓰기의 격식 편지 유형 · 독일 생활에서 실제로 쓰는 메일',
  time: 30, words: [80, 110],
  intro: '자전거를 도난당해 보험사에 알리는 메일을 써요. 언제 어디서 무슨 일이 있었는지 시간 순서대로 정확하게 쓰고, 자전거의 특징과 가격을 알리고, 다음에 무엇을 해야 하는지 묻는 연습을 해요.',
  goals: ['wurde gestohlen으로 피해 사실을 알려요', '언제, 어디서, 어떻게를 빠짐없이 써요', '필요한 서류와 다음 절차를 정중하게 물어요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Betreff: Diebstahl meines Fahrrads / Sehr geehrte Damen und Herren,' },
    { de: 'Anlass', ko: '연락한 이유', ex: 'hiermit möchte ich Ihnen einen Diebstahl melden.' },
    { de: 'Was ist passiert?', ko: '무슨 일이 있었나', ex: 'Am 4. Mai habe ich mein Fahrrad um 9 Uhr vor dem Bahnhof abgestellt.' },
    { de: 'Beschreibung', ko: '물건 설명', ex: 'Es ist ein blaues Damenrad und hat 650 Euro gekostet.' },
    { de: 'Polizei und Unterlagen', ko: '경찰 신고와 서류', ex: 'Ich habe den Diebstahl sofort bei der Polizei angezeigt.' },
    { de: 'Frage und Schluss', ko: '질문과 마무리', ex: 'Welche Unterlagen brauchen Sie noch?' }
  ],
  tipps: [
    '누가 훔쳤는지 모르니까 수동태를 써요. Mein Fahrrad wurde gestohlen.',
    '시간 순서대로 써요. 세워 둔 시각, 돌아온 시각, 신고한 시각이 있으면 분명해요.',
    '보험 번호(Versicherungsnummer)와 첨부 서류(im Anhang)를 꼭 언급해요.',
    '감정은 줄이고 사실을 써요. 「너무 화가 나요」보다 「자물쇠로 잠가 두었습니다」가 중요한 정보예요.'
  ],
  fehler: [
    { f: 'Mein Fahrrad hat gestohlen.', r: 'Mein Fahrrad wurde gestohlen.', e: '자전거가 훔친 것이 아니라 도난당한 것이라 수동태 wurde + 과거분사예요.' },
    { f: 'Als ich bin zurückgekommen, war es weg.', r: 'Als ich zurückgekommen bin, war es weg.', e: 'als 문장에서는 bin이 맨 끝에 와요.' },
    { f: 'Ich habe das Fahrrad vor den Bahnhof abgestellt.', r: 'Ich habe das Fahrrad vor dem Bahnhof abgestellt.', e: 'abstellen은 보통 장소를 3격으로 말해요. vor dem Bahnhof예요.' },
    { f: 'Ich habe bei die Polizei angezeigt den Diebstahl.', r: 'Ich habe den Diebstahl bei der Polizei angezeigt.', e: 'bei 뒤에는 3격이 오고, 과거분사는 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '신고하기', items: [['Hiermit möchte ich Ihnen einen Diebstahl melden.', '도난 사실을 신고하고자 합니다.'], ['Meine Versicherungsnummer lautet 77-3051.', '제 보험 번호는 77-3051입니다.'], ['Mein Fahrrad wurde gestohlen.', '자전거를 도난당했습니다.']] },
    { g: '상황 설명하기', items: [['Ich habe es um 9 Uhr vor dem Bahnhof abgestellt.', '9시에 역 앞에 세워 두었습니다.'], ['Es war mit einem Schloss gesichert.', '자물쇠로 잠가 두었습니다.'], ['Als ich zurückgekommen bin, war es weg.', '돌아왔을 때는 없어졌습니다.']] },
    { g: '물건 설명하기', items: [['Es ist ein blaues Damenrad.', '파란색 여성용 자전거입니다.'], ['Ich habe es vor einem Jahr für 650 Euro gekauft.', '1년 전에 650유로를 주고 샀습니다.']] },
    { g: '신고와 서류', items: [['Ich habe den Diebstahl bei der Polizei angezeigt.', '경찰에 도난 신고를 했습니다.'], ['Im Anhang finden Sie die Rechnung.', '영수증을 첨부합니다.']] },
    { g: '질문과 마무리', items: [['Welche Unterlagen brauchen Sie noch?', '어떤 서류가 더 필요하십니까?'], ['Bitte teilen Sie mir mit, wie es weitergeht.', '앞으로의 절차를 알려 주시기 바랍니다.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Mein Fahrrad ___ gestohlen.', o: ['hat', 'wurde', 'war gewesen'], a: 1, e: '누가 했는지 모르는 일은 수동태 wurde + 과거분사로 말해요.' },
    { t: 'fix', q: 'Als ich bin zurückgekommen, war das Fahrrad weg.', a: ['Als ich zurückgekommen bin, war das Fahrrad weg.'], e: 'als 문장에서는 활용한 동사가 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich habe den Diebstahl ___ der Polizei angezeigt.', a: ['bei'], e: '「경찰에 신고하다」는 bei der Polizei anzeigen이에요.' },
    { t: 'fill', q: 'Im ___ finden Sie die Rechnung. (첨부)', a: ['Anhang'], e: 'im Anhang = 첨부 파일에. 서류를 함께 보낼 때 써요.' },
    { t: 'mc', q: '보험사가 가장 필요로 하는 문장은?', o: ['Ich bin sehr traurig und wütend.', 'Fahrräder sind heute teuer.', 'Das Fahrrad war mit einem Schloss gesichert.'], a: 2, e: '잠가 두었는지는 보험 처리에 중요한 사실이에요.' },
    { t: 'fill', q: 'Ich habe es ___ einem Jahr gekauft. (1년 전에)', a: ['vor'], e: '「…전에」는 vor + 3격이에요. seit einem Jahr는 「1년 전부터 계속」이에요.' }
  ],
  aufgabe: {
    lead: 'Ihr Fahrrad wurde gestohlen. Sie haben eine Fahrradversicherung bei der Firma „SicherRad“. Schreiben Sie eine E-Mail an die Versicherung.',
    punkte: ['Warum schreiben Sie?', 'Wann, wo und wie ist es passiert?', 'Beschreiben Sie das Fahrrad.', 'Fragen Sie, was Sie jetzt tun müssen.'],
    close: 'Schreiben Sie etwa 80–110 Wörter. Vergessen Sie Betreff, Anrede und Gruß nicht.',
    ko: {
      lead: '자전거를 도난당했어요. 「지허라트」라는 회사에 자전거 보험을 들어 놓았어요. 보험사에 메일을 쓰세요.',
      punkte: ['왜 메일을 쓰나요?', '언제, 어디서, 어떻게 일어났나요?', '자전거를 설명하세요.', '이제 무엇을 해야 하는지 물으세요.'],
      close: '80–110단어 정도로 쓰세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목에 무슨 일인지 썼어요.', '첫 문장에서 도난을 신고한다고 밝혔어요.', '날짜, 시각, 장소를 썼어요.', 'wurde gestohlen을 바르게 썼어요.', '자전거의 특징과 가격을 썼어요.', '경찰 신고와 첨부 서류를 언급했어요.', '다음 절차를 묻고 격식 있게 끝냈어요.'],
  muster: {
    de: [
      'Betreff: Diebstahl meines Fahrrads, Versicherungsnummer 77-3051',
      'Sehr geehrte Damen und Herren,',
      'hiermit möchte ich Ihnen melden, dass mein Fahrrad gestohlen wurde.',
      'Am 4. Mai habe ich es um 9 Uhr vor dem Hauptbahnhof abgestellt. Es war mit einem Schloss gesichert. Als ich um 18 Uhr zurückgekommen bin, war es weg. Ich habe den Diebstahl sofort bei der Polizei angezeigt.',
      'Es ist ein blaues Damenrad mit einem schwarzen Korb. Ich habe es vor einem Jahr für 650 Euro gekauft. Im Anhang finden Sie die Rechnung und die Anzeige.',
      'Welche Unterlagen brauchen Sie noch? Bitte teilen Sie mir mit, wie es weitergeht.',
      'Mit freundlichen Grüßen\nBora Shin'
    ],
    ko: [
      '제목: 자전거 도난, 보험 번호 77-3051',
      '담당자님께,',
      '제 자전거가 도난당한 사실을 신고하고자 합니다.',
      '5월 4일 9시에 중앙역 앞에 자전거를 세워 두었습니다. 자물쇠로 잠가 두었습니다. 저녁 6시에 돌아왔을 때는 없어졌습니다. 곧바로 경찰에 도난 신고를 했습니다.',
      '검은색 바구니가 달린 파란색 여성용 자전거입니다. 1년 전에 650유로를 주고 샀습니다. 영수증과 신고서를 첨부합니다.',
      '어떤 서류가 더 필요하십니까? 앞으로의 절차를 알려 주시기 바랍니다.',
      '안녕히 계십시오.\n신보라 드림'
    ],
    notes: [
      { de: '…, dass mein Fahrrad gestohlen wurde.', ko: 'dass 문장 속 수동태라 과거분사 뒤에 wurde가 맨 끝에 와요.' },
      { de: 'Als ich um 18 Uhr zurückgekommen bin, war es weg.', ko: '과거에 한 번 있었던 일이라 als를 써요. 주문장은 동사 war로 시작해요.' },
      { de: 'Es war mit einem Schloss gesichert.', ko: '보험사가 꼭 확인하는 사실을 짧게 밝혔어요.' },
      { de: 'Im Anhang finden Sie die Rechnung und die Anzeige.', ko: '증명 서류를 함께 보내면 처리가 빨라져요. Anzeige는 여기서 「신고서」예요.' }
    ]
  }
},
{
  id: 'b1-20', level: 'B1', no: 20,
  title: 'Ein Tag, an dem alles schiefging', titleKo: '모든 일이 꼬인 하루 이야기 쓰기',
  type: 'Erlebniserzählung', typeKo: '경험 이야기',
  exam: '블로그·수업에서 쓰는 이야기 글 · telc·Goethe B1 쓰기와 같은 분량',
  time: 25, words: [80, 110],
  intro: '운이 없었던 하루를 재미있게 이야기하는 블로그 글을 써요. 과거형(Präteritum)으로 사건을 차례대로 쓰고, als, während, plötzlich로 긴장감을 만들고, 마지막에 배운 점이나 반전을 넣는 연습을 해요.',
  goals: ['과거형으로 사건을 차례대로 이야기해요', 'als, nachdem, plötzlich로 흐름을 만들어요', '반전이나 느낀 점으로 이야기를 마무리해요'],
  aufbau: [
    { de: 'Einleitung', ko: '도입', ex: 'Letzten Montag hatte ich einen wichtigen Termin.' },
    { de: 'Erstes Problem', ko: '첫 번째 문제', ex: 'Aber mein Wecker klingelte nicht.' },
    { de: 'Es wird schlimmer', ko: '점점 꼬임', ex: 'Als ich am Bahnhof ankam, fuhr der Zug gerade ab.' },
    { de: 'Höhepunkt', ko: '절정', ex: 'Im Zug merkte ich plötzlich, dass ich zwei verschiedene Schuhe trug.' },
    { de: 'Ende', ko: '반전과 느낀 점', ex: 'Zum Glück lachte die Chefin, und ich bekam die Stelle trotzdem.' }
  ],
  tipps: [
    '글로 쓰는 이야기에는 과거형이 잘 어울려요. kam, fuhr, merkte처럼 자주 쓰는 동사부터 외워요.',
    '과거에 한 번 있었던 일은 wenn이 아니라 als를 써요.',
    'zuerst, dann, plötzlich, zum Glück 같은 말로 읽는 사람을 다음 문장으로 이끌어요.',
    '문제를 너무 많이 쓰지 말고 두세 가지를 골라 장면이 보이게 써요.'
  ],
  fehler: [
    { f: 'Wenn ich am Bahnhof ankam, war der Zug weg.', r: 'Als ich am Bahnhof ankam, war der Zug weg.', e: '과거에 한 번 있었던 일은 als예요.' },
    { f: 'Als ich ankam, der Zug fuhr ab.', r: 'Als ich ankam, fuhr der Zug ab.', e: '앞에 als 문장이 오면 주문장은 동사로 시작해요.' },
    { f: 'Ich laufte schnell zum Bahnhof.', r: 'Ich lief schnell zum Bahnhof.', e: 'laufen의 과거형은 lief예요.' },
    { f: 'Plötzlich ich merkte, dass mein Handy weg war.', r: 'Plötzlich merkte ich, dass mein Handy weg war.', e: 'Plötzlich가 첫 자리라 동사 merkte가 두 번째예요.' }
  ],
  redemittel: [
    { g: '이야기 시작하기', items: [['Letzten Montag hatte ich einen wichtigen Termin.', '지난 월요일에 중요한 약속이 있었어요.'], ['Der Tag fing schon schlecht an.', '하루가 시작부터 안 좋았어요.']] },
    { g: '사건 이어 가기', items: [['Als ich am Bahnhof ankam, fuhr der Zug gerade ab.', '역에 도착했을 때 기차가 막 떠나고 있었어요.'], ['Nachdem ich eine Stunde gewartet hatte, kam endlich der nächste Zug.', '한 시간을 기다린 뒤에야 드디어 다음 기차가 왔어요.'], ['Dann begann es auch noch zu regnen.', '거기다 비까지 오기 시작했어요.']] },
    { g: '긴장감 만들기', items: [['Plötzlich merkte ich, dass …', '갑자기 …라는 것을 알아차렸어요.'], ['Das durfte doch nicht wahr sein!', '이럴 수가 있나 싶었어요!']] },
    { g: '반전', items: [['Zum Glück …', '다행히 …'], ['Trotzdem bekam ich die Stelle.', '그런데도 그 자리를 얻었어요.']] },
    { g: '느낀 점', items: [['Heute kann ich darüber lachen.', '지금은 그 일을 웃으며 말할 수 있어요.'], ['Seitdem stelle ich immer zwei Wecker.', '그 뒤로는 늘 알람을 두 개 맞춰요.']] }
  ],
  uebung: [
    { t: 'mc', q: '___ ich am Bahnhof ankam, war der Zug schon weg.', o: ['Als', 'Wenn', 'Wann'], a: 0, e: '과거에 한 번 있었던 일은 als로 이어요.' },
    { t: 'fill', q: 'Ich ___ schnell zum Bahnhof. (laufen, 과거형)', a: ['lief'], e: 'laufen – lief – gelaufen이에요.' },
    { t: 'fix', q: 'Plötzlich ich merkte, dass mein Handy weg war.', a: ['Plötzlich merkte ich, dass mein Handy weg war.'], e: 'Plötzlich 뒤에 동사가 바로 와야 해요.' },
    { t: 'mc', q: 'Nachdem ich eine Stunde ___, kam der nächste Zug.', o: ['warte', 'gewartet hatte', 'habe gewartet'], a: 1, e: '더 먼저 일어난 일은 과거완료(hatte + 과거분사)로 써요.' },
    { t: 'fill', q: 'Heute kann ich ___ lachen. (그 일에 대해)', a: ['darüber'], e: 'lachen über → 앞의 일을 받아 darüber예요.' },
    { t: 'fix', q: 'Als ich ankam, der Zug fuhr gerade ab.', a: ['Als ich ankam, fuhr der Zug gerade ab.'], e: 'als 문장이 첫 자리를 차지해서 주문장은 동사로 시작해요.' }
  ],
  aufgabe: {
    lead: 'Auf einem Blog gibt es die Aktion „Ein Tag, an dem alles schiefging“. Schreiben Sie eine Geschichte für den Blog.',
    punkte: ['Wann und wo war das? Was hatten Sie vor?', 'Was ist alles passiert?', 'Wie ist der Tag zu Ende gegangen?', 'Was denken Sie heute darüber?'],
    close: 'Schreiben Sie etwa 80–110 Wörter.',
    ko: {
      lead: '어느 블로그에서 「모든 일이 꼬인 하루」라는 주제로 글을 모으고 있어요. 블로그에 올릴 이야기를 쓰세요.',
      punkte: ['언제 어디서 있었던 일인가요? 무엇을 하려고 했나요?', '어떤 일들이 일어났나요?', '그날은 어떻게 끝났나요?', '지금은 그 일을 어떻게 생각하나요?'],
      close: '80–110단어 정도로 쓰세요.'
    }
  },
  check: ['언제, 무엇을 하려던 날인지 썼어요.', '사건을 두세 가지 차례대로 썼어요.', '동사를 과거형으로 썼어요.', '한 번 있었던 일에 als를 썼어요.', 'plötzlich나 zum Glück으로 흐름을 만들었어요.', '반전이나 결말이 있어요.', '지금의 생각으로 끝냈어요.'],
  muster: {
    de: [
      'Letzten Montag hatte ich ein wichtiges Vorstellungsgespräch. Der Tag fing schon schlecht an: Mein Wecker klingelte nicht, und ich wachte viel zu spät auf.',
      'Ich zog mich schnell an und lief zum Bahnhof. Als ich dort ankam, fuhr der Zug gerade ab. Dann begann es auch noch zu regnen. Nachdem ich zwanzig Minuten gewartet hatte, kam endlich der nächste Zug. Plötzlich merkte ich, dass ich zwei verschiedene Schuhe trug!',
      'Nass und nervös kam ich in der Firma an. Zum Glück lachte die Chefin freundlich, als sie meine Schuhe sah. Ich bekam die Stelle trotzdem. Heute kann ich darüber lachen, aber seitdem stelle ich immer zwei Wecker.'
    ],
    ko: [
      '지난 월요일에 중요한 면접이 있었어요. 하루가 시작부터 안 좋았어요. 알람이 울리지 않아서 너무 늦게 일어났어요.',
      '서둘러 옷을 입고 역으로 뛰어갔어요. 역에 도착했을 때 기차가 막 떠나고 있었어요. 거기다 비까지 오기 시작했어요. 20분을 기다린 뒤에야 드디어 다음 기차가 왔어요. 그때 갑자기 양쪽 신발이 서로 다르다는 것을 알아차렸어요!',
      '비에 젖고 긴장한 채로 회사에 도착했어요. 다행히 사장님이 제 신발을 보고 다정하게 웃었어요. 그런데도 저는 그 자리를 얻었어요. 지금은 그 일을 웃으며 말할 수 있지만, 그 뒤로는 늘 알람을 두 개 맞춰요.'
    ],
    notes: [
      { de: 'klingelte … wachte … auf', ko: '이야기 글이라 과거형을 썼어요. aufwachen은 분리동사라 auf가 끝에 와요.' },
      { de: 'Als ich dort ankam, fuhr der Zug gerade ab.', ko: '두 일이 겹치는 순간을 als로 이었어요. gerade가 「막」이라는 느낌을 줘요.' },
      { de: 'Nachdem ich zwanzig Minuten gewartet hatte, …', ko: '기다린 것이 먼저라 과거완료를 썼어요.' },
      { de: 'Nass und nervös kam ich in der Firma an.', ko: '형용사를 첫 자리에 두어 그때의 모습이 눈에 보이게 했어요.' }
    ]
  }
},

/* ═══════════════════════ B2 ═══════════════════════ */
{
  id: 'b2-01', level: 'B2', no: 1,
  title: 'Beschwerde an einen Online-Shop', titleKo: '온라인 쇼핑몰에 항의 편지 쓰기',
  type: 'Formelle Beschwerde', typeKo: '격식 항의 편지',
  exam: 'telc Deutsch B2 쓰기(Schriftlicher Ausdruck) 항의 편지 유형',
  time: 30, words: [140, 180],
  intro: '배송 지연과 고장 난 제품에 대해 고객센터에 항의하는 격식 편지를 써요. 감정이 아니라 사실과 요구를 분명하게 쓰는 것이 핵심이에요.',
  goals: ['날짜, 주문 번호 같은 사실로 문제를 설명해요', 'trotz, laut, jedoch처럼 B2다운 연결어를 써요', '요구 사항과 기한을 정중하지만 분명하게 써요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Anlass', ko: '편지를 쓰는 이유', ex: 'am 3. November habe ich bei Ihnen … bestellt.' },
    { de: 'Problem 1–3', ko: '문제를 차례대로', ex: 'Laut Ihrer Website sollte die Lieferung …' },
    { de: 'Forderung', ko: '요구', ex: 'Ich erwarte daher, dass Sie mir umgehend …' },
    { de: 'Schluss', ko: '마무리와 기한', ex: 'Ich erwarte Ihre Antwort bis zum 25. November.' },
    { de: 'Gruß', ko: '끝인사와 이름', ex: 'Mit freundlichen Grüßen / Daniel Han' }
  ],
  tipps: [
    '첫 단락에 언제, 무엇을, 어디서 샀는지 사실만 써요. 주문 번호를 넣으면 신뢰도가 높아져요.',
    '문제는 시간 순서대로 하나씩 써요. Zunächst, Außerdem, Noch ärgerlicher ist …',
    'Frechheit, unmöglich 같은 감정적인 말 대신 enttäuscht, nicht zufrieden을 써요.',
    '요구는 하나로 끝내지 말고 대안까지 써요. Sollte das nicht möglich sein, bitte ich Sie …'
  ],
  fehler: [
    { f: 'Ich beschwere über die Lieferung.', r: 'Ich beschwere mich über die Lieferung.', e: 'sich beschweren은 재귀동사예요.' },
    { f: 'Trotz mehreren Anrufen habe ich niemanden erreicht.', r: 'Trotz mehrerer Anrufe habe ich niemanden erreicht.', e: '격식 있는 글에서 trotz는 2격과 함께 써요.' },
    { f: 'Ich erwarte, dass Sie schicken mir ein neues Gerät.', r: 'Ich erwarte, dass Sie mir ein neues Gerät schicken.', e: 'dass 문장에서는 변화한 동사가 맨 끝이에요.' },
    { f: 'Das ist eine Frechheit! Ich will sofort mein Geld!', r: 'Ich bin von Ihrem Service sehr enttäuscht und bitte Sie, mir den Kaufpreis zu erstatten.', e: '격식 편지에서는 감정을 드러내기보다 실망과 요구를 차분하게 써요.' }
  ],
  redemittel: [
    { g: '편지를 쓰는 이유', items: [['ich wende mich an Sie, weil …', '… 때문에 연락드립니다.'], ['Am 3. November habe ich bei Ihnen … bestellt (Bestellnummer …).', '11월 3일에 귀사에서 …을 주문했습니다(주문 번호 …).'], ['Leider bin ich mit Ihrem Service überhaupt nicht zufrieden.', '유감스럽게도 귀사의 서비스에 전혀 만족하지 못합니다.']] },
    { g: '문제 설명', items: [['Laut Ihrer Website sollte die Lieferung innerhalb von drei Tagen erfolgen.', '웹사이트에 따르면 3일 안에 배송되어야 했습니다.'], ['Das Paket ist jedoch erst nach einer Woche angekommen.', '그러나 소포는 일주일이 지나서야 도착했습니다.'], ['Schon beim ersten Gebrauch hat sich herausgestellt, dass …', '처음 사용할 때부터 …라는 것이 드러났습니다.'], ['Das Gerät lässt sich nicht einschalten.', '기기가 켜지지 않습니다.'], ['Trotz mehrerer Anrufe habe ich niemanden erreicht.', '여러 번 전화했지만 아무와도 연결되지 않았습니다.']] },
    { g: '감정 표현 (차분하게)', items: [['Das ist für mich besonders ärgerlich, da …', '… 때문에 특히 불쾌합니다.'], ['Ich bin von Ihrem Unternehmen sehr enttäuscht.', '귀사에 매우 실망했습니다.']] },
    { g: '요구하기', items: [['Ich erwarte daher, dass Sie mir umgehend ein neues Gerät schicken.', '따라서 즉시 새 기기를 보내 주시기를 요구합니다.'], ['Sollte das nicht möglich sein, bitte ich Sie, mir den Kaufpreis zu erstatten.', '그것이 불가능하다면 구매 대금을 환불해 주시기 바랍니다.'], ['Bitte teilen Sie mir bis zum 25. November mit, wie Sie das Problem lösen wollen.', '11월 25일까지 문제를 어떻게 해결할지 알려 주십시오.']] },
    { g: '마무리', items: [['Ich hoffe auf eine schnelle Lösung.', '빠른 해결을 바랍니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오']] }
  ],
  uebung: [
    { t: 'fill', q: '___ mehrerer Anrufe habe ich niemanden erreicht.', a: ['Trotz'], e: 'trotz + 2격: 「…에도 불구하고」.' },
    { t: 'fill', q: 'Ich ___ mich an Sie, weil ich ein Problem mit meiner Bestellung habe.', a: ['wende'], e: 'sich an jemanden wenden = 누구에게 연락하다, 문의하다.' },
    { t: 'mc', q: '요구를 정중하면서도 분명하게 쓴 문장은?', o: ['Schicken Sie sofort eine neue Maschine!', 'Ich erwarte, dass Sie mir umgehend ein neues Gerät schicken.', 'Vielleicht könnten Sie eventuell etwas machen.'], a: 1, e: '첫째는 명령이라 무례하고, 셋째는 무엇을 원하는지 알 수 없어요.' },
    { t: 'fix', q: 'Ich bitte Sie, dass Sie den Kaufpreis erstatten mir.', a: ['Ich bitte Sie, mir den Kaufpreis zu erstatten.', 'Ich bitte Sie, dass Sie mir den Kaufpreis erstatten.'], e: 'bitten 뒤에는 zu 부정형이 자연스러워요. dass 문장으로 쓰면 동사 erstatten이 맨 끝에 와요.' },
    { t: 'mc', q: 'Das Gerät ___ sich nicht einschalten.', o: ['kann', 'lässt', 'wird'], a: 1, e: 'sich lassen + 원형 = 「…될 수 있다」. 수동을 대신하는 표현이에요.' },
    { t: 'fill', q: 'Die Lieferung sollte innerhalb ___ drei Tagen erfolgen.', a: ['von'], e: '관사 없는 수와 함께 쓰면 innerhalb von + 3격이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben bei dem Online-Shop „Haushaltsprofi“ eine Kaffeemaschine bestellt. Leider gab es Probleme. Schreiben Sie eine Beschwerde an den Kundenservice.',
    punkte: ['Die Lieferung kam eine Woche zu spät.', 'Die Maschine funktioniert nicht richtig.', 'Ihre Anrufe beim Kundenservice blieben ohne Erfolg.', 'Was erwarten Sie jetzt?'],
    close: 'Schreiben Sie etwa 150 Wörter. Achten Sie auf einen passenden Einstieg, eine sinnvolle Reihenfolge der Punkte und einen passenden Schluss.',
    ko: {
      lead: '온라인 쇼핑몰 „Haushaltsprofi“에서 커피 머신을 주문했어요. 그런데 문제가 생겼어요. 고객센터에 항의 편지를 쓰세요.',
      punkte: ['배송이 일주일 늦었어요.', '머신이 제대로 작동하지 않아요.', '고객센터에 전화했지만 소용없었어요.', '이제 무엇을 요구하나요?'],
      close: '150단어 정도로 쓰세요. 알맞은 도입, 논리적인 순서, 알맞은 마무리에 신경 쓰세요.'
    }
  },
  check: ['Sehr geehrte Damen und Herren,으로 시작했어요.', '주문 날짜와 상품(주문 번호)을 밝혔어요.', '배송 지연을 설명했어요.', '고장 내용을 구체적으로 썼어요.', '연락이 닿지 않은 일을 썼어요.', '요구와 그 대안을 썼어요.', '감정적인 표현 없이 차분하게 썼어요.', '140단어 이상 썼어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'am 3. November habe ich in Ihrem Online-Shop eine Kaffeemaschine des Modells „Crema 300“ bestellt (Bestellnummer 48213). Leider bin ich mit Ihrem Service überhaupt nicht zufrieden.',
      'Laut Ihrer Website sollte die Lieferung innerhalb von drei Tagen erfolgen. Das Paket ist jedoch erst nach einer Woche angekommen. Noch ärgerlicher ist, dass die Maschine nicht richtig funktioniert. Das Gerät lässt sich zwar einschalten, aber das Wasser wird nicht heiß.',
      'Trotz mehrerer Anrufe bei Ihrem Kundenservice habe ich niemanden erreicht. Auch auf meine E-Mail vom 12. November habe ich bis heute keine Antwort bekommen.',
      'Ich erwarte daher, dass Sie mir umgehend ein neues, einwandfreies Gerät schicken und die Kosten für die Rücksendung übernehmen. Sollte das nicht möglich sein, bitte ich Sie, mir den vollen Kaufpreis zu erstatten.',
      'Ich hoffe auf eine schnelle Lösung und erwarte Ihre Antwort bis zum 25. November.',
      'Mit freundlichen Grüßen\nDaniel Han'
    ],
    ko: [
      '담당자님께,',
      '11월 3일 귀사의 온라인 쇼핑몰에서 „Crema 300“ 모델 커피 머신을 주문했습니다(주문 번호 48213). 유감스럽게도 귀사의 서비스에 전혀 만족하지 못합니다.',
      '웹사이트에 따르면 3일 안에 배송되어야 했습니다. 그러나 소포는 일주일이 지나서야 도착했습니다. 더 불쾌한 것은 머신이 제대로 작동하지 않는다는 점입니다. 전원은 켜지지만 물이 뜨거워지지 않습니다.',
      '고객센터에 여러 번 전화했지만 아무와도 연결되지 않았습니다. 11월 12일에 보낸 이메일에도 오늘까지 답장을 받지 못했습니다.',
      '따라서 즉시 결함 없는 새 기기를 보내 주시고 반송 비용을 부담해 주시기를 요구합니다. 그것이 불가능하다면 구매 대금 전액을 환불해 주시기 바랍니다.',
      '빠른 해결을 바라며 11월 25일까지 답변을 기다리겠습니다.',
      '안녕히 계십시오.\n한다니엘 드림'
    ],
    notes: [
      { de: '(Bestellnummer 48213)', ko: '주문 번호 같은 사실을 넣으면 글이 구체적이고 믿음직해져요.' },
      { de: 'Laut Ihrer Website …', ko: 'laut + 3격(또는 2격) = 「…에 따르면」. 약속과 실제를 대비하는 출발점이에요.' },
      { de: 'Noch ärgerlicher ist, dass …', ko: '문제를 하나 더 꺼낼 때 쓰는 연결 표현이에요. 강도가 올라가는 느낌을 줘요.' },
      { de: 'lässt sich zwar einschalten, aber …', ko: 'zwar … aber로 「…하긴 하지만」을 표현했어요.' },
      { de: 'Sollte das nicht möglich sein, …', ko: 'wenn 없이 동사 sollte를 맨 앞에 둔 조건문이에요. 격식 편지에서 자주 써요.' }
    ]
  }
},
{
  id: 'b2-02', level: 'B2', no: 2,
  title: 'Forumsbeitrag: Soziale Medien erst ab 14?', titleKo: '포럼에 의견 글 쓰기',
  type: 'Forumsbeitrag', typeKo: '의견 글',
  exam: 'Goethe-Zertifikat B2 쓰기 Teil 1(포럼 글) 유형',
  time: 30, words: [140, 180],
  intro: '찬반이 갈리는 주제에 내 의견을 밝히고, 근거를 대고, 반대 의견에 답하고, 제안까지 하는 의견 글을 써요. 문단 사이의 연결어가 점수를 크게 좌우해요.',
  goals: ['의견을 첫 문단에서 분명하게 밝혀요', 'zwar … aber, Natürlich kann man einwenden으로 반대 의견을 다뤄요', 'Sinnvoller wäre es, …처럼 접속법 II로 제안해요'],
  aufbau: [
    { de: 'Einleitung', ko: '주제 소개와 내 입장', ex: 'Ob … , wird zurzeit viel diskutiert. Ich halte … nicht für …' },
    { de: 'Argumente', ko: '근거', ex: 'In der Praxis ließe es sich kaum kontrollieren.' },
    { de: 'Gegenargument', ko: '반대 의견과 반박', ex: 'Zwar würde ein Verbot …, aber …' },
    { de: 'Vorschlag', ko: '제안', ex: 'Sinnvoller wäre es deshalb, …' },
    { de: 'Schluss', ko: '마무리', ex: 'Zusammenfassend lässt sich sagen: …' }
  ],
  tipps: [
    '포럼 글에는 Sehr geehrte …나 Mit freundlichen Grüßen을 쓰지 않아요. 바로 주제로 들어가요.',
    '첫 문단에서 찬성인지 반대인지 분명히 밝혀요. 끝까지 같은 입장을 지켜요.',
    '확인할 수 없는 통계나 수치는 만들어 쓰지 않아요. 일상의 예로 근거를 대요.',
    '단락마다 연결어로 시작하면 글의 흐름이 보여요. Außerdem / Natürlich … / Sinnvoller wäre es …'
  ],
  fehler: [
    { f: 'Meiner Meinung nach ein Verbot ist sinnvoll.', r: 'Meiner Meinung nach ist ein Verbot sinnvoll.', e: 'Meiner Meinung nach가 첫 자리를 차지하므로 동사 ist가 바로 뒤에 와요.' },
    { f: 'Ich bin der Meinung, dass ein Verbot ist sinnvoll.', r: 'Ich bin der Meinung, dass ein Verbot sinnvoll ist.', e: 'dass 문장에서는 동사가 맨 끝이에요.' },
    { f: 'Zwar ein Verbot schützt Kinder, aber …', r: 'Zwar schützt ein Verbot Kinder, aber …', e: 'zwar가 첫 자리에 오면 동사가 바로 뒤에 와요.' },
    { f: 'Ich bin dagegen, weil es ist schlecht.', r: 'Ich bin dagegen, weil ein Verbot das eigentliche Problem nicht löst.', e: 'weil 문장은 동사가 맨 끝이에요. 그리고 「나쁘다」 대신 구체적인 이유를 써요.' }
  ],
  redemittel: [
    { g: '주제 소개와 입장', items: [['Ob …, wird zurzeit viel diskutiert.', '…인지 아닌지가 요즘 많이 논의되고 있어요.'], ['Ich halte … (nicht) für sinnvoll.', '저는 …이 의미 있다고(없다고) 봐요.'], ['Meiner Ansicht nach …', '제 생각에는 …'], ['Ich bin der Meinung, dass …', '저는 …라고 생각해요.']] },
    { g: '근거 대기', items: [['Dafür spricht vor allem, dass …', '이를 뒷받침하는 것은 무엇보다 …라는 점이에요.'], ['Ein wichtiger Grund ist …', '중요한 이유는 …이에요.'], ['Hinzu kommt, dass …', '게다가 …'], ['Das zeigt sich zum Beispiel daran, dass …', '이는 예를 들어 …라는 데서 드러나요.']] },
    { g: '반대 의견 다루기', items: [['Natürlich kann man einwenden, dass …', '물론 …라고 반박할 수 있어요.'], ['Zwar …, aber …', '…하기는 하지만 …'], ['Kritiker sagen, … Allerdings …', '비판하는 사람들은 …라고 말해요. 하지만 …']] },
    { g: '제안하기', items: [['Sinnvoller wäre es, … zu …', '…하는 편이 더 의미 있을 거예요.'], ['Ich schlage vor, dass …', '저는 …를 제안해요.'], ['Eltern sollten …', '부모는 …해야 할 거예요.']] },
    { g: '마무리', items: [['Zusammenfassend lässt sich sagen, dass …', '정리하면 …라고 할 수 있어요.'], ['Aus diesen Gründen bin ich gegen …', '이런 이유로 저는 …에 반대해요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Meiner Meinung nach ein Verbot ist sinnvoll.', a: ['Meiner Meinung nach ist ein Verbot sinnvoll.'], e: 'Meiner Meinung nach 뒤에는 동사가 바로 와요.' },
    { t: 'fill', q: 'Zwar ___ ein Verbot die Kinder, aber es löst das Problem nicht. (schützen)', a: ['schützt'], e: 'zwar가 첫 자리라 동사 schützt가 바로 뒤에 와요.' },
    { t: 'mc', q: '반대 의견을 인정하면서 꺼낼 때 알맞은 것은?', o: ['Natürlich kann man einwenden, dass …', 'Es ist klar, dass alle anderen falsch liegen.', 'Also deshalb trotzdem …'], a: 0, e: '상대 의견을 존중하며 꺼내야 반박이 설득력을 얻어요.' },
    { t: 'fill', q: '___ kommt, dass viele Kinder abends zu lange am Handy sind.', a: ['Hinzu'], e: 'Hinzu kommt, dass … = 「게다가 …」. 근거를 하나 더할 때 써요.' },
    { t: 'mc', q: '글을 마무리하는 문장으로 알맞은 것은?', o: ['Zusammenfassend lässt sich sagen, dass …', 'Erstens …', 'Im Gegenteil …'], a: 0, e: 'Erstens는 첫 근거를, Im Gegenteil은 반대 내용을 시작할 때 써요.' },
    { t: 'fill', q: 'Sinnvoller ___ es, Medienkompetenz in der Schule zu unterrichten.', a: ['wäre'], e: '접속법 II wäre로 「…하는 편이 낫겠다」라고 부드럽게 제안해요.' }
  ],
  aufgabe: {
    lead: 'Im Online-Forum einer Zeitung wird diskutiert: „Sollten soziale Medien für Kinder unter 14 Jahren verboten werden?“ Schreiben Sie einen Beitrag.',
    punkte: ['Äußern Sie Ihre Meinung zu einem Verbot.', 'Nennen Sie Gründe für Ihre Meinung.', 'Nennen Sie ein mögliches Gegenargument und reagieren Sie darauf.', 'Machen Sie einen Vorschlag, wie Kinder sicher mit sozialen Medien umgehen können.'],
    close: 'Schreiben Sie etwa 150 Wörter.',
    ko: {
      lead: '한 신문의 온라인 포럼에서 「14세 미만 어린이의 소셜 미디어 사용을 금지해야 할까?」를 두고 토론하고 있어요. 의견 글을 쓰세요.',
      punkte: ['금지에 대한 내 의견을 밝히세요.', '그렇게 생각하는 이유를 쓰세요.', '반대 의견을 하나 들고 그것에 답하세요.', '어린이가 소셜 미디어를 안전하게 쓰는 방법을 제안하세요.'],
      close: '150단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문단에서 내 입장을 분명히 밝혔어요.', '근거를 두 가지 이상 썼어요.', '반대 의견을 들고 반박했어요.', '구체적인 제안을 했어요.', '마무리 문장으로 끝냈어요.', '단락마다 연결어를 썼어요.', '140단어 이상 썼어요.'],
  muster: {
    de: [
      'Ob soziale Medien für Kinder unter 14 Jahren verboten werden sollten, wird zurzeit viel diskutiert. Ich halte ein generelles Verbot nicht für die beste Lösung.',
      'Natürlich verstehe ich die Sorgen vieler Eltern. Kinder sehen im Netz oft Inhalte, die nicht für sie gedacht sind, und verbringen viel zu viel Zeit am Handy. Zwar würde ein Verbot sie davor schützen, aber in der Praxis ließe es sich kaum kontrollieren. Viele Kinder würden einfach ein falsches Alter angeben.',
      'Außerdem gehören soziale Medien heute zum Alltag. Auch Klassenchats und Schulprojekte laufen oft darüber, sodass Kinder ohne Zugang schnell ausgeschlossen wären. Wer erst mit 14 anfängt, hat vorher nie gelernt, kritisch damit umzugehen.',
      'Sinnvoller wäre es deshalb, Medienkompetenz schon in der Grundschule zu unterrichten. Eltern sollten gemeinsam mit ihren Kindern klare Regeln festlegen, zum Beispiel feste Handyzeiten und kinderfreundliche Einstellungen.',
      'Zusammenfassend lässt sich sagen: Kinder brauchen kein Verbot, sondern Begleitung.'
    ],
    ko: [
      '14세 미만 어린이의 소셜 미디어 사용을 금지해야 하는지가 요즘 많이 논의되고 있어요. 저는 전면 금지가 가장 좋은 해결책이라고 보지 않아요.',
      '물론 많은 부모의 걱정은 이해해요. 아이들은 인터넷에서 자기에게 맞지 않는 내용을 자주 보고, 휴대폰 앞에서 너무 많은 시간을 보내요. 금지하면 아이들을 이런 것에서 지킬 수는 있겠지만 실제로는 거의 단속할 수 없을 거예요. 많은 아이가 그냥 나이를 속여 입력할 거예요.',
      '게다가 소셜 미디어는 오늘날 일상의 일부예요. 반 단체 대화방이나 학교 과제도 소셜 미디어로 이루어지는 경우가 많아서, 접근할 수 없는 아이는 금세 소외될 거예요. 열네 살이 되어서야 시작하는 아이는 그 전에 소셜 미디어를 비판적으로 다루는 법을 배워 본 적이 없어요.',
      '그래서 초등학교 때부터 미디어 활용 능력을 가르치는 편이 더 의미 있을 거예요. 부모는 아이와 함께 분명한 규칙을 정해야 해요. 예를 들면 휴대폰을 쓰는 시간을 정하고 어린이에게 맞는 설정을 해 두는 거예요.',
      '정리하면 이래요. 아이들에게 필요한 것은 금지가 아니라 곁에서 이끌어 주는 거예요.'
    ],
    notes: [
      { de: 'Ob …, wird zurzeit viel diskutiert.', ko: '포럼 주제를 ob 문장으로 받아 첫 문장을 만들었어요. 과제 문장을 그대로 베끼지 않았어요.' },
      { de: 'Ich halte … nicht für die beste Lösung.', ko: 'halten für = 「…라고 여기다」. 입장을 첫 문단에서 분명히 했어요.' },
      { de: 'Zwar würde …, aber … ließe es sich kaum kontrollieren.', ko: '반대 의견을 zwar로 인정한 뒤 aber로 반박했어요. 접속법 II로 가정을 표현했어요.' },
      { de: 'Wer erst mit 14 anfängt, hat …', ko: 'wer로 시작하는 관계문이 주어 역할을 해요. 「…하는 사람은」.' },
      { de: 'kein Verbot, sondern Begleitung', ko: 'kein … sondern으로 대비를 만들어 짧고 강하게 마무리했어요.' }
    ]
  }
},
{
  id: 'b2-03', level: 'B2', no: 3,
  title: 'Nachricht an die Vorgesetzte', titleKo: '상사에게 사정 알리고 제안하기',
  type: 'Formelle Nachricht', typeKo: '직장 내 격식 메시지',
  exam: 'Goethe-Zertifikat B2 쓰기 Teil 2와 같은 유형',
  time: 25, words: [100, 140],
  intro: '맡은 발표를 할 수 없게 된 사정을 상사에게 알리는 메시지를 써요. 사정을 설명하고, 상대의 처지를 헤아리고, 해결책을 제안하고, 답을 부탁하는 네 가지를 자연스러운 순서로 배열하는 것이 핵심이에요.',
  goals: ['요구 사항의 순서를 스스로 정해 논리적으로 배열해요', 'Mir ist bewusst, dass …로 상대의 처지를 헤아려요', 'Ich würde vorschlagen, dass …로 해결책을 정중하게 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Frau Kaiser,' },
    { de: 'Situation erklären', ko: '사정 설명', ex: 'leider muss ich Ihnen mitteilen, dass ich die Präsentation am Donnerstag nicht halten kann.' },
    { de: 'Verständnis zeigen', ko: '상대의 처지 헤아리기', ex: 'Mir ist bewusst, dass meine Absage für Sie sehr kurzfristig kommt.' },
    { de: 'Lösung vorschlagen', ko: '해결책 제안', ex: 'Ich würde deshalb vorschlagen, dass Herr Demir die Präsentation übernimmt.' },
    { de: 'Um Rückmeldung bitten', ko: '답 부탁하기', ex: 'Für eine kurze Rückmeldung wäre ich Ihnen sehr dankbar.' },
    { de: 'Gruß', ko: '끝인사', ex: 'Mit freundlichen Grüßen / Soyeon Han' }
  ],
  tipps: [
    '과제의 요구 사항은 일부러 뒤섞여 나와요. 사정 설명 → 상대의 처지 헤아리기 → 해결책 → 답 부탁 순서로 다시 배열하세요.',
    '사정은 구체적으로 써야 설득력이 있어요. 「약속이 있다」에서 그치지 말고 무슨 약속인지, 왜 바꿀 수 없는지를 써요.',
    '해결책은 하나만 쓰지 말고 대안까지 내면 좋아요. Falls Sie es vorziehen, könnten wir auch …',
    '상사에게는 Konjunktiv II로 부드럽게 써요. Ich würde vorschlagen …, Wäre es möglich …?, Ich wäre Ihnen dankbar …'
  ],
  fehler: [
    { f: 'Ich kann nicht an die Präsentation teilnehmen.', r: 'Ich kann nicht an der Präsentation teilnehmen.', e: 'teilnehmen an + 3격이에요.' },
    { f: 'Ich habe einen Termin, der nicht verschieben kann.', r: 'Ich habe einen Termin, der sich nicht verschieben lässt.', e: '약속이 스스로 미루는 것이 아니에요. 「미뤄질 수 없다」는 sich lassen + 원형으로 써요.' },
    { f: 'Ich bitte Sie für Ihr Verständnis.', r: 'Ich bitte Sie um Ihr Verständnis.', e: 'bitten은 um과 함께 써요.' },
    { f: 'Bitte teilen Sie mir mit, ob Sie sind einverstanden.', r: 'Bitte teilen Sie mir mit, ob Sie einverstanden sind.', e: 'ob 문장에서는 동사가 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '사정 알리기', items: [['Leider muss ich Ihnen mitteilen, dass …', '유감스럽지만 …을 알려 드려야 합니다.'], ['An diesem Tag habe ich einen Termin bei der Ausländerbehörde.', '그날 외국인청에 예약이 있습니다.'], ['Auf diesen Termin habe ich drei Monate gewartet.', '이 예약을 석 달 동안 기다렸습니다.'], ['Der Termin lässt sich leider nicht verschieben.', '그 예약은 아쉽게도 미룰 수 없습니다.']] },
    { g: '상대의 처지 헤아리기', items: [['Mir ist bewusst, dass die Präsentation sehr wichtig ist.', '발표가 매우 중요하다는 점을 잘 알고 있습니다.'], ['Ich weiß, dass meine Absage sehr kurzfristig kommt.', '못 하게 됐다는 말씀을 너무 갑작스럽게 드린다는 점을 알고 있습니다.'], ['Das tut mir aufrichtig leid.', '진심으로 죄송합니다.'], ['Ich bitte Sie um Ihr Verständnis.', '너그러이 이해해 주시기를 부탁드립니다.']] },
    { g: '해결책 제안하기', items: [['Ich würde deshalb vorschlagen, dass Herr Demir die Präsentation übernimmt.', '그래서 데미르 씨가 발표를 맡는 방안을 제안드립니다.'], ['Wäre es möglich, den Termin auf Freitag zu verschieben?', '일정을 금요일로 옮기는 것이 가능하겠습니까?'], ['Falls Sie es vorziehen, könnten wir auch …', '원하신다면 …할 수도 있습니다.'], ['Die Folien bereite ich bis Mittwoch vor.', '발표 자료는 수요일까지 준비하겠습니다.']] },
    { g: '답 부탁하기', items: [['Für eine kurze Rückmeldung wäre ich Ihnen sehr dankbar.', '짧게라도 답을 주시면 대단히 감사하겠습니다.'], ['Bitte geben Sie mir Bescheid, ob Sie damit einverstanden sind.', '이 방안에 동의하시는지 알려 주시기 바랍니다.'], ['Könnten Sie mir bis morgen mitteilen, welche Lösung Ihnen lieber ist?', '어느 방안이 더 좋으신지 내일까지 알려 주실 수 있겠습니까?']] },
    { g: '끝맺기', items: [['Vielen Dank für Ihr Verständnis.', '이해해 주셔서 감사합니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오']] }
  ],
  uebung: [
    { t: 'mc', q: 'Ich kann leider nicht ___ Besprechung teilnehmen.', o: ['an die', 'an der', 'in der'], a: 1, e: 'teilnehmen an + 3격이에요. die Besprechung → an der Besprechung.' },
    { t: 'fill', q: 'Ich bitte Sie ___ Ihr Verständnis.', a: ['um'], e: 'jemanden um etwas bitten = 누구에게 무엇을 부탁하다.' },
    { t: 'fix', q: 'Ich habe einen Termin, der nicht verschieben kann.', a: ['Ich habe einen Termin, der sich nicht verschieben lässt.', 'Ich habe einen Termin, den ich nicht verschieben kann.', 'Ich habe einen Termin, der nicht verschoben werden kann.'], e: '약속은 미루는 주체가 아니에요. sich lassen + 원형이나 수동태로 쓰거나, 「내가 미룰 수 없는(den ich …)」으로 써요.' },
    { t: 'fill', q: 'Wäre es möglich, die Präsentation auf Freitag zu ___?', a: ['verschieben', 'verlegen'], e: 'etwas auf + 4격 verschieben = 무엇을 …으로 미루다. verlegen도 같은 뜻으로 써요.' },
    { t: 'mc', q: '상사에게 답을 부탁하는 문장으로 가장 알맞은 것은?', o: ['Antworten Sie mir bitte sofort.', 'Für eine kurze Rückmeldung wäre ich Ihnen sehr dankbar.', 'Sag mir Bescheid, ob das okay ist.'], a: 1, e: '첫 문장은 명령처럼 들리고, 셋째 문장은 du로 쓴 친구 사이의 말이에요.' },
    { t: 'fill', q: 'Mir ist ___, dass meine Absage sehr kurzfristig kommt.', a: ['bewusst', 'klar'], e: 'Mir ist bewusst, dass … = …을 잘 알고 있다. 상대의 처지를 헤아릴 때 써요.' }
  ],
  aufgabe: {
    lead: 'Sie arbeiten seit einem Jahr in einer deutschen Firma. Am Donnerstag sollen Sie vor einem wichtigen Kunden die Ergebnisse Ihres Projekts präsentieren. Genau an diesem Tag haben Sie aber einen Termin bei der Ausländerbehörde, den Sie nicht verschieben können. Schreiben Sie eine Nachricht an Ihre Vorgesetzte, Frau Kaiser.',
    punkte: ['Machen Sie einen Vorschlag, wie das Problem gelöst werden kann.', 'Erklären Sie, warum Sie am Donnerstag nicht präsentieren können.', 'Bitten Sie um eine Rückmeldung.', 'Zeigen Sie Verständnis für die Situation Ihrer Vorgesetzten.'],
    close: 'Überlegen Sie sich eine passende Reihenfolge für die Inhaltspunkte. Vergessen Sie nicht Anrede und Gruß. Schreiben Sie mindestens 100 Wörter.',
    ko: {
      lead: '독일 회사에서 1년째 일하고 있어요. 목요일에 중요한 고객 앞에서 프로젝트 결과를 발표해야 해요. 그런데 바로 그날 외국인청에 예약이 있고, 이 예약은 미룰 수 없어요. 상사인 카이저 씨에게 메시지를 쓰세요.',
      punkte: ['문제를 어떻게 해결할 수 있을지 제안하세요.', '목요일에 왜 발표할 수 없는지 설명하세요.', '답을 달라고 부탁하세요.', '상사의 처지를 이해한다는 것을 보여 주세요.'],
      close: '요구 사항을 알맞은 순서로 배열하세요. 부르는 말과 끝인사를 잊지 마세요. 100단어 이상 쓰세요.'
    }
  },
  check: ['Sehr geehrte Frau Kaiser,로 시작했어요.', '발표를 못 하는 이유를 구체적으로 썼어요.', '상사의 처지를 헤아리는 문장을 썼어요.', '해결책을 하나 이상 제안했어요.', '답을 부탁했어요.', '요구 사항을 논리적인 순서로 배열했어요.', 'Konjunktiv II로 정중하게 표현했어요.', '100단어 이상 썼어요.'],
  muster: {
    de: [
      'Sehr geehrte Frau Kaiser,',
      'leider muss ich Ihnen mitteilen, dass ich die Projektpräsentation am Donnerstag nicht halten kann. An diesem Tag habe ich einen Termin bei der Ausländerbehörde, um meinen Aufenthaltstitel zu verlängern. Auf diesen Termin habe ich drei Monate gewartet, und er lässt sich leider nicht verschieben.',
      'Mir ist bewusst, dass die Präsentation für unseren Kunden sehr wichtig ist und dass meine Absage für Sie sehr kurzfristig kommt. Das tut mir aufrichtig leid.',
      'Ich würde deshalb vorschlagen, dass Herr Demir die Präsentation übernimmt. Er kennt das Projekt genauso gut wie ich. Alle Folien bereite ich bis Mittwoch vor und gehe sie mit ihm gemeinsam durch. Falls Sie es vorziehen, könnten wir den Kunden auch um einen neuen Termin am Freitag bitten.',
      'Für eine kurze Rückmeldung wäre ich Ihnen sehr dankbar.',
      'Mit freundlichen Grüßen\nSoyeon Han'
    ],
    ko: [
      '카이저 님께,',
      '유감스럽지만 목요일 프로젝트 발표를 제가 할 수 없게 되었음을 알려 드립니다. 그날 체류 허가를 연장하러 외국인청에 가는 예약이 있습니다. 이 예약을 석 달 동안 기다렸고, 아쉽게도 미룰 수 없습니다.',
      '이번 발표가 고객사에 매우 중요하다는 점과, 못 하게 됐다는 말씀을 너무 갑작스럽게 드린다는 점을 잘 알고 있습니다. 진심으로 죄송합니다.',
      '그래서 데미르 씨가 발표를 맡는 방안을 제안드립니다. 데미르 씨는 이 프로젝트를 저만큼 잘 알고 있습니다. 발표 자료는 제가 수요일까지 모두 준비해서 데미르 씨와 함께 검토하겠습니다. 원하신다면 고객사에 금요일로 일정을 새로 잡아 달라고 요청할 수도 있습니다.',
      '짧게라도 답을 주시면 대단히 감사하겠습니다.',
      '안녕히 계십시오.\n한소연 드림'
    ],
    notes: [
      { de: 'leider muss ich Ihnen mitteilen, dass …', ko: '좋지 않은 소식을 격식 있게 알릴 때 쓰는 표현이에요.' },
      { de: '…, um meinen Aufenthaltstitel zu verlängern.', ko: 'um … zu로 목적을 밝혀 사정을 구체적으로 만들었어요.' },
      { de: 'er lässt sich leider nicht verschieben', ko: 'sich lassen + 원형 = 「…될 수 있다」. 수동태 대신 쓰는 표현이에요.' },
      { de: 'Mir ist bewusst, dass … und dass …', ko: '상대의 처지를 헤아리는 부분이에요. dass 문장 두 개를 und로 이었어요.' },
      { de: 'Ich würde deshalb vorschlagen, dass …', ko: 'Konjunktiv II로 제안을 부드럽게 했어요.' },
      { de: 'Falls Sie es vorziehen, könnten wir …', ko: '대안을 하나 더 내서 결정을 상사에게 맡겼어요.' }
    ]
  }
},
{
  id: 'b2-04', level: 'B2', no: 4,
  title: 'Bewerbung um eine Stelle', titleKo: '지원 편지(Anschreiben) 쓰기',
  type: 'Bewerbungsschreiben', typeKo: '지원 편지',
  exam: '독일어권에서 일자리·아르바이트·인턴에 지원할 때 쓰는 Anschreiben',
  time: 35, words: [150, 200],
  intro: '구인 광고를 보고 지원 편지(Anschreiben)를 써요. 이력서의 내용을 되풀이하는 글이 아니라, 광고가 요구하는 조건마다 그에 맞는 내 경험을 보여 주는 글이에요.',
  goals: ['광고의 요구 조건과 내 경험을 연결해 써요', 'sich bewerben um, verfügen über 같은 지원 편지의 동사와 전치사를 익혀요', '성격을 나열하지 않고 경험으로 증명해요'],
  aufbau: [
    { de: 'Betreff', ko: '제목 줄', ex: 'Bewerbung als Servicekraft im Frühstücksrestaurant' },
    { de: 'Anrede', ko: '부르는 말 (담당자 이름)', ex: 'Sehr geehrte Frau Sommer,' },
    { de: 'Einleitung', ko: '도입: 어느 자리에 왜 지원하는지', ex: 'mit großem Interesse habe ich Ihre Stellenanzeige gelesen.' },
    { de: 'Qualifikation', ko: '경력과 능력', ex: 'In Seoul habe ich zwei Jahre lang als Kellnerin gearbeitet.' },
    { de: 'Motivation', ko: '이 회사를 고른 이유', ex: 'An Ihrem Haus reizt mich vor allem der Kontakt mit internationalen Gästen.' },
    { de: 'Organisatorisches', ko: '일할 수 있는 시간과 시작일', ex: 'Beginnen könnte ich ab dem 1. April.' },
    { de: 'Schluss und Gruß', ko: '면접 요청과 끝인사', ex: 'Über eine Einladung zu einem Vorstellungsgespräch freue ich mich sehr. / Mit freundlichen Grüßen / Jiwon Seo' }
  ],
  tipps: [
    '광고에 담당자 이름이 있으면 꼭 그 이름으로 불러요. Sehr geehrte Damen und Herren은 이름이 없을 때만 써요.',
    '광고의 요구 조건에 밑줄을 긋고, 조건마다 그에 맞는 내 경험을 하나씩 써요. freundlich → 손님을 대한 경험, Englisch → 내 외국어 실력.',
    '「저는 성실합니다」는 증명할 수 없는 말이에요. 어디서 얼마 동안 무엇을 했는지 사실로 써요.',
    '마지막 문장은 자신 있게 써요. 지원 편지에서는 Ich würde mich freuen보다 Ich freue mich를 권하는 경우가 많아요.'
  ],
  fehler: [
    { f: 'Ich habe viel Erfahrung für den Service.', r: 'Ich habe viel Erfahrung im Service.', e: '어떤 분야의 경험은 Erfahrung in + 3격으로 말해요.' },
    { f: 'Ich verfüge gute Englischkenntnisse.', r: 'Ich verfüge über gute Englischkenntnisse.', e: 'verfügen은 über + 4격과 함께 써요.' },
    { f: 'Ich freue mich für eine Einladung zum Gespräch.', r: 'Ich freue mich über eine Einladung zum Gespräch.', e: 'sich freuen 뒤에는 über나 auf가 와요. für는 쓰지 않아요.' },
    { f: 'Ich habe als eine Kellnerin gearbeitet.', r: 'Ich habe als Kellnerin gearbeitet.', e: 'als + 직업에는 관사를 쓰지 않아요.' }
  ],
  redemittel: [
    { g: '도입', items: [['Mit großem Interesse habe ich Ihre Stellenanzeige gelesen.', '귀사의 구인 광고를 큰 관심을 가지고 읽었습니다.'], ['Hiermit bewerbe ich mich um die Stelle als Servicekraft.', '서비스 직원 자리에 지원합니다.'], ['Da ich gern mit Menschen arbeite, bewerbe ich mich bei Ihnen.', '사람을 대하는 일을 좋아하기에 귀사에 지원합니다.']] },
    { g: '경력과 능력', items: [['Ich habe zwei Jahre lang als Kellnerin gearbeitet.', '2년 동안 웨이트리스로 일했습니다.'], ['Ich habe bereits Erfahrung in der Gastronomie.', '요식업 경험이 이미 있습니다.'], ['Dabei habe ich gelernt, auch unter Zeitdruck freundlich zu bleiben.', '그 과정에서 시간에 쫓길 때도 친절함을 잃지 않는 법을 배웠습니다.'], ['Ich verfüge über gute Englischkenntnisse.', '영어를 잘합니다.'], ['Koreanisch ist meine Muttersprache.', '한국어는 제 모국어입니다.']] },
    { g: '지원 동기', items: [['An Ihrem Haus reizt mich vor allem …', '귀사에서 무엇보다 끌리는 점은 …입니다.'], ['Gern würde ich dazu beitragen, dass …', '…하는 데 기꺼이 보탬이 되고 싶습니다.'], ['Die Arbeit im Team macht mir viel Freude.', '팀으로 일하는 것을 무척 좋아합니다.']] },
    { g: '근무 조건', items: [['Ich kann jeden Vormittag arbeiten.', '오전에는 매일 일할 수 있습니다.'], ['Beginnen könnte ich ab dem 1. April.', '4월 1일부터 시작할 수 있습니다.'], ['Ich bin zeitlich flexibel.', '시간을 유연하게 조정할 수 있습니다.']] },
    { g: '마무리', items: [['Über eine Einladung zu einem Vorstellungsgespräch freue ich mich sehr.', '면접에 불러 주시면 대단히 기쁘겠습니다.'], ['Für Rückfragen stehe ich Ihnen gern zur Verfügung.', '궁금하신 점이 있으면 언제든 답변드리겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오']] }
  ],
  uebung: [
    { t: 'fill', q: 'Ich verfüge ___ gute Englischkenntnisse.', a: ['über'], e: 'über etwas verfügen = 무엇을 갖추고 있다.' },
    { t: 'fix', q: 'Ich habe zwei Jahre als eine Kellnerin gearbeitet.', a: ['Ich habe zwei Jahre als Kellnerin gearbeitet.', 'Ich habe zwei Jahre lang als Kellnerin gearbeitet.'], e: 'als + 직업에는 관사를 쓰지 않아요.' },
    { t: 'mc', q: 'Ich habe bereits Erfahrung ___ Verkauf.', o: ['für den', 'im', 'an dem'], a: 1, e: 'Erfahrung in + 3격이에요. in dem Verkauf → im Verkauf.' },
    { t: 'fill', q: 'Über eine Einladung zu einem ___ freue ich mich sehr. (면접)', a: ['Vorstellungsgespräch', 'Bewerbungsgespräch', 'Gespräch'], e: 'das Vorstellungsgespräch = 면접. Bewerbungsgespräch라고도 해요.' },
    { t: 'mc', q: '지원 편지에 가장 알맞은 문장은?', o: ['Ich bin sehr fleißig, pünktlich und nett.', 'In Seoul habe ich zwei Jahre lang im Service eines Hotels gearbeitet.', 'Ich brauche dringend einen Job.'], a: 1, e: '성격을 나열하는 문장은 증명할 수 없어요. 어디서 얼마 동안 무엇을 했는지 쓴 문장이 설득력 있어요.' },
    { t: 'fill', q: 'Für Rückfragen stehe ich Ihnen gern zur ___.', a: ['Verfügung'], e: 'jemandem zur Verfügung stehen = 누구의 요청에 응할 준비가 되어 있다.' }
  ],
  aufgabe: {
    lead: 'Sie haben im Internet diese Stellenanzeige gefunden und möchten sich bewerben:',
    brief: 'Hotel Lindenhof (Heidelberg) sucht ab April:\nServicekraft (m/w/d) für das Frühstücksrestaurant, 20 Stunden pro Woche\nSie sind freundlich, zuverlässig und arbeiten gern im Team. Sie sprechen gut Deutsch und Englisch; weitere Sprachen sind willkommen. Erfahrung in der Gastronomie ist von Vorteil.\nIhre Bewerbung richten Sie bitte an Frau Sommer.',
    punkte: ['Warum interessieren Sie sich für diese Stelle?', 'Welche Erfahrungen und Fähigkeiten bringen Sie mit?', 'Ab wann und zu welchen Zeiten können Sie arbeiten?', 'Bitten Sie um ein Vorstellungsgespräch.'],
    close: 'Schreiben Sie ein Bewerbungsschreiben (etwa 150–200 Wörter). Denken Sie an Betreff, Anrede und Gruß.',
    ko: {
      lead: '인터넷에서 이 구인 광고를 보고 지원하려고 해요.',
      brief: '린덴호프 호텔(하이델베르크)에서 4월부터 일할 분을 찾습니다.\n조식 레스토랑 서비스 직원(성별 무관), 주 20시간\n친절하고 믿음직하며 팀으로 일하는 것을 좋아하는 분을 찾습니다. 독일어와 영어를 잘하셔야 하며, 다른 언어도 할 수 있으면 좋습니다. 요식업 경험이 있으면 우대합니다.\n지원서는 조머 씨 앞으로 보내 주세요.',
      punkte: ['왜 이 자리에 관심이 있나요?', '어떤 경험과 능력을 갖추고 있나요?', '언제부터, 어느 시간대에 일할 수 있나요?', '면접 기회를 달라고 부탁하세요.'],
      close: '지원 편지를 쓰세요(150–200단어 정도). 제목 줄, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목 줄(Betreff)을 썼어요.', '담당자 이름으로 불렀어요.', '어느 자리에 지원하는지 첫 단락에서 밝혔어요.', '광고의 요구 조건에 맞는 경험을 사실로 썼어요.', '이 호텔에서 일하고 싶은 이유를 썼어요.', '일할 수 있는 시간과 시작일을 썼어요.', '면접을 요청하는 문장으로 끝냈어요.', '150단어 이상 썼어요.'],
  muster: {
    de: [
      'Bewerbung als Servicekraft im Frühstücksrestaurant',
      'Sehr geehrte Frau Sommer,',
      'mit großem Interesse habe ich Ihre Stellenanzeige gelesen. Da ich gern mit Menschen arbeite und bereits Erfahrung in der Gastronomie habe, bewerbe ich mich um die Stelle als Servicekraft.',
      'Ich komme aus Südkorea und studiere seit zwei Jahren Germanistik in Heidelberg. In Seoul habe ich zwei Jahre lang als Kellnerin in einem Hotelrestaurant gearbeitet. Dabei habe ich gelernt, auch unter Zeitdruck freundlich und aufmerksam zu bleiben. Die Arbeit im Team hat mir immer besonders viel Freude gemacht.',
      'Ich spreche sehr gut Deutsch und Englisch; Koreanisch ist meine Muttersprache. An Ihrem Haus reizt mich vor allem der Kontakt mit internationalen Gästen. Gern würde ich dazu beitragen, dass sich Ihre Gäste schon beim Frühstück wohlfühlen.',
      'Da meine Vorlesungen erst am Nachmittag stattfinden, kann ich jeden Vormittag und auch am Wochenende arbeiten. Beginnen könnte ich ab dem 1. April.',
      'Über eine Einladung zu einem Vorstellungsgespräch freue ich mich sehr.',
      'Mit freundlichen Grüßen\nJiwon Seo'
    ],
    ko: [
      '조식 레스토랑 서비스 직원 지원',
      '조머 님께,',
      '귀사의 구인 광고를 큰 관심을 가지고 읽었습니다. 저는 사람을 대하는 일을 좋아하고 요식업 경험도 이미 있어 서비스 직원 자리에 지원합니다.',
      '저는 한국 출신으로, 2년 전부터 하이델베르크에서 독어독문학을 공부하고 있습니다. 서울에서는 호텔 레스토랑에서 2년 동안 웨이트리스로 일했습니다. 그 과정에서 시간에 쫓길 때도 친절하고 세심한 태도를 잃지 않는 법을 배웠습니다. 팀으로 일하는 것은 언제나 특히 즐거웠습니다.',
      '독일어와 영어를 아주 잘하며, 한국어는 모국어입니다. 귀 호텔에서 무엇보다 끌리는 점은 여러 나라에서 온 손님들을 만날 수 있다는 것입니다. 손님들이 아침 식사 때부터 편안함을 느끼시도록 기꺼이 보탬이 되고 싶습니다.',
      '강의가 오후에야 있어서 오전에는 매일, 그리고 주말에도 일할 수 있습니다. 4월 1일부터 시작할 수 있습니다.',
      '면접에 불러 주시면 대단히 기쁘겠습니다.',
      '안녕히 계십시오.\n서지원 드림'
    ],
    notes: [
      { de: 'Bewerbung als Servicekraft im Frühstücksrestaurant', ko: '제목 줄이에요. 편지에서는 Betreff:라는 말을 붙이지 않고 어느 자리에 지원하는지만 써요.' },
      { de: 'Da ich … arbeite und … habe, bewerbe ich mich um die Stelle als Servicekraft.', ko: 'da 문장이 앞에 와서 주문장이 동사 bewerbe로 시작해요. 지원 이유와 지원하는 자리를 한 문장에 담았어요.' },
      { de: 'Dabei habe ich gelernt, auch unter Zeitdruck freundlich und aufmerksam zu bleiben.', ko: '광고의 조건 freundlich, zuverlässig를 경험으로 증명하는 문장이에요.' },
      { de: 'An Ihrem Haus reizt mich vor allem …', ko: 'Haus는 호텔이나 회사를 격식 있게 가리키는 말이에요. 이 회사를 고른 이유를 말해요.' },
      { de: 'Gern würde ich dazu beitragen, dass …', ko: 'zu etwas beitragen = 무엇에 기여하다. 내가 회사에 줄 수 있는 것을 말해요.' },
      { de: 'Beginnen könnte ich ab dem 1. April.', ko: '광고의 「ab April」에 정확히 답했어요. 원형 Beginnen을 맨 앞에 두어 강조했어요.' }
    ]
  }
},
{
  id: 'b2-05', level: 'B2', no: 5,
  title: 'Leserbrief: Vier-Tage-Woche für alle?', titleKo: '신문 기사에 독자 편지 쓰기',
  type: 'Leserbrief', typeKo: '독자 편지',
  exam: '기사를 읽고 편집부에 의견을 보내는 독자 편지(Leserbrief) 유형',
  time: 30, words: [150, 190],
  intro: '신문 기사를 읽고 편집부에 내 의견을 보내는 독자 편지를 써요. 기사의 내용을 한두 문장으로 옮기고, 동의하는 부분과 동의하지 않는 부분을 나눠 말하고, 내 경험을 근거로 대는 글이에요.',
  goals: ['기사의 내용을 내 말로 짧게 옮겨요 (laut, zufolge, Darin heißt es …)', 'zwar … aber, einerseits … andererseits로 균형 있게 논증해요', '내 경험을 근거로 들고 제안으로 마무리해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Bezug auf den Artikel', ko: '기사 언급과 요약', ex: 'mit großem Interesse habe ich Ihren Artikel „…“ gelesen. Darin heißt es, …' },
    { de: 'Eigene Position', ko: '내 입장', ex: 'Dem kann ich nur teilweise zustimmen.' },
    { de: 'Argumente und Beispiel', ko: '근거와 경험', ex: 'Ich arbeite als Pflegekraft in einem Krankenhaus. Bei uns …' },
    { de: 'Vorschlag', ko: '제안', ex: 'Sinnvoller wäre es, wenn jeder Betrieb selbst entscheiden könnte.' },
    { de: 'Schluss und Gruß', ko: '마무리와 끝인사', ex: 'Ich würde mich freuen, wenn Sie über dieses Thema weiter berichten. / Mit freundlichen Grüßen / Eunji Kwon' }
  ],
  tipps: [
    '첫 단락에서 어느 기사에 대해 쓰는지 제목을 밝히고, 기사의 핵심을 한두 문장으로 옮겨요. 기사 문장을 그대로 베끼지 않아요.',
    '기사 내용을 옮길 때는 laut + 3격, … zufolge, Darin heißt es, …를 써요. 기사의 주장과 내 의견이 섞이지 않게 해요.',
    '전부 찬성하거나 전부 반대하기보다 어디까지 동의하는지 나누면 글이 설득력 있어요. Zwar …, aber … / Dem kann ich nur teilweise zustimmen.',
    '독자 편지는 경험을 근거로 댈 때 설득력이 커요. 내 직업이나 일상에서 나온 구체적인 예를 하나 넣으세요.'
  ],
  fehler: [
    { f: 'Laut den Artikel sind viele Beschäftigte zufriedener.', r: 'Laut dem Artikel sind viele Beschäftigte zufriedener.', e: 'laut 뒤에는 3격이 와요.' },
    { f: 'Der Artikel sagt, dass die Ergebnisse positiv sind.', r: 'In dem Artikel heißt es, dass die Ergebnisse positiv sind.', e: '글에서는 Der Artikel sagt보다 In dem Artikel heißt es …나 Der Autor schreibt …가 자연스러워요.' },
    { f: 'Ich bin dagegen die Vier-Tage-Woche.', r: 'Ich bin gegen die Vier-Tage-Woche.', e: '명사 앞에는 전치사 gegen을 써요. dagegen은 명사 없이 혼자 쓰는 말이에요.' },
    { f: 'Einerseits ist die Idee gut, andererseits sie kostet viel Geld.', r: 'Einerseits ist die Idee gut, andererseits kostet sie viel Geld.', e: 'andererseits도 첫 자리를 차지하므로 동사가 바로 뒤에 와요.' }
  ],
  redemittel: [
    { g: '기사 언급하기', items: [['Mit großem Interesse habe ich Ihren Artikel „…“ gelesen.', '귀지의 기사 「…」를 큰 관심을 가지고 읽었습니다.'], ['Ich beziehe mich auf Ihren Artikel vom 3. Mai.', '5월 3일 자 기사에 대해 씁니다.'], ['Darin heißt es, …', '기사에는 …라고 쓰여 있습니다.'], ['Laut dem Artikel …', '기사에 따르면 …'], ['Dem Artikel zufolge …', '기사에 따르면 …']] },
    { g: '입장 밝히기', items: [['Dem kann ich nur teilweise zustimmen.', '그 주장에는 일부만 동의할 수 있습니다.'], ['Ich bin ganz anderer Meinung.', '저는 생각이 전혀 다릅니다.'], ['In diesem Punkt gebe ich dem Autor recht.', '이 점에서는 글쓴이의 말이 옳다고 봅니다.'], ['Meiner Ansicht nach …', '제 생각에는 …']] },
    { g: '균형 있게 논증하기', items: [['Zwar klingt die Idee verlockend, aber …', '그 생각이 솔깃하게 들리기는 하지만 …'], ['Einerseits …, andererseits …', '한편으로는 …, 다른 한편으로는 …'], ['Dabei wird jedoch übersehen, dass …', '그러나 …이라는 점이 간과되고 있습니다.'], ['Man darf nicht vergessen, dass …', '…이라는 점을 잊어서는 안 됩니다.']] },
    { g: '경험으로 뒷받침하기', items: [['Ich arbeite als Pflegekraft in einem Krankenhaus.', '저는 병원에서 간호 인력으로 일합니다.'], ['Aus eigener Erfahrung weiß ich, dass …', '제 경험으로 …을 알고 있습니다.'], ['Bei uns fehlen schon heute Kolleginnen und Kollegen.', '저희는 지금도 이미 동료가 부족합니다.']] },
    { g: '제안하고 마무리하기', items: [['Sinnvoller wäre es, wenn …', '…하는 편이 더 합리적일 것입니다.'], ['Meiner Ansicht nach sollte … nicht vorgeschrieben werden.', '제 생각에는 …을 의무로 정해서는 안 됩니다.'], ['Ich würde mich freuen, wenn Sie über dieses Thema weiter berichten.', '이 주제를 계속 다뤄 주시면 기쁘겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오']] }
  ],
  uebung: [
    { t: 'fill', q: 'Laut ___ Artikel testen immer mehr Firmen die Vier-Tage-Woche. (der)', a: ['dem'], e: 'laut + 3격이에요. der Artikel → dem Artikel.' },
    { t: 'fix', q: 'Einerseits ist die Idee gut, andererseits sie kostet viel Geld.', a: ['Einerseits ist die Idee gut, andererseits kostet sie viel Geld.'], e: 'andererseits 뒤에는 동사가 바로 와요.' },
    { t: 'mc', q: 'Ich bin ___ eine Pflicht für alle Betriebe.', o: ['dagegen', 'gegen', 'entgegen'], a: 1, e: '명사 앞에는 전치사 gegen을 써요. dagegen은 「Ich bin dagegen.」처럼 혼자 써요.' },
    { t: 'mc', q: '기사의 내용을 옮기는 문장으로 가장 알맞은 것은?', o: ['Ich finde, die Vier-Tage-Woche ist gut.', 'Dem Artikel zufolge fühlen sich viele Beschäftigte gesünder.', 'Die Vier-Tage-Woche ist natürlich das beste Modell.'], a: 1, e: '… zufolge는 「…에 따르면」이에요. 누구의 주장인지 밝혀서 내 의견과 구별해요.' },
    { t: 'fill', q: 'Dem kann ich nur teilweise ___.', a: ['zustimmen', 'beipflichten'], e: '3격 + zustimmen = …에 동의하다. kann과 함께라서 원형이 끝에 와요.' },
    { t: 'fill', q: 'Aus eigener ___ weiß ich, dass Überstunden zum Alltag gehören.', a: ['Erfahrung'], e: 'aus eigener Erfahrung = 직접 겪어 봐서.' }
  ],
  aufgabe: {
    lead: 'In einer deutschen Zeitung lesen Sie folgenden Artikel:',
    brief: 'Vier Tage arbeiten, drei Tage frei\nImmer mehr Unternehmen testen die Vier-Tage-Woche bei vollem Lohn. Die ersten Ergebnisse sind positiv: Viele Beschäftigte fühlen sich gesünder und zufriedener, und die Firmen berichten, dass die Arbeit trotzdem geschafft wird. Fachleute fordern deshalb, die Vier-Tage-Woche überall einzuführen. Kritiker warnen dagegen: In Krankenhäusern, Schulen oder im Handwerk fehlt schon heute Personal.',
    punkte: ['Beziehen Sie sich auf den Artikel.', 'Äußern Sie Ihre Meinung zur Vier-Tage-Woche.', 'Begründen Sie Ihre Meinung mit einem Beispiel aus Ihrer Erfahrung.', 'Machen Sie einen Vorschlag.'],
    close: 'Schreiben Sie einen Leserbrief an die Zeitung (etwa 150–190 Wörter).',
    ko: {
      lead: '독일 신문에서 다음 기사를 읽었어요.',
      brief: '나흘 일하고 사흘 쉬기\n임금을 그대로 주면서 주 4일제를 시험하는 기업이 점점 늘고 있어요. 첫 결과는 긍정적이에요. 많은 직원이 더 건강하고 만족스럽다고 느끼고, 기업들은 그래도 일이 다 처리된다고 전해요. 그래서 전문가들은 주 4일제를 모든 곳에 도입하자고 요구해요. 반면 비판하는 사람들은 병원, 학교, 수공업 분야에서는 지금도 이미 인력이 부족하다고 경고해요.',
      punkte: ['기사를 언급하세요.', '주 4일제에 대한 내 의견을 밝히세요.', '내 경험에서 나온 예로 의견을 뒷받침하세요.', '제안을 하나 하세요.'],
      close: '신문사에 독자 편지를 쓰세요(150–190단어 정도).'
    }
  },
  check: ['어느 기사에 대해 쓰는지 밝혔어요.', '기사의 핵심을 내 말로 한두 문장에 옮겼어요.', '내 입장을 분명하게 썼어요.', '경험에서 나온 예를 들었어요.', 'zwar … aber(jedoch) 또는 einerseits … andererseits를 썼어요.', '제안을 썼어요.', '부르는 말과 끝인사를 썼어요.', '150단어 이상 썼어요.'],
  muster: {
    de: [
      'Sehr geehrte Damen und Herren,',
      'mit großem Interesse habe ich Ihren Artikel „Vier Tage arbeiten, drei Tage frei“ gelesen. Darin heißt es, viele Beschäftigte seien mit vier Arbeitstagen gesünder und zufriedener. Fachleute fordern deshalb, dieses Modell überall einzuführen.',
      'Dem kann ich nur teilweise zustimmen. Zwar klingt die Idee verlockend, und in vielen Büros lässt sie sich sicher gut umsetzen. Dabei wird jedoch übersehen, dass das nicht in jedem Beruf funktioniert. Ich arbeite als Pflegekraft in einem Krankenhaus. Bei uns fehlen schon heute Kolleginnen und Kollegen. Überstunden gehören längst zum Alltag. Würden alle nur noch vier Tage arbeiten, müssten die Patienten noch länger warten, oder wir müssten an den vier Tagen deutlich mehr leisten.',
      'Meiner Ansicht nach sollte die Vier-Tage-Woche deshalb nicht für alle vorgeschrieben werden. Sinnvoller wäre es, wenn jeder Betrieb gemeinsam mit seinen Beschäftigten entscheiden könnte, welches Arbeitszeitmodell zu ihm passt. Zuerst müsste jedoch mehr Personal eingestellt werden.',
      'Ich würde mich freuen, wenn Sie über dieses Thema weiter berichten.',
      'Mit freundlichen Grüßen\nEunji Kwon'
    ],
    ko: [
      '담당자님께,',
      '귀지의 기사 「나흘 일하고 사흘 쉬기」를 큰 관심을 가지고 읽었습니다. 기사에는 많은 직원이 나흘 근무로 더 건강해지고 만족도도 높아졌다고 쓰여 있습니다. 그래서 전문가들은 이 방식을 모든 곳에 도입하자고 요구합니다.',
      '저는 그 주장에 일부만 동의할 수 있습니다. 그 생각이 솔깃하게 들리는 것은 사실이고, 많은 사무직에서는 분명 잘 실행할 수 있을 것입니다. 그러나 모든 직업에서 통하는 방식은 아니라는 점이 간과되고 있습니다. 저는 병원에서 간호 인력으로 일합니다. 저희는 지금도 이미 동료가 부족합니다. 초과 근무는 일상이 된 지 오래입니다. 모두가 나흘만 일하게 된다면 환자들은 더 오래 기다려야 하거나, 저희가 그 나흘 동안 훨씬 더 많은 일을 해내야 할 것입니다.',
      '그래서 제 생각에는 주 4일제를 모두에게 의무로 정해서는 안 됩니다. 어떤 근무 시간 방식이 맞는지를 사업장마다 직원들과 함께 정할 수 있게 하는 편이 더 합리적일 것입니다. 다만 그보다 먼저 인력을 더 채용해야 할 것입니다.',
      '이 주제를 계속 다뤄 주시면 기쁘겠습니다.',
      '안녕히 계십시오.\n권은지 드림'
    ],
    notes: [
      { de: 'Darin heißt es, viele Beschäftigte seien … gesünder und zufriedener.', ko: '기사의 내용을 접속법 I(seien)로 옮겼어요. 내 주장이 아니라 기사의 주장이라는 표시예요.' },
      { de: 'Dem kann ich nur teilweise zustimmen.', ko: 'Dem은 앞 문장의 주장을 받는 3격 지시대명사예요. 어디까지 동의하는지 밝혀요.' },
      { de: 'Zwar klingt die Idee verlockend, … Dabei wird jedoch übersehen, dass …', ko: 'zwar로 상대 주장을 인정한 뒤 jedoch로 반론을 폈어요.' },
      { de: 'Ich arbeite als Pflegekraft in einem Krankenhaus.', ko: '내 직업을 밝혀서 뒤에 오는 경험을 믿을 만하게 했어요.' },
      { de: 'Würden alle nur noch vier Tage arbeiten, müssten …', ko: 'wenn 없이 동사 würden을 맨 앞에 둔 가정문이에요. Wenn alle … arbeiten würden과 같은 뜻이에요.' },
      { de: 'Sinnvoller wäre es, wenn …', ko: '비판에서 끝내지 않고 대안을 제안했어요.' }
    ]
  }
},

{
  id: 'b2-06', level: 'B2', no: 6,
  title: 'Bitte um Informationen: Weiterbildung', titleKo: '교육 과정에 대해 자세히 문의하기',
  type: 'Formelle Anfrage', typeKo: '격식 문의 편지',
  exam: 'telc Deutsch B2 쓰기(Schriftlicher Ausdruck) 정보 요청(Bitte um Informationen) 유형',
  time: 30, words: [140, 180],
  intro: '직업 교육 과정 광고를 읽고 교육 기관에 자세한 정보를 요청하는 격식 편지를 써요. 내 상황을 근거로 질문을 묶어서 묻고, 명사 중심의 격식 있는 표현을 익혀요.',
  goals: ['광고를 언급하며 편지의 목적을 밝혀요', '내 직업 상황과 기대를 설명한 뒤 그에 맞는 질문을 해요', 'Mich würde interessieren, …, Ließe sich …? 같은 B2 표현으로 물어요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Ihre Anzeige „Projektmanagement kompakt“ / Sehr geehrte Damen und Herren,' },
    { de: 'Anlass', ko: '쓰는 계기', ex: 'mit großem Interesse habe ich Ihre Anzeige … gelesen.' },
    { de: 'Berufliche Situation', ko: '직업 상황과 기대', ex: 'Seit drei Jahren bin ich als Sachbearbeiterin … tätig.' },
    { de: 'Fragen zu Inhalt und Ablauf', ko: '내용과 진행에 대한 질문', ex: 'Zunächst würde mich interessieren, welche Vorkenntnisse vorausgesetzt werden.' },
    { de: 'Fragen zu Kosten und Abschluss', ko: '비용과 수료에 대한 질문', ex: 'Darüber hinaus wüsste ich gern, ob …' },
    { de: 'Schluss und Gruß', ko: '마무리와 끝인사', ex: 'Für Ihre Bemühungen bedanke ich mich im Voraus.' }
  ],
  tipps: [
    'B2에서는 질문을 나열하지 말고 내 상황과 이어서 물어요. 「저녁까지 일하므로, 수업 시간이 어떻게 되는지 궁금합니다」처럼 써요.',
    '질문의 순서를 Zunächst, Darüber hinaus, Schließlich로 잡아 주면 읽기 쉬워요.',
    '간접의문문 안에 수동태가 오면 werden이 맨 끝이에요. …, welche Vorkenntnisse vorausgesetzt werden.',
    '제목(Betreff)을 한 줄 쓰면 격식 편지의 형식이 갖춰져요. 제목 끝에는 마침표를 찍지 않아요.'
  ],
  fehler: [
    { f: 'Ich bin seit drei Jahren als Sachbearbeiterin beschäftigen.', r: 'Ich bin seit drei Jahren als Sachbearbeiterin beschäftigt.', e: '「~로 일하고 있다」는 beschäftigt sein 또는 tätig sein이에요.' },
    { f: 'Mich würde interessieren, welche Vorkenntnisse werden vorausgesetzt.', r: 'Mich würde interessieren, welche Vorkenntnisse vorausgesetzt werden.', e: '간접의문문에서는 변화한 동사 werden이 맨 끝에 와요.' },
    { f: 'Ich interessiere mich an dieser Weiterbildung.', r: 'Ich interessiere mich für diese Weiterbildung.', e: 'sich interessieren für + 4격이에요. interessiert sein an + 3격과 섞지 않아요.' },
    { f: 'Ich bedanke mich im Voraus für Ihre Bemühung und freue mich auf Ihre Antwort bald.', r: 'Für Ihre Bemühungen bedanke ich mich im Voraus und freue mich auf Ihre baldige Antwort.', e: 'bald는 부사라 명사 뒤에 붙일 수 없어요. 형용사 baldig를 명사 앞에 써요.' }
  ],
  redemittel: [
    { g: '쓰는 계기 밝히기', items: [['Mit großem Interesse habe ich Ihre Anzeige in der „Süddeutschen Zeitung“ gelesen.', '「쥐트도이체 차이퉁」에 실린 귀 기관의 광고를 큰 관심을 갖고 읽었습니다.'], ['Ihr Angebot hat mich sofort angesprochen.', '귀 기관의 과정이 곧바로 제 관심을 끌었습니다.'], ['Bevor ich mich anmelde, hätte ich noch einige Fragen.', '등록하기 전에 몇 가지 여쭙고 싶은 것이 있습니다.']] },
    { g: '직업 상황과 기대 말하기', items: [['Seit drei Jahren bin ich als Sachbearbeiterin in einem Logistikunternehmen tätig.', '저는 3년 전부터 물류 회사에서 사무 담당자로 일하고 있습니다.'], ['In Zukunft möchte ich mehr Verantwortung übernehmen.', '앞으로 더 큰 책임을 맡고 싶습니다.'], ['Von dem Kurs erhoffe ich mir vor allem praxisnahes Wissen.', '이 과정에서 무엇보다 실무에 가까운 지식을 얻기를 기대합니다.']] },
    { g: '정중하게 묻기', items: [['Zunächst würde mich interessieren, welche Vorkenntnisse vorausgesetzt werden.', '먼저 어떤 사전 지식이 필요한지 궁금합니다.'], ['Darüber hinaus wüsste ich gern, ob …', '그 밖에 …인지도 알고 싶습니다.'], ['Könnten Sie mir außerdem mitteilen, wie hoch die Kursgebühr ist?', '또한 수강료가 얼마인지 알려 주실 수 있겠습니까?'], ['Ließe sich die Gebühr auch in Raten zahlen?', '수강료를 나누어 낼 수도 있겠습니까?']] },
    { g: '수료와 지원 묻기', items: [['Mit welchem Abschluss endet die Weiterbildung?', '이 과정은 어떤 수료증으로 끝납니까?'], ['Wird das Zertifikat bundesweit anerkannt?', '그 수료증은 독일 전역에서 인정됩니까?'], ['Gibt es Fördermöglichkeiten für Berufstätige?', '직장인을 위한 지원 제도가 있습니까?']] },
    { g: '마무리와 끝인사', items: [['Für Ihre Bemühungen bedanke ich mich im Voraus.', '수고에 미리 감사드립니다.'], ['Über eine baldige Antwort würde ich mich sehr freuen.', '빠른 답변을 주시면 대단히 감사하겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fix', q: 'Mich würde interessieren, welche Vorkenntnisse werden vorausgesetzt.', a: ['Mich würde interessieren, welche Vorkenntnisse vorausgesetzt werden.'], e: '간접의문문에서는 werden이 맨 끝에 와요.' },
    { t: 'fill', q: 'Darüber hinaus ___ ich gern, ob der Kurs auch online stattfindet. (wissen, 접속법 II)', a: ['wüsste'], e: 'wissen의 접속법 II는 wüsste예요. 「알고 싶습니다」를 정중하게 말해요.' },
    { t: 'mc', q: '알맞은 것은? Ich interessiere mich ___ diese Weiterbildung.', o: ['an', 'für', 'über'], a: 1, e: 'sich interessieren für + 4격이에요.' },
    { t: 'fill', q: 'Von dem Kurs erhoffe ich ___ vor allem praxisnahes Wissen.', a: ['mir'], e: 'sich(3격) etwas erhoffen이에요. ich의 3격 재귀대명사는 mir예요.' },
    { t: 'mc', q: '「수강료를 나누어 낼 수도 있겠습니까?」로 알맞은 문장은?', o: ['Ließe sich die Gebühr auch in Raten zahlen?', 'Lässt man die Gebühr auch in Raten?', 'Kann die Gebühr sich in Raten zahlen?'], a: 0, e: 'sich lassen + 원형은 수동의 뜻이에요. 접속법 II ließe로 더 정중해져요.' },
    { t: 'fill', q: 'Seit drei Jahren bin ich als Sachbearbeiterin ___. (일하고 있다, 형용사)', a: ['tätig', 'beschäftigt'], e: 'als … tätig sein, beschäftigt sein은 「~로 일하고 있다」예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben in der Zeitung folgende Anzeige gelesen und interessieren sich für das Angebot. Sie möchten aber noch mehr wissen.',
    brief: 'Projektmanagement kompakt\nBerufsbegleitende Weiterbildung mit Zertifikat\nIn sechs Monaten zum Projektleiter / zur Projektleiterin\nBeginn: Oktober · Akademie für Berufsbildung, Hamburg',
    punkte: ['Grund für Ihr Schreiben', 'Ihre berufliche Situation und Ihre Erwartungen', 'Fragen zu Inhalten und Kurszeiten', 'Fragen zu Kosten und Abschluss'],
    close: 'Schreiben Sie einen Brief an die Akademie (etwa 140–180 Wörter). Überlegen Sie sich eine passende Reihenfolge der Punkte, eine Einleitung und einen Schluss. Vergessen Sie nicht Betreff, Anrede und Gruß.',
    ko: {
      lead: '신문에서 다음 광고를 읽고 이 과정에 관심이 생겼어요. 그런데 더 알고 싶은 것이 있어요.',
      brief: '프로젝트 관리 집중 과정\n직장을 다니며 듣는 수료증 과정\n6개월 만에 프로젝트 책임자로\n시작: 10월 · 함부르크 직업교육 아카데미',
      punkte: ['편지를 쓰는 이유', '내 직업 상황과 기대', '내용과 수업 시간에 대한 질문', '비용과 수료에 대한 질문'],
      close: '아카데미에 편지를 쓰세요(140–180단어 정도). 내용의 순서, 도입, 마무리를 스스로 정하세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목(Betreff)을 썼어요.', 'Sehr geehrte Damen und Herren,으로 시작했어요.', '어떤 광고를 보고 쓰는지 밝혔어요.', '내 직업 상황과 기대를 썼어요.', '내용과 수업 시간을 물었어요.', '비용과 수료를 물었어요.', '질문을 Zunächst, Darüber hinaus 같은 말로 이었어요.', '마무리 문장과 Mit freundlichen Grüßen으로 끝냈어요.'],
  muster: {
    de: [
      'Ihre Anzeige „Projektmanagement kompakt“',
      'Sehr geehrte Damen und Herren,',
      'mit großem Interesse habe ich Ihre Anzeige in der Zeitung gelesen. Bevor ich mich anmelde, hätte ich allerdings noch einige Fragen.',
      'Seit drei Jahren bin ich als Sachbearbeiterin in einem Logistikunternehmen tätig. Da ich in Zukunft eigene Projekte leiten möchte, erhoffe ich mir von der Weiterbildung vor allem praxisnahes Wissen.',
      'Zunächst würde mich interessieren, welche Vorkenntnisse vorausgesetzt werden und welche Themen im Mittelpunkt stehen. Da ich täglich bis 18 Uhr arbeite, wüsste ich außerdem gern, an welchen Tagen der Unterricht stattfindet und ob ein Teil davon online angeboten wird.',
      'Darüber hinaus bitte ich Sie, mir mitzuteilen, wie hoch die Kursgebühr ist und ob sie sich in Raten zahlen lässt. Wichtig wäre für mich auch zu erfahren, ob das Zertifikat bundesweit anerkannt wird.',
      'Für Ihre Bemühungen bedanke ich mich im Voraus und freue mich auf Ihre baldige Antwort.',
      'Mit freundlichen Grüßen\nSoyeon Bae'
    ],
    ko: [
      '귀 기관의 광고 「프로젝트 관리 집중 과정」',
      '담당자님께,',
      '신문에 실린 귀 기관의 광고를 큰 관심을 갖고 읽었습니다. 다만 등록하기 전에 몇 가지 여쭙고 싶은 것이 있습니다.',
      '저는 3년 전부터 물류 회사에서 사무 담당자로 일하고 있습니다. 앞으로 직접 프로젝트를 이끌고 싶기 때문에 이 과정에서 무엇보다 실무에 가까운 지식을 얻기를 기대합니다.',
      '먼저 어떤 사전 지식이 필요한지, 그리고 어떤 주제를 중심으로 다루는지 궁금합니다. 또한 저는 매일 오후 6시까지 일하므로 수업이 무슨 요일에 있는지, 일부가 온라인으로 제공되는지도 알고 싶습니다.',
      '그 밖에 수강료가 얼마인지, 나누어 낼 수 있는지 알려 주시기 바랍니다. 수료증이 독일 전역에서 인정되는지도 저에게는 중요합니다.',
      '수고에 미리 감사드리며 빠른 답변을 기다리겠습니다.',
      '안녕히 계십시오.\n배소연 드림'
    ],
    notes: [
      { de: 'Bevor ich mich anmelde, hätte ich allerdings noch einige Fragen.', ko: 'hätte로 「질문이 있습니다」를 정중하게 말했어요. bevor 문장이 앞에 와서 주절은 동사로 시작해요.' },
      { de: 'Da ich in Zukunft eigene Projekte leiten möchte, erhoffe ich mir …', ko: '내 상황(da 문장)을 근거로 기대를 말했어요. sich(3격) etwas erhoffen von + 3격.' },
      { de: '…, welche Vorkenntnisse vorausgesetzt werden', ko: '간접의문문 안의 수동태예요. 과거분사 다음에 werden이 맨 끝에 와요.' },
      { de: 'Da ich täglich bis 18 Uhr arbeite, wüsste ich außerdem gern, …', ko: '질문을 내 상황과 이었어요. wüsste gern은 möchte wissen보다 격식 있어요.' },
      { de: '… ob sie sich in Raten zahlen lässt.', ko: 'sich lassen + 원형으로 수동의 뜻을 나타냈어요. sie는 die Kursgebühr를 가리켜요.' }
    ]
  }
},
{
  id: 'b2-07', level: 'B2', no: 7,
  title: 'Stellungnahme: Autofreie Innenstadt?', titleKo: '찬반을 따져 의견 글 쓰기',
  type: 'Stellungnahme', typeKo: '찬반 의견 글',
  exam: 'B2 시험과 수업에서 쓰는 찬반 의견 글(Stellungnahme) 유형',
  time: 35, words: [150, 190],
  intro: '찬성 근거와 반대 근거를 차례로 살핀 뒤 내 입장을 밝히는 의견 글을 써요. 문단마다 역할을 나누고, 근거를 연결어로 잇는 연습을 해요.',
  goals: ['도입, 찬성, 반대, 입장의 네 문단으로 글을 짜요', 'Befürworter, Kritiker 같은 말로 다른 사람의 근거를 전해요', 'zwar … aber, je … desto, sofern 같은 연결 표현을 써요'],
  aufbau: [
    { de: 'Einleitung', ko: '도입: 주제 소개', ex: 'In immer mehr Städten wird darüber diskutiert, ob …' },
    { de: 'Argumente dafür', ko: '찬성 근거', ex: 'Befürworter weisen darauf hin, dass …' },
    { de: 'Argumente dagegen', ko: '반대 근거', ex: 'Kritiker befürchten dagegen, dass …' },
    { de: 'Eigene Position', ko: '내 입장', ex: 'Ich persönlich halte … für sinnvoll, sofern …' },
    { de: 'Schluss', ko: '결론', ex: 'Alles in allem überwiegen meiner Ansicht nach die Vorteile.' }
  ],
  tipps: [
    '도입에서는 아직 내 의견을 말하지 않아요. 주제가 왜 논의되는지만 한두 문장으로 써요.',
    '근거마다 「주장 + 이유 또는 예」를 붙여요. 주장만 나열하면 설득력이 없어요.',
    '찬성과 반대의 분량을 비슷하게 맞추고, 내 입장은 마지막 문단에서 분명히 밝혀요.',
    'je + 비교급 …, desto + 비교급 … 문장에서 je 쪽은 동사가 끝, desto 쪽은 동사가 비교급 바로 뒤에 와요.'
  ],
  fehler: [
    { f: 'Befürworter weisen darauf hin, dass die Luft wird sauberer.', r: 'Befürworter weisen darauf hin, dass die Luft sauberer wird.', e: 'dass 문장에서는 동사 wird가 맨 끝에 와요.' },
    { f: 'Je weniger Autos fahren, desto die Luft ist besser.', r: 'Je weniger Autos fahren, desto besser ist die Luft.', e: 'desto 바로 뒤에 비교급, 그다음에 동사가 와요.' },
    { f: 'Ich bin der Meinung, dass man soll die Innenstadt sperren.', r: 'Ich bin der Meinung, dass man die Innenstadt sperren sollte.', e: 'dass 문장에서 화법조동사는 원형 뒤, 문장 맨 끝에 와요.' },
    { f: 'Meiner Ansicht nach die Vorteile überwiegen.', r: 'Meiner Ansicht nach überwiegen die Vorteile.', e: 'Meiner Ansicht nach가 첫 자리라 동사가 바로 뒤에 와요.' }
  ],
  redemittel: [
    { g: '주제 소개하기', items: [['In immer mehr Städten wird darüber diskutiert, ob …', '점점 더 많은 도시에서 …인지를 두고 논의하고 있어요.'], ['Das Thema ist heftig umstritten.', '이 주제는 논란이 커요.'], ['Im Folgenden möchte ich beide Seiten betrachten.', '아래에서 양쪽을 모두 살펴보려 해요.']] },
    { g: '찬성 근거 전하기', items: [['Befürworter weisen darauf hin, dass …', '찬성하는 사람들은 …라고 지적해요.'], ['Ein wichtiges Argument dafür ist, dass …', '찬성의 중요한 근거는 …라는 점이에요.'], ['Hinzu kommt, dass …', '여기에 …라는 점이 더해져요.'], ['Je weniger Autos fahren, desto sauberer ist die Luft.', '자동차가 적게 다닐수록 공기가 깨끗해요.']] },
    { g: '반대 근거 전하기', items: [['Kritiker befürchten dagegen, dass …', '반면 비판하는 사람들은 …를 걱정해요.'], ['Dagegen spricht, dass …', '반대 근거로는 …라는 점이 있어요.'], ['Nicht zu vergessen sind Menschen, die auf das Auto angewiesen sind.', '자동차가 꼭 필요한 사람들도 잊으면 안 돼요.']] },
    { g: '내 입장 밝히기', items: [['Ich persönlich halte eine autofreie Innenstadt für sinnvoll, sofern …', '저는 …라는 조건이라면 차 없는 도심이 의미 있다고 생각해요.'], ['Zwar …, aber …', '…이긴 하지만 …'], ['Entscheidend ist meiner Meinung nach, dass …', '제 생각에 결정적인 것은 …라는 점이에요.']] },
    { g: '결론 맺기', items: [['Alles in allem überwiegen meiner Ansicht nach die Vorteile.', '종합하면 제가 보기에 좋은 점이 더 커요.'], ['Zusammenfassend lässt sich sagen, dass …', '요약하면 …라고 할 수 있어요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Je weniger Autos fahren, desto die Luft ist besser.', a: ['Je weniger Autos fahren, desto besser ist die Luft.'], e: 'desto + 비교급 + 동사 + 주어 순서예요.' },
    { t: 'mc', q: '「~라는 조건이라면」으로 알맞은 접속사는?', o: ['sofern', 'obwohl', 'sodass'], a: 0, e: 'sofern은 「~하는 한, ~라는 조건이라면」이에요.' },
    { t: 'fill', q: 'Befürworter weisen ___ hin, dass die Lebensqualität steigt.', a: ['darauf'], e: 'hinweisen auf + 4격이에요. dass 문장이 뒤따르면 darauf를 써요.' },
    { t: 'fix', q: 'Ich bin der Meinung, dass man soll die Innenstadt sperren.', a: ['Ich bin der Meinung, dass man die Innenstadt sperren soll.', 'Ich bin der Meinung, dass man die Innenstadt sperren sollte.'], e: 'dass 문장에서 화법조동사는 맨 끝에 와요.' },
    { t: 'mc', q: '알맞은 것은? Menschen, die auf das Auto ___ sind', o: ['abhängig', 'angewiesen', 'gewohnt'], a: 1, e: 'auf + 4격 angewiesen sein은 「~에 의존해야 한다」예요. abhängig는 von과 함께 써요.' },
    { t: 'fill', q: 'Alles in allem ___ meiner Ansicht nach die Vorteile. (überwiegen)', a: ['überwiegen'], e: '주어가 복수 die Vorteile라서 동사는 überwiegen이에요. 비분리동사예요.' }
  ],
  aufgabe: {
    lead: 'In Ihrer Stadt wird diskutiert, ob die Innenstadt für private Autos gesperrt werden soll. Die Lokalzeitung bittet ihre Leserinnen und Leser um Stellungnahmen. Schreiben Sie einen Text.',
    punkte: ['Führen Sie kurz in das Thema ein.', 'Nennen Sie Argumente für eine autofreie Innenstadt.', 'Nennen Sie Argumente dagegen.', 'Schreiben Sie Ihre eigene Meinung und begründen Sie sie.'],
    close: 'Schreiben Sie etwa 150–190 Wörter. Achten Sie darauf, dass die Abschnitte und Sätze gut miteinander verbunden sind.',
    ko: {
      lead: '여러분이 사는 도시에서 도심에 개인 자동차가 못 들어오게 할지를 두고 논의하고 있어요. 지역 신문이 독자들에게 의견을 보내 달라고 해요. 글을 쓰세요.',
      punkte: ['주제를 짧게 소개하세요.', '차 없는 도심에 찬성하는 근거를 쓰세요.', '반대하는 근거를 쓰세요.', '내 의견을 쓰고 이유를 대세요.'],
      close: '150–190단어 정도로 쓰세요. 문단과 문장이 서로 잘 이어지도록 쓰세요.'
    }
  },
  check: ['도입에서 주제를 소개했어요.', '찬성 근거를 두 가지 썼어요.', '반대 근거를 두 가지 썼어요.', '근거마다 이유나 예를 붙였어요.', '내 입장을 마지막에 분명히 밝혔어요.', '문단을 연결어로 이었어요.', 'dass 문장과 종속절에서 동사가 맨 끝에 있어요.'],
  muster: {
    de: [
      'In immer mehr Städten wird darüber diskutiert, ob die Innenstadt für private Autos gesperrt werden soll. Auch bei uns ist das Thema heftig umstritten, seit der Stadtrat einen entsprechenden Antrag berät.',
      'Befürworter weisen darauf hin, dass die Lebensqualität deutlich steigen würde: Je weniger Autos fahren, desto sauberer ist die Luft und desto leiser wird es. Hinzu kommt, dass frei werdende Parkplätze für Radwege, Bäume oder Cafés genutzt werden könnten.',
      'Kritiker befürchten dagegen, dass die Geschäfte im Zentrum Kunden verlieren, weil viele Menschen dann lieber in Einkaufszentren am Stadtrand fahren. Nicht zu vergessen sind außerdem ältere Menschen und Handwerker, die auf das Auto angewiesen sind.',
      'Ich persönlich halte eine autofreie Innenstadt für sinnvoll, sofern Busse und Bahnen häufiger fahren und es Ausnahmen für Lieferungen und Menschen mit Behinderung gibt. Zwar müssen sich manche erst umstellen, aber Städte wie Kopenhagen zeigen, dass ein Zentrum ohne Autos attraktiver wird.',
      'Alles in allem überwiegen meiner Ansicht nach die Vorteile, wenn die Umstellung schrittweise erfolgt.'
    ],
    ko: [
      '점점 더 많은 도시에서 도심에 개인 자동차가 못 들어오게 해야 하는지를 두고 논의하고 있어요. 우리 도시에서도 시의회가 관련 안건을 논의하기 시작한 뒤로 이 주제는 논란이 커요.',
      '찬성하는 사람들은 삶의 질이 뚜렷이 높아질 것이라고 지적해요. 자동차가 적게 다닐수록 공기가 깨끗해지고 더 조용해져요. 여기에 비게 되는 주차 공간을 자전거 도로, 나무, 카페에 쓸 수 있다는 점이 더해져요.',
      '반면 비판하는 사람들은 많은 사람이 차라리 교외 쇼핑센터로 가게 되어 도심 가게들이 손님을 잃을 것을 걱정해요. 또한 자동차가 꼭 필요한 노인과 기술자들도 잊으면 안 돼요.',
      '저는 버스와 전철이 더 자주 다니고 배달 차량과 장애인을 위한 예외가 있다는 조건이라면 차 없는 도심이 의미 있다고 생각해요. 적응하는 데 시간이 걸리는 사람도 있겠지만, 코펜하겐 같은 도시는 차 없는 도심이 더 매력적이라는 것을 보여 줘요.',
      '종합하면 제가 보기에 변화를 단계적으로 진행한다면 좋은 점이 더 커요.'
    ],
    notes: [
      { de: 'In immer mehr Städten wird darüber diskutiert, ob …', ko: '주어 없는 수동태로 주제를 객관적으로 소개했어요. 도입에서는 내 의견을 말하지 않아요.' },
      { de: 'Je weniger Autos fahren, desto sauberer ist die Luft …', ko: 'je 쪽은 동사가 끝, desto 쪽은 비교급 다음에 동사가 와요.' },
      { de: 'frei werdende Parkplätze', ko: '현재분사 werdend가 형용사처럼 쓰였어요. 「비게 되는 주차 공간」' },
      { de: 'Kritiker befürchten dagegen, dass …', ko: 'dagegen으로 반대쪽 근거로 넘어갔어요. 문단의 역할이 첫 문장에서 드러나요.' },
      { de: '…, sofern Busse und Bahnen häufiger fahren …', ko: 'sofern으로 조건을 달아 입장을 정확하게 했어요. 무조건 찬성보다 설득력이 있어요.' }
    ]
  }
},
{
  id: 'b2-08', level: 'B2', no: 8,
  title: 'Beschwerde nach einer Sprachreise', titleKo: '광고와 달랐던 어학연수에 항의하기',
  type: 'Formelle Beschwerde', typeKo: '격식 항의 편지',
  exam: 'telc Deutsch B2 쓰기(Schriftlicher Ausdruck) 항의 편지 유형 · 광고와 실제를 비교하는 과제',
  time: 30, words: [140, 180],
  intro: '광고를 믿고 간 어학연수가 약속과 달랐을 때 주최 회사에 보내는 항의 편지를 써요. 광고의 약속과 실제를 짝지어 대비하고, 구체적인 보상을 요구해요.',
  goals: ['광고의 약속과 실제를 하나씩 짝지어 대비해요', 'anders als angekündigt, entgegen Ihrer Zusage, statt + 2격을 써요', '금액과 기한을 정해 보상을 요구해요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Beschwerde über die Sprachreise nach Freiburg (Buchungsnummer 7731)' },
    { de: 'Anlass', ko: '쓰는 계기', ex: 'vom 4. bis 17. August habe ich an Ihrer Sprachreise … teilgenommen.' },
    { de: 'Mängel: Anzeige und Wirklichkeit', ko: '문제점: 광고와 실제', ex: 'In Ihrer Anzeige hieß es, … Tatsächlich …' },
    { de: 'Folgen', ko: '그 때문에 생긴 일', ex: 'Unter diesen Umständen konnte ich … kaum verbessern.' },
    { de: 'Forderung mit Frist', ko: '요구와 기한', ex: 'Ich fordere Sie daher auf, mir … zu erstatten.' },
    { de: 'Schluss und Gruß', ko: '마무리와 끝인사', ex: 'Andernfalls sehe ich mich gezwungen, …' }
  ],
  tipps: [
    '문제마다 「광고에서는 … 그런데 실제로는 …」의 짝으로 써요. 채점자는 광고의 내용을 정확히 언급했는지를 봐요.',
    '광고의 내용은 과거형 hieß es, wurde versprochen이나 접속법 I(sei, werde)로 전해요.',
    '요구는 숫자로 써요. 「보상해 주세요」보다 「참가비의 30퍼센트를 돌려주세요」가 분명해요.',
    '기한(bis zum …)과 다음 조치를 밝히되, 협박처럼 들리지 않게 차분하게 써요.'
  ],
  fehler: [
    { f: 'In Ihrer Anzeige hieß es, dass die Gruppen sind klein.', r: 'In Ihrer Anzeige hieß es, dass die Gruppen klein seien.', e: 'dass 문장이라 동사가 맨 끝에 와요. 남의 말을 전할 때는 접속법 I(seien)이 격식에 맞아요.' },
    { f: 'Statt einem Einzelzimmer bekam ich ein Dreibettzimmer.', r: 'Statt eines Einzelzimmers bekam ich ein Dreibettzimmer.', e: '격식 있는 글에서 statt 뒤는 2격이에요.' },
    { f: 'Ich fordere Sie auf, mir 30 Prozent des Preises erstatten.', r: 'Ich fordere Sie auf, mir 30 Prozent des Preises zu erstatten.', e: 'auffordern 뒤에는 zu + 원형이 와요.' },
    { f: 'Entgegen Ihre Zusage gab es kein Freizeitprogramm.', r: 'Entgegen Ihrer Zusage gab es kein Freizeitprogramm.', e: 'entgegen 뒤는 3격이에요.' }
  ],
  redemittel: [
    { g: '쓰는 계기 밝히기', items: [['Vom 4. bis 17. August habe ich an Ihrer Sprachreise nach Freiburg teilgenommen.', '8월 4일부터 17일까지 귀사의 프라이부르크 어학연수에 참가했습니다.'], ['Leider entsprach die Reise in mehreren Punkten nicht Ihrer Anzeige.', '유감스럽게도 연수는 여러 점에서 귀사의 광고와 달랐습니다.'], ['Ich sehe mich daher veranlasst, mich bei Ihnen zu beschweren.', '그래서 귀사에 항의하지 않을 수 없습니다.']] },
    { g: '광고와 실제 대비하기', items: [['In Ihrer Anzeige hieß es, die Gruppen bestünden aus höchstens acht Personen.', '귀사의 광고에는 한 반이 최대 여덟 명이라고 되어 있었습니다.'], ['Tatsächlich saßen wir zu sechzehnt im Unterricht.', '실제로는 열여섯 명이 함께 수업을 들었습니다.'], ['Anders als angekündigt …', '예고된 것과 달리 …'], ['Entgegen Ihrer Zusage …', '귀사의 약속과 달리 …'], ['Statt eines Einzelzimmers erhielt ich ein Dreibettzimmer.', '1인실 대신 3인실을 받았습니다.']] },
    { g: '결과 말하기', items: [['Unter diesen Umständen konnte ich meine Sprachkenntnisse kaum verbessern.', '이런 상황에서는 언어 실력을 거의 늘릴 수 없었습니다.'], ['Von einer intensiven Betreuung konnte keine Rede sein.', '집중적인 지도라고는 전혀 할 수 없었습니다.']] },
    { g: '요구하기', items: [['Ich fordere Sie daher auf, mir 30 Prozent des Reisepreises zu erstatten.', '그러므로 연수 비용의 30퍼센트를 돌려주시기를 요구합니다.'], ['Ich erwarte Ihre Stellungnahme bis zum 15. September.', '9월 15일까지 귀사의 답변을 기다리겠습니다.'], ['Als Entschädigung halte ich 400 Euro für angemessen.', '보상으로 400유로가 적절하다고 생각합니다.']] },
    { g: '마무리와 끝인사', items: [['Andernfalls sehe ich mich gezwungen, mich an die Verbraucherzentrale zu wenden.', '그렇지 않으면 소비자 센터에 도움을 청할 수밖에 없습니다.'], ['Ich hoffe auf eine einvernehmliche Lösung.', '원만한 해결을 기대합니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Statt ___ Einzelzimmers erhielt ich ein Dreibettzimmer. (ein)', a: ['eines'], e: 'statt + 2격이에요. 중성 2격은 eines이고 명사에 -s가 붙어요.' },
    { t: 'fill', q: 'Entgegen ___ Zusage gab es kein Freizeitprogramm. (Ihre)', a: ['Ihrer'], e: 'entgegen + 3격이에요. die Zusage의 3격은 Ihrer Zusage예요.' },
    { t: 'mc', q: '광고의 내용을 전하는 격식 있는 문장은?', o: ['In Ihrer Anzeige hieß es, die Gruppen seien klein.', 'In Ihrer Anzeige heißt, die Gruppen sind klein.', 'Ihre Anzeige sagte, die Gruppen klein sind.'], a: 0, e: 'hieß es + 접속법 I로 남의 말을 전해요.' },
    { t: 'fix', q: 'Ich fordere Sie auf, mir 30 Prozent des Preises erstatten.', a: ['Ich fordere Sie auf, mir 30 Prozent des Preises zu erstatten.'], e: 'auffordern 뒤에는 zu + 원형이 와요.' },
    { t: 'mc', q: '알맞은 것은? Die Reise entsprach nicht ___ Anzeige.', o: ['Ihre', 'Ihrer', 'Ihren'], a: 1, e: 'entsprechen은 3격과 함께 써요.' },
    { t: 'fill', q: 'Andernfalls sehe ich mich ___, mich an die Verbraucherzentrale zu wenden. (zwingen, 과거분사)', a: ['gezwungen'], e: 'sich gezwungen sehen, … zu + 원형은 「~할 수밖에 없다」예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben aufgrund der folgenden Anzeige eine Sprachreise gebucht. Nach der Reise sind Sie sehr unzufrieden, weil vieles nicht der Anzeige entsprach.',
    brief: 'Deutsch lernen in Freiburg!\nZwei Wochen Intensivkurs in kleinen Gruppen (max. 8 Personen)\nUnterkunft im Einzelzimmer bei Gastfamilien\nJeden Nachmittag Freizeitprogramm mit Betreuung\nSprachreisen Sonnenschein',
    punkte: ['Grund für Ihr Schreiben', 'Was war anders als in der Anzeige? (mindestens zwei Punkte)', 'Welche Folgen hatte das für Sie?', 'Was erwarten Sie vom Veranstalter?'],
    close: 'Schreiben Sie einen Beschwerdebrief an den Veranstalter (etwa 140–180 Wörter). Vergessen Sie nicht Betreff, Anrede und Gruß.',
    ko: {
      lead: '다음 광고를 보고 어학연수를 예약했어요. 그런데 많은 것이 광고와 달라서 연수를 마친 뒤 무척 불만이에요.',
      brief: '프라이부르크에서 독일어를 배우세요!\n2주 집중 과정, 소규모 반(최대 8명)\n홈스테이 가정의 1인실\n매일 오후 지도 교사와 함께하는 여가 프로그램\n조넨샤인 어학연수',
      punkte: ['편지를 쓰는 이유', '광고와 무엇이 달랐나요? (두 가지 이상)', '그 때문에 어떤 일이 생겼나요?', '주최 회사에 무엇을 기대하나요?'],
      close: '주최 회사에 항의 편지를 쓰세요(140–180단어 정도). 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목에 무엇에 대한 항의인지 썼어요.', '언제 어떤 연수에 참가했는지 썼어요.', '광고의 약속과 실제를 두 가지 이상 짝지어 썼어요.', '그 때문에 생긴 결과를 썼어요.', '요구를 숫자로 분명히 썼어요.', '답변 기한을 썼어요.', '정중한 말투를 끝까지 지켰어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Beschwerde über die Sprachreise nach Freiburg (Buchungsnummer 7731)',
      'Sehr geehrte Damen und Herren,',
      'vom 4. bis 17. August habe ich an Ihrer Sprachreise nach Freiburg teilgenommen. Leider entsprach die Reise in mehreren Punkten nicht Ihrer Anzeige, weshalb ich mich hiermit bei Ihnen beschwere.',
      'Dort hieß es, die Gruppen bestünden aus höchstens acht Personen. Tatsächlich saßen wir zu sechzehnt im Unterricht, sodass jeder nur selten zu Wort kam. Statt eines Einzelzimmers erhielt ich zudem ein Dreibettzimmer, in dem konzentriertes Lernen unmöglich war. Entgegen Ihrer Zusage fand außerdem nur an drei Nachmittagen ein Freizeitprogramm statt.',
      'Unter diesen Umständen konnte ich meine Sprachkenntnisse kaum verbessern, obwohl ich für einen Intensivkurs bezahlt hatte.',
      'Ich fordere Sie daher auf, mir 30 Prozent des Reisepreises zu erstatten, und erwarte Ihre Stellungnahme bis zum 15. September. Andernfalls sehe ich mich gezwungen, mich an die Verbraucherzentrale zu wenden.',
      'Mit freundlichen Grüßen\nJunho Shin'
    ],
    ko: [
      '프라이부르크 어학연수에 대한 항의(예약 번호 7731)',
      '담당자님께,',
      '저는 8월 4일부터 17일까지 귀사의 프라이부르크 어학연수에 참가했습니다. 유감스럽게도 연수는 여러 점에서 귀사의 광고와 달랐기에 이 편지로 귀사에 항의합니다.',
      '광고에는 한 반이 최대 여덟 명이라고 되어 있었습니다. 실제로는 열여섯 명이 함께 수업을 들어서 각자 말할 기회가 드물었습니다. 또한 1인실 대신 3인실을 받아 집중해서 공부할 수 없었습니다. 게다가 귀사의 약속과 달리 여가 프로그램은 사흘 오후에만 있었습니다.',
      '집중 과정의 비용을 냈는데도 이런 상황에서는 언어 실력을 거의 늘릴 수 없었습니다.',
      '그러므로 연수 비용의 30퍼센트를 돌려주시기를 요구하며, 9월 15일까지 귀사의 답변을 기다리겠습니다. 그렇지 않으면 소비자 센터에 도움을 청할 수밖에 없습니다.',
      '안녕히 계십시오.\n신준호 드림'
    ],
    notes: [
      { de: 'Leider entsprach die Reise in mehreren Punkten nicht Ihrer Anzeige, weshalb …', ko: 'entsprechen + 3격이에요. weshalb(그래서)로 편지를 쓰는 이유를 이었어요. 동사는 맨 끝이에요.' },
      { de: 'Dort hieß es, die Gruppen bestünden aus höchstens acht Personen.', ko: '광고의 내용을 접속법으로 전했어요. bestehen의 접속법 I이 직설법과 같아서 접속법 II bestünden을 썼어요.' },
      { de: 'Tatsächlich saßen wir zu sechzehnt im Unterricht, sodass …', ko: 'Tatsächlich로 실제를 대비했어요. zu sechzehnt는 「열여섯 명이서」, sodass는 결과를 나타내요.' },
      { de: 'Statt eines Einzelzimmers … / Entgegen Ihrer Zusage …', ko: 'statt + 2격, entgegen + 3격으로 약속과 실제를 짧게 대비했어요.' },
      { de: '…, obwohl ich für einen Intensivkurs bezahlt hatte.', ko: '연수보다 먼저 일어난 일이라 과거완료(hatte bezahlt)를 썼어요.' },
      { de: 'Ich fordere Sie daher auf, mir 30 Prozent des Reisepreises zu erstatten', ko: '요구를 숫자로 밝혔어요. auffordern + zu 원형, des Reisepreises는 2격이에요.' }
    ]
  }
},
{
  id: 'b2-09', level: 'B2', no: 9,
  title: 'Eine Grafik beschreiben: Nachrichten', titleKo: '그래프를 설명하고 내 생각 쓰기',
  type: 'Grafikbeschreibung', typeKo: '그래프 설명',
  exam: 'B2 수업과 대학 준비 과정에서 쓰는 그래프 설명 유형 · C1 그래프 설명의 앞 단계',
  time: 30, words: [130, 170],
  intro: '막대그래프를 보고 주제, 중요한 수치, 변화를 설명한 뒤 내 경험과 생각을 덧붙여요. 수치를 말하는 여러 표현과 변화를 나타내는 동사를 익혀요.',
  goals: ['그래프의 주제와 출처를 첫 문단에서 소개해요', 'steigen, sinken, sich verdoppeln과 von … auf …를 바르게 써요', '모든 수치를 옮기지 않고 눈에 띄는 것만 골라 써요'],
  aufbau: [
    { de: 'Einleitung', ko: '도입: 주제와 출처', ex: 'Die Grafik zeigt, woher die Menschen in Deutschland ihre Nachrichten beziehen.' },
    { de: 'Wichtigste Ergebnisse', ko: '가장 중요한 결과', ex: 'Am deutlichsten ist die Veränderung bei den Nachrichten-Apps.' },
    { de: 'Weitere Entwicklungen', ko: '그 밖의 변화', ex: 'Dagegen ist der Anteil der gedruckten Zeitung … gesunken.' },
    { de: 'Eigene Erfahrung', ko: '내 경험', ex: 'Diese Entwicklung kann ich aus eigener Erfahrung bestätigen.' },
    { de: 'Bewertung', ko: '내 생각', ex: 'Meiner Meinung nach hat diese Entwicklung Vor- und Nachteile.' }
  ],
  tipps: [
    '변화의 크기는 um, 도착점은 auf로 말해요. von 12 auf 35 Prozent steigen / um 23 Prozentpunkte steigen',
    '숫자를 문장마다 바꿔 표현해요. 41 Prozent → gut 40 Prozent, vier von zehn Befragten, fast die Hälfte',
    '수치 네 개를 모두 쓰지 마세요. 가장 큰 변화와 가장 작은 변화를 골라 쓰면 돼요.',
    '지난 변화는 현재완료(ist gestiegen, ist gesunken)로 써요. steigen과 sinken은 sein과 함께 써요.'
  ],
  fehler: [
    { f: 'Der Anteil hat von 12 auf 35 Prozent gestiegen.', r: 'Der Anteil ist von 12 auf 35 Prozent gestiegen.', e: 'steigen과 sinken은 sein과 함께 현재완료를 만들어요.' },
    { f: 'Der Anteil ist auf 23 Prozentpunkte gestiegen.', r: 'Der Anteil ist um 23 Prozentpunkte gestiegen.', e: '변화의 크기는 um, 도착한 값은 auf로 말해요.' },
    { f: 'Die Grafik zeigt, woher beziehen die Menschen ihre Nachrichten.', r: 'Die Grafik zeigt, woher die Menschen ihre Nachrichten beziehen.', e: '간접의문문에서는 동사가 맨 끝에 와요.' },
    { f: 'Die Zahl der Zeitungsleser sind gesunken.', r: 'Die Zahl der Zeitungsleser ist gesunken.', e: '주어는 단수 die Zahl이에요. 동사도 단수로 써요.' }
  ],
  redemittel: [
    { g: '그래프 소개하기', items: [['Die Grafik zeigt, woher die Menschen ihre Nachrichten beziehen.', '이 그래프는 사람들이 뉴스를 어디에서 얻는지 보여 줘요.'], ['Die Angaben erfolgen in Prozent.', '수치는 퍼센트로 표시되어 있어요.'], ['Verglichen werden die Jahre 2015 und 2025.', '2015년과 2025년을 비교하고 있어요.'], ['Die Daten stammen aus einer Umfrage.', '자료는 설문 조사에서 나왔어요.']] },
    { g: '수치 말하기', items: [['Der Anteil liegt bei 38 Prozent.', '비율은 38퍼센트예요.'], ['gut ein Drittel / fast die Hälfte', '3분의 1 남짓 / 거의 절반'], ['vier von zehn Befragten', '응답자 열 명 가운데 네 명'], ['An erster Stelle steht das Fernsehen.', '1위는 텔레비전이에요.']] },
    { g: '변화 말하기', items: [['Der Anteil ist von 12 auf 35 Prozent gestiegen.', '비율이 12퍼센트에서 35퍼센트로 올랐어요.'], ['Der Anteil hat sich fast verdreifacht.', '비율이 거의 세 배가 됐어요.'], ['Der Anteil ist um 19 Prozentpunkte gesunken.', '비율이 19퍼센트포인트 내렸어요.'], ['Der Wert hat sich fast halbiert.', '값이 거의 절반으로 줄었어요.'], ['Das Fernsehen hat nur leicht verloren.', '텔레비전은 조금만 줄었어요.']] },
    { g: '비교하고 강조하기', items: [['Am deutlichsten ist die Veränderung bei …', '변화가 가장 뚜렷한 것은 …예요.'], ['Dagegen … / Im Gegensatz dazu …', '반면 …'], ['Auffällig ist, dass …', '눈에 띄는 것은 …라는 점이에요.']] },
    { g: '내 경험과 생각 말하기', items: [['Diese Entwicklung kann ich aus eigener Erfahrung bestätigen.', '이 변화는 제 경험으로도 확인할 수 있어요.'], ['Ich selbst lese Nachrichten fast nur noch auf dem Handy.', '저도 뉴스를 거의 휴대폰으로만 읽어요.'], ['Meiner Meinung nach hat diese Entwicklung Vor- und Nachteile.', '제 생각에 이 변화에는 좋은 점과 나쁜 점이 다 있어요.']] }
  ],
  uebung: [
    { t: 'mc', q: '알맞은 것은? Der Anteil ___ von 12 auf 35 Prozent gestiegen.', o: ['hat', 'ist', 'wird'], a: 1, e: 'steigen은 sein과 함께 현재완료를 만들어요.' },
    { t: 'fill', q: 'Der Anteil ist ___ 23 Prozentpunkte gestiegen.', a: ['um'], e: '얼마만큼 변했는지는 um으로 말해요.' },
    { t: 'fill', q: 'Der Anteil ist von 41 ___ 22 Prozent gesunken.', a: ['auf'], e: '도착한 값은 auf로 말해요. von … auf …' },
    { t: 'fix', q: 'Die Grafik zeigt, woher beziehen die Menschen ihre Nachrichten.', a: ['Die Grafik zeigt, woher die Menschen ihre Nachrichten beziehen.'], e: '간접의문문에서는 동사가 맨 끝에 와요.' },
    { t: 'mc', q: '「41 Prozent」를 다르게 말한 것으로 알맞은 것은?', o: ['knapp ein Viertel', 'gut 40 Prozent', 'mehr als die Hälfte'], a: 1, e: 'gut은 「~남짓」, knapp은 「~에 조금 못 미치는」이에요.' },
    { t: 'fill', q: 'Der Anteil der Apps hat ___ fast verdreifacht.', a: ['sich'], e: 'sich verdoppeln, sich verdreifachen, sich halbieren은 재귀동사예요.' }
  ],
  aufgabe: {
    lead: 'Die Grafik zeigt, welche Medien die Menschen in Deutschland in den Jahren 2015 und 2025 regelmäßig genutzt haben, um sich über Nachrichten zu informieren. Mehrere Antworten waren möglich.',
    chart: {
      title: 'Woher kommen die Nachrichten?',
      unit: 'Angaben in Prozent, Mehrfachnennungen möglich',
      source: 'Quelle: Umfrage zur Mediennutzung (Beispieldaten für den Unterricht)',
      series: ['2015', '2025'],
      rows: [
        { label: 'Fernsehen', ko: '텔레비전', v: [46, 38] },
        { label: 'Gedruckte Zeitung', ko: '종이 신문', v: [41, 22] },
        { label: 'Nachrichten-Apps', ko: '뉴스 앱', v: [12, 35] },
        { label: 'Soziale Medien', ko: '소셜 미디어', v: [9, 28] }
      ]
    },
    punkte: ['Beschreiben Sie, was die Grafik zeigt.', 'Nennen Sie die wichtigsten Veränderungen.', 'Berichten Sie, wie Sie selbst sich über Nachrichten informieren.', 'Wie bewerten Sie diese Entwicklung?'],
    close: 'Schreiben Sie etwa 130–170 Wörter.',
    ko: {
      lead: '이 그래프는 독일 사람들이 2015년과 2025년에 뉴스를 얻으려고 어떤 매체를 자주 이용했는지 보여 줘요. 여러 개를 고를 수 있었어요.',
      punkte: ['그래프가 무엇을 보여 주는지 설명하세요.', '가장 중요한 변화를 쓰세요.', '나는 뉴스를 어떻게 얻는지 쓰세요.', '이 변화를 어떻게 생각하나요?'],
      close: '130–170단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문단에서 그래프의 주제를 소개했어요.', '가장 큰 변화를 수치와 함께 썼어요.', '줄어든 항목과 늘어난 항목을 대비했어요.', '수치를 두 가지 이상의 방식으로 표현했어요.', '내 경험을 썼어요.', '이 변화에 대한 내 생각을 썼어요.', 'steigen, sinken을 sein과 함께 썼어요.'],
  muster: {
    de: [
      'Die Grafik zeigt, über welche Medien sich die Menschen in Deutschland in den Jahren 2015 und 2025 über Nachrichten informiert haben. Die Angaben erfolgen in Prozent.',
      'Am deutlichsten ist die Veränderung bei den Nachrichten-Apps: Ihr Anteil hat sich von 12 auf 35 Prozent fast verdreifacht. Auch die sozialen Medien haben stark zugelegt und werden inzwischen von gut einem Viertel der Befragten genutzt. Dagegen ist der Anteil der gedruckten Zeitung von 41 auf 22 Prozent gesunken und hat sich damit fast halbiert. Das Fernsehen steht zwar weiterhin an erster Stelle, hat aber ebenfalls verloren.',
      'Diese Entwicklung kann ich aus eigener Erfahrung bestätigen. Ich selbst lese Nachrichten fast nur noch auf dem Handy, während meine Eltern jeden Abend die Fernsehnachrichten sehen.',
      'Meiner Meinung nach hat diese Entwicklung Vor- und Nachteile. Einerseits ist man schneller informiert, andererseits verbreiten sich in sozialen Medien auch viele falsche Meldungen. Deshalb sollte man immer prüfen, woher eine Nachricht stammt.'
    ],
    ko: [
      '이 그래프는 독일 사람들이 2015년과 2025년에 어떤 매체로 뉴스를 접했는지 보여 줘요. 수치는 퍼센트로 표시되어 있어요.',
      '변화가 가장 뚜렷한 것은 뉴스 앱이에요. 비율이 12퍼센트에서 35퍼센트로 거의 세 배가 됐어요. 소셜 미디어도 크게 늘어 이제 응답자의 4분의 1 남짓이 이용해요. 반면 종이 신문의 비율은 41퍼센트에서 22퍼센트로 내려 거의 절반이 됐어요. 텔레비전은 여전히 1위이지만 역시 줄었어요.',
      '이 변화는 제 경험으로도 확인할 수 있어요. 저도 뉴스를 거의 휴대폰으로만 읽고, 부모님은 매일 저녁 텔레비전 뉴스를 보세요.',
      '제 생각에 이 변화에는 좋은 점과 나쁜 점이 다 있어요. 한편으로는 소식을 더 빨리 알 수 있지만, 다른 한편으로는 소셜 미디어에서 잘못된 소식도 많이 퍼져요. 그래서 뉴스가 어디에서 나왔는지 늘 확인해야 해요.'
    ],
    notes: [
      { de: 'Die Grafik zeigt, über welche Medien sich die Menschen … informiert haben.', ko: '간접의문문으로 그래프의 주제를 소개했어요. 과제의 문장을 그대로 베끼지 않고 바꿔 썼어요.' },
      { de: 'Ihr Anteil hat sich von 12 auf 35 Prozent fast verdreifacht.', ko: 'von … auf …로 처음과 끝 값을, sich verdreifachen으로 변화의 크기를 말했어요.' },
      { de: '… werden inzwischen von gut einem Viertel der Befragten genutzt.', ko: '28퍼센트를 「4분의 1 남짓」으로 바꿔 표현했어요. 수동태 + von + 3격이에요.' },
      { de: 'Dagegen ist der Anteil … gesunken und hat sich damit fast halbiert.', ko: 'Dagegen으로 줄어든 항목을 대비했어요. sinken은 sein, sich halbieren은 haben과 써요.' },
      { de: 'Das Fernsehen steht zwar weiterhin an erster Stelle, hat aber ebenfalls verloren.', ko: 'zwar … aber로 「1위이긴 하지만 줄었다」를 한 문장에 담았어요.' },
      { de: 'Einerseits …, andererseits …', ko: '좋은 점과 나쁜 점을 한 문장으로 견주는 짝이에요. 둘 다 뒤에 동사가 바로 와요.' }
    ]
  }
},
{
  id: 'b2-10', level: 'B2', no: 10,
  title: 'Einen Vertrag kündigen', titleKo: '계약 해지 통지서 쓰기',
  type: 'Kündigungsschreiben', typeKo: '해지 통지서',
  exam: '독일 생활에서 실제로 쓰는 해지 통지서(Kündigung) · 헬스장, 휴대폰, 보험 계약에 그대로 쓸 수 있는 형식',
  time: 20, words: [90, 130],
  intro: '헬스장 회원 계약을 해지하는 통지서를 써요. 독일에서는 계약을 글로 해지해야 하는 경우가 많아요. 짧지만 빠지면 안 되는 내용과 굳어진 표현을 익혀요.',
  goals: ['제목에 무엇을 해지하는지와 회원 번호를 써요', 'hiermit kündige ich … fristgerecht zum …를 정확하게 써요', '해지 확인서를 요청하고 자동이체 동의를 철회해요'],
  aufbau: [
    { de: 'Betreff', ko: '제목', ex: 'Kündigung meiner Mitgliedschaft, Mitgliedsnummer 20417' },
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Damen und Herren,' },
    { de: 'Kündigung', ko: '해지 선언', ex: 'hiermit kündige ich meine Mitgliedschaft fristgerecht zum 30. Juni.' },
    { de: 'Begründung', ko: '이유 (쓰지 않아도 됨)', ex: 'Grund dafür ist mein beruflich bedingter Umzug nach München.' },
    { de: 'Lastschrift', ko: '자동이체', ex: 'Zugleich widerrufe ich die Ihnen erteilte Einzugsermächtigung zum Vertragsende.' },
    { de: 'Bitte um Bestätigung', ko: '확인서 요청', ex: 'Bitte bestätigen Sie mir die Kündigung schriftlich.' },
    { de: 'Gruß', ko: '끝인사', ex: 'Mit freundlichen Grüßen' }
  ],
  tipps: [
    '해지 통지서는 짧을수록 좋아요. 감정이나 긴 설명은 쓰지 않아요.',
    '날짜를 모를 때는 zum nächstmöglichen Zeitpunkt(가능한 가장 빠른 시점에)를 덧붙여요.',
    '이유는 쓰지 않아도 되지만, 이사처럼 계약 기간보다 일찍 해지하려는 사정이 있으면 꼭 써요.',
    '해지 확인서와 계약이 끝나는 날짜를 글로 받아 두면 나중에 다툼이 없어요.'
  ],
  fehler: [
    { f: 'Hiermit ich kündige meine Mitgliedschaft.', r: 'Hiermit kündige ich meine Mitgliedschaft.', e: 'hiermit가 첫 자리에 오면 동사가 바로 뒤에 와요.' },
    { f: 'Ich kündige meine Mitgliedschaft am 30. Juni.', r: 'Ich kündige meine Mitgliedschaft zum 30. Juni.', e: '계약이 끝나는 날짜는 zum으로 말해요. am 30. Juni는 그날 통지한다는 뜻이 돼요.' },
    { f: 'Bitte bestätigen Sie mich die Kündigung.', r: 'Bitte bestätigen Sie mir die Kündigung.', e: 'jemandem(3격) etwas(4격) bestätigen이에요.' },
    { f: 'Ich kündige wegen meinem Umzug nach München.', r: 'Ich kündige wegen meines Umzugs nach München.', e: '격식 있는 글에서 wegen 뒤는 2격이에요.' }
  ],
  redemittel: [
    { g: '해지 선언하기', items: [['Hiermit kündige ich meine Mitgliedschaft fristgerecht zum 30. Juni.', '이 편지로 제 회원 계약을 기한에 맞춰 6월 30일 자로 해지합니다.'], ['…, hilfsweise zum nächstmöglichen Zeitpunkt.', '그것이 안 되면 가능한 가장 빠른 시점에 해지합니다.'], ['Hiermit kündige ich den oben genannten Vertrag.', '이 편지로 위에 적은 계약을 해지합니다.']] },
    { g: '이유 말하기', items: [['Grund dafür ist mein beruflich bedingter Umzug nach München.', '이유는 직장 때문에 뮌헨으로 이사하기 때문입니다.'], ['Da es an meinem neuen Wohnort kein Studio Ihrer Kette gibt, bitte ich um eine vorzeitige Beendigung des Vertrags.', '새로 살 곳에 귀사의 지점이 없으므로 계약을 일찍 끝내 주시기를 부탁드립니다.'], ['Eine Meldebescheinigung reiche ich gern nach.', '거주 등록 확인서는 나중에 기꺼이 내겠습니다.']] },
    { g: '자동이체 철회하기', items: [['Zugleich widerrufe ich die Ihnen erteilte Einzugsermächtigung zum Vertragsende.', '아울러 귀사에 드린 자동이체 동의를 계약 종료일 자로 철회합니다.'], ['Bitte buchen Sie nach diesem Datum keine Beiträge mehr ab.', '이 날짜 이후로는 회비를 인출하지 마시기 바랍니다.']] },
    { g: '확인서 요청하기', items: [['Bitte bestätigen Sie mir die Kündigung schriftlich.', '해지를 서면으로 확인해 주시기 바랍니다.'], ['Bitte teilen Sie mir das genaue Datum des Vertragsendes mit.', '계약이 끝나는 정확한 날짜를 알려 주시기 바랍니다.'], ['Vielen Dank im Voraus.', '미리 감사드립니다.']] },
    { g: '끝인사', items: [['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fill', q: 'Hiermit kündige ich meine Mitgliedschaft ___ 30. Juni.', a: ['zum'], e: '계약이 끝나는 날짜는 zum + 날짜로 말해요.' },
    { t: 'mc', q: '「기한에 맞춰」를 뜻하는 말은?', o: ['fristlos', 'fristgerecht', 'vorzeitig'], a: 1, e: 'fristgerecht는 「해지 기한을 지켜서」, fristlos는 「기한 없이 즉시」, vorzeitig는 「기간보다 일찍」이에요.' },
    { t: 'fix', q: 'Hiermit ich kündige den Vertrag.', a: ['Hiermit kündige ich den Vertrag.'], e: 'hiermit 바로 뒤에 동사가 와요.' },
    { t: 'mc', q: '알맞은 것은? Bitte bestätigen Sie ___ die Kündigung schriftlich.', o: ['mich', 'mir', 'ich'], a: 1, e: '「나에게 확인해 주다」는 3격 mir예요.' },
    { t: 'fill', q: 'Ich kündige wegen ___ Umzugs nach München. (mein)', a: ['meines'], e: 'wegen + 2격이에요. 남성 2격은 meines이고 명사에 -s가 붙어요.' },
    { t: 'fill', q: 'Zugleich ___ ich die Einzugsermächtigung. (widerrufen)', a: ['widerrufe'], e: 'widerrufen은 비분리동사예요. 앞부분이 떨어지지 않아요.' }
  ],
  aufgabe: {
    lead: 'Sie sind seit zwei Jahren Mitglied im Fitnessstudio „FitPlus“ in Köln. Weil Sie aus beruflichen Gründen nach München ziehen, möchten Sie den Vertrag beenden. Schreiben Sie eine Kündigung.',
    punkte: ['Kündigen Sie den Vertrag und nennen Sie ein Datum.', 'Begründen Sie die Kündigung.', 'Klären Sie die Zahlung der Beiträge.', 'Bitten Sie um eine schriftliche Bestätigung.'],
    close: 'Schreiben Sie etwa 90–130 Wörter. Vergessen Sie nicht Betreff, Anrede und Gruß.',
    ko: {
      lead: '쾰른의 헬스장 「FitPlus」에 2년 전부터 다니고 있어요. 직장 때문에 뮌헨으로 이사하게 되어 계약을 끝내려고 해요. 해지 통지서를 쓰세요.',
      punkte: ['계약을 해지하고 날짜를 밝히세요.', '해지하는 이유를 쓰세요.', '회비 납부를 정리하세요.', '서면 확인을 요청하세요.'],
      close: '90–130단어 정도로 쓰세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목에 Kündigung과 회원 번호를 썼어요.', 'Hiermit kündige ich …로 해지를 분명히 선언했어요.', '계약이 끝나는 날짜를 zum으로 썼어요.', '이유를 한두 문장으로 썼어요.', '자동이체에 대해 썼어요.', '서면 확인을 요청했어요.', '감정적인 표현 없이 짧게 썼어요.', 'Mit freundlichen Grüßen과 내 이름으로 끝냈어요.'],
  muster: {
    de: [
      'Kündigung meiner Mitgliedschaft, Mitgliedsnummer 20417',
      'Sehr geehrte Damen und Herren,',
      'hiermit kündige ich meine Mitgliedschaft in Ihrem Studio fristgerecht zum 30. Juni, hilfsweise zum nächstmöglichen Zeitpunkt.',
      'Grund dafür ist mein beruflich bedingter Umzug nach München. Da es an meinem neuen Wohnort kein Studio Ihrer Kette gibt, kann ich Ihr Angebot künftig nicht mehr nutzen. Eine Meldebescheinigung reiche ich Ihnen gern nach.',
      'Zugleich widerrufe ich die Ihnen erteilte Einzugsermächtigung zum Vertragsende. Bitte buchen Sie nach diesem Datum keine Beiträge mehr von meinem Konto ab.',
      'Bitte bestätigen Sie mir den Eingang dieses Schreibens sowie das genaue Datum des Vertragsendes schriftlich.',
      'Vielen Dank im Voraus.',
      'Mit freundlichen Grüßen\nMinseo Kwon'
    ],
    ko: [
      '회원 계약 해지, 회원 번호 20417',
      '담당자님께,',
      '이 편지로 귀 지점의 제 회원 계약을 기한에 맞춰 6월 30일 자로, 그것이 안 되면 가능한 가장 빠른 시점에 해지합니다.',
      '이유는 직장 때문에 뮌헨으로 이사하기 때문입니다. 새로 살 곳에 귀사의 지점이 없어 앞으로는 시설을 이용할 수 없습니다. 거주 등록 확인서는 나중에 기꺼이 내겠습니다.',
      '아울러 귀사에 드린 자동이체 동의를 계약 종료일 자로 철회합니다. 이 날짜 이후로는 제 계좌에서 회비를 인출하지 마시기 바랍니다.',
      '이 편지를 받으셨다는 것과 계약이 끝나는 정확한 날짜를 서면으로 확인해 주시기 바랍니다.',
      '미리 감사드립니다.',
      '안녕히 계십시오.\n권민서 드림'
    ],
    notes: [
      { de: 'hiermit kündige ich … fristgerecht zum 30. Juni, hilfsweise zum nächstmöglichen Zeitpunkt.', ko: '해지 통지서의 굳어진 문장이에요. hilfsweise 뒤의 말로 날짜가 틀렸을 때를 대비해요.' },
      { de: 'mein beruflich bedingter Umzug', ko: 'beruflich bedingt는 「직장 때문에 생긴」이에요. 과거분사가 형용사로 쓰였어요.' },
      { de: 'die Ihnen erteilte Einzugsermächtigung', ko: '분사 구문이에요. 「귀사에 드린 자동이체 동의」. 관계문 die ich Ihnen erteilt habe를 줄인 꼴이에요.' },
      { de: 'Bitte buchen Sie … keine Beiträge mehr von meinem Konto ab.', ko: 'abbuchen은 분리동사예요. kein … mehr는 「더는 ~않다」.' },
      { de: 'Bitte bestätigen Sie mir den Eingang dieses Schreibens … schriftlich.', ko: 'jemandem etwas bestätigen이에요. dieses Schreibens는 2격이에요.' }
    ]
  }
},
{
  id: 'b2-11', level: 'B2', no: 11,
  title: 'Forumsbeitrag: Ein soziales Pflichtjahr für alle?', titleKo: '포럼에 의견 글 쓰기: 의무 사회봉사',
  type: 'Forumsbeitrag', typeKo: '의견 글',
  exam: 'Goethe-Zertifikat B2 쓰기 Teil 1(포럼 글) 유형',
  time: 30, words: [140, 180],
  intro: '학교를 마친 젊은이 모두가 1년 동안 병원, 요양원, 환경 단체 등에서 의무로 일해야 하는지에 대한 포럼 글을 써요. 의견, 근거, 반대 의견에 대한 반박, 대안 제안까지 네 가지 요구 사항을 모두 다루면서 근거를 구체적인 예로 뒷받침하는 연습을 해요.',
  goals: ['zwar … aber, einerseits … andererseits로 양쪽을 견줘요', '근거를 구체적인 예로 뒷받침해요(etwa, beispielsweise)', '반대 의견을 인정한 뒤 반박하고 대안을 제안해요'],
  aufbau: [
    { de: 'Einstieg und Position', ko: '도입과 입장', ex: 'Ob ein soziales Pflichtjahr sinnvoll ist, wird gerade heiß diskutiert. Ich sehe die Idee eher skeptisch.' },
    { de: 'Argument 1 mit Beispiel', ko: '근거 1과 예', ex: 'Zwar können junge Menschen dabei wichtige Erfahrungen sammeln, aber …' },
    { de: 'Argument 2', ko: '근거 2', ex: 'Hinzu kommt, dass …' },
    { de: 'Gegenargument und Reaktion', ko: '반대 의견과 반박', ex: 'Befürworter weisen darauf hin, dass … Das stimmt, allerdings …' },
    { de: 'Vorschlag', ko: '대안 제안', ex: 'Sinnvoller wäre es, freiwillige Dienste attraktiver zu machen, etwa durch …' },
    { de: 'Fazit', ko: '결론', ex: 'Alles in allem …' }
  ],
  tipps: [
    '과제의 요구 사항 네 개를 문단 네 개로 나눠 쓰면 빠뜨리지 않아요.',
    '근거마다 예를 하나씩 붙여요. 「도움이 된다」보다 「요양원에서 일하면 노인 돌봄이 얼마나 힘든지 알게 된다」가 B2다운 근거예요.',
    '반대 의견은 먼저 인정하고(Das stimmt zwar, …) 그다음 반박해요(…, allerdings …).',
    'Pflicht(의무)와 freiwillig(자발적인)를 짝지어 쓰면 논점이 또렷해져요.'
  ],
  fehler: [
    { f: 'Zwar junge Menschen sammeln Erfahrungen, aber …', r: 'Zwar sammeln junge Menschen Erfahrungen, aber …', e: 'zwar가 첫 자리에 오면 동사가 바로 뒤에 와요.' },
    { f: 'Ich bin gegen dem Pflichtjahr.', r: 'Ich bin gegen das Pflichtjahr.', e: 'gegen은 4격 전치사예요.' },
    { f: 'Befürworter weisen darauf hin, dass das Pflichtjahr stärkt den Zusammenhalt.', r: 'Befürworter weisen darauf hin, dass das Pflichtjahr den Zusammenhalt stärkt.', e: 'dass 문장에서 동사 stärkt는 맨 끝에 와요.' },
    { f: 'Es wäre sinnvoller, wenn man freiwillige Dienste attraktiver machen.', r: 'Es wäre sinnvoller, freiwillige Dienste attraktiver zu machen.', e: 'wenn 문장에는 주어에 맞는 동사가 필요해요. 주어 없이 쓰려면 zu 부정사로 바꿔요.' }
  ],
  redemittel: [
    { g: '도입과 입장', items: [['Ob …, wird zurzeit heiß diskutiert.', '…인지가 요즘 뜨겁게 논의되고 있어요.'], ['Ich sehe die Idee eher skeptisch.', '저는 이 생각을 다소 회의적으로 봐요.'], ['Ich halte ein Pflichtjahr für (nicht) sinnvoll.', '저는 의무 복무 1년이 의미 있다고(없다고) 봐요.']] },
    { g: '근거와 예', items: [['Zwar …, aber …', '…하기는 하지만 …'], ['Hinzu kommt, dass …', '게다가 …'], ['Wer etwa in einem Pflegeheim arbeitet, erlebt …', '예를 들어 요양원에서 일하는 사람은 …을 겪어요.'], ['Das zeigt sich beispielsweise daran, dass …', '그것은 예를 들어 …에서 드러나요.']] },
    { g: '반대 의견과 반박', items: [['Befürworter weisen darauf hin, dass …', '찬성하는 사람들은 …라는 점을 지적해요.'], ['Das stimmt zwar, allerdings …', '그 말이 맞기는 하지만 …'], ['Dabei wird jedoch übersehen, dass …', '하지만 그때 …라는 점이 간과돼요.']] },
    { g: '제안', items: [['Sinnvoller wäre es, … zu …', '…하는 편이 더 의미 있을 거예요.'], ['etwa durch eine bessere Bezahlung', '예를 들어 더 나은 보수를 통해'], ['Man könnte zum Beispiel …', '예를 들어 …할 수 있을 거예요.']] },
    { g: '결론', items: [['Alles in allem …', '모든 것을 종합하면 …'], ['Aus diesen Gründen spreche ich mich gegen … aus.', '이런 이유로 저는 …에 반대해요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Zwar junge Menschen sammeln wichtige Erfahrungen, aber sie verlieren ein Jahr.', a: ['Zwar sammeln junge Menschen wichtige Erfahrungen, aber sie verlieren ein Jahr.'], e: 'zwar 뒤에 동사 sammeln이 바로 와요.' },
    { t: 'mc', q: 'Ich bin gegen ___ Pflichtjahr.', o: ['dem', 'das', 'des'], a: 1, e: 'gegen + 4격, 중성이라 das예요.' },
    { t: 'fill', q: 'Befürworter weisen ___ hin, dass das Jahr den Zusammenhalt stärkt.', a: ['darauf'], e: 'auf etwas hinweisen → darauf hinweisen, dass …예요.' },
    { t: 'mc', q: '반대 의견을 인정한 뒤 반박을 시작하는 말은?', o: ['Das stimmt zwar, allerdings …', 'Erstens …', 'Deshalb bin ich dafür.'], a: 0, e: '먼저 인정하고 allerdings로 반박을 이어요.' },
    { t: 'fill', q: 'Dabei wird jedoch ___, dass viele junge Menschen schon jobben müssen. (übersehen)', a: ['übersehen'], e: '수동태 wird + 과거분사예요. übersehen의 과거분사는 원형과 같아요.' },
    { t: 'fix', q: 'Es wäre sinnvoller, wenn man freiwillige Dienste attraktiver machen.', a: ['Es wäre sinnvoller, freiwillige Dienste attraktiver zu machen.', 'Es wäre sinnvoller, wenn man freiwillige Dienste attraktiver machen würde.', 'Es wäre sinnvoller, wenn man freiwillige Dienste attraktiver machte.'], e: '주어 없이 쓰려면 zu 부정사, wenn을 쓰려면 주어에 맞는 동사가 필요해요.' }
  ],
  aufgabe: {
    lead: 'In einem Online-Forum wird diskutiert: „Sollen alle jungen Menschen nach der Schule ein soziales Pflichtjahr machen – zum Beispiel im Krankenhaus, im Altenheim oder im Umweltschutz?“ Schreiben Sie einen Beitrag.',
    punkte: ['Äußern Sie Ihre Meinung zu einem sozialen Pflichtjahr.', 'Nennen Sie Gründe für Ihre Meinung.', 'Nennen Sie ein Argument der Gegenseite und reagieren Sie darauf.', 'Machen Sie einen anderen Vorschlag, wie man junge Menschen für soziales Engagement gewinnen kann.'],
    close: 'Schreiben Sie etwa 150 Wörter.',
    ko: {
      lead: '온라인 포럼에서 「모든 젊은이가 학교를 마친 뒤 1년 동안 병원, 요양원, 환경 보호 단체 같은 곳에서 의무로 사회봉사를 해야 할까요?」를 두고 토론하고 있어요. 글을 쓰세요.',
      punkte: ['의무 사회봉사에 대한 내 의견을 밝히세요.', '의견의 근거를 쓰세요.', '반대쪽 논거를 하나 들고 반박하세요.', '젊은이들이 사회 활동에 참여하게 할 다른 방법을 제안하세요.'],
      close: '150단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문단에서 입장을 밝혔어요.', '근거를 두 가지 쓰고 예를 붙였어요.', '반대 의견을 인정한 뒤 반박했어요.', '다른 방법을 구체적으로 제안했어요.', 'zwar … aber, hinzu kommt처럼 연결어를 다양하게 썼어요.', '결론으로 글을 마쳤어요.', '140단어 이상 썼어요.'],
  muster: {
    de: [
      'Ob ein soziales Pflichtjahr für alle sinnvoll ist, wird zurzeit heiß diskutiert. Ich sehe die Idee eher skeptisch.',
      'Zwar können junge Menschen dabei wertvolle Erfahrungen sammeln. Wer etwa in einem Altenheim arbeitet, erlebt, wie anstrengend Pflege ist. Aber Hilfe, die erzwungen wird, ist oft keine gute Hilfe. Wer keine Lust hat, wird kaum freundlich mit Kranken oder alten Menschen umgehen. Hinzu kommt, dass viele junge Leute ein Jahr später studieren oder Geld verdienen könnten.',
      'Befürworter weisen darauf hin, dass ein Pflichtjahr den Zusammenhalt in der Gesellschaft stärkt, weil Menschen aus ganz unterschiedlichen Familien zusammenarbeiten. Das stimmt zwar, allerdings lässt sich dieses Ziel auch ohne Zwang erreichen.',
      'Sinnvoller wäre es, freiwillige Dienste attraktiver zu machen, etwa durch eine bessere Bezahlung oder Vorteile bei der Studienplatzvergabe. Auch Schulen könnten schon früher kurze soziale Praktika anbieten. Alles in allem halte ich Anreize für den besseren Weg als eine Pflicht.'
    ],
    ko: [
      '모두를 위한 의무 사회봉사 1년이 의미 있는지가 요즘 뜨겁게 논의되고 있어요. 저는 이 생각을 다소 회의적으로 봐요.',
      '물론 젊은이들은 그 과정에서 값진 경험을 할 수 있어요. 예를 들어 요양원에서 일하는 사람은 돌봄이 얼마나 힘든지 겪게 돼요. 하지만 억지로 하는 도움은 좋은 도움이 아닌 경우가 많아요. 하고 싶지 않은 사람이 환자나 어르신을 친절하게 대하기는 어려워요. 게다가 많은 젊은이가 1년 늦게 대학에 가거나 돈을 벌 수 있는 기회를 놓치게 돼요.',
      '찬성하는 사람들은 서로 아주 다른 가정에서 자란 사람들이 함께 일하기 때문에 의무 복무가 사회의 결속을 강하게 한다고 지적해요. 그 말이 맞기는 하지만, 이 목표는 강제하지 않고도 이룰 수 있어요.',
      '자발적인 봉사를 더 매력 있게 만드는 편이 더 의미 있을 거예요. 예를 들어 보수를 더 주거나 대학 입학 때 혜택을 주는 방법이 있어요. 학교도 더 일찍부터 짧은 사회봉사 실습을 마련할 수 있을 거예요. 모든 것을 종합하면 저는 의무보다 유인책이 더 나은 길이라고 봐요.'
    ],
    notes: [
      { de: 'Ich sehe die Idee eher skeptisch.', ko: '입장을 짧고 분명하게 밝혔어요. eher가 단정을 조금 누그러뜨려요.' },
      { de: 'Wer etwa in einem Altenheim arbeitet, erlebt, …', ko: '근거에 구체적인 예를 붙였어요. wer … 문장이 주어 역할을 해요.' },
      { de: 'Hilfe, die erzwungen wird, …', ko: '관계문 안에 수동태를 넣어 「억지로 하는 도움」을 표현했어요.' },
      { de: 'Das stimmt zwar, allerdings lässt sich …', ko: '상대 논거를 인정한 뒤 sich lassen + 원형으로 반박했어요.' },
      { de: 'etwa durch eine bessere Bezahlung oder …', ko: 'etwa durch로 제안을 구체적으로 만들었어요.' }
    ]
  }
},
{
  id: 'b2-12', level: 'B2', no: 12,
  title: 'Übergabe vor dem Urlaub', titleKo: '휴가 전 동료에게 업무 인계 메일 쓰기',
  type: 'Übergabenachricht', typeKo: '업무 인계 메일',
  exam: 'Goethe-Zertifikat B2 쓰기 Teil 2(직장 메시지)와 비슷한 유형 · 직장에서 실제로 쓰는 메일',
  time: 25, words: [100, 140],
  intro: '휴가를 떠나기 전 내 일을 맡아 줄 동료에게 업무 인계 메일을 써요. 무엇이 끝났고 무엇이 남았는지, 급한 일은 무엇인지, 문제가 생기면 어떻게 하면 되는지를 한눈에 알아보게 정리하는 연습을 해요.',
  goals: ['bereits / noch nicht로 끝난 일과 남은 일을 나눠요', 'bis spätestens, dringend로 우선순위를 분명히 해요', 'Falls …, 조건문으로 문제가 생길 때의 방법을 알려요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Betreff: Übergabe Projekt „Messe Leipzig“ (14.–25. Juli) / Liebe Frau Yilmaz,' },
    { de: 'Anlass und Dank', ko: '용건과 감사', ex: 'vielen Dank, dass Sie mich während meines Urlaubs vertreten.' },
    { de: 'Erledigt', ko: '끝난 일', ex: 'Der Stand ist bereits gebucht, die Flyer sind gedruckt.' },
    { de: 'Offen und dringend', ko: '남은 일과 급한 일', ex: 'Noch offen ist …, das muss bis spätestens 18. Juli …' },
    { de: 'Bei Problemen', ko: '문제가 생기면', ex: 'Falls es Probleme mit der Spedition gibt, wenden Sie sich bitte an …' },
    { de: 'Schluss', ko: '마무리', ex: 'Alle Unterlagen finden Sie im Ordner … Viele Grüße' }
  ],
  tipps: [
    '인계 메일은 읽는 사람이 바로 일을 이어받을 수 있어야 해요. 「끝난 일 → 남은 일 → 문제 생길 때」 순서로 문단을 나눠요.',
    '날짜와 이름, 파일 위치를 구체적으로 써요. 「나중에」보다 「7월 18일까지」가 훨씬 쓸모 있어요.',
    '이미 끝난 일은 상태 수동(ist gebucht, sind gedruckt)으로 간단히 써요.',
    '동료에게 쓰는 메일은 Liebe Frau …, / Viele Grüße 정도의 반격식이 잘 어울려요.'
  ],
  fehler: [
    { f: 'Der Stand ist bereits buchen.', r: 'Der Stand ist bereits gebucht.', e: '「이미 예약된 상태」는 sein + 과거분사예요.' },
    { f: 'Das muss bis spätestens 18. Juli erledigt.', r: 'Das muss bis spätestens 18. Juli erledigt werden.', e: '화법조동사가 있는 수동태는 과거분사 + werden이 끝에 와요.' },
    { f: 'Falls gibt es Probleme, rufen Sie Herrn Lang an.', r: 'Falls es Probleme gibt, rufen Sie Herrn Lang an.', e: 'falls는 종속접속사예요. 동사 gibt가 맨 끝에 와요.' },
    { f: 'Vielen Dank, dass Sie mich während meinem Urlaub vertreten.', r: 'Vielen Dank, dass Sie mich während meines Urlaubs vertreten.', e: '글말에서 während는 2격을 써요.' }
  ],
  redemittel: [
    { g: '용건과 감사', items: [['Vielen Dank, dass Sie mich während meines Urlaubs vertreten.', '휴가 동안 저를 대신해 주셔서 감사합니다.'], ['Hier eine kurze Übersicht über den aktuellen Stand.', '현재 상황을 짧게 정리해 드립니다.']] },
    { g: '끝난 일', items: [['Der Stand ist bereits gebucht.', '부스는 이미 예약되어 있습니다.'], ['Die Flyer sind gedruckt und liegen im Büro.', '전단지는 인쇄되어 사무실에 있습니다.'], ['Mit dem Hotel ist alles geklärt.', '호텔과는 모두 정리되었습니다.']] },
    { g: '남은 일과 급한 일', items: [['Noch offen ist die Bestellung der Getränke.', '음료 주문이 아직 남아 있습니다.'], ['Das muss bis spätestens 18. Juli erledigt werden.', '늦어도 7월 18일까지는 끝내야 합니다.'], ['Besonders dringend ist …', '특히 급한 것은 …입니다.']] },
    { g: '문제가 생기면', items: [['Falls es Probleme gibt, wenden Sie sich bitte an Herrn Lang.', '문제가 생기면 랑 씨에게 연락해 주십시오.'], ['In dringenden Fällen bin ich per SMS erreichbar.', '급한 경우에는 문자로 연락하실 수 있습니다.']] },
    { g: '마무리', items: [['Alle Unterlagen finden Sie im Ordner „Messe 2026“.', '모든 자료는 「Messe 2026」 폴더에 있습니다.'], ['Ab dem 28. Juli bin ich wieder im Büro.', '7월 28일부터 다시 출근합니다.']] }
  ],
  uebung: [
    { t: 'fill', q: 'Der Stand ist bereits ___. (buchen)', a: ['gebucht'], e: '상태 수동은 sein + 과거분사예요.' },
    { t: 'fix', q: 'Das muss bis spätestens 18. Juli erledigt.', a: ['Das muss bis spätestens 18. Juli erledigt werden.'], e: '화법조동사 + 수동태는 「과거분사 + werden」이 끝에 와요.' },
    { t: 'mc', q: '___ es Probleme gibt, wenden Sie sich bitte an Herrn Lang.', o: ['Falls', 'Deshalb', 'Trotzdem'], a: 0, e: 'falls = 「~한 경우에」, 동사 gibt가 끝에 와요.' },
    { t: 'mc', q: 'während meines ___ (der Urlaub)', o: ['Urlaub', 'Urlaubs', 'Urlauben'], a: 1, e: 'während + 2격, 남성 명사에는 -s가 붙어요.' },
    { t: 'fill', q: 'Wenden Sie sich bitte ___ Herrn Lang.', a: ['an'], e: 'sich wenden an + 4격 = ~에게 연락하다예요.' },
    { t: 'mc', q: '「아직 남아 있는 일」을 소개하는 말은?', o: ['Noch offen ist …', 'Bereits erledigt ist …', 'Zum Glück fertig …'], a: 0, e: 'offen = 아직 끝나지 않은이에요.' }
  ],
  aufgabe: {
    lead: 'Sie organisieren in Ihrer Firma den Auftritt auf einer Messe in Leipzig. Vom 14. bis 25. Juli sind Sie im Urlaub. Ihre Kollegin, Frau Yilmaz, übernimmt das Projekt in dieser Zeit. Schreiben Sie ihr eine E-Mail.',
    punkte: ['Danken Sie Frau Yilmaz.', 'Beschreiben Sie, was schon erledigt ist.', 'Erklären Sie, was noch zu tun ist und was besonders dringend ist.', 'Schreiben Sie, was sie bei Problemen tun soll.'],
    close: 'Schreiben Sie etwa 100–140 Wörter.',
    ko: {
      lead: '회사에서 라이프치히 박람회 참가를 준비하고 있어요. 7월 14일부터 25일까지 휴가예요. 그동안 동료 일마즈 씨가 프로젝트를 맡아요. 일마즈 씨에게 메일을 쓰세요.',
      punkte: ['일마즈 씨에게 고맙다고 하세요.', '이미 끝난 일을 설명하세요.', '남은 일과 특히 급한 일을 설명하세요.', '문제가 생기면 어떻게 하면 되는지 쓰세요.'],
      close: '100–140단어 정도로 쓰세요.'
    }
  },
  check: ['제목에 프로젝트와 기간을 썼어요.', '대신해 줘서 고맙다고 했어요.', '끝난 일을 상태 수동으로 정리했어요.', '남은 일과 기한을 구체적으로 썼어요.', '문제가 생길 때 연락할 사람을 썼어요.', '자료가 있는 곳과 복귀 날짜를 썼어요.', 'falls 문장에서 동사가 맨 끝에 있어요.'],
  muster: {
    de: [
      'Betreff: Übergabe Projekt „Messe Leipzig“ (14.–25. Juli)',
      'Liebe Frau Yilmaz,',
      'vielen Dank, dass Sie mich während meines Urlaubs vertreten! Hier eine kurze Übersicht: Der Stand ist bereits gebucht, und die Flyer sind gedruckt. Mit dem Hotel ist ebenfalls alles geklärt.',
      'Noch offen ist die Bestellung der Getränke für unseren Stand. Das muss bis spätestens 18. Juli erledigt werden, sonst bekommen wir keinen Rabatt mehr. Außerdem sollte die Präsentation noch einmal von Herrn Lang geprüft werden.',
      'Falls es Probleme mit der Lieferung gibt, wenden Sie sich bitte direkt an Herrn Lang. In dringenden Fällen bin ich per SMS erreichbar. Alle Unterlagen finden Sie im Ordner „Messe 2026“.',
      'Viele Grüße\nJiwon Park'
    ],
    ko: [
      '제목: 「라이프치히 박람회」 프로젝트 인계 (7월 14–25일)',
      '일마즈 님께,',
      '휴가 동안 저를 대신해 주셔서 감사합니다! 짧게 정리해 드리겠습니다. 부스는 이미 예약되어 있고 전단지도 인쇄되었습니다. 호텔과도 모두 정리되었습니다.',
      '우리 부스에 둘 음료 주문이 아직 남아 있습니다. 늦어도 7월 18일까지 끝내야 하고, 그렇지 않으면 할인을 받을 수 없습니다. 또 발표 자료를 랑 씨가 한 번 더 검토해야 합니다.',
      '배송에 문제가 생기면 랑 씨에게 바로 연락해 주십시오. 급한 경우에는 문자로 저에게 연락하실 수 있습니다. 모든 자료는 「Messe 2026」 폴더에 있습니다.',
      '안녕히 계십시오.\n박지원 드림'
    ],
    notes: [
      { de: 'Hier eine kurze Übersicht:', ko: '동사 없이 쓰는 짧은 안내 문장이에요. 메일에서 정리를 시작할 때 자주 써요.' },
      { de: 'Der Stand ist bereits gebucht, …', ko: '끝난 일은 상태 수동으로 간결하게 썼어요.' },
      { de: '…, sonst bekommen wir keinen Rabatt mehr.', ko: 'sonst(그렇지 않으면)로 왜 급한지 이유를 붙였어요. sonst 뒤에는 동사가 바로 와요.' },
      { de: 'sollte … von Herrn Lang geprüft werden', ko: '화법조동사 + 수동태예요. 누가 할지는 von + 3격으로 밝혔어요.' },
      { de: 'Falls es Probleme … gibt, wenden Sie sich …', ko: 'falls 문장이 앞에 오면 주문장의 동사 wenden이 바로 이어져요.' }
    ]
  }
},
{
  id: 'b2-13', level: 'B2', no: 13,
  title: 'Eine Online-Bewertung schreiben', titleKo: '어학연수 기관 후기 쓰기',
  type: 'Bewertung', typeKo: '이용 후기',
  exam: '여행·교육 사이트에 올리는 후기(Rezension) · B2 수업에서 쓰는 평가 글',
  time: 30, words: [130, 170],
  intro: '독일에서 다녀온 4주 여름 어학 캠프에 대해 온라인 후기를 써요. 좋았던 점과 아쉬웠던 점을 균형 있게 평가하고, 근거를 구체적으로 들고, 앞으로 갈 사람에게 조언하는 연습을 해요. 칭찬과 비판을 부드럽게 섞는 표현을 익혀요.',
  goals: ['überzeugen, enttäuschen, positiv auffallen으로 평가해요', '형용사 비교와 정도 부사(ausgesprochen, eher, leider etwas)로 평가를 조절해요', '앞으로 이용할 사람에게 구체적으로 조언해요'],
  aufbau: [
    { de: 'Überschrift mit Gesamturteil', ko: '한 줄 평가', ex: 'Toller Unterricht, aber Unterkunft mit Schwächen – 4 von 5 Sternen' },
    { de: 'Rahmen', ko: '언제, 무엇을', ex: 'Im August habe ich vier Wochen lang einen Intensivkurs (B2) besucht.' },
    { de: 'Positives', ko: '좋았던 점', ex: 'Besonders überzeugt hat mich der Unterricht: …' },
    { de: 'Negatives', ko: '아쉬웠던 점', ex: 'Weniger begeistert war ich von der Unterkunft.' },
    { de: 'Empfehlung', ko: '추천과 조언', ex: 'Wer vor allem sein Deutsch verbessern will, ist hier richtig. Mein Tipp: …' }
  ],
  tipps: [
    '제목에 전체 평가를 한 줄로 담아요. 별점도 함께 쓰면 읽는 사람이 바로 이해해요.',
    '좋은 점과 아쉬운 점을 모두 써야 믿을 만한 후기가 돼요. 아쉬운 점은 사실 + 부드러운 평가로 써요.',
    '형용사를 정도 부사로 조절해요. ausgesprochen gut(아주), ziemlich laut(꽤), etwas teuer(조금)',
    '마지막 조언은 Wer …, sollte …(…하려는 사람은 …하는 게 좋아요) 형태가 잘 어울려요.'
  ],
  fehler: [
    { f: 'Ich war von dem Unterricht sehr überzeugend.', r: 'Der Unterricht hat mich sehr überzeugt.', e: 'überzeugend는 「설득력 있는」이에요. 「마음에 쏙 들었다」는 etwas überzeugt mich예요.' },
    { f: 'Die Lehrer waren sehr engagiert und haben uns viel geholfen uns.', r: 'Die Lehrer waren sehr engagiert und haben uns viel geholfen.', e: 'uns를 두 번 썼어요. helfen은 3격 목적어를 한 번만 받아요.' },
    { f: 'Wer will sein Deutsch verbessern, sollte diesen Kurs buchen.', r: 'Wer sein Deutsch verbessern will, sollte diesen Kurs buchen.', e: 'wer 문장은 종속절이라 동사 will이 맨 끝에 와요.' },
    { f: 'Die Unterkunft hat mich enttäuschend.', r: 'Die Unterkunft hat mich enttäuscht.', e: '「실망시켰다」는 enttäuschen의 현재완료 hat … enttäuscht예요.' }
  ],
  redemittel: [
    { g: '전체 평가', items: [['Insgesamt bin ich sehr zufrieden.', '전반적으로 아주 만족해요.'], ['4 von 5 Sternen', '별 다섯 개 중 네 개'], ['Ein Kurs mit kleinen Schwächen', '작은 아쉬움이 있는 과정']] },
    { g: '좋았던 점', items: [['Besonders überzeugt hat mich …', '특히 …이 마음에 쏙 들었어요.'], ['Positiv aufgefallen ist mir …', '좋게 눈에 띈 것은 …이에요.'], ['Die Lehrkräfte waren ausgesprochen engagiert.', '선생님들이 아주 열성적이었어요.']] },
    { g: '아쉬웠던 점', items: [['Weniger begeistert war ich von …', '…은 덜 마음에 들었어요.'], ['Leider etwas enttäuschend war …', '아쉽게도 조금 실망스러웠던 것은 …이에요.'], ['Das Preis-Leistungs-Verhältnis stimmt nicht ganz.', '가격에 비해 아쉬운 면이 있어요.']] },
    { g: '추천과 조언', items: [['Wer …, ist hier genau richtig.', '…하려는 사람에게 딱 맞아요.'], ['Wer …, sollte …', '…하려는 사람은 …하는 게 좋아요.'], ['Mein Tipp: …', '제 조언은 …예요.']] }
  ],
  uebung: [
    { t: 'mc', q: '「특히 수업이 마음에 쏙 들었어요」로 알맞은 것은?', o: ['Besonders überzeugt hat mich der Unterricht.', 'Besonders überzeugend war ich vom Unterricht.', 'Der Unterricht hat mich überzeugend.'], a: 0, e: 'etwas überzeugt mich = 무엇이 나를 납득시키다, 마음에 들다예요.' },
    { t: 'fix', q: 'Wer will sein Deutsch verbessern, sollte diesen Kurs buchen.', a: ['Wer sein Deutsch verbessern will, sollte diesen Kurs buchen.'], e: 'wer 문장에서는 동사가 맨 끝이에요.' },
    { t: 'fill', q: 'Weniger begeistert war ich ___ der Unterkunft.', a: ['von'], e: 'begeistert sein von + 3격이에요.' },
    { t: 'fill', q: 'Positiv ___ ist mir die gute Organisation. (auffallen, 현재완료)', a: ['aufgefallen'], e: 'auffallen → aufgefallen, sein과 함께 현재완료를 만들어요.' },
    { t: 'mc', q: '비판을 가장 부드럽게 표현한 것은?', o: ['Die Zimmer waren eine Katastrophe.', 'Die Zimmer waren leider etwas laut.', 'Die Zimmer waren total schlecht.'], a: 1, e: 'leider etwas로 사실을 전하면서 어조를 누그러뜨렸어요.' },
    { t: 'fix', q: 'Die Unterkunft hat mich enttäuschend.', a: ['Die Unterkunft hat mich enttäuscht.'], e: '현재완료는 haben + 과거분사 enttäuscht예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben im Sommer einen vierwöchigen Sprachkurs mit Unterkunft an der Sprachschule „Deutsch am See“ in Konstanz besucht. Schreiben Sie eine Bewertung für ein Online-Portal.',
    punkte: ['Was hat Ihnen besonders gut gefallen?', 'Was hat Ihnen weniger gefallen?', 'Wie bewerten Sie den Kurs insgesamt?', 'Geben Sie zukünftigen Teilnehmenden einen Tipp.'],
    close: 'Schreiben Sie etwa 130–170 Wörter. Schreiben Sie auch eine Überschrift.',
    ko: {
      lead: '여름에 콘스탄츠의 어학원 「Deutsch am See」에서 숙소가 포함된 4주 어학 과정을 들었어요. 온라인 사이트에 후기를 쓰세요.',
      punkte: ['무엇이 특히 좋았나요?', '무엇이 덜 마음에 들었나요?', '전체적으로 이 과정을 어떻게 평가하나요?', '앞으로 갈 사람에게 조언을 하나 하세요.'],
      close: '130–170단어 정도로 쓰세요. 제목도 쓰세요.'
    }
  },
  check: ['제목에 전체 평가(별점)를 썼어요.', '언제, 어떤 과정을 들었는지 썼어요.', '좋았던 점을 구체적인 예와 함께 썼어요.', '아쉬웠던 점을 부드럽게 썼어요.', '전체 평가를 다시 정리했어요.', 'Wer …, sollte …로 조언했어요.', 'wer 문장에서 동사가 맨 끝에 있어요.'],
  muster: {
    de: [
      'Toller Unterricht, Unterkunft mit Schwächen – 4 von 5 Sternen',
      'Im August habe ich an der Sprachschule „Deutsch am See“ vier Wochen lang einen Intensivkurs auf B2-Niveau besucht. Besonders überzeugt hat mich der Unterricht: Die Lehrkräfte waren ausgesprochen engagiert, die Gruppen mit acht Personen angenehm klein. Wir haben viel diskutiert, und meine Fehler wurden sofort korrigiert. Positiv aufgefallen ist mir auch das Freizeitprogramm mit Ausflügen auf die Insel Mainau.',
      'Weniger begeistert war ich dagegen von der Unterkunft. Die Zimmer im Wohnheim waren zwar sauber, aber ziemlich hellhörig, und das WLAN hat oft nicht funktioniert. Für den Preis hätte ich mehr erwartet.',
      'Insgesamt kann ich die Schule trotzdem empfehlen. Wer vor allem sein Deutsch verbessern will, ist hier genau richtig. Mein Tipp: Buchen Sie lieber ein Zimmer in einer Gastfamilie – dort spricht man auch abends Deutsch.'
    ],
    ko: [
      '훌륭한 수업, 아쉬운 숙소 – 별 다섯 개 중 네 개',
      '8월에 어학원 「Deutsch am See」에서 4주 동안 B2 집중 과정을 들었어요. 특히 수업이 마음에 쏙 들었어요. 선생님들은 아주 열성적이었고, 여덟 명인 반은 알맞게 작았어요. 토론을 많이 했고, 제 실수는 바로바로 고쳐 주셨어요. 마이나우섬 나들이가 들어 있는 여가 프로그램도 좋게 눈에 띄었어요.',
      '반면 숙소는 덜 마음에 들었어요. 기숙사 방은 깨끗하기는 했지만 방음이 꽤 안 됐고, 와이파이도 자주 안 됐어요. 가격에 비하면 더 나을 거라고 기대했어요.',
      '그래도 전체적으로 이 어학원을 추천할 수 있어요. 무엇보다 독일어를 늘리고 싶은 사람에게 딱 맞아요. 제 조언은 차라리 홈스테이 방을 예약하라는 거예요. 그러면 저녁에도 독일어로 이야기하게 돼요.'
    ],
    notes: [
      { de: 'Toller Unterricht, Unterkunft mit Schwächen – 4 von 5 Sternen', ko: '좋은 점과 아쉬운 점, 별점을 제목 한 줄에 담았어요.' },
      { de: 'Besonders überzeugt hat mich der Unterricht:', ko: '평가할 대상(der Unterricht)을 문장 끝에 두어 강조했어요. 콜론 뒤에 근거가 이어져요.' },
      { de: 'die Gruppen mit acht Personen angenehm klein', ko: '앞 문장의 waren이 생략됐어요. 같은 동사를 되풀이하지 않는 B2다운 압축이에요.' },
      { de: 'zwar sauber, aber ziemlich hellhörig', ko: '비판 앞에 좋은 점을 하나 두어 어조를 누그러뜨렸어요. hellhörig = 방음이 잘 안 되는이에요.' },
      { de: 'Für den Preis hätte ich mehr erwartet.', ko: '접속법 II 과거로 「더 기대했는데 아니었다」는 아쉬움을 정중하게 표현했어요.' }
    ]
  }
},
{
  id: 'b2-14', level: 'B2', no: 14,
  title: 'Auf eine Kundenbeschwerde antworten', titleKo: '고객 항의에 답장 쓰기',
  type: 'Antwort auf eine Beschwerde', typeKo: '항의 답장',
  exam: 'telc Deutsch B2 쓰기의 격식 편지 유형 · 직장에서 고객에게 쓰는 답장',
  time: 30, words: [140, 180],
  intro: '자전거 대여점 직원이 되어 고객의 항의 메일에 답장을 써요. 항의를 쓰는 연습과 반대로, 사과하고, 무슨 일이 있었는지 설명하고, 보상을 제안하고, 다시 이용해 달라고 부탁하는 격식 있는 답장의 흐름을 익혀요.',
  goals: ['Wir bedauern sehr, dass …, Wir bitten vielmals um Entschuldigung으로 사과해요', '원인을 설명하되 변명처럼 들리지 않게 써요', '보상과 재발 방지책을 구체적으로 제안해요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Betreff: Ihre Beschwerde vom 12. Mai / Sehr geehrte Frau Neumann,' },
    { de: 'Dank für die Rückmeldung', ko: '연락에 감사', ex: 'vielen Dank für Ihre E-Mail und Ihre offene Rückmeldung.' },
    { de: 'Entschuldigung', ko: '사과', ex: 'Wir bedauern sehr, dass Ihr Ausflug nicht so verlaufen ist, wie Sie es sich gewünscht hatten.' },
    { de: 'Erklärung', ko: '원인 설명', ex: 'Wie wir inzwischen festgestellt haben, …' },
    { de: 'Angebot', ko: '보상 제안', ex: 'Als Entschädigung erstatten wir Ihnen …' },
    { de: 'Maßnahmen und Schluss', ko: '재발 방지와 마무리', ex: 'Künftig werden alle Räder vor jeder Ausleihe geprüft. Wir würden uns freuen, Sie wieder begrüßen zu dürfen.' }
  ],
  tipps: [
    '먼저 연락해 준 것에 감사하고, 그다음 사과해요. 고객의 화를 누그러뜨리는 순서예요.',
    '원인 설명은 짧게, 우리 책임을 인정하는 말과 함께 써요. 「고객님이 잘못 쓰셨다」는 식은 피해요.',
    '보상은 구체적으로 써요. 금액, 쿠폰, 기한을 분명히 하면 성의가 전해져요.',
    '회사를 대표해서 쓰는 글이라 ich보다 wir를 주로 써요.'
  ],
  fehler: [
    { f: 'Wir bedauern sehr, dass Ihr Fahrrad war kaputt.', r: 'Wir bedauern sehr, dass Ihr Fahrrad defekt war.', e: 'dass 문장에서 동사 war가 맨 끝에 와요. 격식 글에서는 kaputt보다 defekt가 어울려요.' },
    { f: 'Wir entschuldigen uns für den Unannehmlichkeiten.', r: 'Wir entschuldigen uns für die Unannehmlichkeiten.', e: 'für는 4격 전치사예요. 복수 4격 관사는 die예요.' },
    { f: 'Als Entschädigung erstatten wir Ihnen die Miete zurückzahlen.', r: 'Als Entschädigung erstatten wir Ihnen die Miete.', e: 'erstatten 자체가 「돌려주다」라서 zurückzahlen을 겹쳐 쓰지 않아요.' },
    { f: 'Das war nicht unsere Schuld, weil der Mitarbeiter neu war.', r: 'Leider wurde das Rad vor der Ausleihe nicht gründlich genug geprüft. Dafür übernehmen wir die Verantwortung.', e: '변명처럼 들리는 말 대신 원인을 사실대로 쓰고 책임을 인정해요.' }
  ],
  redemittel: [
    { g: '감사와 사과', items: [['Vielen Dank für Ihre offene Rückmeldung.', '솔직하게 알려 주셔서 감사합니다.'], ['Wir bedauern sehr, dass …', '…하게 되어 매우 유감입니다.'], ['Dafür bitten wir vielmals um Entschuldigung.', '이에 대해 깊이 사과드립니다.']] },
    { g: '원인 설명', items: [['Wie wir inzwischen festgestellt haben, …', '그사이 확인해 보니 …'], ['Leider wurde das Rad nicht gründlich genug geprüft.', '유감스럽게도 자전거 점검이 충분히 꼼꼼하지 않았습니다.'], ['Dafür übernehmen wir die volle Verantwortung.', '이에 대한 책임은 전적으로 저희에게 있습니다.']] },
    { g: '보상 제안', items: [['Als Entschädigung erstatten wir Ihnen die Leihgebühr.', '보상으로 대여료를 돌려 드리겠습니다.'], ['Außerdem erhalten Sie einen Gutschein über 30 Euro.', '또한 30유로 상품권을 드립니다.'], ['Der Gutschein ist bis Ende des Jahres gültig.', '상품권은 올해 말까지 쓰실 수 있습니다.']] },
    { g: '재발 방지와 마무리', items: [['Künftig werden alle Räder vor jeder Ausleihe geprüft.', '앞으로는 대여 전마다 모든 자전거를 점검하겠습니다.'], ['Wir würden uns freuen, Sie bald wieder bei uns begrüßen zu dürfen.', '곧 다시 찾아 주시면 기쁘겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)']] }
  ],
  uebung: [
    { t: 'fix', q: 'Wir bedauern sehr, dass Ihr Fahrrad war defekt.', a: ['Wir bedauern sehr, dass Ihr Fahrrad defekt war.'], e: 'dass 문장에서는 동사가 맨 끝이에요.' },
    { t: 'mc', q: 'Wir entschuldigen uns für ___ Unannehmlichkeiten.', o: ['den', 'die', 'der'], a: 1, e: 'für + 4격, 복수라 die예요.' },
    { t: 'fill', q: 'Dafür bitten wir vielmals ___ Entschuldigung.', a: ['um'], e: 'um Entschuldigung bitten이에요.' },
    { t: 'fill', q: 'Künftig ___ alle Räder vor jeder Ausleihe geprüft. (werden)', a: ['werden'], e: '수동태 현재, 주어가 복수라 werden이에요.' },
    { t: 'mc', q: '항의 답장에 가장 알맞은 문장은?', o: ['Das war nicht unsere Schuld.', 'Dafür übernehmen wir die volle Verantwortung.', 'Sie hätten das Rad besser prüfen müssen.'], a: 1, e: '책임을 인정하는 말이 고객의 신뢰를 되찾아요.' },
    { t: 'fill', q: 'Wir würden uns freuen, Sie bald wieder bei uns begrüßen zu ___.', a: ['dürfen'], e: 'begrüßen zu dürfen = 「맞이할 수 있다면」. 정중한 마무리의 고정 표현이에요.' }
  ],
  aufgabe: {
    lead: 'Sie arbeiten beim Fahrradverleih „Radlust“. Eine Kundin, Frau Neumann, hat sich beschwert: Bei ihrer Tagestour ist nach zehn Kilometern die Kette ihres Leihrads gerissen. Sie musste zwei Stunden auf Hilfe warten und konnte die Tour nicht beenden. Antworten Sie Frau Neumann.',
    punkte: ['Entschuldigen Sie sich.', 'Erklären Sie, wie es zu dem Problem kommen konnte.', 'Machen Sie ein Angebot als Entschädigung.', 'Beschreiben Sie, was Sie in Zukunft anders machen.'],
    close: 'Schreiben Sie etwa 140–180 Wörter. Denken Sie an Betreff, Anrede und Gruß.',
    ko: {
      lead: '자전거 대여점 「라트루스트」에서 일하고 있어요. 고객 노이만 씨가 항의했어요. 하루 투어 중 10킬로미터를 달렸을 때 빌린 자전거의 체인이 끊어졌대요. 두 시간이나 도움을 기다려야 했고 투어를 끝내지 못했어요. 노이만 씨에게 답장을 쓰세요.',
      punkte: ['사과하세요.', '어떻게 그런 문제가 생겼는지 설명하세요.', '보상을 제안하세요.', '앞으로 무엇을 다르게 할지 쓰세요.'],
      close: '140–180단어 정도로 쓰세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목에 항의 날짜를 넣었어요.', '연락에 감사하고 사과했어요.', '원인을 사실대로 설명하고 책임을 인정했어요.', '보상을 금액이나 기한까지 구체적으로 썼어요.', '앞으로의 대책을 썼어요.', '회사를 대표해 wir로 썼어요.', '다시 이용해 달라는 말로 끝냈어요.'],
  muster: {
    de: [
      'Betreff: Ihre Beschwerde vom 12. Mai',
      'Sehr geehrte Frau Neumann,',
      'vielen Dank für Ihre E-Mail und Ihre offene Rückmeldung. Wir bedauern sehr, dass Ihre Tagestour so unangenehm verlaufen ist und Sie zwei Stunden auf Hilfe warten mussten. Dafür bitten wir vielmals um Entschuldigung.',
      'Wie wir inzwischen festgestellt haben, wurde Ihr Rad vor der Ausleihe nicht gründlich genug geprüft. Außerdem war unser Pannendienst an diesem Tag nur mit einer Person besetzt. Dafür übernehmen wir die volle Verantwortung.',
      'Als Entschädigung erstatten wir Ihnen die gesamte Leihgebühr von 25 Euro. Zusätzlich erhalten Sie einen Gutschein über eine kostenlose Tagestour, der bis Ende des Jahres gültig ist.',
      'Künftig wird jedes Rad vor der Ausleihe von zwei Mitarbeitenden kontrolliert, und am Wochenende ist der Pannendienst doppelt besetzt. Wir würden uns sehr freuen, Sie bald wieder bei uns begrüßen zu dürfen.',
      'Mit freundlichen Grüßen\nJihoon Lim\nKundenservice Radlust'
    ],
    ko: [
      '제목: 5월 12일에 보내 주신 항의 건',
      '노이만 님께,',
      '메일과 솔직한 의견에 감사드립니다. 하루 투어가 그렇게 불쾌하게 진행되고 두 시간이나 도움을 기다리셔야 했던 점, 매우 유감스럽게 생각합니다. 이에 대해 깊이 사과드립니다.',
      '그사이 확인해 보니 고객님의 자전거는 대여 전에 충분히 꼼꼼하게 점검되지 않았습니다. 또한 그날 긴급 출동 서비스에 직원이 한 명뿐이었습니다. 이에 대한 책임은 전적으로 저희에게 있습니다.',
      '보상으로 대여료 25유로 전액을 돌려 드리겠습니다. 덧붙여 올해 말까지 쓰실 수 있는 무료 하루 투어 상품권을 드립니다.',
      '앞으로는 대여 전에 모든 자전거를 직원 두 명이 점검하고, 주말에는 긴급 출동 서비스 인원을 두 배로 늘리겠습니다. 곧 다시 찾아 주신다면 정말 기쁘겠습니다.',
      '안녕히 계십시오.\n임지훈\n라트루스트 고객 서비스'
    ],
    notes: [
      { de: 'vielen Dank für Ihre E-Mail und Ihre offene Rückmeldung.', ko: '항의를 「솔직한 의견」으로 받아들여 고객을 존중하는 태도를 보였어요.' },
      { de: 'Wir bedauern sehr, dass … verlaufen ist und Sie … warten mussten.', ko: '고객이 겪은 일을 구체적으로 다시 말해서 사과가 진심으로 들려요.' },
      { de: 'Wie wir inzwischen festgestellt haben, wurde …', ko: '조사한 결과임을 밝히고 수동태로 원인을 객관적으로 설명했어요.' },
      { de: 'einen Gutschein …, der bis Ende des Jahres gültig ist', ko: '관계문으로 상품권의 기한을 덧붙였어요. der Gutschein → der예요.' },
      { de: '… Sie bald wieder bei uns begrüßen zu dürfen.', ko: '고객 응대 글의 정해진 마무리예요. dürfen이 겸손함을 더해요.' }
    ]
  }
},
{
  id: 'b2-15', level: 'B2', no: 15,
  title: 'Ein Vorschlag an die Stadt', titleKo: '시청에 공동 텃밭 만들기 제안하기',
  type: 'Antrag / Vorschlag', typeKo: '제안서',
  exam: '관청·단체에 보내는 격식 제안 편지 · telc Deutsch B2 쓰기의 격식 편지와 같은 분량',
  time: 35, words: [150, 190],
  intro: '동네의 빈 땅에 주민이 함께 가꾸는 공동 텃밭(Gemeinschaftsgarten)을 만들자고 시청에 제안하는 편지를 써요. 현재 상황, 제안 내용, 기대 효과, 필요한 지원을 논리적으로 이어서 상대가 받아들이고 싶게 만드는 연습을 해요.',
  goals: ['현재 문제를 짧게 설명하고 제안으로 이어요', 'Davon würden … profitieren, Dadurch könnte …로 기대 효과를 말해요', '필요한 지원을 구체적으로 요청하고 대화를 제안해요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Betreff: Vorschlag für einen Gemeinschaftsgarten in der Ahornstraße / Sehr geehrte Damen und Herren,' },
    { de: 'Wer schreibt?', ko: '쓰는 사람', ex: 'im Namen der Nachbarschaftsinitiative „Grünes Viertel“ wende ich mich mit einem Vorschlag an Sie.' },
    { de: 'Ausgangslage', ko: '현재 상황', ex: 'Die Fläche hinter dem Spielplatz liegt seit Jahren brach.' },
    { de: 'Vorschlag', ko: '제안 내용', ex: 'Wir schlagen vor, dort einen Gemeinschaftsgarten anzulegen.' },
    { de: 'Vorteile', ko: '기대 효과', ex: 'Davon würden vor allem Familien und ältere Menschen profitieren.' },
    { de: 'Bitte und Schluss', ko: '요청과 마무리', ex: 'Wir bitten Sie, uns die Fläche zur Verfügung zu stellen. Gern stellen wir Ihnen unser Konzept persönlich vor.' }
  ],
  tipps: [
    '처음에 누가, 어떤 자격으로 쓰는지 밝혀요. 단체를 대표하면 im Namen + 2격을 써요.',
    '제안은 「문제 → 해결책 → 효과 → 필요한 것」 순서로 쓰면 읽는 사람이 따라오기 쉬워요.',
    '기대 효과는 접속법 II로 써요. 아직 일어나지 않은 일이에요. Dadurch könnte …, Davon würden … profitieren.',
    '우리가 직접 할 일도 함께 써요. 시청이 모든 것을 해 줘야 하는 제안보다 받아들여지기 쉬워요.'
  ],
  fehler: [
    { f: 'Im Namen der Nachbarschaftsinitiative ich wende mich an Sie.', r: 'Im Namen der Nachbarschaftsinitiative wende ich mich an Sie.', e: '첫 자리 다음에는 동사 wende가 와요.' },
    { f: 'Wir schlagen vor, einen Gemeinschaftsgarten anlegen.', r: 'Wir schlagen vor, einen Gemeinschaftsgarten anzulegen.', e: 'vorschlagen 뒤의 부정사 문장에는 zu가 필요해요. 분리동사는 an-zu-legen처럼 zu가 가운데 들어가요.' },
    { f: 'Davon würden vor allem Familien profitieren davon.', r: 'Davon würden vor allem Familien profitieren.', e: 'davon을 두 번 썼어요. profitieren von → davon profitieren이에요.' },
    { f: 'Wir bitten Sie, uns die Fläche zur Verfügung stellen.', r: 'Wir bitten Sie, uns die Fläche zur Verfügung zu stellen.', e: 'Wir bitten Sie, … 뒤에는 zu + 원형이 와요.' }
  ],
  redemittel: [
    { g: '쓰는 사람 밝히기', items: [['Im Namen der Initiative „Grünes Viertel“ wende ich mich an Sie.', '「초록 동네」 모임을 대표하여 연락드립니다.'], ['Wir sind eine Gruppe von etwa 30 Anwohnerinnen und Anwohnern.', '저희는 주민 30명가량으로 이루어진 모임입니다.']] },
    { g: '현재 상황', items: [['Die Fläche liegt seit Jahren brach.', '이 땅은 몇 년째 비어 있습니다.'], ['Im Viertel gibt es kaum Grünflächen.', '동네에 녹지가 거의 없습니다.'], ['Viele Bewohner wünschen sich einen Treffpunkt.', '많은 주민이 모일 곳을 바라고 있습니다.']] },
    { g: '제안하기', items: [['Wir schlagen vor, dort einen Gemeinschaftsgarten anzulegen.', '그곳에 공동 텃밭을 만들 것을 제안합니다.'], ['Unser Vorschlag sieht vor, dass …', '저희 제안은 …하는 것입니다.']] },
    { g: '기대 효과', items: [['Davon würden vor allem Familien profitieren.', '특히 가족들이 이로부터 혜택을 볼 것입니다.'], ['Dadurch könnte die Nachbarschaft zusammenwachsen.', '그렇게 하면 이웃끼리 가까워질 수 있을 것입니다.'], ['Außerdem würde das Viertel grüner und schöner.', '또한 동네가 더 푸르고 아름다워질 것입니다.']] },
    { g: '요청과 마무리', items: [['Wir bitten Sie, uns die Fläche zur Verfügung zu stellen.', '저희에게 이 땅을 쓸 수 있게 해 주시기를 부탁드립니다.'], ['Die Pflege übernehmen wir selbst.', '관리는 저희가 직접 맡겠습니다.'], ['Gern stellen wir Ihnen unser Konzept persönlich vor.', '기꺼이 저희 계획을 직접 설명드리겠습니다.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Wir schlagen vor, einen Gemeinschaftsgarten anlegen.', a: ['Wir schlagen vor, einen Gemeinschaftsgarten anzulegen.'], e: '분리동사의 zu 부정사는 anzulegen이에요.' },
    { t: 'fill', q: 'Im Namen ___ Initiative wende ich mich an Sie. (die Initiative)', a: ['der'], e: 'im Namen + 2격, 여성 명사라 der예요.' },
    { t: 'mc', q: '기대 효과를 말할 때 알맞은 것은?', o: ['Davon profitieren alle sicher.', 'Davon würden vor allem Familien profitieren.', 'Davon profitiert man gestern.'], a: 1, e: '아직 일어나지 않은 효과라 접속법 II würden을 써요.' },
    { t: 'fill', q: 'Wir bitten Sie, uns die Fläche zur Verfügung ___ stellen.', a: ['zu'], e: 'zur Verfügung stellen의 zu 부정사예요.' },
    { t: 'mc', q: '「몇 년째 비어 있다」로 알맞은 것은?', o: ['liegt seit Jahren brach', 'liegt vor Jahren brach', 'lag seit Jahren brach gewesen'], a: 0, e: 'seit + 현재형으로 지금까지 이어지는 상태를 말해요. brachliegen = 놀리다, 비어 있다예요.' },
    { t: 'fill', q: '___ könnte die Nachbarschaft zusammenwachsen. (그렇게 함으로써)', a: ['Dadurch'], e: 'dadurch = 그것을 통해, 그렇게 함으로써예요.' }
  ],
  aufgabe: {
    lead: 'In Ihrem Viertel gibt es hinter dem Spielplatz in der Ahornstraße eine Fläche, die seit Jahren ungenutzt ist. Ihre Nachbarschaftsinitiative möchte dort einen Gemeinschaftsgarten anlegen. Schreiben Sie im Namen der Initiative an das Umweltamt der Stadt.',
    punkte: ['Stellen Sie sich und die Initiative kurz vor.', 'Beschreiben Sie die aktuelle Situation und Ihren Vorschlag.', 'Erläutern Sie, welche Vorteile der Garten hätte.', 'Formulieren Sie, welche Unterstützung Sie von der Stadt brauchen.'],
    close: 'Schreiben Sie etwa 150–190 Wörter. Denken Sie an Betreff, Anrede und Gruß.',
    ko: {
      lead: '우리 동네 아호른 거리 놀이터 뒤에 몇 년째 쓰지 않는 땅이 있어요. 동네 주민 모임은 그곳에 공동 텃밭을 만들고 싶어 해요. 모임을 대표해서 시청 환경과에 편지를 쓰세요.',
      punkte: ['나와 모임을 짧게 소개하세요.', '현재 상황과 제안을 설명하세요.', '텃밭이 생기면 어떤 좋은 점이 있을지 설명하세요.', '시청에 어떤 지원이 필요한지 쓰세요.'],
      close: '150–190단어 정도로 쓰세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목에 제안 내용과 장소를 썼어요.', 'im Namen …으로 누구를 대표하는지 밝혔어요.', '현재 상황을 짧게 설명했어요.', 'Wir schlagen vor, … zu …로 제안했어요.', '기대 효과를 접속법 II로 썼어요.', '우리가 직접 할 일과 시청에 바라는 지원을 나눠 썼어요.', '직접 만나 설명하겠다는 말로 끝냈어요.'],
  muster: {
    de: [
      'Betreff: Vorschlag für einen Gemeinschaftsgarten in der Ahornstraße',
      'Sehr geehrte Damen und Herren,',
      'im Namen der Nachbarschaftsinitiative „Grünes Viertel“ wende ich mich mit einem Vorschlag an Sie. Wir sind eine Gruppe von etwa 30 Anwohnerinnen und Anwohnern, die sich für ein lebenswerteres Viertel einsetzen.',
      'Die Fläche hinter dem Spielplatz in der Ahornstraße liegt seit Jahren brach und wird inzwischen leider als Müllplatz genutzt. Wir schlagen vor, dort einen Gemeinschaftsgarten anzulegen, in dem Nachbarn gemeinsam Gemüse und Blumen anbauen.',
      'Davon würden vor allem Familien ohne eigenen Garten und ältere Menschen profitieren. Dadurch könnte die Nachbarschaft zusammenwachsen, und Kinder würden lernen, woher unser Essen kommt. Außerdem würde das Viertel grüner und sauberer.',
      'Die Pflege des Gartens übernehmen wir selbst. Von der Stadt bräuchten wir lediglich die Genehmigung zur Nutzung der Fläche sowie einen Wasseranschluss. Gern stellen wir Ihnen unser Konzept in einem persönlichen Gespräch vor.',
      'Mit freundlichen Grüßen\nNari Song\nfür die Initiative „Grünes Viertel“'
    ],
    ko: [
      '제목: 아호른 거리 공동 텃밭 조성 제안',
      '담당자님께,',
      '동네 주민 모임 「초록 동네」를 대표하여 제안을 드리고자 연락드립니다. 저희는 더 살기 좋은 동네를 만들려고 애쓰는 주민 30명가량의 모임입니다.',
      '아호른 거리 놀이터 뒤의 땅은 몇 년째 비어 있고, 유감스럽게도 지금은 쓰레기장처럼 쓰이고 있습니다. 저희는 그곳에 이웃들이 함께 채소와 꽃을 기르는 공동 텃밭을 만들 것을 제안합니다.',
      '특히 정원이 없는 가족과 어르신들이 이로부터 혜택을 볼 것입니다. 그렇게 하면 이웃끼리 가까워질 수 있고, 아이들은 우리 음식이 어디서 오는지 배울 것입니다. 또한 동네가 더 푸르고 깨끗해질 것입니다.',
      '텃밭 관리는 저희가 직접 맡겠습니다. 시청에서는 땅 사용 허가와 수도 연결만 해 주시면 됩니다. 기꺼이 직접 만나 뵙고 저희 계획을 설명드리겠습니다.',
      '안녕히 계십시오.\n송나리\n「초록 동네」 모임 대표'
    ],
    notes: [
      { de: 'im Namen der Nachbarschaftsinitiative …', ko: 'im Namen + 2격으로 단체를 대표한다는 것을 밝혀 제안에 무게를 실었어요.' },
      { de: '… liegt seit Jahren brach und wird inzwischen … genutzt.', ko: '현재 상황을 문제로 보여 줘서 제안이 왜 필요한지 자연스럽게 이었어요.' },
      { de: 'einen Gemeinschaftsgarten anzulegen, in dem …', ko: '관계문 in dem으로 텃밭에서 무엇을 할지 바로 설명했어요.' },
      { de: 'Davon würden … profitieren. Dadurch könnte …', ko: '아직 일어나지 않은 효과라 접속법 II로 썼어요.' },
      { de: 'Von der Stadt bräuchten wir lediglich …', ko: 'bräuchten(접속법 II)과 lediglich(~만)로 요구가 크지 않다는 인상을 줬어요.' }
    ]
  }
},
{
  id: 'b2-16', level: 'B2', no: 16,
  title: 'Forumsbeitrag: Sollte Fliegen teurer werden?', titleKo: '포럼에 의견 글 쓰기: 비행기 요금',
  type: 'Forumsbeitrag', typeKo: '의견 글',
  exam: 'Goethe-Zertifikat B2 쓰기 Teil 1(포럼 글) 유형',
  time: 30, words: [140, 180],
  intro: '기후 보호를 위해 비행기 요금을 올려야 하는지에 대한 포럼 글을 써요. 입장을 밝히고, 원인과 결과를 잇는 표현으로 근거를 펼치고, 다른 해결책을 제시하고, 그 해결책의 장점까지 설명하는 연습을 해요.',
  goals: ['dadurch, sodass, infolgedessen으로 원인과 결과를 이어요', 'je … desto …로 비례 관계를 나타내요', '다른 해결책을 제시하고 그 장점을 설명해요'],
  aufbau: [
    { de: 'Einstieg und Position', ko: '도입과 입장', ex: 'Ein Flug nach Mallorca kostet manchmal weniger als eine Bahnfahrt nach Berlin. Das halte ich für falsch.' },
    { de: 'Argument 1: Klima', ko: '근거 1: 기후', ex: 'Je billiger die Tickets sind, desto häufiger wird geflogen.' },
    { de: 'Argument 2: Einwand', ko: '반대 의견과 반응', ex: 'Natürlich darf Reisen kein Luxus für Reiche werden.' },
    { de: 'Andere Möglichkeit', ko: '다른 해결책', ex: 'Eine Alternative wäre es, das Bahnnetz in Europa auszubauen.' },
    { de: 'Vorteile der Alternative', ko: '그 장점', ex: 'Dadurch hätten die Menschen eine echte Wahl.' },
    { de: 'Fazit', ko: '결론', ex: 'Kurz gesagt: Höhere Preise allein reichen nicht aus.' }
  ],
  tipps: [
    '눈에 띄는 사실이나 비교로 시작하면 읽는 사람의 관심을 끌 수 있어요.',
    'je 문장은 동사가 맨 끝, desto 문장은 「desto + 비교급 + 동사」 순서예요.',
    '해결책만 던지지 말고 「그렇게 하면 무엇이 좋아지는지」를 dadurch로 이어요.',
    '찬성과 반대를 섞지 말고, 반대 의견은 한 문단에 모아 짧게 다뤄요.'
  ],
  fehler: [
    { f: 'Je billiger die Tickets sind, desto die Leute fliegen häufiger.', r: 'Je billiger die Tickets sind, desto häufiger fliegen die Leute.', e: 'desto 바로 뒤에는 비교급이, 그다음에 동사가 와요.' },
    { f: 'Die Preise steigen, sodass fliegen weniger Menschen.', r: 'Die Preise steigen, sodass weniger Menschen fliegen.', e: 'sodass 문장에서는 동사가 맨 끝에 와요.' },
    { f: 'Wegen dem hohen CO₂-Ausstoß bin ich dafür.', r: 'Wegen des hohen CO₂-Ausstoßes bin ich dafür.', e: '글에서는 wegen 뒤에 2격을 써요.' },
    { f: 'Eine Alternative wäre, das Bahnnetz ausbauen.', r: 'Eine Alternative wäre es, das Bahnnetz auszubauen.', e: '분리동사의 zu 부정사는 zu가 가운데 들어가요. aus-zu-bauen이에요.' }
  ],
  redemittel: [
    { g: '도입과 입장', items: [['Ich bin der Ansicht, dass Fliegen zu billig ist.', '저는 비행기 요금이 너무 싸다고 생각해요.'], ['Das halte ich für falsch.', '저는 그것이 잘못됐다고 봐요.'], ['Es kann nicht sein, dass …', '…라는 것은 말이 안 돼요.']] },
    { g: '원인과 결과', items: [['Je billiger die Tickets sind, desto häufiger wird geflogen.', '표가 쌀수록 더 자주 비행기를 타요.'], ['Dadurch entstehen große Mengen CO₂.', '그 때문에 많은 양의 이산화탄소가 생겨요.'], ['…, sodass viele auf die Bahn umsteigen würden.', '그래서 많은 사람이 기차로 갈아탈 거예요.']] },
    { g: '반대 의견 다루기', items: [['Natürlich darf Reisen kein Luxus für Reiche werden.', '물론 여행이 부자들만의 사치가 되어서는 안 돼요.'], ['Dieser Einwand ist verständlich, aber …', '이 반론은 이해가 되지만 …']] },
    { g: '다른 해결책과 장점', items: [['Eine Alternative wäre es, das Bahnnetz auszubauen.', '다른 방법은 철도망을 넓히는 것일 거예요.'], ['Der Vorteil dieser Lösung liegt darin, dass …', '이 해결책의 장점은 …라는 데 있어요.'], ['Davon würden auch Familien profitieren.', '가족들도 그 덕을 볼 거예요.']] },
    { g: '결론', items: [['Kurz gesagt: …', '짧게 말하면 …'], ['Höhere Preise allein reichen nicht aus.', '요금을 올리는 것만으로는 충분하지 않아요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Je billiger die Tickets sind, ___', o: ['desto die Leute häufiger fliegen.', 'desto häufiger fliegen die Leute.', 'desto häufiger die Leute fliegen.'], a: 1, e: 'desto + 비교급 + 동사 + 주어 순서예요.' },
    { t: 'fix', q: 'Die Preise steigen, sodass fliegen weniger Menschen.', a: ['Die Preise steigen, sodass weniger Menschen fliegen.'], e: 'sodass는 종속절을 이끌어서 동사가 맨 끝에 와요.' },
    { t: 'fill', q: 'Eine Alternative wäre es, das Bahnnetz ___. (ausbauen, zu 부정사)', a: ['auszubauen'], e: '분리동사는 zu를 가운데 넣어 한 단어로 써요.' },
    { t: 'fill', q: 'Der Vorteil dieser Lösung liegt ___, dass alle eine Wahl haben.', a: ['darin'], e: 'liegen in + 3격 → dass 문장을 받을 때 darin이에요.' },
    { t: 'mc', q: '글에서 바른 표현은?', o: ['wegen den hohen Preise', 'wegen die hohen Preise', 'wegen der hohen Preise'], a: 2, e: 'wegen + 2격이에요. 복수 2격은 der hohen Preise예요.' },
    { t: 'fill', q: 'Davon würden auch Familien ___. (덕을 보다)', a: ['profitieren'], e: 'profitieren von + 3격 = …의 덕을 보다예요.' }
  ],
  aufgabe: {
    lead: 'In einem Online-Forum wird diskutiert: „Sollten Flugtickets deutlich teurer werden, um das Klima zu schützen?“ Schreiben Sie einen Beitrag.',
    punkte: ['Äußern Sie Ihre Meinung zu höheren Flugpreisen.', 'Nennen Sie Gründe, warum heute so viel geflogen wird oder warum das ein Problem ist.', 'Nennen Sie eine andere Möglichkeit, das Klima beim Reisen zu schützen.', 'Nennen Sie Vorteile dieser anderen Möglichkeit.'],
    close: 'Schreiben Sie etwa 150 Wörter.',
    ko: {
      lead: '온라인 포럼에서 「기후를 지키기 위해 비행기표를 훨씬 비싸게 해야 할까요?」를 두고 토론하고 있어요. 글을 쓰세요.',
      punkte: ['비행기 요금 인상에 대한 의견을 밝히세요.', '오늘날 비행기를 많이 타는 이유나 그것이 문제가 되는 이유를 쓰세요.', '여행하면서 기후를 지킬 다른 방법을 쓰세요.', '그 방법의 장점을 쓰세요.'],
      close: '150단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문단에서 입장을 밝혔어요.', '근거를 원인과 결과로 이었어요.', 'je … desto …를 바르게 썼어요.', '반대 의견에 짧게 반응했어요.', '다른 해결책과 그 장점을 썼어요.', '결론으로 글을 마쳤어요.', '140단어 이상 썼어요.'],
  muster: {
    de: [
      'Ein Flug nach Mallorca kostet manchmal weniger als eine Bahnfahrt von Köln nach Berlin. Das halte ich für falsch, und deshalb bin ich grundsätzlich für höhere Flugpreise.',
      'Je billiger die Tickets sind, desto häufiger wird geflogen, oft nur für ein Wochenende. Dadurch entstehen große Mengen CO₂, deren Folgen wir alle tragen müssen. Wären die Preise höher, würden sich viele genauer überlegen, ob eine Reise wirklich nötig ist.',
      'Natürlich darf Reisen kein Luxus für Reiche werden. Dieser Einwand ist verständlich, denn manche Menschen haben Familie im Ausland und können nicht einfach auf das Flugzeug verzichten.',
      'Eine Alternative wäre es deshalb, das Bahnnetz in Europa auszubauen und mehr Nachtzüge anzubieten. Der Vorteil dieser Lösung liegt darin, dass niemandem etwas verboten wird. Wer abends einsteigt und morgens ausgeruht in Rom ankommt, spart außerdem eine Hotelnacht. Davon würden auch Familien profitieren.',
      'Kurz gesagt: Höhere Preise allein reichen nicht aus. Erst wenn es gute Alternativen gibt, werden die Menschen ihr Verhalten dauerhaft ändern.'
    ],
    ko: [
      '마요르카로 가는 비행기가 쾰른에서 베를린까지 가는 기차보다 쌀 때가 있어요. 저는 그것이 잘못됐다고 봐요. 그래서 기본적으로 비행기 요금 인상에 찬성해요.',
      '표가 쌀수록 사람들은 더 자주 비행기를 타요. 주말 한 번을 위해 타는 일도 많아요. 그 때문에 많은 양의 이산화탄소가 생기고, 그 결과는 우리 모두가 짊어져야 해요. 요금이 더 높다면 많은 사람이 그 여행이 정말 필요한지 더 꼼꼼히 생각할 거예요.',
      '물론 여행이 부자들만의 사치가 되어서는 안 돼요. 이 반론은 이해가 돼요. 가족이 외국에 있어서 비행기를 쉽게 포기할 수 없는 사람도 있으니까요.',
      '그래서 다른 방법은 유럽의 철도망을 넓히고 야간열차를 더 많이 운행하는 것일 거예요. 이 해결책의 장점은 누구에게도 무엇을 금지하지 않는다는 데 있어요. 저녁에 타서 아침에 푹 쉰 채로 로마에 도착하면 호텔 하룻밤 값도 아낄 수 있어요. 가족들도 그 덕을 볼 거예요.',
      '짧게 말하면, 요금을 올리는 것만으로는 충분하지 않아요. 좋은 대안이 있어야 비로소 사람들이 행동을 오래도록 바꿀 거예요.'
    ],
    notes: [
      { de: 'Ein Flug nach Mallorca kostet manchmal weniger als …', ko: '구체적인 비교로 시작해서 문제를 바로 느끼게 했어요.' },
      { de: 'Je billiger …, desto häufiger wird geflogen', ko: 'desto 뒤에 비교급과 동사가 와요. 주어 없는 수동태로 「사람들이 비행기를 탄다」를 나타냈어요.' },
      { de: 'CO₂, deren Folgen wir alle tragen müssen', ko: 'große Mengen을 받는 2격 관계대명사 deren이에요. B2다운 표현이에요.' },
      { de: 'Wären die Preise höher, würden sich viele …', ko: 'wenn을 빼고 동사를 앞에 둔 가정문이에요. Wenn die Preise höher wären과 뜻이 같아요.' },
      { de: 'Der Vorteil dieser Lösung liegt darin, dass …', ko: '네 번째 요구 사항(장점)에 답하는 문장이라는 것이 분명히 보여요.' }
    ]
  }
},
{
  id: 'b2-17', level: 'B2', no: 17,
  title: 'Ein Fehler bei der Arbeit', titleKo: '업무 실수를 상사에게 알리고 사과하기',
  type: 'Formelle Nachricht', typeKo: '직장 내 격식 메시지',
  exam: 'Goethe-Zertifikat B2 쓰기 Teil 2와 같은 유형',
  time: 25, words: [100, 140],
  intro: '고객에게 잘못된 견적서를 보낸 실수를 상사에게 알리는 메시지를 써요. 변명하지 않고 사실을 밝히고, 이미 한 조치를 알리고, 같은 일이 되풀이되지 않도록 대책을 제안하는 연습을 해요.',
  goals: ['실수를 솔직하고 침착하게 알려요', '이미 한 일과 앞으로 할 일을 구분해 써요', '재발을 막을 방법을 제안해요'],
  aufbau: [
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrter Herr Dr. Lang,' },
    { de: 'Fehler benennen', ko: '실수 밝히기', ex: 'leider muss ich Ihnen mitteilen, dass mir gestern ein Fehler unterlaufen ist.' },
    { de: 'Ursache', ko: '원인', ex: 'Ich habe versehentlich eine alte Preisliste verwendet.' },
    { de: 'Maßnahmen', ko: '이미 한 조치', ex: 'Ich habe die Kundin sofort angerufen und ihr das richtige Angebot geschickt.' },
    { de: 'Vorschlag', ko: '재발 방지 제안', ex: 'Damit so etwas nicht wieder vorkommt, schlage ich vor, …' },
    { de: 'Entschuldigung und Gruß', ko: '사과와 끝인사', ex: 'Ich bitte Sie, den Fehler zu entschuldigen. / Mit freundlichen Grüßen' }
  ],
  tipps: [
    '첫 문장에서 바로 실수를 밝혀요. 돌려 말하면 숨기는 것처럼 보여요.',
    '「실수했다」는 mir ist ein Fehler unterlaufen이 격식 있는 표현이에요.',
    '이미 한 일은 현재완료, 앞으로 할 일은 현재형이나 werde로 구분해요.',
    '사과는 한 번이면 충분해요. 해결과 대책에 글의 절반 이상을 써요.'
  ],
  fehler: [
    { f: 'Ich habe ein Fehler unterlaufen.', r: 'Mir ist ein Fehler unterlaufen.', e: 'unterlaufen은 실수가 주어이고 사람은 3격이에요. 현재완료에는 sein을 써요.' },
    { f: 'Ich schlage vor, dass wir die Listen monatlich zu prüfen.', r: 'Ich schlage vor, die Listen monatlich zu prüfen.', e: 'dass 문장과 zu 부정사를 섞지 않아요. 둘 중 하나만 써요.' },
    { f: 'Damit so etwas kommt nicht wieder vor, …', r: 'Damit so etwas nicht wieder vorkommt, …', e: 'damit 문장에서는 동사가 맨 끝에 붙어서 와요.' },
    { f: 'Ich entschuldige mich für das Fehler.', r: 'Ich entschuldige mich für den Fehler.', e: 'der Fehler는 남성 명사라 4격이 den이에요.' }
  ],
  redemittel: [
    { g: '실수 밝히기', items: [['Leider muss ich Ihnen mitteilen, dass …', '유감스럽게도 …라는 사실을 말씀드려야 합니다.'], ['Mir ist gestern ein Fehler unterlaufen.', '어제 제가 실수를 했습니다.'], ['Ich habe der Kundin versehentlich ein falsches Angebot geschickt.', '실수로 고객에게 잘못된 견적서를 보냈습니다.']] },
    { g: '원인 설명하기', items: [['Der Grund dafür war, dass …', '그 원인은 …였습니다.'], ['Ich habe übersehen, dass die Preisliste nicht mehr aktuell war.', '가격표가 최신이 아니라는 것을 놓쳤습니다.']] },
    { g: '조치 알리기', items: [['Ich habe die Kundin umgehend informiert.', '고객에게 즉시 알렸습니다.'], ['Sie hat verständnisvoll reagiert.', '고객은 너그럽게 이해해 주었습니다.'], ['Ein finanzieller Schaden ist nicht entstanden.', '금전적인 손해는 없었습니다.']] },
    { g: '재발 방지', items: [['Damit so etwas nicht wieder vorkommt, schlage ich vor, …', '이런 일이 다시 생기지 않도록 …을 제안드립니다.'], ['Künftig werde ich jedes Angebot vor dem Versand prüfen.', '앞으로는 모든 견적서를 보내기 전에 확인하겠습니다.']] },
    { g: '사과와 마무리', items: [['Ich bitte Sie, den Fehler zu entschuldigen.', '실수를 너그러이 봐주시기 바랍니다.'], ['Gern erkläre ich Ihnen die Einzelheiten persönlich.', '자세한 내용은 직접 말씀드리겠습니다.']] }
  ],
  uebung: [
    { t: 'mc', q: '___ ist gestern ein Fehler unterlaufen.', o: ['Ich', 'Mich', 'Mir'], a: 2, e: '실수가 주어이고 사람은 3격이에요.' },
    { t: 'fix', q: 'Damit so etwas kommt nicht wieder vor, prüfe ich alles zweimal.', a: ['Damit so etwas nicht wieder vorkommt, prüfe ich alles zweimal.'], e: 'damit 문장에서 vorkommt가 붙어서 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich habe der Kundin ___ ein falsches Angebot geschickt. (실수로)', a: ['versehentlich'], e: 'versehentlich는 aus Versehen보다 조금 더 격식 있는 말이에요.' },
    { t: 'mc', q: '상사에게 쓰는 실수 보고로 가장 알맞은 것은?', o: ['Ich habe eine alte Preisliste verwendet und die Kundin bereits informiert.', 'Der Computer war schuld, ich konnte nichts dafür.', 'Es ist etwas passiert, aber das ist nicht so wichtig.'], a: 0, e: '원인과 조치를 함께 밝히는 것이 가장 믿음직해요.' },
    { t: 'fill', q: 'Ich schlage vor, alte Preislisten sofort ___ löschen.', a: ['zu'], e: 'vorschlagen 뒤에는 zu 부정사나 dass 문장이 와요.' },
    { t: 'fill', q: 'Ein finanzieller Schaden ist nicht ___. (entstehen)', a: ['entstanden'], e: 'entstehen의 과거분사는 entstanden이고 sein과 써요.' }
  ],
  aufgabe: {
    lead: 'Sie arbeiten im Verkauf einer Möbelfirma. Gestern haben Sie einer wichtigen Kundin ein Angebot mit falschen Preisen geschickt. Schreiben Sie eine Nachricht an Ihren Vorgesetzten, Herrn Dr. Lang.',
    punkte: ['Beschreiben Sie, was passiert ist.', 'Erklären Sie, wie es dazu gekommen ist.', 'Informieren Sie darüber, was Sie bereits getan haben.', 'Schlagen Sie vor, wie man solche Fehler in Zukunft vermeiden kann.'],
    close: 'Schreiben Sie etwa 100 Wörter. Denken Sie an Anrede und Gruß.',
    ko: {
      lead: '가구 회사 영업부에서 일해요. 어제 중요한 고객에게 가격이 잘못된 견적서를 보냈어요. 상사인 랑 박사에게 메시지를 쓰세요.',
      punkte: ['무슨 일이 있었는지 쓰세요.', '어떻게 그렇게 됐는지 설명하세요.', '이미 무엇을 했는지 알리세요.', '앞으로 이런 실수를 어떻게 막을지 제안하세요.'],
      close: '100단어 정도로 쓰세요. 부르는 말과 끝인사를 잊지 마세요.'
    }
  },
  check: ['직함을 넣어 부르는 말을 썼어요.', '첫 문장에서 실수를 밝혔어요.', '원인을 짧게 설명했어요.', '이미 한 조치를 현재완료로 썼어요.', '재발을 막을 방법을 제안했어요.', '남 탓이나 긴 변명이 없어요.', '사과와 격식 있는 끝인사로 마쳤어요.'],
  muster: {
    de: [
      'Sehr geehrter Herr Dr. Lang,',
      'leider muss ich Ihnen mitteilen, dass mir gestern ein Fehler unterlaufen ist. Ich habe unserer Kundin Frau Reuter ein Angebot mit falschen Preisen geschickt. Der Grund dafür war, dass ich versehentlich die Preisliste vom letzten Jahr verwendet habe.',
      'Als ich den Fehler bemerkt habe, habe ich Frau Reuter umgehend angerufen und ihr das korrigierte Angebot zugeschickt. Sie hat verständnisvoll reagiert und möchte trotzdem bei uns bestellen.',
      'Damit so etwas nicht wieder vorkommt, schlage ich vor, alte Preislisten aus dem gemeinsamen Ordner zu löschen. Außerdem werde ich künftig jedes Angebot vor dem Versand noch einmal prüfen.',
      'Ich bitte Sie, den Fehler zu entschuldigen. Gern erkläre ich Ihnen die Einzelheiten auch persönlich.',
      'Mit freundlichen Grüßen\nSiwoo Kang'
    ],
    ko: [
      '랑 박사님께,',
      '유감스럽게도 어제 제가 실수를 했다는 사실을 말씀드려야 합니다. 고객이신 로이터 씨에게 가격이 잘못된 견적서를 보냈습니다. 원인은 제가 실수로 작년 가격표를 사용한 것이었습니다.',
      '실수를 알아차린 뒤 즉시 로이터 씨에게 전화를 드리고 고친 견적서를 보내 드렸습니다. 로이터 씨는 너그럽게 이해해 주셨고, 그래도 저희에게 주문하겠다고 하셨습니다.',
      '이런 일이 다시 생기지 않도록 공용 폴더에서 지난 가격표를 지울 것을 제안드립니다. 또 앞으로는 모든 견적서를 보내기 전에 한 번 더 확인하겠습니다.',
      '실수를 너그러이 봐주시기 바랍니다. 자세한 내용은 직접 말씀드릴 수도 있습니다.',
      '안녕히 계십시오.\n강시우 드림'
    ],
    notes: [
      { de: '…, dass mir gestern ein Fehler unterlaufen ist.', ko: '실수를 인정하면서도 침착한 격식 표현이에요. 사람은 3격 mir예요.' },
      { de: 'Der Grund dafür war, dass …', ko: '원인을 한 문장으로 끝냈어요. 길어지면 변명처럼 들려요.' },
      { de: 'umgehend angerufen und … zugeschickt', ko: '이미 한 조치를 현재완료로 썼어요. umgehend는 sofort보다 격식 있는 말이에요.' },
      { de: 'schlage ich vor, alte Preislisten … zu löschen', ko: '개인의 다짐에 그치지 않고 부서 전체에 도움이 되는 대책을 냈어요.' },
      { de: 'Ich bitte Sie, den Fehler zu entschuldigen.', ko: '사과를 마지막에 한 번만, 그러나 분명하게 했어요.' }
    ]
  }
},
{
  id: 'b2-18', level: 'B2', no: 18,
  title: 'Bericht: Das erste Repair-Café', titleKo: '지역 소식지에 행사 보고 글 쓰기',
  type: 'Bericht', typeKo: '행사 보고 글',
  exam: '동네·동호회·학교 소식지에 싣는 행사 기사 · B2 수업에서 쓰는 보고 글',
  time: 30, words: [130, 170],
  intro: '고장 난 물건을 함께 고치는 행사인 수리 카페(Repair-Café)를 다녀와 지역 소식지에 싣는 보고 글을 써요. 육하원칙에 따라 핵심을 먼저 쓰고, 과거형과 수동태로 객관적으로 전하고, 참가자의 말을 간접화법으로 인용하는 연습을 해요.',
  goals: ['첫 문단에 누가, 언제, 어디서, 무엇을 담아요', '과거형과 수동태(wurde repariert)로 객관적으로 써요', '참가자의 말을 직접 또는 간접으로 인용해요'],
  aufbau: [
    { de: 'Überschrift', ko: '제목', ex: 'Reparieren statt wegwerfen: Erstes Repair-Café ein voller Erfolg' },
    { de: 'Das Wichtigste', ko: '핵심', ex: 'Am vergangenen Samstag fand im Gemeindehaus das erste Repair-Café statt.' },
    { de: 'Ablauf', ko: '진행', ex: 'Insgesamt wurden 34 Geräte repariert, darunter Toaster, Lampen und Fahrräder.' },
    { de: 'Stimmen', ko: '참가자의 말', ex: 'Eine Besucherin erzählte, sie habe ihr altes Radio schon wegwerfen wollen.' },
    { de: 'Ausblick', ko: '앞으로의 계획', ex: 'Das nächste Treffen ist für den 9. Mai geplant.' }
  ],
  tipps: [
    '보고 글은 가장 중요한 것부터 써요. 첫 문단만 읽어도 무슨 행사였는지 알 수 있어야 해요.',
    'ich를 쓰지 않아요. 내 느낌은 참가자의 말로 대신 전해요.',
    '숫자와 예(34 Geräte, darunter …)가 들어가면 글이 믿음직해져요.',
    '다른 사람의 말은 접속법 I로 옮겨요. Sie sagte, das sei eine gute Idee.'
  ],
  fehler: [
    { f: 'Am Samstag hat das erste Repair-Café stattgefindet.', r: 'Am Samstag fand das erste Repair-Café statt.', e: 'stattfinden의 과거분사는 stattgefunden이에요. 보고 글에는 과거형 fand … statt가 잘 어울려요.' },
    { f: 'Es wurde 34 Geräte repariert.', r: 'Es wurden 34 Geräte repariert.', e: '주어가 34 Geräte라 복수 wurden이에요.' },
    { f: 'Viele Besucher waren da, darunter Familien mit kleine Kinder.', r: 'Viele Besucher waren da, darunter Familien mit kleinen Kindern.', e: 'mit 뒤는 3격이에요. 복수 3격은 kleinen Kindern이에요.' },
    { f: 'Eine Besucherin sagte, sie hat viel gelernt gehabt.', r: 'Eine Besucherin sagte, sie habe viel gelernt.', e: '간접화법에서는 접속법 I habe를 써요.' }
  ],
  redemittel: [
    { g: '행사 소개', items: [['Am vergangenen Samstag fand … statt.', '지난 토요일에 …이 열렸어요.'], ['Rund 80 Besucherinnen und Besucher kamen ins Gemeindehaus.', '80명쯤 되는 방문객이 마을 회관을 찾았어요.'], ['Organisiert wurde die Veranstaltung von …', '이 행사는 …이 마련했어요.']] },
    { g: '진행 전하기', items: [['Insgesamt wurden 34 Geräte repariert.', '모두 34개의 기기를 고쳤어요.'], ['…, darunter Toaster, Lampen und Fahrräder', '그 가운데에는 토스터, 램프, 자전거가 있었어요.'], ['Für das leibliche Wohl war ebenfalls gesorgt.', '먹을거리도 마련돼 있었어요.']] },
    { g: '말 인용하기', items: [['„Das hat richtig Spaß gemacht“, sagte …', '「정말 재미있었어요」라고 …가 말했어요.'], ['Eine Besucherin erzählte, sie habe …', '한 방문객은 …했다고 이야기했어요.'], ['Laut den Veranstaltern …', '주최 측에 따르면 …']] },
    { g: '평가와 의미', items: [['Die Veranstaltung war ein voller Erfolg.', '행사는 대성공이었어요.'], ['Ziel ist es, Müll zu vermeiden.', '목표는 쓰레기를 줄이는 거예요.']] },
    { g: '앞으로의 계획', items: [['Das nächste Treffen ist für den 9. Mai geplant.', '다음 모임은 5월 9일로 예정돼 있어요.'], ['Wer mitmachen möchte, kann sich unter … melden.', '함께하고 싶은 분은 …로 연락하면 돼요.']] }
  ],
  uebung: [
    { t: 'fill', q: 'Insgesamt ___ 34 Geräte repariert. (수동태 과거)', a: ['wurden'], e: '주어 34 Geräte가 복수라 wurden이에요.' },
    { t: 'mc', q: '보고 글의 첫 문장으로 가장 알맞은 것은?', o: ['Ich war am Samstag auf einer tollen Veranstaltung.', 'Es war ein schöner Tag und die Sonne schien.', 'Am Samstag fand im Gemeindehaus das erste Repair-Café statt.'], a: 2, e: '언제, 어디서, 무엇이 한 문장에 담겨 있고 ich가 없어요.' },
    { t: 'fix', q: 'Eine Besucherin sagte, sie hat viel gelernt.', a: ['Eine Besucherin sagte, sie habe viel gelernt.'], e: '신문 글에서 남의 말을 옮길 때는 접속법 I habe를 써요.' },
    { t: 'fill', q: '___ den Veranstaltern kamen rund 80 Gäste. (…에 따르면)', a: ['Laut'], e: 'laut + 3격으로 정보의 출처를 밝혀요.' },
    { t: 'mc', q: 'Viele Geräte wurden repariert, ___ Toaster und Lampen.', o: ['darunter', 'darüber', 'damit'], a: 0, e: 'darunter = 그 가운데에는. 예를 들 때 써요.' },
    { t: 'fill', q: 'Ziel ist ___, Müll zu vermeiden.', a: ['es'], e: '뒤의 zu 부정사를 미리 받는 es예요.' }
  ],
  aufgabe: {
    lead: 'In Ihrem Stadtteil hat zum ersten Mal ein Repair-Café stattgefunden: Freiwillige haben zusammen mit den Besucherinnen und Besuchern kaputte Geräte repariert. Schreiben Sie einen Bericht für die Stadtteilzeitung.',
    punkte: ['Was hat wann und wo stattgefunden?', 'Wie ist die Veranstaltung abgelaufen?', 'Was sagen Teilnehmende dazu?', 'Wie geht es weiter?'],
    close: 'Schreiben Sie etwa 130–170 Wörter. Schreiben Sie sachlich und finden Sie eine passende Überschrift.',
    ko: {
      lead: '우리 동네에서 처음으로 수리 카페가 열렸어요. 봉사자들이 방문객과 함께 고장 난 기기를 고쳤어요. 동네 소식지에 실을 보고 글을 쓰세요.',
      punkte: ['무엇이 언제 어디서 열렸나요?', '행사는 어떻게 진행됐나요?', '참가자들은 뭐라고 하나요?', '앞으로 어떻게 되나요?'],
      close: '130–170단어 정도로 쓰세요. 객관적으로 쓰고 알맞은 제목을 붙이세요.'
    }
  },
  check: ['내용을 알려 주는 제목을 붙였어요.', '첫 문단에 언제, 어디서, 무엇을 썼어요.', 'ich를 쓰지 않았어요.', '과거형과 수동태를 썼어요.', '숫자나 구체적인 예를 넣었어요.', '참가자의 말을 인용했어요.', '다음 일정으로 글을 마쳤어요.'],
  muster: {
    de: [
      'Reparieren statt wegwerfen: Erstes Repair-Café ein voller Erfolg',
      'Am vergangenen Samstag fand im Gemeindehaus Nordstadt zum ersten Mal ein Repair-Café statt. Rund 80 Besucherinnen und Besucher kamen mit kaputten Geräten, um sie gemeinsam mit Freiwilligen zu reparieren. Organisiert wurde die Veranstaltung vom Nachbarschaftsverein.',
      'An sechs Tischen wurde geschraubt, genäht und gelötet. Insgesamt wurden 34 Geräte repariert, darunter Toaster, Lampen und Fahrräder. Wer warten musste, konnte sich bei Kaffee und Kuchen mit anderen Gästen unterhalten.',
      'Die Stimmung war ausgezeichnet. Eine Besucherin erzählte, sie habe das alte Radio ihres Großvaters schon wegwerfen wollen. „Jetzt spielt es wieder, und ich weiß sogar, wie man die Kabel wechselt“, sagte sie. Laut den Veranstaltern geht es genau darum: Müll zu vermeiden und Wissen weiterzugeben.',
      'Wegen der großen Nachfrage soll das Repair-Café künftig jeden zweiten Monat stattfinden. Das nächste Treffen ist für den 9. Mai geplant. Freiwillige, die gern basteln, sind herzlich willkommen.'
    ],
    ko: [
      '버리지 말고 고쳐 쓰기: 첫 수리 카페 대성공',
      '지난 토요일 노르트슈타트 마을 회관에서 처음으로 수리 카페가 열렸어요. 80명쯤 되는 방문객이 고장 난 기기를 봉사자들과 함께 고치려고 가져왔어요. 이 행사는 이웃 모임이 마련했어요.',
      '탁자 여섯 곳에서 나사를 조이고, 바느질하고, 납땜을 했어요. 모두 34개를 고쳤는데 그 가운데에는 토스터, 램프, 자전거가 있었어요. 기다려야 하는 사람은 커피와 케이크를 먹으며 다른 손님들과 이야기를 나눌 수 있었어요.',
      '분위기는 아주 좋았어요. 한 방문객은 할아버지의 오래된 라디오를 벌써 버리려고 했다고 이야기했어요. 「이제 라디오가 다시 나오고, 저는 전선을 바꾸는 방법까지 알게 됐어요」라고 말했어요. 주최 측에 따르면 바로 그것이 목적이에요. 쓰레기를 줄이고 지식을 나누는 거예요.',
      '찾는 사람이 많아서 수리 카페는 앞으로 두 달에 한 번 열릴 예정이에요. 다음 모임은 5월 9일로 예정돼 있어요. 만들고 고치기를 좋아하는 봉사자는 언제든 환영이에요.'
    ],
    notes: [
      { de: 'Am vergangenen Samstag fand im Gemeindehaus … statt.', ko: '첫 문장에 언제, 어디서, 무엇이 모두 들어 있어요.' },
      { de: 'An sechs Tischen wurde geschraubt, genäht und gelötet.', ko: '주어 없는 수동태예요. 누가 했는지보다 현장의 움직임을 보여 줘요.' },
      { de: 'sie habe das alte Radio … schon wegwerfen wollen', ko: '접속법 I 간접화법이에요. 화법조동사의 현재완료라 원형 두 개(wegwerfen wollen)가 와요.' },
      { de: 'soll das Repair-Café künftig … stattfinden', ko: 'sollen은 여기서 「…할 예정이다」라는 뜻으로 계획을 전해요.' },
      { de: 'Freiwillige, die gern basteln, sind herzlich willkommen.', ko: '글을 읽는 이웃에게 참여를 권하며 끝냈어요.' }
    ]
  }
},
{
  id: 'b2-19', level: 'B2', no: 19,
  title: 'Rückfrage zur Nebenkostenabrechnung', titleKo: '관리비 정산에 대해 문의하기',
  type: 'Formelle Rückfrage', typeKo: '격식 문의 편지',
  exam: 'telc Deutsch B2 쓰기의 격식 편지 유형 · 독일 생활에서 실제로 쓰는 편지',
  time: 30, words: [140, 180],
  intro: '독일에서 세입자는 1년에 한 번 관리비 정산서(Nebenkostenabrechnung)를 받아요. 작년보다 훨씬 많은 추가 금액이 나왔을 때 집주인 쪽에 근거를 묻는 편지를 써요. 숫자를 비교해 의문점을 밝히고, 증빙 서류를 보여 달라고 정중하지만 분명하게 요청하는 연습을 해요.',
  goals: ['숫자를 비교해 의문점을 정확하게 짚어요', '증빙 자료를 보여 달라고 격식 있게 요청해요', '기한을 정하고 앞으로의 태도를 분명히 밝혀요'],
  aufbau: [
    { de: 'Betreff', ko: '제목', ex: 'Nebenkostenabrechnung 2025, Wohnung 3. OG links, Lindenstraße 8' },
    { de: 'Bezug', ko: '무엇에 대한 편지인지', ex: 'am 2. Juni habe ich Ihre Abrechnung mit einer Nachzahlung von 486 Euro erhalten.' },
    { de: 'Unklare Punkte', ko: '의문점', ex: 'Die Kosten für den Hausmeister haben sich im Vergleich zum Vorjahr fast verdoppelt.' },
    { de: 'Bitte um Belege', ko: '증빙 요청', ex: 'Ich bitte Sie daher, mir Einsicht in die Belege zu gewähren.' },
    { de: 'Frist und Vorbehalt', ko: '기한과 유보', ex: 'Bis zur Klärung überweise ich den Betrag nur unter Vorbehalt.' },
    { de: 'Schluss', ko: '마무리', ex: 'Für einen Terminvorschlag wäre ich Ihnen dankbar.' }
  ],
  tipps: [
    '제목에 정산 연도와 집 주소를 쓰면 담당자가 바로 찾을 수 있어요.',
    '「너무 비싸요」가 아니라 「작년 210유로에서 올해 405유로」처럼 숫자로 써요.',
    '아직 잘못이라고 확인된 것이 아니니까 비난하지 않고 설명과 자료를 요청해요.',
    '실제 분쟁에서는 기한과 권리가 중요하니 세입자 협회(Mieterverein)에서 상담을 받는 것이 안전해요. 이 과제는 글쓰기 연습이에요.'
  ],
  fehler: [
    { f: 'Die Kosten haben im Vergleich zum Vorjahr verdoppelt.', r: 'Die Kosten haben sich im Vergleich zum Vorjahr verdoppelt.', e: '「두 배가 되다」는 재귀동사 sich verdoppeln이에요.' },
    { f: 'Ich bitte Sie um die Belege zu zeigen.', r: 'Ich bitte Sie, mir die Belege zu zeigen.', e: 'zu 부정사 앞에는 um을 쓰지 않아요. um은 명사가 올 때 써요(um die Belege).' },
    { f: 'Die Kosten sind um 405 Euro gestiegen. (210 → 405)', r: 'Die Kosten sind auf 405 Euro gestiegen.', e: 'auf는 도달한 값, um은 늘어난 차이예요. 차이로 말하면 um 195 Euro예요.' },
    { f: 'Es ist mir nicht klar, warum sind die Kosten gestiegen.', r: 'Es ist mir nicht klar, warum die Kosten gestiegen sind.', e: '간접 의문문에서는 동사가 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '무엇에 대한 편지인지', items: [['Am 2. Juni habe ich Ihre Nebenkostenabrechnung für 2025 erhalten.', '6월 2일에 2025년 관리비 정산서를 받았습니다.'], ['Darin fordern Sie eine Nachzahlung von 486 Euro.', '정산서에서 486유로의 추가 납부를 요구하셨습니다.']] },
    { g: '의문점 밝히기', items: [['Beim Prüfen der Abrechnung sind mir einige Punkte aufgefallen.', '정산서를 확인하면서 몇 가지가 눈에 띄었습니다.'], ['Die Kosten sind von 210 auf 405 Euro gestiegen.', '비용이 210유로에서 405유로로 올랐습니다.'], ['Für mich ist nicht nachvollziehbar, warum …', '왜 …인지 이해하기 어렵습니다.']] },
    { g: '자료 요청하기', items: [['Ich bitte Sie daher, mir Einsicht in die Belege zu gewähren.', '그러므로 증빙 서류를 열람하게 해 주시기 바랍니다.'], ['Bitte erläutern Sie mir, wie sich dieser Betrag zusammensetzt.', '이 금액이 어떻게 이루어졌는지 설명해 주시기 바랍니다.']] },
    { g: '기한과 유보', items: [['Bitte antworten Sie mir bis zum 30. Juni.', '6월 30일까지 답변해 주시기 바랍니다.'], ['Bis zur Klärung überweise ich den Betrag nur unter Vorbehalt.', '확인될 때까지 금액은 이의를 유보한 채로만 송금하겠습니다.']] },
    { g: '마무리', items: [['Sollte ein Fehler vorliegen, bitte ich um eine korrigierte Abrechnung.', '착오가 있다면 고친 정산서를 보내 주시기 바랍니다.'], ['Für eine kurze Rückmeldung wäre ich Ihnen dankbar.', '짧게라도 회신해 주시면 감사하겠습니다.']] }
  ],
  uebung: [
    { t: 'mc', q: '210유로에서 405유로가 됐어요. 바른 문장은?', o: ['Die Kosten sind um 405 Euro gestiegen.', 'Die Kosten sind auf 405 Euro gestiegen.', 'Die Kosten sind bei 405 Euro gestiegen.'], a: 1, e: '도달한 값은 auf, 차이는 um이에요.' },
    { t: 'fill', q: 'Die Kosten haben ___ fast verdoppelt.', a: ['sich'], e: 'sich verdoppeln = 두 배가 되다예요.' },
    { t: 'fix', q: 'Mir ist nicht klar, warum sind die Kosten gestiegen.', a: ['Mir ist nicht klar, warum die Kosten gestiegen sind.'], e: '간접 의문문이라 동사 sind가 맨 끝에 와요.' },
    { t: 'fill', q: 'Ich bitte Sie, mir ___ in die Belege zu gewähren. (열람)', a: ['Einsicht'], e: 'Einsicht in + 4격 gewähren = 열람하게 해 주다예요.' },
    { t: 'mc', q: '정중하면서도 분명한 문장은?', o: ['Sie wollen mich doch betrügen!', 'Vielleicht könnten Sie irgendwann mal nachsehen.', 'Bitte erläutern Sie mir bis zum 30. Juni, wie sich der Betrag zusammensetzt.'], a: 2, e: '비난 없이 기한과 요청 내용을 분명히 밝혔어요.' },
    { t: 'fill', q: 'Sollte ein Fehler ___, bitte ich um eine korrigierte Abrechnung. (있다, 존재하다)', a: ['vorliegen'], e: 'vorliegen = (사실, 오류 등이) 있다. Sollte …는 wenn을 대신하는 격식 표현이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben von Ihrer Hausverwaltung die Nebenkostenabrechnung für 2025 bekommen. Sie sollen 486 Euro nachzahlen. Einige Kosten sind viel höher als im Vorjahr. Schreiben Sie an die Hausverwaltung Berger.',
    punkte: ['Nennen Sie den Grund Ihres Schreibens.', 'Beschreiben Sie mindestens zwei Punkte, die Sie nicht verstehen.', 'Bitten Sie um Erklärungen und Belege.', 'Schreiben Sie, was Sie bis wann erwarten.'],
    close: 'Schreiben Sie etwa 150 Wörter. Vergessen Sie Betreff, Anrede und Gruß nicht.',
    ko: {
      lead: '관리 회사에서 2025년 관리비 정산서를 받았어요. 486유로를 더 내야 해요. 몇 가지 비용이 작년보다 훨씬 높아요. 베르거 관리 회사에 편지를 쓰세요.',
      punkte: ['편지를 쓰는 이유를 밝히세요.', '이해되지 않는 점을 두 가지 이상 쓰세요.', '설명과 증빙 서류를 요청하세요.', '언제까지 무엇을 기대하는지 쓰세요.'],
      close: '150단어 정도로 쓰세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목에 연도와 집을 썼어요.', '정산서를 받은 날짜와 금액을 썼어요.', '의문점을 숫자로 비교해 썼어요.', 'auf와 um을 구별해 썼어요.', '설명과 증빙 서류를 요청했어요.', '답변 기한을 썼어요.', '비난하지 않고 정중하게 썼어요.', 'Mit freundlichen Grüßen으로 끝냈어요.'],
  muster: {
    de: [
      'Betreff: Nebenkostenabrechnung 2025, Lindenstraße 8, 3. OG links',
      'Sehr geehrte Damen und Herren,',
      'am 2. Juni habe ich Ihre Nebenkostenabrechnung für das Jahr 2025 erhalten, in der Sie eine Nachzahlung von 486 Euro fordern. Beim Prüfen der Abrechnung sind mir zwei Punkte aufgefallen.',
      'Erstens sind die Kosten für den Hausmeister von 210 auf 405 Euro gestiegen, obwohl sich an seinen Aufgaben meines Wissens nichts geändert hat. Zweitens berechnen Sie mir 120 Euro für die Gartenpflege. Diese Position gab es im Vorjahr nicht, und zu unserem Haus gehört gar kein Garten.',
      'Bitte erläutern Sie mir, wie sich diese Beträge zusammensetzen. Außerdem bitte ich Sie, mir Einsicht in die entsprechenden Belege zu gewähren. Gern komme ich dafür in Ihr Büro.',
      'Für eine Antwort bis zum 30. Juni wäre ich Ihnen dankbar. Bis zur Klärung überweise ich den Betrag nur unter Vorbehalt. Sollte ein Fehler vorliegen, bitte ich um eine korrigierte Abrechnung.',
      'Mit freundlichen Grüßen\nNari Oh'
    ],
    ko: [
      '제목: 2025년 관리비 정산, 린덴슈트라세 8번지 4층 왼쪽 집',
      '담당자님께,',
      '6월 2일에 486유로의 추가 납부를 요구하신 2025년 관리비 정산서를 받았습니다. 정산서를 확인하면서 두 가지가 눈에 띄었습니다.',
      '첫째, 건물 관리인 비용이 210유로에서 405유로로 올랐습니다. 제가 알기로 관리인의 업무에는 달라진 것이 없습니다. 둘째, 정원 관리비로 120유로를 청구하셨습니다. 이 항목은 작년에는 없었고, 저희 건물에는 정원이 아예 없습니다.',
      '이 금액들이 어떻게 이루어졌는지 설명해 주시기 바랍니다. 또 해당 증빙 서류를 열람하게 해 주시기 바랍니다. 필요하면 사무실로 찾아가겠습니다.',
      '6월 30일까지 답변해 주시면 감사하겠습니다. 확인될 때까지 금액은 이의를 유보한 채로만 송금하겠습니다. 착오가 있다면 고친 정산서를 보내 주시기 바랍니다.',
      '안녕히 계십시오.\n오나리 드림'
    ],
    notes: [
      { de: '…, in der Sie eine Nachzahlung von 486 Euro fordern', ko: '관계문으로 정산서와 금액을 한 문장에 담았어요.' },
      { de: 'von 210 auf 405 Euro gestiegen', ko: 'von … auf …로 변화를 숫자로 보여 줘서 의문의 근거가 분명해요.' },
      { de: 'meines Wissens', ko: '「제가 알기로는」이라는 뜻이에요. 단정을 피해서 내가 모르는 사정이 있을 여지를 남겨요.' },
      { de: 'nur unter Vorbehalt', ko: '돈을 내더라도 정산 내용에 동의한 것은 아니라는 뜻이에요.' },
      { de: 'Sollte ein Fehler vorliegen, …', ko: 'Wenn을 대신하는 격식 표현이에요. 상대의 잘못을 단정하지 않고 요구를 전했어요.' }
    ]
  }
},
{
  id: 'b2-20', level: 'B2', no: 20,
  title: 'Dank nach dem Vorstellungsgespräch', titleKo: '면접 후 감사 메일 쓰기',
  type: 'Dankschreiben', typeKo: '감사 메일',
  exam: '독일어권 취업에서 면접 뒤에 보내는 감사 메일 · Goethe-Zertifikat B2 쓰기 Teil 2와 비슷한 분량',
  time: 25, words: [100, 140],
  intro: '면접을 본 다음 날 면접관에게 보내는 감사 메일을 써요. 고마움을 전하면서 인상 깊었던 점을 구체적으로 짚고, 내 강점을 한 번 더 연결하고, 다음 절차에 대한 관심을 부담스럽지 않게 드러내는 연습을 해요.',
  goals: ['정해진 문구가 아니라 대화 내용을 담아 감사를 전해요', '회사의 필요와 내 경험을 연결해요', '관심을 드러내되 재촉하지 않아요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Betreff: Vielen Dank für das Gespräch am 11. März / Sehr geehrte Frau Vogt,' },
    { de: 'Dank', ko: '감사', ex: 'vielen Dank für das angenehme und informative Gespräch.' },
    { de: 'Konkreter Eindruck', ko: '구체적인 인상', ex: 'Besonders beeindruckt hat mich, wie eng Ihre Teams zusammenarbeiten.' },
    { de: 'Bezug zu mir', ko: '나와의 연결', ex: 'Hier könnte ich meine Erfahrung in der Kundenbetreuung gut einbringen.' },
    { de: 'Nachgereichte Information', ko: '덧붙이는 정보', ex: 'Wie besprochen sende ich Ihnen im Anhang mein Sprachzertifikat.' },
    { de: 'Ausblick', ko: '마무리', ex: 'Ich freue mich darauf, wieder von Ihnen zu hören.' }
  ],
  tipps: [
    '면접 다음 날이나 이틀 안에 보내는 것이 자연스러워요.',
    '대화에서 나온 내용을 하나 꼭 넣어요. 누구에게나 보낼 수 있는 메일은 인상을 남기지 못해요.',
    '지원 편지를 되풀이하지 말고 강점은 한 가지만 짧게 연결해요.',
    '결과를 재촉하는 말은 쓰지 않아요. Wann bekomme ich endlich eine Antwort?는 역효과예요.'
  ],
  fehler: [
    { f: 'Besonders mich hat beeindruckt die Atmosphäre.', r: 'Besonders beeindruckt hat mich die Atmosphäre.', e: '과거분사를 강조해 첫 자리에 두면 hat이 바로 뒤에 와요.' },
    { f: 'Ich freue mich darauf, wieder von Ihnen hören.', r: 'Ich freue mich darauf, wieder von Ihnen zu hören.', e: 'darauf 뒤에 이어지는 부정사에는 zu가 필요해요.' },
    { f: 'Das Gespräch hat mein Interesse an die Stelle verstärkt.', r: 'Das Gespräch hat mein Interesse an der Stelle verstärkt.', e: 'Interesse an + 3격이에요. die Stelle → der Stelle예요.' },
    { f: 'Danke, dass Sie haben sich Zeit genommen.', r: 'Danke, dass Sie sich Zeit genommen haben.', e: 'dass 문장에서 haben은 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '감사하기', items: [['Vielen Dank für das angenehme und informative Gespräch.', '편안하고 유익한 대화를 나눌 수 있어 감사합니다.'], ['Vielen Dank, dass Sie sich so viel Zeit für mich genommen haben.', '저를 위해 시간을 많이 내 주셔서 감사합니다.']] },
    { g: '인상 전하기', items: [['Besonders beeindruckt hat mich, wie …', '특히 …하는 모습이 인상 깊었습니다.'], ['Das Gespräch hat mein Interesse an der Stelle noch verstärkt.', '대화를 나누고 나서 이 자리에 대한 관심이 더 커졌습니다.']] },
    { g: '나와 연결하기', items: [['Hier könnte ich meine Erfahrung in der Kundenbetreuung gut einbringen.', '여기에 저의 고객 응대 경험을 잘 살릴 수 있을 것입니다.'], ['Die beschriebenen Aufgaben entsprechen genau meinen Vorstellungen.', '설명해 주신 업무는 제가 바라던 것과 꼭 맞습니다.']] },
    { g: '정보 덧붙이기', items: [['Wie besprochen sende ich Ihnen im Anhang mein Sprachzertifikat.', '말씀드린 대로 어학 증명서를 첨부하여 보내 드립니다.'], ['Falls Sie weitere Unterlagen benötigen, reiche ich diese gern nach.', '서류가 더 필요하시면 기꺼이 추가로 제출하겠습니다.']] },
    { g: '마무리', items: [['Ich freue mich darauf, wieder von Ihnen zu hören.', '다시 소식 주시기를 기다리겠습니다.'], ['Über eine Zusammenarbeit würde ich mich sehr freuen.', '함께 일하게 된다면 정말 기쁘겠습니다.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Vielen Dank, dass Sie haben sich so viel Zeit genommen.', a: ['Vielen Dank, dass Sie sich so viel Zeit genommen haben.'], e: 'dass 문장이라 haben이 맨 끝에 와요.' },
    { t: 'mc', q: 'Das Gespräch hat mein Interesse ___ verstärkt.', o: ['an der Stelle', 'für die Stelle', 'über die Stelle'], a: 0, e: '명사 Interesse는 an + 3격과 함께 써요. 동사 sich interessieren은 für예요.' },
    { t: 'fill', q: 'Ich freue mich ___, wieder von Ihnen zu hören.', a: ['darauf'], e: '앞으로의 일이라 auf → 부정사를 받을 때 darauf예요.' },
    { t: 'fill', q: 'Hier könnte ich meine Erfahrung gut ___. (살리다, 보태다)', a: ['einbringen'], e: 'Erfahrung einbringen = 경험을 살리다. 지원 글에서 자주 써요.' },
    { t: 'mc', q: '감사 메일에 넣기에 알맞지 않은 문장은?', o: ['Besonders beeindruckt hat mich Ihr Schulungsprogramm.', 'Wie besprochen sende ich Ihnen mein Zertifikat.', 'Bitte sagen Sie mir bis morgen, ob ich die Stelle bekomme.'], a: 2, e: '결과를 재촉하면 부담스러운 인상을 줘요.' },
    { t: 'fill', q: '___ besprochen sende ich Ihnen im Anhang mein Zertifikat.', a: ['Wie'], e: 'wie besprochen = 이야기한 대로예요.' }
  ],
  aufgabe: {
    lead: 'Gestern hatten Sie ein Vorstellungsgespräch bei der Reisefirma „Weitblick“. Sie haben sich als Mitarbeiterin oder Mitarbeiter im Kundenservice beworben. Schreiben Sie Frau Vogt, mit der Sie gesprochen haben, eine E-Mail.',
    punkte: ['Bedanken Sie sich für das Gespräch.', 'Schreiben Sie, was Ihnen besonders gefallen hat.', 'Erklären Sie kurz, warum Sie gut zu der Stelle passen.', 'Schicken Sie ein Dokument, das im Gespräch erwähnt wurde.'],
    close: 'Schreiben Sie etwa 100 Wörter. Denken Sie an Betreff, Anrede und Gruß.',
    ko: {
      lead: '어제 여행사 「바이트블리크」에서 면접을 봤어요. 고객 서비스 직원으로 지원했어요. 면접을 진행한 포크트 씨에게 메일을 쓰세요.',
      punkte: ['면접에 대해 감사 인사를 하세요.', '특히 마음에 들었던 점을 쓰세요.', '왜 이 자리에 잘 맞는지 짧게 설명하세요.', '면접에서 이야기한 서류를 보내세요.'],
      close: '100단어 정도로 쓰세요. 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목에 감사와 면접 날짜를 썼어요.', '첫 문장에서 고마움을 전했어요.', '면접에서 나온 내용을 구체적으로 짚었어요.', '내 경험을 한 가지 연결했어요.', '첨부 서류를 언급했어요.', '결과를 재촉하지 않았어요.', '격식 있는 끝인사로 마쳤어요.'],
  muster: {
    de: [
      'Betreff: Vielen Dank für das Gespräch am 11. März',
      'Sehr geehrte Frau Vogt,',
      'vielen Dank, dass Sie sich gestern so viel Zeit für mich genommen haben. Das Gespräch war sehr informativ und hat mein Interesse an der Stelle noch verstärkt.',
      'Besonders beeindruckt hat mich, wie intensiv neue Mitarbeitende bei Ihnen eingearbeitet werden. Sie haben erwähnt, dass immer mehr Gäste aus Asien bei Ihnen buchen. Gerade hier könnte ich meine Sprachkenntnisse und meine dreijährige Erfahrung an der Hotelrezeption gut einbringen.',
      'Wie besprochen sende ich Ihnen im Anhang mein B2-Zertifikat. Falls Sie weitere Unterlagen benötigen, reiche ich diese gern nach.',
      'Ich freue mich darauf, wieder von Ihnen zu hören.',
      'Mit freundlichen Grüßen\nDain Ryu'
    ],
    ko: [
      '제목: 3월 11일 면접에 감사드립니다',
      '포크트 님께,',
      '어제 저를 위해 시간을 많이 내 주셔서 감사합니다. 대화는 매우 유익했고, 이 자리에 대한 관심이 더 커졌습니다.',
      '특히 새 직원을 매우 꼼꼼하게 교육하시는 점이 인상 깊었습니다. 아시아에서 예약하는 손님이 점점 늘고 있다고 말씀하셨습니다. 바로 여기에 저의 어학 실력과 3년 동안 호텔 프런트에서 일한 경험을 잘 살릴 수 있을 것입니다.',
      '말씀드린 대로 B2 증명서를 첨부하여 보내 드립니다. 서류가 더 필요하시면 기꺼이 추가로 제출하겠습니다.',
      '다시 소식 주시기를 기다리겠습니다.',
      '안녕히 계십시오.\n류다인 드림'
    ],
    notes: [
      { de: '…, dass Sie sich gestern so viel Zeit für mich genommen haben', ko: 'sich Zeit nehmen für = …을 위해 시간을 내다예요. 감사의 이유가 구체적이에요.' },
      { de: 'Besonders beeindruckt hat mich, wie …', ko: '과거분사를 첫 자리에 두어 강조했어요. 뒤의 wie 문장이 주어 역할을 해요.' },
      { de: 'Sie haben erwähnt, dass …', ko: '상대가 한 말을 다시 꺼내서 주의 깊게 들었다는 것을 보여 줬어요.' },
      { de: 'Gerade hier könnte ich … einbringen.', ko: '회사의 필요와 내 강점을 gerade hier로 이었어요. 접속법 II라 자랑처럼 들리지 않아요.' },
      { de: 'reiche ich diese gern nach', ko: 'nachreichen = (서류를) 나중에 추가로 내다예요. nach가 맨 끝에 와요.' }
    ]
  }
},

/* ═══════════════════════ C1 ═══════════════════════ */
{
  id: 'c1-01', level: 'C1', no: 1,
  title: 'Künstliche Intelligenz im Studium', titleKo: '논증문 쓰기: 대학 공부와 AI',
  type: 'Erörterung', typeKo: '논증문',
  exam: 'C1 시험과 대학 과제에서 쓰는 논증문(Erörterung) 유형',
  time: 50, words: [250, 320],
  intro: '찬반 근거를 모두 살핀 뒤 내 입장을 세우고 제안까지 하는 논증문을 써요. C1에서는 근거의 무게를 비교하는 표현과 명사 중심 문체가 중요해요.',
  goals: ['찬성과 반대 근거를 균형 있게 제시해요', 'Dem steht entgegen, Schwerer wiegt, Ausschlaggebend ist처럼 근거의 무게를 비교해요', '접속사 문장을 명사구로 바꿔 글을 압축해요'],
  aufbau: [
    { de: 'Einleitung', ko: '도입: 왜 지금 이 주제인가', ex: 'Seit KI-Programme … zugänglich sind, hat sich das Studium spürbar verändert.' },
    { de: 'Pro-Argumente', ko: '찬성 근거', ex: 'Für die Nutzung spricht in erster Linie, dass …' },
    { de: 'Contra-Argumente', ko: '반대 근거', ex: 'Dem steht allerdings entgegen, dass …' },
    { de: 'Abwägung und Stellungnahme', ko: '비교와 내 입장', ex: 'Wägt man die Argumente gegeneinander ab, so …' },
    { de: 'Vorschlag', ko: '제안', ex: 'Hochschulen sollten daher klare Richtlinien erarbeiten, …' },
    { de: 'Schluss', ko: '결론', ex: 'Abschließend lässt sich festhalten: …' }
  ],
  tipps: [
    '제목을 한 줄 달고 시작해도 좋아요. 도입은 주제가 왜 중요해졌는지로 시작해요.',
    '반대 근거 가운데 더 무거운 것을 뒤에 두면 입장으로 넘어가기 자연스러워요. Schwerer wiegt jedoch …',
    'C1에서는 ich를 줄이고 man, 수동, sich lassen 같은 객관적인 표현을 섞어요.',
    '같은 연결어를 되풀이하지 말고 바꿔 써요. außerdem → zudem, darüber hinaus / aber → allerdings, jedoch'
  ],
  fehler: [
    { f: 'Meines Erachtens nach überwiegen die Vorteile.', r: 'Meines Erachtens überwiegen die Vorteile.', e: 'Meines Erachtens에는 nach를 붙이지 않아요. Meiner Meinung nach와 섞어 쓴 실수예요.' },
    { f: 'Je häufiger KI genutzt wird, desto wichtiger klare Regeln werden.', r: 'Je häufiger KI genutzt wird, desto wichtiger werden klare Regeln.', e: 'desto + 형용사 다음에는 동사가 바로 와요.' },
    { f: 'Aufgrund dessen, weil KI Fehler macht, …', r: 'Weil KI Fehler macht, … / Aufgrund der Fehleranfälligkeit von KI …', e: '이유 표현을 두 번 겹쳐 썼어요. 접속사 문장과 명사구 가운데 하나만 써요.' },
    { f: 'Die Studenten sollen KI nicht benutzen, weil es ist gefährlich.', r: 'Studierende sollten KI nicht unkritisch nutzen, da sie häufig fehlerhafte Informationen liefert.', e: 'weil/da 문장은 동사가 맨 끝이에요. C1에서는 「위험하다」 대신 무엇이 왜 문제인지 구체적으로 써요.' }
  ],
  redemittel: [
    { g: '도입', items: [['In den letzten Jahren hat … stark an Bedeutung gewonnen.', '최근 몇 년 사이 …의 중요성이 크게 커졌어요.'], ['Kaum ein Thema wird derzeit so kontrovers diskutiert wie …', '요즘 …만큼 논란이 큰 주제는 드물어요.'], ['Im Folgenden sollen die wichtigsten Argumente abgewogen werden.', '아래에서는 가장 중요한 논거를 따져 보려 해요.']] },
    { g: '찬성 근거', items: [['Für … spricht in erster Linie, dass …', '…을 지지하는 가장 큰 근거는 …이에요.'], ['Ein gewichtiges Argument ist …', '무게 있는 논거는 …이에요.'], ['Nicht zu unterschätzen ist zudem, dass …', '또한 …라는 점도 가볍게 볼 수 없어요.']] },
    { g: '반대 근거', items: [['Dem steht allerdings entgegen, dass …', '그러나 이에 맞서는 것은 …라는 점이에요.'], ['Kritisch zu sehen ist jedoch …', '하지만 …은 비판적으로 보아야 해요.'], ['Gegner verweisen darauf, dass …', '반대하는 사람들은 …라는 점을 지적해요.'], ['Schwerer wiegt jedoch ein anderes Argument: …', '그러나 더 무거운 논거는 따로 있어요.']] },
    { g: '비교와 입장', items: [['Wägt man die Argumente gegeneinander ab, so …', '논거들을 서로 견주어 보면 …'], ['Meines Erachtens überwiegen …', '제가 보기에는 …이 더 커요.'], ['Ausschlaggebend ist für mich, dass …', '저에게 결정적인 것은 …라는 점이에요.']] },
    { g: '제안', items: [['Es wäre wünschenswert, dass …', '…라면 바람직할 거예요.'], ['Denkbar wäre etwa, dass …', '예를 들어 …하는 방안을 생각해 볼 수 있어요.'], ['… sollten klare Richtlinien erarbeiten, die …', '…은 …하는 분명한 지침을 마련해야 해요.']] },
    { g: '결론', items: [['Abschließend lässt sich festhalten, dass …', '끝으로 …라고 정리할 수 있어요.'], ['Entscheidend wird sein, ob es gelingt, …', '…에 성공하느냐가 관건이 될 거예요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Meines Erachtens nach überwiegen die Vorteile.', a: ['Meines Erachtens überwiegen die Vorteile.', 'Meiner Meinung nach überwiegen die Vorteile.', 'Meiner Ansicht nach überwiegen die Vorteile.'], e: 'Meines Erachtens 자체가 「내 생각에는」이라 nach가 필요 없어요.' },
    { t: 'fill', q: 'Dem ___ entgegen, dass KI-Texte häufig Fehler enthalten.', a: ['steht'], e: 'etwas steht etwas entgegen = 무엇이 무엇에 맞서다. 반대 근거를 꺼낼 때 써요.' },
    { t: 'fix', q: 'Je häufiger KI genutzt wird, desto wichtiger klare Regeln werden.', a: ['Je häufiger KI genutzt wird, desto wichtiger werden klare Regeln.'], e: 'desto 문장은 「desto + 비교급 + 동사 + 주어」 순서예요.' },
    { t: 'mc', q: '반대 측의 근거를 소개할 때 알맞은 것은?', o: ['Gegner verweisen darauf, dass …', 'Aus diesem Grund …', 'Infolgedessen …'], a: 0, e: 'Aus diesem Grund와 Infolgedessen은 앞 내용의 결과를 말할 때 써요.' },
    { t: 'fill', q: '___ man die Argumente gegeneinander ab, so überwiegen die Vorteile.', a: ['Wägt'], e: 'wenn 없이 동사를 맨 앞에 둔 조건문이에요. abwägen → Wägt man … ab.' },
    { t: 'mc', q: '「Weil KI immer häufiger genutzt wird, …」를 명사구로 바꾼 것은?', o: ['Wegen der zunehmenden Nutzung von KI …', 'Wegen KI immer häufiger genutzt …', 'Trotz der häufigen KI …'], a: 0, e: '동사 nutzen → 명사 die Nutzung, immer häufiger → zunehmend. wegen + 2격이에요.' }
  ],
  aufgabe: {
    lead: 'Viele Hochschulen diskutieren darüber, ob Studierende KI-Programme wie Chatbots für Hausarbeiten nutzen dürfen. Schreiben Sie einen argumentativen Text zum Thema „Künstliche Intelligenz im Studium – Hilfe oder Gefahr?“',
    punkte: ['Erläutern Sie, warum das Thema an Bedeutung gewinnt.', 'Stellen Sie Argumente für und gegen die Nutzung dar.', 'Nehmen Sie begründet Stellung.', 'Machen Sie einen Vorschlag für den Umgang mit KI an Hochschulen.'],
    close: 'Schreiben Sie etwa 250–320 Wörter.',
    ko: {
      lead: '많은 대학이 학생들이 과제에 챗봇 같은 AI 프로그램을 써도 되는지 논의하고 있어요. 「대학 공부와 AI – 도움일까요, 위험일까요?」를 주제로 논증문을 쓰세요.',
      punkte: ['이 주제가 왜 중요해지고 있는지 설명하세요.', 'AI 사용에 찬성하는 근거와 반대하는 근거를 제시하세요.', '근거를 들어 내 입장을 밝히세요.', '대학에서 AI를 어떻게 다루면 좋을지 제안하세요.'],
      close: '250–320단어 정도로 쓰세요.'
    }
  },
  check: ['도입에서 주제가 중요해진 이유를 썼어요.', '찬성 근거를 두 가지 이상 썼어요.', '반대 근거를 두 가지 이상 썼어요.', '근거를 비교한 뒤 내 입장을 밝혔어요.', '구체적인 제안을 했어요.', '결론 문단으로 끝냈어요.', '같은 연결어를 되풀이하지 않았어요.', '250단어 이상 썼어요.'],
  muster: {
    de: [
      'Künstliche Intelligenz im Studium – Hilfe oder Gefahr?',
      'Seit KI-Programme wie Chatbots für jeden kostenlos zugänglich sind, hat sich das Studium spürbar verändert. Innerhalb weniger Sekunden lassen sich Texte zusammenfassen, Gliederungen erstellen oder ganze Absätze formulieren. Kaum eine Frage wird an Hochschulen derzeit so kontrovers diskutiert wie die, ob und in welchem Umfang Studierende solche Werkzeuge nutzen dürfen.',
      'Für die Nutzung spricht in erster Linie, dass KI den Zugang zu Wissen erleichtert. Wer etwa mit einem komplexen Fachtext kämpft, kann sich Begriffe erklären lassen und so schneller zum Kern vordringen. Nicht zu unterschätzen ist zudem, dass gerade Studierende, die nicht in ihrer Muttersprache studieren, ihre Texte sprachlich überprüfen können. Darüber hinaus helfen die Programme dabei, erste Ideen zu ordnen und eine Arbeit sinnvoll zu gliedern.',
      'Dem steht allerdings entgegen, dass die Programme häufig fehlerhafte oder sogar erfundene Informationen liefern. Wer sich blind auf sie verlässt, übernimmt diese Fehler. Schwerer wiegt jedoch ein anderes Argument: Wer das Schreiben vollständig auslagert, trainiert genau die Fähigkeiten nicht, die ein Studium vermitteln soll – eigenständiges Denken und präzises Argumentieren.',
      'Wägt man die Argumente gegeneinander ab, so halte ich ein generelles Verbot weder für sinnvoll noch für durchsetzbar. Ausschlaggebend ist für mich nicht die Frage, ob KI genutzt wird, sondern wie.',
      'Hochschulen sollten daher klare Richtlinien erarbeiten, die festlegen, wofür KI eingesetzt werden darf. Denkbar wäre etwa, dass Studierende in jeder Hausarbeit angeben, welche Hilfsmittel sie verwendet haben. Zugleich müssten Prüfungsformen stärker auf mündliche Verteidigung und Reflexion setzen.',
      'Abschließend lässt sich festhalten: KI ist weder Wundermittel noch Bedrohung. Entscheidend wird sein, ob es gelingt, Studierende zu einem verantwortungsvollen Umgang mit ihr zu befähigen.'
    ],
    ko: [
      '대학 공부와 AI – 도움일까요, 위험일까요?',
      '챗봇 같은 AI 프로그램을 누구나 무료로 쓸 수 있게 된 뒤로 대학 공부는 눈에 띄게 달라졌어요. 몇 초 만에 글을 요약하고, 개요를 짜고, 문단 전체를 써 낼 수 있어요. 학생들이 이런 도구를 써도 되는지, 쓴다면 어디까지 써도 되는지만큼 요즘 대학에서 논란이 큰 문제는 드물어요.',
      '사용을 지지하는 가장 큰 근거는 AI가 지식에 다가가는 길을 쉽게 해 준다는 점이에요. 예를 들어 어려운 전공 글과 씨름하는 학생은 개념 설명을 받아 핵심에 더 빨리 다가갈 수 있어요. 또한 특히 모국어가 아닌 언어로 공부하는 학생들이 자기 글의 언어를 점검할 수 있다는 점도 가볍게 볼 수 없어요. 나아가 프로그램은 처음 떠오른 생각을 정리하고 글의 구성을 짜는 데도 도움이 돼요.',
      '그러나 이에 맞서는 것은 프로그램이 자주 틀리거나 심지어 지어낸 정보를 내놓는다는 점이에요. 프로그램을 무작정 믿는 사람은 그 오류를 그대로 가져가게 돼요. 하지만 더 무거운 논거는 따로 있어요. 글쓰기를 통째로 맡겨 버리는 사람은 대학 공부가 길러 주어야 할 바로 그 능력, 곧 스스로 생각하고 정확하게 논증하는 능력을 기르지 못해요.',
      '논거들을 견주어 보면 저는 전면 금지가 의미 있지도 않고 실제로 지켜질 수도 없다고 봐요. 저에게 결정적인 것은 AI를 쓰느냐가 아니라 어떻게 쓰느냐예요.',
      '그러므로 대학은 AI를 어디에 써도 되는지 정하는 분명한 지침을 마련해야 해요. 예를 들어 학생이 과제마다 어떤 도구를 썼는지 밝히게 하는 방안을 생각해 볼 수 있어요. 동시에 시험 방식도 구술 방어와 성찰에 더 무게를 두어야 할 거예요.',
      '끝으로 이렇게 정리할 수 있어요. AI는 만능 해결책도 위협도 아니에요. 관건은 학생들이 AI를 책임 있게 다룰 수 있도록 길러 내는 데 성공하느냐예요.'
    ],
    notes: [
      { de: 'Innerhalb weniger Sekunden lassen sich Texte zusammenfassen …', ko: 'sich lassen + 원형으로 수동의 뜻을 객관적으로 표현했어요. innerhalb + 2격이에요.' },
      { de: 'Kaum eine Frage wird … so kontrovers diskutiert wie die, ob …', ko: 'die가 앞의 Frage를 다시 가리키고, 그 내용을 ob 문장으로 풀었어요.' },
      { de: 'Dem steht allerdings entgegen, dass …', ko: '찬성 근거에서 반대 근거로 넘어가는 C1다운 연결이에요.' },
      { de: 'Schwerer wiegt jedoch ein anderes Argument:', ko: '반대 근거 가운데 더 무거운 것을 뒤에 두어 입장으로 이어지게 했어요.' },
      { de: 'nicht die Frage, ob KI genutzt wird, sondern wie', ko: 'nicht … sondern으로 논점을 「쓰느냐」에서 「어떻게 쓰느냐」로 옮겼어요.' },
      { de: 'Zugleich müssten Prüfungsformen …', ko: '접속법 II müssten으로 제안을 단정하지 않고 부드럽게 했어요.' }
    ]
  }
},
{
  id: 'c1-02', level: 'C1', no: 2,
  title: 'Eine Grafik beschreiben und auswerten', titleKo: '그래프 설명하고 해석하기',
  type: 'Grafikbeschreibung', typeKo: '그래프 설명',
  exam: 'TestDaF·대학 과제에서 쓰는 그래프 설명 유형',
  time: 40, words: [200, 260],
  intro: '막대그래프를 보고 무엇을 보여 주는지, 어떤 변화가 있는지, 왜 그런지를 쓰고, 한국의 상황과 비교해요. 수치를 정확한 표현으로 옮기는 것이 핵심이에요.',
  goals: ['그래프의 주제, 출처, 기간을 첫 문단에 써요', 'um과 auf, Prozent와 Prozentpunkt를 정확히 구분해요', '변화의 이유를 vermutlich, lässt sich … zurückführen으로 조심스럽게 추측해요'],
  aufbau: [
    { de: 'Einleitung', ko: '무엇을 보여 주는 그래프인가', ex: 'Die Grafik gibt Auskunft darüber, …' },
    { de: 'Hauptergebnisse', ko: '가장 눈에 띄는 결과', ex: 'Auffällig ist zunächst, dass …' },
    { de: 'Veränderungen', ko: '변화', ex: 'Der Anteil … ist von 38 auf 44 Prozent gestiegen.' },
    { de: 'Gründe', ko: '이유 추측', ex: 'Diese Entwicklung lässt sich vermutlich darauf zurückführen, dass …' },
    { de: 'Vergleich', ko: '한국과 비교', ex: 'In Korea sieht die Situation etwas anders aus.' },
    { de: 'Fazit', ko: '정리', ex: 'Insgesamt zeigt die Grafik deutlich, dass …' }
  ],
  tipps: [
    '숫자를 모두 나열하지 말고 가장 큰 것, 가장 많이 변한 것, 변하지 않은 것을 골라 써요.',
    'von 38 auf 44 Prozent = 38%에서 44%로, um 6 Prozentpunkte = 6%포인트만큼. 백분율끼리의 차이는 Prozentpunkte예요.',
    'knapp die Hälfte(50%보다 조금 적게), gut ein Viertel(25%보다 조금 많게)처럼 어림 표현을 섞으면 글이 자연스러워요.',
    '그래프에 없는 이유는 단정하지 않아요. vermutlich, möglicherweise, lässt sich … erklären을 써요.'
  ],
  fehler: [
    { f: 'Der Anteil ist um 17 Prozent gesunken. (31 % → 17 %)', r: 'Der Anteil ist auf 17 Prozent gesunken.', e: '도착한 값은 auf, 변한 폭은 um이에요. 31%에서 17%로 내려갔으니 auf 17 Prozent예요.' },
    { f: 'Der Anteil ist um 14 Prozent gesunken. (31 % → 17 %)', r: 'Der Anteil ist um 14 Prozentpunkte gesunken.', e: '백분율끼리의 차이는 Prozentpunkte예요.' },
    { f: 'Die Grafik zeigt über die Verkehrsmittel …', r: 'Die Grafik gibt Auskunft über die Verkehrsmittel …', e: 'zeigen은 4격 목적어를 바로 받아요. über를 쓰려면 Auskunft geben über, informieren über를 써요.' },
    { f: 'Das Fahrrad ist gestiegen.', r: 'Der Anteil der Radfahrer ist gestiegen.', e: '오르고 내리는 것은 자전거가 아니라 자전거 이용자의 비율이에요.' }
  ],
  redemittel: [
    { g: '그래프 소개', items: [['Die Grafik gibt Auskunft darüber, wie/wie viele …', '이 그래프는 …에 대해 알려 줘요.'], ['Das Säulendiagramm zeigt …', '이 막대그래프는 …을 보여 줘요.'], ['Die Angaben stammen aus …', '자료의 출처는 …이에요.'], ['Verglichen werden die Jahre 2015 und 2025.', '2015년과 2025년을 비교해요.']] },
    { g: '결과 말하기', items: [['Auffällig ist zunächst, dass …', '먼저 눈에 띄는 것은 …이에요.'], ['An erster Stelle stehen …, gefolgt von …', '1위는 …이고, 그 뒤를 …이 이어요.'], ['Den größten Anteil machen … aus.', '가장 큰 비율을 차지하는 것은 …이에요.'], ['knapp die Hälfte / gut ein Viertel / fast ein Drittel', '절반에 조금 못 미치는 / 4분의 1이 조금 넘는 / 거의 3분의 1']] },
    { g: '변화 말하기', items: [['Der Anteil ist von 38 auf 44 Prozent gestiegen.', '비율이 38%에서 44%로 올랐어요.'], ['… ist um acht Prozentpunkte gestiegen.', '…이 8%포인트 올랐어요.'], ['… hat stark an Bedeutung verloren.', '…의 비중이 크게 줄었어요.'], ['… ist mit 12 Prozent gleich geblieben.', '…은 12%로 그대로예요.']] },
    { g: '이유 추측', items: [['Diese Entwicklung lässt sich vermutlich darauf zurückführen, dass …', '이 변화는 아마 …에서 비롯된 것으로 볼 수 있어요.'], ['Ein möglicher Grund dafür ist …', '그 이유로 …을 들 수 있어요.'], ['Zum einen …, zum anderen …', '한편으로는 …, 다른 한편으로는 …']] },
    { g: '비교와 정리', items: [['In meinem Heimatland sieht die Situation etwas anders aus.', '우리나라의 상황은 조금 달라요.'], ['Ähnlich wie in Deutschland …', '독일과 비슷하게 …'], ['Insgesamt zeigt die Grafik deutlich, dass …', '전체적으로 이 그래프는 …을 분명히 보여 줘요.']] }
  ],
  uebung: [
    { t: 'mc', q: '31%에서 17%로 내려갔을 때 바른 문장은?', o: ['Der Anteil ist um 17 Prozent gesunken.', 'Der Anteil ist auf 17 Prozent gesunken.', 'Der Anteil ist bis 17 Prozent gesunken.'], a: 1, e: '도착한 값은 auf예요. um은 변한 폭(14%포인트)을 말할 때 써요.' },
    { t: 'fill', q: 'Der Anteil der Radfahrer ist ___ acht Prozentpunkte gestiegen.', a: ['um'], e: '변한 폭은 um이에요.' },
    { t: 'mc', q: '44%를 어림해서 말한 것으로 알맞은 것은?', o: ['knapp die Hälfte', 'gut ein Drittel', 'fast ein Viertel'], a: 0, e: 'knapp = 「조금 못 미치는」. 44%는 절반에 조금 못 미쳐요.' },
    { t: 'fill', q: 'Diese Entwicklung lässt sich vermutlich darauf ___, dass das Ticket günstiger geworden ist.', a: ['zurückführen'], e: 'etwas auf etwas zurückführen = 무엇의 원인을 무엇에서 찾다.' },
    { t: 'fix', q: 'Die Grafik zeigt über die Verkehrsmittel von Studierenden.', a: ['Die Grafik gibt Auskunft über die Verkehrsmittel von Studierenden.', 'Die Grafik informiert über die Verkehrsmittel von Studierenden.', 'Die Grafik zeigt die Verkehrsmittel von Studierenden.'], e: 'zeigen 뒤에는 über 없이 4격이 와요. über를 쓰려면 Auskunft geben이나 informieren을 써요.' },
    { t: 'mc', q: '버스·전철이 1위, 자전거가 2위일 때 알맞은 문장은?', o: ['An erster Stelle stehen Bus und Bahn, gefolgt vom Fahrrad.', 'Bus und Bahn sind erster, Fahrrad ist zweiter.', 'Zuerst kommt der Bus, dann gefolgt das Fahrrad.'], a: 0, e: 'an erster Stelle stehen, gefolgt von + 3격이 순위를 말하는 고정 표현이에요.' }
  ],
  aufgabe: {
    lead: 'Die Grafik zeigt, mit welchen Verkehrsmitteln die Studierenden einer deutschen Universität in den Jahren 2015 und 2025 hauptsächlich zur Hochschule gekommen sind.',
    chart: {
      title: 'Wie kommen Studierende zur Hochschule?',
      unit: 'Angaben in Prozent',
      source: 'Quelle: Studierendenbefragung (Beispieldaten für den Unterricht)',
      series: ['2015', '2025'],
      rows: [
        { label: 'Bus und Bahn', ko: '버스·전철', v: [38, 44] },
        { label: 'Fahrrad', ko: '자전거', v: [19, 27] },
        { label: 'Auto', ko: '자동차', v: [31, 17] },
        { label: 'zu Fuß', ko: '걸어서', v: [12, 12] }
      ]
    },
    punkte: ['Beschreiben Sie, was die Grafik zeigt.', 'Nennen Sie die wichtigsten Ergebnisse und Veränderungen.', 'Nennen Sie mögliche Gründe für die Veränderungen.', 'Beschreiben Sie die Situation in Ihrem Heimatland und vergleichen Sie.'],
    close: 'Schreiben Sie etwa 200–260 Wörter.',
    ko: {
      lead: '이 그래프는 독일의 한 대학 학생들이 2015년과 2025년에 주로 어떤 교통수단으로 학교에 왔는지 보여 줘요.',
      punkte: ['그래프가 무엇을 보여 주는지 설명하세요.', '가장 중요한 결과와 변화를 쓰세요.', '변화의 이유를 추측해 쓰세요.', '한국의 상황을 설명하고 비교하세요.'],
      close: '200–260단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문단에 주제, 출처, 비교 연도를 썼어요.', '1위와 가장 크게 변한 항목을 썼어요.', 'von … auf …와 um … Prozentpunkte를 바르게 썼어요.', '변하지 않은 항목도 썼어요.', '이유를 vermutlich 같은 말로 조심스럽게 추측했어요.', '한국과 비교했어요.', '정리 문장으로 끝냈어요.', '200단어 이상 썼어요.'],
  muster: {
    de: [
      'Die Grafik gibt Auskunft darüber, mit welchen Verkehrsmitteln Studierende einer deutschen Universität hauptsächlich zur Hochschule kommen. Verglichen werden die Jahre 2015 und 2025. Die Angaben stammen aus einer Befragung der Studierenden und sind in Prozent angegeben.',
      'Auffällig ist zunächst, dass Bus und Bahn in beiden Jahren an erster Stelle stehen. Ihr Anteil ist von 38 auf 44 Prozent gestiegen; damit fährt inzwischen knapp die Hälfte der Studierenden mit öffentlichen Verkehrsmitteln. Noch deutlicher hat das Fahrrad zugelegt: Der Anteil der Radfahrer stieg um acht Prozentpunkte auf 27 Prozent. Das Auto hat dagegen stark an Bedeutung verloren. Fuhren 2015 noch 31 Prozent mit dem eigenen Wagen, waren es 2025 nur noch 17 Prozent. Der Anteil derjenigen, die zu Fuß gehen, ist mit 12 Prozent gleich geblieben.',
      'Diese Entwicklung lässt sich vermutlich auf mehrere Ursachen zurückführen. Zum einen sind Parkplätze in der Nähe vieler Hochschulen knapp und teuer geworden. Zum anderen bieten günstige Semestertickets eine attraktive Alternative zum Auto. Hinzu kommt, dass viele Städte ihre Radwege ausgebaut haben.',
      'In Korea sieht die Situation etwas anders aus. Auch dort nutzen die meisten Studierenden U-Bahn und Bus. Das Fahrrad spielt in Großstädten wie Seoul jedoch eine eher geringe Rolle, weil die Wege oft sehr lang sind und es nicht überall sichere Radwege gibt.',
      'Insgesamt zeigt die Grafik deutlich, dass sich das Mobilitätsverhalten der Studierenden in Richtung umweltfreundlicher Verkehrsmittel verschoben hat.'
    ],
    ko: [
      '이 그래프는 독일의 한 대학 학생들이 주로 어떤 교통수단으로 학교에 오는지 알려 줘요. 2015년과 2025년을 비교하고 있어요. 자료는 학생 설문 조사에서 나왔으며 백분율로 나타냈어요.',
      '먼저 눈에 띄는 것은 두 해 모두 버스와 전철이 1위라는 점이에요. 그 비율은 38%에서 44%로 올랐어요. 이제 학생의 절반에 조금 못 미치는 수가 대중교통을 이용하는 셈이에요. 자전거는 더 뚜렷하게 늘었어요. 자전거 이용자의 비율은 8%포인트 올라 27%가 되었어요. 반면 자동차의 비중은 크게 줄었어요. 2015년에는 31%가 자기 차로 왔지만 2025년에는 17%에 그쳤어요. 걸어서 오는 학생의 비율은 12%로 그대로예요.',
      '이 변화는 아마 여러 원인에서 비롯된 것으로 볼 수 있어요. 한편으로는 많은 대학 근처의 주차 공간이 부족해지고 비싸졌어요. 다른 한편으로는 저렴한 학기 교통권이 자동차를 대신할 매력적인 선택지가 되었어요. 게다가 많은 도시가 자전거 도로를 넓혔어요.',
      '한국의 상황은 조금 달라요. 한국에서도 대부분의 학생이 지하철과 버스를 이용해요. 하지만 서울 같은 대도시에서는 이동 거리가 긴 경우가 많고 안전한 자전거 도로가 어디에나 있는 것은 아니어서 자전거의 비중이 비교적 작아요.',
      '전체적으로 이 그래프는 학생들의 이동 습관이 친환경 교통수단 쪽으로 옮겨 갔다는 것을 분명히 보여 줘요.'
    ],
    notes: [
      { de: 'Die Grafik gibt Auskunft darüber, mit welchen …', ko: '첫 문장에서 그래프의 주제를 간접의문문으로 정리했어요.' },
      { de: 'von 38 auf 44 Prozent / um acht Prozentpunkte auf 27 Prozent', ko: '출발값은 von, 도착값은 auf, 변한 폭은 um이에요. 백분율 차이는 Prozentpunkte예요.' },
      { de: 'Fuhren 2015 noch 31 Prozent …, waren es 2025 nur noch 17 Prozent.', ko: '동사를 맨 앞에 둔 문장 두 개로 과거와 현재를 맞대어 보여 줬어요.' },
      { de: 'der Anteil derjenigen, die zu Fuß gehen', ko: 'derjenigen(2격 복수) + 관계문 = 「…하는 사람들의」.' },
      { de: 'lässt sich vermutlich auf … zurückführen', ko: '그래프에 없는 이유라서 vermutlich로 조심스럽게 추측했어요.' }
    ]
  }
},
{
  id: 'c1-03', level: 'C1', no: 3,
  title: 'E-Mail an eine Professorin', titleKo: '교수님께 기한 연장 요청하기',
  type: 'Formelle E-Mail', typeKo: '대학 격식 이메일',
  exam: 'Goethe-Zertifikat C1 쓰기 Teil 2(격식 메시지)와 비슷한 유형 · 대학에서 교수에게 쓰는 메일',
  time: 20, words: [100, 140],
  intro: '과제 제출 기한을 늦춰 달라고 교수님께 부탁하는 이메일을 써요. 짧은 글이지만 호칭, 제목, 사정 설명, 부탁하는 표현을 모두 알맞게 써야 해요.',
  goals: ['교수에게 맞는 호칭과 제목(Betreff)을 써요', '사정을 변명처럼 들리지 않게 간결하고 사실대로 설명해요', '부탁을 Konjunktiv II와 명사구로 격식 있게 표현해요'],
  aufbau: [
    { de: 'Betreff', ko: '제목', ex: 'Bitte um Fristverlängerung – Hausarbeit im Seminar „Sprache und Migration“' },
    { de: 'Anrede', ko: '부르는 말', ex: 'Sehr geehrte Frau Professorin Lindner,' },
    { de: 'Vorstellung und Anliegen', ko: '내가 누구인지와 용건', ex: 'ich besuche in diesem Semester Ihr Seminar … und wende mich mit einer Bitte an Sie.' },
    { de: 'Situation', ko: '사정', ex: 'Aufgrund einer Erkrankung konnte ich … nicht an meiner Hausarbeit arbeiten.' },
    { de: 'Bitte mit konkretem Termin', ko: '구체적인 날짜를 넣은 부탁', ex: 'Ich möchte Sie daher fragen, ob es möglich wäre, die Abgabefrist bis zum 14. März zu verlängern.' },
    { de: 'Dank und Gruß', ko: '감사와 끝인사', ex: 'Für Ihr Verständnis danke ich Ihnen im Voraus. / Mit freundlichen Grüßen / Doyun Lim' }
  ],
  tipps: [
    '교수에게는 Sehr geehrte Frau Professorin Lindner, / Sehr geehrter Herr Professor Lindner,라고 써요. 직함은 Prof.로 줄여도 되지만, Hallo로 시작하거나 성을 빼고 쓰지 않아요.',
    '제목만 읽어도 용건을 알 수 있게 써요. 무엇을 부탁하는지와 어느 수업인지를 넣어요.',
    '교수는 수강생을 모두 기억하지 못해요. 첫 문장에서 어느 수업을 듣는 누구인지 밝히고, 끝에 학번을 적어요.',
    '사정은 한두 문장이면 충분해요. 길게 사과하기보다 새 날짜와 증빙(진단서, 지금까지 쓴 부분)을 제시하면 부탁이 받아들여지기 쉬워요.'
  ],
  fehler: [
    { f: 'Hallo Frau Lindner,', r: 'Sehr geehrte Frau Professorin Lindner,', e: '교수에게 쓰는 첫 메일은 격식 있는 호칭과 직함으로 시작해요.' },
    { f: 'Ich brauche unbedingt mehr Zeit.', r: 'Wäre es möglich, die Abgabefrist um eine Woche zu verlängern?', e: '요구가 아니라 부탁이에요. Konjunktiv II로 가능한지 물어요.' },
    { f: 'Ich konnte wegen privaten Problemen leider gar nichts machen.', r: 'Aus persönlichen Gründen konnte ich in den letzten zwei Wochen nicht an der Arbeit schreiben.', e: '「아무것도 못 했다」 같은 막연한 말 대신 기간과 사실을 써요. 이유는 aus persönlichen Gründen처럼 명사구로 말하면 격식 있어요.' },
    { f: 'Ich bitte um Verlängerung von der Frist bis 14. März.', r: 'Ich bitte um eine Verlängerung der Frist bis zum 14. März.', e: '격식 있는 글에서는 von + 3격 대신 2격을 써요. 날짜 앞에는 bis zum을 써요.' }
  ],
  redemittel: [
    { g: '호칭과 제목', items: [['Sehr geehrte Frau Professorin Lindner,', '린드너 교수님께 (여자)'], ['Sehr geehrter Herr Professor Lindner,', '린드너 교수님께 (남자)'], ['Betreff: Bitte um Fristverlängerung', '제목: 기한 연장 요청'], ['Betreff: Frage zur Hausarbeit im Seminar „…“', '제목: 「…」 세미나 과제에 관한 질문']] },
    { g: '용건 꺼내기', items: [['Ich besuche in diesem Semester Ihr Seminar „…“.', '이번 학기에 교수님의 「…」 세미나를 수강하고 있습니다.'], ['Ich wende mich mit einer Bitte an Sie.', '부탁드릴 일이 있어 연락드립니다.'], ['Ich schreibe Ihnen wegen meiner Hausarbeit.', '과제 때문에 메일을 드립니다.']] },
    { g: '사정 설명하기', items: [['Aufgrund einer Erkrankung konnte ich zwei Wochen lang nicht arbeiten.', '병으로 2주 동안 작업하지 못했습니다.'], ['Aus persönlichen Gründen …', '개인적인 사정으로 …'], ['Dadurch bin ich in Verzug geraten.', '그 때문에 일정이 늦어졌습니다.'], ['Trotz aller Bemühungen kann ich den Abgabetermin nicht einhalten.', '온갖 노력을 했지만 제출 기한을 지킬 수 없습니다.']] },
    { g: '부탁하기', items: [['Wäre es möglich, die Abgabefrist bis zum 14. März zu verlängern?', '제출 기한을 3월 14일까지 연장하는 것이 가능하겠습니까?'], ['Ich möchte Sie daher fragen, ob …', '그래서 …인지 여쭙고 싶습니다.'], ['Ich wäre Ihnen sehr dankbar, wenn Sie mir eine Woche mehr Zeit geben könnten.', '일주일 더 시간을 주신다면 대단히 감사하겠습니다.'], ['Ein ärztliches Attest reiche ich gern nach.', '진단서는 추후에 제출하겠습니다.']] },
    { g: '감사와 끝인사', items: [['Für Ihr Verständnis danke ich Ihnen im Voraus.', '이해해 주시리라 믿고 미리 감사드립니다.'], ['Vielen Dank für Ihre Mühe.', '수고해 주셔서 감사합니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오']] }
  ],
  uebung: [
    { t: 'mc', q: '여자 교수에게 쓰는 첫 메일의 호칭으로 알맞은 것은?', o: ['Hallo Frau Lindner,', 'Sehr geehrte Frau Professorin Lindner,', 'Liebe Professorin,'], a: 1, e: 'Sehr geehrte + Frau + 직함 + 성 순서로 써요.' },
    { t: 'fill', q: 'Wäre es möglich, die Abgabefrist ___ zwei Wochen zu verlängern?', a: ['um'], e: '얼마만큼 늘리는지는 um으로 말해요. bis zum 14. März는 언제까지인지를 말해요.' },
    { t: 'fix', q: 'Ich bitte um Verlängerung von der Frist.', a: ['Ich bitte um eine Verlängerung der Frist.', 'Ich bitte um Verlängerung der Frist.', 'Ich bitte um die Verlängerung der Frist.', 'Ich bitte um eine Fristverlängerung.', 'Ich bitte um Fristverlängerung.'], e: '격식 있는 글에서는 von der Frist 대신 2격 der Frist를 써요. 한 낱말 Fristverlängerung으로 써도 돼요.' },
    { t: 'fill', q: 'Ein ärztliches Attest ___ ich gern nach.', a: ['reiche', 'liefere'], e: 'etwas nachreichen = 서류를 나중에 제출하다. 분리동사라 nach가 끝으로 가요.' },
    { t: 'mc', q: '사정을 설명하는 문장으로 가장 알맞은 것은?', o: ['Ich hatte leider totalen Stress und habe nichts geschafft.', 'Aufgrund einer Erkrankung konnte ich zwei Wochen lang nicht an der Arbeit schreiben.', 'Es war nicht meine Schuld, dass ich nicht fertig bin.'], a: 1, e: '첫 문장은 구어체이고 셋째 문장은 변명처럼 들려요. 원인과 기간을 사실대로 쓴 문장이 알맞아요.' },
    { t: 'fill', q: 'Dadurch bin ich mit der Arbeit in ___ geraten.', a: ['Verzug', 'Rückstand'], e: 'in Verzug geraten = 일정이 늦어지다. in Rückstand geraten도 같은 뜻이에요.' }
  ],
  aufgabe: {
    lead: 'Sie besuchen an einer deutschen Universität das Seminar „Sprache und Migration“ bei Frau Professorin Lindner. Bis zum 28. Februar müssen Sie eine Hausarbeit abgeben. Weil Sie zwei Wochen krank waren, schaffen Sie das nicht rechtzeitig. Schreiben Sie Ihrer Professorin eine E-Mail.',
    punkte: ['Stellen Sie sich kurz vor und nennen Sie Ihr Anliegen.', 'Schildern Sie Ihre Situation.', 'Bitten Sie um eine Verlängerung und schlagen Sie einen neuen Abgabetermin vor.', 'Bedanken Sie sich.'],
    close: 'Schreiben Sie mindestens 100 Wörter. Denken Sie an einen passenden Betreff, die Anrede und den Gruß.',
    ko: {
      lead: '독일의 한 대학에서 린드너 교수님의 「언어와 이주」 세미나를 듣고 있어요. 2월 28일까지 과제를 내야 해요. 2주 동안 아팠기 때문에 제때 끝낼 수 없어요. 교수님께 이메일을 쓰세요.',
      punkte: ['짧게 자신을 소개하고 용건을 밝히세요.', '사정을 설명하세요.', '기한 연장을 부탁하고 새 제출일을 제안하세요.', '감사 인사를 하세요.'],
      close: '100단어 이상 쓰세요. 알맞은 제목, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['용건이 드러나는 제목(Betreff)을 썼어요.', 'Sehr geehrte Frau Professorin Lindner,로 시작했어요.', '어느 수업을 듣는지 밝혔어요.', '사정을 한두 문장으로 사실대로 썼어요.', '새 제출일을 구체적인 날짜로 제안했어요.', '부탁을 Konjunktiv II로 표현했어요.', '감사 인사와 끝인사를 썼어요.', '100단어 이상 썼어요.'],
  muster: {
    de: [
      'Betreff: Bitte um Fristverlängerung – Hausarbeit im Seminar „Sprache und Migration“',
      'Sehr geehrte Frau Professorin Lindner,',
      'ich besuche in diesem Semester Ihr Seminar „Sprache und Migration“ und wende mich mit einer Bitte an Sie.',
      'Aufgrund einer Erkrankung konnte ich in den vergangenen zwei Wochen nicht an meiner Hausarbeit arbeiten. Dadurch bin ich so sehr in Verzug geraten, dass ich den Abgabetermin am 28. Februar trotz aller Bemühungen nicht einhalten kann.',
      'Ich möchte Sie daher fragen, ob es möglich wäre, die Abgabefrist bis zum 14. März zu verlängern. Ein ärztliches Attest reiche ich selbstverständlich gern nach. Die Gliederung und das erste Kapitel liegen bereits vor; auf Wunsch sende ich Ihnen beides vorab zu.',
      'Für Ihr Verständnis danke ich Ihnen im Voraus.',
      'Mit freundlichen Grüßen\nDoyun Lim\n(Matrikelnummer 2087654)'
    ],
    ko: [
      '제목: 기한 연장 요청 – 「언어와 이주」 세미나 과제',
      '린드너 교수님께,',
      '저는 이번 학기에 교수님의 「언어와 이주」 세미나를 수강하고 있으며, 부탁드릴 일이 있어 연락드립니다.',
      '병으로 지난 2주 동안 과제를 쓰지 못했습니다. 그 때문에 일정이 크게 늦어져, 온갖 노력을 다해도 2월 28일 제출 기한을 지킬 수 없게 되었습니다.',
      '그래서 제출 기한을 3월 14일까지 연장해 주실 수 있는지 여쭙고 싶습니다. 진단서는 당연히 추후에 제출하겠습니다. 목차와 첫 장은 이미 완성되어 있으며, 원하시면 두 가지를 먼저 보내 드리겠습니다.',
      '이해해 주시리라 믿고 미리 감사드립니다.',
      '안녕히 계십시오.\n임도윤 드림\n(학번 2087654)'
    ],
    notes: [
      { de: 'Betreff: Bitte um Fristverlängerung – …', ko: '제목만 읽어도 무엇을 부탁하는지, 어느 수업인지 알 수 있어요. 실제 메일에서는 제목 칸에 쓰는 내용이에요.' },
      { de: 'ich besuche in diesem Semester Ihr Seminar …', ko: '첫 문장에서 내가 누구인지 밝혔어요. 교수가 바로 상황을 파악할 수 있어요.' },
      { de: 'Aufgrund einer Erkrankung …', ko: 'aufgrund + 2격으로 이유를 명사구에 담았어요. weil ich krank war보다 격식 있고 간결해요.' },
      { de: '… so sehr in Verzug geraten, dass …', ko: 'so … dass(너무 …해서 …하다)로 결과를 이었어요.' },
      { de: 'Ich möchte Sie daher fragen, ob es möglich wäre, …', ko: '간접의문문과 Konjunktiv II(wäre)를 함께 써서 부탁을 더 조심스럽게 표현했어요.' },
      { de: 'Die Gliederung und das erste Kapitel liegen bereits vor', ko: '지금까지 한 일을 보여 주면 부탁이 더 믿을 만해 보여요. vorliegen = 이미 나와 있다.' }
    ]
  }
},
{
  id: 'c1-04', level: 'C1', no: 4,
  title: 'Einen Sachtext zusammenfassen', titleKo: '글 요약하기',
  type: 'Zusammenfassung', typeKo: '요약문',
  exam: '대학 과제에서 쓰는 요약문 · digital TestDaF 쓰기 Aufgabe 2(글과 그래프 요약)에 필요한 요약 연습',
  time: 35, words: [80, 110],
  intro: '설명문 한 편을 읽고 100단어 안팎으로 요약해요. 요약문은 내 의견 없이 글쓴이와 전문가의 말을 내 문장으로 옮기는 글이에요. 누구의 말인지 드러내는 접속법 I과 zufolge, laut가 핵심이에요.',
  goals: ['첫 문장에 글의 제목과 주제를 담아요', '남의 말을 접속법 I과 laut, zufolge로 옮겨요', '예시와 세부 내용을 버리고 핵심만 내 말로 다시 써요'],
  aufbau: [
    { de: 'Einleitungssatz', ko: '첫 문장: 제목과 주제', ex: 'Der Text „…“ befasst sich mit der Frage, warum …' },
    { de: 'Kernaussage', ko: '핵심 주장', ex: 'Der Psychologin Anna Weber zufolge ist dieses Verhalten kein Zeichen von Faulheit.' },
    { de: 'Ursachen', ko: '원인', ex: 'Als Hauptursache nennt sie unangenehme Gefühle wie …' },
    { de: 'Folgen', ko: '결과', ex: 'Das Aufschieben führe zu …' },
    { de: 'Empfehlungen', ko: '권고', ex: 'Weber empfiehlt deshalb, Aufgaben in kleine Schritte zu gliedern.' }
  ],
  tipps: [
    '요약문은 현재 시제로 쓰고, 내 의견이나 평가를 넣지 않아요. Ich finde …, interessant, leider 같은 말은 빼요.',
    '읽으면서 단락마다 핵심어를 하나씩 적어 보세요. 이 글은 정의 → 원인 → 결과 → 권고 순서예요. 요약문도 이 순서를 따라가요.',
    '예시(집 청소, 휴대폰)와 되풀이되는 내용은 버려요. 여러 항목은 한 낱말로 묶어요. Stress, Schlafprobleme, schlechtes Gewissen → psychische Belastungen.',
    '원문 문장을 그대로 베끼지 않아요. 같은 뜻의 다른 낱말로 바꿔 쓰세요. zerlegen → gliedern, raten → empfehlen, die Beratung aufsuchen → Beratung in Anspruch nehmen.'
  ],
  fehler: [
    { f: 'Laut Weber sei Aufschieben keine Faulheit.', r: 'Laut Weber ist Aufschieben keine Faulheit.', e: 'laut, zufolge, nach Ansicht von이 이미 출처를 밝히므로 동사는 직설법으로 써요.' },
    { f: 'Der Text handelt über Prokrastination.', r: 'Der Text handelt von Prokrastination.', e: 'handeln von + 3격이에요. über를 쓰려면 Der Text informiert über …라고 해요.' },
    { f: 'Ich finde, dass der Text sehr interessant ist.', r: 'Der Text befasst sich mit den Ursachen des Aufschiebens.', e: '요약문에는 내 의견이나 평가를 쓰지 않아요.' },
    { f: 'Weber sagt, große Aufgaben lösen oft Angst aus.', r: 'Weber sagt, große Aufgaben lösten oft Angst aus.', e: '접속법 I(lösen)이 직설법과 모양이 같으면 접속법 II(lösten)나 würden + 원형(würden … auslösen)으로 바꿔 써요.' }
  ],
  redemittel: [
    { g: '첫 문장', items: [['Der Text „…“ befasst sich mit der Frage, warum …', '「…」라는 글은 왜 …인지를 다뤄요.'], ['In dem Text geht es um …', '이 글은 …에 관한 글이에요.'], ['Der Text handelt von …', '이 글은 …을 다뤄요.'], ['Der Artikel informiert über …', '이 기사는 …에 대해 알려 줘요.']] },
    { g: '남의 말 옮기기', items: [['Der Psychologin Anna Weber zufolge …', '심리학자 아나 베버에 따르면 …'], ['Laut Weber …', '베버에 따르면 …'], ['Nach Ansicht der Psychologin …', '그 심리학자의 견해로는 …'], ['Weber betont, dass …', '베버는 …이라고 강조해요.'], ['Als Hauptursache nennt sie …', '가장 큰 원인으로 …을 꼽아요.']] },
    { g: '원인과 결과', items: [['Ursache dafür sei …', '그 원인은 …이라고 해요.'], ['Hinzu kämen …', '여기에 …도 더해진다고 해요.'], ['Verschärft werde das Problem durch …', '…이 문제를 더 키운다고 해요.'], ['Dies führe zu …', '이것이 …으로 이어진다고 해요.']] },
    { g: '권고 옮기기', items: [['Weber empfiehlt deshalb, … zu …', '그래서 베버는 …하라고 권해요.'], ['Sie rät dazu, … zu …', '…하라고 조언해요.'], ['Wer …, solle …', '…하는 사람은 …해야 한다고 해요.']] },
    { g: '글의 흐름 잇기', items: [['Zunächst wird erklärt, was …', '먼저 …이 무엇인지 설명해요.'], ['Anschließend geht der Text auf … ein.', '이어서 글은 …을 다뤄요.'], ['Abschließend werden Empfehlungen gegeben.', '끝으로 권고를 제시해요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Der Text handelt ___ den Ursachen des Aufschiebens.', o: ['über', 'von', 'mit'], a: 1, e: 'handeln von + 3격이에요. sich befassen mit, informieren über와 구별해요.' },
    { t: 'fix', q: 'Laut Weber sei Aufschieben keine Faulheit.', a: ['Laut Weber ist Aufschieben keine Faulheit.'], e: 'laut가 이미 누구의 말인지 밝히므로 직설법 ist를 써요.' },
    { t: 'fill', q: 'Weber sagt, das Aufschieben ___ kurzfristig Erleichterung. (verschaffen, 접속법 I)', a: ['verschaffe'], e: '접속법 I의 3인칭 단수는 어간 + e예요. er verschafft → er verschaffe.' },
    { t: 'mc', q: '요약문에 알맞은 문장은?', o: ['Ich finde den Text sehr interessant, weil ich das Problem selbst kenne.', 'Weber empfiehlt, große Aufgaben in kleine Schritte zu gliedern.', 'Zum Beispiel putzt man die Wohnung oder schaut aufs Handy.'], a: 1, e: '첫 문장은 내 의견이고, 셋째 문장은 버려야 할 예시예요. 요약문에는 핵심 내용만 내 말로 옮겨요.' },
    { t: 'fill', q: 'Der Psychologin ___ hat das Verhalten wenig mit Faulheit zu tun.', a: ['zufolge', 'nach'], e: 'zufolge는 3격 명사 뒤에 놓여요. der Psychologin zufolge = 그 심리학자에 따르면. 같은 자리에 nach를 써도 돼요.' },
    { t: 'fill', q: 'Sie rät dazu, große Aufgaben in kleine Schritte zu ___.', a: ['zerlegen', 'gliedern', 'teilen', 'unterteilen'], e: 'etwas in + 4격 zerlegen = 무엇을 …으로 나누다. 요약문에서는 gliedern, unterteilen처럼 다른 낱말로 바꿔 쓰면 좋아요.' }
  ],
  aufgabe: {
    lead: 'Lesen Sie den folgenden Text. Fassen Sie ihn anschließend mit eigenen Worten zusammen.',
    brief: '„Morgen fange ich an“ – warum wir Wichtiges aufschieben\n\nFast alle Studierenden kennen die Situation: Die Hausarbeit müsste längst geschrieben sein, doch stattdessen wird die Wohnung geputzt oder aufs Handy geschaut. Fachleute nennen dieses Verhalten Prokrastination. Gemeint ist damit, dass wichtige Aufgaben immer wieder verschoben werden, obwohl man die negativen Folgen kennt. Mit Faulheit hat das nach Ansicht der Psychologin Anna Weber wenig zu tun. Wer aufschiebe, sei meist nicht untätig, sondern erledige andere, weniger wichtige Dinge.\n\nAls Hauptursache nennt Weber unangenehme Gefühle. Große Aufgaben lösten oft Angst vor dem Scheitern aus, und das Aufschieben verschaffe kurzfristig Erleichterung. Besonders gefährdet seien Menschen mit sehr hohen Ansprüchen an sich selbst: Aus Sorge, kein perfektes Ergebnis abzuliefern, fingen sie gar nicht erst an. Verstärkt werde das Problem durch unklare Aufgaben, weit entfernte Abgabetermine und die ständige Ablenkung durch digitale Medien.\n\nDie Folgen würden oft unterschätzt. Zwar gelinge es vielen, ihre Arbeit im letzten Moment doch noch fertigzustellen. Die Qualität leide jedoch häufig, und der wachsende Zeitdruck führe zu Stress, Schlafproblemen und einem schlechten Gewissen. In schweren Fällen verlängere sich das Studium, oder es werde ganz abgebrochen.\n\nWeber rät deshalb, große Aufgaben in kleine, überschaubare Schritte zu zerlegen und feste Arbeitszeiten einzuplanen. Hilfreich sei es außerdem, das Handy während dieser Zeiten auszuschalten und sich für erreichte Ziele zu belohnen. Auch feste Verabredungen zum gemeinsamen Lernen könnten helfen, weil man sich gegenüber anderen verpflichtet fühle. Wer trotz solcher Maßnahmen dauerhaft unter dem Aufschieben leide, solle die psychologische Beratung seiner Hochschule aufsuchen.',
    punkte: ['Nennen Sie das Thema und die Kernaussage des Textes.', 'Geben Sie die wichtigsten Ursachen und Folgen wieder.', 'Geben Sie die Empfehlungen der Psychologin wieder.', 'Schreiben Sie sachlich und ohne eigene Meinung.'],
    close: 'Schreiben Sie etwa 80–110 Wörter.',
    ko: {
      lead: '다음 글을 읽으세요(연습용으로 쓴 글이에요). 그런 다음 내 말로 요약하세요.',
      brief: '「내일부터 시작할게」 – 우리는 왜 중요한 일을 미룰까\n\n대학생이라면 거의 누구나 아는 상황이 있어요. 과제는 진작 썼어야 하는데, 그 대신 집을 청소하거나 휴대폰을 들여다봐요. 전문가들은 이런 행동을 미루기 습관(Prokrastination)이라고 불러요. 나쁜 결과를 알면서도 중요한 일을 자꾸 뒤로 미루는 것을 뜻해요. 심리학자 아나 베버의 견해로는 이것은 게으름과 별 관계가 없어요. 미루는 사람은 대개 아무것도 안 하는 것이 아니라 덜 중요한 다른 일을 처리한다고 해요.\n\n베버는 불쾌한 감정을 가장 큰 원인으로 꼽아요. 큰 과제는 실패에 대한 두려움을 불러일으킬 때가 많고, 미루면 잠깐은 마음이 놓인다고 해요. 스스로에게 거는 기대가 아주 높은 사람이 특히 위험하다고 해요. 완벽한 결과를 내지 못할까 걱정해서 아예 시작조차 하지 않는다는 거예요. 분명하지 않은 과제, 한참 남은 마감일, 디지털 매체 때문에 끊임없이 주의가 흐트러지는 것이 문제를 더 키운다고 해요.\n\n결과는 흔히 가볍게 여겨진다고 해요. 마지막 순간에 어떻게든 과제를 끝내는 사람이 많기는 해요. 하지만 질이 떨어질 때가 많고, 커지는 시간 압박은 스트레스와 수면 문제, 양심의 가책으로 이어진다고 해요. 심한 경우에는 졸업이 늦어지거나 학업을 완전히 그만두게 된다고 해요.\n\n그래서 베버는 큰 과제를 한눈에 들어오는 작은 단계로 나누고 일하는 시간을 정해 두라고 조언해요. 그 시간에는 휴대폰을 끄고, 목표를 이루면 스스로에게 상을 주는 것도 도움이 된다고 해요. 함께 공부하기로 약속을 정해 두는 것도 도움이 될 수 있는데, 다른 사람에게 책임감을 느끼기 때문이라고 해요. 이런 방법을 써도 미루는 버릇 때문에 오래 힘들다면 대학의 심리 상담실을 찾아가야 한다고 해요.',
      punkte: ['글의 주제와 핵심 주장을 쓰세요.', '가장 중요한 원인과 결과를 옮기세요.', '심리학자의 권고를 옮기세요.', '내 의견 없이 객관적으로 쓰세요.'],
      close: '80–110단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문장에 글의 제목과 주제를 썼어요.', '핵심 주장(게으름이 아니다)을 옮겼어요.', '원인, 결과, 권고를 모두 담았어요.', '내 의견이나 평가를 쓰지 않았어요.', '누구의 말인지 zufolge, laut, 접속법 I로 드러냈어요.', '예시와 세부 내용을 뺐어요.', '원문 문장을 그대로 베끼지 않았어요.', '80–110단어로 썼어요.'],
  muster: {
    de: [
      'Der Text „Morgen fange ich an“ befasst sich mit der Frage, warum viele Studierende wichtige Aufgaben immer wieder aufschieben. Der Psychologin Anna Weber zufolge ist dieses als Prokrastination bezeichnete Verhalten kein Zeichen von Faulheit.',
      'Als Hauptursache nennt sie unangenehme Gefühle wie die Angst vor dem Scheitern. Hinzu kämen unklare Aufgaben, späte Fristen und digitale Ablenkung. Das Aufschieben führe zu schlechteren Leistungen und psychischen Belastungen, im Extremfall sogar zum Abbruch des Studiums.',
      'Weber empfiehlt deshalb, Aufgaben in kleine Schritte zu gliedern, sich feste Arbeitszeiten zu setzen und sich mit anderen zum Lernen zu verabreden. Wer dennoch dauerhaft unter dem Aufschieben leide, solle professionelle Beratung in Anspruch nehmen.'
    ],
    ko: [
      '「내일부터 시작할게」라는 글은 많은 대학생이 왜 중요한 일을 자꾸 미루는지를 다뤄요. 심리학자 아나 베버에 따르면 미루기 습관(Prokrastination)이라고 부르는 이 행동은 게으름의 표시가 아니에요.',
      '베버는 실패에 대한 두려움 같은 불쾌한 감정을 가장 큰 원인으로 꼽아요. 여기에 분명하지 않은 과제, 먼 마감일, 디지털 기기로 인한 산만함이 더해진다고 해요. 미루기는 성과를 떨어뜨리고 심리적 부담을 주며, 심한 경우에는 학업 중단으로까지 이어진다고 해요.',
      '그래서 베버는 과제를 작은 단계로 나누고, 일하는 시간을 정해 두고, 다른 사람과 함께 공부할 약속을 잡으라고 권해요. 그래도 미루는 버릇 때문에 오래 힘들다면 전문 상담을 받아야 한다고 해요.'
    ],
    notes: [
      { de: 'Der Text „…“ befasst sich mit der Frage, warum …', ko: '첫 문장에 제목과 주제를 담았어요. sich befassen mit + 3격 = …을 다루다.' },
      { de: 'Der Psychologin Anna Weber zufolge ist …', ko: 'zufolge가 출처를 밝히므로 동사는 직설법 ist예요.' },
      { de: 'dieses als Prokrastination bezeichnete Verhalten', ko: '분사구로 정의를 압축했어요. = dieses Verhalten, das als Prokrastination bezeichnet wird.' },
      { de: 'Hinzu kämen …', ko: 'kommen의 접속법 I(kommen)은 직설법과 모양이 같아요. 그래서 접속법 II(kämen)로 남의 말임을 나타냈어요.' },
      { de: 'Das Aufschieben führe zu schlechteren Leistungen und psychischen Belastungen', ko: '접속법 I(führe)로 베버의 말임을 나타냈어요. 원문의 Stress, Schlafprobleme, schlechtes Gewissen은 psychische Belastungen 한마디로 묶었어요.' },
      { de: 'Wer dennoch … leide, solle …', ko: '권고는 sollen의 접속법 I(solle)로 옮겨요. 원문의 trotz solcher Maßnahmen을 dennoch 한 낱말로 줄였어요.' }
    ]
  }
},
{
  id: 'c1-05', level: 'C1', no: 5,
  title: 'Motivationsschreiben für ein Masterstudium', titleKo: '석사 과정 지원 동기서 쓰기',
  type: 'Motivationsschreiben', typeKo: '지원 동기서',
  exam: '독일 대학 석사 과정·장학금 지원에 내는 Motivationsschreiben',
  time: 50, words: [250, 320],
  intro: '독일 대학 석사 과정에 지원할 때 내는 지원 동기서를 써요. 지금까지 한 공부와 경험, 이 전공과 이 대학을 고른 이유, 졸업 뒤의 목표를 차례로 이어 쓰면서, 내가 왜 이 과정에 맞는 사람인지 보여 주는 글이에요.',
  goals: ['이력 → 전공 동기 → 대학 선택 이유 → 진로 목표의 흐름을 만들어요', '막연한 말 대신 구체적인 경험과 사실로 동기를 증명해요', 'im Rahmen, darüber hinaus, langfristig처럼 격식 있는 연결 표현을 써요'],
  aufbau: [
    { de: 'Betreff', ko: '제목 줄', ex: 'Bewerbung um einen Studienplatz im Masterstudiengang „Deutsch als Fremdsprache“' },
    { de: 'Anrede und Einleitung', ko: '부르는 말과 도입: 무엇에 지원하는지', ex: 'hiermit bewerbe ich mich zum kommenden Wintersemester um einen Studienplatz …' },
    { de: 'Werdegang', ko: '지금까지의 공부와 경험', ex: 'Im Rahmen meines Bachelorstudiums habe ich mich in erster Linie mit … beschäftigt.' },
    { de: 'Motivation für das Fach', ko: '이 전공을 고른 이유', ex: 'Den entscheidenden Anstoß für meine Bewerbung gab meine Unterrichtspraxis.' },
    { de: 'Motivation für die Hochschule', ko: '이 대학을 고른 이유', ex: 'Ihr Studiengang überzeugt mich vor allem durch die enge Verbindung von Theorie und Praxis.' },
    { de: 'Berufliche Ziele', ko: '졸업 뒤의 목표', ex: 'Nach dem Abschluss möchte ich … Langfristig strebe ich an, …' },
    { de: 'Schluss und Gruß', ko: '마무리와 끝인사', ex: 'Über die Möglichkeit, mein Studium an Ihrer Universität fortzusetzen, würde ich mich sehr freuen. / Mit freundlichen Grüßen / Sujin Yoo' }
  ],
  tipps: [
    '「어릴 때부터 독일에 관심이 많았습니다」 같은 첫 문장은 누구나 써요. 무엇을 계기로 이 전공을 택하게 됐는지 구체적인 경험으로 시작하세요.',
    '이력서를 문장으로 옮겨 적는 글이 아니에요. 경험을 두세 가지만 고르고, 그 경험에서 무엇을 배웠고 왜 이 과정으로 이어지는지를 써요.',
    '대학 이름만 바꾸면 어디에나 낼 수 있는 글은 설득력이 떨어져요. 그 과정의 중점 분야, 수업, 실습처럼 그 대학에만 있는 것을 하나 이상 언급하세요.',
    '분량은 보통 A4 한 장이에요. 대학이 분량이나 형식을 정해 두는 경우가 많으니 지원 요강을 먼저 확인하세요.'
  ],
  fehler: [
    { f: 'Ich interessiere mich schon seit meiner Kindheit für Deutschland.', r: 'Mein Interesse an der Sprachdidaktik entstand, als ich in einem Tandemprogramm zum ersten Mal meine eigene Sprache erklären musste.', e: '누구나 쓸 수 있는 막연한 문장이에요. 언제, 무엇을 계기로 관심이 생겼는지 구체적으로 써요.' },
    { f: 'Ich möchte bei Ihrer Universität studieren.', r: 'Ich möchte an Ihrer Universität studieren.', e: '대학에서 공부한다고 할 때는 an + 3격을 써요.' },
    { f: 'Ich bin sehr fleißig, teamfähig und motiviert.', r: 'Im dritten Studienjahr habe ich eine Lerngruppe für Studienanfänger geleitet.', e: '성격을 나열하면 증명이 안 돼요. 그 성격이 드러나는 사실을 써요.' },
    { f: 'Ich hoffe, dass Sie mir eine Chance geben.', r: 'Über die Möglichkeit, mein Studium bei Ihnen fortzusetzen, würde ich mich sehr freuen.', e: '부탁하는 말투로 끝내지 말고, 기회를 얻으면 기쁘겠다는 뜻을 차분하게 써요.' }
  ],
  redemittel: [
    { g: '도입', items: [['Hiermit bewerbe ich mich um einen Studienplatz im Masterstudiengang „…“.', '「…」 석사 과정에 지원합니다.'], ['Zum kommenden Wintersemester möchte ich mein Studium an Ihrer Universität fortsetzen.', '오는 겨울 학기부터 귀 대학에서 학업을 이어 가고자 합니다.']] },
    { g: '이력', items: [['Im Rahmen meines Bachelorstudiums habe ich mich vor allem mit … beschäftigt.', '학사 과정에서 주로 …을 공부했습니다.'], ['Meine Abschlussarbeit habe ich über … geschrieben.', '졸업 논문은 …을 주제로 썼습니다.'], ['Während eines Auslandssemesters in Leipzig konnte ich …', '라이프치히에서 교환 학기를 보내는 동안 …할 수 있었습니다.'], ['Seit zwei Jahren unterrichte ich …', '2년 전부터 …을 가르치고 있습니다.']] },
    { g: '전공 동기', items: [['Den entscheidenden Anstoß für meine Bewerbung gab …', '지원을 결심한 결정적인 계기는 …이었습니다.'], ['Dabei ist mir bewusst geworden, dass …', '그 과정에서 …을 깨달았습니다.'], ['Mein Interesse an … wurde durch … geweckt.', '…에 대한 관심은 …을 계기로 생겼습니다.'], ['Mir fehlt das methodische Fundament, das ich mir im Studium erarbeiten möchte.', '저에게 부족한 방법론적 토대를 이 과정에서 쌓고자 합니다.']] },
    { g: '대학 선택 이유', items: [['Ihr Studiengang überzeugt mich vor allem durch …', '귀 과정이 무엇보다 마음에 드는 점은 …입니다.'], ['Besonders reizt mich der Schwerpunkt „…“.', '특히 「…」 중점 분야에 끌립니다.'], ['Darüber hinaus bietet mir das Studium die Möglichkeit, …', '나아가 이 과정은 …할 기회를 줍니다.']] },
    { g: '진로 목표', items: [['Nach dem Abschluss möchte ich …', '졸업 후에는 …하고자 합니다.'], ['Langfristig strebe ich an, …', '장기적으로는 …하는 것을 목표로 합니다.'], ['Mein Ziel ist es, …', '제 목표는 …하는 것입니다.']] },
    { g: '마무리', items: [['Über die Möglichkeit, mein Studium an Ihrer Universität fortzusetzen, würde ich mich sehr freuen.', '귀 대학에서 학업을 이어 갈 기회를 얻는다면 대단히 기쁘겠습니다.'], ['Für Rückfragen stehe ich Ihnen jederzeit gern zur Verfügung.', '궁금하신 점이 있으면 언제든 답변드리겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오']] }
  ],
  uebung: [
    { t: 'mc', q: 'Ich möchte ___ Ihrer Universität studieren.', o: ['bei', 'an', 'in'], a: 1, e: 'an einer Universität studieren. 대학·학교 같은 기관에는 an을 써요.' },
    { t: 'fill', q: 'Im ___ meines Bachelorstudiums habe ich mich mit Sprachdidaktik beschäftigt.', a: ['Rahmen', 'Verlauf', 'Laufe', 'Lauf'], e: 'im Rahmen + 2격 = …의 일환으로. im Laufe, im Verlauf + 2격(…하는 동안)도 쓸 수 있어요.' },
    { t: 'fill', q: 'Das Praktikum hat mein Interesse ___ der Sprachdidaktik geweckt.', a: ['an'], e: 'das Interesse an + 3격이에요. 동사 sich interessieren für와 전치사가 달라요.' },
    { t: 'mc', q: '지원 동기서의 첫 단락에 가장 알맞은 문장은?', o: ['Schon als Kind habe ich Deutschland geliebt.', 'Seit zwei Jahren unterrichte ich Deutsch und stoße dabei immer wieder an methodische Grenzen.', 'Ich bin eine sehr motivierte und fleißige Person.'], a: 1, e: '구체적인 경험에서 출발하는 문장이 지원 동기를 가장 잘 보여 줘요.' },
    { t: 'fix', q: 'Langfristig strebe ich eine Tätigkeit als Dozentin.', a: ['Langfristig strebe ich eine Tätigkeit als Dozentin an.'], e: 'anstreben은 분리동사예요. 접두어 an이 문장 끝에 와야 해요.' },
    { t: 'fill', q: 'Ihr Studiengang überzeugt mich vor allem ___ die Verbindung von Theorie und Praxis.', a: ['durch'], e: 'durch + 4격으로 무엇이 마음을 움직였는지 말해요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten sich an einer deutschen Universität für einen Masterstudiengang Ihrer Wahl bewerben. Die Universität verlangt ein Motivationsschreiben.',
    punkte: ['Stellen Sie Ihren bisherigen Werdegang dar (Studium, praktische Erfahrungen).', 'Begründen Sie, warum Sie dieses Fach studieren möchten.', 'Erläutern Sie, warum Sie sich für diese Universität entschieden haben.', 'Beschreiben Sie Ihre beruflichen Ziele nach dem Abschluss.'],
    close: 'Schreiben Sie etwa 250–320 Wörter. Denken Sie an Betreff, Anrede und Gruß.',
    ko: {
      lead: '독일 대학의 석사 과정 가운데 원하는 과정에 지원하려고 해요. 대학에서 지원 동기서를 요구해요.',
      punkte: ['지금까지의 이력(전공, 실무 경험)을 쓰세요.', '왜 이 전공을 공부하고 싶은지 이유를 쓰세요.', '왜 이 대학을 골랐는지 설명하세요.', '졸업 뒤의 진로 목표를 쓰세요.'],
      close: '250–320단어 정도로 쓰세요. 제목 줄, 부르는 말, 끝인사를 잊지 마세요.'
    }
  },
  check: ['제목 줄에 어느 과정에 지원하는지 썼어요.', '첫 단락에서 지원하는 과정과 학기를 밝혔어요.', '경험을 두세 가지 골라 구체적으로 썼어요.', '이 전공을 택한 계기를 경험과 연결했어요.', '이 대학에만 해당하는 이유를 하나 이상 썼어요.', '졸업 뒤의 목표를 썼어요.', '성격을 나열하지 않고 사실로 보여 줬어요.', '250단어 이상 썼어요.'],
  muster: {
    de: [
      'Bewerbung um einen Studienplatz im Masterstudiengang „Deutsch als Fremdsprache“',
      'Sehr geehrte Damen und Herren,',
      'hiermit bewerbe ich mich zum kommenden Wintersemester um einen Studienplatz im Masterstudiengang „Deutsch als Fremdsprache“ an Ihrer Universität.',
      'Im Rahmen meines Bachelorstudiums der Germanistik in Seoul habe ich mich in erster Linie mit Sprachwissenschaft und Sprachdidaktik beschäftigt. Meine Abschlussarbeit habe ich über typische Wortstellungsfehler koreanischer Deutschlernender geschrieben. Während eines Auslandssemesters in Leipzig konnte ich zudem an einem Tandemprogramm teilnehmen und erleben, wie unterschiedlich Menschen Sprachen lernen.',
      'Den entscheidenden Anstoß für meine Bewerbung gab jedoch meine Unterrichtspraxis. Seit zwei Jahren unterrichte ich an einer Sprachschule in Seoul Erwachsene auf den Niveaustufen A1 bis B1. Dabei ist mir bewusst geworden, dass gute Sprachkenntnisse allein nicht ausreichen, um Grammatik verständlich zu vermitteln. Immer wieder stoße ich im Unterricht auf Fragen, die ich aus der Praxis heraus nicht beantworten kann. Mir fehlt das methodische Fundament, das ich mir in einem wissenschaftlichen Studium erarbeiten möchte.',
      'Ihr Studiengang überzeugt mich vor allem durch die enge Verbindung von Theorie und Praxis. Besonders reizen mich der Schwerpunkt „Grammatikvermittlung“ und das integrierte Unterrichtspraktikum, in dem das Gelernte unmittelbar erprobt werden kann. Darüber hinaus bietet mir das Studium in Deutschland die Möglichkeit, meine eigenen Sprachkenntnisse auf ein Niveau zu bringen, das für die Arbeit mit fortgeschrittenen Lernenden unverzichtbar ist.',
      'Nach dem Abschluss möchte ich nach Korea zurückkehren und in der Aus- und Fortbildung von Deutschlehrkräften arbeiten. Langfristig strebe ich an, Lehrmaterialien zu entwickeln, die auf die besonderen Schwierigkeiten koreanischer Lernender zugeschnitten sind.',
      'Über die Möglichkeit, mein Studium an Ihrer Universität fortzusetzen, würde ich mich sehr freuen.',
      'Mit freundlichen Grüßen\nSujin Yoo'
    ],
    ko: [
      '「외국어로서의 독일어」 석사 과정 지원',
      '담당자님께,',
      '오는 겨울 학기 귀 대학의 「외국어로서의 독일어」 석사 과정에 지원합니다.',
      '저는 서울에서 독어독문학 학사 과정을 밟으며 주로 언어학과 언어 교수법을 공부했습니다. 졸업 논문은 한국인 독일어 학습자가 자주 틀리는 어순을 주제로 썼습니다. 또한 라이프치히에서 교환 학기를 보내는 동안 탄뎀 프로그램에 참여해, 사람마다 언어를 배우는 방식이 얼마나 다른지 직접 볼 수 있었습니다.',
      '그러나 지원을 결심한 결정적인 계기는 수업 경험이었습니다. 저는 2년 전부터 서울의 한 어학원에서 성인을 대상으로 A1부터 B1 단계까지 가르치고 있습니다. 그 과정에서 문법을 알기 쉽게 전달하려면 언어 실력만으로는 부족하다는 것을 깨달았습니다. 수업을 하다 보면 현장 경험만으로는 답할 수 없는 질문에 거듭 부딪힙니다. 저에게는 방법론적 토대가 부족하며, 이를 학문적인 과정에서 쌓고자 합니다.',
      '귀 과정이 무엇보다 마음에 드는 점은 이론과 실습이 긴밀하게 연결되어 있다는 것입니다. 특히 「문법 교수」 중점 분야와, 배운 것을 곧바로 시험해 볼 수 있는 통합 수업 실습에 끌립니다. 나아가 독일에서 공부하면 제 독일어 실력을 고급 학습자를 가르치는 데 꼭 필요한 수준으로 끌어올릴 수 있습니다.',
      '졸업 후에는 한국으로 돌아가 독일어 교사를 양성하고 재교육하는 일을 하고자 합니다. 장기적으로는 한국인 학습자가 겪는 특유의 어려움에 맞춘 교재를 개발하는 것을 목표로 합니다.',
      '귀 대학에서 학업을 이어 갈 기회를 얻는다면 대단히 기쁘겠습니다.',
      '안녕히 계십시오.\n유수진 드림'
    ],
    notes: [
      { de: 'hiermit bewerbe ich mich zum kommenden Wintersemester um einen Studienplatz …', ko: '첫 문장에 어느 과정에, 어느 학기에 지원하는지를 모두 담았어요. sich bewerben um + 4격.' },
      { de: 'Im Rahmen meines Bachelorstudiums der Germanistik …', ko: 'im Rahmen + 2격 = …의 일환으로. 2격 두 개(meines Bachelorstudiums, der Germanistik)가 이어져 있어요.' },
      { de: 'Den entscheidenden Anstoß für meine Bewerbung gab jedoch meine Unterrichtspraxis.', ko: '이력에서 동기로 넘어가는 문장이에요. 4격 목적어를 맨 앞에 두어 「결정적인 계기」를 강조했어요.' },
      { de: 'Dabei ist mir bewusst geworden, dass … nicht ausreichen, um … zu vermitteln.', ko: '경험에서 깨달은 점을 말해요. 「나는 이런 사람이다」가 아니라 「이런 일을 겪고 이것을 알게 됐다」로 써요.' },
      { de: 'Ihr Studiengang überzeugt mich vor allem durch …', ko: '이 대학을 고른 이유예요. 과정의 중점 분야와 실습처럼 그 대학에만 있는 것을 짚었어요.' },
      { de: 'Langfristig strebe ich an, Lehrmaterialien zu entwickeln, die auf … zugeschnitten sind.', ko: 'anstreben은 분리동사예요. auf etwas zugeschnitten sein = 무엇에 꼭 맞춰져 있다.' }
    ]
  }
},
{
  id: 'c1-06', level: 'C1', no: 6,
  title: 'Forumsbeitrag: Unbezahlte Praktika', titleKo: '포럼 토론 글 쓰기: 무급 인턴',
  type: 'Forumsbeitrag', typeKo: '포럼 토론 글',
  exam: 'Goethe-Zertifikat C1 쓰기 Teil 1(포럼 토론 글)과 비슷한 유형',
  time: 45, words: [220, 270],
  intro: '온라인 포럼의 토론에 내 글을 올려요. 요구 사항 네 가지를 모두 다루면서도 하나의 흐름으로 읽히게 쓰는 것이 C1의 과제예요. 입장을 조건과 함께 정교하게 밝히는 표현을 익혀요.',
  goals: ['요구 사항 네 가지를 문단 하나씩에 담고 서로 이어요', 'grundsätzlich … dennoch, sobald, wer … 문장으로 입장에 조건을 달아요', '명사화와 sich lassen 구문으로 문체를 압축해요'],
  aufbau: [
    { de: 'Einstieg mit Bezug zur Diskussion', ko: '토론에 이어 들어가기', ex: 'Die Diskussion in diesem Forum zeigt, wie unterschiedlich … bewertet werden.' },
    { de: 'Eigene Position', ko: '내 입장', ex: 'Grundsätzlich halte ich unbezahlte Praktika für problematisch, sobald …' },
    { de: 'Bedeutung für den Berufseinstieg', ko: '취업에서의 의미', ex: 'Dennoch wäre es falsch, den Wert von Praktika generell infrage zu stellen.' },
    { de: 'Alternativen', ko: '다른 방법', ex: 'Berufserfahrung lässt sich allerdings auch auf anderen Wegen sammeln.' },
    { de: 'Vorteile der Alternativen', ko: '그 방법의 장점', ex: 'Der Vorteil solcher Alternativen liegt auf der Hand: …' },
    { de: 'Fazit', ko: '결론', ex: 'Mein Fazit lautet daher: Praktika ja, aber nicht um jeden Preis.' }
  ],
  tipps: [
    '포럼 글이라도 C1에서는 말하듯 쓰지 않아요. 부르는 말 없이 토론에 이어지는 문장으로 시작하고, 문체는 중립적으로 유지해요.',
    '요구 사항의 문장을 그대로 옮기지 말고 바꿔 써요. Berufserfahrung sammeln → auf anderen Wegen in die Praxis kommen',
    '입장에 조건을 달면 글이 정교해져요. 「무급 인턴은 나쁘다」보다 「몇 주를 넘기면 문제가 된다」가 C1다운 주장이에요.',
    '문단의 첫 문장이 앞 문단을 받아야 해요. Dennoch, Allerdings, Der Vorteil solcher Alternativen처럼 앞 내용을 가리키는 말로 시작해요.'
  ],
  fehler: [
    { f: 'Wer drei Monate Vollzeit arbeitet, er sollte bezahlt werden.', r: 'Wer drei Monate Vollzeit arbeitet, sollte bezahlt werden.', e: 'wer로 시작하는 문장 뒤에는 주어를 다시 쓰지 않아요. 격이 같으면 der도 생략해요.' },
    { f: 'Es wäre falsch, den Wert von Praktika in Frage stellen.', r: 'Es wäre falsch, den Wert von Praktika infrage zu stellen.', e: 'Es wäre falsch 뒤에는 zu + 원형이 와요.' },
    { f: 'Berufserfahrung lässt sich auch anders gesammelt.', r: 'Berufserfahrung lässt sich auch anders sammeln.', e: 'sich lassen 뒤에는 과거분사가 아니라 원형이 와요.' },
    { f: 'Praktika sind kaum zu ersetzen, denn erst im Arbeitsalltag sich zeigt, ob …', r: 'Praktika sind kaum zu ersetzen, denn erst im Arbeitsalltag zeigt sich, ob …', e: 'denn 뒤는 주문장 어순이에요. erst im Arbeitsalltag이 첫 자리라 동사 zeigt가 두 번째예요.' }
  ],
  redemittel: [
    { g: '토론에 이어 들어가기', items: [['Die Diskussion in diesem Forum zeigt, wie unterschiedlich … bewertet werden.', '이 포럼의 토론은 …에 대한 평가가 얼마나 다른지 보여 줘요.'], ['Ich möchte etwas differenzierter antworten.', '저는 조금 더 나누어 답하고 싶어요.'], ['Aus eigener Erfahrung kann ich dazu Folgendes beitragen.', '제 경험에서 다음과 같은 점을 보탤 수 있어요.']] },
    { g: '조건을 달아 입장 밝히기', items: [['Grundsätzlich halte ich … für problematisch, sobald …', '원칙적으로 저는 …하면 곧 …가 문제라고 봐요.'], ['Wer …, sollte dafür auch entlohnt werden.', '…하는 사람은 그에 대한 대가도 받아야 해요.'], ['Hinzu kommt ein Gerechtigkeitsproblem.', '여기에 공정성의 문제가 더해져요.'], ['Dennoch wäre es falsch, … generell infrage zu stellen.', '그렇다고 …를 통째로 의심하는 것은 잘못일 거예요.']] },
    { g: '의미 설명하기', items: [['Gerade für den Berufseinstieg sind Praktika kaum zu ersetzen.', '특히 취업에서 인턴은 다른 것으로 바꾸기 어려워요.'], ['Erst im Arbeitsalltag zeigt sich, ob …', '일하는 일상 속에서야 …인지 드러나요.'], ['Zudem entstehen Kontakte, die sich später als entscheidend erweisen können.', '또한 나중에 결정적이었다고 밝혀질 수 있는 인맥이 생겨요.']] },
    { g: '다른 방법과 장점 말하기', items: [['Berufserfahrung lässt sich auch auf anderen Wegen sammeln.', '직업 경험은 다른 길로도 쌓을 수 있어요.'], ['Zu denken ist etwa an Werkstudentenstellen.', '예를 들어 근로 학생 자리를 생각해 볼 수 있어요.'], ['Der Vorteil solcher Alternativen liegt auf der Hand.', '이런 방법의 장점은 분명해요.'], ['…, sodass sie mehr Verantwortung übernehmen als …', '그래서 …보다 더 큰 책임을 맡아요.']] },
    { g: '결론 맺기', items: [['Mein Fazit lautet daher: …', '그래서 제 결론은 이래요. …'], ['Wer Leistung erwartet, muss sie auch honorieren.', '성과를 기대하는 쪽은 그에 대한 대가도 치러야 해요.'], ['… ja, aber nicht um jeden Preis.', '…는 좋지만 어떤 대가를 치르더라도 그런 것은 아니에요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Wer drei Monate Vollzeit arbeitet, er sollte bezahlt werden.', a: ['Wer drei Monate Vollzeit arbeitet, sollte bezahlt werden.', 'Wer drei Monate Vollzeit arbeitet, der sollte bezahlt werden.'], e: 'wer 문장 뒤에는 인칭대명사 er를 쓰지 않아요. 쓰려면 지시대명사 der를 써요.' },
    { t: 'fill', q: 'Berufserfahrung ___ sich auch auf anderen Wegen sammeln.', a: ['lässt'], e: 'sich lassen + 원형은 「~될 수 있다」예요. 주어가 단수라 lässt예요.' },
    { t: 'mc', q: '「~하자마자, ~하면 곧」을 뜻하는 접속사는?', o: ['sobald', 'solange', 'sofern'], a: 0, e: 'sobald는 「~하자마자」, solange는 「~하는 동안」, sofern은 「~라는 조건이라면」이에요.' },
    { t: 'fill', q: 'Es entstehen Kontakte, die sich später ___ entscheidend erweisen können.', a: ['als'], e: 'sich als + 형용사 erweisen은 「~인 것으로 밝혀지다」예요.' },
    { t: 'mc', q: '알맞은 것은? Praktika sind für den Berufseinstieg kaum ___.', o: ['ersetzt', 'zu ersetzen', 'ersetzend'], a: 1, e: 'sein + zu + 원형은 「~될 수 있다, ~되어야 한다」는 수동의 뜻이에요.' },
    { t: 'fill', q: 'Der Vorteil solcher Alternativen liegt auf der ___.', a: ['Hand'], e: 'auf der Hand liegen은 「분명하다, 뻔하다」는 굳은 표현이에요.' }
  ],
  aufgabe: {
    lead: 'In einem Online-Forum für Studierende wird über das Thema „Unbezahlte Praktika – Sprungbrett oder Ausbeutung?“ diskutiert. Schreiben Sie einen Beitrag für das Forum.',
    punkte: ['Äußern Sie Ihre Meinung zu unbezahlten Praktika.', 'Begründen Sie, warum Praktika für den Berufseinstieg wichtig sind.', 'Nennen Sie andere Möglichkeiten, Berufserfahrung zu sammeln.', 'Nennen Sie Vorteile dieser Möglichkeiten.'],
    close: 'Schreiben Sie mindestens 220 Wörter. Denken Sie an eine Einleitung und einen Schluss. Bei der Bewertung wird darauf geachtet, wie genau die Inhaltspunkte bearbeitet sind, wie korrekt der Text ist und wie gut die Sätze und Abschnitte verknüpft sind.',
    ko: {
      lead: '대학생 온라인 포럼에서 「무급 인턴 – 발판인가, 착취인가?」라는 주제로 토론하고 있어요. 이 포럼에 올릴 글을 쓰세요.',
      punkte: ['무급 인턴에 대한 내 의견을 말하세요.', '인턴이 취업에 왜 중요한지 근거를 대세요.', '직업 경험을 쌓을 수 있는 다른 방법을 드세요.', '그 방법들의 장점을 쓰세요.'],
      close: '220단어 이상 쓰세요. 도입과 결론을 넣으세요. 채점에서는 요구 사항을 얼마나 정확히 다뤘는지, 글이 얼마나 정확한지, 문장과 문단이 얼마나 잘 이어지는지를 봐요.'
    }
  },
  check: ['토론에 이어지는 문장으로 시작했어요.', '무급 인턴에 대한 내 입장을 조건과 함께 밝혔어요.', '인턴이 취업에 중요한 이유를 썼어요.', '다른 방법을 두 가지 이상 들었어요.', '그 방법의 장점을 썼어요.', '문단의 첫 문장이 앞 문단을 받아요.', '요구 사항의 문장을 그대로 옮기지 않았어요.', '결론으로 끝냈어요.'],
  muster: {
    de: [
      'Die Diskussion in diesem Forum zeigt, wie unterschiedlich unbezahlte Praktika bewertet werden. Ich selbst habe während meines Studiums zwei Praktika absolviert, eines davon ohne jede Vergütung, und möchte deshalb etwas differenzierter antworten.',
      'Grundsätzlich halte ich unbezahlte Praktika für problematisch, sobald sie länger als wenige Wochen dauern. Wer drei Monate lang Vollzeit arbeitet, leistet in der Regel einen echten Beitrag zum Unternehmen und sollte dafür auch entlohnt werden. Hinzu kommt ein Gerechtigkeitsproblem: Unbezahlt arbeiten kann nur, wer von den Eltern unterstützt wird. Alle anderen bleiben von begehrten Branchen wie Medien oder Kultur faktisch ausgeschlossen.',
      'Dennoch wäre es falsch, den Wert von Praktika generell infrage zu stellen. Gerade für den Berufseinstieg sind sie kaum zu ersetzen, denn erst im Arbeitsalltag zeigt sich, ob die eigenen Vorstellungen von einem Beruf der Realität standhalten. Zudem entstehen Kontakte, die sich später als entscheidend erweisen können.',
      'Berufserfahrung lässt sich allerdings auch auf anderen Wegen sammeln. Zu denken ist etwa an Werkstudentenstellen, an Projektarbeiten in Kooperation mit Unternehmen oder an ehrenamtliches Engagement.',
      'Der Vorteil solcher Alternativen liegt auf der Hand: Werkstudierende werden bezahlt und über einen längeren Zeitraum eingebunden, sodass sie mehr Verantwortung übernehmen als Praktikanten, die nach sechs Wochen wieder gehen. Ehrenamtliche Tätigkeiten wiederum fördern Fähigkeiten wie Organisationstalent und Teamarbeit, auf die Arbeitgeber großen Wert legen.',
      'Mein Fazit lautet daher: Praktika ja, aber nicht um jeden Preis. Wer Leistung erwartet, muss sie auch honorieren.'
    ],
    ko: [
      '이 포럼의 토론은 무급 인턴에 대한 평가가 얼마나 다른지 보여 줘요. 저도 대학 때 인턴을 두 번 했고 그 가운데 한 번은 아무 보수도 받지 못했어요. 그래서 조금 더 나누어 답하고 싶어요.',
      '원칙적으로 저는 무급 인턴이 몇 주를 넘기면 곧 문제가 된다고 봐요. 석 달 동안 전일제로 일하는 사람은 대개 회사에 실제로 기여하므로 그에 대한 대가도 받아야 해요. 여기에 공정성의 문제가 더해져요. 보수 없이 일할 수 있는 사람은 부모의 지원을 받는 사람뿐이에요. 나머지는 미디어나 문화처럼 인기 있는 분야에서 사실상 배제돼요.',
      '그렇다고 인턴의 가치를 통째로 의심하는 것은 잘못일 거예요. 특히 취업에서 인턴은 다른 것으로 바꾸기 어려워요. 어떤 직업에 대해 품은 생각이 현실 앞에서도 유지되는지는 일하는 일상 속에서야 드러나기 때문이에요. 또한 나중에 결정적이었다고 밝혀질 수 있는 인맥이 생겨요.',
      '하지만 직업 경험은 다른 길로도 쌓을 수 있어요. 예를 들어 근로 학생 자리, 기업과 함께하는 프로젝트 과제, 자원봉사를 생각해 볼 수 있어요.',
      '이런 방법의 장점은 분명해요. 근로 학생은 보수를 받고 더 긴 기간 동안 조직에 참여하므로, 6주 뒤에 떠나는 인턴보다 더 큰 책임을 맡아요. 한편 자원봉사는 기업이 중요하게 여기는 조직력과 협업 같은 능력을 길러 줘요.',
      '그래서 제 결론은 이래요. 인턴은 좋지만 어떤 대가를 치르더라도 그런 것은 아니에요. 성과를 기대하는 쪽은 그에 대한 대가도 치러야 해요.'
    ],
    notes: [
      { de: 'Grundsätzlich halte ich … für problematisch, sobald sie länger als wenige Wochen dauern.', ko: 'grundsätzlich와 sobald로 입장에 조건을 달았어요. 무조건적인 주장보다 정교해요.' },
      { de: 'Wer drei Monate lang Vollzeit arbeitet, leistet … und sollte dafür auch entlohnt werden.', ko: 'wer 문장이 주어 역할을 해요. 뒤에 주어를 다시 쓰지 않아요.' },
      { de: 'Unbezahlt arbeiten kann nur, wer von den Eltern unterstützt wird.', ko: '원형 구문을 첫 자리에 두고 wer 문장을 뒤로 보내 「~뿐이다」를 강조했어요.' },
      { de: 'Dennoch wäre es falsch, den Wert von Praktika generell infrage zu stellen.', ko: 'Dennoch가 앞 문단을 받으면서 두 번째 요구 사항으로 넘어가요.' },
      { de: '…, ob die eigenen Vorstellungen von einem Beruf der Realität standhalten.', ko: 'standhalten + 3격은 「~을 견뎌 내다」예요. ob 문장이라 동사가 끝에 붙어요.' },
      { de: 'Zu denken ist etwa an …', ko: 'sein + zu + 원형으로 「~를 생각해 볼 수 있다」를 객관적으로 표현했어요. ich를 쓰지 않는 C1 문체예요.' }
    ]
  }
},
{
  id: 'c1-07', level: 'C1', no: 7,
  title: 'Widerspruch gegen einen Bescheid', titleKo: '결정에 이의 제기하기',
  type: 'Widerspruch', typeKo: '이의 신청서',
  exam: '독일 대학과 관청의 결정에 이의를 제기하는 격식 서한(Widerspruch) · 대학 생활에서 실제로 쓰는 글',
  time: 30, words: [140, 190],
  intro: '교환학기에 딴 학점을 인정하지 않는다는 시험 사무처의 결정에 이의를 제기하는 서한을 써요. 감정을 빼고 결정문, 근거, 증빙, 요청을 차례로 제시하는 관청 문체를 익혀요.',
  goals: ['제목에 결정문의 날짜와 학번을 밝혀요', 'Widerspruch einlegen, zur Begründung anführen, in Aussicht stellen 같은 기능동사 구문을 써요', '상대의 근거를 접속법 I로 옮긴 뒤 증빙으로 반박해요'],
  aufbau: [
    { de: 'Betreff', ko: '제목', ex: 'Widerspruch gegen den Bescheid vom 12. März, Matrikelnummer 3120458' },
    { de: 'Widerspruch', ko: '이의 선언', ex: 'gegen Ihren oben genannten Bescheid … lege ich hiermit fristgerecht Widerspruch ein.' },
    { de: 'Wiedergabe der Begründung', ko: '상대 근거 옮기기', ex: 'Zur Begründung führen Sie an, die Module seien … nicht gleichwertig.' },
    { de: 'Eigene Begründung mit Nachweisen', ko: '내 근거와 증빙', ex: 'Wie aus den beigefügten Modulbeschreibungen hervorgeht, …' },
    { de: 'Bitte um erneute Prüfung', ko: '재검토 요청', ex: 'Ich bitte Sie daher, die Entscheidung … erneut zu prüfen.' },
    { de: 'Gruß und Anlagen', ko: '끝인사와 첨부', ex: 'Mit freundlichen Grüßen / Anlagen: …' }
  ],
  tipps: [
    '이의 신청에는 기한(대개 결정문을 받은 뒤 한 달)이 있어요. fristgerecht라는 말로 기한을 지켰다는 것을 밝혀요.',
    '상대의 근거는 접속법 I로 옮겨요. 내 생각이 아니라 상대의 말이라는 것이 문법으로 드러나요.',
    '「부당하다」 같은 평가어 대신 nicht nachvollziehen können(납득할 수 없다)을 쓰고, 곧바로 증빙을 가리켜요.',
    '첨부한 서류는 끝인사 아래 Anlagen에 적어요. 본문에서는 beigefügt, beiliegend로 가리켜요.'
  ],
  fehler: [
    { f: 'Ich lege hiermit Widerspruch gegen Ihrem Bescheid ein.', r: 'Ich lege hiermit Widerspruch gegen Ihren Bescheid ein.', e: 'gegen 뒤는 4격이에요. der Bescheid의 4격은 Ihren Bescheid예요.' },
    { f: 'Sie führen an, die Module sind nicht gleichwertig.', r: 'Sie führen an, die Module seien nicht gleichwertig.', e: '상대의 말을 옮길 때는 접속법 I(seien)을 써요.' },
    { f: 'Wie aus den beigefügten Unterlagen hervorgeht, die Lernziele stimmen überein.', r: 'Wie aus den beigefügten Unterlagen hervorgeht, stimmen die Lernziele überein.', e: '종속절이 앞에 오면 주절은 동사로 시작해요.' },
    { f: 'Ich bitte Sie, die Entscheidung unter Berücksichtigung den Unterlagen erneut zu prüfen.', r: 'Ich bitte Sie, die Entscheidung unter Berücksichtigung der Unterlagen erneut zu prüfen.', e: 'unter Berücksichtigung 뒤는 2격이에요.' }
  ],
  redemittel: [
    { g: '이의 선언하기', items: [['Gegen Ihren Bescheid vom 12. März lege ich hiermit fristgerecht Widerspruch ein.', '3월 12일 자 귀 기관의 결정에 대해 이 서한으로 기한 안에 이의를 제기합니다.'], ['… mit dem mein Antrag auf Anerkennung abgelehnt wurde', '제 인정 신청을 거부한 (결정)'], ['Ich beziehe mich auf Ihr Schreiben vom …', '…일 자 귀 기관의 서한과 관련하여 씁니다.']] },
    { g: '상대 근거 옮기기', items: [['Zur Begründung führen Sie an, die Module seien nicht gleichwertig.', '귀 기관은 그 근거로 해당 과목들이 동등하지 않다는 점을 들고 있습니다.'], ['In Ihrem Bescheid heißt es, …', '귀 기관의 결정문에는 …라고 되어 있습니다.'], ['Diese Einschätzung kann ich nicht nachvollziehen.', '이 판단은 납득할 수 없습니다.']] },
    { g: '증빙으로 반박하기', items: [['Wie aus den beigefügten Modulbeschreibungen hervorgeht, …', '첨부한 과목 설명서에서 알 수 있듯이 …'], ['Sowohl die Lernziele als auch der Arbeitsaufwand stimmen weitgehend überein.', '학습 목표와 학습량이 모두 대체로 일치합니다.'], ['Zudem wurde die Anerkennung im Learning Agreement ausdrücklich in Aussicht gestellt.', '또한 학습 계약서에서 학점 인정을 명시적으로 약속받았습니다.'], ['Den entsprechenden Nachweis füge ich bei.', '해당 증빙을 첨부합니다.']] },
    { g: '재검토 요청하기', items: [['Ich bitte Sie daher, die Entscheidung erneut zu prüfen.', '그러므로 결정을 다시 검토해 주시기 바랍니다.'], ['unter Berücksichtigung der beiliegenden Unterlagen', '동봉한 서류를 고려하여'], ['Sollten weitere Nachweise erforderlich sein, reiche ich diese umgehend nach.', '증빙이 더 필요하면 곧바로 추가로 내겠습니다.']] },
    { g: '마무리와 끝인사', items: [['Für eine schriftliche Rückmeldung wäre ich Ihnen dankbar.', '서면으로 답변해 주시면 감사하겠습니다.'], ['Mit freundlichen Grüßen', '안녕히 계십시오 (격식 있는 끝인사)'], ['Anlagen', '첨부']] }
  ],
  uebung: [
    { t: 'fill', q: 'Gegen Ihren Bescheid ___ ich hiermit Widerspruch ein.', a: ['lege'], e: 'Widerspruch einlegen은 「이의를 제기하다」는 기능동사 구문이에요.' },
    { t: 'mc', q: '상대의 근거를 옮기는 문장으로 알맞은 것은?', o: ['Sie führen an, die Module sind nicht gleichwertig.', 'Sie führen an, die Module seien nicht gleichwertig.', 'Sie führen an, die Module nicht gleichwertig sind.'], a: 1, e: '남의 말을 옮길 때는 접속법 I을 써요. sein의 3인칭 복수 접속법 I은 seien이에요.' },
    { t: 'fix', q: 'Wie aus den Unterlagen hervorgeht, die Lernziele stimmen überein.', a: ['Wie aus den Unterlagen hervorgeht, stimmen die Lernziele überein.'], e: '종속절 다음의 주절은 동사로 시작해요.' },
    { t: 'fill', q: 'Die Anerkennung wurde ausdrücklich in Aussicht ___. (stellen)', a: ['gestellt'], e: 'in Aussicht stellen은 「약속하다, 기대하게 하다」는 기능동사 구문이에요. 수동태라 과거분사를 써요.' },
    { t: 'mc', q: '알맞은 것은? ___ weitere Nachweise erforderlich sein, reiche ich diese nach.', o: ['Sollten', 'Wenn', 'Würden'], a: 0, e: 'wenn을 빼고 sollten을 문장 맨 앞에 두면 격식 있는 조건문이 돼요.' },
    { t: 'fill', q: 'unter Berücksichtigung ___ beiliegenden Unterlagen', a: ['der'], e: 'unter Berücksichtigung + 2격이에요. 복수 2격 관사는 der예요.' }
  ],
  aufgabe: {
    lead: 'Sie haben ein Semester an einer Universität in Seoul studiert. Das Prüfungsamt Ihrer deutschen Universität hat mit Bescheid vom 12. März Ihren Antrag abgelehnt, zwei dort bestandene Module anzuerkennen. Sie halten die Entscheidung für falsch. Schreiben Sie einen Widerspruch an das Prüfungsamt.',
    punkte: ['Beziehen Sie sich auf den Bescheid und legen Sie Widerspruch ein.', 'Geben Sie die Begründung des Prüfungsamts wieder.', 'Begründen Sie Ihren Widerspruch und verweisen Sie auf Nachweise.', 'Bitten Sie um eine erneute Prüfung.'],
    close: 'Schreiben Sie etwa 140–190 Wörter. Achten Sie auf Betreff, Anrede, Gruß und einen sachlichen Stil.',
    ko: {
      lead: '서울의 한 대학에서 한 학기를 공부했어요. 독일 대학의 시험 사무처가 3월 12일 자 결정문으로, 거기서 합격한 두 과목을 인정해 달라는 신청을 거부했어요. 이 결정이 잘못됐다고 생각해요. 시험 사무처에 이의 신청서를 쓰세요.',
      punkte: ['결정문을 언급하고 이의를 제기하세요.', '시험 사무처의 근거를 옮기세요.', '이의의 근거를 대고 증빙을 가리키세요.', '재검토를 요청하세요.'],
      close: '140–190단어 정도로 쓰세요. 제목, 부르는 말, 끝인사와 객관적인 문체에 주의하세요.'
    }
  },
  check: ['제목에 결정문의 날짜와 학번을 썼어요.', '첫 문장에서 이의를 분명히 선언했어요.', '상대의 근거를 접속법 I로 옮겼어요.', '내 근거를 두 가지 이상 썼어요.', '첨부한 증빙을 본문에서 가리켰어요.', '재검토를 요청했어요.', '감정적인 표현 없이 객관적으로 썼어요.', '끝인사 아래에 첨부 서류를 적었어요.'],
  muster: {
    de: [
      'Widerspruch gegen den Bescheid vom 12. März (Anerkennung von Studienleistungen), Matrikelnummer 3120458',
      'Sehr geehrte Damen und Herren,',
      'gegen Ihren oben genannten Bescheid, mit dem mein Antrag auf Anerkennung zweier im Ausland erbrachter Studienleistungen abgelehnt wurde, lege ich hiermit fristgerecht Widerspruch ein.',
      'Zur Begründung führen Sie an, die an meiner Gastuniversität in Seoul belegten Module seien mit den hiesigen Pflichtmodulen inhaltlich nicht gleichwertig. Diese Einschätzung kann ich nicht nachvollziehen. Wie aus den beigefügten Modulbeschreibungen hervorgeht, stimmen sowohl die Lernziele als auch der Arbeitsaufwand von jeweils sechs Leistungspunkten weitgehend überein. Zudem wurde die Anerkennung im Learning Agreement, das vor meiner Abreise von der Fachstudienberatung unterzeichnet wurde, ausdrücklich in Aussicht gestellt.',
      'Ich bitte Sie daher, die Entscheidung unter Berücksichtigung der beiliegenden Unterlagen erneut zu prüfen. Sollten weitere Nachweise erforderlich sein, reiche ich diese umgehend nach.',
      'Für eine schriftliche Rückmeldung wäre ich Ihnen dankbar, da meine Anmeldung zur Abschlussarbeit von der Anerkennung abhängt.',
      'Mit freundlichen Grüßen\nHaeun Jung',
      'Anlagen: Modulbeschreibungen, Notenübersicht der Gastuniversität, Learning Agreement'
    ],
    ko: [
      '3월 12일 자 결정(학업 성과 인정)에 대한 이의 신청, 학번 3120458',
      '담당자님께,',
      '외국에서 취득한 두 과목의 학점을 인정해 달라는 제 신청을 거부한 위 결정에 대해 이 서한으로 기한 안에 이의를 제기합니다.',
      '귀 사무처는 그 근거로, 제가 서울의 교환 대학에서 수강한 과목들이 이곳의 필수 과목과 내용상 동등하지 않다는 점을 들고 있습니다. 이 판단은 납득할 수 없습니다. 첨부한 과목 설명서에서 알 수 있듯이 학습 목표와 각 6학점의 학습량이 모두 대체로 일치합니다. 또한 출국 전에 학과 상담 담당자가 서명한 학습 계약서에서 학점 인정을 명시적으로 약속받았습니다.',
      '그러므로 동봉한 서류를 고려하여 결정을 다시 검토해 주시기 바랍니다. 증빙이 더 필요하면 곧바로 추가로 내겠습니다.',
      '졸업 논문 등록이 학점 인정에 달려 있으므로 서면으로 답변해 주시면 감사하겠습니다.',
      '안녕히 계십시오.\n정하은 드림',
      '첨부: 과목 설명서, 교환 대학 성적표, 학습 계약서'
    ],
    notes: [
      { de: 'gegen Ihren oben genannten Bescheid, mit dem mein Antrag … abgelehnt wurde, lege ich hiermit fristgerecht Widerspruch ein.', ko: '이의 신청서의 핵심 문장이에요. 관계문으로 어떤 결정인지 밝히고, 기능동사 구문 Widerspruch einlegen으로 끝냈어요.' },
      { de: 'zweier im Ausland erbrachter Studienleistungen', ko: 'zwei의 2격 zweier예요. 관사가 없어서 분사 erbrachter도 2격 어미 -er를 가져요.' },
      { de: 'Zur Begründung führen Sie an, die … Module seien … nicht gleichwertig.', ko: '상대의 근거를 접속법 I로 옮겼어요. 내 판단과 분명히 구별돼요.' },
      { de: 'Wie aus den beigefügten Modulbeschreibungen hervorgeht, stimmen … überein.', ko: '주장을 곧바로 증빙에 연결했어요. hervorgehen aus + 3격은 「~에서 드러나다」.' },
      { de: '… wurde … ausdrücklich in Aussicht gestellt.', ko: '기능동사 구문의 수동태예요. 누가 약속했는지보다 약속이 있었다는 사실을 앞세워요.' },
      { de: 'Sollten weitere Nachweise erforderlich sein, reiche ich diese umgehend nach.', ko: 'wenn 없는 조건문이에요. sollten이 맨 앞에 오고 주절은 동사로 시작해요.' }
    ]
  }
},
{
  id: 'c1-08', level: 'C1', no: 8,
  title: 'Text und Grafik zusammenfassen', titleKo: '글과 그래프를 함께 요약하기',
  type: 'Zusammenfassung von Text und Grafik', typeKo: '글·그래프 요약',
  exam: 'digital TestDaF 쓰기 Aufgabe 2(글과 그래프 요약)와 같은 유형',
  time: 30, words: [100, 150],
  intro: '짧은 글과 그래프를 읽고 두 자료의 정보를 하나의 글로 요약해요. 내 의견은 쓰지 않아요. 글의 내용은 내 말로 줄이고, 그래프에서는 글과 관계있는 수치만 골라 두 자료를 서로 이어요.',
  goals: ['글의 핵심을 원문과 다른 말로 줄여요', '그래프에서 글의 내용을 뒷받침하거나 보충하는 수치만 골라요', 'dem Text zufolge, die Grafik bestätigt로 두 자료의 관계를 밝혀요'],
  aufbau: [
    { de: 'Gemeinsames Thema', ko: '두 자료의 공통 주제', ex: 'Der Text und die Grafik befassen sich mit …' },
    { de: 'Kernaussagen des Textes', ko: '글의 핵심 내용', ex: 'Dem Text zufolge reicht eine einmal abgeschlossene Ausbildung … nicht mehr aus.' },
    { de: 'Wichtigste Daten der Grafik', ko: '그래프의 주요 수치', ex: 'Zwischen 2012 und 2022 ist die Teilnahmequote in allen Altersgruppen gestiegen.' },
    { de: 'Bezug zwischen Text und Grafik', ko: '두 자료의 관계', ex: 'Die Grafik bestätigt die wachsende Bedeutung des Themas.' },
    { de: 'Schlusssatz', ko: '마무리 문장', ex: 'Insgesamt zeigt sich, dass …' }
  ],
  tipps: [
    '내 의견, 내 경험, 한국과의 비교는 쓰지 않아요. 두 자료에 있는 정보만 써요.',
    '글의 문장을 베끼면 감점이에요. 동사를 명사로, 능동을 수동으로, 낱말을 비슷한 말로 바꿔요.',
    '그래프의 수치를 모두 쓰지 않아요. 전체 흐름 하나, 가장 높은 값 하나, 가장 눈에 띄는 변화 하나면 충분해요.',
    '두 자료를 따로 요약하고 끝내지 말고, 그래프가 글의 어떤 내용을 확인하거나 보충하는지 한 문장으로 써요.'
  ],
  fehler: [
    { f: 'Laut dem Text zufolge reicht eine Ausbildung nicht mehr aus.', r: 'Dem Text zufolge reicht eine Ausbildung nicht mehr aus.', e: 'laut과 zufolge를 함께 쓰지 않아요. zufolge는 3격 명사 뒤에 와요.' },
    { f: 'Ich finde, dass Weiterbildung sehr wichtig ist.', r: 'Dem Text zufolge ist Weiterbildung unverzichtbar geworden.', e: '요약에는 내 의견을 쓰지 않아요. 자료의 내용만 전해요.' },
    { f: 'Die Teilnahmequote ist in allen Altersgruppen gestiegt.', r: 'Die Teilnahmequote ist in allen Altersgruppen gestiegen.', e: 'steigen의 과거분사는 gestiegen이에요.' },
    { f: 'Den stärksten Zuwachs verzeichnet die 55- bis 64-Jährigen.', r: 'Den stärksten Zuwachs verzeichnen die 55- bis 64-Jährigen.', e: '주어는 복수 die 55- bis 64-Jährigen이에요. 4격 목적어가 앞에 와도 동사는 주어에 맞춰요.' }
  ],
  redemittel: [
    { g: '공통 주제 밝히기', items: [['Der Text und die Grafik befassen sich mit der beruflichen Weiterbildung.', '글과 그래프는 직업 재교육을 다뤄요.'], ['Beide Materialien behandeln das Thema …', '두 자료는 모두 …라는 주제를 다뤄요.'], ['Im Mittelpunkt steht die Frage, …', '중심에는 …라는 물음이 있어요.']] },
    { g: '글의 내용 전하기', items: [['Dem Text zufolge …', '글에 따르면 …'], ['Im Text wird betont, dass …', '글에서는 …라는 점을 강조해요.'], ['Als Hindernisse werden Zeitmangel und ungeklärte Kosten genannt.', '걸림돌로는 시간 부족과 해결되지 않은 비용 문제를 들어요.'], ['Davon profitieren demnach sowohl … als auch …', '그에 따르면 …와 … 모두 그 덕을 봐요.']] },
    { g: '그래프의 수치 전하기', items: [['Zwischen 2012 und 2022 ist die Teilnahmequote in allen Altersgruppen gestiegen.', '2012년과 2022년 사이에 참여율이 모든 연령대에서 올랐어요.'], ['Am höchsten liegt sie mit 47 Prozent bei den 25- bis 34-Jährigen.', '25–34세가 47퍼센트로 가장 높아요.'], ['Den stärksten Zuwachs verzeichnen die 55- bis 64-Jährigen.', '가장 크게 늘어난 것은 55–64세예요.'], ['… deren Anteil von 21 auf 34 Prozent zugenommen hat', '그 비율이 21퍼센트에서 34퍼센트로 늘어난 …'], ['Nach wie vor bildet sich nur rund jeder Dritte weiter.', '여전히 세 명 가운데 한 명쯤만 재교육을 받아요.']] },
    { g: '두 자료 잇기', items: [['Die Grafik bestätigt die wachsende Bedeutung des Themas.', '그래프는 이 주제가 점점 중요해지고 있음을 확인해 줘요.'], ['Die Grafik ergänzt den Text um konkrete Zahlen.', '그래프는 글에 구체적인 수치를 보태요.'], ['Im Unterschied zum Text zeigt die Grafik, dass …', '글과 달리 그래프는 …를 보여 줘요.']] },
    { g: '마무리하기', items: [['Insgesamt zeigt sich, dass …', '전체적으로 …라는 것을 알 수 있어요.'], ['Zusammenfassend lässt sich festhalten, dass …', '요약하면 …라고 정리할 수 있어요.']] }
  ],
  uebung: [
    { t: 'mc', q: '바른 것은?', o: ['Laut dem Text zufolge …', 'Dem Text zufolge …', 'Zufolge der Text …'], a: 1, e: 'zufolge는 3격 명사 뒤에 와요. laut과 함께 쓰지 않아요.' },
    { t: 'mc', q: '요약문에 쓰면 안 되는 문장은?', o: ['Dem Text zufolge profitieren auch die Unternehmen.', 'Meiner Meinung nach sollten alle Betriebe die Kosten übernehmen.', 'Als Hindernis wird der Zeitmangel genannt.'], a: 1, e: '요약에는 내 의견을 쓰지 않아요.' },
    { t: 'fill', q: 'Den stärksten Zuwachs ___ die 55- bis 64-Jährigen. (verzeichnen)', a: ['verzeichnen'], e: '주어가 복수라서 동사는 verzeichnen이에요. 문장 앞의 Den stärksten Zuwachs는 4격 목적어예요.' },
    { t: 'fill', q: 'die 55- bis 64-Jährigen, ___ Anteil von 21 auf 34 Prozent zugenommen hat', a: ['deren'], e: '복수 명사를 받는 2격 관계대명사는 deren이에요.' },
    { t: 'fix', q: 'Im Text wird betont, dass Weiterbildung ist unverzichtbar geworden.', a: ['Im Text wird betont, dass Weiterbildung unverzichtbar geworden ist.'], e: 'dass 문장에서는 변화한 동사 ist가 맨 끝에 와요.' },
    { t: 'mc', q: '「Digitalisierung verändert die Anforderungen.」을 명사 중심으로 바꾼 것은?', o: ['die Veränderung der Anforderungen durch die Digitalisierung', 'die Digitalisierung der veränderten Anforderungen', 'die Anforderungen an die Veränderung'], a: 0, e: '동사를 명사로 바꾸면 목적어는 2격, 행위자는 durch + 4격이 돼요.' }
  ],
  aufgabe: {
    lead: 'Fassen Sie die Informationen aus dem Text und der Grafik zusammen. Setzen Sie beide Materialien zueinander in Beziehung. Ihre eigene Meinung ist nicht gefragt.',
    brief: 'Lernen hört nach der Ausbildung nicht auf\nWer heute einen Beruf erlernt, kann sich nicht darauf verlassen, ihn vierzig Jahre lang auf dieselbe Weise auszuüben. Digitalisierung und neue Technologien verändern die Anforderungen in fast allen Branchen. Fachleute betonen deshalb, dass berufliche Weiterbildung für Beschäftigte jeden Alters unverzichtbar geworden ist. Auch die Unternehmen haben etwas davon: Sie können offene Stellen leichter mit eigenen Mitarbeitenden besetzen. Allerdings fehlt vielen Beschäftigten im Alltag die Zeit, und nicht jeder Betrieb übernimmt die Kosten.',
    chart: {
      title: 'Teilnahme an beruflicher Weiterbildung nach Alter',
      unit: 'Anteil der Beschäftigten in Prozent',
      source: 'Quelle: Befragung von Beschäftigten (Beispieldaten für den Unterricht)',
      series: ['2012', '2022'],
      rows: [
        { label: '25–34 Jahre', ko: '25–34세', v: [38, 47] },
        { label: '35–44 Jahre', ko: '35–44세', v: [37, 46] },
        { label: '45–54 Jahre', ko: '45–54세', v: [33, 43] },
        { label: '55–64 Jahre', ko: '55–64세', v: [21, 34] }
      ]
    },
    punkte: ['Nennen Sie das gemeinsame Thema.', 'Geben Sie die wichtigsten Aussagen des Textes wieder.', 'Beschreiben Sie die wichtigsten Informationen der Grafik.', 'Zeigen Sie, wie Text und Grafik zusammenhängen.'],
    close: 'Schreiben Sie etwa 100–150 Wörter.',
    ko: {
      lead: '글과 그래프의 정보를 요약하세요. 두 자료를 서로 관련지으세요. 내 의견은 쓰지 않아요.',
      brief: '배움은 직업 교육이 끝나도 끝나지 않는다\n오늘날 어떤 직업을 배운 사람은 그 일을 40년 동안 같은 방식으로 할 수 있으리라고 믿을 수 없어요. 디지털화와 새로운 기술이 거의 모든 분야에서 요구되는 능력을 바꾸고 있어요. 그래서 전문가들은 직업 재교육이 모든 연령의 직장인에게 꼭 필요해졌다고 강조해요. 기업에도 이로운 점이 있어요. 빈자리를 자기 직원으로 더 쉽게 채울 수 있어요. 다만 많은 직장인은 일상에서 시간이 부족하고, 모든 회사가 비용을 내 주는 것도 아니에요.',
      punkte: ['공통 주제를 밝히세요.', '글의 가장 중요한 내용을 전하세요.', '그래프의 가장 중요한 정보를 설명하세요.', '글과 그래프가 어떻게 이어지는지 보여 주세요.'],
      close: '100–150단어 정도로 쓰세요.'
    }
  },
  check: ['첫 문장에서 두 자료의 공통 주제를 밝혔어요.', '글의 핵심 내용을 내 말로 바꿔 썼어요.', '그래프의 전체 흐름을 썼어요.', '가장 눈에 띄는 수치를 한두 개만 골라 썼어요.', '글과 그래프의 관계를 한 문장 이상으로 밝혔어요.', '내 의견이나 경험을 쓰지 않았어요.', '글의 문장을 그대로 베끼지 않았어요.', '100–150단어로 썼어요.'],
  muster: {
    de: [
      'Der Text und die Grafik befassen sich mit der beruflichen Weiterbildung in Deutschland.',
      'Dem Text zufolge reicht eine einmal abgeschlossene Ausbildung heute nicht mehr für ein ganzes Berufsleben aus, da der technische Wandel die Anforderungen in nahezu allen Branchen verändert. Von Weiterbildung profitieren demnach sowohl die Beschäftigten als auch die Unternehmen. Als Hindernisse werden Zeitmangel und ungeklärte Kosten genannt.',
      'Die Grafik bestätigt die wachsende Bedeutung des Themas: Zwischen 2012 und 2022 ist die Teilnahmequote in allen Altersgruppen gestiegen. Am höchsten liegt sie mit 47 Prozent bei den 25- bis 34-Jährigen. Den stärksten Zuwachs verzeichnen jedoch die 55- bis 64-Jährigen, deren Anteil von 21 auf 34 Prozent zugenommen hat. Dennoch bildet sich in dieser Gruppe nach wie vor nur rund jeder Dritte weiter.',
      'Insgesamt zeigt sich, dass die im Text beschriebene Notwendigkeit zunehmend erkannt wird, ältere Beschäftigte aber weiterhin seltener erreicht werden.'
    ],
    ko: [
      '글과 그래프는 독일의 직업 재교육을 다뤄요.',
      '글에 따르면 기술 변화가 거의 모든 분야에서 요구되는 능력을 바꾸기 때문에, 한 번 마친 직업 교육만으로는 이제 직업 생활 전체를 버틸 수 없어요. 그에 따르면 재교육은 직장인과 기업 모두에게 이로워요. 걸림돌로는 시간 부족과 해결되지 않은 비용 문제를 들어요.',
      '그래프는 이 주제가 점점 중요해지고 있음을 확인해 줘요. 2012년과 2022년 사이에 참여율이 모든 연령대에서 올랐어요. 25–34세가 47퍼센트로 가장 높아요. 하지만 가장 크게 늘어난 것은 55–64세로, 그 비율이 21퍼센트에서 34퍼센트로 늘었어요. 그런데도 이 집단에서는 여전히 세 명 가운데 한 명쯤만 재교육을 받아요.',
      '전체적으로, 글에서 말한 필요성을 점점 더 많은 사람이 알아차리고 있지만 나이 든 직장인에게는 여전히 덜 미친다는 것을 알 수 있어요.'
    ],
    notes: [
      { de: 'Dem Text zufolge reicht eine einmal abgeschlossene Ausbildung … nicht mehr … aus', ko: '원문의 「40년 동안 같은 방식으로 할 수 없다」를 다른 말로 줄였어요. zufolge는 3격 명사 뒤에 와요.' },
      { de: '…, da der technische Wandel die Anforderungen … verändert.', ko: '원문의 「Digitalisierung und neue Technologien」을 상위 개념 der technische Wandel로 묶었어요.' },
      { de: 'Als Hindernisse werden Zeitmangel und ungeklärte Kosten genannt.', ko: '원문의 두 문장을 명사 두 개로 압축하고 수동태로 전했어요.' },
      { de: 'Die Grafik bestätigt die wachsende Bedeutung des Themas: …', ko: '그래프 문단의 첫 문장에서 글과의 관계를 밝혔어요. 이 과제의 핵심 요구예요.' },
      { de: 'Den stärksten Zuwachs verzeichnen jedoch die 55- bis 64-Jährigen, deren Anteil …', ko: '4격 목적어를 앞에 두어 강조했어요. deren은 복수 명사를 받는 2격 관계대명사예요.' },
      { de: '…, dass die im Text beschriebene Notwendigkeit zunehmend erkannt wird, ältere Beschäftigte aber …', ko: '마무리 문장 하나에 글의 내용과 그래프의 내용을 함께 담았어요.' }
    ]
  }
},
{
  id: 'c1-09', level: 'C1', no: 9,
  title: 'Stellungnahme zu einem Text', titleKo: '글을 읽고 입장 밝히기',
  type: 'Textgebundene Stellungnahme', typeKo: '글에 대한 입장문',
  exam: '대학 세미나와 C1 시험에서 쓰는, 글을 읽고 입장을 밝히는 글',
  time: 50, words: [230, 290],
  intro: '짧은 글을 읽고 핵심 주장을 옮긴 뒤, 그 근거 하나하나에 동의하는지 따져 내 입장을 세워요. 글의 내용을 옮기는 말투와 내 판단을 밝히는 말투를 분명히 구별하는 것이 핵심이에요.',
  goals: ['글의 주장을 접속법 I과 간접 화법 표현으로 옮겨요', 'stichhaltig, weniger überzeugend처럼 근거를 평가하는 말을 써요', '근거마다 따로 평가한 뒤 조건이 달린 제안으로 맺어요'],
  aufbau: [
    { de: 'Wiedergabe der Kernaussagen', ko: '글의 핵심 주장 옮기기', ex: 'Der vorliegende Text befasst sich mit der Frage, …' },
    { de: 'Zustimmung zu einem Argument', ko: '동의하는 근거', ex: 'Das erste Argument der Kritiker halte ich für stichhaltig.' },
    { de: 'Einwand gegen ein Argument', ko: '동의하지 않는 근거', ex: 'Weniger überzeugend erscheint mir dagegen …' },
    { de: 'Eigene Erfahrung oder Vergleich', ko: '내 경험이나 비교', ex: 'Aus Korea kenne ich eine ähnliche Debatte.' },
    { de: 'Fazit mit Vorschlag', ko: '제안이 있는 결론', ex: 'Meines Erachtens liegt die Lösung daher nicht in einem Entweder-oder.' }
  ],
  tipps: [
    '첫 문단은 요약이에요. 내 평가를 섞지 말고 글의 주장만 접속법 I이나 befürchten, warnen 같은 동사로 옮겨요.',
    '글 전체에 찬성하거나 반대하지 말고 근거를 하나씩 따져요. 하나는 받아들이고 하나는 반박하면 글이 정교해져요.',
    '평가할 때는 근거를 대요. 「설득력이 없다」에서 끝내지 말고 왜 그런지 한두 문장으로 밝혀요.',
    '결론에서는 양쪽을 아우르는 제안을 해요. ohne dass + 문장으로 「~하지 않으면서도」를 표현할 수 있어요.'
  ],
  fehler: [
    { f: 'Kritiker befürchten, dass das Deutsche verliert an Bedeutung.', r: 'Kritiker befürchten, dass das Deutsche an Bedeutung verliere.', e: 'dass 문장이라 동사가 맨 끝에 와요. 남의 주장을 옮길 때는 접속법 I(verliere)이 알맞아요.' },
    { f: 'Das erste Argument halte ich als stichhaltig.', r: 'Das erste Argument halte ich für stichhaltig.', e: 'etwas für + 형용사 halten이에요. als는 betrachten, ansehen과 함께 써요.' },
    { f: 'Meines Erachtens nach liegt die Lösung woanders.', r: 'Meines Erachtens liegt die Lösung woanders.', e: 'meines Erachtens 뒤에는 nach를 붙이지 않아요. meiner Meinung nach와 섞이기 쉬워요.' },
    { f: 'Die Hochschulen bleiben attraktiv, ohne dass ihre Absolventen bleiben isoliert.', r: 'Die Hochschulen bleiben attraktiv, ohne dass ihre Absolventen isoliert bleiben.', e: 'ohne dass 문장에서도 동사가 맨 끝에 와요.' }
  ],
  redemittel: [
    { g: '글의 주장 옮기기', items: [['Der vorliegende Text befasst sich mit der Frage, …', '이 글은 …라는 물음을 다뤄요.'], ['Während die Hochschulen darin eine Chance sehen, befürchten Kritiker, dass …', '대학은 그것을 기회로 보는 반면 비판하는 사람들은 …를 걱정해요.'], ['Zudem drohe das Deutsche seine Rolle als Wissenschaftssprache einzubüßen.', '또한 독일어가 학문 언어로서의 역할을 잃을 위험이 있다고 해요.'], ['Der Autor vertritt die These, dass …', '글쓴이는 …라는 주장을 펴요.']] },
    { g: '근거에 동의하기', items: [['Dieses Argument halte ich für stichhaltig.', '이 근거는 타당하다고 생각해요.'], ['Dem ist uneingeschränkt zuzustimmen.', '이 점에는 전적으로 동의할 수 있어요.'], ['Spätestens bei der Stellensuche erweist sich das als Nachteil.', '늦어도 일자리를 구할 때 그것이 불리하다는 것이 드러나요.']] },
    { g: '근거에 반박하기', items: [['Weniger überzeugend erscheint mir dagegen …', '반면 …는 덜 설득력 있어 보여요.'], ['Dieses Argument greift meines Erachtens zu kurz.', '이 근거는 제가 보기에 충분히 깊지 않아요.'], ['Diese Entwicklung lässt sich kaum aufhalten.', '이 흐름은 거의 막을 수 없어요.'], ['Dabei wird übersehen, dass …', '여기서는 …라는 점을 놓치고 있어요.']] },
    { g: '경험과 비교 말하기', items: [['Aus Korea kenne ich eine ähnliche Debatte.', '한국에도 비슷한 논쟁이 있어요.'], ['Nicht selten litt darunter die Qualität der Diskussionen.', '그 때문에 토론의 질이 떨어지는 일이 드물지 않았어요.'], ['Ähnliches lässt sich in meinem Heimatland beobachten.', '제 나라에서도 비슷한 일을 볼 수 있어요.']] },
    { g: '결론과 제안', items: [['Meines Erachtens liegt die Lösung nicht in einem Entweder-oder.', '제가 보기에 해결책은 둘 가운데 하나를 고르는 데 있지 않아요.'], ['Sinnvoll wären Studiengänge, die … einschließen.', '…를 포함하는 과정이 의미 있을 거예요.'], ['Auf diese Weise blieben die Hochschulen attraktiv, ohne dass …', '이렇게 하면 대학은 …하지 않으면서도 매력을 유지할 거예요.']] }
  ],
  uebung: [
    { t: 'mc', q: '알맞은 것은? Dieses Argument halte ich ___ stichhaltig.', o: ['als', 'für', 'wie'], a: 1, e: 'etwas für + 형용사 halten은 「~을 ~라고 여기다」예요.' },
    { t: 'fix', q: 'Meines Erachtens nach liegt die Lösung woanders.', a: ['Meines Erachtens liegt die Lösung woanders.'], e: 'meines Erachtens에는 nach를 붙이지 않아요.' },
    { t: 'fill', q: 'Zudem ___ das Deutsche seine Rolle einzubüßen. (drohen, 접속법 I)', a: ['drohe'], e: '3인칭 단수 접속법 I은 어간 + e예요. 남의 주장을 옮길 때 써요.' },
    { t: 'fill', q: 'Diese Entwicklung ___ sich kaum aufhalten.', a: ['lässt'], e: 'sich lassen + 원형은 「~될 수 있다」예요.' },
    { t: 'mc', q: '글의 주장을 옮기는 문장은?', o: ['Ich finde, dass Deutsch wichtig bleibt.', 'Kritiker warnen, das Deutsche verliere an Bedeutung.', 'Das ist natürlich völlig falsch.'], a: 1, e: 'warnen + 접속법 I로 남의 주장을 내 평가 없이 옮겨요.' },
    { t: 'fix', q: 'Die Hochschulen bleiben attraktiv, ohne dass ihre Absolventen bleiben isoliert.', a: ['Die Hochschulen bleiben attraktiv, ohne dass ihre Absolventen isoliert bleiben.'], e: 'ohne dass 문장에서는 동사가 맨 끝에 와요.' }
  ],
  aufgabe: {
    lead: 'Lesen Sie den folgenden Text und schreiben Sie dazu eine Stellungnahme.',
    brief: 'Studieren auf Englisch\nImmer mehr Masterstudiengänge in Deutschland werden vollständig auf Englisch angeboten. Die Hochschulen versprechen sich davon mehr internationale Studierende und eine größere Sichtbarkeit in der Forschung. Kritiker warnen jedoch: Wer nur auf Englisch studiert, lernt kaum Deutsch und verlässt das Land nach dem Abschluss häufig wieder. Außerdem verliere das Deutsche als Wissenschaftssprache an Bedeutung, wenn Fachbegriffe nicht mehr auf Deutsch geprägt würden.',
    punkte: ['Geben Sie die wichtigsten Aussagen des Textes wieder.', 'Nehmen Sie zu den Argumenten der Kritiker Stellung.', 'Berichten Sie von eigenen Erfahrungen oder von der Situation in Ihrem Heimatland.', 'Formulieren Sie ein Fazit mit einem eigenen Vorschlag.'],
    close: 'Schreiben Sie etwa 230–290 Wörter. Achten Sie auf eine klare Gliederung und auf die Trennung von Textwiedergabe und eigener Meinung.',
    ko: {
      lead: '다음 글을 읽고 이에 대한 입장문을 쓰세요.',
      brief: '영어로 공부하기\n독일에서 영어로만 진행하는 석사 과정이 점점 늘고 있어요. 대학은 이를 통해 외국인 학생이 늘고 연구에서 더 눈에 띄게 되기를 기대해요. 하지만 비판하는 사람들은 경고해요. 영어로만 공부하는 사람은 독일어를 거의 배우지 않고 졸업 뒤에 독일을 다시 떠나는 일이 많다는 거예요. 또한 전문 용어가 더는 독일어로 만들어지지 않으면 독일어가 학문 언어로서 중요성을 잃는다고 해요.',
      punkte: ['글의 가장 중요한 내용을 옮기세요.', '비판하는 사람들의 근거에 대한 입장을 밝히세요.', '내 경험이나 내 나라의 상황을 쓰세요.', '내 제안이 담긴 결론을 쓰세요.'],
      close: '230–290단어 정도로 쓰세요. 구성을 분명히 하고, 글의 내용을 옮기는 부분과 내 의견을 구별하세요.'
    }
  },
  check: ['첫 문단에서 글의 핵심 주장을 내 평가 없이 옮겼어요.', '남의 주장을 접속법 I이나 간접 화법 표현으로 썼어요.', '근거 하나에는 동의하고 이유를 댔어요.', '다른 근거에는 반박하고 이유를 댔어요.', '내 경험이나 내 나라의 상황을 썼어요.', '제안이 담긴 결론으로 끝냈어요.', '글의 문장을 그대로 베끼지 않았어요.', '문단의 첫 문장이 그 문단의 역할을 보여 줘요.'],
  muster: {
    de: [
      'Studieren auf Englisch – Gewinn oder Verlust?',
      'Der vorliegende Text befasst sich mit der Frage, welche Folgen es hat, dass immer mehr Masterstudiengänge in Deutschland ausschließlich auf Englisch angeboten werden. Während die Hochschulen darin eine Chance sehen, internationale Studierende zu gewinnen, befürchten Kritiker, dass diese kaum Deutsch lernen und das Land nach dem Abschluss wieder verlassen. Zudem drohe das Deutsche seine Rolle als Wissenschaftssprache einzubüßen.',
      'Das erste Argument der Kritiker halte ich für stichhaltig. Wer im Hörsaal, im Labor und im Wohnheim ausschließlich Englisch spricht, hat wenig Anlass, sich auf die Landessprache einzulassen. Spätestens bei der Stellensuche erweist sich das als Nachteil, denn außerhalb weniger internationaler Konzerne wird im Berufsalltag nach wie vor Deutsch erwartet.',
      'Weniger überzeugend erscheint mir dagegen die Sorge um die Wissenschaftssprache. In den Natur- und Ingenieurwissenschaften wird längst weltweit auf Englisch publiziert; diese Entwicklung lässt sich durch die Unterrichtssprache einzelner Studiengänge kaum aufhalten. Entscheidend ist vielmehr, dass deutschsprachige Lehrbücher und Fachbegriffe weiterhin gepflegt werden.',
      'Aus Korea kenne ich eine ähnliche Debatte. Dort wurden an vielen Universitäten englischsprachige Lehrveranstaltungen eingeführt, um internationaler zu werden. Nicht selten litt darunter jedoch die Qualität der Diskussionen, weil weder Lehrende noch Studierende sich so differenziert ausdrücken konnten wie in ihrer Muttersprache.',
      'Meines Erachtens liegt die Lösung daher nicht in einem Entweder-oder. Sinnvoll wären englischsprachige Studiengänge, die verpflichtende Deutschkurse und einzelne deutschsprachige Module einschließen. Auf diese Weise blieben die Hochschulen international attraktiv, ohne dass ihre Absolventen sprachlich isoliert bleiben.'
    ],
    ko: [
      '영어로 공부하기 – 얻는 것일까요, 잃는 것일까요?',
      '이 글은 독일에서 영어로만 진행하는 석사 과정이 점점 늘어나는 것이 어떤 결과를 낳는지를 다뤄요. 대학은 여기서 외국인 학생을 끌어올 기회를 보는 반면, 비판하는 사람들은 그 학생들이 독일어를 거의 배우지 않고 졸업 뒤에 독일을 다시 떠날 것을 걱정해요. 또한 독일어가 학문 언어로서의 역할을 잃을 위험이 있다고 해요.',
      '비판하는 사람들의 첫 번째 근거는 타당하다고 생각해요. 강의실, 실험실, 기숙사에서 영어만 쓰는 사람은 그 나라의 말을 배우려고 마음먹을 계기가 별로 없어요. 늦어도 일자리를 구할 때 그것이 불리하다는 것이 드러나요. 몇몇 국제적인 대기업을 빼면 직장 생활에서는 여전히 독일어를 기대하기 때문이에요.',
      '반면 학문 언어에 대한 걱정은 덜 설득력 있어 보여요. 자연 과학과 공학에서는 이미 오래전부터 세계적으로 영어로 논문을 내고 있어요. 이 흐름은 몇몇 과정의 수업 언어로는 거의 막을 수 없어요. 그보다 중요한 것은 독일어 교재와 전문 용어를 계속 가꾸어 가는 일이에요.',
      '한국에도 비슷한 논쟁이 있어요. 한국에서는 국제화를 위해 많은 대학에 영어 강의가 도입됐어요. 하지만 가르치는 사람도 배우는 사람도 모국어만큼 정교하게 표현할 수 없어서 토론의 질이 떨어지는 일이 드물지 않았어요.',
      '그래서 제가 보기에 해결책은 둘 가운데 하나를 고르는 데 있지 않아요. 필수 독일어 수업과 독일어로 진행하는 과목 몇 개를 포함하는 영어 과정이 의미 있을 거예요. 이렇게 하면 대학은 졸업생이 언어 때문에 고립되지 않으면서도 국제적인 매력을 유지할 거예요.'
    ],
    notes: [
      { de: 'Während die Hochschulen darin eine Chance sehen, …, befürchten Kritiker, dass …', ko: 'während로 두 입장을 한 문장에 대비했어요. 요약 문단이라 내 평가는 들어 있지 않아요.' },
      { de: 'Zudem drohe das Deutsche seine Rolle als Wissenschaftssprache einzubüßen.', ko: '접속법 I drohe로 비판자의 주장임을 나타냈어요. drohen + zu 원형은 「~할 위험이 있다」.' },
      { de: 'Das erste Argument der Kritiker halte ich für stichhaltig.', ko: '문단의 첫 문장에서 평가를 밝히고, 이어지는 문장에서 이유를 댔어요.' },
      { de: 'Wer …, hat wenig Anlass, sich auf die Landessprache einzulassen.', ko: 'sich einlassen auf + 4격은 「~에 마음을 열고 뛰어들다」예요. Anlass haben, … zu + 원형.' },
      { de: 'Weniger überzeugend erscheint mir dagegen die Sorge um die Wissenschaftssprache.', ko: '형용사구를 앞에 두고 dagegen으로 앞 문단과 대비했어요. 주어는 뒤의 die Sorge예요.' },
      { de: 'Auf diese Weise blieben die Hochschulen …, ohne dass ihre Absolventen … bleiben.', ko: '접속법 II blieben으로 제안의 결과를 가정했어요. ohne dass는 「~하지 않으면서」.' }
    ]
  }
},
{
  id: 'c1-10', level: 'C1', no: 10,
  title: 'Erfahrungsbericht: Auslandssemester', titleKo: '교환학기 경험 보고서 쓰기',
  type: 'Erfahrungsbericht', typeKo: '경험 보고서',
  exam: '교환학기 뒤 대학 국제처나 장학 기관에 내는 경험 보고서(Erfahrungsbericht)',
  time: 45, words: [230, 290],
  intro: '독일에서 보낸 교환학기를 돌아보는 경험 보고서를 써요. 다음에 갈 학생이 읽는 글이라, 겪은 일을 시간 순서로 늘어놓지 않고 주제별로 묶어 평가와 조언을 함께 담아요.',
  goals: ['준비, 학업, 일상, 총평의 주제별 문단으로 글을 짜요', 'sich erweisen als, empfinden als, zu schaffen machen으로 경험을 평가해요', 'Es empfiehlt sich, …, Ich würde raten, …로 다음 학생에게 조언해요'],
  aufbau: [
    { de: 'Titel und Rahmen', ko: '제목과 기본 정보', ex: 'Im Wintersemester 2025/26 habe ich … ein Semester in Heidelberg studiert.' },
    { de: 'Vorbereitung', ko: '준비', ex: 'Als zeitaufwendig erwies sich vor allem die Wohnungssuche.' },
    { de: 'Studium', ko: '학업', ex: 'Das Studium unterschied sich deutlich von dem an meiner Heimatuniversität.' },
    { de: 'Alltag und Freizeit', ko: '일상과 여가', ex: 'Auch außerhalb der Universität habe ich mich schnell eingelebt.' },
    { de: 'Fazit und Empfehlungen', ko: '총평과 조언', ex: 'Rückblickend war das Semester … ein großer Gewinn.' }
  ],
  tipps: [
    '일기처럼 「그다음에, 그다음에」로 쓰지 않아요. 문단마다 주제를 하나 정하고 그 주제의 경험을 평가해요.',
    '보고서에서는 과거형(Präteritum)이 기본이에요. 지금까지 이어지는 결과나 총평에는 현재완료와 현재형을 써요.',
    '어려웠던 점도 써요. 좋은 말만 있는 보고서는 다음 학생에게 도움이 되지 않아요. 어려움 다음에는 어떻게 풀었는지를 붙여요.',
    '조언은 구체적으로 써요. 「열심히 준비하세요」보다 「합격 통지를 받자마자 기숙사를 신청하세요」가 쓸모 있어요.'
  ],
  fehler: [
    { f: 'Das Studium unterschied sich deutlich von das an meiner Heimatuniversität.', r: 'Das Studium unterschied sich deutlich von dem an meiner Heimatuniversität.', e: 'von 뒤는 3격이에요. das Studium을 받는 지시대명사의 3격은 dem이에요.' },
    { f: 'Die Wohnungssuche hat sich als zeitaufwendig erweist.', r: 'Die Wohnungssuche hat sich als zeitaufwendig erwiesen.', e: 'erweisen의 과거분사는 erwiesen이에요. 과거형은 erwies예요.' },
    { f: 'Es empfiehlt sich, früh um einen Wohnheimplatz bewerben.', r: 'Es empfiehlt sich, sich früh um einen Wohnheimplatz zu bewerben.', e: 'Es empfiehlt sich 뒤에는 zu + 원형이 와요. sich bewerben의 재귀대명사도 빠지면 안 돼요.' },
    { f: 'Ich würde raten, den Kontakt zu Einheimischen suchen, statt unter Landsleuten bleiben.', r: 'Ich würde raten, den Kontakt zu Einheimischen zu suchen, statt unter Landsleuten zu bleiben.', e: 'raten 뒤에도, statt 뒤에도 zu + 원형이 와요.' }
  ],
  redemittel: [
    { g: '기본 정보 밝히기', items: [['Im Wintersemester 2025/26 habe ich im Rahmen eines Austauschprogramms in Heidelberg studiert.', '2025/26년 겨울 학기에 교환 프로그램으로 하이델베르크에서 공부했어요.'], ['Mit der Vorbereitung begann ich rund sechs Monate vor der Abreise.', '준비는 출국하기 여섯 달쯤 전에 시작했어요.']] },
    { g: '경험 평가하기', items: [['Als zeitaufwendig erwies sich vor allem die Wohnungssuche.', '무엇보다 집을 구하는 데 시간이 많이 들었어요.'], ['Als besonders hilfreich empfand ich das Schreibzentrum.', '글쓰기 센터가 특히 도움이 됐어요.'], ['Anfangs fiel es mir schwer, mich spontan zu Wort zu melden.', '처음에는 그 자리에서 손을 들고 말하기가 어려웠어요.'], ['Zu schaffen machte mir lediglich die Bürokratie.', '저를 힘들게 한 것은 행정 절차뿐이었어요.'], ['Dank der Unterstützung der Dozierenden gewann ich rasch an Sicherheit.', '교수진의 도움 덕분에 빠르게 자신감을 얻었어요.']] },
    { g: '차이 설명하기', items: [['Das Studium unterschied sich deutlich von dem an meiner Heimatuniversität.', '학업은 제 대학에서의 학업과 뚜렷이 달랐어요.'], ['Statt Vorlesungen mit Abschlussklausur besuchte ich überwiegend Seminare.', '기말시험이 있는 강의 대신 주로 세미나를 들었어요.'], ['Im Unterschied zu Korea wird hier erwartet, dass …', '한국과 달리 여기서는 …하기를 기대해요.']] },
    { g: '일상 말하기', items: [['Auch außerhalb der Universität habe ich mich schnell eingelebt.', '대학 밖에서도 빨리 적응했어요.'], ['Über den Hochschulsport kam ich mit deutschen Studierenden in Kontakt.', '대학 스포츠 프로그램을 통해 독일 학생들과 알게 됐어요.'], ['Das erwies sich als weitaus wirkungsvoller als jeder Sprachkurs.', '그것이 어떤 어학 수업보다 훨씬 효과적이었어요.']] },
    { g: '총평과 조언', items: [['Rückblickend war das Semester sowohl fachlich als auch persönlich ein großer Gewinn.', '돌아보면 이 학기는 전공 면에서도 개인적으로도 큰 수확이었어요.'], ['Es empfiehlt sich, sich frühzeitig um einen Wohnheimplatz zu bewerben.', '기숙사는 일찍 신청하는 것이 좋아요.'], ['Künftigen Austauschstudierenden würde ich raten, …', '앞으로 올 교환 학생에게는 …하라고 권하고 싶어요.']] }
  ],
  uebung: [
    { t: 'fill', q: 'Die Wohnungssuche ___ sich als zeitaufwendig. (erweisen, 과거형)', a: ['erwies'], e: 'erweisen의 과거형은 erwies, 과거분사는 erwiesen이에요.' },
    { t: 'fix', q: 'Es empfiehlt sich, früh um einen Wohnheimplatz bewerben.', a: ['Es empfiehlt sich, sich früh um einen Wohnheimplatz zu bewerben.'], e: 'zu + 원형을 쓰고, sich bewerben의 재귀대명사 sich도 써요.' },
    { t: 'mc', q: '알맞은 것은? Das Studium unterschied sich von ___ an meiner Heimatuniversität.', o: ['das', 'dem', 'den'], a: 1, e: 'von + 3격이에요. das Studium을 받는 지시대명사 3격은 dem이에요.' },
    { t: 'fill', q: 'Anfangs ___ es mir schwer, mich zu Wort zu melden. (fallen, 과거형)', a: ['fiel'], e: 'es fällt mir schwer의 과거형은 es fiel mir schwer예요.' },
    { t: 'mc', q: '보고서의 문단 첫 문장으로 가장 알맞은 것은?', o: ['Und dann bin ich in die Mensa gegangen.', 'Das Studium unterschied sich deutlich von dem an meiner Heimatuniversität.', 'Am 3. Oktober war ich müde.'], a: 1, e: '문단의 첫 문장은 그 문단의 주제와 평가를 보여 줘야 해요.' },
    { t: 'fill', q: '___ der Unterstützung der Dozierenden gewann ich rasch an Sicherheit.', a: ['Dank'], e: 'dank + 2격(또는 3격)은 「~ 덕분에」예요. 좋은 결과의 원인에 써요.' }
  ],
  aufgabe: {
    lead: 'Sie haben ein Semester an einer deutschen Universität studiert. Das International Office Ihrer Heimatuniversität bittet Sie um einen Erfahrungsbericht, der künftigen Austauschstudierenden bei der Vorbereitung helfen soll.',
    punkte: ['Beschreiben Sie Ihre Vorbereitung und geben Sie einen Hinweis dazu.', 'Berichten Sie über das Studium an der Gasthochschule.', 'Gehen Sie auf Alltag und Freizeit ein, auch auf Schwierigkeiten.', 'Ziehen Sie ein Fazit und geben Sie Empfehlungen.'],
    close: 'Schreiben Sie etwa 230–290 Wörter. Gliedern Sie Ihren Bericht nach Themen und geben Sie ihm eine Überschrift.',
    ko: {
      lead: '독일의 한 대학에서 한 학기를 공부했어요. 여러분 대학의 국제처가 앞으로 갈 교환 학생의 준비에 도움이 될 경험 보고서를 부탁해요.',
      punkte: ['준비 과정을 설명하고 그에 대한 조언을 하나 하세요.', '교환 대학에서의 학업을 이야기하세요.', '일상과 여가를 다루고, 어려웠던 점도 쓰세요.', '총평을 하고 조언을 하세요.'],
      close: '230–290단어 정도로 쓰세요. 보고서를 주제별로 나누고 제목을 다세요.'
    }
  },
  check: ['제목을 달았어요.', '언제 어디에서 무엇을 공부했는지 첫 문단에 썼어요.', '준비 과정과 그에 대한 조언을 썼어요.', '학업의 차이와 그에 대한 평가를 썼어요.', '일상에서 좋았던 점과 어려웠던 점을 모두 썼어요.', '총평과 구체적인 조언으로 끝냈어요.', '시간 순서가 아니라 주제별로 문단을 나눴어요.', '과거형을 기본 시제로 썼어요.'],
  muster: {
    de: [
      'Erfahrungsbericht: Ein Semester an der Universität Heidelberg',
      'Im Wintersemester 2025/26 habe ich im Rahmen eines Austauschprogramms ein Semester Germanistik in Heidelberg studiert. Mit der Vorbereitung begann ich rund sechs Monate vor der Abreise. Als zeitaufwendig erwies sich vor allem die Wohnungssuche; es empfiehlt sich daher, sich unmittelbar nach der Zusage um einen Platz im Studierendenwohnheim zu bewerben. Auch das Visum und die Krankenversicherung sollten frühzeitig geklärt werden.',
      'Das Studium unterschied sich deutlich von dem an meiner Heimatuniversität. Statt Vorlesungen mit Abschlussklausur besuchte ich überwiegend Seminare, in denen Referate gehalten und Texte kontrovers diskutiert wurden. Anfangs fiel es mir schwer, mich spontan zu Wort zu melden. Dank der Unterstützung der Dozierenden, die Nachfragen ausdrücklich begrüßten, gewann ich jedoch rasch an Sicherheit. Als besonders hilfreich empfand ich das Schreibzentrum, das mich bei meiner ersten Hausarbeit beriet.',
      'Auch außerhalb der Universität habe ich mich schnell eingelebt. Über den Hochschulsport und ein Sprachtandem kam ich mit deutschen Studierenden in Kontakt, was sich als weitaus wirkungsvoller erwies als jeder Sprachkurs. Zu schaffen machten mir lediglich die frühen Ladenschlusszeiten und die Bürokratie bei der Anmeldung im Bürgeramt. Wer sich darauf einstellt und Behördentermine rechtzeitig online bucht, erspart sich allerdings viel Ärger.',
      'Rückblickend war das Semester sowohl fachlich als auch persönlich ein großer Gewinn. Künftigen Austauschstudierenden würde ich raten, mindestens ein Seminar außerhalb des eigenen Fachs zu belegen und von Anfang an den Kontakt zu Einheimischen zu suchen, statt unter Landsleuten zu bleiben.'
    ],
    ko: [
      '경험 보고서: 하이델베르크 대학에서 보낸 한 학기',
      '저는 2025/26년 겨울 학기에 교환 프로그램으로 하이델베르크에서 한 학기 동안 독어독문학을 공부했어요. 준비는 출국하기 여섯 달쯤 전에 시작했어요. 무엇보다 집을 구하는 데 시간이 많이 들었어요. 그래서 합격 통지를 받자마자 학생 기숙사 자리를 신청하는 것이 좋아요. 비자와 건강 보험도 일찍 해결해 두어야 해요.',
      '학업은 제 대학에서의 학업과 뚜렷이 달랐어요. 기말시험이 있는 강의 대신 주로 세미나를 들었는데, 세미나에서는 발표를 하고 글을 놓고 치열하게 토론했어요. 처음에는 그 자리에서 손을 들고 말하기가 어려웠어요. 하지만 질문을 분명히 반기는 교수진의 도움 덕분에 빠르게 자신감을 얻었어요. 첫 학기 말 과제를 쓸 때 조언해 준 글쓰기 센터가 특히 도움이 됐어요.',
      '대학 밖에서도 빨리 적응했어요. 대학 스포츠 프로그램과 언어 교환을 통해 독일 학생들과 알게 됐는데, 그것이 어떤 어학 수업보다 훨씬 효과적이었어요. 저를 힘들게 한 것은 가게가 일찍 닫는 것과 시청에서 거주 등록을 할 때의 행정 절차뿐이었어요. 다만 이를 미리 알고 관청 예약을 제때 온라인으로 해 두면 번거로운 일을 많이 줄일 수 있어요.',
      '돌아보면 이 학기는 전공 면에서도 개인적으로도 큰 수확이었어요. 앞으로 올 교환 학생에게는 자기 전공 밖의 세미나를 적어도 하나 듣고, 같은 나라 사람들 사이에만 머물지 말고 처음부터 현지 사람들과 사귀라고 권하고 싶어요.'
    ],
    notes: [
      { de: 'Als zeitaufwendig erwies sich vor allem die Wohnungssuche; es empfiehlt sich daher, …', ko: '평가(als … erwies sich)와 조언(es empfiehlt sich)을 한 문장에 이었어요. 보고서의 기본 틀이에요.' },
      { de: 'Das Studium unterschied sich deutlich von dem an meiner Heimatuniversität.', ko: 'dem은 das Studium을 되풀이하지 않으려고 쓴 지시대명사예요. 문단의 주제를 첫 문장에서 밝혔어요.' },
      { de: '… Seminare, in denen Referate gehalten und Texte kontrovers diskutiert wurden.', ko: '관계문 안의 수동태 과거예요. 과거분사 두 개가 wurden 하나를 함께 써요.' },
      { de: 'Anfangs fiel es mir schwer, … Dank der Unterstützung … gewann ich jedoch rasch an Sicherheit.', ko: '어려움을 쓰고 곧바로 어떻게 풀렸는지를 붙였어요. dank + 2격.' },
      { de: '…, was sich als weitaus wirkungsvoller erwies als jeder Sprachkurs.', ko: 'was는 앞 문장 전체를 받는 관계대명사예요. 앞의 als는 sich erweisen als, 뒤의 als는 비교예요.' },
      { de: 'Künftigen Austauschstudierenden würde ich raten, … zu belegen und … zu suchen, statt … zu bleiben.', ko: 'raten + 3격 + zu 원형이에요. 조언 두 가지와 피할 일 한 가지를 한 문장에 담았어요.' }
    ]
  }
},
{
  id: 'c1-11', level: 'C1', no: 11,
  title: 'Kommentar: Fast Fashion', titleKo: '신문 칼럼(Kommentar) 쓰기: 패스트 패션',
  type: 'Kommentar', typeKo: '칼럼',
  exam: '신문·온라인 매체의 의견 칼럼(Kommentar) · C1 수업과 Goethe-Zertifikat C1 쓰기 Teil 1의 의견 글을 넓힌 유형',
  time: 45, words: [230, 290],
  intro: '대학 신문의 의견란에 패스트 패션에 대한 칼럼을 써요. 논증문(Erörterung)이 찬반을 고르게 다룬다면, 칼럼은 처음부터 분명한 입장을 세우고 인상적인 도입, 날카로운 근거, 기억에 남는 마지막 문장으로 독자를 설득해요. 수사 의문문과 대비 표현으로 글에 힘을 싣는 법을 익혀요.',
  goals: ['장면이나 숫자로 시작하는 인상적인 도입을 써요', '수사 의문문, 대비(nicht … sondern), 강조 구문으로 주장에 힘을 실어요', '반론을 짧게 꺾고 독자에게 행동을 촉구하며 끝내요'],
  aufbau: [
    { de: 'Schlagzeile', ko: '제목', ex: 'Billig gekauft, teuer bezahlt' },
    { de: 'Einstieg', ko: '도입: 장면이나 숫자', ex: 'Fünf Euro für ein T-Shirt – an der Kasse wirkt das wie ein Schnäppchen.' },
    { de: 'These', ko: '주장', ex: 'Doch dieser Preis ist eine Täuschung: Bezahlt wird er woanders.' },
    { de: 'Argumente', ko: '근거', ex: 'Bezahlt wird er von Näherinnen in Bangladesch … Bezahlt wird er von der Umwelt …' },
    { de: 'Einwand und Entkräftung', ko: '반론과 반박', ex: 'Nun lässt sich einwenden, nicht jeder könne sich Bio-Mode leisten. Das ist richtig – und trotzdem …' },
    { de: 'Pointe / Appell', ko: '마무리 일침', ex: 'Das nachhaltigste Kleidungsstück ist das, das schon im Schrank hängt.' }
  ],
  tipps: [
    '칼럼은 처음부터 입장을 밝혀요. 「한편으로는 … 다른 한편으로는 …」을 길게 늘어놓지 않아요.',
    '같은 말을 문장 첫머리에 되풀이하는 수법(Bezahlt wird er … Bezahlt wird er …)은 칼럼에서 효과적이에요. 단, 한 번만 쓰세요.',
    '반론은 간접화법(접속법 I)으로 짧게 소개하고 바로 반박해요. … einwenden, nicht jeder könne …',
    '마지막 문장은 짧고 기억에 남게 써요. 질문이나 뒤집기(Pointe)가 좋아요.'
  ],
  fehler: [
    { f: 'Man kann einwenden, dass nicht jeder kann sich Bio-Mode leisten.', r: 'Man kann einwenden, dass sich nicht jeder Bio-Mode leisten kann.', e: 'dass 문장에서 동사 kann은 맨 끝에 오고, 재귀대명사 sich는 앞쪽으로 와요.' },
    { f: 'Das ist nicht ein Problem der Armen, sondern der Gewohnheit.', r: 'Das ist kein Problem der Armut, sondern eines der Gewohnheit.', e: '부정관사가 붙은 명사는 kein으로 부정해요. sondern 뒤에서는 eines로 명사를 받아요.' },
    { f: 'Je billiger die Kleidung ist, desto öfter man kauft sie.', r: 'Je billiger die Kleidung ist, desto öfter kauft man sie.', e: 'desto + 비교급 다음에 동사가 바로 와요.' },
    { f: 'Wir alle sind verantwortlich dafür, was passiert in den Fabriken.', r: 'Wir alle sind mitverantwortlich für das, was in den Fabriken passiert.', e: 'was 문장에서는 동사가 끝에 와요. 「함께 책임이 있다」는 mitverantwortlich가 더 정확해요.' }
  ],
  redemittel: [
    { g: '도입', items: [['Fünf Euro für ein T-Shirt – an der Kasse wirkt das wie ein Schnäppchen.', '티셔츠 한 장에 5유로, 계산대에서는 횡재처럼 보여요.'], ['Man stelle sich vor: …', '이런 장면을 떠올려 보세요. …'], ['Jedes Jahr landen … in Altkleidercontainern.', '해마다 …이 헌 옷 수거함에 버려져요.']] },
    { g: '주장 세우기', items: [['Doch dieser Preis ist eine Täuschung.', '그러나 이 가격은 착각이에요.'], ['Es ist höchste Zeit, …', '이제 정말 …할 때예요.'], ['Das Problem ist nicht …, sondern …', '문제는 …이 아니라 …이에요.']] },
    { g: '힘 싣기', items: [['Wer zahlt eigentlich den Preis?', '그렇다면 대가는 대체 누가 치를까요?'], ['Was als Freiheit verkauft wird, ist in Wahrheit …', '자유라고 팔리는 것은 사실 …이에요.'], ['Gerade das ist der Punkt.', '바로 그것이 핵심이에요.']] },
    { g: '반론과 반박', items: [['Nun lässt sich einwenden, …', '물론 …라고 반박할 수 있어요.'], ['Das ist richtig – und trotzdem greift das Argument zu kurz.', '맞는 말이에요. 그래도 이 논거는 핵심을 비껴가요.'], ['Wer so argumentiert, übersieht, dass …', '그렇게 주장하는 사람은 …라는 점을 놓쳐요.']] },
    { g: '마무리', items: [['Am Ende entscheidet nicht …, sondern …', '결국 결정하는 것은 …이 아니라 …이에요.'], ['Das nachhaltigste Kleidungsstück ist das, das schon im Schrank hängt.', '가장 지속 가능한 옷은 이미 옷장에 걸려 있는 옷이에요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Man kann einwenden, dass nicht jeder kann sich Bio-Mode leisten.', a: ['Man kann einwenden, dass sich nicht jeder Bio-Mode leisten kann.', 'Man kann einwenden, dass nicht jeder sich Bio-Mode leisten kann.'], e: 'dass 문장에서 화법조동사 kann은 맨 끝이에요.' },
    { t: 'mc', q: '간접화법으로 반론을 소개한 문장은?', o: ['Kritiker sagen, nicht jeder könne sich teure Kleidung leisten.', 'Kritiker sagen, nicht jeder kann teure Kleidung.', 'Kritiker sagen: Nicht jeder konnte es sich leisten gehabt.'], a: 0, e: '접속법 I könne로 남의 주장임을 표시해요.' },
    { t: 'fix', q: 'Je billiger die Kleidung ist, desto öfter man kauft sie.', a: ['Je billiger die Kleidung ist, desto öfter kauft man sie.'], e: 'desto + 비교급 다음에 동사 kauft가 와요.' },
    { t: 'fill', q: 'Das ist richtig – und trotzdem ___ das Argument zu kurz.', a: ['greift'], e: 'zu kurz greifen = 핵심을 비껴가다, 불충분하다예요.' },
    { t: 'mc', q: '칼럼의 마지막 문장으로 가장 알맞은 것은?', o: ['Es gibt viele Meinungen zu diesem Thema.', 'Das nachhaltigste Kleidungsstück ist das, das schon im Schrank hängt.', 'Vielen Dank fürs Lesen.'], a: 1, e: '짧고 기억에 남는 뒤집기(Pointe)로 끝냈어요.' },
    { t: 'fill', q: 'Was als Freiheit ___ wird, ist in Wahrheit eine Abhängigkeit. (verkaufen)', a: ['verkauft'], e: 'was 문장 안의 수동태 wird + verkauft예요. 과거분사가 wird 앞에 와요.' }
  ],
  aufgabe: {
    lead: 'Die Studierendenzeitung Ihrer Hochschule bittet um Kommentare zum Thema „Fast Fashion – Freiheit für alle oder Wegwerfkultur?“. Schreiben Sie einen Kommentar.',
    punkte: ['Beginnen Sie mit einem Einstieg, der Interesse weckt.', 'Formulieren Sie eine klare These und begründen Sie sie.', 'Gehen Sie auf einen möglichen Einwand ein und entkräften Sie ihn.', 'Schließen Sie mit einer Pointe oder einem Appell.'],
    close: 'Schreiben Sie etwa 230–290 Wörter. Geben Sie Ihrem Kommentar eine Überschrift.',
    ko: {
      lead: '대학 신문이 「패스트 패션 – 모두를 위한 자유인가, 쓰고 버리는 문화인가?」를 주제로 칼럼을 모집해요. 칼럼을 쓰세요.',
      punkte: ['관심을 끄는 도입으로 시작하세요.', '분명한 주장을 세우고 근거를 대세요.', '나올 만한 반론을 하나 다루고 반박하세요.', '일침이나 촉구로 끝내세요.'],
      close: '230–290단어 정도로 쓰세요. 칼럼에 제목을 다세요.'
    }
  },
  check: ['짧고 인상적인 제목을 달았어요.', '장면이나 숫자로 도입을 시작했어요.', '첫 문단에서 분명한 입장을 밝혔어요.', '근거를 구체적인 사실로 뒷받침했어요.', '반론을 접속법 I로 소개하고 반박했어요.', '수사 의문문이나 대비 표현을 한 번 이상 썼어요.', '짧고 기억에 남는 문장으로 끝냈어요.', '230단어 이상 썼어요.'],
  muster: {
    de: [
      'Billig gekauft, teuer bezahlt',
      'Fünf Euro für ein T-Shirt – an der Kasse wirkt das wie ein Schnäppchen. Ein paar Wochen später ist das Shirt aus der Mode, nach drei Wäschen aus der Form, und es landet im Altkleidercontainer. Was bleibt, ist das gute Gefühl, wenig ausgegeben zu haben – und die Gewissheit, dass es im nächsten Monat wieder neue Kollektionen gibt. Doch dieser Preis ist eine Täuschung: Bezahlt wird er nur woanders.',
      'Bezahlt wird er von Näherinnen in Bangladesch, die für einen Hungerlohn in Fabriken arbeiten, deren Sicherheitsstandards diesen Namen nicht verdienen. Bezahlt wird er von der Umwelt: Für ein einziges Baumwoll-T-Shirt werden mehrere Tausend Liter Wasser verbraucht, und die Modeindustrie verursacht Schätzungen zufolge mehr Treibhausgase als internationale Flüge und Schifffahrt zusammen. Und bezahlt wird er schließlich von uns selbst, denn wer ständig Neues kauft, lernt, Dinge nicht mehr wertzuschätzen.',
      'Nun lässt sich einwenden, nicht jeder könne sich fair produzierte Mode leisten. Das ist richtig – und trotzdem greift das Argument zu kurz. Das Problem ist nicht, dass Menschen mit wenig Geld günstig einkaufen, sondern dass viele von uns mehr kaufen, als sie je tragen werden. Wer zehn billige Teile weniger kauft, kann sich ein gutes leisten. Secondhand-Läden, Tauschbörsen und Reparaturcafés zeigen, dass es auch günstig anders geht. Und von der Politik darf man erwarten, dass sie Konzerne endlich für die Bedingungen in ihren Lieferketten haftbar macht.',
      'Am Ende entscheidet nicht das Preisschild, sondern unsere Gewohnheit. Das nachhaltigste Kleidungsstück ist das, das schon im Schrank hängt.'
    ],
    ko: [
      '싸게 사고 비싸게 치르다',
      '티셔츠 한 장에 5유로, 계산대에서는 횡재처럼 보여요. 몇 주 뒤면 그 티셔츠는 유행이 지나고, 세 번 빨면 모양이 망가지고, 결국 헌 옷 수거함으로 가요. 남는 것은 돈을 적게 썼다는 기분, 그리고 다음 달이면 또 새 컬렉션이 나온다는 확신뿐이에요. 그러나 이 가격은 착각이에요. 대가는 다른 곳에서 치러질 뿐이에요.',
      '그 대가는 이름뿐인 안전 기준을 가진 공장에서 굶주림을 겨우 면할 임금을 받고 일하는 방글라데시의 재봉사들이 치러요. 그 대가는 환경이 치러요. 면 티셔츠 한 장에 물이 몇천 리터나 쓰이고, 패션 산업은 추정에 따르면 국제선 항공과 해운을 합친 것보다 더 많은 온실가스를 내뿜어요. 그리고 마지막으로 그 대가는 우리 자신이 치러요. 늘 새것을 사는 사람은 물건을 소중히 여기지 않게 되니까요.',
      '물론 누구나 공정하게 만든 옷을 살 형편이 되는 것은 아니라고 반박할 수 있어요. 맞는 말이에요. 그래도 이 논거는 핵심을 비껴가요. 문제는 돈이 적은 사람이 싸게 사는 것이 아니라, 우리 가운데 많은 사람이 평생 입을 것보다 더 많이 산다는 거예요. 싼 옷을 열 벌 덜 사는 사람은 좋은 옷 한 벌을 살 수 있어요. 중고 가게, 옷 교환 장터, 수선 카페는 싸게도 다르게 살 수 있다는 것을 보여 줘요. 그리고 정치에는 기업이 공급망의 노동 조건에 마침내 책임을 지게 하라고 요구할 수 있어요.',
      '결국 결정하는 것은 가격표가 아니라 우리의 습관이에요. 가장 지속 가능한 옷은 이미 옷장에 걸려 있는 옷이에요.'
    ],
    notes: [
      { de: 'nach drei Wäschen aus der Form, und es landet …', ko: '앞 문장의 ist를 생략하고 짧은 구를 이어 붙여 속도감을 냈어요.' },
      { de: 'Bezahlt wird er von … Bezahlt wird er von … Und bezahlt wird er schließlich von uns selbst', ko: '과거분사를 맨 앞에 둔 수동태를 세 번 되풀이해 근거를 강조했어요. 마지막에 「우리 자신」을 둬서 독자를 끌어들였어요.' },
      { de: 'deren Sicherheitsstandards diesen Namen nicht verdienen', ko: '2격 관계대명사 deren이에요. 「이름값을 못 한다」는 비꼬는 표현으로 비판을 날카롭게 했어요.' },
      { de: 'Nun lässt sich einwenden, nicht jeder könne …', ko: '반론을 접속법 I로 소개해서 내 주장이 아님을 분명히 했어요.' },
      { de: 'Das Problem ist nicht, dass …, sondern dass …', ko: 'nicht … sondern으로 논점을 「가난」에서 「과소비」로 옮겼어요.' },
      { de: 'Das nachhaltigste Kleidungsstück ist das, das schon im Schrank hängt.', ko: '짧은 뒤집기로 끝냈어요. 앞의 das는 지시대명사, 뒤의 das는 관계대명사예요.' }
    ]
  }
},
{
  id: 'c1-12', level: 'C1', no: 12,
  title: 'Eine Expertin als Gastrednerin einladen', titleKo: '전문가에게 강연 요청 메일 쓰기',
  type: 'Formelle Anfrage', typeKo: '격식 요청 메일',
  exam: 'Goethe-Zertifikat C1 쓰기 Teil 2(격식 메시지)와 같은 유형',
  time: 25, words: [120, 160],
  intro: '대학 학생회 행사에 외부 전문가를 강연자로 모시는 요청 메일을 써요. 처음 연락하는 상대에게 우리를 소개하고, 왜 하필 그 사람인지 설명하고, 행사 조건을 정확히 알리고, 부담 없이 거절할 수 있는 여지도 남기는 C1 수준의 정중한 요청을 익혀요.',
  goals: ['처음 연락하는 이유와 상대를 고른 이유를 설득력 있게 써요', '일시·형식·사례비 같은 조건을 명사 중심 문체로 정확하게 전해요', 'Wir würden uns außerordentlich freuen, wenn …처럼 격 높은 정중 표현을 써요'],
  aufbau: [
    { de: 'Betreff und Anrede', ko: '제목과 부르는 말', ex: 'Betreff: Anfrage Gastvortrag „Klimaanpassung in Städten“ am 14. November / Sehr geehrte Frau Prof. Dr. Albers,' },
    { de: 'Vorstellung', ko: '우리 소개', ex: 'ich wende mich im Namen der Fachschaft Geographie der Universität Mainz an Sie.' },
    { de: 'Anliegen und Begründung', ko: '요청과 그 사람을 고른 이유', ex: 'Ihr Beitrag zur Hitzevorsorge in Großstädten hat in unserem Seminar große Resonanz gefunden.' },
    { de: 'Rahmenbedingungen', ko: '행사 조건', ex: 'Vorgesehen ist ein Vortrag von etwa 45 Minuten mit anschließender Diskussion.' },
    { de: 'Bitte und Ausblick', ko: '요청과 마무리', ex: 'Wir würden uns außerordentlich freuen, wenn Sie … Selbstverständlich haben wir Verständnis, falls …' }
  ],
  tipps: [
    '처음 연락하는 상대에게는 첫 문단에서 누구이며 왜 연락하는지를 바로 밝혀요.',
    '왜 하필 그 사람인지 구체적으로 쓰면(글, 강연, 연구) 상대가 요청을 진지하게 받아들여요.',
    '날짜, 시간, 장소, 길이, 형식, 청중, 사례비를 빠짐없이 써요. 상대가 한 번에 판단할 수 있어야 해요.',
    '거절할 여지를 남기는 문장(Selbstverständlich haben wir Verständnis, falls …)은 C1 격식 글의 품격을 보여 줘요.'
  ],
  fehler: [
    { f: 'Sehr geehrte Frau Albers,', r: 'Sehr geehrte Frau Professorin Albers, / Sehr geehrte Frau Prof. Dr. Albers,', e: '교수에게는 직함을 함께 써요. 박사 학위도 부르는 말에 넣어요.' },
    { f: 'Wir würden uns freuen, wenn Sie bei uns einen Vortrag halten würden könnten.', r: 'Wir würden uns sehr freuen, wenn Sie bei uns einen Vortrag halten könnten.', e: 'würden과 könnten을 겹쳐 쓰지 않아요. 화법조동사는 접속법 II 형태(könnten)만 써요.' },
    { f: 'Ihr Artikel hat bei uns auf großes Interesse gestoßen.', r: 'Ihr Artikel ist bei uns auf großes Interesse gestoßen.', e: 'auf etwas stoßen은 이동을 뜻해 현재완료에 sein을 써요.' },
    { f: 'Für Ihre Reisekosten wir übernehmen selbstverständlich.', r: 'Ihre Reisekosten übernehmen wir selbstverständlich.', e: 'übernehmen은 4격을 바로 받아요. 첫 자리 다음에 동사가 와요.' }
  ],
  redemittel: [
    { g: '소개와 요청', items: [['Ich wende mich im Namen der Fachschaft … an Sie.', '… 학생회를 대표하여 연락드립니다.'], ['Wir möchten Sie herzlich einladen, einen Gastvortrag zu halten.', '초청 강연을 해 주시기를 정중히 요청드립니다.']] },
    { g: '그 사람을 고른 이유', items: [['Ihr Beitrag zu … hat in unserem Seminar große Resonanz gefunden.', '… 에 관한 교수님의 글은 저희 세미나에서 큰 반향을 얻었습니다.'], ['Gerade Ihre Forschung zu … ist für unsere Veranstaltung von besonderem Interesse.', '특히 …에 관한 교수님의 연구가 저희 행사에 각별한 관심사입니다.']] },
    { g: '행사 조건', items: [['Vorgesehen ist ein Vortrag von etwa 45 Minuten mit anschließender Diskussion.', '약 45분 강연과 이어지는 토론을 계획하고 있습니다.'], ['Die Veranstaltung findet am … um … im Hörsaal … statt.', '행사는 …일 …시 … 강의실에서 열립니다.'], ['Wir rechnen mit etwa 150 Teilnehmenden.', '참석자는 150명가량으로 예상합니다.'], ['Ihre Reisekosten übernehmen wir selbstverständlich; zudem können wir ein Honorar von … anbieten.', '여비는 물론 저희가 부담하며, 사례비로 …을 드릴 수 있습니다.']] },
    { g: '정중한 마무리', items: [['Wir würden uns außerordentlich freuen, wenn Sie unsere Einladung annehmen könnten.', '초청을 받아 주신다면 더없이 기쁘겠습니다.'], ['Selbstverständlich haben wir Verständnis, falls Ihr Terminkalender dies nicht zulässt.', '일정상 어려우시더라도 물론 충분히 이해합니다.'], ['Für Rückfragen stehe ich Ihnen jederzeit gern zur Verfügung.', '궁금하신 점이 있으시면 언제든 말씀해 주십시오.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Wir würden uns freuen, wenn Sie einen Vortrag halten würden könnten.', a: ['Wir würden uns freuen, wenn Sie einen Vortrag halten könnten.', 'Wir würden uns freuen, wenn Sie einen Vortrag halten würden.'], e: 'würden과 könnten 가운데 하나만 써요.' },
    { t: 'mc', q: 'Ihr Artikel ___ bei uns auf großes Interesse gestoßen.', o: ['hat', 'ist', 'wird'], a: 1, e: 'auf etwas stoßen은 sein과 현재완료를 만들어요.' },
    { t: 'fill', q: 'Ihr Beitrag hat in unserem Seminar große ___ gefunden. (반향)', a: ['Resonanz'], e: 'Resonanz finden = 반향을 얻다예요. 격식 글에서 자주 써요.' },
    { t: 'fill', q: '___ ist ein Vortrag von etwa 45 Minuten. (계획되어 있다)', a: ['Vorgesehen'], e: 'vorgesehen sein = 계획되어 있다. 과거분사를 앞에 두어 명사 중심 문체로 썼어요.' },
    { t: 'mc', q: '거절할 여지를 남기는 문장은?', o: ['Bitte sagen Sie unbedingt zu.', 'Selbstverständlich haben wir Verständnis, falls Ihr Terminkalender dies nicht zulässt.', 'Wir erwarten Ihre Zusage bis Freitag.'], a: 1, e: '상대의 사정을 미리 헤아리는 정중한 표현이에요.' },
    { t: 'fill', q: 'Für Rückfragen stehe ich Ihnen jederzeit gern zur ___.', a: ['Verfügung'], e: 'zur Verfügung stehen = 응할 준비가 되어 있다예요.' }
  ],
  aufgabe: {
    lead: 'Sie sind Mitglied der Fachschaft Geographie Ihrer Universität. Für die Vortragsreihe „Stadt im Klimawandel“ möchten Sie Frau Prof. Dr. Albers, eine bekannte Klimaforscherin, als Gastrednerin gewinnen. Schreiben Sie ihr eine E-Mail.',
    punkte: ['Stellen Sie sich und die Veranstaltung vor.', 'Begründen Sie, warum Sie gerade Frau Prof. Albers einladen.', 'Informieren Sie über die Rahmenbedingungen.', 'Bitten Sie um eine Rückmeldung.'],
    close: 'Schreiben Sie etwa 120–160 Wörter.',
    ko: {
      lead: '대학 지리학과 학생회 회원이에요. 「기후 변화 속의 도시」 강연 시리즈에 유명한 기후 연구자 알버스 교수를 강연자로 모시고 싶어요. 알버스 교수에게 메일을 쓰세요.',
      punkte: ['나와 행사를 소개하세요.', '왜 하필 알버스 교수를 초청하는지 설명하세요.', '행사 조건을 알리세요.', '답을 부탁하세요.'],
      close: '120–160단어 정도로 쓰세요.'
    }
  },
  check: ['제목에 요청 내용과 날짜를 썼어요.', '직함을 넣어 부르는 말을 썼어요.', '누구를 대표하는지, 무슨 행사인지 밝혔어요.', '그 사람을 고른 이유를 구체적으로 썼어요.', '일시, 장소, 길이, 청중, 비용을 빠짐없이 썼어요.', '거절할 여지를 남기는 문장을 넣었어요.', 'würden과 könnten을 겹쳐 쓰지 않았어요.'],
  muster: {
    de: [
      'Betreff: Anfrage Gastvortrag „Klimaanpassung in Städten“ am 14. November',
      'Sehr geehrte Frau Prof. Dr. Albers,',
      'ich wende mich im Namen der Fachschaft Geographie der Universität Mainz an Sie. Im Wintersemester veranstalten wir die Vortragsreihe „Stadt im Klimawandel“, zu der wir Sie herzlich als Gastrednerin einladen möchten. Ihr Beitrag zur Hitzevorsorge in Großstädten hat in unserem Seminar große Resonanz gefunden, und gerade Ihre Verbindung von Forschung und Praxis wäre für unsere Studierenden besonders wertvoll.',
      'Vorgesehen ist ein Vortrag von etwa 45 Minuten mit anschließender Diskussion am 14. November um 18 Uhr im Hörsaal P1. Wir rechnen mit rund 150 Teilnehmenden. Ihre Reisekosten übernehmen wir selbstverständlich.',
      'Wir würden uns außerordentlich freuen, wenn Sie unsere Einladung annehmen könnten. Selbstverständlich haben wir Verständnis, falls Ihr Terminkalender dies nicht zulässt.',
      'Mit freundlichen Grüßen\nHyunwoo Jang\nFachschaft Geographie'
    ],
    ko: [
      '제목: 11월 14일 초청 강연 「도시의 기후 적응」 요청',
      '알버스 교수님께,',
      '마인츠 대학교 지리학과 학생회를 대표하여 연락드립니다. 저희는 겨울 학기에 「기후 변화 속의 도시」 강연 시리즈를 열며, 교수님을 강연자로 정중히 모시고자 합니다. 대도시 폭염 대비에 관한 교수님의 글은 저희 세미나에서 큰 반향을 얻었고, 특히 연구와 실무를 잇는 교수님의 관점은 저희 학생들에게 각별히 값질 것입니다.',
      '11월 14일 오후 6시 P1 강의실에서 약 45분 강연과 이어지는 토론을 계획하고 있습니다. 참석자는 150명가량으로 예상합니다. 여비는 물론 저희가 부담합니다.',
      '초청을 받아 주신다면 더없이 기쁘겠습니다. 일정상 어려우시더라도 물론 충분히 이해합니다.',
      '안녕히 계십시오.\n장현우\n지리학과 학생회'
    ],
    notes: [
      { de: 'Sehr geehrte Frau Prof. Dr. Albers,', ko: '교수에게는 Prof.와 Dr.를 함께 써요. 글에서는 줄여 써도 돼요.' },
      { de: '…, zu der wir Sie herzlich als Gastrednerin einladen möchten.', ko: '관계문 zu der로 행사 소개와 초청을 한 문장에 담았어요.' },
      { de: 'gerade Ihre Verbindung von Forschung und Praxis wäre …', ko: 'gerade(바로, 특히)로 왜 이 사람이어야 하는지 강조했어요.' },
      { de: 'Vorgesehen ist ein Vortrag von etwa 45 Minuten …', ko: '과거분사를 맨 앞에 두어 조건을 객관적이고 간결하게 전했어요.' },
      { de: 'Selbstverständlich haben wir Verständnis, falls …', ko: '거절해도 괜찮다는 여지를 남겨 상대에게 부담을 덜어 줬어요.' }
    ]
  }
},
{
  id: 'c1-13', level: 'C1', no: 13,
  title: 'Ein Exposé für eine Hausarbeit', titleKo: '학기 과제 연구 계획서(Exposé) 쓰기',
  type: 'Exposé', typeKo: '연구 계획서',
  exam: '독일 대학에서 학기 과제·졸업 논문을 쓰기 전에 지도 교수에게 내는 연구 계획서(Exposé)',
  time: 40, words: [200, 260],
  intro: '학기 과제(Hausarbeit)를 쓰기 전에 지도 교수에게 내는 연구 계획서를 써요. 주제와 문제 제기, 연구 질문, 방법, 예상 구성을 짧고 정확하게 제시하는 학술 문체를 익혀요. ich를 줄이고 명사구와 수동, 비인칭 표현으로 객관적으로 쓰는 연습을 해요.',
  goals: ['넓은 주제를 좁혀 하나의 연구 질문으로 만들어요', 'Im Mittelpunkt steht …, Ziel der Arbeit ist es, … zu …처럼 학술 문체로 써요', '방법과 구성을 동사 대신 명사구로 압축해 써요'],
  aufbau: [
    { de: 'Arbeitstitel', ko: '가제', ex: 'Mehrsprachigkeit im Kindergarten: Wie gehen Erzieherinnen mit Herkunftssprachen um?' },
    { de: 'Thema und Problemstellung', ko: '주제와 문제 제기', ex: 'Mehr als ein Fünftel der Kinder in deutschen Kitas spricht zu Hause vorwiegend eine andere Sprache als Deutsch. …' },
    { de: 'Forschungsfrage', ko: '연구 질문', ex: 'Die Arbeit geht der Frage nach, …' },
    { de: 'Methode', ko: '방법', ex: 'Grundlage der Untersuchung bilden leitfadengestützte Interviews mit …' },
    { de: 'Gliederung', ko: '예상 구성', ex: 'Nach einer Einführung in … folgt …' },
    { de: 'Zeitplan / Literatur', ko: '일정과 참고 문헌', ex: 'Die Interviews sollen bis Ende Januar durchgeführt werden.' }
  ],
  tipps: [
    '연구 질문은 하나의 물음표 문장으로 써요. 너무 넓은 질문(「다언어 교육은 좋을까?」)은 학기 과제로 답할 수 없어요.',
    'Exposé에서는 ich를 거의 쓰지 않아요. 「die vorliegende Arbeit」, 「es soll untersucht werden」처럼 써요.',
    '앞으로 할 일은 sollen + 수동 또는 미래형으로 써요. Es sollen fünf Erzieherinnen befragt werden.',
    '문제 제기에는 숫자나 연구 결과를 하나 넣어 주제가 왜 중요한지 보여 줘요.'
  ],
  fehler: [
    { f: 'In meiner Arbeit ich will untersuchen, wie …', r: 'Die vorliegende Arbeit untersucht, wie … / In der Arbeit soll untersucht werden, wie …', e: '학술 글에서는 ich will 대신 객관적인 표현을 써요. 어순도 첫 자리 다음에 동사예요.' },
    { f: 'Die Arbeit geht nach der Frage, …', r: 'Die Arbeit geht der Frage nach, …', e: 'einer Frage nachgehen(분리동사, 3격)이에요. nach를 전치사로 쓰지 않아요.' },
    { f: 'Es sollen fünf Erzieherinnen befragen werden.', r: 'Es sollen fünf Erzieherinnen befragt werden.', e: '수동태는 과거분사 + werden이에요.' },
    { f: 'Im Mittelpunkt steht, wie Erzieherinnen damit umgehen und was sind ihre Erfahrungen.', r: 'Im Mittelpunkt steht die Frage, wie Erzieherinnen damit umgehen und welche Erfahrungen sie machen.', e: '간접의문문에서는 동사가 끝에 와요. die Frage를 넣으면 문장이 더 분명해요.' }
  ],
  redemittel: [
    { g: '주제와 문제 제기', items: [['Mehr als ein Fünftel der Kinder … spricht zu Hause vorwiegend eine andere Sprache.', '… 아이들의 5분의 1 이상이 집에서 주로 다른 언어를 써요.'], ['Während …, ist bislang wenig darüber bekannt, wie …', '…한 반면, …에 대해서는 아직 알려진 것이 적어요.'], ['Hier setzt die vorliegende Arbeit an.', '이 과제는 바로 이 지점에서 출발해요.']] },
    { g: '연구 질문과 목표', items: [['Die Arbeit geht der Frage nach, …', '이 과제는 …라는 물음을 탐구해요.'], ['Im Mittelpunkt steht die Frage, …', '중심에는 …라는 물음이 있어요.'], ['Ziel der Arbeit ist es, … zu …', '이 과제의 목표는 …하는 것이에요.']] },
    { g: '방법', items: [['Grundlage der Untersuchung bilden Interviews mit …', '조사의 바탕은 …와의 인터뷰예요.'], ['Es sollen fünf Erzieherinnen befragt werden.', '보육 교사 다섯 명을 인터뷰할 예정이에요.'], ['Die Auswertung erfolgt mithilfe der qualitativen Inhaltsanalyse.', '분석은 질적 내용 분석으로 해요.']] },
    { g: '구성', items: [['Nach einer Einführung in … folgt …', '…에 대한 도입에 이어 …이 와요.'], ['Den Abschluss bildet …', '마지막은 …이에요.'], ['Im Hauptteil werden … dargestellt.', '본론에서는 …을 제시해요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'Die Arbeit geht nach der Frage, wie Erzieherinnen mit Mehrsprachigkeit umgehen.', a: ['Die Arbeit geht der Frage nach, wie Erzieherinnen mit Mehrsprachigkeit umgehen.'], e: 'einer Frage nachgehen, 분리동사라 nach가 뒤로 가요.' },
    { t: 'fill', q: 'Es sollen fünf Erzieherinnen ___ werden. (befragen)', a: ['befragt'], e: '수동태는 과거분사 befragt + werden이에요.' },
    { t: 'mc', q: '학술 문체에 가장 알맞은 문장은?', o: ['Ich will mal schauen, wie das so läuft.', 'Ziel der Arbeit ist es, den Umgang mit Herkunftssprachen zu untersuchen.', 'Mich interessiert das Thema total.'], a: 1, e: 'Ziel der Arbeit ist es, … zu …는 Exposé의 기본 표현이에요.' },
    { t: 'fill', q: '___ der Untersuchung bilden leitfadengestützte Interviews. (바탕)', a: ['Grundlage'], e: 'Grundlage bilden = 바탕을 이루다. 주어는 복수 Interviews라 bilden이에요.' },
    { t: 'mc', q: '「본론에서는 결과를 제시해요」를 수동으로 쓴 것은?', o: ['Im Hauptteil werden die Ergebnisse dargestellt.', 'Im Hauptteil stelle ich die Ergebnisse dar.', 'Im Hauptteil die Ergebnisse darstellen.'], a: 0, e: '수동태로 ich를 피했어요. darstellen → dargestellt예요.' },
    { t: 'fix', q: 'Im Mittelpunkt steht, was sind ihre Erfahrungen.', a: ['Im Mittelpunkt steht die Frage, welche Erfahrungen sie machen.', 'Im Mittelpunkt steht die Frage, was ihre Erfahrungen sind.', 'Im Mittelpunkt steht, was ihre Erfahrungen sind.'], e: '간접의문문에서는 동사가 맨 끝이에요.' }
  ],
  aufgabe: {
    lead: 'Sie studieren Erziehungswissenschaft und möchten im Seminar „Sprache und Bildung“ eine Hausarbeit zum Thema Mehrsprachigkeit in Kindertagesstätten schreiben. Ihre Dozentin bittet vorab um ein kurzes Exposé.',
    punkte: ['Formulieren Sie einen Arbeitstitel.', 'Beschreiben Sie das Thema und die Problemstellung.', 'Formulieren Sie eine konkrete Forschungsfrage.', 'Stellen Sie die geplante Methode und die Gliederung vor.'],
    close: 'Schreiben Sie etwa 200–260 Wörter.',
    ko: {
      lead: '교육학을 전공하고 있고, 세미나 「언어와 교육」에서 어린이집의 다언어 환경을 주제로 학기 과제를 쓰려고 해요. 담당 교수가 먼저 짧은 연구 계획서를 내라고 했어요.',
      punkte: ['가제를 정하세요.', '주제와 문제 제기를 설명하세요.', '구체적인 연구 질문을 하나 쓰세요.', '계획한 방법과 구성을 소개하세요.'],
      close: '200–260단어 정도로 쓰세요.'
    }
  },
  check: ['질문 형식이나 콜론을 쓴 가제를 달았어요.', '숫자나 연구 결과로 주제의 중요성을 보였어요.', '연구 질문을 하나의 구체적인 질문으로 썼어요.', '방법(누구를, 어떻게)을 썼어요.', '구성을 순서대로 소개했어요.', 'ich 대신 수동, die vorliegende Arbeit 같은 객관적 표현을 썼어요.', '200단어 이상 썼어요.'],
  muster: {
    de: [
      'Arbeitstitel: Mehrsprachigkeit im Kita-Alltag – Wie gehen Erzieherinnen mit den Herkunftssprachen der Kinder um?',
      'Mehr als ein Fünftel der Kinder in deutschen Kindertagesstätten spricht zu Hause vorwiegend eine andere Sprache als Deutsch. Während die Sprachwissenschaft die Förderung der Herkunftssprache seit Langem als Vorteil für den Spracherwerb betrachtet, ist bislang wenig darüber bekannt, wie pädagogische Fachkräfte im Alltag tatsächlich damit umgehen. Gerade in der Ausbildung von Erzieherinnen spielt das Thema bislang nur eine untergeordnete Rolle. Hier setzt die vorliegende Arbeit an.',
      'Die Arbeit geht der Frage nach, welche Haltungen Erzieherinnen gegenüber den Herkunftssprachen der Kinder haben und wie sich diese in ihrem pädagogischen Handeln zeigen. Ziel ist es, mögliche Widersprüche zwischen wissenschaftlichen Empfehlungen und der Praxis sichtbar zu machen.',
      'Grundlage der Untersuchung bilden leitfadengestützte Interviews mit fünf Erzieherinnen aus zwei Mainzer Kitas. Die Auswertung erfolgt mithilfe der qualitativen Inhaltsanalyse nach Mayring.',
      'Nach einer Einführung in den Forschungsstand zur frühkindlichen Mehrsprachigkeit wird das methodische Vorgehen erläutert. Im Hauptteil werden die Ergebnisse der Interviews dargestellt und mit der Forschungsliteratur verglichen. Den Abschluss bildet ein Fazit mit Empfehlungen für die Aus- und Weiterbildung pädagogischer Fachkräfte.',
      'Zeitplan: Die Interviews sollen bis Ende Januar durchgeführt und transkribiert werden; die Abgabe der Arbeit ist für Ende März vorgesehen. Eine vorläufige Literaturliste ist beigefügt.'
    ],
    ko: [
      '가제: 어린이집 일상 속의 다언어 – 보육 교사는 아이들의 출신 언어를 어떻게 다루는가?',
      '독일 어린이집 아이들의 5분의 1 이상이 집에서 주로 독일어가 아닌 다른 언어를 써요. 언어학은 오래전부터 출신 언어를 키워 주는 것이 언어 습득에 이롭다고 보아 왔지만, 보육 교사들이 일상에서 실제로 이를 어떻게 다루는지에 대해서는 아직 알려진 것이 적어요. 특히 보육 교사 양성 과정에서 이 주제는 아직 부차적인 역할에 머물러 있어요. 이 과제는 바로 이 지점에서 출발해요.',
      '이 과제는 보육 교사들이 아이들의 출신 언어에 대해 어떤 태도를 지니며, 그 태도가 교육 활동에서 어떻게 드러나는지를 탐구해요. 목표는 학계의 권고와 현장 사이에 있을 수 있는 모순을 드러내는 것이에요.',
      '조사의 바탕은 마인츠의 어린이집 두 곳에서 일하는 보육 교사 다섯 명과의 반구조화 인터뷰예요. 분석은 마이링의 질적 내용 분석으로 해요.',
      '먼저 유아기 다언어에 관한 연구 현황을 소개한 뒤 연구 방법을 설명해요. 본론에서는 인터뷰 결과를 제시하고 연구 문헌과 비교해요. 마지막은 보육 교사 양성과 연수를 위한 제언을 담은 결론이에요.',
      '일정: 인터뷰는 1월 말까지 진행하고 녹취록을 만들 예정이에요. 과제 제출은 3월 말로 계획하고 있어요. 임시 참고 문헌 목록을 함께 붙였어요.'
    ],
    notes: [
      { de: 'Arbeitstitel: … – Wie gehen Erzieherinnen … um?', ko: '주제어와 질문을 줄표로 이어 범위가 좁고 분명한 가제를 만들었어요.' },
      { de: 'Während …, ist bislang wenig darüber bekannt, wie …', ko: 'während로 「이미 아는 것」과 「아직 모르는 것」을 대비해 연구의 빈틈을 보여 줬어요.' },
      { de: 'Hier setzt die vorliegende Arbeit an.', ko: '문제 제기에서 연구 질문으로 넘어가는 학술 글의 전형적인 연결 문장이에요.' },
      { de: 'Grundlage der Untersuchung bilden leitfadengestützte Interviews …', ko: '주어(Interviews)를 뒤로 보내고 Grundlage를 앞에 두어 명사 중심 문체를 만들었어요.' },
      { de: 'wird … erläutert / werden … dargestellt / Den Abschluss bildet …', ko: '구성을 수동과 비인칭 표현으로 소개해서 ich를 한 번도 쓰지 않았어요.' }
    ]
  }
},
{
  id: 'c1-14', level: 'C1', no: 14,
  title: 'Protokoll einer Seminarsitzung', titleKo: '세미나 회의록(Protokoll) 쓰기',
  type: 'Ergebnisprotokoll', typeKo: '결과 회의록',
  exam: '독일 대학 세미나에서 돌아가며 맡는 회의록(Protokoll) · 직장 회의록에도 쓰는 형식',
  time: 35, words: [180, 240],
  intro: '세미나에서 오간 토론을 결과 회의록(Ergebnisprotokoll)으로 정리해요. 말한 순서대로 받아 적는 것이 아니라 핵심 논점과 결론을 주제별로 묶고, 남의 말을 간접화법(접속법 I)으로 옮기고, 현재형으로 객관적으로 쓰는 연습을 해요.',
  goals: ['머리글(날짜, 참석자, 주제)과 안건별 구성을 갖춰요', '발언을 접속법 I로 옮겨요(Sie betonte, der Begriff sei …)', '결론과 다음 할 일을 명사구로 짧게 정리해요'],
  aufbau: [
    { de: 'Protokollkopf', ko: '머리글', ex: 'Seminar: Medien und Gesellschaft · Sitzung vom 21.11. · Leitung: Dr. Krüger · Protokoll: …' },
    { de: 'TOP 1: Referat', ko: '안건 1: 발표', ex: 'Frau Weber stellte in ihrem Referat die These vor, …' },
    { de: 'TOP 2: Diskussion', ko: '안건 2: 토론', ex: 'In der anschließenden Diskussion wurde vor allem die Frage erörtert, ob …' },
    { de: 'Ergebnisse', ko: '결과', ex: 'Als Ergebnis lässt sich festhalten, dass …' },
    { de: 'Aufgaben für die nächste Sitzung', ko: '다음 시간 과제', ex: 'Lektüre: … / Referat: …' }
  ],
  tipps: [
    '결과 회의록은 누가 언제 무엇을 말했는지보다 무엇이 논의되고 결정됐는지를 써요. 비슷한 발언은 하나로 묶어요.',
    '남의 발언을 옮길 때는 접속법 I을 써요. Er meinte, die Studie sei nicht repräsentativ.',
    '접속법 I이 직설법과 같아지면 접속법 II로 바꿔요. sie haben → sie hätten',
    '개인 의견이나 평가(「흥미로운 발표였다」)는 쓰지 않아요. 회의록은 객관적인 기록이에요.'
  ],
  fehler: [
    { f: 'Herr Lee sagte, dass die Studie ist nicht repräsentativ.', r: 'Herr Lee wandte ein, die Studie sei nicht repräsentativ.', e: '회의록에서는 접속법 I로 옮겨요. dass를 쓰면 동사가 끝에 와야 해요(dass die Studie nicht repräsentativ sei).' },
    { f: 'Mehrere Teilnehmende meinten, sie haben andere Erfahrungen.', r: 'Mehrere Teilnehmende meinten, sie hätten andere Erfahrungen gemacht.', e: '복수 접속법 I(haben)이 직설법과 같아서 접속법 II hätten으로 바꿔요.' },
    { f: 'Das Referat war sehr spannend und gut gemacht.', r: 'Frau Weber stellte in ihrem Referat die These vor, dass …', e: '회의록에는 내 평가를 쓰지 않고 내용만 기록해요.' },
    { f: 'Es wurde diskutiert, ob soziale Medien die Demokratie gefährden oder nicht gefährden.', r: 'Es wurde diskutiert, ob soziale Medien die Demokratie gefährden.', e: 'ob 자체에 「~인지 아닌지」의 뜻이 있어요. oder nicht를 덧붙이지 않아도 돼요.' }
  ],
  redemittel: [
    { g: '발표 정리', items: [['Frau Weber stellte in ihrem Referat die These vor, …', '베버 씨는 발표에서 …라는 논제를 제시했어요.'], ['Sie stützte sich dabei auf eine Studie von …', '이때 …의 연구에 근거했어요.'], ['Sie betonte, der Begriff sei …', '그 개념이 …라고 강조했어요.']] },
    { g: '토론 정리', items: [['In der anschließenden Diskussion wurde vor allem die Frage erörtert, ob …', '이어진 토론에서는 주로 …인지가 논의됐어요.'], ['Herr Lee wandte ein, …', '이 씨는 …라고 반론했어요.'], ['Mehrere Teilnehmende gaben zu bedenken, dass …', '여러 참석자가 …라는 점을 고려해야 한다고 말했어요.'], ['Dem wurde entgegengehalten, …', '이에 대해 …라는 반론이 나왔어요.']] },
    { g: '결과', items: [['Als Ergebnis lässt sich festhalten, dass …', '결과로 …라고 정리할 수 있어요.'], ['Einigkeit bestand darüber, dass …', '…라는 점에는 의견이 일치했어요.'], ['Offen blieb die Frage, …', '…라는 물음은 열린 채로 남았어요.']] },
    { g: '다음 시간', items: [['Für die nächste Sitzung ist … zu lesen.', '다음 시간까지 …을 읽어 와야 해요.'], ['Das nächste Referat hält …', '다음 발표는 …이 해요.']] }
  ],
  uebung: [
    { t: 'mc', q: 'Herr Lee wandte ein, die Studie ___ nicht repräsentativ.', o: ['ist', 'sei', 'wäre gewesen'], a: 1, e: 'sein의 접속법 I은 sei예요.' },
    { t: 'fix', q: 'Mehrere Teilnehmende meinten, sie haben andere Erfahrungen gemacht.', a: ['Mehrere Teilnehmende meinten, sie hätten andere Erfahrungen gemacht.'], e: '복수 haben은 직설법과 같아서 접속법 II hätten을 써요.' },
    { t: 'fill', q: 'In der Diskussion wurde vor allem die Frage ___, ob … (erörtern)', a: ['erörtert'], e: '수동태 과거 wurde + 과거분사 erörtert예요.' },
    { t: 'fill', q: '___ bestand darüber, dass weitere Studien nötig sind. (의견 일치)', a: ['Einigkeit'], e: 'Einigkeit besteht darüber, dass … = …에 의견이 일치하다예요.' },
    { t: 'mc', q: '회의록에 들어가면 안 되는 문장은?', o: ['Offen blieb die Frage, wie man das messen kann.', 'Das Referat war wirklich langweilig.', 'Frau Weber stützte sich auf eine Studie von 2024.'], a: 1, e: '개인 평가는 회의록에 쓰지 않아요.' },
    { t: 'fill', q: 'Dem wurde ___, die Studie sei schon zehn Jahre alt. (entgegenhalten)', a: ['entgegengehalten'], e: 'entgegenhalten → entgegengehalten. 반론을 소개하는 수동 표현이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben in der letzten Sitzung des Seminars „Medien und Gesellschaft“ das Protokoll übernommen. Thema war das Referat von Laura Weber zur Frage „Machen soziale Medien politisch aktiver?“. Ihre Notizen:',
    brief: '– Weber: Studie (2024, 2.000 Jugendliche): Wer politischen Accounts folgt, geht häufiger zu Demos\n– Lee: Studie nur online durchgeführt → nicht repräsentativ\n– mehrere: Likes ≠ echtes Engagement („Klick-Aktivismus“)\n– Weber: Online-Kontakt oft erster Schritt zum Engagement\n– Einigkeit: Wirkung hängt stark von der Plattform ab\n– offen: Wie misst man politisches Engagement?\n– nächste Sitzung (28.11.): Text Müller (2023) lesen, Referat: Jisoo Kim',
    punkte: ['Schreiben Sie einen Protokollkopf.', 'Fassen Sie das Referat zusammen.', 'Geben Sie die wichtigsten Positionen der Diskussion in indirekter Rede wieder.', 'Halten Sie Ergebnisse, offene Fragen und Aufgaben fest.'],
    close: 'Schreiben Sie ein Ergebnisprotokoll von etwa 180–240 Wörtern.',
    ko: {
      lead: '세미나 「미디어와 사회」 지난 시간에 회의록을 맡았어요. 주제는 「소셜 미디어는 사람들을 정치적으로 더 적극적으로 만드는가?」에 관한 라우라 베버의 발표였어요. 내 메모는 이래요.',
      brief: '– 베버: 연구(2024년, 청소년 2,000명): 정치 계정을 팔로하는 사람이 시위에 더 자주 나감\n– 이: 온라인으로만 한 연구 → 대표성 없음\n– 여러 명: 좋아요 ≠ 진짜 참여(「클릭 행동주의」)\n– 베버: 온라인 접촉이 참여의 첫걸음인 경우가 많음\n– 의견 일치: 효과는 플랫폼에 따라 크게 다름\n– 열린 질문: 정치 참여를 어떻게 측정하나?\n– 다음 시간(11월 28일): 뮐러(2023) 글 읽기, 발표: 김지수',
      punkte: ['회의록 머리글을 쓰세요.', '발표 내용을 요약하세요.', '토론의 주요 입장을 간접화법으로 옮기세요.', '결과, 열린 질문, 과제를 정리하세요.'],
      close: '180–240단어 정도의 결과 회의록을 쓰세요.'
    }
  },
  check: ['머리글에 세미나, 날짜, 진행자, 작성자를 썼어요.', '안건(TOP)별로 나눴어요.', '발표의 논제와 근거를 요약했어요.', '토론 발언을 접속법 I(또는 II)로 옮겼어요.', '의견이 일치한 점과 열린 질문을 썼어요.', '다음 시간 과제를 썼어요.', '내 평가를 쓰지 않았어요.'],
  muster: {
    de: [
      'Ergebnisprotokoll\nSeminar: Medien und Gesellschaft · Sitzung vom 21.11.2026\nLeitung: Dr. Krüger · Protokoll: Minjae Oh',
      'TOP 1: Referat „Machen soziale Medien politisch aktiver?“ (Laura Weber)\nFrau Weber stellte die These vor, soziale Medien könnten politisches Engagement fördern. Sie stützte sich dabei auf eine Studie aus dem Jahr 2024, in der 2.000 Jugendliche befragt wurden. Demnach nehmen Jugendliche, die politischen Accounts folgen, häufiger an Demonstrationen teil.',
      'TOP 2: Diskussion\nIn der anschließenden Diskussion wurde vor allem die Aussagekraft der Studie erörtert. Herr Lee wandte ein, die Befragung sei ausschließlich online durchgeführt worden und daher nicht repräsentativ. Mehrere Teilnehmende gaben zu bedenken, ein Like sei noch kein echtes Engagement; man spreche in diesem Zusammenhang auch von „Klick-Aktivismus“. Frau Weber hielt dem entgegen, der Kontakt im Netz sei häufig der erste Schritt zu einem Engagement außerhalb des Internets. Dr. Krüger ergänzte, entscheidend sei weniger die Zahl der Likes als die Frage, ob aus ihnen langfristiges Handeln entstehe.',
      'Ergebnisse\nEinigkeit bestand darüber, dass die Wirkung stark von der jeweiligen Plattform abhängt. Offen blieb die Frage, wie sich politisches Engagement überhaupt zuverlässig messen lässt.',
      'Für die nächste Sitzung (28.11.)\nLektüre: Müller (2023) · Referat: Jisoo Kim'
    ],
    ko: [
      '결과 회의록\n세미나: 미디어와 사회 · 2026년 11월 21일 수업\n진행: 크뤼거 박사 · 작성: 오민재',
      '안건 1: 발표 「소셜 미디어는 사람들을 정치적으로 더 적극적으로 만드는가?」(라우라 베버)\n베버 씨는 소셜 미디어가 정치 참여를 북돋울 수 있다는 논제를 제시했어요. 이때 청소년 2,000명을 조사한 2024년 연구에 근거했어요. 그 연구에 따르면 정치 계정을 팔로하는 청소년이 시위에 더 자주 참여해요.',
      '안건 2: 토론\n이어진 토론에서는 주로 이 연구의 설득력이 논의됐어요. 이 씨는 조사가 온라인으로만 이루어져 대표성이 없다고 반론했어요. 여러 참석자는 좋아요 하나가 아직 진짜 참여는 아니며, 이와 관련해 「클릭 행동주의」라는 말도 쓴다는 점을 고려해야 한다고 말했어요. 베버 씨는 이에 맞서 온라인 접촉이 인터넷 밖에서의 참여로 이어지는 첫걸음인 경우가 많다고 말했어요. 크뤼거 박사는 중요한 것은 좋아요의 수보다 그것이 오래가는 행동으로 이어지는지라고 덧붙였어요.',
      '결과\n효과가 플랫폼에 따라 크게 달라진다는 점에는 의견이 일치했어요. 정치 참여를 대체 어떻게 믿을 만하게 측정할 수 있는지는 열린 질문으로 남았어요.',
      '다음 시간(11월 28일)\n읽을 글: 뮐러(2023) · 발표: 김지수'
    ],
    notes: [
      { de: 'Frau Weber stellte die These vor, soziale Medien könnten …', ko: '발표자의 논제를 간접화법으로 옮겼어요. können의 복수 접속법 I(können)이 직설법과 같아서 접속법 II könnten을 썼어요.' },
      { de: 'Demnach nehmen Jugendliche … teil.', ko: '연구 결과는 사실로 소개하니까 직설법이에요. demnach = 그에 따르면이에요.' },
      { de: 'die Befragung sei ausschließlich online durchgeführt worden', ko: '접속법 I 과거 수동이에요(sei + 과거분사 + worden).' },
      { de: 'gaben zu bedenken, ein Like sei noch kein echtes Engagement', ko: '여러 사람의 비슷한 발언을 하나로 묶어 결과 회의록답게 정리했어요.' },
      { de: 'Einigkeit bestand darüber … / Offen blieb die Frage …', ko: '결과를 「합의된 것」과 「남은 물음」으로 나눠서 다음 시간에 이어 갈 수 있게 했어요.' }
    ]
  }
},
{
  id: 'c1-15', level: 'C1', no: 15,
  title: 'Erörterung: Wahlrecht ab 16?', titleKo: '논증문 쓰기: 16세 선거권',
  type: 'Erörterung', typeKo: '논증문',
  exam: 'C1 시험과 대학 과제에서 쓰는 논증문(Erörterung) 유형 · 반대 근거부터 쓰는 구성(Sanduhr-Prinzip) 연습',
  time: 50, words: [250, 320],
  intro: '연방 선거의 선거권 나이를 16세로 낮춰야 하는지에 대한 논증문을 써요. 이번에는 내 입장과 반대되는 근거를 먼저 쓰고, 가장 약한 근거에서 가장 강한 근거로 쌓아 올리는 구성(모래시계 원칙)을 연습해요. 양보 표현과 근거의 무게를 다는 표현을 넓혀요.',
  goals: ['반대 근거 → 찬성 근거 순으로 쌓아 내 입장으로 이어요', 'Zwar mag es zutreffen, dass …, doch …, So berechtigt … auch sein mag, …처럼 양보 표현을 써요', '근거를 사실, 비교, 예로 뒷받침해 무게를 실어요'],
  aufbau: [
    { de: 'Einleitung', ko: '도입: 현재 상황과 질문', ex: 'Bei Europawahlen dürfen in Deutschland inzwischen schon 16-Jährige wählen, bei Bundestagswahlen dagegen erst Volljährige.' },
    { de: 'Gegenargumente', ko: '내 입장과 반대되는 근거', ex: 'Gegen eine Absenkung wird häufig angeführt, …' },
    { de: 'Überleitung', ko: '전환', ex: 'So berechtigt diese Bedenken auch sein mögen, sie halten einer genaueren Prüfung nur bedingt stand.' },
    { de: 'Pro-Argumente (steigernd)', ko: '내 입장의 근거(약한 것부터)', ex: 'Zunächst … Hinzu kommt … Das gewichtigste Argument ist jedoch …' },
    { de: 'Fazit', ko: '결론', ex: 'In der Gesamtschau spricht daher vieles dafür, …' }
  ],
  tipps: [
    '모래시계 원칙: 반대쪽 근거를 먼저 쓰고, 전환 문장을 거쳐 내 쪽 근거를 쓰면 마지막 인상이 내 입장으로 남아요.',
    '내 쪽 근거는 약한 것부터 강한 것 순서로 써요. 마지막 근거 앞에 Das gewichtigste Argument ist jedoch …을 두세요.',
    '반대 근거를 무시하지 말고 인정하면서 넘어가요. Zwar mag es zutreffen, dass …, doch …',
    '실제 사례(오스트리아는 2007년부터 16세 선거권, 몇몇 독일 주의 지방·주 선거)를 근거로 쓰면 설득력이 커져요.'
  ],
  fehler: [
    { f: 'So berechtigt diese Bedenken auch sind mögen, …', r: 'So berechtigt diese Bedenken auch sein mögen, …', e: 'mögen과 함께 쓰는 동사는 원형 sein이에요. 「so … auch + 원형 + mögen」 구문이에요.' },
    { f: 'Zwar mag es zutreffen, dass Jugendliche sind weniger informiert, doch …', r: 'Zwar mag es zutreffen, dass Jugendliche weniger informiert sind, doch …', e: 'dass 문장에서는 동사 sind가 맨 끝에 와요.' },
    { f: 'Gegen eine Absenkung wird häufig angeführt, dass Jugendliche zu leicht beeinflussbar wären.', r: 'Gegen eine Absenkung wird häufig angeführt, Jugendliche seien zu leicht beeinflussbar.', e: '남의 주장은 접속법 I(seien)로 옮겨요. wären은 사실이 아닌 가정처럼 들려요.' },
    { f: 'Das wichtigste Argument ist jedoch, weil Politik betrifft die Zukunft der Jugend.', r: 'Das gewichtigste Argument ist jedoch, dass politische Entscheidungen vor allem die Zukunft der Jugend betreffen.', e: '「근거는 …라는 것이다」는 dass 문장이에요. weil을 쓰지 않아요. 동사 betreffen은 끝에 와요.' }
  ],
  redemittel: [
    { g: '도입', items: [['Seit einigen Jahren wird verstärkt darüber diskutiert, ob …', '몇 년 전부터 …인지에 대한 논의가 거세지고 있어요.'], ['…, bei … dagegen erst …', '…에서는 그런데 …에서는 …부터예요.']] },
    { g: '반대 근거 소개', items: [['Gegen … wird häufig angeführt, …', '…에 반대하는 근거로 흔히 …이 거론돼요.'], ['Kritiker geben zu bedenken, …', '비판하는 사람들은 …라는 점을 고려해야 한다고 해요.'], ['Ein weiteres Argument der Gegner lautet, …', '반대하는 쪽의 또 다른 논거는 …이에요.']] },
    { g: '양보와 전환', items: [['So berechtigt diese Bedenken auch sein mögen, …', '이런 우려가 아무리 타당하다 해도 …'], ['Zwar mag es zutreffen, dass …, doch …', '…가 맞을 수는 있지만 …'], ['… halten einer genaueren Prüfung nur bedingt stand.', '…은 자세히 따져 보면 일부만 들어맞아요.']] },
    { g: '근거 쌓기', items: [['Zunächst einmal …', '우선 …'], ['Hinzu kommt, dass …', '게다가 …'], ['Das gewichtigste Argument ist jedoch, dass …', '그러나 가장 무게 있는 논거는 …라는 점이에요.'], ['Dies zeigt sich etwa in Österreich, wo …', '이는 예를 들어 …한 오스트리아에서 드러나요.']] },
    { g: '결론', items: [['In der Gesamtschau spricht daher vieles dafür, …', '그러므로 전체적으로 보면 …하는 편에 무게가 실려요.'], ['Voraussetzung dafür wäre allerdings, dass …', '다만 그 전제는 …일 거예요.']] }
  ],
  uebung: [
    { t: 'fix', q: 'So berechtigt diese Bedenken auch sind mögen, sie überzeugen nicht.', a: ['So berechtigt diese Bedenken auch sein mögen, sie überzeugen nicht.'], e: 'mögen 앞에는 원형 sein이 와요.' },
    { t: 'mc', q: '반대쪽 주장을 간접화법으로 옮긴 것은?', o: ['Kritiker sagen, Jugendliche seien zu leicht beeinflussbar.', 'Kritiker sagen, Jugendliche sind zu leicht beeinflussbar gewesen wären.', 'Kritiker sagen, dass Jugendliche zu leicht beeinflussbar sein.'], a: 0, e: '복수 sein의 접속법 I은 seien이에요.' },
    { t: 'fill', q: 'Diese Bedenken halten einer genaueren Prüfung nur bedingt ___.', a: ['stand'], e: 'einer Sache standhalten = 무엇을 견뎌 내다. 분리동사라 stand가 끝에 와요.' },
    { t: 'mc', q: '내 쪽 근거 가운데 마지막(가장 강한) 근거를 꺼내는 말은?', o: ['Zunächst einmal …', 'Das gewichtigste Argument ist jedoch, dass …', 'Ein kleiner Punkt am Rande ist …'], a: 1, e: '가장 무게 있는 논거를 마지막에 두어 결론으로 이어요.' },
    { t: 'fix', q: 'Zwar mag es zutreffen, dass Jugendliche sind weniger informiert, doch das gilt auch für viele Erwachsene.', a: ['Zwar mag es zutreffen, dass Jugendliche weniger informiert sind, doch das gilt auch für viele Erwachsene.'], e: 'dass 문장에서 동사 sind는 맨 끝에 와요.' },
    { t: 'fill', q: 'In der ___ spricht daher vieles dafür, das Wahlalter zu senken. (전체적으로 봄)', a: ['Gesamtschau'], e: 'in der Gesamtschau = 전체적으로 보면. C1 결론에 잘 어울려요.' }
  ],
  aufgabe: {
    lead: 'Bei der Europawahl 2024 durften in Deutschland erstmals 16-Jährige wählen, und in mehreren Bundesländern dürfen sie bei Kommunal- oder Landtagswahlen abstimmen. Bei der Bundestagswahl liegt das Wahlalter dagegen bei 18 Jahren. Schreiben Sie eine Erörterung zum Thema „Sollte das Wahlalter bei Bundestagswahlen auf 16 Jahre gesenkt werden?“',
    punkte: ['Führen Sie in das Thema ein.', 'Stellen Sie zuerst die Argumente dar, die gegen Ihre eigene Position sprechen.', 'Entwickeln Sie dann Ihre Argumente vom schwächsten zum stärksten.', 'Ziehen Sie ein begründetes Fazit.'],
    close: 'Schreiben Sie etwa 250–320 Wörter.',
    ko: {
      lead: '독일에서는 2024년 유럽 의회 선거에서 처음으로 16세가 투표했고, 여러 주에서는 16세가 지방 선거나 주 선거에서 투표할 수 있어요. 하지만 연방 의회 선거의 선거권 나이는 18세예요. 「연방 의회 선거의 선거권 나이를 16세로 낮춰야 할까요?」를 주제로 논증문을 쓰세요.',
      punkte: ['주제를 소개하세요.', '먼저 내 입장과 반대되는 근거를 제시하세요.', '그다음 내 근거를 가장 약한 것부터 가장 강한 것 순서로 펼치세요.', '근거를 든 결론을 내리세요.'],
      close: '250–320단어 정도로 쓰세요.'
    }
  },
  check: ['도입에서 현재 상황과 질문을 밝혔어요.', '반대쪽 근거를 먼저 두 가지 이상 썼어요.', '반대 근거를 접속법 I로 소개했어요.', '양보 표현으로 내 쪽 근거로 넘어갔어요.', '내 근거를 약한 것부터 강한 것 순서로 썼어요.', '사례나 사실로 근거를 뒷받침했어요.', '결론에서 입장을 분명히 했어요.', '250단어 이상 썼어요.'],
  muster: {
    de: [
      'Wahlrecht ab 16 – überfällig oder verfrüht?',
      'Bei der Europawahl durften in Deutschland 2024 erstmals 16-Jährige ihre Stimme abgeben, bei Bundestagswahlen dagegen bleibt das Wahlrecht Volljährigen vorbehalten. Seit einigen Jahren wird daher verstärkt darüber diskutiert, ob das Wahlalter auch hier gesenkt werden sollte.',
      'Gegen eine Absenkung wird häufig angeführt, Jugendliche seien politisch noch zu wenig informiert und ließen sich leicht beeinflussen, etwa durch Kampagnen in sozialen Medien. Kritiker geben außerdem zu bedenken, es sei widersprüchlich, 16-Jährigen das Wahlrecht zu geben, während sie in anderen Bereichen, beispielsweise bei Verträgen, noch nicht voll geschäftsfähig sind. Zudem sei zu befürchten, dass die Wahlbeteiligung in dieser Altersgruppe niedrig ausfalle.',
      'So berechtigt diese Bedenken auch sein mögen, sie halten einer genaueren Prüfung nur bedingt stand. Zwar mag es zutreffen, dass manche Jugendliche wenig über Politik wissen, doch dasselbe gilt für viele Erwachsene, denen niemand das Wahlrecht abspricht.',
      'Zunächst einmal zeigen die Erfahrungen in Österreich, wo bereits seit 2007 ab 16 gewählt wird, dass junge Wählerinnen und Wähler keineswegs extremer oder unüberlegter abstimmen als ältere. Hinzu kommt, dass Jugendliche mit 16 meist noch zur Schule gehen; politische Bildung könnte dort unmittelbar an die erste Wahl anknüpfen. Das gewichtigste Argument ist jedoch, dass gerade langfristige Entscheidungen – etwa zum Klimaschutz oder zur Rente – vor allem die junge Generation betreffen. Ihr die Mitsprache zu verweigern, schwächt das Vertrauen in die Demokratie.',
      'In der Gesamtschau spricht daher vieles dafür, das Wahlalter auch bei Bundestagswahlen auf 16 Jahre zu senken. Voraussetzung dafür wäre allerdings, die politische Bildung an Schulen deutlich zu stärken, damit junge Menschen ihre erste Wahl gut vorbereitet treffen können.'
    ],
    ko: [
      '16세 선거권 – 이미 늦었을까, 아직 이를까?',
      '독일에서는 2024년 유럽 의회 선거에서 처음으로 16세가 투표했지만, 연방 의회 선거의 선거권은 여전히 성인에게만 주어져요. 그래서 몇 년 전부터 이 선거에서도 선거권 나이를 낮춰야 하는지에 대한 논의가 거세지고 있어요.',
      '선거권 나이를 낮추는 데 반대하는 근거로는, 청소년이 정치에 대해 아직 너무 모르고 예를 들어 소셜 미디어 캠페인 같은 것에 쉽게 휘둘린다는 점이 흔히 거론돼요. 비판하는 사람들은 또 16세가 계약 같은 다른 영역에서는 아직 완전한 행위 능력이 없는데 선거권을 주는 것은 모순이라는 점도 고려해야 한다고 해요. 게다가 이 나이대의 투표율이 낮을 것이라는 우려도 있어요.',
      '이런 우려가 아무리 타당하다 해도, 자세히 따져 보면 일부만 들어맞아요. 정치를 잘 모르는 청소년이 있을 수는 있지만, 누구도 선거권을 빼앗지 않는 많은 성인도 마찬가지예요.',
      '우선 2007년부터 16세 선거권이 있는 오스트리아의 경험을 보면, 젊은 유권자가 나이 든 유권자보다 결코 더 극단적이거나 경솔하게 투표하지 않아요. 게다가 16세는 대부분 아직 학교에 다녀서, 학교의 정치 교육이 첫 투표와 바로 이어질 수 있어요. 그러나 가장 무게 있는 논거는 기후 보호나 연금처럼 바로 장기적인 결정이 무엇보다 젊은 세대에게 영향을 준다는 점이에요. 그들에게 발언권을 주지 않으면 민주주의에 대한 신뢰가 약해져요.',
      '그러므로 전체적으로 보면 연방 의회 선거에서도 선거권 나이를 16세로 낮추는 편에 무게가 실려요. 다만 그 전제는 젊은이들이 잘 준비된 상태에서 첫 투표를 할 수 있도록 학교의 정치 교육을 크게 강화하는 것일 거예요.'
    ],
    notes: [
      { de: '…, bei Bundestagswahlen dagegen bleibt das Wahlrecht Volljährigen vorbehalten.', ko: 'dagegen으로 두 선거를 대비해 문제를 또렷하게 세웠어요. jemandem vorbehalten bleiben = 누구에게만 허락되다예요.' },
      { de: 'Gegen eine Absenkung wird häufig angeführt, Jugendliche seien … und ließen sich …', ko: '반대쪽 근거를 접속법 I로 옮겼어요. lassen의 복수 접속법 I이 직설법과 같아서 ließen(접속법 II)을 썼어요.' },
      { de: 'So berechtigt diese Bedenken auch sein mögen, sie halten …', ko: '모래시계의 허리에 해당하는 전환 문장이에요. 양보절 뒤에 주문장이 도치 없이 이어져요.' },
      { de: '…, denen niemand das Wahlrecht abspricht.', ko: '3격 복수 관계대명사 denen이에요. jemandem etwas absprechen = 누구에게 무엇을 인정하지 않다예요.' },
      { de: 'Zunächst einmal … Hinzu kommt … Das gewichtigste Argument ist jedoch …', ko: '내 근거를 약한 것에서 강한 것으로 쌓아 결론 직전에 가장 큰 무게를 뒀어요.' },
      { de: 'Ihr die Mitsprache zu verweigern, schwächt …', ko: 'zu 부정사구가 문장의 주어예요. Ihr는 die junge Generation을 가리키는 3격이에요.' }
    ]
  }
},
{
  id: 'c1-16', level: 'C1', no: 16,
  title: 'Rezension: Ein Sachbuch besprechen', titleKo: '교양서 서평(Rezension) 쓰기',
  type: 'Rezension', typeKo: '서평',
  exam: '대학 신문·세미나에서 쓰는 서평(Rezension) · 요약과 평가를 함께 다루는 C1 글쓰기',
  time: 45, words: [220, 280],
  intro: '교양서를 읽고 대학 신문에 실을 서평을 써요. 책의 핵심 주장을 간접화법으로 요약하고, 강점과 약점을 근거를 들어 평가하고, 누구에게 권할 만한지 결론을 내리는 연습을 해요. 과제에 나오는 책은 연습을 위해 지어낸 책이에요.',
  goals: ['저자의 주장과 내 평가를 언어로 분명히 구분해요', '강점과 약점을 예를 들어 균형 있게 평가해요', 'überzeugen, zu kurz kommen, bleibt offen 같은 평가 표현을 써요'],
  aufbau: [
    { de: 'Einstieg und Angaben zum Buch', ko: '도입과 책 정보', ex: 'In ihrem Sachbuch „Die erschöpfte Stunde“ geht die Soziologin Miriam Kessel der Frage nach, …' },
    { de: 'Kernthesen', ko: '핵심 주장', ex: 'Kessels zentrale These lautet, Pausen seien keine verlorene Zeit.' },
    { de: 'Stärken', ko: '강점', ex: 'Überzeugend ist vor allem die Verbindung von Forschung und Alltagsbeispielen.' },
    { de: 'Schwächen', ko: '약점', ex: 'Zu kurz kommt dagegen die Lage von Menschen, die sich Pausen schlicht nicht leisten können.' },
    { de: 'Fazit und Empfehlung', ko: '결론과 추천', ex: 'Trotz dieser Einwände ist das Buch allen zu empfehlen, die …' }
  ],
  tipps: [
    '저자의 말은 접속법 I이나 laut Kessel로, 내 평가는 직설법으로 써요. 읽는 사람이 누구의 생각인지 헷갈리지 않아야 해요.',
    '요약은 전체의 3분의 1을 넘지 않게 해요. 서평의 중심은 평가예요.',
    '「좋다, 나쁘다」 대신 무엇이 왜 설득력 있는지 써요. überzeugend, anschaulich, einseitig, lückenhaft',
    '약점을 쓴 뒤에는 Trotz dieser Einwände …로 전체 평가로 돌아와요.'
  ],
  fehler: [
    { f: 'Das Buch handelt sich um Pausen.', r: 'Das Buch handelt von Pausen. / In dem Buch geht es um Pausen.', e: 'handeln von + 3격 또는 es geht um + 4격이에요. es handelt sich um은 「…이다」라는 뜻으로 주어가 늘 es예요.' },
    { f: 'Die Autorin behauptet, dass Pausen sind keine verlorene Zeit.', r: 'Die Autorin behauptet, Pausen seien keine verlorene Zeit.', e: '저자의 주장은 접속법 I seien으로 옮겨요. dass를 쓴다면 동사가 맨 끝에 와야 해요.' },
    { f: 'Trotz diese Schwächen ist das Buch lesenswert.', r: 'Trotz dieser Schwächen ist das Buch lesenswert.', e: 'trotz 뒤에는 2격이 와요. 복수 2격은 dieser Schwächen이에요.' },
    { f: 'Die Autorin geht die Frage nach, warum wir müde sind.', r: 'Die Autorin geht der Frage nach, warum wir müde sind.', e: 'nachgehen은 3격을 받아요. die Frage → der Frage예요.' }
  ],
  redemittel: [
    { g: '책 소개', items: [['In ihrem Sachbuch „…“ geht die Autorin der Frage nach, …', '저자는 교양서 「…」에서 …라는 물음을 파고들어요.'], ['Das 2025 erschienene Buch richtet sich an ein breites Publikum.', '2025년에 나온 이 책은 폭넓은 독자를 대상으로 해요.'], ['Gegliedert ist der Band in drei Teile.', '책은 세 부분으로 나뉘어 있어요.']] },
    { g: '주장 요약하기', items: [['Kessels zentrale These lautet, …', '케셀의 핵심 주장은 …이에요.'], ['Die Autorin vertritt die Auffassung, …', '저자는 …라는 견해를 펴요.'], ['Sie stützt sich dabei auf Interviews mit Beschäftigten.', '그 근거로 직장인 인터뷰를 들어요.']] },
    { g: '강점 평가하기', items: [['Überzeugend ist vor allem …', '무엇보다 설득력 있는 것은 …이에요.'], ['Der Autorin gelingt es, komplexe Zusammenhänge anschaulich darzustellen.', '저자는 복잡한 관계를 생생하게 풀어내는 데 성공해요.']] },
    { g: '약점 평가하기', items: [['Zu kurz kommt dagegen …', '반면 …은 충분히 다뤄지지 않아요.'], ['Offen bleibt, wie …', '어떻게 …인지는 풀리지 않은 채 남아요.'], ['An manchen Stellen wirkt die Argumentation einseitig.', '몇몇 대목에서는 논증이 한쪽으로 치우쳐 보여요.']] },
    { g: '결론과 추천', items: [['Trotz dieser Einwände ist das Buch lesenswert.', '이런 아쉬움에도 이 책은 읽을 만해요.'], ['Zu empfehlen ist es allen, die …', '…하는 모든 이에게 권할 만해요.'], ['Wer konkrete Anleitungen erwartet, wird allerdings enttäuscht.', '다만 구체적인 방법을 기대하는 사람은 실망할 거예요.']] }
  ],
  uebung: [
    { t: 'fill', q: 'Die Autorin geht ___ Frage nach, warum wir uns so erschöpft fühlen.', a: ['der'], e: 'nachgehen + 3격이에요. die Frage의 3격은 der Frage예요.' },
    { t: 'mc', q: '저자의 주장과 나의 평가가 분명히 구분된 문장은?', o: ['Pausen sind keine verlorene Zeit, das ist richtig.', 'Kessel zufolge seien Pausen, was mich auch überzeugt sei, wichtig.', 'Laut Kessel steigern Pausen die Konzentration; belegt wird dies jedoch nur knapp.'], a: 2, e: 'laut Kessel로 저자의 주장을, 그 뒤에 직설법으로 평가를 썼어요.' },
    { t: 'fix', q: 'Trotz diese Schwächen ist das Buch lesenswert.', a: ['Trotz dieser Schwächen ist das Buch lesenswert.'], e: 'trotz + 2격이에요.' },
    { t: 'fill', q: 'Zu kurz ___ dagegen die Lage von Alleinerziehenden. (충분히 다뤄지지 않다)', a: ['kommt'], e: 'zu kurz kommen = 소홀히 다뤄지다, 제 몫을 못 받다예요.' },
    { t: 'mc', q: '「이 책은 휴식을 다루고 있어요」로 바른 것은?', o: ['Das Buch handelt von Pausen.', 'Das Buch handelt sich um Pausen.', 'Das Buch geht um Pausen.'], a: 0, e: 'handeln von + 3격이에요. gehen um을 쓰려면 In dem Buch geht es um …이라고 해요.' },
    { t: 'fill', q: 'Der Autorin ___ es, komplexe Zusammenhänge anschaulich darzustellen. (성공하다)', a: ['gelingt'], e: 'es gelingt jemandem, … zu … 구문이에요. 사람은 3격이에요.' }
  ],
  aufgabe: {
    lead: 'Sie haben das (fiktive) Sachbuch „Die erschöpfte Stunde“ von Miriam Kessel gelesen und schreiben eine Rezension für die Hochschulzeitung. Nutzen Sie die Notizen.',
    brief: 'Miriam Kessel, Soziologin: „Die erschöpfte Stunde. Warum wir Pausen verlernt haben“, 2025, 240 Seiten, drei Teile. – These: Pausen sind keine verlorene Zeit, sondern Voraussetzung für gute Arbeit. – Grund: Smartphones füllen jede freie Minute. – Material: 60 Interviews mit Beschäftigten aus Büros. – Stil: anschaulich, viele Beispiele. – Kaum behandelt: Pflege, Schichtarbeit, Alleinerziehende. – Schlusskapitel: nur allgemeine Ratschläge.',
    punkte: ['Stellen Sie das Buch und seine Fragestellung vor.', 'Fassen Sie die zentralen Thesen zusammen.', 'Bewerten Sie Stärken und Schwächen mit Begründung.', 'Geben Sie eine Empfehlung: Für wen lohnt sich die Lektüre?'],
    close: 'Schreiben Sie etwa 220–280 Wörter.',
    ko: {
      lead: '미리암 케셀이 쓴 (지어낸) 교양서 「지친 시간」을 읽고 대학 신문에 실을 서평을 써요. 메모를 활용하세요.',
      brief: '미리암 케셀, 사회학자: 「지친 시간 – 우리는 왜 쉬는 법을 잊었나」, 2025년, 240쪽, 3부 구성. – 주장: 휴식은 버려지는 시간이 아니라 좋은 일의 전제 조건이다. – 이유: 스마트폰이 빈 시간을 모두 채운다. – 자료: 사무직 직장인 60명 인터뷰. – 문체: 생생하고 예가 많음. – 거의 다루지 않음: 돌봄 직종, 교대 근무, 한부모. – 마지막 장: 일반적인 조언뿐.',
      punkte: ['책과 책이 던지는 물음을 소개하세요.', '핵심 주장을 요약하세요.', '강점과 약점을 근거를 들어 평가하세요.', '누가 읽으면 좋을지 추천하세요.'],
      close: '220–280단어 정도로 쓰세요.'
    }
  },
  check: ['제목, 저자, 물음을 도입에서 밝혔어요.', '핵심 주장을 접속법 I이나 laut로 옮겼어요.', '요약이 글의 3분의 1을 넘지 않아요.', '강점을 근거와 함께 썼어요.', '약점을 근거와 함께 썼어요.', '저자의 말과 내 평가가 구분돼요.', '누구에게 권하는지 썼어요.', '220단어 이상 썼어요.'],
  muster: {
    de: [
      'Wer hat Angst vor der Pause?',
      'Der Bus hat Verspätung, und schon greifen alle zum Smartphone. Mit solchen Beobachtungen beginnt Miriam Kessels Sachbuch „Die erschöpfte Stunde“ (2025), in dem die Soziologin der Frage nachgeht, warum wir das Pausieren verlernt haben.',
      'Kessels zentrale These lautet, Pausen seien keineswegs verlorene Zeit, sondern die Voraussetzung für gute Arbeit. Gerade die kleinen Leerstellen des Tages, in denen Gedanken sich ordnen könnten, würden heute jedoch von digitalen Geräten gefüllt. Dabei stützt sich die Autorin auf 60 Interviews mit Büroangestellten, die sie in drei Teilen auswertet.',
      'Überzeugend ist vor allem, wie anschaulich Kessel schreibt. Ihr gelingt es, soziologische Befunde an Szenen zu zeigen, in denen man sich sofort wiedererkennt. Wer etwa von der Angestellten liest, die ihre Mittagspause mit dem Beantworten privater Nachrichten verbringt und sich danach müder fühlt als zuvor, versteht das Problem ohne jede Theorie.',
      'Problematisch erscheint dagegen die schmale Grundlage. Befragt wurden ausschließlich Menschen aus Büros; Pflegekräfte, Schichtarbeitende oder Alleinerziehende kommen kaum vor. Dabei stellt sich gerade für sie die Frage, ob Pausen verlernt oder schlicht nicht ermöglicht werden. Auch das Schlusskapitel enttäuscht: Über allgemeine Ratschläge geht es nicht hinaus, und offen bleibt, welche Verantwortung die Arbeitgeber tragen.',
      'Trotz dieser Einwände ist das Buch lesenswert. Zu empfehlen ist es allen, die ihren eigenen Umgang mit Zeit hinterfragen möchten, nicht zuletzt Studierenden in der Prüfungsphase. Wer dagegen eine umfassende Analyse der modernen Arbeitswelt erwartet, wird sie hier nicht finden. Am besten liest man das Buch übrigens dort, wo es hingehört: in einer echten Pause, ohne Telefon.'
    ],
    ko: [
      '누가 휴식을 두려워하나?',
      '버스가 늦으면 모두가 곧바로 스마트폰을 집어 들어요. 미리암 케셀의 교양서 「지친 시간」(2025)은 이런 관찰로 시작해요. 사회학자인 저자는 이 책에서 우리가 왜 쉬는 법을 잊었는지를 파고들어요.',
      '케셀의 핵심 주장은 휴식이 결코 버려지는 시간이 아니라 좋은 일의 전제 조건이라는 거예요. 그런데 생각이 정리될 수 있는 하루의 작은 빈틈을 오늘날에는 디지털 기기가 채우고 있다고 해요. 저자는 사무직 직장인 60명의 인터뷰를 근거로 삼아 3부에 걸쳐 분석해요.',
      '무엇보다 설득력 있는 것은 케셀의 생생한 글솜씨예요. 저자는 읽는 사람이 바로 자기 모습을 알아보게 되는 장면으로 사회학 연구 결과를 보여 주는 데 성공해요. 예를 들어 점심시간을 개인 메시지에 답하며 보내고 나서 전보다 더 피곤해하는 직장인 이야기를 읽으면 이론 없이도 문제를 이해하게 돼요.',
      '반면 근거가 되는 자료의 폭이 좁다는 점은 문제로 보여요. 사무직만 조사했고, 돌봄 종사자나 교대 근무자, 한부모는 거의 나오지 않아요. 하지만 바로 이들에게는 쉬는 법을 잊은 것인지, 아니면 그저 쉴 수 없게 돼 있는 것인지를 물어야 해요. 마지막 장도 실망스러워요. 일반적인 조언을 넘어서지 못하고, 고용주에게 어떤 책임이 있는지는 풀리지 않은 채 남아요.',
      '이런 아쉬움에도 이 책은 읽을 만해요. 시간을 대하는 자기 태도를 돌아보고 싶은 모든 이에게, 특히 시험 기간의 대학생에게 권할 만해요. 반면 현대 노동 세계에 대한 폭넓은 분석을 기대하는 사람은 여기서 찾지 못할 거예요. 그런데 이 책은 제자리에서 읽는 것이 가장 좋아요. 전화기 없이, 진짜 쉬는 시간에요.'
    ],
    notes: [
      { de: 'Der Bus hat Verspätung, und schon greifen alle zum Smartphone.', ko: '누구나 아는 장면으로 시작해 책의 주제로 자연스럽게 들어갔어요.' },
      { de: 'Pausen seien keineswegs verlorene Zeit, sondern …', ko: '접속법 I seien 덕분에 저자의 주장이라는 것이 분명해요.' },
      { de: '… könnten, würden heute jedoch … gefüllt', ko: '복수에서는 접속법 I이 직설법과 같아 보여서 접속법 II(könnten, würden)로 바꿔 썼어요.' },
      { de: '… ob Pausen verlernt oder schlicht nicht ermöglicht werden.', ko: '책 제목의 말(verlernt)을 되받아 비판의 핵심을 한 문장에 담았어요.' },
      { de: 'Über allgemeine Ratschläge geht es nicht hinaus', ko: 'über etwas hinausgehen = …을 넘어서다예요. 근거가 있는 비판이라 감정적으로 들리지 않아요.' },
      { de: 'Am besten liest man das Buch übrigens dort, …', ko: '도입의 스마트폰 장면으로 돌아가는 가벼운 마무리예요. 글이 둥글게 닫혀요.' }
    ]
  }
},
{
  id: 'c1-17', level: 'C1', no: 17,
  title: 'Ein Abstract verfassen', titleKo: '연구 초록(Abstract) 쓰기',
  type: 'Abstract', typeKo: '연구 초록',
  exam: '독일 대학의 학술 대회·졸업 논문에 붙이는 초록(Abstract) · 짧고 밀도 높은 학술 문체 연습',
  time: 35, words: [120, 160],
  intro: '졸업 논문 내용을 학생 학술 대회에 신청하기 위한 초록을 써요. 배경, 연구 질문, 방법, 결과, 의의를 150단어 안팎에 담아야 해서 문장마다 할 일이 정해져 있어요. 명사 중심 문체와 수동태로 짧고 정확하게 쓰는 연습을 해요.',
  goals: ['배경, 질문, 방법, 결과, 의의를 한 문단에 담아요', '명사화와 수동태로 문장을 압축해요', '결과의 확실한 정도를 deuten darauf hin 같은 말로 조절해요'],
  aufbau: [
    { de: 'Hintergrund', ko: '배경', ex: 'Sprachlern-Apps gehören für viele Studierende inzwischen zum Alltag.' },
    { de: 'Forschungslücke und Frage', ko: '빈틈과 연구 질문', ex: 'Bislang ist jedoch wenig darüber bekannt, wie …' },
    { de: 'Methode', ko: '방법', ex: 'Hierzu wurden 84 Studierende über zwölf Wochen hinweg begleitet.' },
    { de: 'Ergebnisse', ko: '결과', ex: 'Die Ergebnisse deuten darauf hin, dass kurze, regelmäßige Lerneinheiten wirksamer sind.' },
    { de: 'Bedeutung', ko: '의의', ex: 'Daraus lassen sich Empfehlungen für die Gestaltung von Kursen ableiten.' }
  ],
  tipps: [
    '문장마다 한 가지 역할만 맡겨요. 배경 한두 문장, 질문 하나, 방법 두 문장, 결과 두 문장, 의의 한 문장이면 충분해요.',
    '초록에는 인용이나 각주를 넣지 않고, 본문을 읽지 않아도 이해되게 써요.',
    '방법과 결과는 보통 과거형 수동태로 써요. wurden befragt, wurde verglichen',
    '인과 관계를 증명하지 않았다면 beweisen을 쓰지 않아요. hindeuten auf, nahelegen으로 조절해요.'
  ],
  fehler: [
    { f: 'In dieser Arbeit ich untersuche, ob Apps helfen.', r: 'In dieser Arbeit wird untersucht, inwiefern Apps den Wortschatzerwerb unterstützen.', e: '첫 자리 뒤에는 동사가 와요. 학술 글에서는 ich 대신 수동태를, ob보다 inwiefern을 자주 써요.' },
    { f: 'Die Ergebnisse beweisen, dass Apps besser sind.', r: 'Die Ergebnisse deuten darauf hin, dass regelmäßiges Üben mit Apps von Vorteil ist.', e: '한 번의 조사로 beweisen이라고 하면 지나쳐요. 무엇이 어떻게 좋은지도 써야 해요.' },
    { f: 'Es wurde 84 Studierende befragt.', r: 'Es wurden 84 Studierende befragt.', e: '주어가 84 Studierende라 복수 wurden이에요.' },
    { f: 'Daraus lassen Empfehlungen ableiten.', r: 'Daraus lassen sich Empfehlungen ableiten.', e: '「…될 수 있다」는 sich lassen + 원형이라 sich가 필요해요.' }
  ],
  redemittel: [
    { g: '배경과 빈틈', items: [['… gehören inzwischen zum Alltag.', '…은 이제 일상이 됐어요.'], ['Bislang ist wenig darüber bekannt, wie …', '어떻게 …하는지는 아직 알려진 것이 적어요.'], ['Die bisherige Forschung konzentriert sich vor allem auf …', '지금까지의 연구는 주로 …에 집중돼 있어요.']] },
    { g: '연구 질문', items: [['Der Beitrag geht der Frage nach, inwiefern …', '이 발표는 …가 어느 정도로 …한지를 다뤄요.'], ['Ziel der Untersuchung ist es, … zu …', '연구의 목적은 …하는 거예요.']] },
    { g: '방법', items: [['Hierzu wurden 84 Studierende über zwölf Wochen begleitet.', '이를 위해 대학생 84명을 12주 동안 추적했어요.'], ['Die Daten wurden mithilfe von Tests und Lerntagebüchern erhoben.', '자료는 시험과 학습 일지로 모았어요.']] },
    { g: '결과', items: [['Die Ergebnisse deuten darauf hin, dass …', '결과는 …임을 시사해요.'], ['Kein Unterschied zeigte sich hingegen bei …', '반면 …에서는 차이가 나타나지 않았어요.']] },
    { g: '의의', items: [['Daraus lassen sich Empfehlungen für … ableiten.', '여기에서 …에 대한 제안을 끌어낼 수 있어요.'], ['Der Beitrag versteht sich als Anstoß für weitere Untersuchungen.', '이 발표는 후속 연구의 계기가 되고자 해요.']] }
  ],
  uebung: [
    { t: 'mc', q: '초록에 가장 알맞은 결과 문장은?', o: ['Die Ergebnisse beweisen endgültig, dass Apps super sind.', 'Die Ergebnisse deuten darauf hin, dass regelmäßiges Üben den Wortschatzerwerb fördert.', 'Ich glaube, dass Apps irgendwie helfen.'], a: 1, e: '확실한 정도를 알맞게 조절하고 무엇이 무엇에 도움이 되는지 밝혔어요.' },
    { t: 'fill', q: 'Hierzu ___ 84 Studierende befragt. (수동태 과거)', a: ['wurden'], e: '주어가 복수라 wurden이에요.' },
    { t: 'fix', q: 'Daraus lassen Empfehlungen ableiten.', a: ['Daraus lassen sich Empfehlungen ableiten.'], e: 'sich lassen + 원형으로 「…할 수 있다」라는 수동의 뜻을 나타내요.' },
    { t: 'fill', q: 'Der Beitrag geht der Frage nach, ___ Apps den Wortschatzerwerb unterstützen. (어느 정도로)', a: ['inwiefern', 'inwieweit'], e: '학술 글의 연구 질문은 inwiefern이나 inwieweit으로 자주 시작해요.' },
    { t: 'mc', q: '「weil man regelmäßig übt」를 명사 중심 문체로 바꾼 것은?', o: ['durch regelmäßiges Üben', 'weil regelmäßig Übung', 'wegen man übt regelmäßig'], a: 0, e: '동사 üben을 명사 das Üben으로 바꾸고 전치사 durch로 이었어요.' },
    { t: 'fill', q: 'Kein Unterschied zeigte sich ___ bei der Grammatik. (반면)', a: ['hingegen', 'dagegen', 'jedoch'], e: 'hingegen은 앞의 결과와 대비를 만들어요.' }
  ],
  aufgabe: {
    lead: 'Sie möchten Ihre Bachelorarbeit auf einer studentischen Tagung vorstellen. Für die Bewerbung brauchen Sie ein Abstract. Schreiben Sie es auf der Grundlage Ihrer (fiktiven) Notizen.',
    brief: 'Thema: Vokabel-Apps im Deutschstudium. – Bisher erforscht: vor allem Motivation, kaum langfristiges Behalten. – Frage: Wie wirkt sich die Verteilung der Lernzeit aus? – 84 Studierende, 12 Wochen, zwei Gruppen: täglich 10 Minuten / einmal pro Woche 70 Minuten. – Tests direkt danach und nach 8 Wochen. – Direkt danach: kaum Unterschied. Nach 8 Wochen: tägliche Gruppe erinnert sich an deutlich mehr Wörter. – Nutzen: Empfehlungen für Kurse.',
    punkte: ['Führen Sie kurz in den Hintergrund ein.', 'Formulieren Sie die Forschungsfrage.', 'Beschreiben Sie die Methode.', 'Nennen Sie die Ergebnisse und ihre Bedeutung.'],
    close: 'Schreiben Sie etwa 120–160 Wörter und geben Sie dem Abstract einen Titel.',
    ko: {
      lead: '학생 학술 대회에서 학사 논문을 발표하고 싶어요. 신청하려면 초록이 필요해요. (지어낸) 메모를 바탕으로 초록을 쓰세요.',
      brief: '주제: 독일어 전공 학습과 단어 앱. – 지금까지의 연구: 주로 동기, 오래 기억하는 문제는 거의 다루지 않음. – 질문: 학습 시간을 어떻게 나누느냐가 어떤 영향을 주는가? – 대학생 84명, 12주, 두 집단: 매일 10분 / 일주일에 한 번 70분. – 직후와 8주 뒤 시험. – 직후: 차이가 거의 없음. 8주 뒤: 매일 한 집단이 훨씬 더 많은 단어를 기억함. – 쓸모: 수업에 대한 제안.',
      punkte: ['배경을 짧게 소개하세요.', '연구 질문을 쓰세요.', '방법을 설명하세요.', '결과와 그 의의를 쓰세요.'],
      close: '120–160단어 정도로 쓰고 초록에 제목을 붙이세요.'
    }
  },
  check: ['내용을 보여 주는 제목을 붙였어요.', '배경을 한두 문장으로 썼어요.', '연구 질문이 분명해요.', '참가자 수, 기간, 집단을 썼어요.', '두 시점의 결과를 구분했어요.', 'beweisen 대신 조절된 표현을 썼어요.', 'ich를 쓰지 않았어요.', '160단어를 넘지 않았어요.'],
  muster: {
    de: [
      'Täglich zehn Minuten oder einmal pro Woche? Zur Verteilung der Lernzeit bei Vokabel-Apps',
      'Vokabel-Apps gehören für viele Deutschlernende inzwischen zum Studienalltag. Während ihr Einfluss auf die Motivation gut untersucht ist, ist bislang wenig darüber bekannt, wie sie das langfristige Behalten von Wörtern fördern. Der Beitrag geht daher der Frage nach, inwiefern sich die Verteilung der Lernzeit auf den Wortschatzerwerb auswirkt.',
      'Hierzu wurden 84 Studierende über zwölf Wochen begleitet. Bei gleicher Gesamtdauer lernte eine Gruppe täglich zehn Minuten, die andere einmal wöchentlich 70 Minuten. Getestet wurde unmittelbar nach der Lernphase sowie acht Wochen später.',
      'Direkt im Anschluss unterschieden sich die Gruppen kaum. Im zweiten Test hingegen erinnerten sich die täglich Lernenden an deutlich mehr Wörter. Die Ergebnisse deuten darauf hin, dass nicht die Dauer, sondern die Regelmäßigkeit des Übens für das Behalten entscheidend ist. Daraus lassen sich konkrete Empfehlungen für die Einbindung von Apps in Sprachkurse ableiten.'
    ],
    ko: [
      '매일 10분인가, 일주일에 한 번인가? 단어 앱 학습 시간의 배분에 대하여',
      '단어 앱은 이제 많은 독일어 학습자에게 대학 생활의 일부가 됐어요. 앱이 동기에 주는 영향은 잘 연구돼 있지만, 단어를 오래 기억하는 데 어떻게 도움이 되는지는 아직 알려진 것이 적어요. 그래서 이 발표는 학습 시간의 배분이 어휘 습득에 어느 정도로 영향을 주는지를 다뤄요.',
      '이를 위해 대학생 84명을 12주 동안 추적했어요. 전체 학습 시간은 같게 하고, 한 집단은 매일 10분, 다른 집단은 일주일에 한 번 70분을 공부했어요. 시험은 학습 기간 직후와 8주 뒤에 치렀어요.',
      '직후에는 두 집단의 차이가 거의 없었어요. 반면 두 번째 시험에서는 매일 공부한 학생들이 훨씬 더 많은 단어를 기억했어요. 이 결과는 기억에는 학습 시간의 길이가 아니라 규칙성이 결정적이라는 것을 시사해요. 여기에서 어학 수업에 앱을 활용하는 방법에 대한 구체적인 제안을 끌어낼 수 있어요.'
    ],
    notes: [
      { de: 'Während ihr Einfluss … gut untersucht ist, ist bislang wenig darüber bekannt, …', ko: 'während로 이미 아는 것과 모르는 것을 견줘 연구의 빈틈을 한 문장에 담았어요.' },
      { de: '…, inwiefern sich die Verteilung der Lernzeit auf den Wortschatzerwerb auswirkt', ko: '연구 질문이에요. sich auswirken auf + 4격 = …에 영향을 주다예요.' },
      { de: 'Bei gleicher Gesamtdauer', ko: '「전체 시간이 같을 때」라는 조건절을 전치사구로 압축했어요.' },
      { de: 'Getestet wurde unmittelbar nach …', ko: '과거분사를 앞에 둔 주어 없는 수동태예요. 방법을 간결하게 전해요.' },
      { de: 'die täglich Lernenden', ko: '「매일 공부하는 사람들」을 현재분사로 만든 명사예요. 관계문을 줄여 줘요.' },
      { de: 'deuten darauf hin, dass nicht die Dauer, sondern …', ko: '단정하지 않으면서도 핵심 결과를 nicht …, sondern …으로 또렷하게 보여 줬어요.' }
    ]
  }
},
{
  id: 'c1-18', level: 'C1', no: 18,
  title: 'Forumsbeitrag: Englisch an deutschen Unis?', titleKo: '포럼 토론 글 쓰기: 대학의 영어 강의',
  type: 'Forumsbeitrag', typeKo: '포럼 토론 글',
  exam: 'Goethe-Zertifikat C1 쓰기 Teil 1(포럼 토론 글)과 비슷한 유형',
  time: 45, words: [220, 270],
  intro: '독일 대학이 영어 강의를 더 늘려야 하는지에 대한 포럼 토론 글을 써요. 복합적인 문제를 여러 관점에서 나눠 보고, 전제를 다는 표현으로 섬세하게 입장을 밝히고, 현실적인 절충안을 제시하는 연습을 해요.',
  goals: ['문제를 관점별로 나눠 다뤄요', 'sofern, vorausgesetzt, es sei denn으로 조건을 달아요', '찬반을 넘어서는 절충안을 구체적으로 제시해요'],
  aufbau: [
    { de: 'Einstieg und Problem', ko: '도입과 문제', ex: 'Immer mehr Masterstudiengänge werden an deutschen Hochschulen komplett auf Englisch angeboten.' },
    { de: 'Perspektive 1: Chancen', ko: '관점 1: 기회', ex: 'Aus Sicht der Hochschulen liegen die Vorteile auf der Hand.' },
    { de: 'Perspektive 2: Risiken', ko: '관점 2: 위험', ex: 'Weniger beachtet wird, was dabei verloren gehen kann.' },
    { de: 'Eigene Erfahrung', ko: '내 경험', ex: 'Ich selbst habe erst durch deutschsprachige Seminare gelernt, …' },
    { de: 'Differenzierter Vorschlag', ko: '절충안', ex: 'Sinnvoll wären englische Programme, sofern sie verbindliche Deutschkurse einschließen.' },
    { de: 'Schlussfrage', ko: '토론을 여는 질문', ex: 'Welche Erfahrungen habt ihr gemacht?' }
  ],
  tipps: [
    '찬성과 반대를 늘어놓기보다 aus Sicht der …(…의 관점에서)로 나누면 글이 더 깊어져요.',
    'sofern과 vorausgesetzt로 조건을 달면 「무조건 찬성」보다 설득력 있는 입장이 돼요.',
    '포럼 글이라 내 경험을 넣어도 좋아요. 다만 경험 뒤에는 거기서 얻은 일반적인 결론을 붙여요.',
    '마지막 질문은 토론을 이어 가게 해요. 포럼 글에서만 쓰는 마무리예요.'
  ],
  fehler: [
    { f: 'Sofern gibt es Deutschkurse, bin ich dafür.', r: 'Sofern es Deutschkurse gibt, bin ich dafür.', e: 'sofern은 종속 접속사라 동사가 맨 끝에 와요.' },
    { f: 'Je internationaler die Unis werden, desto wichtiger die Sprache wird.', r: 'Je internationaler die Unis werden, desto wichtiger wird die Sprache.', e: 'desto + 비교급 바로 뒤에 동사가 와요.' },
    { f: 'Die Vorteile liegen auf die Hand.', r: 'Die Vorteile liegen auf der Hand.', e: '굳은 표현이에요. 「분명하다」라는 뜻이고 3격을 써요.' },
    { f: 'Viele Studierende, die ihr Deutsch reicht nicht aus, bleiben unter sich.', r: 'Viele Studierende, deren Deutsch nicht ausreicht, bleiben unter sich.', e: '「…의 독일어」라서 2격 관계대명사 deren이에요. 동사는 맨 끝에 붙어서 와요.' }
  ],
  redemittel: [
    { g: '도입', items: [['Immer mehr Studiengänge werden auf Englisch angeboten.', '영어로 진행되는 학과가 점점 늘고 있어요.'], ['Diese Entwicklung wird meist als Fortschritt gefeiert, doch …', '이 변화는 대개 발전으로 환영받지만 …']] },
    { g: '관점 나누기', items: [['Aus Sicht der Hochschulen liegen die Vorteile auf der Hand.', '대학의 관점에서 보면 장점이 분명해요.'], ['Für die Studierenden stellt sich die Lage anders dar.', '학생들에게는 상황이 다르게 보여요.'], ['Weniger beachtet wird, dass …', '…라는 점은 덜 주목받아요.']] },
    { g: '조건 달기', items: [['…, sofern sie verbindliche Deutschkurse einschließen.', '의무 독일어 수업이 포함된다면'], ['Vorausgesetzt, das Personal ist entsprechend geschult, …', '교직원이 그에 맞는 교육을 받았다는 전제에서 …'], ['…, es sei denn, …', '…인 경우가 아니라면']] },
    { g: '경험에서 결론으로', items: [['Ich selbst habe die Erfahrung gemacht, dass …', '저도 …한 경험이 있어요.'], ['Das zeigt mir, dass Sprache mehr ist als ein Werkzeug.', '이것은 언어가 도구 이상이라는 것을 보여 줘요.']] },
    { g: '절충안과 마무리', items: [['Statt eines Entweder-oder plädiere ich für …', '둘 중 하나가 아니라 …을 주장해요.'], ['Denkbar wäre auch, …', '…하는 방법도 생각해 볼 수 있어요.'], ['Wie seht ihr das?', '여러분은 어떻게 생각해요?']] }
  ],
  uebung: [
    { t: 'fix', q: 'Sofern gibt es verbindliche Deutschkurse, bin ich dafür.', a: ['Sofern es verbindliche Deutschkurse gibt, bin ich dafür.'], e: 'sofern 문장에서는 gibt가 맨 끝에 와요.' },
    { t: 'mc', q: 'Studierende, ___ Deutsch nicht ausreicht, finden schwer Anschluss.', o: ['die', 'denen', 'deren'], a: 2, e: '「학생들의 독일어」라는 소유 관계라 2격 deren이에요.' },
    { t: 'fill', q: 'Die Vorteile liegen auf der ___. (분명하다)', a: ['Hand'], e: 'auf der Hand liegen = 분명하다. 손바닥 위에 있어 누구나 볼 수 있다는 뜻에서 왔어요.' },
    { t: 'fill', q: 'Ich bin gegen rein englische Programme, es sei ___, es gibt zusätzliche Deutschkurse.', a: ['denn'], e: 'es sei denn = …인 경우가 아니라면. 뒤에 주문장 어순이 와요.' },
    { t: 'mc', q: '가장 섬세하게 입장을 밝힌 문장은?', o: ['Englische Studiengänge halte ich für sinnvoll, sofern Deutsch weiterhin gefördert wird.', 'Englisch ist super, Deutsch ist altmodisch.', 'Es gibt Vorteile und Nachteile.'], a: 0, e: '찬성하면서 조건을 분명히 달았어요.' },
    { t: 'fill', q: 'Statt eines Entweder-oder plädiere ich ___ zweisprachige Programme.', a: ['für'], e: 'plädieren für + 4격 = …을 주장하다, 옹호하다예요.' }
  ],
  aufgabe: {
    lead: 'In einem Hochschulforum wird diskutiert: „Sollten deutsche Universitäten mehr Studiengänge komplett auf Englisch anbieten?“ Schreiben Sie einen ausführlichen Beitrag.',
    punkte: ['Beschreiben Sie, welche Chancen englischsprachige Studiengänge bieten.', 'Erläutern Sie mögliche Probleme.', 'Gehen Sie auf eigene Erfahrungen oder Beobachtungen ein.', 'Machen Sie einen Vorschlag, wie Hochschulen mit dem Thema umgehen sollten.'],
    close: 'Schreiben Sie etwa 230 Wörter.',
    ko: {
      lead: '대학 포럼에서 「독일 대학이 전부 영어로 진행하는 학과를 더 늘려야 할까요?」를 두고 토론하고 있어요. 자세한 글을 쓰세요.',
      punkte: ['영어로 진행하는 학과가 어떤 기회를 주는지 쓰세요.', '생길 수 있는 문제를 설명하세요.', '내 경험이나 관찰을 다루세요.', '대학이 이 문제를 어떻게 다뤄야 할지 제안하세요.'],
      close: '230단어 정도로 쓰세요.'
    }
  },
  check: ['도입에서 문제를 밝혔어요.', '기회를 구체적으로 썼어요.', '문제점을 구체적으로 썼어요.', '관점을 나눠 다뤘어요.', '경험에서 일반적인 결론을 끌어냈어요.', 'sofern이나 vorausgesetzt로 조건을 달았어요.', '절충안을 제시했어요.', '220단어 이상 썼어요.'],
  muster: {
    de: [
      'Immer mehr Masterstudiengänge werden an deutschen Hochschulen komplett auf Englisch angeboten. Diese Entwicklung wird meist als Fortschritt gefeiert, doch ein genauerer Blick lohnt sich.',
      'Aus Sicht der Hochschulen liegen die Vorteile auf der Hand: Englischsprachige Programme ziehen Talente aus aller Welt an und erleichtern den Austausch in der Forschung. Auch deutsche Studierende profitieren, denn in vielen Fächern erscheint die wichtigste Literatur ohnehin auf Englisch.',
      'Weniger beachtet wird, was dabei verloren gehen kann. Wer in einer Fremdsprache lehrt oder diskutiert, drückt sich oft einfacher aus, als er denkt, sodass Zwischentöne verschwinden. Hinzu kommt ein soziales Problem: Studierende, deren Deutsch nicht ausreicht, finden außerhalb des Campus nur schwer Anschluss und haben es später auf dem Arbeitsmarkt schwerer.',
      'Ich selbst bin mit guten Englischkenntnissen nach Deutschland gekommen und hätte bequem auf Englisch studieren können. Erst in deutschsprachigen Seminaren habe ich jedoch verstanden, wie hier argumentiert, gestritten und gescherzt wird. Das zeigt mir, dass Sprache mehr ist als ein Werkzeug: Sie öffnet den Zugang zu einer Gesellschaft.',
      'Statt eines Entweder-oder plädiere ich deshalb für zweisprachige Programme. Internationale Studierende könnten auf Englisch beginnen und nach und nach deutschsprachige Veranstaltungen besuchen. Sinnvoll ist das allerdings nur, sofern die Deutschkurse kostenlos sind und als Studienleistung anerkannt werden. Denkbar wäre auch, Prüfungen wahlweise in beiden Sprachen anzubieten. So blieben die Hochschulen international, ohne die Landessprache aufzugeben.',
      'Wie seht ihr das? Würdet ihr lieber auf Englisch oder auf Deutsch studieren?'
    ],
    ko: [
      '독일 대학에서 전부 영어로 진행하는 석사 과정이 점점 늘고 있어요. 이 변화는 대개 발전으로 환영받지만, 더 자세히 들여다볼 필요가 있어요.',
      '대학의 관점에서 보면 장점이 분명해요. 영어로 진행하는 과정은 전 세계의 인재를 끌어들이고 연구 교류를 쉽게 해 줘요. 독일 학생들에게도 도움이 돼요. 많은 전공에서 가장 중요한 문헌이 어차피 영어로 나오니까요.',
      '그 과정에서 무엇을 잃을 수 있는지는 덜 주목받아요. 외국어로 가르치거나 토론하는 사람은 생각하는 것보다 단순하게 표현할 때가 많아서 섬세한 뉘앙스가 사라져요. 게다가 사회적인 문제도 있어요. 독일어가 충분하지 않은 학생들은 캠퍼스 밖에서 사람들과 어울리기 어렵고, 나중에 취업할 때도 더 힘들어요.',
      '저도 영어를 꽤 잘하는 상태로 독일에 왔고, 편하게 영어로 공부할 수도 있었어요. 하지만 독일어로 하는 세미나에 들어가서야 이곳 사람들이 어떻게 논증하고, 다투고, 농담하는지 이해하게 됐어요. 이것은 언어가 도구 이상이라는 것을 보여 줘요. 언어는 한 사회로 들어가는 문을 열어 줘요.',
      '그래서 저는 둘 중 하나가 아니라 두 언어를 함께 쓰는 과정을 주장해요. 유학생들은 영어로 시작해서 차츰 독일어 강의를 들을 수 있을 거예요. 다만 독일어 수업이 무료이고 학점으로 인정될 때에만 의미가 있어요. 시험을 두 언어 가운데 골라서 볼 수 있게 하는 방법도 생각해 볼 수 있어요. 그렇게 하면 대학은 그 나라의 언어를 포기하지 않고도 국제적일 수 있을 거예요.',
      '여러분은 어떻게 생각해요? 영어로 공부하고 싶어요, 아니면 독일어로 공부하고 싶어요?'
    ],
    notes: [
      { de: 'Diese Entwicklung wird meist als Fortschritt gefeiert, doch …', ko: '일반적인 평가를 먼저 전하고 doch로 의문을 던져 토론을 열었어요.' },
      { de: 'Aus Sicht der Hochschulen … Weniger beachtet wird, …', ko: '문단마다 관점을 바꿔서 단순한 찬반 나열을 피했어요.' },
      { de: 'Studierende, deren Deutsch nicht ausreicht, …', ko: '2격 관계대명사 deren으로 대상을 정확하게 좁혔어요.' },
      { de: 'hätte bequem auf Englisch studieren können', ko: '접속법 II 과거와 화법조동사예요. 「할 수도 있었지만 하지 않았다」라는 뜻이에요.' },
      { de: 'Sinnvoll ist das allerdings nur, sofern …', ko: '제안에 스스로 조건을 달아 현실적인 입장이 됐어요.' },
      { de: 'So blieben die Hochschulen international, ohne …', ko: 'blieben은 접속법 II로 제안이 이루어졌을 때의 모습을 그려요. ohne … zu …로 두 목표를 함께 담았어요.' }
    ]
  }
},
{
  id: 'c1-19', level: 'C1', no: 19,
  title: 'Eine Rede zum Kursabschluss', titleKo: '수료식 연설문 쓰기',
  type: 'Rede', typeKo: '연설문',
  exam: '수료식·졸업식·송별회에서 하는 짧은 연설 원고 · C1 말하기 준비에도 도움이 되는 글',
  time: 40, words: [200, 260],
  intro: 'C1 수업 수료식에서 반 대표로 읽을 연설문을 써요. 글이지만 귀로 듣는 말이라서 짧은 문장, 되풀이, 청중에게 던지는 질문이 중요해요. 유머와 감사, 앞날에 대한 바람을 균형 있게 담는 연습을 해요.',
  goals: ['듣는 사람을 바로 끌어들이는 도입을 써요', '되풀이, 세 개씩 묶기, 대조 같은 수사법을 써요', '감사와 바람을 격식 있으면서도 따뜻하게 전해요'],
  aufbau: [
    { de: 'Anrede', ko: '청중 부르기', ex: 'Sehr geehrte Frau Direktorin, liebe Lehrerinnen und Lehrer, liebe Mitlernende,' },
    { de: 'Einstieg', ko: '도입', ex: 'erinnern Sie sich noch an Ihr erstes deutsches Wort?' },
    { de: 'Rückblick', ko: '돌아보기', ex: 'Wir haben gelernt, gezweifelt und gelacht, oft alles in einer einzigen Stunde.' },
    { de: 'Dank', ko: '감사', ex: 'Unser besonderer Dank gilt unseren Lehrkräften.' },
    { de: 'Ausblick', ko: '앞날', ex: 'Heute endet ein Kurs, nicht aber das Lernen.' },
    { de: 'Schluss', ko: '맺음말', ex: 'Lassen Sie uns darauf anstoßen!' }
  ],
  tipps: [
    '한 문장은 한숨에 읽을 수 있는 길이로 써요. 다 쓴 뒤 소리 내어 읽어 보세요.',
    '세 개씩 묶으면(gelernt, gezweifelt und gelacht) 리듬이 생겨요.',
    '유머는 나 자신이나 우리 모두를 소재로 해요. 특정한 사람을 놀리지 않아요.',
    '마지막 문장은 청중이 무엇을 하면 되는지(박수, 건배) 알 수 있게 끝내요.'
  ],
  fehler: [
    { f: 'Unser Dank gilt unsere Lehrkräfte.', r: 'Unser Dank gilt unseren Lehrkräften.', e: 'gelten은 여기서 3격을 받아요. 복수 3격은 unseren Lehrkräften이에요.' },
    { f: 'Erinnern Sie sich noch über Ihr erstes deutsches Wort?', r: 'Erinnern Sie sich noch an Ihr erstes deutsches Wort?', e: 'sich erinnern an + 4격이에요.' },
    { f: 'Lassen Sie uns darauf anzustoßen!', r: 'Lassen Sie uns darauf anstoßen!', e: 'lassen과 함께 쓰는 원형에는 zu를 붙이지 않아요.' },
    { f: 'Nicht nur wir haben Grammatik gelernt, sondern auch Geduld.', r: 'Wir haben nicht nur Grammatik gelernt, sondern auch Geduld.', e: 'nicht nur는 견주는 말(Grammatik) 바로 앞에 놓아요.' }
  ],
  redemittel: [
    { g: '청중 부르기', items: [['Sehr geehrte Frau Direktorin, liebe Gäste,', '존경하는 원장님, 귀한 손님 여러분,'], ['Es ist mir eine große Freude, heute im Namen des Kurses zu sprechen.', '오늘 반을 대표해 말씀드리게 되어 정말 기뻐요.']] },
    { g: '도입', items: [['Erinnern Sie sich noch an …?', '…을 아직 기억하세요?'], ['Als ich vor zwei Jahren hier ankam, …', '2년 전 이곳에 왔을 때 …'], ['Ich verspreche Ihnen, mich kurzzufassen.', '짧게 말씀드리겠다고 약속해요.']] },
    { g: '돌아보기', items: [['Wir haben gelernt, gezweifelt und gelacht.', '우리는 배우고, 의심하고, 웃었어요.'], ['Wir haben nicht nur Grammatik gelernt, sondern auch Geduld.', '우리는 문법뿐 아니라 인내심도 배웠어요.'], ['Was bleibt, sind …', '남는 것은 …이에요.']] },
    { g: '감사하기', items: [['Unser besonderer Dank gilt unseren Lehrkräften.', '특히 선생님들께 감사드려요.'], ['Ohne Ihre Geduld stünden wir heute nicht hier.', '선생님들의 인내심이 없었다면 우리는 오늘 여기에 서 있지 못했을 거예요.']] },
    { g: '앞날과 맺음말', items: [['Heute endet ein Kurs, nicht aber das Lernen.', '오늘 끝나는 것은 수업이지 배움이 아니에요.'], ['Ich wünsche uns allen den Mut, weiterhin Fehler zu machen.', '우리 모두에게 앞으로도 실수할 용기가 있기를 바라요.'], ['Lassen Sie uns darauf anstoßen!', '이를 위해 건배해요!']] }
  ],
  uebung: [
    { t: 'mc', q: 'Unser besonderer Dank gilt ___.', o: ['unsere Lehrkräfte', 'unseren Lehrkräften', 'unserer Lehrkräfte'], a: 1, e: 'gelten + 3격이에요. 연설의 감사 인사에서 자주 써요.' },
    { t: 'fill', q: 'Erinnern Sie sich noch ___ Ihr erstes deutsches Wort?', a: ['an'], e: 'sich erinnern an + 4격이에요.' },
    { t: 'fix', q: 'Lassen Sie uns darauf anzustoßen!', a: ['Lassen Sie uns darauf anstoßen!'], e: 'lassen 뒤에는 zu 없는 원형이 와요.' },
    { t: 'fill', q: 'Ohne Ihre Geduld ___ wir heute nicht hier. (stehen, 접속법 II)', a: ['stünden', 'ständen'], e: 'stehen의 접속법 II는 stünden이나 ständen이에요. 연설에서는 würden … stehen보다 힘이 있어요.' },
    { t: 'mc', q: '귀로 듣기에 가장 좋은 문장은?', o: ['Die von uns im Laufe des Kurses in vielfältiger Weise erworbenen Kenntnisse sind bedeutend.', 'Hinsichtlich des Kenntniserwerbs ist eine Steigerung zu verzeichnen.', 'Wir haben viel gelernt. Und wir haben viel gelacht.'], a: 2, e: '연설에서는 짧은 문장과 되풀이가 긴 명사구보다 훨씬 잘 들려요.' },
    { t: 'fill', q: 'Ich verspreche Ihnen, mich ___. (짧게 말하다, sich kurzfassen, zu 부정사)', a: ['kurzzufassen'], e: 'kurzfassen은 분리동사라 zu가 가운데 들어가 kurzzufassen이에요.' }
  ],
  aufgabe: {
    lead: 'Ihr C1-Kurs ist zu Ende. Bei der Abschlussfeier halten Sie im Namen aller Teilnehmenden eine kurze Rede. Im Publikum sitzen die Schulleiterin, die Lehrkräfte, die Teilnehmenden und Gäste. Schreiben Sie den Redetext.',
    punkte: ['Begrüßen Sie das Publikum und wecken Sie Interesse.', 'Blicken Sie auf die gemeinsame Zeit zurück.', 'Bedanken Sie sich.', 'Schließen Sie mit einem Wunsch oder einem Blick in die Zukunft.'],
    close: 'Schreiben Sie etwa 200–260 Wörter. Denken Sie daran, dass der Text gehört und nicht gelesen wird.',
    ko: {
      lead: 'C1 수업이 끝났어요. 수료식에서 수강생 모두를 대표해 짧은 연설을 해요. 청중석에는 원장, 선생님들, 수강생들, 손님들이 앉아 있어요. 연설문을 쓰세요.',
      punkte: ['청중에게 인사하고 관심을 끄세요.', '함께한 시간을 돌아보세요.', '감사 인사를 하세요.', '바람이나 앞날에 대한 말로 맺으세요.'],
      close: '200–260단어 정도로 쓰세요. 읽는 글이 아니라 듣는 글이라는 점을 생각하세요.'
    }
  },
  check: ['청중을 순서에 맞게 불렀어요.', '질문이나 장면으로 시작했어요.', '구체적인 추억을 하나 이상 넣었어요.', '세 개씩 묶기나 되풀이를 썼어요.', '누구에게 왜 고마운지 말했어요.', '문장이 짧아서 소리 내어 읽기 좋아요.', '바람이나 앞날로 맺었어요.', '마지막에 청중이 할 일을 알려 줬어요.'],
  muster: {
    de: [
      'Sehr geehrte Frau Direktorin, liebe Lehrerinnen und Lehrer, liebe Mitlernende, liebe Gäste,',
      'erinnern Sie sich noch an Ihr erstes deutsches Wort? Meines war „Entschuldigung“. Ich habe eine Woche gebraucht, um es auszusprechen, und seitdem brauche ich es jeden Tag.',
      'Als wir vor zehn Monaten in Raum 7 zusammenkamen, waren wir vierzehn Fremde aus neun Ländern. Wir hatten wenig gemeinsam, außer der Angst vor dem Konjunktiv. Heute wissen wir: Der Konjunktiv beißt nicht. Er wäre nur gern etwas einfacher.',
      'Wir haben in dieser Zeit gelernt, gezweifelt und gelacht, oft alles in einer einzigen Stunde. Wir haben über Klimapolitik gestritten und danach zusammen Kuchen gegessen. Wir haben nicht nur eine Sprache gelernt, sondern auch einander zuzuhören. Und das ist vielleicht die schwierigste Grammatik von allen.',
      'Unser besonderer Dank gilt unseren Lehrkräften. Sie haben denselben Fehler hundertmal korrigiert und beim hundertersten Mal noch gelächelt. Ohne Ihre Geduld stünden wir heute nicht hier. Danken möchte ich auch unseren Familien, die uns zu Hause vermisst und trotzdem ermutigt haben.',
      'Heute endet ein Kurs, nicht aber das Lernen. Manche von uns beginnen ein Studium, manche eine neue Arbeit, manche ein ganz neues Leben. Ich wünsche uns allen den Mut, weiterhin Fehler zu machen. Denn wer keine Fehler macht, der spricht nicht. Und wer nicht spricht, dem hört niemand zu.',
      'Liebe Freundinnen und Freunde, wir haben es geschafft! Lassen Sie uns darauf anstoßen. Vielen Dank!'
    ],
    ko: [
      '존경하는 원장님, 선생님 여러분, 함께 공부한 여러분, 귀한 손님 여러분,',
      '처음 배운 독일어 단어를 아직 기억하세요? 제 단어는 「Entschuldigung(실례합니다)」이었어요. 이 말을 발음하는 데 일주일이 걸렸는데, 그 뒤로는 날마다 쓰고 있어요.',
      '열 달 전 7호실에 모였을 때 우리는 아홉 나라에서 온 열네 명의 낯선 사람이었어요. 접속법에 대한 두려움 말고는 닮은 점이 별로 없었어요. 이제 우리는 알아요. 접속법은 물지 않아요. 다만 조금 더 쉬웠으면 하고 바랄 뿐이에요.',
      '우리는 그동안 배우고, 의심하고, 웃었어요. 이 모든 일이 한 시간 안에 일어날 때도 많았어요. 기후 정책을 두고 다투고 나서 함께 케이크를 먹었어요. 우리는 언어뿐 아니라 서로의 말에 귀 기울이는 법도 배웠어요. 어쩌면 그것이 가장 어려운 문법일 거예요.',
      '특히 선생님들께 감사드려요. 선생님들은 같은 실수를 백 번 고쳐 주시고 백한 번째에도 미소를 지으셨어요. 선생님들의 인내심이 없었다면 우리는 오늘 여기에 서 있지 못했을 거예요. 집에서 우리를 그리워하면서도 용기를 준 가족들에게도 고마움을 전하고 싶어요.',
      '오늘 끝나는 것은 수업이지 배움이 아니에요. 누구는 대학 공부를, 누구는 새 일을, 누구는 완전히 새로운 삶을 시작해요. 우리 모두에게 앞으로도 실수할 용기가 있기를 바라요. 실수하지 않는 사람은 말하지 않는 사람이니까요. 그리고 말하지 않는 사람에게는 아무도 귀 기울이지 않으니까요.',
      '친구 여러분, 우리가 해냈어요! 이를 위해 건배해요. 감사합니다!'
    ],
    notes: [
      { de: 'erinnern Sie sich noch an Ihr erstes deutsches Wort?', ko: '질문으로 시작하면 청중이 저마다 답을 떠올리며 연설에 빠져들어요.' },
      { de: 'Der Konjunktiv beißt nicht. Er wäre nur gern etwas einfacher.', ko: '접속법에 대한 농담을 접속법 II(wäre)로 했어요. 모두가 겪은 일이라 아무도 상처받지 않아요.' },
      { de: 'gelernt, gezweifelt und gelacht', ko: '과거분사 세 개를 묶어 리듬을 만들었어요. 뒤에서도 Wir haben …을 되풀이해요.' },
      { de: 'Ohne Ihre Geduld stünden wir heute nicht hier.', ko: 'wenn 문장 대신 ohne로 조건을 나타냈어요. stünden은 stehen의 접속법 II예요.' },
      { de: 'Manche von uns …, manche …, manche …', ko: '같은 말로 세 번 시작하는 수사법이에요. 마지막에 가장 큰 말을 두어 고조시켰어요.' },
      { de: 'Und wer nicht spricht, dem hört niemand zu.', ko: 'zuhören은 3격을 받아서 dem이에요. 앞 문장의 끝(spricht nicht)을 이어받아 생각을 쌓았어요.' }
    ]
  }
},
{
  id: 'c1-20', level: 'C1', no: 20,
  title: 'Offener Brief: Die Bibliothek muss offen bleiben', titleKo: '공개서한 쓰기: 도서관 주말 폐관 반대',
  type: 'Offener Brief', typeKo: '공개서한',
  exam: '대학·시민 단체가 언론과 기관에 보내는 공개서한(Offener Brief) · 격식 편지와 논증문을 합친 유형',
  time: 45, words: [230, 290],
  intro: '대학 도서관이 비용을 줄이려고 주말에 문을 닫기로 하자 학생회 이름으로 총장에게 공개서한을 써요. 받는 사람은 한 명이지만 읽는 사람은 모두예요. 상대의 처지를 인정하면서 결과를 구체적으로 보여 주고, 실현 가능한 요구를 내놓는 연습을 해요.',
  goals: ['받는 사람과 대중을 함께 염두에 두고 써요', '상대의 사정을 인정한 뒤 결정의 결과를 보여 줘요', '요구를 분명하고 실현 가능하게 내놓아요'],
  aufbau: [
    { de: 'Titel und Anrede', ko: '제목과 부르는 말', ex: 'Offener Brief an das Präsidium / Sehr geehrter Herr Präsident,' },
    { de: 'Anlass', ko: '계기', ex: 'mit großer Sorge haben wir zur Kenntnis genommen, dass …' },
    { de: 'Verständnis', ko: '사정 인정', ex: 'Uns ist bewusst, dass die Universität sparen muss.' },
    { de: 'Folgen', ko: '결과', ex: 'Besonders hart träfe die Schließung Studierende, die unter der Woche arbeiten.' },
    { de: 'Forderungen und Alternativen', ko: '요구와 대안', ex: 'Wir fordern Sie daher auf, die Entscheidung auszusetzen.' },
    { de: 'Gesprächsangebot und Schluss', ko: '대화 제안과 마무리', ex: 'Zu einem Gespräch sind wir jederzeit bereit.' }
  ],
  tipps: [
    '공개서한은 격식 편지의 틀에 논증문의 내용을 담아요. 부르는 말과 끝인사는 편지처럼 써요.',
    '상대의 사정을 먼저 인정하면(Uns ist bewusst, dass …) 요구가 떼쓰기로 들리지 않아요.',
    '「많은 학생이 불편하다」보다 누가 어떤 상황에서 어려워지는지 한 사람의 모습이 보이게 써요.',
    '요구는 두세 개로 줄이고, 하나쯤은 비용이 적게 드는 대안을 넣어요.'
  ],
  fehler: [
    { f: 'Wir haben genommen zur Kenntnis, dass die Bibliothek schließt.', r: 'Wir haben zur Kenntnis genommen, dass die Bibliothek schließt.', e: 'zur Kenntnis nehmen은 한 덩어리예요. 과거분사 genommen이 맨 끝에 와요.' },
    { f: 'Wir fordern Sie auf, dass Sie die Entscheidung auszusetzen.', r: 'Wir fordern Sie auf, die Entscheidung auszusetzen.', e: 'auffordern 뒤에는 zu 부정사가 와요. dass 문장과 섞지 않아요.' },
    { f: 'Uns ist bewusst, die Universität sparen muss.', r: 'Uns ist bewusst, dass die Universität sparen muss.', e: '동사가 맨 끝에 있으면 접속사 dass가 필요해요.' },
    { f: 'Die Schließung würde vor allem Studierenden treffen, die arbeiten.', r: 'Die Schließung würde vor allem Studierende treffen, die arbeiten.', e: 'treffen은 4격을 받아요. 관사 없는 복수 4격은 Studierende예요.' }
  ],
  redemittel: [
    { g: '계기 밝히기', items: [['Mit großer Sorge haben wir zur Kenntnis genommen, dass …', '저희는 …라는 소식을 깊은 우려 속에 접했습니다.'], ['Wir wenden uns heute öffentlich an Sie, weil …', '저희가 오늘 공개적으로 말씀드리는 까닭은 …입니다.']] },
    { g: '사정 인정하기', items: [['Uns ist bewusst, dass die Universität sparen muss.', '대학이 비용을 줄여야 한다는 것을 저희도 잘 알고 있습니다.'], ['Wir verkennen nicht, dass …', '저희도 …라는 점을 모르지 않습니다.'], ['Umso wichtiger ist es, …', '그럴수록 더욱 중요한 것은 …입니다.']] },
    { g: '결과 보여 주기', items: [['Besonders hart träfe die Schließung Studierende, die …', '폐관은 특히 …한 학생들에게 큰 타격이 될 것입니다.'], ['Für sie ist die Bibliothek weit mehr als ein Ort voller Bücher.', '그들에게 도서관은 책으로 가득한 장소를 훨씬 넘어섭니다.'], ['Wer am falschen Ende spart, zahlt später doppelt.', '엉뚱한 곳에서 아끼면 나중에 두 배로 치르게 됩니다.']] },
    { g: '요구하기', items: [['Wir fordern Sie daher auf, die Entscheidung auszusetzen.', '그러므로 결정을 보류해 주실 것을 요구합니다.'], ['Darüber hinaus schlagen wir vor, …', '나아가 …을 제안합니다.'], ['Wir erwarten, dass die Studierenden künftig einbezogen werden.', '앞으로는 학생들도 논의에 참여하게 해 주실 것을 기대합니다.']] },
    { g: '대화 제안과 마무리', items: [['Zu einem Gespräch sind wir jederzeit bereit.', '저희는 언제든 대화할 준비가 되어 있습니다.'], ['Im Namen von über 1.200 Unterzeichnenden', '1,200명이 넘는 서명자를 대표하여']] }
  ],
  uebung: [
    { t: 'fill', q: 'Wir haben zur ___ genommen, dass die Bibliothek sonntags schließt.', a: ['Kenntnis'], e: 'zur Kenntnis nehmen = 알게 되다, 접하다. 격식 글에서 쓰는 굳은 표현이에요.' },
    { t: 'fix', q: 'Wir fordern Sie auf, dass Sie die Entscheidung auszusetzen.', a: ['Wir fordern Sie auf, die Entscheidung auszusetzen.'], e: 'auffordern + zu 부정사예요. dass Sie를 빼야 해요.' },
    { t: 'mc', q: '상대의 사정을 인정하며 반론으로 넘어가는 문장은?', o: ['Ihre finanziellen Probleme interessieren uns nicht.', 'Uns ist bewusst, dass gespart werden muss. Umso wichtiger ist es, klug zu sparen.', 'Sie haben recht, die Bibliothek ist zu teuer.'], a: 1, e: '사정을 인정하고 umso wichtiger로 내 논점으로 이어요.' },
    { t: 'fill', q: 'Besonders hart ___ die Schließung Berufstätige. (treffen, 접속법 II)', a: ['träfe'], e: 'treffen – traf → träfe예요. würde … treffen과 같은 뜻이고 더 간결해요.' },
    { t: 'mc', q: '공개서한의 요구로 가장 알맞은 것은?', o: ['Machen Sie endlich etwas!', 'Vielleicht könnte man mal über alles reden.', 'Wir fordern Sie auf, die Entscheidung bis zum Semesterende auszusetzen.'], a: 2, e: '무엇을 언제까지 해야 하는지 분명해서 상대가 답할 수밖에 없어요.' },
    { t: 'fill', q: 'Zu einem Gespräch sind wir jederzeit ___. (준비된)', a: ['bereit'], e: 'zu etwas bereit sein = …할 준비가 되어 있다예요.' }
  ],
  aufgabe: {
    lead: 'Ihre Universität will Geld sparen und deshalb die Zentralbibliothek ab dem nächsten Semester am Wochenende schließen. Sie sind Mitglied der Studierendenvertretung. Schreiben Sie einen offenen Brief an den Präsidenten der Universität, der auch in der Lokalzeitung erscheinen soll.',
    punkte: ['Nennen Sie den Anlass Ihres Briefes.', 'Zeigen Sie Verständnis für die Lage der Universität.', 'Beschreiben Sie die Folgen der Schließung.', 'Formulieren Sie Forderungen und schlagen Sie Alternativen vor.'],
    close: 'Schreiben Sie etwa 230–290 Wörter.',
    ko: {
      lead: '대학이 비용을 줄이려고 다음 학기부터 주말에 중앙 도서관 문을 닫으려고 해요. 여러분은 학생회 소속이에요. 대학 총장에게 보내고 지역 신문에도 실을 공개서한을 쓰세요.',
      punkte: ['편지를 쓰는 계기를 밝히세요.', '대학의 사정을 이해한다는 것을 보여 주세요.', '폐관의 결과를 쓰세요.', '요구를 밝히고 대안을 제안하세요.'],
      close: '230–290단어 정도로 쓰세요.'
    }
  },
  check: ['제목에 공개서한이라는 것과 주제를 밝혔어요.', '계기를 첫 문단에 썼어요.', '대학의 사정을 인정했어요.', '누가 어떤 어려움을 겪는지 구체적으로 썼어요.', '요구가 분명하고 기한이 있어요.', '비용이 적게 드는 대안을 제시했어요.', '대화를 제안하며 정중하게 끝냈어요.', '230단어 이상 썼어요.'],
  muster: {
    de: [
      'Offener Brief: Die Bibliothek muss am Wochenende offen bleiben',
      'Sehr geehrter Herr Präsident,',
      'mit großer Sorge haben wir zur Kenntnis genommen, dass die Zentralbibliothek ab dem kommenden Semester samstags und sonntags geschlossen bleiben soll. Wir wenden uns öffentlich an Sie, weil diese Entscheidung ohne Beteiligung der Studierenden gefallen ist und weit über den Campus hinaus Folgen hätte.',
      'Uns ist bewusst, dass die Universität sparen muss. Gestiegene Energiekosten und sinkende Zuschüsse lassen sich nicht wegdiskutieren. Umso wichtiger ist es jedoch, nicht dort zu kürzen, wo der Schaden am größten ist.',
      'Besonders hart träfe die Schließung diejenigen, die unter der Woche arbeiten, Kinder betreuen oder in kleinen, lauten Wohnungen leben. Für sie ist die Bibliothek weit mehr als ein Ort voller Bücher: Sie ist der einzige ruhige Arbeitsplatz, den sie haben. Wer sich ein eigenes Arbeitszimmer leisten kann, wird die Schließung kaum bemerken. Alle anderen verlieren zwei von sieben Lerntagen. Eine Sparmaßnahme, die soziale Ungleichheit verstärkt, widerspricht dem Leitbild unserer Universität.',
      'Wir fordern Sie daher auf, die Entscheidung bis zum Ende des Semesters auszusetzen und die Studierenden in die weiteren Beratungen einzubeziehen. Darüber hinaus schlagen wir zwei Alternativen vor: Erstens könnte am Wochenende nur das Erdgeschoss geöffnet und beheizt werden. Zweitens ließen sich die Personalkosten senken, wenn studentische Hilfskräfte die Aufsicht übernähmen.',
      'Mehr als 1.200 Studierende haben diesen Brief innerhalb einer Woche unterzeichnet. Zu einem Gespräch sind wir jederzeit bereit. Lassen Sie uns gemeinsam eine Lösung finden, die den Haushalt entlastet, ohne Türen zu schließen.',
      'Mit freundlichen Grüßen\nChaewon Moon\nfür die Studierendenvertretung'
    ],
    ko: [
      '공개서한: 도서관은 주말에도 열려 있어야 합니다',
      '총장님께,',
      '저희는 중앙 도서관이 다음 학기부터 토요일과 일요일에 문을 닫을 예정이라는 소식을 깊은 우려 속에 접했습니다. 저희가 공개적으로 말씀드리는 까닭은, 이 결정이 학생들의 참여 없이 내려졌고 그 영향이 캠퍼스를 훨씬 넘어설 것이기 때문입니다.',
      '대학이 비용을 줄여야 한다는 것을 저희도 잘 알고 있습니다. 오른 에너지 비용과 줄어드는 지원금은 부정할 수 없는 현실입니다. 그러나 그럴수록 피해가 가장 큰 곳을 줄이지 않는 것이 더욱 중요합니다.',
      '폐관은 특히 평일에 일하거나, 아이를 돌보거나, 좁고 시끄러운 집에 사는 학생들에게 큰 타격이 될 것입니다. 그들에게 도서관은 책으로 가득한 장소를 훨씬 넘어섭니다. 그들이 가진 단 하나의 조용한 공부 자리입니다. 자기 서재를 가질 형편이 되는 사람은 폐관을 거의 느끼지 못할 것입니다. 나머지 모두는 일주일의 이레 가운데 이틀을 잃습니다. 사회적 불평등을 키우는 절약은 우리 대학의 이념에 어긋납니다.',
      '그러므로 학기 말까지 결정을 보류하고 앞으로의 논의에 학생들을 참여시켜 주실 것을 요구합니다. 나아가 두 가지 대안을 제안합니다. 첫째, 주말에는 1층만 열고 난방할 수 있을 것입니다. 둘째, 학생 조교가 관리를 맡는다면 인건비를 줄일 수 있을 것입니다.',
      '1,200명이 넘는 학생이 일주일 만에 이 편지에 서명했습니다. 저희는 언제든 대화할 준비가 되어 있습니다. 문을 닫지 않고도 예산 부담을 더는 해결책을 함께 찾아 주십시오.',
      '안녕히 계십시오.\n문채원\n학생회를 대표하여'
    ],
    notes: [
      { de: '… geschlossen bleiben soll', ko: 'sollen으로 남이 정한 계획을 옮겼어요. 아직 바꿀 수 있다는 느낌도 남아요.' },
      { de: 'lassen sich nicht wegdiskutieren', ko: 'wegdiskutieren은 말로 없는 셈 치다라는 뜻이에요. 상대의 사정을 솔직하게 인정했어요.' },
      { de: 'Besonders hart träfe die Schließung diejenigen, die …', ko: 'diejenigen, die …로 대상을 정확히 짚고 접속법 II träfe로 앞으로의 결과를 그렸어요.' },
      { de: 'Alle anderen verlieren zwei von sieben Lerntagen.', ko: '긴 문장 사이에 짧은 문장을 넣어 숫자의 무게가 느껴지게 했어요.' },
      { de: 'Zweitens ließen sich die Personalkosten senken, wenn …', ko: 'ließen sich와 übernähmen 모두 접속법 II예요. 대안을 현실적인 가능성으로 내놓았어요.' },
      { de: '…, die den Haushalt entlastet, ohne Türen zu schließen', ko: '도서관 문을 닫는다는 말을 비유로 되살려 기억에 남는 마무리를 만들었어요.' }
    ]
  }
}
];
