import * as THREE from 'three';
import {clamp,smooth,lerp} from './geo.js';
// บรรยากาศครัวไฟแรง: ไฟลุกเลียก้นกระทะ แสงวูบตามไฟ ประกายไฟ ควัน และขอบจออมส้ม
const R=Math.random,N=360;
export class Heat{
  constructor(scene,kitchen,g){this.g=g;this.h=0;this.t=0;this.L=kitchen.userData.lights;this.base=this.L.map(l=>[l.intensity,l.color.clone()]);this.div=document.createElement('div');this.div.id='heat';document.body.insertBefore(this.div,document.querySelector('#ui'));
    this.b=[g.wok,g.pot].map((v,k)=>{const p=new THREE.PointLight(0xff6a1c,0,11,1.8);p.position.set(v.x,.75,1.9);scene.add(p);const n=30,ge=new THREE.PlaneGeometry(2,1,8,22);ge.translate(0,.5,0);
      const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{t:{value:0},L:{value:0},pot:{value:k},free:{value:0}},
        vertexShader:`uniform float t,L,pot,free;varying float h,k,e;void main(){h=position.y;e=position.x;float id=float(gl_InstanceID);k=fract(sin(id*12.9+pot*4.)*43758.5);float f=.72+.28*sin(t*(9.+k*7.)+id*2.1)+.2*sin(t*(17.+k*5.)+id*5.);float s=h*L*(.65+.6*k)*f,r,y;float r0=.62;
if(pot>.5){r=min(r0+s,1.3);y=.3+max(0.,s-(1.3-r0));}else{r=min(r0+s,2.06);y=.2+2.5-sqrt(6.25-r*r)+max(0.,s-(2.06-r0));}
r=mix(r,r0*.8+s*.12,free);y=mix(y,.15+s,free);float w=(.13+.1*k)*(.5+2.4*h*(1.-h))*(.6+.35*L);vec3 p=vec3(position.x*w+sin(t*8.+id*3.+h*6.)*.13*h,y,r+.05*k);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
        fragmentShader:`varying float h,k,e;uniform float L;void main(){vec3 c=mix(vec3(.12,.3,1.),vec3(1.,.42,.06),smoothstep(.0,.16,h));c=mix(c,vec3(1.,.13,.01),smoothstep(.45,.95,h));float s=1.-e*e;c=mix(c,vec3(1.,.78,.25),pow(s,5.)*(1.-smoothstep(.25,.7,h))*smoothstep(.06,.2,h));gl_FragColor=vec4(c,pow(s,1.6)*(1.-pow(h,2.5))*smoothstep(0.,.12,h)*.8*smoothstep(.12,.5,L));}`});
      const f=new THREE.InstancedMesh(ge,m,n),d=new THREE.Object3D();for(let i=0;i<n;i++){d.rotation.set(0,i/n*6.2832+R()*.12,0);d.updateMatrix();f.setMatrixAt(i,d.matrix)}f.frustumCulled=false;f.renderOrder=1;f.position.set(v.x,.14,v.z);f.visible=false;scene.add(f);return{v,p,f,m,L:0}});
    this.q=Array.from({length:N},()=>({l:0}));this.i=0;const ge=this.ge=new THREE.BufferGeometry();this.pos=new Float32Array(N*3);this.dat=new Float32Array(N*3);ge.setAttribute('position',new THREE.BufferAttribute(this.pos,3));ge.setAttribute('d',new THREE.BufferAttribute(this.dat,3));
    this.pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{h:g.steam.m.uniforms.h},vertexShader:'attribute vec3 d;varying vec2 v;uniform float h;void main(){v=d.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=max(d.x*h/-m.z,d.x>0.?1.5:0.);}',
      fragmentShader:'varying vec2 v;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),mix(1.6,.8,v.y));vec3 c=mix(vec3(1.,.13,.01),mix(vec3(1.,.42,.06),vec3(1.,.72,.2),v.y),v.x);gl_FragColor=vec4(c*(1.+v.y),a*min(1.,v.x*1.6)*mix(.3,1.,v.y));}'});
    const o=new THREE.Points(ge,this.pm);o.frustumCulled=false;o.renderOrder=10;scene.add(o)}
  add(x,y,z,s,vy,life,spark){Object.assign(this.q[this.i=(this.i+1)%N],{x,y,z,s,l:1,k:1/life,vy,vx:(R()-.5)*(spark?2.4:1),vz:(R()-.5)*(spark?2.4:1),e:spark?1:0,w:R()*9})}
  // ไฟลุกพรึ่บตอนกระดกกระทะไฟแรง
  flare(v,n=70){for(let i=0;i<n;i++){const a=R()*6.28,r=Math.sqrt(R())*1.5;this.add(v.x+Math.cos(a)*r,v.y+.5+R()*.6,v.z+Math.sin(a)*r,.5+R()*.7,4+R()*5,.3+R()*.4,0)}for(let i=0;i<30;i++)this.add(v.x+(R()-.5)*2.4,v.y+.9,v.z+(R()-.5)*2.4,.035+R()*.03,5+R()*6,.6+R()*.8,1);this.kick=1}
  update(dt,on){const g=this.g;this.t+=dt;const t=this.t;let H=on===2?.12:0;this.kick=Math.max(0,(this.kick||0)-dt*2.2);
    for(const b of this.b){const v=b.v,l=on?v.burner.level:0;b.L+=([0,.42,1.05,1.75][l]-b.L)*Math.min(1,dt*4);const fl=.84+.1*Math.sin(t*13+v.x)+.08*Math.sin(t*23.7)+.05*Math.sin(t*41);b.f.visible=b.L>.1;b.m.uniforms.t.value=t+v.x;b.m.uniforms.L.value=b.L;const u=b.m.uniforms.free;u.value+=((v.gone?1:0)-u.value)*Math.min(1,dt*8);b.p.intensity=(b.L*24+(v===g.wok?this.kick*26:0))*fl;H=Math.max(H,[0,.3,.62,1][l]);
      if(l>1&&R()<dt*(l-1)*7){const a=R()*6.28,r=v===g.wok?1.9:1.25,x=v.burner.group.position.x;this.add(x+Math.cos(a)*r,.6,Math.sin(a)*r,.025+R()*.03,3+R()*3.5,.9+R()*1,1)}
      if(l&&!v.gone){if(v.soup){if(v.boil>.3&&R()<dt*v.boil*22)g.steam.add(v.x+(R()-.5)*1.6,v.y+v.level()+.2,v.z+(R()-.5)*1.6,.7,0,.15)}else if(v.T>170&&R()<dt*clamp((v.T-150)/110)*(4+Math.min(10,v.mass()*.05)))g.steam.add(v.x+(R()-.5)*2,v.y+.5,v.z+(R()-.5)*1.6,.65,.12,.12)}
      const h=g.held;if(v===g.wok&&l===3&&v.T>210&&g.pressed&&h?.k==='tool'&&h.vin===v&&h.vel.length()>7&&v.mass()>30){if(R()<dt*26)this.add(h.pos.x+(R()-.5)*.8,h.pos.y+.3,h.pos.z+(R()-.5)*.8,.03+R()*.03,5+R()*5,.5+R()*.6,1);if(R()<dt*1.1)this.flare(v,22)}
      if(v===g.wok){if(v.tossT>0&&!this.was&&l>=2&&v.T>150)this.flare(v,l===3?80:34);this.was=v.tossT>0}}
    this.h+=(H-this.h)*Math.min(1,dt*1.6);const k=this.h,w=.93+.07*Math.sin(t*5.3)*Math.sin(t*3.1);
    // แสงห้องหรี่ลงและอมส้มตามความร้อน ไฟเตาจึงเด่น แต่ยังเห็นสีอาหารชัด
    this.L.forEach((l,i)=>{const[b,c]=this.base[i];l.intensity=b*(i===2?1+k*2.4*w:1-k*(i?.4:.5));l.color.copy(c).lerp(HOT[i],k*(i===2?.7:.38))});
    const o=clamp(k*.85*w+this.kick*.3).toFixed(2);if(o!==this.o)this.div.style.opacity=this.o=o;
    this.q.forEach((p,i)=>{if(p.l>0){p.l-=dt*p.k;p.vy-=(p.e?2.5:-2)*dt;p.vx+=Math.sin(t*6+p.w)*dt*(p.e?5:1);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}const L=Math.max(0,p.l);this.pos.set([p.x||0,p.y||0,p.z||0],i*3);this.dat.set([L?p.s*(p.e?1:.5+L*.7):0,L,p.e||0],i*3)});this.ge.attributes.position.needsUpdate=this.ge.attributes.d.needsUpdate=true}
}
const HOT=[new THREE.Color(0xff9a5a),new THREE.Color(0xffa860),new THREE.Color(0xff5418)];
