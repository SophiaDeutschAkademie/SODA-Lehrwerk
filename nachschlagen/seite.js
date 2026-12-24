/* 찾아보기 페이지가 함께 쓰는 스크립트. 원본은 nachschlagen/tools/seite.src.js 이고, build.py 가 접속자 신호 코드를 붙여
   nachschlagen/seite.js 를 만듭니다. seite.js 를 직접 고치지 마세요.
   - 오른쪽 위의 다크 모드 · 목차 단추(다른 앱과 같은 자리 · 같은 모양 · 같은 저장 이름 soda-theme)
   - 문법 페이지의 문제: 선지를 누르면 맞고 틀림과 풀이를 보여 줌(기록은 남기지 않음) */
(function () {
  'use strict';
  var d = document, R = d.documentElement, KEY = 'soda-theme', me = d.currentScript, UP = (me && me.getAttribute('data-up')) || '../../';
  var SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var SUN = SVG + '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = SVG + '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>';
  var HOME = SVG + '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>';

  function dark() { return R.getAttribute('data-theme') === 'dark'; }
  var b = d.createElement('button');
  b.type = 'button'; b.id = 'soda-theme-btn'; b.className = 'soda-theme-btn';
  function paint() {
    b.innerHTML = dark() ? SUN : MOON;
    b.setAttribute('aria-pressed', String(dark()));
    b.setAttribute('aria-label', '다크 모드 ' + (dark() ? '끄기' : '켜기'));
    b.title = '다크 모드 ' + (dark() ? '켜짐' : '꺼짐');
  }
  b.addEventListener('click', function () {
    var n = dark() ? 'light' : 'dark';
    R.setAttribute('data-theme', n); R.style.colorScheme = n;
    try { localStorage.setItem(KEY, n); } catch (e) {}
    paint();
  });
  paint();
  var a = d.createElement('a');
  a.id = 'soda-toc-btn'; a.className = 'soda-toc-btn'; a.href = UP + '#inhalt'; a.title = '홈 · 목차로';
  a.setAttribute('aria-label', '홈(목차)으로 돌아가기'); a.innerHTML = HOME;
  d.body.appendChild(a); d.body.appendChild(b);

  d.addEventListener('click', function (e) {
    var o = e.target.closest && e.target.closest('.qo'); if (!o) return;
    var it = o.closest('.qi'); if (!it) return;
    var all = it.querySelectorAll('.qo'), done = it.getAttribute('data-done'), i;
    if (done) {                                                    /* 푼 문제를 다시 누르면 처음으로 */
      for (i = 0; i < all.length; i++) all[i].className = 'qo';
      it.removeAttribute('data-done');
      var x = it.querySelector('.qe'); if (x) x.style.display = '';
      return;
    }
    it.setAttribute('data-done', '1');
    for (i = 0; i < all.length; i++) all[i].classList.add(all[i].getAttribute('data-c') === '1' ? 'right' : all[i] === o ? 'wrong' : 'dim');
    var q = it.querySelector('.qe'); if (q) q.style.display = 'block';
  });
})();
/* 접속자 신호: tools/presence.py 의 SRC 와 같은 코드(build.py 가 옮겨 적음) */
(function(){var U='https://soda-counter.windschlaf.workers.dev/ping',d=document,N=navigator,v,ok,neu,s,r,f='',B,m=(d.cookie||'').match(/(?:^|; )soda_vid=([0-9a-f]{32})/);try{if(m)v=m[1];else{v='';var a=new Uint8Array(16);(window.crypto||{getRandomValues:function(x){for(var i=0;i<16;i++)x[i]=Math.random()*256;}}).getRandomValues(a);for(var i=0;i<16;i++)v+=('0'+a[i].toString(16)).slice(-2);}d.cookie='soda_vid='+v+';path=/;max-age=31536000;SameSite=Lax;Secure';ok=d.cookie.indexOf('soda_vid='+v)>=0;}catch(e){}if(!v||!window.fetch)return;try{if(N.webdriver)f+='w';if(N.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches))f+='s';}catch(e){}B=v;if(!m){s=(location.pathname.replace(/^\/SODA-Lehrwerk(?=\/)/,'').match(/^\/([a-z0-9-]+)\//)||[])[1]||'inhalt';r=(d.referrer||'').split(/[?#]/)[0].slice(0,200);if(!ok)f+='c';B+='\n'+s+'\n'+r+'\n'+f;}else if(f)B+='\n\n\n'+f;neu=!m&&ok;function gc(name,title,ref){var i=0,t=setInterval(function(){var g=window.goatcounter;if(g&&g.count){clearInterval(t);try{g.count({path:name,title:title,referrer:ref,event:true,no_session:true});}catch(e){}}else if(++i>50)clearInterval(t);},200);}function ev(){try{var x,n=Date.now();if(neu){neu=0;d.cookie='soda_neu='+n+'.'+s+'.'+encodeURIComponent(r)+';path=/;max-age=86400;SameSite=Lax;Secure';gc('neu/'+s,'처음 온 브라우저 · '+s,r);}else if((x=(d.cookie||'').match(/(?:^|; )soda_neu=(\d+)\.([a-z0-9-]+)\.([^;]*)/))&&n-x[1]>=40000){d.cookie='soda_neu=;path=/;max-age=0;SameSite=Lax;Secure';gc('neu-1min/'+x[2],'처음 온 브라우저가 1분 넘게 머묾 · '+x[2],decodeURIComponent(x[3]));}}catch(e){}}function p(){if(d.visibilityState==='hidden')return;try{fetch(U,{method:'POST',body:B,mode:'no-cors',keepalive:true,credentials:'omit'}).catch(function(){});}catch(e){}ev();}p();setInterval(p,60000);d.addEventListener('visibilitychange',p);})();
