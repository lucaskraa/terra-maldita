import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1100,height:720}});
 const errors=[],responses=new Set(),played=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.ok()&&r.url().includes('/assets/sfx/'))responses.add(r.url().split('/').pop());});
 await page.addInitScript(()=>{window.__audioStarts=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer)window.__audioStarts.push({duration:this.buffer.duration,rate:this.playbackRate.value,at:args[0]||0,offset:args[1]||0});return start.apply(this,args);};});
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded',timeout:45000});
 await page.locator('#start:not([disabled])').waitFor({state:'attached',timeout:45000});
 await page.locator('#extras').click();await page.locator('#lab').click();
 await page.locator('#transform').click();
 await page.locator('#labName').filter({hasText:'áudio novo'}).waitFor({timeout:30000});
 await page.waitForTimeout(7700);
 const starts=await page.evaluate(()=>window.__audioStarts);
 if(!starts.some(x=>Math.abs(x.duration-6.2)<.08))throw Error('long scream never scheduled');
 if(!starts.some(x=>Math.abs(x.duration-3.453)<.08))throw Error('final roar never scheduled');
 await page.locator('#attack').click();await page.locator('#stage.scare-preview').waitFor({timeout:30000});await page.locator('#labName').filter({hasText:'áudio novo'}).waitFor({state:'attached',timeout:1000});await page.waitForTimeout(570);
 const attack=await page.evaluate(()=>window.__audioStarts);
 if(!responses.has('matinta-human-attack.ogg')||!attack.some(x=>Math.abs(x.duration-1.16)<.08&&x.rate===1))throw Error('new human scream never scheduled');
 if(await page.locator('#panel').isVisible())throw Error('inspection panel covers preview');
 await page.screenshot({path:'attack-preview.png'});
 await page.locator('#stage.scare-preview').waitFor({state:'detached',timeout:10000});
 if(!await page.locator('#panel').isVisible())throw Error('inspection panel did not return');
 const geometry=await page.evaluate(async()=>{
 const {matinta}=await import('/src/characters.js?v=122');const m=matinta();m.setForm('hybrid');m.animate(0,'idle');const seams=[];m.root.traverse(o=>{if(o.name==='Matinta continuous joint')seams.push(o);});if(seams.length!==15)throw Error('unexpected continuous joint count '+seams.length);
 const before=seams.map(o=>o.geometry.attributes.position.array.slice());let moved=0;
 for(let i=0;i<=120;i++){m.animate(i/60,'grab');for(const o of seams){for(const name of ['position','normal'])if(!o.geometry.attributes[name].array.every(Number.isFinite))throw Error('nonfinite joint');}}
 for(let j=0;j<seams.length;j++)if(seams[j].geometry.attributes.position.array.some((v,i)=>Math.abs(v-before[j][i])>.001))moved++;
 if(moved<9)throw Error('joint surfaces do not follow pose');return {seams:seams.length,moved};
 });
 const locomotion=await page.evaluate(async()=>{
 const {matinta,person}=await import('/src/characters.js?v=122');
 const cast=['Dona Lúcia','Seu Antônio','Dona Celina','Marcos','Seu Raimundo','Dona Amélia'];let frames=0;
 function check(root){root.traverse(o=>{if(![...o.position.toArray(),...o.rotation.toArray().slice(0,3),...o.scale.toArray()].every(Number.isFinite))throw Error('invalid pose');});}
 for(const name of cast){const p=person({name,gender:name.startsWith('Dona')?'f':'m'});let range=0;for(let i=0;i<90;i++){p.animate(i/30,1,i/30*.8);check(p.root);range=Math.max(range,Math.abs(p.legs[0].ankle.rotation.x));frames++;}if(range<.15)throw Error('ankle inactive '+name);p.animate(4,0);if(p.legs.some(l=>Math.abs(l.ankle.rotation.x)>1e-7))throw Error('idle reset');}
 const m=matinta();for(const [form,mode,speed] of [['human','walk',.85],['hybrid','walk',.9],['hybrid','chase',3.15],['bird','walk',.7],['bird','fly',2]]){m.setForm(form);for(let i=0;i<90;i++){m.animate(i/30,mode,0,null,i/30*speed);check(m.root);frames++;}}
 return {cast:cast.length,frames};
 });
 await page.locator('#hybrid').click();await page.locator('#walkPose').click();await page.waitForTimeout(500);await page.locator('#runPose').click();await page.waitForTimeout(500);await page.locator('#idlePose').click();
 if(errors.length)throw Error(errors.join('\n'));
 console.log(JSON.stringify({audioFiles:[...responses],longScream:true,finalRoar:true,humanAttack:true,continuousJoints:geometry,locomotion,pageErrors:errors}));
}finally{await browser.close();}
