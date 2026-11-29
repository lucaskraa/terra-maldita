// Vozes locais do navegador, sem serviço pago nem credenciais.
const cast={
 'Protagonista':{pitch:.97,rate:.95,gender:'male',slot:0},
 'Raimundo':{pitch:.88,rate:.92,gender:'male',slot:1},
 'Seu Raimundo':{pitch:.79,rate:.89,gender:'male',slot:1},
 'Seu Antônio':{pitch:.91,rate:.94,gender:'male',slot:2},
 'Dona Lúcia':{pitch:1.09,rate:.95,gender:'female',slot:0},
 'Dona Celina':{pitch:1.04,rate:.93,gender:'female',slot:1},
 'Dona Amélia':{pitch:.89,rate:.86,gender:'female',slot:2},
 'Marcos':{pitch:1.13,rate:1.06,gender:'male',slot:0},
 'O assobio':{pitch:.60,rate:.68,gender:'female',slot:1}
};
export class Voices{
 constructor(){this.engine=window.speechSynthesis;this.pending=null;this.lastError='';this.clips={};this.clip=null;this.serial=0;this.base=new URL('../assets/voices/',import.meta.url);fetch(new URL('index.json',this.base),{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(v=>this.clips=v||{}).catch(()=>{});this.enabled=true;this.voices=[];this.active=null;if(this.engine){this.refresh();this.engine.addEventListener?.('voiceschanged',()=>this.refresh());}}
 refresh(){this.voices=this.engine?.getVoices()||[];}
 choose(cfg){const br=this.voices.filter(v=>/^pt[-_]BR$/i.test(v.lang));const pt=this.voices.filter(v=>/^pt/i.test(v.lang));const pool=br.length?br:pt;const re=cfg.gender==='female'?/maria|francisca|luciana|fernanda|helena|female|vitória|vitoria|ana|joana/i:/daniel|antonio|antônio|ricardo|felipe|male|tiago|paulo/i;const same=pool.filter(v=>re.test(v.name));const score=v=> (/natural|neural|premium|enhanced|online/i.test(v.name)?8:0)+(/microsoft|google/i.test(v.name)?3:0)+(v.localService?1:0);
 const list=(same.length?same:pool).slice().sort((a,b)=>score(b)-score(a));return list.length?list[Math.min(cfg.slot,list.length-1)]:null;}
 get speaking(){return !!this.engine?.speaking||!!(this.clip&&!this.clip.paused&&!this.clip.ended);}
 get available(){return Object.keys(this.clips).length>0||!!this.engine&&this.voices.some(v=>/^pt/i.test(v.lang));}
 stop(){this.serial++;if(this.clip){this.clip.pause();this.clip=null;}if(this.pending){clearTimeout(this.pending);this.pending=null;}if(this.engine)this.engine.cancel();this.active=null;}
 setEnabled(v){this.enabled=v;if(!v)this.stop();}
 say(name,text){if(!this.enabled||!text)return false;this.stop();const key=(name+'|'+text.trim()).normalize('NFC'),file=this.clips[key];if(file){const serial=this.serial,clip=new Audio(new URL(file,this.base));clip.volume=.85;this.clip=clip;clip.play().catch(()=>{if(this.serial===serial){this.clip=null;this.browserSay(name,text);}});return true;}return this.browserSay(name,text);}
 browserSay(name,text){if(!this.enabled||!this.engine||!window.SpeechSynthesisUtterance||!text)return false;const cfg=cast[name]||cast.Protagonista;this.refresh();const voice=this.choose(cfg);this.stop();const line=new SpeechSynthesisUtterance(text.replace(/\s*\|.*$/,'').replace(/[“”]/g,''));line.lang=voice?.lang||'pt-BR';if(voice)line.voice=voice;line.pitch=cfg.pitch;line.rate=cfg.rate;line.volume=.85;this.active=line;line.onend=()=>{if(this.active===line)this.active=null;};line.onerror=e=>{this.lastError=e.error||'unknown';if(this.active===line)this.active=null;};this.pending=setTimeout(()=>{this.pending=null;this.engine.resume();this.engine.speak(line);},75);return true;}
 line(text){const i=text.indexOf(':');if(i<0)return false;return this.say(text.slice(0,i).trim(),text.slice(i+1).trim());}
}