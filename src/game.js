import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createWorld} from './world.js?v=030';
import {matinta} from './characters.js?v=030';
import {Sound} from './audio.js?v=030';
import {createIntro} from './intro.js?v=030';
const $=id=>document.getElementById(id),renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;$('stage').appendChild(renderer.domElement);
const camera=new T.PerspectiveCamera(68,1,.07,105);camera.rotation.order='YXZ';const w=createWorld(),sound=new Sound(),clock=new T.Clock();
w.scene.add(camera);const torch=new T.SpotLight(0xffefce,0,24,Math.PI/6,.52,1.5);torch.position.set(.12,-.12,0);torch.target.position.set(0,0,-1);camera.add(torch,torch.target);
const nvLight=new T.SpotLight(0xb2f4ae,0,36,Math.PI/4,.65,1.45);nvLight.target.position.set(0,0,-1);camera.add(nvLight,nvLight.target);
const labScene=new T.Scene();labScene.background=new T.Color(0x202822);labScene.add(new T.HemisphereLight(0xe2e7d4,0x343c31,2.1));const key=new T.DirectionalLight(0xffe3c9,3);key.position.set(3,5,4);labScene.add(key);const rim=new T.DirectionalLight(0x8caec7,2);rim.position.set(-3,2,-4);labScene.add(rim);const stand=new T.Mesh(new T.CylinderGeometry(1.7,1.8,.2,48),new T.MeshStandardMaterial({color:0x4c5247,roughness:1}));stand.position.y=-.1;labScene.add(stand);const model=matinta();labScene.add(model.root);const labCam=new T.PerspectiveCamera(40,1,.1,40);
const intro=createIntro();const scareModel=matinta();scareModel.setForm('hybrid');scareModel.root.visible=false;camera.add(scareModel.root);const scareLight=new T.PointLight(0xe2e1cd,0,3,1.1);camera.add(scareLight);let scareTime=0,scareKind='',scareDone=new Set(),talkingNpc=null;let gait=0,bobStrength=0,smoothedYaw=0,smoothedPitch=0,camReady=false;
let mode='menu',phase='day1',yaw=-Math.PI/2,pitch=0,elapsed=0,t=0,paused=false,dialog=false,raised=false,record=false,nv=false,flash=false,battery=100,zoom=1,evidence=[],interviews=new Set(),secondTalk=false,manifest=0,transTime=-1,hold=0,chaseTime=0,recordTime=0,foot=0,whistleTime=0,travelMotor=0,subtitleUntil=0,labForm='human',labStart=0,labAngle=0,labAuto=true,promised=false,muted=false;
let player=new T.Vector3(-19,1.65,23);const keys=new Set();const lodge={x:-11,z:18};const entity=w.entity;
const events={night1:[{x:4.4,z:3.4,y:1.6,form:'bird',name:'Ave sobre a cerca',hint:'Vá pela trilha central até o assobio, próximo à cerca.'}],night2:[{x:10,z:-20,y:0,form:'human',name:'Transformação da Matinta',hint:'Procure a mulher perto da casa de Dona Amélia.'},{x:-3,z:-34,y:2.8,form:'bird',name:'Voo da entidade',hint:'O assobio vem da capela, no fim da trilha.'}]};
function resize(){const a=innerWidth/innerHeight;camera.aspect=a;camera.updateProjectionMatrix();labCam.aspect=a;labCam.updateProjectionMatrix();intro.camera.aspect=a;intro.camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
addEventListener('resize',resize);resize();
function setGoal(s){$('goal').textContent=s;}
function say(s,seconds=4){$('caption').textContent=s;subtitleUntil=t+seconds;}
function save(){try{localStorage.setItem('terra-maldita-v2',JSON.stringify({phase,interviews:[...interviews],evidence,secondTalk,promised}));if($('resume'))$('resume').hidden=false;}catch{}}
function readSave(){try{return JSON.parse(localStorage.getItem('terra-maldita-v2')||'null')}catch{return null}}
function lock(){if(matchMedia('(pointer:fine)').matches&&renderer.domElement.requestPointerLock){try{const p=renderer.domElement.requestPointerLock();p?.catch?.(()=>{});}catch{}}}
function unlock(){if(document.pointerLockElement)document.exitPointerLock();}
function initAudio(){sound.start().catch(console.warn);}
function hidePanel(){ $('panel').classList.add('hidden');}
function showPanel(html){$('card').innerHTML=html;$('panel').classList.remove('hidden');}
const title='<div class="kicker">TERRA MALDITA / EP. 01</div>';
function actionButton(id,fn){$(id).onclick=fn;}
function ui(){ $('hud').classList.toggle('active',mode==='play'||mode==='travel'||mode==='intro');$('touch').classList.toggle('active',mode==='play'&&!paused&&!dialog);$('camera').classList.toggle('on',mode==='play'||mode==='travel');$('noise').classList.toggle('on',mode==='play'||mode==='travel');$('rec').textContent=record||mode==='travel'?'● REC':'● STBY';$('rec').style.color=record||mode==='travel'?'#ea6b59':'#dce6d0';const s=Math.floor(recordTime);$('timecode').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');$('battery').textContent=(nv?'NIGHT VISION · ':'')+'BAT '+Math.ceil(battery)+'% · '+zoom.toFixed(1)+'x';$('evidence').textContent='ARQUIVOS '+evidence.length+'/3';$('hud').classList.toggle('night',phase.startsWith('night')&&mode==='play');$('hud').classList.toggle('intro',mode==='intro');$('hud').classList.toggle('travel',mode==='travel');$('noise').classList.toggle('distorted',scareTime>0);$('stage').classList.toggle('scaring',scareTime>0);$('stage').classList.toggle('nightvision',nv&&mode==='play');}
function reset(){phase='day1';interviews=new Set();evidence=[];secondTalk=false;promised=false;manifest=0;transTime=-1;hold=0;chaseTime=0;battery=100;raised=record=nv=flash=false;zoom=1;recordTime=0;w.doors.forEach(d=>d.open=false);scareTime=0;scareDone=new Set();scareModel.root.visible=false;scareLight.intensity=0;talkingNpc=null;}
function start(){initAudio();reset();camReady=false;gait=0;bobStrength=0;paused=false;dialog=false;torch.intensity=nvLight.intensity=0;renderer.toneMappingExposure=1.15;mode='intro';elapsed=0;travelMotor=0;hidePanel();w.lighting(false);sound.setNight(false);intro.update(0);setGoal('Curitiba / 23:18 / Uma mensagem nova');unlock();ui();}
function beginTravel(){mode='travel';elapsed=0;travelMotor=0;setGoal('Viagem / comunidade de São Jerônimo');ui();}
function introLoop(dt){elapsed+=dt;intro.update(elapsed);if(elapsed>=2&&elapsed-dt<2)sound.tone({freq:840,end:1100,duration:.22,volume:.065});if(elapsed>=12&&elapsed-dt<12){sound.tone({freq:450,end:750,duration:.2,volume:.045});}if(elapsed>=12&&elapsed<14&&Math.floor(elapsed*8)!==Math.floor((elapsed-dt)*8))sound.noise(.06,.05,1600);$('caption').textContent=elapsed<2?'Curitiba, 2014. 23:18.':elapsed<12?'[Mensagem de um inscrito] “Toda madrugada alguém assobia perto das casas. Minha mãe diz que é a Matinta Pereira.”':elapsed<26?'Protagonista: Matinta Pereira... dizem que vira ave durante a noite e cobra a promessa no dia seguinte.':'Protagonista: Já sei para onde vou. Amanhã começo a viagem.';$('prompt').textContent='ENTER / ESC / clique · continuar';if(elapsed>=30)beginTravel();}
function arrive(){camReady=false;mode='play';phase='day1';player.set(-19,1.65,23);yaw=-Math.PI/2;pitch=0;w.boat.position.set(-26.4,-.15,23);w.boat.rotation.set(0,0,0);raised=record=true;setPhase('day1');say('Seu Raimundo: Volto amanhã cedo. Não invente de responder ao assobio. | WASD · mouse · E interagir',8);lock();}
function setPhase(p){phase=p;manifest=0;transTime=-1;hold=0;chaseTime=0;whistleTime=0;entity.root.visible=false;const night=p.startsWith('night');w.lighting(night);sound.setNight(night);battery=100;record=true;nv=false;raised=true;zoom=1;flash=night;scareModel.root.visible=false;scareTime=0;scareLight.intensity=0;updateGoal();save();}
function updateGoal(){
 if(phase==='day1')setGoal(interviews.size>=3?'Volte à hospedagem (casa à esquerda da trilha, perto do porto) e pressione E.':'Converse com os moradores indicados. Pressione E quando estiver perto. '+Math.min(3,interviews.size)+'/3 relatos.');
 if(phase==='day2')setGoal(secondTalk?'Volte à hospedagem para aguardar a segunda noite.':'Procure Dona Celina na mercearia. Descubra o significado da promessa.');
 if(phase.startsWith('night')){const e=events[phase][manifest];setGoal(chaseTime>0?'FUJA. Volte para a hospedagem.':e?e.hint:'Volte à hospedagem perto do porto e pressione E para esperar o amanhecer.');}
}
function restore(){camReady=false;const d=readSave();if(!d)return;initAudio();reset();interviews=new Set(d.interviews||[]);evidence=d.evidence||[];secondTalk=!!d.secondTalk;promised=!!d.promised;mode='play';paused=false;hidePanel();player.set(-11,1.65,19);yaw=0;pitch=0;w.boat.position.set(-26.4,-.15,23);w.boat.rotation.set(0,0,0);setPhase(['day1','day2','night1','night2'].includes(d.phase)?d.phase:'day1');if(phase==='night1'&&evidence.includes(events.night1[0].name))manifest=1;if(phase==='night2'){while(events.night2[manifest]&&evidence.includes(events.night2[manifest].name))manifest++;}updateGoal();lock();ui();}
function openDialog(name,line,choices){dialog=true;keys.clear();unlock();$('dialog').replaceChildren();const h=document.createElement('h3');h.textContent=name;const p=document.createElement('p');p.textContent=line;$('dialog').append(h,p);choices.forEach(([label,fn])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{closeDialog();fn();};$('dialog').append(b);});$('dialog').classList.add('on');ui();}
function closeDialog(){talkingNpc=null;dialog=false;$('dialog').classList.remove('on');lock();ui();}
function talk(n){talkingNpc=n;const choices=[['Encerrar conversa',()=>{interviews.add(n.name);if(phase==='day2'&&n.name==='Dona Celina')secondTalk=true;updateGoal();save();}]];openDialog(n.name,n.line,choices);}
function finish(c){scareModel.root.visible=false;scareLight.intensity=0;scareTime=0;phase='end';mode='end';paused=false;unlock();keys.clear();entity.root.visible=false;raised=record=nv=flash=false;ui();const endings={kept:['A promessa cumprida','Dona Amélia recebe a oferenda em silêncio. Você publica as gravações, mas a última imagem mostra algo no telhado da sua própria casa.'],broken:['A maldição','Você embarca sem cumprir a promessa. Na edição do vídeo, um assobio surge de dentro do quarto.'],lost:['A última gravação','A câmera é encontrada perto da mata. O último quadro permanece sem explicação.']};const [name,desc]=endings[c];try{localStorage.removeItem('terra-maldita-v2')}catch{}showPanel(title+'<h2>'+name+'</h2><p>'+desc+'</p><p>Arquivos recuperados: '+evidence.length+'/3. Relatos: '+interviews.size+'.</p><div class="buttons"><button id="again" class="primary">Jogar novamente</button><button id="endLab">Estúdio da Matinta</button></div>');actionButton('again',start);actionButton('endLab',enterLab);}
function rest(){if(phase==='day1'&&interviews.size>=3){setPhase('night1');say('23:41 — Todos os moradores se recolheram. A câmera está gravando. Procure a origem do assobio.',6);}else if(phase==='night1'&&manifest>=events.night1.length){setPhase('day2');say('06:12 — Você não consegue explicar o que ficou registrado.',6);}else if(phase==='day2'&&secondTalk){setPhase('night2');say('00:07 — A promessa será cobrada pela manhã.',5);}else if(phase==='night2'&&manifest>=events.night2.length&&chaseTime<=0){openDialog('Dona Amélia',promised?'Você me prometeu uma oferenda esta noite. Vai cumprir sua palavra?':'Você esteve procurando algo que não entende. Ainda pode fazer uma oferenda.',[['Entregar a oferenda',()=>finish('kept')],['Ir embora sem entregar',()=>finish('broken')]]);}else{battery=100;say('Bateria recarregada.');}}
function nearTarget(){
 if(Math.hypot(player.x-lodge.x,player.z-lodge.z)<2.3)return {label:'Hospedagem / descansar ou recarregar',fn:rest};
 if(phase.startsWith('day')){let n=w.npcs.find(n=>Math.hypot(player.x-n.x,player.z-n.z)<2.7);if(n)return {label:'Conversar com '+n.name,fn:()=>talk(n)};}
 let d=w.doors.find(d=>Math.hypot(player.x-d.x,player.z-d.z)<1.8);if(d)return {label:(d.open?'Fechar':'Abrir')+' porta',fn:()=>{d.open=!d.open;sound.noise(.36,.12,230);}};
 return null;
}
function doAction(k){if(mode!=='play'||paused||dialog)return;
 if(scareTime>0)return;
 if(k==='KeyE')nearTarget()?.fn();
 if(k==='KeyC'){zoom=1;nv=false;say('Filmadora / enquadramento normal',2);ui();}
 if(k==='KeyR'&&raised&&battery>0){record=!record;if(record){recordTime=0;sound.tone({freq:1100,end:850,duration:.12,volume:.045});}ui();}
 if(k==='KeyV'&&raised&&battery>0){nv=!nv;ui();}
 if(k==='KeyF')flash=!flash;
 if(k==='KeyM'){sound.toggle();muted=!muted;say(muted?'Áudio desativado':'Áudio ativado',2);}
 if(k==='KeyJ')openDialog('Diário de investigação','Relatos: '+([...interviews].join(', ')||'nenhum')+'. Evidências: '+(evidence.join(', ')||'nenhuma')+'.',[['Voltar',()=>{}]]);
}
function pause(){if(mode!=='play'||dialog||scareTime>0)return;paused=true;keys.clear();unlock();showPanel(title+'<h2>Pausado</h2><p>WASD mover · mouse olhar · Shift correr · E interagir · C redefinir lente · R gravar · V visão noturna · F lanterna · J diário · M som · scroll zoom.</p><div class="buttons"><button id="continue" class="primary">Continuar</button><button id="restart">Recomeçar episódio</button></div>');actionButton('continue',()=>{paused=false;hidePanel();lock();ui();});actionButton('restart',()=>{paused=false;start();});ui();}
addEventListener('keydown',e=>{if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(mode==='intro'&&['Escape','Enter','Space'].includes(e.code)&&!e.repeat){beginTravel();return;}if(e.code==='Escape'&&!e.repeat){if(mode==='travel'){arrive();return;}if(mode==='play'&&!paused&&!dialog)pause();return;}keys.add(e.code);if(!e.repeat)doAction(e.code);});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
document.addEventListener('mousemove',e=>{if(mode==='play'&&!paused&&!dialog&&(document.pointerLockElement===renderer.domElement||e.buttons===1)){yaw-=e.movementX*.0024;pitch=Math.max(-1.25,Math.min(1.25,pitch-e.movementY*.0024));}});
renderer.domElement.addEventListener('click',()=>{if(mode==='intro'&&elapsed>26){beginTravel();return;}if(mode==='play'&&!paused&&!dialog)lock();});
let touch=null;renderer.domElement.addEventListener('touchstart',e=>{if(mode==='play')touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});renderer.domElement.addEventListener('touchmove',e=>{if(touch&&mode==='play'&&!dialog&&!paused){const p=e.touches[0];yaw-=(p.clientX-touch.x)*.006;pitch=Math.max(-1.25,Math.min(1.25,pitch-(p.clientY-touch.y)*.006));touch={x:p.clientX,y:p.clientY};e.preventDefault();}},{passive:false});renderer.domElement.addEventListener('touchend',()=>touch=null);
document.querySelectorAll('[data-key]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keys.delete(b.dataset.key));});document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>doAction(b.dataset.action));
addEventListener('wheel',e=>{if(mode==='play'&&raised){zoom=Math.max(1,Math.min(3,zoom-e.deltaY*.002));e.preventDefault();}},{passive:false});
function travel(dt){
 elapsed+=dt;const a=Math.min(1,elapsed/34),ease=a*a*(3-2*a);
 w.boat.position.set(-38+11*ease,-.19+Math.sin(t*2.1)*.047,-64+87*ease);
 w.boat.rotation.set(.035*Math.sin(t*2),.08+.035*Math.sin(t*.8),.052*Math.sin(t*1.6));
 w.boat.updateMatrixWorld(true);
 const turn=(elapsed>15&&elapsed<25)?Math.min(1,(elapsed-15)/2,(25-elapsed)/2):0;
 const camPos=new T.Vector3(.12+Math.sin(t*1.3)*.035,1.28+Math.sin(t*2.3)*.035,.50);
 camera.position.copy(w.boat.localToWorld(camPos));
 const ahead=w.boat.localToWorld(new T.Vector3(3.6+Math.sin(elapsed*.23)*1.8,1.15,7));
 const pilot=w.boat.localToWorld(new T.Vector3(0,1.24,-1.55));
 camera.lookAt(ahead.lerp(pilot,Math.max(0,turn)));
 camera.rotateZ(Math.sin(t*1.7)*.042+Math.sin(t*4.7)*.009);camera.rotateX(Math.sin(t*2.3)*.012);camera.fov=68;camera.updateProjectionMatrix();
 if(elapsed>15&&elapsed<25)w.pilot.speak(t);
 recordTime=elapsed;travelMotor-=dt;if(travelMotor<=0){travelMotor=1;sound.motor();}
 const lines=[[0,'[GRAVAÇÃO 001 / Pará, 2014]'],[4,'Protagonista: Fala, pessoal. Vim ao Pará investigar uma história que um inscrito me mandou.'],[10,'Protagonista: Pesquisei sobre a Matinta. Dizem que ela assobia e exige uma promessa.'],[16,'Raimundo: Tu veio de longe só pra procurar a Matinta?'],[19,'Protagonista: O senhor já ouviu falar dela?'],[22,'Raimundo: Ouvir falar é uma coisa. Ouvir ela é outra.'],[28,'[Aproximando da comunidade]']];
 $('caption').textContent=lines.filter(x=>elapsed>=x[0]).at(-1)?.[1]||'';$('prompt').textContent='ESC · pular viagem';if(elapsed>=34)arrive();
}
function visible(e){const pos=entity.root.position.clone().add(new T.Vector3(0,e.form==='bird'?.9:1.45,0)),delta=pos.sub(camera.position),dist=delta.length(),dir=new T.Vector3();camera.getWorldDirection(dir);if(!(dist<28&&delta.normalize().dot(dir)>.91&&dist>1.5))return false;const end=entity.root.position.clone().add(new T.Vector3(0,e.form==='bird'?.9:1.45,0));for(let i=1;i<Math.ceil(dist*2);i++){const q=camera.position.clone().lerp(end,i/Math.ceil(dist*2));if(q.y<2.65&&w.blocked(q.x,q.z,0))return false;}return true;}
function triggerScare(kind){if(scareTime>0)return;scareKind=kind;scareTime=kind==='fatal'?1.3:.92;scareModel.root.visible=true;scareModel.root.rotation.set(0,0,0);scareModel.root.position.set(0,-1.65,-2.4);scareLight.intensity=9;keys.clear();sound.scare?.();$('caption').textContent='';$('prompt').textContent='';}
function updateScare(dt){scareTime-=dt;const p=1-Math.max(0,scareTime)/(scareKind==='fatal'?1.3:.92);scareModel.root.position.set(Math.sin(p*27)*.07,-2.12,-Math.max(.64,2.9-Math.pow(p,.65)*2.35));camera.rotateZ(Math.sin(p*33)*.018);scareModel.root.rotation.z=Math.sin(p*18)*.12;scareModel.animate(t,'scare');scareLight.intensity=7+Math.sin(p*Math.PI)*5;if(scareTime<=0){scareTime=0;scareModel.root.visible=false;scareLight.intensity=0;if(scareKind==='fatal')finish('lost');else{say('A gravação ficou corrompida por um instante.',3);}}}
function nightLogic(dt){
 if(!phase.startsWith('night'))return;
 if(chaseTime>0){chaseTime-=dt;const d=entity.root.position.clone().sub(player);const dist=Math.hypot(d.x,d.z);entity.root.rotation.y=Math.atan2(-d.x,-d.z);if(dist>0.1){const dx=-d.x/dist*dt*3.15,dz=-d.z/dist*dt*3.15;const nx=entity.root.position.x+dx,nz=entity.root.position.z+dz;if(!w.blocked(nx,entity.root.position.z,.2))entity.root.position.x=nx;if(!w.blocked(entity.root.position.x,nz,.2))entity.root.position.z=nz;}entity.animate(t,'chase');if(dist<.9){triggerScare('fatal');return;}if(chaseTime<=0||Math.hypot(player.x-lodge.x,player.z-lodge.z)<2){chaseTime=0;entity.root.visible=false;say('O assobio cessou. Volte antes que ela apareça novamente.',5);updateGoal();}return;}
 const e=events[phase][manifest];if(!e){entity.root.visible=false;return;}
 const dist=Math.hypot(player.x-e.x,player.z-e.z);entity.root.position.set(e.x,e.y,e.z);entity.root.rotation.y=Math.atan2(player.x-e.x,player.z-e.z);entity.root.visible=dist<34;
 if(phase==='night1'&&dist<7&&!scareDone.has('first')){scareDone.add('first');triggerScare('first');return;}
 whistleTime-=dt;if(whistleTime<=0){sound.whistle(e.x,e.z,player,yaw);whistleTime=7+Math.random()*4;}
 if(e.form==='human'){if(transTime<0){entity.setForm('human');entity.animate(t);if(dist<13&&visible(e)&&raised){transTime=0;sound.transform(sound.pan(e.x,e.z,player,yaw));say('O assobio vem dela.',3);}}
 else{transTime+=dt;if(transTime<3.2){entity.setForm('transform');entity.animate(t,'transform',transTime/3.2);}else{entity.setForm('hybrid');entity.animate(t,'idle');}}}
 else{entity.setForm('bird');if(phase==='night2'){entity.root.position.set(e.x+Math.cos(t*.48)*2.5,e.y+Math.sin(t*.75)*.65,e.z+Math.sin(t*.48)*2.5);entity.root.rotation.y=-t*.48;entity.animate(t,'fly');}else{entity.animate(t,'idle');}}
 const valid=record&&raised&&battery>0&&visible(e)&&(e.form!=='human'||transTime>=2);
 if(valid){hold+=dt;$('prompt').textContent='Mantenha a entidade no quadro · '+Math.min(100,Math.floor(hold/1.35*100))+'%';if(hold>=1.35){if(!evidence.includes(e.name))evidence.push(e.name);say('EVIDÊNCIA REGISTRADA — '+e.name,4);hold=0;manifest++;transTime=-1;whistleTime=0;sound.wings();entity.root.visible=false;
 if(phase==='night2'&&manifest===1&&!promised){openDialog('O assobio','A voz parece esperar uma resposta. O que você faz?',[['Prometer uma oferenda para amanhã',()=>{promised=true;save();say('O assobio parou por alguns segundos.',4);}],['Ficar em silêncio',()=>{promised=false;save();say('Ela não gostou do silêncio.',4);}]]);}
 if(phase==='night2'&&manifest===events.night2.length){triggerScare('final');entity.setForm('hybrid');entity.root.visible=true;entity.root.position.set(e.x,0,e.z);chaseTime=12;sound.transform();say('CORRA!',3);}updateGoal();save();}}
 else hold=Math.max(0,hold-dt*.8);
}
function play(dt){
 if(paused)return;if(dialog){if(talkingNpc){talkingNpc.root.rotation.y=Math.atan2(player.x-talkingNpc.x,player.z-talkingNpc.z);talkingNpc.speak(t);}return;}if(scareTime>0){updateScare(dt);ui();return;}let x=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0),z=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0);const len=Math.hypot(x,z);let sprint=keys.has('ShiftLeft')||keys.has('ShiftRight'),crouch=keys.has('ControlLeft');if(len){x/=len;z/=len;let speed=sprint?5.25:crouch?1.8:3.25;let dx=(x*Math.cos(yaw)-z*Math.sin(yaw))*speed*dt,dz=(-x*Math.sin(yaw)-z*Math.cos(yaw))*speed*dt;if(!w.blocked(player.x+dx,player.z))player.x+=dx;if(!w.blocked(player.x,player.z+dz))player.z+=dz;foot-=dt;if(foot<=0){sound.step();foot=sprint?.29:.46;}}
 player.y+=((crouch?1.13:1.65)-player.y)*Math.min(1,dt*8);
 bobStrength+=( (len?(sprint?1.6:1):0)-bobStrength)*(1-Math.exp(-dt*7));gait+=dt*(sprint?14:9)*(len?1:.35);
 if(!camReady){smoothedYaw=yaw;smoothedPitch=pitch;camReady=true;}
 smoothedYaw+=(yaw-smoothedYaw)*(1-Math.exp(-dt*24));smoothedPitch+=(pitch-smoothedPitch)*(1-Math.exp(-dt*24));
 camera.position.copy(player);camera.position.y+=Math.sin(gait*2)*.022*bobStrength+Math.sin(t*1.5)*.008;
 camera.position.x+=Math.cos(yaw)*Math.sin(gait)*.033*bobStrength;camera.position.z-=Math.sin(yaw)*Math.sin(gait)*.033*bobStrength;
 camera.rotation.set(smoothedPitch+Math.sin(gait*2)*.012*bobStrength+Math.sin(t*1.6)*.003,smoothedYaw+Math.sin(gait)*.008*bobStrength,Math.sin(gait)*.022*bobStrength+Math.sin(t*1.7)*.004,'YXZ');
 camera.fov+=(68/zoom+(sprint&&len?3:0)-camera.fov)*(1-Math.exp(-dt*12));camera.updateProjectionMatrix();camera.updateMatrixWorld();
 if(record)recordTime+=dt;if(raised&&(record||nv)){battery=Math.max(0,battery-dt*(nv?.38:.16));if(battery===0){record=nv=false;say('Bateria esgotada. Recarregue na hospedagem.',4);}}
 torch.intensity=flash?30:0;nvLight.intensity=raised&&nv?48:0;renderer.toneMappingExposure=raised&&nv?1.7:1.15;for(const p of w.npcs){const d=Math.hypot(player.x-p.x,player.z-p.z);if(p.marker)p.marker.visible=d<25&&!interviews.has(p.name)||d<5;if(d<8&&phase.startsWith('day')){p.root.rotation.y=Math.atan2(player.x-p.x,player.z-p.z);}}const n=nearTarget();$('prompt').textContent=n?'[E] '+n.label:'';nightLogic(dt);sound.update(dt,phase.startsWith('night')&&entity.root.visible);if(t>subtitleUntil)$('caption').textContent='';ui();
}
function enterLab(){initAudio();mode='lab';paused=false;dialog=false;unlock();keys.clear();ui();labStart=t;labForm='human';model.setForm(labForm);showPanel(title+'<h2>Estúdio da Matinta</h2><p>Modelos 3D procedurais articulados · prévia de produção.</p><div class="buttons"><button id="human">Humana</button><button id="hybrid">Híbrida</button><button id="bird">Ave</button><button id="transform">Transformação</button><button id="whistle">Ouvir assobio</button><button id="spin">Girar / parar</button><button id="labPlay" class="primary">Jogar episódio</button></div>');$('panel').style.background='linear-gradient(90deg,#101611f0 0%,#101611a0 37%,#0000 65%)';$('panel').style.justifyContent='flex-start';$('card').style.width='min(320px,44vw)';for(const f of ['human','hybrid','bird','transform'])actionButton(f,()=>{labForm=f;labStart=t;model.setForm(f);if(f==='transform')sound.transform();});actionButton('whistle',()=>sound.whistle(0,0,null,0));actionButton('spin',()=>labAuto=!labAuto);actionButton('labPlay',()=>{$('panel').style.background='';$('panel').style.justifyContent='';$('card').style.width='';start();});}
function loop(){requestAnimationFrame(loop);const dt=Math.min(.05,clock.getDelta());t+=dt;
 if(mode==='lab'){if(labAuto)labAngle+=dt*.38;model.animate(t,labForm==='transform'?'transform':labForm==='bird'?'fly':'idle',Math.min(1,(t-labStart)/3.2));labCam.position.set(Math.sin(labAngle)*5-1.3,1.65,Math.cos(labAngle)*5);labCam.lookAt(-.7,1.2,0);renderer.render(labScene,labCam);return;}
 if(mode==='intro'){introLoop(dt);ui();if(mode==='intro'){renderer.render(intro.scene,intro.camera);return;}}
 w.animate(t);if(mode==='travel'){travel(dt);ui();}else if(mode==='play')play(dt);else if(mode==='menu'){camera.position.set(-18,3,28);camera.lookAt(2,1.3,-5);}
 renderer.render(w.scene,camera);
}
$('start').disabled=false;$('start').textContent='Iniciar investigação';$('start').onclick=start;$('lab').disabled=false;$('lab').onclick=enterLab;$('resume').hidden=!readSave();$('resume').onclick=restore;loop();
