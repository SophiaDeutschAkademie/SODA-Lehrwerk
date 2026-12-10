/* 분리전철 · 방향과 움직임 (부사·형용사·명사에서 온 전철) */
P.push(
{k:"los",p:"los-",g:"sep2",lv:"A2",
 core:"묶여 있던 것이 풀려 움직이기 시작합니다.",
 src:"형용사 los(풀린, 떨어져 나간)에서 왔습니다.",
 mv:[["분리","losfahren","Wir fahren um acht los.","losgefahren","loszufahren"]],
 s:[
  {i:"start",n:"출발 · 시작",d:"멈춰 있던 것이 풀려나 움직이기 시작합니다. 일상에서 ‘시작되다, 출발하다’라는 말로 가장 흔합니다.",
   v:"losgehen=출발하다; 시작되다|losfahren=(차로) 출발하다|loslaufen=달려 나가다|losrennen=뛰쳐나가다|loslegen=(구어) 시작하다|losfliegen=날아오르다|losmüssen=(구어) 가 봐야 하다",
   e:[["Wann geht der Film los?","영화가 언제 시작해요?"],["Ich muss jetzt leider los.","저는 이제 가 봐야 해요."]]},
  {i:"free",n:"풀기 · 놓기",d:"잡고 있던 것, 묶여 있던 것을 풉니다.",
   v:"loslassen=놓다, 놓아주다|losmachen=풀다|losbinden=(묶인 것을) 풀다|loswerden=떨쳐 버리다, 처분하다|loskommen=(von) 벗어나다",
   e:[["Lass bitte meine Hand los.","제 손을 놓아 주세요."],["Ich werde diese Erkältung einfach nicht los.","이 감기가 도무지 떨어지지 않아요."]]},
  {i:"burst",n:"갑자기 터져 나옴",d:"참고 있던 웃음이나 소리가 한꺼번에 풀려나옵니다.",
   v:"loslachen=웃음을 터뜨리다|losschreien=소리를 지르기 시작하다|losheulen=(구어) 울음을 터뜨리다|losbrechen=(폭풍·소동이) 터지다",
   e:[["Plötzlich lachten alle los.","갑자기 모두 웃음을 터뜨렸어요."]]}
 ],
 t:"los는 ‘풀림’입니다. 풀려나면 움직이기 시작하므로 출발과 시작이 되고, 손에서 풀면 놓기가 됩니다.",
 vs:[
  ["ab- · weg-","losfahren은 이제 막 떠나는 것, abfahren은 정해진 시각과 장소에서 떠나는 것, wegfahren은 떠나서 여기 없는 것입니다.","Wir fahren jetzt los. · Der Zug fährt um neun ab. · Sie ist übers Wochenende weggefahren.","우리 이제 출발해요. · 기차는 아홉 시에 출발해요. · 그녀는 주말 동안 어디 가고 없어요."],
  ["anfangen · beginnen","losgehen은 일상어로 ‘시작되다’입니다. 격식 있는 말은 beginnen, 중립적인 말은 anfangen입니다.","Wann geht’s los? · Der Unterricht beginnt um neun.","언제 시작해요? · 수업은 아홉 시에 시작합니다."]
 ],
 form:[
  "Was ist los?(무슨 일이에요?), Hier ist viel los.(여기는 북적북적해요)의 los는 전철이 아닙니다. los sein은 띄어 씁니다.",
  "Los!는 ‘자, 가요!’, ‘시작!’이라는 뜻으로 혼자 씁니다.",
  "arbeitslos, kostenlos의 -los(~이 없는)는 낱말 뒤에 붙는 다른 조각입니다."
 ],
 err:[
  ["Der Film losgeht um acht.","Der Film geht um acht los.","분리전철은 문장 끝으로 갑니다."],
  ["Wir haben um acht losgefahren.","Wir sind um acht losgefahren.","이동을 나타내는 동사는 sein으로 현재완료를 만듭니다."]
 ]},

{k:"weg",p:"weg-",g:"sep2",lv:"A2",
 core:"있던 자리에서 떠나 없어집니다.",
 src:"명사 der Weg(길)에서 온 부사입니다. 명사는 길게 [베ː크], 전철은 짧게 [벡]으로 발음합니다.",
 mv:[["분리","wegwerfen","Ich werfe die Zeitung weg.","weggeworfen","wegzuwerfen"]],
 s:[
  {i:"away",n:"떠나가기",d:"사람이 그 자리를 떠나서 이제 거기 없습니다.",
   v:"weggehen=떠나다, 자리를 뜨다|wegfahren=(차로) 떠나다, 여행 가다|weglaufen=달아나다|wegfliegen=날아가 버리다|wegziehen=이사 가다|wegbleiben=오지 않다|wegmüssen=(구어) 가야 하다",
   e:[["Geh nicht weg, ich bin gleich wieder da.","가지 마세요, 금방 돌아올게요."]]},
  {i:"gone",n:"치워 없애기",d:"물건을 그 자리에서 없앱니다.",
   v:"wegwerfen=버리다|wegschmeißen=(구어) 버리다|wegnehmen=빼앗다; 치우다|wegräumen=치우다|wegbringen=가져다 치우다; 데려다주다|weglassen=빼다, 생략하다|wegwischen=닦아 없애다|wegmachen=(구어) 없애다|wegstellen=치워 놓다|weggeben=남에게 줘 버리다",
   e:[["Wirf die alten Zeitungen bitte weg.","오래된 신문은 버려 주세요."]]},
  {i:"lookaway",n:"딴 데로 돌리기",d:"눈과 귀를 다른 쪽으로 돌립니다.",
   v:"wegsehen=외면하다, 눈을 돌리다|wegschauen=외면하다|weghören=못 들은 척하다|wegdrehen=(sich) 돌아서다",
   e:[["Bei Gewalt darf man nicht wegsehen.","폭력을 보고 외면해서는 안 됩니다."]]}
 ],
 t:"weg은 ‘길을 떠나 없어짐’입니다. 사람이 떠나면 떠나가기, 물건을 떠나보내면 버리기와 치우기입니다.",
 vs:[
  ["fort-","fort-는 weg-와 뜻이 같은 글말입니다. 일상에서는 weg-를 씁니다.","Er ist weggegangen. = Er ist fortgegangen.","그는 떠났어요."],
  ["ver-","weglaufen은 ‘달아나다’, sich verlaufen은 ‘길을 잃다’로 전혀 다릅니다.","Der Hund ist weggelaufen. · Ich habe mich verlaufen.","개가 달아났어요. · 저는 길을 잃었어요."],
  ["ab-","ab-는 떨어지는 순간, weg-는 없어진 결과입니다.","Der Bus fährt ab. · Der Bus ist weg.","버스가 출발해요. · 버스가 가 버렸어요."]
 ],
 form:[
  "weg sein(가고 없다, 없어지다)은 띄어 씁니다: Mein Handy ist weg!",
  "빼앗기는 사람은 3격입니다: Er hat mir den Stift weggenommen."
 ],
 err:[
  ["Ich habe den Müll weggewerft.","Ich habe den Müll weggeworfen.","werfen은 불규칙 동사입니다: warf – geworfen."]
 ]},

{k:"fort",p:"fort-",g:"sep2",lv:"B1",
 core:"앞으로 죽 나아갑니다.",
 src:"부사 fort(앞으로, 떠나서)에서 왔습니다.",
 mv:[["분리","fortsetzen","Wir setzen das Gespräch morgen fort.","fortgesetzt","fortzusetzen"]],
 s:[
  {i:"away",n:"떠남 (글말)",d:"앞으로 죽 가 버려 여기에 없습니다. weg-와 같은 뜻의 글말입니다.",
   v:"fortgehen=떠나다|fortfahren=떠나다|fortlaufen=달아나다|fortziehen=이사 가다|fortbleiben=돌아오지 않다|fortschicken=내보내다",
   e:[["Sie ging fort und kam nie zurück.","그녀는 떠나서 다시는 돌아오지 않았습니다."]]},
  {i:"onward",n:"계속",d:"하던 일을 앞으로 죽 이어 갑니다.",
   v:"fortsetzen=계속하다, 이어 가다|fortfahren=(mit) 계속하다|fortführen=이어서 해 나가다|fortbestehen=계속 남아 있다|fortdauern=지속되다|fortbilden=(sich) 연수를 받다|fortschreiten=진전되다|fortbewegen=(sich) 이동하다",
   e:[["Wir setzen die Besprechung nach der Pause fort.","쉬는 시간 뒤에 회의를 계속하겠습니다."]]}
 ],
 t:"fort는 ‘앞으로 죽’입니다. 사람이 앞으로 죽 가 버리면 떠남, 하던 일이 앞으로 죽 가면 계속입니다.",
 vs:[
  ["weiter-","fortsetzen은 회의·수업·연재처럼 격식 있는 말, weitermachen은 일상어입니다.","Die Serie wird fortgesetzt. · Mach ruhig weiter.","이 연재는 계속됩니다. · 하던 대로 계속하세요."],
  ["weg-","떠난다는 뜻으로는 weg-가 일상어입니다.","fortgehen = weggehen","떠나다"]
 ],
 form:[
  "fortfahren은 뜻이 둘입니다: 떠나다(sein), 계속하다(haben 또는 sein). Fahren Sie bitte fort!는 ‘계속 말씀하십시오’입니다."
 ],
 err:[],
 nom:"der Fortschritt=진보|die Fortsetzung=계속; 속편|die Fortbildung=연수"},

{k:"weiter",p:"weiter-",g:"sep2",lv:"A2",
 core:"멈추지 않고 이어 갑니다. 다음으로 넘깁니다.",
 src:"weit(먼)의 비교급 weiter(더 멀리)에서 왔습니다.",
 mv:[["분리","weitermachen","Wir machen morgen weiter.","weitergemacht","weiterzumachen"]],
 s:[
  {i:"onward",n:"하던 것을 계속",d:"멈췄던 자리에서 더 나아갑니다. 거의 모든 동사에 붙일 수 있습니다.",
   v:"weitermachen=계속하다|weitergehen=계속 가다; 계속되다|weiterfahren=계속 타고 가다|weiterlesen=계속 읽다|weiterarbeiten=계속 일하다|weiterlernen=계속 배우다|weiterschlafen=계속 자다|weiterkommen=나아가다, 진전하다|weiterleben=계속 살아가다",
   e:[["Machen Sie bitte weiter!","계속하세요!"],["So kann es nicht weitergehen.","이대로 계속될 수는 없어요."]]},
  {i:"give",n:"다음 사람에게 넘김",d:"받은 것을 더 멀리, 곧 다음 사람에게 보냅니다.",
   v:"weitergeben=넘겨주다, 전달하다|weiterleiten=(메일·전화를) 전달하다|weitersagen=다른 사람에게 말을 옮기다|weiterempfehlen=남에게도 추천하다|weiterverkaufen=되팔다|weiterschicken=다시 보내다",
   e:[["Ich leite Ihnen die E-Mail weiter.","그 메일을 전달해 드리겠습니다."]]},
  {i:"more",n:"한 걸음 더",d:"지금 있는 데서 한 단계 더 나아가게 합니다.",
   v:"weiterhelfen=(막힌 사람을) 도와 나아가게 하다|weiterbilden=(sich) 더 배우다, 연수하다|weiterentwickeln=더 발전시키다|weiterführen=이어 가다; 더 나아가게 하다|weiterwissen=어떻게 할지 알다",
   e:[["Können Sie mir bitte weiterhelfen?","좀 도와주시겠어요?"],["Ich weiß nicht mehr weiter.","이제 어떻게 해야 할지 모르겠어요."]]}
 ],
 t:"weiter는 ‘더 멀리’입니다. 하던 일을 더 멀리 가져가면 계속, 물건과 소식을 더 멀리 보내면 전달입니다.",
 vs:[
  ["wieder-","weiter-는 끊지 않고 이어 가는 것, wieder-는 끊겼다가 다시 하는 것입니다.","Lies bitte weiter. · Lies den Text noch einmal.","계속 읽어 주세요. · 글을 한 번 더 읽어 주세요."],
  ["fort-","일상에서는 weiter-, 격식 있는 글과 말에서는 fort-를 씁니다.","weitermachen · fortsetzen","계속하다"]
 ],
 form:[
  "weiter가 ‘더 멀리’라는 뜻의 부사이면 띄어 씁니다: Er kann weiter springen als ich.(그는 저보다 더 멀리 뜁니다)"
 ],
 err:[
  ["Wir weitermachen morgen.","Wir machen morgen weiter.","분리전철은 문장 끝으로 갑니다."]
 ],
 nom:"die Weiterbildung=연수, 계속 교육|die Weiterfahrt=여정의 계속|die Weiterleitung=전달"},

{k:"zurück",p:"zurück-",g:"sep2",lv:"A2",
 core:"왔던 쪽으로 되돌아갑니다.",
 src:"zu + Rücken(등)에서 왔습니다. ‘등 쪽으로’라는 뜻입니다.",
 mv:[["분리","zurückkommen","Ich komme um sechs zurück.","zurückgekommen","zurückzukommen"]],
 s:[
  {i:"back",n:"돌아가기 · 돌아오기",d:"떠나온 곳으로 다시 갑니다.",
   v:"zurückkommen=돌아오다|zurückgehen=돌아가다; 줄어들다|zurückfahren=(차로) 돌아가다|zurückfliegen=비행기로 돌아가다|zurückkehren=돌아오다, 귀환하다|zurücklaufen=걸어서 돌아가다",
   e:[["Wann kommst du aus dem Urlaub zurück?","휴가에서 언제 돌아와요?"]]},
  {i:"giveback",n:"돌려주기 · 되받기",d:"받은 것을 준 사람에게 도로 보냅니다.",
   v:"zurückgeben=돌려주다|zurückbringen=도로 가져다주다|zurückzahlen=갚다|zurückschicken=돌려보내다, 반송하다|zurückbekommen=돌려받다|zurücknehmen=도로 받다; (말을) 취소하다|zurückrufen=다시 전화해 주다|zurückschreiben=답장을 쓰다",
   e:[["Ich rufe Sie in zehn Minuten zurück.","10분 뒤에 다시 전화드리겠습니다."]]},
  {i:"behind",n:"뒤에 남음 · 물러남",d:"앞으로 가지 않고 뒤쪽에 있거나 뒤로 갑니다.",
   v:"zurückbleiben=뒤에 남다, 뒤처지다|zurücklassen=두고 떠나다|zurücktreten=뒤로 물러서다; 사임하다|zurückhalten=붙잡아 두다; (sich) 자제하다|zurückziehen=(sich) 물러나다|zurückstellen=제자리에 놓다; 뒤로 미루다|zurückweisen=물리치다, 거부하다|zurücklegen=(거리를) 지나오다; 따로 남겨 두다",
   e:[["Bitte treten Sie von der Bahnsteigkante zurück.","승강장 가장자리에서 물러서 주십시오."]]},
  {i:"before",n:"지난 때로",d:"시간을 거슬러 올라갑니다.",
   v:"zurückdenken=(an) 돌이켜 생각하다|zurückblicken=되돌아보다|zurückliegen=(시간이) 지나 있다|zurückgehen=(auf) ~에서 비롯되다|zurückführen=(auf) ~에 원인을 돌리다",
   e:[["Das liegt schon zehn Jahre zurück.","그건 벌써 10년 전 일이에요."]]}
 ],
 t:"zurück은 ‘도로’입니다. 사람이 도로 가면 귀환, 물건이 도로 가면 반환, 생각이 도로 가면 회상입니다.",
 vs:[
  ["wieder-","zurück-은 방향이 반대라는 것(왔던 곳으로), wieder-는 횟수가 한 번 더라는 것입니다.","Er kommt morgen zurück. · Er kommt bestimmt wieder.","그는 내일 돌아와요. · 그는 꼭 다시 올 거예요."],
  ["Rück-","명사에서는 zurück-이 Rück-으로 줄어듭니다.","die Rückfahrt · die Rückgabe · der Rückruf · die Rückkehr · die Rückseite","돌아오는 길 · 반납 · 회신 전화 · 귀환 · 뒷면"]
 ],
 form:[
  "zurück sein(돌아와 있다)은 띄어 씁니다: Ich bin um acht zurück.",
  "Hin und zurück, bitte.는 ‘왕복으로 주세요’입니다."
 ],
 err:[
  ["Ich zurückkomme morgen.","Ich komme morgen zurück.","분리전철은 문장 끝으로 갑니다."],
  ["Er hat mir das Buch zurückgegebt.","Er hat mir das Buch zurückgegeben.","geben은 불규칙 동사입니다: gab – gegeben."]
 ],
 nom:"die Rückfahrt=돌아오는 길|die Rückgabe=반납|der Rückruf=회신 전화|die Rückkehr=귀환|der Rücktritt=사임|die Rückmeldung=회신, 피드백"},

{k:"zusammen",p:"zusammen-",g:"sep2",lv:"A2",
 core:"여럿이 한데 모입니다.",
 src:"부사 zusammen(함께, 한데)에서 왔습니다.",
 mv:[["분리","zusammenfassen","Ich fasse den Text zusammen.","zusammengefasst","zusammenzufassen"]],
 s:[
  {i:"join",n:"함께 · 한자리에",d:"여러 사람이 한데 있거나 한데 일합니다.",
   v:"zusammenarbeiten=협력하다|zusammenkommen=모이다|zusammenleben=함께 살다|zusammenwohnen=같이 살다|zusammensitzen=모여 앉다|zusammenbleiben=함께 있다|zusammenhalten=뭉치다, 단결하다|zusammengehören=한 짝이다|zusammenpassen=서로 어울리다",
   e:[["Wir arbeiten seit Jahren gut zusammen.","우리는 여러 해 동안 잘 협력하고 있습니다."]]},
  {i:"gather",n:"하나로 합치기",d:"흩어진 것을 모아 하나로 만듭니다.",
   v:"zusammenfassen=요약하다|zusammenstellen=짜다, 구성하다|zusammensetzen=조립하다; (sich aus) ~로 이루어지다|zusammenbauen=조립하다|zusammenlegen=합치다; (빨래를) 개다|zusammenzählen=합산하다|zusammentragen=모아 오다|zusammenkleben=붙여 맞추다",
   e:[["Können Sie den Text kurz zusammenfassen?","글을 짧게 요약해 주시겠어요?"]]},
  {i:"collapse",n:"한 점으로 무너짐 · 부딪침",d:"안쪽으로 오그라들거나 서로 부딪칩니다.",
   v:"zusammenbrechen=무너지다, 쓰러지다|zusammenfallen=폭삭 내려앉다; (날짜가) 겹치다|zusammenstoßen=충돌하다|zusammenzucken=움찔하다|zusammenklappen=접다|zusammenfalten=접어 개다|zusammenschrumpfen=쪼그라들다",
   e:[["Nach dem Marathon ist er zusammengebrochen.","마라톤이 끝난 뒤 그는 쓰러졌습니다."]]},
  {i:"link",n:"서로 이어짐",d:"둘이 떨어져 있지 않고 관계가 있습니다.",
   v:"zusammenhängen=(mit) ~와 관련이 있다|zusammentreffen=마주치다; 겹치다|zusammenwachsen=하나로 자라 붙다",
   e:[["Das hängt mit dem Wetter zusammen.","그건 날씨와 관련이 있어요."]]}
 ],
 t:"zusammen은 ‘한데’입니다. 사람이 한데 있으면 협력, 조각이 한데 모이면 조립과 요약, 한 점으로 내려앉으면 붕괴입니다.",
 vs:[
  ["mit-","mit-은 남이 하는 일에 내가 끼는 것, zusammen-은 모두가 대등하게 하나로 하는 것입니다.","Darf ich mitspielen? · Die Kinder spielen zusammen.","저도 같이 해도 돼요? · 아이들이 함께 놀아요."],
  ["띄어쓰기","zusammen이 ‘같이, 동시에’라는 부사일 뿐이면 띄어 쓰고, 동사와 한 뜻으로 굳었으면 붙여 씁니다.","zusammen singen · zusammenfassen","같이 노래하다 · 요약하다"]
 ],
 form:[
  "sich zusammensetzen aus + 3격: Die Gruppe setzt sich aus zehn Personen zusammen.",
  "zusammenhängen mit + 3격: Das hängt damit zusammen, dass …"
 ],
 err:[
  ["Ich zusammenfasse den Text.","Ich fasse den Text zusammen.","분리전철은 문장 끝으로 갑니다."]
 ],
 nom:"der Zusammenhang=관련, 맥락|die Zusammenfassung=요약|die Zusammenarbeit=협력|der Zusammenstoß=충돌"},

{k:"fest",p:"fest-",g:"sep2",lv:"B1",
 core:"움직이지 않게 단단히 합니다.",
 src:"형용사 fest(단단한)에서 왔습니다. 명사 das Fest(축제)와는 다른 말입니다.",
 mv:[["분리","festhalten","Ich halte mich am Geländer fest.","festgehalten","festzuhalten"]],
 s:[
  {i:"fix",n:"단단히 고정",d:"움직이거나 떨어지지 않게 합니다.",
   v:"festhalten=꽉 잡다; (an) 고수하다|festmachen=고정하다, 매다|festbinden=묶어 매다|festkleben=딱 붙다, 붙이다|festschrauben=나사로 조이다|festsitzen=꼼짝 못 하다|feststecken=끼어서 못 움직이다|festnehmen=체포하다|festfahren=(sich) (차가) 빠져 꼼짝 못 하다",
   e:[["Halten Sie sich bitte gut fest!","꽉 잡으세요!"]]},
  {i:"decide",n:"확실히 정함 · 확인함",d:"날짜나 사실을 흔들리지 않게 못 박습니다.",
   v:"festlegen=확정하다, 정하다|festsetzen=(날짜·가격을) 정하다|feststellen=확인하다, 알아차리다|feststehen=확정되어 있다|festhalten=기록으로 남기다",
   e:[["Wir müssen noch einen Termin festlegen.","날짜를 아직 정해야 해요."],["Der Termin steht noch nicht fest.","날짜는 아직 확정되지 않았어요."]]}
 ],
 t:"fest는 ‘단단히’입니다. 물건을 단단히 하면 고정, 날짜와 사실을 단단히 하면 확정과 확인입니다.",
 vs:[
  ["feststellen · festlegen","feststellen은 이미 있는 사실을 확인하는 것, festlegen은 앞으로의 일을 정하는 것입니다.","Der Arzt stellte fest, dass der Arm gebrochen ist. · Wir legen den Preis fest.","의사는 팔이 부러졌다는 것을 확인했습니다. · 우리는 가격을 정합니다."],
  ["halten","halten은 잡다, festhalten은 놓치지 않게 꽉 잡다입니다.","Halt mal bitte meine Tasche. · Halt dich fest!","제 가방 좀 들고 있어 주세요. · 꽉 잡아요!"]
 ],
 form:[
  "fest가 ‘세게, 깊이’라는 부사이면 띄어 씁니다: fest schlafen(깊이 자다), fest drücken(세게 누르다).",
  "sich festhalten an + 3격: Halte dich am Geländer fest."
 ],
 err:[],
 nom:"die Feststellung=확인, 지적|die Festnahme=체포|die Festlegung=확정"},

{k:"vorbei",p:"vorbei-",g:"sep2",lv:"A2",
 core:"옆을 스쳐 지나갑니다.",
 src:"부사 vorbei(지나서)에서 왔습니다.",
 mv:[["분리","vorbeikommen","Ich komme morgen bei dir vorbei.","vorbeigekommen","vorbeizukommen"]],
 s:[
  {i:"pass",n:"지나쳐 가기",d:"멈추지 않고 옆을 지나갑니다. 지나가는 대상은 an + 3격입니다.",
   v:"vorbeigehen=(an) 지나가다; (아픔·시간이) 지나가다|vorbeifahren=(an) 차로 지나가다|vorbeilaufen=(an) 걸어서 지나가다|vorbeikommen=(an) 지나오다|vorbeilassen=지나가게 비켜 주다|vorbeiziehen=지나쳐 가다",
   e:[["Wir sind am Rathaus vorbeigefahren.","우리는 시청 옆을 지나갔어요."]]},
  {i:"visit",n:"잠깐 들르기",d:"지나가는 길에 잠깐 멈춥니다. 들르는 곳은 bei + 3격입니다.",
   v:"vorbeikommen=(bei) 들르다|vorbeischauen=(bei) 잠깐 들여다보다|vorbeibringen=들러서 가져다주다",
   e:[["Komm doch morgen bei mir vorbei!","내일 저희 집에 한번 들르세요!"]]},
  {i:"miss",n:"빗나감",d:"맞지 않고 옆으로 지나가 버립니다.",
   v:"vorbeischießen=빗맞히다|vorbeireden=(aneinander) 서로 딴소리를 하다",
   e:[["Wir reden aneinander vorbei.","우리는 서로 딴 이야기를 하고 있어요."]]}
 ],
 t:"vorbei는 ‘옆을 스쳐서’입니다. 멈추지 않으면 지나감, 잠깐 멈추면 들름입니다.",
 vs:[
  ["besuchen","vorbeikommen은 가는 길에 가볍게 들르는 것, besuchen은 일부러 찾아가는 것입니다.","Ich komme kurz vorbei. · Ich besuche meine Oma.","잠깐 들를게요. · 할머니를 찾아뵐 거예요."],
  ["durch- · über-","지나가는 길이 다릅니다. 옆으로 지나면 vorbei, 속으로 지나면 durch, 위로 넘으면 über입니다.","am Park vorbeigehen · durch den Park gehen · über die Brücke gehen","공원 옆을 지나가다 · 공원을 가로질러 가다 · 다리를 건너가다"]
 ],
 form:[
  "vorbei sein(끝나다, 지나가다)은 띄어 씁니다: Der Sommer ist vorbei."
 ],
 err:[
  ["Ich bin die Post vorbeigegangen.","Ich bin an der Post vorbeigegangen.","지나가는 대상은 an + 3격으로 씁니다."]
 ]},

{k:"her",p:"her-",g:"sep2",lv:"A2",
 core:"말하는 사람이 있는 쪽으로 옵니다.",
 src:"hier(여기)와 뿌리가 같습니다. ‘여기로’라는 뜻입니다.",
 mv:[["분리","herkommen","Komm bitte her!","hergekommen","herzukommen"]],
 s:[
  {i:"here",n:"이쪽으로",d:"말하는 사람이 있는 곳으로 옵니다.",
   v:"herkommen=이리 오다|hersehen=이쪽을 보다|herschauen=이쪽을 보다|herbringen=이리 가져오다|herholen=데려오다, 가져오다|hergeben=이리 주다, 내놓다|herschicken=이쪽으로 보내다|herhören=이쪽 말을 듣다",
   e:[["Komm bitte mal her!","이리 좀 와 보세요!"]]},
  {i:"origin",n:"어디에서 왔나",d:"온 곳을 말합니다. woher는 wo … her로 떨어져 쓰이기도 합니다.",
   v:"herkommen=(von, aus) ~에서 오다, 유래하다|herstammen=~출신이다|herhaben=(구어) 어디서 났다|herleiten=이끌어 내다, 유도하다",
   e:[["Wo kommst du eigentlich her?","원래 어디 출신이에요?"]]},
  {i:"result",n:"만들어 냄",d:"없던 것을 이쪽 세상으로 꺼내 놓습니다.",
   v:"herstellen=제조하다, 만들어 내다|herrichten=손질해 놓다, 채비하다",
   e:[["Die Firma stellt Möbel her.","그 회사는 가구를 만듭니다."]]},
  {i:"after",n:"뒤에 붙어 따라감",d:"hinter … her, neben … her, vor … her 꼴로 움직이는 것 뒤나 옆, 앞에 붙어 감을 나타냅니다.",
   v:"herlaufen=(hinter, neben) 따라 달리다|herfahren=(hinter) 뒤따라 차를 몰다|hergehen=(neben) 나란히 걷다",
   e:[["Der Hund läuft hinter dem Ball her.","개가 공을 쫓아 달려가요."]]}
 ],
 t:"her는 ‘이리로’입니다. hin(저리로)과 짝입니다.",
 vs:[
  ["hin-","말하는 사람 쪽으로 오면 her, 말하는 사람에게서 멀어지면 hin입니다.","Komm her! · Geh hin!","이리 와요! · 거기로 가요!"],
  ["hier · da","hier는 있는 자리(여기에), her는 움직이는 방향(여기로)입니다.","Ich bin hier. · Komm her.","저는 여기 있어요. · 이리 와요."]
 ],
 form:[
  "Das ist lange her.(오래전 일이에요)의 her는 시간을 나타내는 부사이지 전철이 아닙니다.",
  "hin und her는 ‘이리저리, 왔다 갔다’입니다."
 ],
 err:[
  ["Komm hier!","Komm her!","오는 방향을 말하므로 her입니다."]
 ],
 nom:"die Herkunft=출신, 유래|der Hersteller=제조사|die Herstellung=제조"},

{k:"hin",p:"hin-",g:"sep2",lv:"A2",
 core:"말하는 사람에게서 멀어져 목표로 갑니다.",
 src:"부사 hin(저쪽으로)에서 왔습니다.",
 mv:[["분리","hingehen","Ich gehe morgen hin.","hingegangen","hinzugehen"]],
 s:[
  {i:"there",n:"그쪽으로 · 거기로",d:"말하는 사람이 있는 곳에서 멀어져 다른 곳으로 갑니다.",
   v:"hingehen=거기로 가다|hinfahren=차로 거기 가다|hinkommen=거기에 닿다|hinbringen=거기로 데려다주다|hinsehen=그쪽을 보다|hinschauen=그쪽을 보다|hinhören=귀 기울여 듣다|hinlaufen=그쪽으로 달려가다",
   e:[["Die Party ist bei Lena. Gehst du auch hin?","파티는 레나네 집에서 해요. 거기 갈 거예요?"]]},
  {i:"down",n:"바닥으로 · 자리로",d:"몸이나 물건이 바닥이나 자리를 향해 내려갑니다. 앉다, 눕다, 넘어지다에 hin-이 붙습니다.",
   v:"hinsetzen=(sich) 앉다|hinlegen=(sich) 눕다; 내려놓다|hinstellen=세워 놓다|hinfallen=넘어지다|hinknien=(sich) 무릎을 꿇다|hinwerfen=내던지다; 때려치우다",
   e:[["Setzen Sie sich bitte hin.","앉으세요."],["Das Kind ist hingefallen.","아이가 넘어졌어요."]]},
  {i:"toward",n:"가리킴 · 향함",d:"눈길이나 노력이 목표를 향합니다.",
   v:"hinweisen=(auf) 알려 주다, 지적하다|hindeuten=(auf) 시사하다, 가리키다|hinarbeiten=(auf) ~을 목표로 일하다|hinführen=~로 이끌다",
   e:[["Ich möchte Sie darauf hinweisen, dass das Büro morgen geschlossen ist.","내일은 사무실이 문을 닫는다는 점을 알려 드립니다."]]},
  {i:"result",n:"해냄 (구어)",d:"목표한 데까지 가져다 놓습니다. 일상에서 ‘해내다’라는 뜻으로 씁니다.",
   v:"hinkriegen=(구어) 해내다, 고쳐 놓다|hinbekommen=(구어) 해내다|hinhauen=(구어) 잘되다",
   e:[["Keine Sorge, das kriegen wir schon hin.","걱정 마세요, 우리가 해낼 수 있어요."]]},
  {i:"gone",n:"그대로 흘려보냄",d:"막지 않고 가는 대로 둡니다.",
   v:"hinnehmen=감수하다, 그대로 받아들이다|hinhalten=내밀다; 기다리게 질질 끌다|hinziehen=(sich) 질질 끌다, 오래 걸리다",
   e:[["Das muss ich wohl hinnehmen.","그건 받아들일 수밖에 없겠네요."]]}
 ],
 t:"hin은 ‘저리로, 거기로’입니다. her(이리로)와 짝입니다.",
 vs:[
  ["her-","말하는 사람에게서 멀어지면 hin, 말하는 사람 쪽으로 오면 her입니다.","Wo gehst du hin? · Wo kommst du her?","어디 가요? · 어디에서 왔어요?"],
  ["gehen","gehen만 쓰면 ‘가다’, hingehen은 서로 아는 그 장소로 간다는 뜻입니다.","Ich gehe ins Kino. · Das Konzert? Da gehe ich hin.","저는 영화관에 가요. · 그 콘서트요? 저 거기 가요."]
 ],
 form:[
  "wohin은 wo … hin으로 떨어져 쓰이기도 합니다: Wo gehst du hin?",
  "hin sein은 구어로 ‘망가지다’입니다: Mein Handy ist hin."
 ],
 err:[
  ["Wo gehst du her?","Wo gehst du hin?","가는 곳을 물으므로 hin입니다. her는 온 곳을 물을 때 씁니다: Wo kommst du her?"]
 ],
 nom:"die Hinfahrt=가는 길|der Hinflug=가는 비행편|der Hinweis=안내, 지적"},

{k:"hinher",p:"hinein- · heraus-",g:"sep2",lv:"B1",
 core:"hin(저리로)·her(이리로)에 방향을 더합니다.",
 src:"hin·her + 전치사(ein, aus, auf, unter, über …)가 합쳐진 전철입니다. 말할 때는 둘 다 r-로 줄여 rein, raus, rauf, runter, rüber라고 합니다.",
 mv:[["분리","herausfinden","Ich finde es heraus.","herausgefunden","herauszufinden"]],
 s:[
  {i:"in",n:"hinein- · herein- (구어 rein-)",d:"안으로 들어갑니다. 말하는 사람이 밖에 있으면 hinein, 안에 있으면 herein입니다.",
   v:"hineingehen=들어가다|hereinkommen=들어오다|hineinpassen=안에 들어가다 (크기가 맞다)|hereinlassen=들여보내다|hineinlegen=안에 넣다|reinkommen=(구어) 들어오다, 들어가다",
   e:[["Kommen Sie bitte herein!","들어오세요!"]]},
  {i:"out",n:"hinaus- · heraus- (구어 raus-)",d:"밖으로 나옵니다. 숨어 있던 사실이 밖으로 나오면 ‘알아내다, 드러나다’입니다.",
   v:"hinausgehen=나가다|herauskommen=나오다; (책·영화가) 나오다; 드러나다|herausfinden=알아내다|herausnehmen=꺼내다|herausgeben=발행하다; 거슬러 주다|herausstellen=(sich) ~로 드러나다|herausfordern=도전하게 하다|rauswerfen=(구어) 내쫓다; 내버리다",
   e:[["Ich habe herausgefunden, wo er wohnt.","그가 어디 사는지 알아냈어요."]]},
  {i:"up",n:"hinauf- · herauf- (구어 rauf-)",d:"위로 올라갑니다.",
   v:"hinaufgehen=올라가다|heraufkommen=올라오다|hinaufsteigen=걸어 올라가다|hinauffahren=타고 올라가다",
   e:[["Gehen Sie die Treppe hinauf und dann nach links.","계단을 올라가서 왼쪽으로 가세요."]]},
  {i:"down",n:"hinunter- · herunter- (구어 runter-)",d:"아래로 내려갑니다.",
   v:"hinuntergehen=내려가다|herunterkommen=내려오다|herunterfallen=떨어지다|herunterladen=내려받다|herunterfahren=(컴퓨터를) 끄다|hinunterschlucken=삼키다",
   e:[["Sie können die Datei kostenlos herunterladen.","그 파일은 무료로 내려받을 수 있습니다."]]},
  {i:"over",n:"hinüber- · herüber- (구어 rüber-)",d:"건너편으로 갑니다.",
   v:"hinübergehen=건너가다|herüberkommen=건너오다|rüberkommen=(구어) 건너오다; (뜻이) 전해지다|rüberbringen=(구어) 건네다; 전달하다",
   e:[["Komm doch mal zu uns rüber!","우리 쪽으로 한번 건너오세요!"]]},
  {i:"around",n:"herum- (구어 rum-)",d:"둘레를 돌거나, 목적 없이 여기저기 있습니다.",
   v:"herumgehen=돌아다니다; 돌아서 가다|herumlaufen=돌아다니다|herumstehen=하릴없이 서 있다|herumsitzen=하릴없이 앉아 있다|herumliegen=널려 있다|herumkommen=여기저기 다녀 보다|herumsprechen=(sich) 소문이 퍼지다",
   e:[["Überall liegen Kleider herum.","사방에 옷이 널려 있어요."]]},
  {i:"show",n:"hervor- · heran- · herbei-",d:"hervor는 앞으로 드러나게, heran은 가까이, herbei는 이쪽으로입니다.",
   v:"hervorheben=강조하다|hervorrufen=불러일으키다|hervorgehen=(aus) ~에서 드러나다|herankommen=다가오다|herangehen=(an) 다가가다; 착수하다|heranwachsen=자라나다|herbeiführen=불러오다, 일으키다",
   e:[["Ich möchte zwei Punkte besonders hervorheben.","두 가지를 특히 강조하고 싶습니다."]]},
  {i:"add",n:"hinzu- · hindurch- · hinweg-",d:"hinzu는 거기에 더하여, hindurch는 뚫고 지나, hinweg는 넘어서입니다.",
   v:"hinzufügen=덧붙이다|hinzukommen=더해지다|hinzuziehen=(전문가를) 부르다|hindurchgehen=뚫고 지나가다|hinwegsehen=(über) 눈감아 주다|hinwegkommen=(über) 이겨 내다",
   e:[["Ich möchte noch etwas hinzufügen.","한 가지 덧붙이고 싶습니다."]]}
 ],
 t:"‘저리 / 이리’ + ‘방향’입니다. 말하는 사람에게서 멀어지면 hin-, 말하는 사람 쪽으로 오면 her-이고, 말할 때는 둘 다 r-로 줄입니다.",
 vs:[
  ["ein- · aus-","몸이 실제로 움직이는 것은 hinein·heraus 꼴로 말합니다. ein-, aus-만 붙은 동사는 뜻이 따로 굳어 있습니다.","hineingehen ≠ eingehen · hinausgehen ≠ ausgehen","들어가다 ≠ 줄어들다, (식물이) 죽다 · 나가다 ≠ 놀러 나가다"],
  ["auf- · unter-","위아래도 같습니다.","hinaufgehen ≠ aufgehen · hinuntergehen ≠ untergehen","올라가다 ≠ 열리다, (해가) 뜨다 · 내려가다 ≠ (해가) 지다, 가라앉다"],
  ["hin- · her-","뜻이 굳은 동사는 대부분 her- 쪽을 씁니다. hin- 쪽으로 굳은 것은 hinzufügen, hinausschieben(미루다) 등 몇 개입니다.","herausfinden · herausgeben · herunterladen · hervorheben","알아내다 · 발행하다 · 내려받다 · 강조하다"]
 ],
 form:[
  "전치사구와 함께 방향을 한 번 더 말해 주는 꼴로 자주 씁니다: Er geht in das Haus hinein. / Sie kommt aus dem Zimmer heraus.",
  "글말에서는 아래로 hinab-·herab-도 씁니다: herabsetzen(낮추다, 깎아내리다)."
 ],
 err:[
  ["Kommen Sie bitte hinein!","Kommen Sie bitte herein!","말하는 사람이 방 안에 있을 때입니다. 내가 있는 안쪽으로 오는 것이므로 her-입니다."],
  ["Ich habe es herausfinden.","Ich habe es herausgefunden.","분리동사의 과거분사는 전철과 줄기 사이에 ge-가 들어갑니다."]
 ]},

{k:"entgegen",p:"entgegen-",g:"sep2",lv:"B1",
 core:"마주 보고 다가갑니다.",
 src:"전치사 entgegen(~을 향하여, ~에 반하여)에서 왔습니다. 3격과 씁니다.",
 mv:[["분리","entgegenkommen","Er kommt mir entgegen.","entgegengekommen","entgegenzukommen"]],
 s:[
  {i:"meet",n:"마주 다가감",d:"오는 사람이나 일을 향해 이쪽에서도 다가갑니다.",
   v:"entgegenkommen=마주 오다; (사정을 봐주어) 맞춰 주다|entgegengehen=마주 걸어가다, 마중 나가다|entgegenfahren=마주 차를 몰다|entgegenlaufen=달려 나가 맞다|entgegensehen=(일을) 기다리다",
   e:[["Auf der Straße kam mir ein Radfahrer entgegen.","길에서 자전거 탄 사람이 제 쪽으로 마주 왔어요."]]},
  {i:"take",n:"오는 것을 받음",d:"건네는 것을 손을 내밀어 받습니다. 격식 있는 말입니다.",
   v:"entgegennehmen=받다, 수령하다",
   e:[["Das Paket hat mein Nachbar entgegengenommen.","소포는 이웃이 대신 받았어요."]]},
  {i:"against",n:"맞섬",d:"오는 힘에 마주 섭니다.",
   v:"entgegenwirken=막으려고 대응하다|entgegensetzen=맞세우다|entgegenstehen=가로막고 있다|entgegentreten=맞서다",
   e:[["Wir müssen dem Fachkräftemangel entgegenwirken.","전문 인력 부족에 대응해야 합니다."]]}
 ],
 t:"entgegen은 ‘마주 향해’입니다. 사람을 마주 향하면 마중, 건네는 물건을 마주하면 수령, 힘을 마주하면 맞섬입니다.",
 vs:[
  ["wider-","entgegen-은 마주 다가가는 것(호의일 수도 있음), wider-는 거스르는 것입니다.","jemandem entgegenkommen · jemandem widersprechen","사정을 봐주어 맞춰 주다 · 반박하다"]
 ],
 form:[
  "모두 3격 목적어를 씁니다: jemandem entgegenkommen.",
  "entgegenkommen의 굳은 뜻: Können Sie mir beim Preis etwas entgegenkommen?(가격을 조금 맞춰 주실 수 있나요?)"
 ],
 err:[],
 nom:"das Entgegenkommen=호의, 양보"},

{k:"rest",p:"dar- · voraus- · zurecht- …",g:"sep2",lv:"B2",
 core:"수는 적지만 글과 시험에 자주 나오는 분리전철",
 src:"부사나 ‘da + 전치사’가 전철 자리에 온 것입니다. 모두 강세를 받고 떨어집니다.",
 mv:[["분리","voraussetzen","Der Kurs setzt Grundkenntnisse voraus.","vorausgesetzt","vorauszusetzen"]],
 s:[
  {i:"show",n:"dar- (내놓아 보임)",d:"da(거기)의 옛 꼴입니다. 눈앞 ‘거기에’ 내놓는다는 뜻입니다.",
   v:"darstellen=나타내다, 묘사하다; ~이다 (글말)|darlegen=설명해 보이다|darbieten=선보이다",
   e:[["Die Grafik stellt die Entwicklung der Preise dar.","이 그래프는 물가의 추이를 나타냅니다."]]},
  {i:"before",n:"voraus- · vorher- (앞서서, 미리)",d:"남이나 일보다 앞서 있습니다.",
   v:"voraussetzen=전제하다|voraussagen=내다보고 말하다|voraussehen=예견하다|vorausgehen=앞서 가다; 먼저 일어나다|vorausplanen=미리 계획하다|vorhersagen=예보하다, 예측하다|vorhersehen=예견하다",
   e:[["Der Kurs setzt Grundkenntnisse voraus.","이 과정은 기초 지식을 전제로 합니다."]]},
  {i:"ok",n:"zurecht- (제대로, 알맞게)",d:"맞는 자리, 맞는 방법을 찾습니다.",
   v:"zurechtkommen=(mit) 잘 해 나가다, 다룰 줄 알다|zurechtfinden=(sich) 길과 방법을 찾다|zurechtlegen=미리 챙겨 놓다|zurechtmachen=손질하다, 채비하다",
   e:[["Kommst du mit dem neuen Handy zurecht?","새 휴대폰 쓰는 데 문제없어요?"]]},
  {i:"apart",n:"auseinander- (서로 떨어져)",d:"하나였던 것이 갈라집니다. 주제를 조각조각 뜯어 살피면 ‘깊이 다루다’입니다.",
   v:"auseinandergehen=헤어지다; (의견이) 갈리다|auseinandernehmen=분해하다|auseinanderhalten=구별하다|auseinandersetzen=(sich mit) 깊이 다루다, 씨름하다|auseinanderfallen=산산이 흩어지다",
   e:[["Ich habe mich lange mit dem Thema auseinandergesetzt.","저는 그 주제를 오랫동안 깊이 다뤘습니다."]]},
  {i:"mix",n:"durcheinander- (뒤섞여)",d:"차례 없이 섞입니다.",
   v:"durcheinanderbringen=뒤죽박죽으로 만들다; 헷갈리다|durcheinanderkommen=뒤섞이다, 헷갈리다|durcheinanderreden=한꺼번에 떠들다",
   e:[["Ich bringe die beiden Namen immer durcheinander.","저는 그 두 이름을 늘 헷갈려요."]]},
  {i:"meet",n:"gegenüber- · überein- (마주, 하나로)",d:"gegenüber는 마주 보는 자리, überein은 서로 맞아떨어짐입니다.",
   v:"gegenüberstehen=마주 서 있다; (어떤 태도로) 대하다|gegenüberstellen=맞대어 놓다, 대조하다|übereinstimmen=(mit) 일치하다; 의견이 같다",
   e:[["Viele stehen der neuen Technik skeptisch gegenüber.","많은 사람이 새 기술을 회의적으로 봅니다."],["Die beiden Aussagen stimmen nicht überein.","두 진술은 서로 일치하지 않습니다."]]},
  {i:"exist",n:"bevor- (눈앞에)",d:"동사는 bevorstehen 하나입니다.",
   v:"bevorstehen=곧 닥치다, 앞에 놓여 있다",
   e:[["Uns steht ein harter Winter bevor.","우리 앞에 혹독한 겨울이 닥쳐오고 있습니다."]]},
  {i:"after",n:"hinterher- · nebenher- · umher-",d:"hinterher는 뒤따라, nebenher는 곁에서 나란히, umher는 이리저리입니다.",
   v:"hinterherlaufen=뒤쫓아 가다|hinterherfahren=차로 뒤따라가다|nebenherlaufen=곁에서 나란히 달리다|umherlaufen=이리저리 돌아다니다|umherirren=헤매다",
   e:[["Die Kinder laufen dem Eiswagen hinterher.","아이들이 아이스크림 차를 쫓아 달려가요."]]},
  {i:"add",n:"da + 전치사 (dabei-, dazu-, davon- …)",d:"da가 가리키는 그것 ‘곁에, 거기에, 거기에서’라는 뜻이 동사에 붙습니다.",
   v:"dabeihaben=지니고 있다|dabeibleiben=그대로 하다, 고수하다|dazugehören=거기에 속하다|dazukommen=더해지다; 합류하다|dazulernen=새로 더 배우다|davonlaufen=달아나다|davonkommen=(무사히) 넘기다|danebengehen=빗나가다, 실패하다|dazwischenkommen=(일이) 끼어들다|dalassen=두고 가다|dableiben=남아 있다",
   e:[["Hast du deinen Ausweis dabei?","신분증 가지고 있어요?"],["Mir ist leider etwas dazwischengekommen.","미안해요, 갑자기 일이 생겼어요."]]},
  {i:"down",n:"nieder- · empor- (글말)",d:"nieder는 아래로, empor는 위로입니다. 글에서만 씁니다.",
   v:"niederlegen=내려놓다; (직책을) 내려놓다|niederlassen=(sich) 자리 잡다, 개업하다|niederschlagen=때려눕히다; 진압하다|niederbrennen=불타 내려앉다|emporsteigen=솟아오르다",
   e:[["Sie hat sich als Ärztin in Köln niedergelassen.","그녀는 쾰른에서 의사로 개업했습니다."]]}
 ],
 t:"이 전철들은 뜻이 뚜렷해서 낱말 그대로 읽으면 됩니다. 문장에서는 모두 분리전철로 움직입니다.",
 vs:[
  ["vor- · voraus-","vorstellen은 소개하다·상상하다, voraussetzen은 전제하다로 뜻이 멉니다. voraus-는 늘 ‘앞서서’라는 뜻이 살아 있습니다.","Ich setze voraus, dass alle den Text gelesen haben.","모두 글을 읽었다고 전제하겠습니다."],
  ["verwechseln","durcheinanderbringen은 일상어, verwechseln은 중립적인 말입니다.","Ich bringe die Zwillinge immer durcheinander. · Ich verwechsle die Zwillinge immer.","저는 그 쌍둥이를 늘 헷갈려요."]
 ],
 form:[
  "da + 전치사가 ‘그것에 대해’처럼 대명사로 쓰일 때는 띄어 씁니다: Ich habe nichts dagegen.",
  "dabei sein(참석해 있다, 하는 중이다)처럼 sein과는 늘 띄어 씁니다."
 ],
 err:[
  ["Der Kurs voraussetzt Grundkenntnisse.","Der Kurs setzt Grundkenntnisse voraus.","voraus-는 분리전철입니다."]
 ]},

{k:"wort",p:"teil- · statt- · fern- …",g:"sep2",lv:"A2",
 core:"명사·형용사·동사가 전철 자리에 붙은 것",
 src:"전철 자리에는 전치사와 부사뿐 아니라 다른 낱말도 올 수 있습니다. 붙여 쓰든 띄어 쓰든 문장 끝으로 가는 것은 같습니다.",
 mv:[["분리","teilnehmen","Ich nehme an dem Kurs teil.","teilgenommen","teilzunehmen"]],
 s:[
  {i:"tag",n:"명사에서 온 것 (붙여 씀)",d:"명사가 뜻이 바래어 전철처럼 굳은 것입니다. 소문자로 붙여 씁니다.",
   v:"teilnehmen=(an) 참가하다|stattfinden=열리다, 개최되다|heimgehen=집으로 가다|heimkommen=집에 오다|heimfahren=집으로 (타고) 가다|leidtun=유감이다|eislaufen=스케이트를 타다|standhalten=버티다|preisgeben=내주다, 드러내다|haltmachen=멈추다|kopfstehen=물구나무서다|wahrnehmen=알아차리다; (기회·권리를) 쓰다",
   e:[["Das Konzert findet am Samstag statt.","콘서트는 토요일에 열립니다."],["Es tut mir leid.","죄송합니다."]]},
  {i:"change",n:"형용사에서 온 것 (붙여 씀)",d:"형용사가 결과를 나타내며 동사와 한 낱말이 된 것입니다.",
   v:"fernsehen=텔레비전을 보다|kaputtgehen=고장 나다, 망가지다|kaputtmachen=망가뜨리다|hochladen=올리다 (업로드)|hochgehen=올라가다|hochfahren=(컴퓨터를) 켜다|freihaben=(구어) 쉬는 날이다|krankschreiben=병가 진단서를 써 주다|schwarzfahren=표 없이 타다|schwerfallen=어렵게 느껴지다|leichtfallen=쉽게 느껴지다|klarkommen=(구어) 잘 해 나가다|klarmachen=분명히 알려 주다|großziehen=키우다|fertigmachen=끝내다; (구어) 녹초로 만들다|gutschreiben=(금액을) 넣어 주다",
   e:[["Mein Handy ist kaputtgegangen.","제 휴대폰이 고장 났어요."],["Abends sehe ich oft fern.","저녁에 저는 자주 텔레비전을 봐요."]]},
  {i:"link",n:"동사에서 온 것",d:"동사 두 개가 이어진 것입니다. kennenlernen은 붙여 쓰고, 나머지는 대개 띄어 씁니다.",
   v:"kennenlernen=알게 되다, 처음 만나다|spazieren gehen=산책하다|einkaufen gehen=장 보러 가다|stehen bleiben=멈춰 서다|sitzen bleiben=앉아 있다; 유급하다|liegen lassen=두고 오다, 놓아두다|fallen lassen=떨어뜨리다",
   e:[["Wir haben uns im Deutschkurs kennengelernt.","우리는 독일어 수업에서 처음 만났어요."],["Am Sonntag gehen wir im Park spazieren.","일요일에 우리는 공원에서 산책해요."]]},
  {i:"idea",n:"띄어 쓰는 ‘명사 + 동사’",d:"명사의 뜻이 살아 있어 대문자로 띄어 씁니다. 그래도 문장에서는 명사가 전철처럼 끝에 옵니다.",
   v:"Rad fahren=자전거를 타다|Auto fahren=운전하다|Ski fahren=스키를 타다|Klavier spielen=피아노를 치다|Schlange stehen=줄을 서다|Platz nehmen=자리에 앉다|Bescheid sagen=알려 주다|Angst haben=무서워하다",
   e:[["Ich fahre jeden Tag Rad.","저는 매일 자전거를 타요."],["Sag mir bitte Bescheid, wenn du ankommst.","도착하면 알려 주세요."]]}
 ],
 t:"낱말의 종류가 무엇이든 전철 자리에 오면 똑같이 움직입니다. 평서문에서는 문장 끝, 부문장과 원형에서는 동사 바로 앞입니다.",
 vs:[
  ["mitmachen","teilnehmen an은 공식적인 말, mitmachen은 일상어입니다.","Ich nehme an der Prüfung teil. · Ich mache beim Spiel mit.","저는 시험에 응시합니다. · 저도 놀이에 낄게요."],
  ["zer-","kaputtgehen은 못 쓰게 되는 것(조각나지 않아도), zerbrechen은 조각나 깨지는 것입니다.","Die Waschmaschine ist kaputtgegangen. · Die Tasse ist zerbrochen.","세탁기가 고장 났어요. · 찻잔이 깨졌어요."]
 ],
 form:[
  "kennenlernen은 붙여 쓰는 것이 권장 표기이고 kennen lernen도 허용됩니다.",
  "sitzen bleiben, stehen bleiben은 글자 그대로의 뜻이면 띄어 씁니다. ‘유급하다’라는 굳은 뜻의 sitzenbleiben은 붙여 쓸 수 있습니다.",
  "Rad fahren, Auto fahren은 띄어 쓰고 eislaufen, teilnehmen, stattfinden, leidtun은 붙여 씁니다."
 ],
 err:[
  ["Ich teilnehme an dem Kurs.","Ich nehme an dem Kurs teil.","teil-은 분리전철처럼 문장 끝으로 갑니다."],
  ["Ich sehe fern jeden Abend.","Ich sehe jeden Abend fern.","fern은 문장의 맨 끝에 옵니다."]
 ],
 nom:"die Teilnahme=참가|der Teilnehmer=참가자|der Fernseher=텔레비전|die Heimfahrt=집으로 가는 길|die Wahrnehmung=지각, 인식"}
);
