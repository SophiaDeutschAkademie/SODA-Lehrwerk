"""문법 연습의 「하루 한 장」 인쇄용 PDF. 지금은 C1 문법 연습(Übung 38~46 · 통합 복습 5)이 이 모양이다.

pdf-build.py 가 불러 쓰는 파일이라 혼자 실행하지 않는다(python3 grammatik/tools/pdf-build.py U38 c1ubook).
글꼴 · 자료 읽기 · Chrome 은 pdf-build.py 의 것을 쓰고(P), 모양은 pdf-blatt.css, 폭과 높이 맞추기는 pdf-blatt.js 에 있다.

쪽 구성 — 종이 한 장의 앞면이 문제, 뒷면이 그 문제의 정답과 해설이다. 그래서 쪽 번호의 홀짝이 늘 맞아야 한다.
    1쪽         첫 쪽. 전체 PDF 는 쓰는 법 · 기호 · 차례, 연습 하나짜리 파일은 이름 칸 · 쓰는 법 · 기호
    짝수 쪽     핵심 정리: 교재의 「이 과 정리」 · 기록표 · 확인할 것. 오른쪽의 첫 문제 쪽과 마주 본다
    홀수 쪽     문제. 기본 16문항은 여덟씩 두 장, 중간 · 도전 · 보강은 한 장씩. 통합 복습은 일곱씩
    짝수 쪽     그 문제의 정답과 해설. 남는 자리는 틀린 문장을 다시 쓰는 줄
    홀수 쪽     확인: 앞의 문항에서 고른 여덟 문장을 첫머리만 보고 힌트 없이 끝까지 쓴다(통합 복습에는 없음)
연습 하나가 열두 쪽이라 다음 연습도 짝수 쪽에서 시작한다. 쪽을 더하거나 뺄 때는 두 쪽씩 한다.

문항 번호와 보기 순서는 앱과 같다(앱용 HTML 인 grammatik/uebungen/*.json 에서 읽는다).
"""
import html as H
import json
import os
import re

from bs4 import BeautifulSoup, NavigableString

P = None                                             # pdf-build.py (불러 온 쪽이 넣어 준다)
FILES = ('pdf-blatt.py', 'pdf-blatt.css', 'pdf-blatt.js')
FONT_NAMES = ('Inter', 'InterDisplay', 'Pretendard', 'Lora')      # PDF 에 들어가도 되는 글꼴
PER = 8                                              # 앞면 한 쪽의 문항 수
PER_REVIEW = 7                                       # 통합 복습은 유형이 섞여 한 문항의 자리가 더 든다
CHECK = 8                                            # 확인 쪽의 문장 수
esc = H.escape
KO = re.compile('[가-힣]')
MARK = re.compile(r'^\s*([→=])\s*')                  # 바꿔 쓴 문장(→)과 뜻이 같은 문장(=)의 표시. 문장 왼쪽 여백에 찍는다

HOW = (
    '핵심 정리를 먼저 읽습니다. 첫 장은 옆의 정리 쪽을 보면서 풀어도 됩니다.',
    '양면으로 인쇄해 하루에 한 장씩 풉니다. 앞면이 문제이고 뒷면이 정답과 해설입니다.',
    '틀린 문항은 뒷면 아래에 문장 전체를 다시 씁니다.',
    '1일, 3일, 7일 뒤에 답을 가리고 다시 말해 봅니다. 맞히면 그날의 동그라미(1 · 3 · 7)에 표시합니다.',
    '확인 쪽은 앞의 문제를 모두 푼 뒤에 힌트 없이 씁니다.',
)


# ════════════════════════════════════════════════════════════════ 자료 읽기
def _text(node):
    return re.sub(r'\s+', ' ', node.get_text()).strip() if node is not None else ''


def _bare(s):
    return re.sub(r'[^A-Za-zÄÖÜäöüß0-9]+', ' ', s).strip()


def _source(key):
    """연습 원본(uebungen-src). 앱의 단어 배열 문항은 정답 문장의 문장부호를 뺀 채 적혀 있어, 다른 정답의 쉼표를 여기서 되찾는다."""
    cache = P._cache.setdefault('blatt-src', {})
    if key not in cache:
        with open(os.path.join(P.HERE, 'uebungen-src', key + '.json'), encoding='utf-8') as f:
            src = json.load(f)
        cache[key] = {_bare(a): a for it in src['items'] if it['t'] == 'order' for a in it['a']}
    return cache[key]


# 「A = …, B = …」처럼 한 줄에 표현이 여럿 든 정리는 표현마다 한 줄로 나눈다
SPLIT = re.compile(r', (?=(?:과거분사|auch wenn|selbst wenn \+ 접속법 II|außer wenn|sonst · andernfalls|nicht dürfen|sollte|아직 되어야 한다)(?: = |\())')


def summary(n):
    """교재 Lektion n 의 「이 과 정리」 → [(왼쪽 칸, 오른쪽 칸)]. 왼쪽 칸이 비면 한 줄로 쓴다."""
    meta = [m for m in P.load_meta()[0] if m['n'] == n][0]
    out = []
    for li in BeautifulSoup(P._lesson_raw(meta), 'lxml').select('.summary-card .sum-li'):
        for s in SPLIT.split(_text(li)):
            m = re.match(r'^(.{1,26}?) (?:—|=) (.+)$', s) or re.match(r'^(außer wenn|sonst · andernfalls)\((.+)\)$', s)
            out.append((m.group(1), m.group(2)) if m else ('', s))
    return out


def _lines(qq):
    """문제 글 → 줄마다 [글 | {'b': 빈칸 번호(객관식은 0), 'h': 힌트}]"""
    out, cur, nb = [], [], 0

    def add(s):
        if s and cur and isinstance(cur[-1], str):
            cur[-1] += s
        elif s:
            cur.append(s)
    for node in qq.contents:
        cls = (node.get('class') or []) if not isinstance(node, NavigableString) else []
        if isinstance(node, NavigableString):
            add(str(node).replace('\n', ' '))
        elif node.name == 'br':
            out.append(cur)
            cur = []
        elif node.name == 'input':
            nb += 1
            cur.append({'b': nb, 'h': ''})
        elif 'qh' in cls:
            cur[-1]['h'] = _text(node).strip('()')
        elif 'qblank' in cls:
            cur.append({'b': 0, 'h': ''})
        else:
            add(node.get_text())
    out.append(cur)
    res = []
    for ln in out:
        ln = [re.sub(r'\s+', ' ', x) if isinstance(x, str) else x for x in ln]
        if ln and isinstance(ln[0], str):
            ln[0] = ln[0].lstrip()
        if ln and isinstance(ln[-1], str):
            ln[-1] = ln[-1].rstrip()
        ln = [x for x in ln if x != '']
        if ln:
            res.append(ln)
    return res


class Uebung:
    """연습 하나(U38 … 또는 통합 복습 W5)의 자료. sec: [(구역 이름, [문항])]"""

    def __init__(self, meta):
        self.key, self.review = meta['key'], meta['key'].startswith('W')
        raw = P._lesson_raw(meta).replace('✕', '×').replace('⏭', '→')
        so = BeautifulSoup('<div>' + raw + '</div>', 'lxml')
        hd = so.select_one('header.lk-hd')
        self.num, self.title, self.de = _text(hd.select_one('.lk-big')), _text(hd.select_one('h1')), _text(hd.select_one('.lk-de'))
        self.goals = [_text(x) for x in hd.select_one('.x-goals').select('.x-goal')]
        self.sec = []
        for sh in so.select('.sub-head'):
            name = _text(sh.select_one('.sub-title')).split(' · ')[0].replace(' 문제', '')
            self.sec.append((name, [self._item(qi) for qi in sh.find_next_sibling(class_='quiz-block').select('.qi')]))

    def _item(self, qi):
        t = qi.get('data-t') or 'mc'
        qq, qe = qi.select_one('.qq'), qi.select_one('.qe')
        it = {'t': t, 'no': int(_text(qq.select_one('.qn').extract()).rstrip('.')), 'lines': _lines(qq), 'ko': []}
        ko = qi.select_one('.qko')
        if ko is not None:
            it['ko'] = [re.sub(r'\s+', ' ', x).strip() for x in ko.get_text('\n').split('\n') if x.strip()]
        qs, sol = qe.select_one('.qsol'), ''
        if qs is not None:
            qs.extract()
            sol = re.sub(r'^(?:정답|고친 문장)\s*·\s*', '', qs.decode_contents().strip())
        it['sol'] = [x.strip() for x in re.split(r'<br\s*/?>', sol) if x.strip()]
        it['e'] = re.sub(r'\s*<br\s*/?>\s*', ' ', qe.decode_contents().strip())
        it['acc'] = json.loads(qi['data-a']) if qi.has_attr('data-a') else []
        if t == 'mc':
            it['opts'] = []
            for o in qi.select('.qo'):
                m = re.match(r'^([a-d])\)\s*(.*)$', _text(o), re.S)
                it['opts'].append((m.group(1), m.group(2), o.get('data-c') == '1'))
        elif t == 'order':
            it['chips'] = [_text(c) for c in qi.select('.qc')]
            full = _source(self.key)
            it['acc'] = [full.get(_bare(a), a) for a in it['acc']]
        elif t == 'tr':
            it['src'] = _text(qi.select_one('.qsrc'))
        elif t == 'err':
            it['words'], it['x'] = [_text(w) for w in qi.select('.qw')], int(qi['data-x'])
        return it

    @property
    def count(self):
        return sum(len(items) for _, items in self.sec)

    def run_title(self):
        """문서 제목과 책갈피에 쓰는 이름."""
        return '%s · %s' % (self.title, self.de.split(' · ')[-1]) if self.review else 'Übung %s · %s' % (self.num, self.title)

    def sheets(self):
        """앞면 한 쪽씩: [(구역 이름, [문항])]"""
        if self.review:
            every = [it for _, items in self.sec for it in items]
            return [('통합', every[i:i + PER_REVIEW]) for i in range(0, len(every), PER_REVIEW)]
        out = []
        for name, items in self.sec:
            k = max(1, round(len(items) / PER))
            n = -(-len(items) // k)
            out += [(name, items[i:i + n]) for i in range(0, len(items), n)]
        return out


# ════════════════════════════════════════════════════════════════ 앞면: 문항
def _segments(parts):
    """줄 하나를 문장마다 나눈다(한 줄에 안 들어갈 때 pdf-blatt.js 가 문장마다 줄을 바꾼다)."""
    segs, cur = [], []
    for i, x in enumerate(parts):
        if isinstance(x, dict):
            cur.append(x)
            continue
        blank_next = i + 1 < len(parts) and isinstance(parts[i + 1], dict)
        pos = 0
        for c in P._sentence_cuts(x, blank_next):
            cur.append(x[pos:c])
            segs.append(cur)
            cur, pos = [], c
        if pos < len(x):
            cur.append(x[pos:])
    if cur:
        segs.append(cur)
    return [s for s in segs if any(isinstance(y, dict) or y.strip() for y in s)]


def _blank(x, it):
    """빈칸. 폭은 세 가지뿐이라(22 · 32 · 42mm) 답의 글자 수가 그대로 드러나지 않는다. 힌트는 빈칸 바로 아래에 놓인다."""
    if x['b'] == 0:
        return '<span class="bk mc"></span>'
    n = max(len(a) for a in it['acc'][x['b'] - 1])
    return '<span class="bk" data-w="%d" data-n="%d">%s</span>' % (
        22 if n <= 4 else 32 if n <= 8 else 42, n, '<i>%s</i>' % esc(x['h']) if x['h'] else '')


def _line(parts, it):
    """독일어 문장 한 줄."""
    parts, mark = list(parts), ''
    m = MARK.match(parts[0]) if parts and isinstance(parts[0], str) else None
    if m:
        mark, parts[0] = m.group(1), parts[0][m.end():]
        parts = [x for x in parts if x != '']
    blanks = [x for x in parts if isinstance(x, dict)]
    segs = ''.join('<span class="sg">%s</span>' % ''.join(_blank(x, it) if isinstance(x, dict) else esc(x) for x in s)
                   for s in _segments(parts))
    return '<div class="ln%s%s"%s>%s</div>' % (' t' if blanks else '', ' h' if any(x['h'] for x in blanks) else '',
                                               ' data-mk="%s"' % mark if mark else '', segs)


# 「'…'과 뜻이 같은 문장은?」 → 독일어 문장 한 줄과 질문 한 줄
QUOTE = re.compile(r"^(.*?)'(.+)'(?:과|와|을|를|의|에서|에|이|가)\s*(.+)$")


def _question(ln, it):
    s = ''.join(x if isinstance(x, str) else '\0' for x in ln)
    if not KO.search(s):
        return _line(ln, it)
    m = QUOTE.match(s)
    if not m or KO.search(m.group(2)):
        return '<div class="q">%s</div>' % esc(s)
    pre, rest = m.group(1).strip(), m.group(3)
    rest = pre + '과 ' + rest if pre else '이 문장의 뜻은?' if rest == '뜻은?' else rest
    return _line([m.group(2)], it) + '<div class="q">%s</div>' % esc(rest)


def _ko(it):
    return '<div class="ko">%s</div>' % '<br>'.join(esc(k) for k in it['ko']) if it['ko'] else ''


def front(it):
    t = it['t']
    if t == 'mc':
        # 문장이나 긴 구가 보기이면 한 줄에 하나씩: 위아래로 나란히 놓여야 서로 다른 곳이 보인다
        one = any(len(x.split()) > 3 for _, x, _ in it['opts'])
        return ''.join(_question(ln, it) for ln in it['lines']) + '<div class="op%s">%s</div>' % (' one' if one else '', ''.join(
            '<span class="o%s"><b>%s</b><span>%s</span></span>' % (' kr' if KO.search(x) else '', a, esc(x)) for a, x, _ in it['opts']))
    if t == 'fill':
        return ''.join(_line(ln, it) for ln in it['lines']) + _ko(it)
    if t == 'order':
        return '<div class="pr"><span>%s</span><em>%s</em></div><div class="ch">%s</div><div class="wl"></div>' % (
            esc(' '.join(it['ko'])), esc(it['lines'][0][0]), ''.join('<span>%s</span>' % esc(c) for c in it['chips']))
    if t == 'tr':
        return '<div class="in">%s</div>%s<div class="wl mk"></div>%s' % (
            esc(it['lines'][0][0]), _line([it['src']], it), '<div class="wl"></div>' if len(it['acc'][0]) > 66 else '')
    if t == 'err':
        return ('%s%s<div class="ln t h fx"><span class="sg"><span class="bk" data-w="42"><i>틀린 단어</i></span><u>→</u>'
                '<span class="bk" data-w="42"><i>고친 단어</i></span></span></div>' % (_line([' '.join(it['words'])], it), _ko(it)))
    raise ValueError(t)


# ════════════════════════════════════════════════════════════════ 뒷면: 정답과 해설
def _plain(s):
    return MARK.sub('', s)


def _also(rest):
    words = [a for a in rest if a not in P.DASHES]
    return ', '.join((['%s도 정답' % ', '.join(words)] if words else []) + (['비워 두어도 정답'] if len(words) < len(rest) else []))


def answer(it):
    """→ (바꾸기 전 문장들, 답이 든 문장, 다른 답). 답은 <b> 로 싼다. 문장 전체가 답이면 싸지 않는다."""
    t, src, alt = it['t'], [], ''
    if t == 'mc':
        letter, text = [(a, x) for a, x, ok in it['opts'] if ok][0]
        letter = '<b class="lt">%s</b>' % letter
        n = sum(isinstance(x, dict) for ln in it['lines'] for x in ln)
        fills = re.split(r'\s+[–-]\s+', text) if n > 1 else [text]      # 빈칸이 둘이면 보기가 「sind – haben」
        done = []
        for ln in it['lines']:
            s = ''.join(x if isinstance(x, str) else '\0' for x in ln)
            m = QUOTE.match(s)
            if '\0' in s:
                s = esc(_plain(s))
                while '\0' in s:
                    s = s.replace('\0', '<b>%s</b>' % esc(fills.pop(0)), 1)
                done.append(s)
            elif not KO.search(s):
                src.append(esc(_plain(s)))
            elif m and not KO.search(m.group(2)):
                src.append(esc(m.group(2)))
        if done:
            return src, letter + '<br>'.join(done), alt
        q = it['lines'][-1][0]
        tag = '<em>%s</em>' % re.match(r'틀린 \S+?(?=는|은)', q).group(0) if q.startswith('틀린') else ''
        return src, letter + tag + ('<span class="kr">%s</span>' if KO.search(text) else '%s') % esc(text), alt
    if t == 'fill':
        src = [_plain(s) for s in it['sol'] if '<b>' not in s]
        notes = [(i, _also([x for x in a[1:] if x != a[0]])) for i, a in enumerate(it['acc'], 1) if any(x != a[0] for x in a[1:])]
        if notes:
            alt = notes[0][1] if len(it['acc']) == 1 else ' · '.join(
                '빈칸 %d%s %s' % (i, '은' if i % 10 in (0, 1, 3, 6, 7, 8) else '는', s) for i, s in notes)
        return src, ' '.join(_plain(s) for s in it['sol'] if '<b>' in s), alt
    if t == 'err':
        x, bare = it['x'], lambda s: s.strip('.,!?;:')
        fixed = re.sub('<[^>]+>', '', it['sol'][0]).split()
        assert len(fixed) == len(it['words']), '고친 문장의 단어 수가 다릅니다: %s' % ' '.join(fixed)

        def one(words, tag):
            return ' '.join('<%s>%s</%s>%s' % (tag, esc(bare(w)), tag, esc(w[len(bare(w)):])) if i == x else esc(w)
                            for i, w in enumerate(words))
        return [one(it['words'], 's')], one(fixed, 'b'), alt
    if t == 'tr':
        src = [esc(it['src'])]
    ans = re.sub('</?b>', '', it['sol'][0])
    end = re.sub('<[^>]+>', '', ans)[-1:]
    rest = [a if a[-1:] in '.!?' else a + (end if end in '.!?' else '') for a in it['acc'][1:]]
    return src, ans, '또는 ' + ' / '.join(rest) if rest else ''


def back(it):
    src, ans, alt = answer(it)
    return ('<div class="a"><b class="no">%d</b>%s<div class="s1">%s</div>%s<div class="ex">%s</div></div>'
            % (it['no'], ''.join('<div class="s0">%s</div>' % s for s in src), ans,
               '<div class="al">%s</div>' % P.nb_html(esc(alt)) if alt else '', P.nb_html(it['e'])))


# ════════════════════════════════════════════════════════════════ 확인: 첫머리만 보고 문장 끝까지
def _two_lines(start, full):
    """첫머리 뒤에 남은 글자를 손으로 쓰면(한 글자 2.5mm) 한 줄을 넘는가"""
    return (len(full) - len(start)) * 2.5 > 172 - len(start) * 2.05


def check_items(U):
    """확인 쪽에 다시 낼 문항: [(번호, 바꾸기 전 문장 또는 '', 한국어 뜻, 첫머리, 문장 전체)].
    빈칸 문항에서 바꾸기 전 문장이 있는 것과 뒤쪽 구역의 것을 먼저 고르고, 모자라면 단어 배열로 채운다. 순서는 늘 같게 섞는다."""
    pool = []
    for si, (_, items) in enumerate(U.sec):
        for it in items:
            if it['t'] == 'order':
                full = re.sub('<[^>]+>', '', it['sol'][0])
                pool.append(((2, -si, it['no']), (it['no'], '', ' '.join(it['ko']), full.split()[0], full)))
                continue
            if it['t'] != 'fill' or len(it['lines']) > 2:
                continue
            tgt, src = it['lines'][-1], it['lines'][0] if len(it['lines']) == 2 else None
            if src is not None and (any(isinstance(x, dict) for x in src) or len(_segments(src)) > 1):
                continue
            start = ''
            for x in tgt:
                if isinstance(x, dict):
                    break
                start += x
            start = _plain(start)
            if start and not start[-1].isspace():                # 어미만 쓰는 빈칸: 잘린 낱말은 첫머리에서 뺀다
                start = start.rpartition(' ')[0]
            start = start.strip()
            full = re.sub('<[^>]+>', '', _plain([s for s in it['sol'] if '<b>' in s][-1]))
            if len(start.split()) < (1 if src else 2) or len(_segments([full])) > 1 or len(full) - len(start) < 12:
                continue
            pool.append(((0 if src else 1, -si, it['no']), (it['no'], ''.join(src) if src else '', ' '.join(it['ko']), start, full)))
    # 손글씨로 한 줄에 들어가는 것을 먼저 쓴다(쓰는 줄이 모두 한 줄이면 문항의 높이가 같다)
    pool.sort(key=lambda x: (x[0][0] == 2, _two_lines(x[1][3], x[1][4])) + x[0])
    return sorted((x[1] for x in pool[:CHECK]), key=lambda x: (x[0] * 7) % 11)


# ════════════════════════════════════════════════════════════════ 쪽
DOTS = '<i>1</i><i>3</i><i>7</i>'


def _logo():
    return '<img src="%s" alt="">' % P._asset('assets/logo.png')


def _page(no, cls, body):
    return '<div class="pg %s %s" id="p%d">%s</div>' % ('r' if no % 2 else 'v', cls, no, body)


def _head(U, what, date=True):
    return ('<div class="hd">%s<span class="br">SODA Grammatikübungen</span><span class="pill">C1</span>%s<span class="rg"><span>%s</span> %s</span></div>'
            % (_logo(), '<span class="dt">공부한 날<i></i>월<i></i>일</span>' if date else '', esc(U.num), what))


def _sub(U, n=0):
    """머리줄 아래: 연습 제목, 문제 쪽이면 맞은 개수와 복습할 날."""
    rec = ('<div class="sc">맞은 개수<span></span>/ %d</div><div class="rv"><b>복습할 날</b><i>1</i><span></span><i>3</i><span></span>'
           '<i>7</i><span></span></div>' % n) if n else ''
    return '<div class="sh"><div class="c">%s</div>%s</div>' % (esc(U.title), rec)


def _foot(no, answers=0):
    """꼬리줄. 가운데는 비워 둔다: 과를 골라 한 권으로 묶을 때(pdf/buch.js) 그 자리에 책 전체의 쪽 번호를 찍는다."""
    mid = '<a class="mid" href="#p%d">정답과 해설은 뒷면(다음 쪽)</a>' % answers if answers else ''
    return '<div class="ft"><a href="#toc">↑ 차례</a>%s<span>Sophia Deutsch Akademie<b>%d</b></span></div>' % (mid, no)


def _range(items):
    return '%d–%d' % (items[0]['no'], items[-1]['no'])


def front_page(U, name, items, no):
    rows = ''.join('<div class="row q-%s"><div class="bd"><b class="no">%d</b>%s</div><div class="ck">%s</div></div>'
                   % (it['t'], it['no'], front(it), DOTS) for it in items)
    return _page(no, 'front', _head(U, name + ' ' + _range(items)) + _sub(U, len(items)) + '<div class="rows">%s</div>' % rows + _foot(no, no + 1))


def back_page(U, items, no):
    return _page(no, 'back', _head(U, '정답 ' + _range(items), False) + _sub(U) + '<div class="as">%s<div class="rw"><h3>틀린 문장 다시 쓰기</h3></div></div>'
                 % ''.join(back(it) for it in items) + _foot(no))


def check_page(U, no, where):
    items, rows = check_items(U), ''
    for num, src, ko, start, full in items:
        rows += ('<div class="row q-ck"><div class="bd"><a class="ref" href="#p%d">%d번</a>%s<div class="cl"><span>%s</span><i></i></div>%s</div>'
                 '<div class="ck">%s</div></div>'
                 % (where[num], num, '<div class="ln"><span class="sg">%s</span></div>' % esc(src) if src else '<div class="pk">%s</div>' % esc(ko),
                    esc(start), '<div class="wl"></div>' if _two_lines(start, full) else '', DOTS))
    return _page(no, 'check', _head(U, '확인') + _sub(U, len(items)) + '<div class="tt"><b>힌트 없이 문장을 끝까지 쓰기</b>'
                 '<span>오른쪽 번호의 문항을 찾아 맞춰 봅니다</span></div><div class="rows">%s</div>' % rows + _foot(no))


def opener(U, no, plan, home):
    """핵심 정리 쪽. plan: [(이름, 문항 수, 쪽)]. home: 「↑ 차례」가 이 쪽으로 온다(연습 하나짜리 파일)."""
    if U.review:
        lab, rows = '섞여 있는 과', [(m['n'], m['ko']) for m in P.load_umeta()[0]]
    else:
        lab, rows = '핵심 정리', summary(U.num)
    sm = ''.join('<div class="k%s"><dt>%s</dt><dd>%s</dd></div>' % ('' if a else ' w', P.nb_html(esc(a)), P.nb_html(esc(b))) for a, b in rows)
    tb = ''.join('<a href="#p%d"><i></i><b>%s</b><span class="p">%d쪽</span><span class="f">공부한 날<u></u></span>'
                 '<span class="f">맞은 개수<u class="s"></u>/ %d</span></a>' % (p, esc(name), p, n) for name, n, p in plan)
    return _page(no, 'open', _head(U, lab, False) + '<div class="on%s"%s><div class="n">%s</div><div><h1>%s</h1><p lang="de">%s</p></div></div>'
                 '<section class="os"><h2>%s</h2><dl class="sm">%s</dl></section><section class="os"><h2>기록</h2><div class="tb">%s</div></section>'
                 '<section class="os"><h2>확인할 것</h2><ul class="gl">%s</ul></section>'
                 % (' num' if U.review else '', ' id="toc"' if home else '', esc(U.num), esc(U.title), esc(U.de), lab, sm, tb,
                    ''.join('<li>%s</li>' % P.nb_html(esc(g)) for g in U.goals)) + _foot(no))


def first_page(U=None, books=()):
    """첫 쪽. U: 연습 하나짜리 파일, books: 전체 PDF 의 [(연습, 첫 쪽 번호)]"""
    sign = ('<dt><span class="bk"><i>sinken → 명사</i></span></dt><dd>빈칸 아래의 작은 글씨가 힌트입니다</dd><dt>→</dt><dd>앞 문장을 바꿔 쓴 문장</dd>'
            '<dt class="d">%s</dt><dd>복습에서 맞히면 표시</dd><dt>=</dt><dd>앞 문장과 뜻이 같은 문장</dd>' % DOTS)
    how = [x for x in HOW if not (U and U.review and x.startswith(('핵심 정리', '확인 쪽')))]      # 통합 복습에는 정리도 확인 쪽도 없다
    if U:
        big, desc = U.num, '%s<br><span lang="de">%s</span>' % (esc(U.title), esc(U.de))
        more, toc = '<div class="nm">이름<u></u></div>', ''
    else:
        big, more = 'C1', ''
        desc = '문법 연습 %d과와 통합 복습, %d문항' % (sum(not x.review for x, _ in books), sum(x.count for x, _ in books))
        toc = '<section id="toc"><h2>차례</h2><div class="bt">%s</div></section>' % ''.join(
            '<a href="#p%d"><b>%s</b><span>%s</span><em>%d쪽</em></a>' % (p, esc(x.num), esc(x.title), p) for x, p in books)
    return _page(1, 'fp', '<div class="top">%s<span class="br">SODA Grammatikübungen</span><span class="ac">Sophia Deutsch Akademie</span></div>'
                 '<h1>문법 연습%s</h1><div class="lv">%s</div><p class="ds">%s</p>%s<section><h2>쓰는 법</h2><ol>%s</ol></section>'
                 '<section><h2>기호</h2><dl class="lg">%s</dl></section>%s'
                 % (_logo(), '<span class="pill">C1</span>' if U else '', esc(big), desc, more, ''.join('<li>%s</li>' % esc(x) for x in how), sign, toc))


def unit(U, no, home=False):
    """연습 하나의 쪽들. no: 핵심 정리 쪽의 번호(짝수). → (HTML, 책갈피 [(이름, 쪽)], 다음 연습의 첫 쪽 번호)"""
    assert no % 2 == 0, '핵심 정리 쪽은 짝수 쪽이어야 합니다'
    sheets, where, plan = U.sheets(), {}, []
    for i, (name, items) in enumerate(sheets):
        p = no + 1 + 2 * i
        plan.append((name + ' ' + _range(items), len(items), p))
        where.update({it['no']: p + 1 for it in items})
    end = no + 1 + 2 * len(sheets)
    if not U.review:
        plan.append(('확인', len(check_items(U)), end))
    out = [opener(U, no, plan, home)]
    for i, (name, items) in enumerate(sheets):
        out += [front_page(U, name, items, no + 1 + 2 * i), back_page(U, items, no + 2 + 2 * i)]
    if not U.review:
        out.append(check_page(U, end, where))
        end += 1
    return ''.join(out), [('섞여 있는 과' if U.review else '핵심 정리', no)] + [(n, p) for n, _, p in plan], end


# ════════════════════════════════════════════════════════════════ 문서
def fonts_css():
    """pdf-build.py 의 글꼴(Inter · Pretendard)에 독일어 문장용 Lora 를 더한다."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    with open(__file__, encoding='utf-8') as f:
        P._cache['chars-blatt'] = P.all_chars('ueb') | P.all_chars('lehr') | set(f.read())
    css = P.fonts_css('blatt')
    for w, name in P.vp.LORA.items():                    # 400 Regular · 700 Bold
        out = os.path.join(P.FONT_DIR, 'Lora-%s.ttf' % name)
        if not os.path.exists(out):
            src = P.vp._find_font(['Lora-Variable.ttf', 'Lora[wght].ttf', 'Lora-VariableFont_wght.ttf'])
            if not src:
                raise SystemExit('글꼴 Lora 를 찾지 못했습니다. Lora(구글 글꼴, 가변 글꼴 파일)를 깔아 주세요.')
            font = instancer.instantiateVariableFont(TTFont(src), {'wght': w})
            for rec in font['name'].names:
                if rec.nameID == 6:
                    rec.string = 'Lora-' + name
            font['head'].created = font['head'].modified = P.FONT_TIME       # 준비한 시각이 PDF 에 남지 않게
            font.recalcTimestamp = False
            font.save(out + '.tmp')
            os.replace(out + '.tmp', out)
        css += '@font-face{font-family:PLora;font-weight:%d;src:url("file://%s") format("truetype")}' % (w, out)
    return css


def build_html(target):
    """→ (HTML, 문서 제목, 책갈피 [(이름, 쪽, [(이름, 쪽)])], 쪽 수)"""
    ux, wx = P.load_umeta()
    brand = P.BRAND['c1']['ueb']
    if target in P.BOOKS:
        parts, books, marks, no = [], [], [], 2
        for m in ux + wx:
            U = Uebung(m)
            books.append((U, no))
            h, sub, nxt = unit(U, no)
            marks.append((U.run_title(), no, sub))
            parts.append(h)
            no = nxt
        body, title = first_page(None, books) + ''.join(parts), ' '.join(brand)
    else:
        U = Uebung([m for m in ux + wx if m['key'] == target][0])
        h, sub, no = unit(U, 2, home=True)
        body, title, marks = first_page(U) + h, brand[0] + ' ' + U.run_title(), [(n, p, []) for n, p in sub]
    doc = ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>%s</title><style>%s%s</style></head><body>%s<script>%s</script></body></html>'
           % (esc(title), fonts_css(), P._tool_file('pdf-blatt.css'), body, P._tool_file('pdf-blatt.js')))
    return doc, title, marks, no - 1


def source_text(meta):
    """지문(signature)에 넣을 다른 원본: 핵심 정리와 단어 배열의 정답 문장."""
    return json.dumps([summary(meta['n']) if not meta['key'].startswith('W') else [m['ko'] for m in P.load_umeta()[0]],
                       sorted(_source(meta['key']).values())], ensure_ascii=False)


# ════════════════════════════════════════════════════════════════ 만들기
def finish(tmp_pdf, out_pdf, title, marks, ref_px):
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
            def item(text, p):
                return pikepdf.OutlineItem(text, p - 1, 'XYZ', left=0, top=top)
            ol.root.append(item('쓰는 법 · 차례' if any(sub for _, _, sub in marks) else '쓰는 법', 1))
            for text, p, sub in marks:
                it = item(text, p)
                it.children.extend(item(n, q) for n, q in sub)
                it.is_closed = True
                ol.root.append(it)
        for k in list(pdf.docinfo.keys()):               # 만든 시각을 빼서, 내용이 같으면 파일도 같게
            del pdf.docinfo[k]
        pdf.docinfo['/Title'] = title
        pdf.docinfo['/Author'] = 'Sophia Deutsch Akademie'
        pdf.docinfo['/Subject'] = ' '.join(P.BRAND['c1']['ueb'])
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


def build(chrome, target, out_pdf, keep_html=False):
    """target 하나를 만든다. → dict(pages, bytes, report) — pdf-build.py 의 build() 와 같은 모양"""
    import shutil
    import tempfile
    doc, title, marks, want = build_html(target)
    work = tempfile.mkdtemp(prefix='syntalab-pdf-')
    hp, tmp = os.path.join(work, target + '.html'), os.path.join(work, 'print.pdf')
    try:
        with open(hp, 'w', encoding='utf-8') as f:
            f.write(doc)
        s, tab = chrome.open('file://' + hp, P.ATTR_JS % 'data-pdf-fit' + '==="1"')
        err = chrome.eval(s, P.ATTR_JS % 'data-pdf-error')
        if err:
            raise RuntimeError('pdf-blatt.js 오류 (%s): %s' % (target, err))
        report = json.loads(chrome.eval(s, P.ATTR_JS % 'data-pdf-report') or '{}')
        chrome.pdf(s, tmp)
        chrome.close_page(tab)
        report['fonts'], report['scale'], report['lost'], n = finish(tmp, out_pdf, title, marks, report.get('ref', 0))
        if n != want:                                    # 쪽이 넘치면 앞면과 뒷면이 어긋난다
            report['over'].append({'key': target, 'tag': '쪽 수', 'over': n - want, 'text': '%d쪽이어야 하는데 %d쪽' % (want, n)})
        if keep_html:
            shutil.copy(hp, os.path.splitext(out_pdf)[0] + '.html')
    finally:
        shutil.rmtree(work, ignore_errors=True)
    return dict(pages=n, bytes=os.path.getsize(out_pdf), report=report)


def note(n):
    """만들 때 한 줄로 알리는 것."""
    return ('빈칸 줄인 줄 %d · 자간 좁힌 줄 %d · 두 줄로 나눈 문장 %d · 문장마다 나눈 문항 %d'
            % (n.get('bk', 0), n.get('ls', 0), n.get('cl', 0), n.get('sp', 0)))
