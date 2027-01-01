#!/usr/bin/env python3
"""index.html(표지 · 디지털 목록 · Modelltest별 페이지)을 data/mtN.json으로 만듭니다.
모양은 SODA-Goethe·SODA-TELC Modelltest 목록 페이지(index-style.css)와 같습니다.
아직 열지 않은 회차는 data/in-arbeit.json에 번호와 제목만 있고, 목록에 「작업 중」으로만 나옵니다(링크와 페이지 없음).
그 회차의 mtN.json(문제와 정답)은 공개되는 이 저장소에 넣지 않습니다(README.md 「작업 중인 회차 열기」).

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
# 「이 시험 수업 보기」: 학원 홈페이지의 TestDaF 대비반 안내로 갑니다. SODA-Goethe · SODA-TELC의 tools/kurs-link.py가 넣는 것과 같은 링크이고,
# 시험 결과 화면의 같은 링크는 template.html의 kurs()입니다(README 「수업 안내 링크」)
KURS = ('<a data-kurs href="https://www.sophiadeutsch.com/testdaf.html" target="_blank" rel="noopener" '
        'aria-label="이 시험 수업 보기 (TestDaF, 소피아 독일어학원 홈페이지, 새 창)" '
        'data-goatcounter-click="kurs/testdaf" data-goatcounter-title="이 시험 수업 보기 · TestDaF">이 시험 수업 보기 →</a>')
KURS_CSS = """<style id="soda-kurs">
.kurs{margin:16px 0 0;line-height:1.6}
.kurs a{display:inline-block;padding:11px 0;font-size:14px;font-weight:700;color:var(--navy);text-decoration:none}
.kurs a:hover{text-decoration:underline}
#cover .foot [data-kurs]{padding:12px 0;margin:-12px 0}
@media print{[data-kurs]{display:none!important}}
</style>
"""
ARROW = ('<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 2.5 11 8l-5.5 5.5" fill="none" '
         'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')
ARROW_R = ('<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" fill="none" '
           'stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def const(name):
    """SUBMIT_URL · PORTAL_V aus build-digital.py (eine Stelle für beide Seiten)"""
    src = open(os.path.join(HERE, "build-digital.py"), encoding="utf-8").read()
    return re.search(r"^%s = '([^']*)'" % name, src, re.M).group(1)


SUBMIT_URL = const("SUBMIT_URL")
PORTAL_V = const("PORTAL_V")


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
    """Zeile: Bezeichnung | Titel (Beschreibung nur, wenn desc nicht leer ist) | Knopf, darunter der Stand (stt)"""
    stt = f'<span class="stt" data-m="{mod}"></span>' if mod else ''
    sub = f'<span>{e(desc)}</span>' if desc else ''
    return f'<div class="it"><span class="t">{e(tag)}</span><span class="d" lang="de">{e(title)}{sub}</span>{right}{stt}</div>'


def short(d):
    return titelzeile([d['lesen'][0]['titel'], d['lesen'][2]['titel'], d['hoeren'][5]['thema']])


def titelzeile(titel):
    return "\u00a0· ".join(titel)      # 가운뎃점이 줄 첫머리로 내려가지 않게


def digital_page(n, d):
    out = [f'<section class="page mdt" id="d{n}" aria-labelledby="d{n}-h">',
           '<div class="brand"><img src="__LOGO__" alt=""><b>Sophia Deutsch Akademie</b></div>',
           '<div class="main">',
           '<p class="eyebrow">Digitaler TestDaF</p>',
           f'<h2 id="d{n}-h" lang="de">Modelltest {n}</h2>',
           '<p class="lead">영역을 고르면 디지털 시험 화면이 열립니다. 시작 전에 시험 모드와 연습 모드를 고를 수 있고, 제출하면 바로 채점됩니다.</p>',
           '<div class="mod"><h3 lang="de">Am Computer<small>Lesen · Hören · Schreiben · Sprechen</small></h3>']
    rows = [("Lesen", f"7 Aufgaben · {items_lesen(d)} Items", "", "lesen"),
            ("Hören", f"7 Aufgaben · {items_hoeren(d)} Items", "", "hoeren"),
            ("Schreiben", "2 Aufgaben", "", "schreiben"),
            ("Sprechen", "7 Aufgaben", "", "sprechen")]
    for tag, title, desc, m in rows:
        out.append(it(tag, title, desc, f'<a class="go" href="digital.html#{n}-{m}">시작</a>', m))
    out.append('</div>')
    out.append('<div class="mod"><h3 lang="de">Gesamtprüfung<small>wie im Testzentrum</small></h3>')
    out.append(it("Gesamt", "Alle vier Prüfungsteile nacheinander", "", f'<a class="go" href="digital.html#{n}-gesamt">시작</a>', ''))
    out.append('</div>')
    out.append('<div class="mod"><h3 lang="de">Lösungen und Materialien</h3>')
    out.append(it("Lösungen", "Lösungsschlüssel und Transkripte", "", f'<a class="p" href="digital.html#{n}-loesungen">보기</a>'))
    out.append('<p class="note">시험을 본 뒤에 여십시오. 결과 화면에도 문항별 정답과 근거가 나옵니다.</p>')
    out.append('</div>')
    out.append(f'<div class="psub" id="sub{n}" data-mt="{n}">'
               '<h3>결과 제출하기<em>소피아 독일어학원 수강생 전용</em></h3>'
               '<p>이 제출하기는 <b>소피아 독일어학원 수강생 전용</b>입니다. 학습 포탈에 로그인해야 제출할 수 있고, 이름은 학습 포탈 아이디로 갑니다.</p>'
               f'<p>이 브라우저에 저장된 Modelltest {n}의 결과를 한 통의 메일로 선생님께 보냅니다. 말하기 녹음 파일은 보내지 않습니다.</p>'
               '<p class="psp">제출할 결과: 확인 중</p>'
               '<p class="pl-line pl-need" data-portal-line="f">학습 포탈에 로그인해야 제출할 수 있습니다.</p>'
               '<div class="pacts"><button class="start pbtn" type="button" disabled>선생님께 제출하기</button><span class="pst" role="status"></span></div>'
               '</div>')
    out.append(f'<p class="kurs">{KURS}</p>')
    out.append('</div>')
    out.append(f'<div class="foot"><a href="#digital">← Modelltest digital</a><span>Digitaler TestDaF · Modelltest {n}</span></div></section>')
    return "\n".join(out)


JS = r"""(function(){
  var root=document.documentElement, P='__PREFIX__', URL_SUB='__URL__', META=__META__;
  var PARTS=[['lesen','Lesen'],['hoeren','Hören'],['schreiben','Schreiben'],['sprechen','Sprechen']];
  function get(k){try{var v=localStorage.getItem(P+k);return v?JSON.parse(v):null;}catch(e){return null;}}
  function set(k,v){try{localStorage.setItem(P+k,JSON.stringify(v));}catch(e){}}
  function p2(n){return (n<10?'0':'')+n;}
  function nowStr(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+' '+p2(d.getHours())+':'+p2(d.getMinutes());}
  function fmt(s){s=Math.max(0,Math.ceil(s||0));return p2(Math.floor(s/60))+':'+p2(s%60);}
  function words(t){var m=String(t||'').match(/[A-Za-zÀ-ÖØ-öø-ÿĀ-žẞ0-9]+(?:['’\-][A-Za-zÀ-ÖØ-öø-ÿĀ-žẞ0-9]+)*/g);return m?m.length:0;}
  function user(){return window.SODAPortal?window.SODAPortal.user():null;}
  /* Stand je Prüfungsteil unter den Zeilen von „Am Computer“ */
  function status(n){
    var els=document.querySelectorAll('#d'+n+' .stt');
    for(var i=0;i<els.length;i++){
      var m=els[i].getAttribute('data-m'),k='mt'+n+'.'+m,st=get(k+'.state'),rs=get(k+'.result'),t='';
      if(st)t='진행 중 · Aufgabe '+(st.ti+1)+'부터 이어서 풀기 가능';
      else if(rs&&rs.score)t='최근 결과 '+rs.score.pts+'/'+rs.score.max+'점 ('+rs.finished+')';
      else if(rs)t='최근 제출 '+rs.finished;
      els[i].textContent=t;
    }
  }
  /* ---------- 결과 제출하기: 이 Modelltest의 저장된 결과를 한 통의 메일로 (학습 포탈 로그인 필요) ---------- */
  function parts(n){
    return PARTS.map(function(p){var k='mt'+n+'.'+p[0];return {m:p[0],name:p[1],res:get(k+'.result'),st:get(k+'.state')};});
  }
  function label(x){
    var r=x.res;
    if(r.score)return x.name+' '+r.score.pts+'/'+r.score.max+'점';
    if(x.m==='schreiben'){var c=0,a=r.ans||{};for(var id in a)if(a[id]&&words(a[id].text))c++;return x.name+' 글 '+c+'편';}
    var q=(r.rec||[]).filter(function(y){return y.dur>0;}).length;return x.name+' 녹음 '+q+'과제';
  }
  /* Ergebnis ohne gespeicherten Text (vor 2026-12-02 abgegeben): Kurzfassung aus den gespeicherten Daten */
  function shortText(n,x){
    var r=x.res,L=['TestDaF digital · Modelltest '+n+' · '+x.name+' ('+(r.mode==='uebung'?'Übungsmodus':'Prüfungsmodus')+')','Name: '+(r.name||'-'),'Datum: '+r.finished,'Bearbeitungszeit: '+fmt(r.used)];
    if(r.score){
      L.push('Ergebnis: '+r.score.pts+' von '+r.score.max+' Punkten ('+Math.round(r.score.pts/r.score.max*100)+' %)');
      if(r.score.per)L.push('Aufgaben: '+r.score.per.map(function(y,i){return (i+1)+' '+y.pts+'/'+y.max;}).join(' · '));
      L.push('(Kurzfassung: Die Antworten im Einzelnen stehen im Ergebnis des Prüfungsteils.)');
    }else if(x.m==='schreiben'){
      (META[n].schreiben||[]).forEach(function(t,i){var tx=((r.ans||{})[t[0]]||{}).text||'';L.push('','— Aufgabe '+(i+1)+' ('+t[1]+') · '+words(tx)+' Wörter —',tx.trim()||'(kein Text)');});
    }else{
      L.push('','Aufnahmen:');
      (META[n].sprechen||[]).forEach(function(t,i){var y=(r.rec||[]).filter(function(z){return z.id===t[0];})[0];L.push('  Aufgabe '+(i+1)+' ('+t[1]+'): '+(y&&y.dur?y.dur+' Sekunden aufgenommen':'keine Aufnahme'));});
      L.push('','Hinweis: Die Aufnahmen werden nicht mitgeschickt.');
    }
    return L.join('\n');
  }
  function render(n){
    var box=document.getElementById('sub'+n);if(!box)return;
    var list=parts(n),have=list.filter(function(x){return x.res;}),open=list.filter(function(x){return !x.res&&x.st;});
    var psp=box.querySelector('.psp'),btn=box.querySelector('.pbtn'),pst=box.querySelector('.pst');
    psp.textContent=have.length?'제출할 결과: '+have.map(label).join(' · '):'제출할 결과가 아직 없습니다. 영역을 하나 이상 마치면 제출할 수 있습니다.';
    if(open.length)psp.textContent+=' (진행 중: '+open.map(function(x){return x.name;}).join(', ')+' — 마친 뒤에 보낼 수 있습니다)';
    var ln=box.querySelector('[data-portal-line]');
    if(ln&&window.SODAPortal){var t=document.createElement('div');t.innerHTML=window.SODAPortal.lineHtml(true);ln.parentNode.replaceChild(t.firstChild,ln);}
    if(have.length){btn.setAttribute('data-portal-gate','');btn.disabled=!user();}
    else{btn.removeAttribute('data-portal-gate');btn.disabled=true;}
    if(!box.getAttribute('data-busy')){
      var last=get('mt'+n+'.alle.sent');
      pst.className='pst'+(last?' ok':'');pst.textContent=last?'마지막 제출 '+last.at:'';
    }
  }
  function send(n){
    var box=document.getElementById('sub'+n),btn=box.querySelector('.pbtn'),pst=box.querySelector('.pst');
    function show(c,m){pst.className='pst'+(c?' '+c:'');pst.textContent=m;}
    var u=user();
    if(!u){show('no','학습 포탈에 로그인해야 제출할 수 있습니다.');return;}
    var list=parts(n),have=list.filter(function(x){return x.res;});
    if(!have.length){show('no','제출할 결과가 없습니다.');return;}
    if(!URL_SUB){show('no','제출 주소가 아직 설정되지 않았습니다. 선생님께 문의하십시오.');return;}
    var nm=u.id,at=nowStr(),used=0;
    var head=['TestDaF digital · Modelltest '+n+' · Ergebnisse','Name: '+nm,'Gesendet: '+at,
      'Enthalten: '+have.map(function(x){return x.name+(x.res.score?' ('+x.res.score.pts+'/'+x.res.score.max+' Punkte)':'')+' · abgegeben '+x.res.finished;}).join(' | ')];
    var miss=list.filter(function(x){return !x.res;});
    if(miss.length)head.push('Nicht enthalten: '+miss.map(function(x){return x.name+(x.st?' (in Bearbeitung)':' (nicht bearbeitet)');}).join(', '));
    var blocks=have.map(function(x){used+=x.res.used||0;var tx=x.res.text||shortText(n,x);return '==== '+x.name+' ====\n'+tx.replace(/^Name: .*$/m,'Name: '+nm);});
    var payload={v:1,kind:'modelltest',exam:'TestDaF',mt:String(n),module:'Ergebnisse',name:nm,finished:at,used:fmt(used),byTime:false,
      body:head.join('\n')+'\n\n'+blocks.join('\n\n'),speaking:null,page:location.href.split('#')[0]};
    var done=false,timer=setTimeout(function(){fail('응답이 없습니다. 인터넷 연결을 확인하고 다시 눌러 주십시오.');},60000);
    function end(){done=true;clearTimeout(timer);box.removeAttribute('data-busy');btn.disabled=!user();}
    function fail(m){if(done)return;end();show('no',m);}
    box.setAttribute('data-busy','1');btn.disabled=true;show('','제출하고 있습니다…');
    fetch(URL_SUB,{method:'POST',body:JSON.stringify(payload)}).then(function(r){return r.json();}).then(function(j){
      if(done)return;
      if(!j||!j.ok){fail((j&&j.message)||'제출하지 못했습니다. 잠시 뒤 다시 눌러 주십시오.');return;}
      end();
      have.forEach(function(x){set('mt'+n+'.'+x.m+'.result.sent',{finished:x.res.finished,at:at});});
      set('mt'+n+'.alle.sent',{at:at,parts:have.map(function(x){return x.m;})});
      show('ok',at+' 제출했습니다. ('+have.map(function(x){return x.name;}).join(' · ')+')');
    },function(){fail('서버에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 눌러 주십시오.');});
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.psub .pbtn');
    if(b&&!b.disabled)send(b.closest('.psub').getAttribute('data-mt'));
  });
  function cur(){var h=location.hash.replace('#','');return /^d(__NUMRE__)$/.test(h)?h.slice(1):'';}
  function refreshCur(){var n=cur();if(n){status(n);render(n);}}
  function route(){var h=location.hash.replace('#','');var p='cover';if(h==='digital')p=h;else if(/^d(__NUMRE__)$/.test(h))p=h;else if(/^d\d+$/.test(h))p='digital';root.setAttribute('data-page',p);window.scrollTo(0,0);refreshCur();}
  window.addEventListener('hashchange',route);
  /* Ergebnisse aus einem anderen Tab, Rückkehr zur Seite, An-/Abmeldung im Lernportal */
  window.addEventListener('storage',refreshCur);
  window.addEventListener('pageshow',refreshCur);
  window.addEventListener('focus',refreshCur);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)refreshCur();});
  if(window.SODAPortal&&window.SODAPortal.onChange)window.SODAPortal.onChange(refreshCur);
  route();
})();
"""


def main():
    da = sorted(int(re.search(r"mt(\d+)\.json$", f).group(1)) for f in glob.glob(os.path.join(HERE, "data", "mt*.json")))
    tests = {n: json.load(open(os.path.join(HERE, "data", f"mt{n}.json"), encoding="utf-8")) for n in da}
    arbeit = {int(n): t for n, t in json.load(open(os.path.join(HERE, "data", "in-arbeit.json"), encoding="utf-8")).items()}
    nums = [n for n in da if not tests[n]["meta"].get("ohne_audio")]      # 열 수 있는 회차(음성 있음). 나머지는 목록에 「작업 중」
    alle = sorted(set(da) | set(arbeit))
    ids = ["cover", "digital"] + [f"d{n}" for n in nums]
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
           "<script>(function(){var h=location.hash.replace('#','');var p='cover';if(h==='digital')p=h;"
           f"else if(/^d({numre})$/.test(h))p=h;else if(/^d\\d+$/.test(h))p='digital';"
           "document.documentElement.setAttribute('data-page',p);})();</script>\n"
           '<title>디지털 TestDaF 모의고사 · SODA Lehrwerk</title>\n'
           '<link rel="stylesheet" href="../assets/pretendard.css">\n'
           '<link rel="stylesheet" href="../assets/schrift/deutsch.css">\n'
           f'<script id="soda-portal-login" src="../assets/portal-login.js?v={PORTAL_V}"></script>\n'
           f'<style>\n{css}</style>\n{KURS_CSS}</head>\n<body>\n')
    brand = '<div class="brand"><img src="__LOGO__" alt=""><b>Sophia Deutsch Akademie</b></div>'
    toc = []
    for n in alle:
        zeile = (f'<span class="no">{n:02d}</span><span><span class="nm" lang="de">Modelltest {n}</span>'
                 f'<span class="ds" lang="de">{e(short(tests[n]) if n in tests else titelzeile(arbeit[n]))}</span></span>')
        if n in nums:
            toc.append(f'<li><a class="tocl" href="#d{n}">{zeile}<span class="lk">{ARROW}</span></a></li>')
        else:
            toc.append(f'<li><div class="tocl soon" aria-disabled="true">{zeile}<span class="wip">작업 중</span></div></li>')
    body = f'''<header class="page" id="cover">
  <div class="brand"><img src="__LOGO__" alt="Sophia Deutsch Akademie 로고"><b>Sophia Deutsch Akademie</b></div>
  <div class="main">
    <p class="eyebrow">Prüfungsvorbereitung</p>
    <h1 lang="de">TestDaF</h1>
    <p class="lead">Modelltest {rng} · digital</p>
    <p class="desc">TestDaF 시험 형식 그대로 디지털 화면으로 풀어 보는 모의고사입니다.</p>
    <div class="rule" aria-hidden="true"></div>
    <a class="start" href="#digital" id="start" style="text-decoration:none">시작하기 {ARROW_R}</a>
  </div>
  <div class="foot"><span>© 2026 Sophia Deutsch Akademie</span>{KURS}</div>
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
    <p class="kurs">{KURS}</p>
  </div>
  <div class="foot"><a href="#">← 표지</a><span>Digitaler TestDaF</span></div>
</section>

'''
    pages = "\n".join(digital_page(n, tests[n]) for n in nums) + "\n"
    meta = {str(n): {"schreiben": [[t["id"], "Forumsbeitrag" if t["typ"] == "forum" else "Text und Grafik"] for t in tests[n]["schreiben"]],
                     "sprechen": [[t["id"], t["typ"]] for t in tests[n]["sprechen"]]} for n in nums}
    script = ("<script>\n" + JS.replace("__PREFIX__", PREFIX).replace("__URL__", SUBMIT_URL)
              .replace("__META__", json.dumps(meta, ensure_ascii=False))
              .replace("__NUMRE__", numre) + "</script>\n</body>\n</html>\n")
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
    if os.path.exists(seo):
        subprocess.run([sys.executable, seo], check=True, stdout=subprocess.DEVNULL)
    soon = [str(n) for n in alle if n not in nums]
    print(f"geschrieben: {out} ({os.path.getsize(out) / 1024:.0f} KB), Modelltests: {', '.join(str(n) for n in nums)}"
          + (f" · 작업 중: {', '.join(soon)}" if soon else ""))
    for n in da:
        if n not in nums:
            print(f"주의: data/mt{n}.json은 아직 열지 않은 회차의 문제와 정답입니다. 열기 전에는 저장소에 올리지 않습니다.")
        elif n in arbeit:
            print(f"주의: Modelltest {n}은 열었으므로 data/in-arbeit.json에서 지웁니다.")


if __name__ == "__main__":
    main()
