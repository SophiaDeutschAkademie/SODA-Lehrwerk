/* 문항을 많이 만들어 JSON으로 내보냅니다(검사용). tools/verify.py가 읽어 따로 채점합니다.
   사용: node tools/dump.js [칸마다 문항 수] [씨앗] > /tmp/ft-items.json
   연습마다: 범위를 모두 켠 상태에서 낼 수 있는 칸을 모두 찾고, 칸마다 문항을 만들고(가중치로 그 칸만), 범위를 기본으로 둔 문항도 더합니다. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.join(__dirname, '..');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(APP, 'assets', 'data.js'), 'utf8'), ctx);
const E = require(path.join(APP, 'assets', 'engine.js')).init(ctx.window.FTD);
const PER = +(process.argv[2] || 40), seed = +(process.argv[3] || 7);
const ALL = { cases: ['N', 'A', 'D', 'G'], hint: true };
const out = { drills: {}, cells: {} };
for (const d of E.DRILLS) {
  const R = E.rng(seed * 7919 + d.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7));
  const cells = E.cells(d.id, ALL);
  out.cells[d.id] = cells.map(c => [c, E.cellKo(d.id, c)]);
  const items = [];
  const put = (it, how) => {
    if (!it) { items.push({ none: how }); return; }
    /* 엔진의 답 확인(check)도 함께 시험: 정답 · 다른 정답 · 대소문자와 ae/oe/ue/ss · 느낌표는 맞고, 다른 보기 · 다른 인칭의 형태는 틀림 */
    const tr = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
    const chk = { ans: E.check(it, it.ans).ok, alts: true, loose: true, wrongOK: [] };
    if (it.input === 'text') {
      chk.alts = it.alts.every(a => E.check(it, a).ok);
      chk.loose = E.check(it, '  ' + tr(it.ans).toUpperCase() + ' ! ').ok;
      const rows = (it.para && it.para.rows) || [];
      rows.forEach(r => {
        const f = String(r[1]).replace(/!$/, '');
        const cands = [f];
        if (it.drill === 'perf') cands.length = 0;
        cands.forEach(c => { if (!it.alts.some(a => E.norm(a) === E.norm(c)) && E.check(it, c).ok) chk.wrongOK.push(c); });
      });
      if (E.check(it, '').ok) chk.wrongOK.push('(빈칸)');
    } else {
      it.pad.forEach(p => { if (p !== it.ans && E.check(it, p).ok) chk.wrongOK.push(p); });
      if (E.check(it, it.ans.toUpperCase()).ok && it.ans.toUpperCase() !== it.ans) chk.wrongOK.push('(대문자)');
    }
    items.push({ chk,
      how, text: it.full[0][1], parts: it.parts, fills: it.fills, ans: it.ans, alts: it.alts || null, pad: it.pad || null,
      input: it.input, cell: it.cell, meta: it.meta, cue: it.cue || '', cueKo: it.cueKo || '', cueTag: it.cueTag || '',
      who: it.who || '', tense: it.tense || '', form: it.form || '', full: it.full, why: it.why, table: it.table || null, para: it.para || null
    });
  };
  for (const c of cells) {
    const w = {}; w[c] = 1;
    for (let i = 0; i < PER; i++) put(E.gen(d.id, Object.assign({}, ALL, { weights: w }), R, null), 'cell:' + c);
  }
  for (let i = 0; i < PER * 4; i++) put(E.gen(d.id, { hint: false }, R, null), 'default');
  out.drills[d.id] = items;
}
process.stdout.write(JSON.stringify(out));
