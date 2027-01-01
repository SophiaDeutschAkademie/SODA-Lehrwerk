#!/usr/bin/env python3
"""DTZ 모의고사의 index.html(표지 · 페이퍼 목록 · Modelltest별 페이지)을 data/mtN.json으로 만듭니다.
모양은 SODA-Goethe·SODA-TELC Modelltest의 페이퍼 시험 페이지(index-style.css)와 같습니다.

python3 src/build-index.py            # dtz/에서 실행합니다. index.html을 다시 쓰고, 끝나면 저장소의 tools/seo.py를 실행합니다
python3 src/build-index.py --no-seo   # tools/seo.py를 실행하지 않습니다(일부만 내려받은 복제에서 sitemap.xml을 건드리지 않을 때)
"""
import argparse
import base64
import glob
import html
import json
import os
import re
import subprocess
import sys
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
TOC = "../#inhalt"   # Lehrwerk 목차 (같은 저장소)
EXAM = "DTZ"         # 제출 메일 제목: [SODA Modelltest 답안 PDF] DTZ Modelltest N · 아이디
SUBMIT_URL = 'https://script.google.com/macros/s/AKfycbxMAWjrhVgLqgKBYa3tZBIxbfnQ7Y1DYzmKO9fOonJbSdHE6_g1TDEXeykziZo1ujTt7g/exec'  # SODA-Goethe tools/제출 받기/Code.gs
PORTAL_V = '20261130a'   # ../assets/portal-login.js?v= (Lehrwerk의 다른 제출 앱과 같은 값)
SPRECHEN = '../sprechen/#'   # 말하기 실전 연습(같은 저장소). 시험 id는 dtz, dtz-2, dtz-3 …
SPRECHEN_BIS = 5             # 말하기 실전 연습이 있는 마지막 회차. 그 뒤 회차에는 연습 줄과 말하기 기록 줄을 넣지 않습니다
SPRECHEN_V = '20261227a'     # ../assets/sprechen-mdt.js?v= (제출에 넣을 말하기 기록)
ARROW = ('<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5 11 8l-5.5 5.5" fill="none" '
         'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')
ARROW_R = ('<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" fill="none" '
           'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')
NEW = ' target="_blank" rel="noopener"'
# 「이 시험 수업 보기」: 학원 홈페이지의 DTZ 대비반 안내로 갑니다. TestDaF(testdaf/digital-src/build-index.py)와 SODA-Goethe · SODA-TELC의 같은 링크와 모양이 같습니다
KURS = ('<a data-kurs href="https://www.sophiadeutsch.com/dtz.html" target="_blank" rel="noopener" '
        'aria-label="이 시험 수업 보기 (DTZ, 소피아 독일어학원 홈페이지, 새 창)" '
        'data-goatcounter-click="kurs/dtz" data-goatcounter-title="이 시험 수업 보기 · DTZ">이 시험 수업 보기 →</a>')
KURS_CSS = """<style id="soda-kurs">
.kurs{margin:16px 0 0;line-height:1.6}
.kurs a{display:inline-block;padding:11px 0;font-size:14px;font-weight:700;color:var(--navy);text-decoration:none}
.kurs a:hover{text-decoration:underline}
#cover .foot [data-kurs]{padding:12px 0;margin:-12px 0}
@media print{[data-kurs]{display:none!important}}
</style>
"""


def e(s):
    return html.escape(str(s), quote=True)


def url(name, page=None):
    return quote(name) + (f'#page={page}' if page else '')


def pages_label(seite):
    return f'{seite[0]}–{seite[-1]}' if len(seite) > 1 else str(seite[0])


def nb(s):
    """geschützte Leerzeichen, damit „4 Texte“, „a / b / c“, „Seite 6–7“ auf dem Handy nicht auseinanderbrechen"""
    s = re.sub(r'(\d) (?=[A-Za-zÄÖÜäöüß])', '\\1\u00a0', s)
    return s.replace('a / b / c', 'a\u00a0/\u00a0b\u00a0/\u00a0c').replace('Richtig / Falsch', 'Richtig\u00a0/\u00a0Falsch')


def row(n, d, z, mod):
    """Zeile: Bezeichnung | Titel mit Beschreibung | Seitenknopf, bei Hören darunter Player und MP3"""
    sub = nb(z['s'])
    if 'dauer' in z:
        sub += ' · ' + z['dauer']
    elif mod in ('Lesen', 'Lösungen und Materialien'):
        sub += ' · Seite\u00a0' + pages_label(z['seite'])
    out = (f'<div class="it"><span class="t">{e(z["t"])}</span><span class="d" lang="de">{e(z["d"])}<span>{e(sub)}</span></span>'
           f'<a class="p" href="{url(d["pdf"], z["seite"][0])}"{NEW}>S. {pages_label(z["seite"])}</a>')
    if 'audio' in z:
        out += (f'<audio controls preload="none" src="{url(z["audio"])}" aria-label="Hören {e(z["t"])}"></audio>'
                f'<a class="dl" href="{url(z["audio"])}" download>MP3 다운로드</a>')
    return out + '</div>'


def sprechen_id(n):
    return '' if n > SPRECHEN_BIS else 'dtz' if n == 1 else f'dtz-{n}'


def sprechen_row(n):
    """Zeile „말하기 실전 연습“ im Bereich Sprechen – wie SODA-TELC tools/add-sprechen-links.py"""
    if not sprechen_id(n):
        return []
    return ['<div class="it sp-live"><span class="t">Üben</span><span class="d">말하기 실전 연습<span>시험관·파트너와 과제별로 연습 · 소피아 독일어학원 자격증 대비반 전용 · 아이디와 비밀번호 필요</span></span>'
            f'<a class="go" href="{SPRECHEN}{sprechen_id(n)}"{NEW}>연습</a></div>']


def psub(n):
    """「풀이 PDF 제출하기」 – wie SODA-TELC tools/add-paper-submit.py"""
    sp = sprechen_id(n)
    return (f'<div class="psub" id="m{n}-psub" data-exam="{EXAM}" data-mt="{n}" data-sp="{sp}">\n'
            '<h3>풀이 PDF 제출하기<em>소피아 독일어학원 수강생 전용</em></h3>\n'
            '<p>이 제출하기는 <b>소피아 독일어학원 수강생 전용</b>입니다. 학습 포탈에 로그인해야 제출할 수 있고, 이름은 학습 포탈 아이디로 갑니다.</p>\n'
            '<p>종이 시험지에 푼 답안을 스캔하거나 사진으로 찍어 PDF로 만든 뒤 올리면 선생님 메일로 전송됩니다. PDF만 올릴 수 있고(최대 5개, 합계 15MB 이하), '
            '점수는 자동으로 계산되지 않습니다. 선생님이 확인한 뒤 알려 드립니다.</p>\n'
            + (f'<p class="psp">말하기 기록: 확인 중</p>\n<p>말하기는 <a href="{SPRECHEN}{sp}"{NEW}>말하기 실전 연습</a>(자격증 대비반 전용)에서 연습합니다. '
               '같은 브라우저에서 연습한 기록은 제출할 때 자동으로 함께 전송됩니다.</p>\n' if sp else '') +
            '<label>이름 <input class="pname" type="text" maxlength="60" autocomplete="name"></label>\n'
            '<label>PDF 파일 <input class="pfile" type="file" accept="application/pdf,.pdf" multiple></label>\n'
            '<div class="plist"></div>\n'
            '<div class="pacts"><button class="start pbtn" type="button">선생님께 제출하기</button><span class="pst" role="status"></span></div>\n'
            '</div>\n')


def paper_page(n, d):
    hoer = next(t for t in d['teile'] if t['h'] == 'Hören')
    teile = ' · '.join(t['h'] for t in d['teile'] if t['h'] != 'Lösungen und Materialien')
    out = [f'<section class="page mdt" id="m{n}" aria-labelledby="m{n}-h">',
           '<div class="brand"><img src="__LOGO__" alt=""><b>Sophia Deutsch Akademie</b></div>',
           '<div class="main">',
           '<p class="eyebrow">Deutsch-Test für Zuwanderer</p>',
           f'<h2 id="m{n}-h" lang="de">Modelltest {n}</h2>',
           f'<p class="lead">{e(teile)} — {d["seiten"]} Seiten, Hörtexte {len(hoer["zeilen"])} Dateien</p>',
           f'<div class="actions"><a class="btn" href="{url(d["pdf"])}"{NEW}>PDF 열기</a>'
           f'<a class="btn ghost" href="{url(d["pdf"])}" download>PDF 다운로드</a>'
           f'<a class="btn ghost" href="#{n}" data-psub-go="m{n}-psub">풀이 PDF 제출</a>'
           f'<a class="btn ghost" href="{url(d["pdf"], d["loesungen"])}"{NEW}>Lösungsschlüssel</a></div>']
    for t in d['teile']:
        small = f'<small>{e(t["zeit"])}</small>' if t['zeit'] else ''
        out.append(f'<div class="mod"><h3 lang="de">{e(t["h"])}{small}</h3>')
        out += (sprechen_row(n) if t['h'] == 'Sprechen' else []) + [row(n, d, z, t['h']) for z in t['zeilen']]
        out.append('</div>')
    out.append(psub(n) + f'<p class="kurs">{KURS}</p>\n</div>')
    out.append(f'<div class="foot"><a href="#list">← Modelltest</a><span>DTZ · Modelltest {n}</span></div></section>')
    return '\n'.join(out)


JS_ROUTE = r"""<script>
(function(){
  var root=document.documentElement;
  function route(){var h=location.hash.replace('#','');var p='cover';if(h==='list')p=h;else if(/^(__NUMRE__)$/.test(h))p='m'+h;root.setAttribute('data-page',p);window.scrollTo(0,0);}
  window.addEventListener('hashchange',route);
  route();
})();
</script>
"""

# SODA-TELC tools/add-paper-submit.py 의 스크립트와 같습니다(제출 주소만 넣음).
JS_PSUB = r"""<script id="soda-psub">
(function () {
  var URL = '__URL__', MAX_FILES = 5, MAX_BYTES = 15 * 1024 * 1024;
  function $(s, r) { return (r || document).querySelector(s); }
  function mb(b) { return (b / 1048576).toFixed(1) + 'MB'; }
  function nowStr() { var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function speaking(box) {
    var id = box.getAttribute('data-sp'); if (!id) return null;
    if (window.SodaSp) return window.SodaSp.rec(id);   /* /SODA-Lehrwerk/assets/sprechen-mdt.js: 앞서 보낸 기록은 뺍니다 */
    try { var v = window.localStorage.getItem('soda-sprechen:mdt:' + id), o = v ? JSON.parse(v) : null; return o && o.text ? o : null; } catch (e) { return null; }
  }
  function showSp(box) {
    var el = $('.psp', box), id = box.getAttribute('data-sp'); if (!el) return;
    if (window.SodaSp) {
      var put = function () { el.textContent = window.SodaSp.line(id); };
      put(); if (box.offsetParent) window.SodaSp.ready(id, put);   /* 전에 한 연습은 말하기 앱에 로그인하지 않아도 넣습니다 */
      return;
    }
    var sp = speaking(box);
    el.textContent = sp ? '말하기 기록 포함: Teil ' + (sp.teile || []).join(', ') + ' (' + (sp.user || '') + ' · ' + String(sp.updated || '').slice(0, 10) + ')' : '말하기 기록: 이 브라우저에는 이 Modelltest의 말하기 연습 기록이 없습니다.';
  }
  function status(box, cls, msg) { var s = $('.pst', box); s.className = 'pst' + (cls ? ' ' + cls : ''); s.textContent = msg; }
  function isPdf(f) { return f.type === 'application/pdf' || /\.pdf$/i.test(f.name); }
  function check(box) {
    var inp = $('.pfile', box), fs = Array.prototype.slice.call(inp.files || []), list = $('.plist', box), total = 0, bad = '';
    fs.forEach(function (f) { total += f.size; if (!isPdf(f)) bad = 'PDF 파일만 올릴 수 있습니다: ' + f.name; });
    if (!bad && fs.length > MAX_FILES) bad = 'PDF는 ' + MAX_FILES + '개까지 올릴 수 있습니다.';
    if (!bad && total > MAX_BYTES) bad = '파일이 너무 큽니다(' + mb(total) + '). 합계 15MB 이하로 줄여 주십시오.';
    list.textContent = fs.length ? fs.map(function (f) { return f.name + ' (' + mb(f.size) + ')'; }).join(' · ') : '';
    if (bad) status(box, 'no', bad); else status(box, '', '');
    return { files: fs, ok: !bad && fs.length > 0, bad: bad };
  }
  function read(f) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { var s = String(r.result), i = s.indexOf(','); res({ name: f.name, size: f.size, data: s.slice(i + 1) }); };
      r.onerror = function () { rej(new Error('read')); };
      r.readAsDataURL(f);
    });
  }
  function send(box) {
    var pu = window.SODAPortal ? window.SODAPortal.user() : null, nm = pu ? pu.id : '', c = check(box), btn = $('.pbtn', box);
    if (!nm) { status(box, 'no', '학습 포탈에 로그인해야 제출할 수 있습니다.'); return; }
    if (!c.files.length) { status(box, 'no', 'PDF 파일을 선택하십시오.'); return; }
    if (!c.ok) return;
    if (!URL) { status(box, 'no', '제출 주소가 아직 설정되지 않았습니다. 선생님께 문의하십시오.'); return; }
    btn.disabled = true; status(box, '', '파일을 읽고 있습니다…');
    var done = false, timer = setTimeout(function () { fail('응답이 없습니다. 인터넷 연결을 확인하고 다시 눌러 주십시오.'); }, 180000);
    function fail(msg) { if (done) return; done = true; clearTimeout(timer); btn.disabled = false; status(box, 'no', msg); }
    Promise.all(c.files.map(read)).then(function (files) {
      return new Promise(function (ok) { var go = function () { ok(files); }; if (window.SodaSp) window.SodaSp.ready(box.getAttribute('data-sp'), go); else go(); });
    }).then(function (files) {
      if (done) return;
      var sp = speaking(box);
      var payload = {
        v: 1, kind: 'modelltest-paper', exam: box.getAttribute('data-exam'), mt: box.getAttribute('data-mt'), name: nm, finished: nowStr(), files: files,
        speaking: sp ? { label: sp.label || '', teile: sp.teile || [], user: sp.user || '', updated: sp.updated || '', text: sp.text } : null,
        page: location.href.split('#')[0]
      };
      status(box, '', '제출하고 있습니다… 파일이 크면 시간이 걸립니다. 창을 닫지 마십시오.');
      return fetch(URL, { method: 'POST', body: JSON.stringify(payload) }).then(function (r) { return r.json(); }).then(function (j) {
        if (done) return;
        if (!j || !j.ok) { fail((j && j.message) || '제출하지 못했습니다. 잠시 뒤 다시 눌러 주십시오.'); return; }
        done = true; clearTimeout(timer); btn.disabled = false;
        $('.pfile', box).value = ''; $('.plist', box).textContent = '';
        if (window.SodaSp) { window.SodaSp.sent(box.getAttribute('data-sp'), sp, '풀이 PDF'); showSp(box); }
        status(box, 'ok', nowStr() + ' 제출했습니다.' + (sp && (!sp._neu || sp._neu.length) ? ' 말하기 기록도 함께 제출되었습니다.' : ''));
      });
    }).catch(function () { fail('제출하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주십시오. 파일이 크면 용량을 줄여 다시 시도하십시오.'); });
  }
  document.addEventListener('click', function (e) {
    var t = e.target, g = t.closest && t.closest('[data-psub-go]');
    if (g) { e.preventDefault(); var b = document.getElementById(g.getAttribute('data-psub-go')); if (b) { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); showSp(b); } return; }
    var btn = t.closest && t.closest('.psub .pbtn'); if (btn) send(btn.closest('.psub'));
  });
  document.addEventListener('change', function (e) { var t = e.target; if (t.classList && t.classList.contains('pfile')) check(t.closest('.psub')); });
  /* 학습 포탈 로그인(../assets/portal-login.js): 이름 칸 대신 안내 줄, 제출 버튼은 로그인했을 때만 */
  function gate(box) {
    var inp = $('.pname', box), lab = inp && inp.closest('label'), b = $('.pbtn', box), pu = window.SODAPortal ? window.SODAPortal.user() : null;
    if (lab) { var t = document.createElement('div'); t.innerHTML = window.SODAPortal ? window.SODAPortal.lineHtml(true) : '<p class="pl-line pl-need">학습 포탈에 로그인해야 제출할 수 있습니다.</p>'; lab.parentNode.replaceChild(t.firstChild, lab); }
    if (b) { b.setAttribute('data-portal-gate', ''); b.disabled = !pu; }
  }
  var boxes = document.querySelectorAll('.psub');
  for (var i = 0; i < boxes.length; i++) { showSp(boxes[i]); gate(boxes[i]); }
  window.addEventListener('hashchange', function () { var b = document.querySelectorAll('.psub'); for (var i = 0; i < b.length; i++) showSp(b[i]); });
})();
</script>
"""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--no-seo', action='store_true', help='tools/seo.py를 실행하지 않음')
    a = ap.parse_args()
    nums = sorted(int(re.search(r"mt(\d+)\.json$", f).group(1)) for f in glob.glob(os.path.join(HERE, "data", "mt*.json")))
    tests = {n: json.load(open(os.path.join(HERE, "data", f"mt{n}.json"), encoding="utf-8")) for n in nums}
    for n, d in tests.items():   # Dateien, auf die die Seite verweist, müssen im Ordner liegen
        files = [d['pdf']] + [z['audio'] for t in d['teile'] for z in t['zeilen'] if 'audio' in z]
        missing = [f for f in files if not os.path.exists(os.path.join(APP, f))]
        if missing:
            raise SystemExit(f'Modelltest {n}: Datei fehlt: {missing}')
    ids = ["cover", "list"] + [f"m{n}" for n in nums]
    hide = ",".join(f'html:not([data-page="{i}"]) #{i}' for i in ids) + "{display:none}"
    anim = ",".join(f"#{i}" for i in ids) + "{animation:pgIn .35s ease both}"
    reduced = "@media (prefers-reduced-motion:reduce){" + ",".join(f"#{i}" for i in ids) + "{animation:none}}"
    css = open(os.path.join(HERE, "index-style.css"), encoding="utf-8").read()
    css = css.replace("/*HIDE*/", hide).replace("/*ANIM*/", anim).replace("/*REDUCED*/", reduced)
    css = re.sub(r'--sans:(?:"SODA Deutsch",)?"Pretendard SODA"', '--sans:"SODA Deutsch","Pretendard Variable","Pretendard SODA"', css)
    logo = "data:image/png;base64," + base64.b64encode(open(os.path.join(HERE, "logo-index.png"), "rb").read()).decode()
    rng = f"{nums[0]}" if len(nums) == 1 else f"{nums[0]}–{nums[-1]}"
    numre = "|".join(str(n) for n in nums)
    pre = ('<!DOCTYPE html>\n<html lang="ko">\n<head>\n<meta charset="UTF-8">\n'
           '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
           '<meta name="color-scheme" content="light">\n'
           "<script>(function(){var h=location.hash.replace('#','');var p='cover';if(h==='list')p=h;"
           f"else if(/^({numre})$/.test(h))p='m'+h;"
           "document.documentElement.setAttribute('data-page',p);})();</script>\n"
           '<title>DTZ 모의고사 · SODA Lehrwerk</title>\n'
           '<link rel="stylesheet" href="../assets/pretendard.css">\n'
           '<link rel="stylesheet" href="../assets/schrift/deutsch.css">\n'
           f'<script id="soda-portal-login" src="../assets/portal-login.js?v={PORTAL_V}"></script>\n'
           f'<script id="soda-sprechen-mdt" src="../assets/sprechen-mdt.js?v={SPRECHEN_V}"></script>\n'
           f'<style>\n{css}</style>\n{KURS_CSS}</head>\n<body>\n')
    brand = '<div class="brand"><img src="__LOGO__" alt=""><b>Sophia Deutsch Akademie</b></div>'
    toc = []
    for n in nums:
        toc.append(f'<li><a class="tocl" href="#{n}"><span class="no">{n:02d}</span><span>'
                   f'<span class="nm" lang="de">Modelltest {n}</span><span class="ds" lang="de">{e(tests[n]["kurz"])}</span></span>'
                   f'<span class="lk">{ARROW}</span></a></li>')
    body = f'''<header class="page" id="cover">
  <div class="brand"><img src="__LOGO__" alt="Sophia Deutsch Akademie 로고"><b>Sophia Deutsch Akademie</b></div>
  <div class="main">
    <p class="eyebrow">Prüfungsvorbereitung</p>
    <h1 lang="de">DTZ</h1>
    <p class="lead" lang="de">Deutsch-Test für Zuwanderer A2–B1 · Modelltest {rng} · Papier</p>
    <p class="desc">통합 과정(Integrationskurs) 마지막 시험인 DTZ를 시험 형식 그대로 종이에 풀어 보는 모의고사입니다.</p>
    <div class="rule" aria-hidden="true"></div>
    <a class="start" href="#list" id="start" style="text-decoration:none">시작하기 {ARROW_R}</a>
  </div>
  <div class="foot"><span>© 2026 Sophia Deutsch Akademie</span>{KURS}</div>
</header>

<section class="page" id="list" aria-labelledby="list-h">
  {brand}
  <div class="main">
    <p class="eyebrow">Deutsch-Test für Zuwanderer · Papier</p>
    <h2 id="list-h" lang="de">Modelltest</h2>
    <p class="lead">페이퍼 시험 · 모의고사를 선택하면 PDF 문제지와 듣기 음원을 열거나 내려받을 수 있습니다.</p>
    <ol class="toc" aria-label="Modelltest 목록">
{chr(10).join(toc)}
    </ol>
    <p class="note">DTZ(A2–B1) 형식에 맞춘 연습용 모의고사이며 공식 시험 자료가 아닙니다. 해답·듣기 대본·모범 답안은 PDF 뒤쪽에 있습니다. 듣기는 헤드폰을 권합니다. Sprechen은 시험관 앞에서 두 사람이 함께 보고, 혼자 볼 때는 시험관과 대화합니다.</p>
    <p class="kurs">{KURS}</p>
  </div>
  <div class="foot"><a href="#">← 표지</a><span>Deutsch-Test für Zuwanderer</span></div>
</section>

'''
    pages = "\n".join(paper_page(n, tests[n]) for n in nums) + "\n"
    script = JS_ROUTE.replace("__NUMRE__", numre) + JS_PSUB.replace("__URL__", SUBMIT_URL) + "</body>\n</html>\n"
    doc = (pre + body + pages + script).replace("__LOGO__", logo)
    out = os.path.join(APP, "index.html")
    open(out, "w", encoding="utf-8").write(doc)
    subprocess.run([sys.executable, os.path.join(HERE, "soda-theme.py"), out, "--kind", "index", "--toc", TOC], check=True, stdout=subprocess.DEVNULL)
    # 접속자 신호 코드(SODA-Lehrwerk tools/presence.py)와 검색 태그(tools/seo.py)를 다시 넣습니다: index.html을 통째로 새로 썼으므로
    presence = os.path.join(os.path.dirname(APP), "tools", "presence.py")
    if os.path.exists(presence):
        tag = subprocess.run([sys.executable, presence, "--print"], check=True, capture_output=True, text=True).stdout.strip()
        s = open(out, encoding="utf-8").read()
        s, k = re.subn(r'(<script id="soda-analytics"[^>]*></script>\n)', lambda m: m.group(1) + tag + "\n", s)
        if k != 1:
            sys.exit("접속 집계 태그(soda-analytics)를 찾지 못해 접속자 신호 코드를 넣지 못했습니다")
        open(out, "w", encoding="utf-8").write(s)
    seo = os.path.join(os.path.dirname(APP), "tools", "seo.py")
    if os.path.exists(seo) and not a.no_seo:
        subprocess.run([sys.executable, seo], check=True, stdout=subprocess.DEVNULL)
    print(f"geschrieben: {out} ({os.path.getsize(out) / 1024:.0f} KB), Modelltests: {', '.join(str(n) for n in nums)}"
          + (" (seo.py nicht ausgeführt)" if a.no_seo else ""))


if __name__ == "__main__":
    main()
