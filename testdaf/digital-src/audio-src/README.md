# audio-src

디지털 TestDaF Modelltest의 듣기·말하기 음성(MP3)을 만드는 원본입니다. 완성된 MP3는 `testdaf/audio/N/`에 있습니다. 열려 있는 Modelltest 1–5를 모두 이 스크립트로 조립했습니다(2026.12.26). 1–3회의 듣기 본문과 말하기 발언은 대부분 2026.12.1–2에 녹음한 것이고, 지시문과 상대방의 말은 새로 녹음했습니다. 1회 듣기 3 · 5 · 6 · 7과 듣기 4의 대사 두 개는 2026.12.27에 문장을 쉽게 고치고 다시 녹음했습니다(아래 「1회를 고친 일」).

| 파일 | 내용 |
|---|---|
| `besetzung.py` | 배역: 회차와 역할마다 목소리 번호와 이름 |
| `segmente.py` | `../data/mtN.json`의 대본과 지시문에서 숫자를 글자로 풀어 읽을 글을 만들고 `segmente.json`을 채웁니다. 말하기의 첫 안내(`EINLEITUNG`), 상대방이 거는 말(`FRAGE`), 감정 표시(`TON`), 발음(`ERSETZEN`), 다시 녹음한 단락(`ERSATZ`, 1–3회는 `VERLESEN`), 녹음한 뒤에 대본이 바뀐 곳(`FRUEHER`)도 여기에 있습니다 |
| `segmente.json` | 녹음 232개: 이름, 목소리, 읽는 글, ElevenLabs 노드(`node`)와 생성 번호(`gen`), 2026.12.27의 녹음은 `flow`도. 4·5회는 한 글에서 한 사람이 하는 말이 모두 한 녹음에 들어 있습니다(49개). 1–3회의 옛 녹음은 대사마다 따로이고, `gruppe`가 같은 사람의 대사를 묶습니다 |
| `gleich.json` | 모든 회차에 똑같이 나오는 지시문 문장이 4·5회 녹음의 어디에 있는지 적은 표(`segmente.py`가 만듭니다) |
| `holen.py` | 생성이 끝난 녹음을 `roh/`에 내려받고 생성 번호를 적습니다 |
| `messen.py`, `mit.py`, `mitlesen.c` | 무료 인식기로 받아써 대본과 비교하고, 문장과 대사가 끝나는 때를 `messung.json`에 적습니다 |
| `luecken.py`, `boden.py` | 문장 가운데의 긴 쉼과 글자에 없는 소리를 찾습니다 / 쉬는 곳의 잡음을 잽니다 |
| `rauschen.py`, `rauschen.json` | 녹음에 고르게 깔린 잡음을 재고, 줄일 양을 적습니다(4·5회의 값은 `bau.py`의 `RAUSCHT`에 있습니다) |
| `horch.py`, `horchliste.py`, `horchfertig.py`, `zweit.py` | 의심스러운 곳을 다섯 번 다시 받아씁니다 / 여러 곳을 한 번에 / 완성된 파일에서 / 두 번째 인식기(Whisper turbo)로 확인합니다 |
| `abdruck.py`, `alte_stimmen.py`, `vorhoeren.py`, `stimmab.c` | 목소리 지문으로 같은 사람인 목소리를 찾습니다 / 열려 있는 회차의 목소리를 후보와 비교합니다 / 후보 목소리의 견본을 받아 높이·빠르기·잡음을 잽니다 |
| `bau.py` | 녹음을 자르고 붙여 시험 화면용 MP3 30개, 시간표(`fertig/zeitenN.json`), 과제별 완성본 7개(`fertig/ganz/`)를 만듭니다 |
| `bau_teil.py` | 옛 녹음을 내려받을 수 없는 회차(1–3회)에서 듣기 몇 개만 다시 만듭니다. 글 전체를 새로 녹음했으면 `H3`, 대사 몇 개만 바꿨으면 `H4:6,7`처럼 적습니다. 바꾸지 않은 대사는 지금 있는 MP3에서 잘라 씁니다 |
| `pruef.py` | 완성된 MP3를 대본과 비교하고 크기, 최고점, 쉬는 곳의 정적을 확인합니다 |
| `einsetzen.py` | MP3를 `testdaf/audio/N/`에 복사하고 시간, 첫 안내, 상대방의 말을 `../data/mtN.json`에 적습니다. `ohne_audio`도 지웁니다 |
| `ablauf.py` | 시험 화면을 빠르게 돌려 음성, 쉼, 녹음이 나오는 순서를 적습니다(localhost에서만) |
| `hoer.py`, `lautheit.py` | 위 스크립트가 함께 쓰는 함수 |

## 음성을 트는 방식

testdaf.de의 디지털 TestDaF 예시 녹음을 재서 맞췄습니다. 녹음은 재기만 했고, 문장은 쓰지 않았습니다.

**듣기.** 지시문 → 문항 읽는 시간 → 음성 한 번 → 정리 시간입니다. 지시문은 「Aufgabe N.」 없이 바로 시작하고 화면의 글을 끝까지 읽습니다.

| 과제 | 지시문 가운데의 쉼(초) | 지시문 뒤(초) | 음성 뒤(초) | 말의 빠르기(음절/분) |
|---|---|---|---|---|
| 1 대화 | 1,5 · 1,7 · 1,0 · 1,5 | 15 | 20 | 280까지 |
| 2 토론 | 1,2 · 1,0 | 4 | 180 | 285까지 |
| 3 강의 | 1,2 · 1,2 · 1,2 · 1,0 · 1,0 | 4 | 150 | 249까지 |
| 4 영상 토론 | 1,3 · 1,0 · 2,0 · 1,6 | 45 | 45 | 279까지 |
| 5 영상 강의 | 1,3 · 1,6 · 1,5 | 10 | 180 | 281까지 |
| 6 강연 | 1,7 · 1,6 · 1,6 · 1,0 | 90 | 90 | 251까지 |
| 7 낱말 | 1,0 · 1,1 · 1,2 · 1,1 | 2 | 20 | 254까지 |

2 · 3 · 7번은 실제 시험에서도 읽는 시간이 따로 없고 몇 초만 쉽니다.

**말하기.** 첫 안내(과제의 종류, 준비 시간, 말하는 시간) → 2,2초 → 상황과 과제 → (3번 글 읽기, 4번 그래프 30초와 발언, 6번 발언) → 준비 시간 → 상대방이 말을 겁니다(3–6초) → 바로 말하는 시간입니다. 준비와 녹음을 알리는 신호음은 없습니다. 첫 안내와 상대방의 말은 우리가 쓴 문장입니다.

**배경음, 음악, 신호음은 넣지 않습니다.** 예시 녹음 어디에도 없습니다. 쉬는 곳의 소리는 말보다 37–62 dB 작습니다. 우리 음성의 대사 사이와 읽는 시간은 완전히 조용합니다.

## 목소리

모든 목소리는 `eleven_v4`이고, 지시문을 읽는 사람(모든 회차에서 Clara Modern Narration)을 빼면 다섯 회차의 105개 역할에 서로 다른 목소리 105개를 썼습니다. 다른 시리즈(telc A2 · B2 · C1 Hochschule 등)에 나온 목소리도 들어 있습니다. 다음 TestDaF 회차에는 여기 있는 목소리를 다시 쓰지 않습니다.

| 회차 | 듣기 1 | 듣기 2 | 듣기 3 | 듣기 4 | 듣기 5 | 듣기 6 | 듣기 7 |
|---|---|---|---|---|---|---|---|
| 1 | Malik: Leon · Ronja: Emily | 사회 Tilmann Roth · Wessel: Irene wise · Asmus: Richard | Felix Brandt | 사회 Nina Berg · Barthel: Elke Collins · Wieland: Adrian Documentary | Elisa | Marco | Melissa |
| 2 | Lena: Juna · Jonas: Charlie | 사회 Ramona · Leitner: Kiri · Groth: Konrad Fichte | Emilia | 사회 Jones · Wehrmann: Judith Maas · Albrecht: Oliver Wagner | Aurel Rieger | Victoria | Jörn Stock |
| 3 | Selin: Paula · Niklas: Christian | 사회 Freddy Flow · Heinemann: Mila Warm · Ludwig: Ben Johanson | Jonas Flammersfeld | 사회 Mila Engaging · Petersen: Ivan · Yilmaz: Hannah | Susanne K | Joerg | Ana |
| 4 | Marlene: Merle · Levin: Timon | 사회 Carola Ferstl · Rautenberg: Nadja · Stolze: Christoph | Frau Dr. Hansen | 사회 Henrik Brenner · Castell: Eleonore · Noll: Steffen | Monika | Thomas | Andy Documan |
| 5 | Samuel: Chris Caller · Frieda: Katja | 사회 Alexander · Kastner: Natalie · Wintersberg: Eric | Explainer Erwin | 사회 Gesa Tess · Santoro: Dr Anna Mia · Hollmann: Hans | Clara warm | Mary K. | Helena |

| 회차 | 말하기 4 발언 | 말하기 6 발언 | 말을 거는 사람(1–7) |
|---|---|---|---|
| 1 | Jonas Falk | Scarlett | Svenja · Lars · Ela · Petra · Stefan · Susi · Tim Talker |
| 2 | Janine | Maxim | Jonathan · Fiona · Annika · Rainer Dubois · Sabine · Arthur · Ann Christine |
| 3 | Noah | Rika Sturm | Silke Silky · Jonas · Sebastian · Eleonore · Guide George · Irene velvety · Erik Johannsen |
| 4 | Julia | Maxim | Juri · Sina · Jakob · Wilmes-Doku · Birgit · Adrian · Daniela |
| 5 | Lennart | Klara | Julius Berger · Simona · Simin Jung · Antje D · Tom · Bärbel · Oliver |

목소리 지문을 비교하면 같은 회차 안에서는 가장 비슷한 두 사람도 0,62입니다(같은 사람은 0,8부터). 라이브러리에는 한 사람이 다른 이름으로 올린 목소리가 있으므로 이름만 보고 고르지 않습니다. 2회에서는 그런 목소리 때문에 듣기 2의 사회자와 말하기 4의 발언이 지시문을 읽는 사람과 같게 들리고 Leitner 교수가 듣기 4의 Wehrmann 박사와 같게 들려서, 세 역할을 새 목소리로 다시 녹음했습니다(2026.12.26). 같은 사람의 목소리: Clara Modern Narration = Emma Corporate Professional = Toni – Klar & Engagiert, Lea Voss = Judith Maas. 회차가 다르면 같은 사람으로 보이는 목소리가 몇 쌍 있습니다(1회 Lindqvist와 2회 Brandt, 1회 듣기 4 사회자와 2회 Wehrmann, 1회 말하기 4 발언과 2회 Jonas, 1회 말하기 7과 4회 듣기 4 사회자, 2회 말하기 7과 5회 듣기 4 사회자).

## 정한 것

- 녹음마다 **한 번만** 생성합니다(`generations_count: 1`).
- 다시 만든 것(4·5회): 넷입니다. 4회 듣기 1의 Levin은 너무 빨라서(1분 335음절) `[slowly]`를 붙여 다시 녹음했고, 세 단락은 한 낱말이 다르게 들려서 그 단락만 발음 기호를 넣어 다시 녹음했습니다(4회 듣기 5의 「Nest」와 「Nährboden」, 5회 듣기 1의 「pünktlich」).
- 다시 만든 것(1–3회): 위의 세 역할과 세 단락입니다. 1회 듣기 3의 첫 단락은 녹음한 뒤에 대본이 바뀌었고, 1회 듣기 3의 여섯째 단락(「hallt」)과 2회 듣기 6의 다섯째 단락(「entstand」)은 인식기가 다른 낱말로 들었습니다. 1회 듣기 3은 12.27에 전체를 새로 녹음했습니다.
- 지시문은 62개 단락 가운데 46개가 모든 회차에 똑같습니다. 이 단락은 한 번 녹음한 것(4회, 없으면 5회)을 함께 쓰고, 회차마다 그 회차에만 있는 16개만 녹음합니다. 같은 문장을 따로 녹음한 4회와 5회를 비교하면 목소리와 말투가 구별되지 않습니다.
- 크기: 대사와 지시문마다 완성된 MP3에서 −16 LUFS(차이 0,25 안), 최고점 −2 dBTP 이하, 128 kbit/s 모노 44,1 kHz.
- 빠르기: 예시 녹음에서 잰 값보다 빠르지 않습니다. 문장 사이를 먼저 늘리고, 그래도 빠르면 최대 13,5 %까지만 느리게 합니다. 한 사람의 대사는 모두 같은 비율로 느리게 합니다. 말하기에서 상대방이 거는 짧은 말은 문장 사이를 빼고 1분에 300음절까지입니다.
- 고르게 깔린 잡음을 줄인 녹음: 4·5회 12개(`bau.py`의 `RAUSCHT`), 1–3회 52개(`rauschen.json`, 최대 16 dB).
- 크레딧: 4·5회는 녹음 49개와 다시 만든 것에 약 30,000입니다(요금이 따로 정해진 목소리의 추가분 포함). 1–3회를 바꾸는 데는 녹음 33개에 약 7,100이 들었습니다. 예시 녹음을 재느라 받아쓰기에 약 1,600이 더 들었습니다. 우리 음성의 받아쓰기 확인은 무료 인식기로 합니다.
- 크기: 한 회차의 MP3 30개가 약 27 MB입니다.

녹음 파일은 저장소에 올리지 않습니다. `segmente.json`의 번호로 ElevenLabs에서 다시 내려받을 수 있습니다(크레딧이 들지 않음). flow는 4·5회 `B8Xw7qEY6QxoKeLWC0m0`, 1–3회에 새로 넣은 녹음 33개 `jO2664TEzN1sUhZefI9A`(이 가운데 1회 듣기 3의 둘은 이제 쓰지 않음), 12.27에 1회에 넣은 녹음 9개 `hULFJtc3Xue7ffkFSpP9`입니다. 1–3회의 옛 녹음 143개는 옛 flow가 지금 연결된 계정에서 열리지 않습니다. 이 가운데 고칠 대사가 생기면 그 사람의 대사를 새로 녹음하거나, `testdaf/audio/N/`의 완성본에서 다른 대사를 잘라 씁니다.

## 1회를 고친 일(2026.12.27)

1회는 읽기 1 · 6과 듣기 3–7의 관계문과 부문장이 공식 문제보다 훨씬 많았습니다. 문항과 정답은 그대로 두고 문장만 나누거나 줄였습니다.

- 새로 녹음한 것: 듣기 3 · 5 · 6 · 7 전체(한 사람이 한 녹음), 듣기 4의 6번째(사회자)와 7번째(Wieland) 대사. 목소리는 전과 같습니다. 크레딧 5,386.
- 듣기 3의 3 · 5 · 6단락은 한 번 더 녹음했습니다(「Sabine」, 「Teppiche」, 「hallt」). 「hallt」는 밝은 l 때문에 인식기가 자주 「heilt」나 「hält」로 적지만, 모음은 [a]입니다.
- 순서: `mt1.json` 고치기 → `segmente.py` → 생성 → `messen.py` → `rauschen.json`에 새 녹음 넣기 → `bau_teil.py 1 <전의 mt1.json> H3 H5 H6 H7 H4:6,7 --einsetzen` → `build-digital.py`.

## 새 회차 만들기

1. 이 폴더를 작업 폴더로 복사합니다. `besetzung.py`의 `B`에 회차와 배역을, `segmente.py`의 `FRAGE`에 상대방의 말 일곱 개를 넣고 `segmente.py`를 실행합니다. 대본은 환경 변수 `TESTDAF`(`testdaf` 폴더)의 `digital-src/data/mtN.json`에서 읽습니다. 작업 중인 회차의 `mtN.json`은 비공개 저장소에 있으므로 먼저 복사해 둡니다(`../README.md` 「작업 중인 회차 열기」 1번). 읽을 글이 `offen/`에 나옵니다. 숫자, 외국 이름, 약자는 `ERSETZEN`에서 풀어 씁니다. 모든 회차에 똑같은 지시문 문장은 저절로 빠지고 `gleich.json`에 적힙니다. 4·5회의 지시문 녹음(`4N-…`, `5N-…`)도 `roh/`에 있어야 합니다.
2. ElevenLabs에서 녹음마다 음성 노드(`eleven_v4`, `voice_id`와 `language_code: de`를 함께)를 만들고, `estimate_only`로 값을 본 뒤 한 번씩 실행합니다. 한 번에 20개까지입니다. 결과(`creative_get_flow_run_status`)를 파일로 저장합니다.
3. `holen.py <결과 파일>` → `messen.py` → `luecken.py` → `abdruck.py` → `rauschen.py` 순서로 실행하고, 같은 회차에서 0,7을 넘는 두 목소리가 있으면 하나를 바꿉니다. 다르게 읽은 곳은 `horchliste.py`로 다시 확인합니다. 두 인식기가 똑같이 다르게 들으면 그 단락만 `ERSATZ`에 넣어 다시 녹음합니다.
4. `bau.py N` → `pruef.py N` → `einsetzen.py N`. 그다음 `testdaf/`에서 `python3 digital-src/build-digital.py`와 `python3 digital-src/build-index.py`를 실행합니다.
5. 저장소 맨 위에서 `python3 -m http.server 8765`를 켜고 `ablauf.py N hoeren`, `ablauf.py N sprechen`으로 순서를 확인합니다.
6. 나머지는 `../README.md`의 「작업 중인 회차 열기」 순서를 따릅니다.

`ffmpeg`, `numpy`, `scipy`와 무료 인식기 sherpa-onnx가 필요합니다. 환경 변수 `SHERPA`에 프로그램 폴더, `SHERPA_MODELL`에 `sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8` 폴더, `WHISPER`에 `sherpa-onnx-whisper-turbo` 폴더, `MITLESEN`과 `STIMMAB`에 `mitlesen.c`와 `stimmab.c`로 만든 프로그램, `STIMMAB_MODELL`에 화자 인식 모델(WeSpeaker, `.onnx`)을 적습니다.
