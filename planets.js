import * as THREE from 'three';

// name, scene radius, orbit, start angle, orbit speed, spin, tilt, colour, distance, diameter, year, day, text
export const PLANETS = [
 ['Mercury',.9,12,.3,.40,.1,.00,'#9a948e','57.9 million km','4,879 km','88 days','58.6 days','A small, cratered rock with almost no atmosphere.'],
 ['Venus',1.5,17,.6,.30,-.05,.05,'#e0bd73','108.2 million km','12,104 km','225 days','243 days (backwards)','Thick clouds trap heat, making it the hottest planet.'],
 ['Earth',1.6,22,-.3,.24,.6,.41,'#4d8fe0','149.6 million km','12,756 km','365.25 days','23.9 hours','Our ocean world, the only place known to hold life.'],
 ['Mars',1.2,27,-.65,.19,.55,.44,'#c4532e','227.9 million km','6,792 km','687 days','24.6 hours','A cold red desert with huge volcanoes and canyons.'],
 ['Jupiter',4.6,43,.15,.11,1.2,.05,'#c9a27c','778.5 million km','142,984 km','11.9 years','9.9 hours','The largest planet. Its Great Red Spot is a giant storm.'],
 ['Saturn',3.9,55,-.42,.08,1.1,.47,'#e3c78f','1.43 billion km','120,536 km','29.4 years','10.7 hours','Known for broad rings made of ice and rock.'],
 ['Uranus',2.7,66,.33,.06,-.8,1.4,'#9fdce6','2.87 billion km','51,118 km','84 years','17.2 hours (backwards)','An ice giant that orbits tipped on its side.'],
 ['Neptune',2.6,76,-.22,.045,.8,.49,'#3f66d9','4.5 billion km','49,528 km','165 years','16.1 hours','A deep blue ice giant with very fast winds.']
].map(([name,size,orbit,start,speed,spin,tilt,color,distance,diameter,year,day,text])=>({name,size,orbit,start,speed,spin,tilt,color,distance,diameter,year,day,text}));

const hash=(x,y,z)=>{const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n)};
function noise(x,y,z){
 const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-X),v=s(y-Y),w=s(z-Z),m=THREE.MathUtils.lerp;
 const q=k=>m(m(hash(X,Y,Z+k),hash(X+1,Y,Z+k),u),m(hash(X,Y+1,Z+k),hash(X+1,Y+1,Z+k),u),v);
 return m(q(0),q(1),w);
}
const fbm=(x,y,z)=>{let s=0,a=.5;for(let i=0;i<5;i++){s+=a*noise(x,y,z);x*=2;y*=2;z*=2;a/=2}return s};

// Seamless texture: sample noise on the sphere itself
function paint(fn,w=512,h=256){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d'),img=g.createImageData(w,h),col=new THREE.Color();
 for(let j=0;j<h;j++){const lat=(j/h-.5)*Math.PI;
  for(let i=0;i<w;i++){const lon=i/w*Math.PI*2,x=Math.cos(lat)*Math.cos(lon),y=Math.sin(lat),z=Math.cos(lat)*Math.sin(lon);
   const [hex,light=1,alpha=1]=fn(x,y,z,i/w,j/h);col.set(hex);const k=(j*w+i)*4;
   img.data.set([col.r,col.g,col.b].map(v=>Math.min(255,Math.pow(v,1/2.2)*255*light)).concat(alpha*255),k);}}
 g.putImageData(img,0,0);return c;
}
function craters(c,n){
 const g=c.getContext('2d');
 for(let i=0;i<n;i++){const x=Math.random()*c.width,y=20+Math.random()*(c.height-40),r=1+Math.random()**3*11;
  g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='rgba(0,0,0,.2)';g.fill();g.strokeStyle='rgba(255,235,215,.25)';g.stroke();}
 return c;
}
const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t};
const bands=(cols,turb)=>(x,y,z)=>{const n=fbm(x*3,y*9,z*3),i=Math.abs(Math.floor((y+1+(n-.5)*turb)*9))%cols.length;return[cols[i],.85+n*.3]};

function surface(p){
 const rocky=(a,b)=>(x,y,z)=>{const n=fbm(x*4,y*4,z*4);return[n>.5?a:b,.7+n*.6]};
 switch(p.name){
  case 'Mercury':return craters(paint(rocky('#918b85','#736e69')),350);
  case 'Venus':return paint((x,y,z)=>{const n=fbm(x*2+fbm(x*4,y*4,z*4)*2,y*6,z*2);return[n>.5?'#edd29a':'#c99a55',.8+n*.35]});
  case 'Earth':return paint((x,y,z)=>{const n=fbm(x*2.3+5,y*2.3,z*2.3);return[Math.abs(y)>.9?'#eef5ff':n>.52?(n>.6?'#8a7447':'#3f7a3a'):'#1b4f9c',.85+fbm(x*9,y*9,z*9)*.3]});
  case 'Mars':return craters(paint(rocky('#c05a30','#8f3b22')),140);
  case 'Jupiter':return paint((x,y,z,u,v)=>{const d=Math.hypot((u-.3)/.07,(v-.64)/.05);return d<1?['#b5482c',1.15-d*.3]:bands(['#d9c3a5','#a9744f','#e8ddc9','#c28a5c','#8e6248'],.25)(x,y,z)});
  case 'Saturn':return paint(bands(['#e6cd97','#d3b278','#efdcae','#c4a26c'],.1));
  case 'Uranus':return paint(bands(['#a6dfe6','#9ed8e2','#b0e4e9'],.08));
  default:return paint(bands(['#3b62d6','#4270de','#3458c4','#5282e4'],.2));
 }
}

function ring(inner,outer,opacity,color){
 const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
 for(let r=inner/outer*256;r<256;r+=2){const gap=r>212&&r<220;g.beginPath();g.arc(256,256,r,0,7);g.lineWidth=2.4;g.strokeStyle=color;g.globalAlpha=gap?.05:.35+Math.random()*.6;g.stroke();}
 const m=new THREE.Mesh(new THREE.RingGeometry(inner,outer,96),new THREE.MeshStandardMaterial({map:tex(c),transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false,emissive:color,emissiveIntensity:.08}));
 m.rotation.x=-Math.PI/2;return m;
}

export function createPlanets(scene){
 return PLANETS.map(p=>{
  const holder=new THREE.Group(),tilt=new THREE.Group();tilt.rotation.z=p.tilt;holder.add(tilt);scene.add(holder);
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(p.size,48,32),new THREE.MeshStandardMaterial({map:tex(surface(p)),roughness:.9}));
  mesh.userData.name=p.name;tilt.add(mesh);
  let clouds;
  if(p.name==='Earth'){
   clouds=new THREE.Mesh(new THREE.SphereGeometry(p.size*1.025,48,32),new THREE.MeshStandardMaterial({map:tex(paint((x,y,z)=>['#ffffff',1,THREE.MathUtils.clamp((fbm(x*4,y*7,z*4)-.5)*4,0,.85)])),transparent:true,depthWrite:false}));
   const air=new THREE.Mesh(new THREE.SphereGeometry(p.size*1.14,32,24),new THREE.MeshBasicMaterial({color:'#3f8cff',transparent:true,opacity:.18,side:THREE.BackSide,blending:THREE.AdditiveBlending}));
   tilt.add(clouds,air);
  }
  // Rings are children of the planet so they turn with it
  if(p.name==='Saturn')mesh.add(ring(p.size*1.3,p.size*2.3,.95,'#d8bd8a'));
  if(p.name==='Uranus')mesh.add(ring(p.size*1.5,p.size*1.9,.3,'#bfe9ee'));
  const pts=Array.from({length:256},(_,i)=>{const a=i/256*Math.PI*2;return new THREE.Vector3(Math.cos(a)*p.orbit,0,Math.sin(a)*p.orbit)});
  scene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:'#c9a877',transparent:true,opacity:.35})));
  return {...p,holder,mesh,clouds,angle:p.start};
 });
}
