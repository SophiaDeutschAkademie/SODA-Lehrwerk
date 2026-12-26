"""Fragliche Stellen mehrfach mitlesen: fünf Varianten Parakeet und einmal Whisper"""
import subprocess,sys,json
from mit import *
L=[tuple(z.split('|')) for z in open(sys.argv[1],encoding='utf-8').read().strip().split('\n')]
X=[]
for f,a,b,soll in L:
    x=lies(f'roh/{f}.mp3')[int(float(a)*SR):int(float(b)*SR)]
    X+=[np.concatenate([still(.4),v,still(.4)]) for v in (x,ff(x,'atempo=0.85'),ff(x,'atempo=0.7'),ff(x,'asetrate=46500,aresample=44100'),ff(x,'highpass=f=200,lowpass=f=6000,atempo=0.9'))]
W=woerter_viele(X)
for i,(f,a,b,soll) in enumerate(L):
    print(f'== {f} {a}–{b} soll: {soll}'); 
    for w in dict.fromkeys(' '.join(q[0] for q in w) for w in W[5*i:5*i+5]): print('   ',w)
    print('   W',subprocess.run([sys.executable,'zweit.py',f'roh/{f}.mp3',a,b],capture_output=True,text=True).stdout.strip().split(': ',1)[-1],flush=True)
