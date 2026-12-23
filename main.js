import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {createPlanets} from './planets.js';
import {animate,place,sim} from './animations.js';
import {createControls} from './controls.js';
import {createUI} from './ui.js';
import {createMoons,updateMoons} from './moons.js';
import {createGalaxy} from './galaxy.js';
import {enhance} from './realism.js';
import {createStars} from './stars.js';

const canvas=document.getElementById('scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
const scene=new THREE.Scene();scene.background=new THREE.Color('#03040a');
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,2000);

const sunLight=new THREE.PointLight('#fff0d0',2.8,0,0);
const fill=new THREE.DirectionalLight('#8090ff',.25);fill.position.set(30,40,60);
scene.add(sunLight,fill,new THREE.AmbientLight('#ffffff',.12));

function glow(stops){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);
 stops.forEach(([o,col])=>r.addColorStop(o,col));g.fillStyle=r;g.fillRect(0,0,256,256);
 return new THREE.CanvasTexture(c);
}
function sprite(map,size,opacity=1){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map,opacity,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
 s.scale.setScalar(size);return s;
}

// Sun with a moving noise surface
const uniforms={time:{value:0},map:{value:null},ready:{value:0}};
const sun=new THREE.Mesh(new THREE.SphereGeometry(7,64,48),new THREE.ShaderMaterial({uniforms,
 vertexShader:`varying vec3 p;varying vec2 u;varying vec3 q,e;void main(){p=position;u=uv;vec4 m=modelViewMatrix*vec4(position,1.);e=-m.xyz;q=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float time,ready;uniform sampler2D map;varying vec3 p,q,e;varying vec2 u;
 float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
 float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 void main(){float v=n(p*.7+time*.3)*.55+n(p*1.8-time*.5)*.3+n(p*4.+time)*.15;
  vec3 col=mix(vec3(1.,.28,.01),vec3(1.4,.95,.25),smoothstep(.25,.75,v));
  vec2 w=vec2(n(p*.9+time*.25),n(p*.9-time*.2))*.025;
  if(ready>.5)col=texture2D(map,u+w+vec2(time*.004,0.)).rgb*(.85+v*.9);
  float limb=clamp(dot(normalize(q),normalize(e)),0.,1.);
  gl_FragColor=vec4(col*(.55+.6*pow(limb,.45)),1.);}`}));
scene.add(sun);
const corona=sprite(glow([[0,'rgba(255,190,80,.9)'],[.45,'rgba(255,130,20,.35)'],[1,'rgba(255,90,0,0)']]),30);scene.add(corona);
const flareMap=glow([[0,'rgba(255,150,40,.8)'],[1,'rgba(255,80,0,0)']]);
const flares=[0,1,2,3,4].map(i=>{const t=new THREE.Mesh(new THREE.TorusGeometry(1.6+i*.3,.12,8,32,Math.PI),new THREE.MeshBasicMaterial({color:'#ff8a20',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
 const a=i*1.26;t.position.set(Math.cos(a)*6.8,Math.sin(a)*6.8,0);t.rotation.z=a-Math.PI/2;scene.add(t);return t});

function points(n,size,color,at){
 const a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(at(),i*3);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
 return new THREE.Points(g,new THREE.PointsMaterial({color,size,map:flareMap&&glow([[0,'#fff'],[1,'rgba(255,255,255,0)']]),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
}
const R=Math.random;
const sparks=points(300,.7,'#ffb050',()=>{const v=new THREE.Vector3().randomDirection().multiplyScalar(7.5+R()*4);return v.toArray()});
scene.add(sparks);
const twinkle={value:0};
const nebula=glow([[0,'rgba(255,255,255,.5)'],[1,'rgba(255,255,255,0)']]);
[['#3b2a80',-200,60,-380],['#123a70',260,-40,-350],['#6a3418',-60,-120,-300]].forEach(([c,...p])=>{const s=sprite(nebula,420,.35);s.material.color.set(c);s.position.set(...p);scene.add(s)});
const sky=createStars(scene,twinkle);

const planets=createPlanets(scene);place(planets);
// Orbital dust
scene.add(points(2500,.18,'#8a7a60',()=>{const p=planets[Math.floor(R()*8)],a=R()*7,r=p.orbit+(R()-.5)*2;return[Math.cos(a)*r,(R()-.5),Math.sin(a)*r]}));

// Asteroid belt: one instanced draw call
const belt=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:'#a58a68',roughness:1,flatShading:true}),2500);
const d=new THREE.Object3D();
for(let i=0;i<belt.count;i++){const a=R()*Math.PI*2,r=34+(R()+R()+R()-1.5)*3.2;
 d.position.set(Math.cos(a)*r,(R()-.5)*1.6,Math.sin(a)*r);d.rotation.set(R()*6,R()*6,R()*6);
 d.scale.set(1,.7,.85).multiplyScalar(.07+R()**4*.5);d.updateMatrix();belt.setMatrixAt(i,d.matrix)}
scene.add(belt);

const halo=new THREE.Mesh(new THREE.TorusGeometry(1,.012,8,80),new THREE.MeshBasicMaterial({color:'#8fb4ff'}));
halo.visible=false;scene.add(halo);
let selected=null,inGalaxy=false;
const moons=createMoons(scene,planets),galaxy=createGalaxy();updateMoons(moons,0);
enhance(scene,planets,moons,uniforms);
const controls=createControls(camera,canvas);
const select=createUI(planets,moons,controls,p=>{selected=p;halo.visible=!!p;if(p)halo.scale.setScalar(p.size*(p.name==='Saturn'?2.55:1.45))},on=>{inGalaxy=on;if(on)galaxy.show();renderPass.scene=on?galaxy.scene:scene;bloom.enabled=!on});

const composer=new EffectComposer(renderer);
const renderPass=new RenderPass(scene,camera);composer.addPass(renderPass);
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.7,.5,.82);
composer.addPass(bloom);composer.addPass(new OutputPass());
function resize(){
 const ratio=Math.min(devicePixelRatio,1.5);
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
 composer.setPixelRatio(ratio);composer.setSize(innerWidth,innerHeight);
}
addEventListener('resize',resize);resize();controls.home();

// Click or tap, ignoring drags. A small screen-space margin helps with tiny planets.
let down;
canvas.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
canvas.addEventListener('pointerup',e=>{
 if(inGalaxy||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;
 const ray=new THREE.Raycaster();
 ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera);
 const bodies=[...planets,...moons];
 let hit=bodies.find(p=>p.mesh===ray.intersectObjects(bodies.map(p=>p.mesh),false)[0]?.object);
 hit??=bodies.find(p=>{const v=p.holder.position.clone().project(camera);return v.z<1&&Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY)<14});
 if(hit)select(hit);
});

const clock=new THREE.Clock();
renderer.setAnimationLoop(()=>{
 const dt=Math.min(clock.getDelta(),.05);
 animate(dt,planets,{belt,uniforms,twinkle,corona,flares,sparks});
 updateMoons(moons,sim.playing?dt*sim.speed:0);
 if(inGalaxy&&sim.playing)galaxy.update(dt*sim.speed);
 controls.update(dt);
 if(selected){halo.position.copy(selected.holder.position);halo.quaternion.copy(camera.quaternion)}
 sky.position.copy(camera.position); // stars stay infinitely far away
 composer.render();
});
