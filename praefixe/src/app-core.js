/* ===================== 공통 도구 ===================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const pv=s=>s?s.split("|").map(x=>{const i=x.indexOf("=");return i<0?[x,""]:[x.slice(0,i),x.slice(i+1)]}):[];
const BY={};P.forEach(e=>BY[e.k]=e);
const FBY={};F.forEach(f=>FBY[f.v]=f);

/* 묶음(목록의 갈래) */
const GROUPS=[
 ["sep1","분리전철 · 기본","전치사에서 온 전철입니다. 강세를 받고, 문장에서 떨어져 끝으로 갑니다.","분리","sep"],
 ["sep2","분리전철 · 방향과 움직임","부사·형용사·명사에서 온 전철입니다. 뜻이 뚜렷하고 늘 떨어집니다.","분리","sep"],
 ["ins","비분리전철","절대 떨어지지 않고 강세도 받지 않습니다. 과거분사에 ge-가 없습니다.","비분리","ins"],
 ["dual","분리·비분리 겸용","같은 전철이 뜻에 따라 떨어지기도 하고 붙어 있기도 합니다.","겸용","dual"],
 ["nom","명사·형용사의 전철","동사가 아닌 낱말 앞에 붙어 뜻을 더합니다.","명사·형용사","nom"]];
const GI={};GROUPS.forEach(g=>GI[g[0]]=g);
const LEVELS=[["A1","가장 먼저 만나는 전철"],["A2","일상 대화에 자주 나오는 전철"],["B1","글과 시험에서 늘어나는 전철"],["B2","신문과 공식적인 글의 전철"]];
const typePill=g=>`<span class="pill ty-${GI[g][4]}">${GI[g][3]}</span>`;
const tyPill=t=>t=="분리"?`<span class="pill ty-sep">분리</span>`:t=="비분리"?`<span class="pill ty-ins">비분리</span>`:"";

/* ---------- 전철을 찾아 색을 넣고, 강세가 오는 모음에 밑줄을 긋습니다 ----------
   분리: 전철에 강세. 비분리: 전철 다음 음절에 강세. */
const SEP=["auseinander","durcheinander","gegenüber","hinterher","nebenher","dazwischen","zusammen","entgegen","beiseite","zurecht","überein","wiederauf","wiedergut","wiederher","hinunter","herunter","hinüber","herüber","hindurch","daneben","zurück","vorbei","weiter","wieder","voraus","vorher","hinein","herein","hinaus","heraus","hinauf","herauf","hervor","herbei","hinweg","herum","heran","hinzu","hinab","herab","runter","rüber","dabei","davon","nieder","empor","umher","bevor","kaputt","kennen","schwarz","fertig","schwer","leicht","krank","unter","hinter","durch","wider","statt","stand","preis","frei","klar","wahr","groß","fest","fort","fern","heim","hoch","teil","halt","leid","kopf","irre","fehl","voll","dazu","rein","raus","rauf","über","nach","aus","auf","bei","ein","mit","vor","los","weg","her","hin","dar","eis","gut","ran","rum","tot","um","ab","an","zu","da"];
const INS=["wieder","hinter","durch","unter","wider","miss","über","voll","emp","ent","ver","zer","be","er","ge","um"];
const ST={"zurück":3,zusammen:3,vorbei:4,entgegen:4,hinein:3,herein:3,hinaus:3,heraus:3,hinauf:3,herauf:3,hinunter:3,herunter:3,"hinüber":3,"herüber":3,heran:3,herum:3,hervor:4,herbei:4,hinzu:4,hindurch:4,hinweg:4,herab:3,hinab:3,voraus:3,vorher:4,zurecht:3,bevor:3,"überein":4,auseinander:6,durcheinander:8,"gegenüber":5,empor:3,umher:3,hinterher:7,nebenher:6,dabei:3,dazu:3,davon:3,daneben:3,dazwischen:4,beiseite:4,wiederauf:6,wiedergut:7,wiederher:7,kaputt:3};
SEP.sort((a,b)=>b.length-a.length);INS.sort((a,b)=>b.length-a.length);
const VOK=/[aeiouäöüy]+/i;
/* 강세가 오는 모음 하나(또는 이중모음 하나)에만 밑줄을 긋습니다. befreien 은 ei, überqueren 은 e 입니다(qu 의 u 는 자음). */
const DIG=["ei","ai","au","eu","äu","ie","aa","ee","oo","ey","ay"];
const ustress=(w,from)=>{
 const lw=w.toLowerCase();let i=from;
 while(i<w.length&&!(/[aeiouäöüy]/.test(lw[i])&&!(lw[i]=="u"&&lw[i-1]=="q")))i++;
 if(i>=w.length)return esc(w);
 const n=DIG.includes(lw.slice(i,i+2))?2:1;
 return esc(w.slice(0,i))+`<span class="sx">${esc(w.slice(i,i+n))}</span>`+esc(w.slice(i+n));
};
/* 외래 전철(re-, kon- …)은 「외래 전철」 항목 안에서만 찾습니다(fr=true). probieren, regieren 같은 낱말을 잘못 가르지 않기 위해서입니다. */
const FRM=["inter","trans","kon","kom","kol","kor","des","dis","prä","pro","sub","re","de","in","im","ex","ko"];
const FRX={destabilisieren:"de"};
function mk(word,type,fr){
 let pre="",w=word;
 if(/^sich /.test(w)){pre="sich ";w=w.slice(5)}
 if(!type||/\s/.test(w)||/^[A-ZÄÖÜ]/.test(w))return esc(word);
 const lw=w.toLowerCase();
 if(type=="분리"){
  const p=SEP.find(x=>lw.startsWith(x)&&lw.length>x.length+2);
  if(!p)return esc(word);
  return esc(pre)+`<span class="pf sep">${ustress(w.slice(0,p.length),ST[p]||0)}</span>`+esc(w.slice(p.length));
 }
 if(type=="비분리"){
  let p=INS.find(x=>lw.startsWith(x)&&lw.length>x.length+2);
  if(fr){
   p=FRX[lw]||FRM.find(x=>lw.startsWith(x));
   if(p&&!/ieren$/.test(lw))return esc(pre)+`<span class="pf ins">${esc(w.slice(0,p.length))}</span>`+ustress(w.slice(p.length),0);
  }
  if(/ieren$/.test(lw)){ /* -ieren 으로 끝나면 강세는 늘 ie 에 옵니다 (reservieren, verlieren) */
   const k=w.length-5,nat=p&&(fr||!VOK.test(lw.slice(p.length,k)));
   return esc(pre)+(nat?`<span class="pf ins">${esc(w.slice(0,p.length))}</span>`+esc(w.slice(p.length,k)):esc(w.slice(0,k)))+`<span class="sx">ie</span>`+esc(w.slice(k+2));
  }
  if(!p)return esc(word);
  const rest=w.slice(p.length);
  if(lw=="missverstehen")return esc(pre)+`<span class="pf ins">${ustress("miss",0)}</span>`+esc(rest);
  return esc(pre)+`<span class="pf ins">${esc(w.slice(0,p.length))}</span>`+ustress(rest,0);
 }
 return esc(word);
}
/* 문장 속 낱말 강조 없이 그대로 */
const exHTML=(de,ko)=>`<div class="ex"><div class="de" lang="de">${esc(de)}</div><div class="ko">${esc(ko)}</div></div>`;
const chips=(v,type,fr)=>`<div class="vc">`+pv(v).map(([w,g])=>`<span class="v"><b lang="de">${mk(w,type,fr)}</b>${g?`<span>${esc(g)}</span>`:""}</span>`).join("")+`</div>`;

/* ---------- 대표 문장 그림 ----------
   IL[원형] = [우리말 문장, 화살표 …]. 화살표는 그림 위 좌표(가로 0–100, 세로 0–75)의 SVG 경로입니다. */
const ilFile=w=>"img/"+w.replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss")+".webp";
const arwSVG=a=>a.length?`<svg class="arw" viewBox="0 0 100 75" aria-hidden="true">`+a.map(d=>`<path class="h" d="${d}" marker-end="url(#pfx-ahw)"/>`).join("")+a.map(d=>`<path class="c" d="${d}" marker-end="url(#pfx-ah)"/>`).join("")+`</svg>`:"";
/* m = 대표 문장 한 줄 [종류, 원형, 문장, …]. pill 이 참이면 분리·비분리 표시를 붙입니다(겸용 전철). */
function illHTML(m,pill){
 const il=IL[m[1]];if(!il)return"";
 return `<figure><div class="ilw"><img src="${ilFile(m[1])}" width="640" height="480" alt="" loading="lazy" decoding="async">${arwSVG(il.slice(1))}</div><figcaption>${pill?tyPill(m[0]):""}<b lang="de">${esc(m[2])}</b><span class="ko">${esc(il[0])}</span></figcaption></figure>`;
}

/* ---------- 전철 글자로 항목 찾기 (동사 가족에서 전철 항목으로 가는 링크) ---------- */
const KEYMAP={};
"hinein herein hinaus heraus hinauf herauf hinunter herunter hinüber herüber heran herum hervor herbei hinzu hindurch hinweg rein raus rauf runter rüber ran rum herab hinab".split(" ").forEach(x=>KEYMAP[x]="hinher");
"dar voraus vorher zurecht bevor überein auseinander durcheinander gegenüber empor nieder umher hinterher nebenher dabei dazu davon daneben dazwischen da beiseite".split(" ").forEach(x=>KEYMAP[x]="rest");
"teil statt fern heim kennen hoch wahr preis stand halt kaputt tot klar gut schwer leicht frei krank schwarz fertig groß leid eis kopf irre fehl".split(" ").forEach(x=>KEYMAP[x]="wort");
["wiederauf","wiedergut","wiederher"].forEach(x=>KEYMAP[x]="wieder");
function prefixOf(word,type){
 let w=word.replace(/^sich /,"").toLowerCase();
 if(!type||/\s/.test(w))return null;
 const p=(type=="분리"?SEP:INS).find(x=>w.startsWith(x)&&w.length>x.length+2);
 if(!p)return null;
 const k=BY[p]?p:KEYMAP[p];
 return k&&BY[k]?{p,k}:null;
}
