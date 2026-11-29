import {chromium} from "playwright";
import fs from "node:fs/promises";
const folder="visual-037";await fs.mkdir(folder,{recursive:true});
const browser=await chromium.launch({headless:true,args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const errors=[],shots=[];
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 page.on("pageerror",e=>errors.push(e.message));
 page.on("console",m=>{if(m.type()==="error"&&/shader error|validate_status|gl_invalid/i.test(m.text()))errors.push(m.text());});
 await page.goto("http://127.0.0.1:8765/?qa=1",{waitUntil:"domcontentloaded",timeout:45000});
 await page.waitForFunction(()=>!!window.__terraQA,{timeout:45000});
 for(const t of [3,8,14.5,16.4,25,37,55,69.9,75.8,77.2]){
  const calls=await page.evaluate(t=>window.__terraQA.introAt(t),t);if(calls<1)throw Error("No draw calls "+t);
  const file="intro-"+t+".png";await page.screenshot({path:folder+"/"+file});shots.push({file,calls});
 }
 const landmarks=await page.evaluate(()=>window.__terraQA.landmarks());
 if(landmarks.length!==7)throw Error("Wrong landmark count");
 for(const p of landmarks){const info=await page.evaluate(n=>window.__terraQA.visualAt(n),p.name);if(info.calls<1)throw Error("No draw calls "+p.name);const file=p.name.normalize("NFD").replace(/\p{M}/gu,"").replace(/[^A-Z]+/g,"-")+".png";await page.screenshot({path:folder+"/"+file});shots.push({file,...info});}
 for(const p of [landmarks[0],landmarks.at(-1)]){await page.evaluate(n=>window.__terraQA.visualAt(n,true),p.name);const file="night-"+p.type+".png";await page.screenshot({path:folder+"/"+file});shots.push({file});}
 for(const name of ["Dona Lúcia","Seu Antônio","Dona Celina","Marcos","Seu Raimundo","Dona Amélia","Dona Irene","João"]){const info=await page.evaluate(n=>window.__terraQA.castAt(n),name);if(!info.calls||!info.triangles)throw Error("Missing cast "+name);const file="cast-"+shots.length+".png";await page.screenshot({path:folder+"/"+file});shots.push({file,...info});}const cases=await page.evaluate(()=>window.__terraQA.caseQA());console.log('Case QA',JSON.stringify(cases));if(cases.verified.length!==5||!cases.shadow)throw Error('Case QA failed');const render=await page.evaluate(()=>window.__terraQA.retroInfo());console.log("Retro pipeline",JSON.stringify(render));if(render.kinds.MeshStandardMaterial)throw Error("Unconverted world materials");if(errors.length)throw Error(errors.join("\n"));
}finally{await browser.close();await fs.writeFile(folder+"/report.json",JSON.stringify({shots,errors},null,2));console.log(JSON.stringify({shots:shots.length,errors}));}
