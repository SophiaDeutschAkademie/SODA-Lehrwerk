"""ton_ort.py: 교재의 과 음성(mp3)이 있는 곳

성인 교재 세 권(erwachsene)과 청소년 교재(jugend)의 과 음성은 음성만 두는 저장소 SODA-Lehrwerk-AUDIO 에 있습니다.
GitHub Pages 사이트 하나는 1 GB까지라서 이 저장소에서 나눴습니다. 폴더는 두 저장소에서 이렇게 이어집니다.
  SODA-Lehrwerk-AUDIO/erwachsene/<단계>/<과>/*.mp3     basis/, studium/, beruf/ 의 과 화면
  SODA-Lehrwerk-AUDIO/jugend/<단계>/<과>/*.mp3         jugend/ 의 과 화면

화면은 URL 에서 음성을 듣습니다(과 화면의 data-audio). 도구(erwachsene/tools, jugend/tools)는 이 저장소 옆에 받아 둔 폴더에서 읽고 씁니다.
  git clone --depth 1 https://github.com/SophiaDeutschAkademie/SODA-Lehrwerk-AUDIO ../soda-lehrwerk-audio
다른 곳에 받았으면 환경 변수 SODA_AUDIO 에 그 폴더를 적습니다.

받아 두지 않아도 원고 검사(check)와 과 화면(site)은 됩니다. 그때는 파일 이름표(tools/audio/*.json)에 있는 음성이 모두 있다고 봅니다.
음성을 잘라 넣는 cut, 지우는 prune, 받아써서 견주는 ton.py pruefen 에는 폴더가 있어야 합니다.
"""
import os, sys

URL = 'https://sophiadeutschakademie.github.io/SODA-Lehrwerk-AUDIO/'
WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def speicher():
    """음성 저장소를 받아 둔 폴더. 없으면 ''"""
    e = os.environ.get('SODA_AUDIO')
    if e:
        if not os.path.isdir(e):
            sys.exit('SODA_AUDIO 에 적힌 폴더가 없습니다: ' + e)
        return os.path.abspath(e)
    for name in ('soda-lehrwerk-audio', 'SODA-Lehrwerk-AUDIO'):
        p = os.path.join(os.path.dirname(WURZEL), name)
        if os.path.isdir(os.path.join(p, 'erwachsene')):
            return p
    return ''


SPEICHER = speicher()


def url(buch, pid):
    """과 화면의 data-audio: 그 과의 음성 폴더 주소(끝에 /)"""
    return '%s%s/%s/' % (URL, buch, pid)


def ordner(buch, pid=''):
    """그 과의 음성 폴더(음성을 쓰거나 지우거나 읽을 때). 저장소를 받아 두지 않았으면 방법을 알리고 멈춘다"""
    if not SPEICHER:
        sys.exit('음성 저장소가 없습니다. 이 저장소 옆에 받아 주세요:\n  git clone --depth 1 https://github.com/SophiaDeutschAkademie/SODA-Lehrwerk-AUDIO %s'
                 % os.path.join(os.path.dirname(WURZEL), 'soda-lehrwerk-audio'))
    return os.path.join(SPEICHER, buch, pid)


def da(buch, pid, ident):
    """그 음성 파일이 있는가. 저장소를 받아 두지 않았으면 이름표를 믿고 있다고 본다"""
    return not SPEICHER or os.path.exists(os.path.join(SPEICHER, buch, pid, ident + '.mp3'))
