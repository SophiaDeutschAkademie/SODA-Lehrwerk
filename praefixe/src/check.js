/* ===================== 원고 검사 (build.py 가 node 로 실행) =====================
   빠진 칸, 없는 그림 이름, 틀린 퀴즈 형식, 반말로 끝나는 문장을 찾습니다. */
(()=>{
 const err=[],warn=[];
 const E=(...a)=>err.push(a.join(" "));
 const W=(...a)=>warn.push(a.join(" "));
 const LV=["A1","A2","B1","B2","C1"];
 const TY=["분리","비분리"];
 const isStr=x=>typeof x=="string"&&x.trim()!="";
 /* 한국어 문장이 반말(…다. …해. …야.)로 끝나는지 봅니다. 사전형 뜻풀이(…하다)는 검사하지 않습니다. */
 const POLITE=/(니다|니까|시다|세요|시오|십시오|요|죠)$/;
 const sentences=s=>String(s).split(/(?<=[.!?…])\s+/).map(x=>x.trim()).filter(Boolean);
 function polite(where,s){
  if(!isStr(s))return;
  for(const raw0 of sentences(String(s).replace(/\([^()]*\)/g,""))){
   const raw=raw0.replace(/["'’”\]」』]+$/,"");
   if(!/[.!?]$/.test(raw))continue;           /* 마침표 없는 조각(뜻풀이)은 건너뜀 */
   const t=raw.replace(/[.!?…~]+$/,"").replace(/["'’”\]」』]+$/,"").trim();
   if(!/[가-힣]$/.test(t)||POLITE.test(t))continue;   /* 독일어·기호로 끝나거나 높임말이면 통과 */
   if(/[다까라자지어아해야네군게마]$/.test(t))W("말투:",where,"→",raw0);
  }
 }
 /* "독일어 · 독일어" 와 "해석 · 해석" 을 짝지어, 독일어가 문장일 때만 해석의 말투를 봅니다 */
 function politePairs(where,de,ko){
  const D=String(de).split(" · "),K=String(ko).split(" · ");
  if(D.length!=K.length){if(/[.!?]$/.test(de.trim()))polite(where,/[.!?]$/.test(ko.trim())?ko:ko+".");return}
  D.forEach((d,i)=>{if(/[.!?]["”]?$/.test(d.trim()))polite(where,/[.!?]$/.test(K[i].trim())?K[i]:K[i]+".")});
 }

 /* ---------- 전철 항목 ---------- */
 const seen=new Set();
 P.forEach(e=>{
  const w="P["+e.k+"]";
  if(seen.has(e.k))E(w,"열쇠가 겹칩니다");seen.add(e.k);
  ["k","p","g","lv","core","t"].forEach(f=>{if(!isStr(e[f]))E(w,f,"칸이 비었습니다")});
  if(!GI[e.g])E(w,"묶음 이름이 틀립니다:",e.g);
  if(!LV.includes(e.lv))E(w,"단계가 틀립니다:",e.lv);
  if(e.g!="nom"&&!Array.isArray(e.mv))E(w,"mv 가 없습니다");
  (e.mv||[]).forEach((r,i)=>{if(r.length!=5||!r.every(isStr))E(w,"mv",i,"는 다섯 칸이어야 합니다");if(!TY.includes(r[0]))E(w,"mv",i,"종류:",r[0])});
  if(!Array.isArray(e.s)||!e.s.length)E(w,"뜻 갈래가 없습니다");
  (e.s||[]).forEach((s,i)=>{
   const ws=w+".s["+i+"]";
   ["i","n","d","v"].forEach(f=>{if(!isStr(s[f]))E(ws,f,"칸이 비었습니다")});
   if(!G.hasIco(s.i))E(ws,"없는 그림 이름:",s.i);
   if(e.g=="dual"&&!TY.includes(s.ty)&&s.ty!="-")E(ws,"겸용 전철은 갈래마다 ty 가 있어야 합니다");
   if(s.ty&&!TY.includes(s.ty)&&s.ty!="-")E(ws,"ty:",s.ty);
   if(!Array.isArray(s.e)||!s.e.length)E(ws,"예문이 없습니다");
   (s.e||[]).forEach((x,j)=>{if(!Array.isArray(x)||x.length!=2||!x.every(isStr))E(ws,"예문",j,"은 [독일어, 해석]이어야 합니다");else polite(ws+" 예문",/[.!?]["”]?$/.test(x[1].trim())?x[1]:x[1]+".")});
   pv(s.v).forEach(([a,b])=>{if(!isStr(a)||!isStr(b))E(ws,"낱말 형식(낱말=뜻):",a,b)});
   polite(ws+" 설명",s.d);
  });
  (e.dp||[]).forEach((d,i)=>{
   if(d.length!=3)E(w,"dp",i,"형식");
   else [d[1],d[2]].forEach(x=>{if(x.length!=3||!TY.includes(x[0]))E(w,"dp",i,"형식");else polite(w+" dp",x[2])});
  });
  (e.vs||[]).forEach((r,i)=>{if(r.length!=4||!r.every(isStr))E(w,"vs",i,"는 네 칸이어야 합니다");else{polite(w+" vs",r[1]);politePairs(w+" vs 해석",r[2],r[3])}});
  (e.err||[]).forEach((r,i)=>{if(r.length!=3||!r.every(isStr))E(w,"err",i,"는 세 칸이어야 합니다");else polite(w+" err",r[2])});
  (e.form||[]).forEach(x=>polite(w+" form",x));
  polite(w+" core",e.core);polite(w+" t",e.t);if(e.src)polite(w+" src",e.src);
 });

 /* ---------- 동사 가족 ---------- */
 const fs=new Set();
 F.forEach(f=>{
  const w="F["+f.v+"]";
  if(fs.has(f.v))E(w,"동사가 겹칩니다");fs.add(f.v);
  ["v","ko","lv","fm","d"].forEach(k=>{if(!isStr(f[k]))E(w,k,"칸이 비었습니다")});
  if(!LV.includes(f.lv))E(w,"단계:",f.lv);
  polite(w+" d",f.d);
  (f.it||[]).forEach((it,i)=>{
   const wi=w+".it["+i+"] "+it[0];
   if(it.length!=7)return E(wi,"일곱 칸이어야 합니다");
   if(![0,2,3,5,6].every(j=>isStr(it[j])))E(wi,"빈 칸이 있습니다");
   if(it[1]!==""&&!TY.includes(it[1]))E(wi,"종류:",it[1]);
   if(!G.hasIco(it[2]))E(wi,"없는 그림 이름:",it[2]);
   polite(wi+" 설명",it[4]);polite(wi+" 해석",it[6]);
  });
 });

 /* ---------- 전철 비교 ---------- */
 V.forEach((x,n)=>{
  const w="V["+n+"] "+x.t;
  if(!isStr(x.cat)||!isStr(x.t))E(w,"cat, t 가 필요합니다");
  if(x.tab){
   if(!Array.isArray(x.th)||x.th.length!=3)E(w,"th 는 세 칸이어야 합니다");
   x.tab.forEach((r,i)=>{if(r.length!=3||!r.every(isStr))E(w,"tab",i,"는 세 칸이어야 합니다")});
  }else if(x.it){
   x.it.forEach((it,i)=>{
    const wi=w+".it["+i+"] "+it[0];
    if(it.length!=6||![0,2,3,4,5].every(j=>isStr(it[j])))return E(wi,"여섯 칸이어야 합니다");
    if(it[1]!==""&&!TY.includes(it[1]))E(wi,"종류:",it[1]);
    if(!G.hasIco(it[2]))E(wi,"없는 그림 이름:",it[2]);
    polite(wi+" 설명",it[3]);polite(wi+" 해석",it[5]);
   });
  }else E(w,"it 또는 tab 이 필요합니다");
 });

 /* ---------- 퀴즈 ---------- */
 const qs=new Set();
 Q.forEach((q,n)=>{
  const w="Q["+n+"] "+q[2];
  if(q.length!=5)return E(w,"다섯 칸이어야 합니다");
  if(!BY[q[0]])E(w,"없는 전철 열쇠:",q[0]);
  if(!["p","f","m"].includes(q[1]))E(w,"유형:",q[1]);
  if(!Array.isArray(q[3])||q[3].length<3||q[3].length>4)E(w,"보기는 3~4개여야 합니다");
  else if(new Set(q[3]).size!=q[3].length)E(w,"보기가 겹칩니다");
  if(q[1]=="p"&&!q[2].includes("___"))E(w,"빈칸(___)이 없습니다");
  if((q[2].match(/___/g)||[]).length>1)E(w,"빈칸은 하나여야 합니다");
  const qk=q[2]+"|"+(q[3]||[])[0];if(qs.has(qk))E(w,"같은 문제가 또 있습니다");qs.add(qk);
  polite(w+" 해설",q[4]);
  (q[3]||[]).forEach(o=>{if(/[가-힣]/.test(o)&&/[.!?]$/.test(o))polite(w+" 보기",o)});
  if(/[가-힣]/.test(q[2])&&/[.!?]$/.test(q[2])&&!/^\(/.test(q[2]))polite(w+" 문제",q[2]);
 });

 /* ---------- 대표 문장 그림 ---------- */
 const infs=new Set();P.forEach(e=>(e.mv||[]).forEach(r=>infs.add(r[1])));
 let arws=0;
 Object.keys(IL).forEach(k=>{
  const w="IL["+k+"]",v=IL[k];
  if(!infs.has(k))E(w,"대표 문장(mv)에 없는 원형입니다");
  if(!Array.isArray(v)||!isStr(v[0]))return E(w,"[우리말 문장, 화살표 …] 형식이어야 합니다");
  polite(w,/[.!?]$/.test(v[0].trim())?v[0]:v[0]+".");
  v.slice(1).forEach(d=>{arws++;if(!/^M[0-9 .,\-LQCASTHVZ]+$/i.test(d))E(w,"화살표 경로:",d)});
 });
 const noil=[...infs].filter(k=>!IL[k]);
 if(noil.length)W("그림 없는 대표 문장:",noil.join(", "));
 console.log("IMG "+JSON.stringify(Object.keys(IL).map(ilFile)));
 /* 전철의 핵심 그림: 항목마다 img/k/ 에 파일이 하나 있어야 합니다(파일은 build.py 가 확인) */
 G.labels.forEach(k=>{if(!seen.has(k))E("bilder.js KT["+k+"]","에 맞는 전철 항목이 없습니다")});
 console.log("KERN "+JSON.stringify(P.map(e=>G.kfile(e.k))));

 /* ---------- 전철 표시(색과 강세 밑줄)가 붙지 않는 낱말 ---------- */
 const nomark=[];
 const tryMark=(word,t,where)=>{if(!t||/\s/.test(word.replace(/^sich /,""))||/^[A-ZÄÖÜ]/.test(word))return;if(!/class="(pf|sx)/.test(mk(word,t,/^fremd/.test(where))))nomark.push(where+" "+word+"("+t+")")};
 P.forEach(e=>{const base=e.g=="sep1"||e.g=="sep2"?"분리":e.g=="ins"?"비분리":"";e.s.forEach(s=>{const t=s.ty?(s.ty=="-"?"":s.ty):base;pv(s.v).forEach(([a])=>tryMark(a,t,e.k))});(e.mv||[]).forEach(r=>tryMark(r[1],r[0],e.k+".mv"))});
 F.forEach(f=>f.it.forEach(it=>tryMark(it[0],it[1],f.v)));
 V.forEach(x=>(x.it||[]).forEach(it=>tryMark(it[0],it[1],"비교")));
 nomark.forEach(x=>W("전철 표시 없음:",x));

 const words=new Set();P.forEach(e=>e.s.forEach(s=>pv(s.v).forEach(([a])=>words.add(a))));F.forEach(f=>f.it.forEach(it=>words.add(it[0])));
 console.log(`원고: 전철 항목 ${P.length} · 뜻 갈래 ${P.reduce((n,e)=>n+e.s.length,0)} · 낱말 ${words.size} · 동사 가족 ${F.length}(${F.reduce((n,f)=>n+f.it.length,0)}개) · 비교 ${V.length}묶음 · 퀴즈 ${Q.length}문제 · 핵심 그림 ${P.length}장(글자 얹음 ${G.labels.length}) · 장면 그림 ${Object.keys(IL).length}장(화살표 ${arws}개)`);
 if(process.env.PRAEFIXE_WARN!="0")warn.forEach(x=>console.log("  확인 "+x));
 else if(warn.length)console.log(`  확인할 곳 ${warn.length}개 (자세히 보려면 PRAEFIXE_WARN=1)`);
 err.forEach(x=>console.error("  오류 "+x));
 if(err.length){console.error(`오류 ${err.length}개`);process.exit(1)}
})();
