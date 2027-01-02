"""lehrbuch.py: 청소년 교재(jugend)와 성인 교재 세 권(erwachsene)의 도구가 함께 쓰는 부분 (2027.01.02)

  훈련표      과 마지막 순서에 놓는 「Trainingsplan」. 자료는 각 교재의 tools/training.json
              「새로 하는 훈련」 은 training.json 의 것, 「다시 하는 훈련」 은 zweite() 가 앞 과의 훈련에서 만든다
              (두 과 앞의 글 · 듣기 · 쓰기 · 대화를 다른 방법으로 한 번 더, 한 과 앞의 문법은 변화 훈련 · 문장 강화 · 오류 클리닉으로)
  도달 확인   과와 단계 평가 끝의 「Bereit?」. 낱말 확인 · 연습 문제 · 훈련표를 얼마나 채웠는지 보여 준다 (셈은 lektion.js)
  낱말 복습   <교재>/woerter/ 화면과 낱말 자료 <교재>/woerter.json (화면 동작은 assets/lehrbuch/woerter.js)

lektion.py 가 불러 씁니다. 혼자 실행하지 않습니다.
"""
import html, json, os, re

E = lambda s: html.escape(str(s), quote=True)
ART = {  # 종류: (독일어 이름, 주소, 훈련 앱 이름)
    'gr': ('Grammatik', 'grammatik/#/U%s', 'Grammatikübungen'), 'le': ('Lesen', 'lesetraining/#/%s', 'Lesetraining'), 'ho': ('Hören', 'hoertraining/#/%s', 'Hörtraining'),
    'di': ('Diktat', 'diktattraining/#/%s', 'Diktattraining'), 'sc': ('Schreiben', 'schreibtraining/#/%s', 'Schreibtraining'), 'sp': ('Sprechen', 'sprechtraining/#/%s', 'Sprechtraining'),
    'au': ('Aussprache', 'aussprachetraining/#/%s', 'Aussprachetraining'),
    'fo': ('Formen', 'formentrainer/#/d/%s', 'Formentrainer'), 'sa': ('Sätze', 'satzwerkstatt/#/L/%s', 'Satzwerkstatt'), 'fk': ('Fehler', 'fehlerklinik/#/L/%s', 'Fehlerklinik')}
NOCH = {  # 다시 하는 훈련: 첫 훈련의 종류 -> (이름, 하는 법, 레벨마다의 분)
    'le': ('le2', '소리 내어 읽고, 글을 덮고 세 문장으로 줄여 써요', {'A1': 10, 'A2': 12, 'B1': 20, 'B2': 25, 'C1': 30}),
    'ho': ('ho2', '대본을 보지 않고 듣고, 한 문장씩 멈추며 따라 말해요', {'A1': 12, 'A2': 15, 'B1': 18, 'B2': 20, 'C1': 25}),
    'sc': ('sc2', '첨삭에서 고친 곳을 확인하고, 처음부터 다시 써요', {'A1': 12, 'A2': 15, 'B1': 20, 'B2': 25, 'C1': 30}),
    'sp': ('sp2', '역할을 바꿔서, 대본을 보지 않고 말해요', {'A1': 10, 'A2': 10, 'B1': 15, 'B2': 15, 'C1': 20})}
for _a, (_n, _w, _m) in NOCH.items():
    ART[_n] = ART[_a]


def training(T):
    """tools/training.json -> {'plan': {과: [[종류, 번호, 독일어 제목, 한국어 제목, 분]]}, 'rest': {단계: […]}}"""
    f = os.path.join(T, 'training.json')
    return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {'plan': {}, 'rest': {}}


_LINKS = {}


def links(root):
    """문법 과마다 이어진 연습 (grammatik/index.html 의 sx-links 블록, tools/lern_build.py links 가 만든다)"""
    if not _LINKS:
        m = re.search(r'id="sx-links"[^>]*>(\{.*?\})</script>', open(os.path.join(root, 'grammatik', 'index.html'), encoding='utf-8').read(), re.S)
        _LINKS.update(json.loads(m.group(1)))
    return _LINKS


def zweite(TR, root, lektionen, k, lv):
    """k 번째 과(0부터)에서 다시 하는 훈련. lektionen: 그 단계의 과 id 를 순서대로, lv: 레벨(A1 …). k 가 과 수와 같으면 단계 평가에서 하는 것"""
    out = []; n = len(lektionen); plan = TR['plan']
    texte = [k - 2] if k < n else [n - 2, n - 1]
    for i in texte:
        je = {}
        for a, nr, de, ko, mins in plan.get(lektionen[i], []) if i >= 0 else []:
            je[a] = je.get(a, 0) + 1
            if a in NOCH and je[a] <= 2:          # 종류마다 두 가지까지
                out.append([NOCH[a][0], nr, de, NOCH[a][1], NOCH[a][2][lv]])
    for a, nr, de, ko, mins in plan.get(lektionen[k - 1], []) if k >= 1 else []:
        if a == 'gr':
            L = links(root).get(nr, {})
            out += [['fo', d[0], d[1], '꼴을 소리 내어 말하며 바꿔요', 10] for d in L.get('ft', [])[:1]]
            if L.get('sw'):
                out.append(['sa', nr, 'Übung %s' % nr, '이 문법의 문형으로 문장을 만들어요', 20])
            if L.get('fk'):
                out.append(['fk', nr, 'Übung %s' % nr, '이 문법에서 틀린 문장을 고쳐요', 10])
    return out


def dauer(n):
    h, m = divmod(int(round(n / 5.0) * 5), 60)
    return ('%d시간 %d분' % (h, m)) if h and m else ('%d시간' % h) if h else '%d분' % m


def zeile(x, tief):
    """훈련 한 줄. tief: 저장소 맨 위까지의 '../'"""
    a, nr, de, ko, mins = x; name, url, _ = ART[a]
    if a == 'au' and ko:          # 소리 내어 읽는 글
        ko += ', 소리 내어 읽기'
    if a == 'gr':
        t = '<span lang="de">Übung %s</span> %s' % (E(nr), E(de))
    elif a == 'di':
        t = '받아쓰기 %d번' % int(nr.split('/')[1])
    elif a == 'fo':
        t = '변화 훈련: %s' % E(de)
    elif a == 'au' and not ko:          # 소리 하나
        t = E(de)
    elif a in ('sa', 'fk'):
        t = '%s: <span lang="de">%s</span>' % ({'sa': '문장 강화', 'fk': '오류 클리닉'}[a], E(de))
    else:
        t = '<span lang="de">%s</span>' % E(de)
    return ('<li data-art="%s"><label><input type="checkbox"><span><a href="%s"><b lang="de">%s</b> %s</a>%s <i>%d분</i></span></label></li>'
            % (a, tief + url % nr, name, t, (' <small>%s</small>' % E(ko)) if ko else '', mins))


def plan_html(neu, noch, tief, titel='이 과와 함께 하는 훈련', text=None):
    """neu: 새로 하는 훈련, noch: 다시 하는 훈련(zweite). 표시는 두 목록을 이어서 c.tr 에 남는다"""
    if not neu and not noch:
        return ''
    g = lambda L: sum(x[4] for x in L)
    teil = lambda de, ko, L, hint='': ('<h4 class="pl-h"><span lang="de">%s</span><small>%s, %s</small></h4>%s<ul class="checks">%s</ul>'
                                       % (de, ko, dauer(g(L)), ('<p class="klein">%s</p>' % hint) if hint else '', ''.join(zeile(x, tief) for x in L))) if L else ''
    return ('<section class="teilb planb" id="plan"><h3><span lang="de">Trainingsplan</span><small>%s</small></h3><p>%s</p><div class="selbst plan" data-checks="tr">%s%s</div></section>'
            % (titel, text or '모두 합쳐 %s쯤 걸려요. 하루에 한두 가지씩 하고, 마친 것에 표시해요.' % dauer(g(neu) + g(noch)),
               teil('Neu', '새로 하는 훈련', neu), teil('Noch einmal', '다시 하는 훈련', noch, '앞 과에서 한 글과 문법을 다른 방법으로 한 번 더 해요.')))


def ziel_html(typ):
    if typ == 'test':
        return ('<section class="teilb zielb" data-ziel="t"><h3><span lang="de">Bereit?</span><small>다음 단계로 가기 전에</small></h3>'
                '<p>네 가지를 모두 채우면 이 단계의 목표에 도달한 거예요. 모자란 것을 누르면 그 자리로 가요.</p><ul class="zb-liste"></ul><p class="bil-msg" aria-live="polite"></p></section>')
    return ('<section class="teilb zielb" data-ziel="l"><h3><span lang="de">Bereit?</span><small>다음 과로 가기 전에</small></h3>'
            '<p>세 가지를 모두 채우고 다음 과로 가요. 모자란 것을 누르면 그 자리로 가요.</p><ul class="zb-liste"></ul><p class="bil-msg" aria-live="polite"></p></section>')


def woerter_seite(tpl, rep, lektionen, kopf):
    """<교재>/woerter/index.html. tpl: 과 화면의 틀(page.html, 블록을 넣은 뒤), rep: 채울 값, lektionen: [{id, code, stufe, name, href, n, p}], kopf: 위에 놓을 안내(HTML)"""
    out = tpl
    for k, v in rep.items():
        out = out.replace(k, v)
    out = re.sub(r'<nav class="schritte".*?</nav>', '', out, flags=re.S)
    out = re.sub(r'<footer class="fuss".*?</footer>', '', out, flags=re.S)
    out = re.sub(r'\n<script src="[^"]*lektion\.js[^"]*"></script>', '\n<script src="../../../assets/lehrbuch/woerter.js?v=%s"></script>' % rep['__VER__'], out)
    out = re.sub(r'((?:href|src)=")\.\./((?:\.\./)+)', r'\1\2', out)          # 과 화면보다 한 단 위에 있다
    body = ('<section class="wb-heute" id="heute" aria-live="polite"><p class="wb-n"><b>…</b><span>오늘 복습할 낱말</span></p><p class="klein wb-info"></p>'
            '<button type="button" class="btn" data-wb="los" disabled>복습 시작</button><div class="quiz-feld" hidden></div></section>%s'
            '<section class="wb-alle"><h2><span lang="de">Alle Wörter</span><small>과마다 확인하기</small></h2><p class="klein wb-ges"></p><div class="wb-stufen"></div></section>' % kopf)
    out = out.replace('__BODY__', body).replace('__DATA__', json.dumps({'l': lektionen}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/'))
    return out


def ver(root):
    """assets/lehrbuch 의 세 파일이 바뀌면 주소의 ?v= 가 바뀌게 한다"""
    return [os.path.join(root, 'assets', 'lehrbuch', f) for f in ('wort.js', 'wort.css', 'woerter.js')]
