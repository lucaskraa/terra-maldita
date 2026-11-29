import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.92,flatShading:false});
const sphere=new T.SphereGeometry(1,16,12), cube=new T.BoxGeometry(1,1,1);
const faceGeo=new T.LatheGeometry([new T.Vector2(0,-.20),new T.Vector2(.055,-.19),new T.Vector2(.10,-.145),new T.Vector2(.126,-.09),new T.Vector2(.141,-.025),new T.Vector2(.145,.045),new T.Vector2(.139,.105),new T.Vector2(.114,.16),new T.Vector2(.065,.19),new T.Vector2(0,.20)],24);
const shirtGeo=new T.LatheGeometry([new T.Vector2(0,-.36),new T.Vector2(.20,-.36),new T.Vector2(.22,-.29),new T.Vector2(.205,-.16),new T.Vector2(.225,.05),new T.Vector2(.255,.23),new T.Vector2(.19,.31),new T.Vector2(.095,.36),new T.Vector2(0,.36)],16);
function clothTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b8b6ad';x.fillRect(0,0,128,128);for(let i=0;i<1400;i++){x.fillStyle=i%2?'#dedbd2':'#777970';x.globalAlpha=.16;x.fillRect((i*73)%128,(i*37)%128,1+(i%3),2);}x.globalAlpha=.14;for(let i=0;i<128;i+=3){x.fillStyle='#555';x.fillRect(i,0,1,128);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
const weave=clothTex();
function mesh(p,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function joint(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function taper(p,m,a,b,r1,r2){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);const o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),10),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());p.add(o);return o}
const black=mat(0x151919), featherDark=mat(0x292b29), featherGray=mat(0x3d3e38), claw=mat(0x827967), eyeWhite=mat(0xc0c2ad);
const featherGeo=new T.BufferGeometry();featherGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,-.09,-.28,.03,0,-1,0,0,0,0,0,-1,0,.075,-.3,-.03],3));featherGeo.computeVertexNormals();
for(const m of [black,featherDark,featherGray])m.side=T.DoubleSide;
function feathers(p,n,length,spread=1){for(let i=0;i<n;i++){const f=i/(n-1||1);const o=mesh(p,featherGeo,i%3===0?featherGray:i%2?black:featherDark,(f-.5)*spread,0,.02*(i%3),1.15,length*(.72+.28*Math.sin(f*Math.PI)),1);o.rotation.z=(f-.5)*.65;}}
export function person({skin=0x9e7960,cloth=0x514b39,hair=0x37352d,old=false,gender='m'}={}){
 const root=new T.Group(), hips=joint(root,0,.91,0), torso=joint(hips,0,.08,0);
 const S=mat(skin),C=mat(cloth),H=mat(hair),pants=mat(0x373b36),sole=mat(0x352f28),lip=mat(0x59483e),eye=mat(0x342e27),white=mat(0xd9cdb6);
 C.map=weave;C.needsUpdate=true; pants.map=weave;pants.needsUpdate=true;
 const body=mesh(torso,shirtGeo,C,0,.25,0,1,1,.63);
 const seam=mat(new T.Color(cloth).multiplyScalar(.72));
 if(gender==='m'){mesh(torso,cube,seam,0,.22,.151,.012,.45,.012);for(let i=0;i<4;i++)mesh(torso,sphere,seam,0,.06+i*.1,.16,.013,.013,.007);mesh(torso,cube,seam,.125,.24,.151,.085,.09,.013);}
 else{for(let i=0;i<12;i++){const a=i*Math.PI/6;const o=mesh(hips,cube,seam,Math.sin(a)*.28,-.48,Math.cos(a)*.21,.012,.48,.013);o.rotation.y=a;o.rotation.z=.13*Math.sin(a);}}

 if(gender==='f')mesh(hips,new T.CylinderGeometry(.23,.36,.83,12),C,0,-.36,0,1,1,.77);
 taper(torso,S,[0,.52,0],[0,.66,0],.09,.083);
 const head=joint(torso,0,.78,0);
 mesh(head,faceGeo,S,0,0,0,1,1,.9);
 const shadow=mat(new T.Color(skin).multiplyScalar(.72)),blush=mat(new T.Color(skin).multiplyScalar(.86));
 for(const side of [-1,1]){mesh(head,sphere,blush,side*.087,-.025,.085,.051,.044,.033);mesh(head,sphere,shadow,side*.050,.019,.112,.034,.022,.016);}
 mesh(head,sphere,S,0,-.139,.059,.076,.038,.058);
 mesh(head,sphere,H,0,.095,-.045,.15,.122,.139);
 for(let j=0;j<18;j++){let a=j/18*Math.PI*2;let r=.134;const q=taper(head,H,[Math.sin(a)*r,.10,Math.cos(a)*r-.03],[Math.sin(a)*r*1.05,.155,Math.cos(a)*r*.7-.04],.013,.006);}
 if(gender==='m'&&old){const beard=mat(new T.Color(hair).multiplyScalar(.7));mesh(head,sphere,beard,0,-.117,.08,.084,.052,.05);}
 if(gender==='f'&&!old){mesh(head,sphere,H,0,.005,-.147,.095,.09,.08);}
 for(let i=0;i<9;i++){const a=Math.PI*.15+i*Math.PI*.09;const h=taper(head,H,[Math.cos(a)*.135,.09,-.04-Math.sin(a)*.06],[Math.cos(a)*.16,old?-.29:-.07,-.065-Math.sin(a)*.09],.035,.012);h.rotation.z+=.05*Math.sin(i);}
 for(const s of [-1,1]){
 mesh(head,sphere,S,s*.145,-.015,0,.034,.064,.035);
 mesh(head,sphere,white,s*.053,.025,.122,.025,.009,.011);
 mesh(head,sphere,eye,s*.053,.025,.132,.010,.010,.005);
 mesh(head,sphere,white,s*.050,.029,.136,.003,.003,.002);
 taper(head,shadow,[s*.028,.035,.13],[s*.077,.034,.112],.005,.004);
 const brow=taper(head,H,[s*.026,.054,.124],[s*.08,.065,.105],.011,.009);
 if(old){taper(head,lip,[s*.028,-.014,.123],[s*.088,-.027,.109],.004,.003);taper(head,lip,[s*.04,-.048,.12],[s*.092,-.085,.093],.004,.003);}
 }
 mesh(head,sphere,S,0,-.009,.124,.025,.055,.033);
 mesh(head,sphere,S,0,-.044,.151,.027,.021,.023);
 for(const side of [-1,1]){mesh(head,sphere,S,side*.020,-.049,.143,.016,.013,.014);mesh(head,sphere,shadow,side*.018,-.056,.151,.008,.004,.004);}
 const mouthMesh=mesh(head,sphere,lip,0,-.094,.117,.034,.006,.012);
 mesh(head,sphere,blush,0,-.103,.116,.029,.007,.009);
 if(old){for(const sy of [.09,.112,.132])taper(head,shadow,[-.060,sy,.119],[.060,sy+.005,.119],.0025,.0025);}
 const arms=[],legs=[];
 for(const s of [-1,1]){
 const a=joint(torso,s*.235,.46,0);const upper=taper(a,C,[0,0,0],[s*.05,-.29,0],.082,.067);
 const elbow=joint(a,s*.05,-.29,0);mesh(elbow,sphere,S,0,0,0,.058,.067,.054);taper(elbow,S,[0,0,0],[s*.02,-.25,.025],.049,.036);
 const hand=joint(elbow,s*.02,-.27,.025);mesh(hand,sphere,S,0,-.037,0,.045,.067,.024);
 for(let j=0;j<4;j++)taper(hand,S,[(j-1.5)*.021,-.065,0],[(j-1.5)*.024,-.13+(j===0||j===3?.02:0),.008],.011,.007);
 taper(hand,S,[-s*.034,-.025,0],[-s*.062,-.073,.012],.014,.009);
 arms.push({a,elbow,hand});
 const l=joint(hips,s*.12,0,0);taper(l,gender==='f'?S:pants,[0,0,0],[0,-.43,0],.095,.065);
 const knee=joint(l,0,-.43,0);taper(knee,gender==='f'?S:pants,[0,0,0],[0,-.4,0],.057,.04);
 mesh(knee,sphere,gender==='f'?S:sole,0,-.435,.065,.063,.043,.13);mesh(knee,cube,sole,0,-.47,.065,.12,.018,.23);legs.push({l,knee});
 }
 if(old){torso.rotation.x=.09;head.rotation.x=-.08;}
 return {root,hips,torso,head,arms,legs,body,speak(t){mouthMesh.scale.y=.006+.012*Math.abs(Math.sin(t*14));},animate(t,walk=0){mouthMesh.scale.y=.006;hips.position.y=.91+Math.sin(t*6)*.022*walk;head.rotation.y=Math.sin(t*.8)*.08;arms.forEach(({a,elbow},i)=>{a.rotation.x=Math.sin(t*6+i*Math.PI)*.32*walk+.025*Math.sin(t*1.7);elbow.rotation.x=-.12-.13*walk});legs.forEach(({l,knee},i)=>{l.rotation.x=Math.sin(t*6+i*Math.PI)*.34*walk;knee.rotation.x=Math.max(0,-Math.sin(t*6+i*Math.PI))*.4*walk;});}};
}
function wing(p,s){const a=joint(p,s*.13,.09,0),b=joint(a,s*.62,0,0);
 taper(a,black,[0,0,0],[s*.62,0,.03],.09,.055);
 taper(b,featherDark,[0,0,0],[s*.75,-.10,.03],.06,.015);
 for(let i=0;i<12;i++){let o=mesh(i<5?a:b,featherGeo,i%2?black:featherGray,s*(i<5?i*.12:(i-5)*.1),0,.01,1.3,.55+i*.045,1);o.rotation.z=s*(-.6-i*.045);o.rotation.x=-.28;}
 return {a,b,s};
}
export function matinta(){
 const root=new T.Group();const human=person({skin:0xa38973,cloth:0x38352f,hair:0xa4a099,old:true,gender:'f'});root.add(human.root);
 // Matinta humana: vestido longo, lenço nos ombros e cabelo grisalho em mechas.
 const shawl=mat(0x4b433a);const drape=new T.LatheGeometry([new T.Vector2(.33,-.80),new T.Vector2(.31,-.55),new T.Vector2(.27,-.25),new T.Vector2(.22,0)],24);
 const skirt=mesh(human.hips,drape,mat(0x35372f),0,-.02,0,1,1,.8);skirt.material.map=weave;
 const cape=mesh(human.torso,new T.SphereGeometry(1,20,12,0,Math.PI*2,0,Math.PI*.65),shawl,0,.43,-.025,.28,.19,.17);cape.material.map=weave;
 const strandMat=mat(0x88857d);for(let i=0;i<26;i++){const a=Math.PI*.18+i/25*Math.PI*1.64;const x=Math.sin(a)*.135,z=-Math.cos(a)*.135-.045;const curve=new T.CatmullRomCurve3([new T.Vector3(x,.11,z),new T.Vector3(x*1.08,-.07,z-.03),new T.Vector3(x*1.19,-.27,z-.065),new T.Vector3(x*.92,-.43-(i%3)*.02,z-.085)]);human.head.add(new T.Mesh(new T.TubeGeometry(curve,7,.008+(i%3)*.002,4,false),strandMat));}
 const emerging=human.arms.map(({a},i)=>{const q=joint(a,(i===0?-1:1)*.03,-.06,-.08);feathers(q,6,.52,.25);q.visible=false;return q;});
 const hybrid=new T.Group();root.add(hybrid);hybrid.visible=false;
 const skin=mat(0x776f61), dress=mat(0x272823),hair=mat(0x77756f),mouth=mat(0x151510);
 const trunk=joint(hybrid,0,1.48,0);trunk.rotation.x=.24;
 mesh(trunk,shirtGeo,dress,0,.12,0,.93,1.63,.72);dress.map=weave;dress.needsUpdate=true;
 mesh(trunk,new T.CylinderGeometry(.2,.33,.72,9),dress,0,-.48,0,1,1,.8);
 for(let i=0;i<7;i++){const x=(i-3)*.065;taper(trunk,skin,[x,.53,-.10],[x,.41,-.25],.027,.013);}
 for(let j=0;j<5;j++){const row=joint(trunk,0,.44-j*.17,-.17);row.rotation.x=.2;feathers(row,11,.52,.62);} for(const side of [-1,1]){const shoulder=joint(trunk,side*.22,.45,-.05);shoulder.rotation.z=side*.55;feathers(shoulder,11,.66,.46);}
 const neck=joint(trunk,0,.57,.04);taper(neck,skin,[0,0,0],[0,.34,.19],.10,.065);
 const skull=joint(neck,0,.39,.21);mesh(skull,faceGeo,skin,0,0,0,1.04,1.15,1.05);
 const hollow=mat(0x302d25),bone=mat(0xa29b83);
 for(const side of [-1,1]){
 mesh(skull,sphere,hollow,side*.095,-.034,.10,.048,.079,.034);
 taper(skull,bone,[side*.12,.018,.089],[side*.074,-.067,.137],.020,.010);
 for(let i=0;i<4;i++)taper(skull,hollow,[side*(.075+i*.014),.10,.11],[side*(.06+i*.017),-.01,.135],.002,.001);
 }
 mesh(skull,sphere,hair,0,.115,-.055,.15,.14,.12);
 for(let i=0;i<10;i++){const a=i/10*Math.PI; taper(skull,hair,[Math.cos(a)*.14,.11,-.05],[Math.cos(a)*.18,-.27,-.08-Math.sin(a)*.13],.024,.004);}
 mesh(skull,sphere,mouth,0,-.07,.13,.065,.11,.035);
 const jaw=joint(skull,0,-.095,.06);mesh(jaw,sphere,skin,0,-.085,.07,.098,.12,.09);
 const beak=mesh(skull,new T.ConeGeometry(.045,.17,7),claw,0,-.022,.18,1,1,1);beak.rotation.x=Math.PI/2+.2;
 for(let i=0;i<7;i++){let x=(i-3)*.014;const tooth=mesh(skull,new T.ConeGeometry(.007,.034,5),bone,x,-.056,.167);tooth.rotation.z=Math.PI;mesh(jaw,new T.ConeGeometry(.006,.028,5),bone,x,-.013,.143);}
 for(let j=0;j<8;j++){const a=j/8*Math.PI;const f=mesh(skull,featherGeo,black,Math.cos(a)*.12,.16,-.02,1.1,.32,1);f.rotation.z=Math.PI+(j-3.5)*.24;}
 for(const s of [-1,1]){mesh(skull,sphere,mouth,s*.067,.04,.137,.058,.06,.028);mesh(skull,sphere,eyeWhite,s*.066,.045,.159,.019,.024,.009);}
 // Irregular feather mantle: layered silhouettes and a narrow, asymmetrical head.
 for(let i=0;i<36;i++){const a=i*2.399,yy=.46-(i%9)*.095;const f=mesh(trunk,featherGeo,i%4===0?featherGray:black,Math.sin(a)*.205,yy,Math.cos(a)*.17,1.45,.36+(i%5)*.075,1);f.rotation.set(.2*Math.cos(a),a,.3*Math.sin(a));}
 const browBlack=mat(0x211f1a);for(const side of [-1,1]){taper(skull,browBlack,[side*.02,.10,.142],[side*.112,.067,.13],.024,.012);mesh(skull,sphere,black,side*.066,.045,.168,.008,.014,.007);}
 for(let i=0;i<19;i++){const a=i/18*Math.PI*2,x=Math.sin(a)*.13,z=Math.cos(a)*.14-.07;const curve=new T.CatmullRomCurve3([new T.Vector3(x,.12,z),new T.Vector3(x*1.2,-.10,z-.04),new T.Vector3(x*1.1,-.29,z-.10),new T.Vector3(x*1.45,-.50,z-.12)]);skull.add(new T.Mesh(new T.TubeGeometry(curve,6,.007,4,false),hair));}
 const arms=[],legs=[];
 for(const s of [-1,1]){
 const a=joint(trunk,s*.21,.4,0);taper(a,skin,[0,0,0],[s*.27,-.48,0],.09,.047);
 const el=joint(a,s*.27,-.48,0);taper(el,skin,[0,0,0],[s*.21,-.56,.03],.05,.025);
 const fan=joint(el,s*.10,-.07,-.03);fan.rotation.z=s*.37;feathers(fan,9,.92,.49);
 const hand=joint(el,s*.21,-.56,.03);mesh(hand,sphere,skin,0,-.045,0,.055,.105,.033);
 for(let i=0;i<4;i++){let x=(i-1.5)*.035;taper(hand,skin,[x,-.08,0],[x*1.65,-.29,.015],.016,.008);taper(hand,claw,[x*1.65,-.29,.015],[x*1.75,-.39,.09],.011,.001);}
 arms.push({a,el,fan,s});
 const l=joint(hybrid,s*.13,1.17,0);taper(l,skin,[0,0,0],[s*.12,-.51,.1],.085,.045);const k=joint(l,s*.12,-.51,.1);taper(k,skin,[0,0,0],[-s*.08,-.55,-.08],.049,.023);
 for(let i=0;i<3;i++)taper(k,claw,[-s*.08,-.55,-.08],[-s*.08+(i-1)*.09,-.56,.16],.022,.003);legs.push({l,k});
 }
 const bird=new T.Group();root.add(bird);bird.visible=false;
 const bt=joint(bird,0,.8,0);mesh(bt,sphere,black,0,0,0,.25,.38,.22);
 const bh=joint(bt,0,.31,.12);mesh(bh,sphere,featherDark,0,0,0,.21,.22,.18);
 mesh(bh,new T.ConeGeometry(.08,.22,5),claw,0,-.065,.23,1,1,1).rotation.x=Math.PI/2;
 for(const s of [-1,1]){mesh(bh,sphere,black,s*.09,.025,.145,.076,.073,.032);mesh(bh,sphere,eyeWhite,s*.09,.025,.174,.023,.029,.012);const tu=mesh(bh,featherGeo,black,s*.11,.16,-.02,1.5,.29,1);tu.rotation.z=Math.PI+s*.3;taper(bird,claw,[s*.09,.58,0],[s*.12,.11,0],.038,.024);for(let i=0;i<3;i++)taper(bird,claw,[s*.12,.11,0],[s*.12+(i-1)*.08,.07,.2],.018,.004);}
 const tail=joint(bt,0,-.23,-.15);tail.rotation.x=.7;feathers(tail,7,.52,.4);
 const wings=[wing(bt,-1),wing(bt,1)];
 let form='human';
 function setForm(f){form=f;human.root.visible=f==='human'||f==='transform';hybrid.visible=f==='hybrid'||f==='transform';bird.visible=f==='bird';human.root.scale.setScalar(1);hybrid.scale.setScalar(1);}
 function animate(t,mode='idle',progress=0){
 if(form==='human'||form==='transform')human.animate(t,mode==='walk'?1:0);
 if(form==='transform'){
 const p=Math.max(0,Math.min(1,progress));human.root.visible=p<.5;hybrid.visible=p>=.5;
 human.root.scale.set(1+.12*p,1+.22*p,1);human.torso.rotation.x=.1+p*.65;human.head.rotation.z=Math.sin(t*22)*p*.4;human.head.rotation.y=.6*p*Math.sin(t*8);human.arms.forEach(({a,elbow,hand},i)=>{const side=i===0?-1:1;a.rotation.z=side*p*.9;a.scale.y=1+p*.65;elbow.rotation.z=side*p*.45;hand.scale.y=1+p*1.2;emerging[i].visible=p>.12;emerging[i].scale.setScalar(Math.max(.05,p*1.7));});
 hybrid.scale.set(.75+.25*p,.70+.30*p,.75+.25*p);
 }else{human.torso.rotation.x=.09;human.head.rotation.z=0;human.arms.forEach(({a,elbow,hand},i)=>{a.scale.setScalar(1);a.rotation.z=0;elbow.rotation.z=0;hand.scale.setScalar(1);emerging[i].visible=false;});}
 if(hybrid.visible){const attack=mode==='chase'||mode==='scare'?1:0;trunk.rotation.x=.25+attack*.35+.04*Math.sin(t*2);neck.rotation.x=-.13+.15*Math.sin(t*1.7);skull.rotation.z=mode==='scare'?.28*Math.sin(t*18):.18*Math.sin(t*2.2);jaw.rotation.x=mode==='scare'?.82:.12+.18*Math.max(0,Math.sin(t*3));arms.forEach(({a,el,s},i)=>{a.rotation.z=s*(.25+(mode==='transform'?.65*(1-progress):0)+(mode==='scare'?1.05:0));a.rotation.x=mode==='scare'?-1.0+Math.sin(t*18+i*Math.PI)*.2:Math.sin(t*(attack?10:2)+i*Math.PI)*(.12+attack*.7);el.rotation.x=-.2-attack*.35;});legs.forEach(({l,k},i)=>{l.rotation.x=Math.sin(t*10+i*Math.PI)*attack*.65;k.rotation.x=Math.max(0,-Math.sin(t*10+i*Math.PI))*attack*.8;});}
 if(bird.visible){let flying=mode==='fly';bt.position.y=.8+(flying?Math.sin(t*6)*.12:0);bh.rotation.y=.35*Math.sin(t*1.9);wings.forEach(({a,b,s})=>{a.rotation.z=s*(flying?Math.sin(t*8)*.75:-1.12);b.rotation.z=s*(flying?Math.sin(t*8-.6)*.28:-.72);});}
 }
 setForm('human');return {root,setForm,animate};
}