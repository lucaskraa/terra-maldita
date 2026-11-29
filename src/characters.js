import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
// Hand-built polygon meshes, one 512px atlas per costume, rigid-joint animation.
// Forward = +Z. All model dimensions are in world metres.
const TAU=Math.PI*2;
const cache=new Map();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function joint(p,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g;}
function rgb(c,f=1){const n=typeof c==='number'?c:parseInt(c.replace('#',''),16);return '#'+[n>>16&255,n>>8&255,n&255].map(x=>Math.round(clamp(x*f,0,255)).toString(16).padStart(2,'0')).join('');}
function atlas(o){
 const key=JSON.stringify(o);if(cache.has(key))return cache.get(key);
 const c=document.createElement('canvas');c.width=c.height=o.monster?512:256;const x=c.getContext('2d');x.scale(c.width/256,c.height/256);x.imageSmoothingEnabled=false;
 let seed=8271+[...(o.name||'Matinta')].reduce((a,b)=>a+b.charCodeAt(0)*31,0);const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const colors=[o.skin,o.cloth,o.pants,o.hair,o.shoe,o.skin,0x100e0c,0xb8ac91,o.shawl,o.feather,0x59463a,0x888475,0x3b3531,0x484238,0x74624e,0x383633];
 function tile(i,fn){x.save();x.translate(i%4*64,Math.floor(i/4)*64);x.beginPath();x.rect(0,0,64,64);x.clip();fn();x.restore();}
 function poly(p,color){x.fillStyle=color;x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();}
 function line(a,b,color,w=1){x.strokeStyle=color;x.lineWidth=w;x.beginPath();x.moveTo(...a);x.lineTo(...b);x.stroke();}
 for(let i=0;i<16;i++)tile(i,()=>{const col=colors[i];x.fillStyle=rgb(col);x.fillRect(0,0,64,64);
  for(let n=0;n<520;n++){x.fillStyle=rgb(col,.74+rand()*.50);x.fillRect(Math.floor(rand()*64),Math.floor(rand()*64),1+Math.floor(rand()*3),1+Math.floor(rand()*4));}
  if(i===1||i===2||i===8||i===10){for(let n=0;n<7;n++){const xx=5+n*9+rand()*3;poly([[xx,0],[xx+4,0],[xx+1,37],[xx+7,64],[xx+1,64],[xx-3,31]],rgb(col,.75));line([xx+5,0],[xx+3,62],rgb(col,1.12));}
    if(o.pattern==='plaid'&&i===1){for(let n=0;n<64;n+=13){x.fillStyle=rgb(col,.78);x.fillRect(n,0,3,64);x.fillRect(0,n,64,3);}}
    if(o.pattern==='flower'&&i===1){for(let n=0;n<18;n++){const xx=4+rand()*56,yy=rand()*64;x.fillStyle=rgb(0xc3aa85,.85);x.fillRect(xx,yy,2,5);x.fillRect(xx-1,yy+1,4,2);}}
    if(o.pattern==='stripe'&&i===1){for(let n=0;n<64;n+=10){x.fillStyle=rgb(col,.68);x.fillRect(0,n,64,3);}}
  }
  if(i===3||i===9||i===11){for(let n=0;n<22;n++){let xx=rand()*64;poly([[xx,0],[xx+4,0],[xx+2,33],[xx-2,64],[xx-4,35]],rgb(col,.60+rand()*.65));}}
  if(i===4){x.fillStyle=rgb(col,.58);x.fillRect(0,52,64,12);line([0,49],[64,49],rgb(col,1.2),2);}
 });
 // Face painted at 128x128, with individual proportions and baked ambient occlusion.
 tile(0,()=>{const s=o.skin,shade=f=>rgb(s,f),aged=o.old||o.monster;
 const cx=32,eyeY=o.eyeY||25,sep=o.eyeSep||12.5,mouthY=o.mouthY||48;
 const g=x.createRadialGradient(29,23,3,32,31,42);g.addColorStop(0,shade(1.10));g.addColorStop(.58,shade(.98));g.addColorStop(1,shade(.55));x.fillStyle=g;x.fillRect(0,0,64,64);
 function stain(px,py,rx,ry,alpha,color){x.save();x.translate(px,py);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color+alpha);g.addColorStop(1,color+'00');x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore();}
 stain(32,10,28,12,'66','#43362e');stain(7,37,15,24,'88','#392c27');stain(59,37,15,24,'88','#392c27');stain(32,60,22,10,'66','#352920');
 for(const side of [-1,1]){
 const ex=cx+side*sep,ey=eyeY+(o.monster&&side===1?1.1:0);
 stain(ex,ey+2,12,9,o.monster?'de':aged?'ab':'70','#332c29');
 stain(ex+side*4,ey+12,11,8,'50','#8b4d3d');
 stain(ex+side*6,ey+8,8,6,'45','#c0aa86');
 const sl=o.monster?side*2:(o.browTilt||0)*side;
 poly([[ex-8,ey-5],[ex-3,ey-7+sl],[ex+7,ey-5+sl],[ex+8,ey-3],[ex-4,ey-3]],rgb(o.hair,.72));
 // Eyelid silhouette; only the small exposed sclera is light.
 poly([[ex-7,ey],[ex-3,ey-2],[ex+3,ey-2],[ex+7,ey+1],[ex+3,ey+3],[ex-4,ey+3]],shade(.49));
 poly([[ex-5.5,ey+.15],[ex-2,ey-1],[ex+3,ey-.65],[ex+5.5,ey+.65],[ex+2,ey+2],[ex-3,ey+1.8]],o.monster?'#a69c77':'#bfb7a4');
 x.fillStyle=o.monster?'#211c15':'#3a332b';x.fillRect(ex-1.8,ey-1,3.6,3.6);x.fillStyle='#171716';x.fillRect(ex-.85,ey-.6,1.7,2.7);x.fillStyle='#d6cbb3';x.fillRect(ex-1,ey-.9,.8,.8);
 line([ex-5,ey+3],[ex+4,ey+3.4],shade(.76),.65);
 if(aged){for(let k=0;k<3;k++){line([ex+side*(5+k*.5),ey+2+k*1.5],[ex+side*(9+k*.6),ey+4+k*1.7],shade(.64),.55);}
 line([cx+side*5,39],[cx+side*10,mouthY+2],shade(.60),.75);line([cx+side*6,39],[cx+side*11,mouthY+1],shade(1.05),.5);}
 if(o.monster){stain(ex+side*4,ey+15,7,13,'a0','#312822');line([ex+side*2,ey+5],[ex+side*5,ey+18],shade(.52),.8);}
 }
 stain(31,32,5,14,'80','#d5c1a1');stain(38,34,5,11,'8a','#423027');
 poly([[29,38],[32,40],[36,39],[38,42],[33,44],[27,42]],shade(.77));
 x.fillStyle=shade(.43);x.fillRect(28,41,2,1.5);x.fillRect(35,41,2,1.5);
 const mw=o.mouthWidth||9;
 stain(32,mouthY,12,4,'40','#74433b');
 if(o.name==='Matinta'||o.monster){poly([[32-mw,mouthY],[29,mouthY-1.8],[33,mouthY-1],[36,mouthY-1.5],[32+mw,mouthY],[35,mouthY+1.9],[29,mouthY+1.4]],aged?'#563e36':'#78564d');line([32-mw+1,mouthY+.4],[32+mw-1,mouthY+.2],shade(.45),.9);}
 stain(32,mouthY+3.2,7,2,'50','#d0b697');stain(32,mouthY+9,11,4,'40','#4c382c');
 if(aged){for(let k=0;k<4;k++){let y=11+k*2.3;line([16+k*2,y],[47-k*2,y+.4],shade(.73),.65);line([17+k*2,y+.8],[46-k*2,y+1.2],shade(1.12),.55);}for(let k=0;k<10;k++){let px=15+rand()*34,py=34+rand()*22;stain(px,py,1.1+rand()*1.2,1.3,'40','#583c2e');}}
 if(o.beard){stain(32,52,19,10,'90','#4c463b');for(let k=0;k<460;k++){x.fillStyle=rgb(o.hair,.64+rand()*.62);x.globalAlpha=.42;x.fillRect(16+rand()*32,45+rand()*14,.6,1+rand());}x.globalAlpha=1;}
 if(o.monster){poly([[21,45],[29,43],[38,44],[44,47],[40,60],[32,63],[24,59]],'#211917');for(let k=0;k<7;k++){x.fillStyle=k%2?'#b8a98c':'#93846b';x.fillRect(23+k*2.7,47,1.9,2.2+k%3);}}
 for(let k=0;k<600;k++){x.fillStyle=shade(.75+rand()*.45);x.globalAlpha=.18;x.fillRect(rand()*64,rand()*64,.5,.7);}x.globalAlpha=1;
 });
 for(const i of [3,5])tile(i,()=>{const col=colors[i];const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,rgb(col,.68));g.addColorStop(.42,rgb(col,1.06));g.addColorStop(1,rgb(col,.75));x.fillStyle=g;x.fillRect(0,0,64,64);for(let k=0;k<(i===3?105:650);k++){const xx=rand()*64,yy=rand()*64;x.globalAlpha=i===3?.48:.13;x.fillStyle=rgb(col,.70+rand()*.55);x.fillRect(xx,yy,i===3?.6:.5,i===3?10+rand()*45:1+rand()*1.2);}x.globalAlpha=1;});
 // Cloth is painted in large readable folds, not a mosaic of random squares.
 for(const i of [1,2,8])tile(i,()=>{const col=colors[i];x.fillStyle=rgb(col,.93);x.fillRect(0,0,64,64);
 for(let k=0;k<8;k++){const xx=k*9-5+rand()*3;const g=x.createLinearGradient(xx,0,xx+10,0);g.addColorStop(0,rgb(col,.57));g.addColorStop(.36,rgb(col,1.22));g.addColorStop(.68,rgb(col,1.04));g.addColorStop(1,rgb(col,.72));x.fillStyle=g;x.beginPath();x.moveTo(xx,0);x.lineTo(xx+10,0);x.lineTo(xx+7,36);x.lineTo(xx+13,64);x.lineTo(xx+2,64);x.lineTo(xx-2,31);x.closePath();x.fill();}
 if(i===1&&o.pattern==='plaid'){x.globalAlpha=.24;for(let k=0;k<64;k+=12){x.fillStyle=rgb(col,.50);x.fillRect(k,0,3,64);x.fillRect(0,k,64,3);x.fillStyle=rgb(col,1.5);x.fillRect(k+4,0,1,64);x.fillRect(0,k+4,64,1);}x.globalAlpha=1;}
 if(i===1&&o.pattern==='stripe'){for(let k=0;k<64;k+=12){x.fillStyle=rgb(col,.72);x.fillRect(0,k,64,3);}}
 if(i===1&&o.pattern==='flower'){for(let k=0;k<25;k++){let px=rand()*64,py=rand()*64;x.fillStyle='#b5a17b';x.fillRect(px-1,py-2,2,5);x.fillRect(px-2,py,5,2);x.fillStyle='#736048';x.fillRect(px,py,1,1);}}
 for(let k=0;k<1200;k++){x.globalAlpha=.09;x.fillStyle=rgb(col,k%2?.40:1.6);x.fillRect(rand()*64,rand()*64,.5+rand()*.7,.5+rand()*1.5);}x.globalAlpha=1;
 const hem=x.createLinearGradient(0,49,0,64);hem.addColorStop(0,rgb(col,1)+'00');hem.addColorStop(1,rgb(col,.42));x.fillStyle=hem;x.fillRect(0,49,64,15);line([0,61],[64,61],rgb(col,.72),.7);
 });
 // Hand painted hood lining and directional feather barbs.
 tile(12,()=>{x.fillStyle='#1a211d';x.fillRect(0,0,64,64);for(let k=0;k<8;k++){const g=x.createLinearGradient(k*9,0,k*9+8,0);g.addColorStop(0,'#151b18');g.addColorStop(.5,'#454a38');g.addColorStop(1,'#252d25');x.fillStyle=g;x.fillRect(k*9,0,8,64);}});
 tile(13,()=>{x.fillStyle='#633e30';x.fillRect(0,0,64,64);for(let k=0;k<100;k++){x.fillStyle=k%2?'#3a211c40':'#95715a32';x.fillRect(rand()*64,rand()*64,2,3);}});
 // Painted deep cavity, bone/teeth, and mottled feather tiles.
 tile(6,()=>{x.fillStyle='#161210';x.fillRect(0,0,64,64);const g=x.createRadialGradient(32,8,1,32,32,46);g.addColorStop(0,'#35231e');g.addColorStop(1,'#090908');x.fillStyle=g;x.fillRect(0,0,64,64);});
 tile(7,()=>{x.fillStyle='#b0a18a';x.fillRect(0,0,64,64);for(let k=0;k<85;k++){x.fillStyle=k%2?'#6e624a40':'#e3d5b332';x.fillRect(rand()*64,rand()*64,2,5);}});
 tile(9,()=>{const col=o.feather;const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,rgb(col,.46));g.addColorStop(.40,rgb(col,1.18));g.addColorStop(.54,rgb(col,1.35));g.addColorStop(1,rgb(col,.56));x.fillStyle=g;x.fillRect(0,0,64,64);
 for(let k=0;k<32;k++){let y=k*2.1;line([1,y-5],[32,y+5],rgb(col,.57+k%3*.12),.54);line([32,y+5],[63,y-4],rgb(col,.67+k%3*.11),.55);}line([32,0],[32,64],rgb(col,1.36),.85);
 const tip=x.createLinearGradient(0,0,0,64);tip.addColorStop(0,'#00000000');tip.addColorStop(.76,'#00000000');tip.addColorStop(1,'#080b0966');x.fillStyle=tip;x.fillRect(0,0,64,64);
 });
 // Baked shadows on exposed skin, seams and aged fabric. Keep the PS1 texture budget.
 for(const i of [1,2,8,12])tile(i,()=>{const col=colors[i];let g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#11160f55');g.addColorStop(.18,'#10120c00');g.addColorStop(.75,'#10120c00');g.addColorStop(1,'#0e100b70');x.fillStyle=g;x.fillRect(0,0,64,64);
 for(let k=0;k<10;k++){const px=rand()*64,py=rand()*64,r=3+rand()*11;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,o.monster?'#101b1460':'#493e2925');g.addColorStop(1,'#171a1200');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 for(let k=0;k<5;k++){const xx=4+k*13;line([xx,59],[xx+4,63],rgb(col,.48),.6);}
 });
 if(o.monster){
 tile(5,()=>{const col=o.skin;const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'#393b2d');g.addColorStop(.24,rgb(col,.68));g.addColorStop(.49,rgb(col,1.04));g.addColorStop(.74,rgb(col,.73));g.addColorStop(1,'#33372c');x.fillStyle=g;x.fillRect(0,0,64,64);
 for(let k=0;k<16;k++){const px=rand()*64,py=rand()*64;line([px,py],[px+Math.sin(k)*3,py+9+rand()*11],'#42493b80',.7);line([px+.8,py],[px+Math.sin(k)*3+.8,py+9+rand()*11],'#a69b773b',.45);}
 for(let k=0;k<420;k++){x.fillStyle=k%2?'#211d1628':'#c0b18b28';x.fillRect(rand()*64,rand()*64,.5,1.1);}
 });
 tile(13,()=>{x.fillStyle='#341e18';x.fillRect(0,0,64,64);const g=x.createRadialGradient(32,32,3,32,32,35);g.addColorStop(0,'#b27042');g.addColorStop(.35,'#75402b');g.addColorStop(1,'#18130f');x.fillStyle=g;x.fillRect(0,0,64,64);});
 }
 if(!o.monster){for(const i of [1,2,8])tile(i,()=>{const col=colors[i];for(let j=0;j<26;j++){const px=rand()*64,py=rand()*64;line([px,py],[px+.2,py+1.7],rgb(col,1.28)+'48',.45);}line([2,3],[2,61],rgb(col,.50),.55);line([4,3],[4,61],rgb(col,1.17),.45);for(let j=0;j<16;j++)line([3,4+j*3.5],[4.8,4+j*3.5],rgb(col,.76),.45);});}
 if(o.monster)tile(14,()=>{const g=x.createLinearGradient(0,0,64,64);g.addColorStop(0,'#a79a75');g.addColorStop(.42,'#655e48');g.addColorStop(1,'#24251d');x.fillStyle=g;x.fillRect(0,0,64,64);for(let i=0;i<16;i++)line([i*4,0],[i*4+8,64],'#161b1638',.75);});
 if(!o.monster){tile(4,()=>{const col=o.shoe,g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,rgb(col,.65));g.addColorStop(.5,rgb(col,1.25));g.addColorStop(1,rgb(col,.73));x.fillStyle=g;x.fillRect(0,0,64,64);x.fillStyle=rgb(col,.42);x.fillRect(0,53,64,11);line([0,51],[64,51],rgb(col,1.4),.75);for(let k=0;k<8;k++)line([18,9+k*4],[45,9+k*4],rgb(col,.72),.8);});tile(14,()=>{const col=o.name==='Seu Raimundo'?0x897b56:0x918875;x.fillStyle=rgb(col);x.fillRect(0,0,64,64);for(let i=0;i<32;i++){line([0,i*2],[64,i*2],rgb(col,.79+(i%3)*.15),.65);line([i*2,0],[i*2,64],rgb(col,.78+(i%2)*.29),.55);} });}
 if(o.monster){
 tile(5,()=>{const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'#523e49');g.addColorStop(.27,'#896b67');g.addColorStop(.50,'#c3a88e');g.addColorStop(.72,'#97776f');g.addColorStop(1,'#493b43');x.fillStyle=g;x.fillRect(0,0,64,64);for(let j=0;j<150;j++){const px=rand()*64,py=rand()*64;x.fillStyle=['#64435450','#d2b69955','#56413b45'][j%3];x.fillRect(px,py,1+rand()*5,1+rand()*3);}for(let j=0;j<14;j++){const a=rand()*64,b=rand()*64;line([a,b],[a+2,b+6],'#513a4260',.7);}});
 tile(13,()=>{x.fillStyle='#6b4e2c';x.fillRect(0,0,64,64);const g=x.createRadialGradient(32,32,4,32,32,37);g.addColorStop(0,'#fff4bd');g.addColorStop(.53,'#d4c182');g.addColorStop(1,'#7b4d38');x.fillStyle=g;x.fillRect(0,0,64,64);});
 for(const [i,col] of [[11,0x877044],[15,0x353c40]])tile(i,()=>{const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,rgb(col,.55));g.addColorStop(.5,rgb(col,1.3));g.addColorStop(1,rgb(col,.65));x.fillStyle=g;x.fillRect(0,0,64,64);for(let j=0;j<24;j++){line([0,j*2.8],[32,j*2.8+6],rgb(col,.71),.8);line([32,j*2.8+6],[64,j*2.8],rgb(col,.85),.7);}line([32,0],[32,64],rgb(col,1.6),1);});
 tile(8,()=>{const g=x.createLinearGradient(0,0,64,0);g.addColorStop(0,'#4e2928');g.addColorStop(.4,'#99483b');g.addColorStop(.7,'#703332');g.addColorStop(1,'#402626');x.fillStyle=g;x.fillRect(0,0,64,64);for(let j=0;j<26;j++){let px=rand()*64,py=rand()*64;line([px,py],[px+1,py+7],'#d08c6860',.6);}for(let j=0;j<7;j++)line([j*10,0],[j*10+3,64],'#3a26265e',1.5);});
 }
 // Dedicated face painting for the hybrid, mapped only onto the front of the skull.
 if(o.name==='Matinta híbrida'){
 tile(0,()=>{const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#88716c');g.addColorStop(.37,'#bda38e');g.addColorStop(.72,'#a58b78');g.addColorStop(1,'#71534c');x.fillStyle=g;x.fillRect(0,0,64,64);
 const shade=(px,py,rx,ry,color)=>{x.save();x.translate(px,py);x.scale(rx,ry);const r=x.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,color);r.addColorStop(1,color.slice(0,7)+'00');x.fillStyle=r;x.fillRect(-1,-1,2,2);x.restore();};
 for(const side of [-1,1]){const px=32+side*15;shade(px,37,10,9,'#4c303b99');shade(px+side*6,49,9,12,'#533a3caa');shade(px+side*4,42,6,3,'#dac1a88a');for(let j=0;j<4;j++){const y=15+j*3;line([px-7,y],[px+6,y+.8],'#553e4369',.7);line([px-7,y+1],[px+6,y+1.7],'#ddc3aa65',.5);}for(let j=0;j<3;j++)line([px+side*j*1.7,42],[px+side*(4+j),52+j*2],'#66434a78',.65);}
 shade(32,26,8,13,'#d1b59d77');shade(32,58,12,7,'#51363866');for(let j=0;j<210;j++){x.fillStyle=j%3?'#684b4b35':'#ecd3b43b';x.fillRect(rand()*64,rand()*64,.6+rand()*1.7,.7+rand()*2.2);}
 });
 for(const [i,col] of [[9,0x665c3f],[11,0x877044],[15,0x353c40]])tile(i,()=>{for(let j=0;j<3;j++){const yy=13+j*17;x.fillStyle=rgb(col,.37)+'47';x.beginPath();x.moveTo(0,yy);x.lineTo(32,yy+9);x.lineTo(64,yy-1);x.lineTo(64,yy+3);x.lineTo(32,yy+14);x.lineTo(0,yy+5);x.closePath();x.fill();}for(let j=0;j<40;j++){const yy=rand()*64,xx=rand()*64;line([xx,yy],[xx+(xx<32?5:-5),yy+3],rgb(col,1.4)+'66',.45);} });
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;
 const m=new T.MeshStandardMaterial({map:tex,roughness:1,flatShading:false,side:T.DoubleSide});cache.set(key,m);return m;
}
// Geometry authoring: explicit vertex rings, triangles, UV tiles, no sphere primitives.
class Builder{
 constructor(){this.p=[];this.uv=[];}
 tri(a,b,c,tile=1,uv=[[0,0],[1,0],[1,1]]){for(const [i,v] of [a,b,c].entries()){this.p.push(...v);const [u,w]=uv[i];this.uv.push((tile%4*64+1+clamp(u,0,1)*62)/256,1-(Math.floor(tile/4)*64+1+(1-clamp(w,0,1))*62)/256);}}
 quad(a,b,c,d,tile=1,uv=[[0,0],[1,0],[1,1],[0,1]]){this.tri(a,b,c,tile,[uv[0],uv[1],uv[2]]);this.tri(a,c,d,tile,[uv[0],uv[2],uv[3]]);}
 rings(rows,n=8,tile=1,face=false){
  const pts=rows.map(([y,rx,rz,cx=0,cz=0,rip=0],j)=>Array.from({length:n},(_,i)=>{const a=TAU*(i+.5)/n;return [cx+Math.sin(a)*rx,y+((i*7%5)-2)*rip,cz+Math.cos(a)*rz];}));
  const faceUV=v=>[.5+v[0]/.34,(v[1]+.20)/.40];
  for(let j=0;j<pts.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=pts[j][i],b=pts[j][k],c=pts[j+1][k],d=pts[j+1][i];const front=face&&(a[2]+b[2]+c[2]+d[2])>0.19;
   this.quad(a,b,c,d,front?0:tile,front?[a,b,c,d].map(faceUV):[[i/n,j/(pts.length-1)],[(i+1)/n,j/(pts.length-1)],[(i+1)/n,(j+1)/(pts.length-1)],[i/n,(j+1)/(pts.length-1)]]);}
  for(const j of [0,pts.length-1]){const r=rows[j],center=[r[3]||0,r[0],r[4]||0];for(let i=0;i<n;i++){const a=pts[j][i],b=pts[j][(i+1)%n];this.tri(center,j===0?b:a,j===0?a:b,tile,[[.5,.5],[0,0],[1,0]]);}}
  return this;
 }
 wedge(a,b,c,d,e,f,tile){this.tri(a,b,c,tile);this.tri(d,f,e,tile);this.quad(a,d,e,b,tile);this.quad(b,e,f,c,tile);this.quad(c,f,d,a,tile);return this;}
 feather(x,y,z,dx,dy,dz,width,tile=9){const a=[x,y,z],b=[x+dx*.43-width,y+dy*.43,z+dz*.43],c=[x+dx,y+dy,z+dz],d=[x+dx*.43+width,y+dy*.43,z+dz*.43],ridge=[x+dx*.44,y+dy*.44,z+dz*.44+.018];this.tri(a,b,ridge,tile);this.tri(b,c,ridge,tile);this.tri(c,d,ridge,tile);this.tri(d,a,ridge,tile);return this;}
 lock(x,y,z,dx,dy,dz,w,tile=3){const a=[x-w,y,z],b=[x+w,y,z],c=[x+dx+w*.67,y+dy*.64,z+dz*.64],d=[x+dx-w*.67,y+dy*.64,z+dz*.64],tip=[x+dx,y+dy,z+dz];this.quad(a,b,c,d,tile);this.tri(d,c,tip,tile,[[0,.65],[1,.65],[.5,0]]);this.quad([x-w*.55,y,z+.018],[x+w*.55,y,z+.018],[x+dx+w*.34,y+dy*.64,z+dz*.64+.016],[x+dx-w*.34,y+dy*.64,z+dz*.64+.016],tile);return this;}
 // Broad curved feather, with a raised central shaft and full-length UVs.
 plume(base,tip,width,tile=9,bend=.045){const [x,y,z]=base,[tx,ty,tz]=tip,dx=tx-x,dy=ty-y,dz=tz-z;const len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
 const rows=[0,.24,.58,.84,1].map((t,i)=>{const w=width*[.28,.96,1,.65,0][i],cx=x+dx*t,cy=y+dy*t,cz=z+dz*t;return [[cx+px*w,cy+py*w,cz],[cx,cy,cz+bend*Math.sin(t*Math.PI)],[cx-px*w,cy-py*w,cz]];});
 for(let i=0;i<4;i++){const a=rows[i],b=rows[i+1],u=1-i/4,v=1-(i+1)/4;if(i===3){this.tri(a[0],a[1],b[1],tile,[[0,u],[.5,u],[.5,v]]);this.tri(a[1],a[2],b[1],tile,[[.5,u],[1,u],[.5,v]]);}else{this.quad(a[0],a[1],b[1],b[0],tile,[[0,u],[.5,u],[.5,v],[0,v]]);this.quad(a[1],a[2],b[2],b[1],tile,[[.5,u],[1,u],[1,v],[.5,v]]);}}return this;}
 mount(p,m){if(!this.p.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));g.computeVertexNormals(); // smooth only connected faces within a single authored piece; preserve coarse silhouette
 const pos=g.attributes.position,norm=g.attributes.normal;if(norm){const groups=new Map();for(let i=0;i<pos.count;i++){const k=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(v=>Math.round(v*100000)).join(',');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i);}for(const ids of groups.values()){const source=ids.map(i=>new T.Vector3(norm.getX(i),norm.getY(i),norm.getZ(i)));for(let j=0;j<ids.length;j++){const n=new T.Vector3();for(const v of source)if(source[j].dot(v)>.47)n.add(v);n.normalize();norm.setXYZ(ids[j],n.x,n.y,n.z);}}norm.needsUpdate=true;}g.computeBoundingSphere();const mesh=new T.Mesh(g,m);p.add(mesh);return mesh;}
}
const build=(p,m,fn)=>{const b=new Builder();fn(b);return b.mount(p,m);};
function flexParts(parent,tiles,kind){
 const parts=[];for(const mesh of parent.children){if(!mesh.geometry)continue;const a=mesh.geometry.attributes.position,u=mesh.geometry.attributes.uv,rest=a.array.slice(),weights=new Float32Array(a.count);let active=false;
 for(let i=0;i<a.count;i++){const tile=Math.min(3,Math.floor(u.getX(i)*4))+4*Math.min(3,Math.floor((1-u.getY(i))*4));if(!tiles.includes(tile))continue;const y=rest[i*3+1];weights[i]=kind==='hair'?clamp((.11-y)/.40,0,1):kind==='skirt'?clamp((.06-y)/.70,0,1):clamp((.45-y)/.56,0,1);if(weights[i]>.001)active=true;}if(active)parts.push({mesh,a,rest,weights});}
 let last=NaN;
 return function(t,force=0,lean=0,turn=0,flare=0){const q=Math.floor(t*24)/24,key=q+force*.001+lean*.00001+turn*.0000001+flare*.000000001;if(key===last)return;last=key;
 for(const {mesh,a,rest,weights} of parts){for(let i=0;i<a.count;i++){const k=i*3,x=rest[k],y=rest[k+1],z=rest[k+2],w=weights[i],ph=q*(kind==='hair'?7:5)+Math.atan2(x,z)*2,amp=(.004+force*.074)*w*w;const f=kind==='hair'?.72:1;
 a.array[k]=x+w*w*(turn*.055+Math.sin(ph)*amp)+x*w*flare*.20*f;
 a.array[k+1]=y+w*w*(Math.abs(lean)*.025+flare*.09)+Math.sin(ph+.8)*amp*.34;
 a.array[k+2]=z+w*w*(lean*.095+Math.cos(ph)*amp)+z*w*flare*.30*f;
 }a.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();}
 };
}

const defaults={faceWidth:1,skin:0x9e7960,cloth:0x514b39,hair:0x37352d,pants:0x45453b,shoe:0x3a332a,shawl:0x5a4037,feather:0x353733,old:false,gender:'m',pattern:'plain',beard:false,monster:false};
const CAST={
 'Dona Lúcia':{pattern:'flower',hairStyle:'bun',faceWidth:1.09,eyeSep:13.5,mouthWidth:10,eyeY:26,pants:0x615747,width:1.10},
 'Seu Antônio':{pattern:'plaid',hairStyle:'short',faceWidth:.96,eyeSep:11.3,eyeY:24,browTilt:1.1,beard:true,pants:0x4d5142,width:.96},
 'Dona Celina':{pattern:'flower',hairStyle:'bob',faceWidth:.99,eyeSep:12,eyeY:25.5,mouthWidth:8,pants:0x635745,width:1.05},
 'Marcos':{pattern:'stripe',hairStyle:'short',faceWidth:.93,eyeSep:11.8,eyeY:26,mouthWidth:8.5,pants:0x3d4852,width:.96},
 'Seu Raimundo':{pattern:'plaid',hairStyle:'short',faceWidth:1.03,eyeSep:13,eyeY:24,browTilt:.7,beard:true,pants:0x4d473b,width:.99},
 'Dona Amélia':{pattern:'plain',hairStyle:'long',faceWidth:.86,eyeSep:11,eyeY:24,mouthWidth:7,shawl:0x665348,width:.90},
 'Dona Irene':{pattern:'plaid',hairStyle:'bun',faceWidth:.98,eyeSep:11.8,eyeY:25,mouthWidth:7.4,pants:0x555449,width:1.02},
 'João':{pattern:'plain',hairStyle:'short',faceWidth:1.02,eyeSep:12.3,eyeY:25,mouthWidth:8.6,pants:0x535848,width:1.06,beard:true},
 'Matinta':{hairStyle:'long',faceWidth:.88,eyeSep:11,eyeY:24,mouthWidth:7,width:.90,shawl:0x624238}
};
// Landmark-based head topology: integrated nose, eye sockets, cheek and jaw.
function headMesh(head,m,o){
 const width=o.faceWidth||1,old=o.old?1:0,young=o.name==='Marcos',round=o.name==='Dona Lúcia';
 const face=build(head,m,b=>{
 const rows=[
 [-.174,.052,.068,.031],[-.143,.088,.091,.027],[-.108,.109,.106,.018],[-.075,.119,.111,.011],
 [-.043,.132,.120,.004],[-.012,.135,.124,0],[.025,.136,.120,-.003],[.061,.141,.128,-.006],[.096,.136,.123,-.009],[.144,.119,.107,-.014],[.182,.075,.077,-.017],[.192,.019,.025,-.019]];
 const angles=[-Math.PI,-2.55,-1.96,-1.42,-1.04,-.72,-.46,-.23,0,.23,.46,.72,1.04,1.42,1.96,2.55];
 const points=rows.map(([y,rx,rz,cz],r)=>angles.map((a,k)=>{
 let x=Math.sin(a)*rx*width*(round&&r<5?1.12:1)*(old&&r<4?.92:1),z=Math.cos(a)*rz+cz;if(o.name!=='Matinta'){if(r<4)z-=.012; if(r>8)x*=.95;if(r===6||r===7)z-=.008;}if(o.name==='Seu Antônio'&&r<4)x*=1.12;if(young&&r>7)x*=1.05;
 const front=Math.max(0,Math.cos(a)),center=Math.exp(-a*a/.075);
 if(r===4)z+=.035*center;if(r===5)z+=(.041+old*.014+(o.name==='Seu Raimundo'?.013:0))*center;if(r===6)z+=.020*center;
 if(r===6||r===7)z-=.013*Math.exp(-Math.pow((Math.abs(a)-.46)/.28,2));
 if(r===3)z+=.011*center;if(r===2)z+=.009*center;
 if(r===5||r===4)z+=.012*Math.exp(-Math.pow((Math.abs(a)-.72)/.24,2));
 return [x,y,z];}));
 const uv=v=>[.5+v[0]/(.32*width),(v[1]+.20)/.40];
 for(let r=0;r<points.length-1;r++)for(let k=0;k<angles.length;k++){const n=(k+1)%angles.length,a=points[r][k],c=points[r][n],d=points[r+1][n],e=points[r+1][k],front=Math.abs(angles[k])<=1.04&&Math.abs(angles[n])<=1.04;
 if(o.name!=='Matinta'&&r===2&&k>=7&&k<=8)continue; // real mouth opening, not an overlay on a closed face
 b.quad(a,c,d,e,front?0:5,front?[a,c,d,e].map(uv):[[k/16,r/11],[(k+1)/16,r/11],[(k+1)/16,(r+1)/11],[k/16,(r+1)/11]]);}
 for(const side of [-1,1]){b.rings([[-.058,.019,.025,side*.132*width,-.005],[-.022,.030,.027,side*.135*width,-.01],[.035,.023,.023,side*.132*width,-.014]],6,5);}
 // Hair is a closed cap with a deliberate hairline, not disconnected rectangles.
 const style=o.hairStyle||'short',hairRows=[[.093,.142,.130,0,-.012],[.151,.140,.121,0,-.015],[.192,.097,.092,0,-.018],[.208,.044,.042,0,-.020]];
 b.rings(hairRows,12,3);
 const n=10,lo=style==='long'?-.25:style==='bob'?-.122:.035;
 const strands=Array.from({length:n+1},(_,k)=>{const a=.83+k*(TAU-1.66)/n;return [Math.sin(a)*.143,.113,Math.cos(a)*.124-.024];});
 for(let k=0;k<n;k++){const a=strands[k],c=strands[k+1],tail=v=>[v[0]*(style==='long'?1.05:.98),lo+(k%3)*.013,v[2]-.025];b.quad(a,c,tail(c),tail(a),3,[[k/n,1],[(k+1)/n,1],[(k+1)/n,0],[k/n,0]]);}
 if(style==='long'||style==='bob')for(const side of [-1,1])b.plume([side*.111,.14,.079],[side*.132,lo+.025,.075],.026,3,.009);
 if(style==='bun')b.rings([[-.015,.065,.064,0,-.154],[.047,.096,.075,0,-.174],[.108,.052,.045,0,-.154]],8,3);
 if(young)b.plume([-.10,.167,.074],[.025,.095,.128],.052,3,.012);
 });
 const jaw=joint(head,0,-.074,.078);
 build(jaw,m,b=>{b.quad([-.05,-.013,.048],[.05,-.013,.048],[.038,-.046,.045],[-.038,-.046,.045],6);b.rings([[-.062,.050,.028,0,.021],[-.047,.064,.035,0,.025]],8,5);});jaw.visible=false;
 if(o.name!=='Matinta'){
 const cavity=build(head,m,b=>{b.quad([-.027*width,-.071,.097],[.027*width,-.071,.097],[.027*width,-.132,.097],[-.027*width,-.132,.097],6);b.quad([-.021*width,-.077,.113],[.021*width,-.077,.113],[.020*width,-.086,.113],[-.020*width,-.086,.113],7);});
 const attr=face.geometry.attributes.position,rest=attr.array.slice(),weights=new Float32Array(attr.count),edges=new Float32Array(attr.count);
 for(let i=0;i<attr.count;i++){const x=rest[i*3],y=rest[i*3+1],z=rest[i*3+2];if(y<=-.107&&z>.045){weights[i]=clamp((z-.045)/.060,0,1)*clamp(1-Math.abs(x)/(.115*width),0,1);if(Math.abs(y+.108)<.001&&Math.abs(x)<.027*width)edges[i]=1;}}
 let last=-1; jaw.userData.articulate=(open=0,round=0,emotion=0)=>{open=clamp(open,0,1);round=clamp(round,0,1);emotion=clamp(emotion,0,1);const stamp=Math.round(open*24)*10000+Math.round(round*12)*100+Math.round(emotion*20);if(stamp===last)return;last=stamp;for(let i=0;i<attr.count;i++){const j=i*3,x=rest[j],y=rest[j+1],z=rest[j+2],w=weights[i],edge=edges[i];const frontal=clamp((z-.055)/.075,0,1),brow=Math.exp(-Math.pow((y-.058)/.036,2))*Math.exp(-Math.pow((Math.abs(x)-.052*width)/.052,2))*frontal,cheek=Math.exp(-Math.pow((y+.045)/.045,2))*Math.exp(-Math.pow((Math.abs(x)-.087*width)/.039,2))*frontal;attr.array[j]=x*(1-round*w*.075+emotion*cheek*.035);attr.array[j+1]=y+edge*(.032-open*.023)-open*w*.013+emotion*brow*.012-emotion*cheek*.006;attr.array[j+2]=z+round*w*.004-open*w*.002+emotion*brow*.004;}attr.needsUpdate=true;face.geometry.computeVertexNormals();};jaw.userData.articulate(0,0);

 }
 return jaw;
}
// Planted stance, lifted swing and two-link inverse kinematics.
 function footCycle(phase,stride,lift,stance=.64){
 const u=((phase%1)+1)%1;if(u<stance)return {z:stride*(.5-u/stance),lift:0};
 const v=(u-stance)/(1-stance),ease=v*v*(3-2*v);return {z:stride*(ease-.5),lift:lift*Math.sin(Math.PI*v)};
 }
 function plantedLeg(l,knee,ankle,phase,weight,down,stride,lift,L1,L2,stance=.64){
 const f=footCycle(phase,stride,lift,stance),z=f.z,y=down-f.lift,d=Math.min(L1+L2-.003,Math.hypot(y,z));
 const bend=Math.acos(clamp((d*d-L1*L1-L2*L2)/(2*L1*L2),-1,1));
 const upper=Math.atan2(-z,y)-Math.atan2(L2*Math.sin(bend),L1+L2*Math.cos(bend));
 l.rotation.x=upper*weight;knee.rotation.x=bend*weight;ankle.rotation.x=-(upper+bend)*weight+Math.sin(f.lift/Math.max(.001,lift)*Math.PI)*.12*weight;
 }
 function humanPart(p,m,len,r1,r2,tile){return build(p,m,b=>b.rings([[-len,r2,r2*.8],[-len*.66,r2*1.18,r2*.95],[-len*.20,r1,r1*.8],[.025,r1*.87,r1*.75]],6,tile));}
export function person(opts={}){
 const o={...defaults,...(CAST[opts.name]||{}),...opts};const m=atlas(o),root=new T.Group(),hips=joint(root,0,.94,0),torso=joint(hips,0,.05,0),w=o.width||1,heavy=o.name==='Dona Lúcia',young=o.name==='Marcos',elder=o.old||o.name==='Matinta',bodyDepth=heavy?1.18:young?.92:1;
 const dress=o.gender==='f'&&o.name!=='Dona Celina';const body=build(torso,m,b=>{b.rings([[-.085,.20*w,.126*bodyDepth],[.08,(heavy?.24:.191)*w,.131*bodyDepth],[.24,.215*w,(dress?.166:.148)*bodyDepth],[.37,.244*w,.151*bodyDepth],[.46,.251*w,.129],[.53,.15*w,.091]],8,1);
 if(!dress){b.quad([-.012,.10,.136],[.012,.10,.136],[.012,.44,.145],[-.012,.44,.145],10);b.quad([.075,.265,.151],[.164,.265,.151],[.164,.36,.151],[.075,.36,.151],10);for(let k=0;k<4;k++){const y=.13+k*.092;b.quad([-.006,y,.155],[.006,y,.155],[.006,y+.011,.155],[-.006,y+.011,.155],7);}b.wedge([-.078,.52,.064],[-.018,.46,.156],[-.10,.39,.145],[-.076,.52,.072],[-.018,.46,.163],[-.10,.39,.152],1);b.wedge([.078,.52,.064],[.018,.46,.156],[.10,.39,.145],[.076,.52,.072],[.018,.46,.163],[.10,.39,.152],1);}
 b.rings([[.48,.073,.066],[.65,.069,.061]],6,5);});
 const skirt=build(hips,m,b=>{if(dress)b.rings([[-(heavy?.60:.76),.31*w,.235,0,0,.009],[-.43,.28*w,.195],[-.13,.23*w,.145],[.075,.20*w,.124]],10,2);else b.rings([[-.12,.215*w,.12],[.08,.195*w,.115]],6,2);});
 const head=joint(torso,0,.705,.023),jaw=headMesh(head,m,o),arms=[],legs=[];if(o.name!=='Matinta'){const hs=elder?.83:young?.86:.84;head.scale.set(hs,hs,hs);}
 // Silhouette accessories are part of the actual 3D models, not sprites.
 if(o.name==='Seu Raimundo')build(head,m,b=>{b.rings([[.13,.253,.242],[.158,.253,.242],[.177,.161,.153],[.265,.133,.125],[.288,.105,.105]],12,14);b.rings([[.17,.165,.157],[.192,.161,.153]],12,12);});
 if(o.name==='Dona Lúcia')build(torso,m,b=>{b.quad([-.105,.40,.178],[.105,.40,.178],[.13,.06,.170],[-.13,.06,.170],14);b.quad([-.065,.52,.092],[-.032,.52,.092],[-.083,.40,.183],[-.116,.40,.183],14);b.quad([.065,.52,.092],[.032,.52,.092],[.083,.40,.183],[.116,.40,.183],14);});
 if(o.name==='Dona Lúcia')build(hips,m,b=>{b.rings([[-.48,.321,.244],[-.17,.277,.215],[.04,.222,.143]],10,14);});
 if(o.name==='Dona Celina')build(torso,m,b=>{b.rings([[.12,.30,.198,0,0,.009],[.36,.275,.177],[.49,.24,.14],[.55,.14,.09]],12,8);for(let i=0;i<7;i++)b.lock(-.21+i*.07,.13,.15,0,-.10-(i%3)*.016,.013,.027,8);});
 if(o.name==='Marcos')build(torso,m,b=>{b.quad([-.21,.48,.105],[-.16,.48,.12],[.20,.065,.151],[.15,.065,.151],12);b.rings([[.01,.115,.064,.20,.03],[.16,.115,.064,.20,.03],[.20,.093,.051,.20,.03]],8,12);});
 if(o.name==='Dona Amélia')build(head,m,b=>{const n=12,rows=[[-.16,.161,.133,-.035],[.045,.165,.151,-.028],[.16,.147,.14,-.025],[.215,.076,.076,-.03]].map(([y,rx,rz,cz])=>Array.from({length:n+1},(_,i)=>{const a=.83+i*(TAU-1.66)/n;return [Math.sin(a)*rx,y,Math.cos(a)*rz+cz];}));for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++)b.quad(rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i],8,[[i/n,j/3],[(i+1)/n,j/3],[(i+1)/n,(j+1)/3],[i/n,(j+1)/3]]);});

 if(o.name==='Dona Amélia'||o.name==='Matinta')build(torso,m,b=>{b.rings([[.13,.287*w,.185,0,.005,.013],[.32,.295*w,.182],[.48,.265*w,.146],[.55,.15,.089]],12,8);for(let k=0;k<6;k++){const x=-.21+k*.084;b.lock(x,.14,.12,x*.06,-.075-(k%3)*.012,.008,.032,8);}});
 for(const s of [-1,1]){
  const a=joint(torso,s*.222*w,.42,0);humanPart(a,m,.29,heavy?.116:.098,.067,1);build(a,m,b=>b.rings([[-.276,.070,.061],[-.242,.077,.069]],8,1));
  const elbow=joint(a,0,-.265,0);humanPart(elbow,m,.275,heavy?.070:.060,.037,5);
  const hand=joint(elbow,0,-.258,.009);
  build(hand,m,b=>{b.rings([[-.09,.032,.018],[-.035,.036,.021],[.008,.028,.018]],6,5);for(let i=0;i<4;i++){const px=(i-1.5)*.016,end=-.112-(i===1||i===2?.013:0);b.wedge([px-.009,-.078,.015],[px+.009,-.078,.015],[px,end,.020],[px-.009,-.078,-.009],[px+.009,-.078,-.009],[px,end,.002],5);}b.wedge([s*.026,-.03,.012],[s*.042,-.04,.013],[s*.065,-.09,.036],[s*.026,-.03,-.008],[s*.042,-.04,-.008],[s*.065,-.09,.020],5);});
  arms.push({a,elbow,hand,s});
  const l=joint(hips,s*.105*w,-.02,0);humanPart(l,m,.43,.092,.059,dress?5:2);
  const knee=joint(l,0,-.43,0);humanPart(knee,m,.39,.059,.034,dress?5:2);
  const ankle=joint(knee,0,-.43,0);const shoe=joint(ankle,0,.43,0);build(shoe,m,b=>b.rings([[-.48,.065,.129,0,.055],[-.465,.065,.129,0,.055],[-.415,.060,.112,0,.055],[-.37,.043,.071,0,.02]],8,4));
  legs.push({l,knee,ankle,s});
 }
 // Eyelids are individual small meshes, separate from the painted face.
 const lids=[];if(o.name!=='Matinta'){for(const side of [-1,1]){const xx=side*.058*(o.faceWidth||1),lid=build(head,m,b=>b.quad([xx-.023,.031,.116],[xx+.023,.031,.116],[xx+.022,.007,.120],[xx-.022,.007,.120],5));lid.visible=false;lids.push(lid);}}
 let speakingPose=false,gestureEnergy=0,emotion=0,lastPoseTime=0;let poseDt=1/60;
 const seedOffset=[...(o.name||'Morador')].reduce((a,c)=>a+c.charCodeAt(0),0)*.017;
 const cadence=elder?5.8:young?8.0:heavy?6.4:7.1;
 function animate(t,walk=0,distance=null){poseDt=Math.max(1/120,Math.min(.10,t-lastPoseTime));lastPoseTime=t;walk=clamp(walk,0,1);const q=Math.floor(t*12)/12,cycle=distance===null?q*cadence/TAU:distance/.72,step=cycle*TAU,old=elder?1:0,breathe=Math.sin(q*(elder?1.7:2.05)),stride=Math.sin(step),lift=Math.abs(stride);
 hips.position.y=.94+(-.062+.018*lift)*walk+breathe*.004;hips.rotation.y=.045*stride*walk;hips.rotation.z=.032*Math.cos(step)*walk;torso.rotation.x=.035+old*.095+.10*walk+breathe*.009;torso.rotation.y=-.035*stride*walk;torso.rotation.z=-.021*Math.cos(step)*walk+Math.sin(q*.72)*.008;head.rotation.set(-old*.07+Math.sin(q*1.4)*.016-stride*.018*walk,Math.sin(q*.75)*.055,-hips.rotation.z*.55+Math.sin(q*.9)*.013);const blink=(t+seedOffset)% (4.1+seedOffset%2.1);for(const lid of lids){lid.visible=blink<.13;lid.scale.y=blink<.065?blink/.065:(.13-blink)/.065;lid.scale.y=Math.max(.05,lid.scale.y);}jaw.rotation.x=0;jaw.visible=false;if(!jaw.userData.articulate||!speakingPose)jaw.userData.articulate?.(0,0,emotion);
 for(const {a,elbow,hand,s} of arms){const cycle=Math.sin(step+s*Math.PI/2);a.rotation.set(cycle*.30*walk+.012*Math.sin(q*.8+s+seedOffset),s*.015*walk,s*((heavy?.12:.075)+.018*lift*walk));elbow.rotation.set(-.12-.15*walk-Math.max(0,-cycle)*.18*walk,0,0);hand.rotation.set(.035*Math.sin(step+s)*walk+.012*Math.sin(q*2+s),0,s*.025);a.scale.setScalar(1);elbow.scale.setScalar(1);hand.scale.setScalar(1);}
 for(const {l,knee,ankle,s} of legs){l.rotation.z=s*.012*walk;plantedLeg(l,knee,ankle,cycle+(s===1?.5:0),walk,.80+.018*lift,.46,elder?.065:.105,.43,.43);}
 }
 function speak(t,voice={open:0,round:0}){const q=t,open=clamp(voice.open||0,0,1),round=voice.round||0; speakingPose=open>.015;gestureEnergy+=(open-gestureEnergy)*(1-Math.exp(-poseDt*(open>gestureEnergy?9:4)));if(jaw.userData.articulate){jaw.visible=false;jaw.userData.articulate(open,round,emotion);}else{jaw.visible=speakingPose;jaw.rotation.x=open*.34;}
 const gestures=[[0,0],[.20,.12],[.37,.8],[.53,.35],[.71,.08],[1,0]],u=((q*.28+seedOffset)%1+1)%1;let ix=0;while(ix<gestures.length-2&&u>gestures[ix+1][0])ix++;const ga=gestures[ix],gb=gestures[ix+1],k=clamp((u-ga[0])/(gb[0]-ga[0]),0,1),emphasis=(ga[1]+(gb[1]-ga[1])*k*k*(3-2*k))*gestureEnergy*.64,side=young?1:0,arm=arms[side];head.rotation.x+=(open*.011-emphasis*.035);head.rotation.z+=Math.sin(q*.83+seedOffset)*gestureEnergy*.012;for(const lid of lids)if(open>.4)lid.visible=false;torso.rotation.y+=Math.sin(q*1.02)*gestureEnergy*.032;
 if(o.name!=='Seu Raimundo'){arm.a.rotation.x-=emphasis*(elder?.10:.24);arm.a.rotation.z+=arm.s*emphasis*.12;arm.elbow.rotation.x-=emphasis*(elder?.19:.38);arm.hand.rotation.x+=emphasis*.09;}else{head.rotation.y+=emphasis*.12;}
 }
 function express(t,stress=0){emotion+=(clamp(stress,0,1)-emotion)*(1-Math.exp(-poseDt*5));head.rotation.x-=emotion*.025;head.rotation.z+=emotion*Math.sin(t*.8+seedOffset)*.032;if(!speakingPose)jaw.userData.articulate?.(0,0,emotion);}
 function endSpeech(){speakingPose=false;gestureEnergy=0;jaw.visible=false;jaw.userData.articulate?.(0,0,emotion);}
 animate(0);
 return {root,hips,torso,head,jaw,arms,legs,body,skirt,speak,endSpeech,animate,express};
}
function monsterModel(p){
 // Asymmetric, avian old woman: no giant generic skull, no cartoon eyes.
 const m=atlas({...defaults,name:'Matinta híbrida',skin:0xb59a8b,cloth:0x49372f,pants:0x75604b,hair:0xb7b4a8,shawl:0x843c36,feather:0x665c3f,old:true,monster:true,hairStyle:'long',eyeSep:12,eyeY:24});
 const root=joint(p),pelvis=joint(root,0,1.04,0),spine=joint(pelvis,0,.16,-.04);
 // Continuous low-poly skin/cloth between articulated joints. A ring on the
 // parent and one on the child are blended at the bend, rather than adding balls.
 const seams=[];
 function skinTube(parent,child,rows,n,tile,axis='y'){
 const vertices=[],weights=[],normalGroups=[],builder=new Builder();
 const rings=rows.map(([y,rx,rz,w,cx=0,cz=0],r)=>Array.from({length:n},(_,i)=>{const a=TAU*(i+.5)/n;const x=cx+Math.sin(a)*rx,z=cz+Math.cos(a)*rz;return {p:axis==='x'?[y,x,z]:[x,y,z],w,i:r*n+i};}));
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,A=rings[j][i],B=rings[j][k],C=rings[j+1][k],D=rings[j+1][i];const ids=[A,B,C,A,C,D];for(const q of ids){vertices.push(...q.p);weights.push(q.w);normalGroups.push(q.i);}builder.quad(A.p,B.p,C.p,D.p,tile,[[i/n,j/(rows.length-1)],[(i+1)/n,j/(rows.length-1)],[(i+1)/n,(j+1)/(rows.length-1)],[i/n,(j+1)/(rows.length-1)]]);}
 const mesh=builder.mount(parent,m),attr=mesh.geometry.attributes.position;mesh.name='Matinta continuous joint';mesh.frustumCulled=false;const p0=new T.Vector3(),p1=new T.Vector3(),sum=new Float32Array(rows.length*n*3);let last=null;
 seams.push(()=>{child.updateMatrix();const matrix=child.matrix.elements;if(last&&matrix.every((x,i)=>Math.abs(x-last[i])<1e-6))return;last=Array.from(matrix);for(let i=0;i<weights.length;i++){const j=i*3,w=weights[i];p0.set(vertices[j],vertices[j+1],vertices[j+2]);p1.copy(p0).applyMatrix4(child.matrix);p0.add(child.position).lerp(p1,w);attr.setXYZ(i,p0.x,p0.y,p0.z);}attr.needsUpdate=true;mesh.geometry.computeVertexNormals();const normal=mesh.geometry.attributes.normal;sum.fill(0);for(let i=0;i<normal.count;i++){const k=normalGroups[i]*3;sum[k]+=normal.getX(i);sum[k+1]+=normal.getY(i);sum[k+2]+=normal.getZ(i);}for(let i=0;i<normal.count;i++){const k=normalGroups[i]*3,n=Math.hypot(sum[k],sum[k+1],sum[k+2])||1;normal.setXYZ(i,sum[k]/n,sum[k+1]/n,sum[k+2]/n);}normal.needsUpdate=true;});
 return mesh;
 }
 function cheekStrip(side){const b=new Builder(),pts=[[side*.071,-.060,.067],[side*.071,-.092,.104],[side*.047,-.025,.090],[side*.058,-.070,.076]];b.quad(...pts,5);const mesh=b.mount(head,m),attr=mesh.geometry.attributes.position,indices=[0,1,2,0,2,3],p=new T.Vector3();mesh.frustumCulled=false;seams.push(()=>{jaw.updateMatrix();for(let i=0;i<indices.length;i++){const k=indices[i];p.set(...pts[k]);if(k>=2)p.applyMatrix4(jaw.matrix);attr.setXYZ(i,p.x,p.y,p.z);}attr.needsUpdate=true;mesh.geometry.computeVertexNormals();});}
 function updateSeams(){for(const fn of seams)fn();}

 const skirt=build(pelvis,m,b=>{b.rings([[-.66,.25,.17,0,-.10,.073],[-.42,.24,.18,0,-.06],[-.22,.23,.17],[-.06,.18,.145],[.13,.18,.125]],14,2);
 for(let i=0;i<10;i++){const a=i*TAU/10,x=Math.sin(a)*.31,z=Math.cos(a)*.23;b.lock(x*.74,-.47,z*.70,x*.16,-.27-(i%3)*.045,z*.10,.044,2);}
 for(let j=0;j<4;j++){let x=(j-1.5)*.075;b.lock(x,.05,.158,x*.18,-.57-(j%2)*.13,.045,.037,8);}for(let j=0;j<7;j++){const ang=j*TAU/7+.28,x=Math.sin(ang)*.225,z=Math.cos(ang)*.17;b.lock(x,-.12,z,x*.19,-.46-(j%3)*.09,z*.23,.032,j%3===0?8:2);}
 });
 build(spine,m,b=>{b.rings([[-.10,.18,.12],[.11,.205,.154,0,-.02],[.32,.27,.187,0,-.075],[.48,.25,.16,0,-.035],[.57,.14,.09,0,.035]],12,1);
 // Torn shawl, sculpted folds around neck, feathers gathered at the back.
 b.rings([[.08,.215,.175,0,-.045,.022],[.19,.255,.19,0,-.053,.020],[.32,.30,.205,0,-.065],[.46,.29,.18,0,-.075],[.55,.15,.105,0,.02]],14,8);for(let i=0;i<10;i++){const a=.55+i*(TAU-1.10)/9,x=Math.sin(a)*.30,z=Math.cos(a)*.21-.07;b.plume([x,.33,z],[x*1.20,-.15-(i%3)*.07,z-.13],.083,9,.033);}
 for(let i=0;i<12;i++){const a=(.22+i/11*(TAU-.44)),x=Math.sin(a)*.32,z=Math.cos(a)*.22-.045;b.lock(x,.19,z,x*.22,-.18-(i%4)*.028,z*.12,.060,8);}
 for(let i=0;i<11;i++){const a=1.18+i/10*(TAU-2.36),x=Math.sin(a)*.30,z=Math.cos(a)*.19-.08;b.lock(x,.38,z,x*.42,-.42-(i%3)*.05,z*.43,.060,9);}
 });
 // Visible collarbones and a dark, sunken chest below the torn mantle.
 build(spine,m,b=>{for(const side of [-1,1])for(let j=0;j<3;j++){const y=.04+j*.052;b.quad([side*.018,y,.160],[side*.13,y+.028,.142],[side*.145,y+.01,.145],[side*.018,y-.021,.161],5);}b.lock(-.035,.38,.202,.014,-.32,.025,.014,14);b.lock(.035,.38,.202,-.014,-.32,.025,.014,14);b.wedge([-.022,.11,.214],[.022,.11,.214],[0,.046,.222],[-.018,.11,.196],[.018,.11,.196],[0,.046,.20],7);});
 // Torn seam and fine overlapping feather coverts along the back of the mantle.
 build(spine,m,b=>{for(let j=0;j<9;j++){const x=(j-4)*.057,z=-.22+Math.abs(x)*.14;b.plume([x,.40,z],[x*1.35,.10-(j%3)*.035,z-.06],.036,j%3===0?11:15,.016);}for(let j=0;j<5;j++){const x=-.10+j*.038,y=.28-j*.034;b.quad([x,y,.175],[x+.024,y-.004,.178],[x+.021,y-.013,.180],[x-.003,y-.009,.177],14);}});
 const neck=joint(spine,0,.50,.09);build(neck,m,b=>b.rings([[-.045,.102,.093],[.08,.086,.076,0,.035],[.22,.065,.071,0,.105],[.29,.072,.075,0,.12]],10,5));
 const head=joint(neck,0,.26,.12);head.scale.set(.89,1.19,1.10);
 // Skull sculpted as one surface: recessed sockets, cheek ridges and hooked rostrum.
 build(head,m,b=>{
 const rows=[[-.105,.060,.075,.022],[-.071,.087,.104,.012],[-.024,.113,.118,-.004],[.024,.129,.110,-.012],[.073,.126,.110,-.018],[.125,.109,.105,-.022],[.185,.067,.070,-.032]];
 const n=20,pts=rows.map(([y,rx,rz,cz],r)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n,ang=Math.atan2(Math.sin(a),Math.cos(a)),center=Math.exp(-ang*ang/.085);let x=Math.sin(a)*rx,z=Math.cos(a)*rz+cz;
 if(r===1||r===2)z+=center*(r===1?.064:.103);if(r===3)z+=center*.046;if(r===2||r===3)z-=.021*Math.exp(-Math.pow((Math.abs(ang)-.62)/.24,2));if(r===4)z+=.025*Math.exp(-Math.pow((Math.abs(ang)-.65)/.37,2));return [x,y,z];}));
 for(let r=0;r<pts.length-1;r++)for(let i=0;i<n;i++){const j=(i+1)%n,front=i===0||i===n-1;const socket=r===2&&(i===2||i===3||i===n-3||i===n-4);const q=[pts[r][i],pts[r][j],pts[r+1][j],pts[r+1][i]],face=q.every(p=>p[2]>.035)&&!socket&&!(front&&r<3);b.quad(...q,socket?6:front&&r<3?14:face?0:5,face?q.map(p=>[.5+p[0]/.29,(p[1]+.105)/.29]):[[i/n,r/6],[(i+1)/n,r/6],[(i+1)/n,(r+1)/6],[i/n,(r+1)/6]]);}
 // Small matte eyes contained within shadowed orbits; no painted duplicate eyes.
 for(const side of [-1,1]){const x=side*.069,y=side===1?.017:.026,z=.130;b.quad([x-.029,y+.015,z],[x+.028,y+.014,z],[x+.018,y-.014,z+.012],[x-.018,y-.014,z+.012],6);b.quad([x-.008,y+.005,z+.016],[x+.008,y+.005,z+.016],[x+.009,y-.008,z+.016],[x-.009,y-.008,z+.016],13);}
 for(const side of [-1,1]){const x=side*.068; b.wedge([x-.033,.045,.104],[x+.031,.039,.111],[x+side*.009,.020,.137],[x-.031,.045,.086],[x+.031,.039,.091],[x+side*.009,.020,.107],5);b.quad([side*.070,-.035,.102],[side*.100,-.025,.081],[side*.094,-.062,.076],[side*.059,-.072,.104],5);}b.quad([-.065,-.086,.108],[.065,-.086,.108],[.040,-.11,.045],[-.040,-.11,.045],6);
 for(const j of [0,1,2,3,5]){const x=(j-2.5)*.019,y=-.087-(j%2)*.004,z=.112-Math.abs(j-2.5)*.008;b.wedge([x-.007,y,z],[x+.007,y,z],[x,y-.022,z+.006],[x-.007,y,z-.012],[x+.007,y,z-.012],[x,y-.022,z-.006],7);}

 });
 // Bare scalp and sparse swept-back hair: no hat, hood or head covering.
 const hair=joint(head);build(hair,m,b=>{
 b.rings([[.125,.109,.105,0,-.022],[.185,.067,.070,0,-.032],[.20,.021,.026,0,-.035]],12,5);for(let i=0;i<7;i++){const a=1.05+i*(TAU-2.10)/6,x=Math.sin(a)*.085,z=Math.cos(a)*.078-.028;b.plume([x*.42,.194,z*.42-.02],[x*1.40,.087,z*1.40],.019,3,.008);}
 for(let i=0;i<17;i++){const a=.92+i*(TAU-1.84)/16,x=Math.sin(a)*.125,z=Math.cos(a)*.106-.028;const len=.28+(i%4)*.046;b.plume([x,.128,z],[x*1.43,-len,z-.075-(i%3)*.020],.012+(i%3)*.005,3,.013);}
 for(const side of [-1,1])b.plume([side*.119,.12,.052],[side*.165,-.24,.032],.020,3,.012);
 });
 const jaw=joint(head,0,-.083,.032);
 build(jaw,m,b=>{b.rings([[-.16,.028,.053,0,.070],[-.094,.046,.067,0,.072],[-.019,.064,.063,0,.058]],10,5);b.quad([-.068,-.018,.024],[.068,-.018,.024],[.063,-.019,.119],[-.063,-.019,.119],6);
 for(const i of [0,1,3,4,5]){const x=(i-2.5)*.018,y=-.026,z=.113-Math.abs(i-2.5)*.006;b.wedge([x-.007,y,z],[x+.007,y,z],[x,y+.024+(i%2)*.006,z-.003],[x-.007,y,z-.008],[x+.007,y,z-.008],[x,y+.024+(i%2)*.006,z-.011],7);}
 });
 // Flexible dark membrane keeps the jaw from looking detached when screaming.
 const throat=build(head,m,b=>{b.quad([-.058,-.075,.059],[.058,-.075,.059],[.051,-.208,.068],[-.051,-.208,.068],6);b.tri([-.058,-.075,.059],[-.051,-.208,.068],[-.068,-.090,.115],6);b.tri([.058,-.075,.059],[.068,-.090,.115],[.051,-.208,.068],6);});throat.visible=false;
 const flexHair=flexParts(hair,[3],'hair'),flexSkirt=flexParts(pelvis,[2,8],'skirt'),flexMantle=flexParts(spine,[8,9,11,15],'mantle');
 function cloth(t,force=0,lean=0,turn=0,flare=0){flexHair(t,force,-lean,turn,flare);flexSkirt(t,force,lean,turn,flare*.45);flexMantle(t,force,-lean*.6,turn,flare);}
 const arms=[],legs=[],wings=[];
 for(const side of [-1,1]){
 const len=side===-1?.57:.50,fore=side===-1?.61:.54;
 const a=joint(spine,side*.247,.38,-.022);
 build(a,m,b=>{for(let j=0;j<6;j++)b.lock((j-2.5)*.03,-.05-j*.021,-.058,side*.12,-.25-j*.021,-.055,.045,9);});
 const elbow=joint(a,0,-len+.014,0);
 skinTube(a,elbow,[[-fore,.030,.025,1],[-fore*.66,.039,.032,1],[-.14,.053,.044,1],[-.045,.047,.040,.85],[.025,.046,.040,.38],[.11,.051,.043,0],[len*.73,.077,.060,0],[len+.010,.072,.059,0]],8,5);
 const hand=joint(elbow,0,-fore+.014,.015),fingers=[];build(hand,m,b=>{b.rings([[-.105,.066,.031],[-.041,.071,.034],[.012,.036,.027]],8,5);b.wedge([side*.04,-.028,.012],[side*.065,-.036,.013],[side*.12,-.125,.060],[side*.04,-.028,-.014],[side*.065,-.036,-.014],[side*.12,-.125,.045],5);});
 for(let i=0;i<4;i++){const x=(i-1.5)*.033, digit=joint(hand,x,-.085,.004),len=.088+(i%2)*.017,tip=joint(digit,0,-len,0);build(digit,m,b=>{b.rings([[-len,.010,.011],[-len*.58,.014,.012],[0,.014,.014]],6,5);});build(tip,m,b=>{b.rings([[-.083,.008,.008,0,.018],[-.039,.010,.010,0,.008],[0,.012,.010]],6,5);b.wedge([-.008,-.074,.017],[.008,-.074,.017],[0,-.135,.055],[-.007,-.074,.007],[.007,-.074,.007],[0,-.135,.047],7);});fingers.push({digit,tip,i});}
 skinTube(spine,a,[[-.17,.095,.080,1],[-.075,.115,.092,.85],[.015,.122,.102,.45],[.105,.115,.092,0,-side*.035,-.025]],10,8);
 skinTube(elbow,hand,[[-.046,.054,.029,1],[-.003,.036,.027,.75],[.045,.031,.026,0]],8,5);
 arms.push({a,elbow,hand,side,fingers});
 const l=joint(pelvis,side*.115,-.02,0);const knee=joint(l,0,-.43,.025);
 skinTube(l,knee,[[-.46,.044,.073,1,0,.042],[-.34,.034,.027,1],[-.12,.046,.036,1],[-.045,.047,.039,.85],[.045,.048,.041,.25],[.18,.063,.047,0],[.43,.071,.054,0]],8,5);
 const ankle=joint(knee,0,-.45,0);const foot=joint(ankle,0,.45,0);build(foot,m,b=>{b.rings([[-.50,.065,.118,0,.055],[-.435,.046,.087,0,.045]],8,5);for(let j=0;j<3;j++){let x=(j-1)*.039;b.wedge([x-.017,-.465,.103],[x+.017,-.465,.103],[x,-.492,.21],[x-.017,-.48,.103],[x+.017,-.48,.103],[x,-.5,.20],7);}});legs.push({l,knee,ankle,side});
 }
 // Independent folded wings, two articulated segments per side.
 for(const side of [-1,1]){
 const wing=joint(spine,side*.255,.43,-.095),tip=joint(wing,side*.51,-.05,-.02);
 build(wing,m,b=>{b.quad([0,.12,0],[side*.46,.06,-.02],[side*.43,-.30,-.04],[side*.04,-.25,0],9);
 for(let row=0;row<3;row++)for(let i=0;i<6;i++){const x=side*(.04+i*.075),y=.07-row*.105;b.plume([x,y,-.015-row*.018],[x+side*(.10+i*.018),y-.27-row*.09,-.035-row*.018],.065-row*.007,row===0?11:(i+row)%3===0?15:9,.026);}
 });
 build(tip,m,b=>{for(let i=0;i<5;i++){const x=side*(.025+i*.08);b.plume([x,.055-i*.012,.023],[x+side*.14,-.12-i*.026,.026],.034,i%2?15:11,.014);}for(let i=0;i<9;i++){const x=side*(i*.055),y=.02-i*.020;b.plume([x,y,-.02],[x+side*(.43+i*.026),y-.63+i*.013-(i%3)*.027,-.06-i*.005],.077-i*.002,i%3===0?11:i%3===1?9:15,.025);}for(let i=0;i<7;i++)b.plume([side*i*.057,.06-i*.013,.008],[side*(.16+i*.07),-.25-i*.017,-.012],.054,i%2?11:9,.022);});
 const dir=side;skinTube(spine,wing,[[dir*-.13,.11,.085,0],[0,.14,.092,.35],[dir*.12,.14,.075,.85],[dir*.27,.10,.050,1]],8,9,'x');
 skinTube(wing,tip,[[dir*-.12,.10,.051,0],[0,.10,.050,.5],[dir*.14,.085,.037,1]],8,9,'x');
 wings.push({wing,tip,side});
 }
 // Join the torso, collar, neck and skull with overlapping deformable surfaces.
 skinTube(pelvis,spine,[[-.15,.177,.127,0],[-.045,.186,.132,.35],[.095,.207,.154,1]],12,1);
 skinTube(spine,neck,[[-.13,.145,.114,0],[-.045,.115,.101,.35],[.095,.086,.075,1,0,.035]],10,5);
 skinTube(neck,head,[[-.15,.068,.063,0,0,-.012],[-.085,.070,.065,.5,0,-.014],[-.020,.085,.077,1,0,-.018]],10,5);
 for(const side of [-1,1])cheekStrip(side);
 function animate(t,mode='idle',progress=0,distance=null){
 const run=mode==='chase',walk=mode==='walk',moving=run||walk,scare=mode==='scare',trans=mode==='transform',q=t,cycle=distance===null?q*(run?2.1:1.05):distance/(run?1.50:.86),stride=cycle*TAU;
 const twitch=Math.pow(Math.max(0,Math.sin(q*1.57+Math.sin(q*.51)*2)),16),breath=Math.sin(q*1.7),burst=trans?Math.sin(Math.PI*clamp(progress,0,1)):0;
 neck.scale.y=1;spine.scale.setScalar(1);pelvis.rotation.y=0;for(const {l} of legs)l.rotation.z=0;pelvis.position.y=moving?(run?.87:.94)+Math.abs(Math.sin(stride))*.018:1.04+breath*.009;pelvis.rotation.z=moving?Math.sin(stride)*.028:0;
 spine.rotation.set(.57+(run?.16:walk?.035:0)+(scare?-.23:0)+breath*.012,moving?-.075*Math.sin(stride):Math.sin(q*.77)*.028,scare?Math.sin(q*15)*.10:moving?-.025*Math.cos(stride):.045+Math.sin(q*1.22)*.018);
 neck.rotation.x=-.53+(scare?-.12:Math.sin(q*1.8)*.032);neck.rotation.z=.10+twitch*.19;
 head.rotation.set(-.13+(scare?-.15:0)+twitch*.12,scare?Math.sin(q*12)*.17:Math.sin(q*.64)*.065,-.17-twitch*.33+(scare?Math.sin(q*11)*.08:0));
 jaw.rotation.x=scare?1.04+.12*Math.sin(q*17):run?.40:trans?.50+.18*Math.sin(q*12):.09+.025*breath+twitch*.14;throat.visible=jaw.rotation.x>.29;
 for(const {a,elbow,hand,side,fingers} of arms){const step=Math.sin(stride+side*Math.PI/2);
 a.rotation.set(scare?-1.42+Math.sin(q*13+side)*.13:run?-.55-step*.41:walk?-.29-step*.23:side===-1?-.34:-.08+Math.sin(q*1.5+side)*.025,side*.04,side*(scare?.41:run?.32:.25+twitch*.065));elbow.rotation.set(scare?-.34:run?-.45+.12*step:walk?-.23+.08*step:-.17+(side===-1?-.10:0),0,side*.045);hand.rotation.set(scare?.38:run?.12:Math.sin(q*3+side)*.055,0,side*(.07+twitch*.09));for(const {digit,tip,i} of fingers){const curl=scare?-.08:run?.46:.17+.12*Math.sin(q*2+i*.6+side);digit.rotation.set(curl,0,(i-1.5)*(scare?.13:.055));tip.rotation.x=curl*.82;}}
 for(const {l,knee,ankle,side} of legs){if(moving){plantedLeg(l,knee,ankle,cycle+(side===1?.5:0),1,(run?.78:.85)+Math.abs(Math.sin(stride))*.018,run?.90:.55,run?.15:.10,.43,.45,run?.60:.64);}else{l.rotation.x=knee.rotation.x=ankle.rotation.x=0;}}skirt.rotation.z=moving?Math.sin(stride)*.025:breath*.004;
 for(const {wing,tip,side} of wings){const spread=scare?1:run?.48+Math.sin(stride)*.045:walk?.35+Math.sin(stride)*.025:trans?.15+.85*burst:.46+(side===-1?.10:0);wing.rotation.set(-.12+breath*.025,side*(-.42+spread*.30),side*(-1.48+spread*1.70));tip.rotation.set(.12,side*(-.25+spread*.22),side*(-.40+spread*.40));}
 cloth(q,run?.48:walk?.23:scare?1:.05,run?.35:walk?.15:scare?-.4:.04,Math.sin(q*3)*.13,scare?.9:run?.30:0);
 if(trans){spine.rotation.x=.48-burst*.89+Math.sin(q*16)*.12*burst;spine.rotation.z=Math.sin(q*13)*.16*burst;neck.rotation.x=-.25-burst*.49;head.rotation.z=-.10+Math.sin(q*17)*.28*burst;jaw.rotation.x=.22+.86*burst;throat.visible=jaw.rotation.x>.29;for(const {a,elbow,hand,side} of arms){a.rotation.z=side*(.2+burst*.87);a.rotation.x=-.3-burst*.62;elbow.rotation.x=-.3-burst*.55;hand.rotation.x=.2+burst*.5;}}
 }
 // Choreographed attack: crouch, lead with one claw, seize the camera, then recoil.
 // Attack-only animation. All other poses and transformations remain untouched.
 function attack(sec){
 const e=(a,b)=>{const x=clamp((sec-a)/(b-a),0,1);return x*x*(3-2*x);};
 const notice=e(.04,.23),launch=e(.29,.52),snap=e(.45,.58),swipe=e(.68,.93),settle=e(.94,1.24);
 animate(sec,'idle');
 pelvis.position.y=1.04-.14*notice+.12*launch;pelvis.rotation.set(0,-.16*notice+.12*launch,.055*notice-.06*launch);
 spine.rotation.set(.60+.13*notice-.35*launch,.13*notice-.14*launch,.08*notice-.08*launch);
 neck.rotation.set(-.61-.08*snap,-.07*notice,.04+.05*Math.sin(sec*16)*snap);
 head.rotation.set(.08-.19*snap,-.20*notice+.20*launch,-.16*notice+.08*launch-.12*swipe);
 jaw.rotation.x=.07+.82*snap-.35*settle;throat.visible=jaw.rotation.x>.29;
 for(const {a,elbow,hand,side,fingers} of arms){
 const lead=side===1,reach=lead?swipe:launch*.28;
 a.rotation.set(-.23-.91*reach,side*.09,side*(.24+.17*notice+.24*launch-.10*reach));
 elbow.rotation.set(-.30-.22*notice-.20*launch+.32*reach,0,side*.04);
 hand.rotation.set(-.07+.24*reach,0,side*.10);
 for(const {digit,tip,i} of fingers){const curl=.25-.30*launch+.40*swipe;digit.rotation.set(curl,0,(i-1.5)*(.045+.07*launch));tip.rotation.x=curl*.72;}
 }
 for(const {l,knee,side} of legs){l.rotation.x=-.32*notice+(side===1?.25:-.12)*launch;knee.rotation.x=.57*notice-.40*launch;}
 for(const {wing,tip,side} of wings){const spread=.36+.15*notice+.48*launch-.20*settle;wing.rotation.set(-.12-.10*launch,side*(-.42+spread*.3),side*(-1.48+spread*1.70));tip.rotation.set(.12+.16*launch,side*(-.25+spread*.22),side*(-.40+spread*.40));}
 cloth(sec,.25+.70*launch,.24*(notice-launch),.25*swipe,.60*launch);
 }
 function pose(k){pelvis.position.y=k.height;pelvis.rotation.y=k.twist*.30;pelvis.rotation.z=k.twist*.18;spine.rotation.set(k.bend,k.twist*.6,k.twist+k.twitch);neck.rotation.x=-.22-k.pain*.28;neck.scale.y=1+k.stretch*.19;spine.scale.set(1+.09*k.stretch,1+.12*k.stretch,1-.06*k.stretch);head.rotation.set(k.headX,k.twitch,k.headZ+k.twitch);jaw.rotation.x=.03+k.voice*1.26;throat.visible=jaw.rotation.x>.29;for(const {a,elbow,hand,side,fingers} of arms){a.rotation.set(k.armX+k.twitch*side,0,side*k.armZ);elbow.rotation.x=k.elbowX;hand.rotation.x=k.pain*.45;for(const {digit,tip,i} of fingers){const curl=k.pain*(.72+.20*Math.sin(k.time*11+i*1.4))+k.twitch;digit.rotation.set(curl,0,(i-1.5)*(.04+.09*k.spread));tip.rotation.x=curl*.85;}}for(const {wing,tip,side} of wings){wing.rotation.set(-.12,side*(-.42+k.spread*.3),side*(-1.48+k.spread*1.70));tip.rotation.set(.12,side*(-.25+k.spread*.22),side*(-.40+k.spread*.40));}for(const {l,knee,side} of legs){l.rotation.x=-.38*k.pain+side*k.twist*.30;knee.rotation.x=.72*k.pain;l.rotation.z=side*.12*k.pain;}cloth(k.time,k.pain,k.lagBend,k.lagTwist,k.spread*k.pain);}
 return {root,head,animate(...args){animate(...args);updateSeams();},pose(k){pose(k);updateSeams();},attack(sec){attack(sec);updateSeams();}};
}
function birdModel(p){
 const m=atlas({...defaults,name:'Matinta ave',skin:0x6f6955,cloth:0x222723,hair:0x292b24,pants:0x252722,feather:0x544b39,shawl:0x34382c,monster:true});
 const root=joint(p),body=joint(root,0,.52,0),neck=joint(body,0,.10,.17),head=joint(neck,0,.25,.12);
 // Flight feathers must lie in the XZ plane, not in the vertical plane used for garments.
 function flight(g,base,tip,width,tile=9,bend=.025){const [x,y,z]=base,[tx,ty,tz]=tip,dx=tx-x,dz=tz-z,L=Math.hypot(dx,dz)||1,px=-dz/L,pz=dx/L;const rows=[0,.23,.55,.83,1].map((t,i)=>{const w=width*[.25,.92,1,.70,0][i],a=x+(tx-x)*t,b=y+(ty-y)*t,c=z+(tz-z)*t;return [[a+px*w,b,c+pz*w],[a,b+bend*Math.sin(Math.PI*t),c],[a-px*w,b,c-pz*w]];});for(let i=0;i<4;i++){const a=rows[i],b=rows[i+1],u=1-i/4,v=1-(i+1)/4;if(i===3){g.tri(a[0],a[1],b[1],tile,[[0,u],[.5,u],[.5,v]]);g.tri(a[1],a[2],b[1],tile,[[.5,u],[1,u],[.5,v]]);}else{g.quad(a[0],a[1],b[1],b[0],tile,[[0,u],[.5,u],[.5,v],[0,v]]);g.quad(a[1],a[2],b[2],b[1],tile,[[.5,u],[1,u],[1,v],[.5,v]]);}}}
 build(body,m,g=>{g.rings([[-.20,.10,.21,0,-.09],[-.10,.19,.29,0,-.025],[.04,.195,.31,0,-.018],[.17,.137,.22,0,.035],[.24,.08,.12,0,.13]],12,9);
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){let a=-1.42+i*.40,x=Math.sin(a)*(.15-j*.018),z=Math.cos(a)*.23+.02;g.plume([x,.16-j*.09,z],[x*1.08,-.09-j*.09,z+.02],.053,9,.014);}
 });
 const tail=joint(body,0,-.07,-.21);build(tail,m,g=>{for(let i=0;i<9;i++){let x=(i-4)*.035;flight(g,[x,0,0],[x*2.3,-.10,-.65+Math.abs(i-4)*.045],.052,9,.018);}});
 build(neck,m,g=>{g.rings([[-.04,.12,.12],[.09,.087,.093,0,.025],[.23,.070,.077,0,.12],[.28,.076,.08,0,.12]],10,9);
 for(let i=0;i<10;i++){let a=i*TAU/10,x=Math.sin(a)*.11,z=Math.cos(a)*.10;g.plume([x,.20,z+.05],[x*1.35,-.09,z*1.3],.052,9,.018);}});
 build(head,m,g=>{g.rings([[-.105,.07,.09,0,.018],[-.035,.12,.134],[.04,.128,.136],[.108,.115,.111,0,-.02],[.16,.063,.066,0,-.03]],12,9);
 // Hooked raptor beak, dark seam and nostrils.
 g.wedge([-.06,.035,.103],[.06,.035,.103],[0,.006,.27],[-.043,-.048,.125],[.043,-.048,.125],[0,-.102,.24],14);
 g.wedge([-.024,.012,.23],[.024,.012,.23],[0,-.125,.284],[-.020,-.04,.23],[.020,-.04,.23],[0,-.127,.263],14);
 for(const side of [-1,1]){let x=side*.089;g.quad([x-.031,.058,.111],[x+.031,.058,.111],[x+.024,.006,.139],[x-.024,.006,.139],6);
 g.quad([x-.014,.039,.142],[x+.014,.039,.142],[x+.011,.017,.142],[x-.011,.017,.142],13);
 g.quad([x-.004,.039,.144],[x+.003,.039,.144],[x+.003,.017,.144],[x-.004,.017,.144],6);
 g.wedge([x-.033,.061,.118],[x+.034,.056,.118],[x,.083,.087],[x-.033,.05,.139],[x+.034,.049,.139],[x,.075,.105],9);
 g.plume([side*.10,.10,.025],[side*.17,-.095,-.15],.068,9,.02);}
 for(let i=0;i<7;i++){let x=(i-3)*.027;flight(g,[x,.128,-.03],[x*1.6,.16,-.23],.029,9,.015);}
 });
 const beak=joint(head,0,-.048,.084);build(beak,m,g=>g.wedge([-.043,0,.025],[.043,0,.025],[0,-.02,.176],[-.034,-.027,.025],[.034,-.027,.025],[0,-.047,.145],14));
 const wings=[],feet=[],folds=[];
 for(const side of [-1,1]){
 const shoulder=joint(body,side*.16,.075,.035),elbow=joint(shoulder,side*.48,0,-.09),wrist=joint(elbow,side*.43,0,-.07);
 build(shoulder,m,g=>{g.rings([[-.07,.115,.10,side*.10,0],[.04,.155,.17,side*.12,0]],8,9);g.quad([0,.045,.13],[side*.48,.03,.035],[side*.48,-.025,-.24],[0,-.04,-.20],9);
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){let x=side*(.02+i*.066);flight(g,[x,.02-j*.026,.09-j*.12],[x+side*.11,-.02-j*.035,-.22-j*.17],.060,j===0?11:9,.021);}});
 build(elbow,m,g=>{g.quad([0,.025,.13],[side*.43,.02,.07],[side*.43,-.025,-.20],[0,-.035,-.24],9);
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){let x=side*i*.062;flight(g,[x,.018-j*.025,.055-j*.10],[x+side*.15,-.04,-.32-j*.13],.055,(i+j)%3===0?15:9,.019);}});
 build(wrist,m,g=>{for(let i=0;i<10;i++){let x=side*i*.025;flight(g,[x,.007,-i*.015],[side*(.66-i*.025),-.03,-.08-i*.062],.050,i%3===0?11:15,.023);}});
 wings.push({shoulder,elbow,wrist,side});
 const folded=joint(body,side*.15,.035,-.025);build(folded,m,g=>{g.rings([[-.12,.057,.20,0,-.10],[.01,.104,.29,0,-.07],[.09,.075,.22,0,-.03]],8,9);for(let row=0;row<3;row++)for(let j=0;j<6;j++){const x=side*(.015+row*.024),y=.07-j*.027,z=.14-j*.045;flight(g,[x,y,z],[x+side*.05,y-.07,-.40-j*.043],.047,9,.020);}});folds.push(folded);
 // Legs follow body attitude during flight, with separate toes and backward talon.
 const leg=joint(body,side*.104,-.12,-.035),ankle=joint(leg,0,-.19,-.055);humanPart(leg,m,.19,.061,.034,9);humanPart(ankle,m,.18,.032,.024,5);
 build(ankle,m,g=>{g.rings([[-.19,.048,.054,0,.025],[-.15,.033,.035]],8,5);for(let i=0;i<3;i++){const x=(i-1)*.036;g.wedge([x-.012,-.17,.01],[x+.012,-.17,.01],[x*1.5,-.18,.12],[x-.012,-.19,.01],[x+.012,-.19,.01],[x*1.5,-.20,.12],5);g.wedge([x*1.5-.012,-.18,.108],[x*1.5+.012,-.18,.108],[x*1.5,-.24,.16],[x*1.5-.009,-.20,.108],[x*1.5+.009,-.20,.108],[x*1.5,-.238,.149],14);}g.wedge([-.015,-.18,-.025],[.015,-.18,-.025],[0,-.23,-.11],[-.01,-.20,-.025],[.01,-.20,-.025],[0,-.23,-.10],14);});feet.push({leg,ankle,side});
 }
 return {root,animate(t,mode){const q=t,f=mode==='fly',walk=mode==='walk',threat=mode==='threat',beat=q*6.8,glide=f?Math.max(0,Math.sin(q*.68)):0,flap=Math.sin(beat)*(1-.83*glide),snap=Math.pow(Math.max(0,Math.sin(q*1.12)),22);
 body.position.y=.52+(f?.18+Math.sin(beat)*.025*(1-glide):walk?-.018+Math.abs(Math.sin(q*9))*.025:Math.sin(q*1.2)*.007);body.rotation.set(f?.76:threat?.05:.19,0,f?Math.sin(q*.72)*.10:0);neck.rotation.x=f?-.47:threat?-.31:-.15;head.rotation.set(f?-.29:walk?-.12+.09*Math.sin(q*9):-.12,Math.sin(q*.68)*.10+snap*.55,snap*.22);beak.rotation.x=threat?.55+.12*Math.sin(q*6):.015+snap*.21;tail.rotation.x=f?.13:.35;tail.rotation.y=f?Math.sin(q*.7)*.12:0;
 for(const folded of folds)folded.visible=!f&&!threat;for(const {shoulder,elbow,wrist,side} of wings){shoulder.visible=f||threat;shoulder.rotation.set(f?-.08:0,side*(f?.05:threat?-.12:.84),side*(f?flap*.81:threat?.12:-.91));elbow.rotation.set(0,side*(f?-.10:threat?-.05:1.45),side*(f?Math.sin(beat-.46)*.35:threat?-.05:-.20));wrist.rotation.set(0,side*(f?.08:threat?0:.43),side*(f?Math.sin(beat-.86)*.20:0));}for(const {leg,ankle,side} of feet){const step=Math.sin(q*9+side*Math.PI/2);leg.rotation.x=f?1.12:walk?step*.48:0;ankle.rotation.x=f?-.63:walk?Math.max(0,-step)*.65:0;}}};
}
export function matinta(){
 const root=new T.Group(),human=person({name:'Matinta',skin:0xa58a74,cloth:0x765b4b,pants:0x75604b,hair:0xa6a094,shawl:0x843c36,old:true,gender:'f',hairStyle:'long'});
 root.add(human.root);const monster=monsterModel(root),bird=birdModel(root);let form='human';
 // Visible feather growth on the human silhouette before the form switch.
 const growth=joint(human.torso,0,.38,-.13),growthM=atlas({...defaults,name:'Matinta feathers',feather:0x525b41});
 const sprouts=[];
 for(const side of [-1,1]){const arm=joint(growth,side*.18,.02,0);build(arm,growthM,b=>{for(let i=0;i<7;i++){let x=side*(.035+i*.048);b.plume([x,.05-i*.013,0],[x+side*(.11+i*.027),-.24-i*.032,-.06],.044,9,.025);}});sprouts.push({arm,side});}
 growth.visible=false;
 // A brief moving mantle masks the handoff between the two meshes. It is geometry,
 // not a fullscreen flash; the player keeps control of the camcorder.
 const shroud=joint(root),shroudM=atlas({...defaults,name:'Matinta mantle',feather:0x414a32});
 const curtains=[];
 for(const side of [-1,1]){const fan=joint(shroud,side*.12,0,0);build(fan,shroudM,b=>{for(let i=0;i<9;i++){const x=side*(.03+i*.055);b.plume([x,.32-i*.02,.045],[x+side*(.08+i*.022),-.48-i*.035,.12],.083,9,.025);}});curtains.push({fan,side});}shroud.visible=false;
 // Vertex deformation of the human face; no extra draw calls during the sequence.
 const openMouth=build(human.head,atlas({...defaults,name:'Matinta pain',skin:0xa58a74}),b=>{b.quad([-.044,-.078,.132],[.044,-.078,.132],[.032,-.177,.135],[-.032,-.177,.135],6);b.quad([-.036,-.080,.134],[.036,-.080,.134],[.029,-.094,.135],[-.029,-.094,.135],7);});openMouth.visible=false;
 const humanSkirt=flexParts(human.hips,[2],'skirt'),humanMantle=flexParts(human.torso,[8],'mantle');
 const faceParts=[];for(const mesh of human.head.children){if(!mesh.geometry||mesh===openMouth)continue;const attr=mesh.geometry.attributes.position;faceParts.push({mesh,attr,rest:attr.array.slice(),uv:mesh.geometry.attributes.uv});}
 function deformFace(amount,time=0,force=0,turn=0){for(const {mesh,attr,rest,uv} of faceParts){for(let i=0;i<rest.length;i+=3){const x=rest[i],y=rest[i+1],z=rest[i+2],tile=Math.floor(uv.getX(i/3)*4)+4*Math.floor((1-uv.getY(i/3))*4);if(tile===3){const w=clamp((.10-y)/.38,0,1)**2;attr.array[i]=x+w*(Math.sin(time*7+x*21)*.032*force+turn*.06);attr.array[i+1]=y+w*force*.02;attr.array[i+2]=z+w*Math.cos(time*6+x*15)*force*.045;continue;}const front=clamp((z-.045)/.11,0,1),nose=Math.exp(-x*x/.003)*Math.exp(-Math.pow((y+.035)/.07,2));attr.array[i]=x*(1-amount*.14);attr.array[i+1]=y-amount*(Math.max(0,-y)*.18+nose*.035*front);attr.array[i+2]=z+amount*(nose*.095*front+Math.max(0,-y)*.07*front);}attr.needsUpdate=true;mesh.geometry.computeVertexNormals();mesh.geometry.computeBoundingSphere();}}
 function setForm(f){if(form!==f){if(form==='transform'){deformFace(0);humanSkirt(0);humanMantle(0);human.hips.rotation.y=0;human.torso.scale.setScalar(1);human.head.position.y=.72;}form=f;}growth.visible=false;shroud.visible=false;openMouth.visible=false;human.root.visible=f==='human'||f==='transform';monster.root.visible=f==='hybrid';bird.root.visible=f==='bird';human.root.scale.setScalar(1);monster.root.scale.setScalar(1);human.root.position.set(0,0,0);monster.root.position.set(0,0,0);human.root.rotation.set(0,0,0);monster.root.rotation.set(0,0,0);}
 function animate(t,mode='idle',progress=0,vocal=null,distance=null){
 if(form==='human'){human.animate(t,mode==='walk'?1:0,distance);human.hips.rotation.z=0;human.hips.rotation.y=0;human.torso.scale.setScalar(1);humanSkirt(t,.04);humanMantle(t,.04);const q=Math.floor(t*12)/12;human.head.rotation.z=-.028+Math.sin(q*.6)*.014;human.head.rotation.y=.02+Math.sin(q*.85)*.035;return;}
 if(form==='bird'){bird.animate(t,mode);return;}
 if(form==='hybrid'){if(mode==='grab')monster.attack(t);else monster.animate(t,mode,0,distance);return;}
 const p=clamp(progress,0,1),q=Math.floor(t*18)/18;
 // Pose curves follow a deliberate ten-second arc: pain, collapse, wrench, emergence, scream.
 const poses=[
 [0,.94,.15,0,-.06,0,.10,-.10,-.20,0],
 [.08,.94,.23,.035,-.15,.02,.12,-.25,-.55,.12],
 [.14,.89,.32,-.12,-.40,-.17,.23,-.95,-1.48,.76],
 [.22,.66,.95,.13,.31,.18,.43,-1.16,-1.31,1],
 [.29,.57,1.18,-.19,.49,-.34,.38,-.68,-.91,.84],
 [.36,.58,1.12,-.10,.38,-.18,.26,-.49,-.69,.36],
 [.42,.72,.45,.23,-.48,.31,.61,-1.02,-1.19,.95],
 [.48,.90,-.38,-.19,-.81,-.26,.92,-.79,-.47,1],
 [.53,.86,.63,.25,.28,.24,.71,-.53,-.81,.87],
 [.59,1.05,-.48,-.24,-.75,-.18,1.35,-.93,-.29,1],
 [.68,1.10,-.19,.08,-.56,-.12,1.43,-.84,-.25,1],
 [.76,.91,.65,-.16,.22,-.21,.82,-.45,-.54,.82],
 [.84,1.03,-.15,-.08,-.48,-.16,.83,-.62,-.30,.80],
 [.92,1.03,.20,.045,-.33,-.18,.64,-.48,-.26,.55],
 [1,1.04,.57,.04,-.13,-.17,.25,-.34,-.27,0]];
 let idx=0;while(idx<poses.length-2&&p>=poses[idx+1][0])idx++;
 const A=poses[idx],B=poses[idx+1],u=clamp((p-A[0])/(B[0]-A[0]),0,1),v=u*u*(3-2*u),k=A.map((x,i)=>x+(B[i]-x)*v);
 const [,height,bend,twist,headX,headZ,armZ,armX,elbowX,pain]=k;const voice=vocal===null?pain*.85:Math.max(pain*.12,Math.min(1,vocal*1.45));const lagBend=(B[2]-A[2])*Math.sin(Math.PI*u)*1.4,lagTwist=(B[3]-A[3])*Math.sin(Math.PI*u)*1.8;
 const pulse=Math.pow(Math.max(0,Math.sin(p*48)),6),twitch=(Math.sin(q*19)+.25*Math.sin(q*31))*pain*.075,split=.50;
 human.root.visible=p<split;monster.root.visible=p>=split;growth.visible=p>.29&&p<split;shroud.visible=p>.46&&p<.54;
 if(shroud.visible){const k=clamp((p-.46)/.04,0,1),open=clamp((p-.50)/.04,0,1);shroud.position.set(0,height+.46,.12);shroud.rotation.set(bend*.35,twist*.5,twitch);for(const {fan,side} of curtains){fan.scale.set(.18+.82*k,.25+.75*k,.6+.4*k);fan.rotation.set(.05,side*(.55+open*1.1),side*(.30-open*1.5));}}
 if(p<split){
 human.animate(t);human.hips.position.y=height-pulse*pain*.045;human.hips.rotation.z=twist*.16;human.hips.rotation.y=twist*.28;human.torso.scale.set(1+.12*pain,1+.15*clamp((p-.25)/.24,0,1),1-.10*pain);humanSkirt(q,pain,lagBend,lagTwist,.35*pain);humanMantle(q,pain,lagBend,lagTwist,.55*pain);human.torso.rotation.set(bend+pulse*pain*.11,twist*.64,twist+twitch);
 human.head.rotation.set(headX,twitch,headZ+twitch);human.root.scale.set(1+p*.12,1+p*.22,1);const stagger=Math.sin(Math.PI*clamp(p/.50,0,1));human.root.position.set(.115*stagger*Math.sin(p*15),0,-.09*stagger);human.root.rotation.y=.19*stagger*Math.sin(p*12);
 human.jaw.visible=p>.10;const cry=vocal===null?pain*(.65+.35*Math.abs(Math.sin(q*8.2))):Math.max(pain*.14,Math.min(1,vocal*1.45));human.jaw.rotation.x=.08+cry*1.13;openMouth.visible=p>.085&&cry>.16;openMouth.scale.set(1,.48+cry*.58,1);openMouth.position.set(0,-.075*(1-openMouth.scale.y),.035*clamp((p-.18)/.31,0,1));deformFace(clamp((p-.15)/.34,0,1),q,pain,lagTwist);
 const emergence=clamp((p-.29)/.20,0,1);for(const {arm,side} of sprouts){arm.scale.set(.15+.85*emergence,.12+.88*emergence,.35+.65*emergence);arm.rotation.set(.16+twitch,side*(-.75+emergence*.38),side*(-.65+emergence*.9));}
 for(const {a,elbow,hand,s} of human.arms){const clutch=p>.08&&p<.43?Math.sin((p-.08)/.35*Math.PI):0;a.rotation.set(armX+twitch*s-(s===-1?clutch*.45:0),s*clutch*.72,s*(armZ-clutch*.38));elbow.rotation.x=elbowX-clutch*.40;hand.rotation.x=twitch*3+clutch*.35;hand.rotation.z=s*(.23*pain+.18*Math.sin(p*38)*pain);a.scale.y=1+p*.65;elbow.scale.y=1+p*.29;hand.scale.y=1+p*.83;}
 for(const {l,knee,s} of human.legs){const buckle=Math.sin(Math.PI*clamp((p-.09)/.34,0,1));l.rotation.x=-.66*buckle+(s===-1?.18:-.12)*pain;l.rotation.z=s*.15*buckle;knee.rotation.x=1.14*buckle+(s===-1?.16:0)*pain;}
 human.head.position.y=.72+.055*clamp((p-.28)/.20,0,1);
 }else{
 const emerge=(p-split)/(1-split),grow=1-Math.pow(1-emerge,3);
 monster.root.scale.set(.91+.09*grow,.91+.09*grow,.91+.09*grow);const recoil=Math.sin(Math.PI*clamp(emerge/.72,0,1));monster.root.position.set(-.10*recoil,0,-.13*recoil);monster.root.rotation.y=-.17*recoil;
 monster.animate(t,'transform',clamp(.18+emerge*.82,0,1));
 monster.pose?.({height:height-pulse*pain*.065,bend:bend+pulse*pain*.14,twist,headX:headX-pulse*pain*.13,headZ,armZ,armX,elbowX,pain,voice,time:q,lagBend,lagTwist,stretch:clamp((p-.50)/.16,0,1)*(1-clamp((p-.78)/.22,0,1)),twitch,spread:.28+.72*Math.sin(Math.PI*clamp((p-.50)/.42,0,1))});
 }
 }
 setForm('human');return {root,setForm,animate,hybridHead:monster.head};
}
