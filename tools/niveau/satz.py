# -*- coding: utf-8 -*-
"""satz.py – regelbasierte Satzanalyse für deutsche Prüfungstexte.
Je Satz: Wörter, Haupt-/Nebensätze, Infinitivgruppen, Einbettung, Klammerspannen, Vorfeld, Nomen, finite Verben,
Attribute, erweiterte Partizipialattribute, Genitive, Passiv, Konjunktiv I/II, lange Wörter."""
import re,json,lzma,os
_D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'daten','')
LX=json.loads(lzma.open(_D+'formen.json.xz').read().decode('utf-8')); LX['ADJ']=set(LX['ADJ'])
INF,FIN,P2,P1,ZU=(LX[k] for k in('INF','FIN','P2','P1','ZU')); ADJ=LX['ADJ']
# Satzende: Abkürzungen, Datum und Zahlen vor dem Trennen schützen
ABBR=r"\b(z\.\s?B|d\.\s?h|u\.\s?a|o\.\s?ä|s\.\s?o|u\.\s?U|z|bzw|ca|evtl|ggf|Dr|Prof|Nr|Str|usw|etc|inkl|vgl|bspw|Tel|St|Mio|Mrd|Jh|Hr|Fr|Abb|Kap|ff|v\.\s?a|ehem|max|min|Std|Min|sog|zzgl|zB)\."
MON="Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Jahrhunderts?|Jahrtausends?|Lebensjahr|Stock|Platz|Klasse|Semester|Auflage|Mal"
def protect(t):
    t=re.sub(ABBR,lambda m:m.group(0).replace(".","·"),t)
    t=re.sub(r"(\d)\.(?=\s+(?:"+MON+r"|[a-zäöüß]))",r"\1·",t)
    t=re.sub(r"(\d)\.(\d)",r"\1·\2",t)
    return re.sub(r"\b([A-ZÄÖÜ])\.(?=\s)",r"\1·",t)
W=re.compile(r"[’'`´]?[A-Za-zÄÖÜäöüßéèáàóç]+(?:[-’'`´][A-Za-zÄÖÜäöüßéèáàóç]+)*[’'`´]?|\d+(?:[·:,.]\d+)*|[,;:–—()/!?.…]|-(?=\s)")
S=lambda s:set(s.split())
DET=S("der die das dem den des ein eine einen einem einer eines kein keine keinen keinem keiner keines mein meine meinen meinem meiner meines dein deine deinen deinem deiner deines sein seine seinen seinem seiner seines ihr ihre ihren ihrem ihrer ihres unser unsere unseren unserem unserer unseres unsre euer eure euren eurem eurer eures dieser diese dieses diesen diesem jener jene jenes jenen jenem jeder jede jedes jeden jedem mancher manche manches manchen manchem solche solcher solches solchen solchem welche welcher welches welchen welchem alle allen aller allem alles beide beiden beider viele vielen vieler einige einigen einiger mehrere mehreren mehrerer wenige wenigen weniger derselbe dieselbe dasselbe denselben demselben derselben desselben sämtliche sämtlichen etliche etlichen zahlreiche zahlreichen")
ARTGEN=S("des der eines einer meiner meines deiner deines seiner seines ihrer ihres unserer unseres eurer eures dieser dieses jener jenes jeder jedes aller vieler einiger mehrerer beider solcher mancher zweier dreier derselben desselben sämtlicher zahlreicher")
PREP=S("in im ins an am ans auf aufs aus bei beim mit nach von vom zu zum zur für fürs über übers unter hinter vor neben zwischen durch durchs gegen ohne um seit bis während wegen trotz ab außer statt anstatt innerhalb außerhalb mithilfe anhand aufgrund infolge laut dank gemäß entgegen gegenüber entlang samt binnen hinsichtlich bezüglich angesichts anlässlich zugunsten mittels per pro oberhalb unterhalb jenseits diesseits einschließlich inklusive je anstelle seitens zufolge ums hinterm vorm unterm überm hinters")
PGEN=S("während wegen trotz innerhalb außerhalb mithilfe anhand aufgrund infolge hinsichtlich bezüglich angesichts anlässlich zugunsten mittels oberhalb unterhalb jenseits diesseits anstelle seitens statt anstatt einschließlich")
KOORD=S("und oder aber sondern denn doch sowie sowohl beziehungsweise bzw jedoch entweder weder noch also nämlich ja nein nee na ach oh ah hm naja tja okay ok gut klar genau richtig stimmt danke bitte")
FOKUS=S("auch nur erst schon selbst besonders sogar allein immer außer kurz lange noch gerade insbesondere vor allem je kaum gleich genau eben etwa zumindest vielleicht zum beispiel und oder aber sondern denn sowie doch jedoch nämlich also nicht mal egal ganz")
SUBSI=S("dass daß weil obwohl obgleich obschon wenn falls ob bevor ehe nachdem sobald sofern soweit solange sodass indem wobei wodurch wofür womit worüber worauf woran worin wovon wozu wonach woraus wovor wogegen worum weshalb weswegen wohingegen wenngleich sooft zumal")
SUBAM=S("als da damit während bis seit seitdem wie insofern inwiefern inwieweit soviel nun")
WWORT=S("was wer wen wem wessen wo wohin woher wann warum wieso weshalb welcher welche welches welchen welchem wie wieviel wieviele")
REL=S("der die das dem den deren dessen denen welcher welche welches welchen welchem was wo wer wem wen")
PRAEF=S("ab an auf aus bei ein los mit nach vor weg weiter zu zurück zusammen um her hin heran teil statt fest frei fern wieder vorbei raus rein rum runter hoch nieder bereit heraus hinaus hinein herein hinzu bekannt dar entgegen gegenüber hervor herum heim voran voraus vorüber hinweg hinunter herunter herauf hinauf durch über unter bevor auseinander aufeinander zurecht klar preis tot dabei davon übrig acht her­vor")
AUX=S("sein haben werden"); MOD=S("können müssen dürfen sollen wollen mögen lassen"); HALB=S("gehen bleiben lernen helfen sehen hören kommen bekommen kriegen scheinen brauchen")
NV=S("worden gewesen geworden zufolge zuhause meinen bitte danke sondern liebe lieber lieben liebes sieben dank laut halt statt samt ausgerechnet gezielt dringend überwiegend vorübergehend hervorragend entscheidend überraschend spannend ausgezeichnet zunehmend umgekehrt bestimmt gewohnt irre null trotz während entsprechend anstrengend ausreichend umfassend anschließend abwechselnd wert recht nahe fest offen echt satt seine seinen seiner seinem seines ihre eine meine deine keine unsere eure weite leere dürre süße feste volle schmale verschieden vergangen vergangene vergangenen verwandt bekannt beliebt ledig einzeln einzelne einzelnen eigene eigenen spät müde weise reife trübe öde lahme fremde ferne nähe breite starke schwache kranke gesunde junge alte neue kühle warme heiße kalte lose böse rege träge feige leise dichte zarte graue grüne blaue rote weiße gelbe schwarze braune bunte ganze halbe hohe gute mitten schaden schade wohl fein meist meiste meisten ebne eben kosten")
NV|=S('lange einverstanden teilweise gleichermaßen zuliebe zunutze wachsende einfach einfache einfachen einfacher einfaches einfachem langsam langsame langsamen langsamer langsames süß süßen tolle tollen laute lauten stille stillen weiche weichen feuchte feuchten billige billigen bestimmte bestimmten erfahrene erfahrenen vornehm wild wilde wilden gleichmäßige gleichmäßigen preiswerte preiswerten berechtigte freiwillige freiwilligen erwachsene erwachsenen beliebte beliebten einsame einsamen kompliziert komplizierte komplizierten pensionierte pensionierten trocken trockene ernst wach frisch hell früh eng')
NV-={'lieben','kosten','schaden','feste'}
KON1=S("sei seien könne müsse solle dürfe wolle möge wisse habe werde gebe gehe komme lasse bleibe stehe liege mache brauche führe bringe nehme sehe finde halte entstehe bestehe bedeute verliere gelte handele spiele zeige trage fehle verfüge erhalte bekomme leiste biete reiche helfe schütze steige sinke wachse stelle diene gehöre leide lerne arbeite fühle lese beginne enthalte verbrauche verursache koste funktioniere genüge zähle").difference(set())
KON2=re.compile(r"(hätte|wäre|würde|könnte|müsste|dürfte|käme|gäbe|ginge|ließe|wüsste|bräuchte|fände|täte|stünde|bliebe|hielte|nähme|sähe|läge|fiele|hieße)(n|st|t|est|et)?$")
NICHTK2=S('ließen hießen fielen blieben hielten gingen liefen')
SPRPRON=S("ich du er sie es wir ihr man")
GRUSS=re.compile(r"^(Liebe|Lieber|Hallo|Hi|Sehr geehrte|Guten|Mit freundlichen|Viele|Herzliche|Beste|Schöne|Bis)\b")
class Tok:
    __slots__=('w','l','p','i','k')
    def __init__(s,w,i): s.w=w; s.l=w.lower().strip("’'`´"); s.p=not re.match(r"[’'`´]?[\wÄÖÜäöüß]",w) ; s.i=i; s.k=''
def tok(t): return [Tok(m.group(0),i) for i,m in enumerate(W.finditer(re.sub(r"[„“”‚‘»«\"›‹]","",t)))]
ENDE=re.compile(r'(?<=[.!?…:])[\"“”‘’»«)\]]*\s+(?=[\"„‚»«(\[–-]*\s*[A-ZÄÖÜ0-9])')
def saetze(t):
    out=[]
    for z in t.split('\n'):
        z=z.strip()
        if not z: continue
        out+= [p for p in ENDE.split(protect(z)) if re.search(r'[A-Za-zÄÖÜäöüß]',p)]
    return out
def ist_fin(t,erst=False):
    l=t.l
    if t.p or l in NV or l in DET: return False
    if t.w[0].isupper() and not erst: return False
    if l in FIN: return True
    if re.search(r"[a-zäöü]['’`´]s$",t.w) and l[:-2] in FIN: return True      # geht's
    if l in ('hab','gibts','gehts','wärs','hats','ists'): return True
    return False
def fl(t): return FIN.get(t.l) or FIN.get(t.l[:-2]) or ('haben' if t.l=='hab' else None)
def ist_nomen(t,erst):
    if t.p or not t.w[0].isupper() or t.w[0].isdigit(): return False
    if t.w in('Sie','Ihnen','Ihr','Ihre','Ihren','Ihrem','Ihrer','Ihres','Du','Dir','Dich','Dein','Deine','Euch','Euer','Eure','Ich'): return False
    if erst:
        l=t.l
        if l in DET or l in PREP or l in KOORD or l in SUBSI or l in SUBAM or l in WWORT or l in REL or l in SPRPRON or l in FIN or l in P2 and False: return False
        if l in KLEIN: return False
    return True
# häufige kleingeschriebene Wörter, die am Satzanfang großgeschrieben stehen
KLEIN=set(LX['KLEIN'])
ATTG=set()
def attr(ts,j):
    """ist Token j ein flektiertes Attribut (Adjektiv/Partizip) ?"""
    t=ts[j]; l=t.l
    if t.p or t.w[0].isupper() or l in DET or l in PREP or l in KOORD or l in SUBSI or l in SUBAM or l in SPRPRON or l in WWORT: return False
    if not re.search(r'(e|en|er|es|em)$',l) or len(l)<4: return False
    if l in ADVE: return False
    if id(t) in ATTG: return True
    if l in P1 or (l in P2 and l not in FIN and re.search(r'(t|en)(e|en|er|es|em)$',l)) : return True
    if l in FIN and l not in NV: return False
    return True
ADVE=S("heute gestern gerne gern bitte immer aber oder wieder weiter lieber leider sicher nieder hinter unter über jetzt hier dort eben neben gegen wegen morgen abends oben unten außen innen hinten vorne draußen drinnen selten inzwischen dagegen deswegen deshalb meistens höchstens mindestens wenigstens frühestens spätestens übrigens erstens zweitens drittens zusammen allerdings nirgendwo alle alles andere anderes anderen etwas ihnen uns euch ihm ihn ihrer sehr zwischen eher früher später länger öfter besser mehr weniger lange gerade beinahe solche ehe sogar immerhin einander miteinander voneinander füreinander nebeneinander zueinander aufeinander daheim zuhause nachher vorher bisher seither daher dahinter darunter darüber darunter hinüber herüber manchmal beide dreimal hunderte tausende jemanden jemandem niemanden niemandem keiner keine keines wer welche ungefähr extra super ihre seine meine deine eure unsere trotzdem außerdem zudem indem trotzdessen erneut allen denen deren dessen jenen dieselben derselbe")
def segmente(ts):
    segs=[]; cur=[]; vor=''
    for t in ts:
        if t.p and t.w in ',;:–—()/…-':
            if cur: segs.append([cur,vor,t.w]); cur=[]
            vor=t.w
        elif t.p: 
            if cur: segs.append([cur,vor,t.w]); cur=[]
            vor=t.w
        else: cur.append(t)
    if cur: segs.append([cur,vor,''])
    return segs
HILFS=S('haben hatten hatte sind waren werden wurden wurde wollen wollten wollte sollen sollten sollte können konnten konnte müssen mussten musste dürfen durften durfte möchten möchte könnten könnte würden würde hätten hätte wären wäre müssten müsste habe werde')
def adjform(l):
    """könnte diese Verbform ein flektiertes Adjektiv/Partizip sein?"""
    if l in HILFS: return False
    if l in P2 or re.search(r'(te|ten)$',l): return True
    for e in('e','en'):
        if l.endswith(e) and (l[:-len(e)] in ADJ or l[:-len(e)] in NV) and len(l)-len(e)>=3: return True
    return False
def attributiv(segs,erst):
    """markiert Verbformen, die in Wahrheit flektierte Attribute sind (entwickelte Verfahren)"""
    M=set()
    for sg,_,_ in segs:
        offen=0; seit=None      # seit: früheres finites Verb ohne Koordination dazwischen
        F=[k for k,t in enumerate(sg) if ist_fin(t,t is erst)]
        for k,t in enumerate(sg):
            nx=sg[k+1] if k+1<len(sg) else None
            if k in F:
                m=k+1
                while m<len(sg) and m not in F and attr(sg,m): m+=1
                if m<len(sg) and m in F and adjform(sg[m].l) and m+1<len(sg): m+=1
                vorn=m<len(sg) and sg[m].w[0].isupper() and sg[m].w not in('Sie','Ihnen','Ihr','Ihre','Ihren','Ihrem','Ihrer') and re.search(r'(e|en)$',t.l)
                if vorn and adjform(t.l):
                    spaeter=[z for z in F if z>k and id(sg[z]) not in M and not any(x.l in('und','oder','aber') for x in sg[k+1:z])]
                    if offen>0 or seit or spaeter: M.add(id(t)); continue
                seit=True; offen=0; continue
            if t.l in('und','oder','aber','sondern'): seit=None if offen==0 else seit; continue
            if t.l in('allem','alles') or (t.l in('alle','allen') and nx is not None and ist_fin(nx)): pass
            elif (t.l in DET and t.l!='das') or (t.l=='das' and nx is not None and (nx.l in PREP or attr(sg,k+1) or adjform(nx.l))): offen+=1
            elif t.l in S('im am zum zur beim vom ins ans aufs fürs'): offen+=1
            elif t.l in PREP and nx is not None and nx.l not in DET and (adjform(nx.l) or attr(sg,k+1)): offen+=1
            elif (t.w[0].isupper() and t is not erst) or ist_nomen(t,t is erst): offen=max(0,offen-1)
    return M
def satz(s,debug=False):
    ts=tok(s); ws=[t for t in ts if not t.p]; n=len(ws)
    if n==0: return None
    erst=ws[0]
    for a_,b_ in zip(ws,ws[1:]):
        if b_.l=='meine' and a_.l=='ich': b_.l='glaube'
    for k_,t_ in enumerate(ts):
        if t_.l=='meinen' and not t_.p and (k_+1>=len(ts) or ts[k_+1].p or ts[k_+1].w in('Sie','wir','damit','es','das','dass','sie','ihr')): t_.l='glauben'
    segs=segmente(ts); frage=s.rstrip('“”"\')» ').endswith('?')
    for k,t in enumerate(ws): t.i=k
    ATTG.clear(); ATT=attributiv(segs,erst); ATTG.update(ATT)
    isf=lambda t: id(t) not in ATT and ist_fin(t,t is erst)
    R=dict(n=n,hs=0,part=0,ns=0,rel=0,winf=0,inf=0,v1=0,emb=0,kl=[],nskl=[],vf=[],fin=0,nomen=0,attr=0,epa=0,gen=0,pgen=0,pas=0,k1=0,k2=0,lang=0,seinzu=0,frage=int(frage),art=[])
    nom=[ist_nomen(t,t is erst) for t in ws]; R['nomen']=sum(nom)
    R['lang']=sum(len(re.sub(r'[^A-Za-zÄÖÜäöüß]','',t.w))>6 for t in ws)
    # --- Segmente einordnen
    info=[]
    for q,(sg,vor,nach) in enumerate(segs):
        i=0
        while i<len(sg)-1 and sg[i].l in KOORD: i+=1
        i1=i
        while i1<len(sg)-1 and sg[i1].l in FOKUS and sg[i1].l not in SUBSI and not (sg[i1].l=='je' and re.search(r'er$',sg[i1+1].l)): i1+=1
        if sg[i1].l=='so' and i1+2<len(sg) and sg[i1+1].l in('wie','als','lange','bald','oft','weit','sehr'): i1+=1; sg[i1].l={'lange':'solange','bald':'sobald','oft':'sooft','weit':'soweit','sehr':'soweit'}.get(sg[i1].l,sg[i1].l)
        a=sg[i1].l; typ=''; st=i1
        last=sg[-1]; lf=isf(last)
        # letztes Wort ist Infinitiv/Partizip zu einem früheren finiten Verb -> keine Endstellung
        if lf and last.l in INF and any(isf(x) and x.l not in INF and fl(x) in MOD|{'werden'} for x in sg[:-1]): lf=False
        if lf and last.l in P2 and any(isf(x) and fl(x) in AUX for x in sg[:-1]): lf=False
        # Verbcluster am Ende: "... hätte machen können"
        if not lf and len(sg)>=3 and last.l in INF and sg[-2].l in INF and any(isf(x) and fl(x) in('haben','werden') for x in sg[-4:-2]): lf=True
        fins=[k for k in range(i,len(sg)) if isf(sg[k])]
        if len(fins)>1 and fins[-1]==len(sg)-1 and fl(last) in AUX|MOD and last.l not in INF or (len(fins)>1 and fins[-1]==len(sg)-1 and fl(last) in AUX|MOD and not any(fl(sg[k]) in MOD|{'werden'} for k in fins[:-1])):
            fins=[k for k in fins if k==fins[-1] or not (sg[k].l in P2 or sg[k].l in INF)]
        v2=[k for k in fins if k<len(sg)-1]
        infgr=None
        for k,x in enumerate(sg):
            if x.w[0].islower() and x.l in ZU and x.l not in INF: infgr=k
            if x.l=='zu' and k+1<len(sg) and sg[k+1].w[0].islower() and sg[k+1].l in INF: infgr=k+1
        L=len(sg)-st
        erstes=(q==0)
        if infgr is not None and infgr==len(sg)-1: lf=False
        if not lf and fins and fins[-1]<len(sg)-1 and fins[-1]>st+1 and sg[fins[-1]+1].l in('als','wie') and (sg[fins[-1]-1].l in P2 or sg[fins[-1]-1].l in INF or not isf(sg[min(len(sg)-1,st+1)])) and len(fins)==1 and (a in SUBSI|SUBAM|WWORT|REL or sg[st].l in PREP) and q>0:
            lf=True; fins=[fins[-1]]; v2=[]
        # einleitendes Wort
        if a in SUBSI and L>1:
            if a in WWORT or a.startswith('wo') or a in('weshalb','weswegen'):
                if lf and not (len(fins)>1 and fins[0]==st+1): typ='W' if not erstes or not frage else ''
                elif not fins: typ='W?'
            else: typ='NS' if (lf or not v2 or v2[0]>st+1 or True) else ''
            if typ=='NS' and not lf and fins and fins[-1]<len(sg)-1 and a in('zumal',): typ=''
            if typ=='NS' and not lf: typ='NS?'
        elif a in SUBAM and L>2:
            if a in('so',): pass
            if lf and not (fins and fins[0]==st+1 and fins[0]!=len(sg)-1): typ='NS'
            elif not fins and nach==',' and a in('als','da','damit','während','bis','seit','seitdem','wie') and L>=3: typ='NS?'
        elif a=='je' and L>2 and lf and len(fins)>=1 and re.search(r'er$',sg[st+1].l): typ='NS'
        elif a=='so' and st+1<len(sg) and sg[st+1].l=='dass': typ='NS' if lf else 'NS?'
        elif a in WWORT and L>1:
            if lf and not (fins and fins[0]==st+1 and len(fins)>1 and not erstes) and not (erstes and frage and len(segs)==1):
                if not(fins and fins[0]<=st+2 and fins[0]!=len(sg)-1 and frage): typ='W'
            elif not fins and nach==',': typ='W?'
        nurinf=infgr is not None and (not fins or (len(fins)==1 and fins[0]==infgr) or (infgr>=len(sg)-1 and all(sg[f].l in P2 or sg[f].l in INF or f>=infgr-1 for f in fins)))
        if not typ and nurinf and (sg[i].l in('um','ohne','statt','anstatt','zu') or not erstes): typ='INF'
        if not typ and not erstes and vor in(',','–','(','—'):
            r=st; pr=False
            if sg[r].l in PREP and r+1<len(sg) and sg[r+1].l in REL: r+=1; pr=True
            if pr and r+1<len(sg) and (ist_nomen(sg[r+1],False) or attr(sg,r+1)) and any(i_['typ'].endswith('?') for i_ in info): pr=False; r=len(sg)-1
            if sg[r].l in REL and len(sg)-r>=2:
                vt=segs[q-1][0][-1]     # Wort vor dem Komma
                bez=vt.w[0].isupper() or vt.l in('alles','etwas','nichts','das','jemand','jemanden','jemandem','viele','alle','diejenigen','denjenigen','derjenige','einer','eine','eines','einen','andere','anderen','manche','dem','den','die','der','denen','vieles','einiges') or P1.get(vt.l) or segs[q-1][1]==','
                nf=r+1<len(sg) and (sg[r+1].w[0].isupper() and sg[r+1].w not in('Sie','Ihnen','Ihr','Ihre','Ihren','Ihrem') )
                kurz=(len(sg)-r)<=4 and nf and not (len(sg)>=3 and (sg[-2].l in INF or sg[-2].l in P2) and sg[-2].w[0].islower()) and sg[r].l in('der','die','das','den','dem') and not pr
                v2r=[k for k in v2 if k in(r+1,)]
                if lf and not (v2r and sg[r].l in('das','die','der','was','den','dem')) :
                    if len(sg)-r==2 and sg[r].l=='das': pass
                    elif kurz and not pr: pass
                    else: typ='REL'
                elif not fins and nach in(',','–','(') and (bez or pr) and not (nf and not pr and sg[r].l in('der','die','das') and len(sg)-r<=2): typ='REL?'
        if not typ and infgr is not None:
            # eigene Infinitivgruppe nur, wenn kein finites Verb im Segment
            if not fins or (len(fins)==1 and fins[0]==len(sg)-1 and sg[fins[0]].l in INF and infgr==fins[0]): typ='INF'
        if not typ and erstes and fins and fins[0]==i and not frage and q+1<len(segs) and nach==',' and L>2:
            nx=segs[q+1][0]
            if isf(nx[0]) or nx[0].l in('so','dann'):
                if fl(sg[i]) and sg[i].l not in('sehen','schauen'): typ='V1'
        if not typ and not erstes and vor==',' and info[-1]['typ'] in('NS','REL','W','NSk') and lf and len(fins)>=1 and fins[0]==len(sg)-1 and len(sg)>=2 and sg[0].l not in SPRPRON: typ='NSk'
        if not typ and erstes and len(fins)==1 and fins[0]==len(sg)-1 and last.l in P2 and q+1<len(segs) and nach==',' and isf(segs[q+1][0][0]): typ='PART'; fins=[]
        info.append(dict(sg=sg,i=i,st=st,typ=typ,lf=lf,fins=fins,infgr=infgr,vor=vor,nach=nach,q=q))
    # --- unterbrochene Nebensätze: Fortsetzung mit Endverb suchen
    fort=set()
    for q,x in enumerate(info):
        if x['typ'].endswith('?'):
            ok=None
            for z in range(q+1,len(info)):
                y=info[z]
                if y['typ'] in('NS','REL','W','INF') or (y['typ'].endswith('?')): continue
                if z in fort: continue
                if y['lf']  or (y['fins'] and y['fins'][0]==len(y['sg'])-1): ok=z
                elif not y['fins']: continue
                break
            if ok is not None:
                dazw=[info[z]['typ'] for z in range(q+1,ok)]
                x['typ']=x['typ'][:-1]; x['ende']=ok; fort.add(ok)
                for z in range(q+1,ok):
                    if info[z]['typ']=='': fort.add(z)
                if any(d for d in dazw): R['emb']+=1
            else:
                x['typ']='NS' if x['typ']=='NS?' and x['sg'][x['st']].l in SUBSI else ''
    # --- zählen
    for q,x in enumerate(info):
        sg=x['sg']; t=x['typ']
        if t in('NS','W','V1'): R['ns']+=1
        if t=='V1': R['v1']+=1
        if t=='PART': R['part']+=1
        if t=='REL': R['ns']+=1; R['rel']+=1
        if t in('NS','W','REL'):
            ez=info[x['ende']]['sg'] if 'ende' in x else sg
            sp=ez[-1].i-sg[x['st']].i-1
            if ez[-1].i>sg[x['st']].i: R['nskl'].append(max(0,sp))
        for k,y in enumerate(sg):
            if (y.w[0].islower() and y.l in ZU and y.l not in INF) or (y.l=='zu' and k+1<len(sg) and sg[k+1].w[0].islower() and sg[k+1].l in INF):
                R['inf']+=1
                if x['fins'] and any(fl(sg[f]) in('sein','haben') for f in x['fins']) and sg[0].l not in('um','ohne','statt','anstatt') and q not in(): R['seinzu']+=1
    # --- Hauptsätze: Vorfeld und Klammer
    vorrest=0; offen=None; letztmod=False
    for q,x in enumerate(info):
        sg=x['sg']; t=x['typ']
        if t or q in fort:
            if t in('NS','REL','W','INF','V1','NSk','PART'): vorrest+=len(sg)
            else: vorrest+=len(sg)
            continue
        fins=x['fins']
        if letztmod and len(fins)==1 and fins[0]==len(sg)-1 and sg[fins[0]].l in INF and sg[0].l in('sondern','und','oder') and (sg[0].l=='sondern' or not any(y.w[0].isupper() or y.l in SPRPRON for y in sg[1:])): x['fins']=fins=[]
        if offen is not None and fl(offen) in MOD|AUX|HALB and len(fins)==1 and fins[0]==len(sg)-1 and (sg[fins[0]].l in INF or sg[fins[0]].l in P2) and x['vor'] in(',','–') and sg[0].l not in KOORD and not any(y.l in SPRPRON for y in sg): x['fins']=fins=[]
        if not fins:
            if offen is not None:       # Fortsetzung nach Einschub: rechte Klammer?
                le=sg[-1]; f=offen
                if klammer(f,le): R['kl'].append(le.i-f.i-1); R['emb']+=1 if any(info[z]['typ'] in('NS','REL','W','INF') for z in range(f_q+1,q)) else 0; offen=None
            vorrest+=len(sg); continue
        f=sg[fins[0]]; R['hs']+=1; letztmod=fl(f) in MOD|{'werden'}
        vfl=fins[0]-x['i']
        # Einschub zwischen Subjekt und Verb
        if fins[0]==x['i'] and q>0 and info[q-1]['typ'] in('REL','NS','W','INF') and any((not info[z]['typ']) and z not in fort and not info[z]['fins'] and any(nom[y.i] for y in info[z]['sg']) for z in range(q-1)): 
            R['emb']+=1; vfl=vorrest
        if vfl==0 and q>0 and not frage and vorrest>0 and all(info[z]['typ']=='' and not info[z]['fins'] for z in range(q)) and info[q-1]['nach'] in(',','–'): vfl=vorrest
        if vfl>0: R['vf'].append(vfl)
        # rechte Klammer, für jedes finite Verb des Segments
        gef=False; FF=[k for k in fins if not(sg[k].l in INF and k>0 and any(fl(sg[z]) in MOD|HALB|{'werden'} for z in fins if z<k) and (FIN[sg[k].l] not in MOD|AUX or sg[k-1].l in INF or sg[k-1].l in P2)) and not(sg[k].l in P2 and any(fl(sg[z]) in AUX for z in fins if z<k))]
        for a_,k0 in enumerate(FF):
            f=sg[k0]; lm=fl(f); kn=FF[a_+1] if a_+1<len(FF) else len(sg); re_=None
            D=range(k0+1,kn)
            for k in D:
                y=sg[k]
                if y.w[0].isupper(): continue
                if lm in AUX and (y.l in P2 or y.l in INF) and y.l not in NV and not(k+1<len(sg) and sg[k+1].w[0].isupper() and y.l not in P2): re_=y; break
                if lm in MOD|HALB and y.l in INF and y.l not in NV: re_=y; break
                if lm not in AUX and y.l in PRAEF and (k==len(sg)-1 or sg[k+1].l in('und','oder','aber','als','wie','sowie')) and k-k0<=22: re_=y; break
            if re_ is not None: R['kl'].append(re_.i-f.i-1); gef=True
        f=sg[FF[-1]] if FF else f
        if gef: offen=None
        else: offen=f; f_q=q
        vorrest=0
    # --- finite Verben, Passiv, Konjunktiv
    gez=set()
    for x in info:
        sg=x['sg']
        F0=x['fins']; sicher=[k for k in F0 if not(sg[k].l in INF) and not(sg[k].l in P2)]
        F=[]
        hataux=any(fl(sg[k]) in AUX for k in F0)
        INFV=lambda y: y.l in INF or y.l in P2
        def regiert(k):
            """Infinitivform k hängt von einem Modal-/Hilfsverb ab"""
            l=sg[k].l
            if FIN[l] in MOD|AUX: return k>0 and INFV(sg[k-1]) and sg[k-1].w[0].islower() and any(z<k and fl(sg[z]) in MOD|{'werden','haben'} and sg[z].l not in INF for z in F0)
            if k>1 and sg[k-1].l in('wir','sie') and sg[k-2].l in('und','oder','aber','denn'): return False
            if any(z<k and fl(sg[z]) in MOD|HALB|{'werden'} for z in F0): return True
            z=k+1
            while z<len(sg) and sg[z].w[0].islower() and sg[z].l in INF: z+=1
            return (z<len(sg) and z in F0 and fl(sg[z]) in MOD|{'werden','lassen'}) or (z-1>k and (z-1) in F0 and fl(sg[z-1]) in MOD|HALB|{'werden'})
        for k in ([] if x['typ']=='INF' else F0):
            l=sg[k].l
            if k>0 and sg[k-1].l=='zu' and l in INF: continue
            if l in INF and regiert(k): continue
            if l in P2 and hataux and fl(sg[k]) not in AUX: continue
            F.append(k)
        # mehrere Formen ohne Koordination: nur eine zählt
        G=[]
        for k in F:
            if G and not any(y.l in('und','oder','aber','sowie','sondern','doch','bzw','beziehungsweise') for y in sg[G[-1]+1:k]):
                if sg[G[-1]].l in INF or sg[G[-1]].l in P2: G[-1]=k
                elif sg[k].l in INF or sg[k].l in P2: pass
                else: G.append(k)
            else: G.append(k)
        F=G
        R['fin']+=len(F)
        lem=[fl(sg[k]) for k in F]
        p2=[y for y in sg if y.w[0].islower() and y.l in P2 and y.l not in('geworden','worden')]
        ws_=[y.l for y in sg]
        if p2 and (any(l=='werden' for l in lem) and not any(KON2.match(sg[k].l) and not ('werden' in ws_ or 'worden' in ws_) for k in F if fl(sg[k])=='werden') or 'worden' in ws_ or ('werden' in ws_ and any(l in MOD|{'scheinen'} for l in lem))): 
            if not (all(y.l in INF for y in p2) and 'worden' not in ws_ and 'werden' not in ws_[-2:]): R['pas']+=1
        for k in F:
            l=sg[k].l
            if KON2.match(l) and l not in NICHTK2: R['k2']+=1
            elif l in KON1 and (l in('sei','seien') or not any(y.l=='ich' for y in sg)) and not(l=='sei' and k==0 and x['q']==0) and (k>0 or x['q']>0):
                if l=='seien' and k+1<len(sg) and sg[k+1].w=='Sie': continue
                if l in('sei','seien') or any(y.l in('er','es','man','sie') or nom[y.i] for y in sg): R['k1']+=1
    # --- Nominalgruppe
    j=0
    folg=[t for t in ts]; pos={id(t):k for k,t in enumerate(folg)}
    for k,t in enumerate(ws):
        if not nom[k]: continue
        m=k-1; na=0
        while m>=0 and ws[m] and pos[id(ws[m+1])]-pos[id(ws[m])]<=2 and (attr(ws,m) or (ws[m].l in('und','oder') and m>0 and attr(ws,m-1) and na)):
            if attr(ws,m): na+=1
            m-=1
        R['attr']+=na
        # erweitertes Partizipialattribut
        lp=ws[k-1].l if k else ''
        part=na and (lp in P1 or id(ws[k-1]) in ATT or (lp in P2 and re.search(r'(t|en)(e|en|er|es|em)$',lp)) or any(lp.endswith(e) and (lp[:-len(e)] in P2 or lp[:-len(e)] in P1) for e in('e','en','er','es','em')))
        if part and not (lp in FIN and id(ws[k-1]) not in ATT):
            z=k-2; tief=0; prep=False
            while z>=0 and pos[id(ws[z+1])]-pos[id(ws[z])]==1 and tief<9:
                if ws[z].l in DET and (z+1<k-1) and (ws[z+1].l in PREP or (not attr(ws,z+1) and not nom[z+1] and ws[z+1].l not in S('sehr besonders ganz so')) ) :
                    if any(ws[y].l in PREP for y in range(z+1,k-1)) or (k-1-(z+1))>=1: prep=True
                    break
                if isf(ws[z]) and not adjform(ws[z].l): break
                z-=1; tief+=1
            if prep: R['epa']+=1
        # Genitivattribut
        if k+2<=n-1 and pos[id(ws[k+1])]-pos[id(t)]==1 and ws[k+1].l in ARTGEN:
            m=k+2
            while m<n and attr(ws,m) and pos[id(ws[m])]-pos[id(ws[m-1])]==1: m+=1
            if m<n and nom[m] and pos[id(ws[m])]-pos[id(ws[m-1])]==1: R['gen']+=1
    R['pgen']=sum(1 for k,t in enumerate(ws[:-1]) if t.l in PGEN and (ws[k+1].l in ARTGEN or attr(ws,k+1)))
    if debug: R['seg']=[(' '.join(t.w for t in x['sg']),x['typ'] or ('…' if x['q'] in fort else 'HS' if x['fins'] else '-')) for x in info]
    return R
def attr2(sg,k):
    return False
def klammer(f,le):
    lm=fl(f)
    if le.w[0].isupper(): return False
    if lm in AUX: return le.l in P2 or le.l in INF
    if lm in MOD|HALB: return le.l in INF
    return le.l in PRAEF
# unbekannte Verbformen: trennbares Präfix abspalten
_PR=sorted(set(LX['sep'])|set('daneben dazwischen dagegen dahin dahinter dahinten beiseite hintereinander nebeneinander auseinander aufeinander aneinander ineinander übereinander untereinander durcheinander gegeneinander zueinander voneinander beisammen beieinander herunter herüber hinüber umhin überein zugrunde zustande instand infrage bevor inne kund lahm leer lieb matt nass neu nahe satt schön spitz stand stramm sauber schief schlecht schlank gerade glatt groß hoch kahl kalt klein knapp kurz lang maß vollauf weis wert zugute zunichte zuteil zuvor drauf dran drin nach fern frei gleich hinweg hinterher vorweg vornüber vorlieb vorüber stand heil acht brach bloß blank dicht dünn fein irre wett'.split()),key=len,reverse=True)
def _erg(w,cache={}):
    """unbekannte Form: trennbares Präfix abspalten"""
    if w in cache: return cache[w]
    r=None
    if len(w)>6:
        for p in _PR:
            if not w.startswith(p) or len(w)-len(p)<3: continue
            x=w[len(p):]
            if x.startswith('zu') and x[2:] in LX['INF']: r=('ZU',p+LX['INF'][x[2:]]); break
            if x in LX['INF']: r=('INF',p+LX['INF'][x]); break
            if x in LX['P2'] and x not in LX['FIN']: r=('P2',p+LX['P2'][x]); break
            if x in LX['FIN']: r=('FIN',p+LX['FIN'][x]); break
            if x in LX['P1']: r=('P1',p+LX['P1'][x]); break
    cache[w]=r
    return r
def ergaenze(woerter):
    n=0
    for w in woerter:
        if any(w in LX[k] for k in('INF','FIN','P2','P1','ZU')): continue
        r=_erg(w)
        if r:
            k,l=r; n+=1
            if k=='INF': LX['INF'][w]=l; LX['FIN'][w]=l
            else: LX[k][w]=l
    return n
