/* 전철 비교: 뜻이 비슷하거나 함께 헷갈리는 동사 묶음
   it: [낱말, 분리/비분리/"" , 그림, 설명, 예문, 해석]
   tab: 두 칸 표 [[왼쪽, 오른쪽, 뜻], …], th: 표 머리 */
V.push(
/* ───── 열고 닫기 · 켜고 끄기 ───── */
{cat:"열고 닫기 · 켜고 끄기",t:"열다",it:[
 ["aufmachen","분리","open","일상에서 가장 흔한 ‘열다’입니다.","Mach bitte das Fenster auf.","창문 좀 열어 주세요."],
 ["öffnen","","open","중립적이고 격식 있는 말입니다. 안내문과 글에서 씁니다.","Die Bank öffnet um 9 Uhr.","은행은 9시에 엽니다."],
 ["aufschließen","분리","open","잠긴 것을 열쇠로 엽니다.","Der Hausmeister schließt die Tür auf.","관리인이 열쇠로 문을 엽니다."],
 ["eröffnen","비분리","start","가게, 계좌, 행사를 새로 열어 시작합니다.","Nächste Woche wird hier ein Café eröffnet.","다음 주에 여기에 카페가 새로 문을 엽니다."]
]},
{cat:"열고 닫기 · 켜고 끄기",t:"닫다 · 잠그다",it:[
 ["zumachen","분리","close","일상에서 가장 흔한 ‘닫다’입니다.","Mach bitte die Tür zu.","문 좀 닫아 주세요."],
 ["schließen","","close","중립적이고 격식 있는 말입니다.","Das Museum schließt um 18 Uhr.","박물관은 18시에 닫습니다."],
 ["abschließen","분리","end","열쇠로 잠급니다. 가장 흔한 ‘잠그다’입니다.","Hast du das Auto abgeschlossen?","차 잠갔어요?"],
 ["verschließen","비분리","block","열지 못하게 단단히 잠그거나 막습니다.","Die Tür war verschlossen.","문이 잠겨 있었어요."]
]},
{cat:"열고 닫기 · 켜고 끄기",t:"켜다",it:[
 ["anmachen","분리","on","일상어입니다. 불, 텔레비전, 난방에 씁니다.","Mach bitte das Licht an.","불 좀 켜 주세요."],
 ["einschalten","분리","on","스위치를 눌러 켠다는 중립적인 말입니다. 설명서에 나옵니다.","Schalten Sie das Gerät ein.","기기의 전원을 켜십시오."],
 ["anschalten","분리","on","einschalten과 같은 뜻으로 일상에서 씁니다.","Hast du den Computer schon angeschaltet?","컴퓨터 벌써 켰어요?"],
 ["aufdrehen","분리","open","돌려서 틉니다. 수도꼭지, 난방, 소리 크기에 씁니다.","Dreh bitte die Heizung auf.","난방을 세게 틀어 주세요."]
]},
{cat:"열고 닫기 · 켜고 끄기",t:"끄다",it:[
 ["ausmachen","분리","off","일상어입니다.","Mach bitte die Musik aus.","음악 좀 꺼 주세요."],
 ["ausschalten","분리","off","스위치를 눌러 끈다는 중립적인 말입니다.","Bitte schalten Sie Ihr Handy aus.","휴대폰을 꺼 주십시오."],
 ["abschalten","분리","off","전원이나 가동을 차단합니다. 사람이 주어이면 ‘머리를 식히다’입니다.","Im Urlaub kann ich endlich abschalten.","휴가 때는 드디어 일 생각을 내려놓을 수 있어요."],
 ["zudrehen","분리","close","돌려서 잠급니다.","Dreh bitte den Wasserhahn zu.","수도꼭지를 잠가 주세요."]
]},

/* ───── 오고 가기 ───── */
{cat:"오고 가기",t:"떠나다 · 출발하다",it:[
 ["losfahren","분리","start","이제 막 움직이기 시작합니다.","Wir fahren gleich los.","우리 곧 출발해요."],
 ["abfahren","분리","away","기차와 버스가 정해진 곳에서 정해진 시각에 떠납니다.","Der Zug fährt pünktlich ab.","기차는 제시간에 출발합니다."],
 ["wegfahren","분리","away","떠나서 여기 없습니다. ‘여행 가다’라는 뜻으로 씁니다.","Über Ostern fahren wir weg.","부활절 연휴에 우리는 여행 가요."],
 ["aufbrechen","분리","start","머물던 자리를 정리하고 길을 나섭니다.","Wir sollten langsam aufbrechen.","슬슬 일어나야겠어요."]
]},
{cat:"오고 가기",t:"들어가다",it:[
 ["hineingehen","분리","in","걸어서 안으로 들어갑니다. 구어로는 reingehen입니다.","Geh schon rein, ich komme gleich.","먼저 들어가세요, 곧 갈게요."],
 ["eintreten","분리","in","문턱을 넘어 들어선다는 격식 있는 말입니다. ‘가입하다’라는 뜻도 있습니다.","Bitte treten Sie ein.","들어오십시오."],
 ["betreten","비분리","target","들어서는 장소를 4격 목적어로 씁니다.","Sie betrat das Zimmer, ohne zu klopfen.","그녀는 노크도 없이 방에 들어섰습니다."],
 ["eingehen","분리","less","‘들어가다’가 아닙니다. 옷이 줄거나 식물이 죽는 것입니다.","Der Pullover ist eingegangen.","스웨터가 줄어들었어요."]
]},
{cat:"오고 가기",t:"돌아오다",it:[
 ["zurückkommen","분리","back","떠났던 곳으로 다시 옵니다.","Wann kommst du zurück?","언제 돌아와요?"],
 ["wiederkommen","분리","again","한 번 더 옵니다.","Kommen Sie gern wieder.","또 오세요."],
 ["zurückkehren","분리","back","zurückkommen의 글말입니다.","Nach zehn Jahren kehrte er in seine Heimat zurück.","10년 뒤에 그는 고향으로 돌아왔습니다."],
 ["heimkommen","분리","back","집에 옵니다. nach Hause kommen과 같습니다.","Ich komme heute erst spät heim.","오늘은 늦게야 집에 가요."]
]},
{cat:"오고 가기",t:"가져가다 · 가져오다 · 데리러 가다",it:[
 ["mitnehmen","분리","together","여기서 다른 곳으로 가져갑니다.","Nimm eine Jacke mit.","겉옷을 챙겨 가세요."],
 ["mitbringen","분리","together","말하는 사람이 있는 곳이나 목적지로 가져옵니다.","Bring ruhig deine Freundin mit.","여자 친구도 데려오세요."],
 ["abholen","분리","away","가서 데려오거나 찾아옵니다.","Ich hole dich vom Flughafen ab.","공항으로 데리러 갈게요."],
 ["hinbringen","분리","there","그곳까지 데려다줍니다.","Keine Sorge, ich bringe dich hin.","걱정 마세요, 제가 데려다줄게요."]
]},
{cat:"오고 가기",t:"들르다 · 찾아가다",it:[
 ["vorbeikommen","분리","visit","지나가는 길에 가볍게 들릅니다.","Komm doch auf einen Kaffee vorbei.","커피 한잔하러 들르세요."],
 ["besuchen","비분리","target","일부러 찾아갑니다. 학교나 과정에 ‘다니다’라는 뜻도 있습니다.","Ich besuche einen Deutschkurs.","저는 독일어 과정에 다녀요."],
 ["besichtigen","비분리","check","관광지나 집을 둘러보며 구경합니다.","Morgen besichtigen wir das Schloss.","내일 우리는 성을 구경해요."],
 ["aufsuchen","분리","toward","볼일이 있어 찾아간다는 격식 있는 말입니다.","Bitte suchen Sie einen Arzt auf.","병원에 가 보십시오."]
]},
{cat:"오고 가기",t:"길을 잃다 · 달아나다 · 잃어버리다",it:[
 ["sich verlaufen","비분리","wrong","걷다가 길을 잃습니다.","Ich habe mich in der Altstadt verlaufen.","구시가지에서 길을 잃었어요."],
 ["sich verfahren","비분리","wrong","차를 타고 가다가 길을 잘못 듭니다.","Wir haben uns verfahren.","우리는 길을 잘못 들었어요."],
 ["sich verirren","비분리","wrong","길을 잃고 헤맵니다. 글말입니다.","Die Wanderer haben sich im Nebel verirrt.","등산객들이 안개 속에서 길을 잃었습니다."],
 ["weglaufen","분리","away","달아납니다. 길을 잃는 것과는 다릅니다.","Die Katze ist weggelaufen.","고양이가 달아났어요."],
 ["verlieren","비분리","gone","물건을 잃어버립니다.","Ich habe meinen Schlüssel verloren.","열쇠를 잃어버렸어요."]
]},

/* ───── 보고 듣고 말하기 ───── */
{cat:"보고 듣고 말하기",t:"바라보다",it:[
 ["ansehen","분리","toward","중립적인 말입니다.","Sieh dir das mal an!","이것 좀 보세요!"],
 ["anschauen","분리","toward","같은 뜻입니다. 남부 독일과 오스트리아에서 더 흔합니다.","Schau dir das mal an!","이것 좀 보세요!"],
 ["angucken","분리","toward","같은 뜻의 구어입니다. 북부 독일에서 흔합니다.","Guck dir das mal an!","이것 좀 보세요!"],
 ["betrachten","비분리","target","오래 찬찬히 바라봅니다. 글말입니다.","Sie betrachtete das Bild lange.","그녀는 그림을 오래 바라보았습니다."],
 ["beobachten","비분리","check","움직임을 지켜보며 살핍니다.","Die Kinder beobachten die Vögel.","아이들이 새를 관찰해요."]
]},
{cat:"보고 듣고 말하기",t:"못 보다 · 못 듣다",it:[
 ["übersehen","비분리","skip","보려고 했지만 못 보고 지나칩니다.","Ich habe die Ampel übersehen.","신호등을 못 봤어요."],
 ["überhören","비분리","skip","못 듣고 지나칩니다.","Ich habe das Klingeln überhört.","벨 소리를 못 들었어요."],
 ["wegsehen","분리","lookaway","일부러 보지 않습니다.","Er sah einfach weg.","그는 그냥 눈을 돌렸어요."],
 ["weghören","분리","lookaway","일부러 듣지 않습니다.","Hör einfach weg, wenn er schimpft.","그 사람이 투덜대면 그냥 흘려들으세요."],
 ["sich verhören","비분리","wrong","듣기는 했지만 틀리게 듣습니다.","Ich habe mich wohl verhört.","제가 잘못 들었나 봐요."]
]},
{cat:"보고 듣고 말하기",t:"묻다",it:[
 ["fragen","","toward","묻습니다. 사람은 4격입니다.","Darf ich Sie etwas fragen?","뭐 좀 여쭤봐도 될까요?"],
 ["nachfragen","분리","check","다시 물어 확인합니다.","Ich frage beim Amt noch einmal nach.","관청에 한 번 더 물어볼게요."],
 ["anfragen","분리","toward","기관에 되는지 문의한다는 격식 있는 말입니다.","Ich habe bei der Firma angefragt.","그 회사에 문의했습니다."],
 ["befragen","비분리","target","여러 사람에게 설문하거나 자세히 캐묻습니다.","Für die Studie wurden 500 Personen befragt.","연구를 위해 500명에게 설문했습니다."],
 ["erfragen","비분리","result","물어서 알아냅니다.","Den genauen Preis müssen Sie erfragen.","정확한 가격은 문의하셔야 합니다."],
 ["hinterfragen","비분리","check","당연해 보이는 것을 의심하고 따져 묻습니다.","Gute Schüler hinterfragen auch Regeln.","좋은 학생은 규칙도 왜 그런지 따져 묻습니다."]
]},
{cat:"보고 듣고 말하기",t:"답하다",it:[
 ["antworten","","toward","auf + 4격으로 무엇에 답하는지 말합니다. 사람은 3격입니다.","Er hat nicht auf meine Frage geantwortet.","그는 제 질문에 답하지 않았어요."],
 ["beantworten","비분리","target","질문이나 메일을 전치사 없이 4격 목적어로 씁니다.","Ich beantworte Ihre E-Mail morgen.","메일에는 내일 답변드리겠습니다."],
 ["zurückschreiben","분리","giveback","답장을 쓴다는 일상어입니다.","Schreib mir bitte bald zurück.","곧 답장해 주세요."],
 ["erwidern","비분리","against","대꾸한다는 글말입니다.","„Das stimmt nicht“, erwiderte sie.","“그렇지 않아요.” 하고 그녀가 대꾸했습니다."]
]},
{cat:"보고 듣고 말하기",t:"알리다",it:[
 ["Bescheid sagen","","give","일상에서 가장 흔한 ‘알려 주다’입니다. 사람은 3격입니다.","Sag mir Bescheid, wenn du Hilfe brauchst.","도움이 필요하면 알려 주세요."],
 ["mitteilen","분리","give","알린다는 격식 있는 말입니다. 사람은 3격입니다.","Bitte teilen Sie uns Ihre Entscheidung mit.","결정하신 바를 저희에게 알려 주십시오."],
 ["informieren","","toward","über + 4격으로 무엇을 알리는지 말합니다. 사람은 4격입니다.","Bitte informieren Sie mich rechtzeitig.","늦지 않게 알려 주십시오."],
 ["benachrichtigen","비분리","equip","소식을 전해 통지합니다. 사람은 4격입니다.","Wir benachrichtigen Sie per E-Mail.","이메일로 알려 드리겠습니다."],
 ["ankündigen","분리","before","앞으로 있을 일을 미리 알립니다.","Der Streik wurde gestern angekündigt.","파업은 어제 예고되었습니다."]
]},

/* ───── 주고받기 ───── */
{cat:"주고받기",t:"받다",it:[
 ["bekommen","비분리","take","가장 흔한 ‘받다’입니다.","Ich habe deine Nachricht bekommen.","당신 메시지를 받았어요."],
 ["kriegen","","take","bekommen의 구어입니다.","Ich kriege noch fünf Euro von dir.","당신한테 5유로 받을 게 있어요."],
 ["erhalten","비분리","take","격식 있는 글말입니다.","Sie erhalten die Ware in drei Tagen.","상품은 사흘 뒤에 받으시게 됩니다."],
 ["annehmen","분리","take","내게 온 것을 받아들입니다. 제안, 초대, 소포에 씁니다.","Können Sie das Paket für mich annehmen?","제 소포를 대신 받아 주실 수 있어요?"],
 ["empfangen","비분리","take","손님을 맞거나 전파를 받습니다.","Hier kann man kein Radio empfangen.","여기서는 라디오가 안 잡혀요."]
]},
{cat:"주고받기",t:"사다 · 팔다",it:[
 ["kaufen","","take","값을 치르고 물건을 삽니다.","Ich kaufe mir ein neues Handy.","새 휴대폰을 살 거예요."],
 ["einkaufen","분리","in","장을 봅니다. 무엇을 사는지 말하지 않아도 됩니다.","Samstags gehe ich einkaufen.","토요일마다 장 보러 가요."],
 ["verkaufen","비분리","gone","내 것을 남에게 팝니다.","Ich möchte mein altes Fahrrad verkaufen.","제 헌 자전거를 팔고 싶어요."],
 ["abkaufen","분리","detach","어떤 사람에게서 삽니다. 파는 사람은 3격입니다.","Ich kaufe dir das Fahrrad ab.","그 자전거는 제가 살게요."],
 ["ausverkaufen","분리","empty","남김없이 팝니다. 주로 ausverkauft(매진된) 꼴로 씁니다.","Die Karten sind leider ausverkauft.","표는 아쉽게도 매진됐어요."]
]},
{cat:"주고받기",t:"빌리다 · 빌려주다",it:[
 ["leihen","","give","빌려주다와 빌리다를 모두 뜻합니다. sich가 있으면 ‘빌리다’입니다.","Kannst du mir zehn Euro leihen?","10유로 빌려줄 수 있어요?"],
 ["ausleihen","분리","out","leihen과 같습니다. 도서관과 가게에서 많이 씁니다.","Ich leihe mir das Buch in der Bibliothek aus.","그 책은 도서관에서 빌릴게요."],
 ["verleihen","비분리","gone","빌려주는 쪽만 뜻합니다. ‘상을 주다’라는 뜻도 있습니다.","Ich verleihe mein Auto nicht gern.","저는 제 차를 빌려주는 것을 좋아하지 않아요."],
 ["mieten","","take","돈을 내고 빌립니다. 집, 차에 씁니다.","Wir mieten ein Auto.","우리는 차를 빌려요."],
 ["vermieten","비분리","gone","돈을 받고 빌려줍니다.","Sie vermietet ein Zimmer an Studierende.","그녀는 대학생에게 방을 세놓아요."]
]},
{cat:"주고받기",t:"보내다",it:[
 ["schicken","","give","보냅니다. 가장 넓은 말입니다.","Ich schicke dir ein Foto.","사진을 보내 줄게요."],
 ["abschicken","분리","away","내 손에서 떠나보내는 순간입니다.","Hast du die Bewerbung schon abgeschickt?","지원서를 벌써 보냈어요?"],
 ["zuschicken","분리","give","받는 사람 쪽으로 보내 줍니다.","Wir schicken Ihnen den Vertrag zu.","계약서를 보내 드리겠습니다."],
 ["verschicken","비분리","link","여러 곳으로 발송합니다.","Die Einladungen wurden gestern verschickt.","초대장은 어제 발송되었습니다."],
 ["zurückschicken","분리","giveback","도로 보냅니다.","Sie können die Ware kostenlos zurückschicken.","상품은 무료로 반송할 수 있습니다."],
 ["weiterleiten","분리","give","받은 메일이나 전화를 다음 사람에게 넘깁니다.","Ich leite die E-Mail an meine Kollegin weiter.","그 메일을 제 동료에게 전달할게요."]
]},

/* ───── 바꾸기 · 고치기 ───── */
{cat:"바꾸기 · 고치기",t:"바꾸다",it:[
 ["ändern","","turn","일부를 고쳐 다르게 합니다.","Ich möchte meine Adresse ändern.","주소를 바꾸고 싶어요."],
 ["verändern","비분리","change","모습이나 성질이 눈에 띄게 달라지게 합니다.","Du hast dich gar nicht verändert.","하나도 안 변했네요."],
 ["wechseln","","turn","같은 종류의 다른 것으로 갑니다. 돈, 옷, 직장, 주제에 씁니다.","Ich möchte Geld wechseln.","환전하고 싶어요."],
 ["tauschen","","turn","서로 맞바꿉니다.","Wollen wir die Plätze tauschen?","우리 자리 바꿀까요?"],
 ["umtauschen","분리","turn","산 물건을 가게에서 다른 것으로 바꿉니다.","Kann ich das Hemd umtauschen?","이 셔츠 교환할 수 있어요?"],
 ["auswechseln","분리","out","낡은 부품이나 선수를 빼고 새것을 넣습니다.","Die Batterie muss ausgewechselt werden.","배터리를 갈아야 해요."],
 ["verwechseln","비분리","wrong","둘을 서로 헷갈립니다.","Ich verwechsle die Zwillinge immer.","저는 그 쌍둥이를 늘 헷갈려요."]
]},
{cat:"바꾸기 · 고치기",t:"고치다",it:[
 ["verbessern","비분리","change","더 낫게 합니다. 틀린 말을 고쳐 준다는 뜻으로도 씁니다.","Bitte verbessern Sie mich, wenn ich Fehler mache.","제가 틀리면 고쳐 주세요."],
 ["korrigieren","","check","시험지나 글의 틀린 곳을 바로잡습니다.","Die Lehrerin korrigiert die Tests.","선생님이 시험지를 채점합니다."],
 ["reparieren","","back","고장 난 것을 고칩니다.","Können Sie mein Fahrrad reparieren?","제 자전거를 고쳐 주실 수 있어요?"],
 ["überarbeiten","비분리","check","글이나 계획을 다시 손봐 다듬습니다.","Ich überarbeite meinen Lebenslauf.","이력서를 손보고 있어요."],
 ["berichtigen","비분리","change","틀린 정보를 바로잡는다는 격식 있는 말입니다.","Die Zeitung hat den Fehler berichtigt.","신문이 그 오류를 바로잡았습니다."]
]},
{cat:"바꾸기 · 고치기",t:"늘다 · 줄다",th:["늘어남","줄어듦","뜻"],tab:[
 ["zunehmen","abnehmen","수·양·몸무게가 늘다 ↔ 줄다"],
 ["ansteigen","zurückgehen","수치가 오르다 ↔ 내리다"],
 ["erhöhen","senken","(값·수치를) 올리다 ↔ 내리다"],
 ["verlängern","verkürzen","길이·기간을 늘이다 ↔ 줄이다"],
 ["vergrößern","verkleinern","크게 하다 ↔ 작게 하다"],
 ["verstärken","abschwächen","세게 하다 ↔ 약하게 하다"],
 ["aufbauen","abbauen","쌓아 올리다 ↔ 헐다, 줄이다"]
]},

/* ───── 시작 · 끝 · 다시 ───── */
{cat:"시작 · 끝 · 다시",t:"시작하다",it:[
 ["anfangen","분리","on","가장 흔한 일상어입니다.","Wann fängt der Film an?","영화는 언제 시작해요?"],
 ["beginnen","비분리","start","같은 뜻의 조금 더 격식 있는 말입니다.","Der Unterricht beginnt um neun Uhr.","수업은 아홉 시에 시작합니다."],
 ["losgehen","분리","start","일상어로 ‘시작되다’입니다. 사람이 아니라 일이 주어입니다.","Gleich geht’s los!","곧 시작해요!"],
 ["starten","","start","출발하거나 가동합니다. 경기, 비행기, 프로그램에 씁니다.","Das Flugzeug startet um 10 Uhr.","비행기는 10시에 이륙합니다."]
]},
{cat:"시작 · 끝 · 다시",t:"끝내다 · 그만두다",it:[
 ["aufhören","분리","empty","하던 것을 그만합니다. mit + 3격 또는 zu 부정사와 씁니다.","Hör bitte damit auf.","그만 좀 하세요."],
 ["beenden","비분리","change","끝을 맺습니다. 4격 목적어를 씁니다.","Wir beenden die Sitzung für heute.","오늘 회의는 여기서 마치겠습니다."],
 ["abschließen","분리","end","매듭지어 마칩니다. 학업, 계약에 씁니다.","Sie hat ihr Studium abgeschlossen.","그녀는 대학을 마쳤습니다."],
 ["abbrechen","분리","off","도중에 아주 끝냅니다.","Wir mussten die Wanderung abbrechen.","우리는 산행을 도중에 그만둬야 했어요."],
 ["unterbrechen","비분리","block","잠깐 끊었다가 나중에 이어 갑니다.","Wir unterbrechen die Sitzung für zehn Minuten.","회의를 10분 동안 쉬겠습니다."],
 ["enden","","end","저절로 끝납니다. 목적어가 없습니다.","Der Kurs endet im Juli.","이 과정은 7월에 끝납니다."]
]},
{cat:"시작 · 끝 · 다시",t:"다시 하다 · 따라 하다",it:[
 ["wiederholen","비분리","repeat","같은 것을 한 번 더 합니다.","Wiederholen Sie bitte den letzten Satz.","마지막 문장을 다시 말씀해 주세요."],
 ["nachholen","분리","add","못 한 것을 나중에 합니다.","Ich hole den Kurs im nächsten Semester nach.","그 과정은 다음 학기에 따로 들을게요."],
 ["aufholen","분리","again","뒤처진 만큼을 따라잡습니다.","Sie hat den Rückstand schnell aufgeholt.","그녀는 뒤처진 것을 금세 따라잡았어요."],
 ["nachmachen","분리","copy","남이 한 것을 보고 따라 합니다.","Mach mir bitte alles nach.","제가 하는 대로 따라 해 보세요."]
]},

/* ───── 알기 · 생각하기 ───── */
{cat:"알기 · 생각하기",t:"알다 · 알게 되다",it:[
 ["kennen","","know","겪어서 압니다. 사람, 장소, 작품에 씁니다.","Ich kenne Berlin gut.","저는 베를린을 잘 알아요."],
 ["wissen","","know","사실을 압니다. 뒤에 문장이 옵니다.","Ich weiß nicht, wo er wohnt.","그가 어디 사는지 몰라요."],
 ["kennenlernen","분리","know","처음으로 알게 됩니다.","Ich möchte deine Familie kennenlernen.","당신 가족을 만나 보고 싶어요."],
 ["erkennen","비분리","know","보거나 듣고 누구인지, 무엇인지 알아봅니다.","Ich habe dich an der Stimme erkannt.","목소리로 당신인 줄 알았어요."],
 ["erfahren","비분리","know","소식을 듣거나 읽어서 알게 됩니다.","Ich habe es von Anna erfahren.","그건 아나한테서 들었어요."],
 ["anerkennen","분리","ok","가치나 자격을 인정합니다.","Mein Abschluss wird in Deutschland anerkannt.","제 학위는 독일에서 인정됩니다."]
]},
{cat:"알기 · 생각하기",t:"찾아내다",it:[
 ["finden","","result","찾던 것을 찾습니다.","Ich finde meine Brille nicht.","안경을 못 찾겠어요."],
 ["herausfinden","분리","out","모르던 사실을 알아냅니다.","Ich habe herausgefunden, wie es funktioniert.","어떻게 작동하는지 알아냈어요."],
 ["entdecken","비분리","reveal","원래 있었지만 몰랐던 것을 처음 찾아냅니다.","Wir haben einen schönen Strand entdeckt.","우리는 예쁜 해변을 발견했어요."],
 ["erfinden","비분리","result","없던 것을 만들어 냅니다.","Das hast du doch erfunden!","그건 지어낸 얘기잖아요!"],
 ["feststellen","분리","fix","살펴보고 사실을 확인합니다.","Der Arzt hat nichts Ernstes festgestellt.","의사는 심각한 것은 없다고 확인했어요."]
]},
{cat:"알기 · 생각하기",t:"이해하다",it:[
 ["verstehen","비분리","know","가장 넓은 ‘이해하다’입니다. 말뜻과 이유에 모두 씁니다.","Verstehen Sie mich?","제 말 알아들으시겠어요?"],
 ["begreifen","비분리","target","머리로 완전히 붙잡습니다. verstehen보다 깊습니다.","Ich begreife nicht, warum er das getan hat.","그가 왜 그랬는지 도무지 모르겠어요."],
 ["nachvollziehen","분리","after","남의 생각과 느낌을 따라가서 이해합니다.","Das kann ich gut nachvollziehen.","그건 충분히 이해가 돼요."],
 ["einsehen","분리","know","납득합니다. 자기 잘못을 깨닫는다는 뜻으로 많이 씁니다.","Er sieht seinen Fehler nicht ein.","그는 자기 잘못을 인정하지 않아요."],
 ["missverstehen","비분리","miss","뜻을 잘못 받아들입니다.","Du hast mich missverstanden.","제 말을 오해했어요."]
]},
{cat:"알기 · 생각하기",t:"기억하다 · 알아채다",it:[
 ["sich erinnern","비분리","know","an + 4격을 기억합니다.","Erinnerst du dich an unseren ersten Tag?","우리 첫날 기억나요?"],
 ["sich merken","","fix","잊지 않게 외워 둡니다. sich는 3격입니다.","Ich kann mir Namen schlecht merken.","저는 이름을 잘 못 외워요."],
 ["behalten","비분리","fix","기억 속에 간직합니다.","Zahlen kann ich gut behalten.","숫자는 잘 기억해요."],
 ["merken","","know","느낌으로 알아챕니다.","Ich habe nichts gemerkt.","아무것도 눈치채지 못했어요."],
 ["bemerken","비분리","target","눈이나 귀로 알아챕니다. merken보다 조금 격식 있습니다.","Hast du den Unterschied bemerkt?","차이를 알아챘어요?"],
 ["anmerken","분리","attach","티가 납니다(jemandem etwas anmerken). ‘덧붙여 말하다’라는 뜻도 있습니다.","Man merkt dir die Müdigkeit an.","피곤한 티가 나요."]
]},

/* ───── 쓰기 · 잃기 · 치우기 ───── */
{cat:"쓰기 · 잃기 · 치우기",t:"쓰다 · 필요하다",it:[
 ["brauchen","","take","필요합니다.","Ich brauche einen Stift.","펜이 필요해요."],
 ["benutzen","비분리","target","도구나 시설을 씁니다. 가장 흔한 ‘사용하다’입니다.","Darf ich Ihr Telefon benutzen?","전화를 좀 써도 될까요?"],
 ["verwenden","비분리","target","어떤 목적에 맞게 씁니다. 조금 격식 있습니다.","Verwenden Sie bitte nur blaue Tinte.","파란 잉크만 사용하십시오."],
 ["gebrauchen","비분리","idea","쓴다는 뜻이지만 주로 gut gebrauchen können(요긴하게 쓰다) 꼴로 씁니다.","Einen Kaffee könnte ich jetzt gut gebrauchen.","지금 커피 한 잔이 딱 필요하네요."],
 ["anwenden","분리","attach","규칙, 방법, 아는 것을 실제에 대어 씁니다.","Wenden Sie die Regel auf diesen Satz an.","이 문장에 그 규칙을 적용해 보세요."],
 ["verbrauchen","비분리","gone","써서 없앱니다. 전기, 물, 기름에 씁니다.","Die Klimaanlage verbraucht viel Strom.","에어컨은 전기를 많이 써요."],
 ["aufbrauchen","분리","empty","남김없이 다 써 버립니다.","Wir haben das ganze Mehl aufgebraucht.","밀가루를 다 써 버렸어요."]
]},
{cat:"쓰기 · 잃기 · 치우기",t:"망가지다 · 부서지다",it:[
 ["kaputtgehen","분리","apart","못 쓰게 됩니다. 일상어이고 조각나지 않아도 됩니다.","Mein Laptop ist kaputtgegangen.","제 노트북이 고장 났어요."],
 ["abbrechen","분리","detach","끝이 부러져 떨어집니다.","Der Griff ist abgebrochen.","손잡이가 부러져 떨어졌어요."],
 ["durchbrechen","분리","cut","두 동강이 납니다.","Der Ast ist durchgebrochen.","나뭇가지가 두 동강 났어요."],
 ["zerbrechen","비분리","apart","여러 조각으로 깨집니다.","Der Teller ist zerbrochen.","접시가 깨졌어요."],
 ["beschädigen","비분리","change","일부가 상하게 합니다. 격식 있는 말입니다.","Beim Transport wurde der Schrank beschädigt.","운반하다가 장롱이 손상되었습니다."],
 ["zerstören","비분리","apart","완전히 부수어 없앱니다.","Das Feuer hat das Haus zerstört.","불이 그 집을 다 태워 버렸습니다."]
]},
{cat:"쓰기 · 잃기 · 치우기",t:"잃다 · 두고 오다 · 놓치다",it:[
 ["verlieren","비분리","gone","잃어버립니다. 어디서인지 모릅니다.","Ich habe mein Handy verloren.","휴대폰을 잃어버렸어요."],
 ["verlegen","비분리","wrong","어디 뒀는지 모르게 둡니다. 집 안 어딘가에 있습니다.","Ich habe meinen Schlüssel verlegt.","열쇠를 어디 뒀는지 모르겠어요."],
 ["vergessen","비분리","gone","잊습니다. 깜빡하고 안 가져온 것도 vergessen입니다.","Ich habe meinen Ausweis vergessen.","신분증을 깜빡했어요."],
 ["liegen lassen","","behind","어디에 두고 왔는지를 말할 때 씁니다.","Ich habe meine Jacke im Café liegen lassen.","겉옷을 카페에 두고 왔어요."],
 ["verpassen","비분리","gone","차나 기회를 놓칩니다.","Beeil dich, sonst verpassen wir den Zug.","서둘러요, 안 그러면 기차를 놓쳐요."],
 ["vermissen","비분리","idea","없다는 것을 알고 아쉬워합니다. 사람이면 ‘보고 싶다’입니다.","Ich vermisse meine Familie.","가족이 보고 싶어요."]
]},
{cat:"쓰기 · 잃기 · 치우기",t:"치우다 · 정리하다",it:[
 ["aufräumen","분리","again","어질러진 것을 제자리에 놓아 정돈합니다.","Räum bitte dein Zimmer auf.","방 좀 정리하세요."],
 ["wegräumen","분리","gone","눈앞에서 치웁니다.","Räum bitte deine Spielsachen weg.","장난감을 치워 주세요."],
 ["abräumen","분리","detach","식탁 위의 것을 치웁니다.","Kannst du bitte den Tisch abräumen?","식탁 좀 치워 줄래요?"],
 ["einräumen","분리","in","제자리 안에 넣습니다.","Ich räume die Bücher ins Regal ein.","책을 책장에 꽂을게요."],
 ["ausräumen","분리","out","안에 든 것을 다 꺼냅니다.","Wer räumt die Spülmaschine aus?","식기세척기는 누가 비울래요?"],
 ["wegwerfen","분리","gone","버립니다.","Das kannst du wegwerfen.","그건 버려도 돼요."],
 ["entsorgen","비분리","remove","규정에 맞게 처리해 버립니다.","Alte Batterien muss man richtig entsorgen.","다 쓴 건전지는 제대로 버려야 해요."]
]},

/* ───── 먹고 자고 입기 ───── */
{cat:"먹고 자고 입기",t:"일어나다 · 깨다",it:[
 ["aufwachen","분리","start","잠이 깹니다. 저절로 깨는 것입니다.","Ich wache jeden Tag um sechs auf.","저는 매일 여섯 시에 잠이 깨요."],
 ["aufwecken","분리","start","남을 깨웁니다. wecken과 같습니다.","Sei leise, sonst weckst du das Baby auf.","조용히 하세요, 아기가 깨요."],
 ["aufstehen","분리","up","자리에서 일어납니다. 잠이 깬 다음의 동작입니다.","Am Sonntag stehe ich spät auf.","일요일에는 늦게 일어나요."],
 ["erwachen","비분리","become","aufwachen의 글말입니다.","Die Stadt erwacht langsam.","도시가 천천히 깨어납니다."],
 ["verschlafen","비분리","wrong","늦잠을 잡니다.","Ich habe heute verschlafen.","오늘 늦잠을 잤어요."]
]},
{cat:"먹고 자고 입기",t:"입다 · 쓰다 · 벗다",it:[
 ["anziehen","분리","attach","옷, 신발, 장갑을 몸에 댑니다.","Zieh die Schuhe an, wir gehen.","신발 신으세요, 나가요."],
 ["aufsetzen","분리","ontop","모자, 안경, 마스크, 헬멧을 머리 위에 얹습니다.","Setz die Brille auf.","안경을 쓰세요."],
 ["umbinden","분리","wear","목도리, 넥타이, 앞치마를 둘러 맵니다.","Bind dir einen Schal um.","목도리를 두르세요."],
 ["anhaben","분리","attach","입고 있다는 상태를 말하는 구어입니다.","Was hast du denn heute an?","오늘은 뭘 입었어요?"],
 ["ausziehen","분리","out","옷과 신발을 벗습니다.","Zieh die nasse Jacke aus.","젖은 겉옷을 벗으세요."],
 ["absetzen","분리","down","모자, 안경, 마스크를 벗습니다. abnehmen도 씁니다.","Setz bitte die Mütze ab.","모자를 벗어 주세요."]
]},
{cat:"먹고 자고 입기",t:"먹다 · 마시다",it:[
 ["aufessen","분리","empty","남김없이 먹습니다.","Du musst nicht alles aufessen.","다 먹지 않아도 돼요."],
 ["austrinken","분리","empty","남김없이 마십니다.","Trink in Ruhe aus.","천천히 다 마시세요."],
 ["probieren","","little","맛을 봅니다. 격식 있는 말은 kosten입니다.","Möchtest du mal probieren?","한번 맛볼래요?"],
 ["sich überessen","비분리","toomuch","지나치게 많이 먹습니다.","An Weihnachten überesse ich mich immer.","크리스마스에는 늘 과식해요."],
 ["sich verschlucken","비분리","wrong","삼키다가 사레가 들립니다.","Ich habe mich verschluckt.","사레들렸어요."]
]},

/* ───── 일상어와 격식 ───── */
{cat:"일상어와 격식",t:"같은 뜻, 다른 말맛",th:["일상의 말","글이나 격식 있는 자리의 말","뜻"],tab:[
 ["aufmachen","öffnen","열다"],
 ["zumachen","schließen","닫다"],
 ["anmachen","einschalten","켜다"],
 ["anfangen","beginnen","시작하다"],
 ["aufhören","enden","끝나다"],
 ["weitermachen","fortsetzen","계속하다"],
 ["mitmachen","teilnehmen","참여하다"],
 ["bekommen · kriegen","erhalten","받다"],
 ["wegmachen","entfernen","없애다"],
 ["rausnehmen","entnehmen","꺼내다"],
 ["kaputtmachen","beschädigen · zerstören","망가뜨리다"],
 ["nachsehen","überprüfen","확인하다"],
 ["aufwachen","erwachen","잠이 깨다"],
 ["zurückkommen","zurückkehren","돌아오다"],
 ["reingehen","eintreten · betreten","들어가다"],
 ["Bescheid sagen","mitteilen · informieren","알리다"],
 ["hinkriegen","zustande bringen","해내다"],
 ["klarkommen","zurechtkommen","잘 해 나가다"],
 ["rausfinden","herausfinden · ermitteln","알아내다"]
]},

/* ───── 반대 짝 ───── */
{cat:"반대 짝",t:"전철만 바꾸면 반대말",th:["이쪽","저쪽","뜻"],tab:[
 ["aufmachen","zumachen","열다 ↔ 닫다"],
 ["anmachen","ausmachen","켜다 ↔ 끄다"],
 ["einschalten","ausschalten","켜다 ↔ 끄다"],
 ["einsteigen","aussteigen","타다 ↔ 내리다"],
 ["einpacken","auspacken","싸다 ↔ 풀다"],
 ["einziehen","ausziehen","이사 들어가다 ↔ 나가다"],
 ["anziehen","ausziehen","입다 ↔ 벗다"],
 ["aufsetzen","absetzen","쓰다 ↔ 벗다"],
 ["anmelden","abmelden","등록하다 ↔ 탈퇴·말소하다"],
 ["ankommen","abfahren","도착하다 ↔ 출발하다"],
 ["zunehmen","abnehmen","늘다 ↔ 줄다"],
 ["zusagen","absagen","승낙하다 ↔ 취소하다"],
 ["aufbauen","abbauen","세우다 ↔ 헐다"],
 ["aufsteigen","absteigen","오르다 ↔ 내리다"],
 ["aufgehen","untergehen","(해가) 뜨다 ↔ 지다"],
 ["vormachen","nachmachen","시범을 보이다 ↔ 따라 하다"],
 ["hingehen","zurückgehen","가다 ↔ 돌아가다"],
 ["überschätzen","unterschätzen","과대평가하다 ↔ 과소평가하다"],
 ["belasten","entlasten","짐을 지우다 ↔ 덜어 주다"],
 ["verschlüsseln","entschlüsseln","암호로 바꾸다 ↔ 암호를 풀다"],
 ["erblühen","verblühen","피어나다 ↔ 시들다"],
 ["kaufen","verkaufen","사다 ↔ 팔다"],
 ["mieten","vermieten","세 들다 ↔ 세놓다"]
]}
);
