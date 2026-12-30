#!/usr/bin/env python3
"""SODA Lehrwerk · Mein Lernen(오늘 복습 · 내 단어 · 나의 학습 · 검색 · 목차의 Mein Lernen 칸) 빌드 도구.

다른 앱의 자료에서 이 기능들이 쓰는 파일을 만듭니다. 만든 파일은 직접 고치지 않습니다. 여러 번 실행해도 결과가 같습니다.
설명은 저장소 README 의 「Mein Lernen」에도 있습니다.

  python3 tools/lern_build.py            모두 실행(아래 순서)
  python3 tools/lern_build.py rec        assets/lern/rec-lib.js        ← tools/members-worker/worker.js 의 APP_LIST · APP_SKIP · recLib()
  python3 tools/lern_build.py links      grammatik/index.html 의 sx-links 블록(과 끝의 「이 과 연습하기」) ← Formentrainer 연습 · Fehlerklinik 문장 · Satzwerkstatt 문형 · Syntalab 과
                                         formentrainer/index.html 의 ft-satz(결과 화면의 「이 꼴로 문장 만들기」) · satzwerkstatt/index.html 의 sw-formen(문형 화면의
                                         「꼴부터 연습하기」) ← 이 파일의 FORM_SATZ · SATZ_FORM
                                         lesetraining/data/syntalab.js ← Lesetraining 문법 항목마다 맞는 Syntalab 과(규칙: GRAMMAR_RULES)
                                         --table 을 붙이면 모든 문법 항목이 어느 과에 이어졌는지 보여 줍니다
  python3 tools/lern_build.py hoer       meine-woerter/hoer/<지문 id>.json ← Hörtraining 지문의 낱말 뜻(체크한 단어를 내 단어로 옮길 때 씀)
  python3 tools/lern_build.py suche      suche/data/*                  ← 검색 색인(Vokalab · Syntalab · 전치사 · 전철 · 표현 카드 · 발음 훈련 · 독해 · 듣기 문장)
  python3 tools/lern_build.py track      학습 앱 페이지에 학습 시각 칸(assets/lern/track.js) 태그를 넣음(없는 페이지에만)
  python3 tools/lern_build.py tabs       학습 앱의 표지 · 목록 화면 아래에 나오는 하단 탭(assets/lern/tabs.js) 태그를 넣음
  python3 tools/lern_build.py stamp      네 화면 · 목차 · Lesetraining 이 부르는 js · css 의 ?v= 값을 파일 내용에 맞춤

언제 다시 실행하나
  - 회원 서버의 recLib · APP_LIST 를 고쳤을 때: rec
  - Formentrainer 연습 목록, Fehlerklinik 문장, Satzwerkstatt 문형 · 문장, Syntalab 과, Lesetraining 텍스트를 고치거나 더했을 때: links
  - Hörtraining 세트를 더하거나 낱말 뜻을 고쳤을 때: hoer
  - 단어 · 카드 · 텍스트를 고치거나 더했을 때: suche (색인이 예전 것이어도 검색 결과만 예전 것이고 다른 기능은 그대로 돌아갑니다)
  - 학습 앱을 새로 만들었을 때: TRACK_PAGES 에 더하고 track, TABS_PAGES 와 assets/lern/tabs.js 의 SHOW 에 더하고 tabs
  - assets/lern/ · wiederholung/ · meine-woerter/ · mein-lernen/ · suche/ · ausdruecke/ · aussprachetraining/ 의 js · css 를 고쳤을 때: stamp
    (assets/lern/mine.js 는 목차와 vokalab/index.html 이 부릅니다. SODA 캐기, README 「SODA 캐기」)

node 가 필요합니다(다른 앱의 js 자료를 읽을 때 씁니다).
"""
import hashlib
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def rd(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def wr(p, s):
    full = os.path.join(ROOT, p)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    old = None
    if os.path.exists(full):
        with open(full, encoding='utf-8') as f:
            old = f.read()
    if old != s:
        with open(full, 'w', encoding='utf-8', newline='\n') as f:
            f.write(s)
    return old != s


def node(code, *args):
    """node 로 js 를 실행해 표준 출력(JSON)을 돌려받습니다. 작업 폴더는 저장소 루트."""
    r = subprocess.run(['node', '-e', code] + list(args), cwd=ROOT, capture_output=True, text=True, encoding='utf-8')
    if r.returncode != 0:
        sys.exit('node 실패:\n' + r.stderr[-3000:])
    return json.loads(r.stdout)


# ───────────────────────── rec ─────────────────────────
def build_rec():
    src = rd('tools/members-worker/worker.js')
    m = re.search(r'const APP_LIST = (\[\n.*?\n\]);', src, flags=re.S)
    s = re.search(r'const APP_SKIP = (/.*?/);', src)
    f = re.search(r'\nfunction recLib\(\) \{\n.*?\n\}\n', src, flags=re.S)
    if not (m and s and f):
        sys.exit('rec: worker.js 에서 APP_LIST · APP_SKIP · recLib 를 찾지 못했습니다')
    lib = f.group(0).strip()
    # 회원관리 화면은 한국 시각으로 날짜를 나눕니다. 학습자 화면은 그 기기의 시각으로 나눕니다.
    kst = 'KST = 9 * 3600000'
    if lib.count(kst) != 1:
        sys.exit('rec: recLib 의 "%s" 가 한 번 나와야 합니다' % kst)
    lib = lib.replace(kst, 'KST = -new Date().getTimezoneOffset() * 60000')
    out = ('/* SODA Lehrwerk · 학습 기록 읽기 — tools/lern_build.py rec 가 tools/members-worker/worker.js 의\n'
           '   APP_LIST · APP_SKIP · recLib() 를 그대로 옮겨 적은 파일입니다. 직접 고치지 마세요.\n'
           '   다른 점 하나: 날짜를 한국 시각이 아니라 이 기기의 시각으로 나눕니다(KST 줄). */\n'
           '(function (W) {\n'
           "  'use strict';\n"
           '  var APP_LIST = ' + m.group(1).replace('\n', '\n  ').replace('\n]', '\n  ]') + ';\n'
           '  var APP_SKIP = ' + s.group(1) + ';\n'
           "  function appOf(k) {\n"
           "    if (typeof k !== 'string' || !k || APP_SKIP.test(k)) return '';\n"
           "    for (var i = 0; i < APP_LIST.length; i++) if (APP_LIST[i][3].test(k)) return APP_LIST[i][0];\n"
           "    return 'other';\n"
           '  }\n'
           '  var lib = (' + lib + ')();\n'
           '  W.SodaRec = { list: APP_LIST, appOf: appOf, summarize: lib.summarize, dur: lib.dur };\n'
           '})(typeof window !== "undefined" ? window : globalThis);\n')
    ch = wr('assets/lern/rec-lib.js', out)
    print('rec: assets/lern/rec-lib.js %s (%d자)' % ('고침' if ch else '그대로', len(out)))


# ───────────────────────── hoer ─────────────────────────
def hoer_data():
    src = rd('hoertraining/index.html')
    m = re.search(r'<script type="application/json" id="routine-data">(.*?)</script>', src, flags=re.S)
    if not m:
        sys.exit('hoer: hoertraining/index.html 에서 routine-data 를 찾지 못했습니다')
    return json.loads(m.group(1))


def build_hoer():
    """Hörtraining 지문마다 낱말 뜻 파일을 만듭니다:
    { id, lv, set, t(주제), tk(주제 한국어), v: { 표제 낱말: [뜻, 예문 번호] }, k: { 본문에 나온 꼴: 표제 낱말 }, s: [[예문, 해석]] }
    내 단어 화면이 「Hörtraining에서 체크한 단어」의 뜻을 찾을 때 그 앱의 lookup() 과 같은 순서로 씁니다(나온 꼴 → 소문자 꼴 → 표제 낱말)."""
    D = hoer_data()
    sec_of = {}
    for sec in D.get('sections', []):
        for ix in sec.get('items', []):
            sec_of[ix] = sec
    out_dir = 'meine-woerter/hoer'
    keep, changed, size = set(), 0, 0
    for ix, it in enumerate(D.get('items', [])):
        iid = it.get('id', '')
        if not re.fullmatch(r'[a-z0-9-]{3,60}', iid):
            sys.exit('hoer: 지문 id 가 파일 이름으로 쓸 수 없는 꼴입니다: %r' % iid)
        sec = sec_of.get(ix, {})
        label = str(sec.get('label', ''))
        lv = re.match(r'[ABC][12]', label or str(sec.get('id', '')))
        v, sents, six = {}, [], {}
        for key, e in (it.get('vocab') or {}).items():
            if not (isinstance(e, dict) and e.get('meaning')):
                continue
            ex = (e.get('example', ''), e.get('exampleKo', ''))
            if ex[0]:
                if ex not in six:
                    six[ex] = len(sents)
                    sents.append(list(ex))
                v[key] = [e['meaning'], six[ex]]
            else:
                v[key] = [e['meaning']]
        k = {}
        for tok, key in (it.get('vx') or {}).items():
            if key in v and tok != key:
                k[tok] = key
        for tok, key in (it.get('vl') or {}).items():
            if key in v and tok != key and tok not in k:
                k[tok] = key
        doc = {'id': iid, 'lv': lv.group(0) if lv else '', 'set': label, 't': it.get('topic', ''), 'tk': it.get('topicKo', ''), 'v': v, 'k': k, 's': sents}
        txt = json.dumps(doc, ensure_ascii=False, separators=(',', ':')) + '\n'
        size += len(txt.encode('utf-8'))
        if wr('%s/%s.json' % (out_dir, iid), txt):
            changed += 1
        keep.add(iid + '.json')
    full = os.path.join(ROOT, out_dir)
    gone = [f for f in os.listdir(full) if f.endswith('.json') and f not in keep]
    for f in gone:
        os.remove(os.path.join(full, f))
    print('hoer: %s/ 지문 %d개(고침 %d, 지움 %d), 모두 %.1f MB' % (out_dir, len(keep), changed, len(gone), size / 1e6))


# ───────────────────────── links ─────────────────────────
def syntalab_lessons():
    """Syntalab 과 번호 → 한국어 이름 (grammatik/index.html 의 sx-meta · sx-c1)"""
    src = rd('grammatik/index.html')

    def blk(i):
        m = re.search(r'<script type="application/json" id="%s">(.*?)</script>' % i, src, flags=re.S)
        if not m:
            sys.exit('links: grammatik/index.html 에 %s 가 없습니다' % i)
        return json.loads(m.group(1))
    out = {}
    for x in blk('sx-meta') + blk('sx-c1')['lessons']:
        out[x['n']] = x['ko']
    return out


# Lesetraining 문법 항목의 독일어 이름(term) → Syntalab 과. 위에서부터 처음 맞는 규칙을 씁니다.
# 값: 과 번호 · None(맞는 과 없음) · {레벨: 과}('*' = 그 밖의 레벨). 새 텍스트를 넣은 뒤 `links` 를 실행하면 맞는 규칙이 없는 이름을 알려 줍니다.
LOW = ('A1', 'A2', 'B1')
GRAMMAR_RULES = [
    # ── 아래 넓은 규칙보다 먼저 봐야 하는 이름 ──
    (r'^Fragewort welch-|^so ein-, solch-|^Mengenangaben: viele, manche', '22'),
    (r'^Konzessivsatz: so \+ Adjektiv', '44'),
    (r'^Präpositionen der Schriftsprache', '37'),
    (r'^Bedingungssatz mit sollte', '30'),
    (r'^Subjektives sollen', '36'),
    (r'^Modalsatz mit indem', '20'),
    (r'^Nominalisierte Adjektive nach|^Adjektive auf -los|^Adjektive aus Städtenamen', '35'),
    (r'^Richtungsadverbien', '11'),
    (r'^Zweiteiliger Konnektor', '19'),
    (r'^sich freuen auf/über', '34'),
    (r'^Ländernamen mit Artikel', '01'),
    (r'^Das Verb wissen|^viel, viele, ein paar|^zum \+ Mahlzeit|^Adjektive als Adverb|^Farben und Material|^zu zweit, zu dritt|^Ob … oder …|^je nach \+|'
     r'^Gradangaben|^Weiterführender Nebensatz mit wobei|^Abschwächende Ausdrücke|^Verben für Ursache|^Vergleiche mit gegenüber|^Konnektoren der Schriftsprache|'
     r'^Korrigierender Vergleich|^unabhängig davon|^Maßangaben mit um|^abgesehen von|^Verweiswörter', None),
    (r'Berichtete Rede|Heischesatz', '33'),
    (r'^Vorfeld: Objekt', {'B2': '45', 'C1': '45', '*': '06'}),
    (r'Relativsatz im Nachfeld', '29'),
    (r'Ersatzinfinitiv', '13'),
    (r'Passiv mit Modalverb \(auch Konjunktiv II', '42'),
    (r'Wunschsätze', '30'),
    (r'Attributiver Infinitiv|Infinitivgruppen mit Modalverb und im Passiv|^Infinitiv Perfekt', '28'),
    (r'Verbstellung im Nebensatz', '20'),
    (r'werden als Vollverb', '26'),
    (r'Artikelgebrauch', '01'),
    (r'Trennbare Verben im Imperativ', '11'),
    (r'Irreale Bedingungen ohne wenn', {'B1': '30', '*': '44'}),
    (r'Kausales Adverb nämlich', {'A1': None, 'A2': None, '*': '37'}),
    (r'Konjunktion solange', '27'),
    (r'Bedingung mit Frage', None),
    # ── 과가 없는 것(글의 종류 · 표현 · 수사) ──
    (r'Zukunft in der Vergangenheit|sollte als Zukunft|Erlebte Rede|^Redeeinleit|Rhetorische|Redemittel|Diskursmarker|Fachsprachliche|Kollokationen|Litotes|'
     r'Telegrammstil|Ellipse|Merkmale gesprochener|Definitionsformeln|Distanzierendes Zitieren|Gliederungssignale|Forderungen und Vorschläge|Meinung äußern|'
     r'Formelle E-Mail|Feste Wendungen der Verwaltungssprache|Verweiswörter der Amtssprache|Vorsichtige Aussagen|Wendungen der Bewertung|würdigende Wendungen|'
     r'Wortschatz des Bedeutungswandels|Zwillingsformeln|Redewendungen|Sprachen und Nationalitäten|Berufe: |Inhaltsangabe|Tempus(folge|gebrauch|wechsel)|'
     r'Rückverweise|Quellenangaben|Verben des Sagens|Ursachen benennen|Veränderungen|Gründe nennen|Einschränkende Bezugsangaben|Themenangabe|'
     r'finden \+ Akkusativ|Prädikativ|gelten als|als \+ Nomen|sich gezwungen sehen|sei es|geschweige denn|je nachdem|Linksversetzung|Nominalellipse|'
     r'Kommentaradverbien|Modalwörter|Kommentierende wie-Sätze|Fokuspartikeln|Die Partikel erst|erst als, erst \+|^auch$|Temporaladverbien|Temporalangaben im Akkusativ|'
     r'Akkusativ der Zeit|Adverbialer Akkusativ|Verben reihen|Feste Präpositionalgefüge|Vergleichende Wertung|Anteile angeben|Zahlen- und Vergleichsausdrücke|'
     r'Mengenangaben und Kongruenz|Integration von Anglizismen|Vermutungen ausdrücken', None),
    # ── C1 ──
    (r'Genitivus subiectivus', '39'),
    (r'Nominalstil|Nominalisierung', '38'),
    (r'Funktionsverbgefüge|Nomen-Verb-Verbindungen', {'A1': None, 'A2': None, '*': '40'}),
    (r'Gerundiv|Erweitertes Partizipialattribut|Partizipialkonstruktion|Partizipial- und Nominalgruppen|Partizipiale Fügungen', '41'),
    (r'bekommen-Passiv|Rezipientenpassiv', '42'),
    (r'Passiversatz', {'C1': '42', '*': '31'}),
    (r'Umschreibung der Modalverben', '43'),
    (r'Konzessive Konnektoren|Konzessivsätze|Konzessivsatz mit auch wenn|Konzessives mögen|Uneingeleiteter Konditionalsatz|Irreale Bedingungen ohne wenn|'
     r'Konditionale Präpositionen', '44'),
    (r'Apposition|Verben mit Genitivobjekt|Adjektive mit Kasusrektion|Präpositionen der Amts- und Rechtssprache|Präpositionen entgegen', '46'),
    (r'Ausklammerung|Nachfeld|Vorfeldbesetzung|Vorfeld: Objekt|Subjekt- und Objektsätze im Vorfeld', '45'),
    (r'Stellung des Reflexivpronomens', '17'),
    (r'Stellung von nicht', '09'),
    (r'Stellung von Dativ- und Akkusativobjekt|Dativ- und Akkusativobjekt im Satz|Objekte als Pronomen', '04'),
    (r'Mittelfeld', {'B2': '45', 'C1': '45', '*': '06'}),
    # ── 간접화법 · 추측 · 접속법 ──
    (r'Konjunktiv I(?!I)|[Ii]ndirekte[nr]? Rede|Indirekte Aufforderung', '33'),
    (r'Redewiedergabe mit dass', '20'),
    (r'Subjektive[r]? |zur Wiedergabe von Behauptungen', '36'),
    (r'Futur I und II als Vermutung|Futur', '26'),
    (r'nicht dass, ohne dass|als dass|ohne dass|anstatt dass|es sei denn|sofern|vorausgesetzt', '37'),
    (r'Konjunktiv II|[Ii]rreale|als ob|Ratschläge mit würde|Höfliche Bitten', '30'),
    # ── 수동 · 분사 · 관계문 ──
    (r'[Pp]assiv|Agens', '31'),
    (r'Partizip II ohne ge-', '12'),
    (r'Partizip|Nominalisierte Adjektive und Partizipien|Substantivierte Adjektive und Partizipien', '32'),
    (r'Relativ', '29'),
    # ── zu 부정형 ──
    (r'Infinitiv als Aufforderung', '05'),
    (r'[Nn]ominalisierter Infinitiv|Substantivierter Infinitiv', '35'),
    (r'Infinitiv|um … zu|Finalsatz|Finalsätze|Finalangaben|haben \+ zu|nicht brauchen|Modalitätsverben|Modifizierende Verben|\blassen\b|Korrelat „es“', '28'),
    # ── 시간의 종속절 · 시제 ──
    (r'Temporale Präpositionen|Zeitangaben|seit \+ Zeitangabe', '07'),
    (r'Temporal|als: temporale Konjunktion', '27'),
    (r'Plusquamperfekt', '26'),
    (r'werden \+', {'A1': '05', 'A2': '05', '*': '26'}),
    (r'Präsens', '05'),
    (r'Ersatzinfinitiv|Präteritum', '13'),
    (r'Perfekt im Nebensatz', '20'),
    (r'Perfekt', '12'),
    # ── 대명사 · 관사류 ──
    (r'Fragewort was für|Demonstrativ|Indefinitpronomen|jeder|ein- und kein- als Pronomen|Quantoren', '22'),
    # ── 비교 · 형용사 ──
    (r'Komparativ|Superlativ|Steigerung|desto|so \+ Adjektiv|sehr, zu|Adjektiv nach sein|Vergleichssätze mit als', '25'),
    (r'Adjektivdeklination nach bestimmtem', '23'),
    (r'Adjektivdeklination', '24'),
    (r'Adjektive mit Präposition|Nomen mit (festen )?Präposition', '34'),
    # ── 동사와 목적어 · 재귀 · es ──
    (r'Reflexive Verben mit Präposition|Reflexiv|Reziprokpronomen|sich \(Dativ\) etwas machen lassen', '17'),
    (r'Verben mit Präposition|Verben mit Dativ|Gehobene Verben mit Dativ|gefallen \+ Dativ|wehtun \+ Dativ|[Ff]este Ausdrücke mit es|unpersönliche[sm] es|'
     r'es als formales Subjekt|Das Pronomen es|Pronominaladverbien|Präpositionaladverb|es geht um|Unpersönliche Formulierungen|Korrelate', '18'),
    # ── 불변화사 · 단어 만들기 · 분리동사 ──
    (r'Antwort mit doch', '09'),
    (r'Modalpartikel', '21'),
    (r'Komposita', {'A1': '01', 'A2': '01', '*': '35'}),
    (r'Präfixverben|[Tt]rennbar', '11'),
    (r'Wortbildung|Adjektivbildung|Nomen auf -ung|Zusammengesetzte Adjektive', '35'),
    # ── 화법조동사 · 명령 ──
    (r'Empfehlungen: Imperativ|Imperativ', '05'),
    (r'Modalverb|müssen|mögen und möchten', '10'),
    # ── 접속사 · 종속절 ──
    (r'[Zz]weiteilige Konnektoren|nicht nur|sowohl|Doppelte Negation: weder', '19'),
    (r'Negation|nicht …, sondern|nur noch|schon, noch nicht', '09'),
    (r'Kausale Präpositionen', {'A1': '16', 'A2': '16', 'B1': '16', '*': '37'}),
    (r'Kausale Konnektoren: weil, denn, deshalb|Gegensatz mit aber|Konjunktionaladverb|denn \(Position 0\)|Reihenfolge:', '19'),
    (r'Kausal|Adversativ|Additive Konnektoren|Konsekutive Konnektoren|Gegensätze ausdrücken|Konditionale Konnektoren|Bedingung und Ausnahme', '37'),
    (r'Konsekutivs|Konditionalsatz|Bedingung mit Frage|Konzessivsatz mit obwohl|weil/obwohl|dass-Sätze|Subjekt- und Objektsätze|Indirekte Frage|Modalsätze mit indem|'
     r'Nebensätze|Verbstellung im Nebensatz|Satzgefüge', '20'),
    (r'Possessiv|Personalpronomen und Possessivartikel', '08'),
    (r'Personalpronomen|du und Sie', '04'),
    # ── 격 · 전치사 ──
    (r'Präpositionen mit Genitiv', {'A1': '16', 'A2': '16', 'B1': '16', 'B2': '37', 'C1': '46'}),
    (r'Genitiv|n-Deklination', '16'),
    (r'Wechselpräpositionen|Positionsverben|Wohin\?|Lokale Präpositionen|Ortsangaben|woher/wo/wohin|nach Hause|Präpositionen mit Dativ: Wo|Etagen', '15'),
    (r'Fragewörter wo\(r\)-', '18'),
    (r'Präposition|bei \+ Dativ', '14'),
    # ── 수 · 어순 · 기초 ──
    (r'Häufigkeit|Inversion|Satzglieder im Vorfeld|Akkusativobjekt auf Position 1|W-Fragen|Wortstellung', '06'),
    (r'Zahlen|Datum|Uhrzeit|Jahreszahlen|Preise', '07'),
    (r'Nomen ohne Artikel|Mengenangaben|Generischer Artikel', '01'),
    (r'Plural', '02'),
    (r'Akkusativ mit unbestimmtem Artikel|haben \+ Akkusativ', '03'),
    (r'Verben mit Vokalwechsel|Subjekt-Verb-Kongruenz', '05'),
]


def grammar_lesson(term, level):
    """(과 번호 또는 None, 규칙에 맞았는가)"""
    for pat, to in GRAMMAR_RULES:
        if re.search(pat, term):
            if isinstance(to, dict):
                to = to.get(level, to.get('*'))
            return to, True
    return None, False


# 변화 훈련(Formentrainer) ↔ 문장 강화(Satzwerkstatt). 적은 차례대로 나오고 셋까지만 적습니다.
# FORM_SATZ: 연습 → 그 꼴을 넣어 문장을 만드는 문형. 변화 훈련 결과 화면의 「이 꼴로 문장 만들기」.
#   짝이 없는 연습(그 꼴이 꼭 들어가는 문형이 없음): plural · indef · ord · adjk · praes · praet · plusq
FORM_SATZ = {
    'art': ['akk', 'datakk'], 'ein': ['kein', 'akk'], 'poss': ['akk', 'datakk'], 'pron': ['dat', 'mir'], 'dies': ['wasf'], 'refl': ['refl'],
    'dawo': ['pfrage', 'dapro'], 'rel': ['rel', 'relprap'],
    'praep': ['lokal', 'zeit2'], 'wechsel': ['ort'], 'ngen': ['nomen'], 'adjp': ['adjprap'], 'gpr': ['kurz', 'genprap'], 'nomb': ['fvg', 'infnom'],
    'appos': ['appos'], 'nom': ['kurz2', 'nomdass'], 'genx': ['gen', 'genprap'],
    'adjw': ['nomen'], 'adjm': ['nomen'], 'adjs': ['nomen'], 'adjx': ['nomen'], 'komp': ['komp', 'je'], 'adjn': ['adjnom'],
    'part': ['part', 'partadv'], 'pattr': ['gerundiv', 'part'], 'psatz': ['partsatz', 'partadv'],
    'modal': ['kmd', 'moechte'], 'imp': ['imp'], 'trenn': ['trenn', 'klprap'], 'perf': ['klammer'], 'fut': ['futur'],
    'k2': ['bitte', 'wunsch', 'wenn2'], 'k2v': ['wenn3'], 'pass': ['passiv', 'zustand'], 'zuinf': ['zuinf', 'umzu', 'esist'], 'k1': ['indir'],
    'modp': ['haette', 'lassen'], 'vermut': ['vermut'], 'passx': ['lassen2', 'bekom'], 'modx': ['umformen', 'modzu'],
}
# SATZ_FORM: 문형 → 그 문형을 쓰려면 먼저 알아야 할 꼴의 연습. 문장 강화 문형 화면의 「꼴부터 연습하기」. 어순 · 연결어처럼 꼴이 중심이 아닌 문형은 적지 않습니다.
SATZ_FORM = {
    'akk': ['art', 'ein', 'poss'], 'datakk': ['art', 'poss'], 'kein': ['ein'], 'dat': ['pron'], 'mir': ['pron'], 'mitte': ['pron'], 'wasf': ['dies'], 'refl': ['refl'],
    'pfrage': ['dawo'], 'dapro': ['dawo'], 'dadass': ['dawo'], 'rel': ['rel'], 'relprap': ['rel'],
    'lokal': ['praep'], 'zeit2': ['praep'], 'ort': ['wechsel'], 'nomen': ['adjx', 'ngen'], 'adjprap': ['adjp'], 'kurz': ['gpr'], 'genprap': ['gpr'], 'fvg': ['nomb'],
    'appos': ['appos'], 'kurz2': ['nom'], 'nomdass': ['nom'], 'gen': ['genx'],
    'komp': ['komp'], 'je': ['komp'], 'vergl': ['komp'], 'adjnom': ['adjn'], 'part': ['part'], 'partadv': ['part'], 'gerundiv': ['pattr'], 'partsatz': ['psatz'],
    'kmd': ['modal'], 'moechte': ['modal'], 'soll': ['modal'], 'imp': ['imp'], 'trenn': ['trenn'], 'klprap': ['trenn'], 'klammer': ['modal', 'trenn', 'perf'], 'futur': ['fut'],
    'bitte': ['k2'], 'wunsch': ['k2'], 'wenn2': ['k2'], 'alsob': ['k2', 'k2v'], 'v1': ['k2', 'k2v'], 'wenn3': ['k2v'], 'haette': ['modp'],
    'passiv': ['pass'], 'zustand': ['pass'], 'lassen2': ['passx'], 'bekom': ['passx'],
    'zuinf': ['zuinf'], 'umzu': ['zuinf'], 'esist': ['zuinf'], 'brauchen': ['zuinf'], 'scheinen': ['zuinf'], 'zutun': ['zuinf'], 'genug': ['zuinf'], 'zuum': ['zuinf'],
    'adjzu': ['zuinf'], 'modzu': ['zuinf'], 'umformen': ['modx'], 'indir': ['k1'], 'vermut': ['vermut'],
}


def put_json(page, bid, data, before):
    """page 안의 <script type="application/json" id="bid"> 표를 바꿉니다. 없으면 before 바로 앞에 넣습니다. 바뀌었으면 True"""
    block = '<script type="application/json" id="%s">%s</script>' % (bid, json.dumps(data, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    src = rd(page)
    pat = r'<script type="application/json" id="%s">.*?</script>' % re.escape(bid)
    if re.search(pat, src, flags=re.S):
        return wr(page, re.sub(pat, lambda m: block, src, count=1, flags=re.S))
    if src.count(before) != 1:
        sys.exit('links: %s 에 %s 가 한 번 나와야 합니다' % (page, before))
    return wr(page, src.replace(before, block + '\n' + before))


def form_satz(drills, structs):
    """변화 훈련 ↔ 문장 강화의 표를 두 앱의 index.html 에 넣습니다(ft-satz · sw-formen).
    drills: {연습 id: [레벨, 이름]}, structs: {문형 id: [레벨, 이름, 보기 문장]}. 이름은 두 앱의 자료에서 가져오므로 여기에는 id 만 적습니다."""
    for name, table, own, other in (('FORM_SATZ', FORM_SATZ, drills, structs), ('SATZ_FORM', SATZ_FORM, structs, drills)):
        for k, v in table.items():
            bad = [x for x in [k] if x not in own] + [x for x in v if x not in other]
            if bad or not v or len(v) > 3 or len(set(v)) != len(v):
                sys.exit('links: %s 의 %s 를 고치세요(없는 id: %s, 짝은 1–3개)' % (name, k, ', '.join(bad) or '없음'))
    a = put_json('formentrainer/index.html', 'ft-satz', {k: [[p] + structs[p] for p in FORM_SATZ[k]] for k in drills if k in FORM_SATZ}, '<script src="assets/data.js')
    b = put_json('satzwerkstatt/index.html', 'sw-formen', {k: [[d] + drills[d] for d in SATZ_FORM[k]] for k in structs if k in SATZ_FORM}, '<script src="assets/data.js')
    print('links: 변화 훈련 %d/%d가지 → 문장 강화, 문장 강화 %d/%d문형 → 변화 훈련%s' % (
        len(FORM_SATZ), len(drills), len(SATZ_FORM), len(structs), ' (고침)' if a or b else ' (그대로)'))
    print('   문형 짝이 없는 연습: ' + ' · '.join('%s(%s)' % (drills[k][1], k) for k in drills if k not in FORM_SATZ))


def build_links():
    lessons = syntalab_lessons()
    # Formentrainer: 연습마다 이어진 Syntalab 과(engine.js DRILLS 의 link). Fehlerklinik: 과마다 문장 수(data.js items 의 L)
    # Satzwerkstatt: 과마다 [문형 수, 문장 수](data.js structs 의 L, 문항의 s)
    info = node("""
      global.window = {};
      require('./formentrainer/assets/data.js');
      const E = require('./formentrainer/assets/engine.js').init(window.FTD);
      require('./fehlerklinik/assets/data.js');
      const ft = {}, fk = {};
      E.DRILLS.forEach(d => (d.link || []).forEach(n => { (ft[n] = ft[n] || []).push([d.id, d.ko]); }));
      window.FKD.items.forEach(x => { if (x.L) fk[x.L] = (fk[x.L] || 0) + 1; });
      require('./satzwerkstatt/assets/data.js');
      const sw = {}, swL = {};
      window.SWD.structs.forEach(s => { if (s.L) { swL[s.k] = s.L; (sw[s.L] = sw[s.L] || [0, 0])[0]++; } });
      window.SWD.items.forEach(x => { if (swL[x.s]) sw[swL[x.s]][1]++; });
      const fn = {}, sn = {};
      E.DRILLS.forEach(d => { fn[d.id] = [d.lv, d.ko]; });
      window.SWD.structs.forEach(s => { sn[s.k] = [s.l, s.tp, s.mini]; });
      const lese = {};
      ['a1', 'a2', 'b1', 'b2', 'c1'].forEach(l => require('./lesetraining/data/' + l + '.js'));
      Object.keys(window.LESE_DATA).forEach(lv => window.LESE_DATA[lv].forEach(t => { lese[t.id] = { lv: lv, g: t.grammar.map(g => g.term) }; }));
      process.stdout.write(JSON.stringify({ ft, fk, sw, lese, fn, sn }));
    """)
    table = {}
    for n in sorted(set(list(info['ft']) + list(info['fk']) + list(info['sw']))):
        if n not in lessons:
            sys.exit('links: Syntalab 에 없는 과 번호 %s (Formentrainer link, Fehlerklinik L 또는 Satzwerkstatt L)' % n)
        row = {}
        if n in info['ft']:
            row['ft'] = info['ft'][n]
        if n in info['fk']:
            row['fk'] = info['fk'][n]
        if n in info['sw']:
            row['sw'] = info['sw'][n]
        table[n] = row
    # 1) Syntalab: 과 끝의 「이 과 연습하기」가 읽는 표를 grammatik/index.html 에 넣습니다(sx-links). 바뀌면 sw.js 의 VERSION 도 맞춥니다.
    block = '<script type="application/json" id="sx-links">' + json.dumps(table, ensure_ascii=False, separators=(',', ':')) + '</script>'
    src = rd('grammatik/index.html')
    if '<script type="application/json" id="sx-links">' in src:
        new = re.sub(r'<script type="application/json" id="sx-links">.*?</script>', lambda m: block, src, count=1, flags=re.S)
    else:
        anchor = '<script type="application/json" id="sx-c1">'
        if src.count(anchor) != 1:
            sys.exit('links: grammatik/index.html 에 sx-c1 블록이 한 번 나와야 합니다')
        new = src.replace(anchor, block + '\n' + anchor)
    if wr('grammatik/index.html', new):
        subprocess.run([sys.executable, os.path.join(ROOT, 'grammatik', 'tools', 'pager-build.py')], check=True)
        print('links: grammatik/index.html 의 sx-links 를 고치고 sw.js VERSION 을 맞췄습니다')
    # 2) 변화 훈련 ↔ 문장 강화
    form_satz(info['fn'], info['sn'])
    # 3) Lesetraining: 텍스트의 문법 항목마다 맞는 Syntalab 과
    out, miss, n_link, n_all = {}, [], 0, 0
    for tid in sorted(info['lese']):
        t = info['lese'][tid]
        row = []
        for term in t['g']:
            n_all += 1
            to, hit = grammar_lesson(term, t['lv'])
            if not hit:
                miss.append('%s %s: %s' % (t['lv'], tid, term))
            if to and to not in lessons:
                sys.exit('links: 규칙이 없는 과 %s 를 가리킵니다 (%s)' % (to, term))
            row.append(to or 0)
            n_link += 1 if to else 0
        if any(row):
            out[tid] = row
    js = ('/* SODA LESETRAINING · 문법 항목마다 맞는 Syntalab 과 — tools/lern_build.py links 가 만듭니다(규칙은 그 파일의 GRAMMAR_RULES). 직접 고치지 마세요.\n'
          '   LESE_SX[텍스트 id] = [문법 항목 순서대로 과 번호, 맞는 과가 없으면 0], LESE_SXN[과 번호] = 과 이름 */\n'
          'window.LESE_SX=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'window.LESE_SXN=' + json.dumps(lessons, ensure_ascii=False, separators=(',', ':')) + ';\n')
    ch = wr('lesetraining/data/syntalab.js', js)
    print('links: Syntalab 과 %d개에 연습 연결(변화 훈련 %d과 · 오류 클리닉 %d과 · 문장 강화 %d과)' % (len(table), len(info['ft']), len(info['fk']), len(info['sw'])))
    print('links: lesetraining/data/syntalab.js %s — 문법 항목 %d개 중 %d개에 과 연결' % ('고침' if ch else '그대로', n_all, n_link))
    if miss:
        print('links: 맞는 규칙이 없는 문법 항목 %d개(GRAMMAR_RULES 에 규칙을 더하세요):' % len(miss))
        for m in miss:
            print('   ' + m)
    if '--table' in sys.argv:
        for tid in sorted(info['lese']):
            t = info['lese'][tid]
            for term in t['g']:
                print('%s\t%s\t%s' % (grammar_lesson(term, t['lv'])[0] or '--', t['lv'], term))


# ───────────────────────── suche ─────────────────────────
# 검색 색인. 한 번에 다 받지 않도록 나눕니다.
#   suche/data/w.json          Vokalab 단어(독일어 · 뜻 · 품사 · 다른 말). 검색을 시작하면 바로 받음
#   suche/data/wx-<레벨>.json  그 레벨 단어의 예문(w.json 과 같은 순서). 결과에 나온 레벨 것만 받음
#   suche/data/k.json          문법(Syntalab · 변화 훈련 · 오류 클리닉 유형 · Lesetraining 문법 설명), 전치사 · 전철 · 연어 · 표현, 뉘앙스, 학습법
#   suche/data/s-lese.json     Lesetraining 본문(문단마다 독일어 · 해석)
#   suche/data/s-hoer.json     Hörtraining 대본(줄마다 독일어 · 해석)
# 오류 클리닉의 틀린 문장은 넣지 않습니다(검색 결과에 틀린 독일어가 나오면 안 됨).

# Syntalab 과의 본문에서 굵게 쓴 낱말 가운데 색인에 넣는 것(문법 기능을 하는 낱말). 과마다 세 번 넘게 나온 것만 넣습니다.
SX_WORDS = set("""
weil da denn dass ob wenn als falls obwohl obgleich damit sodass indem bevor ehe nachdem während seit seitdem bis sobald solange sofern soweit
trotzdem dennoch deshalb deswegen darum daher also sonst außerdem zudem nämlich allerdings jedoch hingegen dagegen stattdessen folglich somit
aber oder sondern doch entweder weder noch sowohl zwar je desto umso nicht kein keine nie niemals nichts
man es sich einander selbst dessen deren denen wer was wo wohin woher wann warum wieso wie wessen wem wen welcher welche welches
dieser diese dieses jener jeder jede jedes mancher alle beide viele einige etwas jemand niemand irgend
werden wird wurde würde worden geworden hätte wäre sei seien habe können müssen dürfen sollen wollen mögen möchten lassen brauchen scheinen
zu um ohne statt anstatt außer
in an auf über unter vor hinter neben zwischen mit nach aus bei von seit gegenüber durch für gegen bis entlang
wegen trotz innerhalb außerhalb dank laut zufolge gemäß aufgrund infolge anhand mithilfe angesichts mangels hinsichtlich bezüglich
ja mal halt eben eigentlich wohl schon bloß nur ruhig etwa einfach vielleicht
darauf daran dafür darüber davon damit dabei dazu worauf woran wofür worüber wovon womit wobei wozu hier dort hin her
sehr gern lieber am liebsten mehr meisten als wie so genauso
""".split())


def _strip_tags(h):
    h = re.sub(r'<[^>]+>', ' ', h)
    for a, b in (('&amp;', '&'), ('&lt;', '<'), ('&gt;', '>'), ('&quot;', '"'), ('&#39;', "'"), ('&nbsp;', ' '), ('\u2060', ''), ('\u00ad', '')):
        h = h.replace(a, b)
    return re.sub(r'\s+', ' ', h).strip()


def _syntalab_index(lessons):
    """과마다 [번호, 한국어 이름, 독일어 이름, 소제목들, 굵게 쓴 문법 낱말과 횟수]"""
    src = rd('grammatik/index.html')

    def blk(i):
        m = re.search(r'<script type="application/json" id="%s">(.*?)</script>' % i, src, flags=re.S)
        return json.loads(m.group(1)) if m else None
    meta = blk('sx-meta') + blk('sx-c1')['lessons']
    out = []
    for m in meta:
        html = json.loads(rd('grammatik/' + m['src'].split('?')[0]))
        html = re.split(r'<section[^>]*class="[^"]*\b(?:quiz|sol)\b', html)[0]          # 연습 문제 · 정답 부분은 뺌
        heads = []
        for tag, attrs, body in re.findall(r'<(h[23])([^>]*)>(.*?)</\1>', html, flags=re.S):
            if re.search(r'sum-title|sol-title', attrs):
                continue
            t = _strip_tags(body)
            if not t or re.match(r'(한국어로 먼저 보기|가장 많이 하는 실수|참고$|바로 쓰는 문장|이 과 정리)', t):
                continue
            if t not in heads:
                heads.append(t)
        cnt = {}
        for body in re.findall(r'<strong[^>]*>(.*?)</strong>', html, flags=re.S):
            for w in re.findall(r'[A-Za-zÄÖÜäöüß]+', _strip_tags(body)):
                w = w.lower()
                if w in SX_WORDS:
                    cnt[w] = cnt.get(w, 0) + 1
        kw = ' '.join('%s:%d' % (w, c) for w, c in sorted(cnt.items(), key=lambda x: (-x[1], x[0])) if c >= 3)
        out.append([m['n'], m['ko'], m.get('de', ''), ' | '.join(heads), kw])
    return out


def _lernmethoden_index():
    out = []
    d = os.path.join(ROOT, 'lernmethoden', 'src')
    for fn in sorted(os.listdir(d)):
        if not fn.endswith('.txt'):
            continue
        txt = rd('lernmethoden/src/' + fn)
        head, _, body = txt.partition('\n---\n')
        h = dict((k.strip(), v.strip()) for k, _, v in (ln.partition(':') for ln in head.split('\n')) if v)
        if not h.get('id') or not h.get('title'):
            continue
        heads = [re.sub(r'^\d+\.\s*', '', x.strip()) for x in re.findall(r'^##\s+(.+)$', body, flags=re.M)]
        out.append([h['id'], h['title'], h.get('sum', ''), ' | '.join(heads)])
    return out


def _fold(s):
    """suche/app.js 의 fold() 와 같은 규칙"""
    s = s.lower()
    for a, b in (('ä', 'a'), ('ö', 'o'), ('ü', 'u'), ('ß', 'ss')):
        s = s.replace(a, b)
    return re.sub(r'\s+', ' ', s).strip()


def _verb_forms(ftv):
    """변화형 → 원형(ging → gehen). Formentrainer 의 동사표와 Syntalab 부록의 불규칙 동사표에서 모읍니다."""
    out = {}

    def add(form, inf):
        form = re.sub(r'^(ist|hat|sich)\s+', '', form.strip())
        k = _fold(form)
        if not k or ' ' in k or k == _fold(inf) or not re.match(r'^[a-z]+$', k):
            return
        out.setdefault(k, inf)
    for inf, forms in ftv:
        for f in forms:
            for x in str(f or '').split('|'):
                add(x, inf)
    html = json.loads(rd('grammatik/lessons/anhang.json'))
    m = re.search(r'<h3[^>]*>\s*불규칙 동사 — 원형.*?</h3>(.*?)</table>', html, flags=re.S)
    if m:
        for row in re.findall(r'<tr>(.*?)</tr>', m.group(1), flags=re.S):
            td = [_strip_tags(x) for x in re.findall(r'<td[^>]*>(.*?)</td>', row, flags=re.S)]
            if len(td) >= 3 and re.match(r'^[a-zäöüß]+$', td[0]):
                add(td[1], td[0])
                add(td[2], td[0])
    return out


def _endungen(t):
    """한국어 말끝을 찾을 때 견줄 꼴: ~ㄹ까 봐 → 할까 봐;할까봐;ㄹ까 봐. ausdruecke/assets/engine.js 의 ends 와 같은 규칙"""
    out = []
    for x in re.split(r',\s*', re.sub(r'\s*\([^)]*\)', '', t)):
        x = re.sub(r'\s+', ' ', re.sub(r'~(?=하|했)|[…?]', '', x)).strip()
        voll = re.sub(r'~(?=\S)', '하', x.replace('~아/어', '해').replace('~ㄹ', '할').replace('~ㄴ', '한')).replace('~', '').strip()
        for y in (voll, voll.replace(' ', ''), re.sub(r'\s+', ' ', x.replace('~아/어', '').replace('~', '')).strip()):
            if len(y) > 1 and y not in out:
                out.append(y)
    return ';'.join(out)


def build_suche():
    raw = node(r"""
      const fs = require('fs');
      global.window = {};
      function between(file, start, end, ret) {
        const t = fs.readFileSync(file, 'utf8'), i = t.indexOf(start), j = t.indexOf(end, i);
        if (i < 0 || j < 0) throw new Error(file + ': ' + start + ' … ' + end + ' 를 찾지 못했습니다');
        return (new Function(t.slice(i, j) + ';return ' + ret + ';'))();
      }
      const out = {};
      require('./vokalab/data/words.js');
      const kombi = g => [].concat.apply([], window.VOKA_DATA.levels.filter(L => L.cat === 'kombi' && L.grp === g).map(L => L.words.map(w => [w.de, w.ko.replace(/ · \[[^\]]+\]$/, ''), w.ex, w.exKo, w.lv])));
      out.vp = kombi('verben'); out.nv = kombi('nomen');   // Vokalab 의 결합 표현은 단어가 아니라 표현으로 찾음
      out.voka = window.VOKA_DATA.levels.filter(L => L.cat !== 'kombi').map(L => ({ id: L.id, label: L.label, words: L.words.map(w => [w.de, w.ko, w.ex || '', w.exKo || '', (w.deAlt || []).concat(w.koAlt || [])]) }));
      ['redemittel', 'msg', 'muster', 'mir', 'genitiv', 'redewendung', 'adjektiv', 'business'].forEach(k => require('./ausdruecke/data/' + k + '.js'));   // 표현 카드의 여덟 묶음
      out.an = window.AUSD.adjektiv.cards;
      out.rw = window.AUSD.redewendung.cards;
      out.mi = window.AUSD.mir.cards;
      out.mu = window.AUSD.muster.cards;
      out.ge = window.AUSD.genitiv.cards;
      out.rm = window.AUSD.redemittel.cards;
      out.kw = { chapters: window.AUSD.msg.chapters, cards: window.AUSD.msg.cards };
      out.bd = { chapters: window.AUSD.business.chapters, cards: window.AUSD.business.cards };
      out.pp = between('praepositionen/index.html', 'const P=[', '\nconst PAIRS=[', 'P').map(e => ({ p: e.p, c: e.c, lv: e.lv, core: e.core, s: e.s }));
      const d = 'praefixe/src/daten/';
      const pf = (new Function('const P=[],F=[],V=[],Q=[],IL={};\n' + fs.readdirSync(d).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(d + f, 'utf8')).join('\n') + ';return {P,F};'))();
      out.px = pf.P.map(e => ({ k: e.k, p: e.p, g: e.g, lv: e.lv, core: e.core, s: e.s.map(s => ({ v: s.v, ty: s.ty || '' })) }));
      out.pf = pf.F.map(f => ({ v: f.v, ko: f.ko, lv: f.lv, it: f.it.map(x => [x[0], x[1], x[3]]) }));
      fs.readdirSync('nuancentraining/data').filter(f => f.endsWith('.js')).sort().forEach(f => require('./nuancentraining/data/' + f));
      out.nu = window.NU_SETS.map(s => ({ id: s.id, word: s.word, ko: s.ko, cards: [].concat.apply([], s.levels.map(l => l.cards.map(c => [c.w, c.ko, c.nu || '']))) }));
      require('./formentrainer/assets/data.js');
      out.ft = require('./formentrainer/assets/engine.js').init(window.FTD).DRILLS.map(x => [x.id, x.ko, x.de || '', x.sub || '', x.lv || '']);
      out.ftv = Object.keys(window.FTD.verbs).map(k => { const v = window.FTD.verbs[k]; return [k, [].concat(v.prs || [], v.prt || [], [v.pp || ''], (v.k2 && Array.isArray(v.k2.syn)) ? v.k2.syn : [])]; });
      require('./fehlerklinik/assets/data.js');
      require('./aussprachetraining/data/laute.js');
      out.au = window.AUS_DATA.units.map(u => [u.id, u.t, u.de, u.k]);   // 발음 훈련의 소리
      require('./aussprachetraining/data/texte.js');
      out.at = window.AUS_TEXTE.levels.map(l => [l[0], l[3], l[2]]).concat(window.AUS_TEXTE.texte.map(t => [t.id, t.t, t.de]));   // 발음 훈련의 레벨과 글
      out.fk = window.FKD.types.map(t => [t.k, t.ko, t.de || '', t.sub || '']);
      // 문장 강화의 문형: [id, 이름, 이름 · 풀이에 나온 독일어 낱말(' / '로 이음), 묶음 · 풀이, 레벨, 보기 문장]
      require('./satzwerkstatt/assets/data.js');
      const swFam = {}; window.SWD.fams.forEach(f => { swFam[f.k] = f.ko; });
      out.sw = window.SWD.structs.map(s => {
        const de = [], t2 = String(s.t2 || ''), plain = h => h.replace(/<[^>]+>/g, '');
        (String(s.t1) + ' ' + t2).replace(/<span lang="de">([^<]*)<\/span>/g, (m, w) => { w = w.replace(/\s*(\.\.\.|…)\s*/g, ' ').trim(); if (w.length > 1 && de.indexOf(w) < 0) de.push(w); return m; });
        const more = [swFam[s.f], /lang="de"/.test(t2) ? '' : plain(t2), s.ko].filter(Boolean).join(' · ');
        return [s.k, s.tp, de.join(' / '), more, s.l, s.mini];
      });
      ['a1', 'a2', 'b1', 'b2', 'c1'].forEach(l => require('./lesetraining/data/' + l + '.js'));
      out.lese = [];
      Object.keys(window.LESE_DATA).forEach(lv => window.LESE_DATA[lv].forEach(t => out.lese.push({ id: t.id, lv: lv, no: t.no, title: t.title,
        p: t.paragraphs.map(p => [p.de, p.ko || '']), g: t.grammar.map(g => [g.term, g.title]) })));
      const h = fs.readFileSync('hoertraining/index.html', 'utf8');
      const R = JSON.parse(/<script type="application\/json" id="routine-data">([\s\S]*?)<\/script>/.exec(h)[1]);
      const sec = {}; R.sections.forEach(s => { sec[s.id] = s; });
      out.hoer = R.items.map(it => ({ id: it.id, sec: (sec[it.sec] || {}).label || '', topic: it.topic || '', l: (it.lines || []).map(l => [l.text, l.ko || '']) }));
      process.stdout.write(JSON.stringify(out));
    """)
    dd = 'suche/data/'
    sizes = {}

    def put(name, obj):
        s = json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
        wr(dd + name, s + '\n')
        sizes[name] = len(s.encode('utf-8'))

    # ── 단어 ──
    pos_list, levels = [], []
    for L in raw['voka']:
        w, wx = [], []
        for de, ko, ex, exko, alt in L['words']:
            m = re.match(r'^(.*?) · \[([^\]]+)\]$', ko)
            k, pos = (m.group(1), m.group(2)) if m else (ko, '')
            if pos not in pos_list:
                pos_list.append(pos)
            row = [de, k, pos_list.index(pos)]
            if alt:
                row.append(';'.join(alt))
            w.append(row)
            wx.append([ex, exko])
        levels.append({'id': L['id'], 'label': L['label'], 'w': w})
        put('wx-%s.json' % L['id'], wx)
    put('w.json', {'v': 1, 'pos': pos_list, 'L': levels})

    # ── 문법 · 표현 ──
    lessons = syntalab_lessons()
    K = {'v': 1}
    K['sx'] = _syntalab_index(lessons)
    K['ft'] = raw['ft']
    K['fk'] = raw['fk']
    K['sw'] = raw['sw']
    K['au'] = raw['au']
    K['at'] = raw['at']
    lg = []
    for t in raw['lese']:
        for term, title in t['g']:
            to, _ = grammar_lesson(term, t['lv'])
            lg.append([term, title, t['lv'], '%s/%02d' % (t['lv'].lower(), t['no']), to or ''])
    K['lg'] = lg
    pp = []
    for e in raw['pp']:
        ex = next((x for x in e['s'] if x[0] != '동사'), e['s'][0] if e['s'] else ['', '', ''])
        pp.append([e['p'], e['core'], e['c'], e['lv'], ex[1], ex[2]])
    K['pp'] = pp
    K['px'] = [[e['k'], e['p'], e['core'], e['lv']] for e in raw['px']]
    pv, seen = [], set()
    for e in raw['px']:
        base = '분리' if e['g'] in ('sep1', 'sep2') else '비분리' if e['g'] == 'ins' else ''
        for s_ in e['s']:
            ty = ('' if s_['ty'] == '-' else s_['ty']) if s_['ty'] else base
            for part in (s_['v'].split('|') if s_['v'] else []):
                w, _, g = part.partition('=')
                if (w, g) not in seen:
                    seen.add((w, g))
                    pv.append([w, g, 'p/' + e['k'], ty])
    have = set(x[0] for x in pv)
    for f in raw['pf']:
        for w, ty, g in f['it']:
            if w not in have and (w, g) not in seen:
                seen.add((w, g))
                pv.append([w, g, 'f/' + f['v'], ty])
    K['pv'] = pv
    K['vp'] = raw['vp']
    K['nv'] = raw['nv']
    ohne = lambda t: re.sub(r'[\[\]{}]', '', t)      # 외울 말의 표시([ ] · { })를 뺌
    K['an'] = [[ohne(c[3]), c[4], ohne(c[5]), c[6], c[2]] for c in raw['an']]
    K['rw'] = [[ohne(c[3]), c[4], ohne(c[6]), c[7], c[2], c[5], c[8]] for c in raw['rw']]
    K['mi'] = [[ohne(c[3]), c[4], ohne(c[7]), c[8], c[2], c[5], c[6].split(' · ')[0]] for c in raw['mi']]      # 끝은 동사의 기본형
    K['mu'] = [[ohne(c[4]), ohne(c[5]), ohne(c[7]), ohne(c[8]), c[2], c[6], _endungen(c[3])] for c in raw['mu']]      # 끝은 한국어 말끝을 찾을 꼴
    K['ge'] = [[ohne(c[3]), c[4], ohne(c[6]), c[7], c[2], c[8]] for c in raw['ge']]      # 끝은 1격
    K['rm'] = [[c[2], ' / '.join(c[3]), c[5], c[6], c[1], c[0]] for c in raw['rm']]
    kw_lv = ['', 'A2 · B1', 'B1 · B2', 'B2 · C1']

    def dialog(c):          # 표현이 들어 있는 대화 줄(없으면 첫 줄)
        lines = c[6] if len(c) > 6 and isinstance(c[6], list) else []
        hit = next((x for x in lines if c[4].lower().strip('?!. ') in x[1].lower()), lines[0] if lines else None)
        return (hit[1], hit[2]) if hit else ('', '')
    K['kw'] = [[c[4], c[5], kw_lv[c[2]] if isinstance(c[2], int) and c[2] < len(kw_lv) else '', raw['kw']['chapters'][c[1]][1]] + list(dialog(c)) for c in raw['kw']['cards']]
    K['bd'] = [[c[4], c[5], c[2], raw['bd']['chapters'][c[1]][2]] + list(dialog(c)) for c in raw['bd']['cards']]
    nu, seen = [], set()
    for s_ in raw['nu']:
        for w, ko, n in s_['cards']:
            if (s_['id'], w) not in seen:
                seen.add((s_['id'], w))
                nu.append([w, ko, s_['id'], s_['word'], n])
    K['nu'] = nu
    K['lm'] = _lernmethoden_index()
    K['vf'] = _verb_forms(raw['ftv'])
    put('k.json', K)

    # ── 문장 ──
    src, rows = [], []
    for t in raw['lese']:
        src.append(['Lesetraining %s %02d · %s' % (t['lv'], t['no'], t['title']), 'lesetraining/#/%s/%02d' % (t['lv'].lower(), t['no']), t['lv']])
        for de, ko in t['p']:
            rows.append([de, ko, len(src) - 1])
    put('s-lese.json', {'v': 1, 'src': src, 'p': rows})
    src, rows = [], []
    for it in raw['hoer']:
        lv = (re.match(r'([ABC][12])', it['sec']) or [None, ''])[1] if it['sec'] else ''
        src.append(['Hörtraining %s · %s' % (it['sec'], it['topic']), 'hoertraining/', lv])
        for de, ko in it['l']:
            if de:
                rows.append([de, ko, len(src) - 1])
    put('s-hoer.json', {'v': 1, 'src': src, 'p': rows})

    # 예전 레벨 파일이 남아 있으면 지움(레벨을 뺀 경우)
    keep = set(sizes)
    for fn in os.listdir(os.path.join(ROOT, dd)):
        if fn.endswith('.json') and fn not in keep:
            os.remove(os.path.join(ROOT, dd, fn))
    # 색인 지문: 색인이 바뀌면 브라우저가 새로 받도록 suche/app.js 가 ?v= 로 붙임
    sig = hashlib.md5(''.join('%s:%s;' % (k, hashlib.md5(open(os.path.join(ROOT, dd, k), 'rb').read()).hexdigest()) for k in sorted(sizes)).encode()).hexdigest()[:10]
    wr('suche/data/version.js', '/* tools/lern_build.py suche 가 만듭니다 */\nwindow.SUCHE_V="%s";\n' % sig)
    print('suche: 단어 %d개 · 문법/표현 %d개 · 문장 %d개 (지문 %s)' % (
        sum(len(L['w']) for L in levels), sum(len(v) for k, v in K.items() if k not in ('v', 'vf')),
        sum(len(json.loads(rd(dd + n))['p']) for n in ('s-lese.json', 's-hoer.json')), sig))
    for k in sorted(sizes):
        print('   %-16s %7.1f KB' % (k, sizes[k] / 1024))


# ───────────────────────── track ─────────────────────────
# 학습 시각 칸(assets/lern/track.js)을 부르는 학습 앱 페이지. 「나의 학습」의 학습 시간과 목차의 「이어서 하기」가 이 기록을 씁니다.
# 태그가 없는 페이지에만 넣으므로 여러 번 실행해도 됩니다. 앱을 새로 만들면 여기와 track.js 의 IDS, core.js 의 APPS 에 더합니다.
# praefixe 는 src/shell.html 을 고친 뒤 praefixe/build.py 로 index.html 을 다시 만듭니다.
TRACK_TAG = '<script id="soda-track" src="../assets/lern/track.js" async></script>'
TRACK_PAGES = [
    'grammatik/index.html', 'formentrainer/index.html', 'fehlerklinik/index.html', 'satzwerkstatt/index.html',
    'lesetraining/index.html', 'hoertraining/index.html', 'diktattraining/index.html', 'schreibtraining/index.html',
    'sprechtraining/index.html', 'aussprachetraining/index.html', 'sprechen/index.html', 'nuancentraining/index.html',
    'vokalab/index.html', 'praepositionen/index.html', 'praefixe/src/shell.html', 'ausdruecke/index.html',
    'wiederholung/index.html', 'meine-woerter/index.html',
]


def _hoer_sw():
    """hoertraining/sw.js 의 VERSION 을 페이지 내용에 맞춤(hoertraining/tools/sets.py merge 와 같은 식)."""
    page, sw = rd('hoertraining/index.html'), rd('hoertraining/sw.js')
    blank = re.sub(r"const VERSION = '[0-9a-f]+';", "const VERSION = '';", sw)
    ver = hashlib.sha256((page + blank).encode('utf-8')).hexdigest()[:10]
    return wr('hoertraining/sw.js', re.sub(r"const VERSION = '[0-9a-f]+';", "const VERSION = '%s';" % ver, sw))


def build_track():
    done = []
    for page in TRACK_PAGES:
        src = rd(page)
        if 'id="soda-track"' in src:
            continue
        m = re.search(r'<script id="soda-sync"[^>]*></script>', src) or re.search(r'<meta charset="?[Uu][Tt][Ff]-8"?\s*/?>', src)
        if not m:
            sys.exit('track: %s 에서 넣을 자리(soda-sync 태그나 meta charset)를 찾지 못했습니다' % page)
        tag = TRACK_TAG if m.group(0).startswith('<script') else '\n' + TRACK_TAG
        wr(page, src[:m.end()] + tag + src[m.end():])
        done.append(page)
    if 'grammatik/index.html' in done:
        subprocess.run([sys.executable, os.path.join(ROOT, 'grammatik', 'tools', 'pager-build.py')], check=True, stdout=subprocess.DEVNULL)
    if 'praefixe/src/shell.html' in done:
        subprocess.run([sys.executable, os.path.join(ROOT, 'praefixe', 'build.py')], check=True, stdout=subprocess.DEVNULL)
    hs = _hoer_sw()
    print('track: 태그를 넣은 페이지 %d개%s%s' % (len(done), ' (' + ', '.join(done) + ')' if done else '', ' · hoertraining/sw.js VERSION 고침' if hs else ''))


# ───────────────────────── tabs ─────────────────────────
# 하단 탭(assets/lern/tabs.js)을 부르는 페이지. ?v= 를 붙이지 않는 까닭은 track 과 같습니다(서비스워커가 저장하지 않아 늘 새 파일이 옴).
# 교재 · 공부법처럼 index.html 을 틀로 만드는 앱은 틀(tools/shell.html, lernmethoden/build.py)과 지금 페이지에 함께 넣어, 다시 빌드해도 남게 합니다.
# 모의고사(testdaf, dtz)와 말하기 실전 연습(sprechen)에는 넣지 않습니다(Goethe · telc 모의고사는 다른 저장소).
TABS_TAG = '<script id="soda-tabs-js" src="../assets/lern/tabs.js" async></script>'
TABS_PAGES = [p for p in TRACK_PAGES if p != 'sprechen/index.html'] + [
    'mein-lernen/index.html', 'suche/index.html', 'pdf/index.html', 'autor/index.html',
    'kinder/tools/shell.html', 'kinder/index.html', 'jugend/tools/shell.html', 'jugend/index.html',
    'erwachsene/tools/shell.html', 'basis/index.html', 'studium/index.html', 'beruf/index.html',
    'lernmethoden/build.py', 'lernmethoden/index.html',
]


def build_tabs():
    done = []
    for page in TABS_PAGES:
        src = rd(page)
        if 'id="soda-tabs-js"' in src:
            continue
        # 학습 시각 칸 태그 → soda-sync 태그 → meta charset 순서로 찾아 그 바로 뒤에. lernmethoden/build.py 는 마지막 것이 목차 페이지의 틀
        at = None
        for rx in (r'<script id="soda-track"[^>]*></script>', r'<script id="soda-sync"[^>]*></script>', r'<meta charset="?[Uu][Tt][Ff]-8"?\s*/?>'):
            hit = list(re.finditer(rx, src))
            if hit:
                at = hit[-1].end()
                break
        if at is None:
            sys.exit('tabs: %s 에서 넣을 자리(soda-track · soda-sync 태그나 meta charset)를 찾지 못했습니다' % page)
        wr(page, src[:at] + TABS_TAG + src[at:])
        done.append(page)
    if 'grammatik/index.html' in done:
        subprocess.run([sys.executable, os.path.join(ROOT, 'grammatik', 'tools', 'pager-build.py')], check=True, stdout=subprocess.DEVNULL)
    if 'praefixe/src/shell.html' in done:
        subprocess.run([sys.executable, os.path.join(ROOT, 'praefixe', 'build.py')], check=True, stdout=subprocess.DEVNULL)
    hs = _hoer_sw()
    print('tabs: 태그를 넣은 파일 %d개%s%s' % (len(done), ' (' + ', '.join(done) + ')' if done else '', ' · hoertraining/sw.js VERSION 고침' if hs else ''))


# ───────────────────────── stamp ─────────────────────────
# 이 도구가 만든 파일 · 공통 모듈을 부르는 페이지. 그 안의 ?v= 값을 파일 내용의 지문으로 바꿉니다(고친 파일만 브라우저가 새로 받음).
STAMP_PAGES = ['wiederholung/index.html', 'meine-woerter/index.html', 'mein-lernen/index.html', 'suche/index.html', 'pdf/index.html', 'autor/index.html', 'ausdruecke/index.html',
               'aussprachetraining/index.html', 'index.html', 'lesetraining/index.html', 'vokalab/index.html']   # vokalab: SODA 캐기 공통 모듈(assets/lern/mine.js)
STAMP_OWN = ('wiederholung/', 'meine-woerter/', 'mein-lernen/', 'suche/', 'pdf/', 'ausdruecke/', 'aussprachetraining/', 'assets/lern/', 'lesetraining/data/syntalab.js')


def build_stamp():
    n = 0
    for page in STAMP_PAGES:
        path = os.path.join(ROOT, page)
        if not os.path.exists(path):
            continue
        src = rd(page)
        base = os.path.dirname(page)

        def sub(m):
            rel = os.path.normpath(os.path.join(base, m.group(2))).replace(os.sep, '/')
            if not rel.startswith(STAMP_OWN) or not os.path.exists(os.path.join(ROOT, rel)):
                return m.group(0)
            return m.group(1) + m.group(2) + '?v=' + hashlib.md5(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:10]
        new = re.sub(r'((?:src|href)=")([^"?#]+\.(?:js|css))\?v=[0-9a-z]*', sub, src)
        if wr(page, new):
            n += 1
    print('stamp: %d개 페이지의 ?v= 를 고쳤습니다' % n)


STEPS = {'rec': build_rec, 'links': build_links, 'hoer': build_hoer, 'suche': build_suche, 'track': build_track, 'tabs': build_tabs, 'stamp': build_stamp}


def main():
    want = [a for a in sys.argv[1:] if not a.startswith('--')] or list(STEPS)
    for w in want:
        if w not in STEPS:
            sys.exit('모르는 단계: %s (쓸 수 있는 단계: %s)' % (w, ', '.join(STEPS)))
    for w in want:
        STEPS[w]()


if __name__ == '__main__':
    main()
