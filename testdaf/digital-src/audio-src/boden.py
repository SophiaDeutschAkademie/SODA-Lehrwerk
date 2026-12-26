"""Grundrauschen je Aufnahme: Pegel in den Pausen gegen die Sprache (dB), nach Hochpass 70 Hz, und in welchem Bereich es liegt"""
import json,numpy as np
from hoer import *
S=segmente(); M=json.load(open('messung.json'))
for k in S:
    x=ff(lies(f'roh/{k}.mp3'),'highpass=f=70:p=2'); q=M[k]; P=[(c,d) for _,c,d in q['satz']]+[(q['bis'][j],q['von'][j+1]) for j in range(len(q['von'])-1)]; P=[(c+.05,d-.05) for c,d in P if d-c>.22]
    e,_=rahmen(x,10); sp=20*np.log10(np.sqrt((x[np.abs(x)>1e-4]**2).mean())+1e-9)
    if not P: print(f'{k:22s} keine Pause; leiseste 3 % {np.percentile(e,3)-sp:.0f}'); continue
    y=np.concatenate([x[int(c*SR):int(d*SR)] for c,d in P]); r=20*np.log10(np.sqrt((y**2).mean())+1e-9); R=sorted(20*np.log10(np.sqrt((x[int(c*SR):int(d*SR)]**2).mean())+1e-9)-sp for c,d in P)
    f=np.abs(np.fft.rfft(y))**2; fr=np.fft.rfftfreq(len(y),1/SR); B=[(70,300),(300,1000),(1000,4000),(4000,12000)]; b=[10*np.log10(f[(fr>=u)&(fr<v)].sum()/f.sum()+1e-9) for u,v in B]
    print(f"{k:22s} Pausen {len(P):3d}: im Mittel {r-sp:5.0f} dB, Mitte {np.median(R):5.0f}, lauteste {R[-1]:5.0f} | Bereiche {' '.join(f'{v:5.0f}' for v in b)}")
