import * as THREE from 'three';
import {ING} from './data.js';
import {PIECE,VARIANTS,DOUBLE,ROUGH,V,lerp,clamp,noise,smooth} from './geo.js';
// วาดชิ้นอาหารแบบ instancing: สถานะ (สุก, ไหม้, เคลือบซอส) ส่งเข้า shader รายชิ้น
export class PieceRenderer{
  constructor(scene){this.sets={};this.scene=scene;this.o=new THREE.Object3D()}
  set(id){if(this.sets[id])return this.sets[id];const d=ING[id],n=VARIANTS[id]||1,mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:ROUGH[id]??.6,side:DOUBLE.has(id)?2:0});
    mat.onBeforeCompile=s=>{s.uniforms.uRaw={value:new THREE.Vector3(...d.raw)};s.uniforms.uCook={value:new THREE.Vector3(...d.cook)};s.uniforms.uBrown={value:Math.min(1,d.brown)};
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aS;attribute vec3 aC;varying vec4 vS;varying vec3 vC;varying vec3 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=aS;vC=aC;vO=position;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vS;varying vec3 vC;varying vec3 vO;uniform vec3 uRaw,uCook;uniform float uBrown;float gCh;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>',`#include <color_fragment>
vec3 q=vO*11.+vS.w*37.;float n=n3(q)*.65+n3(q*2.7)*.35;
vec3 b=diffuseColor.rgb*mix(uRaw,uCook,smoothstep(.1,.9,vS.x+(n-.5)*.5));
b=mix(b,b*vec3(.66,.38,.16),smoothstep(.95,1.9,vS.x+(n-.5)*1.1)*uBrown*.85);
b=mix(b,mix(b*(vC*1.5+vec3(.36,.21,.09)),vC,.3),clamp(vS.z*(.65+n*.7),0.,.92));
gCh=smoothstep(.2,.85,vS.y*1.25+(n-.5)*.55*step(.02,vS.y));b=mix(b,vec3(.022,.015,.01),gCh*.94);diffuseColor.rgb=pow(max(b,0.),vec3(1.65));`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.2,clamp(vS.z*.9,0.,.75)),.95,gCh);`)};
    const cap=id==='rice'?150:id==='egg'?60:130;
    return this.sets[id]=Array.from({length:n},(_,v)=>{const g=PIECE[id](v),m=new THREE.InstancedMesh(g,mat,cap);m.aS=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);m.aC=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);g.setAttribute('aS',m.aS);g.setAttribute('aC',m.aC);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.count=0;m.cap=cap;this.scene.add(m);return m})}
  begin(){for(const k in this.sets)for(const m of this.sets[k])m.count=0}
  put(id,v,p,q,cook=0,char=0,coat=0,seed=0,c=null,s=1){const S=this.set(id),m=S[v%S.length],i=m.count;if(i>=m.cap)return;m.count++;const o=this.o;o.position.copy(p);o.quaternion.copy(q);o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.aS.setXYZW(i,cook,char,coat,seed);c?m.aC.setXYZ(i,c[0],c[1],c[2]):m.aC.setXYZ(i,.2,.1,.03)}
  end(){for(const k in this.sets)for(const m of this.sets[k]){m.instanceMatrix.needsUpdate=m.aS.needsUpdate=m.aC.needsUpdate=true}}
}
export class Steam{
  constructor(scene,n=420){this.n=n;this.i=0;this.p=Array.from({length:n},()=>({l:0}));const g=this.g=new THREE.BufferGeometry();this.pos=new Float32Array(n*3);this.dat=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('d',new THREE.BufferAttribute(this.dat,3));
    this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:900}},vertexShader:`attribute vec3 d;varying vec2 v;uniform float h;void main(){v=d.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=d.x*h/-m.z;}`,
      fragmentShader:`varying vec2 v;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),1.7)*v.x;gl_FragColor=vec4(mix(vec3(.95,.93,.9),vec3(.12,.11,.1),v.y),a);}`});
    const o=new THREE.Points(g,this.m);o.frustumCulled=false;o.renderOrder=9;scene.add(o)}
  add(x,y,z,s=.5,dark=0,a=.13){const p=this.p[this.i=(this.i+1)%this.n];Object.assign(p,{x,y,z,s,dark,a,l:1,k:.35+Math.random()*.35,vx:(Math.random()-.5)*.5,vz:(Math.random()-.5)*.4,vy:1.6+Math.random()*1.5})}
  update(dt){this.p.forEach((p,i)=>{if(p.l>0){p.l-=dt*p.k;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=dt*.75}const L=Math.max(0,p.l);this.pos.set([p.x||0,p.y||0,p.z||0],i*3);this.dat.set([L?p.s:0,L?p.a*Math.min(1,(1-L)*5)*L*1.4:0,p.dark||0],i*3)});this.g.attributes.position.needsUpdate=this.g.attributes.d.needsUpdate=true}
}
// ผิวของเหลวในภาชนะ
export class LiquidSurface{
  constructor(scene){const NR=16,NS=48,pos=[],idx=[];this.NR=NR;this.NS=NS;for(let i=0;i<=NR;i++)for(let j=0;j<NS;j++)pos.push(0,0,0);for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=i*NS+j,b=i*NS+(j+1)%NS,c=a+NS,d=b+NS;idx.push(a,b,c,b,d,c)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);this.g=g;this.mat=new THREE.MeshPhysicalMaterial({roughness:.07,transparent:true,opacity:.6,clearcoat:1,clearcoatRoughness:.05,side:2});this.m=new THREE.Mesh(g,this.mat);this.m.receiveShadow=true;this.m.renderOrder=2;this.m.visible=false;this.m.frustumCulled=false;scene.add(this.m)}
  // ภาชนะเอียง: ผิวน้ำยังได้ระดับกับพื้นโลก จึงเป็นระนาบเฉียงในพิกัดภาชนะ
  tilt(v){const L=v.level(),s=Math.tan(v.tilt),h0=Math.min(L,v.H-s*v.R),up=(x,z)=>{const r=Math.hypot(x,z);return r>v.R?-1:h0+s*x-v.surfR(r)};let a=9,b=-9;for(let i=0;i<=60;i++){const x=(i/30-1)*v.R*.999;if(up(x,0)>0){a=Math.min(a,x);b=x}}if(L<=.004||v.tilt>1.45||a>=b){this.m.visible=false;return}
    const c=(a+b)/2,p=this.g.attributes.position.array,q=new THREE.Vector3();this.m.visible=true;for(let j=0;j<this.NS;j++){const f=j/this.NS*6.2832,ca=Math.cos(f),sa=Math.sin(f);let lo=0,hi=2*v.R;for(let k=0;k<9;k++){const m=(lo+hi)/2;up(c+ca*m,sa*m)>0?lo=m:hi=m}for(let i=0;i<=this.NR;i++){const r=lo*i/this.NR,x=c+ca*r;q.set(x,h0+s*x,sa*r).applyQuaternion(v.q);const n=(i*this.NS+j)*3;p[n]=v.x+q.x;p[n+1]=v.y+q.y;p[n+2]=v.z+q.z}}
    this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();this.mat.color.copy(v.color());this.mat.opacity=v.opacity()}
  update(v,t){if(v.tilt>.02)return this.tilt(v);const L=v.level();if(L<=.004){this.m.visible=false;return}this.m.visible=true;const R=v.radiusAt(L)+.012,p=this.g.attributes.position.array,bo=v.boil,sw=v.swirl||0;
    for(let i=0;i<=this.NR;i++){const k=i/this.NR,r=k*R;for(let j=0;j<this.NS;j++){const a=j/this.NS*6.2832,x=Math.cos(a)*r,z=Math.sin(a)*r;
      let y=.004*Math.sin(x*9+t*3)*Math.cos(z*8-t*2.3)+bo*.075*(noise(x*4.5+t*2.3,z*4.5,t*3.4)-.5)*(1-k*.5)-Math.min(.09,Math.abs(sw)*.03)*(1-k*k);if(L<.12)y*=L/.12;const n=(i*this.NS+j)*3;p[n]=v.x+x;p[n+1]=v.y+L+y;p[n+2]=v.z+z}}
    this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals();this.mat.color.copy(v.color());this.mat.opacity=v.opacity()}
}
// แผ่นไข่ (ไข่ดาว/ไข่เจียว) ห้อยตามผิวภาชนะที่รองอยู่
export class Sheet{
  constructor(scene,kind,x,z,ml,ves){Object.assign(this,{kind,x,z,ml,ves,cook:0,yolk:0,brownA:0,brownB:0,flipped:false,brk:0,R:.12,air:0,vy:0,rot:0,seed:Math.random()*50,held:null,lift:0,coat:0});this.scene=scene;
    const NR=this.NR=18,NS=this.NS=56,idx=[];for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=i*NS+j,b=i*NS+(j+1)%NS,c=a+NS,d=b+NS;idx.push(a,b,c,b,d,c)}const g=this.g=new THREE.BufferGeometry(),n=(NR+1)*NS;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*4),4));g.setIndex(idx);
    this.mat=new THREE.MeshPhysicalMaterial({vertexColors:true,transparent:true,roughness:.25,clearcoat:.5,clearcoatRoughness:.2,side:2});this.m=new THREE.Mesh(g,this.mat);this.m.castShadow=this.m.receiveShadow=true;this.m.frustumCulled=false;this.m.renderOrder=3;scene.add(this.m);
    if(kind==='fried'){this.ymat=new THREE.MeshPhysicalMaterial({roughness:.1,clearcoat:.8});const yg=new THREE.SphereGeometry(.2,28,18);this.ym=new THREE.Mesh(yg,this.ymat);this.ym.castShadow=true;this.ym.renderOrder=4;scene.add(this.ym)}}
  get targetR(){return this.kind==='fried'?.66:Math.min(1.3,Math.sqrt(this.ml/1000/(Math.PI*.03)))}
  dispose(){this.scene.remove(this.m);this.ym&&this.scene.remove(this.ym);this.g.dispose()}
  draw(base){this.fn=base;const p=this.g.attributes.position.array,c=this.g.attributes.color.array,{NR,NS,R,seed}=this,fr=this.kind==='fried',puff=this.puff||0,cr=Math.cos(this.rot),sr=Math.sin(this.rot),y0=base(this.x,this.z)+this.air;
    const bTop=this.flipped?this.brownA:this.brownB,bEdge=Math.max(this.brownA,this.brownB);
    for(let i=0;i<=NR;i++){const k=i/NR;for(let j=0;j<NS;j++){const a=j/NS*6.2832,ca=Math.cos(a),sa=Math.sin(a),rr=k*R*(1+.3*(noise(ca*1.7+seed,sa*1.7+seed)-.5)+.07*(noise(ca*6+seed,sa*6)-.5));const lx=ca*rr,lz=sa*rr,n=noise(lx*6+seed,lz*6),n2=noise(lx*17,lz*17+seed);
      let th=fr?(.07*(1-Math.pow(k,3))+.018)*(k>.98?.15:1):(.03+puff*(.09*n+.05*n2)*(1-.3*k))*(k>.98?.2:1);if(fr)th+=.05*bEdge*n2*smooth(.68,.95,k)*(k>.98?.4:1);
      let px=this.x+lx,pz=this.z+lz,py;if(this.air>0||this.rot){const yy=th-.12*k*k;py=y0+yy*cr-lz*sr;pz=this.z+lz*cr+yy*sr}else py=base(px,pz)+th;
      const q=(i*NS+j);p[q*3]=px;p[q*3+1]=py;p[q*3+2]=pz;let r,g,b,al;
      if(fr){const s=smooth(.1,.75,this.cook*1.35-.35*(1-k)+(n-.5)*.3);r=lerp(.93,1,s);g=lerp(.92,.985,s);b=lerp(.84,.95,s);al=lerp(.33,1,s);const e=clamp(bEdge*1.15)*smooth(.66,1,k+(n-.5)*.35)+(this.flipped?clamp(this.brownA)*.75*n:0);r=lerp(r,.55,e);g=lerp(g,.25,e);b=lerp(b,.06,e)}
      else{const s=smooth(.05,.8,this.cook+(n-.5)*.3);r=lerp(1,1,s);g=lerp(.6,.72,s);b=lerp(.06,.2,s);al=lerp(.93,1,s);const e=clamp(bTop*(.35+n*.9)+bEdge*smooth(.8,1,k+(n-.5)*.2)*.8);r=lerp(r,.58,e);g=lerp(g,.27,e);b=lerp(b,.05,e)}
      const bu=smooth(1.3,2.4,bEdge+(n-.5)*.8);r=lerp(r,.03,bu);g=lerp(g,.02,bu);b=lerp(b,.012,bu);const o=q*4;c[o]=Math.pow(r,1.8);c[o+1]=Math.pow(g,1.8);c[o+2]=Math.pow(b,1.8);c[o+3]=al}}
    this.g.attributes.position.needsUpdate=this.g.attributes.color.needsUpdate=true;this.g.computeVertexNormals();this.mat.roughness=lerp(.12,.5,clamp(this.cook));this.mat.depthWrite=this.cook>.25;
    if(this.ym){const f=this.flipped,ye=smooth(.2,1.1,this.yolk);this.ym.scale.set(1,f?.32:lerp(.62,.55,ye),1);const lx=.06,yy=(f?.02:.06)*cr;this.ym.position.set(this.x+lx,(this.air>0||this.rot?y0:base(this.x+lx,this.z))+yy,this.z+yy*sr);this.ymat.color.setRGB(lerp(1,1,ye),lerp(.33,.6,ye),lerp(.01,.16,ye));if(f)this.ymat.color.lerp(new THREE.Color(1,.93,.75),.75);this.ymat.roughness=lerp(.08,.6,ye);this.ymat.clearcoat=1-ye*.8}
  }
}
