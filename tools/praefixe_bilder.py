#!/usr/bin/env python3
"""「독일어 전철의 모든 것」(praefixe/) 대표 문장 그림을 다루는 도구.

그림은 한 장에 네 장면(2×2)으로 생성한 시트를 잘라서 씁니다(README 「전철의 모든 것 고치기」).
Pillow 와 numpy 가 있어야 합니다.

    # 1) 시트 한 장을 네 장면으로 자르기 (왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래 순서)
    python3 tools/praefixe_bilder.py cut 시트.png abholen anrufen aufstehen zumachen --out 작업폴더

    # 2) 자른 그림(png)을 praefixe/img/ 에 webp 로 넣기 (4:3, 너비 640 이하)
    python3 tools/praefixe_bilder.py export 작업폴더 [이름 …]

    # 3) 화살표 좌표를 읽는 눈금 그림 만들기 (가로 0–100, 세로 0–75)
    python3 tools/praefixe_bilder.py grid 눈금.png abholen anrufen …

파일 이름은 원형에서 ä→ae, ö→oe, ü→ue, ß→ss 로 바꾼 것입니다(zurückkommen → zurueckkommen).
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'praefixe', 'img')


def ink(a, thr=238):
    """흰 바탕이 아닌 곳."""
    return a.min(axis=2) < thr


def best_cut(profile, lo, hi):
    """lo~hi 사이에서 잉크가 가장 적은 줄들 가운데 가장 긴 구간의 가운데."""
    seg = profile[lo:hi]
    m = seg.min()
    idx = np.where(seg <= m + max(1, int(0.002 * seg.max())))[0]
    runs, start = [], idx[0]
    for i in range(1, len(idx) + 1):
        if i == len(idx) or idx[i] != idx[i - 1] + 1:
            runs.append((start, idx[i - 1]))
            start = idx[i] if i < len(idx) else None
    a, b = max(runs, key=lambda r: r[1] - r[0])
    return lo + (a + b) // 2, int(m)


def fit43(tile, pad=0.045, ratio=4 / 3):
    """내용 둘레에 여백을 두고 4:3 흰 바탕에 놓습니다."""
    a = np.asarray(tile).astype(int)
    ys, xs = np.where(ink(a))
    if len(xs) == 0:
        return tile
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    w2, h2 = (x1 - x0) * (1 + 2 * pad), (y1 - y0) * (1 + 2 * pad)
    if w2 / h2 < ratio:
        w2 = h2 * ratio
    else:
        h2 = w2 / ratio
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bx, by = int(round(cx - w2 / 2)), int(round(cy - h2 / 2))
    W, H = int(round(w2)), int(round(h2))
    out = Image.new('RGB', (W, H), (255, 255, 255))
    sx0, sy0 = max(bx, 0), max(by, 0)
    sx1, sy1 = min(bx + W, tile.width), min(by + H, tile.height)
    out.paste(tile.crop((sx0, sy0, sx1, sy1)), (sx0 - bx, sy0 - by))
    return out


def cut(path, names, outdir):
    im = Image.open(path).convert('RGB')
    m = ink(np.asarray(im).astype(int))
    H, W = m.shape
    hy, hm = best_cut(m.sum(axis=1), int(H * .38), int(H * .62))
    # 세로 경계는 윗줄과 아랫줄에서 따로 찾습니다(두 줄의 틈이 어긋날 수 있음)
    vt, vtm = best_cut(m[:hy].sum(axis=0), int(W * .36), int(W * .64))
    vb, vbm = best_cut(m[hy:].sum(axis=0), int(W * .36), int(W * .64))
    os.makedirs(outdir, exist_ok=True)
    quads = [(0, 0, vt, hy), (vt, 0, W, hy), (0, hy, vb, H), (vb, hy, W, H)]
    for name, q in zip(names, quads):
        tile = fit43(im.crop(q))
        tile.save(os.path.join(outdir, name + '.png'))
        print('%s %dx%d' % (name, tile.width, tile.height))
    if max(hm, vtm, vbm):
        print('! 경계에 그림이 걸려 있습니다(가로 %d, 위 세로 %d, 아래 세로 %d). 잘린 곳을 확인하세요.' % (hm, vtm, vbm))


def export(srcdir, names):
    os.makedirs(IMG, exist_ok=True)
    names = names or sorted(f[:-4] for f in os.listdir(srcdir) if f.endswith('.png'))
    for n in names:
        im = Image.open(os.path.join(srcdir, n + '.png')).convert('RGB')
        w = min(im.width, 640)
        w -= w % 4
        im = im.resize((w, w * 3 // 4), Image.LANCZOS)
        out = os.path.join(IMG, n + '.webp')
        im.save(out, 'WEBP', quality=84, method=6)
        print('%s %dx%d %.0f KB' % (n, w, w * 3 // 4, os.path.getsize(out) / 1024))


def grid(out, names, cols=3, tw=580):
    """화살표 좌표를 읽기 위한 눈금 그림. 가로 0–100, 세로 0–75."""
    th = tw * 3 // 4
    font = ImageFont.load_default()
    rows = (len(names) + cols - 1) // cols
    S = Image.new('RGB', (cols * (tw + 8) + 8, rows * (th + 28) + 8), '#555555')
    d = ImageDraw.Draw(S)
    for i, n in enumerate(names):
        im = Image.open(os.path.join(IMG, n + '.webp')).convert('RGB').resize((tw, th), Image.LANCZOS)
        g = ImageDraw.Draw(im)
        for k in range(1, 10):
            x = tw * k // 10
            g.line([(x, 0), (x, th)], fill=(255, 0, 255) if k == 5 else (0, 200, 255))
            g.text((x + 2, 1), str(k * 10), fill=(200, 0, 120), font=font)
        for k in range(1, 8):
            y = th * k * 10 // 75
            g.line([(0, y), (tw, y)], fill=(0, 200, 255))
            g.text((2, y + 1), str(k * 10), fill=(200, 0, 120), font=font)
        x, y = 8 + (i % cols) * (tw + 8), 8 + (i // cols) * (th + 28)
        S.paste(im, (x, y + 20))
        d.text((x + 4, y + 4), n, fill='white', font=font)
    S.save(out)
    print(out, S.size)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    c = sub.add_parser('cut')
    c.add_argument('sheet')
    c.add_argument('names', nargs=4)
    c.add_argument('--out', default='.')
    e = sub.add_parser('export')
    e.add_argument('srcdir')
    e.add_argument('names', nargs='*')
    g = sub.add_parser('grid')
    g.add_argument('out')
    g.add_argument('names', nargs='+')
    a = ap.parse_args()
    if a.cmd == 'cut':
        cut(a.sheet, a.names, a.out)
    elif a.cmd == 'export':
        export(a.srcdir, a.names)
    else:
        grid(a.out, a.names)


if __name__ == '__main__':
    sys.exit(main())
