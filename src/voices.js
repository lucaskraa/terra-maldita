// Vozes locais do navegador, sem serviço pago nem credenciais.
const cast={
 'Protagonista':{pitch:1.02,rate:1.03,gender:'male',slot:0},
 'Raimundo':{pitch:.79,rate:.89,gender:'male',slot:1},
 'Seu Raimundo':{pitch:.79,rate:.89,gender:'male',slot:1},
 'Seu Antônio':{pitch:.86,rate:.91,gender:'male',slot:2},
 'Dona Lúcia':{pitch:1.09,rate:.95,gender:'female',slot:0},
 'Dona Celina':{pitch:1.16,rate:.91,gender:'female',slot:1},
 'Dona Amélia':{pitch:.82,rate:.76,gender:'female',slot:2},
 'Marcos':{pitch:1.13,rate:1.06,gender:'male',slot:0},
 'O assobio':{pitch:.60,rate:.68,gender:'female',slot:1}
};
export class Voices{
 constructor(){this.engine=window.speechSynthesis;this.enabled=true;this.voices=[];this.active=null;if(this.engine){this.refresh();this.engine.addEventListener?.('voiceschanged',()=>this.refresh());}}
 refresh(){this.voices=this.engine?.getVoices()||[];}
 choose(cfg){const br=this.voices.filter(v=>/^pt[-_]BR$/i.test(v.lang));const pt=this.voices.filter(v=>/^pt/i.test(v.lang));const pool=br.length?br:pt;const re=cfg.gender==='female'?/maria|francisca|luciana|fernanda|helena|female|vitória|vitoria|ana|joana/i:/daniel|antonio|antônio|ricardo|felipe|male|tiago|paulo/i;const same=pool.filter(v=>re.test(v.name));const list=same.length?same:pool;return list.length?list[cfg.slot%list.length]:null;}
 get speaking(){return !!this.engine?.speaking;}
 stop(){if(this.engine)this.engine.cancel();this.active=null;}
 setEnabled(v){this.enabled=v;if(!v)this.stop();}
 say(name,text){if(!this.enabled||!this.engine||!window.SpeechSynthesisUtterance||!text)return false;const cfg=cast[name]||cast.Protagonista;this.refresh();const voice=this.choose(cfg);if(!voice)return false;this.stop();const line=new SpeechSynthesisUtterance(text.replace(/\s*\|.*$/,'').replace(/[“”]/g,''));line.lang=voice.lang;line.voice=voice;line.pitch=cfg.pitch;line.rate=cfg.rate;line.volume=.85;this.active=line;line.onend=line.onerror=()=>{if(this.active===line)this.active=null;};this.engine.speak(line);return true;}
 line(text){const i=text.indexOf(':');if(i<0)return false;return this.say(text.slice(0,i).trim(),text.slice(i+1).trim());}
}