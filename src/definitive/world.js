import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function texture(base,kind="wood"){
 const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 x.fillStyle=base;x.fillRect(0,0,64,64);
 let seed=kind.length*443+[...base].reduce((n,v)=>n+v.charCodeAt(0),0);
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<260;i++){x.fillStyle=i%4?"#e8d9ae24":"#1d241b32";x.fillRect(r()*64,r()*64,1+r()*7,1+r()*3)}
 if(kind==="wood")for(let y=7;y<64;y+=9){x.fillStyle="#30261c66";x.fillRect(0,y,64,1);x.fillStyle="#b89a6866";x.fillRect(0,y+2,64,1)}
 if(kind==="roof")for(let y=0;y<64;y+=8){x.fillStyle="#31362f77";x.fillRect(0,y,64,2);for(let xx=(y%16?5:0);xx<64;xx+=12)x.fillStyle="#d2c6a244",x.fillRect(xx,y,1,8)}
 if(kind==="wall")for(let y=0;y<64;y+=16){x.fillStyle="#5f5a4666";x.fillRect(0,y,64,1);for(let xx=(y%32?4:12);xx<64;xx+=24)x.fillStyle="#ede1bc33",x.fillRect(xx,y,20,15)}
 if(kind==="leaf")for(let i=0;i<150;i++){x.fillStyle=i%2?"#18251b44":"#c1be7444";x.fillRect(r()*64,r()*64,2+r()*5,1+r()*3)}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
const mat=(color,map=null)=>new T.MeshLambertMaterial({color,map,flatShading:true});
export function createWorld(){
 const scene=new T.Scene();scene.background=new T.Color(0x87968a);scene.fog=new T.FogExp2(0x87968a,.014);
 const hemi=new T.HemisphereLight(0xdde4c9,0x4f563e,1.45);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffdda7,1.7);sun.position.set(-20,28,18);scene.add(sun);
 const colliders=[],doors=[],clues=[],npcs=[];
 const boxGeo=new T.BoxGeometry(1,1,1),cylGeo=new T.CylinderGeometry(.22,.30,3.2,7);
 function cube(p,x,y,z,w,h,d,m,ry=0){
  const o=new T.Mesh(boxGeo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=ry;p.add(o);return o;
 }
 function group(x,z){const g=new T.Group();g.position.set(x,0,z);scene.add(g);return g}
 // irregular terrain and main path
 const groundTex=texture("#58634a","leaf");groundTex.repeat.set(28,28);
 const ground=new T.Mesh(new T.PlaneGeometry(130,150),mat(0xffffff,groundTex));ground.rotation.x=-Math.PI/2;ground.position.y=-.02;scene.add(ground);
 const mudTex=texture("#7b6c4c","wall");mudTex.repeat.set(3,30);
 const road=new T.Mesh(new T.PlaneGeometry(5.6,108),mat(0xffffff,mudTex));road.rotation.x=-Math.PI/2;road.position.set(.5,.008,-10);scene.add(road);
 for(let i=0;i<42;i++){
  const z=-55+i*2.55,x=Math.sin(i*.31)*.75+Math.cos(i*.17)*.30;
  cube(scene,x-.1,.035,z,1.4,.07,.18,mat(0x4e4431),.10*Math.sin(i));
  cube(scene,x+.45,.025,z+.18,.75,.05,.12,mat(0x6a6047),-.14);
 }
 // river and banks
 const waterUniform={time:{value:0},night:{value:0}};
 const waterMat=new T.ShaderMaterial({uniforms:waterUniform,transparent:false,
 vertexShader:"varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1);}",
 fragmentShader:"uniform float time,night;varying vec3 wp;void main(){float w=sin(wp.z*.22+time*.7)*.04+sin(wp.x*.42-time*.4)*.02;vec3 c=mix(vec3(.18,.30,.30),vec3(.018,.052,.055),night);c+=w;gl_FragColor=vec4(floor(c*26.)/26.,1);}"
 });
 const river=new T.Mesh(new T.PlaneGeometry(38,130),waterMat);river.rotation.x=-Math.PI/2;river.position.set(-32,-.09,-8);scene.add(river);
 const bankTex=texture("#7a6849","leaf");const bankMat=mat(0xffffff,bankTex);
 for(let i=0;i<32;i++){const z=-58+i*4;cube(scene,-13.5+Math.sin(i*.38)*.38,-.09,z,1.8,.25,4.2,bankMat)}
 // detailed stilt house factory
 const wood=mat(0xffffff,texture("#765238","wood")),darkWood=mat(0xffffff,texture("#4a392e","wood"));
 const roof=mat(0xffffff,texture("#565d50","roof")),wall=mat(0xffffff,texture("#ad9b76","wall")),plaster=mat(0xb0a98c);
 function house(name,x,z,w,d,style=0){
  const g=group(x,z);const f=style%3;
  // stilt foundations
  for(const sx of [-w/2+.25,w/2-.25])for(const sz of [-d/2+.25,d/2-.25])cube(g,sx,1.05,sz,.18,2.1,.18,darkWood);
  cube(g,0,2.18,0,w,.18,d,wood);
  cube(g,0,3.25,-d/2-.06,w,2.15,.14,style===1?plaster:wall);
  cube(g,-w/2-.06,3.25,0,.14,2.15,d,style===2?plaster:wall);
  cube(g,w/2+.06,3.25,0,.14,2.15,d,wall);
  cube(g,0,3.25,d/2+.06,w,2.15,.14,wall);
  // roof with real eaves and ridge
  cube(g,0,4.55,0,w+1.25,.16,d+1.25,roof);
  cube(g,0,4.88,0,w*.78,.10,d+.92,roof);
  cube(g,0,5.08,0,.18,.46,d+.55,darkWood);
  // door group
  const door=new T.Group();door.position.set(0,2.20,d/2+.12);g.add(door);cube(door,0,1.02,0,1.05,2.04,.10,darkWood);
  for(let i=0;i<6;i++)cube(door,(i-2.5)*.14,1.02,.07,.035,1.78,.035,wood);
  doors.push({name,root:door,x,z:z+d/2+.2,open:false});
  // facade details and windows
  for(const sx of [-w*.31,w*.31]){
   cube(g,sx,3.45,d/2+.13,.78,.78,.10,darkWood);
   cube(g,sx,3.45,d/2+.20,.58,.58,.025,mat(0x7d8a80));
   for(const oy of [-.42,0,.42])cube(g,sx,3.45+oy,d/2+.24,.78,.025,.04,darkWood);
  }
  // veranda
  cube(g,0,2.22,d/2+.62,w+.30,.16,1.30,wood);
  for(const sx of [-w/2-.05,w/2+.05])cube(g,sx,3.18,d/2+.82,.10,1.92,.10,darkWood);
  cube(g,0,4.05,d/2+.82,w+.30,.10,.10,darkWood);
  // external props, unique by style
  if(style===0)for(let i=0;i<3;i++)cube(g,-w*.30+i*.55,2.55,d/2+.84,.42,.42,.42,mat([0x875d3b,0x5c6b57,0x9b8060][i]));
  if(style===1)for(let i=0;i<5;i++)cube(g,-w*.32+i*.16,3.0,d/2+.90,.12,1.28,.10,darkWood);
  if(style===2)for(let i=0;i<4;i++)cube(g,-w*.36+i*.24,2.55,d/2+.84,.20,.72,.38,mat(i%2?0x6d4b35:0x9c8e70));
  colliders.push({x:x-w/2,z:z-d/2,w,d});
  clues.push({place:name,x,z:z+d/2+.8,used:false});
 }
 house("Hospedagem",-8,16,7,6,0);
 house("Mercado",10,10,8,7,2);
 house("Casa de Nair",-17,3,6.5,5.5,1);
 house("Casa de Juca",-12,-9,6,5,0);
 house("Oficina",15,-11,7,6,2);
 // capela
 const chapel=group(-1,-31);cube(chapel,0,.18,0,9,.36,13,mat(0x85816d));
 cube(chapel,0,3.10,0,8,5.8,11,plaster);
 cube(chapel,0,6.28,0,9.2,.18,12.4,roof);
 cube(chapel,0,7.05,0,.20,.88,11.8,darkWood);
 cube(chapel,0,2.35,-5.58,2.18,4.4,.18,darkWood);
 cube(chapel,-3.15,3.35,-5.62,.10,1.25,.10,darkWood);cube(chapel,3.15,3.35,-5.62,.10,1.25,.10,darkWood);
 for(const sz of [-2.5,0,2.5])cube(chapel,0,1.12,sz,5.5,.20,1.25,wood);
 cube(chapel,0,2.65,-4.65,4.6,.28,.90,darkWood);
 colliders.push({x:-5.5,z:-38,w:9,d:13});
 // dock and boat
 const dock=group(-20,23);
 for(let i=0;i<24;i++)cube(dock,i*.5,.12,0,.46,.16,5.2,wood);
 for(let i=0;i<6;i++)cube(dock,i*3.7,.88,-2.3,.18,1.75,.18,darkWood);
 const boat=group(-26,25);cube(boat,0,.42,0,7,.58,2.2,wood);cube(boat,0,.88,1.0,6.2,.16,.18,darkWood);cube(boat,0,1.16,-.4,.16,1.40,.16,darkWood);cube(boat,0,.62,-.55,1.3,.85,1.3,mat(0x7a6a51));
 // market stall and fishery props
 const market=group(10,2);cube(market,0,.62,0,5.5,.18,1.4,wood);for(let i=0;i<5;i++)cube(market,-2+i,1.0,.10,.75,.70,.58,mat(i%2?0x785c43:0x9b8260));cube(market,0,2.15,0,5.9,.12,1.8,roof);
 // forest with irregular trunks and layered foliage
 for(let i=0;i<70;i++){
  const angle=i*2.399,r=15+(i%13)*2.6;const x=Math.cos(angle)*r+(i%2?28:-24),z=Math.sin(angle)*r-10;
  if(x>-14&&x<18&&z>-36&&z<24)continue;
  const trunk=new T.Mesh(cylGeo,darkWood);trunk.position.set(x,1.50,z);trunk.rotation.z=(r%1-.5)*.035;scene.add(trunk);
  for(let j=0;j<3;j++){
   const crown=new T.Mesh(new T.IcosahedronGeometry(.75+j*.16,0),mat(j%2?0x40543a:0x596448));
   crown.position.set(x+(j-1)*.38,3.12+j*.42,z+(j%2)*.20);crown.scale.set(1.15,.72,.92);scene.add(crown);
  }
 }
 // roots and rocks
 for(let i=0;i<30;i++){const x=-24+((i*11)%44),z=-48+(i*7)%76;const rock=new T.Mesh(new T.IcosahedronGeometry(.20+(i%4)*.09,0),mat(i%3?0x716b58:0x858270));rock.position.set(x,.13,z);rock.scale.y=.55;scene.add(rock)}
 // evidence objects
 const clueDefs={fita:[-8,2.7,17],promessa:[10,1.2,2],gesso:[-1,2.8,-36],costura:[-17,1.5,3],registro:[15,1.2,-11]};
 const clueObjects={};
 for(const [id,p] of Object.entries(clueDefs)){const g=new T.Group();g.position.set(p[0],p[1],p[2]);const m=new T.Mesh(new T.BoxGeometry(.32,.20,.24),mat(0xa5a07f));g.add(m);scene.add(g);clueObjects[id]=g}
 // lights
 const warm=new T.PointLight(0xd6b46f,.0,9,2);warm.position.set(-8,3.9,16);scene.add(warm);
 const npcDefs=[
  ["Dona Nair",-17,3,{skin:0x815846,cloth:0x5d4652,pants:0x353331,hair:0xb7b09b,longHair:true}],
  ["Seu Juca",-12,-8,{skin:0x8b6249,cloth:0x7a8067,pants:0x3b4037,hair:0x46382b}],
  ["Vera",10,9,{skin:0x704f3d,cloth:0x4c5948,pants:0x2f342f,hair:0x181714,longHair:true}],
  ["Padre Estevão",-1,-29,{skin:0x9b785d,cloth:0x252927,pants:0x1f211f,hair:0xc2bca5}],
 ];
 for(const [name,x,z,opt] of npcDefs){const g=createNPC(name,x,z,opt);scene.add(g);npcs.push({name,root:g,x,z,opt})}
 const blocked=(x,z,r=.28)=>{
  if(x<-38||x>35||z<-50||z>34)return true;
  for(const c of colliders){if(Math.abs(x-(c.x+c.w/2))<c.w/2+r&&Math.abs(z-(c.z+c.d/2))<c.d/2+r)return true}
  return false;
 };
 function createNPC(name,x,z,opt){
  // simplified but articulated external model
  const g=new T.Group();g.position.set(x,0,z);
  const skin=mat(opt.skin||0x95664d),cloth=mat(opt.cloth||0x536558),pants=mat(opt.pants||0x343b35),hair=mat(opt.hair||0x211c18),shoe=mat(0x252720);
  limbBox(g,skin,cloth,pants,hair,shoe,opt.longHair);
  g.userData.name=name;return g;
 }
 function limbBox(g,skin,cloth,pants,hair,shoe,longHair){
  cube(g,0,1.38,0,.72,1.02,.44,cloth);
  cube(g,0,2.31,-.01,.56,.76,.50,skin);
  cube(g,0,2.50,.01,.64,.22,.56,hair);
  for(const s of [-1,1]){
   cylinderShape(g,.12,.10,.62,s*.47,1.36,0,cloth);
   cylinderShape(g,.09,.07,.52,s*.47,.74,0,skin);
   cube(g,s*.22,.46,0,.28,.72,.28,pants);
   cube(g,s*.22,.12,.05,.32,.18,.50,shoe);
  }
  if(longHair){cube(g,-.31,2.00,.02,.14,.82,.12,hair);cube(g,.31,2.00,.02,.14,.82,.12,hair)}
 }
 function cylinderShape(p,rt,rb,h,x,y,z,m){
  const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,7),m);o.position.set(x,y,z);p.add(o);return o;
 }
 return {scene,waterUniform,colliders,doors,clueObjects,npcs,blocked,warm,boat,dock};
}
