import * as THREE from 'three';
// ขอบเรืองแสงสีเหลืองรอบของที่ชี้อยู่: วาดเงาทึบของวัตถุลงภาพแยก แล้วเบลอขอบซ้อนทับ
export class Glow{
  constructor(scene){this.scene=scene;this.on=[];this.rt=new THREE.WebGLRenderTarget(4,4);this.white=new THREE.MeshBasicMaterial({color:0xffffff,side:2,toneMapped:false});this.black=new THREE.Color(0);
    this.pool=Array.from({length:24},()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),this.white);m.layers.set(1);m.visible=false;m.frustumCulled=false;scene.add(m);return m});this.k=0;
    this.mat=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false,uniforms:{m:{value:this.rt.texture},px:{value:new THREE.Vector2()},k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 u;uniform sampler2D m;uniform vec2 px;uniform float k;void main(){float c=texture2D(m,u).r,a=0.,b=0.;for(int i=0;i<16;i++){float f=float(i)*.3927;vec2 d=vec2(cos(f),sin(f))*px;a=max(a,texture2D(m,u+d*2.6).r);b+=texture2D(m,u+d*6.).r+texture2D(m,u+d*11.).r;}
b/=32.;float e=max(a*.95,min(1.,b*1.7))*(1.-c)+c*.2;gl_FragColor=vec4(1.,.8,.08,e*k);}`});
    this.fs=new THREE.Scene();const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),this.mat);q.frustumCulled=false;this.fs.add(q);this.fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1)}
  set(objs,pieces=[]){for(const o of this.on)o.traverse(x=>x.layers.disable(1));this.on=objs;for(const o of objs)o.traverse(x=>x.layers.enable(1));this.pieces=pieces;this.any=objs.length+pieces.length>0;if(!this.any)this.k=0}
  render(ren,cam,PR){if(this.any)this.pieces=this.pieces.filter(p=>!p.dead);if(!this.any||!this.on.length&&!this.pieces.length)return;this.k+=(1-this.k)*.3;this.pool.forEach((m,i)=>{const p=this.pieces[i];m.visible=!!p;if(p){const S=PR.set(p.id);m.geometry=S[p.v%S.length].geometry;m.position.copy(p.body.translation());m.quaternion.copy(p.body.rotation())}});
    const s=this.scene,w=innerWidth,h=innerHeight,bg=s.background,sh=ren.shadowMap.autoUpdate,ac=ren.autoClear;if(this.rt.width!==w||this.rt.height!==h)this.rt.setSize(w,h);this.mat.uniforms.px.value.set(1/w,1/h);this.mat.uniforms.k.value=this.k;
    s.background=null;s.overrideMaterial=this.white;ren.shadowMap.autoUpdate=false;cam.layers.set(1);ren.setRenderTarget(this.rt);ren.setClearColor(0,0);ren.clear();ren.render(s,cam);ren.setRenderTarget(null);cam.layers.set(0);s.overrideMaterial=null;s.background=bg;
    ren.autoClear=false;ren.render(this.fs,this.fc);ren.autoClear=ac;ren.shadowMap.autoUpdate=sh;for(const m of this.pool)m.visible=false}
}
