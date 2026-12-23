import * as THREE from 'three';

const S=768,R=100,{PI,exp,cos,sin,log,atan2,hypot,min,max,floor,pow,random:rnd}=Math;
const hash=(x,y,z)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177);h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967295};
const mix=(a,b,t)=>a+(b-a)*t,clamp=v=>max(0,min(1,v));
function noise(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z),s=t=>t*t*(3-2*t),u=s(x-X),v=s(y-Y),w=s(z-Z);
 const q=k=>mix(mix(hash(X,Y,Z+k),hash(X+1,Y,Z+k),u),mix(hash(X,Y+1,Z+k),hash(X+1,Y+1,Z+k),u),v);return mix(q(0),q(1),w)}
const fbm=(x,y,z)=>noise(x,y,z)*.52+noise(x*2.1,y*2.1,z*2.1)*.27+noise(x*4.3,y*4.3,z*4.3)*.14+noise(x*8.9,y*8.9,z*8.9)*.07;

const TYPES={
 milky:{name:'Milky Way',kind:'Barred spiral',arms:4,wind:2.4,bar:2.2,sharp:2,dust:.8,pink:.7,mid:[176,162,160],out:[105,135,195],text:'Our galaxy: about 100,000 light-years wide with a central bar. The green ring marks the Sun, about 26,000 light-years out.'},
 spiral:{name:'Blue spiral',kind:'Spiral',arms:3,wind:3.1,bar:1.4,sharp:1.6,dust:.6,pink:1,mid:[150,158,180],out:[92,122,180],text:'Modelled on your second photo: a yellow core, blue arms and pink star-forming clouds.'},
 floc:{name:'Dusty spiral',kind:'Flocculent spiral',arms:7,wind:2.8,bar:1,sharp:1,dust:1.3,pink:.2,mid:[196,166,130],out:[132,140,162],text:'Modelled on your first photo: many broken, patchy arms laced with brown dust.'},
 lent:{name:'Lenticular',kind:'Lenticular',arms:0,wind:0,bar:1,sharp:1,dust:.2,pink:0,mid:[205,180,145],out:[140,120,105],text:'A disc and central bulge without spiral arms, made mostly of older stars.'},
 ellip:{name:'Elliptical',kind:'Elliptical',text:'A smooth oval cloud of mostly old stars with little gas or dust.'},
 irreg:{name:'Irregular',kind:'Irregular',text:'No regular shape, often with patches of active star formation.'}
};

// Paint a face-on disc: arms, dust filaments, pink nebulae and a warm core
function paintDisc(t){
 const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),img=g.createImageData(S,S),d=img.data;
 for(let j=0;j<S;j++)for(let i=0;i<S;i++){
  const x=i/S*2-1,y=j/S*2-1,r=hypot(x,y);if(r>1)continue;
  const a=atan2(y,x)-t.wind*log(r+.04),warp=fbm(x*5,y*5,3)-.5;
  const arm=t.arms?pow(.5+.5*cos(a*t.arms+warp*(t.arms>5?11:6)),t.sharp):.5;
  const fine=fbm(cos(a)*r*22,sin(a)*r*22,r*7),grain=fbm(x*70,y*70,9);
  const lane=clamp((fbm(cos(a+.25)*r*13,sin(a+.25)*r*13,r*12+5)-.5)*5)*t.dust*clamp(r*7-.5);
  const hub=exp(-pow(hypot(x,y*t.bar)/.16,2)),core=clamp(exp(-r*14)+hub*.55);
  const light=(exp(-r*r*2.6)*(.25+arm*.85)*(.45+fine*.9+grain*.35)+core*.55)*clamp((1-r)*3.5+warp*.6);
  const m=clamp(r*1.7-.25),inner=clamp(1-r*3.2);
  let col=[0,1,2].map(k=>mix(mix(t.mid[k],t.out[k],m),[255,228,180][k],inner)*light*1.35);
  col=[col[0]*(1-lane*.45),col[1]*(1-lane*.58),col[2]*(1-lane*.72)];
  const pink=clamp((fbm(x*60,y*60,1)-.6)*7)*clamp((fbm(x*9,y*9,5)-.42)*5)*arm*arm*t.pink*clamp(1.6-hypot(r-.55,0)*2.6+warp)*clamp(r*5-1);
  const p=(j*S+i)*4;
  d[p]=col[0]+core*75+pink*220;d[p+1]=col[1]+core*62+pink*70;d[p+2]=col[2]+core*38+pink*105;d[p+3]=255;
 }
 g.putImageData(img,0,0);return {c,d};
}

let current='milky',apply=()=>{};
export function createGalaxy(){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#010105');
 const dot=document.createElement('canvas');dot.width=dot.height=64;const g=dot.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
 gr.addColorStop(0,'#fff');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);
 const map=new THREE.CanvasTexture(dot),gauss=()=>(rnd()+rnd()+rnd()+rnd()-2)/2;
 const add={map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending};
 function points(list,size,opacity=1){
  const pos=[],col=[],c=new THREE.Color();
  for(const [x,y,z,hex] of list){pos.push(x,y,z);c.set(hex);col.push(c.r,c.g,c.b)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  return new THREE.Points(geo,new THREE.PointsMaterial({...add,size,opacity,vertexColors:true}));
 }
 const many=(n,f)=>Array.from({length:n},f),pick=a=>a[floor(rnd()*a.length)];
 const blob=(n,cx,cz,sx,sy,sz,cols)=>many(n,()=>[cx+gauss()*sx,gauss()*sy,cz+gauss()*sz,pick(cols)]);
 function glow(size,color,opacity){const s=new THREE.Sprite(new THREE.SpriteMaterial({...add,color,opacity}));s.scale.setScalar(size);return s}

 // Distant foreground stars and tiny background galaxies
 scene.add(points(many(3500,()=>{const v=new THREE.Vector3().randomDirection().multiplyScalar(500+rnd()*300);return[v.x,v.y,v.z,pick(['#ffffff','#bcd0ff','#ffdcae','#8890a8','#667088'])]}),3.2));

 function build(key){
  const t=TYPES[key],group=new THREE.Group();
  if(t.mid){
   const {c,d}=paintDisc(t),tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
   const plane=new THREE.Mesh(new THREE.PlaneGeometry(R*2,R*2),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
   plane.rotation.x=-PI/2;group.add(plane);
   // Resolved stars follow the painted light, giving the disc depth
   const stars=[];
   while(stars.length<26000){const i=floor(rnd()*S),j=floor(rnd()*S),p=(j*S+i)*4,b=(d[p]+d[p+1]+d[p+2])/765;
    if(rnd()<b*b)stars.push([(i/S*2-1)*R,gauss()*4,(j/S*2-1)*R,`rgb(${d[p]},${d[p+1]},${d[p+2]})`]);}
   group.add(points(stars,.55,.55),points(blob(3500,0,0,26,12,26/t.bar,['#ffd9a0','#fff0d0','#e8b878']),.6,.5),glow(26,'#ffe2b0',.35));
  }else if(key==='ellip'){
   group.add(points(blob(40000,0,0,90,48,62,['#ffdcaa','#ffeacb','#d8a870','#fff6e6']),.8,.4),glow(80,'#ffd9a0',.45),glow(28,'#fff0d0',.7));
  }else{
   for(const [x,z,s,n] of [[-18,6,55,9000],[24,-14,38,5000],[30,30,20,1800],[-48,-28,24,1800],[0,0,110,4000]])
    group.add(points(blob(n,x,z,s,s*.25,s*.65,['#9fc0ff','#dbe8ff','#ffe6c4','#7f9be0']),.8,.55));
   for(let i=0;i<9;i++){const s=glow(5+rnd()*9,'#ff5f9e',.6);s.position.set(gauss()*60,gauss()*6,gauss()*45);group.add(s)}
  }
  if(key==='milky'){
   const sun=new THREE.Mesh(new THREE.TorusGeometry(3,.25,8,48),new THREE.MeshBasicMaterial({color:'#7dffb0'}));
   sun.position.set(0,1,R*.52);sun.rotation.x=-PI/2;group.add(sun);
  }
  return group;
 }
 const cache={};let shown;
 apply=key=>{if(shown)shown.visible=false;shown=cache[key]??=build(key);shown.visible=true;if(!shown.parent)scene.add(shown);current=key};
 return {scene,update:dt=>{if(shown)shown.rotation.y+=dt*.012},show:()=>apply(current)};
}

export function galaxyPanel(el){
 const t=TYPES[current];
 el.innerHTML=`<h2>${t.name}</h2><p>${t.kind}. ${t.text}</p><div></div><p>A generated illustration, not a photograph.</p>`;
 for(const [key,v] of Object.entries(TYPES)){
  const b=document.createElement('button');b.textContent=v.name;b.className=key===current?'on':'';
  b.onclick=()=>{apply(key);galaxyPanel(el)};el.querySelector('div').append(b);
 }
}
