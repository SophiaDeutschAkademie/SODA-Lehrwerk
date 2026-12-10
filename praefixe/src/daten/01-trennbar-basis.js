/* 분리전철 · 기본 (전치사에서 온 전철 10개)
   항목 형식은 praefixe/README.md 「원고 형식」에 있습니다. */
P.push(
{k:"ab",p:"ab-",g:"sep1",lv:"A2",
 core:"붙어 있던 데서 떨어져 나갑니다.",
 src:"전치사 ab(~에서 떨어져, ~부터)에서 왔습니다.",
 mv:[["분리","abholen","Ich hole dich um acht ab.","abgeholt","abzuholen"]],
 s:[
  {i:"away",n:"떠나기 · 출발",d:"있던 곳에서 떨어져 나갑니다. 기차나 비행기가 정해진 곳을 떠나는 것, 가던 길에서 벗어나는 것이 여기에 듭니다.",
   v:"abfahren=출발하다 (차·기차가)|abfliegen=출발하다 (비행기가)|abreisen=(여행지를) 떠나다|abbiegen=(길에서) 꺾어 들다|abholen=가서 데려오다, 찾아오다|abschicken=부치다, 발송하다|abgeben=내다, 맡기다",
   e:[["Der Zug fährt um 9:15 Uhr von Gleis 3 ab.","기차는 9시 15분에 3번 선로에서 출발합니다."],["Biegen Sie an der Ampel links ab.","신호등에서 왼쪽으로 꺾으세요."]]},
  {i:"detach",n:"떼어 내기",d:"붙어 있던 것을 떼거나 잘라서 떨어뜨립니다. 겉에 묻은 것을 씻어 내고 닦아 내는 것도 같은 그림입니다.",
   v:"abnehmen=(모자·안경을) 벗다; (수화기를) 들다|abschneiden=잘라 내다|abreißen=뜯어내다; 철거하다|abmachen=떼다|abwaschen=씻어 내다, 설거지하다|abtrocknen=물기를 닦다|abwischen=닦아 내다|abziehen=벗겨 내다; (값을) 빼다",
   e:[["Nimm bitte im Unterricht die Mütze ab.","수업 중에는 모자를 벗어 주세요."]]},
  {i:"down",n:"아래로",d:"높은 데서 떨어져 내려옵니다.",
   v:"absteigen=(자전거·말에서) 내리다; 강등되다|abstürzen=추락하다; (컴퓨터가) 멈춰 버리다|absetzen=내려놓다; (약을) 끊다|abstellen=내려놓다, 세워 두다; 끄다|ablegen=(겉옷을) 벗어 놓다; (시험을) 치르다|absinken=가라앉다, 내려가다",
   e:[["Mein Computer ist schon wieder abgestürzt.","제 컴퓨터가 또 멈춰 버렸어요."]]},
  {i:"off",n:"끊기 · 취소",d:"이어져 있던 것을 끊습니다. 전기를 끊으면 끄기, 약속을 끊으면 취소, 하던 일을 끊으면 중단입니다.",
   v:"absagen=(약속·행사를) 취소하다|abbrechen=중단하다; 부러뜨리다|abschalten=(전원·기계를) 끄다; 머리를 식히다|abbestellen=(주문·구독을) 취소하다|abmelden=탈퇴·전출을 신고하다|ablehnen=거절하다|abschaffen=없애다, 폐지하다",
   e:[["Ich muss den Termin leider absagen.","죄송하지만 약속을 취소해야 해요."]]},
  {i:"less",n:"줄어듦",d:"양이나 세기가 떨어집니다.",
   v:"abnehmen=줄다; 살이 빠지다|abkühlen=식다, 식히다|abklingen=(통증·열이) 가라앉다|abbauen=줄이다; 철거하다|abflauen=(바람·열기가) 잦아들다",
   e:[["Ich habe in drei Monaten fünf Kilo abgenommen.","석 달 동안 5킬로그램이 빠졌어요."]]},
  {i:"end",n:"끝까지 마무리",d:"남은 것 없이 끝을 맺습니다.",
   v:"abschließen=잠그다; (학업을) 마치다; (계약을) 맺다|abwarten=(끝날 때까지) 기다려 보다|ablaufen=(기한이) 끝나다; 진행되다|abarbeiten=하나씩 처리해 없애다|abbezahlen=다 갚다",
   e:[["Mein Reisepass läuft nächsten Monat ab.","제 여권은 다음 달에 만료돼요."]]},
  {i:"copy",n:"보고 옮기기",d:"원본에서 내용을 떼어 다른 곳에 옮깁니다.",
   v:"abschreiben=베껴 쓰다|abmalen=보고 그리다|abzeichnen=보고 그리다|abtippen=보고 타자로 옮기다|abgucken=(구어) 보고 따라 하다, 커닝하다|abbilden=그림으로 나타내다",
   e:[["Er hat die Lösung von seinem Nachbarn abgeschrieben.","그는 옆 사람 답을 보고 베꼈어요."]]}
 ],
 t:"ab은 ‘떨어짐’입니다. 자리에서 떨어지면 출발, 붙은 것을 떨어뜨리면 제거, 이어진 것을 끊으면 취소, 양이 떨어지면 감소입니다.",
 vs:[
  ["weg-","ab-는 붙어 있던 곳에서 떨어지는 순간을, weg-는 떠나서 그 자리에 없다는 결과를 말합니다.","Der Zug fährt gleich ab. · Meine Eltern sind weggefahren.","기차가 곧 출발해요. · 부모님은 (여행을) 떠나고 안 계세요."],
  ["los-","losfahren은 ‘이제 움직이기 시작한다’, abfahren은 ‘정해진 곳과 시각에 떠난다’입니다.","Fahren wir los? · Der Bus fährt um 8 Uhr ab.","이제 출발할까요? · 버스는 8시에 출발해요."],
  ["aus-","일상에서 끄는 것은 ausmachen·ausschalten, 전원이나 시설을 아예 차단하는 것은 abschalten입니다.","Mach bitte das Licht aus. · Das Kraftwerk wurde abgeschaltet.","불을 꺼 주세요. · 발전소 가동이 중단되었습니다."]
 ],
 form:[
  "abnehmen은 뜻이 여럿입니다: den Hörer abnehmen(전화를 받다), fünf Kilo abnehmen(5킬로그램이 빠지다), jemandem die Tasche abnehmen(가방을 받아 들어 주다).",
  "abholen은 사람이면 ‘데리러 가다’, 물건이면 ‘찾으러 가다’입니다: Ich hole dich vom Bahnhof ab. / Ich hole das Paket ab."
 ],
 err:[
  ["Der Zug abfährt um neun Uhr.","Der Zug fährt um neun Uhr ab.","분리전철은 문장 끝으로 갑니다."],
  ["Ich habe den Termin abgesagen.","Ich habe den Termin abgesagt.","sagen은 규칙 동사입니다: abgesagt."]
 ],
 nom:"die Abfahrt=출발|der Abflug=출발 (비행기)|der Abschied=작별|der Absender=보내는 사람|die Absage=취소, 거절|der Abschluss=졸업, 마무리|der Abfall=쓰레기"},

{k:"an",p:"an-",g:"sep1",lv:"A1",
 core:"대상에 가서 닿습니다.",
 src:"전치사 an(~에 붙어서)에서 왔습니다.",
 mv:[["분리","anrufen","Ich rufe dich morgen an.","angerufen","anzurufen"]],
 s:[
  {i:"attach",n:"닿기 · 붙이기 · 입기",d:"물건이 다른 물건이나 몸에 가서 닿습니다. 옷이 몸에 닿으면 입기입니다.",
   v:"anziehen=(옷을) 입다|anprobieren=입어 보다|anfassen=손대다, 만지다|ankleben=붙이다|anschnallen=(sich) 안전띠를 매다|anlehnen=(sich) 기대다|anhängen=걸다; (파일을) 첨부하다|anschließen=연결하다|anbringen=달다, 설치하다|anstoßen=건배하다; 툭 부딪치다",
   e:[["Zieh dir eine Jacke an, es ist kalt draußen.","겉옷을 입으세요, 밖이 추워요."],["Kann ich die Hose mal anprobieren?","이 바지 한번 입어 봐도 돼요?"]]},
  {i:"toward",n:"상대를 향해",d:"말이나 눈길, 행동이 상대에게 가서 닿습니다. 닿는 상대가 4격 목적어가 됩니다.",
   v:"ansehen=바라보다|anschauen=바라보다|anrufen=전화하다|ansprechen=말을 걸다|anlächeln=(~를 보고) 미소 짓다|anschreien=(~에게) 소리를 지르다|anlügen=(~에게) 거짓말하다|anschreiben=(~에게) 글로 연락하다|anbieten=권하다, 제공하다|anstarren=빤히 쳐다보다",
   e:[["Ich rufe dich heute Abend an.","오늘 저녁에 전화할게요."],["Warum siehst du mich so an?","왜 저를 그렇게 쳐다봐요?"]]},
  {i:"arrive",n:"도착 · 등록",d:"목적지에 가서 닿습니다. 관청이나 학원에 ‘왔다’고 알리는 것이 anmelden입니다.",
   v:"ankommen=도착하다|anreisen=(여행지에) 도착하다|anmelden=등록하다, 신청하다|anlegen=(배가) 닿다",
   e:[["Wann kommt der Zug in Berlin an?","기차는 베를린에 언제 도착해요?"]]},
  {i:"on",n:"켜기 · 시작",d:"불이나 전기가 닿아 켜집니다. 일에 손을 대면 시작입니다.",
   v:"anmachen=켜다|anschalten=켜다|anzünden=불을 붙이다|anfangen=시작하다|anlassen=(시동을) 걸다; 켜 둔 채로 두다|anspringen=(시동이) 걸리다",
   e:[["Mach bitte das Licht an.","불을 켜 주세요."],["Wann fängt der Kurs an?","수업은 언제 시작해요?"]]},
  {i:"little",n:"살짝 · 처음만",d:"끝까지 하지 않고 대상에 닿기만 합니다. 일의 첫 부분만 건드린다는 뜻이 됩니다.",
   v:"anbraten=겉만 살짝 굽다|antippen=톡 건드리다|anschneiden=첫 조각을 자르다; (화제를) 꺼내다|andeuten=넌지시 비치다|anlesen=앞부분만 읽다|anzahlen=계약금을 내다|anbeißen=한 입 베어 물다",
   e:[["Braten Sie das Fleisch zuerst kurz an.","고기를 먼저 겉만 살짝 구우세요."]]},
  {i:"more",n:"늘어남",d:"위로 닿을 만큼 차오릅니다.",
   v:"ansteigen=(수치가) 오르다|anwachsen=불어나다|ansammeln=(sich) 쌓이다, 모이다|anhäufen=쌓아 모으다|anschwellen=부어오르다, 불어나다",
   e:[["Die Preise sind stark angestiegen.","물가가 크게 올랐습니다."]]}
 ],
 t:"an은 ‘닿음’입니다. 몸에 닿으면 입기, 말과 눈길이 닿으면 걸기와 바라보기, 목적지에 닿으면 도착, 불이 닿으면 켜짐입니다.",
 vs:[
  ["zu-","ansehen은 대상을 똑바로 바라보는 것(4격), zusehen은 벌어지는 일을 옆에서 지켜보는 것(3격)입니다.","Sieh mich bitte an. · Ich sehe den Kindern beim Spielen zu.","저를 봐 주세요. · 저는 아이들이 노는 것을 지켜봐요."],
  ["ein-","불(Licht)은 anmachen, 기기는 anmachen과 einschalten 둘 다 씁니다. einschalten은 설명서와 안내문의 말입니다.","Mach das Licht an. · Schalten Sie das Gerät ein.","불을 켜요. · 기기의 전원을 켜십시오."],
  ["auf- · um-","옷·신발·장갑은 anziehen, 모자·안경·마스크는 aufsetzen, 목도리·넥타이는 umbinden입니다.","die Jacke anziehen · die Brille aufsetzen · den Schal umbinden","겉옷을 입다 · 안경을 쓰다 · 목도리를 두르다"]
 ],
 form:[
  "상대를 향하는 an-동사는 4격 목적어를 씁니다: jemanden anrufen, ansehen, ansprechen. 한국어 ‘~에게’에 끌려 3격을 쓰지 않습니다.",
  "ankommen auf + 4격은 ‘~에 달려 있다’입니다: Es kommt auf das Wetter an.",
  "sich(3격) etwas ansehen은 ‘찬찬히 보다, 구경하다’입니다: Ich sehe mir den Film an."
 ],
 err:[
  ["Ich rufe dir morgen an.","Ich rufe dich morgen an.","anrufen은 4격 목적어를 씁니다."],
  ["Wir sind um acht in Berlin angekommt.","Wir sind um acht in Berlin angekommen.","kommen은 불규칙 동사입니다: angekommen."]
 ],
 nom:"die Ankunft=도착|der Anruf=전화|der Anfang=시작|das Angebot=제안; 할인 상품|die Anmeldung=등록, 신청|der Anschluss=연결; 갈아탈 차편|die Anzeige=광고; 신고"},

{k:"auf",p:"auf-",g:"sep1",lv:"A1",
 core:"위로 올라갑니다. 닫힌 것이 열립니다.",
 src:"전치사 auf(~위에)에서 왔습니다.",
 mv:[["분리","aufstehen","Ich stehe um sechs Uhr auf.","aufgestanden","aufzustehen"]],
 s:[
  {i:"up",n:"위로",d:"아래에 있던 것이 위로 올라갑니다. 눕거나 앉아 있다가 몸을 세우는 것도 여기에 듭니다.",
   v:"aufstehen=일어나다|aufheben=집어 들다; 보관하다|aufsteigen=올라가다; 승격하다|aufspringen=벌떡 일어나다|aufblicken=올려다보다|aufwachsen=자라다|aufrichten=일으켜 세우다|auftauchen=(물 위로) 떠오르다; 나타나다",
   e:[["Ich stehe jeden Morgen um sechs Uhr auf.","저는 매일 아침 여섯 시에 일어나요."]]},
  {i:"open",n:"열기",d:"뚜껑이나 문이 위로, 바깥으로 젖혀집니다. 닫혀 있던 것이 열립니다.",
   v:"aufmachen=열다|aufschließen=(열쇠로) 열다|aufgehen=열리다; (해가) 뜨다|aufklappen=펴서 열다|aufreißen=찢어 열다; 홱 열다|aufdrehen=(수도꼭지를) 틀다|aufbrechen=부수어 열다; 길을 떠나다|aufhaben=(구어) 열려 있다 (가게가)|aufbleiben=열려 있다; 자지 않고 있다",
   e:[["Kannst du bitte das Fenster aufmachen?","창문 좀 열어 줄래요?"],["Die Sonne geht um sechs Uhr auf.","해는 여섯 시에 떠요."]]},
  {i:"ontop",n:"위에 올려놓기",d:"표면 위에 올려놓습니다. 종이 위에 올려놓으면 적기, 머리 위에 올려놓으면 쓰기입니다.",
   v:"aufsetzen=(모자·안경을) 쓰다|auflegen=올려놓다; 전화를 끊다|aufhängen=걸다, 널다|aufkleben=(위에) 붙이다|aufschreiben=적어 두다|aufbauen=세우다, 조립하다|aufstellen=세워 놓다|aufladen=싣다|auftragen=(크림·색을) 바르다|aufnehmen=녹음·촬영하다; 받아들이다",
   e:[["Schreiben Sie sich bitte die Adresse auf.","주소를 적어 두세요."]]},
  {i:"start",n:"깨어남 · 갑자기 나타남",d:"가라앉아 있던 것이 위로 솟아오릅니다. 잠에서 솟아오르면 깨어남, 눈앞에 솟아오르면 눈에 띔입니다.",
   v:"aufwachen=잠이 깨다|aufwecken=깨우다|auffallen=눈에 띄다|auftreten=등장하다; (문제가) 생기다|aufregen=(sich) 흥분하다, 화내다|aufleuchten=불이 번쩍 들어오다|aufschreien=비명을 지르다|aufblühen=활짝 피다; 생기를 띠다",
   e:[["Ich bin heute schon um fünf aufgewacht.","오늘은 벌써 다섯 시에 잠이 깼어요."]]},
  {i:"empty",n:"남김없이 · 끝냄",d:"있던 것을 바닥이 드러날 때까지 다 씁니다. 영어 eat up, use up, give up의 up과 같은 쓰임입니다.",
   v:"aufessen=다 먹다|aufbrauchen=다 써 버리다|aufhören=그만두다, 그치다|aufgeben=포기하다; (숙제를) 내다; (소포를) 부치다|auflösen=녹이다, 풀다; 해산하다|aufteilen=나누어 주다|aufräumen=치우다, 정리하다|aufkaufen=몽땅 사들이다",
   e:[["Die Kinder haben den ganzen Kuchen aufgegessen.","아이들이 케이크를 남김없이 다 먹었어요."],["Es hat aufgehört zu regnen.","비가 그쳤어요."]]},
  {i:"again",n:"다시 채움 · 새롭게",d:"내려간 것을 다시 위로 끌어올립니다.",
   v:"aufladen=충전하다|aufwärmen=데우다|auffrischen=(기억·실력을) 되살리다|auffüllen=다시 채우다|aufholen=따라잡다, 만회하다|aufbessern=(성적·수입을) 끌어올리다|aufarbeiten=밀린 것을 처리하다|aufpumpen=바람을 넣다",
   e:[["Ich muss mein Handy aufladen.","휴대폰을 충전해야 해요."]]},
  {i:"idea",n:"통째로 외우는 낱말",d:"전철의 그림만으로는 뜻을 짐작하기 어려운 동사입니다.",
   v:"aufpassen=주의하다; 돌보다|auffordern=요구하다, 청하다|aufführen=공연하다|aufhalten=붙잡아 두다; (sich) 머무르다|aufklären=밝혀내다; 알려 주다",
   e:[["Pass auf, die Straße ist glatt!","조심하세요, 길이 미끄러워요!"]]}
 ],
 t:"auf는 ‘위로’와 ‘열림’입니다. 몸이 위로 가면 일어남, 뚜껑이 위로 가면 열림, 잠에서 위로 올라오면 깨어남입니다. 바닥이 드러나도록 다 쓰는 것도 auf입니다.",
 vs:[
  ["zu-","auf-는 열림, zu-는 닫힘으로 짝을 이룹니다.","aufmachen ↔ zumachen · aufschließen ↔ zuschließen · Das Geschäft hat auf / zu.","열다 ↔ 닫다 · (열쇠로) 열다 ↔ 잠그다 · 가게가 열려 / 닫혀 있어요."],
  ["aus-","먹는 것을 남김없이 먹으면 aufessen, 마실 것을 남김없이 마시면 austrinken입니다.","Iss bitte auf. · Trink bitte aus.","남기지 말고 다 드세요. · 남기지 말고 다 마시세요."],
  ["er-","aufwachen은 일상어, erwachen은 글말입니다.","Ich bin früh aufgewacht. · Im Frühling erwacht die Natur.","일찍 잠이 깼어요. · 봄에는 자연이 깨어납니다."]
 ],
 form:[
  "aufstehen, aufwachen, aufgehen은 자세나 상태가 바뀌는 동사라 sein으로 현재완료를 만듭니다: Ich bin aufgestanden.",
  "auflegen은 수화기를 내려놓던 데서 ‘전화를 끊다’가 되었습니다.",
  "aufhören mit + 3격, aufhören zu + 동사: Hör bitte damit auf. / Es hört auf zu regnen."
 ],
 err:[
  ["Ich habe um sieben Uhr aufgestanden.","Ich bin um sieben Uhr aufgestanden.","aufstehen은 sein으로 현재완료를 만듭니다."],
  ["Ich aufstehe jeden Tag um sieben.","Ich stehe jeden Tag um sieben auf.","분리전철은 문장 끝으로 갑니다."]
 ],
 nom:"der Aufzug=승강기|die Aufgabe=과제|der Aufenthalt=체류|die Aufnahme=녹음, 촬영; 받아들임|der Auftrag=주문, 임무|der Aufstieg=상승, 승격|die Aufmerksamkeit=주의, 관심"},

{k:"aus",p:"aus-",g:"sep1",lv:"A1",
 core:"안에서 밖으로 나옵니다.",
 src:"전치사 aus(~에서 밖으로)에서 왔습니다.",
 mv:[["분리","aussteigen","Wir steigen hier aus.","ausgestiegen","auszusteigen"]],
 s:[
  {i:"out",n:"밖으로",d:"안에 있던 사람이나 물건이 밖으로 나옵니다.",
   v:"ausgehen=외출하다, 놀러 나가다|aussteigen=(차에서) 내리다|auspacken=(짐을) 풀다|ausziehen=(옷을) 벗다; 이사 나가다|ausatmen=숨을 내쉬다|ausleihen=빌려주다; 빌리다|ausgeben=(돈을) 쓰다|auswandern=(다른 나라로) 이민 가다|ausdrucken=출력하다|ausschneiden=오려 내다|ausschütten=쏟아 내다",
   e:[["Wir steigen an der nächsten Haltestelle aus.","우리는 다음 정류장에서 내려요."]]},
  {i:"off",n:"끄기 · 꺼짐",d:"전기나 불이 밖으로 나가 버립니다.",
   v:"ausmachen=끄다|ausschalten=끄다|ausgehen=(불·전기가) 꺼지다|ausblasen=불어서 끄다",
   e:[["Hast du den Herd ausgemacht?","레인지 불 껐어요?"]]},
  {i:"empty",n:"끝까지 · 남김없이",d:"안에 있던 것이 다 나오면 속이 빕니다. 그래서 ‘끝까지, 남김없이’가 됩니다.",
   v:"austrinken=다 마시다|ausschlafen=푹 자다|ausfüllen=(서식을) 채워 쓰다|ausreden=말을 끝까지 하다|ausruhen=(sich) 푹 쉬다|ausverkaufen=다 팔다 (ausverkauft 매진된)|ausbilden=(직업) 교육을 시키다|ausgehen=(물건·돈이) 다 떨어지다|ausdiskutieren=끝까지 토론하다",
   e:[["Am Sonntag kann ich endlich ausschlafen.","일요일에는 드디어 푹 잘 수 있어요."],["Lass mich bitte ausreden.","제 말을 끝까지 들어 주세요."]]},
  {i:"pick",n:"골라내기 · 빠짐",d:"여럿 가운데 하나를 밖으로 뽑아냅니다. 뽑아 가지면 고르기, 뽑아 버리면 제외입니다.",
   v:"aussuchen=고르다|auswählen=선택하다|aussortieren=골라서 빼다|auslassen=빼먹다, 건너뛰다|ausschließen=제외하다; 못 들어오게 잠그다|ausfallen=(수업·행사가) 취소되다; (머리카락·이가) 빠지다|ausnehmen=예외로 하다",
   e:[["Such dir etwas aus, ich lade dich ein.","골라 보세요, 제가 살게요."],["Der Unterricht fällt heute aus.","오늘 수업은 없어요."]]},
  {i:"spread",n:"내놓아 보이기",d:"속에 있던 것을 밖으로 내놓아 보입니다. 생각을 내놓으면 표현, 속이 겉으로 드러나면 ‘~해 보이다’입니다.",
   v:"ausstellen=전시하다; (서류를) 발급하다|ausbreiten=펼치다|ausdrücken=표현하다; 짜내다|aussprechen=발음하다; (생각을) 말로 하다|aussehen=~해 보이다|ausrichten=(말을) 전하다|ausrufen=외치다; 방송으로 알리다|ausstrahlen=방송하다; (빛·분위기를) 내뿜다",
   e:[["Du siehst heute müde aus.","오늘 피곤해 보여요."],["Wie spricht man dieses Wort aus?","이 낱말은 어떻게 발음해요?"]]},
  {i:"idea",n:"통째로 외우는 낱말",d:"전철의 그림만으로는 뜻을 짐작하기 어려운 동사입니다.",
   v:"ausmachen=(약속을) 정하다; 상관이 되다|auskommen=(mit) ~로 꾸려 가다; ~와 잘 지내다|ausreichen=충분하다|auskennen=(sich) 잘 알다|ausprobieren=시험 삼아 해 보다|aushalten=견디다",
   e:[["Kennst du dich in Berlin gut aus?","베를린 지리를 잘 알아요?"],["Macht es Ihnen etwas aus, wenn ich das Fenster öffne?","창문을 열어도 괜찮으시겠어요?"]]}
 ],
 t:"aus는 ‘안에서 밖으로’입니다. 사람이 나오면 외출과 하차, 전기가 나가면 꺼짐, 속에 든 것이 다 나오면 ‘끝까지 다’입니다.",
 vs:[
  ["ein-","ein-은 안으로, aus-는 밖으로 짝을 이룹니다.","einsteigen ↔ aussteigen · einpacken ↔ auspacken · einziehen ↔ ausziehen · einatmen ↔ ausatmen","타다 ↔ 내리다 · 싸다 ↔ 풀다 · 이사 들어가다 ↔ 이사 나가다 · 들이쉬다 ↔ 내쉬다"],
  ["hinaus-","‘밖으로 걸어 나가다’는 hinausgehen(구어 rausgehen)입니다. ausgehen은 ‘놀러 나가다, 외출하다’로 뜻이 굳었습니다.","Er geht aus dem Zimmer hinaus. · Wir gehen heute Abend aus.","그는 방에서 나가요. · 우리는 오늘 저녁에 놀러 나가요."],
  ["ab-","ausschalten은 스위치를 끄는 것, abschalten은 전원이나 가동을 차단하는 것입니다.","den Fernseher ausschalten · den Strom abschalten","텔레비전을 끄다 · 전기를 차단하다"]
 ],
 form:[
  "ausgehen은 뜻이 셋입니다: 외출하다, (불이) 꺼지다, (돈·물건이) 다 떨어지다. von etwas ausgehen은 ‘~라고 전제하다’입니다.",
  "aussteigen aus + 3격: Ich steige aus dem Bus aus.",
  "ausleihen은 방향을 sich로 구분합니다: Ich leihe dir mein Rad aus.(빌려주다) / Ich leihe mir ein Buch aus.(빌리다)"
 ],
 err:[
  ["Ich bin aus dem Bus ausgestiegt.","Ich bin aus dem Bus ausgestiegen.","steigen은 불규칙 동사입니다: stieg – gestiegen."],
  ["Du aussiehst müde.","Du siehst müde aus.","분리전철은 문장 끝으로 갑니다."]
 ],
 nom:"der Ausgang=출구|der Ausflug=소풍, 나들이|die Ausstellung=전시회|die Ausbildung=직업 교육|der Ausweis=신분증|die Aussprache=발음|der Ausdruck=표현; 출력물|die Ausnahme=예외|die Aussicht=전망"},

{k:"bei",p:"bei-",g:"sep1",lv:"B1",
 core:"곁에 가서 보탭니다.",
 src:"전치사 bei(~곁에)에서 왔습니다. bei-동사는 수가 적고 대부분 B1 뒤에 나옵니다.",
 mv:[["분리","beibringen","Er bringt mir Deutsch bei.","beigebracht","beizubringen"]],
 s:[
  {i:"add",n:"곁에 더하기",d:"있던 것 곁에 무엇을 더 놓습니다.",
   v:"beilegen=동봉하다|beifügen=첨부하다|beitragen=(zu) 기여하다, 보태다|beisteuern=(돈·의견을) 보태다|beimischen=섞어 넣다",
   e:[["Jeder kann etwas zum Umweltschutz beitragen.","누구나 환경 보호에 무언가 보탤 수 있습니다."]]},
  {i:"together",n:"곁에 서기 · 들어가기",d:"사람이나 모임 곁으로 가서 한편이 됩니다.",
   v:"beitreten=(단체에) 가입하다|beistehen=곁에서 돕다|beiwohnen=(행사에) 참석하다|beipflichten=맞다고 동의하다",
   e:[["Sie ist letztes Jahr einem Sportverein beigetreten.","그녀는 작년에 스포츠 클럽에 가입했어요."]]},
  {i:"give",n:"곁에서 가르쳐 주기",d:"할 줄 모르는 사람 곁에 붙어서 할 수 있게 해 줍니다.",
   v:"beibringen=가르쳐 주다, 익히게 해 주다",
   e:[["Mein Opa hat mir das Schwimmen beigebracht.","할아버지가 저에게 수영을 가르쳐 주셨어요."]]},
  {i:"fix",n:"곁에 그대로 두기",d:"버리지 않고 곁에 둡니다.",
   v:"beibehalten=그대로 유지하다|beiseitelegen=옆에 따로 두다; (돈을) 모아 두다",
   e:[["Wir behalten den alten Plan bei.","우리는 기존 계획을 그대로 유지합니다."]]}
 ],
 t:"bei는 ‘곁’입니다. 곁에 놓으면 첨부, 곁에 서면 도움과 가입, 곁에서 알려 주면 가르침입니다.",
 vs:[
  ["unterrichten · lehren","beibringen은 할 줄 알게 ‘익혀 주는’ 일상어, unterrichten은 수업으로 가르치는 것, lehren은 글말입니다.","Kannst du mir das beibringen? · Sie unterrichtet Deutsch.","그거 저한테 가르쳐 줄 수 있어요? · 그녀는 독일어를 가르칩니다."],
  ["mit-","mit-은 같이 하는 것, bei-는 곁에서 보태는 것입니다.","an einem Projekt mitarbeiten · zum Erfolg beitragen","프로젝트에 함께 참여하다 · 성공에 기여하다"]
 ],
 form:[
  "beitreten, beistehen, beiwohnen, beipflichten은 3격 목적어를 씁니다: einem Verein beitreten.",
  "jemandem etwas beibringen: 사람은 3격, 가르치는 내용은 4격입니다."
 ],
 err:[
  ["Er hat mich Deutsch beigebracht.","Er hat mir Deutsch beigebracht.","배우는 사람은 3격입니다."]
 ],
 nom:"der Beitrag=기여; 회비; 기고문|der Beitritt=가입|die Beilage=곁들임 요리; (신문) 부록|der Beifall=박수갈채|das Beispiel=예"},

{k:"ein",p:"ein-",g:"sep1",lv:"A1",
 core:"밖에서 안으로 들어갑니다.",
 src:"전치사 in이 전철이 될 때의 꼴입니다. ‘하나’를 뜻하는 ein과는 관계가 없습니다.",
 mv:[["분리","einsteigen","Wir steigen in den Bus ein.","eingestiegen","einzusteigen"]],
 s:[
  {i:"in",n:"안으로",d:"밖에 있던 사람이나 물건이 안으로 들어갑니다.",
   v:"einsteigen=(차에) 타다|eintreten=들어가다; 가입하다|einpacken=싸다, 넣다|einziehen=이사 들어가다|einatmen=숨을 들이쉬다|einladen=초대하다; 싣다|einkaufen=장을 보다|einwerfen=(우체통·투입구에) 넣다|eingeben=입력하다|einzahlen=입금하다|einfüllen=부어 넣다|einreisen=입국하다",
   e:[["Bitte steigen Sie ein, der Zug fährt gleich ab.","타십시오, 기차가 곧 출발합니다."]]},
  {i:"on",n:"켜기 · 맞추기",d:"전기를 안으로 들여보냅니다.",
   v:"einschalten=켜다|einstecken=(플러그를) 꽂다; 주머니에 넣다|einstellen=(기기를) 맞추다, 설정하다",
   e:[["Schalten Sie bitte den Computer ein.","컴퓨터를 켜 주세요."]]},
  {i:"change",n:"새 상태로 들어감",d:"다른 상태 안으로 들어갑니다. 잠 속으로 들어가면 잠듦, 새 환경 속으로 들어가면 적응입니다.",
   v:"einschlafen=잠들다|einfrieren=얼다; 얼리다|eintreten=(일이) 일어나다|einleben=(sich) 적응해 자리 잡다|eingewöhnen=(sich) 익숙해지다|einarbeiten=(sich) 업무를 익히다|einüben=연습해 익히다",
   e:[["Ich bin gestern vor dem Fernseher eingeschlafen.","어제 텔레비전 앞에서 잠들었어요."]]},
  {i:"divide",n:"나누어 칸에 넣기",d:"정해진 칸이나 틀 안에 넣습니다.",
   v:"einteilen=나누다, 배분하다|einordnen=분류해 넣다|einplanen=계획에 넣다|einschließen=포함하다; 가두다|einbeziehen=포함시키다|eintragen=(명단·서식에) 적어 넣다",
   e:[["Du musst dir die Zeit besser einteilen.","시간을 더 잘 나눠 써야 해요."]]},
  {i:"less",n:"안쪽으로 무너짐 · 줄어듦",d:"안쪽으로 쪼그라들거나 무너져 내립니다.",
   v:"einlaufen=(빨래가) 줄어들다|einbrechen=무너져 내리다; 침입하다|einstürzen=붕괴하다|eingehen=(식물이) 죽다; (옷이) 줄다|einschränken=제한하다|einsparen=아끼다",
   e:[["Der Pullover ist beim Waschen eingelaufen.","스웨터가 빨다가 줄어들었어요."]]},
  {i:"idea",n:"통째로 외우는 낱말",d:"생각이 머릿속으로 ‘떨어져 들어오면’ einfallen입니다.",
   v:"einfallen=생각나다, 떠오르다|einsehen=납득하다, 잘못을 깨닫다|eingehen=(auf) ~에 응하다, 다루다|einsetzen=투입하다; (sich für) 힘쓰다",
   e:[["Mir fällt sein Name nicht ein.","그 사람 이름이 생각나지 않아요."]]}
 ],
 t:"ein은 ‘안으로’입니다. 사람이 들어가면 승차와 입주, 전기가 들어가면 켜짐, 잠 속으로 들어가면 잠듦입니다.",
 vs:[
  ["aus-","ein-은 안으로, aus-는 밖으로 짝을 이룹니다.","einschalten ↔ ausschalten · einreisen ↔ ausreisen · einräumen ↔ ausräumen","켜다 ↔ 끄다 · 입국하다 ↔ 출국하다 · (제자리에) 넣다 ↔ 꺼내 비우다"],
  ["hinein- · herein-","‘안으로 걸어 들어가다’는 hineingehen·hereinkommen(구어 reingehen·reinkommen)입니다. ein-만 붙은 동사는 뜻이 굳은 것이 많습니다.","Komm rein! · Wir treten in den Verein ein.","들어와요! · 우리는 그 클럽에 가입해요."],
  ["an-","기기를 켜는 것은 einschalten과 anmachen 둘 다 됩니다. 불(Licht)은 anmachen이 보통입니다.","den Computer einschalten · das Licht anmachen","컴퓨터를 켜다 · 불을 켜다"]
 ],
 form:[
  "einsteigen in + 4격, aussteigen aus + 3격, umsteigen in + 4격.",
  "einladen zu + 3격: Ich lade dich zum Essen ein.",
  "einschlafen은 상태가 바뀌는 동사라 sein을 씁니다. schlafen(자고 있다)은 haben입니다."
 ],
 err:[
  ["Ich habe gestern früh eingeschlafen.","Ich bin gestern früh eingeschlafen.","잠든 상태로 바뀌는 것이므로 sein을 씁니다."],
  ["Ich lade dich für das Essen ein.","Ich lade dich zum Essen ein.","einladen은 zu와 씁니다."]
 ],
 nom:"der Eingang=입구|der Eintritt=입장; 입장료|die Einladung=초대|der Einkauf=장보기|der Einwohner=주민|die Einführung=도입; 입문|der Einfluss=영향"},

{k:"mit",p:"mit-",g:"sep1",lv:"A1",
 core:"함께 합니다. 같이 데리고 갑니다.",
 src:"전치사 mit(~와 함께)에서 왔습니다.",
 mv:[["분리","mitkommen","Kommst du mit?","mitgekommen","mitzukommen"]],
 s:[
  {i:"together",n:"같이 움직임",d:"가는 사람에게 붙어 같이 갑니다. 물건이면 가지고, 사람이면 데리고 갑니다.",
   v:"mitkommen=같이 오다, 같이 가다|mitgehen=같이 가다|mitfahren=같이 타고 가다|mitnehmen=가지고 가다, 데리고 가다|mitbringen=가지고 오다, 데리고 오다|mitschicken=함께 보내다",
   e:[["Kommst du mit ins Kino?","영화관에 같이 갈래요?"]]},
  {i:"join",n:"같이 함 · 끼어듦",d:"남이 하는 일에 나도 낍니다.",
   v:"mitmachen=같이 하다, 참여하다|mitspielen=같이 놀다, 같이 경기하다|mitarbeiten=함께 일하다, 참여하다|mitsingen=따라 부르다|mitreden=말을 보태다, 한몫 끼다|mithelfen=거들다|mitbestimmen=함께 결정하다|mitfeiern=함께 축하하다",
   e:[["Wir spielen Fußball. Machst du mit?","우리 축구해요. 같이 할래요?"]]},
  {i:"give",n:"내용을 함께 나눔",d:"아는 것, 느끼는 것을 남과 함께 가집니다.",
   v:"mitteilen=알리다|mitbekommen=(구어) 알아채다, 듣게 되다|mitfühlen=함께 느끼다, 공감하다|mitdenken=함께 생각하다|mitschreiben=받아 적다|mithören=같이 듣다; 엿듣다|mitlesen=같이 읽다",
   e:[["Bitte teilen Sie uns Ihre neue Adresse mit.","새 주소를 저희에게 알려 주십시오."]]},
  {i:"after",n:"뒤처지지 않고 따라감",d:"앞서가는 것과 같은 속도로 갑니다.",
   v:"mitkommen=(수업을) 따라가다|mithalten=뒤처지지 않고 따라가다",
   e:[["Im Deutschkurs komme ich gut mit.","독일어 수업은 잘 따라가고 있어요."]]}
 ],
 t:"mit은 ‘함께’입니다. 같이 가면 동행, 같이 하면 참여, 아는 것을 같이 가지면 알림입니다.",
 vs:[
  ["mitnehmen · mitbringen","여기서 다른 곳으로 가져가면 mitnehmen, 말하는 사람이 있는 곳이나 목적지로 가져오면 mitbringen입니다.","Nimm einen Schirm mit. · Bring bitte Brot mit.","우산을 가지고 가세요. · 올 때 빵을 사 오세요."],
  ["zusammen-","mit-은 남이 하는 일에 내가 끼는 것, zusammen-은 모두가 대등하게 하나로 하는 것입니다.","Ich arbeite an dem Projekt mit. · Wir arbeiten zusammen.","저도 그 프로젝트에 참여해요. · 우리는 협력해요."],
  ["teilnehmen","mitmachen은 일상어, teilnehmen an은 공식적인 말입니다.","Machst du mit? · Ich nehme an dem Kurs teil.","같이 할래요? · 저는 그 과정에 참가합니다."]
 ],
 form:[
  "전치사 mit은 3격을 쓰지만 전철 mit-은 격을 정하지 않습니다. 격은 동사가 정합니다: jemandem etwas mitteilen, jemanden mitnehmen.",
  "Ich komme mit dir mit.처럼 전치사 mit과 전철 mit-이 한 문장에 함께 나올 수 있습니다."
 ],
 err:[
  ["Ich habe meine Schwester mitgebringt.","Ich habe meine Schwester mitgebracht.","bringen은 불규칙 동사입니다: brachte – gebracht."],
  ["Ja, ich mitkomme ins Kino.","Ja, ich komme mit ins Kino.","동사는 둘째 자리에 두고 전철은 떼어 뒤로 보냅니다."]
 ],
 nom:"der Mitarbeiter=직원|das Mitglied=회원|der Mitbewohner=같이 사는 사람|der Mitschüler=같은 반 친구|die Mitteilung=알림|das Mitleid=동정|das Mitgefühl=공감"},

{k:"nach",p:"nach-",g:"sep1",lv:"A2",
 core:"뒤를 따라갑니다.",
 src:"전치사 nach(~뒤에, ~을 향해)에서 왔습니다.",
 mv:[["분리","nachfragen","Ich frage morgen noch einmal nach.","nachgefragt","nachzufragen"]],
 s:[
  {i:"after",n:"뒤따라가기",d:"앞서가는 사람이나 물건 뒤를 따라갑니다.",
   v:"nachkommen=뒤따라오다, 뒤따라가다|nachgehen=뒤따라가다; (시계가) 늦게 가다|nachlaufen=뒤쫓아 달려가다|nachfahren=차로 뒤따라가다|nachschicken=(우편물을) 뒤따라 보내 주다|nachrücken=(빈자리로) 뒤따라 올라가다",
   e:[["Geht schon mal vor, ich komme gleich nach.","먼저 가세요, 저는 곧 뒤따라갈게요."]]},
  {i:"copy",n:"따라 하기",d:"남이 한 것을 보고 그대로 따릅니다.",
   v:"nachmachen=따라 하다, 흉내 내다|nachsprechen=따라 말하다|nachsingen=따라 부르다|nachahmen=모방하다|nachbauen=본떠 만들다|nachkochen=(요리법대로) 따라 만들다",
   e:[["Sprechen Sie bitte nach.","따라 말해 보세요."]]},
  {i:"add",n:"나중에 더 · 보충",d:"일이 끝난 뒤에 모자란 것을 채웁니다.",
   v:"nachholen=(못 한 것을) 나중에 보충하다|nachfüllen=다시 채우다|nachbestellen=추가로 주문하다|nachzahlen=추가로 내다|nachschenken=(잔을) 더 따르다|nachreichen=(서류를) 나중에 내다",
   e:[["Ich war krank und muss die Prüfung nachholen.","아파서 시험을 나중에 따로 봐야 해요."]]},
  {i:"check",n:"뒤를 캐어 확인",d:"사실의 뒤를 따라가 맞는지 확인합니다.",
   v:"nachsehen=확인해 보다|nachschauen=확인해 보다|nachfragen=다시 물어 확인하다, 문의하다|nachschlagen=(사전·책에서) 찾아보다|nachprüfen=다시 검사하다|nachzählen=다시 세어 보다|nachrechnen=다시 계산해 보다|nachlesen=(책에서) 찾아 읽다|nachdenken=(über) 곰곰이 생각하다|nachforschen=조사하다|nachweisen=증명하다",
   e:[["Ich weiß es nicht genau, ich sehe mal nach.","정확히는 모르겠어요, 한번 확인해 볼게요."]]},
  {i:"less",n:"뒤로 물러남 · 약해짐",d:"앞으로 밀던 힘이 뒤로 빠집니다.",
   v:"nachlassen=약해지다, 줄어들다|nachgeben=굽히다, 양보하다",
   e:[["Die Schmerzen lassen langsam nach.","통증이 서서히 줄어들고 있어요."]]}
 ],
 t:"nach는 ‘뒤따름’입니다. 사람 뒤를 따르면 뒤따라가기, 행동을 따르면 흉내, 일이 끝난 뒤에 하면 보충, 사실의 뒤를 캐면 확인입니다.",
 vs:[
  ["wieder-","nach-는 모자란 것을 나중에 채우는 것, wieder-는 같은 것을 한 번 더 하는 것입니다.","die Prüfung nachholen · die Prüfung wiederholen","못 본 시험을 나중에 보다 · 시험을 다시 보다"],
  ["vor-","vor-는 먼저·앞에서, nach-는 나중에·뒤에서입니다.","vormachen ↔ nachmachen · vorsprechen ↔ nachsprechen · Die Uhr geht vor ↔ nach.","시범을 보이다 ↔ 따라 하다 · 먼저 말해 주다 ↔ 따라 말하다 · 시계가 빨리 가요 ↔ 늦게 가요."],
  ["überlegen","nachdenken über는 곰곰이 따져 생각하는 과정, sich etwas überlegen은 결정을 앞두고 따져 보는 것입니다.","Ich denke über das Problem nach. · Ich überlege mir, ob ich mitkomme.","그 문제를 곰곰이 생각해요. · 같이 갈지 생각해 볼게요."]
 ],
 form:[
  "nachdenken über + 4격: Ich denke über deinen Vorschlag nach.",
  "따라가는 대상은 3격입니다: jemandem nachlaufen, nachgehen, nachfahren."
 ],
 err:[
  ["Ich denke über dem Problem nach.","Ich denke über das Problem nach.","nachdenken über는 4격입니다."],
  ["Ich nachfrage morgen.","Ich frage morgen nach.","분리전철은 문장 끝으로 갑니다."]
 ],
 nom:"die Nachfrage=수요; 문의|der Nachteil=단점|der Nachname=성|der Nachmittag=오후|der Nachtisch=후식|die Nachhilfe=보충 지도, 과외|die Nachricht=소식, 메시지"},

{k:"vor",p:"vor-",g:"sep1",lv:"A2",
 core:"앞으로 나옵니다. 미리 합니다.",
 src:"전치사 vor(~앞에, ~전에)에서 왔습니다.",
 mv:[["분리","vorstellen","Ich stelle dir meine Freundin vor.","vorgestellt","vorzustellen"]],
 s:[
  {i:"front",n:"앞으로",d:"줄이나 무리의 앞쪽으로 나갑니다.",
   v:"vorgehen=먼저 가다; (시계가) 빨리 가다|vortreten=앞으로 나서다|vorfahren=앞으로 차를 대다|vorlassen=먼저 가게 해 주다|vorrücken=앞으로 당기다, 나아가다|vorbeugen=(sich) 몸을 앞으로 숙이다",
   e:[["Lassen Sie mich bitte vor, ich habe es eilig.","먼저 가게 해 주세요, 제가 급해서요."]]},
  {i:"before",n:"미리",d:"시간의 앞쪽에서, 곧 때가 오기 전에 합니다.",
   v:"vorbereiten=준비하다|vorbestellen=미리 주문하다, 예약하다|vorhaben=계획하고 있다|vornehmen=(sich) 마음먹다|vorsorgen=미리 대비하다|vorkochen=미리 요리해 두다|vorwarnen=미리 경고하다|vorarbeiten=미리 해 두다|vorziehen=앞당기다; 더 좋아하다",
   e:[["Was hast du am Wochenende vor?","주말에 무슨 계획이 있어요?"]]},
  {i:"show",n:"남들 앞에서 해 보이기",d:"보는 사람, 듣는 사람 앞에 내놓습니다.",
   v:"vorstellen=소개하다; (sich etwas) 상상하다|vorlesen=소리 내어 읽어 주다|vorspielen=연주해 보이다, 연기해 보이다|vormachen=시범을 보이다|vorführen=시연하다, 상영하다|vortragen=발표하다, 낭독하다|vorzeigen=내보이다|vorschlagen=제안하다|vorsingen=불러 보이다|vorlegen=내놓다, 제출하다",
   e:[["Darf ich Ihnen meine Kollegin vorstellen?","제 동료를 소개해 드려도 될까요?"],["Mama, liest du mir etwas vor?","엄마, 책 좀 읽어 주실래요?"]]},
  {i:"exist",n:"눈앞에 있음 · 일어남",d:"눈앞에 나와 있습니다. 그래서 ‘있다, 일어나다’가 됩니다.",
   v:"vorkommen=일어나다, 있다; ~처럼 느껴지다|vorliegen=(서류·결과가) 나와 있다|vorfinden=가서 보니 ~이 있다",
   e:[["So etwas kommt bei uns selten vor.","그런 일은 저희한테는 드물어요."],["Das kommt mir bekannt vor.","어디서 본(들은) 것 같아요."]]},
  {i:"against",n:"앞에 들이대기",d:"상대 앞에 잘못이나 규칙을 내밉니다.",
   v:"vorwerfen=비난하다, 탓하다|vorhalten=나무라다; 앞에 대다|vorschreiben=규정하다, 지시하다|vorgeben=~인 척하다; (기준을) 정해 주다|vortäuschen=꾸며 보이다",
   e:[["Sie wirft ihm vor, nie zuzuhören.","그녀는 그가 남의 말을 전혀 안 듣는다고 나무라요."]]}
 ],
 t:"vor는 ‘앞’입니다. 공간의 앞이면 앞으로 나감, 시간의 앞이면 미리, 사람들 앞이면 보여 주기입니다.",
 vs:[
  ["nach-","vor-는 먼저, nach-는 나중입니다.","vormachen ↔ nachmachen · vorbereiten ↔ nachbereiten","시범을 보이다 ↔ 따라 하다 · 미리 준비하다 ↔ 끝난 뒤 정리하다"],
  ["voraus- · vorher-","vor-는 뜻이 넓고, voraus-는 ‘남이나 일보다 앞서서’, vorher-는 ‘그 전에’라는 시간만 말합니다.","vorausgehen · voraussetzen · vorhersagen","앞서 가다 · 전제하다 · 예보하다"],
  ["zeigen","zeigen은 그냥 보여 주는 것, vorzeigen은 요구받아 내보이는 것, vormachen은 따라 하라고 해 보이는 것, vorführen은 여러 사람 앞에서 시연하는 것입니다.","den Ausweis vorzeigen · eine Übung vormachen · ein Gerät vorführen","신분증을 내보이다 · 동작을 시범 보이다 · 기기를 시연하다"]
 ],
 form:[
  "sich(4격) vorstellen은 ‘자기를 소개하다’, sich(3격) etwas vorstellen은 ‘상상하다’입니다: Ich stelle mich vor. / Ich stelle mir das vor.",
  "vorhaben은 zu 부정사와 자주 씁니다: Ich habe vor, nach Berlin zu ziehen."
 ],
 err:[
  ["Ich stelle mich vor, dass ich am Meer wohne.","Ich stelle mir vor, dass ich am Meer wohne.","‘상상하다’는 sich가 3격입니다."],
  ["Was vorhast du heute?","Was hast du heute vor?","분리전철은 문장 끝으로 갑니다."]
 ],
 nom:"der Vorname=이름|der Vormittag=오전|die Vorspeise=전채|der Vorteil=장점|der Vorschlag=제안|die Vorstellung=소개; 공연; 상상|die Vorbereitung=준비|die Vorsicht=조심|das Vorbild=본보기|das Vorurteil=선입견|der Vortrag=발표, 강연"},

{k:"zu",p:"zu-",g:"sep1",lv:"A2",
 core:"대상을 향해 갑니다. 끝까지 가서 닫습니다.",
 src:"전치사 zu(~에게, ~쪽으로)에서 왔습니다.",
 mv:[["분리","zumachen","Ich mache das Fenster zu.","zugemacht","zuzumachen"]],
 s:[
  {i:"close",n:"닫기 · 막기",d:"문이 문틀까지 끝까지 가면 닫힙니다. 열려 있던 틈을 덮어 막는 것도 zu입니다.",
   v:"zumachen=닫다|zuschließen=(열쇠로) 잠그다|zugehen=(문이) 닫히다|zudrehen=(수도꼭지를) 잠그다|zuklappen=탁 덮다, 닫다|zukleben=붙여서 봉하다|zudecken=덮어 주다|zuhalten=(손으로) 막다, 가리다|zuknöpfen=단추를 채우다|zubinden=묶어 매다|zuziehen=(커튼을) 치다",
   e:[["Mach bitte die Tür zu, es zieht.","문 좀 닫아 주세요, 바람이 들어와요."]]},
  {i:"toward",n:"상대를 향해",d:"귀나 눈, 몸짓이 상대 쪽을 향합니다. 향하는 상대는 3격입니다.",
   v:"zuhören=귀 기울여 듣다|zusehen=지켜보다|zuschauen=지켜보다, 구경하다|zuwinken=손을 흔들어 보이다|zulächeln=미소를 보내다|zunicken=고개를 끄덕여 보이다|zurufen=(~에게) 소리쳐 알리다|zugehen=(auf) 다가가다|zuwenden=(sich) ~쪽으로 돌아서다|zuprosten=잔을 들어 보이다",
   e:[["Hör mir bitte zu!","제 말 좀 들어 주세요!"]]},
  {i:"more",n:"더하기 · 늘어남",d:"있던 것 쪽으로 더 보탭니다.",
   v:"zunehmen=늘다; 살이 찌다|zulegen=(구어) 늘리다; 장만하다|zuzahlen=추가로 내다|zusteigen=(중간에) 올라타다|zuverdienen=(부수입을) 더 벌다",
   e:[["Im Urlaub habe ich zwei Kilo zugenommen.","휴가 때 2킬로그램이 쪘어요."]]},
  {i:"give",n:"누구 몫으로 보내기",d:"물건이나 일, 권리가 정해진 사람 쪽으로 갑니다.",
   v:"zuschicken=보내 주다|zusenden=보내 드리다|zustellen=배달하다|zuteilen=배정하다|zuordnen=(맞는 자리에) 짝지어 놓다|zuweisen=배정하다|zustehen=(권리로) ~의 몫이다|zutrauen=해낼 수 있다고 믿다|zumuten=(무리한 것을) 요구하다",
   e:[["Wir schicken Ihnen die Unterlagen per Post zu.","서류를 우편으로 보내 드리겠습니다."]]},
  {i:"ok",n:"받아들임 · 허락",d:"상대의 말이나 일 쪽으로 내 뜻을 보탭니다.",
   v:"zustimmen=동의하다|zugeben=인정하다, 시인하다|zusagen=승낙하다|zulassen=허용하다; (차량을) 등록하다|zugestehen=인정해 주다",
   e:[["Da stimme ich dir völlig zu.","그 점은 전적으로 동의해요."]]},
  {i:"idea",n:"손질해 마무리",d:"쓸 수 있는 상태가 될 때까지 끝까지 손봅니다.",
   v:"zubereiten=조리하다|zuschneiden=재단하다, 맞게 자르다",
   e:[["Mein Vater bereitet gerade das Abendessen zu.","아버지가 지금 저녁 식사를 준비하고 계세요."]]}
 ],
 t:"zu는 ‘~쪽으로 끝까지’입니다. 문이 문틀까지 가면 닫힘, 귀와 눈이 상대에게 가면 듣기와 지켜보기, 있던 것에 더 가면 증가입니다.",
 vs:[
  ["auf-","zu-는 닫힘, auf-는 열림으로 짝을 이룹니다.","zumachen ↔ aufmachen · Die Tür ist zu. ↔ Die Tür ist auf.","닫다 ↔ 열다 · 문이 닫혀 있어요. ↔ 문이 열려 있어요."],
  ["an-","zuhören은 귀를 기울이는 태도(3격), sich etwas anhören은 처음부터 끝까지 들어 보는 것(4격)입니다.","Hör mir zu! · Ich höre mir das Lied an.","제 말을 들어요! · 그 노래를 들어 볼게요."],
  ["ab- · ver-","잠그는 것은 abschließen이 가장 흔하고, zuschließen도 일상어입니다. verschließen은 열지 못하게 단단히 잠그거나 막는 것입니다.","Hast du die Tür abgeschlossen? · Die Flasche ist fest verschlossen.","문 잠갔어요? · 병이 꽉 닫혀 있어요."]
 ],
 form:[
  "상대를 향하는 zu-동사는 3격 목적어를 씁니다: jemandem zuhören, zusehen, zustimmen, zuwinken.",
  "zu는 네 가지로 쓰입니다: 전치사(zum Arzt), 부정사의 zu(zu lernen), 부사(zu teuer 너무 비싼), 전철(zumachen). 전철 zu-는 강세를 받습니다.",
  "전철 zu-와 부정사 zu가 겹치면 zuzumachen, zuzuhören이 됩니다: Vergiss nicht, das Fenster zuzumachen."
 ],
 err:[
  ["Ich höre dich zu.","Ich höre dir zu.","zuhören은 3격 목적어를 씁니다."],
  ["Ich habe die Tür zugemachen.","Ich habe die Tür zugemacht.","machen은 규칙 동사입니다: zugemacht."]
 ],
 nom:"die Zukunft=미래|der Zuschauer=관객, 시청자|der Zuhörer=청중|die Zunahme=증가|die Zusage=승낙|die Zustimmung=동의|der Zugang=접근, 출입|der Zustand=상태|der Zufall=우연"}
);
