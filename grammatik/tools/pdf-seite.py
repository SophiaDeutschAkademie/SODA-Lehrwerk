"""문법 교재의 「한 쪽 한 항목」 인쇄용 PDF(book · L01 … L37, C1 문법의 c1book · L38 … L46).

pdf-build.py 가 불러 쓰는 파일이라 혼자 실행하지 않는다(python3 grammatik/tools/pdf-build.py --out DIR --html L38).
과의 HTML 읽기 · 글꼴 · Chrome · 책갈피 · 링크는 pdf-build.py 의 것을 쓰고(P), 여기서는 과를 종이용 요소로 바꾼다.
모양은 pdf-seite.css, 폭과 쪽을 맞추는 일은 pdf-seite.js 에 있다. 교재 앱의 화면용 스타일은 쓰지 않는다.

배치 — A4 세로 한 단, 본문 10pt. 독일어 문장은 명조(Lora), 설명과 문법 표기는 고딕(Inter · Pretendard)
    항목        제목 → 핵심 한 줄 → 표 · 도식 → 예문 → 알아 두기 → 바로 확인. 차례가 늘 같고 한 쪽에서 끝난다.
                한 쪽보다 긴 항목은 간격을 줄여 넣고, 그래도 길면 뜻이 끊기지 않는 곳에서 두 쪽으로 나눈다(pdf-seite.js 의 pages)
    예문 · 문제  번호 | 독일어(한 줄) | 한국어. 한쪽을 가리고 읽거나 말하는 연습을 할 수 있다
    정답        해설까지 책 뒤(과 하나짜리 파일은 과 끝)에 모으고, 문제마다 오른쪽 위에 그 쪽 번호를 적는다
    부록        book 의 끝에는 pdf-merk.py 가 만든 암기 노트의 쪽들(가로)이 붙는다. 여기서는 목차에 그 자리만 적는다
    더한 것     과 첫 쪽의 1 · 3 · 7일 동그라미, 자리가 남는 쪽의 「내 문장」 줄, 목차 아래의 「쓰는 법」

글은 과의 원본 그대로이고 요소의 이름과 자리만 바꾼다. 과에 새 종류의 요소가 생기면 「모르는 요소」 라고 알리고 멈춘다: _block 에 더한다.
"""
import copy
import html as H
import json
import os
import re

from bs4 import NavigableString, Tag

# P: pdf-build.py. 불러 온 쪽(그 파일의 seite)이 이 파일을 읽기 전에 넣어 준다. Seite 가 그쪽의 Lesson 을 이어받는다.
esc = H.escape
_text = P._text
MARGIN = (19, 16, 16, 16)                            # 위 · 오른쪽 · 아래 · 왼쪽 (mm)
LORA = {400: 'Regular', 600: 'SemiBold', 700: 'Bold'}
FILES = ('pdf-seite.py', 'pdf-seite.css', 'pdf-seite.js')
FONT_NAMES = ('Inter', 'InterDisplay', 'Pretendard', 'Lora')      # PDF 에 들어가도 되는 글꼴

# 목차 아래의 「쓰는 법」
USE = (
    '한 항목은 한 쪽에서 끝납니다. 핵심 한 줄, 표, 예문, 바로 확인 순서로 공부합니다. 긴 항목만 두 쪽입니다.',
    '예문은 점선 오른쪽의 한국어를 가리고 읽은 뒤 확인합니다. 복습할 때는 한국어만 보고 독일어로 말합니다.',
    '바로 확인의 정답과 해설은 책 뒤에 있습니다. 문제 오른쪽 위의 쪽 번호를 누르면 그 자리로 갑니다.',
    '공부한 뒤 1일, 3일, 7일에 다시 보고 과 첫 쪽의 동그라미에 표시합니다.',
)
USE_AX = '부록 암기 노트는 가로 종이입니다. 왼쪽이 답, 오른쪽이 빈칸이라 반으로 접어 외웁니다.'      # 부록이 실린 책에만
# 남는 자리의 「내 문장」 옆에 적는 말과 쓰는 줄의 최대 수. 1~37과에는 낱말이나 어미를 배우는 항목이 많아 「내 이야기」 라고 하지 않는다
MINE = {'c1': ('이 항목의 표현으로 내 이야기를 써 봐요.', 8), 'main': ('이 항목에서 배운 말로 문장을 써 봐요.', 6)}
# 원본에 없는 글(머리말 · 쓰는 법 · 내 문장 …)에 나오는 글자. 글꼴에 함께 넣는다
TEXT = ('쓰는 법 내 문장 ' + ''.join(x for x, _ in MINE.values()) + ' 이어서 공부한 뒤 1일 · 3일 · 7일에 다시 보고 표시해요. 정답과 해설 Lösungen'
        + ''.join(USE) + USE_AX)


def fonts_css():
    """Inter · Pretendard 는 pdf-build.py 의 것을 그대로, 독일어 문장에 쓰는 Lora 를 더한다(단어장 PDF 와 같은 글꼴)."""
    P._cache['chars-seite'] = P.all_chars('lehr') | set(TEXT)
    css = P.fonts_css('seite')
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer
    for w, n in LORA.items():
        out = os.path.join(P.FONT_DIR, 'Lora-%s.ttf' % n)
        if not os.path.exists(out):
            src = P.vp._find_font(['Lora-Variable.ttf', 'Lora[wght].ttf', 'Lora-VariableFont_wght.ttf'])
            if not src:
                raise SystemExit('글꼴 Lora 를 찾지 못했습니다. Lora(구글 글꼴, 가변 글꼴 파일)를 깔아 주세요.')
            f = instancer.instantiateVariableFont(TTFont(src), {'wght': w})
            f['head'].created = f['head'].modified = P.FONT_TIME
            f.recalcTimestamp = False
            for rec in f['name'].names:
                if rec.nameID == 6:
                    rec.string = 'Lora-' + n
            f.save(out + '.tmp')
            os.replace(out + '.tmp', out)
        css += ('@font-face{font-family:PLora;font-weight:%d;src:url("file://%s") format("truetype");'
                'unicode-range:U+20-7E,U+A0-FF,U+152-153,U+2013-2014,U+2018-201E,U+2026}' % (w, out))
    return css


HANGUL = re.compile(r'[가-힣]')
# 표에서 줄을 나눠야 할 때 나눌 자리를 직접 정한 문장: {문장: 첫 줄의 끝 낱말}. 없으면 쉼표 · 가운뎃점 뒤에서 나눈다.
BREAKS = {
    'Wegen des deutlichen Anstiegs der Preise kaufen die Leute weniger.': 'der Preise',
    'Nach der Landung des Flugzeugs stiegen alle aus.': 'des Flugzeugs',
    'Weil sie von der Nachricht überrascht war, sagte sie nichts.': 'überrascht war,',
    '과거분사 — sein과 완료형을 만드는 동사': '—',
}
FORMS = {'표현', '구문', '동사', '명사', '형용사', '전치사', '접속사 + 문장', '전치사 + 명사', '동사 하나', '기능동사 구문', '명사 + 기능동사',
         '독일어 이름', '쉬운 말', '기능동사', '자리', '동사 · 형용사'}
SENT = re.compile(r'[.!?…][“”"’»)]*$')


# 줄이 바뀌면 읽기 어려운 짧은 덩어리: 관사와 그 뒤의 명사, 「성·격을」 「da-·wo-」 처럼 빈칸 없이 이어진 말, 「du?를」 처럼 부호 뒤에 붙은 조사
ARTIKEL = r'(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines)'
ART = re.compile(r'\b(%s) (?=[A-ZÄÖÜ][A-Za-zÄÖÜäöüß])' % ARTIKEL)
LUMP = re.compile(r'(?<![^\s(])(?=[^\s]*[·-])[^\s]{3,16}(?![^\s])'
                  r'|[^\s·]{1,14}·(?=[^\s·])'                            # 긴 나열(「wer·wen·wem·…」): 가운뎃점이 줄 맨 앞에 오지 않게
                  r'|[^\s]{1,14}[?!][가-힣]{1,4}')


def hold(soup, root):
    """root 안의 글에서 짧은 덩어리(ART · LUMP)가 두 줄로 갈라지지 않게 한다."""
    before = ''                                      # 바로 앞 마디의 글(「<strong>den</strong> Mann」 처럼 마디가 갈린 관사)
    for node in list(root.find_all(string=True)):
        raw = str(node)
        if node.find_parent(['svg', 'script', 'style', 'table']) is not None:
            continue
        t = ART.sub('\\1\u00a0', raw)
        if re.match(r' [A-ZÄÖÜ][A-Za-zÄÖÜäöüß]', t) and re.search(r'(?:^|[\s(])%s$' % ARTIKEL, before):
            t = '\u00a0' + t[1:]
        before = raw
        pos, out = 0, []
        if node.find_parent(class_='nb') is None:
            for m in LUMP.finditer(t):
                out += [NavigableString(t[pos:m.start()]), soup.new_tag('span', attrs={'class': 'nb'})]
                out[-1].string = m.group(0)
                pos = m.end()
        if out:
            out.append(NavigableString(t[pos:]))
            for x in out:
                if isinstance(x, Tag) or str(x):
                    node.insert_before(x)
            node.extract()
        elif t != raw:
            node.replace_with(NavigableString(t))


PAIR = re.compile(r'(?:(?<=^)|(?<=[,·—:(]\s)|(?<=[(]))([^,·—→↔.:()]{1,26}?) ([→↔]) ([^,·—→↔.:()]{1,26}?)(?=,| ·|\s*$|\.|\)|\()')


def glue(root):
    """「weil → wegen」 같은 짧은 짝은 가운데에서 줄이 바뀌지 않게, 긴 짝은 화살표가 줄 끝에 남지 않게 묶는다."""
    # 「es gilt … zu」, 「unter der Bedingung, dass」 와 정리의 「soll = angeblich」 도 한 덩어리로 둔다(표의 칸 너비에는 손대지 않는다)
    for node in list(root.find_all(string=re.compile('… zu|Bedingung, dass| = '))):
        if node.find_parent(['svg', 'script', 'style', 'table']) is not None:
            continue
        t = str(node)
        n = re.sub(r'(?:\b(?:es|sich) )?\w+ … zu(?![A-Za-z])', lambda m: m.group(0).replace(' ', '\u00a0'), t)
        n = n.replace('unter der Bedingung, dass', 'unter der Bedingung, dass'.replace(' ', '\u00a0'))
        if node.find_parent(class_='kZ-i') is not None:
            n = re.sub(r'(?:(?<=^)|(?<=, ))[^,=·]{1,22} = [^,=·]{1,22}(?=,|$)', lambda m: m.group(0).replace(' ', '\u00a0'), n)
        if n != t:
            node.replace_with(NavigableString(n))
    for node in list(root.find_all(string=True)):
        t = str(node)
        if not re.search('[→↔]', t) or node.find_parent(['svg', 'script', 'style']) is not None:
            continue
        n = PAIR.sub(lambda m: m.group(0).replace(' ', '\u00a0') if len(m.group(0)) <= 34 else m.group(0), t)
        n = re.sub(r'([→↔]) ', '\\1\u00a0', n)
        if n != t:
            node.replace_with(NavigableString(n))


def is_de(text):
    """한글이 없는 독일어 글인지."""
    return bool(re.search(r'[A-Za-zÄÖÜäöüß]', text)) and not HANGUL.search(text)


def _plain(n):
    return re.sub(r'\s+', '', n.get_text() if isinstance(n, Tag) else str(n))


class Seite(P.Lesson):
    """과 하나를 「한 쪽 한 항목」 모양으로 바꾼 결과. 글은 원본 그대로이고 요소의 이름과 자리만 바꾼다."""
    margin, font_names = MARGIN, FONT_NAMES           # pdf-build.py 의 page_css · finish 가 읽는다

    def __init__(self, meta, book):
        self.keys = []           # [(구역 id, 글자, 제목, [(번호, 선지 글자, 정답, 해설)])]
        super().__init__(meta, book)
        self._restyle()
        self.intro = self._hold_html(self.intro)
        self.goals = [self._hold_html(g) for g in self.goals]

    # 원본의 단추에는 정답 표시(data-c)와 해설(.qe)이 있다. 빼기 전에 모아 둔다(정답 쪽에 해설까지 싣는다).
    def _quiz(self):
        for block in self.root.select('.quiz-block'):
            sub = block.find_previous_sibling(class_='sub-head')
            title = _text(sub.select_one('.sub-title')) if sub else ''
            sec = block.find_parent('section')
            sl = sec.select_one('.sh .sl') if sec is not None else None
            items = []
            for qi in block.select('.qi'):
                num = _text(qi.select_one('.qn')).rstrip('.')
                right = [o for o in qi.select('.qo') if o.get('data-c') == '1']
                m = re.match(r'^([a-d])\)\s*(.*)$', _text(right[0]), re.S)
                qe = qi.select_one('.qe')
                items.append((num, m.group(1), m.group(2), qe.decode_contents().strip() if qe else ''))
            self.keys.append([None, _text(sl) if sl else '', title, items])
        super()._quiz()

    @staticmethod
    def _hold_html(t):
        """첫머리의 소개와 목표: 본문과 같이 짧은 덩어리를 묶고, 가운뎃점과 줄표가 줄 맨 앞에 오지 않게."""
        soup = P.BeautifulSoup('<div id="x">' + t + '</div>', 'lxml')
        x = soup.select_one('#x')
        hold(soup, x)
        return re.sub(r' ([·—]) ', '\u00a0\\1 ', x.decode_contents())

    # ── 새 이름의 요소를 만드는 도우미
    def _t(self, name, cls=None, text=None, **attrs):
        a = dict(attrs)
        if cls:
            a['class'] = cls
        t = self.soup.new_tag(name, attrs=a)
        if text is not None:
            t.string = text
        return t

    @staticmethod
    def _mv(src, dst):
        for n in list(src.contents):
            dst.append(n.extract())
        return dst

    def _lines(self, src, cls):
        """<br> 로 나뉜 글을 줄마다 하나의 요소로."""
        out, cur = [], self._t('div', cls)
        for n in list(src.contents):
            if getattr(n, 'name', None) == 'br':
                out.append(cur)
                cur = self._t('div', cls)
            else:
                cur.append(n.extract())
        out.append(cur)
        out = [x for x in out if x.get_text().strip()]
        for x in out:
            t = re.sub(r'\s', '', x.get_text())
            if len(HANGUL.findall(t)) >= 0.45 * len(t):
                x['class'] = (x.get('class') or '').split() + ['j'] if isinstance(x.get('class'), str) else list(x.get('class') or []) + ['j']
        return out

    def _restyle(self):
        r = self.root
        for x in r.select('.flow-node[style]'):            # 흐름도에서 정한 답(바탕색이 있는 마디)
            x['class'] = x['class'] + ['end']
        for x in r.select('[style]'):
            if x.find_parent('svg') is None and x.name != 'svg':
                del x['style']
        # 복습 문제(첫 구역 앞에 있는 것)를 구역 하나로 묶는다
        first = r.find('section')
        rev = self._t('section', 'kS kS-rev', id=self.key + '-rev')
        first.insert_before(rev)
        for n in list(rev.previous_siblings)[::-1]:
            if isinstance(n, Tag):
                rev.append(n.extract())
        if not rev.contents:                              # 1과에는 앞 과의 복습이 없다
            rev.decompose()
        qn = 0
        for sec in r.select('section'):
            sid = sec['id']
            sec['class'] = ['kS'] + (['kS-rev'] if sid.endswith('-rev') else [])
            if sid.endswith('-solutions'):
                sec.decompose()
                continue
            for el in [c for c in sec.children if isinstance(c, Tag)]:
                self._block(sec, el)
            for q in sec.select('.kQ'):
                q['id'] = '%s-q%d' % (self.key, qn)
                self.keys[qn][0] = q['id']
                a = q.select_one('.kQ-a')
                a['href'] = '#%s-a%d' % (self.key, qn)
                a.append(NavigableString('정답 '))
                a.append(self._t('i', 'pn', '000', **{'data-ref': '%s-a%d' % (self.key, qn)}))
                a.append(NavigableString('쪽'))
                qn += 1
        for x in r.select('.kK p,.kN-b,.kP-c,.kP-t,.kX,.kG-n,.kZ-i,.kB-t,.kR p'):
            glue(x)
        self._pair_fig()
        for x in r.select('.kK p,.kN-i,.kP-c,.kP-t,.kX-l,.kG-n,.kZ-i span,.kR p,.kB-t'):
            self._keep(x)
        for node in list(r.find_all(string=re.compile(' [·—] '))):       # 가운뎃점과 줄표가 줄 맨 앞에 오지 않게
            if node.find_parent(['svg', 'script', 'style']) is None:
                node.replace_with(NavigableString(re.sub(r' ([·—]) ', '\u00a0\\1 ', str(node))))
        for x in r.select('.kX-l,.kN-i,.kK p,.kG-n,.kP-c,.kP-t,.kR p,.kE-k,.kQ-k,.kD b,.kD span,.kB-t,.kZ-i'):
            hold(self.soup, x)
        for x in r.select('.kN-i'):
            self._mark(x)
        for x in r.select('.kN-i strong,.kK p strong,.kG-n strong,.kR p strong'):
            if ' ' in x.get_text() and len(x.get_text()) <= 26:
                x['class'] = ['nb']

    # 「bei Regen · nach Ankunft · …」 처럼 이어진 표현은 표현 가운데에서 줄이 바뀌지 않게 싼다
    def _keep(self, el):
        nodes = [n.extract() for n in list(el.contents)]
        segs, cur = [], []                               # [(앞의 구분 기호, [마디])]
        sep = ''
        for n in nodes:
            if isinstance(n, NavigableString):
                for part in re.split(r'( [·—] )', str(n)):
                    if part in (' · ', ' — '):
                        segs.append((sep, cur))
                        sep, cur = part, []
                    elif part:
                        cur.append(NavigableString(part))
            else:
                cur.append(n)
        segs.append((sep, cur))
        text = lambda q: re.sub(r'\s+', ' ', ''.join(x.get_text() if isinstance(x, Tag) else str(x) for x in q)).strip()
        dots = sum(1 for a, _ in segs if a == ' · ')
        example = not HANGUL.match(text(segs[0][1])[:1] or '가')          # 독일어로 시작하는 줄이거나 줄표 뒤이면 보기를 적은 자리
        for a, q in segs:
            if a:
                el.append(NavigableString(a))
                example = example or a == ' — '
            t = text(q)
            ok = ' ' in t and (is_de(t) and len(t) <= (48 if re.search('[→↔=]', t) else 34)
                               or dots >= 2 and example and P._width(t) <= 44 and re.search('[A-Za-z]', t) and not re.search(r'[요다]\.', t))
            box = el
            if ok:
                box = self._t('span', 'nb')
                el.append(box)
            for x in q:
                box.append(x)

    # 알아 두기 속의 × · ✓ 문장: 표시를 앞에 따로 둔다
    def _mark(self, el):
        f = el.find(string=True)
        m = re.match(r'\s*([×✓])\s*', str(f)) if f is not None else None
        if not m:
            return
        f.replace_with(NavigableString(str(f)[m.end():]))
        el.insert(0, self._t('i', 'mk ' + ('n' if m.group(1) == '×' else 'y'), m.group(1)))
        el['class'] = [c for c in el['class'] if c != 'j'] + ['m']

    def _block(self, sec, el):
        c = el.get('class') or []
        if 'sh' in c:
            h = self._t('header', 'kH')
            h.append(self._t('b', 'kL', _text(el.select_one('.sl'))))
            h.append(self._mv(el.select_one('h2'), self._t('h2')))
            el.replace_with(h)
        elif 'callout-easy' in c:
            k = self._t('div', 'kK')
            k.append(self._t('b', 'kK-l', _text(el.select_one('.co-badge'))))
            k.append(self._mv(el.select_one('p') or el.find('div'), self._t('p')))
            el.replace_with(k)
        elif 'callout' in c:
            el.replace_with(self._note(el))
        elif 'tbl-wrap' in c:
            el.replace_with(self._table(el.find('table')))
        elif 'exl' in c:
            el.replace_with(self._examples(el))
        elif 'photo' in c:
            self._photo(el)
        elif 'fig' in c:
            el.replace_with(self._figure(el))
        elif 'dgm' in c:
            g = self._t('div', 'kG')
            cap = el.select_one('.dgm-cap')
            if cap is not None:
                g.append(self._mv(cap, self._t('h3', 'kT')))
            for x in [k for k in el.children if isinstance(k, Tag)]:
                if 'dgm-cap' in (x.get('class') or []):
                    continue
                for y in self._part(x):
                    g.append(y)
            el.replace_with(g)
        elif {'dgm-seq', 'klam', 'flow', 'kc-grid', 'dgm-note'} & set(c):
            el.replace_with(self._part(el)[0])
        elif 'dgm-contrast' in c:
            g = self._t('div', 'kG')
            for y in self._part(el):
                g.append(y)
            el.replace_with(g)
        elif el.name == 'h3':
            el['class'] = ['kT']
        elif el.name == 'p':
            p = self._t('div', 'kX')
            for ln in self._lines(el, 'kX-l'):
                p.append(ln)
            el.replace_with(p)
        elif 'sub-head' in c:
            pass                                       # 바로 뒤의 문제와 함께 바꾼다
        elif 'quiz-block' in c:
            sub = el.find_previous_sibling(class_='sub-head')
            el.replace_with(self._quizbox(sub, el))
            sub.decompose()
        elif 'trap' in c:
            el.replace_with(self._trap(el))
        elif 'summary-card' in c:
            el.replace_with(self._summary(el))
        elif {'kQ', 'kE', 'kN'} & set(c):
            pass
        else:
            raise SystemExit('모르는 요소 %s %s %s' % (self.key, el.name, c))

    def _part(self, el):
        """도식에 쓰는 요소 하나 → 종이용 요소들."""
        c = el.get('class') or []
        if 'tbl-wrap' in c:
            return [self._table(el.find('table'))]
        if 'exl' in c:
            return [self._examples(el)]
        if 'dgm-note' in c:
            return [self._mv(el, self._t('p', 'kG-n'))]
        if 'dgm-contrast' in c:
            out = []
            for side in el.select('.dgm-side'):
                out.append(self._mv(side.select_one('.dgm-side-t'), self._t('h4', 'kG-s')))
                out.append(self._examples(side.select_one('.exl')))
            return out
        if 'dgm-seq' in c:
            ol = self._t('ol', 'kP')
            for st in el.select('.dgm-step'):
                li = self._t('li')
                li.append(self._t('b', 'kP-n', _text(st.select_one('.dgm-num'))))
                body = st.select_one('.dgm-step-b')
                li.append(self._mv(body.select_one('.dgm-step-t').extract(), self._t('strong', 'kP-t')))
                li.append(self._mv(body.find('div'), self._t('div', 'kP-c')))
                ol.append(li)
            return [ol]
        if 'klam' in c:
            return [self._frame(el)]
        if 'flow' in c:
            ol = self._t('ol', 'kD')
            for nd in el.select('.flow-node'):
                li = self._t('li', 'end' if 'end' in nd['class'] else None)
                sub = nd.select_one('.flow-sub')
                if sub is not None:
                    sub.extract()
                li.append(self._mv(nd, self._t('b')))
                li.append(self._mv(sub, self._t('span')) if sub is not None else self._t('span'))
                ol.append(li)
            return [ol]
        if 'kc-grid' in c:
            return [self._cases(el)]
        raise SystemExit('모르는 도식 %s %s' % (self.key, c))

    # 문장 틀: 1 · 2 · 가운데 · 끝 자리의 칸
    def _frame(self, el):
        k = self._t('div', 'kB')
        row = self._t('div', 'kB-r')
        for cell in el.select('.klam-c'):
            cc = cell.get('class')
            d = self._t('div', 'kB-c' + (' v' if 'klam-v' in cc else ' e' if {'klam-inf', 'klam-pre'} & set(cc) else ''))
            pos = cell.select_one('.klam-pos')
            d.append(self._t('span', 'kB-p', _text(pos) if pos else ''))
            d.append(self._mv(cell.select_one('.klam-w'), self._t('span', 'kB-w')))
            if len(_text(d)) > 34:
                d['class'].append('long')
            row.append(d)
        k.append(row)
        tr = el.select_one('.klam-tr')
        if tr is not None:
            k.append(self._mv(tr, self._t('p', 'kB-t')))
        return k

    # 격 카드 넷(3과) → 표 하나: 격마다 한 줄
    def _cases(self, el):
        t = self._t('table', 'kTb f')
        heads = [_text(x) for x in el.select_one('.kc').select('dt')]
        tr = self._t('tr')
        for h in ['격'] + heads:
            tr.append(self._t('th', None, h))
        th, tb = self._t('thead'), self._t('tbody')
        th.append(tr)
        for kc in el.select('.kc'):
            tr = self._t('tr')
            td = self._t('td')
            td.append(self._t('span', 'ln', _text(kc.select_one('.kc-num'))))
            td.append(self._t('span', 'ln s', _text(kc.select_one('.kc-de')), lang='de'))
            tr.append(td)
            for dd in kc.select('dd'):
                td = self._t('td')
                rows = dd.select('.k-q') or ([dd.select_one('.kc-s'), dd.select_one('.k-ko')] if dd.select_one('.kc-s') else [])
                for x in rows:
                    cls = 'ln de' if 'kc-s' in x['class'] else 'ln s' if 'k-ko' in x['class'] else 'ln'
                    td.append(self._mv(x, self._t('span', cls)))
                if not rows:
                    self._mv(dd, td)
                tr.append(td)
            tb.append(tr)
        t.append(th)
        t.append(tb)
        w = self._t('div', 'kW')
        w.append(t)
        return w

    # 그림: 도형 아래에 적힌 설명(①②③ …)은 그림에서 꺼내 그림 밑의 글로 놓고(글자가 그림과 함께 작아지지 않게),
    # 그림은 도형이 있는 자리만 남겨 크게 보이게 한다.
    def _figure(self, el):
        if P.PART == 'main':
            return self._picture(el)
        f = self._t('figure', 'kF')
        svg = el.find('svg').extract()
        num = lambda e, a: float(e.get(a, 0))
        rs = svg.find_all('rect')
        bottom = max(num(r, 'y') + num(r, 'height') for r in rs)
        left, right = min(num(r, 'x') for r in rs), max(num(r, 'x') + num(r, 'width') for r in rs)
        top = min(num(r, 'y') for r in rs)
        f.append(svg)
        cap = self._t('figcaption')
        for t in svg.find_all('text'):
            if num(t, 'y') > bottom + 8:
                line = self._t('span', 'c' + (' m' if 'f-m' in (t.get('class') or []) else ''))
                piece = None
                for n in list(t.extract().contents):
                    if isinstance(n, Tag):                       # ① ② … — 번호와 그 설명을 한 덩어리로
                        piece = self._t('span', 'nb')
                        line.append(piece)
                        piece.append(self._t('b', ' '.join(n.get('class') or []) + ' n', n.get_text()))
                    elif piece is None:
                        line.append(n.extract())
                    else:
                        x = str(n)
                        piece.append(NavigableString(x.rstrip()))
                        line.append(NavigableString(' '))
                cap.append(line)
        for k in ('viewbox', 'viewBox'):
            if svg.has_attr(k):
                del svg[k]
        svg['viewBox'] = '%g %g %g %g' % (left - 3, top - 3, right - left + 6, bottom - top + 6)
        old = el.find('figcaption')
        if old is not None:
            cap.append(self._mv(old, self._t('span', 'c')))
        f.append(cap)
        return f

    # 1~37과의 그림: 풀이가 「초록 = …, 주황 = …」 처럼 색 이름을 쓰는 것이 있어 앱의 색 그대로 둔다(.kF.o).
    # 글자까지 통째로 두고, 바깥의 빈자리는 pdf-seite.js 가 잘라 어느 그림이나 글자 크기가 같게 놓는다.
    def _picture(self, el):
        f = self._t('figure', 'kF o')
        f.append(el.find('svg').extract())
        old = el.find('figcaption')
        if old is not None and _text(old):
            cap = self._t('figcaption')
            cap.append(self._mv(old, self._t('span', 'c')))
            f.append(cap)
        return f

    # 알아 두기(참고 · 핵심 · 도움말 · 주의): 왼쪽에 이름, 오른쪽에 글. 줄마다 한 줄로 시작한다.
    def _note(self, el):
        c = el.get('class')
        n = self._t('div', 'kN' + (' w' if 'callout-warn' in c else ''))
        n.append(self._mv(el.select_one('.co-badge'), self._t('b', 'kN-l')))
        box = self._t('div', 'kN-b')
        src = el.select_one('p') or el.find('div')
        for ln in self._lines(src, 'kN-i'):
            t = _text(ln)
            if is_de(t):
                if len(t.split()) >= 3:
                    ln['class'] = ['kN-i', 'de']
            elif re.match(r'[×✓]', t) and ' — ' in t:
                # 「× 독일어 문장 — 한국어 풀이」: 독일어 문장만 명조로
                d = self._t('span', 'de')
                for x in list(ln.contents):
                    if isinstance(x, NavigableString) and ' — ' in str(x):
                        a, b = str(x).split(' — ', 1)
                        d.append(NavigableString(a))
                        x.replace_with(NavigableString(' — ' + b))
                        break
                    d.append(x.extract())
                ln.insert(0, d)
            box.append(ln)
        n.append(box)
        return n

    # 표: 독일어 문장이 든 칸은 명조체. 「 · 」 로 이어진 문장은 문장마다 한 줄.
    # 칸에 든 해석(tc-ko)은 맨 오른쪽 칸이 거의 다 그럴 때 제 칸을 주고, 그 밖에는 문장 옆(맨 오른쪽 칸)이나 아래에 작게 둔다.
    def _table(self, table):
        t = self._t('table', 'kTb')
        cls = table.get('class') or []
        decl = 'decl-m' in cls
        ths = table.select('thead th')
        heads = [_text(x) for x in ths]
        ncol = len(heads)
        rows = table.select('tbody tr')
        cells = [[c for c in tr.find_all(['td', 'th'], recursive=False)] for tr in rows]
        ko = [sum(1 for r in cells if len(r) > i and r[i].select_one('.tc-ko')) for i in range(ncol)]
        how = ['' if not n else 'under' if i < ncol - 1 or sum(ko[:i]) else 'col' if 2 * n >= len(cells) else 'in' for i, n in enumerate(ko)]
        pairs = {}                                        # (줄, 칸) → [(문장의 마디, 해석)]
        for y, r in enumerate(cells):
            for x, c in enumerate(r):
                if c.select_one('.tc-ko'):
                    out, cur = [], []
                    for n in [n.extract() for n in list(c.contents)]:
                        if isinstance(n, Tag) and 'tc-ko' in (n.get('class') or []):
                            out.append((cur, n))
                            cur = []
                        else:
                            cur.append(n)
                    if any(_plain(n) for n in cur):
                        out.append((cur, None))
                    pairs[y, x] = out
                    for de, _ in out:
                        for n in de:
                            c.append(n)                   # 아래에서 칸의 글씨체를 정할 때 해석은 빼고 본다
        de = []
        for i in range(ncol):
            txt = [_text(r[i]) for r in cells if len(r) > i and _text(r[i]) not in ('', '—', '✕', '×')]
            g = [x for x in txt if is_de(x)]
            words = sum(len([w for w in re.sub(r'\s+', ' ', r[i].get_text()).split() if w != '·']) for r in cells
                        if len(r) > i and is_de(_text(r[i]))) / max(1, len(g))
            sent = sum(1 for x in g if SENT.search(x))
            de.append(not decl and bool(txt) and len(g) >= 0.6 * len(txt) and (sent >= 0.5 * len(g) or words >= 3) and heads[i] not in FORMS)
        if 't-first' in cls or decl:
            t['class'].append('f')
        if decl:                                          # 격변화표: 어느 표나 칸의 자리와 폭이 같고, 성마다 선의 색이 다르다
            t['class'].append('dc')
        th = self._t('thead')
        tr = self._t('tr')
        for i, h in enumerate(heads):
            g = next((x for x in ('gm', 'gf', 'gn') if x in (ths[i].get('class') or [])), 'gp' if decl and h == 'pl' else None)
            tr.append(self._t('th', g or ('d' if de[i] else None), h))
            if how[i] == 'col':
                tr.append(self._t('th', 'ko'))
        th.append(tr)
        t.append(th)
        tb = self._t('tbody')
        many = sum(1 + max(len(c.find_all('br')) for c in r) for r in cells)      # 표의 줄 수
        long = [max([len(_text(r[i])) for r in cells if len(r) > i] or [0]) for i in range(ncol)]
        par = [self._parallel(r) if P.PART == 'main' else [False] * len(r) for r in cells]
        for y, r in enumerate(cells):
            tr = self._t('tr')
            for i, src in enumerate(r):
                td = self._t('td', ('d' if de[i] and (is_de(_text(src)) or _text(src) == '—') else None))
                side = self._t('td', 'ko') if how[i] == 'col' else None
                if (y, i) in pairs:
                    self._pairs(pairs[y, i], how[i], td, side)
                else:
                    self._split_cell(src, td, par[y][i])
                if decl and ' / ' in td.get_text() and long[i] > 24:
                    self._two(td)
                if not i and 't-first' in cls:
                    self._light(td)
                if many >= 20 and len(td.find_all('br', recursive=False)) >= 2:
                    self._columns(td)
                for x in list(td.find_all(string=re.compile('×'))):
                    a, b = str(x).split('×', 1)
                    m = self._t('i', 'mk n t', '×')
                    x.replace_with(m)
                    m.insert_before(NavigableString(a))
                    m.insert_after(NavigableString(b))
                tr.append(td)
                if side is not None:
                    tr.append(side)
            for i in range(len(r), ncol):                   # 원본에서 빠진 칸(가로줄이 끝까지 이어지게)
                tr.append(self._t('td'))
            tb.append(tr)
        t.append(tb)
        w = self._t('div', 'kW')
        w.append(t)
        return w

    def _two(self, td):
        """격변화표에서 모양이 둘인 칸(dem Deutschen / der Deutschen): 하나에 한 줄."""
        cur = self._t('span', 'ln')
        out = [cur]
        for n in [n.extract() for n in list(td.contents)]:
            if isinstance(n, NavigableString) and ' / ' in str(n):
                for j, b in enumerate(str(n).split(' / ')):
                    if j:
                        cur.append(NavigableString(' /'))
                        cur = self._t('span', 'ln')
                        out.append(cur)
                    if b:
                        cur.append(NavigableString(b))
            else:
                cur.append(n)
        for x in out:
            td.append(x)

    def _light(self, td):
        """굵은 첫 칸의 「독일어 뜻」 에서 뜻은 보통 굵기로."""
        n = td.contents[-1] if td.contents else None
        if isinstance(n, NavigableString):
            m = re.match(r'(.*[A-Za-zÄÖÜäöüß)] )([(~]?[가-힣][^A-Za-z]*)$', ('x ' if len(td.contents) > 1 else '') + str(n))
            if m and (is_de(m.group(1)) or len(td.contents) > 1):
                a = m.group(1)[2:] if len(td.contents) > 1 else m.group(1)
                n.replace_with(NavigableString(a))
                td.append(self._t('span', 'w4', m.group(2)))

    def _columns(self, td):
        """긴 표의 여러 줄짜리 칸(bleiben – blieb – geblieben …): 두 줄로 나란히 놓아 높이를 줄인다."""
        g = self._t('div', 'g2')
        cur = self._t('span')
        for n in [n.extract() for n in list(td.contents)]:
            if getattr(n, 'name', None) == 'br':
                g.append(cur)
                cur = self._t('span')
            else:
                cur.append(n)
        g.append(cur)
        td.append(g)

    def _pairs(self, pairs, how, td, side):
        """문장과 해석이 번갈아 든 칸: 해석을 오른쪽 칸(col) · 문장 옆(in) · 문장 아래(under)에."""
        many = len(pairs) > 1 or how == 'under'
        for de, k in pairs:
            box = self._t('span', 'ln') if many else td
            for n in de:
                box.append(n)
            if many:
                td.append(box)
            if k is None:
                if side is not None and many:
                    side.append(self._t('span', 'ln', '\u00a0'))
            elif how == 'col':
                self._mv(k, side) if not many else side.append(self._mv(k, self._t('span', 'ln')))
            elif how == 'in':
                box.append(self._mv(k, self._t('span', 'ks')))
            else:
                td.append(self._mv(k, self._t('span', 'ln s')))

    def _parallel(self, row):
        """독일어 칸이 문장 n개이고 한국어 칸도 n개로 이어져 있으면(「비가 와요 · 눈이 와요」) 문장마다 제 뜻과 같은 줄에 놓는다."""
        parts = [_text(c).split(' · ') for c in row]
        n = max([len(q) for q in parts if len(q) > 1 and all(is_de(x) and re.search(r'[.!?]$', x) for x in q)
                 and max(len(x.split()) for x in q) > 2] or [0])
        return [bool(n) and len(q) == n and bool(HANGUL.search(''.join(q))) for q in parts]

    def _split_cell(self, src, td, each=False):
        """「문장. · 문장.」 처럼 온전한 문장이 이어진 칸은 문장마다 한 줄(.ln)로, 나열(「a · b · c」)은 덩어리(.pc)로 싼다.
        한두 낱말짜리 말(「Komm! · Lern!」)은 나열로 본다. each: 하나에 한 줄."""
        parts, cur, seps = [], [], 0
        for n in list(src.contents):
            if isinstance(n, NavigableString) and ' · ' in str(n):
                for j, b in enumerate(str(n).split(' · ')):
                    if j:
                        parts.append(cur)
                        cur = []
                        seps += 1
                    if b:
                        cur.append(NavigableString(b))
                n.extract()
            else:
                cur.append(n.extract())
        parts.append(cur)
        if not seps:
            for n in cur:
                td.append(n)
            return
        text = lambda p: re.sub(r'\s+', ' ', ''.join(x.get_text() if isinstance(x, Tag) else str(x) for x in p)).strip()
        short = max(len(text(p).split()) for p in parts) <= 2
        lines = [[]]
        for j, p in enumerate(parts):
            lines[-1].append(p)
            if j < len(parts) - 1 and (each or re.search(r'[.!?]$', text(p)) and not short):
                lines.append([])
        for ln in lines:
            box = td
            if len(lines) > 1:
                box = self._t('span', 'ln')
                td.append(box)
            for j, p in enumerate(ln):
                s = self._t('span', 'pc') if len(ln) > 1 else box
                for n in p:
                    s.append(n)
                if len(ln) > 1:
                    if j < len(ln) - 1:
                        s.append(NavigableString(' ·'))
                    box.append(s)
                    if j < len(ln) - 1:
                        box.append(NavigableString(' '))

    # 예문: 번호 · 독일어 · 한국어. 바꾼 문장(→)은 다음 줄에 놓고 화살표는 번호 칸에 둔다.
    def _examples(self, el):
        box = self._t('div', 'kE' + (' talk' if 'talk-l' in (el.get('class') or []) else ''))
        for k, it in enumerate(el.select('.exl-i'), 1):
            row = self._t('div', 'kE-i')
            row.append(self._t('span', 'kE-n', str(k)))
            de = self._t('div', 'kE-d', lang='de')
            for ln in self._lines(it.select_one('.exl-de'), 'kE-l'):
                f = ln.find(string=True)
                m = re.match(r'\s*([→=])\s*', str(f)) if f is not None and f.parent is ln else None
                if m:
                    f.replace_with(NavigableString(str(f)[m.end():]))
                    ln['class'] = ['kE-l', 'to']
                    ln['data-s'] = m.group(1)
                elif 'j' in ln['class']:
                    ln['class'].remove('j')
                de.append(ln)
            row.append(de)
            side = self._t('div', 'kE-k')
            nt = it.select_one('.exl-nt')
            if nt is not None:
                side.append(self._mv(nt, self._t('b')))
            ko = it.select_one('.exl-ko')
            if ko is not None:
                side.append(self._mv(ko, self._t('span')))
            row.append(side)
            box.append(row)
        return box

    def _photo(self, el):
        img = el.find('img')
        for a in ('width', 'height'):
            if img.has_attr(a):
                del img[a]
        img.extract()

        def caption(src, dst):
            for x in src.select('.ph-de,.ph-ko'):
                de = 'ph-de' in x['class']
                dst.append(self._mv(x, self._t('span', 'kI-d' if de else 'kI-k', **({'lang': 'de'} if de else {}))))
            return dst
        two = el.find('figcaption').find_all('div', recursive=False)
        if len(two) == 2:                                # 장면이 둘인 사진(가운데에서 나뉜다): 장면마다 제 설명 옆에
            f = self._t('figure', 'kI two')
            for side, d in zip('lr', two):
                half = self._t('div', 'kI-h')
                box = self._t('span', 'kI-s ' + side)
                box.append(copy.copy(img))
                half.append(box)
                half.append(caption(d, self._t('figcaption')))
                f.append(half)
        else:
            f = self._t('figure', 'kI')
            f.append(img)
            f.append(caption(el, self._t('figcaption')))
        el.replace_with(f)

    # 그림 바로 뒤에 순서(1 · 2 · 3 · 4)가 오면 나란히 놓는다: 그림 속 번호와 순서의 번호를 한눈에 맞춰 본다
    def _pair_fig(self):
        for f in self.root.select('.kF'):
            nx = f.find_next_sibling()
            if nx is not None and 'kP' in (nx.get('class') or []) and float(f.find('svg')['viewBox'].split()[2]) < 520:
                g = self._t('div', 'kFP')
                f.insert_before(g)
                g.append(f.extract())
                g.append(nx.extract())

    # 문제: 문장 / 선지. 한국어 힌트는 오른쪽 칸. 바꿔 쓰는 문제(→ · =)는 줄을 나눌 수 있게 싸 둔다.
    def _quizbox(self, sub, el):
        box = self._t('div', 'kQ')
        h = self._t('header', 'kQ-h')
        h.append(self._mv(sub.select_one('.sub-badge'), self._t('b')))
        h.append(self._mv(sub.select_one('.sub-title'), self._t('span')))
        h.append(self._t('a', 'kQ-a'))
        box.append(h)
        for qi in el.select('.qi'):
            it = self._t('div', 'kQ-i')
            qq = qi.select_one('.qq')
            it.append(self._t('b', 'kQ-n', _text(qq.select_one('.qn').extract()).rstrip('.')))
            hint = qq.select_one('.qh')
            if hint is not None:
                hint.extract()
            s = self._t('div', 'kQ-s')
            self._question(qq, s)
            it.append(s)
            it.append(self._mv(hint, self._t('div', 'kQ-k')) if hint is not None else self._t('div', 'kQ-k'))
            o = self._t('div', 'kQ-o')
            for q in qi.select('.qo'):
                sp = self._t('span')
                sp.append(self._t('i', None, _text(q.select_one('.qk').extract())))
                sp.append(self._mv(q, self._t('em')))
                o.append(sp)
            it.append(o)
            box.append(it)
        return box

    BLANK = re.compile(r'_{3,}')

    def _question(self, src, dst):
        """문제 글: 빈칸(____)은 밑줄 자리로. 「문장. → 바꾼 문장」 은 두 토막(.a .b)으로."""
        nodes = [n.extract() for n in list(src.contents)]
        seg = self._t('span', 'a')
        dst.append(seg)
        if not HANGUL.search(''.join(x.get_text() if isinstance(x, Tag) else str(x) for x in nodes)):
            dst['lang'] = 'de'
        else:
            dst['class'].append('ko')
        for i, n in enumerate(nodes):
            if not isinstance(n, NavigableString):
                seg.append(n)
                continue
            text = str(n)
            if i == 0:
                text = text.lstrip()
            for j, part in enumerate(re.split(r'\s+(?=(?:→|=)\s)', text)):
                if j:
                    seg = self._t('span', 'b')
                    dst.append(seg)
                pos = 0
                for m in self.BLANK.finditer(part):
                    seg.append(NavigableString(part[pos:m.start()]))
                    seg.append(self._t('u'))
                    pos = m.end()
                seg.append(NavigableString(part[pos:]))

    # 많이 하는 실수: 제목(→ 틀리기 쉬운 까닭, 1~4과) → × → ✓ → 설명. 오른쪽 칸에는 원래의 짧은 설명.
    def _trap(self, el):
        t = self._t('div', 'kR')
        h = self._t('div', 'kR-h')
        h.append(self._mv(el.select_one('.trap-badge'), self._t('b')))
        title = el.select_one('.trap-head').find_next_sibling('div')
        why = [x for x in el.find_all('p', recursive=False)]
        rest = [x for x in el.find_all(True, recursive=False) if x is not title and x not in why
                and not {'trap-head', 'trap-ex', 'trap-note'} & set(x.get('class') or [])]
        if rest:
            raise SystemExit('모르는 요소 %s %s(실수 상자 안) — 「%s」' % (self.key, rest[0].name, _text(rest[0])[:40]))
        h.append(self._mv(title, self._t('strong')))
        t.append(h)
        for x in why:
            t.append(self._mv(x, self._t('p')))
        for ex in el.select('.trap-ex'):
            ok = 'right' in ex.get('class')
            row = self._t('div', 'kR-x ' + ('ok' if ok else 'no'))
            row.append(self._t('i', None, '✓' if ok else '×'))
            b = ex.select_one('.tx-b')
            n = b.select_one('.tx-n')
            n.extract()
            row.append(self._mv(b, self._t('span', 'd', lang='de')))
            row.append(self._mv(n, self._t('span', 'k')))
            t.append(row)
        nt = el.select_one('.trap-note')
        if nt is not None:
            t.append(self._mv(nt, self._t('p')))
        return t

    # 이 과 정리: 「이름 — 내용」 을 두 칸으로. 오른쪽을 가리고 말해 볼 수 있게 한다.
    def _summary(self, el):
        w = self._t('div', 'kZ')
        w.append(self._t('h2', None, _text(el.select_one('.sum-title'))))
        dl = self._t('div', 'kZ-l')
        for li in el.select('.sum-li'):
            row = self._t('div', 'kZ-i')
            f = li.find(string=re.compile(' — '))
            if f is not None and f.parent is li:
                a, b = str(f).split(' — ', 1)
                left, right = self._t('b'), self._t('span')
                for n in list(li.contents):
                    if n is f:
                        left.append(NavigableString(a))
                        break
                    left.append(n.extract())
                row.append(self._t('i'))
                if P._width(_text(left)) > 44:
                    row['class'].append('one')
                    f.replace_with(NavigableString(' — ' + b))
                    right.append(left)
                    self._mv(li, right)
                else:
                    f.replace_with(NavigableString(b))
                    self._mv(li, right)
                    row.append(left)
                row.append(right)
            else:
                row['class'].append('one')
                row.append(self._t('i'))
                row.append(self._mv(li, self._t('span')))
            dl.append(row)
        w.append(dl)
        return w

    def key_html(self):
        """정답과 해설: 문제 묶음마다 「번호 · 선지 · 정답 — 해설」."""
        out = []
        for qid, letter, title, items in self.keys:
            rows = ''.join('<li><b>%s</b><i>%s</i><span><strong lang="de">%s</strong>%s</span></li>'
                           % (esc(n), a, P.nb_html(esc(t)), ' <em>%s</em>' % P.nb_html(e) if e else '') for n, a, t, e in items)
            out.append('<div class="kA-g" id="%s"><h3><a href="#%s">%s%s</a></h3><ol>%s</ol></div>'
                       % (qid.replace('-q', '-a'), qid, '<b>%s</b>' % esc(letter) if letter else '', esc(title), rows))
        return ('<section class="kS kA" id="%s-solutions"><header class="kA-h"><h2>정답과 해설</h2><span lang="de">Lösungen</span></header>'
                '<div class="kA-c">%s</div></section>' % (self.key, ''.join(out)) if not self.book else
                '<div class="kA-L" id="%s-solutions"><h2><a href="#%s"><b>%s</b>%s</a></h2></div>%s'
                % (self.key, self.key, esc(self.num), esc(self.title), ''.join(out)))

    def _sections(self):
        super()._sections()
        self.sections = [(i, a, '정답과 해설' if t == '정답' else t) for i, a, t in self.sections]


def ttl(t):
    """차례 · 목차의 제목: 가운뎃점과 줄표가 줄 맨 앞에 오지 않게. 「so … auch」 는 나누지 않는다."""
    t = re.sub(r' ([·—]) ', '\u00a0\\1 ', esc(t)).replace(' …', '\u00a0…')
    t = re.sub(r'(?<=\w\u00a0…) (?=\w{1,5}\b)', '\u00a0', t)
    return re.sub(r'[^\s·]{1,14}·(?=[^\s·])', lambda m: '<span class="nb">%s</span>' % m.group(0), t)


def opener(L):
    brand = ''
    if not L.book:
        brand = '<div class="kO-b"><img src="%s" alt=""><b>%s</b><span>%s</span></div>' % ((P._asset('assets/logo.png'),) + L.brand)
    goals = ''.join('<li>%s</li>' % g for g in L.goals)
    rows = []
    for sid, letter, title in P.nav_entries(L):
        rows.append('<a href="#%s"%s><b>%s</b><span>%s</span>%s<i></i><i></i><i></i></a>'
                    % (sid, '' if letter else ' class="x"', esc(letter), ttl(title), P.pn(sid)))
    return ('<header class="kO"><div class="kO-t">%s<div class="kO-n"><small>Lektion</small>%s</div>'
            '<div><h1>%s</h1><p lang="de">%s</p></div></div>'
            '<div class="kO-c"><div class="kO-l"><div class="kO-i">%s</div>'
            '<div class="kO-g"><h3>%s</h3><ul>%s</ul></div></div>'
            '<nav class="kO-r"><div class="h"><span>이 과의 차례</span><em>쪽</em><i>1</i><i>3</i><i>7</i></div>%s'
            '<p>공부한 뒤 1일 · 3일 · 7일에 다시 보고 표시해요.</p></nav></div></header>'
            % (brand, esc(L.num), esc(L.title), esc(L.de),
               ''.join('<div class="kX-l">%s</div>' % x for x in re.split(r'<br\s*/?>', L.intro)),
               esc(L.goals_t), goals, ''.join(rows)))


def gloss_block(terms, key, title, sub, cls=''):
    items = ''.join('<div class="kV-i"><dt>%s</dt><dd>%s%s</dd></div>'
                    % (P.nb_html(esc(t)), P.nb_html(esc(b)), '<span lang="de">%s</span>' % P.nb_html(esc(x)) if x else '')
                    for t, b, x in terms)
    return ('<section class="kS kV%s" id="%s-gloss"><header class="kA-h"><h2>%s</h2><span lang="de">%s</span></header><dl>%s</dl></section>'
            % (cls, key, esc(title), esc(sub), items))


def lesson_html(L):
    tail = '' if L.book else L.key_html()
    if L.terms and not L.book:
        tail += gloss_block(L.terms, L.key, L.gloss_title(), 'Fachwörter')
    return ('<article class="lk" id="%s" style="page:p%s">%s<div class="kC">%s%s</div></article>'
            % (L.key, L.key.lower(), opener(L), L.body_html(), tail))


def toc_html(lessons, has_gloss, ax=None):
    """목차: 과마다 항목까지. 되풀이되는 구역(실수 · 참고 · 회화 · 정리 · 정답)은 빼고 문법 항목만 싣는다.
    ax: 책 끝에 붙는 부록 「암기 노트」. 그 쪽들은 다른 문서로 찍어 붙이므로 링크와 쪽 번호를 merk.attach 가 읽는 이름으로 적는다."""
    out = []
    skip = ('한국어로 먼저 보기', '가장 많이 하는 실수', '참고', '바로 쓰는 문장 · 일상 회화')
    for L in lessons:
        subs = ''.join('<a class="s" href="#%s"><b>%s</b><span>%s</span>%s</a>' % (sid, esc(letter), ttl(t), P.pn(sid))
                       for sid, letter, t in L.sections if letter and t not in skip)
        name = re.sub(r'([^\s·]+·)(?=[^\s·])', r'<span class="nb">\1</span>', esc(L.title)) if P._width(L.title) > 36 else esc(L.title)      # 긴 제목
        out.append('<li><a class="m" href="#%s"><b>%s</b><span>%s</span>%s</a>%s</li>'
                   % (L.key, esc(L.num), name, P.pn(L.key), subs))
    if has_gloss:
        out.append('<li class="g"><a class="m" href="#key"><b></b><span>정답과 해설</span>%s</a>'
                   '<a class="m" href="#book-gloss"><b></b><span>용어 풀이</span>%s</a></li>' % (P.pn('key'), P.pn('book-gloss')))
    if ax:
        out.append('<li class="g"><a class="m" href="%s0"><b></b><span>%s</span>%s</a>%s</li>'
                   % (P.merk.TO, ttl(ax['title']), P.pn('ax-0'),
                      ''.join('<a class="s" href="%s%d"><b>%d</b><span>%s</span>%s</a>' % (P.merk.TO, i, i, ttl(ko), P.pn('ax-%d' % i))
                              for i, (ko, _, _) in enumerate(P.merk.ab.PARTS, 1))))
    how = ''.join('<li><b>%d</b><span>%s</span></li>' % (i, esc(x)) for i, x in enumerate(USE + ((USE_AX,) if ax else ()), 1))
    return ('<section class="kM" id="toc" style="page:ptoc"><header class="kM-h"><h1>목차</h1><span lang="de">Inhalt</span></header>'
            '<ol class="t">%s</ol><div class="kU"><h2>쓰는 법</h2><ol>%s</ol></div></section>' % (''.join(out), how))


def build_html(target):
    """→ (HTML, 과들, 문서 제목) — pdf-build.py 의 build_html() 과 같은 모양"""
    meta, ax = P.load_meta()
    single = target not in P.BOOKS
    if single:
        lessons = [Seite([m for m in meta if m['key'] == target][0], book=False)]
        parts = [lesson_html(lessons[0])]
        title = lessons[0].brand[0] + ' ' + lessons[0].run_title()
    else:
        lessons = [Seite(m, book=True) for m in meta]
        terms, seen = [], set()
        for L in lessons:
            for t in L.terms:
                if t[0] not in seen:
                    seen.add(t[0])
                    terms.append(t)
        terms.sort(key=lambda t: t[0])
        parts = [P.cover_html(len(lessons)), toc_html(lessons, bool(terms), ax)]
        parts += [lesson_html(L) for L in lessons]
        parts.append('<article class="lk" id="key" style="page:pkey"><div class="kC"><section class="kS kA bk"><header class="kA-h"><h2>정답과 해설</h2>'
                     '<span lang="de">Lösungen</span></header><div class="kA-c">%s</div></section></div></article>'
                     % ''.join(L.key_html() for L in lessons))
        parts.append('<article class="lk" style="page:pgloss"><div class="kC">%s</div></article>'
                     % gloss_block(terms, 'book', '용어 풀이', 'Fachwörter', ' bk'))
        title = ' '.join(lessons[0].brand)
    mt, mr, mb, ml = MARGIN
    css = [fonts_css(), P._tool_file('pdf-seite.css'), ':root{--pw:%smm;--ph:%smm}' % (210 - ml - mr, 297 - mt - mb), P.page_css(lessons, single),
           '@page pkey{@top-right{content:"정답과 해설"}}']
    margin_text = lessons[0].brand[0] + ' 목차 용어 풀이 ↑ 차례 0123456789 ' + ' '.join(L.run_title() for L in lessons)
    doc = ('<!doctype html><html lang="ko" data-margin-text="%s" data-mine="%s" data-mine-n="%d"><head><meta charset="utf-8"><title>%s</title>'
           '<style>%s</style></head><body class="%s">%s<script type="application/json" id="brk">%s</script><script>%s</script></body></html>'
           % ((esc(margin_text, quote=True),) + MINE[P.PART] + (esc(title), '\n'.join(css), 'single' if single else 'book',
              ''.join(parts), json.dumps(BREAKS, ensure_ascii=False), P._tool_file('pdf-seite.js'))))
    return doc, lessons, title


def note(n):
    """만들 때 한 줄로 알리는 것."""
    return ('두 쪽 항목 %d · 간격 줄인 쪽 %d · 한 줄에 안 들어간 표 %d(나눈 칸 %d) · 내 문장 %d'
            % (n.get('split', 0), sum(n.get(k, 0) for k in ('d1', 'd2', 'd3')), n.get('tblWrap', 0), n.get('brk', 0), n.get('mine', 0)))
