/* SODA Lehrwerk · Grammatik(Syntalab) · 교재 페이지 넘김 보기
   - 핸드폰·작은 태블릿(화면 폭 820px 이하)에서는 교재의 과(#/L01 …)를 아래로 길게 밀지 않고, 책처럼 한 페이지씩 넘겨 봅니다.
     넓은 화면은 지금처럼 스크롤로 보고, 오른쪽 아래 책 모양 버튼으로 페이지 보기로 바꿀 수 있습니다.
     목차, 연습문제(#/U01 …), 부록(#/anhang)은 그대로 스크롤로 봅니다.
   - 손가락으로 옆으로 밀면 종이가 손가락을 따라 접히며 넘어갑니다. 화면 좌우 가장자리를 눌러도 넘어갑니다.
   - 페이지는 화면 크기와 글자 크기에 맞춰 그때그때 나눕니다. 문단은 줄 단위로, 표·그림·퀴즈는 덩어리 단위로 나눕니다.
     한 화면보다 큰 덩어리만 그 페이지 안에서 위아래로 밀어 봅니다.
   - 문제(퀴즈)는 한 페이지에 여러 문제가 들어가도록 촘촘하게 놓습니다. 선지는 길이에 따라 한 줄에 4개·2개·1개.
     풀이는 접은 높이로 재고, 학생이 어떤 페이지에서 답을 누르기 시작하면 그 페이지부터 풀이 자리를 잡아 다시 나눕니다.
   - 과의 내용(HTML)은 바꾸지 않습니다. 인쇄하거나 스크롤 보기로 돌아가면 원래 모양 그대로 되돌립니다.
   - 읽던 자리와 학습 진행(읽은 비율)은 앱(index.html)이 하던 대로 저장합니다. 이 파일은 지금 페이지가 과 전체에서
     어디쯤인지를 스크롤 보기와 같은 뜻의 비율로 알려 줄 뿐입니다(SodaPager.ratio).
   - 앱과 이어지는 곳: 과를 화면에 넣은 직후 SodaPager.mount(읽던 비율), 과에서 나갈 때 SodaPager.unmount(),
     글자 크기를 바꾼 뒤 SodaPager.refresh(). index.html에서 'SodaPager'를 찾으면 그 자리들이 나옵니다.
   - 주소의 #/ 앞에 ?view=page / ?view=scroll / ?view=auto 를 붙여 열면 그 기기의 보기 방식을 바꿉니다(예: grammatik/?view=scroll#/L01).
     ?view=info 를 붙여 열면 그 기기에서 페이지 보기가 어떤 상태인지, 안 열렸다면 왜 그런지 화면에 보여 줍니다.
   - 이 파일을 고친 뒤에는 python3 grammatik/tools/pager-build.py 를 실행합니다(index.html과 sw.js의 파일 주소·버전 갱신).
   - 과를 쓸 때 줄 수 있는 표시: data-pg-keep(절대 나누지 않음), data-pg-avoid(되도록 나누지 않음),
     data-pg-head(다음 덩어리와 같은 페이지에), data-pg-break(이 앞에서 새 페이지),
     data-pg-fit(자리가 조금 모자라면 살짝 줄여서 넣음), data-pg-tap(누르는 것을 페이지 넘김으로 쓰지 않음).
   - 그림(.fig-zoom, 앱이 핸드폰에서 누르면 크게 보이게 한 SVG 그림)을 누른 것도 페이지 넘김으로 쓰지 않습니다. */
(function () {
  'use strict';
  if (window.__sodaPager) return;
  window.__sodaPager = true;

  var doc = document, root = doc.documentElement;
  var KEY_VIEW = 'sda-lehrwerk-grammatik-view', KEY_HINT = 'sda-lehrwerk-grammatik-pg-hint';
  var XHTML = 'http://www.w3.org/1999/xhtml';
  var EPS = 0.5;

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* 시험 운영 스위치. true로 두면 주소에 ?view=page를 붙여 한 번 연 기기에서만 켜지고,
     그 밖의 기기에서는 이 파일이 아무 일도 하지 않습니다(화면은 예전 그대로). 모두에게 켤 때 false로 둡니다. */
  var TRIAL = false;

  /* 저장소를 쓸 수 없는 브라우저(앱 안의 미리보기 창 등)에서는, 고른 보기 방식을 페이지를 열어 둔 동안만 기억합니다. */
  var canStore = (function () { try { localStorage.setItem('sda-lehrwerk-grammatik-t', '1'); localStorage.removeItem('sda-lehrwerk-grammatik-t'); return true; } catch (e) { return false; } })();
  var PREF = null;
  function getView() { return canStore ? lsGet(KEY_VIEW) : PREF; }
  function setView(v) { PREF = v; if (v) lsSet(KEY_VIEW, v); else lsDel(KEY_VIEW); }
  /* 주소에 ?view=page / ?view=scroll 을 붙여 열면 그 기기의 보기 방식을 그렇게 정해 둡니다. ?view=auto는 정해 둔 것을 지웁니다. */
  var QV = /[?&]view=(page|scroll|auto|info)(?:&|$)/.exec(location.search || '');
  /* ?view=info: 이 기기에서 페이지 보기가 어떤 상태인지, 안 열렸다면 그 까닭이 무엇인지 화면에 보여 줍니다(보기 방식은 바꾸지 않음). */
  var INFO = !!QV && QV[1] === 'info';
  if (QV && !INFO) setView(QV[1] === 'auto' ? null : QV[1]);
  if (TRIAL && !INFO && getView() === null) return;

  /* 확인 화면에 보여 줄 스크립트 번호(올릴 때마다 바꿉니다)와 실패 기록 */
  var BUILD = '2026-12-20.T1', KEY_ERR = 'sda-lehrwerk-grammatik-pg-err', lastErr = null;
  function note(where, err) {
    try {
      var m = err && (err.message || err.name) ? (err.name || 'Error') + ': ' + (err.message || '') : String(err);
      var st = err && err.stack ? String(err.stack).split('\n').slice(0, 6).join(' | ') : '';
      lastErr = { t: new Date().toISOString(), w: where, m: String(m).slice(0, 300), s: st.slice(0, 800),
        v: (window.innerWidth || 0) + 'x' + (window.innerHeight || 0), b: BUILD, p: location.hash || '' };
      lsSet(KEY_ERR, JSON.stringify(lastErr));
    } catch (e) {}
  }
  window.addEventListener('error', function (e) {
    try {
      if (e && e.filename && /\/pager\.js(\?|$)/.test(e.filename)) note('error', { name: 'Error', message: e.message + ' @' + e.lineno + ':' + e.colno, stack: e.error && e.error.stack });
    } catch (x) {}
  });

  var mq = window.matchMedia ? window.matchMedia('(max-width: 820px) and (min-height: 440px)') : null;
  function wantPage() {
    var v = getView();
    if (v === 'page') return true;
    if (v === 'scroll') return false;
    return !TRIAL && !!(mq && mq.matches);
  }
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ───────────── 모양 ───────────── */
  var CSS = ''
    /* 색은 앱의 변수(밝은 화면·어두운 화면 공통)를 그대로 씁니다. */
    + 'html.pg-on{--pg-paper:var(--bg,#FAFAF8);--pg-desk:var(--sx-paper,#FAFAF8);--pg-card:var(--bg-c,#fff);--pg-ink:var(--sx-mute,#6B6B66);--pg-acc:var(--sx-navy,#384568);--pg-line:var(--sx-line,#E7E6E1);'
    + '--pg-back:#F1EFEA;--pg-back2:#DAD7CF;--pg-top:58px;--pg-bot:49px}'
    + 'html.pg-on[data-theme="dark"]{--pg-back:#262C36;--pg-back2:#0E1217}'
    + 'html.pg-on,html.pg-on body{height:100%;overflow:hidden;overscroll-behavior:none}'
    + 'html.pg-on body{margin:0}'
    + 'html.pg-on #lx-main{position:fixed;left:0;right:0;top:var(--pg-top);bottom:calc(var(--pg-bot) + env(safe-area-inset-bottom,0px));max-width:none;margin:0;padding:0;overflow:hidden}'
    + 'html.pg-on .sx-lesson>.sx-bar{position:fixed;top:0;left:0;right:0}'
    + 'html.pg-on .fc{display:none!important}'
    /* 종이 */
    + '.pg-stage{position:absolute;top:0;bottom:0;left:0;right:0;margin:0 auto;overflow:hidden;background:var(--pg-paper);touch-action:pan-y pinch-zoom;-webkit-tap-highlight-color:transparent}'
    + '.pg-leaf{position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;visibility:hidden;z-index:1;background:var(--pg-paper);contain:layout paint}'
    + '.pg-leaf.pg-near{visibility:visible}'
    + '.pg-leaf.pg-cur,.pg-leaf.pg-l{visibility:visible;z-index:2}'
    + '.pg-leaf.pg-u{visibility:visible;z-index:3;will-change:transform}'
    + '.pg-leaf.pg-u>.pg-page{will-change:transform}'
    + '.pg-page{position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;background:var(--pg-paper)}'
    + '.pg-page.pg-tall{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}'
    + '.pg-body{display:flow-root;box-sizing:border-box;padding:16px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}'
    + '.pg-body>:first-child,.pg-body>section>:first-child,.pg-body [data-pg-cont]>:first-child{margin-top:0!important}'
    + '.pg-body>:last-child:not([data-pg-s]),.pg-body>section>:last-child:not([data-pg-s]){margin-bottom:0!important}'
    /* 스크롤 보기에서 과 사이·머리말 아래에 두던 넓은 여백은 페이지에서는 줄입니다. */
    + '.pg-body>section{padding-top:0;border-top:0;margin-top:0}'
    + '.pg-body>*+section{margin-top:36px}'
    + '.pg-body>.lk-hd{padding-bottom:10px;border-bottom:0}'
    + '.pg-body>[data-pg-cont].lk-hd{padding-top:0}'
    + '.pg-body>*+.sx-end{margin-top:28px}'
    + '.pg-body>*+.brand-foot{margin-top:28px;padding-top:24px}'
    + '.pg-body [data-pg-cut]>:last-child:not([data-pg-s]){margin-bottom:0!important}'
    + '.pg-body [data-pg-cont]{counter-increment:none!important}'
    + '.pg-body .callout>div{flex:1 1 auto;align-self:stretch;min-width:0}'
    + '.pg-body .gt .gt-tip::after{margin-left:calc(-1*var(--pg-dx,0px))}'
    + '.pg-body .gt .gt-tip.pg-below{bottom:auto;top:calc(100% + 9px)}'
    + '.pg-body .gt .gt-tip.pg-below::after{top:auto;bottom:100%;border-top-color:transparent;border-bottom-color:#2A3350}'
    /* 페이지를 넘긴 뒤에는, 손가락이나 마우스를 다시 움직일 때까지 용어 풀이를 띄우지 않습니다(터치 화면은 마지막에 누른 낱말을 계속 '올려 둔' 것으로 봅니다). */
    + '.pg-stage.pg-notip .gt .gt-tip{display:none!important}'
    + '.pg-leaf.pg-m .qe,.pg-body .qi.pg-x .qe{display:block!important}'
    /* 표 맞추기(tableFit) */
    + '@media(max-width:640px){html table:not([data-tf]) th{font-size:max(11.5px,.82em)!important}}'
    + 'html table[data-tf]{min-width:0!important}'
    + 'html table[data-tf] th,html table[data-tf] td{white-space:normal!important;padding:6px 4px!important;overflow-wrap:normal;word-break:keep-all}'
    + 'html table[data-tf="2"]{font-size:.76em!important}html table[data-tf="3"]{font-size:.71em!important}html table[data-tf="4"]{font-size:.66em!important}'
    + 'html table[data-tf="5"]{font-size:.62em!important}html table[data-tf="6"]{font-size:.58em!important}'
    + 'html table[data-tf="5"] th,html table[data-tf="5"] td,html table[data-tf="6"] th,html table[data-tf="6"] td{padding:5px 2px!important}'
    /* 표의 글을 한 줄로(tlFit). 화면에서만 걸립니다 — 인쇄는 원래 표 그대로 */
    + '@media screen{'
    + 'html table[data-tl]{min-width:0!important}'
    + 'html table[data-tl] th,html table[data-tl] td{white-space:nowrap!important;width:auto!important}'
    + 'html table[data-tl] .tl-u{white-space:nowrap}'
    + 'html table[data-tl-c] th,html table[data-tl-c] td{padding-left:var(--tl-p,8px)!important;padding-right:var(--tl-p,8px)!important}'
    + 'html table[data-tl-f]{font-size:var(--tl-f)!important}'
    + 'html .tbl-wrap[data-tl-w],html .dgm[data-tl-w]{width:var(--tl-w);max-width:none;margin-left:calc(50% - var(--tl-w) / 2)}'
    /* 접는 칸: tl-e는 항목 사이에서만, tl-f는 낱말 사이에서 줄이 바뀝니다. 줄 끝에 온 항목(tl-b)은 구분점을 감추고 그 자리에서 줄을 바꿉니다. */
    + 'html table[data-tl] td.tl-e,html table[data-tl] td.tl-f,html table[data-tl] th.tl-f{white-space:normal!important;text-wrap:balance}'
    + 'html table[data-tl] td.tl-e .tc-ko{white-space:nowrap}'
    + 'html table[data-tl] td.tl-f .tl-u{white-space:normal}'
    + 'html table[data-tl] .tl-b>.tl-s{display:none}'
    + 'html table[data-tl] .tl-b::after{content:"\\A";white-space:pre}'
    /* 변화표(decl-m): 좁은 화면에서는 성(m·f·n·pl) 칸의 폭을 같게 둡니다(교재의 원래 모양 그대로: 네 칸이면 21%, 세 칸이면 29%) */
    + 'html table.decl-m[data-tl][data-tl-q] th:not(:first-child){width:21%!important}'
    + 'html table.decl-m[data-tl][data-tl-q] tr:has(>th:nth-child(4):last-child)>th:not(:first-child){width:29%!important}'
    /* 쌓기: 행 안에서 칸을 차례대로 줄에 담습니다. 칸 폭(--tl-b…)은 tlGrid가 열마다 정하고, 혼자서 폭을 넘는 칸(tl-x)은 한 줄을 다 씁니다 */
    + 'html table[data-tl="s"]{display:block;width:100%!important}'
    + 'html table[data-tl="s"]>thead,html table[data-tl="s"]>tbody{display:block}'
    + 'html table[data-tl="s"] tbody tr{display:flex;flex-wrap:wrap;align-items:baseline;padding:6px 0 7px;border-top:1px solid var(--bd)}'
    + 'html table[data-tl="s"] td{display:block;flex:0 0 auto;min-width:0;box-sizing:border-box;border:0!important;text-align:left!important;padding:1px var(--tl-sp,9px)!important;background:none!important}'
    + 'html table[data-tl="s"] :is(td,th):nth-child(1){flex:var(--tl-g1,0) 0 var(--tl-b1,auto)}html table[data-tl="s"] :is(td,th):nth-child(2){flex:var(--tl-g2,0) 0 var(--tl-b2,auto)}'
    + 'html table[data-tl="s"] :is(td,th):nth-child(3){flex:var(--tl-g3,0) 0 var(--tl-b3,auto)}html table[data-tl="s"] :is(td,th):nth-child(4){flex:var(--tl-g4,0) 0 var(--tl-b4,auto)}'
    + 'html table[data-tl="s"] :is(td,th):nth-child(5){flex:var(--tl-g5,0) 0 var(--tl-b5,auto)}html table[data-tl="s"] :is(td,th):nth-child(6){flex:var(--tl-g6,0) 0 var(--tl-b6,auto)}'
    + 'html table[data-tl="s"] :is(td,th):nth-child(7){flex:var(--tl-g7,0) 0 var(--tl-b7,auto)}html table[data-tl="s"] :is(td,th):nth-child(8){flex:var(--tl-g8,0) 0 var(--tl-b8,auto)}'
    + 'html table[data-tl="s"] :is(td,th).tl-x{flex:0 0 100%}html table[data-tl="s"] :is(td,th).tl-r{text-align:right!important}'
    + 'html table[data-tl="s"] th.tl-hi{flex:0 0 auto}html table[data-tl="s"] th.tl-hs{padding-left:0!important}html table[data-tl="s"] th.tl-hs::before{content:"·";margin-right:7px;opacity:.55}'
    + 'html table[data-tl="s"] th.tl-hl{flex:0 0 var(--tl-hb)}html table[data-tl="s"] th.tl-h0:not(.tl-hl){display:none}'
    /* 쌓은 표의 머리줄은 칸 이름을 한 줄에 차례로 적습니다 */
    + 'html table[data-tl="s"] thead tr{display:flex;flex-wrap:wrap;align-items:baseline;padding:6px 0}'
    + 'html table[data-tl="s"] th{display:block;flex:0 0 auto;min-width:0;box-sizing:border-box;border:0!important;background:none!important;text-align:left!important;padding:1px var(--tl-sp,9px)!important;white-space:normal!important}'
    + '}'
    + '@media screen and (max-width:640px){html table[data-tl-f]:not([data-tf]) th{font-size:max(10.5px,1em)!important}}'
    + '@media screen and (min-width:641px){html table[data-tl="s"] tbody tr{padding:9px 0 10px}html table[data-tl="s"] thead tr{padding-top:9px;padding-bottom:9px}}'
    + '@media(max-width:640px){html:not(.pg-on) .qg[data-sq="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}html:not(.pg-on) .qg[data-sq="1"]{grid-template-columns:minmax(0,1fr)}}'
    /* 문제(바로 확인·복습): 한 페이지에 여러 문제가 들어가도록 촘촘하게. 선지는 길이에 따라 한 줄에 4개·2개·1개로 놓습니다(quizFit이 정함). */
    + '.pg-body .quiz-block{gap:16px;margin-bottom:18px}'
    + '.pg-body .qi{padding:9px 12px}'
    + '.pg-body .qq{font-size:1em;line-height:1.5;margin-bottom:6px}'
    + '.pg-body .qg{gap:6px;grid-template-columns:minmax(0,1fr)}'
    + '.pg-body .qg[data-pg-q="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}'
    + '.pg-body .qg[data-pg-q="3"]{grid-template-columns:repeat(3,minmax(0,1fr))}'
    + '.pg-body .qg[data-pg-q="4"]{grid-template-columns:repeat(4,minmax(0,1fr))}'
    /* 선지의 여백·글자 크기는 바로 바뀌어야 합니다(천천히 바뀌면 폭을 잴 때 예전 값이 잡힘). 색만 부드럽게 바꿉니다. */
    + '.pg-body .qo{padding:6px 9px;font-size:.9em;line-height:1.4;border-width:1.5px;border-radius:7px;transition:background-color .15s,border-color .15s,color .15s,opacity .15s}'
    + '.pg-body .qg[data-pg-q="3"]>.qo,.pg-body .qg[data-pg-q="4"]>.qo{padding:6px 3px;text-align:center}'
    + '.pg-body .qg[data-pg-qm]>.qo{white-space:nowrap}'
    + '.pg-body .qe{margin-top:6px;padding:5px 10px;font-size:.84em;line-height:1.55;border-radius:7px}'
    + '.pg-more{position:absolute;left:0;right:0;bottom:0;height:46px;pointer-events:none;z-index:4;display:none;align-items:flex-end;justify-content:center;padding-bottom:5px;'
    + 'background:linear-gradient(to bottom,transparent,var(--pg-paper) 82%);color:var(--pg-ink)}'
    + '.pg-more svg{width:18px;height:18px;opacity:.8}'
    + '.pg-leaf.pg-more-on>.pg-more{display:flex}'
    /* 넘어가는 종이 */
    + '.pg-fx{position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:6;visibility:hidden}'
    + '.pg-turning>.pg-fx{visibility:visible}'
    + '.pg-flap,.pg-s1,.pg-s2{position:absolute;top:0;left:0;height:100%;will-change:transform,opacity}'
    + '.pg-flap{width:100px;transform-origin:0 0;background:linear-gradient(to right,var(--pg-back2) 0,var(--pg-back) 7%,var(--pg-back) 46%,var(--pg-back2) 100%);box-shadow:0 0 0 .5px rgba(0,0,0,.08)}'
    + '.pg-s1{width:54px;background:linear-gradient(to right,rgba(0,0,0,.30),rgba(0,0,0,.10) 38%,rgba(0,0,0,0))}'
    + '.pg-s2{width:34px;background:linear-gradient(to left,rgba(0,0,0,.20),rgba(0,0,0,.06) 45%,rgba(0,0,0,0))}'
    /* 아래 띠(위 띠는 앱의 과 머리줄을 그대로 씁니다) */
    + '.pg-bar{position:fixed;left:0;right:0;bottom:0;display:none;align-items:center;justify-content:space-between;z-index:90;height:48px;box-sizing:content-box;'
    + 'padding:0 max(8px,calc(50% - 350px)) env(safe-area-inset-bottom,0px);border-top:1px solid var(--pg-line);background:var(--pg-desk);color:var(--pg-ink);'
    + 'font-family:"SODA Deutsch","Pretendard Variable",Pretendard,"Noto Sans KR",system-ui,sans-serif;-webkit-user-select:none;user-select:none}'
    + 'html.pg-on .pg-bar{display:flex}'
    + '.pg-b{display:inline-flex;align-items:center;justify-content:center;min-width:44px;height:40px;padding:0 8px;border:0;border-radius:10px;background:transparent;color:var(--pg-ink);'
    + 'font:700 14px/1 inherit;font-family:inherit;cursor:pointer;text-decoration:none;-webkit-tap-highlight-color:transparent}'
    + '.pg-b svg{width:20px;height:20px;flex:none}'
    + '.pg-b:active{background:rgba(127,127,127,.18)}'
    + '.pg-b:focus-visible,.pg-ind:focus-visible{outline:2px solid var(--pg-acc);outline-offset:-2px}'
    + '.pg-b[disabled]{opacity:.28;cursor:default}'
    + '.pg-nav{display:flex;align-items:center;gap:2px}'
    + '.pg-ind{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-width:76px;height:40px;padding:0 8px;border:0;border-radius:10px;background:transparent;color:var(--pg-ink);'
    + 'font:600 13px/1 inherit;font-family:inherit;font-variant-numeric:tabular-nums;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '.pg-ind b,.pg-ind span,.pg-ind i{line-height:1}'
    + '.pg-ind b{font-size:15px;font-weight:800;color:var(--pg-acc)}'
    + '.pg-ind i{font-style:normal;opacity:.5}'
    + '.pg-ind:active{background:rgba(127,127,127,.18)}'
    + '@media (min-width:641px){.pg-body{padding:22px 32px}}'
    + '@media (min-width:701px){.pg-stage{max-width:700px;box-shadow:0 0 0 1px var(--pg-line)}}'
    /* 펼침 창 */
    + '.pg-scrim{position:fixed;top:0;left:0;right:0;bottom:0;z-index:200;background:rgba(10,12,18,.36);display:none}'
    + '.pg-sheet,.pg-pop{position:fixed;z-index:201;display:none;background:var(--pg-card,#fff);color:var(--text,#1E1E1E);'
    + 'font-family:"SODA Deutsch","Pretendard Variable",Pretendard,"Noto Sans KR",system-ui,sans-serif;box-shadow:0 -6px 30px rgba(10,12,18,.22)}'
    + '.pg-open{display:block}'
    + '.pg-sheet{left:0;right:0;bottom:0;margin:0 auto;max-width:560px;max-height:72%;overflow:auto;-webkit-overflow-scrolling:touch;border-radius:18px 18px 0 0;padding:6px 0 calc(12px + env(safe-area-inset-bottom,0px))}'
    + '.pg-sheet-h{position:sticky;top:-6px;background:var(--pg-card,#fff);padding:16px 20px 10px;font-size:12px;font-weight:700;letter-spacing:.1em;color:var(--pg-ink)}'
    + '.pg-list button{display:flex;align-items:center;gap:12px;width:100%;padding:11px 20px;border:0;background:transparent;color:inherit;font:inherit;font-size:15px;text-align:left;cursor:pointer}'
    + '.pg-list button:active{background:rgba(127,127,127,.14)}'
    + '.pg-list b{flex:none;min-width:30px;height:26px;padding:0 6px;border-radius:7px;display:inline-flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;background:var(--pg-acc);color:var(--pg-card,#fff)}'
    + '.pg-list span{flex:1;min-width:0;font-weight:600;line-height:1.4;word-break:keep-all}'
    + '.pg-list i{flex:none;font-style:normal;font-size:12.5px;font-variant-numeric:tabular-nums;color:var(--pg-ink)}'
    + '.pg-list .on span{color:var(--pg-acc);font-weight:800}'
    + '.pg-pop{right:max(8px,calc(50% - 350px));bottom:calc(var(--pg-bot) + env(safe-area-inset-bottom,0px) + 8px);width:268px;max-width:calc(100% - 16px);border-radius:16px;padding:8px 16px;box-shadow:0 10px 34px rgba(10,12,18,.26)}'
    + '.pg-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;font-size:14px;font-weight:600}'
    + '.pg-row+.pg-row{border-top:1px solid var(--pg-line)}'
    + '.pg-row>div{display:flex;gap:6px}'
    + '.pg-row button{min-width:44px;height:36px;padding:0 12px;border:1px solid var(--pg-line);border-radius:9px;background:transparent;color:inherit;font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}'
    + '.pg-row button:active{background:rgba(127,127,127,.16)}'
    + '.pg-row button.on{background:var(--pg-acc);border-color:var(--pg-acc);color:var(--pg-card,#fff)}'
    + '.pg-toast{position:fixed;left:50%;bottom:calc(var(--pg-bot,49px) + env(safe-area-inset-bottom,0px) + 14px);transform:translate(-50%,8px);z-index:150;max-width:calc(100% - 32px);padding:10px 16px;border-radius:999px;'
    + 'background:rgba(28,31,40,.92);color:#fff;font:600 13px/1.45 "SODA Deutsch","Pretendard Variable",Pretendard,"Noto Sans KR",system-ui,sans-serif;text-align:center;word-break:keep-all;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}'
    + '.pg-toast.pg-open{display:block;opacity:1;transform:translate(-50%,0)}'
    + '.fc .fc-page{display:inline-flex;align-items:center;justify-content:center;padding:0}'
    + '.fc .fc-page[hidden]{display:none}'
    + '.fc .fc-page svg{width:17px;height:17px}'
    + '@media print{.pg-bar,.pg-scrim,.pg-sheet,.pg-pop,.pg-toast,.fc-page,.pg-fx,.pg-more{display:none!important}'
    /* 인쇄 직전에 원래 모양으로 되돌리지만, 그 신호를 주지 않는 브라우저에서도 모든 페이지가 이어서 찍히게 */
    + 'html.pg-on,html.pg-on body{height:auto!important;overflow:visible!important}html.pg-on #lx-main,.pg-stage,.pg-leaf,.pg-page{position:static!important;height:auto!important;overflow:visible!important;max-width:none!important;contain:none!important;transform:none!important}'
    + '.pg-leaf{visibility:visible!important}}'
    + '@media (prefers-reduced-motion:reduce){.pg-toast{transition:none}}';

  var st = doc.createElement('style');
  st.id = 'sx-pager-style';
  st.textContent = CSS;
  (doc.head || root).appendChild(st);

  var IC_LIST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6.5h11M9 12h11M9 17.5h11"/><path d="M4.2 6.5h.01M4.2 12h.01M4.2 17.5h.01"/></svg>';
  var IC_L = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>';
  var IC_R = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg>';
  var IC_DOWN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9.5 12 15.5l6-6"/></svg>';
  var IC_BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6.4C10 5.1 7.4 4.7 4.5 5.1v13c2.9-.4 5.5 0 7.5 1.3 2-1.3 4.6-1.7 7.5-1.3v-13c-2.9-.4-5.5 0-7.5 1.3zM12 6.4v13"/></svg>';

  /* ───────────── 상태 ───────────── */
  var S = {
    on: false, main: null, stage: null, fx: null, flap: null, s1: null, s2: null,
    leaves: [], cur: 0, undo: [], orig: null, secs: [], marks: [], tips: [], blocks: [], done: false, failed: false,
    kick: '', lesson: '', sizeW: 0, sizeH: 0, printing: false, ready: false,
    mounted: false, geo: null, span: 1, barH: 0, keep: 0
  };
  var P = null;          /* 페이지를 나누는 동안의 상태 */
  var UI = {};
  var canInert = 'inert' in HTMLElement.prototype;

  var mfn = Element.prototype.matches || Element.prototype.webkitMatchesSelector || Element.prototype.msMatchesSelector;
  function is(el, sel) { return el.nodeType === 1 && mfn.call(el, sel); }
  function cs(el) { return window.getComputedStyle(el); }
  function px(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function mk(tag, cls) { var e = doc.createElement(tag); if (cls) e.className = cls; return e; }

  /* 다음 덩어리와 떨어지면 안 되는 제목들 */
  var SEL_HEAD = 'thead,h1,h2,h3,h4,h5,h6,.sh,.sub-head,.dgm-cap,.trap-head,.sum-title,.sol-title,.co-badge,.aif-colhead,.x-goals-t,[data-pg-head]';
  /* 되도록 한 페이지에 통째로 두는 덩어리 */
  var SEL_AVOID = '.dgm,.callout,.trap,.bq,.tbl-wrap,table,.lk-intro,.lk-row,.photo,.fig,.flow,.kc,.x-goals,[data-pg-avoid]';
  /* 한 페이지에 들어가기만 하면 절대 나누지 않는 덩어리 */
  var SEL_STRICT = '.ex,.aif-card,.trap-ex,.dgm-row,.fg-step,.brand-bar,.brand-foot,tr,.exl-i,.sum-li,.x-goal,.flow-node,.sx-end';
  /* 한 페이지보다 조금 클 때 살짝 줄여서 통째로 넣는 덩어리(그림·표) */
  var SEL_FIT = '.dgm,.tbl-wrap,.photo,.fig,.flow,[data-pg-fit]';
  var MIN_SCALE = 0.8;
  /* 표는 글자가 함께 작아지므로 9할까지만 줄이고, 그보다 많이 모자라면 줄이지 않고 행 사이에서 나눕니다(머리줄은 다음 페이지에 다시 나옴). */
  var TBL_SCALE = 0.9;
  function minScaleOf(el) { return is(el, '.tbl-wrap,table') ? TBL_SCALE : MIN_SCALE; }
  /* 바로 뒤 내용이 새 페이지에서 시작하는데(정리·정답·학습 완료, 복습 뒤의 본문) 앞 덩어리의 끝 조각만 다음 페이지로 넘어가면
     그 페이지에 조각 하나만 남습니다. 그런 끝 조각은 페이지 높이의 이만큼은 되게 앞에서 나눕니다. */
  var TAIL_MIN = 0.3;
  var RE_ATOM = /^(IMG|PICTURE|VIDEO|AUDIO|CANVAS|IFRAME|OBJECT|EMBED|HR|BR|BUTTON|INPUT|SELECT|TEXTAREA|A|NAV)$/;

  function isAtomic(el) {
    if (el.nodeType !== 1 || el.namespaceURI !== XHTML) return true;
    if (RE_ATOM.test(el.tagName)) return true;
    if (el.tagName === 'TR' && cs(el).display === 'table-row') return true;
    return is(el, '.qi,[data-pg-keep]');
  }
  function isHead(el) { return el.__pgHead != null ? el.__pgHead : is(el, SEL_HEAD); }

  /* ───────────── 재기(측정) 도구 ───────────── */
  var _rng = null;
  function rng() { return _rng || (_rng = doc.createRange()); }
  function vrect(el, disp) {
    if (disp === 'contents') { var r = rng(); r.selectNodeContents(el); return r.getBoundingClientRect(); }
    return el.getBoundingClientRect();
  }
  function lineH(s) { var l = parseFloat(s.lineHeight); return isNaN(l) ? px(s.fontSize) * 1.5 : l; }
  function textRect(T) {
    var r = rng(); r.selectNodeContents(T);
    var b = r.getBoundingClientRect();
    return (b.width > 0 || b.height > 0) ? b : null;
  }
  function charRect(T, i) {
    var r = rng(); r.setStart(T, i); r.setEnd(T, i + 1);
    var list = r.getClientRects();
    for (var k = 0; k < list.length; k++) if (list[k].width > 0) return list[k];
    return null;
  }
  /* i 이후에서 처음으로 화면에 그려진 글자 */
  function probe(T, i, hi) {
    for (; i <= hi; i++) { var r = charRect(T, i); if (r) return { r: r, i: i }; }
    return null;
  }
  function lastShown(T) {
    for (var i = T.length - 1; i >= 0; i--) { var r = charRect(T, i); if (r) return r; }
    return null;
  }
  /* [lo,hi]에서 pred가 참이 되는 첫 글자 위치(글자는 줄 순서대로 놓이므로 이분 탐색) */
  function firstWhere(T, lo, hi, pred) {
    var ans = -1;
    while (lo <= hi) {
      var m = (lo + hi) >> 1, p = probe(T, m, hi);
      if (!p) { hi = m - 1; continue; }
      if (pred(p.r)) { ans = p.i; hi = m - 1; } else { lo = p.i + 1; }
    }
    return ans;
  }
  function hasText(el) {
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && /\S/.test(c.data)) return true;
    return false;
  }
  /* 글줄로 채워지는 상자인가(글자나 인라인 요소가 바로 들어 있는가) */
  function hasInline(el) {
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { if (/\S/.test(c.data)) return true; }
      else if (c.nodeType === 1) {
        if (c.tagName === 'BR') return true;
        if (cs(c).display.indexOf('inline') === 0) return true;
      }
    }
    return false;
  }
  function isFlexGrid(disp) { return disp.indexOf('flex') >= 0 || disp.indexOf('grid') >= 0; }

  /* 글줄 안의 조각들을 순서대로: 글자 {t}, 줄바꿈 {br}, 상자 {b} */
  function collectInline(n, out) {
    for (var c = n.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { if (/\S/.test(c.data)) out.push({ t: c }); }
      else if (c.nodeType === 1) {
        if (c.tagName === 'BR') { out.push({ br: c }); continue; }
        if (c.namespaceURI !== XHTML || RE_ATOM.test(c.tagName)) { out.push({ b: c }); continue; }
        var d = cs(c).display;
        if (d === 'none') continue;
        if (d === 'inline' || d === 'contents') collectInline(c, out); else out.push({ b: c });
      }
    }
  }

  function cloneShell(el) {
    var c = el.cloneNode(false);
    if (c.id) c.removeAttribute('id');
    c.setAttribute('data-pg-cont', '');
    c.__pgi = el.__pgi;
    return c;
  }

  /* 그림·표가 남은 자리보다 조금 클 때, 나누지 않고 살짝 줄여서 넣습니다. */
  function shrink(el, avail, min) {
    var r = el.getBoundingClientRect(), h = r.bottom - r.top;
    if (h <= 0 || avail <= 0) return false;
    var k = avail / h;
    if (k >= 1) return true;
    if (k < (min || MIN_SCALE)) return false;
    k = Math.floor(k * 1000 - 2) / 1000;
    var st = el.style, old = el.getAttribute('style'), mb = px(cs(el).marginBottom);
    st.transformOrigin = '50% 0';
    st.transform = 'scale(' + k + ')';
    st.marginBottom = (mb - h * (1 - k)) + 'px';
    el.setAttribute('data-pg-s', '');
    if (el.getBoundingClientRect().bottom > r.top + avail + EPS) { unshrink(el, old); return false; }
    S.undo.push({ css: el, old: old });
    return true;
  }
  function unshrink(el, old) {
    /* style 속성을 한 번 또렷이 써 준 뒤에 지워야, 브라우저가 빈 style=""을 남기지 않습니다. */
    el.setAttribute('style', old === null ? '' : old);
    if (old === null) el.removeAttribute('style');
    el.removeAttribute('data-pg-s');
  }
  function canFit(el, h) { return is(el, SEL_FIT) && h * minScaleOf(el) <= P.PH; }
  /* 지금 놓는 덩어리 바로 뒤의 내용이 새 페이지에서 시작하는가(runTask가 nextPage를 부르는 경우와 같은 기준). 뒤에 아무것도 없어도 참. */
  function forcedNext() {
    var t = P.tasks, i, tk, n, after = P.afterSec;
    for (i = P.ti; i < t.length; i++) {
      tk = t[i]; n = tk.n;
      if (tk.k === 0) continue;
      if (tk.k === 4) { after = true; continue; }
      if (tk.k === 3) { if (n.nodeType !== 1) continue; return n.hasAttribute('data-pg-break'); }
      if (tk.k === 2) return (!!n.id && /^(summary|appendix|solutions)$/.test(n.id)) || n.hasAttribute('data-pg-break') || P.kind !== 'sec';
      return after || n.hasAttribute('data-pg-break') || (!P.seenSec && is(n, '.sub-head'));
    }
    return true;
  }
  /* 잘라 낸 끝 조각(아직 페이지에 놓이지 않은 껍데기)의 높이: 이 페이지 맨 끝에 잠깐 붙여서 잽니다. */
  function tailH(rem) {
    P.top.appendChild(rem);
    var r = rem.getBoundingClientRect();
    P.top.removeChild(rem);
    return r.bottom - r.top;
  }
  /* cut으로 나눈 뒤(mark: 나누기 전의 S.undo 길이), 다음 페이지에 혼자 남을 끝 조각이 want보다 낮으면 나누는 자리를 올려 다시 나눕니다.
     줄(문제 하나, 대화 한 줄 같은 덩어리) 단위로 나뉘므로, 모자란 만큼 올려도 같은 자리에서 나뉘면 이 페이지의 마지막 줄 하나를 더 넘깁니다.
     이 덩어리를 이 페이지에 적어도 minTop만큼 남기지 못하면 되돌리고 null(통째로 넘기거나 처음처럼 나누는 것은 부른 쪽이 정함). */
  function growTail(el, rem, mark, lim, top, want) {
    var th = tailH(rem), tries = 0, kb, lim2;
    while (rem && th < want && tries++ < 6) {
      kb = el.getBoundingClientRect().bottom;
      undoTo(mark);
      lim2 = Math.min(lim - (want - th), kb - 1);
      if (lim2 - top < P.minTop) return null;
      rem = cut(el, lim2, P.minTop);
      if (rem) th = tailH(rem);
    }
    return rem;
  }
  function inFigure(el) { return !!(el.closest && el.closest('.dgm')); }
  /* 그림 안에서, 아래 내용의 이름표 구실을 하는 짧은 한 줄 */
  function isLabelRow(row, next) {
    if (!next || row.els.length !== 1) return false;
    var e = row.els[0].el, h = row.bottom - row.top;
    if (h > 56 || !hasInline(e)) return false;
    return next.bottom - next.top >= h * 1.3;
  }

  /* 이 덩어리를 통째로 다음 페이지로 넘기는 편이 나은가 (blank: 그러면 이 페이지에 남는 빈자리) */
  function preferWhole(el, h, blank) {
    if (h > P.PH * 0.97) return false;
    if (is(el, SEL_STRICT)) return true;
    var d = cs(el).display;
    var text = !isFlexGrid(d) && hasInline(el);
    if (!text && h <= P.small) return true;
    if (is(el, SEL_AVOID) && blank <= P.blank) return true;
    return false;
  }

  /* ───────────── 자르기 ─────────────
     el은 이미 페이지 안에 놓여 있고, 아래쪽이 lim을 넘습니다.
     lim 위에 들어가는 만큼만 el에 남기고, 나머지를 담은 껍데기(복제)를 돌려줍니다. 나눌 수 없으면 null. */
  function cut(el, lim, minFirst, cap) {
    if (isAtomic(el)) return null;
    var s = cs(el), d = s.display;
    if (d === 'none') return null;
    var inner = (cap != null && cap < lim ? cap : lim) - px(s.paddingBottom) - px(s.borderBottomWidth);
    var fg = isFlexGrid(d);
    if (fg && hasText(el)) return null;
    var inl = !fg && hasInline(el);
    var once = function (lm) { return inl ? cutInline(el, lm, minFirst, s) : cutRows(el, lm, minFirst); };
    var mark = S.undo.length, rem = once(inner), good = inner, first = inner, tries = 0, over;
    /* 잘라 낸 뒤에도 남은 조각이 넘칠 수 있습니다(상자 안에 갇힌 아래 여백 등). 넘친 만큼 한도를 낮춰 다시 자릅니다. */
    while (rem && tries++ < 4) {
      var bc = el.getBoundingClientRect().bottom, nx;
      over = bottomX(el) - lim;                       /* 문제가 하나만 남았으면 풀이를 펼친 높이로 봅니다 */
      if (over <= EPS) break;
      undoTo(mark);
      /* 접은 높이로는 들어가는데 하나 남은 문제의 풀이가 안 들어가는 것이면 그 문제를 다음 페이지로 넘기고, 그 밖에는 넘친 만큼 한도를 낮춥니다. */
      nx = bc - lim <= EPS ? bc - 1 - px(s.paddingBottom) - px(s.borderBottomWidth) : inner - over - 0.5;
      rem = once(nx);
      if (rem) inner = nx;
      else {
        /* 더 줄여서는 못 나눕니다. 다음 페이지로 통째로 넘길 수 있으면 그렇게 하고(null), 그럴 수 없을 때만 조금 넘치는 대로 둡니다. */
        if (minFirst === 0) rem = once(good);
        break;
      }
      good = inner;
    }
    /* 몇 번 다시 잘라도 남은 조각이 넘치면, 이 페이지에서는 나누지 않고 통째로 다음 페이지로 넘깁니다. */
    if (rem && minFirst > 0 && el.getBoundingClientRect().bottom - lim > 2) { undoTo(mark); return null; }
    /* 빈 페이지라서 꼭 나눠야 하는데, 한도를 낮추다 보니 제목이나 표 머리줄만 남는 일이 있습니다(한 줄이 페이지보다 큰 표).
       그러면 다음 페이지에서도 똑같이 되어 끝없이 빈 페이지가 생기므로, 조금 넘치더라도 처음 자른 대로 둡니다. */
    if (rem && minFirst === 0 && inner !== first && onlyHeads(el)) { undoTo(mark); rem = once(first); }
    return rem;
  }
  /* 한 페이지에 아직 안 푼 문제가 하나뿐이면, 그 문제의 풀이가 펼쳐져도 페이지 안에 들어가야 합니다(답을 눌렀을 때 넘치지 않게).
     그런 문제를 잠깐 펼쳐서 잰 아래쪽 끝을 돌려줍니다. 안 푼 문제가 여러 개인 페이지는 첫 답을 누를 때 풀이 자리를 잡아 다시 나누므로(reserveQuiz)
     접은 높이로 꽉 채웁니다. */
  function lastQ(el) {
    if (!el.querySelectorAll) return null;
    if (is(el, '.qi')) return el;
    var q = el.querySelectorAll('.qi');
    return q.length ? q[q.length - 1] : null;
  }
  function bottomX(el) {
    var q = lastQ(el), b;
    if (!q || !P || P.cur.body.querySelector('.qi:not(.done)') !== q) return el.getBoundingClientRect().bottom;
    q.classList.add('pg-x');
    b = el.getBoundingClientRect().bottom;
    q.classList.remove('pg-x');
    return b;
  }
  /* 제목·표 머리줄 말고는 아무 내용도 남지 않았는가 */
  function onlyHeads(el) {
    var any = false, c, d;
    for (c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) { if (/\S/.test(c.data)) return false; continue; }
      if (c.nodeType !== 1) continue;
      d = cs(c).display;
      if (d === 'none' || d === 'table-column-group' || d === 'table-column') continue;
      any = true;
      if (isHead(c) || c.hasAttribute('data-pg-rep')) continue;
      if (!c.firstChild || !onlyHeads(c)) return false;
    }
    return any;
  }

  function cutRows(el, inner, minFirst) {
    var kids = [], c, i, d;
    for (c = el.firstElementChild; c; c = c.nextElementSibling) {
      var k = cs(c); d = k.display;
      if (d === 'none' || d === 'table-column-group' || d === 'table-column') continue;
      if (k.position === 'absolute' || k.position === 'fixed') return null;   /* 겹쳐 놓은 그림은 통째로 */
      kids.push({ el: c, r: vrect(c, d) });
    }
    if (!kids.length) return null;
    /* 화면에 놓인 모양대로 '줄'로 묶습니다(옆으로 나란한 것은 한 줄). */
    var rows = [], row = null;
    for (i = 0; i < kids.length; i++) {
      var r = kids[i].r, h = r.bottom - r.top;
      if (row) {
        var lap = Math.min(row.bottom, r.bottom) - Math.max(row.top, r.top);  /* 위아래로 겹치는 만큼 */
        if (lap > 1 && lap > 0.3 * Math.min(h, row.bottom - row.top)) {
          row.els.push(kids[i]);
          if (r.top < row.top) row.top = r.top;
          if (r.bottom > row.bottom) row.bottom = r.bottom;
          continue;
        }
        if (r.top < row.top - 1) return null;                                 /* 순서와 위치가 다른 배치 */
      }
      row = { els: [kids[i]], top: r.top, bottom: r.bottom };
      rows.push(row);
    }
    var x = -1;
    for (i = 0; i < rows.length; i++) if (rows[i].bottom > inner + EPS) { x = i; break; }
    if (x < 0) return null;
    var keep = x, sub = null, subOf = null, rw = rows[x], cand = null;
    var fig = inFigure(el);
    var headRow = function (q) {
      var hr = rows[q], all = true;
      for (var z = 0; z < hr.els.length; z++) if (!isHead(hr.els[z].el)) { all = false; break; }
      return all || (fig && isLabelRow(hr, rows[q + 1]));
    };
    /* must: 빈 페이지인데 첫 줄부터 넘칩니다. 다음 페이지로 미뤄도 똑같으니 여기서 어떻게든 나눠야 합니다. */
    var lead = 0;
    while (lead < x && headRow(lead)) lead++;
    var must = minFirst === 0 && lead === x;
    if (must || rw.top < inner - 24) {                                        /* 걸친 줄 안에서 더 나눌 수 있는지 */
      if (rw.els.length === 1) cand = rw.els[0];
      else {
        var over = 0;
        for (i = 0; i < rw.els.length; i++) if (rw.els[i].r.bottom > inner + EPS) { over++; cand = rw.els[i]; }
        if (over !== 1) cand = null;
      }
      if (cand && !isAtomic(cand.el) && (must || !preferWhole(cand.el, cand.r.bottom - cand.r.top, inner - cand.r.top))) {
        sub = cut(cand.el, inner, must ? 0 : P.minIn);
        if (sub) { subOf = cand.el; keep = x + 1; }
      }
    }
    if (!sub) {
      while (keep > 0 && headRow(keep - 1)) keep--;                           /* 제목·이름표만 남기고 끊지 않기 */
      if (keep === 0) {
        if (!must) return null;
        keep = x + 1;                                                         /* 넘치는 첫 줄은 그대로 두고 그 뒤를 넘깁니다 */
        if (keep >= rows.length) return null;
      } else if (minFirst > 0 && rows[keep - 1].bottom - rows[0].top < minFirst) return null;
      /* 그림에서 맨 끝 한두 줄만 넘어가게 되면, 바로 앞 묶음(이름표·구분선)부터 함께 넘겨 덩어리를 지킵니다. */
      if (fig && keep > 1 && keep < rows.length && rows[rows.length - 1].bottom - rows[keep].top < P.PH * 0.3) {
        for (i = keep - 1; i >= 1 && i >= keep - 4; i--) {
          var thin = rows[i].els.length === 1 && rows[i].bottom - rows[i].top <= 3;
          if (thin || isLabelRow(rows[i], rows[i + 1])) {
            var k2 = i;
            while (k2 > 0 && headRow(k2 - 1)) k2--;
            if (k2 > 0 && rows[k2 - 1].bottom - rows[0].top >= P.minIn) keep = k2;
            break;
          }
        }
      }
    }
    var shell = cloneShell(el), n, nx;
    n = keep < rows.length ? rows[keep].els[0].el : null;
    if (sub && rw.els.length === 1) n = subOf.nextSibling;
    while (n) { nx = n.nextSibling; shell.appendChild(n); n = nx; }
    if (sub) shell.insertBefore(sub, shell.firstChild);
    S.undo.push({ a: el, b: shell, mk: markCut(el) });
    if (el.tagName === 'TABLE') repeatHead(el, shell);
    return shell;
  }

  /* 잘린 덩어리의 앞 조각 표시. 맨 끝 자식의 아래 여백은 다음 내용과의 간격이었는데, 이제 페이지 끝에 남는 빈자리일 뿐이라 CSS에서 없앱니다. */
  function markCut(el) {
    if (el.hasAttribute('data-pg-cut')) return false;
    el.setAttribute('data-pg-cut', '');
    return true;
  }
  /* 표가 다음 페이지로 이어질 때 머리줄을 다시 보여 줍니다. */
  function repeatHead(tbl, shell) {
    for (var c = tbl.firstElementChild; c; c = c.nextElementSibling) {
      if ((c.tagName === 'THEAD' || c.tagName === 'COLGROUP') && cs(c).display !== 'none') {
        var k = c.cloneNode(true);
        k.setAttribute('data-pg-rep', '');
        shell.insertBefore(k, shell.firstChild);
        S.undo.push({ rm: k });
      }
    }
  }

  function startBefore(R, n, el) {
    while (!n.previousSibling && n.parentNode !== el) n = n.parentNode;
    R.setStartBefore(n);
  }
  /* 이모지처럼 두 칸으로 저장되는 글자는 그 가운데에서 끊지 않습니다. */
  function snap(T, i) {
    if (i > 0) {
      var c = T.data.charCodeAt(i), p = T.data.charCodeAt(i - 1);
      if (c >= 0xDC00 && c <= 0xDFFF && p >= 0xD800 && p <= 0xDBFF) return i - 1;
    }
    return i;
  }

  function cutInline(el, inner, minFirst, s) {
    var lh = lineH(s), er = el.getBoundingClientRect();
    var ctop = er.top + px(s.paddingTop) + px(s.borderTopWidth);
    var cbot = er.bottom - px(s.paddingBottom) - px(s.borderBottomWidth);
    var items = [];
    collectInline(el, items);
    var i, it, r, ci = -1;
    /* 글줄 상자는 글자 상자보다 위아래로 조금 더 큽니다(줄 간격의 절반씩). 그만큼을 더해서 넘치는지 봅니다. */
    var lead = function (q) { return Math.max(0, (lh - (q.bottom - q.top)) / 2) + 0.5; };
    var below = function (q) { return q.bottom + lead(q) > inner + EPS; };
    var lead0 = 0.5;
    for (i = 0; i < items.length; i++) {
      if (!items[i].t) continue;
      var p1 = probe(items[i].t, 0, Math.min(items[i].t.length - 1, 40));
      if (p1) { lead0 = lead(p1.r); break; }
    }
    for (i = 0; i < items.length; i++) {
      it = items[i];
      if (it.br) continue;
      r = it.b ? it.b.getBoundingClientRect() : textRect(it.t);
      if (r && r.bottom + (it.b ? 0 : lead0) > inner + EPS) { it.r = r; ci = i; break; }
    }
    if (ci < 0) return null;
    it = items[ci];
    var T = null, k = -1, ti = ci;
    if (it.t) {
      T = it.t;
      k = firstWhere(T, 0, T.length - 1, below);
      if (k < 0) {                                     /* 어림값 차이: 이 조각은 다 들어가므로 다음 조각 앞에서 끊습니다 */
        for (i = ci + 1; i < items.length && items[i].br; i++) {}
        if (i >= items.length) return null;
        it = items[i]; ti = i;
        if (it.t) { T = it.t; var p2 = probe(T, 0, T.length - 1); if (!p2) return null; k = p2.i; }
        else it.r = it.b.getBoundingClientRect();
      }
    }
    var pos = null, top = 0, sub = null;
    if (it.b) {
      var must = minFirst === 0 && it.r.top - ctop < lh * 0.5;
      var whole = it.b.parentNode !== el || isAtomic(it.b) || (!must && preferWhole(it.b, it.r.bottom - it.r.top, inner - it.r.top));
      if (!whole && (must || it.r.top < inner - 24)) sub = cut(it.b, inner, must ? 0 : P.minIn);
      if (sub) { pos = { after: it.b }; top = inner; }
      else { pos = { before: it.b }; top = it.r.top; }
    } else {
      top = charRect(T, k).top;
      var onLine = function (q) { return (q.top + q.bottom) / 2 >= top - 0.5; };
      var j = firstWhere(T, 0, k, onLine);
      if (j < 0) j = k;
      var f0 = probe(T, 0, j);
      while (f0 && f0.i === j && ti > 0) {             /* 이 줄이 앞 조각에서 시작했는지 거슬러 올라가기 */
        j = 0;
        var pv = items[ti - 1];
        if (!pv.t) break;
        var lr = lastShown(pv.t);
        if (!lr || !onLine(lr)) break;
        T = pv.t; ti--;
        j = firstWhere(T, 0, T.length - 1, onLine);
        if (j < 0) { j = 0; break; }
        f0 = probe(T, 0, j);
      }
      if (f0 && f0.i === j) j = 0;
      pos = { node: T, off: j };
      var hard = j === 0 && (ti === 0 || !items[ti - 1].t);
      if (!hard) {                                     /* 문장 중간보다는 가까운 줄바꿈(<br>) 뒤에서 끊기 */
        for (i = ti; i > 0; i--) {
          var b4 = items[i - 1];
          if (b4.b) break;
          if (!b4.br) continue;
          var nx = items[i], nr = null;
          if (nx.br) break;
          if (nx.t) { var p0 = probe(nx.t, 0, nx.t.length - 1); nr = p0 ? p0.r : null; }
          else nr = nx.b.getBoundingClientRect();
          if (nr && top - nr.top <= 2.3 * lh + 0.5 && nr.top - ctop >= lh * 0.9) {
            pos = nx.t ? { node: nx.t, off: 0 } : { before: nx.b };
            top = nr.top;
          }
          break;
        }
      }
    }
    var first = top - ctop, rest = cbot - top;
    if (first < lh * 0.5 && !sub) return null;
    if (minFirst > 0 && !sub) {
      if (cbot - ctop < 4.5 * lh) return null;        /* 네 줄 이하의 짧은 글은 나누지 않음 */
      if (first < 1.7 * lh || rest < 1.7 * lh) return null;
    }
    var R = doc.createRange();
    if (pos.after) R.setStartAfter(pos.after);
    else if (pos.before) startBefore(R, pos.before, el);
    else if (pos.off === 0) startBefore(R, pos.node, el);
    else R.setStart(pos.node, snap(pos.node, pos.off));
    if (R.startContainer === el && R.startOffset === 0) return null;
    R.setEnd(el, el.childNodes.length);
    var a = R.startContainer, depth = 0, t1 = a.nodeType === 3 ? a : null;
    for (; a && a !== el; a = a.parentNode) if (a.nodeType === 1) depth++;
    var frag = R.extractContents();
    var shell = cloneShell(el);
    shell.appendChild(frag);
    var pairs = [], o = el.lastChild, c = shell.firstChild;
    for (i = 0; i < depth && o && c && o.nodeType === 1 && c.nodeType === 1; i++) {
      if (c.id) c.removeAttribute('id');
      pairs.push([o, c]); o = o.lastChild; c = c.firstChild;
    }
    var u = { a: el, b: shell, pairs: pairs };
    if (t1 && o === t1 && c && c.nodeType === 3) { u.t1 = t1; u.t2 = c; }
    if (sub) shell.insertBefore(sub, shell.firstChild);
    u.mk = markCut(el);
    S.undo.push(u);
    return shell;
  }

  /* ───────────── 페이지 채우기 ───────────── */
  function titleFor(it) {
    if (it.kind === 'sec' && it.sec && it.sec.__pgTitle) return (it.sec.__pgTitle.k ? it.sec.__pgTitle.k + ' · ' : '') + it.sec.__pgTitle.t;
    return it.kind === 'review' ? '복습' : it.kind === 'end' ? '' : S.lesson;
  }
  /* 문제는 풀이를 접은 높이로 재서 한 페이지에 되도록 많이 넣습니다. 학생이 어떤 페이지에서 문제를 풀기 시작하면(S.rsv)
     그 페이지만 풀이를 펼친 높이로 다시 나눕니다(reserveQuiz). 채우는 동안 pg-m이 붙은 페이지에서는 풀이가 펼쳐진 것으로 잽니다. */
  function newLeaf() {
    if (S.leaves.length >= 1500) throw new Error('too many pages: ' + S.leaves.length);
    var prev = S.leaves[S.leaves.length - 1];
    if (prev) prev.leaf.classList.remove('pg-m');
    var leaf = mk('div', S.rsv[S.leaves.length] ? 'pg-leaf pg-m' : 'pg-leaf'), page = mk('div', 'pg-page'), body = mk('div', 'pg-body'), more = mk('div', 'pg-more');
    more.innerHTML = IC_DOWN;
    page.appendChild(body); leaf.appendChild(page); leaf.appendChild(more);
    leaf.__pgn = S.leaves.length;
    if (canInert) leaf.inert = true; else leaf.setAttribute('aria-hidden', 'true');
    S.stage.insertBefore(leaf, S.fx);
    var it = { leaf: leaf, page: page, body: body, sec: P.sec, kind: P.kind, ids: null, title: '' };
    it.title = titleFor(it);
    page.addEventListener('scroll', function () { moreState(it); }, { passive: true });
    S.leaves.push(it);
    return it;
  }
  function nextPage() {
    P.cur = newLeaf(); P.top = P.cur.body; P.placed = []; P.solid = 0;
  }
  /* 흐름 중간의 페이지 바꿈: 열려 있던 section 껍데기를 새 페이지에 이어 줍니다. */
  function breakPage() {
    var old = P.top, sec = P.sec;
    P.cur = newLeaf(); P.placed = []; P.solid = 0;
    if (sec) {
      if (!old.firstElementChild) { P.cur.body.appendChild(old); P.top = old; }
      else {
        var sh = cloneShell(old);
        S.undo.push({ a: old, b: sh });
        P.cur.body.appendChild(sh);
        P.top = sh;
      }
    } else P.top = P.cur.body;
  }

  /* 넓은 화면(601px 이상)에서 쓰는 열 맞춤(.fx-cols·.fx-cardrows)은 폭이 넘치면 풀어야 합니다.
     교재의 스크립트가 하는 일이지만, 높이를 재기 전에 끝나 있어야 하므로 같은 기준으로 여기서 먼저 해 둡니다. */
  function fxFit(el) {
    var list = [], q = el.querySelectorAll('.fx-cols,.fx-cardrows'), i;
    if (is(el, '.fx-cols,.fx-cardrows')) list.push(el);
    for (i = 0; i < q.length; i++) list.push(q[i]);
    for (i = 0; i < list.length; i++) list[i].classList.remove('fx-off');
    for (i = 0; i < list.length; i++) if (list[i].scrollWidth > list[i].clientWidth + 1) list[i].classList.add('fx-off');
  }
  /* 문제의 선지를 한 줄에 몇 개 놓을지 정합니다. 네 개가 모두 한 줄에 들어가면 한 줄에 4개.
     아니면 2개씩 놓았을 때(선지마다 두 줄까지)와 1개씩 놓았을 때 가운데 높이가 낮은 쪽을 고릅니다. 문장처럼 긴 선지는 1개씩 놓입니다.
     글자 폭을 직접 재서 정하므로 화면 폭과 글자 크기가 달라지면 결과도 달라집니다(되돌릴 때 표시를 지움). */
  function quizFit(el) {
    if (!el.querySelectorAll) return;
    var list = el.querySelectorAll('.qg:not([data-pg-q])'), i, j;
    for (i = 0; i < list.length; i++) {
      var g = list[i], bs = g.children, n = bs.length, cols = 1, b, st, r, ok, h2, lh;
      if (n === 3 || n === 4) {                                   /* 모두 한 줄에 */
        g.setAttribute('data-pg-qm', '');
        g.setAttribute('data-pg-q', String(n));
        ok = true;
        for (j = 0; j < n && ok; j++) {
          b = bs[j]; st = cs(b); r = rng();
          r.selectNodeContents(b);
          /* 칸의 폭은 반올림하지 않은 값으로 잽니다(같은 글자의 선지가 문제마다 다르게 놓이지 않게). */
          if (r.getBoundingClientRect().width > b.getBoundingClientRect().width - px(st.paddingLeft) - px(st.paddingRight) - px(st.borderLeftWidth) - px(st.borderRightWidth) + 0.5) ok = false;
        }
        g.removeAttribute('data-pg-qm');
        if (ok) cols = n;
      }
      if (cols === 1 && n >= 2 && n % 2 === 0) {                  /* 2개씩: 모든 선지가 반 폭에서 한 줄에 들어갈 때만. 긴 문장 선지는 한 줄에 하나씩 */
        g.setAttribute('data-pg-qm', '');
        g.setAttribute('data-pg-q', '2');
        ok = true;
        for (j = 0; j < n && ok; j++) {
          b = bs[j]; st = cs(b); r = rng();
          r.selectNodeContents(b);
          if (r.getBoundingClientRect().width > b.getBoundingClientRect().width - px(st.paddingLeft) - px(st.paddingRight) - px(st.borderLeftWidth) - px(st.borderRightWidth) + 0.5) ok = false;
        }
        g.removeAttribute('data-pg-qm');
        if (ok) cols = 2;
      }
      g.setAttribute('data-pg-q', String(cols));
      S.qfit.push(g);
    }
  }
  function place(el) {
    var guard = 0;
    while (el && guard++ < 600) {
      if (!S.lsnap[P.cur.leaf.__pgn]) snapLeaf(el);
      P.top.appendChild(el);
      tlFit(el, S.qfit);
      tableFit(el, S.qfit);
      phoneFit(el, S.pf);
      if (P.wide) fxFit(el);
      quizFit(el);
      var lim = P.LIMIT, r = el.getBoundingClientRect(), rem = null;
      /* 접은 채로는 들어가도, 이 페이지에 하나뿐인 문제의 풀이까지는 안 들어가면(needX) 다음 페이지로 넘깁니다. */
      var needX = r.bottom <= lim + EPS && bottomX(el) > lim + EPS;
      if (needX) {
        rem = cut(el, lim, 0, r.bottom - 1);
        if (rem) { P.placed.push({ el: el, head: false }); P.solid++; breakPage(); el = rem; continue; }
      }
      if (r.bottom <= lim + EPS && (!needX || P.solid === 0)) {
        if (needX) {                                   /* 빈 페이지에 문제 하나: 풀이까지 들어가도록 9할까지 줄여 봅니다 */
          var xq = lastQ(el);
          xq.classList.add('pg-x'); shrink(el, lim - r.top, 0.9); xq.classList.remove('pg-x');
        }
        var hd = isHead(el);
        P.placed.push({ el: el, head: hd });
        if (!hd) P.solid++;
        return;
      }
      var h = r.bottom - r.top, room = lim - r.top, fit = canFit(el, h), ms = minScaleOf(el);
      if (fit && room >= h * (P.solid > 0 ? 0.93 : ms) && shrink(el, room, ms)) {
        P.placed.push({ el: el, head: false }); P.solid++;
        return;
      }
      if (P.solid > 0) {
        var whole = needX || isAtomic(el) || preferWhole(el, h, room) || (fit && room <= P.PH * 0.62);
        /* 바로 뒤가 새 페이지에서 시작하면, 다음 페이지에는 이 덩어리(의 끝 조각)만 놓입니다. 그 높이가 적어도 want는 되게 합니다. */
        var want = forcedNext() ? P.PH * TAIL_MIN : 0;
        if (!whole) {
          var mk0 = S.undo.length;
          rem = cut(el, lim, P.minTop);
          if (rem && want) rem = growTail(el, rem, mk0, lim, r.top, want);   /* 끝 조각이 작으면 더 앞에서 나눔(못 하면 통째로 넘김) */
        }
        if (rem) { P.placed.push({ el: el, head: false }); P.solid++; breakPage(); el = rem; continue; }
        /* 통째로 다음 페이지로. 바로 위의 제목도 함께 데려갑니다.
           덩어리가 작아 다음 페이지에 혼자 남게 되면(want) 바로 앞 덩어리도 함께 넘깁니다(이 페이지에는 적어도 minTop을 남김). */
        P.top.removeChild(el);
        var carry = [], q, need = want - h, top0 = P.placed.length ? P.placed[0].el.getBoundingClientRect().top : 0, qr;
        while (P.placed.length) {
          q = P.placed[P.placed.length - 1];
          if (q.el.parentNode !== P.top) break;
          if (!q.head) {
            if (need <= 0 || P.placed.length < 2 || q.el.hasAttribute('data-pg-cont') || q.el.hasAttribute('data-pg-s')) break;
            qr = q.el.getBoundingClientRect();
            if (qr.top - top0 < P.minTop) break;
            need -= qr.bottom - qr.top;
            P.solid--;
          }
          carry.unshift(P.placed.pop());
        }
        /* 바로 앞 덩어리를 통째로 넘길 수 없으면(이 페이지의 유일한 덩어리이거나 너무 큼) 그 덩어리의 끝부분을 잘라 함께 넘깁니다
           (예: 「오늘 정리」 카드 다음의 짧은 참고 상자가 「정답」 앞에서 혼자 한 페이지가 되는 것). */
        var part = null;
        q = P.placed[P.placed.length - 1];
        if (need > 0 && q && !q.head && q.el.parentNode === P.top && !isAtomic(q.el) && !q.el.hasAttribute('data-pg-s')) {
          qr = q.el.getBoundingClientRect();
          part = cut(q.el, qr.bottom - need, P.minTop);
        }
        for (var i = 0; i < carry.length; i++) P.top.removeChild(carry[i].el);
        breakPage();
        if (part) { P.top.appendChild(part); P.placed.push({ el: part, head: false }); P.solid++; }
        for (i = 0; i < carry.length; i++) { P.top.appendChild(carry[i].el); P.placed.push(carry[i]); if (!carry[i].head) P.solid++; }
        continue;
      }
      /* 빈 페이지(또는 제목만 있는 페이지)인데도 넘칩니다: 여기서 나누거나, 못 나누면 그대로 둡니다(그 페이지만 위아래로 밀어 봄). */
      var mk1 = S.undo.length;
      rem = cut(el, lim, 0);
      if (rem && forcedNext()) rem = growTail(el, rem, mk1, lim, r.top, P.PH * TAIL_MIN) || cut(el, lim, 0);   /* 위와 같음. 못 키우면 처음처럼 나눔 */
      /* 나누고도 남은 조각이 넘치면 살짝 줄여서 맞춥니다(그림은 8할, 표는 9할까지. 표가 9할로도 안 들어가면 그때만 8할까지). */
      var r2 = el.getBoundingClientRect();
      if (r2.bottom > lim + EPS) {
        if (is(el, SEL_FIT)) { if (!shrink(el, lim - r2.top, ms)) shrink(el, lim - r2.top); }
        else {
          /* 그 밖의 나눌 수 없는 덩어리(작은 화면의 퀴즈 한 문제 등)는 9할까지 줄여서 넣습니다.
             풀이 자리를 잡는 페이지(pg-m)에서 풀이까지는 못 넣으면, 접은 모습에라도 맞춥니다(풀이는 답을 누른 뒤 그 페이지를 밀어서 봄). */
          var lf = P.cur.leaf, room2 = lim - r2.top, rs = lf.classList.contains('pg-m');
          if (!shrink(el, room2, 0.9) && rs) {
            lf.classList.remove('pg-m');
            if (el.getBoundingClientRect().bottom > lim + EPS) shrink(el, room2, 0.9);
            lf.classList.add('pg-m');
          }
        }
      }
      P.placed.push({ el: el, head: false }); P.solid++;
      if (rem) { breakPage(); el = rem; continue; }
      return;
    }
  }

  function textOf(el) {
    if (!el) return '';
    var c = el.cloneNode(true), junk = c.querySelectorAll('.gt-tip,script,style'), i;
    for (i = 0; i < junk.length; i++) junk[i].parentNode.removeChild(junk[i]);
    return (c.textContent || '').replace(/\s+/g, ' ').replace(/^\s+|\s+$/g, '');
  }

  /* 나누기 준비: 첫 페이지를 만들고 종이 크기를 재고, 할 일을 순서대로 적어 둡니다.
     할 일 종류 k — 0: 글자 조각, 1: main 바로 아래 덩어리, 2: section 시작, 3: section 안의 덩어리, 4: section 끝 */
  function setupPagination() {
    var stage = S.stage, i, n, c, kids, bi = 0, tasks = [], nodes = S.orig;
    S.leaves = []; S.undo = []; S.marks = [{ el: null, k: '', t: '표지' }]; S.secs = []; S.blocks = []; S.done = false; S.qfit = [];
    S.rsv = {}; S.lsnap = []; S.pf = [];
    P = { sec: null, kind: 'title', seenSec: false, afterSec: false, first: null, last: -1, ti: 0 };
    var cur = newLeaf();
    var pr = cur.page.getBoundingClientRect(), bs = cs(cur.body);
    var padT = px(bs.paddingTop), padB = px(bs.paddingBottom);
    var PH = cur.page.clientHeight - padT - padB;
    P.cur = cur; P.top = cur.body; P.placed = []; P.solid = 0;
    P.PH = PH; P.LIMIT = pr.top + padT + PH;
    P.small = PH * 0.36; P.blank = PH * 0.5;
    P.minTop = Math.max(84, PH * 0.17); P.minIn = Math.max(56, PH * 0.12);
    S.sizeW = stage.clientWidth; S.sizeH = stage.clientHeight;
    P.wide = (window.innerWidth || root.clientWidth) >= 601;
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      if (n.nodeType !== 1) { tasks.push({ k: 0, n: n }); continue; }
      if (n.tagName !== 'SECTION') { S.blocks[bi] = n; n.__pgi = bi++; tasks.push({ k: 1, n: n }); continue; }
      kids = [];
      for (c = n.firstChild; c; c = c.nextSibling) {
        kids.push(c);
        if (c.nodeType !== 1) continue;
        S.blocks[bi] = c; c.__pgi = bi++;                           /* 자리 기억용 번호 */
        /* 표 바로 위의 범례는 표와 같은 페이지에 */
        if (is(c, '.klegend')) c.__pgHead = !!(c.nextElementSibling && is(c.nextElementSibling, '.tbl-wrap,table'));
      }
      n.__pgKids = kids;
      tasks.push({ k: 2, n: n });
      for (c = 0; c < kids.length; c++) tasks.push({ k: 3, n: kids[c] });
      tasks.push({ k: 4, n: n });
    }
    P.tasks = tasks;
    S.pk = { tasks: tasks, PH: P.PH, LIMIT: P.LIMIT, small: P.small, blank: P.blank, minTop: P.minTop, minIn: P.minIn, wide: P.wide };
  }

  function runTask(t) {
    var n = t.n, k, kids, room;
    if (t.k === 0) { P.cur.body.appendChild(n); return; }
    if (t.k === 3) {
      if (n.nodeType !== 1) { P.top.appendChild(n); return; }
      if (!P.first) { P.first = n; S.marks[S.marks.length - 1].el = n; }
      if (P.solid > 0 && n.hasAttribute('data-pg-break')) breakPage();
      place(n); P.last = n.__pgi;
      return;
    }
    if (t.k === 4) { P.sec = null; P.top = P.cur.body; P.afterSec = true; return; }
    if (t.k === 2) {
      P.seenSec = true;
      kids = n.__pgKids;
      for (k = 0; k < kids.length; k++) if (kids[k].parentNode === n) n.removeChild(kids[k]);
      S.secs.push(n);
      n.__pgTitle = secInfo(n, kids);
      /* 큰 갈래(오늘 정리·부록·정답)는 새 페이지에서, 나머지는 자리가 넉넉하면 앞 내용에 이어서 시작합니다. */
      var major = (!!n.id && /^(summary|appendix|solutions)$/.test(n.id)) || n.hasAttribute('data-pg-break') || P.kind !== 'sec';
      P.sec = n; P.kind = 'sec';
      if (P.placed.length) {
        room = P.LIMIT - P.placed[P.placed.length - 1].el.getBoundingClientRect().bottom;
        if (major || room < P.PH * 0.42) nextPage();
      } else { P.cur.sec = n; P.cur.kind = 'sec'; P.cur.title = titleFor(P.cur); }
      P.cur.body.appendChild(n); P.top = n; P.first = null;
      S.marks.push({ el: null, k: n.__pgTitle.k, t: n.__pgTitle.t });
      return;
    }
    var brk = n.hasAttribute('data-pg-break');
    if (!P.seenSec && is(n, '.sub-head')) {                         /* 지난 과 복습 퀴즈 */
      brk = true; P.kind = 'review';
      S.marks.push({ el: n, k: '복습', t: textOf(n.querySelector('.sub-title')) || '복습 퀴즈' });
    } else if (P.afterSec) {
      brk = true; P.kind = 'end'; P.afterSec = false;
      S.marks.push({ el: n, k: '', t: '학습 완료 · 다음 과' });
    }
    if (brk && P.placed.length) nextPage();
    else if (brk) { P.cur.kind = P.kind; P.cur.title = titleFor(P.cur); }
    place(n); P.last = n.__pgi;
  }

  /* ───────────── 어떤 페이지부터 다시 나누기 ─────────────
     페이지마다, 그 페이지에 첫 덩어리를 놓으려던 때의 상태를 적어 둡니다(snapLeaf). 과의 내용이 바뀌어(문제의 풀이가 펼쳐짐)
     p번째 페이지부터 다시 나눠야 하면 그때로 되돌린 뒤(rewindLeaf) 거기서부터 이어서 나눕니다. 앞쪽 페이지는 건드리지 않고,
     p번째 페이지는 전과 같은 덩어리로 시작합니다. */
  function snapLeaf(el) {
    var c = P.cur, m = S.marks.length;
    S.lsnap[c.leaf.__pgn] = { el: el, undo: S.undo.length, marks: m, mel: m ? S.marks[m - 1].el : null, secs: S.secs.length, ti: P.ti,
      top: P.top, placed: P.placed.slice(0), solid: P.solid, sec: P.sec, kind: P.kind, seenSec: P.seenSec, afterSec: P.afterSec,
      first: P.first, last: P.last, csec: c.sec, ckind: c.kind, ctitle: c.title };
  }
  function resetLeaf(it) {
    it.ids = null;
    if (it.tall) { it.tall = false; it.page.classList.remove('pg-tall'); it.page.scrollTop = 0; }
    if (it.more) { it.more = false; it.leaf.classList.remove('pg-more-on'); }
    if (S.rsv[it.leaf.__pgn]) it.leaf.classList.add('pg-m'); else it.leaf.classList.remove('pg-m');
  }
  function rewindLeaf(p) {
    var sn = S.lsnap[p], k = S.pk, tasks = k.tasks, it = S.leaves[p], i, j, tk, n, kids, lf;
    bgStop();
    undoTo(sn.undo);
    /* 그 뒤의 할 일들이 놓은 덩어리를 모두 떼어 둡니다. 뒤에서 시작하는 section은 원래대로 묶어서 떼어 둡니다(다시 나눌 때 처음부터 풀어 놓음). */
    for (i = sn.ti; i < tasks.length; i++) {
      tk = tasks[i]; n = tk.n;
      if (tk.k === 2) {
        kids = n.__pgKids;
        for (j = 0; j < kids.length; j++) n.appendChild(kids[j]);
        if (n.parentNode) n.parentNode.removeChild(n);
        while (i + 1 < tasks.length && tasks[i + 1].k === 3) i++;
        if (i + 1 < tasks.length && tasks[i + 1].k === 4) i++;
      } else if (tk.k !== 4 && n.parentNode) n.parentNode.removeChild(n);
    }
    while (S.leaves.length > p + 1) { lf = S.leaves.pop(); if (lf.leaf.parentNode) lf.leaf.parentNode.removeChild(lf.leaf); }
    S.lsnap.length = p + 1;
    S.marks.length = sn.marks;
    if (sn.marks) S.marks[sn.marks - 1].el = sn.mel;
    S.secs.length = sn.secs;
    P = { tasks: tasks, PH: k.PH, LIMIT: k.LIMIT, small: k.small, blank: k.blank, minTop: k.minTop, minIn: k.minIn, wide: k.wide,
      cur: it, top: sn.top, placed: sn.placed.slice(0), solid: sn.solid, sec: sn.sec, kind: sn.kind, seenSec: sn.seenSec, afterSec: sn.afterSec,
      first: sn.first, last: sn.last, ti: sn.ti };
    it.sec = sn.csec; it.kind = sn.ckind; it.title = sn.ctitle;
    resetLeaf(it);
    S.done = false;
    /* 그 페이지의 첫 덩어리부터 다시 놓고, 하던 할 일을 마무리합니다(runTask의 끝과 같음). */
    place(sn.el);
    n = tasks[sn.ti - 1] ? tasks[sn.ti - 1].n : null;
    if (n && n.nodeType === 1 && n.__pgi != null) P.last = n.__pgi;
  }
  /* 학생이 p번째 페이지에서 문제(qi)를 풀었습니다. 이 페이지의 문제들이 모두 풀이를 펼쳐도 들어가도록 이 페이지부터 다시 나눕니다.
     풀이 자리가 모자라는 만큼 뒤 문제가 다음 페이지로 넘어갑니다. 다시 나눴으면 true. */
  function reserveQuiz(p, qi) {
    var it = S.leaves[p];
    if (!it || !S.lsnap || !S.lsnap[p] || S.rsv[p] || !it.body.contains(qi)) return false;
    it.leaf.classList.add('pg-m');
    var lim = it.page.clientHeight - px(cs(it.body).paddingBottom), pr = it.page.getBoundingClientRect();
    var over = overOf(it) > EPS, stay = qi.getBoundingClientRect().bottom - pr.top + it.page.scrollTop <= lim + EPS;
    it.leaf.classList.remove('pg-m');
    if (!over) { S.rsv[p] = 1; return false; }           /* 풀이를 다 펼쳐도 이 페이지에 들어갑니다 */
    if (!stay) return false;                              /* 방금 푼 문제까지 넘어가게 되면 그대로 두고, 이 페이지만 위아래로 밀어 봅니다 */
    try {
      finishTurn();
      S.rsv[p] = 1;
      rewindLeaf(p);
      runUntil(function () { return avail() > p; });
      var at = leafIndex(qi);
      show(at >= 0 && at < avail() ? at : p, true);
      bgStart();
    } catch (err) { fail(err); }
    return true;
  }

  /* stop()이 참이 될 때까지(없으면 끝까지) 나눕니다. 다 나눴으면 true. */
  function runUntil(stop) {
    if (S.done || !P) return true;
    while (P.ti < P.tasks.length) {
      if (stop && stop()) return false;
      runTask(P.tasks[P.ti++]);
    }
    var last = S.leaves[S.leaves.length - 1];
    last.leaf.classList.remove('pg-m');
    if (S.leaves.length > 1 && !last.body.firstElementChild) {      /* 빈 마지막 페이지 지우기 */
      while (last.body.firstChild) S.leaves[S.leaves.length - 2].body.appendChild(last.body.firstChild);
      S.stage.removeChild(last.leaf); S.leaves.pop();
    }
    S.done = true; P = null;
    return true;
  }
  /* 다 채워서 보여 줄 수 있는 페이지 수(나누는 중에는 마지막 한 장이 아직 채우는 중) */
  function avail() { return S.done ? S.leaves.length : Math.max(0, S.leaves.length - 1); }
  /* p번째 페이지까지는 지금 바로 만들어 둡니다. */
  function ensure(p) {
    if (S.done || p < avail()) return;
    runUntil(function () { return avail() > p; });
  }

  /* 나머지 페이지는 화면이 한가할 때 조금씩 나눕니다(첫 페이지를 빨리 보여 주기 위해). */
  var bgT = 0;
  function bgStop() { if (bgT) { clearTimeout(bgT); bgT = 0; } }
  function bgStart() {
    bgStop();
    if (S.on && !S.done) bgT = setTimeout(bgTick, 40);
  }
  function bgTick() {
    bgT = 0;
    if (!S.on || S.done || !P) return;
    if (T.on || (G && G.lock === 1)) { bgT = setTimeout(bgTick, 120); return; }   /* 넘기는 동안은 쉽니다 */
    var t0 = now(), n0 = avail();
    try { runUntil(function () { return now() - t0 > 12; }); }
    catch (err) { fail(err); return; }
    if (S.done || avail() !== n0) { if (S.ready && !T.on) show(S.cur, true); }
    if (S.done && S.ready) ping();                   /* 마지막 페이지에 서 있었다면 읽은 비율이 1이 됩니다 */
    if (!S.done) bgT = setTimeout(bgTick, 16);
  }
  function fail(err) {
    if (window.console && console.error) console.error('[pager]', err);
    note('fail', err);
    S.failed = true; S.on = true;
    exitPage();
    try { toast('페이지 보기를 열지 못해 스크롤로 보여 드려요', 4200); } catch (e) {}
  }

  function secInfo(sec, kids) {
    var k = '', t = '', i, c, q;
    for (i = 0; i < kids.length && !t; i++) {
      c = kids[i];
      if (c.nodeType !== 1) continue;
      if (is(c, '.sh')) { k = textOf(c.querySelector('.sl')); t = textOf(c.querySelector('h2')) || textOf(c); }
      else if (is(c, 'h1,h2,h3')) t = textOf(c);
      else { q = c.querySelector('.sum-title,.sol-title,h2,h3'); if (q) t = textOf(q); }
      break;
    }
    if (!t) t = sec.id === 'summary' ? '오늘 정리' : sec.id === 'solutions' ? '정답' : sec.id === 'appendix' ? '부록' : '';
    return { k: k, t: t };
  }

  /* 페이지 안에 다 안 들어가는 덩어리가 있으면 그 페이지만 위아래로 밀 수 있게 */
  /* 마지막 덩어리의 아래쪽 끝이 종이 아래 여백을 얼마나 넘는지(끝에 붙은 바깥 여백은 세지 않음) */
  function overOf(it) {
    var last = it.body.lastElementChild;
    if (last && last.tagName === 'SECTION' && last.lastElementChild) last = last.lastElementChild;
    if (!last) return 0;
    var pr = it.page.getBoundingClientRect();
    return last.getBoundingClientRect().bottom - pr.top + it.page.scrollTop - (it.page.clientHeight - px(cs(it.body).paddingBottom));
  }
  function tallState(it) {
    var tall = overOf(it) > 3;
    if (tall !== !!it.tall) {
      it.tall = tall;
      if (tall) it.page.classList.add('pg-tall'); else { it.page.classList.remove('pg-tall'); it.page.scrollTop = 0; }
    }
    moreState(it);
  }
  function moreState(it) {
    var on = !!it.tall && it.page.scrollTop + it.page.clientHeight < it.page.scrollHeight - 6;
    if (on !== !!it.more) { it.more = on; if (on) it.leaf.classList.add('pg-more-on'); else it.leaf.classList.remove('pg-more-on'); }
  }

  /* ───────────── 되돌리기 ───────────── */
  /* 나눈 기록을 뒤에서부터 mark까지 되돌립니다(나눈 조각을 원래 덩어리에 다시 붙임). */
  function undoTo(mark) {
    var j, u, a, b;
    while (S.undo.length > mark) {
      u = S.undo.pop();
      if (u.rm) { if (u.rm.parentNode) u.rm.parentNode.removeChild(u.rm); continue; }
      if (u.css) { unshrink(u.css, u.old); continue; }
      a = u.a; b = u.b;
      if (u.mk) a.removeAttribute('data-pg-cut');
      while (b.firstChild) a.appendChild(b.firstChild);
      if (b.parentNode) b.parentNode.removeChild(b);
      if (u.pairs) {
        for (j = 0; j < u.pairs.length; j++) {
          var o = u.pairs[j][0], c = u.pairs[j][1];
          while (c.firstChild) o.appendChild(c.firstChild);
          if (c.parentNode) c.parentNode.removeChild(c);
        }
      }
      if (u.t1 && u.t2 && u.t2.parentNode) { u.t1.appendData(u.t2.data); u.t2.parentNode.removeChild(u.t2); }
    }
  }
  function undoAll() {
    var i, j;
    undoTo(0);
    /* 맨 위 두 단계는 원래 순서 그대로 다시 놓아 확실히 맞춥니다. */
    for (i = 0; i < S.secs.length; i++) {
      var kids = S.secs[i].__pgKids;
      if (kids) for (j = 0; j < kids.length; j++) S.secs[i].appendChild(kids[j]);
    }
  }
  /* 모든 페이지를 걷어 내고 원래 덩어리들을 holder에 순서대로 모읍니다. */
  function gather(holder) {
    resetTips();
    undoAll();
    if (S.qfit) { for (var q = 0; q < S.qfit.length; q++) { S.qfit[q].removeAttribute('data-pg-q'); S.qfit[q].removeAttribute('data-pg-qm'); S.qfit[q].removeAttribute('data-tf'); if (S.qfit[q].tagName === 'TABLE') tlReset(S.qfit[q]); } S.qfit = []; }
    undoPF(S.pf);
    for (var i = 0; i < S.orig.length; i++) holder.appendChild(S.orig[i]);
    for (i = 0; i < S.leaves.length; i++) if (S.leaves[i].leaf.parentNode) S.leaves[i].leaf.parentNode.removeChild(S.leaves[i].leaf);
    S.leaves = [];
  }

  /* ───────────── 읽던 자리(앱의 '읽은 비율'과 서로 바꾸기) ─────────────
     앱은 읽던 자리를 '스크롤 위치 ÷ 스크롤할 수 있는 길이'로 저장합니다. 페이지 보기에서도 같은 뜻의 값을 쓰려고,
     페이지로 나누기 전에(스크롤 모양일 때) 덩어리마다 세로 위치를 재 둡니다. 덩어리 번호는 setupPagination과 같은 순서입니다. */
  function measureGeo() {
    var sy = window.pageYOffset || 0, geo = [], n, c, r;
    var bar = doc.querySelector('#lesson > .sx-bar');
    S.barH = bar ? bar.offsetHeight : 0;
    S.span = Math.max(1, root.scrollHeight - (window.innerHeight || root.clientHeight));
    for (n = S.main.firstChild; n; n = n.nextSibling) {
      if (n.nodeType !== 1) continue;
      if (n.tagName !== 'SECTION') { r = n.getBoundingClientRect(); geo.push({ top: r.top + sy, h: r.height, w: r.width }); continue; }
      for (c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType !== 1) continue;
        r = c.getBoundingClientRect(); geo.push({ top: r.top + sy, h: r.height, w: r.width });
      }
    }
    S.geo = geo;
  }
  /* 페이지 번호 → 읽은 비율(마지막 페이지는 1) */
  function ratioOfPage(p) {
    var n = S.leaves.length;
    if (S.done && n > 1 && p >= n - 1) return 1;
    var a = anchorOf(p), g = null, i;
    if (a && S.geo) for (i = a.i; i >= 0 && !g; i--) if (S.geo[i] && (S.geo[i].h || S.geo[i].w)) g = S.geo[i];
    if (!g) return 0;
    var y = g.top + (a.n > 1 && g === S.geo[a.i] ? g.h * a.o / a.n : 0) - S.barH - 16;
    return Math.max(0, Math.min(0.999, y / S.span));
  }
  /* 읽은 비율 → 자리(덩어리 번호와 그 안에서의 위치) */
  function anchorOfRatio(q) {
    if (!(q > 0) || !S.geo) return null;
    var y = q * S.span + S.barH + 16, i, k = -1, g;
    for (i = 0; i < S.geo.length; i++) { g = S.geo[i]; if ((g.h || g.w) && g.top <= y + 2) k = i; }
    if (k < 0) return null;
    g = S.geo[k];
    return { i: k, o: Math.floor(Math.max(0, Math.min(0.999, g.h > 0 ? (y - g.top) / g.h : 0)) * 1000), n: 1000 };
  }
  /* 페이지가 바뀌면 앱에 알립니다. 앱은 창의 scroll 신호를 받으면 읽은 비율(SodaPager.ratio)을 다시 읽어 저장하고 머리줄의 진행 선을 그립니다. */
  function ping() {
    try {
      var ev;
      if (typeof Event === 'function') ev = new Event('scroll'); else { ev = doc.createEvent('Event'); ev.initEvent('scroll', false, false); }
      window.dispatchEvent(ev);
    } catch (e) {}
  }
  /* 한 페이지에 놓인 맨 위 덩어리들의 번호 */
  function leafIds(it) {
    if (it.ids) return it.ids;
    var ids = [], b, e;
    for (b = it.body.firstElementChild; b; b = b.nextElementSibling) {
      if (b.tagName === 'SECTION') { for (e = b.firstElementChild; e; e = e.nextElementSibling) if (e.__pgi != null) ids.push(e.__pgi); }
      else if (b.__pgi != null) ids.push(b.__pgi);
    }
    if (S.done || it !== S.leaves[S.leaves.length - 1]) it.ids = ids;
    return ids;
  }
  function hasId(ids, v) { for (var i = 0; i < ids.length; i++) if (ids[i] === v) return true; return false; }
  /* 자리 = 그 페이지 맨 위 덩어리의 번호 + 그 덩어리가 여러 페이지에 걸칠 때 몇 번째 장인지 */
  function anchorOf(p) {
    var it = S.leaves[p];
    if (!it) return null;
    var ids = leafIds(it);
    if (!ids.length) return null;
    var i = ids[0], a = p, b = p, n = avail();
    while (a > 0 && hasId(leafIds(S.leaves[a - 1]), i)) a--;
    while (b < n - 1 && hasId(leafIds(S.leaves[b + 1]), i)) b++;
    return { i: i, o: p - a, n: b - a + 1 };
  }
  function pageOfAnchor(a) {
    if (!a) return 0;
    var n = avail(), p, first = -1, last = -1, best = 0, ids;
    for (p = 0; p < n; p++) {
      ids = leafIds(S.leaves[p]);
      if (!ids.length) continue;
      if (hasId(ids, a.i)) { if (first < 0) first = p; last = p; }
      else if (first >= 0) break;
      if (ids[0] <= a.i) best = p;                    /* 그 덩어리가 없으면 가장 가까운 앞 덩어리 */
    }
    if (first < 0) return best;
    var len = last - first + 1, k = a.n > 0 ? Math.floor(a.o / a.n * len) : 0;
    return first + Math.max(0, Math.min(len - 1, k));
  }
  /* 기억해 둔 자리가 들어 있는 페이지가 다 만들어졌는가 */
  function reached(a) {
    if (!a) return S.leaves.length >= 2;
    if (P.last <= a.i) return false;
    return !hasId(leafIds(S.leaves[S.leaves.length - 1]), a.i);
  }
  /* ───────────── 보여 주기 ───────────── */
  function show(p, quiet) {
    var n = avail(), i;
    if (n < 1) return;
    p = Math.max(0, Math.min(n - 1, p));
    var changed = p !== S.cur;
    if (changed) { S.focus = null; S.focusT = ''; }
    for (i = 0; i < S.leaves.length; i++) {
      var lf = S.leaves[i].leaf, st = lf.style;
      lf.classList.remove('pg-u'); lf.classList.remove('pg-l');
      if (st.transform) st.transform = '';
      if (S.leaves[i].page.style.transform) S.leaves[i].page.style.transform = '';
      if (i === p) lf.classList.add('pg-cur'); else lf.classList.remove('pg-cur');
      if ((i === p - 1 || i === p + 1) && i < n) lf.classList.add('pg-near'); else lf.classList.remove('pg-near');
      if (canInert) lf.inert = i !== p; else if (i === p) lf.removeAttribute('aria-hidden'); else lf.setAttribute('aria-hidden', 'true');
    }
    S.cur = p;
    if (changed || !quiet) {
      S.leaves[p].page.scrollTop = 0;
      closeTips();
      if (changed && S.stage) S.stage.classList.add('pg-notip');
    }
    tallState(S.leaves[p]);
    updateUI();
    if (changed || !quiet) ping();
  }
  /* 용어 풀이 말풍선은 그 낱말에 초점이 있는 동안 떠 있으므로, 초점을 풀어 닫습니다. */
  function closeTips() {
    var a = doc.activeElement;
    if (a && a !== doc.body && S.stage && S.stage.contains(a) && a.blur) a.blur();
  }
  /* 용어 풀이 말풍선이 종이 가장자리에서 잘리지 않게 옆으로 밀거나 아래로 뒤집습니다(넓은 화면에서 낱말 위에 뜨는 모양일 때). */
  function fixTip(g) {
    var tip = g.querySelector ? g.querySelector('.gt-tip') : null;
    if (!tip || !S.stage) return;
    var i, known = false;
    for (i = 0; i < S.tips.length; i++) if (S.tips[i].el === tip) { known = true; break; }
    if (!known) S.tips.push({ el: tip, old: tip.getAttribute('style') });
    tip.style.removeProperty('--pg-dx'); tip.style.marginLeft = ''; tip.classList.remove('pg-below');
    var r = tip.getBoundingClientRect();
    if (!r.width || cs(tip).position === 'fixed') return;
    var b = S.stage.getBoundingClientRect(), dx = 0;
    if (r.left < b.left + 8) dx = b.left + 8 - r.left; else if (r.right > b.right - 8) dx = b.right - 8 - r.right;
    if (dx) { tip.style.setProperty('--pg-dx', dx + 'px'); tip.style.marginLeft = dx + 'px'; }
    if (r.top < b.top + 4) tip.classList.add('pg-below');
  }
  function onTipEvent(e) {
    var g = e.target && e.target.closest ? e.target.closest('.gt') : null;
    if (g) fixTip(g);
  }
  function resetTips() {
    for (var i = 0; i < S.tips.length; i++) {
      var t = S.tips[i];
      t.el.classList.remove('pg-below');
      t.el.setAttribute('style', t.old === null ? '' : t.old);
      if (t.old === null) t.el.removeAttribute('style');
    }
    S.tips = [];
  }
  function tipOpen() {
    var ids = ['gtip', 'gtt', 'tt'], i, t;
    for (i = 0; i < ids.length; i++) { t = doc.getElementById(ids[i]); if (t && t.style.display === 'block') return true; }
    var a = doc.activeElement;
    return !!(a && is(a, '.gt') && a.querySelector('.gt-tip'));
  }
  function updateUI() {
    var n = S.leaves.length;
    UI.now.textContent = S.cur + 1; UI.all.textContent = S.done ? n : '…';
    UI.prev.disabled = S.cur <= 0; UI.next.disabled = S.done && S.cur >= n - 1;
    UI.ind.setAttribute('aria-label', (S.done ? n + '페이지 중 ' : '') + (S.cur + 1) + '페이지 · 이 과의 차례 열기');
  }

  /* ───────────── 넘기는 움직임 ─────────────
     f = 접힌 선의 가로 위치(0…W). 위 종이(U)는 0…f만 보이고, 그 오른쪽에 아래 종이(L)가 드러납니다.
     다음 페이지로: f가 W→0, 이전 페이지로: f가 0→W. 모두 transform만 써서 손가락을 놓치지 않게 합니다. */
  var T = { on: false, dir: 0, to: 0, f: 0, W: 0, U: null, L: null, raf: 0, done: null };
  var CURL = 0.62, CURL_MAX = 0.26;

  function beginTurn(dir) {
    var to = S.cur + dir;
    if (to < 0) return false;
    finishTurn();
    if (!S.done && to >= avail()) { try { ensure(to); } catch (err) { fail(err); return false; } }
    if (to >= avail()) return false;
    T.dir = dir; T.to = to; T.W = S.stage.clientWidth;
    T.U = dir > 0 ? S.leaves[S.cur] : S.leaves[to];
    T.L = dir > 0 ? S.leaves[to] : S.leaves[S.cur];
    T.U.page.scrollTop = dir > 0 ? T.U.page.scrollTop : 0;
    if (dir > 0) T.L.page.scrollTop = 0;
    T.U.leaf.classList.add('pg-u'); T.L.leaf.classList.add('pg-l');
    S.stage.classList.add('pg-turning');
    T.on = true; T.f = dir > 0 ? T.W : 0;
    render(T.f);
    return true;
  }
  function render(f) {
    var W = T.W;
    if (f < 0) f = 0; else if (f > W) f = W;
    var wf = Math.min((W - f) * CURL, W * CURL_MAX), e = f - wf;
    var a = Math.min(1, wf / 26) * Math.min(1, (W - f) / 40);
    T.U.leaf.style.transform = 'translate3d(' + (f - W) + 'px,0,0)';
    T.U.page.style.transform = 'translate3d(' + (W - f) + 'px,0,0)';
    S.flap.style.transform = 'translate3d(' + e + 'px,0,0) scaleX(' + (wf / 100) + ')';
    S.s1.style.transform = 'translate3d(' + f + 'px,0,0)';
    S.s1.style.opacity = a;
    S.s2.style.transform = 'translate3d(' + (e - 34) + 'px,0,0)';
    S.s2.style.opacity = a;
  }
  function endTurn(commit) {
    if (T.raf) { cancelAnimationFrame(T.raf); T.raf = 0; }
    if (!T.on) return;
    T.on = false; T.done = null;
    S.stage.classList.remove('pg-turning');
    show(commit ? T.to : S.cur, !commit);
  }
  /* 진행 중인 넘김을 바로 끝냅니다(다음 입력이 밀리지 않게). */
  function finishTurn() {
    if (!T.on) return;
    endTurn(T.done === null ? false : T.done);
  }
  function animateTo(target, ms, commit) {
    T.done = commit;
    if (T.raf) cancelAnimationFrame(T.raf);
    if (reduceMotion || ms <= 0) { endTurn(commit); return; }
    var from = T.f, t0 = 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var t = (ts - t0) / ms;
      if (t >= 1) { T.raf = 0; endTurn(commit); return; }
      var k = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      T.f = from + (target - from) * k;
      render(T.f);
      T.raf = requestAnimationFrame(step);
    }
    T.raf = requestAnimationFrame(step);
  }
  function settle(commit, fast) {
    var W = T.W, target = commit ? (T.dir > 0 ? 0 : W) : (T.dir > 0 ? W : 0);
    var dist = Math.abs(target - T.f) / W;
    var ms = Math.max(140, Math.min(380, dist * (fast ? 300 : 420)));
    T.done = commit;
    if (T.raf) cancelAnimationFrame(T.raf);
    if (reduceMotion) { endTurn(commit); return; }
    var from = T.f, t0 = 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var t = (ts - t0) / ms;
      if (t >= 1) { T.raf = 0; endTurn(commit); return; }
      T.f = from + (target - from) * (1 - Math.pow(1 - t, 3));
      render(T.f);
      T.raf = requestAnimationFrame(step);
    }
    T.raf = requestAnimationFrame(step);
  }
  function turn(dir) {
    if (!S.on || !S.ready) return;
    if (T.on) finishTurn();
    if (!beginTurn(dir)) return;
    animateTo(dir > 0 ? 0 : T.W, 460, true);
  }
  function go(p) {
    if (!S.on || !S.ready) return;
    finishTurn();
    try { if (p === Infinity) runUntil(null); else ensure(p); } catch (err) { fail(err); return; }
    show(p === Infinity ? S.leaves.length - 1 : p);
  }

  /* ───────────── 손가락·마우스·키보드 ───────────── */
  var G = null, lastTouch = 0, lastDrag = 0;
  function now() { return Date.now(); }
  function zoomed() { var v = window.visualViewport; return !!(v && v.scale > 1.02); }
  /* 가로로 밀 수 있는 표 안에서 시작한 손짓은 표를 미는 데 씁니다. */
  function xScroller(t) {
    for (; t && t !== S.stage && t.nodeType === 1; t = t.parentNode) {
      if (t.scrollWidth > t.clientWidth + 1) {
        var o = cs(t).overflowX;
        if (o === 'auto' || o === 'scroll') return t;
      }
    }
    return null;
  }
  function wakeTips() { if (S.stage) S.stage.classList.remove('pg-notip'); }
  function onTS(e) {
    wakeTips();
    if (!S.on || !S.ready) return;
    if (e.touches.length !== 1 || zoomed()) { cancelDrag(); G = null; return; }
    var t = e.touches[0];
    lastTouch = now();
    if (T.on && T.raf) finishTurn();
    G = { x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, lock: 0, tip: tipOpen(), xs: xScroller(e.target), pts: [], left: S.stage.getBoundingClientRect().left };
  }
  function onTM(e) {
    if (!G) return;
    if (e.touches.length !== 1) { cancelDrag(); G = null; return; }
    var t = e.touches[0], dx = t.clientX - G.x0, dy = t.clientY - G.y0;
    G.x = t.clientX; G.y = t.clientY;
    if (G.lock === 0) {
      var ax = Math.abs(dx), ay = Math.abs(dy);
      if (ax > 9 && ax > ay * 1.15) {
        var dir = dx < 0 ? 1 : -1, xs = G.xs;
        if (xs && ((dir > 0 && xs.scrollLeft + xs.clientWidth < xs.scrollWidth - 1) || (dir < 0 && xs.scrollLeft > 1))) { G.lock = 3; return; }
        if (beginTurn(dir)) { G.lock = 1; G.dir = dir; G.sx = t.clientX - G.left; }
        else G.lock = 2;
      } else if (ay > 9) G.lock = 2;
      else return;
    }
    if (G.lock === 1) {
      if (e.cancelable) e.preventDefault();
      var W = T.W, x = t.clientX - G.left, f;
      if (G.dir > 0) f = W + (x - G.sx) * (W / Math.max(G.sx, W * 0.4));
      else f = (x - G.sx) * (W / Math.max(W - G.sx, W * 0.4));
      T.f = Math.max(0, Math.min(W, f));
      G.pts.push({ t: now(), x: t.clientX });
      if (G.pts.length > 6) G.pts.shift();
      if (!T.raf) T.raf = requestAnimationFrame(function () { T.raf = 0; if (T.on) render(T.f); });
    } else if (G.lock === 2) {
      /* 위아래 손짓: 긴 페이지가 아니면 화면이 출렁이거나 새로고침되지 않게 막습니다. */
      var pg = S.leaves[S.cur];
      if (pg && !pg.tall && e.cancelable) e.preventDefault();
    }
  }
  function onTE() {
    if (!G) return;
    lastTouch = now();
    if (G.lock === 1 && T.on) {
      lastDrag = now();
      if (T.raf) { cancelAnimationFrame(T.raf); T.raf = 0; }
      var p = G.pts, v = 0;
      if (p.length > 1) { var a = p[0], b = p[p.length - 1]; if (b.t > a.t) v = (b.x - a.x) / (b.t - a.t); }
      var moved = G.dir > 0 ? (T.W - T.f) / T.W : T.f / T.W;
      var commit = G.dir > 0 ? (v < -0.28 || (moved > 0.34 && v < 0.12)) : (v > 0.28 || (moved > 0.34 && v > -0.12));
      settle(commit, Math.abs(v) > 0.6);
    } else if (G.lock !== 0) lastDrag = now();
    G = G.lock === 0 ? G : null;
  }
  function cancelDrag() {
    if (G && G.lock === 1 && T.on) { if (T.raf) { cancelAnimationFrame(T.raf); T.raf = 0; } settle(false, true); }
  }
  function onTC() { cancelDrag(); G = null; }

  function interactive(t) {
    for (; t && t !== S.stage && t.nodeType === 1; t = t.parentNode) {
      if (is(t, 'a,button,input,select,textarea,label,summary,audio,video,[role="button"],[tabindex],[onclick],.qo,.gt,.term,.fig-zoom,[data-pg-tap]')) return true;
      var c = cs(t).cursor;
      if (c === 'pointer' || c === 'help') return true;
    }
    return false;
  }
  /* 화면 좌우 가장자리를 톡 누르면 넘어갑니다(손가락으로 눌렀을 때만). */
  function onClick(e) {
    if (!S.on || !S.ready) return;
    var byTouch = now() - lastTouch < 700, g = G;
    G = null;
    if (byTouch && !(g && g.tip) && now() - lastDrag > 350 && !interactive(e.target)) {
      var sel = window.getSelection ? String(window.getSelection()) : '';
      if (!sel) {
        var r = S.stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
        if (x >= 0.76) { turn(1); return; }
        if (x <= 0.24) { turn(-1); return; }
      }
    }
    /* 퀴즈 풀이가 펼쳐져 페이지가 길어졌으면, 그 페이지를 위아래로 밀 수 있게 하고 풀이가 보이도록 내립니다. */
    var qi = e.target.closest ? e.target.closest('.qi') : null;
    setTimeout(function () {
      var it = S.on && S.ready ? S.leaves[S.cur] : null;
      if (!it) return;
      /* 답을 골랐으면, 이 페이지의 풀이 자리를 잡아 다시 나눕니다(뒤 문제는 다음 페이지로). */
      if (qi && qi.classList.contains('done') && reserveQuiz(S.cur, qi)) it = S.on ? S.leaves[S.cur] : null;
      if (!it) return;
      tallState(it);
      if (it.tall && qi && it.body.contains(qi)) {
        var a = qi.getBoundingClientRect(), b = it.page.getBoundingClientRect();
        if (a.bottom > b.bottom - 12) it.page.scrollTop += a.bottom - b.bottom + 16;
        /* 아래에 빈 여백만 남았으면 끝까지 내려서, 더 볼 것이 있다는 화살표가 남지 않게 합니다. */
        if (it.page.scrollHeight - it.page.clientHeight - it.page.scrollTop < 48) it.page.scrollTop = it.page.scrollHeight;
        moreState(it);
      }
    }, 0);
  }
  function onKey(e) {
    if (!S.on || e.altKey || e.ctrlKey || e.metaKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    var k = e.key;
    if (UI.open) { if (k === 'Escape' || k === 'Esc') closePanels(); return; }
    if (k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey && !(t && t.tagName === 'BUTTON'))) { turn(1); e.preventDefault(); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey)) { turn(-1); e.preventDefault(); }
    else if (k === 'Home') { go(0); e.preventDefault(); }
    else if (k === 'End') { go(Infinity); e.preventDefault(); }
  }
  var wheelAt = 0;
  function onWheel(e) {
    if (!S.on || UI.open || e.ctrlKey) return;
    var pg = S.leaves[S.cur], d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 12) return;
    if (pg && pg.tall && Math.abs(e.deltaY) >= Math.abs(e.deltaX)) {
      var p = pg.page;
      if (d > 0 && p.scrollTop + p.clientHeight < p.scrollHeight - 2) return;
      if (d < 0 && p.scrollTop > 2) return;
    }
    e.preventDefault();
    if (now() - wheelAt < 420) return;
    wheelAt = now();
    turn(d > 0 ? 1 : -1);
  }

  /* ───────────── 띠와 펼침 창 ───────────── */
  function buildChrome() {
    var bar = mk('div', 'pg-bar');
    bar.setAttribute('data-no-print', '');
    bar.innerHTML = '<button type="button" class="pg-b pg-toc" aria-label="이 과의 차례" title="이 과의 차례">' + IC_LIST + '</button>'
      + '<div class="pg-nav"><button type="button" class="pg-b pg-prev" aria-label="이전 페이지">' + IC_L + '</button>'
      + '<button type="button" class="pg-ind"><b class="pg-now">1</b><i>/</i><span class="pg-all">1</span></button>'
      + '<button type="button" class="pg-b pg-next" aria-label="다음 페이지">' + IC_R + '</button></div>'
      + '<button type="button" class="pg-b pg-aa" aria-label="보기 설정" title="보기 설정">Aa</button>';
    var scrim = mk('div', 'pg-scrim');
    scrim.setAttribute('data-no-print', '');
    var sheet = mk('div', 'pg-sheet');
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', '이 과의 차례'); sheet.setAttribute('data-no-print', '');
    sheet.innerHTML = '<div class="pg-sheet-h"></div><div class="pg-list"></div>';
    var pop = mk('div', 'pg-pop');
    pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', '보기 설정'); pop.setAttribute('data-no-print', '');
    pop.innerHTML = '<div class="pg-row"><span>글자 크기</span><div><button type="button" data-a="minus" aria-label="글자 작게">A−</button><button type="button" data-a="plus" aria-label="글자 크게">A+</button></div></div>'
      + '<div class="pg-row"><span>보기 방식</span><div><button type="button" data-a="page" class="on">페이지</button><button type="button" data-a="scroll">스크롤</button></div></div>'
      + '<div class="pg-row"><span>인쇄</span><div><button type="button" data-a="print">인쇄하기</button></div></div>';
    var toast = mk('div', 'pg-toast');
    toast.setAttribute('role', 'status'); toast.setAttribute('data-no-print', '');
    doc.body.appendChild(bar); doc.body.appendChild(scrim);
    doc.body.appendChild(sheet); doc.body.appendChild(pop); doc.body.appendChild(toast);

    UI.bar = bar; UI.scrim = scrim; UI.sheet = sheet; UI.pop = pop; UI.toast = toast;
    UI.now = bar.querySelector('.pg-now'); UI.all = bar.querySelector('.pg-all');
    UI.prev = bar.querySelector('.pg-prev'); UI.next = bar.querySelector('.pg-next');
    UI.ind = bar.querySelector('.pg-ind');

    UI.prev.addEventListener('click', function () { turn(-1); });
    UI.next.addEventListener('click', function () { turn(1); });
    UI.ind.addEventListener('click', openSheet);
    bar.querySelector('.pg-toc').addEventListener('click', openSheet);
    bar.querySelector('.pg-aa').addEventListener('click', function () { if (UI.open === 'pop') closePanels(); else openPanel('pop'); });
    scrim.addEventListener('click', closePanels);
    sheet.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-p]') : null;
      if (!b) return;
      var m = S.marks[parseInt(b.getAttribute('data-m'), 10)];
      closePanels(); go(parseInt(b.getAttribute('data-p'), 10) || 0);
      /* 차례에서 고른 곳이 페이지 중간에서 시작할 수 있습니다. 다음에 페이지를 넘길 때까지는 그곳을 '보던 자리'로 삼습니다. */
      if (m && m.el && S.on && leafIndex(m.el) === S.cur) { S.focus = m.el; S.focusT = (m.k ? m.k + ' · ' : '') + m.t; updateUI(); }
    });
    pop.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-a]') : null;
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'minus' || a === 'plus') fontStep(a === 'plus' ? 1 : -1);
      else if (a === 'scroll') { closePanels(); setView('scroll'); exitPage(true); }
      else if (a === 'page') closePanels();
      else if (a === 'print') { closePanels(); var fp = doc.getElementById('fp'); if (fp) fp.click(); else window.print(); }
    });

    /* 스크롤 보기에서 페이지 보기로 바꾸는 버튼(글자 크기 버튼 옆). 교재의 과를 열었을 때만 보입니다. */
    var fc = doc.querySelector('#lesson .fc');
    if (fc) {
      var pb = mk('button', 'fc-btn fc-page');
      pb.type = 'button'; pb.id = 'pgOn'; pb.hidden = true;
      pb.setAttribute('aria-label', '페이지로 넘겨 보기'); pb.title = '페이지로 넘겨 보기';
      pb.innerHTML = IC_BOOK;
      pb.addEventListener('click', function () { setView('page'); enterPage('user'); });
      fc.insertBefore(pb, fc.firstChild);
      UI.pb = pb;
    }
  }
  /* 글자 크기는 앱의 A− A+ 버튼이 맡습니다. 앱이 크기를 기기에 저장하고, 페이지 보기라면 SodaPager.refresh()로 다시 나누게 합니다. */
  function fontStep(d) {
    var b = doc.getElementById(d > 0 ? 'fa' : 'fb');
    if (b) b.click();
  }
  function openPanel(which) {
    closePanels();
    UI.open = which;
    UI.scrim.classList.add('pg-open');
    (which === 'pop' ? UI.pop : UI.sheet).classList.add('pg-open');
  }
  function closePanels() {
    UI.open = null;
    UI.scrim.classList.remove('pg-open'); UI.pop.classList.remove('pg-open'); UI.sheet.classList.remove('pg-open');
  }
  function openSheet() {
    if (UI.open === 'sheet') { closePanels(); return; }
    /* 차례에는 끝까지의 페이지 번호가 필요하므로, 아직 나누는 중이면 여기서 마저 나눕니다. */
    try { runUntil(null); } catch (err) { fail(err); return; }
    if (S.ready && !T.on) show(S.cur, true);
    var html = '', i, m, host, curMark = 0;
    for (i = 0; i < S.marks.length; i++) {
      m = S.marks[i]; host = m.el;
      while (host && host.__pgn == null) host = host.parentNode;
      m.p = host && host.__pgn < S.leaves.length ? host.__pgn : 0;
      if (m.p <= S.cur) curMark = i;
    }
    for (i = 0; i < S.marks.length; i++) {
      m = S.marks[i];
      html += '<button type="button" data-p="' + m.p + '" data-m="' + i + '"' + (i === curMark ? ' class="on" aria-current="true"' : '') + '>'
        + (m.k ? '<b>' + esc(m.k) + '</b>' : '<b style="visibility:hidden"></b>')
        + '<span>' + esc(m.t) + '</span><i>' + (m.p + 1) + '</i></button>';
    }
    UI.sheet.querySelector('.pg-sheet-h').textContent = (S.kick ? S.kick + ' · ' : '') + S.lesson;
    UI.sheet.querySelector('.pg-list').innerHTML = html;
    openPanel('sheet');
    var on = UI.sheet.querySelector('.on');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var toastT = 0;
  function toast(msg, ms) {
    if (!UI.toast) return;
    UI.toast.textContent = msg;
    UI.toast.classList.add('pg-open');
    clearTimeout(toastT);
    toastT = setTimeout(function () { UI.toast.classList.remove('pg-open'); }, ms || 3200);
  }

  /* ───────────── 켜기·끄기·다시 나누기 ───────────── */
  function leafIndex(el) {
    while (el && el.__pgn == null) el = el.parentNode;
    return el ? el.__pgn : -1;
  }
  /* 보던 자리가 있는 페이지까지만 먼저 나눠서 보여 주고, 나머지는 뒤에서 이어 나눕니다.
     자리는 요소(el — 스크롤로 보던 화면 맨 위의 것)나 번호(a — 기억해 둔 자리)로 받습니다. */
  function paginateFrom(a, el) {
    setupPagination();
    var p = -1;
    if (el) {
      runUntil(function () { var k = leafIndex(el); return k >= 0 && k < avail(); });
      p = leafIndex(el);
      if (p >= avail()) p = -1;
    }
    if (p < 0) { runUntil(function () { return reached(a); }); p = pageOfAnchor(a); }
    S.ready = true; S.cur = -1;
    show(p);
    bgStart();
  }
  /* 스크롤 보기에서 지금 화면 위쪽에 보이는 요소(페이지 보기로 바꿀 때 같은 자리에서 시작하려고) */
  function topElement() {
    if (!S.main || (window.pageYOffset || 0) < 80) return null;
    var mr = S.main.getBoundingClientRect(), x = mr.left + Math.min(mr.width * 0.3, 160), y, e;
    for (y = 72; y <= 268; y += 28) {
      e = doc.elementFromPoint(x, y);
      if (e && e !== S.main && e.tagName !== 'SECTION' && S.main.contains(e)) return e;
    }
    return null;
  }
  /* 지금 페이지의 맨 위에 놓인(복제가 아닌) 원래 요소 */
  function pageTop(it) {
    var e = it ? it.body.firstElementChild : null;
    while (e) {
      if (e.hasAttribute('data-pg-rep')) { e = e.nextElementSibling; continue; }
      if ((e.tagName === 'SECTION' || e.hasAttribute('data-pg-cont')) && e.firstElementChild) { e = e.firstElementChild; continue; }
      break;
    }
    return e && e.tagName !== 'SECTION' && !e.hasAttribute('data-pg-cont') && e.tagName !== 'BR' ? e : null;
  }
  function jumpScroll(y) {
    var sb = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, Math.max(0, y));
    root.style.scrollBehavior = sb;
  }
  /* 스크롤 보기로 볼 때 화면 위쪽의 요소를 기억해 둡니다. 화면을 돌리면 글이 다시 흘러 자리가 바뀌므로, 돌리기 직전의 것을 씁니다. */
  var SP = { el: null, hold: 0, t: 0 };
  var hinted = false;
  function trackScroll() {
    if (S.on || SP.t) return;
    SP.t = setTimeout(function () { SP.t = 0; if (!S.on && now() > SP.hold) SP.el = topElement(); }, 140);
  }
  /* how — 없음: 앱이 과를 막 열었을 때(pos: 읽던 비율), 'user': 책 버튼을 눌렀을 때, 'auto': 화면을 돌리거나 창 크기가 바뀌었을 때.
     스크롤로 보던 중이었다면 화면에 보이던 자리에서 시작합니다. */
  /* ───────────── 표의 글을 한 줄로 놓기(표 배치, tl) ─────────────
     표 칸의 글이 길어 다음 줄로 밀리면 읽기 어렵습니다. 그래서 표마다 폭을 재서 이 차례로 놓습니다(스크롤 보기·페이지 보기, 교재·부록 모두).
       ① 한 줄(data-tl="o")      모든 칸을 줄바꿈 없이 놓습니다. 본문 폭에 안 들어가면 칸 여백을 줄이고(data-tl-c), 글자를 조금 줄이고(data-tl-f),
                                 스크롤 보기의 넓은 화면에서는 표를 본문 단보다 넓게 펼칩니다(.tbl-wrap[data-tl-w], 화면 좌우 여백 안에서 TL_CAP까지).
       ② 항목 줄바꿈(data-tl="t") 그래도 안 되면 긴 칸만 접습니다. 줄은 「 · 」로 나열한 항목 사이에서만 바뀌고(항목 하나는 늘 한 줄),
                                 접는 칸은 가장 넓은 칸부터 고릅니다. 접힌 줄은 길이를 고르게 맞춥니다(text-wrap:balance).
       ③ 쌓기(data-tl="s")       핸드폰처럼 좁은 화면에서 긴 칸이 있으면 그 칸을 행 아래로 내려 표의 폭을 다 쓰게 합니다(짧은 칸들은 윗줄에 나란히).
                                 변화표(decl-m)와 낱말 표(칸이 넷 이상이고 모두 짧음)는 칸끼리 견주어 보는 표라서 쌓지 않고, 글자를 TL_MIN까지 줄이거나 긴 칸만 접습니다.
     과의 HTML에서 바꾸는 것은 칸 안의 항목을 <span class="tl-u">로 감싸는 것뿐이고(글자는 그대로), 나머지는 표시(data-tl…, 칸의 tl-e·tl-f·tl-x)와
     CSS 변수(--tl-…)라서 tlReset으로 모두 지웁니다. 인쇄에는 걸리지 않습니다(모양이 @media screen 안에 있음).
     끝까지 안 맞는 표는 표시를 지우고 아래의 예전 방식(tableFit, data-tf)에 맡깁니다. */
  var TL_ONE = 0.92;       /* 글자를 이만큼까지 줄여 한 줄에 들어가면 줄입니다 */
  var TL_MIN = 0.86;       /* 쌓지 않는 표(변화표·낱말 표)는 이만큼까지 */
  var TL_KEEP = 0.96;      /* 넓게 펼치기 전에, 이만큼만 줄여 본문 폭에 들어가면 본문 폭에 둡니다 */
  var TL_CAP = 1040;       /* 넓게 펼친 표의 최대 폭(px) */
  var TL_EDGE = 24;        /* 넓게 펼친 표와 화면 가장자리 사이(px) */
  var TL_STEP = 48;        /* 펼칠 때는 본문 단보다 적어도 이만큼 넓게(조금만 삐져나오면 어긋나 보임) */
  var TL_NARROW = 560;     /* 표가 놓일 폭이 이보다 좁으면 '좁은 화면'으로 보고 쌓기를 씁니다 */
  var TL_SHARE = 0.55;     /* 좁은 화면: 접는 칸 하나가 표 폭의 이만큼을 쓰면 쌓지 않고 표 모양 그대로 둡니다 */
  var TL_GRID = 0.45;      /* 가장 넓은 칸도 표 폭의 이만큼을 넘지 않으면 '모든 칸이 짧은' 표로 봅니다 */
  var TL_SPLIT = 5;        /* 낱말 표: 글 한가운데서 접힌 행이 이 수의 행마다 하나보다 많으면 표 모양을 버리고 쌓습니다 */
  var TL_LOOSE = 0.78;     /* 낱말 표: 글자를 이만큼 줄여야 한 줄이 되는 정도까지만 표 모양을 지키고, 그보다 모자라면 쌓습니다 */
  var TL_SP = 9, TL_SP2 = 13;   /* 쌓은 표의 칸 좌우 여백(px): 핸드폰, 그 밖. 모양(CSS)의 padding(--tl-sp)과 같아야 합니다 */
  var TL_BOX = '.dgm,.callout,.trap,.bq,.summary-card,.kc,.lk-intro,.qi';   /* 이 상자 안의 표는 상자 밖으로 펼치지 않습니다 */
  var RE_DOT = /\s+·\s+/, RE_SLASH = /\s+\/\s+/;

  /* 칸 안의 항목(「 · 」로 나열한 것)을 하나씩 .tl-u로 감쌉니다. 구분점은 앞 항목 끝에 붙여(.tl-s) 줄 첫머리에 오지 않게 합니다.
     「a · b / c · d」처럼 빗금이 바깥 구분이면 빗금에서 나눕니다. 항목이 둘 이상이면 true. */
  function tlUnits(td) {
    var own = '', c, i, n = 0;
    for (c = td.firstChild; c; c = c.nextSibling) if (c.nodeType === 3) own += c.data;
    if (!RE_DOT.test(own)) return false;
    var re = RE_SLASH.test(own) ? /(\s+\/)(\s+)/ : /(\s+·)(\s+)/;
    var nodes = [], frag = doc.createDocumentFragment(), cur = null;
    for (c = td.firstChild; c; c = c.nextSibling) nodes.push(c);
    var put = function (node) { if (!cur) { cur = mk('span', 'tl-u'); frag.appendChild(cur); n++; } cur.appendChild(node); };
    for (i = 0; i < nodes.length; i++) {
      c = nodes[i];
      if (c.nodeType === 3) {
        var s = c.data, m, sp;
        while ((m = re.exec(s))) {
          if (m.index > 0) put(doc.createTextNode(s.slice(0, m.index)));
          if (cur) {
            sp = mk('span', 'tl-s'); sp.textContent = m[1].replace(/\s+/, ' ');
            cur.appendChild(sp); cur = null;
            frag.appendChild(doc.createTextNode(' '));
          } else frag.appendChild(doc.createTextNode(m[0]));
          s = s.slice(m.index + m[0].length);
        }
        if (s) { if (cur || /\S/.test(s)) put(doc.createTextNode(s)); else frag.appendChild(doc.createTextNode(s)); }
        td.removeChild(c);
      } else if (c.nodeType === 1 && (c.tagName === 'BR' || cs(c).display.indexOf('inline') !== 0)) {
        cur = null; frag.appendChild(c);               /* 줄바꿈·뜻풀이 줄(.tc-ko)은 항목 사이의 경계 */
      } else if (c.nodeType === 1) put(c);
      else frag.appendChild(c);
    }
    td.appendChild(frag);
    return n > 1;
  }
  function tlPrep(t) {
    if (t.__tl) return;
    t.__tl = 1;
    var q = t.getElementsByTagName('td'), list = [], i;
    for (i = 0; i < q.length; i++) list.push(q[i]);
    for (i = 0; i < list.length; i++) if (!list[i].querySelector('.tl-u') && tlUnits(list[i])) list[i].classList.add('tl-m');
  }
  function tlDrop(el, prop) {
    if (!el.style.getPropertyValue(prop)) return;
    el.style.removeProperty(prop);
    if (el.getAttribute('style') === '') el.removeAttribute('style');
  }
  function tlUnclass(el) {
    el.classList.remove('tl-e'); el.classList.remove('tl-f'); el.classList.remove('tl-x'); el.classList.remove('tl-b'); el.classList.remove('tl-r');
    el.classList.remove('tl-hi'); el.classList.remove('tl-hs'); el.classList.remove('tl-hl'); el.classList.remove('tl-h0'); tlDrop(el, '--tl-hb');
    if (el.getAttribute('class') === '') el.removeAttribute('class');
  }
  /* 표 하나의 배치 표시를 모두 지웁니다(항목을 감싼 .tl-u는 그대로 둡니다 — 표시가 없으면 모양에 영향이 없음). */
  function tlReset(t) {
    var w = t.parentNode, l, i;
    if (t.hasAttribute('data-tl')) {
      l = t.querySelectorAll('.tl-e,.tl-f,.tl-x,.tl-b,.tl-r,.tl-hi,.tl-hl');
      for (i = 0; i < l.length; i++) tlUnclass(l[i]);
    }
    t.removeAttribute('data-tl'); t.removeAttribute('data-tl-c'); t.removeAttribute('data-tl-f'); t.removeAttribute('data-tl-q');
    tlDrop(t, '--tl-f'); tlDrop(t, '--tl-p'); tlDrop(t, '--tl-sp');
    if (t.style.length) for (i = 1; i <= 8; i++) { tlDrop(t, '--tl-b' + i); tlDrop(t, '--tl-g' + i); }
    var h = w && w.nodeType === 1 ? (w.hasAttribute('data-tl-w') ? w : w.parentNode) : null;
    if (h && h.nodeType === 1 && h.hasAttribute('data-tl-w')) { h.removeAttribute('data-tl-w'); tlDrop(h, '--tl-w'); }
    t.__tlx = 0; t.__tlng = 0;
  }
  function tlWidths(t) {
    var hr = t.tHead.rows[0], out = [], i;
    for (i = 0; i < hr.cells.length; i++) out.push(hr.cells[i].getBoundingClientRect().width);
    return out;
  }
  function tlSum(a) { var s = 0, i; for (i = 0; i < a.length; i++) s += a[i]; return s; }
  function tlEach(t, j, f) {
    var rs = t.rows, i, c;
    for (i = 0; i < rs.length; i++) { c = rs[i].cells[j]; if (c) f(c); }
  }
  function tlFont(o, f) {
    o.f = f;
    o.t.style.setProperty('--tl-f', (Math.floor(o.fs * f * 0.996 * 100) / 100) + 'px');
    o.t.setAttribute('data-tl-f', '');
  }
  function tlWide(o, W) {
    var v = Math.ceil(W) + o.ex, was = parseFloat(o.host.style.getPropertyValue('--tl-w')) || 0;
    if (v > was) o.host.style.setProperty('--tl-w', v + 'px');       /* 한 상자에 표가 둘이면 넓은 쪽에 맞춥니다 */
    o.host.setAttribute('data-tl-w', '');
  }
  function tlOver(o) { return o.t.getBoundingClientRect().width - (o.w.clientWidth - o.pw); }
  /* 접는 칸(tl-e: 항목 사이에서만, tl-f: 낱말 사이에서) 표시. all이면 모든 칸. */
  function tlFold(o, cols, all) {
    var j;
    for (j = 0; j < o.n; j++) {
      if (!all && cols.indexOf(j) < 0) continue;
      tlEach(o.t, j, function (c) {
        if (c.tagName === 'TD' && c.classList.contains('tl-m')) c.classList.add('tl-e'); else if (all || c.tagName === 'TH') c.classList.add('tl-f');
      });
    }
  }
  function tlGiveUp(o) { tlReset(o.t); o.t.__tlx = 1; o.mode = 'x'; }

  /* 줄바꿈 없이 놓였을 때 el 안의 글이 차지하는 폭 */
  /* 칸의 글이 항목 한가운데서(문장 중간에서) 접혔는지 봅니다. 낱말 사이에서 접어도 되는 칸(tl-f)만 그럴 수 있습니다 */
  function tlSplit(c) {
    if (!c.classList.contains('tl-f') || !c.firstChild) return false;
    var us = c.querySelectorAll('.tl-u'), i;
    if (us.length) { for (i = 0; i < us.length; i++) if (us[i].getClientRects().length > 1) return true; return false; }
    var r = rng(); r.selectNodeContents(c);
    var rs = r.getClientRects(), a = [], n = 0, bot = -1e9, x;
    for (i = 0; i < rs.length; i++) if (rs[i].width > 0.5 && rs[i].height > 0.5) a.push(rs[i]);
    a.sort(function (p, q) { return p.top - q.top; });
    for (i = 0; i < a.length; i++) { x = a[i]; if ((x.top + x.bottom) / 2 > bot - 1) { n++; bot = x.bottom; } else if (x.bottom > bot) bot = x.bottom; }
    return n > 1 + c.querySelectorAll('br,.tc-ko').length;
  }
  function tlNat(el) {
    if (!el.firstChild) return 0;
    var r = rng(); r.selectNodeContents(el);
    return r.getBoundingClientRect().width;
  }
  /* 칸을 접었을 때 필요한 가장 좁은 폭(여백 빼고): 항목이 여럿인 칸은 가장 긴 항목, 그 밖의 칸은 글 전체 */
  function tlCellMin(c) {
    var m = 0, k, x, v, n, a = null, z = null, r;
    if (c.classList.contains('tl-m')) {
      for (k = 0; k < c.children.length; k++) {
        x = c.children[k];
        if (x.tagName === 'BR') continue;
        v = x.classList.contains('tl-u') ? x.getBoundingClientRect().width : tlNat(x);
        if (v > m) m = v;
      }
      return m;
    }
    if (!c.querySelector('.tc-ko')) return tlNat(c);
    /* 뜻풀이 줄(.tc-ko, 한 줄을 다 쓰는 상자)이 든 칸: 줄마다 재서 가장 긴 줄 */
    r = rng();
    var flush = function () { if (a) { r.setStartBefore(a); r.setEndAfter(z); v = r.getBoundingClientRect().width; if (v > m) m = v; a = z = null; } };
    for (n = c.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 1 && (n.tagName === 'BR' || n.classList.contains('tc-ko'))) {
        flush();
        if (n.tagName !== 'BR') { v = tlNat(n); if (v > m) m = v; r = rng(); }
      } else { if (!a) a = n; z = n; }
    }
    flush();
    return m;
  }
  /* 머리 칸을 낱말 사이에서 접었을 때의 가장 좁은 폭(가장 긴 낱말) */
  function tlWordMax(th) {
    var tw = doc.createTreeWalker(th, 4, null, false), n, m = 0, re = /\S+/g, x, r = rng(), v;
    while ((n = tw.nextNode())) {
      re.lastIndex = 0;
      while ((x = re.exec(n.data))) {
        r.setStart(n, x.index); r.setEnd(n, x.index + x[0].length);
        v = r.getBoundingClientRect().width;
        if (v > m) m = v;
      }
    }
    return m;
  }

  /* 표 여러 개를 한꺼번에 놓습니다. 쓰기와 재기를 묶어서 하므로 표가 많아도(부록 157개) 문서를 다시 놓는 횟수가 늘지 않습니다:
     모든 표를 줄바꿈 없이 놓아 한 번 재고(①), 그 값으로 배치를 정해 한 번에 쓰고(①), 넘친 것이 있는지 확인합니다(②).
     page: 페이지 보기(표를 본문 밖으로 펼치지 않음) */
  function tlRun(ts, page) {
    var J = [], i, j, k, o, t, w, c;
    /* ── 쓰기 ⓪: 항목을 감싸고, 우선 모든 칸을 줄바꿈 없이 놓아 봅니다 ── */
    for (i = 0; i < ts.length; i++) {
      t = ts[i]; w = t.parentNode;
      if (!w || w.nodeType !== 1 || !t.tHead || !t.tHead.rows.length || !t.tBodies.length || !t.tBodies[0].rows.length) { t.__tlx = 1; continue; }
      tlPrep(t);
      t.setAttribute('data-tl', 'o');
      J.push({ t: t, w: w });
    }
    if (!J.length) return;
    var vw = root.clientWidth || window.innerWidth || 0, phone = vw <= 640;

    /* ── 재기 ①: 표가 놓일 폭(A)에 들어갔는지 봅니다. 안 들어간 표는 제 폭으로 늘어나 있으므로 지금의 칸 폭이 곧 '줄바꿈 없는 폭'입니다.
          그런 표는 배치를 정하는 데 쓸 값을 여기서 다 잽니다(칸마다 줄바꿈 없는 폭과, 접었을 때의 가장 좁은 폭) ── */
    for (i = 0; i < J.length; i++) {
      o = J[i]; t = o.t; w = o.w;
      var ws = cs(w), hr = t.tHead.rows[0];
      o.pw = px(ws.paddingLeft) + px(ws.paddingRight);
      o.A = w.clientWidth - o.pw;
      o.n = hr.cells.length;
      o.tw = t.getBoundingClientRect().width;
      o.decl = t.classList.contains('decl-m');
      o.eq = o.decl && vw <= 840 && (o.n === 4 || o.n === 5);      /* 변화표는 좁은 화면에서 성(m·f·n·pl) 칸의 폭을 같게 둡니다 */
      if (o.A <= 0 || !o.n || o.tw <= 0) { o.mode = 'x'; continue; }
      if (o.tw <= o.A + 0.5) { o.mode = 'o'; o.fit = 1; continue; }
      o.max = tlWidths(t); o.sum = tlSum(o.max);
      o.fs = px(cs(t).fontSize);
      /* 칸 여백을 줄였을 때의 폭은 계산으로 구합니다(여백은 더하고 빼면 되는 값) */
      var body = t.tBodies[0].rows, pads = [], pmin = 1e9, st, wm = 0;
      for (j = 0; j < o.n; j++) {
        c = body[0].cells[j] || hr.cells[j]; st = cs(c);
        pads.push(px(st.paddingLeft) + px(st.paddingRight));
        if (pads[j] < pmin) pmin = pads[j];
      }
      o.P = Math.min(pmin / 2, phone ? 5 : 8);
      o.maxC = []; o.padT = 0; o.padC = [];
      for (j = 0; j < o.n; j++) {
        o.padC.push(Math.min(pads[j], 2 * o.P));
        o.maxC.push(o.max[j] - pads[j] + o.padC[j]);
        o.padT += o.padC[j];
        if (o.maxC[j] > wm) wm = o.maxC[j];
      }
      o.sumC = tlSum(o.maxC);
      /* 넓게 펼칠 수 있는 것: 본문에 바로 놓인 표, 또는 본문에 바로 놓인 도식 상자(.dgm) 안의 표(상자째 펼칩니다) */
      o.out = o.A; o.host = null; o.ex = 0;
      if (!page && vw > 640 && is(w, '.tbl-wrap') && w.parentNode && w.parentNode.closest) {
        var bx = w.parentNode;
        if (!bx.closest(TL_BOX)) o.host = w;
        else if (is(bx, '.dgm') && bx.parentNode && bx.parentNode.closest && !bx.parentNode.closest(TL_BOX)) o.host = bx;
        if (o.host) {
          o.ex = o.host.offsetWidth - o.A;
          var room = Math.min(vw - 2 * TL_EDGE, TL_CAP) - o.ex;
          if (room >= o.A + TL_STEP) o.out = room; else o.host = null;      /* 펼칠 자리가 조금뿐이면 펼치지 않습니다 */
        }
      }
      o.narrow = o.out < TL_NARROW;
      /* 낱말 표(칸이 넷 이상이고 모든 칸이 짧음: 불규칙 동사표, 동사 활용표)는 변화표처럼 칸끼리 견주어 보는 표라서 쌓지 않고 글자를 더 줄입니다 */
      o.grid = o.decl || (!t.__tlng && o.n >= 4 && wm <= TL_GRID * o.out);
      var lim = o.grid ? TL_MIN : TL_ONE, f;
      if (o.sumC <= o.A + 0.5) { o.mode = 'o'; o.c = 1; continue; }
      f = (o.A - o.padT) / (o.sumC - o.padT);
      if (f >= (o.host ? TL_KEEP : lim)) { o.mode = 'o'; o.c = 1; o.fz = f; continue; }
      if (o.host) {
        if (o.sum <= o.out + 0.5) { o.mode = 'o'; o.wd = Math.max(o.sum + 1, o.A + TL_STEP); continue; }
        if (o.sumC <= o.out + 0.5) { o.mode = 'o'; o.c = 1; o.wd = Math.max(o.sumC + 1, o.A + TL_STEP); continue; }
        f = (o.out - o.padT) / (o.sumC - o.padT);
        if (f >= lim) { o.mode = 'o'; o.c = 1; o.fz = f; o.wd = o.out; continue; }
      }
      /* 한 줄로는 안 됩니다.
         칸마다, 접었을 때의 가장 좁은 폭을 잽니다: 머리 칸은 낱말 사이에서, 본문 칸은 항목 사이에서 접습니다.
         접어도 좁아지지 않는 칸(항목이 하나뿐인 칸들)은 재지 않고 줄바꿈 없는 폭 그대로 둡니다. 쌓을 때 한 줄을 다 쓸 칸은 칸마다 재 둡니다(o.cm). */
      o.min = []; o.cm = {};
      var canStack = !o.decl && o.n >= 2;
      o.sp = phone ? TL_SP : TL_SP2;
      for (j = 0; j < o.n; j++) {
        var th = hr.cells[j], multi = false, thNat = tlNat(th) + pads[j], thTop = thNat >= o.max[j] - 0.75;
        var wideS = canStack && o.maxC[j] - 2 * o.P + 2 * o.sp + 1 > o.A + 0.5;
        for (k = 0; k < body.length && !multi; k++) { c = body[k].cells[j]; if (c && c.classList.contains('tl-m')) multi = true; }
        if (!multi && !thTop && !wideS) { o.min.push(o.maxC[j]); continue; }
        var bm = 0, list = [], m;
        for (k = 0; k < body.length; k++) {
          c = body[k].cells[j];
          if (!c) continue;
          m = tlCellMin(c);
          list.push({ c: c, m: m });
          if (m > bm) bm = m;
        }
        o.cm[j] = list;
        o.min.push(Math.min(o.maxC[j], Math.max(bm, thTop ? tlWordMax(th) : thNat - pads[j]) + o.padC[j] + 0.5));
      }
      /* 낱말 표는 될 수 있으면 표 모양을 지킵니다(글자는 한도까지 줄임):
         ① 항목 사이에서만 접으면 들어갈 때 ② 칸 여백을 더 줄이면 그렇게 될 때 ③ 조금 모자라서 긴 칸 몇 개만 글 가운데서 접힐 때(놓은 뒤에 세어 봅니다).
         그보다 많이 모자라면 다른 표처럼 쌓습니다 */
      var g;
      if (o.grid) {
        var sMin = tlSum(o.min), P2 = Math.min(o.P, phone ? 3 : 5), cut = 0, txt = Math.max(1, sMin - o.padT);
        for (j = 0; j < o.n; j++) cut += Math.max(0, o.padC[j] - 2 * P2);
        if (o.decl) { /* 변화표는 글자를 미리 줄이지 않습니다(넘칠 때만 줄임) */ }
        else if ((o.out - o.padT) / txt >= TL_MIN) o.fz = TL_MIN;
        else if (cut > 0 && (o.out - o.padT + cut) / txt >= TL_MIN) {
          o.fz = TL_MIN; o.P = P2;
          for (j = 0; j < o.n; j++) { g = Math.max(0, o.padC[j] - 2 * P2); o.padC[j] -= g; o.maxC[j] -= g; o.min[j] -= g; }
          o.padT -= cut; o.sumC -= cut;
        }
        else if ((o.out - o.padT) / (o.sumC - o.padT) >= TL_LOOSE) o.fz = TL_MIN;
        else o.grid = false;
      }
      canStack = canStack && !o.grid;
      /* 접을 칸을 고릅니다(가장 넓은 칸부터). 글자를 줄이는 표는 줄인 폭으로 셈합니다. 좁은 화면이면 쌓을지 정합니다 */
      var fzT = o.fz || 1, ord = [], E = [], cur = 0;
      var scl = function (x, q) { return (x - o.padC[q]) * fzT + o.padC[q]; };
      for (j = 0; j < o.n; j++) { ord.push(j); cur += scl(o.maxC[j], j); }
      ord.sort(function (a, b) { return o.maxC[b] - o.maxC[a]; });
      for (k = 0; k < ord.length && cur > o.out + 0.5; k++) {
        g = scl(o.maxC[ord[k]], ord[k]) - scl(o.min[ord[k]], ord[k]);
        if (g > 0.5) { E.push(ord[k]); cur -= g; }
      }
      var okT = cur <= o.out + 0.5;
      /* 쌓는 때 — 좁은 화면: 접는 칸 하나가 표 폭을 넉넉히 쓰는 경우가 아니면 쌓습니다.
                   넓은 화면(태블릿·페이지 보기처럼 표를 펼칠 수 없는 곳): 항목 사이에서 접는 것만으로 안 될 때(문장 한가운데를 접어야 할 때)만 쌓습니다 */
      if (canStack && (o.narrow ? !(okT && E.length === 1 && o.out - (o.sumC - o.maxC[E[0]]) >= TL_SHARE * o.out) : !okT)) {
        /* 쌓기: 칸을 차례대로 줄에 담습니다(칸 폭은 그 열에서 가장 긴 글에 맞춤). 한 줄을 다 쓰는 칸의 글이 조금만 넘치면 글자를 줄입니다 */
        o.mode = 's'; o.wS = []; o.host = null;
        var inner = o.A - 2 * o.sp, mm = 0;
        for (j = 0; j < o.n; j++) {
          o.wS.push(o.maxC[j] - 2 * o.P + 2 * o.sp + 1);
          if (o.wS[j] > o.A + 0.5 && o.cm[j]) for (k = 0; k < o.cm[j].length; k++) if (o.cm[j][k].m > mm) mm = o.cm[j][k].m;
        }
        if (mm > inner && inner / mm >= TL_ONE) o.fz = inner / mm * 0.995;
      } else if (okT) { o.mode = 't'; o.E = E; }
      else { o.mode = 't'; o.all = 1; }
    }
    /* ── 쓰기 ①: 정한 대로 놓습니다 ── */
    for (i = 0; i < J.length; i++) {
      o = J[i]; t = o.t;
      if (o.mode === 'x') { tlGiveUp(o); continue; }
      if (o.eq && (o.mode === 'o' || o.all)) t.setAttribute('data-tl-q', '');
      if (o.fit) continue;
      if (o.mode !== 'o') t.setAttribute('data-tl', o.mode);
      if (o.c || o.mode === 't') { t.style.setProperty('--tl-p', o.P + 'px'); t.setAttribute('data-tl-c', ''); }
      if (o.fz) tlFont(o, o.fz);
      if (o.mode === 'o') { if (o.wd) tlWide(o, o.wd); }
      else if (o.mode === 't') {
        tlFold(o, o.E || [], !!o.all);
        if (o.host) tlWide(o, o.out);
      } else {
        if (o.sp !== TL_SP) t.style.setProperty('--tl-sp', o.sp + 'px');
        tlGrid(o, o.f || 1);
      }
    }
    /* ── 재기 ② · 쓰기: 넘친 것이 있으면 손봅니다. 손본 표는 다시 재서, 다 들어갈 때까지 몇 번 되풀이합니다 ──
       한 줄(o): 성 칸의 폭을 같게 둔 탓이면 그것부터 풀고, 글자를 줄였는데도 조금 넘치면(머리줄 글자는 덜 줄어듦) 넘친 만큼 더 줄이고,
                한도를 넘으면 모든 칸을 접습니다(t).
       접기(t): 고른 칸만 접어서 안 되면 모든 칸을 접고, 그래도 넘치면 글자를 8할까지 줄이고, 그래도 안 되면 예전 방식에 맡깁니다.
       쌓기(s): 한 줄을 다 쓰는 칸의 글이 폭을 넘으면 그 칸만 낱말 사이에서 접습니다(tlGrid가 미리 가려 두므로 여기서는 드묾). */
    var chk = [], nxt, round;
    for (i = 0; i < J.length; i++) { o = J[i]; if (o.mode === 't' || o.mode === 's' || (o.mode === 'o' && (!o.fit || o.eq))) chk.push(o); }
    for (round = 0; round < 6 && chk.length; round++) {
      for (i = 0; i < chk.length; i++) {
        o = chk[i]; t = o.t; o.fix = null;
        if (o.mode === 'o' || o.mode === 't') {
          var ov = tlOver(o);
          if (ov > 1) o.fix = { ov: ov, tw: t.getBoundingClientRect().width };
        } else {
          var xs = t.querySelectorAll('td.tl-x:not(.tl-f)'), bad = [];
          for (j = 0; j < xs.length; j++) if (xs[j].scrollWidth > xs[j].clientWidth + 1) bad.push(xs[j]);
          if (bad.length) o.fix = { bad: bad };
        }
      }
      nxt = [];
      for (i = 0; i < chk.length; i++) {
        o = chk[i]; t = o.t;
        if (!o.fix) continue;
        if (o.mode === 's') {
          for (j = 0; j < o.fix.bad.length; j++) { o.fix.bad[j].classList.remove('tl-e'); o.fix.bad[j].classList.add('tl-f'); }
          continue;
        }
        if (t.hasAttribute('data-tl-q')) { t.removeAttribute('data-tl-q'); nxt.push(o); continue; }
        if (o.fit) { tlGiveUp(o); continue; }                       /* 그대로 들어갔던 표가 넘칠 일은 없습니다 */
        var lim2 = o.grid ? TL_MIN : TL_ONE;
        var f2 = (o.f || 1) * (o.fix.tw - o.fix.ov - o.padT) / Math.max(1, o.fix.tw - o.padT) * 0.995;
        if (o.mode === 'o') {
          if (o.f && f2 >= lim2 - 0.02 && !o.tr) { o.tr = 1; tlFont(o, f2); nxt.push(o); continue; }
          t.setAttribute('data-tl', 't'); o.mode = 't'; o.all = 1;
          tlFold(o, [], true); nxt.push(o);
        } else if (!o.all) { o.all = 1; tlFold(o, [], true); nxt.push(o); }
        else if (f2 >= 0.8 && (o.sh || 0) < 2) { o.sh = (o.sh || 0) + 1; tlFont(o, f2); nxt.push(o); }
        else if (o.grid && !o.decl) o.mode = 'r';                  /* 낱말 표로는 안 됩니다: 아래에서 다시 놓습니다(쌓기) */
        else tlGiveUp(o);
      }
      chk = nxt;
    }
    for (i = 0; i < chk.length; i++) {
      o = chk[i];
      if ((o.mode === 'o' || o.mode === 't') && tlOver(o) > 1) { if (o.mode === 't' && o.grid && !o.decl) o.mode = 'r'; else tlGiveUp(o); }
    }
    /* ── 재기 · 쓰기: 낱말 표를 표 모양대로 접어 놓았는데 글 한가운데서 접힌 행이 많으면(다섯 행에 하나보다 많으면)
       표 모양을 지키는 뜻이 없습니다. 그런 표와, 접어도 들어가지 않은 낱말 표는 낱말 표로 보지 않고 처음부터 다시 놓습니다(쌓게 됩니다) ── */
    var redo = [];
    for (i = 0; i < J.length; i++) {
      o = J[i]; t = o.t;
      if (o.mode === 'r') { redo.push(t); continue; }
      if (o.mode !== 't' || !o.grid || o.decl) continue;
      var rws = t.tBodies[0].rows, nb = 0, hit;
      for (k = 0; k < rws.length; k++) {
        hit = false;
        for (j = 0; j < rws[k].cells.length && !hit; j++) hit = tlSplit(rws[k].cells[j]);
        if (hit) nb++;
      }
      if (nb * TL_SPLIT > rws.length) { redo.push(t); o.mode = 'r'; }
    }
    if (redo.length) {
      for (i = 0; i < redo.length; i++) { tlReset(redo[i]); redo[i].__tlng = 1; }
      tlRun(redo, page);
    }
    /* ── 재기 ③ · 쓰기: 접힌 칸에서 줄 끝에 온 구분점은 감춥니다(그 항목 뒤에서 줄을 바꾸도록 못박아, 줄이 다시 흐르지 않게) ── */
    var ends = [];
    for (i = 0; i < J.length; i++) {
      o = J[i];
      if (o.mode !== 't' && o.mode !== 's') continue;
      var es = o.t.querySelectorAll('td.tl-e');
      for (j = 0; j < es.length; j++) {
        var us = es[j].children, prev = null;
        for (k = 0; k < us.length; k++) {
          if (!us[k].classList.contains('tl-u')) { prev = null; continue; }
          if (prev && us[k].offsetTop > prev.offsetTop + 2) ends.push(prev);
          prev = us[k];
        }
      }
    }
    for (i = 0; i < ends.length; i++) ends[i].classList.add('tl-b');
  }
  /* 쌓은 표의 칸 놓기. 행마다 칸을 차례대로 줄에 담습니다: 다음 칸이 그 줄에 안 들어가면 줄을 바꾸고, 혼자서도 표 폭을 넘는 칸(tl-x)은
     한 줄을 다 쓰고 그 안에서 접습니다. 칸 폭은 열마다 같으므로(가장 긴 글 기준) 모든 행이 같은 모양이 됩니다.
     f: 글자를 줄인 배율. 폭은 CSS 변수 --tl-b1…(칸 폭), --tl-g1…(줄의 마지막 칸은 남은 폭을 채움)로 넘깁니다. */
  function tlGrid(o, f) {
    var t = o.t, n = o.n, w = [], lines = [], line = [], sum = 0, j, i, k, wide = [], seq = [];
    var flush = function () { if (line.length) { lines.push(line); seq.push(line); } line = []; sum = 0; };
    for (j = 0; j < n; j++) { w.push(Math.ceil((o.wS[j] - 2 * o.sp) * f + 2 * o.sp)); tlDrop(t, '--tl-g' + (j + 1)); tlDrop(t, '--tl-b' + (j + 1)); }
    for (j = 0; j < n; j++) {
      if (w[j] > o.A + 0.5) { flush(); wide.push(j); seq.push([j]); continue; }
      if (sum + w[j] > o.A + 0.5) flush();
      line.push(j); sum += w[j];
    }
    flush();
    /* 줄마다 칸 수가 같으면(예: 낱말 짝이 두 줄) 같은 자리의 칸 폭을 맞춰, 줄끼리 칸이 나란히 서게 합니다(그래도 줄에 들어갈 때만) */
    if (lines.length > 1 && lines[0].length > 1) {
      var L = lines[0].length, same = true, u = [], ok = true;
      for (i = 1; i < lines.length; i++) if (lines[i].length !== L) same = false;
      if (same) {
        for (k = 0; k < L - 1; k++) { u.push(0); for (i = 0; i < lines.length; i++) if (w[lines[i][k]] > u[k]) u[k] = w[lines[i][k]]; }
        for (i = 0; i < lines.length && ok; i++) { sum = w[lines[i][L - 1]]; for (k = 0; k < L - 1; k++) sum += u[k]; if (sum > o.A + 0.5) ok = false; }
        if (ok) for (i = 0; i < lines.length; i++) for (k = 0; k < L - 1; k++) w[lines[i][k]] = u[k];
      }
    }
    for (i = 0; i < lines.length; i++) {
      for (k = 0; k < lines[i].length; k++) t.style.setProperty('--tl-b' + (lines[i][k] + 1), w[lines[i][k]] + 'px');
      t.style.setProperty('--tl-g' + (lines[i][lines[i].length - 1] + 1), '1');       /* 줄의 마지막 칸은 남은 폭을 채웁니다 */
    }
    var l = t.querySelectorAll('.tl-x,.tl-e,.tl-f,.tl-r,.tl-hi,.tl-hl');
    for (i = 0; i < l.length; i++) tlUnclass(l[i]);
    /* 한 줄에 칸이 둘 이상이면 마지막 칸(뜻 따위)은 오른쪽 끝에 붙입니다. 머리줄도 본문과 같은 자리에 놓입니다 */
    for (i = 0; i < lines.length; i++) if (lines[i].length > 1) tlEach(t, lines[i][lines[i].length - 1], function (c) { c.classList.add('tl-r'); });
    for (i = 0; i < wide.length; i++) {
      tlEach(t, wide[i], function (c) { c.classList.add('tl-x'); if (c.tagName === 'TD' && c.classList.contains('tl-m')) c.classList.add('tl-e'); });
      /* 가장 긴 항목(항목이 하나면 글 전체)이 한 줄에 안 들어가는 칸은 낱말 사이에서 접습니다 */
      var cm = o.cm && o.cm[wide[i]];
      if (cm) for (k = 0; k < cm.length; k++) if (cm[k].m * f > o.A - 2 * o.sp + 0.5) { cm[k].c.classList.remove('tl-e'); cm[k].c.classList.add('tl-f'); }
    }
      /* 머리줄: 칸이 둘 이상인 줄은 본문과 같은 자리에 이름을 놓습니다. 칸 하나씩인 줄이 이어지면 그 이름들은 한 줄에 「 · 」로 잇습니다
       (본문이 한 칸씩 여러 줄일 때 머리줄이 이름 하나씩 여러 줄을 차지하지 않게). 줄마다 마지막 이름이 남은 폭을 채워 다음 이름은 새 줄에서 시작합니다 */
    var hr = t.tHead && t.tHead.rows[0];
    if (hr) {
      var hc = hr.cells, gs = [], run = null, q, c0, s2, has;
      for (i = 0; i < seq.length; i++) {
        if (seq[i].length === 1) { if (!run) { run = []; gs.push({ r: run }); } run.push(seq[i][0]); }
        else { run = null; gs.push({ a: seq[i] }); }
      }
      for (i = 0; i < gs.length; i++) {
        q = gs[i].a || gs[i].r;
        if (gs[i].r) for (k = 0, has = 0; k < q.length; k++) {
          c0 = hc[q[k]]; if (!c0) continue;
          c0.classList.remove('tl-x'); c0.classList.add('tl-hi');
          if (!c0.textContent.trim()) { c0.classList.add('tl-h0'); continue; }       /* 이름이 빈 칸은 감춥니다 */
          if (has) c0.classList.add('tl-hs');
          has = 1;
        }
      }
      for (i = 0; i < gs.length; i++) {
        q = gs[i].a || gs[i].r; s2 = 0;
        for (k = 0; k < q.length - 1; k++) s2 += gs[i].a ? w[q[k]] : (hc[q[k]] ? hc[q[k]].getBoundingClientRect().width : 0);
        c0 = hc[q[q.length - 1]];
        if (c0) { c0.classList.add('tl-hl'); c0.style.setProperty('--tl-hb', Math.max(0, o.A - s2 - 0.5) + 'px'); }
      }
    }
  }
  /* scope 안의, 아직 놓지 않은 표를 놓습니다. rec을 주면 되돌릴 때 쓸 수 있게 표를 적어 둡니다. */
  function tlFit(scope, rec) {
    if (!scope || !scope.querySelectorAll) return;
    var q = scope.tagName === 'TABLE' ? [scope] : scope.querySelectorAll('table'), ts = [], i;
    for (i = 0; i < q.length; i++) if (!q[i].hasAttribute('data-tl') && !q[i].__tlx && !q[i].hasAttribute('data-tf')) ts.push(q[i]);
    if (!ts.length) return;
    try { tlRun(ts, S.on); }
    catch (e) { note('tl', e); for (i = 0; i < ts.length; i++) { try { tlReset(ts[i]); ts[i].__tlx = 1; } catch (x) {} } }
    if (rec) for (i = 0; i < ts.length; i++) rec.push(ts[i]);
  }
  function clearTL() {
    if (!S.main) return;
    var l = S.main.getElementsByTagName('table'), a = [], i;
    for (i = 0; i < l.length; i++) a.push(l[i]);
    for (i = 0; i < a.length; i++) if (a[i].hasAttribute('data-tl') || a[i].__tlx) tlReset(a[i]);
  }

  /* ───────────── 표를 화면 폭에 맞추기 ─────────────
     옆으로 넘치는 표만 고칩니다(스크롤 보기·페이지 보기 모두). data-tf="1": 최소 폭과 줄바꿈 금지를 풀고 칸 여백을 줄임.
     그래도 넘치면 2~6단계로 글자를 조금씩 줄입니다. 6단계에서도 넘치면 전처럼 표 안에서 옆으로 밉니다.
     낱말 중간에서 줄을 바꾸지는 않습니다. */
  var TF_MAX = 6;
  function tblOver(t) {
    var p = t.parentNode;
    if (!p || p.nodeType !== 1) return false;
    var st = cs(p), avail = p.clientWidth - px(st.paddingLeft) - px(st.paddingRight);
    return avail > 0 && t.getBoundingClientRect().width > avail + 1;
  }
  function tableFit(scope, rec) {
    if (!scope || !scope.querySelectorAll) return;
    var ts = scope.tagName === 'TABLE' ? [scope] : scope.querySelectorAll('table'), i, k, t;
    for (i = 0; i < ts.length; i++) {
      t = ts[i];
      if (t.hasAttribute('data-tf') || t.hasAttribute('data-tl') || !tblOver(t)) continue;
      k = 1; t.setAttribute('data-tf', '1');
      while (k < TF_MAX && tblOver(t)) { k++; t.setAttribute('data-tf', String(k)); }
      if (rec) rec.push(t);
    }
  }
  function clearTF() {
    if (!S.main) return;
    var l = S.main.querySelectorAll('table[data-tf]');
    for (var i = 0; i < l.length; i++) l[i].removeAttribute('data-tf');
  }

  /* ───────────── 핸드폰에서 도식 맞추기(폭 640px 이하에서만, 컴퓨터 화면은 그대로) ─────────────
     wordFit: 좁은 칸에서 낱말이 중간에 잘려 두 줄이 되면, 같은 줄에 있는 같은 종류의 칸 글자를 함께 조금씩 줄입니다.
     svgFit : 그림(SVG)이 화면 폭에 맞춰 줄면서 그림 속 글자가 12px보다 작아지면 글자만 키웁니다(겹치지 않는 만큼, 1.5배까지).
              키운 글자가 다른 글자와 겹치거나, 원래 들어 있던 상자·그림 밖으로 나가면 덜 키우고, 그래도 안 되면 그대로 둡니다.
     바꾼 것은 rec에 적어 두었다가 undoPF로 글자 하나 다르지 않게 되돌립니다. */
  function narrowNow() { return (window.innerWidth || root.clientWidth) <= 640; }
  /* style 속성을 한 번 써 준 뒤 지워야 브라우저가 빈 style=""을 남기지 않습니다(unshrink와 같은 까닭). */
  function dropStyle(el) { el.setAttribute('style', ''); el.removeAttribute('style'); }
  function keepStyle(el, rec) { if (!el.__pfS) { el.__pfS = 1; rec.push({ el: el, st: el.getAttribute('style') }); } }
  function undoPF(rec) {
    if (!rec) return;
    for (var i = rec.length - 1; i >= 0; i--) {
      var r = rec[i];
      if (r.flag) { r.el.__pfV = 0; continue; }
      if (r.st == null) dropStyle(r.el); else r.el.setAttribute('style', r.st);
      r.el.__pfS = 0;
    }
    rec.length = 0;
  }
  var WRE = /[가-힣]{2,}|[A-Za-zÄÖÜäöüß]{3,}/g;
  function brokenIn(el) {
    var tw = doc.createTreeWalker(el, 4, null, false), n, m, r, rs, i, top;
    while ((n = tw.nextNode())) {
      WRE.lastIndex = 0;
      while ((m = WRE.exec(n.data))) {
        r = rng(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        rs = r.getClientRects(); top = null;
        for (i = 0; i < rs.length; i++) { if (rs[i].width <= 0) continue; if (top == null) top = rs[i].top; else if (Math.abs(rs[i].top - top) > 2) return true; }
      }
    }
    return false;
  }
  function wordFit(scope, rec) {
    if (!scope.querySelectorAll) return;
    var list = scope.querySelectorAll('div,span,b,strong,em,i'), i, j, k, el, done = [];
    for (i = 0; i < list.length; i++) {
      el = list[i];
      /* 이미 맞춘 칸, 페이지 경계에서 이어지는 조각, 문단 속 글자(inline)는 건드리지 않습니다. 좁은 칸(폭 200px 이하)만. */
      if (el.__pfW || el.__pfS || el.closest('table,.gt-tip,.pg-bar,.qg,svg,[data-pg-cont],[data-pg-cut]')) continue;
      var own = false;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && /\S/.test(c.data)) { own = true; break; }
      if (!own) continue;
      /* 글자를 담은 칸: 글자 요소가 inline이면 그것을 감싼 가장 가까운 블록. 그 칸이 좁을 때(200px 이하)만 */
      var cell = el;
      while (cell && cell !== scope && cs(cell).display === 'inline') cell = cell.parentNode;
      if (!cell || cell.nodeType !== 1 || cell.getBoundingClientRect().width > 200 || !brokenIn(el)) continue;
      /* 같은 줄의 같은 종류 칸(부모의 부모 안에서 클래스가 같은 것)을 함께 줄여 크기를 맞춥니다. */
      var box = el.parentNode && el.parentNode.parentNode || el.parentNode, grp = [el];
      if (el.className && box && box.querySelectorAll) {
        var sib = box.querySelectorAll(el.tagName.toLowerCase() + '.' + String(el.className).trim().split(/\s+/).join('.'));
        if (sib.length > 1 && sib.length < 40) grp = Array.prototype.slice.call(sib);
      }
      var base = [];
      for (j = 0; j < grp.length; j++) { grp[j].__pfW = 1; base.push(px(cs(grp[j]).fontSize)); keepStyle(grp[j], rec); }
      for (k = 0.92; k > 0.48; k -= 0.07) {
        for (j = 0; j < grp.length; j++) grp[j].style.fontSize = (base[j] * k).toFixed(2) + 'px';
        var bad = false;
        for (j = 0; j < grp.length && !bad; j++) if (brokenIn(grp[j])) bad = true;
        if (!bad) break;
      }
      done.push(grp);
    }
    for (i = 0; i < done.length; i++) for (j = 0; j < done[i].length; j++) done[i][j].__pfW = 0;
  }
  function inside(a, b, t) { return a.left >= b.left - t && a.right <= b.right + t && a.top >= b.top - t && a.bottom <= b.bottom + t; }
  function hits(a, b) { return a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5; }
  function svgFit(scope, rec) {
    if (!scope.querySelectorAll) return;
    var svgs = String(scope.tagName).toLowerCase() === 'svg' ? [scope] : scope.querySelectorAll('svg'), s, i, j, x;
    for (s = 0; s < svgs.length; s++) {
      var svg = svgs[s], ts = svg.querySelectorAll('text');
      if (!ts.length || svg.__pfV) continue;              /* 이미 살펴본 그림(같은 덩어리를 다시 놓을 때) */
      svg.__pfV = 1; rec.push({ el: svg, flag: true });
      var vb = svg.viewBox && svg.viewBox.baseVal, sr = svg.getBoundingClientRect();
      if (!vb || !vb.width || sr.width <= 0) continue;
      var k = sr.width / vb.width;
      if (k >= 0.98) continue;
      /* 그림 안의 좌표로 잽니다(그림이 페이지 어디에 있든 같은 값). 변형(transform)이 걸린 그림은 그림 왼쪽 위를 기준으로 화면 좌표를 씁니다. */
      var useB = !svg.querySelector('[transform]');
      var box = function (el) {
        var b;
        if (useB) { b = el.getBBox(); return { left: (b.x - vb.x) * k, top: (b.y - vb.y) * k, right: (b.x - vb.x + b.width) * k, bottom: (b.y - vb.y + b.height) * k, width: b.width * k, height: b.height * k }; }
        b = el.getBoundingClientRect(); var o = svg.getBoundingClientRect();
        return { left: b.left - o.left, top: b.top - o.top, right: b.right - o.left, bottom: b.bottom - o.top, width: b.width, height: b.height };
      };
      var sb = { left: 0, top: 0, right: vb.width * k, bottom: vb.height * k };
      var base = [], tb = [], st = [], need = false;
      for (i = 0; i < ts.length; i++) {
        base.push(px(cs(ts[i]).fontSize)); tb.push(box(ts[i])); st.push(ts[i].getAttribute('style'));
        if (base[i] * k < 11.5) need = true;
      }
      if (!need) continue;
      /* 글자마다 원래 들어 있던 가장 작은 상자(rect) */
      var rs = svg.querySelectorAll('rect'), rb = [], cont = [], gap = [];
      for (j = 0; j < rs.length; j++) rb.push(box(rs[j]));
      for (i = 0; i < ts.length; i++) {
        var best = -1, area = 1e12;
        for (j = 0; j < rb.length; j++) { var a = rb[j].width * rb[j].height; if (a < area && inside(tb[i], rb[j], 1)) { best = j; area = a; } }
        cont.push(best);
        /* 상자 테두리와의 원래 여백(4px까지)은 남깁니다. */
        var g0 = best < 0 ? 0 : Math.min(tb[i].left - rb[best].left, rb[best].right - tb[i].right, tb[i].top - rb[best].top, rb[best].bottom - tb[i].bottom);
        gap.push(Math.max(0, Math.min(4, g0)));
      }
      /* 작은 글자부터 하나씩: 1.5배 → 1.35배 → 1.2배 → 1.1배 가운데 겹치지 않는 가장 큰 배율을 고릅니다. */
      var caps = [1.5, 1.35, 1.2, 1.1], cur = tb.slice(0), ord = [];
      for (i = 0; i < ts.length; i++) if (base[i] * k < 11.5) ord.push(i);
      ord.sort(function (a, b) { return base[a] - base[b]; });
      for (var o = 0; o < ord.length; o++) {
        i = ord[o];
        for (x = 0; x < caps.length; x++) {
          var f = Math.min(caps[x], 12 / (base[i] * k));
          if (f <= 1.01) break;
          ts[i].style.fontSize = (base[i] * f).toFixed(2) + 'px';
          var nb = box(ts[i]), ok = inside(nb, sb, 1) && (cont[i] < 0 || inside(nb, rb[cont[i]], 0.5 - gap[i]));
          for (j = 0; j < ts.length && ok; j++) if (j !== i && hits(nb, cur[j]) && !hits(tb[i], tb[j])) ok = false;
          for (j = 0; j < rb.length && ok; j++) if (hits(nb, rb[j]) && !hits(tb[i], rb[j])) ok = false;   /* 원래 닿지 않던 상자에 닿으면 안 됨 */
          if (ok) { cur[i] = nb; break; }
          if (st[i] == null) dropStyle(ts[i]); else ts[i].setAttribute('style', st[i]);
        }
      }
      /* 바꾼 글자는 기록과 함께 다시 매깁니다(되돌릴 수 있게). */
      for (i = 0; i < ts.length; i++) {
        var fz = ts[i].style.fontSize;
        if (!fz || ts[i].getAttribute('style') === st[i]) continue;
        if (st[i] == null) dropStyle(ts[i]); else ts[i].setAttribute('style', st[i]);
        keepStyle(ts[i], rec); ts[i].style.fontSize = fz;
      }
    }
  }
  function phoneFit(scope, rec) {
    if (!narrowNow() || !scope) return;
    try { wordFit(scope, rec); } catch (e) { note('wordFit', e); }
    try { svgFit(scope, rec); } catch (e) { note('svgFit', e); }
  }

  /* ───────────── 스크롤 보기의 문제 선지 ─────────────
     핸드폰 폭(640px 이하)의 스크롤 보기에서도 선지를 2×2로 놓습니다. 다만 선지 하나라도 반 폭에서 한 줄에 다 들어가지 않으면
     (문장처럼 긴 선지) 그 문제는 한 줄에 하나씩(1×4) 놓습니다. 넓은 화면은 교재의 원래 배치 그대로입니다.
     페이지 보기에 들어갈 때는 표시(data-sq)를 지우고, 나올 때 다시 정합니다. */
  var SQ = { key: '', t: 0, ro: null, pf: [], tk: '', tf: 0 };
  function clearSQ() {
    if (!S.main) return;
    var l = S.main.querySelectorAll('.qg[data-sq]');
    for (var i = 0; i < l.length; i++) l[i].removeAttribute('data-sq');
    clearTF();
    clearTL();
    undoPF(SQ.pf);
    SQ.key = ''; SQ.tk = '';
  }
  function scrollQuiz(force) {
    if (S.on || !S.main) return;
    var list = S.mounted ? S.main.querySelectorAll('.qg') : [], i, j;          /* 선지 배치는 교재의 과에서만(연습문제·부록은 그대로), 표는 어디서나 */
    var narrow = (window.innerWidth || root.clientWidth) <= 640, tn = S.main.getElementsByTagName('table').length;
    /* 표 배치(tlFit)를 맨 먼저 합니다. 화면 폭·글자 크기가 바뀌었으면 처음부터 다시, 그 밖에는 새로 들어온 표만 놓습니다.
       여기까지는 화면에 놓인 크기를 읽지 않습니다 — 읽으면 표를 고치기 전에 문서를 한 번 더 놓게 됩니다(표가 157개인 부록에서 느려짐). */
    var tk = (window.innerWidth || 0) + '|' + cs(S.main).fontSize + '|' + tn + '|' + location.hash, tchg = tk !== SQ.tk;
    if (tn) {
      if (tchg || SQ.tf) { clearTF(); clearTL(); }
      SQ.tf = 0;
      tlFit(S.main, null);
    }
    SQ.tk = tk;
    var key = S.main.clientWidth + '|' + cs(S.main).fontSize + '|' + narrow + '|' + list.length + '|' + tn + '|' + location.hash;
    if (!force && key === SQ.key && !tchg) return;
    SQ.key = key;
    undoPF(SQ.pf);
    if (tn) tableFit(S.main, null);
    phoneFit(S.main, SQ.pf);
    for (i = 0; i < list.length; i++) {
      var g = list[i], bs = g.children, n = bs.length, ok = narrow && n >= 2 && !g.classList.contains('qg1');
      if (!ok) { g.removeAttribute('data-sq'); continue; }
      /* 답을 고른 뒤의 모양(굵은 글자·테두리)과 상관없이 같은 배치가 나오도록, 답하기 전 모양으로 잽니다.
         선지마다 글을 한 줄로 늘어놓았을 때 반 폭 칸에 들어가야 2×2, 하나라도 넘치면(긴 문장) 1×4입니다. */
      var qi = g.parentNode, qc = qi.className, bc = [];
      qi.className = qc.replace(/\bdone\b/g, '');
      for (j = 0; j < n; j++) { bc.push(bs[j].className); bs[j].className = 'qo'; }
      g.setAttribute('data-sq', '2');
      for (j = 0; j < n && ok; j++) {
        var b = bs[j], st = cs(b), rr = rng();
        rr.selectNodeContents(b);
        var tw = 0, rs = rr.getClientRects();
        for (var z = 0; z < rs.length; z++) tw += rs[z].width;
        if (tw > b.getBoundingClientRect().width - px(st.paddingLeft) - px(st.paddingRight) - px(st.borderLeftWidth) - px(st.borderRightWidth) + 0.5) ok = false;
      }
      if (!ok) g.setAttribute('data-sq', '1');
      qi.className = qc;
      for (j = 0; j < n; j++) bs[j].className = bc[j];
    }
  }
  /* 지금 재고, 글꼴이 아직 오는 중이면 다 온 뒤에 한 번 더 잽니다(글꼴마다 글자 폭이 다름). */
  function scrollQuizNow() {
    /* 글꼴이 아직 오는 중에 놓은 표는 글자 폭이 달라지므로, 다 온 뒤에 처음부터 다시 놓습니다. */
    var pending = !!(doc.fonts && doc.fonts.status && doc.fonts.status !== 'loaded');
    try { scrollQuiz(true); } catch (e) {}
    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) doc.fonts.ready.then(function () { if (pending) SQ.tf = 1; try { scrollQuiz(true); } catch (e) {} });
  }
  function scrollQuizSoon() { clearTimeout(SQ.t); SQ.t = setTimeout(function () { scrollQuiz(false); }, 120); }
  function watchSQ() {
    window.addEventListener('resize', scrollQuizSoon);
    /* 스크롤 보기에서 답을 고르면 풀이(그 안의 그림·칸)가 나타나므로 다시 맞춥니다. */
    doc.addEventListener('click', function (e) {
      if (S.on || !e.target || !e.target.closest || !e.target.closest('.qo')) return;
      clearTimeout(SQ.t); SQ.t = setTimeout(function () { try { scrollQuiz(true); } catch (er) {} }, 60);
    }, true);
    if (doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', function () { clearTimeout(SQ.t); SQ.t = setTimeout(function () { SQ.tf = 1; scrollQuiz(true); }, 120); });
    /* 글자 크기를 바꾸면 본문 높이가 달라지므로, 그때 다시 잽니다(같은 폭·글자 크기면 아무것도 하지 않음). */
    if (window.ResizeObserver && S.main) { SQ.ro = new ResizeObserver(scrollQuizSoon); SQ.ro.observe(S.main); }
  }

  function enterPage(how, pos) {
    if (S.on || !S.main || !S.mounted || S.failed) return;
    var main = S.main, i;
    try {
      var top = how === 'auto' && SP.el && doc.documentElement.contains(SP.el) ? SP.el : (how ? topElement() : null);
      SP.el = null;
      measureGeo();
      setTopVar();
      clearSQ();
      root.classList.add('pg-on');
      S.orig = [];
      for (var c = main.firstChild; c; c = c.nextSibling) S.orig.push(c);
      var hold = doc.createDocumentFragment();
      for (i = 0; i < S.orig.length; i++) hold.appendChild(S.orig[i]);
      var stage = mk('div', 'pg-stage'), fx = mk('div', 'pg-fx');
      S.flap = mk('div', 'pg-flap'); S.s1 = mk('div', 'pg-s1'); S.s2 = mk('div', 'pg-s2');
      fx.appendChild(S.s1); fx.appendChild(S.s2); fx.appendChild(S.flap);
      stage.appendChild(fx);
      main.appendChild(stage);
      S.stage = stage; S.fx = fx;
      var h1 = null, big = null;
      for (i = 0; i < S.orig.length; i++) if (S.orig[i].nodeType === 1 && is(S.orig[i], 'header')) { h1 = S.orig[i].querySelector('h1'); big = S.orig[i].querySelector('.lk-big'); }
      S.lesson = textOf(h1) || doc.title;
      S.kick = big ? 'Lektion ' + textOf(big) : '';
      stage.addEventListener('touchstart', onTS, { passive: true });
      stage.addEventListener('touchmove', onTM, { passive: false });
      stage.addEventListener('touchend', onTE);
      stage.addEventListener('touchcancel', onTC);
      stage.addEventListener('click', onClick);
      stage.addEventListener('wheel', onWheel, { passive: false });
      stage.addEventListener('focusin', onTipEvent);
      stage.addEventListener('mouseover', onTipEvent);
      stage.addEventListener('mousemove', wakeTips);
      S.on = true; S.ready = false; S.cur = 0;
      paginateFrom(how ? null : anchorOfRatio(pos), top);
      if (how && (window.pageYOffset || 0) > 0) jumpScroll(0);
      /* 처음 한 번 넘기는 법을 알려 줍니다. 읽던 곳에서 이어 열 때는 앱의 '읽던 곳으로 이동했어요' 알림과 겹치므로 다음으로 미룹니다. */
      if (!S.printing && !hinted && !lsGet(KEY_HINT) && (how || !(pos > 0))) {
        hinted = true; lsSet(KEY_HINT, '1');
        var coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
        toast(coarse ? '옆으로 밀거나 화면 좌우 가장자리를 누르면 페이지가 넘어가요' : '방향키(← →)나 마우스 휠, 아래 화살표 버튼으로 페이지를 넘겨요', 5200);
      }
    } catch (err) { fail(err); }
  }
  /* 앱의 과 머리줄(위 띠) 높이만큼 종이를 아래로 내립니다. */
  function setTopVar() {
    var bar = doc.querySelector('#lesson > .sx-bar'), h = bar ? bar.offsetHeight : 0;
    root.style.setProperty('--pg-top', (h > 0 ? h : 58) + 'px');
  }
  function exitPage(keep) {
    if (!S.main) return;
    bgStop();
    try { finishTurn(); } catch (e) {}
    closePanels();
    if (UI.toast) UI.toast.classList.remove('pg-open');
    var place = null, topEl = null;
    try { if (keep === true && S.on && S.ready && S.cur > 0) { place = anchorOf(S.cur); topEl = S.focus && S.stage && S.stage.contains(S.focus) ? S.focus : pageTop(S.leaves[S.cur]); } } catch (e) {}
    if (S.orig) {
      var hold = doc.createDocumentFragment();
      try { gather(hold); } catch (e) { for (var i = 0; i < S.orig.length; i++) hold.appendChild(S.orig[i]); }
      if (S.stage && S.stage.parentNode) S.stage.parentNode.removeChild(S.stage);
      S.main.appendChild(hold);
    }
    P = null;
    S.stage = null; S.orig = null; S.leaves = []; S.on = false; S.ready = false; S.done = false;
    root.classList.remove('pg-on');
    root.style.removeProperty('--pg-top');
    scrollQuizNow();                                 /* 스크롤 모양으로 돌아온 뒤에 잽니다 */
    try {                                            /* 보던 자리를 화면 위쪽에 맞춥니다(앱의 머리줄 아래) */
      var r = topEl ? topEl.getBoundingClientRect() : null, blk = place ? S.blocks[place.i] : null;
      var off = (S.barH || 58) + 14;
      if (r && (r.width || r.height)) jumpScroll((window.pageYOffset || 0) + r.top - off);
      else if (blk) { r = blk.getBoundingClientRect(); jumpScroll((window.pageYOffset || 0) + r.top + (place.n > 1 ? r.height * place.o / place.n : 0) - off); }
      SP.el = topEl || blk; SP.hold = now() + 700;
    } catch (e) {}
    try { window.dispatchEvent(new Event('resize')); } catch (e) {}
  }
  /* 화면 크기나 글자 크기가 바뀌면, 보던 자리를 지킨 채 처음부터 다시 나눕니다. */
  function repaginate() {
    if (!S.on || !S.stage) return;
    try {
      finishTurn();
      bgStop();
      var a = S.ready ? anchorOf(S.cur) : anchorOfRatio(S.keep);
      /* 지금 페이지 맨 위에 놓인 요소(문제 하나, 문단 하나)를 기억해 두었다가, 다시 나눈 뒤 그 요소가 있는 페이지를 엽니다. */
      var fo = S.focus, ft = S.focusT;
      var top = S.ready && S.cur > 0 ? (fo && S.stage.contains(fo) ? fo : pageTop(S.leaves[S.cur])) : null;
      S.ready = false;
      gather(doc.createDocumentFragment());
      paginateFrom(a, top);
      if (fo && S.on && S.ready && leafIndex(fo) === S.cur) { S.focus = fo; S.focusT = ft; updateUI(); }
    } catch (err) { fail(err); }
  }

  var rsT = 0;
  function onResize() {
    clearTimeout(rsT);
    rsT = setTimeout(function () {
      if (S.printing || S.failed || !S.mounted) return;
      var want = wantPage();
      if (S.on) setTopVar();
      if (want && !S.on) { enterPage('auto'); return; }
      if (!want && S.on) { exitPage(true); return; }
      if (S.on && S.stage && (Math.abs(S.stage.clientWidth - S.sizeW) > 1 || Math.abs(S.stage.clientHeight - S.sizeH) > 1)) repaginate();
    }, 160);
  }

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    S.main = doc.getElementById('lx-main');
    if (!S.main) return;
    buildChrome();
    watchSQ();
    doc.addEventListener('keydown', onKey);
    window.addEventListener('resize', function () { SP.hold = now() + 700; onResize(); });
    window.addEventListener('orientationchange', function () { SP.hold = now() + 700; onResize(); });
    window.addEventListener('scroll', trackScroll, { passive: true });
    /* 인쇄할 때는 원래의 긴 모양으로 되돌렸다가, 끝나면 보던 자리에서 다시 페이지로 나눕니다. */
    window.addEventListener('beforeprint', function () { if (S.on) { S.printing = true; S.keep = S.ready ? ratioOfPage(S.cur) : S.keep; exitPage(); } });
    window.addEventListener('afterprint', function () { if (S.printing) { if (S.mounted && wantPage()) enterPage(undefined, S.keep); S.printing = false; } });
    /* 글꼴이 늦게 도착하면 글줄 높이가 달라지므로, 다 받은 뒤에 한 번 더 나눕니다. */
    if (doc.fonts && doc.fonts.addEventListener) doc.fonts.addEventListener('loadingdone', function () { if (S.on) onResizeForce(); });
  }
  var ffT = 0;
  function onResizeForce() { clearTimeout(ffT); ffT = setTimeout(function () { if (S.on && !T.on) repaginate(); }, 120); }

  /* ───────────── 앱(index.html)과 이어지는 곳 ─────────────
     mount(pos): 앱이 교재의 과를 #lx-main에 막 넣었을 때 부릅니다. pos는 읽던 비율(없으면 처음부터).
     unmount(): 과에서 나갈 때(목차·다른 과·연습문제로 갈 때) 부릅니다. 그 뒤에 앱이 #lx-main을 비웁니다. */
  function mount(pos) {
    try { boot(); } catch (err) { note('boot', err); }
    if (!S.main || !UI.bar) return;
    if (S.on) exitPage(false);
    S.mounted = true; S.failed = false; S.geo = null; SP.el = null;
    S.keep = pos > 0 ? pos : 0;
    if (UI.pb) UI.pb.hidden = false;
    if (wantPage()) enterPage(undefined, pos);
    scrollQuizNow();
    if (INFO) setTimeout(showInfo, 400);
  }
  function unmount() {
    if (S.on) exitPage(false);
    S.mounted = false; S.failed = false; S.geo = null; SP.el = null;
    if (UI.pb) UI.pb.hidden = true;
    if (UI.toast) UI.toast.classList.remove('pg-open');
  }

  /* 다른 스크립트에서 쓸 수 있는 작은 창구 */
  window.SodaPager = {
    mount: mount,
    unmount: unmount,
    /* 지금 페이지가 과 전체에서 어디쯤인지(0…1, 스크롤 보기의 '읽은 비율'과 같은 뜻). 페이지 보기가 아니면 null */
    ratio: function () { return S.on && S.ready ? ratioOfPage(S.cur) : null; },
    isOn: function () { return S.on && S.ready; },
    isDone: function () { return S.on && S.ready && S.done; },
    count: function () { return avail(); },
    current: function () { return S.cur; },
    go: function (p) { go(p); },
    turn: function (dir) { turn(dir < 0 ? -1 : 1); },
    finish: function () { if (!S.on) return; try { runUntil(null); if (S.ready && !T.on) show(S.cur, true); } catch (err) { fail(err); } },
    refresh: function () { repaginate(); },
    fit: function () { try { boot(); } catch (e) {} try { scrollQuiz(true); } catch (err) { note('fit', err); } },
    enter: function () { setView('page'); enterPage('user'); },
    exit: function () { setView('scroll'); exitPage(true); }
  };

  /* ───────────── 확인 화면(?view=info) ───────────── */
  function infoLines() {
    var w = window.innerWidth || root.clientWidth || 0, h = window.innerHeight || root.clientHeight || 0;
    var v = getView(), auto = !!(mq && mq.matches), on = S.on && S.ready, why, err = lastErr, L = [];
    if (!err) { try { err = JSON.parse(lsGet(KEY_ERR) || 'null'); } catch (e) { err = null; } }
    if (on) why = '페이지 보기가 켜져 있어요.';
    else if (S.failed) why = '페이지로 나누다가 오류가 나서 스크롤 보기로 돌아왔어요.';
    else if (!S.main || !S.mounted) why = '교재의 과를 연 화면에서만 페이지 보기를 써요(목차·연습문제·부록은 스크롤). 과를 하나 연 뒤에 다시 확인하세요.';
    else if (TRIAL && v === null) why = '시험 운영 중이라 이 기기에서는 꺼져 있어요.';
    else if (v === 'scroll') why = '이 기기에서 "스크롤"을 골라 두어 스크롤 보기로 열려요.';
    else if (v !== 'page' && !auto) why = w > 820 ? '화면 폭이 ' + w + 'px라서 스크롤 보기로 열려요(자동 기준: 820px 이하).' : '화면 높이가 ' + h + 'px라서 스크롤 보기로 열려요(자동 기준: 440px 이상).';
    else why = '페이지 보기를 여는 중이거나 아직 열리지 않았어요.';
    var vv = window.visualViewport, sc = window.screen || {}, fs = '', T0, r, tw;
    try {
      if (S.main) {
        tw = doc.createTreeWalker(on && S.leaves[S.cur] ? S.leaves[S.cur].body : S.main, 4, null, false);
        while ((T0 = tw.nextNode())) if (T0.length > 30 && /\S/.test(T0.data)) break;
        if (T0) { r = probe(T0, 0, Math.min(T0.length - 1, 30)); fs = cs(T0.parentNode).fontSize + ', 글자 상자 ' + (r ? Math.round((r.r.bottom - r.r.top) * 10) / 10 : '?') + 'px'; }
      }
    } catch (e) {}
    L.push(['상태', why]);
    L.push(['화면', w + '×' + h + ' · 기기 ' + (sc.width || '?') + '×' + (sc.height || '?') + ' · 배율 ' + (Math.round((window.devicePixelRatio || 1) * 1000) / 1000) + (vv && vv.scale ? ' · 확대 ' + Math.round(vv.scale * 100) / 100 : '') + ' · ' + (h >= w ? '세로' : '가로')]);
    L.push(['자동 기준', '폭 820px 이하 ' + (w <= 820 ? '맞음' : '아님') + ' · 높이 440px 이상 ' + (h >= 440 ? '맞음' : '아님')]);
    L.push(['고른 방식', (v === 'page' ? '페이지' : v === 'scroll' ? '스크롤' : v ? v : '없음(자동)') + (canStore ? '' : ' · 저장소를 쓸 수 없음')]);
    L.push(['페이지', on ? (S.cur + 1) + ' / ' + avail() + (S.done ? '' : '…') : '-']);
    L.push(['글자', fs || '-']);
    L.push(['최근 오류', err ? [err.t, err.w, err.m, '화면 ' + err.v, err.p, err.b, err.s].join(' · ') : '없음']);
    L.push(['스크립트', BUILD + (TRIAL ? ' · 시험 운영' : '')]);
    L.push(['주소', location.pathname + location.search + location.hash]);
    L.push(['브라우저', navigator.userAgent]);
    return L;
  }
  function showInfo() {
    try {
      var box = doc.getElementById('pg-info'), L = infoLines(), h, i;
      if (!box) {
        box = mk('div'); box.id = 'pg-info';
        box.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:2147483000;max-width:560px;max-height:88%;margin:0 auto;overflow:auto;box-sizing:border-box;padding:14px 16px;border-radius:14px;'
          + 'background:#fff;color:#15171c;font:13px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans KR",sans-serif;text-align:left;word-break:break-all;'
          + 'box-shadow:0 10px 44px rgba(0,0,0,.5);-webkit-user-select:text;user-select:text;visibility:visible';
        (doc.body || root).appendChild(box);
        box.addEventListener('click', onInfoClick);
      }
      var bt = function (a, t) { return '<button type="button" data-i="' + a + '" style="min-height:38px;padding:0 12px;border:1px solid #c9ccd6;border-radius:9px;background:#f4f5f8;color:#15171c;font:600 13px/1 inherit;font-family:inherit">' + t + '</button>'; };
      h = '<div style="font-size:15px;font-weight:800;margin-bottom:6px">페이지 보기 확인 화면</div>';
      for (i = 0; i < L.length; i++) h += '<div style="margin:3px 0"><b style="color:#384568">' + esc(L[i][0]) + '</b> · ' + esc(L[i][1]) + '</div>';
      h += '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' + bt('page', '페이지 보기로 열기') + bt('scroll', '스크롤 보기로') + bt('auto', '자동으로') + bt('copy', '내용 복사') + bt('close', '닫기') + '</div>';
      box.innerHTML = h;
    } catch (e) {}
  }
  function onInfoClick(e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-i]') : null, a = b ? b.getAttribute('data-i') : '';
    if (!a) return;
    if (a === 'close') { var box = doc.getElementById('pg-info'); if (box && box.parentNode) box.parentNode.removeChild(box); return; }
    if (a === 'copy') {
      var L = infoLines(), t = [], i;
      for (i = 0; i < L.length; i++) t.push(L[i][0] + ': ' + L[i][1]);
      try { navigator.clipboard.writeText(t.join('\n')).then(function () { b.textContent = '복사했어요'; }, function () { b.textContent = '복사하지 못했어요'; }); } catch (x) { b.textContent = '복사하지 못했어요'; }
      return;
    }
    if (a === 'page') { setView('page'); S.failed = false; if (!S.on) enterPage('user'); }
    else if (a === 'scroll') { setView('scroll'); if (S.on) exitPage(true); }
    else if (a === 'auto') { setView(null); S.failed = false; onResize(); }
    setTimeout(showInfo, 500);
  }

  function safeBoot() {
    try { boot(); } catch (err) { note('boot', err); }
    if (INFO) { showInfo(); setTimeout(showInfo, 1500); setTimeout(showInfo, 4500); }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', safeBoot); else safeBoot();
})();
