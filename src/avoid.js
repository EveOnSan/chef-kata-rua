import * as THREE from 'three';
// แผนที่ความสูงของทุกอย่างบนเคาน์เตอร์ ใช้ยกของในมือให้ลอยพ้น ไม่เสียบทะลุหม้อ กระทะ ถาด หรือด้าม
const w=new THREE.Vector3();export const RACK={x:-6.5,z:-1.7};
export function obstacles(g){const C=[],B=[],S=[];
  for(const v of g.vessels){if(v.gone)continue;const o={v},r=v.kind==='wok'?2.03:v.kind==='pot'?1.21:v.R+.06;C.push([v.x,v.z,r,v.y+v.H+.05,v]);
    if(v.kind==='pot')for(const s of[-1,1])C.push([v.x+s*1.22,v.z,.31,v.y+.92,v]);
    if(v.kind==='wok'){C.push([v.x+1.97,v.z-.35,.33,v.y+1.09,v]);S.push([v.x-1.9,v.y+.95,v.z+.35,v.x-2.5,v.y+1.15,v.z+.5,.1,v],[v.x-2.5,v.y+1.15,v.z+.5,v.x-3.45,v.y+1.54,v.z+.74,.15,v])}}
  const rb=g.riceBowl;if(rb?.has&&g.held?.k!=='rice')C.push([-5.35,3.8,.84,.84,'rice']);C.push([RACK.x,RACK.z,.72,1.38,'rack']);if(g.bin)C.push([g.bin.x,g.bin.z,.67,.98,'bin']);
  for(const v of[g.wok,g.pot])C.push([v.burner.knob.position.x,2.45,.33,.42,'knob']);
  for(const t of g.trays)t.id==='egg'?B.push([t.x-.68,t.x+.68,t.z-.46,t.z+.72,.7],[t.x-.68,t.x+.68,t.z-.82,t.z-.4,.76]):B.push([t.x-.63,t.x+.63,t.z-.58,t.z+.76,.56]);B.push([-3.9,4.8,-2.4,2.2,.14]);
  return{C,B,S}}
export function heightAt(o,x,z,skip,SL=2.6){let h=0;
  for(const c of o.C)if(c[4]!==skip)h=Math.max(h,c[3]-Math.max(0,Math.hypot(x-c[0],z-c[1])-c[2])*SL);
  for(const b of o.B)h=Math.max(h,b[4]-Math.hypot(Math.max(b[0]-x,0,x-b[1]),Math.max(b[2]-z,0,z-b[3]))*SL);
  for(const s of o.S)if(s[7]!==skip){const dx=s[3]-s[0],dz=s[5]-s[2],t=Math.min(1,Math.max(0,((x-s[0])*dx+(z-s[2])*dz)/(dx*dx+dz*dz))),d=Math.hypot(x-s[0]-dx*t,z-s[2]-dz*t);h=Math.max(h,s[1]+(s[4]-s[1])*t+s[6]-Math.max(0,d-s[6])*SL)}
  return h}
// ยก pos จนทุกจุดของโมเดลอยู่เหนือสิ่งกีดขวาง คืนระยะที่ยก
export function clear(o,pts,pos,q,skip,m=.03){let l=0;for(const p of pts){w.copy(p).applyQuaternion(q).add(pos);if(w.y-l>3)continue;l=Math.max(l,heightAt(o,w.x,w.z,skip)+m-w.y)}pos.y+=l;return l}
// จุดตัวอย่างทั้งโมเดลในพิกัดของ root
export function samples(root,n=70){root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),P=[];root.traverse(o=>{if(!o.isMesh)return;const A=o.geometry.attributes.position,M=inv.clone().multiply(o.matrixWorld),k0=Math.max(1,Math.floor(A.count/n));for(let k=0;k<A.count;k+=k0)P.push(new THREE.Vector3().fromBufferAttribute(A,k).applyMatrix4(M))});return P}
// ไม่ให้ของในมือชนด้ามอุปกรณ์ที่ตั้งอยู่ในกล่อง
export function awayFromRack(p,r=1.35){const x=p.x-RACK.x,z=p.z-RACK.z,d=Math.hypot(x,z);if(d<r){const k=d>.01?r/d:0;p.x=RACK.x+(k?x*k:r);p.z=RACK.z+z*k}}
