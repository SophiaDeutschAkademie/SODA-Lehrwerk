/* 눈치코치의 변화 훈련 설명 점검: node tools/coach/form.test.js (모든 설명을 보려면 뒤에 아무 말이나 붙인다). 나올 수 있는 관계대명사 문장을 모두 만들어 따로 적은 정답표와 맞춰 본다 */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'../..'),O=ROOT+'/formentrainer/assets/';global.window=global;(0,eval)(fs.readFileSync(O+'data.js','utf8'));
const E=require(O+'engine.js');E.init(global.FTD);require(ROOT+'/assets/coach/form.js');const {relOf,hintOf,whyOf,clueOf}=global.SodaCoachForm;
const KEY=[[/, mit /,'3격'],[/, von /,'3격'],[/, in /,'3격'],[/, auf /,'4격'],[/, für /,'4격'],[/helfe\.|gehört\.|gegeben habe\./,'3격'],[/getroffen|gekauft|empfehlen|besuche\.|suche\./,'4격'],[/dessen|deren/,'2격'],[/./,'1격']];
const TAB={'1격':'der die das die','4격':'den die das die','3격':'dem der dem denen','2격':'dessen deren dessen deren'},GI=['남성','여성','중성','복수'];
let R=E.rng(1),S=new Map(),bad=[],txt=s=>s.replace(/<[^>]+>/g,'');
for(let i=0;i<60000;i++){const it=E.gen('rel',{},R);S.set(it.full[0][1],it)}
const show=new Map();
for(const [s,it] of S){const r=relOf(it),c=KEY.find(k=>k[0].test(s))[1];if(!r){bad.push('설명 없음 '+s);continue}
 if(r.c!==c||!r.e.includes(c))bad.push('격 '+s+' '+r.e);if(TAB[c].split(' ')[GI.indexOf(r.g)]!==it.ans||r.a!==it.ans)bad.push('꼴 '+s);
 const h=txt(hintOf(it));if(new RegExp('(^| )'+it.ans+'( |$)').test(h.replace(/das (Fahrrad|Buch)/g,'').replace(/[^a-zäöüß ]/g,' '))||/3격이에요\. 그래서/.test(h)||(h.includes(c)&&!/mir는/.test(h)))bad.push('단서에 답 '+s+' '+h);
 if(it.why.some(w=>/[{}]|undefined/.test(w)))bad.push('깨짐 '+s);
 const k=r.h.replace(/<b lang.*?<\/b>.*/,'G');if(!show.has(k))show.set(k,s+'\n   단서: '+h+'\n   설명: '+txt(whyOf(it)))}
console.log('관계대명사 문장',S.size,'잘못',bad.length);bad.slice(0,10).forEach(x=>console.log(x));if(process.argv[2])for(const v of show.values())console.log(v);
let n=0,no=0,leak=0;for(const d of E.DRILLS){if(d.id==='rel')continue;const L=d.cur?E.curAll(d.id):Array.from({length:600},()=>E.gen(d.id,{},R));let ex='';L.forEach(it=>{if(!it)return;it.drill=d.id;n++;const h=txt(hintOf(it));if(!h)no++;else if(!ex)ex=h+' ⟵ '+it.full[0][1];if(/undefined|[{}]/.test(h))leak++});if(process.argv[2])console.log(d.id,'|',ex)}
console.log('다른 연습 문항',n,'단서 없음',no,'깨짐',leak);
if(bad.length||leak)process.exit(1);
