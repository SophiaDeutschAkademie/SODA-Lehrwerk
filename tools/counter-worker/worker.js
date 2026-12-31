/* SODA 접속자 카운터 서버 (Cloudflare Worker, 이름: soda-counter)

   SODA-Lehrwerk 목차 맨 위에 「누적 접속자」·「재방문율」·「지금 공부 중」을 보여 주고,
   선생님용 접속 통계 페이지(/report)에 고른 기간의 방문한 사람·처음 온 사람·다시 온 사람을 보여 줍니다.
   각 학습 앱 페이지가 1분마다 보내는 신호(ping)로 접속 중인 사람과 다시 온 사람을 셉니다.

   Cloudflare 설정
   - D1 데이터베이스 soda-counter를 이 Worker에 바인딩합니다. 변수 이름은 DB입니다. 표는 첫 요청 때 자동으로 만들고,
     예전 표에 없는 칸(방문 일수 days)과 표(온 학습일 visits)도 그때 더합니다.
   - (선택) 텍스트 변수 BASE_TOTAL에 숫자를 넣으면 누적 접속자에 더해서 보여 줍니다.
     이 카운터를 켜기 전의 접속자 수(예: GoatCounter의 방문자 수)를 이어서 보여 줄 때 씁니다.

   요청
   - POST /ping    본문: 브라우저가 만든 무작위 id(32자리 16진수). 응답은 쓰지 않습니다.
                   id 뒤에 줄을 바꿔 세 가지를 더 보낼 수 있습니다(2026.12.18, 아래 「들어온 페이지 · 들어온 경로 · 나라」):
                   둘째 줄 들어온 묶음(첫 폴더 이름, 목차는 inhalt), 셋째 줄 들어온 경로(document.referrer 에서 ? 뒤를 뺀 주소),
                   넷째 줄 표시(w 자동화 브라우저, s 홈 화면에 추가한 앱, c 쿠키를 저장하지 못한 브라우저).
                   id만 보내는 예전 화면의 신호도 그대로 받습니다.
   - GET  /stats   {total, live, rate}  total: 누적 접속자(기기·브라우저 기준), live: 최근 2분 안에 신호를 보낸 사람 수,
                   rate: 재방문율(%, 소수 한 자리). 어제까지 처음 온 사람 가운데 다른 날 다시 온 사람의 비율.
                   한 번 와서 1분이 안 되어 나간 브라우저는 빼고 셉니다(아래 「재방문을 세는 법」)
   - GET  /report  관리자용 접속 통계 페이지. 관리자 비밀번호를 넣은 브라우저에서만 열리고 그 밖에는 비밀번호 칸만 나옵니다(zugang.js). 기간은 ?from=2026-12-07&to=2026-12-13 처럼 날짜로 고르거나
                   ?range=today|7|14|30|month|lastmonth|all 로 고릅니다. 고르지 않으면 최근 14일입니다.
   - POST /report  통계 페이지의 비밀번호 화면에서 들어올 때(pw)와 나갈 때(out). zugang.js
   - POST /click   버튼을 누른 신호(2026.12.24). 본문: id, 둘째 줄 버튼 이름(CLICK_KEYS 에 있는 것만), 셋째 줄 표시(w 자동화 브라우저).
                   id는 /ping 과 같은 번호이고, 쿠키가 없는 브라우저이면 빈 줄입니다. 응답은 쓰지 않습니다.
                   지금은 목차 홈 탭의 학원 홈페이지 배너(homepage/banner)와 「만든 사람」 배너(autor/banner, 2026.12.31)를 셉니다. 로봇의 신호는 적지 않습니다.
   - GET  /        상태 확인 {ok}
   - POST /ans     학습 앱의 답 하나(이름 없이). 본문(JSON, 1500자까지): {a 앱, q 문항 열쇠, ok 1 맞음 · 0 틀림, g 틀린 답(60자까지, sw는 문장이라 160자까지),
                   x 정답(80자까지), s 문장(200자까지)}. a는 fk(Fehlerklinik) · sx(Syntalab 문법 연습) · ft(Formentrainer) · sw(Satzwerkstatt 문장 강화).
                   앱이 같은 브라우저에서 같은 문항을 두 번 보내지 않습니다(처음 푼 결과만). 응답은 쓰지 않습니다.
   - GET  /ans/stats?a=fk   {a, t, q: {문항 열쇠: [푼 수, 틀린 수]}}  Fehlerklinik이 「풀어 본 사람 · 틀린 사람」을 보여 줄 때 씁니다(5분 캐시).
   - GET  /ans/top?a=sx&min=3&limit=200[&fmt=tsv]   많이 틀린 문항과 자주 나온 틀린 답(문항마다 5개). 주 2회 새 Fehlerklinik 문장을 만들 때 씁니다.

   재방문을 세는 법
   - 하루(학습일)는 한국 시간 새벽 4시에 바뀝니다. 밤 12시를 넘겨 이어서 공부한 것은 다시 온 것으로 세지 않습니다.
   - 브라우저가 어떤 학습일에 신호를 보내면 그 학습일을 visits 표에 한 번 적습니다.
     처음 온 학습일 뒤의 학습일에 적힌 방문이 「다시 온」 방문입니다.
   - 방문 일수(days)는 브라우저마다 온 학습일 수입니다. 2일 이상이면 재방문 학습자입니다.
   - 재방문율에서는 「한 번 와서 1분이 안 되어 나간 브라우저」(방문 일수 1일이고 첫 신호 뒤 40초 넘게 신호가 없어
     마지막 신호 시각이 처음 온 시각과 같은 브라우저)를 뺍니다. 페이지는 열자마자 한 번, 그 뒤 1분마다 신호를 보내므로
     1분 안에 닫은 브라우저가 여기에 들어갑니다. 잠깐 들른 사람, 다른 앱 안에서 잠깐 연 화면, 로봇이 대부분입니다(2026.12.17).

   로봇 가려내기(2026.12.17)
   - /ping 요청의 User-Agent로 브라우저 종류를 가립니다(kindOf). 검색 로봇·자동 확인 도구(HeadlessChrome 등)와
     User-Agent가 없는 요청은 접속자로 세지 않고, 학습일마다 신호 수만 bots 표에 적습니다(통계 페이지에 「세지 않은 로봇 신호」로 나옴).
   - 사람의 브라우저는 visitors 표의 kind 칸에 종류를 적습니다: web(일반 브라우저) · kakao(카카오톡 안에서 연 화면) ·
     app(네이버·인스타그램·밴드 등 다른 앱 안에서 연 화면) · pwa(홈 화면에 추가한 Lehrwerk 앱, 2026.12.18).
     그 전에 온 브라우저는 비어 있다가 다시 오면 그때 적힙니다.
   - 화면이 자동화 브라우저라고 알려 온 신호(넷째 줄의 w, navigator.webdriver)도 로봇으로 셉니다(2026.12.18).
     User-Agent를 보통 브라우저처럼 꾸민 자동 확인 도구가 여기에 걸립니다.
   - 아이폰의 홈 화면 앱은 User-Agent만으로는 「다른 앱」과 구분되지 않습니다. 화면이 넷째 줄에 s를 보내면 pwa로 적고,
     전에 app · web으로 적힌 브라우저도 pwa로 고칩니다.

   로봇으로 보이는 접속은 따로 둡니다(2026.12.27)
   - User-Agent를 보통 크롬처럼 꾸민 로봇은 위 방법으로 가려지지 않습니다. 2026.12.20~21에 싱가포르에서 들어온 접속 200여 건이
     교재 목차 세 곳을 링크 없이 열고 모두 1분 안에 나갔고, 하나도 다시 오지 않았습니다.
   - 서버를 빌려 주는 회사(클라우드 · 데이터센터)의 망에서 왔거나(DOUBT_NET), 이런 로봇이 몰리는 나라에서 링크 없이 연
     일반 브라우저(DOUBT_CC)는 처음 신호를 visitors 가 아니라 doubt 표에 적습니다. 누적 접속자 · 지금 공부 중 · 통계에 들어가지 않습니다.
   - 같은 브라우저가 40초 넘게 지나 다시 신호를 보내면(1분 넘게 머물렀거나 나중에 다시 옴) 사람으로 보고, 처음 온 시각과 들어온 곳을
     그대로 가지고 visitors 로 옮깁니다. 그래서 싱가포르나 VPN에서 공부하는 사람도 세어집니다.
   - 이미 섞여 있던 싱가포르 접속(1분 안에 나가고 다시 오지 않은 것)은 처음 요청 때 한 번 doubt 로 옮깁니다. 지우지 않습니다.
   - doubt 에는 망 이름(예: Alibaba Cloud)도 적습니다. IP는 적지 않습니다. 180일이 지난 줄은 지웁니다.

   들어온 페이지 · 들어온 경로 · 나라(2026.12.18)
   - 처음 온 브라우저가 어느 페이지로, 어디서 들어와서 1분 안에 나가는지 통계 페이지에서 보려고 적습니다.
   - 화면은 id를 새로 만든 때에만 들어온 묶음과 들어온 경로를 함께 보냅니다. 서버는 그 브라우저를 처음 적을 때만
     visitors 의 land(묶음)와 src(들어온 경로를 줄인 값)에 적고, 그 뒤로는 고치지 않습니다.
   - src 에는 주소 전체가 아니라 줄인 값만 적습니다(srcOf): 다른 사이트는 호스트 이름(search.naver.com), 같은 주소 안의
     다른 저장소 · 폴더는 self/SODA-LERNPORTAL · self/SODA-Lehrwerk/lernmethoden, 안드로이드 앱은 app/com.kakao.talk,
     들어온 경로가 없으면 빈 글자. 검색어는 화면이 보내지 않습니다.
   - 쿠키를 저장하지 못하는 브라우저(넷째 줄의 c)는 페이지를 열 때마다 id가 새로 만들어져 처음 온 사람으로 다시 세어집니다.
     들어온 경로 대신 x/nocookie 라고 적어 통계 페이지에서 따로 보이게 합니다.
   - cc(나라)는 Cloudflare가 요청마다 알려 주는 나라 코드(request.cf.country)입니다. 처음 적을 때 적고,
     그 전에 온 브라우저는 다시 오면 그때 적힙니다.
   - id만 보내는 예전 화면(기기에 남아 있던 화면)으로 처음 온 브라우저는 land · src 가 비어 통계 페이지에 「기록 없음」으로 나옵니다.

   복습 알림(2026.12.27)
   - 알림 서버도 이 Worker 안에 있습니다. 코드는 push.js, 주소는 /push/…, 15분마다 보내는 일은 아래 scheduled(). 설명은 README 「복습 알림」.

   발음 채점(2026.12.27)
   - 발음 훈련(aussprachetraining/)의 녹음을 채점하는 서버도 이 Worker 안에 있습니다. 코드는 aus.js, 주소는 /aus/…. 녹음은 저장하지 않습니다. 설명은 README 「발음 훈련」.
   - 어떤 회원이 몇 번 채점받고 얼마나 연습했는지는 aus-log.js 가 적고 통계 페이지에 보여 줍니다. 이것만은 아이디를 적습니다.

   저장하는 것: 무작위 id, 처음 온 시각, 마지막 신호 시각, 방문 일수, 온 학습일, 브라우저 종류(위 네 가지 중 하나),
   들어온 묶음, 들어온 경로를 줄인 값, 나라 코드, 학습일별 로봇 신호 수, 홈의 두 배너(학원 홈페이지 · 만든 사람)를 누른 학습일과 횟수.
   접속자 기록에는 이름·IP·학습 기록·User-Agent 원문·들어온 주소 전체를 저장하지 않습니다.
   학습 앱의 답(/ans)은 문항마다 푼 수 · 틀린 수 · 마지막 정답 · 마지막 문장과, 서로 다른 틀린 답(문항마다 40개까지)과 그 수만 적습니다.
   누가 보냈는지(id · IP)는 적지 않습니다. */
import { PUSH_TABLES, pushCheck, pushKey, pushPost, pushRun } from './push.js';
import { AUS_TABLES, ausCheck, ausReport, ausScore, ausState, ausZeit } from './aus.js';
import { logClean, logHtml } from './aus-log.js';
import { lockMain, outForm, viewer, viewPost } from './zugang.js';


const ORIGINS = ['https://sophiadeutschakademie.github.io'];
const LIVE_MS = 150 * 1000;   // 마지막 신호가 이 시간 안이면 접속 중
const THROTTLE_MS = 40 * 1000; // 같은 id의 쓰기는 이 간격보다 자주 하지 않음
const DAY_MS = 86400000;
const DAY_SHIFT = 5 * 3600000; // 한국 시간(UTC+9) 새벽 4시에 날이 바뀌게: (시각 + 5시간) ÷ 하루
const DEFAULT_RANGE = '14';    // 통계 페이지에서 기간을 고르지 않았을 때 보여 줄 기간(PRESETS의 키)
const ANS_APPS = { fk: 'Fehlerklinik', sx: 'Syntalab 문법 연습', ft: 'Formentrainer', sw: 'Satzwerkstatt' };   // /ans를 쓰는 학습 앱
const ANS_G_LEN = { sw: 160 };  // 틀린 답을 적는 길이(앱마다). 없으면 60자. 문장 강화는 답이 문장 하나라 길게 둠
const ANS_MAX_G = 40;          // 문항마다 모아 두는 서로 다른 틀린 답의 수
const BANNER = 'homepage/banner';   // 목차 홈 탭의 학원 홈페이지 배너(assets/lern/toc.js 의 onBanner). GoatCounter 이벤트 이름과 같음
const AUTOR = 'autor/banner';       // 목차 홈 탭의 「만든 사람」 배너(2026.12.31, 같은 함수)
const CLICK_KEYS = [BANNER, AUTOR]; // /click 이 받는 버튼 이름

const dayOf = t => Math.floor((t + DAY_SHIFT) / DAY_MS);           // 학습일 번호
const dayStart = d => d * DAY_MS - DAY_SHIFT;                     // 그 학습일이 시작되는 시각(새벽 4시)
const DAY_SQL = col => `CAST((${col} + ${DAY_SHIFT}) / ${DAY_MS} AS INTEGER)`;

/* 한 번 와서 1분이 안 되어 나간 브라우저(QUICK)와 그 나머지(STAYED: 40초 넘게 머물렀거나 다른 날 다시 옴). 재방문율의 분모는 STAYED */
const QUICK = '(days = 1 AND last = first)';
const STAYED = '(days >= 2 OR last > first)';

/* 브라우저 종류. 로봇은 접속자로 세지 않습니다. 순서대로 봅니다: 로봇 → 카카오톡 → 다른 앱 → 일반 브라우저 */
const BOT_UA = /bot\b|crawl|spider|slurp|yeti|daumoa|daum\/|headless|lighthouse|inspectiontool|googleother|mediapartners|adsbot|apis-google|storebot|feedfetcher|facebookexternalhit|scrap|bytespider|petalbot|python|curl|wget|httpclient|okhttp|axios|node-fetch|undici|go-http|java\/|phantomjs|puppeteer|playwright|selenium|prerender|ptst|gtmetrix|pingdom|uptime/i;
const APP_UA = /naver\(inapp|instagram|fban|fbav|fb_iab|line\/|daumapps|band\/|barcelona|everytimeapp|micromessenger|musical_ly|bytedancewebview|tiktok|; ?wv\)/i;
const KINDS = [['web', '일반 브라우저'], ['pwa', '홈 화면 앱'], ['kakao', '카카오톡'], ['app', '다른 앱'], ['', '종류 기록 전']];
function kindOf(ua) {
  ua = String(ua || '');
  if (!ua || (BOT_UA.test(ua) && !/cubot/i.test(ua))) return 'bot';   // CUBOT은 휴대폰 상표
  if (/kakaotalk/i.test(ua)) return 'kakao';
  if (APP_UA.test(ua) || (/\b(iPhone|iPad|iPod)\b/.test(ua) && !/Safari\//.test(ua))) return 'app';   // 아이폰 앱 안의 화면은 Safari/가 없음
  return 'web';
}

/* 로봇으로 보이는 접속(위 설명). 망 이름은 Cloudflare가 알려 주는 request.cf.asOrganization 입니다.
   아이폰 비공개 릴레이(Cloudflare · Akamai · Fastly)는 사람이 쓰므로 넣지 않습니다 */
const DOUBT_CC = ['SG', 'HK', 'CN'];
const DOUBT_NET = /\b(amazon|aws|microsoft|azure|google llc|google cloud|alibaba|aliyun|tencent|huawei|byteplus|bytedance|volcengine|ucloud|oracle|digitalocean|linode|vultr|choopa|constant company|ovh|hetzner|contabo|leaseweb|scaleway|ionos|hostinger|hostwinds|colocrossing|datacamp|m247|psychz|quadranet|zenlayer|naver cloud|facebook|meta platforms|hosting|vps|data ?cent(?:er|re)s?)\b/i;
const DOUBT_KEEP_MS = 180 * DAY_MS;
function netOf(request) {
  const n = request.cf && request.cf.asOrganization;
  return typeof n === 'string' ? n.replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60) : '';
}
function doubtful(kind, src, cc, net) {
  return kind === 'web' && (DOUBT_NET.test(net) || (DOUBT_CC.indexOf(cc) >= 0 && !src));
}

/* ───── 들어온 페이지 · 들어온 경로 · 나라 ───── */

const SELF_HOST = 'sophiadeutschakademie.github.io';
const NOCOOKIE = 'x/nocookie';   // 쿠키를 저장하지 못한 브라우저. srcOf 가 만들 수 없는 값

/* 들어온 묶음(첫 폴더 이름)과 통계 페이지에 보여 줄 이름. 여기에 없는 폴더는 폴더 이름 그대로 보여 줍니다 */
const LANDS = {
  inhalt: '목차', grammatik: 'Syntalab(문법 교재)', formentrainer: 'Formentrainer(변화 훈련)', fehlerklinik: 'Fehlerklinik(오류 클리닉)',
  kinder: '어린이 독일어', jugend: '청소년 독일어', basis: '성인 독일어', studium: '대학생 독일어', beruf: '직장인 독일어',
  lesetraining: '독해 훈련', hoertraining: '듣기 훈련', sprechtraining: '말하기 훈련', schreibtraining: '쓰기 훈련',
  diktattraining: '받아쓰기 훈련', aussprachetraining: '발음 훈련', nuancentraining: '뉘앙스 훈련', vokalab: 'Vokalab(단어장)', praepositionen: '전치사', praefixe: '전철', ausdruecke: '표현 카드',
  /* 아래 다섯은 2026.12.26에 표현 카드로 합친 앱(그 전의 기록에 남은 이름) */
  'verben-mit-praepositionen': '동사와 전치사 결합', 'nomen-verb-verbindungen': '명사와 동사 연어', redemittel: '회화 표현',
  'kuerze-wuerze': '일상을 위한 MSG', 'business-deutsch': '비즈니스 독일어', testdaf: 'TestDaF 모의고사', dtz: 'DTZ 모의고사',
  sprechen: 'Sprechen(말하기 연습)', wiederholung: '오늘 복습', 'meine-woerter': '내 단어', 'mein-lernen': '나의 학습', suche: '검색',
  konto: '회원 가입·로그인', lernmethoden: '독일어 공부법', nachschlagen: '찾아보기(검색으로 들어오는 글)', pdf: 'PDF 교재', autor: '만든 사람'
};
function landOf(s) {
  s = String(s || '').trim();
  return /^[a-z0-9-]{1,40}$/.test(s) ? s : null;
}

/* 들어온 경로(주소)를 줄인 값으로. 주소 전체는 저장하지 않습니다. 경로가 없거나 읽을 수 없으면 빈 글자 */
function srcOf(ref) {
  ref = String(ref || '').trim();
  if (!ref) return '';
  let u;
  try { u = new URL(ref); } catch (e) { return ''; }
  const host = u.hostname.toLowerCase();
  if (u.protocol === 'android-app:') return /^[a-z0-9._]{1,80}$/.test(host) ? 'app/' + host : '';    // 안드로이드 앱에서 연 링크
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
  if (host === SELF_HOST) {                                                                           // 같은 주소 안의 다른 저장소 · 폴더
    const seg = u.pathname.split('/').filter(Boolean).filter(x => /^[A-Za-z0-9._-]{1,60}$/.test(x) && !/\.html?$/i.test(x));
    if (!seg.length) return 'self';
    return 'self/' + seg[0] + (seg[0] === 'SODA-Lehrwerk' && seg[1] ? '/' + seg[1] : '');
  }
  const h = host.replace(/^(www|m|mobile)\./, '');
  return /^[a-z0-9.-]{1,60}$/.test(h) ? h : '';
}

/* 줄인 값을 통계 페이지에 보여 줄 이름으로. 여러 값이 한 이름으로 묶입니다 */
const APP_SRC = { 'com.kakao.talk': '카카오톡', 'com.nhn.android.search': '네이버 검색', 'com.google.android.googlequicksearchbox': '구글 검색',
  'com.google.android.gm': '메일', 'com.instagram.android': '인스타그램', 'com.instagram.barcelona': '스레드', 'com.facebook.katana': '페이스북',
  'com.nhn.android.band': '밴드', 'com.google.android.youtube': '유튜브', 'org.telegram.messenger': '텔레그램', 'jp.naver.line.android': '라인' };
function srcLabel(k) {
  if (!k) return '링크 없음';
  if (k === NOCOOKIE) return '쿠키를 저장하지 않는 브라우저';
  if (k === 'self' || k.startsWith('self/')) {
    const p = k.slice(5);
    if (p === 'SODA-LERNPORTAL') return '학습 포탈';
    if (p === 'SODA-Lehrwerk/lernmethoden') return '공부법 글';
    if (p === 'SODA-Lehrwerk' || p.startsWith('SODA-Lehrwerk/')) return 'Lehrwerk의 다른 페이지';
    return '다른 SODA 사이트';
  }
  if (k.startsWith('app/')) return APP_SRC[k.slice(4)] || '그 밖의 앱';
  const is = (...names) => names.some(n => k === n || k.endsWith('.' + n));
  if (is('chatgpt.com', 'openai.com', 'perplexity.ai', 'claude.ai', 'gemini.google.com', 'copilot.microsoft.com')) return 'AI 검색';
  if (/(^|\.)google\.[a-z.]{2,6}$/.test(k)) return '구글 검색';
  if (is('search.naver.com')) return '네이버 검색';
  if (is('blog.naver.com', 'cafe.naver.com', 'post.naver.com', 'in.naver.com')) return '네이버 블로그·카페';
  if (is('naver.com')) return '네이버';
  if (is('daum.net')) return '다음';
  if (is('bing.com', 'duckduckgo.com', 'yahoo.com', 'yahoo.co.jp', 'ecosia.org', 'yandex.com', 'zum.com')) return '그 밖의 검색';
  if (is('instagram.com')) return '인스타그램';
  if (is('threads.net', 'threads.com')) return '스레드';
  if (is('facebook.com')) return '페이스북';
  if (is('youtube.com', 'youtu.be')) return '유튜브';
  if (is('kakao.com')) return '카카오';
  if (is('sophiadeutsch.com')) return '학원 홈페이지';
  return k;
}

const COUNTRIES = { KR: '한국', DE: '독일', AT: '오스트리아', CH: '스위스', US: '미국', JP: '일본', CN: '중국', TW: '대만', HK: '홍콩', SG: '싱가포르',
  VN: '베트남', TH: '태국', IN: '인도', ID: '인도네시아', PH: '필리핀', AU: '호주', NZ: '뉴질랜드', CA: '캐나다', GB: '영국', IE: '아일랜드', FR: '프랑스',
  NL: '네덜란드', BE: '벨기에', LU: '룩셈부르크', IT: '이탈리아', ES: '스페인', PT: '포르투갈', SE: '스웨덴', NO: '노르웨이', DK: '덴마크', FI: '핀란드',
  PL: '폴란드', CZ: '체코', HU: '헝가리', RU: '러시아', UA: '우크라이나', TR: '튀르키예', BR: '브라질', MX: '멕시코' };
function ccOf(request) {
  const c = request.cf && request.cf.country;
  return typeof c === 'string' && /^[A-Z0-9]{2}$/.test(c) ? c : null;
}

let schemaReady = null;

export default {
  /* 15분마다(wrangler.jsonc 의 triggers.crons): 알림 시각이 된 기기에 복습 알림 보내기 */
  async scheduled(event, env) {
    if (!env.DB) return;
    await schema(env);
    const now = Date.now(), r = await pushRun(env, now, dayOf(now));
    if (r.seen) console.log(`복습 알림: 본 기기 ${r.seen} · 보냄 ${r.sent} · 없어진 기기 ${r.gone} · 실패 ${r.fail}`);
    /* 하루에 한 번(한국 시간 새벽 4시 무렵) 1년이 지난 발음 채점 기록 지우기 */
    if (now - dayStart(dayOf(now)) < 900000) await logClean(env, dayOf(now));
  },
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    const allowed = ORIGINS.indexOf(origin) >= 0;
    const cors = allowed ? { 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' } : {};
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: allowed ? 204 : 403, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    }
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';
    try {
      if (request.method === 'GET' && path === '/') return json({ ok: !!env.DB, service: 'soda-counter' }, 200, cors);
      if (!env.DB) return json({ error: 'nodb' }, 500, cors);
      if (path === '/report') {      /* 접속 통계: 관리자만(zugang.js) */
        if (request.method === 'POST') return await viewPost(env, request, url);
        if (request.method !== 'GET') return json({ error: 'notfound' }, 404, cors);
        const v = await viewer(env, request);
        if (!v) return html(page(lockMain(url.searchParams, v === null)));
        await schema(env);
        return html(await report(env, url.searchParams));
      }
      if (origin && !allowed) return json({ error: 'origin' }, 403, cors);
      await schema(env);
      if (request.method === 'GET' && path === '/stats') return json(await stats(env), 200, { ...cors, 'Cache-Control': 'public, max-age=15' });
      if (request.method === 'POST' && path === '/ans') {
        const st = await ansPost(env, await request.text());
        return json({ ok: st === 200 }, st, cors);
      }
      if (request.method === 'GET' && path === '/ans/stats') return json(await ansStats(env, url.searchParams), 200, { ...cors, 'Cache-Control': 'public, max-age=300' });
      if (request.method === 'GET' && path === '/ans/top') return ansTop(env, url.searchParams, cors);
      if (request.method === 'POST' && path === '/ping') {
        /* 본문: id [줄바꿈 들어온 묶음 [줄바꿈 들어온 경로 [줄바꿈 표시]]]. 예전 화면은 id만 보냅니다 */
        const body = await request.text();
        if (body.length > 800) return json({ error: 'input' }, 400, cors);
        const f = body.split('\n');
        const vid = (f[0] || '').trim();
        if (!/^[0-9a-f]{32}$/.test(vid)) return json({ error: 'input' }, 400, cors);
        const flags = (f[3] || '').trim();
        let kind = kindOf(request.headers.get('User-Agent'));
        if (kind === 'bot' || flags.indexOf('w') >= 0) await botPing(env, Date.now());
        else {
          if (flags.indexOf('s') >= 0) kind = 'pwa';
          const land = landOf(f[1]);
          const src = !land ? null : (flags.indexOf('c') >= 0 ? NOCOOKIE : srcOf(f[2]));
          const cc = ccOf(request), net = netOf(request);
          if (doubtful(kind, src, cc, net)) await doubtPing(env, vid, Date.now(), kind, land, src, cc, net);
          else await ping(env, vid, Date.now(), kind, land, src, cc);
        }
        return json({ ok: true }, 200, cors);
      }
      if (path.startsWith('/push/')) {
        /* 복습 알림(push.js) */
        if (request.method === 'GET' && path === '/push/key') return json({ key: await pushKey(env) }, 200, { ...cors, 'Cache-Control': 'public, max-age=3600' });
        if (request.method === 'GET' && path === '/push/check') return json(await pushCheck(env, Date.now()), 200, { ...cors, 'Cache-Control': 'no-store' });
        if (request.method !== 'POST') return json({ error: 'notfound' }, 404, cors);
        if (kindOf(request.headers.get('User-Agent')) === 'bot') return json({ error: 'bot' }, 403, cors);
        const now = Date.now(), [status, o] = await pushPost(env, path, await request.text(), now, dayOf(now));
        return json(o, status, cors);
      }
      if (path.startsWith('/aus/')) {
        /* 발음 채점(aus.js) */
        const now = Date.now();
        if (request.method === 'GET' && path === '/aus/state') return json(await ausState(env, now), 200, { ...cors, 'Cache-Control': 'public, max-age=60' });
        if (request.method === 'GET' && path === '/aus/check') return json(await ausCheck(env, now, dayOf(now)), 200, { ...cors, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' });
        const run = { '/aus/score': ausScore, '/aus/zeit': ausZeit }[path];
        if (request.method !== 'POST' || !run) return json({ error: 'notfound' }, 404, cors);
        if (!allowed) return json({ error: 'origin' }, 403, cors);
        if (kindOf(request.headers.get('User-Agent')) === 'bot') return json({ error: 'bot' }, 403, cors);
        const [status, o] = await run(env, request, now, dayOf(now), ctx);
        return json(o, status, cors);
      }
      if (request.method === 'POST' && path === '/click') {
        /* 본문: id 줄바꿈 버튼 이름 [줄바꿈 표시] */
        const body = await request.text();
        const f = body.split('\n').map(x => x.trim());
        if (body.length > 200 || !/^([0-9a-f]{32})?$/.test(f[0]) || CLICK_KEYS.indexOf(f[1]) < 0) return json({ error: 'input' }, 400, cors);
        if (kindOf(request.headers.get('User-Agent')) !== 'bot' && (f[2] || '').indexOf('w') < 0) await click(env, f[1], f[0], Date.now());
        return json({ ok: true }, 200, cors);
      }
      return json({ error: 'notfound' }, 404, cors);
    } catch (e) {
      return json({ error: 'server' }, 500, cors);
    }
  }
};

function json(o, status, extra) {
  return new Response(JSON.stringify(o), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...extra } });
}

function html(body) {
  return new Response(body, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

function schema(env) {
  if (!schemaReady) {
    schemaReady = (async () => {
      const DDL = [
        'CREATE TABLE IF NOT EXISTS visitors (vid TEXT PRIMARY KEY, first INTEGER NOT NULL, last INTEGER NOT NULL, days INTEGER NOT NULL DEFAULT 1, kind TEXT, land TEXT, src TEXT, cc TEXT)',
        'CREATE INDEX IF NOT EXISTS visitors_last ON visitors (last)',
        'CREATE INDEX IF NOT EXISTS visitors_first ON visitors (first)',
        'CREATE TABLE IF NOT EXISTS visits (day INTEGER NOT NULL, vid TEXT NOT NULL, PRIMARY KEY (day, vid)) WITHOUT ROWID',
        'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v INTEGER NOT NULL)',
        /* 학습 앱의 답(/ans): 문항마다 푼 수 · 틀린 수, 서로 다른 틀린 답과 그 수 */
        "CREATE TABLE IF NOT EXISTS ans_q (a TEXT NOT NULL, q TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, w INTEGER NOT NULL DEFAULT 0, x TEXT NOT NULL DEFAULT '', s TEXT NOT NULL DEFAULT '', t INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (a, q)) WITHOUT ROWID",
        'CREATE TABLE IF NOT EXISTS ans_g (a TEXT NOT NULL, q TEXT NOT NULL, g TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (a, q, g)) WITHOUT ROWID',
        /* 학습일별 로봇 신호 수(접속자로 세지 않음, 2026.12.17) */
        'CREATE TABLE IF NOT EXISTS bots (day INTEGER PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0)',
        /* 로봇으로 보여 접속자로 세지 않고 따로 둔 접속(2026.12.27) */
        "CREATE TABLE IF NOT EXISTS doubt (vid TEXT PRIMARY KEY, first INTEGER NOT NULL, kind TEXT, land TEXT, src TEXT, cc TEXT, net TEXT NOT NULL DEFAULT '')",
        'CREATE INDEX IF NOT EXISTS doubt_first ON doubt (first)',
        /* 버튼을 누른 수(/click, 2026.12.24): 버튼 · 학습일 · 브라우저마다 한 줄, n은 그날 누른 횟수 */
        'CREATE TABLE IF NOT EXISTS clicks (k TEXT NOT NULL, day INTEGER NOT NULL, vid TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (k, day, vid)) WITHOUT ROWID',
        /* 복습 알림(push.js, 2026.12.27) */
        ...PUSH_TABLES,
        /* 발음 채점(aus.js, 2026.12.27) */
        ...AUS_TABLES
      ];
      /* 이미 있는 표는 건너뜁니다(새 isolate가 뜰 때마다 표를 만드는 문장을 다 보내지 않게) */
      const have = {};
      for (const x of (await env.DB.prepare('SELECT name FROM sqlite_master').all()).results) have[x.name] = 1;
      const need = DDL.filter(q => !have[/IF NOT EXISTS (\w+)/.exec(q)[1]]);
      if (need.length) await env.DB.batch(need.map(q => env.DB.prepare(q)));
      /* 예전에 만든 visitors 표에 없는 칸을 더합니다. 있는 칸을 먼저 읽어 없는 것만 더하고,
         여러 곳에서 동시에 더하다 「이미 있음」 오류가 나면 그냥 넘어갑니다 */
      const cols = {};
      for (const x of (await env.DB.prepare("SELECT name FROM pragma_table_info('visitors')").all()).results) cols[x.name] = 1;
      const add = async def => { try { await env.DB.prepare('ALTER TABLE visitors ADD COLUMN ' + def).run(); return true; } catch (e) { return false; } };
      /* 브라우저 종류(kind) 칸은 2026.12.17에 더했습니다. 더한 시각을 meta의 kinds_since에 한 번만 적습니다(통계 페이지 안내에 씀) */
      if (!cols.kind) await add('kind TEXT');
      /* 들어온 묶음(land) · 들어온 경로(src) · 나라(cc) 칸은 2026.12.18에 더했습니다. 시각은 lands_since */
      if (!cols.land) await add('land TEXT');
      if (!cols.src) await add('src TEXT');
      if (!cols.cc) await add('cc TEXT');
      await env.DB.batch([
        env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('kinds_since', ?1)").bind(Date.now()),
        env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('lands_since', ?1)").bind(Date.now()),
        /* 배너를 누른 수를 세기 시작한 시각: 학원 홈페이지 배너 · 만든 사람 배너(2026.12.31) */
        env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('clicks_since', ?1)").bind(Date.now()),
        env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('autor_since', ?1)").bind(Date.now())
      ]);
      /* 2026.12.13 전에 만든 visitors 표에는 방문 일수(days) 칸이 없어 더합니다.
         칸을 더할 때, 처음 온 학습일과 마지막 신호의 학습일이 다른 브라우저는 2일로 채웁니다(그 사이에 며칠 더 왔는지는 기록이 없음). */
      if (!cols.days && await add('days INTEGER NOT NULL DEFAULT 1')) await env.DB.prepare(`UPDATE visitors SET days = 2 WHERE ${DAY_SQL('last')} > ${DAY_SQL('first')}`).run();
      /* visits 표(온 학습일)는 2026.12.13에 더했습니다. 그 전 기록에는 처음 온 학습일과 마지막 신호의 학습일만 있어 그 둘을 적습니다.
         한 번만 하도록 meta의 visits_since(학습일을 빠짐없이 적기 시작한 시각)로 표시합니다.
         여러 곳에서 동시에 시작해도 겹치지 않도록 같은 트랜잭션 안에서 표시가 없는지 다시 확인합니다. */
      const done = await env.DB.prepare("SELECT 1 AS x FROM meta WHERE k = 'visits_since'").first();
      if (!done) {
        const once = "NOT EXISTS (SELECT 1 FROM meta WHERE k = 'visits_since')";
        await env.DB.batch([
          env.DB.prepare(`INSERT OR IGNORE INTO visits (day, vid) SELECT ${DAY_SQL('first')}, vid FROM visitors WHERE ${once}`),
          env.DB.prepare(`INSERT OR IGNORE INTO visits (day, vid) SELECT ${DAY_SQL('last')}, vid FROM visitors WHERE ${once}`),
          env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('visits_since', ?1)").bind(Date.now())
        ]);
      }
      /* 2026.12.27: 이미 섞여 있던 싱가포르 로봇을 doubt 로 한 번 옮깁니다. 링크 없이 와서 1분 안에 나가고 다시 오지 않은 일반 브라우저만입니다.
         한 트랜잭션 안에서 meta의 doubt_since가 없을 때만 하므로 여러 곳에서 동시에 시작해도 한 번만 옮겨집니다 */
      if (!(await env.DB.prepare("SELECT 1 AS x FROM meta WHERE k = 'doubt_since'").first())) {
        const once = "NOT EXISTS (SELECT 1 FROM meta WHERE k = 'doubt_since')";
        await env.DB.batch([
          env.DB.prepare(`INSERT OR IGNORE INTO doubt (vid, first, kind, land, src, cc) SELECT vid, first, kind, land, src, cc FROM visitors WHERE cc = 'SG' AND kind = 'web' AND src = '' AND ${QUICK} AND ${once}`),
          env.DB.prepare(`DELETE FROM visits WHERE vid IN (SELECT vid FROM doubt) AND ${once}`),
          env.DB.prepare(`DELETE FROM visitors WHERE vid IN (SELECT vid FROM doubt) AND ${once}`),
          env.DB.prepare("INSERT OR IGNORE INTO meta (k, v) VALUES ('doubt_since', ?1)").bind(Date.now())
        ]);
      }
    })().catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}

/* 사람의 신호 하나를 적습니다. 두 문장은 한 번에(하나의 트랜잭션으로) 실행됩니다. kind는 web · pwa · kakao · app.
   land(들어온 묶음) · src(들어온 경로를 줄인 값)는 화면이 id를 새로 만든 때에만 오고(그 밖에는 null), cc는 나라 코드입니다 */
async function ping(env, vid, now, kind, land, src, cc) {
  const d = dayOf(now), start = dayStart(d);
  await env.DB.batch([
    /* 오늘(학습일) 온 것을 적습니다. 이미 적혀 있으면 그대로 둡니다 */
    env.DB.prepare('INSERT OR IGNORE INTO visits (day, vid) VALUES (CAST(?1 AS INTEGER), ?2)').bind(d, vid),
    /* 처음 온 브라우저는 새로 적고, 전에 온 브라우저는 마지막 신호 시각을 고칩니다(40초에 한 번까지).
       오늘 처음 보낸 신호이면 40초가 안 지났어도 고치고 방문 일수를 1 늘립니다.
       브라우저 종류는 처음 적은 것을 그대로 두고, 비어 있으면(2026.12.17 전에 온 브라우저) 이번 종류로 채웁니다.
       홈 화면 앱(pwa)으로 온 신호는 전에 적은 종류를 pwa로 고칩니다. 나라는 비어 있을 때만 채웁니다.
       들어온 묶음 · 들어온 경로는 처음 적을 때만 적고 그 뒤로는 고치지 않습니다 */
    env.DB.prepare("INSERT INTO visitors (vid, first, last, days, kind, land, src, cc) VALUES (?1, ?2, ?2, 1, ?5, ?6, ?7, ?8) ON CONFLICT (vid) DO UPDATE SET days = visitors.days + (visitors.last < ?3), last = excluded.last, kind = CASE WHEN excluded.kind = 'pwa' THEN 'pwa' ELSE COALESCE(visitors.kind, excluded.kind) END, cc = COALESCE(visitors.cc, excluded.cc) WHERE visitors.last < ?4 OR visitors.last < ?3").bind(vid, now, start, now - THROTTLE_MS, kind, land == null ? null : land, src == null ? null : src, cc == null ? null : cc)
  ]);
}

/* 로봇으로 보이는 접속의 신호. 이미 접속자로 적힌 브라우저면 그대로 세고, 처음이면 doubt 에 적어 둡니다.
   40초 넘게 지나 다시 온 신호이면 사람으로 보고 접속자로 옮깁니다(처음 온 시각 · 들어온 곳은 처음 것) */
async function doubtPing(env, vid, now, kind, land, src, cc, net) {
  const r = await env.DB.batch([
    env.DB.prepare('SELECT 1 AS x FROM visitors WHERE vid = ?1').bind(vid),
    env.DB.prepare('SELECT first FROM doubt WHERE vid = ?1').bind(vid)
  ]);
  if (r[0].results.length) return ping(env, vid, now, kind, land, src, cc);
  const d = r[1].results[0];
  if (d && now - Number(d.first) >= THROTTLE_MS) {
    await env.DB.batch([
      env.DB.prepare(`INSERT OR IGNORE INTO visits (day, vid) SELECT ${DAY_SQL('first')}, vid FROM doubt WHERE vid = ?1`).bind(vid),
      env.DB.prepare('INSERT OR IGNORE INTO visitors (vid, first, last, days, kind, land, src, cc) SELECT vid, first, first, 1, kind, land, src, cc FROM doubt WHERE vid = ?1').bind(vid),
      env.DB.prepare('DELETE FROM doubt WHERE vid = ?1').bind(vid)
    ]);
    return ping(env, vid, now, kind, null, null, cc);
  }
  const q = [env.DB.prepare('INSERT INTO bots (day, n) VALUES (CAST(?1 AS INTEGER), 1) ON CONFLICT (day) DO UPDATE SET n = bots.n + 1').bind(dayOf(now))];
  if (!d) q.push(
    env.DB.prepare('INSERT OR IGNORE INTO doubt (vid, first, kind, land, src, cc, net) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)').bind(vid, now, kind, land == null ? null : land, src == null ? null : src, cc == null ? null : cc, net),
    env.DB.prepare('DELETE FROM doubt WHERE first < ?1').bind(now - DOUBT_KEEP_MS));
  await env.DB.batch(q);
}

/* 로봇의 신호: 접속자로 세지 않고 학습일별 신호 수만 셉니다 */
async function botPing(env, now) {
  await env.DB.prepare('INSERT INTO bots (day, n) VALUES (CAST(?1 AS INTEGER), 1) ON CONFLICT (day) DO UPDATE SET n = bots.n + 1').bind(dayOf(now)).run();
}

/* 버튼을 한 번 누른 것을 적습니다. 쿠키가 없는 브라우저(빈 id)는 하루에 한 줄로 모입니다 */
async function click(env, key, vid, now) {
  await env.DB.prepare('INSERT INTO clicks (k, day, vid, n) VALUES (?1, CAST(?2 AS INTEGER), ?3, 1) ON CONFLICT (k, day, vid) DO UPDATE SET n = clicks.n + 1').bind(key, dayOf(now), vid).run();
}

/* 목차 카운터용 숫자. rate(재방문율, %)는 통계 페이지의 「전체」 기간과 같은 기준입니다:
   어제까지 처음 온 사람 가운데 다른 날 다시 온 사람의 비율. 한 번 와서 1분이 안 되어 나간 브라우저(QUICK)는 빼고 셉니다.
   이전 기록 BASE_TOTAL은 넣지 않습니다. 셀 사람이 없으면 null */
async function stats(env) {
  const now = Date.now();
  const r = await env.DB.batch([
    env.DB.prepare(`SELECT COUNT(*) AS n, SUM(first < ?1 AND ${STAYED}) AS prior, SUM(first < ?1 AND days >= 2) AS back FROM visitors`).bind(dayStart(dayOf(now))),
    env.DB.prepare('SELECT COUNT(*) AS n FROM visitors WHERE last > ?1').bind(now - LIVE_MS)
  ]);
  const base = Math.max(0, Math.floor(Number(env.BASE_TOTAL) || 0));
  const a = r[0].results[0] || {}, prior = num(a.prior);
  return { total: base + num(a.n), live: num(r[1].results[0].n), rate: prior ? Math.round(num(a.back) / prior * 1000) / 10 : null };
}

/* ───── 학습 앱의 답(/ans) ───── */

/* 글자 칸 다듬기: 제어 문자 · 겹친 빈칸을 없애고 n자까지 */
function clip(v, n) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : '';
}

/* 답 하나를 적습니다. 돌려주는 값은 HTTP 상태 */
async function ansPost(env, body) {
  if (!body || body.length > 1500) return 400;
  let o;
  try { o = JSON.parse(body); } catch (e) { return 400; }
  if (!o || typeof o !== 'object') return 400;
  const a = String(o.a || ''), q = String(o.q || '');
  if (!Object.prototype.hasOwnProperty.call(ANS_APPS, a) || !/^[\w|.:+\-]{1,80}$/.test(q)) return 400;
  const ok = o.ok === 1 || o.ok === true ? 1 : 0;
  const g = ok ? '' : clip(o.g, ANS_G_LEN[a] || 60), x = clip(o.x, 80), s = clip(o.s, 200);
  const list = [
    env.DB.prepare("INSERT INTO ans_q (a, q, n, w, x, s, t) VALUES (?1, ?2, 1, ?3, ?4, ?5, ?6) ON CONFLICT (a, q) DO UPDATE SET n = ans_q.n + 1, w = ans_q.w + ?3, x = CASE WHEN ?4 <> '' THEN ?4 ELSE ans_q.x END, s = CASE WHEN ?5 <> '' THEN ?5 ELSE ans_q.s END, t = ?6")
      .bind(a, q, 1 - ok, x, s, Date.now())
  ];
  /* 서로 다른 틀린 답은 문항마다 ANS_MAX_G개까지만 새로 적고, 이미 있는 답은 수만 늘립니다 */
  if (g) list.push(env.DB.prepare('INSERT INTO ans_g (a, q, g, n) SELECT ?1, ?2, ?3, 1 WHERE (SELECT COUNT(*) FROM ans_g WHERE a = ?1 AND q = ?2) < ?4 OR EXISTS (SELECT 1 FROM ans_g WHERE a = ?1 AND q = ?2 AND g = ?3) ON CONFLICT (a, q, g) DO UPDATE SET n = ans_g.n + 1')
    .bind(a, q, g, ANS_MAX_G));
  await env.DB.batch(list);
  return 200;
}

/* 앱 하나의 문항별 [푼 수, 틀린 수] */
async function ansStats(env, p) {
  const a = p.get('a') || '';
  if (!Object.prototype.hasOwnProperty.call(ANS_APPS, a)) return { a, t: Date.now(), q: {} };
  const r = await env.DB.prepare('SELECT q, n, w FROM ans_q WHERE a = ?1 AND n > 0').bind(a).all();
  const q = {};
  (r.results || []).forEach(x => { q[x.q] = [num(x.n), num(x.w)]; });
  return { a, t: Date.now(), q };
}

/* 많이 틀린 문항(틀린 수 min 이상, 많은 순으로 limit개)과 문항마다 자주 나온 틀린 답 5개 */
async function ansTop(env, p, cors) {
  const a = p.get('a') || '';
  if (!Object.prototype.hasOwnProperty.call(ANS_APPS, a)) return json({ error: 'app' }, 400, cors);
  const min = Math.max(1, Math.min(1000, Math.floor(Number(p.get('min')) || 3)));
  const limit = Math.max(1, Math.min(500, Math.floor(Number(p.get('limit')) || 200)));
  const r = await env.DB.batch([
    env.DB.prepare('SELECT q, n, w, x, s, t FROM ans_q WHERE a = ?1 AND w >= ?2 ORDER BY w DESC, n DESC LIMIT ?3').bind(a, min, limit),
    env.DB.prepare('SELECT q, g, n FROM ans_g WHERE a = ?1 ORDER BY n DESC LIMIT 20000').bind(a)
  ]);
  const gs = {};
  (r[1].results || []).forEach(x => { const l = gs[x.q] || (gs[x.q] = []); if (l.length < 5) l.push([x.g, num(x.n)]); });
  const rows = (r[0].results || []).map(x => ({ q: x.q, n: num(x.n), w: num(x.w), x: x.x || '', s: x.s || '', t: num(x.t), g: gs[x.q] || [] }));
  const head = { ...cors, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
  if (p.get('fmt') === 'tsv') {
    const cell = v => String(v).replace(/[\t\n]/g, ' ');
    const lines = ['q\tn\tw\tx\ts\tg'].concat(rows.map(x => [x.q, x.n, x.w, x.x, x.s, x.g.map(y => y[0] + ' ×' + y[1]).join(' | ')].map(cell).join('\t')));
    return new Response(lines.join('\n') + '\n', { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...head } });
  }
  return json({ a, t: Date.now(), min, rows }, 200, head);
}

/* ───── 선생님용 접속 통계 페이지(/report) ───── */

/* 기간 바로가기: [?range= 값, 버튼 글자] */
const PRESETS = [['today', '오늘'], ['7', '최근 7일'], ['14', '최근 14일'], ['30', '최근 30일'], ['month', '이번 달'], ['lastmonth', '지난달'], ['all', '전체']];

/* 바로가기의 [첫 학습일, 끝 학습일]. 모르는 값이면 null */
function presetRange(key, today, firstDay) {
  const t = new Date(today * DAY_MS), y = t.getUTCFullYear(), m = t.getUTCMonth();
  if (key === 'today') return [today, today];
  if (key === '7' || key === '14' || key === '30') return [today - Number(key) + 1, today];
  if (key === 'month') return [Date.UTC(y, m, 1) / DAY_MS, today];
  if (key === 'lastmonth') return [Date.UTC(y, m - 1, 1) / DAY_MS, Date.UTC(y, m, 1) / DAY_MS - 1];
  if (key === 'all') return [Math.min(firstDay, today), today];
  return null;
}

/* '2026-12-13' → 학습일 번호. 없는 날짜(2026-02-30 등)나 다른 꼴이면 null */
function parseDay(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const y = Number(m[1]), mo = Number(m[2]) - 1, d = Number(m[3]);
  const t = Date.UTC(y, mo, d), x = new Date(t);
  if (x.getUTCFullYear() !== y || x.getUTCMonth() !== mo || x.getUTCDate() !== d) return null;
  return t / DAY_MS;
}

/* 주소의 ?range= 또는 ?from=&to= 로 기간을 정합니다. 끝은 오늘을 넘지 않고, 시작이 끝보다 늦으면 서로 바꿉니다 */
function pickRange(q, today, firstDay) {
  let r = presetRange(q.get('range') || '', today, firstDay);
  if (!r) {
    let from = parseDay(q.get('from')), to = parseDay(q.get('to'));
    if (from == null && to == null) r = presetRange(DEFAULT_RANGE, today, firstDay);
    else {
      if (to == null) to = today;
      if (from == null) from = to - 13;
      r = from > to ? [to, from] : [from, to];
    }
  }
  const to = Math.min(r[1], today), from = Math.min(r[0], to);
  return { from, to };
}

/* 추이 그래프 바로가기 */
const TPRESETS = [['7', '7일'], ['14', '14일'], ['30', '30일'], ['month', '이번 달'], ['all', '전체']];
const TREND_MAX = 366;

/* 추이 그래프 기간: ?trange= 또는 ?tfrom=&tto=. 없으면 위 기간과 같습니다. 끝은 오늘을 넘지 않고, 길이는 TREND_MAX일까지 */
function pickTrendRange(q, today, firstDay, from, to) {
  let r = TPRESETS.some(([k]) => k === q.get('trange')) ? presetRange(q.get('trange'), today, firstDay) : null;
  if (!r) {
    const a = parseDay(q.get('tfrom')), b = parseDay(q.get('tto'));
    r = a == null && b == null ? [from, to] : (a == null ? [b - 13, b] : (b == null ? [a, today] : (a > b ? [b, a] : [a, b])));
  }
  const e = Math.min(r[1], today);
  return { from: Math.max(Math.min(r[0], e), e - TREND_MAX + 1), to: e };
}

async function report(env, q) {
  const now = Date.now(), today = dayOf(now);
  const h = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) AS total, MIN(first) AS since FROM visitors'),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'visits_since'"),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'kinds_since'"),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'lands_since'"),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'clicks_since'"),
    env.DB.prepare("SELECT v FROM meta WHERE k = 'autor_since'")
  ]);
  const head = h[0].results[0] || {};
  const total = num(head.total);
  const firstDay = Math.min(dayOf(head.since == null ? now : Number(head.since)), today);   // 기록이 있는 첫 학습일
  const trackDay = dayOf(h[1].results[0] ? Number(h[1].results[0].v) : now);                 // 이 학습일부터 온 날이 빠짐없이 적혀 있음
  const kindsLabel = dateLabel(h[2].results[0] ? Number(h[2].results[0].v) : now);           // 브라우저 종류를 적고 로봇을 빼기 시작한 날
  const landsLabel = dateLabel(h[3].results[0] ? Number(h[3].results[0].v) : now);           // 들어온 페이지 · 들어온 경로 · 나라를 적기 시작한 날
  const clickDay = dayOf(h[4].results[0] ? Number(h[4].results[0].v) : now), clickLabel = dateLabel(dayStart(clickDay));   // 이 학습일부터 홈페이지 배너를 누른 수를 셈
  const autorDay = dayOf(h[5].results[0] ? Number(h[5].results[0].v) : now), autorLabel = dateLabel(dayStart(autorDay));   // 이 학습일부터 만든 사람 배너를 누른 수를 셈
  const { from, to } = pickRange(q, today, firstDay);
  const tr = pickTrendRange(q, today, firstDay, from, to);
  const tfs = dayStart(tr.from), tte = dayStart(tr.to + 1);

  const fs = dayStart(from), te = dayStart(to + 1), ce = dayStart(Math.min(to, today - 1) + 1);
  const r = await env.DB.batch([
    /* 0 방문한 사람: 기간 안에 하루라도 온 브라우저 */
    env.DB.prepare('SELECT COUNT(DISTINCT vid) AS n FROM visits WHERE day BETWEEN ?1 AND ?2').bind(from, to),
    /* 1 처음 온 사람 */
    env.DB.prepare('SELECT COUNT(*) AS n FROM visitors WHERE first >= ?1 AND first < ?2').bind(fs, te),
    /* 2 다시 온 사람: 처음 온 학습일 뒤의 학습일에 기간 안에서 온 브라우저 */
    env.DB.prepare(`SELECT COUNT(DISTINCT v.vid) AS n FROM visits v JOIN visitors u ON u.vid = v.vid WHERE v.day BETWEEN ?1 AND ?2 AND v.day > ${DAY_SQL('u.first')}`).bind(from, to),
    /* 3 재방문율: 기간 안에 처음 온 사람(오늘 처음 온 사람 빼고) 가운데 그 뒤 다른 날 다시 온 사람.
         한 번 와서 1분이 안 되어 나간 브라우저(quick)는 분모에서 뺍니다 */
    env.DB.prepare(`SELECT SUM(${STAYED}) AS n, SUM(days >= 2) AS back, SUM(${QUICK}) AS quick FROM visitors WHERE first >= ?1 AND first < ?2`).bind(fs, ce),
    /* 4 날짜별 처음 온 사람 */
    env.DB.prepare(`SELECT ${DAY_SQL('first')} AS d, COUNT(*) AS n FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY d`).bind(fs, te),
    /* 5 날짜별 방문한 사람 */
    env.DB.prepare('SELECT day AS d, COUNT(*) AS n FROM visits WHERE day BETWEEN ?1 AND ?2 GROUP BY day').bind(from, to),
    /* 6 방문 일수: 기간 안에 며칠 왔는지 */
    env.DB.prepare('SELECT SUM(c = 1) AS d1, SUM(c = 2) AS d2, SUM(c BETWEEN 3 AND 6) AS d3, SUM(c >= 7) AS d7 FROM (SELECT COUNT(*) AS c FROM visits WHERE day BETWEEN ?1 AND ?2 GROUP BY vid)').bind(from, to),
    /* 7 브라우저 종류: 기간 안에 처음 온 사람을 종류마다 처음 온 수 · 1분 안에 나간 수 · 다른 날 다시 온 수로 */
    env.DB.prepare(`SELECT COALESCE(kind, '') AS k, COUNT(*) AS n, SUM(${QUICK}) AS quick, SUM(days >= 2) AS back FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY k`).bind(fs, te),
    /* 8 세지 않은 로봇 신호 */
    env.DB.prepare('SELECT COALESCE(SUM(n), 0) AS n FROM bots WHERE day BETWEEN ?1 AND ?2').bind(from, to),
    /* 9 들어온 페이지(묶음) · 10 들어온 경로 · 11 나라: 기간 안에 처음 온 사람을 7과 같은 세 가지 수로. 적히지 않은 것은 '?' */
    env.DB.prepare(`SELECT COALESCE(land, '?') AS k, COUNT(*) AS n, SUM(${QUICK}) AS quick, SUM(days >= 2) AS back FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY k`).bind(fs, te),
    env.DB.prepare(`SELECT CASE WHEN land IS NULL THEN '?' ELSE COALESCE(src, '') END AS k, COUNT(*) AS n, SUM(${QUICK}) AS quick, SUM(days >= 2) AS back FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY k`).bind(fs, te),
    env.DB.prepare(`SELECT COALESCE(cc, '?') AS k, COUNT(*) AS n, SUM(${QUICK}) AS quick, SUM(days >= 2) AS back FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY k`).bind(fs, te),
    /* 12 · 13 접속자 추이 그래프 기간의 날짜별 처음 온 사람 · 방문한 사람 */
    env.DB.prepare(`SELECT ${DAY_SQL('first')} AS d, COUNT(*) AS n FROM visitors WHERE first >= ?1 AND first < ?2 GROUP BY d`).bind(tfs, tte),
    env.DB.prepare('SELECT day AS d, COUNT(*) AS n FROM visits WHERE day BETWEEN ?1 AND ?2 GROUP BY day').bind(tr.from, tr.to),
    /* 14 배너마다 누른 사람 · 누른 횟수, 15 배너와 날짜마다 누른 사람, 16 · 20 그 배너를 세기 시작한 날부터 방문한 사람(비율의 분모): 16 학원 홈페이지, 20 만든 사람 */
    env.DB.prepare('SELECT k, COUNT(DISTINCT vid) AS p, COALESCE(SUM(n), 0) AS n FROM clicks WHERE k IN (?1, ?2) AND day BETWEEN ?3 AND ?4 GROUP BY k').bind(BANNER, AUTOR, from, to),
    env.DB.prepare('SELECT k, day AS d, COUNT(*) AS n FROM clicks WHERE k IN (?1, ?2) AND day BETWEEN ?3 AND ?4 GROUP BY k, day').bind(BANNER, AUTOR, from, to),
    env.DB.prepare('SELECT COUNT(DISTINCT vid) AS n FROM visits WHERE day BETWEEN ?1 AND ?2').bind(Math.max(from, clickDay), to),
    /* 17 로봇으로 보여 따로 둔 접속: 나라마다 */
    env.DB.prepare("SELECT COALESCE(cc, '?') AS k, COUNT(*) AS n FROM doubt WHERE first >= ?1 AND first < ?2 GROUP BY k ORDER BY n DESC, k").bind(fs, te),
    /* 18 복습 알림: 지금 켜 둔 기기, 19 이 기간에 보낸 알림 · 눌러서 들어온 수 · 켠 수 · 끈 수 */
    env.DB.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(nx IS NULL), 0) AS rest FROM push_sub'),
    env.DB.prepare('SELECT COALESCE(SUM(sent), 0) AS sent, COALESCE(SUM(hit), 0) AS hit, COALESCE(SUM(turn_on), 0) AS on_, COALESCE(SUM(turn_off), 0) AS off_ FROM push_day WHERE day BETWEEN ?1 AND ?2').bind(from, to),
    env.DB.prepare('SELECT COUNT(DISTINCT vid) AS n FROM visits WHERE day BETWEEN ?1 AND ?2').bind(Math.max(from, autorDay), to)
  ]);
  const one = i => r[i].results[0] || {};
  const visited = num(one(0).n), newcomers = num(one(1).n), back = num(one(2).n);
  const cohort = num(one(3).n), cohortBack = num(one(3).back), cohortQuick = num(one(3).quick);
  const byKind = {};
  for (const x of r[7].results) byKind[x.k] = { n: num(x.n), quick: num(x.quick), back: num(x.back) };
  const newQuick = Object.keys(byKind).reduce((a, k) => a + byKind[k].quick, 0);
  const botN = num(one(8).n);
  const newBy = {}, visBy = {}, hpBy = {}, atBy = {};
  for (const x of r[4].results) newBy[x.d] = num(x.n);
  for (const x of r[5].results) visBy[x.d] = num(x.n);
  for (const x of r[15].results) (x.k === AUTOR ? atBy : hpBy)[x.d] = num(x.n);
  const base = Math.max(0, Math.floor(Number(env.BASE_TOTAL) || 0));
  const trackLabel = dateLabel(dayStart(trackDay));

  /* 학습일을 빠짐없이 적기 전 날짜가 들어가고 오늘까지 오지 않는 기간은 방문한 사람·다시 온 사람이 실제보다 적을 수 있음 */
  const partial = from < trackDay && to < today && to >= firstDay;
  const mk = partial ? '<sup class="mk">*</sup>' : '';
  const rate = cohort ? (Math.round(cohortBack / cohort * 1000) / 10).toFixed(1) + '<small>%</small>' : '—';
  const rateNote = cohort ? `${fmt(cohort)}명 중 ${fmt(cohortBack)}명` + (cohortQuick ? ` · 1분 안에 나간 ${fmt(cohortQuick)}명 뺌` : '')
    : (cohortQuick ? '처음 온 사람이 모두 1분 안에 나갔습니다'
      : (to >= today && newcomers > 0 ? '오늘 처음 온 사람은 내일부터 셉니다' : '이 기간에 처음 온 사람이 없습니다'));

  /* 홈의 두 배너를 누른 사람 칸: 세기 시작하기 전만 고르면 「—」. 비율은 세기 시작한 날(day)부터 방문한 사람(vis) 가운데 */
  const banner = (title, key, day, label, vis) => {
    const x = r[14].results.find(y => y.k === key) || {}, p = num(x.p), since = from < day ? label + '부터 ' : '';
    const val = to < day ? '—' : fmt(p) + '<small>명</small>';
    const note = to < day ? `${label}부터 셉니다`
      : (p ? `모두 ${fmt(x.n)}회 누름 · ${since}방문한 ${fmt(vis)}명의 ${pct(num(vis) ? p / num(vis) * 100 : 0)}` : `${since}누른 사람이 없습니다`);
    return `<div class="card"><div class="k">${title}</div><div class="v">${val}</div><div class="s">${note}</div></div>`;
  };

  /* 표의 한 줄: 이름 · 처음 온 사람 · 1분 안에 나감(그 비율) · 다른 날 다시 옴 */
  const row3 = (label, x, cls) => `<tr${cls ? ` class="${cls}"` : ''}><td>${label}</td><td>${fmt(x.n)}</td><td>${fmt(x.quick)}${x.n ? ` <em class="p">${Math.round(x.quick / x.n * 100)}%</em>` : ''}</td><td>${fmt(x.back)}</td></tr>`;
  /* 브라우저 종류 표: 기록 전(종류 빈칸) 줄은 수가 있을 때만 */
  const kindRows = KINDS.filter(([k]) => k || (byKind[''] && byKind[''].n)).map(([k, label]) => row3(label, byKind[k] || { n: 0, quick: 0, back: 0 })).join('');
  const kindNotes = [`홈 화면 앱은 「홈 화면에 추가」로 설치한 Lehrwerk 앱, 카카오톡은 카카오톡 안에서 연 화면, 다른 앱은 네이버·인스타그램·밴드 등 앱 안에서 연 화면입니다. 같은 학생도 앱 안에서 열면 휴대폰 브라우저와 따로 셉니다.`,
    `검색 로봇·자동 확인 도구는 ${kindsLabel}부터 접속자로 세지 않습니다. 이 기간에 들어온 로봇 신호는 ${fmt(botN)}회입니다.`];
  const erNote = `이 기간에 보낸 알림 ${fmt(one(19).sent)}건 · 눌러서 들어온 것 ${fmt(one(19).hit)}건${num(one(19).sent) ? ` (${pct(num(one(19).hit) / num(one(19).sent) * 100)})` : ''} · 새로 켠 기기 ${fmt(one(19).on_)}대 · 끈 기기 ${fmt(one(19).off_)}대${num(one(18).rest) ? ` · 6번 이어서 열지 않아 쉬는 기기 ${fmt(one(18).rest)}대` : ''}`;
  const au = await ausReport(env, now), auLog = await logHtml(env, from, to, today, dayLabel);
  const auNote = au.on ? `발음 훈련에서 채점한 녹음 ${fmt(Math.round(au.min))}분 · 한 달 ${fmt(Math.round(au.max))}분까지 채점하고, 넘으면 다음 달까지 채점 없이 듣고 비교하는 방식으로 바뀝니다${au.err ? ` · 채점하지 못한 것 ${fmt(au.err)}번` : ''}`
    : '꺼져 있습니다. Cloudflare의 soda-counter Azure 와 연결하면 켜집니다(README 「발음 훈련」의 「채점을 켜는 방법」).';
  /* 2026년 12월의 수에는 켤 때 기준을 재고 점검한 것이 거의 다라서, 그달에만 알려 줌 */
  const auFirst = au.ym === '2026-12' ? ' · 이 가운데 1,160번쯤(47분)은 12월 27일에 채점을 켜면서 모범 발음으로 기준을 재고 점검한 것입니다' : '';
  const doubtN = r[17].results.reduce((a, x) => a + num(x.n), 0);
  const doubtCc = r[17].results.slice(0, 4).map(x => `${x.k === '?' ? '나라 모름' : esc(COUNTRIES[x.k] || x.k)} ${fmt(x.n)}건`).join(', ');
  kindNotes.push(`서버를 빌려 주는 회사의 망이나 로봇이 몰리는 나라에서 들어와 1분 안에 나간 일반 브라우저도 로봇으로 보고 세지 않습니다(2026.12.27부터). 1분 넘게 머물면 그때 접속자로 셉니다. 이 기간에 따로 둔 접속은 ${fmt(doubtN)}건${doubtN ? `(${doubtCc}${r[17].results.length > 4 ? ' 등' : ''})` : ''}입니다.`);
  if (byKind[''] && byKind[''].n) kindNotes.push(`종류 기록 전은 ${kindsLabel} 전에 처음 온 브라우저입니다. 다시 오면 그때 종류가 적힙니다. 이 가운데에는 로봇도 섞여 있을 수 있습니다.`);

  /* 들어온 페이지 · 들어온 경로 · 나라 표. 이름이 같은 값은 한 줄로 묶고, 많은 순으로 max 줄까지 보여 주고 나머지는 「그 밖」으로 묶습니다.
     적히지 않은 브라우저('?')는 맨 아래 「기록 없음」 한 줄 */
  const group = (results, labelOf, max) => {
    const by = {}, none = { n: 0, quick: 0, back: 0 };
    for (const x of results) {
      const t = x.k === '?' ? none : (by[labelOf(x.k)] = by[labelOf(x.k)] || { n: 0, quick: 0, back: 0 });
      t.n += num(x.n); t.quick += num(x.quick); t.back += num(x.back);
    }
    const list = Object.keys(by).map(k => [k, by[k]]).sort((a, b) => b[1].n - a[1].n || (a[0] < b[0] ? -1 : 1));
    const rest = list.slice(max).reduce((a, [, x]) => ({ n: a.n + x.n, quick: a.quick + x.quick, back: a.back + x.back }), { n: 0, quick: 0, back: 0 });
    let out = list.slice(0, max).map(([k, x]) => row3(esc(k), x)).join('');
    if (rest.n) out += row3('그 밖', rest);
    if (none.n) out += row3('기록 없음', none, 'none');
    return { html: out || '<tr><td colspan="4" class="empty">이 기간에 처음 온 사람이 없습니다.</td></tr>', none: none.n, seen: list.length };
  };
  const lands = group(r[9].results, k => LANDS[k] || k, 20);
  const srcs = group(r[10].results, srcLabel, 14);
  const ccs = group(r[11].results, k => COUNTRIES[k] || k, 10);
  const noneNote = `기록 없음은 ${landsLabel} 전에 처음 온 브라우저이거나, 예전 화면이 기기에 남아 있던 브라우저입니다.`;

  const rows = [];
  for (let d = to; d >= Math.max(from, firstDay); d--) {
    const nNew = newBy[d] || 0, nVis = Math.max(visBy[d] || 0, nNew), isToday = d === today;
    rows.push(`<tr${isToday ? ' class="today"' : ''}><td>${dayLabel(d)}${isToday ? ' <span class="tag">오늘</span>' : ''}</td><td>${fmt(nNew)}</td>` +
      (d >= trackDay ? `<td>${fmt(nVis - nNew)}</td><td>${fmt(nVis)}</td>` : '<td class="na">—</td><td class="na">—</td>') +
      [[clickDay, hpBy], [autorDay, atBy]].map(([since, by]) => d >= since ? `<td>${fmt(by[d])}</td>` : '<td class="na">—</td>').join('') + '</tr>');
  }
  if (!rows.length) rows.push('<tr><td colspan="6" class="empty">이 기간에는 기록이 없습니다.</td></tr>');
  const tableNotes = [];
  if (Math.max(from, firstDay) < trackDay && to >= firstDay) tableNotes.push(`「다시 온 사람」과 「방문한 사람」은 ${trackLabel}부터 날마다 셉니다. 그 전 날짜는 「—」로 나옵니다.`);
  if (to >= firstDay) tableNotes.push(`「홈페이지 배너」와 「만든 사람 배너」는 그날 그 배너를 누른 사람 수입니다. 홈페이지 배너는 ${clickLabel}부터, 만든 사람 배너는 ${autorLabel}부터 셉니다.`);
  if (from < firstDay) tableNotes.push(`기록은 ${dateLabel(dayStart(firstDay))}부터 있습니다.`);

  const tNew = {}, tVis = {};
  for (const x of r[12].results) tNew[x.d] = num(x.n);
  for (const x of r[13].results) tVis[x.d] = num(x.n);
  const trend = trendChart(Math.max(tr.from, firstDay), tr.to, today, trackDay, tNew, tVis, trackLabel);
  /* 추이 기간 고르기: 바로가기 · 날짜. 위쪽 기간(from·to)은 그대로 두고 trange · tfrom · tto 만 바꿉니다 */
  const base0 = `from=${isoDay(from)}&amp;to=${isoDay(to)}`;
  const tsame = !q.get('trange') && !q.get('tfrom') && !q.get('tto');
  const tchips = `<a class="chip${tsame ? ' on' : ''}" href="?${base0}#trend"${tsame ? ' aria-current="true"' : ''}>위 기간과 같게</a>` +
    TPRESETS.map(([key, label]) => {
      const pr = presetRange(key, today, firstDay), on = !tsame && !!pr && pr[0] === tr.from && pr[1] === tr.to;
      return `<a class="chip${on ? ' on' : ''}" href="?${base0}&amp;trange=${key}#trend"${on ? ' aria-current="true"' : ''}>${label}</a>`;
    }).join('');

  const dist = [{ k: '1일', v: num(one(6).d1) }, { k: '2일', v: num(one(6).d2) }, { k: '3–6일', v: num(one(6).d3) }, { k: '7일 이상', v: num(one(6).d7) }];
  const distTotal = dist.reduce((a, x) => a + x.v, 0);
  const bars = dist.map(x => {
    const p = distTotal ? x.v / distTotal * 100 : 0;
    return `<div class="bar"><span class="bk">${x.k}</span><span class="bt"><i style="width:${p.toFixed(1)}%"></i></span><span class="bv">${fmt(x.v)}명 <em>${pct(p)}</em></span></div>`;
  }).join('');
  const barNote = '이 기간 안에 며칠 왔는지 셉니다.' + (from < trackDay && to >= firstDay ? ` ${trackLabel} 전 날짜는 사람마다 처음 온 날과 마지막으로 온 날만 기록되어 있어 실제보다 적게 나올 수 있습니다.` : '');

  /* 기간 바로가기, 이전·다음 기간 */
  const chips = PRESETS.map(([key, label]) => {
    const pr = presetRange(key, today, firstDay), on = !!pr && pr[0] === from && pr[1] === to;
    return `<a class="chip${on ? ' on' : ''}" href="?range=${key}"${on ? ' aria-current="true"' : ''}>${label}</a>`;
  }).join('');
  const len = to - from + 1;
  const prevR = to - len >= firstDay ? [from - len, to - len] : null;
  const nextR = to < today ? (to + len <= today ? [from + len, to + len] : [today - len + 1, today]) : null;
  const step = (rr, label, sym) => rr
    ? `<a class="step" href="?from=${isoDay(rr[0])}&amp;to=${isoDay(rr[1])}" title="${label}" aria-label="${label}">${sym}</a>`
    : `<span class="step off" aria-hidden="true">${sym}</span>`;
  const sameYear = ymd(from).y === ymd(to).y;
  const periodLabel = from === to ? fullDay(from) : `${fullDay(from)} – ${sameYear ? dayLabel(to) : fullDay(to)}`;

  return page(`<div class="top"><div><p class="eyebrow">SODA LEHRWERK</p>
<h1>접속 통계</h1>
<p class="meta">${timeLabel(now)} 기준 · 기기·브라우저 기준</p></div>
${outForm(q)}</div>

<section class="panel" aria-label="기간">
  <div class="period">
    ${step(prevR, '이전 기간', '‹')}
    <div class="plabel"><strong>${periodLabel}</strong><span>${fmt(len)}일</span></div>
    ${step(nextR, '다음 기간', '›')}
  </div>
  <form class="pick" method="get" action="/report">
    <label class="f">시작<input type="date" name="from" value="${isoDay(from)}" max="${isoDay(today)}" required></label>
    <span class="sep">–</span>
    <label class="f">끝<input type="date" name="to" value="${isoDay(to)}" max="${isoDay(today)}" required></label>
    <button type="submit">보기</button>
  </form>
  <nav class="chips" aria-label="기간 바로가기">${chips}</nav>
</section>

<section class="cards">
  <div class="card"><div class="k">방문한 사람</div><div class="v">${fmt(visited)}<small>명</small>${mk}</div><div class="s">이 기간에 하루라도 온 사람</div></div>
  <div class="card"><div class="k">처음 온 사람</div><div class="v">${fmt(newcomers)}<small>명</small></div><div class="s">이 기간에 처음 온 사람${newQuick ? ` · 1분 안에 나간 ${fmt(newQuick)}명 포함` : ''}</div></div>
  <div class="card"><div class="k">다시 온 사람</div><div class="v">${fmt(back)}<small>명</small>${mk}</div><div class="s">처음 온 날 뒤에 이 기간 안에 다시 온 사람</div></div>
  <div class="card"><div class="k">재방문율</div><div class="v">${rate}</div><div class="s">${rateNote}</div></div>
  ${banner('학원 홈페이지 배너를 누른 사람', BANNER, clickDay, clickLabel, one(16).n)}
  ${banner('만든 사람 배너를 누른 사람', AUTOR, autorDay, autorLabel, one(20).n)}
  <div class="card full"><div class="k">복습 알림을 켜 둔 기기</div><div class="v">${fmt(one(18).n)}<small>대</small></div><div class="s">${erNote}</div></div>
  <div class="card full"><div class="k">이번 달 발음 채점</div><div class="v">${fmt(au.n)}<small>번</small></div><div class="s">${auNote}${auFirst} · <a href="#aus">회원별 · 날짜별로 보기</a></div></div>
</section>
${partial ? `<p class="note">* ${trackLabel} 전에는 사람마다 처음 온 날과 마지막으로 온 날만 기록되어 있어, 그 전 날짜가 들어간 기간은 실제보다 적게 나올 수 있습니다.</p>\n` : ''}<p class="total">전체 누적 접속자 ${fmt(total)}명${base ? ` · 목차에는 이전 기록(${fmt(base)})을 더해 ${fmt(base + total)}명으로 나옵니다` : ''}</p>

${auLog}

<h2 id="trend">접속자 추이</h2>
<div class="box trend">
  <nav class="chips tc" aria-label="추이 기간 바로가기">${tchips}</nav>
  <form class="pick tp" method="get" action="/report#trend">
    <input type="hidden" name="from" value="${isoDay(from)}"><input type="hidden" name="to" value="${isoDay(to)}">
    <label class="f">시작<input type="date" name="tfrom" value="${isoDay(tr.from)}" max="${isoDay(today)}" required></label>
    <span class="sep">–</span>
    <label class="f">끝<input type="date" name="tto" value="${isoDay(tr.to)}" max="${isoDay(today)}" required></label>
    <button type="submit">보기</button>
  </form>
  ${trend.svg ? `<div class="legend"><span><i class="ln"></i>처음 온 사람</span><span><i class="lb"></i>다시 온 사람</span><span>막대 전체 높이 = 방문한 사람</span></div>${trend.svg}` : '<p class="note emp">추이는 이틀 이상을 고르면 보입니다.</p>'}
</div>
${trend.note ? `<p class="note">${trend.note}</p>` : ''}

<h2>날짜별</h2>
<div class="box"><table class="days">
<thead><tr><th>날짜</th><th>처음 온 사람</th><th>다시 온 사람</th><th>방문한 사람</th><th>홈페이지 배너</th><th>만든 사람 배너</th></tr></thead>
<tbody>${rows.join('')}</tbody>
</table></div>
${tableNotes.map(t => `<p class="note">${t}</p>`).join('\n')}

<h2>방문 일수</h2>
<div class="box bars">${bars}</div>
<p class="note">${barNote}</p>

<h2>브라우저 종류</h2>
<div class="box"><table>
<thead><tr><th>종류</th><th>처음 온 사람</th><th>1분 안에 나감</th><th>다른 날 다시 옴</th></tr></thead>
<tbody>${kindRows}</tbody>
</table></div>
${kindNotes.map(t => `<p class="note">${t}</p>`).join('\n')}

<h2>들어온 페이지</h2>
<div class="box"><table class="wide">
<thead><tr><th>처음 연 페이지</th><th>처음 온 사람</th><th>1분 안에 나감</th><th>다른 날 다시 옴</th></tr></thead>
<tbody>${lands.html}</tbody>
</table></div>
<p class="note">처음 온 브라우저가 처음 연 페이지입니다. 교재는 책마다, 학습 앱은 앱마다 묶었습니다. 「1분 안에 나감」 옆의 %는 그 줄의 처음 온 사람 가운데 비율입니다.</p>
${lands.none ? `<p class="note">${noneNote}</p>` : ''}

<h2>들어온 경로</h2>
<div class="box"><table class="wide">
<thead><tr><th>어디서 왔나</th><th>처음 온 사람</th><th>1분 안에 나감</th><th>다른 날 다시 옴</th></tr></thead>
<tbody>${srcs.html}</tbody>
</table></div>
<p class="note">처음 온 브라우저가 Lehrwerk로 넘어오기 바로 전에 있던 곳입니다. 링크 없음은 주소를 직접 넣었거나 즐겨찾기·홈 화면·메신저 앱에서 연 경우입니다. 카카오톡 같은 앱은 들어온 경로를 알려 주지 않는 일이 많습니다. 검색어는 기록하지 않습니다.</p>
${r[10].results.some(x => x.k === NOCOOKIE) ? '<p class="note">쿠키를 저장하지 않는 브라우저는 페이지를 열 때마다 처음 온 사람으로 다시 세어집니다. 이 줄의 수는 사람 수가 아니라 연 페이지 수에 가깝습니다.</p>' : ''}

<h2>나라</h2>
<div class="box"><table class="wide">
<thead><tr><th>접속한 나라</th><th>처음 온 사람</th><th>1분 안에 나감</th><th>다른 날 다시 옴</th></tr></thead>
<tbody>${ccs.html}</tbody>
</table></div>
<p class="note">이 기간에 처음 온 브라우저가 접속한 나라입니다. VPN을 쓰면 다른 나라로 나옵니다.${ccs.none ? ` 기록 없음은 나라를 적기 시작한 ${landsLabel} 뒤로 신호를 보내지 않은 브라우저입니다.` : ''}</p>

<ul class="notes">
  <li>하루는 한국 시간 새벽 4시에 바뀝니다. 밤 12시를 넘겨 이어서 공부한 것은 다시 온 것으로 세지 않습니다.</li>
  <li>재방문율은 이 기간에 처음 온 사람 가운데 그 뒤 다른 날 다시 온 사람의 비율입니다. 한 번 와서 1분이 안 되어 나간 브라우저와 오늘 처음 온 사람은 넣지 않습니다. 목차의 재방문율은 기간 「전체」의 값입니다.</li>
  <li>1분 안에 나간 브라우저: 다른 날 오지 않았고, 열자마자 보낸 신호 뒤로 40초 넘게 신호가 없는 브라우저입니다. 잠깐 들른 사람, 앱 안에서 잠깐 연 화면, 로봇이 대부분입니다.</li>
  <li>같은 학생도 휴대폰과 컴퓨터, 다른 브라우저(카카오톡 안에서 연 화면 포함)로 들어오면 따로 셉니다. 브라우저 기록을 지우거나 시크릿 창으로 들어와도 처음 온 사람으로 셉니다.</li>
  <li>아이폰·맥의 Safari는 7일 넘게 들어오지 않으면 처음 온 사람으로 다시 셉니다.</li>
  <li>홈페이지 배너는 Lehrwerk 홈의 「소피아 독일어학원 홈페이지 바로가기」, 만든 사람 배너는 그 아래의 「만든 사람 Kim Jonghoon」입니다. 한 사람이 여러 번 눌러도 누른 사람은 1명입니다. 표지의 학원 이름에 건 링크와, 배너를 누르지 않고 주소로 바로 연 「만든 사람」 화면은 세지 않습니다.</li>
  <li>접속자 통계에는 이름·IP·학습 기록·들어온 주소 전체를 저장하지 않습니다. 브라우저마다 만든 무작위 번호와 브라우저 종류, 처음 연 페이지의 묶음, 들어온 곳의 이름(사이트 이름까지), 나라, 두 배너를 누른 날과 횟수만 씁니다. 발음 채점만 아이디와 연습한 날, 채점 횟수, 연습 시간을 적습니다.</li>
</ul>`);
}
/* 통계 페이지와 비밀번호 화면(zugang.js 의 lockMain)의 틀 */
function page(main) {
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>SODA Lehrwerk 접속 통계</title>
<style>
:root{color-scheme:light dark;--ink:#1E1E1E;--sub:#666;--faint:#8A8A86;--line:#E0E0DB;--card:#fff;--bg:#FAFAF8;--accent:#384568;--accent2:#7E8DBE;--onAccent:#fff;--track:#ECEDF3}
@media (prefers-color-scheme:dark){:root{--ink:#ECEAE4;--sub:#A9B0BA;--faint:#7C8591;--line:#2A313B;--card:#1B2028;--bg:#14181E;--accent:#AEB9DD;--accent2:#5F6FA0;--onAccent:#14181E;--track:#232A3D}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;line-height:1.55;-webkit-font-smoothing:antialiased;word-break:keep-all}
main{max-width:760px;margin:0 auto;padding:44px 20px 60px}
.eyebrow{margin:0;font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--sub)}
h1{margin:4px 0 6px;font-size:30px;line-height:1.25;letter-spacing:-.02em}
.meta{margin:0 0 22px;font-size:13.5px;color:var(--sub)}
.top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px}
.top button{margin-top:14px;font:inherit;font-size:13.5px;font-weight:600;color:var(--ink);background:none;border:1px solid var(--line);border-radius:10px;padding:7px 14px;cursor:pointer}
.lock{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px;max-width:440px;padding:18px}
.lock .f input{font-size:16px;padding:9px 12px}
.er{flex:1 1 100%;margin:0;font-size:13.5px;font-weight:600;color:#C44B3A}
@media (prefers-color-scheme:dark){.er{color:#F0907F}}
.panel{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px 16px;margin:0 0 14px}
.period{display:flex;align-items:center;gap:10px}
.plabel{flex:1;min-width:0;text-align:center;font-variant-numeric:tabular-nums}
.plabel strong{font-size:17px;letter-spacing:-.01em}
.plabel span{margin-left:8px;font-size:13px;color:var(--sub);white-space:nowrap}
.step{flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border:1px solid var(--line);border-radius:10px;color:var(--ink);text-decoration:none;font-size:20px;line-height:1}
a.step:hover{border-color:var(--accent);color:var(--accent)}
.step.off{opacity:.28}
.pick{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 10px;margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}
.f{display:flex;flex-direction:column;gap:3px;flex:1 1 140px;min-width:0;font-size:12px;font-weight:600;color:var(--sub)}
.f input{width:100%;font:inherit;font-size:15px;font-weight:500;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:7px 10px}
.f input:focus{outline:2px solid var(--accent);outline-offset:1px}
.sep{padding-bottom:8px;color:var(--sub)}
.pick button,.lock button{flex:none;font:inherit;font-size:14px;font-weight:700;color:var(--onAccent);background:var(--accent);border:0;border-radius:10px;padding:9px 18px;cursor:pointer}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.chip{padding:5px 11px;border:1px solid var(--line);border-radius:999px;color:var(--ink);text-decoration:none;font-size:13px;font-weight:600;line-height:1.5}
a.chip:hover{border-color:var(--accent)}
.chip.on{background:var(--accent);border-color:var(--accent);color:var(--onAccent)}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px}
.card.full{grid-column:1/-1}
.k{font-size:13px;font-weight:600;color:var(--sub)}
.v{margin-top:2px;font-size:32px;font-weight:800;letter-spacing:-.02em;line-height:1.2;color:var(--accent);font-variant-numeric:tabular-nums}
.v small{margin-left:2px;font-size:15px;font-weight:700}
.mk{margin-left:2px;font-size:15px;font-weight:700;color:var(--sub)}
.s{margin-top:4px;font-size:12.5px;color:var(--sub)}
.total{margin:10px 2px 0;font-size:13px;color:var(--sub)}
h2{margin:36px 0 10px;font-size:17px;letter-spacing:-.01em;scroll-margin-top:16px}
.box{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}
table{width:100%;border-collapse:collapse;font-size:14.5px;font-variant-numeric:tabular-nums}
th,td{padding:9px 16px;text-align:right;border-bottom:1px solid var(--line);white-space:nowrap}
th:first-child,td:first-child{text-align:left}
th{font-size:12.5px;font-weight:600;color:var(--sub)}
tr:last-child td{border-bottom:0}
tr.today td{font-weight:700}
.days th{white-space:normal;line-height:1.3;vertical-align:bottom}
td.empty{text-align:center;color:var(--sub);padding:22px 16px}
.tag{display:inline-block;margin-left:4px;padding:0 7px;border-radius:999px;background:var(--track);color:var(--accent);font-size:11.5px;font-weight:700;line-height:1.7;vertical-align:1px}
.na{color:var(--faint)}
.bars{padding:12px 16px}
.bar{display:grid;grid-template-columns:64px 1fr 108px;align-items:center;gap:12px;padding:7px 0;font-size:14px}
.bk{color:var(--sub);font-weight:600}
.bt{height:10px;border-radius:999px;background:var(--track);overflow:hidden}
.bt i{display:block;height:100%;border-radius:999px;background:var(--accent)}
.bv{text-align:right;font-variant-numeric:tabular-nums}
.bv em{font-style:normal;color:var(--sub);font-size:12.5px;margin-left:2px}
.trend{padding:14px 12px 10px}
.legend{display:flex;flex-wrap:wrap;gap:4px 16px;margin:0 4px 6px;font-size:12.5px;color:var(--sub)}
.legend i{display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:2px;vertical-align:-1px}
.legend .ln{background:var(--accent2)}
.legend .lb{background:var(--accent)}
.trend svg{display:block;width:100%;height:auto;font-family:inherit;font-variant-numeric:tabular-nums}
.trend .tc{margin:0 4px 10px}
.trend .tp{margin:0 4px 12px;padding-top:12px}
.trend .emp{margin:14px 6px 8px}
.trend .gl{stroke:var(--line);stroke-width:1}
.trend .gt{font-size:12px;fill:var(--sub)}
.trend .cn{fill:var(--accent2)}
.trend .cb{fill:var(--accent)}
.trend .hit{fill:transparent}
.trend g:hover .hit{fill:var(--track);opacity:.55}
.trend .tdy{opacity:.6}
em.p{margin-left:3px;font-style:normal;font-size:12px;color:var(--sub)}
table.wide td:first-child{white-space:normal;overflow-wrap:anywhere}
h3{margin:18px 0 8px;font-size:14.5px;letter-spacing:-.01em;scroll-margin-top:16px}
.aus{table-layout:fixed}
.aus .c2{width:98px}
.aus .c3{width:120px}
.aus small{display:block;font-size:12.5px;color:var(--sub)}
.aus .d th{padding-top:7px;padding-bottom:7px;border-top:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:13px;font-weight:700}
.box summary{padding:11px 16px;border-top:1px solid var(--line);color:var(--accent);font-size:13.5px;font-weight:600;text-align:center;cursor:pointer;list-style:none}
.box summary::-webkit-details-marker{display:none}
details .auf,details[open] .zu{display:none}
details[open] .auf{display:inline}
tr.none td{color:var(--faint)}
.s a{color:inherit;font-weight:700}
.note{margin:8px 2px 0;font-size:12.5px;color:var(--sub)}
.notes{margin:34px 0 0;padding:16px 0 0;border-top:1px solid var(--line);list-style:none;font-size:13px;color:var(--sub)}
.notes li{position:relative;margin:0 0 6px;padding-left:12px}
.notes li::before{content:"";position:absolute;left:0;top:.72em;width:4px;height:4px;border-radius:50%;background:var(--faint)}
@media (max-width:520px){main{padding:32px 16px 48px}h1{font-size:26px}.panel{padding:12px 12px 14px}.pick button,.lock button{flex:1 1 100%;padding:10px 18px}.plabel strong{font-size:15.5px}.plabel span{display:block;margin:0}.cards{gap:10px}.card{padding:14px}.v{font-size:26px}table{font-size:13.5px}th,td{padding:8px 8px}th{white-space:normal;line-height:1.3;vertical-align:bottom}.days th,.days td{padding-left:5px;padding-right:5px}.days th:first-child,.days td:first-child{padding-left:10px}.days th:last-child,.days td:last-child{padding-right:10px}.tag{margin-left:3px;padding:0 6px}.aus .c2{width:68px}.aus .c3{width:96px}.bar{grid-template-columns:56px 1fr 92px;gap:10px}}
@media (max-width:374px){.days th,.days td{padding-left:4px;padding-right:4px}.days .tag{display:block;width:fit-content;margin:1px 0 0}}
</style>
</head>
<body>
<main>
${main}
</main>
</body>
</html>`;
}

/* 날짜별 접속자 추이 막대그래프(SVG). 막대 전체 높이 = 방문한 사람, 아래 칸 = 처음 온 사람, 위 칸 = 다시 온 사람.
   다시 온 사람은 trackDay부터 날마다 적혀 있어, 그 전 날짜는 처음 온 사람만 그립니다. 날짜는 왼쪽이 오래된 날 */
function niceStep(v) {
  const m = Math.pow(10, Math.floor(Math.log10(v)));
  for (const k of [1, 2, 5, 10]) if (k * m >= v) return k * m;
  return 10 * m;
}
function trendChart(a, to, today, trackDay, newBy, visBy, trackLabel) {
  const n = to - a + 1;
  if (n < 2) return { svg: '', note: '' };
  const W = 480, H = 220, L = 34, R = 6, T = 10, B = 26, pw = W - L - R, ph = H - T - B;
  const days = [];
  let hi = 1;
  for (let d = a; d <= to; d++) {
    const nNew = newBy[d] || 0, nVis = Math.max(visBy[d] || 0, nNew), known = d >= trackDay;
    days.push({ d, nNew, nBack: known ? nVis - nNew : 0, known });
    hi = Math.max(hi, known ? nVis : nNew);
  }
  const step = niceStep(hi / 4), top = step * Math.ceil(hi / step);
  const y = v => (T + ph - ph * v / top).toFixed(1);
  let grid = '';
  for (let v = 0; v <= top + 1e-9; v += step) grid += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text class="gt" x="${L - 6}" y="${(Number(y(v)) + 3.5).toFixed(1)}" text-anchor="end">${fmt(v)}</text>`;
  const slot = pw / n, bw = Math.min(Math.max(1, slot * 0.72), 30);
  const every = n <= 10 ? 1 : Math.ceil(n / 6);
  let bars = '', xs = '';
  days.forEach((o, i) => {
    const x = L + i * slot, bx = (x + (slot - bw) / 2).toFixed(1), bws = bw.toFixed(1);
    const hN = ph * o.nNew / top, hB = ph * o.nBack / top;
    const isToday = o.d === today;
    const tip = `${dayLabel(o.d)}${isToday ? ' 오늘(집계 중)' : ''} · ` + (o.known ? `방문 ${fmt(o.nNew + o.nBack)}명 (처음 ${fmt(o.nNew)} · 다시 ${fmt(o.nBack)})` : `처음 온 ${fmt(o.nNew)}명 (다시 온 사람은 기록 전)`);
    bars += `<g${isToday ? ' class="tdy"' : ''}><title>${tip}</title><rect class="hit" x="${x.toFixed(1)}" y="${T}" width="${slot.toFixed(1)}" height="${ph}"/>` +
      (o.nNew ? `<rect class="cn" x="${bx}" y="${(T + ph - hN).toFixed(1)}" width="${bws}" height="${hN.toFixed(1)}"/>` : '') +
      (o.nBack ? `<rect class="cb" x="${bx}" y="${(T + ph - hN - hB).toFixed(1)}" width="${bws}" height="${hB.toFixed(1)}"/>` : '') + '</g>';
    if (i % every === 0) { const q = ymd(o.d); xs += `<text class="gt" x="${(x + slot / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle">${two(q.m)}.${two(q.d)}</text>`; }
  });
  const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="날짜별 접속자 추이 막대그래프. 처음 온 사람과 다시 온 사람을 쌓은 높이가 방문한 사람입니다.">${grid}${bars}${xs}</svg>`;
  const parts = ['날짜별 방문한 사람을 처음 온 사람과 다시 온 사람으로 나눠 쌓았습니다. 막대에 마우스를 올리거나 길게 누르면 그날의 수가 나옵니다.'];
  if (a < trackDay) parts.push(`다시 온 사람은 ${trackLabel}부터 날마다 세어서, 그 전 날짜는 처음 온 사람만 그렸습니다.`);
  if (to >= today) parts.push('오늘은 하루가 끝나지 않아 연하게 그렸습니다.');
  return { svg, note: parts.join(' ') };
}

const WD = ['일', '월', '화', '수', '목', '금', '토'];
function kst(t) { return new Date(t + 9 * 3600000); }
function two(n) { return (n < 10 ? '0' : '') + n; }
function num(v) { return Number(v) || 0; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function fmt(n) { return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function pct(p) { return (Math.round(p * 10) / 10).toFixed(1) + '%'; }
function ymd(d) { const x = new Date(d * DAY_MS); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), w: WD[x.getUTCDay()] }; }
function isoDay(d) { const x = ymd(d); return `${x.y}-${two(x.m)}-${two(x.d)}`; }
function dayLabel(d) { const x = ymd(d); return `${two(x.m)}.${two(x.d)} (${x.w})`; }
function fullDay(d) { const x = ymd(d); return `${x.y}.${two(x.m)}.${two(x.d)} (${x.w})`; }
function dateLabel(t) { const x = kst(t); return `${x.getUTCFullYear()}.${two(x.getUTCMonth() + 1)}.${two(x.getUTCDate())}`; }
function timeLabel(t) { const x = kst(t); return `${dateLabel(t)} ${two(x.getUTCHours())}:${two(x.getUTCMinutes())}`; }
