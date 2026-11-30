export class DefinitiveAudio{
 constructor(){this.ctx=null;this.master=null;this.ambience=null}
 async start(){
  if(this.ctx)return;
  this.ctx=new (window.AudioContext||window.webkitAudioContext)();
  this.master=this.ctx.createGain();this.master.gain.value=.16;this.master.connect(this.ctx.destination);
  const g=this.ctx.createGain();g.gain.value=.018;
  for(const [freq,type] of [[53,'triangle'],[71,'sine']]){
   const o=this.ctx.createOscillator();o.type=type;o.frequency.value=freq;o.connect(g);o.start();
  }
  g.connect(this.master);
 }
 tone(freq=.08,duration=.12,volume=.025,pan=0){
  if(!this.ctx)return;
  const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain(),p=this.ctx.createStereoPanner();
  o.type='sine';o.frequency.setValueAtTime(220+(freq*1000),t);o.frequency.exponentialRampToValueAtTime(110,t+duration);
  g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  p.pan.value=pan;o.connect(g).connect(p).connect(this.master);o.start(t);o.stop(t+duration+.02);
 }
 step(surface="wood"){
  const f=surface==="mud"?74:surface==="leaf"?130:surface==="stone"?95:150;
  this.tone(f/1000,.045,.012);
 }
 whistle(pan=0){
  if(!this.ctx)return;
  const t=this.ctx.currentTime,o=this.ctx.createOscillator(),g=this.ctx.createGain(),p=this.ctx.createStereoPanner();
  o.type='sine';o.frequency.setValueAtTime(760,t);o.frequency.exponentialRampToValueAtTime(520,t+.55);o.frequency.exponentialRampToValueAtTime(840,t+.82);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.025,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+.95);
  p.pan.value=pan;o.connect(g).connect(p).connect(this.master);o.start(t);o.stop(t+1);
 }
 door(){this.tone(.08,.28,.018)}
 shock(){this.whistle(0);this.tone(.06,.45,.07)}
}
