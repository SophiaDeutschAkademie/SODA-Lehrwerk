#!/usr/bin/env python3
"""독일어 글씨체 SODA Deutsch 를 만들고, 모든 화면이 이 글씨체를 쓰는지 검사하는 도구.

  python3 tools/schrift.py                  모든 화면과 빌드 틀을 검사합니다. 고칠 곳이 있으면 알려 주고 1로 끝납니다
  python3 tools/schrift.py --write          글씨체를 부르는 줄이 빠진 화면과 틀에 그 줄을 넣습니다
  python3 tools/schrift.py font 원본.ttf    원본 글꼴에서 assets/schrift/deutsch.css 를 다시 만듭니다
                                            (fonttools, 그리고 brotli 또는 node 가 있어야 함)

글씨체는 assets/schrift/deutsch.css 한 파일에 들어 있고(글꼴 파일을 그 안에 넣음) 모든 화면이 이 파일을 부릅니다.
화면의 CSS 는 글꼴 이름을 'SODA Deutsch','Pretendard Variable','Pretendard', … 차례로 적습니다. 로마자 · 숫자 · 문장부호는
SODA Deutsch 가, 한글은 Pretendard 가 맡습니다. 설명은 README 「독일어 글씨체」에 있습니다.

원본(둘 다 SIL Open Font License 1.1, assets/schrift/OFL.txt)
  로마자와 문장부호  Atkinson Hyperlegible Next 2.001
                     https://github.com/google/fonts/tree/main/ofl/atkinsonhyperlegiblenext 의 AtkinsonHyperlegibleNext[wght].ttf
  숫자               Pretendard 1.3.9 (저장소의 assets/fonts/ 조각에서 가져옴)
"""
import base64
import io
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME = 'SODA Deutsch'
CSS = 'assets/schrift/deutsch.css'

# ════════════════════════════════════════════════════════════════ 글꼴 만들기
WGHT = (300, 800)            # 남기는 굵기
GROSS = 1.03                 # 키우는 배율. 원래 크기로는 한글(Pretendard) 옆에서 조금 작아 보입니다
SPACE = (0.26, 0.245)        # 낱말 사이(em, 굵기 400과 800). 원래 글꼴은 0.288과 0.34라서 한국어 문장의 띄어쓰기까지 벌어집니다(Pretendard 0.251과 0.225)
PUNKT = 0.05                 # 가운뎃점(·)을 올리는 높이(em). 한글 사이에 오는 일이 많아 Pretendard 의 가운뎃점 높이에 맞춥니다
ASCENT, DESCENT = 0.96875, 0.2412      # 줄 안의 위아래 자리: 전에 쓰던 글꼴(Inter)과 같게 두어 글의 높이가 바뀌지 않게 합니다
# 글자: 로마자(악센트가 붙은 글자 모두)와 숫자, 독일어 문장부호, 단어장의 복수형 표시 ⸚.
# 숫자는 Pretendard 의 것을 넣습니다: Atkinson Hyperlegible Next 의 0 에는 빗금이 있어 학생에게 낯섭니다.
ZEICHEN = ((0x20, 0x7E), (0xA0, 0x17F), (0x1E9E, 0x1E9E), (0x2013, 0x2014), (0x2018, 0x201A),
           (0x201C, 0x201E), (0x2022, 0x2022), (0x2026, 0x2026), (0x2039, 0x203A), (0x20AC, 0x20AC), (0x2212, 0x2212), (0x2E1A, 0x2E1A))
STAND = 3870000000           # 글꼴 파일에 적는 시각(1904년부터 센 초). 다시 만들어도 같은 파일이 나오게 정해 둡니다

KOPF = """/* 독일어 글씨체 SODA Deutsch — 모든 화면이 이 파일 하나를 부릅니다. tools/schrift.py 가 만드므로 직접 고치지 않습니다.
   Atkinson Hyperlegible Next 2.001 의 로마자와 문장부호를 한글(Pretendard) 옆에 맞게 고치고, 숫자는 Pretendard 1.3.9 의 것, 복수형 표시 ⸚ 를 더함.
   Copyright 2020-2024 The Atkinson Hyperlegible Next Project Authors · Copyright 2023 Kil Hyung-jin (Pretendard), SIL Open Font License 1.1 (OFL.txt) */
"""


def _brotli():
    """fontTools 가 woff2 를 풀고 묶을 때 쓰는 brotli. 파이썬 꾸러미가 없으면 node 로 대신합니다."""
    try:
        import brotli  # noqa: F401
        return
    except ImportError:
        pass
    if not shutil.which('node'):
        sys.exit('woff2 를 다룰 수 없습니다. 파이썬 꾸러미 brotli 나 node 가 있어야 합니다.')
    import types
    mod = types.ModuleType('brotli')
    kopf = 'const z=require("zlib"),k=z.constants,c=[];process.stdin.on("data",d=>c.push(d)).on("end",()=>{const b=Buffer.concat(c);process.stdout.write('
    pack = ('z.brotliCompressSync(b,{params:{[k.BROTLI_PARAM_MODE]:k.BROTLI_MODE_FONT,[k.BROTLI_PARAM_QUALITY]:11,'
            '[k.BROTLI_PARAM_SIZE_HINT]:b.length}})')
    lauf = lambda js, data: subprocess.run(['node', '-e', kopf + js + ')})'], input=bytes(data), stdout=subprocess.PIPE, check=True).stdout
    mod.MODE_GENERIC, mod.MODE_TEXT, mod.MODE_FONT, mod.error = 0, 1, 2, RuntimeError
    mod.compress = lambda data, *a, **k: lauf(pack, data)
    mod.decompress = lambda data: lauf('z.brotliDecompressSync(b)', data)
    sys.modules['brotli'] = mod


def _ranges():
    return ','.join('U+%04X' % a if a == b else 'U+%04X-%04X' % (a, b) for a, b in ZEICHEN)


def _pretendard_ziffern():
    """숫자가 든 Pretendard 조각(assets/pretendard.css 의 unicode-range 에 U+30 이 있는 것)."""
    from fontTools.ttLib import TTFont
    css = open(os.path.join(ROOT, 'assets', 'pretendard.css'), encoding='utf-8').read()
    for m in re.finditer(r'url\("fonts/([0-9a-f]+\.woff2)"\)[^}]*unicode-range:([^}]*)\}', css):
        for r in m.group(2).lower().replace('u+', '').split(','):
            a, _, b = r.strip().partition('-')
            if int(a, 16) <= 0x30 <= int(b or a, 16):
                return TTFont(os.path.join(ROOT, 'assets', 'fonts', m.group(1)))
    sys.exit('assets/pretendard.css 에서 숫자가 든 조각을 찾지 못했습니다')


def _tnum(font):
    """글꼴의 tnum(고정폭 숫자) 기능: 보통 숫자 → 고정폭 숫자의 이름."""
    gsub, out = font['GSUB'].table, {}
    for r in gsub.FeatureList.FeatureRecord:
        if r.FeatureTag == 'tnum':
            for i in r.Feature.LookupListIndex:
                for st in gsub.LookupList.Lookup[i].SubTable:
                    out.update(getattr(st, 'ExtSubTable', st).mapping)
    return out


def baue_font(src, space=SPACE):
    """원본 글꼴 → 이 사이트용 woff2(바이트)."""
    from fontTools import subset
    from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
    from fontTools.pens.boundsPen import BoundsPen
    from fontTools.ttLib import TTFont
    from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent, GlyphCoordinates
    from fontTools.ttLib.tables.ttProgram import Program
    from fontTools.ttLib.tables.TupleVariation import TupleVariation
    from fontTools.varLib import instancer
    from fontTools.varLib.hvar import add_HVAR

    def neu(font):                     # 표를 고친 뒤 한 번 저장했다가 다시 읽습니다(fontTools 가 표 사이의 순서를 맞추게)
        b = io.BytesIO()
        font.save(b)
        b.seek(0)
        return TTFont(b)

    # 글자와 굵기 줄이기
    _brotli()
    f = TTFont(src)
    op = subset.Options()
    op.layout_features = ['kern']
    op.name_IDs = ['*']
    op.notdef_outline = True
    s = subset.Subsetter(op)
    s.populate(unicodes=[c for a, b in ZEICHEN for c in range(a, b + 1) if not 0x30 <= c <= 0x39])
    s.subset(f)
    f = neu(f)
    f = neu(instancer.instantiateVariableFont(f, {'wght': WGHT}))
    f.ensureDecompiled()               # 글자 차례를 바꾸기 전에 모든 표를 읽어 둡니다
    em = round(f['head'].unitsPerEm / GROSS)
    cmap, glyf, hmtx, gvar = f.getBestCmap(), f['glyf'], f['hmtx'], f['gvar'].variations
    DUENN, FETT = {'wght': (-1.0, -1.0, 0.0)}, {'wght': (0.0, 1.0, 1.0)}       # 굵기 400 → 300, 400 → 800

    def breite(name, normal, duenn, fett, punkte):
        """글자의 폭(em)을 굵기마다 정합니다. punkte 는 그 글자가 가진 점(또는 조각)의 수."""
        hmtx[name] = (round(normal * em), hmtx[name][1])
        alt = [v for v in gvar.get(name, ()) if any(k not in (None, (0, 0)) for k in v.coordinates[:-4])]
        for v in alt:
            v.coordinates[-4:] = [(0, 0)] * 4
        gvar[name] = alt + [TupleVariation(dict(ax), [(0, 0)] * punkte + [(0, 0), (round((w - normal) * em), 0), (0, 0), (0, 0)])
                            for ax, w in ((DUENN, duenn), (FETT, fett)) if round((w - normal) * em)]

    def mitte(name, ort):
        gs = f.getGlyphSet(location={'wght': ort}, normalized=True)
        p = BoundsPen(gs)
        gs[name].draw(p)
        return (p.bounds[0] + p.bounds[2]) / 2

    # ⸚ (U+2E1A, 단어장의 「die Stadt, ⸚e」): 붙임표 위에 움라우트 점. 원본에 없고 휴대폰마다 다른 글꼴로 나와서 만들어 넣습니다
    strich, punkte = cmap[ord('-')], cmap[0xA8]
    x = {ort: round(mitte(strich, ort) - mitte(punkte, ort)) for ort in (-1, 0, 1)}
    w = {ort: f.getGlyphSet(location={'wght': ort}, normalized=True)[strich].width / em for ort in (-1, 0, 1)}
    g = Glyph()
    g.numberOfContours = -1
    g.components = []
    for name, dx, dy in ((strich, 0, -20), (punkte, x[0], -130)):
        c = GlyphComponent()
        c.glyphName, c.x, c.y, c.flags = name, dx, dy, 0x0002 | 0x0004         # ARGS_ARE_XY_VALUES, ROUND_XY_TO_GRID
        g.components.append(c)
    f.setGlyphOrder(f.getGlyphOrder() + ['uni2E1A'])
    glyf.glyphOrder = f.getGlyphOrder()
    glyf.glyphs['uni2E1A'] = g
    g.recalcBounds(glyf)
    hmtx['uni2E1A'] = (hmtx[strich][0], g.xMin)
    gvar['uni2E1A'] = [TupleVariation(dict(ax), [(0, 0), (x[o] - x[0], 0), (0, 0), (0, 0), (0, 0), (0, 0)]) for ax, o in ((DUENN, -1), (FETT, 1))]
    breite('uni2E1A', w[0], w[-1], w[1], 2)
    for t in f['cmap'].tables:
        if t.isUnicode():
            t.cmap[0x2E1A] = 'uni2E1A'

    # 숫자(보통 폭과 표에 쓰는 고정폭 tnum): Pretendard 를 굵기 300 · 400 · 800 에서 떠서 옮깁니다
    quelle = {o: instancer.instantiateVariableFont(_pretendard_ziffern(), {'wght': w}) for o, w in ((-1, WGHT[0]), (0, 400), (1, WGHT[1]))}
    zahl = quelle[0].getBestCmap()
    fest = _tnum(quelle[0])
    k = em / quelle[0]['head'].unitsPerEm
    neue = [(zahl[c], 'ziffer%d' % (c - 0x30), c) for c in range(0x30, 0x3A)] + [(fest[zahl[c]], 'ziffer%d.tf' % (c - 0x30), None) for c in range(0x30, 0x3A)]
    f.setGlyphOrder(f.getGlyphOrder() + [n for _, n, _ in neue])
    glyf.glyphOrder = f.getGlyphOrder()
    for alt, name, c in neue:
        form = {o: [(round(x * k), round(y * k)) for x, y in q['glyf'][alt].getCoordinates(q['glyf'])[0]] for o, q in quelle.items()}
        weite = {o: round(q['hmtx'][alt][0] * k) for o, q in quelle.items()}
        _, enden, art = quelle[0]['glyf'][alt].getCoordinates(quelle[0]['glyf'])
        g = Glyph()
        g.numberOfContours, g.endPtsOfContours, g.flags = len(enden), list(enden), art
        g.coordinates, g.program = GlyphCoordinates(form[0]), Program()
        g.program.fromBytecode(b'')
        glyf.glyphs[name] = g
        g.recalcBounds(glyf)
        hmtx[name] = (weite[0], g.xMin)
        gvar[name] = [TupleVariation(dict(ax), [(x - x0, y - y0) for (x, y), (x0, y0) in zip(form[o], form[0])] + [(0, 0), (weite[o] - weite[0], 0), (0, 0), (0, 0)])
                      for ax, o in ((DUENN, -1), (FETT, 1))]
        if c:
            for t in f['cmap'].tables:
                if t.isUnicode():
                    t.cmap[c] = name
    addOpenTypeFeaturesFromString(f, 'feature tnum {' + ''.join('sub ziffer%d by ziffer%d.tf;' % (i, i) for i in range(10)) + '} tnum;', tables=['GSUB'])

    # 낱말 사이, 가운뎃점의 높이
    for c in {cmap[0x20], cmap[0xA0]}:
        breite(c, space[0], space[0], space[1], 0)
    p = glyf[cmap[0xB7]]
    if p.isComposite():
        for c in p.components:
            c.y += round(PUNKT * em)
    else:
        p.coordinates.translate((0, round(PUNKT * em)))
    p.recalcBounds(glyf)

    # 크기와 줄 안의 자리
    f['head'].unitsPerEm = em
    asc, desc = round(ASCENT * em), round(DESCENT * em)
    h, o = f['hhea'], f['OS/2']
    h.ascent, h.descent, h.lineGap = asc, -desc, 0
    o.sTypoAscender, o.sTypoDescender, o.sTypoLineGap = asc, -desc, 0
    o.usWinAscent, o.usWinDescent = max(asc, o.usWinAscent), max(desc, o.usWinDescent)
    o.fsSelection |= 1 << 7
    for t in ('MVAR', 'STAT', 'HVAR'):          # STAT(굵기 이름표)은 웹에서 쓰지 않음, HVAR 은 바뀐 폭으로 다시 만듦
        if t in f:
            del f[t]
    f = neu(f)
    add_HVAR(f)

    # 이름: 고친 글꼴이므로 원래 이름을 쓰지 않습니다. 저작권(0)과 사용 허가(13 · 14)는 그대로 둡니다
    n = f['name']
    for r in list(n.names):
        if r.nameID not in (0, 5, 13, 14):
            n.removeNames(nameID=r.nameID)
    for i, v in ((1, NAME), (2, 'Regular'), (3, NAME + ' 1'), (4, NAME), (6, NAME.replace(' ', '')),
                 (10, 'Modified from Atkinson Hyperlegible Next 2.001. Digits from Pretendard 1.3.9, Copyright 2023 Kil Hyung-jin.')):
        n.setName(v, i, 3, 1, 0x409)
    for a in f['fvar'].axes:
        a.axisNameID = 2
    f['fvar'].instances = []
    f['head'].created = f['head'].modified = STAND
    f.recalcTimestamp = False
    f.flavor = 'woff2'
    b = io.BytesIO()
    f.save(b)
    return b.getvalue()


def css_text(woff2):
    return (KOPF + "@font-face{font-family:'%s';font-style:normal;font-weight:%d %d;font-display:swap;"
            "src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}\n"
            % (NAME, *WGHT, base64.b64encode(woff2).decode(), _ranges()))


def cmd_font(src):
    data = baue_font(src)
    path = os.path.join(ROOT, CSS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8').write(css_text(data))
    print('%s: 글꼴 %.1f KB, 파일 %.1f KB' % (CSS, len(data) / 1024, os.path.getsize(path) / 1024))
    print('모의고사 저장소 SODA-Goethe 와 SODA-TELC 의 %s 도 이 파일로 바꾸세요(사본을 씁니다).' % CSS)
    offline()


# ════════════════════════════════════════════════════════════════ 화면에 넣기와 검사
# 보지 않는 파일: 어린이 교재(글자를 처음 배우는 학생에게 맞춘 글씨체 Andika 를 씀), PDF 를 만드는 도구(그 도구가 정한 글꼴을 씀),
# 선생님용 서버 화면, Modelltest 저장소와 같은 내용으로 두는 index-style.css(만들 때 글씨체 이름을 앞에 더함)
OHNE = re.compile(r'^(kinder|grammatik-pdf|zertifikat)/|^grammatik/tools/pdf-|^pdf/(buch\.js|lib/)|^tools/(vokalab_pdf|schrift)\.py|'
                  r'^tools/(counter|members)-worker/|^(testdaf/digital-src|dtz/src)/index-style\.css$|pretendard\.css$')
PRET = re.compile(r'<link rel="stylesheet" href="([^"]*)pretendard\.css(?:\?v=[^"]*)?">(?:</noscript>)?')
ALT = re.compile(r"""["'](SODA Latin|SODA Serif|DM Sans)["']""")
REIHE = re.compile(r"""(?<![\w-])(?:--[\w-]+|font(?:-family)?)\s*:\s*(?:[^;{}"',]*?\s)?["']?Pretendard(?: Variable| SODA)?["']?\s*,""")
KNOPF = re.compile(r'soda-toc-btn|soda-fz-|sx-fzb')        # 한글이나 그림만 있는 단추(교재와 다른 저장소가 같은 조각을 씀)
OFFLINE = ('grammatik', 'hoertraining')                      # 오프라인 캐시를 쓰는 앱: 주소 뒤에 ?v= 를 붙이고 sw.js 의 CORE 에 넣습니다


def dateien():
    out = subprocess.run(['git', '-C', ROOT, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], stdout=subprocess.PIPE, check=True).stdout.decode()
    return sorted(f for f in out.split('\0') if f.endswith(('.html', '.css', '.js', '.py')) and not OHNE.search(f) and os.path.exists(os.path.join(ROOT, f)))


def lies(f):
    return open(os.path.join(ROOT, f), encoding='utf-8', errors='replace', newline='').read()


def version():
    import hashlib
    return hashlib.md5(open(os.path.join(ROOT, CSS), 'rb').read()).hexdigest()[:10]


def adresse(f, vor):
    """화면 f 가 부를 주소. vor 는 그 화면이 pretendard.css 를 부르는 주소의 앞부분."""
    v = '?v=' + version() if f.split('/')[0] in OFFLINE else ''
    if vor.startswith('/'):                                  # 404.html: 어느 깊이의 주소에서도 열리므로 맨 위부터 적음
        return vor[:-len('assets/')] + CSS + v
    if '/' not in f:
        return CSS + v
    if vor.endswith('assets/') and vor != 'assets/':         # ../assets/ · ../../../assets/ (공통 글꼴을 부르는 화면)
        return vor[:-len('assets/')] + CSS + v
    return '../' + CSS + v                                   # 앱 폴더에 글꼴 조각의 사본이 있는 화면


def offline():
    """오프라인 캐시를 쓰는 두 앱이 부르는 주소의 ?v= 와 sw.js 를 글씨체 파일에 맞춥니다."""
    sys.dont_write_bytecode = True
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import presence
    n = 0
    for app in OFFLINE:
        for f in ('index.html', 'sw.js'):
            path = os.path.join(ROOT, app, f)
            old = open(path, encoding='utf-8', newline='').read()
            new = re.sub(r'(schrift/deutsch\.css\?v=)[0-9a-f]+', lambda m: m.group(1) + version(), old)
            if new != old:
                open(path, 'w', encoding='utf-8', newline='').write(new)
                n += 1
    if n:
        presence.sw_versions()


def main(write=False):
    fehlt, alt, reihe, n = [], [], [], 0
    for f in dateien():
        s = lies(f)
        for m in PRET.finditer(s):
            n += 1
            soll = '<link rel="stylesheet" href="%s">' % adresse(f, m.group(1))
            if f.endswith('.py'):
                if CSS not in s:
                    fehlt.append(f)
            elif not s[m.end():].lstrip().startswith(soll):
                fehlt.append(f)
                if write:
                    neu = re.sub(r'\n?<link rel="stylesheet" href="[^"]*schrift/deutsch\.css[^"]*">', '', s)
                    m = PRET.search(neu)
                    open(os.path.join(ROOT, f), 'w', encoding='utf-8', newline='').write(neu[:m.end()] + '\n' + soll + neu[m.end():])
        if ALT.search(s):
            alt.append(f)
        for m in REIHE.finditer(s):
            regel = s[max(s.rfind('}', 0, m.start()), s.rfind('\n', 0, m.start())) + 1:m.start()]
            if not KNOPF.search(regel):
                reihe.append('%s:%d' % (f, s.count('\n', 0, m.start()) + 1))
    for app in OFFLINE:
        if '../%s?v=%s"' % (CSS, version()) not in lies(app + '/sw.js'):
            reihe.append(app + '/sw.js 의 CORE 에 ../%s?v=%s 가 없음' % (CSS, version()))
    for titel, liste in (('글씨체를 부르는 줄이 %s' % ('빠져서 넣은 파일' if write else '빠진 파일(--write 로 넣습니다)'), fehlt),
                         ('예전 글꼴 이름이 남은 파일', alt), ("글꼴 이름이 '%s' 로 시작하지 않는 곳" % NAME, reihe)):
        if liste:
            print('%s %d개:' % (titel, len(liste)))
            for x in liste[:20]:
                print('  ' + x)
            if len(liste) > 20:
                print('  … 그 밖에 %d개' % (len(liste) - 20))
    if not (fehlt or alt or reihe):
        print('화면과 틀 %d개가 모두 %s 를 씁니다.' % (n, NAME))
    return 1 if (alt or reihe or (fehlt and not write)) else 0


if __name__ == '__main__':
    if sys.argv[1:2] == ['font'] and len(sys.argv) == 3:
        cmd_font(sys.argv[2])
    elif sys.argv[1:] in ([], ['--write']):
        sys.exit(main('--write' in sys.argv))
    else:
        sys.exit(__doc__)
