// Reproduz exclusivamente falas neurais gravadas. Nunca usa SpeechSynthesis.
const BASE=new URL('../assets/voices/',import.meta.url);
const RAW=new URL('https://raw.githubusercontent.com/lucaskraa/terra-maldita/main/assets/voices/');
const key=(name,text)=>(name+'|'+text.trim()).normalize('NFC');
export class Voices {
 constructor(){this.enabled=true;this.clips={};this.pack='none';this.clip=null;this.serial=0;this.lastError='';this.loading=false;this.ready=this.refresh();}
 async refresh(){if(this.loading)return this.ready;this.loading=true;
 try{for(const [manifest,pack] of [['cinematic.json','cinematic'],['index.json','legacy']]){for(const base of [RAW,BASE]){try{const u=new URL(manifest,base);u.searchParams.set('build','080');const r=await fetch(u,{cache:'no-cache'});if(!r.ok)continue;const data=await r.json();if(Object.keys(data).length!==23||!Object.values(data).every(v=>typeof v==='string'&&/^[a-zA-Z0-9-]+\.mp3$/.test(v)))continue;if(pack==='cinematic'&&!Object.values(data).every(v=>v.startsWith('v080-')))continue;if(this.pack==='cinematic'&&pack==='legacy')return true;this.clips=data;this.base=base;this.pack=pack;this.lastError='';return true;}catch{}}}
 this.lastError='Pacote de dublagem ainda não publicado.';return false;
 }finally{this.loading=false;}}
 get speaking(){return !!(this.clip&&!this.clip.ended&&!this.clip.paused);}
 get available(){return Object.keys(this.clips).length>=23;}
 stop(){this.serial++;if(this.clip){this.clip.pause();this.clip=null;}}
 setEnabled(v){this.enabled=v;if(!v)this.stop();}
 say(name,text){if(!this.enabled||!text)return false;this.stop();const file=this.clips[key(name,text)];if(!file){this.lastError='Fala neural indisponível; legenda mantida.';return false;}const serial=this.serial,clip=new Audio(new URL(file,this.base));clip.preload='auto';clip.volume=.9;this.clip=clip;clip.onended=()=>{if(this.serial===serial)this.clip=null;};clip.play().catch(()=>{if(this.serial===serial){this.clip=null;this.lastError='Falha ao reproduzir a dublagem.';}});return true;}
 line(text){const i=text.indexOf(':');return i>=0&&this.say(text.slice(0,i).trim(),text.slice(i+1).trim());}
 async test(){await this.refresh();if(!this.available)return false;const names=['Protagonista','Raimundo','Dona Lúcia','Seu Antônio','Dona Celina','Marcos','Dona Amélia'];this.stop();const serial=this.serial;for(const name of names){if(serial!==this.serial||!this.enabled)break;const item=Object.entries(this.clips).find(([k])=>k.startsWith(name+'|'));if(!item)continue;const audio=new Audio(new URL(item[1],this.base));this.clip=audio;audio.volume=.9;const ok=await new Promise(resolve=>{audio.onended=()=>resolve(true);audio.onerror=()=>resolve(false);audio.onpause=()=>resolve(false);audio.play().catch(()=>resolve(false));});if(!ok)break;}if(serial===this.serial)this.clip=null;return true;}
}