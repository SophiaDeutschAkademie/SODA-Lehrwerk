/* 말하기 평가와 리포트. 학원 수강생이 AI 말하기 연습 뒤에 받는 「SODA 말하기 결과」와 같은 기준, 같은 항목, 같은 모양이다(원본: Lehrwerk의 sprechen/index.html).
   화면과 상관없는 계산과 글만 있어서 Lehrwerk의 코치도 이 파일과 sp/b-*.json을 그대로 쓸 수 있다.
   B 채점 기준 묶음 sp/b-<시험>.json(build/bewertung.py), T 과제 묶음 sp/<시험>.json, Z 그 안의 과제 하나, m 대화 [['S' 학생|'P' 상대, 글], …]
   REP.neu(B,T,k,Z,o)  연습 한 번의 기록 q를 만든다. o: m 대화, ph 상대의 질문이 시작된 자리(없으면 null), at 시각, sec 걸린 초, how 'v' 목소리|'w' 글, st 먼저 말한 사람, end 끝난 까닭, no 몇 번째, pv 같은 과제를 전에 한 기록(없으면 null)
   REP.ein(q)          AI에게 보낼 글(일감 rep)
   REP.aus(q,r)        AI의 답 r을 수강생 리포트와 같은 모양의 평가로 바꾼다(점수는 여기서 계산한다)
   REP.html(q,r)       평가 화면, REP.datei(q,r,이름) 파일 하나로 된 리포트 {html,name} */
const REP=(()=>{
const X=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
F=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},
W=t=>t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu)||[],
N=t=>' '+t.toLowerCase().replace(/[“”„"‚‘’'…]/g,' ').replace(/[.,;:!?()\[\]–—]+/g,' ').replace(/\s+/g,' ')+' ',
C=(t,r)=>(t.match(r)||[]).length,g3=(v,y,m)=>v>=y?'yes':m>0&&v>=m?'maybe':'no',
SUB=/\b(weil|dass|obwohl|wenn|während|damit|falls|ob|nachdem|bevor|sodass|als|da|indem|sobald|solange)\b/g,
KJ=/\b(würde|würdest|würden|könnte|könntest|könnten|wäre|wären|hätte|hätten|sollte|sollten|müsste|müssten)\b/g,
CN=/\b(außerdem|trotzdem|deshalb|deswegen|dennoch|allerdings|jedoch|zwar|einerseits|andererseits|erstens|zweitens|schließlich|insgesamt|zusammenfassend|darüber hinaus|nämlich|stattdessen|dagegen|dafür)\b/g,
FL=/ (ähm?|öhm?|ehm|hm+)(?= )/g,
QW=/^(was|wie|warum|wann|wo|wer|welche[rsnm]?|wieso|weshalb|woher|wohin|wofür|womit|hast|hattest|kannst|könntest|würdest|bist|warst|gibt|bedeutet|findest|möchtest|machst|magst|ist|sind|gab|haben|fahren|essen|kommen|wohnen|spielen|siehst|sprichst|lebst|arbeitest)\b/,
/* 이어진 말을 한 사람씩 묶는다. 문장 가운데 물음 */
BL=m=>{const o=[];for(const[r,t]of m){const l=o[o.length-1];if(l&&l[0]==r)l[1]+=' '+t;else o.push([r,t])}return o.map(b=>[b[0],b[1],W(b[1]).length])},
FR=t=>(t.match(/[^.!?]+[.!?]*/g)||[]).map(s=>s.trim()).filter(s=>/\?$/.test(s)||QW.test(s.toLowerCase())).length,
SA=(m,r)=>m.filter(x=>x[0]==r).map(x=>x[1]).join(' ');
/* 자동 점검: 학생의 말에서 세거나 찾을 수 있는 것만. AI만 판단하는 항목(ki)은 넣지 않는다 */
function zahl(B,Z,m,ph){const D=m.slice(0,ph),bl=BL(D),st=bl.filter(b=>b[0]=='S'),s=SA(D,'S'),n=N(s),w=W(s).length,fo=SA(m.slice(ph),'S'),fw=W(fo).length,has=r=>new RegExp(r).test(n),num=r=>C(n,new RegExp(r,'g')),fi=(t,v)=>(t||'').replace('{v}',v),
 long=st.reduce((a,b)=>Math.max(a,b[2]),0);
 const ck=(B.c[Z.i]||[]).map(i=>B.k[i]).filter(c=>c.t!='ki').map(c=>{let z='no',t='',v;switch(c.t){
  case'longest':z=g3(long,c.y,c.m);t=fi(c.n,long);break;
  case'words':z=g3(w,c.y,c.m);t=fi(c.n,w);break;
  case'count':v=num(c.r);z=g3(v,c.y,c.m);t=fi(c.n,v);break;
  case'has':v=has(c.r);z=v?'yes':'no';t=v?c.j:c.v;break;
  case'answers':{let p=0,a=0;for(let i=1;i<bl.length;i++)if(bl[i][0]=='S'&&/\?/.test(bl[i-1][1])){p++;a+=bl[i][2]}a=p?Math.round(a/p):0;z=p?g3(a,c.y,c.m):'no';t=p?`질문 ${p}개에 평균 ${a}단어로 답했습니다.`:'파트너의 질문에 답한 기록이 없습니다.';break}
  case'questions':v=FR(s);z=g3(v,c.y,c.m);t=`질문 ${v}개`;break;
  case'firstturn':{const f=st[0]?.[2]||0,a=st[0]&&new RegExp(c.r).test(N(st[0][1]));z=a?f<=c.x?'yes':'maybe':'no';t=a?`첫 발화 ${f}단어${f>c.x?'(1분을 넘길 수 있습니다)':''}`:'글을 소개하는 표현이 첫 발화에 없습니다.';break}
  case'all':{const a=c.p.map(p=>[p[0],num(p[1]),p[2]]),k=a.filter(x=>x[1]>=x[2]).length;z=k==a.length?'yes':k?'maybe':'no';t=a.map(x=>`${x[0]} ${x[1]}회`).join(', ');break}
  case'avgsent':{const a=s.split(/[.!?]+/).filter(x=>W(x).length).length,q=a?Math.round(w/a*10)/10:0;z=a?g3(q,c.y,c.m):'no';t=`평균 문장 길이 ${q}단어`;break}
  case'followans':z=fw?g3(fw,c.y,c.m):'no';t=fw?`추가 질문에 ${fw}단어로 답했습니다.`:'파트너의 추가 질문에 답한 기록이 없습니다.';break;
  case'lastans':{let a=0;for(let i=1;i<bl.length;i++)if(bl[i][0]=='S'&&/\?/.test(bl[i-1][1]))a=bl[i][2];z=a?g3(a,c.y,c.m):'no';t=a?`마지막 질문에 ${a}단어로 답했습니다.`:'파트너의 질문에 답한 기록이 없습니다.';break}
  case'monokeys':{const k=B.w?.[Z.i]||[],a=k.filter(x=>has(x[1])).map(x=>x[0]);z=a.length>=k.length?'yes':a.length>1?'maybe':'no';t=`다룬 키워드: ${a.join(', ')||'없음'} (${a.length}/${k.length})`;break}
  case'topics':v=c.g.filter(has).length;z=v>=c.g.length?'yes':v>=Math.ceil(c.g.length/2)?'maybe':'no';t=`다룬 항목 ${v}/${c.g.length}`}
  return[c.ko,z,t||'']});
 return{w,f:fw,p:W(SA(m,'P')).length,l:long,s:C(n,SUB),k:C(n,KJ),c:C(n,CN),h:C(n,FL),ck}}
const blatt=Z=>[Z.q,...Z.s.map(x=>[x.s,...(x.items||[]).map(y=>'- '+(Array.isArray(y)?y[0]:y)),...(x.rows||[]).map(y=>y.join(' ')),x.w].filter(Boolean).join('\n')),Z.bd&&'사진: '+Z.bd].filter(Boolean).join('\n');
function neu(B,T,k,Z,o){const t=B.t[Z.b],mo=Z.y=='m',ph=mo&&o.ph!=null?o.ph:o.m.length;
 return{v:1,k,i:Z.i,b:Z.b,at:o.at,sec:o.sec,how:o.how,st:o.st||'P',end:o.end||'done',no:o.no||1,x:B.x,lv:B.v,n:t.n,d:t.d,ko:t.k,h:Z.k||'',mo,bl:blatt(Z),
  g:t.g,p:t.p,f:t.f,nt:t.m,r:t.r,o:[...t.o,...(B.e?.[Z.i]||[])],ck:B.c[Z.i].map(i=>B.k[i].ko),m:o.m,ph,a:zahl(B,Z,o.m,ph),pv:o.pv?{at:o.pv.at,m:o.pv.m,g:o.pv.g}:null}}
const conv=(m,n)=>{const s=m.map(x=>(x[0]=='P'?'상대: ':'학생: ')+x[1]).join('\n');return s.length>n?'…'+s.slice(1-n):s};
function ein(q){const a=q.a;return`시험: ${q.x} · ${q.n} · ${q.d} (${q.ko})
수준: ${q.lv}
형식: ${q.k=='tdf'?'화면의 질문에 혼자 답하기':q.mo?'혼자 말하고 나서 상대의 질문에 답하기':'둘이 하는 대화'}
과제:
${q.bl.slice(0,3000)}

점검 항목:
${q.ck.map((x,i)=>`${i+1}. ${x}`).join('\n')}

채점 기준(열쇠 | 이름 | 보는 것):
${q.r.map(c=>`${c[0]} | ${c[2]} | ${c[5]}`).join('\n')}
등급(높은 것부터): ${q.g.join(', ')}
볼 점:
${q.o.map(x=>'- '+x).join('\n')}

센 것: 학생의 말 ${a.w+a.f}단어, 가장 긴 말 ${a.l}단어, 딸린 문장 ${a.s}개, 접속법 II ${a.k}개, 연결어 ${a.c}개, 걸린 시간 ${q.how=='w'?'재지 않음(글로 천천히 연습함)':F(q.sec)}
${q.pv?`\n지난번 대화(등급: ${q.pv.g?.join(', ')||'없음'}):\n${conv(q.pv.m,5000)}\n`:''}
대화:
${conv(q.m,11000)}`}
/* AI의 답을 수강생 리포트의 모양으로. 등급은 정해진 것만 받고 점수는 등급으로 계산한다 */
function aus(q,r){const gr=g=>{g=String(g??'').trim();return q.g.includes(g)?g:q.g.find(x=>x.toLowerCase()==g.toLowerCase())||null},pt=(c,g)=>g==null?null:q.f?q.f[g]*c[3]:c[4]?c[4][g]??null:q.p?q.p[g]??null:null,A=x=>Array.isArray(x)?x:[];
 return{overall_ko:r.o||'',scores:q.r.map((c,i)=>{const s=A(r.s).find(x=>x.k==c[0])||A(r.s)[i]||{},g=gr(s.g);return{key:c[0],grade:g,points:pt(c,g),reason_ko:s.r||''}}),
  task_checks:q.ck.map((t,i)=>{const c=A(r.c).find(x=>x.n==i+1);return{item_ko:t,done:!!c?.d,evidence_ko:c?.v||''}}),strengths_ko:A(r.p),
  errors:A(r.e).slice(0,8).map(e=>({original_de:e.q,corrected_de:e.f,type_ko:e.t,why_ko:e.w})),redemittel:{used:A(r.u),suggested:A(r.x).slice(0,5).map(x=>({de:x.de,when_ko:x.ko}))},next_steps_ko:A(r.n),comparison_ko:q.pv?r.v||'':''}}
/* 가장 낮은 기준의 번호(모두 가장 높은 등급이면 -1) */
const tief=(q,e)=>{let b=-1,w=0;e.scores.forEach((s,i)=>{const n=q.g.indexOf(s.grade);if(n>w){w=n;b=i}});return b};
const MK={yes:'✓',maybe:'△',no:'✗'},ck1=(z,t,s)=>`<div class="chk"><div class="mk ${z}">${MK[z]}</div><div>${X(t)}<small>${X(s)}</small></div></div>`,li=a=>a.length?`<ul class="plain">${a.map(x=>`<li>${X(x)}</li>`).join('')}</ul>`:'<p class="muted">없습니다.</p>',bx=(t,h)=>`<div class="box"><h2>${t}</h2>${h}</div>`,
END={done:'질문을 모두 마치고 대화가 끝났습니다.',time:'시간이 되어 대화가 끝났습니다.',user:'내가 끝냈습니다.',disconnect:'연결이 끊어졌습니다.'};
function html(q,r){const e=aus(q,r),P=!!(q.p||q.f);let pts=0,max=0;
 const rows=q.r.map((c,i)=>{const s=e.scores[i];if(s.points!=null){pts+=s.points;max+=c[3]||0}return`<tr><td><b lang="de">${X(c[1])}</b><br><span class="muted small">${X(c[2])}</span></td><td>${s.grade?`<span class="grade">${X(s.grade)}</span>${s.points!=null?` ${s.points}/${c[3]}`:''}`:'<span class="muted">—</span>'}</td><td>${X(s.reason_ko)}</td></tr>`}).join('');
 return bx('총평',`<p>${X(e.overall_ko)}</p>`)
 +bx('등급(SODA 추정)',`<table class="sc"><tr><th>기준</th><th>등급${P?'·점수':''}</th><th>근거</th></tr>${rows}<tr><td><b lang="de">Aussprache</b><br><span class="muted small">발음·억양</span></td><td><span class="muted">평가 안 함</span></td><td>글로 옮긴 말만으로는 평가할 수 없습니다.${q.how=='v'?' 내 녹음을 다시 듣고 바른 문장과 비교해 보십시오.':''}</td></tr></table><p class="muted small">${P&&max?`기준 합계 ${Math.round(pts*10)/10}/${max}점. `:''}${X(q.nt)} 공식 채점이 아닙니다.</p>`)
 +bx('과제 수행 점검',e.task_checks.map(c=>ck1(c.done?'yes':'no',c.item_ko,c.evidence_ko)).join(''))
 +bx('잘한 점',li(e.strengths_ko))
 +bx('고칠 문장',e.errors.map(x=>`<div class="err-item"><div class="o" lang="de">✗ ${X(x.original_de)}</div><div class="c" lang="de">✓ ${X(x.corrected_de)}</div><div class="small"><b>${X(x.type_ko)}</b> · ${X(x.why_ko)}</div></div>`).join('')||'<p class="muted">지적할 문장이 없습니다.</p>')
 +bx('고정 표현',`<h3>사용한 표현</h3>${li(e.redemittel.used)}<h3>쓰면 좋은 표현</h3><ul class="plain">${e.redemittel.suggested.map(x=>`<li><span lang="de">${X(x.de)}</span>: ${X(x.when_ko)}</li>`).join('')}</ul>`)
 +bx('다음 연습',li(e.next_steps_ko)+(e.comparison_ko?`<h3>지난번과 비교</h3><p>${X(e.comparison_ko)}</p>`:''))
 +ap(q,1)}
/* 자동 점검은 표현의 수만 세어서, AI가 뜻을 읽고 판단한 과제 수행 점검과 다르게 나올 수 있다 */
const ap=(q,r)=>bx('자동 점검(대화 글 기반)',q.a.ck.length?`<p class="muted small">정해 둔 표현이 나온 횟수를 센 것입니다.${r?' 다른 말로 표현했으면 위의 과제 수행 점검과 다르게 나옵니다.':''}</p>`+q.a.ck.map(c=>ck1(c[1],c[0],c[2])).join(''):'<p class="muted">이 과제에는 없습니다.</p>');
const WH={P:['partner','파트너'],S:['student','학생']},
text=q=>`<div class="transcript">${BL(q.m).map(b=>`<div class="t"><span class="who ${WH[b[0]][0]}">${WH[b[0]][1]}</span><div class="tx" lang="de">${X(b[1])}</div></div>`).join('')}</div>`,
kopf=q=>`<h3 class="teilh">${X(`${q.n} · ${q.d} (${q.ko})`)}</h3>${q.h?`<p class="note">주제: ${X(q.h)}</p>`:''}`,
verl=q=>`<div class="box"><h3>${q.no}번째 연습의 대화 글</h3><p class="note">${q.mo?'혼자 말하기':`파트너 Mila · 시작 ${q.st=='S'?'학생':'파트너'}`} · ${q.how=='v'?'목소리 · '+F(q.sec):'천천히 연습'} · 학생 ${q.a.w+q.a.f}단어 · ${END[q.end]||END.done}</p>${text(q)}</div>`;
/* 수강생 리포트의 모양(sprechen/index.html의 appcss에서 쓰는 것만) */
const CSS=`:root{color-scheme:light;--bg:#eef2f7;--bg-2:#e6ebf2;--panel:#fff;--panel-2:#f6f8fb;--line:#d3dbe6;--line-2:#e4e9f0;--ink:#16202d;--ink-2:#3d4a5b;--muted:#5a687d;--acc:#1f5a9e;--acc-2:#17457a;--acc-w:#e6eef8;--ok:#2c6e55;--part:#2b6f77;--part-w:#e3f1f2;--ext:#5b4b8a;--bad:#8a3a5f}*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{overflow-x:clip;word-break:keep-all;overflow-wrap:break-word;margin:0;background:var(--bg);color:var(--ink);font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Segoe UI","Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;font-size:16px;line-height:1.65;-webkit-font-smoothing:antialiased}h1,h2,h3,p,ul{margin:0}h1{font-size:23px;line-height:1.35;margin-bottom:8px;letter-spacing:-.01em}h2{font-size:17px;margin-bottom:8px}h3{font-size:15px;margin:14px 0 6px}.muted{color:var(--muted)}.small{font-size:13px}ul.plain{padding-left:20px}ul.plain li+li{margin-top:4px}.chk{display:grid;grid-template-columns:28px 1fr;gap:8px;padding:8px 0;border-top:1px solid var(--line-2)}.chk:first-of-type{border-top:0}.chk .mk{font-weight:700;text-align:center}.chk .yes{color:var(--ok)}.chk .maybe{color:var(--ext)}.chk .no{color:var(--bad)}.chk small{display:block;color:var(--muted)}.transcript .t{display:grid;grid-template-columns:64px 1fr;gap:8px;padding:6px 0;border-top:1px solid var(--line-2)}.transcript .t:first-child{border-top:0}.who{font-size:12px;font-weight:700;border-radius:999px;padding:1px 8px;text-align:center;height:fit-content;white-space:nowrap}.who.partner{background:var(--part-w);color:var(--part)}.who.student{background:var(--acc-w);color:var(--acc-2)}table.sc{width:100%;border-collapse:collapse;font-size:14px}table.sc th,table.sc td{border-top:1px solid var(--line-2);padding:8px 6px;text-align:left;vertical-align:top}table.sc th{font-weight:600;color:var(--ink-2);border-top:0;background:var(--panel-2)}table.sc td:nth-child(2){white-space:nowrap}.grade{display:inline-block;min-width:26px;text-align:center;font-weight:700;border-radius:6px;background:var(--acc-w);color:var(--acc-2);padding:0 6px}.err-item{border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--bg-2)}.err-item+.err-item{margin-top:8px}.err-item .o{color:var(--bad)}.err-item .c{color:var(--ok)}.wrap{max-width:800px;margin:0 auto;padding:20px 16px 60px}.box{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px;margin:12px 0}.box>*+*{margin-top:8px}.note{color:var(--muted);font-size:14px}.teilh{margin-top:22px;font-size:18px}section{margin-top:30px}@media(max-width:560px){table.sc tr{display:grid;grid-template-columns:1fr auto}table.sc th:last-child{display:none}table.sc td:last-child{grid-column:1/-1;border-top:0;padding-top:0}}@media print{body{background:#fff}.box{break-inside:avoid}}`;
function datei(q,r,name){const now=new Date(q.at),dt=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`,nm=name?.trim()||'',t=`${q.x} 말하기 결과`,
 dat={kind:'soda-sprechen-result',version:2,source:'nunchikochi',student:nm,created:now.toISOString(),exams:[{id:q.i,label:q.x,teil:[{teil:q.b+1,evaluation:r?aus(q,r):null,attempts:[{no:q.no,at:now.toISOString(),durationSec:q.sec,partnerName:'Mila',starter:q.st=='S'?'student':'partner',endReason:q.end,turns:q.m.map((x,i)=>({role:x[0]=='S'?'student':'partner',phase:i<q.ph?'dialog':'followup',text:x[1]})),metrics:{studentWords:q.a.w,followWords:q.a.f,partnerWords:q.a.p,longestTurn:q.a.l,subordinate:q.a.s,konj2:q.a.k,connectors:q.a.c,fillers:q.a.h,checks:q.a.ck.map(c=>({ko:c[0],status:c[1],note:c[2]}))}}]}]}]};
 return{html:`<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${X(t+(nm?' · '+nm:''))}</title><style>${CSS}</style></head><body><div class="wrap"><h1>SODA Sprechen · 말하기 연습 결과</h1><p class="note">${X(q.x)}${nm?` · 학생 ${X(nm)}`:''} · 작성 ${X(now.toLocaleString('ko-KR',{dateStyle:'medium',timeStyle:'short'}))}</p><p class="note">이 결과는 파트너 Mila와의 대화를 글로 옮겨 자동으로 분석한 것입니다. 점수와 등급은 SODA의 추정치이며 공식 채점이 아닙니다. 발음·억양은 평가하지 않았습니다.</p><section><h2>${X(q.x)}</h2>${kopf(q)}${r?html(q,r):'<p class="note">이 연습은 평가를 받지 않았습니다. 아래 자동 점검과 대화 글을 확인해 주십시오.</p>'+ap(q)}${verl(q)}</section><script type="application/json" id="soda-result-data">${JSON.stringify(dat).replace(/</g,'\\u003c')}<\/script></div></body></html>`,
  name:`SODA 말하기 결과 ${q.x} ${q.n} ${nm} ${dt}.html`.replace(/[\\/:*?"<>|_]/g,' ').replace(/\s+/g,' ')}}
return{neu,ein,aus,html,datei,tief,zahl,blocks:BL}})();
if(typeof module!='undefined')module.exports=REP;
