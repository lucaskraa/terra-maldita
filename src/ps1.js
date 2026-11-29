import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const styled=Symbol.for("terra-maldita.ps1-styled");
export function ps1Scene(scene){
 scene.traverse(o=>{if(!o.isMesh&&!o.isInstancedMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){
 if(!m||m[styled]||m.userData.keepReadable||(!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial))continue;
 m[styled]=true;if(m.map){m.map.magFilter=T.NearestFilter;m.map.minFilter=T.NearestMipmapNearestFilter;m.map.needsUpdate=true;}
 if(m.isMeshStandardMaterial){m.flatShading=true;m.roughness=Math.max(.8,m.roughness);}
 const prior=m.onBeforeCompile;
 m.onBeforeCompile=function(shader,renderer){prior.call(this,shader,renderer);
 shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 if(gl_Position.w>0.12){vec2 grid=vec2(320.0,224.0);vec2 ndc=gl_Position.xy/gl_Position.w;vec2 snapped=floor(ndc*grid+0.5)/grid;gl_Position.xy=mix(ndc,snapped,0.62)*gl_Position.w;}`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
 vec2 terraPx=mod(floor(gl_FragCoord.xy),4.0);
 float terraDither=mod(terraPx.x*2.0+terraPx.y*3.0+mod(terraPx.x+terraPx.y,2.0)*5.0,16.0)/16.0-0.5;
 gl_FragColor.rgb=floor(clamp(gl_FragColor.rgb+terraDither/63.0,0.0,1.0)*63.0+0.5)/63.0;`);
 };m.customProgramCacheKey=()=> 'terra-ps1-125';m.needsUpdate=true;
 }});
}