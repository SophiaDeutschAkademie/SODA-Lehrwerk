// 접속자 세기 시험(브라우저 종류 · 로봇 빼기 · 재방문율 · 홈의 두 배너를 누른 수): cd tools/counter-worker/test && node visitors.test.mjs ../worker.js   (Node 22.5 이상)
// 시험용 D1은 회원 서버 시험의 것(../../members-worker/test/d1.mjs)을 씁니다.
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { makeD1 } from '../../members-worker/test/d1.mjs';

const W = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href)).default;
/* 통계 페이지는 관리자만 볼 수 있으므로(zugang.js) 들어간 브라우저의 쿠키를 붙이고, 그것을 확인하는 회원 서버는 흉내 냄. 잠그는 일은 aus.test.mjs 가 시험함 */
const MEMBERS = { fetch: async () => new Response('{"ok":true}') }, OPEN = 'soda_view=v1.zzzzzzz.' + 'V'.repeat(43);
const env = { DB: makeD1(), MEMBERS };
const db = env.DB._db;
const O = 'https://sophiadeutschakademie.github.io';
const req = (m, p, body, ua) => W.fetch(new Request('https://soda-counter.example' + p, { method: m, body, headers: { Origin: O, Cookie: OPEN, ...(ua == null ? {} : { 'User-Agent': ua }) } }), env);
let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
let seq = 0;
const vid = () => (++seq).toString(16).padStart(32, '0');

/* 요청당 D1 쿼리 수. 표가 이미 있으면(평소) 새 isolate의 첫 요청이 통계 페이지여도 무료 요금제 제한(50개) 안이어야 합니다.
   표를 처음 만드는 요청만 조금 넘습니다(계정은 2026.12.17부터 Workers Paid라 제한은 1,000개) */
let q0 = env.DB._stats.queries;
let res = await req('GET', '/report?range=all');
ok(res.status === 200, '빈 표로 통계 페이지');
ok(env.DB._stats.queries - q0 <= 100, '표를 처음 만드는 요청의 쿼리 수 ' + (env.DB._stats.queries - q0));
{
  const W2 = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href + '?isolate=2')).default;
  q0 = env.DB._stats.queries;
  res = await W2.fetch(new Request('https://soda-counter.example/report?range=all', { headers: { Cookie: OPEN } }), env);
  ok(res.status === 200 && env.DB._stats.queries - q0 <= 50, '새 isolate의 첫 통계 페이지 쿼리 수 ' + (env.DB._stats.queries - q0));
}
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
/* 표의 한 줄에서 「처음 온 사람/1분 안에 나감/다른 날 다시 옴」을 읽음. title 을 주면 그 제목의 표 안에서만 찾음 */
const sect = (html, title) => { const a = html.indexOf('<h2>' + title + '</h2>'); if (a < 0) return ''; const b = html.indexOf('<h2>', a + 4), c = html.indexOf('<ul class="notes">', a); return html.slice(a, b > 0 ? b : c); };
const rx = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rowIn = (html, label) => (html.match(new RegExp('<tr(?: class="[a-z]+")?><td>' + rx(label) + '</td><td>([\\d,]+)</td><td>([\\d,]+)(?: <em class="p">\\d+%</em>)?</td><td>([\\d,]+)</td></tr>')) || []).slice(1).join('/');
const rowOf = label => rowIn(sect(page, '브라우저 종류'), label);
ok(rowOf('일반 브라우저') === '5/4/1', '일반 브라우저 줄 ' + rowOf('일반 브라우저'));   // chrome · safari · samsung · cubot(오늘, 1분 안) + C(다시 옴)
ok(rowOf('카카오톡') === '4/3/1', '카카오톡 줄 ' + rowOf('카카오톡'));               // kakao · kakaoIos(오늘) + E(1분 안) + F(다시 옴)
ok(rowOf('다른 앱') === '3/3/0', '다른 앱 줄 ' + rowOf('다른 앱'));                   // naver · insta · iosWebview(오늘)
ok(rowOf('종류 기록 전') === '2/1/1', '기록 전 줄 ' + rowOf('종류 기록 전'));          // A(다시 옴) · B(1분 안)
ok(page.includes('로봇 신호는 8회'), '로봇 신호 수');
ok(page.includes('1분 안에 나간 11명 포함'), '처음 온 사람 카드');   // 오늘 9 + B · E
res = await req('GET', '/report?range=today');
ok(res.status === 200 && (await res.text()).includes('오늘 처음 온 사람은 내일부터 셉니다'), '오늘만 고른 통계 페이지');

/* ───── 들어온 페이지 · 들어온 경로 · 나라 · 표시(2026.12.18) ───── */
const send = (body, ua, country) => {
  const r = new Request('https://soda-counter.example/ping', { method: 'POST', body, headers: { Origin: O, 'User-Agent': ua } });
  if (country) Object.defineProperty(r, 'cf', { value: { country } });
  return W.fetch(r, env);
};
const rowv = v => db.prepare('SELECT kind, land, src, cc, days FROM visitors WHERE vid = ?').get(v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
ok(db.prepare("SELECT v FROM meta WHERE k = 'lands_since'").get(), 'lands_since 적음');

/* 새 화면의 첫 신호: id · 들어온 묶음 · 들어온 경로 · 표시 */
const G1 = vid();
ok((await send(G1 + '\njugend\nhttps://search.naver.com/search.naver\n', UA.chrome, 'KR')).status === 200, '새 형식 신호');
ok(same(rowv(G1), { kind: 'web', land: 'jugend', src: 'search.naver.com', cc: 'KR', days: 1 }), '묶음 · 들어온 경로 · 나라를 적음 ' + JSON.stringify(rowv(G1)));

/* 들어온 경로 줄이기 */
const SRC = [
  ['https://www.google.com/', 'google.com'],
  ['https://m.blog.naver.com/sodadeutsch/223700000000', 'blog.naver.com'],
  ['https://l.instagram.com/', 'l.instagram.com'],
  ['android-app://com.kakao.talk/', 'app/com.kakao.talk'],
  ['https://sophiadeutschakademie.github.io/SODA-LERNPORTAL/', 'self/SODA-LERNPORTAL'],
  ['https://sophiadeutschakademie.github.io/SODA-Lehrwerk/lernmethoden/a/lesen-1.html', 'self/SODA-Lehrwerk/lernmethoden'],
  ['https://sophiadeutschakademie.github.io/SODA-Lehrwerk/', 'self/SODA-Lehrwerk'],
  ['https://sophiadeutschakademie.github.io/SODA-A2/', 'self/SODA-A2'],
  ['https://chatgpt.com/', 'chatgpt.com'],
  ['https://xn--9d0b92mjqf.example.co.kr/board/view', 'xn--9d0b92mjqf.example.co.kr'],
  ['', ''],
  ['not a url', ''],
  ['javascript:alert(1)', '']
];
for (const [ref, want2] of SRC) {
  const v = vid();
  await send(v + '\ninhalt\n' + ref + '\n', UA.safari, 'KR');
  const got = rowv(v);
  ok(got && got.land === 'inhalt' && got.src === want2, 'src ' + JSON.stringify(ref) + ' → ' + JSON.stringify(got && got.src));
}

/* id만 보내는 예전 화면: 묶음 · 들어온 경로는 비고 나라는 적음 */
const G2 = vid();
await send(G2, UA.chrome, 'DE');
ok(same(rowv(G2), { kind: 'web', land: null, src: null, cc: 'DE', days: 1 }), '예전 형식은 기록 없음 ' + JSON.stringify(rowv(G2)));
/* 묶음이 이상하면 묶음 · 들어온 경로 없이 접속자로만 셈 */
const G3 = vid();
await send(G3 + '\nJugend!\nhttps://www.google.com/\n', UA.chrome);
ok(same(rowv(G3), { kind: 'web', land: null, src: null, cc: null, days: 1 }), '이상한 묶음은 버림 ' + JSON.stringify(rowv(G3)));
ok((await send(vid() + '\ninhalt\n' + 'x'.repeat(900) + '\n', UA.chrome)).status === 400, '너무 긴 본문은 받지 않음');

/* 표시 w(자동화 브라우저): 접속자로 세지 않고 로봇 신호로 셈 */
const botsBefore = db.prepare('SELECT SUM(n) AS n FROM bots').get().n;
const G4 = vid();
await send(G4 + '\ninhalt\n\nw', UA.chrome, 'US');
ok(!rowv(G4) && db.prepare('SELECT SUM(n) AS n FROM bots').get().n === botsBefore + 1, '자동화 브라우저는 로봇 신호로');
/* 표시 s(홈 화면 앱): 아이폰 홈 화면 앱은 User-Agent 로는 「다른 앱」이지만 pwa 로 적음 */
const G5 = vid();
await send(G5 + '\ninhalt\n\ns', UA.iosWebview, 'KR');
ok(same(rowv(G5), { kind: 'pwa', land: 'inhalt', src: '', cc: 'KR', days: 1 }), '홈 화면 앱 ' + JSON.stringify(rowv(G5)));
/* 전에 「다른 앱」으로 적힌 브라우저가 홈 화면 앱 표시를 보내면 pwa 로 고치고, 비어 있던 나라도 채움 */
db.prepare('UPDATE visitors SET first = first - 120000, last = last - 120000 WHERE vid = ?').run(ids.iosWebview);
await send(ids.iosWebview + '\n\n\ns', UA.iosWebview, 'AT');
ok(same(rowv(ids.iosWebview), { kind: 'pwa', land: null, src: null, cc: 'AT', days: 1 }), '다른 앱 → 홈 화면 앱 ' + JSON.stringify(rowv(ids.iosWebview)));
/* 표시 c(쿠키를 저장하지 못한 브라우저): 접속자로 세되 들어온 경로 대신 x/nocookie */
const G6 = vid();
await send(G6 + '\nbasis\nhttps://www.google.com/\nc', UA.chrome, 'KR');
ok(same(rowv(G6), { kind: 'web', land: 'basis', src: 'x/nocookie', cc: 'KR', days: 1 }), '쿠키를 저장하지 못한 브라우저 ' + JSON.stringify(rowv(G6)));
/* 묶음 · 들어온 경로 · 나라는 처음 적은 것을 그대로 둠 */
db.prepare('UPDATE visitors SET first = first - 120000, last = last - 120000 WHERE vid = ?').run(G1);
await send(G1 + '\nvokalab\nhttps://www.google.com/\n', UA.chrome, 'JP');
ok(same(rowv(G1), { kind: 'web', land: 'jugend', src: 'search.naver.com', cc: 'KR', days: 1 }), '다시 보내도 처음 것 그대로 ' + JSON.stringify(rowv(G1)));

/* 통계 페이지의 표: DB 에서 직접 센 수와 같은지 */
q0 = env.DB._stats.queries;
const page2 = await (await req('GET', '/report?range=all')).text();
ok(env.DB._stats.queries - q0 <= 50, '통계 페이지 쿼리 수 ' + (env.DB._stats.queries - q0));
const cnt = (where, ...a) => { const x = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(days = 1 AND last = first), 0) AS q, COALESCE(SUM(days >= 2), 0) AS b FROM visitors WHERE ' + where).get(...a); return x.n + '/' + x.q + '/' + x.b; };
const sLand = sect(page2, '들어온 페이지'), sSrc = sect(page2, '들어온 경로'), sCc = sect(page2, '나라');
ok(sLand && sSrc && sCc, '세 표가 있음');
ok(rowIn(sLand, '청소년 독일어') === cnt("land = 'jugend'") && rowIn(sLand, '청소년 독일어') === '1/0/0', '들어온 페이지: 청소년 독일어 ' + rowIn(sLand, '청소년 독일어'));
ok(rowIn(sLand, '목차') === cnt("land = 'inhalt'"), '들어온 페이지: 목차 ' + rowIn(sLand, '목차') + ' = ' + cnt("land = 'inhalt'"));
ok(rowIn(sLand, '기록 없음') === cnt('land IS NULL'), '들어온 페이지: 기록 없음 ' + rowIn(sLand, '기록 없음'));
ok(rowIn(sSrc, '네이버 검색') === cnt("src = 'search.naver.com'"), '들어온 경로: 네이버 검색 ' + rowIn(sSrc, '네이버 검색'));
for (const [label, key] of [['구글 검색', 'google.com'], ['네이버 블로그·카페', 'blog.naver.com'], ['인스타그램', 'l.instagram.com'], ['카카오톡', 'app/com.kakao.talk'],
  ['학습 포탈', 'self/SODA-LERNPORTAL'], ['공부법 글', 'self/SODA-Lehrwerk/lernmethoden'], ['Lehrwerk의 다른 페이지', 'self/SODA-Lehrwerk'], ['다른 SODA 사이트', 'self/SODA-A2'],
  ['AI 검색', 'chatgpt.com'], ['xn--9d0b92mjqf.example.co.kr', 'xn--9d0b92mjqf.example.co.kr']]) {
  ok(rowIn(sSrc, label) === '1/1/0' && rowIn(sSrc, label) === cnt('src = ?', key), '들어온 경로: ' + label + ' ' + rowIn(sSrc, label));
}
ok(rowIn(sSrc, '쿠키를 저장하지 않는 브라우저') === '1/1/0' && /연 페이지 수에 가깝습니다/.test(page2), '들어온 경로: 쿠키를 저장하지 않는 브라우저 ' + rowIn(sSrc, '쿠키를 저장하지 않는 브라우저'));
ok(!/연 페이지 수에 가깝습니다/.test(page), '쿠키 줄이 없으면 그 안내도 없음');
ok(rowIn(sSrc, '링크 없음') === cnt("land IS NOT NULL AND src = ''"), '들어온 경로: 링크 없음 ' + rowIn(sSrc, '링크 없음') + ' = ' + cnt("land IS NOT NULL AND src = ''"));
ok(rowIn(sSrc, '기록 없음') === cnt('land IS NULL'), '들어온 경로: 기록 없음 ' + rowIn(sSrc, '기록 없음'));
ok(rowIn(sCc, '한국') === cnt("cc = 'KR'") && rowIn(sCc, '독일') === '1/1/0' && rowIn(sCc, '오스트리아') === cnt("cc = 'AT'"), '나라: 한국 ' + rowIn(sCc, '한국') + ' · 독일 ' + rowIn(sCc, '독일') + ' · 오스트리아 ' + rowIn(sCc, '오스트리아'));
ok(rowIn(sCc, '기록 없음') === cnt('cc IS NULL'), '나라: 기록 없음 ' + rowIn(sCc, '기록 없음'));
ok(rowIn(sect(page2, '브라우저 종류'), '홈 화면 앱') === cnt("kind = 'pwa'"), '브라우저 종류: 홈 화면 앱 ' + rowIn(sect(page2, '브라우저 종류'), '홈 화면 앱'));
ok(/<td>18<\/td><td>18 <em class="p">100%<\/em><\/td>|<em class="p">\d+%<\/em>/.test(page2), '1분 안에 나감 옆에 비율');
ok(!/<script/i.test(page2), '통계 페이지에 스크립트 없음');

/* 예전 표(칸이 없는 표)로 시작해도 칸을 더하고 기록은 그대로 */
const W2 = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href + '?old')).default;
const env2 = { DB: makeD1(), MEMBERS };
env2.DB._db.exec('CREATE TABLE visitors (vid TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL)');
env2.DB._db.prepare('INSERT INTO visitors VALUES (?, ?, ?)').run('a'.repeat(32), start(today - 2) + H, start(today - 1) + H);
const r2 = await W2.fetch(new Request('https://soda-counter.example/stats', { headers: { Origin: O, 'User-Agent': UA.chrome } }), env2);
const cols2 = env2.DB._db.prepare("SELECT name FROM pragma_table_info('visitors')").all().map(x => x.name).join(',');
ok(r2.status === 200 && cols2 === 'vid,first,last,kind,land,src,cc,days', '예전 표에 칸을 더함: ' + cols2);
ok(env2.DB._db.prepare('SELECT days FROM visitors').get().days === 2, '예전 기록의 방문 일수 채움');
const r3 = await W2.fetch(new Request('https://soda-counter.example/report?range=all', { headers: { 'User-Agent': UA.chrome, Cookie: OPEN } }), env2);
ok(r3.status === 200 && (await r3.text()).includes('<h2>들어온 경로</h2>'), '예전 기록만 있어도 통계 페이지가 나옴');

/* 접속자 추이 그래프: 오늘까지 여러 날이면 막대, 하루만 고르면 안내 문구. 막대 수 = 기록이 있는 날짜 수(최근 7일 안) */
const multi = await (await req('GET', '/report?range=7')).text(), single = await (await req('GET', '/report?range=today')).text();
ok(/<h2 id="trend">접속자 추이<\/h2>\s*<div class="box trend">[\s\S]*?<svg viewBox/.test(multi), '여러 날이면 추이 그래프');
const spanDays = Math.min(7, today - Math.floor((db.prepare('SELECT MIN(first) AS f FROM visitors').get().f + SHIFT) / DAY) + 1);
ok((multi.match(/<g(?: class="tdy")?><title>/g) || []).length === spanDays && spanDays >= 2, '기록이 있는 날만큼 막대 ' + spanDays + '개');
ok(/class="tdy"><title>[^<]*오늘\(집계 중\)/.test(multi), '오늘 막대는 집계 중 표시');
ok(single.includes('추이는 이틀 이상을 고르면 보입니다.') && !single.includes('<svg viewBox'), '하루만 고르면 그래프 없이 안내');
/* 추이 기간은 위 기간과 따로 고름 */
const sep = await (await req('GET', '/report?range=today&trange=7')).text();
ok(sep.includes('<svg viewBox') && (sep.match(/<g(?: class="tdy")?><title>/g) || []).length === spanDays, '위 기간이 오늘이어도 추이는 7일');
const byDate = await (await req('GET', '/report?range=7&tfrom=' + new Date(Date.now() + 9 * 3600000 - 5 * 86400000).toISOString().slice(0, 10) + '&tto=2999-01-01')).text();
ok(byDate.includes('name="tfrom"') && byDate.includes('<svg viewBox'), '추이 날짜 직접 고르기(끝은 오늘로 자름)');
ok(!(await (await req('GET', '/report?range=7&trange=abc')).text()).includes('Error'), '모르는 trange는 위 기간을 따름');

/* ───── 홈의 배너를 누른 수(/click): 학원 홈페이지 배너(2026.12.24) ───── */
const BN = 'homepage/banner';
const clicks = () => db.prepare('SELECT k, day, vid, n FROM clicks ORDER BY vid').all().map(x => [x.k, x.day, x.vid, x.n].join(' '));
/* 제목이 title 로 시작하는 칸의 글자(제목 · 수 · 설명) */
const cardOf = (html, title = '학원 홈페이지 배너') => (html.match(/<div class="card(?: full)?"><div class="k">.*?<\/div><\/div>/g) || []).map(x => x.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).filter(x => x.startsWith(title)).join(' | ');
const isoOf = d => new Date(d * DAY).toISOString().slice(0, 10);
ok(db.prepare("SELECT v FROM meta WHERE k = 'clicks_since'").get(), 'clicks_since 적음');
ok(cardOf(await (await req('GET', '/report?range=today')).text()) === '학원 홈페이지 배너를 누른 사람 0 명 누른 사람이 없습니다', '누른 사람이 없을 때의 카드');
const [B1, B2] = [G1, G5];   // 오늘 온 브라우저 둘
ok((await req('POST', '/click', B1 + '\n' + BN, UA.chrome)).status === 200 && (await req('POST', '/click', B1 + '\n' + BN, UA.chrome)).status === 200, '같은 사람이 두 번 누름');
ok((await req('POST', '/click', B2 + '\n' + BN + '\n', UA.safari)).status === 200, '다른 사람이 누름');
ok((await req('POST', '/click', '\n' + BN, UA.kakao)).status === 200, '쿠키가 없는 브라우저(빈 번호)');
ok(same(clicks(), [`${BN} ${today}  1`].concat([B1 + ' 2', B2 + ' 1'].sort().map(x => `${BN} ${today} ${x}`))), '사람마다 하루 한 줄에 횟수를 더함 ' + JSON.stringify(clicks()));
const kept = clicks();
for (const [body, what] of [['xyz\n' + BN, '이상한 번호'], [B1, '버튼 이름 없음'], [B1 + '\nabc', '모르는 버튼'], [B1 + '\n' + BN + '\n' + 'x'.repeat(200), '너무 긴 본문']]) ok((await req('POST', '/click', body, UA.chrome)).status === 400, what + '은 받지 않음');
ok((await req('POST', '/click', B1 + '\n' + BN, UA.googlebot)).status === 200 && (await req('POST', '/click', B1 + '\n' + BN)).status === 200 && (await req('POST', '/click', B1 + '\n' + BN + '\nw', UA.chrome)).status === 200, '로봇 · User-Agent 없음 · 자동화 브라우저의 신호');
ok((await W.fetch(new Request('https://soda-counter.example/click', { method: 'POST', body: B1 + '\n' + BN, headers: { Origin: 'https://example.com', 'User-Agent': UA.chrome } }), env)).status === 403, '다른 사이트에서 온 신호는 받지 않음');
ok((await req('GET', '/click', undefined, UA.chrome)).status === 404, 'GET 은 없음');
ok(same(clicks(), kept), '받지 않은 신호와 로봇의 신호는 적지 않음');
/* 통계 페이지: 카드(누른 사람 · 횟수 · 방문한 사람 가운데 비율)와 날짜별 표의 「홈페이지 배너」(다섯째 칸) · 「만든 사람 배너」(여섯째 칸) */
q0 = env.DB._stats.queries;
const hAll = await (await req('GET', '/report?range=all')).text(), hTd = await (await req('GET', '/report?range=today')).text();
ok(env.DB._stats.queries - q0 <= 100, '통계 페이지 두 번의 쿼리 수 ' + (env.DB._stats.queries - q0));
const visToday = db.prepare('SELECT COUNT(DISTINCT vid) AS n FROM visits WHERE day = ?').get(today).n, share = (Math.round(3 / visToday * 1000) / 10).toFixed(1) + '%', label = isoOf(today).replace(/-/g, '.');
ok(cardOf(hTd) === `학원 홈페이지 배너를 누른 사람 3 명 모두 4회 누름 · 방문한 ${visToday}명의 ${share}`, '오늘의 카드: ' + cardOf(hTd));
ok(cardOf(hAll) === `학원 홈페이지 배너를 누른 사람 3 명 모두 4회 누름 · ${label}부터 방문한 ${visToday}명의 ${share}`, '전체의 카드(비율은 세기 시작한 날부터): ' + cardOf(hAll));
const rowsOf = html => sect(html, '날짜별').match(/<tr[^>]*><td>\d\d\.\d\d.*?<\/tr>/g) || [], tdOf = i => r => ((r.match(/<td[^>]*>.*?<\/td>/g) || [])[i] || '').replace(/<[^>]+>/g, ''), hpTd = tdOf(4), atTd = tdOf(5);
const dayRows = rowsOf(hAll);
ok(hpTd(dayRows[0]) === '3' && dayRows.length > 1 && dayRows.slice(1).every(r => hpTd(r) === '—'), '날짜별 표: 오늘 3, 세기 전 날짜는 — ' + JSON.stringify(dayRows.map(hpTd)));
ok(dayRows.every(r => (r.match(/<td/g) || []).length === 6) && (sect(hAll, '날짜별').match(/<th>/g) || []).length === 6 && hAll.includes(`홈페이지 배너는 ${label}부터, 만든 사람 배너는 ${label}부터 셉니다.`), '날짜별 표의 칸은 여섯, 세기 시작한 날 안내');
ok(cardOf(await (await req('GET', `/report?from=${isoOf(today - 3)}&to=${isoOf(today - 1)}`)).text()) === `학원 홈페이지 배너를 누른 사람 — ${label}부터 셉니다`, '세기 전 기간만 고르면 —');
/* 다른 날 또 누르면 날짜별로는 따로, 기간으로는 한 사람 */
db.prepare("UPDATE meta SET v = ? WHERE k = 'clicks_since'").run(start(today - 1) + H);
db.prepare('INSERT INTO clicks (k, day, vid, n) VALUES (?, ?, ?, 5)').run(BN, today - 1, B1);
const hTwo = await (await req('GET', '/report?range=all')).text(), two2 = rowsOf(hTwo).map(hpTd);
ok(/누른 사람 3 명 모두 9회 누름/.test(cardOf(hTwo)) && two2[0] === '3' && two2[1] === '1', '이틀에 걸쳐 누른 사람은 한 명: ' + cardOf(hTwo) + ' ' + JSON.stringify(two2));

/* ───── 만든 사람 배너를 누른 수(2026.12.31): 학원 홈페이지 배너와 섞이지 않고, 세기 시작한 날도 따로 ───── */
{
  const AT = 'autor/banner', MK = '만든 사람 배너', hpKept = clicks(), cHp = cardOf(hTwo);
  ok(db.prepare("SELECT v FROM meta WHERE k = 'autor_since'").get(), 'autor_since 적음');
  ok(cardOf(hTwo, MK) === `만든 사람 배너를 누른 사람 0 명 ${label}부터 누른 사람이 없습니다`, '만든 사람: 누른 사람이 없을 때의 카드: ' + cardOf(hTwo, MK));
  for (const [body, ua, what] of [[B1 + '\n' + AT, UA.chrome, '한 사람이 누름'], [B1 + '\n' + AT, UA.chrome, '같은 사람이 또 누름'], [B2 + '\n' + AT + '\n', UA.safari, '다른 사람이 누름']]) ok((await req('POST', '/click', body, ua)).status === 200, '만든 사람: ' + what);
  const atKept = clicks().filter(x => x.startsWith(AT));
  ok(same(atKept, [B1 + ' 2', B2 + ' 1'].sort().map(x => `${AT} ${today} ${x}`)) && same(clicks().filter(x => !x.startsWith(AT)), hpKept), '만든 사람: 제 이름으로만 적힘 ' + JSON.stringify(clicks()));
  await req('POST', '/click', B2 + '\n' + AT, UA.googlebot); await req('POST', '/click', B2 + '\n' + AT + '\nw', UA.chrome);
  ok(same(clicks().filter(x => x.startsWith(AT)), atKept), '만든 사람: 로봇과 자동화 브라우저는 적지 않음');
  const hT = await (await req('GET', '/report?range=today')).text(), hA = await (await req('GET', '/report?range=all')).text(), sh = (Math.round(2 / visToday * 1000) / 10).toFixed(1) + '%';
  ok(cardOf(hT, MK) === `만든 사람 배너를 누른 사람 2 명 모두 3회 누름 · 방문한 ${visToday}명의 ${sh}`, '만든 사람: 오늘의 카드: ' + cardOf(hT, MK));
  ok(cardOf(hA, MK) === `만든 사람 배너를 누른 사람 2 명 모두 3회 누름 · ${label}부터 방문한 ${visToday}명의 ${sh}` && cardOf(hA) === cHp, '만든 사람: 전체의 카드, 학원 홈페이지 배너의 카드는 그대로: ' + cardOf(hA, MK) + ' | ' + cardOf(hA));
  const rA = rowsOf(hA);
  ok(atTd(rA[0]) === '2' && rA.slice(1).every(r => atTd(r) === '—') && same(rA.map(hpTd), two2), '날짜별 표: 두 배너가 따로 ' + JSON.stringify(rA.map(r => hpTd(r) + ' ' + atTd(r))));
  ok(cardOf(await (await req('GET', `/report?from=${isoOf(today - 1)}&to=${isoOf(today - 1)}`)).text(), MK) === `만든 사람 배너를 누른 사람 — ${label}부터 셉니다`, '만든 사람: 세기 전 기간만 고르면 —');

  /* 학원 홈페이지 배너만 세던 서버에 이 코드가 올라가면: 전에 센 것과 그 시작 시각은 그대로, 만든 사람은 그때부터 */
  const env3 = { DB: makeD1(), MEMBERS }, d3 = env3.DB._db, W3 = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href + '?autor')).default, since = start(today - 7) + H;
  d3.exec('CREATE TABLE clicks (k TEXT NOT NULL, day INTEGER NOT NULL, vid TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (k, day, vid)) WITHOUT ROWID; CREATE TABLE meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL)');
  d3.prepare("INSERT INTO meta VALUES ('clicks_since', ?)").run(since); d3.prepare('INSERT INTO clicks VALUES (?, ?, ?, 2)').run(BN, today - 2, B1);
  const h3 = await (await W3.fetch(new Request('https://soda-counter.example/report?range=7', { headers: { 'User-Agent': UA.chrome, Cookie: OPEN } }), env3)).text(), m3 = k => (d3.prepare('SELECT v FROM meta WHERE k = ?').get(k) || {}).v;
  ok(m3('clicks_since') === since && m3('autor_since') >= now && cardOf(h3).startsWith('학원 홈페이지 배너를 누른 사람 1 명 모두 2회 누름') && cardOf(h3, MK) === `만든 사람 배너를 누른 사람 0 명 ${label}부터 누른 사람이 없습니다`, '쓰던 서버에 올릴 때: ' + cardOf(h3) + ' | ' + cardOf(h3, MK));
}

/* ───── 로봇으로 보이는 접속 따로 두기(2026.12.27) ───── */
{
  const sendCf = (body, ua, cf) => {
    const r = new Request('https://soda-counter.example/ping', { method: 'POST', body, headers: { Origin: O, 'User-Agent': ua } });
    Object.defineProperty(r, 'cf', { value: cf });
    return W.fetch(r, env);
  };
  const inV = v => db.prepare('SELECT first, last, days, kind, land, src, cc FROM visitors WHERE vid = ?').get(v);
  const inD = v => db.prepare('SELECT first, kind, land, src, cc, net FROM doubt WHERE vid = ?').get(v);
  const botN = () => db.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM bots').get().n;
  const total = async () => (await (await req('GET', '/stats', undefined, UA.chrome)).json()).total;
  const SG = { country: 'SG', asOrganization: 'Alibaba Cloud' }, t0 = await total(), b0 = botN();
  ok(db.prepare("SELECT v FROM meta WHERE k = 'doubt_since'").get(), 'doubt_since 적음');

  const S1 = vid();
  await sendCf(S1 + '\njugend\n\n', UA.chrome, SG);
  ok(!inV(S1) && inD(S1) && inD(S1).land === 'jugend' && inD(S1).src === '' && inD(S1).net === 'Alibaba Cloud', '싱가포르 로봇은 따로 둠 ' + JSON.stringify(inD(S1)));
  ok(!db.prepare('SELECT 1 FROM visits WHERE vid = ?').get(S1) && await total() === t0 && botN() === b0 + 1, '누적 접속자 · 온 학습일에 들어가지 않음');
  await sendCf(S1, UA.chrome, SG);
  ok(!inV(S1), '40초 안에 다시 온 신호로는 옮기지 않음');
  db.prepare('UPDATE doubt SET first = first - 61000 WHERE vid = ?').run(S1);
  const f1 = inD(S1).first;
  await sendCf(S1, UA.chrome, SG);
  const v1 = inV(S1);
  ok(v1 && !inD(S1) && v1.first === f1 && v1.last > v1.first && v1.land === 'jugend' && v1.src === '' && v1.cc === 'SG' && v1.days === 1, '1분 넘게 머물면 처음 것 그대로 접속자로 ' + JSON.stringify(v1));
  ok(await total() === t0 + 1 && db.prepare('SELECT COUNT(*) AS n FROM visits WHERE vid = ?').get(S1).n === 1, '접속자 한 명, 온 학습일 하루');
  await sendCf(S1, UA.chrome, SG);
  ok(!inD(S1) && inV(S1).days === 1, '접속자로 적힌 뒤에는 보통 신호');

  const S2 = vid();
  await sendCf(S2 + '\nbasis\n\n', UA.chrome, SG);
  db.prepare('UPDATE doubt SET first = first - ? WHERE vid = ?').run(DAY, S2);
  await sendCf(S2, UA.chrome, SG);
  ok(inV(S2) && inV(S2).days === 2 && db.prepare('SELECT COUNT(*) AS n FROM visits WHERE vid = ?').get(S2).n === 2, '다른 날 다시 오면 방문 2일 ' + JSON.stringify(inV(S2)));

  const cases = [
    ['독일 가정용 회선', UA.chrome, 'inhalt', '', { country: 'DE', asOrganization: 'Deutsche Telekom AG' }, true],
    ['한국 통신사', UA.chrome, 'vokalab', '', { country: 'KR', asOrganization: 'Korea Telecom' }, true],
    ['클라우드 망(독일)', UA.chrome, 'inhalt', '', { country: 'DE', asOrganization: 'Hetzner Online GmbH' }, false],
    ['페이스북 확인 로봇(미국)', UA.chrome, 'basis', 'https://facebook.com/', { country: 'US', asOrganization: 'Facebook, Inc.' }, false],
    ['비공개 릴레이(Akamai)', UA.safari, 'inhalt', '', { country: 'DE', asOrganization: 'Akamai Technologies' }, true],
    ['비공개 릴레이(Cloudflare)', UA.safari, 'inhalt', '', { country: 'KR', asOrganization: 'Cloudflare, Inc.' }, true],
    ['싱가포르 사람이 스레드에서', UA.chrome, 'basis', 'https://l.threads.com/', { country: 'SG', asOrganization: 'Singtel' }, true],
    ['싱가포르 카카오톡', UA.kakao, 'inhalt', '', { country: 'SG', asOrganization: 'StarHub' }, true],
    ['망 이름을 모름(한국)', UA.chrome, 'inhalt', '', { country: 'KR' }, true]
  ];
  for (const [name, ua, land, ref, cf, human] of cases) {
    const v = vid();
    await sendCf(v + '\n' + land + '\n' + ref + '\n', ua, cf);
    ok(human ? inV(v) && !inD(v) : !inV(v) && inD(v), name + (human ? ' → 접속자' : ' → 따로 둠'));
  }
  const P1 = vid();
  await sendCf(P1 + '\ninhalt\n\ns', UA.safari, SG);
  ok(inV(P1) && inV(P1).kind === 'pwa', '홈 화면 앱은 어디서나 접속자');
  const pg = await (await req('GET', '/report?range=today')).text();
  const dn = db.prepare('SELECT COUNT(*) AS n FROM doubt').get().n;
  ok(dn === 2 && pg.includes('이 기간에 따로 둔 접속은 2건(독일 1건, 미국 1건)입니다.'), '통계 페이지에 따로 둔 수 ' + dn);

  /* 이미 섞여 있던 싱가포르 로봇을 한 번만 옮김 */
  const W3 = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href + '?doubt')).default;
  const env3 = { DB: makeD1() }, d3 = env3.DB._db, T = Date.now() - 3 * DAY;
  d3.exec('CREATE TABLE visitors (vid TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL, days INTEGER NOT NULL DEFAULT 1, kind TEXT, land TEXT, src TEXT, cc TEXT)');
  d3.exec('CREATE TABLE visits (day INTEGER NOT NULL, vid TEXT NOT NULL, PRIMARY KEY (day, vid)) WITHOUT ROWID');
  d3.exec('CREATE TABLE meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL)');
  d3.prepare("INSERT INTO meta VALUES ('visits_since', ?)").run(T);
  const put = (v, last, days, kind, land, src, cc) => { d3.prepare('INSERT INTO visitors VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(v, T, last, days, kind, land, src, cc); d3.prepare('INSERT INTO visits VALUES (?, ?)').run(Math.floor((T + SHIFT) / DAY), v); };
  put('b1', T, 1, 'web', 'jugend', '', 'SG'); put('b2', T, 1, 'web', 'basis', '', 'SG');
  put('h1', T + 120000, 1, 'web', 'basis', '', 'SG'); put('h2', T, 1, 'web', 'basis', 'l.threads.com', 'SG'); put('h3', T, 1, 'app', 'basis', '', 'SG');
  put('h4', T, 1, 'web', 'jugend', '', 'KR'); put('h5', T, 2, 'web', 'jugend', '', 'SG'); put('h6', T, 1, 'web', null, null, 'SG');
  const st3 = await (await W3.fetch(new Request('https://soda-counter.example/stats', { headers: { Origin: O, 'User-Agent': UA.chrome } }), env3)).json();
  const left = d3.prepare('SELECT vid FROM visitors ORDER BY vid').all().map(x => x.vid).join(), moved = d3.prepare('SELECT vid FROM doubt ORDER BY vid').all().map(x => x.vid).join();
  ok(st3.total === 6 && left === 'h1,h2,h3,h4,h5,h6' && moved === 'b1,b2', '싱가포르 로봇만 옮김: 남음 ' + left + ' / 옮김 ' + moved);
  ok(d3.prepare('SELECT COUNT(*) AS n FROM visits').get().n === 6, '옮긴 브라우저의 온 학습일도 뺌');
  put('b3', T, 1, 'web', 'jugend', '', 'SG');
  const W4 = (await import(pathToFileURL(path.resolve(process.argv[2] || '../worker.js')).href + '?doubt2')).default;
  await W4.fetch(new Request('https://soda-counter.example/stats', { headers: { Origin: O, 'User-Agent': UA.chrome } }), env3);
  ok(d3.prepare("SELECT 1 AS x FROM visitors WHERE vid = 'b3'").get(), '한 번만 옮김');
}

console.log('접속자 시험 %d개 통과', n);

