/* Lehrwerk Grammatik — offline cache.
   Every file name below carries ?v=<content hash>, so a new upload only
   re-downloads the files that actually changed. */
const VERSION = 'a702b72057';
const PREFIX = 'lehrwerk-grammatik-';
const CACHE = PREFIX + VERSION;
const CORE = [
  "pager.js?v=3250c69f0d",
  "pretendard.css?v=a50de844bc",
  "manifest.webmanifest?v=37cde27c99",
  "icons/icon-192.png?v=6019ff15b8",
  "icons/icon-512.png?v=b77d7efd3b",
  "icons/icon-maskable-512.png?v=60d7e39c7b",
  "icons/apple-touch-icon.png?v=e93cc6226d",
  "assets/image-1.webp?v=f15d5b8096",
  "assets/logo.png?v=d92b73352b"
];
const LESSONS = [
  "lessons/L01.json?v=867d4a92d3",
  "lessons/L02.json?v=c071f30b47",
  "lessons/L03.json?v=4485553341",
  "lessons/L04.json?v=ff310c0056",
  "lessons/L05.json?v=6f90462d99",
  "lessons/L06.json?v=49633fdecb",
  "lessons/L07.json?v=ebaec5873f",
  "lessons/L08.json?v=447912ac95",
  "lessons/L09.json?v=0d0831caa2",
  "lessons/L10.json?v=65b6750aef",
  "lessons/L11.json?v=b5ff8b2112",
  "lessons/L12.json?v=c43392b051",
  "lessons/L13.json?v=3e750b9186",
  "lessons/L14.json?v=13e2a323d8",
  "lessons/L15.json?v=34c1f76d8c",
  "lessons/L16.json?v=af0fe5fb39",
  "lessons/L17.json?v=255c5d3c4e",
  "lessons/L18.json?v=cf44b6c1ee",
  "lessons/L19.json?v=b843fcb5fe",
  "lessons/L20.json?v=28de0bf300",
  "lessons/L21.json?v=06d227a864",
  "lessons/L22.json?v=257b3dbb0c",
  "lessons/L23.json?v=3d0e93658c",
  "lessons/L24.json?v=a73920ab43",
  "lessons/L25.json?v=4a84d3fc3a",
  "lessons/L26.json?v=6a518049cf",
  "lessons/L27.json?v=8a3fe56abe",
  "lessons/L28.json?v=028419067d",
  "lessons/L29.json?v=f82801c12a",
  "lessons/L30.json?v=215092ac19",
  "lessons/L31.json?v=51fafffcbe",
  "lessons/L32.json?v=b88b7e2739",
  "lessons/L33.json?v=6ef5b8d7be",
  "lessons/L34.json?v=777f1d02d3",
  "lessons/L35.json?v=87d84bd0f4",
  "lessons/L36.json?v=ecad431dff",
  "lessons/L37.json?v=d814216dca",
  "lessons/L38.json?v=8a88e7dc6c",
  "lessons/L39.json?v=4c791947ce",
  "lessons/L40.json?v=df72ae5c6b",
  "lessons/L41.json?v=8b5cc58951",
  "lessons/L42.json?v=f20ac37ed7",
  "lessons/L43.json?v=598982dbb8",
  "lessons/L44.json?v=b319e7b1f2",
  "lessons/L45.json?v=bcd83abbaf",
  "lessons/L46.json?v=fcc489be41",
  "lessons/anhang.json?v=2295a614e8"
];

const UEBUNGEN = [
  "uebungen/U01.json?v=4a8314ef49",
  "uebungen/U02.json?v=cef0d2ae79",
  "uebungen/U03.json?v=21310aa6e8",
  "uebungen/U04.json?v=396e054ecc",
  "uebungen/U05.json?v=076612f500",
  "uebungen/U06.json?v=41ed6ebad2",
  "uebungen/U07.json?v=246613480e",
  "uebungen/U08.json?v=71678be1ed",
  "uebungen/U09.json?v=5797efda61",
  "uebungen/U10.json?v=822dd0ea58",
  "uebungen/U11.json?v=d7ce2c66c3",
  "uebungen/U12.json?v=50ded7129e",
  "uebungen/U13.json?v=87a0c45ff0",
  "uebungen/U14.json?v=33fa5bf9cd",
  "uebungen/U15.json?v=9660ac6ff5",
  "uebungen/U16.json?v=124c11c7b3",
  "uebungen/U17.json?v=1568999f4a",
  "uebungen/U18.json?v=bcd8c2e514",
  "uebungen/U19.json?v=49eb09bb57",
  "uebungen/U20.json?v=c42b15071b",
  "uebungen/U21.json?v=17ddde692d",
  "uebungen/U22.json?v=dac3b44d1f",
  "uebungen/U23.json?v=ba78bc1a46",
  "uebungen/U24.json?v=3c8b61318b",
  "uebungen/U25.json?v=902d98e797",
  "uebungen/U26.json?v=13b0b4b299",
  "uebungen/U27.json?v=b827648ff9",
  "uebungen/U28.json?v=69b667db33",
  "uebungen/U29.json?v=f70045fddd",
  "uebungen/U30.json?v=0c26bc5301",
  "uebungen/U31.json?v=272d22b952",
  "uebungen/U32.json?v=40aa9e6af6",
  "uebungen/U33.json?v=95ac1dc103",
  "uebungen/U34.json?v=ac0482f5db",
  "uebungen/U35.json?v=ed069272e6",
  "uebungen/U36.json?v=794d5fda84",
  "uebungen/U37.json?v=b87e48cd79",
  "uebungen/W1.json?v=8fc76e1f26",
  "uebungen/W2.json?v=c2666c8b58",
  "uebungen/W3.json?v=14e500d5eb",
  "uebungen/W4.json?v=af2032d4a4",
  "uebungen/U38.json?v=2002560cdd",
  "uebungen/U39.json?v=75740792b3",
  "uebungen/U40.json?v=0aeb615aae",
  "uebungen/U41.json?v=5373518080",
  "uebungen/U42.json?v=f31a118fa4",
  "uebungen/U43.json?v=f39c9fa844",
  "uebungen/U44.json?v=6fdfc993d7",
  "uebungen/U45.json?v=6a815bb5e7",
  "uebungen/U46.json?v=6b5bf2087b",
  "uebungen/W5.json?v=110958b3ef"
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
