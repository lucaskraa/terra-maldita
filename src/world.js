import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {person,matinta} from './characters.js?v=130';
let seed=321;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
function texture(kind){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const colors={wood:['#85735c','#4e4438','#b4a084'],soil:['#746950','#92816a','#423f2e'],roof:['#797e70','#4e554b','#a1a497'],leaf:['#415c35','#344b2c','#718150']};const a=colors[kind];x.fillStyle=a[0];x.fillRect(0,0,128,128);for(let i=0;i<2800;i++){x.fillStyle=a[i%2+1];x.globalAlpha=.12+rand()*.2;x.fillRect(rand()*128,rand()*128,kind==='wood'?2+rand()*19:2+rand()*5,1+rand()*3);}x.globalAlpha=1;if(kind==='wood'||kind==='roof'){for(let i=0;i<128;i+=16){x.fillStyle=a[1];x.fillRect(0,i,128,1);}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;return t}
function organicTexture(kind){
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const bark=kind==='bark';x.fillStyle=bark?'#71604a':'#77725a';x.fillRect(0,0,128,128);
 for(let i=0;i<420;i++){const px=rand()*128,py=rand()*128;x.globalAlpha=.09+rand()*.24;x.fillStyle=bark?(i%2?'#302d24':'#baa282'):(i%2?'#463d2d':'#aba386');x.fillRect(px,py,bark?1+rand()*4:2+rand()*8,bark?8+rand()*44:1+rand()*5);}
 x.globalAlpha=.3;x.strokeStyle=bark?'#3c342a':'#514d38';x.lineWidth=1;for(let i=0;i<28;i++){const px=rand()*128,py=rand()*128;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rand()-.5)*7,py+(bark?20+rand()*25:3+rand()*6));x.stroke();}
 x.globalAlpha=1;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.NearestFilter;return t;
}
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
 const ground=box(g,grass,9,-.2,-21,72,.4,188);ground.material.map.repeat.set(16,32);
 const pathMat=soil.clone();pathMat.map=organicTexture('dirt');pathMat.map.repeat.set(1,1);pathMat.map.needsUpdate=true;
 // Organic paths connect all gameplay destinations, while keeping collision routes clear.
 const pv=[],pu=[];const rows=[];for(let i=0;i<=78;i++){const z=34-i,center=Math.sin(z*.105)*.85+Math.sin(z*.23)*.25,width=2.05+.35*Math.sin(z*.25)+.18*Math.sin(z*.83);rows.push([[center-width,.021,z],[center+width,.021,z]]);}
 for(let i=0;i<rows.length-1;i++)for(const p of [rows[i][0],rows[i][1],rows[i+1][1],rows[i][0],rows[i+1][1],rows[i+1][0]]){pv.push(...p);pu.push(p[0]*.18,p[2]*.18);}
 const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pv,3));pg.setAttribute('uv',new T.Float32BufferAttribute(pu,2));pg.computeVertexNormals();const pm=pathMat.clone();pm.side=T.DoubleSide;scene.add(new T.Mesh(pg,pm));
 box(g,soil,-12,.02,23,23,.04,3.1);for(const [x,z,w,d] of [[-6,18,12,2.4],[6,17,12,2.1],[-6,-1,12,2.2],[6,-3,12,2.4],[-6,-20,12,2.1],[6,-22,12,2.4],[0,-34,5,3]])box(g,pathMat,x,.016,z,w,.025,d);
 // Água em uma única malha. Reflexo do céu e ondas analíticas, sem renderizar outra câmera.
 const waterUniforms={uTime:{value:0},uNight:{value:0},uFog:{value:new T.Color(0x91a8a8)},uDensity:{value:.013},uBoat:{value:new T.Vector2(-37,-64)},uHeading:{value:0},uMoving:{value:0}};
 const waterMat=new T.ShaderMaterial({uniforms:waterUniforms,vertexShader:`
 varying vec3 vWorld;
 void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`
 uniform float uTime,uNight,uDensity,uHeading,uMoving;uniform vec2 uBoat;uniform vec3 uFog;varying vec3 vWorld;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float wave(vec2 p){return sin(dot(p,vec2(.81,1.25))+uTime*.95)*.40+sin(dot(p,vec2(-1.8,.45))+uTime*.72)*.26+sin(dot(p,vec2(3.2,2.5))-uTime*1.55)*.15+noise(p*.34+vec2(uTime*.04,0.))*.21;}
 void main(){vec2 p=vWorld.xz;float d=length(cameraPosition-vWorld),a=wave(p),dx=(wave(p+vec2(.08,0.))-a)/.08,dz=(wave(p+vec2(0.,.08))-a)/.08;
 vec3 N=normalize(vec3(-dx*.065,1.,-dz*.065)),V=normalize(cameraPosition-vWorld),R=reflect(-V,N);
 float fresnel=.035+.46*pow(1.-max(dot(N,V),0.),4.);
 vec3 base=mix(vec3(.105,.077,.040),vec3(.009,.018,.018),uNight);
 float clouds=noise(R.xz*4.5+vec2(.2,uTime*.006));
 vec3 sky=mix(vec3(.16,.21,.18),vec3(.26,.29,.23),smoothstep(.35,.8,clouds));sky=mix(sky,vec3(.022,.038,.052),uNight);
 // Dark forest reflections near each riverbank, distorted by the surface.
 float bank=exp(-max(0.,-p.x-28.)*.075)+exp(-max(0.,p.x+103.)*.075);
 float trees=noise(vec2(p.y*.20+R.z*6.,R.y*9.))+noise(vec2(p.y*.52+R.z*7.,.3))*.35;
 sky=mix(sky,mix(vec3(.038,.065,.033),vec3(.006,.013,.012),uNight),clamp(bank*.68*trees,0.,.82));
 vec3 sunDir=normalize(vec3(-.65,.46,.58));float glint=pow(max(0.,dot(R,sunDir)),76.)*(1.-uNight)*.048;
 float sediment=noise(p*.19+vec2(0.,uTime*.025));
 float fine=sin(p.y*19.+p.x*4.+uTime*1.8+noise(p*1.7)*3.);vec3 c=mix(base*(.88+sediment*.20),sky,fresnel)+a*.004+fine*.0025+glint*vec3(1.,.84,.62);
 // Kelvin-like wake and aerated water, fading downstream, no extra reflection pass.
 vec2 delta=p-uBoat;float sn=sin(uHeading),cs=cos(uHeading);vec2 local=vec2(cs*delta.x-sn*delta.y,sn*delta.x+cs*delta.y);float back=-local.y-1.7;
 float hullWidth=local.y>1.35?max(0.,.72*(2.62-local.y)/1.27):local.y<-2.18?max(0.,.68-(abs(local.y)-2.18)*.8):.82;if(abs(local.x)<hullWidth*.72&&local.y>-2.5&&local.y<2.62)discard;float fade=smoothstep(0.,1.,back)*(1.-smoothstep(5.,17.,back))*uMoving;
 float wing=exp(-abs(abs(local.x)-(.65+back*.29))*5.);
 float turbulence=noise(local*vec2(5.,3.)+vec2(0.,-uTime*2.6));
 float foam=fade*(wing*smoothstep(.38,.72,turbulence)*.50+exp(-local.x*local.x*1.6)*smoothstep(.53,.80,turbulence)*.35);
 float shore=exp(-abs(p.x-(-28.+sin(p.y*.17)*1.1))*.9)*smoothstep(.60,.80,noise(p*2.+uTime*.1))*.10;
 c=mix(c,vec3(.35,.35,.27)*(1.-uNight*.7),clamp(foam+shore,0.,.50));c=floor(c*30.+.5)/30.;
 float fog=1.-exp(-uDensity*uDensity*d*d);c=mix(c,uFog,fog);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const water=new T.Mesh(new T.PlaneGeometry(100,230),waterMat);water.rotation.x=-Math.PI/2;water.position.set(-65,-.33,-20);scene.add(water);
 const skyU={uNight:{value:0},uHorizon:{value:new T.Color(0x91a8a8)}};
 const skyDome=new T.Mesh(new T.SphereGeometry(180,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:`varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 vDir;uniform float uNight;uniform vec3 uHorizon;
 void main(){vec3 d=normalize(vDir);float h=max(0.,d.y);vec3 top=mix(vec3(.13,.25,.34),vec3(.008,.015,.029),uNight);vec3 c=mix(uHorizon,top,pow(h,.55));float cloud=sin(d.x*16.+d.z*7.)*sin(d.z*13.-d.y*8.)*.5+.5;c+=vec3(.13,.12,.10)*smoothstep(.64,.96,cloud)*h*(1.-uNight);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` }));skyDome.renderOrder=-100;scene.add(skyDome);
 const bankMat=m(0x726650,texture('soil'));box(g,bankMat,-24.2,-.14,-21,1.6,.32,188);

 // Margem de terra irregular, com faixa de lama que desaparece sob a água.
 const shoreV=[],shoreUV=[];for(let i=0;i<182;i++){const z=-113+i*1.1,z2=z+1.1,edge=q=>-27.5+Math.sin(q*.17)*1.1+Math.sin(q*.49)*.45;const x=edge(z),xx=edge(z2);const vs=[[-25.9,.022,z],[x-1.25,-.35,z],[-25.9,.022,z2],[-25.9,.022,z2],[x-1.25,-.35,z],[xx-1.25,-.35,z2]];for(const p of vs){shoreV.push(...p);shoreUV.push(p[0]*.25,p[2]*.25);}}
 const bankGeo=new T.BufferGeometry();bankGeo.setAttribute('position',new T.Float32BufferAttribute(shoreV,3));bankGeo.setAttribute('uv',new T.Float32BufferAttribute(shoreUV,2));bankGeo.computeVertexNormals();const bankSurface=m(0x857657,soil.map);bankSurface.side=T.DoubleSide;scene.add(new T.Mesh(bankGeo,bankSurface));
 const ripples=new T.Group();scene.add(ripples);const rippleMat=new T.MeshBasicMaterial({color:0xb8b8a0,transparent:true,opacity:.16});
 for(let i=0;i<42;i++)box(ripples,rippleMat,-25-rand()*53,-.319,-100+rand()*185,1+rand()*4,.007,.022);
 function wall(p,x,z,w,d,y=1.47,h=2.7,mat=wood){box(p,mat,x,y,z,w,h,d);colliders.push({x:p.position.x+x,z:p.position.z+z,w,d});}
 const profiles={HOSPEDAGEM:{type:'gable',rise:.76,wall:0xb1a48a,roof:0x755e4f,trim:0x687a76},'DONA LÚCIA':{type:'hip',rise:.92,wall:0xa77b58,roof:0x624a3c,trim:0xb9a88a},MERCEARIA:{type:'shed',rise:.65,wall:0xb9ad89,roof:0x687a70,trim:0x536b64},PESCADOR:{type:'gable',rise:1.22,wall:0x6a827b,roof:0x52615e,trim:0xb5a07a},'CASA DE ELIAS':{type:'offset',rise:.93,wall:0x776956,roof:0x514a40,trim:0x584c3d},'DONA AMÉLIA':{type:'hip',rise:1.18,wall:0xa89b87,roof:0x665348,trim:0x705b55}};
 const landmarks=[];
 function buildingTexture(name,kind){const cv=document.createElement('canvas');cv.width=cv.height=128;const cx=cv.getContext('2d');let n=[...name+kind].reduce((a,c)=>a+c.charCodeAt(0)*17,13);const rnd=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};cx.fillStyle=kind==='plaster'?'#d3cbb4':kind==='tile'?'#af9c87':kind==='metal'?'#aeb5ac':'#c7b99a';cx.fillRect(0,0,128,128);if(kind==='plaster'){for(let k=0;k<44;k++){let x=rnd()*128,y=rnd()*128;cx.fillStyle=k%2?'#6b765145':'#eee4cc55';cx.fillRect(x,y,3+rnd()*22,2+rnd()*13);}for(let k=0;k<12;k++){let x=rnd()*128,y=rnd()*128;cx.strokeStyle='#82745d77';cx.beginPath();cx.moveTo(x,y);cx.lineTo(x-3,y+9);cx.lineTo(x+2,y+19);cx.stroke();}}else if(kind==='tile'){for(let y=0;y<128;y+=16){cx.fillStyle='#473c3677';cx.fillRect(0,y,128,2);for(let x=(y%32?8:0);x<128;x+=16){cx.fillStyle='#58483b88';cx.fillRect(x,y,1,16);cx.fillStyle='#e2c8a044';cx.fillRect(x+2,y+3,2,11);}}}else if(kind==='metal'){for(let x=0;x<128;x+=8){cx.fillStyle='#444b4a77';cx.fillRect(x,0,2,128);cx.fillStyle='#e7e1cb66';cx.fillRect(x+2,0,2,128);}for(let k=0;k<20;k++){cx.fillStyle='#8b593a66';cx.fillRect(rnd()*128,rnd()*128,3+rnd()*9,8+rnd()*18);}}else{for(let y=0;y<128;y+=16){cx.fillStyle='#5d4d386f';cx.fillRect(0,y,128,2);cx.fillStyle='#e6d2a955';cx.fillRect(0,y+2,128,1);}for(let k=0;k<60;k++){cx.fillStyle='#5d4b3644';cx.fillRect(rnd()*128,rnd()*128,4+rnd()*23,1);}}const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;return t;}
 function house(x,z,w,d,color,name){
 const cfg=profiles[name],faceMat=m(cfg.wall,buildingTexture(name,['DONA LÚCIA','DONA AMÉLIA','MERCEARIA'].includes(name)?'plaster':'boards')),roofMat=m(cfg.roof,buildingTexture(name,['PESCADOR','MERCEARIA'].includes(name)?'metal':'tile')),accent=m(cfg.trim),beam=m(0x544a3b,wood.map);
 const h=new T.Group();h.name=name;h.position.set(x,0,z);g.add(h);landmarks.push({name,x,z,type:cfg.type});
 const front=d/2;box(h,darkWood,0,.09,0,w,.18,d);box(h,wood,0,.18,front+.55,w,.22,1.2);
 wall(h,0,-d/2,w,.18,1.47,2.7,faceMat);wall(h,-w/2,0,.18,d,1.47,2.7,faceMat);wall(h,w/2,0,.18,d,1.47,2.7,faceMat);
 const dw=1.15,side=(w-dw)/2;
 const facade=faceMat;
 for(const sign of [-1,1]){const center=sign*(dw+side)/2;if(name==='HOSPEDAGEM'){
 // A genuine window aperture: the resting camera sees the same exterior world.
 const wx=sign*w*.28,left=center-side/2,right=center+side/2,lo=wx-.54,hi=wx+.54;
 for(const [a,b] of [[left,lo],[hi,right]])if(b-a>.01)wall(h,(a+b)/2,front,b-a,.18,1.47,2.7,facade);
 box(h,facade,wx,.70,front,1.08,1.16,.18);box(h,facade,wx,2.40,front,1.08,.84,.18);
 colliders.push({x:x+wx,z:z+front,w:1.08,d:.18});
 }else wall(h,center,front,side,.18,1.47,2.7,facade);}
 box(h,wood,0,2.65,front,dw,.35,.18);
 for(const side of [-1,1]){box(h,darkWood,side*(w/2-.13),1.47,front+.13,.16,2.65,.18);for(let k=0;k<7;k++)box(h,darkWood,side*(w/2+.02),.37+k*.39,0,.035,.04,d);}
 for(let k=0;k<7;k++){const yy=.32+k*.35;if(name==='HOSPEDAGEM'&&yy>1.23&&yy<2.08)continue;box(h,darkWood,-(dw+side)/2,yy,front+.125,side,.025,.025);box(h,darkWood,(dw+side)/2,yy,front+.125,side,.025,.025);}
 for(let i=0;i<9;i++){const xx=-w/2+i*w/8;box(h,darkWood,xx,.03,front+.52,.09,.36,.09);}

 const door=new T.Group();door.position.set(-dw/2,.16,front+.11);h.add(door);box(door,darkWood,dw/2,1.08,0,dw,2.15,.1);box(door,trim,dw-.12,1.08,.075,.06,.06,.06);
 doors.push({root:door,x,z:z+front,open:false,name});
 // Closed roof volumes, four silhouettes and unique facades.
 const eave=2.86,ww=w/2+.36,dd=d/2+.38,peak=eave+cfg.rise;
 function poly(mat,pts){const p=[],uv=[];for(let j=1;j<pts.length-1;j++)for(const v of [pts[0],pts[j],pts[j+1]]){p.push(...v);uv.push(v[0]*.21+v[1]*.07,v[2]*.25+v[1]*.1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();const mm=mat.clone();mm.side=T.DoubleSide;h.add(new T.Mesh(geo,mm));}
 const A=[-ww,eave,-dd],B=[ww,eave,-dd],C=[ww,eave,dd],D=[-ww,eave,dd];
 if(cfg.type==='hip'){const ridge=Math.max(.32,dd-ww*.68),P=[0,peak,-ridge],Q=[0,peak,ridge];poly(roofMat,[A,D,Q,P]);poly(roofMat,[B,P,Q,C]);poly(roofMat,[A,P,B]);poly(roofMat,[D,C,Q]);}
 else if(cfg.type==='shed'){const P=[-ww,peak,-dd],Q=[-ww,peak,dd];poly(roofMat,[P,Q,C,B]);poly(faceMat,[A,D,Q,P]);poly(faceMat,[A,P,B]);poly(faceMat,[D,C,Q]);}
 else{const offset=cfg.type==='offset'?-.61:0,P=[offset,peak,-dd],Q=[offset,peak,dd];poly(roofMat,[A,D,Q,P]);poly(roofMat,[B,P,Q,C]);poly(faceMat,[[-w/2,eave,-d/2],[w/2,eave,-d/2],[offset,peak,-d/2]]);poly(faceMat,[[-w/2,eave,d/2],[offset,peak,d/2],[w/2,eave,d/2]]);box(h,beam,offset,peak+.015,0,.10,.08,dd*2);}
 for(const side of [-1,1]){box(h,accent,side*ww,eave-.055,0,.10,.14,dd*2);box(h,accent,0,.24,side*(d/2+.10),w,.10,.06);}
 if(name==='HOSPEDAGEM'){
  for(const side of [-1,1]){box(h,accent,side*(w/2-.28),1.38,front+1.03,.14,2.54,.14);box(h,accent,side*1.48,.77,front+1.04,1.64,.11,.10);for(let j=0;j<5;j++)box(h,beam,side*(.78+j*.36),.55,front+1.04,.07,.46,.08);colliders.push({x:x+side*(w/2-.28),z:z+front+1.03,w:.14,d:.14,low:true});}
  const aw=box(h,roofMat,0,2.70,front+.70,w+.26,.11,1.55);aw.rotation.x=.16;box(h,accent,0,2.52,front+1.38,w+.18,.16,.10);
 }else if(name==='MERCEARIA'){
  const aw=box(h,accent,0,2.59,front+.83,w+.30,.13,1.80);aw.rotation.x=.12;
  for(let j=0;j<9;j++)box(h,j%2?accent:trim,-w/2+j*w/8,2.45,front+1.68,w/9,.22,.08);
  for(const side of [-1,1]){box(h,beam,side*(w/2-.22),1.31,front+1.51,.12,2.62,.12);colliders.push({x:x+side*(w/2-.22),z:z+front+1.51,w:.12,d:.12,low:true});}
  box(h,beam,-2,.90,front+.18,1.65,.13,.65);box(h,trim,-2,.52,front+.14,1.45,.72,.38);
  for(let k=0;k<3;k++){box(h,wood,1.65+(k%2)*.58,.31+Math.floor(k/2)*.50,front+.52,.48,.50,.48);colliders.push({x:x+1.65+(k%2)*.58,z:z+front+.52,w:.48,d:.48,low:true});}
 }else if(name==='DONA LÚCIA'){
  for(const side of [-1,1]){const xx=side*1.7;box(h,accent,xx,1.02,front+.25,1.28,.15,.26);for(let k=0;k<3;k++){cylinder(h,m(0x936b48),xx-.4+k*.4,1.17,front+.30,.14,.09,.23,6);ell(h,m(0x526c45),xx-.4+k*.4,1.36,front+.30,.23,.26,.23);}}box(h,accent,0,2.78,front+.22,w,.12,.10);
 }else if(name==='PESCADOR'){
  for(let k=0;k<6;k++)box(h,beam,-w/2+.38+k*.98,.16,front+.90,.13,.33,.13);
  for(const side of [-1,1]){const aw=box(h,roofMat,side*(w/2+.47),2.57,0,1.1,.10,d*.86);aw.rotation.z=-side*.23;}
  for(let k=0;k<4;k++){const o=box(h,trim,-2.2+k*.22,1.08,front+.28,.07,1.76,.09);o.rotation.z=.23;}
 }else if(name==='CASA DE ELIAS'){
  for(let j=0;j<3;j++){const o=box(h,beam,1.7,1.42+j*.24,front+.20,1.25,.13,.08);o.rotation.z=.07*(j-1);}
  const damaged=box(h,beam,ww-.18,peak-.52,-.45,.25,.09,1.35);damaged.rotation.z=-.32;
  box(h,beam,-2.2,.32,front+.50,.74,.64,.48);colliders.push({x:x-2.2,z:z+front+.50,w:.74,d:.48,low:true});
 }else{
  for(const side of [-1,1]){box(h,accent,side*1.8,1.65,front+.23,1.3,1.12,.13);box(h,beam,side*1.8,1.65,front+.31,.75,.79,.035);for(let k=0;k<5;k++)box(h,accent,side*1.8,1.34+k*.14,front+.34,.70,.035,.04);}
  box(h,beam,0,2.79,front+.25,1.6,.19,.16);cylinder(h,trim,2.45,.26,front+.72,.23,.17,.51,7);colliders.push({x:x+2.45,z:z+front+.72,w:.46,d:.46,low:true});
 }
 for(let i=0;i<7;i++)box(h,darkWood,-w/2+.5+i*(w-1)/6,.14,front+.97,.075,.24,.075);
 for(const s of [-1,1]){if(name!=='HOSPEDAGEM'){box(h,accent,s*w*.28,1.65,front+.13,1.18,.99,.12);box(h,black,s*w*.28,1.65,front+.20,1.03,.82,.04);box(h,glass,s*w*.28,1.65,front+.225,.82,.64,.025);}else{for(const d of [-1,1])box(h,darkWood,s*w*.28+d*.52,1.65,front+.04,.055,.86,.15);for(const d of [-1,1])box(h,darkWood,s*w*.28,1.65+d*.42,front+.04,1.08,.055,.15);}box(h,darkWood,s*w*.28,1.65,front+.17,.045,.7,.05);box(h,darkWood,s*w*.28,1.65,front+.17,.9,.045,.05);}
 box(h,wood,-w/2+.8,.73,-d/2+.9,1.1,.12,.65);for(const s of [-1,1])box(h,darkWood,-w/2+.8+s*.42,.39,-d/2+.9,.09,.7,.09);
 box(h,darkWood,w/2-.65,.4,-d/2+1,.85,.8,.55);box(h,cloth,w/2-.65,.83,-d/2+1,.8,.09,.5);
 const chairX=-w/2+.9,chairZ=-d/2+1.95;box(h,darkWood,chairX,.48,chairZ,.47,.09,.46);box(h,wood,chairX,.77,chairZ-.21,.43,.54,.08);for(const a of [-1,1])for(const b of [-1,1])box(h,darkWood,chairX+a*.18,.24,chairZ+b*.18,.055,.48,.055);
 if(name==='HOSPEDAGEM'||name==='CASA DE ELIAS'||name==='DONA AMÉLIA'){const mattress=m(0xb5ad91),blanket=m(name==='DONA AMÉLIA'?0x765f58:0x5e6a5b);box(h,wood,w/2-.7,.27,.25,.95,.4,1.8);box(h,mattress,w/2-.7,.51,.25,.94,.12,1.75);box(h,blanket,w/2-.7,.59,.55,.96,.06,1.13);box(h,mattress,w/2-.7,.6,-.4,.65,.12,.34);}else if(name==='MERCEARIA'){for(let j=0;j<3;j++){box(h,beam,w/2-.35,.45+j*.58,-.45,.62,.09,2.5);for(let k=0;k<5;k++)box(h,k%2?trim:accent,w/2-.35,.61+j*.58,-1.4+k*.44,.32,.23,.26);}}else{box(h,beam,w/2-.65,.45,.25,.83,.08,1.6);for(let k=0;k<3;k++)cylinder(h,trim,w/2-.65,.60,-.25+k*.42,.11,.09,.24,7);}
 const pot=m(0x66594b);cylinder(h,pot,-w/2+.8,.88,-d/2+.9,.1,.08,.21,12);

 const lamp=new T.PointLight(0xffba72,0,9,2);lamp.position.set(0,2.35,front-.4);h.add(lamp);lights.push(lamp);
 const sign=document.createElement('canvas');sign.width=256;sign.height=64;const ctx=sign.getContext('2d');ctx.fillStyle='#39362c';ctx.fillRect(0,0,256,64);ctx.fillStyle='#d1c6a5';ctx.font='bold 24px Georgia';ctx.textAlign='center';ctx.fillText(name,128,41);const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace;const sg=new T.Mesh(new T.PlaneGeometry(1.9,.48),new T.MeshBasicMaterial({map:tex}));sg.position.set(0,2.87,front+.23);h.add(sg);
 }
 house(-11,14,6,5,0xaba38a,'HOSPEDAGEM');house(10,13,6,5,0x9d846a,'DONA LÚCIA');house(-10,-5,7,6,0xa18d69,'MERCEARIA');house(11,-8,6,5,0x8e9b85,'PESCADOR');house(-12,-24,6,5,0x928473,'CASA DE ELIAS');house(12,-27,6,5,0xb0a18a,'DONA AMÉLIA');
 
 const chapel=new T.Group();chapel.position.set(0,0,-39);g.add(chapel);
 const lime=m(0xc3baa1,buildingTexture('CAPELA','plaster')),baseStone=m(0x777c70),blueTrim=m(0x536c70),tile=m(0x775448),insidePlaster=m(0xb8af95);
 box(chapel,baseStone,0,.08,0,5.2,.16,6.2);box(chapel,baseStone,0,.09,3.45,2.25,.18,.65);
 wall(chapel,0,-3,5,.22,1.67,3.1,lime);
 for(const s of [-1,1]){
 wall(chapel,s*2.5,0,.22,6,1.67,3.1,lime);
 wall(chapel,s*1.60,3,1.8,.23,1.67,3.1,lime);
 box(chapel,blueTrim,s*2.43,1.58,3.14,.26,3.1,.23);
 box(chapel,baseStone,s*1.65,.30,3.15,1.67,.38,.15);
 for(const zz of [-1.65,.1,1.8]){
 box(chapel,blueTrim,s*2.63,1.91,zz,.08,1.38,.74);
 box(chapel,black,s*2.68,1.93,zz,.045,1.1,.51);
 box(chapel,glass,s*2.71,2.12,zz,.045,.72,.42);
 box(chapel,blueTrim,s*2.73,1.96,zz,.06,.06,.49);
 }
 const rr=box(chapel,tile,s*1.34,3.91,0,3.15,.16,6.7);rr.rotation.z=-s*.49;
 for(let k=0;k<10;k++){const rib=box(chapel,darkWood,s*1.34,4.01,-3.1+k*.68,3.15,.035,.04);rib.rotation.z=-s*.49;}
 }
 // Solid gable behind the bell tower.
 const gv=new T.BufferGeometry();gv.setAttribute('position',new T.Float32BufferAttribute([-2.55,3.17,3.02,2.55,3.17,3.02,0,4.62,3.02,-2.55,3.17,-3.02,0,4.62,-3.02,2.55,3.17,-3.02],3));gv.computeVertexNormals();const gm2=lime.clone();gm2.side=T.DoubleSide;chapel.add(new T.Mesh(gv,gm2));
 box(chapel,lime,0,2.94,3,1.4,.60,.23);
 const door=new T.Group();door.position.set(-.7,.16,3.12);chapel.add(door);box(door,blueTrim,.7,1.17,0,1.4,2.34,.12);for(let k=0;k<6;k++)box(door,darkWood,.1+k*.24,1.16,.071,.035,2.20,.026);box(door,trim,1.27,1.11,.09,.09,.09,.07);
 doors.push({root:door,x:0,z:-36,open:false,name:'CAPELA',width:1.4});
 box(chapel,blueTrim,0,2.65,3.16,1.75,.15,.17);
 box(chapel,lime,0,4.35,2.68,1.72,1.85,1.48);
 box(chapel,black,0,4.65,3.45,.86,.88,.08);
 for(const s of [-1,1])box(chapel,blueTrim,s*.48,4.65,3.51,.12,1.05,.12);
 cylinder(chapel,trim,0,4.67,3.57,.12,.26,.37,12);
 const towerRoof=cylinder(chapel,tile,0,5.53,2.68,0,1.22,.78,4);towerRoof.rotation.y=Math.PI/4;
 box(chapel,darkWood,0,6.16,2.68,.13,.84,.14);box(chapel,darkWood,0,6.32,2.68,.57,.13,.14);
 // Nave leaves a clear central aisle; only furniture blocks movement.
 box(chapel,insidePlaster,0,.57,-2.22,1.65,.78,.65);colliders.push({x:0,z:-41.22,w:1.65,d:.65,low:true});
 box(chapel,darkWood,0,1.65,-2.83,.1,1.24,.1);box(chapel,darkWood,0,1.86,-2.83,.73,.1,.1);
 for(const side of [-1,1])for(const zz of [-.7,.7,2]){box(chapel,wood,side*1.45,.48,zz,1.32,.12,.43);box(chapel,darkWood,side*1.45,.84,zz-.19,1.32,.49,.10);for(const u of [-1,1])box(chapel,darkWood,side*1.45+u*.53,.24,zz,.10,.48,.33);colliders.push({x:side*1.45,z:-39+zz,w:1.32,d:.48,low:true});}
 const chapelLight=new T.PointLight(0xffc18a,0,10,1.8);chapelLight.position.set(0,2.6,-40);scene.add(chapelLight);lights.push(chapelLight);
 box(g,pathMat,0,.025,-34.5,4.1,.025,3.7);

 // The missing man's yard: boarded window, abandoned offering and evidence marker.
 for(let j=0;j<3;j++){const board=box(g,darkWood,-13.68,1.42+j*.23,-21.35,1.18,.14,.10);board.rotation.z=(j-1)*.09;}
 box(g,darkWood,-10.0,.29,-20.7,.65,.58,.48);box(g,wood,-10,.61,-20.7,.75,.075,.58);
 cylinder(g,m(0x9f9982),-10.12,.72,-20.72,.09,.065,.17,10);box(g,m(0x665341),-9.88,.68,-20.62,.16,.065,.10);
 const ribbonRust=m(0x805343,wood.map);
 box(g,pathMat,6,.023,-36,10,.02,2.3);box(g,pathMat,11,.023,-40,2.5,.02,9);
 for(const x of [9.7,12.3])box(g,darkWood,x,1.23,-37.3,.15,2.46,.15);box(g,darkWood,11,2.38,-37.3,2.8,.14,.14);
 const ribbons=[];for(let j=0;j<7;j++){const r=box(g,j%2?cloth:ribbonRust,9.9+j*.36,2.08,-37.3,.13,.49+(j%3)*.12,.022);ribbons.push(r);}
 const puddleMat=new T.MeshStandardMaterial({color:0x4d5144,roughness:.56,flatShading:true});for(let j=0;j<18;j++){const z=25-j*3.7,x=Math.sin(z*.105)*.85+(j%2?-1:1)*1.35;const p=new T.Mesh(new T.CircleGeometry(.5,7),puddleMat);p.rotation.x=-Math.PI/2;p.position.set(x,.045,z);p.scale.set(.7+(j%3)*.35,.38+(j%4)*.13,1);g.add(p);}
 const clothline=m(0x655f4c);for(const [x,z] of [[-16,-18],[-19,-18],[-19,-24],[-16,-29]]){box(g,darkWood,x,.60,z,.13,1.2,.13);}
 for(const z of [-18,-24,-29])box(g,wood,-17.5,.85,z,2.8,.09,.08);
 // Covered fish stalls, slatted walkways and varied village landmarks.
 for(const [x,z] of [[-15,9],[15,5],[-16,-10],[17,-18]]){const stall=new T.Group();stall.position.set(x,0,z);g.add(stall);for(const a of [-1,1])for(const b of [-1,1])box(stall,darkWood,a*.9,1.1,b*.65,.10,2.2,.10);const rr=box(stall,roof,0,2.25,0,2.25,.10,1.75);rr.rotation.x=.12;box(stall,wood,0,.8,0,1.8,.10,.72);for(let k=0;k<3;k++)box(stall,wood,-.55+k*.55,.95,.08,.35,.25,.29);}
 for(let i=0;i<14;i++){const z=21.4-i*.55;box(g,wood,-21,.10,z,1.35,.13,.52);}
 for(let i=0;i<8;i++){let z=-12-i*1.45;box(g,darkWood,19,.61,z,.12,1.22,.12);if(i<7)box(g,wood,19,.87,z-.72,.10,.12,1.5);}
 // Village plaza with a clear walkable center.
 const clay=m(0x9b8868,pathMat.map);box(g,clay,0,.017,12,7.7,.028,6.5);for(const side of [-1,1]){box(g,wood,side*3.2,.48,12.8,.50,.12,1.8);for(const dz of [-.65,.65])box(g,darkWood,side*3.2,.23,12.8+dz,.12,.46,.12);colliders.push({x:side*3.2,z:12.8,w:.50,d:1.8,low:true});}
 for(const [x,z,ww,dd] of [[-5.5,18.7,10.7,2.5],[5.3,17.0,10.6,2.2],[-5.0,-.25,10.0,2.3],[5.6,-4.4,11.2,2.1],[-6,-20.1,12,2.1],[6,-23.0,12,2.2]])box(g,pathMat,x,.027,z,ww,.022,dd);
 // Dock, posts and boats
 box(g,darkWood,-22,.05,23,8,.28,3.2);
 for(let i=0;i<21;i++)box(g,wood,-26+i*.4,.23,23,.34,.12,3.2);
 for(let i=0;i<5;i++)for(const s of [-1,1])cylinder(g,darkWood,-26+i*1.8,.42,23+s*1.52,.09,.11,1.6);
 const boat=new T.Group();scene.add(boat);
 // A continuous open wooden hull built from longitudinal cross-sections.
 const sections=[[-2.50,.42,.34],[-2.18,.68,.26],[-1.5,.81,.22],[-.6,.86,.21],[.4,.84,.22],[1.35,.72,.27],[2.05,.46,.39],[2.62,.0,.58]];
 const hullPaint=m(0x536a60,wood.map),inside=m(0xb39a78,wood.map),gunwale=m(0x66513c,wood.map),lower=m(0x59463b,wood.map);
 for(const side of [-1,1]){
 const rings=sections.map(([z,w,h])=>[[side*w*.48,.055,z],[side*w*.86,.17,z],[side*w,.30+h*.22,z],[side*w*.98,.30+h*.64,z]]);
 for(let level=0;level<3;level++){
 const v=[],uv=[];for(let k=0;k<rings.length-1;k++){const a=rings[k][level],b=rings[k+1][level],c=rings[k+1][level+1],d=rings[k][level+1];for(const [pt,u,vv] of [[a,k/7,0],[b,(k+1)/7,0],[c,(k+1)/7,1],[a,k/7,0],[c,(k+1)/7,1],[d,k/7,1]]){v.push(...pt);uv.push(u*3,vv);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const mat=(level===0?lower:level===1?hullPaint:inside).clone();mat.side=T.DoubleSide;boat.add(new T.Mesh(geo,mat));
 }
 function rail(a,b,r,mat){const start=new T.Vector3(...a),end=new T.Vector3(...b),d=end.clone().sub(start),obj=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),6),mat);obj.position.copy(start.addScaledVector(d,.5));obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());boat.add(obj);}
 for(let k=0;k<rings.length-1;k++)rail(rings[k][3],rings[k+1][3],.037,gunwale);
 for(let k=1;k<rings.length-1;k++)rail(rings[k][0],rings[k][3],.027,inside);
 }
 // Closed stem and triangular foredeck above the waterline, with a real cap at the bow.
 const bowV=[],bowUV=[];for(let k=5;k<sections.length-1;k++){const [z,w,h]=sections[k],[zz,ww,hh]=sections[k+1];for(const p of [[-w*.98,.30+h*.64,z],[w*.98,.30+h*.64,z],[ww*.98,.30+hh*.64,zz],[-w*.98,.30+h*.64,z],[ww*.98,.30+hh*.64,zz],[-ww*.98,.30+hh*.64,zz]]){bowV.push(...p);bowUV.push(p[0]*.8,p[2]*.5);}}const bowGeo=new T.BufferGeometry();bowGeo.setAttribute('position',new T.Float32BufferAttribute(bowV,3));bowGeo.setAttribute('uv',new T.Float32BufferAttribute(bowUV,2));bowGeo.computeVertexNormals();const bowMat=inside.clone();bowMat.side=T.DoubleSide;boat.add(new T.Mesh(bowGeo,bowMat));box(boat,gunwale,0,.38,2.57,.15,.69,.22);box(boat,inside,0,.49,2.13,.47,.11,.50);
 const bottomV=[],bottomUV=[];for(let k=0;k<sections.length-1;k++){const [z,w]=sections[k],[zz,ww]=sections[k+1];for(const p of [[-w*.52,.062,z],[w*.52,.062,z],[ww*.52,.062,zz],[-w*.52,.062,z],[ww*.52,.062,zz],[-ww*.52,.062,zz]]){bottomV.push(...p);bottomUV.push(p[0],p[2]);}}
 const bottomGeo=new T.BufferGeometry();bottomGeo.setAttribute('position',new T.Float32BufferAttribute(bottomV,3));bottomGeo.setAttribute('uv',new T.Float32BufferAttribute(bottomUV,2));bottomGeo.computeVertexNormals();const bottomMat=inside.clone();bottomMat.side=T.DoubleSide;boat.add(new T.Mesh(bottomGeo,bottomMat));
 for(let n=0;n<17;n++){const z=-2.12+n*.25,half=.67-Math.max(0,Math.abs(z)-1.2)*.24;box(boat,inside,0,.148,z,half*2,.035,.235);}
 for(const z of [-1.55,-.38,.92]){box(boat,inside,0,.38,z,z>.8?1.26:1.40,.078,.36);for(const side of [-1,1])box(boat,gunwale,side*.48,.25,z,.075,.23,.10);}
 box(boat,gunwale,0,.28,-2.48,.84,.47,.14);
 const engine=new T.Group();engine.position.set(0,.36,-2.50);boat.add(engine);box(engine,black,0,.17,0,.40,.32,.38);box(engine,m(0x67716b),0,.35,0,.39,.08,.35);box(engine,m(0x7e8580),0,-.16,0,.11,.47,.12);box(engine,black,0,-.40,-.04,.17,.14,.21);const tiller=box(engine,black,.08,.20,.36,.055,.06,.62);tiller.rotation.y=.23;
 for(let n=0;n<9;n++){const r=new T.Mesh(new T.TorusGeometry(.12+n*.009,.014,5,15),m(0x9c8768));r.rotation.x=Math.PI/2;r.position.set(.35,.20+n*.009,1.48);boat.add(r);}
 box(boat,m(0x9c6648),-.39,.26,.25,.28,.30,.42);box(boat,black,-.39,.43,.25,.13,.045,.12);
 // Folhagem com silhuetas recortadas e distribuição irregular, em vez de copas cúbicas.
 const leafCanvas=document.createElement('canvas');leafCanvas.width=leafCanvas.height=256;const lc=leafCanvas.getContext('2d');
 for(let i=0;i<240;i++){let a=rand()*Math.PI*2,r=Math.sqrt(rand())*112,x=128+Math.cos(a)*r,y=128+Math.sin(a)*r*.8;lc.save();lc.translate(x,y);lc.rotate(a+rand()*1.2);lc.fillStyle=['#59743d','#779052','#3f592e','#8f9a58','#526c3c'][i%5];lc.beginPath();lc.moveTo(-12,0);lc.quadraticCurveTo(-1,-7,13,0);lc.quadraticCurveTo(0,7,-12,0);lc.fill();lc.restore();}
 const leafTex=new T.CanvasTexture(leafCanvas);leafTex.colorSpace=T.SRGBColorSpace;leafTex.anisotropy=4;
 const crownMat=new T.MeshStandardMaterial({map:leafTex,alphaTest:.42,side:T.DoubleSide,roughness:1,color:0xd0d6af});
 const crownGeo=new T.PlaneGeometry(1,1),trunkMat=m(0xb19b81,organicTexture('bark')),trunkGeo=new T.CylinderGeometry(.085,.21,1,8),branchGeo=new T.CylinderGeometry(.035,.095,1,6);
 const trunks=new T.InstancedMesh(trunkGeo,trunkMat,210),branches=new T.InstancedMesh(branchGeo,trunkMat,420),crowns=new T.InstancedMesh(crownGeo,crownMat,1260);
 const dummy=new T.Object3D(),color=new T.Color();let k=0,bi=0;
 for(let i=0;i<210;i++){
 let x,z;if(i<75){x=23+rand()*19;z=-100+rand()*156;}else if(i<145){z=-102+rand()*155;x=-23+rand()*5;if(z>8&&z<30)x=-18.5+rand()*2;else if(z>-35&&z<5)x=-21+rand()*5;}else if(i<180){x=-20+rand()*60;z=i<165?-56+rand()*8:33+rand()*12;}else{x=-103-rand()*21;z=-110+rand()*200;}
 const h=3.5+rand()*9.2,thick=.65+rand()*1.45,tilt=(rand()-.5)*.22;if(x>-24&&x<25&&z>-46&&z<34){if((z>20&&z<26&&x<-12)||(Math.abs(z-6)<1.6&&x<-14))x=-24.7;else colliders.push({x,z,w:.42*thick,d:.42*thick,low:true});}
 dummy.position.set(x,h/2,z);dummy.scale.set(thick,h,thick);dummy.rotation.set(tilt,rand()*6.28,tilt*.6);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
 for(let j=0;j<2;j++){const ang=rand()*6.28,base=new T.Vector3(x,h*(.62+j*.12),z),end=base.clone().add(new T.Vector3(Math.cos(ang)*1.5,1.25,Math.sin(ang)*1.5)),dv=end.clone().sub(base);dummy.position.copy(base.add(end).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dv.clone().normalize());dummy.scale.set(thick,dv.length(),thick);dummy.updateMatrix();branches.setMatrixAt(bi++,dummy.matrix);}
 const radius=1.7+rand()*3.1;
 for(let j=0;j<6;j++){const az=j*2.399+rand()*.3;const r=j===0?0:radius*.3+rand()*radius*.35;dummy.position.set(x+Math.cos(az)*r,h-.4+rand()*1.5,z+Math.sin(az)*r);dummy.scale.set(radius*(.9+rand()*.4),radius*(.65+rand()*.25),1);dummy.rotation.set((rand()-.5)*1.6,az,rand()*.55-.275);dummy.updateMatrix();crowns.setMatrixAt(k,dummy.matrix);color.setHSL(.18+rand()*.10,.21+rand()*.29,.47+rand()*.31);crowns.setColorAt(k++,color);}
 }
 scene.add(trunks,branches,crowns);
 // Buttress roots, exposed riverbank and low palms: silhouettes visible from the boat.
 const rootGeo=new T.CylinderGeometry(.018,.19,1,5),rootBatch=new T.InstancedMesh(rootGeo,trunkMat,108);
 for(let i=0;i<36;i++){const z=-93+i*3.75,x=-24.8+Math.sin(z*.14)*.6;for(let j=0;j<3;j++){const a=j*2.094+i*.7,start=new T.Vector3(x,.68,z),end=new T.Vector3(x+Math.cos(a)*.95,.035,z+Math.sin(a)*1.12),dv=end.clone().sub(start);dummy.position.copy(start.add(end).multiplyScalar(.5));dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dv.clone().normalize());dummy.scale.set(1,dv.length(),1);dummy.updateMatrix();rootBatch.setMatrixAt(i*3+j,dummy.matrix);}}
 scene.add(rootBatch);
 const shoreStone=new T.InstancedMesh(leafGeo,m(0x766f59,soil.map),84);for(let i=0;i<84;i++){const z=-103+i*1.87;dummy.position.set(-27.0+Math.sin(z*.17)*.8+rand()*.8,-.12,z);dummy.scale.set(.22+rand()*.7,.18+rand()*.31,.35+rand()*.66);dummy.rotation.set(rand()*.2,rand()*6.28,rand()*.4);dummy.updateMatrix();shoreStone.setMatrixAt(i,dummy.matrix);}scene.add(shoreStone);
 // A visible inhabited waterfront. Structures are outside the navigable bank.
 for(const [x,z,w,d,col] of [[-25.0,-45,3.0,4.2,0x998a70],[-25.0,-16,2.9,3.8,0x8a9990],[-24.5,10,3.2,4.0,0xb5a080]]){
 const hut=new T.Group();hut.position.set(x,0,z);g.add(hut);const hm=m(col,wood.map);
 for(const sx of [-1,1])for(const sz of [-1,1])box(hut,darkWood,sx*w*.42,.22,sz*d*.40,.13,.95,.13);
 box(hut,wood,0,.76,0,w,.12,d);box(hut,hm,0,1.65,0,w,1.75,d);box(hut,black,-w/2-.03,1.68,0,.04,.73,.84);
 for(const side of [-1,1]){const r=box(hut,roof,side*w*.28,2.72,0,w*.63,.10,d+.55);r.rotation.z=-side*.30;}
 for(let k=0;k<6;k++)box(hut,darkWood,-w/2-.06,.98+k*.23,0,.03,.025,d);
 for(let k=0;k<7;k++)box(hut,wood,-w/2-.25-k*.34,.70,0,.32,.08,1.2);
 }
 
 const bushes=new T.InstancedMesh(crownGeo,crownMat,240);for(let i=0;i<240;i++){let x=(rand()>.5?1:-1)*(16+rand()*7),z=-50+rand()*82;dummy.position.set(x,.35+rand()*.7,z);dummy.scale.set(.8+rand()*1.2,.7+rand()*.8,1);dummy.rotation.set(rand()*.8,rand()*6.28,rand()*.5);dummy.updateMatrix();bushes.setMatrixAt(i,dummy.matrix);}scene.add(bushes);
 // Gramíneas e samambaias recortadas, com variação de altura nas margens das trilhas.
 const gc=document.createElement('canvas');gc.width=gc.height=128;const gx=gc.getContext('2d');for(let i=0;i<30;i++){const x=64+(rand()-.5)*48,tip=64+(rand()-.5)*117,y=8+rand()*75;gx.fillStyle=['#64734a','#88905d','#405737'][i%3];gx.beginPath();gx.moveTo(x-2,128);gx.quadraticCurveTo(x,y+30,tip,y);gx.quadraticCurveTo(x+5,y+40,x+2,128);gx.fill();}const gt=new T.CanvasTexture(gc);gt.colorSpace=T.SRGBColorSpace;const gm=new T.MeshStandardMaterial({map:gt,alphaTest:.4,side:T.DoubleSide,roughness:1});
 const weeds=new T.InstancedMesh(crownGeo,gm,340);for(let i=0;i<340;i++){let z=-47+rand()*79,x=(rand()>.5?1:-1)*(3.8+rand()*17.5);if(i%3===0)x=-22+rand()*3;dummy.position.set(x,.16+rand()*.14,z);dummy.scale.set(.35+rand()*.8,.3+rand()*.55,1);dummy.rotation.set(0,rand()*6.28,0);dummy.updateMatrix();weeds.setMatrixAt(i,dummy.matrix);}scene.add(weeds);
 // Margem oposta, sem expor o fim do rio durante a viagem.
 box(scene,m(0x526246,texture('soil')),-119,-.23,-21,30,.42,210);
 for(let i=0;i<12;i++){let x=(i%2?-1:1)*4.4,z=25-i*5.4;box(g,darkWood,x,.8,z,.11,1.6,.11);box(g,wood,x,.65,z-1.4,.07,.12,2.5);}
 const palmLeaf=m(0x49603d);const palmMat=m(0x6d654a);for(const [px,pz] of [[-17,12],[-16,-13],[18,15],[18,-18],[-18,-34],[17,-39]]){cylinder(g,palmMat,px,3.2,pz,.105,.19,6.4,9);for(let j=0;j<9;j++){const a=j*Math.PI*2/9;const leaf=ell(g,palmLeaf,px+Math.sin(a)*1.1,6.25,pz+Math.cos(a)*1.1,.28,.09,1.65);leaf.rotation.y=a;leaf.rotation.x=.24;}}
 const barrel=m(0x6c6658);for(const [x,z] of [[-16,18],[-7,-1],[7,16],[15,-4],[-8,-20]]){cylinder(g,barrel,x,.45,z,.32,.34,.9,12);for(const y of [.2,.65])cylinder(g,black,x,y,z,.348,.348,.065,12);}
 for(const [x,z] of [[-15,18],[14,17],[-14,-.5]]){box(g,darkWood,x,1.2,z,.08,2.4,.08);box(g,darkWood,x+3,1.2,z,.08,2.4,.08);box(g,black,x+1.5,2.16,z,3.1,.02,.02);for(let j=0;j<3;j++)box(g,m([0xa99a76,0x7c9187,0xa46f57][j]),x+.55+j*.85,1.78,z,.63,.75,.025,.05*j);}
 // Pequeno ponto de desembarque e convivência, com objetos agrupáveis por material.
 const plank=m(0xb0a08a,wood.map),rust=m(0x725140),rope=m(0x9c8a63);
 for(let i=0;i<9;i++){const x=-19+i*.62;box(g,plank,x,.075,23,.59,.15,2.55);for(const side of [-1,1])box(g,darkWood,x,.025,23+side*1.05,.59,.10,.10);}
 for(const x of [-20,-16,-12]){box(g,darkWood,x,.7,24.5,.15,1.4,.15);box(g,darkWood,x,.7,21.5,.15,1.4,.15);}
 for(let i=0;i<4;i++){const x=-16+(i%2)*.72,z=25+Math.floor(i/2)*.72;box(g,wood,x,.32,z,.65,.64,.65);for(const side of [-1,1])box(g,darkWood,x+side*.25,.34,z+.33,.07,.63,.025);}
 // An open waterfront clearing and a small fishing deck reachable from the village.
 box(g,pathMat,-17,.019,6,12,.025,2.5);for(let k=0;k<10;k++){const x=-23.5+k*.40;box(g,plank,x,.12,6,.38,.16,2.2);}
 for(const x of [-23.5,-21.5])for(const z of [4.85,7.15])box(g,darkWood,x,.52,z,.13,1.04,.13);
 for(const z of [4.85,7.15])box(g,darkWood,-22.5,.89,z,2.15,.09,.10);
 const netCanvas=document.createElement('canvas');netCanvas.width=netCanvas.height=64;const nc=netCanvas.getContext('2d');nc.strokeStyle='#b2a387';nc.lineWidth=1.6;for(let k=-64;k<128;k+=9){nc.beginPath();nc.moveTo(k,0);nc.lineTo(k+64,64);nc.stroke();nc.beginPath();nc.moveTo(k,0);nc.lineTo(k-64,64);nc.stroke();}
 const netTex=new T.CanvasTexture(netCanvas);const net=new T.Mesh(new T.PlaneGeometry(1.8,1.1),new T.MeshStandardMaterial({map:netTex,alphaTest:.35,side:T.DoubleSide,roughness:1}));net.position.set(-21.0,1.0,7.55);net.rotation.y=.1;g.add(net);
 const shelter=new T.Group();shelter.position.set(-8,0,23);g.add(shelter);
 for(const side of [-1,1])for(const depth of [-1,1])box(shelter,darkWood,side*1.35,1.25,depth*.85,.12,2.5,.12);
 const shelterRoof=box(shelter,roof,0,2.58,0,3.2,.12,2.4);shelterRoof.rotation.x=.13;
 box(shelter,wood,0,.48,-.55,2.45,.12,.43);
 for(const x of [-1.05,1.05])box(shelter,darkWood,x,.24,-.55,.13,.48,.18);
 // Ponto de pesca, canoa encalhada, postes e iluminação de referência.
 const canoe=new T.Group();canoe.position.set(-22,.01,-5);canoe.rotation.y=.25;g.add(canoe);
 const cgeo=new T.SphereGeometry(1,12,5,0,Math.PI*2,Math.PI/2,Math.PI/2);const ch=new T.Mesh(cgeo,darkWood);ch.scale.set(.6,.24,2.3);ch.position.y=.24;canoe.add(ch);box(canoe,plank,0,.23,0,.94,.07,.46);
 for(let i=0;i<4;i++){const x=-20+i*.7;box(g,wood,x,.12,-3,.65,.2,1.5);}
 for(const [x,z] of [[-4,19],[4,4],[-4,-15],[4,-32]]){box(g,darkWood,x,1.65,z,.13,3.3,.13);box(g,darkWood,x-.30,3.18,z,.68,.09,.09);const bulb=box(g,glass,x-.55,3.1,z,.18,.14,.18);const light=new T.PointLight(0xffbb76,0,8,2);light.position.set(x-.55,3,z);scene.add(light);lights.push(light);}
 // Marcas de umidade e folhas caídas, sem sombras em tempo real.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const sc=shadowCanvas.getContext('2d'),gradient=sc.createRadialGradient(32,32,4,32,32,31);gradient.addColorStop(0,'rgba(20,24,16,.42)');gradient.addColorStop(1,'rgba(20,24,16,0)');sc.fillStyle=gradient;sc.fillRect(0,0,64,64);
 const shadeTex=new T.CanvasTexture(shadowCanvas);const shadeMat=new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false});const shadeGeo=new T.PlaneGeometry(1,1);const decals=new T.InstancedMesh(shadeGeo,shadeMat,74);
 for(let i=0;i<74;i++){let x,z;if(i<14){const h=[[-11,14],[10,13],[-10,-5],[11,-8],[-12,-24],[12,-27],[0,-39]][Math.floor(i/2)];x=h[0]+(i%2?1.4:-1.4);z=h[1]+1.6;}else{x=(rand()>.5?1:-1)*(4.5+rand()*17);z=-48+rand()*81;}dummy.position.set(x,.043,z);dummy.rotation.set(-Math.PI/2,0,rand()*6.28);dummy.scale.set(1.4+rand()*4,1.4+rand()*3,1);dummy.updateMatrix();decals.setMatrixAt(i,dummy.matrix);}scene.add(decals);
 // Small lived-in landmarks, kept off the main pedestrian routes.
 const ceramic=m(0x9c654c),basket=m(0x99835c,wood.map),tin=m(0x626f68),clothBlue=m(0x7b8b8c),clothOchre=m(0xa18859);
 for(const [x,z] of [[-14.7,19.7],[13.7,18.5],[-14.5,-1.6],[14.5,-4.7],[-15.5,-20.2],[15.3,-23.8]]){
  cylinder(g,ceramic,x,.27,z,.24,.17,.54,9);cylinder(g,darkWood,x,.55,z,.245,.245,.065,9);cylinder(g,basket,x+.68,.19,z+.38,.23,.18,.38,10);
  box(g,wood,x-.65,.24,z+.35,.72,.48,.65);box(g,trim,x-.65,.49,z+.35,.76,.055,.68);
  colliders.push({x,z,w:.65,d:.65},{x:x-.65,z:z+.35,w:.72,d:.65});
 }
 // Raised fish drying racks and roofed market shelter along the river.
 for(const [x,z] of [[-19.4,10.5],[-19.6,-8.2]]){
  for(const a of [-1,1])for(const b of [-1,1])box(g,darkWood,x+a*.75,.74,z+b*.43,.085,1.48,.085);
  box(g,wood,x,1.30,z,1.68,.08,1.04);
  for(let k=0;k<7;k++)box(g,trim,x-.68+k*.22,1.37,z,.15,.055,.91);
  for(let k=0;k<5;k++){const fish=ell(g,m(k%2?0x827c60:0x6e766b),x-.53+k*.26,1.43,z+.05,.11,.038,.26);fish.rotation.y=.22*(k%3-1);}
  colliders.push({x,z,w:1.8,d:1.15});
 }
 // Broad-leaf undergrowth and subtle leaf litter, batched for retro performance.
 const frond=new T.BufferGeometry(),fv=[];for(let j=0;j<5;j++){const y=j*.12,x=j*.12;fv.push(0,0,0,x,y,-.10,x+.18,y+.05,0,0,0,0,x+.18,y+.05,0,x,y,.10);}frond.setAttribute('position',new T.Float32BufferAttribute(fv,3));frond.computeVertexNormals();
 const fernMat=new T.MeshStandardMaterial({color:0x59683d,side:T.DoubleSide,roughness:1,flatShading:true}),ferns=new T.InstancedMesh(frond,fernMat,320);
 for(let i=0;i<320;i++){const q=Math.floor(i/5),a=q*2.399,x=(q%2?1:-1)*(15.8+3.2*Math.sin(a)),z=-43+(q*13.73)%72;dummy.position.set(x,.025,z);dummy.rotation.set(0,i*1.256+a,0);dummy.scale.setScalar(.65+.45*Math.sin(q*3)**2);dummy.updateMatrix();ferns.setMatrixAt(i,dummy.matrix);}scene.add(ferns);
 const litter=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x897958,side:T.DoubleSide}),220);
 for(let i=0;i<220;i++){const z=-43+rand()*75,x=(rand()>.5?1:-1)*(2.4+rand()*10);dummy.position.set(x,.038,z);dummy.rotation.set(-Math.PI/2,0,rand()*6.28);dummy.scale.set(.06+rand()*.13,.035+rand()*.05,1);dummy.updateMatrix();litter.setMatrixAt(i,dummy.matrix);}scene.add(litter);
 // Distinctive village signs, readable landmarks rather than UI markers.
 function routeSign(x,z,lines){const cv=document.createElement('canvas');cv.width=256;cv.height=128;const ctx=cv.getContext('2d');ctx.fillStyle='#514b38';ctx.fillRect(0,0,256,128);ctx.strokeStyle='#8e8061';ctx.strokeRect(5,5,246,118);ctx.fillStyle='#d6c9a2';ctx.font='bold 22px monospace';lines.forEach((line,i)=>ctx.fillText(line,12,34+i*32));const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.magFilter=T.NearestFilter;box(g,darkWood,x,.85,z,.11,1.7,.12);const sign=new T.Mesh(new T.PlaneGeometry(1.75,.88),new T.MeshStandardMaterial({map:tx,roughness:1,side:T.DoubleSide}));sign.position.set(x,1.40,z+.07);g.add(sign);colliders.push({x,z,w:.18,d:.18});}
 routeSign(-3.35,20,['SÃO JERÔNIMO','TRAPICHE  ←','CAPELA    ↑']);routeSign(3.15,-17,['CAPELA    ↑','ELIAS     ←','PESCADOR  →']);
 // Two additional residents and a river radio shack; the routes remain clear.
 const radioHouse=new T.Group();radioHouse.position.set(10,0,23);g.add(radioHouse);
 for(const sx of [-1,1])for(const sz of [-1,1])box(radioHouse,darkWood,sx*1.5,.94,sz*1.1,.12,1.88,.12);
 box(radioHouse,wood,0,.76,-.45,2.8,.09,.78);box(radioHouse,roof,0,2.09,0,3.65,.13,2.8);
 box(radioHouse,black,-.4,1.0,-.46,.56,.34,.26);box(radioHouse,trim,-.4,1.03,-.31,.37,.10,.025);box(radioHouse,darkWood,-.12,1.43,-.46,.023,.61,.023);
 box(radioHouse,wood,.75,.85,-.4,.35,.08,.25);colliders.push({x:10,z:22.55,w:2.8,d:.78});
 const beacon=new T.PointLight(0xffc37d,0,12,2);beacon.position.set(-22.5,2.25,23);scene.add(beacon);
 const boatLamp=new T.PointLight(0xffce8c,0,14,2);boatLamp.position.set(0,1.8,1.7);boat.add(boatLamp);
 box(boat,black,.56,.49,-.5,.20,.25,.30);box(boat,cloth,-.47,.27,.67,.30,.17,.48);
 const lantern=m(0xa18a53);box(boat,lantern,0,.62,1.72,.12,.27,.12);
 // Interior radio, dated notebook and a bell at the chapel.
 box(g,black,-7.6,.83,-1.15,.48,.30,.25);box(g,trim,-7.6,.85,-1.01,.28,.07,.02);
 box(g,wood,2.9,.56,-34.8,.65,.11,.48);box(g,cloth,2.9,.63,-34.8,.36,.035,.27);
 colliders.push({x:2.9,z:-34.8,w:.65,d:.48,low:true});
 const npcData=[
 ['Dona Lúcia',6,16,{gender:'f',cloth:0x997f5c,skin:0x966c50},'Elias deixou uma reserva no teu nome. Eu achei que tu já conhecia ele.','screen_npc_lucia_01'],
 ['Seu Antônio',7,-3,{old:true,cloth:0x7b8772,hair:0x99958c},'A sala de projeção fechou faz seis anos. Desde então, o sino toca sozinho.','screen_npc_antonio_01'],
 ['Dona Celina',-7,-.3,{gender:'f',cloth:0x76664e},'Não é a fita que cobra. É a promessa que alguém deixou sem cumprir.','screen_npc_celina_01'],
 ['Marcos',1.8,8,{cloth:0x8e7654,skin:0x936c4c},'Eu vendi uma fita virgem pro Elias. No outro dia, ela já tinha uma gravação.','screen_npc_marcos_01'],
 ['Seu Raimundo',-15.5,23,{old:true,cloth:0x617b76,hair:0x5c5749},'Não volto de noite. O rio muda quando alguém responde ao chamado.','screen_npc_raimundo_01'],
 ['Dona Amélia',8,-22,{old:true,gender:'f',cloth:0x403c34,hair:0xa39f96},'Se ouvires a tua voz na gravação, não responde. Ela ainda não sabe tudo.','screen_npc_amelia_01'],
 ['Dona Irene',12,21,{gender:'f',old:true,cloth:0x75806b,hair:0x9f9686},'Guardei o lado B da fita. Tem uma voz que ainda não chegou aqui.','screen_npc_irene_01'],
 ['João',-19,9,{cloth:0x82755d,skin:0x8c674f},'Vi alguém no trapiche ontem de manhã. Tava segurando uma câmera igual à tua.','screen_npc_joao_01']
 ];const npcs=npcData.map(([name,x,z,opts,line,voiceId])=>{const p=person({...opts,name});const stature={'Dona Lúcia':[1.08,.90,1.03],'Seu Antônio':[.90,1.04,.91],'Dona Celina':[1.12,.94,1.07],'Marcos':[.92,1.02,.92],'Seu Raimundo':[.91,1,.90],'Dona Amélia':[.89,.92,.91],'Dona Irene':[1.05,.91,1.03],'João':[.94,1.06,.96]}[name];p.root.scale.set(...stature);if(name==='Seu Antônio'){const hm=m(0x9e8f6c);cylinder(p.head,hm,0,.17,0,.13,.15,.10,12);cylinder(p.head,hm,0,.13,0,.25,.25,.035,16);}p.root.position.set(x,0,z);scene.add(p.root);const cv=document.createElement('canvas');cv.width=384;cv.height=80;const cx=cv.getContext('2d');cx.fillStyle='rgba(17,24,20,.82)';cx.fillRect(5,8,374,64);cx.fillStyle='#e8e1cd';cx.font='bold 27px Arial';cx.textAlign='center';cx.fillText(name,192,49);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const marker=new T.Sprite(new T.SpriteMaterial({map:tx,transparent:true,depthTest:true}));marker.position.y=2.22;marker.scale.set(2,.42,1);p.root.add(marker);return {...p,name,line,voiceId,x,z,homeX:x,homeZ:z,walk:0,distance:0,routeIndex:0,wait:0,marker,opts};});
 // Espuma leve no rastro do barco, em coordenadas locais.
 let lastBoatZ=boat.position.z,boatMotion=0;
 const pilot=person({name:'Seu Raimundo',old:true,cloth:0x617b76,hair:0x5c5749});pilot.root.position.set(0,-.46,-1.55);pilot.root.rotation.y=0;boat.add(pilot.root);


 const entity=matinta();scene.add(entity.root);entity.root.visible=false;
 let screenSignal;
 {const cinema=new T.Group();cinema.position.set(-10,0,-31);g.add(cinema);
 const cw=m(0x82735c,buildingTexture('PROJECAO','boards')),cr=m(0x66665a,buildingTexture('PROJECAO','metal')),sc=m(0xb2a88e),fm=m(0x3d382d);
 box(cinema,fm,0,.10,0,6.2,.20,4.4);
 for(const s of [-1,1]){box(cinema,cw,s*3,1.45,0,.20,2.7,4.4);box(cinema,cr,s*1.58,3,0,3.4,.12,4.9).rotation.z=-s*.30;}
 box(cinema,cw,0,1.45,-2.1,6,2.7,.19);box(cinema,sc,0,1.65,-1.94,4.9,1.75,.07);
 for(let row=0;row<2;row++)for(let seat=0;seat<3;seat++){const xx=-1.8+seat*1.8,zz=-.45+row*1.2;box(cinema,fm,xx,.46,zz,.75,.10,.63);box(cinema,fm,xx,.76,zz+.27,.75,.56,.10);for(const s of [-1,1])box(cinema,fm,xx+s*.29,.23,zz,.08,.46,.47);}
 box(cinema,fm,0,.75,1.9,.8,.9,.45);box(cinema,black,0,1.30,1.9,.62,.31,.38);cylinder(cinema,trim,0,1.55,1.9,.22,.22,.07,12).rotation.x=Math.PI/2;
 const pcv=document.createElement('canvas');pcv.width=128;pcv.height=64;const pc=pcv.getContext('2d');pc.fillStyle='#403b2e';pc.fillRect(0,0,128,64);pc.fillStyle='#c3b79b';pc.font='bold 12px monospace';pc.textAlign='center';pc.fillText('SALA DE',64,24);pc.fillText('PROJEÇÃO',64,41);const pt=new T.CanvasTexture(pcv);pt.colorSpace=T.SRGBColorSpace;const ps=new T.Mesh(new T.PlaneGeometry(2,.85),new T.MeshBasicMaterial({map:pt}));ps.position.set(0,2.69,2.21);cinema.add(ps);
 colliders.push({x:-10,z:-33.1,w:6,d:.20},{x:-13,z:-31,w:.20,d:4.4},{x:-7,z:-31,w:.20,d:4.4},{x:-10,z:-30,w:5.8,d:3.8,low:true});
 const repeater=new T.Group();repeater.position.set(18,0,-17);g.add(repeater);const rust=m(0x685c49,buildingTexture('REPETIDOR','metal'));
 box(repeater,rust,0,.90,0,2.2,1.8,1.9);box(repeater,black,0,1.0,1.01,1.2,.7,.08);
 for(const s of [-1,1]){box(repeater,fm,s*.52,3,0,.09,6,.09);for(let k=0;k<6;k++){const bar=box(repeater,rust,0,.5+k*.84,0,1.15,.055,.07);bar.rotation.z=s*.65;}}
 cylinder(repeater,rust,0,6.4,0,.038,.045,1.15,6);box(repeater,rust,0,6.5,0,1.55,.07,.07);
 screenSignal=box(repeater,m(0x38372d),.42,1.21,1.07,.11,.10,.07);colliders.push({x:18,z:-17,w:2.2,d:1.9});
 box(g,pathMat,-4,.027,-27.8,8.5,.021,2);box(g,pathMat,12,.028,-14.2,12,.022,1.9);}
 const clueProps=new T.Group();scene.add(clueProps);const paperOld=m(0xb6aa86),inkOld=m(0x51493a),tapeOld=m(0x353834);
 for(const [x,z,kind] of [[-7.9,19.2,'paper'],[-8.5,-1.3,'book'],[-14.8,-19.2,'photo'],[10.1,-23,'tape'],[3.8,-32.5,'book'],[-5.1,-28.1,'tape'],[16.8,-14.2,'book']]){box(clueProps,darkWood,x,.27,z,.48,.54,.40);box(clueProps,wood,x,.56,z,.58,.06,.48);const mat=kind==='tape'?tapeOld:paperOld;box(clueProps,mat,x,.615,z,.27,.055,.19);if(kind==='tape'){for(const a of [-1,1])cylinder(clueProps,trim,x+a*.073,.65,z,.033,.033,.009,7);}else for(let j=0;j<4;j++)box(clueProps,inkOld,x,.647,z-.055+j*.031,.20,.003,.006);colliders.push({x,z,w:.46,d:.39,low:true});}
 const shadow=person({name:'Desconhecido',skin:0x373832,cloth:0x282b26,pants:0x30332e,hair:0x262a24});shadow.root.position.set(3.7,0,7.8);shadow.root.visible=false;scene.add(shadow.root);
 const curtain=new T.Group();curtain.position.set(-12.68,1.70,16.35);scene.add(curtain);for(let k=0;k<5;k++)box(curtain,m(0x5f6c5d),-.45+k*.19,0,0,.18,.88,.045);curtain.visible=false;
 const prints=new T.Group();scene.add(prints);const mud=new T.MeshBasicMaterial({color:0x4b4135,transparent:true,opacity:.63,depthWrite:false});for(let k=0;k<5;k++){const o=new T.Mesh(new T.PlaneGeometry(.16,.28),mud);o.rotation.x=-Math.PI/2;o.rotation.z=(k%2?.13:-.12);o.position.set(-11.7+(k%2?.13:-.13),.052,-18.6-k*.39);prints.add(o);}prints.visible=false;
 const haunt={clear(){screenSignal.material.color.setHex(0x38372d);shadow.root.visible=false;curtain.visible=false;prints.visible=false;},update(kind,left,t,event,viewer,cam){this.clear();if(kind==='shadow'||kind==='watch'){const x=(event?.x||0)+2.8,z=(event?.z||12)-6.1;shadow.root.position.set(x,0,z);const dist=viewer?Math.hypot(viewer.x-x,viewer.z-z):9;shadow.root.visible=left>1.4&&dist>2.6;shadow.root.rotation.y=viewer?Math.atan2(viewer.x-x,viewer.z-z):.8;shadow.animate(t*.12,0);}if(kind==='window'){curtain.visible=true;curtain.rotation.y=.18*Math.sin(left*3);curtain.position.x=-12.68+.12*Math.sin(left*2);}if(kind==='prints')prints.visible=true;if(kind==='signal')screenSignal.material.color.setHex(left%1>.45?0x9a4f34:0x38372d);}};
 let isNight=false;
 function lighting(n){isNight=n;scene.background.set(n?0x293b42:0x777f72);scene.fog.color.copy(scene.background);scene.fog.density=n?.041:.037;hemi.intensity=n?.70:.94;hemi.color.set(n?0xa1b6cc:0xdde7d1);sun.intensity=n?.32:1.32;sun.color.set(n?0x8296bd:0xffdfb1);skyU.uNight.value=n?1:0;skyU.uHorizon.value.copy(scene.background);waterUniforms.uNight.value=n?1:0;waterUniforms.uFog.value.copy(scene.background);waterUniforms.uDensity.value=scene.fog.density;lights.forEach(l=>{l.intensity=n?4.2:0;l.visible=false;});beacon.intensity=n?8:0;boatLamp.intensity=n?10:0;npcs.forEach(p=>p.root.visible=!n);}
 
 // Furniture, rails and posts are solid for walking, but not treated as full-height walls by the evidence ray.
 const prop=(x,z,w,d)=>colliders.push({x,z,w,d,low:true});
 for(const [x,z] of [[-16,18],[-7,-1],[7,16],[15,-4],[-8,-20]])prop(x,z,.67,.67);
 for(const [x,z] of [[-17,12],[-16,-13],[18,15],[18,-18],[-18,-34],[17,-39]])prop(x,z,.35,.35);
 for(let i=0;i<12;i++){const x=(i%2?-1:1)*4.4,z=25-i*5.4;prop(x,z,.16,.16);prop(x,z-1.4,.13,2.5);}
 for(const [x,z] of [[-4,19],[4,4],[-4,-15],[4,-32]])prop(x,z,.19,.19);
 for(let i=0;i<4;i++)prop(-16+(i%2)*.72,25+Math.floor(i/2)*.72,.65,.65);
 for(const z of [4.85,7.15])prop(-22.5,z,2.15,.11);
 prop(-8,22.45,2.45,.43);prop(-22,-5,1.3,4.4);
 for(const [x,z] of [[-15,9],[15,5],[-16,-10],[17,-18]]){prop(x,z,1.8,.72);for(const a of [-1,1])for(const b of [-1,1])prop(x+a*.9,z+b*.65,.14,.14);}
 for(let i=0;i<7;i++)prop(19,-12-i*1.45-.72,.16,1.5);
 function blocked(x,z,r=.29){if(x< -24||x>25||z< -46||z>34)return true;return colliders.some(b=>(r!==0||!b.low)&&Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)||doors.some(d=>{if(r===0)return !d.open&&Math.abs(x-d.x)<(d.width||1.15)/2&&Math.abs(z-d.z)<.16;const width=d.width||1.15,hingeX=d.x-width/2,hingeZ=d.root.position.z+(d.root.parent?.position.z||0),a=d.root.rotation.y,dx=x-hingeX,dz=z-hingeZ,lx=dx*Math.cos(a)-dz*Math.sin(a),lz=dx*Math.sin(a)+dz*Math.cos(a);return lx> -r&&lx<width+r&&Math.abs(lz)<.07+r;});}

 function syncWater(){waterUniforms.uBoat.value.set(boat.position.x,boat.position.z);waterUniforms.uHeading.value=boat.rotation.y;}
 let lastTime=0,lastLightCheck=-1;const lightPosition=new T.Vector3();
 function animate(t,viewer,allowWalk=false){const dt=Math.max(0,Math.min(.10,t-lastTime));lastTime=t;waterUniforms.uTime.value=t;if(viewer&&isNight&&t-lastLightCheck>.18){lastLightCheck=t;const near=lights.map(l=>({l,d:l.getWorldPosition(lightPosition).distanceToSquared(viewer)})).sort((a,b)=>a.d-b.d).slice(0,4).map(x=>x.l);lights.forEach(l=>l.visible=near.includes(l));}boatMotion+=(Math.min(1,Math.abs(boat.position.z-lastBoatZ)*16)-boatMotion)*.10;lastBoatZ=boat.position.z;waterUniforms.uBoat.value.set(boat.position.x,boat.position.z);waterUniforms.uHeading.value=boat.rotation.y;waterUniforms.uMoving.value=boatMotion;engine.rotation.y=Math.sin(t*.8)*.026;engine.rotation.z=Math.sin(t*24)*.006*boatMotion;ripples.visible=false;npcs.forEach((p,i)=>{if(!p.root.visible)return;const close=!viewer||Math.hypot(viewer.x-p.x,viewer.z-p.z)<5.0;let moved=0;
 if(allowWalk&&!close){
 const route=[[0,0],[1.25,.25],[.9,-1.05],[-.75,-.6]],goal=route[p.routeIndex%route.length],gx=p.homeX+goal[0],gz=p.homeZ+goal[1],dx=gx-p.x,dz=gz-p.z,dist=Math.hypot(dx,dz);
 p.wait=Math.max(0,p.wait-dt);if(!p.wait){if(dist<.12){p.routeIndex++;p.wait=.65+(i%3)*.48;}else{const step=Math.min(dist,dt*(p.opts.old?.60:.83)),nx=p.x+dx/dist*step,nz=p.z+dz/dist*step;const angle=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(angle-p.root.rotation.y),Math.cos(angle-p.root.rotation.y));p.root.rotation.y+=delta*(1-Math.exp(-dt*7));if(!blocked(nx,nz,.34)&&Math.abs(delta)<.65){p.x=nx;p.z=nz;p.root.position.set(nx,0,nz);p.distance+=step;moved=1;}else if(blocked(nx,nz,.34)){p.routeIndex++;p.wait=.5;}}}}
 p.walk+=(moved-p.walk)*(1-Math.exp(-dt*10));p.animate(t+i,p.walk,p.distance);if(!close&&p.walk<.12){p.head.rotation.y+=.18*Math.sin(t*.43+i);p.torso.rotation.z+=.014*Math.sin(t*.9+i);}});
 ribbons.forEach((r,i)=>{r.rotation.x=.15*Math.sin(t*1.7+i);r.rotation.z=.12*Math.sin(t*2.1+i*.6);});doors.forEach(d=>{d.root.rotation.y+=((d.open?-Math.PI*.52:0)-d.root.rotation.y)*(1-Math.exp(-dt*8));});pilot.animate(t);pilot.hips.position.y=.94;pilot.torso.rotation.x=.13+.018*Math.sin(t*2.1);pilot.torso.rotation.z=.025*Math.sin(t*1.4);pilot.legs.forEach(({l,knee})=>{l.rotation.x=-Math.PI*.48;knee.rotation.x=Math.PI*.43;});pilot.arms.forEach(({a,elbow},i)=>{a.rotation.x=-.46+.035*Math.sin(t*2.3+i);a.rotation.z=(i===0?-.24:.13);elbow.rotation.x=-.82+.025*Math.sin(t*1.8+i);});pilot.head.rotation.y=.12+.23*Math.sin(t*.65);pilot.head.rotation.z=.035*Math.sin(t*1.4);}
 // Agrupa caixas estáticas por material: mantém portas e luzes móveis separadas.
 scene.updateMatrixWorld(true);
 const staticBatches=new Map(), movable=new Set(doors.map(d=>d.root));
 g.traverse(o=>{
   if(!o.isMesh||o.geometry!==boxGeo||Array.isArray(o.material)||ribbons.includes(o))return;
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
 return {scene,boat,pilot,npcs,entity,doors,lighting,blocked,animate,syncWater,beacon,boatLamp,haunt,landmarks:[...landmarks,{name:'CAPELA',x:0,z:-39,type:'tower'},{name:'SALA DE PROJEÇÃO',x:-10,z:-31,type:'cinema'},{name:'REPETIDOR',x:18,z:-17,type:'radio'}]};
}