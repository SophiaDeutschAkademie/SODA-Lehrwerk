"""부록 「암기 노트」의 인쇄용 PDF(grammatik-pdf/syntalab-anhang.pdf). 종이를 반으로 접어 외우는 모양이다.

pdf-build.py 가 불러 쓰는 파일이라 혼자 실행하지 않는다(python3 grammatik/tools/pdf-build.py anhang).
글꼴 · Chrome 은 pdf-build.py 의 것을 쓰고(P), 모양은 pdf-merk.css, 폭 맞추기와 쪽 나누기는 pdf-merk.js 에 있다.
표의 내용과 차례는 anhang-build.py 의 PARTS 와 block_html() 에서 읽는다(과에 있는 표 그대로).

쪽 구성 — A4 가로. 왼쪽 반은 완성된 표, 오른쪽 반은 같은 표에서 외울 말만 비운 것이다. 줄 하나(.r)가 두 반에 걸쳐 있어
답과 빈칸이 늘 같은 높이에 온다. 가운데 점선에서 왼쪽을 뒤로 접으면 빈칸만 보이고, 펴면 바로 옆에 답이 있다.
    1쪽       쓰는 법 · 기호
    2–3쪽     차례
    4쪽부터   열두 주제. 주제마다 새 쪽에서 시작하고, 표는 쪽을 넘기지 않는다(긴 목록만 CFG 의 chunk 로 나눈다)

무엇을 비울지는 아래 CFG 에 표마다 적는다. 부록에 표를 새로 넣고 CFG 에 적지 않으면 첫 칸만 보이는 기본 모양이 되고 도구가 「참고」로 알린다.
만든 뒤에는 원본의 낱말이 왼쪽 반에 빠짐없이 있는지 세어 보고, 빠진 것이 있으면 멈춘다(check_words).
전체 PDF(syntalab.pdf) 끝의 부록도 이 쪽들이다: build(base=앞의 쪽 수)가 쪽 번호를 이어 세어 만들고 attach() 가 교재 뒤에 붙인다.
"""
import collections
import html as H
import importlib.util
import json
import os
import re
import sys

from bs4 import BeautifulSoup, NavigableString

P = None                                             # pdf-build.py (불러 온 쪽이 넣어 준다)
FILES = ('pdf-merk.py', 'pdf-merk.css', 'pdf-merk.js')
FONT_NAMES = ('Inter', 'Pretendard', 'Lora')         # PDF 에 들어가도 되는 글꼴
FRONT = 3                                            # 본문 앞의 쪽 수(쓰는 법 1 + 차례 2)
esc = H.escape
# 전체 교재에 붙일 때 두 문서 사이의 링크: 이 주소로 적어 두고 attach() 가 그 쪽을 직접 가리키게 바꾼다(TO + 부 번호 · 0 은 첫 쪽 · toc 은 책의 목차)
TO = 'https://anhang.invalid/'
WJ = '\u2060'                                        # 줄이 바뀌지 않는 폭 없는 글자
HAN = re.compile('[가-힣]')


def _load_anhang():
    spec = importlib.util.spec_from_file_location('anhang_build', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'anhang-build.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


ab = _load_anhang()                                  # PARTS(부록의 차례)와 block_html(블록 이름 → 과의 HTML)


# ════════════════════════════════════════════════════════════════ 원본 읽기: 칸의 글을 조각으로
class S:
    """글 조각: t 글, b 굵게(strong), e 어미(x-e), k 예외 어미(x-k), m 빈칸 쪽에서 hide 가림 · show 굵어도 보임"""
    __slots__ = ('t', 'b', 'e', 'k', 'm')

    def __init__(s, t, b=False, e=False, k=False, m=None):
        s.t, s.b, s.e, s.k, s.m = t, b, e, k, m

    def like(s, t):
        return S(t, s.b, s.e, s.k, s.m)

    @property
    def key(s):
        return s.m == 'hide' or (s.m != 'show' and (s.b or s.e or s.k))


def lines_of(el):
    """칸 → [(조각들, 해석인가)] : <br> 과 해석(tc-ko)에서 줄을 나눈다"""
    out, cur = [], []

    def flush(g=False):
        nonlocal cur
        if ''.join(x.t for x in cur).strip():
            out.append((trim(cur), g))
        cur = []

    def walk(n, b, e, k):
        nonlocal cur
        for c in n.children:
            if isinstance(c, NavigableString):
                t = re.sub(r'\s+', ' ', str(c).replace(WJ, '').replace('✕', '×'))      # ✕ 는 준비한 글꼴에 없다
                if t:
                    cur.append(S(t, b, e, k))
            elif c.name == 'br':
                flush()
            elif c.name == 'wbr':
                walk(c, b, e, k)
            else:
                cl = c.get('class') or []
                if 'gt-tip' in cl or 'ax-src' in cl:
                    continue
                if 'tc-ko' in cl or 'exl-ko' in cl:
                    flush()
                    walk(c, False, False, False)
                    flush(True)
                    continue
                walk(c, b or c.name == 'strong', e or 'x-e' in cl, k or 'x-k' in cl)
    walk(el, False, False, False)
    flush()
    return out


def trim(ss):
    ss = [x for x in ss if x.t]
    while ss and not ss[0].t.strip():
        ss = ss[1:]
    while ss and not ss[-1].t.strip():
        ss = ss[:-1]
    if ss:
        ss = [x.like(x.t) for x in ss]
        ss[0].t = ss[0].t.lstrip()
        ss[-1].t = ss[-1].t.rstrip()
    return ss


def text(ss):
    return ''.join(x.t for x in ss)


def cut(ss, sep):
    """조각들을 sep 문자열에서 나눈다"""
    out, cur = [], []
    for x in ss:
        parts = x.t.split(sep)
        for i, p in enumerate(parts):
            if i:
                out.append(trim(cur))
                cur = []
            if p:
                cur.append(x.like(p))
    out.append(trim(cur))
    return [o for o in out if o]


def slice_(ss, a, b=None):
    out, pos = [], 0
    b = len(text(ss)) if b is None else b
    for x in ss:
        p, q = max(a, pos), min(b, pos + len(x.t))
        if p < q:
            out.append(x.like(x.t[p - pos:q - pos]))
        pos += len(x.t)
    return out


def de_ko(ss):
    """「독일어 해석」 → (독일어 조각들, 해석 조각들)"""
    t = text(ss)
    m = HAN.search(t)
    if not m:
        return ss, []
    i = m.start()
    while i > 0 and not t[i - 1].isspace():               # 한글이 든 낱말의 머리로: 「TV를」 「10유로에」 「(드묾)」
        i -= 1
    if re.match(r"[A-Za-zÄÖÜäöüß]+\(", t[i:]):             # ziehen(이사하다): 낱말에 붙은 설명은 해석이 아니다
        return ss, []
    j = len(t[:i].rstrip())                               # 앞에 따로 떨어진 물결표나 괄호 말: 「~ 동안」 「(배로) 건너편에」
    while j and re.search(r"(^|\s)(~|\([^()]*\))$", t[:j]) and not re.search(r"[A-Za-z]", re.search(r"(~|\([^()]*\))$", t[:j]).group()):
        j = re.search(r"\s*(~|\([^()]*\))$", t[:j]).start()
        i = j
    if not t[:i].strip():
        return [], trim(ss)
    return trim(slice_(ss, 0, i)), trim(slice_(ss, i))


def parts(ss, merge=True):
    """「 · 」로 이어 쓴 말을 하나씩: [(독일어, 해석)]. 해석이 뒤의 말에만 붙은 것(anfangen · beginnen 시작하다)은 합친다"""
    its = [de_ko(x) for x in cut(ss, ' · ')]
    if merge and any(k for _, k in its):
        out, hold = [], []
        for d, k in its:
            if d and not k:
                hold.append(d)
                continue
            if hold and d:
                j = []
                for h in hold:
                    j += h + [S(' · ')]
                d = j + d
                hold = []
            out.append((d, k))
        out += [(h, []) for h in hold]
        return out
    return its


def h(t):
    """화면에 찍을 글: ~ 뒤에서 줄이 바뀌지 않게"""
    t = esc(t)
    t = re.sub(r'~(?=[가-힣])', '~' + WJ, t)
    t = re.sub(r'([A-Za-zÄÖÜäöüß]+) → (-?[A-Za-zÄÖÜäöüß]+)', '\\1\u00a0→\u00a0\\2', t)   # 짝은 한 줄에: frei → Freiheit
    t = re.sub(r' ·(?= )', '\u00a0·', t)                   # 줄이 가운뎃점으로 시작하지 않게
    t = re.sub(r'-(?=\u00a0·)', '-' + WJ, t)
    t = re.sub(r'(?<![\u00a0 ])·(?! )', WJ + '·', t)
    t = re.sub(r'(?<![0-9A-Za-zÄÖÜäöüß가-힣)\]–-])(¨?-[A-Za-zÄÖÜäöüß(][A-Za-zÄÖÜäöüß()]*)', r'<span class="nb">\1</span>', t)
    return t


def put(ss, dim=False):
    """조각들 → HTML. dim=True 면 굵은 말만 진하게 두고 나머지는 옅게(격변화표의 명사)"""
    o = []
    for x in ss:
        t = h(x.t)
        if x.e or x.k:
            t = '<u class="e">%s</u>' % t
        if x.b:
            t = '<b>%s</b>' % t
        elif dim and not (x.e or x.k):
            t = '<span class="q">%s</span>' % t
        o.append(t)
    return ''.join(o)


def runs(ss, gapped=None):
    """섞인 말(so + 원급 + wie · an + 4격)을 원래 차례대로. 한글이 든 낱말만 작고 옅게 쓴다.
    gapped 를 주면 굵은 말과 어미를 빈칸으로 바꾼다"""
    out = []
    for x in ss:
        if gapped and x.key:
            out.append(gapped(x))
            continue
        tk = re.findall(r'\s+|\S+', x.t)
        ko = [bool(HAN.search(t)) for t in tk]
        for i in range(2, len(tk)):                       # 접속법 II 의 II 는 앞말에 붙인다
            if re.fullmatch(r'I{1,2}', tk[i]) and ko[i - 2]:
                ko[i] = True
        for i, t in enumerate(tk):                        # 한글 낱말 사이의 빈칸·가운뎃점·물결표는 한글 쪽에 붙인다
            if not ko[i] and re.fullmatch(r'\s+|·|~', t):
                r = next((k for k in range(i + 1, len(tk)) if not re.fullmatch(r'\s+|·|~', tk[k])), None)
                l = next((k for k in range(i - 1, -1, -1) if not re.fullmatch(r'\s+|·|~', tk[k])), None)
                if r is not None and ko[r] and (t == '~' or (l is not None and ko[l])):
                    ko[i] = True
        i = 0
        while i < len(tk):
            j = i
            while j < len(tk) and ko[j] == ko[i]:
                j += 1
            t = ''.join(tk[i:j])
            out.append('<span class="g">%s</span>' % h(t) if ko[i] else put([x.like(t)]))
            i = j
    return ''.join(out)


# ════════════════════════════════════════════════════════════════ 빈칸
_fonts = {}


def width(t, font='Lora', size=11.0):
    """글의 폭(pt). 빈칸의 폭을 답의 길이에 맞추는 데 쓴다. 글꼴 파일은 build_html() 이 먼저 준비해 둔다"""
    from PIL import ImageFont
    p = {'Lora': 'Lora-Regular.ttf', 'Inter': 'Inter-SemiBold.ttf'}[font]
    if p not in _fonts:
        _fonts[p] = ImageFont.truetype(os.path.join(P.FONT_DIR, p), 100)
    return _fonts[p].getlength(t) * size / 100


def gap(t, font='Lora', size=11.0, k=1.22, lo=24):
    t = t.strip()
    w = max(lo, width(t, font, size) * k + 7)
    return '<i class="gp" style="width:%.0fpt"></i>' % w


def gaps(t, font='Lora', size=11.0, lo=24):
    """밑줄 하나에 한 낱말. 쉼표와 마침표는 남긴다"""
    out = []
    for w in t.split(' '):
        m = re.match(r'^([A-Za-zÄÖÜäöüß]+)(\([가-힣]+\)[.,!?]*)$', w)      # ziehen(이사하다): 한국어 설명은 남긴다
        a, b, e = ('', m.group(1), m.group(2)) if m else re.match(r'^([(„]*)(.*?)([.,!?;:“)]*)$', w).groups()
        out.append(esc(a) + (gap(b, font, size, lo=17 if len(b) <= 3 else lo) if re.search(r'\w', b) else esc(b)) + esc(e))
    return ' '.join(out)


GP = r'<i class="gp[^>]*></i>'


def glue(ht):
    """빈칸 바로 뒤의 쉼표 · 가운뎃점 · 조사가 다음 줄로 떨어지지 않게"""
    return re.sub(r'(%s)(<span class="sp">\u00a0·</span>|\u00a0·|[.,!?;:“)]+|[가-힣]+)' % GP, r'<span class="nb">\1\2</span>', ht)


def cloze(ss, font='Lora', size=11.0, only_after=None):
    """굵은 말과 어미를 빈칸으로"""
    out, run = [], ''
    pos = 0

    def flush():
        nonlocal run
        if run.strip():
            lead = ' ' if run[0] == ' ' else ''
            tail = ' ' if run[-1] == ' ' else ''
            out.append(lead + gaps(run.strip(), font, size) + tail)
        run = ''
    for x in ss:
        hide = x.key and (only_after is None or pos >= only_after)
        if hide:
            run += x.t
        else:
            flush()
            out.append(put([x]) if x.m == 'show' else h(x.t))
        pos += len(x.t)
    flush()
    return ''.join(out)


def mask(ss, pats, show=False):
    """예문에서 pats 의 말을 빈칸 쪽에서만 가린다(왼쪽 모양은 그대로). show 면 원래 굵은 말은 가리지 않는다"""
    t = text(ss)
    on = [False] * len(t)
    for p in pats:
        m = re.search(r'(?<![A-Za-zÄÖÜäöüß])%s(?![A-Za-zÄÖÜäöüß])' % (p if '\\' in p else re.escape(p)), t)
        assert m, '「%s」에 가릴 말 「%s」가 없습니다' % (t, p)
        for i in range(m.start(), m.end()):
            on[i] = True
    out, pos = [], 0
    for x in ss:
        i = 0
        while i < len(x.t):
            j = i
            while j < len(x.t) and on[pos + j] == on[pos + i]:
                j += 1
            y = x.like(x.t[i:j])
            y.m = 'hide' if on[pos + i] else 'show' if show and x.key else x.m
            out.append(y)
            i = j
        pos += len(x.t)
    return out


def veil_(ht, words):
    """작은 설명 속에 답이 보이면 그 자리에 짧은 밑줄을 둔다"""
    for w in words:
        ht = re.sub(r'(?<![A-Za-zÄÖÜäöüß])%s(?![A-Za-zÄÖÜäöüß])' % re.escape(esc(w)),
                    '<i class="gp sg" style="width:%.0fpt"></i>' % max(17, width(w, 'Inter', 9) * 1.1 + 4), ht)
    return ht


# ════════════════════════════════════════════════════════════════ 왼쪽 보기 · 오른쪽 쓰기
SEP = '<span class="sp">\u00a0·</span> '
FONT = {'ex': ('Lora', 11.0), 'de': ('Inter', 11.2), 'dn': ('Inter', 11.2), 'df': ('Inter', 11.2)}


def grid(bid):
    t = BeautifulSoup(ab.block_html(bid), 'lxml').find('table')
    ths = t.find('thead').find_all('th')
    rows = []
    for tr in t.find('tbody').find_all('tr'):
        r = [lines_of(td) for td in tr.find_all('td')]
        rows.append(r + [[]] * (len(ths) - len(r)))
    return [lines_of(x) for x in ths], rows


def noun_dim(d):
    """격변화표의 칸: 외울 관사·형용사는 진하게, 뒤의 명사는 옅게"""
    t = text(d)
    i = t.rfind(' ') + 1
    if t.startswith('('):
        return '<span class="q">%s</span>' % h(t)
    return put(slice_(d, 0, i)) + '<span class="nn">%s</span>' % put(slice_(d, i), dim=True) if i else put(d)


def right_of(d, k, style, mode, ctx):
    """빈칸 쪽에 찍을 한 말(독일어 d, 해석 k)"""
    f, z = FONT.get(style, ('Inter', 11.2))
    gl = ' <span class="g">%s</span>' % put(k) if k else ''
    if not d:
        return gap(text(k), 'Inter', 9.6) if mode == 'k' else gl
    t = text(d)
    if mode == '=':
        return put(d) + gl
    if mode == 'g':                                       # 답이 둘이면 빈칸도 둘
        return SEP.join(gaps(x, f, z) for x in t.split(' · ')) + gl
    if mode == 'c':
        return cloze(d, f, z) + gl
    if mode == 'ca':
        i = t.find('→')
        return cloze(d, f, z, only_after=i if i >= 0 else 0) + gl
    if mode == 'a':
        ps = cut(d, ' → ')
        if len(ps) < 2:
            return gaps(t, f, z) + gl
        return put(ps[0]) + ''.join('<span class="ar"> → </span>' + gaps(text(p), f, z) for p in ps[1:]) + gl
    if mode == 'f':
        w = t.split(' ', 1)
        return gap(w[0], f, z) + (' ' + h(w[1]) if len(w) > 1 else '') + gl
    if mode == 'p':
        w = t.rsplit(' ', 1)
        return (gaps(w[0], f, z) + ' ' + h(w[1]) if len(w) > 1 else gaps(t, f, z)) + gl
    if mode == 't':
        m = re.search(re.escape(ctx['term']), t, re.I)
        return h(t[:m.start()]) + gaps(m.group(), f, z) + h(t[m.end():]) + gl
    if mode == 'k':
        return put(d) + (' ' + gap(text(k), 'Inter', 9.6) if k else '')
    if mode == 'rm':
        return re.sub(r' {2,}', ' ', ''.join(h(x.t) for x in d if not x.key)) + gl
    raise ValueError(mode)


def fills(n, cls='fill'):
    """답을 쓰는 줄 n개를 나란히"""
    return '<span class="sp">·</span>'.join(['<i class="gp %s"></i>' % cls] * n)


def two(d, k, st, md, ctx):
    """목록의 말 하나 → ((왼쪽, 자리 맞춤?), (오른쪽, 자리 맞춤?)). 앞부분(.d)과 뒷부분(.t)의 자리를 줄마다 맞춘다"""
    f, z = FONT.get(st, ('Inter', 11.2))
    ps = cut(d, ' → ') if d else []
    if len(ps) > 1 and not k:                             # wohnen → die Wohnung
        ar = '<span class="ar">→ </span>'
        a = '<span class="d">%s</span><span class="t">%s</span>' % (put(ps[0]), ''.join(ar + put(p) + ' ' for p in ps[1:]).strip())
        if md in ('a', 'g'):
            b = '<span class="d">%s</span><span class="t">%s</span>' % (put(ps[0]), ' '.join(ar + '<i class="gp fill"></i>' for p in ps[1:]))
        else:
            b = '<span class="d">%s</span><span class="t">%s</span>' % (
                right_of(ps[0], [], st, md, ctx), ''.join(ar + right_of(p, [], st, md, ctx) + ' ' for p in ps[1:]).strip())
        return (a, True), (b, True)
    if k and d:
        a = '<span class="d">%s</span><span class="t g">%s</span>' % (put(d), put(k))
        n = text(d).count(' · ') + 1
        b = '<span class="d%s">%s</span><span class="t g">%s</span>' % (
            ' mf' if md == 'g' and n > 1 else '',
            fills(n) if md == 'g' else right_of(d, [], st, md, ctx), put(k))
        return (a, True), (b, True)
    return ((put(d) if d else '<span class="g">%s</span>' % put(k)), False), (right_of(d, k, st, md, ctx), False)


def cell(lines, style, mode, lay, ctx, alone):
    """칸 하나 → (왼쪽 HTML, 오른쪽 HTML)"""
    if not lines:
        return '', ''
    if lay == '→':                                        # 화살표에서 두 줄로
        lines = [(p if i == 0 else [S('→ ')] + p, g) for ss, g in lines for i, p in enumerate(cut(ss, ' → '))]
        lay = ''
    L, Q = [], []

    xi = ''
    if mode == 'x':                                       # 칸 전체를 비울 때: 왼쪽 답의 높이만큼 비운다(pdf-merk.js 가 짝을 찾는다)
        ctx['xi'] = ctx.get('xi', 0) + 1
        xi = ' data-x="%d"' % ctx['xi']

    def add(st, x, y):
        L.append('<div class="l %s"%s>%s</div>' % (st, xi, x))
        Q.append('<div class="l %s">%s</div>' % (st, glue(y)))
    for ss, g in lines:
        t = text(ss)
        if g:
            add('tr', put(ss), gap(t, 'Inter', 9.6) if mode == 'k' else put(ss))
            continue
        if style in ('ko', 'sm', 'lab', 'mk', 'cas'):
            add(style, put(ss), glue(veil_(put(ss), ctx.get('veil', ()))))
            continue
        if style == 'kd':                                 # 한국어 줄은 작은 설명, 독일어 줄은 예문
            if HAN.search(t):
                add('sm', put(ss), put(ss))
            else:
                add('ex', put(ss), right_of(ss, [], 'ex', mode, ctx))
            continue
        if style == 'dl' and HAN.search(t):               # 독일어와 해석을 위아래로
            d, k = de_ko(ss)
            n = text(d).count(' · ') + 1
            add('de', put(d), ('<i class="gp all"></i>' if n == 1 else '<span class="mf">%s</span>' % fills(n)) if mode == 'g' else right_of(d, [], 'de', mode, ctx))
            if k:
                add('ko', put(k), put(k))
            continue
        if style == 'dx' and not HAN.search(t):
            add('ex', put(ss), right_of(ss, [], 'ex', 'c' if mode == 'gc' else mode, ctx))
            continue
        st = {'dl': 'de', 'dx': 'de'}.get(style, style)
        md = {'gc': 'g'}.get(mode, mode)
        if not lay and md in ('=', 'x', 'c') and st != 'df' and HAN.search(t):   # 섞인 말은 차례를 바꾸지 않는다
            f, z = FONT.get(st, ('Inter', 11.2))
            add(st, runs(ss), runs(ss, lambda x: cloze([x], f, z)) if md == 'c' else runs(ss))
            continue
        its = parts(ss, st != 'ex') if lay or md in ('g', 'f', 'p', 'k', 'a', 'prep', 'x') or HAN.search(t) else [(ss, [])]
        if md == 'g' and not lay and len(its) == 1 and not its[0][1]:             # 줄 전체가 빈칸이면 칸의 폭을 다 쓴다
            add(st, put(ss), '<i class="gp all"></i>')
            continue
        if lay and lay != '→':
            pair = [two(d, k, st, 'g' if md == 'x' else md, ctx) for d, k in its]
            n = int(lay) if lay != '/' else 1
            for out, xs in ((L, [p[0] for p in pair]), (Q, [p[1] for p in pair])):
                o = ''.join('<div class="l %s%s"%s>%s</div>' % (st, ' al' if a else '', xi if out is L else '', x if out is L else glue(x)) for x, a in xs)
                out.append('<div class="it" style="--n:%d">%s</div>' % (n, o) if n > 1 else o)
            continue
        pl, pq = [], []
        for d, k in its:
            pl.append((noun_dim(d) if st == 'df' else put(d) if d else '') + (' <span class="g">%s</span>' % put(k) if k else ''))
            pq.append(right_of(d, k, st, 'g' if md == 'x' else md, ctx))
        add(st, SEP.join(pl), SEP.join(pq))
    if mode == 'x':
        return ''.join(L), '<i class="bx%s"%s></i>' % (' full' if alone else '', xi)
    return ''.join(L), ''.join(Q)


def spec(s):
    out = []
    for col in s.split('|'):
        one = []
        for x in col.split(','):
            p = (x.strip().split(':') + ['', '', ''])[:4]
            one.append((int(p[0]), p[1] or 'de', p[2] or '=', p[3]))
        out.append(one)
    return out


def tbl(w, s, rows, head=None, eq=True, rh=None, top=False, cls='', groups=False, veil=()):
    """표 하나의 HTML. w 칸 폭, s 칸마다 놓을 것(원본 칸:모양:빈칸 방식:놓는 방법)"""
    cols = spec(s)
    ws = ' '.join(x.strip() if x.strip().endswith('fr') else x.strip() + 'pt' for x in w.split('|'))
    o = ['<div class="tb %s%s%s%s" style="--c:%s%s">' % ('eq ' if eq else '', 'top ' if top else 'mid ', 'grp ' if groups else '', cls, ws,
                                                      ';--rh:%gpt' % rh if rh else '')]
    if head:
        hh = [''.join('<div class="c">%s</div>' % (x[k] if isinstance(x, tuple) else x) for x in head) for k in (0, 1)]
        o.append('<div class="r hr"><div class="h">%s</div><i></i><div class="h">%s</div></div>' % tuple(hh))
    o.append('<div class="b">')
    for r in rows:
        ctx = {'term': text(r[0][0][0]) if r and r[0] else '', 'veil': veil}
        a, b = [], []
        for one in cols:
            l = q = ''
            for ci, st, md, lay in one:
                x, y = cell(r[ci] if ci < len(r) else [], st, md, lay, ctx, len(one) == 1)
                l += x
                q += y
            full = ' f' if 'bx full' in q else ''
            a.append('<div class="c">%s</div>' % l)
            b.append('<div class="c%s">%s</div>' % (full, q))
        o.append('<div class="r%s"><div class="h">%s</div><i></i><div class="h">%s</div></div>' % (
            ' gs' if groups and r[0] else '', ''.join(a), ''.join(b)))
    o.append('</div></div>')
    return ''.join(o)


def heads(head, cols):
    """원본의 머리글을 칸마다 모은다"""
    out = []
    for one in cols:
        seen = []
        for ci, st, md, lay in one:
            if ci < len(head) and head[ci]:
                t = ' '.join(text(ss) for ss, g in head[ci])
                if t and t not in seen:
                    seen.append(t)
        out.append(esc(' · '.join(seen)))
    return out


GEN = {'m': ('m', '남성'), 'f': ('f', '여성'), 'n': ('n', '중성'), 'pl': ('pl', '복수')}


def decl(bid, two=False, rh=None):
    """격변화표: 격 × m f n pl. 모든 표의 칸 자리와 폭이 같다"""
    head, rows = grid(bid)
    if two:
        rows = [[r[0]] + [[(p, g) for ss, g in cc for q in cut(ss, ' / ') for p in cut(q, ' · ')] for cc in r[1:]] for r in rows]
    hd = ['']
    for i, x in enumerate(head[1:], 1):
        t = ' '.join(text(ss) for ss, g in x)
        if t in GEN:
            first = text(rows[0][i][0][0])
            noun = first.split(' ')[-1] if ' ' in first and '(' not in first and '·' not in first else (
                'Kinder' if bid == 'L03-t3' and t == 'pl' else '')
            hd.append('<span class="gx g%s"><b>%s</b> %s</span>' % (t, t, esc(noun) if noun else GEN[t][1]))
        else:
            hd.append('<span class="gx gpl">%s</span>' % esc(t))
    n = len(head) - 1
    col = {4: 73.5, 3: 100.6}[n]
    st = 'df' if all(' '.join(text(ss) for ss, g in x) in GEN for x in head[1:]) else 'dn'
    if st == 'dn' and n == 4:
        col = 76.5
    w = '%g|' % (30 if st == 'dn' and n == 4 else 42) + '|'.join(['%g' % col] * n)
    s = '0:cas:=|' + '|'.join('%d:%s:x' % (i, st) for i in range(1, n + 1))
    # 격 칸: 「1격 ~이/가」 → 1격 + 옅은 이/가
    out = []
    for r in rows:
        t = text(r[0][0][0])
        a, _, b = t.partition(' ')
        out.append([[([S(a, True)] + ([S(' ' + b.replace('~', ''))] if b else []), False)]] + r[1:])
    return tbl(w, s, out, hd, rh=rh or (35 if two else 26), cls='dc')


def conj(bid, split=None, rh=25):
    """동사 활용표: 주어 × 동사. 동사가 많으면 표를 나눠 칸을 넓힌다"""
    head, rows = grid(bid)
    n = len(head)
    has_end = text(head[1][0][0]) == '어미'
    first = 2 if has_end else 1
    groups = []
    ids = list(range(first, n))
    for k in split or [len(ids)]:
        groups.append(ids[:k])
        ids = ids[k:]
    out = []
    for g in groups:
        hd = ['']
        if has_end:
            hd.append('어미')
        for i in g:
            ls = [text(ss) for ss, _ in head[i]]
            hd.append('<span class="vb">%s</span>%s' % (esc(ls[0]), '<span class="vk">%s</span>' % h(' '.join(ls[1:])) if len(ls) > 1 else ''))
        ws = ['60'] + (['30'] if has_end else []) + ['1fr'] * len(g)
        s = ['0:lab:='] + (['1:dn:x'] if has_end else []) + ['%d:dn:x' % i for i in g]
        out.append(tbl('|'.join(ws), '|'.join(s), rows, hd, rh=rh, cls='cj' + (' n5' if len(g) > 4 else '')))
    return ''.join(out)


def box(bid):
    """규칙 상자(callout-key). 오른쪽 반은 떠올려 적는 줄"""
    d = BeautifulSoup(ab.block_html(bid), 'lxml')
    badge = d.find(class_='co-badge').get_text()
    ls = [x for p in d.find_all('p') for x in lines_of(p)]
    body = ''.join('<p%s>%s</p>' % (' class="ln"' if text(ss).count('→') > 1 else '', put(ss)) for ss, g in ls)   # 짝을 늘어놓은 줄은 벌리지 않는다
    return ('<div class="r nr"><div class="nt"><b class="nh">%s</b>%s</div><i></i>'
            '<div class="nt w"><span class="nh">왼쪽 상자의 규칙을 떠올려 적습니다</span>%s</div></div>') % (
        h(badge), body, '<i class="wl"></i>' * 6)


def sent(bid, mode='c', rh=None, veil=()):
    """예문 목록(exl): 문장 · 해석 · 덧붙인 말"""
    d = BeautifulSoup(ab.block_html(bid), 'lxml')
    rows = []
    for it in d.find_all(class_='exl-i'):
        de = lines_of(it.find(class_='exl-de'))
        ko = it.find(class_='exl-ko')
        nt = it.find(class_='exl-nt')
        k = ko.get_text().strip().replace(WJ, '') if ko else ''
        n = nt.get_text().strip().replace(WJ, '') if nt else ''
        rows.append((de, k, n))
    o = ['<div class="tb eq top sn"%s><div class="b">' % (' style="--rh:%gpt"' % rh if rh else '')]
    for de, k, n in rows:
        sub = '<div class="l tr">%s%s</div>' % (h(k), '<span class="nx">%s</span>' % h(n) if n else '')
        a = ''.join('<div class="l ex big">%s</div>' % put(ss) for ss, _ in de) + sub
        b = ''.join('<div class="l ex big">%s</div>' % glue(right_of(ss, [], 'ex', mode, {})) for ss, _ in de) + glue(veil_(sub, veil))
        o.append('<div class="r"><div class="h1"><div class="c">%s</div></div><i></i><div class="h1"><div class="c">%s</div></div></div>' % (a, b))
    return ''.join(o) + '</div></div>'


ONE = 24                                                 # 한 줄짜리 줄의 높이
SR = 35                                                  # 외울 말 + 뜻이 두 줄로 놓이는 줄의 높이


def T(bid, w, s, head=None, chunk=None, pre=None, **kw):
    hd, rows = grid(bid)
    if pre:
        hd, rows = pre(hd, rows)
    if head is None:
        head = heads(hd, spec(s))
    kw.setdefault('top', ',' in s)
    if chunk:
        out, i = [], 0
        for n in chunk:
            out.append(tbl(w, s, rows[i:i + n], head, **kw))
            i += n
        assert i == len(rows), 'chunk 의 합 %d 이 줄 수 %d 와 다릅니다' % (i, len(rows))
        return out
    return tbl(w, s, rows, head, **kw)


def ST(bid, a='0:de:x,1:ko:=', b='2:ex:c:/', w=140, chunk=None, rh=SR, pre=None, head=None, one=True, **kw):
    """외울 말과 뜻 | 예문. 모든 칸이 한 줄에 들어가면 한 줄짜리 표(외울 말 | 뜻 | 예문 | 해석)로,
    아니면 외울 말 밑에 뜻을 놓은 두 줄짜리 표로 만든다. 고르는 것은 pdf-merk.js 가 폭을 재서 한다."""
    two_ = T(bid, '%g|1fr' % w, a + '|' + b, chunk=chunk, rh=rh, top=True, pre=pre, head=head, **kw)
    if not one or (',' not in a and ',' not in b):
        return two_
    hd, rows = grid(bid)
    if pre:
        hd, rows = pre(hd, rows)
    sp = [x for col in (a + '|' + b).split('|') for x in col.split(',')]
    ex = [x for x in sp if ':ex:' in x]
    opts = []
    # 해석(tc-ko)을 제 칸에 놓은 것
    ci = int(ex[0].split(':')[0]) if len(ex) == 1 else None
    if ci is not None and any(g for r in rows for ss, g in r[ci]):
        if all(sum(1 for x in r[ci] if not x[1]) <= 1 for r in rows):
            r2 = [r[:ci] + [[x for x in r[ci] if not x[1]]] + r[ci + 1:] + [[(ss, False) for ss, g in r[ci] if g]] for r in rows]
            s2 = '|'.join(sp + ['%d:sm:=' % len(rows[0])])
            hh = heads(hd, spec('|'.join(sp))) + ['']
            opts.append((r2, s2, hh))
    else:
        opts.append((rows, '|'.join(sp), heads(hd, spec('|'.join(sp)))))
    kw.pop('eq', None)

    def alts(i, n, last):
        o = ''.join(tbl('|'.join(['%g' % (330 / len(s.split('|')))] * (len(s.split('|')) - 1) + ['1fr']), s, r[i:i + n], h_, rh=ONE, top=False, **kw)
                    for r, s, h_ in opts)
        return '<div class="alts">%s%s</div>' % (o, last)
    if not opts:
        return two_
    if chunk:
        out, i = [], 0
        for n, x in zip(chunk, two_):
            out.append(alts(i, n, x))
            i += n
        return out
    return alts(0, len(rows), two_)


def IT(bid, a='0:de:=', b='1:de:g:2', w=72, **kw):
    """줄 이름 | 낱말 목록"""
    w = w if isinstance(w, str) else '%g|1fr' % w
    kw.setdefault('eq', False)
    c2 = kw.pop('cls2', '')
    return T(bid, w, a + '|' + b, top=True, cls='li ' + c2, **kw)


# ──────────────── 표를 고쳐 놓는 것(원본의 칸을 외우기 좋게 나누거나 합친다): 머리글, 줄들 → 머리글, 줄들
def L(t, **k):
    return [([S(t, **k)], False)]


def zip_rows(cols):
    """「warm · kalt 따뜻한 · 추운」처럼 한 칸에 이어 쓴 말을 한 줄에 하나씩 나눈다"""
    def pre(hd, rows):
        out = []
        for r in rows:
            cells = []
            for i in cols:
                ss = r[i][0][0]
                t = text(ss)
                m = HAN.search(t)
                if i == cols[0] and m:
                    d = cut(trim(slice_(ss, 0, m.start())), ' · ')
                    k = cut(trim(slice_(ss, m.start())), ' · ')
                    if len(k) == 1:
                        k = k * len(d)
                    cells.append([a + [S(' ')] + b for a, b in zip(d, k)])
                else:
                    cells.append(cut(ss, ' · '))
            n = max(len(x) for x in cells)
            assert all(len(x) == n for x in cells), '한 줄에 든 말의 수가 칸마다 다릅니다: %s' % [len(x) for x in cells]
            out += [[[(x[j], False)] for x in cells] for j in range(n)]
        return hd, out
    return pre


def vowel(hd, rows):
    """모음이 바뀌는 동사: 동사 하나가 한 줄"""
    out = []
    for r in rows:
        vs = cut(r[1][0][0], ' · ')
        fs = cut(r[2][0][0], ' / ')
        assert len(vs) == len(fs), '동사와 변화의 수가 다릅니다'
        for i, (v, f) in enumerate(zip(vs, fs)):
            d, e = cut(f, ' · ')
            out.append([r[0] if i == 0 else [], [(v, False)], [(d, False)], [(e, False)]])
    return [L('변화'), L('동사'), L('du'), L('er · sie · es')], out


def triples(hd, rows):
    out = []
    for r in rows:
        for i, (ss, g) in enumerate(r[1]):
            a, b, d = cut(ss, ' – ')
            out.append([r[0] if i == 0 else [], [(a, False)], [(b, False)], [(d, False)]])
    return [L('모음 패턴'), L('원형'), L('과거형'), L('과거분사')], out


def pair_rows(a, b, extra=None):
    """원형 · 원형 | 분사 · 분사 → 한 줄에 한 짝"""
    def pre(hd, rows):
        out = []
        for r in rows:
            x, y = cut(r[a][0][0], ' · '), cut(r[b][0][0], ' · ')
            assert len(x) == len(y), '원형과 과거분사의 수가 다릅니다'
            for i in range(len(x)):
                out.append([[(x[i], False)], [(y[i], False)], (r[extra] if i == 0 and extra else [])])
        return [hd[a], hd[b], hd[extra] if extra else []], out
    return pre


def exl_rows(bid):
    """alt → am ältesten(나이 든) 꼴의 예문 목록 → 표의 줄"""
    d = BeautifulSoup(ab.block_html(bid), 'lxml')
    out = []
    for it in d.find_all(class_='exl-i'):
        ps = cut(lines_of(it.find(class_='exl-de'))[0][0], ' → ')
        ko = it.find(class_='exl-ko')
        k = ko.get_text().strip().replace(WJ, '') if ko else ''
        out.append((ps, k))
    return out


def comp(bid, w, head):
    """최상급에 -e-를 넣는 형용사 등: 원급+뜻 | 비교급 | 최상급"""
    rows = [[[(ps[0] + [S(' ' + k)], False)]] + [[(p, False)] for p in ps[1:]] for ps, k in exl_rows(bid)]
    n = len(rows[0])
    return tbl(w, '|'.join(['0:dn:='] + ['%d:dn:x' % i for i in range(1, n)]), rows, head, rh=26)


def one_each(col):
    """「gemäß · entsprechend ~에 따라」 → 말마다 한 줄. 해석이 「위쪽·아래쪽」처럼 짝이 맞으면 나눠 붙인다"""
    def pre(hd, rows):
        for r in rows:
            out = []
            for ss, g in r[col]:
                for d, k in parts(ss):
                    ds, ks = cut(d, ' · '), re.split(r'\s*·\s*', text(k)) if k else ['']
                    for i, x in enumerate(ds):
                        y = ks[i] if len(ks) == len(ds) else text(k)
                        out.append((x + ([S(' ' + y)] if y else []), g))
            r[col] = out
        return hd, rows
    return pre


def dash_lines(hd, rows):
    """「umsteigen 갈아타다 — Ich steige …」 → 두 줄"""
    out = []
    for r in rows:
        out.append([r[0]] + [[(p, False) for ss, g in cc for p in cut(ss, ' — ')] for cc in r[1:]])
    return hd, out


def hide(col, pats, show=False):
    """오른쪽 예문에서 함께 가릴 말. 줄마다 따로면 목록, 모든 줄에 같으면 문자열 하나.
    외울 말이 예문에 그대로 보이면 떠올릴 필요가 없어지기 때문이다"""
    def pre(hd, rows):
        assert isinstance(pats, str) or len(pats) == len(rows), '가릴 말은 %d줄인데 표는 %d줄입니다' % (len(pats), len(rows))
        for i, r in enumerate(rows):
            ps = [pats] if isinstance(pats, str) else pats[i].split('|') if pats[i] else []
            left = list(ps)
            out = []
            for ss, g in r[col]:
                t = text(ss)
                here = [p for p in left if not g and re.search(r'(?<![A-Za-zÄÖÜäöüß])%s(?![A-Za-zÄÖÜäöüß])' % re.escape(p), t)]
                left = [p for p in left if p not in here]
                out.append((mask(ss, here, show), g))
            assert not left or isinstance(pats, str), '%d번째 줄에 가릴 말 「%s」가 없습니다' % (i + 1, ' · '.join(left))
            r[col] = out
        return hd, rows
    return pre


def chain(*fs):
    def pre(hd, rows):
        for f in fs:
            hd, rows = f(hd, rows)
        return hd, rows
    return pre


def every(col, word):
    """한 칸의 모든 word 를 가린다: zu lernen · zu arbeiten"""
    def pre(hd, rows):
        for r in rows:
            r[col] = [(_join([mask(x, [word]) if re.search(r'(^| )%s( |$)' % word, text(x)) else x for x in cut(ss, ' · ')]), g)
                      for ss, g in r[col]]
        return hd, rows
    return pre


def _join(xs):
    out = []
    for i, x in enumerate(xs):
        out += ([S(' · ')] if i else []) + x
    return out


def inline(col):
    """해석을 문장 바로 옆에 붙인다: Ich bin Lehrerin. 저는 교사예요."""
    def pre(hd, rows):
        for r in rows:
            out = []
            for ss, g in r[col]:
                if g and out:
                    out[-1] = (out[-1][0] + [S(' ')] + ss, False)
                else:
                    out.append((ss, g))
            r[col] = out
        return hd, rows
    return pre


def verb_prep(hd, rows):
    """전치사와 함께 쓰는 동사: 동사 하나가 한 줄, 전치사는 제 칸에. 4격 쪽을 먼저 놓는다"""
    out = []
    for r in [r for r in rows if '4격' in text(r[0][0][0])] + [r for r in rows if '3격' in text(r[0][0][0])]:
        for i, (d, k) in enumerate(parts(r[1][0][0])):
            v, p = text(d).rsplit(' ', 1)
            out.append([r[0] if i == 0 else [], L(v), L(p), [(k, False)]])
    return [L('전치사 + 격'), L('동사'), L('전치사'), L('뜻')], out


def es_rows(hd, rows):
    """비인칭 es: 문장과 뜻을 짝지어 한 줄에 하나"""
    out = []
    for r in rows:
        a, b = cut(r[1][0][0], ' · '), cut(r[2][0][0], ' · ')
        assert len(a) == len(b), '문장과 뜻의 수가 다릅니다'
        for i, (d, k) in enumerate(zip(a, b)):
            out.append([r[0] if i == 0 else [], [(d, False)], [(k, False)]])
    return hd, out


def note_line(col):
    """「…, weil ich früh aufstehe. — 접두어가 다시 붙어요」 → 문장과 설명을 두 줄로"""
    def pre(hd, rows):
        for r in rows:
            ss = r[col][0][0]
            a = cut(ss, ' — ')
            r[col] = [(a[0], False)]
            r.append([(a[1], True)] if len(a) > 1 else [])
        return hd, rows
    return pre


def remark(col):
    """「… Wiener Kaffee — 대문자로 쓰고 변하지 않아요」 → 설명은 밑에 작은 줄로"""
    def pre(hd, rows):
        for r in rows:
            out = []
            for ss, g in r[col]:
                a = cut(ss, ' — ')
                out.append((a[0], g))
                out += [(x, True) for x in a[1:]]
            r[col] = out
        return hd, rows
    return pre


def _last(xs, y):
    """나눈 표의 마지막 조각 밑에 규칙 상자를 붙인다"""
    return xs[:-1] + [xs[-1] + y]


def week(bid):
    """요일과 달: 요일 일곱 개 | 달 열두 개"""
    hd, rows = grid(bid)
    days = [(d, k) for r in rows for ss, g in r[0] for d, k in parts(ss)]
    mons = [ss for r in rows for x, g in r[1] for ss in cut(x, ' · ')]
    out = []
    for i in range(6):
        d = [(days[i][1], days[i][0])] + ([(days[6][1], days[6][0])] if i == 5 else [])
        out.append([[(d[0][0], False)], [(d[0][1], False)],
                    L('%d월' % (i + 1)), [(mons[i], False)], L('%d월' % (i + 7)), [(mons[i + 6], False)]])
    out.append([[(days[6][1], False)], [(days[6][0], False)], [], [], [], []])
    return tbl('16|1fr|24|1fr|24|1fr', '0:lab:=|1:de:x|2:lab:=|3:de:x|4:lab:=|5:de:x', out,
               ['', '요일', '', '달', '', ''], rh=27)


def flow(bid):
    """확신의 정도: 문장 | 뜻"""
    d = BeautifulSoup(ab.block_html(bid), 'lxml')
    rows = []
    for n in d.find_all(class_='flow-node'):
        s = n.find(class_='flow-sub')
        k = s.get_text().strip().replace(WJ, '')
        s.extract()
        rows.append([lines_of(n), L(k)])
    return tbl('1fr', '0:ex:c,1:sm:=', rows, ['확신이 강한 쪽 → 약한 쪽'], rh=37, top=True, veil=['könnte'])


def d_items(bid, w, head, st='de'):
    """21 → einundzwanzig 꼴: 수 | 독일어 | 덧붙인 말"""
    rows = [[[(ps[0], False)], [(ps[1], False)], L(k) if k else []] for ps, k in exl_rows(bid)]
    return tbl(w, '0:lab:=|1:%s:x|2:sm:=' % st, rows, head, rh=27)


G2 = lambda bid, w, s, **k: T(bid, w, s, **dict(dict(rh=26, top=False), **k))

# ════════════════════════════════════════════════════════════════ 표마다의 모양
# 열쇠는 PARTS 의 첫 블록 이름(L18-t2 = 18과의 둘째 표)이고, 값은 그 주제에 놓을 덩어리들이다.
# 칸은 「원본칸:모양:빈칸:놓기」로 적고, 한 칸에 여럿이면 쉼표로, 칸과 칸은 | 로 나눈다.
#   모양  de 외울 말  dn 활용형  df 관사+명사  ex 예문(명조)  ko 뜻  sm 작은 설명  lab 줄 이름  mk 표시
#         dl 독일어와 해석을 위아래로  dx 독일어 줄은 예문, 나머지는 외울 말  kd 한국어 줄은 설명, 독일어 줄은 예문
#   빈칸  = 그대로  x 칸 전체  c 굵은 말  g 독일어(해석은 남김)  a 화살표 뒤  f 첫 낱말  p 끝 낱말만 남김
#         t 그 줄의 외울 말  k 해석  rm 굵은 말을 흔적 없이 뺌  ca 화살표 뒤의 굵은 말  gc 외울 말은 g, 예문은 c
#   놓기  (없음) 이어서  / 한 줄에 하나  2 · 3 두세 칸으로  → 화살표에서 두 줄로
# 외울 말이 예문이나 작은 설명에 그대로 보이면 떠올릴 필요가 없어진다. 예문은 hide(), 설명은 veil 로 함께 가린다.
CFG = {
    # 1 명사
    'L01-k1': lambda: [box('L01-k1')],
    'L01-t4': lambda: [IT('L01-t4', b='1:de:g:2|2:mk:=', w='74|1fr|30', head=['끝', '예', '확실성'])],
    'L01-t5': lambda: [IT('L01-t5', b='1:de:g:2|2:mk:=', w='74|1fr|30', head=['끝 · 뜻', '예', '확실성'])],
    'L01-t6': lambda: [IT('L01-t6', b='1:de:g:2|2:mk:=', w='74|1fr|30', head=['끝 · 뜻', '예', '확실성'])],
    'L01-t3': lambda: [G2('L01-t3', '1fr|1fr|82', '0:dn:=|1:dn:x|2:ko:=')],
    'L02-t2': lambda: [T('L02-t2', '16|60|1fr|102', '0:lab:=|1:de:x|2:dn:a:/|3:sm:=', top=True, rh=40)],
    'L02-t3': lambda: [T('L02-t3', '82|84|1fr', '0:lab:=|1:ko:x|2:dn:a:/', top=True, rh=40)],
    'L02-t6': lambda: [G2('L02-t6', '122|1fr', '0:de:x|1:ko:=', veil=['Lebensmittel', 'Möbel'])],
    'L16-t3': lambda: [T('L16-t3', '86|78|1fr', '0:lab:=|1:de:x|2:dn:c:2', top=True, rh=40)],
    'L16-t5': lambda: [('', [IT('L16-t5', w=100, b='1:de:g:2')]), ('격마다의 모양', [decl('L16-t6'), box('L16-k3')])],
    'L35-t2': lambda: [IT('L35-t2', a='0:ko:=,2:sm:x', b='1:dn:a:/', w=124)],
    'L35-t3': lambda: [IT('L35-t3', a='0:ko:=,2:sm:x', b='1:dn:a:/', w=124), box('L35-k1')],
    # 2 관사
    'L03-t1': lambda: [decl('L03-t1')],
    'L03-t2': lambda: [decl('L03-t2')],
    'L03-t3': lambda: [decl('L03-t3')],
    'L08-t2': lambda: [G2('L08-t2', '58|84|1fr|108', '0:lab:=|1:de:x|2:ko:=|3:dn:f')],
    'L08-t3': lambda: [decl('L08-t3')],
    'L08-t4': lambda: [decl('L08-t4')],
    'L08-t5': lambda: [decl('L08-t5', two=True)],
    'L09-t2': lambda: [decl('L09-t2')],
    'L22-t2': lambda: [ST('L22-t2', b='2:ex:f:/', pre=inline(2)), box('L22-k1')],
    'L22-t3': lambda: [decl('L22-t3')],
    'L01-t9': lambda: [ST('L01-t9', a='0:ko:x', b='1:ex:=:/', w=140, pre=inline(1))],
    # 3 대명사
    'L04-t4': lambda: [G2('L04-t4', '58|84|84|1fr', '0:lab:=|1:de:x|2:de:x|3:ko:=')],
    'L17-t1': lambda: [G2('L17-t1', '90|1fr|1fr', '0:lab:=|1:de:x|2:de:x')],
    'L08-t6': lambda: [decl('L08-t6')],
    'L22-t4': lambda: [decl('L22-t4')],
    'L22-t7': lambda: [decl('L22-t7', two=True)],
    'L22-t5': lambda: [T('L22-t5', '42|72|1fr', '0:lab:=|1:de:x|2:ex:c', top=True, rh=SR)],
    'L22-t6': lambda: [ST('L22-t6', w=128)],
    'L29-t2': lambda: [decl('L29-t2')],
    'L29-t4': lambda: [ST('L29-t4')],
    'L06-t1': lambda: [ST('L06-t1', w=150), box('L06-k2')],
    'L06-t2': lambda: [ST('L06-t2', b='2:ex:t:/')],
    'L14-t8': lambda: [G2('L14-t8', '40|1fr|1fr', '0:lab:=|1:de:g|2:de:g', pre=lambda a, b: inline(2)(*inline(1)(a, b))), box('L18-k2')],
    # 4 동사 활용
    'L05-t2': lambda: [conj('L05-t2')],
    'L05-t3': lambda: [conj('L05-t3', [3, 3])],
    'L05-t4': lambda: [('', [conj('L05-t4')]), ('동사별로', [T('L05-t5', '46|1fr|86|86', '0:lab:=|1:dn:=|2:dn:x|3:dn:x', pre=vowel, rh=21, top=False, cls='tight', groups=True, eq=False)])],
    'L05-t6': lambda: [conj('L05-t6'), box('L05-k1')],
    'L05-t7': lambda: [T('L05-t7', '56|130|1fr', '0:lab:=|1:ko:=|2:de:x', rh=26, top=False, pre=inline(2))],
    'L05-t8': lambda: [T('L05-t8', '86|128|1fr', '0:lab:=|1:ko:=|2:dn:a', top=True, eq=False)],
    'L10-t1': lambda: [conj('L10-t1', [4, 3])],
    'L10-t2': lambda: [ST('L10-t2', w=128, eq=False)],
    'L10-t3': lambda: [ST('L10-t3', a='0:ex:c,1:ko:=', b='2:ex:c', w=170)],
    'L11-t1': lambda: [IT('L11-t1', a='0:de:=,1:sm:=', w=92, b='2:de:g:2', cls2='snug')],
    'L11-t2': lambda: [IT('L11-t2', w=40)],
    'L35-t6': lambda: [IT('L35-t6', a='0:de:=,1:ko:x', b='2:dn:=:/', w=128)],
    'L11-t4': lambda: [T('L11-t4', '44|1fr|1fr', '0:lab:=|1:dx:gc|2:dx:gc', top=True, rh=SR,
                          pre=chain(dash_lines, hide(1, ['steige', 'Komm', '', 'geht', 'Lies'])))],
    'L12-t1': lambda: [T('L12-t1', '96|116|1fr', '0:dn:=|1:dn:x|2:sm:=', pre=pair_rows(0, 1, 2), rh=22, top=False)],
    'L12-t3': lambda: [IT('L12-t3', a='0:lab:=,1:ko:x', b='2:dn:a:/', w=106), box('L12-k2')],
    'L12-e2': lambda: [tbl('1fr|1fr|1fr', '0:dn:a|1:dn:a|2:dn:a',
                           [[[(x, False)] for x in cut(lines_of(BeautifulSoup(ab.block_html('L12-e2'), 'lxml').find(class_='exl-de'))[0][0], ' · ')]],
                           None, rh=27)],
    'L12-t4': lambda: [T('L12-t4', '92|1fr', '0:lab:=|1:de:g:3,2:ex:c:/', top=True, cls='li', eq=False), box('L12-k3')],
    'L13-t3': lambda: [conj('L13-t3')],
    'L13-t4': lambda: [conj('L13-t4')],
    'L13-t6': lambda: [G2('L13-t6', '1fr|1fr|1fr', '0:dn:=|1:dn:x|2:dn:x')],
    'L13-t7': lambda: [conj('L13-t7')],
    'L13-t8': lambda: [conj('L13-t8', [3, 3]), box('L13-k2')],
    'L13-t9': lambda: T('L13-t9', '78|70|114|1fr', '0:de:=|1:dn:x|2:dn:x|3:ko:=', chunk=[16, 15, 15], rh=27, top=False, cls='fx'),
    'L13-t10': lambda: T('L13-t10', '110|70|70|1fr', '0:lab:=|1:dn:=|2:dn:x|3:dn:x', pre=triples, chunk=[24, 22], rh=19, top=False, cls='tight fx', groups=True, eq=False),
    # 5 시제 · 수동 · 접속법
    'L26-t1': lambda: [conj('L26-t1')],
    'L26-t5': lambda: [ST('L26-t5', a='0:lab:=,1:ko:x')],
    'L31-t1': lambda: [G2('L31-t1', '50|1fr|1fr', '0:lab:=|1:ex:=|2:ex:x', rh=28), box('L31-k2')],
    'L31-t2': lambda: [ST('L31-t2', a='0:de:x,2:ko:=', b='1:ex:c')],
    'L30-t2': lambda: [G2('L30-t2', '62|84|1fr', '0:lab:=|1:de:x|2:ex:c')],
    'L30-t3': lambda: [conj('L30-t3', [4, 3]), box('L30-k1')],
    'L30-t4': lambda: [T('L30-t4', '58|70|1fr', '0:lab:=|1:de:x|2:ex:c', top=True, rh=SR)],
    'L30-t6': lambda: [ST('L30-t6', a='0:de:=', b='1:ex:c:/,2:sm:=', w=112)],
    'L30-t7': lambda: [ST('L30-t7', a='0:ex:=,2:ko:=', b='1:ex:x', w=172)],
    'L30-t8': lambda: [ST('L30-t8', a='0:de:x,2:ko:=', b='1:ex:c')],
    'L33-t2': lambda: [conj('L33-t2'), box('L33-k1')],
    'L33-t3': lambda: [T('L33-t3', '74|104|1fr', '0:dn:=|1:dn:g|2:dn:c', rh=27, top=False)],
    'L33-t4': lambda: [ST('L33-t4', a='0:ko:=,1:ko:x', b='2:ex:ca:→', w=122)],
    # 6 동사와 함께 쓰는 말
    'L18-t2': lambda: [ST('L18-t2', pre=hide(2, ['Antworte', 'danke', 'Folgen', 'glaube', 'gratuliere', 'helfen', 'vertraue', 'Hör|zu', 'stimme|zu', 'begegnet'], show=True))],
    'L18-t3': lambda: [ST('L18-t3', a='0:de:=', b='1:ex:x,2:sm:=', w=92)],
    'L18-t4': lambda: [ST('L18-t4', a='0:de:g:/', b='1:ex:c', w=148, pre=hide(1, ['schenke', 'Zeigst', 'erklärt', 'leihen', 'schicke', 'verbietet'], show=True))],
    'L18-t5': lambda: T('L18-t5', '58|116|46|1fr', '0:de:x|1:dn:=|2:de:x|3:ko:=', chunk=[24, 25], pre=verb_prep, rh=18, top=False, cls='tight', groups=True, eq=False),
    'L17-t2': lambda: [ST('L17-t2', pre=hide(2, ['beeilen', 'erhole', 'erkältet', 'verabschiedet', 'bedanke', 'verliebt', 'irrst']))],
    'L17-t3': lambda: [ST('L17-t3', a='0:de:=', b='1:ex:c,2:ex:c', w=112)],
    'L17-t4': lambda: [ST('L17-t4', pre=hide(2, ['vorstellen', 'sehe|an', 'wünsche', 'Merk', 'leisten', 'kaufe']))],
    'L17-t5': lambda: [ST('L17-t5', w=194, eq=False, cls='sr', pre=hide(2, ['freue', 'freue', 'interessiert', 'Erinnerst', 'kümmere', 'ärgere', 'gewöhne', 'bereitet|vor',
                                                                     'bewerbe', 'entschuldige', 'unterhalten', 'verabrede']))],
    'L15-t2': lambda: [G2('L15-t2', '1fr|1fr', '0:de:g|1:de:g')],
    'L28-t2': lambda: [T('L28-t2', '88|128|1fr', '0:lab:=|1:ko:x|2:dn:c:/', top=True, rh=SR, pre=every(2, 'zu'))],
    'L28-t3': lambda: [ST('L28-t3', a='0:de:g:/', b='1:ex:c:/', w=134, eq=False, pre=hide(1, ['fängt an', 'versuche|vergessen', 'habe vor', 'hoffe', 'bitte', 'verbietet'], show=True))],
    'L28-t4': lambda: [ST('L28-t4', a='0:dl:g', b='1:ex:c', w=130, pre=hide(1, ['habe Lust', 'Hast|Zeit', 'hat Angst', 'haben die Möglichkeit', 'macht Spaß'], show=True))],
    'L28-t5': lambda: [ST('L28-t5', a='0:dl:g', b='1:ex:c', w=130, pre=hide(1, ['Es ist wichtig', 'Es ist schwer', 'Es ist schön', 'Es ist verboten'], show=True))],
    'L28-t6': lambda: [ST('L28-t6', a='0:ko:=', b='1:ex:c:/', w=140)],
    'L28-t7': lambda: [ST('L28-t7', a='0:lab:=,2:sm:=', b='1:ex:c', w=150, veil=['Lass uns'])],
    'L28-t11': lambda: [ST('L28-t11')],
    'L18-t7': lambda: [T('L18-t7', '104|1fr|86', '0:lab:=|1:ex:g|2:ko:=', pre=es_rows, rh=22, top=False, groups=True, eq=False)],
    'L18-t8': lambda: [ST('L18-t8', w=160, pre=hide(2, ['kalt', 'schlecht', 'langweilig', 'egal', 'zu groß', 'schwer']))],
    # 7 형용사
    'L24-t2': lambda: [T('L24-t2', '150|74|1fr', '0:ko:=|1:lab:x|2:ex:=:/', top=True, rh=SR)],
    'L23-t4': lambda: [decl('L23-t4'), box('L23-k2')],
    'L24-t4': lambda: [decl('L24-t4'), box('L24-k1')],
    'L24-t5': lambda: [decl('L24-t5'), box('L24-k2')],
    'L23-t5': lambda: [ST('L23-t5', a='0:de:=,3:sm:=', b='1:ex:=,2:ex:c', w=140)],
    'L23-t6': lambda: [T('L23-t6', '92|1fr', '0:lab:=|1:ex:c:/', top=True, eq=False, pre=remark(1))],
    'L24-t6': lambda: [decl('L24-t6', two=True)],
    'L32-t6': lambda: [ST('L32-t6', w=150)],
    'L25-t2': lambda: [G2('L25-t2', '130|1fr|1fr', '0:dn:=|1:dn:x|2:dn:x')],
    'L25-e1': lambda: [comp('L25-e1', '130|1fr', ['원급', '최상급'])],
    'L25-e2': lambda: [comp('L25-e2', '130|1fr|1fr', ['원급', '비교급', '최상급'])],
    'L25-t3': lambda: [G2('L25-t3', '130|1fr|1fr', '0:dn:=|1:dn:x|2:dn:x', pre=zip_rows([0, 1, 2]))],
    'L25-t4': lambda: [G2('L25-t4', '130|1fr|1fr', '0:dn:=|1:dn:x|2:dn:x')],
    'L25-t5': lambda: [ST('L25-t5', a='0:ko:=,1:de:x', b='2:ex:c')],
    'L25-e7': lambda: [sent('L25-e7')],
    'L25-e8': lambda: [sent('L25-e8', veil=['umso'])],
    'L34-t2': lambda: _last(T('L34-t2', '58|1fr', '0:de:x|1:dn:=:2,2:ex:c', chunk=[6, 6], top=True, cls='li', eq=False), box('L34-k1')),
    'L34-t3': lambda: T('L34-t3', '58|1fr', '0:de:x|1:dn:=:2,2:ex:c', chunk=[5, 5], top=True, cls='li', eq=False),
    'L34-t4': lambda: [G2('L34-t4', '1fr|1fr|1fr', '0:dn:c|1:dn:c|2:dn:c')],
    'L35-t4': lambda: [IT('L35-t4', a='0:de:=,1:sm:=', b='2:dn:a:2', w=78)],
    'L35-t5': lambda: [IT('L35-t5', a='0:de:=,1:sm:=', b='2:dn:a:/', w=92)],
    # 8 전치사
    'L14-t2': lambda: [G2('L14-t2', '66|1fr|34', '0:lab:=|1:de:x|2:sm:=', rh=36)],
    'L14-t3': lambda: [IT('L14-t3', a='0:de:x,1:ko:=', b='2:ex:c:/', w=128)],
    'L14-t5': lambda: T('L14-t5', '140|1fr', '0:de:x,1:ko:=|2:ex:c:/', chunk=[5, 5], top=True, cls='li', eq=False),
    'L14-t7': lambda: [G2('L14-t7', '92|70|1fr', '0:lab:=|1:de:x|2:ex:f')],
    'L15-t1': lambda: [T('L15-t1', '118|1fr|1fr', '0:de:=,1:sm:=|2:ex:c|3:ex:c', top=True, rh=SR)],
    'L15-t3': lambda: [T('L15-t3', '74|1fr|1fr|1fr', '0:ko:=|1:ex:p:/|2:ex:p:/|3:ex:p:/', top=True, rh=SR)],
    'L15-t4': lambda: [ST('L15-t4')],
    'L15-t5': lambda: [G2('L15-t5', '64|1fr|1fr|1fr', '0:lab:=|1:de:x|2:de:x|3:dn:x')],
    'L16-t4': lambda: [IT('L16-t4', a='0:de:x,1:ko:=', b='2:ex:c:/', w=118)],
    'L37-t5': lambda: T('L37-t5', '46|134|1fr', '0:lab:=|1:de:g:/|2:sm:=,3:ex:c:/', chunk=[5, 6], top=True, cls='li', eq=False, pre=one_each(1)),
    'L07-t10': lambda: ST('L07-t10', b='2:ex:c:2', w=138, chunk=[6, 6], veil=['im'], cls='aw'),
    # 9 접속사와 연결어
    'L19-t1': lambda: [ST('L19-t1')],
    'L19-t2': lambda: [ST('L19-t2', a='1:de:x,0:ko:=', pre=hide(2, ['', '', '', 'Zuerst', '', '', '']))],
    'L19-t3': lambda: [ST('L19-t3', a='0:de:x,1:ko:=', w=150)],
    'L19-t4': lambda: [ST('L19-t4', a='0:de:x,1:ko:=', w=150)],
    'L19-t5': lambda: [ST('L19-t5', w=150)],
    'L20-t2': lambda: [ST('L20-t2')],
    'L20-e2': lambda: [sent('L20-e2', veil=['dadurch', 'dass'])],
    'L20-e3': lambda: [sent('L20-e3')],
    'L20-e4': lambda: [sent('L20-e4')],
    'L20-e5': lambda: [sent('L20-e5', veil=['es sei denn', 'außer wenn'])],
    'L27-t2': lambda: [G2('L27-t2', '110|1fr|1fr', '0:lab:=|1:de:x|2:de:x'), box('L27-k1')],
    'L27-t3': lambda: [ST('L27-t3')],
    'L27-t4': lambda: [T('L27-t4', '62|180|1fr', '0:lab:=|1:kd:c|2:kd:c', pre=dash_lines, top=True, rh=SR, cls='fx')],
    'L27-t5': lambda: [G2('L27-t5', '44|92|1fr|88', '0:lab:=|1:ex:c|2:ex:c|3:ex:c')],
    'L27-t6': lambda: [ST('L27-t6', w=150)],
    'L28-t8': lambda: [ST('L28-t8', pre=hide(2, ['', '', 'zu lernen']))],
    'L37-t2': lambda: [ST('L37-t2', w=150)],
    'L37-t3': lambda: [ST('L37-t3', a='0:de:x,2:ko:=,1:sm:=', b='3:ex:c', w=158)],
    'L37-t4': lambda: [ST('L37-t4', w=150)],
    'L37-e1': lambda: [sent('L37-e1')],
    'L37-e2': lambda: [sent('L37-e2')],
    'L37-t6': lambda: [G2('L37-t6', '1fr|1fr', '0:ex:=|1:ex:x')],
    # 10 어순과 부정
    'L04-t7': lambda: [ST('L04-t7', a='0:lab:=,1:ko:x', b='2:ex:=:/')],
    'L06-e2': lambda: [sent('L06-e2')],
    'L20-t1': lambda: [T('L20-t1', '66|1fr', '0:lab:=|1:ex:=,2:ex:x,3:sm:=', pre=note_line(2), top=True, rh=52,
                         head=['경우', '주문장 → 종속절'])],
    'L09-t4': lambda: [ST('L09-t4', a='0:ko:=', b='1:ex:rm:/', head=['nicht 바로 뒤에 오는 것', ('예', 'nicht가 들어갈 자리에 V표')], w=140)],
    'L09-t5': lambda: [T('L09-t5', '102|1fr|1fr', '0:ex:=|1:ex:g|2:ex:g', top=True, rh=SR)],
    'L09-t6': lambda: [T('L09-t6', '84|100|1fr', '0:dl:=|1:dl:g|2:ex:c', top=True, rh=SR), box('L09-k1')],
    # 11 말투와 추측
    'L21-t3': lambda: [ST('L21-t3')],
    'L21-t4': lambda: [ST('L21-t4', w=160)],
    'L21-t5': lambda: [ST('L21-t5', w=160)],
    'L21-t6': lambda: [ST('L21-t6')],
    'L36-t1': lambda: [T('L36-t1', '50|1fr|1fr', '0:lab:=|1:ex:k|2:ex:k', top=True, rh=SR)],
    'L36-d2': lambda: [('화법조동사', [flow('L36-d2')]), ('부사', [T('L36-t2', '88|124|1fr', '0:lab:=|1:dl:g|2:ex:c', top=True, rh=SR)])],
    'L36-t3': lambda: [ST('L36-t3', w=150)],
    'L36-t4': lambda: [ST('L36-t4', w=160)],
    # 12 수와 시간
    'L07-t2': lambda: [G2('L07-t2', '18|1fr|18|1fr|18|1fr', '0:lab:=|1:de:x|2:lab:=|3:de:x|4:lab:=|5:de:x')],
    'L07-t3': lambda: [G2('L07-t3', '24|130|1fr', '0:lab:=|1:de:x|2:sm:=')],
    'L07-t4': lambda: [G2('L07-t4', '24|1fr|24|1fr', '0:lab:=|1:de:x|2:lab:=|3:de:x')],
    'L07-d2': lambda: [d_items('L07-d2', '24|152|1fr', ['수', '독일어', '일의 자리를 먼저 읽고, 한 단어로 붙여요'])],
    'L07-t5': lambda: [G2('L07-t5', '66|1fr', '0:lab:=|1:de:x'), box('L07-k1')],
    'L07-e1': lambda: [d_items('L07-e1', '40|220|1fr', ['연도', '독일어', ''])],
    'L07-t6': lambda: [T('L07-t6', '56|76|1fr', '0:lab:=|1:ko:x|2:de:c', rh=30, top=False), box('L07-k2')],
    'L07-t7': lambda: [week('L07-t7')],
    'L07-t8': lambda: [ST('L07-t8', a='0:ex:=', b='1:ex:c,2:sm:=', w=172)],
    'L07-t9': lambda: [G2('L07-t9', '62|1fr|1fr', '0:lab:=|1:dn:x|2:dn:x')],
    'L07-t11': lambda: [G2('L07-t11', '66|1fr', '0:lab:=|1:de:g')],
    'L06-t3': lambda: [T('L06-t3', '32|150|1fr', '0:lab:=|1:de:g:/|2:ex:c', top=True, rh=None, eq=False)],
}


MULTI = {'L13-t9', 'L18-t5', 'L34-t2', 'L34-t3', 'L14-t5', 'L37-t5', 'L07-t10', 'L13-t10'}      # 덩어리마다 따로 한 묶음(1/2 · 2/2)


def auto(bid):
    """CFG 에 없는 블록의 기본 모양: 규칙 상자 · 예문 목록 · 격변화표는 제 모양으로, 그 밖의 표는 첫 칸과 한국어 칸만 보이고 나머지는 비운다"""
    kind = bid.split('-')[1][:1]
    if kind == 'k':
        return box(bid)
    if kind == 'e':
        return sent(bid)
    if kind != 't':
        raise RuntimeError('pdf-merk.py: 도식 %s 의 모양이 CFG 에 없습니다. CFG 에 적어 주세요.' % bid)
    head, rows = grid(bid)
    if 'decl-m' in ' '.join(BeautifulSoup(ab.block_html(bid), 'lxml').find('table').get('class') or []) and len(head) in (4, 5):
        return decl(bid)
    ko = [sum(bool(HAN.search(text(ss))) for r in rows for ss, g in r[i]) * 2 > len(rows) for i in range(len(head))]
    return T(bid, '|'.join(['1fr'] * len(head)), '|'.join(['0:lab:='] + ['%d:%s' % (i, 'ko:=' if ko[i] else 'de:x') for i in range(1, len(head))]), rh=26, top=False)


def topics():
    """→ [(부 번호, 제목, 덧제목, 과 번호, 몇 번째, HTML)]"""
    out, plain = [], []
    for i, (_, _, items) in enumerate(ab.PARTS, 1):
        for title, bids in items:
            les, (main, _, sub) = int(bids[0][1:3]), (title or '남성과 중성의 부정관사').partition(' — ')
            try:
                if bids[0] in CFG:
                    bl = CFG[bids[0]]()
                else:
                    bl = [auto(b) for b in bids]
                    plain += bids
            except (AssertionError, IndexError, ValueError) as e:
                raise RuntimeError('pdf-merk.py: CFG 의 「%s」(%s)이 표의 지금 모양과 맞지 않습니다: %s' % (bids[0], title, e))
            if bids[0] in MULTI:
                out += [(i, main, sub, les, '%d/%d' % (j, len(bl)), b) for j, b in enumerate(bl, 1)]
            elif isinstance(bl[0], tuple):               # 한 제목 아래의 표 둘: (덧제목, [덩어리])
                out += [(i, main, s or sub, les, '', ''.join(b)) for s, b in bl]
            else:
                out.append((i, main, sub, les, '', ''.join(bl)))
    if plain:
        print('  참고 anhang: pdf-merk.py 의 CFG 에 없어 기본 모양으로 만든 것 — %s' % ', '.join(plain), file=sys.stderr)
    return out


# ════════════════════════════════════════════════════════════════ 첫 쪽과 차례
# 첫 쪽의 QR 코드: P.SITE + '#/anhang'(33×33칸, 한 줄이 16진수 하나). 주소를 바꾸면 이것도 새로 만든다
QR = ('1fc81527f 105b34841 174e71c5d 175acc75d 17455da5d 105471c41 1fd55557f 000133c00 1f7dc21aa 18289d247 1b4b315aa 00ae66884 087be95b8 '
      '111595ac3 13e8a1482 1d3a43da4 00e9ba5b2 17be9e2cb 0659f588a 16a257f34 0fdbaa7b2 1e8e13ecb 11f4bdc2a 11b5549fc 10698a5f9 001e83115 '
      '1fd5f8b5a 104943b1c 175fca5f1 175e16db8 175d20c4a 105642c2c 1fd3f87ea')
DOTS = '<span class="ck"><i>1</i><i>3</i><i>7</i></span>'
STEPS = (
    '하루에 한 장씩 봅니다. 공부한 날과 복습할 날(1일, 3일, 7일 뒤)을 오른쪽 위에 적습니다.',
    '왼쪽 표를 소리 내어 읽고 외웁니다. 굵은 말과 밑줄 친 어미를 먼저 외웁니다.',
    '가운데 점선을 따라 왼쪽을 뒤로 접습니다. 오른쪽 빈칸에 들어갈 말을 공책에 쓰거나 소리 내어 말합니다.',
    '종이를 펴서 같은 줄의 답과 맞춰 봅니다. 틀린 줄은 다시 외웁니다.',
    '1일, 3일, 7일 뒤에 3번과 4번을 되풀이합니다. 모두 맞힌 날의 동그라미에 표시하고, 빈칸은 마지막 복습 때 채웁니다.',
)
SIGNS = (
    ('<span class="gx gm"><b>m</b></span><span class="gx gf"><b>f</b></span><span class="gx gn"><b>n</b></span><span class="gx gpl"><b>pl</b></span>', '남성, 여성, 중성, 복수'),
    ('gut<u class="e">er</u> &nbsp;<b>mir</b>', '외울 어미와 바뀌는 글자 · 먼저 외울 말'),
    ('<i class="bx"></i>', '답을 쓰는 자리. 문장 속의 밑줄은 하나에 한 낱말입니다'),
    (DOTS, '1일, 3일, 7일 뒤의 복습에서 모두 맞히면 표시'),
    ('<a class="lk">3과</a>', '그 내용을 설명한 Syntalab의 과. 화면에서 누르면 열립니다'),
    ('● &nbsp;○', '예외가 거의 없는 규칙 · 대체로 맞는 규칙'),
)


def fold_svg(step):
    """접는 법 그림: 1 펴고 읽기, 2 왼쪽을 뒤로 접기, 3 빈칸에 답하기, 4 펴서 맞추기"""
    paper = 'stroke="#374567" stroke-width="1" fill="#fff" stroke-linejoin="round"'

    def lines(x, y, widths, color):
        return ''.join('<path d="M%g %gh%g" stroke="%s" stroke-width="1.6"/>' % (x, y + 7 * i, w, color) for i, w in enumerate(widths))
    answers = lines(11, 18, (22, 17, 20, 14), '#5e6e83')

    def blanks(x):
        return ''.join('<rect x="%g" y="%g" width="22" height="4.6" rx="1" fill="#d9e0ea"/>' % (x, 15.7 + 7 * i) for i in range(4))

    def done(x):
        return lines(x, 18, (20, 15, 18, 12), '#374567')
    sheet = '<rect x="4" y="4" width="72" height="48" rx="1.5" %s/><path d="M40 4v48" stroke="#8b97a8" stroke-width=".9" stroke-dasharray="2.4 2"/>' % paper
    return '<svg viewBox="0 0 80 58">%s</svg>' % {
        1: sheet + answers + blanks(47),
        2: ('<path d="M40 4L17 10.500V55L40 52z" stroke="#374567" stroke-width="1" fill="#e9edf4" stroke-linejoin="round"/>'
            '<rect x="40" y="4" width="36" height="48" rx="1" %s/>%s<path d="M27 3C17 -1 7 5 7 15" fill="none" stroke="#374567" stroke-width="1.1"/>'
            '<path d="M4.200 11.500L7 16l3.200-4.200" fill="none" stroke="#374567" stroke-width="1.1" stroke-linejoin="round"/>') % (paper, blanks(47)),
        3: '<rect x="22" y="4" width="36" height="48" rx="1.500" %s/>%s%s' % (paper, blanks(29), done(30)),
        4: sheet + answers + blanks(47) + done(48)}[step]


def _logo():
    return '<img src="%s" alt="">' % P._asset('assets/logo.png')


def first_page(book=False):
    dark = []
    for y, row in enumerate(QR.split()):
        dark += ['M%d %dh%dv1h-%dz' % (m.start(), y, len(m.group()), len(m.group())) for m in re.finditer('1+', format(int(row, 16), '033b'))]
    app, last, n = P.SITE + '#/anhang', int(P.load_meta()[0][-1]['n']), len(ab.PARTS)
    return ('<div class="pg fp" id="p1"><div class="fold"></div><div class="L"><div class="top">%s<span class="br">SODA Syntalab</span></div>'
            '<h1>암기 노트</h1><div class="su">독일어 문법 A1–B2</div>'
            '<div class="ds">Syntalab 1과부터 %d과까지 나온 변화표와 목록 가운데 외워 둘 것만 골라 %s 주제로 모았습니다.</div>'
            '<a class="qr" href="%s"><svg viewBox="0 0 33 33" shape-rendering="crispEdges"><path fill="#1f2e4a" d="%s"/></svg>'
            '<span>%s</span></a></div>'
            '<div class="Rr"><section><h2>쓰는 법</h2><div class="fo">%s</div><ol>%s</ol></section>'
            '<section><h2>기호</h2><dl>%s</dl></section><span class="ac">Sophia Deutsch Akademie</span></div></div>') % (
        _logo(), last, '열두' if n == 12 else '%d개' % n, esc(app), ''.join(dark),
        '화면으로는 Syntalab 앱에서<br>볼 수 있습니다.' if book else '설명은 Syntalab 앱에서<br>볼 수 있습니다.',
        ''.join('<div>%s%s</div>' % (fold_svg(k), x) for k, x in enumerate(('펴고 읽기', '왼쪽을 뒤로 접기', '빈칸에 답하기', '펴서 맞추기'), 1)),
        ''.join('<li>%s</li>' % x for x in STEPS),
        ''.join('<dt>%s</dt><dd>%s</dd>' % (a, '그 내용을 설명한 과. 화면에서 누르면 이 책의 그 과로 갑니다' if book and '3과' in a else b) for a, b in SIGNS))


def toc_page(no, parts, base=0, back=''):
    """차례 한 쪽. 쪽 번호와 제목은 쪽을 나눈 뒤 pdf-merk.js 가 채운다(data-p 의 부 번호)"""
    first = no == 2
    return ('<div class="pg tc" id="%s"><div class="hd"><div>%s<span class="br">SODA Syntalab</span><span class="pill">암기 노트</span>'
            '<span class="pn2">차례</span></div><i></i><div></div></div>%s<div class="toc-l" data-p="%s"></div>'
            '<div class="ft"><div>%s</div><i></i><div><span></span><span>Sophia Deutsch Akademie<b>%d</b></span></div></div></div>') % (
        'toc' if first else 'toc%d' % no, _logo(),
        '<h2>차례<small>외운 표에 표시합니다. 제목을 누르면 그 쪽으로 갑니다.</small></h2>' if first else '', ','.join(map(str, parts)), back, base + no)


# ════════════════════════════════════════════════════════════════ 문서
def topic_html(k, t):
    part, main, sub, les, nth, body = t
    name = '<span>%s</span>%s%s' % (h(main), '<span class="ts">%s</span>' % h(sub) if sub else '', '<span class="tp-n">%s</span>' % nth if nth else '')
    return ('<section class="tp" id="t%d" data-p="%d"><div class="r t2"><h3>%s<a class="lk" href="%s">%d과</a></h3><i></i><h3 class="q2">%s%s</h3></div>%s</section>'
            % (k, part, name, '%s#/L%02d' % (P.SITE, les), les, name, DOTS, body))


def build_html(base=0):
    """→ (HTML, 문서 제목). 쪽은 아직 나누지 않았다 — 주제들이 #flow 에 차례로 들어 있고 pdf-merk.js 가 쪽에 담는다.
    base: 전체 교재 끝에 붙일 때 앞에 있는 쪽 수(따로 된 파일은 0)."""
    P.fonts_css()                                        # 빈칸의 폭을 재는(width) 글꼴 파일을 먼저 준비해 둔다
    lora = P.lora_css()
    ts = topics()
    n = len(ab.PARTS)
    data = {'parts': {i: [ko, de] for i, (ko, de, _) in enumerate(ab.PARTS, 1)}, 'logo': P._asset('assets/logo.png'), 'front': FRONT}
    back = '<a href="%stoc">↑ 목차</a>' % TO if base else ''
    if base:                                             # 전체 교재: 꼬리말에 암기 노트의 차례와 책의 목차로 가는 링크를 함께 둔다
        data.update(base=base, back='<a href="#toc">↑ 암기 노트 차례</a>' + back.replace('<a ', '<a class="b2" '))
    data = json.dumps(data, ensure_ascii=False)
    title = P.BRAND['main']['lehr'][0] + ' 암기 노트'
    body = ('<div id="flow">%s</div><div id="out">%s</div>'
            % (''.join(topic_html(k, t) for k, t in enumerate(ts, 1)),
               first_page(bool(base)) + toc_page(2, range(1, n // 2 + 1), base, back) + toc_page(3, range(n // 2 + 1, n + 1), base, back)))
    # 찍히는 글자만 모은다(도구의 설명을 고쳐도 글꼴이 달라지지 않게). 끝의 몇 자는 pdf-merk.js 가 찍는다
    P._cache['chars-merk'] = P.all_chars('lehr') | set(re.sub('<[^>]+>', '', body)) | set('공부한 날 월 일 복습할 ↑ 차례' + ('암기 노트 목차' if base else ''))
    css = P.fonts_css('merk') + lora
    return ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>%s</title><style>%s%s</style></head><body>%s<script>window.D=%s;</script><script>%s</script></body></html>'
            % (esc(title), css, P._tool_file('pdf-merk.css'), body, data.replace('</', '<\\/'), P._tool_file('pdf-merk.js'))), title


def source_text(meta):
    """지문(signature)에 넣을 원본: 부록의 차례와 거기 실린 표들."""
    return json.dumps([[ko, de, [[t, bids, [ab.block_html(b) for b in bids]] for t, bids in items]] for ko, de, items in ab.PARTS], ensure_ascii=False)


# ════════════════════════════════════════════════════════════════ 만들기
WORD = re.compile(r'[A-Za-zÄÖÜäöüß]+|[가-힣]+|\d+')


def check_words(left):
    """왼쪽 반(부 번호 → 글)에 원본의 낱말이 빠짐없이 있는지. 표를 고쳐 놓다가 글이 빠지는 것을 막는다. → 부마다 모자란 낱말"""
    lost = []
    for i, (ko, _, items) in enumerate(ab.PARTS, 1):
        want = collections.Counter()
        for _, bids in items:
            for b in bids:
                d = BeautifulSoup(ab.block_html(b), 'lxml')
                for x in d.select('.gt-tip,.ax-src,thead'):
                    x.extract()
                for x in d.find_all('br'):
                    x.replace_with(' ')
                for x in d.select('td,p,li,.tc-ko,.co-badge,.dgm-cap,[class^=exl],[class^=flow]'):
                    x.insert(0, ' ')
                    x.append(' ')
                want.update(WORD.findall(d.get_text().replace(WJ, '')))
        have = collections.Counter(WORD.findall(left.get(str(i), '').replace(WJ, '')))
        lost += ['%d부 %s: %s' % (i, ko, w) for w, n in want.items() if have[w] < n]
    return lost


def outline(toc, n0, top):
    """책갈피: 쓰는 법 · 차례, 그리고 부마다 하나(그 아래에 표들). n0: 앞에 있는 쪽 수"""
    import pikepdf

    def item(name, p):
        return pikepdf.OutlineItem(name.replace(WJ, '').replace('\u00a0', ' '), n0 + p - 1, 'XYZ', left=0, top=top)
    out, part, seen = [item('쓰는 법', 1), item('차례', 2)], 0, set()
    for t in toc:
        if t['p'] != part:
            part = t['p']
            node = item('%d %s' % (part, ab.PARTS[part - 1][0]), t['no'])
            node.is_closed = True
            out.append(node)
        name = t['m'] + (' — ' + t['s'] if t['s'] else '')
        if (part, name) not in seen:                     # 1/2 · 2/2 로 나눈 목록은 첫 쪽에만
            seen.add((part, name))
            node.children.append(item(name, t['no']))
    return out


def numbers(toc, n0):
    """책의 목차에 적을 쪽 번호: ax-0(첫 쪽), ax-1 …(부마다 첫 쪽)"""
    out = {'ax-0': n0 + 1}
    for t in toc:
        out.setdefault('ax-%d' % t['p'], n0 + t['no'])
    return out


def attach(pdf, ax_pdf, toc, pages):
    """전체 교재(열어 둔 pdf) 뒤에 암기 노트의 쪽들을 붙이고 두 문서 사이의 링크를 잇는다. pages: 이름 붙은 자리 → (쪽, 높이)
    → (책갈피 항목, 갈 곳을 찾지 못한 링크 수)"""
    import pikepdf
    n0, lost = len(pdf.pages), 0
    with pikepdf.open(ax_pdf) as ax:
        at = {p.objgen: i for i, p in enumerate(ax.pages)}
        to = []                                          # 쪽마다 [링크가 가리키는 쪽]. 쪽을 옮기면 쪽을 가리키던 값이 비므로 적어 두고 다시 넣는다
        for page in ax.pages:
            row = []
            for a in page.get('/Annots') or []:
                d = a.get('/Dest')
                row.append(at.get(d[0].objgen) if isinstance(d, pikepdf.Array) else None)
                if d is not None:
                    del a['/Dest']
            to.append(row)
        pdf.pages.extend(ax.pages)
    side = float(pdf.pages[n0].MediaBox[3])

    def go(a, i, top):
        a.Dest = pikepdf.Array([pdf.pages[i].obj, pikepdf.Name.XYZ, 0, top, 0])
        if '/A' in a:
            del a['/A']
    first = numbers(toc, n0)
    for i, page in enumerate(pdf.pages):
        for j, a in enumerate(page.get('/Annots') or []):
            uri = str(a.A.URI) if '/A' in a and '/URI' in a.A else ''
            if i >= n0 and to[i - n0][j] is not None:
                go(a, n0 + to[i - n0][j], side)
            elif uri.startswith(TO):
                k = uri[len(TO):]
                if k == 'toc':                           # 목차는 표지 다음 쪽(finish 의 home 과 같다)
                    go(a, pages.get('toc', (2, 0))[0] - 1, float(pdf.pages[0].MediaBox[3]))
                elif 'ax-' + k in first:
                    go(a, first['ax-' + k] - 1, side)
                else:
                    lost += 1
            elif i >= n0 and uri.startswith(P.SITE + '#/L'):      # 「3과」: 앱이 아니라 이 책의 그 과로
                p = pages.get(uri.rsplit('/', 1)[1])
                if p and p[0]:
                    go(a, p[0] - 1, p[1])
                else:
                    lost += 1
    node = pikepdf.OutlineItem('부록 · 암기 노트', n0, 'XYZ', left=0, top=side)
    node.children.extend(outline(toc, n0, side))
    node.is_closed = True
    return node, lost


def finish(tmp_pdf, out_pdf, title, toc, ref_px):
    """책갈피와 문서 정보를 넣고, 문서 안 링크를 쪽을 직접 가리키게 바꾼다(까닭은 pdf-build.py 의 finish).
    → (뜻밖의 글꼴 이름들, 찍힌 배율, 갈 곳을 찾지 못한 링크 수, 쪽 수)"""
    import pikepdf
    pikepdf.settings.set_flate_compression_level(9)
    with pikepdf.open(tmp_pdf) as pdf:
        top = float(pdf.pages[0].MediaBox[3])
        named, lost, widths = pdf.Root.get('/Dests'), 0, []
        for page in pdf.pages:
            for a in page.get('/Annots') or []:
                d = a.get('/Dest')
                if not isinstance(d, (pikepdf.Name, pikepdf.String)):
                    continue
                if str(d).lstrip('/') == 'toc':
                    widths.append(float(a.Rect[2]) - float(a.Rect[0]))
                t = named.get('/' + str(d).lstrip('/')) if named is not None else None
                if not isinstance(t, pikepdf.Array):
                    lost += 1
                    continue
                a.Dest = pikepdf.Array([t[0], pikepdf.Name.XYZ, 0, top, 0])
        if '/Dests' in pdf.Root:
            del pdf.Root['/Dests']
        with pdf.open_outline() as ol:
            ol.root += outline(toc, 0, top)
        for k in list(pdf.docinfo.keys()):               # 만든 시각을 빼서, 내용이 같으면 파일도 같게
            del pdf.docinfo[k]
        pdf.docinfo['/Title'] = title
        pdf.docinfo['/Author'] = 'Sophia Deutsch Akademie'
        pdf.docinfo['/Subject'] = ' '.join(P.BRAND['main']['lehr'])
        pdf.Root.PageMode = pikepdf.Name.UseOutlines
        pdf.Root.Lang = pikepdf.String('ko-KR')
        pdf.Root.ViewerPreferences = pikepdf.Dictionary(DisplayDocTitle=True)
        odd = set()
        for obj in pdf.objects:
            if isinstance(obj, pikepdf.Dictionary) and obj.get('/Type') == '/Font':
                name, sub = str(obj.get('/BaseFont', '')), str(obj.get('/Subtype', ''))
                if sub == '/Type3' or not re.match(r'/(?:[A-Z]{6}\+)?(?:%s)\b' % '|'.join(FONT_NAMES), name):
                    odd.add('%s (%s)' % (name.lstrip('/') or '이름 없음', sub.lstrip('/')))
        n = len(pdf.pages)
        pdf.save(out_pdf, compress_streams=True, recompress_flate=True, deterministic_id=True,
                 object_stream_mode=pikepdf.ObjectStreamMode.generate)
    scale = sorted(widths)[len(widths) // 2] / (ref_px * .75) if widths and ref_px else 1.0
    return sorted(odd), scale, lost, n


def build(chrome, target, out_pdf, keep_html=False, base=0):
    """→ dict(pages, bytes, report, toc) — pdf-build.py 의 build() 와 같은 모양. base: 전체 교재 끝에 붙일 쪽들이면 앞에 있는 쪽 수"""
    import shutil
    import tempfile
    doc, title = build_html(base)
    work = tempfile.mkdtemp(prefix='syntalab-pdf-')
    hp, tmp = os.path.join(work, target + '.html'), os.path.join(work, 'print.pdf')
    try:
        with open(hp, 'w', encoding='utf-8') as f:
            f.write(doc)
        s, tab = chrome.open('file://' + hp, P.ATTR_JS % 'data-pdf-fit' + '==="1"')
        err = chrome.eval(s, P.ATTR_JS % 'data-pdf-error')
        if err:
            raise RuntimeError('pdf-merk.js 오류 (%s): %s' % (target, err))
        report = json.loads(chrome.eval(s, P.ATTR_JS % 'data-pdf-report') or '{}')
        lost = check_words(report.pop('left'))
        if lost:
            raise RuntimeError('암기 노트의 왼쪽 반에 원본의 낱말이 빠졌습니다(pdf-merk.py 의 CFG 확인) — %s' % ' / '.join(lost[:20]))
        chrome.pdf(s, tmp)
        if keep_html:                                    # 쪽을 나눈 뒤의 모습 그대로 남긴다
            with open(os.path.splitext(out_pdf)[0] + '.html', 'w', encoding='utf-8') as f:
                f.write('<!doctype html>' + re.sub(r'<script>.*?</script>', '', chrome.eval(s, 'document.documentElement.outerHTML'), flags=re.S))
        chrome.close_page(tab)
        toc = report.pop('toc')
        report['fonts'], report['scale'], report['lost'], n = finish(tmp, out_pdf, title, toc, report.get('ref', 0))
        if n != report['pages']:
            report['over'].append({'key': target, 'tag': '쪽 수', 'over': n - report['pages'], 'text': '%d쪽이어야 하는데 %d쪽' % (report['pages'], n)})
    finally:
        shutil.rmtree(work, ignore_errors=True)
    return dict(pages=n, bytes=os.path.getsize(out_pdf), report=report, toc=toc)


def note(n):
    """만들 때 한 줄로 알리는 것."""
    return ('묶음 %d · 한 줄짜리 표 %d · 두 줄짜리 표 %d · 글자 줄인 줄 %d(가장 작게 %.2f배) · 두 줄로 나눈 칸 %d · 줄 사이를 넓힌 쪽 %d(아래에 남은 자리 많아야 %dpt)'
            % (n.get('tp', 0), n.get('one', 0), n.get('two', 0), n.get('fs', 0), n.get('min', 1), n.get('br', 0), n.get('wide', 0), n.get('left', 0)))
