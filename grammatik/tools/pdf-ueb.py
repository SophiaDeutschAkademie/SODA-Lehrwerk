"""문법 연습의 「하루 한 쪽」 인쇄용 PDF. Übung 01~37 과 통합 복습 1~4, C1 의 Übung 38~46 과 통합 복습 5 가 모두 이 모양이다.

pdf-build.py 가 불러 쓰는 파일이라 혼자 실행하지 않는다(python3 grammatik/tools/pdf-build.py U03 ubook).
글꼴 · 자료 읽기 · Chrome 은 pdf-build.py 의 것을 쓰고(P), 모양은 pdf-ueb.css, 폭과 높이 맞추기는 pdf-ueb.js 에 있다.
앱에서 눌러서 푸는 연습(grammatik/uebungen/*.json)을 종이에 써서 푸는 문제집으로 바꾼다. 문항 번호와 보기 순서는 앱과 같고,
쪽의 틀 · 색 · 글꼴은 단어장 PDF(tools/vokalab_pdf.py)의 「하루 한 쪽」과 같다.

쪽 구성 — 한 과(Übung)가 8쪽이고, 양면으로 뽑으면 4장이다. 넷째 장은 정답뿐이라 문제 옆에 놓거나 따로 뺄 수 있다.
    1쪽       시작 쪽: 확인할 것 · 핵심 정리(교재의 「이 과 정리」와 변화표) · 푸는 법 · 오답 기록
    2~6쪽     문제: 한 쪽에 한 구역만. 기본 1 · 기본 2 · 중간 · 도전 · 보강(아래쪽에 「틀린 문장 다시 쓰기」)
    7~8쪽     정답과 해설: 한 쪽에 두 단
통합 복습은 시작 쪽(틀린 번호로 다시 볼 과를 찾는 표가 있다) · 문제 · 정답으로, 1~4 는 4쪽(1 + 2 + 1), 5 는 6쪽(1 + 3 + 2)이다.
전체 PDF 는 표지 · 목차 뒤에 이 묶음을 차례로 놓은 것이다. 묶음이 모두 짝수 쪽이라 과의 첫 쪽은 언제나 홀수 쪽이고, 쪽 번호를 미리 안다.
쪽을 더하거나 뺄 때는 두 쪽씩 한다.

만드는 순서
  1. parse()       앱용 HTML → 문항 자료(문장마다 나눈 줄, 빈칸과 힌트, 보기, 정답, 해설)
  2. unit()        과 하나의 쪽들. 쪽마다 자리가 정해진 상자(.pg)이고 @page 의 여백은 쓰지 않는다
  3. pdf-ueb.js    Chrome 안에서 폭과 높이를 재서 맞춘다(문장은 한 줄에, 문항은 같은 높이로, 정답은 두 쪽에)
  4. finish()      책갈피와 문서 정보를 넣고, 링크를 쪽을 직접 가리키는 방식으로 바꾼다
"""
import html as H
import json
import os
import re
import shutil
import tempfile

from bs4 import BeautifulSoup, NavigableString

P = None                                             # pdf-build.py (불러 온 쪽이 넣어 준다)
FILES = ('pdf-ueb.py', 'pdf-ueb.css', 'pdf-ueb.js')
esc = H.escape
HAN = re.compile('[가-힣]')
PER = 8                                              # 한 쪽의 문항 수(17문항인 구역은 9 + 8, 9문항인 구역은 한 쪽에 9)
FONT_NAMES = ('Inter', 'InterDisplay', 'Pretendard', 'Lora')      # PDF 에 들어가도 되는 글꼴. 독일어 문장이 Lora 이다(단어장의 예문과 같다)

# 화면에 나오는 말(글꼴에 넣을 글자를 모을 때도 쓴다)
ERR = '틀린 단어를 하나 찾아 고쳐 쓰세요.'          # 앱에서는 「틀린 단어를 하나 눌러요.」
ORDER = '단어를 알맞은 순서로 놓으세요.'            # 이 지시문은 단어 조각만 보고도 알 수 있어 싣지 않는다. 다른 지시문은 싣는다
KEY_SUB = '정답을 맞춰 보고, 틀린 문항은 해설까지 읽어요'
RE_T, RE_SUB = '틀린 문장 다시 쓰기', '번호를 적고, 정답을 가린 채 문장을 처음부터 끝까지 써요'
HOW = ('하루에 한 쪽씩 풀어요. 빈칸 아래 작은 글씨와 한국어 뜻이 힌트예요.',
       '정답 쪽을 옆에 놓고 맞춰 봐요. 틀린 문항은 번호 아래 네모에 표시하고 해설을 읽어요.',
       '틀린 번호를 아래 표에 적고, 1일 · 3일 · 7일 뒤에 그 문항만 다시 풀어요.')
BACK = '틀린 번호가 있는 과를 교재에서 다시 읽어요.'
TOC = ('제목을 누르면 그 연습으로 갑니다. 쪽마다 왼쪽 아래의 「↑ 목차」를 누르면 이 목차로 돌아오고, 「정답과 해설」을 누르면 그 연습의 정답으로 갑니다.',
       '한 과는 %s문제, 8쪽입니다. 시작 쪽, 문제 다섯 쪽, 정답과 해설 두 쪽 순서입니다. 양면으로 뽑으면 4장이고, 넷째 장이 정답입니다.')
COVER = {'main': ('', '문법 연습', '풀면서 익히는 독일어 문법'), 'c1': ('C1', 'C1 문법 연습', '풀면서 익히는 C1 문법')}
WORDS = ('SODA Grammatikübungen C1 Sophia Deutsch Akademie 소피아 독일어학원 GRAMMATIK ÜBUNGEN Innovative Learning Beyond the Traditional '
         'Übungen Wiederholungen 목차 Inhalt 시작 쪽 확인할 것 핵심 정리 푸는 법 오답 기록 묶음 문항 틀린 번호 일 뒤 이름 푼 날 월 맞은 개수 문제 '
         '정답과 해설 다시 볼 과 번 또는 도 정답 빈칸 은 는 비워 두어도 읽고, 위의 핵심 정리를 읽고 ↑ → · … – — ~ 0123456789 통합 복습 이 문장 질문 표현 과 을 의 에서 에 ')


def T(e):
    return re.sub(r'\s+', ' ', e.get_text()).strip() if e is not None else ''


# ════════════════════════════════════════════════════════════════ 자료 → 문항
DASHES = ('-', '–', '—')                             # 「관사가 필요 없음」 을 뜻하는 정답의 여러 표기

# 문장이 끝나는 자리: 마침표·물음표·느낌표(닫는 따옴표가 따라올 수 있다) 뒤에 빈칸이 있고 대문자로 새 문장이 시작하는 곳.
# 여러 문장으로 된 문항이 한 줄에 들어가지 않으면 이 자리에서 줄을 나눈다. 날짜·서수(3. Mai)와 줄임말(z. B.) 뒤는 문장의 끝이 아니다.
SENT_END = re.compile(r'([.!?…]+["“”’\')»]*)\s+(?=(?:[–—→]\s*)?[„"“‚«]*[A-ZÄÖÜ])')
SENT_TAIL = re.compile(r'([.!?…]+["“”’\')»]*)\s+$')
ABBR = {'z', 'B', 'd', 'h', 'u', 'a', 'o', 'ä', 'Ä', 'usw', 'bzw', 'ca', 'Dr', 'Prof', 'Nr', 'Str', 'Hr', 'Fr', 'evtl', 'ggf',
        'inkl', 'vgl', 'bzgl', 'Tel', 'St', 'etc', 'sog', 'v', 'n', 'Chr', 'Mio', 'Mrd', 'Jh', 'Mo', 'Di', 'Mi', 'Do', 'Sa', 'So'}


def sentence_cuts(text, blank_next=False):
    """text 에서 문장이 끝나는 자리들(끝 부호와 그 뒤 빈칸 다음). blank_next: 이 글 바로 뒤에 빈칸(쓸 자리)이 온다."""
    def real(m):
        if not m.group(1).startswith('.'):
            return True
        w = re.search(r'([0-9A-Za-zÄÖÜäöüß]+)$', text[:m.start()])
        return not (w and (w.group(1).isdigit() or w.group(1) in ABBR or (len(w.group(1)) == 1 and w.group(1).isupper())))
    cuts = [m.end() for m in SENT_END.finditer(text) if real(m)]
    if blank_next:
        m = SENT_TAIL.search(text)
        if m and real(m) and len(text) not in cuts:
            cuts.append(len(text))
    return cuts


def blank_mm(answers):
    """빈칸의 폭(mm). 답의 길이가 드러나지 않게 세 단계만 둔다: 답이 6자까지면 모두 같다. 힌트가 더 길면 pdf-ueb.js 가 힌트 폭까지 넓힌다."""
    n = max((len(a) for a in answers), default=0)
    return 22 if n <= 6 else 32 if n <= 10 else 46


def lines_of(qq, accepted=()):
    """문제 글 → [줄: [문장 HTML, …]]. 원본의 줄바꿈(<br>)에서는 언제나 줄을 나누고, 줄 안에서는 문장마다 나눠 둔다."""
    lines, sents, cur, k = [], [], [], 0
    nodes = list(qq.contents)

    def close_sent():
        s = ''.join(cur)
        cur.clear()
        if re.sub(r'<[^>]+>', '', s).strip() or '<span class="b"' in s:
            sents.append(s)

    def close_line():
        close_sent()
        if sents:
            sents[0], sents[-1] = sents[0].lstrip(), sents[-1].rstrip()
            if len(sents) == 1:
                sents[0] = sents[0].strip()
            lines.append(list(sents))
        sents.clear()

    i = 0
    while i < len(nodes):
        x = nodes[i]
        nxt = nodes[i + 1] if i + 1 < len(nodes) else None
        cls = (x.get('class') or []) if not isinstance(x, NavigableString) else []
        if isinstance(x, NavigableString):
            text = re.sub(r'\s+', ' ', str(x))
            blank = getattr(nxt, 'name', None) == 'input' or (getattr(nxt, 'name', None) == 'span' and 'qblank' in (nxt.get('class') or []))
            pos = 0
            for c in sentence_cuts(text, blank):
                cur.append(esc(text[pos:c], quote=False))
                close_sent()
                pos = c
            cur.append(esc(text[pos:], quote=False))
        elif x.name == 'br':
            close_line()
        elif x.name == 'input':                      # 입력 칸 → 쓸 자리. 바로 뒤의 힌트 (Bahnhof · 남성) 는 괄호를 떼고 빈칸 아래에 놓는다
            opts = accepted[k] if k < len(accepted) else ['']
            k += 1
            hint = ''
            if getattr(nxt, 'name', None) == 'span' and 'qh' in (nxt.get('class') or []):
                hint = T(nxt)
                hint = hint[1:-1] if hint[:1] == '(' and hint[-1:] == ')' else hint
                i += 1
            w = blank_mm(opts)
            cur.append('<span class="b" data-w="%d" style="min-width:%dmm">%s</span>' % (w, w, '<i>%s</i>' % esc(hint, quote=False) if hint else ''))
        elif x.name == 'span' and 'qblank' in cls:
            cur.append('<span class="b" data-w="18" style="min-width:18mm"></span>')
        elif x.name in ('strong', 'b'):
            cur.append('<b>%s</b>' % esc(T(x), quote=False))
        else:
            cur.append(esc(T(x), quote=False))
        i += 1
    close_line()
    return lines


GLOSS = re.compile(r'\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)\s*$')
strip = lambda s: re.sub(r'<[^>]+>', '', s)


# 객관식에는 독일어 문장과 한국어 질문(또는 뜻)이 한 줄에 섞인 것이 있다: 「Diese Handschrift ist kaum zu lesen. — 뜻은?」, 「빈칸에 들어갈 수 없는 것은? 'Der Aufzug …'」
DE_KO = re.compile(r'^([^가-힣]*?[.!?…]["“”]?)\s+((?:[—→]\s+)?[^가-힣(]{0,12}[가-힣].*)$', re.S)      # 괄호 속의 뜻은 GLOSS 가 다룬다
KO_DE = re.compile(r'^([^?]*[가-힣][^?]*\?)\s+(?:—\s*)?([^가-힣]+)$', re.S)
# 독일어 문장이 한국어 질문에 끼어 있는 것: 「'Er will den Unfall nicht gesehen haben.'와 뜻이 같은 문장은?」, 「Den Vogel sieht die Katze.의 뜻은?」
QUOTE = re.compile(r"^(?:([가-힣 ]+) )?'([^가-힣']+)'(과|와|을|를|의|에서|에)\s*(.+\?)$|^()([A-ZÄÖÜ][^가-힣']+[.!?])(과|와|을|를|의|에서|에)\s+(.+\?)$")
LABEL = re.compile(r'^\[[가-힣 ]+\]\s*')            # 문장 앞의 [기사]


def unmix(lines):
    """섞인 줄을 독일어 줄과 한국어 줄로 가른다 → (줄들, 문장 뒤에 붙어 있던 한국어 뜻).
    질문에 끼어 있던 문장은 윗줄로 올리고, 질문에는 「이 문장」이라고 적는다."""
    out, gloss = [], ''
    for sents in lines:
        m = DE_KO.match(sents[-1])
        if m:
            ko = re.sub(r'^—\s+', '', m.group(2))
            out.append(sents[:-1] + [m.group(1)])
            if ko.endswith('?'):
                out.append([ko])
            else:
                gloss = ko
            continue
        m = KO_DE.match(''.join(sents))
        if m and HAN.search(re.sub(r'\([^()]*\)', '', strip(m.group(1)))):
            out += [[m.group(1)], [re.sub(r"^'(.*)'$", r'\1', m.group(2))]]
            continue
        m = QUOTE.match(''.join(sents))
        if m:
            pre, de, josa, rest = [x or '' for x in (m.groups()[:4] if m.group(2) else m.groups()[4:])]
            if len(de.split()) > 2:                  # 낱말 두 개까지('auch wenn')는 그대로 둔다
                it = pre or ('질문' if de[-1] == '?' else '문장' if de[-1] in '.!…' else '표현')
                out += [[de], ['이 %s%s %s' % (it, {'와': '과', '를': '을'}.get(josa, josa), rest)]]
                continue
        out.append(sents)
    return out, gloss


def bold(e):
    """글만 남기고 굵은 글씨는 살린다(「굵은 글씨 부분을 묻는 질문으로 바꿔 쓰세요」)."""
    out = ''
    for x in e.contents:
        t = re.sub(r'\s+', ' ', str(x) if isinstance(x, NavigableString) else x.get_text())
        out += '<b>%s</b>' % esc(t, quote=False) if getattr(x, 'name', None) in ('strong', 'b') else esc(t, quote=False)
    return out.strip()


def source(meta):
    """과의 HTML. 글꼴에 없는 기호는 있는 것으로 바꾼다."""
    return P._lesson_raw(meta).replace('✕', '×').replace('⏭', '→')


def parse(meta):
    """연습 챕터 하나(U01 … 또는 통합 복습 W1 …)를 읽는다 → dict."""
    root = BeautifulSoup('<div id="x-root">' + source(meta) + '</div>', 'lxml').select_one('#x-root')
    hd = root.select_one('header.lk-hd')
    intro = hd.select_one('.lk-intro')
    blocks = intro.select('.x-goals')                # 첫 묶음이 「이 연습에서 확인할 것」, 둘째는 앱의 「풀이 방법」(종이용은 HOW)
    goals = [T(x) for x in blocks[0].select('.x-goal')] if blocks else []
    for b in blocks:
        b.decompose()
    lv = re.search(r'\b([ABC][12])\b', intro.get_text(' '))
    ex = dict(key=meta['key'], n=meta['n'], num=T(hd.select_one('.lk-big')), title=T(hd.select_one('h1')), de=T(hd.select_one('.lk-de')),
              goals=goals, review=meta['key'].startswith('W'), groups=[])
    ex['level'] = lv.group(1) if lv and not ex['review'] else ''
    for sh in root.select('.sub-head'):
        name, _, desc = T(sh.select_one('.sub-title')).partition(' · ')
        block = sh.find_next_sibling(class_='quiz-block')
        ex['groups'].append(dict(name=re.sub(r' 문제$', '', name), desc=desc, items=[item(qi, meta['key']) for qi in block.select('.qi')]))
    ex['count'] = sum(len(g['items']) for g in ex['groups'])
    return ex


def item(qi, key):
    """문항 하나. t: mc 객관식 · fill 빈칸 · order 단어 배열 · tr 바꿔 쓰기 · err 틀린 단어 찾기"""
    t = qi.get('data-t') or 'mc'
    qq = qi.select_one('.qq')
    n = T(qq.select_one('.qn').extract()).rstrip('.')
    qe = qi.select_one('.qe')
    qs = qe.select_one('.qsol') if qe is not None else None      # 「정답 · …」 / 「고친 문장 · …」
    sol = ''
    if qs is not None:
        qs.extract()
        sol = re.sub(r'^(?:정답|고친 문장)\s*·\s*', '', qs.decode_contents().strip())
    ko = qi.select_one('.qko')
    it = dict(n=n, t=t, acc=json.loads(qi['data-a']) if qi.has_attr('data-a') else [], sol=sol,
              expl=re.sub(r'\s*<br\s*/?>\s*', ' ', qe.decode_contents().strip()) if qe is not None else '',
              ko=[x for x in (re.sub(r'\s+', ' ', p).strip() for p in re.split(r'<br\s*/?>', ko.decode_contents())) if x] if ko is not None else [])
    if t in ('mc', 'fill'):
        it['lines'] = lines_of(qq, it['acc'])
    if t == 'mc':
        it['opts'] = []
        for o in qi.select('.qo'):
            m = re.match(r'^([a-d])\)\s*(.*)$', T(o), re.S)
            it['opts'].append((m.group(1), m.group(2), o.get('data-c') == '1'))
        it['lines'], it['gloss'] = unmix(it['lines'])
        # 문장이 끝난 뒤의 괄호(한국어 뜻, 명사의 성)는 문장 아래 줄로 내린다
        last = it['lines'][-1][-1]
        m = GLOSS.search(last)
        if m and 'class="b"' not in m.group(0) and re.search(r'[.!?…“”"]\s*$', last[:m.start()]) and not HAN.search(strip(last[:m.start()])):
            it['lines'][-1][-1], it['gloss'] = last[:m.start()], m.group(1)
    elif t == 'order':
        it['task'], it['chips'] = T(qq), [T(c) for c in qi.select('.qc')]
        it['acc'] = P.with_marks(key, it['acc'])      # 앱용 HTML 의 정답 문장에는 쉼표가 없다
    elif t == 'tr':
        it['task'], it['src'] = T(qq), bold(qi.select_one('.qsrc'))
    elif t == 'err':
        it['words'], it['x'] = [T(w) for w in qi.select('.qw')], int(qi.get('data-x', 0))
    return it


def pages_of(ex):
    """구역을 쪽으로 나눈다 → [(이름, 설명, 문항들)]."""
    sizes = [len(g['items']) for g in ex['groups']]
    if ex['review'] and len(sizes) == 3 and sizes[1] + sizes[2] <= PER + 1:      # 통합 복습 1~4: 기본 7 / 중간 5 + 도전 4
        a, b, c = ex['groups']
        return [(a['name'], a['desc'], a['items']), ('%s · %s' % (b['name'], c['name']), '', b['items'] + c['items'])]
    out = []
    for g in ex['groups']:
        items, k = g['items'], max(1, -(-len(g['items']) // (PER + 1)))
        pos = 0
        for i in range(k):
            size = len(items) // k + (1 if i < len(items) % k else 0)
            out.append((g['name'] + (' %d' % (i + 1) if k > 1 else ''), g['desc'], items[pos:pos + size]))
            pos += size
    return out


def length(ex):
    """과 하나의 쪽 수: 시작 쪽 + 문제 + 정답."""
    k = len(pages_of(ex))
    return 1 + k + key_len(k)


def key_len(k):
    return 1 if k <= 2 else 2


# ════════════════════════════════════════════════════════════════ 문제 쪽
def sent_line(sents):
    bare = LABEL.sub('', re.sub(r'\([^()]*\)', '', strip(re.sub(r'<i>.*?</i>', '', ''.join(sents)))))
    ko = bool(HAN.search(bare))
    body = ''.join('<span class="u">%s</span>' % s for s in sents)
    if not ko:                                       # 독일어 줄 속의 한국어 괄호는 작게
        body = re.sub(r'\([^()<>]*[가-힣][^()<>]*\)|\[[가-힣 ]+\]', lambda m: '<span class="g">%s</span>' % m.group(0), body)
    return '<div class="ln %s%s">%s</div>' % ('ko' if ko else 'de', ' h' if '<i>' in body else '', body)


def option(x):
    """보기의 글. 보기 속의 빈칸(___)은 글꼴의 밑줄이 끊겨 보여 선으로 바꾼다."""
    return re.sub(r'_{2,}', '<u class="gp"></u>', esc(x, quote=False))


def item_html(ex, it):
    """문항 하나: 왼쪽에 번호와 틀렸을 때 표시할 네모, 오른쪽에 문장 · 뜻 · 푸는 자리."""
    t, rows = it['t'], []
    meaning = ['<div class="k">%s</div>' % k for k in it['ko']]
    if t in ('mc', 'fill'):
        rows += [sent_line(s) for s in it['lines']]
    if t == 'mc':
        if it['gloss']:
            rows.append('<div class="k">%s</div>' % it['gloss'])
        rows.append('<div class="op">%s</div>' % ''.join(
            '<span class="o%s"><b>%s</b><span>%s</span></span>' % (' ko' if HAN.search(x) else '', a, option(x)) for a, x, _ in it['opts']))
    elif t == 'fill':
        rows += meaning
    elif t == 'order':
        more = '' if it['task'] == ORDER else '<span class="tk">%s</span>' % esc(it['task'], quote=False)
        rows += ['<div class="k p">%s%s</div>' % (' '.join(it['ko']), more),
                 '<div class="ch">%s</div>' % ''.join('<span>%s</span>' % esc(c, quote=False) for c in it['chips']), '<div class="w"></div>']
    elif t == 'tr':
        rows += ['<div class="k p">%s</div>' % esc(it['task'], quote=False), '<div class="ln de"><span class="u">%s</span></div>' % it['src'], '<div class="w"></div>']
    elif t == 'err':
        rows += ['<div class="k p">%s</div>' % ERR,
                 '<div class="ln de"><span class="u">%s<span class="ar">→</span><span class="b" data-w="36" style="min-width:36mm"></span></span></div>'
                 % esc(' '.join(it['words']), quote=False)] + meaning
    return ('<div class="it t-%s" id="%s-q%s"><div class="no"><b>%s</b><i></i></div><div class="bd">%s</div></div>'
            % (t, ex['key'], it['n'], it['n'], ''.join(rows)))


def logo():
    return P._asset('assets/logo.png')


def head(ex, mid, right):
    return ('<div class="hd"><img src="%s" alt=""><span class="br">SODA Grammatikübungen</span><span class="pill">%s</span>'
            '<span class="ti">%s</span>%s<span class="rg">%s</span></div>' % (logo(), esc(ex['num']), esc(ex['title']), mid, right))


def foot(ex, p, book, key=0, start=True):
    """쪽 아래: 왼쪽에 목차(한 과 파일은 시작 쪽)와 정답으로 가는 링크, 오른쪽에 쪽 번호."""
    a = '<a href="#toc">↑ 목차</a>' if book else '<a href="#%s">↑ 시작 쪽</a>' % ex['key'] if start else ''
    b = '<a href="#%s-key">정답과 해설 %d쪽</a>' % (ex['key'], key) if key else ''
    return '<div class="ft"><span>%s%s</span><span>Sophia Deutsch Akademie<b>%d</b></span></div>' % (a, b, p)


def problem_page(ex, name, desc, items, p, key, book, last):
    extra = ''
    if last:
        extra = ('<div class="re"><h3>%s</h3><span>%s</span>%s</div>' % (RE_T, RE_SUB, '<div class="rl"><i></i></div>' * 4))
    return ('<section class="pg pp" id="%s-p%d">%s<div class="sh"><b>%s</b><span>%s</span><em>맞은 개수<i></i>/ %d</em></div>'
            '<div class="its%s" style="--n:%d">%s</div>%s%s</section>'
            % (ex['key'], p, head(ex, '<span class="dt">푼 날<i></i>월<i></i>일</span>', '문제 %s–%s' % (items[0]['n'], items[-1]['n'])),
               esc(name), esc(desc), len(items), ' part' if last else '', len(items), ''.join(item_html(ex, it) for it in items), extra,
               foot(ex, p, book, key)))


# ════════════════════════════════════════════════════════════════ 정답과 해설
def fill_option(it):
    """객관식: 정답을 빈칸에 넣은 문장. 넣어서 문장이 되지 않는 문항(한국어 질문, 「들어갈 수 없는 것은?」)은 None."""
    right = [x for _, x, ok in it['opts'] if ok][0]
    sents = [s for line in it['lines'] for s in line]
    if HAN.search(right) or right in DASHES + ('×',) or re.search('없는|않는|않은|틀린|아닌', strip(' '.join(sents))):
        return None
    sents = [LABEL.sub('', s) for s in sents if 'class="b"' in s]
    n = sum(s.count('class="b"') for s in sents)
    parts = [x.strip() for x in re.split(' … | – ', right)] if n > 1 else [right]      # 빈칸이 둘이면 보기가 「hätten … wären」, 「wie – als」
    if not n or len(parts) != n or any(HAN.search(re.sub(r'\([^()]*\)', '', strip(s))) for s in sents):
        return None
    out = ' '.join(s.strip() for s in sents)
    for q in parts:
        out = re.sub(r'<span class="b"[^>]*></span>', lambda m: '<b>%s</b>' % esc(q, quote=False), out, count=1)
    out = re.sub(r'\s*\([^()<>]*[가-힣][^()<>]*\)|\s*\([a-zäöü]+\)\s*$', '', out).strip()      # 괄호 속 한국어 설명과 동사 원형은 뺀다
    out = re.sub(r'^[=→–—-]\s*', '', out)
    return re.sub(r'\s+([.,!?;:])', r'\1', re.sub(r'\s+', ' ', out))


def answer(it):
    """→ 정답 HTML. 앱이 정답으로 받는 다른 답도 작은 글씨로 적는다."""
    t, acc = it['t'], it['acc']
    if t == 'mc':
        letter, text = [(a, x) for a, x, ok in it['opts'] if ok][0]
        return '<em>%s</em>%s' % (letter, fill_option(it) or '<b>%s</b>' % option(text))
    if t == 'fill':
        alts = []
        for i, opts in enumerate(acc):
            first = '-' if opts[0] in DASHES else opts[0]
            rest = []
            for a in opts[1:]:
                a = '-' if a in DASHES else a
                if a != first and a not in rest:
                    rest.append(a)
            if rest:
                words = [a for a in rest if a != '-']
                s = ', '.join(([', '.join(words) + '도 정답'] if words else []) + (['비워 두어도 정답'] if '-' in rest else []))
                alts.append(s if len(acc) == 1 else '빈칸 %d%s %s' % (i + 1, '은' if (i + 1) % 10 in (0, 1, 3, 6, 7, 8) else '는', s))
        return it['sol'] + ('<small>%s</small>' % esc(' · '.join(alts), quote=False) if alts else '')
    if t == 'err':                                   # 고친 문장에서 고친 낱말만 굵게
        fixed, x = H.unescape(strip(it['sol'])).split(), it['x']
        bare = lambda w: w.strip('.,!?;:')
        if len(fixed) == len(it['words']) and bare(fixed[x]) != bare(it['words'][x]):
            w = esc(bare(fixed[x]), quote=False)
            out = [esc(q, quote=False) for q in fixed]
            out[x] = out[x].replace(w, '<b>%s</b>' % w, 1)
            return ' '.join(out)
        return it['sol']
    end = strip(it['sol'])[-1:]
    end = end if end in '.!?' else ''
    return it['sol'] + ''.join('<small>또는 %s</small>' % esc(a if a[-1:] in '.!?' else a + end, quote=False) for a in acc[1:])


def key_pages(ex, pages, first, p, book):
    """정답과 해설. 문항을 한 단의 폭으로 길게 늘어놓은 띠(.tank)로 내보내고, pdf-ueb.js 가 재서 쪽마다 두 단에 나눠 담는다."""
    tank = []
    for i, (name, _, items) in enumerate(pages):
        tank.append('<div class="ag"><b>%s</b><span>%s–%s</span><a href="#%s-p%d">%d쪽</a></div>'
                    % (esc(name), items[0]['n'], items[-1]['n'], ex['key'], first + i, first + i))
        tank += ['<div class="ai"><b class="an">%s</b><div class="aa">%s</div><div class="ae">%s</div></div>'
                 % (it['n'], answer(it), P.nb_html(it['expl'])) for it in items]
    count = key_len(len(pages))
    out = ''.join('<section class="pg ap" id="%s-key%s">%s<div class="sh"><b>정답과 해설</b><span>%s</span></div><div class="as"></div>%s</section>'
                  % (ex['key'], '' if i == 0 else '-%d' % (i + 1), head(ex, '', '정답 <u></u>'), KEY_SUB, foot(ex, p + i, book)) for i in range(count))
    return out + '<div class="tank" data-key="%s" data-pages="%d">%s</div>' % (ex['key'], count, ''.join(tank))


# ════════════════════════════════════════════════════════════════ 시작 쪽
def lesson_bits(ex):
    """교재의 같은 과에서 가져오는 것 → (「이 과 정리」의 줄들, 격변화표 HTML 둘까지)."""
    metas = [m for m in P.load_meta()[0] if m['n'] == ex['n']]
    if ex['review'] or not metas:
        return [], []
    s = BeautifulSoup(source(metas[0]), 'lxml')
    tables = []
    for t in s.select('table.decl-m'):
        if len(t.select('tr')) < 4 or '-' in T(t)[:60]:          # 어미만 적은 표(-r -e -s)는 빼고 낱말까지 있는 표만
            continue
        for x in t.select('td.rh'):                  # 「1격 ~이/가」 → 「1격」
            x.string = T(x).split(' ')[0]
        for x in t.find_all(True):
            keep = [c for c in (x.get('class') or []) if c in ('rh', 'x-e')]
            x.attrs = {'class': ' '.join(keep)} if keep else {}
        t.attrs = {}
        tables.append(t.decode())
    return [T(x).replace('\u2060', '') for x in s.select('.summary-card .sum-li')], tables[:2]


def back_table(ex):
    """통합 복습: 해설 끝의 「(3과)」 를 모아, 틀린 번호로 다시 볼 과를 찾는 표를 만든다."""
    m = {}
    for g in ex['groups']:
        for it in g['items']:
            for x in re.findall(r'\((\d+(?:\s*[·,]\s*\d+)*)과\)', strip(it['expl'])):
                for y in re.findall(r'\d+', x):
                    if it['n'] not in m.setdefault(int(y), []):
                        m[int(y)].append(it['n'])
    return ('<div class="sec"><h2>다시 볼 과</h2><div><p class="note">%s</p><div class="lk">%s</div></div></div>'
            % (BACK, ''.join('<div><b>%d과</b>%s번</div>' % (k, ' · '.join(v)) for k, v in sorted(m.items()))))


def start_page(ex, pages, p, key, book):
    li, tables = lesson_bits(ex)
    lines = lambda a: ''.join('<li>%s</li>' % P.nb_html(esc(x, quote=False)) for x in a)
    rec = ''.join('<tr><td><a href="#%s-p%d">%d쪽</a></td><td class="l">%s</td><td>%s–%s</td><td></td><td></td><td></td><td></td></tr>'
                  % (ex['key'], p + 1 + i, p + 1 + i, esc(n), items[0]['n'], items[-1]['n']) for i, (n, _, items) in enumerate(pages))
    core = ''
    if li:
        core = ('<div class="sec"><h2>핵심 정리</h2><ul class="ks">%s</ul>%s</div>'
                % (lines(li), '<div class="tb">%s</div>' % ''.join(tables) if tables else ''))
    how = (('핵심 정리를 읽고, ' if li else '') + HOW[0],) + HOW[1:]
    return ('<section class="pg sp" id="%s"><div class="top"><img src="%s" alt=""><span class="br">SODA Grammatikübungen</span>'
            '<span class="ac">Sophia Deutsch Akademie</span></div>%s'
            '<div class="hero"><div class="bn">%s</div><div class="ht"><h1><span>%s</span>%s</h1><p lang="de">%s</p></div></div>'
            '<div class="sec"><h2>확인할 것</h2><ul class="gl">%s</ul></div>%s'
            '<div class="sec"><h2>푸는 법</h2><ol class="hw">%s</ol></div>%s'
            '<div class="sec"><h2>오답 기록</h2><table class="rec"><thead><tr><th>쪽</th><th class="l">묶음</th><th>문항</th><th class="wd">틀린 번호</th>'
            '<th><i>1</i>일 뒤</th><th><i>3</i>일 뒤</th><th><i>7</i>일 뒤</th></tr></thead><tbody>%s</tbody></table></div>%s</section>'
            % (ex['key'], logo(), '' if book else '<div class="nm">이름<i></i></div>', esc(ex['num']), esc(ex['title']),
               '<em class="pill">%s</em>' % ex['level'] if ex['level'] else '', esc(ex['de']), lines(ex['goals']), core, lines(how),
               back_table(ex) if ex['review'] else '', rec, foot(ex, p, book, key, start=False)))


def unit(ex, p, book):
    """과 하나의 쪽들. p: 이 과의 첫 쪽 번호."""
    pages = pages_of(ex)
    key = p + 1 + len(pages)
    out = [start_page(ex, pages, p, key, book)]
    for i, (name, desc, items) in enumerate(pages):
        last = not ex['review'] and i == len(pages) - 1 and len(items) <= 6
        out.append(problem_page(ex, name, desc, items, p + 1 + i, key, book, last))
    out.append(key_pages(ex, pages, p + 1, key, book))
    return '<div class="unit">%s</div>' % ''.join(out)


# ════════════════════════════════════════════════════════════════ 전체 PDF 의 표지와 목차
def cover(n_u, n_w):
    lv, ko, sub = COVER[P.PART]
    return ('<section class="pg cv" id="cover"><div class="cv-b"><img src="%s" alt=""><div><b>Sophia Deutsch Akademie</b><span>소피아 독일어학원</span></div></div>'
            '<div class="cv-h"><h1><span class="t1">SODA</span><span class="t2">GRAMMATIK</span><span class="t2">ÜBUNGEN</span>%s</h1>'
            '<div class="cv-s"><b>%s</b><span>%s</span></div></div>'
            '<div class="cv-f"><span>Innovative Learning Beyond the Traditional</span><span>%d Übungen · %d Wiederholung%s</span></div></section>'
            % (logo(), '<span class="t1">%s</span>' % lv if lv else '', ko, sub, n_u, n_w, '' if n_w == 1 else 'en'))


def contents(units):
    """목차. units: [(과, 첫 쪽)]. 과가 많으면 두 단, 적으면(C1) 한 단."""
    row = lambda ex, p: ('<li><a href="#%s"><b class="tc-n">%s</b><span class="tc-t"><span class="tc-ko">%s</span><span class="tc-de" lang="de">%s</span></span>'
                         '<i>%d</i></a></li>' % (ex['key'], esc(ex['num']), esc(ex['title']), esc(ex['de']), p))
    us, ws = [x for x in units if not x[0]['review']], [x for x in units if x[0]['review']]
    counts = sorted({e['count'] for e, _ in us})
    text = TOC[0], TOC[1] % ('~'.join(str(x) for x in (counts[0], counts[-1])[:len(counts)]))
    return ('<section class="pg tc" id="toc"><div class="tc-h"><h1>목차</h1><span lang="de">Inhalt</span></div>%s'
            '<ol class="tc-l%s">%s</ol><ol class="tc-l tc-x">%s</ol>'
            '<div class="ft"><span></span><span>Sophia Deutsch Akademie<b>2</b></span></div></section>'
            % (''.join('<p>%s</p>' % x for x in text), ' two' if len(us) > 16 else '', ''.join(row(e, p) for e, p in us), ''.join(row(e, p) for e, p in ws)))


# ════════════════════════════════════════════════════════════════ 문서
def bits_raw(m):
    """시작 쪽에 쓰는 교재 자료(「이 과 정리」와 변화표). 교재의 다른 곳을 고쳤을 때는 연습 PDF 를 다시 만들지 않는다."""
    cache = P._cache.setdefault('ueb-bits', {})
    if m['key'] not in cache:
        li, tables = lesson_bits(dict(n=m['n'], review=m['key'].startswith('W')))
        cache[m['key']] = '\n'.join(li + tables)
    return cache[m['key']]


def words():
    """화면의 말과 시작 쪽에 쓰는 교재 자료의 글(글꼴에 넣을 글자를 모을 때 쓴다. 연습의 글은 pdf-build.py 의 all_chars 가 모은다)."""
    return (WORDS + ERR + ORDER + KEY_SUB + RE_T + RE_SUB + ''.join(HOW) + BACK + ''.join(TOC) + ''.join(COVER[P.PART])
            + ''.join(bits_raw(m) for m in sum(P.load_umeta(), [])))


def source_text(meta):
    """지문(signature)에 넣을 다른 원본: 시작 쪽에 쓰는 교재 자료."""
    return bits_raw(meta)


def build_html(target):
    """→ (HTML, [(과, 첫 쪽)], 문서 제목, 쪽 수). 부르기 전에 P.use() 로 묶음을 골라 둔다."""
    ux, wx = P.load_umeta()
    if target in P.BOOKS:
        exs = [parse(m) for m in ux + wx]
        units, p = [], 3
        for ex in exs:
            units.append((ex, p))
            p += length(ex)
        n_w = sum(e['review'] for e in exs)
        body = cover(len(exs) - n_w, n_w) + contents(units) + ''.join(unit(e, q, True) for e, q in units)
        title, total = ' '.join(P.BRAND[P.PART]['ueb']), p - 1
    else:
        ex = parse([m for m in ux + wx if m['key'] == target][0])
        units, total = [(ex, 1)], length(ex)
        body, title = unit(ex, 1, False), P.BRAND[P.PART]['ueb'][0] + ' ' + run_title(ex)
    css = [P.fonts_css('ueb'), P.lora_css(), P._tool_file('pdf-ueb.css')]
    doc = ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body>%s<script>%s</script></body></html>'
           % (esc(title), '\n'.join(css), body, P._tool_file('pdf-ueb.js')))
    return doc, units, title, total


def run_title(ex):
    """책갈피와 문서 제목에 쓰는 이름: 「Übung 03 · 격과 관사 변화」, 「통합 복습 1 · Lektion 01–11」."""
    return '%s · %s' % (ex['title'], ex['de'].split(' · ')[-1]) if ex['review'] else 'Übung %s · %s' % (ex['num'], ex['title'])


def finish(tmp_pdf, out_pdf, units, title, book):
    """책갈피와 문서 정보를 넣고, 문서 안 링크를 쪽과 자리를 직접 적는 방식으로 바꾼다(까닭은 pdf-build.py 의 finish 에 적혀 있다).
    → (뜻밖의 글꼴들, 갈 곳을 찾지 못한 링크 수, 쪽 수)"""
    import pikepdf
    pikepdf.settings.set_flate_compression_level(9)
    with pikepdf.open(tmp_pdf) as pdf:
        named, lost = pdf.Root.get('/Dests'), 0
        for page in pdf.pages:
            for a in page.get('/Annots') or []:
                d, act = a.get('/Dest'), a.get('/A')
                if d is None and act is not None and act.get('/S') == '/GoTo':
                    d = act.get('/D')
                if not isinstance(d, (pikepdf.Name, pikepdf.String)):
                    continue
                t = named.get('/' + str(d).lstrip('/')) if named is not None else None
                if isinstance(t, pikepdf.Dictionary):
                    t = t.get('/D')
                if not isinstance(t, pikepdf.Array):
                    lost += 1
                    continue
                a.Dest = pikepdf.Array(list(t))
                if act is not None:
                    del a['/A']
        with pdf.open_outline() as ol:
            if book:
                ol.root += [pikepdf.OutlineItem('표지', 0), pikepdf.OutlineItem('목차', 1)]
            for ex, p in units:
                pages = pages_of(ex)
                sub = ([pikepdf.OutlineItem('시작 쪽', p - 1)]
                       + [pikepdf.OutlineItem('%s · 문제 %s–%s' % (n, it[0]['n'], it[-1]['n']), p + i) for i, (n, _, it) in enumerate(pages)]
                       + [pikepdf.OutlineItem('정답과 해설', p + len(pages))])
                if book:
                    top = pikepdf.OutlineItem(run_title(ex), p - 1)
                    top.children += sub
                    top.is_closed = True
                    ol.root.append(top)
                else:
                    ol.root += sub
        for k in list(pdf.docinfo.keys()):           # 만든 시각을 빼서, 내용이 같으면 파일도 같게
            del pdf.docinfo[k]
        pdf.docinfo['/Title'] = title
        pdf.docinfo['/Author'] = 'Sophia Deutsch Akademie'
        pdf.docinfo['/Subject'] = ' '.join(P.BRAND[P.PART]['ueb'])
        pdf.Root.PageMode = pikepdf.Name.UseOutlines
        pdf.Root.Lang = pikepdf.String('ko-KR')
        pdf.Root.ViewerPreferences = pikepdf.Dictionary(DisplayDocTitle=True)
        odd = set()
        for obj in pdf.objects:
            if isinstance(obj, pikepdf.Dictionary) and obj.get('/Type') == '/Font':
                name, kind = str(obj.get('/BaseFont', '')), str(obj.get('/Subtype', ''))
                if kind == '/Type3' or not re.match(r'/(?:[A-Z]{6}\+)?(?:%s)\b' % '|'.join(FONT_NAMES), name):
                    odd.add('%s (%s)' % (name.lstrip('/') or '이름 없음', kind.lstrip('/')))
        n = len(pdf.pages)
        pdf.save(out_pdf, compress_streams=True, recompress_flate=True, deterministic_id=True,
                 object_stream_mode=pikepdf.ObjectStreamMode.generate)
    return sorted(odd), lost, n


def build(chrome, target, out_pdf, keep_html=False):
    """target 하나를 만든다. → dict(pages, bytes, report) — pdf-build.py 의 build() 와 같은 모양"""
    doc, units, title, total = build_html(target)
    work = tempfile.mkdtemp(prefix='syntalab-pdf-')
    hp, tmp = os.path.join(work, target + '.html'), os.path.join(work, 'tmp.pdf')
    try:
        with open(hp, 'w', encoding='utf-8') as f:
            f.write(doc)
        s, tab = chrome.open('file://' + hp, P.ATTR_JS % 'data-pdf-fit' + '==="1"')
        err = chrome.eval(s, P.ATTR_JS % 'data-pdf-error')
        if err:
            raise RuntimeError('pdf-ueb.js 오류 (%s): %s' % (target, err))
        report = json.loads(chrome.eval(s, P.ATTR_JS % 'data-pdf-report'))
        chrome.pdf(s, tmp)
        chrome.close_page(tab)
        report['fonts'], report['lost'], n = finish(tmp, out_pdf, units, title, target in P.BOOKS)
        if n != total:
            report['over'].append({'key': target, 'tag': '쪽 수', 'over': n - total, 'text': '%d쪽이어야 하는데 %d쪽' % (total, n)})
        if keep_html:
            shutil.copy(hp, os.path.splitext(out_pdf)[0] + '.html')
    finally:
        shutil.rmtree(work, ignore_errors=True)
    return dict(pages=n, bytes=os.path.getsize(out_pdf), report=report)


def note(n):
    """만들 때 한 줄로 알리는 것."""
    return ('높이 같은 문항 %d/%d · 글자 줄인 문항 %d · 쉼표에서 나눈 문장 %d · 두 줄이 된 단어 조각 %d'
            % (n.get('same', 0), n.get('items', 0), n.get('small', 0), n.get('cut', 0), n.get('chips', 0))
            + (' · 정답에서 앞 문장을 뺀 과 %d' % n['short'] if n.get('short') else ''))
