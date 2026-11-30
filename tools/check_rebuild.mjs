import {chromium} from 'playwright';

const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage({viewport:{width:1280,height:720}});
  const errors=[];
  page.on('pageerror',e=>errors.push('page:'+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console:'+m.text())});
  await page.goto('http://127.0.0.1:8765/?qa=1',{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction(()=>!!window.__terraRebuild,{timeout:45000});
  await page.waitForTimeout(600);
  const menu=await page.evaluate(()=>({title:document.title,panel:document.querySelector('#panel').textContent.trim(),qa:window.__terraRebuild.state()}));
  await page.screenshot({path:'artifacts/rebuild-2/menu.png'});
  await page.evaluate(()=>window.__terraRebuild.start());
  await page.waitForTimeout(15000);
  await page.screenshot({path:'artifacts/rebuild-2/intro.png'});
  for(let i=0;i<6;i++)await page.evaluate(()=>window.__terraRebuild.advance());
  await page.evaluate(()=>window.__terraRebuild.collect('contrato'));
  await page.evaluate(()=>window.__terraRebuild.openJournal());
  await page.screenshot({path:'artifacts/rebuild-2/journal.png'});
  await page.evaluate(()=>window.__terraRebuild.chooseEnding('truth'));
  await page.waitForTimeout(250);
  const end=await page.evaluate(()=>window.__terraRebuild.state());
  const panel=await page.locator('#panel').textContent();
  if(errors.length)throw new Error(errors.join('\n'));
  if(end.chapter<6)throw new Error('Chapter progression failed');
  if(!panel.includes('O nome inteiro'))throw new Error('Ending truth missing');
  await page.screenshot({path:'artifacts/rebuild-2/ending-truth.png'});
  for(const type of ['silence','revenge']){
    await page.evaluate(t=>window.__terraRebuild.chooseEnding(t),type);
    await page.waitForTimeout(100);
  }
  const finalPanel=await page.locator('#panel').textContent();
  if(!finalPanel.includes('A próxima testemunha'))throw new Error('Revenge ending missing');
  await page.screenshot({path:'artifacts/rebuild-2/ending-revenge.png'});
  console.log(JSON.stringify({menu,end,panelErrors:errors,screenshots:['artifacts/rebuild-2/menu.png','artifacts/rebuild-2/intro.png','artifacts/rebuild-2/journal.png','artifacts/rebuild-2/ending-truth.png','artifacts/rebuild-2/ending-revenge.png']}));
}finally{await browser.close()}
