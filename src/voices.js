// Reproduz exclusivamente falas neurais gravadas. Nunca usa SpeechSynthesis.
const BASE=new URL('../assets/voices/',import.meta.url);
const RAW=new URL('https://raw.githubusercontent.com/lucaskraa/terra-maldita/main/assets/voices/');
const key=(name,text)=>(name+'|'+text.trim()).normalize('NFC');
export class Voices {
 constructor(){this.enabled=true;this.clips={};this.pack='none';this.newCount=0;this.clip=null;this.pending=false;this.serial=0;this.lastError='';this.loading=false;this.ready=this.refresh();}
 refresh(){if(this.loading)return this.ready;this.loading=true;this.ready=this.loadPacks().finally(()=>{this.loading=false;});return this.ready;}
 async loadPacks(){
 const manifests=['cinematic.json','cinematic-preview.json','index.json'];
 const collect=async name=>{for(const base of [RAW,BASE]){try{const u=new URL(name,base);u.searchParams.set('build','091');const r=await fetch(u,{cache:'no-cache',signal:AbortSignal.timeout(6000)});if(!r.ok)continue;const data=await r.json();const entries=Object.entries(data);if(!entries.length||entries.length>23||!entries.every(([k,v])=>k.includes('|')&&typeof v==='string'&&/^[a-zA-Z0-9-]+\.mp3$/.test(v)))continue;if(name==='cinematic.json'&&entries.length!==23)continue;if(name!=='index.json'&&!entries.every(([,v])=>/^v(?:08[01]|091)-/.test(v)))continue;return Object.fromEntries(entries.map(([k,v])=>[k,new URL(v,base).href]));}catch{}}return {};};
 const [complete,preview,legacy]=await Promise.all(manifests.map(collect));
 const approved={...preview,...complete};const next={...legacy,...approved};
 if(Object.keys(next).length===23){this.clips=next;this.newCount=Object.keys(approved).length;this.pack=this.newCount===23?'cinematic':this.newCount?'preview':'legacy';this.lastError='';return true;}
 this.lastError='Pacote de dublagem incompleto.';return this.available;
 }
 get description(){return this.pack==='cinematic'?'Elenco cinematográfico: 23/23 falas novas.':this.pack==='preview'?'Dublagem cinematográfica parcial: '+this.newCount+'/23 falas novas; demais ainda usam o pacote anterior.':this.pack==='legacy'?'Dublagem anterior (Kokoro); novas vozes ainda não publicadas.':'Dublagem indisponível; legendas disponíveis.';}
 get speaking(){return this.pending||!!(this.clip&&!this.clip.ended&&!this.clip.paused);}
 get available(){return Object.keys(this.clips).length>=23;}
 stop(){this.serial++;this.pending=false;if(this.clip){this.clip.pause();this.clip=null;}}
 setEnabled(v){this.enabled=v;if(!v)this.stop();}
 say(name,text){if(!this.enabled||!text)return false;this.stop();const file=this.clips[key(name,text)];if(!file){this.lastError='Fala neural indisponível; legenda mantida.';return false;}const serial=this.serial,clip=new Audio(file);clip.preload='auto';clip.volume=.92;this.clip=clip;this.pending=true;clip.onplaying=()=>{if(this.serial===serial)this.pending=false;};clip.onended=()=>{if(this.serial===serial){this.clip=null;this.pending=false;}};clip.onerror=()=>{if(this.serial===serial){this.clip=null;this.pending=false;this.lastError='Falha ao carregar a dublagem.';}};clip.play().catch(()=>{if(this.serial===serial){this.clip=null;this.pending=false;this.lastError='Falha ao reproduzir a dublagem.';}});return true;}
 line(text){const i=text.indexOf(':');return i>=0&&this.say(text.slice(0,i).trim(),text.slice(i+1).trim());}
 async test(){await this.refresh();if(!this.available)return false;const names=['Protagonista','Raimundo','Dona Lúcia','Seu Antônio','Dona Celina','Marcos','Dona Amélia'].sort((a,b)=>Number(Object.entries(this.clips).some(([k,v])=>k.startsWith(b+'|')&&/\/v(?:08[01]|091)-/.test(v)))-Number(Object.entries(this.clips).some(([k,v])=>k.startsWith(a+'|')&&/\/v(?:08[01]|091)-/.test(v))));this.stop();const serial=this.serial;for(const name of names){if(serial!==this.serial||!this.enabled)break;const item=Object.entries(this.clips).find(([k])=>k.startsWith(name+'|'));if(!item)continue;const audio=new Audio(item[1]);this.clip=audio;audio.volume=.9;const ok=await new Promise(resolve=>{audio.onended=()=>resolve(true);audio.onerror=()=>resolve(false);audio.onpause=()=>resolve(false);audio.play().catch(()=>resolve(false));});if(!ok)break;}if(serial===this.serial)this.clip=null;return true;}
}