#!/usr/bin/env python3
"""Fehlerklinik 문장 검사(data.js를 만든 뒤): python3 fehlerklinik/tools/verify.py [UniMorph deu 파일]
1. 화면과 같은 방식으로 낱말 단추를 나누고, 틀린 곳 단추가 있는지 · 고친 말을 넣으면 정답인지 · 틀린 말을 그대로 두면 오답인지 봅니다.
2. 고친 문장의 낱말을 UniMorph 독일어 사전(Wiktionary)과 아래 낱말 목록에 대 봅니다. 둘 다에 없는 낱말을 보여 줍니다(오타 찾기).
   UniMorph는 저장소에 넣지 않습니다: https://github.com/unimorph/deu (기본 경로 /home/claude/ext/unimorph-deu/deu, 없으면 2를 건너뜀).
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
UM = sys.argv[1] if len(sys.argv) > 1 else os.environ.get('UNIMORPH_DEU', '/home/claude/ext/unimorph-deu/deu')

# 사전(UniMorph)에 잘 없는 낱말: 관사 · 대명사 · 전치사 · 접속사 · 부사 · 수 · 이름
WORDS = set('''der die das den dem des ein eine einen einem einer eines kein keine keinen keinem keiner keines
ich du er sie es wir ihr mich dich ihn uns euch mir dir ihm ihnen sich man jemand niemand nichts etwas alles alle jeder jede jedes jeden jedem
welcher welche welches dieser diese dieses diesen diesem dessen deren denen was wer wen wem wessen
mein meine meinen meinem meiner meines dein deine deinen deinem deiner sein seine seinen seinem seiner seines ihre ihren ihrem ihrer ihres
unser unsere unseren unserem unserer euer eure
in im ins an am ans auf aufs aus bei beim mit nach seit von vom vor zu zum zur durch für gegen ohne um bis über unter neben zwischen hinter
wegen trotz während innerhalb außerhalb angesichts aufgrund gemäß bezüglich statt anstatt
und oder aber denn sondern weil dass ob wenn als obwohl damit nachdem bevor seitdem sodass zumal je desto sowohl entweder weder noch nur auch
nicht nie immer oft heute morgen gestern hier da dort schon sehr viel viele gern lieber jetzt bald früh spät gerade leider bitte ja nein doch
halt mal also sogar manchmal allem zuerst dann deshalb trotzdem dennoch infolgedessen jederzeit irgendwo irgendwohin wohin woher wo wann warum wie
endlich schließlich eventuell zusammen hause darauf daran dafür darüber worauf wofür wovon morgens abends jetzt pünktlich weiter ab mit zu
eins zwei drei vier fünf sechs sieben acht neun zehn zwanzig einundzwanzig hundert halb uhr
danke gut ganz ganzen weniger mehr meisten besten noch erst etwa sonst deshalb dagegen wohl ebenso
hamburg berlin seoul busan daegu köln wien münchen korea deutschland schweiz usa türkei samsung anna mia min-ji kim lee herr frau
koreaner koreanisch englisch deutsch e-mail handys handy cafés
bin bist ist sind war sei wäre gewesen so indem infrage willkommen andere allen
angekommen ankamen arbeite arbeitest arbeitet aufstehe freue annas chef chefs anfrage firma kritik sitzung tennis tourismus weltreise
angestellter auszufüllenden dritten gekochtes geschriebenen gestiegenen lachende schnellste regens schriftwechsels studierenden deutschlehrer
anderen anderes ankam ankommst ankommt beste draußen ferien gearbeitet höchste kaum kimchi kopfschmerzen koreanerin krimis kältesten
renoviertes schlafende seid seien sobald tut wichtigste'''.split())
WORDS |= {'1998', '10', '14:30'}


def load():
    s = open(os.path.join(APP, 'assets', 'data.js'), encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rindex('}') + 1])


def norm(s):
    s = re.sub(r"[’‘`´]", "'", s or '')
    s = re.sub(r'[.!?,;:…]+\s*$', '', s)
    s = re.sub(r'\s+', ' ', s).strip().lower()
    return s.replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'ss')


def exact(s):
    s = re.sub(r"[’‘`´]", "'", s or '')
    s = re.sub(r'[.!?,;:…]+\s*$', '', s)
    return re.sub(r'\s+', ' ', s).strip()


def toks(it):
    out = [{'w': w, 's': 0} for w in it['p'].split(' ') if w]
    out += [{'w': w, 's': 1} for w in it['s'].split(' ') if w]
    m = re.match(r'^(\S*)([\s\S]*)$', it['q'])
    if m.group(1):
        out[-1]['w'] += m.group(1)
    out += [{'w': w, 's': 0} for w in m.group(2).split(' ') if w]
    return out


def match(it, given):
    g = exact(given) if it.get('c') else norm(given)
    if not g:
        return None
    for f in it['f']:
        if (exact(f) if it.get('c') else norm(f)) == g:
            return f
    return None


def main():
    D = load()
    errs = []
    for it in D['items']:
        tk = toks(it)
        if not any(x['s'] for x in tk):
            errs.append('%s 틀린 곳 단추가 없음' % it['i'])
        if ' '.join(x['w'] for x in tk) != re.sub(r'\s+', ' ', (it['p'] + it['s'] + it['q']).strip()):
            errs.append('%s 낱말 단추를 이으면 문장과 다름' % it['i'])
        for f in it['f']:
            if match(it, f) != f:
                errs.append('%s 고친 말 %r 을 넣어도 정답이 아님' % (it['i'], f))
        if match(it, it['s']):
            errs.append('%s 틀린 말을 그대로 두어도 정답' % it['i'])
        if it.get('c'):
            for f in it['f']:
                for v in (f.lower(), f.upper(), norm(f)):
                    if v != f and match(it, v):
                        errs.append('%s 대소문자 문장인데 %r 도 정답' % (it['i'], v))
    print('화면 검사: 문장 %d개 · 잘못 %d' % (len(D['items']), len(errs)))
    for e in errs:
        print('  ' + e)
    if not os.path.exists(UM):
        print('UniMorph 없음 — 낱말 검사를 건너뜀')
        return 1 if errs else 0
    forms = set()
    for line in open(UM, encoding='utf-8'):
        p = line.rstrip('\n').split('\t')
        if len(p) == 3:
            forms.add(p[0].strip())
            forms.add(p[1].strip())
    low = {x.lower() for x in forms}
    unknown = {}
    for it in D['items']:
        for f in it['f']:
            sent = it['p'] + f + it['q']
            sent = re.sub(r'\([^)]*[가-힣][^)]*\)', ' ', sent)   # (면접에서) 같은 한국어 설명
            for w in re.findall(r"[A-Za-zÄÖÜäöüßéè][A-Za-zÄÖÜäöüßéè'\-]*", sent):
                if w in forms or w.lower() in WORDS or w.lower() in low:
                    continue
                unknown.setdefault(w, []).append(it['i'])
    print('낱말 검사: 사전에 없는 낱말 %d개' % len(unknown))
    for w in sorted(unknown, key=str.lower):
        print('  %-22s %s' % (w, ' '.join(sorted(set(unknown[w]))[:6])))
    return 1 if errs else 0


if __name__ == '__main__':
    sys.exit(main())
