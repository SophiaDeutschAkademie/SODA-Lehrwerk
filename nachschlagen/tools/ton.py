#!/usr/bin/env python3
"""찾아보기의 손으로 쓴 페이지(tools/hand/)가 쓰는 녹음을 nachschlagen/ton/ 에 만듭니다.

  1) python3 nachschlagen/tools/build.py --ohne-ton
     녹음이 없는 독일어를 한 줄에 하나씩 보여 줍니다. 녹음이 없는 글은 기기의 독일어 음성(TTS)으로 읽으므로 모두 만들 필요는 없습니다.
  2) ElevenLabs: 모델 eleven_v4, 언어 de, 목소리 Mila(ZoxS77tXeRuNRJNif3rR). 글 사이에 [long pause] 를 넣어 한 번에 만듭니다.
  3) python3 nachschlagen/tools/ton.py 내려받은.mp3 @liste.txt      liste.txt 는 만든 차례대로 한 줄에 글 하나.
     파일 이름을 따로 정하려면 「글 @이름」 으로 적습니다(글자 이름: A @buchstabe-a).
     나눈 수가 글의 수와 다르면 아무것도 쓰지 않습니다.

이름은 글을 소문자로 바꾼 것(guten-tag.mp3, 묻는 문장은 -q)이고 hand.py 의 pfad 가 같은 규칙으로 찾습니다.
자르고 크기를 맞추는 방법은 발음 훈련(aussprachetraining/tools/ton.py)과 같습니다. numpy 와 ffmpeg 가 필요합니다."""
import importlib.util
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
ZIEL = os.path.join(ROOT, 'nachschlagen', 'ton')
sys.dont_write_bytecode = True
_s = importlib.util.spec_from_file_location('auston', os.path.join(ROOT, 'aussprachetraining', 'tools', 'ton.py'))
A = importlib.util.module_from_spec(_s)
_s.loader.exec_module(A)


def schneiden(src, liste, nur_zeigen=False):
    import numpy as np
    SR = A.SR
    x = A.laden(src, SR)
    for g in (.9, .75, .6, .5, .45, .4, .35, .3, .25, .2, .16, .13):
        t = A.teile(x, SR, g)
        if len(t) == len(liste):
            break
    else:
        sys.exit('나눈 수가 글의 수(%d)와 맞지 않습니다: %s' % (len(liste), [(g, len(A.teile(x, SR, g))) for g in (.9, .6, .4, .3, .2, .13)]))
    os.makedirs(ZIEL, exist_ok=True)
    for (a, b), z in zip(t, liste):
        text, _, name = z.partition(' @')
        name = name or A.slug(text)
        print('%6.2f–%6.2f  %.2f초  %s → %s.mp3' % (a, b, b - a, text, name))
        if nur_zeigen:
            continue
        y = x[int(max(0, a - .07) * SR):int((b + .12) * SR)].copy()
        fr = SR // 100
        n = len(y) // fr
        e = np.sqrt((y[:n * fr].reshape(n, fr) ** 2).mean(1) + 1e-12)
        k = .1 / np.sqrt((e[e > e.max() * .05] ** 2).mean())             # 소리가 나는 곳의 평균 크기를 -20dB 로
        y = np.clip(y * min(k, .84 / (np.abs(y).max() + 1e-9)), -1, 1)
        k = int(.008 * SR)
        y[:k] *= np.linspace(0, 1, k)
        k = int(.04 * SR)
        y[-k:] *= np.linspace(1, 0, k)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '5', '-map_metadata', '-1', '-write_xing', '1', os.path.join(ZIEL, name + '.mp3')],
                       input=y.astype(np.float32).tobytes(), check=True)
    print('틈 %.2f초로 나눔 · %d개' % (g, len(t)))


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if x != '--zeigen']
    if len(a) != 2 or not a[1].startswith('@'):
        sys.exit(__doc__)
    schneiden(a[0], [z.strip() for z in open(a[1][1:], encoding='utf-8') if z.strip()], '--zeigen' in sys.argv)
