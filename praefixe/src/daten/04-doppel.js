/* 분리·비분리 겸용 전철: durch-, über-, um-, unter-, wider-, wieder-, hinter-, voll-
   뜻 갈래마다 ty(분리 / 비분리)를 적고, dp에는 같은 낱말이 두 가지로 쓰이는 짝을 둡니다. */
P.push(
{k:"durch",p:"durch-",g:"dual",lv:"B1",
 core:"한쪽으로 들어가 반대쪽으로 뚫고 나옵니다.",
 src:"전치사 durch(~을 지나서)에서 왔습니다.",
 mv:[["분리","durchlesen","Ich lese den Vertrag durch.","durchgelesen","durchzulesen"],["비분리","durchsuchen","Die Polizei durchsucht das Haus.","durchsucht","zu durchsuchen"]],
 s:[
  {i:"through",ty:"분리",n:"처음부터 끝까지 · 뚫고 지나감",d:"한쪽으로 들어가 반대쪽으로 나옵니다. 일이나 글을 끝까지 지나가면 ‘끝까지 하다’입니다.",
   v:"durchlesen=끝까지 읽다|durchgehen=지나가다; 하나하나 검토하다|durchfahren=서지 않고 지나가다|durchkommen=지나가다; (전화가) 연결되다; 합격하다|durchlassen=지나가게 해 주다|durcharbeiten=쉬지 않고 일하다; 끝까지 공부하다|durchmachen=겪어 내다; 밤을 새우다|durchhalten=끝까지 버티다|durchschlafen=깨지 않고 자다|durchsehen=훑어보며 검토하다|durchsprechen=하나하나 이야기하다|durchzählen=끝까지 세다",
   e:[["Lies dir den Vertrag bitte genau durch.","계약서를 꼼꼼히 끝까지 읽어 보세요."],["Halte durch, es ist bald geschafft!","조금만 버텨요, 곧 끝나요!"]]},
  {i:"result",ty:"분리",n:"해냄 · 밀고 나감",d:"막는 것을 뚫고 일을 끝까지 가져갑니다.",
   v:"durchführen=실시하다, 해내다|durchsetzen=관철하다; (sich) 이겨 내고 자리 잡다|durchziehen=(구어) 끝까지 밀고 나가다|durchbringen=통과시키다; 먹여 살리다|durchgreifen=단호하게 나서다",
   e:[["Die Umfrage wurde im Mai durchgeführt.","설문 조사는 5월에 실시되었습니다."]]},
  {i:"cut",ty:"분리",n:"둘로 가름 · 줄을 그음",d:"이쪽에서 저쪽까지 지나가며 둘로 나눕니다.",
   v:"durchschneiden=둘로 자르다|durchbrechen=두 동강 내다|durchstreichen=줄을 그어 지우다|durchreißen=둘로 찢다|durchsägen=톱으로 잘라 가르다",
   e:[["Streichen Sie das falsche Wort durch.","틀린 낱말에 줄을 그어 지우세요."]]},
  {i:"down",ty:"분리",n:"떨어짐",d:"그물을 뚫고 아래로 빠집니다. 시험에 떨어지는 것이 durchfallen입니다.",
   v:"durchfallen=(시험에) 떨어지다",
   e:[["Er ist leider bei der Prüfung durchgefallen.","그는 안타깝게도 시험에 떨어졌어요."]]},
  {i:"everywhere",ty:"비분리",n:"속을 구석구석",d:"대상의 안을 가득 훑습니다. 대상 전체가 4격 목적어가 됩니다.",
   v:"durchsuchen=샅샅이 뒤지다|durchqueren=가로지르다|durchwandern=걸어서 두루 다니다|durchreisen=두루 여행하다|durchfahren=(지역을) 차로 지나다|durchstreifen=이리저리 돌아다니다|durchlaufen=(과정을) 거치다|durchleben=겪으며 살아 내다|durchdringen=스며들다, 뚫다|durchbrechen=(벽·줄을) 깨뜨려 뚫다|durchbohren=꿰뚫다|durchnässen=흠뻑 적시다",
   e:[["Die Polizei hat das ganze Haus durchsucht.","경찰이 집 전체를 샅샅이 뒤졌습니다."]]},
  {i:"know",ty:"비분리",n:"속속들이 꿰뚫어 봄",d:"겉을 뚫고 속까지 봅니다.",
   v:"durchschauen=속셈을 알아채다|durchdenken=깊이 따져 생각하다|durchleuchten=엑스선을 비추다; 낱낱이 살피다",
   e:[["Ich habe seinen Plan sofort durchschaut.","저는 그의 계획을 바로 알아챘어요."]]}
 ],
 dp:[
  ["durchbrechen",["분리","Er bricht den Ast durch.","그는 나뭇가지를 두 동강 내요."],["비분리","Die Demonstranten durchbrechen die Absperrung.","시위대가 차단선을 뚫어요."]],
  ["durchfahren",["분리","Der Zug fährt bis München durch.","기차는 뮌헨까지 서지 않고 가요."],["비분리","Wir durchfahren einen langen Tunnel.","우리는 긴 터널을 지나가요."]],
  ["durchlaufen",["분리","Der Kaffee läuft gerade durch.","커피가 지금 내려지고 있어요."],["비분리","Alle Bewerber durchlaufen ein Auswahlverfahren.","지원자는 모두 선발 절차를 거칩니다."]]
 ],
 t:"durch는 ‘뚫고 지나감’입니다. 분리는 끝까지 가서 빠져나오는 것(동작을 끝냄), 비분리는 그 안을 가득 훑는 것(대상 전체)입니다. 분리가 훨씬 많습니다.",
 vs:[
  ["zer-","둘로 가르면 durch-, 여러 조각을 내면 zer-입니다.","das Papier durchschneiden · das Papier zerschneiden","종이를 둘로 자르다 · 종이를 여러 조각으로 자르다"],
  ["über- · vorbei-","속으로 지나면 durch, 위로 넘으면 über, 옆으로 지나면 vorbei입니다.","durch den Tunnel fahren · über die Brücke fahren · am See vorbeifahren","터널을 지나다 · 다리를 건너다 · 호수 옆을 지나다"]
 ],
 form:[
  "분리: durchgelesen, durchzulesen. 비분리: durchsucht, zu durchsuchen.",
  "비분리 durch-동사에는 늘 4격 목적어가 있습니다."
 ],
 err:[
  ["Die Polizei hat das Haus durchgesucht.","Die Polizei hat das Haus durchsucht.","durchsuchen은 비분리입니다."],
  ["Ich habe den Text durchlesen.","Ich habe den Text durchgelesen.","durchlesen은 분리입니다."]
 ],
 nom:"der Durchgang=통로|der Durchschnitt=평균|die Durchsage=안내 방송|der Durchbruch=돌파|die Durchführung=실시|der Durchfall=설사"},

{k:"über",p:"über-",g:"dual",lv:"A2",
 core:"위를 넘어서 건너편으로 갑니다.",
 src:"전치사 über(~위로, ~을 넘어)에서 왔습니다. über-동사는 대부분 비분리입니다.",
 mv:[["분리","überkochen","Die Milch kocht über.","übergekocht","überzukochen"],["비분리","übersetzen","Sie übersetzt den Brief.","übersetzt","zu übersetzen"]],
 s:[
  {i:"over",ty:"분리",n:"넘쳐흐름 · 건너감",d:"눈에 보이게 가장자리를 넘거나 저쪽으로 건너갑니다. 이 뜻만 분리이고 수가 적습니다.",
   v:"überkochen=끓어 넘치다|überlaufen=넘쳐흐르다|übergehen=(zu, in) ~로 넘어가다|übersetzen=(배로) 건네주다|überziehen=(옷을) 걸쳐 입다|überwechseln=옮겨 가다|überschwappen=찰랑 넘치다",
   e:[["Pass auf, die Milch kocht über!","조심하세요, 우유가 끓어 넘쳐요!"]]},
  {i:"cross",ty:"비분리",n:"넘어섬 · 앞지름 · 이겨 냄",d:"선이나 한계, 어려움을 넘어섭니다.",
   v:"überqueren=건너다|überholen=추월하다|überschreiten=넘다, 초과하다|übertreffen=능가하다|übersteigen=웃돌다|überspringen=건너뛰다|überwinden=극복하다|überleben=살아남다|überstehen=이겨 내다, 넘기다|überfliegen=위를 날아 지나다; 훑어 읽다",
   e:[["Bitte überqueren Sie die Straße nur bei Grün.","초록불일 때만 길을 건너십시오."]]},
  {i:"give",ty:"비분리",n:"건네줌 · 옮김",d:"한 사람에게서 다른 사람에게로, 한 곳에서 다른 곳으로 넘깁니다. 말을 다른 언어로 넘기면 번역입니다.",
   v:"übergeben=넘겨주다|überreichen=건네다, 수여하다|überweisen=송금하다; (환자를) 의뢰하다|übertragen=옮기다; 중계하다; 전염시키다|übersetzen=번역하다|übernehmen=넘겨받다, 맡다|überlassen=맡기다, 넘겨주다|übermitteln=전달하다|überliefern=전해 내려오다",
   e:[["Ich überweise Ihnen das Geld morgen.","내일 돈을 송금해 드리겠습니다."]]},
  {i:"toomuch",ty:"비분리",n:"지나침 · 너무",d:"알맞은 선을 넘습니다.",
   v:"übertreiben=과장하다, 지나치게 하다|überfordern=버거운 것을 요구하다|überschätzen=과대평가하다|überarbeiten=(sich) 과로하다|überessen=(sich) 과식하다|überanstrengen=(sich) 무리하다|überladen=너무 많이 싣다|überlasten=지나친 부담을 주다|überziehen=(계좌를) 초과 인출하다; (시간을) 넘기다|überbuchen=초과 예약을 받다",
   e:[["Du übertreibst mal wieder.","또 과장하시네요."]]},
  {i:"check",ty:"비분리",n:"위에서 훑어봄 · 못 보고 넘김",d:"위에서 전체를 내려다보면 점검이고, 그 위를 그냥 지나쳐 버리면 못 봄입니다.",
   v:"überprüfen=점검하다|überwachen=감시하다|überblicken=한눈에 보다, 파악하다|überarbeiten=손봐서 고치다|überdenken=다시 생각해 보다|überlegen=(sich) 곰곰이 생각하다|übersehen=못 보고 지나치다|überhören=못 듣다, 흘려듣다|überlesen=못 보고 읽어 넘기다|übergehen=건너뛰다, 무시하다",
   e:[["Entschuldigung, das habe ich übersehen.","죄송합니다, 그걸 못 봤습니다."],["Ich muss mir das noch überlegen.","그건 좀 더 생각해 봐야 해요."]]},
  {i:"pounce",ty:"비분리",n:"덮침 · 갑자기 닥침",d:"위에서 덮칩니다. 마음을 덮치면 놀라게 하기, 말로 덮어 누르면 설득입니다.",
   v:"überraschen=깜짝 놀라게 하다|überfallen=습격하다, 덮치다|überfahren=차로 치다|überwältigen=압도하다|überzeugen=확신하게 하다|überreden=설득해서 하게 하다|überlisten=꾀로 속여 넘기다",
   e:[["Deine Antwort hat mich überrascht.","당신 대답에 놀랐어요."]]},
  {i:"time",ty:"비분리",n:"밤과 시간을 넘김",d:"어떤 시간을 넘어 다음까지 갑니다.",
   v:"übernachten=묵다, 숙박하다|überwintern=겨울을 나다|überbrücken=(시간·간격을) 메우다|überdauern=견디어 남다",
   e:[["Wir übernachten in einem kleinen Hotel.","우리는 작은 호텔에서 묵어요."]]}
 ],
 dp:[
  ["übersetzen",["분리","Der Fährmann setzt uns ans andere Ufer über.","뱃사공이 우리를 건너편 기슭으로 건네줘요."],["비분리","Sie übersetzt den Brief ins Koreanische.","그녀는 편지를 한국어로 번역해요."]],
  ["überziehen",["분리","Zieh dir lieber eine Jacke über.","겉옷을 하나 걸치는 게 좋겠어요."],["비분리","Ich habe mein Konto überzogen.","계좌에서 초과 인출을 했어요."]],
  ["übergehen",["분리","Wir gehen jetzt zum nächsten Thema über.","이제 다음 주제로 넘어가겠습니다."],["비분리","Er hat meine Frage einfach übergangen.","그는 제 질문을 그냥 건너뛰었어요."]]
 ],
 t:"über는 ‘넘어서’입니다. 눈에 보이게 넘치거나 건너가면 분리(überkochen), 넘겨주기·지나침·못 보고 넘김처럼 뜻이 옮겨 가면 비분리(übergeben, übertreiben, übersehen)입니다.",
 vs:[
  ["unter-","über-는 기준을 넘는 것, unter-는 기준에 못 미치는 것입니다.","überschätzen ↔ unterschätzen · überfordern ↔ unterfordern · übertreiben ↔ untertreiben","과대평가하다 ↔ 과소평가하다 · 버겁게 하다 ↔ 너무 쉬운 것만 시키다 · 부풀려 말하다 ↔ 줄여 말하다"],
  ["nachdenken","sich etwas überlegen은 결정을 앞두고 따져 보는 것, über etwas nachdenken은 곰곰이 생각하는 과정입니다.","Ich überlege mir das. · Ich denke darüber nach.","그건 생각해 볼게요. · 그것에 대해 곰곰이 생각해요."],
  ["Versehen","übersehen은 못 보고 지나치는 것입니다. ‘실수로’는 aus Versehen이라고 합니다.","einen Fehler übersehen · Das war ein Versehen.","실수를 못 보고 지나치다 · 그건 실수였어요."]
 ],
 form:[
  "비분리: übersetzt, zu übersetzen. 분리: übergekocht, überzukochen.",
  "sich(3격) etwas überlegen: Ich überlege es mir.",
  "übernachten은 목적어 없이 쓰는 비분리동사입니다: Wir haben im Zelt übernachtet."
 ],
 err:[
  ["Ich habe den Text übergesetzt.","Ich habe den Text übersetzt.","‘번역하다’는 비분리입니다."],
  ["Ich setze den Text über.","Ich übersetze den Text.","‘번역하다’의 über-는 떨어지지 않습니다."],
  ["Ich überlege mich das.","Ich überlege mir das.","sich가 3격입니다."]
 ],
 nom:"die Übersetzung=번역|die Überraschung=놀람; 깜짝 선물|die Überweisung=송금; 진료 의뢰서|die Übernachtung=숙박|die Überstunde=초과 근무|die Überschrift=제목|der Überblick=개관"},

{k:"um",p:"um-",g:"dual",lv:"A2",
 core:"빙 돌아 방향을 바꿉니다. 둘레를 둘러쌉니다.",
 src:"전치사 um(~둘레에)에서 왔습니다.",
 mv:[["분리","umziehen","Wir ziehen nach Köln um.","umgezogen","umzuziehen"],["비분리","umarmen","Sie umarmt ihre Freundin.","umarmt","zu umarmen"]],
 s:[
  {i:"turn",ty:"분리",n:"바꾸기 · 옮기기",d:"돌아서 다른 쪽을 향합니다. 지금 것에서 다른 것으로 바꾼다는 뜻입니다.",
   v:"umziehen=이사하다; (sich) 옷을 갈아입다|umsteigen=갈아타다|umtauschen=교환하다|umstellen=자리를 바꿔 놓다; 전환하다|umbauen=고쳐 짓다|umräumen=가구 배치를 바꾸다|umschreiben=고쳐 쓰다|umbenennen=이름을 바꾸다|umbuchen=예약을 바꾸다|umrechnen=환산하다|umschalten=(채널·모드를) 바꾸다|umdenken=생각을 바꾸다|umwandeln=바꾸다, 변환하다|umsetzen=실행에 옮기다|umformulieren=표현을 바꾸다|umleiten=돌아가게 하다",
   e:[["In Frankfurt müssen Sie umsteigen.","프랑크푸르트에서 갈아타셔야 합니다."],["Ich ziehe mich schnell um.","얼른 옷을 갈아입을게요."]]},
  {i:"flip",ty:"분리",n:"돌리기 · 뒤집기",d:"물건이나 몸을 빙 돌립니다.",
   v:"umdrehen=뒤집다; (sich) 돌아보다|umkehren=되돌아가다|umblättern=책장을 넘기다|umrühren=휘젓다|umsehen=(sich) 둘러보다|umschauen=(sich) 둘러보다|umgraben=(땅을) 갈아엎다|umkrempeln=(소매를) 걷다; 확 바꾸다",
   e:[["Dreh dich bitte mal um.","뒤돌아봐 주세요."]]},
  {i:"fall",ty:"분리",n:"넘어뜨림 · 쓰러짐",d:"서 있던 것이 돌아서 눕습니다. 사람이 쓰러져 다시 못 일어나면 죽음입니다.",
   v:"umfallen=쓰러지다, 넘어지다|umkippen=뒤집히다, 쓰러지다|umwerfen=넘어뜨리다|umstoßen=밀어 넘어뜨리다|umfahren=차로 들이받아 넘어뜨리다|umrennen=달려가다 부딪혀 넘어뜨리다|umbringen=죽이다|umkommen=목숨을 잃다",
   e:[["Der Stuhl ist umgefallen.","의자가 넘어졌어요."]]},
  {i:"wear",ty:"분리",n:"몸에 둘러 걸침",d:"목이나 허리, 어깨에 둘러서 맵니다.",
   v:"umbinden=(넥타이·앞치마를) 매다|umhängen=(가방·목걸이를) 걸치다|umlegen=(목도리를) 두르다|umschnallen=(벨트를) 차다",
   e:[["Er bindet sich eine Krawatte um.","그는 넥타이를 매요."]]},
  {i:"idea",ty:"분리",n:"다룸",d:"mit과 함께 ‘~을 다루다, ~을 대하다’라는 뜻으로 굳었습니다.",
   v:"umgehen=(mit) 다루다, 대하다",
   e:[["Sie kann gut mit Kindern umgehen.","그녀는 아이들을 잘 다뤄요."]]},
  {i:"around",ty:"비분리",n:"둘러싸기",d:"대상의 둘레를 한 바퀴 감쌉니다. 감싸이는 대상이 4격 목적어입니다.",
   v:"umarmen=껴안다|umgeben=둘러싸다|umfassen=포함하다; 감싸 쥐다|umschließen=에워싸다|umranden=테두리를 두르다|umzäunen=울타리를 치다|umstellen=포위하다|umringen=둘러서다|umhüllen=감싸다|umkreisen=주위를 돌다",
   e:[["Zum Abschied umarmte sie ihre Freundin.","헤어질 때 그녀는 친구를 껴안았습니다."]]},
  {i:"bypass",ty:"비분리",n:"빙 돌아서 피해 감",d:"대상에 닿지 않고 둘레로 돌아서 갑니다.",
   v:"umfahren=(장애물을) 돌아서 가다|umgehen=피해 가다; (규칙을) 빠져나가다|umrunden=한 바퀴 돌다|umsegeln=배로 돌아서 가다|umschreiben=돌려서 말하다",
   e:[["Wir haben den Stau umfahren.","우리는 막히는 구간을 돌아서 갔어요."]]}
 ],
 dp:[
  ["umfahren",["분리","Er hat das Schild umgefahren.","그는 표지판을 들이받아 넘어뜨렸어요."],["비분리","Er hat das Schild umfahren.","그는 표지판을 피해 돌아갔어요."]],
  ["umstellen",["분리","Wir stellen die Möbel um.","우리는 가구 배치를 바꿔요."],["비분리","Die Polizei umstellt das Haus.","경찰이 그 집을 포위해요."]],
  ["umschreiben",["분리","Ich schreibe den Text noch einmal um.","글을 한 번 더 고쳐 쓸게요."],["비분리","Er umschreibt das Wort mit einfachen Worten.","그는 그 낱말을 쉬운 말로 풀어서 말해요."]],
  ["umgehen",["분리","Er geht sehr sparsam mit Geld um.","그는 돈을 아주 아껴 써요."],["비분리","Er umgeht das Problem.","그는 그 문제를 피해 가요."]]
 ],
 t:"um은 ‘빙 돎’입니다. 돌아서 다른 쪽을 향하면 바꿈과 넘어뜨림(분리), 대상의 둘레를 한 바퀴 감싸면 둘러쌈과 피해 감(비분리)입니다.",
 vs:[
  ["wechseln · tauschen","umtauschen은 산 물건을 다른 것으로 바꾸는 것, wechseln은 돈·옷·자리·주제를 바꾸는 것, tauschen은 서로 맞바꾸는 것입니다.","Kann ich die Hose umtauschen? · Können Sie 50 Euro wechseln? · Wollen wir die Plätze tauschen?","이 바지 교환할 수 있어요? · 50유로를 바꿔 주실 수 있어요? · 우리 자리 바꿀까요?"],
  ["herum-","비분리 um-은 um … herum으로 풀어 말할 수 있습니다.","den See umfahren = um den See herumfahren","호수를 돌아서 가다"],
  ["ändern","ändern은 일부를 고치는 것, um-은 다른 것으로 통째로 바꾸는 것입니다.","den Plan ändern · den Text umschreiben","계획을 고치다 · 글을 새로 고쳐 쓰다"]
 ],
 form:[
  "분리: umgezogen, umzuziehen. 비분리: umarmt, zu umarmen.",
  "umziehen은 ‘이사하다’이면 sein(Ich bin umgezogen.), ‘옷을 갈아입다’이면 sich + haben(Ich habe mich umgezogen.)입니다.",
  "umsteigen in + 4격: Ich steige in die U2 um."
 ],
 err:[
  ["Ich habe nach Berlin umgezogen.","Ich bin nach Berlin umgezogen.","이사하다는 sein으로 현재완료를 만듭니다."],
  ["Sie hat ihn umgearmt.","Sie hat ihn umarmt.","umarmen은 비분리입니다."]
 ],
 nom:"der Umzug=이사; 행렬|der Umtausch=교환|die Umleitung=돌아가는 길|die Umgebung=주변|der Umweg=돌아가는 길|die Umwelt=환경|der Umgang=다루는 법; 사귐|der Umschlag=봉투|die Umfrage=설문 조사"},

{k:"unter",p:"unter-",g:"dual",lv:"A2",
 core:"아래로 내려갑니다. 사이에 낍니다.",
 src:"전치사 unter(~아래에, ~사이에)에서 왔습니다. unter-동사는 대부분 비분리입니다.",
 mv:[["분리","untergehen","Die Sonne geht unter.","untergegangen","unterzugehen"],["비분리","unterschreiben","Ich unterschreibe den Vertrag.","unterschrieben","zu unterschreiben"]],
 s:[
  {i:"under",ty:"분리",n:"아래로 · 속으로",d:"눈에 보이게 아래로 내려가거나 지붕 아래, 무리 속으로 들어갑니다. 이 뜻만 분리입니다.",
   v:"untergehen=(해가) 지다; 가라앉다; 망하다|untertauchen=물속으로 들어가다; 숨어 버리다|unterbringen=묵게 하다; 넣어 두다|unterkommen=묵을 곳을 얻다|unterstellen=(지붕 아래에) 넣어 두다|unterordnen=(sich) 아래에 두다, 따르다|unterlegen=밑에 깔다|unterkriegen=(구어) 꺾다, 굴복시키다",
   e:[["Im Winter geht die Sonne früh unter.","겨울에는 해가 일찍 져요."]]},
  {i:"block",ty:"비분리",n:"사이를 끊음 · 못 하게 함",d:"이어지던 것의 사이에 끼어들어 끊습니다.",
   v:"unterbrechen=중단시키다, 말을 끊다|unterlassen=하지 않다, 그만두다|unterbinden=못 하게 막다|untersagen=금지하다 (격식)|unterdrücken=억누르다",
   e:[["Entschuldigung, darf ich Sie kurz unterbrechen?","죄송하지만 잠깐 말씀을 끊어도 될까요?"]]},
  {i:"check",ty:"비분리",n:"사이를 가름 · 따져 봄",d:"둘 사이의 다른 점을 가르거나 속을 들여다봅니다.",
   v:"unterscheiden=구별하다|untersuchen=조사하다; 진찰하다|unterteilen=잘게 나누다|untergliedern=하위 항목으로 나누다",
   e:[["Der Arzt hat mich gründlich untersucht.","의사가 저를 꼼꼼히 진찰했어요."]]},
  {i:"join",ty:"비분리",n:"사람 사이에서 주고받음",d:"unter에는 ‘사이에’라는 뜻이 있습니다(unter Freunden 친구들 사이에서). 사람 사이에 말이 오가면 대화, 지식이 오가면 수업입니다.",
   v:"unterhalten=(sich) 이야기를 나누다; 즐겁게 해 주다|unterrichten=가르치다; 알리다|unterweisen=지도하다",
   e:[["Wir haben uns lange über den Film unterhalten.","우리는 그 영화에 대해 오래 이야기했어요."]]},
  {i:"support",ty:"비분리",n:"아래에 적음 · 아래에서 받침",d:"글 아래에 이름을 쓰면 서명, 아래에서 받치면 지원입니다.",
   v:"unterschreiben=서명하다|unterzeichnen=서명하다 (격식)|unterstützen=지원하다, 돕다|unterstreichen=밑줄을 긋다; 강조하다|untermauern=뒷받침하다",
   e:[["Bitte unterschreiben Sie hier unten.","여기 아래에 서명해 주십시오."]]},
  {i:"less",ty:"비분리",n:"기준에 못 미침",d:"알맞은 선의 아래에 머뭅니다.",
   v:"unterschätzen=과소평가하다, 얕보다|unterbieten=더 낮은 값을 부르다|unterschreiten=밑돌다|unterfordern=너무 쉬운 것만 시키다|untertreiben=줄여서 말하다",
   e:[["Unterschätzen Sie die Prüfung nicht.","그 시험을 얕보지 마세요."]]},
  {i:"idea",ty:"비분리",n:"떠맡음 · 아래에 놓임",d:"일을 내 아래로 가져오면 ‘벌이다’, 남의 아래에 놓이면 ‘지다, 따르다’입니다.",
   v:"unternehmen=(무언가를) 하다, 벌이다|unterliegen=지다; ~의 적용을 받다|unterwerfen=굴복시키다|unterstehen=~의 아래에 속하다|unterziehen=(sich) (검사·수술을) 받다|unterstellen=(하지 않은 일을) 했다고 몰다|unterlaufen=(실수가) 생기다",
   e:[["Was unternehmen wir am Wochenende?","주말에 뭐 할까요?"]]}
 ],
 dp:[
  ["unterstellen",["분리","Ich stelle mein Fahrrad im Keller unter.","저는 자전거를 지하실에 넣어 둬요."],["비분리","Er unterstellt mir eine Lüge.","그는 제가 거짓말을 했다고 몰아요."]],
  ["unterziehen",["분리","Zieh noch ein T-Shirt unter.","속에 티셔츠를 하나 더 받쳐 입어요."],["비분리","Er unterzieht sich morgen einer Operation.","그는 내일 수술을 받아요."]]
 ],
 t:"unter는 ‘아래’와 ‘사이’입니다. 눈에 보이게 아래로 내려가면 분리(untergehen), 사이를 끊거나 가르거나 아래에 서명하는 것처럼 뜻이 옮겨 가면 비분리입니다.",
 vs:[
  ["über-","짝을 이루는 동사가 많습니다.","unterschätzen ↔ überschätzen · unterfordern ↔ überfordern · Die Sonne geht unter. ↔ Die Sonne geht auf.","얕보다 ↔ 높이 보다 · 너무 쉬운 것만 시키다 ↔ 버겁게 하다 · 해가 져요. ↔ 해가 떠요."],
  ["abbrechen · aufhören","unterbrechen은 잠깐 끊었다가 이어 가는 것, abbrechen은 도중에 아주 끝내는 것, aufhören은 하던 것을 그만하는 것입니다.","das Gespräch unterbrechen · das Studium abbrechen · mit dem Rauchen aufhören","대화를 잠깐 끊다 · 학업을 중도에 그만두다 · 담배를 끊다"],
  ["prüfen","untersuchen은 원인이나 상태를 조사하는 것, prüfen은 맞는지·되는지 시험해 보는 것입니다.","Der Arzt untersucht den Patienten. · Der Mechaniker prüft die Bremsen.","의사가 환자를 진찰해요. · 정비사가 브레이크를 점검해요."]
 ],
 form:[
  "비분리: unterschrieben, zu unterschreiben. 분리: untergegangen, unterzugehen.",
  "sich unterhalten mit + 3격 über + 4격: Ich unterhalte mich mit ihr über den Film."
 ],
 err:[
  ["Ich habe den Vertrag untergeschrieben.","Ich habe den Vertrag unterschrieben.","unterschreiben은 비분리입니다."],
  ["Ich schreibe den Vertrag unter.","Ich unterschreibe den Vertrag.","unter-가 떨어지지 않습니다."],
  ["Die Sonne ist untergangen.","Die Sonne ist untergegangen.","untergehen은 분리라서 ge-가 가운데 들어갑니다."]
 ],
 nom:"der Unterricht=수업|die Unterschrift=서명|der Unterschied=차이|die Untersuchung=조사; 검진|die Unterhaltung=대화; 오락|die Unterstützung=지원|die Unterkunft=숙소|das Unternehmen=기업|die Unterbrechung=중단"},

{k:"wider",p:"wider-",g:"dual",lv:"B2",
 core:"거슬러 맞섭니다.",
 src:"전치사 wider(~에 맞서)에서 왔습니다. gegen의 글말입니다. wieder(다시)와 소리는 같지만 철자와 뜻이 다릅니다.",
 mv:[["비분리","widersprechen","Ich widerspreche dir.","widersprochen","zu widersprechen"],["분리","widerspiegeln","Die Zahlen spiegeln die Lage wider.","widergespiegelt","widerzuspiegeln"]],
 s:[
  {i:"against",ty:"비분리",n:"맞서서 말함 · 버팀",d:"오는 말이나 힘에 맞섭니다. 맞서는 상대는 3격입니다.",
   v:"widersprechen=반박하다; 모순되다|widerstehen=버티다, 뿌리치다|widerlegen=틀렸음을 밝히다|widerrufen=철회하다|widersetzen=(sich) 거역하다|widerstreben=내키지 않다|widerfahren=(일이) 닥치다",
   e:[["Da muss ich Ihnen leider widersprechen.","그 점은 유감스럽지만 반대해야겠습니다."],["Ich konnte der Schokolade nicht widerstehen.","초콜릿의 유혹을 뿌리칠 수 없었어요."]]},
  {i:"reflect",ty:"분리",n:"되돌아 비침 · 울림",d:"부딪혀서 되돌아옵니다. 이 뜻의 동사 몇 개만 분리입니다.",
   v:"widerspiegeln=비추다, 반영하다|widerhallen=메아리치다|widerklingen=되울리다",
   e:[["Die Zahlen spiegeln die Lage gut wider.","그 수치는 상황을 잘 반영합니다."]]}
 ],
 t:"wider는 ‘맞서서’입니다. 대부분 비분리이고 3격과 씁니다.",
 vs:[
  ["wieder-","wider(i 하나)는 ‘맞서’, wieder(ie)는 ‘다시’입니다.","widersprechen · wiedersehen","반박하다 · 다시 만나다"],
  ["dagegen","일상에서는 gegen이나 dagegen sein으로 말합니다.","Ich widerspreche dem Vorschlag. = Ich bin gegen den Vorschlag.","저는 그 제안에 반대합니다."]
 ],
 form:[
  "widersprechen, widerstehen, widerfahren, sich widersetzen은 3격 목적어를 씁니다: Ich widerspreche dir.",
  "비분리: widersprochen, zu widersprechen. 분리: widergespiegelt, widerzuspiegeln."
 ],
 err:[
  ["Ich wiederspreche dir.","Ich widerspreche dir.","‘맞서’는 i 하나로 씁니다."],
  ["Ich widerspreche dich.","Ich widerspreche dir.","widersprechen은 3격과 씁니다."]
 ],
 nom:"der Widerspruch=반박; 모순|der Widerstand=저항|der Widerruf=철회|der Widerwille=거부감"},

{k:"wieder",p:"wieder-",g:"dual",lv:"A1",
 core:"같은 일이 한 번 더 일어납니다. 원래대로 돌아옵니다.",
 src:"부사 wieder(다시)에서 왔습니다.",
 mv:[["분리","wiedersehen","Wir sehen uns bald wieder.","wiedergesehen","wiederzusehen"],["비분리","wiederholen","Ich wiederhole den Satz.","wiederholt","zu wiederholen"]],
 s:[
  {i:"again",ty:"분리",n:"다시 · 도로",d:"한 번 있었던 일이 또 일어나거나 없어졌던 것이 돌아옵니다.",
   v:"wiedersehen=다시 만나다|wiederkommen=다시 오다, 돌아오다|wiederfinden=되찾다|wiederbekommen=돌려받다|wiederhaben=(구어) 되찾다|wiedergeben=돌려주다; 옮겨 말하다, 재현하다|wiedererkennen=다시 알아보다|wiederholen=다시 가져오다|wiederherstellen=원래대로 되돌리다|wiederaufbauen=다시 짓다|wiederverwenden=다시 쓰다|wiederverwerten=재활용하다|wiedergutmachen=갚다, 만회하다",
   e:[["Wann sehen wir uns wieder?","우리 언제 다시 만나요?"]]},
  {i:"repeat",ty:"비분리",n:"되풀이",d:"떨어지지 않는 동사는 wiederholen 하나입니다.",
   v:"wiederholen=반복하다, 복습하다; (학년을) 다시 다니다",
   e:[["Können Sie das bitte wiederholen?","다시 한번 말씀해 주시겠어요?"]]}
 ],
 dp:[
  ["wiederholen",["분리","Ich hole mir den Ball wieder.","공을 다시 가져올게요."],["비분리","Ich wiederhole den Satz.","문장을 반복할게요."]]
 ],
 t:"wieder는 ‘다시’입니다. 떨어지지 않는 동사는 wiederholen(반복하다) 하나뿐입니다.",
 vs:[
  ["zurück-","zurück-은 방향(왔던 곳으로), wieder-는 횟수(한 번 더)입니다.","Gib mir das Buch zurück. · Besuch uns bald wieder.","책을 돌려주세요. · 곧 또 놀러 오세요."],
  ["noch einmal","‘한 번 더’라고 횟수를 말할 때는 noch einmal, ‘전처럼 다시’는 wieder입니다.","Lies den Text noch einmal. · Er ist wieder gesund.","글을 한 번 더 읽으세요. · 그는 다시 건강해졌어요."],
  ["wider-","wieder(ie)는 ‘다시’, wider(i 하나)는 ‘맞서’입니다.","wiederholen · widersprechen","반복하다 · 반박하다"]
 ],
 form:[
  "wieder가 ‘또, 전처럼’이라는 부사이면 띄어 씁니다: Er hat wieder gewonnen.(그가 또 이겼어요)",
  "Auf Wiedersehen!은 ‘다시 볼 때까지’, 전화에서는 Auf Wiederhören!입니다."
 ],
 err:[
  ["Ich habe den Satz wiedergeholt.","Ich habe den Satz wiederholt.","‘반복하다’는 비분리입니다."],
  ["Ich hole den Satz wieder.","Ich wiederhole den Satz.","‘반복하다’의 wieder-는 떨어지지 않습니다."]
 ],
 nom:"die Wiederholung=반복, 복습|das Wiedersehen=다시 만남|die Wiedergabe=재생; 옮겨 말함|die Wiedervereinigung=재통일"},

{k:"hinter",p:"hinter-",g:"dual",lv:"B2",
 core:"뒤에 남깁니다. 뒤로 감춥니다.",
 src:"전치사 hinter(~뒤에)에서 왔습니다. 문법책은 겸용으로 나누지만 표준어에서는 사실상 비분리입니다.",
 mv:[["비분리","hinterlassen","Er hinterlässt eine Nachricht.","hinterlassen","zu hinterlassen"]],
 s:[
  {i:"behind",ty:"비분리",n:"뒤에 남김",d:"떠나면서 뒤에 두고 갑니다.",
   v:"hinterlassen=남기다 (메시지·흔적·유산)|hinterlegen=맡겨 두다 (열쇠·보증금)",
   e:[["Bitte hinterlassen Sie eine Nachricht.","메시지를 남겨 주십시오."]]},
  {i:"wrong",ty:"비분리",n:"뒤에서 속임",d:"보이지 않는 뒤쪽에서 일을 꾸밉니다.",
   v:"hintergehen=속이다, 배신하다|hinterziehen=(세금을) 빼돌리다|hintertreiben=몰래 방해하다",
   e:[["Er hat jahrelang Steuern hinterzogen.","그는 여러 해 동안 세금을 빼돌렸습니다."]]},
  {i:"check",ty:"비분리",n:"뒤를 캐물음",d:"겉으로 보이는 것 뒤에 무엇이 있는지 묻습니다.",
   v:"hinterfragen=당연해 보이는 것을 따져 묻다",
   e:[["Man sollte Nachrichten kritisch hinterfragen.","뉴스는 비판적으로 따져 봐야 합니다."]]}
 ],
 t:"hinter-는 ‘뒤에’입니다. 뒤에 남기면 hinterlassen, 뒤에서 속이면 hintergehen, 뒤를 캐면 hinterfragen입니다.",
 vs:[
  ["zurück-","zurücklassen은 물건이나 사람을 두고 떠나는 것, hinterlassen은 메시지·흔적·유산을 남기는 것입니다.","das Gepäck zurücklassen · eine Nachricht hinterlassen","짐을 두고 떠나다 · 메시지를 남기다"],
  ["nach-","nachfragen은 다시 물어 확인하는 것, hinterfragen은 당연해 보이는 것을 의심하고 따지는 것입니다.","beim Amt nachfragen · eine Regel hinterfragen","관청에 다시 문의하다 · 규칙이 왜 그런지 따져 묻다"],
  ["hinterher-","뒤쫓아 간다는 뜻은 분리전철 hinterher-로 말합니다.","Er läuft dem Bus hinterher.","그는 버스를 쫓아 달려가요."]
 ],
 form:[
  "분리로 쓰는 것은 일부 지역의 구어뿐입니다. ‘비분리’로 기억하면 됩니다: hinterlassen, zu hinterlassen."
 ],
 err:[
  ["Er hat eine Nachricht hintergelassen.","Er hat eine Nachricht hinterlassen.","hinterlassen은 비분리입니다."]
 ],
 nom:"der Hintergrund=배경|die Hinterlassenschaft=남긴 것, 유산"},

{k:"voll",p:"voll-",g:"dual",lv:"B1",
 core:"가득 채웁니다. 끝까지 채워 이룹니다.",
 src:"형용사 voll(가득한)에서 왔습니다.",
 mv:[["분리","volltanken","Ich tanke das Auto voll.","vollgetankt","vollzutanken"],["비분리","vollenden","Er vollendet sein Werk.","vollendet","zu vollenden"]],
 s:[
  {i:"full",ty:"분리",n:"가득",d:"눈에 보이게 가득 채웁니다.",
   v:"volltanken=기름을 가득 넣다|vollmachen=가득 채우다|vollschreiben=빽빽하게 쓰다|vollstopfen=꽉꽉 채워 넣다|volllaufen=가득 차다|vollpacken=가득 싣다",
   e:[["Ich muss noch volltanken.","기름을 가득 넣어야 해요."]]},
  {i:"end",ty:"비분리",n:"끝까지 이룸 (글말)",d:"모자람 없이 끝을 맺습니다. 글에서만 쓰는 동사 몇 개입니다.",
   v:"vollenden=완성하다|vollbringen=해내다, 이룩하다|vollziehen=집행하다; (sich) 이루어지다|vollstrecken=(판결을) 집행하다",
   e:[["Er hat sein Werk kurz vor seinem Tod vollendet.","그는 세상을 떠나기 직전에 작품을 완성했습니다."]]}
 ],
 t:"voll은 ‘가득’입니다. 눈에 보이게 가득 채우면 분리, ‘끝까지 채워 이루다’라는 굳은 글말은 비분리입니다.",
 vs:[
  ["füllen","füllen은 채우다, vollmachen은 가득 채우다, ausfüllen은 서식의 빈칸을 채우다, auffüllen은 줄어든 것을 다시 채우다, nachfüllen은 더 채워 넣다입니다.","ein Formular ausfüllen · das Glas nachfüllen","서식을 채워 쓰다 · 잔을 더 채우다"],
  ["beenden","beenden은 끝내다, abschließen은 매듭지어 마치다, vollenden은 흠 없이 완성하다(글말)입니다.","die Arbeit beenden · das Studium abschließen · ein Kunstwerk vollenden","일을 끝내다 · 학업을 마치다 · 예술 작품을 완성하다"]
 ],
 form:[
  "분리: vollgetankt, vollzutanken. 비분리: vollendet, zu vollenden."
 ],
 err:[],
 nom:"die Vollendung=완성|vollständig=빠짐없는, 완전한|vollkommen=흠 없는; 완전히"}
);
