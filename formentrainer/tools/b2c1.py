#!/usr/bin/env python3
"""SODA Formentrainer · B2 · C1 연습 문항

tools/build.py 가 불러 assets/data.js 의 'cur'(연습별로 미리 만든 문항 목록)를 만듭니다.
B2 · C1 문항은 문장 짜임이 길고 낱말마다 쓰임이 달라서, A1–B1처럼 문장 틀에 낱말을 넣어 그때그때 만들지 않고 여기서 문항을 모두 만들어 둡니다.
화면(assets/engine.js)은 그 가운데서 칸을 고루 돌아가며 냅니다.

연습 (Syntalab 과)
  B2  gpr    2격 전치사            L37  aufgrund · innerhalb · statt … + 관사 + 명사 2격
      part   분사를 형용사로       L32  관계문 → 현재분사 · 과거분사 + 형용사 어미
      k1     접속법 I             L33  직접 화법 → 간접 화법(3인칭, 복수는 접속법 II 대체형)
      vermut 추측의 화법조동사     L36  muss · dürfte · könnte · kann nicht · wird + 지금 일 · 지난 일 짐작
  C1  appos  동격                L46  동격 명사구의 격 맞추기(관사 + 형용사)
      nom    명사체              L38 · L39  부사절 · dass 문장 → 전치사 + 명사구
      pattr  확장된 분사 수식어    L41  관계문 → 분사 수식어 · zu + 현재분사
      passx  수동의 확장과 대체    L42  sich lassen · sein + zu · -bar · 접속법 II 수동 · bekommen 수동

data.js 에 들어가는 문항 하나(짧은 키)
  c 칸 · p 문장 조각(글자와 {b: 빈칸 번호}) · f 빈칸마다 들어갈 말 · a 받는 답(첫째가 정답) ·
  fu [[받는 답들, 그 답으로 쓴 완성 문장], …](답에 따라 완성 문장이 다를 때만) · src 바꾸기 전 문장 · ch 문장 위 칩 [[독일어, 한국어], …] ·
  w 풀이 줄(HTML) · t 표 [종류, 성, 격](engine.js가 표를 그림) · tw 답의 낱말 수 - 1
  m 검사용 정보: data.js 에는 넣지 않고 tools/verify.py 가 이 파일을 불러 씁니다(같은 순서).
"""
import re

CASES = ['N', 'A', 'D', 'G']
CK = {'N': '1격', 'A': '4격', 'D': '3격', 'G': '2격'}
GK = {'m': '남성', 'f': '여성', 'n': '중성', 'p': '복수'}
GI = {'m': 0, 'f': 1, 'n': 2, 'p': 3}
DEF = {'N': ('der', 'die', 'das', 'die'), 'A': ('den', 'die', 'das', 'die'), 'D': ('dem', 'der', 'dem', 'den'), 'G': ('des', 'der', 'des', 'der')}
EIN = {'N': ('', 'e', '', 'e'), 'A': ('en', 'e', '', 'e'), 'D': ('em', 'er', 'em', 'en'), 'G': ('es', 'er', 'es', 'er')}
WEAK = {'N': ('e', 'e', 'e', 'en'), 'A': ('en', 'e', 'e', 'en'), 'D': ('en',) * 4, 'G': ('en',) * 4}
MIXED = {'N': ('er', 'e', 'es', 'en'), 'A': ('en', 'e', 'es', 'en'), 'D': ('en',) * 4, 'G': ('en',) * 4}
STRONG = {'N': ('er', 'e', 'es', 'e'), 'A': ('en', 'e', 'es', 'e'), 'D': ('em', 'er', 'em', 'en'), 'G': ('en', 'er', 'en', 'er')}
DECL = {'w': WEAK, 'm': MIXED, 's': STRONG}
DECL_KO = {'w': '약변화', 'm': '혼합변화', 's': '강변화'}
KIND_DECL = {'def': 'w', 'ein': 'm', 'none': 's'}


def de(s):
    s = str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
    return '<span lang="de">' + s + '</span>'


def cap(s):
    return s[:1].upper() + s[1:]


def art(kind, c, g):
    if kind == 'def':
        return DEF[c][GI[g]]
    if kind == 'ein':
        return 'ein' + EIN[c][GI[g]]
    return ''


def ending(kind, c, g):
    return DECL[KIND_DECL[kind]][c][GI[g]]


def auto_de(text):
    """풀이 줄의 독일어 낱말(라틴 문자로 된 말)을 <span lang="de"> 로 감쌉니다"""
    text = text.replace('&', '&amp;')
    w = r"[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß\-]*"
    return re.sub(w + r"(?:(?: | … )" + w + r")*", lambda m: de(m.group(0)), text)


# ───────── 명사 ─────────
# 이름: (성, 2격 단수(다른 꼴은 |), 복수, n-변화 꼴, 뜻). 복수로만 쓰는 명사는 성 'p'
NOUN = {
    'Streik': ('m', 'Streiks|Streikes', 'Streiks', '', '파업'), 'Sturm': ('m', 'Sturms|Sturmes', 'Stürme', '', '폭풍'),
    'Gewitter': ('n', 'Gewitters', 'Gewitter', '', '뇌우'), 'Hitze': ('f', 'Hitze', '', '', '더위'),
    'Unfall': ('m', 'Unfalls|Unfalles', 'Unfälle', '', '사고'), 'Baustelle': ('f', 'Baustelle', 'Baustellen', '', '공사장'),
    'Woche': ('f', 'Woche', 'Wochen', '', '주'), 'Monat': ('m', 'Monats|Monates', 'Monate', '', '달'),
    'Tag': ('m', 'Tages|Tags', 'Tage', '', '날'), 'Stunde': ('f', 'Stunde', 'Stunden', '', '시간'), 'Jahr': ('n', 'Jahres|Jahrs', 'Jahre', '', '해'),
    'Gebäude': ('n', 'Gebäudes', 'Gebäude', '', '건물'), 'Schule': ('f', 'Schule', 'Schulen', '', '학교'),
    'Stadt': ('f', 'Stadt', 'Städte', '', '도시'), 'Zentrum': ('n', 'Zentrums', 'Zentren', '', '중심가'),
    'Dorf': ('n', 'Dorfes|Dorfs', 'Dörfer', '', '마을'), 'Bus': ('m', 'Busses', 'Busse', '', '버스'),
    'Auto': ('n', 'Autos', 'Autos', '', '자동차'), 'U-Bahn': ('f', 'U-Bahn', 'U-Bahnen', '', '지하철'), 'Taxi': ('n', 'Taxis', 'Taxis', '', '택시'),
    'Kaffee': ('m', 'Kaffees', '', '', '커피'),
    'Unterricht': ('m', 'Unterrichts|Unterrichtes', '', '', '수업'), 'Prüfung': ('f', 'Prüfung', 'Prüfungen', '', '시험'),
    'Konzert': ('n', 'Konzerts|Konzertes', 'Konzerte', '', '콘서트'), 'Film': ('m', 'Films|Filmes', 'Filme', '', '영화'),
    'Termin': ('m', 'Termins|Termines', 'Termine', '', '약속'), 'Rechnung': ('f', 'Rechnung', 'Rechnungen', '', '계산서'),
    'Vertrag': ('m', 'Vertrags|Vertrages', 'Verträge', '', '계약'), 'Kurs': ('m', 'Kurses', 'Kurse', '', '강좌'),
    'Wörterbuch': ('n', 'Wörterbuchs|Wörterbuches', 'Wörterbücher', '', '사전'), 'Lehrer': ('m', 'Lehrers', 'Lehrer', '', '선생님'),
    'Freundin': ('f', 'Freundin', 'Freundinnen', '', '친구(여자)'), 'Regen': ('m', 'Regens', '', '', '비'),
    'Kälte': ('f', 'Kälte', '', '', '추위'), 'Nebel': ('m', 'Nebels', 'Nebel', '', '안개'), 'Lärm': ('m', 'Lärms|Lärmes', '', '', '소음'),
    'Erkältung': ('f', 'Erkältung', 'Erkältungen', '', '감기'),
    'Nachbar': ('m', 'Nachbarn', 'Nachbarn', 'Nachbarn', '이웃'), 'Ferien': ('p', '', 'Ferien', '', '방학'),
    'Bauarbeiten': ('p', '', 'Bauarbeiten', '', '공사'), 'Feiertag': ('m', 'Feiertags|Feiertages', 'Feiertage', '', '공휴일'),
    'Situation': ('f', 'Situation', 'Situationen', '', '상황'), 'Kosten': ('p', '', 'Kosten', '', '비용'),
    'Jubiläum': ('n', 'Jubiläums', 'Jubiläen', '', '기념일'),
    # 동격(appos)의 직업 명사
    'Leiter': ('m', 'Leiters', 'Leiter', '', '책임자'), 'Leiterin': ('f', 'Leiterin', 'Leiterinnen', '', '책임자'),
    'Chef': ('m', 'Chefs', 'Chefs', '', '상사'), 'Chefin': ('f', 'Chefin', 'Chefinnen', '', '상사'),
    'Kollege': ('m', 'Kollegen', 'Kollegen', 'Kollegen', '동료'), 'Kollegin': ('f', 'Kollegin', 'Kolleginnen', '', '동료'),
    'Architekt': ('m', 'Architekten', 'Architekten', 'Architekten', '건축가'), 'Architektin': ('f', 'Architektin', 'Architektinnen', '', '건축가'),
    'Arzt': ('m', 'Arztes', 'Ärzte', '', '의사'), 'Ärztin': ('f', 'Ärztin', 'Ärztinnen', '', '의사'),
    'Lehrerin': ('f', 'Lehrerin', 'Lehrerinnen', '', '선생님'),
    # 분사(part)의 명사
    'Kind': ('n', 'Kindes|Kinds', 'Kinder', '', '아이'), 'Hund': ('m', 'Hundes|Hunds', 'Hunde', '', '개'), 'Preis': ('m', 'Preises', 'Preise', '', '가격'),
    'Zug': ('m', 'Zuges|Zugs', 'Züge', '', '기차'), 'Leute': ('p', '', 'Leute', '', '사람들'), 'Wasser': ('n', 'Wassers', '', '', '물'),
    'Frau': ('f', 'Frau', 'Frauen', '', '여자'), 'Mädchen': ('n', 'Mädchens', 'Mädchen', '', '소녀'), 'Temperatur': ('f', 'Temperatur', 'Temperaturen', '', '기온'),
    'Mann': ('m', 'Mannes|Manns', 'Männer', '', '남자'), 'Ei': ('n', 'Eis|Eies', 'Eier', '', '달걀'), 'Tür': ('f', 'Tür', 'Türen', '', '문'),
    'Brief': ('m', 'Briefes|Briefs', 'Briefe', '', '편지'), 'Fahrrad': ('n', 'Fahrrads|Fahrrades', 'Fahrräder', '', '자전거'),
    'Schlüssel': ('m', 'Schlüssels', 'Schlüssel', '', '열쇠'), 'Fenster': ('n', 'Fensters', 'Fenster', '', '창문'), 'Buch': ('n', 'Buches|Buchs', 'Bücher', '', '책'),
    'Gast': ('m', 'Gastes|Gasts', 'Gäste', '', '손님'), 'Tisch': ('m', 'Tisches|Tischs', 'Tische', '', '탁자'), 'Essen': ('n', 'Essens', '', '', '음식'),
    'Blatt': ('n', 'Blattes|Blatts', 'Blätter', '', '잎'), 'Schnee': ('m', 'Schnees', '', '', '눈'),
}


def nform(w, c, num):
    """명사의 격 꼴(다른 꼴은 |). num: sg · p"""
    g, gen, pl, nd, _ = NOUN[w]
    if num == 'p' or g == 'p':
        b = pl
        if c == 'D' and not re.search(r'[ns]$', b):
            b += 'n'
        return b
    if c == 'N':
        return w
    if nd:
        return nd
    return gen if c == 'G' else w


def combos(a, b):
    """'des' + 'Streiks|Streikes' → ['des Streiks', 'des Streikes']"""
    return [(a + ' ' + x).strip() for x in b.split('|')]


def join(parts, fills):
    return ''.join(p if isinstance(p, str) else fills[p['b']] for p in parts)


def blanks(text):
    """'Das Problem ___ leicht ___.' → ['Das Problem ', {b:0}, ' leicht ', {b:1}, '.'] (빈 글자 조각은 뺌)"""
    out, k = [], 0
    for i, s in enumerate(text.split('___')):
        if i:
            out.append({'b': k})
            k += 1
        if s:
            out.append(s)
    return out


def mk(c, parts, fills, ans, why, **kw):
    """문항 하나. ans: 받는 답(첫째가 정답)"""
    it = {'c': c, 'p': parts, 'f': fills, 'a': ans, 'w': why}
    for k, v in kw.items():
        if v not in (None, '', [], 0):
            it[k] = v
    n = len(ans[0].split()) - 1
    if n:
        it['tw'] = n
    return it


# ═════════ B2 · 2격 전치사 (gpr) ═════════
# (문장, 명사구 '관사:명사[:p]', 전치사, 뜻)
GPR = [
    ('Aufgrund {NP} fällt der Unterricht heute aus.', 'def:Streik def:Sturm def:Gewitter def:Hitze', 'aufgrund', '~ 때문에'),
    ('Aufgrund {NP} ist die Straße gesperrt.', 'def:Unfall ein:Unfall def:Baustelle ein:Baustelle', 'aufgrund', '~ 때문에'),
    ('Infolge {NP} kam es zu langen Verspätungen.', 'def:Streik def:Sturm def:Unfall ein:Unfall def:Bauarbeiten', 'infolge', '~의 결과로'),
    ('Innerhalb {NP} bekommen Sie eine Antwort.', 'ein:Woche ein:Monat ein:Tag ein:Stunde', 'innerhalb', '~ 안에(시간)'),
    ('Innerhalb {NP} hat sich hier viel verändert.', 'ein:Jahr', 'innerhalb', '~ 안에(시간)'),
    ('Innerhalb {NP} ist das Rauchen verboten.', 'def:Gebäude def:Schule', 'innerhalb', '~ 안에서(장소)'),
    ('Wir wohnen außerhalb {NP}.', 'def:Stadt def:Zentrum def:Dorf', 'außerhalb', '~ 밖에'),
    ('Statt {NP} nehme ich heute das Fahrrad.', 'def:Bus def:Auto def:U-Bahn ein:Taxi', 'statt', '~ 대신에'),
    ('Statt {NP} trinke ich lieber einen Tee.', 'ein:Kaffee', 'statt', '~ 대신에'),
    ('Während {NP} darf man nicht telefonieren.', 'def:Unterricht def:Prüfung def:Konzert def:Film', 'während', '~ 동안'),
    ('Während {NP} war ich bei meinen Großeltern.', 'def:Ferien def:Feiertag:p', 'während', '~ 동안'),
    ('Bezüglich {NP} habe ich noch eine Frage.', 'def:Termin def:Rechnung def:Vertrag def:Kurs def:Prüfung', 'bezüglich', '~에 관해'),
    ('Mithilfe {NP} habe ich den Text verstanden.', 'ein:Wörterbuch def:Lehrer ein:Freundin', 'mithilfe', '~의 도움으로'),
    ('Trotz {NP} sind wir spazieren gegangen.', 'def:Regen def:Kälte def:Nebel def:Gewitter', 'trotz', '~에도 불구하고'),
    ('Trotz {NP} ist er zur Arbeit gegangen.', 'ein:Erkältung', 'trotz', '~에도 불구하고'),
    ('Wegen {NP} konnte ich nicht schlafen.', 'def:Lärm def:Hitze def:Gewitter def:Nachbar:p', 'wegen', '~ 때문에'),
    ('Wegen {NP} kommen wir etwas später.', 'ein:Unfall ein:Termin def:Bauarbeiten', 'wegen', '~ 때문에'),
    ('Wegen {NP} ist die Schule geschlossen.', 'def:Ferien def:Feiertag', 'wegen', '~ 때문에'),
    ('Angesichts {NP} müssen wir sparen.', 'def:Situation def:Kosten def:Preis:p', 'angesichts', '~을 고려하면'),
    ('Anlässlich {NP} gibt es ein großes Fest.', 'def:Jubiläum def:Feiertag', 'anlässlich', '~을 맞아'),
]
NOM_ART = {'def': ('der', 'die', 'das', 'die'), 'ein': ('ein', 'eine', 'ein', '')}


def build_gpr():
    out = []
    for text, nps, prep, ko in GPR:
        i = text.index('{NP}')
        pre, post = text[:i], text[i + 4:]
        for spec in nps.split():
            kind, w, *pl = spec.split(':')
            g0 = NOUN[w][0]
            num = 'p' if (pl or g0 == 'p') else 'sg'
            g = 'p' if num == 'p' else g0
            a = art(kind, 'G', g)
            ans = combos(a, nform(w, 'G', num))
            nom = (NOM_ART[kind][GI[g]] + ' ' + (NOUN[w][2] if num == 'p' else w)).strip()
            why = [de(cap(prep)) + ' → 2격 (' + ko + ')',
                   '명사 ' + de(nom) + ' → ' + GK[g] + (' (복수로만 써요)' if g0 == 'p' else '')]
            if g == 'p':
                why.append('2격 복수: 관사 ' + de('der') + ', 명사는 그대로 → ' + de(ans[0]))
            elif g == 'f':
                why.append('2격 여성: ' + de('der' if kind == 'def' else 'einer') + ', 명사는 그대로 → ' + de(ans[0]))
            elif NOUN[w][3]:
                why.append('2격 남성: ' + de('des') + ' + 명사 → ' + de(ans[0]))
                why.append('n-변화 명사라서 명사 끝에 -(e)s가 아니라 -n이 붙어요.')
            else:
                why.append('2격 ' + GK[g] + ': ' + de('des' if kind == 'def' else 'eines') + ' + 명사 끝에 -(e)s → ' + de(ans[0]) +
                           (' (' + de(ans[1]) + '도 맞아요)' if len(ans) > 1 else ''))
            out.append(mk(g + '|' + kind, [pre, {'b': 0}, post] if pre else [{'b': 0}, post], [ans[0] if pre else cap(ans[0])], ans, why,
                          ch=[[nom, NOUN[w][4]]], t=[kind, g, 'G'],
                          m={'k': 'gpr', 'prep': prep, 'kind': kind, 'n': w, 'g': g, 'num': num}))
    return out


# ═════════ C1 · 동격 (appos) ═════════
APPOS_T = [
    ('N', '{H}, {AP}, kommt heute zu Besuch.'),
    ('N', '{H}, {AP}, hat die Besprechung geleitet.'),
    ('A', 'Kennen Sie schon {H}, {AP}?'),
    ('A', 'Wir haben {H}, {AP}, zum Essen eingeladen.'),
    ('D', 'Ich habe gestern mit {H}, {AP}, gesprochen.'),
    ('D', 'Das Paket ist von {H}, {AP}.'),
    ('G', 'Das ist das Büro {H}, {AP}.'),
    ('G', 'Wir feiern heute den Geburtstag {H}, {AP}.'),
]
APPOS_H = {'m': {'N': ['Herr Weber'], 'A': ['Herrn Weber'], 'D': ['Herrn Weber'], 'G': ['meines Bruders', 'unseres Nachbarn']},
           'f': {'N': ['Frau Klein'], 'A': ['Frau Klein'], 'D': ['Frau Klein'], 'G': ['meiner Schwester', 'unserer Nachbarin']}}
APPOS_R = [('Leiter', 'neu'), ('Chef', 'neu'), ('Kollege', 'neu'), ('Architekt', 'bekannt'), ('Arzt', 'erfahren'), ('Lehrer', 'jung'),
           ('Leiterin', 'neu'), ('Chefin', 'neu'), ('Kollegin', 'neu'), ('Architektin', 'bekannt'), ('Ärztin', 'erfahren'), ('Lehrerin', 'jung')]
APPOS_G = ('Architekt', 'Arzt', 'Lehrer', 'Architektin', 'Ärztin', 'Lehrerin')   # 2격 틀(형 · 이웃의 직업)에 쓰는 것


def build_appos():
    out = []
    for c, text in APPOS_T:
        for role, adj in APPOS_R:
            if c == 'G' and role not in APPOS_G:
                continue
            g = NOUN[role][0]
            for h in APPOS_H[g][c]:
                s = text.replace('{H}', h)
                i = s.index('{AP}')
                a, e = DEF[c][GI[g]], WEAK[c][GI[g]]
                ans = a + ' ' + adj + e
                noun = nform(role, c, 'sg')
                nom = DEF['N'][GI[g]] + ' ' + adj + WEAK['N'][GI[g]] + ' ' + role
                why = ['동격은 앞 명사와 같은 격 → 앞 명사 ' + de(h) + ' → ' + CK[c],
                       CK[c] + ' ' + GK[g] + ': 정관사 ' + de(a) + ' · 형용사는 약변화 ' + de('-' + e)]
                if c != 'N' and NOUN[role][3]:
                    why.append('n-변화 명사: 1격이 아니면 ' + de(role) + ' → ' + de(noun))
                elif c == 'G' and g == 'm':
                    why.append('2격 남성 명사에는 -(e)s가 붙어요 → ' + de(noun))
                if c in ('A', 'D') and g == 'm':
                    why.append('앞 명사의 ' + de('Herr') + '도 n-변화 명사예요 → 3격 · 4격 ' + de('Herrn'))
                out.append(mk(c + '|' + g, [s[:i], {'b': 0}, ' ' + noun + s[i + 4:]], [ans], [ans], why,
                              ch=[[nom, NOUN[role][4]]], t=['def', g, c],
                              m={'k': 'appos', 'case': c, 'g': g, 'n': role, 'adj': adj, 'noun': noun, 'head': h, 'tpl': text}))
    return out


# ═════════ B2 · 분사를 형용사로 (part) ═════════
# (관계문, 명사, 수, 동사, 종류 I(현재분사) · IIp(…된) · IIs(sein 완료), 틀)
# 틀: Nd 정관사 1격 · Ne ein 1격 · N0 관사 없이 1격 · Ad für + 정관사 · Ac durch + 정관사 · Dd mit + 정관사 · De mit + ein ·
#     D0 mit + 관사 없이 · Gd wegen + 정관사 · G0 wegen + 관사 없이
PART = [
    ('das Kind, das schläft', 'Kind', 'sg', 'schlafen', 'I', 'Nd Ne Dd De'),
    ('der Hund, der bellt', 'Hund', 'sg', 'bellen', 'I', 'Nd Ne Dd'),
    ('die Preise, die steigen', 'Preis', 'p', 'steigen', 'I', 'Nd N0 Gd G0'),
    ('der Zug, der ankommt', 'Zug', 'sg', 'ankommen', 'I', 'Nd Ne'),
    ('die Leute, die warten', 'Leute', 'p', 'warten', 'I', 'Nd N0 Dd D0'),
    ('das Wasser, das kocht', 'Wasser', 'sg', 'kochen', 'I', 'Nd N0 D0'),
    ('die Frau, die lacht', 'Frau', 'sg', 'lachen', 'I', 'Nd Ne Dd De'),
    ('das Mädchen, das weint', 'Mädchen', 'sg', 'weinen', 'I', 'Nd Ne Dd De'),
    ('die Kinder, die spielen', 'Kind', 'p', 'spielen', 'I', 'Nd N0 Dd D0'),
    ('der Bus, der abfährt', 'Bus', 'sg', 'abfahren', 'I', 'Nd Ne'),
    ('die Temperaturen, die sinken', 'Temperatur', 'p', 'sinken', 'I', 'Nd N0 Gd G0'),
    ('der Mann, der singt', 'Mann', 'sg', 'singen', 'I', 'Nd Ne Dd De'),
    ('das Ei, das gekocht wurde', 'Ei', 'sg', 'kochen', 'IIp', 'Nd Ne'),
    ('die Tür, die geöffnet wurde', 'Tür', 'sg', 'öffnen', 'IIp', 'Nd Ne Ac'),
    ('das Auto, das repariert wurde', 'Auto', 'sg', 'reparieren', 'IIp', 'Nd Ne Ad Dd De'),
    ('der Brief, der abgeschickt wurde', 'Brief', 'sg', 'abschicken', 'IIp', 'Nd Ne'),
    ('das Fahrrad, das gestohlen wurde', 'Fahrrad', 'sg', 'stehlen', 'IIp', 'Nd Ne'),
    ('der Schlüssel, den ich verloren habe', 'Schlüssel', 'sg', 'verlieren', 'IIp', 'Nd Ne'),
    ('die Fenster, die geschlossen wurden', 'Fenster', 'p', 'schließen', 'IIp', 'Nd N0 Ac'),
    ('das Buch, das ich gekauft habe', 'Buch', 'sg', 'kaufen', 'IIp', 'Nd Ad'),
    ('die Gäste, die eingeladen wurden', 'Gast', 'p', 'einladen', 'IIp', 'Nd Ad Dd'),
    ('der Tisch, der reserviert wurde', 'Tisch', 'sg', 'reservieren', 'IIp', 'Nd Ne'),
    ('das Essen, das bestellt wurde', 'Essen', 'sg', 'bestellen', 'IIp', 'Nd Ad'),
    ('die Gäste, die angekommen sind', 'Gast', 'p', 'ankommen', 'IIs', 'Nd N0 Ad Dd'),
    ('die Blätter, die gefallen sind', 'Blatt', 'p', 'fallen', 'IIs', 'Nd N0'),
    ('der Zug, der abgefahren ist', 'Zug', 'sg', 'abfahren', 'IIs', 'Nd'),
    ('die Preise, die gestiegen sind', 'Preis', 'p', 'steigen', 'IIs', 'Nd N0 Gd G0'),
    ('das Kind, das eingeschlafen ist', 'Kind', 'sg', 'einschlafen', 'IIs', 'Nd Ne Dd'),
    ('der Schnee, der geschmolzen ist', 'Schnee', 'sg', 'schmelzen', 'IIs', 'Nd N0'),
]
PP = {'kochen': 'gekocht', 'öffnen': 'geöffnet', 'reparieren': 'repariert', 'abschicken': 'abgeschickt', 'stehlen': 'gestohlen',
      'verlieren': 'verloren', 'schließen': 'geschlossen', 'kaufen': 'gekauft', 'einladen': 'eingeladen', 'reservieren': 'reserviert',
      'bestellen': 'bestellt', 'ankommen': 'angekommen', 'fallen': 'gefallen', 'abfahren': 'abgefahren', 'steigen': 'gestiegen',
      'einschlafen': 'eingeschlafen', 'schmelzen': 'geschmolzen'}
FRAMES = {'Nd': ('N', 'def', ''), 'Ne': ('N', 'ein', ''), 'N0': ('N', 'none', ''), 'Ad': ('A', 'def', 'für'), 'Ac': ('A', 'def', 'durch'),
          'Dd': ('D', 'def', 'mit'), 'De': ('D', 'ein', 'mit'), 'D0': ('D', 'none', 'mit'), 'Gd': ('G', 'def', 'wegen'), 'G0': ('G', 'none', 'wegen')}


def build_part():
    out = []
    for rel, w, num, verb, typ, frames in PART:
        g = 'p' if num == 'p' else NOUN[w][0]
        p = verb + 'd' if typ == 'I' else PP[verb]
        if typ == 'I':
            w0 = '관계문의 동사가 지금 하고 있는 일(능동) → 현재분사: 원형 + -d → ' + de(p)
        elif typ == 'IIp':
            w0 = '명사가 동작을 받았어요(…된) → 과거분사 → ' + de(p)
        else:
            w0 = '이미 끝난 상태 변화(sein + 과거분사) → 과거분사 → ' + de(p)
        for fr in frames.split():
            c, kind, prep = FRAMES[fr]
            e, a, dk = ending(kind, c, g), art(kind, c, g), KIND_DECL[kind]
            noun = nform(w, c, num)
            before = ' '.join(x for x in (prep, a) if x)
            why = [w0, (('관사 ' + de(a)) if a else '관사 없음') + (' (' + prep + ' + ' + CK[c] + ')' if prep else ' · 1격') + ' → ' +
                   DECL_KO[dk] + ' · ' + GK[g] + ' ' + CK[c] + ' 어미 ' + de('-' + e),
                   '분사에도 형용사처럼 명사 앞에서 어미를 붙여요.']
            out.append(mk(('I' if typ == 'I' else 'II') + '|' + dk, ([before + ' '] if before else []) + [{'b': 0}, ' ' + noun], [p + e], [p + e], why,
                          src=rel, t=[dk, g, c],
                          m={'k': 'part', 'verb': verb, 'typ': typ, 'kind': kind, 'case': c, 'g': g, 'n': w, 'num': num, 'p': p, 'prep': prep}))
    return out


# ═════════ C1 · 확장된 분사 수식어 · zu + 현재분사 (pattr) ═════════
# (관계문, 빈칸 앞, 빈칸 뒤, 동사, 종류 I · II · G(zu + 현재분사), 관사 종류, 격, 성 · 수)
#   G: 분리동사는 zu가 낱말 안에 들어가 빈칸에 함께(abzuholende), 그 밖의 동사는 zu를 빈칸 앞에 둡니다.
PATTR = [
    ('die Kosten, die in den letzten Jahren stark gestiegen sind', 'die in den letzten Jahren stark', 'Kosten', 'steigen', 'II', 'def', 'N', 'p'),
    ('der Bericht, der gestern veröffentlicht wurde', 'der gestern', 'Bericht', 'veröffentlichen', 'II', 'def', 'N', 'm'),
    ('die Aufgaben, die noch erledigt werden müssen', 'die noch zu', 'Aufgaben', 'erledigen', 'G', 'def', 'N', 'p'),
    ('ein Problem, das sich nicht lösen lässt', 'ein nicht zu', 'Problem', 'lösen', 'G', 'ein', 'N', 'n'),
    ('die Studenten, die am Kurs teilnehmen', 'die am Kurs', 'Studenten', 'teilnehmen', 'I', 'def', 'N', 'p'),
    ('mit dem Zug, der gerade abfährt', 'mit dem gerade', 'Zug', 'abfahren', 'I', 'def', 'D', 'm'),
    ('die Regeln, die beachtet werden müssen', 'die zu', 'Regeln', 'beachten', 'G', 'def', 'N', 'p'),
    ('das Paket, das abgeholt werden muss', 'das', 'Paket', 'abholen', 'G', 'def', 'N', 'n'),
    ('die Formulare, die bis Freitag ausgefüllt werden müssen', 'die bis Freitag', 'Formulare', 'ausfüllen', 'G', 'def', 'N', 'p'),
    ('der Vertrag, der von beiden Seiten unterschrieben wurde', 'der von beiden Seiten', 'Vertrag', 'unterschreiben', 'II', 'def', 'N', 'm'),
    ('eine Entscheidung, die schnell getroffen wurde', 'eine schnell', 'Entscheidung', 'treffen', 'II', 'ein', 'N', 'f'),
    ('die Kinder, die im Garten spielen', 'die im Garten', 'Kinder', 'spielen', 'I', 'def', 'N', 'p'),
    ('von den Mitarbeitern, die seit Jahren in der Firma arbeiten', 'von den seit Jahren in der Firma', 'Mitarbeitern', 'arbeiten', 'I', 'def', 'D', 'p'),
    ('wegen der Preise, die ständig steigen', 'wegen der ständig', 'Preise', 'steigen', 'I', 'def', 'G', 'p'),
    ('trotz des Fehlers, der schnell korrigiert wurde', 'trotz des schnell', 'Fehlers', 'korrigieren', 'II', 'def', 'G', 'm'),
    ('eine Frage, die nicht leicht zu beantworten ist', 'eine nicht leicht zu', 'Frage', 'beantworten', 'G', 'ein', 'N', 'f'),
    ('für die Gäste, die gestern angekommen sind', 'für die gestern', 'Gäste', 'ankommen', 'II', 'def', 'A', 'p'),
    ('das Buch, das von vielen Lesern empfohlen wird', 'das von vielen Lesern', 'Buch', 'empfehlen', 'II', 'def', 'N', 'n'),
    ('ein Kunde, der sich beschwert', 'ein sich', 'Kunde', 'beschweren', 'I', 'ein', 'N', 'm'),
    ('der Mann, der am Fenster steht', 'der am Fenster', 'Mann', 'stehen', 'I', 'def', 'N', 'm'),
    ('die Probleme, die gelöst werden müssen', 'die zu', 'Probleme', 'lösen', 'G', 'def', 'N', 'p'),
    ('eine Wohnung, die sofort bezogen werden kann', 'eine sofort zu', 'Wohnung', 'beziehen', 'G', 'ein', 'N', 'f'),
    ('mit der Software, die vor Kurzem entwickelt wurde', 'mit der vor Kurzem', 'Software', 'entwickeln', 'II', 'def', 'D', 'f'),
    ('die Zahl der Studierenden, die zunimmt', 'die', 'Zahl der Studierenden', 'zunehmen', 'I', 'def', 'N', 'f'),
    ('in einem Brief, der an alle Mitglieder geschickt wurde', 'in einem an alle Mitglieder', 'Brief', 'schicken', 'II', 'ein', 'D', 'm'),
    ('eine Lösung, die alle zufriedenstellt', 'eine alle', 'Lösung', 'zufriedenstellen', 'I', 'ein', 'N', 'f'),
    ('mit den Unterlagen, die noch eingereicht werden müssen', 'mit den noch', 'Unterlagen', 'einreichen', 'G', 'def', 'D', 'p'),
    ('die Mitarbeiter, die neu eingestellt wurden', 'die neu', 'Mitarbeiter', 'einstellen', 'II', 'def', 'N', 'p'),
    ('ein Text, der schwer zu verstehen ist', 'ein schwer zu', 'Text', 'verstehen', 'G', 'ein', 'N', 'm'),
    ('die Wohnungen, die renoviert werden müssen', 'die zu', 'Wohnungen', 'renovieren', 'G', 'def', 'N', 'p'),
]
PATTR_PP = {'veröffentlichen': 'veröffentlicht', 'unterschreiben': 'unterschrieben', 'treffen': 'getroffen', 'korrigieren': 'korrigiert',
            'ankommen': 'angekommen', 'empfehlen': 'empfohlen', 'entwickeln': 'entwickelt', 'schicken': 'geschickt',
            'einstellen': 'eingestellt', 'steigen': 'gestiegen'}
PATTR_SEP = {'abholen': 'ab', 'ausfüllen': 'aus', 'einreichen': 'ein'}
PREPS = ('mit', 'von', 'wegen', 'trotz', 'für', 'in')


def build_pattr():
    out = []
    for rel, before, after, verb, typ, kind, c, g in PATTR:
        zu = before.endswith(' zu')
        if typ == 'I':
            p = verb + 'd'
            what = '관계문이 능동이고 지금 하고 있는 일 → 현재분사: 원형 + -d → ' + de(p)
        elif typ == 'II':
            p = PATTR_PP[verb]
            what = '관계문이 수동이거나 이미 끝난 일 → 과거분사 → ' + de(p)
        elif zu:
            p = verb + 'd'
            what = '「werden müssen · können」이나 「sein + zu + 부정형」 → zu + 현재분사(~해야 할 · ~할 수 있는) → ' + de('zu ' + p)
        else:
            sp = PATTR_SEP[verb]
            p = sp + 'zu' + verb[len(sp):] + 'd'
            what = '「werden müssen」 → zu + 현재분사. 분리동사는 접두어 + zu + 동사를 한 낱말로 → ' + de(p)
        dk = KIND_DECL[kind]
        e = DECL[dk][c][GI[g]]
        toks = before.split(' ')
        prep = toks.pop(0) if toks[0] in PREPS else ''
        a_word = toks.pop(0)
        ext = [x for x in toks if x not in ('zu', 'sich')]
        why = [what]
        if verb == 'beschweren':
            why.append('재귀동사(sich beschweren)는 재귀대명사를 분사 앞에 그대로 둬요.')
        if ext:
            why.append('관계문의 다른 말(' + de(' '.join(ext)) + ')은 관사와 분사 사이에 두고, 분사는 명사 바로 앞에 와요.')
        why.append('관사 ' + de(a_word) + (' (' + prep + ' + ' + CK[c] + ')' if prep else '') + ' · ' + CK[c] + ' ' + GK[g] + ' → ' + DECL_KO[dk] + ' 어미 ' + de('-' + e))
        out.append(mk(typ, [before + ' ', {'b': 0}, ' ' + after], [p + e], [p + e], why, src=rel, t=[dk, g, c],
                      m={'k': 'pattr', 'verb': verb, 'typ': typ, 'kind': kind, 'case': c, 'g': g, 'p': p, 'zu': zu, 'art': a_word, 'prep': prep}))
    return out


# ═════════ B2 · 접속법 I (k1) ═════════
# (동사, 직접 화법의 ich 꼴(완료 · 미래는 보조 동사), 나머지 말, 시제 prs · perf · fut, 과거분사 · 부정형(완료 · 미래), 복수에도 쓸지, 복수 대체형)
K1 = [
    ('sein', 'bin', 'müde', 'prs', '', 1, ''),
    ('sein', 'bin', 'krank', 'prs', '', 1, ''),
    ('haben', 'habe', 'keine Zeit', 'prs', '', 1, 'hätten'),
    ('haben', 'habe', 'Hunger', 'prs', '', 1, 'hätten'),
    ('können', 'kann', 'heute nicht kommen', 'prs', '', 1, 'könnten'),
    ('müssen', 'muss', 'noch arbeiten', 'prs', '', 1, 'müssten'),
    ('dürfen', 'darf', 'hier nicht parken', 'prs', '', 1, 'dürften'),
    ('wollen', 'will', 'nach Berlin fahren', 'prs', '', 0, ''),
    ('sollen', 'soll', 'mehr Sport machen', 'prs', '', 0, ''),
    ('wissen', 'weiß', 'die Antwort nicht', 'prs', '', 1, 'wüssten'),
    ('kommen', 'komme', 'morgen', 'prs', '', 1, 'kämen'),
    ('gehen', 'gehe', 'heute ins Kino', 'prs', '', 1, ''),   # gingen(접속법 II) = gingen(과거형) → würden gehen
    ('arbeiten', 'arbeite', 'zu Hause', 'prs', '', 1, ''),
    ('lernen', 'lerne', 'jeden Tag Deutsch', 'prs', '', 1, ''),
    ('wohnen', 'wohne', 'in Hamburg', 'prs', '', 1, ''),
    ('finden', 'finde', 'das Buch gut', 'prs', '', 1, 'fänden'),
    ('fahren', 'fahre', 'mit dem Zug', 'prs', '', 0, ''),
    ('sprechen', 'spreche', 'gut Englisch', 'prs', '', 0, ''),
    ('brauchen', 'brauche', 'mehr Zeit', 'prs', '', 0, ''),
    ('nehmen', 'nehme', 'den Bus', 'prs', '', 0, ''),
    ('lesen', 'lese', 'gern Krimis', 'prs', '', 0, ''),
    ('arbeiten', 'habe', 'gestern lange', 'perf', 'gearbeitet', 1, ''),
    ('sehen', 'habe', 'den Film schon', 'perf', 'gesehen', 1, ''),
    ('bestehen', 'habe', 'die Prüfung', 'perf', 'bestanden', 1, ''),
    ('vergessen', 'habe', 'den Termin', 'perf', 'vergessen', 1, ''),
    ('ankommen', 'bin', 'gestern', 'perf', 'angekommen', 1, ''),
    ('gehen', 'bin', 'früh nach Hause', 'perf', 'gegangen', 1, ''),
    ('fahren', 'bin', 'mit dem Zug', 'perf', 'gefahren', 1, ''),
    ('anrufen', 'werde', 'morgen', 'fut', 'anrufen', 1, ''),
    ('sein', 'werde', 'pünktlich', 'fut', 'sein', 1, ''),
    ('bezahlen', 'werde', 'die Rechnung morgen', 'fut', 'bezahlen', 1, ''),
    ('umziehen', 'werde', 'im Sommer', 'fut', 'umziehen', 1, ''),
]
K1_SG = [('Tom', 'er'), ('Anna', 'sie')]
K1_PL = [('Die Kinder', 'sie'), ('Meine Nachbarn', 'sie')]
WIR = {'bin': 'sind', 'habe': 'haben', 'kann': 'können', 'muss': 'müssen', 'darf': 'dürfen', 'weiß': 'wissen', 'werde': 'werden', 'will': 'wollen', 'soll': 'sollen'}
IND3 = {'sein': 'ist', 'haben': 'hat', 'können': 'kann', 'müssen': 'muss', 'dürfen': 'darf', 'wollen': 'will', 'sollen': 'soll', 'wissen': 'weiß',
        'kommen': 'kommt', 'gehen': 'geht', 'arbeiten': 'arbeitet', 'lernen': 'lernt', 'wohnen': 'wohnt', 'finden': 'findet', 'fahren': 'fährt',
        'sprechen': 'spricht', 'brauchen': 'braucht', 'nehmen': 'nimmt', 'lesen': 'liest'}
MODALS = ('können', 'müssen', 'dürfen', 'wollen', 'sollen')
K1_PRT = {'gehen': 'gingen', 'arbeiten': 'arbeiteten', 'lernen': 'lernten', 'wohnen': 'wohnten'}   # 과거형(= 접속법 II 꼴)
K1_KO = {'sein': '이다', 'haben': '가지다', 'können': '할 수 있다', 'müssen': '해야 하다', 'dürfen': '해도 되다', 'wollen': '하려고 하다', 'sollen': '하라고 하다',
         'wissen': '알다', 'kommen': '오다', 'gehen': '가다', 'arbeiten': '일하다', 'lernen': '배우다', 'wohnen': '살다', 'finden': '여기다', 'fahren': '타고 가다',
         'sprechen': '말하다', 'brauchen': '필요하다', 'nehmen': '타다', 'lesen': '읽다', 'sehen': '보다', 'bestehen': '합격하다', 'vergessen': '잊다',
         'ankommen': '도착하다', 'anrufen': '전화하다', 'bezahlen': '지불하다', 'umziehen': '이사하다'}


def build_k1():
    out = []
    for verb, ich, rest, tense, tail, plural, ersatz in K1:
        for num in (['sg', 'p'] if plural else ['sg']):
            for subj, pron in (K1_SG if num == 'sg' else K1_PL):
                say = subj + (' sagt, ' if num == 'sg' else ' sagen, ') + pron + ' '
                wir = WIR.get(ich) or ich[:-1] + 'en'
                if tense == 'prs':
                    direct = '„' + ('Ich ' + ich if num == 'sg' else 'Wir ' + wir) + ' ' + rest + '.“'
                    if num == 'sg':
                        f = 'sei' if verb == 'sein' else verb[:-1]
                        variants = [[f]]
                        if verb == 'sein':
                            why = ['sein의 접속법 I → ' + de('er sei') + ' (복수 ' + de('sie seien') + ')', '직설법 ' + de(pron + ' ist') + ' → 접속법 I ' + de(pron + ' sei')]
                        else:
                            why = ['3인칭 단수의 접속법 I: 원형의 어간 + -e → ' + de(f), '직설법 ' + de(pron + ' ' + IND3[verb]) + ' → 접속법 I ' + de(pron + ' ' + f)]
                            if not IND3[verb].startswith(verb[:-2]):   # kann · darf · weiß · fährt · nimmt …
                                why.append('직설법에서 모음이 바뀌어도 접속법 I은 원형의 어간 그대로예요 → ' + de(verb[:-2] + '-'))
                        cell = 'prs|sg'
                    elif verb == 'sein':
                        variants = [['seien']]
                        why = ['sein의 접속법 I은 복수도 직설법과 달라요 → ' + de('sie seien')]
                        cell = 'prs|pl'
                    else:
                        variants = ([[ersatz]] if ersatz else []) + ([['würden', verb]] if not ersatz or verb in ('kommen', 'finden') else [])
                        why = ['3인칭 복수의 접속법 I은 직설법과 같아요(' + de('sie ' + wir) + ') → 접속법 II로 바꿔요',
                               ' · '.join(de('sie ' + ' … '.join(v)) for v in variants) + (' (둘 다 맞아요)' if len(variants) > 1 else '')]
                        if not ersatz:
                            why.append('접속법 II가 과거형과 같으면(' + de('sie ' + K1_PRT[verb]) + ') 구별이 안 돼서 ' + de('würden') + ' + 원형으로 써요.')
                        cell = 'prs|pl'
                else:
                    direct = '„' + ('Ich ' + ich if num == 'sg' else 'Wir ' + WIR[ich]) + ' ' + rest + ' ' + tail + '.“'
                    k = {'habe': ('habe', 'hätten'), 'bin': ('sei', 'seien'), 'werde': ('werde', 'würden')}[ich][0 if num == 'sg' else 1]
                    variants = [[k, tail]]
                    if tense == 'perf':
                        why = ['지난 일 → 접속법 I의 완료: ' + ('haben' if ich == 'habe' else 'sein') + '의 접속법 I + 과거분사 → ' + de(pron + ' ' + k + ' … ' + tail)]
                        if num == 'p' and ich == 'habe':
                            why.append('복수의 접속법 I(sie haben)은 직설법과 같아서 접속법 II로 바꿔요 → ' + de('hätten'))
                        if num == 'p' and ich == 'bin':
                            why.append('sein의 접속법 I은 복수도 직설법과 달라요 → ' + de('seien'))
                    else:
                        why = ['앞으로의 일 → werden의 접속법 I + 부정형 → ' + de(pron + ' ' + k + ' … ' + tail)]
                        if num == 'p':
                            why.append('복수의 접속법 I(sie werden)은 직설법과 같아서 접속법 II로 바꿔요 → ' + de('würden'))
                    cell = tense + '|' + ('sg' if num == 'sg' else 'pl')
                why.append('간접 화법에서는 말한 사람을 3인칭으로 바꿔요 → ' + de(pron))
                full, ans = [], []
                for v in variants:
                    parts = [say, {'b': 0}, ' ' + rest + '.'] if len(v) == 1 else [say, {'b': 0}, ' ' + rest + ' ', {'b': 1}, '.']
                    full.append([[' '.join(v)], join(parts, v)])
                    ans.append(' '.join(v))
                v = variants[0]
                parts = [say, {'b': 0}, ' ' + rest + '.'] if len(v) == 1 else [say, {'b': 0}, ' ' + rest + ' ', {'b': 1}, '.']
                out.append(mk(cell, parts, v, ans, why, fu=full if len(full) > 1 else None, src=direct, ch=[[verb, K1_KO[verb]]],
                              m={'k': 'k1', 'verb': verb, 'tense': tense, 'num': num, 'tail': tail, 'aux': ich, 'pron': pron}))
    return out


# ═════════ B2 · 추측의 화법조동사 (vermut) ═════════
# (상황, 짐작하는 문장(빈칸 ___ 둘), 화법조동사 꼴, 과거분사(지금 일이면 ''), 끝 동사(haben · sein · 지금 일의 동사), 동사, 뜻 열쇠)
VERMUT = [
    ('Tom ist nicht zur Besprechung gekommen.', 'Er ___ den Termin ___.', 'muss', 'vergessen', 'haben', 'vergessen', 'muss'),
    ('Tom und Lea sind nicht zur Besprechung gekommen.', 'Sie ___ den Termin ___.', 'müssen', 'vergessen', 'haben', 'vergessen', 'muss'),
    ('Lukas kommt schon wieder zu spät.', 'Er ___ wieder ___.', 'muss', 'verschlafen', 'haben', 'verschlafen', 'muss'),
    ('Sie kommt nicht in ihre Wohnung.', 'Sie ___ ihren Schlüssel ___.', 'muss', 'verloren', 'haben', 'verlieren', 'muss'),
    ('Sie hat die Prüfung mit der Note 1 bestanden.', 'Sie ___ viel ___.', 'muss', 'gelernt', 'haben', 'lernen', 'muss'),
    ('Die beiden haben die Prüfung mit der Note 1 bestanden.', 'Sie ___ viel ___.', 'müssen', 'gelernt', 'haben', 'lernen', 'muss'),
    ('Am Bahnsteig ist niemand mehr.', 'Der Zug ___ schon ___.', 'muss', 'abgefahren', 'sein', 'abfahren', 'muss'),
    ('Die Straße ist ganz nass.', 'Es ___ in der Nacht ___.', 'muss', 'geregnet', 'haben', 'regnen', 'muss'),
    ('Die ganze Wohnung riecht nach Kuchen.', 'Oma ___ einen Kuchen ___.', 'muss', 'gebacken', 'haben', 'backen', 'muss'),
    ('Er hustet schon seit Tagen.', 'Er ___ krank ___.', 'muss', '', 'sein', 'sein', 'muss'),
    ('Anna ist noch nicht im Büro.', 'Sie ___ den Bus ___.', 'dürfte', 'verpasst', 'haben', 'verpassen', 'dürfte'),
    ('Anna und Paul sind noch nicht im Büro.', 'Sie ___ den Bus ___.', 'dürften', 'verpasst', 'haben', 'verpassen', 'dürfte'),
    ('Im Büro brennt kein Licht mehr.', 'Frau Weber ___ schon nach Hause ___.', 'dürfte', 'gegangen', 'sein', 'gehen', 'dürfte'),
    ('Im Büro brennt kein Licht mehr.', 'Die Kollegen ___ schon nach Hause ___.', 'dürften', 'gegangen', 'sein', 'gehen', 'dürfte'),
    ('Er sieht sehr müde aus.', 'Er ___ schlecht ___.', 'dürfte', 'geschlafen', 'haben', 'schlafen', 'dürfte'),
    ('Es ist schon 22 Uhr, aber im Büro brennt noch Licht.', 'Frau Weber ___ noch im Büro ___.', 'dürfte', '', 'sein', 'sein', 'dürfte'),
    ('Sie hat noch nicht geantwortet.', 'Sie ___ die Nachricht noch nicht ___.', 'könnte', 'gelesen', 'haben', 'lesen', 'könnte'),
    ('Er spricht perfekt Deutsch.', 'Er ___ in Deutschland ___.', 'könnte', 'studiert', 'haben', 'studieren', 'könnte'),
    ('Das Paket ist immer noch nicht da.', 'Die Firma ___ es noch nicht ___.', 'könnte', 'verschickt', 'haben', 'verschicken', 'könnte'),
    ('Das Fenster ist kaputt.', 'Jemand ___ ___.', 'könnte', 'eingebrochen', 'sein', 'einbrechen', 'könnte'),
    ('Sie lächelt den ganzen Tag.', 'Sie ___ eine gute Nachricht ___.', 'könnte', 'bekommen', 'haben', 'bekommen', 'könnte'),
    ('Der Laptop startet nicht mehr.', 'Der Akku ___ leer ___.', 'könnte', '', 'sein', 'sein', 'könnte'),
    ('Ich habe ihn gestern Abend im Kino gesehen.', 'Er ___ gestern nicht krank ___.', 'kann', 'gewesen', 'sein', 'sein', 'kann'),
    ('Der Brief liegt noch auf ihrem Schreibtisch.', 'Sie ___ den Brief nicht ___.', 'kann', 'abgeschickt', 'haben', 'abschicken', 'kann'),
    ('Er war die ganze Woche in Paris.', 'Er ___ den Unfall in Berlin nicht ___.', 'kann', 'gesehen', 'haben', 'sehen', 'kann'),
    ('Sie lernt erst seit zwei Wochen Deutsch.', 'Sie ___ den Text nicht allein ___.', 'kann', 'übersetzt', 'haben', 'übersetzen', 'kann'),
    ('Er ist erst 15 Jahre alt.', 'Er ___ noch keinen Führerschein ___.', 'kann', '', 'haben', 'haben', 'kann'),
    ('Er ist immer noch nicht da.', 'Er ___ den Zug ___.', 'wird', 'verpasst', 'haben', 'verpassen', 'wird'),
    ('Die Kinder sind immer noch nicht da.', 'Sie ___ den Zug ___.', 'werden', 'verpasst', 'haben', 'verpassen', 'wird'),
    ('In ihrer Wohnung ist alles dunkel.', 'Sie ___ schon ins Bett ___.', 'wird', 'gegangen', 'sein', 'gehen', 'wird'),
    ('Das Telefon klingelt.', 'Das ___ Mama ___.', 'wird', '', 'sein', 'sein', 'wird'),
    ('Die Kinder sind sehr still.', 'Sie ___ schon ___.', 'werden', '', 'schlafen', 'schlafen', 'wird'),
]
MODAL_KO = {'muss': ('müssen', '틀림없이'), 'dürfte': ('dürfen', '아마'), 'könnte': ('können', '어쩌면'),
            'kann': ('können', '~일 리 없음'), 'wird': ('werden', '~겠지(짐작)')}
MODAL_WHY = {'muss': '거의 확실한 짐작(틀림없이 ~해요 · ~했어요)', 'dürfte': '꽤 그럴듯한 짐작(아마 ~일 거예요)',
             'könnte': '가능성만 있는 짐작(어쩌면 ~일 수도 있어요)', 'kann': 'nicht와 함께: 그럴 리 없다는 짐작(~일 리가 없어요)',
             'wird': '말하는 사람의 짐작(~겠지요)'}


def build_vermut():
    out = []
    for sit, sent, mod, pp, end, verb, key in VERMUT:
        inf, short = MODAL_KO[key]
        past = bool(pp)
        tail = (pp + ' ' + end) if past else end
        ans = mod + ' ' + tail
        why = [de(mod) + ' → ' + MODAL_WHY[key] + ('. ' + de(inf) + '의 접속법 II 꼴이에요.' if key in ('dürfte', 'könnte') else '')]
        if past:
            why.append('지난 일 짐작: 화법조동사 + 과거분사 + ' + de(end) + ' → ' + de(mod + ' … ' + tail))
            why.append(de(verb) + '의 완료 → ' + de(end) + (' (이동 · 상태 변화)' if end == 'sein' and verb != 'sein' else ''))
        else:
            why.append('지금 일 짐작: 화법조동사 + 부정형 → ' + de(mod + ' … ' + end))
        if mod in ('müssen', 'dürften', 'werden'):
            why.append('주어가 복수라서 화법조동사도 복수형이에요.')
        out.append(mk(key, blanks(sent), [mod, tail], [ans], why, src=sit,
                      ch=[[inf, short], [verb, ''], ['', '지난 일' if past else '지금 일']],
                      m={'k': 'vermut', 'mod': mod, 'modal': inf, 'pp': pp, 'end': end, 'verb': verb, 'sent': sent}))
    return out


# ═════════ C1 · 수동의 확장과 대체 (passx) ═════════
# (종류, 바꾸기 전, 바꾼 문장(빈칸 ___), 빈칸마다 들어갈 말, 동사)
PASSX = [
    ('lassen', 'Das Problem kann leicht gelöst werden.', 'Das Problem ___ leicht ___.', ['lässt sich', 'lösen'], 'lösen'),
    ('lassen', 'Die Probleme können leicht gelöst werden.', 'Die Probleme ___ leicht ___.', ['lassen sich', 'lösen'], 'lösen'),
    ('lassen', 'Der Text kann gut übersetzt werden.', 'Der Text ___ gut ___.', ['lässt sich', 'übersetzen'], 'übersetzen'),
    ('lassen', 'Die Tür kann nicht geöffnet werden.', 'Die Tür ___ nicht ___.', ['lässt sich', 'öffnen'], 'öffnen'),
    ('lassen', 'Die Fenster können nicht geschlossen werden.', 'Die Fenster ___ nicht ___.', ['lassen sich', 'schließen'], 'schließen'),
    ('lassen', 'Der Fehler kann leicht korrigiert werden.', 'Der Fehler ___ leicht ___.', ['lässt sich', 'korrigieren'], 'korrigieren'),
    ('lassen', 'Die Kosten können nicht genau berechnet werden.', 'Die Kosten ___ nicht genau ___.', ['lassen sich', 'berechnen'], 'berechnen'),
    ('lassen', 'Der Termin kann leider nicht verschoben werden.', 'Der Termin ___ leider nicht ___.', ['lässt sich', 'verschieben'], 'verschieben'),
    ('zu', 'Das Formular muss bis Freitag abgegeben werden.', 'Das Formular ___ bis Freitag ___.', ['ist', 'abzugeben'], 'abgeben'),
    ('zu', 'Die Formulare müssen vollständig ausgefüllt werden.', 'Die Formulare ___ vollständig ___.', ['sind', 'auszufüllen'], 'ausfüllen'),
    ('zu', 'Die Rechnung muss innerhalb von 14 Tagen bezahlt werden.', 'Die Rechnung ___ innerhalb von 14 Tagen ___.', ['ist', 'zu bezahlen'], 'bezahlen'),
    ('zu', 'Die Regeln müssen genau beachtet werden.', 'Die Regeln ___ genau ___.', ['sind', 'zu beachten'], 'beachten'),
    ('zu', 'Das Problem kann nicht gelöst werden.', 'Das Problem ___ nicht ___.', ['ist', 'zu lösen'], 'lösen'),
    ('zu', 'Der Vertrag muss heute noch unterschrieben werden.', 'Der Vertrag ___ heute noch ___.', ['ist', 'zu unterschreiben'], 'unterschreiben'),
    ('zu', 'Die Geräte müssen nach der Arbeit ausgeschaltet werden.', 'Die Geräte ___ nach der Arbeit ___.', ['sind', 'auszuschalten'], 'ausschalten'),
    ('zu', 'Die Unterlagen müssen bis Montag eingereicht werden.', 'Die Unterlagen ___ bis Montag ___.', ['sind', 'einzureichen'], 'einreichen'),
    ('bar', 'Das Problem kann gelöst werden.', 'Das Problem ist ___.', ['lösbar'], 'lösen'),
    ('bar', 'Das Ziel kann erreicht werden.', 'Das Ziel ist ___.', ['erreichbar'], 'erreichen'),
    ('bar', 'Der Plan kann umgesetzt werden.', 'Der Plan ist ___.', ['umsetzbar'], 'umsetzen'),
    ('bar', 'Die Miete kann noch bezahlt werden.', 'Die Miete ist noch ___.', ['bezahlbar'], 'bezahlen'),
    ('bar', 'Dieser Fehler kann vermieden werden.', 'Dieser Fehler ist ___.', ['vermeidbar'], 'vermeiden'),
    ('bar', 'Die Schrift kann kaum gelesen werden.', 'Die Schrift ist kaum ___.', ['lesbar'], 'lesen'),
    ('bar', 'Der Unterschied kann kaum erkannt werden.', 'Der Unterschied ist kaum ___.', ['erkennbar'], 'erkennen'),
    ('k2', 'Man müsste das Haus renovieren.', 'Das Haus ___.', ['müsste renoviert werden'], 'renovieren'),
    ('k2', 'Man könnte die Kosten senken.', 'Die Kosten ___.', ['könnten gesenkt werden'], 'senken'),
    ('k2', 'Man sollte die Regeln ändern.', 'Die Regeln ___.', ['sollten geändert werden'], 'ändern'),
    ('k2v', 'Man hätte das Problem früher lösen müssen.', 'Das Problem ___ früher ___.', ['hätte', 'gelöst werden müssen'], 'lösen'),
    ('k2v', 'Man hätte den Kunden rechtzeitig informieren sollen.', 'Der Kunde ___ rechtzeitig ___.', ['hätte', 'informiert werden sollen'], 'informieren'),
    ('k2v', 'Man hätte die Häuser schon längst renovieren müssen.', 'Die Häuser ___ schon längst ___.', ['hätten', 'renoviert werden müssen'], 'renovieren'),
    ('k2w', 'Wenn man ihn informiert hätte, wäre er gekommen.', 'Wenn er ___, wäre er gekommen.', ['informiert worden wäre'], 'informieren'),
    ('k2w', 'Wenn man die Fenster geschlossen hätte, wäre es nicht so kalt.', 'Wenn die Fenster ___, wäre es nicht so kalt.', ['geschlossen worden wären'], 'schließen'),
    ('bek', 'Man schickt ihr die Unterlagen.', 'Sie ___ die Unterlagen ___.', ['bekommt', 'geschickt'], 'schicken'),
    ('bek', 'Man schenkt den Kindern Bücher.', 'Die Kinder ___ Bücher ___.', ['bekommen', 'geschenkt'], 'schenken'),
    ('bek', 'Man erklärt ihm die Regeln.', 'Er ___ die Regeln ___.', ['bekommt', 'erklärt'], 'erklären'),
    ('bek', 'Man erstattet ihm die Kosten.', 'Er ___ die Kosten ___.', ['bekommt', 'erstattet'], 'erstatten'),
    ('bekp', 'Man hat mir das Paket geschickt.', 'Ich ___ das Paket ___.', ['habe', 'geschickt bekommen'], 'schicken'),
    ('bekp', 'Man hat ihr den Weg gezeigt.', 'Sie ___ den Weg ___.', ['hat', 'gezeigt bekommen'], 'zeigen'),
    ('bekp', 'Man hat uns die Fahrtkosten bezahlt.', 'Wir ___ die Fahrtkosten ___.', ['haben', 'bezahlt bekommen'], 'bezahlen'),
]
PASSX_KO = {'lassen': 'sich lassen + 부정형', 'zu': 'sein + zu + 부정형', 'bar': '-bar 형용사', 'k2': '접속법 II 수동',
            'k2v': '접속법 II 수동 · 지난 일', 'k2w': '접속법 II 수동 · 지난 일', 'bek': 'bekommen 수동', 'bekp': 'bekommen 수동 · 현재완료'}
PASSX_CELL = {'lassen': 'lassen', 'zu': 'zu', 'bar': 'bar', 'k2': 'k2', 'k2v': 'k2', 'k2w': 'k2', 'bek': 'bek', 'bekp': 'bek'}


def build_passx():
    out = []
    for typ, before, sent, fills, verb in PASSX:
        ans = ' '.join(fills)
        subj = sent.split(' ___')[0]
        if typ == 'lassen':
            why = ['「können + 수동」 → sich lassen + 부정형(~될 수 있다)',
                   '주어 ' + de(subj) + ' → ' + ('복수: ' + de('lassen sich') if fills[0].startswith('lassen') else '단수: ' + de('lässt sich')) + ' · 동사 원형은 문장 끝 → ' + de(fills[1])]
        elif typ == 'zu':
            sep = not fills[1].startswith('zu ')
            why = ['「müssen · können + 수동」 → sein + zu + 부정형(~되어야 한다 · ~될 수 있다)',
                   '주어 ' + de(subj) + ' → ' + de(fills[0]),
                   ('분리동사: 접두어 + zu + 동사를 한 낱말로 → ' if sep else 'zu + 부정형은 띄어 써요 → ') + de(fills[1])]
        elif typ == 'bar':
            why = ['「können + 수동」 → 동사 어간 + -bar(~될 수 있는)', de(verb) + ' → ' + de(fills[0])]
        elif typ == 'k2':
            why = ['능동문의 4격 목적어가 수동문의 주어 → ' + de(subj),
                   '접속법 II 화법조동사 + 과거분사 + ' + de('werden') + ' → ' + de(ans)]
        elif typ == 'k2v':
            why = ['능동문의 4격 목적어가 수동문의 주어 → ' + de(subj),
                   '지난 일(했어야 했는데): ' + de('hätte') + ' + 과거분사 + ' + de('werden') + ' + 화법조동사 원형 → ' + de(fills[0] + ' … ' + fills[1])]
        elif typ == 'k2w':
            why = ['wenn 문장 · 지난 일: 과거분사 + ' + de('worden') + ' + ' + de('wäre(n)') + ' → ' + de(ans),
                   '수동태 완료의 werden 과거분사 → ' + de('worden') + ' (' + de('geworden') + ' ✕)']
        elif typ == 'bek':
            why = ['받는 사람(3격)이 주어: bekommen + 과거분사 → ' + de(fills[0] + ' … ' + fills[1]),
                   '능동문의 4격 목적어는 그대로 둬요.']
        else:
            why = ['bekommen 수동의 현재완료: haben + 과거분사 + bekommen(문장 끝) → ' + de(fills[0] + ' … ' + fills[1])]
        out.append(mk(PASSX_CELL[typ], blanks(sent), fills, [ans], why, src=before, ch=[['', PASSX_KO[typ]]],
                      m={'k': 'passx', 'typ': typ, 'verb': verb, 'subj': subj, 'sent': sent}))
    return out


# ═════════ C1 · 명사체 (nom) ═════════
# (바꾸기 전, 바꾼 문장(빈칸 ___), 정답, 다른 정답(| 로 여럿), 접속사 → 전치사, 동사 → 명사, 관사, 칸)
NOMS = [
    ('Nachdem er angekommen war, rief er seine Mutter an.', 'Nach ___ rief er seine Mutter an.', 'seiner Ankunft', '', 'nachdem → nach + 3격', 'ankommen → die Ankunft (여성)', 'er → sein- · 3격 여성 → seiner', 'temp'),
    ('Bevor wir abfahren, packen wir alles ein.', 'Vor ___ packen wir alles ein.', 'unserer Abfahrt', '', 'bevor → vor + 3격', 'abfahren → die Abfahrt (여성)', 'wir → unser- · 3격 여성 → unserer', 'temp'),
    ('Während er studierte, arbeitete er in einem Café.', 'Während ___ arbeitete er in einem Café.', 'seines Studiums', '', 'während (접속사) → während + 2격', 'studieren → das Studium (중성)', 'er → sein- · 2격 중성 → seines + Studiums', 'temp'),
    ('Als wir in Berlin ankamen, regnete es.', 'Bei ___ in Berlin regnete es.', 'unserer Ankunft', '', 'als → bei + 3격', 'ankommen → die Ankunft (여성)', 'wir → unser- · 3격 여성 → unserer', 'temp'),
    ('Seit er umgezogen ist, fühlt er sich wohler.', 'Seit ___ fühlt er sich wohler.', 'seinem Umzug', '', 'seit (접속사) → seit + 3격', 'umziehen → der Umzug (남성)', 'er → sein- · 3격 남성 → seinem', 'temp'),
    ('Nachdem die Prüfung zu Ende war, gingen wir essen.', 'Nach ___ der Prüfung gingen wir essen.', 'dem Ende', 'Ende', 'nachdem → nach + 3격', 'zu Ende sein → das Ende (중성)', '3격 중성 → dem (관사 없이 Ende도 맞아요)', 'temp'),
    ('Während er im Urlaub war, hat er nicht an die Arbeit gedacht.', 'Während ___ hat er nicht an die Arbeit gedacht.', 'seines Urlaubs', 'seines Urlaubes', 'während (접속사) → während + 2격', 'im Urlaub sein → der Urlaub (남성)', 'er → sein- · 2격 남성 → seines + Urlaubs', 'temp'),
    ('Nachdem sie ihr Studium abgeschlossen hatte, zog sie nach München.', 'Nach ___ ihres Studiums zog sie nach München.', 'dem Abschluss', 'Abschluss', 'nachdem → nach + 3격', 'abschließen → der Abschluss (남성)', '3격 남성 → dem (관사 없이 Abschluss도 맞아요)', 'temp'),
    ('Bevor das Konzert beginnt, gibt es eine kurze Rede.', 'Vor ___ des Konzerts gibt es eine kurze Rede.', 'dem Beginn', 'Beginn', 'bevor → vor + 3격', 'beginnen → der Beginn (남성)', '3격 남성 → dem (관사 없이 Beginn도 맞아요)', 'temp'),
    ('Seit die Grenze geöffnet wurde, kommen mehr Touristen.', 'Seit ___ der Grenze kommen mehr Touristen.', 'der Öffnung', '', 'seit (접속사) → seit + 3격', 'öffnen → die Öffnung (여성)', '3격 여성 → der', 'temp'),
    ('Nachdem er sich beworben hatte, wartete er auf eine Antwort.', 'Nach ___ wartete er auf eine Antwort.', 'seiner Bewerbung', '', 'nachdem → nach + 3격', 'sich bewerben → die Bewerbung (여성)', 'er → sein- · 3격 여성 → seiner', 'temp'),
    ('Während das Gebäude renoviert wird, bleibt die Bibliothek geschlossen.', 'Während ___ des Gebäudes bleibt die Bibliothek geschlossen.', 'der Renovierung', '', 'während (접속사) → während + 2격', 'renovieren → die Renovierung (여성)', '2격 여성 → der', 'temp'),
    ('Bevor sie abreiste, gab sie uns den Schlüssel.', 'Vor ___ gab sie uns den Schlüssel.', 'ihrer Abreise', '', 'bevor → vor + 3격', 'abreisen → die Abreise (여성)', 'sie → ihr- · 3격 여성 → ihrer', 'temp'),
    ('Nachdem sie zurückgekehrt war, suchte sie eine Wohnung.', 'Nach ___ suchte sie eine Wohnung.', 'ihrer Rückkehr', '', 'nachdem → nach + 3격', 'zurückkehren → die Rückkehr (여성)', 'sie → ihr- · 3격 여성 → ihrer', 'temp'),
    ('Weil die Preise steigen, kaufen die Leute weniger.', 'Wegen ___ der Preise kaufen die Leute weniger.', 'des Anstiegs', 'des Anstieges', 'weil → wegen + 2격', 'steigen → der Anstieg (남성)', '2격 남성 → des + Anstiegs', 'kaus'),
    ('Weil er krank war, konnte er nicht kommen.', 'Wegen ___ konnte er nicht kommen.', 'seiner Krankheit', '', 'weil → wegen + 2격', 'krank sein → die Krankheit (여성)', 'er → sein- · 2격 여성 → seiner', 'kaus'),
    ('Weil der Zug Verspätung hatte, kamen wir zu spät.', 'Wegen ___ des Zuges kamen wir zu spät.', 'der Verspätung', '', 'weil → wegen + 2격', 'Verspätung haben → die Verspätung (여성)', '2격 여성 → der', 'kaus'),
    ('Weil die Straße gesperrt ist, müssen wir einen Umweg fahren.', 'Wegen ___ der Straße müssen wir einen Umweg fahren.', 'der Sperrung', '', 'weil → wegen + 2격', 'sperren → die Sperrung (여성)', '2격 여성 → der', 'kaus'),
    ('Weil die Mieten erhöht wurden, ziehen viele Familien weg.', 'Wegen ___ der Mieten ziehen viele Familien weg.', 'der Erhöhung', '', 'weil → wegen + 2격', 'erhöhen → die Erhöhung (여성)', '2격 여성 → der', 'kaus'),
    ('Weil er so fleißig ist, hat er viel Erfolg.', 'Wegen ___ hat er viel Erfolg.', 'seines Fleißes', '', 'weil → wegen + 2격', 'fleißig sein → der Fleiß (남성)', 'er → sein- · 2격 남성 → seines + Fleißes', 'kaus'),
    ('Obwohl es regnete, gingen wir spazieren.', 'Trotz ___ gingen wir spazieren.', 'des Regens', '', 'obwohl → trotz + 2격', 'regnen → der Regen (남성)', '2격 남성 → des + Regens', 'konz'),
    ('Obwohl er sich sehr bemühte, hat er die Stelle nicht bekommen.', 'Trotz ___ hat er die Stelle nicht bekommen.', 'seiner Bemühungen', '', 'obwohl → trotz + 2격', 'sich bemühen → die Bemühungen (복수)', 'er → sein- · 2격 복수 → seiner', 'konz'),
    ('Obwohl sie müde war, arbeitete sie weiter.', 'Trotz ___ arbeitete sie weiter.', 'ihrer Müdigkeit', '', 'obwohl → trotz + 2격', 'müde sein → die Müdigkeit (여성)', 'sie → ihr- · 2격 여성 → ihrer', 'konz'),
    ('Obwohl der Zug Verspätung hatte, kamen wir pünktlich an.', 'Trotz ___ des Zuges kamen wir pünktlich an.', 'der Verspätung', '', 'obwohl → trotz + 2격', 'Verspätung haben → die Verspätung (여성)', '2격 여성 → der', 'konz'),
    ('Obwohl es sehr kalt war, spielten die Kinder draußen.', 'Trotz ___ spielten die Kinder draußen.', 'der großen Kälte', '', 'obwohl → trotz + 2격', 'sehr kalt sein → die große Kälte (여성)', '2격 여성 → der · 형용사 약변화 → großen', 'konz'),
    ('Obwohl die Preise hoch sind, kaufen viele Leute ein.', 'Trotz ___ kaufen viele Leute ein.', 'der hohen Preise', '', 'obwohl → trotz + 2격', 'Die Preise sind hoch → die hohen Preise (복수)', '2격 복수 → der · 형용사 약변화 → hohen (hoch → hoh-)', 'konz'),
    ('Wenn man die Maschine benutzt, muss man vorsichtig sein.', 'Bei ___ der Maschine muss man vorsichtig sein.', 'der Benutzung', 'Benutzung', 'wenn → bei + 3격', 'benutzen → die Benutzung (여성)', '3격 여성 → der (관사 없이 Benutzung도 맞아요)', 'kond'),
    ('Falls es brennt, benutzen Sie bitte die Treppe.', 'Im Falle ___ benutzen Sie bitte die Treppe.', 'eines Brandes', 'eines Brands', 'falls → im Falle + 2격', 'brennen → der Brand (남성)', '2격 남성 · 부정관사 → eines + Brandes', 'kond'),
    ('Wenn es regnet, findet das Fest im Saal statt.', '___ findet das Fest im Saal statt.', 'Bei Regen', '', 'wenn → bei + 3격', 'regnen → der Regen (남성)', '날씨 · 조건을 일반적으로 말할 때는 관사 없이 → Bei Regen', 'kond'),
    ('Wenn Sie Fragen haben, rufen Sie uns an.', '___ rufen Sie uns an.', 'Bei Fragen', '', 'wenn → bei + 3격', 'Fragen haben → die Fragen (복수)', '일반적인 조건 → 관사 없이 · 3격 복수 Fragen', 'kond'),
    ('Wenn es Probleme gibt, melden Sie sich bitte.', '___ melden Sie sich bitte.', 'Bei Problemen', '', 'wenn → bei + 3격', 'Probleme geben → die Probleme (복수)', '관사 없이 · 3격 복수: 명사에 -n → Problemen', 'kond'),
    ('Um die Umwelt zu schützen, fahren wir mit dem Fahrrad.', '___ der Umwelt fahren wir mit dem Fahrrad.', 'Zum Schutz', '', 'um … zu → zu + 3격 (목적)', 'schützen → der Schutz (남성)', 'zu + dem → zum', 'zweck'),
    ('Um sich auf die Prüfung vorzubereiten, lernt sie jeden Tag.', '___ auf die Prüfung lernt sie jeden Tag.', 'Zur Vorbereitung', '', 'um … zu → zu + 3격 (목적)', 'sich vorbereiten → die Vorbereitung (여성)', 'zu + der → zur', 'zweck'),
    ('Indem man Energie spart, schützt man die Umwelt.', 'Durch ___ von Energie schützt man die Umwelt.', 'das Sparen', 'Sparen', 'indem → durch + 4격 (방법)', 'sparen → das Sparen (중성 · 부정형을 명사로)', '4격 중성 → das (관사 없이 Sparen도 맞아요)', 'zweck'),
    ('Indem sie täglich übt, wird sie immer besser.', 'Durch ___ wird sie immer besser.', 'tägliches Üben', 'das tägliche Üben', 'indem → durch + 4격 (방법)', 'täglich üben → das tägliche Üben (중성 · 부정형을 명사로)', '관사 없이 형용사 강변화 4격 중성 → tägliches (das tägliche Üben도 맞아요)', 'zweck'),
    ('Dass die Firma das Werk schließt, überrascht alle.', '___ des Werkes überrascht alle.', 'Die Schließung', '', 'dass 문장(주어) → 명사구(1격)', 'schließen → die Schließung (여성)', '1격 여성 → die', 'dass'),
    ('Wir freuen uns, dass Sie teilnehmen.', 'Wir freuen uns über ___.', 'Ihre Teilnahme', '', 'sich freuen, dass … → sich freuen über + 4격', 'teilnehmen → die Teilnahme (여성)', 'Sie → Ihr- · 4격 여성 → Ihre', 'dass'),
    ('Er hat bestätigt, dass er kommt.', 'Er hat ___ bestätigt.', 'sein Kommen', '', 'dass 문장(목적어) → 4격 명사구', 'kommen → das Kommen (중성 · 부정형을 명사로)', 'er → sein- · 4격 중성 → sein', 'dass'),
    ('Sie hofft, dass sie die Prüfung besteht.', 'Sie hofft auf ___ der Prüfung.', 'das Bestehen', '', 'hoffen, dass … → hoffen auf + 4격', 'bestehen → das Bestehen (중성 · 부정형을 명사로)', '4격 중성 → das', 'dass'),
    ('Man befürchtet, dass die Kosten steigen.', 'Man befürchtet ___ der Kosten.', 'einen Anstieg', 'den Anstieg', 'dass 문장(목적어) → 4격 명사구', 'steigen → der Anstieg (남성)', '4격 남성 → einen (den Anstieg도 맞아요)', 'dass'),
    ('Wir warten darauf, dass der Bus ankommt.', 'Wir warten auf ___ des Busses.', 'die Ankunft', '', 'warten, dass … → warten auf + 4격', 'ankommen → die Ankunft (여성)', '4격 여성 → die', 'dass'),
    ('Ich bin dagegen, dass die Steuern erhöht werden.', 'Ich bin gegen ___ der Steuern.', 'die Erhöhung', '', 'dagegen, dass … → gegen + 4격', 'erhöhen → die Erhöhung (여성)', '4격 여성 → die', 'dass'),
    ('Er hat zugegeben, dass er einen Fehler gemacht hat.', 'Er hat ___ zugegeben.', 'seinen Fehler', '', 'dass 문장(목적어) → 4격 명사구', 'einen Fehler machen → der Fehler (남성)', 'er → sein- · 4격 남성 → seinen', 'dass'),
    ('Wir danken Ihnen dafür, dass Sie geholfen haben.', 'Wir danken Ihnen für ___.', 'Ihre Hilfe', '', 'dafür, dass … → für + 4격', 'helfen → die Hilfe (여성)', 'Sie → Ihr- · 4격 여성 → Ihre', 'dass'),
    ('Er ist stolz darauf, dass er Erfolg hat.', 'Er ist stolz auf ___.', 'seinen Erfolg', '', 'darauf, dass … → stolz auf + 4격', 'Erfolg haben → der Erfolg (남성)', 'er → sein- · 4격 남성 → seinen', 'dass'),
]


def build_nom():
    out = []
    for before, after, ans, alts, conj, noun, artx, cell in NOMS:
        why = [auto_de(conj), auto_de(noun), auto_de(artx)]
        base = re.match(r'^.* → (.+?) \(', noun).group(1)   # 칩: 바꿀 명사의 1격(die Ankunft)
        out.append(mk(cell, blanks(after), [ans], [ans] + (alts.split('|') if alts else []), why, src=before, ch=[[base, '']],
                      m={'k': 'nom', 'ans': ans, 'after': after, 'conj': conj, 'noun': noun}))
    return out


BUILD = {'gpr': build_gpr, 'part': build_part, 'k1': build_k1, 'vermut': build_vermut,
         'appos': build_appos, 'nom': build_nom, 'pattr': build_pattr, 'passx': build_passx}


def build_all():
    return {k: f() for k, f in BUILD.items()}


def for_data(A):
    """data.js 에 넣을 꼴: 검사용 m 은 뺌"""
    return {k: [{x: y for x, y in it.items() if x != 'm'} for it in v] for k, v in A.items()}


if __name__ == '__main__':
    import json
    from collections import Counter
    A = build_all()
    for k, v in A.items():
        print(k, len(v), dict(Counter(x['c'] for x in v)))
    print(len(json.dumps(for_data(A), ensure_ascii=False, separators=(',', ':'))), '바이트')
