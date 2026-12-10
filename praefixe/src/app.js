/* ===================== 화면 =====================
   주소: #inhalt 전철 목록 · #p/<key> 전철 한 항목 · #regeln 기본 규칙
        #familien 동사 가족 · #f/<동사> 가족 한 개 · #vergleich 전철 비교 · #quiz 퀴즈 */
/* [이름, 탭 글자, 주소, 좁은 화면에서 쓰는 짧은 글자] */
const TABS=[["list","전철 목록","inhalt","목록"],["regeln","기본 규칙","regeln","규칙"],["familien","동사 가족","familien","가족"],["vergleich","전철 비교","vergleich","비교"],["quiz","퀴즈","quiz","퀴즈"]];
const nav=$("#nav"),main=$("#main"),SEC={};
TABS.forEach(([id,name,hash,kurz])=>{
 const b=document.createElement("button");b.type="button";b.innerHTML=`<span class="l">${name}</span><span class="s" aria-hidden="true">${kurz}</span>`;b.setAttribute("aria-label",name);b.dataset.id=id;b.onclick=()=>go(hash);nav.appendChild(b);
 const s=document.createElement("section");s.id="s-"+id;main.appendChild(s);SEC[id]=s;
});
function show(id){
 nav.querySelectorAll("button").forEach(b=>{const on=b.dataset.id==id;b.classList.toggle("on",on);if(on){b.setAttribute("aria-current","page");b.scrollIntoView({block:"nearest",inline:"center"})}else b.removeAttribute("aria-current")});
 Object.keys(SEC).forEach(k=>SEC[k].classList.toggle("on",k==id));
}
function go(h){if(location.hash=="#"+h)route();else location.hash=h}
/* 그림 위 화살표 켜고 끄기(저장하지 않습니다) */
let arwOn=true;
const arwLabel=()=>arwOn?"화살표 숨기기":"화살표 보기";
function setArw(on){
 arwOn=on;main.classList.toggle("noarw",!on);
 document.querySelectorAll("[data-arw]").forEach(b=>{b.setAttribute("aria-pressed",on);b.textContent=arwLabel()});
}
/* data-go="p/auf" 처럼 적힌 곳을 누르면 그 주소로 갑니다 */
document.addEventListener("click",ev=>{
 if(ev.target.closest("[data-arw]")){setArw(!arwOn);return}
 const a=ev.target.closest("[data-go],[data-tab]");if(!a)return;
 if(a.dataset.pcat)setPcat(a.dataset.pcat);
 if(a.dataset.go!=null){const g=a.dataset.go;go(/^(p|f)\//.test(g)?g:BY[g]?"p/"+g:g)}
 else go((TABS.find(t=>t[0]==a.dataset.tab)||TABS[0])[2]);
});
const short=e=>e.p.split(" · ")[0].replace(/ …$/,"");
const typeOf=(e,s)=>s&&s.ty?(s.ty=="-"?"":s.ty):e.g=="sep1"||e.g=="sep2"?"분리":e.g=="ins"?"비분리":"";
const isLong=e=>e.p.length>9;

/* ---------- 낱말 찾기용 목록 ---------- */
const IDX=(()=>{
 const m=new Map();
 const add=(w,g,t,label,hash)=>{const key=w+"|"+t;let o=m.get(key);if(!o){o={w,g,t,lw:w.toLowerCase(),to:[]};m.set(key,o)}if(!o.to.some(x=>x[1]==hash))o.to.push([label,hash])};
 P.forEach(e=>e.s.forEach(s=>pv(s.v).forEach(([w,g])=>add(w,g,typeOf(e,s),e.p,"p/"+e.k))));
 F.forEach(f=>f.it.forEach(it=>add(it[0],it[3],it[1],f.v+" 가족","f/"+f.v)));
 return [...m.values()];
})();
const WORDS=new Set(IDX.map(x=>x.w)).size;

/* ---------- 전철 목록 ---------- */
let mode="group",query="";
SEC.list.innerHTML=`<h2>전철 목록</h2>
<p class="lead">독일어 전철(접두사)을 종류별로 모았습니다. 칸을 누르면 핵심 그림, 뜻 갈래, 대표 동사와 예문이 열립니다.</p>
<div class="intro3">
<button type="button" class="i3" data-tab="regeln"><span class="pill ty-sep">분리</span><b>떨어지는 전철</b><span class="x">강세가 전철에 있고, 문장 끝으로 갑니다.</span><span class="m" lang="de">Ich stehe früh <span class="pf sep">auf</span>.</span></button>
<button type="button" class="i3" data-tab="regeln"><span class="pill ty-ins">비분리</span><b>떨어지지 않는 전철</b><span class="x">강세가 줄기에 있고, 과거분사에 ge-가 없습니다.</span><span class="m" lang="de">Ich <span class="pf ins">ver</span>stehe dich.</span></button>
<button type="button" class="i3" data-tab="regeln"><span class="pill ty-dual">겸용</span><b>둘 다 되는 전철</b><span class="x">뜻에 따라 떨어지기도, 붙어 있기도 합니다.</span><span class="m" lang="de"><span class="pf sep">um</span>ziehen · <span class="pf ins">um</span>armen</span></button>
</div>
<div class="tools"><span class="lab">정렬</span><span class="chips" id="modes"></span></div>
<div class="tools"><input id="q" type="search" autocomplete="off" placeholder="찾기 (예: auf, aufhören, 그만두다)" aria-label="전철이나 동사 찾기"></div>
<div class="count" id="cnt"></div>
<div class="found" id="found"></div>
<div id="list"></div>`;
[["group","종류별"],["level","단계별"],["abc","ABC순"]].forEach(([m,name])=>{
 const c=document.createElement("button");c.type="button";c.className="chip"+(m==mode?" on":"");c.textContent=name;c.dataset.m=m;
 c.onclick=()=>{mode=m;document.querySelectorAll("#modes .chip").forEach(x=>x.classList.toggle("on",x.dataset.m==m));drawList()};$("#modes").appendChild(c)});
const hay=e=>[e.p,e.core,e.t,e.src||"",e.s.map(s=>s.n+" "+s.d+" "+s.v+" "+s.e.join(" ")).join(" "),(e.vs||[]).join(" "),e.nom||""].join(" ").toLowerCase();
const HAY={};P.forEach(e=>HAY[e.k]=hay(e));
const tile=e=>`<button type="button" class="tile" data-go="p/${esc(e.k)}">${G.pic(e.k)}<span class="n${isLong(e)?" s":""}" lang="de">${esc(e.p)}</span><span class="m">${typePill(e.g)}<span class="pill lv">${e.lv}</span></span><span class="c">${esc(e.core)}</span></button>`;
const sorted=()=>mode=="group"?GROUPS.flatMap(g=>P.filter(e=>e.g==g[0])):mode=="level"?LEVELS.flatMap(([lv])=>P.filter(e=>e.lv==lv)):P.slice().sort((a,b)=>a.p.localeCompare(b.p,"de"));
function drawList(){
 const q=query.trim().toLowerCase();
 const items=P.filter(e=>!q||HAY[e.k].includes(q));
 let h="";
 const block=(name,desc,L)=>{if(!L.length)return;h+=`<div class="grp"><div class="gh"><h3>${esc(name)}</h3><span class="ko">${L.length}개${desc?" · "+esc(desc):""}</span></div><div class="tiles">${L.map(tile).join("")}</div></div>`};
 if(mode=="group")GROUPS.forEach(g=>block(g[1],g[2],items.filter(e=>e.g==g[0])));
 else if(mode=="level")LEVELS.forEach(([lv,d])=>block(lv,d,items.filter(e=>e.lv==lv)));
 else block("ABC순","",items.slice().sort((a,b)=>a.p.localeCompare(b.p,"de")));
 $("#cnt").textContent=q?`항목 ${items.length}개 찾음 · 전체 ${P.length}개`:`전체 ${P.length}항목 · 낱말 ${WORDS.toLocaleString("ko-KR")}개`;
 $("#list").innerHTML=h||`<div class="box center ko">찾는 전철이 없습니다.</div>`;
 /* 낱말로 찾기 */
 let f="";
 if(q.length>=2){
  const hit=IDX.filter(x=>x.lw.includes(q)||x.g.toLowerCase().includes(q))
   .sort((a,b)=>(b.lw.replace(/^sich /,"").startsWith(q)-a.lw.replace(/^sich /,"").startsWith(q))||(a.w.length-b.w.length)).slice(0,12);
  f=hit.map(x=>`<div class="fr"><span class="w" lang="de">${mk(x.w,x.t)}</span>${tyPill(x.t)}<span>${esc(x.g)}</span><span class="to">${x.to.map(([l,hs])=>`<button type="button" class="plink" data-go="${esc(hs)}">${esc(l)}</button>`).join("")}</span></div>`).join("");
 }
 $("#found").innerHTML=f;
}
$("#q").addEventListener("input",ev=>{query=ev.target.value;drawList()});

/* ---------- 전철 한 항목 ---------- */
const dpHTML=d=>`<div class="dp"><b lang="de">${esc(d[0])}</b>`+[d[1],d[2]].map(x=>`<div class="h">${tyPill(x[0])} <b lang="de">${mk(d[0],x[0])}</b><div class="de" lang="de">${esc(x[1])}</div><div class="ko">${esc(x[2])}</div></div>`).join("")+`</div>`;
function entryHTML(e){
 let h=`<div class="entry"><div class="eh">${G.pic(e.k)}<div class="t"><div class="p${isLong(e)?" s":""}"><span lang="de">${esc(e.p)}</span>${typePill(e.g)}<span class="pill lv">${e.lv}</span></div><div class="core">${esc(e.core)}</div>${e.src?`<div class="src">${esc(e.src)}</div>`:""}</div></div>`;
 if(e.mv)h+=`<div class="mv">`+e.mv.map(([t,inf,sen,pp,zu])=>`<div class="mvr">${tyPill(t)}<div class="fs"><span class="f"><i>원형</i><b lang="de">${mk(inf,t,e.k=="fremd")}</b></span><span class="f"><i>문장</i><b lang="de">${esc(sen)}</b></span><span class="f"><i>과거분사</i><b lang="de">${esc(pp)}</b></span><span class="f"><i>zu 부정사</i><b lang="de">${esc(zu)}</b></span></div></div>`).join("")+`</div>`;
 const ils=(e.mv||[]).filter(m=>IL[m[1]]);
 if(ils.length){
  h+=`<div class="illw${ils.length==1?" one":""}"><div class="ill">`+ils.map(m=>illHTML(m,ils.length>1)).join("")+`</div>`;
  if(ils.some(m=>IL[m[1]].length>1))h+=`<div class="arwbar"><button type="button" class="arwbtn" data-arw aria-pressed="${arwOn}">${arwLabel()}</button></div>`;
  h+=`</div>`;
 }
 h+=`<div class="sh">뜻 갈래</div>`+e.s.map(s=>`<div class="sn">${G.ico(s.i)}<div><div class="nm"><span>${esc(s.n)}</span>${s.ty&&s.ty!="-"?tyPill(s.ty):""}</div><div class="ds">${esc(s.d)}</div>${chips(s.v,typeOf(e,s),e.k=="fremd")}${s.e.map(x=>exHTML(x[0],x[1])).join("")}</div></div>`).join("");
 if(e.dp)h+=`<div class="sh">같은 낱말, 두 가지 뜻</div>`+e.dp.map(dpHTML).join("");
 h+=`<div class="tipline">한 줄 정리: ${esc(e.t)}</div>`;
 if(e.vs&&e.vs.length)h+=`<div class="sh">비슷한 말과 구분</div>`+e.vs.map(r=>`<div class="vsr"><span class="w">${esc(r[0])}</span>${esc(r[1])}<div class="de" lang="de">${esc(r[2])}</div><div class="ko">${esc(r[3])}</div></div>`).join("");
 if(e.form&&e.form.length)h+=`<div class="sh">문법 메모</div><ul class="frm">`+e.form.map(x=>`<li>${esc(x)}</li>`).join("")+`</ul>`;
 if(e.err&&e.err.length)h+=`<div class="sh">자주 틀리는 문장</div>`+e.err.map(r=>`<div class="err"><span class="x" lang="de">${esc(r[0])}</span><br><span class="o" lang="de">${esc(r[1])}</span><br><span class="ko">${esc(r[2])}</span></div>`).join("");
 if(e.nom)h+=`<div class="sh">명사에서도 같은 그림</div>`+chips(e.nom,"");
 const rel=F.filter(f=>f.it.some(it=>{const p=prefixOf(it[0],it[1]);return p&&p.k==e.k}));
 if(rel.length)h+=`<div class="sh">이 전철이 나오는 동사 가족</div><div class="rel">`+rel.map(f=>`<button type="button" class="chip" data-go="f/${esc(f.v)}" lang="de">${esc(f.v)}</button>`).join("")+`</div>`;
 return h+`</div>`;
}
function openEntry(k){
 const e=BY[k];if(!e){go("inhalt");return}
 const order=sorted(),i=order.indexOf(e),prev=order[i-1],next=order[i+1];
 SEC.list.querySelector("#listWrap")||wrapList();
 $("#listWrap").hidden=true;
 const d=$("#detail");d.hidden=false;
 d.innerHTML=`<div class="dbar"><button type="button" class="btn" data-go="inhalt">← 목록</button><span class="sp"></span>`+
  (prev?`<button type="button" class="btn" data-go="p/${esc(prev.k)}" lang="de">← ${esc(short(prev))}</button>`:"")+
  (next?`<button type="button" class="btn" data-go="p/${esc(next.k)}" lang="de">${esc(short(next))} →</button>`:"")+`</div>`+entryHTML(e);
 show("list");
}
function wrapList(){ /* 목록과 상세를 한 섹션 안에서 바꿔 보여 줍니다 */
 const w=document.createElement("div");w.id="listWrap";while(SEC.list.firstChild)w.appendChild(SEC.list.firstChild);SEC.list.appendChild(w);
 const d=document.createElement("div");d.id="detail";d.hidden=true;SEC.list.appendChild(d);
}
wrapList();drawList();

/* ---------- 기본 규칙 ---------- */
SEC.regeln.innerHTML=regelnHTML();

/* ---------- 동사 가족 ---------- */
let fq="";
SEC.familien.innerHTML=`<div id="famWrap"><h2>동사 가족</h2>
<p class="lead">기본 동사 하나에 전철을 바꿔 붙이면 뜻이 어떻게 갈리는지 나란히 봅니다. 동사를 누르면 그 가족이 열립니다.</p>
<div class="tools"><input id="fq" type="search" autocomplete="off" placeholder="찾기 (예: gehen, 넘어지다)" aria-label="동사 가족 찾기"></div>
<div class="count" id="fcnt"></div><div class="ftiles" id="flist"></div></div><div id="famDetail" hidden></div>`;
const FHAY={};F.forEach(f=>FHAY[f.v]=(f.v+" "+f.ko+" "+f.it.map(it=>it[0]+" "+it[3]).join(" ")).toLowerCase());
function drawFam(){
 const q=fq.trim().toLowerCase(),L=F.filter(f=>!q||FHAY[f.v].includes(q));
 $("#fcnt").textContent=q?`${L.length}개 찾음 · 전체 ${F.length}개`:`기본 동사 ${F.length}개 · 전철이 붙은 동사 ${F.reduce((n,f)=>n+f.it.length,0)}개`;
 $("#flist").innerHTML=L.map(f=>`<button type="button" class="ftile" data-go="f/${esc(f.v)}"><span class="n" lang="de">${esc(f.v)}</span><span class="c">${esc(f.ko)}</span><span class="m">${f.lv} · ${f.it.length}개</span></button>`).join("")||`<div class="box center ko">찾는 동사가 없습니다.</div>`;
}
$("#fq").addEventListener("input",ev=>{fq=ev.target.value;drawFam()});
drawFam();
function famHTML(f){
 let h=`<div class="fh"><div class="p"><span lang="de">${esc(f.v)}</span><span class="pill lv">${f.lv}</span></div><div class="fm"><b>${esc(f.ko)}</b> · <span lang="de">${esc(f.fm)}</span></div><div class="ds">${esc(f.d)}</div><div class="fov">`+
  f.it.map((it,i)=>`<button type="button" class="v" data-jump="fi-${i}"><b lang="de">${mk(it[0],it[1])}</b><span>${esc(it[3].split(/[;,]/)[0])}</span></button>`).join("")+`</div></div>`;
 h+=f.it.map((it,i)=>{const p=prefixOf(it[0],it[1]);
  return `<div class="fi" id="fi-${i}">${G.ico(it[2])}<div><div class="w"><span lang="de">${mk(it[0],it[1])}</span>${tyPill(it[1])}${p?`<button type="button" class="plink ko" data-go="p/${esc(p.k)}" lang="de">${esc(short(BY[p.k]))}</button>`:""}</div><div class="mn">${esc(it[3])}</div>${it[4]?`<div class="nu">${esc(it[4])}</div>`:""}${exHTML(it[5],it[6])}</div></div>`}).join("");
 return h;
}
function openFam(v){
 const f=FBY[v];if(!f){go("familien");return}
 const i=F.indexOf(f),prev=F[i-1],next=F[i+1];
 $("#famWrap").hidden=true;const d=$("#famDetail");d.hidden=false;
 d.innerHTML=`<div class="dbar"><button type="button" class="btn" data-go="familien">← 동사 가족</button><span class="sp"></span>`+
  (prev?`<button type="button" class="btn" data-go="f/${esc(prev.v)}" lang="de">← ${esc(prev.v)}</button>`:"")+
  (next?`<button type="button" class="btn" data-go="f/${esc(next.v)}" lang="de">${esc(next.v)} →</button>`:"")+`</div>`+famHTML(f);
 show("familien");
}
document.addEventListener("click",ev=>{const j=ev.target.closest("[data-jump]");if(!j)return;const t=document.getElementById(j.dataset.jump);if(t)t.scrollIntoView({behavior:"smooth",block:"start"})});

/* ---------- 전철 비교 ---------- */
const DUAL="겸용 전철의 두 얼굴",ALLE="전체";
const PCATS=(()=>{const c=[...new Set(V.map(x=>x.cat))];const i=c.indexOf("일상어와 격식");c.splice(i<0?c.length:i,0,DUAL);return c})();
const DPS=P.filter(e=>e.dp).flatMap(e=>e.dp);
let pcat=PCATS[0],pq="";
SEC.vergleich.innerHTML=`<h2>전철 비교</h2>
<p class="lead">뜻이 비슷하거나 함께 헷갈리는 동사를 묶어 나란히 놓았습니다. 묶음마다 무엇이 다른지 한 줄로 적고 예문을 하나씩 붙였습니다.</p>
<div class="tools"><input id="pq" type="search" autocomplete="off" placeholder="찾기 (예: aufhören, 잃어버리다)" aria-label="비교 묶음 찾기"></div>
<div class="tools"><span class="lab">갈래</span><span class="chips" id="pcats"></span></div>
<div class="count" id="pcnt"></div><div id="plist"></div>`;
function pairCard(x){
 if(x.tab)return `<div class="pair"><div class="phead"><span class="pt">${esc(x.t)}</span><span class="pcount">${x.tab.length}쌍</span></div><table class="tb t3"><tr>${x.th.map(t=>`<th>${esc(t)}</th>`).join("")}</tr>`+
  x.tab.map(r=>`<tr><td class="de" lang="de">${esc(r[0])}</td><td class="de" lang="de">${esc(r[1])}</td><td class="ko">${esc(r[2])}</td></tr>`).join("")+`</table></div>`;
 return `<div class="pair"><div class="phead"><span class="pt">${esc(x.t)}</span><span class="pcount">${x.it.length}개 비교</span></div>`+
  x.it.map(it=>{const p=prefixOf(it[0],it[1]);return `<div class="pi">${G.ico(it[2])}<div class="pn"><span lang="de">${mk(it[0],it[1])}</span>${tyPill(it[1])}${p?`<button type="button" class="plink ko" data-go="p/${esc(p.k)}" lang="de">${esc(short(BY[p.k]))}</button>`:""}</div><div class="pd">${esc(it[3])}</div><div class="pe"><div class="de" lang="de">${esc(it[4])}</div><div class="ko">${esc(it[5])}</div></div></div>`}).join("")+`</div>`;
}
const VHAY=V.map(x=>(x.t+" "+(x.it||[]).map(it=>[it[0],it[3],it[4],it[5]].join(" ")).join(" ")+" "+(x.tab||[]).map(r=>r.join(" ")).join(" ")).toLowerCase());
const DHAY=DPS.map(d=>(d[0]+" "+d[1].join(" ")+" "+d[2].join(" ")).toLowerCase());
const dualIntro=`<p class="ko">철자는 같지만 강세가 다르고, 뜻도 다릅니다. 밑줄 친 모음에 강세가 옵니다.</p>`;
function drawPairs(){
 const q=pq.trim().toLowerCase();let n=0,h="";
 if(q.length>=2){
  const Gs=V.filter((x,i)=>VHAY[i].includes(q)),Ds=DPS.filter((d,i)=>DHAY[i].includes(q));n=Gs.length+Ds.length;
  h=Gs.map(pairCard).join("")+(Ds.length?`<h3 class="pcat">${DUAL}</h3>`+Ds.map(dpHTML).join(""):"");
  $("#pcnt").textContent=n?`${n}묶음 찾음`:"";
  if(!n)h=`<div class="box center ko">찾는 낱말이 들어 있는 묶음이 없습니다.</div>`;
 }else{
  h=(pcat==ALLE?PCATS:[pcat]).map(c=>{
   if(c==DUAL){n+=DPS.length;return `<h3 class="pcat">${c}</h3>`+dualIntro+DPS.map(dpHTML).join("")}
   const Gs=V.filter(x=>x.cat==c);n+=Gs.length;return `<h3 class="pcat">${esc(c)}</h3>`+Gs.map(pairCard).join("")}).join("");
  $("#pcnt").textContent=`${n}묶음 · 전체 ${V.length+DPS.length}묶음`;
 }
 $("#plist").innerHTML=h;
 document.querySelectorAll("#pcats .chip").forEach(x=>x.classList.toggle("on",q.length<2&&x.textContent==pcat));
}
function setPcat(v){pcat=PCATS.includes(v)||v==ALLE?v:PCATS[0];pq="";$("#pq").value="";drawPairs()}
PCATS.concat(ALLE).forEach(v=>{const c=document.createElement("button");c.type="button";c.className="chip";c.textContent=v;c.onclick=()=>setPcat(v);$("#pcats").appendChild(c)});
$("#pq").addEventListener("input",ev=>{pq=ev.target.value;drawPairs()});
drawPairs();

/* ---------- 퀴즈 ---------- */
SEC.quiz.innerHTML=`<h2>퀴즈</h2>
<div id="qSet"><p class="lead">범위, 유형, 문항 수를 고른 뒤 시작합니다. 답을 고르면 해설이 나오고, 그 전철의 설명으로 바로 갈 수 있습니다.</p>
<div class="box">
<div class="tools"><span class="lab">범위</span><span class="chips" id="qG"></span></div>
<div class="tools"><span class="lab">유형</span><span class="chips" id="qT"></span></div>
<div class="tools"><span class="lab">문항</span><span class="chips" id="qN"></span></div>
<div class="count" id="qAvail"></div>
<div class="row"><button type="button" class="btn pri" id="qGo">시작</button></div>
</div></div>
<div id="qPlay" hidden>
<div class="bar"><i id="qbar"></i></div><div class="center ko" id="qinfo"></div>
<div class="box"><div class="qtype ko" id="qtype"></div><div class="q" id="qtext" lang="de"></div><div class="opts" id="qopts"></div><div id="qexp" class="note" hidden></div></div>
<div class="row"><button type="button" class="btn" id="qCard" hidden></button><button type="button" class="btn pri" id="qNext" hidden></button></div>
<div class="row"><button type="button" class="btn" id="qQuit">그만하고 설정으로</button></div>
</div>
<div id="qEnd" hidden></div>`;
const QG={"전체":null,"분리":["sep1","sep2"],"비분리":["ins"],"겸용":["dual"],"명사·형용사":["nom"]};
const QT={"모두":null,"전철 고르기":"p","형태":"f","뜻":"m"};
const QTN={p:"빈칸에 알맞은 전철을 고르세요",f:"알맞은 형태를 고르세요",m:"우리말 뜻을 고르세요"};
let qG="전체",qT="모두",qN="20";
function qChips(box,arr,get,set){arr.forEach(v=>{const c=document.createElement("button");c.type="button";c.className="chip"+(v==get()?" on":"");c.textContent=v;
 c.onclick=()=>{set(v);box.querySelectorAll(".chip").forEach(x=>x.classList.toggle("on",x.textContent==v));qCount()};box.appendChild(c)})}
qChips($("#qG"),Object.keys(QG),()=>qG,v=>qG=v);
qChips($("#qT"),Object.keys(QT),()=>qT,v=>qT=v);
qChips($("#qN"),["10","20","40","전체"],()=>qN,v=>qN=v);
const pool=()=>Q.filter(q=>(!QG[qG]||QG[qG].includes(BY[q[0]].g))&&(!QT[qT]||QT[qT]==q[1]));
function qCount(){const n=pool().length;$("#qAvail").textContent=`이 조건의 문제 ${n}개 · 전체 ${Q.length}개`;$("#qGo").disabled=!n}
qCount();
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let qs=[],qi=0,score=0,answered=false,wrong=[];
const qFill=(q,ans)=>esc(q[2]).replace("___",ans==null?`<span style="letter-spacing:.06em;opacity:.7">___</span>`:`<u>${esc(ans)}</u>`);
function qStart(list){qs=list;qi=0;score=0;wrong=[];$("#qSet").hidden=true;$("#qEnd").hidden=true;$("#qPlay").hidden=false;qShow();window.scrollTo(0,0)}
$("#qGo").onclick=()=>{let L=shuffle(pool());if(qN!="전체")L=L.slice(0,+qN);qStart(L)};
function qReset(){$("#qSet").hidden=false;$("#qPlay").hidden=true;$("#qEnd").hidden=true;qCount();window.scrollTo(0,0)}
$("#qQuit").onclick=qReset;
function qShow(){
 if(qi>=qs.length)return qFinish();
 const q=qs[qi];answered=false;
 $("#qtype").textContent=QTN[q[1]];
 const tx=$("#qtext");tx.innerHTML=qFill(q,null);tx.lang=/[가-힣]/.test(q[2])?"ko":"de";
 $("#qinfo").textContent=`${qi+1} / ${qs.length} · 맞힌 문제 ${score}`;$("#qbar").style.width=(qi/qs.length*100)+"%";
 $("#qexp").hidden=true;$("#qNext").hidden=true;$("#qCard").hidden=true;
 const box=$("#qopts");box.innerHTML="";box.className="opts"+(q[3].some(t=>t.length>16)?" long":"");
 shuffle(q[3].map((t,i)=>[t,i])).forEach(([t,i])=>{
  const b=document.createElement("button");b.type="button";b.textContent=t;if(!/[가-힣]/.test(t))b.lang="de";
  b.onclick=()=>{
   if(answered)return;answered=true;
   const ok=i==0;if(ok)score++;else wrong.push(q);
   b.classList.add(ok?"ok":"no");
   if(!ok)[...box.children].forEach(x=>{if(x.textContent==q[3][0])x.classList.add("ok")});
   if(q[2].includes("___"))tx.innerHTML=qFill(q,q[3][0]);
   const e=$("#qexp");e.hidden=false;e.innerHTML=(ok?`<b class="ok">정답입니다.</b> `:`<b class="no">정답: <span${/[가-힣]/.test(q[3][0])?"":' lang="de"'}>${esc(q[3][0])}</span></b><br>`)+esc(q[4]);
   $("#qinfo").textContent=`${qi+1} / ${qs.length} · 맞힌 문제 ${score}`;
   const c=$("#qCard");c.hidden=false;c.textContent=short(BY[q[0]])+" 설명 보기";c.onclick=()=>go("p/"+q[0]);
   const n=$("#qNext");n.hidden=false;n.textContent=qi+1>=qs.length?"결과 보기":"다음 문제";n.onclick=()=>{qi++;qShow()};n.focus();
  };
  box.appendChild(b);
 });
}
function qFinish(){
 $("#qPlay").hidden=true;const end=$("#qEnd");end.hidden=false;
 let h=`<div class="box center"><div class="q">${qs.length}문제 중 ${score}문제 정답</div><div class="ko">정답률 ${Math.round(score/qs.length*100)}%</div></div>`;
 if(wrong.length)h+=`<h3>틀린 문제</h3>`+wrong.map(q=>`<div class="box"><div class="de" lang="de" style="font-weight:500">${qFill(q,q[2].includes("___")?q[3][0]:null)}</div>${q[2].includes("___")?"":`<div class="o" style="color:var(--nom);font-weight:600;margin-top:4px">정답: ${esc(q[3][0])}</div>`}<div class="ko">${esc(q[4])}</div><div style="margin-top:6px"><button type="button" class="plink" data-go="p/${esc(q[0])}">${esc(short(BY[q[0]]))} 설명 보기</button></div></div>`).join("");
 h+=`<div class="row">`+(wrong.length?`<button type="button" class="btn pri" id="qRetry">틀린 문제 다시 풀기</button>`:"")+`<button type="button" class="btn" id="qBack">설정으로</button></div>`;
 end.innerHTML=h;
 if(wrong.length)$("#qRetry").onclick=()=>qStart(shuffle(wrong));
 $("#qBack").onclick=qReset;
 window.scrollTo(0,0);
}

/* ---------- 표지와 주소 ---------- */
(function(){
 const cover=$("#cover"),app=$("#app");
 const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 const foot=$("#cover-n");if(foot)foot.textContent=`${P.length} Präfixe · ${WORDS.toLocaleString("de-DE")} Wörter`;
 try{history.scrollRestoration="manual"}catch(e){}
 const mem={};let last=null;
 window.route=function(){
  let h="";try{h=decodeURIComponent(location.hash.slice(1))}catch(e){h=location.hash.slice(1)}
  if(last!=null)mem[last]=window.scrollY;
  const on=h!=="";
  cover.hidden=on;app.hidden=!on;cover.classList.remove("leave");
  if(on&&last===""){app.classList.remove("view");void app.offsetWidth;app.classList.add("view")}
  let y=0;
  if(!on){}
  else if(h.startsWith("p/"))openEntry(h.slice(2));
  else if(h.startsWith("f/"))openFam(h.slice(2));
  else{
   const t=TABS.find(x=>x[2]==h)||TABS[0];
   if(t[0]=="list"){$("#detail").hidden=true;$("#listWrap").hidden=false}
   if(t[0]=="familien"){$("#famDetail").hidden=true;$("#famWrap").hidden=false}
   show(t[0]);y=mem[h]||0;
  }
  last=h;window.scrollTo(0,y);
 };
 $("#start").addEventListener("click",()=>{if(reduce){location.hash="#inhalt";return}cover.classList.add("leave");setTimeout(()=>{location.hash="#inhalt"},230)});
 window.addEventListener("hashchange",route);
 route();
})();
