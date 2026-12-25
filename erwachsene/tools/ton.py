"""ton.py: 음성을 내려받고 확인할 때 쓰는 도구 (2026.12.25)

  python3 erwachsene/tools/ton.py holen 폴더 상태답.json …
      ElevenLabs flow의 실행 결과(creative_get_flow_run_status 의 답을 파일로 저장한 것)를 읽어 폴더에 묶음.mp3 와 묶음.words.json 을 만든다.
      어느 묶음인지는 대본(tools/tts/이름_목소리_번호.json 의 script)이 같은지로 찾는다. 실패한 묶음, 기다리는 묶음, 든 크레딧도 알려 준다.

  python3 erwachsene/tools/ton.py pruefen b-b2-1/1 b-b2-1/2 …
      잘라 넣은 음성을 한 줄씩 음성 인식으로 받아쓰고 원고와 견준다. 컴퓨터에서 바로 돌리므로 크레딧이 들지 않는다.
      한 번에 원고와 같지 않은 줄은 빠르기를 바꿔 세 번 더 받아쓰고, 그래도 다른 줄만 보여 준다. 이름과 소리가 같은 말(per Sie / per se,
      Whorf / Worf)은 늘 남으므로 눈으로 본다. 낱말이 빠지거나 더 들어간 줄, 앞뒤 낱말이 잘린 줄이 있는지 보는 것이 목적이다.
      필요한 것(환경 변수 SODA_ASR 폴더 안): prog/bin/sherpa-onnx-offline (github.com/k2-fsa/sherpa-onnx 의 release v1.13.8, 리눅스 x64)와
      sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/ (같은 저장소의 release asr-models). 줄 하나에 0.4초쯤 걸린다(두 코어).
      결과는 SODA_ASR/ergebnis.json 에 남아서, 시간이 모자라면(SEK 초, 처음 값 520) 같은 명령을 다시 실행해 이어서 한다.
"""
import glob, json, os, re, subprocess, sys, time

T = os.path.dirname(os.path.abspath(__file__)); J = os.path.dirname(T)
sys.path.insert(0, os.path.join(os.path.dirname(J), 'tools'))
import ton_ort          # 과 음성은 저장소 SODA-Lehrwerk-AUDIO 에 있다


# ---------------------------------------------------------------- 내려받기
def holen(ziel, dateien):
    os.makedirs(ziel, exist_ok=True); eng = lambda s: ' '.join(s.split())
    skript = {}
    for f in glob.glob(os.path.join(T, 'tts', '*_??.json')):
        skript[eng(json.load(open(f, encoding='utf-8'))['script'])] = os.path.basename(f)[:-5]
    kredit = 0; ton = zeit = 0; warten = []

    def laden(url, wohin=None):
        r = subprocess.run(['curl', '-sS', '-f', url] + (['-o', wohin] if wohin else []), capture_output=True)
        if r.returncode:
            print('!! 내려받지 못함', r.stderr[:120].decode()); return None
        return r.stdout
    for datei in dateien:
        d = json.load(open(datei, encoding='utf-8'))
        for x in d.get('failures') or []:
            print('!! 실패', json.dumps(x, ensure_ascii=False)[:300])
        text = {m['generation_id']: m['prompt'] for m in d.get('media', [])}
        for g in d.get('generations', []):
            if g.get('model_id') == 'iterator':
                continue
            if g['status'] != 'completed':
                warten.append(g['id']); continue
            if g.get('modality') != 'audio':
                continue
            job = skript.get(eng(text.get(g['id'], '')))
            if not job:
                print('?? 대본을 찾지 못함', g['id'], text.get(g['id'], '')[:80]); continue
            p = os.path.join(ziel, job + '.mp3'); kredit += (g.get('price') or {}).get('credits', 0)
            if os.path.exists(p) or laden(g['content_url'], p) is not None:
                ton += 1
        for t in d.get('transcripts', []):                          # 받아쓰기 노드의 답: 낱말 시각
            w = t.get('words') or []
            if t.get('words_truncated'):
                roh = laden(t['words_download_url'])
                if roh is None:
                    continue
                w = json.loads(roh); w = w if isinstance(w, list) else w['words']
            w = [{'text': x['text'], 'start': x['start'], 'end': x['end']} for x in w if x.get('type', 'word') == 'word']
            job = skript.get(eng(' '.join(x['text'] for x in w)))
            if not job:
                print('?? 낱말 시각의 대본을 찾지 못함', ' '.join(x['text'] for x in w)[:80]); continue
            json.dump(w, open(os.path.join(ziel, job + '.words.json'), 'w', encoding='utf-8'), ensure_ascii=False); zeit += 1
    print('음성 %d묶음, 낱말 시각 %d묶음, 크레딧 %s, 기다리는 묶음 %d' % (ton, zeit, kredit, len(warten)))


# ---------------------------------------------------------------- 받아써서 견주기
EINS = 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split()
ZEHN = '- - zwanzig dreissig vierzig fünfzig sechzig siebzig achtzig neunzig'.split()


def wort(n, ein='eins'):
    if n < 20: return ein if n == 1 else EINS[n]
    if n < 100: return ((('ein' if n % 10 == 1 else EINS[n % 10]) + 'und') if n % 10 else '') + ZEHN[n // 10]
    if n < 1000: return ('' if n < 200 else EINS[n // 100]) + 'hundert' + (wort(n % 100) if n % 100 else '')
    if n < 1000000: return ('' if n < 2000 else wort(n // 1000, 'ein')) + 'tausend' + (wort(n % 1000) if n % 1000 else '')
    return str(n)


def glatt(s):
    s = s.lower().replace('ß', 'ss').replace('é', 'e').replace('à', 'a').replace('paragraph', 'paragraf').replace('%', ' prozent')
    return re.sub(r'(?<=\d)[ .](?=\d{3}\b)', '', s)


def lesarten(s):
    """받아쓴 글의 숫자를 낱말로 풀어 쓴 꼴들(띄어쓰기와 문장 부호 없이)"""
    aus = ['']
    for t in re.split(r'(\d+(?:[.,:]\d+)?\.?|\s+)', re.sub(r'([a-z])(\d)', r'\1 \2', glatt(s))):
        m = re.fullmatch(r'(\d+)(?:[.,:](\d+))?(\.?)', t)
        if m:
            n = int(m.group(1)); b = {1: 'erst', 3: 'dritt', 7: 'siebt', 8: 'acht'}.get(n, wort(n) + ('t' if n < 20 else 'st'))
            if m.group(2):
                l = [wort(n) + x + wort(int(m.group(2))) for x in ('', 'uhr', 'euro', 'komma')] + [wort(n) + 'komma' + ''.join(EINS[int(c)] for c in m.group(2))]
            else:
                l = [wort(n), wort(n, 'ein'), wort(n, 'eine'), ''.join(EINS[int(c)] for c in m.group(1))]
                if 1100 <= n < 2000: l.append(wort(n // 100) + 'hundert' + (wort(n % 100) if n % 100 else ''))
            if m.group(3): l += [b + e for e in ('e', 'en', 'er', 'es', 'em', 'ens')]
        else:
            l = [re.sub(r'[^a-z0-9äöü]+', '', t)]
        aus = [a + b_ for a in aus for b_ in l][:4000]
    return aus


def gleich(soll, ist):
    return re.sub(r'[^a-z0-9äöü]+', '', glatt(soll)) in lesarten(ist)


def erkennen(A, tmp, dateien, filt):
    M = glob.glob(os.path.join(A, 'sherpa-onnx-nemo-parakeet*'))[0] + '/'; wavs = []
    for i, f in enumerate(dateien):
        w = os.path.join(tmp, '%04d.wav' % i); wavs.append(w)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-af', filt, '-ar', '16000', '-ac', '1', w], check=True)
    r = subprocess.run([os.path.join(A, 'prog/bin/sherpa-onnx-offline'), '--encoder=' + M + 'encoder.int8.onnx', '--decoder=' + M + 'decoder.int8.onnx', '--joiner=' + M + 'joiner.int8.onnx',
                        '--tokens=' + M + 'tokens.txt', '--model-type=nemo_transducer', '--num-threads=2'] + wavs, capture_output=True, text=True)
    for w in wavs: os.remove(w)
    aus = [json.loads(l)['text'].strip() for l in (r.stdout + '\n' + r.stderr).split('\n') if l.startswith('{') and '"text"' in l]
    assert len(aus) == len(dateien), r.stderr[-300:]
    return aus


def pruefen(pids):
    A = os.environ.get('SODA_ASR') or sys.exit('SODA_ASR(음성 인식 프로그램과 모델이 든 폴더)를 정해 주세요. 이 파일의 맨 위에 적혀 있습니다.')
    tmp = os.path.join(A, 'tmp'); os.makedirs(tmp, exist_ok=True); cf = os.path.join(A, 'ergebnis.json'); t0 = time.time(); ende = float(os.environ.get('SEK', 520))
    erg = json.load(open(cf, encoding='utf-8')) if os.path.exists(cf) else {}; alle = {}
    for pid in pids:
        for key, ident in json.load(open(os.path.join(T, 'audio', pid.replace('/', '_') + '.json'), encoding='utf-8')).items():
            f = os.path.join(ton_ort.ordner('erwachsene', pid), ident + '.mp3'); k = '%s/%s' % (pid, ident)
            if not os.path.exists(f):
                print('!! 파일 없음', f); continue
            alle[k] = (f, key.split('|', 1)[1])
            if erg.get(k, {}).get('zeit') != int(os.path.getmtime(f)):
                erg[k] = {'soll': alle[k][1], 'ist': [], 'zeit': int(os.path.getmtime(f))}
    for runde, filt in enumerate(('adelay=250,apad=pad_dur=0.25', 'atempo=0.88,adelay=600,apad=pad_dur=0.6', 'atempo=1.1,adelay=500,apad=pad_dur=0.5', 'atempo=0.78,adelay=600,apad=pad_dur=0.6')):
        offen = sorted((k for k in alle if len(erg[k]['ist']) == runde and not any(gleich(erg[k]['soll'], x) for x in erg[k]['ist'])), key=lambda k: os.path.getsize(alle[k][0]))
        while offen and time.time() - t0 < ende:                    # 긴 줄과 짧은 줄을 섞으면 기억 장치를 많이 쓰므로 길이가 비슷한 것끼리 묶는다
            blk = []
            while offen and (not blk or (len(blk) + 1) * (os.path.getsize(alle[offen[0]][0]) / 5500.0 + 1.5) < 160):
                blk.append(offen.pop(0))
            for k, x in zip(blk, erkennen(A, tmp, [alle[k][0] for k in blk], filt)): erg[k]['ist'].append(x)
            json.dump(erg, open(cf, 'w', encoding='utf-8'), ensure_ascii=False)
        if offen:
            print('시간이 다 됐습니다. 같은 명령을 다시 실행하면 이어서 합니다(남은 줄 %d).' % len(offen)); return
    rest = [k for k in alle if not any(gleich(erg[k]['soll'], x) for x in erg[k]['ist'])]
    for k in sorted(rest):
        print(k, '|', erg[k]['soll'])
        for x in dict.fromkeys(erg[k]['ist']): print('       ', x)
    print('%d줄 가운데 원고와 다르게 들린 줄 %d (%.0f초)' % (len(alle), len(rest), time.time() - t0))


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) > 2 and a[0] == 'holen': holen(a[1], a[2:])
    elif len(a) > 1 and a[0] == 'pruefen': pruefen(a[1:])
    else: print(__doc__)
