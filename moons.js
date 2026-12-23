import * as THREE from 'three';

// planet, name, radius, colour, shape (x,y,z), lumpiness, diameter, distance from planet, orbit days (negative = backwards), text
const DATA=[
['Earth','Moon',.45,'#b9b7b2',[1,1,1],0,'3,475 km','384,400 km',27.3,'Grey, cratered, and always showing Earth the same face.'],
['Mars','Phobos',.24,'#8a7565',[1.3,1,.85],.22,'about 22 km','9,380 km',.32,'Potato-shaped, and slowly spiralling towards Mars.'],
['Mars','Deimos',.18,'#a3907c',[1.25,.9,1],.18,'about 12 km','23,460 km',1.26,'A small, smooth, irregular rock.'],
['Jupiter','Io',.5,'#e8d35a',[1,1,1],0,'3,643 km','421,700 km',1.77,'The most volcanically active world known.'],
['Jupiter','Europa',.45,'#ddd2bd',[1,1,1],0,'3,122 km','671,000 km',3.55,'An ice shell, very likely over a salt-water ocean.'],
['Jupiter','Ganymede',.72,'#9c9083',[1,1,1],0,'5,268 km','1.07 million km',7.15,'The largest moon, bigger than Mercury.'],
['Jupiter','Callisto',.66,'#6f665c',[1,1,1],0,'4,821 km','1.88 million km',16.7,'Ancient and heavily cratered.'],
['Saturn','Mimas',.24,'#cfcfcb',[1.06,1,.97],.02,'396 km','185,500 km',.94,'Has one enormous crater.'],
['Saturn','Enceladus',.28,'#f4f8fc',[1,1,1],0,'504 km','238,000 km',1.37,'Bright ice with jets of water vapour.'],
['Saturn','Titan',.7,'#d79a3e',[1,1,1],0,'5,150 km','1.22 million km',15.9,'Thick orange air and lakes of methane.'],
['Saturn','Hyperion',.25,'#b09a80',[1.4,1,.8],.25,'about 270 km','1.48 million km',21.3,'Irregular and spongy-looking; it tumbles.'],
['Saturn','Iapetus',.4,'#8d8374',[1.02,.96,1.02],.03,'1,469 km','3.56 million km',79,'One side dark, the other bright.'],
['Uranus','Miranda',.24,'#bfc3c6',[1.02,.98,1],.06,'472 km','129,900 km',1.41,'A jumbled surface with giant cliffs.'],
['Uranus','Ariel',.35,'#cdd0d2',[1,1,1],0,'1,158 km','190,900 km',2.52,'Bright, with long rift valleys.'],
['Uranus','Umbriel',.35,'#77797d',[1,1,1],0,'1,169 km','266,000 km',4.14,'The darkest of the large Uranian moons.'],
['Uranus','Titania',.45,'#b0a49c',[1,1,1],0,'1,577 km','436,300 km',8.71,'The largest moon of Uranus.'],
['Uranus','Oberon',.43,'#9a8c86',[1,1,1],0,'1,523 km','583,500 km',13.5,'Old, cratered ice and rock.'],
['Neptune','Proteus',.27,'#77716c',[1.12,1,.94],.12,'about 420 km','117,600 km',1.12,'Dark and boxy.'],
['Neptune','Triton',.6,'#d9c4bd',[1,1,1],0,'2,707 km','354,800 km',-5.88,'Orbits backwards and has icy geysers.'],
['Neptune','Nereid',.22,'#9aa0a6',[1.1,.95,1],.1,'about 350 km','5.5 million km',360,'Follows a very stretched orbit.']];
export const COUNTS={Mercury:0,Venus:0,Earth:1,Mars:2,Jupiter:115,Saturn:293,Uranus:29,Neptune:16};

function surface(color,name){
 const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');
 g.fillStyle=color;g.fillRect(0,0,256,128);
 if(name==='Iapetus'){g.fillStyle='#2e241b';g.fillRect(0,0,128,128)}
 for(let i=0;i<(name==='Europa'||name==='Enceladus'?30:220);i++){g.beginPath();g.arc(Math.random()*256,Math.random()*128,.5+Math.random()**3*7,0,7);g.fillStyle=Math.random()<.6?'rgba(0,0,0,.2)':'rgba(255,255,255,.16)';g.fill()}
 if(name==='Europa'){g.strokeStyle='rgba(140,70,40,.5)';for(let i=0;i<25;i++){g.beginPath();g.moveTo(Math.random()*256,Math.random()*128);g.lineTo(Math.random()*256,Math.random()*128);g.stroke()}}
 if(name==='Mimas'){g.beginPath();g.arc(70,55,22,0,7);g.fillStyle='rgba(0,0,0,.3)';g.fill();g.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function shape(size,[x,y,z],lump){
 const g=new THREE.SphereGeometry(size,32,24),p=g.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=v.clone().normalize();
  v.multiplyScalar(1+lump*(Math.sin(n.x*5+n.y*3)+Math.sin(n.y*7-n.z*4)+Math.sin(n.z*6+n.x*2))/3);p.setXYZ(i,v.x*x,v.y*y,v.z*z)}
 g.computeVertexNormals();return g;
}

export function createMoons(scene,planets){
 const seen={};
 return DATA.map(([parent,name,size,color,xyz,lump,diameter,dist,days,text])=>{
  const planet=planets.find(p=>p.name===parent),i=seen[parent]=(seen[parent]??-1)+1;
  const clear=parent==='Saturn'?2.55:parent==='Uranus'?2.1:1.6;
  const orbit=planet.size*clear+i*1.05+.4;
  const mesh=new THREE.Mesh(shape(size,xyz,lump),new THREE.MeshStandardMaterial({map:surface(color,name),roughness:1}));
  const holder=new THREE.Group();holder.add(mesh);scene.add(holder);
  const path=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({length:96},(_,k)=>new THREE.Vector3(Math.cos(k/96*6.283)*orbit,0,Math.sin(k/96*6.283)*orbit))),new THREE.LineBasicMaterial({color:'#8fa4d8',transparent:true,opacity:.18}));
  scene.add(path);
  return {moon:true,parent,planet,name,size,color,orbit,holder,mesh,path,diameter,dist,days,text,
   kind:lump>.05?'Irregular':'Nearly spherical',angle:i*2.1,speed:Math.sign(days)*1.6/Math.sqrt(Math.abs(days)+.6)};
 });
}
export function updateMoons(moons,step){
 for(const m of moons){
  m.angle-=m.speed*step*.6;m.mesh.rotation.y-=m.speed*step*.6;
  const c=m.planet.holder.position;m.path.position.copy(c);
  m.holder.position.set(c.x+Math.cos(m.angle)*m.orbit,c.y,c.z+Math.sin(m.angle)*m.orbit);
 }
}
