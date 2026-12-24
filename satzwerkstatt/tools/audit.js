/* SODA SATZWERKSTATT · 받는 답 점검(맞는 문장을 틀렸다고 채점하지 않게)
   node satzwerkstatt/tools/audit.js
       한 절 평서문에서 부사어 · 전치사구 조각 하나를 첫 자리로 옮긴 문장이 받는 답(a) · 「~」 문장(o) 어디에도 없는 문항을 찍습니다.
       찍힌 문장을 읽고 ① 맞는 문장이면 saetze.txt 그 문항 줄에 「 / 문장」으로 더하고 ② 문장은 되지만 이 문형이 아니면 「 / ~문장」으로 더하고
       ③ 틀린 문장이면 tools/audit-skip.txt 에 「문항 번호<탭>문장」 한 줄로 적어 다음부터 나오지 않게 합니다.
   node satzwerkstatt/tools/audit.js --ans [파일]
       학생들이 처음 풀 때 틀린 답(soda-counter 의 /ans/top?a=sw)을 문항과 나란히 찍습니다. 파일을 주면 그 TSV 를, 안 주면 서버에서 받아 옵니다.
       지금 data.js 로 채점하면 정답(또는 「~」 문장)이 되는 답은 「이제 받음」으로 표시하고, 나머지만 읽으면 됩니다.
   둘 다 data.js(tools/build.py 가 만든 것)를 읽으므로 build.py 를 먼저 돌립니다. 화면에 찍기만 하고 아무것도 고치지 않습니다. */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.join(__dirname, '..');
const E = require(path.join(APP, 'assets', 'engine.js'));
let src = fs.readFileSync(path.join(APP, 'assets', 'data.js'), 'utf8');
src = src.slice(src.indexOf('window.SWD=') + 'window.SWD='.length).trim().replace(/;\s*$/, '');
const D = JSON.parse(src);
const ST = {}, BA = {}, BY = {};
D.structs.forEach(s => { ST[s.k] = s; });
D.bases.forEach(b => { BA[b.i] = b; });
D.items.forEach(x => { BY[x.i] = x; });

const SKIPF = path.join(__dirname, 'audit-skip.txt');
const skip = new Set();
if (fs.existsSync(SKIPF)) fs.readFileSync(SKIPF, 'utf8').split('\n').forEach(l => {
  if (!l.trim() || l.charAt(0) === '#') return;
  const f = l.split('\t'); if (f.length >= 2) skip.add(f[0].trim() + '\t' + E.norm(f[1]));
});

function listItem(it) {
  const b = BA[it.b], s = ST[it.s];
  console.log('\n■ ' + it.i + ' [' + s.l + '] ' + s.tp + (it.m ? ' · 만들기' : ''));
  console.log('  ' + (it.m ? '뜻: ' + b.k : '기본: ' + b.b + (it.c ? '  (' + it.c + ')' : '')));
  it.a.forEach((a, i) => console.log('  받는 답 ' + (i + 1) + ': ' + E.plain(a)));
  (it.o || []).forEach(o => console.log('  ~ ' + o));
}

if (process.argv.includes('--ans')) {
  const file = process.argv[process.argv.indexOf('--ans') + 1];
  const done = txt => {
    const rows = txt.split('\n').slice(1).filter(Boolean).map(l => l.split('\t'));
    let n = 0, open = 0;
    rows.forEach(r => {
      const it = BY[r[0]];
      if (!it) { console.log('\n■ ' + r[0] + ' — 지금 문항에 없는 번호'); return; }
      const gs = (r[5] || '').split(' | ').filter(Boolean).map(g => { const m = /^(.*) ×(\d+)$/.exec(g); return m ? [m[1], +m[2]] : [g, 1]; });
      const left = gs.filter(g => { n++; return E.match(it, g[0]) < 0 && E.off(it, g[0]) < 0 && !skip.has(it.i + '\t' + E.norm(g[0])); });
      if (!left.length) return;
      listItem(it);
      console.log('  푼 ' + r[1] + ' · 틀린 ' + r[2]);
      left.forEach(g => { open++; console.log('  ✗ ' + g[0] + '  ×' + g[1]); });
    });
    console.log('\n틀린 답 ' + n + '개 가운데 읽어 볼 답 ' + open + '개 (나머지는 이제 받거나 audit-skip.txt 에 있음)');
  };
  if (file && !file.startsWith('--')) done(fs.readFileSync(file, 'utf8'));
  else fetch('https://soda-counter.windschlaf.workers.dev/ans/top?a=sw&min=1&limit=500&fmt=tsv').then(r => r.text()).then(done, e => { console.error('받아 오지 못했어요: ' + e.message); process.exit(1); });
} else {
  const PREP = new Set('in an auf unter über vor hinter neben zwischen mit nach bei von zu aus seit für durch gegen ohne um bis ab wegen trotz während am im ins zum zur vom beim ans aufs'.split(' '));
  const ADV = new Set('heute morgen gestern jetzt oft abends morgens nachts sonntags samstags hier dort manchmal bald damals letzte nächste jeden jede jedes diesen einmal zweimal dreimal'.split(' '));
  const PRON = new Set('mir dir ihm ihr uns euch ihnen mich dich ihn sie es sich'.split(' '));
  const SUBJP = new Set('ich du er sie es wir ihr man das'.split(' '));
  /* 첫 자리가 과제로 정해진 문형, 짝 전치사, 명사에 붙는 전치사구가 조각으로 나오는 문형은 보지 않음 */
  const SKIP = new Set(['inv', 'frage', 'imp', 'vorn', 'v1', 'was', 'wer', 'soauch', 'je', 'einer', 'kurz', 'kurz2', 'satzadv', 'partadv', 'wunsch', 'wenn2', 'pfrage', 'bitte', 'partikel', 'postp', 'zirkum',
    'infnom', 'verbal', 'nomen', 'part', 'gerundiv', 'vonbis', 'null', 'paar', 'gern', 'lassen2', 'akkadj', 'vergl', 'appos', 'adjnom', 'als', 'platz', 'genprap', 'umformen', 'nomdass', 'zeit']);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  let seen = 0, hit = 0;
  for (const it of D.items) {
    if (SKIP.has(it.s)) continue;
    const mp = E.plain(it.a[0]);
    if (/,/.test(mp) || !/\.$/.test(mp)) continue;
    const verbs = (it.a[0].match(/\{([^}]*)\}/g) || []).map(x => x.slice(1, -1));
    const t = it.t;
    if (!verbs.length || t.length < 3 || E.fold(t[1]) !== E.fold(verbs[0])) continue;
    const s0 = t[0].split(' ')[0].toLowerCase();
    if (PREP.has(s0) || ADV.has(s0) || s0 === 'bitte') continue;   /* 첫 조각이 주어가 아닌 문항 */
    const subjPron = SUBJP.has(t[0].toLowerCase()), vparts = new Set(verbs.map(E.fold));
    const acc = new Set(it.a.map(a => E.norm(E.plain(a))).concat((it.o || []).map(E.norm)));
    const cands = []; let had = false;
    for (let k = 2; k < t.length; k++) {
      const w = t[k]; if (vparts.has(E.fold(w))) continue;
      const f = w.split(' ')[0].toLowerCase();
      if (!(PREP.has(f) || ADV.has(f)) || (w.split(' ').length === 1 && PREP.has(f))) continue;   /* 전철 · 낱개 전치사는 뺌 */
      had = true;
      const rest = t.filter((_, i) => i !== k && i > 1);
      const mid = !subjPron && rest.length && PRON.has(rest[0].toLowerCase()) ? [rest[0], t[0]].concat(rest.slice(1)) : [t[0]].concat(rest);   /* 명사 주어: 대명사가 주어 앞 */
      const cand = [cap(w), t[1]].concat(mid).join(' ') + '.';
      if (!acc.has(E.norm(cand)) && !skip.has(it.i + '\t' + E.norm(cand))) cands.push(cand);
    }
    if (!had) continue;
    seen++;
    if (cands.length) { hit++; listItem(it); cands.forEach(c => console.log('  ? ' + c)); }
  }
  console.log('\n본 문항 ' + seen + '개 · 읽어 볼 문항 ' + hit + '개');
}
