/* 눈치코치 · 말하기 연습: 상대와 목소리로 말하기, 천천히(말하거나 글로) 연습하기, 채점 기준에 맞춘 평가, 내 녹음, 리포트. 코치 페이지(page.js)가 coach/#sprechen 에서 부릅니다.
   화면과 대화의 코드는 눈치코치 시험판(tutor-app 21판의 build/sprechen.js, aufnahme.js, bericht.js)에서 옮겨 왔습니다. 짧은 이름들도 거기 것입니다.
   sp/<묶음>.json 과제, sp/b-<묶음>.json 채점 기준, rep.js 리포트 한 장의 모양. 서버는 tools/coach/server(ki, vo, rp).
   저장: 어디까지 했는지는 코치의 기록(soda-coach:v1)의 spk { sp, sx, sn, sl, nm, t }에 두어 기기끼리 이어진다. 하던 글 연습(vw)은 이 탭에만, 녹음은 이 기기에만(IndexedDB) 둔다.
   S.rc 지금 화면: vo 과제와 대화, vs 시험 고르기, vp 남은 시간, vw 천천히 연습하기, rpl 리포트 목록, rpr 평가, rpt 리포트 */
(function(W,D){
'use strict';
const C=W.SodaCoach,P=C.P,L=C.L,NET=W.SodaCoachNet,VQ='?v='+W.SodaCoachV,BASE=C.B+'sprechen/',VWK='soda-coach:vw',NOW=()=>Date.now();
let on=false,seenT='',SAY=[],CH=[],toBoard=()=>{};
const S={rc:'vo',d:{},pu:'day',L:{ex:'Goethe',goal:'B1'},sp:{},sx:null,sn:{},sl:{},sr:null,vw:null,nm:''},AI={on:false,w:1};
const $=i=>D.getElementById(i),H=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),b=(a,v,t,c='',x='')=>`<button type="button" data-a="${a}" data-v="${v}" class="${c}" ${x}>${t}</button>`;
const sv=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
RT=sv('<path d="M9 5l7 7-7 7"/>'),LT=sv('<path d="M15 5l-7 7 7 7"/>'),PLAY=sv('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),STOP=sv('<path d="M8.5 6v12M15.5 6v12" stroke-width="4"/>');
const BL={vo:'말하기 연습'},say0=(t,x='')=>{if(t)SAY.push(t);return x},h2=(t,p='',v='')=>(v?b('rc',v,LT+BL[v],'bb'):'')+`<h1 tabindex="-1">${t}</h1>${say0(p)}`,goB=(a,v,l)=>b(a,v,l,'go'),
de=(k,t,h)=>`<details data-d="${k}" ${S.d[k]?'open':''}><summary>${t}</summary><div>${h}</div></details>`,
wait=t=>`<p class="ty" role="status"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span> ${t}</p>`,er1=t=>t?`<div class="fb" role="alert"><p>${H(t)}</p></div>`:'';
const kd=d=>`${d.getMonth()+1}월 ${d.getDate()}일`,dN=d=>{const x=new Date(d*864e5);return`${x.getUTCMonth()+1}월 ${x.getUTCDate()}일`},CD=()=>L.today(),xD=()=>C.S().ex||null,dL=n=>n<1?'오늘':n<2?'내일':n<3?'모레':n+'일 뒤';
const WHY={day:'오늘 쓸 수 있는 횟수를 다 썼어요. 내일 다시 할 수 있어요.',week:'이번 주에 쓸 수 있는 횟수를 다 썼어요. 월요일에 다시 할 수 있어요.',month:'이번 달에 쓸 수 있는 만큼 다 썼어요. 다음 달 1일에 다시 할 수 있어요.',off:'지금은 연결되지 않아요. 잠시 뒤에 다시 해 주세요.',err:'답을 받지 못했어요. 잠시 뒤에 다시 해 주세요.'},offT=()=>'말하기 상대와 연결되지 않았어요. 인터넷 연결을 확인하고 다시 눌러 주세요.';
async function ask(job,text){try{const r=await NET.call('ki',{job,in:text.slice(0,8900),co:C.S().who},90000);return r.s==200?{r:r.j.r}:{no:WHY[r.j.why]||WHY.err}}catch(e){return{no:'인터넷 연결을 확인하고 다시 해 주세요.'}}}
/* 힘들다는 말에는 AI나 횟수와 상관없이 바로 답한다. 낱말의 뜻을 묻는 말은 빼 둔다 */
const SOS=t=>/죽고 ?싶|죽어 ?버리|자살|자해|살기 ?싫|살고 ?싶지 ?않|사라지고 ?싶/.test(t)&&!/독일어로|뜻|단어|문장|번역|표현/.test(t),
SOSA='많이 힘들군요. 지금 바로 믿을 수 있는 사람에게 말해 주세요. 자살예방 상담전화 109는 하루 24시간 받아요. 공부는 쉬어도 괜찮아요.';
/* 말하기를 한 날도 공부한 날로 센다 */
const day=()=>{P.change(s=>{s.ac[L.today()]=1});C.act('cheer',3)};
const KEEP=['sp','sx','sn','sl','nm'];let last='';
function load(){const s=P.load(),o=L.obj(s.spk);S.pu=s.ex?'ex':'day';S.L.goal=s.lv||'B1';S.sp=L.obj(o.sp);S.sx=Array.isArray(o.sx)?o.sx:null;S.sn=L.obj(o.sn);S.sl=L.obj(o.sl);S.nm=String(o.nm||'');last=JSON.stringify(KEEP.map(k=>S[k]))}
function save(){const t=JSON.stringify(KEEP.map(k=>S[k]));if(t!=last){last=t;P.change(s=>{s.spk={t:Date.now()};for(const k of KEEP)s.spk[k]=S[k]})}try{S.vw?sessionStorage.setItem(VWK,JSON.stringify({...S.vw,w:0})):sessionStorage.removeItem(VWK)}catch(e){}}
/* 그리기. mv: 다른 화면으로 옮김. 코치의 말(SAY)은 코치 옆에, 눌러서 물어볼 말(CH)은 그 아래에 */
function draw(mv){
 if(!on)return save();SAY=[];CH=[];
 const m=$('spm'),a=D.activeElement,ty=a&&a.id=='tkt'&&m.contains(a)?[a.selectionStart,a.selectionEnd]:0,k=a?.dataset?.a&&m.contains(a)?[a.dataset.a,a.dataset.v]:0,lv=VO.st==1||VO.st==2;
 m.innerHTML={vs:vsUI,vp:vpUI,rpl:rplUI,rpr:rprUI,rpt:rptUI,vw:()=>S.vw?b('rc','vo',LT+BL.vo,'bb')+tkUI():voUI()}[S.rc]?.()||voUI();rpSh();
 $('spw').classList.toggle('lv',S.rc=='vo'&&lv);
 const t=SAY.join('<br>')||(S.rc=='vo'&&VO.st==2?'저는 조용히 듣고 있을게요.':S.rc=='vo'&&VO.st==1?'천천히 숨을 쉬고 시작해요.':'');$('sps').hidden=!t;if(t!=seenT){$('sps').innerHTML=t;seenT=t;if(t&&mv)C.act('talk',3)}
 $('spc').innerHTML=lv||!NET?'':CH.map((x,i)=>`<button type="button" data-k="${i}">${H(x[0])}</button>`).join('');
 if(ty){const t=$('tkt');if(t){t.focus({preventScroll:true});try{t.setSelectionRange(...ty)}catch(e){}}}
 else if(mv){m.querySelector('h1')?.focus({preventScroll:true});scrollTo(0,0)}
 else if(k)[...m.querySelectorAll('[data-a]')].find(e=>e.dataset.a==k[0]&&e.dataset.v==k[1]&&!e.disabled)?.focus({preventScroll:true});
 save()}
/* 나중에 온 답: 그 화면(p)에 있으면 바꾸고, 아니면 저장만 한다 */
const rdy=p=>{if(S.rc==p)draw(1);else save()};
const A0={tkg(){const v=tkV(),k=spK(),Z=spT(k);Object.assign(v,{k,i:Z.i,st:1,m:[['P',Z.o,'']],t:'',no:'',end:0,ct:0,fb:null,ri:0});spE();setTimeout(()=>say(Z.o),80);return 1},
 tks(t){say(t)},tkm(){mic()},tkd(){tkSend()},tke(){tkEnd()},rc(v){hush();spE();S.rc=v;if(v=='rpl')RPL.l=null;return 1}};

const VX={ga1:'괴테 A1',ga2:'괴테 A2',gb1:'괴테 B1',gb2:'괴테 B2',gc1:'괴테 C1',ta2:'telc A2',tb1:'telc B1',tb2:'telc B2',tc1:'telc C1 Hochschule',dtz:'DTZ',tdf:'TestDaF','t-a1':'일상 회화 A1','t-a2':'일상 회화 A2','t-b1':'일상 회화 B1','t-b2':'일상 회화 B2','t-c1':'일상 회화 C1'},
VG=[['괴테',['ga1','ga2','gb1','gb2','gc1']],['telc',['ta2','tb1','tb2','tc1']],['다른 시험',['dtz','tdf']],['일상 회화',['t-a1','t-a2','t-b1','t-b2','t-c1']]],
VM={Goethe:{A1:'ga1',A2:'ga2',B1:'gb1',B2:'gb2',C1:'gc1'},telc:{A2:'ta2',B1:'tb1',B2:'tb2',C1:'tc1'},'ÖSD':{A2:'ga2',B1:'gb1'},DTZ:{A2:'dtz',B1:'dtz'},TestDaF:{B2:'tdf',C1:'tdf'}},
/* 상대가 쓰는 독일어의 수준과 말하는 빠르기. 목소리 상대의 지시(build/agent-prompt.md)에 {{niveau}}로 들어간다 */
NV={A1:['A lernt auf dem Niveau A1. Sprich in ganz kurzen, einfachen Sätzen mit drei bis sieben Wörtern, nur im Präsens und mit sehr häufigen Wörtern. Pro Beitrag ein kurzer Satz und eine einfache Frage, zusammen höchstens zwölf Wörter. Zum Beispiel: „Schön! Ich mag Kaffee. Und du?“',.8],
A2:['A lernt auf dem Niveau A2. Sprich in einfachen, kurzen Sätzen mit fünf bis zehn Wörtern, im Präsens und im Perfekt, mit häufigen Wörtern und nur selten mit einem Nebensatz. Pro Beitrag höchstens zwei Sätze und zusammen höchstens sechzehn Wörter. Zum Beispiel: „Samstag ist gut. Was bringen wir mit?“',.82],
B1:['A lernt auf dem Niveau B1. Sprich in einfachen Sätzen, auch mit weil, dass und wenn. Pro Beitrag höchstens zwei kurze Sätze und zusammen höchstens zwanzig Wörter. Zum Beispiel: „Gute Idee, Samstag passt mir. Was bringen wir mit?“',.88],
B2:['A lernt auf dem Niveau B2. Sprich in klaren Sätzen, auch mit Nebensätzen und manchmal im Konjunktiv zwei. Pro Beitrag zwei Sätze und zusammen höchstens dreißig Wörter.',.95],
C1:['A lernt auf dem Niveau C1. Sprich in gut gegliederten Sätzen mit Verknüpfungen wie allerdings, insofern oder zumal. Argumentiere genau und widersprich höflich. Pro Beitrag höchstens drei Sätze und zusammen höchstens vierzig Wörter.',1]},
/* spX: 목표로 고른 시험의 묶음. ''는 그 시험의 말하기 문제가 없을 때, null은 시험을 고르지 않았을 때 */
spB=()=>[S.pu,S.L.ex,S.L.goal].join('/'),spX=()=>S.pu=='day'?null:VM[S.L.ex]?.[S.L.goal]||'',
spD=()=>{const x=spX();return x||'t-'+S.L.goal.toLowerCase()},
spK=()=>S.sx?.[1]==spB()&&VX[S.sx[0]]?S.sx[0]:spD();
const SP={},spO=k=>{const o=SP[k];if(o)return o.a?o:null;SP[k]={};
 fetch(BASE+'sp/'+k+'.json'+VQ,window.AbortSignal?.timeout?{signal:AbortSignal.timeout(20000)}:{}).then(r=>r.ok?r.json():Promise.reject()).catch(()=>({er:1})).then(o=>{SP[k]=o;if(S.rc=='vp'||S.rc=='vo'&&!VO.st||S.rc=='vw')draw()});return null},
spA=(k,p)=>SP[k].a.filter(z=>z.b==p),spS=k=>{const s=S.sp[k]||(S.sp[k]=[0,[]]);if(!(s[0]<SP[k].t.length))s[0]=0;return s},
/* 한 번 더 하기로 한 과제(S.sr)가 있으면 그것을 먼저 준다 */
spR=k=>S.sr?.[0]==k?spI(k,S.sr[1]):null,spT=k=>{const z=spR(k);if(z)return z;const[p,c]=spS(k),a=spA(k,p);return a[(c[p]||0)%a.length]},spI=(k,i)=>SP[k]?.a?.find(z=>z.i==i),
/* 다음 과제로. 연습을 마쳤으면(dn) 아직 하지 않은 과제가 있는 다음 부분으로 넘어가서, 시험의 모든 부분을 골고루 하게 한다 */
spN=(k,dn)=>{const z=spR(k);if(z){S.sr=null;if(dn){const m=S.sn[k]||(S.sn[k]=[]);m[z.b]=(m[z.b]||0)+1}return}const s=spS(k),[p,c]=s,N=SP[k].t.length;c[p]=(c[p]||0)+1;if(!dn)return;const m=S.sn[k]||(S.sn[k]=[]);m[p]=(m[p]||0)+1;for(let i=1;i<N;i++){const q=(p+i)%N;if((c[q]||0)<spA(k,q).length){s[0]=q;return}}if(c[p]>=spA(k,p).length)s[0]=(p+1)%N},
spY=()=>{const k=spK();return SP[k]?.a?spT(k).i:k},spE=()=>{S.d.spq=S.d.spp=S.d.spz=S.d.tkk=S.d.vtr=false;VO.no=''};
/* 시험지: 제목(h), 글(p. v가 있으면 말하는 동안 가린다), 기울인 글(i), 목록(ul. ko면 한국어), 낱말 카드(cards), 일정표(sched), 인용문(z) */
const shB=(B,c)=>B.map(x=>c&&x.v?'':({h:()=>`<p class="sh1">${H(x.s)}${x.k?`<small lang="ko">${H(x.k)}</small>`:''}</p>`,p:()=>x.s.split('\n').map(y=>`<p>${H(y)}</p>`).join(''),i:()=>`<p><i>${H(x.s)}</i></p>`,
 ul:()=>`<ul${x.ko?' lang="ko"':''}>${x.items.map(y=>Array.isArray(y)?`<li>${H(y[0])}<small lang="ko">${H(y[1])}</small></li>`:`<li>${H(y)}</li>`).join('')}</ul>`,
 cards:()=>`<ul class="cd">${x.items.map(y=>`<li>${H(y)}</li>`).join('')}</ul>`,
 sched:()=>`<p class="sh1">${H(x.s)}</p><table class="sd"><tbody>${x.rows.map(r=>`<tr><th scope="row">${H(r[0])}</th><td>${H(r[1])}</td></tr>`).join('')}</tbody></table>`,
 z:()=>`<blockquote><p>${H(x.s)}</p><small>${H(x.w)}</small></blockquote>`}[x.t]||(()=>''))()).join(''),
/* 과제의 작은 줄과 큰 제목, 시험지(그림이 있으면 함께), 접어 두는 지시문과 표현 */
spH=(k,Z)=>{const t=SP[k].t[Z.b];return[VX[k]+(k[1]=='-'?'':` 말하기 ${t[0]}`)+(Z.k?' · '+t[1]:''),Z.k||t[1]]},
shU=(Z,c)=>(Z.g?`<img class="phg" src="${BASE+Z.g}" alt="${H(Z.a)}">`:'')+`<div class="ps sh" lang="de">${Z.q&&!Z.w?`<p>${H(Z.q)}</p>`:''}${shB(Z.s,c)}</div>`,
xpU=Z=>`<div class="xd">${Z.q&&Z.w?de('spq','시험지의 지시문',`<p lang="de">${H(Z.q)}</p>`):''}${Z.p.length?de('spp','쓸 만한 표현',`<ul class="xp">${Z.p.map(x=>`<li lang="de">${H(x[0])}${x[1]?`<small lang="ko">${H(x[1])}</small>`:''}</li>`).join('')}</ul>`):''}</div>`,
/* AI에게 보내는 글: 시험지, 대화(길면 앞쪽을 줄인다), 첨삭에 보낼 것 */
shT=Z=>[Z.q,...Z.s.map(x=>[x.s,...(x.items||[]).map(y=>'- '+(Array.isArray(y)?y[0]:y)),...(x.rows||[]).map(y=>y.join(' ')),x.w].filter(Boolean).join('\n')),Z.bd&&'사진: '+Z.bd].filter(Boolean).join('\n'),
cvT=m=>m.map(x=>(x[0]=='P'?'상대: ':'학생: ')+x[1]).join('\n'),cut=(s,n)=>s.length>n?'…'+s.slice(1-n):s,
fbTx=(k,Z,m)=>{const h=`시험: ${VX[k]} ${SP[k].t[Z.b].join(' ')}\n수준: ${SP[k].l}\n형식: ${Z.y!='m'?'둘이 하는 대화':k=='tdf'?'화면의 질문에 혼자 답하기':'혼자 말하고 나서 질문에 답하기'}\n시험지:\n${shT(Z).slice(0,2600)}\n\n대화:\n`;return h+cut(cvT(m),6800-h.length)},
/* 고칠 문장(많아야 둘)과 다음에 더 말할 것 */
fbU=f=>`<div class="bi">${(f?.e||[]).map(x=>`<p lang="de"><s>${H(x.q)}</s><br><b>${H(x.f)}</b></p><p class="sm">${H(x.w)}</p>${b('tks',H(x.f),`${PLAY}<span>소리 듣고 따라 말하기</span>`,'pl')}`).join('')}</div>${f?.m?`<div class="fb y"><b>다음에는 이것도 말해 보세요</b><p>${H(f.m)}</p></div>`:''}`,
fbH=f=>`이 ${f.e.length>1?'두 문장만':'문장만'} 고쳐 보세요`,WHQ=[['왜 이렇게 고쳐요?','고친 문장을 왜 그렇게 고쳐야 하는지 더 쉽게 설명해 주세요']],erT='과제를 가져오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.';
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let sr=null,srT='';
const say=t=>{rkS();try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=.9;const v=speechSynthesis.getVoices().find(x=>/^de/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}},hush=()=>{try{speechSynthesis.cancel();sr?.abort()}catch(e){}sr=null;rkS()};
/* 천천히 연습하기(S.vw): 차례마다 말하거나 쓴다. 혼자 말하는 과제는 첫 차례에 발표 전체를 말하고, TestDaF는 상대 없이 바로 고칠 문장으로 간다 */
const tkV=()=>S.vw,tkL=v=>S.vw==v,tkS=v=>S.vw==v&&S.rc=='vw',rdT=v=>{if(tkS(v))draw(1);else save()};
function tkUI(){let v=S.vw;if(!v||v.st&&!VX[v.k])v=S.vw={st:0,m:[],t:''};
 const k=v.st?v.k:spK(),o=spO(k);
 if(!o)return say0(SP[k].er?erT:'과제를 가져오고 있어요.')+'<h1 class="q" tabindex="-1">말하기 연습</h1>'+(SP[k].er?b('vl','','다시 불러오기','go'):wait(''));
 let Z=v.st?spI(k,v.i):null;if(!Z){Z=spT(k);v.st=0;v.m=[]}
 const t=spH(k,Z),m1=Z.y=='m',hd1=`<p class="k">${t[0]}</p><h1 class="q" tabindex="-1">${H(t[1])}</h1>`;
 if(!v.st)return say0(rpTip(k,Z.b))+say0(H(Z.u))+hd1+shU(Z)+xpU(Z)+(SR?'<p class="sm" style="margin-top:14px">말한 내용은 브라우저의 음성 인식으로 글자가 돼요. 마이크를 쓰지 않고 글로 써도 돼요.</p>':'')+b('tkg','',m1?'말하기 시작하기':'대화 시작하기','go')+(spA(k,Z.b).length>1?`<div>${b('vc','','다른 과제로 하기','lk')}</div>`:'');
 if(v.st==3)return say0('말한 것을 다시 읽고 있어요.')+'<h1 class="q qs" tabindex="-1">고치면 좋은 문장을 찾고 있어요</h1>'+wait('10초쯤 걸려요.');
 if(v.st==4){CH=v.fb?.e.length?WHQ:[];return say0(v.fb?H(v.fb.good):'끝까지 말한 것만으로도 좋은 연습이에요.')+`<h1 class="q qs" tabindex="-1">${v.fb?.e.length?fbH(v.fb):'말하기 연습을 마쳤어요'}</h1>${er1(v.no)}${v.no?`<div>${b('tke','','고칠 문장 다시 찾아보기','lk')}</div>`:''}${fbU(v.fb)}${v.ri||AI.on&&v.m.filter(x=>x[0]=='S').map(x=>x[1]).join(' ').split(/\s+/).length>11?`<div style="margin-top:20px">${b('tkr','',`<span>${v.ri?'평가 결과 보기':evD(k)?'항목별로 평가받기':'공식 기준으로 평가받기'}<small>${v.ri?'항목별 등급과 리포트를 다시 볼 수 있어요':'항목마다 등급과 이유를 알려 드려요'}</small></span>${RT}`,'o')}</div>`:''}${b('vwx','vo','다음 과제 보기','go')}`}
 const P=v.m.findLast?v.m.findLast(x=>x[0]=='P'):[...v.m].reverse().find(x=>x[0]=='P'),n=v.m.filter(x=>x[0]=='S').length,al=m1&&!n,ko=P[1]==SOSA;
 return say0(v.w?'생각하고 있어요.':v.end?ko?'지금은 연습을 멈춰도 괜찮아요.':'대화를 마쳤어요. 고칠 문장을 같이 볼까요?':al?'다 말하거나 쓰면 보내 주세요. 여러 번 나눠서 말해도 돼요.':'상대의 말에 독일어로 대답해 보세요.')
 +(al?hd1+shU(Z):`<h1 class="q qs" lang="${ko?'ko':'de'}" tabindex="-1">${H(P[1])}</h1>${ko?'':b('tks',H(P[1]),`${PLAY}<span>다시 듣기</span>`,'pl')+(P[2]?de('tkk','한국어 뜻 보기',H(P[2])):'')}`)
 +(v.end?ko?b('vwx','vo','마치기','go'):b('tke','','고칠 문장 보기','go'):v.w?wait(''):`${SR?b('tkm','',sr?'말하기 멈추기':v.t?'이어서 말하기':'누르고 독일어로 말하기',v.t&&!sr?'lk':'go'):''}<label class="dl" for="tkt" style="margin-top:16px">${SR?'알아들은 말이에요. 다르면 고치세요':al?'독일어로 쓰기':'독일어로 대답하기'}</label><textarea class="ta" id="tkt" lang="de" spellcheck="false" maxlength="${al?3000:400}" style="min-height:${al?180:84}px">${H(v.t)}</textarea>${er1(v.no)}${b('tkd','','보내기',SR&&!v.t||sr?'lk':'go')}${n>(m1?0:2)?`<div>${b('tke','','대화 마치기','lk')}</div>`:''}`)
 +(ko?'':al?xpU(Z):`<div class="xd">${de('spz','과제 다시 보기',shU(Z))}</div>`+xpU(Z))}
const tkTx=v=>{const h=`수준: ${SP[v.k].l}\n과제:\n${spI(v.k,v.i).f}\n\n대화:\n`;return h+cut(cvT(v.m),6800-h.length)};
function mic(){const v=tkV();if(sr){sr.stop();return}speechSynthesis?.cancel();const r=sr=new SR(),b0=v.t?v.t.trim()+' ':'';r.lang='de-DE';r.interimResults=true;r.continuous=false;r.onresult=e=>{v.t=b0+[...e.results].map(x=>x[0].transcript).join(' ').replace(/\s+/g,' ');const t=$('tkt');if(t)t.value=v.t};r.onerror=e=>{v.no=e.error=='not-allowed'?'마이크가 막혀 있어요. 브라우저의 사이트 설정에서 허용하거나 글로 써 주세요.':e.error=='no-speech'?'소리가 들리지 않았어요. 다시 말해 보세요.':e.error=='aborted'?'':'음성 인식이 되지 않아요. 글로 써 주세요.'};r.onend=()=>{if(sr==r){sr=null;if(tkS(v))draw()}};v.no='';try{r.start()}catch(e){sr=null}}
async function tkSend(){const v=tkV(),Z=spI(v.k,v.i),t=v.t.trim();if(!t){v.no='먼저 독일어로 말하거나 써 주세요.';return draw()}hush();v.m.push(['S',t]);v.t='';v.no='';if(SOS(t)){v.m.push(['P',SOSA,'']);v.end=1;return draw(1)}if(v.k=='tdf')return tkEnd();v.w=1;draw();const o=await ask('talk',tkTx(v));if(!tkL(v))return;v.w=0;if(!o.r?.sos&&!o.r?.de?.trim()){v.m.pop();v.t=t;v.no=o.no||WHY.err}else{const ko=o.r.sos;v.m.push(ko?['P',SOSA,'']:['P',o.r.de,o.r.ko]);if(o.r.end||ko||v.m.length>(Z.y=='m'?8:18))v.end=1;if(tkS(v)&&!ko)say(o.r.de)}rdT(v)}
async function tkEnd(){hush();const v=tkV();v.st=3;v.no='';draw(1);if(!v.ct){v.ct=1;spN(v.k,1);day()}const o=await ask('talkfb',fbTx(v.k,spI(v.k,v.i),v.m));if(!tkL(v))return;v.st=4;v.fb=o.r;v.no=o.no;rdT(v)}
/* ── 목소리로 말하기. 시간은 서버가 세고(vo), 여기서는 보여 주고 끊는다 ── */
const VO={on:false,rem:0,wk:0,ex:0,base:1200,nx:0,st:0,no:'',m:[]},mn=s=>{s=Math.max(0,Math.floor(s));const m=Math.floor(s/60),r=s%60;return m?m+'분'+(r?` ${r}초`:''):r+'초'},ck2=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const vSet=o=>{for(const k of['on','rem','wk','ex','base','nx','why'])if(k in o)VO[k]=o[k]},vNx=()=>VO.nx?`${dN(VO.nx)}에 다시 20분이 생겨요.`:'4주마다 20분이 새로 생겨요.';
async function voGet(){try{const r=await NET.call('vo',{},20000);if(r.s!=200)throw 0;vSet(r.j);AI.on=true;AI.w=0}catch(e){AI.w=0}if(S.rc=='vo'&&!VO.st||S.rc=='vp')draw()}
const VW={get time(){return'목소리로 말하는 시간을 다 썼어요. '+vNx()},day:'오늘은 많이 연습했어요. 내일 다시 해요.',month:'이번에 쓸 수 있는 목소리 시간을 다 썼어요. 천천히 연습하기는 그대로 할 수 있어요.',wait:'조금 전 대화를 정리하고 있어요. 1분쯤 뒤에 다시 눌러 주세요.',off:'지금은 목소리로 말할 수 없어요. 천천히 연습하기로 해 보세요.',err:'연결되지 않았어요. 잠시 뒤에 다시 해 주세요.',mic:'마이크를 쓸 수 없어요. 브라우저의 사이트 설정에서 마이크를 허용해 주세요.'};
/* 시험까지 목소리 시간이 얼마나 더 필요한지. 기준: 시험의 각 부분을 네 번씩(VT). 천천히 연습한 것도 한 번으로 센다(S.sn[묶음]=[부분마다 마친 횟수]).
   m 과제마다 가장 길게 걸리는 시간으로 센 분, h 지금 남은 시간과 시험 전에 4주마다 새로 생기는 시간, s 모자란 분. 사라고 권하지 않는다 */
const VT=4,vNd=()=>{const k=spX(),X=xD(),d=CD();if(S.pu!='ex'||!k||X==null||X<=d||!VO.on||!SP[k]?.a)return null;
 const l=SP[k].t.map((_,i)=>[Math.max(0,VT-(S.sn[k]?.[i]||0)),Math.max(...spA(k,i).map(z=>z.x))]),m=Math.ceil(l.reduce((a,x)=>a+x[0]*x[1],0)/60),f=VO.nx&&VO.nx<X?1+Math.floor((X-1-VO.nx)/28):0,h=Math.floor((VO.rem+VO.base*f)/60);
 return{k,d:X-d,n:l.reduce((a,x)=>a+x[0],0),m,f,h,s:Math.max(0,m-h)}},
vNp=()=>{const o=vNd();if(!o)return'';const row=(t,v)=>`<p><span>${t}</span><b>${v}</b></p>`;
 return`<h2>시험까지 필요한 시간</h2><div class="g2">${row(VX[o.k]+' 시험',dL(o.d))}${row('더 하면 좋은 연습',o.n+'번')}${o.n?row('목소리로 다 하면',`최대 ${o.m}분`)+row('시험 전에 쓸 수 있는 시간',o.h+'분'):''}</div><p class="ty" style="margin-top:12px">${!o.n?'모든 부분을 네 번씩 연습했어요. 시간을 더하지 않아도 돼요.':!o.s?`지금 있는 시간${o.f?'과 앞으로 생길 시간':''}으로 충분해요. 더하지 않아도 돼요.`:`최대 ${o.s}분이 더 필요해요. 그만큼은 천천히 연습하기로 해도 돼요.`}</p><p class="sm" style="margin-top:8px">시험의 각 부분을 네 번씩 말해 보는 것을 기준으로, 과제마다 가장 길게 걸리는 시간으로 계산했어요. 천천히 연습한 것도 한 번으로 세요.</p>`};
/* 목소리 연습의 이름, 과제 고르기, 말하는 동안, 끝난 뒤 */
function voRow(){return`<li>${b('rc','vo',`<span>말하기 연습<small>${VX[spK()]}${VO.on?VO.rem>59?` · 목소리로 ${mn(VO.rem)} 남았어요`:' · 목소리 시간을 다 썼어요':''}</small></span>${RT}`)}</li>`}
/* 위쪽의 시간: 대화는 남은 시간, 혼자 말할 때는 말한 시간과 목표, TestDaF는 남은 말하기 시간 */
const vAl=()=>VO.Z?.y=='m'&&!VO.ph,vTm=()=>{const V=VO,s=vx?.sp?Math.floor((Date.now()-vx.sp)/1e3):0;return vAl()?V.k=='tdf'?`말할 시간 <b>${ck2(Math.max(0,V.Z.z-s))}</b>`:`말한 시간 <b>${ck2(s)}</b> · 목표 ${mn(V.Z.z)}${V.left<46?` · 남은 시간 <b>${ck2(V.left)}</b>`:''}`:`남은 시간 <b>${ck2(V.left)}</b>`};
function voT(){const V=VO,Z=V.Z,t=spH(V.k,Z),al=vAl(),e=V.fb?.e||[];
 if(V.st==1)return`<div class="home">${say0('상대를 연결하고 있어요. 말하는 동안 저는 조용히 기다릴게요.')}<p class="k">${t[0]}</p><h1 tabindex="-1">${H(t[1])}</h1>${wait('마이크를 허용해 주세요.')}</div>`;
 if(V.st==2)return`<p class="sm" role="timer" id="vt">${vTm()}</p><h1 tabindex="-1">${H(t[1])}</h1><p class="vs" id="vs" role="status"></p><div class="ps" lang="de" id="vl">${H(V.m.filter(x=>x[0]=='P').at(-1)?.[1]||'')}</div>${shU(Z,1)}<div class="vbn">${b(al?'vf':'ve','',al?'다 말했어요':'대화 마치기','go')}</div>`;
 const K=`<p class="k">${VX[V.k]}${evD(V.k)?'':' 말하기 '+SP[V.k].t[Z.b][0]} · ${H(Z.k||SP[V.k].t[Z.b][1])}</p>`,bk='',us=`<p class="sm" style="margin-top:18px">이번에 ${mn(V.used)} 썼어요. 목소리 시간은 ${mn(V.rem)} 남았어요.</p>`;
 if(V.st==3)return bk+K+`<h1 tabindex="-1">채점 기준에 맞춰 평가하고 있어요</h1>${say0(V.rec?'기다리는 동안 내 말을 다시 들어 보세요.':'말한 것을 처음부터 다시 읽고 있어요.')}${wait('20초쯤 걸려요.')}${V.rec?'<h2>내 녹음</h2>'+rkV(V.rec):''}`;
 const R=V.R;if(R?.r)return bk+K+`<h1 tabindex="-1">${rpH(R)}</h1>${say0(H(R.r.good))}${evU(R)}${evA()}${evR()}${goB('vn','','마치기')}<div>${b('va','','다음 과제 보기','lk')}</div><div class="xd">${tlU(V.m)}</div>${us}`;
 return bk+K+`<h1 tabindex="-1">${V.n>11?'평가를 아직 받지 못했어요':V.n>5?'말하기 연습을 마쳤어요':'같은 과제를 한 번 더 해 봐요'}</h1>${say0(V.n>11?R?.id?'대화는 저장해 두었어요. 언제든 평가받을 수 있어요.':'끝까지 말한 것만으로도 좋은 연습이에요.':V.n?'조금 더 길게 말하면 채점 기준에 맞춰 평가해 드릴게요.':'이번에는 말소리가 들리지 않았어요.')}${er1(V.fe)}${V.n>11&&AI.on?`<div>${b('vr','','평가 다시 받기','lk')}</div>`:''}${V.rec?'<h2>내 녹음</h2>'+rkV(V.rec):''}${goB('vn','','마치기')}<div>${b('va','',V.n>5?'다음 과제 보기':'다시 하기','lk')}</div>${V.n?`<div class="xd">${tlU(V.m)}</div>`:''}${us}`}
function voUI(){const V=VO;if(V.st)return voT();const k=spK(),o=spO(k);
 if(!o)return h2('말하기 연습',SP[k].er?erT:'과제를 가져오고 있어요.')+(SP[k].er?goB('vl','','다시 불러오기'):wait(''));
 const Z=spT(k),t=spH(k,Z),p=Z.b,m=Z.y=='m',td=k=='tdf',ok=V.on&&V.rem>59,sh=V.rem+20<Z.x,nd=vNd(),x=spX(),my=S.sx?.[1]!=spB(),w=S.vw,go1=w&&w.k==k&&w.i==Z.i&&w.st==1&&(w.m.length>1||w.t);
 CH=m?[['어떻게 시작해요?','첫 문장을 어떻게 시작하면 좋아요?'],['쓸 만한 표현은요?','이 과제에서 쓸 만한 독일어 표현을 알려 주세요']]:[['첫마디를 어떻게 해요?','상대가 말을 걸면 첫마디를 어떻게 하면 좋아요?'],['쓸 만한 표현은요?','이 상황에서 쓸 만한 독일어 표현을 알려 주세요']];
 if(x===''&&my)say0(`${S.L.ex} ${S.L.goal} 말하기 문제는 아직 없어요. 같은 수준의 일상 회화를 먼저 보여 드려요.`);
 say0(rpTip(k,p));say0(H(Z.u));
 const inf=[td?`실제 시험의 준비 시간은 ${mn(Z.v)}, 말하는 시간은 ${mn(Z.z)}예요. 준비가 되면 시작하세요.`:m?`${mn(Z.z)}쯤 말하면 돼요. 다 말한 뒤에는 상대가 질문을 해요.`:'',o.pr?`실제 시험에서는 먼저 ${mn(o.pr)} 동안 준비해요.`:'',ok?sh?`끝까지 하려면 ${mn(Z.x)}쯤 걸려요. 지금은 ${mn(V.rem)} 남아서 중간에 끝날 수 있어요.`:`길면 ${mn(Z.x)}쯤 걸려요. 목소리 시간은 ${mn(V.rem)} 남았어요.`:'','과제와 상관없는 이야기가 이어지면 대화가 끝나요.',ok?'내 말은 이 기기에만 녹음해 두고, 30일이 지나면 지워요.':''].filter(Boolean);
 return`${''}<p class="k">${t[0]}</p><h1 tabindex="-1">${H(t[1])}</h1>`+(o.t.length>1?`<div class="ch pcs" role="group" aria-label="연습할 부분">${o.t.map((y,i)=>b('vb',i,y[0],'',`aria-pressed="${i==p}" aria-label="${y[0]}, ${y[1]}"`)).join('')}</div>`:'')+shU(Z)+xpU(Z)+er1(V.no)
 +(AI.w?wait('남은 말하기 시간을 확인하고 있어요.'):!AI.on?`<div class="fb y"><p>${offT()}</p></div>${goB('vt','','다시 연결하기')}`:ok?goB('vg','','목소리로 시작하기','시작'):`<div class="fb y"><p>${V.on?VW[V.why]||VW.time:VW.off}${nd?.n&&(!V.why||V.why=='time')?nd.s?` 시험 전에 모두 연습하려면 최대 ${nd.s}분이 더 필요해요.`:' 시험까지는 앞으로 생길 시간으로 충분해요.':''}</p></div>${AI.on?goB('vw','',go1?'이어서 연습하기':'천천히 연습하기'):''}`)
 +(ok&&AI.on?`<div style="margin-top:12px">${b('vw','',`<span>${go1?'하던 연습 이어서 하기':'천천히 연습하기'}<small>말하거나 글로 써요. 목소리 시간을 쓰지 않아요</small></span>${RT}`,'o')}</div>`:'')
 +`<div style="margin-top:14px">${spA(k,p).length>1?b('vc','','다른 과제로 하기','lk'):''}</div><div>${b('rc','vs','다른 시험이나 일상 주제로 바꾸기','lk')}</div>${!ok||sh||nd?.s?`<div>${b('rc','vp','말하기 시간 자세히 보기','lk')}</div>`:''}<p class="sm" style="margin-top:14px">${inf.join(' ')}</p>`}
function vsUI(){const k=spK(),x=spX();return h2('무엇을 연습할까요?',x?'여기서는 말하기 연습만 바뀌어요. 공부 계획의 목표는 그대로예요.':x===''?`${S.L.ex} ${S.L.goal} 말하기 문제는 아직 없어요. 같은 수준의 일상 회화나 다른 시험을 골라 보세요.`:'시험 날짜가 없어서 일상 회화를 먼저 보여 드려요. 시험 문제를 골라도 돼요.','vo')
 +VG.map(([t,a])=>`<h2>${t}</h2><div class="ch pcs" role="group" aria-label="${t}">${a.map(v=>b('vk',v,VX[v].replace(/^(괴테|telc|일상 회화) /,''),'',`aria-pressed="${v==k}" aria-label="${VX[v]}"`)).join('')}</div>`).join('')+'<p class="sm" style="margin-top:22px">ÖSD B1은 괴테 B1과 문제 형식이 같아요. TestDaF에서는 상대 없이 화면의 질문에 혼자 말해요.</p>'}
function vpUI(){const k=S.pu=='ex'&&spX();if(k)spO(k);return h2('말하기 시간',`목소리로 말할 수 있는 시간이 ${mn(VO.rem)} 남았어요.`,'vo')+(VO.nx?`<p class="sm">${vNx()} 한 번에 써도 되고 나눠 써도 돼요.</p>`:'')+vNp()}
/* 소리: 마이크를 16kHz로 바꿔 보내고, 받은 소리를 이어서 들려준다 */
let vx=null;
const b6=a=>{const u=new Uint8Array(a.buffer);let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
async function vGo(){const V=VO,k=spK(),D=SP[k];if(V.st==1||V.st==2||!D?.a)return;hush();const Z=spT(k);Object.assign(V,{k,Z,st:1,no:'',m:[],fe:'',used:0,n:0,ph:0,left:Z.x,R:null,rec:null,pi:null,e:'',at:0});draw(1);const x=vx={q:new Set,at:0,mute:0};
 const bad=k=>{if(vx!=x)return;vOff();V.st=0;V.no=VW[k]||VW.err;draw(1)};
 try{x.c=new(window.AudioContext||window.webkitAudioContext)();x.c.resume();x.s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){return bad('mic')}
 if(vx!=x){x.s.getTracks().forEach(k=>k.stop());x.c.close();return}
 let o;try{const r=await NET.call('vo',{x:Z.x},30000);o=r.j;vSet(o);if(r.s!=200)return bad(o.why)}catch(e){return bad('err')}
 if(vx!=x)return;
 const w=x.w=new WebSocket(o.url),to=setTimeout(()=>bad('err'),15000),send=x.send=m=>w.readyState==1&&w.send(JSON.stringify(m));
 const hl=()=>{const e=$('vs'),t=x.at>x.c.currentTime+.05?'상대가 말하고 있어요':'지금 독일어로 말해 보세요';if(e&&e.textContent!=t)e.textContent=t};
 w.onopen=()=>send({type:'conversation_initiation_client_data',conversation_config_override:{tts:{speed:NV[D.l][1]}},dynamic_variables:{start:Z.o,niveau:NV[D.l][0],aufgabe:Z.f}});
 /* 0.5초마다: 남은 시간, 상대의 첫 말이 끝난 때(x.sp, 여기부터 말한 시간을 센다), 40초 남았다고 상대에게 알리기, TestDaF의 말하기 시간이 끝났을 때 */
 const tick=()=>{const u=(Date.now()-x.t0)/1e3;V.left=Math.max(0,o.sec-Math.floor(u));if(!x.sp&&(x.ha?x.at<=x.c.currentTime+.05:u>12))x.sp=Date.now();
  if(!x.cu&&k!='tdf'&&o.sec>90&&V.left<41){x.cu=1;send({type:'contextual_update',text:'Hinweis: Die Zeit ist fast um.'})}
  if(k=='tdf'&&vAl()&&x.sp&&Date.now()-x.sp>=Z.z*1e3)draw(vFin());if(!V.left||x.fin&&Date.now()-x.fin>12e3)return vEnd(V.left?'done':'time');const a=$('vt');if(a)a.innerHTML=vTm();hl()};
 w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}
  if(m.type=='conversation_initiation_metadata'){clearTimeout(to);x.r=+(/pcm_(\d+)/.exec(m.conversation_initiation_metadata_event?.agent_output_audio_format)||[,16000])[1];V.st=2;V.left=o.sec;x.t0=Date.now();V.at=NOW();x.rk={c:x.c.currentTime,n:-1,m:[],p:[],l:[],t:[]};x.iv=setInterval(tick,500);vCap(x,send);draw(1)}
  else if(m.type=='ping')setTimeout(()=>send({type:'pong',event_id:m.ping_event?.event_id}),Math.min(m.ping_event?.ping_ms||0,2000));
  else if(m.type=='audio'){const s=m.audio_event?.audio_base_64;if(s)vPlay(x,s)}
  else if(m.type=='interruption')vStop(x);
  else if(m.type=='user_transcript'){const s=(m.user_transcription_event?.user_transcript||'').trim();if(/\p{L}/u.test(s)&&!(x.ft&&/^ich bin fertig\.?$/i.test(s))){V.m.push(['S',s]);x.rk?.t.push([V.m.length-1,x.rk.n])}}
  else if(m.type=='agent_response'){const s=(m.agent_response_event?.agent_response||'').replace(/\b(skip_turn|end_call)\b\s*(\{[^}]*\}|\([^)]*\))?/g,'').replace(/\[[^\]]{1,40}\]/g,'').trim();if(/\p{L}/u.test(s)){V.m.push(['P',s]);const a=$('vl');if(a)a.textContent=s;if(vAl()&&k!='tdf'&&V.m.length>2&&/\?/.test(s)&&!/bist du fertig/i.test(s)){V.ph=1;draw()}/* 여기부터 상대의 질문(V.pi) */if(V.ph&&V.pi==null)V.pi=V.m.length-1}}};
 w.onclose=c=>{clearTimeout(to);if(vx!=x)return;if(V.st==2)setTimeout(()=>vx==x&&vEnd(c?.code>1000&&c.code!=1005?'disconnect':'done'),Math.min(9e3,Math.max(0,(x.at-x.c.currentTime)*1e3)));else bad('err')}}
async function vCap(x,send){const src=x.c.createMediaStreamSource(x.s),z=x.c.createGain();z.gain.value=0;z.connect(x.c.destination);let bf=[],n=0;const R=x.c.sampleRate/16000;
 const got=(f,t)=>{bf.push(f);n+=f.length;if(n<x.c.sampleRate*.1)return;const a=new Float32Array(n);let i=0;for(const y of bf){a.set(y,i);i+=y.length}const L=Math.floor(n/R),o=new Int16Array(L);for(let j=0;j<L;j++){const p=Math.floor(j*R),q=Math.max(p+1,Math.floor((j+1)*R));let s=0;for(let k=p;k<q;k++)s+=a[k]||0;s=Math.max(-1,Math.min(1,s/(q-p)));o[j]=s*32767}rkM(x,o,t==null?null:t+(f.length-n)/x.c.sampleRate);const u=a.slice(Math.floor(L*R));bf=u.length?[u]:[];n=u.length;send({user_audio_chunk:b6(o)})};
 try{await x.c.audioWorklet.addModule(URL.createObjectURL(new Blob(["registerProcessor('nc',class extends AudioWorkletProcessor{process(i){const c=i[0]&&i[0][0];if(c)this.port.postMessage([currentTime,c.slice(0)]);return true}})"],{type:'application/javascript'})));if(vx!=x)return;const k=new AudioWorkletNode(x.c,'nc');k.port.onmessage=e=>got(e.data[1],e.data[0]);src.connect(k);k.connect(z)}
 catch(e){if(vx!=x)return;const k=x.c.createScriptProcessor(4096,1,1);k.onaudioprocess=e=>got(e.inputBuffer.getChannelData(0).slice(0));src.connect(k);k.connect(z)}}
function vPlay(x,s){x.ha=1;const d=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),i=new Int16Array(d.buffer,0,d.length>>1);if(!i.length)return;const a=x.c.createBuffer(1,i.length,x.r),c=a.getChannelData(0);for(let k=0;k<i.length;k++)c[k]=i[k]/32768;const n=x.c.createBufferSource();n.buffer=a;n.connect(x.c.destination);x.at=Math.max(x.at,x.c.currentTime+.06);n.start(x.at);x.rk?.p.push([x.at,i,x.r]);x.at+=a.duration;x.q.add(n);n.onended=()=>x.q.delete(n)}
const vStop=x=>{for(const p of x.rk?.p||[])if(p[3]==null&&p[0]+p[1].length/p[2]>x.c.currentTime)p[3]=x.c.currentTime;for(const n of x.q)try{n.stop()}catch(e){}x.q.clear();x.at=0};
function vOff(){const x=vx;vx=null;if(!x)return;clearInterval(x.iv);if(x.c)vStop(x);try{x.w?.close(1000)}catch(e){}x.s?.getTracks().forEach(t=>t.stop());try{x.c?.close()}catch(e){}return x}
/* 혼자 말하는 과제에서 「다 말했어요」: 상대에게 알리면 질문을 시작한다. TestDaF는 여기서 끝난다 */
function vFin(){const V=VO,x=vx;if(!x||V.st!=2||V.ph)return;V.ph=1;x.ft=Date.now();x.send({type:'user_message',text:'Ich bin fertig.'});if(V.k=='tdf')x.fin=x.ft;return 1}
/* 마치기. e 까닭: user 내가, time 시간이 다 됨, done 끝까지 마침, disconnect 끊김. 화면을 먼저 바꾸고 나서 녹음을 만든다 */
async function vEnd(e='user'){const V=VO,x=vOff();if(!x||V.st!=2)return;const m=V.m,u=Math.round((Date.now()-x.t0)/1e3);V.used=u;V.e=e;V.rem=Math.max(0,V.rem-u);V.n=m.filter(y=>y[0]=='S').map(y=>y[1]).join(' ').split(/\s+/).filter(Boolean).length;
 if(V.n>5){spN(V.k,1);day()}const on=V.n>11;V.st=on?3:4;rdy('vo');if(on){await zz(30);if(V.m!=m)return;V.rec=rkB(x.rk);rdy('vo');await vRp()}setTimeout(voGet,6e3)}
async function vRp(){const V=VO,m=V.m;V.st=3;V.fe='';try{await repO();const B=await sbO(V.k);if(V.m!=m)return;if(!V.R)V.R={id:0,q:REP.neu(B,SP[V.k],V.k,V.Z,{m,ph:V.k=='tdf'?null:V.pi,at:V.at,sec:V.used,how:'v',st:'P',end:V.e}),r:null,er:'',w:0,rec:V.rec};await rpGo(V.R);if(V.m!=m)return;V.fe=V.R.er}catch(e){if(V.m!=m)return;V.fe=ERN}V.st=4;if(S.rc=='vo')rkS();rdy('vo')}
const vCl=()=>{VO.st=0;VO.m=[];VO.Z=VO.R=VO.rec=null;spE()};
Object.assign(A0,{vg(){vGo()},ve(){if(vx?.ft&&Date.now()-vx.ft<900)return;vEnd()},vf:vFin,vr(){hush();vRp();return 1},vn(){hush();vCl();toBoard()},va(){hush();vCl();return 1},
 vb(i){S.sr=null;spS(spK())[0]=+i;spE()},vc(){const k=spK(),i=spT(k).i;spN(k);if(spT(k).i==i)spN(k);spE();return 1},vt(){AI.w=1;voGet();return 1},vk(v){S.sr=null;S.sx=v==spD()?null:[v,spB()];spE();S.rc='vo';return 1},vl(){for(const k in SP)if(SP[k].er)delete SP[k];return 1},
 vw(){const k=spK(),Z=spT(k),v=S.vw;hush();spE();if(!(v&&v.k==k&&v.i==Z.i&&v.st==1&&(v.m.length>1||v.t))){S.vw={k,i:Z.i,st:1,m:[['P',Z.o,'']],t:''};setTimeout(()=>say(Z.o),80)}S.rc='vw';return 1},vwx(v){S.vw=null;spE();S.rc=v;return 1}});
addEventListener('pagehide',()=>{vOff();rkS()});

/* ── 내 녹음: 목소리 연습의 소리를 이 기기에만 둔다(서버에 저장하지 않는다). 새것 10개까지 두고 30일이 지나면 지운다 ──
   마이크와 상대의 소리를 같은 시간 자리에 놓고 하나로 합친 뒤 줄인다(16kHz, 8비트 μ-law, 1분에 약 1MB).
   대화하는 동안 모으는 것 x.rk: c 시작한 때(초), n 지금까지의 길이(표본 수), m [[자리, 소리]…] 마이크, l [[자리, 크기]…] 0.1초마다의 크기, p [[시작한 때, 소리, 속도, 끊긴 때]…] 상대, t [[말의 번호, 글이 온 자리]…]
   녹음 하나: d 줄인 소리, s {말의 번호: [[시작, 끝]…]} 학생의 말소리가 있는 자리 */
let muE,muD;
const muT=()=>{if(muE)return;muE=new Uint8Array(65536);muD=new Int16Array(256);for(let i=0;i<65536;i++){let s=i>32767?i-65536:i,e=7;const g=s<0?128:0;s=Math.min(32635,Math.abs(s))+132;while(e&&!(s&1<<e+7))e--;muE[i]=~(g|e<<4|s>>e+3&15)&255}for(let i=0;i<256;i++){const u=~i&255,m=((u&15)<<3)+132<<(u>>4&7);muD[i]=u&128?132-m:m-132}},
/* t: 이 소리가 시작한 때. 모르면(오래된 브라우저) 지금 시각으로 어림한다. 소리가 빠진 동안은 비워 둔다 */
rkM=(x,o,t)=>{const k=x.rk;if(!k)return;const e=Math.round(((t??x.c.currentTime-o.length/16e3)-k.c)*16e3);if(k.n<0||e-k.n>(t==null?6400:800))k.n=Math.max(0,e);k.m.push([k.n,o]);let s=0;for(let i=0;i<o.length;i+=4)s+=o[i]*o[i];k.l.push([k.n,Math.sqrt(s*4/o.length)]);k.n+=o.length};
function rkB(k){if(!k)return null;muT();let n=Math.max(0,k.n);const P=k.p.map(([t,i,r,c])=>{const a=Math.max(0,Math.round((t-k.c)*16e3)),q=r/16e3,l=Math.max(0,Math.floor(Math.min(i.length/q,c==null?1e9:(c-t)*16e3)));n=Math.max(n,a+l);return[a,i,q,l]});
 if(!n)return null;const o=new Int16Array(n),d=new Uint8Array(n),s={};for(const[a,y]of k.m)o.set(y,a);
 for(const[a,i,q,l]of P)for(let j=0;j<l;j++){const v=o[a+j]+i[q==1?j:Math.floor(j*q)]*.8;o[a+j]=v>32767?32767:v<-32768?-32768:v}
 for(let j=0;j<n;j++)d[j]=muE[o[j]&65535];
 /* 학생의 말소리: 조용할 때보다 분명히 크고, 상대가 말하던 때가 아닌 곳. 0.25초보다 짧은 쉼은 이어진 말로 본다 */
 const L=k.l.map(y=>y[1]).sort((a,b)=>a-b),q=f=>L[Math.floor((L.length-1)*f)]||0,th=Math.max(60,Math.min(q(.2)*3,q(.9)*.5),q(.9)*.12),pp=a=>P.some(p=>a+800>=p[0]&&a+800<p[0]+p[3]);let z=0;
 for(const[i,e]of k.t){const g=[];for(const[a,v]of k.l){if(a<z||a>=e||v<th||pp(a))continue;const y=g.at(-1);if(y&&a-y[1]<4000)y[1]=a+1600;else g.push([a,a+1600])}z=e;if(g.length)s[i]=g}
 return{d,s}}
/* 고칠 문장 q가 녹음의 어디인지 [시작, 끝](초). 글에서 문장이 있는 자리를 그 말의 소리 나는 시간에 견주고, 가까운 쉬는 곳에 맞춘다. 6초보다 짧은 말은 통째로 들려준다 */
const rkN=t=>String(t||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function rkW(r,m,q){const a=rkN(q),M=[];let T='';if(!r||!a)return null;m.forEach((x,i)=>{const t=x[0]=='S'&&rkN(x[1]);if(!t)return;if(T)T+=' ';M.push([i,T.length,t.length]);T+=t});
 const p=(' '+T+' ').indexOf(' '+a+' ');if(p<0)return null;
 const at=(c,e)=>{const y=M.find(y=>e?c<=y[1]+y[2]:c<y[1]+y[2])||M.at(-1),g=r.s[y[0]];if(!g)return null;const D=g.reduce((n,x)=>n+x[1]-x[0],0);if(D<96e3)return e?g.at(-1)[1]:g[0][0];
  let w=Math.min(1,Math.max(0,(c-y[1])/y[2]))*D,v=g.at(-1)[1];for(const x of g){if(w<=x[1]-x[0]){v=x[0]+w;break}w-=x[1]-x[0]}
  const c2=g.map(x=>x[e]).sort((a,b)=>Math.abs(a-v)-Math.abs(b-v))[0];return Math.abs(c2-v)<19200?c2:v+(e?9600:-8000)},A=at(p,0),E=at(p+a.length,1);
 return A==null||E==null||E<=A?null:[Math.max(0,A/16e3-.25),Math.min(r.d.length,E+4800)/16e3]}
/* 이 기기의 저장소(IndexedDB). 쓸 수 없으면 지금 화면에서만 들을 수 있다 */
const rkD=(f,m='readwrite')=>new Promise((y,n)=>{let q;try{q=indexedDB.open('soda-coach-rec',1)}catch(e){return n(e)}q.onupgradeneeded=()=>q.result.createObjectStore('r',{keyPath:'id'}).createIndex('at','at');q.onerror=()=>n(q.error);
 q.onsuccess=()=>{const d=q.result,t=d.transaction('r',m),z=f(t.objectStore('r'));let r;if(z)z.onsuccess=()=>r=z.result;t.oncomplete=()=>{d.close();y(r)};t.onerror=t.onabort=()=>{d.close();n(t.error)}}}),
/* 정리: 30일이 지난 것, 새것 10개 밖의 것, 리포트가 지워진 것(ids 지금 있는 리포트. 방금 만든 더 새 번호는 건드리지 않는다) */
rkX=async ids=>{const a=await rkD(o=>o.index('at').getAllKeys(),'readonly'),o=await rkD(o=>o.index('at').getAllKeys(IDBKeyRange.upperBound(NOW()-2592e6)),'readonly'),m=Math.max(0,...(ids||[])),x=new Set([...o,...a.slice(0,-10),...(ids?a.filter(k=>k<=m&&!ids.includes(k)):[])]);if(x.size)await rkD(o=>{for(const k of x)o.delete(k)})},
rkP=async R=>{await rkD(o=>o.put({id:R.id,at:R.q.at,...R.rec}));await rkX()},
rkG=async R=>{const r=await rkD(o=>o.get(R.id),'readonly').catch(()=>null);return r&&r.at==R.q.at?{d:r.d,s:r.s}:null};
/* 듣기. 화면을 다시 그려도 끊기지 않게 소리 하나를 계속 쓴다. RA: r 지금 녹음, u 주소, e 여기까지만 듣기(초, 없으면 끝까지), i 몇 번째 고칠 문장인지, g 막대를 잡고 있는지 */
const ra=new Audio(),RA={r:null,u:'',e:null,i:-1,t:0,g:0};ra.preload='auto';
const rkU=d=>{muT();const n=d.length,f=new ArrayBuffer(44+n*2),v=new DataView(f),t=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0))),u=(o,x)=>v.setUint32(o,x,true),h=(o,x)=>v.setUint16(o,x,true),o=new Int16Array(f,44);t(0,'RIFF');u(4,36+n*2);t(8,'WAVEfmt ');u(16,16);h(20,1);h(22,1);u(24,16e3);u(28,32e3);h(32,2);h(34,16);t(36,'data');u(40,n*2);for(let i=0;i<n;i++)o[i]=muD[d[i]];return URL.createObjectURL(new Blob([f],{type:'audio/wav'}))},
rkL=r=>{if(RA.r==r)return;ra.pause();if(RA.u)URL.revokeObjectURL(RA.u);RA.r=r;RA.e=null;RA.i=-1;ra.src=RA.u=rkU(r.d)},
rkI=()=>{const p=ra.paused||RA.i>-1;return`${p?PLAY:STOP}<span>${p?'내 녹음 듣기':'멈추기'}</span><small id="rkt">${ck2(Math.floor(ra.currentTime))} / ${ck2(Math.round((RA.r?.d.length||0)/16e3))}</small>`},
rkE=(i,p)=>`${p?STOP:PLAY}<span>${p?'멈추기':'내 말 듣기'}</span>`,
rkV=r=>{rkL(r);return`<div class="rk">${b('rkp','',rkI(),'pl')}<input type="range" id="rks" min="0" max="${Math.ceil(r.d.length/1600)}" value="${Math.round(ra.currentTime*10)}" aria-label="녹음에서 듣는 곳" aria-valuetext="${mn(ra.currentTime)}"></div>`},
rkT=()=>{if(RA.e!=null&&ra.currentTime>=RA.e&&!ra.paused)ra.pause();const t=$('rkt'),s=$('rks');if(t)t.textContent=`${ck2(Math.floor(ra.currentTime))} / ${ck2(Math.round((RA.r?.d.length||0)/16e3))}`;if(s&&!RA.g){s.value=Math.round(ra.currentTime*10);s.setAttribute('aria-valuetext',mn(ra.currentTime))}},
rkR=()=>{const e=document.querySelector('[data-a=rkp]');if(e)e.innerHTML=rkI();for(const e of document.querySelectorAll('[data-a=rke]'))e.innerHTML=rkE(0,!ra.paused&&RA.i==e.dataset.v)},
rkGo=(a,e,i)=>{hush();RA.e=e;RA.i=i;if(a!=null)ra.currentTime=a;ra.play().catch(()=>{})};
function rkS(){if(!ra.paused)ra.pause()}
for(const e of['play','pause','ended'])ra.addEventListener(e,()=>{clearInterval(RA.t);if(!ra.paused)RA.t=setInterval(rkT,60);else if(RA.i>-1){RA.i=-1;RA.e=null}rkT();rkR()});
document.addEventListener('input',e=>{if(e.target.id!='rks')return;if(RA.i>-1){RA.i=-1;RA.e=null}ra.currentTime=e.target.value/10;rkT()});
for(const e of['pointerdown','pointerup','pointercancel'])document.addEventListener(e,x=>{RA.g=e=='pointerdown'&&x.target.id=='rks'});
/* ── 말하기 평가와 리포트: 학원 수강생이 받는 「SODA 말하기 결과」와 같은 기준, 같은 모양 ──
   목소리 연습은 끝날 때마다 평가하고(일감 rep), 천천히 연습한 것은 학생이 누를 때만 평가한다(일감 rept). 기록과 평가는 서버(rp)에 학생이 지울 때까지 남고, 녹음은 이 기기에만 남는다.
   계산과 리포트 모양은 rep.js, 시험마다의 기준은 sp/b-*.json. 둘 다 쓸 때 불러온다.
   R 리포트 하나: id(저장 전이면 0), q 기록, r 평가, er 안 된 까닭, w 기다리는 중, rec 녹음(null 이 기기에 없음, undefined 아직 안 찾아봄), sg 고칠 문장이 녹음의 어디인지, v·vm 천천히 연습한 것과 그 대화.
   RN: 지금 보는 리포트와 돌아갈 곳 f(vo 목소리 연습이 끝난 화면, rpl 목록, vw 천천히 연습하기, '' 오늘의 과제) */
const SB={},RPM={},RPL={l:null,w:0,er:''},ERN='인터넷 연결을 확인하고 다시 해 주세요.',zz=t=>new Promise(y=>setTimeout(y,t));let RJ=null,RN={R:null,f:''};
const repO=()=>typeof REP!='undefined'?Promise.resolve():RJ||(RJ=new Promise((y,n)=>{const e=document.createElement('script');e.src=BASE+'rep.js'+VQ;e.onload=()=>y();e.onerror=()=>{RJ=null;e.remove();n(0)};document.head.append(e)})),
sbO=async k=>SB[k]||(SB[k]=await fetch(`${BASE}sp/b-${k}.json${VQ}`).then(r=>r.ok?r.json():Promise.reject(0))),
/* 서버의 리포트(rp). op: list, get, neu, auf, weg */
rpF=async(op,o={})=>{const r=await NET.call('rp',{op,...o},op=='auf'?100000:20000);return{...r.j,st:r.s}},
/* 새 평가가 오면: 다음에 먼저 할 것은 같은 부분을 다시 시작할 때 코치가 말한다. S.sl[묶음/부분]=[가장 낮은 항목, 할 것, 연습한 때] */
rpN=R=>{const q=R.q,k=q.k+'/'+q.b;if(S.sl[k]?.[2]>=q.at)return;const e=REP.aus(q,R.r),t=REP.tief(q,e);S.sl[k]=[t<0?'':q.r[t][2],String(R.r.m||'').slice(0,300),q.at]},
rpTip=(k,p)=>{const t=S.sl[k+'/'+p];return t?.[1]?`${t[0]?`지난번에는 「${H(t[0])}」 항목이 가장 낮았어요.`:'지난번에는 모든 항목이 가장 높은 등급이었어요.'} ${H(t[1])}`:''},
/* 지금 연습하는 시험에서 가장 최근에 가장 낮았던 항목 */
rpLow=()=>{const k=spK()+'/',a=Object.entries(S.sl).filter(x=>x[0].startsWith(k)).sort((x,y)=>y[1][2]-x[1][2])[0];return a?a[1][0]:''};
/* 저장하고 평가받는다. 저장한 것은 평가가 안 되어도 남는다. 다른 창에서 이미 평가하고 있거나, 휴대폰이 잠깐 끊겼으면 기다렸다가 다시 묻는다(서버는 한 번만 평가한다) */
async function rpGo(R){R.w=1;R.er='';try{ if(!R.id){const a=await rpF('neu',{q:R.q});if(!a.id)throw 0;R.id=a.id;R.q.no=a.no;R.q.pv=a.pv;RPM[R.id]=R;RPL.l=null;if(R.v&&R.v.m==R.vm)R.v.ri=R.id;if(R.rec)rkP(R).then(()=>{R.ns=0},()=>{R.ns=1})}
 if(!AI.on)R.er=WHY.off;else for(let n=0,f=0;;n++){let a;try{a=await rpF('auf',{id:R.id,in:REP.ein(R.q),co:C.S().who})}catch(e){if(++f>3)throw e;await zz(2500);continue}
  if(a.r){R.r=a.r;RPL.l=null;rpN(R);break}if(a.why!='busy'||n>24){R.er=WHY[a.why]||WHY.err;break}await zz(4e3)}
}catch(e){R.er=ERN}R.w=0}
/* 저장된 리포트 열기. 녹음은 지금 보는 것만 들고 있는다 */
async function rpO(id,f){const R=RPM[id]||(RPM[id]={id,q:null,r:null,er:'',w:0});for(const k in RPM)if(RPM[k]!=R&&RPM[k]!=VO.R)delete RPM[k].rec;RN={R,f};S.rc='rpr';S.d.rpd=S.d.evr=S.d.evm=S.d.vtr=false;R.er='';
 try{await repO();if(!R.q||!R.r&&!R.w){const a=await rpF('get',{id});if(a.st!=200)throw a.st;R.q=a.q;if(a.r){R.r=a.r;rpN(R)}}}catch(e){R.er=e==404?'지워진 리포트예요.':'리포트를 가져오지 못했어요. '+ERN}
 if(R.q&&R.rec===undefined)R.rec=R.q.how=='v'?await rkG(R):null;if(RN.R==R)rdy('rpr')}
/* 천천히 연습한 것(v)을 평가받기 */
async function rpT(R){const v=R.v,m=R.vm,k=v.k,Z=spI(k,v.i);R.w=1;R.er='';try{await repO();const B=await sbO(k),i=Z.y=='m'&&k!='tdf'?m.findIndex((x,j)=>x[0]=='P'&&m.slice(0,j).some(y=>y[0]=='S')):-1;R.q=REP.neu(B,SP[k],k,Z,{m:m.map(x=>[x[0],x[1]]),ph:i<0?null:i,at:NOW(),sec:0,how:'w',st:'P',end:'done'});await rpGo(R)}catch(e){R.w=0;R.er=ERN}if(RN.R==R)rdy('rpr')}
async function rplG(){RPL.w=1;RPL.er='';try{const a=await rpF('list');if(!a.l)throw 0;RPL.l=a.l;if(a.l.length<200)rkX(a.l.map(x=>x.id)).catch(()=>{})}catch(e){RPL.er='리포트를 가져오지 못했어요. '+ERN}RPL.w=0;if(S.rc=='rpl')draw()}
async function rpDel(){const R=RN.R;R.dx='';try{const a=await rpF('weg',{id:R.id});if(a.st!=200)throw 0}catch(e){R.dx='지우지 못했어요. '+ERN;return draw()}
 rkS();rkD(o=>{o.delete(R.id)}).catch(()=>{});delete RPM[R.id];RPL.l=null;if(S.vw?.ri==R.id)S.vw.ri=0;if(VO.R==R)vCl();RN={R:null,f:''};S.rc='rpl';draw(1)}
/* 평가 결과: 목소리 연습이 끝난 화면과 저장된 리포트를 연 화면이 같이 쓴다 */
const rpQ=()=>S.rc=='vo'?VO.R:RN.R,evD=k=>k[1]=='-',rpNn=n=>String(n).replace(/^Teil (\d+)$/,'$1부').replace(/^Aufgabe (\d+)$/,'$1번'),rpK=q=>VX[q.k]+(evD(q.k)?'':' 말하기 '+H(rpNn(q.n)))+' · '+H(q.h||q.ko),
rpH=R=>{const e=REP.aus(R.q,R.r),t=REP.tief(R.q,e);return e.scores.every(s=>!s.grade)?'말하기 평가예요':t<0?'모든 항목에서 가장 높은 등급이에요':`「${H(R.q.r[t][2])}」 항목부터 올려 봐요`},
rpGr=q=>{const a=q.g[0],z=q.g.at(-1);return a=='A'?` A가 가장 높고 ${z}가 가장 낮아요.`:a=='B1'?' B1이 가장 높은 등급이에요.':a[0]=='T'?' TDN 5가 가장 높은 등급이에요.':''},
rpCh=E=>{CH=[...(E?WHQ:[]),['등급을 올리려면요?','가장 낮은 항목의 등급을 올리려면 무엇을 어떻게 연습하면 좋아요?']]};
function evU(R){const q=R.q,r=R.r,e=REP.aus(q,r),t=REP.tief(q,e),E=e.errors,pt=q.p||q.f;R.sg=E.map(x=>rkW(R.rec,q.m,x.original_de));rpCh(E.length);
 const it=(x,i)=>`<div class="ei"><p lang="de"><s>${H(x.original_de)}</s><br><b>${H(x.corrected_de)}</b></p><p class="sm">${H(x.why_ko)}</p><div class="tw">${R.sg[i]?b('rke',i,rkE(i,!ra.paused&&RA.i==i)):''}${b('tks',H(x.corrected_de),PLAY+'<span>바른 문장 듣기</span>')}</div></div>`;
 return`<ul class="gr">${e.scores.map((s,i)=>`<li${i==t?' class="lw"':''}><span>${H(q.r[i][2])}${i==t?'<small>가장 먼저 올릴 것</small>':''}</span><b>${H(s.grade||'-')}${pt&&s.points!=null?`<small>${q.r[i][3]}점 중 ${s.points}점</small>`:''}</b></li>`).join('')}</ul><p class="sm" style="margin-top:12px">${evD(q.k)?'SODA 기준으로':'공식 채점 기준에 맞춰'} 매긴 연습 등급이에요.${rpGr(q)} 발음은 평가하지 않아요.</p><div class="xd">${de('evr','이렇게 평가한 이유 보기',e.scores.map((s,i)=>`<p class="tl"><b>${H(q.r[i][2])} · ${H(s.grade||'-')}</b><span>${H(s.reason_ko)}</span></p>`).join(''))}</div>
 <h2>고칠 문장${E.length?` ${E.length}개`:''}</h2>${E.length?E.slice(0,3).map(it).join(''):'<p class="ty">고칠 문장이 없어요. 바르게 말했어요.</p>'}${E.length>3?`<div class="xd">${de('evm',`고칠 문장 ${E.length-3}개 더 보기`,E.slice(3).map((x,i)=>it(x,i+3)).join(''))}</div>`:''}${q.how!='v'||R.rec===undefined?'':`<h2>내 녹음</h2>${R.rec?rkV(R.rec)+`<p class="sm">${R.ns?'이 기기에 저장할 수 없어서 지금 이 화면에서만 들을 수 있어요.':'이 기기에만 저장했어요. 최근 10개를 30일까지 두어요.'}</p>`:'<p class="sm">이 기기에는 이 연습의 녹음이 없어요. 녹음은 연습한 기기에만 있고, 최근 10개를 30일까지 두어요.</p>'}`}${r.m?`<div class="fb y" style="margin-top:26px"><b>다음에 가장 먼저 할 것</b><p>${H(r.m)}</p></div>`:''}`}
const evA=()=>`<div style="margin-top:12px">${b('rpa','',`<span>같은 과제 한 번 더 하기<small>끝나면 지난번과 비교해 드려요</small></span>${RT}`,'o')}</div>`,evR=()=>`<div style="margin-top:12px">${b('rpv','',`<span>리포트 보기<small>과제 점검, 잘한 점, 쓰면 좋은 표현까지 모았어요</small></span>${RT}`,'o')}</div>`,
tlU=m=>de('vtr','방금 한 말 보기',m.map(x=>`<p class="tl"><b>${x[0]=='P'?'상대':'나'}</b><span lang="de">${H(x[1])}</span></p>`).join('')),
rpX=R=>de('rpd','이 리포트 지우기',`<p>평가와 대화 글${R.rec?', 이 기기의 녹음':''}을 함께 지워요. 지운 것은 되돌릴 수 없어요.</p>${er1(R.dx)}${b('rpd','','리포트 지우기','wn')}`),
rpB=t=>b('rpb','',LT+t,'bb');
/* 저장된 리포트를 연 화면 */
function rprUI(){const{R,f}=RN,q=R?.q;if(!R)return rplUI();const bk=rpB({rpl:'말하기 리포트'}[f]||BL.vo);
 if(R.w)return bk+`<h1 tabindex="-1">채점 기준에 맞춰 평가하고 있어요</h1>${say0('말한 것을 처음부터 다시 읽고 있어요.')}${wait('20초쯤 걸려요.')}`;
 if(!q)return`${bk}<h1 tabindex="-1">말하기 리포트</h1>${R.er?er1(R.er)+(/^지워진/.test(R.er)?'':goB('rpz','','다시 해 보기')):wait('불러오고 있어요.')}`;
 const k=`<p class="k">${kd(new Date(q.at))} · ${rpK(q)}</p>`;
 if(!R.r)return bk+k+`<h1 tabindex="-1">아직 평가받지 않은 연습이에요</h1>${say0(R.id?'대화는 저장해 두었어요. 언제든 평가받을 수 있어요.':'')}${er1(R.er)}${AI.on?goB('rpe','','평가받기'):''}${R.rec?'<h2>내 녹음</h2>'+rkV(R.rec):''}<div class="xd">${tlU(q.m)}${R.id?rpX(R):''}</div>`;
 return bk+k+`<h1 tabindex="-1">${rpH(R)}</h1>${say0(H(R.r.good))}${evU(R)}${f?evA():''}${goB('rpv','','리포트 보기')}`}
/* 리포트: 수강생이 받는 파일을 그대로 보여 준다. 화면의 모양과 섞이지 않게 따로 떼어 그린다(shadow root) */
function rptUI(){const R=RN.R,q=R?.q;if(!q)return rplUI();rpCh(1);const n=S.nm||'';return rpB('평가 결과')+`<h1 tabindex="-1">말하기 리포트</h1>${say0('SODA 수강생이 받는 것과 같은 리포트예요. 파일로 저장해 두거나 선생님께 보낼 수 있어요.')}${goB('rps','','파일로 저장하기','저장하기')}<div id="rpf"></div><div class="xd">${de('rpn','리포트에 이름 넣기',`<label class="dl">이름<input id="rpi" maxlength="40" autocomplete="name" value="${H(n)}"></label>${b('rpn','','이름 넣기','lk')}`)}${rpX(R)}</div>`}
const rpSh=()=>{const e=$('rpf'),R=RN.R;if(!e||!R?.q)return;const h=REP.datei(R.q,R.r,S.nm||'').html;e.attachShadow({mode:'open'}).innerHTML=`<style>${/<style>([^]*?)<\/style>/.exec(h)[1].replace(':root{',':host{').replace(/\bbody\{/g,'.rpb{')}</style><div class="rpb">${/<body>([^]*)<\/body>/.exec(h)[1]}</div>`};
/* 목록에서는 가장 낮은 항목 하나만 */
const rpLo=x=>{if(!x.s)return'아직 평가받지 않았어요';let b=-1,w=0;x.s.forEach((y,i)=>{const n=x.g.indexOf(y);if(n>w){w=n;b=i}});return b<0?'모두 가장 높은 등급':`가장 낮은 항목 ${H(x.c[b]||'')} ${H(x.s[b])}`};
function rplUI(){if(!RPL.l&&!RPL.w&&!RPL.er)rplG();const a=RPL.l;return h2('말하기 리포트',!a?'':a.length?'다시 보고 싶은 연습을 눌러 보세요. 처음과 비교해 봐도 좋아요.':'말하기 연습을 하면 평가와 리포트를 여기에 모아 둘게요.','vo')+(a?a.length?`<ul class="rl">${a.slice(0,60).map(x=>`<li>${b('rpo',x.id,`<span>${VX[x.k]||''}${evD(x.k)?'':' '+H(rpNn(x.n))} · ${H(x.h||x.ko)}<small>${kd(new Date(x.t))}${x.how=='w'?' · 천천히 연습':''} · ${rpLo(x)}</small></span>${RT}`)}</li>`).join('')}</ul>${a.length>60?'<p class="sm" style="margin-top:12px">가장 최근의 60개예요.</p>':''}`:goB('rc','vo','말하기 연습하러 가기','연습하러 가기'):RPL.er?er1(RPL.er)+goB('rpg','','다시 불러오기'):wait('불러오고 있어요.'))}
/* 코치가 평가를 알고 답하게 AI에게 함께 보내는 글. 길면 뒤쪽부터 잘리므로 평가를 앞에 둔다 */
const rpS=R=>{const q=R?.q;if(!q)return'말하기 리포트를 불러오는 중이다.';let t=`말하기 평가를 보는 중이다.\n시험: ${q.x} ${q.n} ${q.ko}\n수준: ${q.lv}\n`;if(R.r){const e=REP.aus(q,R.r);t+=`평가 (등급은 높은 것부터 ${q.g.join(', ')}):\n${e.scores.map((s,i)=>`- ${q.r[i][2]}: ${s.grade||'없음'}. ${s.reason_ko}`).join('\n')}\n고칠 문장:\n${e.errors.map(x=>`- ${x.original_de} → ${x.corrected_de} (${x.why_ko})`).join('\n')||'- 없음'}\n다음에 먼저 할 것: ${R.r.m||''}\n`}
 return t+`코치로서 한국어로 답한다. 독일어 예문은 수준(${q.lv})에 맞게 쓴다.\n과제:\n${q.bl.slice(0,1000)}\n대화:\n${cut(cvT(q.m),1800)}`};
Object.assign(A0,{rkp(){if(!ra.paused&&RA.i<0)ra.pause();else rkGo(null,null,-1)},rke(i){const g=rpQ()?.sg?.[i];if(!g)return;if(!ra.paused&&RA.i==i)ra.pause();else rkGo(g[0],g[1],+i)},
 rpo(v){hush();rpO(+v,'rpl');return 1},rpb(){hush();S.rc=S.rc=='rpt'&&RN.f!='vo'?'rpr':RN.f;return 1},rpv(){hush();if(S.rc=='vo')RN={R:VO.R,f:'vo'};S.d.rpd=S.d.rpn=false;S.rc='rpt';return 1},rpe(){const R=RN.R;hush();rpGo(R).then(()=>{if(RN.R==R)rdy('rpr')});return 1},
 rpz(){const{R,f}=RN;if(R.v)rpT(R);else rpO(R.id,f);return 1},rpg(){RPL.er='';return 1},rpd(){rpDel()},rpn(){S.nm=$('rpi').value.trim();S.d.rpn=false},
 rps(){const f=REP.datei(RN.R.q,RN.R.r,S.nm||''),u=URL.createObjectURL(new Blob([f.html],{type:'text/html'})),a=document.createElement('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)},
 /* 같은 과제 한 번 더: 다음에 할 과제의 자리는 그대로 두고 이번만 그 과제를 연다(S.sr=[묶음, 과제]) */
 rpa(){const q=rpQ().q;hush();S.sx=q.k==spD()?null:[q.k,spB()];if(S.rc=='vo'||VO.st>2)vCl();if(S.vw?.ri&&S.vw.ri==RN.R?.id)S.vw=null;S.sr=[q.k,q.i];RN={R:null,f:''};S.rc='vo';AI.w=0;voGet();return 1},
 /* 천천히 연습한 것: 처음이면 평가받고, 이미 받았으면 결과를 연다 */
 tkr(){const v=tkV(),f='vw';hush();if(v.ri){rpO(v.ri,f);return 1}const R={id:0,q:null,r:null,er:'',w:1,rec:null,v,vm:v.m};RN={R,f};S.rc='rpr';rpT(R);return 1}});

/* ── 코치 페이지와 잇기 ── */
/* 코치에게 물을 때 함께 보내는 글 */
const ctx=()=>/^rp[rt]$/.test(S.rc)?rpS(RN.R):S.rc=='vo'&&VO.R?.r?rpS(VO.R):S.rc=='rpl'?'말하기 리포트의 목록.':spSc();
function spSc(){const vo=S.rc!='vw',v=vo?VO.st?VO:null:tkV(),k=v?.st?v.k:spK();if(!SP[k]?.a)return'말하기 연습의 과제를 불러오는 중이다.';const Z=v?.st?vo?VO.Z:spI(k,v.i)||spT(k):spT(k),m=v?.m||[],S1=m.some(x=>x[0]=='S');
 return`말하기 연습 (${vo?'목소리로 하는 대화':'차례마다 말하거나 쓰는 대화'})\n시험: ${VX[k]} ${SP[k].t[Z.b].join(' ')}\n수준: ${SP[k].l}\n과제: ${Z.k||''} ${Z.u}\n시험지:\n${shT(Z).slice(0,2200)}\n상태: ${!v?.st?'아직 시작하지 않았다.':v.st<3?'말하는 중이다.':'마쳤다.'}\n상대의 첫말: ${Z.o}${S1?`\n지금까지 한 대화:\n${cut(cvT(m),1800)}`:''}${v?.t?`\n학생이 쓰던 말: ${v.t.slice(0,800)}`:''}${v?.fb?.e?.length?`\n고친 문장:\n${v.fb.e.map(x=>x.q+' → '+x.f+' ('+x.w+')').join('\n')}`:''}\n지금은 상대 역할이 아니라 코치로서 한국어로 답한다. 할 말을 모두 써 주지 않고, 물어본 표현이나 문장 하나만 알려 준다. 독일어 예문은 이 과제의 수준(${SP[k].l})으로 쓴다.`}
/* 다른 화면으로 갈 때: 말하던 중이면 대화를 마치고(쓴 시간과 말한 문장은 남는다), 연결하던 중이면 그만둔다 */
const vLv=()=>{if(VO.st==2)vEnd();else if(VO.st==1){vOff();VO.st=0}};
function wire(w){
 w.addEventListener('click',e=>{const q=e.target.closest('[data-k]');if(q){const x=CH[+q.dataset.k];if(x)askC(x[1]||x[0]);return}
  const t=e.target.closest('[data-a]');if(!t||t.disabled)return;const f=A0[t.dataset.a];if(f){const r=f(t.dataset.v);if(r!==undefined||['tkm','tkd','tke','ve','vg','rkp','rke','tks','rps','rpd'].indexOf(t.dataset.a)<0)draw(r)}});
 w.addEventListener('toggle',e=>{const k=e.target.dataset?.d;if(k)S.d[k]=e.target.open},true);
 w.addEventListener('input',e=>{if(e.target.id=='tkt'){const v=tkV();if(v){v.t=e.target.value;save()}}})}
function askC(t){D.documentElement.classList.add('nc-cp');C.open();const f=D.querySelector('.nc-pan .nc-f'),i=f?.querySelector('input');if(!i)return;if(t){i.value=t;f.requestSubmit()}else i.focus()}
W.addEventListener('soda-coach-sync',()=>{if(on&&!VO.st&&!S.vw?.st){load();draw()}});
W.SodaCoachSprechen={
 /* el: 코치 페이지의 자리, body: 코치의 몸, back: 칠판으로 돌아가기 */
 open(el,body,back){toBoard=back;on=true;load();if(!S.vw)try{S.vw=JSON.parse(sessionStorage.getItem(VWK)||'null')}catch(e){}
  el.innerHTML=`<div class="nc-set spw" id="spw"><div class="nc-me2">${body}<p class="nc-sp" id="sps" aria-live="polite"></p></div><div class="nc-rows"><div class="spq" id="spc"></div><div class="spr" id="spm"></div></div></div>`;seenT='';wire($('spw'));C.ctx=ctx;
  if(!VO.st&&!AI.on)AI.w=1;if(!NET)AI.w=0;else voGet();draw(1)},
 close(){if(!on)return;hush();vLv();on=false;C.ctx=null;if(VO.st>3)vCl();if(S.rc!='vw')S.rc='vo';save()},
 list(){vLv();A0.rc('rpl');draw(1)},busy:()=>VO.st==1||VO.st==2,ask:askC};
})(window,document);
