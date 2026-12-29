"""찾아보기의 묶음마다 어떤 페이지를 만들고 무엇을 적는지. build.py 가 부릅니다(혼자 실행하지 않습니다).

묶음을 더하려면 아래에 함수를 하나 만들어 ALLE 에 적습니다. 함수는 cat() 으로 묶음을, page() 로 페이지를 더합니다.
내용은 모두 앱의 자료(D, dump.mjs)와 문법 과(grammatik/lessons)에서 읽습니다. 손으로 쓰는 제목과 설명은 texte.py 에 있습니다.
"""
import base64
import hashlib
import importlib.util
import json
import os
import re
import struct
import subprocess
from urllib.parse import quote

import texte
import build as B
from build import att, bold, btn, cat, clip, esc, ex, links, num, page, plain, rd, sec, slug, table, words, wrong, toc_of

UP = '../../'                                                    # 묶음 안의 페이지에서 저장소 맨 위까지
KA = 'ausdruecke/#/'                                             # 표현 카드의 묶음 · 갈래 주소(#/msg/1.4 …)
VK = 'vokalab/#'                                                 # Vokalab 의 결합 표현 주소(#verben, #nomen, #verben/tabelle)
LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
FIND = {}                                                        # 다른 묶음에서 찾아 쓰는 페이지: ('praep','auf') → Page


def rel(p):
    """묶음 안의 페이지에서 다른 페이지로 가는 주소"""
    return '../' + p.path


def go(title, text, buttons):
    return '<div class="ns-go"><h2>%s</h2><p>%s</p><div class="ns-act">%s</div></div>' % (title, text, buttons)


def ps(*texts):
    return ''.join('<p>%s</p>' % t for t in texts if t)


def paar(s):
    """「sich freuen auf + Akk.」 의 끝이 갈라지지 않게"""
    return re.sub(r' (\w+) \+ (Akk|Dat|Gen)\.', '\u00a0\\1\u00a0+\u00a0\\2.', esc(s))


def beispiele(d, k):
    """「A. / B.」 처럼 한 칸에 둘 이상 적힌 예문은 한 쌍씩 나눕니다."""
    a, b = [x.strip() for x in re.split(r'\s+/\s+', d)], [x.strip() for x in re.split(r'\s+/\s+', k)]
    if len(a) == len(b):
        return ''.join(ex(esc(x), esc(y)) for x, y in zip(a, b))
    return ex(esc(d), esc(k))


def josa(w, a, b):
    """받침이 있으면 a, 없으면 b (을/를, 은/는, 과/와). 독일어 낱말은 끝소리가 n · m · l 이면 받침이 있는 것으로 봅니다(von과, auf와)."""
    x = re.sub(r'[^가-힣A-Za-zÄÖÜäöüß]', '', plain(w))[-1:]
    c = ord(x) - 0xAC00 if x else 0
    return a if (0 <= c < 11172 and c % 28) or x in 'nml' and x else b


# ───────────────────────── 소리 ─────────────────────────
LAUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>'
_GIT = set()


def gibt(path):
    """저장소에 있는 파일인지. 음성과 그림을 내려받지 않은 복제(sparse)에서도 알 수 있게 git 의 목록을 함께 봅니다."""
    if not _GIT:
        _GIT.update(subprocess.run(['git', '-C', B.ROOT, 'ls-files', '-z'], capture_output=True).stdout.decode().split('\0'))
    return path in _GIT or os.path.exists(os.path.join(B.ROOT, path))


def inhalt(path):
    """파일의 내용. 내려받지 않은 그림은 git 에서 읽습니다(그냥 건너뛰면 페이지에서 그림이 빠집니다)."""
    voll = os.path.join(B.ROOT, path)
    if os.path.exists(voll):
        return open(voll, 'rb').read()
    return subprocess.run(['git', '-C', B.ROOT, 'show', 'HEAD:' + path], capture_output=True, check=True).stdout


def mp3(path):
    if not gibt(path):
        raise SystemExit('음성이 없습니다: ' + path)
    return UP + quote(path)


def ton(path, text):
    """누르면 들려주는 동그란 단추"""
    return '<button type="button" class="ns-ton" data-ton="%s" aria-label="%s 듣기">%s</button>' % (att(mp3(path)), att(plain(text)), LAUT)


def sag(text):
    """녹음이 없는 말에 붙이는 같은 모양의 단추. 기기에 들어 있는 독일어 음성으로 읽습니다(seite.src.js). 그런 음성을 쓸 수 없는 브라우저에서는 숨습니다."""
    t = att(plain(text))
    return '<button type="button" class="ns-ton" data-sag="%s" aria-label="%s 듣기">%s</button>' % (t, t, LAUT)


def pdfliste(satz, *files):
    """목록 페이지 맨 앞의 「PDF로 받기」. 이름 · 쪽수 · 누른 수의 이름은 PDF 페이지(pdf/index.html)에서 읽습니다."""
    s, li = rd('pdf/index.html'), ''
    for f in files:
        m = re.search(r'<a class="pd-\w+" href="\.\./%s[^"]*" download="([^"]*)" aria-label="(.*?) PDF 받기, ([\d,]+)쪽, [^"]*" data-goatcounter-click="([^"]*)" data-goatcounter-title="([^"]*)"' % re.escape(f), s)
        if not m:
            raise SystemExit('pdf/index.html 에 없는 PDF: ' + f)
        li += '<li><a href="%s" download="%s" data-goatcounter-click="%s" data-goatcounter-title="%s">%s <small>%s쪽</small></a></li>' % ((UP + f,) + tuple(m.group(i) for i in (1, 4, 5, 2, 3)))
    return '<section id="pdf"><h2>PDF로 받기</h2><p>%s</p><ul class="ns-chips">%s</ul></section>' % (satz, li)


def tonliste(rows, cls=''):
    """소리가 붙은 낱말 · 문장 목록: [(음성 경로, 독일어 html, 뜻)]"""
    return '<ul class="ns-tl%s">%s</ul>' % (' ' + cls if cls else '', ''.join(
        '<li>%s<div><p lang="de">%s</p><p>%s</p></div></li>' % (ton(a, d), d, k) for a, d, k in rows))


# ───────────────────────── html 다루기(문법 과) ─────────────────────────
def end_of(h, i):
    """h[i] 에서 시작하는 요소가 끝나는 자리"""
    tag = re.match(r'<([a-zA-Z0-9]+)', h[i:]).group(1)
    depth = 0
    for t in re.finditer(r'<(/?)%s\b[^>]*?(/?)>' % tag, h[i:]):
        if t.group(1):
            depth -= 1
        elif not t.group(2):
            depth += 1
        if depth == 0:
            return i + t.end()
    raise ValueError('닫히지 않은 요소: ' + h[i:i + 80])


def spans(h, cls):
    """class 에 cls 가 든 요소의 (시작, 끝)"""
    out, pos = [], 0
    rx = re.compile(r'<[a-zA-Z0-9]+\b[^>]*\bclass="(?:[^"]*\s)?%s(?:\s[^"]*)?"[^>]*>' % re.escape(cls))
    while True:
        m = rx.search(h, pos)
        if not m:
            return out
        e = end_of(h, m.start())
        out.append((m.start(), e))
        pos = e


def cut(h, cls):
    for a, b in reversed(spans(h, cls)):
        h = h[:a] + h[b:]
    return h


def inner(h, cls):
    a, b = spans(h, cls)[0]
    s = h[a:b]
    return s[s.index('>') + 1:s.rindex('</')]


def webp_size(b):
    """webp 그림의 폭과 높이"""
    k = b[12:16]
    if k == b'VP8X':
        return 1 + int.from_bytes(b[24:27], 'little'), 1 + int.from_bytes(b[27:30], 'little')
    if k == b'VP8L':
        n = int.from_bytes(b[21:25], 'little')
        return (n & 0x3FFF) + 1, ((n >> 14) & 0x3FFF) + 1
    return struct.unpack('<HH', b[26:30])[0] & 0x3FFF, struct.unpack('<HH', b[26:30])[1] & 0x3FFF


def bilder(h, files):
    """과 안에 글자로 들어 있는 그림(data:)을 파일로 꺼냅니다."""
    def one(m):
        raw = base64.b64decode(m.group(2))
        name = 'img/%s.%s' % (hashlib.sha256(raw).hexdigest()[:12], {'jpeg': 'jpg'}.get(m.group(1), m.group(1)))
        files[name] = raw
        return 'src="../' + name + '"'
    h = re.sub(r'src="data:image/(\w+);base64,([^"]+)"', one, h)
    return h.replace('src="%%A1%%"', 'src="%sgrammatik/assets/image-1.webp"' % UP).replace(' decoding="async"', ' loading="lazy" decoding="async"')


def tabellen_klasse(h):
    """표의 칸이 모두 짧으면 줄을 바꾸지 않고(t-nw), 긴 칸이 있으면 그 칸만 바꿉니다(t-wr)."""
    def one(m):
        t = m.group(0)
        cells = [plain(re.sub(r'<br\s*/?>', '\n', c)) for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', t, re.S)]
        longest = max((len(c) for c in cells), default=0)
        rows = re.findall(r'<tr[^>]*>(.*?)</tr>', t, re.S)
        width = max((sum(len(plain(c)) for c in re.findall(r'<t[dh][^>]*>(.*?)</t[dh]>', r, re.S)) for r in rows), default=0)
        c = 't-nw' if longest <= 22 and width <= 30 else 't-nw t-nm' if longest <= 22 and width <= 46 else 't-wr'
        if c == 't-wr':
            t = re.sub(r'<td(?![^>]*class=)([^>]*)>(?=((?:(?!</td>).)*)</td>)', lambda k: '<td class="lg"%s>' % k.group(1) if len(plain(k.group(2))) > 26 else k.group(0), t, flags=re.S)
        head = re.match(r'<table([^>]*)>', t).group(1)
        k = re.search(r'class="([^"]*)"', head)
        new = head.replace(k.group(0), 'class="%s %s"' % (k.group(1), c)) if k else head + ' class="%s"' % c
        return '<table%s>' % new + t[t.index('>') + 1:]
    return re.sub(r'<table\b.*?</table>', one, h, flags=re.S)


def lx_refs(h, own):
    """글 속의 「14과」를 그 과의 페이지로 잇습니다(문제의 선지 · 제목 · 그림 · 이미 링크인 곳은 빼고)."""
    out, pos, skip = [], 0, 0
    for m in re.finditer(r'<(/?)([a-zA-Z0-9]+)([^>]*)>|[^<]+', h):
        t = m.group(0)
        if t[0] == '<':
            if m.group(2) in ('a', 'button', 'svg', 'h2', 'h3', 'th') and not m.group(3).endswith('/'):
                skip += -1 if m.group(1) else 1
        elif not skip:
            t = re.sub(r'(?<![\d–·\-.])(\d{1,2})과(?=[^가-힣]|에서|의|를|와|부터|까지|$)', lambda k: ref(k.group(1), own) or k.group(0), t)
        out.append(t)
    return ''.join(out)


def ref(n, own):
    n = '%02d' % int(n)
    if n == own or n not in texte.GRAMMATIK:
        return ''
    return '<a class="lx-ref" href="%s%s.html">%d과</a>' % ('' if own else '../grammatik/', texte.GRAMMATIK[n][0], int(n))


# ───────────────────────── 문법 ─────────────────────────
def app_daten():
    g = rd('grammatik/index.html')

    def js(i):
        return json.loads(re.search(r'<script[^>]*id="%s"[^>]*>(.*?)</script>' % i, g, re.S).group(1))
    meta, ux, c1, lk, pdf = js('sx-meta'), js('sx-ux'), js('sx-c1'), js('sx-links'), js('sx-pdf')
    L = {m['n']: m for m in meta + c1['lessons']}
    U = {u['n']: u for u in ux + c1['ux']}
    return L, U, lk, pdf


def grammatik(D, files):
    L, U, lk, pdf = app_daten()
    c = cat('grammatik', '문법', 'Grammatik', '독일어 문법 총정리', 'A1부터 C1까지 46과와 PDF', 'SODA Syntalab A1–C1',
            '독일어 문법을 A1부터 C1까지 46과로 총정리했습니다. 관사와 격변화, 동사변화, 어순, 전치사, 접속사, 형용사 어미, 관계문, 접속법, 수동태를 표와 예문, 문제로 배우고 교재와 연습 PDF를 무료로 받습니다.',
            '독일어 문법을 처음부터 차례로 읽거나 필요한 과만 골라 봅니다. 과마다 표와 예문, 바로 푸는 문제가 있습니다.',
            [('grammatik/', '문법 교재 앱 열기'), ('pdf/', 'PDF로 내려받기')])
    c['intro'] = pdfliste('아래 46과를 책으로 묶은 PDF입니다. 로그인하지 않아도 받을 수 있고, 한 과만 받으려면 그 과의 페이지에서 PDF 단추를 누르세요.', 'grammatik-pdf/syntalab.pdf', 'grammatik-pdf/uebungen.pdf', 'grammatik-pdf/syntalab-c1.pdf', 'grammatik-pdf/uebungen-c1.pdf')
    c['top'] = []
    for n in sorted(texte.GRAMMATIK):
        s, h1, sub, desc = texte.GRAMMATIK[n]
        m, u = L[n], U[n]
        h = json.loads(rd('grammatik/lessons/L%s.json' % n))
        head = h[slice(*spans(h, 'lk-hd')[0])]
        goals = re.findall(r'<div class="x-goal">(.*?)</div>', head, re.S)
        intro = inner(cut(cut(head, 'x-goals'), 'gt-tip'), 'lk-intro')
        body = h[h.index('<section id="sec-A"'):h.index('<section id="solutions"')]
        body = lx(body, files, n)
        lead = ps(*[re.sub(r'</?span[^>]*>', '', x).strip() for x in re.split(r'<br\s*/?>', intro) if plain(x)])
        if goals:
            lead += '<ul>%s</ul>' % ''.join('<li>%s</li>' % g for g in goals)
        b = [btn(UP + 'grammatik/#/L' + n, '이 과 문제 %d개 풀기' % u['q'])]
        for i, (fid, name) in enumerate(lk.get(n, {}).get('ft', [])[:2]):
            b.append(btn(UP + 'formentrainer/#/d/' + fid, '변화 훈련: ' + name, True))
        if lk.get(n, {}).get('fk'):
            b.append(btn(UP + 'fehlerklinik/#/L/' + n, '틀린 문장 %d개 고치기' % lk[n]['fk'], True))
        if lk.get(n, {}).get('sw'):
            b.append(btn(UP + 'satzwerkstatt/#/L/' + n, '문장 만들기', True))
        body += go('이 과 연습하기', '배운 내용을 문제로 바로 확인해 보세요. 로그인하지 않아도 무료로 풀 수 있습니다.', ''.join(b))
        toc = toc_of(body)
        toc.append(('summary', '이 과 정리'))
        p = page(c, s, h1, sub, 'SODA Syntalab ' + u['level'], desc, body, eyebrow='%s · %s' % (u['level'], esc(m['de'])), lead=lead,
                 act=btn(UP + 'grammatik/#/L' + n, '이 과 문제 풀기') + btn(UP + pdf['dir'].replace('../', '') + pdf['parts']['L' + n]['f'], 'PDF로 저장하기', True),
                 toc=toc, css=('lektion.css',), main_id='lx-main', group=u['level'] + ' 문법', lv=u['level'], short=esc(h1.replace('독일어 ', '')), note=esc(sub))
        FIND['gram', n] = p
    c['pages'].sort(key=lambda p: LEVELS.index(p.lv))
    c['top'] = [FIND['gram', n] for n in ('03', '05', '12', '15', '23', '20', '30', '31')]


def lx(body, files, n):
    """문법 과의 글을 페이지에 맞게: 낱말 풀이 창을 빼고, 그림을 파일로, 「14과」를 링크로"""
    body = cut(body, 'gt-tip')
    body = re.sub(r'<span class="gt"[^>]*>([^<]*)</span>', r'\1', body)
    if 'class="gt"' in body:
        raise SystemExit('문법 %s: 낱말 풀이가 남았습니다' % n)
    body = bilder(body, files)
    body = body.replace('href="../vokalab/', 'href="%svokalab/' % UP)
    body = re.sub(r'다음 ⏭ (\d+)과', r'다음: \1과', body)
    body = tabellen_klasse(lx_refs(body, n))
    body = re.sub(r'<div class="qg([^"]*)">(.*?)</div>', wahl, body, flags=re.S)
    if '%%' in body or 'data:image' in body:
        raise SystemExit('문법 %s: 바꾸지 못한 자리가 남았습니다' % n)
    return body.strip()


def wahl(m):
    """문제의 선지: 짧으면 한 줄에 둘(q2) 또는 넷(q4)을 놓아 화면에 문제가 여럿 보이게 합니다."""
    n = max(len(re.sub(r'^[a-e]\)\s*', '', plain(x))) for x in re.findall(r'<button[^>]*>(.*?)</button>', m.group(2), re.S))
    return '<div class="qg%s%s">%s</div>' % (m.group(1), ' q4' if n <= 9 else ' q2' if n <= 17 else '', m.group(2))


def tabellen(D, files):
    c = cat('tabellen', '문법표', 'Tabellen', '독일어 문법표 모음', '격변화 · 동사변화 · 형용사 어미 PDF', 'SODA Syntalab A1–C1',
            '독일어 격변화 표, 동사변화표, 형용사 어미변화 표, 관사 표, 대명사 표, 전치사 표, 접속사 표를 주제별로 한 페이지씩 모았습니다. 모든 표를 담은 암기 노트 PDF도 무료로 받을 수 있습니다.',
            '외워 두어야 할 변화표와 목록만 주제별로 모았습니다. 설명이 필요하면 표 아래의 링크로 그 과를 엽니다.',
            [('grammatik/#/anhang', '암기 노트 앱 열기'), ('pdf/', 'PDF로 내려받기')])
    c['intro'] = pdfliste('아래 표를 모두 담은 인쇄용 PDF입니다. 로그인하지 않아도 받을 수 있습니다.', 'grammatik-pdf/syntalab-anhang.pdf')
    h = json.loads(rd('grammatik/lessons/anhang.json'))
    for i, (s, h1, sub, desc) in enumerate(texte.TABELLEN):
        a = h.index('<section id="ax-%d">' % (i + 1))
        x = h[a:end_of(h, a)]
        x = x[x.index('</h2></div>') + len('</h2></div>'):x.rindex('</section>')]
        x = lx(cut(x, 'ax-up'), files, '')
        parts = re.split(r'(?=<h3\b)', x)
        body, toc = '', []
        if parts[0].strip():
            body += '<section id="t0">%s</section>' % parts[0]
        for k, t in enumerate(parts[1:]):
            m = re.match(r'<h3[^>]*>(.*?)</h3>', t, re.S)
            src = re.search(r'<a class="ax-src" href="#/L(\d\d)"[^>]*>.*?</a>', m.group(1), re.S)
            name = re.sub(r'<a class="ax-src".*?</a>', '', m.group(1), flags=re.S).strip()
            tid = 't%d' % (k + 1)
            more = ''
            if src and ('gram', src.group(1)) in FIND:
                q = FIND['gram', src.group(1)]
                more = '<p class="ns-more"><a href="%s">%s 설명 보기</a></p>' % (rel(q), esc(q.h1.replace('독일어 ', '')))
            body += '<section id="%s"><h2>%s</h2>%s%s</section>' % (tid, name, t[m.end():], more)
            toc.append((tid, plain(name)))
        body += go('표를 외웠는지 확인하기', '변화 훈련에서 문장 속 빈칸을 채우며 외운 표를 확인합니다. 틀린 칸은 다시 나옵니다.',
                   btn(UP + 'formentrainer/', '변화 훈련 시작하기') + btn(UP + 'grammatik-pdf/syntalab-anhang.pdf' if gibt('grammatik-pdf/syntalab-anhang.pdf') else UP + 'pdf/', 'PDF로 저장하기', True))
        FIND['tab', s] = page(c, s, h1, sub, 'SODA Syntalab', desc, body, eyebrow='Tabellen', lead='<p>%s</p>' % esc(desc), toc=toc, css=('lektion.css',), main_id='lx-main', lv='', short=esc(h1.replace(' 총정리', '').replace('독일어 ', '')), note=esc(sub))


# ───────────────────────── 전치사 ─────────────────────────
KASUS = {'3격 · 4격': '3격 · 4격 전치사', '3격': '3격 전치사', '4격': '4격 전치사', '2격': '2격 전치사', '2격 · 3격': '2격 전치사', '관사 없음': '관사 없이 쓰는 전치사', '자리에 따라 다름': '3격 · 4격 전치사'}
KASUS_ORD = ['3격 · 4격 전치사', '3격 전치사', '4격 전치사', '2격 전치사', '앞뒤로 나눠 쓰는 전치사', '관사 없이 쓰는 전치사']


def vmp_nach(D):
    """동사 + 전치사 결합을 전치사별로: {전치사: [(레벨, 결합, 뜻, 예문, 해석, 의문사)]}"""
    out = {}
    for lv, rows in D['vmp'].items():
        for r in rows:
            m = re.search(r'\b([a-zäöüß]+) \+ (Akk|Dat|Gen)\.', r[0])
            out.setdefault(m.group(1) if m else 'andere', []).append((lv, *r))
    return out


def praepositionen(D, files):
    X = D['praep']
    c = cat('praepositionen', '전치사', 'Präpositionen', '독일어 전치사 정리', '80개의 뜻과 격', 'SODA Präpositionen',
            '독일어 전치사 80개의 뜻과 격을 하나씩 정리했습니다. 3격 · 4격 · 2격 전치사로 나누고, 속뜻을 그림으로 보여 주고, 헷갈리는 전치사와 자주 틀리는 문장을 예문으로 견줍니다.',
            '전치사마다 속뜻 하나를 그림으로 보고, 거기에서 여러 뜻이 어떻게 갈라지는지 예문으로 읽습니다.',
            [('praepositionen/', '전치사 앱 열기'), (VK + 'verben', '동사 + 전치사 외우기')])
    V = vmp_nach(D)
    keys = {(e.get('k') or e['p']): e for e in X['P']}
    for k, e in keys.items():
        p = e['p']
        first = p.split(' · ')[0]
        grp = '앞뒤로 나눠 쓰는 전치사' if '...' in p else KASUS[e['c']]
        det = X['DETAIL'].get(k) or [[a, t] + next(([s[1], s[2]] for s in e['s'] if s[0] == a), []) for a, t in e['st']]
        body = '<section id="kern"><h2>%s의 속뜻</h2><div class="ns-key">%s<p>%s</p></div></section>' % (esc(p), X['svg'][k].replace('<svg ', '<svg role="img" aria-label="%s" ' % att('전치사 %s의 뜻을 나타낸 그림' % p), 1).replace('id="ah"', 'id="ah-%s"' % slug(k)).replace('url(#ah)', 'url(#ah-%s)' % slug(k)), esc(e['core']))
        body += sec('bedeutung', '%s의 뜻 한눈에 보기' % esc(p), table(['갈래', '뜻', '표현'], [[esc(a), esc(b), esc(d)] for a, b, d in e['map']], 'k1 st', (2,)))
        st = ''
        for row in det:
            st += '<li><b>%s</b><p>%s</p>%s</li>' % (esc(row[0]), esc(row[1]), beispiele(row[2], row[3]) if len(row) > 3 and row[2] else '')
        body += sec('beispiele', '쓰임과 예문', '<ol class="ns-st">%s</ol>' % st)
        if e.get('form'):
            body += sec('kasus', '격과 형태', '<ul class="ns-ul">%s</ul>' % ''.join('<li>%s</li>' % esc(x) for x in e['form']))
        comp = ''
        if e.get('vs'):
            comp += table(['비교', '기준', '예문'], [[esc(a), esc(b), esc(d).replace(' · ', '<br>')] for a, b, d in e['vs']], 'k1 st', (2,))
        for q in X['PAIRS']:
            if any(i[0] == p or i[0] == k for i in q['items']):
                comp += '<h3>%s</h3><div class="ns-box">%s</div>' % (esc(q['t']), ''.join(
                    '<div class="ns-ex"><p lang="de"><b>%s</b> · %s</p><p>%s · %s</p></div>' % (esc(i[0]), esc(i[3]), esc(i[2]), esc(i[4])) for i in q['items']))
        if comp:
            body += sec('vergleich', '헷갈리는 전치사와 비교', comp)
        vs = V.get(first, []) if '...' not in p else []
        if len(vs) >= 3:
            body += sec('verben', '%s%s 함께 쓰는 동사' % (esc(first), josa(first, '과', '와')), words([(paar(r[1]), esc(r[2])) for r in vs[:16]]))
        if e.get('err'):
            body += sec('fehler', '자주 틀리는 문장', wrong([[esc(x) for x in r] for r in e['err']]))
        body += go('전치사 연습하기', '80개 전치사를 비교하고 퀴즈로 확인합니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + 'praepositionen/', '전치사 앱에서 퀴즈 풀기') + btn(UP + 'grammatik/#/L14', '문법 교재에서 전치사 배우기', True))
        cc = e['c'] if e['c'] in ('관사 없음', '자리에 따라 다름') else e['c'] + ' 지배'
        fields = []
        for a in e['map']:
            if a[0] not in fields:
                fields.append(a[0])
        other = ' · '.join(dict.fromkeys(re.sub(r'\s*\(.*?\)', '', v[0]) for v in (e.get('vs') or [])[:3]))
        desc = '독일어 전치사 %s의 뜻과 격(%s). 속뜻은 「%s」입니다. %s 쓰임을 예문으로 설명하고, %s자주 틀리는 문장을 정리했습니다.' % (
            p, e['c'], e['core'], ' · '.join(fields[:4]), '%s%s의 차이와 ' % (other, josa(other, '과', '와')) if other else '')
        q = page(c, slug(k), '독일어 전치사 ' + p, '뜻과 격, 예문', 'SODA Präpositionen ' + e['lv'], clip(desc, 158), body, eyebrow='%s · %s' % (e['lv'], cc),
                 lead='<p>%s</p>' % esc(e['t']), toc=toc_of(body), group=grp, lv=e['lv'], short='<span lang="de">%s</span>' % esc(p), note=esc(e['core']))
        FIND['praep', p] = FIND['praep', k] = q
        q.vmp = vs
    c['pages'].sort(key=lambda q: KASUS_ORD.index(q.group))
    c['top'] = [FIND['praep', k] for k in ('an', 'auf', 'in', 'zu', 'nach', 'bei', 'mit', 'von', 'für', 'um')]


# ───────────────────────── 전철 ─────────────────────────
PF_GRP = {'sep1': '분리전철: 전치사에서 온 것', 'sep2': '분리전철: 부사와 낱말에서 온 것', 'ins': '비분리전철', 'dual': '분리도 비분리도 되는 전철', 'nom': '명사와 형용사 앞에 붙는 조각'}
PF_SUB = {'sep1': '분리동사 뜻과 예문', 'sep2': '분리동사 뜻과 예문', 'ins': '비분리동사 뜻과 예문', 'dual': '분리와 비분리의 차이', 'nom': '뜻과 단어 목록'}


def wl(s):
    return [tuple(x.split('=', 1)) for x in s.split('|') if '=' in x]


def vorsilben(D, files):
    X = D['praefixe']
    c = cat('vorsilben', '전철', 'Präfixe', '독일어 전철(접두사) 정리', '분리동사와 비분리동사', 'SODA Präfixe',
            '독일어 전철(접두사) ab-, an-, auf-, be-, ver-, um- 등 47항목의 뜻을 정리했습니다. 분리동사와 비분리동사의 구별, 전철마다 갈라지는 뜻과 동사 목록, 예문, 자주 틀리는 문장이 있습니다.',
            '전철의 뜻을 알면 처음 보는 동사의 뜻도 짐작할 수 있습니다. 전철마다 뜻의 갈래와 동사를 묶어 보여 줍니다.',
            [('praefixe/', '전철 앱 열기'), ('grammatik/#/L11', '분리동사 문법 배우기')])
    for e in X['P']:
        p, g = e['p'], e['g']
        img = 'praefixe/img/k/%s.webp' % e['k']
        pic = ''
        if gibt(img):
            w, hh = webp_size(inhalt(img))
            pic = '<img src="%s%s" alt="%s" width="%d" height="%d" decoding="async">' % (UP, img, att('전철 %s의 뜻을 나타낸 그림' % p), w, hh)
        body = '<section id="kern"><h2>%s의 기본 뜻</h2><div class="ns-key">%s<p>%s<small>%s</small></p></div></section>' % (esc(p), pic, esc(e['core']), esc(e['src']))
        if e.get('mv'):
            body += sec('trennung', '문장에서의 모양', table(['갈래', '동사', '예문', '과거분사', 'zu 부정형'], [[esc(a), esc(b), esc(d), esc(f), esc(z)] for a, b, d, f, z in e['mv']], 'k1 st', (1, 2, 3, 4)))
        t = ''
        for s in e['s']:
            t += '<h3>%s%s</h3><p>%s</p>%s<div class="ns-box">%s</div>' % (esc(s['n']), '<span class="ns-lv">%s</span>' % esc(s['ty']) if s.get('ty') else '', esc(s['d']), words([(esc(a), esc(b)) for a, b in wl(s['v'])]), ''.join(ex(esc(a), esc(b)) for a, b in s['e']))
        body += sec('bedeutung', '%s의 뜻 %s' % (esc(p), '%d가지' % len(e['s'])), t)
        if e.get('dp'):
            body += sec('paare', '모양은 같고 뜻이 다른 동사', ''.join('<h3 lang="de">%s</h3><div class="ns-box">%s</div>' % (esc(v), ''.join('<div class="ns-ex"><p lang="de">%s<span class="ns-lv">%s</span></p><p>%s</p></div>' % (esc(r[1]), esc(r[0]), esc(r[2])) for r in rs)) for v, *rs in e['dp']))
        if e.get('vs'):
            body += sec('vergleich', '비슷한 전철과 비교', ''.join('<h3>%s%s 비교</h3><p>%s</p><div class="ns-box">%s</div>' % (esc(a), josa(a, '과', '와'), esc(b), ex(esc(d), esc(k))) for a, b, d, k in e['vs']))
        if e.get('form'):
            body += sec('form', '알아 둘 점', '<ul class="ns-ul">%s</ul>' % ''.join('<li>%s</li>' % esc(x) for x in e['form']))
        if e.get('err'):
            body += sec('fehler', '자주 틀리는 문장', wrong([[esc(x) for x in r] for r in e['err']]))
        if e.get('nom'):
            body += sec('nomen', '같은 뜻으로 만든 명사', words([(esc(a), esc(b)) for a, b in wl(e['nom'])]))
        body += go('전철 연습하기', '그림과 퀴즈로 전철의 뜻을 익힙니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + 'praefixe/#p/' + e['k'], '%s 앱에서 보기' % esc(p)) + btn(UP + 'grammatik/#/L11', '분리동사 문법 배우기', True))
        ws = [a for s in e['s'] for a, _ in wl(s['v'])]
        kind = {'sep1': '분리전철', 'sep2': '분리전철', 'ins': '비분리전철', 'dual': '분리 · 비분리 전철', 'nom': '접두어'}[g]
        short = {'hinher': 'hinein-, heraus-', 'rest': 'dar-, voraus-, zurecht-', 'wort': 'teil-, statt-, fern-', 'fremd': 're-, de-, in-', 'haupt': 'Haupt-, Neben-', 'nichtfehl': 'Nicht-, Fehl-', 'stark': 'Riesen-, tod-, blitz-', 'fremdN': 'anti-, ex-, inter-'}.get(e['k'], p)
        desc = '독일어 %s %s의 뜻 %d가지를 동사 목록과 예문으로 정리했습니다. %s처럼 자주 쓰는 낱말과 비슷한 전철과의 차이, 자주 틀리는 문장이 있습니다.' % (kind, short, len(e['s']), ', '.join(ws[:4]))
        ty = {'sep1': '분리됩니다', 'sep2': '분리됩니다', 'ins': '분리되지 않습니다', 'dual': '분리될 때도 있고 분리되지 않을 때도 있습니다'}.get(g)
        lead = ps(esc(e['t']))
        FIND['pf', e['k']] = page(c, {'fremdN': 'fremd-nomen'}.get(e['k'], slug(e['k'])), '독일어 전철 ' + short, PF_SUB[g], 'SODA Präfixe ' + e['lv'], clip(desc, 158), body,
                                  eyebrow='%s · %s' % (e['lv'], kind), lead=lead, toc=toc_of(body), group=PF_GRP[g], lv=e['lv'], short='<span lang="de">%s</span>' % esc(short), note=esc(e['core']))
    c['top'] = [FIND['pf', k] for k in ('ab', 'an', 'auf', 'aus', 'be', 'ent', 'er', 'ver', 'um', 'über')]


# ───────────────────────── 동사 ─────────────────────────
PERS = ['ich', 'du', 'er', 'wir', 'ihr', 'sie']
HABEN = ['habe', 'hast', 'hat', 'haben', 'habt', 'haben']
SEIN = ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']
WERDEN = ['werde', 'wirst', 'wird', 'werden', 'werdet', 'werden']
RFA, RFD = ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'], ['mir', 'dir', 'sich', 'uns', 'euch', 'sich']
CLS = {'reg': '규칙 동사', 'str': '불규칙 동사', 'mix': '혼합 동사', 'irr': '불규칙 동사', 'mod': '화법조동사'}


def formen_modul():
    sp = importlib.util.spec_from_file_location('formentrainer_build', os.path.join(B.ROOT, 'formentrainer', 'tools', 'build.py'))
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    return m


def verb_liste():
    """동사 → 모든 형태. 변화 훈련의 규칙(formentrainer/tools/build.py)을 그대로 씁니다."""
    m = formen_modul()
    out = {}
    src = {}
    for inf, v in m.V.items():
        v = dict(v, **{k: x for k, x in texte.VERB_FIX.get(inf, {}).items() if k != 'k'})
        src[inf] = v
    for inf, (ko, cl, du, er, pr, pp, aux, ctx, kk, imp) in texte.VERB_EXTRA.items():
        v = dict(inf=inf, ko=ko, cls=cl, pp=pp, aux=aux, ctx=ctx, use=[])
        if du:
            v['du'], v['er'] = du, er
        if pr:
            v['pr'] = pr
        st = m.stem_of(inf)
        if st[-1] in 'td' and cl != 'mod':
            v['t'] = 1
        if st[-1] in 'sßzx' and cl == 'reg':
            v['s'] = 1
        if imp:                                                   # du 명령형을 적은 동사는 그 형태만(brich!, tritt!)
            v['impf'] = [imp, m.present(v)[4], inf + ' Sie']
        if pr.endswith('te'):                                     # backte, nannte: 규칙 동사의 과거 어미
            v['prt'] = reg_past(pr)
        src[inf] = v
    for inf, v in src.items():
        refl = texte.VERB_REFL.get(inf) if 'refl' in v['use'] else None
        sep = v.get('sep', '')
        if refl:
            v = dict(v, pr=refl[0], pp=refl[1], aux='h', ctx=refl[3])
            v['prt'] = [x + (' ' + sep if sep else '') for x in reg_past(refl[0])] if v['cls'] == 'reg' else m.preterite(v)
        o = {'inf': inf, 'ko': v['ko'], 'cls': v['cls'], 'sep': sep, 'refl': refl[2] if refl else '', 'prs': m.present(v), 'pp': v.get('pp'), 'aux': v.get('aux')}
        o['ctx'] = v.get('pctx') or v.get('ctx') or ''
        if 'ctx' in texte.VERB_FIX.get(inf, {}):
            o['ctx'] = texte.VERB_FIX[inf]['ctx']
        o['kctx'] = (refl[4] if refl else texte.VERB_EXTRA[inf][8] if inf in texte.VERB_EXTRA else texte.VERB_FIX.get(inf, {}).get('k', texte.PHRASE_KO.get(inf, '')))
        o['prt'] = v['prt'] if refl else (None if inf == 'möchten' else m.preterite(v))
        o['imp'] = None if (v['cls'] == 'mod' or inf in texte.NO_IMP or refl) else m.imperative(v)
        o['syn'] = {'wollen': ['wollte', 'wolltest', 'wollte', 'wollten', 'wolltet', 'wollten'], 'werden': ['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden'], 'möchten': None}.get(inf, m.k2(v)['syn'])
        out[inf] = o
    return out


def reg_past(p):
    return [p, p + 'st', p, p + 'n', p + 't', p + 'n']


def alt_(s):
    """'mach|mache' → 'mach / mache'"""
    return ' / '.join(s.split('|'))


def first(s):
    return s.split('|')[0]


def satz(o, form, ctx, end=''):
    """「Ich + 동사 + (재귀대명사) + 구 + (전철) + (과거분사)」"""
    f = first(form).split(' ')
    r = {'A': ' mich', 'D': ' mir'}.get(o['refl'], '')
    return 'Ich %s%s%s%s%s.' % (f[0], r, ' ' + ctx if ctx else '', ' ' + f[1] if len(f) > 1 else '', ' ' + end if end else '')


def kj(title, de_, forms, pers=PERS, note=''):
    return '<div class="ns-kj"><h3>%s<small lang="de">%s</small></h3><table class="ns-t"><tbody>%s</tbody></table>%s</div>' % (
        title, de_, ''.join('<tr><td lang="de">%s</td><td lang="de">%s</td></tr>' % (p, f) for p, f in zip(pers, forms)), '<p>%s</p>' % note if note else '')


def verben(D, files):
    VL = verb_liste()
    fam = {f['v']: f for f in D['praefixe']['F']}
    pfs = {}
    for e in D['praefixe']['P']:
        pfs[e['k']] = e
    lvl = {}
    vex = {}
    for l in D['voka']['levels'][:4]:
        for x in l['words']:
            w = re.sub(r'^sich\s+', '', x['de'].replace('|', '')).split(' ')[0].split(',')[0]
            if '동사' in x['ko'] and w not in lvl:
                lvl[w] = l['label'].split('·')[0]
                vex[w] = (x['ex'], x['exKo'])
    c = cat('verben', '동사변화', 'Konjugation', '독일어 동사변화표', '현재형 · 과거형 · 과거분사', 'SODA Formentrainer A1–B1',
            '자주 쓰는 독일어 동사 %d개의 변화표. 현재형 인칭변화, 과거형, 현재완료, 명령형, 접속법 2식을 동사마다 한 페이지에 정리하고, 원형 · 과거형 · 과거분사를 표로 모았습니다.' % len(VL),
            '동사를 누르면 현재형, 과거형, 현재완료, 명령형 변화를 모두 볼 수 있습니다.',
            [('formentrainer/', '변화 훈련 시작하기'), ('grammatik/#/L05', '동사 변화 문법 배우기')])
    rows = {'불규칙 동사': [], '규칙 동사': [], '화법조동사': [], '재귀동사': []}
    for inf in sorted(VL, key=lambda w: slug(w)):
        o = VL[inf]
        name = ('sich ' if o['refl'] else '') + inf
        aux = {'h': 'haben', 's': 'sein'}.get(o['aux'], '')
        A = SEIN if o['aux'] == 's' else HABEN
        rf = {'A': RFA, 'D': RFD}.get(o['refl'])

        def rp(forms):                                            # 재귀대명사를 끼워 넣음
            if not rf:
                return [esc(alt_(f)) for f in forms]
            return [esc(' '.join([first(f).split(' ')[0], rf[i]] + first(f).split(' ')[1:])) for i, f in enumerate(forms)]
        k = '<section id="kurz"><h2>%s 변화 한눈에 보기</h2>' % esc(name)
        three = [['뜻', esc(o['ko'])], ['종류', CLS[o['cls']] + (', 분리동사' if o['sep'] else '')]]
        if o['prs'][1] and o['cls'] not in ('reg',):
            three.append(['현재형 er', '<span lang="de">%s</span>' % rp(o['prs'])[2]])
        if o['prt']:
            three.append(['과거형', '<span lang="de">%s</span>' % rp(o['prt'])[2]])
        if o['pp']:
            three.append(['현재완료', '<span lang="de">%s %s%s</span>' % (A[2], 'sich ' if rf else '', esc(o['pp']))])
        k += table([], three, 'k1') + '</section>'
        body = k
        cards = kj('현재형', 'Präsens', rp(o['prs']))
        if o['prt']:
            cards += kj('과거형', 'Präteritum', rp(o['prt']))
        if o['pp']:
            cards += kj('현재완료', 'Perfekt', [esc('%s %s%s' % (A[i], rf[i] + ' ' if rf else '', o['pp'])) for i in range(6)])
            H = ['war', 'warst', 'war', 'waren', 'wart', 'waren'] if o['aux'] == 's' else ['hatte', 'hattest', 'hatte', 'hatten', 'hattet', 'hatten']
            cards += kj('과거완료', 'Plusquamperfekt', [esc('%s %s%s' % (H[i], rf[i] + ' ' if rf else '', o['pp'])) for i in range(6)])
        if o['cls'] != 'mod':
            cards += kj('미래형', 'Futur I', [esc('%s %s%s' % (WERDEN[i], rf[i] + ' ' if rf else '', inf)) for i in range(6)])
        if o['syn']:
            cards += kj('접속법 2식', 'Konjunktiv II', rp(o['syn']))
        elif inf != 'möchten':
            cards += kj('접속법 2식', 'Konjunktiv II', [esc('%s %s%s' % (w, rf[i] + ' ' if rf else '', inf)) for i, w in enumerate(['würde', 'würdest', 'würde', 'würden', 'würdet', 'würden'])])
        if o['imp']:
            cards += kj('명령형', 'Imperativ', [esc(alt_(x[0].upper() + x[1:]).replace(' / ' + x.split('|')[-1], ' / ' + x.split('|')[-1][0].upper() + x.split('|')[-1][1:])) + '!' for x in o['imp']], ['du', 'ihr', 'Sie'])
        longest = max(len(plain(x)) for x in re.findall(r'<td lang="de">(.*?)</td>', cards))
        body += sec('tabelle', '%s 인칭변화 표' % esc(name), '<p class="ns-s">er와 sie(그녀) · es, sie(그들)와 Sie(존칭)는 형태가 같습니다.</p><div class="ns-kjs%s">%s</div>' % (' w1' if longest > 17 else '', cards))
        # 예문
        bs = []
        if o['kctx'] or (o['ctx'] and inf in texte.VERB_EXTRA):
            q = ('sich ' if rf else '') + (o['ctx'] + ' ' if o['ctx'] else '') + inf
            rowsx = [['현재형', esc(satz(o, o['prs'][0], o['ctx']))]]
            if o['prt']:
                rowsx.append(['과거형', esc(satz(o, o['prt'][0], o['ctx']))])
            if o['pp']:
                rowsx.append(['현재완료', esc(satz(o, A[0], o['ctx'], o['pp']))])
            bs.append('<p><span lang="de"><b>%s</b></span> %s</p>%s' % (esc(q), esc(o['kctx']), table([], rowsx, 'k1', (1,))))
        exs = []
        if inf in vex:
            exs.append(vex[inf])
        if inf in fam:
            pass
        if exs:
            bs.append('<div class="ns-box">%s</div>' % ''.join(ex(esc(a), esc(b)) for a, b in exs))
        if inf == 'heißen':
            bs.append('<div class="ns-box">%s</div>' % (ex('Wie heißt du?', '이름이 뭐예요?') + ex('Ich heiße Anna.', '제 이름은 안나예요.')) if not exs else '')
        if bs:
            body += sec('beispiele', '%s 예문' % esc(name), ''.join(bs))
        notes = []
        if o['cls'] == 'mod':
            notes.append('화법조동사는 다른 동사의 원형과 함께 쓰고, 그 원형은 문장 맨 끝에 옵니다.')
            if inf != 'möchten':
                notes.append('지난 일은 현재완료보다 과거형 %s로 말하는 것이 보통입니다.' % o['prt'][0])
            else:
                notes.append('möchten은 과거형이 따로 없습니다. 지난 일에는 wollen의 과거형 wollte를 씁니다.')
        if o['sep']:
            notes.append('%s은 분리동사입니다. 현재형과 과거형에서는 %s-가 문장 끝으로 가고, 과거분사에서는 %s- 뒤에 -ge-가 들어갑니다.' % (esc(inf), o['sep'], o['sep']) if 'ge' in (o['pp'] or '') else '%s은 분리동사입니다. 현재형과 과거형에서는 %s-가 문장 끝으로 갑니다.' % (esc(inf), o['sep']))
        if o['aux'] == 's' and o['pp']:
            notes.append('현재완료는 sein으로 만듭니다: er ist %s.' % esc(o['pp']))
        if inf == 'ziehen':
            notes.append('‘이사하다, 옮겨 가다’는 ist gezogen, ‘끌다, 당기다’는 hat gezogen입니다.')
        if inf in ('treten', 'brechen'):
            notes.append({'treten': '‘차다’라는 뜻일 때는 hat getreten입니다.', 'brechen': '‘부러지다’라는 뜻일 때는 ist gebrochen입니다.'}[inf])
        if inf in ('liegen', 'sitzen', 'stehen'):
            notes.append('독일 남부와 오스트리아, 스위스에서는 현재완료에 sein을 씁니다: ist %s.' % o['pp'])
        if inf == 'backen':
            notes.append('현재형 du · er에는 bäckst · bäckt도 씁니다. 과거형은 backte가 보통이고 buk은 옛 형태입니다.')
        if o['prs'][1].split(' ')[0] != o['prs'][0].split(' ')[0][:-1] + 'st' and o['cls'] == 'str' and re.sub(r'(e?st|t)$', '', first(o['prs'][1]).split(' ')[0]) != o['prs'][0].split(' ')[0][:-1]:
            notes.append('현재형의 du와 er에서 모음이 바뀝니다: du %s, er %s.' % (alt_(rp(o['prs'])[1]), alt_(rp(o['prs'])[2])))
        if notes:
            body += sec('hinweis', '알아 둘 점', '<ul class="ns-ul">%s</ul>' % ''.join('<li>%s</li>' % n for n in notes))
        if inf in fam:
            f = fam[inf]
            body += sec('familie', '%s에 전철이 붙은 동사 %d개' % (esc(inf), len(f['it'])), '<p>%s</p><ul class="ns-vo">%s</ul>' % (esc(f['d']), ''.join(
                '<li><p class="w"><b lang="de">%s</b><span>%s</span>%s</p><p class="e">%s</p><p class="e" lang="de">%s</p><p class="e">%s</p></li>' % (esc(i[0]), esc(i[3]), '<small class="ns-lv">%s</small>' % esc(i[1]) if i[1] else '', esc(i[4]), esc(i[5]), esc(i[6])) for i in f['it'])))
        prep = [r for l in D['vmp'].items() for r in l[1] if re.search(r'(^|\s)%s(\s|$)' % re.escape(inf), r[0])]
        if prep:
            body += sec('praeposition', '%s과 함께 쓰는 전치사' % esc(inf), '<div class="ns-box">%s</div>' % ''.join('<div class="ns-ex"><p lang="de"><b>%s</b></p><p>%s</p><p lang="de">%s</p><p>%s</p></div>' % (esc(r[0]), esc(r[1]), esc(r[2]), esc(r[3])) for r in prep[:8]))
        body += go('동사 변화 연습하기', '문장 속 빈칸을 채우며 현재형, 과거형, 현재완료를 외웁니다. 틀린 칸은 다시 나옵니다.', btn(UP + 'formentrainer/#/d/praes', '현재형 연습하기') + btn(UP + 'formentrainer/#/d/perf', '현재완료 연습하기', True))
        lv = lvl.get(inf, '')
        parts = ['현재형 %s' % ', '.join('%s %s' % (p, plain(f)) for p, f in list(zip(['ich', 'du', 'er'], rp(o['prs'])))[:3])]
        if o['prt']:
            parts.append('과거형 %s' % plain(rp(o['prt'])[2]))
        if o['pp']:
            parts.append('현재완료 %s %s%s' % (A[2], 'sich ' if rf else '', o['pp']))
        desc = '독일어 동사 %s(%s)의 변화표. %s. 과거완료, 미래형, 접속법 2식%s까지 인칭별로 정리하고 예문을 달았습니다.' % (name, o['ko'], ', '.join(parts), ', 명령형' if o['imp'] else '')
        grp = '재귀동사' if rf else '화법조동사' if o['cls'] == 'mod' else '규칙 동사' if o['cls'] == 'reg' else '불규칙 동사'
        sub = '현재형 · 과거형 · 현재완료' if o['pp'] else '현재형 · 과거형 인칭변화' if o['prt'] else '인칭변화와 쓰임'
        q = page(c, slug(name), '독일어 %s 동사변화' % name, sub, 'SODA Formentrainer' + (' ' + lv if lv else ''), clip(desc, 170), body, eyebrow=' · '.join(x for x in (lv, CLS[o['cls']] if not rf else '재귀동사') if x),
                 lead='<p><span lang="de">%s</span>의 뜻은 「%s」입니다.%s</p>' % (esc(name), esc(o['ko']), ' %s, 현재완료는 %s으로 만듭니다.' % (CLS[o['cls']] + '이고', aux) if aux else ' %s입니다.' % CLS[o['cls']]),
                 toc=toc_of(body), group=grp, lv=lv, short='<span lang="de">%s</span>' % esc(name), note=esc(o['ko']))
        FIND['verb', inf] = q
        def zeile(f):                                             # 재귀동사는 sich 를 끼워 적음: freut sich, ruht sich aus
            f = first(f).split(' ')
            return esc(' '.join([f[0]] + (['sich'] if rf else []) + f[1:]))
        rows[grp].append(['<a href="%s.html">%s</a><small>%s</small>' % (slug(name), esc(name), esc(o['ko'])), zeile(o['prs'][2]), zeile(o['prt'][2]) if o['prt'] else '', esc('%s %s%s' % ('ist' if o['aux'] == 's' else 'hat', 'sich ' if rf else '', o['pp'])) if o['pp'] else ''])
    c['body'] = ''.join('<section id="g-%d"><h2>%s</h2>%s</section>' % (i, {'불규칙 동사': '불규칙 동사 변화표', '규칙 동사': '규칙 동사 변화표', '화법조동사': '화법조동사 변화표', '재귀동사': '재귀동사 변화표'}[g], table(['원형', '현재형 er', '과거형', '현재완료'], rs, 'nw vt', (1, 2, 3))) for i, (g, rs) in enumerate(rows.items()))
    c['toc'] = [('g-%d' % i, t) for i, t in enumerate(['불규칙 동사 변화표', '규칙 동사 변화표', '화법조동사 변화표', '재귀동사 변화표'])]
    c['top'] = [FIND['verb', k] for k in ('sein', 'haben', 'gehen', 'lesen', 'fahren', 'geben', 'sehen', 'sprechen', 'schlafen', 'können')]


# ───────────────────────── 비슷한 단어 ─────────────────────────
POS = {'verb': '동사', 'noun': '명사', 'adj': '형용사와 부사'}


def unterschiede(D, files):
    c = cat('unterschiede', '비슷한 단어', 'Synonyme', '독일어 비슷한 단어 차이', '유의어 뉘앙스 비교', 'SODA Nuancentraining A1–C1',
            'ändern과 wechseln, wissen과 kennen처럼 뜻이 비슷해서 헷갈리는 독일어 단어의 차이를 정리했습니다. 기본 단어 120개에서 출발해 A1부터 C1까지 비슷한 단어의 쓰임을 예문으로 견줍니다.',
            '한국어로는 한 단어인데 독일어로는 여러 단어로 갈라지는 말을 모았습니다. 어떤 상황에 어떤 단어를 쓰는지 예문으로 견줍니다.',
            [('nuancentraining/', '뉘앙스 훈련 시작하기')])
    n = 0
    for e in D['nuance']:
        w0 = [x['w'] for x in e['levels'][0]['cards']]
        allw = [x['w'] for l in e['levels'] for x in l['cards']]
        ko = e['ko']
        body = ''
        if e.get('line'):
            body += sec('satz', '한 문장에 넣어 견주기', '<p>%s</p><div class="ns-box">%s</div>' % (esc(e['lineKo']), ''.join('<div class="ns-ex"><p lang="de">%s<span class="ns-lv">%s</span></p><p>%s</p></div>' % (bold(r['de']), r['c'], esc(r['ko'])) for r in e['line'])))
        for l in e['levels']:
            t = '<p>%s</p>' % esc(l['add']) if l.get('add') else ''
            t += '<ul class="ns-ka">%s</ul>' % ''.join(
                '<li><p class="d" lang="de">%s</p><p class="k">%s</p>%s<p class="n">%s</p>%s<p class="n"><b>%s</b>%s</p><div class="ns-dia">%s</div></li>' % (
                    esc(k['w']), esc(k['ko']), '<p class="k" lang="de">%s</p>' % esc(k['forms']) if k.get('forms') else '', esc(k['nu']),
                    '<p class="n" lang="de">%s</p>' % ' · '.join(esc(f) for f in k['frame']) if k.get('frame') else '', esc((k.get('vsT') or '비교').replace('이 세트에서', '참고')), esc(k['vs']), ex(bold(k['ex']), esc(k['exKo']))) for k in l['cards'])
            body += sec('lv-' + slug(l['code']), '%s 단어: %s' % (l['code'], ', '.join('<span lang="de">%s</span>' % esc(k['w']) for k in l['cards'])), t)
        qs = [q for l in e['levels'][:2] for q in l['qs'] if q.get('type') == 'pick' and q.get('opts')][:4]
        if qs:
            body += sec('fragen', '확인 문제', ''.join('<div class="ns-qa"><p>%s</p><p lang="de"><b>%s</b></p><ol>%s</ol><details><summary>정답과 풀이</summary><p><b lang="de">%s</b> %s</p><p>%s</p></details></div>' % (
                esc(q.get('sit', '')), esc(q['de']), ''.join('<li lang="de">%s</li>' % esc(o) for o in q['opts']), esc(q['opts'][q['ans']]), esc(q['exp']), esc(q.get('ko', ''))) for q in qs))
        nq = sum(len(l['qs']) for l in e['levels'])
        body += go('문제로 연습하기', '이 단어들을 구별하는 문제 %d개를 A1부터 C1까지 단계별로 풉니다.' % nq, btn(UP + 'nuancentraining/#/' + e['id'], '%s 문제 풀기' % esc(e['word'])))
        h1 = '독일어 %s 차이' % ' · '.join(w0[:3])
        desc = '「%s」라는 뜻의 독일어 단어 %s 등 %d개의 차이를 뜻, 쓰임, 예문으로 견줍니다. A1부터 C1까지 레벨별로 정리하고 확인 문제를 달았습니다.' % (ko, ', '.join(w0[:4]), len(allw))
        q = page(c, e['id'], h1, '「%s」 비슷한 단어 %d개' % (ko, len(allw)), 'SODA Nuancentraining', desc, body, eyebrow='A1–C1 · %s' % POS[e['pos']], lead='<p>%s</p>' % esc(e['intro']), toc=toc_of(body), group=POS[e['pos']],
                 short='<span lang="de">%s</span>' % esc(' · '.join(w0[:3])), note=esc(ko))
        for w in allw:
            FIND.setdefault(('nu', w), q)
        FIND['nu', e['word']] = q
        n += len(allw)
    # 뜻이 가까운 동사끼리 견주기(praefixe 의 V): 「알다」 kennen · wissen …
    for v in D['praefixe']['V']:
        g = '뜻이 가까운 동사'
        if v.get('tab'):
            h1, sl = texte.TABELLE_V[v['t']]
            body = sec('tabelle', esc(v['t']), table([esc(x) for x in v['th']], [[esc(x) for x in r] for r in v['tab']], 'k2', (0, 1)))
            ws = [x for r in v['tab'][:3] for x in r[:2]]
            desc = '%s. %s처럼 짝으로 외우면 좋은 독일어 동사 %d쌍을 표로 정리했습니다.' % (h1, ', '.join(ws), len(v['tab']))
            title, sub, short, lead = h1, '%d쌍' % len(v['tab']), esc(h1.replace('독일어 ', '')), '짝으로 묶어 외우면 두 낱말을 한꺼번에 익힐 수 있습니다.'
        else:
            ws = [i[0] for i in v['it']]
            sl = 'verben-' + slug(ws[0]) + '-' + slug(ws[1])
            title, sub = '독일어 %s 차이' % ' · '.join(ws[:3]), '「%s」라는 뜻의 동사 %d개' % (v['t'], len(ws))
            short, lead = '<span lang="de">%s</span>' % esc(' · '.join(ws[:3])), '한국어로는 모두 「%s」%s 옮길 수 있지만 쓰는 상황이 다릅니다.' % (v['t'], josa(v['t'], '으로', '로') if v['t'][-1] != '다' else '로')
            body = sec('vergleich', '「%s」 동사 비교' % esc(v['t']), '<ul class="ns-ka">%s</ul>' % ''.join(
                '<li><p class="d" lang="de">%s%s</p><p class="n">%s</p><div class="ns-dia">%s</div></li>' % (esc(i[0]), '<span class="ns-lv">%s</span>' % esc(i[1]) if i[1] else '', esc(i[3]), ex(esc(i[4]), esc(i[5]))) for i in v['it']))
            desc = '「%s」라는 뜻의 독일어 동사 %s의 차이를 예문으로 견줍니다. %s: %s' % (v['t'], ', '.join(ws), ws[0], v['it'][0][3])
        body += go('전철의 뜻 알아보기', '전철의 뜻을 알면 비슷한 동사를 쉽게 구별할 수 있습니다.', btn(UP + 'praefixe/', '전철 앱 열기') + btn('../vorsilben/', '전철 47항목 보기', True))
        q = page(c, sl, title, sub, 'SODA Präfixe', clip(desc, 158), body, eyebrow='%s · %s' % (g, esc(v['cat'])), lead='<p>%s</p>' % esc(lead), group=g, short=short, note=esc(v['t']))
        q.nu = [FIND['nu', w] for w in ws if ('nu', w) in FIND][:2]
        for w in ws:
            FIND.setdefault(('vv', w), q)
    c['desc'] = c['desc'].replace('기본 단어 120개', '기본 단어 %d개' % len(D['nuance']))
    c['top'] = [FIND['nu', w] for w in ('sagen', 'sehen', 'denken', 'verstehen', 'bekommen', 'schön', 'Grund', 'Fehler')]


# ───────────────────────── 표현 ─────────────────────────
NOTE = {'n': '쓰임', 'w': '주의', 'r': '지역', 'c': '비교', 'g': '문법', 'l': '비슷한 말', 'a': '바꿔 말하기'}


def dialog(rows, cls=''):
    return '<dl class="ns-dia%s">%s</dl>' % (' ' + cls if cls else '', ''.join('<div><dt>%s</dt><dd><p lang="de">%s</p><p>%s</p></dd></div>' % (esc(a), esc(b), esc(k)) for a, b, k in rows))


def karte(d, k, dia, notes, tag=''):
    return '<li><p class="d" lang="de">%s%s</p><p class="k">%s</p>%s%s</li>' % (d, '<span class="ns-lv">%s</span>' % tag if tag else '', k, dialog(dia) if dia else '', ''.join('<p class="n"><b>%s</b>%s</p>' % (NOTE.get(a, '참고'), esc(b)) for a, b in notes))


def ausdruecke(D, files):
    I = D['redewendung']
    c = cat('ausdruecke', '표현', 'Redemittel', '독일어 회화 표현 모음', '상황별 · 구어 · 관용구 · 비즈니스', 'SODA Redemittel A1–C1',
            '자기소개, 식당, 병원, 전화처럼 상황마다 쓰는 독일어 회화 표현과 구어 표현, ~할 뻔했다 같은 한국어 말끝을 옮기는 문장 틀 %d개, 3격 · 4격 표현 %d개, 2격 표현 %d개, 관용구와 속담 %d개, 비즈니스 독일어를 뜻과 예문으로 모았습니다.' % (len(D['muster']['cards']), len(D['mir']['cards']), len(D['genitiv']['cards']), len(I['cards'])),
            '상황을 고르면 바로 쓸 수 있는 독일어 문장이 한국어 뜻과 함께 나옵니다.',
            [(KA + 'redemittel', '회화 표현 카드'), (KA + 'muster', '말끝으로 찾는 독일어 카드'), (KA + 'mir', 'mir로 말하는 표현 카드'), (KA + 'genitiv', '2격으로 굳은 말 카드'), (KA + 'redewendung', '관용구 카드'), (KA + 'business', '비즈니스 표현 카드')])
    R = D['redemittel']
    sets = {}
    for r in R['cards']:
        sets.setdefault(r[0], []).append(r)
    for no, (s, rs) in enumerate(sets.items(), 1):          # no: 표현 카드의 상황 주소(t1, t2 …)와 같은 차례
        sl, h1, sub = texte.REDEMITTEL[s]
        li = ''
        for r in rs:
            t = ''.join('<p class="d" lang="de">%s</p>' % esc(x.replace('….', '…')) for x in r[3])
            t = t.replace('</p>', '<span class="ns-lv">%s</span></p>' % r[1], 1)
            li += '<li><p class="k"><b>%s</b></p>%s%s%s</li>' % (esc(r[2]), t, '<div class="ns-dia">%s</div>' % ex(esc(r[5]), esc(r[6])), '<p class="n">%s</p>' % esc(r[7]) if r[7] else '')
        lv = sorted({r[1] for r in rs})
        first_ = [x for r in rs for x in r[3][:1]]
        nm = s.replace('·', ' · ')
        wofuer = nm + ' 쓰는' if nm.endswith('때') else nm[:-3] + '을 나타내는' if nm.endswith(' 표현') else nm + '에 쓰는'
        body = '<section id="liste"><h2>%s 표현 %d개</h2><ul class="ns-ka">%s</ul></section>' % (esc(wofuer), len(rs), li)
        body += go('카드로 외우기', '이 표현들을 플래시카드로 넘기며 외웁니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + KA + 'redemittel/t%d' % no, '이 표현들 카드로 보기') + btn(UP + KA + 'redemittel', '회화 표현 카드 279장', True))
        desc = clip('%s 독일어 표현 %d개를 한국어 뜻과 예문으로 모았습니다. %s' % (wofuer, len(rs), ' '.join(x.replace('….', '…') for x in first_[:4])), 158)
        g = '반응하는 표현' if s in R['reaction'] else '상황별 회화'
        FIND['red', s] = page(c, sl, h1, sub, 'SODA Alltagsredemittel %s' % (lv[0] if len(lv) == 1 else '%s–%s' % (lv[0], lv[-1])), desc, body, eyebrow='%s · %s' % (g, ' · '.join(lv)), lead='<p>%s</p>' % esc(desc.split('.')[0] + '.'), group=g, lv=lv[0], short=esc(h1.replace('독일어 ', '').replace('독일어로 ', '')), note='%d개' % len(rs))
    K = D['kuerze']
    lv3 = {1: 'A2–B1', 2: 'B1–B2', 3: 'B2–C1'}
    # 나중에 더한 장은 자료의 끝에 있으므로 Teil과 번호 차례로 놓음
    for i, (no, ko, de_, part) in sorted(enumerate(K['chapters']), key=lambda t: (t[1][3], t[0])):
        cs = [x for x in K['cards'] if x[1] == i]
        li = ''.join(karte(esc(x[4]), esc(x[5]), x[6], x[7], lv3[x[2]]) for x in cs)
        name = ko.split(' · ')
        body = '<section id="liste"><h2>%s 표현 %d개</h2><ul class="ns-ka">%s</ul></section>' % (esc(ko), len(cs), li)
        body += go('카드로 외우기', '독일 사람들이 일상에서 자주 쓰는 짧은 표현 %d개를 플래시카드로 외웁니다.' % len(K['cards']), btn(UP + KA + 'msg/' + no, '이 표현들 카드로 보기') + btn(UP + KA + 'msg', '짧은 표현 카드 %d장' % len(K['cards']), True))
        desc = clip('독일 사람들이 일상에서 쓰는 짧은 구어 표현 가운데 %s 표현 %d개를 대화 예문으로 정리했습니다. %s' % (ko, len(cs), ', '.join(x[4] for x in cs[:5])), 158)
        page(c, 'kurz-' + texte.KUERZE[no], '독일어 구어 표현: %s' % ko, de_, 'SODA In der Kürze liegt die Würze', desc, body, eyebrow='짧은 구어 표현 · A2–C1', lead='<p>교과서에는 잘 나오지 않지만 독일 사람들이 날마다 쓰는 짧은 말입니다. 대화 속에서 어떻게 쓰는지 함께 봅니다.</p>', group='짧은 구어 표현', short=esc(ko), note='%d개' % len(cs))
    muster_seiten(c, D['muster'])
    mir_seiten(c, D['mir'])
    genitiv_seiten(c, D['genitiv'])
    redewendungen(c, I)
    Z = D['business']
    for i, (cid, no, ko, de_) in enumerate(Z['chapters']):
        sl, h1, sub = texte.BUSINESS[cid]
        cs = [x for x in Z['cards'] if x[1] == i]
        li = ''.join(karte(esc(x[4]), esc(x[5]), x[6], x[7], x[2] + (' · ' + x[3] if x[3] else '')) for x in cs)
        body = '<section id="liste"><h2>%s 표현 %d개</h2><ul class="ns-ka">%s</ul></section>' % (esc(ko.replace('·', ' · ')), len(cs), li)
        body += go('카드로 외우기', '이메일, 전화, 회의, 면접에서 쓰는 표현 %d개를 플래시카드로 외웁니다.' % len(Z['cards']), btn(UP + KA + 'business/' + cid, '이 표현들 카드로 보기') + btn(UP + KA + 'business', '비즈니스 표현 카드 %d장' % len(Z['cards']), True))
        desc = clip('%s에 쓰는 독일어 표현 %d개를 대화 예문과 함께 정리했습니다. 격식 있는 말과 편한 말도 구별합니다. %s' % (ko.replace('·', ' · '), len(cs), ' '.join(x[4] for x in cs[:3])), 158)
        FIND['biz', cid] = page(c, sl, h1, sub, 'SODA Business-Deutsch', desc, body, eyebrow='비즈니스 독일어 · A2–C1', lead='<p>%s</p>' % esc(desc.split('.')[0] + '.'), group='비즈니스 독일어', short=esc(h1.replace('비즈니스 독일어 ', '').replace('독일어 ', '')), note='%d개' % len(cs))
    c['top'] = [FIND['red', k] for k in ('자기소개·인사', '인사·감사·사과', '식당', '병원·건강', '전화', '의견 말하기')] + [FIND['mus', 'fast'], FIND['mus', 'grund'], FIND['mir', 'ist'], FIND['mir', 'paare'], FIND['gen', 'paare'], FIND['rdw', 'tier'], FIND['rdw', 'spruch'], FIND['biz', 'mail1'], FIND['biz', 'bew']]


def ohne(t):
    """형용사와 명사 · 관용구에서 외울 말의 표시([ ] · { })를 뺌"""
    return re.sub(r'[\[\]{}]', '', t)


def fett(t):
    """외울 말 [ ] 을 굵게"""
    return re.sub(r'[{}]', '', re.sub(r'\[([^\]]+)\]', r'<b>\1</b>', esc(t)))


def de_(t):
    """한글이 없으면 독일어로 표시"""
    return esc(t) if re.search('[ㄱ-ㅎ가-힣]', t) else '<span lang="de">%s</span>' % esc(t)


def notizen(l):
    return ''.join('<p class="n"><b>%s</b>%s</p>' % (NOTE.get(a, '참고'), esc(b)) for a, b in (l or []))


def paare_teile(M):
    """견주기: 부분마다 h2, 묶음마다 h3. [(부분, 묶음 수)…] 와 본문"""
    teile = []
    for t, l, p in M['pairs']:
        if not teile or teile[-1][0] != p:
            teile.append((p, []))
        teile[-1][1].append((t, l))
    return teile, ''.join('<section id="t%d"><h2>%s</h2>%s</section>' % (i, esc(p), ''.join('<h3>%s</h3><ul class="ns-vo">%s</ul>' % (esc(t), ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e">%s</p></li>' % (esc(a), esc(b), esc(d)) for a, b, d in l)) for t, l in g)) for i, (p, g) in enumerate(teile, 1))


def muster_seiten(c, M):
    """말끝으로 찾는 독일어: 갈래마다 한 페이지(말끝과 틀의 표, 말끝마다 예문), 헷갈리는 말끝"""
    alle = M['cards']
    karten = btn(UP + KA + 'muster', '말끝으로 찾는 독일어 카드 %d장' % len(alle), True)

    def zeile(x):
        alt = '<p class="n"><b>바꿔 쓸 말</b><span lang="de">%s</span></p>' % esc(' · '.join(x[11])) if len(x) > 11 else ''
        return '<li><p class="d" lang="de">%s<span class="ns-lv">%s</span></p><p class="k">%s</p><p class="n"><b>틀</b>%s</p><div class="ns-dia">%s</div>%s%s</li>' % (
            fett(x[4]), x[2], fett(x[5]), de_(x[6]), ex(fett(x[7]), fett(x[8])), alt, notizen(x[10] if len(x) > 10 else 0))
    for g in M['groups']:
        name, h1, sub, womit = texte.MUSTER[g[0]]
        cs = [x for x in alle if x[1] == g[0]]
        enden = {}
        for x in cs:
            enden.setdefault(x[3], []).append(x)
        zz = ''
        for e, l in enden.items():                                # 말끝 하나에 틀이 여럿이면 줄을 나누고 말끝 칸은 합침
            f = list(dict.fromkeys(de_(x[6]) for x in l))
            zz += ''.join('<tr>%s<td>%s</td></tr>' % ('<td%s>%s</td>' % (' rowspan="%d"' % len(f) if len(f) > 1 else '', esc(e)) if not i else '', y) for i, y in enumerate(f))
        body = sec('kurz', '한국어 말끝과 독일어 틀', table(['한국어 말끝', '독일어 틀'], []).replace('<tbody></tbody>', '<tbody>%s</tbody>' % zz))
        body += '<section id="beispiele"><h2>말끝마다 예문</h2>%s</section>' % ''.join('<h3>%s</h3><ul class="ns-ka">%s</ul>' % (esc(e), ''.join(zeile(x) for x in l)) for e, l in enden.items())
        body += go('카드로 외우기', '한국어 문장을 보고 독일어로 먼저 말해 본 뒤 뒤집는 카드입니다. 빈칸에 들어갈 말을 고르고 쓰는 연습도 합니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + KA + 'muster/' + g[0], '이 표현들 카드로 보기') + karten)
        lv = [x for x in LEVELS if any(y[2] == x for y in cs)]
        FIND['mus', g[0]] = page(c, name, h1, sub, 'SODA Ausdrücke %s' % '–'.join([lv[0], lv[-1]] if len(lv) > 1 else lv), clip('%s %d개를 예문과 함께 정리했습니다. %s' % (womit, len(cs), ' '.join('%s %s' % (ohne(x[5]), ohne(x[4])) for x in cs[:3])), 158), body,
                                 eyebrow='말끝으로 찾는 독일어 · %s' % ' · '.join(lv), lead='<p>%s</p>' % esc(g[4]), toc=[('kurz', '한국어 말끝과 독일어 틀'), ('beispiele', '말끝마다 예문')], group='말끝으로 찾는 독일어', short=esc(g[1]), note='%d개' % len(cs))
    name, h1, sub = texte.MUSTER['paare']
    teile, body = paare_teile(M)
    body += go('카드로 외우기', '한국어 말끝마다 독일어 틀을 카드로 외웁니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + KA + 'muster', '말끝으로 찾는 독일어 카드 %d장' % len(alle)) + btn(UP + KA + 'muster/tabelle', '말끝 요약표 인쇄하기', True))
    FIND['mus', 'paare'] = page(c, name, h1, sub, 'SODA Ausdrücke A1–C1', clip('wenn과 als, noch nicht와 nicht mehr, nicht müssen과 nicht dürfen, nur와 erst처럼 한국어로는 비슷하지만 독일어로는 다르게 말하는 문장을 %d묶음으로 견줬습니다.' % len(M['pairs']), 158), body,
                                eyebrow='말끝으로 찾는 독일어 · A1–C1', lead='<p>한국어로는 말끝이 같거나 비슷해도 독일어로는 뜻에 따라 다른 말을 씁니다. 문장을 나란히 두고 언제 무엇을 쓰는지 견줍니다.</p>',
                                toc=[('t%d' % i, p) for i, (p, g) in enumerate(teile, 1)], group='말끝으로 찾는 독일어', short='헷갈리는 말끝 견주기', note='%d묶음' % len(M['pairs']))


def genitiv_seiten(c, M):
    """2격으로 굳은 말: 갈래마다 한 페이지, 2격 표와 견주기"""
    alle = M['cards']
    karten = btn(UP + KA + 'genitiv', '2격으로 굳은 말 카드 %d장' % len(alle), True)
    eins = {g[0] for g in M['groups'] if g[2] == '한 낱말이 된 2격'}

    def zeile(x):
        w = re.search(r'\[([^\]]+)\]', x[6]).group(1)
        if x[6].startswith('['):
            w = w[0].lower() + w[1:]
        form = '<p class="n"><b>틀</b>%s</p>' % de_(x[5]) if x[5] else ''
        return '<li><p class="d" lang="de">%s<span class="ns-lv">%s</span></p><p class="k">%s</p>%s<p class="n"><b>%s</b><span lang="de">%s</span> → <span lang="de">%s</span></p><div class="ns-dia">%s</div>%s</li>' % (
            fett(x[3]), x[2], esc(x[4]), form, '본래 말' if x[1] in eins else '1격과 2격', esc(x[8]), esc(w), ex(fett(x[6]), esc(x[7])), notizen(x[10] if len(x) > 10 else 0))
    for g in M['groups']:
        name, h1, sub, womit = texte.GENITIV[g[0]]
        cs = [x for x in alle if x[1] == g[0]]
        body = sec('kurz', '한눈에 보기', words([(fett(x[3]), esc(x[4])) for x in cs]))
        body += '<section id="beispiele"><h2>1격과 2격, 예문</h2><ul class="ns-ka">%s</ul></section>' % ''.join(zeile(x) for x in cs)
        body += go('카드로 외우기', '이 표현들을 카드로 외우고, 빈칸에 맞는 2격을 고르고 쓰는 연습도 합니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + KA + 'genitiv/' + g[0], '이 표현들 카드로 보기') + karten)
        lv = [x for x in LEVELS if any(y[2] == x for y in cs)]
        FIND['gen', g[0]] = page(c, name, h1, sub, 'SODA Ausdrücke %s' % '–'.join([lv[0], lv[-1]] if len(lv) > 1 else lv), clip('%s %d개를 뜻과 1격, 예문으로 정리했습니다. %s' % (womit, len(cs), ', '.join('%s(%s)' % (ohne(x[3]), x[4]) for x in cs[:4])), 158), body,
                                 eyebrow='2격으로 굳은 말 · %s' % ' · '.join(lv), lead='<p>%s</p>' % esc(g[4]), toc=[('kurz', '한눈에 보기'), ('beispiele', '1격과 2격, 예문')], group='2격으로 굳은 말', short=esc(g[1]), note='%d개' % len(cs))
    name, h1, sub = texte.GENITIV['paare']
    body = sec('formen', '2격 표', ''.join('<h3>%s</h3>%s<p>%s</p>' % (esc(t), table(['1격 (누가)', '2격 (누구의)'], [[esc(a), esc(b)] for a, b in l], de_cols=(1,)), esc(n)) for t, l, n in M['forms']))
    teile, h = paare_teile(M)
    body += h + go('카드로 외우기', '2격이 그대로 굳은 표현을 카드로 외우고, 빈칸에 맞는 2격을 고르고 쓰는 연습을 합니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + KA + 'genitiv', '2격으로 굳은 말 카드 %d장' % len(alle)) + btn(UP + KA + 'genitiv/tabelle', '2격 요약표 인쇄하기', True))
    FIND['gen', 'paare'] = page(c, name, h1, sub, 'SODA Ausdrücke A2–C1', clip('독일어 2격의 관사와 형용사 어미를 표로 정리하고, wegen des Regens와 wegen dem Regen, das Auto meines Vaters와 das Auto von meinem Vater처럼 2격과 3격이 갈리는 문장을 %d묶음으로 견줬습니다.' % len(M['pairs']), 158), body,
                                eyebrow='2격으로 굳은 말 · A2–C1', lead='<p>2격은 「누구의, 무엇의」를 나타냅니다. 말할 때는 von + 3격으로 바꾸는 일이 많지만, eines Tages나 meines Erachtens처럼 2격 그대로 굳은 말은 바꾸어 쓸 수 없습니다.</p>',
                                toc=[('formen', '2격 표')] + [('t%d' % i, p) for i, (p, g) in enumerate(teile, 1)], group='2격으로 굳은 말', short='2격 표와 견주기', note='%d묶음' % len(M['pairs']))


def mir_seiten(c, M):
    """mir로 말하는 표현: 갈래마다 한 페이지, 견주기와 격 표"""
    alle = M['cards']
    karten = btn(UP + KA + 'mir', 'mir로 말하는 표현 카드 %d장' % len(alle), True)

    def zeile(x):
        form = '<p class="n"><b>틀</b>%s%s</p>' % ('<span lang="de">%s</span>' % esc(x[5]) if not re.search('[가-힣]', x[5]) else esc(x[5]), ' · 동사 <span lang="de">%s</span>' % esc(x[6]) if x[6] else '')
        return '<li><p class="d" lang="de">%s<span class="ns-lv">%s</span></p><p class="k">%s</p>%s<div class="ns-dia">%s</div>%s</li>' % (
            fett(x[3]), x[2], esc(x[4]), form, ex(fett(x[7]), esc(x[8])), ''.join('<p class="n"><b>%s</b>%s</p>' % (NOTE.get(a, '참고'), esc(b)) for a, b in (x[10] if len(x) > 10 else [])))
    for g in M['groups']:
        name, h1, sub, womit = texte.MIR[g[0]]
        cs = [x for x in alle if x[1] == g[0]]
        body = sec('kurz', '한눈에 보기', words([(fett(x[3]), esc(x[4])) for x in cs]))
        body += '<section id="beispiele"><h2>틀과 예문</h2><ul class="ns-ka">%s</ul></section>' % ''.join(zeile(x) for x in cs)
        body += go('카드로 외우기', '이 표현들을 카드로 외우고, mir와 mich 가운데 맞는 격을 고르고 쓰는 연습도 합니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + KA + 'mir/' + g[0], '이 표현들 카드로 보기') + karten)
        lv = [x for x in LEVELS if any(y[2] == x for y in cs)]
        FIND['mir', g[0]] = page(c, name, h1, sub, 'SODA Ausdrücke %s' % '–'.join([lv[0], lv[-1]] if len(lv) > 1 else lv), clip('%s %d개를 뜻과 틀, 예문으로 정리했습니다. %s' % (womit, len(cs), ' '.join(ohne(x[3]) for x in cs[:5])), 158), body,
                                 eyebrow='mir로 말하는 표현 · %s' % ' · '.join(lv), lead='<p>%s</p>' % g[5], toc=[('kurz', '한눈에 보기'), ('beispiele', '틀과 예문')], group='mir로 말하는 표현', short=esc(g[1]), note='%d개' % len(cs))
    name, h1, sub = texte.MIR['paare']
    body = sec('formen', '1격 · 3격 · 4격 표', table(['1격 (누가)', '3격 (누구에게)', '4격 (누구를)'], [[esc(a), esc(b), esc(d)] for a, b, d in M['forms']], de_cols=(1, 2)))
    teile = []
    for t, l, p in M['pairs']:
        if not teile or teile[-1][0] != p:
            teile.append((p, []))
        teile[-1][1].append((t, l))
    body += ''.join('<section id="t%d"><h2>%s</h2>%s</section>' % (i, esc(p), ''.join('<h3>%s</h3><ul class="ns-vo">%s</ul>' % (esc(t), ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e">%s</p></li>' % (esc(a), esc(b), esc(d)) for a, b, d in l)) for t, l in g)) for i, (p, g) in enumerate(teile, 1))
    body += go('카드로 외우기', 'mir와 mich 가운데 맞는 격을 고르고 쓰는 연습을 카드로 합니다. 무료이고 가입하지 않아도 됩니다.', btn(UP + KA + 'mir', 'mir로 말하는 표현 카드 %d장' % len(alle)) + btn(UP + KA + 'mir/tabelle', '요약표 인쇄하기', True))
    FIND['mir', 'paare'] = page(c, name, h1, sub, 'SODA Ausdrücke A1–C1', clip('Mir ist kalt와 Ich bin kalt, Das bringt mir nichts와 Das bringt mich nicht weiter처럼 비슷해 보이지만 뜻이나 격이 다른 독일어 문장을 %d묶음으로 견줬습니다. 인칭대명사의 3격과 4격 표도 있습니다.' % len(M['pairs']), 158), body,
                                eyebrow='mir로 말하는 표현 · A1–C1', lead='<p>mir는 3격, mich는 4격입니다. 느끼거나 받는 사람은 mir, 직접 영향을 받는 사람은 mich로 나타내는 일이 많지만, 동사마다 정해져 있어서 문장으로 외우는 것이 가장 확실합니다.</p>',
                                toc=[('formen', '격 표')] + [('t%d' % i, p) for i, (p, g) in enumerate(teile, 1)], group='mir로 말하는 표현', short='mir와 mich 견주기', note='%d묶음' % len(M['pairs']))


def redewendungen(c, I):
    """관용구: 주제마다 한 페이지, 속담, 뜻으로 찾기"""
    ton_ = {'구어': '구어체', '격식': '격식체'}
    alle = I['cards']

    def zeile(x):
        return '<li><p class="d" lang="de">%s<span class="ns-lv">%s</span></p><p class="k">%s</p><p class="n"><b>직역</b>%s</p><div class="ns-dia">%s</div>%s</li>' % (
            esc(ohne(x[3])), ' · '.join([x[2]] + ([ton_.get(x[8], x[8])] if x[8] else [])), esc(x[4]), esc(x[5]), ex(fett(x[6]), esc(x[7])), ''.join('<p class="n"><b>%s</b>%s</p>' % (NOTE.get(a, '참고'), esc(b)) for a, b in x[9]))

    def seite(name, h1, sub, cs, desc, lead, gr, short, karte_):
        body = sec('kurz', '한눈에 보기', words([(esc(ohne(x[3])), esc(x[4])) for x in cs]))
        body += '<section id="beispiele"><h2>직역과 예문</h2><ul class="ns-ka">%s</ul></section>' % ''.join(zeile(x) for x in cs)
        body += go('카드로 외우기', '독일어 관용구 %d개를 플래시카드로 외웁니다. 무료이고 가입하지 않아도 됩니다.' % len(alle), karte_ + btn(UP + KA + 'redewendung', '관용구 카드 %d장' % len(alle), True))
        lv = sorted({x[2] for x in cs})
        return page(c, name, h1, sub, 'SODA Redewendungen %s' % ('–'.join([lv[0], lv[-1]]) if len(lv) > 1 else lv[0]), clip(desc, 158), body, eyebrow='관용구 · %s' % ' · '.join(lv), lead='<p>%s</p>' % lead,
                    toc=[('kurz', '한눈에 보기'), ('beispiele', '직역과 예문')], group=gr, short=esc(short), note='%d개' % len(cs))
    for g in I['groups']:
        name, h1, sub = texte.REDEWENDUNG[g[0]]
        cs = [x for x in alle if x[1] == g[0]]
        zw = g[2] == '쌍둥이 표현'
        FIND['rdw', g[0]] = seite(name, h1, sub, cs, '%s %d개를 뜻과 직역, 예문으로 정리했습니다. %s' % (('독일어 쌍둥이 표현(Zwillingsformeln)' if zw else '독일어 관용구(Redewendungen)'), len(cs), ', '.join(ohne(x[3]) for x in cs[:5])), g[5],
                                  '쌍둥이 표현' if zw else '관용구', g[1], btn(UP + KA + 'redewendung/' + g[0], '이 표현들 카드로 보기'))
    sp = [x for x in alle if x[8] == '속담']
    FIND['rdw', 'spruch'] = seite('sprichwoerter', '독일어 속담 모음', '뜻과 직역, 예문', sp, '독일 사람들이 자주 쓰는 속담 %d개를 뜻과 직역, 예문으로 정리했습니다. %s' % (len(sp), ' · '.join(ohne(x[3]) for x in sp[:3])),
                                  '독일 사람들이 이야기 끝에 자주 덧붙이는 속담입니다. 한국 속담과 견주어 보면 쉽게 외울 수 있습니다.', '관용구', '속담', '')
    nr = {x[0]: x for x in alle}
    teile = []
    for t, l, p in I['syn']:
        if not teile or teile[-1][0] != p:
            teile.append((p, []))
        teile[-1][1].append((t, l))
    body = ''.join('<section id="t%d"><h2>%s</h2>%s</section>' % (i, esc(p), ''.join('<h3>%s</h3>%s' % (esc(t), words([(esc(ohne(nr[n][3])), esc(nr[n][4])) for n in l], 1)) for t, l in g)) for i, (p, g) in enumerate(teile, 1))
    body += go('카드로 외우기', '독일어 관용구 %d개를 플래시카드로 외웁니다.' % len(alle), btn(UP + KA + 'redewendung', '관용구 카드 %d장' % len(alle)))
    FIND['rdw', 'syn'] = page(c, 'redewendungen-nach-bedeutung', '독일어 관용구 뜻으로 찾기', '화가 나다 · 포기하다 · 속이다', 'SODA Redewendungen B1–C1', clip('하고 싶은 말의 뜻으로 독일어 관용구를 찾습니다. 화가 나다, 놀리다, 속이다, 바쁘다, 포기하다처럼 뜻이 비슷한 관용구끼리 %d묶음으로 모았습니다.' % len(I['syn']), 158), body,
                              eyebrow='관용구 · B1 · B2 · C1', lead='<p>한국어로 하고 싶은 말을 먼저 고르고, 그 뜻을 나타내는 독일어 관용구를 견주어 봅니다.</p>', toc=[('t%d' % i, p) for i, (p, g) in enumerate(teile, 1)], group='관용구', short='뜻으로 찾기', note='%d묶음' % len(I['syn']))


# ───────────────────────── 함께 쓰는 말 ─────────────────────────
VMP_GO = '동사와 전치사 짝 324개를 단어장 앱에서 플래시카드와 테스트로 외웁니다.'


def verbindungen(D, files):
    nvv, AN = sum(len(v) for v in D['nvv'].values()), D['adjektiv']
    c = cat('verbindungen', '동사와 전치사', 'Verbindungen', '독일어 동사와 전치사 결합 목록', '동사 + 전치사, 명사 + 동사, 형용사 + 명사', 'SODA Verben mit Präpositionen',
            'warten auf처럼 전치사와 함께 외워야 하는 독일어 동사 324개를 전치사별로, eine Entscheidung treffen 같은 명사와 동사 결합 %d개와 starker Kaffee 같은 형용사와 명사 결합 %d개를 레벨별로 모았습니다. 뜻과 예문이 있습니다.' % (nvv, len(AN['cards'])),
            '동사와 전치사, 명사와 동사, 형용사와 명사는 짝으로 외워야 합니다. 짝마다 뜻과 예문을 적었습니다.',
            [(VK + 'verben', '동사 + 전치사 외우기'), (VK + 'nomen', '명사 + 동사 외우기'), (KA + 'adjektiv', '형용사 + 명사 카드')])
    V = vmp_nach(D)
    order = sorted(V, key=lambda k: -len(V[k]))
    big = [k for k in order if len(V[k]) >= 7 and k != 'andere']
    rest = [r for k in order if k not in big for r in V[k]]

    def liste(rows):
        out = ''
        for lv in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2'):
            rs = [r for r in rows if r[0] == lv]
            if rs:
                out += '<h3>%s</h3><ul class="ns-vo">%s</ul>' % (lv, ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e" lang="de">%s</p><p class="e">%s</p>%s</li>' % (esc(r[1]), esc(r[2]), esc(r[3]), esc(r[4]), '<p class="e">의문사: <span lang="de">%s</span></p>' % esc(r[5]) if r[5] else '') for r in rs))
        return out
    for k in big:
        rs = V[k]
        cs = sorted({m.group(1) for r in rs for m in [re.search(r'\+ (Akk|Dat|Gen)', r[1])] if m})
        kas = ' · '.join({'Akk': '4격', 'Dat': '3격', 'Gen': '2격'}[x] for x in cs)
        body = sec('kurz', '%s%s 쓰는 동사 한눈에 보기' % (esc(k), josa(k, '과', '와')), words([(paar(r[1]), esc(r[2])) for r in rs]))
        body += sec('beispiele', '레벨별 예문', liste(rs))
        body += go('단어장에서 외우기', VMP_GO, btn(UP + VK + 'verben', '동사 + 전치사 외우기') + btn(UP + VK + 'verben/tabelle', '전치사 요약표', True))
        FIND['vmp', k] = page(c, 'verben-mit-' + slug(k), '%s%s 함께 쓰는 독일어 동사' % (k, josa(k, '과', '와')), '%s 등 %d개' % (re.sub(r' \+ \w+\.', '', rs[0][1]), len(rs)), 'SODA Verben mit Präpositionen', clip('전치사 %s%s 함께 쓰는 독일어 동사 %d개를 격(%s)과 뜻, 예문으로 정리했습니다. %s' % (k, josa(k, '과', '와'), len(rs), kas, ', '.join(re.sub(r' \+ \w+\.', '', r[1]) for r in rs[:6])), 158), body,
                              eyebrow='동사 + 전치사 · %s' % kas, lead='<p>동사마다 어떤 전치사를 쓰는지 정해져 있습니다. 전치사 %s%s 이 동사들과 함께 %s을 씁니다.</p>' % (esc(k), josa(k, '은', '는'), kas), toc=[('kurz', '한눈에 보기'), ('beispiele', '레벨별 예문')], group='동사 + 전치사', short='%s + 동사' % esc(k), note='%d개' % len(rs))
    if rest:
        body = sec('kurz', '한눈에 보기', words([(paar(r[1]), esc(r[2])) for r in rest])) + sec('beispiele', '레벨별 예문', liste(rest))
        body += go('단어장에서 외우기', VMP_GO, btn(UP + VK + 'verben', '동사 + 전치사 외우기') + btn(UP + VK + 'verben/tabelle', '전치사 요약표', True))
        page(c, 'verben-mit-anderen', '독일어 동사와 전치사 결합: 그 밖의 전치사', '%d개' % len(rest), 'SODA Verben mit Präpositionen', clip('durch, unter, zwischen, als처럼 드물게 쓰는 전치사와 함께 외워야 하는 독일어 동사 %d개를 뜻과 예문으로 정리했습니다. %s' % (len(rest), ', '.join(re.sub(r' \+ \w+\.', '', r[1]) for r in rest[:6])), 158), body,
             eyebrow='동사 + 전치사', lead='<p>자주 나오지는 않지만 짝으로 외워야 하는 동사와 전치사입니다.</p>', group='동사 + 전치사', short='그 밖의 전치사', note='%d개' % len(rest))
    for lv, rs in D['nvv'].items():
        body = sec('kurz', '%s 목록' % lv, words([(esc(r[0]), esc(r[1])) for r in rs]))
        body += sec('beispiele', '뜻과 예문', '<ul class="ns-vo">%s</ul>' % ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e" lang="de">%s</p><p class="e">%s</p>%s</li>' % (esc(r[0]), esc(r[1]), esc(r[2]), esc(r[3]), '<p class="e">비슷한 말: <span lang="de">%s</span></p>' % esc(r[4]) if r[4] else '') for r in rs))
        body += go('단어장에서 외우기', '명사와 동사 결합 %d개를 단어장 앱에서 플래시카드와 테스트로 외웁니다.' % nvv, btn(UP + VK + 'nomen', '명사 + 동사 외우기') + btn(UP + 'grammatik/#/L40', '기능동사 구문 배우기', True))
        FIND['nvv', lv] = page(c, 'nomen-verb-' + lv.lower(), '독일어 Nomen-Verb-Verbindungen %s 목록' % lv, '명사와 동사 결합 %d개' % len(rs), 'SODA Nomen-Verb-Verbindungen ' + lv, clip('독일어 %s 명사와 동사 결합(Nomen-Verb-Verbindungen) %d개를 뜻과 예문, 바꿔 쓸 수 있는 동사로 정리했습니다. %s' % (lv, len(rs), ', '.join(r[0] for r in rs[:5])), 158), body,
                               eyebrow='명사 + 동사 · ' + lv, lead='<p>명사가 정해진 동사와 짝을 이루는 표현입니다. 시험의 쓰기와 말하기에서 수준 높은 문장을 만들 때 씁니다.</p>', toc=[('kurz', '%s 목록' % lv), ('beispiele', '뜻과 예문')], group='명사 + 동사', lv=lv, short='명사 + 동사 ' + lv, note='%d개' % len(rs))
    for lv in ('A2', 'B1', 'B2', 'C1'):
        rs = [x for x in AN['cards'] if x[2] == lv]
        body = sec('kurz', '%s 목록' % lv, words([(esc(ohne(x[3])), esc(x[4])) for x in rs]))
        body += sec('beispiele', '뜻과 예문', '<ul class="ns-vo">%s</ul>' % ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e" lang="de">%s</p><p class="e">%s</p>%s</li>' % (
            esc(ohne(x[3])), esc(x[4]), fett(x[5]), esc(x[6]), ''.join('<p class="e">%s: %s</p>' % (NOTE.get(a, '참고'), esc(b)) for a, b in x[9])) for x in rs))
        body += go('카드로 외우기', '형용사와 명사 결합 %d개를 플래시카드로 외웁니다.' % len(AN['cards']), btn(UP + KA + 'adjektiv/' + lv, '%s 카드 열기' % lv) + btn(UP + 'grammatik/#/L23', '형용사 어미변화 배우기', True))
        FIND['an', lv] = page(c, 'adjektiv-nomen-' + lv.lower(), '독일어 형용사와 명사 연어 %s 목록' % lv, '함께 쓰는 짝 %d개' % len(rs), 'SODA Adjektiv-Nomen-Verbindungen ' + lv, clip('독일어 %s 형용사와 명사의 짝(Kollokationen) %d개를 뜻과 예문으로 정리했습니다. %s' % (lv, len(rs), ', '.join(ohne(x[3]) for x in rs[:6])), 158), body,
                              eyebrow='형용사 + 명사 · ' + lv, lead='<p>진한 커피는 starker Kaffee, 비싼 값은 hohe Preise처럼 명사마다 함께 쓰는 형용사가 정해져 있습니다. 한국어를 그대로 옮기지 않고 덩어리로 외웁니다.</p>', toc=[('kurz', '%s 목록' % lv), ('beispiele', '뜻과 예문')], group='형용사 + 명사', lv=lv, short='형용사 + 명사 ' + lv, note='%d개' % len(rs))
    body = '<section id="liste"><h2>한국어로는 같은 형용사 %d묶음</h2>%s</section>' % (len(AN['pairs']), ''.join('<h3>%s</h3><ul class="ns-vo">%s</ul>' % (esc(t), ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e">%s</p></li>' % (esc(a), esc(b), esc(d)) for a, b, d in l)) for t, l in AN['pairs']))
    body += go('카드로 외우기', '형용사와 명사 결합 %d개를 플래시카드로 외웁니다.' % len(AN['cards']), btn(UP + KA + 'adjektiv', '형용사 + 명사 카드 열기'))
    FIND['an', 'paare'] = page(c, 'adjektive-vergleich', '헷갈리는 독일어 형용사', '크다 · 낮다 · 넓다 · 심하다', 'SODA Adjektiv-Nomen-Verbindungen', clip('심하다는 stark, schwer, heftig 가운데 무엇일까요? 한국어로는 같은 말인데 독일어로는 다른 형용사를 쓰는 표현을 %d묶음으로 견줬습니다. hoch · groß, breit · weit, eng · nah의 차이도 있습니다.' % len(AN['pairs']), 158), body,
                               eyebrow='형용사 + 명사', lead='<p>한국어로는 같은 말이지만 독일어로는 명사에 따라 다른 형용사를 씁니다.</p>', group='형용사 + 명사', short='헷갈리는 형용사', note='%d묶음' % len(AN['pairs']))
    c['top'] = [FIND['vmp', k] for k in big[:8]] + [FIND['nvv', 'B1'], FIND['nvv', 'B2'], FIND['an', 'B1'], FIND['an', 'paare']]


# ───────────────────────── 단어 ─────────────────────────
FACH = {'biz': ('business', '비즈니스 독일어 단어', '회사 · 회의 · 계약 용어'), 'pfl': ('pflege', '독일어 간호 용어', '간호 · 돌봄 분야 단어'), 'mus': ('musik', '독일어 음악 용어', '음악 유학에 필요한 단어'),
        'phi': ('philosophie', '독일어 철학 용어', '철학 전공 단어'), 'kun': ('kunst', '독일어 미술 용어', '미술 · 디자인 유학에 필요한 단어'), 'tec': ('technik', '독일어 공학 용어', '기계 · 전기 · 제조 분야 단어'),
        'med': ('medizin', '독일어 의학 용어', '의사 · 병원 분야 단어'), 'ges': ('geschichte', '독일어 역사 용어', '역사 전공 단어')}


def wort(x):
    """자료의 낱말 → (독일어, 뜻, 품사, 정렬에 쓰는 글자)"""
    m = re.match(r'(.*?)\s*·\s*\[([^\]]*)\]\s*$', x['ko'])
    ko, pos = (m.group(1), m.group(2)) if m else (x['ko'], '')
    d = x['de'].replace('|', '')
    key = re.sub(r'^(der|die|das|der/die|sich)\s+', '', d)
    return d, ko, pos, slug(key) or key.lower()


def vo(rows):
    return '<ul class="ns-vo">%s</ul>' % ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e" lang="de">%s</p><p class="e">%s</p></li>' % (esc(d), esc(k), esc(a), esc(b)) for d, k, a, b in rows)


def abc(rows, make, pre='b'):
    """첫 글자마다 나눔: rows = [(정렬 글자, 값)]"""
    by = {}
    for k, v in sorted(rows, key=lambda r: r[0]):
        by.setdefault(k[0].upper() if k[0].isalpha() else '0', []).append(v)
    nav = '<ul class="ns-abc" aria-label="첫 글자로 찾기">%s</ul>' % ''.join('<li><a href="#%s-%s">%s</a></li>' % (pre, a.lower(), a if a != '0' else '#') for a in by)
    return nav + ''.join('<h3 id="%s-%s">%s</h3>%s' % (pre, a.lower(), a if a != '0' else '#', make(v)) for a, v in by.items())


def wortschatz(D, files):
    c = cat('wortschatz', '단어', 'Wortschatz', '독일어 단어 목록', 'A1 · A2 · B1 · B2 · C1 단어장 PDF', 'SODA Vokalab A1–C1',
            '독일어 A1 · A2 단어, B1 단어, B2 단어, C1 단어와 비즈니스 · 간호 · 의학 · 공학 · 음악 · 미술 · 철학 · 역사 용어를 뜻과 예문으로 모았습니다. 레벨별 단어장 PDF도 무료로 내려받습니다.',
            '레벨마다 시험에 자주 나오는 필수 단어를 품사별로 모았습니다. 모든 단어는 앱에서 퀴즈와 복습으로 외울 수 있습니다.',
            [('vokalab/', '단어장 앱 열기'), ('pdf/', '단어장 PDF 받기')])
    c['intro'] = pdfliste('시험용은 시험에 자주 나오는 필수 단어만, 전체는 그 레벨의 모든 단어를 담았습니다. 로그인하지 않아도 받을 수 있습니다.', *['vokalab/pdf/vokalab-%s-%s.pdf' % (l, a) for l in ('a12', 'b1', 'b2', 'c1') for a in ('exam', 'all')])
    for l in D['voka']['levels']:
        if l.get('cat') == 'kombi':                # 동사와 전치사 · 명사와 동사는 verbindungen() 이 따로 만듦
            continue
        W = [wort(x) + (x,) for x in l['words']]
        if l['id'] in FACH:
            sl, h1, sub = FACH[l['id']]
            body = '<section id="liste"><h2>%s %s개</h2>%s</section>' % (esc(h1), num(len(W)), abc([(w[3], (w[0], w[1], w[4]['ex'], w[4]['exKo'])) for w in W], vo))
            body += go('단어 외우기', '앱에서 퀴즈와 간격 복습으로 외웁니다. 인쇄용 단어장도 무료로 받을 수 있습니다.', btn(UP + 'vokalab/', '단어장 앱에서 외우기') + btn(UP + 'vokalab/pdf/vokalab-%s-all.pdf' % l['id'], 'PDF로 저장하기', True))
            desc = clip('%s %d개를 관사와 복수형, 한국어 뜻, 예문으로 정리했습니다. %s. 인쇄용 PDF 단어장도 무료로 받습니다.' % (h1, len(W), ', '.join(w[0].split(',')[0] for w in W[:6])), 158)
            FIND['wort', l['id']] = page(c, sl, h1, sub, 'SODA Vokalab ' + l['label'], desc, body, eyebrow='분야별 단어 · ' + l['label'], lead='<p>%s에서 쓰는 독일어 단어 %s개입니다. 명사는 관사와 복수형을 함께 적었습니다.</p>' % (esc(sub.replace(' 단어', '').replace(' 용어', '').replace('에 필요한', '').strip()), num(len(W))),
                                         act=btn(UP + 'vokalab/pdf/vokalab-%s-all.pdf' % l['id'], 'PDF로 저장하기') + btn(UP + 'vokalab/', '앱에서 외우기', True), group='분야별 단어', short=esc(h1), note='%s개' % num(len(W)))
            continue
        ls = l['label'].replace('·', ' · ')
        base = {'a12': 'a1-a2'}.get(l['id'], l['id'])
        X = [w for w in W if w[4].get('x')]
        parts = [('nomen-der', '남성 명사', 'der로 시작하는 명사', [w for w in X if w[2].startswith('명사') and w[0].startswith('der ')]),
                 ('nomen-die', '여성 명사', 'die로 시작하는 명사', [w for w in X if w[2].startswith('명사') and w[0].startswith('die ')]),
                 ('nomen-das', '중성 명사', 'das로 시작하는 명사', [w for w in X if w[2].startswith('명사') and w[0].startswith('das ')]),
                 ('verben', '동사', '격과 예문', [w for w in X if w[2].startswith('동사')]),
                 ('adjektive', '형용사와 부사', '뜻과 예문', [w for w in X if w[2].startswith(('형용사', '부사'))])]
        got = {id(w[4]) for p in parts for w in p[3]}
        rest = [w for w in X if id(w[4]) not in got]
        parts.append(('andere', '숙어 · 접속사 · 전치사', '뜻과 예문', rest))
        sub_pages = []
        for s, name, sb, ws in parts:
            if len(ws) < 12:
                continue
            body = '<section id="liste"><h2>%s 필수 %s %s개</h2>%s</section>' % (ls, name, num(len(ws)), abc([(w[3], (w[0], w[1], w[4]['ex'], w[4]['exKo'])) for w in ws], vo))
            body += go('단어 외우기', '앱에서 퀴즈와 간격 복습으로 외웁니다. 시험용 필수 단어만 골라 외울 수도 있습니다.', btn(UP + 'vokalab/', '단어장 앱에서 외우기') + btn(UP + 'vokalab/pdf/vokalab-%s-exam.pdf' % l['id'], '시험용 단어장 PDF', True))
            q = page(c, base + '-' + s, '독일어 %s %s' % (ls, name), '필수 단어 %s개와 예문' % num(len(ws)), 'SODA Vokalab ' + l['label'].replace('·', '–'), clip('독일어 %s 시험에 자주 나오는 %s %s개를 한국어 뜻과 예문으로 정리했습니다. %s' % (ls, name, num(len(ws)), ', '.join(w[0].split(',')[0].split(' / ')[0] for w in ws[:7])), 158), body,
                     eyebrow='%s 필수 단어 · %s' % (ls, sb), lead='<p>독일어 %s 시험에 자주 나오는 %s %s개입니다.%s</p>' % (ls, name, num(len(ws)), ' 관사와 복수형을 함께 외우세요.' if s.startswith('nomen') else ''), group=ls + ' 단어', lv=LEVELS[max(0, D['voka']['levels'].index(l))] if l['id'] != 'a12' else 'A2', short='%s %s' % (ls, name), note='%s개' % num(len(ws)))
            sub_pages.append((q, name, len(ws)))
        body = '<section id="teile"><h2>품사별로 예문과 함께 보기</h2><ul class="ns-li">%s</ul></section>' % ''.join('<li><a href="%s"><b>%s</b><span>%s개</span></a></li>' % (os.path.basename(q.path), esc(n), num(k)) for q, n, k in sub_pages)
        body += '<section id="liste"><h2>%s 필수 단어 %s개</h2>%s</section>' % (ls, num(len(X)), abc([(w[3], (esc(w[0]), esc(w[1]))) for w in X], lambda v: words(v)))
        body += go('단어 외우기', '%s 단어 전체 %s개를 앱에서 퀴즈와 간격 복습으로 외웁니다.' % (ls, num(len(W))), btn(UP + 'vokalab/', '단어장 앱에서 외우기') + btn(UP + 'vokalab/pdf/vokalab-%s-all.pdf' % l['id'], '전체 단어장 PDF', True))
        q = page(c, base, '독일어 %s 단어' % ls, '필수 단어 %s개와 단어장 PDF' % num(len(X)), 'SODA Vokalab ' + l['label'].replace('·', '–'), clip('독일어 %s 단어 %s개 가운데 시험에 자주 나오는 필수 단어 %s개를 ABC 순서로 모았습니다. 명사는 관사와 복수형, 동사와 형용사는 뜻과 예문을 함께 봅니다. 단어장 PDF도 무료로 받습니다.' % (ls, num(len(W)), num(len(X))), 158), body,
                 eyebrow='레벨별 단어', lead='<p>독일어 %s 시험에 자주 나오는 필수 단어 %s개입니다. 전체 단어 %s개는 PDF 단어장이나 앱에서 볼 수 있습니다.</p>' % (ls, num(len(X)), num(len(W))),
                 act=btn(UP + 'vokalab/pdf/vokalab-%s-exam.pdf' % l['id'], '시험용 단어장 PDF') + btn(UP + 'vokalab/pdf/vokalab-%s-all.pdf' % l['id'], '전체 단어장 PDF', True), group=ls + ' 단어', short='%s 필수 단어 전체' % ls, note='%s개' % num(len(X)))
        c['pages'].remove(q)
        c['pages'].insert(c['pages'].index(sub_pages[0][0]), q)
        FIND['wort', l['id']] = q
    c['top'] = [FIND['wort', k] for k in ('a12', 'b1', 'b2', 'c1', 'med', 'pfl', 'biz', 'mus')]


# ───────────────────────── 대화문 · 읽기 · 쓰기 ─────────────────────────
def dialoge(D, files):
    c = cat('dialoge', '대화문', 'Dialoge', '독일어 회화 대화문', '상황별 대화와 해석', 'SODA Sprechtraining A1–C1',
            '빵집, 식당, 병원, 집 구하기, 면접, 토론까지 독일어 회화 대화문 60편을 한국어 해석과 함께 모았습니다. A1부터 C1까지 레벨별로 고르고, 대화에 나온 표현도 정리했습니다.',
            '상황별 대화문을 한 줄씩 해석과 함께 읽습니다. 앱에서는 원어민 음성을 듣고 역할을 나눠 말해 볼 수 있습니다.',
            [('sprechtraining/', '음성 듣고 말하기 연습')])
    for lv, ds in D['sprech'].items():
        lname = {'MZ': '구어체'}.get(lv, lv)
        for d in ds:
            roles = d['roles']
            body = sec('dialog', '대화문과 해석', dialog([(roles.get(t['r'], t['r']), t['de'], t['ko']) for t in d['turns']], 'is-main'))
            body += sec('ausdruecke', '대화에 나온 표현', ''.join('<h3>%s</h3>%s' % (esc(g['group']), words([(esc(i['de']), esc(i['ko'])) for i in g['items']], 1)) for g in d['redemittel']))
            body += go('소리 내어 연습하기', '원어민 음성을 듣고 한 역할을 맡아 말해 봅니다. 녹음해서 비교할 수도 있습니다.', btn(UP + 'sprechtraining/#/%s/%02d' % (lv.lower(), d['no']), '음성 듣고 연습하기'))
            ko = d['titleKo']
            desc = clip('독일어 회화 %s 대화문 「%s」. %s 한 줄씩 한국어 해석을 달고 대화에 나온 표현을 정리했습니다. %s' % (lname, d['title'], d['intro'], ' '.join(t['de'] for t in d['turns'][:2])), 158)
            FIND['dia', lv, d['no']] = page(c, '%s-%s' % (lv.lower(), slug(d['title'])), '독일어 회화: %s' % ko, d['title'], 'SODA Sprechtraining ' + (lv if lv != 'MZ' else 'MZ'), desc, body, eyebrow='%s · %s' % (lname, esc(d['typeKo'])), lead='<p>%s</p>' % esc(d['intro']),
                                            group={'MZ': '친구끼리 쓰는 구어체 대화'}.get(lv, lv + ' 대화문'), lv=lv if lv != 'MZ' else '', short=esc(ko), note='<span lang="de">%s</span>' % esc(d['title']))
    c['top'] = [FIND['dia', a, b] for a, b in (('A1', 1), ('A1', 4), ('A1', 3), ('A2', 1), ('A2', 2), ('B2', 1), ('MZ', 1))]


def lesetexte(D, files):
    c = cat('lesetexte', '읽기 지문', 'Lesetexte', '독일어 독해 지문', '해석과 단어 정리', 'SODA Lesetraining A1–C1',
            '독일어 독해 지문 150편을 A1부터 C1까지 레벨별로 모았습니다. 문단마다 한국어 해석이 있고, 지문에 나온 단어와 숙어, 문법을 함께 정리했습니다.',
            '이메일, 안내문, 기사, 인터뷰, 이야기를 레벨에 맞춰 읽습니다. 문단마다 해석이 있고 앱에서는 독해 문제를 풀 수 있습니다.',
            [('lesetraining/', '독해 문제 풀기')])
    for lv, ts in D['lese'].items():
        for d in ts:
            body = sec('text', '지문과 해석', '<div class="ns-txt">%s</div>' % ''.join('<div class="ns-ex"><p lang="de"%s>%s</p><p>%s</p></div>' % (' class="m"' if q.get('style') else '', esc(q['de']).replace('\n', '<br>'), esc(q['ko']).replace('\n', '<br>')) for q in d['paragraphs']))
            body += sec('wortschatz', '지문에 나온 단어', words([(esc(v['de']), esc(v['ko'])) for v in d['vocab']]))
            body += sec('ausdruecke', '숙어와 표현', '<ul class="ns-vo">%s</ul>' % ''.join('<li><p class="w"><b lang="de">%s</b><span>%s</span></p><p class="e" lang="de">%s</p><p class="e">%s</p></li>' % (esc(v['de']), esc(v['ko']), esc(v['ex']), esc(v['exko'])) for v in d['phrases']))
            gr = ''
            for g in d['grammar']:
                gr += '<h3>%s</h3><p>%s</p>%s<div class="ns-box">%s</div>%s' % (esc(g['title']), bold(g['explain']), '<p class="ns-tip"><b>%s</b></p>' % esc(g['pattern']) if g.get('pattern') else '', ''.join(ex(esc(x['de']), esc(x['ko'])) for x in g['examples']), '<p class="ns-tip">%s</p>' % bold(g['tip']) if g.get('tip') else '')
            body += sec('grammatik', '지문 속 문법', gr)
            body += go('독해 문제 풀기', '이 지문으로 내용 확인 문제와 바꿔 말하기 문제를 풉니다. 정답의 근거도 볼 수 있습니다.', btn(UP + 'lesetraining/#/%s/%02d' % (lv.lower(), d['no']), '이 지문 문제 풀기'))
            desc = clip('독일어 독해 %s 지문 「%s」(%s). %s 문단별 한국어 해석과 단어 %d개, 숙어, 문법 설명이 있습니다.' % (lv, d['title'], re.sub(r'\s*\(.*?\)', '', d['typeKo']), d['intro'], len(d['vocab'])), 158)
            FIND['lese', lv, d['no']] = page(c, '%s-%s' % (lv.lower(), slug(d['title'])[:60].strip('-')), '독일어 독해 %s: %s' % (lv, d['titleKo'].rstrip('.')), d['title'], 'SODA Lesetraining ' + lv, desc, body, eyebrow='%s · %s' % (lv, esc(d['typeKo'])), lead='<p>%s</p>' % esc(d['intro']), toc=toc_of(body),
                                             group=lv + ' 지문', lv=lv, short=esc(d['titleKo']), note='<span lang="de">%s</span>' % esc(d['title']))
    c['top'] = [FIND['lese', a, b] for a, b in (('A1', 1), ('A1', 7), ('A2', 1), ('A2', 28), ('B1', 1), ('B2', 1), ('C1', 1))]


def schreiben(D, files):
    c = cat('schreiben', '쓰기 예시', 'Schreiben', '독일어 쓰기 예시', '이메일 · 의견 글 · 지원서', 'SODA Schreibtraining A1–C1',
            '독일어 이메일, 초대장, 항의 편지, 의견 글, 지원서, 그래프 설명 예시 100편을 한국어 해석과 함께 모았습니다. Goethe · telc · TestDaF 쓰기 시험과 같은 유형의 과제와 표현, 자주 틀리는 문장이 있습니다.',
            '쓰기 과제마다 예시 글과 해석, 글의 짜임, 바로 쓸 수 있는 표현을 정리했습니다.',
            [('schreibtraining/', '직접 써 보기')])
    for d in D['schreib']:
        lv = d['level']
        a, k = d['aufgabe'], d['aufgabe']['ko']
        body = sec('aufgabe', '쓰기 과제', '<div class="ns-box"><div class="ns-ex"><p lang="de">%s</p><p>%s</p></div>%s</div>' % (esc(a['lead']), esc(k['lead']), ''.join(ex(esc(x), esc(y)) for x, y in zip(a['punkte'], k['punkte'])) + (ex(esc(a['close']), esc(k['close'])) if a.get('close') else '')))
        m = d['muster']
        body += sec('muster', '예시 글과 해석', '<div class="ns-txt">%s</div>' % ''.join('<div class="ns-ex"><p lang="de">%s</p><p>%s</p></div>' % (esc(x).replace('\n', '<br>'), esc(y).replace('\n', '<br>')) for x, y in zip(m['de'], m['ko'])))
        if m.get('notes'):
            body += sec('erklaerung', '예시 글에서 볼 점', '<ul class="ns-vo">%s</ul>' % ''.join('<li><p class="w"><b lang="de">%s</b></p><p class="e">%s</p></li>' % (esc(n['de']), esc(n['ko'])) for n in m['notes']))
        body += sec('aufbau', '글의 짜임', table(['순서', '예'], [['%s<small lang="de">%s</small>' % (esc(x['ko']), esc(x['de'])), esc(x['ex'])] for x in d['aufbau']], 'k1 st', (1,)))
        body += sec('redemittel', '바로 쓰는 표현', ''.join('<h3>%s</h3>%s' % (esc(g['g']), words([(esc(x), esc(y)) for x, y in g['items']], 1)) for g in d['redemittel']))
        if d.get('fehler'):
            body += sec('fehler', '자주 틀리는 문장', wrong([(esc(f['f']), esc(f['r']), esc(f['e'])) for f in d['fehler']]))
        if d.get('tipps'):
            body += sec('tipps', '쓰기 요령', '<ul class="ns-ul">%s</ul>' % ''.join('<li>%s</li>' % esc(t) for t in d['tipps']))
        body += go('직접 써 보기', '같은 과제로 글을 쓰고 예시 글과 비교합니다. 쓰는 동안 표현과 확인 목록을 볼 수 있습니다.', btn(UP + 'schreibtraining/#/%s/%02d' % (lv.lower(), d['no']), '이 과제로 써 보기'))
        ex_ = d['exam'].split(' · ')[0]
        desc = clip('독일어 쓰기 %s 예시: %s(%s). %s 과제와 예시 글, 한국어 해석, 글의 짜임, 바로 쓰는 표현을 정리했습니다.' % (lv, d['titleKo'], d['typeKo'], ex_ + '.' if '유형' in ex_ else ''), 158)
        FIND['schr', d['id']] = page(c, '%s-%s' % (lv.lower(), slug(d['title'])[:60].strip('-')), '독일어 쓰기 %s: %s' % (lv, d['titleKo']), d['typeKo'] + ' 예시와 해석', 'SODA Schreibtraining ' + lv, desc, body, eyebrow='%s · %s' % (lv, esc(d['typeKo'])), lead='<p>%s</p>' % esc(d['intro']), toc=toc_of(body),
                                     group=lv + ' 쓰기', lv=lv, short=esc(d['titleKo']), note=esc(d['typeKo']))
    c['top'] = [FIND['schr', k] for k in ('a1-03', 'a1-01', 'a2-01', 'b1-01', 'b1-03', 'b2-01', 'b2-04', 'c1-05')]


# ───────────────────────── 발음 · 듣기 ─────────────────────────
def aussprache(D, files):
    c = cat('aussprache', '발음', 'Aussprache', '독일어 발음 듣기', '소리 23가지 규칙과 연습 단어', 'SODA Aussprachetraining A1–C1',
            '독일어 발음 규칙을 소리 23가지로 나눠 정리했습니다. ü · ö, ch, r, z, -er, 강세와 억양까지 입 안 그림과 독일어 음성으로 익히고, 비슷한 단어를 구별하고 문장으로 연습합니다.',
            '소리마다 입 모양 그림, 소리 내는 순서, 연습 단어와 문장이 있습니다. 단추를 누르면 소리를 들을 수 있습니다.',
            [('aussprachetraining/', '녹음하고 발음 점수 받기')])
    L = D['laute']
    de_ = lambda t: re.sub(r'\{([^}]*)\}', r'<b lang="de">\1</b>', esc(t))      # 설명 글의 {…} 는 독일어
    klar = lambda w: re.sub(r'[|*+]', '', w)

    def laut(w):
        """「T|*ü|r」 → T<b>ü</b>r: 연습하는 소리만 굵게"""
        return ''.join('<b>%s</b>' % esc(x[1:].rstrip('+')) if x.startswith('*') else esc(x.rstrip('+')) for x in w.split('|'))

    def pfad(t, frage=False):
        return 'aussprachetraining/audio/%s%s-f.mp3' % (slug(t), '-q' if frage or t.rstrip().endswith('?') else '')
    grp = {'v': '모음', 'k': '자음', 'w': '단어의 소리', 's': '문장의 소리'}
    for u in L['units']:
        sl, h1, sub, note = texte.LAUTE[u['id']]
        body = ''
        if u.get('mund'):
            bilder_ = ''.join('<li>%s<p>%s</p></li>' % (L['svg'][n].replace('aria-label=""', 'aria-label="입 안 그림: %s"' % att(plain(de_(t)))), de_(t)) for n, t in u['mund'])
            body += sec('mund', '입 모양', '<ul class="ns-mu">%s</ul>' % bilder_)
        body += sec('wie', '소리 내는 법', '<ol class="ns-st">%s</ol>' % ''.join('<li><b>%d</b><p>%s</p></li>' % (i, de_(t)) for i, t in enumerate(u['how'], 1)) + '<p class="ns-tip"><b>한국어와 다른 점</b> %s</p>' % de_(u['dif']))
        if u.get('rule'):
            body += sec('regel', '글자와 소리', table(['규칙', '보기'], [[de_(r), '<span class="ns-ws">%s</span>' % ''.join('<span class="ns-w">%s<span lang="de">%s</span></span>' % (ton(pfad(klar(w)), klar(w)), laut(w)) for w in ws) if ws else '–'] for r, ws in u['rule']], 'mt'))
        art = u.get('q')
        if art == 'silben':
            body += sec('hoeren', '음절 세어 보기', '<p>모음이 있는 곳만 음절이 됩니다. 듣고 몇 음절인지 세어 보세요.</p>' + table(['낱말', '뜻', '음절 수'], [['<span class="ns-w">%s<span lang="de"><b>%s</b></span></span>' % (ton(pfad(klar(w)), klar(w)), esc(klar(w))), esc(k), str(n)] for w, k, n in u['p']], 'mt'))
        elif art == 'akzent':
            rows = []
            for w, k, n in u['p']:
                t = w.split('-')
                rows.append(['<span class="ns-w">%s<span lang="de">%s</span></span>' % (ton(pfad(w.replace('-', '')), w.replace('-', '')), ' · '.join('<b>%s</b>' % esc(x) if i == n else esc(x) for i, x in enumerate(t))), esc(k), '%d번째 음절' % (n + 1)])
            body += sec('hoeren', '강세 자리 듣기', '<p>굵은 글씨가 강세가 있는 음절입니다. 그 음절만 더 길고 세게 들립니다.</p>' + table(['낱말', '뜻', '강세'], rows, 'mt'))
        elif art == 'melodie':
            body += sec('hoeren', '같은 말, 다른 억양', '<p>글자는 비슷해도 끝이 내려가면 말을 마친 것이고, 올라가면 묻는 것입니다.</p>' + table(['말하기 ↘', '묻기 ↗'], [['<span class="ns-w">%s<span><span lang="de">%s</span><small>%s</small></span></span>' % (ton(pfad(a), a), esc(a), esc(b)), '<span class="ns-w">%s<span><span lang="de">%s</span><small>%s</small></span></span>' % (ton(pfad(x, True), x), esc(x), esc(y))] for a, b, x, y in u['p']], 'mt'))
        else:
            body += sec('hoeren', '비슷한 단어 구별하기', '<p>두 단어를 번갈아 듣고 어디가 다른지 확인하세요. 구별해서 들을 수 있어야 고쳐 말할 수 있습니다.</p>' + table(None, [['<span class="ns-w">%s<span><span lang="de">%s</span><small>%s</small></span></span>' % (ton(pfad(klar(a)), klar(a)), laut(a), esc(b)), '<span class="ns-w">%s<span><span lang="de">%s</span><small>%s</small></span></span>' % (ton(pfad(klar(x)), klar(x)), laut(x), esc(y))] for a, b, x, y in u['p']], 'mt'))
        if u['w']:
            body += sec('woerter', '연습 단어', tonliste([(pfad(klar(w)), laut(w), esc(k)) for w, k in u['w']]))
        body += sec('saetze', '연습 문장', tonliste([(pfad(x[0]), esc(x[0]), esc(x[1])) for x in u['s']], 'c1'))
        body += go('따라 말하고 확인하기', '앱에서 이 소리를 듣고 구별하는 문제를 풀고 녹음해서 모범 발음과 비교합니다. 회원은 발음 점수도 받습니다.', btn(UP + 'aussprachetraining/#/' + u['id'], '이 소리 연습하기'))
        ipa = ' · '.join('[%s]' % x for x in u['ipa'])
        beisp = ', '.join(klar(w) for w, _ in u['w'][:4]) or ' '.join(x[0] for x in u['s'][:2])
        desc = clip('%s %s %s 등 연습 단어와 문장을 음성으로 듣고 비슷한 단어와 구별합니다.' % (h1 + '을 입 안 그림과 함께 설명합니다.', plain(de_(u['sum'])), beisp), 158)
        FIND['laut', u['id']] = page(c, sl, h1, sub, 'SODA Aussprachetraining', desc, body, eyebrow='%s · %s · %s' % (grp[u['g']], '<span lang="de">%s</span>' % esc(u['de']), esc(ipa)), lead='<p>%s</p>' % de_(u['sum']), toc=toc_of(body),
                                         group=grp[u['g']], short=esc(h1.replace('독일어 ', '')), note=note)
    c['top'] = [FIND['laut', k] for k in ('ue', 'oe', 'ich', 'ach', 'r', 'er', 's', 'sch', 'akzent')]


def hoertexte(D, files):
    H = D['hoer']
    c = cat('hoertexte', '듣기 자료', 'Hörtexte', '독일어 듣기 연습', '음원과 스크립트, 해석', 'SODA Hörtraining A1–C1',
            '독일어 듣기 자료 %d편을 A1부터 C1까지 레벨별로 모았습니다. 음원을 바로 듣고, 한 문장씩 다시 들으며 스크립트와 한국어 해석을 확인합니다. 단어와 내용 확인 문제도 있습니다.' % len(H),
            '대화, 안내 방송, 인터뷰, 뉴스, 강연을 레벨에 맞춰 듣습니다. 문장마다 단추가 있어 놓친 곳만 다시 들을 수 있습니다.',
            [('hoertraining/', '듣기 훈련 앱 열기')])
    for h in H:
        lv, no = h['id'].split('_')
        art = h['meta'].replace('\u00a0', ' ').split(' · ')[0]
        zeit = '%d분 %02d초' % (int(h['dur'] + .5) // 60, int(h['dur'] + .5) % 60) if h['dur'] >= 60 else '%d초' % int(h['dur'] + .5)
        lage = h['lage'].split(' · ')[0]
        body = sec('ton', '음원', '<audio id="ns-au" class="ns-au" controls preload="none" src="%s"></audio><p lang="de">%s</p>' % (att(mp3('hoertraining/audio/%s.mp3' % h['audio'].lower().replace('_', '-'))), esc(lage)))
        body += sec('woerter', '먼저 볼 단어', words([(esc(v['w']), esc(v['m'])) for v in h['voc']]))
        zeilen = ''.join('<div><dt>%s</dt><dd><p lang="de">%s</p><p>%s</p></dd><button type="button" class="ns-ton" data-von="%.2f" data-bis="%.2f" aria-label="%d번째 줄 듣기">%s</button></div>' % (
            esc(z['sp']), esc(z['de']), esc(z['ko']), max(0, z['t'][0] - .06), z['t'][1] + .08, i, LAUT) for i, z in enumerate(h['lines'], 1))
        body += sec('text', '스크립트와 해석', '<dl class="ns-dia is-main mt">%s</dl>' % zeilen)
        body += sec('saetze', '외워 둘 문장', ''.join('<div class="ns-box">%s</div>' % ''.join(ex(esc(x['de']), esc(x['ko'])) for x in h['satz']) for _ in [0]))
        qs = ''
        for i, q in enumerate(h['q'][:3], 1):
            ans = q['o'][q['a']] if isinstance(q['a'], int) and q['a'] < len(q['o']) else ''
            if not ans:
                continue
            qs += '<div class="ns-qa"><p lang="de"><b>%d. %s</b></p><ol>%s</ol><details><summary>답과 풀이</summary><p><b lang="de">%s</b><br>%s</p></details></div>' % (i, esc(q['de']), ''.join('<li lang="de">%s</li>' % esc(o) for o in q['o']), esc(ans), esc(q['e']))
        if qs:
            body += sec('fragen', '내용 확인 문제', qs)
        body += go('문제까지 풀며 듣기', '앱에서는 문제 %d개를 풀고, 놓친 문장을 골라 듣고, 받아쓰고, 따라 말하는 순서로 이 자료를 훈련합니다.' % len(h['q']), btn(UP + 'hoertraining/#/%s/%s' % (lv.lower(), no), '이 자료로 듣기 훈련'))
        desc = clip('독일어 듣기 %s 자료 「%s」(%s, %s). 음원과 스크립트, 한국어 해석, 단어 %d개가 있습니다. %s' % (lv, h['ko'], art, zeit, len(h['voc']), ' '.join(z['de'] for z in h['lines'][:2])), 158)
        p = page(c, '%s-%s' % (lv.lower(), texte.HOER_SL.get(h['id']) or slug(h['de'])[:60].strip('-')), '독일어 듣기 %s: %s' % (lv, h['ko'].replace(' — ', ' – ').rstrip('.')), h['de'].replace(' — ', ' – '), 'SODA Hörtraining ' + lv, desc, body, eyebrow='%s · %s · %s' % (lv, esc(art), zeit),
                 lead='<p>%s 분량의 듣기 자료입니다. 처음에는 스크립트를 보지 않고 듣고, 놓친 문장은 옆의 단추로 다시 들으세요.</p>' % zeit, toc=toc_of(body),
                 group=lv + ' 듣기', lv=lv, short=esc(h['ko'].replace(' — ', ' – ')), note=esc(art) + ' · ' + zeit)
        p.ld = {'audio': {'@type': 'AudioObject', 'name': h['de'], 'contentUrl': B.SITE + 'hoertraining/audio/%s.mp3' % h['audio'].lower().replace('_', '-'), 'encodingFormat': 'audio/mpeg', 'inLanguage': 'de',
                          'duration': 'PT%dM%dS' % (int(h['dur'] + .5) // 60, int(h['dur'] + .5) % 60)}}
        FIND['hoer', h['id']] = p
    c['top'] = [FIND['hoer', k] for k in ('A1_01', 'A1_05', 'A1_08', 'A2_01', 'A2_05', 'B1_01', 'B1_04', 'B2_02', 'C1_03')]


import hand                                                      # noqa: E402  (손으로 쓰는 묶음: tools/hand/)

ALLE = [hand.grundlagen, hand.auf_deutsch, aussprache, grammatik, tabellen, praepositionen, vorsilben, verben, unterschiede, ausdruecke, verbindungen, wortschatz, dialoge, hoertexte, lesetexte, schreiben, hand.pruefungen]


def alle(D, files, only=None):
    for f in ALLE:
        if only and f.__name__ not in only and f.__name__ != 'grammatik':
            continue
        f(D, files)


# ───────────────────────── 이어서 볼 내용 ─────────────────────────
GRAM_REL = {  # 묶음의 페이지 → 관련 문법 과
    'verb': ['05', '13', '12', '30'], 'refl': ['17', '12'], 'mod': ['10', '13', '36'],
}


def verlinken(D):
    """페이지 끝에 앞뒤 페이지와 관련 페이지 링크를 답니다."""
    G = lambda n: FIND.get(('gram', n))
    PFADE = {q.path: q for q in B.PAGES}
    for c in B.CATS:
        ps_ = c['pages']
        for i, p in enumerate(ps_):
            r, seen = [], {p.path}

            def add(q, label=None):
                if q and q.path not in seen:
                    seen.add(q.path)
                    r.append((rel(q), label or esc(q.h1), q.note if not label else ''))
            cid, key = c['id'], os.path.basename(p.path)[:-5]
            for u in hand.RELS.get(p.path, []) + hand.DAZU.get(p.path, []):
                if u.endswith('/'):                              # 묶음의 목록
                    z = next((x for x in B.CATS if x['id'] == u[:-1]), None)
                    if z and u not in seen:
                        seen.add(u)
                        r.append(('../' + u, esc(z['h1']), esc(z['sub'])))
                else:
                    add(PFADE.get(u))
            if cid == 'aussprache':
                add(FIND.get(('hand', 'alphabet')))
            elif cid == 'hoertexte':
                add(FIND.get(('hand', p.lv.lower())))
                add(FIND.get(('laut', {'A1': 'laenge', 'A2': 'er', 'B1': 'akzent', 'B2': 'bindung', 'C1': 'melodie'}[p.lv])))
            elif cid == 'grammatik':
                n = next(k for k, v in texte.GRAMMATIK.items() if v[0] == key)
                add(G('%02d' % (int(n) + 1)))
                add(G('%02d' % (int(n) - 1)))
                for t, ns in TAB_REL.items():
                    if n in ns:
                        add(FIND.get(('tab', t)))
            elif cid == 'tabellen':
                for n in TAB_REL.get(key, [])[:4]:
                    add(G(n))
            elif cid == 'praepositionen':
                w = p.h1.split(' ')[-1]
                add(FIND.get(('vmp', w)))
                add(G('15' if '3격 · 4격' in p.group else '16' if '2격' in p.group else '14'))
                add(FIND.get(('tab', 'praepositionen')))
            elif cid == 'vorsilben':
                add(G('11'))
                add(G('35'))
            elif cid == 'verben':
                kind = 'refl' if p.group == '재귀동사' else 'mod' if p.group == '화법조동사' else 'verb'
                inf = p.h1.split(' ')[-2]
                add(FIND.get(('nu', inf)))
                add(FIND.get(('vv', inf)))
                for n in GRAM_REL[kind][:3]:
                    add(G(n))
                add(FIND.get(('tab', 'konjugation')))
            elif cid == 'unterschiede':
                for q in getattr(p, 'nu', []):
                    add(q)
                add(FIND.get(('vv', key)))
            elif cid == 'verbindungen':
                w = re.split(r'[와과] ', p.h1)[0]
                add(FIND.get(('praep', w)))
                add(G('18' if p.group.startswith('동사') else '40'))
                add(G('34') if p.group.startswith('동사') else None)
            elif cid == 'wortschatz':
                for k in ('a12', 'b1', 'b2', 'c1'):
                    add(FIND.get(('wort', k)))
            elif cid == 'dialoge':
                add(FIND.get(('red', DIA_RED.get(p.eyebrow.split(' · ')[-1], '자기소개·인사'))))
            elif cid == 'schreiben':
                if '이메일' in p.sub or '메일' in p.sub or '편지' in p.sub or '메시지' in p.sub:
                    add(FIND.get(('biz', 'mail1')) if p.lv in ('B1', 'B2', 'C1') else None)
                add(FIND.get(('red', '의견 말하기')) if '의견' in p.sub or '토론' in p.sub or '논증' in p.sub else None)
            # 같은 묶음의 다음 · 앞 페이지
            same = [q for q in ps_ if q.group == p.group]
            j = same.index(p)
            for q in (same[j + 1:j + 3] or []) + same[max(0, j - 1):j] + same[:2]:
                if len(r) >= 6:
                    break
                add(q)
            p.body += links('이어서 볼 내용', r[:6])


TAB_REL = {'nomen': ['01', '02', '16'], 'artikel': ['03', '08', '22', '01'], 'pronomen': ['04', '17', '29', '22'], 'konjugation': ['05', '10', '12', '13'], 'tempus-passiv-konjunktiv': ['26', '31', '30', '33'],
           'verben-ergaenzungen': ['18', '17', '28', '15'], 'adjektive': ['23', '24', '25', '34'], 'praepositionen': ['14', '15', '16', '37'], 'konnektoren': ['19', '20', '27', '37'], 'wortstellung-negation': ['06', '09', '20', '45'],
           'modalpartikeln-vermutung': ['21', '36'], 'zahlen-zeit': ['07', '06']}
DIA_RED = {'쇼핑': '쇼핑', '자기소개': '자기소개·인사', '길 찾기': '길 묻기', '식당': '식당', '전화': '전화', '여행': '교통·숙박', '여가': '일상 대화·취미', '주거': '집·주거', '일상': '일상 대화·취미', '우체국': '은행·우체국·관공서', '관공서': '은행·우체국·관공서',
           '직장': '직장·학교', '토론': '의견 말하기', '항의': '반대·이의 제기', '방송 토론': '의견 말하기', '상담': '되묻기·확인', '조언': '공감·위로', '계획': '약속 잡기', '친구': '감정 표현하기', '음식': '초대·부탁에 답하기', '직장 동료': '직장·학교', '이동': '교통·숙박'}
