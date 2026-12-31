#!/usr/bin/env python3
"""SODA Lehrwerk · 「PDF 교재」 화면(pdf/index.html)을 만드는 도구.

이미 있는 인쇄용 PDF(grammatik-pdf/, vokalab/pdf/)를 한곳에 모아 보여 주는 화면입니다. PDF 자체는 만들지 않습니다.
쪽수 · 크기 · ?v= 값은 파일에서 읽으므로, PDF를 다시 만든 뒤 이 도구를 실행하면 화면이 따라옵니다.

  python3 tools/pdf_page.py            pdf/index.html 을 새로 씁니다
  python3 tools/pdf_page.py bilder     본문 미리보기 그림(pdf/img/)도 다시 만듭니다(PDF의 모양이 바뀌었을 때). pdftoppm · pdftotext 와 Pillow 가 필요합니다
  python3 tools/pdf_page.py bilder anhang      그 책의 그림만 다시 만듭니다(BOOKS 의 id, 단어장은 voka-a12 처럼)
  python3 tools/pdf_page.py titel      모의고사 커버 그림(pdf/img/mt-*)을 다시 만듭니다(모의고사의 커버가 바뀌었을 때). Goethe · telc 는 다른 저장소의 PDF라서 git 으로 받아 옵니다

  grammatik/tools/pdf-build.py 나 tools/vokalab_pdf.py 를 실행한 뒤에 한 번 실행합니다.
  화면의 모양은 pdf/pdf.css, 본문 보기 창은 pdf/pdf.js, 과를 골라 한 권으로 받는 부분은 pdf/wahl.js(화면)와 pdf/buch.js(PDF 묶기)입니다. 고친 뒤에는 python3 tools/lern_build.py stamp 를 실행합니다.
  책은 모두 같은 모양의 칸입니다(왼쪽에 이름과 받기, 오른쪽 한 줄에 첫 쪽과 본문 두 쪽, card()). 모의고사는 커버 그림만 놓고 본문은 보여 주지 않습니다(exams()).
  글과 순서는 아래 BOOKS · WORDS · KOMBI · FIELDS · EXAMS 에서 고칩니다. pdf/index.html 과 pdf/lektionen.json 은 손으로 고치지 않습니다.
  pdf/lektionen.json(과마다의 이름 · 레벨 · 파일 · 쪽수)은 레벨 테스트(저장소 test)도 읽습니다. 키 이름을 바꾸면 test/index.html 도 함께 고칩니다.
"""
import hashlib
import html
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GP, VP = 'grammatik-pdf/', 'vokalab/pdf/'
IMG = os.path.join(ROOT, 'pdf', 'img')

# 문법: (id, manifest 이름, 제목, 내려받을 때의 파일 이름, 미리 볼 쪽 셋 — 첫 쪽과 본문 두 쪽). 가로로 놓인 쪽은 '14L'(왼쪽 반) · '14R'(오른쪽 반)로 적습니다
BOOKS = [
    ('syntalab', 'book', '문법 교재', 'SODA Syntalab 문법 교재', [1, 5, 407]),      # 명사와 세 가지 성(1과 B), 종속절의 어순(20과 B)
    ('uebungen', 'ubook', '문법 연습', 'SODA Grammatikübungen 문법 연습', [1, 21, 25]),      # Übung 03 의 문제 쪽과 정답 쪽
    ('c1', 'c1book', 'C1 문법 교재', 'SODA Syntalab C1 문법 교재', [1, 5, 93]),      # 뜻별 대응표(38과 B), bekommen 수동(42과 C)
    ('c1u', 'c1ubook', 'C1 문법 연습', 'SODA Grammatikübungen C1 문법 연습', [1, 21, 25]),      # Übung 40 의 문제 쪽과 정답 쪽
    ('anhang', 'anhang', '암기 노트', 'SODA Syntalab 부록 암기 노트', ['1L', '14L', '14R']),      # 14쪽의 왼쪽 반(완성된 표)과 오른쪽 반(빈칸)
]
# 단어장: (Vokalab 레벨 id, 이름)
WORDS = [('a12', 'A1·A2'), ('b1', 'B1'), ('b2', 'B2'), ('c1', 'C1')]
# 결합 표현: (그림으로 보여 줄 레벨 id, 한국어 이름, 독일어 이름, [(Vokalab 레벨 id, 레벨 이름)])
KOMBI = [('vpb1', '동사와 전치사', 'Verben mit Präpositionen', [('vpa', 'A1·A2'), ('vpb1', 'B1'), ('vpb2', 'B2'), ('vpc', 'C1·C2')]),
         ('nvb1', '명사와 동사', 'Nomen-Verb-Verbindungen', [('nva', 'A1·A2'), ('nvb1', 'B1'), ('nvb2', 'B2'), ('nvc', 'C1·C2')])]
# 분야별 단어장: (Vokalab 분야 id, 독일어 이름, 한국어 이름)
FIELDS = [('biz', 'Business', '비즈니스'), ('pfl', 'Pflege', '간호 · 돌봄'), ('med', 'Medizin', '의학'), ('tec', 'Technik', '공학'),
          ('mus', 'Musik', '음악'), ('kun', 'Kunst', '미술 · 디자인'), ('phi', 'Philosophie', '철학'), ('ges', 'Geschichte', '역사학')]
# 단어장마다 보여 주는 세 쪽: (그림 이름의 끝, 보기 창에 적는 말, 그 쪽의 머리글에 있는 말). 첫 쪽은 쓰는 법과 차례입니다
VOKA = [('', '첫 쪽', None), ('-wort', '단어 쪽', r'단어 \d'), ('-check', '확인 쪽', r'확인 \d')]
# 모의고사 페이퍼 시험: (이름, [(레벨, 주소, 커버 그림 이름, 커버를 가져올 저장소, PDF)]). 저장소가 비어 있으면 이 저장소의 파일. 문제지와 음원은 그 화면에서 받습니다
PAGES = 'https://sophiadeutschakademie.github.io/'
EXAMS = [
    ('Goethe-Zertifikat', [('A2', PAGES + 'SODA-Goethe/goethe-a2/#list', 'mt-goethe-a2', 'SODA-Goethe', 'goethe-a2/Goethe A2 Modelltest 1.pdf'),
                           ('B1', PAGES + 'SODA-Goethe/goethe-b1/#list', 'mt-goethe-b1', 'SODA-Goethe', 'goethe-b1/Goethe B1 Modelltest 1.pdf'),
                           ('B2', PAGES + 'SODA-Goethe/goethe-b2/#list', 'mt-goethe-b2', 'SODA-Goethe', 'goethe-b2/Goethe B2 Modelltest 1.pdf')]),
    ('telc Deutsch', [('A2', PAGES + 'SODA-TELC/telc-a2/#list', 'mt-telc-a2', 'SODA-TELC', 'telc-a2/telc A2 Modelltest 1.pdf'),
                      ('B1', PAGES + 'SODA-TELC/telc-b1/#list', 'mt-telc-b1', 'SODA-TELC', 'telc-b1/telc B1 Modelltest 1.pdf'),
                      ('B2', PAGES + 'SODA-TELC/telc-b2/#list', 'mt-telc-b2', 'SODA-TELC', 'telc-b2/telc B2 Modelltest 1.pdf'),
                      ('C1 Hochschule', PAGES + 'SODA-TELC/telc-c1-hs/#list', 'mt-telc-c1-hs', 'SODA-TELC', 'telc-c1-hs/telc C1 HS Modelltest 1.pdf')]),
    ('DTZ', [('A2–B1', '../dtz/#list', 'mt-dtz', '', 'dtz/DTZ Modelltest 1.pdf')]),
]
LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
TEST = PAGES + 'test/'      # 레벨 테스트(저장소 test)

DOWN = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3v10M6 9l4 4 4-4M4 16h12"/></svg>'
EYE = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 4.5h4.5a2 2 0 0 1 2 2v9a1.5 1.5 0 0 0-1.5-1.5h-5zM16.5 4.5H12a2 2 0 0 0-2 2v9a1.5 1.5 0 0 1 1.5-1.5h5z"/></svg>'
GO = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5l5 5-5 5"/></svg>'
X = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/></svg>'


def rd(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def esc(s):
    return html.escape(str(s), quote=True)


def md5(p):
    with open(os.path.join(ROOT, p), 'rb') as f:
        return hashlib.md5(f.read()).hexdigest()[:10]


def block(src, id_):
    m = re.search(r'<script[^>]*id="%s"[^>]*>(.*?)</script>' % id_, src, re.S)
    if not m:
        sys.exit('grammatik/index.html 에 %s 블록이 없습니다' % id_)
    return json.loads(m.group(1))


def pages_of(p):
    out = subprocess.run(['pdfinfo', os.path.join(ROOT, p)], capture_output=True, text=True).stdout
    m = re.search(r'^Pages:\s+(\d+)', out, re.M)
    if not m:
        sys.exit('쪽수를 읽지 못했습니다(pdfinfo 가 필요합니다): ' + p)
    return int(m.group(1))


def mb(n):
    return '%.1fMB' % (n / 1e6)


# ───────────────────────── 미리보기 그림 ─────────────────────────
def voka_pages(pdf):
    """단어장에서 보여 줄 쪽 번호: 첫 쪽, 그리고 단어 쪽 · 확인 쪽 가운데 맨 앞의 것(쪽 위의 머리글로 찾음)"""
    txt = subprocess.run(['pdftotext', '-layout', os.path.join(ROOT, pdf), '-'], capture_output=True, text=True, encoding='utf-8', check=True).stdout.split('\f')
    heads = [' '.join(p.split('\n')[:4]) for p in txt]
    out = []
    for _, cap, pat in VOKA:
        n = 1 if pat is None else next((i for i, h in enumerate(heads, 1) if re.search(pat, h)), 0)
        if not n:
            sys.exit('%s 에서 「%s」를 찾지 못했습니다' % (pdf, cap))
        out.append(n)
    return out


def side(p):
    """쪽 표시 → (쪽 번호, 어느 반): 9 → (9, ''), '14R' → (14, 'R')"""
    m = re.fullmatch(r'(\d+)([LR]?)', str(p))
    return int(m.group(1)), m.group(2)


def shots():
    """(그림 이름, PDF, 쪽) — 문법책은 <id>-<쪽>, 단어장은 전체판에서 voka-<id> · -wort · -check"""
    out = [('%s-%s' % (bid, str(p).lower()), GP + MAN[key]['file'], p) for bid, key, _, _, ps in BOOKS for p in ps]
    for x in [w[0] for w in WORDS] + [k[0] for k in KOMBI] + [f[0] for f in FIELDS]:
        pdf = VP + 'vokalab-%s-all.pdf' % x
        out += [('voka-' + x + end, pdf, p) for (end, _, _), p in zip(VOKA, voka_pages(pdf))]
    return out


def shot(pdf, p, name, sizes):
    """PDF의 한 쪽을 webp 로. sizes: [(이름 끝, 폭, 품질)]"""
    import io
    from PIL import Image
    n, half = side(p)
    raw = subprocess.run(['pdftoppm', '-r', '190', '-f', str(n), '-l', str(n), '-png', pdf], capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    if half:                                  # 가로 A4의 반은 다른 쪽과 가로세로 비가 같습니다. 가운데의 접는 선은 뺍니다
        w = im.width // 2 - 3
        im = im.crop((0, 0, w, im.height) if half == 'L' else (im.width - w, 0, im.width, im.height))
    for end, w, q in sizes:
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(os.path.join(IMG, name + end + '.webp'), 'WEBP', quality=q, method=6)


def tidy():
    """화면이 쓰지 않는 그림을 지우고 합계를 적습니다"""
    want = {n + e + '.webp' for n, _, _ in shots() for e in ('', '-s')} | {x[2] + '-s.webp' for _, links in EXAMS for x in links}
    for fn in os.listdir(IMG):
        if fn.endswith('.webp') and fn not in want:
            os.remove(os.path.join(IMG, fn))
    print('pdf_page: 그림 %d장, %s' % (len(want), mb(sum(os.path.getsize(os.path.join(IMG, f)) for f in want if os.path.exists(os.path.join(IMG, f))))))


def bilder(only=()):
    os.makedirs(IMG, exist_ok=True)
    for name, pdf, p in shots():
        if only and not any(name == x or name.startswith(x + '-') for x in only):
            continue
        shot(os.path.join(ROOT, pdf), p, name, [('', 1000, 74), ('-s', 264, 80)])


def titel():
    """모의고사 커버: 시험마다 Modelltest 1의 첫 쪽. 목록에 쓰는 작은 그림만 만듭니다"""
    os.makedirs(IMG, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for x in [x for _, links in EXAMS for x in links]:
            _, _, name, repo, pdf = x
            src = os.path.join(ROOT, pdf)
            if repo:
                d = os.path.join(tmp, repo)
                if not os.path.isdir(d):      # 파일 내용은 빼고 목록만 받은 뒤, 필요한 PDF 하나씩만 받습니다
                    subprocess.run(['git', 'clone', '-q', '--depth', '1', '--filter=blob:none', '--no-checkout', 'https://github.com/SophiaDeutschAkademie/%s.git' % repo, d], check=True)
                src = os.path.join(tmp, name + '.pdf')
                with open(src, 'wb') as f:
                    subprocess.run(['git', '-C', d, 'show', 'HEAD:' + pdf], stdout=f, check=True)
            shot(src, 1, name, [('-s', 264, 80)])


# ───────────────────────── 화면 ─────────────────────────
def a_pdf(url, name, inner, cls, label, ev):
    """PDF 내려받기 링크. ev 는 GoatCounter 이벤트 이름(어떤 PDF를 받았는지만 셈)."""
    return '<a class="%s" href="%s" download="%s.pdf" aria-label="%s" data-goatcounter-click="pdf/%s" data-goatcounter-title="PDF · %s">%s</a>' % (
        cls, esc(url), esc(name), esc(label), ev, esc(name), inner)


def gpdf(key):
    f = MAN[key]
    return '../' + GP + f['file'] + '?v=' + f['v']


def pic(name):
    return '<img src="img/%s-s.webp?v=%s" width="264" height="373" alt="" loading="lazy" decoding="async">' % (name, md5('pdf/img/%s-s.webp' % name))


def card(view, ko, title, buttons, pics, cls=''):
    """책 한 권: 이름과 받기, 그리고 첫 쪽과 본문 두 쪽을 한 줄로. 그림은 한쪽에만, 모두 세 장이고, 앱 이름 · 레벨 · 쪽수 · 크기는 적지 않습니다(2026.12.24에 정함. 쪽수와 크기는 받기 단추의 aria-label 에만).
    pics 는 [(그림 이름, 쪽 이름)] 셋. 누르면 본문 보기 창이 그 쪽부터 열립니다. 셋이 같은 창을 열므로 Tab 으로는 첫 쪽에만 멈춥니다."""
    def b(k):
        return '<button type="button" class="pd-c" data-view="%s" data-k="%d" aria-label="%s %s 크게 보기"%s>%s</button>' % (view, k, esc(ko), esc(pics[k][1]), ' tabindex="-1"' if k else '', pic(pics[k][0]))
    return '<li class="pd-b"><div class="pd-t"><h3>%s</h3><div class="pd-a%s">%s</div></div><div class="pd-in">%s</div></li>' % (title, cls, buttons, ''.join(b(k) for k in range(len(pics))))


def view_btn(view, label):
    return '<button type="button" class="pd-v" data-view="%s" aria-label="%s 본문 보기">%s본문 보기</button>' % (view, esc(label), EYE)


def book_pics(bid, ps):
    def cap(p):
        n, half = side(p)
        return '표지' if n == 1 else '%d쪽%s' % (n, {'L': ' 왼쪽 반', 'R': ' 오른쪽 반'}.get(half, ''))
    return [('%s-%s' % (bid, str(p).lower()), cap(p)) for p in ps]


def voka_pics(x):
    return [('voka-' + x + end, cap) for end, cap, _ in VOKA]


def books():
    out = []
    for bid, key, ko, fn, ps in BOOKS:
        f = MAN[key]
        out.append(card(bid, ko, esc(ko), a_pdf(gpdf(key), fn, DOWN + 'PDF 받기', 'pd-dl', '%s PDF 받기, %d쪽, %s' % (ko, f['pages'], mb(f['bytes'])), bid) + view_btn(bid, ko), book_pics(bid, ps)))
    return '<ul class="pd-books">' + ''.join(out) + '</ul>'


def lektion():
    """[(과, 한국어 이름, 독일어 이름, 레벨)]. 레벨은 문법 연습(sx-ux)의 레벨, 38과부터는 C1."""
    g = rd('grammatik/index.html')
    meta, ux, c1 = block(g, 'sx-meta'), block(g, 'sx-ux'), block(g, 'sx-c1')
    lv = {u['n']: u['level'] for u in ux}
    return [(m['n'], m['ko'], m['de'], lv.get(m['n'], 'C1')) for m in meta + c1['lessons']]


def nav():
    """책이 많아 화면이 길어졌으므로, 맨 위에서 다섯 묶음으로 바로 갑니다. 순서는 page() 의 묶음 순서와 같게 둡니다"""
    return '<nav class="pd-nav" aria-label="바로 가기">' + ''.join('<a href="#%s">%s</a>' % x for x in (('e', '모의고사'), ('g', '문법'), ('w', '단어장'), ('k', '결합 표현'), ('f', '분야별 단어장'))) + '</nav>'


def fit():
    """문법 바로 위의 칸: 무엇을 받을지 모르는 사람은 레벨 테스트로, 아는 사람은 아래의 과 목록으로."""
    return ('<section class="pd-fit" aria-labelledby="fit"><div><h2 id="fit">틀린 문법만 모아 한 권으로</h2>'
            '<p>레벨 테스트에서 틀린 문법의 교재와 연습을 PDF 한 권으로 묶어 드립니다.</p></div>'
            '<div class="pd-a"><a class="pd-dl pd-go" href="%s">레벨 테스트 15분%s</a><button type="button" class="pd-v pd-go" data-pick>과 직접 고르기</button></div></section>' % (TEST, GO))


def lessons():
    """과마다 교재와 연습 PDF. 앞의 네모를 누르면 여러 과를 한 권으로 묶어 받습니다(wahl.js)."""
    rows = {k: [] for k in LEVELS}
    for n, ko, de, level in lektion():
        rows[level].append(
            '<li><label><input type="checkbox" value="%s"><b>%s</b><span>%s</span></label>' % (n, n, esc(ko)) +
            a_pdf(gpdf('L' + n), re.sub(r'[\\/:*?"<>|_]+', ' ', 'SODA Syntalab Lektion %s %s' % (n, ko)), '교재', 'pd-s', '%s과 %s 교재 PDF 받기, %d쪽' % (n, ko, MAN['L' + n]['pages']), 'L' + n) +
            a_pdf(gpdf('U' + n), re.sub(r'[\\/:*?"<>|_]+', ' ', 'SODA Grammatikübungen %s %s' % (n, ko)), '연습', 'pd-s', '%s과 %s 연습 PDF 받기, %d쪽' % (n, ko, MAN['U' + n]['pages']), 'U' + n) + '</li>')
    out = ''.join('<section aria-label="%s"><div class="pd-lh"><h4>%s</h4><button type="button" class="pd-all">모두 고르기</button></div><ul>%s</ul></section>' % (k, k, ''.join(rows[k])) for k in LEVELS)
    bar = ('<div class="pd-bar" id="bar" hidden><p id="bar-t" role="status"></p><button type="button" class="pd-0" id="bar-0">비우기</button>'
           '<a class="pd-0" id="bar-o" target="_blank" rel="noopener" hidden>열어 보기</a>'
           '<button type="button" class="pd-dl" id="bar-go">%s<span>PDF 한 권으로 받기</span></button></div>' % DOWN)
    return ('<details class="pd-l" id="lektion"><summary><span>필요한 과만 받기</span>' + GO + '</summary>'
            '<p class="pd-lp">여러 과를 고르면 교재와 연습을 PDF 한 권으로 묶어 드립니다.</p><div class="pd-ls">' + out + '</div>' + bar + '</details>')


def lektionen():
    """pdf/lektionen.json — 고른 과를 한 권으로 묶는 pdf/buch.js 와 레벨 테스트(저장소 test)가 읽습니다.
      lek   과 → { ko, de, lv, L 교재, U 연습 }. L · U 는 [파일(grammatik-pdf/ 안), v, 쪽수, 바이트].
            연습은 뒤에 1이 더 붙습니다. 종이 한 장 단위로 짜여 있어(정답은 마지막 장), buch.js 가 묶을 때 홀수 쪽에서 시작하게 합니다
      voka  레벨 → [시험용 단어장 파일, 쪽수, 이름]
      prf   시험 이름 → { 레벨: 모의고사 주소 }"""
    def f(k):
        x = MAN[k]
        return [x['file'], x['v'], x['pages'], x['bytes']] + ([1] if x.get('blatt') else [])
    voka = {}
    for lv, name in WORDS:
        p = VP + 'vokalab-%s-exam.pdf' % lv
        for one in name.split('·'):
            voka[one] = [p, pages_of(p), name]
    prf = {name: {x[0]: x[1].replace('#list', '') for x in links} for name, links in EXAMS if name != 'DTZ'}
    prf['TestDaF'] = {'B2': PAGES + 'SODA-Lehrwerk/testdaf/', 'C1': PAGES + 'SODA-Lehrwerk/testdaf/'}
    d = {'lek': {n: {'ko': ko, 'de': de, 'lv': lv, 'L': f('L' + n), 'U': f('U' + n)} for n, ko, de, lv in lektion()}, 'voka': voka, 'prf': prf}
    with open(os.path.join(ROOT, 'pdf', 'lektionen.json'), 'w', encoding='utf-8', newline='\n') as fh:
        fh.write(json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('},"', '},\n"') + '\n')


def words():
    out = []
    for lv, name in WORDS:
        ko, btn = name + ' 단어장', ''
        for kind, word, fn, cls in (('all', '전체', '일반', 'pd-dl'), ('exam', '시험용', '시험용', 'pd-v')):
            p = VP + 'vokalab-%s-%s.pdf' % (lv, kind)
            n, size = pages_of(p), mb(os.path.getsize(os.path.join(ROOT, p)))
            btn += a_pdf('../' + p, 'Vokalab 단어장 %s %s' % (name, fn), DOWN + word + ' 받기', cls, '%s %s 단어장 PDF 받기, %d쪽, %s' % (name, word, n, size), 'voka-%s-%s' % (lv, kind))
        out.append(card('voka-' + lv, ko, esc(ko), btn, voka_pics(lv)))
    return '<ul class="pd-books">' + ''.join(out) + '</ul>'


def kombi():
    """결합 표현: 묶음마다 칸 하나, 레벨 넷의 받기 단추. 그림은 B1의 것"""
    out = []
    for x, ko, de, levels in KOMBI:
        btn = ''
        for lv, name in levels:
            p = VP + 'vokalab-%s-all.pdf' % lv
            btn += a_pdf('../' + p, 'Vokalab 단어장 %s %s' % (ko, name), DOWN + name, 'pd-v', '%s %s PDF 받기, %d쪽, %s' % (ko, name, pages_of(p), mb(os.path.getsize(os.path.join(ROOT, p)))), 'voka-' + lv)
        out.append(card('voka-' + x, ko, '%s <small lang="de">%s</small>' % (esc(ko), esc(de)), btn, voka_pics(x), ' pd-4'))
    return '<ul class="pd-books">' + ''.join(out) + '</ul>'


def fields():
    out = []
    for fid, de, ko in FIELDS:
        p = VP + 'vokalab-%s-all.pdf' % fid
        n, size = pages_of(p), mb(os.path.getsize(os.path.join(ROOT, p)))
        name = de + ' 단어장'
        out.append(card('voka-' + fid, name, '<span lang="de">%s</span> <small>%s</small>' % (esc(de), esc(ko)),
                        a_pdf('../' + p, 'Vokalab 단어장 %s 일반' % de, DOWN + 'PDF 받기', 'pd-dl', '%s(%s) 단어장 PDF 받기, %d쪽, %s' % (de, ko, n, size), 'voka-' + fid) + view_btn('voka-' + fid, name),
                        voka_pics(fid)))
    return '<ul class="pd-books">' + ''.join(out) + '</ul>'


def exams():
    """시험마다 커버 그림만 놓습니다(본문 미리보기 없음). 누르면 그 시험의 문제지 목록으로 갑니다"""
    def one(name, x):
        lv, more = (x[0].split(' ', 1) + [''])[:2]
        return ('<a class="pd-e" href="%s" aria-label="%s %s 모의고사 문제지"><span class="pd-c">%s</span><b lang="de">%s</b>%s</a>'
                % (esc(x[1]), esc(name), esc(x[0]), pic(x[2]), esc(lv), '<small lang="de">%s</small>' % esc(more) if more else ''))
    return '<ul class="pd-es">' + ''.join('<li style="--n:%d"><h3 lang="de">%s</h3><div class="pd-ec">%s</div></li>' % (len(links), esc(name), ''.join(one(name, x) for x in links)) for name, links in EXAMS) + '</ul>'


def views():
    """본문 보기 창이 읽는 목록: 이름 → [제목, [그림, 쪽, v]…]"""
    v = {bid: [ko, book_pics(bid, ps)] for bid, _, ko, _, ps in BOOKS}
    v.update({'voka-' + lv: [name + ' 단어장', voka_pics(lv)] for lv, name in WORDS})
    v.update({'voka-' + x: [ko + ' B1', voka_pics(x)] for x, ko, _, _ in KOMBI})
    v.update({'voka-' + fid: [de + ' 단어장', voka_pics(fid)] for fid, de, _ in FIELDS})
    return {k: [t, [[n, cap, md5('pdf/img/%s.webp' % n)] for n, cap in L]] for k, (t, L) in v.items()}


def head_bits():
    """다른 화면과 같아야 하는 머리 부분은 suche/index.html 에서 그대로 옮깁니다(다크 모드 · 방문 통계 · 접속자 신호)."""
    s = rd('suche/index.html')
    out = {}
    for id_ in ('soda-theme-js', 'soda-analytics', 'soda-presence', 'soda-metricool'):
        m = re.search(r'<script id="%s"[^>]*>.*?</script>' % id_, s, re.S)
        if not m:
            sys.exit('suche/index.html 에서 %s 를 찾지 못했습니다' % id_)
        out[id_] = m.group(0)
    return out


def page():
    h = head_bits()
    body = '''<div class="page pd">
<div class="top"><a class="top-brand" href="../#inhalt"><img src="../assets/logo.png" alt=""><div><b>SODA LEHRWERK</b><span>Sophia Deutsch Akademie</span></div></a></div>
<main id="main">
<header class="sec-h"><h1>PDF 교재</h1><p>인쇄하거나 태블릿에 넣어 쓰는 모의고사 문제지와 문법책, 단어장입니다. 모두 무료이고, 가입하지 않아도 받을 수 있습니다.</p></header>
%s
<section aria-labelledby="e"><h2 class="pd-h" id="e">모의고사 문제지</h2><p class="pd-p">시험마다 문제지 PDF와 듣기 음원을 함께 받습니다.</p>
%s
</section>
%s
<section aria-labelledby="g"><h2 class="pd-h" id="g">문법</h2>
%s
%s
</section>
<section aria-labelledby="w"><h2 class="pd-h" id="w">단어장</h2><p class="pd-p">하루 한 쪽, 10단어씩 익힙니다. 종이를 반으로 접어 한쪽만 보고 떠올리고, 뜻 쪽에는 독일어를 써 봅니다. 70단어마다 확인 쪽이 있고, 맨 뒤에 ABC순 찾아보기가 있습니다.</p>
%s
</section>
<section aria-labelledby="k"><h2 class="pd-h" id="k">결합 표현</h2><p class="pd-p">함께 외워야 하는 동사와 전치사, 명사와 동사입니다. 단어장과 같은 방법으로 접어서 익힙니다.</p>
%s
</section>
<section aria-labelledby="f"><h2 class="pd-h" id="f">분야별 단어장</h2>
%s
</section>
</main>
</div>
<dialog class="pv" id="pv" aria-labelledby="pv-t"><div class="pv-h"><b id="pv-t"></b><span id="pv-n" aria-live="polite"></span><button type="button" class="pv-x" id="pv-x" aria-label="닫기">%s</button></div><div class="pv-s" id="pv-s" tabindex="0"></div></dialog>
<dialog class="pd-ask" id="ask" aria-labelledby="ask-t"><h2 id="ask-t">브라우저에서 열어 주세요</h2><p>카카오톡, 스레드, 인스타그램 안에서 연 화면에서는 PDF가 저장되지 않을 수 있습니다.</p><ol><li>화면 위나 아래의 <b>⋮</b> 또는 <b>⋯</b> 메뉴를 누르세요.</li><li><b>다른 브라우저로 열기</b>나 <b>외부 브라우저에서 열기</b>를 누르세요. 고른 과가 그대로 열립니다.</li></ol><div class="pd-ask-a"><a class="pd-dl" id="ask-k" hidden>다른 브라우저로 열기</a><button type="button" class="pd-dl" id="ask-c">주소 복사</button><button type="button" class="pd-v" id="ask-go">여기서 받기</button><button type="button" class="pd-0" id="ask-x">닫기</button></div></dialog>
<script type="application/json" id="pd-views">%s</script>''' % (nav(), exams(), fit(), books(), lessons(), words(), kombi(), fields(), X, json.dumps(views(), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    return '''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8"><script id="soda-sync" src="/SODA-LERNPORTAL/sync.js"></script><script id="soda-tabs-js" src="../assets/lern/tabs.js" async></script>
<!-- tools/pdf_page.py 가 만듭니다. 손으로 고치지 않습니다 -->
%s
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>PDF 교재 | SODA Lehrwerk</title>
<meta name="theme-color" content="#FAFAF8">
<meta name="color-scheme" content="light">
<link rel="icon" type="image/png" href="../assets/logo.png">
<link rel="apple-touch-icon" href="../assets/apple-touch-icon.png">
<link rel="stylesheet" href="../assets/pretendard.css">
<link rel="stylesheet" href="../assets/schrift/deutsch.css">
<link rel="stylesheet" href="../assets/lern/base.css?v=%s">
<link rel="stylesheet" href="pdf.css?v=%s">
%s
%s
%s
</head>
<body>
%s
<script src="pdf.js?v=%s"></script>
<script src="buch.js?v=%s"></script>
<script src="wahl.js?v=%s"></script>
</body>
</html>
''' % (h['soda-theme-js'], md5('assets/lern/base.css'), md5('pdf/pdf.css'), h['soda-analytics'], h['soda-presence'], h['soda-metricool'], body, md5('pdf/pdf.js'), md5('pdf/buch.js'), md5('pdf/wahl.js'))


def main():
    global MAN
    MAN = json.loads(rd(GP + 'manifest.json'))['files']
    want = sys.argv[1:]
    if 'bilder' in want:
        bilder([x for x in want if x not in ('bilder', 'titel')])
    if 'titel' in want:
        titel()
    if want:
        tidy()
    lektionen()
    with open(os.path.join(ROOT, 'pdf', 'index.html'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(page())
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'seo.py')], check=True)
    print('pdf_page: pdf/index.html 과 pdf/lektionen.json 을 썼습니다')


if __name__ == '__main__':
    main()
