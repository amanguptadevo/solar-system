import {sim,resetSim} from './animations.js';
import {COUNTS} from './moons.js';
import {GALAXY_INFO} from './galaxy.js';
const $=id=>document.getElementById(id);

export function createUI(planets,moons,controls,onSelect,onGalaxy){
 let galaxy=false;
 function showGalaxy(on){
  galaxy=on;onGalaxy(on);list.hidden=on;$('galaxy').classList.toggle('on',on);
  if(on){onSelect(null);info.hidden=false;info.innerHTML=GALAXY_INFO;controls.view([0,120,150],[0,0,0])}
 }
 const info=$('info'),list=$('list');
 function select(p){
  if(galaxy)showGalaxy(false);
  onSelect(p);
  list.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.n===p?.name));
  info.hidden=!p;
  if(!p){list.hidden=false;controls.home();return}
  controls.focus(p);
  const rows=p.moon?[['Orbits',p.parent],['Shape',p.kind],['Diameter',p.diameter],['Distance from '+p.parent,p.dist],['Orbital period',Math.abs(p.days)+' days'+(p.days<0?' (backwards)':'')]]
   :[['Distance from the Sun',p.distance],['Diameter',p.diameter],['Orbital period',p.year],['Rotation period',p.day],['Known moons',COUNTS[p.name]]];
  info.innerHTML=`<h2>${p.name}</h2><p>${p.text}</p><dl>${rows.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><div></div><button>Back to solar system</button>`;
  info.lastElementChild.onclick=()=>select(null);
  const near=p.moon?[p.planet]:moons.filter(m=>m.parent===p.name);
  for(const n of near){const b=document.createElement('button');b.textContent=n.name;b.onclick=()=>select(n);info.querySelector('div').append(b)}
 }
 for(const p of planets){
  const b=document.createElement('button');b.dataset.n=p.name;b.innerHTML=`<i style="background:${p.color}"></i>${p.name}`;b.onclick=()=>select(p);list.append(b);
 }
 const sync=()=>{$('play').textContent=sim.playing?'Pause':'Play';$('speed').textContent=sim.speed+'×'};
 $('play').onclick=()=>{sim.playing=!sim.playing;sync()};
 $('faster').onclick=()=>{sim.speed=Math.min(16,sim.speed*2);sync()};
 $('slower').onclick=()=>{sim.speed=Math.max(.25,sim.speed/2);sync()};
 $('reset').onclick=()=>{resetSim(planets);select(null);sync()};
 $('home').onclick=$('explore').onclick=()=>select(null);
 $('galaxy').onclick=()=>galaxy?select(null):showGalaxy(true);
 $('zin').onclick=()=>controls.zoom(.8);
 $('zout').onclick=()=>controls.zoom(1.25);
 $('planetsBtn').onclick=()=>list.hidden=!list.hidden;
 $('aboutBtn').onclick=()=>$('about').showModal();
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
 return select;
}
