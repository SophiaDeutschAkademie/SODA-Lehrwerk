# 과 원고 쓰는 법 (성인 교재)

과 하나가 글 파일 하나이고, 원고 하나가 화면 하나가 됩니다. 공통 과정(A1.1–B1.2)의 화면은 「성인 독일어」(`basis/`)에 만들어집니다. `a1-1/1.txt`부터 `a1-1/6.txt`가 과, `w1.txt`와 `w2.txt`가 Wiederholung, `t.txt`가 단계 평가입니다. 「대학생 독일어」의 원고는 `s-b2-1/` 처럼 단계 id 폴더에 있고(`@id s-b2-1/1`), 화면은 `studium/b2-1/1/` 에 만들어집니다. 「직장인 독일어」의 원고는 `b-b2-1/`(`@id b-b2-1/1`), 화면은 `beruf/b2-1/1/` 입니다. B2는 한 단계가 과 8개, C1은 과 6개입니다.

```
python3 erwachsene/tools/lektion.py check     원고 검사 (문제 0이어야 합니다)
python3 tools/niveau/niveau.py erwachsene/tools/src/b1-2/3.txt     지문 난도 재기 (폴더를 적으면 단계 전체)
python3 erwachsene/tools/lektion.py site      과 화면 만들기
ERWACHSENE_DATE=2026.11.24 python3 erwachsene/tools/build.py     목차 다시 만들기
```

줄의 첫머리로 뜻이 정해집니다.

```
@id a1-1/1                 화면 이름. 단계 id와 과 번호
== ziel                    구역. 과는 ziel, hoeren, wortschatz, grammatik, training, aufgabe 여섯 개. C1은 ziel 다음에 lesen 이 있어 일곱 개
-- dialog A | 제목 | 상황   블록
--S sprich …               대학 과제 블록 (학습자가 「대학 과제」를 골랐을 때 보입니다)
--B sprich …               직장 과제 블록 (「직장 과제」를 골랐을 때 보입니다)
# …                        원고에만 남기는 메모
zu s-c1-1: p: …            그 단계가 아직 비공개(status.json 의 zu)일 때만 들어가는 줄. 앞의 「zu 단계: 」를 뺀 나머지를 보통 줄로 읽습니다. 교재 이름(`zu beruf: p: …`)을 쓰면 그 교재가 비공개일 때만 들어갑니다
```

- 표(`plan`과 문법의 `| 칸 | 칸` 표)의 머리글 줄은 줄바꿈이 되지 않습니다. 머리글은 짧게 쓰고, 긴 말은 둘째 줄부터 넣습니다.
- `--S`와 `--B`는 공통 과정의 aufgabe 구역에서만 씁니다. 과마다 둘 다 하나 넘게 있어야 합니다. 두 과제가 한 화면에 함께 들어가므로 쓰기(`schreiben`)와 내 이야기(`ich`, `projekt`) 블록의 제목은 한 과 안에서 서로 달라야 합니다. `check`가 확인합니다. B2부터의 단계에는 `--S`, `--B`를 쓰지 않습니다.
- `*낱말*`처럼 별표로 감싸면 화면에서 강조됩니다. 칸은 ` | `(앞뒤 빈칸)로 나눕니다.
- 음성으로 읽을 글을 화면 글과 다르게 적어야 하면 마지막 칸에 `say=…`를 씁니다. 숫자, 가격, 철자, 전화번호가 그렇습니다.
- 말하는 사람은 `Jiu, Dohyun, Sora, Lena, Becker, Markus, Hoffmann`, 「대학생 독일어」의 `Junho, Clara, Felix, Hartmann, Winkler` 그리고 이름 없는 `Frau, Mann`, 해설 `N`입니다. `Frau`와 `Mann`은 블록 첫 줄 마지막 칸에 `Frau=Verkäuferin`처럼 화면에 보일 이름을 적습니다. 목소리를 따로 정하지 않은 등장인물도 이렇게 씁니다(`Frau=Elif | Mann=Tarek`). 한 대화에 `Frau`는 한 사람, `Mann`도 한 사람입니다.

## 과의 구역

```
== ziel
bild: 장면 그림 설명(영어). 인물은 JIU, DOHYUN, SORA, LENA, BECKER, MARKUS, HOFFMANN, JUNHO, CLARA, FELIX, HARTMANN, WINKLER, ELIF, TAREK, CLAASEN, BEHNKE 로 적습니다. 같은 이름을 두 번 적으면 두 번째부터 짧은 말로 바뀝니다(the woman with the ponytail). 사람이 어디에 어떻게 앉거나 서 있는지, 몇 명인지 적습니다
alt: 그림을 설명하는 한국어 한 줄
lead: 주제를 여는 한두 문장
mission: 이 과를 마치면 할 수 있는 일
wort: 독일어 | 한국어            이 과에서 쓸 말 (네 개)
mc: 질문 | 보기* | 보기 | 보기 => 설명      배우기 전에 해 보는 물음. 정답 뒤에 *
```
목표, 문법, 교재별 과제 글은 원고가 아니라 `tools/inhalt.json`에서 가져옵니다.

C1의 과에는 `== ziel` 다음에 긴 글을 읽는 구역 `== lesen` 이 있습니다(2026.12.24). 다른 단계의 과에는 쓰지 않습니다(단계 평가의 `== lesen` 은 아래 「복습과 단계 평가」).

```
== lesen
-- info 제목                    읽는 법을 알려 주는 쪽지 (p: 문단)
-- ex Erster Durchgang | 지시문
text artikel | 글 제목
> Von: 글쓴이와 실린 곳
> 단락                          한 줄이 한 단락. 화면에서 1, 2, 3 … 번호가 붙습니다
> Quelle: 출처                  실제 글이나 자료를 바탕으로 쓴 글일 때 (아직 쓴 곳은 없습니다)
> Glossar: trügen = 속이다 ; ausgerechnet = 하필
> Kurz: 1단락 요약 ; 2단락 요약      단락마다 한국어 한 문장. 접어 두고 「단락별 한국어 요약 보기」로 엽니다
mc: … / rf: … / paar: …
-- ex Zweiter Durchgang | …     단락이 하는 일 짝짓기
-- ex Dritter Durchgang | …     꼼꼼히 읽고 답하기
-- ex Aufbau | …
text schema | Aufbau des Textes
> Einstieg: 내용                이름: 내용. 위에서 아래로 화살표로 이어진 상자가 됩니다
> These: 내용
mc: …
```
글은 270–380낱말, 단락 다섯이나 여섯입니다(C1.1의 4과만 맞서는 두 글을 180낱말씩 읽습니다). `Kurz` 의 요약 수는 단락 수와 같아야 하고 요약은 ` ; ` 로 나눕니다. 글쓴이는 지어낸 이름을 쓰고, 글 속의 연구와 수치는 실제 것을 씁니다. `artikel` 과 `schema` 는 training 과 aufgabe 구역, 복습과 단계 평가에서도 쓸 수 있습니다.

```
== hoeren
-- dialog A | 제목 | 상황 | Frau=Verkäuferin
vor: 듣기 전에 줄 물음
Jiu: 독일어 | 한국어 | say=읽을 글
-- fragen 지시문
mc: 질문 | 보기* | 보기
rf: 문장 | r 또는 f => 설명
-- kultur 제목                  화면에는 「Leben in Deutschland」 상자로 나옵니다
p: 문단
mc: 확인 물음 | 보기* | 보기

== wortschatz
-- gruppe 독일어 이름 | 한국어 이름
der Name, die Namen | 뜻 | 예문 | 예문 뜻       복수만 있으면 "die Eltern (Pl.)", 모음이 바뀌는 동사는 "lesen (du liest, er liest)",
                                               Perfekt를 배운 뒤의 동사는 "reisen (ist gereist)", "putzen (hat geputzt)" (괄호 안의 말도 음성으로 읽습니다)
-- mehr 독일어 이름 | 한국어 이름       더 알아 둘 낱말. 쓰는 법은 gruppe 와 같고 gruppe 들 뒤에 둡니다. 화면에는 접혀 있고,
                                      음성이 없어도 과가 열립니다(듣기 단추만 나오지 않음). 이름이 「Mehr Wörter」 하나면 묶음 제목이 보이지 않습니다
-- bilder
der Name, die Namen: 그림 설명(영어)            여섯 개씩 한 장에 그립니다 (6개 또는 12개)
-- tafel 제목 | 부제
p: 설명
r: 0 null ; 1 eins | say=null, eins.           숫자 줄: 숫자와 읽는 법
r: Korea = 한국 ; Japan = 일본 | say=…          낱말 줄: 낱말 = 뜻
r: aus Korea ; aus Deutschland | say=…         표현 줄: 뜻 없이 통째로
-- aussprache 제목 | 부제
p: 설명
hör: 독일어 | 붙일 말

== grammatik
-- punkt 독일어 이름 | 한국어 이름
bsp: 예문 | 뜻                           예문에 숫자가 있으면 끝에 | say=읽을 글 을 붙입니다
finde: 질문 | 답* | 오답        규칙과 표를 본 뒤에 푸는 확인 물음
regel: 규칙
| 칸 | 칸 |                      표. 첫 줄이 머리글. 휴대폰 화면에 들어가도록 좁은 칸 넷까지만 씁니다
merke: 주의할 점
-- alphabet                     알파벳 표 (1과)
p: 설명
```
규칙과 표가 먼저 나오고 `finde` 물음이 뒤에 나옵니다. 청소년 교재와 순서가 반대입니다.

```
== training
-- ex 묶음 이름 | 지시문 | opt: der / das / die
hör: Markus: 들려줄 말          바로 다음 문제에 붙습니다
mc: 질문 | 보기* | 보기
wahl: Wort | der
gap: Ich [richtig|falsch] … | 뜻 => 설명         고르는 빈칸. 첫 보기가 정답
gap: Ich [=richtig/auch richtig] … | 뜻         직접 쓰는 빈칸
ord: wie / heißt / du? ~ 다른 / 순서 | 뜻
paar: 왼쪽 = 오른쪽 ; 왼쪽 = 오른쪽
dik: Jiu: 받아쓸 문장 | 뜻
text plan | 제목                읽기 글. 다음 줄부터 "> …"
audio | 제목 | Mann=Trainer     듣기 글. 다음 줄부터 "> Sora: …"
```
읽기 글의 종류: `chat`, `profil`, `plan`(표, `> | 칸 | 칸 |`. 첫 줄은 머리글 줄이고 줄마다 첫 칸은 줄 이름입니다. 칸이 셋이고 긴 낱말이 있으면 낱말 안에 soft hyphen(U+00AD)을 넣어 좁은 화면에서 끊기게 합니다), `notiz`, `formular`(`> 항목: 값`), `mail`(`> Von: …` `> An: …` `> Betreff: …` 다음에 본문. `> Kopie: …` 와 `> Datum: …` 도 머리에 들어갑니다), `karte`(명함. 첫 줄이 이름), `aushang`(안내문. 제목은 가운데, 글은 왼쪽 맞춤), `artikel`(번호 붙은 긴 글)과 `schema`(짜임표)는 위 「== lesen」. 성인 교재는 서식, 명함, 가격표, 계획표, 안내문처럼 실제로 마주치는 글을 씁니다. 구역 끝에는 Syntalab과 Vokalab으로 가는 「Mehr üben」 상자가 자동으로 붙습니다.

도표도 읽기 글로 씁니다(2026.12.03). `text balken | 제목`(가로 막대), `text saeulen | 제목`(세로 막대), `text kurve | 제목`(꺾은선)입니다.

```
text saeulen | Anteil der Einpersonenhaushalte
> Reihen: Deutschland | Südkorea          계열이 둘일 때만 적습니다 (둘까지)
> 2005/2000 | 36,8 | 15,5                 이름 | 값 | 값. 값은 독일식으로 적습니다 (36,8 / 2.500)
> 2025/2024 | 42,1 | 36,1
> Angaben in Prozent. Quelle: …           값이 없는 줄은 도표 아래의 설명 글 (단위, 해, 출처)
```

- 가로 막대는 항목을 견줄 때, 세로 막대는 두 때나 두 집단을 견줄 때, 꺾은선은 시간에 따른 변화를 보일 때 씁니다. 꺾은선의 세로축은 값의 범위에 맞춰 잘립니다(0에서 시작하지 않습니다).
- 긴 이름에는 soft hyphen(U+00AD)을 넣어 좁은 화면에서 끊기게 합니다(`Wohn­gemeinschaft`).
- 실제 통계는 출처와 해를 설명 글에 적고, 지어낸 수치(교재 속 설문)는 `erwachsene/README.md` 의 설정에 적어 둡니다.

```
== aufgabe
-- redemittel
묶음 이름: 독일어 | 한국어 ; 독일어 | 한국어
--S rolle A | Jiu, Lena         역할 대화에 쓸 대화와 고를 수 있는 역할
--B rolle B | Dohyun, Markus
-- ich 제목 | 지시문
feld: 이름 | 칸 이름 | 예시
satz: Ich heiße {이름}.
--S projekt 제목 | 설명 | 카드 제목      칸을 채우면 서식이나 명함이 완성되는 과제
p: 문단
feld: 이름 | 칸 이름 | 예시
karte: 항목 = {이름}
satz: 소리 내어 읽을 문장 {이름}
check: 확인할 것 ; 확인할 것
--B sprich 제목 | 지시문 | Frau=Frau Schulz
f: Frau: 질문 | 뜻 => 예시 답
--B info 제목                   과제에 필요한 정보를 적은 쪽지 (p: 문단)
-- schreiben 독일어 제목 | 과제
punkt: 넣을 내용 ; 넣을 내용
start: 첫머리
muster: 예시 글
check: 확인할 것 ; 확인할 것
-- kann
Ich kann … | 한국어
-- tipp 제목
p: 문단
```

## 복습과 단계 평가

복습(Wiederholung)은 `w1.txt`, `w2.txt`, 단계 평가(Stufentest)는 `t.txt` 입니다. 블록 쓰는 법은 과와 같고, 새 낱말이나 새 문법은 넣지 않습니다. 예는 `a1-1/w1.txt`, `a1-1/t.txt` 입니다.

```
@id a1-1/wiederholung-1
@typ station
@lektionen 1 2 3            돌아볼 과. 낱말 문제와 진행 표시가 이 과들에서 나옵니다

== rueckblick               -- info, -- fortschritt, -- quiz 제목 | 설명
== training                 -- ex 여덟 개쯤 (듣기, 문법, 읽기, 받아쓰기)
== projekt                  실전 과제: -- info, -- ex, -- projekt 제목 | 설명 | 카드 제목 (feld, karte, satz, check), -- schreiben, -- tipp
```

```
@id a1-1/stufentest
@typ test

== hoeren                   -- info, -- ex Hören 1, 2, 3
== lesen                    -- ex Lesen 1, 2, 3
== schreiben                -- ex Schreiben 1, 2, 3 과 -- schreiben Mein Text (스스로 확인)
== sprechen                 -- info, -- sprich Fragen und Antworten, -- sprich 주제 (thema, muster)
== ergebnis                 -- bilanz (hoch, mittel, tief), -- info, -- kann, -- info 다음 단계는 …
```

- 자동으로 채점하는 것은 Hören, Lesen, Schreiben의 `ex` 입니다. 쓰기 글과 말하기는 학습자가 예시와 견주어 스스로 확인합니다.
- 단계 평가는 학원 시험이나 자격시험의 형식을 따르지 않고, 그 단계에서 배운 것을 돌아보는 용도입니다.
- 앞 과에 음성이 있는 문장을 그대로 쓰면 그 음성을 다시 씁니다.

## 지키는 것

- 학습자에게 보이는 한국어는 해요체로 씁니다. du로 나눈 어른들의 대화도 '해요'로 옮깁니다.
- 그 과까지 배운 낱말과 문법만으로 독일어 문장을 씁니다. 아직 배우지 않은 것이 꼭 필요하면 통째로 익히는 표현으로 두고 `merke`에 적습니다.
- 읽기 글, 대화, 듣기 글의 문장과 단어는 [교재 지문 난도 기준](../../../tools/niveau/README.md)에 맞춥니다. 쓰기 전에 그 단계와 글 종류의 기준값을 보고, 쓴 뒤에 `niveau.py`로 잽니다. B2와 C1의 강연, 인터뷰, 토론, 규정문은 짧은 주절로만 쓰지 않습니다(2026.12.27).
- 「Was machst du von Beruf?」는 쓰지 않습니다. 직업은 Was sind Sie von Beruf? / Was bist du von Beruf? / Was machen Sie beruflich?로 묻습니다. 밑줄 문자도 쓰지 않습니다. `check`가 걸러 냅니다.
- 시험 형식 연습과 시험 안내는 넣지 않습니다.
- 전화번호는 드라마용 번호(0176 040690xx, 069 90009-xxx), 이메일은 example.com과 example.org, 주소는 Musterstraße 12, 60487 Frankfurt am Main을 씁니다. 실제 번호나 주소를 쓰지 않습니다.
- 예시 답의 학습자는 Minji Choi(대구 출신, 프랑크푸르트 거주)로 통일합니다.
- 가격, 제도, 금액처럼 바뀔 수 있는 사실은 쓰기 전에 확인합니다. 통계 수치는 어림해서 말할 때 rund, etwa, gut, knapp을 붙여 실제 값과 어긋나지 않게 합니다.
- 그림 설명에는 얼굴이 보이는 사람을 그리게 적습니다. 얼굴 없는 사람 그림은 쓰지 않습니다.
