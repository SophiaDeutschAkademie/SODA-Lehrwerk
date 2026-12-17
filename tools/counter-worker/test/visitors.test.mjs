// 접속자 세기 시험(브라우저 종류 · 로봇 빼기 · 재방문율): cd tools/counter-worker/test && node visitors.test.mjs ../worker.js   (Node 22.5 이상)
// 시험용 D1은 회원 서버 시험의 것(../../members-worker/test/d1.mjs)을 씁니다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeD1 } from '../../members-worker/test/d1.mjs';

const W = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href)).default;
const env = { DB: makeD1() };
const db = env.DB._db;
const O = 'https://sophiadeutschakademie.github.io';
const req = (m, p, body, ua) => W.fetch(new Request('https://soda-counter.example' + p, { method: m, body, headers: ua == null ? { Origin: O } : { Origin: O, 'User-Agent': ua } }), env);
let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
let seq = 0;
const vid = () => (++seq).toString(16).padStart(32, '0');

/* 처음 요청(새 isolate)이 통계 페이지여도 쿼리가 D1 무료 요금제 제한(요청당 50개) 안인지 */
let q0 = env.DB._stats.queries;
let res = await req('GET', '/report?range=all');
ok(res.status === 200, '빈 표로 통계 페이지');
ok(env.DB._stats.queries - q0 <= 50, '처음 요청의 쿼리 수 ' + (env.DB._stats.queries - q0));
ok(db.prepare("SELECT v FROM meta WHERE k = 'kinds_since'").get(), 'kinds_since 적음');

/* 브라우저 종류 가리기 */
const UA = {
  chrome: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  safari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  samsung: 'Mozilla/5.0 (Linux; Android 14; SM-S921N) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36',
  cubot: 'Mozilla/5.0 (Linux; Android 12; CUBOT KINGKONG 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  kakao: 'Mozilla/5.0 (Linux; Android 14; SM-S921N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.39 Mobile Safari/537.36;KAKAOTALK 2411080',
  kakaoIos: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.9.0',
  naver: 'Mozilla/5.0 (Linux; Android 14; SM-S921N Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.39 Mobile Safari/537.36 NAVER(inapp; search; 2000; 12.10.5)',
  insta: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101 (iPhone15,2; iOS 18_1; ko_KR; ko)',
  iosWebview: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
  googlebot: 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.69 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
  yeti: 'Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)',
  bing: 'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36',
  daum: 'Mozilla/5.0 (compatible; Daum/4.1; +http://cs.daum.net/faq/15/4118.html?faqId=28966)',
  headless: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
  scrap: 'facebookexternalhit/1.1;kakaotalk-scrap/1.0;',
  inspect: 'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Google-InspectionTool/1.0;)'
};
const want = { chrome: 'web', safari: 'web', samsung: 'web', cubot: 'web', kakao: 'kakao', kakaoIos: 'kakao', naver: 'app', insta: 'app', iosWebview: 'app' };
const ids = {};
for (const k of Object.keys(UA)) { ids[k] = vid(); ok((await req('POST', '/ping', ids[k], UA[k])).status === 200, 'ping ' + k); }
ids.none = vid();
ok((await req('POST', '/ping', ids.none)).status === 200, 'User-Agent 없는 ping');
for (const k of Object.keys(want)) {
  const row = db.prepare('SELECT kind FROM visitors WHERE vid = ?').get(ids[k]);
  ok(row && row.kind === want[k], k + ' → ' + want[k] + ' ' + JSON.stringify(row));
}
for (const k of ['googlebot', 'yeti', 'bing', 'daum', 'headless', 'scrap', 'inspect', 'none']) {
  ok(!db.prepare('SELECT 1 FROM visitors WHERE vid = ?').get(ids[k]), k + '는 접속자로 세지 않음');
  ok(!db.prepare('SELECT 1 FROM visits WHERE vid = ?').get(ids[k]), k + '는 온 학습일도 적지 않음');
}
const bots = db.prepare('SELECT SUM(n) AS n FROM bots').get();
ok(bots.n === 8, '로봇 신호 8회 ' + JSON.stringify(bots));
let st = await (await req('GET', '/stats', undefined, UA.chrome)).json();
ok(st.total === 9 && st.live === 9, '누적 접속자 · 지금 공부 중에 로봇 빠짐 ' + JSON.stringify(st));
ok(st.rate === null, '오늘 처음 온 사람만 있으면 재방문율 없음');

/* 재방문율: 한 번 와서 1분이 안 되어 나간 브라우저(마지막 신호 = 처음 신호, 방문 1일)는 빼고 셈 */
const DAY = 86400000, SHIFT = 5 * 3600000, now = Date.now();
const today = Math.floor((now + SHIFT) / DAY), start = d => d * DAY - SHIFT, H = 3600000;
const put = (v, first, last, days, kind = null) => db.prepare('INSERT INTO visitors (vid, first, last, days, kind) VALUES (?, ?, ?, ?, ?)').run(v, first, last, days, kind);
const A = vid(), B = vid(), C = vid(), E = vid(), F = vid();
put(A, start(today - 3) + H, start(today - 1) + H, 2);            // 다른 날 다시 옴(종류 기록 전)
put(B, start(today - 3) + 2 * H, start(today - 3) + 2 * H, 1);    // 1분 안에 나감(종류 기록 전)
put(C, start(today - 2) + H, start(today - 2) + H + 60000, 1, 'web');   // 1분 넘게 머묾, 다시 오지 않음
put(E, start(today - 2) + 3 * H, start(today - 2) + 3 * H, 1, 'kakao'); // 1분 안에 나감
put(F, start(today - 2) + 4 * H, start(today - 2) + 4 * H, 1);    // 그때는 1분 안에 나갔지만 오늘 카카오톡으로 다시 옴
st = await (await req('GET', '/stats', undefined, UA.chrome)).json();
ok(st.rate === 50, '재방문율 1/2(A · C 중 A) ' + JSON.stringify(st));
ok((await req('POST', '/ping', F, UA.kakao)).status === 200, '예전 브라우저가 다시 옴');
const f = db.prepare('SELECT days, kind FROM visitors WHERE vid = ?').get(F);
ok(f.days === 2 && f.kind === 'kakao', '다시 오면 방문 일수가 늘고 비어 있던 종류가 채워짐 ' + JSON.stringify(f));
st = await (await req('GET', '/stats', undefined, UA.chrome)).json();
ok(st.rate === 66.7 && st.total === 14, '재방문율 2/3(A · C · F 중 A · F) ' + JSON.stringify(st));
/* 종류는 처음 적은 것을 그대로 둠 */
ok((await req('POST', '/ping', C, UA.naver)).status === 200, 'C가 다른 앱 화면으로 다시 옴(같은 id)');
ok(db.prepare('SELECT kind FROM visitors WHERE vid = ?').get(C).kind === 'web', '처음 적은 종류 유지');
st = await (await req('GET', '/stats', undefined, UA.chrome)).json();
ok(st.rate === 100, '재방문율 3/3 ' + JSON.stringify(st));

/* 통계 페이지 「전체」: 목차와 같은 재방문율, 브라우저 종류 표, 로봇 신호 수 */
q0 = env.DB._stats.queries;
res = await req('GET', '/report?range=all');
const page = await res.text();
ok(res.status === 200, '통계 페이지');
ok(env.DB._stats.queries - q0 <= 50, '통계 페이지 쿼리 수 ' + (env.DB._stats.queries - q0));
ok(page.includes('>100.0<small>%</small>') && page.includes('3명 중 3명 · 1분 안에 나간 2명 뺌'), '재방문율 카드');
ok(page.includes('<h2>브라우저 종류</h2>'), '브라우저 종류 표');
const rowOf = label => (page.match(new RegExp('<tr><td>' + label + '</td><td>([\\d,]+)</td><td>([\\d,]+)</td><td>([\\d,]+)</td></tr>')) || []).slice(1).join('/');
ok(rowOf('일반 브라우저') === '5/4/1', '일반 브라우저 줄 ' + rowOf('일반 브라우저'));   // chrome · safari · samsung · cubot(오늘, 1분 안) + C(다시 옴)
ok(rowOf('카카오톡') === '4/3/1', '카카오톡 줄 ' + rowOf('카카오톡'));               // kakao · kakaoIos(오늘) + E(1분 안) + F(다시 옴)
ok(rowOf('다른 앱') === '3/3/0', '다른 앱 줄 ' + rowOf('다른 앱'));                   // naver · insta · iosWebview(오늘)
ok(rowOf('종류 기록 전') === '2/1/1', '기록 전 줄 ' + rowOf('종류 기록 전'));          // A(다시 옴) · B(1분 안)
ok(page.includes('로봇 신호는 8회'), '로봇 신호 수');
ok(page.includes('1분 안에 나간 11명 포함'), '처음 온 사람 카드');   // 오늘 9 + B · E
res = await req('GET', '/report?range=today');
ok(res.status === 200 && (await res.text()).includes('오늘 처음 온 사람은 내일부터 셉니다'), '오늘만 고른 통계 페이지');
console.log('접속자 시험 %d개 통과', n);
