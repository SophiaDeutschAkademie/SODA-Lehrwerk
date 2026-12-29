/* 목차의 다섯 탭 시험: node tools/lern-test/tabs.test.js
   - 루트 index.html 의 탭(#soda-tabs)과 학습 앱의 하단 탭(assets/lern/tabs.js 의 TABS)이 이름 · 순서 · 아이콘까지 같은지
   - 목차의 탭마다 든 자료가 하단 탭에서도 같은 탭으로 켜지는지, 하단 탭 태그가 앱 페이지와 그 틀에 들어 있는지
   - 하단 탭이 표지 · 목록 화면에서만 보이는지(주소로 가리는 앱)
   - 컴퓨터 화면(폭 1240px 이상)의 경계가 스타일과 스크립트에서 같은지, 위쪽 띠의 링크 자리와 돋보기(검색)가 있는지
   - 컴퓨터 화면의 자료 탭 여섯 개(#dt: 교재 · 문법 · 훈련 · 단어 · 시험 · 연구)가 칸(.tp) · 묶음(data-dt) · 탭 스크립트와 맞는지
   - 단어 암기 랭킹에 실제 학습자의 줄만 나오는지(v 가 붙은 줄은 내지 않음), 전체 평균을 내지 않는지
   - NEW 표시: 모든 칸에 바뀐 날(data-upd)이 있는지, 화면에 날짜가 나오지 않는지, 3일의 경계가 맞는지, 공부법 목록의 NEW 와 어긋나지 않는지
   - 글씨와 줄 모양, 강조 칸의 색이 서로 맞는지
   - 시험: 기관의 이름이 상자마다 한 번만 나오는지(레벨이 여럿이면 상자 머리, 하나뿐이면 그 줄) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
globalThis.location = { hash: '' };
const { TABS, SHOW } = require(path.join(ROOT, 'assets/lern/tabs.js'));
let n = 0, bad = 0;
function ok(c, msg) { n++; if (!c) { bad++; console.log('✗ ' + msg); } }
const html = rd('index.html');

/* 1. 두 곳의 탭이 같은지 */
const nav = (/<nav class="soda-tabs"[\s\S]*?<\/nav>/.exec(html) || [''])[0];
const root = [...nav.matchAll(/<a href="#([a-z]+)" data-tab="([a-z]+)">[\s\S]*?<path d="([^"]+)"\/>[\s\S]*?<span>([^<]+)<\/span><\/a>/g)].map(m => [m[1], m[4], m[3], m[2]]);
ok(root.length === 5, 'index.html 의 탭이 다섯 개가 아님: ' + root.length);
TABS.forEach((t, i) => {
  const r = root[i] || [];
  ok(r[0] === t[0] && r[3] === t[0], (i + 1) + '번째 탭의 주소가 다름: ' + r[0] + ' / ' + t[0]);
  ok(r[1] === t[1], t[0] + ' 탭의 이름이 다름: ' + r[1] + ' / ' + t[1]);
  ok(r[2] === t[2], t[0] + ' 탭의 아이콘이 다름');
  ok(html.split('<div class="tp').slice(1).filter(x => x.slice(0, 80).includes('data-tab="' + t[0] + '"')).length === 1, t[0] + ' 탭의 칸(.tp)이 하나가 아님');
  ok(!new RegExp('\\bid="' + t[0] + '"').test(html) || t[0] === 'inhalt', '#' + t[0] + ' 이 요소 id 로도 쓰여 브라우저가 화면을 움직임');
});

/* 2. 목차의 자료 → 하단 탭에서 켜질 탭 */
const LOCAL = /^([a-z-]+)\//, NO = ['testdaf', 'dtz', 'sprechen'];   /* 모의고사와 말하기 실전 연습에는 하단 탭을 넣지 않음 */
html.slice(html.indexOf('<section id="inhalt"')).split('<div class="tp').slice(1).forEach(b => {
  const tab = /data-tab="([a-z]+)"/.exec(b)[1];
  if (tab === 'inhalt') return;
  [...b.matchAll(/<a class="tile[^"]*" href="([^"]+)"/g)].forEach(m => {
    const f = LOCAL.exec(m[1]);
    if (!f || /^https?:/.test(m[1]) || NO.includes(f[1])) return;
    ok(SHOW[f[1]], f[1] + ' 이 tabs.js 의 SHOW 에 없음');
    ok(SHOW[f[1]] && SHOW[f[1]][0] === tab, f[1] + ': 목차에서는 ' + tab + ' 탭, 하단 탭에서는 ' + (SHOW[f[1]] || [])[0]);
  });
});

/* 3. 태그 */
const TAG = '<script id="soda-tabs-js" src="../assets/lern/tabs.js" async></script>';
Object.keys(SHOW).forEach(f => {
  ok(rd(f + '/index.html').split(TAG).length === 2, f + '/index.html 에 하단 탭 태그가 한 번 있어야 함(python3 tools/lern_build.py tabs)');
  ok(TABS.some(t => t[0] === SHOW[f][0]), f + ' 의 탭 이름이 틀림: ' + SHOW[f][0]);
});
['kinder/tools/shell.html', 'jugend/tools/shell.html', 'erwachsene/tools/shell.html', 'praefixe/src/shell.html', 'lernmethoden/build.py'].forEach(p => ok(rd(p).split(TAG).length === 2, p + ' 에 하단 탭 태그가 없음(다시 빌드하면 빠짐)'));

/* 4. 주소로 가리는 앱: 표지 · 목록에서는 보이고 학습 화면에서는 숨김 */
const R = {
  grammatik: [['', '#/', '#/inhalt', '#/uebungen', '#/uebungen/liste', '#/c1'], ['#/L05', '#/U05', '#/W1', '#/anhang']],
  formentrainer: [['', '#/liste'], ['#/d/adj1']],
  fehlerklinik: [['', '#/liste'], ['#/t/wo', '#/L/05']],
  satzwerkstatt: [['', '#/liste', '#/liste/bau'], ['#/s/v2', '#/L/06']],
  kinder: [['', '#toc'], ['#k1-1', '#sp1', '#urk']],
  lesetraining: [['', '#/levels', '#/b1'], ['#/b1/07', '#/b1/07/quiz']],
  schreibtraining: [['', '#/levels', '#/a2'], ['#/a2/01', '#/a2/01/schreiben']],
  sprechtraining: [['', '#/levels', '#/guide', '#/mz'], ['#/mz/01']],
  diktattraining: [['', '#/levels', '#/record', '#/guide', '#/c1'], ['#/c1/1', '#/c1/wieder', '#/c1/1/nochmal']],
  nuancentraining: [['', '#/sets/verb', '#/sagen'], ['#/sagen/a1', '#/sagen/review']],
  wiederholung: [['', '#/'], ['#/run']],
  lernmethoden: [['', '#inhalt'], ['#a/allgemein-1']],
  ausdruecke: [['', '#/', '#/liste', '#/business', '#/business/B1', '#/redemittel/t12', '#/msg/1.4', '#/msg/paare', '#/mir', '#/mir/ist', '#/mir/paare', '#/mir/tabelle', '#/muster', '#/muster/fast', '#/muster/tabelle', '#/genitiv', '#/genitiv/tag', '#/genitiv/paare', '#/redewendung', '#/redewendung/paare', '#/adjektiv/stark', '#/adjektiv/tabelle', '#q=warten%20auf', '#q='], ['#/heute', '#/adjektiv/A2/1', '#/redewendung/tier/alle', '#/heute/msg', '#/heute/mir', '#/mir/A1/1', '#/business/B1/1', '#/business/B1/3/rest', '#/msg/1.4/alle']],
  suche: [['', '#q=weil'], []]
};
Object.keys(R).forEach(f => [0, 1].forEach(k => R[f][k].forEach(h => {
  globalThis.location.hash = h;
  ok(SHOW[f][1]() === !k, f + '/' + h + ' 에서 하단 탭이 ' + (k ? '숨어야' : '보여야') + ' 함');
})));

/* 5. 컴퓨터 화면(폭 1240px 이상): 왼쪽 열(홈)과 자료 탭으로 나누는 경계가 네 곳(index.html 의 스타일 · 스크립트, toc.css, toc.js)에서 같은지, 위쪽 띠의 빈 자리가 있는지 */
const WIDE = '(min-width:1240px)', tocJs = rd('assets/lern/toc.js'), tocCss = rd('assets/lern/toc.css');
const style = (/<style>[\s\S]*?<\/style>/.exec(html) || [''])[0], tabJs = html.slice(html.indexOf('/* 표지와 목차의 다섯 탭.'));
ok(style.includes('@media ' + WIDE + '{'), 'index.html 의 스타일에 @media ' + WIDE + ' 가 없음');
ok(tabJs.includes("matchMedia('" + WIDE + "')"), 'index.html 의 탭 스크립트가 ' + WIDE + ' 를 보지 않음');
ok(tocCss.includes('@media ' + WIDE + '{'), 'toc.css 에 @media ' + WIDE + ' 가 없음');
ok(tocJs.includes("matchMedia('" + WIDE + "')"), 'toc.js 가 ' + WIDE + ' 를 보지 않음');
[...(style + tocCss).matchAll(/@media \(min-width:(12\d\d|13\d\d)px\)/g)].forEach(m => ok(m[1] === '1240', '컴퓨터 화면의 경계와 다른 폭이 섞임: ' + m[0]));
const kopf = (/<header class="tb">[\s\S]*?<\/header>/.exec(html) || [''])[0];
['tb-l', 'tb-f', 'tb-q'].forEach(id => {   /* 링크 자리(내 단어 · 나의 학습) · 돋보기 · 검색 칸 자리 */
  ok(html.split('id="' + id + '"').length === 2 && kopf.includes('id="' + id + '"'), '위쪽 띠에 #' + id + ' 가 한 번 있어야 함');
  ok(tocJs.includes("getElementById('" + id + "')"), 'toc.js 가 #' + id + ' 를 찾지 않음');
});
ok(/<a class="ib" id="tb-f" href="suche\/"[^>]*aria-label=/.test(kopf), '돋보기가 검색 화면(suche/)으로 가는 이름 있는 링크가 아님');
const rangQ = tocJs.slice(tocJs.indexOf('  function rgTop('), tocJs.indexOf('  function rangLoad()'));
const rangH = new Function('RG', 'rgNo', 'esc', rangQ + 'return rangHTML();')({ ok: true, avg: 7777, top: [{ n: 'KON', d: 90 }, { n: 'alt.b', d: 60, v: 1 }, { n: 'so***', d: 30 }] }, false, String);
ok(!/7777|전체 평균/.test(rangH), '단어 암기 랭킹에 전체 평균이 보임');
ok([...rangH.matchAll(/<i>(\d)<\/i><b>([^<]*)<\/b>/g)].map(m => m[1] + m[2]).join() === '1KON,2so***', '단어 암기 랭킹에 실제 학습자의 줄만 차례대로 나와야 함(README 「단어 암기 랭킹」의 「실제 학습자만」)');
/* 랭킹의 설명: 긴 말(화면 낭독기와 폭 901~1239px 의 화면)과 짧은 말(핸드폰과 컴퓨터의 왼쪽 열에서만 보임)을 함께 냄(README 「핸드폰 화면」 · 「컴퓨터 화면」) */
ok(rangH.includes('<p><span>최근 7일 하루 평균 단어 수</span><span aria-hidden="true">7일 하루 평균</span></p>'), '랭킹의 설명에 긴 말과 핸드폰용 짧은 말(aria-hidden)이 함께 있어야 함');
const handy = (/@media \(max-width:900px\)\{[\s\S]*?\n\}/.exec(tocCss) || [''])[0];
ok(/\n\.rk-h p span\+span\{display:none\}/.test(tocCss.replace(handy, '')) && handy.includes('.rk-h p span+span{display:inline}') && /\.rk-h p span:first-child\{position:absolute;[^}]*clip-path:inset\(50%\)/.test(handy),
  '랭킹의 짧은 설명은 핸드폰(900px 이하)에서 보이고, 그때 긴 말은 화면 낭독기에만 들려야 함(toc.css 의 「핸드폰」 묶음)');
/* 핸드폰의 낮은 칸(README 「핸드폰 화면」의 「오늘 할 것」): 「지금 할 것」 버튼의 글과 「이어서 하기」의 자리 · 날짜는 화면에서만 숨김(display:none 이면 화면 낭독기도 읽지 못함) */
ok(/\n\.ml-now-b span\{position:absolute;[^}]*clip-path:inset\(50%\)/.test(handy) && /\n\.ml-re span,\.ml-re em\{position:absolute;[^}]*clip-path:inset\(50%\)/.test(handy),
  '핸드폰의 「지금 할 것」 버튼 글과 「이어서 하기」의 자리 · 날짜가 화면 낭독기에는 들려야 함(toc.css 의 「핸드폰」 묶음)');
const breit = tocCss.slice(tocCss.indexOf('@media ' + WIDE + '{'));
ok(breit.includes('#inhalt .rk-h p span+span{display:inline}') && /#inhalt \.rk-h p span:first-child\{position:absolute;[^}]*clip-path:inset\(50%\)/.test(breit),
  '랭킹의 짧은 설명은 컴퓨터 화면의 왼쪽 열(1240px 이상)에서도 보이고, 그때 긴 말은 화면 낭독기에만 들려야 함(toc.css 의 「컴퓨터」 묶음)');
ok(!/tb-s/.test(tocJs + tocCss + html), '위쪽 띠의 랭킹 자리(#tb-s)는 2026.12.26에 없앰. 랭킹은 왼쪽 열에 그립니다');

/* 5-2. 컴퓨터 화면의 자료 탭(#dt, README 「컴퓨터 화면」): 여섯 개가 교재 · 문법 · 훈련 · 단어 · 시험 · 연구 차례인지, 탭마다 가리키는 칸(.tp)이 있고 탭 스크립트의 DT 와 같은지,
   교재 · 문법 · 연구가 나눠 쓰는 교재·문법 칸의 묶음마다 어느 탭의 것인지(data-dt) 적혀 있는지, 아이콘이 하단 탭과 같은지 */
const dtNav = (/<nav class="dt" id="dt"[\s\S]*?<\/nav>/.exec(html) || [''])[0];
const dts = [...dtNav.matchAll(/<a href="#([a-z]+)" data-dt="([a-z]+)">[\s\S]*?<path d="([^"]+)"\/>[\s\S]*?<span>([^<]+)<\/span><\/a>/g)].map(m => ({ tab: m[1], k: m[2], icon: m[3], name: m[4] }));
ok(dts.map(x => x.name).join(' · ') === '교재 · 문법 · 훈련 · 단어 · 시험 · 연구', '자료 탭(#dt)이 교재 · 문법 · 훈련 · 단어 · 시험 · 연구가 아님: ' + dts.map(x => x.name).join(' · '));
ok(html.split('id="dt"').length === 2 && html.indexOf('id="dt"') > html.indexOf('data-tab="inhalt"') && html.indexOf('id="dt"') < html.indexOf('<div class="tp" data-tab="grammatik"'), '자료 탭(#dt)은 홈 칸과 교재·문법 칸 사이에 한 번 있어야 함(키보드 차례: 왼쪽 열 → 자료 탭 → 자료)');
const DT = (() => { const m = /var DT=(\{[^}]*\})/.exec(tabJs); try { return m ? new Function('return ' + m[1])() : {}; } catch (e) { return {}; } })();
ok(Object.keys(DT).join() === dts.map(x => x.k).join(), '탭 스크립트의 DT 와 #dt 의 탭이 다름: ' + Object.keys(DT).join() + ' / ' + dts.map(x => x.k).join());
dts.forEach(x => {
  ok(DT[x.k] === x.tab, x.name + ' 탭의 주소(#' + x.tab + ')가 탭 스크립트의 DT(' + DT[x.k] + ')와 다름');
  ok(x.tab !== 'inhalt' && TABS.some(t => t[0] === x.tab), x.name + ' 탭이 가리키는 칸이 없음: ' + x.tab);
});
[['lehrbuch', 'grammatik'], ['training', 'training'], ['wortschatz', 'wortschatz'], ['modelltest', 'modelltest']].forEach(([k, t]) =>
  ok((dts.find(x => x.k === k) || {}).icon === (TABS.find(x => x[0] === t) || [])[2], k + ' 탭의 아이콘이 하단 탭(' + t + ')과 다름'));
const grTp = html.slice(html.indexOf('<div class="tp" data-tab="grammatik"'), html.indexOf('<div class="tp" data-tab="training"'));
const grCats = [...grTp.matchAll(/<section class="cat[^"]*"([^>]*)>/g)].map(m => (/ data-dt="([a-z]+)"/.exec(m[1]) || [])[1] || '');
const grKeys = Object.keys(DT).filter(k => DT[k] === 'grammatik');   /* 교재·문법 칸을 나눠 쓰는 탭: 교재 · 문법 · 연구 */
ok(grKeys.join() === 'lehrbuch,grammatik,lernmethoden' && grCats.length >= 3 && grCats.every(c => grKeys.includes(c)) && grKeys.every(k => grCats.includes(k)),
  '교재·문법 칸의 묶음마다 그 묶음을 보일 탭을 data-dt 로 적어야 하고(lehrbuch 교재 · grammatik 문법 · lernmethoden 연구), 탭마다 묶음이 하나는 있어야 함: ' + grCats.join());
ok(!/ data-dt=/.test(html.slice(html.indexOf('<div class="tp" data-tab="training"'), html.indexOf('/* 표지와 목차의 다섯 탭.'))), '훈련 · 단어 · 시험 칸의 묶음에는 data-dt 를 적지 않음(칸 하나가 탭 하나)');
ok(/each\(toc\.querySelectorAll\('\.cat\[data-dt\]'\),function\(c\)\{c\.hidden=w&&c\.getAttribute\('data-dt'\)!==k;\}\)/.test(tabJs), '탭 스크립트가 다른 탭의 묶음(.cat[data-dt])을 가리지 않음(컴퓨터에서만 hidden, 그 밖의 폭에서는 모두 보임)');
ok(style.includes('#inhalt .cat[hidden]+.cat{margin-top:0}') && style.includes('#inhalt .cat:not([hidden])~.cat[hidden]+.cat{margin-top:28px}'), '가려진 묶음 다음의 첫 묶음에서 위 여백을 없애는 규칙이 없음');
ok(/\n\.tb-l,\.dt\{display:none\}\n@media \(min-width:1240px\)\{/.test(style), '자료 탭(#dt)과 위쪽 띠의 링크(#tb-l)는 1240px 아래에서 숨겨야 함');
ok(/<section class="cat[^"]*" data-dt="lernmethoden" aria-labelledby="cat-lernmethoden">/.test(html), '공부법 묶음(#cat-lernmethoden)이 연구 탭에 없음(2026.12.26에 교재 탭에서 옮김)');
ok(dts.length === 6 && dts[5].k === 'lernmethoden' && dts[4].k === 'modelltest', '연구 탭은 시험 바로 다음이어야 함');

/* 6. NEW 표시: 바뀐 지 3일이 안 된 자료에만(README 「NEW 표시」) */
const inhalt = html.slice(html.indexOf('<section id="inhalt"'), html.indexOf('/* 표지와 목차의 다섯 탭.'));
const kacheln = [...inhalt.matchAll(/<a class="tile[^"]*" href="([^"]+)"([^>]*)>([\s\S]*?)<\/a>/g)];
ok(kacheln.length >= 29, '자료 칸을 찾지 못함: ' + kacheln.length);
kacheln.forEach(m => {
  const d = (/ data-upd="([^"]*)"/.exec(m[2]) || [])[1] || '', t = /^\d{4}\.\d\d\.\d\d$/.test(d) ? Date.parse(d.replace(/\./g, '-') + 'T00:00:00+09:00') : NaN;
  ok(!isNaN(t), m[1] + ' 칸에 바뀐 날이 없거나 모양이 틀림(data-upd="2026.12.24"): ' + d);
  ok(!(t > Date.now() + 864e5), m[1] + ' 칸에 앞날이 적힘: ' + d);
  ok(!/업데이트|\d{4}\.\d\d\.\d\d|class="(?:upd|new)"/.test(m[3]), m[1] + ' 칸에 날짜나 NEW 를 손으로 적음(data-upd 만 적습니다)');
});
const src = (/function frisch\(s,now\)\{.*\}/.exec(tabJs) || [''])[0], frisch = src ? new Function('return (' + src + ')')() : () => null;
[['2026.12.24', '2026-12-24T00:00:00+09:00', true], ['2026.12.24', '2026-12-26T23:59:59+09:00', true], ['2026.12.24', '2026-12-27T00:00:00+09:00', false], ['2026.12.24', '2026-12-26T16:00:00+01:00', false],
 ['2026.12.31', '2027-01-02T12:00:00+09:00', true], ['2026.12.31', '2027-01-03T00:00:00+09:00', false], ['2027.12.24', '2026-12-24T12:00:00+09:00', false], ['', '2026-12-24T12:00:00+09:00', false]]
  .forEach(([d, t, soll]) => ok(frisch(d, Date.parse(t)) === soll, 'NEW: ' + (d || '날짜 없음') + ' 자료가 ' + t + ' 에 ' + (soll ? '보여야' : '없어야') + ' 함'));
/* 공부법 목록(lernmethoden/)의 NEW: 세는 법이 목차와 같은지, 글마다 날짜가 있는지, 목차 칸의 날짜가 가장 나중에 더한 글보다 이르지 않은지(이르면 목차에는 NEW 가 없고 안에만 있음) */
const lm = rd('lernmethoden/index.html'), lmZeilen = [...lm.matchAll(/<a class="row" href="#a\/([^"]+)"([^>]*)>/g)].map(m => [m[1], (/ data-upd="([^"]*)"/.exec(m[2]) || [])[1] || '']);
ok(src && lm.includes(src) && rd('lernmethoden/build.py').includes(src), '공부법 목록의 frisch() 가 목차와 다름(lernmethoden/build.py)');
ok(lmZeilen.length > 40, '공부법 목록의 글을 찾지 못함: ' + lmZeilen.length);
lmZeilen.forEach(([id, d]) => ok(/^\d{4}\.\d\d\.\d\d$/.test(d), '공부법 목록의 ' + id + ' 에 날짜가 없거나 모양이 틀림: ' + d));
const lmNeu = lmZeilen.map(z => z[1]).sort().pop() || '', lmKachel = (/ data-upd="([^"]*)"/.exec((kacheln.find(m => m[1] === 'lernmethoden/') || [])[2]) || [])[1] || '';
ok(lmKachel >= lmNeu, '목차의 독일어 공부법 칸 날짜(' + lmKachel + ')가 가장 나중에 더한 글(' + lmNeu + ')보다 이름');

/* 7. 글씨와 줄 모양(README 「목차의 글씨」 · 「시험 칸」): 글자 크기는 이름(--f-…)으로만 적고, 시험의 한 줄은 다른 목록과 같은 모양이고 기관의 이름은 상자마다 한 번이고, 남색 칸은 문법 교재 · 문법 연습 둘뿐 */
const FREI = { '.tb-b': '로고', '.soda-tabs span': '하단 탭(학습 앱의 하단 탭과 같게)', '.tile>.new': 'NEW', '.ml-s input': '검색 칸(16px 아래면 아이폰이 누를 때 화면을 키움)' };
ok(style.includes('/* 글씨('), 'index.html 의 스타일에 「글씨」 블록이 없음');
[...(style.slice(style.indexOf('/* 글씨(')) + tocCss).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].forEach(m => {
  const px = /font-size:([\d.]+px)/.exec(m[2]);
  if (px) ok(FREI[m[1].trim()], '글자 크기를 숫자로 적음(--f-… 를 씁니다): ' + m[1].trim() + ' ' + px[1]);
});
['big', 'h2', 'ttl', 'sub', 'lab', 'xs'].forEach(k => ok(style.includes('--f-' + k + ':'), '글자 크기 --f-' + k + ' 가 없음'));
const mtAb = inhalt.slice(inhalt.indexOf('aria-labelledby="cat-modelltest"')), mt = mtAb.slice(0, mtAb.indexOf('</section>'));
const kasten = [...mt.matchAll(/(?:<div class="gr">\s*<h3 id="([a-z-]+)">([^<]+)<\/h3>\s*)?<ul class="grid" (aria-label(?:ledby)?)="([^"]+)">([\s\S]*?)<\/ul>/g)]
  .map(m => ({ id: m[1], kopf: m[2], attr: m[3], name: m[4], li: [...m[5].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(x => x[1]) }));
ok(kasten.length >= 5 && kasten.reduce((s, k) => s + k.li.length, 0) === mt.split('<li').length - 1 && mt.split('<li').length > 9, '시험의 상자나 줄을 찾지 못함: ' + kasten.length + ' / ' + (mt.split('<li').length - 1));
kasten.forEach(k => {
  const name = k.kopf || k.name;
  ok(k.kopf ? k.attr === 'aria-labelledby' && k.name === k.id && k.li.length > 1 : k.attr === 'aria-label' && k.li.length === 1, name + ': 줄이 여럿이면 상자 머리(.gr>h3)에 기관 이름을 적고 목록이 그 이름을 가리켜야(aria-labelledby) 하고, 하나뿐이면 머리 없이 aria-label 만 적음');
  k.li.forEach(z => ok((k.kopf ? /^<a class="tile"[^>]*><b class="ttl"[^>]*>[^<]+<\/b>(?:<span class="metas">[^<]+<\/span>)?<\/a>$/ : /^<a class="tile"[^>]*><span class="lab"[^>]*>[^<]+<\/span><b class="ttl"[^>]*>[^<]+<\/b>(?:<span class="metas">[^<]+<\/span>)?<\/a>$/).test(z),
    '시험 줄의 모양이 다름(' + (k.kopf ? '머리가 있는 상자: 레벨 .ttl, 개수 .metas' : '기관 .lab, 레벨 .ttl, 개수 .metas') + '): ' + name + ' ' + z.replace(/<[^>]+>/g, ' ').trim().slice(0, 40)));
  ok(mt.replace(/<[^>]+>/g, '\n').split(name.split(' · ')[0] + '\n').length <= 2, name + ' 이(가) 화면에 한 번만 나와야 함');
});
ok(['Goethe-Zertifikat', 'telc Deutsch'].every(n => kasten.some(k => k.kopf === n)), 'Goethe 와 telc 는 카테고리 하나씩이어야 함(2026.12.28)');
const dunkel = [...inhalt.matchAll(/<li class="dk[^"]*">[\s\S]*?<b class="ttl"[^>]*>([^<]+)/g)].map(m => m[1]);
ok(dunkel.join(' · ') === '문법 교재 · 문법 연습', '남색 칸은 문법 교재와 문법 연습 둘뿐이어야 함: ' + dunkel.join(' · '));

/* 8. 강조 칸의 색(README 「목차의 강조 색」): 진한 두 색(남색 · Vokalab)의 밝기와 선명도가 비슷하고, PDF 교재는 남색과 같은 색상이고, 그 위의 글자가 읽히는지 */
const lin = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4));
const licht = h => lin(h).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
const kontrast = (a, b) => (Math.max(licht(a), licht(b)) + .05) / (Math.min(licht(a), licht(b)) + .05);
const oklch = h => {
  const [r, g, b] = lin(h), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return { l: .2104542553 * l + .793617785 * m - .0040720468 * s, c: Math.hypot(A, B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 };
};
const wert = (block, k) => (new RegExp('--' + k + ':(#[0-9A-Fa-f]{6})').exec(block) || [])[1];
const dunkelCss = (/<style id="soda-dark">[\s\S]*?<\/style>/.exec(html) || [''])[0], farbe = re => (re.exec(style + dunkelCss + tocCss) || [])[1];
const hellB = (/:root\{[^}]*--vk:[^}]*\}/.exec(style) || [''])[0], dunkelB = (/html\[data-theme="dark"\]\{[^}]*--vk:[^}]*\}/.exec(dunkelCss) || [''])[0];
[['밝은 화면', hellB, wert(hellB, 'accent'), wert(hellB, 'accent'), farbe(/\n\.ml-pdf-t small\{[^}]*color:(#[0-9A-Fa-f]{6})/)],
 ['어두운 화면', dunkelB, farbe(/html\[data-theme="dark"\] \.dk>\.tile\{[^}]*background:(#[0-9A-Fa-f]{6})/), farbe(/html\[data-theme="dark"\] \.ml-pdf\{color:(#[0-9A-Fa-f]{6})/), farbe(/html\[data-theme="dark"\] \.ml-pdf-t small\{color:(#[0-9A-Fa-f]{6})/)]]
  .forEach(([name, block, navy, titel, klein]) => {
    const [vk, vkh, pdf, pdfh] = ['vk', 'vk-h', 'pdf', 'pdf-h'].map(k => wert(block, k));
    if (![navy, titel, klein, vk, vkh, pdf, pdfh].every(Boolean)) return ok(false, name + ': 강조 칸의 색을 찾지 못함(--vk · --vk-h · --pdf · --pdf-h, 남색, .ml-pdf 의 글자)');
    const a = oklch(navy), v = oklch(vk), p = oklch(pdf);
    ok(Math.abs(a.l - v.l) <= .05 && Math.abs(a.c - v.c) <= .02, name + ': Vokalab(' + vk + ')의 밝기나 선명도가 남색(' + navy + ')과 너무 다름');
    ok(Math.abs(a.h - p.h) <= 10, name + ': PDF 교재(' + pdf + ')가 남색과 다른 계열');
    [[vk, '#FFFFFF'], [vkh, '#FFFFFF'], [pdf, titel], [pdfh, titel], [pdf, klein], [pdfh, klein]].forEach(([b, t]) => ok(kontrast(b, t) >= 4.5, name + ': 강조 칸의 글자가 흐림 ' + t + ' / ' + b + ' = ' + kontrast(b, t).toFixed(2)));
  });

console.log((bad ? '실패 ' + bad + '개 / ' : '모두 통과 · ') + n + '가지');
process.exit(bad ? 1 : 0);
