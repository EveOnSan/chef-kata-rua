import * as THREE from 'three';
import {clamp} from './geo.js';
// กันโมเดลจม: หาจุดนอกสุดของโมเดลจริง แล้วใช้ทั้งสร้างผิวชนและดันภาพให้พ้นผิวภาชนะ
const DIR=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(x||y||z)DIR.push(new THREE.Vector3(x,y,z).normalize());
for(let i=0;i<24;i++){const y=1-2*(i+.5)/24,a=i*2.39996,r=Math.sqrt(1-y*y);DIR.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r))}
export function support(geo){if(geo.userData.sp)return geo.userData.sp;const P=geo.attributes.position,s=new Set(),v=new THREE.Vector3();for(const d of DIR){let b=0,m=-1e9;for(let i=0;i<P.count;i++){const k=P.getX(i)*d.x+P.getY(i)*d.y+P.getZ(i)*d.z;if(k>m){m=k;b=i}}s.add(b)}
  const out=[],seen=new Set();for(const i of s){v.fromBufferAttribute(P,i);const k=v.toArray().map(x=>x.toFixed(3)).join();if(!seen.has(k)){seen.add(k);out.push(v.clone())}}return geo.userData.sp=out}
const w=new THREE.Vector3();
// ดัน pos ขึ้นหรือเข้าหากลางภาชนะจนทุกจุดอยู่เหนือผิว
export function fitVessel(v,pts,pos,q,max=.4,it=4){let tot=0;const R0=[];for(const p of pts)R0.push(w.copy(p).applyQuaternion(q).clone());
  while(it--){let D=.001,nx=0,ny=0,nz=0;for(const p of R0){const x=pos.x+p.x-v.x,z=pos.z+p.z-v.z,h=pos.y+p.y-v.y;if(h>v.H)continue;const r=Math.hypot(x,z),pv=r<=v.R?v.surfR(r)-h+.006:9,ph=r-v.radiusAt(Math.max(h,.001))+.006;if(pv<=0||ph<=0)continue;const l=Math.hypot(pv,ph),d=pv*ph/l;if(d>D){D=d;ny=ph/l;const k=pv/l/(r||1);nx=-x*k;nz=-z*k}}
    if(D<=.001)break;const m=Math.min(D,max-tot);if(m<=0)break;tot+=m;pos.x+=nx*m;pos.y+=ny*m;pos.z+=nz*m}return pos}
export function fitFloor(pts,pos,q,y0){let m=1e9;for(const p of pts)m=Math.min(m,w.copy(p).applyQuaternion(q).y);if(pos.y+m<y0)pos.y=y0-m;return pos}
// จัดของในถาดสี่เหลี่ยมให้อยู่ในขอบทุกด้าน
export function fitBox(pts,pos,q,x,z,hx,hz,y0,wall=9){let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const p of pts){w.copy(p).applyQuaternion(q);const c=[w.x,w.y,w.z];for(let i=0;i<3;i++){a[i]=Math.min(a[i],c[i]);b[i]=Math.max(b[i],c[i])}}if(pos.y+a[1]<y0)pos.y=y0-a[1];if(pos.y+a[1]>wall)return pos;
  const f=(k,c,h,i)=>b[i]-a[i]>2*h?c-(a[i]+b[i])/2:clamp(k,c-h-a[i],c+h-b[i]);pos.x=f(pos.x,x,hx,0);pos.z=f(pos.z,z,hz,2);return pos}
export const low=(pts,q)=>{let m=0;for(const p of pts)m=Math.min(m,w.copy(p).applyQuaternion(q).y);return -m};
