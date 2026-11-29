import {chromium} from "playwright";
import fs from "node:fs/promises";
import crypto from "node:crypto";
const manifest=JSON.parse(await fs.readFile("assets/voices/manifest.json","utf8"));
const results=[];
const browser=await chromium.launch({headless:true,args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--autoplay-policy=no-user-gesture-required"]});
try{
 const page=await browser.newPage();
 await page.goto("http://127.0.0.1:8765/");
 for(const row of manifest.lines){
  if(!row.file){results.push({id:row.id,ok:false,error:"Recording missing"});continue;}
  try{
   const bytes=await fs.readFile("assets/voices/"+row.file);
   if(crypto.createHash("sha256").update(bytes).digest("hex")!==row.sha256)throw Error("SHA256 mismatch");
   const decoded=await page.evaluate(async r=>{const ctx=new AudioContext();await ctx.resume();const {Voices}=await import("/src/voices.js?voiceqa=1");const v=new Voices();v.attach(ctx);await v.ready;const b=await v.buffer(r.file);const result={duration:b.duration,state:ctx.state};if(!v.say(r.id))throw Error("say failed");let max=0;const finish=new Promise(resolve=>{v.complete=resolve;});const timer=setInterval(()=>{max=Math.max(max,v.mouthPose(r.character).open)},35);const ok=await Promise.race([finish,new Promise(resolve=>setTimeout(()=>resolve(false),(b.duration+10)*1000))]);clearInterval(timer);result.events=v.events;result.maxMouth=max;result.ok=ok;await ctx.close();return result;},row);
   if(!decoded.ok||decoded.state!=="running"||!decoded.events.some(e=>e.type==="start")||!decoded.events.some(e=>e.type==="end")||decoded.maxMouth<=.01||Math.abs(decoded.duration-row.duration)/row.duration>.10)throw Error(JSON.stringify(decoded));
   results.push({id:row.id,ok:true,...decoded});
  }catch(e){results.push({id:row.id,ok:false,error:String(e)});}
 }
}finally{await browser.close();await fs.mkdir("voice-test-artifacts",{recursive:true});await fs.writeFile("voice-test-artifacts/results.json",JSON.stringify(results,null,2));console.log(JSON.stringify({total:manifest.lines.length,passed:results.filter(x=>x.ok).length,failed:results.filter(x=>!x.ok)}));}
if(results.length!==manifest.lines.length||results.some(x=>!x.ok))process.exitCode=1;
