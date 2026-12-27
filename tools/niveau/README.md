# 교재 지문 난도 기준

교재의 읽기 글, 대화, 듣기 글을 쓸 때 문장과 단어의 난도를 맞추는 기준입니다. 2026년 12월에 모의고사 99회분을 분석하면서 공식 시험 22세트(Goethe, telc, TestDaF, DTZ)의 154개 파트를 쟀고, 그 값을 레벨과 글 종류별로 정리했습니다. 공식 지문은 싣지 않고 잰 값만 싣습니다.

재는 도구는 SODA-Lehrwerk 저장소의 `tools/niveau/`에 있고, 명령은 저장소의 맨 위 폴더에서 실행합니다.

## 쓰는 순서

1. 단계와 글 종류를 정하고 아래 「기준값」에서 목표를 봅니다.
2. 그 과까지 배운 문법과 단어로 씁니다. 이 규칙이 기준값보다 먼저입니다. 기준값을 맞추려고 아직 배우지 않은 문법을 넣지 않습니다.
3. 쓴 글을 잽니다.
4. 벗어나면 「고치는 방법」대로 고치고 다시 잽니다.

```
python3 tools/niveau/niveau.py erwachsene/tools/src/b1-2/3.txt     과 하나
python3 tools/niveau/niveau.py erwachsene/tools/src/b1-2/          단계 전체
python3 tools/niveau/niveau.py 글.txt --stufe B1 --sorte 기사       원고에 넣기 전의 글
```

## 판정

편차 0이 기준값입니다. +는 기준값보다 어렵고 −는 쉽습니다. 1은 공식 세트끼리 보통 나는 차이입니다.

| 편차 | 판정 |
|---|---|
| 1.64까지 | 적합 |
| 1.64 넘고 2.5까지 | 조금 어려움, 조금 쉬움 |
| 2.5 넘음 | 어려움, 쉬움 |

- 기준값은 그 레벨을 마칠 때의 값입니다. ○.2 단계는 이 값에 맞춥니다. ○.1 단계는 아래 레벨의 값과 이 레벨의 값 사이면 적합입니다.
- A1은 공식 지문을 재지 않았습니다. A2의 값보다 어렵지 않으면 됩니다.
- 한 편만 재면 값이 많이 흔들립니다. 100단어짜리 글은 1.2쯤, 250단어짜리 글은 0.7쯤 벗어나는 것이 보통입니다. 150단어가 안 되는 글은 한 편으로 판정하지 말고, 단계 폴더를 재서 종류별로 합친 값을 봅니다.
- 합친 값은 −1과 +1 사이를 목표로 합니다.

## 레벨이 오를 때 달라지는 것

종속절과 단어 비율의 숫자는 아래 표의 기준값입니다.

- **A2 → B1**: 문장이 길어지고 종속절이 두 배쯤 늘어납니다. 주절 100개당 종속절이 기사는 22개에서 45개, 편지는 18개에서 39개, 대화는 6개에서 14개가 됩니다. 기사에서 A2를 넘는 단어는 8%에서 17%가 됩니다.
- **B1 → B2**: 공식 지문에서도 문장 구조로는 뚜렷하게 갈리지 않습니다. 의견과 편지에서 명사 앞 수식어가 늘고, 대화와 인터뷰에서 종속절이 조금 늘어납니다. Goethe의 기사는 한 편이 180–210단어에서 330–420단어로 길어집니다.
- **B2 → C1**: 종속절과 관계절은 크게 늘지 않습니다. 대신 절 하나가 길어지고, 명사 앞 수식어와 A2를 넘는 단어가 늘고, 정동사와 문장 끝 동사 사이가 멀어집니다.

## 글을 쓸 때 지킬 것

1. **글 종류부터 정합니다.** 종류에 따른 차이가 레벨 차이만큼 큽니다. 주절 단위가 A2 기사는 10.0단어이고 C1 대화는 9.1단어입니다.
2. **평균 문장 길이나 LIX로 레벨을 정하지 않습니다.** 공식 B1 기사와 B2 기사의 평균 문장 길이는 13.9단어와 13.6단어입니다.
3. **B2부터는 관계절을 더해서 어렵게 만들지 않습니다.** 명사 앞 수식어와 2격 명사구를 쓰고 절을 길게 합니다. 모의고사에서는 B2 이상의 여덟 묶음 모두 관계절이 공식보다 많았고, 일곱 묶음은 2격이 적었습니다.
4. **어려운 단어로 레벨을 올리지 않습니다.** 모의고사 네 시리즈가 문장은 공식과 맞는데 단어가 더 어려웠습니다. A2를 넘는 단어의 비율을 표에 맞춥니다.
5. **규정문과 안내문에는 수동태와 2격을 씁니다.** B1 규정문의 기준값은 정동사 100개당 수동태 12개입니다.
6. **B2와 C1의 강연, 인터뷰, 토론, 규정문을 짧은 주절로만 쓰지 않습니다.** 2026년 12월까지 쓴 교재 원고에서는 이 종류가 시험 지문보다 단순했습니다.
7. **객관식은 지문을 이해해야 풀리게 만듭니다.** 정답과 오답이 지문의 단어를 비슷한 만큼 쓰게 하고, 선지의 길이를 서로 비슷하게 맞춥니다. 해설에서 선지의 길이를 근거로 들지 않습니다.

## 기준값

| 기준 | 세는 것 | 단위 |
|---|---|---|
| 주절 단위 | 주절 하나와 거기에 딸린 종속절을 합친 길이. *Ich bleibe zu Hause, weil es regnet.* = 7 | 단어 |
| 절 길이 | 정동사 하나에 딸린 단어 수. 위 문장 = 3.5 | 단어 |
| 종속절 | 종속절과 zu 부정사구 | 주절 100개당 |
| 관계절 | 관계절 | 문장 100개당 |
| 문장 괄호 | 정동사와 문장 끝 동사 사이의 단어 수. *Er hat lange in Köln gearbeitet.* = 3 | 단어 |
| 명사 앞 수식어 | 명사 앞의 형용사와 분사 | 단어 100개당 |
| 2격 | 2격 명사구 | 단어 100개당 |
| 수동태 | 수동태 | 정동사 100개당 |
| 긴 단어 | 7글자 이상인 단어 | % |
| A2 넘는 단어 | Vokalab에서 B1 이상이거나 단어장에 없는 단어 | % |

도구는 전장(정동사 앞의 단어 수)과 확장 분사구(*der von vielen erwartete Missbrauch*)도 함께 봅니다.

표의 「공식 파트」는 그 칸과 레벨, 종류가 같은 공식 시험 파트의 수입니다. 「어림」은 공식 지문에 그런 글이 없어서 다른 레벨과 종류의 값으로 계산한 칸입니다. 어림이거나 파트가 하나둘인 칸은 대강의 목표로만 씁니다.

### 읽기

| 글 종류 | 레벨 | 주절 단위 | 절 길이 | 종속절 | 관계절 | 문장 괄호 | 명사 앞 수식어 | 2격 | 수동태 | 긴 단어 | A2 넘는 단어 | 공식 파트 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 기사·설명문 | A2 | 10.0 | 7.7 | 22 | 6 | 4.3 | 3.9 | 0.4 | 4 | 21 | 8 | 4 |
| 기사·설명문 | B1 | 12.1 | 8.5 | 45 | 13 | 4.9 | 3.9 | 1.4 | 8 | 31 | 17 | 12 |
| 기사·설명문 | B2 | 12.2 | 8.9 | 39 | 13 | 5.0 | 4.4 | 1.6 | 6 | 30 | 17 | 7 |
| 기사·설명문 | C1 | 13.7 | 9.6 | 47 | 12 | 6.0 | 6.2 | 1.7 | 9 | 34 | 23 | 22 |
| 의견 | A2 | 9.5 | 7.1 | 37 | 0 | 3.9 | 3.3 | 0.0 | 1 | 16 | 4 | 어림 |
| 의견 | B1 | 11.5 | 7.7 | 60 | 4 | 4.7 | 2.8 | 0.3 | 2 | 24 | 11 | 4 |
| 의견 | B2 | 11.4 | 8.4 | 50 | 6 | 4.3 | 3.8 | 0.5 | 5 | 24 | 12 | 4 |
| 의견 | C1 | 12.7 | 8.8 | 56 | 4 | 5.4 | 5.1 | 0.6 | 6 | 27 | 17 | 어림 |
| 편지·메일 | A2 | 8.8 | 7.0 | 18 | 3 | 4.3 | 2.7 | 0.0 | 0 | 16 | 3 | 3 |
| 편지·메일 | B1 | 10.8 | 7.5 | 39 | 7 | 4.8 | 1.9 | 0.6 | 1 | 22 | 8 | 8 |
| 편지·메일 | B2 | 11.3 | 8.2 | 42 | 7 | 4.8 | 3.8 | 0.7 | 1 | 22 | 7 | 1 |
| 편지·메일 | C1 | 11.9 | 8.6 | 36 | 6 | 5.8 | 4.1 | 1.0 | 4 | 25 | 14 | 어림 |
| 규정·안내문 | A2 | 10.4 | 9.2 | 21 | 0 | 5.4 | 4.8 | 1.3 | 12 | 29 | 16 | 어림 |
| 규정·안내문 | B1 | 11.6 | 9.5 | 41 | 5 | 5.5 | 4.1 | 2.2 | 12 | 38 | 22 | 4 |
| 규정·안내문 | B2 | 12.6 | 10.6 | 30 | 3 | 7.0 | 5.4 | 2.5 | 17 | 38 | 25 | 2 |
| 규정·안내문 | C1 | 13.7 | 10.9 | 41 | 4 | 7.0 | 6.6 | 2.5 | 17 | 40 | 29 | 어림 |

### 듣기

| 글 종류 | 레벨 | 주절 단위 | 절 길이 | 종속절 | 관계절 | 문장 괄호 | 명사 앞 수식어 | 2격 | 수동태 | 긴 단어 | A2 넘는 단어 | 공식 파트 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 대화 | A2 | 7.1 | 6.6 | 6 | 1 | 3.3 | 2.1 | 0.3 | 0 | 15 | 4 | 5 |
| 대화 | B1 | 8.4 | 7.0 | 14 | 0 | 3.8 | 2.3 | 0.2 | 0 | 18 | 8 | 4 |
| 대화 | B2 | 8.5 | 7.1 | 22 | 3 | 4.2 | 2.3 | 0.2 | 4 | 21 | 9 | 2 |
| 대화 | C1 | 9.1 | 7.6 | 22 | 4 | 4.5 | 3.5 | 0.7 | 3 | 23 | 13 | 2 |
| 인터뷰·토론 | A2 | 9.1 | 7.1 | 24 | 5 | 3.9 | 2.7 | 0.2 | 0 | 17 | 4 | 2 |
| 인터뷰·토론 | B1 | 10.3 | 7.8 | 29 | 5 | 4.4 | 2.5 | 0.5 | 2 | 21 | 9 | 6 |
| 인터뷰·토론 | B2 | 9.7 | 7.5 | 36 | 8 | 4.4 | 2.7 | 0.4 | 3 | 23 | 13 | 5 |
| 인터뷰·토론 | C1 | 11.5 | 8.3 | 43 | 10 | 5.2 | 4.4 | 1.1 | 4 | 29 | 18 | 9 |
| 안내 방송·음성 메시지 | A2 | 8.8 | 7.7 | 10 | 1 | 3.4 | 2.5 | 0.8 | 1 | 20 | 8 | 4 |
| 안내 방송·음성 메시지 | B1 | 9.9 | 8.2 | 20 | 2 | 4.0 | 2.8 | 0.7 | 1 | 23 | 12 | 6 |
| 안내 방송·음성 메시지 | B2 | 10.4 | 9.2 | 20 | 4 | 5.3 | 3.3 | 1.2 | 5 | 28 | 18 | 2 |
| 안내 방송·음성 메시지 | C1 | 11.4 | 9.3 | 26 | 6 | 5.2 | 4.8 | 1.6 | 4 | 32 | 21 | 어림 |
| 강연·강의 | A2 | 10.6 | 7.9 | 36 | 8 | 4.5 | 3.3 | 0.8 | 2 | 21 | 8 | 어림 |
| 강연·강의 | B1 | 11.7 | 8.4 | 37 | 6 | 5.2 | 3.2 | 0.8 | 2 | 24 | 11 | 4 |
| 강연·강의 | B2 | 11.2 | 7.9 | 65 | 12 | 4.5 | 3.1 | 0.6 | 3 | 26 | 14 | 2 |
| 강연·강의 | C1 | 13.4 | 9.2 | 55 | 15 | 6.1 | 5.4 | 1.6 | 5 | 33 | 21 | 7 |

### 공식 시험의 글 한 편 길이 (단어)

| 글 종류 | A2 | B1 | B2 | C1 |
|---|---|---|---|---|
| 기사 | 160–190 | Goethe 180–210, telc 300–450 | Goethe 330–420, telc 250–300 | 250–670, telc C1 HS의 가장 긴 글 970 |
| 편지 | 230–260 | Goethe 320–340, telc 130–200 | 230 | |
| 의견 한 편 | | 35–80 | 130–155, 짧은 것 35–55 | |
| 대화 | 220–250, 짧은 것 45–65 | 460–470 | 75–95 | 400–410 |
| 인터뷰·토론 | 195–215 | 430–800 | 420–760 | 290–1140 |
| 강연·안내 | | 395–410 | 390–420 | 420–1070 |
| 방송·메시지 | 20–65 | 45–105 | 50–155 | |

교재 글의 길이는 교재의 규칙(예: C1 글 270–380단어)을 따릅니다. 이 표는 참고용입니다.

## 고치는 방법

### 쉽게

- **관계절을 주절로 바꿉니다.**
  - 전: *Beim Kasseler „Wanderessen“ kochen zweimal im Jahr fast hundert Menschen füreinander, von denen sich die meisten vorher noch nie gesehen haben.*
  - 후: *Beim Kasseler „Wanderessen“ kochen zweimal im Jahr fast hundert Menschen füreinander, und die meisten von ihnen haben sich vorher noch nie gesehen.*
- **한 문장을 둘로 나눕니다.**
  - 전: *Für viele Familien, die von der Landwirtschaft leben, bedeutet die Versalzung ihrer Böden deshalb den Verlust ihres Einkommens.*
  - 후: *Viele Familien leben von der Landwirtschaft. Für sie bedeutet die Versalzung ihrer Böden deshalb den Verlust ihres Einkommens.*
- 긴 합성어를 짧은 말로 바꾸고, B2 이상의 단어를 같은 뜻의 쉬운 단어로 바꿉니다. 도구가 그런 단어를 뽑아 줍니다.

### 어렵게

- **종속절을 명사구로 바꾸고 절을 길게 합니다 (C1).**
  - 전: *Solange auf einer Straße wenig los ist, spielen kleine Unregelmäßigkeiten keine Rolle. Wird der Verkehr dichter, ändert sich das.*
  - 후: *Bei geringem Verkehrsaufkommen spielen kleine Unregelmäßigkeiten keine Rolle, mit zunehmender Verkehrsdichte ändert sich das jedoch grundlegend.*
- **짧은 주절을 묶고 부사어와 2격을 더합니다 (C1 강연).** 전은 −3.4, 후는 +1.2입니다.
  - 전: *Beginnen wir im Jahr 1885. Der Psychologe Hermann Ebbinghaus veröffentlicht eine Arbeit über das Gedächtnis. Seine einzige Versuchsperson ist er selbst. Ebbinghaus lernt Listen von Silben, die keinen Sinn ergeben, und prüft später, wie viel davon übrig geblieben ist. Das Ergebnis: Schon nach einer Stunde ist mehr als die Hälfte verloren. Danach vergisst er immer langsamer.*
  - 후: *Im Jahr 1885 veröffentlicht der Psychologe Hermann Ebbinghaus eine Arbeit über das Gedächtnis, in der er selbst die einzige Versuchsperson ist. Er lernt lange Listen von sinnlosen Silben auswendig und prüft in immer größeren Abständen, wie viel davon übrig geblieben ist. Bereits nach einer Stunde ist mehr als die Hälfte des gelernten Materials verloren. In den folgenden Tagen schreitet das Vergessen dagegen immer langsamer voran.*
- **규정문을 수동태로 씁니다 (B1부터).**
  - 전: *Geschlossene Schuhe sind Pflicht. Schals, Halsketten und lockere Kleidungsstücke gehören unbedingt in die Garderobe.*
  - 후: *Während der Fahrt müssen geschlossene Schuhe getragen werden. Schals, Halsketten und lockere Kleidungsstücke müssen vor Beginn des Rennens in der Garderobe abgegeben werden.*

## 같은 소재로 쓴 네 레벨의 기사

문장의 모양을 견줄 수 있게 새로 지은 글입니다. 네 편 모두 제 레벨에서 적합으로 나옵니다. 내용은 지어낸 것이므로 교재에 사실로 옮기지 않습니다.

**A2** (문장 −0.1, 단어 −0.7)

> In der Gartenstraße steht seit April ein alter Schrank mit vielen Büchern. Jeder darf dort ein Buch mitnehmen und muss nichts bezahlen. Die Idee kommt von Petra Lang, die früher in einer Buchhandlung gearbeitet hat. „Viele Leute werfen gute Bücher weg, weil sie zu Hause keinen Platz mehr haben“, sagt sie. Am Anfang haben nur ein paar Nachbarn mitgemacht. Jetzt kommen jeden Tag ungefähr dreißig Menschen aus dem ganzen Viertel zum Schrank. Besonders beliebt sind Krimis und Kinderbücher. Jeden Samstag räumt Frau Lang mit ihrer Tochter den Schrank auf. Wenn das Wetter schön ist, trinken sie danach mit den Besuchern Kaffee. So hat Frau Lang in diesem Sommer viele nette Leute aus der Straße kennengelernt.

**B1** (문장 +0.3, 단어 −0.4)

> Seit April steht in der Gartenstraße ein öffentlicher Bücherschrank, aus dem sich jeder kostenlos bedienen darf. Die Idee stammt von der ehemaligen Buchhändlerin Petra Lang. Weil immer wieder gut erhaltene Bücher im Müll landeten, stellte sie im Winter einen Antrag bei der Stadtverwaltung. Schon nach sechs Wochen wurde der Platz vor der alten Apotheke genehmigt. Die Kosten des Projekts hat ein Verein aus dem Stadtteil übernommen. Inzwischen tauschen dort täglich etwa dreißig Menschen ihre Bücher. Besonders gefragt sind Krimis, während Kochbücher oft monatelang stehen bleiben. Zweimal in der Woche kontrollieren freiwillige Helfer, ob der Schrank sauber und ordentlich ist. Nach Meinung der Buchhändlerin geht es aber nicht nur ums Lesen. Vor dem Schrank unterhalten sich jetzt auch Nachbarn, die früher ohne ein Wort aneinander vorbeigegangen sind.

**B2** (문장 −0.1, 단어 −0.2)

> In vielen Städten gehören öffentliche Bücherschränke inzwischen zum Alltag. Das Prinzip ist einfach: Wer ein Buch herausnimmt, muss weder etwas bezahlen noch das Buch nach einer bestimmten Zeit zurückbringen. Trotzdem sind die Schränke nach Angaben der Städte das ganze Jahr über gut gefüllt. Am Anfang hatten viele Leute befürchtet, dass Händler die wertvollen Bücher mitnehmen und im Internet verkaufen würden. Solche Fälle kommen zwar vor, sind aber offenbar die Ausnahme. Viel häufiger ärgern sich die Helferinnen und Helfer über Lexika und Taschenbücher, die niemand mehr lesen möchte. Der größte Vorteil der Schränke liegt für die Anwohner ohnehin nicht im Lesen. Am Bücherschrank kommen Menschen miteinander ins Gespräch, die sich im Alltag sonst kaum begegnen würden. Aus diesem Grund werden neue Schränke in einigen Stadtteilen gezielt neben Spielplätzen oder Haltestellen aufgestellt.

**C1** (문장 +1.1, 단어 −0.2)

> Der öffentliche Bücherschrank ist für die Stadtforschung ein interessanter Fall, weil hier ein Tausch ohne Geld, ohne Aufsicht und ohne schriftliche Regeln funktioniert. Nach der klassischen Wirtschaftstheorie müsste ein solcher Schrank innerhalb weniger Wochen leer geräumt sein. Tatsächlich stellt sich in den meisten Stadtteilen jedoch ein Gleichgewicht zwischen Geben und Nehmen ein. Erklärt wird das häufig mit der Kontrolle durch die Nachbarschaft: Wer beim Tauschen regelmäßig gesehen wird, möchte nicht als rücksichtslos gelten. Diese Deutung greift allerdings zu kurz, denn auch an Bahnhöfen und anderen Orten, an denen sich kaum jemand kennt, bleibt der von vielen erwartete Missbrauch aus. Überzeugender ist die Annahme, dass der geringe Preis der Bücher den Weiterverkauf unattraktiv macht, während ihr persönlicher Wert die Bereitschaft zur Weitergabe erhöht. Auf teure Gegenstände lässt sich das Modell demnach nicht ohne Weiteres übertragen.

## 모의고사 지문을 잴 때

모의고사를 만들 때는 비공개 저장소 SODA-Modelltest-QUELLEN의 `gemeinsam/niveau/`를 씁니다. 시험과 파트별 기준값과 회차 하나를 통째로 재는 도구가 있습니다. 글 하나만 잴 때는 여기서도 됩니다.

시험과 파트를 적으면 같은 파트의 공식 지문과 견줍니다. 파트 이름을 틀리게 적으면 쓸 수 있는 이름이 모두 나옵니다.

```
python3 tools/niveau/niveau.py 글.txt --pruefung "telc B1" --teil LV2
```

## 한계

- 판정은 문장 구조와 단어만 봅니다. 주제, 추론이 필요한 정도, 말하는 속도는 재지 않습니다.
- 공개된 공식 모의시험만 쟀습니다. 실제로 출제된 지문과 어린이, 청소년만을 위한 시험은 재지 않았습니다.
- 끝맺은 문장이 없는 줄(제목, 주소, 목록, 표, 도표)은 빼고 잽니다.
- 문장 100개를 직접 읽어 확인했을 때 잰 값의 1%쯤이 틀렸습니다.

## 파일과 출처

```
niveau.py                재는 도구. 파이썬 3만 있으면 됩니다. 기준값 표는 --tafel 로 다시 뽑습니다
satz.py                  문장 분석 (종속절, 관계절, 문장 괄호, 수동태 등을 셈)
daten/referenz.json      공식 지문에서 잰 값. 지문은 들어 있지 않습니다
daten/stufen.json.xz     Vokalab 단어의 레벨 (2026.12.27)
daten/formen.json.xz     동사와 형용사의 변화형
daten/woerter.json.xz    변화형과 기본형, 자주 쓰는 단어
```

`niveau.py`, `satz.py`와 `daten/`의 파일은 SODA-Modelltest-QUELLEN의 `gemeinsam/niveau/`와 같은 사본입니다. 고치면 두 곳을 함께 고칩니다.

`formen.json.xz`와 `woerter.json.xz`는 [simplemma](https://github.com/adbar/simplemma)의 독일어 사전(자료: ODbL, CC BY, CC BY-SA)과 [wordfreq](https://github.com/rspeer/wordfreq)(자료: CC BY-SA 4.0)에서 뽑았습니다. 두 파일은 같은 조건으로 쓸 수 있습니다.
