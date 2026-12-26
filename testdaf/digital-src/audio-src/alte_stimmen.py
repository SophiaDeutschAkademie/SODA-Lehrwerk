"""Stimmabdrücke der Rollen in den schon geöffneten Modelltests (aus den veröffentlichten MP3) und Vergleich mit den Kandidaten aus vorhoeren.json"""
import json,os,subprocess,tempfile,numpy as np
from hoer import lies,SR
R=os.environ.get('TESTDAF','/home/claude/soda-lehrwerk/testdaf')+'/'; D=tempfile.mkdtemp(); P=[]; N=[]
def wav(x):
    f=f'{D}/{len(P)}.wav'; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','16000','-c:a','pcm_s16le',f],input=x.astype(np.float32).tobytes(),check=True); P.append(f)
for n in sorted(int(a) for a in os.listdir(R+'audio')):
    d=json.load(open(R+f'digital-src/data/mt{n}.json',encoding='utf-8'))
    for t in d['hoeren']:
        x=lies(R+f"audio/{n}/{t['audio']}.mp3"); W={}
        for s in t['transkript']: W.setdefault(s['name'],[]).append(x[int(s['start']*SR):int(s['end']*SR)])
        for k,L in W.items(): wav(np.concatenate(L)[:30*SR]); N.append(f"{n} {t['id']} {k}")
    for t in d['sprechen']:
        if t.get('beitrag_audio'): wav(lies(R+f"audio/{n}/{t['beitrag_audio']}.mp3")[:30*SR]); N.append(f"{n} {t['id']} Beitrag")
wav(lies(R+'audio/3/N-H3.mp3')[:30*SR]); N.append('Ansage')
r=subprocess.run([os.environ['STIMMAB'],os.environ['STIMMAB_MODELL']],input='\n'.join(P)+'\n',capture_output=True,text=True).stdout.strip().split('\n'); L=[z for z in r if len(z)>200]; assert len(L)==len(N)
E=np.array([[float(v) for v in z.split()] for z in L]); E/=np.linalg.norm(E,axis=1,keepdims=True); json.dump(dict(namen=N,ab=E.round(4).tolist()),open('alt_ab.json','w'))
Q=json.load(open('vorhoeren.json')); K=list(Q); C=np.array([Q[k]['ab'] for k in K]); S=C@E.T
print('Kandidaten, die einer alten Rolle ähnlich sind (ab 0,5):')
for i,k in enumerate(K):
    j=int(np.argmax(S[i]))
    if S[i,j]>=.5: print(f"  {S[i,j]:.2f} {Q[k]['name'][:40]} – {N[j]}")
G=C@C.T; print('ähnliche Kandidaten untereinander (ab 0,6):')
for i in range(len(K)):
    for j in range(i+1,len(K)):
        if G[i,j]>=.6: print(f"  {G[i,j]:.2f} {Q[K[i]]['name'][:38]} – {Q[K[j]]['name'][:38]}")
