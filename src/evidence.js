import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {matinta} from './characters.js?v=130';
import {ps1Scene} from './ps1.js?v=130';
// In-world recording: a separate real-time 3D scene, not a still picture.
export function createEvidenceClip(){
 const scene=new T.Scene();scene.background=new T.Color(0x090e0b);scene.fog=new T.FogExp2(0x090e0b,.085);
 const camera=new T.PerspectiveCamera(63,874/386,.05,45);
 const target=new T.WebGLRenderTarget(384,170,{depthBuffer:true,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true});
 const dirt=mat(0x625242),wood=mat(0x846d50),dark=mat(0x302e26),leaf=mat(0x354331),roof=mat(0x45463f);
 function paint(base,grain){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,64,64);let n=38;for(let j=0;j<500;j++){n=(n*1664525+1013904223)>>>0;const px=n%64,py=(n>>>8)%64;x.fillStyle=j%2?'#16191436':'#d3b58a24';x.fillRect(px,py,grain?13:3,1+j%3);}const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.magFilter=T.NearestFilter;return tx;}
 wood.map=paint('#b19b7a',true);dirt.map=paint('#8a7860',false);
 function box(x,y,z,w,h,d,m=wood){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
 box(0,-.12,0,32,.24,40,dirt);
 box(-3,1.6,-5,4,3.2,4,wood);for(let i=0;i<10;i++)box(-3,.2+i*.30,-2.96,4,.035,.05,dark);
 box(-3,1.5,-2.88,1.05,2.6,.08,dark);box(-4.24,1.94,-2.84,.75,.65,.07,dark);box(-4.24,1.94,-2.79,.055,.65,.04,wood);
 for(const side of [-1,1]){const r=box(-3+side*1.18,3.52,-5,2.58,.13,4.8,roof);r.rotation.z=-side*.29;}
 const lit=new T.MeshBasicMaterial({color:0x8d7248});box(-4.24,1.94,-2.81,.66,.56,.02,lit);box(-4.24,1.94,-2.77,.055,.65,.04,wood);
 for(let j=0;j<5;j++)box(-3.9+j*.44,.60,-1.53,.08,1.2,.08,dark);box(-3.0,1.13,-1.53,2.0,.09,.09,wood);
 box(-.9,.51,-4.9,.9,.10,.55,wood);for(const x of [-1.2,-.6])box(x,.25,-4.9,.10,.5,.10,dark);
 box(-.88,.63,-4.9,.12,.15,.13,mat(0xb5a68b));
 for(let j=0;j<8;j++)box(-4.7+j*.46,.18,-2.1,.42,.11,1.4,wood);
 let seed=21;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<31;i++){const x=-13+random()*26,z=-19+random()*13,h=4+random()*5;const tr=new T.Mesh(new T.CylinderGeometry(.09,.25,h,7),wood);tr.position.set(x,h/2,z);scene.add(tr);const c=new T.Mesh(new T.IcosahedronGeometry(1,0),leaf);c.scale.set(2.0,h*.38,1.9);c.position.set(x,h,z);scene.add(c);}
 for(let i=0;i<11;i++){const x=-5+i*.85;box(x,.62,-7,.10,1.25,.11,dark);if(i<10)box(x+.42,.83,-7,.84,.10,.10,wood);}
 const futureCamera=new T.Group();scene.add(futureCamera);futureCamera.position.set(-.88,.64,-4.9);box(0,0,0,.01,.01,.01,dark).visible=false;const camBody=new T.Mesh(new T.BoxGeometry(.32,.18,.19),dark);futureCamera.add(camBody);const stripe=new T.Mesh(new T.BoxGeometry(.16,.04,.195),mat(0xd8d3b9));stripe.position.y=-.04;futureCamera.add(stripe);const lens=new T.Mesh(new T.CylinderGeometry(.055,.055,.07,8),dark);lens.rotation.x=Math.PI/2;lens.position.z=.12;futureCamera.add(lens);futureCamera.visible=false;
 const figure=matinta();scene.add(figure.root);figure.root.position.set(1.6,0,-7.8);figure.root.rotation.y=Math.PI*.12;
 scene.add(new T.HemisphereLight(0x637e72,0x141b13,.55));const lamp=new T.SpotLight(0xc3c7a7,40,20,Math.PI/6,.65,1.6);camera.add(lamp,lamp.target);lamp.target.position.set(0,0,-1);scene.add(camera);
 const windowLight=new T.PointLight(0xbd9868,.8,5,2);windowLight.position.set(-4,1.8,-2.7);scene.add(windowLight);
 ps1Scene(scene);let last=-1;
 function render(renderer,time){const frame=Math.floor(time*16);if(frame===last)return;last=frame;const q=frame/16;const look=new T.Vector3(0.4,1.25,-7);
 const turn=Math.max(0,Math.min(1,(q-2.2)/1.1));look.x=-2.8+turn*4.4;
 const panic=Math.max(0,Math.min(1,(q-10.8)/1.1));const recoil=Math.max(0,Math.min(1,(q-12.0)/.8));camera.position.set(.12+Math.sin(q*4)*.025+panic*.18,1.56+Math.sin(q*7)*.018-recoil*.32,2.8+panic*.85);
 camera.lookAt(look);camera.rotateZ(Math.sin(q*3.1)*.016+panic*.09*Math.sin(q*13));
 figure.root.visible=(q>=4.1&&q<6.6)||(q>=10.65&&q<11.12);futureCamera.visible=q>=7.0&&q<10.2;if(futureCamera.visible){look.set(-.88,.68,-4.9);camera.lookAt(look);}
 figure.root.position.set(1.6-.20*Math.max(0,q-9),0,-7.8+Math.max(0,q-10)*.62);
 if(q<9){figure.setForm('human');figure.root.position.x=1.6-.35*Math.max(0,q-4.1);figure.animate(q,'idle');}else{figure.setForm('bird');figure.root.position.set(-4.15,1.2,-2.77);figure.animate(q,'idle');}windowLight.intensity=q>8.7&&q<10.2?.08:.8;
 lamp.intensity=q<13.1?42*(1-.32*panic)*(q>10.8?.82+.18*Math.sin(q*17):1):0;const old=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(old);}
 return {texture:target.texture,render};
}
