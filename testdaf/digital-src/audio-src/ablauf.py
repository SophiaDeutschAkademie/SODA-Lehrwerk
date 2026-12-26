"""Durchlauf Hören oder Sprechen im Prüfungsbildschirm im Zeitraffer: python3 ablauf.py N hoeren|sprechen [Faktor] -> Ablaufprotokoll und Bilder

Vorher im Ordner des Repositoriums `python3 -m http.server 8765` starten. Alles außerhalb von localhost wird geblockt, es geht also keine Abgabe hinaus."""
import asyncio, json, os, sys, time
from playwright.async_api import async_playwright
N, MOD = sys.argv[1], sys.argv[2]; K = float(sys.argv[3]) if len(sys.argv) > 3 else 16; BASE = os.environ.get('BASE', 'http://localhost:8765'); SH = os.environ.get('SHOTS', 'bilder'); os.makedirs(SH, exist_ok=True)
INIT = """(()=>{const K=%s,real=performance.now.bind(performance),t0=real();performance.now=()=>t0+(real()-t0)*K;window.__log=[];window.__t0=real();
const L=(a,b)=>window.__log.push([+((real()-window.__t0)/1000).toFixed(2),a,b||'']);window.__L=L;
const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.playbackRate=K;this.defaultPlaybackRate=K;if(!this.__w){this.__w=1;this.addEventListener('ended',()=>L('ende',this.src.split('/').slice(-2).join('/')+' '+this.currentTime.toFixed(2)));this.addEventListener('error',()=>L('FEHLER',this.src));}L('ton',this.src.split('/').slice(-2).join('/'));return P.call(this)};
const A=window.AudioContext||window.webkitAudioContext;if(A){const O=A.prototype.createOscillator;A.prototype.createOscillator=function(){L('SIGNALTON');return O.call(this)}}
if(window.MediaRecorder){const S=MediaRecorder.prototype.start;MediaRecorder.prototype.start=function(x){L('aufnahme an');return S.call(this,x)};const Z=MediaRecorder.prototype.stop;MediaRecorder.prototype.stop=function(){L('aufnahme aus');return Z.call(this)}}
let last='';setInterval(()=>{const e=document.querySelector('#ast')||document.querySelector('.ast');const s=e?e.textContent.replace(/\\d+:\\d\\d/g,'#'):'';if(s!==last){last=s;if(s)L('anzeige',s)}const tb=document.querySelector('.tab[aria-selected="true"]');const q=tb?tb.textContent:'';if(q!==window.__tab){window.__tab=q;if(q)L('== Aufgabe',q)}},15);
})();""" % K
NET = []
STATE = """()=>{const tab=document.querySelector('.tab[aria-selected="true"]');return{task:tab?tab.textContent.replace(/\\D+/g,''):'',res:!!document.querySelector('#dl')&&!document.querySelector('#exam')}}"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required', '--mute-audio'])
        ctx = await b.new_context(viewport={'width': 1366, 'height': 900}, permissions=['microphone']); await ctx.add_init_script(INIT)

        async def route(r):
            u = r.request.url
            if u.startswith((BASE, 'data:', 'blob:')): await r.continue_()
            else: NET.append(u); await r.abort()
        await ctx.route('**/*', route); pg = await ctx.new_page(); E = []; pg.on('pageerror', lambda e: E.append(str(e))); pg.on('console', lambda m: E.append(m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
        await pg.goto(f'{BASE}/testdaf/digital.html#{N}-{MOD}'); await pg.wait_for_timeout(900); await pg.screenshot(path=f'{SH}/{N} {MOD} start.png', full_page=True)
        await pg.fill('#nm', 'Testlauf'); await pg.click('#go'); t0 = time.time(); seen = None
        while time.time() - t0 < 560:
            await pg.wait_for_timeout(120); st = await pg.evaluate(STATE)
            if st['res']: break
            if st['task'] and st['task'] != seen: seen = st['task']; await pg.wait_for_timeout(300); await pg.screenshot(path=f'{SH}/{N} {MOD} A{seen}.png')
        await pg.wait_for_timeout(400); await pg.screenshot(path=f'{SH}/{N} {MOD} ergebnis.png', full_page=True)
        L = await pg.evaluate('()=>window.__log'); json.dump(L, open(f'{SH}/{N} {MOD}.json', 'w'), ensure_ascii=False)
        for i, (t, a, x) in enumerate(L): print(f'{t * K:8.1f} s  +{(t - (L[i - 1][0] if i else 0)) * K:6.1f}  {a:14s} {x}')
        print('Fehler:', E or 'keine', '| außerhalb von localhost angefragt (geblockt):', sorted(set(u.split('?')[0] for u in NET)) or 'nichts'); await b.close()
asyncio.run(main())
