import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('http://127.0.0.1:8765/?qa=1',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForTimeout(3000);
 const boot=await page.evaluate(()=>({hook:!!window.__terraDefinitive,panel:document.querySelector('#panel')?.textContent||'',canvases:document.querySelectorAll('canvas').length}));
 if(!boot.hook)throw Error('Boot failed: '+JSON.stringify({boot,errors}));
 await page.waitForTimeout(700);
 await page.screenshot({path:'artifacts/definitive/menu.png'});
 await page.evaluate(()=>window.__terraDefinitive.start());
 await page.waitForTimeout(16000);
 await page.screenshot({path:'artifacts/definitive/intro-to-play.png'});
 await page.evaluate(()=>window.__terraDefinitive.collect('fita'));
 await page.evaluate(()=>window.__terraDefinitive.collect('promessa'));
 await page.evaluate(()=>window.__terraDefinitive.collect('gesso'));
 await page.evaluate(()=>window.__terraDefinitive.collect('costura'));
 await page.evaluate(()=>window.__terraDefinitive.collect('registro'));
 await page.evaluate(()=>window.__terraDefinitive.choice());
 await page.screenshot({path:'artifacts/definitive/final-choice.png'});
 await page.evaluate(()=>window.__terraDefinitive.ending('testemunha'));
 await page.waitForTimeout(250);
 const state=await page.evaluate(()=>window.__terraDefinitive.state());
 const text=await page.locator('#panel').textContent();
 if(errors.length)throw Error(errors.join('\n'));
 if(state.discovered.length!==5)throw Error('Evidence count did not reach five');
 if(!text.includes('A testemunha'))throw Error('Truth ending missing');
 await page.screenshot({path:'artifacts/definitive/ending.png'});
 for(const type of ['silencio','nome']){
  await page.evaluate(t=>window.__terraDefinitive.choice(),type);
  await page.waitForTimeout(80);
  await page.evaluate(t=>window.__terraDefinitive.ending(t),type);
  await page.waitForTimeout(100);
 }
 const panel=await page.locator('#panel').textContent();
 if(!panel.includes('O nome da vila'))throw Error('Entity-name ending missing');
 await page.screenshot({path:'artifacts/definitive/ending-name.png'});
 console.log(JSON.stringify({state,textErrors:errors,screenshots:['artifacts/definitive/menu.png','artifacts/definitive/intro-to-play.png','artifacts/definitive/final-choice.png','artifacts/definitive/ending.png','artifacts/definitive/ending-name.png']}));
}finally{await browser.close()}
