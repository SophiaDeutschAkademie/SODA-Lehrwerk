# -*- coding: utf-8 -*-
"""SODA SATZWERKSTATT 배우는 순서와 쓰임: tools/build.py가 읽어 data.js에 넣습니다(문장은 saetze.txt, 뜻은 bedeutung.txt, 까닭은 warum.txt, 보기는 beispiele.txt).

   ORDER   배우는 순서(레벨마다). 많이 쓰는 구조를 앞에, 바탕이 되는 문형(PRE)을 먼저. 「다음 문형」과 문형 화면의 앞뒤 링크가 이 순서를 씁니다.
   PRE     먼저 익혀 두면 좋은 문형. ORDER에서 반드시 앞에 와야 합니다(build.py가 검사).
   GLOSS   제시어(연결어 · 전치사 · 부사 · 표현)의 뜻. 문제에서 제시어 옆에, 문형 화면에서는 표로 나옵니다.
   MIX     섞어 풀 때의 과제: 문형 이름과 구조가 드러나지 않는 말로. (과제, 덧붙이는 제시어) — 덧붙이는 제시어는 문항에 제시어가 없을 때만 씀.
           뜻이 기본 문장과 같거나(brauchen · passiv …) 다른 구조로도 같은 뜻이 되는 문형(rel · part …)은 열쇠가 될 말을 제시어로 줍니다.
   CHOOSE  섞어 풀 때 연결어를 주지 않고 뜻을 보고 고르게 하는 문형과 후보. NOPAIR의 짝은 뜻이 겹쳐 함께 내지 않습니다.
   GROUPS  쓰임 묶음: 쓰임이 비슷해서 헷갈리는 구조를 견주고 섞어 푸는 묶음. 문형마다 (열쇠, 제시어 · 문항 번호로 거르기 또는 None, 언제 쓰는지, 견주어 볼 문항의 기본 문장 번호).
   TEXTS   쓰기 훈련(../schreibtraining) 챕터마다 도움이 되는 문형. 챕터의 목표(goals)에 나오는 구조를 먼저 넣었습니다.
   CODES   틀린 까닭의 갈래(warum.txt와 engine.js diagnose가 함께 씀)."""

ORDER = {
    'A1': 'sein akk frage wie kein inv zeit lokal moechte kmd trenn null gern oft imp',
    'A2': 'klammer sub adv dat nicht ort zeit2 objsatz komp refl es mir bitte soll angabe datakk mitte wasf vonbis klprap infv satzadv adjadv',
    'B1': 'sub2 vorn zuinf umzu esist futur rel wdass prap pfrage dapro akkprap passiv zustand wenn2 wunsch nomen paar relprap relw adjprap brauchen lassen sodass zutun genug je vergl fokus partikel akkadj als infnom adjnom',
    'B2': 'nsverb sub3 adv2 kurz dadass wenn3 haette odass part wasrel einer betr indir lassen2 adjzu vermut v1 fvg alsob zuum scheinen jenach appos wer bekom partadv postp zirkum',
    'C1': 'kurz2 nomdass verbal sub4 umformen genprap partsatz gerundiv insof gen soauch oboder seidenn modzu was platz',
}

PRE = {
    'kmd': 'moechte', 'klammer': 'kmd trenn', 'ort': 'lokal', 'zeit2': 'zeit', 'wie': 'frage', 'wasf': 'frage', 'mir': 'dat', 'soll': 'kmd objsatz',
    'partsatz': 'partadv sub2', 'oboder': 'objsatz', 'insof': 'sub2', 'modzu': 'brauchen', 'sub4': 'sub3', 'seidenn': 'v1',
    'adv2': 'adv', 'wenn3': 'wenn2', 'haette': 'wunsch', 'odass': 'umzu sub3', 'wasrel': 'relw pfrage', 'betr': 'vorn', 'adjzu': 'esist', 'bekom': 'passiv', 'jenach': 'objsatz vorn',
    'futur': 'kmd', 'wdass': 'moechte objsatz', 'zustand': 'passiv', 'relw': 'rel', 'zutun': 'zuinf', 'genug': 'umzu', 'je': 'vorn komp', 'vergl': 'komp', 'fokus': 'oft',
    'sub2': 'sub', 'vorn': 'sub', 'objsatz': 'sub', 'soauch': 'sub',
    'umzu': 'zuinf', 'esist': 'zuinf', 'brauchen': 'zuinf', 'scheinen': 'zuinf', 'umformen': 'zuinf',
    'relprap': 'rel prap', 'pfrage': 'prap', 'dapro': 'prap', 'akkprap': 'prap', 'dadass': 'dapro objsatz',
    'wunsch': 'wenn2', 'alsob': 'wenn2', 'v1': 'wenn2', 'part': 'rel nomen', 'gerundiv': 'part lassen2',
    'kurz': 'sub2', 'kurz2': 'kurz', 'verbal': 'kurz', 'genprap': 'kurz', 'nomdass': 'kurz2',
    'lassen2': 'passiv', 'indir': 'objsatz', 'appos': 'rel', 'wer': 'rel', 'was': 'rel', 'partadv': 'part',
    'zuum': 'umzu', 'sodass': 'sub2', 'sub3': 'sub2', 'nsverb': 'sub2 klammer', 'klprap': 'klammer', 'mitte': 'datakk',
}

GLOSS = {
    'null': {'aber': '하지만', 'denn': '왜냐하면 ~거든요', 'und': '그리고', 'oder': '아니면', 'sondern': '~이 아니라'},
    'adv': {'dann': '그다음에', 'außerdem': '게다가', 'sonst': '안 그러면', 'danach': '그 뒤에', 'trotzdem': '그래도', 'deshalb': '그래서'},
    'sub': {'weil': '~해서', 'wenn': '~하면', 'obwohl': '~하는데도'},
    'sub2': {'als': '~했을 때 (지난 일)', 'bevor': '~하기 전에', 'nachdem': '~한 뒤에', 'während': '~하는 동안', 'damit': '~하도록', 'falls': '혹시 ~하면'},
    'sub3': {'indem': '~함으로써', 'sobald': '~하자마자', 'solange': '~하는 동안은', 'bis': '~할 때까지', 'sodass': '그 결과 ~', 'während': '~하는 반면'},
    'vorn': {'da': '~하기 때문에', 'weil': '~해서', 'obwohl': '~하는데도', 'wenn': '~하면', 'als': '~했을 때 (지난 일)', 'bevor': '~하기 전에', 'während': '~하는 동안', 'falls': '혹시 ~하면', 'seit': '~한 뒤로'},
    'sub4': {'zumal': '게다가 ~하니까', 'ehe': '~하기 전에', 'sofern': '~한다면', 'wohingegen': '~하는 반면', 'wenngleich': '비록 ~하지만'},
    'modzu': {'wissen': '~할 줄 알다', 'pflegen': '~하곤 하다', 'drohen': '~할 위험이 있다', 'vermögen': '~할 수 있다'},
    'seidenn': {'es sei denn': '~하지 않는 한', 'geschweige denn': '~은커녕'},
    'adv2': {'dennoch': '그럼에도', 'folglich': '따라서', 'allerdings': '다만', 'stattdessen': '그 대신', 'dagegen': '반면에', 'inzwischen': '그사이에', 'schließlich': '어쨌든 ~이니까'},
    'odass': {'ohne dass': '~하지 않은 채', 'anstatt dass': '~하는 대신', 'dadurch, dass': '~함으로써'},
    'haette': {'sollen': '~했어야 했다', 'können': '~할 수도 있었다', 'müssen': '꼭 ~해야 했다', 'dürfen': '부정문에서 「~하면 안 됐다」'},
    'relw': {'wo': '~하는 곳', 'was': '~하는 것'},
    'umzu': {'um … zu': '~하려고', 'ohne … zu': '~하지 않고', 'statt … zu': '~하는 대신'},
    'kurz': {'wegen': '~ 때문에', 'trotz': '~에도 불구하고', 'bei': '~할 때 · ~할 경우', 'nach': '~ 뒤에', 'vor': '~ 전에', 'während': '~ 동안', 'als + Nomen': '~일 때', 'mit': '~ 나이에'},
    'kurz2': {'laut': '~에 따르면', 'wegen': '~ 때문에', 'trotz': '~에도 불구하고', 'nach': '~ 뒤에', 'vor': '~ 전에', 'bei': '~할 때', 'zu': '~하기 위해', 'durch': '~을 통해', 'seit': '~ 뒤로', 'während': '~ 동안'},
    'verbal': {'weil': '~해서', 'obwohl': '~하는데도', 'nachdem': '~한 뒤에', 'bevor': '~하기 전에', 'wenn': '~하면', 'während': '~하는 동안', 'um … zu': '~하려고', 'indem': '~함으로써', 'seit': '~한 뒤로', 'bis': '~할 때까지', 'als': '~했을 때'},
    'paar': {'nicht nur … sondern auch': '~뿐 아니라 ~도', 'sowohl … als auch': '~도 ~도', 'weder … noch': '~도 ~도 아니다', 'entweder … oder': '~이나 ~, 둘 중 하나', 'zwar … aber': '~이기는 하지만'},
    'partikel': {'doch': '권하거나 다시 짚기', 'doch einfach': '「그냥 ~하지 그래」', 'doch mal': '가볍게 권하기', 'denn': '질문에 궁금함 더하기', 'ja': '놀람 · 서로 아는 일', 'mal': '「좀」, 가볍게', 'eigentlich': '「그런데」, 화제 꺼내기', 'eben': '「그냥 그런 거야」'},
    'oft': {'immer': '늘', 'meistens': '대체로', 'oft': '자주', 'manchmal': '가끔', 'selten': '드물게', 'nie': '전혀 ~하지 않다', 'jeden Sonntag': '일요일마다'},
    'satzadv': {'hoffentlich': '~하면 좋겠다', 'vielleicht': '어쩌면', 'leider': '아쉽게도', 'bestimmt': '틀림없이', 'wahrscheinlich': '아마', 'wahrscheinlich nicht': '아마 ~하지 않을 것이다', 'zum Glück': '다행히',
                'natürlich': '당연히', 'angeblich': '~라고들 한다', 'vermutlich': '아마', 'sicher': '분명히'},
    'vermut': {'müssen': '틀림없이 ~일 것이다', 'dürfte': '아마 ~일 것이다', 'können': '~일 수 있다', 'könnte': '~일 수도 있다', 'nicht können': '~일 리 없다', 'sollen': '~라고 한다 (들은 말)', 'wollen': '~라고 주장하다'},
    'dat': {'gefallen': '마음에 들다', 'gehören': '~의 것이다', 'schmecken': '맛이 있다', 'wehtun': '아프다', 'fehlen': '없다 · 그립다', 'helfen': '돕다'},
    'gen': {'bedürfen': '~이 필요하다', 'sich bedienen': '~을 쓰다', 'sich erfreuen · große Beliebtheit': '큰 인기를 누리다', 'sich enthalten · ein Kommentar': '말을 아끼다', 'gedenken': '~을 기리다',
            'beschuldigen': '~에게 ~의 혐의를 두다', 'verdächtigen · der Betrug': '~에게 사기 혐의를 두다'},
    'fvg': {'eine Entscheidung treffen': '결정을 내리다', 'eine Frage stellen': '질문을 하다', 'in Frage kommen': '고려할 만하다', 'Abschied nehmen': '작별하다', 'Kritik üben an': '~을 비판하다', 'zur Verfügung stehen': '쓸 수 있게 있다',
            'Rücksicht nehmen auf': '~을 배려하다', 'eine wichtige Rolle spielen': '중요한 역할을 하다', 'Hilfe leisten': '도움을 주다', 'Maßnahmen ergreifen': '조치를 취하다', 'einen Antrag stellen auf': '~을 신청하다', 'auf Interesse stoßen': '관심을 끌다',
            'ein Gespräch führen': '이야기를 나누다', 'ein Versprechen geben': '약속을 하다', 'Bezug nehmen auf': '~에 관해 말하다', 'großen Eindruck machen auf': '~에게 깊은 인상을 남기다'},
    'umformen': {'gezwungen sein': '~할 수밖에 없다', 'in der Lage sein': '~할 수 있다', 'nicht in der Lage sein': '~할 수 없다', 'nicht imstande sein': '~할 수 없다', 'verboten sein': '금지되어 있다', 'erlaubt sein': '허용되어 있다',
                 'die Absicht haben': '~할 생각이다', 'beabsichtigen': '~할 생각이다', 'den Wunsch haben': '~하고 싶어 하다', 'verpflichtet sein': '~할 의무가 있다', 'berechtigt sein': '~할 권리가 있다', 'notwendig sein': '~할 필요가 있다',
                 'es gilt': '~해야 한다', 'sich weigern': '~하기를 거부하다', 'die Möglichkeit haben': '~할 수 있다'},
}

A_K = '이 뜻이 되게 문장을 바꿔 쓰세요.'
A_1 = '이 뜻의 한 문장으로 쓰세요.'
A_C = '표시한 말을 써서 이 뜻의 문장을 쓰세요.'
A_IN = '표시한 말을 넣어 이 뜻의 문장을 쓰세요.'
A_FIRST = '표시한 말로 시작해 다시 쓰세요.'
A_PICK = '알맞은 연결어를 골라 이 뜻의 문장으로 이으세요.'

MIX = {
    'dat': (A_C,), 'datakk': (A_IN,), 'brauchen': (A_C, 'brauchen'), 'scheinen': (A_C, 'scheinen'), 'gen': (A_C,),
    'inv': (A_FIRST,), 'frage': ('이 뜻의 질문으로 바꿔 쓰세요.',), 'imp': ('이 뜻의 문장으로 바꿔 쓰세요.',), 'kein': (A_K,), 'klammer': (A_C,), 'mitte': ('표시한 말을 바꿔 다시 쓰세요.',),
    'nicht': (A_K,), 'vergl': (A_IN,), 'nsverb': ('표시한 말에 이어 이 뜻의 문장을 쓰세요.',), 'platz': (A_FIRST,),
    'oft': (A_IN,), 'angabe': (A_IN,), 'partikel': (A_IN,), 'nomen': (A_IN,), 'objsatz': (A_C, 'dass'), 'zuinf': (A_C, 'zu + 원형'), 'rel': (A_C, '관계대명사'), 'appos': (A_C, '동격'), 'part': (A_C, '분사'),
    'indir': (A_C, '접속법 I'), 'gerundiv': (A_C, 'zu + 현재분사'),
    'null': (A_C,), 'adv': (A_C,), 'sub': (A_C,), 'sub2': (A_C,), 'sub3': (A_C,), 'vorn': ('표시한 말로 시작해 이 뜻의 문장을 쓰세요.',), 'umzu': (A_C,), 'kurz': (A_C,), 'kurz2': (A_C,),
    'moechte': (A_C, 'möchte'), 'bitte': (A_C,), 'sodass': (A_1,), 'zuum': (A_1,), 'je': (A_1,), 'paar': (A_C,), 'einer': (A_1,), 'wenn2': (A_1,), 'wunsch': ('이 뜻의 문장으로 바람을 말하세요.',), 'v1': (A_C,),
    'passiv': (A_C, 'werden'), 'lassen2': (A_C,), 'wer': (A_C, 'Wer …'), 'soauch': (A_C, 'so … auch'), 'was': ('표시한 말을 강조해서 쓰세요.',),
    'gern': (A_C,), 'adjadv': (A_C,), 'satzadv': (A_C,), 'infnom': (A_C,), 'adjnom': (A_C, '형용사 → 명사'), 'partadv': (A_C, '분사'), 'fvg': (A_C,), 'vermut': (A_C,), 'verbal': (A_C,), 'umformen': (A_C,), 'nomdass': (A_C,),
    'partsatz': (A_C, '분사구문'), 'oboder': (A_1,), 'insof': (A_C, 'insofern'), 'modzu': (A_C,), 'sub4': (A_C,), 'seidenn': (A_C,),
    'adv2': (A_C,), 'odass': (A_C,), 'wenn3': (A_1,), 'haette': (A_C,), 'wasrel': (A_C, 'was · wo(r) + 전치사'), 'bekom': (A_C, 'bekommen'), 'adjzu': ('대상을 주어로 해서 이 뜻의 문장을 쓰세요.',), 'betr': ('표시한 말을 화제로 먼저 꺼내 이 뜻의 문장을 쓰세요.',),
    'relw': (A_C,), 'wdass': ('표시한 말로 시작해 이 뜻의 문장을 쓰세요.',), 'genug': (A_1,), 'zustand': (A_C, 'sein + 과거분사'), 'futur': (A_C, 'werden'),
    'komp': (A_C,), 'soll': (A_C, 'sollen'), 'wasf': ('표시한 부분을 묻는 질문으로 쓰세요.',),
    'klprap': (A_IN,), 'wie': ('표시한 부분을 묻는 질문으로 쓰세요.',), 'pfrage': ('표시한 부분을 묻는 질문으로 쓰세요.',), 'dapro': ('표시한 말을 대명사로 바꿔 쓰세요.',), 'relprap': (A_C, '관계대명사'),
}
HIDE_CUE = {'frage'}   # 섞어 풀 때 제시어(질문의 종류)를 보이지 않는 문형: 뜻을 보고 고름

CHOOSE = {'null': A_PICK, 'adv': A_PICK, 'adv2': A_PICK, 'sub4': A_PICK, 'sub': A_PICK, 'sub2': A_PICK, 'sub3': A_PICK, 'vorn': '알맞은 연결어로 시작해 이 뜻의 문장으로 이으세요.'}
NOPAIR = [('wenn', 'falls'), ('da', 'weil'), ('dann', 'danach'), ('aber', 'sondern'), ('während', 'wenn'), ('während', 'solange'), ('während', 'als'), ('und', 'aber'), ('außerdem', 'dann'), ('außerdem', 'danach'), ('sodass', 'bis'),
          ('dennoch', 'allerdings'), ('dennoch', 'dagegen'), ('allerdings', 'dagegen'), ('inzwischen', 'dagegen'), ('folglich', 'schließlich'), ('stattdessen', 'dagegen'), ('wohingegen', 'wenngleich')]
# 먼저 짝지어 낼 헷갈리는 연결어(있으면 후보에 넣음)
RIVAL = {'weil': 'obwohl', 'obwohl': 'weil', 'da': 'obwohl', 'deshalb': 'trotzdem', 'trotzdem': 'deshalb', 'denn': 'aber', 'aber': 'denn', 'bevor': 'nachdem', 'nachdem': 'bevor', 'als': 'wenn', 'wenn': 'als',
         'damit': 'falls', 'falls': 'damit', 'während': 'bevor', 'sobald': 'solange', 'solange': 'sobald', 'bis': 'sobald', 'indem': 'solange', 'sodass': 'indem', 'seit': 'als', 'sonst': 'deshalb', 'dann': 'sonst', 'danach': 'trotzdem',
         'außerdem': 'trotzdem', 'und': 'denn', 'oder': 'denn', 'sondern': 'denn',
         'dennoch': 'folglich', 'folglich': 'dennoch', 'allerdings': 'folglich', 'stattdessen': 'schließlich', 'dagegen': 'folglich', 'inzwischen': 'folglich', 'schließlich': 'stattdessen',
         'zumal': 'wenngleich', 'wenngleich': 'zumal', 'ehe': 'zumal', 'sofern': 'ehe', 'wohingegen': 'zumal'}

GROUPS = [
    {'k': 'grund', 'ko': '이유 말하기', 'sub': '~해서 · ~하기 때문에 · 그래서', 'm': [
        ('null', ['denn'], '말과 글에 두루 써요. 뒤 문장의 순서는 그대로예요.', 'gr01'),
        ('sub', ['weil'], '가장 흔해요. 동사가 맨 끝으로 가요.', 'gr01'),
        ('adv', ['deshalb'], '이유가 앞, 결과가 뒤예요. 바로 뒤가 동사예요.', 'gr01'),
        ('vorn', ['da', 'weil'], '이유를 앞에 둘 때 써요. 쉼표 뒤가 동사예요.', 'gr01'),
        ('kurz', ['wegen'], '이유를 명사로 줄인 글말이에요.', 'gr01'),
        ('kurz2', ['wegen'], '글에서 절 하나를 명사구로 줄여요.', 'no11'),
        ('genprap', ['gp01', 'gp03', 'gp13', 'gp16'], '격식 있는 글에서 써요. 뒤는 2격이에요.', 'gp01'),
        ('adv2', ['folglich'], '글에서 「따라서」로 결과를 이어요. 바로 뒤가 동사예요.', 'gr03'),
        ('sub4', ['zumal'], '앞의 이유에 이유를 하나 더 보태요.', 'sf01')]},
    {'k': 'gegen', 'ko': '양보하기', 'sub': '~하는데도 · 그래도 · 아무리 ~해도', 'm': [
        ('adv', ['trotzdem'], '문장을 끝내고 「그래도」로 이어요. 바로 뒤가 동사예요.', 'ge01'),
        ('sub', ['obwohl'], '「~하는데도」예요. 동사가 맨 끝으로 가요.', 'ge01'),
        ('vorn', ['obwohl'], 'obwohl 문장이 앞에 오면 쉼표 뒤가 동사예요.', 'vo03'),
        ('paar', ['zwar … aber'], '한 면을 인정하고 뒤집어 말해요.', 'ge01'),
        ('kurz', ['trotz'], '양보를 명사로 줄인 글말이에요.', 'ge01'),
        ('kurz2', ['trotz'], '글에서 절 하나를 명사구로 줄여요.', 'no02'),
        ('soauch', None, '「아무리 ~해도」로 강하게 말해요.', 'ge02'),
        ('adv2', ['dennoch'], '글에서 「그럼에도」로 이어요. 바로 뒤가 동사예요.', 'ge05'),
        ('sub4', ['wenngleich'], '글에서 「비록 ~하지만」으로 한발 물러서요.', 'sf09')]},
    {'k': 'ziel', 'ko': '목적 말하기', 'sub': '~하려고 · ~하도록', 'm': [
        ('umzu', ['um … zu'], '두 문장의 주어가 같을 때 써요.', 'zw02'),
        ('sub2', ['damit'], '두 문장의 주어가 다를 때 써요.', 'zw07'),
        ('infnom', ['zum'], '동사를 명사로 바꿔 짧게 말해요.', 'nf08'),
        ('kurz2', ['zu'], '글에서 zu + 명사로 줄여요.', 'no06')]},
    {'k': 'falls', 'ko': '조건과 가정', 'sub': '~하면 · 혹시 ~하면 · ~라면', 'm': [
        ('sub', ['wenn'], '실제로 일어날 수 있는 조건이에요.', 'be01'),
        ('sub2', ['falls'], '일어날지 모르는 조건이에요.', 'be01'),
        ('vorn', ['wenn', 'falls'], '조건을 앞에 두면 쉼표 뒤가 동사예요.', 'vo02'),
        ('wenn2', None, '사실과 다른 가정이에요. 동사 꼴이 바뀌어요.', 'ir01'),
        ('v1', None, '접속사 없이 동사로 시작하는 글말이에요.', 'be01'),
        ('kurz', ['bei'], '조건을 명사로 줄여요.', 'be01'),
        ('wer', None, '「~하는 사람은 누구나」예요.', 'we01'),
        ('wenn3', None, '지난 일을 반대로 가정해요. 과거분사가 함께 와요.', 'ir06'),
        ('sub4', ['sofern'], '글에서 「~한다면」으로 조건을 달아요.', 'sf05')]},
    {'k': 'wann', 'ko': '때 말하기', 'sub': '~할 때 · ~하기 전에 · ~한 뒤에', 'm': [
        ('sub2', ['als', 'bevor', 'nachdem', 'während'], '때를 문장으로 말해요. 동사가 맨 끝이에요.', 'ze05'),
        ('vorn', ['als', 'bevor', 'während', 'seit'], '때를 앞에 두면 쉼표 뒤가 동사예요.', 'vo05'),
        ('infnom', ['beim'], '짧은 동작은 beim + 명사로 말해요.', 'nf02'),
        ('sub3', ['sobald', 'solange', 'bis'], '~하자마자 · ~하는 동안은 · ~할 때까지.', 'sc02'),
        ('kurz', ['nach', 'vor', 'während', 'als + Nomen', 'mit'], '때를 전치사 + 명사로 줄여요.', 'ze05b'),
        ('kurz2', ['nach', 'vor', 'seit', 'während'], '글에서 절 하나를 명사구로 줄여요.', 'no03'),
        ('zeit', None, '시각 · 요일 · 달을 전치사로 말해요.', 'zt01'),
        ('zeit2', None, '~ 전에 · ~ 전부터 · ~ 뒤에를 전치사로 말해요.', 'zd01'),
        ('vonbis', ['vn01', 'vn05', 'vn06', 'vn08', 'vn10', 'vn11', 'vn12', 'vn13', 'vn15'], '시작하는 때와 끝나는 때를 짝으로 말해요.', 'vn01'),
        ('sub4', ['ehe'], '글에서 「~하기 전에」로 써요.', 'sf03')]},
    {'k': 'dass', 'ko': '말과 생각 옮기기', 'sub': '~라고 · ~인지 · ~하는 것을', 'm': [
        ('objsatz', None, '들은 말 · 생각 · 질문을 dass · ob · 의문사로 이어요.', 're01'),
        ('zuinf', None, '두 문장의 주어가 같으면 zu + 원형으로 줄여요.', 'in02'),
        ('nsverb', None, '동사가 둘이면 활용된 동사가 맨 끝이에요.', 'nv01'),
        ('dadass', None, '전치사가 필요한 동사는 da(r)-를 두고 이어요.', 'dd01'),
        ('indir', None, '글에서 남의 말을 옮길 때 접속법 I 꼴을 써요.', 'id01'),
        ('nomdass', None, 'dass 문장을 명사구로 줄인 글말이에요.', 'nd01'),
        ('soll', None, '시키는 말을 전할 때는 sollen + 원형이에요.', 'so01'),
        ('wdass', None, '남이 해 주기를 바랄 때도 dass 문장으로 말해요.', 'wd01')]},
    {'k': 'welch', 'ko': '명사 꾸미기', 'sub': '어떤 사람 · 어떤 물건인지', 'm': [
        ('nomen', None, '짧은 꾸밈은 형용사 · 전치사구 · 2격이에요.', 'nm04'),
        ('rel', None, '문장으로 꾸밀 때는 명사 바로 뒤에 관계문을 써요.', 'at02'),
        ('relprap', None, '전치사가 필요하면 관계대명사 앞에 둬요.', 'rp01'),
        ('appos', None, '누구인지 · 무엇인지 쉼표로 덧붙여요.', 'ap03'),
        ('part', None, '관계문을 명사 앞으로 줄인 글말이에요.', 'at02'),
        ('gerundiv', None, '「~해야 하는」을 명사 앞에 둔 글말이에요.', 'gd01'),
        ('relw', None, '장소는 wo, alles · etwas 뒤에는 was 꼴로 이어요.', 'rw01'),
        ('wasrel', None, '명사가 아니라 앞 문장 전체에 한마디 덧붙여요.', 'wr01')]},
    {'k': 'nein', 'ko': '부정하기', 'sub': 'kein · nicht · weder … noch', 'm': [
        ('kein', None, '관사가 없거나 부정관사가 있는 명사를 부정해요.', 'nk02'),
        ('nicht', None, '그 밖의 문장을 부정해요. 자리가 중요해요.', 'ni02'),
        ('brauchen', None, '「~할 필요 없다」예요.', 'br01'),
        ('paar', ['weder … noch'], '둘 다 아니라고 말해요.', 'pp03'),
        ('odass', ['ohne dass'], '「~하지 않은 채」예요. 안에 부정이 들어 있어요.', 'od01'),
        ('seidenn', ['geschweige denn'], '「~은커녕」으로 더 강하게 부정해요.', 'sx04')]},
    {'k': 'will', 'ko': '바람과 부탁', 'sub': '~하고 싶다 · ~해 주세요 · ~라면 좋을 텐데', 'm': [
        ('moechte', None, '하고 싶은 일을 말해요.', 'mo01'),
        ('imp', None, '바로 시키거나 권해요. 가까운 사이에 써요.', 'im01'),
        ('bitte', None, '질문으로 바꾸면 공손해져요.', 'hf01'),
        ('wunsch', None, '이루어지지 않은 바람이에요.', 'wu01'),
        ('wdass', None, '다른 사람이 해 주기를 바라는 일을 말해요.', 'wd01'),
        ('haette', None, '지난 일을 두고 「~했어야 했다」고 아쉬워해요.', 'ht01')]},
    {'k': 'viell', 'ko': '짐작하기', 'sub': '아마 · 틀림없이 · ~인 것 같다', 'm': [
        ('satzadv', ['vielleicht', 'bestimmt', 'wahrscheinlich', 'wahrscheinlich nicht', 'vermutlich', 'sicher', 'angeblich'], '부사 하나로 가장 쉽게 말해요.', 'sa02'),
        ('vermut', None, '조동사로 얼마나 확실한지 말해요.', 'vm01'),
        ('scheinen', None, '겉으로 그렇게 보일 때 써요.', 'sn01'),
        ('alsob', None, '실제와 다른 겉모습을 말해요.', 'ao02'),
        ('futur', None, '앞으로 일어날 일을 예측해요.', 'fu01')]},
    {'k': 'man', 'ko': '하는 사람 빼고 말하기', 'sub': '~되다 · ~될 수 있다 · ~되어야 하다', 'm': [
        ('passiv', None, '하는 사람이 중요하지 않을 때 써요.', 'pa01'),
        ('lassen2', None, '「~될 수 있다 · ~되어야 한다」를 조동사 없이 말해요.', 'pa09'),
        ('gerundiv', None, '「~해야 하는」을 명사 앞에 둔 글말이에요.', 'gd01'),
        ('zustand', None, '일이 끝난 뒤의 상태를 말해요.', 'zu01'),
        ('bekom', None, '받는 사람을 주어로 말해요.', 'bk01'),
        ('adjzu', None, '「~하기 쉽다 · 어렵다」예요.', 'az01')]},
    {'k': 'mehr', 'ko': '견주기와 정도', 'sub': '~보다 더 · ~할수록 · 너무 ~해서', 'm': [
        ('vergl', None, '비교 대상은 문장 끝 동사 뒤에 둬요.', 'vg02'),
        ('je', None, '하나가 커지면 다른 하나도 커져요.', 'pp08'),
        ('sodass', None, '정도가 지나쳐 결과가 생겼을 때 써요.', 'sd01'),
        ('zuum', None, '정도가 지나쳐 할 수 없을 때 써요.', 'zm01'),
        ('komp', None, '둘이나 셋을 견주는 가장 쉬운 말이에요.', 'co01'),
        ('genug', None, '정도가 충분해서 할 수 있을 때 써요.', 'gg01')]},
    {'k': 'praep', 'ko': '동사와 전치사', 'sub': 'auf wen? · worauf? · darauf · auf den', 'm': [
        ('prap', None, '동사마다 정해진 전치사가 있어요.', 'pr01'),
        ('pfrage', None, '사람은 전치사 + 의문사, 사물은 wo(r)-로 물어요.', 'pf03'),
        ('dapro', None, '사람은 전치사 + 대명사, 사물은 da(r)-로 받아요.', 'dp03'),
        ('akkprap', None, '사람이 먼저, 전치사구가 뒤예요.', 'op02'),
        ('adjprap', None, '형용사 · 명사에도 정해진 전치사가 있어요.', 'jp01'),
        ('relprap', None, '관계문에서는 전치사가 맨 앞이에요.', 'rp04'),
        ('dadass', None, '뒤에 문장이 오면 da(r)-를 두고 이어요.', 'dd01')]},
    {'k': 'verb', 'ko': '동사 자리', 'sub': '맨 앞 · 둘째 · 맨 끝', 'm': [
        ('inv', None, '평서문의 동사는 늘 둘째 자리예요.', 'sb04'),
        ('frage', None, '예 · 아니요 질문은 동사가 맨 앞이에요.', 'sb11'),
        ('imp', None, '시키는 문장도 동사가 맨 앞이에요.', 'im01'),
        ('klammer', None, '동사가 둘이면 둘째 자리와 문장 끝으로 나뉘어요.', 'sb01'),
        ('adv', None, '연결어가 첫 자리를 차지하면 바로 뒤가 동사예요.', 'gr02'),
        ('sub', None, 'weil · wenn · obwohl 뒤에서는 동사가 맨 끝이에요.', 'gr02'),
        ('vorn', None, '종속절이 앞에 오면 쉼표 뒤가 동사예요.', 'gr02'),
        ('trenn', None, '분리동사는 전철이 문장 끝으로 떨어져요.', 'tr01'),
        ('kmd', None, '조동사가 둘째, 원형이 문장 끝이에요.', 'mv01')]},
    {'k': 'frag', 'ko': '묻기', 'sub': '얼마나 · 어떤 · 누구와 · ~인지', 'm': [
        ('frage', None, '예 · 아니요 질문과 의문사 질문이에요.', 'sb13'),
        ('wie', None, '얼마나 오래 · 자주 · 많이인지 물어요.', 'wi01'),
        ('wasf', None, '어떤 종류인지, 어느 것인지 물어요.', 'wf01'),
        ('objsatz', ['Können Sie mir sagen, …?', 'Wissen Sie, …?', 'Weißt du, …?'], '질문을 다른 문장에 넣어 부드럽게 물어요.', 're06'),
        ('pfrage', None, '전치사가 붙은 말을 물을 때 써요.', 'pf01')]},
    {'k': 'wo', 'ko': '장소 말하기', 'sub': '어디에 · 어디로 · 어디에서', 'm': [
        ('lokal', None, '나라 · 도시 · 건물 · 사람마다 전치사가 달라요.', 'lo01'),
        ('ort', None, '「어디에」는 3격, 「어디로」는 4격이에요.', 'or03'),
        ('vonbis', ['vn02', 'vn03', 'vn04', 'vn07', 'vn09', 'vn14', 'vn16', 'vn18'], '시작과 끝, 두 곳 사이를 짝으로 말해요.', 'vn02'),
        ('relw', ['wo'], '장소에 문장을 붙여 꾸며요.', 'rw01'),
        ('zirkum', ['zk01', 'zk02', 'zk04', 'zk06', 'zk11', 'zk13', 'zk14', 'zk16'], '앞뒤 두 낱말로 명사를 감싸요.', 'zk01')]},
    {'k': 'modal', 'ko': '할 수 있다 · 해야 한다', 'sub': '능력 · 의무 · 허락을 말하는 여러 틀', 'm': [
        ('kmd', None, '조동사로 말하는 기본 틀이에요.', 'mv01'),
        ('brauchen', None, '「~할 필요 없다 · ~하기만 하면 된다」예요.', 'br01'),
        ('lassen2', None, '「~될 수 있다 · ~되어야 한다」를 조동사 없이 말해요.', 'pa08'),
        ('haette', None, '「~했어야 했다 · ~할 수도 있었다」예요.', 'ht01'),
        ('umformen', None, '글에서 조동사를 형용사 · 명사로 풀어 써요.', 'uf01'),
        ('modzu', None, '「~할 줄 알다 · ~하곤 하다」를 동사 하나로 말해요.', 'mz01')]},
    {'k': 'kontr', 'ko': '대조하기', 'sub': '~하지만 · 반면에 · 한편으로는', 'm': [
        ('null', ['aber', 'sondern'], '가장 쉽게 맞세우는 말이에요.', 'ge01'),
        ('adv2', ['allerdings', 'dagegen', 'stattdessen'], '첫 자리에 두고 바로 뒤에 동사를 써요.', 'av03'),
        ('sub3', ['während'], '「~하는 반면」이에요. 동사가 맨 끝이에요.', 'sc06'),
        ('sub4', ['wohingegen'], '글에서 쓰는 「~하는 반면」이에요.', 'sf07'),
        ('einer', None, '한 가지 일의 두 면을 나란히 말해요.', 'ea01')]},
    {'k': 'ohne', 'ko': '하지 않고 · 대신', 'sub': '주어가 같을 때와 다를 때', 'm': [
        ('umzu', ['ohne … zu', 'statt … zu'], '두 문장의 주어가 같을 때 줄여 써요.', 'in07'),
        ('odass', ['ohne dass', 'anstatt dass'], '두 문장의 주어가 다를 때 써요.', 'od01'),
        ('adv2', ['stattdessen'], '「그 대신」으로 새 문장을 시작해요.', 'av02')]},
    {'k': 'mittel', 'ko': '방법과 결과', 'sub': '~함으로써 · 그 결과 · 너무 ~해서', 'm': [
        ('sub3', ['indem', 'sodass'], '방법은 indem, 결과는 sodass 절로 말해요.', 'sc01'),
        ('odass', ['dadurch, dass'], '무엇 때문에 그렇게 되는지 짚어 말해요.', 'od06'),
        ('sodass', None, '정도가 지나쳐 생긴 결과예요.', 'sd01'),
        ('kurz2', ['durch'], '방법을 명사구로 줄인 글말이에요.', 'no07')]},
    {'k': 'fall', 'ko': '경우 나누기', 'sub': '~에 따라 · ~이든 ~이든 · ~하지 않는 한', 'm': [
        ('paar', ['entweder … oder'], '둘 중 하나라고 말해요.', 'pp05'),
        ('jenach', None, '조건에 따라 달라진다고 말해요.', 'je01'),
        ('oboder', None, '어느 쪽이든 결과가 같다고 말해요.', 'oo01'),
        ('seidenn', ['es sei denn'], '예외가 되는 경우를 말해요.', 'sx01')]},
]

TEXTS = {
    'a1-01': 'null kein frage', 'a1-02': 'frage wie moechte inv', 'a1-03': 'sein lokal gern null', 'a1-04': 'zeit imp trenn', 'a1-05': 'moechte frage wie akk',
    'a1-06': 'zeit kmd frage null', 'a1-07': 'inv sein zeit lokal', 'a1-08': 'trenn frage zeit kmd', 'a1-09': 'zeit trenn inv oft', 'a1-10': 'moechte imp frage',
    'a1-11': 'sein akk kein', 'a1-12': 'imp kmd zeit frage', 'a1-13': 'akk sein gern', 'a1-14': 'akk kein imp kmd', 'a1-15': 'sein akk frage',
    'a1-16': 'frage kmd imp', 'a1-17': 'gern oft sein', 'a1-18': 'trenn zeit akk frage', 'a1-19': 'sein kmd inv akk', 'a1-20': 'frage trenn zeit imp',
    'a2-01': 'klammer ort angabe', 'a2-02': 'sub bitte satzadv', 'a2-03': 'dat sub klammer', 'a2-04': 'frage objsatz bitte', 'a2-05': 'ort frage adv',
    'a2-06': 'sub satzadv klammer', 'a2-07': 'bitte objsatz frage', 'a2-08': 'nicht zeit2 bitte angabe', 'a2-09': 'klammer inv satzadv', 'a2-10': 'adv klprap objsatz',
    'a2-11': 'dat klammer objsatz', 'a2-12': 'klammer ort bitte', 'a2-13': 'sub adv bitte', 'a2-14': 'adv imp ort', 'a2-15': 'komp sub es dat',
    'a2-16': 'objsatz klammer sub', 'a2-17': 'klammer zeit2 null angabe', 'a2-18': 'nicht klammer bitte', 'a2-19': 'adv imp ort', 'a2-20': 'bitte angabe sub',
    'b1-01': 'vorn zuinf prap', 'b1-02': 'bitte vorn sub2', 'b1-03': 'objsatz vorn esist', 'b1-04': 'klammer sub2 komp wenn2', 'b1-05': 'objsatz bitte umzu',
    'b1-06': 'vorn bitte zuinf', 'b1-07': 'adv umzu esist', 'b1-08': 'zuinf rel passiv zustand', 'b1-09': 'wenn2 brauchen esist', 'b1-10': 'objsatz nomen bitte',
    'b1-11': 'einer esist sub2', 'b1-12': 'zuinf bitte sodass zeit2', 'b1-13': 'zuinf prap adjprap', 'b1-14': 'passiv rel vorn', 'b1-15': 'vorn vonbis bitte',
    'b1-16': 'einer vergl sub2', 'b1-17': 'sub2 klammer wunsch', 'b1-18': 'objsatz akkprap angabe', 'b1-19': 'passiv sub2 objsatz', 'b1-20': 'sub2 vorn sodass',
    'b2-01': 'kurz adv2 nsverb lassen2', 'b2-02': 'paar adv2 esist lassen2', 'b2-03': 'nsverb v1 kurz', 'b2-04': 'prap relprap fvg', 'b2-05': 'postp paar einer betr',
    'b2-06': 'lassen2 objsatz nsverb', 'b2-07': 'paar je einer adv2', 'b2-08': 'vergl kurz adv2 lassen2', 'b2-09': 'vergl postp part', 'b2-10': 'nomen kurz zuinf',
    'b2-11': 'paar einer v1 betr', 'b2-12': 'v1 zustand sub3 lassen2', 'b2-13': 'vergl wer wasrel adjprap', 'b2-14': 'nsverb kurz dadass', 'b2-15': 'dapro odass sub3 lassen2',
    'b2-16': 'sub3 odass je kurz', 'b2-17': 'nsverb haette sub3 dadass', 'b2-18': 'passiv indir part', 'b2-19': 'objsatz kurz lassen2', 'b2-20': 'prap dadass nsverb wasrel',
    'c1-01': 'kurz2 nomdass insof soauch', 'c1-02': 'vermut lassen2 genprap sub4', 'c1-03': 'genprap kurz2 umformen', 'c1-04': 'indir kurz2 postp', 'c1-05': 'umformen fvg genprap',
    'c1-06': 'wer insof lassen2 nomdass', 'c1-07': 'fvg indir genprap', 'c1-08': 'postp indir nomdass', 'c1-09': 'indir insof soauch kurz2', 'c1-10': 'als akkadj was partsatz',
    'c1-11': 'was soauch platz oboder', 'c1-12': 'kurz2 gen nomdass', 'c1-13': 'kurz2 nomdass gerundiv', 'c1-14': 'indir nomdass platz', 'c1-15': 'soauch paar nomdass sub4',
    'c1-16': 'was indir insof soauch', 'c1-17': 'passiv kurz2 gerundiv', 'c1-18': 'seidenn sub4 v1 umformen', 'c1-19': 'was platz gen oboder', 'c1-20': 'soauch umformen kurz2',
}

CODES = [
    ('v', '동사 자리', '동사가 놓이는 자리와 문장 끝'),
    ('k', '격과 어미', '1 · 2 · 3 · 4격과 관사 · 형용사 어미'),
    ('p', '전치사', '동사 · 때 · 장소에 맞는 전치사'),
    ('f', '동사 꼴', '원형 · 분사 · 활용과 가정의 형태'),
    ('w', '낱말과 품사', '문형에 맞는 낱말과 품사'),
    ('c', '연결어 고르기', '뜻에 맞는 연결어'),
    ('o', '말의 순서', '동사를 뺀 나머지 말의 차례'),
    ('m', '빠진 말', '넣어야 하는 말'),
]
