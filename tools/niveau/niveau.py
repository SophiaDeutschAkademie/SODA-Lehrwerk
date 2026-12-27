#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""지문 난도 재기. 독일어 글의 문장 구조를 공식 시험 지문의 값과 견줍니다. 기준과 쓰는 법은 README.md에 있습니다.

  python3 tools/niveau/niveau.py erwachsene/tools/src/b1-2/3.txt     교재 원고 하나 (단계와 글 종류를 원고에서 읽음)
  python3 tools/niveau/niveau.py erwachsene/tools/src/b1-2/          단계 전체 (글마다 한 줄, 끝에 종류별로 합친 값)
  python3 tools/niveau/niveau.py 글.txt --stufe B1 --sorte 기사       보통 글 하나
  python3 tools/niveau/niveau.py 글.txt --pruefung "telc B1" --teil LV2     모의고사 지문을 같은 파트의 공식 지문과 견줌
  python3 tools/niveau/niveau.py --tafel                             기준값 표

  --saetze 5   가장 복잡한 문장 다섯 개를 함께 보여 줌
  글 종류: 기사, 편지, 규정, 의견, 대화, 인터뷰, 방송, 강연 (의견을 듣기 글로 재려면 --hoeren)
"""
import sys, os, re, json, lzma, math, collections
from functools import lru_cache

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
sys.dont_write_bytecode = True
import satz as SZ  # noqa: E402

R = json.load(open(os.path.join(HIER, 'daten', 'referenz.json'), encoding='utf-8'))
KRIT, WORT = R['kriterien'], R['wort']
NAME = dict(MLT='주절 단위', MLC='절 길이', NST='종속절', REL='관계절', KL='문장 괄호', VF='전장', AT='명사 앞 수식어',
            EPA='확장 분사구', GEN='2격', PAS='수동태', LW='긴 단어', V2='A2 넘는 단어')
DIM = [['MLT', 'MLC'], ['NST', 'REL'], ['KL', 'VF'], ['AT', 'EPA', 'GEN', 'PAS']]
GLEICH = {'A2': ['A2'], 'A2B1': ['A2', 'B1'], 'B1': ['B1'], 'B2': ['B2'], 'C1': ['C1', 'TDF'], 'TDF': ['C1']}
SORTE = {'기사': 'Presse', '설명문': 'Presse', 'artikel': 'Presse', '편지': 'Brief', '메일': 'Brief', 'brief': 'Brief', 'mail': 'Brief',
         '규정': 'Regel', '안내문': 'Regel', 'regel': 'Regel', '의견': 'Meinung', 'meinung': 'Meinung', '대화': 'Dialog', 'dialog': 'Dialog',
         '인터뷰': 'Interview', '토론': 'Interview', 'interview': 'Interview', '방송': 'Ansage', '안내방송': 'Ansage', 'ansage': 'Ansage',
         '강연': 'Vortrag', '강의': 'Vortrag', 'vortrag': 'Vortrag'}
KO = {'Presse': '기사·설명문', 'Brief': '편지·메일', 'Regel': '규정·안내문', 'Meinung': '의견', 'Dialog': '대화', 'Interview': '인터뷰·토론',
      'Ansage': '안내 방송·음성 메시지', 'Vortrag': '강연·강의'}
HOEREN = ('Dialog', 'Interview', 'Ansage', 'Vortrag')


# ---------- 문장 구조 ----------
def zeilen(t):
    """제목, 주소, 인사 줄은 빼고 끝맺은 문장이 있는 줄만"""
    out = []
    for z in t.split('\n'):
        z = re.sub(r'[*\u00ad]', '', z.strip())
        if z and re.search(r'[.!?…:]["“”»\')\]]*(\s|$)', z):
            out.append(z)
    return '\n'.join(out)


def werte(texte, mit=False):
    texte = [zeilen(t) for t in texte]
    SZ.ergaenze(sorted(set(re.findall(r'(?<![A-Za-zÄÖÜäöüß-])[a-zäöüß]{7,}(?![A-Za-zÄÖÜäöüß-])', ' '.join(texte)))))
    S = [s for t in texte for z in t.split('\n') for s in SZ.saetze(z)]
    P = [(s, SZ.satz(s)) for s in S]
    P = [(s, r) for s, r in P if r]
    if not P:
        return None
    E = [r for _, r in P]
    n = len(E); W = sum(r['n'] for r in E); F = max(1, sum(r['fin'] for r in E))
    KL = [x for r in E for x in r['kl'] + r['nskl']]; VF = [x for r in E for x in r['vf']]
    V = [r for r in E if r['fin']]; Wv = sum(r['n'] for r in V); T = max(1, sum(max(1, r['hs']) for r in V))
    ns = sum(r['ns'] + r['inf'] for r in E)
    d = dict(saetze=n, woerter=W, SL=W / n, MLT=Wv / T, MLC=Wv / F, NST=100 * ns / T, REL=100 * sum(r['rel'] for r in E) / n,
             KL=sum(KL) / len(KL) if KL else 0, VF=sum(VF) / len(VF) if VF else 0, AT=100 * sum(r['attr'] for r in E) / W,
             EPA=100 * sum(r['epa'] for r in E) / n, GEN=100 * sum(r['gen'] + r['pgen'] for r in E) / W,
             PAS=100 * sum(r['pas'] for r in E) / F, LW=100 * sum(r['lang'] for r in E) / W)
    d.update(wortstufen(' '.join(texte)))
    if mit:
        d['P'] = P
    return d


# ---------- 단어 (Vokalab 단어 목록의 레벨) ----------
VOR = ('ab an auf aus bei ein fest fort her hin los mit nach vor weg weiter zu zurück zusammen durch um über unter wieder heraus hinaus herum '
       'hinein herein heran herunter hinunter hinauf herauf vorbei voran voraus entgegen gegenüber teil statt da dabei dazu frei bereit bekannt kennen').split()


@lru_cache(maxsize=None)
def _lex():
    lies = lambda f: json.loads(lzma.open(os.path.join(HIER, 'daten', f)).read().decode('utf-8'))
    d = lies('woerter.json.xz')
    L = d['LEM']
    L.update((k, k) for k in d['SELBST'])
    return L, lies('stufen.json.xz'), set(d['HAEUFIG']), set(d['BEKANNT'].split(' '))


def _cand(w):
    L = _lex()[0]
    c = [L[x].lower() for x in (w, w.lower(), w.lower().capitalize()) if x in L]
    return list(dict.fromkeys(c + [w.lower()]))


def _morph(w):
    lw = w.lower(); o = []
    for a in ('innen', 'in', 'nen', 'chen', 'lein'):
        if lw.endswith(a) and len(lw) - len(a) >= 4:
            o.append(lw[:-len(a)])
    for a in ('erer', 'eren', 'erem', 'eres', 'ere', 'sten', 'ster', 'stes', 'ste', 'en', 'er', 'es', 'em', 'e', 'n', 's', 'st', 't'):
        if lw.endswith(a) and len(lw) - len(a) >= 4:
            o.append(lw[:-len(a)])
    if lw.startswith('un') and len(lw) > 5:
        o += [lw[2:]] + _cand(lw[2:])
    return o


@lru_cache(maxsize=None)
def _base(w):
    X = _lex()[1]
    for c in _cand(w):
        if c in X:
            return X[c]
    for m in _morph(w):
        if m in X:
            return X[m]
        for c in _cand(m):
            if c in X:
                return X[c]
    return None


@lru_cache(maxsize=None)
def _comp(w):
    lw = w.lower(); best = None
    if '-' in lw:
        ls = [(_base(p) or _comp(p)) for p in lw.split('-') if len(p) > 2]
        return max(ls) if ls and all(ls) else None
    for i in range(3, len(lw) - 2):
        b = lw[i:]; lb = _base(b) if len(b) >= 3 else None
        if not lb:
            continue
        a = lw[:i]
        for f in ('', 's', 'es', 'n', 'en', 'er', 'e'):
            if f and not a.endswith(f):
                continue
            s = a[:len(a) - len(f)] if f else a
            if len(s) < 3 and s not in VOR:
                continue
            la = 2 if s in VOR else (_base(s) if len(s) >= 3 else None)
            if not la and len(s) >= 7:
                la = _comp(s)
            if la:
                v = max(la, lb); best = v if best is None else min(best, v)
    return best


@lru_cache(maxsize=None)
def wortstufe(w):
    """2 = A1/A2, 3 = B1, 4 = B2, 5 = C1, 6 = 목록에 없는 말, 0 = 이름"""
    b = _base(w) or _comp(w)
    if b:
        return b
    L, _, H, B = _lex()
    if w.lower() in H or any(c in H for c in _cand(w)):
        return 2
    if w[:1].isupper() and w.lower() not in B and not any(x in L for x in (w, w.lower(), w.lower().capitalize())):
        return 0
    return 6


ZAHLWORT = re.compile(r'(?:ein|eins|zwei|drei|vier|fünf|sechs?|sieben|sieb|acht|neun|zehn|elf|zwölf|zwan|und|zig|ßig|hundert|tausend)+(?:e|er|te[nr]?|ste[nr]?)?')


def wortstufen(t):
    namen = set()
    for m in re.finditer(r'\b(?:Herrn?|Frau|Dr\.|Prof\.|Familie)\s+((?:Dr\.\s+)?[A-ZÄÖÜ][\wäöüß\-]+(?:\s[A-ZÄÖÜ][\wäöüß\-]+)?)', t):
        namen |= set(m.group(1).split())
    c = collections.Counter(); ueber = collections.Counter()
    for w in re.findall(r'[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*', t):
        if len(w) == 1 or w in namen:
            continue
        s = wortstufe(w)
        if s:
            c[s] += 1
            if s > 3 and not ZAHLWORT.fullmatch(w.lower()):
                ueber[w] += 1
    n = max(1, sum(c.values()))
    return dict(V2=100 * sum(c[k] for k in (3, 4, 5, 6)) / n, V3=100 * sum(c[k] for k in (4, 5, 6)) / n, schwer=ueber)


# ---------- 기준값과 편차 ----------
def index(w, mod, g):
    I = R['index']
    v = [(w[k] - m) / s for k, m, s in zip(I['ks'], I['mu'], I['sd'])] + [1.0 if [mod, g] == x else 0.0 for x in I['gs']]
    return I['ym'] + sum(a * b for a, b in zip(I['b'], v))


@lru_cache(maxsize=None)
def referenz(stufe, mod, g, pruef='', teil=''):
    """기준값: 같은 시험의 같은 파트(있으면) + 같은 레벨 · 같은 글 종류의 공식 지문 + 레벨과 글 종류로 어림한 값"""
    O = R['offiziell']; r = {}; quellen = 0
    g1 = [x for x in O if x['pruef'] == pruef and x['teil'] == teil]
    g2 = [x for x in O if x['pruef'] != pruef and x['stufe'] in GLEICH[stufe] and x['g'] == g and x['mod'] == mod]
    for k in KRIT + WORT + ['IX']:
        rest = [sum(x['w'][k] for x in g2) / len(g2)] if g2 else []
        e = R['e3'][mod].get(stufe, {}).get(g, {}).get(k)
        if e is not None:
            rest.append(e)
        a = sum(rest) / len(rest) if rest else None
        if g1:
            b = sum(x['w'][k] for x in g1) / len(g1); q = len(g1) / (len(g1) + 2)
            a = b if a is None else q * b + (1 - q) * a
        r[k] = a
    return r, len(g1), len(g2)


def urteil(w, stufe, mod, g, pruef='', teil=''):
    r, n1, n2 = referenz(stufe, mod, g, pruef, teil)
    kap = lambda x: max(-3.0, min(3.0, x))
    w = dict(w, IX=index(w, mod, g))
    z = {k: (w[k] - r[k]) / R['streuung'][k][mod] for k in KRIT + WORT + ['IX']}
    D = sum(sum(kap(z[k]) for k in kk) / len(kk) for kk in DIM) / len(DIM)
    s = R['skala']
    E = (D / s['ta'] + kap(z['IX']) / s['tb']) / 2 / s['te']
    z['D'] = D
    W = (kap(z['LW']) + (kap(z['V2']) + kap(z['V3'])) / 2) / 2 / s['tw']
    return E, W, z, r, n1, n2


def wort(e):
    a = abs(e)
    return '적합' if a <= 1.64 else ('조금 ' if a <= 2.5 else '') + ('어려움' if e > 0 else '쉬움')


UNTER = {'A2': None, 'B1': 'A2', 'B2': 'B1', 'C1': 'B2'}


def stufenurteil(w, stufe, haelfte, mod, g):
    """교재 단계의 판정. ○.2는 그 레벨의 기준값, ○.1은 아래 레벨 값과 이 레벨 값 사이를 알맞은 범위로 봅니다.
    A1은 기준값이 없어서 A2보다 어렵지 않은지만 봅니다. 돌려주는 값: 판정에 쓴 문장 편차, 단어 편차, 레벨 값, 자세한 값"""
    s = 'A2' if stufe == 'A1' else stufe
    E, W, z, r, _, _ = urteil(w, s, mod, g)
    e, v = E, W
    if stufe == 'A1' or (stufe == 'A2' and haelfte == 1):
        e, v = max(0.0, E), max(0.0, W)
    elif haelfte == 1:
        E2, W2 = urteil(w, UNTER[stufe], mod, g)[:2]
        e = E if E > 0 else min(0.0, max(E, E2)); v = W if W > 0 else min(0.0, max(W, W2))
    return e, v, E, W, z, r


# ---------- 교재 원고에서 글 꺼내기 ----------
def manuskript(t):
    """원고이면 (레벨, 1 또는 2, [(글 종류, 제목, 글)]), 아니면 None"""
    m = re.search(r'^@id\s+(?:[sb]-)?([abc][12])-(\d)', t, re.M)
    if not m:
        return None
    out = []; L = t.split('\n'); i = 0
    while i < len(L):
        z = L[i]; i += 1
        m2 = re.match(r'--[SB]?\s*dialog\s+(.*)', z)
        m3 = re.match(r'text\s+(artikel|mail|notiz|zettel|chat|aushang)\s*\|?\s*(.*)', z)
        m4 = re.match(r'audio\s*\|\s*(.*)', z)
        if m2 or m4:
            R_ = []
            while i < len(L) and (L[i].startswith('>') if m4 else not re.match(r'(--|==)', L[i])):
                q = re.match(r'(?:>\s*)?([A-ZÄÖÜ][\w.\- ]{0,30}):\s+(.*)', L[i]); i += 1
                if q and (m4 or '|' in q.group(2)) and q.group(1) != 'N':
                    R_.append((q.group(1), q.group(2).split(' | ')[0].strip()))
            if R_:
                k = (m2 or m4).group(1); titel = k.split(' | ')
                out.append((hoersorte(R_, k), titel[1] if m2 and len(titel) > 1 else titel[0], '\n'.join(x for _, x in R_)))
        elif m3:
            Z = []
            while i < len(L) and L[i].startswith('>'):
                x = L[i][1:].strip(); i += 1
                if not re.match(r'(Von|An|Betreff|Kopie|Datum|Quelle|Quellen|Glossar|Kurz|Cc):', x):
                    Z.append(x)
            out.append((lesesorte(m3.group(1), m3.group(2), Z), m3.group(2).strip(), '\n'.join(Z)))
    return m.group(1).upper(), int(m.group(2)), out


def hoersorte(reden, kopf):
    n = collections.Counter()
    for wer, x in reden:
        n[wer] += len(x.split())
    ges = sum(n.values())
    if ges >= 150 and max(n.values()) >= 0.75 * ges:
        return 'Vortrag'
    if len(n) == 1:
        return 'Ansage'
    return 'Interview' if re.search(r'Moderator|Reporter|Interview|[Dd]iskussion|Debatte|Runder Tisch', kopf) else 'Dialog'


def lesesorte(art, titel, Z):
    if art in ('mail', 'chat', 'zettel') or (Z and re.match(r'(Liebe|Hallo|Hi\b|Sehr geehrte|Guten )', Z[0])):
        return 'Brief'
    if art == 'aushang' or re.search(r'ordnung\b|Regeln|vereinbarung|Einwilligung|Hinweise|Informationen zur|Merkblatt|Anleitung', titel):
        return 'Regel'
    return 'Meinung' if re.search(r'Meinung|Stimmen|Kommentar|Stellungnahme|Leserbrief|Forum', titel) and art != 'artikel' else 'Presse'


# ---------- 출력 ----------
def pm(x):
    return '%+.1f' % x if abs(x) >= 0.05 else '0.0'


def zahl(k, x):
    return '%.0f' % max(0, x) if k in ('NST', 'REL', 'EPA', 'PAS', 'LW', 'V2') else '%.1f' % max(0, x)


def zeigen(w, z, r, W, a):
    print('  ' + ' · '.join('%s %s(%s)%s' % (NAME[k], zahl(k, w[k]), zahl(k, r[k]), '▲' if z[k] > 1.64 else '▼' if z[k] < -1.64 else '')
                           for k in KRIT + ['LW', 'V2']))
    if W > 1.64 and w['schwer']:
        print('  B2 이상이거나 단어장에 없는 말: ' + ', '.join(x for x, _ in w['schwer'].most_common(14)))
    if a.get('saetze'):
        P = sorted(w['P'], key=lambda p: -(p[1]['n'] + 6 * (p[1]['ns'] + p[1]['inf']) + 6 * p[1]['rel']))
        for s, q in P[:int(a['saetze'])]:
            print('    %2d단어, 종속절 %d, 관계절 %d: %s' % (q['n'], q['ns'] + q['inf'], q['rel'], s.replace('·', '.')))


def lehrbuch(name, stufe, haelfte, g, texte, a, kurz=False):
    w = werte(texte, True)
    if not w or w['woerter'] < 25:
        return
    mod = 'H' if g in HOEREN else 'L'
    e, v, E, W, z, r = stufenurteil(w, stufe, haelfte, mod, g)
    s = 'A2' if stufe == 'A1' else stufe
    u = ''
    if haelfte == 1 and stufe in ('B1', 'B2', 'C1'):
        E2, W2 = urteil(w, UNTER[stufe], mod, g)[:2]
        u = ', %s 기준 문장 %s 단어 %s' % (UNTER[stufe], pm(E2), pm(W2))
    print('%s  %s%s, %d단어%s\n  문장 %s · 단어 %s (%s 기준 문장 %s 단어 %s%s)' % (
        name, KO[g], ' %d편' % len(texte) if len(texte) > 1 else '', w['woerter'], ', 짧아서 참고만' if w['woerter'] < 150 else '', wort(e), wort(v), s, pm(E), pm(W), u))
    if not kurz:
        zeigen(w, z, r, v, a)


def tafel():
    """README의 기준값 표"""
    K = ['MLT', 'MLC', 'NST', 'REL', 'KL', 'AT', 'GEN', 'PAS', 'LW', 'V2']
    for mod, gs in (('L', ('Presse', 'Meinung', 'Brief', 'Regel')), ('H', ('Dialog', 'Interview', 'Ansage', 'Vortrag'))):
        print('\n### %s\n\n| 글 종류 | 레벨 | %s | 공식 파트 |\n|---|---|%s---|' % ('읽기' if mod == 'L' else '듣기', ' | '.join(NAME[k] for k in K), '---|' * len(K)))
        for g in gs:
            for st in ('A2', 'B1', 'B2', 'C1'):
                r, _, n = referenz(st, mod, g)
                print('| %s | %s | %s | %s |' % (KO[g], st, ' | '.join(zahl(k, r[k]) for k in K), n or '어림'))


def main(argv):
    a = {}; F = []; i = 0
    while i < len(argv):
        x = argv[i]
        if x in ('--tafel', '--hoeren'):
            a[x[2:]] = True
        elif x in ('--stufe', '--sorte', '--pruefung', '--teil', '--saetze'):
            i += 1
            if i >= len(argv):
                sys.exit(x + ' 뒤에 값을 적으십시오.')
            a[x[2:]] = argv[i]
        elif x.startswith('--'):
            sys.exit('모르는 선택지입니다: ' + x)
        else:
            F.append(x)
        i += 1
    if a.get('tafel'):
        return tafel()
    if not F:
        return print(__doc__)
    dat = []
    for f in F:
        dat += [os.path.join(f, x) for x in sorted(os.listdir(f), key=lambda x: (len(x), x)) if x.endswith('.txt')] if os.path.isdir(f) else [f]
    ges = collections.OrderedDict()
    for f in dat:
        t = open(f, encoding='utf-8').read()
        name = '/'.join(os.path.abspath(f).split(os.sep)[-2:]).replace('.txt', '')
        M = None if a.get('sorte') or a.get('teil') else manuskript(t)
        if M:
            st, h, L = M
            for g, titel, x in L:
                lehrbuch('%s 「%s」' % (name, titel), st, h, g, [x], a, len(dat) > 1)
                ges.setdefault((st, h, g), []).append(x)
            continue
        if a.get('teil'):
            O = [x for x in R['offiziell'] if x['pruef'] == a.get('pruefung') and x['teil'] == a['teil']]
            if not O:
                sys.exit('공식 지문이 없는 시험이나 파트입니다: %s %s\n있는 것: %s' % (a.get('pruefung'), a['teil'], ', '.join(sorted(set(x['pruef'] + ' ' + x['teil'] for x in R['offiziell'])))))
            st, g, mod = O[0]['stufe'], O[0]['g'], O[0]['mod']
        else:
            g = SORTE.get(str(a.get('sorte', '')).lower())
            if not g or a.get('stufe') not in UNTER:
                sys.exit('교재 원고가 아니면 --stufe A2, B1, B2, C1 과 --sorte 기사, 편지, 규정, 의견, 대화, 인터뷰, 방송, 강연 을 적으십시오.')
            st, mod = a['stufe'], 'H' if g in HOEREN or a.get('hoeren') else 'L'
        w = werte([t], True)
        if not w:
            sys.exit('문장이 없습니다: ' + f)
        E, W, z, r, _, _ = urteil(w, st, mod, g, a.get('pruefung', ''), a.get('teil', ''))
        print('%s  %s, %d단어%s\n  문장 %s · 단어 %s (%s 기준 문장 %s 단어 %s)' % (name, KO[g], w['woerter'], ', 짧아서 참고만' if w['woerter'] < 150 else '', wort(E), wort(W), st, pm(E), pm(W)))
        zeigen(w, z, r, W, a)
    if len(dat) > 1 or (len(dat) == 1 and any(len(x) > 1 for x in ges.values())):
        print('\n종류별로 합친 값')
        for (st, h, g), X in ges.items():
            if len(dat) > 1 or len(X) > 1:
                lehrbuch('%s.%d' % (st, h), st, h, g, X, {})


if __name__ == '__main__':
    try:
        main(sys.argv[1:])
    except BrokenPipeError:
        os._exit(0)
