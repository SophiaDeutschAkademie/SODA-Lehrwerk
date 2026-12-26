/* Lehrwerk Grammatik — offline cache.
   Every file name below carries ?v=<content hash>, so a new upload only
   re-downloads the files that actually changed. */
const VERSION = '2f120ff516';
const PREFIX = 'lehrwerk-grammatik-';
const CACHE = PREFIX + VERSION;
const CORE = [
  "pager.js?v=22fdcfc061",
  "pretendard.css?v=a50de844bc",
  "manifest.webmanifest?v=37cde27c99",
  "icons/icon-192.png?v=6019ff15b8",
  "icons/icon-512.png?v=b77d7efd3b",
  "icons/icon-maskable-512.png?v=60d7e39c7b",
  "icons/apple-touch-icon.png?v=e93cc6226d",
  "assets/image-1.webp?v=f15d5b8096",
  "assets/logo.png?v=d92b73352b",
  "../assets/schrift/deutsch.css?v=350703afa9"
];
const LESSONS = [
  "lessons/L01.json?v=75093509b7",
  "lessons/L02.json?v=7c7d53f78a",
  "lessons/L03.json?v=c9c5594f4e",
  "lessons/L04.json?v=421c6a13f6",
  "lessons/L05.json?v=0724f113d0",
  "lessons/L06.json?v=a3cc611a8e",
  "lessons/L07.json?v=4e545c5b23",
  "lessons/L08.json?v=54c4bdbabb",
  "lessons/L09.json?v=8843fed11c",
  "lessons/L10.json?v=8e103da0c3",
  "lessons/L11.json?v=ef04411bd6",
  "lessons/L12.json?v=20eca42da0",
  "lessons/L13.json?v=1039529058",
  "lessons/L14.json?v=7ab91c62bc",
  "lessons/L15.json?v=63d88f0449",
  "lessons/L16.json?v=2ef2cc2bc0",
  "lessons/L17.json?v=a6c3b20347",
  "lessons/L18.json?v=4ff5ebb96d",
  "lessons/L19.json?v=3ba0146196",
  "lessons/L20.json?v=048b7ef655",
  "lessons/L21.json?v=9037ac841a",
  "lessons/L22.json?v=f6ea28b71c",
  "lessons/L23.json?v=e0cd862766",
  "lessons/L24.json?v=6d08e1db56",
  "lessons/L25.json?v=a3922fe7ed",
  "lessons/L26.json?v=8ee65b7ce5",
  "lessons/L27.json?v=039198415e",
  "lessons/L28.json?v=aa43a93d78",
  "lessons/L29.json?v=f885178a1d",
  "lessons/L30.json?v=b657c65215",
  "lessons/L31.json?v=ddaaafd4ca",
  "lessons/L32.json?v=bb289eb28b",
  "lessons/L33.json?v=2116f15d7c",
  "lessons/L34.json?v=cee5129665",
  "lessons/L35.json?v=7ba61831e2",
  "lessons/L36.json?v=cb976bd28d",
  "lessons/L37.json?v=146006451a",
  "lessons/L38.json?v=1bbaa94b1d",
  "lessons/L39.json?v=33e98d900d",
  "lessons/L40.json?v=d402ccb7fa",
  "lessons/L41.json?v=6d9d334996",
  "lessons/L42.json?v=7dc08202bf",
  "lessons/L43.json?v=51268c0b2d",
  "lessons/L44.json?v=d648032d63",
  "lessons/L45.json?v=faacff3780",
  "lessons/L46.json?v=562e814c0a",
  "lessons/anhang.json?v=c885764f75"
];

const UEBUNGEN = [
  "uebungen/U01.json?v=715cdafe85",
  "uebungen/U02.json?v=3a006184e6",
  "uebungen/U03.json?v=89b22d6819",
  "uebungen/U04.json?v=0bf94f236f",
  "uebungen/U05.json?v=e5e68b0acf",
  "uebungen/U06.json?v=104ade6efa",
  "uebungen/U07.json?v=8c614fb951",
  "uebungen/U08.json?v=d221889c19",
  "uebungen/U09.json?v=293e581f61",
  "uebungen/U10.json?v=822dd0ea58",
  "uebungen/U11.json?v=e8a2c9f5ac",
  "uebungen/U12.json?v=50ded7129e",
  "uebungen/U13.json?v=87a0c45ff0",
  "uebungen/U14.json?v=9f60d99613",
  "uebungen/U15.json?v=9660ac6ff5",
  "uebungen/U16.json?v=2ce9843529",
  "uebungen/U17.json?v=1568999f4a",
  "uebungen/U18.json?v=be23194db8",
  "uebungen/U19.json?v=8c32d4ea61",
  "uebungen/U20.json?v=c42b15071b",
  "uebungen/U21.json?v=930cff67a0",
  "uebungen/U22.json?v=b9c4564be6",
  "uebungen/U23.json?v=3d0dd8a877",
  "uebungen/U24.json?v=4e9917ebff",
  "uebungen/U25.json?v=902d98e797",
  "uebungen/U26.json?v=07ce7d1275",
  "uebungen/U27.json?v=2c5b273ff6",
  "uebungen/U28.json?v=69b667db33",
  "uebungen/U29.json?v=9267d994dc",
  "uebungen/U30.json?v=0c26bc5301",
  "uebungen/U31.json?v=e314f0712a",
  "uebungen/U32.json?v=f8f8bb68a4",
  "uebungen/U33.json?v=95ac1dc103",
  "uebungen/U34.json?v=6634c91c93",
  "uebungen/U35.json?v=292ab20a28",
  "uebungen/U36.json?v=794d5fda84",
  "uebungen/U37.json?v=1fb1cb0dbe",
  "uebungen/W1.json?v=c3c3dfceba",
  "uebungen/W2.json?v=c2666c8b58",
  "uebungen/W3.json?v=64ba392709",
  "uebungen/W4.json?v=af2032d4a4",
  "uebungen/U38.json?v=93445177ce",
  "uebungen/U39.json?v=90f232a73e",
  "uebungen/U40.json?v=0967d59bd7",
  "uebungen/U41.json?v=7ca3980615",
  "uebungen/U42.json?v=4c4316d2c8",
  "uebungen/U43.json?v=9bbd237ead",
  "uebungen/U44.json?v=ec0c412b29",
  "uebungen/U45.json?v=a356185fcb",
  "uebungen/U46.json?v=7a9dcbf54a",
  "uebungen/W5.json?v=1934af9e62"
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch(new Request('index.html?sw=' + VERSION, { cache: 'reload' }));
    if (!page.ok) throw new Error('index.html ' + page.status);
    await cache.put('index.html', page);
    for (const url of CORE.concat(LESSONS, UEBUNGEN)) {
      const kept = await caches.match(url);
      if (kept) { await cache.put(url, kept); continue; }
      if (LESSONS.includes(url) || UEBUNGEN.includes(url)) continue; // fetched later by warm()
      const res = await fetch(url);
      if (!res.ok) throw new Error(url + ' ' + res.status);
      await cache.put(url, res);
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
  else if (event.data === 'warm') event.waitUntil(warm());
});

/* download every lesson once, so the whole book opens without internet */
async function warm() {
  const cache = await caches.open(CACHE);
  for (const url of LESSONS.concat(UEBUNGEN)) {
    if (await cache.match(url)) continue;
    try {
      const res = await fetch(url);
      if (res.ok) await cache.put(url, res);
    } catch (e) {
      return; // offline: try again on the next visit
    }
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* the print PDFs (../grammatik-pdf/) are downloads, not part of the offline copy: leave them to the network */
  if (url.pathname.indexOf('/grammatik-pdf/') !== -1) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const page = await caches.match('index.html', { cacheName: CACHE }) || await caches.match('index.html');
      return page || fetch(req);
    })());
    return;
  }

  event.respondWith((async () => {
    const hit = await caches.match(req);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.type === 'basic' && url.search.startsWith('?v=')) {
      const cache = await caches.open(CACHE);
      cache.put(req, res.clone());
    }
    return res;
  })());
});
