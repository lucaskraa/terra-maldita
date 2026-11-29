import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
// Original PS1-inspired pipeline: vertex-lit surfaces, point textures, affine UVs and 5-bit output.
// Weak material cache shared across differently versioned imports.
const slot=Symbol.for('terra-maldita.retro.material.v129');
const patched=Symbol.for('terra-maldita.retro.shader.v129');
function convert(source){
 if(source.userData.keepReadable)return source;
 if(source[slot])return source[slot];
 let m=source;
 if(source.isMeshStandardMaterial){
  m=new T.MeshLambertMaterial({color:source.color,map:source.map,side:source.side,transparent:source.transparent,opacity:source.opacity,alphaTest:source.alphaTest,depthWrite:source.depthWrite,depthTest:source.depthTest,vertexColors:source.vertexColors,emissive:source.emissive,emissiveIntensity:source.emissiveIntensity,flatShading:false,fog:source.fog});
  m.name=source.name;m.userData={...source.userData};
 }
 source[slot]=m;
 if(m[patched]||(!m.isMeshLambertMaterial&&!m.isMeshBasicMaterial))return m;
 m[patched]=true;m[slot]=m;
 if(m.map){m.map.magFilter=T.NearestFilter;m.map.minFilter=T.NearestFilter;m.map.generateMipmaps=false;m.map.needsUpdate=true;}
 m.onBeforeCompile=function(shader){
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
  #ifdef USE_MAP
   varying vec3 retroAffine;
  #endif`);
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  #ifdef USE_MAP
   retroAffine=vec3(vMapUv*gl_Position.w,gl_Position.w);
  #endif
  if(gl_Position.w>0.18){vec2 grid=vec2(192.0,144.0);vec2 ndc=gl_Position.xy/gl_Position.w;vec2 snapped=floor(ndc*grid+0.5)/grid;gl_Position.xy=mix(ndc,snapped,0.68)*gl_Position.w;}`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
  #ifdef USE_MAP
   varying vec3 retroAffine;
  #endif`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',T.ShaderChunk.map_fragment.replace(/\bvMapUv\b/g,'mix(vMapUv, retroAffine.xy / max(0.0001, retroAffine.z), 0.82)'));
  shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
  vec2 pRetro=mod(floor(gl_FragCoord.xy),4.0);
  float dRetro=mod(pRetro.x*2.0+pRetro.y*3.0+mod(pRetro.x+pRetro.y,2.0)*5.0,16.0)/16.0-0.5;
  gl_FragColor.rgb=floor(clamp(gl_FragColor.rgb+dRetro/31.0,0.0,1.0)*31.0+0.5)/31.0;`);
 };
 m.customProgramCacheKey=()=> 'retro-v129-'+m.type;m.needsUpdate=true;return m;
}
export function ps1Scene(scene){scene.traverse(o=>{if(!o.isMesh&&!o.isInstancedMesh)return;o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);});}
