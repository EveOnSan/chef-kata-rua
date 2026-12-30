import * as THREE from 'three';
import {V,rng,clamp,smooth,lerp} from './geo.js';
// เส้นเล็กแบบนุ่มหยุ่น: ทุกเส้นเป็นโซ่ 14 จุดจำลองแบบ Verlet ตอนดิบคงรูป พอสุกจะหย่อน ไหวตามน้ำ และเด้งกลับ
export const NN=14,NL=5;const MAX=90,VAR=3;
const shape=s=>{const r=rng(s*17+3);return Array.from({length:NL},()=>{const p=[],a0=r()*6.3,R=.13+r()*.08,ty=(r()-.5)*.15,w=.42+r()*.12,e=.6+r()*.5;for(let k=0;k<NN;k++){const a=a0+k*w,q=R*(.75+.45*Math.sin(k*e+a0));p.push(V(Math.cos(a)*q,ty+Math.sin(k*.7+a0*2)*.06,Math.sin(a)*q))}return p})};
const SH={};export const strands=s=>SH[s%VAR]||(SH[s%VAR]=shape(s%VAR));
const q=new THREE.Quaternion(),iq=new THREE.Quaternion(),t=new THREE.Vector3(),col=new THREE.Color();
export class Noodles{
  constructor(scene){this.data=new Float32Array(NN*MAX*NL*4);this.tx=new THREE.DataTexture(this.data,NN,MAX*NL,THREE.RGBAFormat,THREE.FloatType);
    const S=28,Rn=6,g=this.g=new THREE.InstancedBufferGeometry(),a=[],ix=[];for(let i=0;i<=S;i++)for(let j=0;j<Rn;j++)a.push(i/S,j/Rn*6.28318,0);for(let i=0;i<S;i++)for(let j=0;j<Rn;j++){const b=i*Rn+j,c=i*Rn+(j+1)%Rn;ix.push(b,c,b+Rn,c,c+Rn,b+Rn)}
    g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(a.length).fill(1),3));g.setIndex(ix);const id=new Float32Array(MAX*NL).map((_,i)=>i);g.setAttribute('aI',new THREE.InstancedBufferAttribute(id,1));this.c=new THREE.InstancedBufferAttribute(new Float32Array(MAX*NL*3),3);g.setAttribute('aC',this.c);g.instanceCount=0;
    const patch=(m,cl)=>{m.onBeforeCompile=s=>{s.uniforms.nt={value:this.tx};s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aI;attribute vec3 aC;uniform sampler2D nt;varying vec3 vNC;vec3 nd(int i){return texelFetch(nt,ivec2(clamp(i,0,${NN-1}),int(aI+.5)),0).xyz;}
void strand(out vec3 P,out vec3 Nn){float f=position.x*${NN-1}.;int i=int(min(floor(f),${NN-2}.));float u=f-float(i);vec3 a=nd(i-1),b=nd(i),c=nd(i+1),d=nd(i+2);if(i==0)a=2.*b-c;if(i==${NN-2})d=2.*c-b;vec3 T=normalize(.5*((c-a)+2.*u*(2.*a-5.*b+4.*c-d)+3.*u*u*(3.*b-a-3.*c+d))+1e-5);vec3 C=.5*(2.*b+(c-a)*u+(2.*a-5.*b+4.*c-d)*u*u+(3.*b-a-3.*c+d)*u*u*u);vec3 X=normalize(cross(T,vec3(.31,.12,.94)));vec3 Y=cross(T,X);Nn=X*cos(position.y)+Y*sin(position.y);float r=.0225*smoothstep(0.,.03,min(position.x,1.-position.x));P=C+Nn*r;}`).replace('#include <beginnormal_vertex>','vec3 sP,objectNormal;strand(sP,objectNormal);vNC=aC;').replace('#include <begin_vertex>',cl?'vec3 transformed=sP;':'vec3 transformed,sN;strand(transformed,sN);');
      if(cl)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vNC;').replace('#include <color_fragment>','diffuseColor.rgb*=vNC;')};return m};
    this.m=new THREE.Mesh(g,patch(new THREE.MeshPhysicalMaterial({roughness:.34,clearcoat:.45,clearcoatRoughness:.25}),true));this.m.customDepthMaterial=patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),false);this.m.frustumCulled=false;this.m.castShadow=this.m.receiveShadow=true;scene.add(this.m)}
  init(p){const n=NN*NL*3;p.np=new Float32Array(n);p.no=new Float32Array(n);p.rest=[];for(const s of strands(p.v)){const L=[];for(let k=1;k<NN;k++)L.push(s[k].distanceTo(s[k-1]));p.rest.push(L)}this.snap(p)}
  snap(p){const x=p.body.translation();q.copy(p.body.rotation());let i=0;for(const s of strands(p.v))for(const a of s){t.copy(a).applyQuaternion(q);p.np[i]=p.no[i++]=t.x+x.x;p.np[i]=p.no[i++]=t.y+x.y;p.np[i]=p.no[i++]=t.z+x.z}}
  // cup(p): ภาชนะที่รองอยู่ (กระทะ หม้อ จาน กระบวย), floor: ความสูงพื้น, balls: ลูกชิ้นหรือไข่ที่เส้นต้องพาดทับ
  step(list,dt,env){this.t=(this.t||0)+dt;const h=dt/2;for(const p of list){if(!p.np)this.init(p);const k=smooth(.12,.75,p.cook),c=p.body.translation();if(k<.01){this.snap(p);continue}
      const S=strands(p.v),N=p.np,O=p.no,cup=env.cup(p),wet=env.wet(p),wl=env.level(p),fl=env.floor(p),sw=wet?env.flow(p):null;q.copy(p.body.rotation());const tl=cup&&cup.tilt>.01;if(tl)iq.copy(cup.q).invert();
      if(Math.hypot(N[60]-c.x,N[61]-c.y,N[62]-c.z)>1.6){this.snap(p);continue}
      for(let sub=0;sub<2;sub++){let i=0;for(let s=0;s<NL;s++)for(let n=0;n<NN;n++,i+=3){t.copy(S[s][n]).applyQuaternion(q);const e=Math.abs(n/(NN-1)*2-1),pull=lerp(.9,n%4===2?.05-.03*e:.002,k),w=wet&&N[i+1]<wl,f=w?.93:.972;let vx=(N[i]-O[i])*f,vy=(N[i+1]-O[i+1])*f,vz=(N[i+2]-O[i+2])*f;const m=Math.hypot(vx,vy,vz);if(m>.14){const z=.14/m;vx*=z;vy*=z;vz*=z}
          if(w&&sw){const rx=N[i]-sw.x,rz=N[i+2]-sw.z;vx+=(-rz*sw.s*h-vx)*.05;vz+=(rx*sw.s*h-vz)*.05;if(sw.b>.05){const f0=this.t*9+p.seed*40+s*2.3+n*.42;vx+=Math.sin(f0)*.0022*sw.b;vz+=Math.cos(f0*1.13+1)*.0022*sw.b;vy+=Math.sin(f0*.83+2)*.0022*sw.b}}
          O[i]=N[i];O[i+1]=N[i+1];O[i+2]=N[i+2];N[i]+=vx+(c.x+t.x-N[i])*pull;N[i+1]+=vy+(c.y+t.y*(1-.45*k)-N[i+1])*pull-98.1*h*h*k*(w?.06:1);N[i+2]+=vz+(c.z+t.z-N[i+2])*pull}
        for(let it=0;it<5;it++)for(let s=0;s<NL;s++){const L=p.rest[s];let a=s*NN*3;
          // แรงต้านการหักงอ ทำให้เส้นโค้งมนแทนที่จะหยัก
          for(let n=2;n<NN;n++){const u=(s*NN+n)*3,b=u-6,m=(L[n-1]+L[n-2])*.955,x=N[u]-N[b],y=N[u+1]-N[b+1],z=N[u+2]-N[b+2],d=Math.hypot(x,y,z)||1e-4;if(d<m){const g=(m-d)/d*.3;N[u]+=x*g;N[u+1]+=y*g;N[u+2]+=z*g;N[b]-=x*g;N[b+1]-=y*g;N[b+2]-=z*g}}
          for(let n=1;n<NN;n++,a+=3){const b=a+3,x=N[b]-N[a],y=N[b+1]-N[a+1],z=N[b+2]-N[a+2],d=Math.hypot(x,y,z)||1e-4,g=(d-L[n-1])/d*.5;N[a]+=x*g;N[a+1]+=y*g;N[a+2]+=z*g;N[b]-=x*g;N[b+1]-=y*g;N[b+2]-=z*g}}
        const T=.026;for(let i=0;i<N.length;i+=3){for(const b of env.balls)if(b.v===p.ves){const x=N[i]-b.x,y=N[i+1]-b.y,z=N[i+2]-b.z,d=Math.hypot(x,y,z);if(d<b.r&&d>.001){const g=b.r/d;N[i]=b.x+x*g;N[i+1]=b.y+y*g;N[i+2]=b.z+z*g}}
          if(cup){t.set(N[i]-cup.x,N[i+1]-cup.y,N[i+2]-cup.z);if(tl)t.applyQuaternion(iq);const r=Math.hypot(t.x,t.z);if(t.y<cup.H&&r<cup.R+.3){const pv=r<=cup.R-T?cup.surfR(r+T*.5)+T-t.y:9,ph=r+T-cup.radiusAt(Math.max(t.y,.001));if(pv>0&&ph>0){if(pv<ph||t.y<0&&pv<9)t.y+=pv;else{const g=(r-ph)/(r||1);t.x*=g;t.z*=g}if(tl)t.applyQuaternion(cup.q);N[i]=cup.x+t.x;N[i+1]=cup.y+t.y;N[i+2]=cup.z+t.z;O[i]+=(N[i]-O[i])*.3;O[i+1]+=(N[i+1]-O[i+1])*.6;O[i+2]+=(N[i+2]-O[i+2])*.3}continue}}
          if(N[i+1]<fl+T){N[i+1]=fl+T;O[i]+=(N[i]-O[i])*.4;O[i+2]+=(N[i+2]-O[i+2])*.4}}}}}
  draw(list){let r=0;for(const p of list){if(r>=MAX*NL)break;if(!p.np)this.init(p);const k=smooth(.1,.8,p.cook),ch=smooth(.2,.85,p.char);col.setRGB(lerp(.86,.9,k),lerp(.84,.87,k),lerp(.7,.79,k));const cc=p.cc,w=clamp(p.coat*.95);col.r=lerp(col.r,col.r*(cc[0]*1.5+.36),w);col.g=lerp(col.g,col.g*(cc[1]*1.5+.21),w);col.b=lerp(col.b,col.b*(cc[2]*1.5+.09),w);col.multiplyScalar(1-ch*.95);for(let s=0;s<NL;s++,r++){for(let n=0;n<NN;n++){const a=(s*NN+n)*3,b=(r*NN+n)*4;this.data[b]=p.np[a];this.data[b+1]=p.np[a+1];this.data[b+2]=p.np[a+2]}this.c.setXYZ(r,col.r,col.g,col.b)}}
    this.g.instanceCount=r;this.m.visible=r>0;this.tx.needsUpdate=true;this.c.needsUpdate=true}
}
