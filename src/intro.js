import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export function createIntro(){
 const scene=new T.Scene();scene.background=new T.Color(0x141c1c);scene.fog=new T.FogExp2(0x141c1c,.035);
 const camera=new T.PerspectiveCamera(47,1,.04,35);
 const material=(c)=>new T.MeshStandardMaterial({color:c,roughness:.84});
 const wood=material(0x534039),wall=material(0x435052),black=material(0x15171b),metal=material(0x42464a),paper=material(0xc9c0a2),fabric=material(0x353b38);
 function box(c,x,y,z,w,h,d,p=scene){const m=new T.Mesh(new T.BoxGeometry(w,h,d),c);m.position.set(x,y,z);p.add(m);return m;}
 box(wall,0,1.5,-2.8,8,3.4,.2);box(wall,-4,1.5,0,.2,3.4,6);box(wood,0,-.07,0,8,.14,7);
 box(wood,0,.79,-1.05,3.15,.12,1.27);for(const x of [-1.4,1.4])for(const z of [-1.55,-.55])box(wood,x,.39,z,.13,.78,.13);
 box(black,0,.885,-1,1.12,.07,.76);box(metal,0,.925,-1.02,1.06,.025,.68);box(black,0,.944,-1.14,.96,.012,.37);
 for(let i=0;i<5;i++)for(let j=0;j<13;j++)box(metal,(j-6)*.069,.956,-1.29+i*.068,.059,.011,.054);
 box(black,0,.942,-.79,.34,.012,.15);
 const lid=new T.Group();lid.position.set(0,.91,-1.36);lid.rotation.x=-.15;scene.add(lid);
 box(black,0,.39,0,1.12,.77,.065,lid);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;const ctx=canvas.getContext('2d'),tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const screen=new T.Mesh(new T.PlaneGeometry(1.06,.66),new T.MeshBasicMaterial({map:tex}));screen.position.set(0,.4,.036);lid.add(screen);
 box(black,0,.75,.037,.022,.012,.012,lid);
 const light=new T.PointLight(0xabc5df,5,3,1.5);light.position.set(0,1.25,-1.05);scene.add(light);
 box(paper,-.94,.87,-.84,.44,.035,.34);box(fabric,-.94,.893,-.84,.40,.018,.30);
 for(let i=0;i<5;i++)box(paper,-.94,.905,-.95+i*.055,.29,.003,.009);
 box(black,1.02,.90,-1.18,.27,.13,.18);box(metal,1.04,.94,-1.07,.09,.06,.06);
 const mug=new T.Mesh(new T.CylinderGeometry(.075,.065,.14,16),material(0x9b8e72));mug.position.set(.84,.92,-.65);scene.add(mug);
 box(black,2.2,1.8,-2.66,1.4,1.25,.08);box(new T.MeshBasicMaterial({color:0x344b60}),2.2,1.8,-2.59,1.26,1.11,.01);
 box(wood,2.2,1.8,-2.55,.06,1.17,.04);box(wood,2.2,1.8,-2.55,1.3,.06,.04);
 box(fabric,-2.3,.32,-1.9,1.2,.53,1.85);box(paper,-2.3,.63,-2.25,1.03,.16,.47);
 scene.add(new T.HemisphereLight(0x9aaebe,0x392b22,1.0));const lamp=new T.PointLight(0xe8aa6a,12,7,1.7);lamp.position.set(-1.15,1.65,-1.2);scene.add(lamp);
 box(black,-1.25,1.10,-1.2,.045,.53,.045);box(material(0x665444),-1.15,1.43,-1.2,.35,.16,.3);
 let last=-1;
 function draw(stage){
 if(last===stage)return;last=stage;ctx.fillStyle='#101519';ctx.fillRect(0,0,1024,640);
 ctx.fillStyle='#232b30';ctx.fillRect(0,0,1024,75);ctx.fillStyle='#f0e6cf';ctx.font='bold 32px Arial';ctx.fillText('TERRA MALDITA',40,47);ctx.font='22px Arial';ctx.fillStyle='#a3abb0';ctx.fillText('Caixa de entrada  /  Canal de investigação',40,115);
 ctx.fillStyle='#242e32';ctx.fillRect(35,144,954,445);ctx.font='bold 28px Arial';ctx.fillStyle='#e5dbc9';ctx.fillText(stage===0?'Nenhuma mensagem aberta':'@ribeiro_do_norte',65,194);
 ctx.font='21px Arial';ctx.fillStyle='#a4b2b6';ctx.fillText(stage===0?'Aguardando novas mensagens...':'23:18  •  Nova mensagem de um inscrito',65,233);
 if(stage>0){ctx.fillStyle='#e5e7db';ctx.font='26px Arial';['Cara, moro numa comunidade no Pará.','Toda madrugada alguém assobia perto das casas.','Minha mãe diz que é a Matinta Pereira.','Ninguém sai depois que escurece.','Tenho um áudio, mas não quero mandar meu nome.','Você teria coragem de vir até aqui?'].forEach((line,i)=>ctx.fillText(line,65,287+i*39));}
 if(stage>1){ctx.fillStyle='#354c3b';ctx.fillRect(65,530,840,48);ctx.fillStyle='#e3e9d8';ctx.fillText('Resposta enviada: Amanhã eu pego o barco.',80,563);}
 tex.needsUpdate=true;
 }
 function update(time){const stage=time<2?0:time<13?1:2;draw(stage);const p=Math.min(1,time/5);camera.position.set(.12*(1-p),1.48-.025*p,.04-.34*p);camera.lookAt(0,1.29,-1.28);}
 return {scene,camera,update};
}
