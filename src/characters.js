import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const mat=(c)=>new T.MeshStandardMaterial({color:c,roughness:.92,flatShading:true});
const sphere=new T.SphereGeometry(1,10,7), cube=new T.BoxGeometry(1,1,1);
const faceGeo=new T.LatheGeometry([new T.Vector2(0,-.20),new T.Vector2(.055,-.19),new T.Vector2(.10,-.145),new T.Vector2(.126,-.09),new T.Vector2(.141,-.025),new T.Vector2(.145,.045),new T.Vector2(.139,.105),new T.Vector2(.114,.16),new T.Vector2(.065,.19),new T.Vector2(0,.20)],16);
const shirtGeo=new T.LatheGeometry([new T.Vector2(0,-.36),new T.Vector2(.20,-.36),new T.Vector2(.22,-.29),new T.Vector2(.205,-.16),new T.Vector2(.225,.05),new T.Vector2(.255,.23),new T.Vector2(.19,.31),new T.Vector2(.095,.36),new T.Vector2(0,.36)],16);
function clothTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#b8b6ad';x.fillRect(0,0,128,128);for(let i=0;i<1400;i++){x.fillStyle=i%2?'#dedbd2':'#777970';x.globalAlpha=.16;x.fillRect((i*73)%128,(i*37)%128,1+(i%3),2);}x.globalAlpha=.14;for(let i=0;i<128;i+=3){x.fillStyle='#555';x.fillRect(i,0,1,128);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
const weave=clothTex();
function limbGeo(points,n=8){return new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),n);}
const upperArmGeo=limbGeo([[.06,-.33],[.07,-.27],[.09,-.15],[.098,-.04],[.06,.035],[0,.065]]);
const forearmGeo=limbGeo([[.029,-.28],[.034,-.23],[.047,-.11],[.055,-.03],[.048,.035],[0,.05]]);
const thighGeo=limbGeo([[.06,-.43],[.07,-.34],[.09,-.21],[.104,-.06],[.10,.035],[0,.06]]);
const shinGeo=limbGeo([[.036,-.43],[.040,-.35],[.059,-.19],[.068,-.08],[.06,.025],[0,.045]]);
weave.magFilter=T.NearestFilter;weave.minFilter=T.NearestMipmapNearestFilter;
function portrait(skin,hair,old,gender){
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const base=new T.Color(skin);const h=new T.Color(hair);
 const shade=(m)=>'#'+base.clone().multiplyScalar(m).getHexString();
 x.fillStyle=shade(1);x.fillRect(0,0,128,128);
 const g=x.createRadialGradient(64,47,10,64,63,64);g.addColorStop(0,shade(1.14));g.addColorStop(.65,shade(.92));g.addColorStop(1,shade(.68));x.fillStyle=g;x.fillRect(0,0,128,128);
 const poly=(points,color)=>{x.fillStyle=color;x.beginPath();points.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();};
 for(const side of [-1,1]){const a=64+side*23;poly([[a-15,48],[a+14,46],[a+16,66],[a-10,68]],shade(.71));poly([[a-12,53],[a+11,53],[a+7,60],[a-9,60]],'#c8bba4');x.fillStyle='#33342d';x.fillRect(a-3,53,7,7);poly([[a-15,48],[a+13,45],[a+12,49],[a-11,52]],'#'+h.clone().multiplyScalar(.55).getHexString());poly([[a-17,68],[a+9,68],[a+4,84]],shade(.88));}
 poly([[62,52],[53,81],[63,85],[73,81],[67,53]],shade(1.16));poly([[64,55],[74,79],[68,84],[64,77]],shade(.68));x.fillStyle=shade(.52);x.fillRect(55,80,5,3);x.fillRect(69,80,5,3);
 poly([[48,94],[62,91],[77,94],[66,98],[54,97]],'#59443a');poly([[49,99],[65,99],[75,96],[65,104]],shade(.86));
 if(old){x.strokeStyle=shade(.70);x.lineWidth=1.3;for(let j=0;j<4;j++){x.beginPath();x.moveTo(38+j*3,28+j*4);x.quadraticCurveTo(65,25+j*5,91-j*3,29+j*4);x.stroke();}for(const side of [-1,1]){x.beginPath();x.moveTo(64+side*12,81);x.lineTo(64+side*21,96);x.stroke();}if(gender==='m'){for(let i=0;i<280;i++){x.fillStyle=i%3?'#66645a55':'#302e2955';x.fillRect(43+(i*29)%43,103+(i*17)%17,1,2);}}}
 for(let i=0;i<1800;i++){x.fillStyle=i%2?'#00000009':'#ffffff10';x.fillRect(i*71%128,i*43%128,1,1);}
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestMipmapNearestFilter;return tex;
}
function paintedFace(p,skin,hair,old,gender){const geo=faceGeo.clone(),pos=geo.attributes.position,uv=geo.attributes.uv;for(let i=0;i<pos.count;i++){const front=pos.getZ(i)>=-.025;uv.setXY(i,front?Math.max(.01,Math.min(.99,.5+pos.getX(i)/.31)):.04,front?Math.max(.01,Math.min(.99,.5+pos.getY(i)/.42)):.08);}uv.needsUpdate=true;const material=mat(0xffffff);material.map=portrait(skin,hair,old,gender);return mesh(p,geo,material,0,0,0,1,1,.9);}

function mesh(p,g,m,x,y,z,sx=1,sy=1,sz=1){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);p.add(o);return o}
function joint(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function taper(p,m,a,b,r1,r2){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);const o=new T.Mesh(new T.CylinderGeometry(r2,r1,d.length(),7),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());p.add(o);return o}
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
 paintedFace(head,skin,hair,old,gender);
 mesh(head,sphere,H,0,.105,-.059,.146,.105,.136);
 for(const side of [-1,1]){mesh(head,sphere,S,side*.141,-.015,-.004,.026,.05,.026);if(gender==='f')taper(head,H,[side*.13,.11,-.02],[side*.13,old?-.24:-.08,-.05],.032,.013);}
 if(gender==='f'&&!old)mesh(head,sphere,H,0,.008,-.145,.085,.078,.071);
 const nose=mesh(head,new T.ConeGeometry(.023,.056,4),S,0,-.023,.134);nose.rotation.x=Math.PI/2;
 const mouthMesh=mesh(head,sphere,lip,0,-.094,.119,.028,.004,.005);
 const arms=[],legs=[];
 for(const s of [-1,1]){
 const a=joint(torso,s*.235,.46,0);const upper=mesh(a,upperArmGeo,C,0,0,0,1,1,.9);upper.rotation.z=s*.16;
 const elbow=joint(a,s*.05,-.29,0);mesh(elbow,forearmGeo,S,0,0,0,1,1,.86);
 const hand=joint(elbow,s*.02,-.27,.025);mesh(hand,sphere,S,0,-.037,0,.045,.067,.024);
 for(let j=0;j<4;j++)taper(hand,S,[(j-1.5)*.021,-.065,0],[(j-1.5)*.024,-.13+(j===0||j===3?.02:0),.008],.011,.007);
 taper(hand,S,[-s*.034,-.025,0],[-s*.062,-.073,.012],.014,.009);
 arms.push({a,elbow,hand});
 const l=joint(hips,s*.12,0,0);mesh(l,thighGeo,gender==='f'?S:pants,0,0,0,1,1,.91);
 const knee=joint(l,0,-.43,0);mesh(knee,shinGeo,gender==='f'?S:pants,0,0,0,1,1,.9);
 mesh(knee,sphere,gender==='f'?S:sole,0,-.435,.065,.063,.043,.13);mesh(knee,cube,sole,0,-.47,.065,.12,.018,.23);legs.push({l,knee});
 }
 if(old){torso.rotation.x=.09;head.rotation.x=-.08;}
 return {root,hips,torso,head,arms,legs,body,speak(t){mouthMesh.scale.y=.004+.008*Math.abs(Math.sin(t*13));head.rotation.x=(old?-.08:0)+.025*Math.sin(t*3);arms[0].a.rotation.x=-.13+.08*Math.sin(t*2.6);},animate(t,walk=0){mouthMesh.scale.y=.004;hips.position.y=.91+Math.sin(t*6)*.022*walk;head.rotation.y=Math.sin(t*.8)*.08;head.rotation.z=.018*Math.sin(t*.95);torso.scale.y=1+.007*Math.sin(t*2.1);arms.forEach(({a,elbow},i)=>{a.rotation.x=Math.sin(t*6+i*Math.PI)*.32*walk+.025*Math.sin(t*1.7);elbow.rotation.x=-.12-.13*walk});legs.forEach(({l,knee},i)=>{l.rotation.x=Math.sin(t*6+i*Math.PI)*.34*walk;knee.rotation.x=Math.max(0,-Math.sin(t*6+i*Math.PI))*.4*walk;});}};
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
 const strandMat=mat(0x88857d);for(let i=0;i<14;i++){const a=Math.PI*.18+i/25*Math.PI*1.64;const x=Math.sin(a)*.135,z=-Math.cos(a)*.135-.045;const curve=new T.CatmullRomCurve3([new T.Vector3(x,.11,z),new T.Vector3(x*1.08,-.07,z-.03),new T.Vector3(x*1.19,-.27,z-.065),new T.Vector3(x*.92,-.43-(i%3)*.02,z-.085)]);human.head.add(new T.Mesh(new T.TubeGeometry(curve,7,.008+(i%3)*.002,4,false),strandMat));}
 const emerging=human.arms.map(({a},i)=>{const q=joint(a,(i===0?-1:1)*.03,-.06,-.08);feathers(q,6,.52,.25);q.visible=false;return q;});
 const hybrid=new T.Group();root.add(hybrid);hybrid.visible=false;
 const skin=mat(0x776f61), dress=mat(0x272823),hair=mat(0x77756f),mouth=mat(0x151510);
 const trunk=joint(hybrid,0,1.55,0);trunk.rotation.x=.24;
 mesh(trunk,shirtGeo,dress,0,.12,0,.93,1.63,.72);dress.map=weave;dress.needsUpdate=true;
 mesh(trunk,new T.CylinderGeometry(.2,.33,.72,9),dress,0,-.48,0,1,1,.8);
 for(let i=0;i<7;i++){const x=(i-3)*.065;taper(trunk,skin,[x,.53,-.10],[x,.41,-.25],.027,.013);}
 for(let j=0;j<5;j++){const row=joint(trunk,0,.44-j*.17,-.17);row.rotation.x=.2;feathers(row,11,.52,.62);} for(const side of [-1,1]){const shoulder=joint(trunk,side*.22,.45,-.05);shoulder.rotation.z=side*.55;feathers(shoulder,11,.66,.46);}
 const neck=joint(trunk,0,.57,.04);taper(neck,skin,[0,0,0],[0,.34,.19],.10,.065);
 const skull=joint(neck,0,.39,.21);skull.scale.set(1.03,1.25,1.12);paintedFace(skull,0x776f61,0x332e25,true,'f');
 const hollow=mat(0x302d25),bone=mat(0xa29b83);
 for(const side of [-1,1]){
 mesh(skull,sphere,hollow,side*.095,-.034,.10,.048,.079,.034);
 taper(skull,bone,[side*.12,.018,.089],[side*.074,-.067,.137],.020,.010);
 for(let i=0;i<4;i++)taper(skull,hollow,[side*(.075+i*.014),.10,.11],[side*(.06+i*.017),-.01,.135],.002,.001);
 }
 mesh(skull,sphere,hair,0,.115,-.055,.15,.14,.12);
 for(let i=0;i<10;i++){const a=i/10*Math.PI; taper(skull,hair,[Math.cos(a)*.14,.11,-.05],[Math.cos(a)*.18,-.27,-.08-Math.sin(a)*.13],.024,.004);}
 mesh(skull,sphere,mouth,0,-.07,.13,.055,.10,.026);
 const jaw=joint(skull,0,-.095,.06);mesh(jaw,new T.CylinderGeometry(.078,.049,.19,7),skin,0,-.071,.065,1,1,.85);
 const beak=mesh(skull,new T.ConeGeometry(.045,.17,7),claw,0,-.022,.18,1,1,1);beak.rotation.x=Math.PI/2+.2;
 for(let i=0;i<7;i++){let x=(i-3)*.014;const tooth=mesh(skull,new T.ConeGeometry(.007,.034,5),bone,x,-.056,.167);tooth.rotation.z=Math.PI;mesh(jaw,new T.ConeGeometry(.006,.028,5),bone,x,-.013,.143);}
 for(let j=0;j<8;j++){const a=j/8*Math.PI;const f=mesh(skull,featherGeo,black,Math.cos(a)*.12,.16,-.02,1.1,.32,1);f.rotation.z=Math.PI+(j-3.5)*.24;}
 for(const s of [-1,1]){mesh(skull,sphere,mouth,s*.067,.04,.137,.058,.06,.028);mesh(skull,sphere,eyeWhite,s*.066,.045,.159,.019,.024,.009);}
 // Irregular feather mantle: layered silhouettes and a narrow, asymmetrical head.
 for(let i=0;i<25;i++){const a=i*2.399,yy=.46-(i%9)*.095;const f=mesh(trunk,featherGeo,i%4===0?featherGray:black,Math.sin(a)*.205,yy,Math.cos(a)*.17,1.45,.36+(i%5)*.075,1);f.rotation.set(.2*Math.cos(a),a,.3*Math.sin(a));}
 const browBlack=mat(0x211f1a);for(const side of [-1,1]){taper(skull,browBlack,[side*.02,.10,.142],[side*.112,.067,.13],.024,.012);mesh(skull,sphere,black,side*.066,.045,.168,.008,.014,.007);}
 for(let i=0;i<12;i++){const a=i/18*Math.PI*2,x=Math.sin(a)*.13,z=Math.cos(a)*.14-.07;const curve=new T.CatmullRomCurve3([new T.Vector3(x,.12,z),new T.Vector3(x*1.2,-.10,z-.04),new T.Vector3(x*1.1,-.29,z-.10),new T.Vector3(x*1.45,-.50,z-.12)]);skull.add(new T.Mesh(new T.TubeGeometry(curve,6,.007,4,false),hair));}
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