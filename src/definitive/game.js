import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createWorld} from './world.js';
import {createHuman,createMatinta} from './characters.js';
import {DefinitiveAudio} from './audio.js';
import {EPISODE} from './campaign.js';

const $=id=>document.getElementById(id);
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.LinearToneMapping;
document.querySelector('#stage').appendChild(renderer.domElement);
const sceneWorld=createWorld();
const camera=new T.PerspectiveCamera(62,4/3,.055,240);camera.rotation.order='YXZ';
sceneWorld.scene.add(camera);
const audio=new DefinitiveAudio();
const clock=new T.Clock();

// A physical DV camera and hands, attached to the main camera rather than as a floating overlay.
const camRig=new T.Group();camera.add(camRig);
const skin=new T.MeshLambertMaterial({color:0x93664d,flatShading:true});
const sleeve=new T.MeshLambertMaterial({color:0x31423d,flatShading:true});
const black=new T.MeshLambertMaterial({color:0x171915,flatShading:true});
function rigBox(w,h,d,x,y,z,m){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);camRig.add(o);return o}
const bodyCam=rigBox(.48,.33,.24,.10,-.48,-.63,black);
const lens=new T.Mesh(new T.CylinderGeometry(.092,.092,.14,8),black);lens.rotation.x=Math.PI/2;lens.position.set(.10,-.47,-.78);camRig.add(lens);
const hands=[];
for(const s of [-1,1]){
 const arm=new T.Group();arm.position.set(s*.58,-.72,-.35);camRig.add(arm);
 const fore=new T.Mesh(new T.CylinderGeometry(.07,.055,.58,6),sleeve);fore.position.set(0,-.20,.05);fore.rotation.x=-.48;arm.add(fore);
 const hand=new T.Group();hand.position.set(0,-.48,.23);arm.add(hand);
 const palm=new T.Mesh(new T.IcosahedronGeometry(.105,1),skin);palm.scale.set(.75,.85,.42);hand.add(palm);
 for(let i=0;i<4;i++){const f=new T.Mesh(new T.CapsuleGeometry(.018,.11,2,5),skin);f.position.set((i-1.5)*.035,-.08,-.005);f.rotation.x=.38;hand.add(f)}
 hands.push(hand);
}

const matintaHuman=createMatinta("human"),matintaHybrid=createMatinta("hybrid"),matintaBird=createMatinta("bird");
for(const m of [matintaHuman,matintaHybrid,matintaBird]){m.position.set(-2,0,-31);m.visible=false;sceneWorld.scene.add(m)}

let mode="menu",phase="chegada",chapter=0,night=false,paused=false,dialog=false,holding=false;
let elapsed=0,gameTime=0,introTime=0;
let player=new T.Vector3(-20,1.62,26),yaw=-.18,pitch=0,syaw=-.18,spitch=0,bob=0,stepDist=0,battery=100;
const keys=new Set(),discovered=new Set(),interviews=new Set();
let matintaEvent=false,endingChoice=null,recTime=0,noiseTime=0;

function resize(){
 const iw=innerWidth,ih=innerHeight,scale=Math.min(iw/384,ih/288);
 renderer.setSize(Math.max(384,Math.round(iw/scale)),Math.max(288,Math.round(ih/scale)),false);
 renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
 camera.aspect=iw/ih;camera.updateProjectionMatrix();
}
addEventListener('resize',resize);resize();
function setLight(){
 sceneWorld.scene.traverse(o=>{
  if(o.isHemisphereLight)o.intensity=night?.18:1.45;
  if(o.isDirectionalLight)o.intensity=night?.52:1.7;
 });
 sceneWorld.waterUniform.night.value=night?1:0;
 sceneWorld.scene.fog.color.set(night?0x101714:0x87968a);
 sceneWorld.scene.background.copy(sceneWorld.scene.fog.color);
 $('stage').classList.toggle('night',night);
}
function save(){
 try{localStorage.setItem('terra-maldita-definitive',JSON.stringify({chapter,phase,night,discovered:[...discovered],interviews:[...interviews],endingChoice}))}catch(e){console.error('Save failed',e)}
}
function load(){
 try{const d=JSON.parse(localStorage.getItem('terra-maldita-definitive')||'null');if(!d)return false;chapter=d.chapter||0;phase=d.phase||'chegada';night=!!d.night;endingChoice=d.endingChoice||null;for(const x of d.discovered||[])discovered.add(x);for(const x of d.interviews||[])interviews.add(x);setLight();return true}catch(e){console.error('Load failed',e);return false}
}

function hidePanel(){ $('panel').classList.add('hidden')}
function showPanel(html){$('panel').classList.remove('hidden');$('panel').innerHTML=html}
function openDialog(title,text,choices=[]){
 dialog=true;unlock();
 showPanel(`<section class="dialog-card"><p class="kicker">${title}</p><p class="dialog-text">${text}</p><div class="choice-list">${choices.map((c,i)=>`<button data-choice="${i}">${c.label}</button>`).join('')}</div></section>`);
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{const fn=choices[Number(b.dataset.choice)]?.fn;dialog=false;hidePanel();if(fn)fn();lock()});
}
function lock(){if(matchMedia('(pointer:fine)').matches&&renderer.domElement.requestPointerLock&&!document.pointerLockElement)renderer.domElement.requestPointerLock()}
function unlock(){if(document.pointerLockElement)document.exitPointerLock()}

function goMenu(){
 mode='menu';paused=false;dialog=false;unlock();
 showPanel(`<section class="archive-menu"><p class="kicker">Acervo · Fitas recuperadas</p><h1>TERRA<br>MALDITA</h1><p class="episode">EPISODIO 01 · O ÚLTIMO ASSOBIO</p><div class="archive-actions"><button id="new" class="primary">Nova investigação</button><button id="continue">Continuar fita</button><button id="episodes">Arquivo de episódios</button><button id="settings">Configurações</button></div><p class="build">SANTA CATA · 1997</p></section>`);
 $('new').onclick=start;$('continue').onclick=()=>{if(load()){mode='play';hidePanel();player.set(-20,1.62,26);lock()}else start()};
 $('episodes').onclick=()=>openDialog('Arquivo de episódios','O Último Assobio está disponível. Os demais registros permanecem lacrados.',[{label:'Voltar',fn:goMenu}]);
 $('settings').onclick=()=>openDialog('Configurações','Fita · Bateria · Zoom. O brilho acompanha a exposição da filmadora.',[{label:'Voltar',fn:goMenu}]);
 setLight();
}
function start(){
 audio.start();chapter=0;phase='chegada';night=false;discovered.clear();interviews.clear();endingChoice=null;
 player.set(-20,1.62,26);yaw=syaw=-.18;pitch=spitch=0;battery=100;recTime=0;
 mode='intro';introTime=0;elapsed=0;hidePanel();setLight();save();
}
function introUpdate(dt){
 introTime+=dt;const t=introTime;
 if(t<4){camera.position.set(-20+t*.12,1.62,26);camera.lookAt(-21,1.5,17)}
 else if(t<8){camera.position.set(-18.8,1.68,23);camera.lookAt(-8,1.45,20)}
 else if(t<12){camera.position.set(-10.5,1.70,23);camera.lookAt(-8,1.7,17)}
 else{camera.position.set(-8,1.62,17);camera.lookAt(-5,1.5,8)}
 $('caption').textContent=t<3?'Rio Marajó · Santa Cata · 17 de outubro de 1997':
  t<7?'Mara: “Tem uma fita minha gravada antes de eu nascer.”':
  t<10?'Dona Nair: “Você devia ter chegado antes da vazante.”':
  t<13?'Mara: “Antes de quê?”':
  'Fita 1 · encontrar Dona Nair';
 if(t>=15){mode='play';hidePanel();$('objective').textContent=EPISODE.chapters[chapter][2];lock()}
}

function collect(id){
 if(discovered.has(id))return;
 discovered.add(id);audio.tone(.09,.18,.04);openDialog(EPISODE.clues[id].title,EPISODE.clues[id].text,[{label:'Guardar no diário',fn:()=>advanceCheck()}]);
 save();
}
function talk(name){
 if(interviews.has(name)){openDialog(name,'O relato já mudou uma vez. Mara não pergunta outra vez.',[{label:'Voltar',fn:()=>{}}]);return}
 interviews.add(name);const row=EPISODE.witnesses.find(x=>x[0]===name);openDialog(name,row?row[1]: 'A vila ficou em silêncio.',[{label:'Anotar no diário',fn:()=>advanceCheck()}]);save();
}
function advanceCheck(){
 if(chapter===0&&interviews.has('Dona Nair')&&discovered.has('fita'))advance();
 else if(chapter===1&&interviews.size>=3&&discovered.has('promessa'))advance();
 else if(chapter===2&&discovered.has('gesso'))advance();
 else if(chapter===3&&discovered.has('costura'))advance();
 else if(chapter===4&&discovered.has('registro'))advance();
}
function advance(){
 if(chapter<EPISODE.chapters.length-1){chapter++;night=chapter>=3;phase=EPISODE.chapters[chapter][0];save();setLight();$('objective').textContent=EPISODE.chapters[chapter][2];openDialog(EPISODE.chapters[chapter][1],EPISODE.chapters[chapter][2],[{label:'Continuar',fn:()=>{}}])}
}

function near(){
 for(const [id,obj] of Object.entries(sceneWorld.clueObjects)){
  if(discovered.has(id))continue;
  if(Math.hypot(player.x-obj.position.x,player.z-obj.position.z)<1.8)return {label:'Examinar '+EPISODE.clues[id].title,fn:()=>collect(id)};
 }
 for(const npc of sceneWorld.npcs){
  if(Math.hypot(player.x-npc.x,player.z-npc.z)<2.15)return {label:'Conversar com '+npc.name,fn:()=>talk(npc.name)};
 }
 for(const d of sceneWorld.doors){
  if(Math.hypot(player.x-d.x,player.z-d.z)<1.7)return {label:d.open?'Fechar porta':'Abrir porta',fn:()=>{d.open=!d.open;d.root.rotation.y=d.open?-.95:0;audio.door()}};
 }
 if(chapter===4&&Math.hypot(player.x,player.z+35)<2.5)return {label:'Escolher o que chamar a Matinta',fn:choice};
 return null;
}
function choice(){
 openDialog('A cova branca','Duas testemunhas pedem nomes diferentes. Mara pode entregar o registro público, guardar a fita ou usar a promessa contra a comunidade.',[
  {label:'Publicar o registro',fn:()=>ending('testemunha')},
  {label:'Guardar a fita',fn:()=>ending('silencio')},
  {label:'Responder à Matinta',fn:()=>ending('nome')}
 ]);
}
function ending(type){
 endingChoice=type;save();mode='ending';
 const e={
  testemunha:['A testemunha','Mara publica os nomes presos na parede. A vila não é mais removida, mas alguém continua gravando por ela.'],
  silencio:['O assobio certo','A fita fica silenciosa. No rio, a voz de Mara repete o nome que ela prometeu não dizer.'],
  nome:['O nome da vila','Mara entrega o nome verdadeiro da comunidade à entidade. A Matinta permanece, mas a vila inteira desaparece da próxima edição do acervo.']
 };
 showPanel(`<section class="ending-card"><p class="kicker">Desfecho · Fita encerrada</p><h1>${e[type][0]}</h1><p>${e[type][1]}</p><p class="record">Pistas ${discovered.size}/5 · Testemunhos ${interviews.size}/4</p><button id="again">Regravar episódio</button><button id="menu">Acervo principal</button></section>`);
 $('again').onclick=start;$('menu').onclick=goMenu;
}
function journal(){
 openDialog('Diário de campo · Mara Torres',`Capítulo: ${EPISODE.chapters[chapter][1]}\nPistas: ${discovered.size}/5\nTestemunhos: ${interviews.size}/4`,
 [...discovered].map(id=>({label:EPISODE.clues[id].title,fn:()=>openDialog(EPISODE.clues[id].title,EPISODE.clues[id].text,[{label:'Voltar ao diário',fn:journal}])}))
 .concat([{label:'Fechar diário',fn:()=>{}}]));
}

function updatePlayer(dt){
 if(dialog||paused||mode!=='play')return;
 let x=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),z=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0);
 const len=Math.hypot(x,z);
 if(len){
  x/=len;z/=len;const speed=keys.has('ShiftLeft')?4.6:2.75;
  const dx=(x*Math.cos(yaw)-z*Math.sin(yaw))*speed*dt,dz=(-x*Math.sin(yaw)-z*Math.cos(yaw))*speed*dt;
  if(!sceneWorld.blocked(player.x+dx,player.z,.28))player.x+=dx;
  if(!sceneWorld.blocked(player.x,player.z+dz,.28))player.z+=dz;
  bob+=dt*speed*1.65;stepDist-=Math.hypot(dx,dz);if(stepDist<0){stepDist=.92;audio.step('mud')}
 }
 syaw+=(yaw-syaw)*(1-Math.exp(-dt*18));spitch+=(pitch-spitch)*(1-Math.exp(-dt*18));
 camera.position.copy(player);camera.position.y+=Math.sin(bob*2)*.018;
 camera.position.x+=Math.cos(yaw)*Math.sin(bob)*.012;
 camera.rotation.set(spitch+Math.sin(bob*1.7)*.003,syaw,Math.sin(bob)*.004,'YXZ');
 const target=near();$('prompt').textContent=target?'[E] '+target.label:'';
 if(night&&Math.random()<dt*.003){audio.whistle(Math.random()*1.7-.85)}
 recTime+=dt;battery=Math.max(0,battery-dt*.05);
 $('timecode').textContent='00:'+String(Math.floor(recTime/60)).padStart(2,'0')+':'+String(Math.floor(recTime%60)).padStart(2,'0');
 $('battery').textContent='BAT '+Math.ceil(battery)+'%';
 for(const npc of sceneWorld.npcs){npc.root.rotation.y=Math.atan2(player.x-npc.x,player.z-npc.z);npc.root.position.y=Math.sin(gameTime*.9+npc.name.length)*.008}
 const mat=night&&chapter>=3?(chapter>=4?matintaHybrid:matintaHuman):matintaBird;
 mat.visible=false;
 if(night&&chapter>=3&&Math.hypot(player.x-mat.position.x,player.z-mat.position.z)<18){mat.visible=true;mat.userData.animate(gameTime,'approach')}
}
function pause(){
 paused=!paused;if(paused){unlock();showPanel(`<section class="pause-card"><p class="kicker">Fita suspensa</p><button id="resume">Continuar gravação</button><button id="save">Salvar fita</button><button id="archive">Acervo principal</button></section>`);$('resume').onclick=()=>{paused=false;hidePanel();lock};$('save').onclick=save;$('archive').onclick=goMenu}else hidePanel();
}

addEventListener('keydown',e=>{
 if(e.code==='Escape'){if(mode==='play'&&!dialog)pause();return}
 keys.add(e.code);
 if(!e.repeat&&e.code==='KeyE'&&mode==='play'&&!dialog&&!paused)near()?.fn();
 if(!e.repeat&&e.code==='KeyJ'&&mode==='play'&&!dialog)journal();
 if(!e.repeat&&e.code==='KeyV')night=!night,setLight();
 if(e.code==='Space')holding=true;
});
addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space')holding=false});
document.addEventListener('mousemove',e=>{
 if(mode==='play'&&!dialog&&!paused&&(document.pointerLockElement===renderer.domElement||e.buttons===1)){yaw-=e.movementX*.0021;pitch=Math.max(-1.15,Math.min(1.05,pitch-e.movementY*.0021))}
});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='play'&&!dialog&&!paused&&paused===false&&document.activeElement!==document.body)pause()});
renderer.domElement.addEventListener('click',()=>{if(mode==='play')lock()});
function menuUpdate(dt){introTime+=dt;camera.position.set(-24+Math.sin(introTime*.05)*2,2.3,23);camera.lookAt(-10,1.25,10)}
function loop(){
 requestAnimationFrame(loop);const dt=Math.min(.1,clock.getDelta());gameTime+=dt;sceneWorld.waterUniform.time.value=gameTime;
 if(mode==='menu')menuUpdate(dt);else if(mode==='intro')introUpdate(dt);else if(mode==='play')updatePlayer(dt);
 $('hud').classList.toggle('active',mode==='play'||mode==='intro');
 renderer.render(sceneWorld.scene,camera);
}
if(location.hostname==='localhost'||location.hostname==='127.0.0.1'){
 window.__terraDefinitive={state:()=>({mode,chapter,phase,night,discovered:[...discovered],interviews:[...interviews],position:[player.x,player.z]}),start,advance,collect,ending,choice,goMenu,openJournal:journal};
 if(new URLSearchParams(location.search).has('qa'))start();
}
goMenu();loop();
