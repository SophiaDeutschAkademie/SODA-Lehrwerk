#!/usr/bin/env python3
"""접속자 신호 코드(<script id="soda-presence">)를 모든 학습 페이지와 교재 틀에 같은 내용으로 넣는 도구.

  python3 tools/presence.py            페이지마다 코드가 아래 SRC 와 같은지 검사합니다. 다른 파일이 있으면 알려 주고 1로 끝납니다
  python3 tools/presence.py --write    코드가 든 모든 .html(페이지 · 교재 틀 · praefixe 조각)의 그 줄을 SRC 로 바꿔 쓰고,
                                       오프라인 캐시를 쓰는 grammatik · hoertraining 의 sw.js VERSION 을 맞춥니다
  python3 tools/presence.py --print    한 줄로 줄인 코드를 보여 줍니다

코드를 고칠 때는 이 파일의 SRC 만 고치고 --write 를 실행합니다. 페이지에 든 코드를 직접 고치지 않습니다.
새 학습 페이지에는 <head> 의 #soda-analytics 줄 바로 아래에 --print 로 나온 줄을 넣습니다.
고친 뒤에는 python3 tools/presence-test/test.py 로 실제 브라우저에서 확인합니다. 설명은 README 「접속자 카운터」에 있습니다.

이 코드가 하는 일
  1. 접속자 카운터(Cloudflare Worker soda-counter)
     브라우저마다 무작위 번호(쿠키 soda_vid, 1년)를 만들고, 화면이 보일 때 열자마자 한 번, 그 뒤 1분마다 /ping 으로 보냅니다.
     신호의 본문(2026.12.18): 전에 온 브라우저는 번호만 보냅니다. 이 화면에서 번호를 새로 만든 브라우저는 번호 다음에 줄을 바꿔
       둘째 줄 들어온 묶음, 셋째 줄 들어온 경로(document.referrer 에서 ? 뒤를 뺀 주소, 200자까지), 넷째 줄 표시를 붙여 보냅니다.
     표시: w 자동화 브라우저(navigator.webdriver) · s 홈 화면에 추가한 앱으로 연 화면 · c 쿠키를 저장하지 못한 브라우저.
       전에 온 브라우저도 표시가 있으면 번호 다음에 빈 줄 둘과 표시를 붙여 보냅니다.
     서버는 묶음 · 들어온 경로를 그 브라우저를 처음 적을 때만 적고, 통계 페이지(/report)의 들어온 페이지 · 들어온 경로 표에 씁니다.
  2. GoatCounter 이벤트(2026.12.18)
     처음 온 브라우저(이 화면에서 번호를 새로 만들었고 쿠키에 실제로 남은 브라우저)만 두 가지 이벤트를 보냅니다.
       neu/<묶음>        첫 신호를 보낼 때 한 번
       neu-1min/<묶음>   그 뒤 40초 넘어 신호를 보낼 때 한 번(1분 넘게 머물렀거나 하루 안에 다시 옴)
     <묶음>은 들어온 페이지의 첫 폴더 이름이고(jugend, grammatik, vokalab …) 목차는 inhalt 입니다.
     두 이벤트 모두 들어온 경로(처음 들어올 때의 document.referrer 에서 ? 뒤를 뺀 주소)를 함께 보냅니다.
     neu 수에서 neu-1min 수를 빼면 1분 안에 나간 브라우저 수입니다. 40초 기준은 서버가 「1분 안에 나감」을 가리는 기준과 같습니다
     (서버는 같은 번호의 신호를 40초에 한 번만 적음).
     neu-1min 을 보낼 때까지 처음 온 시각 · 묶음 · 들어온 경로를 쿠키 soda_neu(하루)에 두고, 보내면 지웁니다.
     로봇과 자동화 브라우저는 GoatCounter 가 스스로 집계에서 뺍니다(count.js 의 is_bot, 서버의 isbot).
"""
import hashlib
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 줄 끝은 ; { } , 가운데 하나로 끝냅니다(아래 minify 가 줄을 그대로 이어 붙입니다). 주석은 /* */ 만 씁니다.
SRC = r"""
(function(){
var U='https://soda-counter.windschlaf.workers.dev/ping',d=document,N=navigator,v,ok,neu,s,r,f='',B,
m=(d.cookie||'').match(/(?:^|; )soda_vid=([0-9a-f]{32})/);
try{
if(m)v=m[1];
else{
v='';
var a=new Uint8Array(16);
(window.crypto||{getRandomValues:function(x){for(var i=0;i<16;i++)x[i]=Math.random()*256;}}).getRandomValues(a);
for(var i=0;i<16;i++)v+=('0'+a[i].toString(16)).slice(-2);
}
/* 열 때마다 같은 값으로 다시 써서 기한을 1년으로 늘린다(Safari 는 스크립트로 쓴 쿠키를 7일까지만 둠) */
d.cookie='soda_vid='+v+';path=/;max-age=31536000;SameSite=Lax;Secure';
/* 쿠키에 실제로 남았는지(쿠키를 막은 브라우저는 화면마다 새 번호가 됨) */
ok=d.cookie.indexOf('soda_vid='+v)>=0;
}catch(e){}
if(!v||!window.fetch)return;
/* 표시: w 자동화 브라우저, s 홈 화면에 추가한 앱으로 연 화면, c 쿠키를 저장하지 못함 */
try{
if(N.webdriver)f+='w';
if(N.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches))f+='s';
}catch(e){}
/* 신호의 본문. 전에 온 브라우저는 번호만(표시가 있으면 빈 줄 둘 뒤에 표시).
   이 화면에서 번호를 새로 만든 브라우저는 번호 · 들어온 묶음 · 들어온 경로(? 뒤는 뺌) · 표시를 한 줄씩 */
B=v;
if(!m){
s=(location.pathname.replace(/^\/SODA-Lehrwerk(?=\/)/,'').match(/^\/([a-z0-9-]+)\//)||[])[1]||'inhalt';
r=(d.referrer||'').split(/[?#]/)[0].slice(0,200);
if(!ok)f+='c';
B+='\n'+s+'\n'+r+'\n'+f;
}else if(f)B+='\n\n\n'+f;
/* 처음 온 브라우저: 번호를 이 화면에서 새로 만들었고 쿠키에 실제로 남았을 때만 */
neu=!m&&ok;
/* GoatCounter 이벤트 보내기. count.js 는 async 라 늦게 올 수 있어 0.2초마다 10초까지 기다린다 */
function gc(name,title,ref){
var i=0,t=setInterval(function(){
var g=window.goatcounter;
if(g&&g.count){clearInterval(t);try{g.count({path:name,title:title,referrer:ref,event:true,no_session:true});}catch(e){}}
else if(++i>50)clearInterval(t);
},200);
}
/* 처음 온 브라우저의 첫 신호 때 neu/<묶음>, 그 뒤 40초 넘어 신호를 보낼 때 neu-1min/<묶음>. 한 번씩만 */
function ev(){
try{
var x,n=Date.now();
if(neu){
neu=0;
d.cookie='soda_neu='+n+'.'+s+'.'+encodeURIComponent(r)+';path=/;max-age=86400;SameSite=Lax;Secure';
gc('neu/'+s,'처음 온 브라우저 · '+s,r);
}else if((x=(d.cookie||'').match(/(?:^|; )soda_neu=(\d+)\.([a-z0-9-]+)\.([^;]*)/))&&n-x[1]>=40000){
d.cookie='soda_neu=;path=/;max-age=0;SameSite=Lax;Secure';
gc('neu-1min/'+x[2],'처음 온 브라우저가 1분 넘게 머묾 · '+x[2],decodeURIComponent(x[3]));
}
}catch(e){}
}
/* 화면이 보일 때만 신호를 보낸다: 열자마자, 1분마다, 다른 탭 · 앱에서 돌아올 때 */
function p(){
if(d.visibilityState==='hidden')return;
try{fetch(U,{method:'POST',body:B,mode:'no-cors',keepalive:true,credentials:'omit'}).catch(function(){});}catch(e){}
ev();
}
p();
setInterval(p,60000);
d.addEventListener('visibilitychange',p);
})();
"""

LINE = re.compile(r'^<script id="soda-presence">.*</script>$', re.M)
SKIP_DIRS = {'.git', 'node_modules', '__pycache__'}


def minify(src):
    """주석(/* */)과 줄바꿈 · 줄 앞뒤 빈칸을 뺍니다. 그 밖의 것은 건드리지 않습니다."""
    src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    return ''.join(line.strip() for line in src.splitlines())


def tag():
    return '<script id="soda-presence">' + minify(SRC) + '</script>'


def files():
    out = []
    for base, dirs, names in os.walk(ROOT):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(names):
            if not name.endswith('.html'):
                continue
            path = os.path.join(base, name)
            try:
                text = open(path, encoding='utf-8').read()
            except UnicodeDecodeError:
                continue
            if '<script id="soda-presence">' in text:
                out.append((path, text))
    return out


def sw_versions():
    """오프라인 캐시를 쓰는 두 앱: index.html 이 바뀌었으므로 sw.js 의 VERSION 을 각 앱의 빌드 도구와 같은 식으로 다시 정합니다."""
    # grammatik: pager-build.py 가 캐시 목록과 index.html 의 내용으로 VERSION 을 정함
    subprocess.run([sys.executable, os.path.join(ROOT, 'grammatik', 'tools', 'pager-build.py')], check=True)
    # hoertraining: sets.py merge 와 같은 식(VERSION 글자를 뺀 sw.js 와 index.html 의 내용)
    page = open(os.path.join(ROOT, 'hoertraining', 'index.html'), encoding='utf-8').read()
    swp = os.path.join(ROOT, 'hoertraining', 'sw.js')
    sw = open(swp, encoding='utf-8').read()
    blank, n = re.subn(r"const VERSION = '[0-9a-f]+';", "const VERSION = '';", sw)
    assert n == 1, 'hoertraining/sw.js 에 VERSION 줄이 없어요'
    ver = hashlib.sha256((page + blank).encode('utf-8')).hexdigest()[:10]
    sw = re.sub(r"const VERSION = '[0-9a-f]+';", "const VERSION = '%s';" % ver, sw)
    open(swp, 'w', encoding='utf-8').write(sw)
    print('hoertraining sw VERSION %s' % ver)


def main(argv):
    new = tag()
    if '--print' in argv:
        print(new)
        return 0
    write = '--write' in argv
    changed, odd = [], []
    for path, text in files():
        rel = os.path.relpath(path, ROOT)
        if len(LINE.findall(text)) != 1:
            odd.append(rel)             # 한 줄짜리 코드가 정확히 하나여야 함
            continue
        out = LINE.sub(lambda _: new, text)
        if out != text:
            changed.append(rel)
            if write:
                open(path, 'w', encoding='utf-8').write(out)
    total = len(files())
    if odd:
        print('코드 줄을 찾지 못한 파일(직접 확인):')
        for rel in odd:
            print('  ' + rel)
    if write:
        print('신호 코드가 든 파일 %d개 가운데 %d개를 고쳤습니다(코드 %d자).' % (total, len(changed), len(new)))
        if changed:
            sw_versions()
        return 1 if odd else 0
    if changed:
        print('코드가 tools/presence.py 의 SRC 와 다른 파일 %d개(--write 로 맞춥니다):' % len(changed))
        for rel in changed[:20]:
            print('  ' + rel)
        if len(changed) > 20:
            print('  … 그 밖에 %d개' % (len(changed) - 20))
        return 1
    if odd:
        return 1
    print('신호 코드가 든 파일 %d개가 모두 같습니다(코드 %d자).' % (total, len(new)))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
