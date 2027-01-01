#!/usr/bin/env python3
"""눈치코치가 쓰는 자료를 만듭니다: assets/coach/data.js(훈련 목록), assets/coach/gloss/<레벨>.js(독해 지문의 단어 뜻).
훈련에 글이나 챕터를 더하거나 고친 뒤에 실행합니다:  pip install simplemma && python3 tools/coach/build.py
단어 뜻은 그 글의 단어장(lesetraining/data)을 먼저 쓰고, 없으면 tools/coach/woerter.txt, 그다음 Vokalab(vokalab/data/words.js)에서 찾습니다. AI 는 쓰지 않습니다."""
import json, re, subprocess, pathlib
import simplemma
R = pathlib.Path(__file__).resolve().parents[2]
LV = ['A1', 'A2', 'B1', 'B2', 'C1']
JS = r"""
const fs=require('fs'),vm=require('vm'),c={};c.window=c;vm.createContext(c);const run=f=>vm.runInContext(fs.readFileSync(f,'utf8'),c);
const LV=['A1','A2','B1','B2','C1'];LV.forEach(l=>{run('lesetraining/data/'+l.toLowerCase()+'.js');run('sprechtraining/data/'+l.toLowerCase()+'.js')});
run('schreibtraining/data/chapters.js');run('vokalab/data/words.js');
const S=c.SCHREIB_DATA,sc={};(Array.isArray(S)?S:Object.values(S).flat()).forEach(x=>{if(x&&x.level)(sc[x.level]=sc[x.level]||[]).push([x.no,x.titleKo,x.time||30,x.words||null])});
const d=vm.createContext({window:{}});vm.runInContext(fs.readFileSync('formentrainer/assets/data.js','utf8'),d);
const E=require(process.cwd()+'/formentrainer/assets/engine.js').init(d.window.FTD);
console.log(JSON.stringify({lese:c.LESE_DATA,schreib:sc,sprech:Object.fromEntries(LV.map(l=>[l,c.DIALOG_DATA[l].map(x=>[x.no,x.titleKo])])),formen:E.DRILLS.map(x=>[x.id,x.lv,x.ko]),voka:c.VOKA_DATA}));
"""
X = json.loads(subprocess.run(['node', '-e', JS], cwd=R, capture_output=True, text=True, check=True).stdout)

def secs():
    t = (R / 'hoertraining/index.html').read_text('utf8'); out = {}
    ko = {m[1]: json.loads('"' + m[2] + '"') for m in re.finditer(r'"sec":"([ABC]\d_\d+)"[^{}]*?"topicKo":"((?:[^"\\]|\\.)*)"', t)}   # 우리말 제목
    for m in re.finditer(r'\{"id":"([ABC]\d)_(\d+)","label":"[^"]*","color":"[^"]*","description":"((?:[^"\\]|\\.)*)","meta":"((?:[^"\\]|\\.)*)"', t):
        k = re.search(r'(?:(\d+)분)?\s*(?:(\d+)초)?$', m[4]); s = int(k[1] or 0) * 60 + int(k[2] or 0)
        out.setdefault(m[1], []).append([int(m[2]), ko.get(m[1] + '_' + m[2]) or json.loads('"' + m[3] + '"'), s])
    return out

D = {'lese': {l: [[x['no'], x['titleKo'], x['words']] for x in X['lese'][l]] for l in LV}, 'hoer': secs(), 'schreib': X['schreib'], 'sprech': X['sprech'], 'formen': X['formen']}
(R / 'assets/coach/data.js').write_text('/* tools/coach/build.py 가 만든 파일. 직접 고치지 마세요 */\nwindow.SodaCoachData=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n', 'utf8')
print({k: {l: len(v) for l, v in D[k].items()} if isinstance(D[k], dict) else len(D[k]) for k in D})

def head(de):   # 'die Schließung, -en' → schließung, 'sich einigen auf + 4격' → ''
    p = re.sub(r'\(.*?\)', '', re.sub(r'^(der|die|das|sich|der/die|ein|eine)\s+', '', de)).split(',')[0].strip().replace('|', '')
    return p if p and ' ' not in p else ''
def up(w): return w[:1].upper() + w[1:]
def lem(w, kind):   # 찾아볼 꼴을 차례로. kind: 0 소문자, 1 문장 첫머리의 대문자, 2 명사, 3 명사로 쓴 동사(beim Kochen)
    lo = [w.lower(), simplemma.lemmatize(w.lower(), lang='de').lower(), simplemma.lemmatize(w, lang='de').lower()]
    if not kind: return lo
    if kind == 1: return [lo[0], w] + lo[1:] + [up(simplemma.lemmatize(w, lang='de'))]
    no = [w, up(simplemma.lemmatize(w, lang='de'))]; verb = lo[0] in V and w.endswith('n')
    if kind == 3 and verb: return [w] + lo + no
    for e in ('es', 'en', 'n', 'e', 's'):   # 복수와 격의 어미. 동사와 꼴이 같으면 복수형이 맞을 때만
        x = w[:-len(e)]
        if w.endswith(e) and len(x) > 2: no += [y for y in (x, re.sub('([äöü])([^äöü]*)$', lambda m: {'ä': 'a', 'ö': 'o', 'ü': 'u'}[m[1]] + m[2], x)) if not verb or y in V and (kind == 4 or re.search(', -' + e + r'\b', V[y][0]))]
    return no + lo
def kind(w, text):
    if not w[0].isupper(): return 0
    before = re.findall(r'([\wäöüß]+[,;]?) ' + re.escape(w) + r'(?![\wäöüß-])', text)
    if not before: return 1
    if any(re.fullmatch('beim|zum|vom|das|fürs|ums|durchs', b) for b in before): return 3
    return 4 if any(re.search('(en|mit|aus|zwei|drei|vier)$', b) for b in before) else 2
V = {}
for L in X['voka']['levels']:
    for w in L.get('words') or L.get('w') or []:
        for part in re.split(r'\s*/\s*', w['de']):
            h = head(part)
            if h: V.setdefault(h, [w['de'], re.split(r'\s*·\s*\[', w['ko'])[0].strip()])
O, OT, cur = {}, {}, None
for l in (R / 'tools/coach/woerter.txt').read_text('utf8').splitlines():
    if l[:1] == '[': cur = OT.setdefault(l.strip('[] '), {})
    elif l and l[0] != '#':
        k, v = l.split('=', 1)
        for x in k.split(','): (O if cur is None else cur)[x] = v.split(':')
W = re.compile(r"[A-Za-zÄÖÜäöüßé]+(?:-[A-Za-zÄÖÜäöüß]+)*")
for l in LV:
    G, T, n, miss = {}, {}, 0, {}
    for x in X['lese'][l]:
        own = {head(v['de']): [v['de'], v['ko']] for v in x['vocab'] if head(v['de'])}; t = {}; all_ = ' \n'.join([p['de'] for p in x['paragraphs']] + [q['q'] for q in x['questions']])
        for w in dict.fromkeys(W.findall(all_)):
            n += 1; k0 = kind(w, all_); c = lem(w, k0); o = OT.get(f"{l} {x['no']}", {}).get(w) or next((own[k] for k in c if k in own), None)
            if o: t[w] = o; continue
            g = O.get(w) or (O.get(w.lower()) if k0 < 2 else None) or next((V[k] for k in c if k in V), None)
            if g: G[w] = g
            else: miss[w] = miss.get(w, 0) + 1
        T[x['no']] = t
    # 같은 뜻을 여러 꼴이 함께 쓰므로 뜻 목록(M)과 번호로 적는다
    M, ix = [], {}
    def no(g):
        k = json.dumps(g, ensure_ascii=False)
        if k not in ix: ix[k] = len(M); M.append(g)
        return ix[k]
    o = {'G': {w: no(g) for w, g in sorted(G.items())}, 'T': {k: {w: no(g) for w, g in v.items()} for k, v in T.items()}}
    o['M'] = M; f = R / f'assets/coach/gloss/{l.lower()}.js'
    f.write_text('/* tools/coach/build.py 가 만든 파일. 직접 고치지 마세요 */\nwindow.SodaCoachGloss=' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + ';\n', 'utf8')
    print(l, '단어', n, '없음', sum(miss.values()), f'{100 - 100 * sum(miss.values()) / n:.1f}%', f.stat().st_size // 1024, 'KB', list(miss)[:25])
