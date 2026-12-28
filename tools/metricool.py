#!/usr/bin/env python3
"""Metricool 방문 통계 태그(<script id="soda-metricool">)를 모든 학습 페이지와 교재 틀에 넣는 도구.

  python3 tools/metricool.py            태그가 빠졌거나 경로가 다른 파일이 있는지 검사합니다. 있으면 알려 주고 1로 끝납니다
  python3 tools/metricool.py --write    빠진 곳에 넣고 다른 것은 맞춥니다. 오프라인 캐시를 쓰는 grammatik · hoertraining 의 sw.js VERSION 도 맞춥니다

넣는 곳은 GoatCounter 줄(#soda-analytics)이 있는 모든 .html 입니다. 접속자 신호(#soda-presence)가 바로 아래에 있으면 그 아래, 없으면 GoatCounter 줄 아래에 둡니다.
무엇을 보내는지는 assets/metricool.js 한 파일에 있습니다. 보내는 내용을 바꾸거나 끌 때는 그 파일만 고치고 이 도구는 실행하지 않아도 됩니다.
새 페이지를 만들었을 때만 --write 를 실행합니다. 설명은 README 「Metricool 방문 통계」에 있습니다.

페이지를 통째로 새로 쓰는 도구는 이 태그를 스스로 넣습니다: nachschlagen/tools/build.py · lernmethoden/build.py · tools/pdf_page.py ·
dtz/src/soda-theme.py · testdaf/digital-src/soda-theme.py. 교재(basis · studium · beruf · jugend · kinder)와 praefixe 는 아래 TEMPLATES 의 틀에서 옵니다.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKIP_DIRS = {'.git', 'node_modules', '__pycache__'}

# 틀은 놓인 폴더가 아니라 만들어질 페이지의 자리를 기준으로 경로를 적습니다
TEMPLATES = {
    'erwachsene/tools/page.html': '../../../',
    'erwachsene/tools/shell.html': '../',
    'jugend/tools/page.html': '../../../',
    'jugend/tools/shell.html': '../',
    'kinder/tools/shell.html': '../',
    'praefixe/src/blocks/soda-presence.html': '../',
}

OLD = re.compile(r'<script id="soda-metricool"[^>]*></script>\n?')
PLACE = re.compile(r'<script id="soda-analytics"[^>]*></script>\n(?:<script id="soda-presence">[^\n]*</script>\n)?')


def tag(up):
    return '<script id="soda-metricool" src="%sassets/metricool.js" async></script>' % up


def up_of(rel):
    return TEMPLATES[rel] if rel in TEMPLATES else '../' * rel.count('/')


def files():
    for base, dirs, names in os.walk(ROOT):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(names):
            if name.endswith('.html'):
                path = os.path.join(base, name)
                with open(path, encoding='utf-8', newline='') as f:
                    text = f.read()
                if '<script id="soda-analytics"' in text:
                    yield os.path.relpath(path, ROOT).replace(os.sep, '/'), text


def fixed(rel, text):
    """태그가 제자리에 정확히 하나 있는 글. 넣을 자리가 하나가 아니면 None."""
    bare = OLD.sub('', text)
    if len(PLACE.findall(bare)) != 1:
        return None
    return PLACE.sub(lambda m: m.group(0) + tag(up_of(rel)) + '\n', bare)


def main(argv):
    write = '--write' in argv
    total, changed, odd = 0, [], []
    for rel, text in files():
        total += 1
        new = fixed(rel, text)
        if new is None:
            odd.append(rel)
        elif new != text:
            changed.append(rel)
            if write:
                with open(os.path.join(ROOT, rel), 'w', encoding='utf-8', newline='') as f:
                    f.write(new)
    if odd:
        print('넣을 자리를 찾지 못한 파일 %d개(직접 확인):' % len(odd))
        for rel in odd[:20]:
            print('  ' + rel)
    if write:
        print('GoatCounter 줄이 있는 파일 %d개 가운데 %d개에 Metricool 태그를 넣거나 맞췄습니다.' % (total, len(changed)))
        if changed:
            sys.path.insert(0, os.path.join(ROOT, 'tools'))
            import presence
            presence.sw_versions()
        return 1 if odd else 0
    if changed:
        print('Metricool 태그가 빠졌거나 다른 파일 %d개(--write 로 맞춥니다):' % len(changed))
        for rel in changed[:20]:
            print('  ' + rel)
        if len(changed) > 20:
            print('  … 그 밖에 %d개' % (len(changed) - 20))
    if changed or odd:
        return 1
    print('GoatCounter 줄이 있는 파일 %d개에 Metricool 태그가 모두 있습니다.' % total)
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
