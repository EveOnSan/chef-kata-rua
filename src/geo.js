import * as THREE from 'three';
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {ConvexGeometry} from 'three/examples/jsm/geometries/ConvexGeometry.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const C=(r,g,b)=>g===undefined?new THREE.Color(r):new THREE.Color().setRGB(r,g,b);
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h3=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
export function noise(x,y=0,z=0){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let a=x-X,b=y-Y,c=z-Z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
  const l=(p,q,t)=>p+(q-p)*t;return l(l(l(h3(X,Y,Z),h3(X+1,Y,Z),a),l(h3(X,Y+1,Z),h3(X+1,Y+1,Z),a),b),l(l(h3(X,Y,Z+1),h3(X+1,Y,Z+1),a),l(h3(X,Y+1,Z+1),h3(X+1,Y+1,Z+1),a),b),c)}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const lerp=(a,b,t)=>a+(b-a)*t;

export function paint(g,f){const p=g.attributes.position,n=g.attributes.normal,a=new Float32Array(p.count*3);
  const c=new THREE.Color();for(let i=0;i<p.count;i++){const r=typeof f==='function'?f(p.getX(i),p.getY(i),p.getZ(i),n?n.getX(i):0,n?n.getY(i):0,n?n.getZ(i):0,c)||c:f;a[i*3]=r.r;a[i*3+1]=r.g;a[i*3+2]=r.b}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));return g}
export function prep(g){if(g.index)g=g.toNonIndexed();for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);if(!g.attributes.color)paint(g,C(1,1,1));return g}
export const merge=(...l)=>mergeGeometries(l.flat().map(prep));
export function warp(g,f){const p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);f(v);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
export function blob(rx,ry,rz,amp=.15,freq=3,seed=0,detail=3){let g=new THREE.IcosahedronGeometry(1,detail);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);
  return warp(g,v=>{const k=1+amp*(noise(v.x*freq+seed,v.y*freq+seed*2,v.z*freq)-.5)*2;v.set(v.x*rx*k,v.y*ry*k,v.z*rz*k)})}
// ลากหน้าตัดไปตามเส้น: ใช้กับกุ้ง พริก เส้น ก้าน ฯลฯ
export function sweep(pts,rad,seg=20,radial=8,flat=1){const cu=new THREE.CatmullRomCurve3(pts),fr=cu.computeFrenetFrames(seg,false),pos=[],idx=[];
  for(let i=0;i<=seg;i++){const t=i/seg,p=cu.getPoint(t),r=typeof rad==='function'?rad(t):rad;for(let j=0;j<radial;j++){const a=j/radial*Math.PI*2,x=Math.cos(a)*r,y=Math.sin(a)*r*flat;
    pos.push(p.x+fr.normals[i].x*x+fr.binormals[i].x*y,p.y+fr.normals[i].y*x+fr.binormals[i].y*y,p.z+fr.normals[i].z*x+fr.binormals[i].z*y)}}
  for(let i=0;i<seg;i++)for(let j=0;j<radial;j++){const a=i*radial+j,b=i*radial+(j+1)%radial,c=a+radial,d=b+radial;idx.push(a,b,c,b,d,c)}
  for(const e of[0,seg]){const p=cu.getPoint(e/seg);pos.push(p.x,p.y,p.z);const m=pos.length/3-1;for(let j=0;j<radial;j++){const a=e*radial+j,b=e*radial+(j+1)%radial;e?idx.push(a,b,m):idx.push(b,a,m)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g}
export function leaf(len,wid,curl=.2,cup=.2,col=C(.1,.35,.08),vein=C(.35,.55,.2),nx=10,nz=6,wav=0){const g=new THREE.PlaneGeometry(1,1,nx,nz);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,a=[];for(let i=0;i<p.count;i++){const t=p.getX(i)+.5,s=p.getZ(i)*2,w=wid*Math.pow(Math.sin(Math.PI*Math.pow(t,.75)),.8);
    p.setXYZ(i,(t-.5)*len,curl*len*Math.sin(t*3)*.5+cup*wid*s*s+wav*Math.sin(t*22+s*3)*Math.abs(s)-.02,s*w*.5);
    const v=Math.max(1-Math.abs(s)*7,smooth(.86,1,Math.abs(Math.sin((t+Math.abs(s)*.25)*17)))*.45),q=col.clone().lerp(vein,clamp(v));a.push(q.r,q.g,q.b)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();return g}
const T=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return g};
export const eggShape=(r=.215,h=.285,d=4)=>{let g=new THREE.IcosahedronGeometry(1,d);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-4);return warp(g,v=>{const k=1-.16*v.x;v.set(v.x*h,v.y*r*k,v.z*r*k)})};
function wedge(R,ang,skin,flesh,seedy){const o=paint(new THREE.SphereGeometry(R,10,12,0,ang),skin);const f=(ph)=>{const g=new THREE.CircleGeometry(R,16,-Math.PI/2,Math.PI);paint(g,(x,y,z,a,b,c,q)=>{const r=Math.hypot(x,y)/R;q.copy(flesh).lerp(skin,smooth(.86,1,r));if(seedy&&r>.3&&r<.72)q.lerp(C(.85,.42,.1),.6*noise(x*40,y*40))});return g};
  const a=f(),b=f();a.rotateY(Math.PI);b.rotateY(Math.PI-ang);const ix=b.toNonIndexed();return merge(o,a,ix).translate(-R*.3,0,-R*.3)}

export const PIECE={
  rice(s){const r=rng(s*91+5),l=[];for(let i=0;i<7;i++){const g=new THREE.SphereGeometry(1,6,4);g.scale(.054,.019,.019);T(g,0,0,0,r()*6,r()*6,r()*6);const u=V(r()-.5,r()-.5,r()-.5).normalize().multiplyScalar(.1*Math.cbrt(r()));g.translate(u.x,u.y*.55,u.z);const k=.9+r()*.1;l.push(paint(g,C(k,k,k*.97)))}return merge(l)},
  noodle(s){const r=rng(s*17+3),l=[];for(let i=0;i<6;i++){const p=[],a0=r()*6,R=.13+r()*.11,ty=(r()-.5)*.16;for(let k=0;k<6;k++){const a=a0+k*.75;p.push(V(Math.cos(a)*R*(.8+r()*.5),ty+(r()-.5)*.13,Math.sin(a)*R*(.8+r()*.5)))}l.push(paint(sweep(p,.021,18,5,.65),C(.95,.94,.88)))}return merge(l)},
  egg(){return prep(paint(eggShape(),(x,y,z,a,b,c,q)=>{const n=noise(x*60,y*60,z*60);q.setRGB(.72,.42,.26).multiplyScalar(.93+n*.14)}))},
  boiled(){return prep(paint(eggShape(.205,.27),C(.97,.95,.9)))},
  pork(s){const g=new THREE.BoxGeometry(.4,.075,.27,10,2,8);warp(g,v=>{v.y+=Math.sin(v.x*7+s)*.025+.05*v.z*v.z*10*.3;const k=1+.25*(noise(v.x*6+s*9,v.z*6)-.5);v.x*=k;v.z*=k*(1-.25*Math.abs(v.x)*2)});return prep(paint(g,(x,y,z,a,b,c,q)=>{const fat=smooth(.075,.1,z+.02*Math.sin(x*20)),m=noise(x*30,y*8,z*9)*.14;q.setRGB(.95-m,.95-m,.95-m).lerp(C(1.12,1.75,1.65),fat)}))},
  minced(s){return prep(paint(blob(.135,.1,.12,.42,2.3,s*7+1,4),(x,y,z,a,b,c,q)=>{const n=noise(x*45,y*45,z*45);q.setRGB(.8+n*.3,.75+n*.45,.75+n*.45)}))},
  chicken(s){return prep(paint(blob(.21,.12,.16,.28,1.8,s*5+2,3),(x,y,z,a,b,c,q)=>{const n=noise(x*8,y*35,z*35);q.setRGB(.9+n*.12,.88+n*.13,.88+n*.13)}))},
  shrimp(){const p=[];for(let i=0;i<=9;i++){const a=-.5+i/9*4.1;p.push(V(Math.cos(a)*.155*(1-i*.012),Math.sin(a)*0+.01*i*.2,Math.sin(a)*.155))}
    const b=paint(sweep(p,t=>(.088-.055*t)*(1+.09*Math.abs(Math.sin(t*20)))*(t<.03?.6:1),44,12,.92),(x,y,z,a,q1,c,q)=>{let an=Math.atan2(z,x);if(an<-.9)an+=6.283;const band=smooth(.55,.95,Math.abs(Math.sin((an+.5)/4.1*20))),out=smooth(.13,.2,Math.hypot(x,z));q.setRGB(1.08,1.35,1.5).lerp(C(.95,.75,.72),clamp(band*.75+out*.45))});
    const e=p[9],l=[b];for(const o of[-.45,0,.45])l.push(T(leaf(.17,.075,.1,.1,C(1,.6,.5),C(1,.9,.8),5,2),.08,0,0,0,0,0).rotateY(-2.25+o).translate(e.x,e.y,e.z));return merge(l)},
  squid(){const g=new THREE.TorusGeometry(.16,.042,10,26);g.scale(1,1,1.5);g.rotateX(Math.PI/2);return prep(paint(g,(x,y,z,a,b,c,q)=>{const o=smooth(.17,.2,Math.hypot(x,z));q.setRGB(.97,.95,.94).lerp(C(.82,.6,.66),o*.5*noise(x*25,y*25,z*25)*1.6)}))},
  fishball(s){return prep(paint(blob(.16,.152,.16,.03,3,s,4),C(.97,.95,.9)))},
  garlic(s){return prep(paint(blob(.06,.04,.05,.45,2.5,s*3+4,1),C(1,.97,.88)))},
  chili(s){const g=s%2?C(.72,.03,.01):C(.12,.4,.03);if(s%3===0){const p=[V(-.16,0,0),V(-.05,.02,.01),V(.07,.01,.03),V(.18,-.02,.09)];return merge(paint(sweep(p,t=>.036*Math.sqrt(1-t*.93),14,8),g),paint(sweep([V(-.24,.03,-.01),V(-.2,.01,0),V(-.155,0,0)],.011,4,5),C(.2,.42,.08)))}
    const o=new THREE.CylinderGeometry(.052,.05,.055,12,1,true),i=new THREE.TorusGeometry(.044,.011,6,14);i.rotateX(1.57).translate(0,.026,0);const j=i.clone().translate(0,-.053,0);const sd=[0,1,2].map(k=>paint(new THREE.SphereGeometry(.014,5,4).translate(Math.cos(k*2.1)*.02,.012,Math.sin(k*2.1)*.02),C(.95,.85,.55)));return merge(paint(o,g),paint(i,g.clone().lerp(C(1,.6,.4),.25)),paint(j,g),sd)},
  basil(s){return prep(leaf(.3,.17,.25+s*.12,.35,C(.07,.27,.05),C(.2,.42,.13),10,6,.008))},
  onion(s){const g=new THREE.SphereGeometry(.24,14,6,0,1.9,1.15,.55),i=new THREE.SphereGeometry(.205,14,6,0,1.9,1.15,.55);const id=i.index.array;for(let k=0;k<id.length;k+=3){const t=id[k];id[k]=id[k+1];id[k+1]=t}i.computeVertexNormals();
    const f=(x,y,z,a,b,c,q)=>{q.setRGB(.95,.95,.86).lerp(C(.8,.86,.6),.4*noise(x*50,y*9,z*50))};const cap=(th)=>{const r=new THREE.RingGeometry(.205*Math.sin(th),.24*Math.sin(th),16,1,0,1.9);r.rotateX(-1.5708);r.rotateY(Math.PI-1.9);r.scale(1,1,1);const y=.222*Math.cos(th);r.translate(0,y,0);return paint(r,C(.96,.97,.9))};
    return merge(paint(g,f),paint(i,f),cap(1.15),cap(1.7)).translate(0,-.02,-.17)},
  tomato(){return wedge(.24,1.05,C(.72,.045,.015),C(.86,.2,.1),true)},
  carrot(s){const g=new THREE.CylinderGeometry(.135-.02*(s%3),.135-.02*(s%3),.05,18,1);return prep(paint(g,(x,y,z,a,b,c,q)=>{const r=Math.hypot(x,z);q.setRGB(.93,.3,.03).lerp(C(1,.5,.1),smooth(.075,.06,r)*.8)}))},
  kale(s){if(s%3===0)return merge(paint(sweep([V(-.17,0,0),V(0,.015,.01),V(.17,0,0)],t=>.052-.012*t,6,10),(x,y,z,a,b,c,q)=>{q.setRGB(.42,.6,.24);if(Math.abs(x)>.165)q.setRGB(.75,.83,.55)}));return prep(leaf(.46,.33,.16+s*.1,.3,C(.05,.24,.07),C(.4,.58,.3),12,8,.022))},
  longbean(){return merge(paint(sweep([V(-.14,0,0),V(0,.012,0),V(.14,0,.012)],t=>.038*(1+.07*Math.sin(t*16)),12,8),(x,y,z,a,b,c,q)=>{q.setRGB(.16,.42,.09);if(Math.abs(x)>.138)q.setRGB(.6,.78,.4)}))},
  sprout(s){const p=[V(-.18,0,0),V(-.08,.03+.02*s,.03),V(.04,.01,.05),V(.15,-.01,0)];return merge(paint(sweep(p,t=>.024*(t<.12?t*6+.25:1),12,7),C(.95,.95,.9)),paint(new THREE.SphereGeometry(.04,8,6).scale(1.2,.8,.7).translate(.175,0,-.01),C(.9,.8,.32)))},
  springonion(s){const w=s%3===0,c1=w?C(.85,.92,.75):C(.13,.45,.08),g=new THREE.CylinderGeometry(.046,.044,.1,12,1,true),i=new THREE.CylinderGeometry(.034,.032,.1,12,1,true),r=new THREE.RingGeometry(.033,.046,12);const c2=c1.clone().lerp(C(.7,.9,.5),.55);r.rotateX(-1.57).translate(0,.05,0);const b=r.clone().rotateX(Math.PI);return merge(paint(g,c1),paint(i,c2),paint(r,c2),paint(b,c2))},
  coriander(s){const l=[paint(sweep([V(-.18,0,0),V(-.05,.02,0),V(.08,.02,.01)],.011,6,5),C(.3,.55,.15))];for(const [x,z,a] of [[.07,0,0],[.02,.06,1],[.02,-.06,-1],[-.05,.05,1.2]]){l.push(paint(sweep([V(x-.08,.015,0),V(x,.02,z)],.007,2,4),C(.3,.55,.15)));for(const o of[-.75,0,.75])l.push(leaf(.1,.085,.2,.3,C(.09,.36,.05),C(.25,.52,.14),5,4,.006).translate(.045,0,0).rotateY(-(a+o)).translate(x,.025,z))}return merge(l)},
  mushroom(){const pr=[[0,.13],[.06,.125],[.11,.09],[.135,.03],[.125,-.01],[.07,-.02],[.055,-.06],[.06,-.13],[0,-.14]].map(a=>new THREE.Vector2(...a)),g=new THREE.LatheGeometry(pr,14,0,Math.PI),sh=new THREE.Shape(pr.concat(pr.slice().reverse().map(p=>new THREE.Vector2(-p.x,p.y)))),f=new THREE.ShapeGeometry(sh);f.rotateY(Math.PI);
    f.rotateY(Math.PI/2);g.rotateY(0);const lat=paint(g,(x,y,z,a,b,c,q)=>{q.setRGB(.82,.76,.66).lerp(C(.34,.27,.22),smooth(-.01,.1,y)*.85)});return merge(lat,paint(f,(x,y,z,a,b,c,q)=>{q.setRGB(.93,.89,.8)})).rotateZ(Math.PI/2).translate(0,0,0)},
  lemongrass(){const g=new THREE.CylinderGeometry(.05,.054,.34,12,6);warp(g,v=>{v.y+=v.x*.9*Math.sign(v.y)*(Math.abs(v.y)>.15?1:0)});g.rotateZ(Math.PI/2);return prep(paint(g,(x,y,z,a,b,c,q)=>{q.setRGB(.7,.78,.45).lerp(C(.86,.8,.66),smooth(.12,-.12,x));if(Math.abs(a)>.6){const r=Math.hypot(y,z);q.setRGB(.93,.9,.75).lerp(C(.65,.35,.42),.5*smooth(.4,1,Math.sin(r*330)))}}))},
  galangal(s){const g=new THREE.CylinderGeometry(.17,.17,.042,22,1);warp(g,v=>{const k=1+.22*(noise(Math.atan2(v.z,v.x)*1.4+5+s,s)-.5);v.x*=k*1.12;v.z*=k*.9});return prep(paint(g,(x,y,z,a,b,c,q)=>{const r=Math.hypot(x/1.12,z/.9);q.setRGB(.93,.85,.58).lerp(C(.62,.36,.2),smooth(.135,.165,r));if(Math.abs(r-.1)<.012)q.multiplyScalar(.88)}))},
  kaffir(){const a=C(.045,.25,.045),b=C(.25,.45,.15);return merge(leaf(.28,.19,.1,.2,a,b,10,6).translate(.14,0,0),leaf(.22,.15,.1,.2,a,b,8,6).translate(-.11,0,0))},
  curd(s){return prep(paint(blob(.13,.07,.11,.6,3,s*11+7,3),(x,y,z,a,b,c,q)=>{const n=noise(x*22,y*22,z*22);q.setRGB(1,.9+n*.12,.7+n*.6)}))},
  ribbon(s){const l=[],r=rng(s*31+9);for(let i=0;i<3;i++){const p=[];for(let k=0;k<6;k++)p.push(V(-.26+k*.105,(r()-.5)*.07,(r()-.5)*.12+(i-1)*.05));l.push(paint(sweep(p,t=>.026*Math.sin(Math.PI*clamp(t,.04,.96))+.004,16,5,.35),C(1,.97,.9)))}return merge(l)},
  poached(){return merge(paint(blob(.3,.14,.26,.35,2.6,4,4),(x,y,z,a,b,c,q)=>{const d=Math.hypot(x*1.2,z*1.2);q.setRGB(.98,.97,.93).lerp(C(1,.74,.25),smooth(.17,.04,d)*smooth(.04,.12,y)*.8)}))},
};
export const DOUBLE=new Set(['basil','kale','kaffir','coriander','springonion','shrimp','chili','onion','tomato','mushroom']);
export const ROUGH={rice:.6,noodle:.35,egg:.62,boiled:.32,pork:.42,minced:.55,chicken:.42,shrimp:.28,squid:.25,fishball:.35,tomato:.2,basil:.5,kale:.48,onion:.3,chili:.22};
export const VARIANTS={rice:6,noodle:3,pork:3,minced:3,chicken:3,chili:6,basil:3,kale:3,sprout:2,springonion:3,garlic:3,curd:3,ribbon:3,carrot:2,galangal:2};

// ของเต็มลูกสำหรับหน้าชั้นวาง
export const WHOLE={
  tomato(r){return [0,1,2].map(i=>merge(paint(warp(new THREE.SphereGeometry(.34,22,16),v=>{v.y*=.82;const d=Math.hypot(v.x,v.z);v.y-=(v.y>0?1:0)*.12*smooth(.16,0,d)*1;const a=Math.atan2(v.z,v.x);const k=1+.03*Math.cos(a*5);v.x*=k;v.z*=k}),C(.75,.05,.015)),[0,1,2,3,4].map(k=>leaf(.2,.06,.3,.1,C(.12,.35,.06)).translate(.09,.2,0).rotateY(k*1.257))))},
  onion(){return [0,1,2].map(()=>merge(paint(warp(new THREE.SphereGeometry(.34,24,18),v=>{const t=smooth(.2,.34,v.y);v.x*=1-t*.55;v.z*=1-t*.55;v.y=v.y*.88+t*.1}),(x,y,z,a,b,c,q)=>{const s=noise(Math.atan2(z,x)*14,1);q.setRGB(.78,.46,.16).lerp(C(.55,.24,.07),s*.6)}),paint(sweep([V(0,.3,0),V(.01,.42,.02),V(.05,.5,.02)],t=>.05*(1-t*.8),5,6),C(.62,.45,.25))))},
  garlic(){return [0,1,2,3].map(()=>merge([0,1,2,3,4,5,6].map(k=>paint(new THREE.SphereGeometry(.13,10,10).scale(.85,1.35,1.05).translate(.11,.0,0).rotateY(k*.9),(x,y,z,a,b,c,q)=>q.setRGB(.95,.92,.86).lerp(C(.7,.5,.62),.35*noise(x*20,y*3,z*20)))),paint(sweep([V(0,.12,0),V(0,.24,0),V(.03,.34,0)],t=>.055*(1-t*.6),5,7),C(.9,.86,.74))))},
  carrot(){return [0,1,2].map(()=>merge(paint(sweep([V(-.6,0,0),V(-.1,.01,.02),V(.45,0,0)],t=>.13*Math.pow(t+.03,.45)*(1+.03*Math.sin(t*60)),30,14),(x,y,z,a,b,c,q)=>q.setRGB(.9,.27,.02).multiplyScalar(.86+.2*noise(x*30,y*3))),[0,1,2].map(k=>paint(sweep([V(.43,0,0),V(.56,.04*k,.03*(k-1)),V(.68,.08*k,.07*(k-1))],.014,4,5),C(.2,.45,.1)))))},
  pork(){return [0].map(()=>{const g=new THREE.BoxGeometry(1.05,.36,.66,18,8,12);warp(g,v=>{const n=noise(v.x*2.5+3,v.y*3,v.z*2.5);const k=1+.18*(n-.5);v.x*=k*(1-.3*v.z*v.z);v.z*=k;v.y*=k*(1-.5*v.x*v.x*.6)});return prep(paint(g,(x,y,z,a,b,c,q)=>{const f=smooth(.08,.13,y+.03*noise(x*7,z*7)),m=noise(x*22,y*6,z*6);q.setRGB(.72-.1*m,.25-.05*m,.23-.05*m).lerp(C(.95,.84,.78),clamp(f+smooth(.7,.9,noise(x*5,y*9+4,z*14))*.7))}))})},
  chicken(){return [0,1].map(i=>prep(paint(warp(blob(.5,.17,.3,.12,1.6,i*3+2,4),v=>{v.z*=1-.6*(v.x+.5)*.6}),(x,y,z,a,b,c,q)=>{const n=noise(x*4,y*30,z*26);q.setRGB(.93,.66+n*.07,.58+n*.07)})))},
  kale(){return [0,1,2].map(i=>bunch(i,5,(k)=>merge(paint(sweep([V(-.7,0,0),V(-.2,.02,0),V(.1,.04,0)],.045,6,8),C(.45,.62,.26)),leaf(.75,.5,.1,.25,C(.05,.23,.07),C(.4,.58,.3),14,8,.03).translate(.32,.05,0)),.16))},
  springonion(){return [0].map(i=>bunch(i,9,k=>paint(sweep([V(-.75,0,0),V(-.2,.02,0),V(.3,.03,.03),V(.85,-.02,.06*(k-4)*.6)],t=>.036+(t<.08?.02:0)-.012*t,16,7),(x,y,z,a,b,c,q)=>q.setRGB(.9,.93,.85).lerp(C(.12,.42,.07),smooth(-.5,-.05,x))),.075))},
  basil(){return [0,1,2].map(i=>sprig(i,C(.07,.27,.05),.24,.14))},
  coriander(){return [0,1,2].map(i=>bunch(i,5,k=>merge(paint(sweep([V(-.6,0,0),V(.1,.03,0)],.014,4,5),C(.35,.58,.2)),PIECE.coriander(k).scale(1.5,1.5,1.5).translate(.2,.03,0)),.12))},
  longbean(){return [0].map(i=>bunch(i,10,k=>paint(sweep([V(-.75,0,0),V(-.2,.03,.02),V(.3,.0,-.02),V(.75,.02,.03)],t=>.036*(1+.06*Math.sin(t*60)),40,7),C(.16,.4,.08)),.075))},
  lemongrass(){return [0].map(i=>bunch(i,6,k=>paint(sweep([V(-.75,0,0),V(-.3,.01,0),V(.75,.03,0)],t=>.075-.05*smooth(0,.35,t),16,9),(x,y,z,a,b,c,q)=>q.setRGB(.9,.84,.72).lerp(C(.4,.56,.22),smooth(-.5,.2,x))),.12))},
  galangal(){return [0,1].map(i=>merge(paint(blob(.45,.13,.15,.2,3,i*4,4),gal),paint(blob(.13,.1,.24,.2,3,i+2,3).translate(.12,.02,.22),gal),paint(blob(.1,.09,.2,.2,3,i+7,3).translate(-.2,0,-.2),gal)))},
};
const gal=(x,y,z,a,b,c,q)=>q.setRGB(.8,.6,.36).lerp(C(.5,.26,.14),smooth(.72,.98,Math.abs(Math.sin(x*26+z*4))));
function bunch(s,n,f,sp){const l=[],r=rng(s*7+n);for(let k=0;k<n;k++){const g=f(k);g.rotateX(r()*1.2-.6);g.rotateY((r()-.5)*.18);g.translate((r()-.5)*.1,Math.floor(k/4)*sp*.8,(k%4-1.5)*sp);l.push(g)}return merge(l)}
function sprig(s,c,len,wid){const l=[paint(sweep([V(-.55,0,0),V(0,.06,0),V(.45,.02,.05)],.018,8,5),C(.32,.42,.2))];for(let k=0;k<13;k++){const x=-.3+k*.062;l.push(leaf(len,wid,.2,.3,c,C(.22,.44,.14),8,5,.006).translate(len*.5+.02,0,0).rotateZ(.35).rotateY((k%2?1:-1)*1.25+(k>10?0:0)).translate(x,.05,0))}return merge(l)}
