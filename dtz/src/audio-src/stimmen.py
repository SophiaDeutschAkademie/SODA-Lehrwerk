"""Wie ähnlich klingen die Stimmen? Vergleich aller Aufnahmen (WeSpeaker-Vektoren, Kosinus). Gleiche Person meist > 0,6, verschiedene Personen meist < 0,4."""
import json,subprocess,tempfile,os,numpy as np
from hoer import lies,SR
S=json.load(open('segmente.json')); K=[s['id'] for s in S if s['id'][0]!='A']; d=tempfile.mkdtemp(); P=[]
def wav(x,f): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ar','16000','-c:a','pcm_s16le',f],input=x.astype(np.float32).tobytes(),check=True)
for k in K:
    x=lies(f'sauber/{k}.wav'); wav(x,f'{d}/{len(P)}.wav'); P.append(k)
r=subprocess.run([os.environ['STIMME_PROG'],os.environ['STIMME_MODELL']],input='\n'.join(f'{d}/{i}.wav' for i in range(len(P)))+'\n',capture_output=True,text=True).stdout.strip().split('\n')
E=np.array([[float(v) for v in z.split()] for z in r]); E/=np.linalg.norm(E,axis=1,keepdims=True); C=E@E.T; np.save('stimmen.npy',E); json.dump(P,open('stimmen_ids.json','w'))
L=[(C[i,j],P[i],P[j]) for i in range(len(P)) for j in range(i+1,len(P))]; L.sort(reverse=True)
print('ähnlichste Paare insgesamt:'); [print(f'  {c:.2f} {a} – {b}') for c,a,b in L[:14]]
print('ähnlichste im selben Test:'); [print(f'  {c:.2f} {a} – {b}') for c,a,b in [l for l in L if l[1][0]==l[2][0]][:14]]
G=[json.load(open(f'zeiten/{n}.json')) for n in range(1,6) if os.path.exists(f'zeiten/{n}.json')]; T={i:s['id'] for s in S for i in s['teile']}
print('innerhalb der Gespräche:')
for z in G:
    for nm,_,_,st in z['3']:
        q=sorted({T[i] for i,_,_ in st}); 
        if len(q)==2: print(f'  {C[P.index(q[0]),P.index(q[1])]:.2f} {nm}: {q[0]} – {q[1]}')
