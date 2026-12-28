#!/usr/bin/env python3
"""찾아보기(nachschlagen/) 빌드: 앱 안에만 있던 내용을 검색엔진이 읽을 수 있는 페이지로 만듭니다.

    python3 nachschlagen/tools/build.py            모두 만들고, 끝나면 tools/seo.py(사이트맵)를 부릅니다
    python3 nachschlagen/tools/build.py --check    만들지 않고, 지금 있는 파일이 자료와 같은지만 봅니다
    python3 nachschlagen/tools/build.py --only verben,dialoge    고른 묶음만(시험할 때)
    python3 nachschlagen/tools/build.py --ohne-ton    손으로 쓴 글(hand/)에서 음성이 없는 독일어를 보여 줍니다

왜 있나
    앱의 문법 · 전치사 · 단어는 자바스크립트가 화면에 그리고 주소가 #/L23 꼴입니다. 검색엔진은 # 뒤를 다른 페이지로
    보지 않아서, 46개 과가 있어도 검색에는 첫 화면 하나만 나갑니다. 여기서는 과 · 전치사 · 동사마다 주소가 따로 있고
    글이 HTML 에 그대로 들어 있는 페이지를 만듭니다. 내용은 앱의 자료를 그대로 읽어 옵니다(dump.mjs).

만드는 것
    nachschlagen/index.html            모든 묶음의 첫 화면
    nachschlagen/<묶음>/index.html      묶음의 목록
    nachschlagen/<묶음>/<이름>.html      내용
    nachschlagen/lektion.css           문법 페이지의 모양(grammatik/index.html 의 스타일을 옮겨 적음)
    nachschlagen/seite.js              모든 페이지가 함께 쓰는 스크립트(seite.src.js + tools/presence.py 의 신호 코드)
    nachschlagen/img/                  문법 과의 사진(과 안에 글자로 들어 있던 그림을 파일로 꺼냄)
    nachschlagen/tools/daten.json      페이지마다 처음 올린 날과 내용이 바뀐 날(사이트맵의 날짜)

앱의 자료(문법 과, 전치사, 단어, 대화 …)를 고친 뒤 다시 실행합니다. 만든 html 은 직접 고치지 않습니다.
주소는 한번 올리면 바꾸지 않습니다. 자료에서 없어진 페이지는 지우고 목록에서도 빠집니다.
"""
import base64
import datetime
import hashlib
import html
import json
import os
import re
import subprocess
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
NS = os.path.dirname(HERE)
ROOT = os.path.dirname(NS)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'tools'))
sys.dont_write_bytecode = True                                    # 도구 폴더에 __pycache__ 를 남기지 않음
import seo                                                       # noqa: E402  (학원 채널 주소 KANAL)
import texte                                                     # noqa: E402

SITE = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk/'
SITE_NAME = 'SODA Lehrwerk · 소피아 독일어학원'
TODAY = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).date().isoformat()
REG = os.path.join(HERE, 'daten.json')
LV_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']


def rd(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def esc(s):
    return html.escape(str(s), quote=False)


def att(s):
    return html.escape(str(s), quote=True)


def slug(s):
    """독일어 낱말을 주소에 쓸 수 있는 글자로: über → ueber, sich freuen → sich-freuen"""
    s = s.lower()
    for a, b in (('ä', 'ae'), ('ö', 'oe'), ('ü', 'ue'), ('ß', 'ss'), ('ı', 'i')):
        s = s.replace(a, b)
    s = ''.join(x for x in unicodedata.normalize('NFKD', s) if not unicodedata.combining(x))    # é → e
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def plain(h):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', h))).strip()


def clip(s, n):
    """설명을 낱말 사이에서 자릅니다."""
    s = re.sub(r'\s+', ' ', s).strip()
    if len(s) <= n:
        return s
    s = s[:n]
    return s[:s.rfind(' ')].rstrip(' ,·:;') + '…'


def num(n):
    return format(n, ',')


# ───────────────────────── 페이지 ─────────────────────────
class Page:
    """html 한 장. path 는 nachschlagen/ 아래의 주소(묶음/이름.html)."""

    def __init__(self, path, h1, sub, app, desc, body, *, crumb=None, eyebrow='', lead='', act='', toc=None, css=(), main_id='', group='', lv='', og=None, short='', note=''):
        self.path, self.h1, self.sub, self.app, self.desc, self.body = path, h1, sub, app, desc, body
        self.crumb, self.eyebrow, self.lead, self.act, self.toc = crumb, eyebrow, lead, act, toc
        self.css, self.main_id, self.group, self.lv, self.og = css, main_id, group, lv, og
        self.short = short or h1                                  # 목록에 적는 이름
        self.note = note                                          # 목록에서 이름 옆에 적는 말
        self.ld = {}                                              # 구조화 데이터에 더할 것(듣기 자료의 음원 등)
        self.is_index = path.endswith('index.html')
        self.up = '../' * (path.count('/') + 1)                    # 이 페이지에서 저장소 맨 위까지
        self.url = SITE + 'nachschlagen/' + (path[:-len('index.html')] if self.is_index else path)

    @property
    def title(self):
        return '%s%s | %s' % (self.h1, ' · ' + self.sub if self.sub else '', self.app)


PAGES = []           # 만든 순서 그대로
CATS = []            # 묶음: dict(id, ko, de, h1, sub, app, desc, lead, go=[(주소, 글자)], pages=[…], intro_html)


def page(cat, name, *a, **k):
    p = Page('%s/%s.html' % (cat['id'], name), *a, crumb=cat, og=k.pop('og', None) or cat['id'], **k)
    if any(q.path == p.path for q in PAGES):
        raise SystemExit('주소가 겹칩니다: ' + p.path)
    PAGES.append(p)
    cat['pages'].append(p)
    return p


def cat(id, ko, de, h1, sub, app, desc, lead, go):
    c = dict(id=id, ko=ko, de=de, h1=h1, sub=sub, app=app, desc=desc, lead=lead, go=go, pages=[], intro='')
    CATS.append(c)
    return c


# ───────────────────────── 조각 ─────────────────────────
ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'


def de(s, tag='span', cls=''):
    return '<%s lang="de"%s>%s</%s>' % (tag, ' class="%s"' % cls if cls else '', s, tag)


def ex(d, k, cls=''):
    """독일어 예문과 해석 한 쌍. d 는 이미 html 이어도 됩니다(굵은 글씨)."""
    return '<div class="ns-ex%s"><p lang="de">%s</p><p>%s</p></div>' % (' ' + cls if cls else '', d, k)


def table(head, rows, cls='', de_cols=()):
    h = '<div class="ns-tw"><table class="ns-t%s">' % (' ' + cls if cls else '')
    if head:
        h += '<thead><tr>' + ''.join('<th scope="col">%s</th>' % x for x in head) + '</tr></thead>'
    h += '<tbody>'
    for r in rows:
        h += '<tr>' + ''.join('<td%s>%s</td>' % (' lang="de"' if i in de_cols else '', c) for i, c in enumerate(r)) + '</tr>'
    return h + '</tbody></table></div>'


def wrong(rows):
    """자주 틀리는 문장: [(틀린 문장, 바른 문장, 설명)]"""
    return '<ul class="ns-er">' + ''.join(
        '<li><p class="x" lang="de"><i aria-hidden="true">✕</i><s>%s</s></p><p class="o" lang="de"><i aria-hidden="true">✓</i>%s</p><p>%s</p></li>' % (a, b, c) for a, b, c in rows) + '</ul>'


def btn(href, text, ghost=False):
    return '<a class="ns-btn%s" href="%s">%s%s</a>' % (' is-ghost' if ghost else '', att(href), text, '' if ghost else ARROW)


def sec(id, title, body, cls=''):
    return '<section id="%s"%s><h2>%s</h2>%s</section>' % (id, ' class="%s"' % cls if cls else '', title, body)


def words(pairs, cols=2):
    """낱말과 뜻의 목록"""
    return '<dl class="ns-wl%s">' % (' c1' if cols == 1 else '') + ''.join('<div><dt lang="de">%s</dt><dd>%s</dd></div>' % p for p in pairs) + '</dl>'


def links(title, items, cls=''):
    """관련 페이지: [(주소, 이름, 덧붙이는 말)]"""
    if not items:
        return ''
    return '<nav class="ns-rel%s" aria-label="%s"><h2>%s</h2><ul>%s</ul></nav>' % (
        ' ' + cls if cls else '', att(plain(title)), title,
        ''.join('<li><a href="%s"><b>%s</b>%s</a></li>' % (att(h), t, '<span>%s</span>' % s if s else '') for h, t, s in items))


def nb(h):
    """「-en」 「ver-는」 이 붙임표에서 줄이 바뀌지 않게 묶습니다(글자만 있는 곳에서만)."""
    out, skip = [], 0
    for m in re.finditer(r'<(/?)([a-zA-Z0-9]+)[^>]*>|[^<]+', h):
        t = m.group(0)
        if t[0] == '<':
            if m.group(2) in ('svg', 'script', 'button', 'table'):
                skip += -1 if m.group(1) else 1
        elif not skip and '-' in t:
            t = re.sub(r', (?=[-̈¨])', ',\u00a0', t)                   # 「der Tag, -e」 의 복수 표시가 다음 줄로 떨어지지 않게
            t = re.sub(r'(?<![\w가-힣-])-[A-Za-zÄÖÜäöüß]+(?:-|[가-힣]+)?|[A-Za-zÄÖÜäöüß]+-[가-힣]+', r'<span class="nb">\g<0></span>', t)
        out.append(t)
    return ''.join(out)


def bold(s):
    """자료의 <b>…</b> 만 남기고 나머지는 글자로"""
    return re.sub(r'&lt;(/?)b&gt;', r'<\1b>', esc(s))


def toc_of(body):
    """h2 가 있는 section 의 차례"""
    return [(i, plain(re.sub(r'</?(?:span|b|strong)\b[^>]*>', '', t))) for i, t in re.findall(r'<section id="([^"]+)"[^>]*>\s*(?:<div class="sh">\s*<span class="sl">[^<]*</span>\s*)?<h2[^>]*>(.*?)</h2>', body, re.S)]


# ───────────────────────── 틀 ─────────────────────────
THEME = ("(function(){var K='soda-theme',d=document.documentElement,t='dark';try{var s=localStorage.getItem(K);if(s==='light'||s==='dark')t=s;"
         "else if(!localStorage.length&&!/(?:^|; )soda_vid=/.test(document.cookie||'')){if(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches)t='light';"
         "localStorage.setItem(K,t)}}catch(e){}d.setAttribute('data-theme',t);d.style.colorScheme=t})()")

ORG = {'@type': 'Organization', '@id': 'https://www.sophiadeutsch.com/#organization', 'name': 'Sophia Deutsch Akademie', 'alternateName': '소피아 독일어학원',
       'url': 'https://www.sophiadeutsch.com/', 'logo': {'@type': 'ImageObject', 'url': SITE + 'assets/icons/icon-512.png'},
       # 학원의 다른 채널: 검색엔진이 이 계정들과 학원을 같은 곳으로 알아보게 합니다(tools/seo.py 의 KANAL 과 같음)
       'sameAs': seo.KANAL}

# 학원 인스타그램 · 스레드: 모든 페이지의 글 끝에 놓는 두 칸(2026.12.27). 누른 수는 GoatCounter 에 sns/… 로 남습니다.
SNS = [('https://www.instagram.com/soda.sophiadeutsch/', '인스타그램', 'instagram', '독일어 표현과 독일 생활을 카드로 봅니다'),
       ('https://www.threads.com/@soda.sophiadeutsch', '스레드', 'threads', '짧은 글을 읽고 문제를 풉니다')]


def sns(p):
    a = '<a href="%s" target="_blank" rel="noopener" data-goatcounter-click="sns/%s" data-goatcounter-title="%s · 찾아보기"><b>%s</b><span>%s</span></a>'
    out = ''
    if p.path in texte.KARTEN:                                    # 같은 내용을 다룬 인스타그램 게시물
        u, t = texte.KARTEN[p.path]
        out = '<li class="is-all">' + a % (u, 'instagram/karte', '인스타그램 게시물', esc(t), '이 내용을 카드로 보기 · 인스타그램') + '</li>'
    out += ''.join('<li>' + a % (u, k + '/nachschlagen', n, n + ' <small>@soda.sophiadeutsch</small>', d) + '</li>' for u, n, k, d in SNS)
    return '<nav class="ns-rel ns-sns" aria-label="학원 인스타그램과 스레드(새 창)"><h2>매일 독일어 한 편</h2><ul>%s</ul></nav>' % out


def shell(p, V, dates):
    up = p.up
    crumbs = [('SODA Lehrwerk', SITE, up + '#inhalt')]
    if p.path != 'index.html':
        crumbs.append(('찾아보기', SITE + 'nachschlagen/', '../'))
    if p.crumb and not p.is_index:
        crumbs.append((p.crumb['ko'], SITE + 'nachschlagen/%s/' % p.crumb['id'], './'))
    og = SITE + 'nachschlagen/og/%s.jpg' % (p.og or 'index')
    graph = [{'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': u} for i, (n, u, _) in enumerate(crumbs + [(p.h1, p.url, '')])]}]
    if not p.is_index:
        art = {'@type': ['Article', 'LearningResource'], '@id': p.url + '#article', 'headline': p.h1 + (' · ' + p.sub if p.sub else ''), 'description': p.desc, 'inLanguage': 'ko',
               'mainEntityOfPage': p.url, 'image': og, 'datePublished': dates[0], 'dateModified': dates[1], 'author': ORG, 'publisher': ORG, 'isAccessibleForFree': True,
               'about': {'@type': 'Thing', 'name': '독일어'}, 'teaches': p.h1}
        if p.lv:
            art['educationalLevel'] = 'CEFR ' + p.lv
        art.update(p.ld)
        graph.append(art)
    else:
        graph.append({'@type': 'CollectionPage', '@id': p.url, 'name': p.h1, 'description': p.desc, 'inLanguage': 'ko', 'isPartOf': {'@type': 'WebSite', 'name': 'SODA Lehrwerk', 'url': SITE}, 'publisher': ORG})
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    toc = p.toc
    toc_html = ''
    if toc and len(toc) > 2:
        toc_html = '<nav class="ns-toc" aria-label="이 페이지의 내용"><b>이 페이지의 내용</b><ol>' + ''.join('<li><a href="#%s">%s</a></li>' % (att(i), esc(t)) for i, t in toc) + '</ol></nav>'
    bc = ''.join('<a href="%s">%s</a><i aria-hidden="true">/</i>' % (att(h), esc(n)) for n, _, h in crumbs[1:])
    css = ''.join('<link rel="stylesheet" href="%snachschlagen/%s?v=%s">\n' % (up, c, V[c]) for c in ('seite.css',) + tuple(p.css))
    head = '''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<script>%(theme)s</script>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<meta name="robots" content="max-image-preview:large">
<link rel="canonical" href="%(url)s">
<meta property="og:type" content="%(ogt)s">
<meta property="og:site_name" content="%(site)s">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(url)s">
<meta property="og:image" content="%(og)s">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FAFAF8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#14181E" media="(prefers-color-scheme: dark)">
<link rel="icon" type="image/png" href="%(up)sassets/icons/icon-192.png">
<link rel="apple-touch-icon" href="%(up)sassets/apple-touch-icon.png">
<link rel="stylesheet" href="%(up)sassets/pretendard.css">
<link rel="stylesheet" href="%(up)sassets/schrift/deutsch.css">
%(css)s<script type="application/ld+json">%(ld)s</script>
<script id="soda-analytics" data-goatcounter="https://sodadeutsch.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
<script id="soda-metricool" src="%(up)sassets/metricool.js" async></script>
<script id="soda-tabs-js" src="%(up)sassets/lern/tabs.js" async></script>
</head>
''' % dict(theme=THEME, title=att(p.title), desc=att(p.desc), url=p.url, ogt='website' if p.is_index else 'article', site=att(SITE_NAME), og=og, up=up, css=css, ld=ld)
    body = '''<body class="ns%(bcls)s">
<header class="ns-top"><a class="ns-brand" href="%(up)s#inhalt"><img src="%(up)sassets/logo.png" width="27" height="31" alt=""><b>SODA</b> Lehrwerk</a></header>
<div class="ns-page">
%(bcnav)s<header class="ns-hd">%(eb)s<h1>%(h1)s%(sub)s</h1>%(lead)s%(act)s</header>
%(toc)s</div>
<main%(mid)s class="ns-main">
%(body)s
%(sns)s
</main>
<footer class="ns-ft"><div>
<p><a href="https://www.sophiadeutsch.com/" rel="noopener">소피아 독일어학원</a>이 만들어 무료로 공개하는 독일어 학습 자료입니다.</p>
<ul><li><a href="%(up)s#inhalt">전체 목차</a></li><li><a href="%(up)snachschlagen/">찾아보기</a></li><li><a href="%(up)sgrammatik/">문법 교재</a></li><li><a href="%(up)svokalab/">단어장</a></li><li><a href="%(up)spdf/">PDF 교재</a></li><li><a href="%(up)s#modelltest">모의고사</a></li><li><a href="%(up)slernmethoden/">독일어 공부법</a></li></ul>
</div></footer>
<script src="%(up)snachschlagen/seite.js?v=%(js)s" data-up="%(up)s" defer></script>
</body>
</html>
''' % dict(bcls=' is-index' if p.is_index else '', up=up, js=V['seite.js'],
            bcnav='<nav class="ns-bc" aria-label="위치">%s</nav>\n' % bc if bc else '',
            eb='<p class="ns-eb">%s</p>' % p.eyebrow if p.eyebrow else '', h1=esc(p.h1),
            sub='<span>%s</span>' % esc(p.sub) if p.sub else '',
            lead='<div class="ns-ld">%s</div>' % nb(p.lead) if p.lead else '', act='<div class="ns-act">%s</div>' % p.act if p.act else '',
            toc=toc_html + '\n' if toc_html else '', mid=' id="%s"' % p.main_id if p.main_id else '', body=nb(p.body), sns=sns(p))
    return head + body


# ───────────────────────── 묶음 만들기 ─────────────────────────
sys.modules.setdefault('build', sys.modules[__name__])           # seiten.py 가 이 파일을 다시 실행하지 않고 같은 목록을 씀
import seiten                                                    # noqa: E402  (묶음마다의 내용은 seiten.py)


def index_page(c, D):
    """묶음의 목록"""
    groups, order = {}, []
    for p in c['pages']:
        if p.group not in groups:
            order.append(p.group)
        groups.setdefault(p.group, []).append(p)
    if c.get('body'):
        return Page(c['id'] + '/index.html', c['h1'], c['sub'], c['app'], c['desc'], c['body'], crumb=c, eyebrow=c['de'], lead='<p>%s</p>' % c['lead'],
                    act=''.join(btn('../../' + h, t, i > 0) for i, (h, t) in enumerate(c['go'])), og=c['id'], toc=c.get('toc'))
    body = c['intro']
    for g in order:
        items = ''.join('<li><a href="%s"><b>%s</b>%s</a></li>' % (att(os.path.basename(p.path)), p.short, '<span>%s</span>' % p.note if p.note else '') for p in groups[g])
        gid = 'g-' + (slug(plain(g)) or str(order.index(g) + 1))
        body += '<section id="%s"%s>%s<ul class="ns-li">%s</ul></section>' % (gid, '', '<h2>%s</h2>' % g if g else '', items)
    act = ''.join(btn('../../' + h, t, i > 0) for i, (h, t) in enumerate(c['go']))
    p = Page(c['id'] + '/index.html', c['h1'], c['sub'], c['app'], c['desc'], body, crumb=c, eyebrow=c['de'], lead='<p>%s</p>' % c['lead'], act=act, og=c['id'],
             toc=[('g-' + (slug(plain(g)) or str(order.index(g) + 1)), plain(g)) for g in order if g] if len(order) > 3 else None)
    return p


def root_index():
    body = ''
    for c in CATS:
        n = len(c['pages'])
        top = c.get('top') or c['pages'][:6]
        body += '<section id="%s" class="ns-cat"><h2><a href="%s/">%s</a></h2><p>%s</p><ul class="ns-chips">%s</ul><p class="ns-more"><a href="%s/">%s %s개 모두 보기</a></p></section>' % (
            c['id'], c['id'], c['ko'], c['lead'], ''.join('<li><a href="%s">%s</a></li>' % (att(p.path), p.short) for p in top), c['id'], c['ko'], num(n))
    return Page('index.html', '독일어 찾아보기', '알파벳 · 발음 · 문법 · 표현 · 단어 · 시험', 'SODA Nachschlagen A1–C1',
                '독일어 알파벳과 숫자, 발음, 문법 46과와 문법표, 전치사 80개, 동사 변화표, 상황별 회화 표현, 레벨별 단어, 듣기 · 독해 자료와 쓰기 예시, 시험 일정과 모의고사 PDF를 앱을 열지 않고 바로 찾아봅니다.',
                body, eyebrow='Nachschlagen', lead='<p>앱을 열지 않고 필요한 내용만 바로 찾아보는 곳입니다. 문법과 표현을 읽고 나면 같은 내용을 앱에서 문제로 연습할 수 있습니다.</p>', og='index',
                toc=[(c['id'], c['ko']) for c in CATS])


# ───────────────────────── 실행 ─────────────────────────
def assets():
    """seite.js · lektion.css 를 만들고, 파일마다 ?v= 값을 돌려줍니다."""
    import presence
    sig = presence.tag() if hasattr(presence, 'tag') else subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'presence.py'), '--print'], capture_output=True, text=True).stdout
    code = re.search(r'<script id="soda-presence">(.*)</script>', sig, re.S).group(1)
    js = rd('nachschlagen/tools/seite.src.js').rstrip('\n') + '\n/* 접속자 신호: tools/presence.py 의 SRC 와 같은 코드(build.py 가 옮겨 적음) */\n' + code + '\n'
    g = rd('grammatik/index.html')
    parts = []
    for i in ('sx-lesson-css', 'soda-dark', 'sx-phone-css'):
        m = re.search(r'<style id="%s">(.*?)</style>' % i, g, re.S)
        if not m:
            raise SystemExit('grammatik/index.html 에 스타일 %s 가 없습니다' % i)
        parts.append('/* %s */\n%s' % (i, m.group(1).strip()))
    css = '/* 문법 페이지의 모양. nachschlagen/tools/build.py 가 grammatik/index.html 의 스타일을 옮겨 적은 파일입니다. 직접 고치지 마세요. */\n' + '\n'.join(parts) + '\n' + rd('nachschlagen/tools/lektion.zusatz.css')
    out = {'seite.js': js, 'lektion.css': css}
    v = {k: hashlib.sha256(s.encode()).hexdigest()[:10] for k, s in out.items()}
    v['seite.css'] = hashlib.sha256(rd('nachschlagen/seite.css').encode()).hexdigest()[:10]
    return out, v


def main():
    check = '--check' in sys.argv
    only = None
    if '--only' in sys.argv:
        only = set(sys.argv[sys.argv.index('--only') + 1].split(','))
    r = subprocess.run(['node', os.path.join(HERE, 'dump.mjs')], capture_output=True)
    if r.returncode:
        raise SystemExit('자료를 읽지 못했습니다:\n' + r.stderr.decode()[-3000:])
    D = json.loads(r.stdout)
    files, V = assets()                                          # nachschlagen/ 아래의 파일 이름 → 내용
    seiten.alle(D, files, only)
    allp = [root_index()] + [index_page(c, D) for c in CATS] + PAGES
    seiten.verlinken(D)                                          # 다른 묶음의 페이지로 가는 링크를 채움
    if only is None:
        seiten.hand.wege_pruefen()                               # 손으로 쓴 글의 링크가 맞는지
    if '--ohne-ton' in sys.argv:                                 # 소리 단추가 나오지 않는 글(음성을 만들 때 씀)
        print('\n'.join(seiten.hand.OHNE))
        return

    reg = json.load(open(REG, encoding='utf-8')) if os.path.exists(REG) else {}
    new = {}
    for p in allp:
        # 내용이 바뀌었는지는 날짜와 ?v= 값을 뺀 글로 봅니다(모양만 바뀐 것은 고친 날로 세지 않음)
        h = hashlib.sha256('\n'.join([p.title, p.desc, p.lead, p.body]).encode()).hexdigest()[:16]
        old = reg.get(p.path)
        d = [old[0], old[1] if old[2] == h else TODAY, h] if old else [TODAY, TODAY, h]
        new[p.path] = d
        files[p.path] = shell(p, V, d)
    if only is None:
        files['tools/daten.json'] = '{\n' + ',\n'.join('%s: %s' % (json.dumps(k), json.dumps(new[k])) for k in sorted(new)) + '\n}\n'

    diff = []
    for k, s in files.items():
        full = os.path.join(NS, k)
        b = s if isinstance(s, bytes) else s.encode()
        old = open(full, 'rb').read() if os.path.exists(full) else None
        if old != b:
            diff.append(k)
            if not check:
                os.makedirs(os.path.dirname(full), exist_ok=True)
                with open(full, 'wb') as f:
                    f.write(b)
    # 자료에서 없어진 페이지와 그림
    if only is None:
        for base, _, fs in os.walk(NS):
            rel = os.path.relpath(base, NS)
            if rel.split(os.sep)[0] in ('tools', 'og'):
                continue
            for fn in fs:
                k = os.path.normpath(os.path.join(rel, fn)).replace(os.sep, '/')
                if (k.endswith('.html') or k.startswith('img/')) and k not in files:
                    diff.append('-' + k)
                    if not check:
                        os.remove(os.path.join(base, fn))
    size = sum(len(s if isinstance(s, bytes) else s.encode()) for s in files.values())
    print('찾아보기: 묶음 %d개, 페이지 %d장, %.1f MB, 바뀐 파일 %d개' % (len(CATS), len(allp), size / 1e6, len(diff)))
    for c in CATS:
        print('  %-14s %4d장  %s' % (c['id'], len(c['pages']), c['h1']))
    long = [(len(p.title), p.title) for p in allp if len(p.title) > 78]
    if long:
        print('  제목이 긴 페이지 %d장, 가장 긴 것: %s' % (len(long), max(long)[1]))
    if check:
        if diff:
            print('다시 만들어야 하는 파일:', ', '.join(diff[:12]), '…' if len(diff) > 12 else '')
            raise SystemExit(1)
        return
    if only is None:
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'seo.py')], check=True)


if __name__ == '__main__':
    main()
