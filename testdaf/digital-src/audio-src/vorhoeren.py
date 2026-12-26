"""Hörproben der Stimmenbibliothek laden und messen (kostenlos): Stimmhöhe, Spannweite, Tempo, Ruhe, Bandbreite, Wortlaut, Stimmabdruck

stimmen_alle.json: {voice_id: {name, preview_url, …}} aus creative_list_voices; kandidaten.txt: eine voice_id je Zeile -> vorhoeren.json"""
import json,os,re,subprocess,sys,concurrent.futures as cf
import numpy as np
from mit import *
V=json.load(open('stimmen_alle.json')); K=[z.strip() for z in open('kandidaten.txt') if z.strip() and z[0]!='#']; K=list(dict.fromkeys(K)); fehlt=[k for k in K if k not in V]; print('nicht in der Liste:',fehlt); K=[k for k in K if k in V]
os.makedirs('vor',exist_ok=True); F='vorhoeren.json'; Q=json.load(open(F)) if os.path.exists(F) else {}
def lade(k):
    f=f'vor/{k}.mp3'
    if os.path.exists(f) and os.path.getsize(f)>3000: return k,'da'
    u=V[k].get('preview_url') or ''
    if not u.startswith('https://storage.googleapis.com/'): return k,'andere Adresse'
    r=subprocess.run(['curl','-sSf','-m','60','-o',f,u],capture_output=True,text=True); return k,'ok' if r.returncode==0 else r.stderr.strip()[-80:]
with cf.ThreadPoolExecutor(8) as p:
    for k,s in p.map(lade,K):
        if s not in ('ok','da'): print(V[k]['name'][:40],k,s)
from messen import grundton
N=[k for k in K if k not in Q and os.path.exists(f'vor/{k}.mp3')]; X=[lies(f'vor/{k}.mp3')[:int(40*SR)] for k in N]; W=woerter_viele(X)
D=tempfile.mkdtemp(); P=[]
for k in N: w=f'{D}/{len(P)}.wav'; subprocess.run(['ffmpeg','-v','error','-y','-t','30','-i',f'vor/{k}.mp3','-ac','1','-ar','16000','-c:a','pcm_s16le',w],check=True); P.append(w)
r=subprocess.run([os.environ['STIMMAB'],os.environ['STIMMAB_MODELL']],input='\n'.join(P)+'\n',capture_output=True,text=True).stdout.strip().split('\n'); L=[z for z in r if len(z)>200]; assert len(L)==len(N),(len(L),len(N))
for k,x,w,z in zip(N,X,W,L):
    e,_=rahmen(x,10); t=' '.join(q[0] for q in w); d=(w[-1][2]-w[0][1]) if w else 1; f=grundton(x); y=x[:SR*30]; sp=np.abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/SR); c=np.cumsum(sp[fr>3000]); hb=float(fr[fr>3000][np.searchsorted(c,0.98*c[-1])]) if len(c) else 0
    v=np.array([float(q) for q in z.split()]); Q[k]=dict(name=V[k]['name'],f0=f,tempo=round(silben(t)/max(d,1)*60),ruhe=round(float(np.percentile(e,3)-np.percentile(e,95))),dauer=round(len(x)/SR,1),hoch=round(hb),text=t[:400],ab=[round(float(q),4) for q in v/np.linalg.norm(v)])
json.dump(Q,open(F,'w'),ensure_ascii=False); print(len(Q),'gemessen')
