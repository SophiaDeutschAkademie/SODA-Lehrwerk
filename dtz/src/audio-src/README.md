# dtz/src/audio-src

DTZ Modelltest 1–5의 듣기 음원(MP3)을 만든 스크립트입니다(2026.12.25). 학생은 이 폴더를 쓰지 않습니다.
음원은 공식 연습 음원(gast.de 「Der DTZ auf einen Blick」, Übungssatz 1·2)을 재서 순서, 쉼, 신호음, 배경음의 크기, 말 속도를 맞췄습니다. 잰 값은 `messung-offiziell.md`에 있습니다. 배경음은 공식 음원에 배경음이 있는 자리에만 넣습니다.

| 파일 | 내용 |
|---|---|
| `besetzung.py` | 회차마다의 등장인물과 목소리(ElevenLabs voice_id), 진행자 |
| `segmente.py` → `segmente.json` | 녹음 목록(한 사람의 말을 한 번에 녹음). 시험 본문 `content/dtzN.py`(모의 고사 프로젝트 문서 `DTZ-Modelltest-N-content.py`)를 읽습니다. `node`는 flow의 노드, `gen`은 쓴 녹음, `alt`는 바꾸기 전 녹음 |
| `holen.py` | ElevenLabs 실행 결과(creative_get_flow_run_status를 저장한 파일)에서 녹음을 `roh/`로 내려받습니다 |
| `sauber.py`, `messen.py`, `luecken.py`, `tempo.py` | 잡음 줄이기와 크기 맞추기, 받아 읽어 단어 시간 재기, 이상한 쉼과 소리 찾기, 속도 미리 보기 |
| `stimmen.py` | 목소리가 서로 비슷한지 비교합니다(코사인 값). 같은 회차 안에서는 0.6보다 작게, 진행자와도 비교합니다. 계산 프로그램은 `stimme.c`(sherpa-onnx C API)입니다 |
| `klangliste.py`, `klang.json`, `klangladen.py`, `hoerbild.py` | 배경음과 음악 69개의 프롬프트와 노드, 내려받기, 소리 분류 |
| `klang.py` | 장면(전화, 자동 응답기, 안내 방송, 라디오, 대화, 의견)마다의 소리 처리와 배경음 크기 |
| `bau.py` | `python3 bau.py 1`(또는 2–5, `--nur 3`이면 Aufgabe 3만)로 MP3를 조립합니다. 글마다 −16 LUFS, 최고점 −2 dBTP 아래, 128 kbit/s, 모노 |
| `pruef.py` | 완성된 MP3를 다시 받아 읽어 대본과 비교하고 크기, 최고점, 쉼을 잽니다 |

- ElevenLabs flow: 목소리 1·2회 `oWQcpvv06TlZm70paOnE`, 3–5회 `OO9ZE8NVsd1mHbdnKAXc`, 배경음과 음악 `0NmBEnN7WHGbg9nFJYkn`. 모델은 eleven_v4와 eleven_text_to_sound_v3입니다. 실행할 때 `generations_count: 1`을 적습니다.
- 받아 읽기는 sherpa-onnx(무료)로 합니다. 환경 변수: `SHERPA`, `SHERPA_MODELL`(parakeet-tdt-0.6b-v3), `CED_MODELL`(소리 분류), `STIMME_PROG`와 `STIMME_MODELL`(목소리 비교, WeSpeaker resnet34).
- 새 회차: `besetzung.py`에 등장인물을, `klang.py`의 `SZENE`에 장면을 더한 뒤 위 순서대로 실행합니다. 완성된 MP3를 `dtz/`에 넣고 `data/mtN.json`의 길이를 고칩니다.
