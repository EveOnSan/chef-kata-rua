import RAPIER from '@dimforge/rapier3d-compat';
import * as THREE from 'three';
export let world;export {RAPIER};
export async function initPhysics(){await RAPIER.init();world=new RAPIER.World({x:0,y:-98.1,z:0});world.timestep=1/120;}
// ประกอบผิวชนของภาชนะจากกล่องหนาเรียงเป็นวง (ไม่ทะลุแบบ trimesh บาง)
export function staves(prof,x,y,z,n=24,th=.3){const body=world.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x,y,z));const m=new THREE.Matrix4(),q=new THREE.Quaternion();
  for(let i=0;i<prof.length-1;i++){const [r0,y0]=prof[i],[r1,y1]=prof[i+1],L=Math.hypot(r1-r0,y1-y0),ca=(r1-r0)/L,sa=(y1-y0)/L,rm=(r0+r1)/2,ym=(y0+y1)/2;
    for(let k=0;k<n;k++){const f=k/n*Math.PI*2,c=Math.cos(f),s=Math.sin(f),X=new THREE.Vector3(ca*c,sa,ca*s),Y=new THREE.Vector3(-sa*c,ca,-sa*s),Z=new THREE.Vector3().crossVectors(X,Y);q.setFromRotationMatrix(m.makeBasis(X,Y,Z));
      world.createCollider(RAPIER.ColliderDesc.cuboid(L/2+.015,th/2,Math.PI*Math.max(r1,.15)/n+.03).setTranslation(rm*c-Y.x*th/2,ym-Y.y*th/2,rm*s-Y.z*th/2).setRotation(q).setFriction(.55).setRestitution(.05),body)}}
  return body}
export function box(hx,hy,hz,x,y,z){world.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(.8))}
export function pieceBody(shape,hull,p,rho,sticky,k0=1){const b=world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(new THREE.Quaternion().random()).setLinearDamping(.35).setAngularDamping(sticky?4:1.6).setCcdEnabled(false));
  const D=RAPIER.ColliderDesc,[k,a,c,d]=shape;let cd=hull&&D.convexHull(new Float32Array(hull.flatMap(v=>[v.x*k0,v.y*k0,v.z*k0])));const own=!!cd;if(!cd)cd=k==='ball'?D.ball(a):k==='box'?D.roundCuboid(Math.max(.01,a-.02),Math.max(.008,c-.01),Math.max(.01,d-.02),.02):k==='cyl'?D.cylinder(a,c):k==='cap'?D.capsule(a,c):D.ball(.2);
  if(k==='cap'&&!own)cd.setRotation(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),Math.PI/2));
  const col=world.createCollider(cd.setDensity(rho).setFriction(sticky?.6:.45).setRestitution(k==='ball'&&a>.14?.35:.08),b);return{body:b,col}}
