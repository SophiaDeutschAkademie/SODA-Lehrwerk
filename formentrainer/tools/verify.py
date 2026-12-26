#!/usr/bin/env python3
"""Formentrainer 문항 검사

tools/dump.js 가 만든 문항(JSON)을 엔진(assets/engine.js)과 따로 만든 표로 다시 채점합니다.
  · 관사 · 대명사 · 형용사 어미: 이 파일의 표로 정답을 다시 계산하고, 문장 속 명사 형태와 격을 지배하는 말(전치사 · 동사)도 확인
  · 동사: UniMorph 독일어 사전(Wiktionary)의 형태와 대조(사전에 없는 낱말은 아래 HAND 표)
  · 엔진의 답 확인: 정답은 맞고 다른 보기 · 다른 인칭 형태는 틀리는지(dump.js가 적어 둔 결과)
  · 미리 만든 문항(tools/a1b1.py · b2c1.py): 두 파일의 검사용 정보(무슨 동사 · 명사 · 격인지)만 빌려 와서, 답은 이 파일의 표와 사전으로 다시 계산
    (복수형 · 서수 · 비교급 · 분리동사 · 완료 · 2격 꼴 · 분사 · 접속법 I과 대체형 · 화법조동사 · 수동 대체 · 명사구의 관사와 어미, 격을 정하는 말, 주어와 수)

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
  losfahren wegfahren rennen springen spazieren gehen verschwinden steigen sinken schmelzen einbrechen
  weggehen fliehen landen verblühen verschimmeln aufwachsen zurückkehren'''.split())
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
    'verblühen': {'pp': 'verblüht'}, 'verschimmeln': {'pp': 'verschimmelt'}, 'mitfahren': {'pp': 'mitgefahren'},
}
WEAK_HAND = {'arbeiten', 'grüßen', 'freuen', 'abschicken'}   # 손 표의 약변화 동사: 접속법 II = 과거형


# ───── B2 · C1 ─────
G_PREP = set('''aufgrund infolge innerhalb außerhalb statt anstatt während bezüglich mithilfe trotz wegen angesichts anlässlich
  anstelle hinsichtlich anhand mittels oberhalb unterhalb jenseits inklusive'''.split())
# 늘 같은 격과 쓰는 전치사 · 줄여 쓴 꼴(praep · wechsel · plural)
P_A, P_D = set('durch für gegen ohne um'.split()), set('aus mit nach seit von gegenüber außer zu bei'.split())
KURZ = {'zum': ('zu', 'dem'), 'zur': ('zu', 'der'), 'beim': ('bei', 'dem'), 'vom': ('von', 'dem'), 'im': ('in', 'dem'), 'ins': ('in', 'das'), 'am': ('an', 'dem'), 'ans': ('an', 'das')}
# 자리를 말하는 동사(3격)와 방향을 말하는 동사(4격)의 꼴 — 3 · 4격 전치사(wechsel)
WO_V = re.compile(r'\b(liegt|hängt|schläft|steht|stehe|warten|wartet|gibt|sind|ist|war|waren|sitzt|sitzen|spielen|lese|treffen|Urlaub)\b')
WOHIN_V = re.compile(r'\b([Ll]eg|lege|hänge|[Ss]tell|stelle|stellt|gehen|geht|gehe|[Gg]eh|[Ss]etz|[Ss]etzen|fahren|rollt|springt|fliegen|[Kk]ommst|muss)\b')
# 동사 · 형용사 · 명사 + 전치사의 격(dawo · adjp): 뒤집어 확인하려고 a1b1.py 와 따로 적음
VP_A = set('''warten auf|sich freuen auf|denken an|sprechen über|sich ärgern über|sich interessieren für|sich erinnern an|sich kümmern um|antworten auf|sich gewöhnen an
danken für|nachdenken über|es geht um|brauchen für|bitten um|lachen über|aufpassen auf|stolz auf|sich Sorgen machen um|ein Geschenk für|sich verlieben in
verantwortlich für|froh über|gewöhnt an|gespannt auf|böse auf|neidisch auf|verliebt in|bekannt für|dankbar für|traurig über|geeignet für|angewiesen auf|Lust auf|Antwort auf|Grund für
Informationen über|Einfluss auf|Hoffnung auf|Beispiel für|Gründe für|Freude über'''.replace('\n', '|').split('|'))
VP_D = set('''träumen von|teilnehmen an|aufhören mit|anfangen mit|halten von|Angst haben vor|zufrieden mit|gratulieren zu|einladen zu|abhängen von|bezahlen mit|riechen nach|beginnen mit|bestehen aus
schreiben mit|zusammenarbeiten mit|telefonieren mit|sprechen mit|hören von|bekommen von|fahren mit
interessiert an|begeistert von|enttäuscht von|abhängig von|verheiratet mit|fertig mit|einverstanden mit|freundlich zu|beliebt bei|überzeugt von|schuld an|überrascht von|Angst vor|Interesse an
Erfahrung mit|Kritik an|Suche nach|Teilnahme an|Einladung zu|Beziehung zu|Respekt vor|Probleme mit|Kontakt zu|Frage zu|Hilfe bei'''.replace('\n', '|').split('|'))
# 2격과 쓰는 동사 · 형용사 · 전치사(genx)
G_HEAD = set('''bedürfen|gedenken|sich bedienen|sich enthalten|sich erfreuen|sich annehmen|sich rühmen|jemanden beschuldigen|jemanden anklagen|jemanden verdächtigen|jemanden entheben|jemanden berauben
entbehren|sich schämen|sich bewusst sein|sich sicher sein|sich gewiss sein|würdig sein|schuldig sein|mächtig sein|müde sein|überdrüssig sein
inmitten|ungeachtet|unweit|zulasten|zugunsten|um … willen|kraft|mangels|seitens|zuzüglich|vorbehaltlich|binnen|… halber'''.replace('\n', '|').split('|'))
GENX_R = set('''meines Erachtens|meines Wissens|der Meinung|der Überzeugung|anderer Ansicht|guter Laune|guter Dinge|schweren Herzens|eines Tages|eines Abends|letzten Endes|allen Ernstes
erhobenen Hauptes|unverrichteter Dinge|linker Hand'''.replace('\n', '|').split('|'))
ORDN = {1: 'erst', 2: 'zweit', 3: 'dritt', 4: 'viert', 5: 'fünft', 6: 'sechst', 7: 'siebt', 8: 'acht', 9: 'neunt', 10: 'zehnt', 11: 'elft', 12: 'zwölft', 13: 'dreizehnt', 14: 'vierzehnt', 15: 'fünfzehnt',
        16: 'sechzehnt', 17: 'siebzehnt', 18: 'achtzehnt', 19: 'neunzehnt', 20: 'zwanzigst', 21: 'einundzwanzigst', 22: 'zweiundzwanzigst', 23: 'dreiundzwanzigst', 24: 'vierundzwanzigst',
        25: 'fünfundzwanzigst', 26: 'sechsundzwanzigst', 27: 'siebenundzwanzigst', 28: 'achtundzwanzigst', 29: 'neunundzwanzigst', 30: 'dreißigst', 31: 'einunddreißigst'}
HATTE = 'hatte hattest hatte hatten hattet hatten'.split()
WAR = 'war warst war waren wart waren'.split()
NAMEN = set('Anna Tom Lisa Lena Mia Paul Lukas Hamburg'.split())
MODAL_ALL = set('''kann kannst können könnt konnte konnten muss musst müssen müsst musste mussten darf darfst dürfen dürft durfte soll sollst sollen sollt sollte sollten will willst wollen wollt wollte wollten
  möchte möchtest möchten möchtet'''.split())
PREP_ALL = dict(PREP, **{'vor': 'D', 'seit': 'D', 'aus': 'D', 'über': 'A', 'auf': 'A', 'gegen': 'A', 'um': 'A'}, **{p: 'G' for p in G_PREP})
UMC = {'N': 'NOM', 'A': 'ACC', 'D': 'DAT', 'G': 'GEN'}
UMC_R = {v: k for k, v in UMC.items()}
UMG = {'m': 'MASC', 'f': 'FEM', 'n': 'NEUT'}
# 사전에 성이 없거나 틀린 명사(Kunde는 사전이 여성 'die Kunde(소식)'로 잘못 잡음), 사전에 없는 명사
HAND_G = {'Prüfung': 'f', 'Rechnung': 'f', 'Temperatur': 'f', 'Buch': 'n', 'Essen': 'n', 'Regen': 'm', 'Erkältung': 'f', 'Ferien': 'p',
          'Bauarbeiten': 'p', 'Chef': 'm', 'Architektin': 'f', 'Entscheidung': 'f', 'Zahl': 'f', 'Lösung': 'f', 'Kunde': 'm', 'Ankunft': 'f',
          'Abfahrt': 'f', 'Öffnung': 'f', 'Rückkehr': 'f', 'Krankheit': 'f', 'Erhöhung': 'f', 'Bemühung': 'f', 'Benutzung': 'f', 'Brand': 'm',
          'Vorbereitung': 'f', 'Sparen': 'n', 'Üben': 'n', 'Schließung': 'f', 'Bestehen': 'n', 'Kosten': 'p', 'Leute': 'p',
          'Firma': 'f', 'Kamera': 'f', 'Zeitung': 'f', 'T-Shirt': 'n', 'Berg': 'm', 'Kuchen': 'm', 'Hand': 'f', 'Schweiz': 'f', 'Polizei': 'f', 'See': 'm', 'Türkei': 'f', 'Automat': 'm',
          'Morgen': 'm', 'Stift': 'm', 'Foto': 'n', 'Post': 'f', 'USA': 'p', 'Geburt': 'f', 'Heirat': 'f', 'Hochzeit': 'f', 'Verletzung': 'f', 'Auswanderung': 'f',
          'Wanderung': 'f', 'Sicherheit': 'f', 'Einladung': 'f', 'Erinnerung': 'f', 'Erfindung': 'f', 'Fahrt': 'f', 'Wärme': 'f', 'Verbindung': 'f', 'Ausbildung': 'f', 'Möglichkeit': 'f', 'Unterschrift': 'f',
          'Antwort': 'f', 'Bestellung': 'f', 'Pünktlichkeit': 'f', 'Änderung': 'f', 'Erfahrung': 'f', 'Einsamkeit': 'f', 'Unterstützung': 'f', 'Hoffnung': 'f', 'Breite': 'f', 'Verantwortung': 'f',
          'Beliebtheit': 'f', 'Planung': 'f', 'Ordnung': 'f', 'Komik': 'f', 'Zustimmung': 'f', 'Ernst': 'm', 'Überzeugung': 'f', 'Gefahr': 'f', 'Nachfrage': 'f', 'Zeit': 'f', 'Regierung': 'f', 'Handschrift': 'f'}
HAND_PL = {'T-Shirt': 'T-Shirts', 'USA': 'USA'}   # 사전에 없는 명사의 복수
# 사전에 비교급 · 최상급이 없거나 한 꼴만 있는 형용사 · 부사
HAND_DEG = {'gern': {'k': ('lieber',), 's': ('liebsten',)}, 'viel': {'k': ('mehr',), 's': ('meisten',)}, 'wenig': {'k': ('weniger',), 's': ('wenigsten',)}, 'oft': {'k': ('öfter',)}, 'gesund': {'k': ('gesünder', 'gesunder')}}
# 사전의 파생어 목록에 없는 짝(동사 · 형용사 → 명사). 두덴으로 확인
HAND_DERI = {tuple(x.split('>')) for x in '''abfahren>Abfahrt abfliegen>Abflug anfangen>Anfang ankommen>Ankunft anrufen>Anruf antworten>Antwort arbeitslos>Arbeitslosigkeit beginnen>Beginn
  besuchen>Besuch fahren>Fahrt fliegen>Flug helfen>Hilfe kaufen>Kauf schlafen>Schlaf teilnehmen>Teilnahme treu>Treue umziehen>Umzug unterschreiben>Unterschrift verlieren>Verlust
  versuchen>Versuch vorschlagen>Vorschlag wünschen>Wunsch übersetzen>Übersetzerin'''.split()}
HAND_GEN2 = {'Diebstahl': 'Diebstahles'}   # 사전에 한 꼴만 있는 2격의 다른 꼴
HAND_GEN = {'Ernst': 'Ernstes', 'Regen': 'Regens', 'Chef': 'Chefs', 'Bestehen': 'Bestehens', 'Sparen': 'Sparens', 'Üben': 'Übens'}
POSS_OF = {'ich': 'mein', 'du': 'dein', 'er': 'sein', 'sie': 'ihr', 'es': 'sein', 'wir': 'unser', 'Sie': 'Ihr', 'man': 'sein'}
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


def load_deri():
    """UniMorph 파생어 목록(deu.derivations): 바탕말 → 파생한 말"""
    out = collections.defaultdict(set)
    f = UM + '.derivations'
    if os.path.exists(f):
        for line in open(f, encoding='utf-8'):
            p = line.rstrip('\n').split('\t')
            if len(p) >= 3 and p[2].split(':')[-1] == 'N':
                out[p[0]].add(p[1])
    return out


def load_data():
    s = open(os.path.join(APP, 'assets', 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def main():
    X = json.load(open(ITEMS, encoding='utf-8'))
    D, U, DERI = load_data(), load_um(), load_deri()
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
    import a1b1
    CUR = dict(a1b1.build_all(), **b2c1.build_all())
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
            if c == 'D' and num == 'sg' and (lem + 'e' in out or lem in nforms(lem, 'A', 'sg')):   # 사전이 옛 3격 꼴(dem Tage · dem Busse)만 적은 명사
                out.add(lem)
            if c == 'G' and num == 'sg' and lem in HAND_GEN2:
                out.add(HAND_GEN2[lem])
            return out
        um_missing.add(lem)
        if num == 'p' and lem in HAND_PL:
            return {HAND_PL[lem]}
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
        if len(w) >= 2 and w[0] in ('Der', 'Das', 'Dieser', 'Dieses', 'Frau') or w[0] in NAMEN:
            return False
        if len(w) == 2 and w[0] in ('Diese', 'Solche') or len(w) == 1 and any(n == 'p' for _, c, n in NREV.get(w[0], ()) if c == 'N'):
            return True
        if len(w) == 2 and w[0] == 'Die':
            fem = ngender(w[1]) == 'f' or any(x[2] == 'sg' and x[1] == 'N' and ngender(x[0]) == 'f' for x in NREV.get(w[1], ()))
            return not fem
        return None

    def np_num(det, noun):
        """관사 + 명사(1격) → 가능한 인칭 번호: 단수 {2} · 복수 {5}"""
        d = det.lower()
        cs = {(l, n) for l, c, n in NREV.get(noun, ()) if c == 'N'}
        if not cs:   # 사전에 없는 명사: 손 표의 성으로
            cs = {(noun, 'p' if HAND_G.get(noun) == 'p' else 'sg')} if noun in HAND_G else set()
        out = set()
        for l, n in cs:
            g = 'p' if n == 'p' else ngender(l)
            if g is None:
                continue
            gi = GI[g]
            forms = {DEF['N'].split()[gi], 'dies' + DER_END['N'][gi]} | {x + EIN_END['N'][gi] for x in ('mein', 'dein', 'sein', 'ihr', 'unser', 'eur', 'kein')}
            if g != 'p':
                forms |= {'ein' + EIN_END['N'][gi], 'jed' + DER_END['N'][gi]}
            else:
                forms |= {'alle', 'viele', 'zwei', 'drei'}
            if d in forms or d == 'euer' and not EIN_END['N'][gi]:
                out.add(5 if n == 'p' else 2)
        return out

    def subj_at(words):
        """이 자리에서 시작하는 말이 주어라면 가능한 인칭 번호(주어가 아니면 빈 집합)"""
        w = [x.strip(',.?!') for x in words]
        if not w:
            return set()
        t = w[0]
        one = {'ich': {0}, 'du': {1}, 'er': {2}, 'es': {2}, 'man': {2}, 'wir': {3}, 'ihr': {4}, 'jemand': {2}, 'niemand': {2}, 'alles': {2}, 'das': {2}, 'jeder': {2}}
        if t == 'Sie':
            return {2, 5}
        if t == 'sie':
            return {2, 5}
        nx = w[1] if len(w) > 1 else ''
        if t.lower() in one and not (t.lower() in ('das', 'ihr', 'jeder') and nx[:1].isupper()):
            return one[t.lower()]
        if t in NAMEN:
            return {5} if nx == 'und' else {2}
        if t == 'Frau' and nx[:1].isupper():
            return {2}
        if t.lower() == 'alle' and not nx[:1].isupper() or t == 'Nur' and nx == 'Ärzte':
            return {5}
        if t.lower() == 'die' and nx == 'anderen':
            return {5}
        if t.lower() in ('viel',):
            return {2}
        k = 1
        while k < len(w) and w[k][:1].islower() and k < 3:
            k += 1
        if k < len(w) and w[k][:1].isupper():
            return np_num(t, w[k])
        if t[:1].isupper() and any(c == 'N' and n == 'p' for l, c, n in NREV.get(t, ())):
            return {5}
        return set()

    def subj_find(before, after):
        """활용된 동사(빈칸)의 앞뒤 글에서 주어의 인칭. 앞자리에 주어가 있으면 그것, 아니면 빈칸 바로 뒤"""
        b = re.sub(r'^(denn|und|aber|oder) ', '', re.split(r'(?:, |[.!?] |– )', before)[-1]).split()
        a = subj_at(re.sub(r'^(bitte|dann|schon|sich|mir|gern) ', '', after.strip()).split())
        if b == ['Das'] and a or b == ['Morgen']:   # 「Das ▢ ich」의 Das는 목적어, Morgen은 「내일」
            return a
        s1 = subj_at(b)
        # 앞자리 전체가 주어인가(「Am Sonntag ▢ wir」의 Am Sonntag 은 아님)
        if s1 and b and b[0].lower() not in ('am', 'im', 'in', 'an', 'nach', 'vor'):
            return s1
        return a

    def subj_clause(before):
        """종속절: 접속사 바로 뒤의 주어"""
        c = re.split(r'(?:, |[.!?] )', before)[-1].split()
        return subj_at(c[1:]) if c else set()

    def noun_ok(w, c, num, form):
        return form in nforms(w, c, num)

    def np_check(it, drill, np, c, g, w, num):
        """명사구(관사 · 형용사 · 명사)를 낱말로 나눠 관사 · 어미 · 명사 꼴을 봅니다"""
        t = np.split()
        noun = t[-1]
        if not noun_ok(w, c, num, noun):
            err(drill, it, '명사 꼴이 다름: %s (%s)' % (noun, sorted(nforms(w, c, num))))
        gg = 'p' if num == 'p' else ngender(w)
        if gg != g:
            err(drill, it, '성 · 수가 사전과 다름: %s' % gg)
            return
        gi = GI[g]
        det, adjs = '', t[:-1]
        if adjs:
            d0 = adjs[0].lower()
            okd, dk = det_ok(d0, c, g)
            if not okd and any(d0 == st + DER_END[c][gi] for st in ('dies', 'all', 'jed')) and len(adjs) + 1 == len(t):
                okd, dk = True, 'w'
            if okd and not (d0.startswith('all') and c == 'G' and g == 'm'):
                det, adjs = adjs[0], adjs[1:]
            else:
                dk = 's'
        else:
            dk = 's'
        for a in adjs:
            e = {'w': ADJ_W, 'm': ADJ_M, 's': ADJ_S}[dk][c][gi]
            st = a[:-len(e)] if a.lower().endswith(e) else ''
            if not st or a.lower() not in adj_forms({'hoh': 'hoch'}.get(st.lower(), st.lower())) and not (st == 'all'):
                err(drill, it, '형용사 어미가 다름: %s (-%s 이어야 함)' % (a, e))
        return det

    def zu_ok(verb, z):
        """zu 부정형: 사전의 꼴(aufzustehen) · 분리되지 않는 동사는 zu + 원형"""
        f = {x for x in um(verb, 'V;NFIN;LGSPEC01') or () if x}
        p1 = um(verb, 'V;IND;SG;1;PRS') or set()
        if verb == 'übersetzen':   # 「번역하다」는 나뉘지 않음(「건너가다」의 überzusetzen이 아님)
            return z == 'zu übersetzen'
        if f:
            return z in f
        if p1 and not any(' ' in x for x in p1) or verb in WEAK_HAND:
            return z == 'zu ' + verb
        for k in range(2, len(verb) - 3):   # 사전에 없는 분리동사: 접두어를 뗀 동사가 사전에 있으면
            if verb[k:] in U and z == verb[:k] + 'zu' + verb[k:]:
                return True
        return z == 'zu ' + verb and verb == 'sein'

    def check_new(drill, it, m):
        """a1b1.py 와 b2c1.py 뒤쪽의 새 연습. 처리했으면 True"""
        text, ans, alts = it['text'], it['ans'], it['alts'] or [it['ans']]
        before, after = blank_ctx(it)
        lastw = before.split()[-1].lower() if before.split() else ''
        if drill == 'plural':
            w = m['n']
            c = 'D' if m['case'] == 'D' else 'N'
            if not noun_ok(w, c, 'p', ans):
                err(drill, it, '복수형이 사전과 다름: %s' % sorted(nforms(w, c, 'p')))
            if ngender(w) != m['g']:
                err(drill, it, '성이 다름: %s' % ngender(w))
            has_d = bool(re.search(r'\b(mit|seit|zwischen|aus|[Ii]n|Aus|Mit|Zwischen)\b', before))
            if (c == 'D') != (has_d and m.get('prep', '') in before.lower().split()):
                if not (c == 'N' and not re.search(r'\b(mit|seit|zwischen)\b', before)):
                    err(drill, it, '3격을 정하는 전치사와 격이 맞지 않음')
        elif drill == 'trenn':
            verb = m['verb']
            if m['kind'] == 'm':
                if ans != verb or not any(x.strip('.,?!') in MODAL_ALL or x.lower() in MODAL_ALL for x in text.split()):
                    err(drill, it, '화법조동사와 원형이 맞지 않음')
                return True
            i = m['i']
            n, p = SLOT[i]
            f = um(verb, 'V;IND;%s;%s;PRS' % (n, p))
            if f:
                exp = {tuple(x.split()) for x in f}
            else:
                pre = next((verb[:k] for k in range(2, len(verb) - 3) if verb[k:] in U and verb[:k] == m['pre']), None)
                exp = {(x, pre) for x in vfm(verb[len(pre):], 'V;IND;%s;%s;PRS' % (n, p))} if pre else set()
            if tuple(ans.split()) not in exp:
                err(drill, it, '현재형이 사전과 다름: %s' % sorted(exp))
            s = subj_find(before, after)
            if i not in s:
                err(drill, it, '주어와 인칭이 맞지 않음: %s ∌ %d' % (sorted(s), i))
            if not re.search(' ' + re.escape(ans.split()[1]) + r'[.!?]$', text):
                err(drill, it, '접두어가 문장 끝에 있지 않음')
        elif drill == 'ord':
            n, c, g = m['n'], m['case'], m['g']
            e = ans[-2:] if ans.endswith('en') else ans[-1:]
            if ans != ORDN[n] + e:
                err(drill, it, '서수가 다름: ' + ORDN[n])
            nxt = after.split()[0].strip('.,?!') if after.split() else ''
            ng = {'Mai', 'Juli', 'April', 'Januar', 'Oktober', 'November', 'März', 'August', 'Juni', 'Dezember', 'September', 'Februar', 'Stock', 'Tag'}
            gg = 'm' if nxt in ng else 'n' if nxt in ('Mal',) else ngender(nxt)
            if gg != g:
                err(drill, it, '뒤 명사의 성이 다름: %s %s' % (nxt, gg))
            det = {'am': ('D', 'dem'), 'im': ('D', 'dem'), 'zum': ('D', 'dem')}.get(lastw) or (('D', lastw) if re.search(r'\b(an|in|ab) (der|dem) $', before.lower()) else (None, lastw))
            cc = det[0] or ('A' if re.search(r'\b(Nehmen Sie|geht in)\b', before) else 'N')
            if cc != c or det[1] != DEF[c].split()[GI[g]]:
                err(drill, it, '관사 · 격이 맞지 않음: %s %s' % (cc, det[1]))
            if e != ADJ_W[c][GI[g]]:
                err(drill, it, '어미가 다름')
        elif drill in ('praep', 'wechsel'):
            prep, w, num, c, g = m['prep'], m['n'], m['num'], m['case'], m['g']
            gg = 'p' if num == 'p' else ngender(w)
            if gg != g:
                err(drill, it, '성 · 수가 다름: %s' % gg)
            art = DEF[c].split()[GI[g]]
            nxt = after.split()[0].strip('.,?!')
            if not noun_ok(w, c, num, nxt):
                err(drill, it, '빈칸 뒤 명사 꼴이 다름: %s' % sorted(nforms(w, c, num)))
            if m.get('kurz'):
                exp = next((k for k, v in KURZ.items() if v == (prep, art)), prep + ' ' + art)
            else:
                exp = art
                if lastw != prep:
                    err(drill, it, '빈칸 앞이 전치사가 아님')
            if ans != exp:
                err(drill, it, '답이 다름: %s 이어야 함' % exp)
            if drill == 'praep':
                if (prep in P_A) != (c == 'A') or prep not in P_A | P_D:
                    err(drill, it, '전치사의 격이 다름')
            else:
                rest = text.replace(ans, ' ')
                wo, wohin = bool(WO_V.search(rest)), bool(WOHIN_V.search(rest))
                if wo == wohin or wo != (m['dir'] == 'wo') or (c == 'D') != wo:
                    err(drill, it, '동사와 위치 · 방향이 맞지 않음: 위치 %s 방향 %s' % (wo, wohin))
        elif drill == 'dies':
            w, num, c, g, st = m['n'], m['num'], m['case'], m['g'], m['st']
            gg = 'p' if num == 'p' else ngender(w)
            if gg != g:
                err(drill, it, '성 · 수가 다름: %s' % gg)
            nxt = after.split()[0].strip('.,?!')
            if not noun_ok(w, c, num, nxt):
                err(drill, it, '빈칸 뒤 명사 꼴이 다름: %s' % sorted(nforms(w, c, num)))
            exp = 'ein' + EIN_END[c][GI[g]] if st == 'ein' else DER_END[c][GI[g]]
            if ans != exp:
                err(drill, it, '답이 다름: %s 이어야 함' % exp)
            if st == 'jed' and num == 'p' or st in ('all', 'manch', 'solch') and num != 'p':
                err(drill, it, 'jeder는 단수, alle · manche · solche는 복수')
            hasp = re.search(r'\b(mit|in|zu|nach|an) (?:was für |\w+)?$', before.lower())
            zeit = w in ('Morgen', 'Tag', 'Woche', 'Jahr', 'Wochenende') and st == 'jed'
            subj = re.search(r'\b(ich|du|er|wir|ihr|sie|Ich|Er|Wir|Sie|Probier)\b', text)
            cc = 'D' if hasp else 'A' if zeit else 'N' if re.search(r'\b(ist das|ist er|ist Herr)\b', text) else 'A' if subj else 'N'
            if cc != c:
                err(drill, it, '격이 다름: 문장은 %s' % cc)
        elif drill == 'indef':
            base, w, num, c, g = m['base'], m['n'], m['num'], m['case'], m['g']
            gg = 'p' if num == 'p' else ngender(w)
            if gg != g:
                err(drill, it, '성 · 수가 다름: %s' % gg)
            E3 = {'N': ('er', 'e', 's', 'e'), 'A': ('en', 'e', 's', 'e'), 'D': ('em', 'er', 'em', 'en')}[c][GI[g]]
            exp = 'welch' + E3 if base == 'ein' and g == 'p' else {'euer': 'eur'}.get(base, base) + (('es' if base in ('unser', 'euer') and E3 == 's' else E3))
            if ans != exp:
                err(drill, it, '답이 다름: %s 이어야 함' % exp)
            if not any(x.strip('.,?!') in set().union(*[nforms(w, k, 'p') if q else nforms(w, k, 'sg') for k in 'NAD' for q in (True, False)]) for x in text.split()):
                err(drill, it, '문장에 가리키는 명사가 없음')
            cl = re.split(r'(?:– |[.?!] |, )', before)[-1]
            af = re.split(r'[.?!,]', after)[0]
            whole = cl + '▢' + af
            cc = 'D' if lastw in ('mit', 'in') else 'N' if re.search(r'\b([Ii]st|sind|liegt|liegen)\b', whole) else 'A'
            if cc != c:
                err(drill, it, '격이 다름: 문장은 %s' % cc)
        elif drill in ('komp', 'adjk'):
            a, deg = m['a'], m['deg']
            f = set(HAND_DEG.get(a, {}).get(deg, ())) or um(a, 'ADJ;CMPR' if deg == 'k' else 'ADJ;SPRL') or set()
            stems = {x if deg == 'k' else re.sub(r'^am ', '', x) for x in f}
            if drill == 'komp':
                if not set(alts) <= stems:
                    err(drill, it, '비교급 · 최상급이 사전과 다름: %s' % sorted(stems))
                if (lastw == 'am') != (deg == 's'):
                    err(drill, it, '최상급 앞에는 am')
            else:
                c, g, kind = m['case'], m['g'], m['kind']
                det = re.sub(r'.*\b(im|am) $', 'dem ', before.lower()).split()[-1] if before.split() else ''
                nxt = after.split()[0].strip('.,?!')
                cand = {(l, n) for l, cc, n in NREV.get(nxt, ()) if cc == c and (('p' if n == 'p' else ngender(l)) == g)}
                if not cand and not (nxt in HAND_G and HAND_G[nxt] == g):
                    err(drill, it, '뒤 명사의 격 · 성 · 수가 맞지 않음: %s' % nxt)
                if kind == 'none':
                    dk = 's'
                else:
                    okd, dk = det_ok(det, c, g)
                    if not okd:
                        okd = det == 'kein' + EIN_END[c][GI[g]]
                        dk = 'm'
                    if not okd or (dk == 'w') != (kind == 'def'):
                        err(drill, it, '관사가 맞지 않음: ' + det)
                e = {'w': ADJ_W, 'm': ADJ_M, 's': ADJ_S}[dk][c][GI[g]]
                exp = {(x if deg == 'k' else x[:-2]) + e for x in stems}
                if not {x.lower() for x in alts} <= exp:
                    err(drill, it, '어미까지 붙인 꼴이 다름: %s' % sorted(exp))
        elif drill == 'dawo':
            prep, c, kind, vp = m['prep'], m['case'], m['kind'], m['vp']
            if (vp in VP_A) == (vp in VP_D) or (c == 'A') != (vp in VP_A) or vp.split()[-1] != prep:
                err(drill, it, '동사 + 전치사의 격이 다름: ' + vp)
            r = 'r' if prep[0] in 'aeiouäöü' else ''
            if kind in ('da', 'wo'):
                exp = kind + r + prep
            elif kind == 'pw':
                exp = prep + ' ' + {'A': 'wen', 'D': 'wem'}[c]
            else:
                first = re.split(r'[.?] ', text)[0]
                s = None
                for i in range(len(first.split())):   # 앞 문장의 사람
                    s = subj_at(first.split()[i:]) or s
                    if s and first.split()[i] not in ('Kennst', 'Wo', 'bleibt', 'du'):
                        break
                fem = bool(re.search(r'\b(Oma|Tochter|Frau|Lisa)\b', first))
                exp = prep + ' ' + ({'A': 'sie', 'D': 'ihnen'} if s == {5} else {'A': 'sie', 'D': 'ihr'} if fem else {'A': 'ihn', 'D': 'ihm'})[c]
            if ans != exp:
                err(drill, it, '답이 다름: %s 이어야 함' % exp)
            if kind in ('wo', 'pw'):   # 대답이 같은 전치사로 시작하는가
                a0 = text.split('– ')[1].split()[0].lower()
                if a0 != prep and KURZ.get(a0, ('',))[0] != prep:
                    err(drill, it, '대답의 전치사가 다름: ' + a0)
                person = bool(re.search(r'\b(Freundin|Bruder|Lehrer|Nachbarn|Chef|Oma|Mutter|Anna|Onkel|Arzt|Freunden|Kinder)\b', text.split('– ')[1]))
                if person != (kind == 'pw'):
                    err(drill, it, '사람 · 사물이 맞지 않음')
        elif drill == 'ngen':
            w, num, c, g = m['n'], m['num'], m['case'], m['g']
            gg = 'p' if num == 'p' else ngender(w)
            if gg != g:
                err(drill, it, '성 · 수가 다름: %s' % gg)
            f = nforms(w, c, num)
            if not set(alts) <= f:
                err(drill, it, '명사 꼴이 사전과 다름: %s' % sorted(f))
            for x in sorted(f - set(alts)):
                errs['참고'].append('ngen: 사전에는 있지만 받지 않는 꼴 %s %s' % (c, x))
            t = before.split()
            det = {'am': 'dem'}.get(lastw, lastw)
            if len(t) > 1 and lastw in ('neuen', 'jungen'):
                det = t[-2].lower()
            if w != 'Herr':
                okd, _ = det_ok(det, c, g)
                if not okd and not any(det == st + e for st, e in (('kein', EIN_END[c][GI[g]]), ('dies', DER_END[c][GI[g]]))):
                    err(drill, it, '관사가 격 · 성에 맞지 않음: ' + det)
        elif drill == 'adjn':
            a, kind, c, g = m['a'], m['kind'], m['case'], m['g']
            t = before.split()
            q = t[-1].lower() if t else ''
            if q in ('etwas', 'nichts', 'viel', 'wenig'):
                e = 'es'
            elif q == 'alles':
                e = 'e'
            else:
                det = q if q in ('der', 'die', 'das', 'den', 'dem', 'alle', 'ein', 'eine', 'einen', 'einem', 'ihr', 'unsere', 'keine', 'seine') else ''
                dk = 's'
                if det:
                    okd, dk = (True, 'w') if det == 'alle' and g == 'p' else (True, 'm') if det == 'keine' and g in 'fp' else det_ok(det, c, g)
                    if not okd:
                        err(drill, it, '관사가 맞지 않음: ' + det)
                        dk = 'w'
                e = {'w': ADJ_W, 'm': ADJ_M, 's': ADJ_S}[dk][c][GI[g]]
            exp = a[0].upper() + a[1:] + e
            if ans != exp:
                err(drill, it, '답이 다름: %s 이어야 함' % exp)
            if a != 'besonder' and exp.lower() not in adj_forms(a):
                err(drill, it, '사전에 없는 형용사 꼴')
        elif drill in ('adjp', 'genx'):
            c, g, w, num = 'G' if drill == 'genx' else m['case'], m['g'], m['n'], m['num']
            for x in alts:
                np_check(it, drill, x, c, g, w, num)
            if drill == 'adjp':
                vp = m['vp']
                if (vp in VP_A) == (vp in VP_D) or (c == 'A') != (vp in VP_A):
                    err(drill, it, '형용사 · 명사 + 전치사의 격이 다름: ' + vp)
                if lastw != vp.split()[-1]:
                    err(drill, it, '빈칸 앞이 전치사가 아님')
                if not re.search(r'\b' + vp.split()[0].lower() + r'\w*\b', text.lower()):
                    err(drill, it, '문장에 이 말이 없음: ' + vp)
            elif m['cell'] == 'r':
                if ans not in GENX_R:
                    err(drill, it, '모르는 관용 표현')
            elif m['head'] not in G_HEAD:
                err(drill, it, '2격과 쓰는 말이 아님: ' + m['head'])
        elif drill in ('plusq', 'k2v'):
            verb, i, kind = m['verb'], m['i'], m['kind']
            pp = vfm(verb, 'V.PTCP;PST')
            n, p = SLOT[i]
            sein = verb in SEIN_VERBS
            if drill == 'plusq':
                aux = {(WAR if sein else HATTE)[i]}
            else:
                aux = vfm('sein' if sein else 'haben', 'V;SBJV;%s;%s;PST' % (n, p))
                if sein:
                    aux = set(HAND['sein']['k2'].split()[i].split('|'))
            exp = {(q + ' ' + a if kind == 'n' else a + ' ' + q) for q in pp for a in aux}
            if not set(alts) <= exp or drill == 'k2v' and len(aux) > len(alts):
                err(drill, it, '완료 꼴이 다름: %s / 받는 답 %s' % (sorted(exp), alts))
            s = subj_clause(before) if kind == 'n' else subj_find(before, after)
            if i not in s:
                err(drill, it, '주어와 인칭이 맞지 않음: %s ∌ %d' % (sorted(s), i))
        elif drill == 'fut':
            if ans != WERDEN[m['i']] + ' ' + m['verb'] or m['verb'] not in U and m['verb'] not in HAND:
                err(drill, it, '미래형이 다름')
            s = subj_find(before, after)
            if m['i'] not in s:
                err(drill, it, '주어와 인칭이 맞지 않음: %s ∌ %d' % (sorted(s), m['i']))
        elif drill == 'zuinf':
            if not zu_ok(m['verb'], ans):
                err(drill, it, 'zu 부정형이 다름')
            if m['kind'] == 'um' and not re.search(r'\b(um|ohne|statt)\b', text, re.I):
                err(drill, it, 'um · ohne · statt가 없음')
        elif drill == 'modp':
            verb, mod, i, kind = m['verb'], m['mod'], m['i'], m['kind']
            n, p = SLOT[i]
            aux = HABEN[i] if kind in ('pf', 'npf', 'las') else sorted(vfm('haben', 'V;SBJV;%s;%s;PST' % (n, p)))[0]
            if ans != ' '.join((aux, verb, mod)) or verb not in U and verb not in HAND:
                err(drill, it, '답이 다름: %s' % ' '.join((aux, verb, mod)))
            if (mod == 'lassen') != (kind == 'las') or mod not in ('müssen', 'können', 'dürfen', 'wollen', 'sollen', 'lassen'):
                err(drill, it, '화법조동사 · lassen이 맞지 않음')
            s = subj_clause(before) if kind in ('npf', 'nk2') else subj_find(before, after)
            if i not in s:
                err(drill, it, '주어와 인칭이 맞지 않음: %s ∌ %d' % (sorted(s), i))
        elif drill == 'nomb':
            w, base, g = m['n'], m['base'].replace('sich ', ''), m['g']
            if ans != w or not set(alts) <= {w, w + 'innen', 'Teilnehmende', base.capitalize()} or not any(x == w for x in U) and w not in HAND_G:
                err(drill, it, '답이 다름: ' + w)
            sg = {'Spieler', 'Teilnehmer', 'Besucher'}
            gg = ngender(w) if not (g == 'p' and w in sg) else 'p'
            if gg != g:
                err(drill, it, '성이 다름: %s' % gg)
            d = DERI.get(base, set())
            if w not in d and not (w.endswith('in') and w[:-2] in d) and (base, w) not in HAND_DERI:
                err(drill, it, '사전의 파생어 목록에 없음: %s → %s' % (base, w))
            t = [x for x in before.split()]
            det = next((x.lower() for x in reversed(t) if x.lower() in ('der', 'die', 'das', 'den', 'dem', 'eine', 'einen', 'einer', 'ein', 'meine', 'deine', 'ihre', 'seine', 'ihrer', 'dieser', 'unser', 'am', 'beim')), '')
            if det and g != 'p' and t and (t[-1].lower() == det or t[-1][:1].islower()):
                det = {'am': 'dem', 'beim': 'dem'}.get(det, det)
                gi = GI[g]
                okd = any(det == DEF[c].split()[gi] or det == 'dies' + DER_END[c][gi] or any(det == st + EIN_END[c][gi] for st in ('ein', 'mein', 'dein', 'ihr', 'sein', 'unser')) for c in 'NADG')
                if not okd:
                    err(drill, it, '관사가 성에 맞지 않음: ' + det)
        elif drill == 'modx':
            f, src, expr = m['fills'], it['src'], m['expr']
            if alts != [' '.join(f)]:
                err(drill, it, '받는 답이 빈칸의 말과 다름')
            z = f[-1]
            inf = z[3:] if z.startswith('zu ') else re.sub(r'^(\w{2,}?)zu(?=\w)', r'\1', z)
            if not zu_ok(inf, z) or inf not in src.rstrip('.').split():
                err(drill, it, 'zu 부정형이 바꾸기 전 문장의 동사와 다름: %s' % inf)
            past = bool(re.search(r'\b(konnten?|mussten?|durften?|wollten?)\b', src))
            fin = f[0].split()
            fin = [x for x in fin if x != 'es'] if fin[0] == 'es' else fin
            lem = {'in der Lage sein': 'sein', 'nicht in der Lage sein': 'sein', 'es verstehen': 'verstehen', 'beabsichtigen': 'beabsichtigen', 'vorhaben': 'haben', 'planen': 'planen', 'sich weigern': 'weigern',
                   'gebeten werden': 'werden', 'nicht brauchen + zu': 'brauchen', 'es bleibt … nichts anderes übrig': 'bleiben'}.get(expr)
            if not lem:
                lem = 'haben' if expr.endswith('haben') or expr.startswith('haben') else 'sein'
            ps = subj_find(before, after) if before.strip() else {2}
            if re.search(r'\b(mir|es)\b', before + ' ' + f[0] + ' ' + after[:4]) and lem in ('sein', 'bleiben') and expr.startswith('es '):
                ps = {2}
            exp = set()
            for i in ps:
                n, p = SLOT[i]
                if lem in ('sein', 'haben', 'werden'):
                    exp.add((({'sein': WAR, 'haben': HATTE, 'werden': WURDE} if past else {'sein': SEIN, 'haben': HABEN, 'werden': WERDEN})[lem])[i])
                else:
                    exp |= vfm(lem, 'V;IND;%s;%s;%s' % (n, p, 'PST' if past else 'PRS'))
            if fin[0] not in exp:
                err(drill, it, '활용된 동사가 주어 · 시제와 맞지 않음: %s (%s)' % (fin[0], sorted(exp)))
            words = [x for x in re.sub(r'[…+]|\bzu\b|원형', ' ', expr).split() if not (x == 'nicht' and expr.startswith('nicht brauchen')) and x not in ('sein', 'haben', 'werden', 'vorhaben', 'brauchen', 'es', 'bleibt', 'ist', 'beabsichtigen', 'planen', 'verstehen', 'weigern')]
            if not all(x in text.split() or x + ',' in text.split() for x in words):
                err(drill, it, '바꿔 쓸 표현이 문장에 없음: ' + expr)
        elif drill == 'psatz':
            verb, kind, p = m['verb'], m['kind'], m['p']
            ok = p in vfm(verb, 'V.PTCP;PST') if kind == 'II' else p in vfm(verb, 'V.PTCP;PRS') if kind == 'I' else p in vfm(verb, 'V.PTCP;PST') | vfm(verb, 'V.PTCP;PRS')
            if not ok or ans != p:
                err(drill, it, '분사가 사전과 다름')
            if kind != 'fix':
                if len(text.split(p.capitalize() if text.startswith(p.capitalize()) else p)) != 2 or not re.search(r'(^|, )(rief|ging|schloss|legte|fuhr|sagte|fiel|kennt|fror|gab|gilt|suchte|steht|wurde|versteckte|winkte|las|kam|blieben|verließ|schwieg|schrieb|beantwortete|wartete|räumte|\S+ lief)\b', text):
                    err(drill, it, '문장 모양이 이상함')
        else:
            return False
        return True

    def chip_check(drill, it):
        """칩의 「관사 + 명사」(der Bus · die Kinder)가 사전의 성 · 수와 맞는가"""
        for de, ko in it.get('chips') or []:
            mm = re.match(r'^(?:\w+ \+ )?(der|die|das) (\S+)$', de or '')
            if not mm:
                continue
            art, n = mm.groups()
            if any(cc == 'N' for _, cc, _ in NREV.get(n, ())) or n in HAND_G:
                if not np_num(art, n):
                    err(drill, it, '칩의 관사가 다름: ' + de)
            elif drill != 'nom':
                um_missing.add(n)

    def check_cur(drill, it, m):
        text, ans, alts = it['text'], it['ans'], it['alts']
        chip_check(drill, it)
        if check_new(drill, it, m):
            return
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
                if typ == 'IIs' and not re.search(r'\b(ist|sind)$', src) or typ == 'IIp' and not re.search(r'\b(wurde|wurden|wird|habe)$', src):
                    err(drill, it, '관계문의 보조 동사가 맞지 않음')
            toks = before.split()
            if drill == 'pattr' and kind == 'none':   # 관사 없는 구: 분사 앞의 말은 분사에 딸린 말(in Deutschland hergestellte Produkte)
                if not it['src'].startswith(after.split()[0] + ', die ') or ' '.join(toks) not in it['src']:
                    err(drill, it, '관계문과 맞지 않음')
                toks = []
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
            if (not cands or nw == 'Zeit') and nw in HAND_G:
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
            pl = bool(re.match(r'^(Die Kollegen|Die Kinder|Die Diebe|Die Mieten|Die Nachbarn) ', sent)) or (sent.startswith('Sie ') and bool(re.search(r'\b(und|Die beiden|Die Kinder|Bei den Nachbarn)\b', it['src'])))
            NUM = 'PL' if pl else 'SG'
            P3 = '2' if sent.startswith('Du ') else '1' if sent.startswith('Ich ') else '3'
            ok = mod in vfm(modal, 'V;IND;%s;%s;PRS' % (NUM, P3)) | vfm(modal, 'V;SBJV;%s;%s;PST' % (NUM, P3))
            if modal == 'sollen' and not re.match(r'^(Man (sagt|erzählt|hört)|In der Zeitung|In den Nachrichten|Laut|Ich habe gehört|Es heißt|Alle sagen)\b', it['src']) or modal == 'wollen' and ' behaupte' not in it['src']:
                err(drill, it, '바꾸기 전 문장이 남의 말 · 본인의 주장이 아님')
            if not ok or modal not in ('müssen', 'dürfen', 'können', 'werden', 'sollen', 'wollen'):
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
            subj = ' '.join(sw[:2]) if sw[0].capitalize() in ('Der', 'Die', 'Das', 'Dieser', 'Dieses', 'Diese', 'Solche') else sw[0]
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
                sepk = [k for k in range(2, len(verb) - 3) if pst and all(x.startswith(verb[:k] + 'ge') for x in pst) and not all(x.startswith('ge') for x in pst)]
                exp2 = (verb[:sepk[0]] + 'zu' + verb[sepk[0]:]) if sepk else 'zu ' + verb
                if f != [SEIN[5] if pl else SEIN[2], exp2]:
                    err(drill, it, 'sein + zu 꼴이 다름: %s' % exp2)
            elif typ == 'bar':
                if not verb.endswith('en') or f != [{'kündigen': 'kündbar'}.get(verb, verb[:-2] + 'bar')]:
                    err(drill, it, '-bar 꼴이 다름')
                if not re.search(r'\b(kann|können)\b', src):
                    err(drill, it, '바꾸기 전 문장에 können이 없음')
            elif typ == 'k2':
                w = ' '.join(f).split()
                srcmod = src.split()[1]
                if len(w) != 3 or w[1] not in pst or w[2] != 'werden' or w[0] != (srcmod + 'n' if pl else srcmod):
                    err(drill, it, '접속법 II 수동 꼴이 다름')
                if srcmod not in {x for l in ('müssen', 'können', 'sollen', 'dürfen') for x in vfm(l, 'V;SBJV;SG;3;PST')}:
                    err(drill, it, '바꾸기 전 문장의 화법조동사가 접속법 II가 아님')
            elif typ == 'k2v':
                mm = re.match(r'^Man hätte .* (\S+) (müssen|sollen|können|dürfen)\.$', src)
                if not mm or mm.group(1) != verb:
                    err(drill, it, '바꾸기 전 문장 모양이 이상함')
                elif f[0] != ('hätten' if pl else 'hätte') or f[1].split() != [f[1].split()[0], 'werden', mm.group(2)] or f[1].split()[0] not in pst:
                    err(drill, it, '접속법 II 수동(지난 일) 꼴이 다름')
            elif typ == 'k2w':
                w = f[0].split()
                if len(w) != 3 or w[0] not in pst or w[1] != 'worden' or w[2] != ('wären' if pl else 'wäre') and subj != 'Ich':
                    err(drill, it, 'wenn 문장의 수동 완료 꼴이 다름')
            elif typ in ('bek', 'bekp'):
                if typ == 'bek':
                    if f[0] not in ({'bekomme'} if subj == 'Ich' else vfm('bekommen', 'V;IND;%s;3;PRS' % NUM)) or f[1] not in pst:
                        err(drill, it, 'bekommen 수동 꼴이 다름')
                else:
                    i = {'Ich': 0, 'Wir': 3}.get(subj, 5 if pl else 2)
                    if f[0] != HABEN[i] or f[1] != sorted(pst)[0] + ' bekommen' and f[1].split()[0] not in pst:
                        err(drill, it, 'bekommen 수동 현재완료 꼴이 다름')
                obj = text[text.index(' ' + f[0] + ' ') + len(f[0]) + 2:text.rindex(' ' + f[1])]
                if ' ' + obj not in src:
                    err(drill, it, '4격 목적어가 바뀜: ' + obj)
                who = {'Ich': 'mir', 'Er': 'ihm', 'Sie': 'ihr', 'Wir': 'uns'}.get(subj)   # 받는 사람: 능동문의 3격
                if not who:
                    sn = subj.split()[-1]
                    dat = {x for l, c, n in NREV.get(sn, ()) if c == 'N' and (n == 'p') == bool(pl) for x in nforms(l, 'D', n)} if sn not in NAMEN else {sn}
                    who = next((x for x in dat if re.search(r'\b' + x + r'\b', src)), None)
                if not who or not re.search(r'\b' + who + r'\b', src):
                    err(drill, it, '받는 사람이 능동문의 3격이 아님')
            if alts != [' '.join(f)]:
                err(drill, it, '받는 답이 빈칸의 말과 다름')
        elif drill == 'nom':
            src = it['src']
            for a in alts:
                w = a.split()
                lw = [x.lower() for x in w]
                if lw[0] in ('zum', 'zur', 'beim'):
                    c, det, rest = 'D', {'beim': 'zum'}.get(lw[0], lw[0]), w[1:]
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
                    elif lastb in ('hat', 'befürchtet', 'bedauern'):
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
            elif drill not in ('part', 'pattr') and (not re.match(r'^[A-ZÄÖÜ]|^1960 ', text) or text[-1] not in '.?!'):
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
                subj = text.split()[0] if not text.startswith(('Kennst du', 'Kannst du', 'Kommst du')) else 'du'
                own = {'Ich': 'ich', 'Wir': 'wir', 'du': 'du'}.get(subj)
                if own and m['who'] in (own, {'ich': 'wir', 'wir': 'ich', 'du': 'ihr'}[own]):
                    err(drill, it, '주어와 같은 사람(재귀대명사가 되어야 함)')
                if subj == 'du' and m['who'] == 'Sie':
                    err(drill, it, 'du에게 묻는 문장에 존칭 Sie')
                gc = gov_case(text[:text.index(it['fills'][0])] if text.index(it['fills'][0]) > 0 else '')
                vt = re.search(r'\b(besuche|kennst|fragt|vermisse|für|auf|ohne|helfen|gehört|danke|geht es|gefällt|mit|gebe|rufe|laden|mag|gesehen|holen|an|über|schmeckt|schreibt|zeige|steht|zu|von|bei|antwortet)\b', text, re.I)
                expc = {'besuche': 'A', 'kennst': 'A', 'fragt': 'A', 'vermisse': 'A', 'für': 'A', 'auf': 'A', 'ohne': 'A',
                        'rufe': 'A', 'laden': 'A', 'mag': 'A', 'gesehen': 'A', 'holen': 'A', 'an': 'A', 'über': 'A',
                        'schmeckt': 'D', 'schreibt': 'D', 'zeige': 'D', 'steht': 'D', 'zu': 'D', 'von': 'D', 'bei': 'D', 'antwortet': 'D',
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
                if m['c'] == 'D' and not re.search(r'\b(die|das|den|eine|einen|ein)\b', rest):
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
                    pm = re.search(r', (?:([a-zäöü]+) )?' + it['ans'] + ' ', text)   # 관계대명사 앞의 전치사가 정하는 격
                    pr = pm.group(1) if pm else None
                    if pr and ({'mit': 'D', 'in': 'D', 'von': 'D', 'bei': 'D', 'zu': 'D', 'auf': 'A', 'für': 'A'}.get(pr) != m['c']):
                        err(drill, it, '전치사와 격이 맞지 않음: ' + pr)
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
                       'mod': ('müssen' if pl else 'muss') + ' %s werden', 'mpt': ('mussten' if pl else 'musste') + ' %s werden',
                       'zst': ('sind' if pl else 'ist') + ' %s'}[m['tense']]
                if m['tense'] == 'zst' and m['v'] in ('abholen', 'finden', 'erklären'):
                    err(drill, it, '상태수동으로 쓰지 않기로 한 동사')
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
        for x in uniq[:60]:
            print('   ', x)
    if um_missing:
        print('사전에 없어 손 표 · 규칙으로 확인한 낱말:', ' '.join(sorted(um_missing)))
    return 1 if nerr else 0


if __name__ == '__main__':
    sys.exit(main())
