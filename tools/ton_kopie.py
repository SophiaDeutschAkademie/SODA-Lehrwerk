"""ton_kopie.py: 다른 과에 이미 있는 같은 음성을 가져온다 (2027.01.02)

  python3 tools/ton_kopie.py --zeigen     무엇을 가져올 수 있는지만 센다
  python3 tools/ton_kopie.py              파일을 복사하고 이름표(tools/audio/*.json)에 적는다

「더 알아 둘 낱말」은 같은 낱말과 예문이 여러 교재에 나온다(청소년과 성인, 대학생과 직장인). 음성은 한 번만 만들고 나머지 과에는 복사한다.
음성 대본을 만드는 lektion.py tts 도 그래서 같은 목소리의 같은 줄을 한 번만 넣는다. 다른 교재에서 지금 만들고 있는 대본까지 빼려면
환경 변수 SODA_GEPLANT 에 그 대본들을 적는다 (보기: SODA_GEPLANT='jugend/tools/tts/jmw_*_??.json' python3 erwachsene/tools/lektion.py tts emw).
순서: 두 교재의 tts -> 음성 만들기 -> 두 교재의 cut -> ton_kopie.py -> 두 교재의 site
음성 저장소(SODA-Lehrwerk-AUDIO)를 이 저장소 옆에 받아 두어야 한다 (tools/ton_ort.py).
"""
import importlib.util, json, os, shutil, sys

T = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(T)
sys.path.insert(0, T)
import ton_ort


def laden(buch):
    w = os.path.join(ROOT, buch, 'tools'); sys.path.insert(0, w)
    sp = importlib.util.spec_from_file_location('lektion_' + buch, os.path.join(w, 'lektion.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
    sys.path.pop(0)
    return m


def main(zeigen):
    M = {b: laden(b) for b in ('jugend', 'erwachsene')}; quelle = {}; stimme = {b: {k: v['voice'] for k, v in m.CAST.items()} for b, m in M.items()}
    for b, m in M.items():
        for p in m.pages():
            if not os.path.exists(m.amap_path(p['id'])):
                continue
            mp = m.amap(p['id'])
            for k, i in mp.items():
                who, text = k.split('|', 1)
                f = os.path.join(ton_ort.ordner(b, p['id']), i + '.mp3')
                if who in stimme[b] and os.path.exists(f):
                    quelle.setdefault((stimme[b][who], text), f)
    n = fehlt = 0
    for b, m in M.items():
        for it in m.missing_audio(m.want([])):
            q = [quelle.get((stimme[b][it['who']], t)) for t in it['parts']]
            if not all(q):
                fehlt += 1; continue
            n += 1
            if zeigen:
                continue
            mp = m.amap(it['pid']); pre = m.CAST[it['who']]['pre']
            for t, f in zip(it['parts'], q):
                used = set(mp.values()); i = 1
                while '%s%02d' % (pre, i) in used:
                    i += 1
                mp[it['who'] + '|' + t] = '%s%02d' % (pre, i)
                ziel = os.path.join(ton_ort.ordner(b, it['pid']), '%s%02d.mp3' % (pre, i)); os.makedirs(os.path.dirname(ziel), exist_ok=True); shutil.copyfile(f, ziel)
            json.dump(mp, open(m.amap_path(it['pid']), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('가져%s 줄 %d, 음성이 아직 없는 줄 %d' % ('올 수 있는' if zeigen else '온', n, fehlt))


if __name__ == '__main__':
    main('--zeigen' in sys.argv)
