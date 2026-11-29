import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createTitleScene(){
 const scene=new T.Scene();scene.background=new T.Color(0x080908);scene.fog=new T.FogExp2(0x080908,.055);
 const camera=new T.PerspectiveCamera(38,1,.05,40);
 const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness});
 const black=mat(0x202421),rubber=mat(0x0b0d0c),metal=mat(0x66645a,.48),paper=mat(0xaca18b),red=mat(0x72382c),wood=mat(0x544335);
 let seed=441;function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
 function box(parent,m,x,y,z,w,h,d){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;}
 function cyl(parent,m,x,y,z,r,h,segments=20){const o=new T.Mesh(new T.CylinderGeometry(r,r,h,segments),m);o.position.set(x,y,z);parent.add(o);return o;}
 function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4;return t;}
 // Layered wood grain, knots and scratches, generated once at startup.
 const deskMap=tex(1024,1024,(x,w,h)=>{
 x.fillStyle='#584131';x.fillRect(0,0,w,h);
 const knots=[[250,270,100,45],[710,580,120,54],[460,850,82,36]];
 for(let i=0;i<1200;i++){let y=i*h/1200;const f=Math.sin(i*.11)*.12+Math.sin(i*.037)*.08;
 x.strokeStyle=i%3?'rgba(34,24,19,'+(.08+rnd()*.25)+')':'rgba(181,135,89,'+(.08+rnd()*.19)+')';x.lineWidth=.6+rnd()*1.8;x.beginPath();
 for(let j=0;j<=48;j++){let px=j*w/48,py=y+Math.sin(px*.009+i*.13)*(3+f*15)+Math.sin(px*.033+i*.045)*1.8;for(const [kx,ky,rx,ry] of knots){const dx=(px-kx)/rx,dy=(y-ky)/ry;py+=Math.sign(dy||1)*ry*.48*Math.exp(-dx*dx-dy*dy);}if(j)x.lineTo(px,py);else x.moveTo(px,py);}x.stroke();}
 for(const [kx,ky,rx,ry] of knots){for(let i=0;i<7;i++){x.strokeStyle='rgba(31,21,15,.26)';x.lineWidth=1.7;x.beginPath();x.ellipse(kx,ky,rx*(.16+i*.08),ry*(.16+i*.08),-.07,0,Math.PI*2);x.stroke();}}
 for(let i=0;i<5;i++){let y=i*221+83;x.fillStyle='#2d2019';x.fillRect(0,y,w,3);x.fillStyle='#a07850';x.fillRect(0,y+3,w,1);}
 for(let i=0;i<140;i++){x.strokeStyle=i%3?'#e1be9633':'#2117115c';x.lineWidth=.8;x.beginPath();let px=rnd()*w,py=rnd()*h;x.moveTo(px,py);x.lineTo(px+10+rnd()*85,py+(rnd()-.5)*12);x.stroke();}
 });
 wood.map=deskMap;wood.color.set(0xc9b59e);wood.roughness=.64;
 const relief=deskMap.clone();relief.colorSpace=T.NoColorSpace;relief.needsUpdate=true;wood.bumpMap=relief;wood.bumpScale=.013;
 const desk=new T.Group();scene.add(desk);desk.position.set(1.15,0,-.30);
 // Rounded tabletop profile catches thin highlights without a shadow pass.
 function rounded(parent,m,w,h,d,r,x,y,z){const sh=new T.Shape(),l=-w/2+r,b=-h/2+r,rr=w/2-r,tt=h/2-r;sh.moveTo(l,b);sh.lineTo(rr,b);sh.lineTo(rr,tt);sh.lineTo(l,tt);sh.closePath();const geo=new T.ExtrudeGeometry(sh,{depth:Math.max(.001,d-r*2),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1,curveSegments:2});geo.translate(0,0,-(d-r*2)/2);const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
 box(desk,wood,0,-.13,0,4.25,.24,3.25);
 box(desk,wood,0,-.20,1.62,4.25,.12,.045);
 function print(parent,x,y,z,w,h,texture,angle=0){const p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,roughness:1,side:T.DoubleSide}));p.rotation.set(-Math.PI/2,0,angle);p.position.set(x,y,z);parent.add(p);return p;}
 const archive=tex(512,640,(x,w,h)=>{const p=x.createRadialGradient(w*.43,h*.42,12,w*.5,h*.5,h*.67);p.addColorStop(0,'#c7bd9e');p.addColorStop(.7,'#b7a889');p.addColorStop(1,'#827155');x.fillStyle=p;x.fillRect(0,0,w,h);for(let i=0;i<12;i++){let cx=rnd()*w,cy=rnd()*h,r=8+rnd()*45;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'#75563a25');g.addColorStop(1,'#75563a00');x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);}for(let i=0;i<16000;i++){x.fillStyle=i%2?'#211c1512':'#e0d6b218';x.fillRect(rnd()*w,rnd()*h,1+rnd()*4,1+rnd()*4);}
 x.strokeStyle='#51483a';x.lineWidth=2;x.strokeRect(28,28,456,584);x.fillStyle='#373227';x.font='bold 29px monospace';x.fillText('ARQUIVO DE CAMPO',48,74);x.font='17px monospace';x.fillText('RASTRO NOTURNO',48,107);x.fillText('BRASIL / CASOS SEM RESPOSTA',48,135);
 x.fillStyle='#4c4234';x.font='14px monospace';x.fillText('REGISTRO: OCORRÊNCIAS NÃO CLASSIFICADAS',48,177);x.strokeStyle='#685943';x.beginPath();x.moveTo(48,155);x.lineTo(464,155);x.stroke();
 // Abstract investigation network, not a geographic map.
 const pts=[[105,235],[235,210],[380,260],[168,345],[310,375],[100,480],[380,492]];
 x.strokeStyle='#796a50';x.lineWidth=2;for(let i=0;i<pts.length-1;i++){x.beginPath();x.moveTo(...pts[i]);x.lineTo(...pts[i+1]);x.stroke();}
 pts.forEach(([a,b],i)=>{x.fillStyle=i===0?'#74392e':'#685f4c';x.beginPath();x.arc(a,b,7,0,Math.PI*2);x.fill();x.font='15px monospace';x.fillText('0'+(i+1),a+12,b-10);});
 x.fillStyle='#51483a';x.font='18px monospace';x.fillText('NÃO ARQUIVAR SEM CONFERIR',48,570);x.fillStyle='#473b2c';x.font='italic 17px serif';x.fillText('A gravação continua depois do fim.',49,516);x.fillText('Não estava sozinho.',49,537);x.strokeStyle='#823e32';x.lineWidth=4;x.strokeRect(41,543,430,42);});
 const folder=new T.Group();folder.position.set(.58,.012,-.42);folder.rotation.y=-.18;desk.add(folder);
 box(folder,paper,0,.006,0,.99,.035,1.27);const pageMat=mat(0xc5bca6);for(let i=0;i<5;i++){const sheet=box(folder,pageMat,(i%2)*.008,.025+i*.003,(-1)**i*.008,.93,.003,1.20);sheet.rotation.y=(i-2)*.012;}print(folder,0,.043,0,.93,1.20,archive);const clip=mat(0x8f9289,.38);box(folder,clip,-.25,.050,-.54,.12,.025,.052);
 const tapeTex=tex(256,128,(x,w,h)=>{x.fillStyle='#c0b69c';x.fillRect(0,0,w,h);x.fillStyle='#5f342b';x.fillRect(0,0,w,13);x.fillRect(0,110,w,18);x.fillStyle='#38352e';x.font='bold 20px monospace';x.fillText('RASTRO NOTURNO',16,39);x.font='14px monospace';x.fillText('FITA DE CAMPO / 01',16,67);x.fillText('NÃO APAGAR',16,92);});
 const tape=new T.Group();tape.position.set(-.04,.039,.71);tape.rotation.y=.28;desk.add(tape);
 const shell=mat(0x222726,.52),edge=mat(0x454844,.59),windowMat=mat(0x171c19,.26),reel=mat(0xa7a393,.45),film=mat(0x342923,.42);
 rounded(tape,shell,.59,.084,.36,.012,0,0,0);box(tape,edge,0,.002,.181,.53,.021,.008);
 print(tape,0,.044,-.057,.52,.15,tapeTex);
 box(tape,windowMat,0,.043,.066,.45,.007,.109);
 for(const px of [-.146,.146]){cyl(tape,film,px,.048,.066,.047,.007,20);cyl(tape,reel,px,.053,.066,.026,.005,16);cyl(tape,rubber,px,.057,.066,.010,.005,8);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;const sp=box(tape,rubber,px+Math.sin(a)*.016,.057,.066+Math.cos(a)*.016,.009,.003,.009);sp.rotation.y=a;}}
 box(tape,film,0,.051,.092,.29,.004,.013);
 for(const px of [-.25,.25])for(const pz of [-.147,.147]){cyl(tape,metal,px,.044,pz,.009,.003,8);box(tape,rubber,px,.046,pz,.012,.001,.003);}
 const cam=new T.Group();cam.position.set(-.52,.02,-.42);cam.rotation.y=-.52;desk.add(cam);
 const shellTex=tex(128,128,(x,w,h)=>{x.fillStyle='#646966';x.fillRect(0,0,w,h);for(let i=0;i<6500;i++){x.fillStyle=i%3?'#252b2942':'#bcc1ae28';x.fillRect(rnd()*w,rnd()*h,1,1);}});
 const casing=mat(0x3b4240,.60);casing.map=shellTex;const grip=mat(0x252b29,.85);grip.map=shellTex;
 const lensMetal=mat(0x6e746d,.42),darkGlass=mat(0x18302e,.15);
 rounded(cam,casing,.46,.49,.78,.032,0,.28,0);
 rounded(cam,grip,.49,.46,.28,.025,0,.28,.27);
 rounded(cam,black,.37,.40,.16,.018,0,.26,-.43);
 // Side cassette door, seams, hand grip and a fold-out screen.
 rounded(cam,metal,.026,.34,.46,.010,-.235,.28,-.075);rounded(cam,casing,.035,.32,.43,.010,-.246,.28,-.075);
 for(let i=0;i<6;i++)box(cam,rubber,.237,.15+i*.035,-.12,.015,.012,.35);
 const screenGroup=new T.Group();screenGroup.position.set(.22,.33,-.09);screenGroup.rotation.y=-.85;cam.add(screenGroup);
 rounded(screenGroup,black,.28,.22,.035,.01,.13,0,0);
 const lcd=tex(256,192,(x,w,h)=>{x.fillStyle='#202d29';x.fillRect(0,0,w,h);x.fillStyle='#687d65';for(let i=0;i<24;i++){let a=rnd()*w;x.fillRect(a,0,2+rnd()*7,h);}x.fillStyle='#16231b';x.beginPath();x.moveTo(0,h);x.lineTo(106,92);x.lineTo(150,92);x.lineTo(w,h);x.fill();x.fillStyle='#d1d5bb';x.font='12px monospace';x.fillText('PLAY  00:13:26',12,19);x.fillStyle='#b64b3a';x.fillRect(12,162,5,5);for(let i=0;i<96;i++){x.fillStyle='#00000016';x.fillRect(0,i*2,w,1);}});
 const lcdMesh=new T.Mesh(new T.PlaneGeometry(.243,.181),new T.MeshBasicMaterial({map:lcd}));lcdMesh.position.set(.13,0,.022);screenGroup.add(lcdMesh);
 // Concentric lens assembly: bevels, rubber grooves, recessed glass, tinted reflections.
 for(const [z,r,h,m] of [[.38,.218,.11,grip],[.47,.228,.11,lensMetal],[.55,.222,.15,grip],[.63,.232,.035,lensMetal]]){const ring=cyl(cam,m,0,.29,z,r,h,32);ring.rotation.x=Math.PI/2;}
 for(let i=0;i<9;i++){const ring=cyl(cam,rubber,0,.29,.505+i*.013,.228,.004,32);ring.rotation.x=Math.PI/2;}
 const lensTex=tex(256,256,(x,w,h)=>{const g=x.createRadialGradient(102,103,12,128,128,128);g.addColorStop(0,'#071514');g.addColorStop(.42,'#203d39');g.addColorStop(.68,'#39574d');g.addColorStop(.84,'#192c2a');g.addColorStop(1,'#070e0c');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#7a9b8b65';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.arc(128,128,47+i*16,0,Math.PI*2);x.stroke();}x.fillStyle='#b2c2a785';x.beginPath();x.ellipse(79,74,20,8,-.6,0,Math.PI*2);x.fill();x.fillStyle='#d6bd8760';x.beginPath();x.ellipse(174,160,9,15,-.4,0,Math.PI*2);x.fill();});
 const lens=new T.Mesh(new T.CircleGeometry(.182,40),new T.MeshStandardMaterial({map:lensTex,roughness:.23,metalness:.25,emissive:0x31483c,emissiveIntensity:.13}));lens.position.set(0,.29,.649);cam.add(lens);
 const rimRing=new T.Mesh(new T.TorusGeometry(.192,.008,5,40),lensMetal);rimRing.position.set(0,.29,.652);cam.add(rimRing);
 // Carry handle, viewfinder and a shoe mount.
 rounded(cam,grip,.14,.08,.48,.015,0,.59,-.015);for(const pz of [-.22,.19])rounded(cam,casing,.14,.16,.08,.013,0,.52,pz);
 rounded(cam,black,.16,.145,.25,.015,-.15,.47,-.40);rounded(cam,rubber,.19,.16,.055,.016,-.15,.47,-.55);
 for(let i=0;i<5;i++)cyl(cam,metal,.105+i%2*.068,.534,-.22+Math.floor(i/2)*.075,.022,.018,12);
 box(cam,red,.16,.536,.12,.052,.015,.045);const rec=new T.Mesh(new T.SphereGeometry(.013,10,6),new T.MeshBasicMaterial({color:0xc34336}));rec.position.set(.16,.55,.12);cam.add(rec);
 const badgeTex=tex(128,64,(x,w,h)=>{x.fillStyle='#373d39';x.fillRect(0,0,w,h);x.fillStyle='#aeb3a4';x.font='bold 16px monospace';x.fillText('FIELD CAM',9,24);x.font='11px monospace';x.fillText('DV / 16:9',10,45);});
 const badge=new T.Mesh(new T.PlaneGeometry(.19,.095),new T.MeshStandardMaterial({map:badgeTex,roughness:.8}));badge.position.set(-.267,.42,.025);badge.rotation.y=-Math.PI/2;cam.add(badge);
 const photoTex=tex(256,192,(x,w,h)=>{x.fillStyle='#272d28';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#71786b');g.addColorStop(1,'#252a22');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<23;i++){const a=rnd()*w;x.fillStyle=i%2?'#263027':'#333a2e';x.fillRect(a,0,5+rnd()*13,h);for(let j=0;j<4;j++){x.beginPath();x.moveTo(a,25+j*20);x.lineTo(a+35-rnd()*70,4+j*22);x.lineTo(a+4,40+j*20);x.fill();}}x.fillStyle='#968c71';x.beginPath();x.moveTo(97,192);x.lineTo(141,92);x.lineTo(148,92);x.lineTo(190,192);x.fill();x.fillStyle='#171d18';x.beginPath();x.ellipse(149,73,5,7,-.12,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(145,79);x.lineTo(153,79);x.lineTo(157,111);x.lineTo(151,112);x.lineTo(148,93);x.lineTo(145,112);x.lineTo(140,112);x.closePath();x.fill();x.strokeStyle='#a08a6e';x.lineWidth=1;x.strokeRect(134,61,30,56);for(let i=0;i<3500;i++){x.fillStyle=i%2?'#00000017':'#c4c6b016';x.fillRect(rnd()*w,rnd()*h,1,1);}});
 const photo=new T.Group();photo.position.set(.98,.036,.46);photo.rotation.y=.36;desk.add(photo);box(photo,paper,0,.007,0,.58,.026,.48);print(photo,0,.023,-.025,.52,.36,photoTex);
 const pen=new T.Group();pen.rotation.y=-.6;pen.position.set(.15,.047,-.98);desk.add(pen);box(pen,metal,0,0,0,.035,.035,.48);box(pen,rubber,0,0,.15,.043,.043,.19);
 // Desk lamp, with light illuminating only the investigation materials.
 const lamp=new T.Group();lamp.position.set(1.42,0,-1.08);desk.add(lamp);cyl(lamp,black,0,.035,0,.23,.07);box(lamp,black,0,.56,0,.055,1.03,.055);box(lamp,black,-.24,1.07,0,.53,.055,.06);const shade=new T.Mesh(new T.CylinderGeometry(.095,.29,.20,28,1,true),new T.MeshStandardMaterial({color:0x4b4b3e,roughness:.56,side:T.DoubleSide}));shade.position.set(-.48,.98,0);lamp.add(shade);const shadeRim=new T.Mesh(new T.TorusGeometry(.29,.009,5,28),metal);shadeRim.rotation.x=Math.PI/2;shadeRim.position.set(-.48,.88,0);lamp.add(shadeRim);const bulb=new T.Mesh(new T.SphereGeometry(.052,12,8),new T.MeshBasicMaterial({color:0xffdab3}));bulb.position.set(-.48,.929,0);lamp.add(bulb);
 // Pool of lamplight and soft contact shadows; no shadow maps or postprocessing.
 const shadowTex=tex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,7,64,64,63);g.addColorStop(0,'rgba(0,0,0,.83)');g.addColorStop(.45,'rgba(0,0,0,.55)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);});
 const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,opacity:.8});
 for(const [x,z,w,d] of [[-.52,-.42,.86,1.07],[.58,-.42,1.2,1.5],[-.04,.71,.82,.53],[1.42,-1.08,.60,.60],[.98,.46,.76,.58]]){const m=new T.Mesh(new T.PlaneGeometry(w,d),shadowMat);m.rotation.x=-Math.PI/2;m.position.set(x,.003,z);desk.add(m);}
 // An opened tape with exposed film and a second unlabeled recording.
 const stripMat=mat(0x29201b,.47);const strip=new T.Group();strip.position.set(-.11,.012,.87);desk.add(strip);const curve=new T.CatmullRomCurve3([new T.Vector3(-.12,.015,-.02),new T.Vector3(.03,.035,.09),new T.Vector3(.24,.013,.12),new T.Vector3(.41,.009,.01),new T.Vector3(.57,.017,.17)]);const pts=curve.getPoints(32),positions=[],uv=[];for(let i=0;i<pts.length;i++){const p=pts[i];for(const dz of [-.023,.023]){positions.push(p.x,p.y,p.z+dz);uv.push(i/(pts.length-1),dz>0?1:0);}}const ix=[];for(let i=0;i<pts.length-1;i++){const j=i*2;ix.push(j,j+1,j+2,j+1,j+3,j+2);}const ribbonGeo=new T.BufferGeometry();ribbonGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));ribbonGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ribbonGeo.setIndex(ix);ribbonGeo.computeVertexNormals();stripMat.side=T.DoubleSide;strip.add(new T.Mesh(ribbonGeo,stripMat));
 const smallTape=new T.Group();smallTape.position.set(.96,.033,-.99);smallTape.rotation.y=.45;desk.add(smallTape);box(smallTape,black,0,0,0,.46,.06,.29);box(smallTape,paper,0,.033,0,.32,.005,.17);
 // Behind the desk, a barely lit doorway suggests a space beyond the frame.
 const wall=mat(0x171c1a);box(scene,wall,2.4,1.4,-2.35,3.0,3.1,.12);
 const frameMat=mat(0x39352b);box(scene,frameMat,3.03,1.25,-2.22,.08,2.5,.12);box(scene,frameMat,3.78,1.25,-2.22,.08,2.5,.12);box(scene,frameMat,3.4,2.49,-2.22,.82,.08,.12);
 const cold=new T.PointLight(0x668d91,1.5,3.6,2);cold.position.set(3.5,1.7,-2.04);scene.add(cold);
 scene.add(new T.HemisphereLight(0x6b7774,0x2c2118,.62));const warm=new T.SpotLight(0xffc68f,20,7,Math.PI/4,.80,1.45);warm.position.set(2.08,1.23,-1.38);warm.target.position.set(1.72,.02,-.24);scene.add(warm,warm.target);const rim=new T.DirectionalLight(0x8bacae,1.18);rim.position.set(-2,3,1);scene.add(rim);
 function update(t,aspect){const mobile=aspect<1.05;desk.position.x=mobile?0:1.25;camera.position.set(.12+Math.sin(t*.09)*.085,mobile?3.9:2.38,mobile?3.95:3.05);camera.lookAt(mobile?0:.40,mobile?-.12:.19,mobile?-.25:-.30);const cycle=t%17;const dip=cycle>12&&cycle<13.5?Math.sin((cycle-12)/1.5*Math.PI)*.42:0;warm.intensity=20*(1-dip)+Math.sin(t*.7)*.5;rec.visible=Math.floor(t*.8)%2===0;}
 return {scene,camera,update};
}