# testdaf/digital-src

디지털 TestDaF 모의고사의 목록 페이지(`../index.html`)와 시험 화면(`../digital.html`)의 원본입니다. 학생은 이 폴더를 쓰지 않습니다.
화면 모양은 SODA-Goethe·SODA-TELC Modelltest와 같습니다(색, 글꼴, 머리 막대, 시작 화면의 Hinweise, 과제 탭, 아래 막대, 결과 화면, 다크 모드, 「선생님께 제출하기」).

| 파일 | 내용 |
|---|---|
| `template.html` | 시험 화면 코드. 모든 Modelltest가 함께 씁니다. 이 파일을 직접 고칩니다 |
| `data/mtN.json` | Modelltest N의 지문, 문항, 정답, 근거(`beleg`), 듣기 스크립트와 시간(`transkript`의 `start`·`end`), 쓰기·말하기 과제와 모범 답안. 열려 있는 회차(1–5)만 있습니다 |
| `data/in-arbeit.json` | 아직 열지 않은 회차(6–10)의 번호와 목록에 보이는 제목. 문제와 정답은 비공개 저장소에 있습니다(아래 「작업 중인 회차 열기」) |
| `audio-src/` | 듣기·말하기 음성을 만드는 스크립트와 목소리 목록. 설명은 그 폴더의 `README.md` |
| `build-digital.py` | `data/`와 `template.html`로 `../digital.html`을 만듭니다. `--offline 파일`이면 인터넷 없이 여는 단일 파일(Modelltest 하나, 음성·글꼴 포함, 제출하기 없음) |
| `build-index.py` | `../index.html`(표지 · 디지털 목록 · Modelltest별 페이지)을 만들고, 끝나면 저장소의 접속자 신호 코드(`tools/presence.py`)를 넣고 `tools/seo.py`를 실행합니다 |
| `index-style.css` | 목록 페이지 스타일(SODA-TELC `index-style.css`와 같음, 만들 때 글꼴 이름 앞에 `SODA Deutsch`와 `Pretendard Variable`을 더함). 「작업 중」 줄(`.toc .soon`)도 여기에 있습니다 |
| `soda-theme.py` | 다크 모드 스위치, 목차 버튼(목록 페이지), 접속 집계, 학습 저장 스크립트를 넣습니다. SODA-TELC `tools/soda-theme.py`의 사본이므로 그쪽이 바뀌면 함께 바꿉니다 |
| `logo-small.png`, `logo-index.png` | 시험 화면, 목록 페이지의 로고 |

음성은 `../audio/N/`(N = Modelltest 번호)에 있습니다. 파일 이름은 data의 `narr`, `audio`, `beitrag_audio`, `frage_audio` 값입니다(예: `N-H1.mp3` 듣기 1 지시문, `H1.mp3` 듣기 1 본문, `S4-B.mp3` 말하기 4의 발언, `S4-F.mp3` 말하기 4에서 상대방이 거는 말).
독일어 글씨체는 Lehrwerk의 `../../assets/schrift/deutsch.css`, 한글은 `../../assets/pretendard.css`를 씁니다. 단일 파일에는 독일어 글씨체와, 한글 가운데 화면에 쓰인 글자의 조각만 넣습니다.

## 다시 만들기

```
python3 digital-src/build-digital.py
python3 digital-src/build-index.py
python3 digital-src/build-digital.py --offline "/경로/TestDaF Modelltest 2 digital.html" --mt 2   # 필요할 때만(번호를 빼면 가장 높은 번호)
```

명령은 `testdaf/`에서 실행합니다. 두 빌드 모두 다크 모드 블록을 자동으로 넣습니다.

## 시험 화면

- 주소: `digital.html#N-lesen`, `#N-hoeren`, `#N-schreiben`, `#N-sprechen`, 전체 시험 `#N-gesamt`, 정답과 스크립트 `#N-loesungen`. 주소 없이 열면 `index.html#digital`로 갑니다(단일 파일은 영역 고르는 화면).
- 진행: 과제 7개(쓰기 2개)를 정해진 순서와 시간으로 풀고, 끝낸 과제로 돌아갈 수 없습니다. 읽기·쓰기는 과제마다 시간이 있고(1분 남으면 빨간색), 듣기는 지시문 → 읽기 시간 → 음성 1회 → 정리 시간, 말하기는 지시문 → (읽기·그래프·발언 듣기) → 준비 → (상대방의 말) → 녹음입니다(마지막 10초 빨간색).
- 음성을 트는 방식은 모든 회차에서 실제 디지털 TestDaF 녹음에 맞췄습니다(2026.12.26, 잰 값은 `audio-src/README.md`). 화면은 data를 보고 정합니다.
  - 듣기의 `lesen`이 5초보다 짧으면(2 · 3 · 7번, 4 · 4 · 2초) 「Lesezeit」라고 적지 않고, 시작 화면의 Hinweise에도 그 과제는 몇 초 뒤에 시작한다고 적습니다.
  - 말하기 과제에 `einleitung`(첫 안내)이 있으면 상황 위에 보입니다. `frage`(상대방의 말), `frage_sprecher`(이름), `frage_audio`가 있고 `phasen`의 `sprechen` 앞에 `['frage', 초]`가 있으면, 준비 시간 뒤에 상대방의 말을 튼 다음 바로 녹음합니다. 이때는 준비·시작·끝을 알리는 신호음이 나지 않습니다. 결과 화면과 정답 화면에는 그 말이 글로 나옵니다.
  - 이 값들은 `audio-src/einsetzen.py`가 data에 적습니다. `frage`가 없으면 준비·시작·끝에 신호음이 납니다(지금 열려 있는 회차에는 모두 `frage`가 있습니다).
- 시험 모드와 연습 모드: 연습 모드는 시간이 끝나도 넘어가지 않고, 듣기 음성을 멈추거나 10초 뒤로·처음부터 들을 수 있고, 말하기 단계를 건너뛸 수 있습니다.
- 전체 시험: Lesen → Hören → 쉬는 시간 30분(줄일 수 있음) → Schreiben → Sprechen. 영역이 끝날 때마다 결과를 저장하고 자동 제출합니다. 마지막 화면에 네 영역의 결과와 녹음이 있습니다.
- 저장: 학생 브라우저 localStorage `sodaTestDaF.v1.mtN.<영역>.state`(진행 중), `.result`(결과), `.result.sent`(제출 기록), 전체 시험 `mtN.gesamt.state`, 글자 크기 `font`, 음량 `vol`. 창을 닫았다 다시 열면 이어서 풉니다(듣기·말하기는 그 과제를 처음부터). 녹음은 저장하지 않으며 결과 화면에서 내려받습니다.
- 채점: 읽기·듣기는 자동입니다. 듣기 1·2·5의 짧은 답은 철자 오차와 핵심어로 미리 채점하고(듣기 1에서 숫자가 든 답은 숫자가 정확히 같아야 맞습니다. 18 Uhr ≠ 19 Uhr), 결과 화면의 ✓/✗로 바꿀 수 있습니다. 쓰기·말하기는 모범 답안과 자기 점검 목록을 보여 줍니다.
- 정답 표: 휴대폰(폭 640px 이하)에서는 SODA-Goethe · SODA-TELC처럼 문제 아래에 내 답과 정답을 나란히 놓고, 근거는 그 아래 한 줄 전체에 둡니다. 내 답이나 정답이 36자보다 길면(`tr.lang`) 둘도 위아래로 놓고, ✓/✗ 단추는 오른쪽에 세로로 놓습니다(2027.01.01. 그 전에는 표가 카드 밖으로 나가 오른쪽이 잘렸습니다).
- 제출: 학습 포탈에 로그인한 브라우저에서만 됩니다(`../../assets/portal-login.js`, 이름은 포탈 아이디). 시작 화면에 로그인 안내와 로그인 줄(`loginHTML`)이 있고, 로그인하지 않으면 제출 버튼이 꺼지고(`data-portal-gate`) 자동 제출도 하지 않습니다. 영역이 끝나면 자동 제출합니다. 결과 화면의 「선생님께 제출하기」로 다시 보낼 수 있습니다. 주소는 SODA-Goethe의 `tools/제출 받기/Code.gs`(Apps Script)와 같고 형식은 `kind:'modelltest'`, `exam:'TestDaF'`, `module`은 Lesen·Hören·Schreiben·Sprechen입니다. 말하기는 녹음 길이와 메모만 보내고 녹음 파일은 보내지 않습니다(제출 받기 스크립트가 PDF 말고는 파일을 받지 않습니다).
- Modelltest 페이지(`index.html#dN`) 맨 아래 「결과 제출하기」: 이 브라우저에 저장된 그 Modelltest의 결과(`.result`)를 한 통의 메일로 보냅니다(`module:'Ergebnisse'`, 메일 제목 「[SODA Modelltest] TestDaF Modelltest N · Ergebnisse · 아이디」). 학습 포탈에 로그인했고 마친 영역이 하나 이상 있을 때만 버튼이 켜집니다. 영역마다 결과 화면과 같은 내용(`resultText`)을 넣기 위해, 시험 화면은 결과를 저장할 때 그 글을 `.result`의 `text`로 함께 저장합니다(그 전에 저장된 결과는 점수·글·녹음 길이만 담은 짧은 글). 보낸 뒤에는 영역마다 `.result.sent`와 `mtN.alle.sent`(마지막 제출 시각)를 남깁니다.

## 수업 안내 링크 (2027.01.01)

「이 시험 수업 보기」를 누르면 학원 홈페이지의 TestDaF 대비반 안내(https://www.sophiadeutsch.com/testdaf.html)가 새 창으로 열립니다. 목록 페이지에는 표지의 맨 아래 줄, 목록의 안내 글 아래, Modelltest 화면의 맨 끝에 있고(`build-index.py`의 `KURS`), 시험 화면에는 영역별 결과와 전체 시험 결과의 맨 아래에만 있습니다(`template.html`의 `kurs()`). 단일 파일에는 넣지 않습니다. 주소나 글자를 바꿀 때는 두 곳을 함께 고치고 다시 만듭니다. 누른 횟수는 접속 집계(GoatCounter)에 `kurs/testdaf`(목록), `kurs/testdaf/ergebnis`(결과 화면)로 남습니다. Goethe · telc의 같은 링크는 SODA-Goethe와 SODA-TELC의 `tools/kurs-link.py`가 넣습니다.

## 새 Modelltest 추가

1. `data/mt1.json`과 같은 형식으로 `data/mtN.json`을 만들고 음성을 `../audio/N/`에 넣습니다. 지금 열려 있는 것은 Modelltest 1–5이고, 6–10은 음성이 없어 「작업 중」입니다. 음성이 아직 없는 회차는 `data/`에 넣지 않고 아래 「작업 중인 회차 열기」를 따릅니다. 번호는 아라비아 숫자로 적습니다.
   `template.html`에는 회차별 이름이 없습니다. 듣기 2의 인물 칸은 `felder`, 듣기 4 영상의 세 사람은 `transkript`에 처음 나오는 순서(첫 화자 = 사회자, 가운데), 듣기 5의 강연자는 `transkript`의 첫 화자, 화면 아래 자막은 `video_rollen`에서 가져옵니다. 듣기 1 표의 줄 이름은 `tabelle.zeilen`에서 가져오고, 없으면 Vormittag · Nachmittag입니다. 읽기 1·4와 쓰기 2의 지문은 줄바꿈(`\n`)마다 단락을 나누고, 읽기 4의 부제(der Experte · die Expertin)는 답 항목의 첫 낱말에 맞춥니다. 근거가 두 사람의 말을 묶은 것이면 `Name: „…“ – Name: „…“` 형식으로 쓰면 그대로 보여 줍니다.
2. `build-digital.py`, `build-index.py`를 실행합니다.
3. 목차(`../../index.html`) SODA Modelltest 묶음의 TestDaF 칸에서 「Modelltest N개」와 업데이트 날짜를 고치고, `../../notices.json`에 공지를 올립니다.

## 새 회차의 문항

지문을 읽거나 듣지 않고는 답을 줄일 수 없게 합니다. 새 Modelltest를 만들 때 지키고, 이미 있는 회차는 그 문항을 다른 이유로 고칠 때 함께 맞춥니다.

- 객관식(읽기 3, 듣기 6)의 정답 번호(`key`)는 무작위로 정합니다. 이웃한 두 문항의 번호가 같아도 바꾸지 않습니다. 같은 과제의 정답 배열이 다른 회차와 같으면 다시 정합니다.
- 정답 선지만 늘 짧거나 늘 길지 않게 합니다.
- 요약에서 틀린 문장을 찾는 과제(읽기 7, 듣기 3)의 틀린 문장은 지문을 읽거나 들어야만 틀린 줄 알 수 있게 씁니다. 상식에 어긋나는 문장, 다른 문장과 서로 어긋나서 드러나는 문장은 쓰지 않습니다.
- 듣기 7에서 바꾼 낱말은 소리나 글자가 비슷하고, 읽기만 해서는 어색하지 않은 낱말로 고릅니다(문법과 뜻이 모두 통해야 합니다).

## 작업 중인 회차 열기

이 저장소는 공개이고 `digital-src/` 안의 파일도 사이트 주소로 열립니다. 그래서 아직 열지 않은 회차의 `mtN.json`(문제와 정답)은 여기에 올리지 않습니다. 비공개 저장소 SODA-Modelltest-QUELLEN의 `testdaf/daten/`에 두고, 여기에는 번호와 제목만 `data/in-arbeit.json`에 적습니다(2026.12.26부터입니다. 그 전에는 6–10회의 파일도 여기 있었습니다).

`build-index.py`는 `in-arbeit.json`에 있는 회차를 링크 없이 「작업 중」으로 목록에만 넣습니다. 주소(`digital.html#N-lesen`, `index.html#dN`)로 들어가도 목록이 나옵니다.

음성을 만들고 여는 순서입니다.

1. SODA-Modelltest-QUELLEN의 `testdaf/daten/mtN.json`을 `data/`로 복사합니다. `meta.ohne_audio`가 `true`인 동안 두 빌드는 이 회차를 「작업 중」으로 다룹니다. 회차를 열 때까지 이 파일은 커밋하지 않습니다.
2. `audio-src/README.md`의 「새 회차 만들기」 순서로 음성을 만듭니다. `einsetzen.py N`이 음성을 `../audio/N/`에 넣고, `data/mtN.json`에 실제 시간(`narrDur`, `audioDur`, `beitrag_dur`, `transkript`의 `start`·`end`, `lesen`)과 말하기의 첫 안내, 상대방의 말을 적고, `meta`에서 `ohne_audio`를 지웁니다. 그 전에 들어 있는 시간은 낱말 수로 어림한 값입니다.
3. `data/in-arbeit.json`에서 그 회차를 지우고 `build-digital.py`, `build-index.py`를 실행합니다. 음성이 하나라도 빠졌으면 빌드가 멈춥니다.
4. 위 「새 Modelltest 추가」 3번처럼 목차 칸의 개수와 날짜를 고치고 공지를 올립니다. 저장소 `README.md`와 이 문서에 적힌 「열려 있는 회차」도 고칩니다.
5. 연 뒤에는 SODA-Modelltest-QUELLEN의 `testdaf/daten/mtN.json`을 지웁니다. 그때부터는 여기 있는 `data/mtN.json`이 기준입니다.
6. 음성은 한 회차에 약 27 MB입니다. 이 저장소의 크기가 Pages 한도(1 GB) 안인지 확인합니다.
