#!/usr/bin/env python3
"""링크 미리보기 그림(1200×630)을 만듭니다. 카카오톡 · 스레드 · Teams 에 주소를 붙였을 때 크게 나오는 그림입니다.

    python3 tools/og.py            모두 만들기
    python3 tools/og.py verben goethe-b1 …    고른 것만

    nachschlagen/og/<묶음>.jpg     찾아보기(nachschlagen/)의 묶음
    assets/og/<폴더>.jpg           목차와 학습 앱(tools/seo.py 가 og:image 로 씀), 모의고사 저장소(SODA-Goethe · SODA-TELC 의 페이지가 이 주소를 씀)

Playwright 와 Chrome 이 있어야 합니다. 이름을 바꿨을 때만 다시 실행합니다. 개수는 자주 바뀌므로 그림에 적지 않습니다.
그림의 글자는 아래 두 표에 있습니다: 이름 → (큰 글자, 작은 글자, 오른쪽 칸의 다섯 줄)
"""
import functools
import http.server
import os
import sys
import threading

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

NACHSCHLAGEN = {
    'index': ('독일어 찾아보기', '문법 · 전치사 · 동사 변화 · 표현 · 단어', ['der · die · das', 'an · auf · in', 'gehen · ging', 'auf jeden Fall', 'Guten Tag!']),
    'grammatik': ('독일어 문법 총정리', 'A1부터 C1까지 46과', ['der gute Wein', 'weil ich lerne', 'hat gelernt', 'wird gebaut', 'wäre ich da']),
    'tabellen': ('독일어 문법표 모음', '격변화 · 동사변화 · 형용사 어미', ['der · die · das', 'den · die · das', 'dem · der · dem', 'des · der · des', '-e · -en · -er']),
    'praepositionen': ('독일어 전치사 정리', '80개의 뜻과 격', ['an der Wand', 'auf dem Tisch', 'in der Tasche', 'über der Stadt', 'durch den Park']),
    'vorsilben': ('독일어 전철 정리', '분리동사와 비분리동사', ['auf|stehen', 'an|rufen', 'ver·gessen', 'be·suchen', 'zurück|kommen']),
    'verben': ('독일어 동사변화표', '현재형 · 과거형 · 과거분사', ['ich gehe', 'du gehst', 'er geht', 'er ging', 'er ist gegangen']),
    'unterschiede': ('독일어 비슷한 단어 차이', '유의어 뉘앙스 비교', ['sagen', 'erzählen', 'behaupten', 'erwähnen', 'betonen']),
    'ausdruecke': ('독일어 회화 표현 모음', '상황별 · 구어 · 관용구 · 비즈니스', ['Freut mich!', 'Passt schon.', 'Moment mal …', 'Na klar!', 'Bis bald!']),
    'verbindungen': ('독일어 동사와 전치사', '함께 외우는 짝 모음', ['warten auf', 'denken an', 'träumen von', 'sich freuen über', 'teilnehmen an']),
    'wortschatz': ('독일어 단어 목록', 'A1부터 C1까지, 분야별 용어까지', ['der Alltag', 'die Reise', 'das Ziel', 'entscheiden', 'zuverlässig']),
    'dialoge': ('독일어 회화 대화문', '상황별 대화와 해석', ['Guten Morgen!', 'Was darf es sein?', 'Sonst noch etwas?', 'Mit Karte, bitte.', 'Schönen Tag noch!']),
    'lesetexte': ('독일어 독해 지문', '해석과 단어 정리', ['Seit sechs', 'Monaten wohne', 'ich in Köln und', 'studiere hier', 'Architektur.']),
    'schreiben': ('독일어 쓰기 예시', '이메일 · 의견 글 · 지원서', ['Liebe Lena,', 'es tut mir leid,', 'aber ich kann', 'am Samstag', 'nicht kommen.']),
    'grundlagen': ('독일어 기초', '알파벳 · 숫자 · 요일 · 기초 단어', ['A B C D E F G', 'Ä Ö Ü ß', 'eins, zwei, drei', 'Montag, Dienstag', 'rot, gelb, blau']),
    'auf-deutsch': ('독일어로 어떻게 말할까', '인사 · 감사 · 사과 · 사랑 · 축하', ['Guten Tag!', 'Vielen Dank!', 'Ich liebe dich.', 'Viel Erfolg!', 'Zum Wohl!']),
    'aussprache': ('독일어 발음 듣기', '소리 23가지 규칙과 연습 단어', ['ü · ö', 'ich · ach', 'r · l', 'sch · s', 'ei · ie']),
    'hoertexte': ('독일어 듣기 연습', 'A1–C1 음원과 스크립트, 해석', ['Hören Sie zu!', 'Teil 1', 'Teil 2', 'Noch einmal,', 'bitte.']),
    'pruefungen': ('독일어 시험', '일정 · 종류 · 레벨별 준비 · 모의고사', ['Goethe A1', 'Goethe B1', 'telc B2', 'TestDaF', 'telc C1 HS']),
}
MT = ['Lesen', 'Hören', 'Schreiben', 'Sprechen', 'Lösungen']
APPS = {
    'index': ('독일어 학습 플랫폼', '문법 · 훈련 · 단어장 · 교재 · 모의고사', ['Grammatik', 'Training', 'Wortschatz', 'Lehrbuch', 'Modelltest']),
    'grammatik': ('독일어 문법 교재', 'Syntalab A1–C1 · 과마다 연습문제', ['der gute Wein', 'weil ich lerne', 'hat gelernt', 'wird gebaut', 'wäre ich da']),
    'pdf': ('독일어 PDF 교재', '문법책과 단어장 무료 내려받기', ['Grammatik', 'Übungen', 'Wortschatz A1', 'Wortschatz B1', 'Medizin']),
    'formentrainer': ('독일어 변화 훈련', '관사 · 형용사 어미 · 동사변화', ['der neue Bus', 'den neuen Bus', 'mit dem Kind', 'du nimmst', 'er las']),
    'fehlerklinik': ('독일어 오류 클리닉', '한국인이 자주 틀리는 문장 고치기', ['Ich bin kalt. ✕', 'Mir ist kalt. ✓', 'zu Hause gehen ✕', 'nach Hause ✓', 'Warum falsch?']),
    'satzwerkstatt': ('독일어 문장 강화', '문형과 어순으로 문장 만들기', ['Ich lerne.', 'Ich lerne Deutsch.', 'Heute lerne ich', 'zu Hause Deutsch,', 'weil …']),
    'lesetraining': ('독일어 독해 훈련', 'A1–C1 지문과 문제', ['Richtig', 'oder falsch?', 'Lesen Sie', 'den Text und', 'die Aufgaben.']),
    'hoertraining': ('독일어 듣기 훈련', 'A1–C1 음원과 스크립트', ['Hören Sie zu!', 'Teil 1', 'Teil 2', 'Noch einmal,', 'bitte.']),
    'schreibtraining': ('독일어 쓰기 훈련', '구성 · 표현 · 모범답안', ['Liebe Lena,', 'es tut mir leid,', 'aber ich kann', 'am Samstag', 'nicht kommen.']),
    'sprechtraining': ('독일어 말하기 훈련', '상황별 대화문과 원어민 음성', ['Guten Morgen!', 'Was darf es sein?', 'Sonst noch etwas?', 'Mit Karte, bitte.', 'Schönen Tag noch!']),
    'aussprachetraining': ('독일어 발음 훈련', '듣고 구별하고 따라 말하기', ['ü · ö', 'ich · ach', 'Rose · Hose', 'Staat · Stadt', 'Musik ↗']),
    'diktattraining': ('독일어 받아쓰기 훈련', '듣고 쓰고 바로 채점', ['Ich ha_e Zeit.', 'Ich habe Zeit.', 'Er ko__t.', 'Er kommt.', 'Noch einmal!']),
    'nuancentraining': ('독일어 뉘앙스 훈련', '비슷한 단어의 차이', ['sagen', 'erzählen', 'behaupten', 'erwähnen', 'betonen']),
    'vokalab': ('독일어 단어장', 'A1–C1 · 분야별 단어 · 결합 표현', ['der Alltag', 'die Reise', 'entscheiden', 'zuverlässig', 'warten auf']),
    'praepositionen': ('독일어 전치사의 모든 것', '뜻과 격, 비교와 퀴즈', ['an der Wand', 'auf dem Tisch', 'in der Tasche', 'über der Stadt', 'durch den Park']),
    'praefixe': ('독일어 전철의 모든 것', '분리동사와 비분리동사', ['auf|stehen', 'an|rufen', 'ver·gessen', 'be·suchen', 'zurück|kommen']),
    'ausdruecke': ('독일어 표현 카드', '회화 · 관용구 · 연어 · 비즈니스 플래시카드', ['Na klar!', 'Mir ist kalt.', 'eines Tages', 'Schwein haben', 'Viele Grüße']),
    'kinder': ('어린이 독일어 교재', '듣고 따라 말하고 놀면서 배우기', ['Hallo!', 'Ich bin Sofi.', 'eins, zwei, drei', 'rot, gelb, blau', 'Tschüss!']),
    'jugend': ('청소년 독일어 교재', 'A1부터 B1까지', ['Ich heiße Yuna.', 'Wie alt bist du?', 'Mathe und Sport', 'Kommst du mit?', 'Bis morgen!']),
    'basis': ('성인 독일어 교재', 'A1부터 B1까지', ['Guten Tag!', 'Wo wohnen Sie?', 'Ich komme aus …', 'Was kostet das?', 'Auf Wiedersehen!']),
    'studium': ('대학생 독일어 교재', 'B2부터 C1 Hochschule까지', ['Vorlesung', 'Seminar', 'Referat', 'These', 'Hausarbeit']),
    'testdaf': ('TestDaF 모의고사', '디지털 시험 화면으로 무료 연습', MT),
    'dtz': ('DTZ 모의고사', 'A2–B1 · 문제지와 음원 무료', MT),
    'lernmethoden': ('독일어 공부법', '연구를 근거로 정리한 글', ['Lernplan', 'Wiederholen', 'Lesen', 'Sprechen', 'Prüfung']),
    'autor': ('만든 사람', '소피아 독일어학원 원장 Kim Jonghoon', ['독일 9년', '스위스 3년', '독일어 수업 17년', '육사 독일어 강의', '독일어 C2']),
    'goethe': ('괴테 독일어 시험 모의고사', 'Goethe-Zertifikat A2 · B1 · B2 · 무료', MT),
    'telc': ('telc 독일어 시험 모의고사', 'telc Deutsch A2 · B1 · B2 · C1 HS · 무료', MT),
    'goethe-a2': ('Goethe A2 모의고사', '괴테 A2 시험 대비 · 무료', MT),
    'goethe-b1': ('Goethe B1 모의고사', '괴테 B1 시험 대비 · 무료', MT),
    'goethe-b2': ('Goethe B2 모의고사', '괴테 B2 시험 대비 · 무료', MT),
    'telc-a2': ('telc A2 모의고사', 'telc Deutsch A2 시험 대비 · 무료', MT),
    'telc-b1': ('telc B1 모의고사', 'telc Deutsch B1 시험 대비 · 무료', MT),
    'telc-b2': ('telc B2 모의고사', 'telc Deutsch B2 시험 대비 · 무료', MT),
    'telc-c1-hs': ('telc C1 Hochschule 모의고사', '독일 대학 입학 시험 대비 · 무료', MT),
}
HTML = '''<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/pretendard.css"><link rel="stylesheet" href="/assets/schrift/deutsch.css"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#FAFAF8;color:#1E1E1E;font-family:"SODA Deutsch","Pretendard Variable",Pretendard,sans-serif;display:grid;grid-template-columns:1fr 392px;word-break:keep-all}
.l{padding:64px 40px 60px 72px;display:flex;flex-direction:column}.b{display:flex;align-items:center;gap:16px;font-size:34px;font-weight:300;letter-spacing:-.02em;color:#384568}.b img{height:54px}.b b{font-weight:800}
h1{margin-top:auto;font-size:%(px)dpx;line-height:1.18;letter-spacing:-.045em;font-weight:800}p{margin-top:22px;font-size:33px;font-weight:600;letter-spacing:-.02em;color:#384568}.f{margin-top:auto;font-size:25px;font-weight:500;color:#666}
.r{background:#384568;color:#fff;padding:0 30px 0 38px;display:flex;flex-direction:column;justify-content:center;gap:22px}.r span{font-size:36px;font-weight:650;letter-spacing:-.02em;line-height:1.25;white-space:nowrap}.r span:nth-child(2){opacity:.86}.r span:nth-child(3){opacity:.72}.r span:nth-child(4){opacity:.58}.r span:nth-child(5){opacity:.46}
</style></head><body><div class="l"><div class="b"><img src="/assets/logo.png" alt=""><span><b>SODA</b> Lehrwerk</span></div><h1>%(h)s</h1><p>%(s)s</p><div class="f">소피아 독일어학원 · 무료 독일어 학습 %(f)s</div></div><div class="r">%(r)s</div></body></html>'''


def main():
    from playwright.sync_api import sync_playwright
    jobs = [('nachschlagen/og/' + k, v) for k, v in NACHSCHLAGEN.items()] + [('assets/og/' + k, v) for k, v in APPS.items()]
    if sys.argv[1:]:
        jobs = [j for j in jobs if j[0].split('/')[-1] in sys.argv[1:]]
    pages = {'/__og/' + k: (HTML % dict(h=h, s=s, f='플랫폼' if k == 'assets/og/index' else '자료', px=84 if len(h) <= 10 else 74 if len(h) <= 14 else 64, r=''.join('<span>%s</span>' % x for x in r))).encode() for k, (h, s, r) in jobs}

    class H(http.server.SimpleHTTPRequestHandler):
        def do_GET(self):
            if self.path in pages:
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.end_headers()
                self.wfile.write(pages[self.path])
            else:
                super().do_GET()

        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        kw = {'executable_path': '/usr/bin/google-chrome'} if os.path.exists('/usr/bin/google-chrome') else {}
        b = p.chromium.launch(args=['--no-sandbox', '--disable-background-networking'], **kw)
        g = b.new_page(viewport={'width': 1200, 'height': 630})
        for k, _ in jobs:
            g.goto('http://127.0.0.1:%d/__og/%s' % (srv.server_port, k), wait_until='load')
            g.evaluate('document.fonts.ready')
            g.wait_for_timeout(250)
            over = g.evaluate("[...document.querySelectorAll('.r span,h1,p')].filter(e=>e.scrollWidth>e.parentElement.clientWidth-66||e.getBoundingClientRect().right>1200).map(e=>e.textContent)")
            f = os.path.join(ROOT, k + '.jpg')
            os.makedirs(os.path.dirname(f), exist_ok=True)
            g.screenshot(path=f, type='jpeg', quality=88)
            print(k, os.path.getsize(f) // 1024, 'KB', '넘침: %s' % over if over else '')
        b.close()


if __name__ == '__main__':
    main()
