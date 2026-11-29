import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createTitleScene(){
 const scene=new T.Scene();scene.background=new T.Color(0x080908);scene.fog=new T.FogExp2(0x080908,.055);
 const camera=new T.PerspectiveCamera(40,1,.05,40);
 const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness});
 const black=mat(0x202421),rubber=mat(0x0b0d0c),metal=mat(0x66645a,.48),paper=mat(0xaca18b),red=mat(0x72382c),wood=mat(0x544335);
 let seed=441;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
 function box(parent,m,x,y,z,w,h,d){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;}
 function cyl(parent,m,x,y,z,r,h,segments=20){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,segments),m);o.position.set(x,y,z);parent.add(o);return o;}
 function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;return t;}
 const deskMap=tex(512,512,(x,w,h)=>{x.fillStyle='#655447';x.fillRect(0,0,w,h);for(let j=0;j<2400;j++){x.fillStyle=j%2?'#31271e25':'#d2ba9120';x.fillRect(rnd()*w,rnd()*h,35+rnd()*160,1+rnd()*2);}for(let i=0;i<5;i++){x.fillStyle='#30271f';x.fillRect(0,i*112,512,3);}});
 wood.map=deskMap;wood.color.set(0xa99b84);
 const desk=new T.Group();scene.add(desk);desk.position.set(1.15,0,-.30);
 box(desk,wood,0,-.13,0,4.25,.24,3.25);
 function print(parent,x,y,z,w,h,texture,angle=0){const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,roughness:1,side:T.DoubleSide}));p.rotation.set(-Math.PI/2,0,angle);p.position.set(x,y,z);parent.add(p);return p;}
 const archive=tex(512,640,(x,w,h)=>{x.fillStyle='#aa9c7f';x.fillRect(0,0,w,h);for(let i=0;i<16000;i++){x.fillStyle=i%2?'#211c1512':'#e0d6b218';x.fillRect(rnd()*w,rnd()*h,1+rnd()*4,1+rnd()*4);}
 x.strokeStyle='#51483a';x.lineWidth=2;x.strokeRect(28,28,456,584);x.fillStyle='#373227';x.font='bold 29px monospace';x.fillText('ARQUIVO DE CAMPO',48,74);x.font='17px monospace';x.fillText('RASTRO NOTURNO',48,107);x.fillText('BRASIL / CASOS SEM RESPOSTA',48,135);
 x.strokeStyle='#685943';x.beginPath();x.moveTo(48,155);x.lineTo(464,155);x.stroke();
 // Abstract investigation network, not a geographic map.
 const pts=[[105,235],[235,210],[380,260],[168,345],[310,375],[100,480],[380,492]];
 x.strokeStyle='#796a50';x.lineWidth=2;for(let i=0;i<pts.length-1;i++){x.beginPath();x.moveTo(...pts[i]);x.lineTo(...pts[i+1]);x.stroke();}
 pts.forEach(([a,b],i)=>{x.fillStyle=i===0?'#74392e':'#685f4c';x.beginPath();x.arc(a,b,7,0,Math.PI*2);x.fill();x.font='15px monospace';x.fillText('0'+(i+1),a+12,b-10);});
 x.fillStyle='#51483a';x.font='18px monospace';x.fillText('NÃO ARQUIVAR SEM CONFERIR',48,570);x.fillStyle='#473b2c';x.font='italic 17px serif';x.fillText('A gravação continua depois do fim.',49,516);x.fillText('Não estava sozinho.',49,537);x.strokeStyle='#823e32';x.lineWidth=4;x.strokeRect(41,543,430,42);});
 const folder=new T.Group();folder.position.set(.58,.012,-.42);folder.rotation.y=-.18;desk.add(folder);
 box(folder,paper,0,.006,0,.96,.036,1.25);print(folder,0,.027,0,.93,1.20,archive);
 const tapeTex=tex(256,128,(x,w,h)=>{x.fillStyle='#c0b69c';x.fillRect(0,0,w,h);x.fillStyle='#5f342b';x.fillRect(0,0,w,13);x.fillRect(0,110,w,18);x.fillStyle='#38352e';x.font='bold 20px monospace';x.fillText('RASTRO NOTURNO',16,39);x.font='14px monospace';x.fillText('FITA DE CAMPO / 01',16,67);x.fillText('NÃO APAGAR',16,92);});
 const tape=new T.Group();tape.position.set(-.04,.035,.71);tape.rotation.y=.28;desk.add(tape);box(tape,black,0,0,0,.57,.08,.35);print(tape,0,.043,0,.48,.26,tapeTex);for(const x of [-.20,.20]){cyl(tape,rubber,x,.046,.09,.035,.007,12);}
 const cam=new T.Group();cam.position.set(-.52,.02,-.42);cam.rotation.y=-.62;desk.add(cam);
 box(cam,black,0,.26,0,.42,.48,.75);box(cam,rubber,0,.26,.27,.46,.47,.30);
 const barrel=cyl(cam,rubber,0,.29,.48,.225,.31,24);barrel.rotation.x=Math.PI/2;
 for(let i=0;i<4;i++){const ring=cyl(cam,metal,0,.29,.39+i*.065,.229,.022,24);ring.rotation.x=Math.PI/2;}
 const lens=new T.Mesh(new T.CircleGeometry(.185,32),new T.MeshStandardMaterial({color:0x263c39,roughness:.17,metalness:.5,emissive:0x071b18,emissiveIntensity:.25}));lens.position.set(0,.29,.645);cam.add(lens);
 const inner=new T.Mesh(new T.CircleGeometry(.116,24),new T.MeshStandardMaterial({color:0x101d1a,roughness:.1,metalness:.6}));inner.position.set(0,.29,.647);cam.add(inner);
 const glint=new T.Mesh(new T.CircleGeometry(.027,12),new T.MeshBasicMaterial({color:0xa6b5a6,transparent:true,opacity:.55}));glint.position.set(-.063,.36,.649);cam.add(glint);
 box(cam,rubber,0,.56,-.01,.16,.11,.51);for(const z of [-.23,.20])box(cam,black,0,.53,z,.16,.18,.09);
 box(cam,metal,-.227,.28,-.02,.025,.27,.37);box(cam,rubber,-.245,.28,-.02,.022,.23,.32);
 for(let i=0;i<4;i++){const q=cyl(cam,metal,.10+i%2*.068,.511,-.19+Math.floor(i/2)*.08,.023,.025,10);}
 box(cam,red,.17,.512,.14,.055,.02,.045);const rec=new T.Mesh(new T.SphereGeometry(.018,8,6),new T.MeshBasicMaterial({color:0xb54435}));rec.position.set(.17,.535,.14);cam.add(rec);
 const photoTex=tex(256,192,(x,w,h)=>{x.fillStyle='#272d28';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#71786b');g.addColorStop(1,'#252a22');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<23;i++){const a=rnd()*w;x.fillStyle=i%2?'#263027':'#333a2e';x.fillRect(a,0,5+rnd()*13,h);for(let j=0;j<4;j++){x.beginPath();x.moveTo(a,25+j*20);x.lineTo(a+35-rnd()*70,4+j*22);x.lineTo(a+4,40+j*20);x.fill();}}x.fillStyle='#968c71';x.beginPath();x.moveTo(97,192);x.lineTo(141,92);x.lineTo(148,92);x.lineTo(190,192);x.fill();x.fillStyle='#171d18';x.beginPath();x.ellipse(149,73,5,7,-.12,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(145,79);x.lineTo(153,79);x.lineTo(157,111);x.lineTo(151,112);x.lineTo(148,93);x.lineTo(145,112);x.lineTo(140,112);x.closePath();x.fill();x.strokeStyle='#a08a6e';x.lineWidth=1;x.strokeRect(134,61,30,56);for(let i=0;i<3500;i++){x.fillStyle=i%2?'#00000017':'#c4c6b016';x.fillRect(rnd()*w,rnd()*h,1,1);}});
 const photo=new T.Group();photo.position.set(.98,.036,.46);photo.rotation.y=.36;desk.add(photo);box(photo,paper,0,.007,0,.58,.026,.48);print(photo,0,.023,-.025,.52,.36,photoTex);
 const pen=new T.Group();pen.rotation.y=-.6;pen.position.set(.15,.047,-.98);desk.add(pen);box(pen,metal,0,0,0,.035,.035,.48);box(pen,rubber,0,0,.15,.043,.043,.19);
 // Desk lamp, with light illuminating only the investigation materials.
 const lamp=new T.Group();lamp.position.set(1.42,0,-1.08);desk.add(lamp);cyl(lamp,black,0,.035,0,.23,.07);box(lamp,black,0,.56,0,.055,1.03,.055);box(lamp,black,-.24,1.07,0,.53,.055,.06);const shade=new T.Mesh(new T.ConeGeometry(.27,.25,16,1,true),black);shade.position.set(-.48,.98,0);lamp.add(shade);
 // Pool of lamplight and soft contact shadows; no shadow maps or postprocessing.
 const shadowTex=tex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,7,64,64,63);g.addColorStop(0,'rgba(0,0,0,.83)');g.addColorStop(.45,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
 const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.8});
 for(const [x,z,w,d] of [[-.52,-.42,.86,1.07],[.58,-.42,1.2,1.5],[-.04,.71,.82,.53],[1.42,-1.08,.60,.60],[.98,.46,.76,.58]]){const m=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat);m.rotation.x=-Math.PI/2;m.position.set(x,.003,z);desk.add(m);}
 // An opened tape with exposed film and a second unlabeled recording.
 const stripMat=mat(0x211b16,.38);const strip=new T.Group();strip.position.set(-.11,.007,.87);desk.add(strip);for(let i=0;i<11;i++){const a=i*.44;const o=box(strip,stripMat,Math.sin(a)*.17+i*.035,.004,Math.cos(a)*.09,.09,.007,.055);o.rotation.y=a;}
 const smallTape=new T.Group();smallTape.position.set(.96,.033,-.99);smallTape.rotation.y=.45;desk.add(smallTape);box(smallTape,black,0,0,0,.46,.06,.29);box(smallTape,paper,0,.033,0,.32,.005,.17);
 // Behind the desk, a barely lit doorway suggests a space beyond the frame.
 const wall=mat(0x171c1a);box(scene,wall,2.4,1.4,-2.35,3.0,3.1,.12);
 const frameMat=mat(0x39352b);box(scene,frameMat,3.03,1.25,-2.22,.08,2.5,.12);box(scene,frameMat,3.78,1.25,-2.22,.08,2.5,.12);box(scene,frameMat,3.4,2.49,-2.22,.82,.08,.12);
 const cold=new T.PointLight(0x668d91,1.5,3.6,2);cold.position.set(3.5,1.7,-2.04);scene.add(cold);
 scene.add(new T.HemisphereLight(0x6b7774,0x2c2118,.62));const warm=new T.SpotLight(0xffc68f,18,7,Math.PI/4,.85,1.45);warm.position.set(2.08,1.23,-1.38);warm.target.position.set(1.72,.02,-.24);scene.add(warm,warm.target);const rim=new T.DirectionalLight(0x8bacae,.86);rim.position.set(-2,3,1);scene.add(rim);
 function update(t,aspect){const mobile=aspect<1.05;desk.position.x=mobile?0:1.25;camera.position.set(.12+Math.sin(t*.09)*.085,mobile?3.9:2.38,mobile?3.95:3.05);camera.lookAt(mobile?0:.40,mobile?-.12:.19,mobile?-.25:-.30);const cycle=t%17;const dip=cycle>12&&cycle<13.5?Math.sin((cycle-12)/1.5*Math.PI)*.42:0;warm.intensity=18*(1-dip)+Math.sin(t*.7)*.5;rec.visible=Math.floor(t*.8)%2===0;}
 return {scene,camera,update};
}