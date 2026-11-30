import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const lam=(c)=>new T.MeshLambertMaterial({color:c,flatShading:true});
function box(g,w,h,d,x,y,z,m,ry=0,rz=0){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;o.rotation.z=rz;g.add(o);return o;
}
function limb(g,r1,r2,h,n,x,y,z,m,rz=0){
 const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,n),m);o.position.set(x,y,z);o.rotation.z=rz;g.add(o);return o;
}
export function createHuman(p={}){
 const g=new T.Group();
 const skin=lam(p.skin||0x95664d),cloth=lam(p.cloth||0x536558),pants=lam(p.pants||0x343b35),hair=lam(p.hair||0x211c18),shoe=lam(p.shoe||0x252720);
 const torso=limb(g,.38,.46,1.02,7,0,1.38,0,cloth);
 box(g,.64,.34,.44,0,.78,0,pants);
 limb(g,.14,.12,.28,7,0,2.01,0,skin);
 const head=new T.Mesh(new T.IcosahedronGeometry(.34,1),skin);head.scale.set(.84,1.12,.88);head.position.set(0,2.31,-.01);g.add(head);
 const nose=new T.Mesh(new T.ConeGeometry(.07,.14,5),skin);nose.position.set(0,2.25,.31);nose.rotation.x=Math.PI/2;g.add(nose);
 for(const s of [-1,1]){
  const eye=new T.Mesh(new T.SphereGeometry(.052,6,4),lam(0xd8d1ae));eye.position.set(s*.12,2.35,.29);g.add(eye);
  const pupil=new T.Mesh(new T.SphereGeometry(.017,5,4),lam(0x171815));pupil.position.set(s*.12,2.35,.33);g.add(pupil);
  box(g,.16,.025,.025,s*.12,2.43,.32,lam(p.hair||0x211c18));
  const arm=new T.Group();arm.position.set(s*.50,1.66,0);g.add(arm);
  limb(arm,.12,.105,.54,6,0,-.27,0,cloth);limb(arm,.095,.075,.52,6,0,-.75,0,skin);
  const hand=new T.Group();hand.position.set(0,-1.06,0);arm.add(hand);box(hand,.18,.22,.11,0,0,0,skin);
  for(let i=0;i<4;i++)limb(hand,.015,.013,.16,5,(i-1.5)*.045,-.17,-.015,skin);
  const leg=new T.Group();leg.position.set(s*.24,.67,0);g.add(leg);
  limb(leg,.14,.12,.62,7,0,-.31,0,pants);limb(leg,.11,.09,.64,7,0,-.91,0,pants);
  box(leg,.30,.16,.48,0,-1.30,.07,shoe);
 }
 const hairCap=new T.Mesh(new T.SphereGeometry(.36,7,5,0,Math.PI*2,0,Math.PI*.49),hair);hairCap.position.set(0,2.45,-.02);hairCap.scale.set(.86,.68,.88);g.add(hairCap);
 if(p.longHair)for(const s of [-1,1])box(g,.16,.68,.12,s*.30,2.08,.02,hair);
 g.userData.animate=(t,mode="idle")=>{
  torso.scale.y=1+Math.sin(t*1.6)*.008;
  head.rotation.y=Math.sin(t*.22)*.025;
  head.rotation.z=Math.sin(t*.16)*.012;
 };
 g.userData.lookAt=(target)=>{
  g.rotation.y=Math.atan2(target.x-g.position.x,target.z-g.position.z);
 };
 return g;
}
export function createMatinta(form="human"){
 const g=new T.Group();
 const feather=lam(0x46523e),dark=lam(0x171b16),skin=lam(0x71614d),bone=lam(0xb8aa83);
 if(form==="bird"){
  box(g,1.05,.16,.52,0,1.05,0,feather);
  for(const s of [-1,1]){
   box(g,1.38,.11,.46,s*1.02,.92,0,feather);
   for(let i=0;i<5;i++)box(g,.12,.76,.09,s*(1.25+i*.12),.48-i*.07,-.03,feather);
  }
  const head=new T.Mesh(new T.IcosahedronGeometry(.31,1),feather);head.position.set(0,1.38,.19);g.add(head);
  const beak=new T.Mesh(new T.ConeGeometry(.11,.34,5),dark);beak.position.set(0,1.30,.46);beak.rotation.x=Math.PI/2;g.add(beak);
 }else{
  const hybrid=form==="hybrid";
  limb(g,.44,.58,1.48,7,0,1.06,0,hybrid?dark:skin);
  for(const s of [-1,1]){
   limb(g,.14,.11,1.10,7,s*.55,.88,0,hybrid?dark:skin,s*.12);
   limb(g,.12,.09,.86,7,s*.56,.04,0,hybrid?dark:skin);
   limb(g,.17,.11,.18,6,s*.56,-.45,0,dark);
  }
  const head=new T.Mesh(new T.IcosahedronGeometry(hybrid?.40:.32,1),hybrid?dark:skin);head.scale.set(.86,1.16,.90);head.position.set(0,2.12,0);g.add(head);
  if(hybrid){for(let i=0;i<7;i++)box(g,.022,.12,.022,(i-3)*.045,1.94,.31,bone);for(const s of [-1,1])box(g,.18,.90,.12,s*.64,1.46,-.06,feather)}
  else box(g,.60,.14,.04,0,2.48,.02,dark);
 }
 g.userData.animate=(t,mode="idle")=>{
  g.position.y=Math.sin(t*(mode==="approach"?3.2:1.2))* (mode==="idle"?.012:.04);
  g.rotation.z=Math.sin(t*.8)*.018;
 };
 return g;
}
