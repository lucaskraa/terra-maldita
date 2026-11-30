import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function makeTexture(base, kind="wood"){
  const c=document.createElement('canvas'); c.width=c.height=64;
  const x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  x.fillStyle=base; x.fillRect(0,0,64,64);
  let seed=kind.length*91+base.length;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<180;i++){
    x.fillStyle=i%3?(kind==="roof"?"#d8c69a22":"#f1dec510"):"#20251d28";
    x.fillRect(rnd()*64,rnd()*64,rnd()*10+1,rnd()*3+1);
  }
  if(kind==="wood") for(let y=8;y<64;y+=10){x.fillStyle="#20190e44";x.fillRect(0,y,64,1)}
  if(kind==="roof") for(let y=0;y<64;y+=12){x.fillStyle="#30362d66";x.fillRect(0,y,64,2)}
  if(kind==="stone") for(let y=0;y<64;y+=16) for(let x0=(y/16%2)*10;x0<64;x0+=22){x.fillStyle="#34372f55";x.fillRect(x0,y,20,1)}
  const t=new T.CanvasTexture(c); t.magFilter=T.NearestFilter; t.minFilter=T.NearestFilter; t.generateMipmaps=false;
  t.colorSpace=T.SRGBColorSpace; t.wrapS=t.wrapT=T.RepeatWrapping;
  return t;
}

const mat=(color,map)=>new T.MeshStandardMaterial({color,map,roughness:1,flatShading:true});

export function createWorld(){
  const scene=new T.Scene();
  scene.background=new T.Color(0x9ba994); scene.fog=new T.FogExp2(0x9ba994,.018);
  const hemi=new T.HemisphereLight(0xe5dcb3,0x4b5540,1.5); scene.add(hemi);
  const sun=new T.DirectionalLight(0xffdfab,2.1); sun.position.set(-18,24,12); scene.add(sun);
  const groundTex=makeTexture("#5d6548","leaf"); groundTex.repeat.set(18,18);
  const ground=new T.Mesh(new T.PlaneGeometry(110,110),mat(0xffffff,groundTex));
  ground.rotation.x=-Math.PI/2; ground.position.y=-.02; scene.add(ground);

  const pathTex=makeTexture("#8a795b","soil");
  const path=new T.Mesh(new T.PlaneGeometry(5.2,82),mat(0xffffff,pathTex));
  path.rotation.x=-Math.PI/2; path.position.set(0,.015,-13); scene.add(path);

  const waterMat=new T.ShaderMaterial({
    uniforms:{time:{value:0},night:{value:0}},
    vertexShader:"varying vec3 w;void main(){w=(modelMatrix*vec4(position,1)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1);}",
    fragmentShader:"uniform float time,night;varying vec3 w;float h(vec2 p){return sin(p.x*.15+time*.8)*.5+sin(p.y*.31-time*.6)*.25;}void main(){float n=h(w.xz);vec3 d=mix(vec3(.22,.31,.27),vec3(.025,.055,.06),night);d+=n*.015;gl_FragColor=vec4(floor(d*24.)/24.,1);}"
  });
  const water=new T.Mesh(new T.PlaneGeometry(48,140),waterMat);
  water.rotation.x=-Math.PI/2; water.position.set(-28,-.08,-5); scene.add(water);

  const wood=mat(0xffffff,makeTexture("#74543a","wood"));
  const oldWood=mat(0xffffff,makeTexture("#4c4033","wood"));
  const stone=mat(0xffffff,makeTexture("#938a72","stone"));
  const roof=mat(0xffffff,makeTexture("#5e6557","roof"));
  const plaster=mat(0xb2a47f);
  const black=mat(0x1c211d);
  const cloth=mat(0x7d6652);
  const box=new T.BoxGeometry(1,1,1);
  function cube(parent,x,y,z,sx,sy,sz,material,ry=0){
    const o=new T.Mesh(box,material); o.position.set(x,y,z); o.scale.set(sx,sy,sz); o.rotation.y=ry;
    parent.add(o); return o;
  }
  function roofPlane(parent,x,y,z,w,d,ry=0,side=true){
    const g=new T.BufferGeometry();
    const p=new Float32Array(side?[ -w/2,0,-d/2, w/2,0,-d/2, 0,1.1,0, -w/2,0,d/2, 0,1.1,0, w/2,0,d/2]:[]);
    g.setAttribute('position',new T.BufferAttribute(p,3)); g.computeVertexNormals();
    const o=new T.Mesh(g,roof); o.position.set(x,y,z); o.rotation.y=ry; parent.add(o); return o;
  }
  const colliders=[]; const doors=[]; const interactables=[]; const npcs=[]; const houses=[];
  function house(name,x,z,w,d,height,wallMat,variant){
    const g=new T.Group(); g.position.set(x,0,z); scene.add(g);
    cube(g,0,.12,0,w,.24,d,oldWood);
    for(const xx of [-w/2+.25,w/2-.25]) cube(g,xx,height/2,d/2+.02,.18,height,.18,oldWood);
    cube(g,-w/2-.06,height/2,0,.12,height,d,wallMat);
    cube(g,w/2+.06,height/2,0,.12,height,d,wallMat);
    cube(g,0,height/2,-d/2-.06,w,.12,d,wallMat);
    cube(g,0,height/2,d/2+.06,w,height,.12,wallMat);
    roofPlane(g,0,height-.02,0,w+1,d+1);
    cube(g,0,height+.3,0,w+.45,.08,d+.35,roof);
    // veranda, stairs and a unique entrance
    cube(g,0,.08,d/2+.62,w-.6,.16,1.3,wood);
    cube(g,-w/2+.55,height*.62,d/2+.13,.8,height*.28,.12,cloth);
    const door=new T.Group(); door.position.set(0,.04,d/2+.13); g.add(door);
    cube(door,0,height*.5,0,.95,height*.88,.10,oldWood);
    const winPositions=variant%2?[[-w*.28,.5],[w*.28,.5]]:[[-w*.28,1],[w*.28,1]];
    for(const [wx,wy] of winPositions){cube(g,wx,height*.58,d/2+.14,.72,.72,.09,black);cube(g,wx,height*.58,d/2+.19,.56,.54,.025,plaster)}
    colliders.push({x:x-w/2,z:z-d/2,w,d});
    houses.push({name,x,z,w,d});
    doors.push({name,x,z:z+d/2+.2,root:door,open:false});
  }
  house("Estacao",-9,18,7,6,3.2,plaster,0);
  house("Casa de Benigna",-18,5,6,5,3.0,mat(0x998157),1);
  house("Mercado",10,8,8,6,3.5,mat(0x796d55),2);
  house("Casa de Laudelino",-11,-10,6.5,5.5,2.8,mat(0x7d8a75),3);
  house("Radio",15,-12,7,7,3.4,mat(0x8a5d48),4);
  house("Casa da capela",-1,-24,6,6,3.1,mat(0x746d5c),5);
  // chapel
  const chapel=new T.Group(); chapel.position.set(0,0,-41); scene.add(chapel);
  cube(chapel,0,.15,0,8,.3,12,stone);
  cube(chapel,0,2.3,0,7,4.3,10,plaster);
  cube(chapel,0,5.0,0,7.8,.18,11,roof);
  cube(chapel,0,3.5,-5.15,.4,7,.4,oldWood);
  cube(chapel,0,1.7,-5.35,2.0,3.2,.18,oldWood);
  for(const side of [-1,1]) cube(chapel,side*2.2,2.2,-5.18,.12,2.5,.12,oldWood);
  cube(chapel,0,.65,-3.4,4.2,.35,1.4,wood);
  colliders.push({x:-4,z:-47,w:8,d:12});
  // abandoned submerged chapel face
  // dock
  for(let i=0;i<18;i++) cube(scene,-20+i*.55,.04,26,.48,.12,3.3,wood,i*.7);
  for(let i=0;i<5;i++) cube(scene,-20,.55,24+i*1.1,.25,1.1,.25,oldWood);
  // boat
  const boat=new T.Group(); boat.position.set(-28,.03,27); scene.add(boat);
  cube(boat,0,.35,0,7,.55,2.4,wood);
  cube(boat,0,.65,1.05,6.6,.18,.18,oldWood);
  cube(boat,0,1.05,-.2,.18,1.4,.18,oldWood);
  cube(boat,0,.72,-.5,1.3,.9,1.4,cloth);
  // trees and village props
  for(let i=0;i<55;i++){
    const angle=i*2.399; const r=12+(i%11)*3.2;
    const x=Math.cos(angle)*r+(i%2?25:-25);
    const z=Math.sin(angle)*r-12;
    if(Math.abs(x)<6&&z>-45&&z<28) continue;
    const trunk=new T.Mesh(new T.CylinderGeometry(.12,.22,2.8+i%4*.25,6),oldWood);
    trunk.position.set(x,1.35,z); scene.add(trunk);
    for(let j=0;j<3;j++){
      const crown=new T.Mesh(new T.IcosahedronGeometry(.9+j*.12,0),mat(j%2?0x41563a:0x5d6841));
      crown.position.set(x+(j-1)*.45,3.0+j*.35,z+(j%2)*.22); scene.add(crown);
    }
  }
  // radio mast
  for(let y=.5;y<10;y+=.8) cube(scene,18,y,-12,.08,.08,.08,oldWood);
  for(const y of [3,6,9]) cube(scene,18,y,-12,1.8,.05,.05,oldWood);
  // distinctive evidence objects
  const evidence={};
  const points={
    fita:[-8,1.2,20], grande_mapa:[-12,1.1,-10], relogio:[-18,1.25,5],
    prata:[10,1.1,8], contrato:[10,1.25,7], balao:[-11,1.1,-10],
    campa:[0,1,-38], selo:[-1,1,-24], fio:[15,1.1,-12], frequencia:[15,1.2,-12],
    chave:[0,1,-41], promessa:[-18,1.2,5], verdade:[18,1.2,-12]
  };
  for(const [id,p] of Object.entries(points)){
    const g=new T.Group(); g.position.set(...p);
    const body=new T.Mesh(new T.BoxGeometry(.32,.20,.24),cloth); g.add(body);
    const light=new T.PointLight(0xd4b06a,.0,2); g.add(light); g.userData.id=id;
    scene.add(g); evidence[id]=g;
  }
  // NPC silhouettes: low-poly articulated groups
  const npcDefs=[
    ["Dona Benigna",-17,3.4,0],["Seu Laudelino",-21,25,.2],["Dalva",9,7,-.4],
    ["Nilo",14,-9,.4],["Prefeito Avelino",18,-13,-.8],["Iara",-1,-30,.1]
  ];
  for(let i=0;i<npcDefs.length;i++){
    const [name,x,z,ry]=npcDefs[i];
    const g=new T.Group(); g.position.set(x,0,z); g.rotation.y=ry;
    const skin=mat([0x845b43,0x72503e,0x946b50,0x7f5943,0x9b7559,0x805941][i]);
    const torso=new T.Mesh(new T.CapsuleGeometry(.35,.72,3,6),skin); torso.position.y=1.25; g.add(torso);
    const head=new T.Mesh(new T.IcosahedronGeometry(.28,1),skin); head.scale.set(.86,1.05,.84); head.position.y=2.02; g.add(head);
    const hair=new T.Mesh(new T.SphereGeometry(.29,6,4,0,Math.PI*2,0,Math.PI*.48),mat(0x2d2821)); hair.position.y=2.12; g.add(hair);
    cube(g,-.48,.75,0,.18,.9,.18,skin); cube(g,.48,.75,0,.18,.9,.18,skin);
    cube(g,-.22,.25,0,.30,.55,.30,mat(0x34382f)); cube(g,.22,.25,0,.30,.55,.30,mat(0x34382f));
    scene.add(g); npcs.push({name,root:g,x,z,velocity:0});
  }
  const blocked=(x,z,r=.25)=>{
    if(x<-36||x>38||z<-52||z>34) return true;
    for(const c of colliders){if(Math.abs(x-c.x-c.w/2)<c.w/2+r&&Math.abs(z-c.z-c.d/2)<c.d/2+r)return true}
    return false;
  };
  return {scene,waterMat,colliders,doors,evidence,interactables,npcs,houses,blocked,boat};
}
