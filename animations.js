export const sim={playing:true,speed:1,time:0};

export function place(planets){
 for(const p of planets)p.holder.position.set(Math.cos(p.angle)*p.orbit,0,Math.sin(p.angle)*p.orbit);
}
export function resetSim(planets){
 sim.speed=1;sim.playing=true;
 for(const p of planets){p.angle=p.start;p.mesh.rotation.y=0}
 place(planets);
}
export function animate(dt,planets,env){
 const step=sim.playing?dt*sim.speed:0;sim.time+=step;
 for(const p of planets){
  p.angle-=p.speed*step*.25;p.mesh.rotation.y+=p.spin*step*.5;
  if(p.clouds)p.clouds.rotation.y+=step*.4;
 }
 place(planets);
 env.belt.rotation.y-=step*.012;
 env.uniforms.time.value=sim.time;
 env.twinkle.value+=dt;
 env.corona.scale.setScalar(30+Math.sin(sim.time*1.7)*1.2);
 env.flares.forEach((f,i)=>{f.rotation.z+=step*.05*(i%2?1:-1);f.material.opacity=.2+.2*Math.sin(sim.time*1.3+i*2)});
 env.sparks.rotation.y+=step*.08;
}
