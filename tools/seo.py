#!/usr/bin/env python3
"""SODA Lehrwerk 검색 노출 도구.

하는 일
  1. 아래 PAGES 의 페이지마다 <title>(검색 제목)을 바꾸고, <head> 안에 검색용 태그 묶음
     (설명, canonical 주소, 카카오톡·SNS 미리보기 og 태그)을 넣거나 새로 고칩니다.
     묶음은 <!-- seo:begin --> … <!-- seo:end --> 사이에 들어가므로 여러 번 실행해도 한 번만 들어갑니다.
     링크 이름(NAMES)은 og:title 에 넣고, 페이지가 열리면 탭 제목도 같은 이름으로 바꿉니다.
     주소를 복사해 Teams 같은 곳에 붙이면 탭 제목이 링크 글자로 나옵니다.
  2. 검색에 내보내지 않을 페이지(NOINDEX)에는 noindex 태그를 넣습니다.
  3. 저장소 루트에 sitemap.xml 을 만듭니다(PAGES + Lernmethoden 글 페이지 lernmethoden/a/*.html + 교재의 과 + 찾아보기 nachschlagen/).
     맨 위 저장소 sophiadeutschakademie.github.io 의 GitHub 작업이 날마다 이 파일을 읽어 전체 사이트맵을 만들고, 새 주소를 검색엔진에 알립니다.
  4. VERIFY 에 네이버 서치어드바이저·구글 서치 콘솔 확인 코드를 적으면 목차(index.html)에 확인 태그를 넣습니다.
     (지금은 두 곳 모두 맨 위 저장소의 첫 화면에서 확인하므로 비워 둡니다.)
  5. 화면을 자바스크립트로만 그리는 앱(OHNE_JS)에 자바스크립트를 쓰지 않는 검색엔진이 읽을 글과 링크를 <noscript> 로 넣습니다.
  6. 목차(index.html)에 학원과 학원 채널(인스타그램 · 스레드 · 블로그)을 잇는 구조화 데이터(ORG)를 넣습니다.
     만든 사람(autor/index.html)에는 만든 사람과 학원을 잇는 구조화 데이터(PERSON)를 넣습니다.

실행: python3 tools/seo.py   (저장소 어디에서 실행해도 됩니다)
앱 index.html 을 통째로 새로 만드는 빌드를 돌린 뒤에는 이 스크립트를 한 번 더 실행합니다.
lernmethoden/build.py 는 끝날 때 이 스크립트를 자동으로 부릅니다.
"""
import datetime
import html
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk/'
SITE_NAME = 'SODA Lehrwerk · 소피아 독일어학원'

# 학원의 공식 채널(2026.12.27). 구조화 데이터의 sameAs 로 넣어, 검색엔진이 이 계정들과 학원을 같은 곳으로 알아보게 합니다.
# 목차(index.html), 찾아보기(nachschlagen/tools/build.py), 공부법 글(lernmethoden/build.py)이 함께 씁니다. 계정 주소가 바뀌면 여기만 고칩니다.
KANAL = ['https://www.instagram.com/soda.sophiadeutsch/', 'https://www.threads.com/@soda.sophiadeutsch', 'https://blog.naver.com/sophiadeutsch']
ORG = {'@type': 'EducationalOrganization', '@id': 'https://www.sophiadeutsch.com/#organization', 'name': '소피아 독일어학원', 'alternateName': 'Sophia Deutsch Akademie',
       'url': 'https://www.sophiadeutsch.com/', 'logo': SITE + 'assets/icons/icon-512.png', 'sameAs': KANAL}
# 만든 사람(autor/). 화면에는 영문 이름만 나오고, 한글 이름은 검색엔진이 같은 사람으로 알아보도록 여기에만 적습니다.
PERSON = {'@type': 'Person', '@id': SITE + 'autor/#person', 'name': 'Kim Jonghoon', 'alternateName': '김종훈', 'jobTitle': '소피아 독일어학원 원장',
          'url': SITE + 'autor/', 'sameAs': ['https://www.sophiadeutsch.com/ueberuns.html'], 'worksFor': ORG, 'knowsLanguage': ['ko', 'de']}

# 사이트 확인 코드. 서치어드바이저·서치 콘솔에서 받은 content 값만 적습니다.
#   네이버: <meta name="naver-site-verification" content="여기 값">
#   구글:   <meta name="google-site-verification" content="여기 값">
VERIFY = {
    'naver-site-verification': '',
    'google-site-verification': '',
}

# 링크 이름: 주소를 복사해 붙일 때 나오는 글자(탭 제목)이면서 카카오톡 · Teams 미리보기의 제목입니다.
# 형식은 모두 같습니다:  한국어 이름 | SODA 앱 이름 레벨
# 앱 안의 레벨 · 세트 화면(각 앱의 app.js), SODA 과정(A2–C1), 모의고사 저장소(SODA-Goethe, SODA-TELC)도 같은 형식입니다.
# 개수나 부연 설명은 여기 넣지 않고 아래 PAGES 의 검색 제목과 설명에 적습니다(README 「링크 이름」).
NAMES = {
    'index.html': '독일어 학습 플랫폼 | SODA Lehrwerk',
    'grammatik/index.html': '독일어 문법 교재 | SODA Syntalab A1–C1',
    'pdf/index.html': '독일어 PDF 교재 | SODA Lehrwerk A1–C1',
    'formentrainer/index.html': '독일어 변화 훈련 | SODA Formentrainer A1–C1',
    'fehlerklinik/index.html': '독일어 오류 클리닉 | SODA Fehlerklinik A1–C1',
    'satzwerkstatt/index.html': '독일어 문장 강화 | SODA Satzwerkstatt A1–C1',
    'lesetraining/index.html': '독일어 독해 훈련 | SODA Lesetraining A1–C1',
    'hoertraining/index.html': '독일어 듣기 훈련 | SODA Hörtraining A1–C1',
    'schreibtraining/index.html': '독일어 쓰기 훈련 | SODA Schreibtraining A1–C1',
    'sprechtraining/index.html': '독일어 말하기 훈련 | SODA Sprechtraining A1–C1',
    'aussprachetraining/index.html': '독일어 발음 훈련 | SODA Aussprachetraining A1–C1',
    'diktattraining/index.html': '독일어 받아쓰기 훈련 | SODA Diktattraining A1–C1',
    'nuancentraining/index.html': '독일어 뉘앙스 훈련 | SODA Nuancentraining A1–C1',
    'vokalab/index.html': '독일어 단어장 | SODA Vokalab A1–C1',
    'praepositionen/index.html': '독일어 전치사의 모든 것 | SODA Präpositionen',
    'praefixe/index.html': '독일어 전철의 모든 것 | SODA Präfixe',
    'ausdruecke/index.html': '독일어 표현 카드 | SODA Ausdrücke A1–C1',
    'kinder/index.html': '어린이 독일어 교재 | SODA Kinder',
    'jugend/index.html': '청소년 독일어 교재 | SODA Jugendliche A1–B1',
    'basis/index.html': '성인 독일어 교재 | SODA Basis A1–B1',
    'studium/index.html': '대학생 독일어 교재 | SODA Studium B2–C1',
    'beruf/index.html': '직장인 독일어 교재 | SODA Beruf B2',
    'testdaf/index.html': 'TestDaF 모의고사 | SODA Modelltest',
    'dtz/index.html': 'DTZ 모의고사 | SODA Modelltest',
    'lernmethoden/index.html': '독일어 공부법 | SODA Lernmethoden',
    'autor/index.html': '만든 사람 Kim Jonghoon | SODA Lehrwerk',
}
NAME_RE = re.compile(r'[^|]+ \| SODA [^|]+')

# (파일, 검색 제목, 설명, 미리보기 그림)
PAGES = [
    ('index.html',
     'SODA Lehrwerk · 무료 독일어 학습 플랫폼 | 소피아 독일어학원',
     '소피아 독일어학원이 무료로 공개하는 독일어 학습 자료. A1–C1 문법 교재, 독해·듣기·받아쓰기·쓰기·말하기·뉘앙스 훈련, '
     '단어장 17,000여 단어, 전치사와 전철(접두사) 정리, 회화·비즈니스 표현 카드, 어린이 독일어 교재, 독일어 공부법, Goethe·telc·TestDaF·DTZ 모의고사를 한곳에서 엽니다.',
     'assets/icons/icon-512.png'),
    ('grammatik/index.html',
     '독일어 문법 교재 Syntalab · Lektion 37개와 C1 문법, 연습문제 | SODA Lehrwerk',
     '독일어 문법을 Lektion 37개로 정리한 무료 교재. 과마다 연습문제가 있고 통합 복습 4세트와 부록 암기 노트가 있습니다. C1 문법 9개 과와 연습도 함께 있습니다. 소피아 독일어학원.',
     'grammatik/icons/icon-512.png'),
    ('pdf/index.html',
     '독일어 문법 · 단어장 PDF 무료 내려받기 A1–C1 | SODA Lehrwerk',
     '독일어 문법 교재와 문법 연습, A1부터 C1까지의 단어장(전체 · 시험용), 간호 · 의학 · 비즈니스 등 분야별 단어장을 인쇄용 PDF로 무료로 내려받습니다. 필요한 과만 골라 받을 수도 있습니다. 소피아 독일어학원.',
     'assets/icons/icon-512.png'),
    ('formentrainer/index.html',
     '독일어 변화 훈련 A1–C1 · 관사 · 전치사 · 형용사 어미 · 동사 변화 | SODA Formentrainer',
     '독일어 관사 · 복수형 · 전치사 · 형용사 어미 · 비교급, 현재형부터 과거완료 · 접속법 · 수동태 · zu 부정형, 분사와 명사체까지 '
     'A1–C1 연습 47가지를 문장 속 빈칸으로 빠르게 푸는 변화 훈련. 바로 채점하고 틀린 칸을 다시 냅니다. 소피아 독일어학원.',
     'formentrainer/icons/icon-512.png'),
    ('fehlerklinik/index.html',
     '독일어 오류 클리닉 A1–C1 · 한국인이 자주 틀리는 문장 고치기 | SODA Fehlerklinik',
     '한국인 학습자가 자주 틀리는 독일어 문장 709개를 A1–C1, 어순 · 관사 · 격 · 전치사 · 동사 변화 · 시제 · 형용사 어미 · 부정 · 쉼표 등 14가지 유형으로 모은 연습. '
     '틀린 낱말을 찾아 바르게 고쳐 쓰면 바른 문장과 규칙, 한국어 · 영어 때문에 헷갈리는 까닭을 알려 줍니다. 소피아 독일어학원.',
     'fehlerklinik/icons/icon-512.png'),
    ('satzwerkstatt/index.html',
     '독일어 문장 강화 A1–C1 · 문형 · 어순 · 문장 잇기 · 품사 · 전치사 | SODA Satzwerkstatt',
     '독일어 문장을 문형과 구조로 만드는 연습. A1–C1 문형 116가지와 문장 1,986개를 문형 · 자리(어순) · 늘리기 · 잇기 · 구문 · 품사 · 전치사의 일곱 묶음으로 나눴습니다. '
     '문형마다 구조 그림과 보기 문장을 보고 기본 문장을 바꾸거나 한국어 뜻으로 문장을 만들고, 1일 · 3일 · 7일 뒤에 새 문장으로 다시 봅니다. 문장 키우기, 바꿔 말하기, 글쓰기 과제에 맞는 문형도 있습니다. 소피아 독일어학원.',
     'satzwerkstatt/icons/icon-512.png'),
    ('lesetraining/index.html',
     '독일어 독해 훈련 · A1–C1 텍스트 150개 | SODA Lesetraining',
     'A1부터 C1까지 레벨별 독일어 텍스트 150개로 하는 독해 훈련. 독해 문제, 패러프레이징, 주요 문법, 단어와 숙어를 함께 공부합니다. 소피아 독일어학원.',
     'lesetraining/assets/icon-512.png'),
    ('hoertraining/index.html',
     '독일어 듣기 훈련 · A1–C1 119세트 | SODA Hörtraining',
     'A1부터 C1까지 독일어 듣기 훈련 119세트. 음원을 나눠 다시 듣고 스크립트와 해석으로 확인하는 듣기 루틴입니다. 소피아 독일어학원.',
     'hoertraining/icons/icon-512.png'),
    ('schreibtraining/index.html',
     '독일어 쓰기 훈련 · A1–C1 구성·표현·모범답안 | SODA Schreibtraining',
     'A1부터 C1까지 레벨별 독일어 쓰기 훈련. 글의 구성과 표현을 익히고 직접 쓴 글을 모범답안과 비교합니다. telc·Goethe 쓰기 시험 대비. 소피아 독일어학원.',
     'schreibtraining/assets/icon-512.png'),
    ('sprechtraining/index.html',
     '독일어 말하기 훈련 · 레벨별 대화문과 원어민 음성 | SODA Sprechtraining',
     'A1부터 C1까지 레벨별 독일어 대화문 60개와 독일어 음성 721줄로 하는 말하기 훈련. 역할 연습, 표현 모음, 녹음 비교, MZ 구어체 대화. 소피아 독일어학원.',
     'sprechtraining/assets/icon-512.png'),
    ('aussprachetraining/index.html',
     '독일어 발음 훈련 · ü ö ch r z 소리부터 A1–C1 문단 낭독까지 | SODA Aussprachetraining',
     '독일어 발음을 소리부터 글까지 익히는 무료 훈련. 긴 모음과 짧은 모음, ü · ö, ich와 ach의 ch, r과 l, s · z, 강세와 억양까지 소리 23가지를 입 안 그림으로 배우고 비슷한 낱말을 듣고 구별합니다. A1부터 C1까지 짧은 글 30개는 모범 음성을 듣고 한 문장씩 따라 말한 다음 문단을 이어서 소리 내어 읽습니다. 소피아 독일어학원.',
     'aussprachetraining/icons/icon-512.png'),
    ('diktattraining/index.html',
     '독일어 받아쓰기 훈련 · A1–C1 문장 953개 | SODA Diktattraining',
     'A1부터 C1까지 독일어 문장 953개를 듣고 받아쓰는 훈련. 틀린 곳을 어미, 관사, 철자, 빠진 단어로 나눠 보여 주고 틀린 문장은 다시 씁니다. 독일어 듣기와 맞춤법 연습. 소피아 독일어학원.',
     'diktattraining/assets/icon-512.png'),
    ('nuancentraining/index.html',
     '독일어 뉘앙스 훈련 · 비슷한 단어의 차이를 레벨별로 | SODA Nuancentraining',
     'sagen, behaupten, einräumen처럼 뜻이 비슷한 독일어 동사·명사·형용사의 차이를 A1부터 C1까지 레벨별로 익히는 뉘앙스 훈련. 단어 카드와 문제, 바꿔 쓰기로 유의어를 구별합니다. 소피아 독일어학원.',
     'nuancentraining/assets/icon-512.png'),
    ('vokalab/index.html',
     '독일어 단어장 A1–C1 · 17,659단어 | SODA Vokalab',
     'A1부터 C1까지의 독일어 단어, 비즈니스·간호(Pflege)·의학·공학·음악·미술·철학·역사학 분야 단어, 동사와 전치사 · 명사와 동사 결합 표현까지 17,659개를 주차별 목표와 테스트로 공부하는 무료 단어장. 예문과 한국어 뜻, 시험용 필수 단어 학습, 명사의 관사·복수 훈련. 소피아 독일어학원.',
     'vokalab/icons/icon-512.png'),
    ('praepositionen/index.html',
     '독일어 전치사의 모든 것 · 전치사 80개 비교와 퀴즈 | SODA Präpositionen',
     '독일어 전치사 80개의 격과 뜻, 헷갈리는 전치사 비교, 퀴즈를 한곳에 모았습니다. 소피아 독일어학원의 무료 전치사 학습 자료.',
     'praepositionen/icons/icon-512.png'),
    ('praefixe/index.html',
     '독일어 전철의 모든 것 · 분리동사·비분리동사 접두사 정리와 퀴즈 | SODA Präfixe',
     '독일어 분리전철과 비분리전철(접두사) 47항목을 그림과 예문으로 정리했습니다. ab-, auf-, be-, ver- 같은 전철의 뜻과 뉘앙스 차이, 동사 가족 40개, 헷갈리는 동사 비교, 퀴즈 205문제. 소피아 독일어학원의 무료 학습 자료.',
     'praefixe/icons/icon-512.png'),
    ('ausdruecke/index.html',
     '독일어 표현 카드 3,160장 · 회화 · 관용구 · 연어 · 비즈니스 플래시카드 | SODA Ausdrücke',
     '회화 패턴과 반응 279개, 짧은 일상 표현 400개, ~할 뻔했다 같은 한국어 말끝을 옮기는 문장 틀 410개, Mir ist kalt 같은 3격 · 4격 표현 416개, eines Tages 같은 2격 표현 304개, 관용구 556개, 형용사와 명사 525개, 비즈니스 표현 270개를 플래시카드로 외우는 무료 학습 앱. '
     'A1부터 C1까지 레벨과 상황별로 고르고, 외운 카드는 1 · 3 · 7 · 14 · 30일 뒤에 다시 봅니다. 소피아 독일어학원.',
     'ausdruecke/icons/icon-512.png'),
    ('kinder/index.html',
     '어린이 독일어 첫걸음 · 초등 저학년 독일어 교재 | SODA Kinder',
     '부엉이 Sofi와 함께 듣고, 따라 말하고, 놀면서 배우는 어린이·초등 저학년 독일어 교재. 32단원과 명절 4단원마다 이야기, 그림 카드, 말하기, 놀이, 손뼉 리듬이 있고 모든 문장에 독일어 음성이 있습니다. 소피아 독일어학원.',
     'kinder/icons/icon-512.png'),
    ('jugend/index.html',
     '청소년 독일어 · A1–B1 독일어 교재 | SODA Jugendliche',
     '초등 고학년부터 고등학생까지 독일어를 처음부터 B1까지 배우는 청소년 교재. 서울에서 온 Yuna의 쾰른 학교생활을 따라 대화, 단어, 문법, 연습 문제, 말하기와 쓰기를 독일어 음성과 함께 배웁니다. '
     'A1.1부터 B1.2까지 여섯 단계 48과를 모두 무료로 볼 수 있습니다. 소피아 독일어학원.',
     'jugend/icons/icon-512.png'),
    ('basis/index.html',
     '성인 독일어 · A1–B1 독일어 교재 | SODA Basis',
     '독일에서 공부하거나 일하거나 살려는 성인을 위한 독일어 기초 교재. 처음 배우는 A1부터 B1까지 여섯 단계 40과로 배웁니다. '
     '대화, 낱말, 문법, 읽기와 연습을 독일어 음성과 함께 배우고, 과제는 대학 생활과 직장 생활 가운데 골라서 합니다. 소피아 독일어학원.',
     'basis/icons/icon-512.png'),
    ('studium/index.html',
     '대학생 독일어 · B2–C1 Hochschule 독일어 교재 | SODA Studium',
     '독일 유학과 교환 학기를 준비하는 대학생을 위한 독일어 교재. B1을 마친 뒤 B2부터 독일 대학 입학에 필요한 C1 Hochschule 수준까지 네 단계 28과로 배웁니다. '
     '강의 듣기, 전공 글 읽기, 발표, 논증하는 글쓰기를 다룹니다. 소피아 독일어학원.',
     'studium/icons/icon-512.png'),
    ('beruf/index.html',
     '직장인 독일어 · B2 직장인과 성인을 위한 독일어 교재 | SODA Beruf',
     '독일 취업과 이직을 준비하는 직장인과 성인을 위한 독일어 교재. B1을 마친 뒤 업무에 쓰는 B2를 두 단계 16과로 배웁니다. '
     '업무 메일과 전화, 회의, 발표, 협상, 지원서와 면접을 다룹니다. 소피아 독일어학원.',
     'beruf/icons/icon-512.png'),
    ('testdaf/index.html',
     '디지털 TestDaF 모의고사 · 읽기·듣기·쓰기·말하기 | SODA Lehrwerk',
     '디지털 TestDaF와 같은 순서와 시간으로 읽기·듣기·쓰기·말하기를 컴퓨터에서 푸는 무료 모의고사. 과제마다 정답의 근거와 듣기 스크립트, 쓰기·말하기 모범 답안이 있고 네 영역을 이어서 보는 전체 시험도 있습니다. 소피아 독일어학원.',
     'assets/icons/icon-512.png'),
    ('dtz/index.html',
     'DTZ 모의고사 · Deutsch-Test für Zuwanderer A2–B1 페이퍼 시험 | SODA Lehrwerk',
     'Deutsch-Test für Zuwanderer(DTZ, A2–B1) 형식에 맞춘 무료 페이퍼 모의고사. 듣기·읽기·쓰기·말하기 문제지 PDF와 듣기 음원(MP3), 정답과 근거, 듣기 대본, 쓰기·말하기 모범 답안이 있습니다. 소피아 독일어학원.',
     'assets/icons/icon-512.png'),
    ('lernmethoden/index.html',
     '독일어 공부법 · SODA Lernmethoden | 소피아 독일어학원',
     '독일어를 효과적으로 공부하는 방법을 연구를 근거로 정리한 글 51편. 학습 계획, 어휘, 문법, 읽기, 듣기, 말하기, 쓰기와 시험 준비를 다룹니다.',
     'lernmethoden/icons/icon-512.png'),
    ('autor/index.html',
     'SODA Lehrwerk를 만든 사람 Kim Jonghoon · 소피아 독일어학원 원장의 학력과 경력',
     'SODA Lehrwerk를 만든 소피아 독일어학원 원장 Kim Jonghoon의 학력과 경력. 독일과 스위스에서 12년을 살며 학교를 다녔고 독일 대학 입학 자격 시험 Abitur에 합격했습니다. '
     '한국외대 서양어대학 전체 수석졸업, 독일어 자격증 C2, 독일어 수업 경력 17년.',
     'assets/icons/icon-512.png'),
]

# 검색에 내보내지 않는 페이지: 수강생 전용 로그인 화면, 새 주소로 넘기는 옛 주소 안내
# 오늘 복습 · 내 단어 · 나의 학습 · 검색은 학습자마다 내용이 다른 화면이라 검색에 내보내지 않습니다
NOINDEX = ['sprechen/index.html', 'konto/index.html', 'coach/index.html',
           'wiederholung/index.html', 'meine-woerter/index.html', 'mein-lernen/index.html', 'suche/index.html'] + ['zertifikat/%s/%s' % (d, f)
                                     for d in ('goethe-a2', 'goethe-b1', 'goethe-b2', 'telc-b1', 'telc-b2', 'telc-c1-hs')
                                     for f in ('index.html', 'digital.html')]

# 청소년 교재(jugend/)는 jugend/tools/status.json 의 public 이 false 이면 비공개: 검색 태그와 사이트맵에서 빼고 noindex 를 넣습니다.
def _jugend_public():
    try:
        return bool(json.load(open(os.path.join(ROOT, 'jugend', 'tools', 'status.json'), encoding='utf-8')).get('public', True))
    except (OSError, ValueError):
        return True


JUGEND_PUBLIC = _jugend_public()
if not JUGEND_PUBLIC:
    PAGES = [x for x in PAGES if not x[0].startswith('jugend/')]
    NOINDEX = NOINDEX + ['jugend/index.html']

# 성인 교재 세 권(basis/, studium/, beruf/)은 erwachsene/tools/status.json 의 public 으로 정합니다.
# true/false 는 세 권 모두, 목록(예: ["basis"])은 그 교재만 공개. 비공개 교재는 검색 태그와 사이트맵에서 빼고 noindex 를 넣습니다.
ERWACHSENE_BOOKS = ('basis', 'studium', 'beruf')


def _erwachsene_public():
    try:
        v = json.load(open(os.path.join(ROOT, 'erwachsene', 'tools', 'status.json'), encoding='utf-8')).get('public', True)
    except (OSError, ValueError):
        v = True
    if isinstance(v, list):
        return [b for b in ERWACHSENE_BOOKS if b in v]
    return list(ERWACHSENE_BOOKS) if v else []


ERWACHSENE_PUBLIC = _erwachsene_public()
_closed = [b for b in ERWACHSENE_BOOKS if b not in ERWACHSENE_PUBLIC]
if _closed:
    PAGES = [x for x in PAGES if x[0].split('/')[0] not in _closed]
    NOINDEX = NOINDEX + ['%s/index.html' % b for b in _closed]

# 탭 제목을 링크 이름(og:title)으로 바꿉니다. <title>은 검색 제목 그대로 둡니다.
# 인쇄할 때는 제목이 PDF 파일 이름이 되는데 | 는 파일 이름에 쓸 수 없어 밑줄로 바뀌므로, 인쇄하는 동안만 · 로 바꿉니다.
# 화면을 자바스크립트로만 그리는 앱: 네이버와 빙은 자바스크립트를 잘 실행하지 않아 빈 화면으로 봅니다.
# <noscript> 안에 앱의 이름과 설명(PAGES), 자바스크립트 없이 읽을 수 있는 페이지(nachschlagen/)로 가는 링크를 적어 둡니다. 보통 화면에는 나오지 않습니다.
OHNE_JS = {
    'formentrainer/index.html': [('nachschlagen/tabellen/', '독일어 문법표 모음: 격변화 · 동사변화 · 형용사 어미'), ('nachschlagen/verben/', '독일어 동사변화표'), ('nachschlagen/grammatik/', '독일어 문법 총정리 A1–C1')],
    'fehlerklinik/index.html': [('nachschlagen/grammatik/', '독일어 문법 총정리 A1–C1'), ('nachschlagen/praepositionen/', '독일어 전치사 정리'), ('nachschlagen/unterschiede/', '독일어 비슷한 단어 차이')],
    'satzwerkstatt/index.html': [('nachschlagen/grammatik/wortstellung-fragen.html', '독일어 어순과 의문문'), ('nachschlagen/grammatik/nebensaetze.html', '독일어 종속접속사와 종속절 어순'), ('nachschlagen/tabellen/konnektoren.html', '독일어 접속사 표 총정리')],
    'lesetraining/index.html': [('nachschlagen/lesetexte/', '독일어 독해 지문과 해석 A1–C1'), ('nachschlagen/wortschatz/', '독일어 단어 목록')],
    'hoertraining/index.html': [('nachschlagen/hoertexte/', '독일어 듣기 연습: 음원과 스크립트, 해석 A1–C1'), ('nachschlagen/dialoge/', '독일어 회화 대화문과 해석')],
    'schreibtraining/index.html': [('nachschlagen/schreiben/', '독일어 쓰기 예시와 해석 A1–C1'), ('nachschlagen/ausdruecke/beruf-mail-anrede-gruss.html', '독일어 이메일 인사말과 끝인사')],
    'sprechtraining/index.html': [('nachschlagen/dialoge/', '독일어 회화 대화문과 해석 A1–C1'), ('nachschlagen/auf-deutsch/', '안녕하세요 · 감사합니다 · 사랑해를 독일어로'), ('nachschlagen/ausdruecke/', '독일어 회화 표현 모음')],
    'aussprachetraining/index.html': [('nachschlagen/aussprache/', '독일어 발음 듣기: 소리 23가지 규칙과 연습 단어'), ('nachschlagen/grundlagen/alphabet.html', '독일어 알파벳 읽기와 발음')],
    'diktattraining/index.html': [('nachschlagen/hoertexte/', '독일어 듣기 연습: 음원과 스크립트, 해석 A1–C1'), ('nachschlagen/grundlagen/zahlen.html', '독일어 숫자 읽기와 발음')],
    'nuancentraining/index.html': [('nachschlagen/unterschiede/', '독일어 비슷한 단어 차이 A1–C1')],
    'vokalab/index.html': [('nachschlagen/wortschatz/', '독일어 단어 목록 A1–C1과 분야별 용어'), ('nachschlagen/verbindungen/', '독일어 동사와 전치사, 명사와 동사 결합 목록'), ('nachschlagen/grundlagen/', '독일어 기초: 숫자 · 요일 · 색깔 · 가족 · 음식'), ('pdf/', '독일어 단어장 PDF')],
    'praepositionen/index.html': [('nachschlagen/praepositionen/', '독일어 전치사 80개의 뜻과 격'), ('nachschlagen/tabellen/praepositionen.html', '독일어 전치사 표 총정리')],
    'praefixe/index.html': [('nachschlagen/vorsilben/', '독일어 전철(접두사) 정리'), ('nachschlagen/verben/', '독일어 동사변화표')],
    'ausdruecke/index.html': [('nachschlagen/ausdruecke/', '독일어 회화 · 관용구 · 속담 · 비즈니스 표현 모음'), ('nachschlagen/verbindungen/', '독일어 형용사와 명사, 명사와 동사, 동사와 전치사 결합 목록')],
    'grammatik/index.html': [('nachschlagen/grammatik/', '독일어 문법 총정리 A1–C1'), ('nachschlagen/tabellen/', '독일어 문법표 모음'), ('pdf/', '독일어 문법 PDF')],
}

TITLE_JS = ('<script id="soda-title">(function(d,t){var m=d.querySelector(\'meta[property="og:title"]\');if(m)d.title=m.content;'
            "addEventListener('beforeprint',function(){t=d.title;d.title=t.replace(/ \\| /g,' · ')});"
            "addEventListener('afterprint',function(){if(t)d.title=t;t=''})})(document,'')</script>")

BEGIN = '<!-- seo:begin (tools/seo.py에서 만듦, 직접 고치지 마세요) -->'
END = '<!-- seo:end -->'
BLOCK_RE = re.compile(r'\n?<!-- seo:begin[^>]*-->.*?<!-- seo:end -->', re.S)


def esc(s):
    return html.escape(s, quote=True)


def url_of(path):
    return SITE + (path[:-len('index.html')] if path.endswith('index.html') else path)


def block(lines):
    return '\n' + BEGIN + '\n' + '\n'.join(lines) + '\n' + END


TEXT_RE = re.compile(r'\n?<!-- seo-text:begin[^>]*-->.*?<!-- seo-text:end -->', re.S)
OLD_NOSCRIPT = re.compile(r'<noscript>(?:<p[^>]*>)?이 학습 (?:앱|파일|자료)[^<]*(?:</p>)?</noscript>')


def ohne_js(path, title, desc):
    """자바스크립트로만 그리는 앱의 <body> 맨 앞에 검색엔진이 읽을 글을 넣습니다."""
    full = os.path.join(ROOT, path)
    s = open(full, encoding='utf-8').read()
    out = OLD_NOSCRIPT.sub('', TEXT_RE.sub('', s))
    up = '../' * path.count('/')
    text = ('\n<!-- seo-text:begin (tools/seo.py에서 만듦) --><noscript><div style="max-width:680px;margin:0 auto;padding:40px 20px;font-family:sans-serif;line-height:1.7">'
            '<h1 style="font-size:26px">%s</h1><p>%s</p><p>이 앱은 자바스크립트를 켜야 움직입니다. 아래 페이지는 자바스크립트 없이도 볼 수 있습니다.</p><ul>%s</ul></div></noscript><!-- seo-text:end -->') % (
        esc(title.split(' | ')[0]), esc(desc), ''.join('<li><a href="%s%s">%s</a></li>' % (up, h, esc(t)) for h, t in OHNE_JS[path] + [('', '무료 독일어 학습 자료 전체 목차')]))
    m = re.search(r'<body[^>]*>', out) or re.search(r'</head>', out)
    if not m:
        raise SystemExit('%s: <body> 를 찾지 못했습니다' % path)
    out = out[:m.end()] + text + out[m.end():]
    if out != s:
        open(full, 'w', encoding='utf-8').write(out)


def bild(path, img):
    """링크 미리보기 그림: assets/og/<폴더>.jpg(tools/og.py, 1200×630)가 있으면 크게, 없으면 앱 아이콘을 작게"""
    big = 'assets/og/%s.jpg' % (path.split('/')[0] if '/' in path else 'index')
    if os.path.exists(os.path.join(ROOT, big)):
        return ['<meta property="og:image" content="%s">' % (SITE + big), '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
                '<meta name="twitter:card" content="summary_large_image">']
    return ['<meta property="og:image" content="%s">' % (SITE + img), '<meta name="twitter:card" content="summary">']


def put(path, lines, title=None):
    full = os.path.join(ROOT, path)
    if not os.path.exists(full):
        print('건너뜀(파일 없음):', path)
        return
    s = open(full, encoding='utf-8').read()
    s = BLOCK_RE.sub('', s)
    if title is not None:
        s, n = re.subn(r'<title>[^<]*</title>', '<title>%s</title>' % esc(title), s, count=1)
        if n != 1:
            raise SystemExit('%s: <title>이 없습니다' % path)
        # 설명 태그는 묶음 안에 새로 넣으므로 원래 것은 지운다
        s = re.sub(r'\n?<meta name="description"[^>]*>', '', s)
        anchor = re.search(r'<title>[^<]*</title>', s)
    else:
        # <meta charset> 바로 뒤의 학습 저장 스크립트(soda-sync)는 그 자리에 두고 그 뒤에 넣는다
        anchor = (re.search(r'<meta charset="?[^>]*>(?:<script id="soda-sync"[^>]*></script>)?', s, re.I)
                  or re.search(r'<head[^>]*>', s, re.I))
    if not anchor:
        raise SystemExit('%s: 태그를 넣을 자리를 찾지 못했습니다' % path)
    s = s[:anchor.end()] + block(lines) + s[anchor.end():]
    open(full, 'w', encoding='utf-8').write(s)


_GIT = {}


def _git(*args):
    try:
        return subprocess.run(['git', '-C', ROOT] + list(args), capture_output=True, text=True).stdout
    except OSError:
        return ''


def _published_lastmod():
    """이미 올라가 있는 sitemap.xml(HEAD)의 주소별 날짜."""
    if 'old' not in _GIT:
        _GIT['old'] = dict(re.findall(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>', _git('show', 'HEAD:sitemap.xml')))
    return _GIT['old']


def lastmod(path):
    # 고친 뒤 아직 커밋하지 않은 파일(새 파일 포함)은 오늘 날짜
    if _git('status', '--porcelain', '--', path).strip():
        return datetime.date.today().isoformat()
    # 얕은 복제(git clone --depth 1)에서는 git log 가 모든 파일의 날짜를 마지막 커밋 날짜로 알려 준다.
    # 그대로 쓰면 바뀌지 않은 페이지의 날짜까지 바뀌므로, 올라가 있는 sitemap.xml 의 날짜를 그대로 둔다.
    if 'shallow' not in _GIT:
        _GIT['shallow'] = _git('rev-parse', '--is-shallow-repository').strip() == 'true'
    if _GIT['shallow']:
        kept = _published_lastmod().get(url_of(path))
        if kept:
            return kept
    return _git('log', '-1', '--format=%cs', '--', path).strip() or datetime.date.today().isoformat()


def main():
    # 오프라인 캐시를 쓰는 두 앱: index.html 이 바뀌면 sw.js 의 VERSION 도 맞춰야 학생 기기에 새 화면이 나옵니다(tools/presence.py)
    cached = {p: open(os.path.join(ROOT, p), encoding='utf-8').read() for p in ('grammatik/index.html', 'hoertraining/index.html')}
    for path, title, desc, img in PAGES:
        u = url_of(path)
        name = NAMES.get(path, '')
        if not NAME_RE.fullmatch(name):
            raise SystemExit('%s: 링크 이름이 없거나 형식이 다릅니다. NAMES 에 「한국어 이름 | SODA 앱 이름 레벨」로 적으세요' % path)
        lines = [
            '<meta name="description" content="%s">' % esc(desc),
            '<link rel="canonical" href="%s">' % u,
            '<meta property="og:type" content="website">',
            '<meta property="og:site_name" content="%s">' % esc(SITE_NAME),
            '<meta property="og:locale" content="ko_KR">',
            '<meta property="og:title" content="%s">' % esc(name),
            '<meta property="og:description" content="%s">' % esc(desc),
            '<meta property="og:url" content="%s">' % u,
        ] + bild(path, img) + [
            TITLE_JS,
        ]
        if path == 'index.html':
            lines.append('<script type="application/ld+json">%s</script>' % json.dumps(dict({'@context': 'https://schema.org'}, **ORG), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
            for k, v in VERIFY.items():
                if v.strip():
                    lines.append('<meta name="%s" content="%s">' % (k, esc(v.strip())))
        if path == 'autor/index.html':
            lines.append('<script type="application/ld+json">%s</script>' % json.dumps({'@context': 'https://schema.org', '@type': 'ProfilePage', 'mainEntity': PERSON}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
        put(path, lines, title)
        if path in OHNE_JS:
            ohne_js(path, title, desc)
    if any(open(os.path.join(ROOT, p), encoding='utf-8').read() != t for p, t in cached.items()):
        sys.path.insert(0, os.path.join(ROOT, 'tools'))
        import presence
        presence.sw_versions()

    for path in NOINDEX:
        put(path, ['<meta name="robots" content="noindex">'])

    # sitemap.xml
    urls = [(url_of(p), lastmod(p), '1.0' if p == 'index.html' else '0.8') for p, *_ in PAGES]
    adir = os.path.join(ROOT, 'lernmethoden', 'a')
    if os.path.isdir(adir):
        for fn in sorted(os.listdir(adir)):
            if fn.endswith('.html'):
                p = 'lernmethoden/a/' + fn
                urls.append((url_of(p), lastmod(p), '0.6'))
    # 청소년 교재에서 본문이 올라온 화면 (jugend/tools/lektion.py site 가 적어 둔 목록)
    opn = os.path.join(ROOT, 'jugend', 'tools', 'open.json')
    if os.path.exists(opn) and JUGEND_PUBLIC:
        for pid in json.load(open(opn))['open']:
            p = 'jugend/%s/index.html' % pid
            if os.path.exists(os.path.join(ROOT, p)):
                urls.append((url_of(p), lastmod(p), '0.6'))
    # 성인 교재에서 공개한 교재의 과 화면 (erwachsene/tools/lektion.py site 가 적어 둔 목록).
    # 화면 id 는 <단계 id>/<이름>(a1-1/1, s-b2-1/1 …)이고, 파일은 <교재 폴더>/<단계 코드>/<이름>/ 에 있습니다(basis/a1-1/1/, studium/b2-1/1/).
    opn = os.path.join(ROOT, 'erwachsene', 'tools', 'open.json')
    if os.path.exists(opn) and ERWACHSENE_PUBLIC:
        inh = json.load(open(os.path.join(ROOT, 'erwachsene', 'tools', 'inhalt.json'), encoding='utf-8'))
        code = {lv['id']: lv['code'] for lv in inh['levels']}
        where = {}
        for b in inh['books']:
            for ref in b['levels']:
                lid = ref if isinstance(ref, str) else ref['id']
                where[lid] = (b['id'], code[lid].lower().replace('.', '-'))      # lektion.py 의 lvdir 과 같은 규칙: B2.1 -> b2-1
        for pid in json.load(open(opn))['open']:
            lid, name = pid.split('/')
            if lid not in where or where[lid][0] not in ERWACHSENE_PUBLIC:
                continue
            p = '%s/%s/%s/index.html' % (where[lid][0], where[lid][1], name)
            if os.path.exists(os.path.join(ROOT, p)):
                urls.append((url_of(p), lastmod(p), '0.6'))
    # 교재마다 하나 있는 낱말 복습 화면 (lektion.py site 가 만듭니다)
    for b in (['jugend'] if JUGEND_PUBLIC else []) + [x for x in ERWACHSENE_BOOKS if x in ERWACHSENE_PUBLIC]:
        p = b + '/woerter/index.html'
        if os.path.exists(os.path.join(ROOT, p)):
            urls.append((url_of(p), lastmod(p), '0.6'))
    # 찾아보기(nachschlagen/): 페이지마다 내용이 바뀐 날을 nachschlagen/tools/build.py 가 daten.json 에 적어 둡니다
    reg = os.path.join(ROOT, 'nachschlagen', 'tools', 'daten.json')
    if os.path.exists(reg):
        for p, (_, changed, _h) in json.load(open(reg, encoding='utf-8')).items():
            if os.path.exists(os.path.join(ROOT, 'nachschlagen', p)):
                urls.append((url_of('nachschlagen/' + p), changed, '0.8' if p.endswith('index.html') else '0.7' if p.split('/')[0] in ('grundlagen', 'auf-deutsch', 'aussprache', 'pruefungen', 'grammatik', 'tabellen', 'praepositionen', 'verben') else '0.6'))
    xml = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for u, d, pr in urls:
        xml.append('  <url><loc>%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>' % (u, d, pr))
    xml.append('</urlset>')
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(xml) + '\n')
    print('seo: 페이지 %d개 태그, noindex %d개, sitemap.xml 주소 %d개' % (len(PAGES), len(NOINDEX), len(urls)))


if __name__ == '__main__':
    main()
