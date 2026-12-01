/* SODA SPRECHTRAINING · B2 대화문 */
window.DIALOG_DATA = window.DIALOG_DATA || {};
window.DIALOG_DATA.B2 = [
  {
    no: 1, lv: "B2",
    title: "Das Bewerbungsgespräch", titleKo: "면접", type: "Beruf", typeKo: "직장",
    intro: "지원자가 자신의 경험을 설명하고 회사에 궁금한 점을 묻는 면접 대화예요.",
    focus: ["면접", "경험 설명", "Passiversatz: ließen sich"],
    roles: { A: "Personalleiterin", B: "Bewerber" },
    turns: [
      { r: "A", de: "Herr Choi, in Ihrem Lebenslauf steht, dass Sie ein Projekt geleitet haben. Könnten Sie das genauer erläutern?", ko: "최 씨, 이력서를 보니 프로젝트를 이끈 경험이 있으시네요. 조금 더 자세히 설명해 주실 수 있을까요?" },
      { r: "B", de: "Gern. Vor zwei Jahren habe ich ein Team von fünf Personen geleitet, das ein neues Lagerverwaltungssystem einführen sollte. Dabei zeigte sich, dass die Kommunikation zwischen den Abteilungen das größte Hindernis war.", ko: "네, 말씀드리겠습니다. 2년 전에 새 재고 관리 시스템 도입을 맡은 5명 규모의 팀을 이끌었습니다. 그 과정에서 부서 간 소통이 가장 큰 걸림돌이라는 점이 드러났습니다." },
      { r: "A", de: "Wie sind Sie mit diesem Problem umgegangen?", ko: "그 문제는 어떻게 해결하셨어요?" },
      { r: "B", de: "Ich habe wöchentliche Besprechungen eingeführt, in denen jede Abteilung kurz über den aktuellen Stand berichtete. Dadurch ließen sich Missverständnisse früh klären.", ko: "매주 회의를 열어 각 부서가 진행 상황을 짧게 보고하도록 했습니다. 그 덕분에 오해를 일찍 풀 수 있었습니다." },
      { r: "A", de: "Das klingt sinnvoll. Wie reagieren Sie, wenn Ihre Vorschläge abgelehnt werden?", ko: "합리적인 방법이네요. 제안이 받아들여지지 않으면 어떻게 대응하세요?" },
      { r: "B", de: "Ich nehme Kritik ernst und versuche zunächst, die Gründe zu verstehen. Wenn ich überzeugt bin, dass meine Idee besser ist, argumentiere ich sachlich – zugleich bin ich aber bereit, Kompromisse einzugehen.", ko: "비판은 진지하게 받아들이고, 먼저 그 이유를 이해하려고 합니다. 제 아이디어가 더 낫다고 확신하면 근거를 들어 차분하게 설명합니다. 그러면서도 타협할 자세는 갖추고 있습니다." },
      { r: "A", de: "Und was erwarten Sie von dieser Stelle?", ko: "그럼 이 자리에 어떤 기대를 갖고 계세요?" },
      { r: "B", de: "Ich wünsche mir eine Aufgabe, bei der ich Verantwortung übernehmen kann. Außerdem möchte ich mich im Unternehmen langfristig weiterentwickeln.", ko: "책임을 맡을 수 있는 업무를 바랍니다. 또 이 회사에서 오래 일하며 성장하고 싶습니다." },
      { r: "A", de: "Haben Sie noch Fragen an uns?", ko: "저희에게 궁금한 점이 더 있으세요?" },
      { r: "B", de: "Ja, mich würde interessieren, wie die Zusammenarbeit zwischen den Standorten organisiert ist.", ko: "네, 지점 간 협업이 어떤 방식으로 이루어지는지 궁금합니다." },
      { r: "A", de: "Gute Frage. Wir koordinieren das über eine wöchentliche Videokonferenz und gemeinsame Projektteams.", ko: "좋은 질문이에요. 매주 하는 화상 회의와 공동 프로젝트팀을 통해 조율하고 있어요." },
      { r: "B", de: "Das klingt gut. Ich freue mich auf Ihre Rückmeldung.", ko: "좋습니다. 연락 기다리겠습니다." },
      { r: "A", de: "Vielen Dank, Herr Choi. Wir melden uns innerhalb von zwei Wochen bei Ihnen.", ko: "감사합니다, 최 씨. 2주 안에 연락드릴게요." }
    ],
    redemittel: [
      { group: "설명 요청", items: [
        { de: "Könnten Sie das genauer erläutern?", ko: "조금 더 자세히 설명해 주실 수 있을까요?" }
      ] },
      { group: "경험 설명", items: [
        { de: "Dabei zeigte sich, dass …", ko: "그 과정에서 …라는 점이 드러났습니다." },
        { de: "Dadurch ließen sich … klären.", ko: "그 덕분에 …을 풀 수 있었습니다." }
      ] },
      { group: "비판에 대한 태도", items: [
        { de: "Ich nehme Kritik ernst und versuche, die Gründe zu verstehen.", ko: "비판은 진지하게 받아들이고 그 이유를 이해하려고 합니다." },
        { de: "Wenn …, argumentiere ich sachlich.", ko: "…하면 근거를 들어 차분하게 설명합니다." }
      ] },
      { group: "기대와 포부", items: [
        { de: "Ich wünsche mir …", ko: "…을 바랍니다." },
        { de: "Ich möchte mich langfristig weiterentwickeln.", ko: "오래 일하며 성장하고 싶습니다." }
      ] },
      { group: "질문하기", items: [
        { de: "Mich würde interessieren, wie …", ko: "…이 어떻게 이루어지는지 궁금합니다." }
      ] },
      { group: "마무리", items: [
        { de: "Wir melden uns innerhalb von … bei Ihnen.", ko: "… 안에 연락드릴게요." },
        { de: "Ich freue mich auf Ihre Rückmeldung.", ko: "연락 기다리겠습니다." }
      ] }
    ]
  },

  {
    no: 2, lv: "B2",
    title: "Die Gehaltsverhandlung", titleKo: "연봉 협상", type: "Beruf", typeKo: "직장",
    intro: "성과를 근거로 급여 인상을 요구하고 절충안을 찾는 대화예요.",
    focus: ["협상", "조건문: wenn · sofern", "논거 제시"],
    roles: { A: "Mitarbeiterin", B: "Vorgesetzter" },
    turns: [
      { r: "A", de: "Danke, dass Sie sich Zeit für das Gespräch nehmen. Ich würde gern über meine Gehaltsentwicklung sprechen.", ko: "면담 시간을 내 주셔서 감사합니다. 제 급여 조정에 대해 말씀드리고 싶습니다." },
      { r: "B", de: "Natürlich, Frau Berger. Was haben Sie sich vorgestellt?", ko: "물론이죠, 베르거 씨. 어떻게 생각하고 계세요?" },
      { r: "A", de: "Seit meinem Eintritt vor drei Jahren habe ich mein Aufgabengebiet deutlich erweitert. Ich leite mittlerweile das Kundenprojekt und betreue zwei Praktikanten. Mein Gehalt ist dabei aber gleich geblieben.", ko: "3년 전 입사한 뒤로 업무 범위를 크게 넓혀 왔습니다. 지금은 고객 프로젝트를 이끌고 인턴 두 명도 지도하고 있습니다. 그런데 급여는 그대로입니다." },
      { r: "B", de: "Ihre Arbeit wird sehr geschätzt, das möchte ich vorweg sagen. Allerdings ist das Budget in diesem Jahr knapp. Woran haben Sie denn konkret gedacht?", ko: "먼저 말씀드리자면 베르거 씨의 업무는 높이 평가받고 있어요. 다만 올해는 예산이 빠듯해요. 구체적으로 어느 정도를 생각하셨어요?" },
      { r: "A", de: "Auf Basis von Gehaltsvergleichen in unserer Branche halte ich eine Erhöhung von zehn Prozent für angemessen.", ko: "업계 급여 수준을 비교해 보면 10퍼센트 인상이 적절하다고 생각합니다." },
      { r: "B", de: "Zehn Prozent sind für uns derzeit schwer zu stemmen. Wir könnten uns eher auf fünf Prozent einigen.", ko: "10퍼센트는 지금 저희로서는 감당하기 어려워요. 5퍼센트라면 합의할 수 있을 것 같아요." },
      { r: "A", de: "Fünf Prozent liegen unter dem, was ich für gerechtfertigt halte. Ich wäre aber bereit, mich auf sieben Prozent zu einigen, wenn wir zusätzlich über Weiterbildungsmöglichkeiten sprechen könnten.", ko: "5퍼센트는 제가 타당하다고 보는 수준보다 낮습니다. 다만 교육 기회에 대해서도 함께 이야기할 수 있다면 7퍼센트로 합의할 용의가 있습니다." },
      { r: "B", de: "Das ist ein interessanter Gedanke. Eine Weiterbildung zu finanzieren wäre für uns leichter als eine dauerhafte Gehaltserhöhung. Welche Weiterbildung schwebt Ihnen vor?", ko: "흥미로운 생각이네요. 저희로서는 급여를 계속 올려 드리는 것보다 교육비를 지원하는 편이 부담이 덜해요. 어떤 교육을 생각하고 계세요?" },
      { r: "A", de: "Ein Zertifikatskurs im Projektmanagement. Er würde mich dafür qualifizieren, noch größere Projekte zu verantworten, wovon auch das Unternehmen profitieren würde.", ko: "프로젝트 관리 자격 과정입니다. 이 과정을 마치면 더 큰 프로젝트도 책임질 수 있게 되고, 회사에도 도움이 될 겁니다." },
      { r: "B", de: "Dafür bin ich grundsätzlich offen. Ich schlage vor: Wir vereinbaren sechs Prozent ab Januar, und das Unternehmen übernimmt die Kosten für den Kurs – sofern Sie sich verpflichten, mindestens zwei Jahre bei uns zu bleiben.", ko: "그 부분은 기본적으로 긍정적으로 생각해요. 이렇게 제안할게요. 1월부터 6퍼센트를 인상하고, 과정 비용은 회사가 부담하는 거예요. 단, 최소 2년은 회사에 남겠다고 약속해 주셔야 해요." },
      { r: "A", de: "Das klingt nach einer fairen Lösung. Darf ich bis morgen darüber nachdenken?", ko: "공정한 방안인 것 같습니다. 내일까지 생각해 봐도 될까요?" },
      { r: "B", de: "Selbstverständlich. Geben Sie mir bitte bis morgen Bescheid, dann bereite ich die Zusatzvereinbarung vor.", ko: "물론이죠. 내일까지 알려 주시면 추가 약정서를 준비할게요." }
    ],
    redemittel: [
      { group: "대화 시작", items: [
        { de: "Ich würde gern über meine Gehaltsentwicklung sprechen.", ko: "제 급여 조정에 대해 말씀드리고 싶습니다." }
      ] },
      { group: "성과 제시", items: [
        { de: "Seit meinem Eintritt habe ich mein Aufgabengebiet deutlich erweitert.", ko: "입사한 뒤로 업무 범위를 크게 넓혀 왔습니다." }
      ] },
      { group: "요구 근거", items: [
        { de: "Auf Basis von … halte ich … für angemessen.", ko: "…을 근거로 보면 …이 적절하다고 생각합니다." }
      ] },
      { group: "상대 제안", items: [
        { de: "Wir könnten uns eher auf … einigen.", ko: "…라면 합의할 수 있을 것 같아요." },
        { de: "Das ist für uns derzeit schwer zu stemmen.", ko: "지금 저희로서는 감당하기 어려워요." }
      ] },
      { group: "절충", items: [
        { de: "Ich wäre bereit, mich auf … zu einigen, wenn …", ko: "…한다면 …로 합의할 용의가 있습니다." },
        { de: "…, sofern Sie sich verpflichten, …", ko: "단, …하겠다고 약속해 주셔야 해요." }
      ] },
      { group: "결정 유보", items: [
        { de: "Darf ich bis morgen darüber nachdenken?", ko: "내일까지 생각해 봐도 될까요?" }
      ] }
    ]
  },

  {
    no: 3, lv: "B2",
    title: "Konflikt im Team", titleKo: "팀 내 갈등 풀기", type: "Beruf", typeKo: "직장",
    intro: "팀장이 갈등을 겪는 직원의 이야기를 듣고 중재 방법을 정하는 대화예요.",
    focus: ["갈등 다루기", "중재하기", "ohne … zu · damit"],
    roles: { A: "Teamleiterin", B: "Mitarbeiter" },
    turns: [
      { r: "A", de: "Danke, dass Sie gekommen sind, Herr Winter. Mir ist aufgefallen, dass die Stimmung im Team in den letzten Wochen angespannt ist. Können Sie mir schildern, wie Sie die Situation erleben?", ko: "와 주셔서 고마워요, 빈터 씨. 최근 몇 주 동안 팀 분위기가 긴장돼 있다는 게 눈에 띄었어요. 빈터 씨는 지금 상황을 어떻게 느끼고 계신지 말씀해 주시겠어요?" },
      { r: "B", de: "Ehrlich gesagt fühle ich mich übergangen. Frau Roth hat bei der letzten Präsentation meine Analyse verwendet, ohne mich zu erwähnen. Das hat mich sehr geärgert.", ko: "솔직히 무시당한 기분이에요. 로트 씨가 지난 발표에서 제 분석을 쓰면서 제 이름은 언급하지 않았거든요. 그 일로 정말 화가 났어요." },
      { r: "A", de: "Verstehe. Haben Sie schon mit Frau Roth darüber gesprochen?", ko: "그렇군요. 로트 씨와 그 이야기를 해 보셨어요?" },
      { r: "B", de: "Nein, bisher nicht. Ich wollte keinen Streit anfangen, aber inzwischen kann ich mich kaum noch konzentrieren, wenn sie im Raum ist.", ko: "아니요, 아직이요. 괜히 다툼을 만들고 싶지 않았어요. 그런데 이제는 그분이 같은 공간에 있으면 집중이 거의 안 돼요." },
      { r: "A", de: "Ich verstehe, dass Sie das belastet. Ich möchte aber auch ihre Sicht hören, bevor wir Schlüsse ziehen. Es könnte auch ein Missverständnis sein.", ko: "그 일로 마음이 무거우신 건 이해해요. 하지만 결론을 내리기 전에 로트 씨의 입장도 들어 보고 싶어요. 오해일 수도 있으니까요." },
      { r: "B", de: "Möglich. Aber wie kann ein Missverständnis dazu führen, dass jemand die Arbeit anderer als seine eigene ausgibt?", ko: "그럴 수도 있죠. 하지만 오해가 있었다고 해서 어떻게 남의 작업을 자기 것처럼 내놓게 되죠?" },
      { r: "A", de: "Ich unterstelle niemandem etwas, dazu weiß ich zu wenig. Mein Vorschlag: Wir führen zu dritt ein Gespräch, in dem jeder in Ruhe seine Sicht darlegt. Ich moderiere, damit es sachlich bleibt.", ko: "저는 누구에게 잘못이 있다고 단정하지 않아요. 그러기엔 제가 아는 게 너무 적어요. 제 제안은 이래요. 셋이 함께 이야기하는 자리를 만들어 각자 차분하게 자기 입장을 설명하는 거예요. 감정적으로 흐르지 않도록 진행은 제가 맡을게요." },
      { r: "B", de: "Das würde ich mir wünschen. Wichtig wäre mir, dass es nicht wie eine Beschuldigung wirkt.", ko: "그렇게 해 주시면 좋겠어요. 다만 누군가를 탓하는 자리처럼 보이지 않았으면 해요. 그게 저한테는 중요해요." },
      { r: "A", de: "Das verspreche ich Ihnen. Wir legen Regeln für das Gespräch fest: ausreden lassen, Ich-Botschaften verwenden und keine alten Vorwürfe aufwärmen.", ko: "약속드릴게요. 대화 규칙도 정해 두겠어요. 상대가 말을 끝까지 하게 두기, 나 전달법으로 말하기, 지난 일을 다시 꺼내 탓하지 않기예요." },
      { r: "B", de: "Einverstanden. Und was passiert, wenn wir uns nicht einigen können?", ko: "좋아요. 그런데 합의가 안 되면 어떻게 되나요?" },
      { r: "A", de: "Dann überlegen wir gemeinsam, wie die Zusammenarbeit künftig klarer geregelt werden kann, zum Beispiel durch festgelegte Zuständigkeiten und Quellenangaben in Präsentationen.", ko: "그때는 앞으로 협업 방식을 어떻게 더 분명하게 정할지 함께 고민해요. 예를 들면 담당 업무를 확실히 나누고 발표 자료에 출처를 밝히는 식으로요." },
      { r: "B", de: "Das klingt vernünftig. Ich bin bereit, es zu versuchen.", ko: "합리적인 방법이네요. 한번 해 볼게요." },
      { r: "A", de: "Gut. Ich lade Sie und Frau Roth für Donnerstag zu einem Gespräch ein und schicke Ihnen vorher eine kurze Agenda.", ko: "좋아요. 목요일에 로트 씨와 함께 이야기하는 자리를 마련하고, 그 전에 간단한 안건을 보내 드릴게요." }
    ],
    redemittel: [
      { group: "상황 듣기", items: [
        { de: "Können Sie mir schildern, wie Sie die Situation erleben?", ko: "지금 상황을 어떻게 느끼고 계신지 말씀해 주시겠어요?" }
      ] },
      { group: "감정 말하기", items: [
        { de: "Ich fühle mich übergangen.", ko: "무시당한 기분이에요." },
        { de: "Das hat mich sehr geärgert.", ko: "그 일로 정말 화가 났어요." }
      ] },
      { group: "중재", items: [
        { de: "Ich möchte auch ihre Sicht hören, bevor wir Schlüsse ziehen.", ko: "결론을 내리기 전에 그분의 입장도 들어 보고 싶어요." },
        { de: "Ich unterstelle niemandem etwas.", ko: "저는 누구에게 잘못이 있다고 단정하지 않아요." }
      ] },
      { group: "제안 · 규칙", items: [
        { de: "Mein Vorschlag: Wir führen zu dritt ein Gespräch.", ko: "제 제안은 셋이 함께 이야기하는 거예요." },
        { de: "Ich moderiere, damit es sachlich bleibt.", ko: "감정적으로 흐르지 않도록 진행은 제가 맡을게요." }
      ] },
      { group: "조건 · 동의", items: [
        { de: "Wichtig wäre mir, dass …", ko: "저한테는 …이 중요해요." },
        { de: "Ich bin bereit, es zu versuchen.", ko: "한번 해 볼게요." }
      ] }
    ]
  },

  {
    no: 4, lv: "B2",
    title: "Studienberatung", titleKo: "독일 대학원 유학 상담", type: "Beratung", typeKo: "상담",
    intro: "독일 석사 과정의 입학 조건, 비용, 준비 절차를 문의하는 대화예요.",
    focus: ["상담 대화", "Passiv", "간접 의문문"],
    roles: { A: "Studienberaterin", B: "Interessent" },
    turns: [
      { r: "A", de: "Guten Tag, Herr Han. Sie möchten sich über ein Masterstudium in Deutschland informieren?", ko: "안녕하세요, 한 씨. 독일 석사 과정에 대해 알아보고 싶으시다고요?" },
      { r: "B", de: "Ja, genau. Ich habe in Korea meinen Bachelor in Maschinenbau gemacht und würde gern einen Master in Deutschland anschließen. Ich weiß aber nicht, welche Voraussetzungen ich erfüllen muss.", ko: "네, 맞아요. 한국에서 기계공학 학사를 마쳤고, 독일에서 석사를 이어서 하고 싶어요. 그런데 어떤 조건을 갖춰야 하는지 모르겠어요." },
      { r: "A", de: "Zunächst wird Ihr Abschluss auf Gleichwertigkeit geprüft. Das übernimmt in der Regel die Hochschule, an der Sie sich bewerben. Haben Sie Ihre Zeugnisse bereits beglaubigt übersetzen lassen?", ko: "먼저 학위가 독일 학위와 동등한지 심사를 받아요. 보통은 지원하는 대학에서 맡아서 해요. 증명서는 벌써 공증 번역을 받아 두셨어요?" },
      { r: "B", de: "Noch nicht. Muss ich das vor der Bewerbung erledigen?", ko: "아직이요. 지원하기 전에 해 둬야 하나요?" },
      { r: "A", de: "Meistens ja, zumindest bei den Unterlagen, die nicht auf Deutsch oder Englisch sind. Auch Ihre Sprachkenntnisse müssen Sie nachweisen. Für deutschsprachige Studiengänge wird häufig Deutsch auf C1-Niveau verlangt, nachgewiesen zum Beispiel durch den TestDaF oder die DSH.", ko: "대부분 그래요. 적어도 독일어나 영어로 되어 있지 않은 서류는요. 어학 능력도 증명해야 해요. 독일어로 수업하는 과정은 흔히 C1 수준의 독일어를 요구하는데, 예를 들어 TestDaF나 DSH로 증명해요." },
      { r: "B", de: "Gibt es auch englischsprachige Masterstudiengänge? Mein Deutsch ist erst auf B2-Niveau.", ko: "영어로 수업하는 석사 과정도 있나요? 제 독일어는 아직 B2 수준이에요." },
      { r: "A", de: "Ja, davon gibt es inzwischen viele, vor allem in den Ingenieurwissenschaften. Allerdings sollten Sie bedenken, dass Deutschkenntnisse im Alltag und bei der Jobsuche dennoch wichtig bleiben.", ko: "네, 요즘은 특히 공학 분야에 많아요. 다만 일상생활이나 일자리를 구할 때는 그래도 독일어가 중요하다는 점을 생각하셔야 해요." },
      { r: "B", de: "Das leuchtet mir ein. Wie sieht es mit den Kosten aus? Muss ich Studiengebühren zahlen?", ko: "듣고 보니 그러네요. 비용은 어떤가요? 등록금을 내야 하나요?" },
      { r: "A", de: "An den meisten öffentlichen Hochschulen fallen keine Studiengebühren an, nur ein Semesterbeitrag. In einzelnen Bundesländern, etwa in Baden-Württemberg, zahlen Studierende aus Nicht-EU-Ländern allerdings Studiengebühren. Außerdem müssen Sie für das Visum nachweisen, dass Sie Ihren Lebensunterhalt finanzieren können.", ko: "대부분의 공립 대학은 등록금이 없고 학기 분담금만 내요. 다만 바덴뷔르템베르크처럼 일부 주에서는 EU 밖에서 온 학생이 등록금을 내요. 그리고 비자를 받으려면 생활비를 감당할 수 있다는 걸 증명해야 해요." },
      { r: "B", de: "Und darf man neben dem Studium arbeiten?", ko: "그리고 학업과 병행해서 일해도 되나요?" },
      { r: "A", de: "Ja, in begrenztem Umfang. Die genauen Regeln sollten Sie aber vor der Einreise prüfen, zum Beispiel auf der Website der deutschen Botschaft, weil sie sich ändern können.", ko: "네, 정해진 범위 안에서는 돼요. 다만 규정이 바뀔 수 있으니 입국 전에 독일 대사관 홈페이지 등에서 정확한 내용을 확인해 보세요." },
      { r: "B", de: "Verstanden. Welche Schritte würden Sie mir für die nächsten Monate empfehlen?", ko: "알겠어요. 앞으로 몇 달 동안 어떤 순서로 준비하면 좋을까요?" },
      { r: "A", de: "Ich würde zuerst drei bis vier Studiengänge auswählen, dann die Bewerbungsfristen und Voraussetzungen vergleichen und anschließend die Unterlagen vorbereiten. Bei Interesse können wir einen Folgetermin vereinbaren.", ko: "저라면 먼저 과정을 서너 개 고르고, 지원 마감일과 조건을 비교한 다음 서류를 준비하겠어요. 원하시면 다음 상담 날짜도 잡을 수 있어요." },
      { r: "B", de: "Das mache ich. Vielen Dank für die ausführliche Beratung.", ko: "그렇게 할게요. 자세히 상담해 주셔서 감사합니다." }
    ],
    redemittel: [
      { group: "상담 목적", items: [
        { de: "Ich würde gern einen Master anschließen.", ko: "석사를 이어서 하고 싶어요." },
        { de: "Ich weiß nicht, welche Voraussetzungen ich erfüllen muss.", ko: "어떤 조건을 갖춰야 하는지 모르겠어요." }
      ] },
      { group: "질문", items: [
        { de: "Muss ich das vor der Bewerbung erledigen?", ko: "지원하기 전에 해 둬야 하나요?" },
        { de: "Wie sieht es mit den Kosten aus?", ko: "비용은 어떤가요?" },
        { de: "Darf man neben dem Studium arbeiten?", ko: "학업과 병행해서 일해도 되나요?" }
      ] },
      { group: "정보 전달", items: [
        { de: "Zunächst wird … geprüft.", ko: "먼저 …을 심사해요." },
        { de: "Das übernimmt in der Regel …", ko: "보통은 …에서 맡아서 해요." }
      ] },
      { group: "주의", items: [
        { de: "Allerdings sollten Sie bedenken, dass …", ko: "다만 …라는 점을 생각하셔야 해요." }
      ] },
      { group: "이해 · 권고", items: [
        { de: "Das leuchtet mir ein.", ko: "듣고 보니 그러네요." },
        { de: "Ich würde zuerst … auswählen.", ko: "저라면 먼저 …을 고르겠어요." }
      ] }
    ]
  },

  {
    no: 5, lv: "B2",
    title: "Reklamation einer Reise", titleKo: "여행 하자 항의", type: "Beschwerde", typeKo: "항의",
    intro: "예약한 방과 다른 객실을 받은 일을 여행사에 항의하고 보상을 요구하는 대화예요.",
    focus: ["공식적인 항의", "요구 근거 대기", "명사화: Preisminderung · Stellungnahme"],
    roles: { A: "Kundin", B: "Mitarbeiter" },
    turns: [
      { r: "A", de: "Guten Tag, ich rufe wegen meiner Reise nach Mallorca an, von der ich letzte Woche zurückgekehrt bin. Ich möchte eine Reklamation einreichen.", ko: "안녕하세요, 지난주에 다녀온 마요르카 여행 건으로 전화드렸어요. 항의를 접수하고 싶어요." },
      { r: "B", de: "Das tut mir leid. Worum geht es genau?", ko: "불편을 겪으셨다니 죄송합니다. 어떤 일인지 자세히 말씀해 주시겠어요?" },
      { r: "A", de: "Gebucht hatten wir ein Doppelzimmer mit Meerblick. Tatsächlich haben wir ein Zimmer zum Parkplatz bekommen, und die Klimaanlage war in den ersten Tagen defekt. Dazu kam der Lärm von einer Baustelle neben dem Hotel – jeden Morgen ab sieben Uhr.", ko: "바다가 보이는 더블룸을 예약했는데, 실제로는 주차장 쪽 방을 받았어요. 처음 며칠은 에어컨도 고장 나 있었고요. 게다가 호텔 옆 공사장이 매일 아침 7시부터 시끄러웠어요." },
      { r: "B", de: "Haben Sie die Mängel schon vor Ort gemeldet?", ko: "현지에서 바로 문제를 알리셨나요?" },
      { r: "A", de: "Selbstverständlich, gleich am ersten Abend an der Rezeption. Man hat uns ein anderes Zimmer versprochen, aber umziehen konnten wir erst nach vier Tagen. Ich habe Fotos und eine schriftliche Bestätigung der Rezeption.", ko: "그럼요, 첫날 저녁에 바로 프런트에 알렸어요. 다른 방을 주겠다고 했는데, 나흘이 지나서야 옮길 수 있었어요. 사진도 있고 프런트에서 받은 서면 확인서도 있어요." },
      { r: "B", de: "Das ist gut, denn die Meldung vor Ort ist wichtig, damit eine Minderung geltend gemacht werden kann. Was genau erwarten Sie von uns?", ko: "잘하셨어요. 현지에서 알려야 감액을 청구할 수 있거든요. 저희에게 구체적으로 무엇을 원하세요?" },
      { r: "A", de: "Ich halte eine Preisminderung für angemessen. Für die ersten vier Tage ohne Meerblick und ohne funktionierende Klimaanlage würde ich 30 Prozent des anteiligen Reisepreises zurückfordern. Außerdem erwarte ich eine schriftliche Stellungnahme des Hotels.", ko: "요금 감액이 적절하다고 생각해요. 바다 전망도 없고 에어컨도 안 됐던 처음 나흘에 대해서는 그 기간 요금의 30퍼센트를 돌려받고 싶어요. 호텔 측의 서면 해명도 받고 싶고요." },
      { r: "B", de: "Dreißig Prozent erscheinen mir hoch. Solche Minderungen richten sich nach Art, Schwere und Dauer der Mängel. Wir werden den Fall prüfen und uns beim Hotel erkundigen.", ko: "30퍼센트는 높아 보여요. 이런 감액은 문제의 종류와 심각성, 기간에 따라 정해지거든요. 사안을 검토하고 호텔에도 확인해 볼게요." },
      { r: "A", de: "Ich habe volles Verständnis dafür, dass Sie das prüfen müssen. Allerdings bitte ich Sie, mir eine Frist zu nennen, innerhalb derer ich eine Antwort erhalte. Ansonsten müsste ich Rechtsberatung in Anspruch nehmen.", ko: "검토가 필요하다는 건 충분히 이해해요. 다만 언제까지 답변을 받을 수 있는지 기한을 알려 주세요. 그렇지 않으면 법률 상담을 받아야 할 것 같아요." },
      { r: "B", de: "Verständlich. Bitte schicken Sie uns Ihre Forderung schriftlich per E-Mail, zusammen mit den Fotos und der Bestätigung. Sobald alles vorliegt, melden wir uns innerhalb von zwei Wochen bei Ihnen.", ko: "알겠습니다. 요구 사항을 사진, 확인서와 함께 이메일로 보내 주세요. 자료가 다 들어오면 2주 안에 연락드릴게요." },
      { r: "A", de: "Gut, dann schicke ich Ihnen alles noch heute. Bitte bestätigen Sie mir den Eingang schriftlich.", ko: "좋아요, 그럼 오늘 중으로 다 보낼게요. 받으시면 서면으로 확인해 주세요." },
      { r: "B", de: "Selbstverständlich. Noch einmal: Wir bedauern die Unannehmlichkeiten.", ko: "물론이죠. 불편을 드려 다시 한번 죄송합니다." }
    ],
    redemittel: [
      { group: "용건", items: [
        { de: "Ich möchte eine Reklamation einreichen.", ko: "항의를 접수하고 싶어요." }
      ] },
      { group: "사실 설명", items: [
        { de: "Gebucht hatten wir … Tatsächlich haben wir … bekommen.", ko: "…을 예약했는데, 실제로는 …을 받았어요." },
        { de: "Ich habe Fotos und eine schriftliche Bestätigung.", ko: "사진도 있고 서면 확인서도 있어요." }
      ] },
      { group: "요구", items: [
        { de: "Ich halte eine Preisminderung für angemessen.", ko: "요금 감액이 적절하다고 생각해요." },
        { de: "Ich würde … Prozent zurückfordern.", ko: "…퍼센트를 돌려받고 싶어요." }
      ] },
      { group: "상대의 신중한 응답", items: [
        { de: "… erscheint mir hoch.", ko: "…는 높아 보여요." },
        { de: "Wir werden den Fall prüfen.", ko: "사안을 검토해 볼게요." }
      ] },
      { group: "기한 · 확인", items: [
        { de: "Ich bitte Sie, mir eine Frist zu nennen.", ko: "기한을 알려 주세요." },
        { de: "Bitte bestätigen Sie mir den Eingang schriftlich.", ko: "받으시면 서면으로 확인해 주세요." }
      ] }
    ]
  },

  {
    no: 6, lv: "B2",
    title: "KI am Arbeitsplatz", titleKo: "직장 내 AI 도입", type: "Diskussion", typeKo: "토론",
    intro: "고객 문의에 AI를 도입하려는 회사 계획을 두고 동료끼리 찬반을 따지는 대화예요.",
    focus: ["찬반 논의", "우려 표현하기", "Konjunktiv II · statt … zu"],
    roles: { A: "Mira", B: "Paul" },
    turns: [
      { r: "A", de: "Hast du mitbekommen, dass die Geschäftsleitung künftig ein KI-Tool für Kundenanfragen einsetzen will? Was hältst du davon?", ko: "경영진이 앞으로 고객 문의에 AI 도구를 쓰려고 한다는 거 들었어? 어떻게 생각해?" },
      { r: "B", de: "Grundsätzlich finde ich die Idee sinnvoll. Routineanfragen könnten schneller beantwortet werden, und wir hätten mehr Zeit für komplizierte Fälle.", ko: "기본적으로 괜찮은 생각 같아. 흔한 문의는 더 빨리 답할 수 있고, 우리는 복잡한 건에 시간을 더 쓸 수 있잖아." },
      { r: "A", de: "Das sehe ich anders. Ich befürchte, dass die Qualität leiden wird. Kunden merken sofort, wenn sie mit einer Maschine kommunizieren, und fühlen sich nicht ernst genommen.", ko: "나는 생각이 달라. 서비스 질이 떨어질까 봐 걱정돼. 고객들은 기계랑 대화하고 있다는 걸 바로 알아채고, 제대로 대접받지 못한다고 느낄 거야." },
      { r: "B", de: "Das kann sein, aber die Qualität hängt davon ab, wie man das Tool einsetzt. Wenn es nur Standardfragen beantwortet und alles andere an uns weiterleitet, hat doch niemand einen Nachteil.", ko: "그럴 수도 있지. 그런데 질은 도구를 어떻게 쓰느냐에 달렸어. 정해진 질문에만 답하고 나머지는 다 우리한테 넘기면 손해 보는 사람은 없잖아." },
      { r: "A", de: "In der Theorie ja. Aber was passiert, wenn das System Fehler macht und falsche Auskünfte gibt? Wer trägt dann die Verantwortung?", ko: "이론상으로는 그렇지. 그런데 시스템이 실수해서 잘못 안내하면 어떡해? 그때 책임은 누가 져?" },
      { r: "B", de: "Das ist ein berechtigter Einwand. Deshalb müsste man klare Regeln aufstellen und die Antworten stichprobenartig überprüfen.", ko: "그건 맞는 지적이야. 그래서 규칙을 분명하게 세우고, 답변을 표본으로 골라 점검해야 할 거야." },
      { r: "A", de: "Außerdem mache ich mir Sorgen um unsere Arbeitsplätze. Es heißt, dass zunächst nur Routineaufgaben automatisiert werden, aber wer garantiert, dass es dabei bleibt?", ko: "게다가 우리 일자리도 걱정돼. 처음에는 단순한 업무만 자동화한다고 하는데, 거기서 끝난다고 누가 장담해?" },
      { r: "B", de: "Garantien gibt es nie. Andererseits hat bisher jede technische Neuerung auch neue Aufgaben geschaffen. Entscheidend ist, dass wir uns weiterbilden und die Veränderung rechtzeitig mitgestalten, statt abzuwarten.", ko: "장담할 수 있는 건 없지. 그래도 지금까지 기술 혁신은 늘 새로운 일도 만들어 냈어. 중요한 건 가만히 기다리지 말고, 계속 배우면서 변화를 제때 함께 만들어 가는 거야." },
      { r: "A", de: "Da ist etwas dran. Vielleicht sollten wir dem Betriebsrat vorschlagen, dass wir an der Einführung beteiligt werden.", ko: "일리가 있네. 도입 과정에 우리도 참여하게 해 달라고 직원 협의회에 제안해 보는 게 좋겠어." },
      { r: "B", de: "Gute Idee. Dann könnten wir auch Schulungen einfordern.", ko: "좋은 생각이야. 그러면 교육도 요구할 수 있겠지." },
      { r: "A", de: "Gut, dann formulieren wir einen kurzen Vorschlag.", ko: "좋아, 그럼 짧게 제안서를 써 보자." },
      { r: "B", de: "Einverstanden. Ich entwerfe ihn und schicke ihn dir bis morgen.", ko: "그래. 초안은 내가 써서 내일까지 보내 줄게." }
    ],
    redemittel: [
      { group: "의견 묻기", items: [
        { de: "Was hältst du davon?", ko: "어떻게 생각해?" }
      ] },
      { group: "찬성", items: [
        { de: "Grundsätzlich finde ich die Idee sinnvoll.", ko: "기본적으로 괜찮은 생각 같아." }
      ] },
      { group: "반대 · 우려", items: [
        { de: "Das sehe ich anders.", ko: "나는 생각이 달라." },
        { de: "Ich befürchte, dass …", ko: "…할까 봐 걱정돼." },
        { de: "Ich mache mir Sorgen um …", ko: "…이 걱정돼." }
      ] },
      { group: "인정 · 양보", items: [
        { de: "Das ist ein berechtigter Einwand.", ko: "그건 맞는 지적이야." },
        { de: "In der Theorie ja. Aber …", ko: "이론상으로는 그렇지. 그런데 …" },
        { de: "Da ist etwas dran.", ko: "일리가 있네." }
      ] },
      { group: "대안", items: [
        { de: "Andererseits …", ko: "그래도 한편으로는 …" },
        { de: "Entscheidend ist, dass wir …, statt abzuwarten.", ko: "중요한 건 가만히 기다리지 말고 우리가 …하는 거야." }
      ] }
    ]
  },
  {
    no: 7, lv: "B2",
    title: "Streit um die Nebenkosten", titleKo: "관리비 정산 문제", type: "Wohnen", typeKo: "주거",
    intro: "관리비 정산서의 항목을 두고 세입자와 집주인이 이야기하는 대화예요.",
    focus: ["Beschwerde", "Belege einsehen", "Kompromiss"],
    roles: { A: "Mieterin", B: "Vermieter" },
    turns: [
      { r: "A", de: "Guten Tag, Herr Schneider. Ich habe die Nebenkostenabrechnung bekommen und verstehe einige Posten nicht. Hätten Sie kurz Zeit?", ko: "안녕하세요, 슈나이더 씨. 관리비 정산서를 받았는데 이해가 안 되는 항목이 몇 개 있어요. 잠깐 시간 되세요?" },
      { r: "B", de: "Natürlich, Frau Park. Worum geht es genau?", ko: "물론이죠, 박 씨. 정확히 어떤 건가요?" },
      { r: "A", de: "Die Heizkosten sind im Vergleich zum letzten Jahr um fast 40 Prozent gestiegen, obwohl ich kaum zu Hause war.", ko: "난방비가 작년보다 거의 40퍼센트 올랐어요. 저는 집에 거의 없었는데도요." },
      { r: "B", de: "Das liegt vor allem an den höheren Gaspreisen. Außerdem war der Verbrauch im ganzen Haus etwas höher als sonst.", ko: "주로 가스 가격이 올랐기 때문이에요. 게다가 건물 전체 사용량도 평소보다 조금 많았어요." },
      { r: "A", de: "Verstehe. Trotzdem möchte ich die Abrechnung gern prüfen. Dürfte ich die Belege einsehen?", ko: "이해해요. 그래도 정산서를 확인해 보고 싶어요. 증빙 자료를 볼 수 있을까요?" },
      { r: "B", de: "Selbstverständlich, dazu sind Sie berechtigt. Sie können die Unterlagen in meinem Büro einsehen oder Kopien verlangen.", ko: "물론이죠, 그럴 권리가 있으세요. 제 사무실에서 서류를 보시거나 사본을 요청하실 수 있어요." },
      { r: "A", de: "Mir ist außerdem aufgefallen, dass die Kosten für die Hausmeisterei doppelt so hoch sind wie im Vorjahr. Wie kommt das?", ko: "그리고 관리인 비용이 전년의 두 배라는 것도 눈에 띄었어요. 어떻게 된 건가요?" },
      { r: "B", de: "Wir haben im Frühjahr den Dienstleister gewechselt. Der neue Anbieter ist teurer, kümmert sich aber auch um den Garten.", ko: "봄에 업체를 바꿨어요. 새 업체는 더 비싸지만 정원도 관리해요." },
      { r: "A", de: "Mir war nicht klar, dass die Gartenpflege jetzt dazugehört. Darüber hätten Sie uns vorher informieren sollen.", ko: "정원 관리가 이제 포함된다는 건 몰랐어요. 그 점을 미리 알려 주셨어야 해요." },
      { r: "B", de: "Da haben Sie recht, das hätte ich früher ankündigen sollen. Als Entgegenkommen übernehme ich die Mehrkosten für dieses Jahr.", ko: "맞는 말씀이에요, 더 일찍 알렸어야 했어요. 성의 표시로 올해 추가 비용은 제가 부담할게요." },
      { r: "A", de: "Das ist fair. Bitte schicken Sie mir die korrigierte Abrechnung schriftlich zu, damit alles dokumentiert ist.", ko: "공정하네요. 모든 게 기록으로 남도록 수정된 정산서를 서면으로 보내 주세요." },
      { r: "B", de: "Mache ich gern. Sie erhalten sie bis Ende nächster Woche.", ko: "기꺼이 그렇게 할게요. 다음 주 말까지 받으실 거예요." }
    ],
    redemittel: [
      { group: "Anliegen vortragen", items: [
        { de: "Ich verstehe einige Posten nicht.", ko: "이해가 안 되는 항목이 몇 개 있어요." },
        { de: "Die Heizkosten sind um fast 40 Prozent gestiegen.", ko: "난방비가 거의 40퍼센트 올랐어요." }
      ] },
      { group: "Prüfung verlangen", items: [
        { de: "Dürfte ich die Belege einsehen?", ko: "증빙 자료를 볼 수 있을까요?" },
        { de: "Sie können Kopien verlangen.", ko: "사본을 요청하실 수 있어요." }
      ] },
      { group: "Erklären", items: [
        { de: "Das liegt vor allem an den höheren Gaspreisen.", ko: "주로 가스 가격이 올랐기 때문이에요." },
        { de: "Wir haben den Dienstleister gewechselt.", ko: "업체를 바꿨어요." }
      ] },
      { group: "Kritik üben", items: [
        { de: "Darüber hätten Sie uns vorher informieren sollen.", ko: "그 점을 미리 알려 주셨어야 해요." }
      ] },
      { group: "Einigen", items: [
        { de: "Als Entgegenkommen übernehme ich die Mehrkosten.", ko: "성의 표시로 추가 비용은 제가 부담할게요." },
        { de: "Bitte schicken Sie mir die korrigierte Abrechnung zu.", ko: "수정된 정산서를 보내 주세요." }
      ] }
    ]
  },
  {
    no: 8, lv: "B2",
    title: "Nachhaltig leben", titleKo: "지속가능한 삶", type: "Diskussion", typeKo: "토론",
    intro: "개인의 노력과 정치의 역할을 두고 친구끼리 의견을 나누는 대화예요.",
    focus: ["Meinung äußern", "Zustimmen und widersprechen", "Konjunktiv II"],
    roles: { A: "Sarah", B: "Max" },
    turns: [
      { r: "A", de: "Ich habe gestern einen Bericht über Mikroplastik gelesen. Ehrlich gesagt hat mich das ziemlich erschreckt.", ko: "어제 미세 플라스틱에 대한 기사를 읽었어. 솔직히 꽤 충격이었어." },
      { r: "B", de: "Ja, das Thema ist überall. Aber was kann der Einzelne schon ausrichten? Die großen Konzerne verursachen doch den Großteil des Mülls.", ko: "응, 어디서나 나오는 주제지. 하지만 개인이 뭘 할 수 있겠어? 쓰레기의 대부분은 대기업이 만들잖아." },
      { r: "A", de: "Das stimmt zwar, aber das ist auch eine bequeme Ausrede. Wenn alle so denken würden, würde sich nie etwas ändern.", ko: "맞는 말이긴 한데, 편한 핑계이기도 해. 다들 그렇게 생각하면 아무것도 바뀌지 않을 거야." },
      { r: "B", de: "Ich sage ja nicht, dass man nichts tun soll. Nur glaube ich, dass die Politik klare Regeln schaffen muss, statt auf die Moral der Verbraucher zu hoffen.", ko: "아무것도 하지 말자는 게 아니야. 다만 정치가 소비자의 도덕에 기대지 말고 분명한 규칙을 만들어야 한다고 생각해." },
      { r: "A", de: "Da stimme ich dir zu. Beides gehört zusammen: Gesetze und persönliches Verhalten. Ich verzichte zum Beispiel seit einem Jahr auf Flüge innerhalb Europas.", ko: "그건 동의해. 둘은 함께 가야 해. 법과 개인 행동 말이야. 나는 예를 들어 1년 전부터 유럽 안에서는 비행기를 안 타." },
      { r: "B", de: "Wirklich? Das ist konsequent. Aber ist das nicht ein ziemlicher Verzicht? Mit dem Zug dauert alles doppelt so lange.", ko: "정말? 일관성 있네. 그런데 꽤 큰 희생 아니야? 기차로 가면 두 배는 오래 걸리잖아." },
      { r: "A", de: "Manchmal schon. Aber ich sehe es nicht nur als Verzicht. Die Zugfahrt ist entspannter, und ich komme mitten in der Stadt an.", ko: "가끔은 그렇지. 하지만 희생으로만 보지는 않아. 기차는 더 편하고 도시 한가운데에 도착하거든." },
      { r: "B", de: "Da ist was dran. Trotzdem können sich nicht alle teure Bahntickets leisten. Nachhaltigkeit darf kein Luxus sein.", ko: "일리 있네. 그래도 모두가 비싼 기차표를 감당할 순 없어. 지속가능성이 사치가 되어선 안 돼." },
      { r: "A", de: "Genau deshalb müsste der Staat die Bahn stärker fördern, statt Flüge zu subventionieren.", ko: "바로 그래서 국가가 비행기를 보조하는 대신 철도를 더 지원해야 해." },
      { r: "B", de: "Das sehe ich auch so. Ich würde weniger Fleisch essen, wenn es günstigere Alternativen gäbe.", ko: "나도 그렇게 생각해. 더 저렴한 대안이 있다면 고기를 덜 먹을 거야." },
      { r: "A", de: "Siehst du, kleine Schritte zählen auch. Wir müssen ja nicht gleich perfekt sein.", ko: "봐, 작은 걸음도 의미가 있어. 처음부터 완벽할 필요는 없잖아." },
      { r: "B", de: "Stimmt. Dann fange ich diese Woche mit zwei fleischfreien Tagen an. Und du fragst mich in einem Monat, ob ich durchgehalten habe!", ko: "맞아. 그럼 이번 주부터 고기 없는 날을 이틀 정해서 시작할게. 한 달 뒤에 내가 계속했는지 네가 물어봐 줘!" }
    ],
    redemittel: [
      { group: "Eigene Meinung", items: [
        { de: "Ehrlich gesagt hat mich das ziemlich erschreckt.", ko: "솔직히 꽤 충격이었어." },
        { de: "Ich glaube, dass die Politik klare Regeln schaffen muss.", ko: "정치가 분명한 규칙을 만들어야 한다고 생각해." }
      ] },
      { group: "Zustimmen", items: [
        { de: "Da stimme ich dir zu.", ko: "그건 동의해." },
        { de: "Das sehe ich auch so.", ko: "나도 그렇게 생각해." }
      ] },
      { group: "Einwenden", items: [
        { de: "Das stimmt zwar, aber …", ko: "맞는 말이긴 한데 …" },
        { de: "Ist das nicht ein ziemlicher Verzicht?", ko: "꽤 큰 희생 아니야?" }
      ] },
      { group: "Konjunktiv II", items: [
        { de: "Wenn alle so denken würden, würde sich nie etwas ändern.", ko: "다들 그렇게 생각하면 아무것도 바뀌지 않을 거야." },
        { de: "Ich würde weniger Fleisch essen, wenn es günstigere Alternativen gäbe.", ko: "더 저렴한 대안이 있다면 고기를 덜 먹을 거야." }
      ] },
      { group: "Teilweise recht geben", items: [
        { de: "Da ist was dran.", ko: "일리 있네." },
        { de: "Kleine Schritte zählen auch.", ko: "작은 걸음도 의미가 있어." }
      ] }
    ]
  },
  {
    no: 9, lv: "B2",
    title: "Beratung bei der Bank", titleKo: "은행 상담", type: "Beratung", typeKo: "상담",
    intro: "여유 자금을 어떻게 투자할지 은행 상담원과 이야기하는 대화예요.",
    focus: ["Fachvokabular", "Risiko", "Nachfragen"],
    roles: { A: "Bankberater", B: "Kundin" },
    turns: [
      { r: "A", de: "Guten Tag, Frau Kim. Schön, dass Sie da sind. Sie wollten sich zum Thema Geldanlage beraten lassen?", ko: "안녕하세요, 김 씨. 와 주셔서 반가워요. 자산 투자에 대해 상담받고 싶으시다고요?" },
      { r: "B", de: "Genau. Ich habe etwas Geld gespart und möchte es nicht auf dem Girokonto liegen lassen, wo es durch die Inflation an Wert verliert.", ko: "맞아요. 돈을 좀 모았는데, 인플레이션 때문에 가치가 떨어지는 입출금 계좌에 그냥 두고 싶지 않아요." },
      { r: "A", de: "Das ist ein vernünftiger Gedanke. Wie lange könnten Sie auf das Geld verzichten?", ko: "합리적인 생각이세요. 그 돈을 얼마 동안 쓰지 않아도 되세요?" },
      { r: "B", de: "Etwa zehn Jahre. Einen Teil möchte ich aber jederzeit verfügbar haben, falls etwas Unerwartetes passiert.", ko: "10년쯤이요. 그래도 예상치 못한 일에 대비해 일부는 언제든 쓸 수 있게 두고 싶어요." },
      { r: "A", de: "Dann empfehle ich, drei Monatsgehälter als Reserve auf einem Tagesgeldkonto zu lassen und den Rest langfristig anzulegen.", ko: "그럼 월급 석 달 치는 예비 자금으로 수시 입출금 예금 계좌에 두고, 나머지는 장기로 투자하시길 권해요." },
      { r: "B", de: "Und wie sieht es mit Aktien aus? Ich habe Angst, dass ich bei einem Börsencrash viel verliere.", ko: "주식은 어떤가요? 증시가 폭락하면 많이 잃을까 봐 걱정돼요." },
      { r: "A", de: "Das Risiko besteht natürlich. Bei zehn Jahren fallen Kursschwankungen aber weniger ins Gewicht. Ein breit gestreuter Indexfonds ist deshalb oft eine solide Wahl.", ko: "물론 위험은 있어요. 하지만 10년이면 주가 변동의 영향은 줄어들어요. 그래서 폭넓게 분산된 인덱스 펀드가 흔히 안정적인 선택이에요." },
      { r: "B", de: "Was heißt „breit gestreut“ konkret?", ko: "\"폭넓게 분산\"이 구체적으로 무슨 뜻인가요?" },
      { r: "A", de: "Das Geld wird in Hunderte Unternehmen aus vielen Ländern investiert. Fällt eine Firma aus, wirkt sich das kaum auf das Gesamtergebnis aus.", ko: "돈이 여러 나라의 수백 개 기업에 투자돼요. 한 회사가 무너져도 전체 결과에는 거의 영향이 없어요." },
      { r: "B", de: "Und mit welchen Kosten muss ich rechnen? Ich habe gehört, dass manche Fonds hohe Gebühren verlangen.", ko: "그럼 비용은 어느 정도 예상해야 하나요? 어떤 펀드는 수수료가 높다고 들었어요." },
      { r: "A", de: "Das stimmt. Achten Sie auf die laufenden Kosten: Bei guten Indexfonds liegen sie unter 0,3 Prozent im Jahr. Ich schicke Ihnen eine Übersicht, damit Sie die Angebote in Ruhe vergleichen können.", ko: "맞아요. 운용 비용을 보세요. 좋은 인덱스 펀드는 연 0.3퍼센트 미만이에요. 차분히 비교하실 수 있게 상품 정리표를 보내 드릴게요." },
      { r: "B", de: "Das wäre sehr hilfreich. Ich möchte nichts überstürzen und mich in Ruhe entscheiden.", ko: "정말 도움이 되겠어요. 서두르지 않고 차분히 결정하고 싶어요." }
    ],
    redemittel: [
      { group: "Ziel nennen", items: [
        { de: "Ich möchte mich zum Thema Geldanlage beraten lassen.", ko: "자산 투자에 대해 상담받고 싶어요." },
        { de: "Das Geld soll nicht an Wert verlieren.", ko: "돈이 가치를 잃지 않았으면 해요." }
      ] },
      { group: "Zeithorizont", items: [
        { de: "Wie lange könnten Sie auf das Geld verzichten?", ko: "그 돈을 얼마 동안 쓰지 않아도 되세요?" },
        { de: "Einen Teil möchte ich jederzeit verfügbar haben.", ko: "일부는 언제든 쓸 수 있게 두고 싶어요." }
      ] },
      { group: "Risiko ansprechen", items: [
        { de: "Ich habe Angst, dass ich viel verliere.", ko: "많이 잃을까 봐 걱정돼요." },
        { de: "Das Risiko besteht natürlich.", ko: "물론 위험은 있어요." }
      ] },
      { group: "Begriffe klären", items: [
        { de: "Was heißt „breit gestreut“ konkret?", ko: "\"폭넓게 분산\"이 구체적으로 무슨 뜻인가요?" },
        { de: "Mit welchen Kosten muss ich rechnen?", ko: "비용은 어느 정도 예상해야 하나요?" }
      ] },
      { group: "Entscheidung vertagen", items: [
        { de: "Ich möchte nichts überstürzen.", ko: "서두르고 싶지 않아요." },
        { de: "Damit Sie die Angebote in Ruhe vergleichen können.", ko: "차분히 상품을 비교하실 수 있도록요." }
      ] }
    ]
  },
  {
    no: 10, lv: "B2",
    title: "Die Schadensmeldung", titleKo: "보험사에 누수 피해 신고하기", type: "Versicherung", typeKo: "보험",
    intro: "휴가에서 돌아와 누수 피해를 발견한 사람이 보험사에 전화해 경위를 설명하고 처리 절차를 묻는 대화예요.",
    focus: ["Plusquamperfekt", "je … desto", "Versicherungsdeutsch"],
    roles: { A: "Sachbearbeiter", B: "Kundin" },
    turns: [
      { r: "A", de: "Schadensabteilung, Bauer am Apparat. Was kann ich für Sie tun?", ko: "사고 접수팀 바우어입니다. 무엇을 도와드릴까요?" },
      { r: "B", de: "Guten Tag, hier spricht Kim. Ich möchte einen Wasserschaden melden. Meine Versicherungsnummer habe ich zur Hand, falls Sie sie brauchen.", ko: "안녕하세요, 김이라고 합니다. 누수 사고를 신고하고 싶어요. 보험 번호가 필요하시면 바로 알려 드릴 수 있어요." },
      { r: "A", de: "Sehr gut, die nehme ich gleich auf. Erzählen Sie mir aber zuerst bitte, was genau passiert ist und wann Sie den Schaden bemerkt haben.", ko: "좋습니다, 바로 받아 적을게요. 그런데 먼저 정확히 무슨 일이 있었는지, 언제 피해를 알게 되셨는지 말씀해 주세요." },
      { r: "B", de: "Als ich am Sonntagabend aus dem Urlaub zurückkam, stand das ganze Badezimmer unter Wasser. Offenbar war der Schlauch der Waschmaschine geplatzt, während ich weg war.", ko: "일요일 저녁에 휴가에서 돌아와 보니 욕실 전체가 물바다였어요. 제가 없는 사이에 세탁기 호스가 터졌던 것 같아요." },
      { r: "A", de: "Das ist wirklich ärgerlich, das tut mir leid. Ist das Wasser auch in andere Räume oder in die Wohnung darunter gelaufen?", ko: "정말 속상하시겠어요. 물이 다른 방이나 아래층 집으로도 흘러갔나요?" },
      { r: "B", de: "Leider ja. Der Nachbar unter mir hat inzwischen einen großen Wasserfleck an der Decke, und bei mir sind sowohl der Teppich im Flur als auch mein Laptop beschädigt worden.", ko: "안타깝게도 네. 아래층 이웃집 천장에 벌써 큰 물 얼룩이 생겼고, 저희 집은 복도 카펫과 노트북이 모두 망가졌어요." },
      { r: "A", de: "Dann müssen wir unterscheiden: Für Ihre eigenen Sachen ist Ihre Hausratversicherung zuständig. Um die Decke Ihres Nachbarn kümmert sich in der Regel die Gebäudeversicherung, deshalb sollten Sie Ihren Vermieter umgehend informieren.", ko: "그럼 구분해서 봐야 해요. 고객님 물건은 가재도구 보험에서 처리해요. 이웃집 천장은 보통 건물 보험이 맡으니 집주인에게 바로 알리셔야 해요." },
      { r: "B", de: "Das habe ich gleich am Sonntag gemacht. Wie geht es jetzt weiter? Muss ich auf einen Gutachter warten, bevor ich den Teppich entsorgen darf?", ko: "그건 일요일에 바로 했어요. 이제 어떻게 진행되나요? 카펫을 버리기 전에 손해 사정인을 기다려야 하나요?" },
      { r: "A", de: "Heben Sie die beschädigten Sachen bitte vorerst auf und machen Sie möglichst viele Fotos. Je genauer Sie den Schaden dokumentieren, desto schneller können wir ihn bearbeiten.", ko: "손상된 물건은 일단 보관해 두시고 사진을 최대한 많이 찍어 주세요. 피해를 자세히 기록하실수록 저희도 더 빨리 처리할 수 있어요." },
      { r: "B", de: "Verstanden. Und was ist mit meinem Laptop? Die Rechnung habe ich noch, er ist erst ein Jahr alt.", ko: "알겠습니다. 노트북은 어떻게 되나요? 영수증도 아직 있고, 산 지 1년밖에 안 됐어요." },
      { r: "A", de: "Dann schicken Sie uns die Rechnung zusammen mit den Fotos. Ich lege jetzt eine Schadensnummer an und schicke Ihnen alle Unterlagen per E-Mail. Beachten Sie bitte, dass eine Selbstbeteiligung von 150 Euro anfällt.", ko: "그럼 영수증을 사진과 함께 보내 주세요. 지금 사고 번호를 만들고 모든 서류를 이메일로 보내 드릴게요. 자기 부담금 150유로가 있다는 점은 참고해 주세요." },
      { r: "B", de: "Das ist in Ordnung. Vielen Dank, Sie haben mir sehr weitergeholfen.", ko: "괜찮아요. 감사합니다, 덕분에 많은 도움이 됐어요." }
    ],
    redemittel: [
      { group: "Einen Schaden melden", items: [
        { de: "Ich möchte einen Wasserschaden melden.", ko: "누수 사고를 신고하고 싶어요." },
        { de: "Meine Versicherungsnummer habe ich zur Hand.", ko: "보험 번호를 바로 알려 드릴 수 있어요." }
      ] },
      { group: "Den Hergang schildern", items: [
        { de: "Als ich zurückkam, stand das ganze Badezimmer unter Wasser.", ko: "돌아와 보니 욕실 전체가 물바다였어요." },
        { de: "Offenbar war der Schlauch geplatzt, während ich weg war.", ko: "제가 없는 사이에 호스가 터졌던 것 같아요." }
      ] },
      { group: "Den Schaden beschreiben", items: [
        { de: "Sowohl der Teppich als auch mein Laptop sind beschädigt worden.", ko: "카펫과 노트북이 모두 망가졌어요." }
      ] },
      { group: "Zuständigkeiten klären", items: [
        { de: "Für Ihre eigenen Sachen ist die Hausratversicherung zuständig.", ko: "고객님 물건은 가재도구 보험에서 처리해요." },
        { de: "Wie geht es jetzt weiter?", ko: "이제 어떻게 진행되나요?" }
      ] },
      { group: "Anweisungen geben", items: [
        { de: "Heben Sie die beschädigten Sachen bitte vorerst auf.", ko: "손상된 물건은 일단 보관해 두세요." },
        { de: "Je genauer Sie den Schaden dokumentieren, desto schneller können wir ihn bearbeiten.", ko: "피해를 자세히 기록하실수록 더 빨리 처리할 수 있어요." }
      ] }
    ]
  }
];
