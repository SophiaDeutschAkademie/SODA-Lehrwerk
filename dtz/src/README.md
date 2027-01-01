# dtz/src

DTZ 모의고사(페이퍼 시험) 목록 페이지(`../index.html`)의 원본입니다. 학생은 이 폴더를 쓰지 않습니다.
화면 모양은 SODA-Goethe·SODA-TELC Modelltest의 페이퍼 시험 페이지와 같습니다(색, 글꼴, 표지, Modelltest 목록, 영역별 줄과 PDF 쪽 단추, 듣기 음원 재생·내려받기, 다크 모드, 「풀이 PDF 제출하기」).

| 파일 | 내용 |
|---|---|
| `data/mtN.json` | Modelltest N의 PDF 이름, 쪽수, 목록에 나오는 짧은 설명(`kurz`), Lösungsschlüssel 쪽(`loesungen`), 영역(`teile`)별 줄: 이름(`t`), 제목(`d`), 설명(`s`), PDF 쪽(`seite`), Hören의 음원 이름(`audio`)과 길이(`dauer`) |
| `build-index.py` | `data/`로 `../index.html`(표지 · 페이퍼 목록 · Modelltest별 페이지)을 만들고, 다크 모드 블록을 넣은 뒤 저장소의 `tools/seo.py`를 실행합니다 |
| `index-style.css` | 목록 페이지 스타일(`testdaf/digital-src/index-style.css` 사본 + 「풀이 PDF 제출하기」 파일 칸 규칙) |
| `soda-theme.py` | 다크 모드 스위치, 목차 버튼, 접속 집계, 학습 저장 스크립트를 넣습니다. SODA-TELC `tools/soda-theme.py`의 사본이므로 그쪽이 바뀌면 함께 바꿉니다 |
| `logo-index.png` | 목록 페이지의 로고 |
| `audio-src/` | 듣기 음원(Eleven v4)을 만든 스크립트와 목소리·배경음 목록. 설명은 `audio-src/README.md` |

문제지와 음원은 `../`에 있습니다. 파일 이름은 「DTZ Modelltest N.pdf」, 「DTZ Modelltest N Hören Aufgabe 1.mp3」…「Aufgabe 4.mp3」입니다(PDF의 Hörtexte 쪽에 적힌 이름과 같음).
PDF는 모의 고사 프로젝트의 DTZ 조판 도구(`dtz-build.py`)로, 음원은 `audio-src/`의 스크립트로 만듭니다.

## 다시 만들기

```
python3 src/build-index.py            # dtz/에서 실행
python3 src/build-index.py --no-seo   # 일부만 내려받은 복제(sparse checkout)에서
```

`--no-seo`로 만들었으면 `tools/seo.py`의 `PAGES`에 있는 이 페이지의 검색 태그를 따로 넣습니다. 저장소 전체가 있는 복제에서는 옵션 없이 실행하면 됩니다.

## Modelltest 페이지

- 주소: `index.html#1`(Modelltest 1), 목록 `#list`, 표지 `#`.
- 위쪽 단추: PDF 열기, PDF 다운로드, 풀이 PDF 제출(아래 상자로 이동), Lösungsschlüssel(PDF의 그 쪽).
- 영역(Hören · Lesen · Schreiben · Sprechen · Lösungen und Materialien)마다 줄이 있고, 오른쪽 `S. N` 단추가 PDF의 그 쪽을 엽니다. Hören 줄에는 음원 재생 막대와 「MP3 다운로드」가 있습니다.
- 「풀이 PDF 제출하기」: 학습 포탈에 로그인한 브라우저에서만 켜집니다(`../../assets/portal-login.js`). PDF(최대 5개, 합계 15MB)를 SODA-Goethe의 `tools/제출 받기/Code.gs`(Apps Script)로 보내고, 형식은 `kind:'modelltest-paper'`, `exam:'DTZ'`입니다. 메일 제목은 「[SODA Modelltest 답안 PDF] DTZ Modelltest N · 아이디」입니다. 같은 Modelltest로 말하기 실전 연습(`../../sprechen/#dtz`, `#dtz-2` …)을 했으면 그 기록이 함께 갑니다(`data-sp`, 저장소 README 「Modelltest 제출과 말하기 기록」).

## 수업 안내 링크

「이 시험 수업 보기」를 누르면 학원 홈페이지의 DTZ 대비반 안내(https://www.sophiadeutsch.com/dtz.html)가 새 창으로 열립니다. 표지의 맨 아래 줄, 목록의 안내 글 아래, Modelltest 화면의 맨 끝에 있습니다(`build-index.py`의 `KURS`). 누른 횟수는 접속 집계(GoatCounter)에 `kurs/dtz`로 남습니다. TestDaF · Goethe · telc의 같은 링크와 모양이 같습니다(2027-01-01 추가).

## 새 Modelltest 추가

1. 「DTZ Modelltest N.pdf」와 음원 네 개를 `../`에 넣습니다. PDF 표지와 Lösungsschlüssel 쪽의 번호는 아라비아 숫자로 적습니다(MODELLTEST 3).
2. `data/mt1.json`과 같은 형식으로 `data/mtN.json`을 만듭니다. 쪽 번호와 음원 길이(분:초)는 PDF와 음원에 맞춥니다.
3. `build-index.py`를 실행합니다. 적힌 파일이 `../`에 없으면 멈춥니다. 말하기 실전 연습을 만든 회차까지 `SPRECHEN_BIS`를 올리면 Sprechen 영역에 연습 줄이 나옵니다.
4. 목차(`../../index.html`) SODA Modelltest 묶음의 DTZ 칸에서 「Modelltest N개」와 업데이트 날짜를 고치고, `../../notices.json`에 공지를 올립니다.
