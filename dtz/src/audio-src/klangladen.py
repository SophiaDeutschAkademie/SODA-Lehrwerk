"""Geräusche laden: python3 klangladen.py status.txt …  ->  klang/<Name>.mp3; klang.json bekommt gen, dauer, cr."""
import json,os,re,subprocess,sys
K=json.load(open('klang.json',encoding='utf-8')); nm=lambda t: re.sub(r'\s+',' ',t).strip()
for f in sys.argv[1:]:
    d=json.load(open(f,encoding='utf-8')); M={m['generation_id']:m for m in d.get('media',[])}; LK={l['generation_id']:l['download_url'] for l in d.get('generation_links',[])}
    for g in d['generations']:
        if g.get('model_id')!='eleven_text_to_sound_v3': continue
        q=re.sub(r'(…|\.\.\.)$','',nm(g['prompt'])); c=[n for n,k in K.items() if nm(k['text']).startswith(q)]
        if len(c)!=1: print('nicht zugeordnet',q[:80],c); continue
        n=c[0]; k=K[n]
        if g['status']!='completed': print('noch',g['status'],n,(g.get('error_message') or '')[:60]); continue
        if k.get('gen')==g['id'] and os.path.exists(f'klang/{n}.mp3'): continue
        m=M.get(g['id'],{}); u=m.get('master_url') or g.get('content_url') or m.get('url') or LK.get(g['id'])
        subprocess.run(['curl','-sSf','-m','120','-o',f'klang/{n}.mp3',u],check=True); k.update(gen=g['id'],dauer=g.get('duration_secs'),cr=g['price']['credits']); print('geladen',n,round(g.get('duration_secs') or 0,1),k['cr'])
json.dump(K,open('klang.json','w',encoding='utf-8'),ensure_ascii=False,indent=0); print('Geräusche',sum('gen' in k for k in K.values()),'von',len(K),'· Credits',round(sum(k.get('cr',0) for k in K.values()),1),'· fehlt',[n for n,k in K.items() if 'gen' not in k])
