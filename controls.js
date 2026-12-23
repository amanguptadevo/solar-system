import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export function createControls(camera,dom){
 const c=new OrbitControls(camera,dom);
 c.enableDamping=true;c.minDistance=1;c.maxDistance=320;
 let focus=null,tween=null;const last=new THREE.Vector3();
 const homeTarget=new THREE.Vector3(34,0,0);
 const homePos=()=>new THREE.Vector3(2,52,82).multiplyScalar(Math.max(1,1.4/camera.aspect)).add(homeTarget);
 function go(planet){
  focus=planet;
  tween={t:0,pos:camera.position.clone(),target:c.target.clone()};
  if(planet)last.copy(planet.holder.position);
 }
 camera.position.copy(homePos());c.target.copy(homeTarget);
 return {
  focus:go,
  home:()=>go(null),
  view(pos,target){focus=tween=null;camera.position.set(...pos);c.target.set(...target)},
  zoom(f){tween=null;camera.position.sub(c.target).multiplyScalar(f).add(c.target)},
  update(dt){
   if(tween){
    tween.t=Math.min(1,tween.t+dt/1.4);const k=tween.t*tween.t*(3-2*tween.t);
    const target=focus?focus.holder.position:homeTarget;
    const pos=focus?new THREE.Vector3(-.3,.45,1).normalize().multiplyScalar(Math.max(2.5,focus.size*(camera.aspect<1?10:6.5))).add(target):homePos();
    camera.position.lerpVectors(tween.pos,pos,k);c.target.lerpVectors(tween.target,target,k);
    if(tween.t===1)tween=null;
   }else if(focus){
    const d=focus.holder.position.clone().sub(last);camera.position.add(d);c.target.add(d);
   }
   if(focus)last.copy(focus.holder.position);
   c.update();
  }
 };
}
