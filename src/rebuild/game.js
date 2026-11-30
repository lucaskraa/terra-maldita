import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createWorld,makeTexture} from './world.js';
import {CAMPAIGN,CLUES,CHARACTERS} from './campaign.js';

const $=(id)=>document.getElementById(id);
const renderer=new T.WebGLRenderer({antialias:false,powerPreference:"high-performance"});
renderer.setPixelRatio(1); renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.LinearToneMapping; renderer.toneMappingExposure=.95;
document.querySelector("#stage").appendChild(renderer.domElement);

const world=createWorld();
const camera=new T.PerspectiveCamera(62,16/9,.06,220);
camera.rotation.order="YXZ"; world.scene.add(camera);
const clock=new T.Clock();
const keys=new Set();
let mode="menu", chapter=0, night=false, elapsed=0, gameTime=0, yaw=0, pitch=0, smoothYaw=0, smoothPitch=0;
let player=new T.Vector3(-20,1.65,27), paused=false, dialog=false, introTime=0, menuTime=0;
let footstep=0, bob=0, battery=100, holding=false, endingChoice=null;
const discovered=new Set(["fita","grande_mapa"]); const interviews=new Set(); const journal=[];
let lastSave=0, ambient=null, ctx=null;

function resize(){
  const iw=innerWidth, ih=innerHeight;
  const scale=Math.min(iw/384,ih/216);
  const w=Math.max(384,Math.round(iw/scale)); const h=Math.max(216,Math.round(ih/scale));
  renderer.setSize(w,h,false); renderer.domElement.style.width="100%"; renderer.domElement.style.height="100%";
  camera.aspect=iw/ih; camera.updateProjectionMatrix();
}
addEventListener("resize",resize); resize();

function save(){
  try{localStorage.setItem("terra-maldita-rebuild-2",JSON.stringify({chapter,discovered:[...discovered],interviews:[...interviews],journal,night,endingChoice}));}
  catch(e){console.error("Save failed",e)}
}
function load(){
  try{
    const d=JSON.parse(localStorage.getItem("terra-maldita-rebuild-2")||"null"); if(!d)return false;
    chapter=Math.max(0,Math.min(CAMPAIGN.length-1,d.chapter||0));
    for(const id of d.discovered||[])discovered.add(id);
    for(const n of d.interviews||[])interviews.add(n);
    for(const id of d.journal||[])journal.push(id);
    night=!!d.night; endingChoice=d.endingChoice||null; return true;
  }catch(e){console.error("Load failed",e);return false}
}

function setLighting(){
  world.scene.traverse(o=>{
    if(o.isDirectionalLight){o.intensity=night?.65:2.1}
    if(o.isHemisphereLight){o.intensity=night?.22:1.5}
  });
  world.waterMat.uniforms.night.value=night?1:0;
  world.scene.fog.color.set(night?0x0d1615:0x9ba994);
  world.scene.background.copy(world.scene.fog.color);
  document.querySelector("#stage").classList.toggle("night",night);
}

function initAudio(){
  if(ctx)return;
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  const master=ctx.createGain(); master.gain.value=.16; master.connect(ctx.destination);
  const o1=ctx.createOscillator(), o2=ctx.createOscillator(), g=ctx.createGain();
  o1.type="triangle"; o2.type="sine"; o1.frequency.value=54; o2.frequency.value=61;
  g.gain.value=.018; o1.connect(g); o2.connect(g); g.connect(master); o1.start(); o2.start();
  ambient={ctx,master,g};
}
function tone(freq=220,duration=.2,volume=.04,pan=0){
  if(!ctx)return;
  const o=ctx.createOscillator(), g=ctx.createGain(), p=ctx.createStereoPanner();
  o.type="sine"; o.frequency.setValueAtTime(freq,ctx.currentTime);
  o.frequency.exponentialRampToValueAtTime(freq*.72,ctx.currentTime+duration);
  g.gain.setValueAtTime(volume,ctx.currentTime); g.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+duration);
  p.pan.value=pan; o.connect(g).connect(p).connect(ambient.master); o.start(); o.stop(ctx.currentTime+duration);
}
function whistle(pan=0){
  tone(night?760:680,.8,.026,pan);
  setTimeout(()=>tone(night?620:590,.65,.018,pan),220);
}

function hidePanel(){document.querySelector("#panel").classList.add("hidden")}
function showPanel(html){
  const p=document.querySelector("#panel"); p.classList.remove("hidden"); p.innerHTML=html;
}
function openDialog(title,text,choices=[]){
  dialog=true; paused=false; holding=false;
  document.exitPointerLock?.();
  showPanel(`<section class="dialog-card"><p class="kicker">${title}</p><p class="dialog-text">${text}</p><div class="choice-list">${choices.map((c,i)=>`<button data-choice="${i}">${c.label}</button>`).join("")}</div></section>`);
  [...document.querySelectorAll("[data-choice]")].forEach(b=>{
    b.onclick=()=>{const fn=choices[Number(b.dataset.choice)]?.fn; dialog=false; hidePanel(); if(fn)fn(); lock();};
  });
}

function lock(){if(matchMedia("(pointer:fine)").matches&&renderer.domElement.requestPointerLock&&!document.pointerLockElement)renderer.domElement.requestPointerLock()}

function start(){
  initAudio(); ctx?.resume(); chapter=0; discovered.clear(); discovered.add("fita"); discovered.add("grande_mapa");
  interviews.clear(); journal.length=0; player.set(-20,1.65,27); yaw=-.1; pitch=0;
  night=false; mode="intro"; introTime=0; hidePanel(); setLighting();
  save();
}
function continueGame(){
  if(load()){mode="play"; hidePanel(); setLighting(); player.set(-20,1.65,27); lock();}
  else start();
}
function intro(){
  introTime+=clock.getDelta();
  const t=introTime;
  const positions=[[ -8,2.2,20, -8,1.5,16],[ -12,1.7,18, -9,1.4,16],[ -9,1.35,15, -9,1.3,18]];
  let i=t<5?0:t<10?1:2;
  let p=positions[i]; camera.position.set(p[0],p[1],p[2]); camera.lookAt(p[3],p[4],p[5]);
  document.querySelector("#caption").textContent=t<3?"Janeiro de 1998. Rádio Fluvial, estação 7.3.":
    t<7?"Lara: “Conceição? Eu gravei isso antes de você sumir.”":
    t<11?"Na fita, alguém responde com o assobio da vila.":
    "Vila do Ingá. Às 16:40. A margem espera.";
  if(t>14){mode="play"; player.set(-20,1.65,27); yaw=-.1; pitch=0; hidePanel(); document.querySelector("#objective").textContent=CAMPAIGN[chapter].objective; lock();}
}

function collect(id){
  if(discovered.has(id))return;
  discovered.add(id); if(!journal.includes(id))journal.push(id);
  tone(440,.16,.035); openDialog(CLUES[id].title,CLUES[id].text,[{label:"Guardar no diário",fn:()=>{save();}}]);
  save(); checkProgress();
}

function NPC(name){return world.npcs.find(n=>n.name===name)}
function talk(name){
  if(interviews.has(name)){openDialog(name,"Você já ouviu o que ela podia dizer.",[{label:"Voltar",fn:()=>{}}]);return}
  interviews.add(name);
  const lines={
    "Dona Benigna":["A Matinta não veio para nos punir.","Quando Conceição tentou dizer o que estava na fita, todos fingiram que a voz não era dela."],
    "Seu Laudelino":["Eu reconheço os passageiros pelas mãos.","Na enchente de 1988, vi Lara sair do rio antes de o barco chegar."],
    "Dalva":["A empreiteira não comprou terras. Comprou nomes.","O prefeito apagou a pessoa que recusou vender."],
    "Nilo":["O transmissor grava quem fala, não só o que fala.","A frequência 7.3 repete nomes de mortos às duas da manhã."],
    "Prefeito Avelino":["A vila decidiu ficar silenciosa.","Só Lara pode fazer a fita voltar a ser prova."],
    "Iara":["A capela antiga não foi construída para orar.","Ela foi construída para guardar os nomes que o rio levou."]
  };
  const [line1,line2]=lines[name];
  openDialog(name,line1+" "+line2,[{label:"Anotar no diário",fn:()=>{journal.push("talk:"+name);save();}}, {label:"Perguntar o que aconteceu em 1988",fn:()=>openDialog(name,"1988 não foi uma cheia normal. Conceição viu a firma marcando casas que ainda estavam habitadas.",[{label:"Voltar",fn:()=>{}}])}]);
  checkProgress();
}

function checkProgress(){
  const req={
    0:["fita","grande_mapa"],
    1:["relogio","prata"],
    2:["contrato","balao"],
    3:["campa","selo"],
    4:["fio","frequencia"],
    5:["chave","promessa"],
    6:["verdade"]
  };
  const ids=req[chapter]||[];
  if(ids.length&&ids.every(id=>discovered.has(id))){
    if(chapter<6){
      setTimeout(()=>openDialog("Capítulo concluído","A investigação mudou de posição. "+CAMPAIGN[chapter+1].briefing,[{label:"Seguir viagem",fn:advance}]),120);
    }
  }
}

function near(){
  if(chapter===0&&Math.hypot(player.x+8,player.z-20)<2.2)return {label:"Sair da estação com os registros",fn:()=>advance()};
  for(const [id,obj] of Object.entries(world.evidence)){
    if(discovered.has(id))continue;
    if(Math.hypot(player.x-obj.position.x,player.z-obj.position.z)<1.8)return {label:"Examinar "+(CLUES[id]?.title||id),fn:()=>collect(id)};
  }
  for(const npc of world.npcs){
    if(Math.hypot(player.x-npc.x,player.z-npc.z)<2.2)return {label:"Conversar com "+npc.name,fn:()=>talk(npc.name)};
  }
  for(const door of world.doors){
    if(Math.hypot(player.x-door.x,player.z-door.z)<1.8)return {label:door.open?"Fechar porta":"Abrir porta",fn:()=>{door.open=!door.open; tone(90,.18,.04)}};
  }
  if(Math.hypot(player.x-18,player.z+12)<2.2)return {label:"Sintonizar rádio 7.3",fn:radioPuzzle};
  if(Math.hypot(player.x,player.z+41)<2.2)return {label:"Abrir o poço da viração",fn:finalPuzzle};
  if(Math.hypot(player.x+20,player.z-27)<3)return {label:"Salvar e descansar",fn:()=>{save();night=!night;setLighting();tone(night?180:280,.5,.03)}};
  return null;
}

function radioPuzzle(){
  if(!discovered.has("fio"))collect("fio");
  openDialog("Radio Fluvial","Três frequencias aparecem no visor. A segunda repete uma batida cardiaca.","");
  openDialog("Radio Fluvial","Ajuste a escala:",[
    {label:"7.1 — sinal infantil",fn:()=>openDialog("Sem resposta","A frequência termina em ruido.",[{label:"Tentar de novo",fn:radioPuzzle}])},
    {label:"7.3 — batida dupla",fn:()=>{collect("frequencia"); openDialog("Fita encoberta","Nilo diz: “Não é um assobio gravado. É uma pessoa copiando o assobio.”",[ {label:"Registrar",fn:()=>advance()} ])}},
    {label:"7.7 — musica",fn:()=>openDialog("Sem resposta","Só a recepção da estação.",[{label:"Tentar de novo",fn:radioPuzzle}])}
  ]);
}

function finalPuzzle(){
  if(!discovered.has("promessa"))collect("promessa");
  openDialog("Poço da viração","A água mostra três nomes: CONCEIÇÃO, LARA e INGA. Apenas um será pronunciado publicamente.",[
    {label:"Dizer a verdade pública",fn:()=>chooseEnding("truth")},
    {label:"Ocultar Lara e proteger a vila",fn:()=>chooseEnding("silence")},
    {label:"Usar a fita contra Avelino",fn:()=>chooseEnding("revenge")}
  ]);
}

function chooseEnding(type){
  endingChoice=type; save();
  const endings={
    truth:["O nome inteiro","Lara publica a fita e a lista de nomes. A empreiteira perde a licença. Benigna sai da vila antes da cheia; Dona Iara confirma que a Matinta foi criada para impedir o esquecimento."],
    silence:["A margem fica calada","Lara entrega apenas a gravação parcial. A vila evita a remoção, mas a fita continua como segredo familiar. Anos depois, alguém assobia o nome de Conceição no rio."],
    revenge:["A próxima testemunha","Lara edita a voz de Avelino em uma confissão falsa. Ele desaparece em um acidente, mas a vila percebe a manipulação. Lara recebe uma nova fita sem remetente."]
  };
  const [title,text]=endings[type];
  mode="ending";
  showPanel(`<section class="ending-card"><p class="kicker">Desfecho escolhido</p><h1>${title}</h1><p>${text}</p><p class="record">Pistas: ${discovered.size}/13 · Conversas: ${interviews.size}/6</p><button id="again">Começar novamente</button><button id="menu">Menu principal</button></section>`);
  $("again").onclick=start; $("menu").onclick=goMenu;
}

function advance(){
  if(chapter<CAMPAIGN.length-1){chapter++;night=chapter===3||chapter===4||chapter===5||chapter===6;setLighting();player.set(-20,1.65,27);document.querySelector("#objective").textContent=CAMPAIGN[chapter].objective;save();tone(330,.25,.04);}
  else finalPuzzle();
}

function openJournal(){
  dialog=true;
  document.exitPointerLock?.();
  const ids=[...discovered].filter(id=>CLUES[id]);
  showPanel(`<section class="journal"><p class="kicker">Diário de campo · Lara Almeida</p><h2>${CAMPAIGN[chapter].title}</h2><div class="journal-pages">${ids.map(id=>`<article><h3>${CLUES[id].title}</h3><p>${CLUES[id].text}</p></article>`).join("")||"<p>Nenhum registro.</p>"}</div><button id="closeJournal">Fechar diário</button></section>`);
  $("closeJournal").onclick=()=>{dialog=false;hidePanel();lock()};
}

function goMenu(){
  mode="menu"; paused=false; dialog=false; document.exitPointerLock?.();
  showPanel(`<section class="title-card"><p class="kicker">Rastro da margem · 1998</p><h1>TERRA<br>MALDITA</h1><p>Uma investigação em Vila do Ingá</p><div class="menu-actions"><button id="newGame" class="primary">Nova investigação</button><button id="continueGame">Continuar</button><button id="credits">Créditos</button></div><p class="build">REBUILD 2.0</p></section>`);
  $("newGame").onclick=start; $("continueGame").onclick=continueGame;
  $("credits").onclick=()=>openDialog("Créditos","Terra Maldita — reconstrução integral. Matinta Pereira é apresentada como interpretação ficcional da tradição paraense.",[{label:"Voltar",fn:goMenu}]);
  setLighting();
}

function updatePlayer(dt){
  if(dialog||paused||mode!=="play")return;
  let x=(keys.has("KeyD")?1:0)-(keys.has("KeyA")?1:0);
  let z=(keys.has("KeyW")?1:0)-(keys.has("KeyS")?1:0);
  const len=Math.hypot(x,z); if(len){x/=len;z/=len;const speed=keys.has("ShiftLeft")?4.8:3.0;
    const dx=(x*Math.cos(yaw)-z*Math.sin(yaw))*speed*dt, dz=(-x*Math.sin(yaw)-z*Math.cos(yaw))*speed*dt;
    if(!world.blocked(player.x+dx,player.z,.28))player.x+=dx;
    if(!world.blocked(player.x,player.z+dz,.28))player.z+=dz;
    bob+=dt*speed*1.7; footstep-=Math.hypot(dx,dz);
    if(footstep<0){footstep=.9;tone(62,.035,.018,0)}
  }
  smoothYaw+=(yaw-smoothYaw)*(1-Math.exp(-dt*18)); smoothPitch+=(pitch-smoothPitch)*(1-Math.exp(-dt*18));
  camera.position.copy(player); camera.position.y+=Math.sin(bob*2)*.018;
  camera.rotation.set(smoothPitch, smoothYaw, Math.sin(bob)*.003,"YXZ");
  for(const npc of world.npcs){
    npc.root.rotation.y=Math.atan2(player.x-npc.x,player.z-npc.z);
    npc.root.position.y=Math.sin(gameTime*1.1+npc.name.length)*.012;
    npc.root.rotation.z=Math.sin(gameTime*.7+npc.name.length)*.008;
  }
  const target=near(); document.querySelector("#prompt").textContent=target?"[E] "+target.label:"";
  if(keys.has("KeyV")){} 
  if(Math.random()<dt*.006&&night&&chapter>2)whistle(Math.random()*1.8-.9);
}

function pause(){
  paused=!paused;
  if(paused){document.exitPointerLock?.();showPanel(`<section class="pause-card"><p class="kicker">Investigação interrompida</p><h2>Pausado</h2><button id="resume">Continuar</button><button id="savePause">Salvar</button><button id="menuPause">Menu</button></section>`);$("resume").onclick=()=>{paused=false;hidePanel();lock};$("savePause").onclick=save;$("menuPause").onclick=goMenu;}
  else hidePanel();
}

document.addEventListener("mousemove",(e)=>{
  if(mode==="play"&&!dialog&&!paused&&(document.pointerLockElement===renderer.domElement||e.buttons===1)){
    yaw-=e.movementX*.0022; pitch=Math.max(-1.15,Math.min(1.15,pitch-e.movementY*.0022));
  }
});
document.addEventListener("pointerlockchange",()=>{if(!document.pointerLockElement&&mode==="play"&&!dialog&&!paused&&renderer.domElement.matches(":hover"))pause()});
renderer.domElement.addEventListener("click",()=>{if(mode==="play")lock()});
addEventListener("keydown",(e)=>{
  if(e.code==="Escape"){if(mode==="play"&&!dialog){pause()}return}
  keys.add(e.code);
  if(e.code==="KeyE"&&!dialog&&!paused&&mode==="play")near()?.fn();
  if(e.code==="KeyJ"&&!paused&&mode==="play")openJournal();
  if(e.code==="Space")holding=true;
});
addEventListener("keyup",(e)=>{keys.delete(e.code);if(e.code==="Space")holding=false});

function menuUpdate(dt){
  menuTime+=dt;
  camera.position.set(-24+Math.sin(menuTime*.08)*2,2.3,23);
  camera.lookAt(-10,1.4,12);
  world.npcs.forEach((n,i)=>n.root.position.y=Math.sin(menuTime*1.2+i)*.018);
}

function loop(){
  requestAnimationFrame(loop);
  const dt=Math.min(.1,clock.getDelta()); gameTime+=dt;
  world.waterMat.uniforms.time.value=gameTime;
  if(mode==="menu")menuUpdate(dt);
  if(mode==="intro")intro();
  if(mode==="play")updatePlayer(dt);
  document.querySelector("#hud").classList.toggle("active",mode==="play");
  const chapterTitle=document.querySelector("#chapterTitle");
  if(chapterTitle)chapterTitle.textContent=CAMPAIGN[chapter].title;
  const place=document.querySelector("#place");
  if(place)place.textContent=CAMPAIGN[chapter].place;
  if(gameTime>lastSave+30&&mode==="play"){save();lastSave=gameTime}
  renderer.render(world.scene,camera);
}

// Stable QA hook for real browser and campaign checks.
if(location.hostname==="localhost"||location.hostname==="127.0.0.1"){
  window.__terraRebuild={state:()=>({mode,chapter,night,discovered:[...discovered],interviews:[...interviews],position:[player.x,player.y,player.z]}),start,advance,collect,chooseEnding,openJournal,goMenu};
  if(new URLSearchParams(location.search).has("qa"))start();
}

goMenu(); loop();
