#!/usr/bin/env python3
"""data.js 의 동사·명사 형태를 UniMorph 독일어 사전(Wiktionary)과 대조합니다.

UniMorph 데이터는 저장소에 넣지 않습니다. https://github.com/unimorph/deu 를 받아
환경 변수 UNIMORPH_DEU 에 파일 deu 의 경로를 적거나(기본값 /home/claude/ext/unimorph-deu/deu) 첫 인자로 줍니다.
UniMorph에 없는 낱말(sein·tun·möchten·Regen·Ferien 등)은 '사전에 없음'으로 따로 보여 주고, 손으로 확인한 형태를 씁니다.
"""
import collections
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
UM = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('UNIMORPH_DEU', '/home/claude/ext/unimorph-deu/deu')


def load_data():
    s = open(os.path.join(APP, 'assets', 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def load_um():
    U = collections.defaultdict(lambda: collections.defaultdict(set))
    for line in open(UM, encoding='utf-8'):
        p = line.rstrip('\n').split('\t')
        if len(p) == 3:
            U[p[0].strip()][p[2].strip()].add(p[1].strip().replace('\u00a0', ' '))
    return U


# 사전과 다르지만 맞는 형태(두덴 기준): Stau의 복수는 Staus가 보통이고 Staue는 드뭅니다.
KNOWN = {('Stau', 'N;NOM;MASC;PL'), ('Stau', 'N;DAT;MASC;PL')}

SLOT = [('SG', '1'), ('SG', '2'), ('SG', '3'), ('PL', '1'), ('PL', '2'), ('PL', '3')]
G = {'m': 'MASC', 'f': 'FEM', 'n': 'NEUT'}


def main():
    D, U = load_data(), load_um()
    bad, missing, extra, ok = [], [], [], 0

    def chk(lemma, feat, form, what):
        nonlocal ok
        if lemma not in U:
            missing.append('%s (%s)' % (lemma, what))
            return
        have = U[lemma].get(feat)
        if not have:
            missing.append('%s %s (%s): 사전에 칸 없음' % (lemma, feat, what))
            return
        alts = form.split('|')
        if (lemma, feat) in KNOWN:
            ok += 1
            return
        if alts[0] not in have:
            bad.append('%-14s %-22s %-18s ← 사전: %s' % (lemma, feat, alts[0], ' / '.join(sorted(have))))
            return
        for a in alts[1:]:
            if a not in have:
                extra.append('%s %s: %s (사전: %s)' % (lemma, feat, a, ' / '.join(sorted(have))))
        ok += 1

    for inf, v in D['verbs'].items():
        for i, (n, p) in enumerate(SLOT):
            chk(inf, 'V;IND;%s;%s;PRS' % (n, p), v['prs'][i], '현재')
            if 'prt' in v:
                chk(inf, 'V;IND;%s;%s;PST' % (n, p), v['prt'][i], '과거')
        if 'pp' in v:
            chk(inf, 'V.PTCP;PST', v['pp'], '과거분사')
        if 'imp' in v:
            chk(inf, 'V;IMP;SG;2', v['imp'][0], '명령형 du')
            chk(inf, 'V;IMP;PL;2', v['imp'][1], '명령형 ihr')
        if 'k2' in v and v['k2'].get('syn'):
            for i, (n, p) in enumerate(SLOT):
                chk(inf, 'V;SBJV;%s;%s;PST' % (n, p), v['k2']['syn'][i], '접속법 II')
    for nn in D['nouns']:
        w, g = nn['w'], nn['g']
        if g == 'p':
            continue
        if 'pl' in nn:
            chk(w, 'N;NOM;%s;PL' % G[g], nn['pl'], '복수')
        if 'gen' in nn:
            chk(w, 'N;GEN;%s;SG' % G[g], nn['gen'], '2격')
        if 'nd' in nn:
            chk(w, 'N;ACC;%s;SG' % G[g], nn['nd'], 'n-변화 4격')
            chk(w, 'N;DAT;%s;SG' % G[g], nn['nd'], 'n-변화 3격')
        if 'pl' in nn:
            dp = nn['pl'] if nn['pl'][-1] in 'ns' else nn['pl'] + 'n'
            chk(w, 'N;DAT;%s;PL' % G[g], dp, '3격 복수')
    print('맞음 %d · 다름 %d · 사전에 없음 %d · 함께 받는 다른 형태(사전에 없음) %d' % (ok, len(bad), len(missing), len(extra)))
    for x in extra:
        print('  참고  ', x)
    for b in bad:
        print('  다름  ', b)
    seen = collections.OrderedDict()
    for m in missing:
        seen.setdefault(m.split(' ')[0], []).append(m)
    for k, ms in seen.items():
        print('  없음  ', k, '·', len(ms), '칸')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
