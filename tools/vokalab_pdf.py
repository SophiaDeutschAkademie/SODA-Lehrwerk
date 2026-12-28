#!/usr/bin/env python3
"""Vokalab 암기용 PDF 만들기.

    python3 tools/vokalab_pdf.py              # 모두 (vokalab/pdf/, 레벨 4개 × 2 + 분야 8개 + 결합 표현 8개)
    python3 tools/vokalab_pdf.py b1           # B1 전체·시험용
    python3 tools/vokalab_pdf.py b1 --exam    # B1 시험용만
    python3 tools/vokalab_pdf.py --stats      # 예문 굵은 글씨 표시 비율만 출력

vokalab/data/words.js 를 읽어 「하루 한 쪽」 모양의 A4 PDF를 만든다.
첫 쪽(쓰는 법·기호·차례) → 단어 쪽(한 쪽에 10단어, 70단어마다 확인 쪽) → 찾아보기(ABC순) 순서다.
단어 쪽은 가운데 접는 선을 기준으로 왼쪽이 독일어(단어·예문), 오른쪽이 뜻·해석과 독일어를 쓰는 자리다.
모든 줄의 높이가 같고, 내용이 길면 그 칸의 글자만 줄여서 맞춘다.
결합 표현(동사와 전치사 vpa·vpb1·vpb2·vpc, 명사와 동사 nva·nvb1·nvb2·nvc)도 같은 모양이다. 「= 비슷한 말」 자리에
동사와 전치사는 의문사를, 명사와 동사는 바꿔 쓰는 말을 적고, 명사와 동사의 찾아보기는 명사로 줄을 세운다.

필요한 것: Chrome 또는 Chromium(환경 변수 CHROME 으로 경로 지정 가능),
글꼴 Inter·Lora(시스템에 설치), Pretendard(저장소 assets/).
있으면 쓰는 것: fontTools 와 node(글꼴을 고정 TrueType 으로 바꿔 파일을 1/3로 줄인다),
pikepdf 또는 pypdf(다시 압축하고 문서 정보를 넣는다).
단어 자료가 같으면 만들어지는 파일도 같다(만든 시각을 넣지 않는다).
"""
import argparse
import hashlib
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'vokalab', 'data', 'words.js')
OUT = os.path.join(ROOT, 'vokalab', 'pdf')
esc = html.escape


# ---------------------------------------------------------------- 자료 읽기
def load():
    s = open(DATA, encoding='utf-8').read()
    D = json.loads(s[s.index('{'):s.rindex('}') + 1])
    for L in D['levels']:
        learn(L['words'])
    return D


def split_ko(ko):
    m = re.search(r'\s*·\s*\[([^\]]+)\]\s*$', ko)
    return (ko[:m.start()].strip(), m.group(1)) if m else (ko.strip(), '')


def kombi(w):
    """결합 표현의 낱말이면 'v'(동사와 전치사)나 'n'(명사와 동사), 다른 단어장의 낱말이면 빈 글"""
    return 'v' if 'wo' in w else 'n' if 'hl' in w else ''


# ---------------------------------------------------------------- 제시 단어
ART = {'der': 'm', 'die': 'f', 'das': 'n'}
ART_RE = re.compile(r'^((?:der|die|das)(?:/(?:der|die|das))+(?= [A-ZÄÖÜ])|der|die|das) (.+)$')


def variants(de):
    """' / ' 로 이어진 표기를 줄로 나눈다(남성형 / 여성형, 낱말 / 낱말)."""
    ps = de.split(' / ')
    if len(ps) > 1 and all(not re.search(r'[ +]', p.strip()) for p in ps):
        return ps
    out = [ps[0]]
    for p in ps[1:]:
        if ART_RE.match(p):
            out.append(p)
        else:
            out[-1] += ' / ' + p
    return out


def soften(s):
    """이미 esc 한 문자열에서 보조 표기를 옅게."""
    s = re.sub(r'(\s\+\s[A-Za-z/]+)', r'<span class="s">\1</span>', s)
    s = re.sub(r'(\([^)]*\))', r'<span class="s">\1</span>', s)
    s = s.replace('|', '<span class="bar">|</span>')
    s = re.sub(r' (↔|/|…) ', r' <span class="s">\1</span> ', s)
    return s.replace('⸚', '<span class="um">-</span>')


def line_html(p):
    if ' ↔ ' in p:                                        # die Vollzeit ↔ die Teilzeit
        return ' <span class="s">↔</span> '.join(line_html(x) for x in p.split(' ↔ '))
    m = ART_RE.match(p)
    if not m:
        return soften(esc(p))
    arts, rest = m.group(1), m.group(2)
    a = '<span class="s">/</span>'.join('<u class="g%s">%s</u>' % (ART[x], x) for x in arts.split('/'))
    k = rest.find(', ')
    noun, tail = (rest, '') if k < 0 else (rest[:k], rest[k:])
    return a + ' ' + soften(esc(noun)) + ('<span class="s">%s</span>' % soften(esc(tail)).replace(
        '<span class="s">', '<span>') if tail else '')


PAIR = re.compile(r'^der ([^/]+?)(, [^/]*)? / die ([^/]+?)(, [^/]*)?$')


def pair(de):
    """남녀 짝 → (남성형, 여성형), 짝이 아니면 None. 여성형이 남성형에 -in만 붙인 꼴이면 「die -in, -nen」으로 줄이고,
    글자가 바뀌면(der Arzt – die Ärztin, der Kollege – die Kollegin) 다 적는다. 두 꼴이 같으면 「der/die Reisende, -n」 하나로 적는다."""
    m = PAIR.match(de)
    if not m:
        return None
    x, a, y, b = m.group(1), m.group(2) or '', m.group(3), m.group(4) or ''
    if (x, a) == (y, b):
        return 'der/die ' + x + a, ''
    return 'der ' + x + a, 'die ' + ('-in' if y == x + 'in' and b == ', -nen' else y) + b


def head_html(de):
    p = pair(de)
    if p:                                                 # 여성형은 남성형 옆에 작은 글씨로
        return '<div class="l">%s%s</div>' % (line_html(p[0]), '<span class="fm">%s</span>' % line_html(p[1]) if p[1] else '')
    return ''.join('<div class="l">%s</div>' % line_html(p) for p in variants(de))


# ---------------------------------------------------------------- 예문에서 제시 단어 찾기
WORD = re.compile(r"[A-Za-zÄÖÜäöüßéèêáàâçñóôíîúû]+(?:-[A-Za-zÄÖÜäöüß]+)*")
STOP = set('''der die das den dem des ein eine einen einem einer eines und oder aber denn doch nicht kein keine
ich du er sie es wir ihr mich dich sich uns euch mir dir ihm ihn ihnen in im an am auf aus bei mit nach von vom zu
zum zur um für durch über unter vor hinter neben zwischen ohne gegen bis seit als wie so auch nur noch schon sehr
mehr hier da dort ist sind war hat haben wird werden kann muss will soll man was wer wo wann warum dass ob wenn weil
etwas jemand jemanden jemandem sein'''.split())
CONTR = {'an': ['am', 'ans'], 'in': ['im', 'ins'], 'zu': ['zum', 'zur'], 'von': ['vom'], 'bei': ['beim'],
         'auf': ['aufs'], 'für': ['fürs'], 'um': ['ums'], 'über': ['übers'], 'durch': ['durchs'],
         'vor': ['vors', 'vorm'], 'unter': ['unters', 'unterm'], 'hinter': ['hinters', 'hinterm']}
PREPS = set('an auf aus bei für gegen in mit nach über um unter von vor zu durch ohne zwischen wegen'.split())
INSEP = ('be', 'ge', 'er', 'ver', 'zer', 'ent', 'emp', 'miss', 'über', 'unter', 'um', 'durch', 'wider', 'voll',
         'hinter', 'wieder')
IRR = {k: set(v.split()) for k, v in {
    'sein': 'bin bist ist sind seid war warst waren wart gewesen sei seien wäre wären wärst',
    'haben': 'habe hast hat habt hatte hattest hatten hattet gehabt hätte hätten hättest',
    'werden': 'werde wirst wird werdet wurde wurdest wurden wurdet geworden worden würde würden würdest',
    'können': 'kann kannst könnt konnte konnten konntest gekonnt könnte könnten könntest',
    'müssen': 'muss musst müsst musste mussten musstest gemusst müsste müssten',
    'dürfen': 'darf darfst dürft durfte durften gedurft dürfte dürften',
    'wollen': 'will willst wollt wollte wollten gewollt',
    'sollen': 'soll sollst sollt sollte sollten gesollt',
    'mögen': 'mag magst mögt mochte mochten gemocht möchte möchten möchtest',
    'wissen': 'weiß weißt wisst wusste wussten gewusst wüsste wüssten',
    'gehen': 'gehe gehst geht ging gingen gingst gegangen gehend',
    'stehen': 'stehe stehst steht stand standen standst gestanden stünde stehend',
    'tun': 'tue tust tut tat taten getan täte',
    'sehen': 'sehe siehst sieht seht sah sahen sahst gesehen sähe sieh',
    'geben': 'gebe gibst gibt gebt gab gaben gabst gegeben gäbe gib',
    'essen': 'esse isst esst aß aßen gegessen iss',
    'fressen': 'frisst fraß fraßen gefressen',
    'messen': 'misst maß maßen gemessen',
    'sitzen': 'sitze sitzt saß saßen gesessen',
    'bringen': 'bringe bringst bringt brachte brachten gebracht brächte',
    'denken': 'denke denkst denkt dachte dachten gedacht dächte',
    'ziehen': 'ziehe ziehst zieht zog zogen gezogen zöge',
    'liegen': 'liege liegst liegt lag lagen gelegen läge',
    'bitten': 'bitte bittest bittet bat baten gebeten',
    'leiden': 'leide leidest leidet litt litten gelitten',
    'schneiden': 'schnitt schnitten geschnitten',
    'reiten': 'ritt ritten geritten', 'streiten': 'stritt stritten gestritten',
    'greifen': 'griff griffen gegriffen', 'pfeifen': 'pfiff pfiffen gepfiffen',
    'treten': 'trete trittst tritt trat traten getreten',
    'bieten': 'bot boten geboten', 'heben': 'hob hoben gehoben',
    'laufen': 'läufst läuft lief liefen gelaufen', 'rufen': 'rief riefen gerufen',
    'lesen': 'liest las lasen gelesen lies', 'leihen': 'lieh liehen geliehen',
    'kennen': 'kannte kannten gekannt', 'nennen': 'nannte nannten genannt',
    'brennen': 'brannte brannten gebrannt', 'rennen': 'rannte rannten gerannt',
    'senden': 'sandte sandten gesandt', 'wenden': 'wandte wandten gewandt',
    'gessen': 'gisst gaß gaßen gessen',          # vergessen
    'ginnen': 'gann gannen gonnen',              # beginnen
    'winnen': 'wann wannen wonnen',              # gewinnen
    'lieren': 'lor loren loren',                 # verlieren
    'fehlen': 'fiehlt fahl fahlen fohlen',       # empfehlen, befehlen
}.items()}
AUX = set().union(*(IRR[k] for k in ('sein', 'haben', 'werden', 'können', 'müssen', 'dürfen', 'wollen', 'sollen',
                                     'mögen', 'wissen')))
IRR_ADJ = {'hoch': 'hoh höher höchst', 'gut': 'besser best', 'viel': 'mehr meist', 'gern': 'lieber liebst',
           'gerne': 'lieber liebst', 'nah': 'näher nächst', 'groß': 'größer größt'}
END_V = ['test', 'tet', 'ten', 'est', 'end', 'et', 'en', 'st', 'te', 't', 'e', 'n', '']
END_A = ['erem', 'eren', 'erer', 'eres', 'ere', 'em', 'en', 'er', 'es', 'e', '']
ADJ_TAIL = re.compile(r'(e[rsnm]?|er(e[rsnm]?)?|e?st(e[rsnm]?)?)?$')


def norm(t):
    return t.lower().replace('ß', 'ss')


def deuml(t):
    return t.replace('ä', 'a').replace('ö', 'o').replace('ü', 'u')


def skel(t):
    t = re.sub(r'(?<=[aeiouyäöü])h', '', norm(t))
    t = re.sub(r'[aeiouyäöü]', '', t)
    return re.sub(r'(.)\1+', r'\1', t)


def umlaut(s):
    for i in range(len(s) - 1, -1, -1):
        c = s[i]
        if c in 'aouAOU':
            if c in 'uU' and i > 0 and s[i - 1] in 'aA':
                i -= 1
                c = s[i]
            return s[:i] + {'a': 'ä', 'o': 'ö', 'u': 'ü', 'A': 'Ä', 'O': 'Ö', 'U': 'Ü'}[c] + s[i + 1:]
    return s


def noun_forms(noun, tail):
    n = noun
    f = {n, n + 's', n + 'es', n + 'n', n + 'en', n + 'e', n + 'ns', n + 'r', n + 'm'}
    for t in re.split(r'\s*/\s*', (tail or '').lstrip(', ')):
        t = re.sub(r'\s*\(.*\)\s*$', '', t).strip()
        if not t:
            continue
        p = umlaut(n) + t[1:] if t[0] == '⸚' else n + t[1:] if t[0] == '-' else t
        f |= {p, p + 'n', p + 's'}
    return {x.lower() for x in f}


def irr_forms(base):
    if base in IRR:
        return IRR[base] | {base}
    for q in INSEP:
        if base.startswith(q) and base[len(q):] in IRR:
            fs = IRR[base[len(q):]]
            return {q + x for x in fs} | {q + x[2:] for x in fs if x.startswith('ge')} | {base}
    return None


def verb_match(tok, inf, prefix=''):
    """0 아님, 1 자음 뼈대만 같음(강변화 동사의 짐작: fahren → fuhr), 2 어간이 같음"""
    t, base = tok.lower(), inf.lower()
    irr = irr_forms(base)
    if t in STOP and t != base and not (irr and t in irr):
        return 0
    guess = 0
    cands = [t]
    if prefix:
        p = prefix.lower()
        if t.startswith(p) and len(t) > len(p) + 2:
            cands.append(t[len(p):])
            if t[len(p):].startswith('zu'):
                cands.append(t[len(p) + 2:])
    stem = norm(re.sub(r'(en|n)$', '', base))
    sk = skel(stem)
    for c in cands:
        if c == base:
            return 2
        vs = [c]
        if c.startswith('ge') and not base.startswith('ge') and len(c) > 4:
            vs.append(c[2:])
        for v in vs:
            for a in END_A:
                if a and not v.endswith(a):
                    continue
                v2 = v[:len(v) - len(a)] if a else v
                if irr and (v2 in irr or v in irr):
                    return 2
                v2 = norm(v2)
                for e in END_V:
                    if e and not v2.endswith(e):
                        continue
                    s = v2[:len(v2) - len(e)] if e else v2
                    if len(s) < 2:
                        continue
                    if s == stem:
                        return 2
                    if not irr and t not in AUX and len(sk) >= 2 and s[0] == stem[0] and skel(s) == sk \
                            and abs(len(s) - len(stem)) <= 2:
                        guess = 1
    return guess


def adj_match(tok, lemma):
    t, l = tok.lower(), lemma.lower()
    if t == l:
        return True
    if len(l) < 3:
        return False
    for x in IRR_ADJ.get(l, '').split():
        if t.startswith(x) and ADJ_TAIL.fullmatch(t[len(x):]):
            return True
    a, b = deuml(norm(t)), deuml(norm(l))
    if a.startswith(b) and ADJ_TAIL.fullmatch(a[len(b):]):
        return True
    if b[-2:] in ('el', 'er', 'en') and len(b) > 4:
        c = b[:-2] + b[-1]
        if a.startswith(c) and ADJ_TAIL.fullmatch(a[len(c):]):
            return True
    if b.endswith('e') and a.startswith(b[:-1]) and ADJ_TAIL.fullmatch(a[len(b) - 1:]):
        return True
    return a.startswith(b + b[-1]) and ADJ_TAIL.fullmatch(a[len(b) + 1:]) is not None


def plain_match(tok, lemma):
    t, l = tok.lower(), lemma.lower()
    if t == l:
        return True
    if len(l) >= 5 and l.endswith('er') and t.startswith(l[:-2]) and re.fullmatch(r'e[rsnm]?', t[len(l) - 2:]):
        return True                                       # dieser → diese, diesen
    return len(l) >= 4 and t.startswith(l) and re.fullmatch(r'(e[rsnm]?|s|n)', t[len(l):]) is not None


def clean(de):
    s = re.sub(r'\([^)]*\)', ' ', de)
    s = re.sub(r'\s\+\s[A-Za-z/]+', ' ', s)
    s = re.sub(r'\b(etw|jdn|jdm|jds|jmdn|jmdm)\.', ' ', s)
    return re.sub(r'[!?.…]', ' ', s)


def spans(de, pos, ex):
    """예문에서 굵게 할 구간 [(시작, 끝)]."""
    toks = [(m.start(), m.end(), m.group(0)) for m in WORD.finditer(ex)]
    hit = set()

    def phrase(words):
        """낱말 묶음이 예문에 그대로 이어져 나오면 표시."""
        n = len(words)
        for i in range(len(toks) - n + 1):
            if all(toks[i + k][2].lower() == words[k].lower() for k in range(n)):
                hit.update(range(i, i + n))
                return True
        return False

    def prep(p, after=0):
        forms = [p] + CONTR.get(p, [])
        v = p[0] in 'aeiouäöü'
        forms += ['da' + ('r' if v else '') + p, 'wo' + ('r' if v else '') + p]
        order = [i for i in range(len(toks)) if i >= after] + [i for i in range(len(toks)) if i < after]
        for i in order:
            if toks[i][2].lower() in forms:
                hit.add(i)
                return

    def verb(word):
        prefix, inf = word.split('|') if '|' in word else ('', word)
        how = [verb_match(t[2], inf, prefix) for t in toks]
        found = [i for i, h in enumerate(how) if h == 2] or [i for i, h in enumerate(how) if h]
        if found and prefix:
            joined = [i for i in found if toks[i][2].lower().startswith(prefix.lower())]
            apart = [i for i in found if i not in joined]
            later = [i for i, t in enumerate(toks) if apart and i > apart[0] and t[2].lower() == prefix.lower()]
            if joined and not later:                      # Wir gehen ins Kino. Willst du mitgehen? → mitgehen 만
                found = joined
            elif later:                                   # prägte sich … aus
                found = apart + [later[-1]]
        hit.update(found)
        return found

    part = []                                             # 낱말 일부만 굵게 (합성어 안의 제시 단어)

    def noun(word, tail, lead=()):
        forms = noun_forms(word, tail)
        heads = [i for i, t in enumerate(toks) if t[2].lower() in forms]
        for i in heads:
            hit.add(i)
            for k, w in enumerate(reversed(lead), 1):     # die halbe Stunde
                if i - k >= 0 and adj_match(toks[i - k][2], w):
                    hit.add(i - k)
        if not heads and len(word) >= 3:                  # Lieblingsfarbe, Kfz-Werkstatt
            lw = word.lower()
            for i, t in enumerate(toks):
                tl = t[2].lower()
                fs = sorted((f for f in forms if tl.endswith(f) and len(tl) > len(f)), key=len)
                if fs and len(word) >= 4:
                    part.append((t[1] - len(fs[-1]), t[1]))
                elif tl.startswith(lw) and len(tl) > len(lw) and (t[2][0].isupper() or '-' in t[2]):
                    part.append((t[0], t[0] + len(lw)))
        return heads

    def phrase_words(ws, isverb):
        if phrase([w.replace('|', '') for w in ws]):
            return
        first = None
        vi = None
        j = len(ws) - 1
        while j > 0 and ws[j].lower() in PREPS:           # reagieren auf → 동사는 reagieren
            j -= 1
        if '|' in ws[j] or (isverb and ws[j][0].islower() and re.search(r'(en|ln|rn|tun|sein)$', ws[j])
                            and ws[j] not in PREPS):
            vi = j
        for k, w in enumerate(ws):
            if k == vi or '|' in w:
                f = verb(w)
                if f and first is None:
                    first = f[0]
        for n in range(len(ws), 1, -1):                   # 이어진 묶음
            for i in range(len(ws) - n + 1):
                phrase([w.replace('|', '') for w in ws[i:i + n]])
        for k, w in enumerate(ws):
            lw = w.lower()
            if k == vi or '|' in w or lw in STOP or lw in PREPS:
                continue
            if w[0].isupper():
                noun(w, '')
            else:
                found = [i for i, t in enumerate(toks) if adj_match(t[2], w)]
                hit.update(found)
                if not found and isverb and re.search(r'(en|ln|rn)$', w):
                    verb(w)
        if vi is not None and ws[vi].lower() in ('sein', 'haben', 'werden'):
            vs = [i for i in hit if verb_match(toks[i][2], ws[vi])]
            rest = [i for i in hit if i not in vs]
            if len(vs) > 1 and rest:
                keep = min(vs, key=lambda i: min(abs(i - r) for r in rest))
                hit.difference_update(v for v in vs if v != keep)
        if hit:
            for w in ws:
                if w.lower() in PREPS or (w.lower() in STOP and len(ws) <= 3):
                    if not any(toks[i][2].lower() == w.lower() for i in hit):
                        prep(w.lower(), first or 0)

    for var in de.split(' / '):
        m = ART_RE.match(var)
        isverb = pos.startswith('동사') or pos.startswith('숙어')
        if m:
            rest = m.group(2)
            k = rest.find(', ')
            nn, tail = (rest, '') if k < 0 else (rest[:k], rest[k:])
            nn = re.sub(r'\s*\([^)]*\)', '', nn).strip()
            ws = nn.split()
            if not ws:
                continue
            if len(ws) > 1 and not tail and (ws[-1][0].islower() or '|' in ws[-1]):
                phrase_words(ws, True)                    # die Meinung vertreten, das Handy auf|laden
            else:
                noun(ws[-1], tail, ws[:-1])
            continue
        ws = clean(var.replace('↔', ' ')).split()
        ws = [w.strip(',') for w in ws if w.lower() != 'sich' and WORD.search(w)]
        if not ws:
            continue
        if len(ws) == 1:
            w = ws[0]
            if w.endswith('-') or w.startswith('-'):      # Speise-, -speise, erst-
                st = w.strip('-').lower()
                for i, t in enumerate(toks):
                    tl = t[2].lower()
                    if len(st) < 3 or len(tl) <= len(st):
                        continue
                    if w.endswith('-') and tl.startswith(st):
                        if ADJ_TAIL.fullmatch(tl[len(st):]):
                            hit.add(i)
                        else:
                            part.append((t[0], t[0] + len(st)))
                    elif w.startswith('-') and tl.endswith(st):
                        part.append((t[1] - len(st), t[1]))
            elif pos.startswith('동사') or '|' in w:
                verb(w)
            elif pos.startswith('형용사') or pos.startswith('부사'):
                hit.update(i for i, t in enumerate(toks) if adj_match(t[2], w))
            elif w.lower() in PREPS:
                fs = [w.lower()] + CONTR.get(w.lower(), [])
                hit.update(i for i, t in enumerate(toks) if t[2].lower() in fs)
            else:
                hit.update(i for i, t in enumerate(toks) if plain_match(t[2], w))
            continue
        if ',' in var and not pos.startswith('동사') and '+' not in var:
            for w in ws:                                  # dein, deine / nächster, nächste, nächstes
                hit.update(i for i, t in enumerate(toks) if plain_match(t[2], w) or adj_match(t[2], w))
            continue
        phrase_words(ws, isverb)
    out = []
    for a, b in sorted([(toks[i][0], toks[i][1]) for i in hit] + (part if not hit else [])):
        if out and a < out[-1][1]:
            continue
        if out and ex[out[-1][1]:a] == ' ':
            out[-1] = (out[-1][0], b)
        else:
            out.append((a, b))
    return out


KNOWN = set()                                             # 단어장에 있는 낱말(소문자, 명사는 복수형도). load() 가 채운다
LINK = ('', 's', 'es', 'n', 'en', 'e', 'er', 'ens')       # 합성어를 잇는 글자
TAIL = set('schaft schaften keit keiten heit heiten losigkeit würdigkeit würdigkeiten verzeichnis einsteiger'.split())
PARTS = ('an', 'ab', 'auf', 'aus', 'bei', 'ein', 'mit', 'nach', 'um', 'vor', 'zu')
# 우연히 낱말과 글자가 같은 어미(therapeu·tische, positio·nieren, Mitarbeit·enden)
FALSE = set('tisch tische tischen tischer tisches nieren rasieren reibung enden ende endes teig ernte innen reise eren'.split())


def learn(words):
    for w in words:
        for p in re.split(r' / | ↔ ', w['de']):
            m = ART_RE.match(p)
            if m:
                rest = m.group(2)
                k = rest.find(', ')
                n, tail = (rest, '') if k < 0 else (rest[:k], rest[k:])
                n = re.sub(r'\s*\([^)]*\)', '', n).strip()
                if WORD.fullmatch(n):
                    KNOWN.update(noun_forms(n, tail))
            else:
                p = clean(p).replace('|', '').replace('sich ', '').strip()
                if WORD.fullmatch(p):
                    KNOWN.add(p.lower())


def seams(word, prefix=''):
    """긴 낱말을 나눌 수 있는 자리. 합성어의 이음매(Gesundheits·versorgung)와 분리 동사의 앞부분 뒤(zusammen·gestoßen)만 찾는다."""
    w = word.lower()
    if prefix and w.startswith(prefix.lower()) and len(w) - len(prefix) >= 4:
        return [len(prefix)]
    if '-' in w:
        return []

    def is_right(t):
        if t in FALSE:
            return False
        if t in KNOWN or t in TAIL or any(t.startswith(x) and len(t) > len(x) + 4 and t[len(x):] in KNOWN for x in PARTS):
            return True
        return any(t.endswith(e) and len(t) > len(e) + 5 and t[:-len(e)] in KNOWN for e in END_A if e)

    def is_left(t):
        return t + 'e' in KNOWN or any(t.endswith(x) and len(t) - len(x) >= 3 and t[:len(t) - len(x)] in KNOWN for x in LINK)
    ps = [p for p in range(3, len(w) - 3) if is_right(w[p:]) and is_left(w[:p])]
    if ps:                                                # 양쪽 길이가 비슷한 자리, 같으면 뒤쪽 자리
        return [max(ps, key=lambda p: (min(p, len(w) - p), p))]
    # 앞부분을 모르면 뒷부분만 보되, 모음으로 시작하는 것은 우연일 수 있어 뺀다(unentb·ehrlich)
    ps = [p for p in range(4, len(w) - 5) if w[p:] in KNOWN and w[p:] not in FALSE and w[p] not in 'aeiouäöü']
    return ps[:1]


def spans_of(w):
    """낱말 하나의 예문에서 굵게 할 구간. 명사와 동사(결합 표현)는 자료의 hl(동사, 명사)에 적힌 말을 그대로 쓴다."""
    ex = w.get('ex', '')
    if kombi(w) != 'n':
        return spans(w['de'], split_ko(w['ko'])[1], ex)
    out, left = [], [x for xs in w['hl'] for x in xs]
    for m in re.finditer(r'\S+', ex):
        t = re.sub(r'^[„“"]+|[.,!?:;"„“]+$', '', m.group(0))
        if t in left:
            left.remove(t)
            a = m.start() + m.group(0).index(t)
            if out and ex[out[-1][1]:a] == ' ':
                out[-1] = (out[-1][0], a + len(t))
            else:
                out.append((a, a + len(t)))
    return out


def bold(text, de):
    """굵게 표시할 제시 단어. 열두 글자가 넘는 낱말에는 이음매에 보이지 않는 나눌 자리(U+00AD)를 넣어 둔다."""
    m = re.search(r'(\w+)\|', de)

    def one(t):
        w = t.group(0)
        for p in reversed(seams(w, m.group(1) if m else '') if len(w) >= 12 or (m and len(w) >= 10) else []):
            w = w[:p] + '\u00ad' + w[p:]
        return w
    return '<b>' + esc(WORD.sub(one, text)) + '</b>'


def ex_html(w):
    out, p, ex = [], 0, w.get('ex', '')
    for a, b in spans_of(w):
        out.append(esc(ex[p:a]) + bold(ex[a:b], w['de']))
        p = b
    return ''.join(out) + esc(ex[p:])


# ---------------------------------------------------------------- HTML
# 치수: A4(595.28 × 841.89pt), 바깥 여백 12mm, 접는 선 105mm.
# 접는 선을 가운데 두고 왼쪽과 오른쪽의 글 칸 폭이 같다(252pt). 번호는 첫 줄의 오른쪽 끝에, 복습 동그라미는 바깥 여백에 둔다.
# 한 쪽에 10줄이고 줄 높이는 72.66pt 다.
CSS = r'''
@page{size:A4;margin:0}
*{box-sizing:border-box}
/* Pretendard 조각에는 ä·ö·„ 가 없어 그 글자는 Inter 가 맡는다(두 글꼴의 로마자는 모양이 같다) */
:root{--kr:VPretendard,VInter,'Pretendard Variable',Pretendard,'Noto Sans CJK KR',sans-serif;
  --la:VInter,Inter,VPretendard,'Pretendard Variable',Pretendard,'Noto Sans CJK KR',sans-serif}
html,body{margin:0;padding:0}
body{font-family:var(--la);color:#1f2e4a;font-size:9pt;
  -webkit-print-color-adjust:exact;print-color-adjust:exact}
a{color:inherit;text-decoration:none}
.pg{position:relative;width:210mm;height:297mm;overflow:hidden;page-break-after:always}
.pg:last-child{page-break-after:auto}
/* 쪽 머리 */
.hd{position:absolute;left:12mm;right:12mm;top:0;height:52pt;padding-top:25pt;border-bottom:1pt solid #384568;
  display:flex;align-items:center}
.hd img{height:16.5pt;width:auto;margin-right:6.4pt}
.br{font-weight:700;font-size:10.7pt;color:#374567;letter-spacing:-.005em}
.pill{margin-left:8pt;border:.9pt solid #374567;border-radius:9pt;font-weight:600;font-size:7.9pt;color:#374567;
  padding:0 6.6pt;height:13.1pt;line-height:11.3pt;white-space:nowrap}
.pill.x{background:#374567;color:#fff;margin-left:4.5pt;font-family:var(--kr)}
.hd .dt{position:absolute;left:275.22pt;bottom:8.6pt;font-family:var(--kr);font-size:8.2pt;color:#5e6e83;line-height:1}
.hd .dt i{display:inline-block;width:21pt;height:8pt;margin:0 2pt 0 5pt;border-bottom:.6pt solid #8b97a8;vertical-align:-1.4pt}
.hd .rg{margin-left:auto;font-weight:600;font-size:10.5pt;color:#1f2e4a;white-space:nowrap}
.hd .rg span{font-family:var(--kr);font-weight:600;margin-right:3pt}
.sh{position:absolute;left:12mm;right:12mm;top:52pt;height:22pt;border-bottom:.65pt solid #b4becd;
  font-family:var(--kr);font-size:7.2pt;color:#8b97a8}
.sh b{font-weight:600;color:#5e6e83}
.sh .c{position:absolute;bottom:5.4pt;line-height:1}
.sh .c1{left:0}
.sh .c2{left:275.22pt}
/* 복습할 날: 1일 · 3일 · 7일 뒤의 날짜를 적는 자리 */
.sh .rv{position:absolute;right:0;bottom:4.4pt;display:flex;align-items:flex-end;line-height:1;white-space:nowrap}
.rv b{margin-right:6pt}
i{font-style:normal}
.rv i,.ck i,.lg dt i{display:flex;align-items:center;justify-content:center;border:.6pt solid #a3afbf;border-radius:50%;
  font-family:VInter,Inter;font-weight:600;line-height:1;color:#8b97a8}
.rv i{width:8pt;height:8pt;font-size:4.9pt;margin-bottom:-.8pt}
.rv span{width:31pt;height:11pt;border-bottom:.6pt solid #a3afbf;margin:0 8pt 0 2.5pt}
.rv span:last-child{margin-right:0}
.fold{position:absolute;left:105mm;top:52pt;height:748.6pt;width:.75pt;margin-left:-.375pt;
  background:repeating-linear-gradient(to bottom,#b4becd 0,#b4becd 2.2pt,transparent 2.2pt,transparent 4.4pt)}
.fl{position:absolute;right:calc(105mm + 5pt);top:60.6pt;
  font-family:var(--kr);font-size:6.8pt;color:#5e6e83;line-height:1;white-space:nowrap}
/* 단어 줄. 줄 아래의 가로줄은 뜻 쪽에서 독일어를 쓰는 줄이기도 하다 */
.rows{position:absolute;left:12mm;right:12mm;top:74pt}
.r{position:relative;height:72.66pt;border-bottom:.65pt solid #c3ccd8}
/* 번호: 표제어와 뜻의 첫 줄 오른쪽 끝. 세로 자리는 FIT 의 marks 가 첫 줄의 글자 밑선에 맞춘다 */
.no{position:absolute;top:0;width:252.02pt;text-align:right;font-size:7.4pt;line-height:1;color:#7c899b;white-space:nowrap}
.no.a{left:0}.no.b{left:275.22pt}
.no i{font-size:6.6pt;color:#0e756e;margin-left:1.4pt}
/* 복습 동그라미: 바깥 여백에 세로로 셋(1일 · 3일 · 7일 뒤) */
.ck{position:absolute;top:50%;transform:translateY(-50%);width:9pt}
.ck.a{left:-13.4pt}.ck.b{right:-13.4pt}
.ck i{width:9pt;height:9pt;margin:4.5pt 0;font-size:5.5pt}      /* 예문이 한 줄이면 1은 표제어 줄, 7은 예문 줄 높이에 온다 */
.de,.ko{position:absolute;top:0;bottom:0;width:252.02pt;display:flex;flex-direction:column;justify-content:center;
  --v:1}
.de{left:0}
.ko{left:275.22pt;font-family:var(--kr);justify-content:flex-end}
.hw{font-weight:600;font-size:calc(13.5pt*var(--v));line-height:1.22;text-align:justify;margin-right:var(--nw,30pt)}
.hw .l{--k:1;font-size:calc(1em*var(--k))}
.s,.s span{font-weight:400;color:#5e6e83}
.bar{font-weight:400;color:#8b97a8;margin:0 -.02em}
/* 관사의 성 표시. 아래 줄의 글자와 겹치지 않게 글자 가까이 긋는다 */
u{text-decoration:underline 1.5pt;text-underline-offset:2pt;text-decoration-skip-ink:none}
u.gm{text-decoration-color:#2868b0}u.gf{text-decoration-color:#e0a018}u.gn{text-decoration-color:#3c9a5f}
.um{position:relative;display:inline-block;transform:scaleX(1.28);margin:0 .07em 0 .05em}
.um:after{content:"¨";position:absolute;left:50%;top:.13em;transform:translateX(-50%) scaleX(.86);font-weight:600}
/* 여성형: 남성형 옆에 작은 글씨로. 같은 줄에 들어가지 않으면(br) 바로 아래 줄에 */
.fm{margin-left:.6em;font-size:.8em;font-weight:500;color:#3d4d66;white-space:nowrap}
.fm u{text-decoration-thickness:1.2pt;text-underline-offset:1.8pt}
.fm.br{display:block;margin:1.2pt 0 0;line-height:1.3}
.vc{font-weight:400;font-size:.74em;color:#5e6e83;margin-left:.6em;white-space:nowrap}
.al{font-weight:400;font-size:calc(9.2pt*var(--v));line-height:1.3;color:#5e6e83;text-align:justify}
.al.in{margin-left:6.5pt;white-space:nowrap;font-size:calc(9.2pt*var(--v)*var(--k))}
.ex{--k:1;font-family:VLora,Lora,'Noto Serif',Georgia,serif;font-size:calc(11.5pt*var(--k)*var(--v));line-height:1.32;
  color:#293853;margin-top:calc(4pt*var(--v));text-align:justify;hyphens:manual;
  hyphenate-limit-chars:7 3 3}
.ex.hy{hyphens:auto;-webkit-hyphens:auto}
.ex b{font-weight:700;color:#1f2e4a;hyphens:none;-webkit-hyphens:none}
.ex.sm b{hyphens:manual;-webkit-hyphens:manual}
.ex.au b{hyphens:auto;-webkit-hyphens:auto}
.mn{--k:1;font-size:calc(12.2pt*var(--k)*var(--v));line-height:1.3;color:#5e6e83;text-align:justify;word-break:keep-all;
  margin-right:var(--nw,30pt)}
.mn b{font-weight:600;color:#1f2e4a}
.mn .pos{font-size:.68em;margin-left:4.5pt;white-space:nowrap}
.tr{--k:1;font-size:calc(10.6pt*var(--k)*var(--v));line-height:1.36;color:#5e6e83;margin-top:calc(3.2pt*var(--v));
  text-align:justify;word-break:keep-all}
.tr.ba{word-break:normal}
.ex.hy:after{content:"";display:inline-block;width:0}      /* 이것이 없으면 Chrome 이 문장의 마지막 낱말은 나누지 않는다 */
.mn.ba{word-break:normal}
.al{margin-top:calc(1.2pt*var(--v))}.al.in{margin-top:0}
.hw:has(u)+.al{margin-top:calc(2.4pt*var(--v))}             /* 관사 밑줄과 비슷한 말 사이 */
.wl{flex:none;height:19pt}                                  /* 뜻 쪽에서 독일어를 쓰는 자리 */
.tt .hw{line-height:1.19}.tt .al{line-height:1.2}
.tt .ex{line-height:1.26;margin-top:calc(3.5pt*var(--v))}
.tt .mn{line-height:1.24}.tt .tr{line-height:1.3;margin-top:calc(2pt*var(--v))}.tt .wl{height:18pt}
.ft{position:absolute;left:12mm;right:12mm;top:805.4pt;display:flex;justify-content:space-between;
  font-size:7.9pt;color:#5e6e83;line-height:12pt}
.ft a{font-family:var(--kr);font-size:7.4pt;color:#8b97a8}
.ft b{font-weight:600;color:#1f2e4a;margin-left:9pt}
/* 확인 쪽: 뜻을 보고 쓰기 · 문장 완성하기 · 틀린 단어 다시 쓰기 */
.tp .sc{position:absolute;right:0;bottom:4.2pt;display:flex;align-items:flex-end;line-height:1;white-space:nowrap}
.tp .sc b{margin-right:4pt}
.tp .sc span{width:26pt;height:11pt;border-bottom:.6pt solid #a3afbf;margin-right:4pt}
.tb{position:absolute;left:12mm;right:12mm;top:87pt;height:707.6pt;font-family:var(--kr);
  display:flex;flex-direction:column;justify-content:space-between}
.tb h3{margin:0 0 3pt;font-size:10.6pt;line-height:1.3;font-weight:600;color:#1f2e4a;display:flex;align-items:center}
.tb h3 b{display:flex;align-items:center;justify-content:center;width:15pt;height:15pt;border-radius:50%;background:#374567;
  color:#fff;font-family:var(--la);font-size:8.6pt;font-weight:600;margin-right:7pt}
.tb h3 span{margin-left:9pt;font-weight:400;font-size:8.4pt;color:#7c899b}
.ta,.tc{display:grid;grid-template-columns:1fr 1fr;column-gap:23.2pt}
.qa{position:relative;height:38pt;padding-top:7.5pt;border-bottom:.65pt solid #c3ccd8}
.qa .q{--k:1;font-size:calc(11.8pt*var(--k));line-height:1.3;font-weight:600;color:#1f2e4a;white-space:nowrap;overflow:hidden;
  margin-right:28pt}
.qa .q .pos{font-size:.68em;font-weight:400;color:#5e6e83;margin-left:4.5pt}
.tb .n{position:absolute;right:0;top:11pt;font-family:var(--la);font-size:7.4pt;line-height:1;color:#7c899b}
.qb{position:relative;padding:6pt 0;border-bottom:.65pt solid #e2e6ed}
.qb:last-child{border-bottom:0}
.qb .s{--k:1;margin:0 30pt 0 0;font-family:VLora,Lora,'Noto Serif',Georgia,serif;font-size:calc(11.5pt*var(--k));line-height:1.5;
  color:#293853}
.qb .t{margin:1.5pt 30pt 0 0;font-size:10.2pt;line-height:1.36;color:#5e6e83;word-break:keep-all}
.gap{display:inline-block;height:11pt;border-bottom:.75pt solid #7c899b;margin:0 1.5pt;vertical-align:-1.6pt}
.tc div{height:24pt;border-bottom:.65pt solid #c3ccd8}
.tb.tg .qa{height:35pt;padding-top:6pt}.tb.tg .qb{padding:3.6pt 0}.tb.tg .tc div{height:22pt}
/* 첫 쪽 */
.fp{padding:42pt 19mm 0;font-family:var(--kr)}
.fp .top{display:flex;align-items:center}
.fp .top img{height:21pt;margin-right:8pt}
.fp .top .br{font-family:var(--la);font-size:13pt}
.fp .top .ac{margin-left:auto;font-family:var(--la);font-size:8.6pt;color:#5e6e83}
.fp h1{margin:37pt 0 0;font-size:15pt;line-height:1;font-weight:600;color:#374567}
.fp h1 .pill{display:inline-block;vertical-align:2.2pt}
.fp .lv{margin:10pt 0 0 -.045em;font-family:var(--la);font-weight:700;font-size:62pt;line-height:1.08;letter-spacing:-.03em;
  color:#1f2e4a;white-space:nowrap}
.fp .ds{margin:9pt 0 0;font-size:10.6pt;line-height:1.5;color:#5e6e83}
.fp .qr{position:absolute;right:19mm;top:101pt;width:64pt;text-align:center;font-size:7pt;line-height:1.45;color:#5e6e83}
.fp .qr svg{display:block;width:64pt;height:64pt;margin-bottom:5pt}
.fp section{display:grid;grid-template-columns:66pt 1fr;margin-top:22pt;padding-top:14pt;border-top:.65pt solid #b4becd}
.fp h2{margin:0;font-size:10.4pt;line-height:1.5;font-weight:600;color:#374567}
.fp ol{margin:0;padding:0;list-style:none;counter-reset:n}
.fp ol li{position:relative;padding-left:15pt;font-size:9.4pt;line-height:1.62;color:#293853;counter-increment:n;word-break:keep-all}
.fp ol li:before{content:counter(n);position:absolute;left:0;font-family:var(--la);font-weight:600;color:#0e756e}
.fp .lg{display:grid;grid-template-columns:73pt 1fr 73pt 1fr;column-gap:8pt;row-gap:5.4pt;font-size:8.7pt;line-height:1.4;
  color:#5e6e83;word-break:keep-all}
.fp .lg dt{font-family:var(--la);font-size:9.6pt;line-height:1.27;color:#1f2e4a;font-weight:600;white-space:nowrap}
.fp .lg dd{margin:0}
.fp .lg .fm{margin-left:0;font-size:inherit}
.fp .lg dt i{display:inline-flex;width:9pt;height:9pt;font-size:5.5pt;margin-right:4.5pt;vertical-align:-.6pt}
.fp .lg .st{color:#0e756e}
.fp .toc{display:grid;grid-auto-flow:column;column-gap:15pt}
.fp .toc a{display:flex;align-items:center;height:var(--th);font-family:var(--la);font-size:8.2pt;color:#5e6e83;white-space:nowrap}
.fp .toc a:before{content:"";width:6.2pt;height:6.2pt;margin-right:5.4pt;border:.7pt solid #a3afbf;border-radius:1.2pt}
.fp .toc a b{margin-left:auto;font-weight:600;color:#1f2e4a}
.fp .toc a b i{font-family:var(--kr);font-style:normal;font-weight:400;font-size:.92em;color:#5e6e83;margin-left:.6pt}
.fp .more{margin:9pt 0 0;font-size:8.7pt;line-height:1.5;color:#5e6e83}
.fp .more b{font-weight:600;color:#1f2e4a}
/* 찾아보기 */
#ix{position:absolute;left:0;top:0;width:122pt;visibility:hidden}
.ic{position:absolute;top:64pt;width:122pt}
.ie{display:flex;align-items:baseline;font-size:7.3pt;line-height:1.24;padding:.62pt 0;color:#1f2e4a}
.ie i{flex:none;width:20pt;font-size:6.6pt;color:#8b97a8;text-align:right;padding-right:3pt;white-space:nowrap;letter-spacing:-.01em}
.ie i.m{font-size:5.4pt}
.ie span{flex:1;min-width:0;overflow-wrap:break-word}
#ix.nw .ie span{overflow-wrap:normal}
.ie b{flex:none;font-weight:400;color:#5e6e83;margin-left:4pt}
.il{font-weight:700;font-size:10.4pt;line-height:1;color:#374567;padding:7.4pt 0 3pt 20pt}
.ic .il:first-child{padding-top:0}
'''

# 명사와 동사의 찾아보기: 앞말(auf den, eine)의 자리를 넓힌다. 앞말이 자리보다 길면 왼쪽으로 넘친다
CSS_N = r'''.ie i{width:31pt;display:flex;justify-content:flex-end}.ie i.m{font-size:5.6pt}.il{padding-left:31pt}
'''

# 인쇄하기 전에 Chrome 안에서 도는 코드: 줄바꿈과 간격 고르기 → 줄 높이에 맞추기 → 찾아보기 쪽 나누기.
# 양쪽 맞춤에서는 다음 낱말이 줄 끝에 들어가지 못하면 그 줄의 띄어쓰기가 벌어진다. 띄어쓰기가 글자 크기의 OK배보다 넓은 줄은
# 그 글만 글자 크기(몇 %)와 글자 사이(2%까지)를 바꿔 보고, 그래도 넓으면 독일어는 음절에서 나누고 해석은 낱말 안에서 줄을 바꾼다.
# 예문 속 제시 단어(b)는 외울 낱말이라 되도록 나누지 않는다. 긴 합성어만 이음매에서 나누고, 이음매도 없는데 아주 벌어질 때만 음절에서 나눈다.
FIT = r'''
(function(){
var OK=.43,R=document.createRange(),RP={left:0,wide:0,widest:0,small:1,hyph:0,cut:0,dict:1,pages:0,tover:0,letters:[]};
function css(e){return getComputedStyle(e)}
function all(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function lines(e){return Math.round(e.offsetHeight/parseFloat(css(e).lineHeight))}
function width(e){R.selectNodeContents(e);var b=R.getClientRects(),x=0,y=1e9;
  for(var i=0;i<b.length;i++){x=Math.max(x,b[i].right);y=Math.min(y,b[i].left)}return x-y}
/* [마지막 줄을 뺀 줄 가운데 가장 넓은 띄어쓰기(글자 크기의 몇 배), 줄 수, 마지막 줄의 폭(칸 폭의 몇 배)] */
function look(e){
  var c=css(e),f=parseFloat(c.fontSize),h=parseFloat(c.lineHeight),n=Math.round(e.offsetHeight/h);
  if(n<2)return [0,n,1];
  var w=document.createTreeWalker(e,4),t,m=[],q=e.getBoundingClientRect(),i,b,g=0;
  while(t=w.nextNode())for(i=t.data.indexOf(' ');i>=0;i=t.data.indexOf(' ',i+1)){
    R.setStart(t,i);R.setEnd(t,i+1);b=R.getClientRects()[0];
    if(!b||b.width<.3)continue;
    var l=Math.floor(((b.top+b.bottom)/2-q.top)/h);
    if(l>=0&&l<n-1)m[l]=Math.max(m[l]||0,b.width/f)}
  for(i=0;i<n-1;i++)g=Math.max(g,m[i]===undefined?3:m[i]);
  R.selectNodeContents(e);b=R.getClientRects();var x=0;
  for(i=0;i<b.length;i++)if(b[i].bottom>q.bottom-h*.6)x=Math.max(x,b[i].right-q.left);
  return [g,n,x/q.width]}
var KIND={ex:['ex','ex hy','ex hy sm','ex hy au'],tr:['tr','tr ba'],mn:['mn','mn ba']},MIN={ex:.915,tr:.9,mn:.85},LOW=.865,   /* 한 줄로 만들려고 글자를 줄이는 한계 */
    FL={ex:.7,tr:.72,mn:.76};          /* 띄어쓰기를 고르느라 줄일 때의 바닥(예문 8pt · 해석 7.6pt · 뜻 9.3pt) */
function kind(e){return e.className.slice(0,2)}
function put(e,c){var k=kind(e);e.style.setProperty('--k',c[0]);e.style.letterSpacing=c[1]?c[1]+'em':'';e.className=KIND[k][c[2]]}
var TRY=[[.98,0],[1.02,0],[1,.01],[1,-.01],[.97,-.005],[1.03,.005],[.96,0],[1.03,.012],[.96,-.01],[1.04,.015],[1,.02],[.95,-.012]];
function tune(list){
  var a=list.map(function(e){put(e,[1,0,0]);return {e:e,c:[1,0,0],v:+css(e).getPropertyValue('--v')||1}}),t;
  a.forEach(function(s){var g=look(s.e);s.g=g[0];s.n=g[1];s.w=g[2]});
  /* 두 줄인데 첫 줄이 벌어지거나 마지막 줄에 짧은 낱말만 남으면, 글자를 조금 줄여 한 줄로 */
  one(a.filter(function(s){return s.n===2&&(s.g>OK||s.w<.26)}));
  /* 세 줄 이상인데 마지막 줄에 짧은 낱말만 남으면 한 줄 줄이기 */
  t=a.filter(function(s){return s.n>2&&s.w<.3});
  [[.98,-.005],[.96,-.01],[.94,-.012]].forEach(function(c){
    t.forEach(function(s){put(s.e,[c[0],c[1],0])});
    t=t.filter(function(s){var g=look(s.e);
      if(g[1]<s.n){s.n=g[1];s.g=g[0];s.w=g[2];s.c=[c[0],c[1],0];return false}return true})});
  t.forEach(function(s){put(s.e,s.c)});
  /* 벌어진 줄: 크기와 글자 사이를 바꿔 보기 → 제시 단어가 아닌 낱말을 음절에서 나누기 → 한계를 낮춰 한 줄로 →
     긴 제시 단어를 합성어의 이음매에서 나누기 → 그래도 아주 넓으면 제시 단어도 음절에서 나누기 */
  function pass(h,lim){
    var u=a.filter(function(s){return s.g>lim&&KIND[kind(s.e)][h]&&(h!==2||s.e.textContent.indexOf('\u00ad')>0)});
    (h?[[1,0]].concat(TRY):TRY).forEach(function(c){
      if(!u.length)return;
      u.forEach(function(s){put(s.e,[c[0],c[1],h])});
      u=u.filter(function(s){var g=look(s.e);
        /* 음절에서 나눈 뒤 마지막 줄에 꼬리만 남는 것(Medika-ment.)은 아주 벌어진 줄에서만 받는다 */
        if(c[0]*s.v>=FL[kind(s.e)]&&g[1]<=s.n&&g[0]<s.g-(h>s.c[2]?.08:.015)&&!(h&&g[1]===2&&g[2]<.17&&s.g<.75)){s.g=g[0];s.n=g[1];s.c=[c[0],c[1],h]}
        return s.g>OK})});
    a.forEach(function(s){put(s.e,s.c)})}
  pass(0,OK);pass(1,OK);
  one(a.filter(function(s){return s.n===2&&s.g>.55}),LOW);
  pass(2,.5);
  /* 낱말 안에 나눌 자리(U+00AD)가 있으면 Chrome 이 음절 사전을 쓰지 않으므로, 마지막 단계에서는 지우고 해 본다 */
  t=a.filter(function(s){return s.g>.75&&KIND[kind(s.e)][3]});
  t.forEach(function(s){s.b=all('b',s.e).map(function(b){var x=b.textContent;b.textContent=x.replace(/\u00ad/g,'');return [b,x]})});
  pass(3,.75);
  t.forEach(function(s){if(s.c[2]!==3)s.b.forEach(function(x){x[0].textContent=x[1]})});
  /* 그래도 벌어지면 더 줄여서 다음 낱말을 끌어오거나 더 키워서 채우기 */
  a.forEach(function(s){
    var hs=s.c[2]||!KIND[kind(s.e)][3]?[s.c[2]]:[0,1],hit=s.g>.6;
    if(hit)[[.93,-.01],[.91,-.012],[.89,-.012],[1.05,.02],[1.06,.03]].forEach(function(c){hs.forEach(function(h){
      if(s.g<=.5||c[0]*s.v<FL[kind(s.e)])return;
      put(s.e,[c[0],c[1],h]);var g=look(s.e);if(g[1]<=s.n&&g[0]<s.g-.05){s.g=g[0];s.c=[c[0],c[1],h]}})});
    if(hit)put(s.e,s.c)})}
function one(t,min){
  t.forEach(function(s){put(s.e,[1,0,0]);s.e.style.whiteSpace='nowrap'});
  t.forEach(function(s){s.r=s.e.clientWidth/width(s.e)});
  t.forEach(function(s){s.e.style.whiteSpace='';
    if(s.r*css(s.e).getPropertyValue('--v')>=(min||MIN[kind(s.e)]))for(var k=s.r-.003,i=0;i<4;i++,k-=.005){put(s.e,[k.toFixed(3),0,0]);
      if(lines(s.e)===1){s.c=[k.toFixed(3),0,0];s.g=0;s.n=1;s.w=1;return}}
    put(s.e,s.c)})}
/* 줄 높이를 넘는 칸의 예문·해석에서 한 줄 줄이기 */
function fewer(list){
  var a=list.map(function(e){return {e:e,c:[+css(e).getPropertyValue('--k'),parseFloat(e.style.letterSpacing)||0,KIND[kind(e)].indexOf(e.className)],n:lines(e)}});
  one(a.filter(function(s){return s.n===2}),LOW);
  a.filter(function(s){return s.n>2}).forEach(function(s){
    for(var k=.98;k>.868;k-=.015)for(var h=0;h<2;h++){put(s.e,[k.toFixed(3),-.006,h]);var g=look(s.e);if(g[1]<s.n&&g[0]<.6)return}
    put(s.e,s.c)})}
function used(c){var t=0,k=c.children;for(var i=0;i<k.length;i++)t+=k[i].offsetHeight+parseFloat(css(k[i]).marginTop);return t}
function fit(){
  reserve();
  var W=document.querySelector('.hw').clientWidth,RH=document.querySelector('.r').clientHeight;
  /* 제시 단어: 칸보다 조금 길면 글자를 줄여 한 줄로, 비슷한 말(=)은 자리가 있으면 같은 줄에 */
  var L=all('.hw .l');L.forEach(function(l){l.style.whiteSpace='nowrap'});
  var lw=L.map(width);
  /* 여성형: 같은 줄에 들어가지 않으면 여성형의 글자를 14%까지, 그다음 줄 전체를 5%까지 줄이고, 그래도 안 되면 아래 줄로 */
  var F=[];L.forEach(function(l,i){var f=l.querySelector('.fm');if(f&&lw[i]>W)F.push({f:f,i:i,w:width(f)})});
  F.forEach(function(x){var k=(W-lw[x.i]+x.w)/x.w-.006;
    if(k>=.86||W/(lw[x.i]-.14*x.w)>=.95)x.f.style.fontSize=(.8*Math.max(k,.86)).toFixed(3)+'em';else x.f.className='fm br'});
  F.forEach(function(x){lw[x.i]=width(L[x.i])});
  RP.fem=[all('.hw .fm').length,all('.hw .fm.br').length];
  L.forEach(function(l,i){if(lw[i]>W){if(W/lw[i]>=.85){l.style.setProperty('--k',(W/lw[i]-.004).toFixed(3));lw[i]=W}
    else{l.style.whiteSpace='';lw[i]=1e4}}});
  var A=all('.al').map(function(e){return {e:e,l:[].slice.call(e.parentNode.querySelectorAll('.hw .l'))}});
  A.forEach(function(x){x.e.style.whiteSpace='nowrap'});
  A.forEach(function(x){x.a=width(x.e)});
  A.forEach(function(x){x.e.style.whiteSpace='';
    x.l=x.l.map(function(l){return l.querySelector('.fm.br')||l}).filter(function(l){return (l.className==='l'?lw[L.indexOf(l)]:width(l))+x.a+9<=W})[0];
    if(x.l){x.e.className='al in';x.l.appendChild(x.e)}});
  ['.ex','.tr','.mn'].forEach(function(q){tune(all(q))});
  /* 뜻이 두 줄인데 괄호 설명 앞에서 벌어지면 괄호부터 다음 줄로 */
  all('.mn b').forEach(function(b){var m=b.parentNode,t=b.firstChild,i=t?t.data.indexOf(' ('):-1;
    if(i>0&&look(m)[0]>.5){t.splitText(i+1);t.data=t.data.slice(0,i);b.insertBefore(document.createElement('br'),t.nextSibling);tune([m])}});
  /* 줄 높이를 넘는 칸: 남녀 짝을 한 줄로 → 줄 사이 좁히기 → 글자를 2%씩 줄이기 */
  /* pad: 줄 위아래에 비워 둘 높이(pt). 보통 8pt, 줄 사이를 좁힌 칸은 5.4pt */
  function over(list,pad){var h=RH-pad*4/3;return list.filter(function(c){return used(c)>h})}
  var bad=over(all('.de,.ko'),8);
  bad.forEach(function(c){var h=c.querySelector('.hw');if(!h||h.children.length!==2||h.querySelector('.al'))return;
    var a=h.children[0],b=h.children[1],l=a.cloneNode(true),sep=document.createElement('span'),w;
    sep.className='s';sep.textContent=' / ';l.appendChild(sep);
    [].slice.call(b.childNodes).forEach(function(n){l.appendChild(n.cloneNode(true))});
    l.style.setProperty('--k',1);l.style.whiteSpace='nowrap';h.appendChild(l);w=width(l);
    if(W/w>=.9){h.removeChild(a);h.removeChild(b);if(w>W)l.style.setProperty('--k',(W/w-.004).toFixed(3))}else h.removeChild(l)});
  /* 비슷한 말이 따로 한 줄인 칸: 제시 단어의 글자를 조금 줄여 비슷한 말을 그 줄 끝에(남녀 짝은 두 줄을 똑같이 줄인다) */
  over(bad,8).forEach(function(c){var e=c.querySelector('.al'),l=all('.hw .l',c);if(!e||e.className!=='al'||c.querySelector('.fm.br'))return;
    l.forEach(function(x){x.style.setProperty('--k',1)});e.className='al in';l[0].style.whiteSpace='nowrap';l[0].appendChild(e);
    var k=(W-2)/width(l[0]);
    if(k>=.85)l.forEach(function(x){x.style.setProperty('--k',Math.min(1,k).toFixed(3))});
    else{c.insertBefore(e,c.querySelector('.ex'));e.className='al'}});
  bad=over(bad,8);fewer([].concat.apply([],bad.map(function(c){return all('.ex,.tr',c)})));
  bad=over(bad,8);bad.forEach(function(c){c.classList.add('tt')});bad=over(bad,5.4);
  for(var v=.98;bad.length&&v>.74;v-=.02){
    bad.forEach(function(c){c.style.setProperty('--v',v.toFixed(2))});
    tune([].concat.apply([],bad.map(function(c){return all('.ex,.tr,.mn',c)})));
    bad=over(bad,5.4)}
  RP.left=bad.length;
  all('.de,.ko').forEach(function(c){RP.small=Math.min(RP.small,+(c.style.getPropertyValue('--v')||1))});
  /* 띄어쓰기가 없는 줄(g=3)은 벌어질 것이 없으므로, 뜻과 해석에서는 세지 않는다 */
  all('.ex,.tr,.mn').forEach(function(e){var g=look(e)[0];if(g===3&&kind(e)!=='ex')return;
    if(g>.6)RP.wide++;RP.widest=Math.max(RP.widest,+g.toFixed(2))});
  RP.hyph=all('.ex.hy').length;RP.cut=all('.ex.sm,.ex.au').length;
  /* 쓰지 않은 나눌 자리는 지운다(남겨 두면 PDF 에서 그 낱말을 검색할 때 걸리지 않는다) */
  all('.ex b').forEach(function(b){if(!/ (sm|au)/.test(b.parentNode.className))b.textContent=b.textContent.replace(/\u00ad/g,'')})}
/* 번호 자리: 가장 긴 번호의 폭만큼 표제어와 뜻의 첫 줄 오른쪽을 비운다 */
function reserve(){
  var n=all('.no'),w=0;
  n.forEach(function(e){e.style.width='auto'});
  n.forEach(function(e){w=Math.max(w,e.getBoundingClientRect().width)});
  n.forEach(function(e){e.style.width=''});
  document.body.style.setProperty('--nw',(w+8*4/3)+'px')}
/* 표제어와 예문, 뜻과 해석 사이: 글자 크기와 줄바꿈을 모두 정한 뒤, 줄에 남는 자리로 GAP 까지 넓힌다. 글자는 줄이지 않는다.
   EDGE 는 줄의 위아래에 남길 높이의 합 [보통 칸, 줄 사이를 좁힌 칸(tt)]. 간격이 LEAST 에 못 미치는 칸은 줄 사이를 좁혀 자리를 만든다 */
var GAP={ex:10,tr:8},LEAST={ex:7,tr:5.5},EDGE={ex:[10,4.8],tr:[10,4]};      /* pt */
function gaps(){
  var h=document.querySelector('.r').clientHeight*.75,a=all('.ex,.tr').map(function(e){return {e:e,c:e.parentNode,k:kind(e)}});
  function room(x){var t=x.c.classList.contains('tt')?1:0,m=parseFloat(css(x.e).marginTop)*.75;
    x.g=Math.max(m,Math.min(GAP[x.k],h-EDGE[x.k][t]-used(x.c)*.75+m))}
  a.forEach(room);
  var t=a.filter(function(x){return x.g<LEAST[x.k]});
  t.forEach(function(x){x.c.classList.add('tt')});t.forEach(room);
  a.forEach(function(x){x.e.style.marginTop=x.g.toFixed(2)+'pt'});
  RP.gap=+a.reduce(function(m,x){return Math.min(m,x.g)},99).toFixed(1);
  RP.near=a.filter(function(x){return x.g<GAP[x.k]-.05}).length}
/* 번호를 표제어 · 뜻의 첫 줄 글자 밑선에 맞춘다(높이가 0인 조각의 아래쪽이 그 줄의 밑선이다) */
function marks(){
  function probe(e){var p=document.createElement('span');p.style.cssText='display:inline-block;width:0;height:0';
    e.insertBefore(p,e.firstChild);return p}
  var a=[];
  all('.r').forEach(function(r){[['.no.a','.de .hw .l'],['.no.b','.ko .mn']].forEach(function(q){
    a.push([r.querySelector(q[0]),r.querySelector(q[1])])})});
  var ps=a.map(function(x){return [probe(x[0]),probe(x[1])]});
  var ys=ps.map(function(p){return p[1].getBoundingClientRect().bottom-p[0].getBoundingClientRect().bottom});
  ps.forEach(function(p){p[0].parentNode.removeChild(p[0]);p[1].parentNode.removeChild(p[1])});
  a.forEach(function(x,i){x[0].style.top=ys[i]+'px'})}
/* 확인 쪽: 긴 뜻은 글자를 줄여 한 줄로, 두 줄이 된 문장은 13%까지 줄여 한 줄로. 그래도 넘치면 문항 사이를 좁힌다 */
function checks(){
  all('.qa .q').forEach(function(e){var w=e.scrollWidth,c=e.clientWidth;
    if(w>c){e.style.setProperty('--k',Math.max(.8,c/w-.004).toFixed(3));if(e.scrollWidth>e.clientWidth+1)RP.tover++}});
  all('.qb .s').forEach(function(e){var h=parseFloat(css(e).lineHeight);
    if(e.offsetHeight>h*1.5){e.style.whiteSpace='nowrap';var r=e.clientWidth/e.scrollWidth;e.style.whiteSpace='';
      if(r>=.87)e.style.setProperty('--k',(r-.004).toFixed(3))}});
  all('.tb').forEach(function(t){
    function tall(){var u=0,k=t.children;for(var i=0;i<k.length;i++)u+=k[i].offsetHeight;return u>t.clientHeight+1}
    if(tall()){t.classList.add('tg');if(tall())RP.tover++}})}
/* 찾아보기의 긴 낱말: 칸보다 긴 것만 이음매(U+00AD)에서 나뉘게 하고, 칸에 들어가는 것에서는 나눌 자리를 뺀다.
   칸보다 긴데 이음매가 없는 낱말은 아무 데서나 나뉘므로 RP.ixlong 에 적어 알린다 */
function ixfit(src){
  var sp=[].slice.call(src.querySelectorAll('.ie span')),raw=sp.map(function(s){return s.textContent});
  function plain(t){return t.replace(/\u00ad/g,'')}
  function over(s){var r=document.createRange();r.selectNodeContents(s);return r.getBoundingClientRect().right>s.getBoundingClientRect().right+.05}
  src.className='nw';
  sp.forEach(function(s,i){if(plain(raw[i])!==raw[i])s.textContent=plain(raw[i])});
  var big=sp.map(over);
  sp.forEach(function(s,i){if(big[i])s.textContent=raw[i]});
  RP.ixlong=sp.filter(function(s,i){return big[i]&&over(s)}).map(function(s){return plain(s.textContent)});
  src.className=''}
/* 찾아보기: 네 단에 차례로 채우고, 쪽 머리에 그 쪽의 처음 낱말과 끝 낱말을 적는다 */
function index(){
  var src=document.getElementById('ix'),tp=document.getElementById('ixp');if(!src)return;ixfit(src);
  var H=737*4/3,no=+tp.dataset.no,es=[].slice.call(src.children),hs=es.map(function(e){return e.getBoundingClientRect().height});
  var i=0,n=es.length;
  while(i<n){
    var pg=tp.content.firstElementChild.cloneNode(true),first=null,last=null;pg.id='p'+no;pg.querySelector('.ft b').textContent=no;
    for(var c=0;c<4&&i<n;c++){
      var col=document.createElement('div'),y=0;col.className='ic';col.style.left=(34.02+c*135.08)+'pt';pg.appendChild(col);
      while(i<n){
        var hd=es[i].className==='il',need=hs[i]+(hd?(hs[i+1]||0)+(hs[i+2]||0):0);
        if(!y&&hd)need-=7.4*4/3;
        if(y+need>H)break;
        y+=hs[i]-(!y&&hd?7.4*4/3:0);
        if(hd)RP.letters.push([es[i].textContent,no]);
        else{first=first||es[i].dataset.w;last=es[i].dataset.w}
        col.appendChild(es[i]);i++}}
    pg.querySelector('.gw').textContent=first+' – '+last;
    document.body.insertBefore(pg,src);no++}
  src.parentNode.removeChild(src);RP.pages=no-1}
function run(){
  try{fit();gaps();marks();checks();index();document.title='FIT '+JSON.stringify(RP)}
  catch(e){document.title='ERROR '+e.message}}
/* Chrome 은 독일어 음절 사전을 처음 쓸 때 불러온다. 시험 낱말이 두 줄로 나뉘는 것을 보고 시작한다. */
function wait(n){var h=document.getElementById('hp');if(h.offsetHeight>20||n>200){RP.dict=h.offsetHeight>20?1:0;document.body.removeChild(h);run()}else setTimeout(function(){wait(n+1)},20)}
(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(function(){wait(0)});
})();
'''

PER = 10        # 한 쪽에 넣는 단어 수. 앱에서 주 70개 목표의 하루치(Day)와 같다. 주차별 목표(70·140·210·280·420개)는 7·14·21·28·42쪽
UNIT = 7        # 차례와 책갈피 한 칸에 묶는 쪽 수(70단어). 묶음마다 뒤에 확인 쪽이 하나 붙는다
APP = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk/vokalab/'
# APP 주소의 QR 코드(33×33칸, 한 줄이 16진수 하나). 주소를 바꾸면 이것도 새로 만든다
QR = ('1fc50f27f 104fbcc41 175c30d5d 175aaef5d 175a97b5d 1055f4841 1fd55557f 001f22d00 17c7e857c 1b249f26d 13f0f9dd6 '
      '041d629dc 16e90973a 153a9b843 11716ddc6 0d81718fc 0778885b9 1d9e57aef 07c539df6 122376dfe 1ace085b9 1a9e9788d '
      '16f775c3e 163363edd 1ccae97f3 00169f715 1fccf8b56 105ab1b1f 175e295fa 175e97e97 175730e60 104dc6d14 1fde897e2')


def num(n):
    return '{:,}'.format(n)


def meanings(w):
    """(뜻, 더 받는 답, 품사). 더 받는 답 가운데 뜻에 이미 적힌 말은 뺀다(띄어쓰기·괄호·물결표만 다른 것도 같은 말로 본다)."""
    mean, pos = split_ko(w['ko'])
    if kombi(w) == 'n':                                   # 모두 「숙어」라 적지 않는다
        pos = ''

    def key(s):
        return re.sub(r'[\s~()·…]', '', s)
    have = {key(x) for x in re.split(r'[,;/]', mean)} | {key(mean)}
    alt = []
    for a in w.get('koAlt') or []:
        if key(a) not in have:
            have.add(key(a))
            alt.append(a)
    if kombi(w):                                          # 결합 표현은 채점용으로 받는 뜻이 많아, 두 줄에 들어가는 것까지만 적는다
        while alt and _wide(mean + ', ' + ', '.join(alt)) > 31:
            alt.pop()
    return mean, alt, pos


def synonyms(w):
    """비슷한 말(deAlt). 채점용으로 적어 둔 것 가운데 제시 단어와 같은 말(붙임표만 다르거나, / 나 ↔ 로 묶인 말의 한쪽)과 되풀이를 뺀다."""
    def key(s):
        return re.sub(r'[^a-zäöüß]', '', s.lower())

    def toks(s):
        return {key(x) for x in re.split(r'[\s/]+', re.sub(r'\+ ?[ADGN]\b', '', s))}
    if kombi(w):                                          # 결합 표현: 명사와 동사는 바꿔 쓰는 말, 동사와 전치사는 없음(그 자리에 의문사)
        return list(w.get('syn') or [])
    de = w['de']
    same = {re.sub(r', .*$', '', p).lower().replace('-', '') for x in (de, re.sub(r'\([^)]*\)', '', de), re.sub(r'[()]', '', de)) for p in variants(x)}
    many = re.search(r'[/↔(]', re.sub(r', /(?= |$)', '', de))
    out = []
    for x in w.get('deAlt') or []:
        if x.lower().replace('-', '') in same or (many and toks(x) <= toks(de.replace('|', '')) | {'der', 'die', 'das'}):
            continue
        dup = [i for i, y in enumerate(out) if key(re.sub(r'\s*\+ .*$', '', y)) == key(re.sub(r'\s*\+ .*$', '', x))]
        if dup:                                           # sich beklagen über, sich beklagen über + A → 격이 적힌 쪽
            if '+' in x and '+' not in out[dup[0]]:
                out[dup[0]] = x
        else:
            out.append(x)
    return out


def row_html(no, w, star):
    mean, ka, pos = meanings(w)
    alt = synonyms(w)
    mn = '<b>%s</b>' % esc(mean) + (', ' + esc(', '.join(ka)) if ka else '')
    if pos and pos != '명사':
        mn += '<span class="pos">%s</span>' % esc(pos)
    k = kombi(w)
    head = '<div class="l">%s</div>' % soften(esc(w['de'])) if k else head_html(w['de'])      # der Meinung sein 의 der 는 성을 나타내지 않으므로 밑줄을 긋지 않는다
    if w.get('vc'):                                       # 현재형에서 바뀌는 모음(a→ä)
        head = re.sub(r'</div>$', '<span class="vc">%s</span></div>' % esc(w['vc']), head)
    mark = num(no) + ('<i>★</i>' if star else '')
    ck = '<div class="ck %s"><i>1</i><i>3</i><i>7</i></div>'
    return ''.join([
        '<div class="r">', ck % 'a',
        '<div class="de"><div class="hw">', head, '</div>',
        '<span class="al">= %s</span>' % esc(', '.join(alt)) if alt else '<span class="al">%s</span>' % esc(w['wo']) if k == 'v' and w['wo'] else '',
        '<div class="ex" lang="de">', ex_html(w), '</div></div>',
        '<span class="no a">', mark, '</span>',
        '<div class="ko"><div class="mn">', mn, '</div><div class="tr">', esc(w.get('exKo', '')), '</div><div class="wl"></div></div>',
        '<span class="no b">', mark, '</span>', ck % 'b', '</div>'])


# ---------------------------------------------------------------- 찾아보기
def fold(s):
    """ABC순으로 놓을 때 쓰는 꼴: ä·ö·ü는 a·o·u, ß는 ss로 보고 글자와 띄어쓰기만 남긴다."""
    s = unicodedata.normalize('NFD', s.lower().replace('ß', 'ss'))
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9 ]', '', s)).strip()


LEAD = re.compile(r'^((?:der|die|das)(?:/(?:der|die|das))*|\(sich\)|sich|jd[mn]\.) (?=\S)')


def index_words(w):
    """표제어 하나 → 찾아보기에 놓을 [(앞말: 관사·sich·jdm., 낱말)]. 남녀 짝은 글자가 이어지면 하나로 적는다."""
    if kombi(w) == 'n':                                   # 명사로 줄을 세운다: in | Frage kommen, eine | Entscheidung treffen, auf den | Weg machen (sich)
        t = re.sub(r'\s*\+ [ADG]$', '', w['de']).replace('|', '').split()
        k = next((i for i, x in enumerate(t) if x[0].isupper()), 0)
        sich = k > 1 and t[0] == 'sich'
        return [(' '.join(t[1 if sich else 0:k]), ' '.join(t[k:]) + (' (sich)' if sich else ''))]
    pos = split_ko(w['ko'])[1]
    parts = w['de'].split(' ↔ ')
    if any(' ' in re.sub(r'^(?:der|die|das) ', '', x) for x in parts):      # an Bedeutung gewinnen ↔ verlieren 은 나누지 않는다
        parts = [w['de']]
    out = []
    for p in (q for x in parts for q in variants(x)):
        p = re.sub(r'\s*\((?:Pl|[a-zA-Z°%]{1,2})\)', '', p)
        m = LEAD.match(p)
        lead, rest = (m.group(1), p[m.end():]) if m else ('', p)
        if '…' in rest or '...' in rest:
            ws = [rest]
        elif lead == 'der/die/das':                       # der/die/das erste, zweite, …
            lead, ws = '', rest.split(', ')
        elif lead[:1] == 'd':                             # 명사: 복수형 자리를 뗀다
            ws = [re.sub(r', (?:-|⸚|/|[A-ZÄÖÜ]|die |das ).*$', '', rest)]
        elif pos == '수사':
            ws = rest.split(', ')
        else:                                             # dieser, diese, dieses → dieser
            ws = [rest.split(', ')[0]]
        for x in ws:                                      # 격 표시, 빈 괄호, 끝에 남은 빗금을 뗀다
            x = re.sub(r'\s*\+ [A-Z][a-z]*(?=\W|$)', '', x)
            x = re.sub(r'\s*\((?:\s*/\s*)*\)', '', x)
            x = re.sub(r'(?:\s*/)+\s*$', '', x).replace('|', '').strip()
            if x and not (out and fold(out[-1][1]) == fold(x) and out[-1][0] == lead):
                out.append((lead, x))
    if len(out) == 2 and out[0][0] == 'der' and out[1][0] == 'die':
        a, b = fold(out[0][1]), fold(out[1][1])
        if a[:max(3, len(a) - 2)] == b[:max(3, len(a) - 2)]:
            out = out[:1]
    return out


# 단어장에 뒷말이 따로 없어 seams() 가 이음매를 찾지 못하는 긴 낱말. 「|」가 나눌 자리다
JOINT = {w.replace('|', ''): w.index('|') for w in 'Magnetresonanz|tomographie Rechtsbehelfs|belehrung'.split()}
# -ung·-heit·-keit·-schaft·-ion·-tät 에 s 가 붙어 다른 말로 이어지는 자리는 이음매다(Betriebswirtschafts|lehre)
FUGE = re.compile(r'.+(?:ung|heit|keit|schaft|ion|tät)s(?=\w{4,}$)')


def soft(x):
    """찾아보기의 칸보다 긴 낱말은 이음매에서 붙임표로 나뉘게 한다(Unabhängigkeits-bewegung).
    여기서는 나눌 자리만 넣는다. 칸에 들어가는 낱말에서는 화면 코드(ixfit)가 도로 빼므로 자리가 모자랄 때만 나뉜다."""
    def one(m):
        w = m.group(0)
        if len(w) < 14:
            return w
        f = FUGE.match(w)
        for p in reversed([JOINT[w]] if w in JOINT else seams(w, '') or ([f.end()] if f else [])):
            w = w[:p] + '\u00ad' + w[p:]
        return w
    return re.sub(r'\w+', one, x)


def index_html(words):
    es = []
    for no, w in enumerate(words, 1):
        for lead, x in index_words(w):
            es.append((fold(re.sub(r'^(?:der|die|das|etwas) ', '', x)), x.lower(), no, lead, x))
    es.sort()
    out, letter = [], ''
    for key, _, no, lead, x in es:
        a = key[:1].upper()
        if a != letter:
            letter = a
            out.append('<div class="il">%s</div>' % a)
        out.append('<a class="ie" href="#p%d" data-w="%s"><i%s>%s</i><span>%s</span><b>%s</b></a>' % (
            page_of(no), esc(x), ' class="m"' if '/' in lead or len(lead) > 7 else '', esc(lead), esc(soft(x)), num(no)))
    return ''.join(out), len(es)


# ---------------------------------------------------------------- 쪽
def head_block(L, exam, right, date=False):
    logo = 'file://' + os.path.join(ROOT, 'assets', 'logo.png')
    return ('<div class="hd"><img src="%s" alt=""><span class="br">SODA Vokalab</span><span class="pill">%s</span>%s%s'
            '<span class="rg">%s</span></div>') % (
        logo, esc(L['label']), '<span class="pill x">시험용</span>' if exam else '',
        '<span class="dt">공부한 날<i></i>월<i></i>일</span>' if date else '', right)


def foot_block(no):
    return ('<div class="ft"><a href="#p1">↑ 차례</a><span>Sophia Deutsch Akademie<b>%s</b></span></div>') % no


def word_page(L, exam, chunk, start, no, stars):
    rows = ''.join(row_html(start + k + 1, w, w['i'] in stars) for k, w in enumerate(chunk))
    return ('<div class="pg" id="p%d">%s<div class="sh">'
            '<div class="c c1"><b>독일어</b> 보고 <b>뜻</b> 말하기</div>'
            '<div class="c c2"><b>뜻</b> 보고 <b>독일어</b> 쓰기</div>'
            '<div class="rv"><b>복습할 날</b><i>1</i><span></span><i>3</i><span></span><i>7</i><span></span></div></div>'
            '<div class="fold"></div><div class="fl">접는 선</div><div class="rows">%s</div>%s</div>') % (
        no, head_block(L, exam, '<span>단어</span>%s–%s' % (num(start + 1), num(start + len(chunk))), True),
        rows, foot_block(no))


# ---------------------------------------------------------------- 확인 쪽
def _order(items, seed):
    """(번호, 낱말) 목록을 늘 같은 차례로 섞는다. 파이썬 버전이 달라도 같도록 해시로 줄을 세운다."""
    return sorted(items, key=lambda x: hashlib.sha1(('%s-%d' % (seed, x[0])).encode()).hexdigest())


def _wide(s):
    """글 한 줄의 폭을 어림한다(글자 크기의 몇 배): 한글·한자 1, 띄어쓰기 0.28, 나머지 0.55"""
    return sum(1.0 if ord(c) > 0x2e7f else .28 if c == ' ' else .55 for c in s)


def cloze(w):
    """예문에서 제시 단어 자리를 빈칸으로 바꾼 HTML. 제시 단어를 찾지 못했거나 예문이 길면 None"""
    ex = w.get('ex', '')
    sp = spans_of(w)
    if not sp or len(ex) > 92:
        return None
    out, p = [], 0
    for a, b in sp:
        out.append(esc(ex[p:a]) + '<span class="gap" style="width:%.1fpt"></span>' % max(36, (b - a) * 6.6 + 12))
        p = b
    return ''.join(out) + esc(ex[p:])


# 뜻을 보고 독일어를 쓸 때 어디까지 쓰는지(확인 쪽과 첫 쪽의 쓰는 법)
WIE = {'': '명사는 관사와 복수형까지 씁니다', 'v': '전치사와 격(+ A, + D)까지 씁니다', 'n': '관사와 전치사까지 빠짐없이 씁니다'}


def check_page(L, exam, items, no):
    """70단어 묶음 뒤의 확인 쪽. items: [(번호, 낱말)]. 단어 쪽마다 뜻 쓰기 둘과 문장 하나를 고른다(늘 같은 문항).
    마지막 묶음이 짧으면 문장 7개, 뜻 쓰기 14개가 될 때까지 쪽을 돌아가며 더 고른다."""
    seed = '%s-%s' % (L['id'], 'x' if exam else 'a')

    def short(w):                                         # 뜻과 품사 표시가 한 줄에 들어가는 낱말만
        mean, _, pos = meanings(w)
        return _wide(mean) + (.68 * _wide(pos) + .6 if pos and pos != '명사' else 0) <= 21
    days = [_order(items[k:k + PER], seed) for k in range(0, len(items), PER)]
    A, B, used = [], [], set()

    def take(out, ok, want, each):                        # 쪽마다 each 개씩, want 개가 될 때까지
        while len(out) < want:
            got = 0
            for day in days:
                for x in [x for x in day if x[0] not in used and ok(x[1])][:each]:
                    if len(out) < want:
                        out.append(x); used.add(x[0]); got += 1
            if not got:
                break
    take(B, cloze, 7, 1)
    take(A, short, 14, 2)
    A, B = _order(A, seed + 'A'), _order(B, seed + 'B')

    def qa(n, w):
        mean, _, pos = meanings(w)
        tag = '<span class="pos">%s</span>' % esc(pos) if pos and pos != '명사' else ''
        return '<div class="qa"><div class="q">%s%s</div><span class="n">%s</span></div>' % (esc(mean), tag, num(n))

    def qb(n, w):
        return '<div class="qb"><p class="s" lang="de">%s</p><p class="t">%s</p><span class="n">%s</span></div>' % (
            cloze(w), esc(w.get('exKo', '')), num(n))
    head = head_block(L, exam, '<span>확인</span>%s–%s' % (num(items[0][0]), num(items[-1][0])), True).replace('공부한 날', '푼 날')
    return ('<div class="pg tp" id="p%d">%s<div class="sh">'
            '<div class="c c1">단어 쪽을 보지 않고 풉니다. 다 풀면 문항 옆 번호의 단어를 찾아 맞춰 봅니다.</div>'
            '<div class="sc"><b>맞힌 수</b><span></span>/ %d</div></div><div class="tb">'
            '<section><h3><b>1</b>뜻을 보고 독일어로 쓰기<span>%s</span></h3><div class="ta">%s</div></section>'
            '<section><h3><b>2</b>문장 완성하기<span>해석을 보고 빈칸에 알맞은 꼴로 씁니다</span></h3><div class="tq">%s</div></section>'
            '<section><h3><b>3</b>틀린 단어 다시 쓰기</h3><div class="tc"><div></div><div></div><div></div><div></div></div></section>'
            '</div>%s</div>') % (
        no, head, len(A) + len(B), WIE[kombi(items[0][1])], ''.join(qa(n, w) for n, w in A), ''.join(qb(n, w) for n, w in B), foot_block(no))


# ---------------------------------------------------------------- 쪽 번호
def page_of(no):
    """단어 번호 → 그 단어가 있는 쪽. 첫 쪽이 1쪽이고, 70단어 묶음마다 뒤에 확인 쪽이 하나 끼어 있다."""
    k = no - 1
    return 2 + k // PER + k // (PER * UNIT)


def last_page(n):
    """단어 쪽과 확인 쪽을 합친 마지막 쪽 번호(n: 단어 수)"""
    return 1 + -(-n // PER) + -(-n // (PER * UNIT))


def units(n):
    """차례 한 칸씩: (첫 단어, 끝 단어, 쪽)"""
    step = UNIT * PER
    return [(a + 1, min(n, a + step), page_of(a + 1)) for a in range(0, n, step)]


GRP = {'verben': '동사와 전치사', 'nomen': '명사와 동사'}          # 결합 표현의 묶음(레벨의 grp)


def front_page(D, L, exam, words, last):
    """첫 쪽: 제목, 쓰는 법, 기호, 차례. last 는 단어 쪽의 마지막 쪽 번호."""
    n = len(words)
    text = ' '.join(w['de'] for w in words)
    k = kombi(words[0])
    sign = [] if k else [('<u class="gm">der</u> <u class="gf">die</u> <u class="gn">das</u>',
             '파랑 남성, 노랑 여성, 초록 중성'),
            ('Baum<span class="s">, %s</span>' % soften('⸚e'), '복수형에서 모음이 바뀜 (Bäume)')]
    if re.search(r', /( |$)', text):
        sign.append(('Milch<span class="s">, /</span>', '복수형 없이 쓰는 명사'))
    if '(Pl)' in text:
        sign.append(('Eltern <span class="s">(Pl)</span>', '복수형으로만 쓰는 명사'))
    if '|' in text:
        sign.append((soften('an|rufen'), '분리 동사. | 앞이 떨어집니다'))
    if re.search(r'\+ [ADG]', text):
        sign.append(('<span class="s">+ D, + A</span>', '3격, 4격과 함께 씁니다') if k else ('<span class="s">+ D, + A, + G</span>', '3격, 4격, 2격과 함께 씁니다'))
    if k == 'v':
        sign.append(('<span class="s">Worauf?</span>', '전치사 뒤를 묻는 의문사'))
    if any(synonyms(w) for w in words):
        sign.append(('<span class="s">= entscheiden</span>', '바꿔 쓸 수 있는 말') if k else ('<span class="s">= unbedingt</span>', '뜻이 같거나 비슷한 말'))
    if any(w.get('vc') for w in words):
        sign.append(('<span class="s">e→i</span>', 'du, er/sie/es에서 바뀌는 모음'))
    if not exam and any(w.get('x') for w in words):
        sign.append(('<span class="st">★</span>', '시험용 PDF에도 있는 시험 필수 단어'))
    if any((pair(w['de']) or ('', ''))[1].startswith('die -in') for w in words):
        sign.append(('<span class="fm">%s</span>' % line_html('die -in, -nen'), '여성형 (die Lehrerin, -nen)'))
    sign.append(('<i>1</i><i>3</i><i>7</i>', '복습에서 맞히면 표시'))
    us = units(n)
    per_col = max(4, -(-len(us) // 4))
    toc = ''.join('<a href="#p%d">%s–%s<b>%d<i>쪽</i></b></a>' % (p, num(a), num(b), p) for a, b, p in us)
    desc = esc(L.get('desc') or '%s단어' % num(n))
    if exam:
        desc = '%s 필수 단어 %s개' % (esc((D['exam'][L['id']]).get('name', '')), num(n))
    d = []
    for y, r in enumerate(QR.split()):
        bits = bin(int(r, 16))[2:].zfill(33)
        d += ['M%d %dh%dv1h-%dz' % (m.start(), y, len(m.group()), len(m.group())) for m in re.finditer('1+', bits)]
    qr = '<svg viewBox="0 0 33 33" shape-rendering="crispEdges"><path fill="#1f2e4a" d="%s"/></svg>' % ''.join(d)
    return ('<div class="pg fp" id="p1"><div class="top"><img src="file://%s" alt=""><span class="br">SODA Vokalab</span>'
            '<span class="ac">Sophia Deutsch Akademie</span></div>'
            '<h1>%s%s</h1><div class="lv">%s</div><p class="ds">%s</p>'
            '<a class="qr" href="%s">%s발음 듣기와 테스트는<br>Vokalab 앱에서</a>'
            '<section><h2>쓰는 법</h2><ol>'
            '<li>하루에 한 쪽, 10단어씩 익힙니다. 공부한 날과 복습할 날(1일, 3일, 7일 뒤)을 쪽 위에 적어 둡니다.</li>'
            '<li>가운데 점선을 따라 종이를 뒤로 접습니다. 독일어 쪽을 보고 뜻을 말한 뒤 종이를 뒤집어 확인합니다.</li>'
            '<li>뜻 쪽을 보고 독일어를 빈 자리에 씁니다. %s.</li>'
            '<li>복습하는 날에는 다시 가리고 말해 봅니다. 맞힌 단어는 그날의 동그라미(1 · 3 · 7)에 표시합니다.</li>'
            '<li>70단어마다 있는 확인 쪽은 단어 쪽을 보지 않고 풉니다. 문항 옆 번호의 단어를 찾아 맞춰 봅니다.</li></ol></section>'
            '<section><h2>기호</h2><dl class="lg" style="margin:0">%s</dl></section>'
            '<section><h2>차례</h2><div><div class="toc" style="--th:%.1fpt;grid-template-rows:repeat(%d,auto);grid-template-columns:repeat(4,1fr)">%s</div>'
            '<p class="more"><a href="#p%d"><b>찾아보기</b> ABC순 단어 목록 <b>%d</b>쪽</a><br>'
            '한 쪽에 10단어입니다. 주 70개 목표라면 한 쪽이 하루치이고, 70단어마다 확인 쪽이 있습니다. '
            '단어 번호는 Vokalab 앱과 같고, 쪽 번호는 인쇄 창에 넣는 쪽 번호와 같습니다.</p></div></section></div>') % (
        os.path.join(ROOT, 'assets', 'logo.png'), '단어장 · ' + esc(GRP[L['grp']]) if k else '단어장', '<span class="pill x">시험용</span>' if exam else '', esc(L['lv'] if k else L['label']), desc,
        APP, qr, WIE[k], ''.join('<dt>%s</dt><dd>%s</dd>' % x for x in sign), min(18, 236 / per_col), per_col, toc, last + 1, last + 1)


def pick(D, lv, exam, limit=None):
    """(레벨, 이 PDF에 넣는 단어 목록). 순서와 번호는 앱의 전체 학습·시험용 학습과 같다."""
    L = [x for x in D['levels'] if x['id'] == lv][0]
    by = {w['i']: w for w in L['words']}
    words = [by[i] for i in D['exam'][lv]['seq'] if i in by] if exam else L['words']
    return L, words[:limit] if limit else words


def build_html(D, lv, exam, limit=None):
    L, words = pick(D, lv, exam, limit)
    stars = set() if exam else set((D.get('exam') or {}).get(lv, {}).get('seq', []))
    title = 'Vokalab 단어장 %s%s' % (L['label'], ' 시험용' if exam else '')
    n = len(words)
    last = last_page(n)
    pages = [front_page(D, L, exam, words, last)]
    step = PER * UNIT
    for p in range(0, n, PER):
        pages.append(word_page(L, exam, words[p:p + PER], p, page_of(p + 1), stars))
        if (p + PER) % step == 0 or p + PER >= n:           # 70단어 묶음의 마지막 쪽 뒤에 확인 쪽
            a = p // step * step
            pages.append(check_page(L, exam, [(a + k + 1, w) for k, w in enumerate(words[a:a + step])], page_of(p + 1) + 1))
    ix, _ = index_html(words)
    tail = ('<template id="ixp" data-no="%d"><div class="pg">%s%s</div></template><div id="ix">%s</div>') % (
        last + 1, head_block(L, exam, '<span>찾아보기</span><span class="gw" style="font-family:var(--la);margin:0"></span>'),
        foot_block(0), ix)
    tail += ('<div id="hp" lang="de" style="position:absolute;left:0;top:0;width:60pt;visibility:hidden;font:9pt/12pt VLora;'
             'hyphens:auto">Arbeitsbedingungen und</div>')
    body = ''.join(pages) + tail
    return title, ('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>%s</title>'
                   '<style>%s%s</style></head><body>%s<script>%s</script>'
                   '</body></html>') % (esc(title), fonts_css(set(re.sub(r'<[^>]+>', '', body)) | set('0123456789–¨-')), CSS + (CSS_N if kombi(words[0]) == 'n' else ''),
                                        body, FIT), n


# ---------------------------------------------------------------- 글꼴
# Chrome 은 가변 글꼴과 OTF(CFF) 글꼴을 PDF 에 글자마다 따로 그리는 방식(Type 3)으로 넣어 파일이 몇 배 커진다.
# 그래서 고정 굵기의 TrueType 글꼴을 만들어 쓴다(처음 한 번만 만들고 임시 폴더에 둔다).
# fontTools 가 없거나 변환에 실패하면 시스템 글꼴을 그대로 쓴다(모양은 같고 파일만 커진다).
# 아래의 _find_font, _otf_to_ttf, _brotli_shim, _ranges 와 chrome 은 grammatik/tools/pdf-build.py(Syntalab PDF)도 가져다 쓴다.
FONT_DIR = os.path.join(tempfile.gettempdir(), 'vokalab-pdf-fonts-1')
INTER = {400: 'Regular', 600: 'SemiBold', 700: 'Bold'}
LORA = {400: 'Regular', 700: 'Bold'}
PRET = (400, 600)


def _find_font(names):
    for d in ('/usr/share/fonts', '/usr/local/share/fonts', os.path.expanduser('~/.fonts'),
              os.path.expanduser('~/.local/share/fonts'), '/Library/Fonts', os.path.expanduser('~/Library/Fonts'),
              'C:\\Windows\\Fonts'):
        for base, _, files in os.walk(d):
            for n in names:
                if n in files:
                    return os.path.join(base, n)
    return None


def _otf_to_ttf(font):
    from fontTools.pens.cu2quPen import Cu2QuPen
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    from fontTools.ttLib import newTable
    order = font.getGlyphOrder()
    gs = font.getGlyphSet()
    glyf = newTable('glyf')
    glyf.glyphOrder = order
    glyf.glyphs = {}
    for name in order:
        pen = TTGlyphPen(gs)
        gs[name].draw(Cu2QuPen(pen, 1.0, reverse_direction=True))
        glyf.glyphs[name] = pen.glyph()
    font['loca'] = newTable('loca')
    font['glyf'] = glyf
    del font['CFF ']
    if 'VORG' in font:
        del font['VORG']
    glyf.compile(font)
    hmtx = font['hmtx']
    for name in order:
        g = glyf.glyphs[name]
        hmtx[name] = (hmtx[name][0], getattr(g, 'xMin', 0) or 0)
    mp = font['maxp']
    mp.tableVersion = 0x00010000
    for k in ('maxZones', 'maxTwilightPoints', 'maxStorage', 'maxFunctionDefs', 'maxInstructionDefs',
              'maxStackElements', 'maxSizeOfInstructions', 'maxComponentElements', 'maxComponentDepth'):
        setattr(mp, k, 1 if k == 'maxZones' else 0)
    post = font['post']
    post.formatType = 3.0
    font.sfntVersion = '\x00\x01\x00\x00'


def _brotli_shim():
    """파이썬에 brotli 가 없으면 node 로 woff2 를 푼다."""
    try:
        import brotli  # noqa: F401
        return True
    except ImportError:
        pass
    if not shutil.which('node'):
        return False
    import types
    mod = types.ModuleType('brotli')
    js = ('const c=[];process.stdin.on("data",d=>c.push(d)).on("end",()=>process.stdout.write('
          'require("zlib").brotliDecompressSync(Buffer.concat(c))))')
    mod.decompress = lambda data: subprocess.run(['node', '-e', js], input=bytes(data),
                                                 stdout=subprocess.PIPE, check=True).stdout
    sys.modules['brotli'] = mod
    return True


def _ranges(text):
    out = []
    for part in text.split(','):
        part = part.strip().lower().replace('u+', '')
        if not part:
            continue
        a, _, b = part.partition('-')
        out.append((int(a, 16), int(b or a, 16)))
    return out


def fonts_css(chars):
    """고정 TrueType 글꼴을 준비하고 @font-face 규칙을 돌려준다. 실패하면 Pretendard 원본 CSS 만 쓴다."""
    plain = '@import url("file://%s");' % os.path.join(ROOT, 'assets', 'pretendard.css')
    try:
        from fontTools.ttLib import TTFont
        from fontTools.varLib import instancer
    except ImportError:
        return plain
    os.makedirs(FONT_DIR, exist_ok=True)
    css = []

    def face(family, weight, path, extra=''):
        css.append('@font-face{font-family:%s;font-weight:%d;src:url("file://%s") format("truetype");%s}'
                   % (family, weight, path, extra))

    try:
        for w, n in INTER.items():
            out = os.path.join(FONT_DIR, 'Inter-%d.ttf' % w)
            if not os.path.exists(out):
                src = _find_font(['Inter-%s.otf' % n, 'Inter-%s.ttf' % n])
                if not src:
                    raise RuntimeError('Inter 글꼴 없음')
                f = TTFont(src)
                if 'CFF ' in f:
                    _otf_to_ttf(f)
                f.save(out)
            face('VInter', w, out)
        for w, n in LORA.items():
            out = os.path.join(FONT_DIR, 'Lora-%d.ttf' % w)
            if not os.path.exists(out):
                src = _find_font(['Lora-Variable.ttf', 'Lora[wght].ttf', 'Lora-VariableFont_wght.ttf'])
                if src:
                    f = instancer.instantiateVariableFont(TTFont(src), {'wght': w})
                else:
                    src = _find_font(['Lora-%s.ttf' % n])
                    if not src:
                        raise RuntimeError('Lora 글꼴 없음')
                    f = TTFont(src)
                f.save(out)
            face('VLora', w, out)
        if not _brotli_shim():
            raise RuntimeError('woff2 를 풀 수 없음(brotli·node 없음)')
        src_css = open(os.path.join(ROOT, 'assets', 'pretendard.css'), encoding='utf-8').read()
        need = {ord(c) for c in chars}
        for m in re.finditer(r'@font-face\{[^}]*?src:url\("fonts/([0-9a-f]+)\.woff2"\)[^}]*?unicode-range:([^}]+)\}',
                             src_css):
            name, rng = m.group(1), m.group(2).strip()
            if not any(any(a <= c <= b for a, b in _ranges(rng)) for c in need):
                continue
            for w in PRET:
                out = os.path.join(FONT_DIR, 'Pretendard-%s-%d.ttf' % (name, w))
                if not os.path.exists(out):
                    f = TTFont(os.path.join(ROOT, 'assets', 'fonts', name + '.woff2'))
                    f = instancer.instantiateVariableFont(f, {'wght': w})
                    f.flavor = None
                    f.save(out)
                face('VPretendard', w, out, 'unicode-range:%s;' % rng)
    except Exception as e:                                # noqa: BLE001
        print('글꼴 변환을 건너뜁니다(%s). 시스템 글꼴을 그대로 써서 PDF가 커집니다.' % e, file=sys.stderr)
        return plain
    return ''.join(css)


# ---------------------------------------------------------------- PDF
def chrome():
    for c in [os.environ.get('CHROME'), 'google-chrome', 'chromium', 'chromium-browser', 'chrome',
              '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']:
        if c and (os.path.isfile(c) or shutil.which(c)):
            return c
    sys.exit('Chrome 또는 Chromium 을 찾지 못했습니다. 환경 변수 CHROME 에 실행 파일 경로를 넣어 주세요.')


def finish(pdf, title, outline, report):
    """책갈피와 문서 정보를 넣고, 문서 안 링크를 쪽을 직접 가리키게 바꾼다."""
    import pikepdf
    pages = list(pdf.pages)
    top = float(pages[0].MediaBox[3])
    # Chrome 은 링크를 「이름 붙은 자리」로 적는데, 핸드폰의 PDF 뷰어 가운데에는 이것을 따라가지 못하는 것이 있다.
    # 그래서 /Dest 에 쪽과 위치를 직접 적는다(grammatik/tools/pdf-build.py 와 같은 방식).
    named = pdf.Root.get('/Dests')
    idx = {pg.objgen: i for i, pg in enumerate(pages)}
    lost = links = 0
    for pg in pages:
        for a in pg.get('/Annots') or []:
            d = a.get('/Dest')
            if not isinstance(d, (pikepdf.Name, pikepdf.String)):
                continue
            links += 1
            t = named.get('/' + str(d).lstrip('/')) if named is not None else None
            if not isinstance(t, pikepdf.Array) or t[0].objgen not in idx:
                lost += 1
                continue
            a.Dest = pikepdf.Array([t[0], pikepdf.Name.XYZ, 0, top, 0])
    if '/Dests' in pdf.Root:
        del pdf.Root['/Dests']
    with pdf.open_outline() as ol:
        def item(text, no):
            return pikepdf.OutlineItem(text, no - 1, 'XYZ', left=0, top=top)
        ol.root.append(item('쓰는 법과 차례', 1))
        words = item('단어', 2)
        words.children.extend(item('%s–%s' % (num(a), num(b)), p) for a, b, p in outline)
        ol.root.append(words)
        if report.get('letters'):
            ix = item('찾아보기', report['letters'][0][1])
            ix.children.extend(item(a, p) for a, p in report['letters'])
            ix.is_closed = True
            ol.root.append(ix)
    for k in list(pdf.docinfo.keys()):                    # 만든 시각을 빼서, 내용이 같으면 파일도 같게
        del pdf.docinfo[k]
    for k, v in DOCINFO.items():
        pdf.docinfo[k] = v
    pdf.docinfo['/Title'] = title
    pdf.Root.PageMode = pikepdf.Name.UseOutlines
    pdf.Root.Lang = pikepdf.String('ko-KR')
    pdf.Root.ViewerPreferences = pikepdf.Dictionary(DisplayDocTitle=True)
    if lost:
        print('주의: 갈 곳을 찾지 못한 링크가 %d개 있습니다.' % lost, file=sys.stderr)
    return links


DOCINFO = {'/Author': 'Sophia Deutsch Akademie', '/Subject': '접어서 가리기 + 예문', '/Creator': 'tools/vokalab_pdf.py'}


def to_pdf(html_path, pdf_path, title, outline):
    """인쇄하고 다듬는다. → 화면 코드(FIT)의 보고 {left, wide, widest, small, hyph, cut, gap, near, fem, dict, pages, letters}"""
    tmp = pdf_path + '.tmp'
    subprocess.run([chrome(), '--headless=new', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer',
                    '--disable-pdf-tagging', '--virtual-time-budget=600000', '--print-to-pdf=' + tmp,
                    'file://' + html_path],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=1800)
    try:                                                  # 다시 압축해 크기를 줄이고 책갈피와 문서 정보를 넣는다
        import pikepdf
        pikepdf.settings.set_flate_compression_level(9)
        with pikepdf.open(tmp) as pdf:
            said, n = str(pdf.docinfo.get('/Title', '')), len(pdf.pages)
            report = json.loads(said[4:]) if said.startswith('FIT ') else {}
            finish(pdf, title, outline, report)
            pdf.save(pdf_path, compress_streams=True, recompress_flate=True, deterministic_id=True,
                     object_stream_mode=pikepdf.ObjectStreamMode.generate)
        os.remove(tmp)
    except ImportError:
        print('pikepdf 가 없어 책갈피를 넣지 못했고 링크를 고치지 못했습니다. pikepdf 를 설치하고 다시 만들어 주세요.', file=sys.stderr)
        os.replace(tmp, pdf_path)
        return {}
    name = os.path.basename(pdf_path)
    if not report:
        sys.exit('%s: 줄을 맞추는 코드가 끝나지 않았습니다(%s).' % (name, said[:200]))
    if report['pages'] != n:
        sys.exit('%s: 쪽 수가 맞지 않습니다(계산 %d, 실제 %d).' % (name, report['pages'], n))
    if not report['dict']:
        print('주의: Chrome 이 독일어 음절 사전을 불러오지 못해 띄어쓰기가 벌어진 줄이 남았습니다 (%s).' % name, file=sys.stderr)
    if report['left']:
        print('주의: 줄 높이에 맞추지 못한 칸이 %d개 있습니다 (%s).' % (report['left'], name), file=sys.stderr)
    if report.get('ixlong'):
        print('주의: 찾아보기의 칸보다 긴데 나눌 자리를 찾지 못한 낱말이 있습니다. JOINT 에 적어 주세요: %s (%s).' % (
            ', '.join(report['ixlong']), name), file=sys.stderr)
    if report.get('tover'):
        print('주의: 확인 쪽에서 넘치는 곳이 %d곳 있습니다 (%s).' % (report['tover'], name), file=sys.stderr)
    return report


def stats(D):
    import random
    random.seed(3)
    for L in D['levels']:
        tot = miss = 0
        bad = []
        for w in L['words']:
            tot += 1
            if not spans_of(w):
                miss += 1
                bad.append((w['de'], w.get('ex', '')))
        print('%s: %d개 중 예문에서 단어를 찾지 못한 것 %d개 (%.1f%%)' % (L['id'], tot, miss, 100.0 * miss / tot))
        for de, ex in random.sample(bad, min(len(bad), int(os.environ.get('SHOW', '0')))):
            print('    %-34s %s' % (de[:34], ex[:80]))


def main():
    ap = argparse.ArgumentParser(description='Vokalab 암기용 PDF 만들기')
    ap.add_argument('levels', nargs='*', help='a12 b1 b2 c1 biz pfl mus phi kun tec med ges vpa vpb1 vpb2 vpc nva nvb1 nvb2 nvc (비우면 전부)')
    ap.add_argument('--exam', action='store_true', help='시험용만')
    ap.add_argument('--all', action='store_true', help='전체 단어만')
    ap.add_argument('--out', default=OUT, help='PDF를 둘 폴더')
    ap.add_argument('--limit', type=int, help='앞에서부터 이 개수만(시험 인쇄)')
    ap.add_argument('--keep-html', action='store_true', help='중간 HTML을 지우지 않음')
    ap.add_argument('--stats', action='store_true', help='예문 굵은 글씨 표시 비율 출력')
    a = ap.parse_args()
    D = load()
    if a.stats:
        return stats(D)
    os.makedirs(a.out, exist_ok=True)
    kinds = [True] if a.exam else [False] if a.all else [False, True]
    for lv in a.levels or [x['id'] for x in D['levels']]:
        for exam in kinds:
            if exam and not (D.get('exam') or {}).get(lv):
                continue                                   # 시험용 목록이 없는 묶음(분야별 단어 8개)
            title, doc, n = build_html(D, lv, exam, a.limit)
            fd, hp = tempfile.mkstemp(suffix='.html', prefix='vokalab-pdf-')
            with os.fdopen(fd, 'w', encoding='utf-8') as f:
                f.write(doc)
            out = os.path.join(a.out, 'vokalab-%s-%s.pdf' % (lv, 'exam' if exam else 'all'))
            r = to_pdf(hp, out, title, units(n))
            if a.keep_html:
                print('   html:', hp)
            else:
                os.remove(hp)
            print('%s  단어 %d개, %d쪽, %.1f MB  (넓은 띄어쓰기 %d곳, 가장 넓은 곳 %.2f · 가장 작게 줄인 칸 %d%% · 음절 나눔 %d곳, 그 가운데 제시 단어 %d곳 · 예문과의 간격을 다 넓히지 못한 칸 %d곳, 가장 좁은 곳 %.1fpt · 여성형 %d개, 아래 줄로 내린 것 %d개)' % (
                os.path.basename(out), n, r.get('pages', 0), os.path.getsize(out) / 1e6, r.get('wide', 0),
                r.get('widest', 0), round(100 * r.get('small', 1)), r.get('hyph', 0), r.get('cut', 0),
                r.get('near', 0), r.get('gap', 0), *r.get('fem', (0, 0))), flush=True)


if __name__ == '__main__':
    main()
