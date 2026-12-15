#!/usr/bin/env python3
"""Formentrainer 문항 검사

tools/dump.js 가 만든 문항(JSON)을 엔진(assets/engine.js)과 따로 만든 표로 다시 채점합니다.
  · 관사 · 대명사 · 형용사 어미: 이 파일의 표로 정답을 다시 계산하고, 문장 속 명사 형태와 격을 지배하는 말(전치사 · 동사)도 확인
  · 동사: UniMorph 독일어 사전(Wiktionary)의 형태와 대조(사전에 없는 낱말은 아래 HAND 표)
  · 엔진의 답 확인: 정답은 맞고 다른 보기 · 다른 인칭 형태는 틀리는지(dump.js가 적어 둔 결과)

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
  losfahren wegfahren rennen springen spazieren gehen verschwinden'''.split())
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
}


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
            if re.search(r'[{}]|  | [.,!?]$|^\s', text) or not re.match(r'^[A-ZÄÖÜ]', text) or text[-1] not in '.?!':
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
            elif k == 'pass':
                pl = m['pl']
                i = 5 if pl else 2
                pp = vforms(m['v'], 'pp')
                exp = {'prs': WERDEN[i] + ' %s', 'prt': WURDE[i] + ' %s', 'prf': ('sind' if pl else 'ist') + ' %s worden',
                       'mod': ('müssen' if pl else 'muss') + ' %s werden'}[m['tense']]
                if pp is None:
                    err(drill, it, '과거분사가 사전에 없음')
                elif it['ans'] not in {exp % p for p in pp}:
                    err(drill, it, '수동태 형태가 다름: %s' % (exp % sorted(pp)[0]))
                subj = text[:text.index(it['fills'][0])].strip().split()
                if (subj[0] in ('Die',) and len(subj) == 2 and subj[1] in ('Häuser', 'Autos', 'Briefe', 'Türen', 'Fenster', 'Kartoffeln', 'Bücher', 'Gäste', 'Kinder', 'Rechnungen', 'Hemden', 'Wohnungen', 'Kurse', 'Regeln', 'Texte', 'Schlüssel')) != pl:
                    if not (subj == ['Die', 'Wohnung'] or subj == ['Die', 'Tür'] or subj == ['Die', 'Schule'] or subj == ['Die', 'Rechnung'] or subj == ['Die', 'Regel']):
                        err(drill, it, '주어의 수와 동사가 맞지 않음')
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
