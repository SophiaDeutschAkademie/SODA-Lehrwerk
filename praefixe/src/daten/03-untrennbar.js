/* 비분리전철: be-, emp-, ent-, er-, ge-, miss-, ver-, zer- 와 외래 전철 */
P.push(
{k:"be",p:"be-",g:"ins",lv:"A1",
 core:"동작을 대상에 곧바로 입힙니다.",
 src:"bei(곁에)와 뿌리가 같습니다. ‘둘레에, 곁에’에서 ‘대상에 직접 닿게’로 뜻이 바뀌었습니다.",
 mv:[["비분리","besuchen","Ich besuche meine Oma.","besucht","zu besuchen"]],
 s:[
  {i:"target",n:"전치사 없이 대상에 직접",d:"전치사를 거쳐 닿던 동작이 대상에 곧바로 닿습니다. 그래서 전치사가 사라지고 4격 목적어가 옵니다. 대상을 빠짐없이 다룬다는 느낌도 더해집니다.",
   v:"beantworten=(~에) 답하다|besprechen=(~을) 논의하다|besteigen=(~에) 오르다|bewohnen=(~에) 살다|betreten=(~에) 들어서다|beachten=(~을) 지키다, 유의하다|beurteilen=(~을) 평가하다|bezweifeln=(~을) 의심하다|bekämpfen=(~와) 싸워 없애다|befolgen=(규칙을) 따르다|bedienen=응대하다; (기계를) 다루다|beraten=(~에게) 조언해 주다|belügen=(~에게) 거짓말하다|bedrohen=(~를) 위협하다|beliefern=(~에게) 납품하다|bezahlen=(~의) 값을 치르다|beenden=(~을) 끝내다|bearbeiten=처리하다, 손보다",
   e:[["Bitte beantworten Sie alle Fragen.","모든 질문에 답해 주십시오."],["Wir müssen das noch im Team besprechen.","그건 팀에서 더 논의해야 해요."]]},
  {i:"equip",n:"무엇을 입히기 · 갖추어 주기",d:"대상에 무엇을 입히거나 갖추어 줍니다. 명사에서 만든 것이 많습니다. Note(점수)를 주면 benoten, Auftrag(일)을 주면 beauftragen입니다. beladen, bestreichen처럼 동사에서 만든 것은 대상 전체에 싣고 바른다는 뜻입니다.",
   v:"beschriften=글자를 써 넣다|benoten=점수를 매기다|beauftragen=일을 맡기다|benachrichtigen=소식을 알리다|beeinflussen=영향을 주다|beleuchten=조명을 비추다|bewässern=물을 대다|bepflanzen=식물을 심다|beladen=짐을 싣다|bedecken=덮다|bestreichen=(빵에) 바르다|bewaffnen=무장시키다|beschädigen=손상을 입히다",
   e:[["Die Lehrerin benotet die Aufsätze.","선생님이 작문에 점수를 매깁니다."]]},
  {i:"change",n:"그런 상태로 만들기",d:"형용사에서 만든 be-동사는 대상을 그 상태로 만든다는 뜻입니다. ruhig(차분한)하게 만들면 beruhigen입니다.",
   v:"beruhigen=진정시키다|befreien=풀어 주다|befeuchten=적시다|beschleunigen=빠르게 하다|bereichern=풍요롭게 하다|beunruhigen=불안하게 하다|bestärken=북돋우다|berichtigen=바로잡다|bestätigen=확인해 주다|befähigen=할 수 있게 해 주다",
   e:[["Beruhigen Sie sich bitte.","진정하세요."]]},
  {i:"idea",n:"통째로 외우는 낱말",d:"아주 자주 쓰지만 줄기 동사의 뜻에서 멀어진 동사입니다. 4격 목적어를 쓴다는 점은 같습니다.",
   v:"bekommen=받다|beginnen=시작하다|bestellen=주문하다|besuchen=방문하다; (학교에) 다니다|benutzen=사용하다|bedeuten=뜻하다|bestehen=합격하다; (aus) ~로 이루어지다|beschließen=결정하다|behaupten=주장하다|beweisen=증명하다|beschreiben=묘사하다|besorgen=구해 오다|behalten=간직하다, 갖고 있다|bemerken=알아채다|betreuen=돌보다|betragen=(금액이) ~이다|betreffen=관련되다|bewegen=움직이다|besitzen=소유하다",
   e:[["Ich habe eine E-Mail von ihr bekommen.","그녀한테서 이메일을 받았어요."]]},
  {i:"self",n:"sich와 쓰는 be-동사",d:"be-동사 가운데에는 sich와 함께 굳은 것이 많습니다. 뒤따르는 전치사와 함께 외웁니다.",
   v:"sich bedanken=(für) 고마워하다|sich bewerben=(um) 지원하다|sich beschweren=(über) 항의하다|sich beeilen=서두르다|sich beschäftigen=(mit) ~을 다루다, ~에 몰두하다|sich befinden=~에 있다|sich benehmen=행동하다|sich bemühen=(um) 애쓰다|sich beziehen=(auf) ~와 관련되다|sich beteiligen=(an) 참여하다|sich beklagen=(über) 불평하다",
   e:[["Ich möchte mich für Ihre Hilfe bedanken.","도와주셔서 감사드립니다."]]}
 ],
 t:"be-는 ‘대상에 직접’입니다. 전치사를 거치던 동작이 목적어에 곧바로 닿습니다. 그래서 be-동사는 거의 모두 4격 목적어를 씁니다.",
 vs:[
  ["전치사 + 기본 동사","뜻은 거의 같지만 be-동사는 전치사 없이 4격을 씁니다.","auf eine Frage antworten → eine Frage beantworten · über ein Problem sprechen → ein Problem besprechen · auf einen Berg steigen → einen Berg besteigen · auf die Regeln achten → die Regeln beachten","질문에 답하다 · 문제를 논의하다 · 산에 오르다 · 규칙을 지키다"],
  ["ver-","be-는 대상에 손을 대어 다듬는 것, ver-는 대상을 다른 것으로 바꿔 버리는 것입니다.","Holz bearbeiten · Holz zu Papier verarbeiten","나무를 다듬다 · 나무를 가공해 종이로 만들다"],
  ["erhalten · kriegen","‘받다’는 일상어 bekommen, 구어 kriegen, 격식 있는 글말 erhalten입니다.","Ich habe ein Paket bekommen. · Sie erhalten die Rechnung per Post.","소포를 받았어요. · 청구서는 우편으로 받으시게 됩니다."],
  ["werden","bekommen은 ‘받다’입니다. 영어 become(되다)과 모양만 닮았고, ‘되다’는 werden입니다.","Ich bekomme Hunger. · Ich werde müde.","배가 고파져요. · 피곤해져요."]
 ],
 form:[
  "be-동사의 과거분사에는 ge-가 붙지 않습니다: besucht, bekommen, bezahlt, begonnen.",
  "be-동사는 거의 모두 4격 목적어를 씁니다. 그래서 수동태로 바꾸기 쉽습니다: Die Frage wurde beantwortet.",
  "목적어 없이 쓰는 예외: bestehen aus / auf, beruhen auf, beginnen."
 ],
 err:[
  ["Ich habe meine Oma gebesucht.","Ich habe meine Oma besucht.","비분리동사의 과거분사에는 ge-가 없습니다."],
  ["Ich antworte die Frage.","Ich beantworte die Frage. / Ich antworte auf die Frage.","antworten은 auf와 쓰고, 전치사 없이 쓰려면 beantworten입니다."],
  ["Ich bekomme müde.","Ich werde müde.","‘~해지다’는 werden입니다."]
 ],
 nom:"der Besuch=방문|die Bestellung=주문|die Bedeutung=뜻|der Beginn=시작|die Beschreibung=묘사|der Bescheid=통지|der Beweis=증거|der Betrag=금액|die Bewerbung=지원"},

{k:"emp",p:"emp-",g:"ins",lv:"B1",
 core:"ent-가 f 앞에서 바뀐 꼴입니다. 동사는 세 개뿐입니다.",
 src:"ent-의 t가 뒤따르는 f에 끌려 p로 바뀐 것입니다.",
 mv:[["비분리","empfehlen","Ich empfehle dir den Film.","empfohlen","zu empfehlen"]],
 s:[
  {i:"take",n:"받아들임",d:"세 동사 모두 무엇인가를 ‘맞아들인다’는 그림입니다. 손님을 맞으면 empfangen, 느낌을 맞으면 empfinden, 좋은 것을 받아 가라고 권하면 empfehlen입니다.",
   v:"empfangen=맞이하다; 수신하다|empfehlen=추천하다|empfinden=느끼다",
   e:[["Können Sie mir ein gutes Restaurant empfehlen?","좋은 식당을 추천해 주시겠어요?"],["Wir wurden sehr herzlich empfangen.","우리는 아주 따뜻한 환대를 받았습니다."],["Ich empfinde das als ungerecht.","저는 그게 부당하다고 느껴요."]]}
 ],
 t:"emp-는 ent-의 다른 모양입니다. empfangen, empfehlen, empfinden과 그 가족(Empfang, Empfehlung, empfindlich)만 외우면 됩니다.",
 vs:[
  ["fühlen · spüren","fühlen은 몸과 마음으로 느끼는 것(가장 넓음), spüren은 몸으로 감지하는 것, empfinden은 어떻게 받아들여 느끼는지를 말하는 글말입니다.","Ich fühle mich gut. · Ich spüre den Wind. · Ich empfinde die Kälte als angenehm.","기분이 좋아요. · 바람이 느껴져요. · 저는 추위가 기분 좋게 느껴져요."],
  ["vorschlagen","empfehlen은 좋다고 권하는 것, vorschlagen은 ‘이렇게 하자’고 안을 내는 것입니다.","Ich empfehle dir den Film. · Ich schlage vor, ins Kino zu gehen.","그 영화를 추천해요. · 영화관에 가자고 제안해요."],
  ["bekommen","물건이나 소식을 받는 것은 bekommen·erhalten, 손님을 맞거나 전파를 수신하는 것은 empfangen입니다.","einen Brief bekommen · Gäste empfangen","편지를 받다 · 손님을 맞다"]
 ],
 form:[
  "셋 다 불규칙 동사입니다: empfehlen – empfahl – empfohlen (du empfiehlst), empfangen – empfing – empfangen (du empfängst), empfinden – empfand – empfunden."
 ],
 err:[
  ["Ich habe ihm das Buch empfehlt.","Ich habe ihm das Buch empfohlen.","empfehlen은 불규칙 동사입니다."]
 ],
 nom:"der Empfang=리셉션, 접수처; 수신|der Empfänger=받는 사람|die Empfehlung=추천|die Empfindung=느낌|empfindlich=예민한"},

{k:"ent",p:"ent-",g:"ins",lv:"B1",
 core:"붙어 있던 것을 떼어 냅니다. 벗어납니다.",
 src:"옛말 ant-(맞은편에, 떨어져)에서 왔습니다. Antwort(대답)에 옛 모양이 남아 있습니다.",
 mv:[["비분리","entscheiden","Ich entscheide mich morgen.","entschieden","zu entscheiden"]],
 s:[
  {i:"remove",n:"없애기 · 떼어 내기",d:"명사나 형용사가 나타내는 것을 대상에게서 떼어 냅니다. Schuld(죄)를 떼어 내면 entschuldigen, Spannung(긴장)을 떼어 내면 entspannen입니다.",
   v:"entfernen=없애다, 떼어 내다|entsorgen=(쓰레기를) 처리하다|entlasten=짐을 덜어 주다|entschuldigen=용서하다; (sich) 사과하다|entspannen=(sich) 긴장을 풀다, 쉬다|entkleiden=옷을 벗기다 (글말)|entwaffnen=무장을 풀게 하다|entgiften=독을 빼다|entmutigen=용기를 꺾다|entschärfen=(폭탄을) 해체하다; 누그러뜨리다|entkalken=석회를 없애다|enteisen=얼음을 없애다|entwerten=(표를) 개찰하다; 가치를 떨어뜨리다",
   e:[["Bitte entfernen Sie alle Aufkleber.","스티커를 모두 떼어 주십시오."],["Am Wochenende kann ich mich endlich entspannen.","주말에는 드디어 쉴 수 있어요."]]},
  {i:"reveal",n:"풀어서 드러냄",d:"덮인 것, 감긴 것, 잠긴 것을 풀어서 속을 드러냅니다. decken(덮다)의 반대가 entdecken, wickeln(감다)의 반대가 entwickeln입니다.",
   v:"entdecken=발견하다|entwickeln=개발하다, 발전시키다|entfalten=펼치다|enthüllen=폭로하다; 제막하다|entschlüsseln=암호를 풀다|entpacken=압축을 풀다|entsperren=잠금을 풀다|entriegeln=빗장을 풀다|entlarven=가면을 벗기다",
   e:[["Ich habe ein tolles Café entdeckt.","멋진 카페를 발견했어요."]]},
  {i:"escape",n:"달아남 · 빠져나감",d:"잡혀 있던 데서 떨어져 나갑니다. 벗어나는 대상은 3격으로 씁니다.",
   v:"entkommen=달아나다, 벗어나다|entfliehen=도망치다|entlaufen=(동물이) 달아나다|entgehen=놓치다; 피하다|entfallen=(기억에서) 빠져나가다; 취소되다|entlassen=해고하다; 퇴원시키다|entführen=납치하다|entziehen=빼앗다, 거두다|entnehmen=꺼내다; (글에서) 알아내다|entleihen=(도서관에서) 빌리다|entwenden=훔쳐 가다 (격식)",
   e:[["Der Fehler ist mir leider entgangen.","그 실수를 제가 미처 못 봤습니다."],["Er wurde gestern aus dem Krankenhaus entlassen.","그는 어제 퇴원했습니다."]]},
  {i:"start",n:"생겨나기 시작",d:"없던 것이 떨어져 나와 생기기 시작합니다.",
   v:"entstehen=생겨나다|entzünden=불을 붙이다; (sich) 염증이 생기다|entflammen=불붙다|entbrennen=(싸움이) 벌어지다|entspringen=(강이) 시작되다|entwerfen=초안을 잡다, 설계하다",
   e:[["Wie ist diese Idee entstanden?","이 아이디어는 어떻게 생겨났어요?"]]},
  {i:"idea",n:"통째로 외우는 낱말",d:"뜻이 굳었지만 그림은 남아 있습니다. scheiden(가르다)에서 온 entscheiden은 ‘갈라서 끝낸다’, Täuschung(착각)을 걷어 내는 enttäuschen은 ‘실망시키다’입니다.",
   v:"entscheiden=결정하다|entschließen=(sich) 결심하다|enthalten=들어 있다, 포함하다|entsprechen=맞다, 상응하다|enttäuschen=실망시키다|entgegnen=대꾸하다|entbehren=~없이 지내다",
   e:[["Ich kann mich nicht entscheiden.","결정을 못 하겠어요."]]}
 ],
 t:"ent-는 ‘떼어 냄’입니다. 덮개를 떼면 발견, 감긴 것을 풀면 발전, 죄를 떼면 용서, 긴장을 떼면 쉼입니다.",
 vs:[
  ["be- · ver-","be-와 ver-가 입히고 닫으면 ent-가 벗기고 엽니다.","belasten ↔ entlasten · bewaffnen ↔ entwaffnen · verschlüsseln ↔ entschlüsseln · verhüllen ↔ enthüllen · ermutigen ↔ entmutigen","짐을 지우다 ↔ 덜어 주다 · 무장시키다 ↔ 무장을 풀다 · 암호로 바꾸다 ↔ 암호를 풀다 · 가리다 ↔ 드러내다 · 용기를 주다 ↔ 꺾다"],
  ["weg- · raus-","일상어 wegmachen, rausnehmen에 대응하는 글말이 ent-입니다.","den Fleck wegmachen = den Fleck entfernen · etwas rausnehmen = etwas entnehmen","얼룩을 없애다 · 무엇을 꺼내다"],
  ["erfinden","있던 것을 찾아내면 entdecken, 없던 것을 만들어 내면 erfinden입니다.","einen neuen Stern entdecken · das Telefon erfinden","새 별을 발견하다 · 전화를 발명하다"]
 ],
 form:[
  "벗어나는 ent-동사는 3격과 씁니다: der Gefahr entgehen, dem Alltag entfliehen, Das ist mir entfallen.",
  "sich entschuldigen bei + 3격 für + 4격, sich entscheiden für + 4격, sich entschließen zu + 3격.",
  "f 앞에서는 emp-로 바뀝니다: empfangen, empfehlen, empfinden."
 ],
 err:[
  ["Entschuldigen Sie mir bitte.","Entschuldigen Sie mich bitte. / Entschuldigung!","entschuldigen은 4격 목적어를 씁니다."],
  ["Ich habe mich entgeschieden.","Ich habe mich entschieden.","비분리동사의 과거분사에는 ge-가 없습니다."]
 ],
 nom:"die Entscheidung=결정|die Entschuldigung=사과|die Entwicklung=발전, 개발|die Entdeckung=발견|die Entfernung=거리; 제거|die Entspannung=휴식|die Enttäuschung=실망|die Entstehung=생겨남"},

{k:"er",p:"er-",g:"ins",lv:"A2",
 core:"해 나가서 끝내 결과에 이릅니다.",
 src:"옛말 ur-(안에서 밖으로, 처음부터)와 뿌리가 같습니다. 그래서 erlauben–Urlaub, erteilen–Urteil이 짝입니다.",
 mv:[["비분리","erklären","Ich erkläre dir die Regel.","erklärt","zu erklären"]],
 s:[
  {i:"result",n:"애써서 얻어 냄",d:"줄기 동사가 나타내는 일을 해서 끝내 얻어 냅니다. lernen은 배우다, erlernen은 배워서 내 것으로 만들다입니다.",
   v:"erreichen=닿다; 이루다|erhalten=받다; 유지하다|erlernen=(기술을) 익혀 내다|erarbeiten=노력해서 얻다|erkämpfen=싸워서 얻다|erfragen=물어서 알아내다|erraten=알아맞히다|erfinden=발명하다; 지어내다|erwerben=얻다, 취득하다|erzielen=(성과를) 거두다|erledigen=처리해 끝내다|erfüllen=채우다, 이루다|ersparen=아껴 모으다; 겪지 않게 해 주다|erobern=정복하다|erwischen=(구어) 붙잡다",
   e:[["Wir haben unser Ziel erreicht.","우리는 목표를 이루었습니다."],["Hast du schon alles erledigt?","벌써 다 처리했어요?"]]},
  {i:"know",n:"알게 됨 · 겪게 됨",d:"앎이나 경험에 가서 닿습니다.",
   v:"erfahren=알게 되다; 겪다|erkennen=알아보다|erleben=겪다, 체험하다|erinnern=(sich an) 기억하다; 떠올리게 하다|erkundigen=(sich) 문의하다|erforschen=연구해 밝히다|ermitteln=조사해 알아내다|erscheinen=나타나다; 출간되다|ergeben=결과로 나오다; (sich) 드러나다",
   e:[["Ich habe erst heute davon erfahren.","저는 오늘에야 그 일을 알게 됐어요."],["Ich habe dich fast nicht erkannt.","하마터면 못 알아볼 뻔했어요."]]},
  {i:"become",n:"새 상태가 됨",d:"새 상태에 이릅니다. 목적어가 없고 sein으로 현재완료를 만듭니다. 일상에서는 werden + 형용사로 말하는 일이 더 많습니다.",
   v:"erwachen=깨어나다 (글말)|erkranken=병에 걸리다|erröten=얼굴이 붉어지다|erblühen=피어나다|erkalten=식다|erblassen=창백해지다|erblinden=눈이 멀다|ergrauen=머리가 세다|erstarren=굳어지다|erschrecken=깜짝 놀라다|ermüden=지치다|erlöschen=꺼지다",
   e:[["Er ist an Grippe erkrankt.","그는 독감에 걸렸습니다."]]},
  {i:"change",n:"그런 상태로 만듦",d:"형용사에서 만든 er-동사는 대상을 그 상태에 이르게 합니다. klar(분명한)하게 만들면 erklären, möglich(가능한)하게 만들면 ermöglichen입니다.",
   v:"erklären=설명하다|erleichtern=쉽게 하다, 덜어 주다|erhöhen=올리다|erweitern=넓히다|ermöglichen=가능하게 하다|erneuern=새로 바꾸다|ergänzen=채워 넣다|erwärmen=데우다|erfrischen=상쾌하게 하다|erschweren=어렵게 하다|ermutigen=용기를 주다|erkälten=(sich) 감기에 걸리다",
   e:[["Können Sie mir das bitte noch einmal erklären?","그것을 한 번 더 설명해 주시겠어요?"]]},
  {i:"gone",n:"목숨이 끝남",d:"끝에 이른다는 뜻이 ‘목숨이 끝남’으로 쓰입니다. trinken은 마시다, ertrinken은 물에 빠져 죽다입니다.",
   v:"ertrinken=물에 빠져 죽다|erfrieren=얼어 죽다|ersticken=숨이 막혀 죽다|erschießen=쏘아 죽이다|erschlagen=때려죽이다|erstechen=찔러 죽이다|ermorden=살해하다|erlegen=(사냥감을) 잡다|erliegen=(병·유혹에) 지다",
   e:[["Im Winter sind viele Pflanzen erfroren.","겨울에 식물이 많이 얼어 죽었어요."]]},
  {i:"idea",n:"통째로 외우는 낱말",d:"자주 쓰지만 줄기 동사의 뜻에서 멀어진 동사입니다.",
   v:"erzählen=이야기하다|erlauben=허락하다|erwarten=기대하다, 기다리다|erziehen=키우다, 교육하다|ersetzen=대신하다, 바꿔 넣다|erwähnen=언급하다|ertragen=견디다|erstaunen=놀라게 하다|erschöpfen=지치게 하다|erwidern=대꾸하다|erholen=(sich) 쉬다, 회복하다",
   e:[["Erzähl mir bitte von deiner Reise.","여행 이야기 좀 해 주세요."]]}
 ],
 t:"er-는 ‘끝내 이름’입니다. 손이 닿으면 달성, 앎에 닿으면 알게 됨, 새 상태에 닿으면 변화, 끝까지 가 버리면 죽음입니다.",
 vs:[
  ["ver-","er-는 생겨나고 얻는 쪽, ver-는 없어지고 잃는 쪽입니다.","erblühen ↔ verblühen · erlernen ↔ verlernen · erklingen ↔ verklingen · erscheinen ↔ verschwinden","피어나다 ↔ 시들다 · 익히다 ↔ 잊어버리다 · 울려 퍼지다 ↔ 잦아들다 · 나타나다 ↔ 사라지다"],
  ["werden","상태가 바뀌는 er-동사는 글말입니다. 일상에서는 werden + 형용사나 다른 전철을 씁니다.","erkranken = krank werden · erröten = rot werden · erwachen = aufwachen","병에 걸리다 · 얼굴이 붉어지다 · 잠이 깨다"],
  ["entdecken","없던 것을 만들어 내면 erfinden, 있던 것을 찾아내면 entdecken입니다. erfinden에는 ‘꾸며 내다’라는 뜻도 있습니다.","eine Maschine erfinden · eine Ausrede erfinden","기계를 발명하다 · 핑계를 지어내다"]
 ],
 form:[
  "상태가 바뀌거나 목숨을 잃는 자동사는 sein으로 현재완료를 만듭니다: Er ist erkrankt. / Sie sind ertrunken.",
  "sich erinnern an + 4격, sich erkundigen nach + 3격, sich erholen von + 3격.",
  "erschrecken은 둘입니다: 놀라다(erschrak – ist erschrocken), 놀라게 하다(erschreckte – hat erschreckt)."
 ],
 err:[
  ["Ich erinnere mich an dir.","Ich erinnere mich an dich.","sich erinnern an은 4격입니다."],
  ["Ich habe mich ergekältet.","Ich habe mich erkältet.","비분리동사의 과거분사에는 ge-가 없습니다."]
 ],
 nom:"die Erfahrung=경험|die Erinnerung=기억|die Erklärung=설명|das Ergebnis=결과|der Erfolg=성공|die Erlaubnis=허락|die Erkältung=감기|die Erholung=휴식, 회복|das Erlebnis=체험|die Erfindung=발명"},

{k:"ge",p:"ge-",g:"ins",lv:"A1",
 core:"원래 뜻은 ‘함께, 다 모아서’입니다. 지금은 낱말에 녹아 있습니다.",
 src:"‘함께, 모두’를 뜻하던 옛 전철입니다. 과거분사를 만드는 ge-도 같은 조각입니다.",
 mv:[["비분리","gefallen","Der Film gefällt mir.","gefallen","zu gefallen"]],
 s:[
  {i:"idea",n:"동사: 통째로 외우는 낱말",d:"ge-가 붙은 동사는 뜻이 완전히 굳어서 ge-를 떼어 생각할 수 없습니다. 낱말 하나로 외웁니다.",
   v:"gehören=~의 것이다, 속하다|gefallen=마음에 들다|gelingen=잘되다, 성공하다|geschehen=일어나다|genießen=즐기다|gewinnen=이기다; 얻다|gebrauchen=쓰다, 사용하다|gestehen=털어놓다, 자백하다|gestatten=허락하다 (격식)|gelangen=다다르다|geraten=(in) ~에 빠지다, 처하다|gehorchen=말을 듣다, 복종하다|gewöhnen=(sich an) 익숙해지다|genügen=충분하다|gestalten=꾸미다, 짜다|gefährden=위태롭게 하다|genehmigen=승인하다",
   e:[["Das Auto gehört meinen Eltern.","그 차는 저희 부모님 것이에요."],["Wie gefällt dir Berlin?","베를린은 마음에 들어요?"]]},
  {i:"gather",n:"명사 Ge-: 모아 놓은 것 · 해서 생긴 것",d:"명사 앞의 Ge-는 여럿을 하나로 묶습니다. 산(Berg)이 모이면 Gebirge, 물(Wasser)이 모이면 Gewässer입니다. 동사에서 만든 Ge-명사는 그 동작으로 생긴 것입니다: schenken → Geschenk.",
   v:"das Gebirge=산맥, 산악 지대|das Gepäck=짐|die Geschwister=형제자매|das Gewässer=강과 호수 같은 물|das Gebüsch=덤불|das Gestein=암석|das Gelände=땅, 부지|das Gewitter=천둥 번개가 치는 비|das Gebäude=건물|das Getränk=마실 것|das Gebäck=구운 과자|das Geschenk=선물|das Gespräch=대화|das Gefühl=느낌",
   e:[["Wir machen Urlaub im Gebirge.","우리는 산에서 휴가를 보내요."]]},
  {i:"repeat",n:"명사 Ge-…(e): 자꾸 되풀이되는 짓",d:"Ge- + 동사 줄기는 그 동작이 자꾸 되풀이되는 것을 가리킵니다. 못마땅하다는 느낌이 담기는 일이 많습니다.",
   v:"das Gerede=쑥덕거림, 뒷말|das Geschrei=고함 소리|das Gelächter=웃음소리|das Gejammer=우는소리|das Getue=호들갑|das Gedränge=붐빔, 밀치기|das Gerenne=이리저리 뛰어다님|das Gequatsche=(구어) 수다질",
   e:[["Im Bus herrschte großes Gedränge.","버스 안은 몹시 붐볐습니다."]]},
  {i:"end",n:"과거분사의 ge-",d:"‘끝까지 다 했다’는 표시입니다. 비분리전철이 이미 있는 동사에는 ge-를 더 붙이지 않습니다. 그래서 gehören의 과거분사는 gehört, gefallen의 과거분사는 gefallen입니다.",
   v:"gemacht=machen의 과거분사|gesehen=sehen의 과거분사|gehört=hören과 gehören의 과거분사|gefallen=fallen과 gefallen의 과거분사",
   e:[["Ich habe das Lied schon oft gehört.","그 노래는 벌써 여러 번 들었어요."],["Das Fahrrad hat früher mir gehört.","그 자전거는 예전에 제 것이었어요."]]}
 ],
 t:"ge-는 뜻을 짐작하는 데 쓰기보다 ‘떨어지지 않고, 과거분사에 ge-를 더 붙이지 않는다’는 표시로 기억합니다. 명사에서는 ‘모아 놓은 것’이라는 뜻이 지금도 살아 있습니다.",
 vs:[
  ["hören","hören은 듣다, gehören은 ~의 것이다, zuhören은 귀 기울여 듣다, aufhören은 그만두다입니다.","Ich höre Musik. · Das gehört mir. · Hör mir zu! · Hör auf!","음악을 들어요. · 그건 제 거예요. · 제 말을 들어요! · 그만해요!"],
  ["mögen","gefallen은 마음에 드는 대상이 주어이고 사람은 3격입니다. mögen은 사람이 주어입니다.","Der Film gefällt mir. · Ich mag den Film.","그 영화가 마음에 들어요. · 저는 그 영화를 좋아해요."],
  ["brauchen","brauchen은 필요하다, gebrauchen은 쓰다, verbrauchen은 써서 없애다입니다.","Ich brauche ein Auto. · Das kann ich gut gebrauchen. · Das Auto verbraucht viel Benzin.","저는 차가 필요해요. · 그건 아주 요긴하게 쓰겠어요. · 그 차는 기름을 많이 먹어요."]
 ],
 form:[
  "gehören, gefallen, gelingen, gehorchen, genügen은 사람을 3격으로 씁니다: Das gehört mir. / Es ist mir gelungen.",
  "gelingen, geschehen, geraten, gelangen은 sein으로 현재완료를 만듭니다: Was ist geschehen?",
  "gefallen은 꼴이 겹칩니다: Er ist gefallen.(넘어졌어요) / Es hat mir gefallen.(마음에 들었어요)"
 ],
 err:[
  ["Ich gefalle den Film.","Der Film gefällt mir.","마음에 드는 대상이 주어이고 사람은 3격입니다."],
  ["Das Buch gehört mich.","Das Buch gehört mir.","gehören은 3격과 씁니다."]
 ]},

{k:"miss",p:"miss-",g:"ins",lv:"B1",
 core:"과녁에서 빗나갑니다. 잘못됩니다.",
 src:"영어 mis-(misunderstand, misuse)와 같은 조각입니다. 예전 표기 miß-는 이제 miss-로 씁니다.",
 mv:[["비분리","missachten","Er missachtet die Regeln.","missachtet","zu missachten"]],
 s:[
  {i:"miss",n:"잘못됨 · 어긋남",d:"하려던 대로 되지 않고 빗나갑니다.",
   v:"missverstehen=오해하다|misslingen=잘 안되다, 실패하다|missglücken=실패로 돌아가다|missraten=잘못되다|missdeuten=잘못 풀이하다",
   e:[["Ich glaube, Sie haben mich missverstanden.","제 말을 오해하신 것 같아요."],["Der Kuchen ist mir leider misslungen.","케이크를 아쉽게도 망쳤어요."]]},
  {i:"bad",n:"나쁘게 대함 · 싫어함",d:"바르게 대하지 않거나 좋게 보지 않습니다.",
   v:"missachten=무시하다, 어기다|missbrauchen=악용하다, 함부로 쓰다|misshandeln=학대하다|misstrauen=믿지 않다|missbilligen=못마땅해하다|missfallen=마음에 들지 않다|missgönnen=(남이 잘되는 것을) 배 아파하다",
   e:[["Er missachtet ständig die Regeln.","그는 걸핏하면 규칙을 무시합니다."]]},
  {i:"tag",ty:"-",n:"명사와 형용사",d:"명사와 형용사에서는 강세가 Miss-에 옵니다.",
   v:"das Missverständnis=오해|der Misserfolg=실패|der Missbrauch=악용, 남용|das Misstrauen=불신|das Missgeschick=운 나쁜 실수|der Missstand=잘못된 실태|misstrauisch=의심 많은|missverständlich=오해하기 쉬운|missmutig=언짢은",
   e:[["Das war nur ein Missverständnis.","그건 그저 오해였어요."]]}
 ],
 t:"miss-는 ‘빗나감’입니다. 뜻이 하나라 짐작하기 쉽습니다.",
 vs:[
  ["ver-","sich ver-는 하다가 실수로 틀리는 것, miss-는 결과나 태도가 어긋나는 것입니다.","Ich habe mich verhört. · Ich habe dich missverstanden.","소리를 잘못 들었어요. · 뜻을 오해했어요."],
  ["gelingen","gelingen(잘되다)의 반대가 misslingen입니다. 둘 다 사람은 3격입니다.","Der Kuchen ist mir gelungen. ↔ Der Kuchen ist mir misslungen.","케이크가 잘됐어요. ↔ 케이크를 망쳤어요."],
  ["un-","명사에서 Erfolg의 반대는 Misserfolg, Glück의 반대는 Unglück입니다.","der Erfolg ↔ der Misserfolg · das Glück ↔ das Unglück","성공 ↔ 실패 · 행운 ↔ 불행"]
 ],
 form:[
  "동사에서는 강세가 줄기에 있고 떨어지지 않습니다: missachten – missachtet – zu missachten.",
  "뒤에 다른 비분리전철이 오면 강세가 miss-로 옵니다. missverstehen의 zu 부정사는 misszuverstehen입니다.",
  "misstrauen, missfallen, misslingen은 3격과 씁니다: Ich misstraue ihm."
 ],
 err:[
  ["Ich habe ihn gemissverstanden.","Ich habe ihn missverstanden.","과거분사에 ge-를 붙이지 않습니다."]
 ]},

{k:"ver",p:"ver-",g:"ins",lv:"A1",
 core:"원래 자리, 원래 모습에서 벗어납니다.",
 src:"옛 전철 세 개(‘떠나서’, ‘앞으로’, ‘끝까지’)가 하나로 합쳐진 것이라 뜻이 가장 많습니다.",
 mv:[["비분리","verstehen","Ich verstehe dich.","verstanden","zu verstehen"]],
 s:[
  {i:"gone",n:"사라짐 · 없어질 때까지",d:"있던 자리에서 벗어나 없어집니다. 내 손을 떠나 남에게 가는 것도 여기에 듭니다.",
   v:"verschwinden=사라지다|vergehen=(시간이) 지나가다|verbrauchen=써서 없애다|verbrennen=타 버리다; 태우다|verlieren=잃다|vergessen=잊다|verpassen=놓치다|verkaufen=팔다|verschenken=선물로 줘 버리다|verreisen=여행을 떠나다|verlassen=떠나다|verschwenden=낭비하다|verblühen=시들다|verhungern=굶어 죽다|verdampfen=증발하다|verfallen=허물어지다; 기한이 지나다|vertreiben=몰아내다|verschütten=엎지르다",
   e:[["Mein Schlüssel ist verschwunden.","제 열쇠가 없어졌어요."],["Ich habe den Bus verpasst.","버스를 놓쳤어요."]]},
  {i:"wrong",n:"실수로 틀림",d:"바른 길에서 벗어납니다. sich와 함께 쓰는 동사가 많습니다. 줄기 동사가 나타내는 일을 하다가 틀렸다는 뜻입니다.",
   v:"sich verlaufen=(걷다가) 길을 잃다|sich verfahren=(차로) 길을 잘못 들다|sich verschreiben=잘못 쓰다|sich versprechen=말이 헛나오다|sich verhören=잘못 듣다|sich verrechnen=계산을 틀리다|sich verwählen=전화를 잘못 걸다|sich vertippen=오타를 내다|sich verzählen=잘못 세다|sich verschlucken=사레들리다|sich verschätzen=잘못 어림하다|verwechseln=혼동하다|verschlafen=늦잠을 자다|versalzen=너무 짜게 하다|verlegen=어디 뒀는지 모르게 두다|verlernen=배운 것을 잊다|versäumen=놓치다, 빠뜨리다",
   e:[["Entschuldigung, ich habe mich verwählt.","죄송합니다, 전화를 잘못 걸었어요."],["Wir haben uns im Wald verlaufen.","우리는 숲에서 길을 잃었어요."]]},
  {i:"change",n:"다른 상태로 바뀜",d:"원래 모습에서 벗어나 다른 상태가 됩니다. 형용사의 비교급에서 만든 동사가 많습니다: besser → verbessern, größer → vergrößern.",
   v:"verbessern=낫게 하다, 고쳐 주다|vergrößern=크게 하다|verkleinern=작게 하다|verlängern=연장하다|verkürzen=줄이다|verändern=바꾸다|verstärken=강하게 하다|vereinfachen=단순하게 하다|verdeutlichen=분명하게 하다|verschlechtern=나쁘게 하다|verdoppeln=두 배로 하다|verringern=줄이다|vertiefen=깊게 하다|veralten=낡다|verarmen=가난해지다|verfilmen=영화로 만들다|verkleiden=(sich) 변장하다|verwandeln=탈바꿈시키다|verlieben=(sich) 사랑에 빠지다|verletzen=다치게 하다|verschmutzen=더럽히다|verwirklichen=실현하다",
   e:[["Ich möchte mein Deutsch verbessern.","저는 독일어 실력을 키우고 싶어요."],["Die Stadt hat sich stark verändert.","그 도시는 많이 변했어요."]]},
  {i:"block",n:"막기 · 닫아 버리기",d:"길이나 눈길에서 벗어나게 치워 둡니다. 그래서 막고, 숨기고, 못 하게 합니다.",
   v:"verbieten=금지하다|verhindern=막다, 못 하게 하다|vermeiden=피하다|verstecken=숨기다|verdecken=가리다|verschließen=잠가 두다|versperren=가로막다|verpacken=포장하다|verstopfen=막히게 하다|verschweigen=말하지 않고 숨기다|verbergen=감추다|verweigern=거부하다|verzichten=(auf) 포기하다, ~없이 하다",
   e:[["Rauchen ist hier verboten.","여기서는 흡연이 금지되어 있습니다."]]},
  {i:"link",n:"잇기 · 섞기 · 퍼뜨리기",d:"따로 있던 것이 원래 자리를 벗어나 서로 만나거나 여러 곳으로 퍼집니다.",
   v:"verbinden=연결하다; 붕대를 감다|vereinen=하나로 합치다|vermischen=섞다|verknüpfen=잇다, 관련짓다|verabreden=(sich) 만날 약속을 하다|vergleichen=비교하다|verteilen=나누어 주다|verbreiten=퍼뜨리다|verschicken=발송하다|verleihen=빌려주다; 수여하다|vermieten=세놓다|vermitteln=중개하다; 전달하다|vererben=물려주다|verraten=누설하다; 배신하다",
   e:[["Können Sie mich bitte mit Frau Braun verbinden?","브라운 씨에게 연결해 주시겠어요?"]]},
  {i:"time",n:"시간을 보냄",d:"주어진 시간을 그 일로 다 써 버립니다.",
   v:"verbringen=(시간을) 보내다|verschlafen=자느라 놓치다|verplaudern=수다로 보내다|verträumen=꿈꾸듯 흘려보내다|vertrödeln=(구어) 빈둥대며 보내다",
   e:[["Wir haben den Urlaub an der Ostsee verbracht.","우리는 휴가를 발트해에서 보냈어요."]]},
  {i:"idea",n:"통째로 외우는 낱말",d:"아주 자주 쓰지만 줄기 동사의 뜻에서 멀어진 동사입니다.",
   v:"verstehen=이해하다|versuchen=해 보다; 맛보다|versprechen=약속하다|verdienen=벌다; 받을 만하다|vertrauen=믿다|verzeihen=용서하다|vermissen=그리워하다|vermuten=짐작하다|verlangen=요구하다|verwenden=쓰다, 사용하다|versichern=보험에 들다; 장담하다|verhalten=(sich) 행동하다|verabschieden=(sich) 작별하다|verschieben=미루다|vertreten=대신하다; 대표하다|vertragen=견디다; (sich) 사이좋게 지내다|verschreiben=처방하다|verursachen=일으키다",
   e:[["Das verstehe ich nicht ganz.","그건 완전히는 이해가 안 돼요."],["Ich verspreche dir, pünktlich zu sein.","시간 지키겠다고 약속할게요."]]}
 ],
 t:"ver-는 ‘벗어남’입니다. 자리에서 벗어나면 사라짐, 바른 길에서 벗어나면 실수, 원래 모습에서 벗어나면 변화입니다.",
 vs:[
  ["기본 동사","ver-가 붙으면 ‘내 쪽에서 벗어나는’ 방향으로 뒤집히는 짝이 있습니다.","kaufen ↔ verkaufen · mieten ↔ vermieten · lernen ↔ verlernen · achten ↔ verachten · blühen ↔ verblühen","사다 ↔ 팔다 · 세 들다 ↔ 세놓다 · 배우다 ↔ 잊어버리다 · 존중하다 ↔ 얕보다 · 피다 ↔ 시들다"],
  ["er-","er-는 얻고 생겨나는 쪽, ver-는 잃고 없어지는 쪽입니다.","erlernen ↔ verlernen · erblühen ↔ verblühen","익히다 ↔ 잊어버리다 · 피어나다 ↔ 시들다"],
  ["zer-","ver-는 상태가 달라지거나 나빠지는 것, zer-는 조각조각 부서지는 것입니다.","Das Essen ist verdorben. · Das Glas ist zerbrochen.","음식이 상했어요. · 유리잔이 깨졌어요."],
  ["falsch","sich ver-는 ‘falsch + 동사’를 한 낱말로 말한 것입니다. 낱말이 생각나지 않으면 falsch로 풀어 말해도 됩니다.","sich verschreiben = falsch schreiben · sich verhören = falsch hören","잘못 쓰다 · 잘못 듣다"]
 ],
 form:[
  "실수를 나타내는 sich ver-의 sich는 4격입니다: Ich habe mich verlaufen.",
  "sich versprechen(말이 헛나오다)과 jemandem etwas versprechen(약속하다)은 전혀 다른 뜻입니다.",
  "verschlafen은 뜻이 둘입니다: 늦잠을 자다(Ich habe verschlafen.), 자느라 놓치다(den Termin verschlafen)."
 ],
 err:[
  ["Ich habe mich in der Stadt verloren.","Ich habe mich in der Stadt verlaufen.","길을 잃는 것은 sich verlaufen입니다. verlieren은 물건을 잃는 것입니다."],
  ["Ich habe den Bus vergepasst.","Ich habe den Bus verpasst.","비분리동사의 과거분사에는 ge-가 없습니다."],
  ["Ich habe das Wort vergesst.","Ich habe das Wort vergessen.","vergessen은 불규칙 동사입니다: vergaß – vergessen."]
 ],
 nom:"der Verkauf=판매|der Versuch=시도; 실험|das Versprechen=약속|die Verspätung=지연|der Verkehr=교통|die Verbindung=연결|das Verbot=금지|der Vergleich=비교|die Verantwortung=책임|das Verständnis=이해|der Vertrag=계약|der Verlust=잃음, 손실|die Vergangenheit=과거|die Veränderung=변화"},

{k:"zer",p:"zer-",g:"ins",lv:"B1",
 core:"여러 조각으로 부서져 흩어집니다.",
 src:"‘갈라져, 따로따로’를 뜻하던 옛 전철입니다.",
 mv:[["비분리","zerbrechen","Das Glas zerbricht.","zerbrochen","zu zerbrechen"]],
 s:[
  {i:"apart",n:"조각조각 부숨 · 부서짐",d:"하나였던 것이 여러 조각이 됩니다. 줄기 동사는 부수는 방법을 말합니다: 찢어서(reißen), 잘라서(schneiden), 눌러서(drücken).",
   v:"zerbrechen=깨다; 깨지다|zerreißen=찢다; 찢어지다|zerschneiden=여러 조각으로 자르다|zerschlagen=때려 부수다|zerstören=파괴하다|zerkleinern=잘게 부수다, 잘게 썰다|zerdrücken=눌러 으깨다|zerquetschen=짓이기다|zerkratzen=긁어서 흠집투성이로 만들다|zerknittern=구기다|zerbeißen=깨물어 부수다|zerhacken=잘게 다지다|zertreten=밟아 뭉개다|zerplatzen=터지다|zerspringen=산산조각 나다",
   e:[["Mir ist ein Glas zerbrochen.","제가 유리잔을 깨뜨렸어요."],["Er hat den Brief zerrissen.","그는 편지를 찢어 버렸어요."]]},
  {i:"dissolve",n:"흩어져 없어짐 · 풀어짐",d:"덩어리가 풀어져 흩어지거나 녹습니다.",
   v:"zerfallen=허물어지다; (in) ~로 나뉘다|zergehen=(입안에서, 불 위에서) 녹다|zerlaufen=녹아 흘러내리다|zerstreuen=흩뜨리다; (sich) 기분을 풀다|zerlegen=분해하다|zersetzen=분해하다, 썩게 하다|zerteilen=여러 조각으로 나누다|zerstäuben=뿌옇게 뿜다",
   e:[["Die Schokolade zergeht auf der Zunge.","초콜릿이 혀 위에서 녹아요."],["Er hat das Fahrrad in alle Einzelteile zerlegt.","그는 자전거를 부품 하나하나로 분해했어요."]]},
  {i:"bad",n:"마음과 사이가 깨짐",d:"물건이 아니라 관계나 마음이 조각납니다.",
   v:"zerstreiten=(sich) 싸워서 사이가 틀어지다|zerreden=말이 많아 망치다|zermürben=지쳐 무너지게 하다|zerstreut=(형용사) 정신이 딴 데 가 있는|zerknirscht=(형용사) 깊이 뉘우치는",
   e:[["Sie haben sich wegen des Erbes zerstritten.","그들은 유산 문제로 사이가 틀어졌습니다."]]}
 ],
 t:"zer-는 ‘산산이’입니다. 뜻이 하나뿐이라 가장 짐작하기 쉬운 전철입니다.",
 vs:[
  ["kaputt-","kaputtgehen은 못 쓰게 되는 것(조각나지 않아도), zer-는 조각나 부서지는 것입니다.","Mein Handy ist kaputtgegangen. · Das Display ist zersprungen.","휴대폰이 고장 났어요. · 액정이 산산이 금 갔어요."],
  ["ab- · durch-","끝이 부러져 떨어지면 abbrechen, 두 동강 나면 durchbrechen, 산산이 깨지면 zerbrechen입니다.","Der Bleistift ist abgebrochen. · Er bricht den Stock durch. · Die Vase ist zerbrochen.","연필 끝이 부러졌어요. · 그는 막대기를 두 동강 내요. · 꽃병이 깨졌어요."],
  ["ver-","zer-는 조각남, ver-는 상태가 나빠짐입니다.","zerstören · verderben · beschädigen","파괴하다 · 상하게 하다 · 일부를 망가뜨리다"]
 ],
 form:[
  "zerbrechen, zerreißen은 목적어가 있으면 haben, 없으면 sein입니다: Ich habe die Vase zerbrochen. / Die Vase ist zerbrochen.",
  "깨뜨린 사람을 3격으로 말하면 ‘실수로’라는 뜻이 됩니다: Mir ist die Tasse zerbrochen."
 ],
 err:[
  ["Die Vase hat zerbrochen.","Die Vase ist zerbrochen.","목적어 없이 ‘깨졌다’는 sein입니다."]
 ],
 nom:"die Zerstörung=파괴|der Zerfall=허물어짐, 붕괴|die Zerstreuung=기분 전환"},

{k:"fremd",p:"re- · de- · in- · kon- …",g:"ins",lv:"B1",
 core:"라틴어에서 온 전철입니다. 떨어지지 않고, 동사는 -ieren으로 끝납니다.",
 src:"영어 낱말과 모양이 거의 같습니다. 강세는 늘 -ieren의 ie에 있습니다.",
 mv:[["비분리","reservieren","Ich reserviere einen Tisch.","reserviert","zu reservieren"]],
 s:[
  {i:"back",n:"re- (다시, 되돌려)",d:"다시 하거나 원래대로 돌립니다.",
   v:"reagieren=반응하다|reparieren=수리하다|renovieren=새로 고치다|reservieren=예약하다|reduzieren=줄이다|reflektieren=반사하다; 되돌아보다|rekonstruieren=복원하다|reklamieren=(불량을) 항의하다|recyceln=재활용하다",
   e:[["Ich möchte einen Tisch für zwei Personen reservieren.","두 사람 자리를 예약하고 싶습니다."]]},
  {i:"remove",n:"de- · des- · dis- (떼어, 반대로)",d:"있던 것을 없애거나 반대로 돌립니다.",
   v:"deaktivieren=끄다, 비활성화하다|deinstallieren=설치를 지우다|demontieren=해체하다|desinfizieren=소독하다|demotivieren=의욕을 꺾다|destabilisieren=불안정하게 하다|diskriminieren=차별하다|disqualifizieren=실격시키다",
   e:[["Sie können die Funktion in den Einstellungen deaktivieren.","설정에서 그 기능을 끌 수 있습니다."]]},
  {i:"in",n:"in- · im- (안으로) · ex- (밖으로)",d:"안으로 들이거나 밖으로 내보냅니다.",
   v:"importieren=수입하다|exportieren=수출하다|installieren=설치하다|informieren=알리다|infizieren=감염시키다|investieren=투자하다|inspirieren=영감을 주다|immatrikulieren=(sich) (대학에) 등록하다|exmatrikulieren=학적을 말소하다|explodieren=폭발하다|existieren=존재하다",
   e:[["Deutschland exportiert viele Autos.","독일은 자동차를 많이 수출합니다."]]},
  {i:"join",n:"ko- · kon- · kom- (함께)",d:"여럿이 함께 하거나 하나로 모읍니다. 뒤 소리에 따라 kol-, kor-로도 바뀝니다.",
   v:"kooperieren=협력하다|kombinieren=조합하다|kommunizieren=소통하다|konzentrieren=(sich) 집중하다|konkurrieren=경쟁하다|korrigieren=고치다|konstruieren=설계하다|konsumieren=소비하다|koordinieren=조정하다|kollidieren=충돌하다",
   e:[["Ich kann mich heute nicht konzentrieren.","오늘은 집중이 안 돼요."]]},
  {i:"over",n:"trans- · pro- · prä- · inter- · sub-",d:"trans는 건너서, pro는 앞으로, prä는 미리, inter는 사이에, sub는 아래에입니다.",
   v:"transportieren=운송하다|transformieren=변환하다|produzieren=생산하다|protestieren=항의하다|präsentieren=발표하다, 선보이다|interpretieren=해석하다|interessieren=(sich für) 관심이 있다|intervenieren=개입하다|subtrahieren=빼다|subventionieren=보조금을 주다",
   e:[["Die Firma produziert Solaranlagen.","그 회사는 태양광 설비를 생산합니다."]]}
 ],
 t:"외래 전철이 붙은 동사는 모두 비분리입니다. -ieren 동사는 과거분사에 ge-가 없고 늘 규칙 변화입니다: reservieren – reservierte – reserviert.",
 vs:[
  ["독일어 낱말","외래어는 조금 더 전문적이고 격식 있는 말입니다. 같은 뜻의 독일어 낱말에는 이 앱에서 배우는 전철이 붙어 있습니다.","produzieren = herstellen · kooperieren = zusammenarbeiten · kontrollieren = überprüfen · korrigieren = verbessern · reduzieren = verringern · präsentieren = vorstellen · importieren = einführen · deaktivieren = ausschalten","생산하다 · 협력하다 · 점검하다 · 고치다 · 줄이다 · 발표하다 · 수입하다 · 끄다"],
  ["분리전철 + -ieren","-ieren 동사 앞에 독일어 분리전철이 붙으면 전철은 떨어지지만 과거분사에 ge-는 여전히 없습니다.","ausprobieren – Ich probiere es aus. – ausprobiert – auszuprobieren","시험 삼아 해 보다"]
 ],
 form:[
  "-ieren 동사의 과거분사는 줄기에 t를 붙이고 ge-는 붙이지 않습니다: studiert, telefoniert, informiert.",
  "영어에서 온 동사는 꼴이 흔들립니다: downloaden – downgeloadet / gedownloadet. herunterladen, aktualisieren 같은 독일어 낱말을 쓰면 안전합니다."
 ],
 err:[
  ["Ich habe einen Tisch gereserviert.","Ich habe einen Tisch reserviert.","-ieren 동사의 과거분사에는 ge-가 없습니다."],
  ["Ich habe es ausgeprobiert.","Ich habe es ausprobiert.","분리전철이 붙어도 -ieren 동사에는 ge-가 들어가지 않습니다."]
 ]}
);
