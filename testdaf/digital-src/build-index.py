#!/usr/bin/env python3
"""index.html(표지 · 디지털 목록 · Modelltest별 페이지)을 data/mtN.json으로 만듭니다.
모양은 SODA-Goethe·SODA-TELC Modelltest 목록 페이지(index-style.css)와 같습니다.

python3 digital-src/build-index.py        # 이 앱 폴더(testdaf/)의 index.html을 다시 씁니다
"""
import base64
import glob
import html
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
PREFIX = "sodaTestDaF.v1."
TOC = "../#inhalt"   # Lehrwerk 목차 (같은 저장소)
ROM = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
ARROW = ('<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5 11 8l-5.5 5.5" fill="none" '
         'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')
ARROW_R = ('<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" fill="none" '
           'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def e(s):
    return html.escape(str(s), quote=True)


def mins(sec):
    return round(sec / 60)


def durations(d):
    le = sum(t['zeit'] for t in d['lesen'])
    ho = sum(t['narrDur'] + t['lesen'] + t['audioDur'] + t['nach'] + 2 for t in d['hoeren'])
    sc = sum(t['zeit'] for t in d['schreiben'])
    sp = sum(t['narrDur'] + sum((t['beitrag_dur'] if p[0] == 'hoeren' else p[1]) for p in t['phasen']) + 4 for t in d['sprechen'])
    return le, ho, sc, sp


def items_lesen(d):
    n = 0
    for t in d['lesen']:
        n += {'gaps': lambda: len([s for s in t['segs'] if s.get('gap')]), 'order': lambda: 5, 'mc': lambda: len(t['fragen']),
              'acts': lambda: 4, 'matrix': lambda: len(t['aussagen']), 'table': lambda: 4, 'summary': lambda: t['anzahl']}[t['typ']]()
    return n


def items_hoeren(d):
    n = 0
    for t in d['hoeren']:
        n += {'table': lambda: 5, 'grid': lambda: len(t['felder']), 'summary': lambda: t['anzahl'], 'matrix': lambda: len(t['aussagen']),
              'outline': lambda: len(t['gliederung']), 'mc': lambda: len(t['fragen']), 'words': lambda: 4}[t['typ']]()
    return n


def it(tag, title, desc, right, mod=''):
    stt = f'<span class="stt" data-m="{mod}"></span>' if mod else ''
    return f'<div class="it"><span class="t">{e(tag)}</span><span class="d" lang="de">{e(title)}<span>{e(desc)}</span></span>{right}{stt}</div>'


def short(d):
    return " · ".join([d['lesen'][0]['titel'], d['lesen'][2]['titel'], d['hoeren'][5]['thema']])


def digital_page(n, d):
    le, ho, sc, sp = durations(d)
    tot = le + ho + 1800 + sc + sp
    r = ROM[n]
    out = [f'<section class="page mdt" id="d{n}" aria-labelledby="d{n}-h">',
           '<div class="brand"><img src="__LOGO__" alt=""><b>Sophia Deutsch Akademie</b></div>',
           '<div class="main">',
           '<p class="eyebrow">Digitaler TestDaF</p>',
           f'<h2 id="d{n}-h" lang="de">Modelltest {r}</h2>',
           '<p class="lead">영역을 고르면 디지털 시험 화면이 열립니다. 시작 전에 시험 모드와 연습 모드를 고를 수 있고, 제출하면 바로 채점됩니다.</p>',
           '<div class="mod"><h3 lang="de">Am Computer<small>Lesen · Hören · Schreiben · Sprechen</small></h3>']
    rows = [("Lesen", f"7 Aufgaben · {items_lesen(d)} Items", f"{mins(le)} Minuten · feste Zeit pro Aufgabe · Markieren", "lesen"),
            ("Hören", f"7 Aufgaben · {items_hoeren(d)} Items", f"ca. {mins(ho)} Minuten · automatische Wiedergabe · jeder Text nur einmal · zwei Videoaufgaben · Kopfhörer empfohlen", "hoeren"),
            ("Schreiben", "2 Aufgaben", f"{mins(sc)} Minuten · Forumsbeitrag · Text und Grafik zusammenfassen · Wörterzähler", "schreiben"),
            ("Sprechen", "7 Aufgaben · Aufnahme am Computer", f"ca. {mins(sp)} Minuten · Mikrofon und Kopfhörer · Musterlösungen zum Vergleich", "sprechen")]
    for tag, title, desc, m in rows:
        out.append(it(tag, title, desc, f'<a class="go" href="digital.html#{n}-{m}">시작</a>', m))
    out.append('</div>')
    out.append('<div class="mod"><h3 lang="de">Gesamtprüfung<small>wie im Testzentrum</small></h3>')
    out.append(it("Gesamt", "Alle vier Prüfungsteile nacheinander",
                  f"Lesen · Hören · 30 Minuten Pause · Schreiben · Sprechen · zusammen ca. {int(tot // 3600)} Std. {round((tot % 3600) / 60)} Min.",
                  f'<a class="go" href="digital.html#{n}-gesamt">시작</a>', ''))
    out.append('</div>')
    out.append('<div class="mod"><h3 lang="de">Lösungen und Materialien</h3>')
    out.append(it("Lösungen", "Lösungsschlüssel und Transkripte", "Belege zu jeder Aufgabe · Transkripte mit Audio · Musterlösungen Schreiben und Sprechen",
                  f'<a class="p" href="digital.html#{n}-loesungen">보기</a>'))
    out.append('<p class="note">시험을 본 뒤에 여십시오. 결과 화면에도 문항별 정답과 근거가 나옵니다.</p>')
    out.append('</div></div>')
    out.append(f'<div class="foot"><a href="#digital">← Modelltest digital</a><span>Digitaler TestDaF · Modelltest {r}</span></div></section>')
    return "\n".join(out)


def main():
    nums = sorted(int(re.search(r"mt(\d+)\.json$", f).group(1)) for f in glob.glob(os.path.join(HERE, "data", "mt*.json")))
    tests = {n: json.load(open(os.path.join(HERE, "data", f"mt{n}.json"), encoding="utf-8")) for n in nums}
    ids = ["cover", "digital"] + [f"d{n}" for n in nums]
    hide = ",".join(f'html:not([data-page="{i}"]) #{i}' for i in ids) + "{display:none}"
    anim = ",".join(f"#{i}" for i in ids) + "{animation:pgIn .35s ease both}"
    reduced = "@media (prefers-reduced-motion:reduce){" + ",".join(f"#{i}" for i in ids) + "{animation:none}}"
    css = open(os.path.join(HERE, "index-style.css"), encoding="utf-8").read()
    css = css.replace("/*HIDE*/", hide).replace("/*ANIM*/", anim).replace("/*REDUCED*/", reduced)
    css = css.replace('--sans:"Pretendard SODA"', '--sans:"Pretendard Variable","Pretendard SODA"')
    logo = "data:image/png;base64," + base64.b64encode(open(os.path.join(HERE, "logo-index.png"), "rb").read()).decode()
    rng = f"{ROM[nums[0]]}" if len(nums) == 1 else f"{ROM[nums[0]]}–{ROM[nums[-1]]}"
    numre = "|".join(str(n) for n in nums)
    pre = ('<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="UTF-8">\n'
           '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
           '<meta name="color-scheme" content="light">\n'
           "<script>(function(){var h=location.hash.replace('#','');var p='cover';if(h==='digital')p=h;"
           f"else if(/^d({numre})$/.test(h))p=h;"
           "document.documentElement.setAttribute('data-page',p);})();</script>\n"
           '<title>디지털 TestDaF 모의고사 · SODA Lehrwerk</title>\n'
           '<link rel="stylesheet" href="../assets/pretendard.css">\n'
           f'<style>\n{css}</style>\n</head>\n<body>\n')
    brand = '<div class="brand"><img src="__LOGO__" alt=""><b>Sophia Deutsch Akademie</b></div>'
    toc = []
    for n in nums:
        toc.append(f'<li><a class="tocl" href="#d{n}"><span class="no">{n:02d}</span><span>'
                   f'<span class="nm" lang="de">Modelltest {ROM[n]}</span><span class="ds" lang="de">{e(short(tests[n]))}</span></span>'
                   f'<span class="lk">{ARROW}</span></a></li>')
    body = f'''<header class="page" id="cover">
  <div class="brand"><img src="__LOGO__" alt="Sophia Deutsch Akademie 로고"><b>Sophia Deutsch Akademie</b></div>
  <div class="main">
    <p class="eyebrow">Prüfungsvorbereitung</p>
    <h1 lang="de">TestDaF</h1>
    <p class="lead">Modelltest {rng} · digital</p>
    <div class="rule" aria-hidden="true"></div>
    <a class="start" href="#digital" id="start" style="text-decoration:none">시작하기 {ARROW_R}</a>
  </div>
  <div class="foot"><span>© 2026 Sophia Deutsch Akademie</span></div>
</header>

<section class="page" id="digital" aria-labelledby="dg-h">
  {brand}
  <div class="main">
    <p class="eyebrow">Digitaler TestDaF</p>
    <h2 id="dg-h" lang="de">Modelltest digital</h2>
    <p class="lead" style="margin:0 0 28px;font-size:15px">디지털 시험 · 모의고사를 고른 뒤 Lesen · Hören · Schreiben · Sprechen 영역을 컴퓨터에서 풉니다.</p>
    <ol class="toc" aria-label="디지털 Modelltest 목록">
{chr(10).join(toc)}
    </ol>
    <p class="note">디지털 TestDaF는 네 영역을 모두 컴퓨터로 봅니다. 이 화면은 그 방식에 맞춘 연습용입니다(공식 화면의 복제는 아닙니다). 듣기와 말하기는 헤드폰과 마이크를 권합니다.</p>
  </div>
  <div class="foot"><a href="#">← 표지</a><span>Digitaler TestDaF</span></div>
</section>

'''
    pages = "\n".join(digital_page(n, tests[n]) for n in nums) + "\n"
    script = f'''<script>
(function(){{
  var root=document.documentElement;
  function get(k){{try{{var v=localStorage.getItem('{PREFIX}'+k);return v?JSON.parse(v):null;}}catch(e){{return null;}}}}
  function status(n){{
    var els=document.querySelectorAll('#d'+n+' .stt');
    for(var i=0;i<els.length;i++){{
      var m=els[i].getAttribute('data-m'),k='mt'+n+'.'+m,st=get(k+'.state'),rs=get(k+'.result'),t='';
      if(st)t='진행 중 · Aufgabe '+(st.ti+1)+'부터 이어서 풀기 가능';
      else if(rs&&rs.score)t='최근 결과 '+rs.score.pts+'/'+rs.score.max+'점 ('+rs.finished+')';
      else if(rs)t='최근 제출 '+rs.finished;
      els[i].textContent=t;
    }}
  }}
  function route(){{var h=location.hash.replace('#','');var p='cover';if(h==='digital')p=h;else if(/^d({numre})$/.test(h))p=h;root.setAttribute('data-page',p);window.scrollTo(0,0);if(p.charAt(0)==='d'&&p!=='digital')status(p.slice(1));}}
  window.addEventListener('hashchange',route);
  route();
}})();
</script>
</body>
</html>
'''
    doc = (pre + body + pages + script).replace("__LOGO__", logo)
    out = os.path.join(APP, "index.html")
    open(out, "w", encoding="utf-8").write(doc)
    subprocess.run([sys.executable, os.path.join(HERE, "soda-theme.py"), out, "--kind", "index", "--toc", TOC], check=True, stdout=subprocess.DEVNULL)
    # 검색 태그(SODA-Lehrwerk tools/seo.py)를 다시 넣습니다: index.html을 통째로 새로 썼으므로
    seo = os.path.join(os.path.dirname(APP), "tools", "seo.py")
    if os.path.exists(seo):
        subprocess.run([sys.executable, seo], check=True, stdout=subprocess.DEVNULL)
    print(f"geschrieben: {out} ({os.path.getsize(out) / 1024:.0f} KB), Modelltests: {', '.join(str(n) for n in nums)}")


if __name__ == "__main__":
    main()
