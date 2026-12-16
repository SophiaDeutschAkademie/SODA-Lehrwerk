#!/usr/bin/env python3
"""SODA FEHLERKLINIK 문장 만들기: tools/research.txt · syntalab.txt · lehrwerk.txt → assets/data.js
   만들기 전에 모든 문장을 검사하고, 틀린 곳이 있으면 data.js를 쓰지 않고 멈춥니다. 끝에 tools/stamp.py를 부릅니다.
   실행: python3 fehlerklinik/tools/build.py   (검사만: --check)"""
import html
import json
import os
import re
import subprocess
import sys

TOOLS = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(TOOLS)
# 문장 원본(앞에서부터 차례로). lehrwerk.txt는 Lehrwerk 사용자의 오답에서 만든 문장으로, 주 3회 더합니다(없어도 됩니다).
SOURCES = [('research.txt', 'r'), ('syntalab.txt', 's'), ('lehrwerk.txt', 'u')]
LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
# 유형: 연구에서 한국인 학습자가 많이 틀린다고 본 순서(동사 위치 → 관사 → 격 → 전치사 → 동사 변화 → haben/sein → 형용사 어미 → 접속사 → 낱말 → 철자),
# 그다음 빈도 자료가 없는 대명사 · 동사 구문. res는 실제 기록이 쌓이기 전에 보여 주는 연구 내용(출처는 적지 않음).
# sub는 유형 화면 제목 아래 설명(진료실 카드에는 쓰지 않음).
# base는 진료실 「유형별로」의 「누적 틀린 횟수」가 시작하는 기본값(가정, 합 1,000)입니다. 위 연구 순서와 「문법 실수의 약 3분의 1이 낱말 위치
#   실수」(wo의 res)를 바탕으로 정했고, 화면은 base + 실제로 틀린 사람 수(/ans/stats?a=fk, 문장마다 처음 푼 결과)로 많이 틀린 순서대로 유형을 놓습니다.
#   올린 뒤에는 base를 바꾸지 않습니다(바꾸면 화면의 누적 수가 갑자기 달라짐).
TYPES = [
    {'k': 'wo', 'ko': '어순', 'de': 'Wortstellung', 'sub': '동사 자리 · 문장 틀 · 종속절 동사 끝', 'base': 330,
     'res': '독일어 학습자 작문을 모은 자료에서 문법 실수의 약 3분의 1이 낱말 위치 실수였어요. 영어를 먼저 배운 학습자에게서 “Heute ich lerne …” 같은 실수가 훨씬 많이 나왔어요.'},
    {'k': 'ar', 'ko': '관사와 명사', 'de': 'Artikel und Nomen', 'sub': '관사 빠뜨리기 · 명사의 성 · 복수', 'base': 140,
     'res': '한국인 학습자의 관사 실수 가운데 부정관사(ein)와 관련된 실수가 아주 큰 비중을 차지했어요.'},
    {'k': 'ka', 'ko': '격', 'de': 'Kasus', 'sub': '전치사 뒤 격 · 동사가 고르는 격 · n-변화', 'base': 120,
     'res': '학습자 작문의 전치사구 실수 가운데 약 절반이 격을 잘못 고른 실수였어요.'},
    {'k': 'pr', 'ko': '전치사', 'de': 'Präpositionen', 'sub': 'nach · zu · bei, 때를 나타내는 전치사, 동사와 짝인 전치사', 'base': 100,
     'res': '한국인 학습자 연구에서 전치사는 실수가 많이 나오는 곳으로 꼽혔어요. 한국어는 “~에, ~로”처럼 조사를 명사 뒤에 붙이기 때문이에요.'},
    {'k': 'vf', 'ko': '동사 변화', 'de': 'Verbformen', 'sub': '주어와 동사 맞추기 · 불규칙 변화 · 명령형', 'base': 80,
     'res': '한국어에는 주어에 따라 동사 꼴이 바뀌는 규칙이 없어서 한국인 학습자가 특히 어려워한다는 연구가 있어요.'},
    {'k': 'te', 'ko': '시제', 'de': 'Tempus', 'sub': '완료 조동사 고르기 · 과거분사 · 과거형', 'base': 60,
     'res': '영어를 먼저 배운 한국인 학습자는 have 하나로 완료를 만드는 영어 때문에 완료 조동사(haben · sein)를 자주 헷갈려요.'},
    {'k': 'aj', 'ko': '형용사', 'de': 'Adjektive', 'sub': '형용사 어미 · 비교급 · 분사', 'base': 50,
     'res': '형용사 어미는 학습자 작문에서 고질적으로 나오는 실수로 꼽혀요.'},
    {'k': 'kn', 'ko': '문장 잇기', 'de': 'Konnektoren', 'sub': 'weil · damit · als · wenn · ob, 관계문, zu 부정형', 'base': 40,
     'res': '한국인 학습자 작문에서 목적(damit)과 원인(weil)을 헷갈린 예가 보고됐어요. 한국어 연결어미는 한 꼴이 여러 뜻을 맡기 때문이에요.'},
    {'k': 'wa', 'ko': '낱말 고르기', 'de': 'Wortwahl', 'sub': '한국어 · 영어식 표현, 헷갈리는 낱말, 연어', 'base': 30,
     'res': '5년 동안 학습자를 지켜본 연구에서 낱말 선택 실수는 학년이 올라가도 줄지 않았어요.'},
    {'k': 'rs', 'ko': '철자', 'de': 'Rechtschreibung', 'sub': '대문자 · ß · ss · 움라우트', 'base': 25,
     'res': '5년 동안 학습자를 지켜본 연구에서 철자 실수는 5년 내내 많이 나온 실수였어요.'},
    {'k': 'po', 'ko': '대명사', 'de': 'Pronomen', 'sub': '인칭대명사의 격 · 재귀대명사 · es', 'base': 15, 'res': ''},
    {'k': 'vk', 'ko': '동사 구문', 'de': 'Verbkonstruktionen', 'sub': '수동 · 접속법 · 미래 · 화법조동사', 'base': 10, 'res': ''},
    # 2026-12-16에 더한 유형(빈도 자료가 없어 base는 대명사 · 동사 구문과 같은 낮은 값)
    {'k': 'ng', 'ko': '부정', 'de': 'Negation', 'sub': 'nicht · kein 고르기 · nicht 자리 · 부정 질문에 doch', 'base': 15,
     'res': '언어학에서는 부정 질문에 대답하는 방식을 둘로 나눠요. 한국어는 「네, 안 가요」처럼 질문에 동의하는지로 대답하지만, 독일어는 대답 내용으로 골라요: 내용이 부정이면 Nein, 부정 질문을 뒤집는 긍정이면 Doch.'},
    {'k': 'zs', 'ko': '쉼표', 'de': 'Kommasetzung', 'sub': '종속절 · 관계문 앞뒤 쉼표 · und 앞 쉼표 · 소수점 쉼표', 'base': 10, 'res': ''},
]
TK = [t['k'] for t in TYPES]
LESSONS = {
    '01': '명사의 성과 관사', '02': '명사의 복수', '03': '격과 관사 변화', '04': '인칭대명사', '05': '현재형 동사변화와 명령형',
    '06': '어순과 의문문', '07': '수와 시간', '08': '소유관사', '09': '부정 — kein과 nicht', '10': '화법조동사',
    '11': '분리동사와 비분리동사', '12': '현재완료', '13': '과거형', '14': '전치사 1 — 4격 지배와 3격 지배',
    '15': '전치사 2 — 3·4격 지배와 장소 표현', '16': '2격과 n-변화 명사', '17': '재귀동사',
    '18': '동사의 목적어 — 3격 동사·전치사 동사·비인칭 es', '19': '등위접속사와 접속부사', '20': '종속절', '21': '화법 불변화사',
    '22': 'dieser·welcher와 부정대명사', '23': '형용사 어미 1 — 약변화', '24': '형용사 어미 2 — 혼합변화·강변화',
    '25': '비교급과 최상급', '26': '과거완료와 미래', '27': '시간의 종속절', '28': 'zu 부정형', '29': '관계문', '30': '접속법 II',
    '31': '수동태', '32': '분사', '33': '접속법 I과 간접화법', '34': '형용사·명사와 전치사', '35': '단어 만들기',
    '36': '화법조동사의 추측 용법', '37': '고급 연결어와 2격 전치사', '38': '명사체 1 — 부사절을 전치사구로',
    '39': '명사체 2 — dass 문장을 명사구로', '40': '기능동사 구문', '41': '분사 구문 심화', '42': '수동의 확장과 대체 표현',
    '43': '화법조동사 바꿔 쓰기', '44': '양보와 조건의 고급 구문', '45': '어순 심화 — 가운데 자리와 뒷자리', '46': '2격의 격식 표현과 동격',
}
LAT = 'A-Za-zÄÖÜäöüßéè'
# 독일어 · 영어 낱말 바로 뒤에 붙으면 안 되는 조사(받침에 따라 모양이 바뀌는 것)
BAD_PART = re.compile(r'[%s][.…\'’]?(은|는|이|가|을|를|와|과|로|으|예|라|나|랑|란|야)' % LAT)
RUN = re.compile(r"(?:(?<=\s)|(?<=^)|(?<=[(\[“‘'\"·→=/+]))([%s0-9][%s0-9'’\-]*[.?!,…]*(?: [%s0-9][%s0-9'’\-]*[.?!,…]*)*)" % (LAT, LAT, LAT, LAT))


def norm(s):
    s = re.sub(r"[’‘`´]", "'", s or '')
    s = re.sub(r'[.!?,;:…]+\s*$', '', s)
    s = re.sub(r'\s+', ' ', s).strip().lower()
    return s.replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'ss')


def ko_html(s):
    """한국어 글 → HTML: 독일어(영어) 낱말 묶음을 lang 표시한 span으로 감쌉니다."""
    t = html.escape(s, quote=False)
    out, last = [], 0
    for m in RUN.finditer(t):
        w = m.group(1)
        if not re.search('[%s]' % LAT, w):
            continue
        head = t[max(0, m.start() - 8):m.start()]
        lang = 'en' if re.search(r'영어 (표현|미래 표현|미래완료|순서)?\(?$', head) or head.endswith('영어 ') else 'de'
        out.append(t[last:m.start()])
        out.append('<span lang="%s">%s</span>' % (lang, w))
        last = m.end()
    out.append(t[last:])
    return ''.join(out)


def parse(fn, src, errs, warns):
    items = []
    p = os.path.join(TOOLS, fn)
    if not os.path.exists(p):
        return items
    for no, line in enumerate(open(p, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        where = '%s:%d' % (fn, no)
        f = [x.strip() for x in line.split('|')]   # 칸은 |로 나눔(빈 칸 끝의 빈칸이 없어도 됨)
        if len(f) not in (7, 8):
            errs.append('%s 칸 수 %d (7 또는 8이어야 함)' % (where, len(f)))
            continue
        head = f[0].split()
        if len(head) < 4:
            errs.append('%s 첫 칸: 번호 레벨 유형 Lektion' % where)
            continue
        iid, lv, ty, L, flags = head[0], head[1], head[2], head[3], head[4:]
        if not re.match(r'^[a-z][a-z0-9]{2,11}$', iid):
            errs.append('%s 번호 %r' % (where, iid))
        if lv not in LEVELS:
            errs.append('%s 레벨 %r' % (where, lv))
        if ty not in TK:
            errs.append('%s 유형 %r' % (where, ty))
        if L != '-' and L not in LESSONS:
            errs.append('%s Lektion %r' % (where, L))
        if any(x not in ('cs',) for x in flags):
            errs.append('%s 표시 %r' % (where, flags))
        name, sent, fixes, ko, why, kr = f[1:7]
        m = re.match(r'^(.*?)\[\[(.+?)\]\](.*)$', sent)
        if not m or '[[' in m.group(3) or ']]' in m.group(1):
            errs.append('%s 틀린 곳 [[ ]]이 하나가 아님: %s' % (where, sent))
            continue
        pre, span, post = m.group(1), m.group(2), m.group(3)
        if pre and not re.search(r'[\s(„“"]$', pre):
            errs.append('%s 틀린 곳 앞에 빈칸이 없음' % where)
        if post and not re.match(r'^[\s.,!?;:…)“"]', post):
            errs.append('%s 틀린 곳 뒤에 빈칸이나 문장부호가 없음' % where)
        if span != span.strip() or '  ' in sent:
            errs.append('%s 빈칸이 이상함' % where)
        fx = [x.strip() for x in fixes.split(' / ')]
        if not all(fx):
            errs.append('%s 고친 말이 비어 있음' % where)
        for x in fx:
            if norm(x) == norm(span) and not ('cs' in flags and x != span):
                errs.append('%s 고친 말이 틀린 말과 같음: %s' % (where, x))
        if not ko or not why:
            errs.append('%s 뜻이나 풀이가 비어 있음' % where)
        cnt = None
        if len(f) == 8:
            mm = re.match(r'^(\d+)/(\d+)$', f[7])
            if not mm:
                errs.append('%s 여덟째 칸은 「푼 사람/틀린 사람」 수' % where)
            else:
                cnt = [int(mm.group(1)), int(mm.group(2))]
        if src in ('r', 'u'):
            for label, txt in (('실수 이름', name), ('풀이', why), ('왜 헷갈릴까', kr)):
                for b in BAD_PART.finditer(txt):
                    errs.append('%s %s: 낱말 뒤 조사 「%s」 → %s' % (where, label, txt[max(0, b.start() - 10):b.end() + 2], '바꿔 쓰세요'))
        else:
            for label, txt in (('풀이', why),):
                if BAD_PART.search(txt):
                    warns.append('%s (Syntalab 글 그대로) %s' % (where, txt[:40]))
        it = {'i': iid, 'l': lv, 't': ty, 'L': '' if L == '-' else L, 'h': ko_html(name), 'p': pre, 's': span, 'q': post,
              'f': fx, 'k': ko, 'w': ko_html(why), 'r': ko_html(kr) if kr else '', 'o': src}
        if 'cs' in flags:
            it['c'] = 1
        if cnt:
            it['n'] = cnt
        items.append(it)
    return items


def main():
    errs, warns, items = [], [], []
    for fn, src in SOURCES:
        items += parse(fn, src, errs, warns)
    seen = {}
    for it in items:
        if it['i'] in seen:
            errs.append('번호 겹침: %s' % it['i'])
        seen[it['i']] = 1
    wrongs = {}
    for it in items:
        w = norm(it['p'] + it['s'] + it['q'])
        if w in wrongs:
            errs.append('같은 틀린 문장: %s · %s' % (wrongs[w], it['i']))
        wrongs[w] = it['i']
    for t in TYPES:
        for b in BAD_PART.finditer(t['res'] + ' ' + t['sub']):
            errs.append('유형 %s 글: 낱말 뒤 조사 「%s」' % (t['k'], b.group(0)))
        if not isinstance(t.get('base'), int) or t['base'] < 0:
            errs.append('유형 %s: base(누적 틀린 횟수의 기본값)는 0 이상의 정수' % t['k'])
    for w in warns:
        print('참고', w)
    if errs:
        print('\n'.join(errs))
        print('틀린 곳 %d개 — data.js를 쓰지 않았어요.' % len(errs))
        sys.exit(1)
    by = {}
    for it in items:
        by.setdefault(it['t'], {}).setdefault(it['l'], 0)
        by[it['t']][it['l']] += 1
    print('문장 %d개 (연구 %d · Syntalab %d · Lehrwerk 오답 %d)' % (len(items), sum(1 for x in items if x['o'] == 'r'),
          sum(1 for x in items if x['o'] == 's'), sum(1 for x in items if x['o'] == 'u')))
    for t in TYPES:
        print('  %-2s %-6s %3d  %s' % (t['k'], t['ko'], sum(by.get(t['k'], {}).values()), ' '.join('%s %d' % (l, by.get(t['k'], {}).get(l, 0)) for l in LEVELS)))
    if '--check' in sys.argv:
        return
    types = [{'k': t['k'], 'ko': t['ko'], 'de': t['de'], 'sub': t['sub'], 'base': t['base'], 'res': ko_html(t['res'])} for t in TYPES]
    data = {'levels': LEVELS, 'types': types, 'lessons': LESSONS, 'items': items}
    out = os.path.join(APP, 'assets', 'data.js')
    s = ('/* SODA FEHLERKLINIK 문장 — tools/build.py가 tools/*.txt에서 만듭니다. 직접 고치지 마세요. */\n'
         'window.FKD=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(out, 'w', encoding='utf-8').write(s)
    print('assets/data.js %d KB' % (len(s.encode('utf-8')) // 1024))
    subprocess.run([sys.executable, os.path.join(TOOLS, 'stamp.py')], check=False)


if __name__ == '__main__':
    main()
