"""찾아보기의 손으로 쓰는 묶음: 기초(grundlagen), 독일어로 말하기(auf-deutsch), 시험(pruefungen).

앱의 자료에 없고 사람들이 많이 찾는 내용입니다(알파벳, 숫자, 「독일어로 안녕하세요」, 괴테 시험 일정 …).
글은 tools/hand/<묶음>/<이름>.txt 에 있고, 파일 이름이 주소가 됩니다. 묶음 안의 차례는 아래 GRUPPEN 에 적습니다.
시험 날짜와 응시료는 tools/hand/termine.json 에 있습니다. 일정이 새로 나오면 그 파일과 stand(확인한 날)만 고칩니다.

글 적는 법
    titel: 제목      zusatz: 제목에 덧붙이는 말      kurz: 목록에 적는 이름      notiz: 목록에서 이름 옆에 적는 말
    zeile: 제목 위의 작은 글씨      app: 제목 끝의 「SODA 앱 이름 레벨」      lead: 첫 문단      desc: 검색 설명      lv: 레벨(A1 …)
    ---
    # 소제목 {id}                 {id} 는 소제목 주소. 없으면 차례대로 t1, t2 …
    ## 작은 소제목
    문단. [[독일어]] 는 굵은 독일어, **굵게**, [글자](주소) 는 링크, 줄 끝의 \\ 는 줄바꿈, {-} 는 긴 낱말을 좁은 화면에서 나눌 자리
    - 목록      1. 번호 목록      > 알아 둘 점
    주소: 묶음/이름.html 은 찾아보기의 다른 페이지, ^ 로 시작하면 저장소 맨 위에서부터(^pdf/), 나머지는 https://…
    !kern      독일어 | 뜻 | [발음 기호] | 한글로 적은 소리          맨 위의 큰 글씨. 소리 단추가 붙음
    !ton       독일어 | 뜻 | 덧붙이는 말                            소리 단추가 붙은 두 줄 목록(!ton1 은 한 칸)
    !kachel 4  독일어 | 뜻 | 위에 크게 적는 글자(또는 #색)          칸을 누르면 들리는 낱말 칸. 숫자는 한 줄의 칸 수
               「der Vater / Väter」 처럼 / 뒤에 복수형을 적으면 작게 따로 보여 주고 소리는 앞부분만 찾음
               독일어 뒤에 「 @이름」 을 붙이면 글 대신 nachschlagen/ton/이름.mp3 를 들려줌(글자 이름처럼 글만으로 찾을 수 없을 때)
    !tab 머리 | 머리                                               표. ~ 로 시작하는 칸은 독일어, ~~ 는 소리 단추까지. 「 ^ 」 뒤의 말은 그 아래에 작게
    !dia       이름: 독일어 | 뜻                                   대화
    !karten    * 독일어 | 뜻 | 꼬리표   다음 줄에 「A: 독일어 | 뜻」 과 「- 설명」
    !falsch    틀린 문장 | 바른 문장 | 설명
    !go 제목 | 설명   다음 줄에 「단추 글자 -> 주소」                 앱으로 가는 칸
    !rel       묶음/이름.html                                      끝의 「이어서 볼 내용」에 먼저 넣을 페이지
    %%이름                                                         아래 BAU 의 함수가 만드는 표(시험 일정, 레벨 정보 …)
    묶음은 빈 줄에서 끝납니다. // 로 시작하는 줄은 읽지 않습니다.

소리: 독일어 글과 똑같은 녹음을 nachschlagen/ton/, 발음 훈련, 표현 카드, 말하기 훈련, 어린이 교재에서 찾아 씁니다. 없으면 기기에 들어 있는 독일어 음성으로 읽습니다.
      녹음이 없는 글의 목록은 python3 nachschlagen/tools/build.py --ohne-ton, 새로 만드는 방법은 ton.py 의 맨 위.
"""
import datetime
import json
import os
import re

import build as B
import seiten as S
from build import att, btn, cat, clip, esc, ex, num, page, plain, sec, slug, table, toc_of, wrong

HAND = os.path.join(B.HERE, 'hand')
OHNE = []                                                        # 녹음이 없는 글(기기의 음성으로 읽음)
DAZU = {                                                         # 다른 묶음의 페이지 → 그 페이지의 「이어서 볼 내용」 맨 앞에 넣을 손으로 쓴 페이지
    'ausdruecke/gruss-dank-entschuldigung.html': ['auf-deutsch/guten-tag.html', 'auf-deutsch/danke.html', 'auf-deutsch/entschuldigung.html'],
    'ausdruecke/selbstvorstellung.html': ['auf-deutsch/freut-mich.html', 'grundlagen/berufe.html', 'grundlagen/laender.html'],
    'ausdruecke/uhrzeit-datum.html': ['grundlagen/wochentage.html', 'grundlagen/monate.html', 'grundlagen/zahlen.html'],
    'ausdruecke/restaurant.html': ['grundlagen/essen.html', 'auf-deutsch/prost.html'],
    'ausdruecke/einkaufen.html': ['grundlagen/essen.html', 'grundlagen/farben.html'],
    'ausdruecke/arzt-gesundheit.html': ['grundlagen/koerper.html'],
    'ausdruecke/gefuehle.html': ['auf-deutsch/ich-liebe-dich.html'],
    'ausdruecke/kurz-verabschieden.html': ['auf-deutsch/auf-wiedersehen.html'],
    'grammatik/zahlen-datum-uhrzeit.html': ['grundlagen/zahlen.html', 'grundlagen/monate.html', 'grundlagen/wochentage.html'],
    'tabellen/zahlen-zeit.html': ['grundlagen/zahlen.html', 'grundlagen/wochentage.html', 'grundlagen/monate.html'],
    'grammatik/possessivartikel.html': ['grundlagen/familie.html'],
    'grammatik/genus-artikel.html': ['grundlagen/selbststudium.html'],
    'praepositionen/nach.html': ['grundlagen/laender.html'],
    # 말끝으로 찾는 독일어 · 2격으로 굳은 말과 문법
    'grammatik/konjunktiv-2.html': ['ausdruecke/haette-fast-haette-sollen.html'],
    'grammatik/temporale-nebensaetze.html': ['ausdruecke/sobald-kaum-nachdem.html', 'ausdruecke/waehrend-bis-seit.html'],
    'grammatik/konzessiv-konditional.html': ['ausdruecke/obwohl-trotzdem-zwar.html', 'ausdruecke/wenn-falls-auch-wenn.html'],
    'grammatik/modalverben-vermutung.html': ['ausdruecke/wohl-koennte-muss.html'],
    'grammatik/modalverben.html': ['ausdruecke/nicht-muessen-nicht-duerfen.html'],
    'grammatik/genitiv-n-deklination.html': ['ausdruecke/genitiv-dativ-unterschied.html', 'ausdruecke/anfang-des-monats.html'],
    'grammatik/genitiv-apposition.html': ['ausdruecke/genitiv-verben.html', 'ausdruecke/sich-des-risikos-bewusst-sein.html'],
    'grammatik/konnektoren-genitivpraepositionen.html': ['ausdruecke/um-der-kinder-willen.html', 'ausdruecke/unweit-jenseits-oberhalb.html'],
    'ausdruecke/haette-fast-haette-sollen.html': ['grammatik/konjunktiv-2.html'],
    'ausdruecke/hoffentlich-haette-gern.html': ['grammatik/konjunktiv-2.html'],
    'ausdruecke/sobald-kaum-nachdem.html': ['grammatik/temporale-nebensaetze.html'],
    'ausdruecke/waehrend-bis-seit.html': ['grammatik/temporale-nebensaetze.html'],
    'ausdruecke/obwohl-trotzdem-zwar.html': ['grammatik/konzessiv-konditional.html'],
    'ausdruecke/wenn-falls-auch-wenn.html': ['grammatik/konzessiv-konditional.html'],
    'ausdruecke/um-zu-damit-wenn-schon.html': ['grammatik/infinitiv-mit-zu.html'],
    'ausdruecke/wohl-koennte-muss.html': ['grammatik/modalverben-vermutung.html'],
    'ausdruecke/nicht-muessen-nicht-duerfen.html': ['grammatik/modalverben.html'],
    'ausdruecke/wenn-als-nur-erst-unterschied.html': ['grammatik/temporale-nebensaetze.html', 'tabellen/konnektoren.html'],
    'ausdruecke/genitiv-dativ-unterschied.html': ['grammatik/genitiv-n-deklination.html', 'grammatik/konnektoren-genitivpraepositionen.html'],
    'ausdruecke/genitiv-verben.html': ['grammatik/genitiv-apposition.html'],
    'ausdruecke/um-der-kinder-willen.html': ['grammatik/konnektoren-genitivpraepositionen.html'],
    'wortschatz/a1-a2.html': ['grundlagen/farben.html', 'grundlagen/familie.html', 'pruefungen/a2.html'],
    'wortschatz/b1.html': ['pruefungen/b1.html'],
    'wortschatz/b2.html': ['pruefungen/b2.html'],
    'wortschatz/c1.html': ['pruefungen/c1.html'],
}
RELS = {}                                                        # 페이지 → !rel 에 적은 페이지
WEGE = []                                                        # (페이지, 링크) 확인할 것

GRUPPEN = [
    dict(id='grundlagen', ko='기초', de='Grundlagen', h1='독일어 기초', sub='알파벳 · 숫자 · 요일 · 기초 단어', app='SODA Grundlagen A1',
         desc='독일어를 처음 배울 때 필요한 내용을 모았습니다. 알파벳 읽기와 발음, 숫자, 요일과 월, 색깔, 가족, 동물, 음식, 직업, 나라 이름을 독일어 음성으로 듣고, 독일어 키보드 입력법과 독학 순서도 볼 수 있습니다.',
         lead='알파벳부터 숫자, 요일, 주제별 기초 단어까지 소리를 들으며 익힙니다.', go=[('basis/a1-1/1/', '성인 교재 1과 시작하기'), ('nachschlagen/grundlagen/selbststudium.html', '독학 순서 보기')],
         teile=[('처음 배우기', ['alphabet', 'zahlen', 'wochentage', 'monate', 'tastatur', 'selbststudium']),
                ('주제별 기초 단어', ['farben', 'familie', 'tiere', 'essen', 'koerper', 'berufe', 'laender'])],
         top=['alphabet', 'zahlen', 'wochentage', 'monate', 'farben', 'familie', 'berufe', 'tastatur', 'selbststudium']),
    dict(id='auf-deutsch', ko='독일어로 말하기', de='Wie sagt man das auf Deutsch?', h1='독일어로 어떻게 말할까', sub='인사 · 감사 · 사과 · 사랑 · 축하', app='SODA Alltagsredemittel A1',
         desc='안녕하세요, 감사합니다, 미안합니다, 사랑해, 생일 축하해, 새해 복 많이 받으세요, 건배를 독일어로 어떻게 말하는지 음성과 함께 정리했습니다. 존댓말과 반말, 답하는 말, 자주 틀리는 표현도 있습니다.',
         lead='한국어로 자주 하는 말을 독일어로 어떻게 하는지 상황별로 정리했습니다. 단추를 누르면 소리를 들을 수 있습니다.', go=[('ausdruecke/#/redemittel', '회화 표현 카드로 외우기')],
         teile=[('만나고 헤어질 때', ['guten-tag', 'freut-mich', 'wie-gehts', 'guten-morgen', 'gute-nacht', 'auf-wiedersehen']),
                ('마음을 전할 때', ['danke', 'entschuldigung', 'ich-liebe-dich', 'ja-nein', 'viel-erfolg']),
                ('축하하고 함께 먹을 때', ['geburtstag', 'neujahr', 'weihnachten', 'prost']),
                ('명언', ['zitate'])],
         top=['guten-tag', 'danke', 'entschuldigung', 'ich-liebe-dich', 'geburtstag', 'neujahr', 'prost', 'viel-erfolg', 'zitate']),
    dict(id='pruefungen', ko='시험', de='Prüfungen', h1='독일어 시험', sub='일정 · 종류 · 레벨별 준비 · 모의고사 PDF', app='SODA Modelltest A1–C1',
         desc='괴테 시험 일정과 응시료, 독일어 자격증 종류와 유효기간, A1부터 C1까지 레벨별 수준과 공부 기간, 독일 유학에 필요한 시험, 모의고사 PDF를 정리했습니다.',
         lead='시험을 고르고, 준비 기간을 정하고, 모의고사를 받는 데 필요한 정보를 모았습니다.', go=[('nachschlagen/pruefungen/modelltests-pdf.html', '모의고사 PDF 받기')],
         teile=[('시험 고르기', ['goethe-termine', 'zertifikate', 'studium', 'mehr-zeit']),
                ('레벨별 준비', ['a1', 'a2', 'b1', 'b2', 'c1']),
                ('문제지', ['modelltests-pdf'])],
         top=['goethe-termine', 'zertifikate', 'a1', 'a2', 'b1', 'b2', 'c1', 'modelltests-pdf', 'studium']),
]


# ───────────────────────── 소리 ─────────────────────────
def pfad(D, t, name='', still=False):
    """독일어 글과 똑같은 음성의 경로. name 이 있으면 그 이름의 음성. still 이면 없어도 OHNE 에 적지 않음"""
    if name:
        p = 'nachschlagen/ton/%s.mp3' % name
        if S.gibt(p):
            return p
        if '@' + name not in OHNE:
            OHNE.append('@' + name)
        return ''
    s = slug(re.sub(r'\([^)]*\)', '', t))
    q = '-q' if t.rstrip().endswith('?') else ''
    for p in ('nachschlagen/ton/%s%s.mp3' % (s, q), 'aussprachetraining/audio/%s%s-f.mp3' % (s, q)):
        if S.gibt(p):
            return p
    p = D['ton'].get(t.strip())
    if p and S.gibt(p):
        return p
    if t not in OHNE and not still:
        OHNE.append(t)
    return ''


def T(D, t):
    """소리 단추: 녹음이 있으면 녹음, 없으면 기기의 독일어 음성"""
    t = t.replace('{-}', '')
    p = pfad(D, t)
    return S.ton(p, t) if p else S.sag(re.sub(r'\s*\([^)]*\)', '', t))


# ───────────────────────── 글 → html ─────────────────────────
class Text:
    def __init__(self, D, pfad_):
        self.D = D
        self.name = os.path.basename(pfad_)[:-4]
        s = open(pfad_, encoding='utf-8').read()
        kopf, self.rumpf = s.split('\n---\n', 1)
        self.k = dict(re.findall(r'^([a-z]+): *(.*)$', kopf, re.M))
        self.rel = []
        self.go = ''

    def url(self, u):
        WEGE.append((self.name, u))
        if u.startswith('^'):
            return S.UP + u[1:]
        if u.startswith(('http', '#')):
            return u
        return '../' + u

    @staticmethod
    def fett(m):
        """굵은 독일어. 「sein이」 처럼 조사가 붙으면 마지막 낱말과 조사 사이에서 줄이 바뀌지 않게 묶음"""
        d, k = m.group(1), m.group(2) or ''
        vor, _, w = d.rpartition(' ')
        if not k or len(w) > 22:
            return '<b lang="de">%s</b>%s' % (d, k)
        return ('<b lang="de">%s </b>' % vor if vor else '') + '<span class="nb"><b lang="de">%s</b>%s</span>' % (w, k)

    def inl(self, t):
        t = re.sub(r'&lt;(/?)kbd&gt;', r'<\1kbd>', esc(t)).replace('{-}', '&shy;')
        t = re.sub(r'\[\[(.+?)\]\](?:([가-힣]+))?', self.fett, t)
        t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)

        def a(m):
            u = self.url(m.group(2))
            return '<a href="%s"%s>%s</a>' % (att(u), ' target="_blank" rel="noopener"' if u.startswith('http') and B.SITE.split('/SODA')[0] not in u else '', m.group(1))
        return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', a, t).replace('\\\n', '<br>').replace('\n', ' ')

    def zelle(self, c):
        c, _, klein = c.partition(' ^ ')
        return self.zelle1(c) + ('<small>%s</small>' % self.inl(klein) if klein else '')

    def zelle1(self, c):
        if c.startswith('~~'):
            c = c[2:].strip()
            return '<span class="ns-w">%s<span lang="de">%s</span></span>' % (T(self.D, plain(re.sub(r'\*\*', '', c))), self.inl(c))
        if c.startswith('~'):
            return '<span lang="de">%s</span>' % self.kurz(c[1:].strip())
        return self.kurz(c)

    def kurz(self, c):
        """「M · N · O」, 「3,50 €」, 「A1–C2」 처럼 짧은 칸은 줄이 바뀌지 않게"""
        n = re.sub(r'\[\[|\]\]|\*\*|\{-\}', '', c)
        kurz = len(n) <= 13 and re.search(r'[·–\d]', n) and not re.search('[가-힣]', n) or re.fullmatch(r'\d+월 \d+일', c)
        return '<span class="nb">%s</span>' % self.inl(c) if kurz and re.search('[ –]', c) else self.inl(c)

    def dia(self, zeilen):
        """대화. 녹음은 모든 줄에 있을 때만 쓰고, 아니면 모든 줄을 기기의 음성으로 읽습니다(한 대화 안에서 목소리가 섞이지 않게)"""
        z = [[x.split(':', 1)[0]] + [y.strip() for y in x.split(':', 1)[1].split(' | ')] for x in zeilen]
        ton = [pfad(self.D, d, still=True) for _, d, _ in z]
        voll = all(ton)
        out = ''.join('<div><dt>%s</dt><dd><p lang="de">%s</p><p>%s</p></dd>%s</div>' % (esc(w), self.inl(d), self.inl(k), S.ton(t, d) if voll else S.sag(d.replace('**', ''))) for (w, d, k), t in zip(z, ton))
        return '<dl class="ns-dia mt">%s</dl>' % out

    def block(self, name, arg, zz):
        sp = [[x.strip() for x in z.split(' | ')] for z in zz]
        if name == 'kern':
            out = ''
            for r in sp:
                d, k, i, h = (r + ['', '', ''])[:4]
                kl = ' · '.join(x for x in (esc(i), '한글로 적으면 「%s」에 가까움' % esc(h) if h else '') if x)
                out += '<div class="ns-key z"><div class="ns-w">%s<p class="gross" lang="de">%s</p></div><p><small>%s%s</small></p></div>' % (T(self.D, d), self.inl(d), self.inl(k), '<br>' + kl if kl else '')
            return '<div class="ns-kern">%s</div>' % out
        if name in ('ton', 'ton1'):
            return '<ul class="ns-tl%s">%s</ul>' % (' c1' if name == 'ton1' else '', ''.join(
                '<li>%s<div><p lang="de">%s</p><p>%s</p></div></li>' % (T(self.D, r[0]), self.inl(r[0]), ' · '.join(self.inl(x) for x in r[1:] if x)) for r in sp))
        if name == 'kachel':
            out = ''
            for r in sp:
                d, k, g = (r + ['', ''])[:3]
                d, _, nm = d.partition(' @')
                d, _, pl = d.partition(' / ')
                breit = esc(d).replace('{-}', '&shy;')
                d = d.replace('{-}', '')
                p = pfad(self.D, d, nm)
                oben = '<i style="background:%s"></i>' % g if g.startswith('#') else '<b class="gr"%s>%s</b>' % ('' if re.match(r'\d', g) else ' lang="de"', esc(g)) if g else ''
                wort = re.sub(r'^(\w{5,}und)(\w{6,})$', r'\1&shy;\2', breit)             # siebenund-neunzig: 좁은 화면에서 나눌 자리
                inn = oben + '<b lang="de">%s</b>%s%s' % (wort, '<em lang="de">%s</em>' % esc(pl) if pl else '', '<span>%s</span>' % self.inl(k) if k else '')
                was, wert = ('ton', S.mp3(p)) if p else ('sag', d)
                out += '<li><button type="button" data-%s="%s" aria-label="%s 듣기">%s%s</button></li>' % (was, att(wert), att(' '.join(x for x in (d, plain(self.inl(k))) if x)), inn, S.LAUT)
            return '<ul class="ns-tg c%s">%s</ul>' % (arg or '4', out)
        if name == 'tab':
            kopf = [x.strip() for x in arg.split(' | ')] if arg else None
            rows = [[self.zelle(c) for c in r] for r in sp]
            if kopf and any(len(r) != len(kopf) for r in rows):
                raise SystemExit('%s.txt: 표의 칸 수가 머리와 다릅니다: %s' % (self.name, arg))
            t = table(kopf, rows, 'ht mt' if any('ns-ton' in c for r in rows for c in r) else 'ht')
            return t
        if name == 'dia':
            return self.dia(zz)
        if name == 'karten':
            li, akt = [], None
            for z in zz:
                if z.startswith('* '):
                    akt = dict(k=[x.strip() for x in z[2:].split(' | ')], d=[], n=[])
                    li.append(akt)
                elif z.startswith('- '):
                    akt['n'].append(z[2:])
                else:
                    akt['d'].append(z)
            out = ''
            for x in li:
                d, k, tag = (x['k'] + ['', ''])[:3]
                kopf = '<p class="d" lang="de">%s%s</p>' % (self.inl(d), '<span class="ns-lv" lang="ko">%s</span>' % esc(tag) if tag else '')
                out += '<li><div class="ns-w">%s%s</div><p class="k">%s</p>%s%s</li>' % (T(self.D, d), kopf, self.inl(k), self.dia(x['d']) if x['d'] else '', ''.join('<p class="n">%s</p>' % self.inl(n) for n in x['n']))
            return '<ul class="ns-ka">%s</ul>' % out
        if name == 'falsch':
            return wrong([(self.inl(a), self.inl(b), self.inl(c)) for a, b, c in sp])
        if name == 'go':
            t, x = [y.strip() for y in arg.split(' | ')]
            bs = ''.join(btn(self.url(z.split(' -> ')[1].strip()), esc(z.split(' -> ')[0].strip()), i > 0) for i, z in enumerate(zz))
            self.go += S.go(esc(t), self.inl(x), bs)
            return ''
        if name == 'rel':
            self.rel += [z.strip() for z in zz]
            return ''
        if name == 'kopie':
            return '<ul class="ns-cp">%s</ul><p class="ns-ok" role="status"></p>' % ''.join('<li><button type="button" data-cp="%s" aria-label="%s 복사" lang="de">%s</button></li>' % (x, x, x) for x in arg.split())
        if name == 'schreiben':
            return ('<ul class="ns-cp">%s</ul><textarea class="ns-tx" lang="de" aria-label="독일어 입력 칸" placeholder="여기에 쓰고 위의 글자 단추를 누르세요" spellcheck="false"></textarea><p class="ns-ok" role="status"></p>'
                    '<div class="ns-act"><button type="button" class="ns-btn" data-tx="kopie">전체 복사</button><button type="button" class="ns-btn is-ghost" data-tx="leer">지우기</button></div>') % ''.join(
                '<li><button type="button" data-in="%s" aria-label="%s 넣기" lang="de">%s</button></li>' % (x, x, x) for x in arg.split())
        raise SystemExit('%s.txt: 모르는 묶음 !%s' % (self.name, name))

    def teil(self, z):
        """소제목 아래의 글 → html"""
        out, i, L = '', 0, z
        while i < len(L):
            t = L[i]
            if not t.strip() or t.startswith('//'):
                i += 1
                continue
            if t.startswith('%%'):
                n, *arg = t[2:].split()
                out += BAU[n](self, *arg)
                i += 1
                continue
            m = re.match(r'!([a-z0-9]+) *(.*)$', t)
            j = i + 1
            while j < len(L) and L[j].strip():
                j += 1
            if m:
                out += self.block(m.group(1), m.group(2), [x for x in L[i + 1:j] if not x.startswith('//')])
                i = j
                continue
            if t.startswith('## '):
                out += '<h3>%s</h3>' % self.inl(t[3:])
                i += 1
                continue
            grp = L[i:j]
            if t.startswith('- '):
                out += '<ul class="ns-ul">%s</ul>' % ''.join('<li>%s</li>' % self.inl(x[2:]) for x in grp)
            elif re.match(r'\d+\. ', t):
                out += '<ol class="ns-ul">%s</ol>' % ''.join('<li>%s</li>' % self.inl(re.sub(r'^\d+\. ', '', x)) for x in grp)
            elif t.startswith('> '):
                out += '<p class="ns-tip">%s</p>' % self.inl('\n'.join(re.sub(r'^> ?', '', x) for x in grp))
            else:
                out += '<p>%s</p>' % self.inl('\n'.join(grp))
            i = j
        return out

    def body(self):
        out, n = '', 0
        for tl in re.split(r'^# ', '\n' + self.rumpf, flags=re.M):
            if not tl.strip():
                continue
            kopf, *z = tl.split('\n')
            n += 1
            m = re.match(r'(.*?)\s*\{([a-z0-9-]+)\}\s*$', kopf)
            t, i = (m.group(1), m.group(2)) if m else (kopf.strip(), 't%d' % n)
            out += sec(i, self.inl(t), self.teil(z))
        return out + self.go


# ───────────────────────── 시험 표 ─────────────────────────
W = '월화수목금토일'
NIVEAU = ['A1', 'A2', 'B1', 'B2', 'C1']


def tag(d, jahr=False):
    x = datetime.date.fromisoformat(d)
    return '%s%d월 %d일(%s)' % ('%d년 ' % x.year if jahr else '', x.month, x.day, W[x.weekday()])


def termine():
    return json.load(open(os.path.join(HAND, 'termine.json'), encoding='utf-8'))


def won(n):
    return '%s원' % num(n)


def b_stand(x):
    return '<p class="ns-tip">%s에 주한독일문화원 시험 페이지에서 확인한 내용입니다. 일정은 바뀔 수 있으니 접수하기 전에 아래 공식 페이지에서 다시 확인하세요.</p>' % tag(termine()['stand'], True)


def b_anmeldung(x):
    t = termine()
    rows = []
    for lv in NIVEAU:
        d = t['niveau'][lv]
        rows.append(['<b>%s</b>' % lv] + ['<span class="nb">%s</span><small>오전 10시, %s</small>' % (tag(a), esc(w)) for w, a in d['anmeldung']] + ['%s%s' % (won(d['preis']), '<small>한 영역 %s</small>' % won(d['modul']) if d.get('modul') else '')])
    kopf = ['레벨'] + ['접수 시작' if i == 0 else '접수 시작 %d차' % (i + 1) for i in range(len(rows[0]) - 2)] + ['응시료']
    return table(kopf, rows, 'k1 ht')


def b_tage(x, lv=''):
    t, out = termine(), ''
    for n in ([lv] if lv else NIVEAU):
        d = t['niveau'][n]
        rows = [['<b>%s</b>' % tag(r['tag']), esc(r['ort']), esc(r['art']), '읽기 · 듣기 · 쓰기만' if r.get('ohne') else '네 영역'] for r in d['termine']]
        out += ('' if lv else '<h3 id="%s">괴테 %s 시험일</h3>' % (n.lower(), n)) + table(['시험일', '장소', '방식', '볼 수 있는 영역'], rows)
    return out


def b_offiziell(x):
    return '<ul class="ns-ul">%s</ul>' % ''.join('<li><a href="%s" target="_blank" rel="noopener">괴테 %s 공식 페이지</a></li>' % (d['url'], n) for n, d in termine()['niveau'].items())


UE = {'A1': (80, 200), 'A2': (200, 350), 'B1': (350, 650), 'B2': (600, 800), 'C1': (800, 1000)}      # 괴테 인스티투트가 권하는 수업 시간(45분 교시, 처음부터의 합)


def b_dauer(x, lv):
    """처음부터 그 레벨까지 걸리는 기간"""
    a, b = [u * 45 / 60 for u in UE[lv]]
    rows = []
    for h, name in ((.5, '30분'), (1, '1시간'), (2, '2시간'), (3, '3시간')):
        m = [q / h / 30.4 for q in (a, b)]
        f = lambda v: '%d' % max(1, round(v))
        t = '%s~%s개월' % (f(m[0]), f(m[1])) if f(m[0]) != f(m[1]) else '%s개월쯤' % f(m[0])
        if not rows or rows[-1][1] != t:
            rows.append(['하루 ' + name, t])
    u = UE[lv]
    return '<p>괴테 인스티투트는 %s 시험 전에 45분 수업을 %d~%d교시 들으라고 권합니다. 시간으로는 %d~%d시간입니다. 처음 배우는 사람이 매일 공부한다고 보고 나누면 다음과 같습니다.</p>' % (lv, u[0], u[1], round(a), round(b)) + table(['공부 시간', '%s까지 걸리는 기간' % lv], rows) + \
        '<p>유럽 언어 사용자를 포함한 기준이라, 한국어 화자는 긴 쪽에 가깝게 잡는 것이 안전합니다.</p>'


def b_grammatik(x, lv):
    ps = [p for k, p in S.FIND.items() if k[0] == 'gram' and p.lv == lv]
    return '<ul class="ns-chips">%s</ul>' % ''.join('<li><a href="../%s">%s</a></li>' % (att(p.path), p.short) for p in ps)


def b_material(x, lv):
    """그 레벨의 읽기 · 듣기 · 대화 · 쓰기 자료로 가는 표"""
    lev = {'A1': 'a1-a2', 'A2': 'a1-a2'}.get(lv, lv.lower())
    voc = {'a1-a2': 'a12'}.get(lev, lev)
    rows = [['단어', '<a href="../wortschatz/%s.html">%s 필수 단어</a>' % (lev, 'A1 · A2' if voc == 'a12' else lv), '<a href="%svokalab/pdf/vokalab-%s-exam.pdf">시험용 단어장 PDF</a>' % (S.UP, voc)]]
    for k, name, app, unit in (('hoertexte', '듣기', 'hoertraining', '듣기 훈련'), ('lesetexte', '읽기', 'lesetraining', '독해 훈련'), ('dialoge', '말하기', 'sprechtraining', '말하기 훈련'), ('schreiben', '쓰기', 'schreibtraining', '쓰기 훈련')):
        ps = [p for c in B.CATS if c['id'] == k for p in c['pages'] if p.lv == lv]
        if not ps:                                               # --only 로 일부만 만들 때
            continue
        rows.append([name, '<a href="../%s">%s</a><small>%s 자료 %d편 가운데 첫 편</small>' % (att(ps[0].path), ps[0].short, lv, len(ps)), '<a href="%s%s/#/%s">%s</a>' % (S.UP, app, lv.lower(), unit)])
    return table(['영역', '바로 볼 자료', '연습'], rows, 'k1 ht')


MT = [  # (시험, 레벨, 회차 수, 문제지 주소의 앞부분(회차 번호 앞), 목록 페이지)
    ('괴테 A2', 'A2', 10, 'https://sophiadeutschakademie.github.io/SODA-Goethe/goethe-a2/Goethe A2 Modelltest ', 'https://sophiadeutschakademie.github.io/SODA-Goethe/goethe-a2/'),
    ('telc A2', 'A2', 5, 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-a2/telc A2 Modelltest ', 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-a2/'),
    ('괴테 B1', 'B1', 20, 'https://sophiadeutschakademie.github.io/SODA-Goethe/goethe-b1/Goethe B1 Modelltest ', 'https://sophiadeutschakademie.github.io/SODA-Goethe/goethe-b1/'),
    ('telc B1', 'B1', 10, 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-b1/telc B1 Modelltest ', 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-b1/'),
    ('DTZ', 'B1', 5, '^dtz/DTZ Modelltest ', '^dtz/'),
    ('괴테 B2', 'B2', 12, 'https://sophiadeutschakademie.github.io/SODA-Goethe/goethe-b2/Goethe B2 Modelltest ', 'https://sophiadeutschakademie.github.io/SODA-Goethe/goethe-b2/'),
    ('telc B2', 'B2', 12, 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-b2/telc B2 Modelltest ', 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-b2/'),
    ('telc C1 Hochschule', 'C1', 20, 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-c1-hs/telc C1 HS Modelltest ', 'https://sophiadeutschakademie.github.io/SODA-TELC/telc-c1-hs/'),
]


def b_modelltests(x, lv):
    """회차마다의 문제지 PDF"""
    out = ''
    for name, n, k, pdf, seite in MT:
        if n != lv:
            continue
        f = lambda u: S.UP + u[1:] if u.startswith('^') else u
        q = lambda i: f(pdf + '%d.pdf' % i).replace(' ', '%20')
        out += '<h3>%s 모의고사 %d회</h3><ul class="ns-chips">%s</ul><p class="ns-more"><a href="%s">%s %s 열기</a></p>' % (
            name, k, ''.join('<li><a href="%s">%d회 PDF</a></li>' % (att(q(i)), i) for i in range(1, k + 1)), f(seite), name, '듣기 음원' if name == 'DTZ' else '음원과 해설, 디지털 시험')      # DTZ 는 종이 시험만 있음
    return out


def b_zahlen(x, a, b):
    """숫자 칸: a부터 b까지"""
    zz = []
    for n in range(int(a), int(b) + 1):
        zz.append('%s |  | %d' % (zahl(n), n))
    return x.block('kachel', '4', zz)


EINS = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
ZEHN = [None, None, 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']


def zahl(n):
    if n < 20:
        return EINS[n]
    if n == 100:
        return 'hundert'
    z, e = divmod(n, 10)
    return ZEHN[z] if not e else ('ein' if e == 1 else EINS[e]) + 'und' + ZEHN[z]


BAU = dict(stand=b_stand, anmeldung=b_anmeldung, tage=b_tage, offiziell=b_offiziell, dauer=b_dauer, grammatik=b_grammatik, material=b_material, modelltests=b_modelltests, zahlen=b_zahlen)


# ───────────────────────── 묶음 ─────────────────────────
def bauen(D, g):
    c = cat(g['id'], g['ko'], g['de'], g['h1'], g['sub'], g['app'], g['desc'], g['lead'], g['go'])
    da = {f[:-4] for f in os.listdir(os.path.join(HAND, g['id'])) if f.endswith('.txt')}
    soll = [n for _, ns in g['teile'] for n in ns]
    if da != set(soll):
        raise SystemExit('hand/%s: GRUPPEN 과 파일이 다릅니다: %s' % (g['id'], sorted(da ^ set(soll))))
    for name, ns in g['teile']:
        for n in ns:
            t = Text(D, os.path.join(HAND, g['id'], n + '.txt'))
            k, body = t.k, t.body()
            if len(k['desc']) > 160:
                raise SystemExit('%s.txt: 설명(desc)이 160자를 넘습니다(%d)' % (n, len(k['desc'])))
            p = page(c, n, k['titel'], k.get('zusatz', ''), k['app'], k['desc'], body, eyebrow=esc(k.get('zeile', '')), lead='<p>%s</p>' % t.inl(k['lead']), toc=toc_of(body),
                     group=name, lv=k.get('lv', ''), short=esc(k.get('kurz') or k['titel']), note='<span%s>%s</span>' % (' lang="de"' if re.search(r'[A-Za-zÄÖÜäöüß]', k.get('notiz', '')) else '', esc(k['notiz'])) if k.get('notiz') else '')
            RELS[p.path] = t.rel
            S.FIND['hand', n] = p
    c['top'] = [S.FIND['hand', n] for n in g['top']]


def grundlagen(D, files):
    bauen(D, GRUPPEN[0])


def auf_deutsch(D, files):
    bauen(D, GRUPPEN[1])


def pruefungen(D, files):
    bauen(D, GRUPPEN[2])


def wege_pruefen():
    """글에 적은 링크가 있는 페이지를 가리키는지"""
    da = {p.path for p in B.PAGES} | {c['id'] + '/' for c in B.CATS}
    faul = []
    for n, u in WEGE:
        u0 = u.split('#')[0].split('?')[0]
        if u.startswith(('http', '#')) or not u0:
            continue
        if u0.startswith('^'):
            z = os.path.join(B.ROOT, u0[1:])
            if not (os.path.exists(z) or os.path.exists(os.path.join(z, 'index.html')) or u0[1:].startswith('nachschlagen/')):
                faul.append((n, u))
        elif u0 not in da:
            faul.append((n, u))
    if faul:
        raise SystemExit('없는 주소: ' + ', '.join('%s → %s' % x for x in faul))
