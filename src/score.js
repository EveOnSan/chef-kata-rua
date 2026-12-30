import {ING,EGG_STYLES} from './data.js';import {g} from './game.js';import {smooth,clamp} from './geo.js';
const AX={salt:'เค็ม',sweet:'หวาน',sour:'เปรี้ยว'};
const sheetId=s=>'egg';const base=id=>['egg','boiled','poached','curd','ribbon'].includes(id)?'egg':id;
export const minCount=id=>id==='rice'?100:id==='egg'?1:['noodle','minced'].includes(id)?8:3;
export function countIn(ves){const c={};for(const p of g.pieces)if(!p.held&&(ves?p.ves===ves:p.ves)){const b=base(p.id);c[b]=(c[b]||0)+1}for(const s of g.sheets)if(!s.held&&(ves?s.ves===ves:s.ves))c.egg=(c.egg||0)+1;return c}
export function axis(v,[lo,hi]){if(v>=lo&&v<=hi)return 1;const w=(hi-lo)*.9+.12;return clamp(1-(v<lo?lo-v:v-hi)/w)}
export function word(k,v,[lo,hi]){if(v<lo*.45)return lo>0?`แทบไม่${AX[k]}เลย`:'';if(v<lo)return `${AX[k]}น้อยไปนิด`;if(v>hi*1.6)return `${AX[k]}จัดเกินไป`;if(v>hi)return `${AX[k]}ไปหน่อย`;return ''}
// โหมดอิสระ: บอกรสและเดาชื่อจากของในจาน ไม่ให้คะแนน
const SHORT={shrimp:'กุ้ง',squid:'ปลาหมึก',chicken:'ไก่',pork:'หมู',minced:'หมูสับ',fishball:'ลูกชิ้น',egg:'ไข่'},AROMA={basil:'กะเพรา',lemongrass:'ตะไคร้',galangal:'ข่า',kaffir:'ใบมะกรูด',garlic:'กระเทียม',chili:'พริก',tomato:'มะเขือเทศ',onion:'หอมใหญ่',mushroom:'เห็ด'};
function freeInfo(d,c,t){const f=(n,v,a,b)=>v>=b?n+'จัด':v>=a?n:'',flav=[f('เค็ม',t.salt,.35,1.9),f('หวาน',t.sweet,.6,3.5),f('เปรี้ยว',t.sour,.14,.8),f('เผ็ด',(t.spicy||0)+(c.chili||0)*.02,.05,.45)].filter(Boolean),soup=d.water>150,ks=Object.keys(c);
  const main=Object.keys(SHORT).find(k=>c[k]),ar=Object.keys(AROMA).find(k=>c[k]),body=(main?SHORT[main]:ar||!ks.some(k=>!['rice','noodle'].includes(k))?'':'ผัก')+(ar?AROMA[ar]:'');
  return{used:ks.map(k=>ING[k].name),flav:flav.join(' ')||'รสจืด',name:((c.noodle?'เส้นเล็ก':'')+(soup?(c.noodle?'น้ำ':'ต้ม'):(c.rice>=100?'ข้าว':'')+(body?'ผัด':''))+body)||'เมนูลับ'}}
export function score(menu){const d=g.dish,out={notes:[]};
  if(menu.lab){const n=g.stats.styles.size;out.stars=n;out.total=n*20;out.lab=Object.entries(EGG_STYLES).map(([k,v])=>[v,g.stats.styles.has(k)]);return out}
  const t=d.taste(menu.exclude||[]);out.taste=t;let T=0;for(const k of['salt','sweet','sour']){T+=axis(t[k],menu.taste[k])*({salt:.45,sweet:.25,sour:.3}[k]);const w=!menu.free&&word(k,t[k],menu.taste[k]);w&&out.notes.push(w)}
  const c=countIn(d),miss=[];let have=0;for(const row of menu.need){if(row.some(id=>(c[id]||0)>=minCount(id)))have++;else miss.push(ING[row[0]].name)}out.miss=miss;let comp=have/(menu.need.length||1);const bon=menu.bonus.filter(id=>c[id]).length;if(miss.length)out.notes.push('ขาด'+miss.join(', '));
  const by={};const push=(id,ck,ch)=>(by[id]=by[id]||[]).push([ck,ch]);for(const p of g.pieces)if(p.ves===d)push(p.id,p.cook,p.char);for(const s of g.sheets)if(s.ves===d)push(s.kind,s.cook,Math.max(0,Math.max(s.brownA,s.brownB)-1.25));
  let D=0,W=0,burnt=0;for(const id in by){const I=ING[id],l=by[id];let a=0,raw=0,bu=0,over=0;for(const [ck,ch] of l){const u=I?.rawOk?1:id==='boiled'?smooth(.3,.5,ck):smooth(.4,.8,ck),b=1-smooth(.22,.75,ch),o=I?.group==='เครื่องหอม'?1:1-smooth(2.2,3.6,ck)*.35;a+=u*b*o;raw+=u<.6;bu+=b<.6;over+=o<.8&&!I?.rawOk&&I?.group!=='เครื่องหอม'}const n=l.length,w=['pork','minced','chicken','shrimp','squid','fishball','egg','rice','noodle','fried','omelette'].includes(id)?2:1;D+=a/n*w;W+=w;const nm=I?.name||EGG_STYLES[id];if(raw>n*.3)out.notes.push(nm+'ยังไม่สุก');else if(bu>n*.25){out.notes.push(nm+'ไหม้');burnt++}else if(over>n*.4)out.notes.push(nm+'สุกเกินไป')}
  const done=W?D/W:0;if(burnt)T*=.85;for(const p of g.pieces)if(p.ves===d&&p.id==='boiled'){out.notes.push(`ไข่ต้มราว ${Math.round(p.cook*10)} นาที ${p.cook<.55?'ไข่แดงเหลว':p.cook<.9?'ไข่แดงเป็นยางมะตูม':'ไข่แดงสุกแข็ง'}`);break}
  if(menu.free){out.free=freeInfo(d,c,t);out.done=done;if(g.stats.broke)out.notes.push(`ทำไข่ตกแตก ${g.stats.broke} ฟอง`);return out}
  if(!Object.keys(by).length){comp=0;T=0}
  if(comp<.5)T*=.6;out.parts={taste:T,comp,done};out.total=Math.min(100,Math.round(T*40+comp*30+done*30+bon*2));out.stars=out.total>=88?5:out.total>=74?4:out.total>=58?3:out.total>=38?2:1;if(g.stats.broke)out.notes.push(`ทำไข่ตกแตก ${g.stats.broke} ฟอง`);if(!out.notes.length)out.notes.push('รสกลมกล่อม สุกกำลังดี ครบเครื่อง');return out}
