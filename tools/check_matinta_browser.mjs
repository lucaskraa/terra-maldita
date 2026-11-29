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
 await page.waitForTimeout(2500);
 const starts=await page.evaluate(()=>window.__audioStarts);
 if(!starts.some(x=>Math.abs(x.duration-6.2)<.08))throw Error('long scream never scheduled');
 await page.locator('#attack').click();await page.waitForTimeout(750);
 const attack=await page.evaluate(()=>window.__audioStarts);
 if(!attack.some(x=>Math.abs(x.duration-3.79)<.09))throw Error('bird attack never scheduled');
 await page.screenshot({path:'attack-preview.png'});
 await page.waitForTimeout(1800);
 if(errors.length)throw Error(errors.join('\n'));
 console.log(JSON.stringify({audioFiles:[...responses],longScream:true,birdAttack:true,pageErrors:errors}));
}finally{await browser.close();}
