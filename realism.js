import * as THREE from 'three';

const loader=new THREE.TextureLoader();
function load(file,apply){
 loader.load('assets/textures/'+file,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;apply(t)},undefined,()=>console.warn('Texture missing, keeping fallback:',file));
}
const swap=material=>t=>{material.map=t;material.needsUpdate=true};

// Soft rim of atmosphere, brightest on the day side
function atmosphere(radius,color,strength){
 return new THREE.Mesh(new THREE.SphereGeometry(radius,48,32),new THREE.ShaderMaterial({
  uniforms:{color:{value:new THREE.Color(color)},k:{value:strength}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`varying vec3 n,v,w,wn;void main(){vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;wn=normalize(mat3(modelMatrix)*normal);
   vec4 e=viewMatrix*m;v=-e.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform vec3 color;uniform float k;varying vec3 n,v,w,wn;void main(){
   float rim=pow(1.-abs(dot(normalize(n),normalize(v))),3.);float day=smoothstep(-.25,.5,dot(wn,normalize(-w)));
   gl_FragColor=vec4(color,rim*day*k);}`}));
}

export function enhance(scene,planets,moons,sunUniforms){
 const air={Venus:['#ffd58a',.9],Earth:['#5aa8ff',1.3],Mars:['#ff8a5c',.6],Jupiter:['#e8c9a0',.5],Saturn:['#f1dca8',.5],Uranus:['#b5f3ff',.8],Neptune:['#5f8cff',1]};
 for(const p of planets){
  const m=p.mesh.material;
  load(p.name.toLowerCase()+'.jpg',t=>{swap(m)(t);
   if(p.name==='Mercury'||p.name==='Mars'){m.bumpMap=t;m.bumpScale=1.5}});
  if(air[p.name])p.holder.add(atmosphere(p.size*1.06,...air[p.name]));
  if(p.name==='Earth'){
   // City lights, shown only where the Sun is not shining
   load('earth_night.jpg',t=>{m.emissiveMap=t;m.emissive.set('#ffffff');
    m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',
     `#include <emissivemap_fragment>
      vec3 toSun=normalize((viewMatrix*vec4(0.,0.,0.,1.)).xyz+vViewPosition);
      totalEmissiveRadiance*=1.-smoothstep(-.1,.2,dot(normal,toSun));`)};
    m.needsUpdate=true});
   load('earth_clouds.jpg',t=>{const c=p.clouds.material;c.map=null;c.alphaMap=t;t.colorSpace=THREE.NoColorSpace;c.needsUpdate=true});
  }
  if(p.name==='Saturn')load('saturn_rings.png',t=>{
   const ring=p.mesh.children[0],g=ring.geometry,pos=g.attributes.position,uv=g.attributes.uv,inner=p.size*1.3,outer=p.size*2.3;
   for(let i=0;i<pos.count;i++)uv.setXY(i,(Math.hypot(pos.getX(i),pos.getY(i))-inner)/(outer-inner),.5);
   uv.needsUpdate=true;swap(ring.material)(t);ring.material.emissive.set('#000000');
  });
 }
 const moon=moons.find(m=>m.name==='Moon');load('moon.jpg',t=>{const m=moon.mesh.material;swap(m)(t);m.bumpMap=t;m.bumpScale=1.5});
 load('sun.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;sunUniforms.map.value=t;sunUniforms.ready.value=1});
}
