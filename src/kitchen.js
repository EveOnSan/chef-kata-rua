import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {V,C,rng,noise,merge,paint,sweep,clamp,lerp,smooth,warp} from './geo.js';
import {SAUCE} from './data.js';
export function tex(w,h,f,rx=1,ry=1,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const brushed=(x,w,h)=>{x.fillStyle='#8a8a8a';x.fillRect(0,0,w,h);const r=rng(4);for(let i=0;i<5000;i++){const v=100+r()*90|0;x.fillStyle=`rgba(${v},${v},${v},.22)`;x.fillRect(r()*w-80,r()*h,60+r()*260,1)}};
export const M={};
export function initMats(){
  const br=tex(512,512,brushed,3,3,false);
  M.steel=new THREE.MeshStandardMaterial({color:0xb9bcbe,metalness:.95,roughness:.55,roughnessMap:br,bumpMap:br,bumpScale:.15});
  M.steelIn=new THREE.MeshStandardMaterial({color:0xc6c8c9,metalness:.92,roughness:.32,side:2});
  M.chrome=new THREE.MeshStandardMaterial({color:0xd6d8da,metalness:1,roughness:.2,side:2});
  M.black=new THREE.MeshStandardMaterial({color:0x17181a,metalness:.55,roughness:.5});
  M.castiron=new THREE.MeshStandardMaterial({color:0x202022,metalness:.5,roughness:.75});
  const wk=tex(1024,1024,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,20,w/2,h/2,w/2);g.addColorStop(0,'#1b1816');g.addColorStop(.5,'#26211e');g.addColorStop(.75,'#3a302a');g.addColorStop(.92,'#454044');g.addColorStop(1,'#5a5a60');x.fillStyle=g;x.fillRect(0,0,w,h);const r=rng(9);for(let i=0;i<1400;i++){const a=r()*6.28,d=Math.sqrt(r())*w/2,l=10+r()*70;x.strokeStyle=`rgba(${r()<.5?'150,140,130':'0,0,0'},${.03+r()*.1})`;x.lineWidth=.6+r();x.beginPath();x.arc(w/2,h/2,d,a,a+l/Math.max(40,d));x.stroke()}});
  M.wok=new THREE.MeshStandardMaterial({map:wk,metalness:.72,roughness:.42,side:2});
  M.ceramic=new THREE.MeshPhysicalMaterial({color:0xf3efe4,roughness:.22,clearcoat:.7,clearcoatRoughness:.12,side:2});
  const wd=tex(512,512,(x,w,h)=>{x.fillStyle='#8a5a32';x.fillRect(0,0,w,h);for(let y=0;y<h;y++){const n=noise(y*.09,2)*.6+noise(y*.5,7)*.4;x.fillStyle=`rgba(${n>.5?'60,30,10':'205,150,95'},${Math.abs(n-.5)*.7})`;x.fillRect(0,y,w,1)}});
  M.wood=new THREE.MeshStandardMaterial({map:wd,roughness:.6});
  M.handle=new THREE.MeshStandardMaterial({color:0x4a2c17,roughness:.55});
}
const mesh=(g,m,x=0,y=0,z=0,p,cast=true)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p&&p.add(o);return o};
export const lathe=(pts,seg=64)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);

export function buildKitchen(scene){
  const g=new THREE.Group();scene.add(g);
  // เคาน์เตอร์สเตนเลส + พื้นที่เตา
  mesh(new RoundedBoxGeometry(42,.6,9.4,3,.08),M.steel,-3,-.3,.35,g,false);
  mesh(new THREE.BoxGeometry(42,9,.4),M.steel,-3,-5,4.8,g,false);
  mesh(new RoundedBoxGeometry(8.7,.16,4.6,3,.06),M.black,.45,.06,-.1,g);
  // ผนังกระเบื้อง
  const tile=tex(1024,1024,(x,w,h)=>{x.fillStyle='#b9b3a2';x.fillRect(0,0,w,h);const r=rng(2),W=w/8,H=h/16;for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const l=r()*10,b=j===4||j===5;x.fillStyle=b?`hsl(${352+r()*4},58%,${27+l*.5}%)`:`hsl(44,${28+r()*8}%,${76+l}%)`;x.fillRect(i*W+(j%2)*W/2+3,j*H+3,W-6,H-6)}},3.3,1);
  const tb=tex(1024,1024,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);const W=w/8,H=h/16;x.fillStyle='#fff';for(let j=0;j<16;j++)for(let i=-1;i<8;i++)x.fillRect(i*W+(j%2)*W/2+5,j*H+5,W-10,H-10)},3.3,1,false);
  mesh(new THREE.PlaneGeometry(45,13),new THREE.MeshPhysicalMaterial({map:tile,bumpMap:tb,bumpScale:1.2,roughness:.25,clearcoat:.4}),-3,6,-4.5,g,false);
  // ชั้นวางขวดซอส
  g.userData.shelf=mesh(new RoundedBoxGeometry(13.4,.12,1.15,2,.04),M.wood,1.3,.42,-3.15,g);
  for(const x of[-5.1,1.3,7.7])mesh(new THREE.BoxGeometry(.12,.4,1),M.castiron,x,.2,-3.15,g);
  // ราวแขวนกระทะ + ใบสั่งอาหาร
  const rail=mesh(new THREE.CylinderGeometry(.05,.05,17,10),M.chrome,.5,4.1,-4.1,g);rail.rotation.z=Math.PI/2;
  for(let i=0;i<4;i++){const s=1-.13*i,p=mesh(lathe([[0,0],[.7*s,.02],[.82*s,.3],[.84*s,.3],[.73*s,-.03],[0,-.04]]),i%2?M.wok:M.chrome,-4.6+i*2.1,2.9,-4.2,g);p.rotation.x=Math.PI/2;const h=mesh(new RoundedBoxGeometry(.12,1.1,.06,2,.02),M.castiron,-4.6+i*2.1,2.9+.82*s+.45,-4.15,g)}
  for(let i=0;i<4;i++){const t=tex(128,200,(x,w,h)=>{x.fillStyle='#fbf6e6';x.fillRect(0,0,w,h);x.fillStyle='#a32018';x.fillRect(12,14,70,10);x.fillStyle='#555';for(let k=0;k<7;k++)x.fillRect(12,44+k*18,40+((k*37+i*29)%60),4)});const p=mesh(new THREE.PlaneGeometry(.7,1.1),new THREE.MeshStandardMaterial({map:t,roughness:.9,side:2}),4.4+i*.95,3.55,-4.02,g);p.rotation.set(-.08,0,(i%2?.04:-.03))}
  // กระบอกใส่อุปกรณ์
  g.userData.rack=mesh(lathe([[0,.05],[.62,.05],[.66,1.35],[.7,1.35],[.66,0],[0,0]]),M.steelIn,-6.5,0,-1.7,g);
  // แสง
  const hemi=new THREE.HemisphereLight(0xfff1da,0x4a4038,.55);scene.add(hemi);
  const key=new THREE.SpotLight(0xffe6c0,900,40,.96,.45,2);key.position.set(-3.5,14,5.5);key.target.position.set(-1.6,0,0);key.castShadow=true;key.shadow.mapSize.set(3072,3072);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=5;key.shadow.camera.near=5;key.shadow.camera.far=34;scene.add(key,key.target);
  const rim=new THREE.PointLight(0xffb066,70,24,2);rim.position.set(9,9,-3);scene.add(rim);g.userData.lights=[hemi,key,rim];
  return g;
}

// ภาชนะ: ใช้เส้นรอบรูปเดียวกันทั้งภาพ ผิวชน และระดับของเหลว
const S=2.5,wokY=r=>S-Math.sqrt(S*S-r*r);
const arc=(R,n)=>Array.from({length:n+1},(_,i)=>[R*i/n,wokY(R*i/n)]);
export const PROFILE={wok:arc(1.95,9),pot:[[0,0],[.95,0],[1.08,.1],[1.13,.3],[1.13,1.12]],bowl:[[0,0],[.35,.02],[.62,.16],[.82,.42],[.92,.75]],
  plate:[[0,.02],[.95,.03],[1.15,.08],[1.55,.24]],soup:[[0,0],[.45,.02],[.8,.2],[1.05,.5],[1.18,.78]]};
export function vesselMesh(kind){const g=new THREE.Group(),p=PROFILE[kind];
  if(kind==='wok'){const pr=arc(1.98,40),o=lathe(pr,96),uv=o.attributes.uv,ps=o.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+ps.getX(i)/4,.5+ps.getZ(i)/4);mesh(o,M.wok,0,0,0,g);
    mesh(new THREE.TorusGeometry(1.98,.035,10,96).rotateX(Math.PI/2),M.castiron,0,wokY(1.98),0,g);
    const h=mesh(sweep([V(-1.9,.95,.35),V(-2.5,1.15,.5),V(-3.35,1.5,.72)],t=>t<.35?.07:.125,24,12),M.handle,0,0,0,g);
    mesh(new THREE.TorusGeometry(.26,.05,8,20,Math.PI),M.castiron,1.92,1.02,-.35,g).rotation.set(Math.PI/2,0,-Math.PI/2+.2)}
  if(kind==='pot'){mesh(lathe([[0,.01],[.95,.01],[1.08,.1],[1.13,.3],[1.13,1.12],[1.2,1.14],[1.2,1.1],[1.17,1.09],[1.17,.28],[1.1,.03],[.95,-.05],[0,-.05]]),M.steelIn,0,0,0,g);for(const s of[-1,1])mesh(new THREE.TorusGeometry(.24,.05,8,20,Math.PI),M.chrome,s*1.17,.85,0,g).rotation.set(Math.PI/2,0,-s*Math.PI/2)}
  if(kind==='bowl')mesh(lathe([[0,0],[.35,.02],[.62,.16],[.82,.42],[.92,.75],[.97,.78],[.96,.73],[.86,.4],[.65,.11],[.36,-.04],[0,-.04]]),M.steelIn,0,0,0,g);
  if(kind==='plate'||kind==='soup'){const q=p.slice().reverse().map(a=>[a[0]+.03,a[1]-.06]),k=kind==='plate';const m=mesh(lathe([...p,[p.at(-1)[0]+.03,p.at(-1)[1]],...q.slice(0,-1),[k?.8:.42,-.06],[k?.78:.4,-.12],[k?.7:.34,-.12],[0,-.06]],96),M.ceramic,0,.12,0,g);
    const blue=new THREE.MeshStandardMaterial({color:0x8e1f1b,roughness:.3,side:2});const R=p.at(-1),r0=p.at(-2);const f=t=>[lerp(r0[0],R[0],t),lerp(r0[1],R[1],t)+.126];for(const [a,b] of[[.72,.84],[.89,.92]])mesh(lathe([f(a),f(b)],96),blue,0,0,0,g,false)}
  return g}

export function burner(scene,x,R){const g=new THREE.Group();g.position.set(x,.14,0);scene.add(g);
  mesh(new THREE.CylinderGeometry(R*.62,R*.7,.12,40),M.castiron,0,.03,0,g);mesh(new THREE.TorusGeometry(R*.5,.06,10,40).rotateX(Math.PI/2),M.black,0,.12,0,g);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+.785;const b=mesh(new RoundedBoxGeometry(.75,.1,.12,2,.03),M.castiron,Math.cos(a)*R*.92,.26,Math.sin(a)*R*.92,g);b.rotation.y=-a;const l=mesh(new THREE.BoxGeometry(.1,.4,.12),M.castiron,Math.cos(a)*(R*.92+.33),.12,Math.sin(a)*(R*.92+.33),g);l.rotation.y=-a}
  const n=30,cg=new THREE.ConeGeometry(.085,1,9,8,true);cg.translate(0,.5,0);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},lv:{value:0}},
    vertexShader:`uniform float t,lv;varying float h;varying float k;void main(){h=position.y;float id=float(gl_InstanceID);k=fract(sin(id*12.9)*43758.5);float f=.8+.35*sin(t*(17.+k*9.)+id*2.1)*sin(t*11.+id);vec3 p=position;p.y*=lv*(.75+.5*k)*f;p.x+=sin(t*14.+id+h*4.)*.05*h*lv;float ex=max(0.,p.y-.17);p.y=min(p.y,.17)+ex*.12;p.z+=lv*.2*h*h+ex*.95;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
    fragmentShader:`uniform float lv;varying float h;varying float k;void main(){vec3 a=vec3(.08,.28,1.),b=vec3(.25,.55,1.),c=vec3(1.,.45,.1);vec3 q=mix(a,b,smoothstep(0.,.35,h));q=mix(q,c,smoothstep(.45,.95,h)*smoothstep(.35,.9,lv)*step(.3,k));gl_FragColor=vec4(q*1.5,(1.-smoothstep(.35,1.,h))*.75);}`});
  const f=new THREE.InstancedMesh(cg,m,n),d=new THREE.Object3D();for(let i=0;i<n;i++){const a=i/n*Math.PI*2,r=i%3===0?R*.28:R*.5;d.position.set(Math.cos(a)*r,.14,Math.sin(a)*r);d.rotation.set(0,-a+Math.PI/2,0);d.updateMatrix();f.setMatrixAt(i,d.matrix)}f.frustumCulled=false;f.visible=false;g.add(f);
  const gt=tex(256,256,(x,w)=>{const q=x.createRadialGradient(w/2,w/2,w*.12,w/2,w/2,w/2);q.addColorStop(0,'#5f90ff');q.addColorStop(.45,'#1d3f9a');q.addColorStop(1,'#000');x.fillStyle=q;x.fillRect(0,0,w,w)});const L=new THREE.Mesh(new THREE.PlaneGeometry(R*3.7,R*3.7).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:gt,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));L.position.y=.012;g.add(L);
  // ลูกบิดไฟ
  const k=new THREE.Group();k.position.set(x,.1,2.45);k.rotation.x=.5;scene.add(k);mesh(new THREE.CylinderGeometry(.27,.3,.22,28),M.black,0,.12,0,k);mesh(new THREE.BoxGeometry(.05,.03,.24),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xff5a2a,emissiveIntensity:.6}),0,.24,-.11,k);
  return{group:g,knob:k,level:0,vis:0,update(dt,t){this.vis+=([0,.35,.7,1.2][this.level]-this.vis)*Math.min(1,dt*7);f.visible=this.vis>.03;m.uniforms.t.value=t;m.uniforms.lv.value=this.vis;L.material.opacity=this.vis*.6*(1+.1*Math.sin(t*31));k.rotation.y+=(-(this.turn??this.level)*Math.PI/3.2-k.rotation.y)*Math.min(1,dt*12)}}}

export function toolMesh(id){const g=new THREE.Group(),d=V(.42,.74,.52).normalize();const H=(a,b,r,m)=>mesh(sweep([d.clone().multiplyScalar(a),d.clone().multiplyScalar((a+b)/2),d.clone().multiplyScalar(b)],r,6,12),m,0,0,0,g);
  // หัวหันไปแนวเดียวกับด้าม (แกน z ของหัวชี้ไปทางด้าม) และเชิดขึ้นรับด้าม จึงไม่มีคอหัก
  const head=(pitch,y)=>{const a=new THREE.Group(),b=new THREE.Group();a.rotation.y=Math.atan2(d.x,d.z);b.rotation.x=-pitch;b.position.y=y;a.add(b);g.add(a);return b};
  if(id==='spatula'){const s=new THREE.BoxGeometry(.7,.03,.66,14,1,10);warp(s,v=>{v.y+=.13*v.x*v.x;v.x*=1-.42*smooth(.02,.33,v.z)});mesh(s,M.chrome,0,0,0,head(.55,.175));H(.33,2.7,.045,M.chrome);H(2.6,4,.095,M.handle)}
  if(id==='ladle'){const pr=[];for(let i=0;i<=12;i++){const a=i/12*1.5;pr.push([Math.sin(a)*.42,.42-Math.cos(a)*.42])}mesh(lathe(pr,40),M.chrome,0,0,0,g);H(.585,3,.042,M.chrome);H(2.9,4.1,.08,M.handle)}
  if(id==='whisk'){const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d);for(let i=0;i<6;i++){const a=i*Math.PI/6,p=[V(0,1.35,0),V(.2,.85,0),V(.25,.35,0),V(0,0,0),V(-.25,.35,0),V(-.2,.85,0),V(0,1.35,0)].map(v=>v.applyAxisAngle(V(0,1,0),a).applyQuaternion(q));mesh(sweep(p,.013,36,5),M.chrome,0,0,0,g)}H(1.3,2.7,.09,M.chrome)}
  if(id==='spoon'){mesh(new THREE.SphereGeometry(.24,20,10,0,6.3,Math.PI/2,Math.PI/2).scale(1,.42,1.35),M.chrome,0,0,0,head(.62,.2));H(.36,2.3,.042,M.chrome)}
  if(id==='fork'){const h=head(.836,0);for(let i=0;i<4;i++)mesh(sweep([V((i-1.5)*.085,0,.03),V((i-1.5)*.085,-.012,.25),V((i-1.5)*.08,0,.5)],t=>.02*(.4+t*.6),8,6),M.chrome,0,0,0,h);const r=new THREE.BoxGeometry(.3,.035,.34,8,1,8);warp(r,v=>{v.x*=1-.75*smooth(-.1,.17,v.z)});mesh(r,M.chrome,0,0,.62,h);H(.72,2.3,.042,M.chrome)}
  return g}

export function bottleMesh(id){const s=SAUCE[id],g=new THREE.Group(),col=new THREE.Color(s.col);let top;
  const glass=(c,o=.55)=>new THREE.MeshPhysicalMaterial({color:c,roughness:.08,transparent:true,opacity:o,clearcoat:1,side:2});
  const liq=new THREE.MeshPhysicalMaterial({color:col,roughness:.15,clearcoat:.6});
  const label=(r,h,y,bg,fg)=>{const t=tex(512,160,(x,w,H)=>{x.fillStyle=bg;x.fillRect(0,0,w,H);x.fillStyle=fg;x.fillRect(0,8,w,7);x.fillRect(0,H-15,w,7);x.textAlign='center';x.textBaseline='middle';for(let k=0;k<2;k++){let z=46;x.font=`700 ${z}px Sarabun, "Leelawadee UI"`;while(x.measureText(s.name).width>225&&z>20){z-=2;x.font=`700 ${z}px Sarabun, "Leelawadee UI"`}x.fillText(s.name,w*(.25+k*.5),H/2+2)}});const m=mesh(new THREE.CylinderGeometry(r,r,h,40,1,true),new THREE.MeshStandardMaterial({map:t,roughness:.6}),0,y,0,g,false);m.rotation.y=Math.PI/2;g.userData.label=t};
  if(s.mode==='shake'){mesh(lathe([[0,0],[.28,0],[.3,.05],[.3,.62],[.27,.7]]),glass(0xffffff,.28),0,0,0,g,false);mesh(new THREE.CylinderGeometry(.27,.27,.5,28),new THREE.MeshStandardMaterial({color:col,roughness:.95}),0,.28,0,g);mesh(lathe([[.29,.68],[.29,.85],[.2,.94],[0,.96]]),M.chrome,0,0,0,g);label(.306,.34,.33,'#f7efd9','#7c1a14');top=.96}
  else if(id==='ketchup'||id==='oyster'){const m=id==='ketchup'?new THREE.MeshPhysicalMaterial({color:0xc01a0c,roughness:.3,clearcoat:.5}):liq;mesh(lathe([[0,0],[.29,0],[.32,.06],[.29,.45],[.32,.85],[.26,1.02],[.13,1.1]]),m,0,0,0,g);mesh(lathe([[.17,1.06],[.17,1.2],[.09,1.26],[.035,1.52],[0,1.52]]),new THREE.MeshStandardMaterial({color:id==='ketchup'?0xf4f0e6:0xd8a020,roughness:.4}),0,0,0,g);label(.325,.42,.62,id==='ketchup'?'#fff6e0':'#f0b92c','#8e1510');top=1.52}
  else if(s.mode==='spoon'){mesh(lathe([[0,0],[.36,0],[.38,.05],[.38,.6],[.33,.68]]),glass(0xffffff,.3),0,0,0,g,false);mesh(new THREE.CylinderGeometry(.36,.36,.55,30),liq,0,.29,0,g);mesh(lathe([[.36,.66],[.36,.82],[0,.84]]),new THREE.MeshStandardMaterial({color:0xb8871c,metalness:.7,roughness:.35}),0,0,0,g);label(.386,.36,.33,'#f7e2b0','#8e1510');top=.84}
  else if(id==='stock'){mesh(lathe([[0,0],[.42,0],[.45,.08],[.42,.9],[.36,1.1],[.42,1.25]]),M.steelIn,0,0,0,g);mesh(new THREE.CylinderGeometry(.38,.38,.02,30),liq,0,1.02,0,g);mesh(new THREE.TorusGeometry(.3,.045,8,20,Math.PI),M.chrome,-.42,.62,0,g).rotation.z=Math.PI/2;label(.44,.34,.5,'#f7efd9','#7c1a14');top=1.25}
  else{const b=id==='oil'?1.15:1,r=id==='oil'?.33:.25;mesh(lathe([[0,0],[r,0],[r+.02,.05],[r+.02,.8*b],[r*.45,1.08*b],[.09,1.18*b],[.09,1.4*b]]),glass(id==='oil'?0xffe9a0:0xdfeee0,.3),0,0,0,g,false);mesh(lathe([[0,.03],[r-.01,.03],[r-.01,.78*b],[r*.4,1.02*b],[0,1.02*b]]),liq,0,0,0,g);mesh(new THREE.CylinderGeometry(.11,.11,.16,16),new THREE.MeshStandardMaterial({color:{fish:0x1d5fa8,soy:0xb01b14,oil:0xe0a51a,lime:0x4a8c2a,vinegar:0xd9d3c0,dark:0x222222}[id]||0x333333,roughness:.4}),0,1.44*b,0,g);label(r+.027,.42,.43*b,{lime:'#e9f0b8',vinegar:'#fff',dark:'#f2c14a'}[id]||'#f7efd9',{fish:'#174a86',lime:'#35661d',oil:'#8a5a00'}[id]||'#7c1a14');top=1.52*b}
  g.userData.top=top;return g}
export function tag(text,w=1.1,h=.26,bg='#f7efd9',fg='#5c1410'){const t=tex(512,Math.round(512*h/w),(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';let z=H*.55;do{x.font=`700 ${z}px Sarabun, "Leelawadee UI"`;z-=2}while(x.measureText(text).width>W*.9);x.fillText(text,W/2,H*.58)});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.8}));m.receiveShadow=true;return m}
