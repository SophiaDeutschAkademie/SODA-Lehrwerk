/* SODA Lehrwerk · 하단 탭 — 학습 앱의 표지와 목록 화면 아래에 목차의 다섯 탭(홈 · 교재·문법 · 훈련 · 단어 · 시험)을 보입니다. README 「목차의 다섯 탭」
   쓰는 법   앱 페이지에 <script id="soda-tabs-js" src="../assets/lern/tabs.js" async></script> 한 줄(?v= 없이. python3 tools/lern_build.py tabs 가 넣음)
   보이는 때  폭 900px 이하(핸드폰 · 태블릿 세로)이고, 아래 SHOW 에 적힌 표지 · 목록 화면일 때만.
             글 읽기 · 문제 풀이 · 카드 · 음성 연습 화면에서는 숨깁니다. 새 화면을 만들었을 때 SHOW 에 적지 않으면 탭이 나오지 않을 뿐 다른 것은 그대로입니다.
             글자를 쓰는 칸에 초점이 있을 때(자판이 올라왔을 때)도 숨깁니다.
             홈 화면에 앱 하나만 추가해 연 창(예: Vokalab 아이콘)에서도 숨깁니다. 다른 자료로 가면 그 앱의 창을 벗어나고, 아이폰에서는 기록이 따로 저장될 수 있기 때문입니다.
             Lehrwerk 를 홈 화면에 추가해 연 창에서는 보입니다(목차를 연 창에는 sessionStorage 'soda-lw' 가 남음).
   컴퓨터    폭 901px 이상에서는 아무것도 보이지 않습니다(목차의 탭은 위쪽 띠에 있고, 앱에서는 집 모양 버튼으로 목차에 감).
   목차      루트 index.html 은 이 파일을 쓰지 않고 같은 탭을 직접 둡니다. 이름 · 순서 · 아이콘(TABS)을 바꾸면 index.html 의 #soda-tabs 도 같게 고칩니다
             (node tools/lern-test/tabs.test.js 가 두 곳이 같은지, 앱마다 어느 화면에서 보이는지 봅니다).
   이 파일은 아무 값도 저장하지 않습니다(읽는 것은 위의 'soda-lw' 하나). */
(function (W, D) {
  'use strict';
  /* [목차 주소의 # 뒤, 이름, 아이콘(24×24 선)] */
  var TABS = [
    ['inhalt', '홈', 'M4 11.2L12 4l8 7.2M6 9.8V20h12V9.8M10 20v-5.5h4V20'],
    ['grammatik', '교재·문법', 'M12 6.6C10 5 7 4.5 4 4.8v13.4c3-.3 6 .2 8 1.8 2-1.6 5-2.1 8-1.8V4.8c-3-.3-6 .2-8 1.8zM12 6.6V20'],
    ['training', '훈련', 'M4 15v-3a8 8 0 0 1 16 0v3M4 15.2c0-1 .7-1.7 1.6-1.7h.6c.9 0 1.6.7 1.6 1.7v3.1c0 1-.7 1.7-1.6 1.7h-.6c-.9 0-1.6-.7-1.6-1.7zM16.2 15.2c0-1 .7-1.7 1.6-1.7h.6c.9 0 1.6.7 1.6 1.7v3.1c0 1-.7 1.7-1.6 1.7h-.6c-.9 0-1.6-.7-1.6-1.7z'],
    ['wortschatz', '단어', 'M6.5 8h8A2.5 2.5 0 0 1 17 10.5v7a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 4 17.5v-7A2.5 2.5 0 0 1 6.5 8zM8 4.5h9A3 3 0 0 1 20 7.5V16'],
    ['modelltest', '시험', 'M7.5 4.5h9A2.5 2.5 0 0 1 19 7v11.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5V7a2.5 2.5 0 0 1 2.5-2.5zM9.5 3h5v3h-5zM8.8 13.7l2.3 2.3 4.2-4.6']
  ];
  /* 화면을 알아보는 두 가지 방법. hash: 주소의 # 뒤가 맞을 때, seen: 그 요소가 화면에 있을 때 */
  function hash(re) { return function () { return re.test(W.location.hash.replace(/^#\/?/, '')); }; }
  function seen(sel) {
    return function () {
      var l = D.querySelectorAll(sel), i;
      for (i = 0; i < l.length; i++) if (l[i].getClientRects().length) return true;
      return false;
    };
  }
  function always() { return true; }
  var LEVELS = /^(levels|a1|a2|b1|b2|c1)?$/;
  /* 폴더: [목차의 어느 탭에 든 자료인가, 하단 탭을 보일 화면] */
  var SHOW = {
    grammatik: ['grammatik', hash(/^(inhalt|c1|uebungen(\/liste)?)?$/)],
    formentrainer: ['grammatik', hash(/^(liste)?$/)],
    fehlerklinik: ['grammatik', hash(/^(liste)?$/)],
    pdf: ['inhalt', always],
    nachschlagen: ['grammatik', always],
    satzwerkstatt: ['grammatik', hash(/^(liste(\/[a-z]+)?)?$/)],
    kinder: ['grammatik', hash(/^(cover|toc)?$/)],
    jugend: ['grammatik', always], basis: ['grammatik', always], studium: ['grammatik', always], beruf: ['grammatik', always],
    lesetraining: ['training', hash(LEVELS)],
    schreibtraining: ['training', hash(LEVELS)],
    sprechtraining: ['training', hash(/^(levels|guide|a1|a2|b1|b2|c1|mz)?$/)],
    diktattraining: ['training', hash(/^(levels|guide|record|a1|a2|b1|b2|c1)?$/)],
    nuancentraining: ['training', hash(/^([a-z0-9-]+|sets\/[a-z]+)?$/)],
    hoertraining: ['training', seen('#app[data-screen="cover"],#app[data-screen="levels"],#app[data-screen="home"],#app[data-screen="texts"]')],
    vokalab: ['wortschatz', seen('#v-cover,#hub .l4-wrap,#hub .wks,#hub #in-name')],
    praepositionen: ['wortschatz', seen('#cover,#listWrap')],
    praefixe: ['wortschatz', seen('#cover,#listWrap')],
    'verben-mit-praepositionen': ['wortschatz', seen('#v-cover,#v-levels,#v-sets')],
    'nomen-verb-verbindungen': ['wortschatz', seen('#v-cover,#v-levels,#v-sets')],
    redemittel: ['wortschatz', seen('#v-cover')],
    'kuerze-wuerze': ['wortschatz', seen('#v-cover,#v-home')],
    'business-deutsch': ['wortschatz', seen('#v-cover,#v-home')],
    wiederholung: ['inhalt', hash(/^$/)], 'meine-woerter': ['inhalt', always], 'mein-lernen': ['inhalt', always], suche: ['inhalt', always],
    lernmethoden: ['grammatik', hash(/^(inhalt)?$/)]
  };
  /* 목록 주소 그대로 시작하는 문제 풀이(오류 클리닉 · 문장 강화 · 오늘 복습): 아래쪽 띠나 「그만하기」 단추가 보이면 어느 앱에서든 숨깁니다 */
  var BUSY = seen('.ft-foot,.nu-foot,[data-act="quit"]');

  if (typeof module === 'object' && module.exports) { module.exports = { TABS: TABS, SHOW: SHOW }; return; }
  if (W.__sodaTabs) return;
  W.__sodaTabs = 1;
  try { if (W.top !== W) return; } catch (e) { return; }
  /* 저장소 루트(…/SODA-Lehrwerk/): 이 파일의 주소에서 assets/lern/tabs.js 를 뺀 것 */
  var me = D.currentScript && D.currentScript.src || '', cut = me.indexOf('assets/lern/tabs.js'), root = '';
  if (cut < 0 || !W.matchMedia) return;
  try { root = new URL(me.slice(0, cut)).pathname; } catch (e) { return; }
  if (W.location.pathname.lastIndexOf(root, 0) !== 0) return;
  var here = SHOW[W.location.pathname.slice(root.length).split('/')[0]];
  if (!here) return;
  /* 홈 화면에 앱 하나만 추가해 연 창 */
  try { if ((W.navigator.standalone || W.matchMedia('(display-mode: standalone)').matches) && !W.sessionStorage.getItem('soda-lw')) return; } catch (e) {}

  /* 앱마다 a · nav 에 준 모양이 섞이지 않게 all:unset 으로 비우고 다시 정합니다. 색은 다크 모드 버튼이 다는 html[data-theme] 를 따릅니다 */
  var CSS = '#soda-tabs{all:unset;--c:#666;--on:#384568;--pill:#ECEDF3;--bg:#fff;--bd:#E0E0DB;position:fixed;left:0;right:0;bottom:0;z-index:38;box-sizing:border-box;display:flex;justify-content:center;' +
    'padding:6px max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));border-top:1px solid var(--bd);background:var(--bg);' +
    "font-family:'SODA Deutsch','Pretendard Variable',Pretendard,'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif}" +
    'html[data-theme="dark"] #soda-tabs{--c:#A9B0BA;--on:#AEB9DD;--pill:#2B3550;--bg:#1B2028;--bd:#2A313B}' +
    '#soda-tabs[hidden]{display:none!important}' +
    '#soda-tabs a{all:unset;flex:1 1 0;min-width:0;max-width:124px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:3px;min-height:50px;border-radius:12px;color:var(--c);cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '#soda-tabs a[aria-current]{color:var(--on)}#soda-tabs a:focus-visible{outline:3px solid #9DA6C6;outline-offset:2px}' +
    '#soda-tabs i{all:unset;display:grid;place-items:center;width:54px;height:28px;border-radius:14px}#soda-tabs a[aria-current] i{background:var(--pill)}' +
    '#soda-tabs svg{display:block;width:22px;height:22px;margin:0;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '#soda-tabs span{all:unset;font-size:11.5px;font-weight:700;line-height:1.3;letter-spacing:-.01em;white-space:nowrap}' +
    /* 탭에 가리지 않게 아래를 비움. 화면 높이에 맞춘 표지(.uc · .cover)는 탭 높이만큼 줄이고, 화면에 고정된 상자(Vokalab 의 #hub)는 탭 위에서 끝냄 */
    'html.soda-tabs-on{--soda-tabs:calc(65px + max(0px,env(safe-area-inset-bottom) - 8px))}html.soda-tabs-on body{padding-bottom:var(--soda-tabs)!important}' +
    'html.soda-tabs-on .uc,html.soda-tabs-on .cover{min-height:calc(100vh - var(--soda-tabs))!important;min-height:calc(100svh - var(--soda-tabs))!important}' +
    'html.soda-tabs-on #hub{bottom:var(--soda-tabs)!important}' +
    /* 핸드폰을 옆으로 눕혔을 때: 아이콘 옆에 글자를 놓아 탭을 낮게 */
    '@media (max-height:480px){#soda-tabs{padding-top:3px;padding-bottom:max(3px,env(safe-area-inset-bottom))}#soda-tabs a{flex-direction:row;justify-content:center;gap:4px;min-height:44px}#soda-tabs i{width:36px}html.soda-tabs-on{--soda-tabs:calc(51px + env(safe-area-inset-bottom))}}' +
    '@media print{#soda-tabs{display:none!important}html.soda-tabs-on body{padding-bottom:0!important}}';

  var mq = W.matchMedia('(max-width:900px)'), html = D.documentElement, nav = null, tick = 0, typing = false, eye = null;
  function build() {
    var st = D.createElement('style');
    st.id = 'soda-tabs-css'; st.textContent = CSS;
    D.head.appendChild(st);
    nav = D.createElement('nav');
    nav.id = 'soda-tabs'; nav.hidden = true; nav.setAttribute('aria-label', 'Lehrwerk 메뉴');
    nav.innerHTML = TABS.map(function (t) {
      return '<a href="' + root + '#' + t[0] + '"' + (t[0] === here[0] ? ' aria-current="true"' : '') + '><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + t[2] + '"/></svg></i><span>' + t[1] + '</span></a>';
    }).join('');
    D.body.appendChild(nav);
  }
  function check() {
    tick = 0;
    var on = false;
    try { on = mq.matches && !typing && !BUSY() && !!here[1](); } catch (e) { on = false; }
    if (!nav) { if (!on) return; build(); }
    if (nav.hidden === !on) return;
    nav.hidden = !on;
    html.classList.toggle('soda-tabs-on', on);
  }
  function soon() { if (!tick) tick = W.requestAnimationFrame ? W.requestAnimationFrame(check) : W.setTimeout(check, 16); }
  /* 화면이 바뀌는 것을 지켜봅니다(폭이 넓을 때는 보지 않음) */
  function watch() {
    if (mq.matches && !eye && W.MutationObserver) {
      eye = new MutationObserver(soon);
      eye.observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class', 'style', 'data-screen'] });
    } else if (!mq.matches && eye) { eye.disconnect(); eye = null; }
    soon();
  }
  function field(e) { var t = e.target; return !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) ? !/^(button|submit|reset|checkbox|radio|range|file|color|image)$/i.test(t.type || '') : !!t.isContentEditable); }
  function start() {
    D.addEventListener('focusin', function (e) { typing = field(e); soon(); });
    D.addEventListener('focusout', function () { W.setTimeout(function () { typing = field({ target: D.activeElement }); soon(); }, 120); });
    W.addEventListener('hashchange', soon);
    W.addEventListener('popstate', soon);
    W.addEventListener('pageshow', soon);
    if (mq.addEventListener) mq.addEventListener('change', watch); else if (mq.addListener) mq.addListener(watch);
    watch();
  }
  if (D.body && D.readyState !== 'loading') start(); else D.addEventListener('DOMContentLoaded', start);
})(typeof window !== 'undefined' ? window : globalThis, typeof document !== 'undefined' ? document : null);
