#!/usr/bin/env python3
"""VOKALAB 단어 데이터(vokalab/data/words.js) 점검 도구.

  python3 tools/vokalab_data.py            점검만 합니다(고칠 것이 있으면 목록을 보이고 1로 끝납니다).
  python3 tools/vokalab_data.py --stamp    점검한 뒤 vokalab/index.html 의 words.js?v= · kombi.js?v= 값을 지금 파일에 맞춥니다.

단어 파일을 고쳤으면(뜻 수정, 단어 추가·삭제, 시험용 목록 변경) 반드시 --stamp 로 실행하고 index.html 도 함께 올립니다.
v= 값이 그대로면 학생 브라우저가 예전 단어 파일을 계속 쓸 수 있습니다.

주관식 채점도 함께 확인합니다(tools/vokalab_grade.js, node 필요). 표제어를 채점기가 읽지 못하거나, 화면의 정답을 그대로 쓴 답이
오답이 되는 단어가 하나라도 있으면 오류로 끝납니다. 오류가 있으면 올리지 않습니다.

규칙(README 「VOKALAB 파일 구성」과 같습니다)
  - 단어 번호 i 는 레벨 안에서 고유하고, 한번 쓴 번호는 바꾸거나 다시 쓰지 않습니다(학습 기록이 번호로 단어를 찾습니다).
  - 새 단어: 그 레벨의 n 을 번호로 쓰고 n 을 1 늘립니다. 줄은 어디에 넣어도 됩니다.
  - 단어 삭제: 줄을 지우고 그 레벨의 gone 에 "번호": -1 (같은 레벨의 다른 단어로 합쳤으면 그 단어 번호)을 더합니다.
  - 시험용 단어 추가: exam.<레벨>.seq 끝에 번호를 붙이고 그 단어에 "x":1 을 적습니다. seq 의 순서와 이미 있는 번호는 바꾸지 않습니다.
  - 다른 레벨로 옮기기: 예전 레벨에서는 단어 삭제와 같고(gone 에 -1), 새 레벨에서는 새 단어와 같습니다. 새 줄에 "mv":["예전 레벨",예전 번호]를
    적으면 예전 레벨에서 공부한 기록이 이어집니다. 그림은 새 레벨의 새 번호로 파일을 옮깁니다.
  - 힌트 그림: vokalab/img/<레벨>/<번호>.webp 를 넣고 그 단어에 "h":1 을 적습니다. 그림을 바꿨으면 imgv 를 1 늘립니다.
    뜻이 같은 다른 단어의 그림을 함께 쓰려면 파일을 베끼지 않고 "h":"레벨/번호" 로 그 그림을 가리킵니다("h":"a12/390").
    그림이 있는 단어를 지우거나 옮기기 전에, 그 그림을 가리키는 단어가 있는지 이 도구로 봅니다(파일이 없어지면 오류로 나옵니다).
  - 결합 표현(동사와 전치사 · 명사와 동사, 레벨의 cat 이 kombi): 새 표현은 그 레벨의 맨 끝에 더하고 lv(낱말의 레벨)를 적습니다. 동사와 전치사에는
    wo(의문사), 명사와 동사에는 hl([예문 속 동사], [예문 속 명사])과 있으면 syn(바꿔 쓰는 말)을 적습니다. 표제는 「말 + 전치사 + 격」 꼴입니다.
    색 · 그림 · 암기 요령은 vokalab/data/kombi.js 에 있고, 이 파일을 고친 뒤에도 --stamp 로 실행합니다.
"""
import hashlib, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOKA = os.path.join(ROOT, 'vokalab')
WORDS = os.path.join(VOKA, 'data', 'words.js')
INDEX = os.path.join(VOKA, 'index.html')
KOMBI = os.path.join(VOKA, 'data', 'kombi.js')


def load():
    raw = open(WORDS, encoding='utf-8').read()
    a = raw.index('window.VOKA_DATA=') + len('window.VOKA_DATA=')
    b = raw.rstrip().rfind(';')
    return raw, json.loads(raw[a:b])


def kombi(L, errs):
    """결합 표현의 칸: 화면(voka-kombi-js)이 표제와 예문을 낱말로 나눠 읽으므로 꼴이 맞아야 한다"""
    if L.get('grp') not in ('verben', 'nomen') or not L.get('lv'): errs.append('%s: grp(verben · nomen)와 lv(묶음 안의 레벨 이름)를 적으세요' % L['id'])
    seen = set()
    for w in L['words']:
        where = '%s#%s %s' % (L['id'], w.get('i'), w.get('de', '')[:40])
        if not re.fullmatch(r'[ABC][12]', str(w.get('lv', ''))): errs.append('lv(낱말의 레벨)가 없음: ' + where)
        if (w.get('lv'), w['de']) in seen: errs.append('같은 레벨에 같은 표제가 둘: ' + where)
        seen.add((w.get('lv'), w['de']))
        if L.get('grp') == 'verben':
            if not re.search(r' (an|auf|aus|bei|durch|für|gegen|hinter|in|mit|nach|über|um|unter|von|vor|zu|zwischen) \+ [ADG]$', w['de']): errs.append('표제가 「말 + 전치사 + 격」 꼴이 아님: ' + where)
            if not w.get('wo'): errs.append('wo(의문사)가 없음: ' + where)
        else:
            hl = w.get('hl')
            if not (isinstance(hl, list) and len(hl) == 2): errs.append('hl([예문 속 동사], [예문 속 명사])이 없음: ' + where); continue
            ex = re.split(r'\s+', re.sub(r'[.,!?:;"„“]', '', w.get('ex', '')))
            for x in hl[0] + hl[1]:
                if x not in ex: errs.append('hl 의 「%s」가 예문에 없음: %s' % (x, where))
            if not hl[0]: errs.append('hl 에 예문 속 동사가 없음: ' + where)


def main():
    stamp = '--stamp' in sys.argv
    raw, D = load()
    errs, warns = [], []
    from_ = {}
    used_img = set()
    total = 0
    for L in D['levels']:
        lid = L['id']
        n = L.get('n', 0)
        gone = {int(k): v for k, v in (L.get('gone') or {}).items()}
        seen = {}
        for w in L['words']:
            i = w.get('i')
            where = '%s#%s %s' % (lid, i, w.get('de', '')[:30])
            if not isinstance(i, int) or i < 0:
                errs.append('번호(i)가 없거나 잘못됨: ' + where); continue
            if i in seen: errs.append('번호가 겹침: %s ↔ %s' % (where, seen[i]))
            seen[i] = where
            if i >= n: errs.append('번호가 n(%d) 이상: %s → n 을 늘리세요' % (n, where))
            if i in gone: errs.append('gone 에 있는 번호를 다시 씀: ' + where)
            for f in ('de', 'ko', 'ex', 'exKo'):
                if not str(w.get(f, '')).strip(): errs.append('%s 가 비어 있음: %s' % (f, where))
            if not re.search(r' · \[[^\]]+\]\s*$', str(w.get('ko', ''))): errs.append('뜻 끝에 「 · [품사]」가 없음: ' + where)
            if re.search(r'\(Pl\.\)|-̈', str(w.get('de', ''))): warns.append('표기 통일: (Pl.) → (Pl), -̈ → ⸚ : ' + where)
            h = w.get('h')
            own = os.path.join(VOKA, 'img', lid, '%d.webp' % i)
            if h not in (None, 0, 1) and not (isinstance(h, str) and re.fullmatch(r'\w+/\d+', h)): errs.append('h 는 1 또는 "레벨/번호"로 적습니다: ' + where)
            elif isinstance(h, str):                                        # 다른 단어의 그림을 함께 씀
                if h == '%s/%d' % (lid, i): errs.append('자기 그림이면 h 를 1 로 적습니다: ' + where)
                elif not os.path.exists(os.path.join(VOKA, 'img', *h.split('/')) + '.webp'): errs.append('h 가 가리키는 그림 %s 가 없음: %s' % (h, where))
                used_img.add(h)
            elif h:
                if not os.path.exists(own): errs.append('h 표시가 있는데 그림 파일이 없음: ' + where)
                used_img.add('%s/%d' % (lid, i))
            if h != 1 and os.path.exists(own): warns.append('그림 파일은 있는데 h 가 1 이 아님: ' + where)
        for g, to in gone.items():
            if g >= n: errs.append('%s gone 번호 %d 가 n 이상' % (lid, g))
            if to != -1 and to not in seen: errs.append('%s gone %d 가 가리키는 단어 %s 가 없음' % (lid, g, to))
        miss = [i for i in range(n) if i not in seen and i not in gone]
        if miss: errs.append('%s: 번호가 비어 있는데 gone 에 없음(단어를 지웠으면 gone 에 적으세요): %s%s' % (lid, miss[:12], ' …' if len(miss) > 12 else ''))
        ex = (D.get('exam') or {}).get(lid)
        xs = set()
        if ex:
            seq = ex.get('seq') or []
            if len(seq) != len(set(seq)): errs.append('%s 시험용 seq 에 같은 번호가 두 번 있음' % lid)
            for i in seq:
                if i in seen: xs.add(i)
                elif i not in gone: errs.append('%s 시험용 seq 의 번호 %s 가 단어 목록에도 gone 에도 없음' % (lid, i))
        for w in L['words']:
            if bool(w.get('x')) != (w.get('i') in xs): errs.append('x 표시와 시험용 seq 가 다름: %s#%s %s' % (lid, w.get('i'), w.get('de', '')[:30]))
        m = re.search(r'([\d,]+)개', L.get('desc', ''))
        if m and int(m.group(1).replace(',', '')) != len(L['words']): warns.append('%s 설명(desc)의 단어 수 %s ≠ 실제 %d' % (lid, m.group(1), len(L['words'])))
        for w in L['words']:                                                # 다른 레벨에서 옮겨 온 단어
            mv = w.get('mv')
            if mv is None: continue
            where = '%s#%s %s' % (lid, w.get('i'), w.get('de', '')[:30])
            src = next((x for x in D['levels'] if isinstance(mv, list) and mv and x['id'] == mv[0]), None)
            if not src or src is L or len(mv) < 2: errs.append('mv 는 ["다른 레벨", 예전 번호 …]로 적습니다: ' + where); continue
            for i in mv[1:]:
                if (src.get('gone') or {}).get(str(i)) != -1: errs.append('mv 의 예전 번호 %s %s 가 그 레벨의 gone 에 -1 로 없음: %s' % (mv[0], i, where))
                if (mv[0], i) in from_: errs.append('같은 예전 번호를 두 단어의 mv 가 가리킴: %s ↔ %s' % (where, from_[(mv[0], i)]))
                from_[(mv[0], i)] = where
        if L.get('cat') == 'kombi': kombi(L, errs)
        total += len(L['words'])
        print('%-4s 단어 %5d (번호 %d까지, 뺀 번호 %d) · 시험용 %4d · 그림 %4d' % (lid, len(L['words']), n, len(gone), len(xs), sum(1 for w in L['words'] if w.get('h'))))
    files = {'%s/%s' % (d, f[:-5]) for d in os.listdir(os.path.join(VOKA, 'img')) if os.path.isdir(os.path.join(VOKA, 'img', d)) for f in os.listdir(os.path.join(VOKA, 'img', d)) if f.endswith('.webp')}
    for f in sorted(files - used_img): warns.append('아무 단어도 쓰지 않는 그림: vokalab/img/%s.webp' % f)
    print('그림 파일 %d장 · 그림이 있는 단어 %d개(다른 단어의 그림을 함께 쓰는 단어 %d개)' % (len(files), sum(1 for L in D['levels'] for w in L['words'] if w.get('h')), sum(1 for L in D['levels'] for w in L['words'] if isinstance(w.get('h'), str))))
    html = open(INDEX, encoding='utf-8', newline='').read()
    kraw = open(KOMBI, encoding='utf-8').read()
    for name, text in (('words.js', raw), ('kombi.js', kraw)):
        ver = hashlib.sha1(text.encode('utf-8')).hexdigest()[:10]
        rx = r'(data/%s\?v=)([0-9a-zA-Z]+)' % re.escape(name)
        used = [m[1] for m in re.findall(rx, html)]
        print('%s%s 버전 %s · index.html 이 가리키는 버전 %s' % ('모두 %d단어 · ' % total if name == 'words.js' else '', name, ver, sorted(set(used)) or '없음'))
        if not used: errs.append('index.html 에 data/%s?v= 가 없음' % name)
        elif set(used) != {ver}:
            if stamp:
                html = re.sub(rx, r'\g<1>' + ver, html)
                open(INDEX, 'w', encoding='utf-8', newline='').write(html)
                print('index.html 의 %s?v= 를 %s 로 맞췄습니다(%d곳).' % (name, ver, len(used)))
            else:
                errs.append('index.html 의 %s?v= 가 파일과 다름 → python3 tools/vokalab_data.py --stamp' % name)
    # 주관식 채점: 모든 단어에 학생이 쓰는 여러 표기로 답을 넣어 본다
    try:
        g = subprocess.run(['node', os.path.join(ROOT, 'tools', 'vokalab_grade.js')], capture_output=True, encoding='utf-8')
        print((g.stdout.strip() or g.stderr.strip()[-800:]))
        if g.returncode: errs.append('주관식 채점이 어긋남(위 목록) → 표제어의 표기를 맞추거나 index.html 의 voka-grade-js 를 고치세요')
    except FileNotFoundError:
        errs.append('node 가 없어 주관식 채점을 확인하지 못함 → node 를 설치하고 다시 실행하세요')
    for w in warns: print('주의: ' + w)
    for e in errs: print('오류: ' + e)
    print('오류 %d개, 주의 %d개' % (len(errs), len(warns)))
    return 1 if errs else 0


if __name__ == '__main__':
    sys.exit(main())
