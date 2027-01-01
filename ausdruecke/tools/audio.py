#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표현 카드의 「일상을 위한 MSG」(data/msg.js) 녹음 더하기.

앱은 문장마다 `audio/<이름>.mp3`를 재생합니다. 이름은 화면에 보이는 문장의 md5 앞 열 자리이고,
data/ton.js 의 window.AUSD_TON 에 {"문장": "이름"}으로 적힌 것만 녹음으로 재생합니다(없으면 기기 음성).

  python3 ausdruecke/tools/audio.py plan <폴더>
      녹음이 없는 문장을 목소리별로 열 개씩 묶어 <폴더>/chunks.json에 적습니다.
      묶음의 `prompt`를 ElevenLabs Eleven Multilingual v2로 한 번에 만듭니다(문장 사이 2초 쉼).
      목소리: 표제와 대화의 B는 Mila(ZoxS77tXeRuNRJNif3rR), 대화의 A는 Felix(5E7eLPuxPjnAWDRiuU0r).
  python3 ausdruecke/tools/audio.py cut <폴더> <묶음 번호> <받은 mp3>
      쉼을 찾아 문장마다 자르고, 앞뒤 소리 없는 부분을 빼고 문장 안의 긴 쉼은 0.5초로 줄인 mp3를 audio/에 넣습니다(ffmpeg 필요).
      쉼의 수가 맞지 않으면 그 묶음에 늘어진 소리나 군더더기 소리가 낀 것이니, 그 문장만 다시 만듭니다.
  python3 ausdruecke/tools/audio.py stamp
      audio/에 파일이 있는 문장을 data/ton.js 에 적습니다. 남은 문장 수를 알려 줍니다.
      그다음 python3 tools/lern_build.py stamp 로 ?v= 를 맞춥니다.
"""
import hashlib, json, os, re, subprocess, sys

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MSG, TON, AUDIO = os.path.join(APP, 'data', 'msg.js'), os.path.join(APP, 'data', 'ton.js'), os.path.join(APP, 'audio')
VOICE = {'A': '5E7eLPuxPjnAWDRiuU0r', 'B': 'ZoxS77tXeRuNRJNif3rR'}
BREAK = ' <break time="2.0s" /> '


def read():
    """카드 자료와 지금의 녹음 표(문장 → 이름)"""
    js = 'global.window={};require(process.argv[1]);process.stdout.write(JSON.stringify(window.AUSD.msg))'
    D = json.loads(subprocess.check_output(['node', '-e', js, MSG]).decode('utf-8'))
    s = open(TON, encoding='utf-8').read()
    i = s.index('window.AUSD_TON = ') + len('window.AUSD_TON = ')
    AU, n = json.JSONDecoder().raw_decode(s[i:])
    return s, D, (AU, i, i + n)


def name(t): return hashlib.md5(t.encode()).hexdigest()[:10]


def say(t):
    """소리 낼 글. assets/engine.js 의 say()와 같은 규칙입니다(MSG 에 나오는 표시만)."""
    t = re.sub(r'\s*\([^)]*[가-힣][^)]*\)', '', t)
    t = re.sub(r'\s*\+\s*(?:\d\s*)?[가-힣]+', '', t)
    t = re.sub(r'\bLG\b', 'Liebe Grüße', t)
    t = re.sub(r'([!?])\s*/\s*', r'\1 ', t)
    t = re.sub(r'\s*/\s*', ', ', t)
    t = re.sub(r'\s*…\s*([,?])', r'\1', t)
    t = re.sub(r'\s*…$', '', t)
    t = re.sub(r'^[\s…,.]+', '', t)
    return re.sub(r'\s+', ' ', t).strip()


def texts(D):
    """문장 → 목소리(먼저 나온 자리의 역할), 카드 차례대로"""
    v = {}
    for c in D['cards']:
        for t, r in [(c[4], 'B')] + [(l[1], l[0]) for l in c[6]]:
            v.setdefault(t, r)
    return v


def plan(folder):
    _, D, (AU, _, _) = read()
    os.makedirs(folder, exist_ok=True)
    chunks = []
    for v in 'AB':
        cur, n = [], 0
        for t, r in texts(D).items():
            if r != v or t in AU: continue
            if cur and (len(cur) >= 10 or n + len(t) > 600):
                chunks.append((v, cur)); cur, n = [], 0
            cur.append(t); n += len(t)
        if cur: chunks.append((v, cur))
    out = [{'id': i, 'voice': v, 'voice_id': VOICE[v], 'texts': ts, 'prompt': BREAK.join(say(t) for t in ts)} for i, (v, ts) in enumerate(chunks)]
    json.dump(out, open(os.path.join(folder, 'chunks.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('묶음 %d개, 문장 %d개, 글자 %d자(쉼 표시 포함)' % (len(out), sum(len(c['texts']) for c in out), sum(len(c['prompt']) for c in out)))


def dur(p): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode())


def teil(raw, a, b, t):
    """받은 mp3의 a~b초를 문장 t의 녹음으로: 앞뒤 소리 없는 부분을 빼고, 문장 안의 쉼은 0.5초까지만 남김"""
    p = os.path.join(AUDIO, name(t) + '.mp3')
    trim = 'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
    mitte = 'silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-50dB,'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', '%.3f' % a, '-to', '%.3f' % b, '-i', raw, '-af', trim * 2 + mitte + 'afade=t=in:d=0.01,apad=pad_dur=0.12', '-ac', '1', '-b:a', '48k', p], check=True)
    d = dur(p)
    print('  %s %.2f초 %s%s' % (name(t), d, t, '   ← 길이 확인' if d < 0.25 or d > 1.6 + len(t) * 0.16 else ''))


def cut(folder, cid, raw):
    ch = json.load(open(os.path.join(folder, 'chunks.json'), encoding='utf-8'))[int(cid)]
    n, end, gaps = len(ch['texts']), dur(raw), []
    for thr in ('-35dB', '-30dB', '-40dB'):
        # 넣은 쉼은 2초쯤이고 문장 안의 쉼은 길어도 1.4초라서 1.6초로 가름. 1.6초가 안 되는 자리는 군더더기 소리가 낀 것
        r = subprocess.run(['ffmpeg', '-i', raw, '-af', 'silencedetect=noise=%s:d=1.6' % thr, '-f', 'null', '-'], capture_output=True, text=True).stderr
        st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]
        en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
        gaps = [(a, b) for a, b in zip(st, en) if a > 0.2 and b < end - 0.05]
        if len(gaps) == n - 1: break
    if len(gaps) != n - 1: sys.exit('묶음 %s: 문장 %d개인데 쉼이 %d곳입니다. 넣지 않았습니다.' % (cid, n, len(gaps)))
    at = [0.0] + [(a + b) / 2 for a, b in gaps] + [end]
    for i, t in enumerate(ch['texts']): teil(raw, at[i], at[i + 1], t)


def stamp():
    s, D, (AU, i, j) = read()
    new = {t: name(t) for t in texts(D) if t not in AU and os.path.exists(os.path.join(AUDIO, name(t) + '.mp3'))}
    AU.update(new)
    open(TON, 'w', encoding='utf-8').write(s[:i] + json.dumps(AU, ensure_ascii=False, separators=(',', ':')) + s[j:])
    print('녹음 %d개를 적었습니다. 녹음이 없는 문장 %d개' % (len(new), sum(t not in AU for t in texts(D))))


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['plan'] and len(a) == 2: plan(a[1])
    elif a[:1] == ['cut'] and len(a) == 4: cut(*a[1:])
    elif a == ['stamp']: stamp()
    else: sys.exit(__doc__)
