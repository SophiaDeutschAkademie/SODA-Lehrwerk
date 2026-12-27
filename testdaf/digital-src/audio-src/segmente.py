# -*- coding: utf-8 -*-
"""Aufnahmeliste TestDaF Modelltest 1 bis 5: python3 segmente.py -> segmente.json (eine Zeile je Aufnahme) und offen/<Kennung>.txt
Alles, was eine Person in einem Gespräch sagt, ist eine Aufnahme; die Teile sind durch Absatz + [pause] getrennt. Schon vorhandene Nummern (node, gen, cr) bleiben erhalten.
Tests in EINZELN haben ältere Hörtexte und Beiträge (Dezember 2026): dort ist jeder Gesprächsbeitrag eine eigene Aufnahme; `gruppe` fasst zusammen, was eine Person sagt.
Sätze der Ansagen, die in jedem Test gleich sind, werden nur einmal aufgenommen (in Test 4, sonst 5); gleich.json nennt für die übrigen Tests, welcher Teil wo steht."""
import json, os, re
import hoer
from besetzung import ANSAGE, B
APP = os.environ.get('TESTDAF', '/home/claude/soda-lehrwerk/testdaf')
w = hoer.wort
EINZELN = (1, 2, 3)
GANZE_PERSON = {(2, 'H2 Moderatorin'), (2, 'H2 Prof. Leitner'),   # in EINZELN mit neuer Stimme noch einmal aufgenommen: wieder eine Aufnahme je Person
                (1, 'H3 Prof. Reuter'), (1, 'H5 Prof. Lindqvist'), (1, 'H6 Dr. Pfeifer'), (1, 'H7 Sprecherin')}   # leichtere Fassung vom 27.12.2026, gleiche Stimmen
VERLESEN = {   # ältere Einzelaufnahmen mit Lesefehler: frühere Aufnahme, neuer Sprechtext an dieser Stelle
    '2H6_05': ('plljhYqaeKuvMfhwcf6E', 'es entstand die', 'es /ɛntˈʃtant/ die'),        # klang wie „entstammt“
}
GANZ = (4, 5)   # diese Tests haben eine vollständige Aufnahme der Ansagen

# Aussprache: nur für die Sprachausgabe, Bildschirm und Skript bleiben unverändert
ERSETZEN = [
    ('210 mal 297 Millimeter', 'zweihundertzehn mal zweihundertsiebenundneunzig Millimeter'), ('1,41-mal', 'eins Komma vier eins mal'),
    ('im 18. Jahrhundert', 'im achtzehnten Jahrhundert'), ('Hörsaal 1', 'Hörsaal eins'), ('Ein A4-Blatt', 'Ein A-vier-Blatt'), ('Format A4', 'Format A vier'), ('Format A5', 'Format A fünf'),
    ('Ausgangsformat A0', 'Ausgangsformat A null'), ('kurz DIN', 'kurz /diːn/'), ('Bay of Fundy', '/beɪ əv ˈfʌndi/'), ('in Andechs', 'in /ˈandɛks/'), ('Edward Lloyds', '/ˈɛdwərd ˈlɔɪds/'), ('Thomas Belt', '/ˈtɔməs bɛlt/'),
    ('BAföG', 'Bafög'), ('Frau Prof. ', 'Frau Professorin '), ('Herr Prof. ', 'Herr Professor '), ('Frau Dr. ', 'Frau Doktor '), ('Herr Dr. ', 'Herr Doktor '), ('1000 Euro', 'tausend Euro'),
    ('Malcom McLean', 'Malcom /məkˈleɪn/'), ('Wallace Sabine', 'Wallace /səˈbaɪn/'), ('entdeckte Sabine', 'entdeckte /səˈbaɪn/'), ('1 Minute und', 'eine Minute und'), ('1–6', 'eins bis sechs'), ('1–5', 'eins bis fünf'),
]


def jahr(m):
    n = int(m[0])
    return 'zweitausend' + w(n % 100) if n >= 2000 else w(n // 100) + 'hundert' + (w(n % 100) if n % 100 else '')


def sprech(t):
    for a, b in ERSETZEN: t = t.replace(a, b)
    t = re.sub(r'\b(1[5-9]\d\d|20\d\d)\b', jahr, t); t = re.sub(r'\b\d{1,3}\b', lambda m: w(int(m[0])), t); t = t.replace('\u00a0', ' ').replace('\u202f', ' ').strip()
    t = re.sub(r'(^|[.!?] )([a-zäöü])', lambda m: m[1] + m[2].upper(), t)   # Jahreszahl am Satzanfang
    assert not re.search(r'\d', t), t; return re.sub(r'\s+', ' ', t)


# Spielanweisungen vor einzelnen Gesprächszeilen (Test, Aufgabe, Zeile): sparsam, nur wo die Situation es verlangt
TON = {
    (4, 'H1', 2): '[calmly] [slowly]', (4, 'H1', 4): '[slowly]', (4, 'H1', 6): '[slowly]',   # erste Aufnahme war mit 335 Silben je Minute zu schnell
    (4, 'H1', 1): '[worried]', (4, 'H1', 3): '[happily]', (4, 'H1', 5): '[calmly]', (4, 'H1', 7): '[worried]', (4, 'H1', 9): '[relieved]',
    (4, 'H1', 8): '[reassuring] [slowly]', (4, 'H1', 10): '[cheerfully] [slowly]',
    (5, 'H1', 1): '[confused]', (5, 'H1', 3): '[calmly]', (5, 'H1', 5): '[excited]', (5, 'H1', 7): '[amused]', (5, 'H1', 9): '[calmly]',
}

# Einzelne Teile, die nach dem Mitlesen neu aufgenommen wurden: (Aufnahme, Teil ab 1) -> (Ersetzung im Text); sie ersetzen den Teil in bau.py
ERSATZ = {
    ('5H1-Frieda', 4): [('pünktlich', '/ˈpʏŋktlɪç/')],              # klang wie „pülklich“
    ('4H5-ProfWallner', 2): [('verlassen das Nest nur', 'verlassen das /nɛst/ nur')],   # klang wie „Mest“
    ('4H5-ProfWallner', 3): [('Nährboden', '/ˈnɛːrˌboːdən/')],      # klang wie „Meerboden“
    ('1H3-ProfReuter', 3): [('/səˈbaɪn/', 'Sabein')],               # klang wie „Sabane“
    ('1H3-ProfReuter', 5): [],                                      # „Teppiche“ war verschluckt
    ('1H3-ProfReuter', 6): [('wenn der Raum selbst zu stark /halt/', 'wenn es im Raum selbst zu stark hallt')],   # klang wie „heilt“, deshalb Skript geändert
}
# Aufnahme ist älter als die letzte Änderung am Skript: so wurde sie gesprochen (der geänderte Teil steht in ERSATZ)
FRUEHER = {'1H3-ProfReuter': [('wenn es im Raum selbst zu stark hallt', 'wenn der Raum selbst zu stark /halt/')]}

# Einleitung der Sprechaufgaben: wie in der Prüfung sagt die Sprecherin zuerst, was zu tun ist und wie lange Vorbereitung und Sprechen dauern
EINLEITUNG = {
    'SP1': 'In der ersten Aufgabe geben Sie jemandem einen Rat. Zum Vorbereiten haben Sie 30 Sekunden Zeit. Danach können Sie 45 Sekunden lang sprechen.',
    'SP2': 'In der zweiten Aufgabe wägen Sie Vorteile und Nachteile ab und begründen Ihre Meinung. Zum Vorbereiten haben Sie 45 Sekunden Zeit. Danach können Sie 1 Minute und 30 Sekunden lang sprechen.',
    'SP3': 'In der dritten Aufgabe lesen Sie zuerst einen Text und bereiten eine Zusammenfassung vor. Dafür haben Sie 4 Minuten Zeit. Danach sehen Sie den Text nicht mehr und können 2 Minuten lang sprechen.',
    'SP4': 'In der vierten Aufgabe vergleichen Sie eine Aussage mit einer Grafik und nehmen dazu Stellung. Zuerst sehen Sie sich 30 Sekunden lang die Grafik an, dann hören Sie die Aussage. Danach haben Sie 1 Minute und 30 Sekunden Zeit zum Vorbereiten und noch einmal 1 Minute und 30 Sekunden zum Sprechen.',
    'SP5': 'In der fünften Aufgabe halten Sie eine kurze Präsentation. Zum Vorbereiten haben Sie 2 Minuten Zeit. Danach können Sie 2 Minuten und 30 Sekunden lang sprechen.',
    'SP6': 'In der sechsten Aufgabe geben Sie Argumente wieder und nehmen dazu Stellung. Zuerst hören Sie einen Redebeitrag. Danach haben Sie 1 Minute und 30 Sekunden Zeit zum Vorbereiten und 2 Minuten zum Sprechen.',
    'SP7': 'In der siebten Aufgabe üben Sie Kritik und machen Vorschläge. Zuerst haben Sie 1 Minute und 30 Sekunden Zeit, um einen Aushang zu lesen und Ihre Antwort vorzubereiten. Danach können Sie 1 Minute und 30 Sekunden lang sprechen.',
}
# Wer vor der Sprechzeit das Wort erteilt oder fragt: (Name, Satz)
FRAGE = {
    1: {'SP1': ('Merle', 'Jetzt sag mal: Soll ich mich auf die Stelle bewerben oder lieber nicht?'),
        'SP2': ('Jannis', 'Und wie siehst du das? Sollten bearbeitete Fotos deiner Meinung nach gekennzeichnet werden?'),
        'SP3': ('Kommilitonin', 'So, jetzt bist du dran. Was hast du zu unserem Thema herausgefunden?'),
        'SP4': ('Dr. Hollmann', 'Was sagen Sie zu dieser Aussage? Stimmt sie mit den Daten in der Grafik überein?'),
        'SP5': ('Herr Okafor', 'Schön, dass Sie heute etwas für uns vorbereitet haben. Fangen Sie bitte an!'),
        'SP6': ('Dr. Lindner', 'Danke für diese klare Stellungnahme. Wie beurteilen Sie die Argumente Ihrer Kommilitonin?'),
        'SP7': ('Moderator', 'Gibt es dazu Wortmeldungen von den Studierenden? Ja, bitte, Sie dort vorne!')},
    2: {'SP1': ('Tarek', 'Sei mal ehrlich: Soll ich die beiden Module wirklich zusätzlich belegen?'),
        'SP2': ('Svenja', 'Was hältst du davon? Wäre so eine Seilbahn wirklich eine gute Idee?'),
        'SP3': ('Tutorin', 'Du hast für heute einen Artikel gelesen, richtig? Was sind denn die wichtigsten Punkte?'),
        'SP4': ('Dr. Kaminski', 'Teilen Sie diese Einschätzung? Schauen Sie sich dazu bitte auch die Grafik an.'),
        'SP5': ('Frau Sommerfeld', 'Vielen Dank. Als Nächstes hören wir Ihre Präsentation. Sie können gleich beginnen.'),
        'SP6': ('Dr. Falk', 'Das war ein deutliches Plädoyer. Stimmen Sie den Argumenten zu?'),
        'SP7': ('Bibliotheksleiterin', 'Das sind also unsere Pläne für die Bibliothek. Was sagen die Studierenden dazu?')},
    3: {'SP1': ('Hannah', 'Ich kann mich einfach nicht entscheiden. Soll ich nach Costa Rica gehen oder nicht?'),
        'SP2': ('Emre', 'Findest du es gut, wenn wir alle Prüfungen nur noch am Computer schreiben?'),
        'SP3': ('Kommilitone', 'Ich habe den Artikel leider nicht gelesen. Kannst du uns erzählen, was drinsteht?'),
        'SP4': ('Prof. Albers', 'Würden Sie dem zustimmen, wenn Sie sich unsere Grafik ansehen?'),
        'SP5': ('Herr Neumann', 'Dann sind Sie jetzt dran. Wir sind gespannt auf Ihre Präsentation!'),
        'SP6': ('Dr. Lorenz', 'Danke schön. Und was ist Ihre Meinung zu den genannten Punkten?'),
        'SP7': ('Sitzungsleiter', 'Dann kommen wir zu den Gebühren im Hochschulsport. Dazu gibt es eine Wortmeldung. Bitte schön!')},
    4: {'SP1': ('Matteo', 'Und, was meinst du? Wo soll ich die Arbeit schreiben?'),
        'SP2': ('Livia', 'Wie fändest du es denn, wenn man hier auch immer reservieren müsste?'),
        'SP3': ('Kommilitone', 'Du wolltest uns doch einen Artikel vorstellen. Worum geht es da genau?'),
        'SP4': ('Prof. Rademann', 'Und wie sehen Sie das? Passt diese Aussage zu unserer Grafik?'),
        'SP5': ('Frau Grabowski', 'So, jetzt sind Sie mit Ihrer Präsentation an der Reihe. Bitte schön!'),
        'SP6': ('Dr. Thalheim', 'Vielen Dank für den Beitrag. Wie stehen Sie zu diesen Argumenten?'),
        'SP7': ('Hochschulleitung', 'Das Wort haben jetzt die Studierenden. Was möchten Sie zu der geplanten Änderung sagen?')},
    5: {'SP1': ('Adrian', 'Was würdest du denn machen, wenn du an meiner Stelle wärst?'),
        'SP2': ('Mila', 'Und, was denkst du? Brauchen wir wirklich Klimaanlagen in den Hörsälen?'),
        'SP3': ('Kommilitonin', 'Und was hast du zu dem Thema gelesen? Fass es doch mal kurz für uns zusammen!'),
        'SP4': ('Dr. Paulus', 'Was meinen Sie dazu? Bestätigen die Zahlen in der Grafik diese Ansicht?'),
        'SP5': ('Herr Dorn', 'Gut, dann kommen wir zu Ihrer Präsentation. Sie haben das Wort.'),
        'SP6': ('Prof. Uhlig', 'Das war eine klare Meinung. Wie denken Sie darüber?'),
        'SP7': ('Studierendenwerk', 'Guten Tag und willkommen zu unserer Sitzung. Was möchten Sie uns zu der neuen Regelung sagen?')},
}


def daten(n): return json.load(open(f'{APP}/digital-src/data/mt{n}.json', encoding='utf-8'))


def saetze_html(h):
    """Text der Anweisung in Sprechabschnitten: eine Zeile oder ein Absatz auf dem Bildschirm ist ein Abschnitt; „Sie haben jetzt …“ und „Machen Sie sich beim Hören Notizen“ beginnen einen neuen"""
    t = re.sub(r'<br\s*/?>|</p>\s*<p>', '\n', h); t = re.sub(r'<[^>]+>', '', t); out = []
    for z in t.split('\n'):
        z = z.strip()
        if not z: continue
        for a in (' Machen Sie sich beim Hören Notizen.', ' Hörtext und schriftlicher Text'):
            if a in z: i = z.index(a); out.append(z[:i].strip()); z = z[i:].strip()
        out.append(z)
    return out


def ansagen(n):
    """Ansagen eines Tests: {'Hoeren': [(Teil, Text)], 'Sprechen': [(Teil, Text)]}"""
    d = daten(n); H = [(f"{n}N{t['id']}_{j}", sprech(z)) for t in d['hoeren'] for j, z in enumerate(saetze_html(t['anweisung']), 1)]
    return {'Hoeren': H, 'Sprechen': [(f"{n}N{t['id'].replace('SP', 'S')}_{j}", sprech(z)) for t in d['sprechen'] for j, z in enumerate([EINLEITUNG[t['id']], t['situation']] + saetze_html(t['aufgabe']))]}


def bau():
    A = hoer.segmente(); S = {}; GEMEINSAM = {}; gleich = {}
    for n in GANZ[::-1]: GEMEINSAM.update({x: i for L in ansagen(n).values() for i, x in L})

    def neu(i, stimme, wer, teile, texte):
        v, nm = stimme; t = '\n\n[pause] '.join(texte)
        for a, b in FRUEHER.get(i, []): assert a in t, (i, a); t = t.replace(a, b)
        S[i] = dict(id=i, stimme=nm, v=v, wer=wer, teile=teile, t=t); a = A.get(i)
        if a and a['t'] == t and a['v'] == v: S[i].update({k: a[k] for k in ('node', 'gen', 'cr') if k in a})

    def einzel(i, stimme, wer, teile, text, gruppe):
        """ältere Einzelaufnahme: gesprochener Text und Nummern stehen schon in segmente.json (quelle = Text im Skript); ist das Skript geändert, wird der Beitrag neu aufgenommen"""
        a = A.get(i); v, nm = stimme
        if i in VERLESEN:
            alt, x, y = VERLESEN[i]; assert text.count(x) == 1, i; t = sprech(text).replace(x, y); S[i] = dict(id=i, stimme=nm, v=v, wer=wer, teile=teile, t=t, quelle=text, gruppe=gruppe, alt=[alt])
            if a and a['t'] == t: S[i].update({k: a[k] for k in ('node', 'gen', 'cr') if k in a})
        elif a and a.get('quelle') == text and a['v'] == v: S[i] = dict(a, stimme=nm, teile=teile, gruppe=gruppe)
        else: S[i] = dict(id=i, stimme=nm, v=v, wer=wer, teile=teile, t=sprech(text), quelle=text, gruppe=gruppe)
    for n in B:
        d = daten(n); R = dict(B[n]); benutzt = set()
        for t in d['hoeren']:
            P = {}
            for j, s in enumerate(t['transkript'], 1):
                k = f"{t['id']} {s['name']}"; benutzt.add(k); i = f"{n}{t['id']}_{j:02d}"
                if n in EINZELN and (n, k) not in GANZE_PERSON: einzel(i, R[k], s['name'], [i], s['text'], f"{n}{t['id']}-{re.sub(r'[^A-Za-zÄÖÜäöüß]', '', s['name'])}")
                else: P.setdefault(s['name'], []).append((i, (TON.get((n, t['id'], j), '') + ' ' + sprech(s['text'])).strip()))
            for name, L in P.items(): k = f"{t['id']} {name}"; benutzt.add(k); neu(f"{n}{t['id']}-{re.sub(r'[^A-Za-zÄÖÜäöüß]', '', name)}", R[k], name, [i for i, _ in L], [x for _, x in L])
        for t in d['sprechen']:
            q = t['id'].replace('SP', 'S')
            if t.get('beitrag') and n in EINZELN: k = q + ' Beitrag'; benutzt.add(k); assert '\n' not in t['beitrag'].strip(); einzel(f'{n}{q}-Beitrag', R[k], t['beitrag_sprecher'], [f'{n}{q}B_01'], t['beitrag'], f'{n}{q}-Beitrag')
            elif t.get('beitrag'): k = q + ' Beitrag'; benutzt.add(k); L = [sprech(z) for z in t['beitrag'].split('\n') if z.strip()]; neu(f'{n}{q}-Beitrag', R[k], t['beitrag_sprecher'], [f'{n}{q}B_{j:02d}' for j in range(1, len(L) + 1)], L)
            k = q + ' Partner'; benutzt.add(k); neu(f'{n}{q}-Frage', R[k], FRAGE[n][t['id']][0], [f'{n}{q}F'], [sprech(FRAGE[n][t['id']][1])])
        assert benutzt == set(R), (n, benutzt ^ set(R))
        # Ansagen: alle Höransagen in einer Aufnahme, alle Sprechansagen in einer Aufnahme (gleicher Ton)
        for r, L in ansagen(n).items():
            if n not in GANZ: gleich.update({i: GEMEINSAM[x] for i, x in L if x in GEMEINSAM}); L = [(i, x) for i, x in L if x not in GEMEINSAM]
            neu(f'{n}N-{r}', ANSAGE, 'Ansage', [i for i, _ in L], [x for _, x in L])
    for (k, j), L in ERSATZ.items():
        p = re.sub(r'^\[pause\] ', '', S[k]['t'].split('\n\n')[j - 1])
        for a, b in L: assert a in p, (k, a); p = p.replace(a, b)
        i = f'{k}_{j}'; S[i] = dict(id=i, stimme=S[k]['stimme'], v=S[k]['v'], wer=S[k]['wer'], teile=[S[k]['teile'][j - 1]], t=p, ersetzt=k); a = A.get(i)
        if a and a['t'] == p and a['v'] == S[i]['v']: S[i].update({q: a[q] for q in ('node', 'gen', 'cr') if q in a})
    for k, s in S.items():   # neu aufgenommene ganze Aufnahmen: Knoten bleibt, frühere Aufnahme unter „alt“
        a = A.get(k)
        if a and 'gen' not in s and a.get('node'): s['node'] = a['node']; s['alt'] = a.get('alt', []) + ([a['gen']] if a.get('gen') else [])
        elif a and a.get('alt'): s['alt'] = a['alt']
    hoer.sichern(S); json.dump(gleich, open('gleich.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0); return S


if __name__ == '__main__':
    S = bau(); os.makedirs('offen', exist_ok=True)
    for f in os.listdir('offen'): os.remove('offen/' + f)
    for k, s in S.items():
        if 'gen' not in s: open(f'offen/{k}.txt', 'w', encoding='utf-8').write(s['t'])
    print(len(S), 'Aufnahmen,', sum(len(s['t']) for s in S.values()), 'Zeichen, offen:', sum('gen' not in s for s in S.values()))
    for k, s in S.items(): print(f"{k:22s} {s['stimme'][:34]:35s} {len(s['teile']):2d} Teile {len(s['t']):5d} Zeichen")
