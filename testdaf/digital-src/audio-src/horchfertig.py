"""Fragliche Stellen in den fertigen Dateien mehrfach mitlesen: python3 horchfertig.py Liste   (Zeilen: Test|Stelle|Sekunde in der Stelle|Soll) – fünf Varianten Parakeet und einmal Whisper"""
import subprocess,sys,json
from mit import *
L=[z.split('|') for z in open(sys.argv[1],encoding='utf-8').read().strip().split('\n')]; X=[]; O=[]
for n,i,s,soll in L:
    Z=json.load(open(f'fertig/zeiten{n}.json')); nm,u,v=next((nm,a,b) for nm,q in Z.items() for j,a,b in q['stellen'] if j==i); a=max(0,u+float(s)-1.9); b=min(v+.1,u+float(s)+2.3); f=f'fertig/{n}/{nm}.mp3'; x=lies(f)[int(a*SR):int(b*SR)]; O.append((f,a,b))
    X+=[np.concatenate([still(.4),y,still(.4)]) for y in (x,ff(x,'atempo=0.85'),ff(x,'atempo=0.7'),ff(x,'asetrate=46500,aresample=44100'),ff(x,'highpass=f=200,lowpass=f=6000,atempo=0.9'))]
W=woerter_viele(X)
for q,((n,i,s,soll),(f,a,b)) in enumerate(zip(L,O)):
    print(f'== {i} {f} {a:.1f}–{b:.1f} soll: {soll}')
    for w in dict.fromkeys(' '.join(z[0] for z in w) for w in W[5*q:5*q+5]): print('   ',w)
    print('   W',subprocess.run([sys.executable,'zweit.py',f,str(a),str(b)],capture_output=True,text=True).stdout.strip().split(': ',1)[-1],flush=True)
