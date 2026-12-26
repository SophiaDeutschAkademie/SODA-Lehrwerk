#!/usr/bin/env python3
"""SODA Formentrainer · B2 · C1 연습 문항

tools/build.py 가 불러 assets/data.js 의 'cur'(연습별로 미리 만든 문항 목록)를 만듭니다. A1–B1 에 뒤에 더한 연습은 tools/a1b1.py 에 있고, 여기 있는 명사표(NOUN)와 도우미를 함께 씁니다.
B2 · C1 문항은 문장 짜임이 길고 낱말마다 쓰임이 달라서, 처음의 A1–B1 연습처럼 문장 틀에 낱말을 넣어 그때그때 만들지 않고 여기서 문항을 모두 만들어 둡니다.
화면(assets/engine.js)은 그 가운데서 칸을 고루 돌아가며 냅니다.

연습 (Syntalab 과)
  B2  gpr    2격 전치사            L37 · L16  aufgrund · innerhalb · statt … + 관사 + 명사 2격
      nomb   명사 만들기           L35  동사 · 형용사 → 명사(-ung · -heit · -keit · -e · 어간 · -er)
      part   분사를 형용사로       L32  관계문 → 현재분사 · 과거분사 + 형용사 어미
      k1     접속법 I             L33  직접 화법 → 간접 화법(3인칭, 복수는 접속법 II 대체형)
      modp   화법조동사의 완료      L13 · L28 · L30  haben + 원형 둘 · hätte … sollen · 종속절의 어순 · lassen
      vermut 추측과 전언의 화법조동사  L36  muss · dürfte · könnte · kann nicht · wird(짐작) · soll · will(남의 말 · 본인의 주장)
  C1  appos  동격                L46  동격 명사구의 격 맞추기(관사 + 형용사)
      nom    명사체              L38 · L39  부사절 · dass 문장 → 전치사 + 명사구
      genx   2격의 격식 표현       L46  bedürfen · bewusst · kraft · meines Erachtens …
      pattr  확장된 분사 수식어    L41  관계문 → 분사 수식어 · zu + 현재분사
      psatz  분사구문            L41  종속절 → 분사구문 · ehrlich gesagt 같은 굳은 표현
      passx  수동의 확장과 대체    L42  sich lassen · sein + zu · -bar · 접속법 II 수동 · bekommen 수동
      modx   화법조동사 바꿔 쓰기   L43  können · müssen · dürfen · sollen · wollen → in der Lage sein · verpflichtet sein …

문항을 더할 때는 목록의 끝에 붙입니다(문항 번호가 학생 브라우저의 「보낸 문항」 표시 이름이라, 가운데에 끼우면 뒤의 문항이 다른 문항으로 바뀜).

data.js 에 들어가는 문항 하나(짧은 키)
  c 칸 · p 문장 조각(글자와 {b: 빈칸 번호}) · f 빈칸마다 들어갈 말 · a 받는 답(첫째가 정답) ·
  fu [[받는 답들, 그 답으로 쓴 완성 문장], …](답에 따라 완성 문장이 다를 때만) · src 바꾸기 전 문장 · ch 문장 위 칩 [[독일어, 한국어], …] ·
  w 풀이 줄(HTML) · t 표 [종류, 성, 격](engine.js가 표를 그림) · tb 표 [제목, [[줄 이름, 꼴], …], 이 문항의 줄] · tw 답의 낱말 수 - 1 ·
  o 고르는 보기(있으면 누르기, 없으면 써 넣기) · pp 보기 앞에 붙는 글자(어미를 고를 때 '-')
  m 검사용 정보: data.js 에는 넣지 않고 tools/verify.py 가 이 파일을 불러 씁니다(같은 순서).
  build.py 의 pack() 이 되풀이되는 풀이 줄과 표를 wp · tp 로 모으고, 독일어 표시를 ‹…› 로 줄여 적습니다.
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
    'Gast': ('m', 'Gastes|Gasts', 'Gäste', '', '손님'), 'Tisch': ('m', 'Tisches|Tischs', 'Tische', '', '탁자'), 'Essen': ('n', 'Essens', '', '', '식사 · 음식'),
    'Blatt': ('n', 'Blattes|Blatts', 'Blätter', '', '잎'), 'Schnee': ('m', 'Schnees', '', '', '눈'),
    'Blume': ('f', 'Blume', 'Blumen', '', '꽃'), 'Unterlagen': ('p', '', 'Unterlagen', '', '서류'), 'Telefon': ('n', 'Telefons', 'Telefone', '', '전화기'),
    'Publikum': ('n', 'Publikums', '', '', '관객'), 'Hemd': ('n', 'Hemdes|Hemds', 'Hemden', '', '셔츠'), 'Wohnung': ('f', 'Wohnung', 'Wohnungen', '', '집'),
    'Kartoffel': ('f', 'Kartoffel', 'Kartoffeln', '', '감자'), 'Formular': ('n', 'Formulars', 'Formulare', '', '서식'), 'Sprache': ('f', 'Sprache', 'Sprachen', '', '언어'),
    'Flugzeug': ('n', 'Flugzeugs|Flugzeuges', 'Flugzeuge', '', '비행기'), 'Brot': ('n', 'Brotes|Brots', 'Brote', '', '빵'),
    # 2격 전치사(gpr)의 명사
    'Beispiel': ('n', 'Beispiels|Beispieles', 'Beispiele', '', '보기'), 'Text': ('m', 'Textes|Texts', 'Texte', '', '글'), 'Gerät': ('n', 'Geräts|Gerätes', 'Geräte', '', '기기'),
    'Burg': ('f', 'Burg', 'Burgen', '', '성'), 'Grenze': ('f', 'Grenze', 'Grenzen', '', '국경'), 'Fluss': ('m', 'Flusses', 'Flüsse', '', '강'),
    'Frühstück': ('n', 'Frühstücks|Frühstückes', 'Frühstücke', '', '아침 식사'), 'Krankheit': ('f', 'Krankheit', 'Krankheiten', '', '병'),
    'Aufzug': ('m', 'Aufzugs|Aufzuges', 'Aufzüge', '', '승강기'), 'Renovierung': ('f', 'Renovierung', 'Renovierungen', '', '수리'),
    # 2격의 격식 표현(genx)의 명사
    'Zustimmung': ('f', 'Zustimmung', 'Zustimmungen', '', '동의'), 'Planung': ('f', 'Planung', 'Planungen', '', '계획'), 'Opfer': ('n', 'Opfers', 'Opfer', '', '희생자'),
    'Stimme': ('f', 'Stimme', 'Stimmen', '', '목소리 · 표'), 'Beliebtheit': ('f', 'Beliebtheit', '', '', '인기'), 'Tier': ('n', 'Tieres|Tiers', 'Tiere', '', '동물'),
    'Geschichte': ('f', 'Geschichte', 'Geschichten', '', '역사'), 'Diebstahl': ('m', 'Diebstahls|Diebstahles', 'Diebstähle', '', '절도'), 'Betrug': ('m', 'Betrugs|Betruges', '', '', '사기'),
    'Amt': ('n', 'Amtes|Amts', 'Ämter', '', '직책'), 'Schlaf': ('m', 'Schlafes|Schlafs', '', '', '잠'), 'Komik': ('f', 'Komik', '', '', '우스움'), 'Fehler': ('m', 'Fehlers', 'Fehler', '', '실수'),
    'Unterstützung': ('f', 'Unterstützung', 'Unterstützungen', '', '지원'), 'Einbruch': ('m', 'Einbruchs|Einbruches', 'Einbrüche', '', '침입'), 'Gefahr': ('f', 'Gefahr', 'Gefahren', '', '위험'),
    'Folge': ('f', 'Folge', 'Folgen', '', '결과'), 'Erfolg': ('m', 'Erfolgs|Erfolges', 'Erfolge', '', '성공'), 'Warten': ('n', 'Wartens', '', '', '기다림'),
    'Diskussion': ('f', 'Diskussion', 'Diskussionen', '', '토론'), 'Sache': ('f', 'Sache', 'Sachen', '', '일'), 'Warnung': ('f', 'Warnung', 'Warnungen', '', '경고'),
    'Bahnhof': ('m', 'Bahnhofs|Bahnhofes', 'Bahnhöfe', '', '기차역'), 'Rentner': ('m', 'Rentners', 'Rentner', '', '연금 수급자'), 'Schwester': ('f', 'Schwester', 'Schwestern', '', '여자 형제'),
    'Frieden': ('m', 'Friedens', '', '', '평화'), 'Beweis': ('m', 'Beweises', 'Beweise', '', '증거'), 'Firma': ('f', 'Firma', 'Firmen', '', '회사'),
    'Versandkosten': ('p', '', 'Versandkosten', '', '배송비'), 'Genehmigung': ('f', 'Genehmigung', 'Genehmigungen', '', '허가'), 'Ordnung': ('f', 'Ordnung', 'Ordnungen', '', '질서'),
    'Verantwortung': ('f', 'Verantwortung', 'Verantwortungen', '', '책임'), 'Vergangenheit': ('f', 'Vergangenheit', '', '', '과거'),
    'Erachten': ('n', 'Erachtens', '', '', '생각'), 'Wissen': ('n', 'Wissens', '', '', '앎'), 'Meinung': ('f', 'Meinung', 'Meinungen', '', '의견'), 'Laune': ('f', 'Laune', 'Launen', '', '기분'),
    'Herz': ('n', 'Herzens', 'Herzen', 'Herzen', '마음'), 'Ende': ('n', 'Endes', 'Enden', '', '끝'), 'Ernst': ('m', 'Ernstes', '', '', '진심'), 'Ansicht': ('f', 'Ansicht', 'Ansichten', '', '견해'),
    'Haupt': ('n', 'Hauptes', 'Häupter', '', '머리'), 'Ding': ('n', 'Dinges|Dings', 'Dinge', '', '일'), 'Hand': ('f', 'Hand', 'Hände', '', '손'), 'Überzeugung': ('f', 'Überzeugung', 'Überzeugungen', '', '확신'),
    'Abend': ('m', 'Abends', 'Abende', '', '저녁'),
}


def nform(w, c, num):
    """명사의 격 꼴(다른 꼴은 |). num: sg · p"""
    g, gen, pl, nd, _ = NOUN[w]
    if num == 'p' or g == 'p':
        b = pl
        if c == 'D' and not re.search(r'[ns]$', b) and not b.isupper():   # 약자(den USA)는 그대로
            b += 'n'
        return b
    if c == 'N':
        return w
    if c == 'G':
        return gen   # n-변화도 2격은 적어 둔 꼴로(des Kunden · des Namens · des Herzens)
    return nd or w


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


# ───────── 도우미(a1b1.py 와 함께 씀) ─────────
C4 = ('N', 'G', 'D', 'A')   # 표에 쓰는 격 순서: 1 · 2 · 3 · 4격
DER_END = {'N': ('er', 'e', 'es', 'e'), 'A': ('en', 'e', 'es', 'e'), 'D': ('em', 'er', 'em', 'en'), 'G': ('es', 'er', 'es', 'er')}   # dieser · jeder · alle …의 끝
PERS = ('ich', 'du', 'er · sie · es', 'wir', 'ihr', 'sie · Sie')
NP_STEM = {'hoch': 'hoh', 'teuer': 'teur', 'dunkel': 'dunkl'}   # 어미 앞에서 꼴이 바뀌는 형용사


def first(s):
    return str(s).split('|')[0]


def spec(sp):
    """'Kind:p' → ('Kind', 'p'). 복수로만 쓰는 명사도 'p'"""
    w, _, n = sp.partition(':')
    return w, 'p' if n == 'p' or NOUN[w][0] == 'p' else 'sg'


def gk_of(w, num):
    return 'p' if num == 'p' else NOUN[w][0]


def nom(w, num='sg'):
    """칩과 풀이에 쓰는 1격: der Bus · die Kinder"""
    return DEF['N'][GI[gk_of(w, num)]] + ' ' + (NOUN[w][2] if num == 'p' else w)


def ko_of(w, num='sg'):
    return NOUN[w][4] + ('(복수)' if num == 'p' and NOUN[w][0] != 'p' else '')


def at_start(pre):
    """빈칸 앞의 글을 보고 문장 첫머리인지 봅니다(답을 대문자로 채움)"""
    return not pre or bool(re.search(r'(?:[^\d][.!?]|–) $', pre))


def fill_in(text, fills):
    """문장 첫머리의 빈칸은 대문자로"""
    seg = text.split('___')
    assert len(seg) == len(fills) + 1, text
    return [cap(x) if at_start('___'.join(seg[:i + 1])) else x for i, x in enumerate(fills)]


def item(cell, text, fills, ans, why, **kw):
    """빈칸(___)을 넣어 적은 문장으로 문항 만들기. fills 빈칸마다 들어갈 말 · ans 받는 답(첫째가 정답)"""
    f = fill_in(text, fills)
    it = mk(cell, blanks(text), f, ans, why, **kw)
    if len(fills) == 1 and len(ans) > 1 and not text.startswith('___') and f[0] != fills[0]:
        it['fu'] = [[[a], join(it['p'], [cap(a)])] for a in ans]
    return it


def two_blank(cell, text, F, i, tail, why, **kw):
    """빈칸 둘: 활용된 동사(F[i]) … 문장 끝의 말(tail)"""
    al = F[i].split('|')
    it = item(cell, text, [al[0], tail], [x + ' ' + tail for x in al], why, **kw)
    if len(al) > 1:
        it['fu'] = [[[x + ' ' + tail], join(it['p'], fill_in(text, [x, tail]))] for x in al]
    return it


def end_blank(cell, text, head, F, i, why, **kw):
    """빈칸 하나: 종속절 끝의 과거분사(head) + 활용된 동사(F[i])"""
    ans = [head + ' ' + x for x in F[i].split('|')]
    return item(cell, text, [ans[0]], ans, why, **kw)


def pers_table(title, forms, i):
    """인칭마다 한 줄인 표. i: 이 문항의 인칭"""
    return [title, [[PERS[k], first(f)] for k, f in enumerate(forms)], i]


def np_form(sp, c):
    """명사구의 격 꼴. sp: '관사- 형용사 명사[:p]'(관사가 없으면 '-') → (꼴 목록, 성 · 수, 명사, sg · p, 변화 w · m · s)"""
    t = sp.split(' ')
    d, (w, num) = t[0][:-1], spec(t[-1])
    g = gk_of(w, num)
    i = GI[g]
    if d == 'd':
        a, dk = DEF[c][i], 'w'
    elif d in ('dies', 'jed', 'all', 'welch'):
        a, dk = d + DER_END[c][i], 'w'
    elif d:
        a, dk = ('eur' if d == 'euer' and EIN[c][i] else d) + EIN[c][i], 'm'
    else:
        a, dk = '', 's'
    mid = [NP_STEM.get(x, x) + DECL[dk][c][i] for x in t[1:-1]]
    return [' '.join(x for x in [a] + mid + [n] if x) for n in nform(w, c, num).split('|')], g, w, num, dk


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
    ('Anstelle {NP} kommt heute eine Vertretung.', 'def:Lehrer def:Lehrerin def:Chefin', 'anstelle', '~ 대신에(자리를 대신해)'),
    ('Hinsichtlich {NP} gibt es noch Fragen.', 'def:Kosten def:Vertrag def:Termin', 'hinsichtlich', '~에 관해'),
    ('Anhand {NP} erklärt sie die Regel.', 'ein:Beispiel ein:Text', 'anhand', '~을 바탕으로'),
    ('Mittels {NP} wird die Temperatur gemessen.', 'ein:Gerät', 'mittels', '~을 써서'),
    ('Oberhalb {NP} liegt eine alte Burg.', 'def:Dorf def:Stadt', 'oberhalb', '~ 위쪽에'),
    ('Unterhalb {NP} beginnt der Wald.', 'def:Burg def:Dorf', 'unterhalb', '~ 아래쪽에'),
    ('Jenseits {NP} liegt Frankreich.', 'def:Grenze def:Fluss', 'jenseits', '~ 너머에'),
    ('Inklusive {NP} kostet das Zimmer 90 Euro.', 'def:Frühstück', 'inklusive', '~을 포함해'),
    ('Aufgrund {NP} musste sie den Termin absagen.', 'ein:Krankheit ein:Erkältung', 'aufgrund', '~ 때문에'),
    ('Statt {NP} nehmen wir die Treppe.', 'def:Aufzug', 'statt', '~ 대신에'),
    ('Während {NP} bleibt das Museum geschlossen.', 'def:Renovierung', 'während', '~ 동안'),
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
    ('die Blumen, die blühen', 'Blume', 'p', 'blühen', 'I', 'Nd N0 Dd D0'),
    ('die Unterlagen, die fehlen', 'Unterlagen', 'p', 'fehlen', 'I', 'Nd N0 Gd G0'),
    ('das Telefon, das klingelt', 'Telefon', 'sg', 'klingeln', 'I', 'Nd Ne'),
    ('die Stadt, die wächst', 'Stadt', 'sg', 'wachsen', 'I', 'Nd Ne'),
    ('die Gäste, die tanzen', 'Gast', 'p', 'tanzen', 'I', 'Nd N0 Dd D0'),
    ('das Publikum, das klatscht', 'Publikum', 'sg', 'klatschen', 'I', 'Nd Ne'),
    ('die Hemden, die gebügelt wurden', 'Hemd', 'p', 'bügeln', 'IIp', 'Nd N0'),
    ('die Wohnung, die renoviert wurde', 'Wohnung', 'sg', 'renovieren', 'IIp', 'Nd Ne Ac'),
    ('die Kartoffeln, die geschält wurden', 'Kartoffel', 'p', 'schälen', 'IIp', 'Nd N0 Dd D0'),
    ('das Formular, das unterschrieben wurde', 'Formular', 'sg', 'unterschreiben', 'IIp', 'Nd Ne Dd De'),
    ('die Sprache, die gesprochen wird', 'Sprache', 'sg', 'sprechen', 'IIp', 'Nd'),
    ('der Hund, der verletzt wurde', 'Hund', 'sg', 'verletzen', 'IIp', 'Nd Ne Ad Dd De'),
    ('das Flugzeug, das gelandet ist', 'Flugzeug', 'sg', 'landen', 'IIs', 'Nd'),
    ('die Blumen, die verblüht sind', 'Blume', 'p', 'verblühen', 'IIs', 'Nd N0'),
    ('das Brot, das verschimmelt ist', 'Brot', 'sg', 'verschimmeln', 'IIs', 'Nd N0'),
]
PP = {'kochen': 'gekocht', 'öffnen': 'geöffnet', 'reparieren': 'repariert', 'abschicken': 'abgeschickt', 'stehlen': 'gestohlen',
      'verlieren': 'verloren', 'schließen': 'geschlossen', 'kaufen': 'gekauft', 'einladen': 'eingeladen', 'reservieren': 'reserviert',
      'bestellen': 'bestellt', 'ankommen': 'angekommen', 'fallen': 'gefallen', 'abfahren': 'abgefahren', 'steigen': 'gestiegen',
      'einschlafen': 'eingeschlafen', 'schmelzen': 'geschmolzen', 'bügeln': 'gebügelt', 'renovieren': 'renoviert', 'schälen': 'geschält',
      'unterschreiben': 'unterschrieben', 'sprechen': 'gesprochen', 'verletzen': 'verletzt', 'landen': 'gelandet', 'verblühen': 'verblüht', 'verschimmeln': 'verschimmelt'}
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
    ('die Zahlen, die im Bericht genannt werden', 'die im Bericht', 'Zahlen', 'nennen', 'II', 'def', 'N', 'p'),
    ('das Gesetz, das letzte Woche beschlossen wurde', 'das letzte Woche', 'Gesetz', 'beschließen', 'II', 'def', 'N', 'n'),
    ('ein Haus, das vor hundert Jahren gebaut wurde', 'ein vor hundert Jahren', 'Haus', 'bauen', 'II', 'ein', 'N', 'n'),
    ('in der Studie, die 2020 durchgeführt wurde', 'in der 2020', 'Studie', 'durchführen', 'II', 'def', 'D', 'f'),
    ('wegen des Unfalls, der durch den Nebel verursacht wurde', 'wegen des durch den Nebel', 'Unfalls', 'verursachen', 'II', 'def', 'G', 'm'),
    ('für den Preis, der im Internet angegeben ist', 'für den im Internet', 'Preis', 'angeben', 'II', 'def', 'A', 'm'),
    ('ein Film, der in vielen Ländern gezeigt wurde', 'ein in vielen Ländern', 'Film', 'zeigen', 'II', 'ein', 'N', 'm'),
    ('die Stadt, die im Krieg zerstört wurde', 'die im Krieg', 'Stadt', 'zerstören', 'II', 'def', 'N', 'f'),
    ('mit einer Methode, die von Fachleuten geprüft wurde', 'mit einer von Fachleuten', 'Methode', 'prüfen', 'II', 'ein', 'D', 'f'),
    ('Produkte, die in Deutschland hergestellt werden', 'in Deutschland', 'Produkte', 'herstellen', 'II', 'none', 'N', 'p'),
    ('Kinder, die auf dem Land aufgewachsen sind', 'auf dem Land', 'Kinder', 'aufwachsen', 'II', 'none', 'N', 'p'),
    ('die Nachfrage, die ständig wächst', 'die ständig', 'Nachfrage', 'wachsen', 'I', 'def', 'N', 'f'),
    ('trotz der Temperaturen, die nachts stark sinken', 'trotz der nachts stark', 'Temperaturen', 'sinken', 'I', 'def', 'G', 'p'),
    ('ein Thema, das viele Menschen interessiert', 'ein viele Menschen', 'Thema', 'interessieren', 'I', 'ein', 'N', 'n'),
    ('mit einem Hund, der laut bellt', 'mit einem laut', 'Hund', 'bellen', 'I', 'ein', 'D', 'm'),
    ('die Touristen, die aus ganz Europa kommen', 'die aus ganz Europa', 'Touristen', 'kommen', 'I', 'def', 'N', 'p'),
    ('der Konflikt, der seit Jahren andauert', 'der seit Jahren', 'Konflikt', 'andauern', 'I', 'def', 'N', 'm'),
    ('in der Zeit, die zur Verfügung steht', 'in der zur Verfügung', 'Zeit', 'stehen', 'I', 'def', 'D', 'f'),
    ('Menschen, die allein leben', 'allein', 'Menschen', 'leben', 'I', 'none', 'N', 'p'),
    ('ein Unternehmen, das schnell wächst', 'ein schnell', 'Unternehmen', 'wachsen', 'I', 'ein', 'N', 'n'),
    ('die Kosten, die vom Mieter getragen werden müssen', 'die vom Mieter zu', 'Kosten', 'tragen', 'G', 'def', 'N', 'p'),
    ('eine Aufgabe, die bis morgen erledigt werden muss', 'eine bis morgen zu', 'Aufgabe', 'erledigen', 'G', 'ein', 'N', 'f'),
    ('ein Fehler, der leicht vermieden werden kann', 'ein leicht zu', 'Fehler', 'vermeiden', 'G', 'ein', 'N', 'm'),
    ('die Rechnungen, die noch bezahlt werden müssen', 'die noch zu', 'Rechnungen', 'bezahlen', 'G', 'def', 'N', 'p'),
    ('die Tabletten, die täglich eingenommen werden müssen', 'die täglich', 'Tabletten', 'einnehmen', 'G', 'def', 'N', 'p'),
    ('das Dokument, das ausgedruckt werden muss', 'das', 'Dokument', 'ausdrucken', 'G', 'def', 'N', 'n'),
    ('die Gäste, die am Bahnhof abgeholt werden müssen', 'die am Bahnhof', 'Gäste', 'abholen', 'G', 'def', 'N', 'p'),
    ('ein Risiko, das nicht unterschätzt werden darf', 'ein nicht zu', 'Risiko', 'unterschätzen', 'G', 'ein', 'N', 'n'),
]
PATTR_PP = {'veröffentlichen': 'veröffentlicht', 'unterschreiben': 'unterschrieben', 'treffen': 'getroffen', 'korrigieren': 'korrigiert',
            'ankommen': 'angekommen', 'empfehlen': 'empfohlen', 'entwickeln': 'entwickelt', 'schicken': 'geschickt',
            'einstellen': 'eingestellt', 'steigen': 'gestiegen', 'nennen': 'genannt', 'beschließen': 'beschlossen', 'bauen': 'gebaut', 'durchführen': 'durchgeführt',
            'verursachen': 'verursacht', 'angeben': 'angegeben', 'zeigen': 'gezeigt', 'zerstören': 'zerstört', 'prüfen': 'geprüft', 'herstellen': 'hergestellt', 'aufwachsen': 'aufgewachsen'}
PATTR_SEP = {'abholen': 'ab', 'ausfüllen': 'aus', 'einreichen': 'ein', 'einnehmen': 'ein', 'ausdrucken': 'aus'}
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
            what = '「수동 + müssen · können · dürfen」이나 「sein + zu + 부정형」 → zu + 현재분사(~해야 할 · ~할 수 있는) → ' + de('zu ' + p)
        else:
            sp = PATTR_SEP[verb]
            p = sp + 'zu' + verb[len(sp):] + 'd'
            what = '「werden müssen」 → zu + 현재분사. 분리동사는 접두어 + zu + 동사를 한 낱말로 → ' + de(p)
        dk = KIND_DECL[kind]
        e = DECL[dk][c][GI[g]]
        toks = before.split(' ')
        prep = toks.pop(0) if kind != 'none' and toks[0] in PREPS else ''   # 관사 없는 구의 첫머리(in Deutschland hergestellte …)는 분사에 딸린 말
        a_word = toks.pop(0) if kind != 'none' else ''
        ext = [x for x in toks if x not in ('zu', 'sich')]
        why = [what]
        if verb == 'beschweren':
            why.append('재귀동사(sich beschweren)는 재귀대명사를 분사 앞에 그대로 둬요.')
        if ext:
            why.append('관계문의 다른 말(' + de(' '.join(ext)) + ')은 ' + ('관사와 분사 사이에' if a_word else '분사 앞에') + ' 두고, 분사는 명사 바로 앞에 와요.')
        why.append(('관사 ' + de(a_word) if a_word else '관사 없음') + (' (' + prep + ' + ' + CK[c] + ')' if prep else '') + ' · ' + CK[c] + ' ' + GK[g] + ' → ' + DECL_KO[dk] + ' 어미 ' + de('-' + e))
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
    ('schreiben', 'schreibe', 'gerade eine E-Mail', 'prs', '', 1, ''),
    ('bleiben', 'bleibe', 'heute zu Hause', 'prs', '', 1, ''),
    ('warten', 'warte', 'auf den Bus', 'prs', '', 1, ''),
    ('suchen', 'suche', 'eine Wohnung', 'prs', '', 1, ''),
    ('schlafen', 'schlafe', 'schlecht', 'prs', '', 0, ''),
    ('essen', 'esse', 'kein Fleisch', 'prs', '', 0, ''),
    ('gewinnen', 'habe', 'das Spiel', 'perf', 'gewonnen', 1, ''),
    ('verlieren', 'habe', 'den Schlüssel', 'perf', 'verloren', 1, ''),
    ('bleiben', 'bin', 'zu Hause', 'perf', 'geblieben', 1, ''),
    ('aufstehen', 'bin', 'zu spät', 'perf', 'aufgestanden', 1, ''),
    ('kommen', 'werde', 'etwas später', 'fut', 'kommen', 1, ''),
    ('helfen', 'werde', 'am Samstag', 'fut', 'helfen', 1, ''),
]
K1_SG = [('Tom', 'er'), ('Anna', 'sie')]
K1_PL = [('Die Kinder', 'sie'), ('Meine Nachbarn', 'sie')]
WIR = {'bin': 'sind', 'habe': 'haben', 'kann': 'können', 'muss': 'müssen', 'darf': 'dürfen', 'weiß': 'wissen', 'werde': 'werden', 'will': 'wollen', 'soll': 'sollen'}
IND3 = {'sein': 'ist', 'haben': 'hat', 'können': 'kann', 'müssen': 'muss', 'dürfen': 'darf', 'wollen': 'will', 'sollen': 'soll', 'wissen': 'weiß',
        'kommen': 'kommt', 'gehen': 'geht', 'arbeiten': 'arbeitet', 'lernen': 'lernt', 'wohnen': 'wohnt', 'finden': 'findet', 'fahren': 'fährt',
        'sprechen': 'spricht', 'brauchen': 'braucht', 'nehmen': 'nimmt', 'lesen': 'liest', 'schreiben': 'schreibt', 'bleiben': 'bleibt', 'warten': 'wartet',
        'suchen': 'sucht', 'schlafen': 'schläft', 'essen': 'isst'}
MODALS = ('können', 'müssen', 'dürfen', 'wollen', 'sollen')
K1_PRT = {'gehen': 'gingen', 'arbeiten': 'arbeiteten', 'lernen': 'lernten', 'wohnen': 'wohnten', 'schreiben': 'schrieben', 'bleiben': 'blieben', 'warten': 'warteten', 'suchen': 'suchten'}   # 과거형(= 접속법 II 꼴)
K1_KO = {'sein': '이다', 'haben': '가지다', 'können': '할 수 있다', 'müssen': '해야 하다', 'dürfen': '해도 되다', 'wollen': '하려고 하다', 'sollen': '하라고 하다',
         'wissen': '알다', 'kommen': '오다', 'gehen': '가다', 'arbeiten': '일하다', 'lernen': '배우다', 'wohnen': '살다', 'finden': '여기다', 'fahren': '타고 가다',
         'sprechen': '말하다', 'brauchen': '필요하다', 'nehmen': '타다', 'lesen': '읽다', 'sehen': '보다', 'bestehen': '합격하다', 'vergessen': '잊다',
         'ankommen': '도착하다', 'anrufen': '전화하다', 'bezahlen': '지불하다', 'umziehen': '이사하다', 'schreiben': '쓰다', 'bleiben': '머물다', 'warten': '기다리다',
         'suchen': '찾다', 'schlafen': '자다', 'essen': '먹다', 'gewinnen': '이기다', 'verlieren': '잃다', 'aufstehen': '일어나다', 'helfen': '돕다'}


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
    ('Im Garten liegt überall Schnee.', 'Es ___ in der Nacht ___.', 'muss', 'geschneit', 'haben', 'schneien', 'muss'),
    ('Paul spricht fließend Japanisch.', 'Er ___ lange in Japan ___.', 'muss', 'gelebt', 'haben', 'leben', 'muss'),
    ('Seine Augen sind ganz rot.', 'Er ___ ___.', 'muss', 'geweint', 'haben', 'weinen', 'muss'),
    ('Der Kühlschrank ist leer.', 'Jemand ___ alles ___.', 'muss', 'aufgegessen', 'haben', 'aufessen', 'muss'),
    ('Das Licht im Flur ist an.', 'Jemand ___ zu Hause ___.', 'muss', '', 'sein', 'sein', 'muss'),
    ('Bei den Nachbarn ist niemand da, und ihr Auto ist weg.', 'Sie ___ in den Urlaub ___.', 'müssen', 'gefahren', 'sein', 'fahren', 'muss'),
    ('Das Restaurant sieht sehr elegant aus.', 'Das Essen ___ dort teuer ___.', 'dürfte', '', 'sein', 'sein', 'dürfte'),
    ('Er hat den ganzen Tag nichts gegessen.', 'Er ___ jetzt großen Hunger ___.', 'dürfte', '', 'haben', 'haben', 'dürfte'),
    ('Der Film hat vor drei Stunden angefangen.', 'Er ___ schon zu Ende ___.', 'dürfte', '', 'sein', 'sein', 'dürfte'),
    ('Das Paket wurde am Montag abgeschickt.', 'Es ___ heute ___.', 'dürfte', '', 'ankommen', 'ankommen', 'dürfte'),
    ('Die Kinder waren den ganzen Tag im Schwimmbad.', 'Sie ___ jetzt müde ___.', 'dürften', '', 'sein', 'sein', 'dürfte'),
    ('Lukas hat sein Handy ausgeschaltet.', 'Er ___ im Kino ___.', 'könnte', '', 'sein', 'sein', 'könnte'),
    ('Die Vase liegt kaputt auf dem Boden.', 'Die Katze ___ sie ___.', 'könnte', 'umgeworfen', 'haben', 'umwerfen', 'könnte'),
    ('Meine Schlüssel sind nicht in der Tasche.', 'Ich ___ sie im Büro ___.', 'könnte', 'vergessen', 'haben', 'vergessen', 'könnte'),
    ('Tom und Lea reden nicht mehr miteinander.', 'Sie ___ sich ___.', 'könnten', 'gestritten', 'haben', 'streiten', 'könnte'),
    ('Paul war gestern den ganzen Tag bei mir.', 'Er ___ nicht im Büro ___.', 'kann', 'gewesen', 'sein', 'sein', 'kann'),
    ('Das Kind ist erst zwei Jahre alt.', 'Es ___ den Brief nicht selbst ___.', 'kann', 'geschrieben', 'haben', 'schreiben', 'kann'),
    ('Sein Fahrrad steht noch im Keller.', 'Er ___ nicht mit dem Fahrrad ___.', 'kann', 'gefahren', 'sein', 'fahren', 'kann'),
    ('Es klingelt an der Tür.', 'Das ___ der Postbote ___.', 'wird', '', 'sein', 'sein', 'wird'),
    ('Papa geht nicht ans Telefon.', 'Er ___ noch ___.', 'wird', '', 'arbeiten', 'arbeiten', 'wird'),
    ('Ich finde meine Brille nicht.', 'Du ___ sie im Auto ___.', 'wirst', 'vergessen', 'haben', 'vergessen', 'wird'),
    ('Man sagt, dass er im Lotto gewonnen hat.', 'Er ___ im Lotto ___.', 'soll', 'gewonnen', 'haben', 'gewinnen', 'soll'),
    ('In der Zeitung steht, dass der Minister krank ist.', 'Der Minister ___ krank ___.', 'soll', '', 'sein', 'sein', 'soll'),
    ('Laut Wetterbericht schneit es morgen.', 'Morgen ___ es ___.', 'soll', '', 'schneien', 'schneien', 'soll'),
    ('Man erzählt, dass die Schauspielerin geheiratet hat.', 'Die Schauspielerin ___ ___.', 'soll', 'geheiratet', 'haben', 'heiraten', 'soll'),
    ('Ich habe gehört, dass das neue Restaurant sehr gut ist.', 'Das neue Restaurant ___ sehr gut ___.', 'soll', '', 'sein', 'sein', 'soll'),
    ('Es heißt, dass die Firma viele Mitarbeiter entlassen hat.', 'Die Firma ___ viele Mitarbeiter ___.', 'soll', 'entlassen', 'haben', 'entlassen', 'soll'),
    ('In den Nachrichten hieß es, dass die Diebe mit einem roten Auto geflohen sind.', 'Die Diebe ___ mit einem roten Auto ___.', 'sollen', 'geflohen', 'sein', 'fliehen', 'soll'),
    ('Man hört, dass die Mieten weiter steigen.', 'Die Mieten ___ weiter ___.', 'sollen', '', 'steigen', 'steigen', 'soll'),
    ('Alle sagen, dass die Prüfung sehr schwer war.', 'Die Prüfung ___ sehr schwer ___.', 'soll', 'gewesen', 'sein', 'sein', 'soll'),
    ('Der Zeuge behauptet, dass er nichts gesehen hat.', 'Der Zeuge ___ nichts ___.', 'will', 'gesehen', 'haben', 'sehen', 'will'),
    ('Er behauptet, dass er die E-Mail nie bekommen hat.', 'Er ___ die E-Mail nie ___.', 'will', 'bekommen', 'haben', 'bekommen', 'will'),
    ('Lena behauptet, dass sie den ganzen Abend zu Hause war.', 'Lena ___ den ganzen Abend zu Hause ___.', 'will', 'gewesen', 'sein', 'sein', 'will'),
    ('Die Kinder behaupten, dass sie die Hausaufgaben schon gemacht haben.', 'Die Kinder ___ die Hausaufgaben schon ___.', 'wollen', 'gemacht', 'haben', 'machen', 'will'),
    ('Mein Kollege behauptet, dass er den Chef in Paris getroffen hat.', 'Mein Kollege ___ den Chef in Paris ___.', 'will', 'getroffen', 'haben', 'treffen', 'will'),
    ('Mia behauptet, dass sie das ganze Buch an einem Tag gelesen hat.', 'Mia ___ das ganze Buch an einem Tag ___.', 'will', 'gelesen', 'haben', 'lesen', 'will'),
    ('Die Nachbarn behaupten, dass sie nichts gehört haben.', 'Die Nachbarn ___ nichts ___.', 'wollen', 'gehört', 'haben', 'hören', 'will'),
    ('Er behauptet, dass er noch nie zu spät gekommen ist.', 'Er ___ noch nie zu spät ___.', 'will', 'gekommen', 'sein', 'kommen', 'will'),
]
MODAL_KO = {'muss': ('müssen', '틀림없이'), 'dürfte': ('dürfen', '아마'), 'könnte': ('können', '어쩌면'),
            'kann': ('können', '~일 리 없음'), 'wird': ('werden', '~겠지(짐작)'), 'soll': ('sollen', '남의 말'), 'will': ('wollen', '본인의 주장')}
MODAL_WHY = {'muss': '거의 확실한 짐작(틀림없이 ~해요 · ~했어요)', 'dürfte': '꽤 그럴듯한 짐작(아마 ~일 거예요)',
             'könnte': '가능성만 있는 짐작(어쩌면 ~일 수도 있어요)', 'kann': 'nicht와 함께: 그럴 리 없다는 짐작(~일 리가 없어요)',
             'wird': '말하는 사람의 짐작(~겠지요)', 'soll': '들은 말을 그대로 전함(~래요 · ~했대요)', 'will': '주어 자신의 주장(~했다고 주장해요)'}


def build_vermut():
    out = []
    for sit, sent, mod, pp, end, verb, key in VERMUT:
        inf, short = MODAL_KO[key]
        past = bool(pp)
        tail = (pp + ' ' + end) if past else end
        ans = mod + ' ' + tail
        why = [de(mod) + ' → ' + MODAL_WHY[key] + ('. ' + de(inf) + '의 접속법 II 꼴이에요.' if key in ('dürfte', 'könnte') else '')]
        tell = key in ('soll', 'will')
        soon = not past and ('morgen' in sit or verb in ('steigen', 'ankommen'))
        if past:
            why.append('지난 일' + ('' if tell else ' 짐작') + ': 화법조동사 + 과거분사 + ' + de(end) + ' → ' + de(mod + ' … ' + tail))
            why.append(de(verb) + '의 완료 → ' + de(end) + (' (이동 · 상태 변화)' if end == 'sein' and verb != 'sein' else ''))
        else:
            why.append(('지금 · 앞으로의 일' if tell else '앞으로의 일 짐작' if soon else '지금 일 짐작') + ': 화법조동사 + 부정형 → ' + de(mod + ' … ' + end))
        if mod in ('müssen', 'dürften', 'könnten', 'werden', 'sollen', 'wollen'):
            why.append('주어가 복수라서 화법조동사도 복수형이에요.')
        out.append(mk(key, blanks(sent), [mod, tail], [ans], why, src=sit,
                      ch=[[inf, short], [('sich ' if ' sich ' in sent else '') + verb, ''], ['', '지난 일' if past else '앞으로의 일' if soon else '지금 일']],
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
    ('lassen', 'Der Fleck kann nicht entfernt werden.', 'Der Fleck ___ nicht ___.', ['lässt sich', 'entfernen'], 'entfernen'),
    ('lassen', 'Das Fahrrad kann noch repariert werden.', 'Das Fahrrad ___ noch ___.', ['lässt sich', 'reparieren'], 'reparieren'),
    ('lassen', 'Solche Fehler können leicht vermieden werden.', 'Solche Fehler ___ leicht ___.', ['lassen sich', 'vermeiden'], 'vermeiden'),
    ('lassen', 'Dieses Wort kann nur schwer erklärt werden.', 'Dieses Wort ___ nur schwer ___.', ['lässt sich', 'erklären'], 'erklären'),
    ('lassen', 'Die Ergebnisse können gut verglichen werden.', 'Die Ergebnisse ___ gut ___.', ['lassen sich', 'vergleichen'], 'vergleichen'),
    ('lassen', 'Die Frage kann nicht so einfach beantwortet werden.', 'Die Frage ___ nicht so einfach ___.', ['lässt sich', 'beantworten'], 'beantworten'),
    ('zu', 'Der Müll muss getrennt werden.', 'Der Müll ___ ___.', ['ist', 'zu trennen'], 'trennen'),
    ('zu', 'Die Medikamente müssen kühl gelagert werden.', 'Die Medikamente ___ kühl ___.', ['sind', 'zu lagern'], 'lagern'),
    ('zu', 'Der Antrag muss schriftlich gestellt werden.', 'Der Antrag ___ schriftlich ___.', ['ist', 'zu stellen'], 'stellen'),
    ('zu', 'Die Handschrift kann kaum gelesen werden.', 'Die Handschrift ___ kaum ___.', ['ist', 'zu lesen'], 'lesen'),
    ('zu', 'Die Türen müssen nachts abgeschlossen werden.', 'Die Türen ___ nachts ___.', ['sind', 'abzuschließen'], 'abschließen'),
    ('zu', 'Änderungen müssen sofort mitgeteilt werden.', 'Änderungen ___ sofort ___.', ['sind', 'mitzuteilen'], 'mitteilen'),
    ('zu', 'Der Betrag muss bis zum Ende des Monats überwiesen werden.', 'Der Betrag ___ bis zum Ende des Monats ___.', ['ist', 'zu überweisen'], 'überweisen'),
    ('bar', 'Dieses Wasser kann getrunken werden.', 'Dieses Wasser ist ___.', ['trinkbar'], 'trinken'),
    ('bar', 'Diese Pilze können gegessen werden.', 'Diese Pilze sind ___.', ['essbar'], 'essen'),
    ('bar', 'Die Folgen können nicht vorhergesehen werden.', 'Die Folgen sind nicht ___.', ['vorhersehbar'], 'vorhersehen'),
    ('bar', 'Der Vertrag kann jederzeit gekündigt werden.', 'Der Vertrag ist jederzeit ___.', ['kündbar'], 'kündigen'),
    ('bar', 'Dieser Pullover kann bei 30 Grad gewaschen werden.', 'Dieser Pullover ist bei 30 Grad ___.', ['waschbar'], 'waschen'),
    ('bar', 'Der Akku kann aufgeladen werden.', 'Der Akku ist ___.', ['aufladbar'], 'aufladen'),
    ('k2', 'Man müsste den Vertrag ändern.', 'Der Vertrag ___.', ['müsste geändert werden'], 'ändern'),
    ('k2', 'Man könnte das Geld besser nutzen.', 'Das Geld ___ besser ___.', ['könnte', 'genutzt werden'], 'nutzen'),
    ('k2', 'Man sollte die Kinder nicht allein lassen.', 'Die Kinder ___ nicht allein ___.', ['sollten', 'gelassen werden'], 'lassen'),
    ('k2', 'Man dürfte solche Fotos nicht veröffentlichen.', 'Solche Fotos ___ nicht ___.', ['dürften', 'veröffentlicht werden'], 'veröffentlichen'),
    ('k2v', 'Man hätte den Termin früher absagen müssen.', 'Der Termin ___ früher ___.', ['hätte', 'abgesagt werden müssen'], 'absagen'),
    ('k2v', 'Man hätte die Reise besser planen können.', 'Die Reise ___ besser ___.', ['hätte', 'geplant werden können'], 'planen'),
    ('k2v', 'Man hätte die Briefe nicht öffnen dürfen.', 'Die Briefe ___ nicht ___.', ['hätten', 'geöffnet werden dürfen'], 'öffnen'),
    ('k2w', 'Wenn man das Auto rechtzeitig repariert hätte, wäre der Unfall nicht passiert.', 'Wenn das Auto rechtzeitig ___, wäre der Unfall nicht passiert.', ['repariert worden wäre'], 'reparieren'),
    ('k2w', 'Wenn man die Regeln besser erklärt hätte, hätten alle mitgespielt.', 'Wenn die Regeln besser ___, hätten alle mitgespielt.', ['erklärt worden wären'], 'erklären'),
    ('k2w', 'Wenn man mich eingeladen hätte, wäre ich gekommen.', 'Wenn ich ___, wäre ich gekommen.', ['eingeladen worden wäre'], 'einladen'),
    ('bek', 'Man liest den Kindern eine Geschichte vor.', 'Die Kinder ___ eine Geschichte ___.', ['bekommen', 'vorgelesen'], 'vorlesen'),
    ('bek', 'Man liefert den Kunden die Möbel nach Hause.', 'Die Kunden ___ die Möbel nach Hause ___.', ['bekommen', 'geliefert'], 'liefern'),
    ('bek', 'Man leiht mir ein Fahrrad.', 'Ich ___ ein Fahrrad ___.', ['bekomme', 'geliehen'], 'leihen'),
    ('bek', 'Man zeigt dem Gast sein Zimmer.', 'Der Gast ___ sein Zimmer ___.', ['bekommt', 'gezeigt'], 'zeigen'),
    ('bekp', 'Man hat den Schülern die Regeln erklärt.', 'Die Schüler ___ die Regeln ___.', ['haben', 'erklärt bekommen'], 'erklären'),
    ('bekp', 'Man hat Lena eine neue Stelle angeboten.', 'Lena ___ eine neue Stelle ___.', ['hat', 'angeboten bekommen'], 'anbieten'),
    ('bekp', 'Man hat mir einen Tee gebracht.', 'Ich ___ einen Tee ___.', ['habe', 'gebracht bekommen'], 'bringen'),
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
            why = ['「können + 수동」 → 동사 어간 + -bar(~될 수 있는)', de(verb) + ' → ' + de(fills[0]) + ('. kündig-의 -ig는 빠져요.' if verb == 'kündigen' else '')]
        elif typ == 'k2':
            why = ['능동문의 4격 목적어가 수동문의 주어 → ' + de(subj),
                   '접속법 II 화법조동사 + 과거분사 + ' + de('werden') + ' → ' + de(' … '.join(fills))]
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
    ('Als er geboren wurde, lebten seine Eltern in Wien.', 'Bei ___ lebten seine Eltern in Wien.', 'seiner Geburt', '', 'als → bei + 3격', 'geboren werden → die Geburt (여성)', 'er → sein- · 3격 여성 → seiner', 'temp'),
    ('Nachdem wir gegessen hatten, tranken wir Kaffee.', 'Nach ___ tranken wir Kaffee.', 'dem Essen', '', 'nachdem → nach + 3격', 'essen → das Essen (중성 · 부정형을 명사로)', '3격 중성 → dem', 'temp'),
    ('Bevor die Sonne aufgeht, ist es am kältesten.', 'Vor ___ ist es am kältesten.', 'dem Sonnenaufgang', 'Sonnenaufgang', 'bevor → vor + 3격', 'die Sonne geht auf → der Sonnenaufgang (남성)', '3격 남성 → dem (관사 없이 Sonnenaufgang도 맞아요)', 'temp'),
    ('Während wir diskutierten, sagte er kein Wort.', 'Während ___ sagte er kein Wort.', 'unserer Diskussion', 'der Diskussion', 'während (접속사) → während + 2격', 'diskutieren → die Diskussion (여성)', 'wir → unser- · 2격 여성 → unserer (der Diskussion도 맞아요)', 'temp'),
    ('Seit er geheiratet hat, sehen wir ihn kaum noch.', 'Seit ___ sehen wir ihn kaum noch.', 'seiner Heirat', 'seiner Hochzeit', 'seit (접속사) → seit + 3격', 'heiraten → die Heirat (여성)', 'er → sein- · 3격 여성 → seiner', 'temp'),
    ('Sobald der Unterricht endet, gehen alle nach Hause.', 'Nach ___ des Unterrichts gehen alle nach Hause.', 'dem Ende', 'Ende', 'sobald → nach + 3격', 'enden → das Ende (중성)', '3격 중성 → dem (관사 없이 Ende도 맞아요)', 'temp'),
    ('Als die Mauer fiel, war ich zehn Jahre alt.', '___ der Mauer war ich zehn Jahre alt.', 'Beim Fall', '', 'als → bei + 3격', 'fallen → der Fall (남성)', 'bei + dem → beim', 'temp'),
    ('Weil er Angst vor Fehlern hatte, sagte er nichts.', '___ vor Fehlern sagte er nichts.', 'Aus Angst', '', 'weil → aus + 3격 (스스로 한 일의 까닭)', 'Angst haben → die Angst (여성)', '마음이 까닭일 때는 관사 없이 → Aus Angst', 'kaus'),
    ('Weil sie sich so freute, weinte sie.', '___ weinte sie.', 'Vor Freude', '', 'weil → vor + 3격 (저절로 나온 반응의 까닭)', 'sich freuen → die Freude (여성)', '마음이 까닭일 때는 관사 없이 → Vor Freude', 'kaus'),
    ('Weil das Wetter schlecht war, blieben wir zu Hause.', 'Wegen ___ blieben wir zu Hause.', 'des schlechten Wetters', '', 'weil → wegen + 2격', 'Das Wetter war schlecht → das schlechte Wetter (중성)', '2격 중성 → des · 형용사 약변화 → schlechten + Wetters', 'kaus'),
    ('Weil viele Mitarbeiter erkrankt sind, bleibt das Geschäft geschlossen.', 'Wegen ___ vieler Mitarbeiter bleibt das Geschäft geschlossen.', 'der Erkrankung', '', 'weil → wegen + 2격', 'erkranken → die Erkrankung (여성)', '2격 여성 → der', 'kaus'),
    ('Weil sie sich verletzt hat, kann sie nicht mitspielen.', 'Wegen ___ kann sie nicht mitspielen.', 'ihrer Verletzung', 'einer Verletzung', 'weil → wegen + 2격', 'sich verletzen → die Verletzung (여성)', 'sie → ihr- · 2격 여성 → ihrer (einer Verletzung도 맞아요)', 'kaus'),
    ('Obwohl viele protestierten, wurde das Gesetz beschlossen.', 'Trotz ___ wurde das Gesetz beschlossen.', 'vieler Proteste', 'der vielen Proteste', 'obwohl → trotz + 2격', 'viele protestieren → viele Proteste (복수)', '관사 없이 · 2격 복수 → vieler (der vielen Proteste도 맞아요)', 'konz'),
    ('Obwohl sie sich gestritten hatten, gingen sie zusammen essen.', 'Trotz ___ gingen sie zusammen essen.', 'ihres Streits', 'ihres Streites|des Streits|des Streites', 'obwohl → trotz + 2격', 'sich streiten → der Streit (남성)', 'sie → ihr- · 2격 남성 → ihres + Streits', 'konz'),
    ('Obwohl der Arzt es verboten hatte, rauchte er weiter.', 'Trotz ___ des Arztes rauchte er weiter.', 'des Verbots', 'des Verbotes', 'obwohl → trotz + 2격', 'verbieten → das Verbot (중성)', '2격 중성 → des + Verbots', 'konz'),
    ('Obwohl er verletzt war, spielte er weiter.', 'Trotz ___ spielte er weiter.', 'seiner Verletzung', '', 'obwohl → trotz + 2격', 'verletzt sein → die Verletzung (여성)', 'er → sein- · 2격 여성 → seiner', 'konz'),
    ('Wenn das Wetter schön ist, grillen wir im Garten.', '___ grillen wir im Garten.', 'Bei schönem Wetter', '', 'wenn → bei + 3격', 'Das Wetter ist schön → das schöne Wetter (중성)', '관사 없이 · 3격 중성 강변화 → schönem', 'kond'),
    ('Wenn Sie Interesse haben, melden Sie sich bitte.', '___ melden Sie sich bitte.', 'Bei Interesse', '', 'wenn → bei + 3격', 'Interesse haben → das Interesse (중성)', '일반적인 조건 → 관사 없이 → Bei Interesse', 'kond'),
    ('Wenn du mir nicht geholfen hättest, hätte ich es nicht geschafft.', 'Ohne ___ hätte ich es nicht geschafft.', 'deine Hilfe', '', 'wenn … nicht → ohne + 4격', 'helfen → die Hilfe (여성)', 'du → dein- · 4격 여성 → deine', 'kond'),
    ('Falls Sie krank werden, rufen Sie bitte im Büro an.', 'Im Falle ___ rufen Sie bitte im Büro an.', 'einer Krankheit', 'einer Erkrankung', 'falls → im Falle + 2격', 'krank werden → die Krankheit (여성)', '2격 여성 · 부정관사 → einer', 'kond'),
    ('Um sich zu erholen, fuhr sie ans Meer.', '___ fuhr sie ans Meer.', 'Zur Erholung', '', 'um … zu → zu + 3격 (목적)', 'sich erholen → die Erholung (여성)', 'zu + der → zur', 'zweck'),
    ('Um das Problem zu lösen, brauchen wir mehr Zeit.', '___ des Problems brauchen wir mehr Zeit.', 'Zur Lösung', '', 'um … zu → zu + 3격 (목적)', 'lösen → die Lösung (여성)', 'zu + der → zur', 'zweck'),
    ('Um das Jubiläum zu feiern, trafen sich alle im Saal.', '___ des Jubiläums trafen sich alle im Saal.', 'Zur Feier', '', 'um … zu → zu + 3격 (목적)', 'feiern → die Feier (여성)', 'zu + der → zur', 'zweck'),
    ('Indem man regelmäßig trainiert, bleibt man gesund.', 'Durch ___ bleibt man gesund.', 'regelmäßiges Training', 'das regelmäßige Training', 'indem → durch + 4격 (방법)', 'regelmäßig trainieren → das regelmäßige Training (중성)', '관사 없이 · 4격 중성 강변화 → regelmäßiges (das regelmäßige Training도 맞아요)', 'zweck'),
    ('Indem er hart arbeitete, wurde er erfolgreich.', 'Durch ___ wurde er erfolgreich.', 'harte Arbeit', 'seine harte Arbeit|die harte Arbeit', 'indem → durch + 4격 (방법)', 'hart arbeiten → die harte Arbeit (여성)', '관사 없이 · 4격 여성 강변화 → harte (seine harte Arbeit도 맞아요)', 'zweck'),
    ('Ich freue mich, dass du mich besuchst.', 'Ich freue mich über ___.', 'deinen Besuch', '', 'sich freuen, dass … → sich freuen über + 4격', 'besuchen → der Besuch (남성)', 'du → dein- · 4격 남성 → deinen', 'dass'),
    ('Er entschuldigt sich dafür, dass er sich verspätet hat.', 'Er entschuldigt sich für ___.', 'seine Verspätung', 'die Verspätung', 'dafür, dass … → für + 4격', 'sich verspäten → die Verspätung (여성)', 'er → sein- · 4격 여성 → seine (die Verspätung도 맞아요)', 'dass'),
    ('Sie träumt davon, dass sie nach Kanada auswandert.', 'Sie träumt von ___ nach Kanada.', 'der Auswanderung', 'einer Auswanderung|ihrer Auswanderung', 'davon, dass … → von + 3격', 'auswandern → die Auswanderung (여성)', '3격 여성 → der (einer Auswanderung도 맞아요)', 'dass'),
    ('Alle hoffen darauf, dass der Krieg endet.', 'Alle hoffen auf ___ des Krieges.', 'das Ende', 'ein Ende', 'darauf, dass … → auf + 4격', 'enden → das Ende (중성)', '4격 중성 → das (ein Ende도 맞아요)', 'dass'),
    ('Wir bedauern, dass Sie abreisen.', 'Wir bedauern ___.', 'Ihre Abreise', '', 'dass 문장(목적어) → 4격 명사구', 'abreisen → die Abreise (여성)', 'Sie → Ihr- · 4격 여성 → Ihre', 'dass'),
    ('Dass er so plötzlich gegangen ist, hat uns überrascht.', '___ hat uns überrascht.', 'Sein plötzlicher Abschied', '', 'dass 문장(주어) → 명사구(1격)', 'plötzlich gehen → der plötzliche Abschied (남성)', 'er → sein · 1격 남성 혼합변화 → plötzlicher', 'dass'),
]


def build_nom():
    out = []
    for before, after, ans, alts, conj, noun, artx, cell in NOMS:
        why = [auto_de(conj), auto_de(noun), auto_de(artx)]
        base = re.match(r'^.* → (.+?) \(', noun).group(1)   # 칩: 바꿀 명사의 1격(die Ankunft)
        out.append(mk(cell, blanks(after), [ans], [ans] + (alts.split('|') if alts else []), why, src=before, ch=[[base, '']],
                      m={'k': 'nom', 'ans': ans, 'after': after, 'conj': conj, 'noun': noun}))
    return out


# ═════════ B2 · 화법조동사의 완료 (modp) ═════════
HABE = ['habe', 'hast', 'hat', 'haben', 'habt', 'haben']
HAETTE = ['hätte', 'hättest', 'hätte', 'hätten', 'hättet', 'hätten']
MOD_PP = {'müssen': 'gemusst', 'können': 'gekonnt', 'dürfen': 'gedurft', 'wollen': 'gewollt', 'sollen': 'gesollt', 'lassen': 'gelassen'}
MOD_KO = {'müssen': '~해야 하다', 'können': '~할 수 있다', 'dürfen': '~해도 되다', 'wollen': '~하려고 하다', 'sollen': '~하는 것이 좋다', 'lassen': '~하게 하다'}
MODP = [   # (문장, 동사, 뜻, 화법조동사 · lassen, 인칭 번호, 종류 pf 현재완료 · k2 접속법 II 과거 · npf · nk2 종속절 · las lassen)
    ('Ich ___ gestern lange ___.', 'arbeiten', '일하다', 'müssen', 0, 'pf'), ('Wir ___ leider nicht ___.', 'kommen', '오다', 'können', 3, 'pf'), ('Er ___ schon mit vier Jahren ___.', 'lesen', '읽다', 'können', 2, 'pf'),
    ('Lena ___ als Kind nie lange ___.', 'aufbleiben', '깨어 있다', 'dürfen', 2, 'pf'), ('Ich ___ dich nicht ___.', 'stören', '방해하다', 'wollen', 0, 'pf'), ('Die Kinder ___ früh ins Bett ___.', 'gehen', '가다', 'müssen', 5, 'pf'),
    ('Wir ___ die ganze Nacht nicht ___.', 'schlafen', '자다', 'können', 3, 'pf'), ('Ihr ___ lange ___.', 'warten', '기다리다', 'müssen', 4, 'pf'), ('Ich ___ den Text nicht ___.', 'verstehen', '이해하다', 'können', 0, 'pf'),
    ('Du ___ das ganze Wochenende ___.', 'lernen', '공부하다', 'müssen', 1, 'pf'), ('Früher ___ man im Büro ___.', 'rauchen', '담배를 피우다', 'dürfen', 2, 'pf'), ('Nach dem Unfall ___ mein Vater nicht ___.', 'arbeiten', '일하다', 'können', 2, 'pf'),
    ('Er ___ uns nur ___.', 'helfen', '돕다', 'wollen', 2, 'pf'), ('Wegen des Streiks ___ viele Leute zu Fuß ___.', 'gehen', '가다', 'müssen', 5, 'pf'),
    ('Du ___ mich ___.', 'anrufen', '전화하다', 'sollen', 1, 'k2'), ('Ich ___ dir ___.', 'helfen', '돕다', 'können', 0, 'k2'), ('Wir ___ früher ___.', 'losfahren', '출발하다', 'müssen', 3, 'k2'),
    ('Das ___ du nicht ___.', 'sagen', '말하다', 'dürfen', 1, 'k2'), ('Er ___ besser ___.', 'aufpassen', '주의하다', 'sollen', 2, 'k2'), ('Ihr ___ den Bus ___.', 'nehmen', '타다', 'sollen', 4, 'k2'),
    ('Tom ___ sich ___.', 'entschuldigen', '사과하다', 'müssen', 2, 'k2'), ('Ich ___ nicht so viel ___.', 'essen', '먹다', 'sollen', 0, 'k2'), ('Man ___ das Problem ___.', 'vermeiden', '피하다', 'können', 2, 'k2'),
    ('Du ___ ja auch mal ___.', 'fragen', '묻다', 'können', 1, 'k2'), ('Wir ___ einen Tisch ___.', 'reservieren', '예약하다', 'sollen', 3, 'k2'), ('Mit etwas mehr Zeit ___ wir das ___.', 'schaffen', '해내다', 'können', 3, 'k2'),
    ('Die Firma ___ die Kunden früher ___.', 'informieren', '알리다', 'müssen', 2, 'k2'), ('Ihr ___ uns ruhig ___.', 'besuchen', '방문하다', 'können', 4, 'k2'),
    ('Er sagt, dass er gestern lange ___.', 'arbeiten', '일하다', 'müssen', 2, 'npf'), ('Ich bin müde, weil ich so früh ___.', 'aufstehen', '일어나다', 'müssen', 0, 'npf'), ('Es tut mir leid, dass ich nicht ___.', 'kommen', '오다', 'können', 0, 'npf'),
    ('Er ärgert sich, weil er nicht ___.', 'mitkommen', '함께 가다', 'dürfen', 2, 'npf'), ('Schade, dass ihr nicht ___.', 'mitfahren', '함께 타고 가다', 'können', 4, 'npf'), ('Paul ist sauer, weil er so lange ___.', 'warten', '기다리다', 'müssen', 2, 'npf'),
    ('Wir sind froh, dass wir dir ___.', 'helfen', '돕다', 'können', 3, 'npf'),
    ('Ich weiß, dass ich dich ___.', 'anrufen', '전화하다', 'sollen', 0, 'nk2'), ('Lisa meint, dass wir früher ___.', 'losfahren', '출발하다', 'sollen', 3, 'nk2'), ('Ich finde, dass du dich ___.', 'entschuldigen', '사과하다', 'sollen', 1, 'nk2'),
    ('Der Arzt sagt, dass man den Fehler ___.', 'vermeiden', '피하다', 'können', 2, 'nk2'), ('Jetzt weiß ich, dass ich das nicht ___.', 'sagen', '말하다', 'dürfen', 0, 'nk2'),
    ('Ich ___ mein Auto ___.', 'reparieren', '고치다', 'lassen', 0, 'las'), ('Meine Mutter ___ sich die Haare ___.', 'schneiden', '자르다', 'lassen', 2, 'las'), ('Wir ___ die Wohnung ___.', 'renovieren', '수리하다', 'lassen', 3, 'las'),
    ('Er ___ die Kinder länger ___.', 'spielen', '놀다', 'lassen', 2, 'las'), ('Ich ___ mir einen Kaffee ___.', 'bringen', '가져오다', 'lassen', 0, 'las'), ('Die Eltern ___ den Arzt ___.', 'kommen', '오다', 'lassen', 5, 'las'),
    ('Du ___ mich ___.', 'gewinnen', '이기다', 'lassen', 1, 'las'), ('Wir ___ uns den Weg ___.', 'erklären', '설명하다', 'lassen', 3, 'las'), ('Der Chef ___ mich nicht ___.', 'ausreden', '끝까지 말하다', 'lassen', 2, 'las'),
    ('Tom ___ seinen Pass ___.', 'verlängern', '연장하다', 'lassen', 2, 'las'), ('Ihr ___ uns zu lange ___.', 'warten', '기다리다', 'lassen', 4, 'las'),
]


def build_modp():
    out = []
    for text, verb, ko, mod, i, kind in MODP:
        k2 = kind in ('k2', 'nk2')
        F = HAETTE if k2 else HABE
        two = verb + ' ' + mod
        tense = '접속법 II 과거' if k2 else '현재완료'
        if k2:
            what = ('이미 한 일을 두고 하는 말(~하지 말았어야 했는데)' if ' nicht ' in text else '하지 않은 일을 아쉬워하는 말(~할 수 있었는데)' if mod == 'können' else
                    '하지 않은 일을 아쉬워하는 말(~했어야 했는데)') + ': ' + de('hätte')
        else:
            what = ('lassen' if mod == 'lassen' else '화법조동사') + '의 현재완료: ' + de('haben')
        why = [what + ' + 원형 둘 → ' + de(F[i] + ' … ' + two)]
        why.append(('원형과 함께 쓰면 ' if mod == 'lassen' else '다른 동사와 함께 쓰면 ') + '과거분사(' + de(MOD_PP[mod]) + ')를 쓰지 않고 원형 그대로 둬요.')
        ch = [[('sich ' if verb in ('entschuldigen',) else '') + verb, ko], [mod, MOD_KO[mod]], ['', tense]]
        m = {'k': 'modp', 'verb': verb, 'mod': mod, 'i': i, 'kind': kind}
        if kind in ('npf', 'nk2'):
            ans = F[i] + ' ' + two
            why.append('종속절에서도 활용된 동사는 맨 끝이 아니라 원형 둘 앞에 와요 → ' + de('… ' + ans))
            out.append(item('neb', text, [ans], [ans], why, ch=ch, tb=[two + ' · ' + tense, [['주문장', PERS[i] + ' ' + F[i] + ' … ' + two], ['종속절', '… ' + PERS[i] + ' … ' + ans]], 1], m=m))
        else:
            why.append('활용된 동사는 둘째 자리, 원형 둘은 문장 끝에 와요.')
            out.append(two_blank(kind, text, F, i, two, why, ch=ch, tb=pers_table(two + ' · ' + tense, [x + ' … ' + two for x in F], i), m=m))
    return out


# ═════════ B2 · 명사 만들기 (nomb) ═════════
# (문장, 명사, 바탕말, 뜻, 만드는 법 ung · heit · e · stamm · er, 성, 다른 정답)
NOMB = [
    ('Wir müssen bald eine ___ treffen.', 'Entscheidung', 'entscheiden', '결정하다', 'ung', 'f', ''), ('Sie hat viel ___ mit Kindern.', 'Erfahrung', 'erfahren', '겪어서 알다', 'ung', 'f', ''), ('Die ___ beginnt um neun Uhr.', 'Prüfung', 'prüfen', '검사하다', 'ung', 'f', ''),
    ('Wir suchen eine größere ___.', 'Wohnung', 'wohnen', '살다', 'ung', 'f', ''), ('Danke für die ___ zu deiner Party!', 'Einladung', 'einladen', '초대하다', 'ung', 'f', ''), ('Für dieses Problem gibt es eine einfache ___.', 'Lösung', 'lösen', '풀다', 'ung', 'f', ''),
    ('Wir dürfen die ___ nicht verlieren.', 'Hoffnung', 'hoffen', '바라다', 'ung', 'f', ''), ('Die ___ ins Koreanische ist sehr gut.', 'Übersetzung', 'übersetzen', '번역하다', 'ung', 'f', ''), ('Der Zug hat zehn Minuten ___.', 'Verspätung', 'sich verspäten', '늦다', 'ung', 'f', ''),
    ('Was ist deine ___ dazu?', 'Meinung', 'meinen', '생각하다', 'ung', 'f', ''), ('Können wir bitte die ___ bekommen?', 'Rechnung', 'rechnen', '계산하다', 'ung', 'f', ''), ('Das Telefon war eine wichtige ___.', 'Erfindung', 'erfinden', '발명하다', 'ung', 'f', ''),
    ('Ich habe meine ___ gestern abgeschickt.', 'Bewerbung', 'sich bewerben', '지원하다', 'ung', 'f', ''), ('Er macht eine ___ zum Koch.', 'Ausbildung', 'ausbilden', '직업 교육을 하다', 'ung', 'f', ''), ('Deine ___ war sehr gut. Jetzt verstehe ich alles.', 'Erklärung', 'erklären', '설명하다', 'ung', 'f', ''),
    ('Im Plan gibt es eine kleine ___.', 'Änderung', 'ändern', '바꾸다', 'ung', 'f', ''), ('Die ___ war schlecht. Ich habe nichts gehört.', 'Verbindung', 'verbinden', '연결하다', 'ung', 'f', ''), ('Das Foto ist eine schöne ___ an den Urlaub.', 'Erinnerung', 'sich erinnern', '기억하다', 'ung', 'f', ''),
    ('Am Sonntag machen wir eine ___ in den Bergen.', 'Wanderung', 'wandern', '도보 여행을 하다', 'ung', 'f', ''), ('Ihre ___ kommt morgen bei Ihnen an.', 'Bestellung', 'bestellen', '주문하다', 'ung', 'f', ''), ('Vielen Dank für Ihre freundliche ___.', 'Unterstützung', 'unterstützen', '지원하다', 'ung', 'f', ''),
    ('___ ist wichtiger als Geld.', 'Gesundheit', 'gesund', '건강한', 'heit', 'f', ''), ('Wegen einer ___ kann sie nicht arbeiten.', 'Krankheit', 'krank', '아픈', 'heit', 'f', ''), ('Viele Menschen kämpfen für ihre ___.', 'Freiheit', 'frei', '자유로운', 'heit', 'f', ''),
    ('Die Insel ist für ihre ___ bekannt.', 'Schönheit', 'schön', '아름다운', 'heit', 'f', ''), ('Bitte schnallen Sie sich zu Ihrer ___ an.', 'Sicherheit', 'sicher', '안전한', 'heit', 'f', ''), ('Gibt es noch eine andere ___?', 'Möglichkeit', 'möglich', '가능한', 'heit', 'f', ''),
    ('Die größte ___ ist die Aussprache.', 'Schwierigkeit', 'schwierig', '어려운', 'heit', 'f', ''), ('Vielen Dank für Ihre ___!', 'Freundlichkeit', 'freundlich', '친절한', 'heit', 'f', ''), ('In einer Freundschaft ist ___ sehr wichtig.', 'Ehrlichkeit', 'ehrlich', '솔직한', 'heit', 'f', ''),
    ('Im Beruf ist ___ wichtig.', 'Pünktlichkeit', 'pünktlich', '시간을 지키는', 'heit', 'f', ''), ('Gegen ___ hilft frische Luft.', 'Müdigkeit', 'müde', '피곤한', 'heit', 'f', ''), ('Siehst du die ___ zwischen den beiden Brüdern?', 'Ähnlichkeit', 'ähnlich', '비슷한', 'heit', 'f', ''),
    ('Die ___ ist im letzten Jahr gesunken.', 'Arbeitslosigkeit', 'arbeitslos', '일자리가 없는', 'heit', 'f', ''), ('Viele alte Menschen leiden unter ___.', 'Einsamkeit', 'einsam', '외로운', 'heit', 'f', ''), ('In der ___ sieht man schlecht.', 'Dunkelheit', 'dunkel', '어두운', 'heit', 'f', ''),
    ('Die ___ der Kunden ist uns wichtig.', 'Zufriedenheit', 'zufrieden', '만족한', 'heit', 'f', ''),
    ('Welche ___ haben Sie? – 38.', 'Größe', 'groß', '큰', 'e', 'f', ''), ('Das Zimmer hat eine ___ von fünf Metern.', 'Länge', 'lang', '긴', 'e', 'f', ''), ('Der Turm hat eine ___ von 80 Metern.', 'Höhe', 'hoch', '높은', 'e', 'f', ''),
    ('Die Katze liebt die ___.', 'Wärme', 'warm', '따뜻한', 'e', 'f', ''), ('Bei dieser ___ bleiben wir lieber zu Hause.', 'Kälte', 'kalt', '추운', 'e', 'f', ''), ('Gibt es hier in der ___ eine Bank?', 'Nähe', 'nah', '가까운', 'e', 'f', ''),
    ('Der Tisch hat eine ___ von 90 Zentimetern.', 'Breite', 'breit', '넓은', 'e', 'f', ''), ('Geduld ist seine größte ___.', 'Stärke', 'stark', '강한', 'e', 'f', ''), ('Schokolade ist meine ___.', 'Schwäche', 'schwach', '약한', 'e', 'f', ''),
    ('Der See hat eine ___ von 30 Metern.', 'Tiefe', 'tief', '깊은', 'e', 'f', ''), ('Hunde sind für ihre ___ bekannt.', 'Treue', 'treu', '충실한', 'e', 'f', ''),
    ('Der ___ des Konzerts ist um acht Uhr.', 'Beginn', 'beginnen', '시작하다', 'stamm', 'm', ''), ('Am ___ war alles neu für mich.', 'Anfang', 'anfangen', '시작하다', 'stamm', 'm', ''), ('Wir haben heute ___ aus Japan.', 'Besuch', 'besuchen', '방문하다', 'stamm', 'm', ''),
    ('Der ___ nach Rom dauert zwei Stunden.', 'Flug', 'fliegen', '날다', 'stamm', 'm', ''), ('Ich brauche acht Stunden ___.', 'Schlaf', 'schlafen', '자다', 'stamm', 'm', ''), ('Kurz vor dem ___ habe ich noch einen Kaffee getrunken.', 'Abflug', 'abfliegen', '이륙하다', 'stamm', 'm', 'Abfliegen'),
    ('Nach der ___ rufe ich dich gleich an.', 'Ankunft', 'ankommen', '도착하다', 'stamm', 'f', ''), ('Die ___ ist um 7.30 Uhr.', 'Abfahrt', 'abfahren', '출발하다', 'stamm', 'f', ''), ('Danke für deine ___!', 'Hilfe', 'helfen', '돕다', 'stamm', 'f', ''),
    ('Ich warte auf einen wichtigen ___.', 'Anruf', 'anrufen', '전화하다', 'stamm', 'm', ''), ('Der ___ eines Hauses ist eine große Entscheidung.', 'Kauf', 'kaufen', '사다', 'stamm', 'm', ''), ('Der ___ in die neue Wohnung war anstrengend.', 'Umzug', 'umziehen', '이사하다', 'stamm', 'm', ''),
    ('Ich warte noch auf deine ___.', 'Antwort', 'antworten', '대답하다', 'stamm', 'f', ''), ('Haben Sie einen besonderen ___?', 'Wunsch', 'wünschen', '바라다', 'stamm', 'm', ''), ('Das ist ein guter ___.', 'Vorschlag', 'vorschlagen', '제안하다', 'stamm', 'm', ''),
    ('Hier fehlt noch Ihre ___.', 'Unterschrift', 'unterschreiben', '서명하다', 'stamm', 'f', ''), ('Die ___ am Kurs ist kostenlos.', 'Teilnahme', 'teilnehmen', '참가하다', 'stamm', 'f', ''), ('Die ___ mit dem Zug dauert drei Stunden.', 'Fahrt', 'fahren', '타고 가다', 'stamm', 'f', ''),
    ('Der ___ des Passes ist ein großes Problem.', 'Verlust', 'verlieren', '잃다', 'stamm', 'm', ''), ('Beim zweiten ___ hat es geklappt.', 'Versuch', 'versuchen', '시도하다', 'stamm', 'm', ''),
    ('Der ___ im Laden war sehr freundlich.', 'Verkäufer', 'verkaufen', '팔다', 'er', 'm', ''), ('Meine Tante arbeitet als ___.', 'Übersetzerin', 'übersetzen', '번역하다', 'er', 'f', ''), ('Eine Fußballmannschaft hat elf ___.', 'Spieler', 'spielen', '경기하다', 'er', 'p', 'Spielerinnen'),
    ('Der Kurs hat zwölf ___.', 'Teilnehmer', 'teilnehmen', '참가하다', 'er', 'p', 'Teilnehmerinnen|Teilnehmende'), ('Das Museum hat jeden Tag viele ___.', 'Besucher', 'besuchen', '방문하다', 'er', 'p', 'Besucherinnen'), ('Sie arbeitet als ___ an der Universität.', 'Forscherin', 'forschen', '연구하다', 'er', 'f', ''),
    ('Der ___ bekommt tausend Euro.', 'Gewinner', 'gewinnen', '이기다', 'er', 'm', ''), ('Carl Benz gilt als ___ des Autos.', 'Erfinder', 'erfinden', '발명하다', 'er', 'm', ''), ('Er ist ein sehr guter ___.', 'Tänzer', 'tanzen', '춤추다', 'er', 'm', ''),
    ('Der ___ des Autos wurde leicht verletzt.', 'Fahrer', 'fahren', '운전하다', 'er', 'm', ''), ('Unser ___ hat die Miete erhöht.', 'Vermieter', 'vermieten', '세놓다', 'er', 'm', ''), ('Der ___ dieses Romans lebt in Berlin.', 'Verfasser', 'verfassen', '짓다 · 쓰다', 'er', 'm', ''),
]


def build_nomb():
    out = []
    for text, w, base, ko, kind, g, alt in NOMB:
        b = base.replace('sich ', '')
        full = {'m': 'der ', 'f': 'die ', 'p': 'die '}[g] + w
        um = sum(c in 'äöüÄÖÜ' for c in w) > sum(c in 'äöüÄÖÜ' for c in b)
        if kind == 'ung':
            why = ['동사 어간 + -ung → ' + de(full), '-ung으로 끝나는 명사는 늘 여성이에요.']
            if base != b:
                why.append('재귀동사의 sich는 명사에서 빠져요.')
        elif kind == 'heit':
            r = ('-los 뒤에는 -igkeit' if b.endswith('los') else 'müde → Müdigkeit처럼 -igkeit를 붙이는 말도 있어요' if b == 'müde' else
                 '-ig · -lich · -bar · -sam 뒤에는 -keit' if w.endswith('keit') else '형용사 + -heit')
            why = [r + ' → ' + de(full), '-heit · -keit로 끝나는 명사는 늘 여성이에요.']
        elif kind == 'e':
            why = ['형용사 + -e' + (', a · o · u에는 움라우트' if um else '') + ' → ' + de(full), '형용사에 -e를 붙여 만든 명사는 여성이에요.']
            if b == 'hoch':
                why.append('hoch는 어미 앞에서 hoh-가 돼요 → ' + de('Höhe') + '.')
        elif kind == 'stamm':
            why = ['동사 어간으로 만든 명사 → ' + de(full) + '. 모음이나 끝이 바뀌는 말은 통째로 외워요.',
                   '이렇게 만든 명사는 대부분 남성이에요.' if g == 'm' else '대부분 남성이지만 이 명사는 여성이에요. 성까지 함께 외워요.']
        else:
            why = ['동사 어간 + -er = ~하는 사람' + (' (움라우트가 붙기도 해요)' if um else '') + ' → ' + de(('der ' if g != 'p' else 'die ') + (w[:-2] if g == 'f' else w)),
                   '여성은 -erin → ' + de(full) if g == 'f' else '-er로 끝나는 명사는 복수도 같은 꼴이에요 → ' + de(full) if g == 'p' else '-er로 끝나는 사람 명사는 남성이고, 여성은 -erin이에요.']
        al = [w] + (alt.split('|') if alt else [])
        ch = [[base, ko], ['', {'er': '~하는 사람' + (' · 여자' if g == 'f' else ' · 복수' if g == 'p' else '')}.get(kind, '명사로')]]
        out.append(item(kind, text, [w], al, why, ch=ch, m={'k': 'nomb', 'n': w, 'base': b, 'kind': kind, 'g': g}))
    return out


# ═════════ C1 · 화법조동사 바꿔 쓰기 (modx) ═════════
MODX = [   # (바꾸기 전, 바꾼 문장, 빈칸에 들어갈 말, 바꿔 쓸 표현, 뜻, 칸)
    ('Er kann das Problem allein lösen.', 'Er ___, das Problem allein ___.', ['ist in der Lage', 'zu lösen'], 'in der Lage sein', '~할 능력이 있다', 'können'),
    ('Ich kann heute nicht an der Sitzung teilnehmen.', 'Ich ___, heute an der Sitzung ___.', ['bin nicht in der Lage', 'teilzunehmen'], 'nicht in der Lage sein', '~할 능력이 없다', 'können'),
    ('Sie konnte nicht ruhig bleiben.', 'Sie ___, ruhig ___.', ['war nicht imstande', 'zu bleiben'], 'nicht imstande sein', '~하지 못하다', 'können'),
    ('Er kann sich nicht konzentrieren.', 'Er ___, sich ___.', ['ist nicht fähig', 'zu konzentrieren'], 'nicht fähig sein', '~할 능력이 없다', 'können'),
    ('Wir können im Ausland studieren.', 'Wir ___, im Ausland ___.', ['haben die Möglichkeit', 'zu studieren'], 'die Möglichkeit haben', '~할 기회가 있다', 'können'),
    ('Die Schüler konnten mit dem Autor sprechen.', 'Die Schüler ___, mit dem Autor ___.', ['hatten die Gelegenheit', 'zu sprechen'], 'die Gelegenheit haben', '~할 기회가 있다', 'können'),
    ('Man kann die Karten online kaufen.', '___, die Karten online ___.', ['es ist möglich', 'zu kaufen'], 'es ist möglich', '~할 수 있다', 'können'),
    ('Man kann hier nicht parken.', '___, hier ___.', ['es ist nicht möglich', 'zu parken'], 'es ist nicht möglich', '~할 수 없다', 'können'),
    ('Von hier kann man das Meer sehen.', 'Von hier ___ das Meer ___.', ['ist', 'zu sehen'], 'sein + zu + 원형', '~될 수 있다', 'können'),
    ('Lena kann gut mit Kindern umgehen.', 'Lena ___, gut mit Kindern ___.', ['versteht es', 'umzugehen'], 'es verstehen', '~할 줄 알다', 'können'),
    ('Mieter müssen die Miete pünktlich zahlen.', 'Mieter ___, die Miete pünktlich ___.', ['sind verpflichtet', 'zu zahlen'], 'verpflichtet sein', '~할 의무가 있다', 'müssen'),
    ('Alle Teilnehmer müssen sich vorher anmelden.', 'Alle Teilnehmer ___, sich vorher ___.', ['sind verpflichtet', 'anzumelden'], 'verpflichtet sein', '~할 의무가 있다', 'müssen'),
    ('Die Firma musste viele Mitarbeiter entlassen.', 'Die Firma ___, viele Mitarbeiter ___.', ['war gezwungen', 'zu entlassen'], 'gezwungen sein', '어쩔 수 없이 ~하다', 'müssen'),
    ('Wegen des Streiks mussten wir zu Fuß gehen.', 'Wegen des Streiks ___ wir ___, zu Fuß ___.', ['waren', 'gezwungen', 'zu gehen'], 'gezwungen sein', '어쩔 수 없이 ~하다', 'müssen'),
    ('Man muss einen Ausweis vorlegen.', '___, einen Ausweis ___.', ['es ist erforderlich', 'vorzulegen'], 'es ist erforderlich', '~할 필요가 있다', 'müssen'),
    ('Man muss rechtzeitig buchen.', '___, rechtzeitig ___.', ['es ist notwendig', 'zu buchen'], 'es ist notwendig', '~할 필요가 있다', 'müssen'),
    ('Sie müssen das Formular vollständig ausfüllen.', 'Sie ___ das Formular vollständig ___.', ['haben', 'auszufüllen'], 'haben + zu + 원형', '~해야 하다', 'müssen'),
    ('Ich muss heute noch viel erledigen.', 'Ich ___ heute noch viel ___.', ['habe', 'zu erledigen'], 'haben + zu + 원형', '~해야 하다', 'müssen'),
    ('Man muss das Gerät regelmäßig reinigen.', 'Das Gerät ___ regelmäßig ___.', ['ist', 'zu reinigen'], 'sein + zu + 원형', '~되어야 하다', 'müssen'),
    ('Du musst nicht auf mich warten.', 'Du ___ nicht auf mich ___.', ['brauchst', 'zu warten'], 'nicht brauchen + zu', '~할 필요가 없다', 'müssen'),
    ('Ihr müsst euch keine Sorgen machen.', 'Ihr ___ euch keine Sorgen ___.', ['braucht', 'zu machen'], 'nicht brauchen + zu', '~할 필요가 없다', 'müssen'),
    ('Mir war kalt, aber ich musste warten.', 'Mir war kalt, aber mir ___, als ___.', ['blieb nichts anderes übrig', 'zu warten'], 'es bleibt … nichts anderes übrig', '~할 수밖에 없다', 'müssen'),
    ('Hier darf man Hunde mitbringen.', 'Hier ___, Hunde ___.', ['ist es gestattet', 'mitzubringen'], 'es ist gestattet', '~해도 되다', 'dürfen'),
    ('Während der Prüfung darf man ein Wörterbuch benutzen.', 'Während der Prüfung ___, ein Wörterbuch ___.', ['ist es erlaubt', 'zu benutzen'], 'es ist erlaubt', '~해도 되다', 'dürfen'),
    ('Der Mitarbeiter darf heute früher gehen.', 'Der Mitarbeiter ___, heute früher ___.', ['hat die Erlaubnis', 'zu gehen'], 'die Erlaubnis haben', '~할 허락을 받다', 'dürfen'),
    ('Der Kunde darf den Vertrag kündigen.', 'Der Kunde ___, den Vertrag ___.', ['ist berechtigt', 'zu kündigen'], 'berechtigt sein', '~할 권리가 있다', 'dürfen'),
    ('Jeder darf seine Meinung sagen.', 'Jeder ___, seine Meinung ___.', ['hat das Recht', 'zu sagen'], 'das Recht haben', '~할 권리가 있다', 'dürfen'),
    ('Man darf den Rasen nicht betreten.', '___, den Rasen ___.', ['es ist untersagt', 'zu betreten'], 'es ist untersagt', '~하면 안 되다', 'dürfen'),
    ('Im Krankenhaus darf man nicht laut sprechen.', 'Im Krankenhaus ___, laut ___.', ['ist es verboten', 'zu sprechen'], 'es ist verboten', '~하면 안 되다', 'dürfen'),
    ('Nur Ärzte dürfen dieses Medikament verschreiben.', 'Nur Ärzte ___, dieses Medikament ___.', ['sind berechtigt', 'zu verschreiben'], 'berechtigt sein', '~할 권리가 있다', 'dürfen'),
    ('Die Teilnehmer sollen pünktlich erscheinen.', 'Die Teilnehmer ___, pünktlich ___.', ['werden gebeten', 'zu erscheinen'], 'gebeten werden', '~하라는 부탁을 받다', 'sollen'),
    ('Die Fahrgäste sollen hier aussteigen.', 'Die Fahrgäste ___, hier ___.', ['werden gebeten', 'auszusteigen'], 'gebeten werden', '~하라는 부탁을 받다', 'sollen'),
    ('Die Mieter sollen die Fenster schließen.', 'Die Mieter ___, die Fenster ___.', ['sind aufgefordert', 'zu schließen'], 'aufgefordert sein', '~하라는 요구를 받다', 'sollen'),
    ('Er soll den Bericht bis Montag schreiben.', 'Er ___, den Bericht bis Montag ___.', ['hat den Auftrag', 'zu schreiben'], 'den Auftrag haben', '~하라는 지시를 받다', 'sollen'),
    ('Wir sollen den Plan noch einmal überarbeiten.', 'Wir ___, den Plan noch einmal ___.', ['haben den Auftrag', 'zu überarbeiten'], 'den Auftrag haben', '~하라는 지시를 받다', 'sollen'),
    ('Man sollte früh buchen.', '___, früh ___.', ['es ist ratsam', 'zu buchen'], 'es ist ratsam', '~하는 편이 좋다', 'sollen'),
    ('Man sollte vorher anrufen.', '___, vorher ___.', ['es ist empfehlenswert', 'anzurufen'], 'es ist empfehlenswert', '~하는 편이 좋다', 'sollen'),
    ('Die Stadt will eine neue Schule bauen.', 'Die Stadt ___, eine neue Schule ___.', ['beabsichtigt', 'zu bauen'], 'beabsichtigen', '~할 생각이다', 'wollen'),
    ('Wir wollen im Sommer umziehen.', 'Wir ___, im Sommer ___.', ['haben vor', 'umzuziehen'], 'vorhaben', '~할 계획이다', 'wollen'),
    ('Die Firma will neue Mitarbeiter einstellen.', 'Die Firma ___, neue Mitarbeiter ___.', ['hat die Absicht', 'einzustellen'], 'die Absicht haben', '~할 뜻이 있다', 'wollen'),
    ('Er will sein Studium auf jeden Fall abschließen.', 'Er ___, sein Studium ___.', ['ist entschlossen', 'abzuschließen'], 'entschlossen sein', '~하기로 마음먹다', 'wollen'),
    ('Sie wollte uns beim Umzug helfen.', 'Sie ___, uns beim Umzug ___.', ['war bereit', 'zu helfen'], 'bereit sein', '기꺼이 ~하려고 하다', 'wollen'),
    ('Mia möchte Ärztin werden.', 'Mia ___, Ärztin ___.', ['hat den Wunsch', 'zu werden'], 'den Wunsch haben', '~하기를 바라다', 'wollen'),
    ('Die Regierung will die Steuern senken.', 'Die Regierung ___, die Steuern ___.', ['plant', 'zu senken'], 'planen', '~할 계획이다', 'wollen'),
    ('Er wollte nicht mit uns sprechen.', 'Er ___, mit uns ___.', ['weigerte sich', 'zu sprechen'], 'sich weigern', '~하지 않겠다고 버티다', 'wollen'),
]
MODX_FORM = re.compile(r'\b(kann|können|konnte|konnten|muss|musst|müsst|müssen|musste|mussten|darf|dürfen|soll|sollen|sollte|will|wollen|wollte|möchte)\b')


def build_modx():
    out = []
    for src, text, fills, expr, ko, cell in MODX:
        zu = fills[-1]
        f = MODX_FORM.search(src).group(1)
        neg = expr.startswith('nicht ') or expr in ('es ist untersagt', 'es ist verboten', 'sich weigern', 'es ist nicht möglich')
        why = [de(f + (' … nicht' if neg else '')) + ' = ' + (de(expr) if '원형' not in expr else expr) + ' (' + ko + ')',
               '시제와 주어는 앞의 동사로 나타내요 → ' + de(' … '.join(fills[:-1])),
               ('뒤에는 zu 부정형. 분리동사는 접두어 + zu + 동사를 한 낱말로 → ' if ' ' not in zu else '뒤에는 zu 부정형 → ') + de(zu)]
        f2 = fill_in(text, fills)
        out.append(mk(cell, blanks(text), f2, [' '.join(fills)], why, src=src, ch=[[expr if '원형' not in expr else '', ko if '원형' not in expr else expr + ' (' + ko + ')']],
                      m={'k': 'modx', 'expr': expr, 'fills': fills, 'form': f}))
    return out


# ═════════ C1 · 2격의 격식 표현 (genx) ═════════
GENX = [   # (문장, 명사구, 2격과 쓰는 말, 뜻, 칸 v 동사 · a 형용사 · p 전치사 · r 관용 표현)
    ('Diese Entscheidung bedarf ___ aller Beteiligten.', 'd- Zustimmung', 'bedürfen', '~을 필요로 하다', 'v'), ('Das Projekt bedarf ___.', 'ein- sorgfältig Planung', 'bedürfen', '~을 필요로 하다', 'v'),
    ('Die Stadt gedenkt heute ___ des Krieges.', 'd- Opfer:p', 'gedenken', '~을 추모하다', 'v'), ('Der Redner bediente sich ___.', 'ein- einfach Sprache', 'sich bedienen', '~을 수단으로 쓰다', 'v'),
    ('Drei Mitglieder enthielten sich ___.', 'd- Stimme', 'sich enthalten', '~을 삼가다(기권하다)', 'v'), ('Das Museum erfreut sich ___.', '- groß Beliebtheit', 'sich erfreuen', '~을 누리다', 'v'),
    ('Der Verein nimmt sich ___ an.', '- krank Tier:p', 'sich annehmen', '~을 맡아 돌보다', 'v'), ('Die Stadt rühmt sich ___.', 'ihr- lang Geschichte', 'sich rühmen', '~을 자랑하다', 'v'),
    ('Man beschuldigt ihn ___.', 'd- Diebstahl', 'jemanden beschuldigen', '~의 혐의를 씌우다', 'v'), ('Er wurde ___ angeklagt.', 'd- Betrug', 'jemanden anklagen', '~으로 기소하다', 'v'),
    ('Die Polizei verdächtigt ihn ___.', 'd- Einbruch', 'jemanden verdächtigen', '~의 혐의를 두다', 'v'), ('Der Minister wurde ___ enthoben.', 'sein- Amt', 'jemanden entheben', '~에서 물러나게 하다', 'v'),
    ('Der Lärm beraubte uns ___.', 'd- Schlaf', 'jemanden berauben', '~을 빼앗다', 'v'), ('Die Situation entbehrt nicht ___.', 'ein- gewiss Komik', 'entbehren', '~이 없다', 'v'),
    ('Er schämt sich ___.', 'sein- Vergangenheit', 'sich schämen', '~을 부끄러워하다', 'v'),
    ('Ich bin mir ___ bewusst.', 'd- Gefahr', 'sich bewusst sein', '~을 의식하다', 'a'), ('Bist du dir ___ bewusst?', 'd- Folge:p', 'sich bewusst sein', '~을 의식하다', 'a'),
    ('Als Eltern sind wir uns ___ bewusst.', 'unser- Verantwortung', 'sich bewusst sein', '~을 의식하다', 'a'), ('Sie ist sich ___ sicher.', 'ihr- Erfolg', 'sich sicher sein', '~을 확신하다', 'a'),
    ('Er war sich ___ gewiss.', 'sein- Sache', 'sich gewiss sein', '~을 확신하다', 'a'), ('Dieser Film ist ___ würdig.', 'ein- Preis', 'würdig sein', '~을 받을 만하다', 'a'),
    ('Der Angeklagte ist ___ schuldig.', 'd- Betrug', 'schuldig sein', '~의 죄가 있다', 'a'), ('Sie ist ___ mächtig.', 'd- deutsch Sprache', 'mächtig sein', '~을 다룰 줄 알다', 'a'),
    ('Ich bin ___ müde.', 'd- Warten', 'müde sein', '~에 지치다', 'a'), ('Wir waren ___ überdrüssig.', 'd- ständig Diskussion:p', 'überdrüssig sein', '~에 질리다', 'a'),
    ('Inmitten ___ liegt ein großer Park.', 'd- Stadt', 'inmitten', '~ 한가운데에', 'p'), ('Ungeachtet ___ fuhr er weiter.', 'all- Warnung:p', 'ungeachtet', '~에도 불구하고', 'p'),
    ('Das Hotel liegt unweit ___.', 'd- Bahnhof', 'unweit', '~에서 멀지 않은 곳에', 'p'), ('Die Reform geht zulasten ___.', 'd- Rentner:p', 'zulasten', '~에게 부담이 되게', 'p'),
    ('Er verzichtete zugunsten ___ auf das Haus.', 'sein- Schwester', 'zugunsten', '~을 위해', 'p'), ('Um ___ willen gab sie nach.', 'd- Frieden', 'um … willen', '~을 위해서', 'p'),
    ('Kraft ___ darf er das entscheiden.', 'sein- Amt', 'kraft', '~의 권한으로', 'p'), ('Mangels ___ wurde er freigesprochen.', '- eindeutig Beweis:p', 'mangels', '~이 없어서', 'p'),
    ('Seitens ___ gab es keine Antwort.', 'd- Firma', 'seitens', '~ 쪽에서', 'p'), ('Der Preis beträgt 200 Euro zuzüglich ___.', 'd- Versandkosten', 'zuzüglich', '~을 더해', 'p'),
    ('Vorbehaltlich ___ beginnt der Bau im Mai.', 'd- Genehmigung', 'vorbehaltlich', '~을 조건으로', 'p'), ('Binnen ___ müssen Sie antworten.', 'ein- Woche', 'binnen', '~ 이내에', 'p'),
    ('___ halber schicke ich Ihnen eine Kopie.', 'd- Ordnung', '… halber', '~을 위해', 'p'),
    ('___ ist das die beste Lösung.', 'mein- Erachten', '', '내 생각에는', 'r'), ('___ ist das Büro heute geschlossen.', 'mein- Wissen', '', '내가 알기로는', 'r'),
    ('Ich bin ___, dass wir warten sollten.', 'd- Meinung', '', '~라는 의견이다', 'r'), ('Ich bin ___, dass er recht hat.', 'd- Überzeugung', '', '~라고 확신하다', 'r'),
    ('In diesem Punkt bin ich ___.', '- ander Ansicht', '', '생각이 다르다', 'r'), ('Heute ist er ___.', '- gut Laune', '', '기분이 좋다', 'r'), ('Trotz allem ist sie ___.', '- gut Ding:p', '', '밝고 희망에 차 있다', 'r'),
    ('___ sagte sie die Reise ab.', '- schwer Herz', '', '무거운 마음으로', 'r'), ('___ werde ich nach Korea zurückkehren.', 'ein- Tag', '', '언젠가 · 어느 날', 'r'), ('___ stand er plötzlich vor meiner Tür.', 'ein- Abend', '', '어느 저녁', 'r'),
    ('___ hatte sie recht.', '- letzt Ende', '', '결국', 'r'), ('Glaubst du das ___?', '- all Ernst', '', '진심으로 · 정말로', 'r'), ('___ verließ sie den Saal.', '- erhoben Haupt', '', '당당하게', 'r'),
    ('Wir mussten ___ wieder nach Hause gehen.', '- unverrichtet Ding:p', '', '아무 성과 없이', 'r'), ('___ sehen Sie das Rathaus.', '- link Hand', '', '왼쪽에', 'r'),
]
GENX_R = {'Tag': ['eines Tages'], 'Ding': None}   # 관용 표현에서 한 꼴만 쓰는 말(eines Tags ✕)


def build_genx():
    out = []
    for text, sp, head, ko, cell in GENX:
        forms, g, w, num, dk = np_form(sp, 'G')
        if cell == 'r' and GENX_R.get(w):
            forms = GENX_R[w]
        base = first(np_form(sp, 'N')[0][0])
        ans = forms[0]
        adj = len(sp.split(' ')) == 3
        why = [de(head) + '(' + ko + ') + 2격' if head else '전치사 없이 2격만으로 쓰는 관용 표현이에요: ' + de(ans) + '(' + ko + ')']
        why.append('1격 ' + de(base) + ' → ' + GK[g] + ' · 2격 → ' + de(ans) + (' (' + de(forms[1]) + '도 맞아요)' if len(forms) > 1 else ''))
        if adj:
            why.append('형용사는 ' + DECL_KO[dk] + ' → ' + de('-' + DECL[dk]['G'][GI[g]]) +
                       ('. 명사의 -(e)s에서 2격을 알 수 있어서 -er · -es가 아니라 -en이에요.' if dk == 's' and g in 'mn' else ''))
        if cell == 'a' and head.startswith('sich'):
            why.append('이 표현의 sich는 3격이에요(mir · dir · uns …).')
        ch = [[base, ''], [head, ko]] if head else [[base, ko]]
        out.append(item(cell, text, [ans], forms, why, ch=ch, tb=None if cell == 'r' else [base, [[CK[k], first(np_form(sp, k)[0][0])] for k in C4], 1],
                        m={'k': 'genx', 'sp': sp, 'head': head, 'g': g, 'n': w, 'num': num, 'cell': cell}))
    return out


# ═════════ C1 · 분사구문 (psatz) ═════════
PSATZ = [   # (종속절로 쓴 문장, 분사구문, 동사, 뜻, 분사, 종류 II · I)
    ('Nachdem er in Berlin angekommen war, rief er seine Eltern an.', 'In Berlin ___, rief er seine Eltern an.', 'ankommen', '도착하다', 'angekommen', 'II'),
    ('Weil sie von der langen Reise erschöpft war, ging sie früh schlafen.', 'Von der langen Reise ___, ging sie früh schlafen.', 'erschöpfen', '지치게 하다', 'erschöpft', 'II'),
    ('Weil ihn der Lärm störte, schloss er das Fenster.', 'Vom Lärm ___, schloss er das Fenster.', 'stören', '방해하다', 'gestört', 'II'),
    ('Nachdem sie nach Hause zurückgekehrt war, legte sie sich sofort hin.', 'Nach Hause ___, legte sie sich sofort hin.', 'zurückkehren', '돌아오다', 'zurückgekehrt', 'II'),
    ('Obwohl ihn alle gewarnt hatten, fuhr er los.', 'Von allen ___, fuhr er trotzdem los.', 'warnen', '경고하다', 'gewarnt', 'II'),
    ('Weil sie von der Idee begeistert war, sagte sie sofort zu.', 'Von der Idee ___, sagte sie sofort zu.', 'begeistern', '열광하게 하다', 'begeistert', 'II'),
    ('Weil er schlecht vorbereitet war, fiel er durch die Prüfung.', 'Schlecht ___, fiel er durch die Prüfung.', 'vorbereiten', '준비하다', 'vorbereitet', 'II'),
    ('Weil sie in München aufgewachsen ist, kennt sie die Stadt gut.', 'In München ___, kennt sie die Stadt gut.', 'aufwachsen', '자라다', 'aufgewachsen', 'II'),
    ('Weil er in eine Decke gehüllt war, fror er nicht.', 'In eine Decke ___, fror er nicht.', 'hüllen', '감싸다', 'gehüllt', 'II'),
    ('Weil ihre Freunde sie unterstützten, gab sie nicht auf.', 'Von ihren Freunden ___, gab sie nicht auf.', 'unterstützen', '지원하다', 'unterstützt', 'II'),
    ('Der Film, der 1960 gedreht wurde, gilt heute als Klassiker.', '1960 ___, gilt der Film heute als Klassiker.', 'drehen', '(영화를) 찍다', 'gedreht', 'II'),
    ('Weil ihn der Regen überraschte, suchte er Schutz unter einem Baum.', 'Vom Regen ___, suchte er Schutz unter einem Baum.', 'überraschen', '놀라게 하다', 'überrascht', 'II'),
    ('Weil das Haus im 18. Jahrhundert gebaut wurde, steht es unter Denkmalschutz.', 'Im 18. Jahrhundert ___, steht das Haus unter Denkmalschutz.', 'bauen', '짓다', 'gebaut', 'II'),
    ('Nachdem das Buch in zehn Sprachen übersetzt worden war, wurde es ein Welterfolg.', 'In zehn Sprachen ___, wurde das Buch ein Welterfolg.', 'übersetzen', '번역하다', 'übersetzt', 'II'),
    ('Weil er von der Polizei verfolgt wurde, versteckte sich der Dieb im Wald.', 'Von der Polizei ___, versteckte sich der Dieb im Wald.', 'verfolgen', '뒤쫓다', 'verfolgt', 'II'),
    ('Während er laut sang, ging er durch die Straße.', 'Laut ___, ging er durch die Straße.', 'singen', '노래하다', 'singend', 'I'),
    ('Während sie am Fenster stand, winkte sie uns zu.', 'Am Fenster ___, winkte sie uns zu.', 'stehen', '서 있다', 'stehend', 'I'),
    ('Während sie auf den Bus wartete, las sie ein Buch.', 'Auf den Bus ___, las sie ein Buch.', 'warten', '기다리다', 'wartend', 'I'),
    ('Er kam ins Zimmer und lachte dabei laut.', 'Laut ___, kam er ins Zimmer.', 'lachen', '웃다', 'lachend', 'I'),
    ('Weil sie auf besseres Wetter hofften, blieben sie noch einen Tag.', 'Auf besseres Wetter ___, blieben sie noch einen Tag.', 'hoffen', '바라다', 'hoffend', 'I'),
    ('Das Kind lief zu seiner Mutter und weinte dabei.', '___ lief das Kind zu seiner Mutter.', 'weinen', '울다', 'weinend', 'I'),
    ('Er verließ den Raum und schüttelte dabei den Kopf.', 'Den Kopf ___, verließ er den Raum.', 'schütteln', '흔들다', 'schüttelnd', 'I'),
    ('Während sie nach den richtigen Worten suchte, schwieg sie einen Moment.', 'Nach den richtigen Worten ___, schwieg sie einen Moment.', 'suchen', '찾다', 'suchend', 'I'),
    ('Während er im Zug saß, schrieb er eine E-Mail.', 'Im Zug ___, schrieb er eine E-Mail.', 'sitzen', '앉아 있다', 'sitzend', 'I'),
    ('Er beantwortete alle Fragen und lächelte dabei freundlich.', 'Freundlich ___, beantwortete er alle Fragen.', 'lächeln', '미소 짓다', 'lächelnd', 'I'),
    ('Während er vor Kälte zitterte, wartete er auf den Bus.', 'Vor Kälte ___, wartete er auf den Bus.', 'zittern', '떨다', 'zitternd', 'I'),
    ('Während sie ein Lied pfiff, räumte sie die Küche auf.', 'Ein Lied ___, räumte sie die Küche auf.', 'pfeifen', '휘파람을 불다', 'pfeifend', 'I'),
]
PSATZ_F = [   # 굳은 표현: (문장, 동사, 분사, 표현, 뜻)
    ('Ehrlich ___ habe ich heute keine Lust.', 'sagen', 'gesagt', 'ehrlich gesagt', '솔직히 말하면'), ('Genau ___ ist das nicht richtig.', 'nehmen', 'genommen', 'genau genommen', '엄밀히 말하면'),
    ('Streng ___ ist das nicht erlaubt.', 'nehmen', 'genommen', 'streng genommen', '엄격히 말하면'), ('___ mit dem Vorjahr sind die Zahlen gestiegen.', 'vergleichen', 'verglichen', 'verglichen mit', '~과 비교하면'),
    ('___ von einigen Fehlern ist der Text gut.', 'absehen', 'abgesehen', 'abgesehen von', '~을 빼면'), ('___ davon, dass es teuer ist, gefällt mir das Auto.', 'absehen', 'abgesehen', 'abgesehen davon, dass …', '~라는 점을 빼면'),
    ('___ von diesen Daten lässt sich viel erklären.', 'ausgehen', 'ausgehend', 'ausgehend von', '~을 바탕으로 보면'), ('Wie ___ kam er zu spät.', 'erwarten', 'erwartet', 'wie erwartet', '예상대로'),
    ('Kurz ___: Wir brauchen mehr Zeit.', 'sagen', 'gesagt', 'kurz gesagt', '한마디로 말하면'), ('Grob ___ kostet das 500 Euro.', 'schätzen', 'geschätzt', 'grob geschätzt', '어림잡아'),
    ('So ___ hast du recht.', 'sehen', 'gesehen', 'so gesehen', '그렇게 보면'), ('Anders ___: Es lohnt sich nicht.', 'ausdrücken', 'ausgedrückt', 'anders ausgedrückt', '달리 말하면'),
    ('Wie ___ treffen wir uns um acht.', 'besprechen', 'besprochen', 'wie besprochen', '이야기한 대로'), ('Das Paket kommt wie ___ am Montag.', 'vereinbaren', 'vereinbart', 'wie vereinbart', '약속한 대로'),
    ('Auf lange Sicht ___ lohnt sich das.', 'sehen', 'gesehen', 'auf lange Sicht gesehen', '길게 보면'), ('Rein rechtlich ___ hat er recht.', 'betrachten', 'betrachtet', 'rein rechtlich betrachtet', '법으로만 보면'),
    ('___, dass alles klappt, sind wir um acht da.', 'voraussetzen', 'vorausgesetzt', 'vorausgesetzt, dass …', '~라는 조건이라면'),
]


def build_psatz():
    out = []
    for src, text, verb, ko, p, kind in PSATZ:
        why = [('주문장보다 먼저 끝난 일이나 상태(…된) → 과거분사 → ' if kind == 'II' else '주문장과 같은 때 하고 있는 일 → 현재분사: 원형 + -d → ') + de(p),
               '두 문장의 주어가 같아서 하나를 분사로 줄일 수 있어요. 주어와 접속사는 빠져요.',
               '분사구문에서 분사는 맨 끝에 오고 어미가 붙지 않아요.' if not text.startswith('___') else '분사구문의 분사에는 어미가 붙지 않아요.']
        out.append(item(kind, text, [p], [p], why, src=src, ch=[[verb, ko]], m={'k': 'psatz', 'verb': verb, 'kind': kind, 'p': p}))
    for text, verb, p, phrase, ko in PSATZ_F:
        why = ['굳은 표현이에요 → ' + de(phrase) + '(' + ko + ')', ('현재분사: 원형 + -d → ' if p == verb + 'd' else '과거분사 → ') + de(p) + '. 어미는 붙지 않아요.']
        out.append(item('fix', text, [p], [p], why, ch=[[verb, ko]], m={'k': 'psatz', 'verb': verb, 'kind': 'fix', 'p': p, 'phrase': phrase}))
    return out


BUILD = {'gpr': build_gpr, 'part': build_part, 'k1': build_k1, 'vermut': build_vermut,
         'appos': build_appos, 'nom': build_nom, 'pattr': build_pattr, 'passx': build_passx,
         'modp': build_modp, 'nomb': build_nomb, 'modx': build_modx, 'genx': build_genx, 'psatz': build_psatz}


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
