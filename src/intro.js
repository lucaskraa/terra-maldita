import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createEvidenceClip} from './evidence.js?v=133';
export const LEGENDS={matinta:{name:'Matinta Pereira',region:'Pará · Amazônia',query:'matinta pereira lenda pará assobio',image:'https://upload.wikimedia.org/wikipedia/commons/d/d3/Matinta_Perera.png',credit:'Victor Maya · CC BY-SA 4.0',facts:['Em versões da tradição oral paraense, a Matinta assume forma humana ou de ave durante a noite.','Em alguns relatos, o chamado tem uma dobra peculiar; nem todo assobio noturno é atribuído à Matinta.','Em alguns relatos, oferece-se fumo ou café para que o assobio cesse.','Uma mulher pode cobrar a promessa na manhã seguinte.']}};
export function createIntro(legend=LEGENDS.matinta){
 const scene=new T.Scene();scene.background=new T.Color(0x141c1c);scene.fog=new T.FogExp2(0x141c1c,.035);
 const camera=new T.PerspectiveCamera(48,1,.04,35);
 const material=(c)=>new T.MeshStandardMaterial({color:c,roughness:.96,flatShading:true});
 function painted(base,kind){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let n=81;const r=()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296};x.fillStyle=base;x.fillRect(0,0,128,128);for(let j=0;j<950;j++){x.fillStyle=j%2?'#13161215':'#d4c9a014';x.fillRect(r()*128,r()*128,kind==='wood'?8+r()*43:1+r()*4,1+r()*3);}if(kind==='wood'){for(let j=0;j<13;j++){x.strokeStyle='#1a17193b';x.beginPath();x.moveTo(0,j*10);x.lineTo(128,j*10+r()*2);x.stroke();}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;return new T.MeshStandardMaterial({map:t,roughness:1,flatShading:true});}

 const wood=painted('#66503c','wood'),wall=painted('#78766a','wall'),black=material(0x15171b),metal=material(0x42464a),paper=material(0xc9c0a2),fabric=material(0x353b38);
 function box(c,x,y,z,w,h,d,p=scene){const m=new T.Mesh(new T.BoxGeometry(w,h,d),c);m.position.set(x,y,z);p.add(m);return m;}
 box(wall,0,1.5,-2.8,8,3.4,.2);box(wall,-4,1.5,0,.2,3.4,6);box(wood,0,-.07,0,8,.14,7);for(let j=0;j<16;j++)box(material(0x2b2924),-3.9+j*.5,.002,0,.012,.005,7);box(wood,0,.09,-2.65,7.9,.17,.07);for(let q=0;q<18;q++){const xx=-3.75+q*.43;box(material(q%2?0x514d43:0x61594d),xx,.29,-2.685,.013,.41,.01);}box(material(0x635d4e),0,.53,-2.67,7.9,.045,.035);
 box(wood,0,.79,-1.05,3.15,.12,1.27);for(const x of [-1.4,1.4])for(const z of [-1.55,-.55])box(wood,x,.39,z,.13,.78,.13);
 box(black,0,.885,-1,1.12,.07,.76);box(metal,0,.925,-1.02,1.06,.025,.68);box(black,0,.944,-1.14,.96,.012,.37);
 const keys=[];const rows=['1234567890-+=','qwertyuiop[]','asdfghjkl;ç','zxcvbnm,./',' '];const keyMat=material(0x292d30),keyTop=material(0x35393a);
 const keyCanvas=document.createElement('canvas');keyCanvas.width=416;keyCanvas.height=160;const kctx=keyCanvas.getContext('2d');kctx.fillStyle='#393d3d';kctx.fillRect(0,0,416,160);kctx.font='14px monospace';kctx.textAlign='center';kctx.textBaseline='middle';kctx.fillStyle='#c5c4b9';for(let i=0;i<5;i++)for(let j=0;j<13;j++){kctx.fillText(rows[i][j]?.toUpperCase()||'',j*32+16,i*32+16);}const keyTexture=new T.CanvasTexture(keyCanvas);keyTexture.colorSpace=T.SRGBColorSpace;const labelMat=new T.MeshBasicMaterial({map:keyTexture});for(let i=0;i<5;i++)for(let j=0;j<13;j++){const k=box(keyMat,(j-6)*.069,.956,-1.29+i*.068,.059,.011,.054);keys.push(k);if(i===4&&j!==6){k.visible=false;continue;}if(i===4&&j===6)k.scale.x=5.4;const geo=new T.PlaneGeometry(.052,.046);const uv=geo.attributes.uv;for(let n=0;n<uv.count;n++)uv.setXY(n,(j+uv.getX(n))/13,(4-i+uv.getY(n))/5);const label=new T.Mesh(geo,labelMat);label.position.y=.007;label.rotation.x=-Math.PI/2;k.add(label);}
 // Continuous low-poly hands: connected forearm, wrist and articulated fingers.
 const skin=painted('#9b755d','skin'),nail=material(0xa88773),sleeve=painted('#35444a','cloth'),cuff=material(0x26373a);
 const hands=[],Y=new T.Vector3(0,1,0);
 function limb(parent,mat,r0,r1){const o=new T.Mesh(new T.CylinderGeometry(r1,r0,1,6),mat);parent.add(o);return o;}
 function connect(o,a,b){const d=new T.Vector3().subVectors(b,a);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(Y,d.clone().normalize());o.scale.set(1,Math.max(.001,d.length()),1);}
 function digit(parent,r0,r1,len){const o=limb(parent,skin,r0,r1);connect(o,new T.Vector3(),new T.Vector3(0,0,-len));return o;}
 function palmMesh(parent){
  const v=[],uv=[],rings=[[.008,.032,.020],[-.029,.041,.024],[-.071,.044,.018],[-.083,.037,.014]];
  const pts=rings.map(([z,rx,ry])=>Array.from({length:6},(_,j)=>{const a=(j+.5)*Math.PI/3;return [Math.cos(a)*rx,Math.sin(a)*ry,z];}));
  const tri=(a,b,c)=>{for(const p of [a,b,c]){v.push(...p);uv.push(.5+p[0]*7,.5+p[2]*6);}};
  for(let q=0;q<pts.length-1;q++)for(let j=0;j<6;j++){const k=(j+1)%6;tri(pts[q][j],pts[q+1][j],pts[q+1][k]);tri(pts[q][j],pts[q+1][k],pts[q][k]);}
  for(let j=1;j<5;j++){tri(pts[0][0],pts[0][j],pts[0][j+1]);tri(pts.at(-1)[0],pts.at(-1)[j+1],pts.at(-1)[j]);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();const mat=skin.clone();mat.side=T.DoubleSide;parent.add(new T.Mesh(geo,mat));
 }
 for(const side of [-1,1]){
  const arm=new T.Group(),hand=new T.Group();scene.add(arm,hand);palmMesh(hand);
  const upper=limb(arm,sleeve,.072,.058),fore=limb(arm,sleeve,.058,.041),wrist=limb(arm,skin,.034,.031),band=limb(arm,cuff,.046,.043);
  const digits=[];
  for(let j=0;j<4;j++){const root=new T.Group();root.position.set((j-1.5)*.022,0,-.076);hand.add(root);const len=[.040,.048,.052,.043][side<0?j:3-j];digit(root,.010,.0085,len*.58);const tip=new T.Group();tip.position.z=-len*.58;root.add(tip);digit(tip,.0085,.0065,len*.42);box(nail,0,.007,-len*.26,.011,.002,.012,tip);const end=new T.Object3D();end.position.set(0,-.003,-len*.42);tip.add(end);digits.push({root,tip,len,end});}
  const thumb=new T.Group();thumb.position.set(-side*.034,-.008,-.025);thumb.rotation.y=-side*.78;hand.add(thumb);digit(thumb,.014,.009,.032);const thumbTip=new T.Group();thumbTip.position.z=-.032;thumb.add(thumbTip);digit(thumbTip,.009,.0065,.021);hands.push({side,arm,hand,upper,fore,wrist,band,digits,thumb,thumbTip});
 }
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth01=x=>{x=clamp(x);return x*x*(3-2*x);};
 function curl(h,amount){for(const {root,tip} of h.digits){root.rotation.x=-.12-amount*.85;tip.rotation.x=-.18-amount*.65;}h.thumb.rotation.x=-.12-amount*.4;h.thumbTip.rotation.x=-.15-amount*.5;}
 function armPose(h){
  const wrist=h.hand.position.clone(),shoulder=new T.Vector3(h.side*.32,.90,-.28);
  const d=wrist.clone().sub(shoulder),len=d.length(),axis=d.clone().normalize(),a=.39,b=.46;
  const reach=Math.min(len,a+b-.002),along=(a*a-b*b+reach*reach)/(2*Math.max(.01,reach)),bend=Math.sqrt(Math.max(.001,a*a-along*along));
  const pole=new T.Vector3(h.side*.8,-.65,.2);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,bend);
  const cuffAt=wrist.clone().lerp(elbow,.15),cuffBack=wrist.clone().lerp(elbow,.21);
  connect(h.upper,shoulder,elbow);connect(h.fore,elbow,cuffAt);connect(h.band,cuffBack,cuffAt);connect(h.wrist,cuffAt,wrist);
 }
 function findKey(ch){if(ch===' ')return 4*13+6;for(let row=0;row<4;row++){const col=rows[row].indexOf(ch);if(col>=0)return row*13+col;}return 4*13+6;}
 function typeHands(time,typing,typed,query,stroke){
  for(const key of keys)key.position.y=.956;
  const ch=(query[typed]||' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),index=findKey(ch),col=index%13,side=col<6?-1:1;
  const press=typing?Math.pow(Math.sin(Math.PI*clamp(stroke)),2):0;
  if(typing)keys[index].position.y=.956-.006*press;
  for(const h of hands){
   const active=typing&&side===h.side,finger=h.side<0?Math.max(0,Math.min(3,col-2)):Math.max(0,Math.min(3,col-7));
   const relax=1-keyboardView,rest=new T.Vector3(h.side*.19,.993,-.91+.22*relax);
   h.hand.rotation.set(-.04,h.side*.055,h.side*.025);curl(h,.06);
   if(active){
    const k=keys[index],d=h.digits[finger];
    d.root.rotation.x=-.10-.25*press;d.tip.rotation.x=-.08-.16*press;
    h.hand.position.set(0,0,0);h.hand.updateMatrixWorld(true);const offset=d.end.getWorldPosition(new T.Vector3());
    const goal=new T.Vector3(k.position.x,.978-.013*press,k.position.z).sub(offset);
    const weight=smooth01(stroke/.27)*(1-smooth01((stroke-.72)/.28));
    h.hand.position.copy(rest).lerp(goal,weight);
   }else{h.hand.position.copy(rest);h.hand.position.y+=.004*Math.sin(time*1.7+h.side);}
   armPose(h);
  }
 }
 box(black,0,.942,-.79,.34,.012,.15);box(material(0x777a75),0,.949,-.79,.27,.002,.11);for(let q=0;q<2;q++)box(metal,-.065+q*.13,.952,-.712,.115,.004,.023);box(material(0x699060),.48,.939,-.69,.024,.005,.009);
 const lid=new T.Group();lid.position.set(0,.91,-1.36);lid.rotation.x=-.10;scene.add(lid);
 box(black,0,.39,0,1.12,.77,.065,lid);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const screen=new T.Mesh(new T.PlaneGeometry(1.06,.66),new T.MeshBasicMaterial({map:tex}));screen.position.set(0,.4,.036);screen.material.userData.keepReadable=true;screen.material.toneMapped=false;lid.add(screen);
 box(black,0,.75,.037,.022,.012,.012,lid);
 const clip=createEvidenceClip();const videoMat=new T.ShaderMaterial({uniforms:{tape:{value:clip.texture},time:{value:0}},vertexShader:'varying vec2 vUV; void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D tape;uniform float time;varying vec2 vUV;void main(){vec2 uv=vUV;float line=sin(uv.y*1230.);float tear=step(.97,sin(uv.y*42.+time*5.))*step(.94,sin(time*2.6));uv.x+=tear*.018;vec3 c=texture2D(tape,uv).rgb;c*=.89+.09*line;c+=fract(sin(dot(uv+time,vec2(12.9898,78.233)))*43758.5453)*.035;c*=1.-length((uv-.5)*vec2(1.,.75))*.55;if(time>13.1)c*=max(0.,1.-(time-13.1)*2.);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
 const video=new T.Mesh(new T.PlaneGeometry(1.06*874/1024,.66*386/640),videoMat);video.position.set(0,.4+(320-341)*.66/640,.039);lid.add(video);video.visible=false;
 const light=new T.PointLight(0xabc5df,1.15,2.6,1.8);light.position.set(0,1.25,-1.05);scene.add(light);
 box(paper,-.94,.87,-.84,.44,.035,.34);box(fabric,-.94,.893,-.84,.40,.018,.30);
 for(let i=0;i<5;i++)box(paper,-.94,.905,-.95+i*.055,.29,.003,.009);
 // The camera on the desk becomes the camera carried out of the room.
 const mug=new T.Mesh(new T.CylinderGeometry(.075,.065,.14,16),material(0x9b8e72));mug.position.set(.84,.92,-.65);scene.add(mug);
 box(black,2.2,1.8,-2.66,1.4,1.25,.08);const nightCanvas=document.createElement('canvas');nightCanvas.width=256;nightCanvas.height=256;const nx=nightCanvas.getContext('2d');const ng=nx.createLinearGradient(0,0,0,256);ng.addColorStop(0,'#192c44');ng.addColorStop(1,'#485256');nx.fillStyle=ng;nx.fillRect(0,0,256,256);nx.fillStyle='#18252d';for(let j=0;j<8;j++){let x=j*37-5;nx.fillRect(x,150-j%3*15,41,120);nx.beginPath();nx.moveTo(x-4,155-j%3*15);nx.lineTo(x+22,128-j%3*15);nx.lineTo(x+47,155-j%3*15);nx.fill();}for(let j=0;j<4;j++){nx.fillStyle='#b59c6b';nx.fillRect(j*58+10,184+j%2*14,5,7);}const nt=new T.CanvasTexture(nightCanvas);nt.colorSpace=T.SRGBColorSpace;box(new T.MeshBasicMaterial({map:nt}),2.2,1.8,-2.59,1.26,1.11,.01);
 box(wood,2.2,1.8,-2.55,.06,1.17,.04);box(wood,2.2,1.8,-2.55,1.3,.06,.04);
 box(fabric,-2.3,.32,-1.9,1.2,.53,1.85);box(paper,-2.3,.63,-2.25,1.03,.16,.47);
 scene.add(new T.HemisphereLight(0x9aaebe,0x554439,.67));const lamp=new T.PointLight(0xe8c59a,6.1,5,1.8);lamp.position.set(-1.15,1.65,-1.2);scene.add(lamp);
 box(black,-1.25,1.10,-1.2,.045,.53,.045);const shade=new T.Mesh(new T.CylinderGeometry(.10,.20,.18,12,1,true),new T.MeshStandardMaterial({color:0x3d413a,side:T.DoubleSide,roughness:1}));shade.position.set(-1.15,1.48,-1.2);scene.add(shade);
 // A lived-in room: curtain, pinboard, bookshelf, gear and practical lighting.
 const curtain=painted('#4b4d42','cloth');for(const side of [-1,1])for(let j=0;j<7;j++){const x=2.2+side*(.39+j*.065);const fold=new T.Mesh(new T.CylinderGeometry(.048,.055,1.40,5),curtain);fold.position.set(x,1.8,-2.48+Math.sin(j*1.8)*.04);scene.add(fold);}
 const boardCanvas=document.createElement('canvas');boardCanvas.width=512;boardCanvas.height=384;const bc=boardCanvas.getContext('2d');bc.fillStyle='#77624b';bc.fillRect(0,0,512,384);let br=19;for(let j=0;j<3800;j++){br=(br*1664525+1013904223)>>>0;bc.fillStyle=j%2?'#3b312c45':'#b69a7140';bc.fillRect(br%512,(br>>>9)%384,2,2);}
 const documents=[['CASO 04','Estrada do interior'],['12/08/14','Fita com ruído'],['ROTA','Curitiba → Belém'],['NÃO PUBLICAR','Sem autorização'],['PILHAS','Comprar 4 unidades']];
 for(let j=0;j<documents.length;j++){const px=26+(j%3)*155,py=27+Math.floor(j/3)*165;bc.save();bc.translate(px+65,py+50);bc.rotate((j%3-1)*.09);bc.fillStyle='#c4b79a';bc.fillRect(-65,-50,130,100);bc.fillStyle='#443d33';bc.font='bold 13px monospace';bc.fillText(documents[j][0],-55,-24);bc.font='11px monospace';bc.fillText(documents[j][1],-55,-5);for(let k=0;k<3;k++)bc.fillRect(-52,12+k*8,76-k*7,1);bc.fillStyle='#8f3b32';bc.beginPath();bc.arc(0,-46,4,0,Math.PI*2);bc.fill();bc.restore();}
 const boardTex=new T.CanvasTexture(boardCanvas);boardTex.colorSpace=T.SRGBColorSpace;const board=box(new T.MeshStandardMaterial({map:boardTex,roughness:1}),-1.75,1.77,-2.64,1.46,1.10,.035);
 const frameMat=material(0x362d24);for(const x of [-2.49,-1.01])box(frameMat,x,1.77,-2.60,.045,1.15,.05);for(const y of [1.20,2.34])box(frameMat,-1.75,y,-2.60,1.52,.045,.05);
 box(wood,3.04,.62,-1.78,.95,1.23,.50);for(const y of [.25,.66,1.02]){box(wood,3.04,y,-1.52,.9,.05,.45);for(let j=0;j<5;j++)box(material([0x665741,0x40504b,0x493c37][j%3]),2.74+j*.13,y+.13,-1.48,.10,.22,.22);}
 const bag=new T.Group();bag.position.set(1.10,.86,-.80);scene.add(bag);const bagMat=painted('#393d35','cloth');box(bagMat,0,.13,0,.36,.27,.24,bag);box(black,0,.25,0,.37,.034,.25,bag);for(const side of [-1,1])box(black,side*.115,.14,.13,.035,.25,.03,bag);
 const recorder=new T.Group();recorder.position.set(.92,.92,-.52);scene.add(recorder);box(black,0,0,0,.16,.045,.085,recorder);box(material(0x526350),0,.024,-.012,.09,.003,.04,recorder);box(material(0x9b4138),.045,.027,.022,.016,.005,.016,recorder);
 const camcorder=new T.Group();camcorder.position.set(1.0,.96,-1.17);scene.add(camcorder);
 box(black,0,0,0,.24,.15,.32,camcorder);box(metal,-.075,.015,.01,.10,.125,.26,camcorder);
 const lens=new T.Mesh(new T.CylinderGeometry(.073,.073,.09,12),black);lens.rotation.x=Math.PI/2;lens.position.set(0,0,-.18);camcorder.add(lens);
 const glassLens=new T.Mesh(new T.CylinderGeometry(.053,.053,.008,12),material(0x40545c));glassLens.rotation.x=Math.PI/2;glassLens.position.set(0,0,-.23);camcorder.add(glassLens);
 box(black,0,.12,.02,.12,.035,.23,camcorder);for(const z of [-.07,.11])box(black,0,.08,z,.055,.09,.045,camcorder);box(material(0x6b8179),-.126,.015,.04,.004,.073,.12,camcorder);box(material(0x9c4339),.085,.077,.085,.025,.009,.025,camcorder);box(material(0xd8d3b9),.119,-.047,.045,.006,.035,.13,camcorder);
 for(let j=0;j<3;j++){box(black,-.65+j*.13,.89,-.56,.11,.035,.075);box(metal,-.65+j*.13,.909,-.56,.07,.003,.04);}
 const rust=material(0x69594b),ivory=material(0xc2bca4);const wallClock=new T.Group();wallClock.position.set(.75,2.35,-2.64);scene.add(wallClock);wallClock.add(new T.Mesh(new T.CircleGeometry(.19,12),ivory));for(let q=0;q<12;q++){const a=q*Math.PI/6;const tick=box(rust,Math.sin(a)*.16,Math.cos(a)*.16,.006,.012,.029,.009,wallClock);tick.rotation.z=-a;}box(black,-.04,.045,.014,.014,.14,.012,wallClock).rotation.z=.72;box(black,.02,-.025,.017,.018,.09,.012,wallClock).rotation.z=-2.25;
 const mugRing=new T.Mesh(new T.TorusGeometry(.044,.012,5,8),material(0x9b8e72));mugRing.position.set(.923,.93,-.65);scene.add(mugRing);
 for(let q=0;q<3;q++){const v=box(paper,-.73-q*.035,.884+q*.006,-1.41+q*.033,.35,.006,.20);v.rotation.y=.12-q*.11;}box(material(0x9b7442),-.81,.91,-1.24,.018,.018,.22).rotation.y=.72;
 box(material(0x3f4543),1.18,.89,-1.39,.20,.065,.13);box(paper,1.18,.925,-1.39,.15,.003,.08);box(fabric,-2.9,1.10,-.85,.62,.72,.11).rotation.y=.26;
 const flash=new T.PointLight(0xb5c6d5,0,4,2);flash.position.set(2.2,1.8,-2.5);scene.add(flash);

 // Interface e arte próprias, sem depender de marcas ou imagens externas.
 const art=document.createElement('canvas');art.width=480;art.height=560;const ax=art.getContext('2d');
 let seed=27;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 function horrorArt(){const g=ax.createRadialGradient(250,190,10,240,300,350);g.addColorStop(0,'#858d76');g.addColorStop(.48,'#364239');g.addColorStop(1,'#111813');ax.fillStyle=g;ax.fillRect(0,0,480,560);
 for(let i=0;i<28;i++){const x=random()*480,w=8+random()*22;ax.fillStyle=i%2?'#26332a':'#18251e';ax.beginPath();ax.moveTo(x,0);ax.lineTo(x+w,0);ax.lineTo(x+w*.5+20,560);ax.lineTo(x-12,560);ax.fill();}
 ax.fillStyle='#141c18';ax.beginPath();ax.moveTo(242,117);ax.bezierCurveTo(195,110,178,152,185,212);ax.lineTo(138,279);ax.lineTo(63,415);ax.lineTo(105,410);ax.lineTo(147,337);ax.lineTo(108,455);ax.lineTo(166,395);ax.lineTo(194,318);ax.lineTo(181,484);ax.lineTo(218,533);ax.lineTo(273,525);ax.lineTo(295,479);ax.lineTo(288,313);ax.lineTo(332,405);ax.lineTo(402,459);ax.lineTo(346,336);ax.lineTo(422,414);ax.lineTo(356,280);ax.lineTo(299,212);ax.bezierCurveTo(307,148,283,111,242,117);ax.fill();
 for(let i=0;i<85;i++){const side=i%2?1:-1,x=240+side*(40+random()*120),y=245+random()*160;ax.strokeStyle=i%3?'#242c25':'#44483b';ax.lineWidth=2+random()*7;ax.beginPath();ax.moveTo(x,y);ax.quadraticCurveTo(x+side*10,y+30,x+side*(15+random()*35),y+50+random()*48);ax.stroke();}
 ax.fillStyle='#a29f87';ax.beginPath();ax.moveTo(220,153);ax.lineTo(249,139);ax.lineTo(276,160);ax.lineTo(269,212);ax.lineTo(248,237);ax.lineTo(228,215);ax.lineTo(207,190);ax.closePath();ax.fill();ax.fillStyle='#31352c';ax.fillRect(215,169,23,15);ax.fillRect(251,168,22,16);ax.fillStyle='#c4c6a8';ax.fillRect(224,175,4,3);ax.fillRect(259,175,4,3);ax.fillStyle='#191f18';ax.beginPath();ax.moveTo(237,195);ax.lineTo(255,194);ax.lineTo(249,224);ax.closePath();ax.fill();
 for(let i=0;i<18000;i++){ax.fillStyle=random()>.5?'rgba(215,214,190,.055)':'rgba(0,0,0,.12)';ax.fillRect(random()*480,random()*560,1+random()*3,1+random()*2);}
 ax.fillStyle='#e1d9bd';ax.font='15px monospace';ax.fillText('ARQUIVO ILUSTRADO / RECONSTITUIÇÃO',15,539);}
 horrorArt();
 let last=-1;function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}function label(s,x,y,size=20,c='#26313b',bold=false){ctx.fillStyle=c;ctx.font=(bold?'bold ':'')+size+'px Arial';ctx.fillText(s,x,y);}
 function wrap(s,x,y,w,size=20,c='#30363c'){ctx.font=size+'px Arial';let l='';for(const word of s.split(' ')){if(ctx.measureText(l+word).width>w&&l){label(l,x,y,size,c);y+=size+5;l='';}l+=word+' ';}label(l,x,y,size,c);return y+size+5;}
 function tab(s,x,active){rect(x,0,195,38,active?'#f4f4f0':'#c5c9ca');label(s,x+15,25,15);}
 function thumb(x,y,w,h,n){
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();rect(x,y,w,h,['#47574b','#576253','#414a56'][n%3]);rect(x,y+h*.57,w,h*.43,['#433a2d','#343c2a','#292b30'][n%3]);
 if(n===0){rect(x+w*.22,y+h*.42,w*.61,h*.38,'#8c795c');ctx.fillStyle='#3b342b';ctx.beginPath();ctx.moveTo(x+w*.12,y+h*.44);ctx.lineTo(x+w*.53,y+h*.12);ctx.lineTo(x+w*.91,y+h*.44);ctx.fill();rect(x+w*.56,y+h*.53,w*.14,h*.27,'#242723');rect(x+w*.31,y+h*.52,w*.13,h*.17,'#4c5145');}
 else if(n===1){for(let j=0;j<7;j++){const xx=x+w*(.06+j*.145);rect(xx,y+h*.07,w*.034,h*.9,'#30372c');ctx.fillStyle='#354537';ctx.beginPath();ctx.moveTo(xx-w*.15,y+h*.36);ctx.lineTo(xx+w*.17,y+h*.05);ctx.lineTo(xx+w*.24,y+h*.43);ctx.fill();}ctx.fillStyle='#a39a74';ctx.beginPath();ctx.moveTo(x+w*.38,y+h);ctx.lineTo(x+w*.56,y+h*.51);ctx.lineTo(x+w*.63,y+h);ctx.fill();}
 else{rect(x+w*.13,y+h*.23,w*.68,h*.57,'#554d40');rect(x+w*.28,y+h*.34,w*.30,h*.46,'#171a19');rect(x+w*.31,y+h*.37,w*.24,h*.40,'#303832');rect(x+w*.66,y+h*.51,w*.10,h*.22,'#a69163');}
 rect(x+w-47,y+h-20,44,17,'#101310');label(['12:41','08:25','16:08'][n%3],x+w-44,y+h-7,12,'#fff');ctx.restore();
 }
 function draw(stage,typed){
 const code=(stage===3||stage===2||stage===6||stage===8)?stage*1000+typed:stage*1000;if(last===code)return;last=code;
 rect(0,0,1024,640,'#d9ded8');rect(0,0,1024,38,'#b8bec1');tab('Vidiário',10,stage<3);if(stage>=3)tab('Buscai — pesquisa',210,true);
 rect(0,38,1024,44,'#e4e7e7');label('‹   ›   ↻',16,67,23,'#606b72');rect(105,46,899,28,'#fff');label(stage<3?'vidiario.local/canal/rastro-noturno':'buscai.local/pesquisa',120,66,16,'#555e63');
 if(stage<3){
 rect(0,82,1024,64,'#fff');rect(20,98,38,30,'#ae493e');ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(34,104);ctx.lineTo(34,121);ctx.lineTo(48,112);ctx.fill();label('Vidiário',66,121,27,'#242b2c',true);rect(285,98,448,34,'#eceeed');label('Pesquisar vídeos',300,121,16,'#737b7c');label('●',914,119,22,stage===1?'#b33a37':'#5a6261');label('RN',966,119,19,'#293a35',true);
 rect(0,146,177,494,'#e8eae7');['Início','Meu canal','Inscrições','Mensagens','Histórico'].forEach((v,i)=>{if(i===1)rect(0,161+i*48,177,43,'#d4dad5');label(v,20,190+i*48,18);});
 rect(192,159,812,105,'#26382f');label('RASTRO NOTURNO',217,207,35,'#e4e5d5',true);label('Causos, viagens e mistérios do Brasil',219,240,20,'#b8c3b7');
 label('Rastro Noturno',204,304,28,'#20292a',true);label('1.284 inscritos  ·  3 vídeos',205,332,18,'#606968');label('Envios recentes',205,377,22,'#303b3d',true);
 ['A casa no fim da estrada','O ruído no matagal','Uma noite sem luz'].forEach((v,i)=>{const x=202+i*270;thumb(x,394,253,135,i);label(v,x,553,17,'#303536',true);label(['6,2 mil visualizações','3,8 mil visualizações','9,1 mil visualizações'][i],x,576,15,'#737a78');});
 if(stage===1){rect(563,150,438,130,'#27352d');label('NOVA MENSAGEM  •  AGORA',582,180,17,'#d9c9a2',true);label('@ribeiro_do_norte',582,212,23,'#fff',true);label('Você ainda não fez esta viagem.',582,246,19,'#e1e6da');}
 if(stage===2){rect(177,146,847,494,'#202a28');rect(215,176,773,419,'#f2f3ed');label('Mensagens  /  @ribeiro_do_norte',240,215,24,'#27342f',true);label('23:18  •  Pará',240,246,17,'#687471');rect(239,266,715,238,'#e0e6dd');let y=299;for(const line of ['Elias deixou uma fita de 2008 em São Jerônimo.','Ela mostra a sua chegada à nossa comunidade.','A viagem ainda não aconteceu. Veja a câmera.','Não escute o segundo chamado.','Raimundo vai estar esperando no trapiche.']){label(line,258,y,24,'#17241d');y+=33;}rect(258,466,660,30,'#bac9bb');label('▸  SESSAO_2008.avi   ·   00:15   ·   recebido',270,487,17,'#334b3e',true);rect(240,526,714,52,'#fff');label('Eu: '+reply.slice(0,typed)+(typed<reply.length?'|':''),255,558,20,'#315544',false);}
 }else{
 label('Buscai',32,129,36,'#386953',true);rect(210,94,774,51,'#fff');label(legend.query.slice(0,typed),229,127,24);label('⌕',947,127,25,'#3b6654');label('Todos     Imagens     Notícias     Mapas',32,179,19,'#596c65');rect(30,188,958,2,'#d6dad5');
 if(stage===4){label('Resultados de pesquisa  ·  Tradição oral',32,220,16,'#737b75');const results=[['Arquivo do Norte / relato de 2008','A mulher que voltou para cobrar','Depoimento de uma família ribeirinha. Um assobio perto da janela, uma promessa de fumo e uma visita na manhã seguinte.'],['Caderno de causos amazônicos','Por que ninguém responde ao assobio?',legend.facts[2]+' '+legend.facts[3]],['Relatos da região Norte','Comunidades ribeirinhas e suas histórias','Versões diferentes atravessam gerações. Relatos não são comprovação de eventos sobrenaturais.']];let y=259;for(const r of results){label(r[0],32,y,15,'#60746a');label(r[1],32,y+29,24,'#345d89',true);wrap(r[2],32,y+57,580,19);y+=116;}rect(651,210,344,395,'#e6e7df');ctx.drawImage(art,661,220,324,342);label('Matinta Pereira — arte fictícia',662,586,17,'#354138',true);}
 if(stage===4){rect(30,608,961,26,'#345a45');label('Abrir resultado: Arquivo do Norte / relato de 2008',45,627,15,'#fff',true);}
 }
 if(stage===6){rect(0,82,1024,558,'#171c1b');label('sessao_09-09-2008.avi',28,123,24,'#d9dcd2',true);rect(75,148,874,386,'#080c0b');ctx.save();ctx.beginPath();ctx.rect(75,148,874,386);ctx.clip();ctx.drawImage(art,310+Math.sin(typed*.27)*18,141+Math.sin(typed*.41)*7,392,414);if(typed>12&&typed<19){rect(80,246+(typed%4)*40,865,3,'rgba(180,205,176,.28)');rect(85,345,860,4,'rgba(10,15,13,.7)');}ctx.restore();rect(75,148,874,386,'rgba(3,7,6,.63)');for(let j=0;j<60;j++)rect(75,148+j*6,874,1,'rgba(170,190,170,.09)');label('CAM 02   02:13:'+String(8+Math.floor(typed/5)).padStart(2,'0'),96,180,20,'#c3c9b4');label('● REC',836,180,19,'#b44c41');rect(75,546,874,8,'#384740');rect(75,546,Math.min(874,typed*874/75),8,'#b7ba9b');label('Vídeo recebido · arquivo parcialmente corrompido',77,586,19,'#c7c9bb');label(typed>55?'Há um quadro depois do fim da gravação.':'Último trecho recuperado · microfone saturado',77,614,20,'#b2b5a8');}
 if(stage===8){rect(0,38,1024,44,'#e4e7e7');rect(105,46,899,28,'#fff');label('arquivo-do-norte.local/relatos/2008/matinta',120,66,18,'#40484b');rect(0,82,1024,558,'#d7d1c2');rect(0,82,1024,65,'#252d28');label('ARQUIVO DO NORTE',38,124,32,'#ece1c5',true);label('Relatos / Pará / 2008',40,176,19,'#5b5c53');label('A mulher que voltou para cobrar',40,219,34,'#292c29',true);label('Depoimento anônimo · 09/09/2008',41,247,18,'#605b50');const passages=['Meu pai dizia que não era pra sair quando ouvisse o assobio. Naquela noite o cachorro se escondeu debaixo da cama.','O som parou quando minha mãe prometeu fumo. De manhã, uma velha bateu na porta. Sabia exatamente o que minha mãe tinha prometido.','Outro morador não teve a mesma sorte. Encontraram a oferenda no quintal, ainda embrulhada.'];let yy=286;for(const p of passages){yy=wrap(p,42,yy,600,23,'#383a34')+12;}rect(687,184,300,390,'#b4ada0');ctx.drawImage(art,697,194,280,326);label('Relato não confirmado',704,550,17,'#565047');rect(40,581,944,43,'#392d29');label('Comentário arquivado: “O segundo assobio veio de dentro da casa.”',53,609,20,'#f1e3cc');}
 if(stage===7){rect(0,82,1024,558,'#ddd9cc');label('CADERNO DE CAMPO',38,132,34,'#32382f',true);label('17 de agosto de 2014 / São Jerônimo, Pará',40,170,21,'#5b6253');const notes=['• Elias guardou uma fita de 2008. Desapareceu em 2014.','• A gravação mostra uma viagem que ainda não fiz.','• A câmera tem a mesma marca na bateria que a minha.','• O assobio surge primeiro na mata, depois atrás da câmera.','• Procurar Raimundo e a antiga sala de projeção.'];let y=223;for(const n of notes){y=wrap(n,45,y,875,24,'#333b32')+16;}label('Não publicar o endereço.',42,586,23,'#8a443c',true);}
 tex.needsUpdate=true;
 }
 const reply='Me passa o contato do barqueiro?';
 function update(time){if(time<.05){keyboardView=0;lastUpdate=time;for(const h of hands){h.hand.position.set(h.side*.19,.993,-.69);}}const stage=time<3?0:time<7?1:time<19?2:time<34?6:time<40?3:time<46?4:time<64?8:7;
 const typing=(stage===3&&time<34+legend.query.length/6)||(stage===2&&time>=12.7&&time<12.7+reply.length/6.4),query=stage===2?reply:legend.query,typed=stage===2?Math.max(0,Math.min(reply.length,Math.floor((time-12.7)*6.4))):stage===3?Math.max(0,Math.min(legend.query.length,Math.floor((time-34)*6))):stage===6?Math.floor((time-19)*5):legend.query.length;
 draw(stage,stage===4?legend.query.length:typed);video.visible=stage===6;videoMat.uniforms.time.value=time-19;typeHands(time,typing,typed,query,Math.max(0,stage===2?(time-12.7)*6.4:(time-34)*6)%1);
 const smooth=(a,b)=>{const p=Math.max(0,Math.min(1,(time-a)/(b-a)));return p*p*(3-2*p);};
 const approach=smooth(0,3),typingView=typing?1:0,dt=Math.max(0,Math.min(.1,time-lastUpdate));lastUpdate=time;keyboardView+=(typingView-keyboardView)*(1-Math.exp(-dt*7));
 const read=(smooth(7,8.8)*(1-smooth(13,14)))+.66*smooth(19,21)*(1-smooth(32,34))+.82*smooth(40,42)*(1-smooth(64,65));
 const close=smooth(69,72.2),reach=smooth(67.5,69),take=smooth(74,75.5),lift=smooth(75.5,77.8);
 const fit=Math.max(.96,1.39/Math.max(.65,camera.aspect));const lookGear=smooth(72.4,74),stand=smooth(77.8,79.5),windowGlance=smooth(29.6,30.7)*(1-smooth(31.8,33.6))+.54*smooth(60.4,61.5)*(1-smooth(62.4,64));
 camera.position.set(.12*(1-approach)+Math.sin(time*.7)*.004+.26*lookGear,1.49-.09*approach+.105*keyboardView+.12*lookGear+.29*stand,.31-(.25-(fit-.96)*.6)*approach+.10*keyboardView-.20*read+.12*lookGear+.36*stand);
 camera.lookAt(.82*lookGear+.009*Math.sin(time*.68)+2.12*windowGlance,1.30-.28*keyboardView-.34*close-.10*lookGear+.22*stand+.006*Math.sin(time*1.4)+.35*windowGlance,-1.30+.33*lookGear-.90*windowGlance);camera.rotateZ(.003*Math.sin(time*.83)+.005*keyboardView*Math.sin(time*1.5));
 lid.rotation.x=-.10+close*(Math.PI/2+.10);
 camcorder.position.set(1.0-.54*lift,.96+.34*lift,-1.17+.87*lift);camcorder.rotation.set(-.16*lift,-.38*lift,0);camcorder.visible=time<78.8;
 light.intensity=1.15*(1-close);flash.intensity=0;
 for(const h of hands){
  h.hand.visible=h.arm.visible=true;
  const retract=smooth(17.8,19)*(1-smooth(32.8,34))+smooth(39.5,41)*(1-smooth(66,67.5));
  if(!typing){h.hand.position.y-=.10*retract;h.hand.position.z+=.14*retract;if(time>27&&time<33.6){const p=smooth(27,28.1)*(1-smooth(32.2,33.6));h.hand.position.x+=h.side*.10*p;h.hand.position.z+=.11*p;curl(h,.25*p);}}
  if(time>=67.5&&h.side===-1){const u=smooth(67.5,69.3);h.hand.position.set(-.19-.08*u,.99-.20*u,-.69+.25*u);curl(h,.18);if(u>.98)h.hand.visible=h.arm.visible=false;}
  if(h.side===1&&time>=67.5&&time<73.2){
   const edge=new T.Vector3(.27,.75,.05);lid.updateMatrixWorld(true);lid.localToWorld(edge);
   h.hand.position.set(.20,.99,-.69).lerp(edge.add(new T.Vector3(0,.025,.085)),reach);
   h.hand.rotation.set(-.18+lid.rotation.x*.65,-.12,0);curl(h,.18+.45*reach);
  }
  if(h.side===1&&time>=73.2){
   const u=smooth(73.2,74.0),target=new T.Vector3(.13,-.015,.08);camcorder.updateMatrixWorld(true);camcorder.localToWorld(target);
   const neutral=new T.Vector3(.35,.98,-.61);
   h.hand.position.copy(neutral).lerp(target,take);h.hand.rotation.set(.10,-.48,0);curl(h,.16+.63*take);
   if(time<74){const edge=new T.Vector3(.27,.75,.05);lid.localToWorld(edge);h.hand.position.copy(edge.add(new T.Vector3(0,.025,.085))).lerp(neutral,u);}
   if(time>=78.8){h.hand.position.y-=.32*smooth(78.8,79.5);h.hand.visible=h.arm.visible=time<79.45;}
  }
  if(h.hand.visible)armPose(h);
 }

 }
 let keyboardView=0,lastUpdate=0;
 return {scene,camera,update,renderEvidence(renderer,time){if(video.visible)clip.render(renderer,Math.max(0,time-19));}};
}
