#!/usr/bin/env python3
"""Formentrainer 문항 검사

tools/dump.js 가 만든 문항(JSON)을 엔진(assets/engine.js)과 따로 만든 표로 다시 채점합니다.
  · 관사 · 대명사 · 형용사 어미: 이 파일의 표로 정답을 다시 계산하고, 문장 속 명사 형태와 격을 지배하는 말(전치사 · 동사)도 확인
  · 동사: UniMorph 독일어 사전(Wiktionary)의 형태와 대조(사전에 없는 낱말은 아래 HAND 표)
  · 엔진의 답 확인: 정답은 맞고 다른 보기 · 다른 인칭 형태는 틀리는지(dump.js가 적어 둔 결과)
  · B2 · C1(미리 만든 문항): tools/b2c1.py 의 검사용 정보(무슨 동사 · 명사 · 격인지)만 빌려 와서, 답은 이 파일의 표와 사전으로 다시 계산
    (2격 꼴 · 분사 · 접속법 I과 대체형 · 화법조동사 · 수동 대체 · 명사구의 관사와 어미, 격을 정하는 말, 주어와 수)

사용: node tools/dump.js 40 1 > /tmp/ft-items.json && python3 tools/verify.py /tmp/ft-items.json [UniMorph deu 파일]
"""
import collections
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
ITEMS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/ft-items.json'
UM = sys.argv[2] if len(sys.argv) > 2 else os.environ.get('UNIMORPH_DEU', '/home/claude/ext/unimorph-deu/deu')

# ───── 표(엔진과 따로 적음) ─────
DEF = {'N': 'der die das die', 'A': 'den die das die', 'D': 'dem der dem den', 'G': 'des der des der'}
EIN_END = {'N': ['', 'e', '', 'e'], 'A': ['en', 'e', '', 'e'], 'D': ['em', 'er', 'em', 'en'], 'G': ['es', 'er', 'es', 'er']}
DER_END = {'N': ['er', 'e', 'es', 'e'], 'A': ['en', 'e', 'es', 'e'], 'D': ['em', 'er', 'em', 'en'], 'G': ['es', 'er', 'es', 'er']}
ADJ_W = {'N': ['e', 'e', 'e', 'en'], 'A': ['en', 'e', 'e', 'en'], 'D': ['en'] * 4, 'G': ['en'] * 4}
ADJ_M = {'N': ['er', 'e', 'es', 'en'], 'A': ['en', 'e', 'es', 'en'], 'D': ['en'] * 4, 'G': ['en'] * 4}
ADJ_S = {'N': ['er', 'e', 'es', 'e'], 'A': ['en', 'e', 'es', 'e'], 'D': ['em', 'er', 'em', 'en'], 'G': ['en', 'er', 'en', 'er']}
REL = {'N': 'der die das die', 'A': 'den die das die', 'D': 'dem der dem denen', 'G': 'dessen deren dessen deren'}
GI = {'m': 0, 'f': 1, 'n': 2, 'p': 3}
POSS = {'ich': 'mein', 'du': 'dein', 'er': 'sein', 'sie3': 'ihr', 'es': 'sein', 'wir': 'unser', 'ihr': 'euer', 'sie6': 'ihr', 'Sie': 'Ihr'}
PRON = {  # 1격 4격 3격
    'ich': 'ich mich mir', 'du': 'du dich dir', 'er': 'er ihn ihm', 'sie3': 'sie sie ihr', 'es': 'es es ihm',
    'wir': 'wir uns uns', 'ihr': 'ihr euch euch', 'sie6': 'sie sie ihnen', 'Sie': 'Sie Sie Ihnen'}
REFL = {'A': 'mich dich sich uns euch sich', 'D': 'mir dir sich uns euch sich'}
HABEN = 'habe hast hat haben habt haben'.split()
SEIN = 'bin bist ist sind seid sind'.split()
WERDEN = 'werde wirst wird werden werdet werden'.split()
WURDE = 'wurde wurdest wurde wurden wurdet wurden'.split()
WUERDE = 'würde würdest würde würden würdet würden'.split()
# 현재완료에서 sein을 쓰는 동사(두덴 기준, 이 앱에 나오는 것)
SEIN_VERBS = set('''gehen kommen fahren fliegen laufen reisen bleiben sein werden aufstehen ankommen einschlafen abfahren umziehen
  mitkommen wandern passieren sterben wachsen aufwachen einsteigen aussteigen umsteigen fallen schwimmen joggen zurückkommen
  losfahren wegfahren rennen springen spazieren gehen verschwinden steigen sinken schmelzen einbrechen'''.split())
SUBJ_I = {'ich': 0, 'du': 1, 'er': 2, 'wir': 3, 'ihr': 4}
# 격을 정하는 말(문장 틀을 읽어 따로 정함): 빈칸 명사구 바로 앞의 말 → 격
PREP = {'mit': 'D', 'bei': 'D', 'von': 'D', 'zu': 'D', 'aus': 'D', 'nach': 'D', 'in': 'D',
        'für': 'A', 'ohne': 'A', 'durch': 'A', 'wegen': 'G', 'trotz': 'G', 'während': 'G'}
VERB_A = {'sehe', 'suche', 'kaufe', 'brauchen', 'habe', 'besuche', 'trinke', 'esse', 'höre', 'es'}   # 'gibt es'
VERB_D = {'helfe', 'gehört', 'danke'}

SLOT = [('SG', '1'), ('SG', '2'), ('SG', '3'), ('PL', '1'), ('PL', '2'), ('PL', '3')]
# UniMorph에 없는 동사(손으로 확인한 형태)
HAND = {
    'sein': {'prs': 'bin bist ist sind seid sind', 'prt': 'war warst war waren wart waren', 'pp': 'gewesen', 'k2': 'wäre wärst|wärest wäre wären wärt|wäret wären', 'imp': ['sei', 'seid']},
    'tun': {'prs': 'tue tust tut tun tut tun', 'prt': 'tat tatst|tatest tat taten tatet taten', 'pp': 'getan'},
    'möchten': {'prs': 'möchte möchtest möchte möchten möchtet möchten'},
    'arbeiten': {'prs': 'arbeite arbeitest arbeitet arbeiten arbeitet arbeiten', 'prt': 'arbeitete arbeitetest arbeitete arbeiteten arbeitetet arbeiteten', 'pp': 'gearbeitet', 'imp': ['arbeite', 'arbeitet']},
    'grüßen': {'prs': 'grüße grüßt grüßt grüßen grüßt grüßen', 'prt': 'grüßte grüßtest grüßte grüßten grüßtet grüßten', 'pp': 'gegrüßt'},
    'ankommen': {'prs': 'komme_an kommst_an kommt_an kommen_an kommt_an kommen_an', 'prt': 'kam_an kamst_an kam_an kamen_an kamt_an kamen_an', 'pp': 'angekommen'},
    'freuen': {'prs': 'freue freust freut freuen freut freuen', 'prt': 'freute freutest freute freuten freutet freuten', 'pp': 'gefreut'},
    'abschicken': {'prs': 'schicke_ab schickst_ab schickt_ab schicken_ab schickt_ab schicken_ab', 'prt': 'schickte_ab schicktest_ab schickte_ab schickten_ab schicktet_ab schickten_ab', 'pp': 'abgeschickt'},
    'verschlafen': {'prs': 'verschlafe verschläfst verschläft verschlafen verschlaft verschlafen', 'prt': 'verschlief verschliefst verschlief verschliefen verschlieft verschliefen', 'pp': 'verschlafen'},
}
WEAK_HAND = {'arbeiten', 'grüßen', 'freuen', 'abschicken'}   # 손 표의 약변화 동사: 접속법 II = 과거형


# ───── B2 · C1 ─────
G_PREP = set('aufgrund infolge innerhalb außerhalb statt anstatt während bezüglich mithilfe trotz wegen angesichts anlässlich'.split())
PREP_ALL = dict(PREP, **{'vor': 'D', 'seit': 'D', 'über': 'A', 'auf': 'A', 'gegen': 'A', 'um': 'A'}, **{p: 'G' for p in G_PREP})
UMC = {'N': 'NOM', 'A': 'ACC', 'D': 'DAT', 'G': 'GEN'}
UMC_R = {v: k for k, v in UMC.items()}
UMG = {'m': 'MASC', 'f': 'FEM', 'n': 'NEUT'}
# 사전에 성이 없거나 틀린 명사(Kunde는 사전이 여성 'die Kunde(소식)'로 잘못 잡음), 사전에 없는 명사
HAND_G = {'Prüfung': 'f', 'Rechnung': 'f', 'Temperatur': 'f', 'Buch': 'n', 'Essen': 'n', 'Regen': 'm', 'Erkältung': 'f', 'Ferien': 'p',
          'Bauarbeiten': 'p', 'Chef': 'm', 'Architektin': 'f', 'Entscheidung': 'f', 'Zahl': 'f', 'Lösung': 'f', 'Kunde': 'm', 'Ankunft': 'f',
          'Abfahrt': 'f', 'Öffnung': 'f', 'Rückkehr': 'f', 'Krankheit': 'f', 'Erhöhung': 'f', 'Bemühung': 'f', 'Benutzung': 'f', 'Brand': 'm',
          'Vorbereitung': 'f', 'Sparen': 'n', 'Üben': 'n', 'Schließung': 'f', 'Bestehen': 'n', 'Kosten': 'p', 'Leute': 'p'}
HAND_GEN = {'Regen': 'Regens', 'Chef': 'Chefs', 'Bestehen': 'Bestehens', 'Sparen': 'Sparens', 'Üben': 'Übens'}
POSS_OF = {'ich': 'mein', 'er': 'sein', 'sie': 'ihr', 'es': 'sein', 'wir': 'unser', 'Sie': 'Ihr', 'man': 'sein'}
DETS_POSS = ('mein', 'dein', 'sein', 'ihr', 'unser', 'eur', 'Ihr')


def load_um():
    U = collections.defaultdict(lambda: collections.defaultdict(set))
    if not os.path.exists(UM):
        print('UniMorph 파일이 없습니다:', UM)
        sys.exit(2)
    for line in open(UM, encoding='utf-8'):
        p = line.rstrip('\n').split('\t')
        if len(p) == 3:
            U[p[0].strip()][p[2].strip()].add(p[1].strip().replace(' ', ' '))
    return U


def load_data():
    s = open(os.path.join(APP, 'assets', 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def main():
    X = json.load(open(ITEMS, encoding='utf-8'))
    D, U = load_data(), load_um()
    NOUN = {n['w']: n for n in D['nouns']}
    errs = collections.defaultdict(list)
    count = collections.Counter()
    um_missing = set()

    def err(drill, it, msg):
        errs[drill].append('%s  ⟨%s⟩  %s' % (msg, it.get('text', ''), it.get('cell', '')))

    def nform(n, c, num):
        if num == 'p':
            b = n['pl']
            return b + 'n' if c == 'D' and b[-1] not in 'ns' else b
        if c == 'N':
            return n['w']
        if n.get('nd'):
            return n['nd']
        return n['gen'] if c == 'G' else n['w']

    def um(lemma, feat):
        if lemma in U and U[lemma].get(feat):
            return U[lemma][feat]
        um_missing.add(lemma)
        return None

    def vforms(lemma, kind, i=None):
        """동사 형태의 모음(사전 → 손 표). kind: prs prt k2 pp imp2s imp2p"""
        if kind == 'pp':
            r = um(lemma, 'V.PTCP;PST')
            if r:
                return r
            h = HAND.get(lemma, {}).get('pp')
            return {h} if h else None
        if kind in ('imp2s', 'imp2p'):
            r = um(lemma, 'V;IMP;%s;2' % ('SG' if kind == 'imp2s' else 'PL'))
            if r:
                return r
            h = HAND.get(lemma, {}).get('imp')
            return {h[0 if kind == 'imp2s' else 1]} if h else None
        n, p = SLOT[i]
        feat = {'prs': 'V;IND;%s;%s;PRS', 'prt': 'V;IND;%s;%s;PST', 'k2': 'V;SBJV;%s;%s;PST'}[kind] % (n, p)
        r = um(lemma, feat)
        if r:
            return r
        h = HAND.get(lemma, {}).get(kind)
        if h:
            return set(h.split()[i].replace('_', ' ').split('|'))
        return None

    def subj_index(it):
        m = it['meta']
        s = m.get('subj')
        if s in SUBJ_I:
            return SUBJ_I[s]
        tag = it.get('cueTag', '')
        if s == 'Sie' or tag == '그들' or tag == '존칭':
            return 5
        if tag == '그녀':
            return 2
        return None

    def gov_case(before):
        """빈칸 명사구 바로 앞의 글로 격을 정합니다."""
        b = before.strip()
        if b == '' or re.search(r'(Das ist|Das sind|Wo ist|Wo sind|Hier wohnt|Hier wohnen)$', b):
            return 'N'
        if re.search(r'(Das ist das Zimmer|Die Farbe|Wie ist der Name)$', b):
            return 'G'
        last = b.split()[-1]
        if len(b.split()) == 1:
            last = last.lower()
        if last in PREP:
            return PREP[last]
        if last in VERB_A or (last == 'gern' and re.search(r'(trinke|esse|höre) gern$', b)):
            return 'A'
        if last in VERB_D:
            return 'D'
        return '?'

    def gov_case_tail(after):
        """명사구가 문장 첫머리일 때: 뒤의 동사(kommt · gefällt · schmeckt …)를 보고 1격"""
        return 'N' if re.match(r'\s*\S*\s*(kommt|kommen|gefällt|gefallen|schmeckt|schmecken)\b', after) else '?'

    # ───── B2 · C1 도우미 ─────
    sys.dont_write_bytecode = True
    sys.path.insert(0, HERE)
    import b2c1   # 검사용 정보(m)만 씀
    CUR = b2c1.build_all()
    NREV = collections.defaultdict(set)   # 명사 꼴 → (원형, 격, 수)
    for lem, fs in U.items():
        for f, forms in fs.items():
            t = f.split(';')
            if t[0] == 'N':
                for x in forms:
                    NREV[x].add((lem, next((UMC_R[q] for q in t if q in UMC_R), '?'), 'p' if 'PL' in t else 'sg'))
                if 'DAT' in t and 'SG' in t and lem + 'e' in forms:
                    NREV[lem].add((lem, 'D', 'sg'))   # 사전이 옛 3격 꼴(dem Arzte)만 적은 명사: 지금 꼴(dem Arzt)도

    def ngender(lem):
        if lem in HAND_G:
            return HAND_G[lem]
        gs = set()
        for f in U.get(lem, {}):
            t = f.split(';')
            if t[0] == 'N' and 'SG' in t:
                gs |= {g for g, tg in UMG.items() if tg in t}
        if len(gs) == 1:
            return gs.pop()
        um_missing.add(lem)
        return None

    def nforms(lem, c, num):
        """명사 격 꼴(사전 → 없으면 성으로 규칙)"""
        out = set()
        for f, forms in U.get(lem, {}).items():
            t = f.split(';')
            if t[0] == 'N' and UMC[c] in t and ('PL' if num == 'p' else 'SG') in t:
                out |= forms
        if out:
            if c == 'D' and num == 'sg' and lem + 'e' in out:
                out.add(lem)
            return out
        um_missing.add(lem)
        g = ngender(lem)
        if g == 'p' or num == 'p':
            return {lem + ('n' if c == 'D' and lem[-1] not in 'ns' else '')}
        if c == 'G' and g in ('m', 'n'):
            return {HAND_GEN.get(lem, lem + 's')}
        return {lem}

    def adj_forms(lem):
        r = set().union(*[v for f, v in U[lem].items() if f.startswith('ADJ;') and 'CMPR' not in f and 'SPRL' not in f]) if lem in U else set()
        if not r:   # 사전에 형용사로 없는 낱말(erfahren · täglich): 어미 다섯을 붙인 꼴로
            um_missing.add(lem)
            r = {lem + e for e in ('e', 'en', 'em', 'er', 'es')}
        return r

    def vfm(lem, feat):
        """동사 꼴(사전 → 손 표 → 규칙). 규칙: 현재분사 = 원형 + d, 접속법 I = 어간 + e · 복수는 원형, 약변화 동사의 접속법 II = 과거형"""
        r = um(lem, feat)
        if r:
            return r
        h = HAND.get(lem, {})
        if feat == 'V.PTCP;PST':
            return {h['pp']} if h.get('pp') else set()
        if feat == 'V.PTCP;PRS':
            return {lem + 'd'}
        t = feat.split(';')
        if len(t) == 5 and t[0] == 'V':
            i = SLOT.index((t[2], t[3]))
            if t[1] == 'IND' and h.get({'PRS': 'prs', 'PST': 'prt'}[t[4]]):
                return set(h[{'PRS': 'prs', 'PST': 'prt'}[t[4]]].split()[i].replace('_', ' ').split('|'))
            if t[1] == 'SBJV' and t[4] == 'PRS' and lem != 'sein':
                return {lem[:-2] + ('e', 'est', 'e', 'en', 'et', 'en')[i]} if lem.endswith('en') else set()
            if t[1] == 'SBJV' and t[4] == 'PST' and lem in WEAK_HAND and h.get('prt'):
                return set(h['prt'].split()[i].replace('_', ' ').split('|'))
        return set()

    def det_ok(det, c, g):
        """관사 꼴이 격 · 성에 맞는가: (맞음, 종류 w · m)"""
        gi = GI[g]
        if det.lower() == DEF[c].split()[gi]:
            return True, 'w'
        if det.lower() == 'ein' + EIN_END[c][gi] and g != 'p':
            return True, 'm'
        for st in DETS_POSS:
            if det == st + EIN_END[c][gi] or (st == 'eur' and det == 'euer' and not EIN_END[c][gi]):
                return True, 'm'
        return False, ''

    def blank_ctx(it, b=0):
        ps = it['parts']
        i = [j for j, p in enumerate(ps) if not isinstance(p, str) and p['b'] == b][0]
        return (ps[i - 1] if i > 0 and isinstance(ps[i - 1], str) else ''), (ps[i + 1] if i + 1 < len(ps) and isinstance(ps[i + 1], str) else '')

    def subj_plural(np):
        """'Die Fenster' · 'Der Text' · 'Er' … → 복수인가"""
        w = np.split()
        if w[0] in ('Ich', 'Er', 'Es', 'Sie', 'Jemand', 'Das', 'Oma') and len(w) == 1:
            return False
        if w[0] in ('Wir',):
            return True
        if len(w) >= 2 and w[0] in ('Der', 'Das', 'Dieser', 'Frau'):
            return False
        if len(w) == 2 and w[0] == 'Die':
            fem = ngender(w[1]) == 'f' or any(x[2] == 'sg' and x[1] == 'N' and ngender(x[0]) == 'f' for x in NREV.get(w[1], ()))
            return not fem
        return None

    def check_cur(drill, it, m):
        text, ans, alts = it['text'], it['ans'], it['alts']
        before, after = blank_ctx(it)
        if drill == 'gpr':
            w, num, kind, prep = m['n'], m['num'], m['kind'], m['prep']
            if prep not in G_PREP:
                err(drill, it, '2격 전치사가 아님: ' + prep)
            if not re.search(r'(^|\s)' + prep + r'\s$', before, re.I):
                err(drill, it, '빈칸 바로 앞이 전치사가 아님')
            g = 'p' if num == 'p' else ngender(w)
            if g != m['g']:
                err(drill, it, '성 · 수가 사전과 다름: %s' % g)
                return
            gi = GI[g]
            art = DEF['G'].split()[gi] if kind == 'def' else 'ein' + EIN_END['G'][gi]
            exp = {art + ' ' + f for f in nforms(w, 'G', num)}
            if ans not in exp or not set(alts) <= exp:
                err(drill, it, '2격 꼴이 다름: %s / 받는 답 %s' % (sorted(exp), alts))
            for x in sorted(exp - set(alts)):
                errs['참고'].append('gpr: 사전에는 있지만 받지 않는 꼴 %s' % x)
            if not re.match(r'^( \S|[.?!]$)', after):
                err(drill, it, '빈칸 뒤 글이 이상함')
        elif drill == 'appos':
            c, role, adj = m['case'], m['n'], m['adj']
            pre = m['tpl'][:m['tpl'].index('{H}')].strip()
            last = pre.split()[-1] if pre else ''
            hc = 'N' if not pre else 'D' if last in ('mit', 'von') else 'A' if re.search(r'(Kennen Sie schon|Wir haben)$', pre) else 'G' if last in ('Büro', 'Geburtstag') else '?'
            if hc != c:
                err(drill, it, '앞 명사의 격이 다름: 문장은 %s' % hc)
            head = m['head'].split()
            if head[0] in ('Herr', 'Herrn'):
                if head[0] not in nforms('Herr', c, 'sg'):
                    err(drill, it, '앞 명사 Herr의 꼴이 다름')
            elif head[0] != 'Frau':
                hl = {'Bruders': 'Bruder', 'Nachbarn': 'Nachbar', 'Schwester': 'Schwester', 'Nachbarin': 'Nachbarin'}[head[1]]
                hg = ngender(hl)
                ok, _ = det_ok(head[0], 'G', hg)
                if not ok or head[1] not in nforms(hl, 'G', 'sg'):
                    err(drill, it, '2격 앞 명사의 꼴이 다름: ' + m['head'])
            g = ngender(role)
            if g != m['g']:
                err(drill, it, '동격 명사의 성이 다름: %s' % g)
                return
            exp = DEF[c].split()[GI[g]] + ' ' + adj + ADJ_W[c][GI[g]]
            if ans != exp or alts != [exp]:
                err(drill, it, '관사 · 형용사가 다름: %s 이어야 함' % exp)
            if adj + ADJ_W[c][GI[g]] not in adj_forms(adj):
                err(drill, it, '사전에 없는 형용사 꼴')
            nf = after.split()[0].rstrip(',.?')
            if nf not in nforms(role, c, 'sg'):
                err(drill, it, '동격 명사의 꼴이 다름: %s' % sorted(nforms(role, c, 'sg')))
            if not re.search(r', ' + re.escape(exp) + ' ' + re.escape(nf) + r'(,|\?|\.)', text):
                err(drill, it, '동격이 쉼표 사이에 있지 않음')
        elif drill in ('part', 'pattr'):
            verb, typ, kind, c, g, p = m['verb'], m['typ'], m['kind'], m['case'], m['g'], m['p']
            prs, pst = vfm(verb, 'V.PTCP;PRS'), vfm(verb, 'V.PTCP;PST')
            if typ == 'I':
                ok = p in prs
            elif typ in ('II', 'IIp', 'IIs'):
                ok = p in pst
            elif m.get('zu'):
                ok = p in prs and (' zu ' + p) in text
            else:
                ok = any(p == verb[:k] + 'zu' + verb[k:] + 'd' and any(x.startswith(verb[:k] + 'ge') for x in pst) for k in range(2, len(verb) - 3))
            if not ok:
                err(drill, it, '분사가 사전과 다름: %s / %s' % (sorted(prs), sorted(pst)))
            if typ == 'IIs' and verb not in SEIN_VERBS or typ == 'IIp' and verb in SEIN_VERBS:
                err(drill, it, 'sein · haben 완료와 분사 종류가 맞지 않음')
            if drill == 'part':
                src = it['src']
                if typ == 'I' and not any(''.join(reversed(f.split())) in src.split() for f in vfm(verb, 'V;IND;%s;3;PRS' % ('PL' if m['num'] == 'p' else 'SG'))):
                    err(drill, it, '관계문의 동사가 현재 3인칭이 아님')
                if typ != 'I' and p not in src.split() and p.replace('ge', '', 1) not in src:
                    err(drill, it, '관계문에 과거분사가 없음')
                if typ == 'IIs' and not re.search(r'\b(ist|sind)$', src) or typ == 'IIp' and not re.search(r'\b(wurde|wurden|habe)$', src):
                    err(drill, it, '관계문의 보조 동사가 맞지 않음')
            toks = before.split()
            prep = toks[0] if toks and toks[0] in PREP_ALL else ''
            gc = PREP_ALL[prep] if prep else 'N'
            if gc != c:
                err(drill, it, '격이 다름: 문장은 %s' % gc)
            art = toks[1] if prep and len(toks) > 1 else (toks[0] if toks and not prep else '')
            if kind == 'none':
                art = ''
                if prep and len(toks) > 1 or not prep and toks:
                    err(drill, it, '관사가 없어야 함')
                decl = 's'
            else:
                okd, decl = det_ok(art, c, g)
                if not okd:
                    err(drill, it, '관사가 격 · 성에 맞지 않음: ' + art)
            end = {'w': ADJ_W, 'm': ADJ_M, 's': ADJ_S}[decl][c][GI[g]]
            if ans != p + end or alts != [p + end]:
                err(drill, it, '분사 어미가 다름: -%s 이어야 함' % end)
            nw = after.split()[0]
            cands = {(l, cc, nn) for l, cc, nn in NREV.get(nw, ()) if cc == c}
            if not cands and nw in HAND_G:
                cands = {(nw, c, 'p' if HAND_G[nw] == 'p' else 'sg')}
            okn = any((('p' if nn == 'p' else ngender(l)) == g) for l, cc, nn in cands)
            if not okn:
                err(drill, it, '명사의 격 · 성 · 수가 맞지 않음: %s %s' % (nw, sorted(cands)))
        elif drill == 'k1':
            verb, tense, num, tail, aux = m['verb'], m['tense'], m['num'], m['tail'], m['aux']
            say = re.match(r'^(Tom|Anna) sagt, (er|sie) ' if num == 'sg' else r'^(Die Kinder|Meine Nachbarn) sagen, sie ', text)
            if not say:
                err(drill, it, '말한 사람 · 3인칭 대명사가 맞지 않음')
            src = it['src']
            if not re.match(r'^„(Ich|Wir) .*\.“$', src) or (src[1:4] == 'Ich') != (num == 'sg'):
                err(drill, it, '직접 화법의 주어가 맞지 않음')
            n, i1 = ('SG', 0) if num == 'sg' else ('PL', 3)
            NUM = 'SG' if num == 'sg' else 'PL'
            if tense == 'prs':
                ind1 = SEIN[i1] if verb == 'sein' else None
                ind1 = {ind1} if ind1 else vfm(verb, 'V;IND;%s;1;PRS' % n)
                if src.split()[1] not in ind1:
                    err(drill, it, '직접 화법의 동사 꼴이 다름: %s' % sorted(ind1))
                k1 = {'sei' if num == 'sg' else 'seien'} if verb == 'sein' else vfm(verb, 'V;SBJV;%s;3;PRS' % NUM)
                ind3 = {'ist', 'sind'} if verb == 'sein' else vfm(verb, 'V;IND;%s;3;PRS' % NUM)
                if num == 'sg' or verb == 'sein':
                    if set(alts) != k1 or k1 & ind3:
                        err(drill, it, '접속법 I 꼴이 다름: %s' % sorted(k1))
                else:
                    if not k1 & ind3:
                        err(drill, it, '복수 접속법 I이 직설법과 달라서 그대로 써야 함: %s' % sorted(k1))
                    k2 = vfm(verb, 'V;SBJV;PL;3;PST')
                    prt = vfm(verb, 'V;IND;PL;3;PST')
                    allow = {'würden ' + verb} | (k2 - prt)
                    if not set(alts) <= allow or not alts:
                        err(drill, it, '복수 대체형이 다름: %s / 받는 답 %s' % (sorted(allow), alts))
                    if k2 & prt and any(a in k2 for a in alts):
                        err(drill, it, '과거형과 같은 접속법 II를 받음(würden을 써야 함)')
            else:
                if tense == 'perf':
                    want_aux = 'sein' if verb in SEIN_VERBS else 'haben'
                    if (aux == 'bin') != (want_aux == 'sein'):
                        err(drill, it, '완료 보조 동사가 다름: %s' % want_aux)
                    k = ('sei' if num == 'sg' else 'seien') if want_aux == 'sein' else ('habe' if num == 'sg' else 'hätten')
                    if tail not in vfm(verb, 'V.PTCP;PST'):
                        err(drill, it, '과거분사가 사전과 다름')
                else:
                    k = 'werde' if num == 'sg' else 'würden'
                    if tail != verb:
                        err(drill, it, '미래: 끝이 원형이 아님')
                if alts != [k + ' ' + tail]:
                    err(drill, it, '접속법 I 완료 · 미래가 다름: %s' % (k + ' ' + tail))
                if src.split()[1] != (HABEN if aux == 'habe' else SEIN if aux == 'bin' else WERDEN)[i1]:
                    err(drill, it, '직접 화법의 보조 동사 꼴이 다름')
            for f in it['full']:
                if not f[1].endswith('.') or '  ' in f[1]:
                    err(drill, it, '완성 문장 모양이 이상함')
        elif drill == 'vermut':
            mod, modal, pp, end, verb, sent = m['mod'], m['modal'], m['pp'], m['end'], m['verb'], m['sent']
            pl = bool(re.match(r'^(Die Kollegen|Die Kinder) ', sent)) or (sent.startswith('Sie ') and bool(re.search(r'\b(und|Die beiden|Die Kinder)\b', it['src'])))
            NUM = 'PL' if pl else 'SG'
            ok = mod in vfm(modal, 'V;IND;%s;3;PRS' % NUM) | vfm(modal, 'V;SBJV;%s;3;PST' % NUM)
            if not ok or modal not in ('müssen', 'dürfen', 'können', 'werden'):
                err(drill, it, '화법조동사 꼴 · 수가 맞지 않음')
            if modal == 'können' and mod in ('kann', 'können') and not re.search(r'\b(nicht|kein\w*)\b', sent):
                err(drill, it, 'kann으로 짐작할 때는 nicht · kein과 함께')
            if pp:
                if pp not in vfm(verb, 'V.PTCP;PST'):
                    err(drill, it, '과거분사가 사전과 다름: %s' % sorted(vfm(verb, 'V.PTCP;PST')))
                if end != ('sein' if verb in SEIN_VERBS else 'haben'):
                    err(drill, it, '완료 보조 동사가 다름')
                exp = mod + ' ' + pp + ' ' + end
            else:
                if end != verb:
                    err(drill, it, '지금 일 짐작: 끝이 원형이 아님')
                exp = mod + ' ' + end
            if alts != [exp] or not text.endswith(' ' + exp.split(' ', 1)[1] + '.'):
                err(drill, it, '답 · 어순이 다름: %s' % exp)
        elif drill == 'passx':
            typ, verb = m['typ'], m['verb']
            f = it['fills']
            sw = m['sent'].replace('Wenn ', '').split()
            subj = ' '.join(sw[:2]) if sw[0].capitalize() in ('Der', 'Die', 'Das', 'Dieser') else sw[0]
            subj = subj[0].upper() + subj[1:]
            pl = subj_plural(subj)
            src = it['src']
            pst = vfm(verb, 'V.PTCP;PST')
            if pl is None:
                err(drill, it, '주어의 수를 알 수 없음: ' + subj)
                return
            NUM = 'PL' if pl else 'SG'
            if typ in ('lassen', 'zu', 'bar') and not any(p in src.split() for p in pst):
                err(drill, it, '바꾸기 전 문장에 이 동사의 과거분사가 없음')
            if typ == 'lassen':
                if f != [('lassen' if pl else 'lässt') + ' sich', verb] or (('lassen' if pl else 'lässt') not in vfm('lassen', 'V;IND;%s;3;PRS' % NUM)):
                    err(drill, it, 'sich lassen 꼴이 다름')
                if not re.search(r'\b(kann|können)\b', src):
                    err(drill, it, '바꾸기 전 문장에 können이 없음')
            elif typ == 'zu':
                sepk = [k for k in range(2, len(verb) - 3) if pst and all(x.startswith(verb[:k] + 'ge') for x in pst)]
                exp2 = (verb[:sepk[0]] + 'zu' + verb[sepk[0]:]) if sepk else 'zu ' + verb
                if f != [SEIN[5] if pl else SEIN[2], exp2]:
                    err(drill, it, 'sein + zu 꼴이 다름: %s' % exp2)
            elif typ == 'bar':
                if not verb.endswith('en') or f != [verb[:-2] + 'bar']:
                    err(drill, it, '-bar 꼴이 다름')
                if not re.search(r'\b(kann|können)\b', src):
                    err(drill, it, '바꾸기 전 문장에 können이 없음')
            elif typ == 'k2':
                w = f[0].split()
                srcmod = src.split()[1]
                if len(w) != 3 or w[1] not in pst or w[2] != 'werden' or w[0] != (srcmod + 'n' if pl else srcmod):
                    err(drill, it, '접속법 II 수동 꼴이 다름')
                if srcmod not in {x for l in ('müssen', 'können', 'sollen') for x in vfm(l, 'V;SBJV;SG;3;PST')}:
                    err(drill, it, '바꾸기 전 문장의 화법조동사가 접속법 II가 아님')
            elif typ == 'k2v':
                mm = re.match(r'^Man hätte .* (\S+) (müssen|sollen)\.$', src)
                if not mm or mm.group(1) != verb:
                    err(drill, it, '바꾸기 전 문장 모양이 이상함')
                elif f[0] != ('hätten' if pl else 'hätte') or f[1].split() != [f[1].split()[0], 'werden', mm.group(2)] or f[1].split()[0] not in pst:
                    err(drill, it, '접속법 II 수동(지난 일) 꼴이 다름')
            elif typ == 'k2w':
                w = f[0].split()
                if len(w) != 3 or w[0] not in pst or w[1] != 'worden' or w[2] != ('wären' if pl else 'wäre'):
                    err(drill, it, 'wenn 문장의 수동 완료 꼴이 다름')
            elif typ in ('bek', 'bekp'):
                if typ == 'bek':
                    if f[0] not in vfm('bekommen', 'V;IND;%s;3;PRS' % NUM) or f[1] not in pst:
                        err(drill, it, 'bekommen 수동 꼴이 다름')
                else:
                    i = {'Ich': 0, 'Wir': 3}.get(subj, 5 if pl else 2)
                    if f[0] != HABEN[i] or f[1] != sorted(pst)[0] + ' bekommen' and f[1].split()[0] not in pst:
                        err(drill, it, 'bekommen 수동 현재완료 꼴이 다름')
                sw2 = src.rstrip('.').split()
                obj = ' '.join(sw2[-2:]) if sw2[-2] in ('die', 'den', 'das') else sw2[-1]
                if typ == 'bekp':
                    obj = ' '.join(sw2[-3:-1]) if sw2[-3] in ('die', 'den', 'das') else sw2[-2]
                if ' ' + obj + ' ' not in text:
                    err(drill, it, '4격 목적어가 바뀜: ' + obj)
            if alts != [' '.join(f)]:
                err(drill, it, '받는 답이 빈칸의 말과 다름')
        elif drill == 'nom':
            src = it['src']
            for a in alts:
                w = a.split()
                lw = [x.lower() for x in w]
                if lw[0] in ('zum', 'zur'):
                    c, det, rest = 'D', lw[0], w[1:]
                    if before.strip():
                        err(drill, it, 'zum · zur 앞에 다른 말이 있음')
                elif lw[0] in PREP_ALL and not before.strip():
                    c, det, rest = PREP_ALL[lw[0]], None, w[1:]
                else:
                    b = before.strip()
                    lastb = b.split()[-1].lower() if b else ''
                    if not b:
                        c = 'N'
                    elif lastb == 'falle' and b.endswith('Im Falle'):
                        c = 'G'
                    elif lastb in PREP_ALL:
                        c = PREP_ALL[lastb]
                    elif lastb in ('hat', 'befürchtet'):
                        c = 'A'
                    else:
                        err(drill, it, '격을 정하는 말을 찾지 못함: ' + b)
                        continue
                    det, rest = (w[0], w[1:]) if len(w) > 1 and (det_ok(w[0], c, 'm')[0] or det_ok(w[0], c, 'f')[0] or det_ok(w[0], c, 'n')[0] or det_ok(w[0], c, 'p')[0]) else (None, w)
                noun = rest[-1]
                adj = rest[0] if len(rest) == 2 else None
                cands = {(l, nn) for l, cc, nn in NREV.get(noun, ()) if cc == c}
                if noun in HAND_G:
                    cands.add((noun, 'p' if HAND_G[noun] == 'p' else 'sg'))
                for l0, gen in HAND_GEN.items():
                    if noun == gen and c == 'G':
                        cands.add((l0, 'sg'))
                gs = {('p' if nn == 'p' else ngender(l)) for l, nn in cands} - {None}
                if not gs:
                    err(drill, it, '명사를 사전에서 찾지 못함: %s (%s)' % (noun, c))
                    continue
                okg = False
                for g in gs:
                    if det in ('zum', 'zur'):
                        dk = 'w' if (det == 'zum') == (g in ('m', 'n')) else None
                    elif det:
                        okd, dk = det_ok(det, c, g)
                        dk = dk if okd else None
                    else:
                        dk = 's'
                    if not dk:
                        continue
                    if adj:
                        e = {'w': ADJ_W, 'm': ADJ_M, 's': ADJ_S}[dk][c][GI[g]]
                        lem = next((l for l in (adj[:-len(e)], {'hoh': 'hoch'}.get(adj[:-len(e)], '')) if l and adj in adj_forms(l)), None)
                        if not adj.endswith(e) or not lem:
                            continue
                    okg = True
                if not okg:
                    err(drill, it, '관사 · 어미가 격 · 성에 맞지 않음: %s (%s, %s)' % (a, c, sorted(gs)))
                if det and det.lower() not in ('zum', 'zur') and det.lower()[:3] in ('mei', 'dei', 'sei', 'ihr', 'uns', 'eur'):
                    sm = re.match(r'^(?:Nachdem|Bevor|Während|Als|Seit|Weil|Obwohl|Indem|Wenn|Falls|Um)\s+(\w+)', src) or re.search(r'dass (\w+)', src)
                    st = POSS_OF.get(sm.group(1)) if sm else None
                    if not st or not det.startswith(st) and not (st == 'Ihr' and det.startswith('Ihr')):
                        err(drill, it, '소유관사가 부문장의 주어와 맞지 않음: %s' % (sm.group(1) if sm else '?'))
            if not it['full'][0][1].endswith('.'):
                err(drill, it, '완성 문장 모양이 이상함')
        else:
            err(drill, it, '모르는 B2 · C1 연습')

    N_SG_VERB = re.compile(r'\b(ist|kommt|gefällt|wohnt|schmeckt)\b')
    N_PL_VERB = re.compile(r'\b(sind|kommen|gefallen|wohnen|schmecken)\b')

    for drill, items in X['drills'].items():
        for it in items:
            if 'none' in it:
                err(drill, it, '문항을 만들지 못함 ' + it['none'])
                continue
            count[drill] += 1
            m, text = it['meta'], it['text']
            # 공통: 문장 모양
            joined = ''.join(p if isinstance(p, str) else it['fills'][p['b']] for p in it['parts'])
            if joined != text:
                err(drill, it, '문장과 조각이 다름: ' + joined)
            if re.search(r'[{}]|  | [.,!?]$|^\s|\s$', text):
                err(drill, it, '문장 모양이 이상함')
            elif drill not in ('part', 'pattr') and (not re.match(r'^[A-ZÄÖÜ]', text) or text[-1] not in '.?!'):
                err(drill, it, '문장 모양이 이상함')
            ch = it['chk']
            if not ch['ans'] or not ch['alts'] or not ch['loose'] or ch['wrongOK']:
                err(drill, it, '답 확인이 이상함: %s' % ch)
            if it['input'] == 'pad':
                if it['pad'].count(it['ans']) != 1 or len(set(it['pad'])) != len(it['pad']):
                    err(drill, it, '보기에 정답이 하나가 아님: %s' % it['pad'])
            else:
                if it['ans'] not in it['alts']:
                    err(drill, it, '정답이 받는 답 목록에 없음')

            k = m['k']
            if k in ('np', 'adj'):
                n = NOUN[m['n']]
                c, g, num = m['c'], m['g'], m['num']
                exp_g = 'p' if num == 'p' else n['g']
                if g != exp_g:
                    err(drill, it, '성 · 수가 명사와 다름')
                # 빈칸 앞뒤의 글
                bi = [i for i, p in enumerate(it['parts']) if not isinstance(p, str)][0]
                before = it['parts'][bi - 1] if bi > 0 else ''
                after = it['parts'][bi + 1] if bi + 1 < len(it['parts']) else ''
                noun_txt = nform(n, c, num)
                if not re.match(r'^ ' + re.escape(noun_txt) + r'\b', after):
                    err(drill, it, '명사 형태가 다름: %s 이어야 함' % noun_txt)
                # 격을 정하는 말
                np_start = before
                if k == 'adj':
                    np_start = re.sub(r'(\S+ )?\S+$', '', before) if m['art'] else re.sub(r'\S+$', '', before)
                gc = gov_case(np_start) if np_start.strip() else gov_case_tail(after[len(noun_txt) + 1:])
                if gc == '?':
                    err(drill, it, '격을 정하는 말을 찾지 못함: «%s»' % np_start)
                elif gc != c:
                    err(drill, it, '격이 다름: 문장은 %s, 문항은 %s' % (gc, c))
                if c == 'N':
                    vb = N_PL_VERB.search(text) if num == 'p' else N_SG_VERB.search(text)
                    if not vb:
                        err(drill, it, '1격 주어와 동사의 수가 맞지 않음')
                # 관사
                gi = GI[g]
                kind = m['kind']
                if kind == 'def':
                    art = DEF[c].split()[gi]
                elif kind == 'ein':
                    art = 'ein' + EIN_END[c][gi]
                elif kind == 'kein':
                    art = 'kein' + EIN_END[c][gi]
                elif kind == 'poss':
                    st, e = POSS[m['own']], EIN_END[c][gi]
                    art = ('eur' if st == 'euer' and e else st) + e
                elif kind == 'dies':
                    art = None
                    if not re.match(r'^(dies|jed|all)(er|e|es|en|em)$', m['art']) or m['art'][-2:] not in (DER_END[c][gi][-2:],) and not m['art'].endswith(DER_END[c][gi]):
                        err(drill, it, 'dieser류 관사가 다름: %s' % m['art'])
                    if m['art'].startswith('jed') and num == 'p' or m['art'].startswith('all') and num != 'p':
                        err(drill, it, 'jeder는 단수, alle는 복수에만')
                else:
                    art = ''
                    if m.get('q'):
                        q = m['q']
                        exp_q = q if q in ('zwei', 'drei') else q[:-1] + {'N': 'e', 'A': 'e', 'D': 'en', 'G': 'er'}[c]
                        if m['art'] != exp_q:
                            err(drill, it, '수량사 형태가 다름: %s' % exp_q)
                        art = None
                    elif num == 'sg' and n.get('pl'):
                        err(drill, it, '관사 없는 단수는 물질명사만')
                if k == 'np':
                    if art != it['ans']:
                        err(drill, it, '관사 정답이 다름: %s 이어야 함' % art)
                    if it['fills'][0] != (art[0].upper() + art[1:] if bi == 0 or before == '' else art):
                        err(drill, it, '빈칸 글자(대소문자)가 이상함')
                else:
                    if art is not None and m['art'] != art:
                        err(drill, it, '형용사 앞 관사가 다름: %s 이어야 함' % art)
                    # 형용사 변화 종류와 어미
                    exp_decl = {'def': 'w', 'dies': 'w', 'ein': 'm', 'kein': 'm', 'poss': 'm', 'none': 's'}[kind]
                    if m['decl'] != exp_decl:
                        err(drill, it, '변화 종류가 다름: %s 이어야 함' % exp_decl)
                    end = {'w': ADJ_W, 'm': ADJ_M, 's': ADJ_S}[exp_decl][c][gi]
                    if it['ans'] != end:
                        err(drill, it, '형용사 어미가 다름: -%s 이어야 함' % end)
                    if not before.endswith(m['adj']) and not before.endswith(m['adj'][0].upper() + m['adj'][1:]):
                        err(drill, it, '빈칸 앞이 형용사가 아님')
                    if m['adj'] not in n['adj']:
                        err(drill, it, '명사에 맞지 않는 형용사')
                    # 형용사 + 어미가 사전에 있는 꼴인가(UniMorph에는 강변화 꼴만 있으나 다섯 어미가 모두 나옴). 강변화는 칸까지 맞춤
                    word = m['adj'] + it['ans']
                    allf = set().union(*[v for f, v in U[m['adj']].items() if f.startswith('ADJ;') and 'CMPR' not in f and 'SPRL' not in f]) if m['adj'] in U else set()
                    if not allf:
                        um_missing.add(m['adj'])
                    elif word not in allf:
                        err(drill, it, '사전에 없는 형용사 꼴: %s' % word)
                    if exp_decl == 's' and allf:
                        feat = 'ADJ;%s;%s' % ({'N': 'NOM', 'A': 'ACC', 'D': 'DAT', 'G': 'GEN'}[c], 'PL' if g == 'p' else {'m': 'MASC', 'f': 'FEM', 'n': 'NEUT'}[g] + ';SG')
                        sf = U[m['adj']].get(feat)
                        if sf and word not in sf:
                            err(drill, it, '강변화 꼴이 사전과 다름: %s (사전 %s)' % (word, sorted(sf)))
            elif k == 'pron':
                exp = PRON[m['who']].split()[1 if m['c'] == 'A' else 2]
                if it['ans'] != exp:
                    err(drill, it, '인칭대명사가 다름: %s 이어야 함' % exp)
                subj = text.split()[0] if not text.startswith(('Kennst du', 'Kannst du')) else 'du'
                own = {'Ich': 'ich', 'Wir': 'wir', 'du': 'du'}.get(subj)
                if own and m['who'] in (own, {'ich': 'wir', 'wir': 'ich', 'du': 'ihr'}[own]):
                    err(drill, it, '주어와 같은 사람(재귀대명사가 되어야 함)')
                if subj == 'du' and m['who'] == 'Sie':
                    err(drill, it, 'du에게 묻는 문장에 존칭 Sie')
                gc = gov_case(text[:text.index(it['fills'][0])] if text.index(it['fills'][0]) > 0 else '')
                vt = re.search(r'\b(besuche|kennst|fragt|vermisse|für|auf|ohne|helfen|gehört|danke|geht es|gefällt|mit|gebe)\b', text, re.I)
                expc = {'besuche': 'A', 'kennst': 'A', 'fragt': 'A', 'vermisse': 'A', 'für': 'A', 'auf': 'A', 'ohne': 'A',
                        'helfen': 'D', 'gehört': 'D', 'danke': 'D', 'geht es': 'D', 'gefällt': 'D', 'mit': 'D', 'gebe': 'D'}.get(vt.group(1).lower() if vt else '', '?')
                if expc != m['c']:
                    err(drill, it, '격을 정하는 말과 격이 다름')
            elif k == 'refl':
                i = subj_index(it)
                if i is None or i != m['i']:
                    err(drill, it, '주어와 인칭이 맞지 않음')
                exp = REFL[m['c']].split()[m['i']]
                if it['ans'] != exp:
                    err(drill, it, '재귀대명사가 다름: %s 이어야 함' % exp)
                forms = vforms(m['v'], 'prs', m['i'])
                words = text.rstrip('.').split()
                if forms:
                    vf = [f.split() for f in forms]
                    if not any(words[1] == f[0] and (len(f) == 1 or words[-1] == f[1]) for f in vf):
                        err(drill, it, '동사 형태가 사전과 다름: %s' % forms)
                rest = text.split(' ' + it['fills'][0] + ' ', 1)[-1]
                if m['c'] == 'D' and not re.search(r'\b(die|das|den|eine|ein)\b', rest):
                    err(drill, it, '3격 재귀인데 4격 목적어가 없음')
                if m['c'] == 'A' and re.search(r'^\S+ \S+ \S+ (die|das|den|eine|ein) ', text) and m['v'] not in ('erinnern', 'ärgern', 'freuen', 'interessieren', 'setzen'):
                    err(drill, it, '4격 재귀인데 다른 4격 목적어가 있음')
            elif k == 'rel':
                n = NOUN[m['n']]
                mm = re.match(r'^Das (ist|sind) (der|die|das) (\S+), ', text)
                if not mm:
                    err(drill, it, '선행사를 찾지 못함')
                else:
                    g = 'p' if m['num'] == 'p' else n['g']
                    if mm.group(2) != DEF['N'].split()[GI[g]] or mm.group(3) != (n['pl'] if m['num'] == 'p' else n['w']):
                        err(drill, it, '선행사 관사 · 명사가 다름')
                    if (mm.group(1) == 'sind') != (m['num'] == 'p'):
                        err(drill, it, 'ist/sind와 수가 다름')
                    exp = REL[m['c']].split()[GI[g]]
                    if it['ans'] != exp or g != m['g']:
                        err(drill, it, '관계대명사가 다름: %s 이어야 함' % exp)
            elif k in ('prs', 'prt'):
                i = subj_index(it)
                if i != m['i']:
                    err(drill, it, '주어와 인칭이 맞지 않음')
                forms = vforms(m['v'], k, m['i'])
                if forms is None:
                    err(drill, it, '사전에도 손 표에도 없는 동사')
                else:
                    if it['ans'] not in forms:
                        err(drill, it, '동사 형태가 사전과 다름: %s' % sorted(forms))
                    for a in it['alts']:
                        if a not in forms and not (m['v'] == 'tun' or m['v'] in HAND):
                            errs['참고'].append('%s %s: 함께 받는 %s (사전: %s)' % (m['v'], k, a, sorted(forms)))
            elif k == 'perf':
                i = subj_index(it)
                if i != m['i']:
                    err(drill, it, '주어와 인칭이 맞지 않음')
                aux = (SEIN if m['v'] in SEIN_VERBS else HABEN)[m['i']]
                pp = vforms(m['v'], 'pp')
                if pp is None:
                    err(drill, it, '과거분사가 사전에 없음')
                else:
                    if it['fills'][0] != aux:
                        err(drill, it, '보조 동사가 다름: %s 이어야 함' % aux)
                    if it['fills'][1] not in pp:
                        err(drill, it, '과거분사가 사전과 다름: %s' % sorted(pp))
                    if not text.endswith(' ' + it['fills'][1] + '.'):
                        err(drill, it, '과거분사가 문장 끝에 있지 않음')
            elif k == 'imp':
                t = m['t']
                if t < 2:
                    forms = vforms(m['v'], 'imp2s' if t == 0 else 'imp2p')
                    if forms is None:
                        err(drill, it, '명령형이 사전에 없음')
                    else:
                        if it['ans'] not in forms:
                            err(drill, it, '명령형이 사전과 다름: %s' % sorted(forms))
                        for a in it['alts']:
                            if a not in forms:
                                errs['참고'].append('%s 명령형: 함께 받는 %s (사전: %s)' % (m['v'], a, sorted(forms)))
                else:
                    v = D['verbs'][m['v']]
                    inf = m['v']
                    if v.get('sep'):
                        exp = inf[len(v['sep']):] + ' Sie ' + v['sep']
                    else:
                        exp = 'seien Sie' if inf == 'sein' else inf + ' Sie'
                    if it['ans'] != exp:
                        err(drill, it, 'Sie 명령형이 다름: %s 이어야 함' % exp)
                if not text.endswith('!'):
                    err(drill, it, '명령문이 !로 끝나지 않음')
                sp = D['verbs'][m['v']].get('sep')
                if sp and not text.endswith(' ' + sp + '!'):
                    err(drill, it, '분리 전철이 문장 끝에 있지 않음')
            elif k == 'k2':
                i = subj_index(it)
                if i != m['i']:
                    err(drill, it, '주어와 인칭이 맞지 않음')
                v = D['verbs'][m['v']]
                syn = vforms(m['v'], 'k2', m['i']) if v['k2'].get('syn') else None
                wu = WUERDE[m['i']] + ' ' + m['v']
                accept = set(it['alts'])
                if v['k2'].get('syn'):
                    if syn is None:
                        err(drill, it, '접속법 II 형태가 사전에 없음')
                    elif not (accept - {wu}) <= syn:
                        err(drill, it, '고유 형태가 사전과 다름: %s / %s' % (sorted(accept - {wu}), sorted(syn)))
                if v['k2'].get('wuerde') and wu not in accept:
                    err(drill, it, 'würde 형태를 받지 않음: %s' % wu)
                if not v['k2'].get('wuerde') and wu in accept:
                    err(drill, it, 'würde 형태를 받으면 안 됨')
                if m.get('wu') and not text.endswith(' ' + m['v'] + '.'):
                    err(drill, it, 'würde 문장의 원형이 끝에 있지 않음')
                if v['cls'] == 'reg' and v['k2'].get('syn'):
                    err(drill, it, '규칙 동사에 고유 형태')
                prt = vforms(m['v'], 'prt', m['i']) or set()
                if v['cls'] != 'mod' and (accept - {wu}) & prt:
                    err(drill, it, '과거형과 같은 고유 형태를 받음(würde + 원형이어야 함): %s' % sorted((accept - {wu}) & prt))
            elif k == 'pass':
                pl = m['pl']
                i = 5 if pl else 2
                pp = vforms(m['v'], 'pp')
                exp = {'prs': WERDEN[i] + ' %s', 'prt': WURDE[i] + ' %s', 'prf': ('sind' if pl else 'ist') + ' %s worden',
                       'mod': ('müssen' if pl else 'muss') + ' %s werden'}[m['tense']]
                if m['v'] == 'finden' and m['tense'] == 'prs':
                    err(drill, it, 'finden의 수동 현재는 쓰지 않기로 함')
                if pp is None:
                    err(drill, it, '과거분사가 사전에 없음')
                elif it['ans'] not in {exp % p for p in pp}:
                    err(drill, it, '수동태 형태가 다름: %s' % (exp % sorted(pp)[0]))
                subj = text[:text.index(it['fills'][0])].strip().split()
                if (subj[0] in ('Die',) and len(subj) == 2 and subj[1] in ('Häuser', 'Autos', 'Briefe', 'Türen', 'Fenster', 'Kartoffeln', 'Bücher', 'Gäste', 'Kinder', 'Rechnungen', 'Hemden', 'Wohnungen', 'Kurse', 'Regeln', 'Texte', 'Schlüssel')) != pl:
                    if not (subj == ['Die', 'Wohnung'] or subj == ['Die', 'Tür'] or subj == ['Die', 'Schule'] or subj == ['Die', 'Rechnung'] or subj == ['Die', 'Regel']):
                        err(drill, it, '주어의 수와 동사가 맞지 않음')
            elif k == 'cur':
                check_cur(drill, it, CUR[drill][m['i']]['m'])
            else:
                err(drill, it, '모르는 문항 종류 ' + k)

    total = sum(count.values())
    nerr = sum(len(v) for kk, v in errs.items() if kk != '참고')
    print('문항 %d개 검사 · 잘못 %d' % (total, nerr))
    for d in count:
        print('  %-6s %5d개 · 잘못 %d' % (d, count[d], len(errs.get(d, []))))
    for kk, v in errs.items():
        uniq = sorted(set(v))
        print('──', kk, len(v), '건 (서로 다른 %d)' % len(uniq))
        for x in uniq[:25]:
            print('   ', x)
    if um_missing:
        print('사전에 없어 손 표 · 규칙으로 확인한 낱말:', ' '.join(sorted(um_missing)))
    return 1 if nerr else 0


if __name__ == '__main__':
    sys.exit(main())
