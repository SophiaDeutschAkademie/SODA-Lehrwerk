# 성인 교재 세 권: SODA Basis, SODA Studium, SODA Beruf

성인 학습자를 위한 독일어 교재 세 권의 원고와 도구가 있는 폴더입니다. 세 권의 목차와 본문 120화면(과 84개, 복습 24개, 단계 평가 12개)이 모두 있습니다. 「성인 독일어」는 58화면(과 40개, 복습 12개, 단계 평가 6개), 「대학생 독일어」는 40화면(과 28개, 복습 8개, 단계 평가 4개), 「직장인 독일어」는 22화면(과 16개, 복습 4개, 단계 평가 2개)입니다. 세 권 모두 공개입니다: 「성인 독일어」는 2026.11.29에, 「대학생 독일어」는 2026.12.07에 B2.1과 B2.2, 2026.12.25에 C1.1과 C1.2를, 「직장인 독일어」는 2026.12.25에 공개했습니다(`tools/status.json` 의 `public` 이 `["basis", "studium", "beruf"]`). 음성은 120화면 모두에 있습니다: 「성인 독일어」 58화면(Eleven v3, 2026.11.25부터 11.28까지 만든 7,364줄), 「대학생 독일어」 B2.1과 B2.2의 22화면(Eleven v3, 2026.12.03에 만든 1,609줄과 1,692줄), 「대학생 독일어」 C1.1과 C1.2, 「직장인 독일어」 B2.1과 B2.2의 40화면(Eleven v4, 2026.12.25에 만든 3,789줄). 그림도 모든 단계에 있습니다. `ohne_audio`, `ohne_bild`, `zu` 는 비어 있습니다.

| 교재 | 이름 | 대상 | 범위 | 목차 주소 |
|---|---|---|---|---|
| SODA Basis | 성인 독일어 | 독일에서 공부하거나 일하거나 살려는 성인 | A1–B1, 여섯 단계 40과 (공통 과정) | https://sophiadeutschakademie.github.io/SODA-Lehrwerk/basis/ |
| SODA Studium | 대학생 독일어 | 독일 유학과 교환 학기를 준비하는 대학생 | B2–C1 Hochschule, 네 단계 28과 | https://sophiadeutschakademie.github.io/SODA-Lehrwerk/studium/ |
| SODA Beruf | 직장인 독일어 | 독일 취업과 이직을 준비하는 직장인과 성인 | B2, 두 단계 16과 | https://sophiadeutschakademie.github.io/SODA-Lehrwerk/beruf/ |

Lehrwerk 목차에서는 세 권의 칸이 모두 링크로 열립니다(「직장인 독일어」는 2026.12.25부터).

2026.11.27에 분류를 바꿨습니다. 그전에는 대학생용(A1–C1 Hochschule, 68과)과 직장인용(A1–B2, 56과) 두 권이었고, A1–B1 40과가 두 권에 똑같이 들어 있었습니다. 같은 과가 두 번 나오지 않게 공통 과정을 「성인 독일어」 한 권으로 떼고, B2부터 두 권으로 나눴습니다. 교재 이름은 2026.11.28에 「성인 독일어 밑바탕」「대학생 독일어 디딤돌」「직장인 독일어 길잡이」에서 뒤의 낱말을 떼어 「성인 독일어」「대학생 독일어」「직장인 독일어」로 줄였습니다(청소년 교재도 「청소년 독일어 발돋움」에서 「청소년 독일어」로). 폴더 이름 `basis` 는 임시로 정한 것입니다. 이름이나 폴더를 바꾸려면 `tools/inhalt.json` 의 `books` 와 `tools/seo.py`, 루트 `index.html` 의 칸을 고치고 폴더를 옮깁니다. `studium/a1-…`, `beruf/a1-…` 주소는 없앴습니다(비공개 상태라 옛 주소에서 넘겨 주는 화면은 두지 않았습니다).

본문이 있는 화면 (2026.11.28): A1.1 Neu hier: Lektion 1 Guten Tag!, 2 Beruf und Studium, 3 Familie und Freunde, 4 Einkaufen, 5 Mein Tag, 6 Termine, Wiederholung 1·2, Stufentest. A1.2 Im Alltag: Lektion 1 In der Stadt, 2 Meine Wohnung, 3 Gesundheit, 4 Was haben Sie gemacht?, 5 Kleidung und Geschenke, 6 Feste und Reisen, Wiederholung 1·2, Stufentest. A2.1 Angekommen: Lektion 1 Wohnen und Nachbarn, 2 Wie war’s?, 3 Gute Besserung!, 4 Auf dem Amt, 5 Zu Gast, 6 Einkaufen und Reklamieren, Wiederholung 1·2, Stufentest. A2.2 Mittendrin: Lektion 1 Unterwegs, 2 Arbeit und Ausbildung, 3 Kontakt halten, 4 Geld und Verträge, 5 Freizeit und Vereine, 6 Leben in Deutschland, Wiederholung 1·2, Stufentest. B1.1 Im Gespräch: Lektion 1 Sprachen lernen, 2 Zusammen leben, 3 Medien und Nachrichten, 4 Gesund bleiben, 5 Arbeitswelt, 6 Stadt und Land, 7 Konsum und Geld, 8 Freundschaft und Beziehungen, Wiederholung 1·2, Stufentest. B1.2 Perspektiven: Lektion 1 Bewerbung, 2 Studium und Weiterbildung, 3 Umwelt, 4 Engagement, 5 Reisen und Kulturen, 6 Geschichte, 7 Technik und Zukunft, 8 Ziele und Wege, Wiederholung 1·2, Stufentest. 주소는 `basis/a1-1/1/`, `basis/a1-1/wiederholung-1/`, `basis/a1-1/stufentest/` 꼴입니다. 과마다 여섯째 순서 Aufgabe의 과제가 두 가지(대학 과제, 직장 과제)이고 학습자가 하나를 고릅니다. 단계의 마지막 화면(Stufentest)은 다음 단계의 1과로 이어집니다(`site` 는 단계의 마지막 화면을 그 뒤에 열려 있는 첫 화면으로 잇습니다).

「대학생 독일어」 본문이 있는 화면 (2026.12.03): B2.1 Auf dem Campus: Lektion 1 Einschreibung und Orientierung, 2 Vorlesung und Mitschrift, 3 Fachtexte lesen, 4 Im Seminar, 5 Das Referat, 6 Grafiken beschreiben, 7 Wohnen und Finanzieren, 8 Lernen und Prüfungen, Wiederholung 1·2, Stufentest. B2.2 Argumentieren: Lektion 1 Pro und Contra, 2 Wissenschaftssprache, 3 Zitieren und Quellen, 4 Sprechstunde, 5 Die Hausarbeit, 6 Forschung und Ethik, 7 Praktikum und Berufseinstieg, 8 Bilanz, Wiederholung 1·2, Stufentest. 주소는 `studium/b2-1/1/`, `studium/b2-2/wiederholung-1/`, `studium/b2-2/stufentest/` 꼴입니다. B2부터는 과제가 한 가지입니다(대학 과제와 직장 과제로 나뉘지 않습니다). 음성과 그림은 2026.12.03에 넣었습니다.

「대학생 독일어」에 더한 화면 (글과 그림 2026.12.24, 음성과 공개 2026.12.25): C1.1 Verstehen: Lektion 1 Wissen und Lernen, 2 Sprache und Denken, 3 Gesellschaft im Wandel, 4 Wirtschaft und Globalisierung, 5 Technik und künstliche Intelligenz, 6 Gesundheit und Psyche, Wiederholung 1·2, Stufentest. C1.2 Mitgestalten: Lektion 1 Umwelt und Verantwortung, 2 Medien und Öffentlichkeit, 3 Wissenschaft und Ethik, 4 Stadt und Mobilität, 5 Arbeit und Bildung der Zukunft, 6 Kultur und Identität, Wiederholung 1·2, Stufentest. C1의 과는 순서가 일곱입니다(아래 「한 과의 순서」).

「직장인 독일어」 본문이 있는 화면 (글과 그림 2026.12.24, 음성과 공개 2026.12.25): B2.1 Im Team: Lektion 1 Der Einstieg, 2 E-Mails und Telefonate, 3 Besprechungen, 4 Termine und Projekte, 5 Kunden und Service, 6 Zahlen und Grafiken, 7 Vertrag und Rechte, 8 Feedback und Konflikte, Wiederholung 1·2, Stufentest. B2.2 Verantwortung: Lektion 1 Der nächste Schritt, 2 Präsentieren, 3 Verhandeln, 4 Berichte, 5 Interkulturell arbeiten, 6 Digital arbeiten, 7 Weiterbildung und Karriere, 8 Bilanz, Wiederholung 1·2, Stufentest. 주소는 `beruf/b2-1/1/`, `beruf/b2-2/stufentest/` 꼴입니다. 과마다 대화가 셋이고, 복습의 실전 과제는 회의록(B2.1), 고객 불만 처리(B2.1), 제안서와 협상(B2.2), 이력서와 지원서(B2.2)입니다.

## 구조

A1부터 B1까지는 대학생과 직장인이 배우는 문법과 기본 어휘가 같으므로 한 권(「성인 독일어」)으로 만듭니다. B2부터는 필요한 말이 달라지므로 목적에 따라 두 권으로 나눕니다.

| 단계 | 이름 | 과 | 교재 |
|---|---|---|---|
| A1.1 | Neu hier, 새 출발 | 6 | Basis (공통 과정) |
| A1.2 | Im Alltag, 생활 꾸리기 | 6 | Basis (공통 과정) |
| A2.1 | Angekommen, 자리 잡기 | 6 | Basis (공통 과정) |
| A2.2 | Mittendrin, 생활 넓히기 | 6 | Basis (공통 과정) |
| B1.1 | Im Gespräch, 의견 나누기 | 8 | Basis (공통 과정) |
| B1.2 | Perspektiven, 진로와 사회 | 8 | Basis (공통 과정) |
| B2.1 | Im Team, 함께 일하기 | 8 | Beruf (직장인) |
| B2.2 | Verantwortung, 맡아서 이끌기 | 8 | Beruf (직장인) |
| B2.1 | Auf dem Campus, 대학 생활 | 8 | Studium (대학생) |
| B2.2 | Argumentieren, 논증하고 쓰기 | 8 | Studium (대학생) |
| C1.1 | Verstehen, 학문의 글과 강의 | 6 | Studium (대학생) |
| C1.2 | Mitgestalten, 쓰고 발표하기 | 6 | Studium (대학생) |

- 만드는 과는 Basis 40과, Beruf 16과, Studium 28과(B2 16과, C1 Hochschule 12과)로 모두 84과입니다.
- 단계마다 복습과 실전 과제를 하는 Wiederholung 2개와 단계 평가(Stufentest) 1개가 있습니다.
- 공통 과정의 과는 마지막 순서의 과제(Aufgabe)가 두 가지입니다. 대학 과제는 캠퍼스 상황, 직장 과제는 직장과 생활 상황입니다. 과 화면에 둘 다 들어 있고, 학습자가 「과제 고르기」에서 고른 쪽만 보입니다. 고른 것은 다음 과에서도 이어지고 언제든 바꿀 수 있습니다.
- 과 안에는 시험 형식 연습을 넣지 않습니다. A2.2, B1.2, B2.2, C1.2의 단계 정보에 SODA Modelltest로 가는 링크만 둡니다.
- 한 과는 일주일 공부량으로 잡았습니다.

## 한 과의 순서

1. Ziel: 이 과에서 해낼 일을 먼저 보고, 아는 말로 한번 해 봅니다.
2. Hören: 관청, 병원, 직장, 대학에서 실제로 오가는 대화를 듣습니다.
3. Wortschatz: 낱말을 덩어리 표현으로 익힙니다.
4. Grammatik: 표와 규칙으로 바로 정리하고 문장으로 확인합니다. Syntalab의 해당 Lektion으로 이어집니다.
5. Lesen und Training: 서식, 안내문, 메일 같은 실제 글을 읽고 연습합니다.
6. Aufgabe: 말하기와 쓰기 과제를 하고 스스로 점검합니다.

C1 단계(「대학생 독일어」 C1.1과 C1.2)의 과는 긴 글과 강의가 중심이어서 순서가 일곱입니다(2026.12.24): Ziel, Lesen, Hören, Wortschatz, Grammatik, Training, Aufgabe. 둘째 순서 Lesen에서 글 한 편(270–380낱말, C1.1의 4과는 180낱말짜리 두 편)을 단락 번호와 낱말 풀이를 보면서 읽고, 단락 요약, 글의 짜임, 물음으로 확인합니다. Hören은 대화 하나와 강의(또는 토론) 하나입니다. 이 순서는 `tools/lektion.py` 의 `STEPS_C` 에 있고, 원고에서는 `== lesen` 구역에 씁니다. 복습과 단계 평가의 순서는 다른 단계와 같습니다.

## 설정

무대는 프랑크푸르트입니다. 대학에 가려는 사람, 직장인, 가족과 사는 사람 세 명이 함께 나와서 대학 과제와 직장 과제가 같은 이야기 위에 놓입니다. 지금까지 쓴 본문을 모두 아래 설정으로 썼습니다. 교재 속의 지금은 2026년입니다.

| 인물 | 설정 |
|---|---|
| Jiu Kim | 서울 출신. 어학원에서 독일어를 배우고, 그다음에 Informatik을 공부할 계획. Bockenheim의 WG에서 Lena와 삶. 부모 Sangho와 Mira, 남동생 Junho(23살, 부산에서 대학 다님). 공통 과정에서 대학 과제의 중심 인물. 「대학생 독일어」에서는 동생 Junho를 돕는 선배 |
| Dohyun Park | 부산 출신. Kessler Technik의 Ingenieur. Bockenheim에 삶. 아내 Sujin은 아직 한국에 있고 아들 Minjun은 5살. 직장인 과정의 중심 인물 |
| Sora Lee | Designerin(지금은 일하지 않음). 남편 Minho는 Informatiker, 딸 Hana는 8살이고 Sachsenhausen의 학교에 다님. 부모는 인천, 남자 형제는 서울에 삶. 생활 장면의 중심 인물 |
| Lena | Jiu와 같이 사는 독일인 대학생. Biologie 전공. 언니 둘이 Hamburg에 삶 |
| Frau Becker (Anna Becker) | 어학원 독일어 선생님 |
| Markus Weber | Dohyun의 동료 Ingenieur. Hamburg 출신. 딸 Mia(8살), 아들 Paul(3살) |
| Frau Hoffmann | Dohyun의 팀장. Köln 출신. Deutsch, Englisch, Französisch를 함 |
| Junho Kim | Jiu의 남동생. 「대학생 독일어」의 중심 인물(B2.1에서는 25살). 부산에서 Soziologie를 공부하고 2028/29 겨울 학기에 프랑크푸르트 대학에 교환 학생으로 옴. Bockenheim의 WG에서 Jiu와 삶. 장학금을 받아 2029년 여름 학기(B2.2)에도 남고, 9월 말에 부산으로 돌아감 |
| Clara Jansen | Junho의 과 친구. Kassel 출신, Soziologie 3학기. 기숙사에 살고 BAföG를 받으며 도서관에서 일함. B2.2에서 Junho, Tobias와 한 조이고 2029년 8월 말에 서울로 교환 학기를 떠남 |
| Dr. Katrin Hartmann | 세미나 「Leben in der Großstadt」(B2.1)와 「Stadt und Migration」(B2.2)을 맡은 강사. B2.2에서 Junho의 과제물(Hausarbeit)을 맡아 봄 |
| Prof. Dr. Martin Winkler | 강의 「Einführung in die Soziologie」(B2.1)와 「Methoden der empirischen Sozialforschung」(B2.2)을 맡은 교수 |
| Felix | Jiu와 Junho가 사는 WG의 룸메이트(2026년 9월부터). 정치학 석사 과정에 다님. B2.2의 1과에서 처음 말함. C1.2에서는 박사 과정이고 토론 진행을 맡음 |
| Elif Demir | Kessler Technik의 소프트웨어와 데이터 담당. 「직장인 독일어」에서 Dohyun, Markus와 한 팀(서로 du) |
| Tarek Haddad | 「직장인 독일어」 B2.1의 1과(2029년 1월 8일)에 들어온 Servicetechniker. 28살, Mainz 출신, Mechatroniker, 전에 Rüsselsheim의 자동차 회사에서 4년 일함. 핸드볼을 함 |
| Birte Claasen, Herr Behnke | 고객 Elbtee GmbH(Hamburg, 차 포장, 직원 80명)의 생산 책임자와 교대 반장 |
| Herr Jang (Jang Taeho) | 부산 협력사의 사장. 예순쯤, 30년 전에 Aachen에서 공부해서 독일어를 함(「직장인 독일어」 B2.2의 4과부터) |

- 그 밖에 나오는 사람: 어학원 수강생 Carlos García(스페인, Offenbach)와 Ewa Nowak(폴란드, Mainz), 어학원 사무실의 Frau Wagner, Kessler Technik의 동료 Frau Schulz(Sabine Schulz), 거래처의 Herr Schneider(Peter Schneider. A1.1 2과의 업무 행사에서 처음 만나고 A1.2 1과에서 회사로 찾아옴), 의사 Dr. Neumann(여자. Sora의 딸 Hana와 Dohyun이 가는 병원), 집주인 Frau Krause, Jiu와 Lena의 WG에서 이사 나가는 Tim.
- A1.1 6과부터 A1.2 4과까지 더한 설정: Kessler Technik은 U4 Bockenheimer Warte 역에서 걸어서 5분, 약국 근처입니다(중앙역에서 두 정거장). WG의 빈방은 16 qm, 520유로 warm이고 과제에 나오는 WG 주소는 Beispielweg 7입니다. Dohyun이 가족과 살려고 본 집은 방 3개, 78 qm, Kaltmiete 1.350유로, Nebenkosten 250유로, Kaution은 석 달 치 Kaltmiete입니다. Sora는 서울에서 Design을 전공하고(2007–2011) 가구 회사에서 10년 동안 Designerin으로 일했고(2011–2021), 여섯 달 전에 독일에 와서 지금 일자리를 찾습니다. Lena는 주말에 Hamburg의 언니들에게 다녀왔고, Dohyun의 고객은 Mainz에 있습니다.
- A1.2 5과, 6과와 복습에서 더한 설정(2026.11.28): Jiu는 Lena와 백화점에서 파란 재킷을 69유로에 삽니다(전에는 89유로). 팀은 퇴직하는 Herr Braun에게 서점 상품권과 꽃, 카드를 선물합니다(한 사람 10유로. Dohyun이 상품권을 사고 Markus가 꽃을 가져옴). Sora는 Minho에게 줄 파란 스웨터(L, 39유로)를 사고, 교환은 영수증이 있으면 14일 안에 됩니다. 과제 속 퇴직자는 Frau Keller, Carlos에게 주는 선물은 카페 상품권입니다. Lena의 생일은 6월 12일 금요일이고 16시에 대학 뒤 공원에서 파티를 합니다(비가 오면 WG). Jiu와 Lena는 8월에 Hamburg에 갑니다. 회사 Sommerfest는 7월 3일 금요일 17시에 회사 뒤 정원에서 하고(비가 오면 회사 안), 6월 20일까지 Frau Schulz에게 답합니다. Dohyun은 독일에 온 지 여덟 달이 되었고 Sujin과 Minjun은 8월에 옵니다. Sora의 가족은 7월 10일부터 17일까지 기차(네 시간)로 Bodensee의 Konstanz에 가서 Ferienwohnung에 묵습니다. A1.2 복습 1의 집 광고는 Sachsenhausen의 1-Zimmer-Wohnung(32 qm, Kaltmiete 650유로, Nebenkosten 120유로, Kaution 1.950유로, 연락은 Herr Vogel)이고, 복습 2의 기차는 Frankfurt에서 Heidelberg까지 IC 8.20–9.14(RE는 9.06–10.32, Mannheim에서 갈아탐), 7번 선로, 왕복 38유로입니다. 기차 시각과 값은 지어낸 것입니다.
- A2.1에서 더한 설정(2026.11.28): 교재 속의 때는 2026년 10월부터 12월입니다. WG에는 9월부터 새 룸메이트 Felix가 삽니다(대사 없음). Dohyun의 가족(아내 Sujin, 아들 Minjun)은 8월에 와서 Frau Krause의 집 2. Stock에 삽니다. Sora의 집은 Sachsenhausen의 Musterweg 8, 1. Stock이고 옆집에 일흔쯤 된 Herr Wolf가 삽니다. Jiu의 체류 허가는 1월 31일까지, Dohyun의 체류 허가는 12월 말까지입니다. Jiu는 Carlos, Ewa와 하이델베르크에 다녀왔고, Lena는 2년 전에 Valencia에서 교환 학기를 했습니다. Dohyun은 슈투트가르트의 고객에게 출장을 다녀왔습니다. Sora는 인천에서 자랐고 어릴 때 화가가 되고 싶었습니다. Jiu는 750유로짜리 노트북을 고르고, 봄부터 대학에 다닐 예정입니다. 과제 예시의 고객 Frau Sommer(뮌헨), 식당 Lindenhof, 주문 번호는 지어낸 것입니다. 쓰기 전에 확인한 사실(2026.11.28): 기차 지연 보상(60분부터 25퍼센트, 120분부터 50퍼센트), 응급 전화 112와 당직 의사 116 117, 병가 진단서(보통 사흘 넘게 아프면 필요하고, 공보험은 병원이 건강보험으로 보내면 회사가 받아 감. 첫날부터 요구하게 하는 법 개정이 논의 중이라 「회사마다 다르다」고만 적음). 온라인 구매 14일 철회, 하자 담보 2년, 전입 신고 2주는 확인하지 않고 알려진 대로 적었습니다.
- A2.2에서 더한 설정(2026.11.28): 교재 속의 때는 2027년 1월부터 6월입니다. 1월에 Jiu와 Lena는 마르부르크에 다녀오고, Dohyun은 함부르크 출장에서 열차가 취소됩니다. 2월에 Jiu는 Café Morgenrot(Susanne Brandt)의 구인 광고를 보고 지원해서 4월 6일부터 화요일과 토요일에 일합니다(주 10시간, 시간당 15유로). Dohyun은 연간 면담에서 남부 독일 고객 담당, 프로젝트 관리 교육, 3월부터 B1 저녁 과정을 정합니다. 3월에 Jiu는 Sprachenzentrum(Petra Meyer)에 B1 저녁 과정을 묻고, Dohyun은 Schneider und Partner의 비서 Frau Vogt에게 메모를 남깁니다. Sora의 관심사는 디자인과 사진이고, 작은 가구 가게를 여는 것이 꿈입니다. 4월에 Jiu는 대학 공부를 시작하고 학생 계좌를 만듭니다. Dohyun은 가족 배상 책임 보험을 알아봅니다(한 달 7유로, 기간 1년, 끝나기 석 달 전 해지). Sora와 Minho는 휴대폰 두 대에 한 달 60유로를 내다가 5월 31일 자로 해지합니다(통신사 이름 Beispiel Mobil, 고객 센터 Frau Lang은 지어낸 것). 5월에 Jiu는 대학 스포츠의 요가 강좌(수요일 저녁, 한 학기 15유로)에 등록하고, Minjun은 Mia가 다니는 동호회에서 축구 체험 훈련을 하고(화·목 17시, 회비 한 달 8유로), Dohyun은 수요일 19시 탁구 모임에 갑니다. Sora는 사진 동호회 Fotoclub am Main(Herr Albers, 2주에 한 번 목요일, Bürgerhaus, 회비 한 달 5유로)에 들어갑니다. 6월에 Jiu의 건물에 베트남에서 온 유학생 Mai가 이사 오고, Kessler Technik에 새 동료 Elif Demir가 옵니다(탄력 근무 7시~9시, 구내식당은 카드만, 월요일 10시 회의, 휴가는 1월에 계획). 과제 예시의 스포츠 동호회 Sportverein Mainufer, 서점 구인 광고, 대학 스포츠 강좌 표는 지어낸 것입니다. 쓰기 전에 확인한 사실(2026.11.28): 프랑크푸르트의 쓰레기통 색(종이 초록, 포장재 노랑, 음식물 갈색, 나머지 회색, 유리는 길가 수거함. FES 안내), 보증금(한 번 쓰는 병과 캔 25센트, 다시 쓰는 병 8~15센트). 조용히 해야 하는 시간(보통 22시~6시, 일요일과 공휴일), 일요일 휴점, 계약 해지 기한은 확인하지 않고 알려진 대로 「보통」, 「많다」로 적었습니다. 휴대폰 계약의 법정 해지 기한, 최저 임금, Deutschlandticket 값처럼 바뀌는 숫자는 본문에 적지 않았습니다.
- B1.1에서 더한 설정(2026.11.28): 교재 속의 때는 2027년 7월부터 2028년 2월입니다. Jiu의 대학 과정은 영어로 진행되고, Jiu는 졸업한 뒤 독일에서 일하려고 독일어를 배웁니다. 7월에 Jiu는 저녁 과정을 마치고 Lena와 Tandem을 합니다(독일어 30분, 한국어 30분). Dohyun은 9월부터 토요일 오전 과정 「Deutsch für den Beruf」(10주, 480유로)를 듣고 싶어 회사에 비용을 부탁하고, Sora는 12월에 B1 시험을 보고 1월부터 지원하려고 합니다. 9월에 WG는 회의를 해서 설거지를 주마다 돌아가며 하고, 평일 손님은 미리 알리고 22시까지만 있기로 정합니다. Dohyun은 위층 Herr Novak에게 음악 소리 때문에 편지를 씁니다. Frau Becker(Anna Becker)는 Mehrgenerationenhaus에 삽니다. 10월의 목요일 저녁 21시 10분부터 23시 15분까지 Bockenheim에 전기가 나갑니다(약 5,000가구, 공사장에서 끊어진 전선, 16번 트램이 멈추고 승강기에서 세 사람을 구함). Dohyun은 슈투트가르트 박람회에서 경쟁사 Lindner의 새 기계(전기를 20퍼센트 덜 씀, 봄에 출시)를 보고 옵니다. 11월에 Jiu는 과제 두 개에 쫓기고, Dohyun은 함부르크 견적 때문에 3주째 초과 근무를 합니다(Markus는 3년 전에 여섯 주 동안 아팠고 지금은 17시 30분에 퇴근). Sora는 Dr. Neumann에게 건강 검진을 받습니다. 복습 1: B1 시험은 12월 11일 토요일, 접수는 11월 20일까지, 150유로. Frau Hoffmann(Claudia Hoffmann)은 함부르크 일의 일부를 Herr Weber에게 넘기고, 인사과가 독일어 과정 비용을 냅니다. 12월에 Lena는 제약 회사 실험실에서 인턴을 하고, Jiu는 소프트웨어 회사의 2월 인턴 면접에 초대받습니다. Kessler Technik은 투표(14 대 3)로 2028년 1월 10일 월요일부터 주 이틀 재택근무를 시작합니다(화·목은 사무실, 노트북 20대, 꼭 일하는 시간 9시~15시). Sora는 B1 시험을 봤고 주 20시간 일자리를 생각합니다. 2028년 1월에 Lena는 석사 과정을 할 도시로 Leipzig과 Freiburg을 견주고, Dohyun은 여름에 여는 함부르크 사무실을 맡아 달라는 제안을 받습니다(2월 말까지 결정). 1월 말에 Dohyun의 전기 연간 정산서에 계량기 숫자가 7,200이 아니라 8,200으로 적혀 480유로가 빠져나가고, Dohyun은 고객 센터 Frau Seidel에게 이의를 제기합니다(고객 번호 4720331, 1월 20일 자 청구서). 2월에 Lena는 Jiu와 주말에 다녀온 뒤 가을에 Leipzig으로 가기로 하고, Dohyun은 프랑크푸르트에 남아 한 달에 두 번 함부르크에 가서 새 사무실을 돕기로 합니다. Sora는 B1 시험에 붙었고, 사진 동호회의 Marta(폴란드)와 친구가 됐습니다. 복습 2와 단계 평가: Jiu는 소프트웨어 회사 Datenwerk(Herr Engel, Frau Aydin)에서 2월 21일 월요일부터 여섯 주 동안 인턴을 하고(서점 앱 시험), Sora는 디자인 회사 Farbraum(Julia Sander)에서 주 20시간 자리를 제안받아 3월 10일까지 답합니다. 전기 회사는 청구서를 고쳐 더 낼 돈이 80유로가 되고 400유로를 돌려줍니다. 시립 도서관은 1월부터 일요일에도 열고 7월에 계속할지 정합니다. 지어낸 것: 회사 Lindner, Datenwerk, Farbraum과 사람 이름, 4과의 「한 시간이 더 있다면」 설문과 6과의 「어디에 살고 싶은가」 설문의 숫자, 3과의 정전 기사·학생 식당 기사, 도서관 기사와 방문자 수, 과제 예시의 이웃 Frau Kaya, WG 방 광고, 과정 값. 쓰기 전에 확인한 사실(2026.11.28): 인구(Leipzig 약 63만, Freiburg 약 23만, Hamburg 약 190만, Frankfurt 약 77만. 본문에는 「60만 넘음」처럼 어림수로 적음), Betriebsrat는 뽑을 수 있는 직원이 다섯 명 이상인 사업장에서 뽑음(BetrVG 1조), 법정 최소 휴가는 주 5일 근무에 20일, Bildungsurlaub은 16개 주 가운데 14개 주에 있고 Sachsen은 2027년 1월부터 생김(본문에는 「대부분의 주」), 방송 수신료는 집마다 내고 수신기가 없어도 냄(값은 적지 않음). 수습 기간(길면 여섯 달), Tagesschau(20시, 15분), 전기·난방 연간 정산, Verbraucherzentrale, Volkshochschule는 확인하지 않고 알려진 대로 적었습니다.
- B1.2에서 더한 설정(2026.11.28): 교재 속의 때는 2028년 3월부터 8월이고, 복습 2와 단계 평가는 9월 초입니다. 1과(4월): Jiu는 Datenwerk의 근로 학생 자리(소프트웨어 테스트, 6월 1일부터 주 15시간, 12개월, 지원 마감 4월 28일)에 지원하고 5월 4일 목요일 14시에 면접을 봅니다. Frau Hoffmann과 Dohyun은 함부르크 사무실 지원자 Frau Petersen, Herr Yilmaz, Herr Lorenz를 견줍니다. Sora는 4월 3일부터 Farbraum에서 주 20시간 일하고 계약은 먼저 1년입니다. 2과(5월): Lena는 Leipzig 석사 과정(Biologie와 Biochemie)에 지원합니다(마감 5월 31일, 허가는 8월, 강의는 10월). Jiu는 근로 학생 자리를 얻어 Café Morgenrot 일을 5월 말에 그만둡니다. Dohyun은 쾰른의 연수 「Führung und Kommunikation」(6월 14~16일, 1,400유로, 회사가 냄)과 온라인 과정(6주, 600유로)을 견줍니다. Sora는 9월에 B2 과정을 시작하려 하고, Hana는 여름 뒤에 4학년이 됩니다. 3과(5월 말~6월): Jiu와 Lena는 고장 난 청소기를 토요일의 Repair-Café(Bürgerhaus Bockenheim, 10~14시)에 가져갑니다. Dohyun과 Markus는 사무실의 종이를 줄일 제안 세 가지를 만들고, 함부르크에는 비행기 대신 기차로 갑니다. Sora네는 차를 사지 않고 먼저 1년 동안 Carsharing을 씁니다. 4과(6월): Jiu는 10월부터 대학의 Buddy-Programm에 참여합니다. Kessler Technik의 sozialer Tag은 7월 7일 금요일(Jugendtreff Bockenheim 새 단장, 신청은 6월 23일까지 인사과 Sabine Schulz). Markus는 10년째 의용 소방대원입니다. Frau Becker는 사는 집의 모임방에서 4년째 목요일마다 Sprachcafé를 열고(Herr Hakimi), Sora는 한 달에 한 번 청소년 사진 수업을 맡습니다. 복습 1: Frau Petersen이 뽑혀 8월 1일에 시작합니다(기간 없는 계약, 수습 여섯 달). 5과(7월): Jiu의 부모가 열흘 동안 다녀갔습니다(일요일에 닫힌 가게, 에어컨 없는 하이델베르크 호텔, 현금만 받는 식당). Frau Hoffmann과 Dohyun은 부산의 협력 회사(Herr Jang)에 출장을 다녀왔습니다. Sora는 독일에 온 지 2년 반이고, Frau Becker는 학생 때 프랑스에서 1년을 살았습니다. 6과(7월 말~8월): Jiu와 Lena는 주말에 베를린에 갑니다. Kessler Technik은 1962년에 Wilhelm Kessler가 작은 작업장에서 직원 다섯 명과 세웠고 1985년에 지금 건물로 옮겼으며 지금 직원은 약 120명입니다. 부산의 손님이 프랑크푸르트에 와서 Dohyun이 회사와 도시를 안내합니다. Frau Becker는 튀링겐(동독)의 작은 마을에서 자랐고(국경에서 20킬로미터), 장벽이 무너질 때 열여섯 살이었으며 열여덟 살에 공부하러 프랑크푸르트에 왔습니다. Sora의 할머니는 북쪽 출신입니다. 7과(8월): Datenwerk는 테스트를 스스로 만드는 인공 지능 프로그램을 시험하고, Jiu는 석사 논문에서 인공 지능이 낸 결과를 검증하는 방법을 다루려고 합니다. Kessler Technik의 새 기계는 감지기로 부품 교체 시기를 스스로 알리고, 함부르크의 고객이 동의하면 1월부터 시험합니다. Farbraum은 그림을 만드는 프로그램을 쓰고, Hana는 스마트폰을 갖고 싶어 합니다. 8과(8월 말): Lena는 Leipzig 석사 과정에 합격해 8월 26일 토요일에 이사합니다(Jiu와 거의 2년 반을 같이 살았음). Jiu는 봄에 B2 시험을 보려고 합니다. Dohyun은 면담에서 1월부터 함부르크 프로젝트를 맡고 급여가 오른다는 말을 듣고, 회사가 B2 과정 비용을 냅니다(여름까지 B2가 목표). Frau Becker(Anna)가 Sora에게 du로 말하자고 권하고, Sora는 9월부터 주 2회 저녁에 B2 과정을 듣습니다. Frau Becker는 한국어를 배우려고 합니다. 복습 2와 단계 평가(9월 초): Lena가 Leipzig에서 전화합니다(Jiu는 11월에 감). Datenwerk의 Frau Aydin(Selin Aydin)이 메일로 알립니다. Jiu는 10월부터 여섯 달 동안 Datenwerk에서 석사 논문을 쓰고, Herr Engel이 맡아 돕고, 근로 학생 계약은 그대로 이어지며, 9월 18일 월요일 10시에 다음 일을 의논합니다. Dohyun은 1월 1일부터 함부르크 고객의 프로젝트를 이끕니다(인사과 Frau Schulz의 메일). 지어낸 것: 사람 이름(Frau Petersen, Herr Yilmaz, Herr Lorenz, Herr Jang, Herr Hakimi, Wilhelm Kessler, Selin Aydin, Thomas Lindemann, Herr Albrecht, Herr Brenner, Frau Keller, Herr Costa, Frau Wolf), Kessler Technik의 역사와 직원 수, 연수와 과정의 이름·값·날짜, 1과의 구인 광고, 복습 1의 대학 상담 메일, 3과의 나무 천 그루 기사, 5과의 라디오 인터뷰와 「Mein Semester in Deutschland」, 6과의 박물관 안내와 「Teilung und Einheit」 글, 7과의 라디오 방송 「Das Haus denkt mit」와 요양원 로봇 기사, 8과의 어학원 상담(B2 저녁반, 16주, 640유로), 복습 2의 학교 스마트폰 토론 글(Schule am Park), 단계 평가의 박물관의 밤(30곳 넘는 박물관, 12유로)·도서관 Sprachcafé·옛 공장 기사. 쓰기 전에 확인한 사실(2026.11.28): 재생 에너지는 2025년 전기 소비의 약 55~56퍼센트(본문에는 「절반 넘게」), 기후 중립 목표 2045년, 석탄 발전은 늦어도 2038년까지, 고속도로에 일반 속도 제한 없음, 2024년 Freiwilligensurvey에서 14세 이상의 36.7퍼센트가 봉사 활동(본문에는 「세 사람 가운데 한 사람 넘게」)이고 그 절반쯤이 Verein에서 활동, 소방대원의 대부분이 의용 소방대원, E-Rezept는 2024년 1월부터 처방약에 의무이고 2025년 말에 처방의 약 76퍼센트(본문에는 「대부분」), 유럽 연합의 인공 지능 법은 2024년 8월에 발효(2026년 7월에 일부 기한을 늦춤. 본문에는 법을 만들었다고만 적음). 확인하지 않고 알려진 대로 적은 것: 학사 6학기와 석사 4학기, 일부 주의 비유럽 학생 등록금, Meister 제도, 2023년 4월의 원전 가동 종료, 한국의 명함·술자리 예절, 독일의 학교 제도, 6과의 역사 날짜(1949년 두 나라, 1961년 8월 13일 장벽, 1989년 10월 9일 Leipzig 시위 7만 명, 1989년 11월 9일, 1990년 10월 3일, 장벽 사망자 적어도 140명, Paulskirche 1848년, Goethe 1749~1832년, 프랑크푸르트 새 옛 시가지 2018년), Mitarbeitergespräch의 관행, 독일어로 수업하는 대학 과정의 어학 시험(DSH, TestDaF). 음성으로 읽는 줄의 숫자(연도, 날짜, 시각)는 `say=`에 글자로 풀어 적었고, 6과의 연도는 화면에 숫자로 보입니다. KI, PDF, WLAN, DDR 같은 줄임말은 음성을 만들 때 소리를 들어서 확인해야 합니다.
- 「대학생 독일어」 B2.1에서 더한 설정(2026.12.03): 교재 속의 때는 2028/29 겨울 학기입니다(강의 기간 2028년 10월 16일 월요일부터 2029년 2월 16일 금요일까지, 오리엔테이션 주간 10월 9~13일). 중심 인물은 Jiu의 남동생 Junho Kim(25살)입니다. 부산에서 Soziologie를 공부하고(7학기) 9월 25일에 프랑크푸르트에 와서 한 학기 동안 교환 학생으로 지냅니다. B1 증명서가 있고 Sprachenzentrum의 B2 과정(화·목)을 듣습니다. Lena가 쓰던 방에서 Jiu와 같이 살고, 남매는 집에서 독일어로 말하기로 했습니다(Junho가 Jiu에게 하는 말의 번역에서는 '누나'라고 옮깁니다). Jiu는 Datenwerk에서 석사 논문을 쓰고 대학의 Buddy로 활동하며 봄에 B2 시험을 봅니다. Junho는 20 LP가 필요합니다. 강의 「Einführung in die Soziologie」와 튜토리움 6 LP(Prof. Dr. Martin Winkler, 월 10–12 c. t., 튜토리움은 금요일 오전, 튜터 Malte), 세미나 「Leben in der Großstadt」 5 LP(Dr. Katrin Hartmann, 수 14–16 c. t., Raum 2.14, 정원 30명, 발표 20분과 보고서 5쪽), 독일어 과정 4 LP, 영어 세미나 5 LP입니다. 과 친구는 Clara Jansen(21살, Kassel 출신, 3학기, 기숙사, BAföG, 도서관에서 주 8시간 일함, 서울 교환 학기를 바람)과 Tobias Ernst입니다. 그 밖에 International Office의 Frau Busch, Studienbüro의 Monika Thiel, Studierendenwerk 상담원 Frau Reuter, 도서관의 Herr Seidel, 장학 단체의 Dr. Ute Lorenz가 나옵니다. 학생끼리는 du, 강사와는 Sie(Herr Kim, Frau Jansen)로 말하고, 한국어 번역에서 학생은 서로 'Clara 씨', 'Junho 씨'입니다. 줄거리: 1과(10월) 등록과 수강 신청, 2과(10월 16일) 첫 강의 soziale Rolle과 필기, 3과 전공 글(Simmel), 4과(11월 15일) 세미나 토론과 발표 제안, 복습 1(11월 20일: 22일 세미나가 취소되고 24일 금요일 10–12시 Raum 1.02에서 대신 함. 강의 Sozialisation), 5과(12월 6일) 발표 「Allein wohnen in Deutschland und Südkorea」, 6과(1월. 17일 면담, 31일 보고서 제출) 도표 설명, 7과(1월 15~18일) 학비 상담과 장학금 지원, 8과(1월 29일~2월 11일) 스터디 모임과 Klausur 준비, 복습 2(2월 12일 Klausur 직후), 단계 평가(2월 14일 추천서 부탁, 3월 14일 장학금 합격 메일). Junho는 장학금을 받아 여름 학기에도 남고, 이야기는 B2.2로 이어집니다.
- B2.1에서 지어낸 것(2026.12.03): 인물과 수업 이름. 세미나 학생들의 설문(2028년 12월, 프랑크푸르트 대학생 200명: WG 34 %, 부모 집 26 %, 혼자 18 %, 기숙사 12 %, 배우자나 애인과 10 %. 방값은 WG 평균 640유로, 기숙사 390유로). Mainbrücken-Stipendium(Verein der Freunde der Universität Frankfurt, 열 명, 4월부터 9월까지 매달 350유로, 지원 마감 2월 15일, 결정은 3월 중순, 4월 20일에 장학생 모임). 도서관 보조 학생 자리(주 10시간, 시급 16유로, 4월부터 9월까지). Klausur의 규칙(2월 12일 10:15–11:45 Hörsaal 3, 신청 2월 5일까지, 취소 2월 8일까지, A 부분은 용어 10개, B 부분은 서술형 3개 가운데 2개, 90점 가운데 45점부터 합격, 진단서는 사흘 안에, 결과 3월 5일, 재시험 4월 9일, 외국인 학생은 허락을 받아 종이 사전을 씀). 학적과 메일의 날짜(Rückmeldung 3월 15일까지, 늦으면 3월 31일까지 수수료를 내고). 여름 학기 세미나 「Stadt und Migration」(목 10–12, 정원 25명). 글쓴이 Helen Dietrich(「Stadt der vielen」), Robert Ebert, Karin Vogler와 그들의 주장. 과제 예시의 Herr Dr. Pohl(「Märkte und Menschen」)과 세미나 「Nachhaltige Unternehmen」. Junho가 한국에서 받는 장학금이 3월에 끝난다는 것.
- B2.1을 쓰기 전에 확인한 사실(2026.12.03에 검색): 프랑크푸르트 대학의 2028/29 겨울 학기 강의 기간. 한 사람 가구의 비율은 독일 2005년 36,8 %, 2025년 42,1 %(Statistisches Bundesamt, 2026.06.24 발표), 한국 2000년 15,5 %, 2024년 36,1 %(통계청). WG 방 하나의 평균 값(Moses Mendelssohn Institut)은 2022/23 겨울 학기 435유로, 2023/24 472, 2024/25 489, 2025/26 505, 2026/27 510유로이고 2026/27에 München 850, Berlin과 Hamburg 650, Frankfurt 639유로. 외국인 유학생 수(Wissenschaft weltoffen)는 2022/23 겨울 학기 367.578, 2023/24 379.900, 2024/25 약 402.000(전체의 14 %, 인도가 가장 많음), 2025/26 약 426.200(약 6 % 증가). 2025/26 겨울 학기의 전체 대학생은 2.864.200명(연방 통계청). Deutschlandstipendium은 한 달 300유로(국적과 소득에 상관없음). EU 밖에서 온 학생은 한 해에 온종일 140일 또는 반나절 280일까지 일할 수 있고, 강의 기간에는 주 20시간까지. BAföG는 절반이 보조금, 절반이 무이자 대출(금액은 적지 않았습니다). 검색하지 않고 알고 있는 대로 쓴 것: Simmel 「Die Großstädte und das Geistesleben」(1903), Ruth Glass가 1964년에 쓴 gentrification, Dahrendorf의 Muss-, Soll-, Kann-Erwartungen, Sozialisation의 두 단계, 규범 위반에 대한 Durkheim의 설명, 부모의 학력과 대학 진학의 관계, 독일 대학의 성적(1,0부터 4,0까지 합격, 5,0은 불합격)과 시험 신청, 진단서의 관행, 수업료를 받는 주와 대학이 있다는 것. 해마다 바뀌는 값(WG 방값, 유학생 수, Deutschlandstipendium, 근로 한도)이 바뀌면 5과, 6과, 7과, 복습 2의 그 줄을 고치고, 음성을 만든 뒤라면 그 줄의 음성도 다시 만듭니다.
- 「대학생 독일어」 B2.2에서 더한 설정(2026.12.03): 교재 속의 때는 2029년 여름 학기입니다(강의 기간 2029년 4월 16일 월요일부터 7월 20일 금요일까지. 목요일 세미나는 5월 10일 Christi Himmelfahrt와 5월 31일 Fronleichnam에 쉽니다). Junho는 Mainbrücken-Stipendium을 받아 한 학기를 더 머뭅니다. 세미나 「Stadt und Migration」(Dr. Hartmann, 목 10–12 c. t., Raum 2.14, 5 LP, 정원 25명, 발표 15분과 과제물(Hausarbeit) 10쪽), 강의 「Methoden der empirischen Sozialforschung」(Prof. Winkler, 화요일), 외국인 학생을 위한 글쓰기 수업 Schreibwerkstatt(Sprachenzentrum, 수 16–18, 강사 Miriam Roth)를 듣습니다. Frau Hartmann의 면담 시간(Sprechstunde)은 화요일 13–14시 Raum 3.07, 한 사람에 15분쯤이고 연구소 사무실은 Frau Vogt(069 90009-214)가 맡습니다. 과제물은 8월 31일까지 파일로 Lernplattform에 내고, 참고 문헌은 여덟 편 이상(한국어 문헌은 두 편까지), 기한 연장은 진단서가 있을 때만 되고, 한 쪽짜리 계획서(Exposé)는 7월 5일까지 냅니다. 조원은 Junho, Clara, Tobias Ernst입니다. WG에는 Jiu, Junho, Felix가 삽니다. 줄거리: 1과(4월 19일) 첫 시간과 논증문 과제(2쪽, 5월 3일까지. „Sollten deutsche Großstädte Englisch als zweite Verwaltungssprache einführen?“), 2과(5월 22~23일) 조의 온라인 설문 「Erfahrungen internationaler Studierender mit Behörden in Frankfurt」의 방법과 결과 쓰기, 3과(5월 24일) 두 글을 인용하며 견주기(6월 7일까지), 4과(6월 4일 메일, 6월 14일 목요일 12시 면담) 과제물 주제 정하기(「Sprachliche Hürden internationaler Studierender im Kontakt mit Behörden. Eine Befragung in Frankfurt」. 설문에 면담 조사 여섯 건을 더함), 복습 1(6월 중순. Schreibwerkstatt 과제 „Sollten deutsche Hochschulen mehr Studiengänge auf Englisch anbieten?“, 6월 27일 12시까지), 5과(6월 20~21일) 물음(Fragestellung)과 개요와 서론, 6과(7월 3~10일) Milgram-Experiment, Stanford-Prison-Experiment, 면담 조사의 동의서(면담 20분, 녹음은 2029년 9월 30일까지 지움), 7과(7월 9~18일) Clara의 서울 교환 학기 확정, Junho의 인턴 지원(마감 7월 13일)과 면접(7월 18일). Jiu는 3월에 석사 논문을 냈고 7월 1일부터 Datenwerk의 정규 직원입니다(수습 여섯 달). 8과(7월 17일 장학생 여름 모임에서 Junho의 회고 발표, 7월 19일 마지막 세미나, 7월 20일 WG의 저녁), 복습 2(Tobias의 Exposé), 단계 평가(8월 31일 과제물 제출, 10월 중순 Frau Hartmann의 평가 메일: 1,7). Junho의 여름 일정: 면담 분석 8월 3일까지, 초고 8월 17일, 고쳐 쓰기 8월 27일, 제출 8월 31일. 인턴은 8월 6일부터 9월 14일까지입니다. Junho는 9월 말에 부산으로 돌아가 2월에 졸업하고, 프랑크푸르트의 Soziologie 석사 과정에 지원하려고 C1을 목표로 삼습니다. 이야기는 C1.1로 이어집니다.
- B2.2에서 지어낸 것(2026.12.03): 인물과 수업 이름. 조의 설문(온라인, 독일어와 영어, 12문항, 2029년 5월 6~20일, 164명이 시작하고 150명분을 분석, 31개 나라, 프랑크푸르트에 산 지 평균 14개월. 첫 방문 때 언어 때문에 어려웠음 72 %, 도와줄 사람과 같이 감 54 %, 영어로 상담받음 38 %, 영어 서식을 바람 66 %, 관청 일을 독일어로 혼자 해내고 싶음 84 %). 3과의 글 두 편(Helen Dietrich 「Stadt der vielen」 2024, 87쪽의 „Sprungbrett“. Paul Brenner 「Angekommen und geblieben」 2026, 「Stadt und Gesellschaft」 2호 31–48쪽, 35쪽의 „Das Sprungbrett wird für viele zur Sackgasse.“). 복습 1의 자료 두 편(Lea Brandt의 논평과 Prof. Jörg Albrecht의 독자 편지. 대학 신문 「Campusblick」 2029년 6월호). 인턴 자리(공익 연구소 Stadtlabor Rhein-Main의 프로젝트 「Ankommen in Frankfurt」, Dr. Anna Keller, 2029년 8월 6일부터 9월 14일까지, 주 20시간, 수요일은 쉼, 한 달 400유로, 인턴 증명서. 서류는 7월 말까지 Frau Simon에게). 장학 단체의 여름 모임(7월 17일, Dr. Ute Lorenz). Studienbüro의 메일(Monika Thiel: 9월 30일 자 Exmatrikulation, 성적표는 10월 중순, 책 반납은 9월 28일까지, 대학 계정은 석 달 더). 단계 평가의 Schreibwoche 안내(8월 20~24일)와 글 「Warum Behördenbriefe schwer zu verstehen sind」(Nora Hagen 「Amt und Sprache」). 6과 과제의 연구 사례(대학 도서관에 석 달 동안 카메라를 달고 학생들이 휴대폰을 얼마나 자주 집는지 본인 모르게 센 조사). 과제 예시: 1과 „Sollten Universitäten alle Vorlesungen aufzeichnen und online stellen?“, 2과 Sprachenzentrum 수강생 60명 설문, 3과 Sabine Köhler 「Viele Sprachen, eine Schule」(2025)와 Thomas Meier 「Deutsch zuerst」(2027), 4과·5과·복습 2 Herr Dr. Pohl의 세미나 「Nachhaltige Unternehmen」(면담 수요일 10–11시, 과제물 8쪽, 8월 15일까지, 주제는 대학 도시의 중고 가게, 80명 설문과 면담 세 건, 문헌 Berger 2026과 Hofmann 2027), 7과 Zweitblick(Frau Lang, 8월 6일부터 마케팅 인턴). 학번 7040691과 출판사 Mainufer Verlag.
- B2.2를 쓰기 전에 확인한 사실(2026.12.03에 검색): 프랑크푸르트 대학의 2029년 여름 학기 강의 기간(4월 16일~7월 20일). Milgram-Experiment(1961년 Yale에서 시작, 참가자는 학습과 기억 연구라고 들음, 첫 실험에서 40명 가운데 26명이 가장 높은 단계까지 감, 전기는 흐르지 않았음, 1963년 발표). Stanford-Prison-Experiment(1971년 8월, Philip Zimbardo, 학생 24명, 2주 예정이었으나 엿새 만에 중단. Thibault Le Texier가 옛 녹음과 기록을 살펴 간수 역 학생들이 거칠게 굴라는 말을 들었다고 밝혔고 Zimbardo는 이 비판을 받아들이지 않음. 대화에서는 「프랑스의 한 연구자」라고 하고 6과의 읽기 글에 이름을 적음). 최저 임금은 의무 인턴(Pflichtpraktikum)과 석 달까지의 자율 인턴에 적용되지 않음. EU 밖에서 온 학생의 자율 인턴은 140일 한도에 들어가고 의무 인턴과 대학의 학생 조교 일은 들어가지 않음. 「Ankunftsstadt」라는 개념은 저널리스트 Doug Saunders에게서 나옴(독일어판 2011). 영어를 둘째 행정 언어로 하자는 제안은 실제로 있었음(2015년 뒤셀도르프의 FDP, DIHK 부회장. 공무원 단체는 일이 늘어난다며 반대). 검색하지 않고 알고 있는 대로 쓴 것: 행정 절차법 23조 「Die Amtssprache ist deutsch」, 독일어로 수업하는 과정의 C1 수준 어학 증명(DSH, TestDaF, telc Deutsch C1 Hochschule), Milgram이 실험 뒤 참가자에게 물은 설문의 내용, 인용과 표절에 대한 대학의 관행(자필 확인서, 표절 검사 프로그램), 과제물의 짜임과 형식.
- 「대학생 독일어」 C1.1에서 더한 설정(2026.12.24): 교재 속의 때는 2029/30 겨울 학기입니다(강의 기간 2029년 10월 15일부터 2030년 2월 15일까지). Junho는 부산에서 마지막 학기를 보내며 프랑크푸르트 대학의 공개 강의 「Wissen in Bewegung」을 녹화로 듣고(월 18–20시), 토요일 한국 시각 17시에 Felix, Clara와 화상 읽기 모임을 합니다. Clara는 2월 말까지 서울에 있습니다(11월 3일에 부산에 다녀감). 강의: 10월 22일 Prof. Ines Falk(심리학, 잊어버림), 11월 5일 Prof. Henrik Sattler(언어학), 11월 19일 Prof. Winkler(늙어 가는 사회), 12월 3일 Prof. Carla Behrens(경제학, 컨테이너), 1월 14일 토론회 「KI im Studium」(사회 Dr. Hartmann, Prof. Nadia Rahimi, Prof. Winkler, 학생 대표 Levin Krause), 1월 28일 Prof. Jonas Weidner(플라세보). 3과에서 Junho는 시골 할머니(80세)를 찾아가고, 어머니가 다닌 초등학교는 카페가 되어 있습니다. Junho는 2030년 2월 22일에 졸업하고 Clara는 2월 28일에 귀국합니다. Junho는 3월 9일에 C1 시험을 보고 5월 31일까지 프랑크푸르트 석사 과정에 지원합니다.
- C1.1에서 지어낸 것: 글쓴이 Nele Brückner, Paula Seifert, Jan Moser, Dorothea Lenz, Katrin Osterloh, Tobias Rehm, Lukas Adler, Sophie Landgraf, Martin Eckel과 잡지 「Horizont」, 교수 Falk, Sattler, Behrens, Rahimi, Weidner, Yasemin Acar, 공개 강의 담당 Mira Hansen, 마을 Erlenroda(1.400명에서 780명, 1유로 집 10채에 신청 140건, 시장 Heike Vogel, Ralf Kunze), 시 급식의 지역 식품 논쟁(Verena Stolz와 Jens Obermeier, 아이 9.000명, 100킬로미터), 독자 편지의 Farhana Akter, 라디오의 Ilka Sommer와 Patrick Lenz, 낱말 외우기 연구(96명), 인공 지능이 지어낸 책 「Die Einsamkeit der Untermieter」(교재에서도 없는 책으로 나옵니다), 연구소의 KI 규칙과 석사 지원 안내.
- C1.1을 쓰기 전에 확인한 사실(2026.12.23에 검색): 프랑크푸르트 대학의 2029/30, 2030/31 겨울 학기와 2030 여름 학기 강의 기간. 합계 출산율은 독일 2024년 1,35, 2025년 1,32(유지 수준 2,07), 한국 2023년 0,72, 2024년 0,75, 2025년 0,80. 65세 이상은 독일 2025년 1.930만 명 약 23 %(1991년 15 %), 한국 2025년 20,7 %. 독일의 온실가스는 2025년 6억 4.900만 톤(1990년보다 48 % 적음). Roediger와 Karpicke 2006년 실험 1(5분 뒤 81 대 75, 이틀 뒤 54 대 68, 한 주 뒤 42 대 56 %). 검색하지 않고 알고 있는 대로 쓴 것: 출산율의 옛 값(1970–2020년), Bjork와 Dunlosky(2013), Mueller와 Oppenheimer(2014), Whorf, 러시아어 파랑 실험(2007), Kuuk Thaayorre, 65세 이상이 7 %에서 14 %로 늘어나는 데 독일 약 40년과 한국 약 18년, 사라지는 언어(약 7.000개), 제주어(유네스코 2010), Kōhanga Reo(1982), 컨테이너선 Ideal X(1956), Ricardo(1817), Ever Given(2021), Rana Plaza(2013), Eliza(1966), Searle(1980), 「stochastische Papageien」(2021), Holt-Lunstad(2010), Kaptchuk(2010), Ulrich(1984), Keller(2012), Simons와 Chabris(1999), Ward(2017), Darley와 Latané(1968), Philpot(2020), Wilson(2014).
- 「대학생 독일어」 C1.2에서 더한 설정(2026.12.24): 교재 속의 때는 2030/31 겨울 학기입니다(2030년 10월 14일부터 2031년 2월 14일까지). Junho는 프랑크푸르트의 석사 과정 첫 학기이고 WG에 Jiu, Felix와 삽니다. 석사 세미나 「Wissenschaft und Öffentlichkeit」(Dr. Hartmann, 목 14–16 c. t., Raum 2.14)에서 개요, 입장 글, 10분 발표, 토론 진행, 350낱말 논증문을 차례로 하고, 2031년 2월 6일 시립 도서관의 공개 저녁에서 이야기합니다. 과 친구는 Aylin과 Moritz입니다. Clara는 학사 마지막 해이고 학생 신문 「Campusblick」을 함께 만들며(편집부 Pia) Datenwerk에 지원합니다. Lena는 Leipzig에서 석사를 마치고 2030년 10월부터 프랑크푸르트에서 세포 생물학 박사 과정을 하며 Bornheim에 삽니다. Jiu는 2031년 3월부터 주 4일만 일하기로 합니다. 글쓰기 상담은 Frau Roth가 맡습니다. Junho는 4월부터 Hartmann의 학생 조교로 일합니다.
- C1.2에서 지어낸 것: 글쓴이 Karoline Weiss, Henning Baumann, Klara Brenner, Philipp Ott, Regine Althaus, Meral Aksoy, 익명 계정 「Klausurfuchs」와 댓글 214개, 독자 Nina Hoffer, 「첫 학기는 점수 없이」 제안(연구소 메일, 의견은 1월 10일까지), Quittenstraße의 원탁회의(서점 주인 Frau Sommerfeld, 수리 기사 Herr Brandl, 차 없는 거리 여섯 달 시험), 기숙사 주차장 논쟁(Frau Olsen, Herr Tietz). 검색하지 않고 알고 있는 대로 쓴 것: 탄소 발자국 계산기 광고(BP, 2004), Hans Jonas(1979), 90-9-1 규칙, Schweigespirale, Pariser(2011), 한국의 인터넷 실명제(2007–2012), 페이스북 실험(689.003명, 2012년 1월, PNAS 2014), Genschere(2012, 노벨상 2020), 청계천(2003–2005), 바르셀로나 Superblock과 Pontevedra, Keynes(1930), Frey와 Osborne(47 %), Arntz(9 %), Amartya Sen(2006), Runder Tisch(1989), 실향민 1.200만 명, 기본법 5조.
- 「직장인 독일어」 B2.1에서 더한 설정(2026.12.24): 교재 속의 때는 2029년 1월부터 7월입니다. Dohyun은 1월 1일부터 함부르크의 고객 Elbtee GmbH에 감지기 12개가 달린 포장 기계 KT 400을 들이는 프로젝트를 이끕니다(팀은 Markus, Elif, 새 동료 Tarek, 함부르크 사무소의 Wiebke Petersen). 줄거리: 1과(1월 8일) Tarek의 첫날, 2과 고객과 메일·전화, 3과(2월 말) 회의와 회의록, 4과(3월) 늦은 부품과 일정, 5과(4월 26일) 말차 가루가 7번 감지기에 앉아 기계가 여덟 시간 멈춤, 6과(6월) 멈춘 시간 도표(1월부터 14, 11, 9, 16, 3시간, 6월 2시간), 7과(6월) 근로 계약과 부업, 연락 안 받을 권리, 8과(7월) Markus와 Tarek의 다툼과 화해. 7월 2일에 Elbtee가 기계 세 대를 더 주문합니다(한 대는 10월 말, 두 대는 1월 말까지). 회사 규칙: 19시부터 7시까지는 전화와 메일에 답하지 않아도 됩니다(직원 대표 위원회 Herr Krämer). 부엌의 소방차 컵은 Markus 것이고, 생일인 사람이 케이크를 가져옵니다. Sora는 Farbraum의 계약이 2030년 3월 31일까지이고 주말에 의자를 고칩니다(인터넷에 처음 판 의자를 산 사람이 남편). Sora와 Frau Becker는 2028년 8월부터 du로 말합니다. Dohyun은 B2 시험을 겨울로 미룹니다.
- 「직장인 독일어」 B2.2에서 더한 설정(2026.12.24): 교재 속의 때는 2029년 9월부터 2030년 4월입니다. 1과(9월) Sora가 Offenbach의 가구 회사 Möbelwerk Ahrens(1958년부터, 45명, 인사 Marion Kilian, 사장 Herr Ahrens)에 지원해 2030년 4월 1일부터 주 30시간 일하기로 합니다. 2과(10월 18일) 고객의 날에 Dohyun이 발표합니다(숫자 14와 2, 카셀의 향신료 회사 Frau Nowak). 3과(11월 6일) Elbtee의 구매 책임자 Herr Voss와 기계 두 대 더, 5 % 할인, 3년 기본 계약을 협상합니다. 4과(11월 19~23일) 부산 협력사 출장: 부품이 2밀리미터 어긋난 까닭은 Markus가 보낸 옛 도면. 그 뒤로 도면은 두 사람이 확인합니다. 5과(2030년 1월) 부산의 메일을 거꾸로 읽은 오해와 초록·노랑·빨강 답장 규칙, 새 부서 소문. 6과(2월) 회의록을 써 주는 도구 「Protokoll-Assistent」와 네 가지 규칙(통계 없음, 모두의 동의, 이레 뒤 삭제, 사람이 먼저 읽기). 7과(3월) 연간 면담: Frau Hoffmann이 Dohyun에게 새 부서를 맡기고(12월에 먼저 물은 Markus는 거절), Tarek은 9월부터 Industriemeister 과정에 다니기로 합니다. 8과(3월 29일, 4월 1일) Dohyun의 Goethe B2 합격, Sora의 첫 출근, 새 부서의 첫 모임. 단계 평가는 4월 26일입니다(Tarek이 4월 24일 직원 대표 선거에서 당선, Elbtee의 기계 여섯 대가 모두 돌아감, Herr Behnke는 연말에 퇴직).
- 「직장인 독일어」 과제의 예시 학습자는 Minji Choi입니다. 2029년 1월 8일부터 1년 동안 Offenbach의 조명 회사 Sonnfeld Leuchten GmbH(60명, 경영 Frau Wolters, 인사 Herr Fiedler, 동료 Petra Lang과 Jonas Neumann, 창고 Herr Lindemann, 램프 Nora, 유리 회사 Kowalski Glas, 고객 Hotel Lindenhof의 Frau Reuter와 Stadtbibliothek Hanau의 Thomas Seidel)의 구매부에서 일하고, 2030년 2월 1일부터 Kessler Technik의 구매부에서 일합니다(구매 책임자 Frau Lohmann). B2.2 복습 2의 이력서 예시는 물류 일을 하는 Jiwoo Lim의 것입니다(Spedition Hartwig, Hanbada Logistics, Mainbogen Logistik).
- 「직장인 독일어」에서 지어낸 것: 위의 회사, 사람, 수치(멈춘 시간, 봉지 수, 값, 할인율, 출동 횟수, 설문)와 「Fünf nach neun」 팟캐스트, 시민 대학의 한국어 과정(5월 13~17일, 240유로), Industriemeister 과정의 값(5.600유로), 프로그램 「Angebotshelfer」와 그 수치. 쓰기 전에 확인한 사실(2026.12.23–24에 검색): OECD 연간 노동 시간 2025년(한국 1.833, 독일 1.332, 평균 1.736), 근로 시간법의 하루 8시간과 10시간, 급여 투명성 지침(독일 법은 2027년 초 예정), 기한부 계약과 병가 진단서의 법 개정은 아직 법이 아니어서 한도를 적지 않음, 헤센의 교육 휴가(한 해 닷새, 여섯 달 근무 뒤, 6주 전까지 알림. 지금 법은 2029년 12월 31일까지여서 교재 속의 2030년에는 달라질 수 있음). 검색하지 않고 알고 있는 대로 쓴 것: 직원 대표 위원회의 선거(4년마다 3–5월, 16세부터 투표, 18세와 여섯 달부터 후보, 직원 101–200명이면 7명), 지켜볼 수 있는 기술을 들일 때의 공동 결정, 몰래 녹음하면 처벌, 하루 일과 사이의 11시간 휴식, 근무 평가서의 표현, 마이스터 자격, 이력서 관행, 2030년 설날(2월 3일).
- Kessler Technik 인사과의 Frau Schulz는 이름이 Sabine Schulz입니다. A1.1 1과의 음성에도 이 이름이 나옵니다. B1.2의 메일 두 곳에는 Anke로 적혀 있던 것을 2026.12.24에 Sabine으로 맞췄습니다.
- 바뀔 수 있는 사실은 쓰기 전에 확인했습니다(2026.11.26): RMV 프랑크푸르트 Einzelfahrkarte 어른 3,80유로, 어린이 1,55유로. U4는 Bockenheimer Warte, Festhalle/Messe, Hauptbahnhof, Willy-Brandt-Platz, Dom/Römer, Konstablerwache 순서로 서고, Zoo 역은 Konstablerwache 다음 역으로 U6와 U7이 섭니다. Deutschlandticket은 값이 해마다 바뀌어서 값을 적지 않았습니다. 요금이 바뀌면 A1.2 1과의 대화 B, 듣기 문제, 받아쓰기를 고치고 그 줄의 음성을 다시 만듭니다.
- Kessler Technik은 지어낸 회사입니다. 주소는 견본 주소 Musterstraße 12, 60487 Frankfurt am Main, 전화번호는 드라마용 번호(0176 040690xx, 069 90009-xxx), 이메일은 example.com과 example.org를 씁니다.
- 과제의 예시 답에 나오는 학습자는 Minji Choi(대구 출신, 프랑크푸르트 거주)입니다.
- du로 나눈 어른들의 대화도 한국어 뜻은 '해요'로 옮깁니다. 까닭은 1과의 「Leben in Deutschland」에 적었습니다.
- 이름과 설정을 바꾸면 지금까지 쓴 과의 원고와 그림 설명(`tools/lektion.py`의 `WHO`)을 함께 고치고, 바뀐 줄의 음성을 다시 만듭니다.

## 학원 자료와 맞춰 본 것

### Syntalab

과마다 그 과의 문법을 다루는 Syntalab Lektion 번호를 `syn` 에 적었고, 목차에서 번호를 누르면 그 Lektion(`grammatik/#/L05`)이 열립니다. 번호는 Syntalab 각 Lektion의 본문에서 그 문법 항목을 찾아 확인하고 붙였습니다. Syntalab에 없는 항목(Alphabet, Nomen-Verb-Verbindungen, 필기 약어, Gesprächsstrategien, Ausklammerung, 수치 변화를 말하는 steigen um · sinken auf)에는 번호가 없습니다.

### SODA GRAMMATIK KURS (문법 과정 16 Lektion)

문법 과정은 문법 체계를 먼저 배우는 과정이고 이 교재는 상황 순서로 가므로, 순서가 그대로 겹치지는 않습니다. 문법 과정 수강생이 함께 쓸 때 볼 자리는 아래와 같습니다.

| 문법 과정 | 이 교재에서 다루는 과 |
|---|---|
| 01 명사 · 관사 · 격 | A1.1 3–4과, A1.2 5과, B1.1 7과 |
| 02 인칭대명사 | A1.1 1과, A1.2 5과, A2.2 4과 |
| 03 현재형 동사변화 | A1.1 1–3과, 5과 |
| 04 어순 · 의문문 · 수사 | A1.1 1–2과, 5–6과, A1.2 1과, 3과, 6과 |
| 05 소유관사 | A1.1 2–4과, A1.2 3과 |
| 06 전치사와 격 | A1.2 1–2과, 6과, A2.1 1과, A2.2 1과, B1.1 7과 |
| 07 형용사 · Teil 1 | A2.1 6과, A2.2 1과, B1.1 6과 |
| 08 비교급 · 최상급 | A2.1 6과, B1.1 6과 |
| 09 화법조동사 · 분리동사 | A1.1 4–6과, A1.2 3과 |
| 10 현재완료 | A1.2 4과, A2.1 2과 |
| 11 과거 · 과거완료 | A1.2 4과, A2.1 2과, B1.1 3과, B1.2 1과, 6과 |
| 12 재귀동사 · 비인칭 | A1.2 2과, A2.1 3과, A2.2 3과, B1.1 8과 |
| 13 접속사 · 종속절 | A1.2 6과, A2.1 3–5과, A2.2 2과, 6과, B1.1 1과, 3–4과, B1.2 1–2과, 4과, 7–8과 |
| 14 관계문 · 분사 | A2.2 5과, B1.1 2과, B1.2 4과, 6과 |
| 15 수동태 | A2.2 6과, B1.1 5과, B1.2 3과 |
| 16 접속법 | A2.1 3–4과, A2.2 4과, B1.1 2과, 4과, B1.2 5과, B2 단계의 간접화법(대학생 B2.1 4과, B2.2 3과, 직장인 B2.1 3과) |

문법 과정 4과에는 명령형, 시각, 날짜가, 5과에는 kein과 nicht가, 6과에는 2격 전치사와 n-변화가, 12과에는 전치사와 함께 쓰는 동사가, 13과에는 zu 부정형이, 16과에는 접속법 I이 함께 들어 있어서 그 내용을 다루는 과도 같이 적었습니다. 미래형(문법 과정 11과 참고, 교재 A2.2 2과와 B1.2 2과), lassen(문법 과정 9과, 교재 B1.2 3과), Modalpartikeln(문법 과정 4과, 교재 B1.2 8과)은 문법 과정에서 짧게만 나옵니다.

### 학원 A2 · B1 과정 챕터

A2와 B1 단계의 주제는 학원 과정 챕터와 짝이 되도록 골랐습니다. 2026년 11월 23일에 저장소에서 확인한 챕터 수는 A2 16개, B1 20개, B2 20개입니다. 교재의 과 수(A2 12과, B1 16과)와 같지 않으므로 한 과에 챕터 둘이 붙는 곳이 있습니다.

| 교재 | 학원 A2 과정 챕터 |
|---|---|
| A2.1 1과 Wohnen und Nachbarn | 1 Meine Wohnung, meine Stadt |
| A2.1 2과 Wie war’s? | 2 Am Wochenende war es toll!, 6 Meine Kindheit |
| A2.1 3과 Gute Besserung! | 3 Gute Besserung!, 14 Im Notfall |
| A2.1 4과 Auf dem Amt | 12 Auf dem Amt |
| A2.1 5과 Zu Gast | 5 Eine Einladung zum Geburtstag, 9 Essen und Kochen |
| A2.1 6과 Einkaufen und Reklamieren | 4 Das steht dir gut! |
| A2.2 1과 Unterwegs | 10 Unterwegs in der Stadt, 16 Wandern in den Bergen |
| A2.2 3과 Kontakt halten | 7 Ich interessiere mich für… |
| A2.2 4과 Geld und Verträge | 13 Auf der Bank und auf der Post |
| A2.2 5과 Freizeit und Vereine | 7 Ich interessiere mich für…, 15 Im Tierheim |
| A2.2 6과 Leben in Deutschland | 8 Leben in Deutschland |

짝이 없는 것: 교재 A2.2 2과 Arbeit und Ausbildung, 과정 챕터 11 Wetter und Jahreszeiten(날씨는 교재 A1.2 6과에서 다룹니다).

| 교재 | 학원 B1 과정 챕터 |
|---|---|
| B1.1 1과 Sprachen lernen | 1 Warum lernen Sie Deutsch? |
| B1.1 2과 Zusammen leben | 3 Zusammen leben, 6 Generationen im Wandel |
| B1.1 3과 Medien und Nachrichten | 2 Medien im Alltag |
| B1.1 4과 Gesund bleiben | 4 Gesund leben — aber wie? |
| B1.1 5과 Arbeitswelt | 5 Arbeitswelt im Wandel |
| B1.1 6과 Stadt und Land | 7 Stadt oder Land? |
| B1.1 7과 Konsum und Geld | 10 Konsum und Werbung, 19 Reparieren statt wegwerfen |
| B1.1 8과 Freundschaft und Beziehungen | 15 Zweihundert Stunden bis zur Freundschaft |
| B1.2 1과 Bewerbung | 20 Ausbildung oder Studium? |
| B1.2 2과 Studium und Weiterbildung | 14 Studium und Uni-Alltag, 20 Ausbildung oder Studium? |
| B1.2 3과 Umwelt | 8 Umwelt und Nachhaltigkeit |
| B1.2 4과 Engagement | 9 Ehrenamt und Engagement |
| B1.2 5과 Reisen und Kulturen | 13 Reisen — Erwartung und Wirklichkeit |
| B1.2 6과 Geschichte | 17 Rätsel im Museum, 18 Der Mauerfall |
| B1.2 7과 Technik und Zukunft | 12 Meine Zukunft |
| B1.2 8과 Ziele und Wege | 11 Was macht uns glücklich?, 12 Meine Zukunft |

짝이 없는 것: 과정 챕터 16 Ungewöhnliche Hobbys.

B2는 학원 과정 챕터가 사회 주제 토론이고 이 교재의 B2는 직장과 대학의 상황이라 짝을 짓지 않았습니다.

## 폴더

```
erwachsene/tools/inhalt.json   교재 세 권(books), 단계(levels), 과의 순서(aufbau), 과마다 함께 들어 있는 것(extras)
erwachsene/tools/build.py      목차 빌드: basis/index.html, studium/index.html, beruf/index.html, 세 폴더의 manifest.webmanifest
erwachsene/tools/shell.html    목차 화면 틀 (청소년 교재 목차와 같은 모양, 교재마다 색만 다름)
erwachsene/tools/icons.py      앱 아이콘 만들기: basis/icons/, studium/icons/, beruf/icons/
erwachsene/tools/status.json   공개 여부(public), 음성을 아직 만들지 않은 단계(ohne_audio), 그림을 아직 만들지 않은 단계(ohne_bild), 공개한 교재 안의 비공개 단계(zu)
erwachsene/tools/blocks/       다크 모드 스위치, 홈 버튼, 글자 크기 버튼(soda-fz.html), 「홈 화면에 앱 추가」 공통 조각
erwachsene/tools/lektion.py    과 화면 도구: check, prompts, img, site, tts, cut
erwachsene/tools/ton.py        음성 도구: holen(내려받기), pruefen(받아써서 원고와 견주기)
erwachsene/tools/training.json   과마다 새로 하는 훈련 [종류, 번호, 독일어 제목, 한국어 제목, 분]. 손으로 고쳐도 됩니다
erwachsene/tools/page.html     과 화면 틀
erwachsene/tools/src/          과 원고 (단계 폴더/과 번호.txt)와 쓰는 법 README.md
erwachsene/tools/tts/          그림 설명 묶음(*.prompts.json)과 음성 목록(이름.plan.json, 이름_목소리_번호.json)
erwachsene/tools/open.json     본문이 있는 과 목록 (site 가 씁니다. 목차 빌드가 읽어서 링크를 겁니다)
erwachsene/lektion.css, lektion.js   과 화면의 모양과 동작 (세 교재가 함께 씁니다). 글자 크기는 font-size:calc(17px*var(--fz)) 처럼 적습니다 (저장소 README 「글자 크기(교재)」)
erwachsene/img/                과 그림: 단계/과/szene.webp(장면), c1.webp …(낱말 그림), c/(인물 얼굴), titel/<교재>.webp(목차 표지 그림 1200×900, 그림 설명은 inhalt.json books 의 bildalt). 폭 700px 이상인 화면에서는 장면 그림을 높이 600px까지만 그립니다(lektion.css 의 `.szene img{max-height:600px;object-fit:contain}`. 세로로 긴 그림이 화면을 넘지 않게 함)
저장소 SODA-Lehrwerk-AUDIO 의 erwachsene/   과 음성(mp3, 한 줄에 파일 하나, 406MB. 2026.12.25에 이 저장소에서 옮겼습니다. 그날 더한 네 단계는 24 kHz 가변 비트율, 그전 단계는 44.1 kHz 64 kbit/s). 받는 곳과 주소는 tools/ton_ort.py
basis/, studium/, beruf/       빌드 결과 (index.html, manifest.webmanifest, icons/, 단계/과/index.html)
```

## inhalt.json

- `books`: 교재마다 이름, 소개 글, 표지 그림 설명(`bildalt`. 그림 파일은 `erwachsene/img/titel/<id>.webp`), 색(`farbe`), 그 교재에 든 단계의 `id` 목록(`levels`), 앞뒤 교재를 알리는 글과 링크(`weiter`). 한 교재에는 `art` 가 같은 단계만 넣고, 단계마다 교재가 하나씩 있어야 합니다(`build.py` 가 검사합니다)
- `levels`: 단계마다 `id`, `code`(A1.1), `art`(`g` 공통, `s` 대학생, `b` 직장인), 이름(`de`, `ko`), 소개(`lead`), 마치면 할 수 있는 일 세 가지(`kann`), 읽고 쓰는 글(`text`), 독일 생활과 제도(`leben`), 함께 쓰는 앱(`apps`), 마친 뒤 연결(`nach`), 과 목록(`items`)
- 과(`t: l`): 제목(`de`), 주제(`ko`), 목표(`ziel`), 문법(`gr`), Syntalab Lektion 번호(`syn`), 과제. 공통 과정은 `as`(대학 과제)와 `ab`(직장 과제), B2부터는 `auf` 하나
- 복습(`t: w`)과 단계 평가(`t: t`): 제목과 설명(`txt`)

## 고칠 때

1. `tools/inhalt.json` 을 고칩니다.
2. `ERWACHSENE_DATE=그날 날짜 python3 erwachsene/tools/build.py` 를 실행합니다. 세 목차를 다시 만들고 끝에 `tools/seo.py` 를 부릅니다.
3. 단계 수나 색을 바꿨으면 `python3 erwachsene/tools/icons.py` 로 아이콘도 다시 만듭니다.

## 공개할 때

`tools/status.json` 의 `public` 은 `true`/`false`(세 권 모두) 또는 공개한 교재 폴더 목록입니다. 지금은 `["basis", "studium", "beruf"]` 로 세 권이 모두 공개입니다(2026.12.25). 공개는 교재 단위이고, 공개한 교재 안에서 아직 보이지 않게 할 단계는 `zu` 에 적습니다(아래 「공개한 교재의 단계 하나를 비공개로 둘 때」). 교재를 새로 공개하거나 내렸다가 다시 올릴 때는 아래 순서대로 합니다. 「직장인 독일어」도 이 순서로 공개했습니다.

1. 공개할 교재 폴더를 `public` 목록에 더합니다.
2. `python3 erwachsene/tools/lektion.py site` 와 목차 빌드(`ERWACHSENE_DATE=그날 날짜 python3 erwachsene/tools/build.py`)를 다시 실행합니다. 그 교재의 목차와 과 화면에서 noindex 가 빠지고, `tools/seo.py` 가 목차에 검색 태그를 넣고 사이트맵에 목차 주소를 넣습니다. 공개한 교재의 과 화면 주소(`tools/open.json` 에 적힌 것. 지금은 basis 58개, studium 40개, beruf 22개)도 사이트맵에 들어갑니다. 날짜만 바뀐 다른 교재의 목차는 `git show HEAD:basis/index.html > basis/index.html` 처럼 되돌립니다.
3. 루트 `index.html` 의 그 교재 칸을 `<a class="tile" href="beruf/" data-upd="공개한 날">` 처럼 링크로 바꾸고(날짜는 `2026.12.24` 모양, 그날부터 3일 동안 NEW가 붙음), 「작업 중」을 지우고 끝에 화살표(`.go`)를 넣습니다(어린이·청소년·성인·대학생 칸과 같은 모양).
4. `notices.json` 에 공지를 올립니다.
5. 검색(`suche/app.js`)은 `assets/lern/core.js` 의 `APPS` 에 적힌 자료를 모두 찾아 줍니다. 비공개 교재를 검색에서 빼려면 `L.APPS.forEach` 의 첫 줄에 `if (a[0] === '폴더') return;` 을 더하고 `python3 tools/lern_build.py stamp` 를 실행합니다. 공개할 때는 그 조건을 지우고 같은 명령을 실행합니다(「직장인 독일어」의 조건은 2026.12.25에 지웠습니다).

공개한 교재의 목차에는 비공개 교재로 가는 링크가 나오지 않습니다(2026.12.24. 그전에는 「성인 독일어」와 「대학생 독일어」의 목차에 「직장인 독일어 목차 보기」 링크가 있어서, 본문을 올린 뒤에는 비공개 교재로 들어갈 수 있었습니다). `build.py` 가 `public` 을 보고 링크를 빼고, 글에 그 교재 이름이 나오면 「아직 준비 중이에요」를 붙입니다. B1.2 단계 평가의 안내 문장도 원고의 `zu beruf:` 줄로 같이 바뀝니다. 공개하면 모두 저절로 돌아옵니다.

비공개로 돌리려면 목록에서 빼고 2를 다시 실행한 뒤, 루트 칸을 `<div class="tile soon" aria-disabled="true">` 와 `<span class="st">작업 중</span>` 으로 되돌리고(링크와 화살표를 지움), 검색에서 뺍니다(5).

### 공개한 교재의 단계 하나를 비공개로 둘 때 (2026.12.24)

`tools/status.json` 의 `zu` 에 단계 id를 적습니다(예: `["s-c1-1", "s-c1-2"]`. 지금은 비어 있습니다). 그 단계의 화면은 만들어지지만 noindex가 들어가고, 목차에는 「이 단계의 본문은 준비 중이에요」가 나오며 링크가 걸리지 않습니다. 앞 단계의 단계 평가에서도 그 단계로 넘어가지 않고, 사이트맵에도 들어가지 않습니다(`open.json` 의 `open` 이 아니라 `zu` 에 적힙니다). 주소를 직접 열면 볼 수 있으므로 원고를 검토할 때 씁니다(`studium/c1-1/1/`, `studium/c1-2/1/`. 화면끼리는 「다음」으로 이어집니다).

C1.1과 C1.2는 2026.12.24 새벽에 음성 없이 잠깐 공개됐다가 같은 날 내렸고, 음성을 만든 뒤 2026.12.25에 다시 공개했습니다. 비공개 단계를 공개하는 차례:

1. `ohne_audio` 와 `zu` 에서 그 단계를 뺍니다.
2. `python3 erwachsene/tools/lektion.py site` 와 목차 빌드를 실행합니다. 목차 링크, 「본문은 …까지 올라와 있어요」, 사이트맵, B2.2 단계 평가의 「C1.1의 과는 아직 준비 중이에요」(원고의 `zu s-c1-1:` 줄)가 저절로 바뀝니다.
3. 루트 `index.html` 의 그 교재 칸 날짜(`data-upd`)를 그날로 고치고 `notices.json` 에 공지를 올립니다.

과 화면 틀(`tools/page.html`)과 목차 틀(`tools/shell.html`)에는 GoatCounter 줄(`#soda-analytics`) 바로 아래에 접속자 카운터(`#soda-presence`)가 들어 있습니다. 2026.12.06에 카운터를 화면에만 넣고 틀에는 넣지 않아서 다시 만들 때 빠졌던 것을 2026.12.07에 틀에도 넣었습니다(`jugend/tools/`, `kinder/tools/` 의 틀도 같이 고침).

## 본문

과 화면 도구는 청소년 교재의 `jugend/tools/lektion.py`에서 갈라 나왔습니다. 원고 하나(`tools/src/a1-1/1.txt`)가 화면 하나(`basis/a1-1/1/`)가 됩니다. 화면은 그 단계가 든 교재의 폴더에 만들어집니다. 공통 과정의 원고에서 `--S`로 시작하는 블록은 대학 과제, `--B`로 시작하는 블록은 직장 과제입니다. 화면에는 둘 다 들어가고 고른 쪽만 보입니다(아래 「과제 고르기」). 원고 쓰는 법은 `tools/src/README.md`에 있습니다.

청소년 교재와 다른 점:

- 여섯 순서의 이름이 Ziel, Hören, Wortschatz, Grammatik, Lesen und Training, Aufgabe입니다.
- Ziel에서 이 과에서 해낼 일, 문법, 과제를 먼저 보여 줍니다(`inhalt.json`의 `ziel`, `gr`, `as`/`ab`). 공통 과정은 두 과제를 모두 적고, 과제를 고른 뒤에는 고른 쪽만 보입니다.
- 문법은 규칙과 표를 바로 보여 주고 확인 물음을 뒤에 둡니다.
- 읽기 글에 서식(`formular`), 메일(`mail`), 명함(`karte`)이 있습니다. 도표(`balken` 가로 막대, `saeulen` 세로 막대, `kurve` 꺾은선)도 있습니다(2026.12.03, 「대학생 독일어」 B2.1의 6과와 복습 2에서 씀). C1에는 단락 번호와 낱말 풀이, 접어 둔 단락 요약이 있는 긴 글(`artikel`)이 있고, 글의 짜임이나 일의 차례를 화살표로 잇는 짜임표(`schema`)도 있습니다(2026.12.24).
- Lesen und Training 끝에 그 과의 Syntalab Lektion과 Vokalab으로 가는 「Mehr üben」 상자가 붙습니다(`inhalt.json`의 `syn`).
- 문화 상자의 이름은 「Leben in Deutschland」입니다.
- 공부 기록은 교재마다 따로 남습니다(이 브라우저의 `soda-basis-v1`, `soda-studium-v1`, `soda-beruf-v1`). 공통 과정은 한 권이므로 기록도 하나입니다. 낱말마다의 복습 단계는 같은 기록의 `b`에 남습니다(2027.01.02).
- 과마다 더 알아 둘 낱말(Mehr Wörter), 모든 낱말의 단어 확인, 훈련표(Trainingsplan), 도달 확인(Bereit?)이 있고, 교재마다 낱말 복습 화면 `woerter/`가 있습니다. 청소년 교재와 같습니다(2027.01.02, 저장소 README 「교재의 낱말 확인 · 훈련표 · 도달 확인」).

### 과제 고르기 (공통 과정)

- 과제 구역(Aufgabe)의 `--S`, `--B` 블록은 `<div class="nur" data-nur="S">`, `<div class="nur" data-nur="B">` 로 감싸서 둘 다 화면에 넣습니다. 첫 블록 앞에 「과제 고르기」 상자(`.wahl`, 단추 「대학 과제」「직장 과제」)가 놓입니다. Ziel의 과제 줄도 두 줄(`data-nur`)입니다.
- 고르기 전에는 두 과제 블록이 모두 감춰지고 상자만 보입니다. 고르면 `<html data-spur="S">` 또는 `B` 가 붙고 다른 쪽 블록이 감춰집니다. 상자는 작은 한 줄로 줄어들고 언제든 바꿀 수 있습니다.
- 고른 것은 `soda-basis-v1` 의 `o.sp`(`S` 대학, `B` 직장)에 남아 다음 과에서도 이어집니다. 학습 포탈에 로그인한 학생은 다른 기기에서도 이어집니다(`sync.js`).
- 자바스크립트가 꺼져 있으면 상자를 감추고 두 과제를 이름표와 함께 모두 보여 줍니다.
- 공통 과정이 두 교재에 따로 있던 때(2026.11.26까지)의 기록 `soda-studium-v1`, `soda-beruf-v1` 은, `soda-basis-v1` 이 아직 없을 때 과 화면이 한 번 옮겨 옵니다(`lektion.js` 의 `alt()`: 과마다 더 나중 기록, 과제는 마지막에 공부하던 교재 쪽). 옛 기록은 지우지 않습니다. 목차는 옮기기 전에도 옛 기록을 읽어서 마친 과를 표시합니다.
- 쓰기(`schreiben`)와 내 이야기(`ich`, `projekt`) 블록은 저장 이름이 블록 제목에서 나옵니다. 두 과제가 한 화면에 함께 들어가므로 한 과 안에서 제목이 같으면 쓴 글이 서로 겹칩니다. `check` 가 겹치는 제목을 걸러 냅니다.

### 과를 더 만들 때

1. `tools/src/단계/번호.txt` 를 씁니다. 글의 문장과 단어는 [교재 지문 난도 기준](../tools/niveau/README.md)에 맞추고 `python3 tools/niveau/niveau.py erwachsene/tools/src/단계/번호.txt` 로 잽니다. `python3 erwachsene/tools/lektion.py check` 가 문제 0이어야 합니다.
2. 그림: `python3 erwachsene/tools/lektion.py prompts 이름 단계` 가 그림 설명 묶음(`tools/tts/이름.prompts.json`)을 만듭니다. ElevenLabs flow(Recraft 4.1 Flash, 비율은 묶음의 `ratio`)에서 그려 `단계_번호_szene.webp`, `단계_번호_karten1.webp` 같은 이름으로 한 폴더에 내려받고 `python3 erwachsene/tools/lektion.py img 폴더` 로 잘라 넣습니다. 2026.11.28까지는 flow `IvbXhqxUBYBb6uxNB2VD` 를 썼습니다(한 장 48.48크레딧). 2026.12.03부터 연결된 ElevenLabs 계정은 다른 워크스페이스여서 그 flow가 열리지 않습니다. 그래서 `6r2GYN9HYFCTKZhtLQvy`(「SODA Lehrwerk Bild (Recraft 4.1 Flash)」, 그림 노드 9개)를 새로 만들었습니다(한 장 48크레딧이 청구됐습니다). 인물 얼굴은 `cast_1`, `cast_2`, `cast_3` 세 장에서 잘랐습니다. 고른 화면에 나오는 사람의 얼굴 그림(`img/c/이름.webp`)이 없으면 `prompts` 가 그 인물 묶음의 설명(`cast_N`: 머리와 어깨를 한 줄로)도 함께 적습니다(2026.12.03). 한 그림 설명(`bild:`)에 같은 이름이 두 번 나오면 두 번째부터는 생김새 전체가 아니라 짧은 말(`WHO_KURZ`. 예: the man in the hooded jacket)이 들어갑니다. 생김새를 두 번 적으면 같은 사람이 둘 그려지기 때문입니다(2026.12.03).
3. `python3 erwachsene/tools/lektion.py site` 가 과 화면을 만들고 `tools/open.json` 을 고칩니다. 그림이 하나라도 빠지면 그 과는 열리지 않습니다. 다만 그 단계 id가 `status.json` 의 `ohne_bild` 에 있으면 그림 없이 열립니다(Ziel의 장면 그림 자리가 비고, 목차의 그 단계에 「음성과 그림은 준비 중이에요. 지금은 글로 공부할 수 있어요.」가 나옵니다. 2026.12.03).
4. `ERWACHSENE_DATE=그날 날짜 python3 erwachsene/tools/build.py` 로 목차를 다시 만듭니다. 본문이 있는 과에 링크와 「시작하기」 단추가 생깁니다. 표지 아래의 안내는 열린 화면에 따라 바뀝니다. 교재의 모든 단계가 다 열리면 「본문은 A1.1부터 B1.2까지 과 40개가 모두 올라와 있어요.」가 됩니다(2026.11.28).

복습(Wiederholung)과 단계 평가(Stufentest)도 같은 방법으로 만듭니다. 원고 이름은 `w1.txt`, `w2.txt`, `t.txt` 이고 화면은 `basis/a1-1/wiederholung-1/`, `basis/a1-1/stufentest/` 에 생깁니다. 이 화면에는 그림이 없고, 앞 과에 음성이 있는 문장은 그 음성을 그대로 씁니다.

`img` 에 주는 폴더는 그때 받은 그림만 든 새 폴더여야 합니다. 예전 그림이 남아 있는 폴더를 주면 이미 올린 그림을 예전 것으로 덮어씁니다(2026.11.28에 A1.1 3과와 4과의 그림이 그렇게 바뀌어서 git에서 되돌렸습니다).

2026.11.24에 다섯 과의 그림 15장을 만들었습니다(장면 5, 낱말 그림 묶음 6, 인물 2, 다시 그린 것 2). 4과의 Brötchen 그림은 생성된 그림이 달걀처럼 보여서 칼집을 직접 그려 넣었습니다.

2026.11.26에 그다음 다섯 과의 그림 15장을 만들었습니다(장면 5, 낱말 그림 묶음 8, 다시 그린 것 2). 사람 얼굴에 눈, 코, 입이 없거나 뒷모습으로 나온 낱말 그림은 다시 그렸습니다(A1.2 4과의 묶음 전체, A1.2 1과의 Bahnhof, U-Bahn, Fahrrad, Fahrkarte). 낱말 그림 하나만 바꿀 때는 `단계_번호_c번호.webp` 로 저장해서 `img` 에 주면 그 그림만 바뀝니다. 사람이 나오는 그림 설명에는 `face with clearly drawn eyes, nose and mouth` 를 적습니다. A1.1 6과의 Praxis 그림은 책상 위 물건에 깨진 글자가 있어서 그 글자만 지웠습니다.

2026.11.28에 만든 그림 가운데 손본 것입니다. B1.1: 낱말 그림 일곱 장을 낱장으로 다시 그렸습니다(1과 Untertitel, 2과 sich streiten, 3과 Zeitschrift 두 번, 4과 Überstunde, 7과 Zähler와 aufbewahren). 상자에 적힌 글자를 지우고, 배경이 옅게 물든 그림은 배경을 희게 하고, 그림이 가장자리에 닿은 장면 두 장(5과, 7과)에는 여백을 더했습니다. B1.2: 그림은 27장입니다(장면 8, 낱말 그림 묶음 16, 낱장 3). 낱장으로 다시 그린 것은 1과의 teamfähig, belastbar(사람의 몸이 살색으로만 칠해져 나옴)와 5과의 verwirrt(뒷모습으로 나옴)입니다. 1과 Absage의 빨간 더하기 표는 X로 고쳐 그렸고, 2과 sich einschreiben의 모니터와 이름판에 있던 글자, Meister의 증서에 있던 글자 흉내는 지웠습니다. 5과의 둘째 묶음은 윗줄의 Stäbchen과 Klimaanlage가 설명과 다른 순서로 나와서 두 칸을 맞바꿨고, 첫째 묶음의 auspacken과 einschenken은 팔이 맞닿아 있어서 사이를 띄웠습니다. 3과 Windrad 옆의 옅은 줄과 7과 장면의 갈고리(로봇 팔 대신 그려진 것)는 지웠습니다. 묶음 그림은 칸의 순서가 설명과 같은지 묶음마다 눈으로 확인해야 합니다. 고치기 전의 원본은 저장소에 없습니다.

2026.12.03에 「대학생 독일어」 B2.1의 그림 12장을 만들었습니다(장면 8, 인물 묶음 `cast_3` 1, 다시 그린 장면 3. 576크레딧). B2.1에는 낱말 그림이 없습니다. 다시 그린 것은 1과(직원이 창구 위에 걸터앉아 나옴), 4과(오른쪽 학생들이 그림 가장자리에서 잘림), 8과(셋째 학생이 바닥에 앉아 나옴)이고, 세 과의 `bild:` 를 고쳐 썼습니다(앉는 자리와 사람 수를 적고, 모든 사람과 가구가 그림 안에 들어오게). 다시 그린 8과의 벽 달력에는 깨진 숫자가 있어서 숫자를 지우고 점으로 바꿔 그렸습니다. 5과의 청중 넷은 색 없이 선으로만 그려져 나왔고 그대로 썼습니다. 1과, 4과, 7과의 `alt:` 는 그려진 그림에 맞춰 고쳤습니다. 고치기 전의 원본은 저장소에 없습니다.

같은 날 B2.2의 그림 9장을 만들었습니다(장면 8, 다시 그린 장면 1. 계정에는 한 장에 48크레딧, 모두 432크레딧으로 잡힘). 인물 얼굴은 새로 만들지 않았습니다. 다시 그린 것은 2과입니다. Clara의 머리가 검게 나와서 `bild:` 에 금발이라는 말을 한 번 더 적고 그렸습니다. 7과의 `bild:` 는 그리기 전에 고쳤습니다(면접관의 생김새를 적었고, Junho의 옷을 두 번 말하지 않게 했습니다). 6과의 화면 속 상자에는 스위치가 작은 타원으로 줄지어 그려졌고 그대로 썼습니다. 2과와 3과의 `alt:` 는 그려진 그림에 맞춰 고쳤습니다. 고치기 전의 원본은 저장소에 없습니다.

2026.12.24에 「대학생 독일어」 C1.1, C1.2와 「직장인 독일어」 B2.1, B2.2의 장면 그림 28장을 만들었습니다(그린 것은 35장, 한 장에 48크레딧, 모두 1,680크레딧). 낱말 그림과 새 인물 얼굴은 없습니다. 다시 그린 일곱 장은 모두 C1.1입니다: 1과 두 번(화상 통화 상대가 창밖에 크게 그려짐, 노트북 화면이 거꾸로 놓임. 마지막에는 화면을 옆에서 보이게 하고 상대는 그리지 않음), 2과와 3과(그림 노드의 비율이 3:4와 1:1로 되어 있었음. 돌리기 전에 노드의 `aspect_ratio` 를 봅니다), 4과(항구보다 사람이 크게 그려짐), 5과(학생의 몸이 잘림), 6과(Clara의 머리가 검게 나옴). 그림을 손본 것: 살색이 칠해지지 않았거나 사람마다 달랐던 곳을 같은 색으로 맞춤(C1.1의 2, 3, 6과, B2.1의 5, 8과, B2.2의 4, 7과), B2.1의 1과 Markus의 머리 색, 2과 달력의 깨진 숫자 지움, 6과 막대그래프를 본문의 수치(14, 11, 9, 16, 3)에 맞춰 다시 그림, 7과의 찌그러진 컵 바꿈, B2.2의 1과 사장의 입가에 그려진 막대 지움, 3과 Frau Claasen의 노랗게 칠해진 안경알, 5과 Elif의 손에 초록 카드를 더함. `alt:` 는 그려진 그림에 맞춰 고쳤습니다. 고치기 전의 원본은 저장소에 없습니다. 색을 맞추는 방법: 씨앗 점에서 이어진 면을 OpenCV `floodFill` 로 잡고 그 색만 곱해서 바꾸면 윤곽선과 질감이 남습니다.

### 음성을 만들 때

A1.1의 1과부터 5과 음성은 2026.11.25에, A1.1 6과와 A1.2의 1과부터 4과 음성은 2026.11.26에 만들었습니다(뒤의 다섯 과는 64묶음, 쉼 표시 포함 약 33,000자). 새 화면을 음성 없이 먼저 올릴 때는 그 단계 id를 `status.json` 의 `ohne_audio` 에 적습니다. 그러면 음성이 빠진 화면 위에 「음성은 준비 중이에요」 안내가 나오고, 듣기 단추는 눌리지 않고, 듣고 푸는 문제에는 들려줄 글이 보이고, 받아쓰기는 문장만 보이고, 역할 대화는 상대의 말을 읽고 넘어갑니다. 음성이 다 있는 화면은 그 단계가 `ohne_audio` 에 있어도 그대로입니다. `site` 가 음성이 빠진 화면의 이름을 `open.json` 의 `na` 에 적고, 목차는 그것을 읽어 단계마다 어느 화면의 음성이 준비 중인지 알려 줍니다.

2026.11.28에 A1.1의 복습 둘과 단계 평가, A1.2의 5과, 6과, 복습 둘, 단계 평가를 음성 없이 올렸습니다(`ohne_audio` 에 `a1-1`, `a1-2`). 이 여덟 화면의 음성은 쉼 표시를 포함해 약 19,350자입니다(5과 6,953자, 6과 7,249자, 복습과 평가 여섯 화면 약 5,150자). Lena의 목소리 값을 넣으면 약 21,300크레딧입니다.

같은 날 이 여덟 화면의 음성을 만들었습니다(47묶음: 5과와 6과 33묶음, 복습과 평가 14묶음. 465줄, 22,038크레딧). 자르기 검사에서 다시 볼 묶음은 없었습니다. `ohne_audio` 에서 `a1-1`, `a1-2` 를 뺐고, A1.1과 A1.2는 모든 화면에 음성이 있습니다.

같은 날 A2.1과 A2.2의 열여덟 화면(단계마다 과 6개, 복습 2개, 단계 평가 1개)도 음성 없이 올렸습니다(`ohne_audio` 에 `a2-1`, `a2-2`). 음성은 쉼 표시를 포함해 A2.1이 48,708자, A2.2가 51,775자입니다(`check a2-1`, `check a2-2` 의 마지막 줄). 글자 수만큼 크레딧이 들고, Lena의 대사는 약 2.5배입니다.

같은 날 A2.1의 아홉 화면의 음성을 만들었습니다(93묶음: 과 여섯 개 83묶음, 복습과 평가 10묶음. 1,122줄, 55,039크레딧). 자르기 검사에서 다시 볼 묶음은 없었습니다. `ohne_audio` 에서 `a2-1` 을 뺐습니다.

같은 날 A2.2의 아홉 화면의 음성을 만들었습니다(95묶음: 과 여섯 개 85묶음, 복습과 평가 10묶음. 1,102줄, 57,174크레딧). 1과 낱말 묶음 하나(`a22_n_02`)는 받아쓰기 시각이 2초쯤 밀려 자르기 검사에 걸렸고, 쉼 위치를 직접 재서 아홉 부분을 다시 잘랐습니다. `ohne_audio` 에서 `a2-2` 를 뺐습니다.

같은 날 B1.1의 열한 화면(과 8개, 복습 2개, 단계 평가 1개)도 음성 없이 올렸습니다(`ohne_audio` 에 `b1-1`). 음성은 쉼 표시를 포함해 83,280자입니다(`check b1-1` 의 마지막 줄). Lena의 대사(약 6,900자)를 2.5배로 치면 약 93,700크레딧입니다.

같은 날 B1.2의 열한 화면(과 8개, 복습 2개, 단계 평가 1개)도 음성 없이 올렸습니다(`ohne_audio` 에 `b1-2`). 음성은 쉼 표시를 포함해 87,153자입니다(`check b1-2` 의 마지막 줄). Lena의 대사(약 6,500자)를 2.5배로 치면 약 97,000크레딧입니다. 이것으로 「성인 독일어」의 여섯 단계(과 40개, 복습 12개, 단계 평가 6개)에 본문이 모두 있습니다. 음성이 없는 화면의 음성을 모두 만들려면 A1의 나머지 약 21,300, A2.1 약 52,300, A2.2 약 54,900, B1.1 약 93,700, B1.2 약 97,000, 모두 약 319,000크레딧이 듭니다(다시 만드는 줄은 따로 듭니다).

같은 날 B1.1의 열한 화면의 음성을 만들었습니다(138묶음: 과 여덟 개 126묶음, 복습과 평가 12묶음. 1,585줄, 98,044크레딧). 낱말 묶음 넷은 자르기 검사에 걸려 직접 다시 잘랐습니다. `b11_n_02` 는 받아쓰기 시각이 밀려 네 줄을 쉼 위치로 다시 잘랐고(`fixsplit.py`), `b11_n_20`(1줄)과 `b11_n_37`(6줄)은 낱말과 예문 사이에 쉼이 없어 그 자리에 0.3초 무음을 넣고 잘랐으며, `b11_n_26` 은 음성 끝의 「Gut.」이 거의 들리지 않아 낱말 시각으로 잘랐습니다. `ohne_audio` 에서 `b1-1` 을 뺐습니다.

같은 날 B1.2의 열한 화면의 음성을 만들었습니다(139묶음: 과 여덟 개 128묶음, 복습과 평가 11묶음. 1,602줄, 101,218크레딧). 자르기 검사에서 다시 자를 묶음은 없었습니다. 낱말 묶음 하나(`b12_n_18`)는 한 줄의 낱말과 예문 경계가 받아쓰기 시각 때문에 밀려 쉼 위치로 다시 잘랐습니다(`fixsplit.py`). `ohne_audio` 는 비었고, 「성인 독일어」 여섯 단계 58화면 모두에 음성이 있습니다. 이 날까지 계정에서 쓴 크레딧은 894,054(한도 945,933)입니다.

2026.12.03에 「대학생 독일어」 B2.1의 열한 화면(과 8개, 복습 2개, 단계 평가 1개)을 올리고 같은 날 음성을 만들었습니다(148묶음: 과 여덟 개 134묶음, 복습과 평가 14묶음. 1,609줄, 93.5분, 97,634크레딧. 그 가운데 62는 새 flow를 시험한 한 묶음입니다). 이 날부터 연결된 ElevenLabs 계정은 11.28까지 쓰던 계정과 다른 워크스페이스입니다(pro, 한 달 한도 610,000, 다음 한도는 2027.01.01에 시작). 예전 flow는 열리지 않아 음성 flow `Q2dQAj0sNMrVx2tGaiJP`(「SODA Lehrwerk Audio (TTS + Zeitmarken)」, TTS 노드 20개)를 새로 만들었습니다. 이 계정에서는 TTS 결과에 낱말 시각이 함께 오므로(`media[].words`) 정렬 노드를 돌리지 않았습니다. 쓴 목소리는 모두 글자당 1크레딧이었습니다. 자르기 검사 때문에 다시 만든 묶음은 없습니다. 낱말 묶음 둘(`s21_n_06` 여섯 줄, `s21_n_21` 두 줄)은 알려 준 낱말 시각이 1초쯤 어긋나서 낱말과 예문의 경계가 낱말꼴 사이 쉼표에 잡혔고, `cut` 이 길이 비율을 보고 뒤쪽 쉼으로 옮겼습니다(아래 「2026.12.03에 도구가 달라진 것」). 낱말 묶음 둘(`s21_n_01`, `s21_n_60`)은 한 줄씩 낱말과 예문 사이의 쉼이 0.14초로 짧았습니다. 잘린 소리가 없어 그대로 썼습니다. `ohne_audio` 와 `ohne_bild` 에서 `s-b2-1` 을 뺐습니다. 이 날 쓴 크레딧은 음성 97,634, 그림 576, 받아쓰기 점검 3,050을 더해 101,260이고, 작업 뒤 계정 사용량은 374,201(한도 610,000)입니다.

B2.1의 음성은 들어 보지 않았습니다. 대신 열 묶음(Frau 2, Prof. Winkler 2, 이름 없는 남자 1, Junho 2, Clara 1, Jiu 1, 해설 1)을 음성 인식(`eleven_scribe_v1`)으로 받아써 대본과 견주었습니다. 1,006낱말이 모두 대본과 같았고(표기만 다른 곳이 셋: 2026, infrage, Ein-Personen-Haushalte), 받아쓴 낱말 시각으로 본 조각 82개의 자른 자리도 모두 맞았습니다. 나머지 138묶음은 자르기 검사(쉼의 위치, 줄 길이와 글자 수의 비율)만 거쳤습니다. 받아쓰기는 1초에 5.5크레딧입니다. 실행 전 어림값(`estimate_only`)은 52초에 19크레딧으로 나왔지만 실제 청구는 그 열다섯 배였습니다. 받아쓰기의 어림값은 믿으면 안 됩니다. 만든 음성을 flow에 자산 노드로 넣어 받아쓰면 인식 결과가 아니라 저장된 대본 정렬이 0크레딧으로 돌아옵니다. 진짜로 받아쓰려면 음성 파일의 주소를 올려(`creative_attach_reference_file`) 만든 자산을 써야 합니다(점검에 쓴 flow는 `gDMBPvfGzkQufN65LVl1`).

같은 날 B2.2의 열한 화면(과 8개, 복습 2개, 단계 평가 1개)을 올리고 음성을 만들었습니다(151묶음: 과 여덟 개 138묶음, 복습과 평가 13묶음. 1,692줄, 142.2분, 100,418크레딧). 실행 전 어림값은 여덟 번 모두 묶음 글자 수의 합과 같았습니다. 다시 만들거나 손으로 다시 자른 묶음은 없습니다. 조각 길이 점검이 가리킨 여섯 조각(`s22_ju_16`, `s22_n_04`, `s22_n_15`, `s22_n_16`, `s22_n_22`, `s22_n_26`)은 짧은 말 사이에 쉼이 들어가 길어진 것이었습니다. 낱말 시각과 소리 크기를 보니 잘린 곳이 없어서 그대로 썼습니다. Felix의 대사는 이 단계에서 처음 만들었습니다(Andrew, 여섯 묶음 약 3,000자).

B2.2의 음성도 들어 보지 않았습니다. 일곱 묶음(Felix 1, Prof. Winkler 2, 해설 2, Clara 1, Junho 1)을 음성 인식으로 받아써 대본과 견주었습니다. 598낱말이 모두 대본과 같았고(표기만 다른 곳이 둘: Dr., Onlinebefragung), 받아쓴 낱말 시각으로 본 조각 54개의 자른 자리도 모두 맞았습니다. 나머지 144묶음은 자르기 검사만 거쳤습니다. 받아쓰기에는 350초에 1,927크레딧이 들었습니다. 올린 자산 노드를 `creative_transcribe_audio` 에 이어서 받아썼고, 설정을 바꾸지 않아도 결과에 낱말 시각이 함께 왔습니다. 이 날 B2.2에 쓴 크레딧은 음성 100,418, 그림 432(계정에는 한 장에 48로 잡혔습니다), 받아쓰기 1,927을 더해 102,777이고, 작업 뒤 계정 사용량은 476,978(한도 610,000)입니다.

2026.12.24에 「대학생 독일어」 C1.1(65,189자), C1.2(55,412자)와 「직장인 독일어」 B2.1(82,882자), B2.2(85,009자)의 40화면을 음성 없이 올렸습니다(`ohne_audio` 에 네 단계. 글자 수는 쉼 표시 포함, `check 단계` 의 마지막 줄). 모두 288,492자, 3,789줄입니다. 지난 단계들은 실제 청구가 글자 수의 1.033~1.035배였고, Lena의 대사(C1.2에 약 3,800자)는 2.5배일 수 있으므로 약 300,000크레딧으로 봅니다. 계정의 한 달 한도는 731,212이고(2026.12.24에 677,747을 씀) 다음 한도는 2027.01.01 09:33(한국 시각)에 시작합니다. 음성을 만들면 C1.1과 C1.2, 「직장인 독일어」를 공개합니다(2026.12.24에 정함). 새로 말하는 사람(Elif, Tarek, Frau Claasen, Herr Behnke, Herr Jang, 교수들)은 이름 없는 여자와 남자의 목소리(Ela, Ben)를 씁니다. 한 대화에 이름 없는 여자와 남자가 한 명씩만 나오게 썼습니다.

2026.12.25에 이 네 단계 40화면의 음성을 Eleven v4로 만들었습니다(3,789줄: 「대학생 독일어」 C1.1 754줄과 C1.2 738줄, 「직장인 독일어」 B2.1 1,131줄과 B2.2 1,166줄. 받은 음성 111묶음 300분, 자른 조각 5,035개 275분). 묶음마다 한 번씩만 만들었고 실패하거나 다시 만든 묶음은 없습니다. 크레딧은 145,868입니다. 글자 수(쉼 표시와 앞뒤에 붙이는 낱말 포함)의 꼭 절반인데, ElevenLabs 연결 도구로 만드는 음성에 50 % 할인이 적용된 값입니다. Lena의 Lucy도 다른 목소리와 같은 값이었습니다(전에는 약 2.5배로 적어 두었습니다). 이 날 연결된 계정은 12.03의 계정이 아니라 11.28까지 쓰던 계정입니다(pro, 한 달 한도 645,892, 다음 한도는 2027.01.25 10:43 한국 시각에 시작). 작업 뒤 사용량은 375,910입니다. 다른 작업에서도 같은 날 이 계정을 썼으므로 사용량이 늘어난 만큼이 모두 이 작업은 아닙니다. 연결된 계정은 바뀔 수 있으니 만들기 전에 사용량과 한도를 봅니다(`account_get_usage`).

확인: 음성을 귀로 들어 보지는 않았습니다. 대신 자른 조각 5,035개를 모두 음성 인식(sherpa-onnx의 parakeet-tdt-0.6b-v3, 크레딧 없음)으로 받아써 원고와 견주었습니다. 다르게 받아쓴 줄은 빠르기를 바꿔 다시 받아썼습니다. 끝까지 다르게 받아쓴 줄이 100개 남짓 있는데, 이름(Claasen, Behnke, Dohyun, Jang), 소리가 같거나 비슷한 말(per Sie와 per se, Whorf와 Worf, wider와 wieder, wem과 wen), 짧게 줄인 말(bedauere와 bedaure)이어서 받아쓰기의 차이로 보고 그대로 두었습니다. 낱말이 통째로 빠지거나 앞뒤가 잘린 줄은 남아 있지 않습니다. 이 검사로 잘못된 곳 셋을 찾아 고쳤습니다. 둘은 줄 사이가 아니라 낱말 안에서 잘린 곳입니다(`c1b_n_05` 의 ab|weichen, `brf_n_11` 의 한 줄. 아래 「2026.12.25에 도구가 달라진 것」). 하나는 원고에 없는 짧은 소리가 들어간 줄입니다: `b-b2-1/3/do09` 의 「nicht mehr die Uhrzeit」에서 mehr 뒤에 「um」처럼 들리는 0.13초가 있어서 그 부분만 잘라 이어 붙였습니다. `cut` 으로 `brf_do_02` 를 다시 자르면 이 손질이 없어집니다. v3로 만든 전 단계와 목소리는 같지만 말투와 음색은 조금 다를 수 있습니다.

2027.01.02에 「더 알아 둘 낱말」(`-- mehr`) 2,891개의 음성을 Eleven v4로 만들었습니다. 청소년 교재 1,182개, 「성인 독일어」 798개, 「대학생 독일어」 672개, 「직장인 독일어」 239개이고, 낱말과 예문이 한 조각씩이라 5,782조각입니다. 목소리는 모두 해설(Toni)입니다. 다른 과에 이미 있던 25줄과 여러 과에 겹치는 645줄은 음성을 복사했습니다(`tools/ton_kopie.py`). 그래서 새로 만든 것은 2,221줄, 57묶음(대본 `jugend/tools/tts/jmw_*`, `erwachsene/tools/tts/emw_*`), 179분입니다. 실패한 묶음은 없고, 자르기 검사에서 다시 볼 묶음도 없었습니다. 크레딧은 다시 만든 다섯 줄까지 153,227이고 글자 수와 꼭 같습니다(2026.12.25의 50 % 할인은 이번에 적용되지 않았습니다). 쓴 계정은 워크스페이스 「SODA 2」입니다(pro, 한 달 한도 600,206, 다음 한도는 2027.02.01 09:43 한국 시각에 시작). flow는 `2j0MHOkncJSuDQ7mTzIH`(「SODA Lehrwerk Audio Neue Wörter 2027-01 (Eleven v4)」)이고 이 워크스페이스에서만 열립니다.

확인: 이번에도 귀로 들어 보지는 않았습니다. 만든 4,442조각을 모두 음성 인식(parakeet)으로 받아써 원고와 견주었습니다. 빠르기를 바꿔 네 번 받아쓴 뒤에 80조각이 남았고, 대부분 낱말 하나만 들려서 어느 나라 말인지 모르고 적은 것이었습니다(mehr를 Mea로). 그래서 낱말 뒤에 예문을 이어 붙여 다시 받아쓰니 29조각이 남았고, 다른 인식 모델(Whisper turbo)은 그 가운데 22조각을 원고와 같게 적었습니다. 남은 일곱 가운데 셋(Yuna와 Juna, Café와 Kaffee, wohnt in과 wohnte in)은 받아쓰기의 차이로 보고 두었고, 넷은 고쳤습니다. 「kennen.」은 끝 음절이 흐려서, 「Kundentoilette」는 다르게 들려서 다시 만들었습니다. 「Das @-Zeichen …」은 @를 어떻게 읽었는지 알 수 없어 예문을 「Was bedeutet dieses Zeichen?」으로 바꿨습니다. 「Meine Tochter wird morgen zehn.」은 두 번 만들어도 morgen 뒤에 um이 들려서 「Meine Tochter wird im Mai zehn.」으로 바꿨습니다. 강세가 틀린 곳은 이 방법으로 찾지 못합니다. 음성을 만들기 전에 예문 일곱 개도 고쳤습니다(11.20 Uhr를 elf Uhr zwanzig로, km²를 Quadratkilometer로 적는 식).

Eleven v4로 만드는 방법(2026.12.25의 flow는 `QZm2nZLuxJssq9Zulgqa`, 2027.01.02의 flow는 `2j0MHOkncJSuDQ7mTzIH`):

- 한 묶음은 42줄, 2,700자쯤입니다(`SODA_MAXLINES`, `SODA_MAXCHARS`). v3는 긴 글에서 소리가 흔들려서 10줄, 760자로 만들었지만, v4는 4,100자까지도 쉼과 말하는 속도가 고릅니다(줄 사이의 쉼은 대개 0.4초 이상, 가장 짧은 것이 0.22초).
- 목소리마다 글 목록 노드(list) 하나, TTS 노드(`eleven_v4`, `language_code` de, 묶음마다 하나씩 실행) 하나, 받아쓰기 노드(`eleven_scribe_v1`, `include_timestamps`) 하나를 잇습니다. 그러면 목소리마다 한 번 실행으로 모든 묶음이 나옵니다. 글은 옮겨 적지 않고 파일로 넘깁니다(묶음의 `script` 를 2,000자가 넘는 텍스트 파일로 저장하고 목록의 `text` 에 `sha256:해시:경로` 를 적음. 한 번에 64 KB까지라 긴 목록은 둘로 나눔). 넣은 뒤 노드의 글이 파일과 같은지 견줍니다.
- 실행할 때 `generations_count` 를 1로 적습니다. 적지 않으면 음성은 두 벌이 만들어지고 크레딧도 두 배로 듭니다. 동시에 만드는 수의 한도에 걸린 묶음은 ElevenLabs가 저절로 다시 시도합니다.
- v4의 결과에는 낱말 시각이 없습니다. TTS가 모두 끝난 다음 받아쓰기 노드를 실행하면 저장된 대본의 낱말 시각이 0크레딧으로 옵니다(끝나기 전에 실행하면 크레딧이 듭니다).
- `creative_get_flow_run_status` 의 답을 파일로 저장해서 `python3 erwachsene/tools/ton.py holen 폴더 답.json …` 으로 `묶음.mp3` 와 `묶음.words.json` 을 만들고, `lektion.py cut 폴더` 로 자르고, `ton.py pruefen 단계/과 …` 로 받아써서 견줍니다(준비물과 쓰는 법은 `ton.py` 맨 위).

2027.01.02에 도구가 달라진 것: (1) 청소년 교재의 `lektion.py` 도 성인 교재와 같은 방법으로 묶고 자릅니다(묶음 42줄 · 2,700자, `line_breaks`, `moved`, 24 kHz 가변 비트율). (2) `tts` 는 같은 목소리의 같은 줄을 한 번만 대본에 넣습니다. 다른 교재에서 지금 만드는 대본까지 빼려면 `SODA_GEPLANT` 에 그 파일들을 적습니다. 자른 뒤 `python3 tools/ton_kopie.py` 가 나머지 과에 복사합니다. (3) `ton.py` 는 두 교재에 함께 씁니다. `pruefen` 에 `jugend/단계/과` 나 `--skript 대본이름` 을 적을 수 있고, 낱말 줄은 예문을 이어 붙여 한 번 더 받아씁니다. 숫자가 든 글도 견줍니다. `holen` 은 TTS의 답에 낱말 시각이 함께 오면 그것을 씁니다(글을 목록이 아니라 노드에 바로 적으면 함께 옵니다). (4) `prune` 은 복습과 단계 평가가 함께 쓰는 과의 음성을 남깁니다(전에는 지웠습니다).

2026.12.25에 도구가 달라진 것: (1) `cut` 의 줄 사이 자리(`line_breaks`). 전에는 알려 준 쉼 표시와 가장 많이 겹치는 묵음에서 잘랐는데, v4의 쉼 표시는 진짜 쉼의 끝에 걸치고 다음 낱말 안까지 이어지기도 해서 낱말 속의 짧은 틈에서 잘린 곳이 둘 있었습니다. 이제 표시가 시작하는 때에 가까우면서 긴 묵음을 줄 순서대로 고릅니다. 3,789줄을 견주어 보니 그 두 곳만 바뀌었습니다. 가장 짧은 줄 사이 쉼을 `gap` 으로 보여 주고 0.18초보다 짧으면 알려 줍니다. (2) 음성 파일의 형식. 24 kHz, 가변 비트율(LAME -V 6, 평균 49 kbit/s)로 만듭니다. 그전 단계는 44.1 kHz 64 kbit/s입니다. 받은 음성과 견준 차이는 1.02 dB에서 1.22 dB로 거의 같고 크기는 4분의 3입니다. 이 저장소가 GitHub Pages의 한도(공개 사이트 1 GB)에 가까워서 바꿨습니다(저장소 README 「사이트 용량」). (3) `tts` 는 묶음의 길이를 고르게 나눕니다. (4) `ton.py` 를 더했습니다.

2026.12.24에 도구가 달라진 것: (1) C1의 순서 일곱(`STEPS_C`, `== lesen`), 긴 글 `text artikel`, 짜임표 `text schema`. (2) C1과 직장인 단계는 과제의 입력 칸을 140자까지, 글쓰기 칸을 열두 줄로 넓혔습니다. (3) 그림 설명의 인물 ELIF, TAREK, CLAASEN, BEHNKE(`WHO`, `WHO_KURZ`). (4) 꺾은선(`kurve`)의 첫 값이 가로축 이름과 겹치면 세로축을 한 칸 아래에서 시작합니다. (5) `lektion.css`: 직장인 교재의 서식(`formular`)은 이름 칸을 넓히고 폭 480px 이하에서는 위아래로 쌓습니다. 안내문(`aushang`)의 글은 왼쪽 맞춤, 보통 굵기입니다(제목만 가운데). 메일 머리의 이름 칸을 좁혔습니다. 받는 사람 아래의 `Kopie:` 줄도 머리에 들어가고, 메일 주소는 @ 뒤에서 줄을 바꿉니다. (6) 공개한 교재 안의 비공개 단계(`status.json` 의 `zu`, 원고의 `zu 단계: 줄`). 문장 속 보기 단추는 좁은 화면에서 낱말이 끊기지 않고 줄을 바꿉니다.

2026.12.03에 도구가 달라진 것(`tools/lektion.py`): (1) `cut`(`split_words`): 낱말 줄(낱말꼴과 예문 두 조각)의 경계는 알려 준 낱말 시각에 가장 가까운 쉼으로 잡습니다. 그 시각이 어긋나면 경계가 낱말꼴 사이의 쉼표(「die Mensa, | die Mensen. Mittags …」)에 잡힙니다. 그렇게 잡힌 앞 조각이 글자 수에 견주어 너무 짧으면(두 조각 길이의 비를 글자 수의 비로 나눈 값의 로그가 −0.9보다 작으면) 뒤쪽 쉼 가운데 길이 비율이 가장 맞는 곳으로 옮기고, 그 묶음의 줄 끝에 `moved N` 을 적습니다. 예전 다섯 단계의 받은 음성(4,370줄)으로 견주었더니, 그때 손으로 다시 잘랐던 아홉 줄(`a22_n_02` 넷, `b11_n_02` 넷, `b12_n_18` 하나)만 바뀌고 나머지는 그대로였습니다. 그때 쓰던 `fixsplit.py` 는 이제 쓰지 않습니다. (2) `tts`: 문법 예문과 같은 문장을 등장인물이 그 과에서 말하면 화면은 그 사람의 음성을 쓰므로, 그 문장은 해설 목소리로 따로 만들지 않습니다. B2.1의 음성은 이것을 고치기 전에 만들어서 쓰이지 않는 파일이 17개 있습니다(예전 단계에도 단계마다 3개에서 12개 있습니다). `check` 의 음성 글자 수도 이 문장들을 빼고 셉니다(B2.1은 94,596자에서 93,589자가 됐습니다).

1. `python3 erwachsene/tools/lektion.py tts 이름 단계` 로 음성이 없는 줄만 모아 음성 목록을 만듭니다.
2. 위 「Eleven v4로 만드는 방법」대로 만들어 내려받고, `python3 erwachsene/tools/lektion.py cut 폴더` 로 잘라 음성 저장소에 넣고(저장소 SODA-Lehrwerk-AUDIO 를 이 저장소 옆에 받아 둡니다. `tools/ton_ort.py`), `ton.py pruefen` 으로 견줍니다. 음성 저장소를 먼저 올리고 주소에서 열리는 것을 확인한 뒤 과 화면을 올립니다. 실행 전 어림값(`estimate_only`)이 묶음 글자 수의 합(할인 중이면 그 절반)과 같은지 봅니다(글이 잘못 들어간 곳을 잡습니다. 음성의 어림값은 실제 청구와 같았습니다). 그전에 쓰던 v3의 flow는 `ey7DgxIxSWctcTQ7kvGQ`(2026.11.28까지)와 `Q2dQAj0sNMrVx2tGaiJP`(2026.12.03, TTS 노드 20개, 결과에 낱말 시각이 함께 옴)입니다. flow는 만든 계정에서만 열립니다.
3. `status.json` 의 `ohne_audio` 에서 그 단계를 빼고 `site` 와 목차 빌드를 다시 실행합니다.

정해 둔 목소리(`tools/lektion.py`의 `CAST`): Jiu는 Nadine, Dohyun은 Andrew, Sora는 Ithaka, Lena는 Lucy, Frau Becker는 Melissa, Markus는 Jonas, Frau Hoffmann은 Bettina, 이름 없는 여자는 Ela, 이름 없는 남자는 Ben, 해설은 Toni. 목소리 설명만 보고 골랐고 만든 음성을 들어 보지는 않았습니다. Dohyun은 처음 고른 Andreas가 소유자에 의해 비활성화되어 있어 Andrew(bNFIvb6Gmmlk9QMIWo7U)로 바꿨습니다. Jiu는 처음에 Leni였는데 2026.11.26에 그 목소리도 소유자가 비활성화해서 Nadine(XFigb6fqZPxl2Q2dFOXN)으로 바꾸고, 한 사람의 목소리가 과마다 달라지지 않게 A1.1 1과부터 5과의 Jiu 대사 29줄도 같은 목소리로 다시 만들어 바꿨습니다. 목소리가 비활성화되면 그 묶음만 실패하고 크레딧은 들지 않습니다. 묶음을 다시 만들 때는 `tts` 를 같은 이름으로 다시 실행하지 않습니다(묶음 번호가 바뀝니다). Lena의 Lucy는 v3로 만들 때 글자당 크레딧이 다른 목소리의 약 2.5배였고, 2026.12.25에 v4로 만들 때는 다른 목소리와 같았습니다.

「대학생 독일어」에서 더한 목소리(2026.12.03): Junho는 Leon(KJGvwDt0zADAAvDmMQEN), Clara는 Ava(AnvlJBAqSLDzEevYr9Ap), Frau Hartmann은 Bettina(Frau Hoffmann과 같은 목소리), Prof. Winkler는 Jonas(Markus와 같은 목소리), Felix는 Andrew(Dohyun과 같은 목소리. B2.1에는 대사가 없고 B2.2의 1과에서 처음 말합니다). 「성인 독일어」의 Dohyun, Markus, Frau Hoffmann이 「대학생 독일어」에 나오지 않아서 목소리를 같이 씁니다. Leon과 Ava는 이 저장소의 다른 교재에서 쓰던 목소리이고, 음성을 만들기 전에 새 계정의 목소리 목록에서 쓸 수 있는 것을 확인했습니다. 이 목소리들도 설명만 보고 골랐습니다. 튜터 Malte, Tobias, 사무실 직원은 이름 없는 남자와 여자 목소리(Ben, Ela)를 씁니다. Malte와 Prof. Winkler가 한 과에 같이 나오므로(2과, 8과) 둘의 목소리는 달라야 합니다. B2.2의 Frau Roth, Frau Vogt, Frau Keller, Frau Lorenz는 이름 없는 여자 목소리(Ela), Tobias, Herr Seidel, 과제 속의 Herr Dr. Pohl은 이름 없는 남자 목소리(Ben)를 씁니다. Frau Roth와 Frau Hartmann, Tobias와 Felix가 같은 과에 나오므로 서로 목소리가 달라야 합니다.
