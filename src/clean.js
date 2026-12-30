import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {M,lathe,tex,tag} from './kitchen.js';import {staves} from './physics.js';import {heightAt,samples,clear} from './avoid.js';
// ถังขยะ (ขวาสุดด้านบนของโต๊ะ) และผ้าเช็ดโต๊ะ (ขวาบน ข้างชั้นขวด)
const BX=8.15,BZ=-1.5,CX=6.35,CZ=-1.55,v=new THREE.Vector3();
export function makeBin(scene){const m=new THREE.Group(),add=(g,mt)=>{const o=new THREE.Mesh(g,mt);o.castShadow=o.receiveShadow=true;m.add(o);return o};
  add(lathe([[0,.02],[.54,.02],[.55,.04],[.62,.9],[.66,.91],[.66,.97],[.58,.97],[.57,.9],[.5,.3]]),M.steelIn);
  add(lathe([[.575,.96],[.56,.88],[.5,.3],[0,.3]]),new THREE.MeshStandardMaterial({color:0x17191b,roughness:.8,side:2}));
  const l=tag('ถังขยะ',.8,.25);l.position.set(0,.86,.72);l.rotation.x=-.75;m.add(l);m.position.set(BX,0,BZ);m.userData.pick={k:'bin'};scene.add(m);staves([[0,.1],[.51,.1],[.585,.95]],BX,0,BZ,18,.1);
  return{mesh:m,kind:'bin',x:BX,y:.3,z:BZ,R:.6,H:.95,water:0,oil:0,tint:[0,0,0,0],season:{}}}
export const inBin=(b,p,top=.75)=>p.y<top&&Math.hypot(p.x-b.x,p.z-b.z)<b.R;
export function makeCloth(scene){const t=tex(256,256,(x,w,h)=>{x.fillStyle='#f3eee2';x.fillRect(0,0,w,h);x.fillStyle='#b3261e';for(const y of[26,44,h-52,h-34])x.fillRect(0,y,w,y%4?6:10);x.globalAlpha=.07;x.fillStyle='#000';for(let i=0;i<w;i+=4){x.fillRect(i,0,1,h);x.fillRect(0,i,w,1)}});
  const mt=new THREE.MeshStandardMaterial({map:t,roughness:.95}),c=new THREE.Group();
  // ผ้าพับสองชั้น ขอบย่นเล็กน้อย
  for(const[w,h,d,y,r,dx]of[[1.5,.09,1.05,.045,.02,0],[1.42,.09,.98,.13,-.05,.03]]){const g=new RoundedBoxGeometry(w,h,d,5,.04),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),k=Math.abs(X)/w+Math.abs(Z)/d;p.setXYZ(i,X*(1+.02*Math.sin(Z*9)),p.getY(i)+(p.getY(i)>0?.018*Math.sin(X*6+y*30)*Math.cos(Z*7)*k:0),Z*(1+.025*Math.sin(X*8+y*20)))}g.computeVertexNormals();const o=new THREE.Mesh(g,mt);o.position.set(dx,y,0);o.rotation.y=r;o.castShadow=o.receiveShadow=true;c.add(o)}
  const mat=new THREE.Mesh(new RoundedBoxGeometry(1.85,.05,1.35,2,.02),M.steelIn);mat.position.set(CX,.025,CZ);mat.receiveShadow=mat.castShadow=true;mat.userData.pick={k:'mat'};scene.add(mat);
  c.userData={pick:{k:'cloth'},home:new THREE.Vector3(CX,.05,CZ)};c.position.copy(c.userData.home);scene.add(c);const all=samples(c,40);return{mesh:c,mat,all,small:all.map(p=>p.clone().multiplyScalar(.7)),lx:CX,lz:CZ}}
const BASE=(x,z)=>Math.abs(x-.45)<4.35&&Math.abs(z+.1)<2.3?.14:0;
export function clothUpdate(g,OB,dt,kill,audio){const C=g.cloth,m=C.mesh,on=g.held?.k==='cloth',P=g.pointer;
  if(!on){const H=m.userData.home,far=Math.hypot(m.position.x-H.x,m.position.z-H.z);v.copy(H);if(far>.05)v.y+=.7;m.position.lerp(v,Math.min(1,dt*13));m.rotation.set(0,m.rotation.y*(1-Math.min(1,dt*12)),0);m.scale.setScalar(1);if(far>.05)clear(OB,C.all,m.position,m.quaternion);return}
  const flat=g.pressed;v.set(P.x,BASE(P.x,P.z)+(flat?.01:.32),P.z);const k=Math.min(1,dt*54);m.position.lerp(v,k);if(flat)m.position.y=v.y;const ax=C.lx,az=C.lz,vx=(m.position.x-C.lx)/dt,vz=(m.position.z-C.lz)/dt,sp=Math.hypot(vx,vz);C.lx=m.position.x;C.lz=m.position.z;
  m.rotation.y+=(Math.max(-.35,Math.min(.35,-vx*.02))-m.rotation.y)*Math.min(1,dt*10);{const q=flat?.7:1,e=Math.min(1,dt*14);m.scale.x+=(q-m.scale.x)*e;m.scale.z=m.scale.x;m.scale.y+=((flat?1.25:1)-m.scale.y)*e}clear(OB,flat?C.small:C.all,m.position,m.quaternion);
  const x=m.position.x,z=m.position.z;if(!flat||m.position.y>BASE(x,z)+.45){C.was=false;return}// เช็ดตลอดแนวที่ผ้าลากผ่านในเฟรมนี้ ปัดเร็วก็ไม่ข้ามคราบ
  const N=C.was?Math.max(1,Math.ceil(Math.hypot(x-ax,z-az)/.4)):1,near=(q,r)=>{for(let i=0;i<N;i++){const k=i/N;if(Math.abs(q.x-x-(ax-x)*k)<.75+r&&Math.abs(q.z-z-(az-z)*k)<.53+r)return true}return false};C.was=true;let n=0;
  for(const s of g.splats)if(near(s,.35)&&s.t<16.6){s.t=16.6;n+=9}
  const l0=g.drops.length;g.drops=g.drops.filter(d=>d.rest===undefined||d.on||d.y>.3||!near(d,.05));n+=l0-g.drops.length;
  for(const b of g.blobs)if(!b.v&&!b.on&&!b.sh&&near(b,b.r*.5)){b.ml-=dt*(6+b.ml*9);n++}
  // เศษอาหารที่ตกบนโต๊ะติดผ้าไปด้วย ยกเว้นไข่ทั้งฟอง
  for(const p of[...g.pieces])if(!p.ves&&!p.held&&!p.fly&&p.id!=='egg'&&p.id!=='boiled'){const t=p.body.translation();if(t.y<1&&near(t,.08)){kill(p);n++}}
  for(const s of[...g.sheets])if(!s.ves&&!s.held&&near(s,.2)){s.dispose();g.sheets.splice(g.sheets.indexOf(s),1);n+=5}
  C.snd=(C.snd||0)-dt;if((sp>3||n)&&C.snd<0){C.snd=.22;audio.play('drip',n?.22:.09,.45+Math.random()*.12)}}
export function binUpdate(g,kill,audio){const b=g.bin;let n=0;for(const p of[...g.pieces])if(!p.held&&!p.fly&&inBin(b,p.body.translation(),.62)){kill(p);n++}
  for(const s of[...g.sheets])if(!s.held&&!s.ves&&Math.hypot(s.x-b.x,s.z-b.z)<b.R+.3){s.dispose();g.sheets.splice(g.sheets.indexOf(s),1);n++}if(n&&g.t-(b.t||0)>.12){b.t=g.t;audio.play('drip',.35,.5)}}
