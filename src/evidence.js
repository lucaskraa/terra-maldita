import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {matinta} from './characters.js?v=113';
// In-world recording: a separate real-time 3D scene, not a still picture.
export function createEvidenceClip(){
 const scene=new T.Scene();scene.background=new T.Color(0x090e0b);scene.fog=new T.FogExp2(0x090e0b,.085);
 const camera=new T.PerspectiveCamera(63,874/386,.05,45);
 const target=new T.WebGLRenderTarget(438,194,{depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:1,flatShading:true});
 const dirt=mat(0x403a2b),wood=mat(0x58483a),dark=mat(0x272b22),leaf=mat(0x263727),roof=mat(0x3c4038);
 function box(x,y,z,w,h,d,m=wood){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);scene.add(o);return o;}
 box(0,-.12,0,32,.24,40,dirt);
 box(-3,1.6,-5,4,3.2,4,wood);for(let i=0;i<10;i++)box(-3,.2+i*.30,-2.96,4,.035,.05,dark);
 box(-3,1.5,-2.88,1.05,2.6,.08,dark);box(-4.24,1.94,-2.84,.75,.65,.07,dark);box(-4.24,1.94,-2.79,.055,.65,.04,wood);
 const r=box(-3,3.32,-5,4.6,.12,4.7,roof);r.rotation.z=.09;
 for(let j=0;j<8;j++)box(-4.7+j*.46,.18,-2.1,.42,.11,1.4,wood);
 let seed=21;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<31;i++){const x=-13+random()*26,z=-19+random()*13,h=4+random()*5;const tr=new T.Mesh(new T.CylinderGeometry(.09,.25,h,7),wood);tr.position.set(x,h/2,z);scene.add(tr);const c=new T.Mesh(new T.IcosahedronGeometry(1,0),leaf);c.scale.set(2.0,h*.38,1.9);c.position.set(x,h,z);scene.add(c);}
 for(let i=0;i<11;i++){const x=-5+i*.85;box(x,.62,-7,.10,1.25,.11,dark);if(i<10)box(x+.42,.83,-7,.84,.10,.10,wood);}
 const figure=matinta();scene.add(figure.root);figure.root.position.set(1.6,0,-7.8);figure.root.rotation.y=Math.PI*.12;
 scene.add(new T.HemisphereLight(0x637e72,0x141b13,.55));const lamp=new T.SpotLight(0xc3c7a7,40,20,Math.PI/6,.65,1.6);camera.add(lamp,lamp.target);lamp.target.position.set(0,0,-1);scene.add(camera);
 const windowLight=new T.PointLight(0xbd9868,.8,5,2);windowLight.position.set(-4,1.8,-2.7);scene.add(windowLight);
 let last=-1;
 function render(renderer,time){const frame=Math.floor(time*16);if(frame===last)return;last=frame;const q=frame/16;const look=new T.Vector3(0.4,1.25,-7);
 const turn=Math.max(0,Math.min(1,(q-3.2)/1.4));look.x=-2.8+turn*4.4;
 const panic=Math.max(0,Math.min(1,(q-11.3)/1.1));camera.position.set(.12+Math.sin(q*4)*.025+panic*.18,1.56+Math.sin(q*7)*.018,2.8+panic*.65);
 camera.lookAt(look);camera.rotateZ(Math.sin(q*3.1)*.016+panic*.09*Math.sin(q*13));
 figure.root.visible=q>=3.8&&q<13.1;
 figure.root.position.set(1.6-.20*Math.max(0,q-9),0,-7.8+Math.max(0,q-10)*.62);
 if(q<6.3){figure.setForm('human');figure.animate(q,'idle');}else if(q<11.0){figure.setForm('transform');figure.animate(q,'transform',(q-6.3)/4.7,.68);}else{figure.setForm('hybrid');figure.animate(q,'chase');}
 lamp.intensity=q<13.1?32*(1-.32*panic):0;const old=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(old);}
 return {texture:target.texture,render};
}
