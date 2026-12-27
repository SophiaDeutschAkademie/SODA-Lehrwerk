/* SODA AUSSPRACHETRAINING · 소리 다루기 — Sophia Deutsch Akademie
   녹음을 다듬고(앞뒤의 조용한 곳 자르기, 소리 크기 맞추기, 채점 서버가 받는 WAV 만들기) 소리의 모양(세기)과 높낮이를 잽니다. 화면은 app.js.
   앞의 절반은 계산만 하는 함수라 node 로 시험합니다(tools/ton.test.js). 뒤의 rec()만 브라우저의 마이크를 씁니다.
   녹음은 이 화면이 떠 있는 동안 메모리에만 있습니다. 저장하지 않습니다. */
(function (W) {
  'use strict';
  var SR = 16000;

  /* ───────── 글자 → 음성 파일 이름 ─────────
     소문자, ä ö ü ß 는 ae oe ue ss, 묻는 문장은 끝에 -q. 음성을 만드는 tools/ton.py 의 slug() 와 같은 규칙 */
  function slug(t) {
    var q = /\?\s*$/.test(t);
    t = String(t).toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    return t + (q ? '-q' : '');
  }

  /* ───────── 낱말 표기(data/laute.js) ─────────
     'T|*ü|r' → [{ t: 'T', z: 0, d: 0 }, { t: 'ü', z: 1, d: 0 }, …]   z 연습하는 소리, d 채점 서버가 소리 둘로 셀 수 있는 글자(1), 늘 둘로 세는 글자(2, 뒤에 + 를 붙인 것) */
  var DOUBLE = /^(ei|ai|au|eu|äu|z|tz|pf|er|x|ng|nk)$/i;
  function segs(w) {
    return String(w).split('|').map(function (s) {
      var z = s.charAt(0) === '*', p;
      if (z) s = s.slice(1);
      p = /\+$/.test(s); if (p) s = s.slice(0, -1);
      return { t: s, z: z ? 1 : 0, d: p ? 2 : DOUBLE.test(s.trim()) ? 1 : 0 };
    });
  }
  function plain(w) { return String(w).replace(/[|*+]/g, ''); }
  /* 글자마다의 점수. 채점 서버는 소리의 이름 없이 차례로 점수만 주므로 수가 맞을 때만 나눠 줍니다.
     소리 수가 글자 묶음 수와 같으면 하나씩. 아니면 늘 둘로 세는 글자(+)만 둘로, 그다음 둘로 셀 수 있는 글자를 모두 둘로 세어 보고, 맞으면 그 둘의 낮은 쪽. 그 밖에는 null(낱말 전체 점수만 씀) */
  function align(sg, ph) {
    var i, k, min, n, out;
    if (!ph || !ph.length) return null;
    if (ph.length === sg.length) return ph.slice();
    for (min = 2; min > 0; min--) {
      n = sg.length; sg.forEach(function (s) { if (s.d >= min) n++; });
      if (n === sg.length || n !== ph.length) continue;
      for (i = 0, k = 0, out = []; i < sg.length; i++) { if (sg[i].d >= min) { out.push(Math.min(ph[k], ph[k + 1])); k += 2; } else out.push(ph[k++]); }
      return out;
    }
    return null;
  }
  /* 채점 서버가 돌려준 낱말을 화면의 낱말에 맞춥니다. words: ['Die', 'Tür', …], got: [[낱말, 점수, 표시, 소리들]] → [got 의 한 줄 또는 null]
     글에 없는 말('i')은 건너뜁니다. 수가 같으면 차례대로, 다르면 글자가 같은 것끼리 */
  function norm(s) { return String(s).toLowerCase().replace(/ß/g, 'ss').replace(/[^a-zäöü0-9]/g, ''); }
  function match(words, got) {
    var g = (got || []).filter(function (x) { return x[2] !== 'i'; }), k = 0, i, j, out = [];
    if (g.length === words.length) return g;
    for (i = 0; i < words.length; i++) {
      for (j = k; j < g.length && norm(g[j][0]) !== norm(words[i]); j++);
      if (j < g.length) { out.push(g[j]); k = j + 1; } else out.push(null);
    }
    return out;
  }

  /* ───────── 원어민 기준(data/mass.js) ─────────
     모범 발음을 채점해도 낮게 나오는 자리가 있습니다(kommen 의 마지막 n 은 67점, 문장 속에서 약하게 읽는 낱말). 그 자리는 모범 발음이 받은 점수를 100으로 놓고 다시 셉니다.
     기준표 한 줄: 「글|개수|차례=점수,차례=점수」. 낱말이면 소리의 수와 차례, 문장(빈칸이 있는 글)이면 낱말의 수와 차례(0부터) */
  function mass(t) {
    var o = {};
    String(t || '').split('\n').forEach(function (l) {
      var p = l.split('|'), b = {};
      if (p.length !== 3) return;
      p[2].split(',').forEach(function (x) { var q = x.split('='); b[+q[0]] = +q[1]; });
      o[p[0]] = { n: +p[1], b: b };
    });
    return o;
  }
  /* 서버의 답 j 를 기준에 맞춘 새 답. 기준이 없거나 수가 다르면 그대로. 전체 점수도 고친 만큼(평균으로) 올림 */
  function fair(text, j, m) {
    var r = m && m[text], ws, g, d = 0, w, s;
    function up(x, i) { return r.b[i] ? Math.min(100, Math.round(x * 100 / Math.max(50, r.b[i]))) : x; }
    if (!r || !j || !j.w) return j;
    ws = /\s/.test(text) ? text.split(' ') : [text]; g = match(ws, j.w);
    if (ws.length > 1 ? ws.length !== r.n : !g[0] || !g[0][3] || g[0][3].length !== r.n) return j;
    w = j.w.map(function (x) {
      var i = g.indexOf(x), y = x.slice();
      if (i < 0) return y;
      if (ws.length > 1) { y[1] = up(x[1], i); d += y[1] - x[1]; }
      else { y[3] = x[3].map(up); x[3].forEach(function (q, k) { d += y[3][k] - q; }); }
      return y;
    });
    s = Math.min(100, Math.round(j.s[0] + d / r.n));
    if (ws.length === 1) w[j.w.indexOf(g[0])][1] = s;
    return { ok: j.ok, s: [s].concat(j.s.slice(1)), w: w };
  }

  /* ───────── 소리 계산 ───────── */
  function mono(buf) {
    var n = buf.numberOfChannels, a = buf.getChannelData(0), i, b, o;
    if (n < 2) return a;
    b = buf.getChannelData(1); o = new Float32Array(a.length);
    for (i = 0; i < a.length; i++) o[i] = (a[i] + b[i]) / 2;
    return o;
  }
  /* 표본 수 바꾸기. 줄일 때는 그 사이 값의 평균을 써서 높은 소리가 섞여 들지 않게 합니다 */
  function resample(x, from, to) {
    if (from === to) return x;
    var r = from / to, n = Math.floor(x.length / r), o = new Float32Array(n), i, a, b, j, s, w, c;
    for (i = 0; i < n; i++) {
      a = i * r - (r > 1 ? r / 2 : 0); b = i * r + (r > 1 ? r / 2 : 0);
      if (r <= 1) { j = Math.floor(i * r); c = i * r - j; o[i] = x[j] * (1 - c) + (x[j + 1] === undefined ? x[j] : x[j + 1]) * c; continue; }
      s = 0; w = 0;
      for (j = Math.max(0, Math.ceil(a)); j <= b && j < x.length; j++) { s += x[j]; w++; }
      o[i] = w ? s / w : 0;
    }
    return o;
  }
  /* 10ms 마다의 세기(RMS) */
  function frames(x, sr) {
    var h = Math.round(sr / 100), n = Math.floor(x.length / h), o = new Float32Array(n), i, j, s, k;
    for (i = 0; i < n; i++) { s = 0; k = i * h; for (j = 0; j < h; j++) s += x[k + j] * x[k + j]; o[i] = Math.sqrt(s / h); }
    return o;
  }
  function sorted(a) { return Array.prototype.slice.call(a).sort(function (x, y) { return x - y; }); }
  /* 말한 곳: { a: 시작 초, b: 끝 초, ok }. 가장 센 곳보다 30dB 넘게 작거나 바닥 소음에 묻힌 곳은 조용한 곳으로 봅니다.
     말하는 중간의 짧은 틈(0.45초까지)은 이어진 것으로 보고, 숨소리 · 딸깍 소리처럼 0.06초가 안 되는 토막은 버립니다 */
  function speech(x, sr) {
    var r = frames(x, sr), n = r.length, q = sorted(r), mx = q[Math.floor(n * .98)] || 0, fl = q[Math.floor(n * .1)] || 0, th = Math.max(mx * .032, fl * 2.2, .0015), i, a = -1, b = -1, runs = [], s = -1;
    for (i = 0; i <= n; i++) {
      if (i < n && r[i] > th) { if (s < 0) s = i; } else if (s >= 0) { runs.push([s, i]); s = -1; }
    }
    var j = [];
    runs.forEach(function (u) { var l = j[j.length - 1]; if (l && u[0] - l[1] <= 45) { l[1] = u[1]; l[2] += u[1] - u[0]; } else j.push([u[0], u[1], u[1] - u[0]]); });
    j = j.filter(function (u) { return u[2] >= 6; });
    if (!j.length || mx < .004) return { a: 0, b: x.length / sr, ok: false };
    /* 여러 토막이면 가장 길게 말한 토막과, 거기서 0.8초 안에 이어지는 토막 */
    var m = 0;
    j.forEach(function (u, k) { if (u[2] > j[m][2]) m = k; });
    a = j[m][0]; b = j[m][1];
    for (i = m - 1; i >= 0 && a - j[i][1] <= 80 && j[i][2] >= 10; i--) a = j[i][0];
    for (i = m + 1; i < j.length && j[i][0] - b <= 80 && j[i][2] >= 10; i++) b = j[i][1];
    return { a: a / 100, b: b / 100, ok: true };
  }
  /* 앞 0.15초, 뒤 0.25초를 남기고 자른 뒤 크기를 맞춥니다(가장 큰 값 0.7. 작은 녹음은 12배까지만 키움) */
  function trim(x, sr, max) {
    var s = speech(x, sr), a = Math.max(0, Math.floor((s.a - .15) * sr)), b = Math.min(x.length, Math.ceil((s.b + .25) * sr)), y, i, p = 0, g;
    if (max && b - a > max * sr) b = a + Math.floor(max * sr);
    y = new Float32Array(b - a);
    for (i = a; i < b; i++) { y[i - a] = x[i]; if (Math.abs(x[i]) > p) p = Math.abs(x[i]); }
    g = p > 0 ? Math.min(12, .7 / p) : 1;
    for (i = 0; i < y.length; i++) y[i] *= g;
    return { x: y, ok: s.ok, secs: s.b - s.a };
  }
  function wav(x, sr) {
    var n = x.length, b = new ArrayBuffer(44 + n * 2), d = new DataView(b), i, v;
    function str(p, s) { for (var k = 0; k < s.length; k++) d.setUint8(p + k, s.charCodeAt(k)); }
    str(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); str(36, 'data'); d.setUint32(40, n * 2, true);
    for (i = 0; i < n; i++) { v = Math.max(-1, Math.min(1, x[i])); d.setInt16(44 + i * 2, v < 0 ? v * 32768 : v * 32767, true); }
    return b;
  }
  /* 후보(F)와 그 값(C)에서 가장 매끄럽게 이어지는 길 */
  function path(F, C) {
    var n = F.length, S = [C[0].slice()], B = [[]], i, j, k, v, best, bi, out = [];
    for (i = 1; i < n; i++) {
      S.push([]); B.push([]);
      for (k = 0; k < F[i].length; k++) {
        best = 1e9; bi = 0;
        for (j = 0; j < F[i - 1].length; j++) {
          v = S[i - 1][j] + (F[i][k] && F[i - 1][j] ? .9 * Math.abs(Math.log(F[i][k] / F[i - 1][j]) / Math.LN2) : F[i][k] || F[i - 1][j] ? .14 : 0);
          if (v < best) { best = v; bi = j; }
        }
        S[i][k] = C[i][k] + best; B[i][k] = bi;
      }
    }
    k = 0;
    for (j = 1; j < S[n - 1].length; j++) if (S[n - 1][j] < S[n - 1][k]) k = j;
    for (i = n - 1; i >= 0; i--) { out[i] = F[i][k]; k = B[i][k] || 0; }
    return out;
  }
  /* 높낮이: 10ms 마다 목소리의 진동수(Hz), 목소리가 없으면 0. 8kHz 로 줄여 65–420Hz 를 찾습니다.
     때마다 YIN 방법으로 후보 몇 개를 고르고, 앞뒤가 가장 매끄럽게 이어지는 길을 찾습니다(한 옥타브 위아래로 튀는 것을 막음) */
  function pitch(x, sr) {
    x = resample(x, sr, 8000);
    var H = 80, L = 320, lo = 19, hi = 123, n = Math.floor((x.length - L - hi - 1) / H), F = [], C = [], i, t, j, k, s, d, sum, e, v, r = 0, cm = new Float32Array(hi + 2), f, c, w, out;
    if (n < 4) return [];
    for (i = 0; i < x.length; i++) r = Math.max(r, Math.abs(x[i]));
    for (i = 0; i < n; i++) {
      s = i * H; e = 0; sum = 0; cm[0] = 1;
      for (j = 0; j < L; j++) e += x[s + j] * x[s + j];
      f = [0]; c = [Math.sqrt(e / L) < r * .03 ? 0 : .36];   /* 첫 후보는 「목소리 없음」 */
      if (c[0]) {
        for (t = 1; t <= hi + 1; t++) {
          d = 0;
          for (j = 0; j < L; j++) { v = x[s + j] - x[s + j + t]; d += v * v; }
          sum += d; cm[t] = sum > 0 ? d * t / sum : 1;
        }
        for (t = lo; t <= hi; t++) if (cm[t] < .6 && cm[t] <= cm[t - 1] && cm[t] < cm[t + 1]) {
          v = cm[t - 1] + cm[t + 1] - 2 * cm[t]; w = v ? Math.max(-1, Math.min(1, (cm[t - 1] - cm[t + 1]) / (2 * v))) : 0;
          f.push(8000 / (t + w)); c.push(Math.max(0, cm[t] - v * w * w / 2) + .025 * Math.log(t / lo) / Math.LN2);
        }
      }
      F.push(f); C.push(c);
    }
    out = path(F, C);
    /* 한 번 더: 그 사람의 가운데 높이에서 1.3옥타브 넘게 벗어난 후보는 값을 올림(낮은 목소리의 배음을 높은 소리로 잘못 보는 것을 막음) */
    v = sorted(out.filter(Boolean)); d = v[Math.floor(v.length / 2)];
    if (v.length > 7) out = path(F, C.map(function (c, i) { return c.map(function (x, k) { return F[i][k] ? x + Math.max(0, Math.abs(Math.log(F[i][k] / d) / Math.LN2) - 1.3) * .8 : x; }); }));
    /* 0.03초가 안 되는 토막은 버림 */
    for (i = 0; i < n;) {
      if (!out[i]) { i++; continue; }
      for (k = i; k < n && out[k]; k++);
      if (k - i < 3) for (; i < k; i++) out[i] = 0;
      i = k;
    }
    return out;
  }
  function st(a, b) { return 12 * Math.log(a / b) / Math.LN2; }
  /* 문장 끝의 방향: { d: 'up' · 'down' · '', st: 반음 }.
     마지막으로 목소리가 이어진 토막 안에서 끝이 어떻게 움직이는지와, 그 토막이 앞의 0.8초보다 높은지 낮은지를 함께 봅니다 */
  function ende(f) {
    var v = [], i, z, a, run, pre, e, up, dn, rel = 0, all, m;
    for (i = 0; i < f.length; i++) if (f[i] > 0) v.push([i, f[i]]);
    if (v.length < 8) return { d: '', st: 0 };
    function mid(l) { return sorted(l.map(function (x) { return x[1]; }))[Math.floor(l.length / 2)]; }
    a = v.length - 1; while (a > 0 && v[a][0] - v[a - 1][0] <= 4) a--;
    if (v.length - a < 5 && a > 5) { a--; while (a > 0 && v[a][0] - v[a - 1][0] <= 4) a--; }   /* 끝에 남은 0.05초가 안 되는 토막은 앞 토막과 함께 */
    run = v.slice(a).filter(function (x) { return x[0] >= v[v.length - 1][0] - 45; });
    z = run[0][0]; pre = v.filter(function (x) { return x[0] < z && x[0] >= z - 80; });
    e = mid(run.slice(-4)); all = mid(v); m = st(e, all);
    up = st(e, Math.min.apply(null, run.map(function (x) { return x[1]; }))); dn = st(e, Math.max.apply(null, run.map(function (x) { return x[1]; })));
    if (pre.length > 4) rel = st(mid(run), mid(pre));
    if (up >= 2 && up > -dn * 1.3 && m > -2.5) return { d: 'up', st: up };
    if (rel >= 3.5 && dn > -.6 && up >= .3) return { d: 'up', st: rel };
    if (dn <= -1.4 || m <= -2 || rel <= -2.5) return { d: 'down', st: Math.min(dn, m, rel) };
    if (up >= 1.2 && up > -dn && m > 0) return { d: 'up', st: up };
    if (dn <= -.7 && up < .5) return { d: 'down', st: dn };
    return { d: '', st: up > -dn ? up : dn };
  }
  /* 그림에 쓸 소리의 모양: 0.02초마다의 세기(0–1) */
  function shape(x, sr) {
    var r = frames(x, sr), o = [], i, mx = 0;
    for (i = 0; i + 1 < r.length; i += 2) o.push((r[i] + r[i + 1]) / 2);
    o.forEach(function (v) { if (v > mx) mx = v; });
    return o.map(function (v) { return mx ? Math.pow(v / mx, .7) : 0; });
  }

  /* ───────── 마이크 ───────── */
  var ctx = null;
  function audio() {
    var C = W.AudioContext || W.webkitAudioContext;
    if (!ctx && C) try { ctx = new C(); } catch (e) { ctx = null; }
    if (ctx && ctx.state === 'suspended') try { ctx.resume(); } catch (e) {}
    return ctx;
  }
  function can() { return !!(W.navigator && W.navigator.mediaDevices && W.navigator.mediaDevices.getUserMedia && W.MediaRecorder && (W.AudioContext || W.webkitAudioContext)); }
  function decode(buf) {
    return new Promise(function (ok, no) {
      var c = audio(), p;
      if (!c) { no(new Error('ctx')); return; }
      try { p = c.decodeAudioData(buf, ok, function (e) { no(e || new Error('decode')); }); if (p && p.catch) p.catch(function () {}); } catch (e) { no(e); }
    });
  }
  /* 아이폰: 녹음하는 동안과 듣는 동안의 소리 길을 나눕니다(그대로 두면 모범 발음이 전화기 귀 쪽에서 작게 나옴) */
  function route(t) { try { if (W.navigator.audioSession) W.navigator.audioSession.type = t; } catch (e) {} }
  function gum() { return W.navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
  function errName(e) { return e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'denied' : e && (e.name === 'NotFoundError' || e.name === 'DevicesNotFoundError') ? 'nomic' : 'fail'; }
  /* 이 사이트가 마이크를 써도 되는지: 'granted' 허용 · 'prompt' 아직 묻지 않음 · 'denied' 막힘 · '' 알려 주지 않는 브라우저. 설정에서 바뀌면 fn(새 값)을 부름 */
  var ps = null, psFn = null;
  function perm(fn) {
    if (fn) psFn = fn;
    if (ps) return Promise.resolve(ps.state);
    try {
      return W.navigator.permissions.query({ name: 'microphone' }).then(function (s) {
        if (!ps) { ps = s; s.onchange = function () { if (psFn) psFn(s.state); }; }
        return s.state;
      }, function () { return ''; });
    } catch (e) { return Promise.resolve(''); }
  }
  /* 마이크를 써도 되는지 묻기만 함(브라우저의 허용 창이 뜸). 허용하면 켜진 마이크는 바로 끔. 'ok' · 'denied' · 'nomic' · 'fail' */
  function allow() {
    route('play-and-record');
    return gum().then(function (s) { s.getTracks().forEach(function (t) { t.stop(); }); route('playback'); return 'ok'; }, function (e) { route('playback'); return errName(e); });
  }
  /* 녹음 하나. o: { max 최대 초, quiet 말이 끝나고 이만큼 조용하면 멈춤(초), on(단계 이름), level(0–1) }
     돌려주는 것: { stop(), kill(), done: Promise<{ x: 16kHz 소리, secs: 말한 길이, ok: 소리가 있었나 }> }   실패하면 done 이 Error(name: 'denied' · 'nomic' · 'fail')로 끝남 */
  function rec(o) {
    var stream = null, mr = null, tm = 0, an = null, src = null, over = false, dead = false, chunks = [], res, rej, t0 = 0;
    var done = new Promise(function (a, b) { res = a; rej = b; });
    function free() {
      clearInterval(tm);
      try { if (src) src.disconnect(); } catch (e) {}
      try { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      stream = null; route('playback');
    }
    function fail(n) { if (over) return; over = true; free(); var e = new Error(n); e.name = n; rej(e); }
    function stop() { if (over || !mr) { if (!mr) dead = true; return; } if (mr.state !== 'inactive') try { mr.stop(); } catch (e) { fail('fail'); } }
    function kill() { dead = true; over = true; free(); try { if (mr && mr.state !== 'inactive') mr.stop(); } catch (e) {} }
    var c = audio();
    route('play-and-record');
    gum().then(function (s) {
      stream = s;
      if (dead) { if (!over) { over = true; free(); rej(Object.assign(new Error('kill'), { name: 'kill' })); } else free(); return; }
      try {
        mr = new W.MediaRecorder(s);
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onerror = function () { fail('fail'); };
        mr.onstop = function () {
          if (over) return;
          over = true; free();
          var b = new W.Blob(chunks, { type: mr.mimeType || 'audio/webm' });
          if (o.on) o.on('stop');
          read(b).then(function (a) { return decode(a); }).then(function (buf) {
            var x = mono(buf), y;
            return to16(x, buf.sampleRate).then(function (z) { y = trim(z, SR, o.max); res({ x: y.x, secs: y.secs, ok: y.ok && y.secs >= .08 }); });
          }).catch(function () { var e = new Error('fail'); e.name = 'fail'; rej(e); });
        };
        mr.onstart = begin;
        mr.start();
        setTimeout(function () { if (!t0 && !over) begin(); }, 400);
      } catch (e) { fail('fail'); }
    }, function (e) { fail(errName(e)); });
    /* 녹음이 시작되면: 0.05초마다 세기를 재서 화면에 알리고, 말이 끝나면 스스로 멈춤 */
    function begin() {
      if (t0 || over) return;
      t0 = Date.now();
      if (o.on) o.on('rec');
      if (!c) { tm = setInterval(function () { if (Date.now() - t0 > o.max * 1000) stop(); }, 200); return; }
      try { src = c.createMediaStreamSource(stream); an = c.createAnalyser(); an.fftSize = 1024; src.connect(an); } catch (e) { an = null; }
      var b = new Float32Array(1024), fl = 0, nf = 0, said = 0, last = 0;
      tm = setInterval(function () {
        var now = Date.now(), i, s = 0, r;
        if (now - t0 > o.max * 1000) { stop(); return; }
        if (!an) return;
        if (an.getFloatTimeDomainData) an.getFloatTimeDomainData(b);
        for (i = 0; i < b.length; i++) s += b[i] * b[i];
        r = Math.sqrt(s / b.length);
        if (o.level) o.level(Math.min(1, Math.pow(r / .16, .6)));
        if (now - t0 < 250) { fl += r; nf++; return; }
        var th = Math.min(.05, Math.max(.008, (nf ? fl / nf : 0) * 2.5));
        if (r > th) { said += 1; last = now; }
        if (said >= 3 && last && now - last > o.quiet * 1000) stop();
        else if (!said && now - t0 > 6000) stop();
      }, 50);
    }
    return { stop: stop, kill: kill, done: done };
  }
  function read(b) {
    if (b.arrayBuffer) return b.arrayBuffer();
    return new Promise(function (ok, no) { var f = new W.FileReader(); f.onload = function () { ok(f.result); }; f.onerror = no; f.readAsArrayBuffer(b); });
  }
  /* 브라우저의 변환기로 16kHz 로. 안 되면 위의 resample */
  function to16(x, sr) {
    var C = W.OfflineAudioContext || W.webkitOfflineAudioContext;
    if (sr === SR) return Promise.resolve(x);
    if (!C) return Promise.resolve(resample(x, sr, SR));
    return new Promise(function (ok) {
      try {
        var n = Math.max(1, Math.ceil(x.length * SR / sr)), c = new C(1, n, SR), b = c.createBuffer(1, x.length, sr), s = c.createBufferSource(), p;
        b.getChannelData(0).set(x); s.buffer = b; s.connect(c.destination); s.start();
        c.oncomplete = function (e) { ok(e.renderedBuffer.getChannelData(0)); };
        p = c.startRendering();
        if (p && p.then) p.then(function (r) { ok(r.getChannelData(0)); }, function () { ok(resample(x, sr, SR)); });
      } catch (e) { ok(resample(x, sr, SR)); }
    });
  }
  /* 음성 파일을 읽어 16kHz 소리로 */
  function file(url) {
    return W.fetch(url).then(function (r) { if (!r.ok) throw new Error('http'); return r.arrayBuffer(); }).then(decode).then(function (b) { return to16(mono(b), b.sampleRate); }).then(function (x) { return trim(x, SR).x; });
  }

  var api = { SR: SR, slug: slug, segs: segs, plain: plain, align: align, match: match, mass: mass, fair: fair, resample: resample, speech: speech, trim: trim, wav: wav, pitch: pitch, ende: ende, shape: shape, st: st,
    can: can, audio: audio, perm: perm, allow: allow, rec: rec, file: file };
  if (typeof module === 'object' && module.exports) module.exports = api;
  W.AusTon = api;
})(typeof window === 'undefined' ? {} : window);
