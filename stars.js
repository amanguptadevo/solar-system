import * as THREE from 'three';

// Ecliptic longitude/latitude to scene direction (the planets' plane is XZ)
const dir=(lon,lat,r=1)=>{const a=THREE.MathUtils.degToRad(lon),b=THREE.MathUtils.degToRad(lat);
 return new THREE.Vector3(Math.cos(b)*Math.cos(a),Math.sin(b),-Math.cos(b)*Math.sin(a)).multiplyScalar(r)};
// B-V colour index: blue-white through yellow to orange-red
function tint(ci){
 const stops=[[-.3,'#a9c1ff'],[0,'#dbe5ff'],[.4,'#fff8f0'],[.8,'#ffe9c4'],[1.2,'#ffd29a'],[1.8,'#ffb078']];
 const j=Math.max(1,stops.findIndex(s=>s[0]>=ci)),[a,x]=stops[j-1],[b,y]=stops[j];
 return new THREE.Color(x).lerp(new THREE.Color(y),THREE.MathUtils.clamp((ci-a)/(b-a),0,1));
}

export function createStars(scene,time){
 const sky=new THREE.Group();scene.add(sky);
 const material=new THREE.ShaderMaterial({
  uniforms:{t:time,ratio:{value:Math.min(devicePixelRatio,1.5)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
  vertexShader:`attribute vec3 tone;attribute float size,power;uniform float t,ratio;varying vec3 c;varying float s;
   void main(){s=size;c=tone*power*(.92+.08*sin(t*2.+position.x+position.z));
   gl_PointSize=(size>6.?size*4.:size)*ratio;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 c;varying float s;void main(){vec2 p=gl_PointCoord*2.-1.;float d=length(p),a;
   if(s>6.){ // bright star: pinpoint core, soft halo, thin diffraction spikes
    float spike=max(exp(-abs(p.x)*45.)*(1.-abs(p.y)),exp(-abs(p.y)*45.)*(1.-abs(p.x)));
    a=exp(-d*d*120.)+exp(-d*7.)*.3+max(spike,0.)*.55;
   }else a=smoothstep(1.,.1,d);
   gl_FragColor=vec4(c,a);}`});
 function add(list){
  const pos=[],col=[],size=[],power=[];
  for(const [v,c,s,b] of list){pos.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b);size.push(s);power.push(b)}
  const g=new THREE.BufferGeometry();
  [['position',pos,3],['tone',col,3],['size',size,1],['power',power,1]].forEach(([n,a,k])=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,k)));
  const points=new THREE.Points(g,material);points.frustumCulled=false;sky.add(points);
 }
 // Very faint background stars
 add(Array.from({length:5000},()=>[new THREE.Vector3().randomDirection().multiplyScalar(900),tint(Math.random()*1.4-.2),1+Math.random()*.6,.15+Math.random()**3*.4]));
 // Real stars down to magnitude 6.5, so true constellations appear
 fetch('assets/stars.json').then(r=>r.json()).then(rows=>add(rows.map(([lon,lat,mag,ci])=>[
  dir(lon,lat,900),tint(ci??.6),mag<1.6?10-mag*1.5:Math.max(1.4,5-mag*.6),THREE.MathUtils.clamp(1.15-mag*.13,.3,1.2)
 ]))).catch(e=>console.warn('Star catalogue not loaded',e));
 // Milky Way, turned to its true position (galactic centre and north pole in ecliptic degrees)
 new THREE.TextureLoader().load('assets/textures/2k_stars_milky_way.jpg',map=>{
  map.colorSpace=THREE.SRGBColorSpace;
  const way=new THREE.Mesh(new THREE.SphereGeometry(950,64,32),new THREE.MeshBasicMaterial({map,color:'#666666',side:THREE.DoubleSide,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));
  const centre=dir(266.84,-5.54),north=dir(180.02,29.81);
  way.matrix.makeBasis(centre,north,north.clone().cross(centre));way.matrixAutoUpdate=false;way.renderOrder=-1;sky.add(way);
 });
 return sky;
}
