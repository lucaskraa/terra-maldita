import { chromium } from "playwright";
import fs from "node:fs/promises";
import crypto from "node:crypto";
const dir = "phase1-artifacts";
await fs.mkdir(dir,{recursive:true});
const rows=JSON.parse(await fs.readFile("tools/voice_audit_inventory.json","utf8"));
const result={inventory:rows.length, network:[], pageErrors:[], console:[], packs:{}, rows:[], probes:{}, notes:[]};
const browser=await chromium.launch({headless:true,args:["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try {
 const page=await browser.newPage({viewport:{width:960,height:640}});
 page.on("pageerror",e=>result.pageErrors.push(e.message));
 page.on("console",m=>{if(["error","warning"].includes(m.type()))result.console.push(m.text());});
 page.on("response",r=>{if(/voices|sfx/.test(r.url())||r.status()>=400)result.network.push({url:r.url(),status:r.status()});});
 page.on("requestfailed",r=>result.network.push({url:r.url(),error:r.failure()?.errorText}));
 await page.addInitScript(()=>{const AC=window.AudioContext;window.__audioContexts=[];window.AudioContext=new Proxy(AC,{construct(target,args){const c=new target(...args);window.__audioContexts.push(c);return c;}});});
 await page.goto("http://127.0.0.1:8765/?qa=1",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>!!window.__terraQA,{timeout:45000});
 await page.locator("#start").click();await page.locator("#episodePlay").click();
 await page.waitForTimeout(1300);
 const state=await page.evaluate(()=>window.__audioContexts.map(c=>({state:c.state,sampleRate:c.sampleRate})));
 result.probes.H3={actualGameAfterClick:state};
 // Isolated instance of the exact shipping player, no modification to game files.
 const audit=await page.evaluate(async (rows)=>{
  const module=await import("/src/voices.js?audit=1"), v=new module.Voices();
  const ctx=window.__audioContexts[0];v.attach(ctx);
  const started=performance.now();await v.ready;const loadMs=performance.now()-started;
  const packs={cinematic:v.clips,"dialogue-v112":v.revised,"dialogue-v116":v.extra,"dialogue-v123":v.campaign,"dialogue-v124":v.full,"dialogue-v125":v.follow};
  const files={};
  const packStats={};
  for(const [n,p] of Object.entries(packs)){
   const start=performance.now();
   try{const f=await fetch("/assets/voices/"+n+".json",{cache:"reload"});const raw=f.ok?await f.json():null;packStats[n]={http:f.status,accepted:Object.keys(p).length,rawCount:raw?Object.keys(raw).length:0,ms:performance.now()-start,cacheSame:raw?JSON.stringify(raw)===JSON.stringify(p):null};}
   catch(e){packStats[n]={error:String(e),accepted:Object.keys(p).length};}
  }
  const normalized=s=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
  function distance(a,b){const x=[...a],y=[...b];let p=Array.from({length:y.length+1},(_,i)=>i);for(let i=0;i<x.length;i++){let q=[i+1];for(let j=0;j<y.length;j++)q.push(Math.min(q[j]+1,p[j+1]+1,p[j]+(x[i]===y[j]?0:1)));p=q;}return p[y.length]/Math.max(x.length,y.length,1);}
  const all=Object.assign({},...Object.values(packs));
  const report=[];
  for(const row of rows){
   const k=(row.name+"|"+row.text.trim()).normalize("NFC"),matches=Object.keys(packs).filter(n=>k in packs[n]),file=v.fileFor(row.name,row.text)||null,display=v.caption(row.name,row.text);
   if(file&&!files[file]){
    const start=performance.now();
    try{const r=await fetch("/assets/voices/"+file,{cache:"reload"});if(!r.ok)throw Error("HTTP "+r.status);const bytes=await r.arrayBuffer(),b=await ctx.decodeAudioData(bytes.slice(0));let peak=0,sum=0,clipped=0,first=-1,last=-1,lead=0,tail=0;const a=b.getChannelData(0);for(let j=0;j<a.length;j++){let x=Math.abs(a[j]);peak=Math.max(peak,x);sum+=x*x;if(x>=.999)clipped++;if(x>.01){if(first<0)first=j;last=j;}}lead=first<0?b.duration:first/b.sampleRate;tail=last<0?b.duration:(a.length-last-1)/b.sampleRate;files[file]={bytes:bytes.byteLength,duration:b.duration,sampleRate:b.sampleRate,peak,rms:Math.sqrt(sum/a.length),clipped,lead,tail,decodeMs:performance.now()-start,ok:true};}catch(e){files[file]={ok:false,error:String(e)};}
   }
   const near=file?[]:Object.keys(all).filter(k=>k.split("|")[0]===row.name||[row.name,k.split("|")[0]].every(n=>["Raimundo","Seu Raimundo"].includes(n))).map(k=>({key:k,score:distance(normalized(row.text),normalized(k.split("|").slice(1).join("|")))})).sort((a,b)=>a.score-b.score).slice(0,3);
   report.push({...row,key:k,matches,priority:matches.at(-1)||null,file,display,decoding:file?files[file]:null,near});
  }
  // Reproduce the exact deadline logic with a delayed decoded buffer. A real AudioBuffer is used; delay is deliberately injected.
  const mapped=report.find(r=>r.file&&r.decoding?.ok);
  let deadlineProbe=null,coldProbe=null;
  if(mapped){
   const coldStart=performance.now();const before=v.buffers.has(mapped.file);const b=await v.buffer(mapped.file);coldProbe={cachedBefore:before,cachedAfter:v.buffers.has(mapped.file),ms:performance.now()-coldStart,duration:b.duration};
   const oldBuffer=v.buffer.bind(v);v.buffer=async f=>{await new Promise(r=>setTimeout(r,1950));return oldBuffer(f);};
   v.say(mapped.name,mapped.text,1800);await new Promise(r=>setTimeout(r,2250));deadlineProbe={file:mapped.file,error:v.lastError,audible:v.audible,pending:v.pending,delayInjectedMs:1950};v.stop();v.buffer=oldBuffer;
  }
  v.stop();return {packs:packStats,rows:report,loadMs,deadlineProbe,coldProbe,context:ctx.state};
 },rows);
 result.packs=audit.packs;result.rows=audit.rows;result.probes.H5=audit.deadlineProbe;result.probes.H6=audit.coldProbe;result.probes.loadMs=audit.loadMs;
 result.probes.H1={accepted:audit.packs.cinematic.accepted,rawCount:audit.packs.cinematic.rawCount};
 result.probes.H2={missing:audit.rows.filter(r=>!r.file).map(r=>r.key),decoded:audit.rows.filter(r=>r.decoding?.ok).length};
 result.probes.H4={requests:result.network.filter(r=>r.error||r.status>=400)};
 result.probes.H7={reloadComparison:Object.fromEntries(Object.entries(audit.packs).map(([n,p])=>[n,p.cacheSame??null]))};
 // file:// is tested separately and never used as the main run.
 const filePage=await browser.newPage();const fileErrors=[];filePage.on("pageerror",e=>fileErrors.push(e.message));filePage.on("console",m=>{if(m.type()==="error")fileErrors.push(m.text());});
 try{await filePage.goto("file://"+process.cwd()+"/index.html",{timeout:12000});await filePage.waitForTimeout(1500);}catch(e){fileErrors.push(String(e));}
 result.probes.H8={errors:fileErrors,gameLoaded:await filePage.evaluate(()=>!!window.__terraQA).catch(()=>false)};await filePage.close();
 // Current mix settings are evidence of configured routing, not an acoustic intelligibility verdict.
 const sources=await Promise.all(["src/game.js","src/voices.js","src/audio.js"].map(p=>fs.readFile(p,"utf8")));
 result.probes.H9={configured:sources.flatMap((s,i)=>s.split("\n").map((l,j)=>({file:["game.js","voices.js","audio.js"][i],line:j+1,text:l})).filter(x=>/setSpeech\(active\)|gain\.gain\.value=\.94|master\.gain\.value=\.55|KeyM.*sound\.toggle|KeyB.*voices\.setEnabled/.test(x.text))).map(x=>({...x,text:x.text.slice(0,2500)})),limitation:"No human listening evaluation"};
 result.summary={spoken:rows.length,mapped:result.rows.filter(r=>r.file).length,decoded:result.rows.filter(r=>r.decoding?.ok).length,missing:result.rows.filter(r=>!r.file).length,decodeFailures:result.rows.filter(r=>r.file&&!r.decoding?.ok).length};
} catch(e){result.error=e.stack||String(e);process.exitCode=1;}
finally{await browser.close();await fs.writeFile(dir+"/audit.json",JSON.stringify(result,null,2));const csv=v=>'"'+String(v??"").replaceAll('"','""')+'"';await fs.writeFile(dir+"/audit.csv",["scene,name,script_key,display_text,priority,file,duration_seconds,bytes,decode_ok,near_matches",...result.rows.map(r=>[r.scene,r.name,r.key,r.display,r.priority,r.file,r.decoding?.duration,r.decoding?.bytes,r.decoding?.ok,JSON.stringify(r.near)].map(csv).join(","))].join("\n"));console.log(JSON.stringify({summary:result.summary,packs:result.packs,probes:result.probes,error:result.error},null,2));}
