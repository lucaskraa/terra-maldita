import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {person,matinta} from './characters.js';
let seed=321;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function texture(kind){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const colors={wood:['#85735c','#4e4438','#b4a084'],soil:['#746950','#92816a','#423f2e'],roof:['#797e70','#4e554b','#a1a497'],leaf:['#415c35','#344b2c','#718150']};const a=colors[kind];x.fillStyle=a[0];x.fillRect(0,0,128,128);for(let i=0;i<2800;i++){x.fillStyle=a[i%2+1];x.globalAlpha=.12+rand()*.2;x.fillRect(rand()*128,rand()*128,kind==='wood'?2+rand()*19:2+rand()*5,1+rand()*3);}x.globalAlpha=1;if(kind==='wood'||kind==='roof'){for(let i=0;i<128;i+=16){x.fillStyle=a[1];x.fillRect(0,i,128,1);}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;return t}
const m=(c,map=null)=>new T.MeshStandardMaterial({color:c,map,roughness:1,flatShading:true});
const wood=m(0xffffff,texture('wood')),darkWood=m(0x615042,wood.map),roof=m(0xffffff,texture('roof')),soil=m(0xffffff,texture('soil')),grass=m(0x596744,texture('leaf')),trim=m(0x9c8868),black=m(0x282b24),glass=m(0x9a9374),cloth=m(0x9d7656);
const boxGeo=new T.BoxGeometry(1,1,1),leafGeo=new T.IcosahedronGeometry(1,0);
function box(p,mat,x,y,z,w,h,d,rot=0){const o=new T.Mesh(boxGeo,mat);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.y=rot;p.add(o);return o}
function cylinder(p,mat,x,y,z,rt,rb,h,n=7){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,n),mat);o.position.set(x,y,z);p.add(o);return o}
function ell(p,mat,x,y,z,w,h,d){const o=new T.Mesh(leafGeo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);p.add(o);return o}
export function createWorld(){
 const scene=new T.Scene(),sky=new T.Color(0xadc1c1);scene.background=sky;scene.fog=new T.FogExp2(sky,.021);
 const hemi=new T.HemisphereLight(0xdde9e0,0x575444,1.55);scene.add(hemi);const sun=new T.DirectionalLight(0xffe5c2,2.4);sun.position.set(-20,28,18);scene.add(sun);
 const colliders=[],doors=[],lights=[];const g=new T.Group();scene.add(g);
 const ground=box(g,grass,9,-.2,-8,72,.4,100);ground.material.map.repeat.set(12,12);
 const pathMat=soil.clone();pathMat.map=soil.map.clone();pathMat.map.repeat.set(2,12);pathMat.map.needsUpdate=true;
 box(g,pathMat,0,.015,-4,6,.035,77);box(g,soil,-12,.02,23,23,.04,4);box(g,soil,12,.018,-10,26,.04,3.5);box(g,soil,10,.018,-33,25,.04,3.5);
 const waterMat=new T.MeshStandardMaterial({color:0x586c62,roughness:.5,metalness:.12});const water=box(scene,waterMat,-58,-.39,-8,68,.1,160);
 const waveCanvas=document.createElement('canvas');waveCanvas.width=256;waveCanvas.height=128;const wx=waveCanvas.getContext('2d');wx.fillStyle='#67736a';wx.fillRect(0,0,256,128);for(let i=0;i<520;i++){wx.strokeStyle=i%3?'#7b8b80':'#4e6259';wx.globalAlpha=.2+rand()*.25;const x=rand()*256,y=rand()*128;wx.beginPath();wx.moveTo(x,y);wx.bezierCurveTo(x+8,y-2,x+17,y+3,x+30+rand()*35,y);wx.stroke();}const waveTex=new T.CanvasTexture(waveCanvas);waveTex.colorSpace=T.SRGBColorSpace;waveTex.wrapS=waveTex.wrapT=T.RepeatWrapping;waveTex.repeat.set(12,18);waterMat.map=waveTex;waterMat.needsUpdate=true;
 const bankMat=m(0x726650,texture('soil'));box(g,bankMat,-24.2,-.14,-7,1.6,.32,98);

 const ripples=new T.Group();scene.add(ripples);const rippleMat=new T.MeshBasicMaterial({color:0x99a99a,transparent:true,opacity:.19});
 for(let i=0;i<85;i++)box(ripples,rippleMat,-25-rand()*53,-.329,-80+rand()*150,1+rand()*4,.007,.022);
 function wall(p,x,z,w,d,y=1.47,h=2.7,mat=wood){box(p,mat,x,y,z,w,h,d);colliders.push({x:p.position.x+x,z:p.position.z+z,w,d});}
 function house(x,z,w,d,color,name){
 const h=new T.Group();h.position.set(x,0,z);g.add(h);
 const front=d/2;box(h,darkWood,0,.09,0,w,.18,d);box(h,wood,0,.18,front+.55,w,.22,1.2);
 wall(h,0,-d/2,w,.18);wall(h,-w/2,0,.18,d);wall(h,w/2,0,.18,d);
 const dw=1.15,side=(w-dw)/2;
 wall(h,-(dw+side)/2,front,side,.18,1.47,2.7,m(color,wood.map));wall(h,(dw+side)/2,front,side,.18,1.47,2.7,m(color,wood.map));
 box(h,wood,0,2.65,front,dw,.35,.18);
 for(const side of [-1,1]){box(h,darkWood,side*(w/2-.13),1.47,front+.13,.16,2.65,.18);for(let k=0;k<7;k++)box(h,darkWood,side*(w/2+.02),.37+k*.39,0,.035,.04,d);}
 for(let k=0;k<7;k++){const yy=.32+k*.35;box(h,darkWood,-(dw+side)/2,yy,front+.125,side,.025,.025);box(h,darkWood,(dw+side)/2,yy,front+.125,side,.025,.025);}
 for(let i=0;i<9;i++){const xx=-w/2+i*w/8;box(h,darkWood,xx,.03,front+.52,.09,.36,.09);}

 const door=new T.Group();door.position.set(-dw/2,.16,front+.11);h.add(door);box(door,darkWood,dw/2,1.08,0,dw,2.15,.1);box(door,trim,dw-.12,1.08,.075,.06,.06,.06);
 doors.push({root:door,x,z:z+front,open:false,name});
 const rSlope=Math.atan2(1.0,w/2+.42),rWidth=Math.hypot(w/2+.42,1.0);
 for(const s of [-1,1]){const r=box(h,roof,s*(w/4+.18),3.05,0,rWidth,.14,d+.9);r.rotation.z=-s*rSlope;for(let i=0;i<12;i++){const rib=box(h,darkWood,s*(w/4+.18),3.14,-d/2+i*(d+.6)/11,rWidth,.023,.026);rib.rotation.z=-s*rSlope;}}
 for(let i=0;i<7;i++)box(h,darkWood,-w/2+.5+i*(w-1)/6,.14,front+.97,.075,.24,.075);
 for(const s of [-1,1]){box(h,black,s*w*.28,1.65,front+.115,1.08,.85,.04);box(h,glass,s*w*.28,1.65,front+.14,.88,.65,.025);box(h,darkWood,s*w*.28,1.65,front+.17,.045,.7,.05);box(h,darkWood,s*w*.28,1.65,front+.17,.9,.045,.05);}
 box(h,wood,-w/2+.8,.73,-d/2+.9,1.1,.12,.65);for(const s of [-1,1])box(h,darkWood,-w/2+.8+s*.42,.39,-d/2+.9,.09,.7,.09);
 box(h,darkWood,w/2-.65,.4,-d/2+1,.85,.8,.55);box(h,cloth,w/2-.65,.83,-d/2+1,.8,.09,.5);
 const chairX=-w/2+.9,chairZ=-d/2+1.95;box(h,darkWood,chairX,.48,chairZ,.47,.09,.46);box(h,wood,chairX,.77,chairZ-.21,.43,.54,.08);for(const a of [-1,1])for(const b of [-1,1])box(h,darkWood,chairX+a*.18,.24,chairZ+b*.18,.055,.48,.055);
 const mattress=m(0xb5ad91),blanket=m(0x5e6a5b);box(h,wood,w/2-.7,.27,.25,.95,.4,1.8);box(h,mattress,w/2-.7,.51,.25,.94,.12,1.75);box(h,blanket,w/2-.7,.59,.55,.96,.06,1.13);box(h,mattress,w/2-.7,.6,-.4,.65,.12,.34);
 const pot=m(0x66594b);cylinder(h,pot,-w/2+.8,.88,-d/2+.9,.1,.08,.21,12);

 const lamp=new T.PointLight(0xffba72,0,9,2);lamp.position.set(0,2.35,front-.4);h.add(lamp);lights.push(lamp);
 const sign=document.createElement('canvas');sign.width=256;sign.height=64;const ctx=sign.getContext('2d');ctx.fillStyle='#39362c';ctx.fillRect(0,0,256,64);ctx.fillStyle='#d1c6a5';ctx.font='bold 24px Georgia';ctx.textAlign='center';ctx.fillText(name,128,41);const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace;const sg=new T.Mesh(new T.PlaneGeometry(1.9,.48),new T.MeshBasicMaterial({map:tex}));sg.position.set(0,2.87,front+.23);h.add(sg);
 }
 house(-11,14,6,5,0xaba38a,'HOSPEDAGEM');house(10,13,6,5,0x9d846a,'DONA LÚCIA');house(-10,-5,7,6,0xa18d69,'MERCEARIA');house(11,-8,6,5,0x8e9b85,'PESCADOR');house(-12,-24,6,5,0x928473,'CASA FECHADA');house(12,-27,6,5,0xb0a18a,'DONA AMÉLIA');
 house(0,-39,5,6,0xb6aa92,'CAPELA');box(g,wood,0,4.0,-36,.13,1.1,.13);box(g,wood,0,4.27,-36,.72,.13,.13);
 // Dock, posts and boats
 box(g,darkWood,-22,.05,23,8,.28,3.2);
 for(let i=0;i<21;i++)box(g,wood,-26+i*.4,.23,23,.34,.12,3.2);
 for(let i=0;i<5;i++)for(const s of [-1,1])cylinder(g,darkWood,-26+i*1.8,.42,23+s*1.52,.09,.11,1.6);
 const boat=new T.Group();scene.add(boat);
 const hull=new T.Shape();hull.moveTo(0,2.8);hull.quadraticCurveTo(-.85,1.4,-.75,-1.8);hull.lineTo(-.5,-2.4);hull.lineTo(.5,-2.4);hull.lineTo(.75,-1.8);hull.quadraticCurveTo(.85,1.4,0,2.8);
 const hullGeo=new T.ExtrudeGeometry(hull,{depth:.15,bevelEnabled:false});const hb=new T.Mesh(hullGeo,darkWood);hb.rotation.x=-Math.PI/2;boat.add(hb);
 for(const s of [-1,1]){box(boat,wood,s*.67,.28,-.1,.12,.5,4);const b=box(boat,wood,s*.38,.28,-2.03,.12,.5,1.2);b.rotation.y=s*.65;const f=box(boat,wood,s*.37,.28,1.96,.12,.5,1.3);f.rotation.y=-s*.6;}
 box(boat,wood,0,.34,-.4,1.37,.13,.55);box(boat,wood,0,.34,-1.65,1.3,.13,.45);box(boat,black,0,.41,2,.45,.5,.45);
 // Instanced vegetation along edges with a separate mesh per geometry.
 const trunkMat=m(0x574d38),leafMat=m(0x425934);const trunkGeo=new T.CylinderGeometry(.09,.18,1,6);
 const trunks=new T.InstancedMesh(trunkGeo,trunkMat,230),crowns=new T.InstancedMesh(leafGeo,leafMat,690);
 const dummy=new T.Object3D(),color=new T.Color();let k=0;
 for(let i=0;i<230;i++){let x,z;if(i<80){x=22+rand()*20;z=-53+rand()*91;}else if(i<150){x=-23+rand()*4;z=-54+rand()*69;}else{x=-20+rand()*60;z=i<195?-53+rand()*6:33+rand()*10;}const h=3+rand()*6;dummy.position.set(x,h/2,z);dummy.scale.set(1+rand(),h,1+rand());dummy.rotation.set(0,rand()*6,0);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
 for(let j=0;j<3;j++){dummy.position.set(x+(rand()-.5)*2,h-.4+j*.55,z+(rand()-.5)*2);dummy.scale.set(1.2+rand()*1.5,.9+rand()*1.2,1.4+rand());dummy.rotation.set(0,rand()*6,0);dummy.updateMatrix();crowns.setMatrixAt(k,dummy.matrix);color.setHSL(.25+rand()*.05,.24+rand()*.18,.27+rand()*.15);crowns.setColorAt(k++,color);}}
 scene.add(trunks,crowns);
 const bushes=new T.InstancedMesh(leafGeo,m(0x526440),160);for(let i=0;i<160;i++){let x=(rand()>.5?1:-1)*(16+rand()*5),z=-48+rand()*80;dummy.position.set(x,.3,z);dummy.scale.set(.3+rand()*.8,.3+rand()*.5,.4+rand()*.8);dummy.rotation.set(0,rand()*6,0);dummy.updateMatrix();bushes.setMatrixAt(i,dummy.matrix);}scene.add(bushes);
 for(let i=0;i<12;i++){let x=(i%2?-1:1)*4.4,z=25-i*5.4;box(g,darkWood,x,.8,z,.11,1.6,.11);box(g,wood,x,.65,z-1.4,.07,.12,2.5);}
 const palmLeaf=m(0x49603d);const palmMat=m(0x6d654a);for(const [px,pz] of [[-17,12],[-16,-13],[18,15],[18,-18],[-18,-34],[17,-39]]){cylinder(g,palmMat,px,3.2,pz,.105,.19,6.4,9);for(let j=0;j<9;j++){const a=j*Math.PI*2/9;const leaf=ell(g,palmLeaf,px+Math.sin(a)*1.1,6.25,pz+Math.cos(a)*1.1,.28,.09,1.65);leaf.rotation.y=a;leaf.rotation.x=.24;}}
 const barrel=m(0x6c6658);for(const [x,z] of [[-16,18],[-7,-1],[7,16],[15,-4],[-8,-20]]){cylinder(g,barrel,x,.45,z,.32,.34,.9,12);for(const y of [.2,.65])cylinder(g,black,x,y,z,.348,.348,.065,12);}
 for(const [x,z] of [[-15,18],[14,17],[-14,-.5]]){box(g,darkWood,x,1.2,z,.08,2.4,.08);box(g,darkWood,x+3,1.2,z,.08,2.4,.08);box(g,black,x+1.5,2.16,z,3.1,.02,.02);for(let j=0;j<3;j++)box(g,m([0xa99a76,0x7c9187,0xa46f57][j]),x+.55+j*.85,1.78,z,.63,.75,.025,.05*j);}
 const npcData=[
 ['Dona Lúcia',6,16,{gender:'f',cloth:0x997f5c,skin:0x966c50},'Pode ficar na hospedagem. À noite, mantenha a janela fechada. Se escutar um assobio, não responda por brincadeira.'],
 ['Seu Antônio',7,-3,{old:true,cloth:0x7b8772,hair:0x99958c},'Vi uma ave no telhado. Quando olhei de novo, tinha uma mulher no chão. Não sei explicar.'],
 ['Dona Celina',-7,-.3,{gender:'f',cloth:0x76664e},'Quando ela assobia, alguns prometem uma oferenda para a manhã seguinte. Se prometer, cumpra.'],
 ['Marcos',1.8,8,{cloth:0x8e7654,skin:0x936c4c},'É só um pássaro, cara. Mas ontem o rádio desligou sozinho. Ninguém quer conversar sobre isso.'],
 ['Seu Raimundo',-15.5,23,{old:true,cloth:0x617b76,hair:0x5c5749},'Ouvir falar é uma coisa. Ouvir ela é outra. Volto amanhã cedo.'],
 ['Dona Amélia',8,-22,{old:true,gender:'f',cloth:0x403c34,hair:0xa39f96},'Não prometa aquilo que não pode entregar. Agora vá, antes de escurecer.']
 ];const npcs=npcData.map(([name,x,z,opts,line])=>{const p=person(opts);p.root.position.set(x,0,z);scene.add(p.root);const cv=document.createElement('canvas');cv.width=384;cv.height=80;const cx=cv.getContext('2d');cx.fillStyle='rgba(17,24,20,.82)';cx.fillRect(5,8,374,64);cx.fillStyle='#e8e1cd';cx.font='bold 27px Arial';cx.textAlign='center';cx.fillText(name,192,49);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const marker=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:true}));marker.position.y=2.12;marker.scale.set(2,.42,1);p.root.add(marker);return {...p,name,line,x,z,marker};});
 const pilot=person({old:true,cloth:0x617b76,hair:0x5c5749});pilot.root.position.set(0,.16,1.45);pilot.root.rotation.y=Math.PI;boat.add(pilot.root);
 const entity=matinta();scene.add(entity.root);entity.root.visible=false;
 function lighting(n){scene.background.set(n?0x121e25:0xadc1c1);scene.fog.color.copy(scene.background);scene.fog.density=n?.042:.021;hemi.intensity=n?.48:1.55;hemi.color.set(n?0x849db4:0xdde7c9);sun.intensity=n?.25:2.4;sun.color.set(n?0x8296bd:0xffe3ba);lights.forEach(l=>l.intensity=n?8:0);npcs.forEach(p=>p.root.visible=!n);}
 function blocked(x,z,r=.29){if(x< -24||x>25||z< -46||z>34)return true;return colliders.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)||doors.some(d=>!d.open&&Math.abs(x-d.x)<.58+r&&Math.abs(z-d.z)<.16+r);}
 function animate(t){waveTex.offset.x=t*.007;waveTex.offset.y=t*.004;ripples.position.z=Math.sin(t*.4)*.35;waterMat.roughness=.5+Math.sin(t*.4)*.04;npcs.forEach((p,i)=>p.animate(t+i));doors.forEach(d=>{d.root.rotation.y+=( (d.open?-Math.PI*.52:0)-d.root.rotation.y)*.13;});pilot.animate(t);}
 // Agrupa caixas estáticas por material: mantém portas e luzes móveis separadas.
 scene.updateMatrixWorld(true);
 const staticBatches=new Map(), movable=new Set(doors.map(d=>d.root));
 g.traverse(o=>{
   if(!o.isMesh||o.geometry!==boxGeo||Array.isArray(o.material))return;
   for(let p=o.parent;p&&p!==g;p=p.parent){if(movable.has(p))return;}
   const id=o.material.uuid;
   if(!staticBatches.has(id))staticBatches.set(id,[]);
   staticBatches.get(id).push(o);
 });
 let merged=0;
 for(const list of staticBatches.values()){
   if(list.length<4)continue;
   const inst=new T.InstancedMesh(boxGeo,list[0].material,list.length);
   for(let i=0;i<list.length;i++){inst.setMatrixAt(i,list[i].matrixWorld);list[i].removeFromParent();}
   inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();scene.add(inst);merged+=list.length;
 }
 console.info('Terra Maldita: caixas estáticas agrupadas:',merged);
 return {scene,boat,pilot,npcs,entity,doors,lighting,blocked,animate};
}