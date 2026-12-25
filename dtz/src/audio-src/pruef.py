"""Endprüfung der fertigen MP3s: python3 pruef.py 3 4 5  – Wortlaut (Erkenner gegen Skript, Reihenfolge), Lautheit je Stelle, Spitzen, Pausen, Format."""
import json,os,re,subprocess,sys
import numpy as np
from hoer import SR,lies,lufs,norm,diff
from lautheit import lufs as laut
from mit import woerter_viele
S=json.load(open('segmente.json',encoding='utf-8')); TEXT={}
for s in S:
    for i,p in zip(s['teile'],s['t'].split('\n\n')): TEXT[i]=re.sub(r'\[.*?\]\s*','',p).strip()
for N in [a for a in sys.argv[1:] if a in '12345']:
    Z=json.load(open(f'zeiten/{N}.json')); gesehen=[]
    for t in '1234':
        f=f"../audio{'' if N=='1' else N}/out/DTZ Modelltest {N} Hören Aufgabe {t}.mp3"; x=lies(f); pr=subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name,bit_rate,sample_rate,channels:format=bit_rate,duration','-of','csv=p=0',f],capture_output=True,text=True).stdout.split()
        L=Z[t]; V=[(i,a,b) for _,_,_,st in L for i,a,b in st]; X=[x[max(0,int((a-0.12)*SR)):int((b+0.2)*SR)] for _,a,b in V]; W=woerter_viele(X); LU=[laut(x[int(a*SR):int(b*SR)]) for _,a,b in V]; i_,sp,_=lufs(x)
        print(f'== {os.path.basename(f)} · {pr} · {len(V)} Stellen · Lautheit {min(LU):.2f} bis {max(LU):.2f} LUFS · Spitze {sp} dBTP')
        for (i,a,b),w in zip(V,W):
            D=diff(TEXT[i],' '.join(q[0] for q in w)); gesehen.append(i)
            if D: print(f'   {i:12s}{a:7.1f}s',D)
        # Stille zwischen den Bausteinen wirklich still?
        n=[]
        for (nm,a,b,_) in L:
            if nm=='st' and b-a>0.5:
                y=x[int((a+0.12)*SR):int((b-0.05)*SR)]; n.append(20*np.log10(np.sqrt((y**2).mean())+1e-9))
        print('   Stille zwischen den Bausteinen höchstens',round(max(n),1),'dBFS; Pausen (s):',' '.join(f'{b-a:.1f}' for nm,a,b,_ in L if nm=='st'))
    soll=[i for i in TEXT if i.startswith(N+'_')]; print('   fehlt:',[i for i in soll if i not in gesehen],'· doppelt:',[i for i in soll if gesehen.count(i)>1])
