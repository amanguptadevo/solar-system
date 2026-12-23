import * as THREE from 'three';

export function createGalaxy(){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#020208');
 const dot=document.createElement('canvas');dot.width=dot.height=64;const g=dot.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'#fff');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);
 const map=new THREE.CanvasTexture(dot),R=Math.random,gauss=()=>(R()+R()+R()-1.5)/1.5,spin=new THREE.Group();scene.add(spin);
 function cloud(n,size,opacity,fn){
  const pos=new Float32Array(n*3),col=new Float32Array(n*3),c=new THREE.Color();
  for(let i=0;i<n;i++){const [p,hex]=fn();pos.set(p,i*3);c.set(hex);col.set([c.r,c.g,c.b],i*3)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));
  spin.add(new THREE.Points(geo,new THREE.PointsMaterial({size,map,opacity,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
 }
 const arm=(spread)=>{const rad=10+R()**1.3*90,a=Math.floor(R()*4)*Math.PI/2+Math.log(rad/10)*2.2+gauss()*spread;return[[Math.cos(a)*rad,gauss()*3,Math.sin(a)*rad],rad]};
 cloud(30000,.7,.8,()=>{const [p,rad]=arm(.55);return[p,rad<35?'#ffd9a8':R()<.7?'#9fbcff':'#ffffff']}); // spiral arms
 cloud(9000,.6,.5,()=>[[gauss()*100,gauss()*2,gauss()*100],'#b9b0d8']); // disc stars
 cloud(9000,.9,.5,()=>[[gauss()*30,gauss()*10,gauss()*13],'#ffc680']); // central bar and bulge
 cloud(350,3,.45,()=>[arm(.2)[0],'#ff5f9e']); // star-forming nebulae
 cloud(180,2.2,.7,()=>{const v=new THREE.Vector3().randomDirection().multiplyScalar(35+R()*80);return[v.toArray(),'#ffe7c0']}); // globular clusters
 const sun=new THREE.Mesh(new THREE.TorusGeometry(3,.25,8,48),new THREE.MeshBasicMaterial({color:'#7dffb0'}));
 sun.position.set(0,1,52);sun.rotation.x=-Math.PI/2;spin.add(sun);
 return {scene,update:dt=>spin.rotation.y-=dt*.01};
}
export const GALAXY_INFO=`<h2>Milky Way</h2><p>A barred spiral galaxy. The green ring marks our solar system, in a minor arm called the Orion Spur.</p><dl><dt>Width</dt><dd>about 100,000 light-years</dd><dt>Stars</dt><dd>100 to 400 billion</dd><dt>Sun to centre</dt><dd>about 26,000 light-years</dd><dt>One Sun orbit</dt><dd>about 230 million years</dd><dt>At the centre</dt><dd>Sagittarius A*, a black hole of about 4 million Suns</dd></dl><p>This is an artist-style model, not a star map.</p>`;
