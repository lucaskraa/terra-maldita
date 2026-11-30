import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:960,height:640}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',msg=>{if(msg.type()==='error'&&/shader error|validate_status|gl_invalid/i.test(msg.text()))errors.push(msg.text());});
 await page.goto('http://127.0.0.1:8765/?qa=1',{waitUntil:'domcontentloaded',timeout:45000});
 await page.waitForFunction(()=>!!window.__terraQA,{timeout:45000});
 for(const seconds of [8,15,25,43,70,76]){const calls=await page.evaluate(t=>window.__terraQA.introAt(t),seconds);if(calls<1)throw Error('Intro did not render at '+seconds);}
 const report=await page.evaluate(()=>{
  const q=window.__terraQA,check=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify(q.state()));},report=[];
  q.prepare();check(q.state().characters===8,'eight residents');q.rest();check(q.state().mode==='play','day one documents mandatory');check(q.collectChapter().length===3,'day one documents');q.rest();check(q.state().mode==='rest','enter lodging');
  q.step(6.6);check(q.state().phase==='night1'&&q.state().mode==='rest','night transition');q.step(11);check(q.state().mode==='play','exit lodging');
  function capture(){
   check(q.aim().visible,'aim');let count=q.state().evidence.length;
   q.capture(false);q.step(2.4);check(q.state().evidence.length===count,'no automatic capture');
   q.capture(true);for(let i=0;i<30&&q.state().evidence.length===count;i++){q.aim();q.step(.10);}q.capture(false);
   check(q.state().evidence.length===count+1,'hold records evidence');report.push(q.state().evidence.at(-1));
  }
  capture();capture();capture();q.rest();q.step(18);check(q.state().phase==='day2'&&q.state().mode==='play','morning');
  q.day2();q.rest();check(q.state().mode==='play','day two documents mandatory');check(q.collectChapter().length===4,'day two documents');q.rest();q.step(18);check(q.state().phase==='night2','second night');
  check(q.aim().visible,'human sighting');q.step(10.5);capture();q.promise();capture();capture();
  check(q.state().escapeActive,'escape triggered');q.dock();q.step(7.2);check(q.state().mode==='rescue','board rescue boat');
  q.step(11.3);check(q.state().mode==='end','ending');check(q.state().evidence.length===6,'six evidence files');
  return {report,ending:q.state()};
 });
 if(errors.length)throw Error(errors.join('\n'));
 console.log(JSON.stringify({campaign:report,pageErrors:errors}));await page.evaluate(()=>window.__terraQA.release());await page.locator('#again').waitFor({state:'visible'});
}finally{await browser.close();}
