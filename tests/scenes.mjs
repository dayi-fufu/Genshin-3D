import {build} from 'esbuild'
import {writeFileSync,unlinkSync} from 'node:fs'
import assert from 'node:assert/strict'
const tmp=new URL('./.test-scenes.mjs',import.meta.url)
const result=await build({stdin:{contents:"export * from './src/view.js';export * from './src/city-map.js';export {conversation} from './src/residents.js';export * from './src/flow.js';export * from './src/chapters.js';export {stone} from './src/model.js';export {Texture,Raycaster,Vector3} from 'three'",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'})
writeFileSync(tmp,result.outputFiles[0].contents)
const ctx=new Proxy({},{get:()=>()=>ctx})
global.document={createElement:()=>({getContext:()=>ctx})}
global.innerWidth=1280;global.innerHeight=800
const {walkable,destinations,conversation,district,steps,init,createView,Texture,Raycaster,Vector3,stone}=await import(tmp)
unlinkSync(tmp)
const tx=new Texture({width:1600,height:900});stone.map=tx
for(let k of ['kingdom','fall','night','judge','hub',...Object.keys(steps),'prize','weave','spring','old','end']){
 const d=init(k)
 const v=createView({k,c:k==='weave'?4:0,d,done:1},new Proxy({},{get:()=>tx}))
 if(v.walk)v.move(0,0,d)
 v.tick(1,d,.04,-1)
 for(const p of v.pins)assert(Number.isFinite(p.x+p.y),p.id)
 if(k==='kingdom'){
  assert.equal(v.pins.filter(p=>p.id.startsWith('visit')).length,3)
  assert(v.pins.find(p=>p.id==='visit0').visible)
  assert(v.pins.filter(p=>p.local).length>=14)
  const person=v.pins.find(p=>p.id==='local-miner').local.g
  const prev=person.position.clone()
  v.tick(1.22,d,.22,-1);assert(prev.distanceTo(person.position)>.1)
  for(const [id,[,x,z]] of Object.entries(destinations)){
   assert(walkable(x,z),id);assert.equal(district(x,z),id)
  }
  const walls=[]
  v.root.traverse(o=>{if(o.isMesh&&o.castShadow)walls.push(o)})
  for(const [ax,az,bx,bz,h] of [[0,-17,0,-34,2.52],[-18.5,4.72,-18.5,-6.4,1.6],[18.5,4.72,18.5,-4.8,1.6],[-22,8.7,-31,8.7,1.6],[-23,4.72,23,4.72,1.6],[-23,15.6,23,15.6,1.6]]){
   const origin=new Vector3(ax,h,az),direction=new Vector3(bx-ax,0,bz-az)
   const length=direction.length()
   const ray=new Raycaster(origin,direction.normalize(),0,length)
   const hits=ray.intersectObjects(walls,false)
   assert(!hits.length,'wall on walk route '+hits[0]?.point.toArray())
  }
  const route=(x,z)=>{
   v.move(x-v.player.x,z-v.player.z,d)
   assert(Math.hypot(v.player.x-x,v.player.z-z)<.01,'blocked at '+[x,z]+' from '+[v.player.x,v.player.z])
  }
  const center={...v.player}
  v.move(0,-.18,d);v.tick(1.25,d,.03,-1)
  const bob=Math.abs(v.cam.position.y-v.player.y)
  assert(bob>0&&bob<.03)
  v.bob=false;v.move(0,-.18,d);v.tick(1.28,d,.03,-1)
  assert.equal(v.cam.position.y,v.player.y)
  v.bob=true;v.reduced=true;v.move(0,-.18,d);v.tick(1.31,d,.03,-1)
  assert.equal(v.cam.position.y,v.player.y)
  v.reduced=false;Object.assign(v.player,center)
  // No fast travel: walk directly through the bridge, gates and each doorway.
  route(0,-34);assert.equal(v.player.y,2.98)
  v.move(0,-20,d);assert(v.player.z>=-35.14)
  route(0,4.72);route(-18.5,4.72);route(-18.5,-6.4)
  route(-18.5,4.72);route(-23,4.72);route(-23,8.7);route(-31,8.7)
  route(-23,8.7);route(-23,15.64);route(14,15.64);route(14,4.72)
  route(18.5,4.72);route(18.5,-4.85);route(18.5,4.72);route(0,4.72)
  assert(!conversation('drive',d).action)
  const errands={}
  for(const id of ['girl','mother','cart','drive','seal','book','warden','knight']){
   const [item]=conversation(id,{errands}).action;errands[item]=true
   assert(!conversation(id,{errands}).action)
  }
  assert.equal(Object.keys(errands).length,8)
  console.log('PASS connected streets, walkable doorways, NPC motion and five errands')
  for(let step=1;step<=3;step++){
   d.step=step;v.home();v.tick(2,d,.04,-1)
   assert(Number.isFinite(v.cam.position.x+v.cam.rotation.y))
  }
 }
 if(k==='fall'){
  const debris=v.root.children.find(o=>o.isInstancedMesh&&o.count===484)
  assert(debris)
  d.age=13;v.tick(13,d,.04,-1)
  assert([...debris.instanceMatrix.array].every(Number.isFinite))
  assert.equal(v.scene.children.find(o=>o.material?.uniforms?.sky).material.uniforms.ruin.value,1)
 }
 if(k==='water'){
  const ray=new Raycaster();ray.camera=v.cam
  for(const dx of [0,120,-240,120]){
   v.tilt(dx,0);v.tick(1,d,.04,-1)
   for(const a of v.pins.filter(p=>p.cls==='thing')){
    const center=a.o.getWorldPosition(new Vector3())
    ray.set(v.cam.position,center.sub(v.cam.position).normalize())
    const hit=ray.intersectObject(v.root,true).find(h=>!h.object.isPoints&&!h.object.isSprite)
    assert(hit&&hit.object.parent===a.o,'unobstructed '+a.id+' at '+dx)
   }
  }
 }
 if(k==='vine'){
  const sky=v.scene.children.find(o=>o.material?.uniforms?.sky)
  assert(sky)
  v.move(0,-20,d);assert.equal(v.player.z,3.6)
  d.grown=true;d.growth=1;v.move(0,-20,d);v.tick(3,d,.03,-1)
  assert(v.player.y>4.1&&v.player.z<-2.4)
  assert(sky.position.equals(v.cam.position))
 }
 if(k==='shore'){
  const water=v.root.children.find(o=>o.material?.uniforms?.lamp)
  const lamps=water.material.uniforms.lamp.value
  assert(lamps.every(v=>v.z===1))
  d.sent=[1,3];v.tick(3,d,.04,-1)
  assert.deepEqual(lamps.map(v=>v.z),[1,0,1,0,1])
 }
 console.log(k,v.pins.filter(p=>p.visible).map(p=>p.id+'('+Math.round(p.x)+','+Math.round(p.y)+')').join(' '))
}

// Travel from the first notebook to the loom without swapping scenes or cameras.
const {trial,operate,collect}=await import('../src/chain.mjs')
const {default:actions}=await import('./sequence.cjs')
const s={k:'sanctuary',c:0,d:trial(),done:0}
const view=createView(s,new Proxy({},{get:()=>tx}))
const {scene,cam}=view
view.reduced=true
const {goal,walkable:fieldStep,keys,notes,sites,faults,pathTo,spells,invoke,distance,memories}=await import('../src/field.mjs')
const reach=(o,dt=1)=>{
 assert.ok(view.follow(o),o.id)
 for(let frame=0;frame<1800&&view.travelling;frame++){
  view.tick(0,s.d,dt,-1)
  assert.ok(fieldStep(s.d,view.player.x,view.player.z))
 }
 assert.ok(distance(view.player,o)<.01,JSON.stringify([o,view.player]))
 assert.ok(view.near(o),o.id)
}
view.tick(0,s.d,1,-1)
assert.deepEqual(view.focus,notes[0])
view.overview=true
view.tick(0,s.d,1,-1)
const mapClick=(x,y,z)=>{
 const xy=new Vector3(x,y,z).project(cam)
 return view.mapWalk((xy.x+1)*innerWidth/2,(1-xy.y)*innerHeight/2)
}
assert.equal(mapClick(-26,4,-18),false)
assert.ok(mapClick(-4,0,13))
for(let i=0;i<30;i++)view.tick(0,s.d,.12,-1)
assert.ok(distance(view.player,{x:-4,z:13})<.15)
assert.equal(operate(s.d,'2'),undefined)
for(let j=0;j<4;j++){
 assert.ok(pathTo(s.d,view.player,notes[j]).length)
 assert.ok(pathTo(s.d,view.player,keys[j]).length)
 assert.deepEqual(pathTo(s.d,view.player,sites[3*j+2]),[])
}
for(const [i,moves] of actions.entries()){
 const j=Math.floor(i/3)
 if(i%3===0){
  assert.equal(goal(s.d),notes[j])
  reach(notes[j],.063);assert.deepEqual(view.focus,notes[j])
  s.d.field.notes[j]=true
  assert.equal(operate(s.d,'0'),undefined)
  reach(keys[j],.051);assert.deepEqual(view.focus,keys[j])
  s.d.field.keys[j]=true
  assert.equal(invoke(s.d,j,spells[j][0]),undefined)
 }
 if(i%3===2){
  assert.equal(goal(s.d),faults[j]);reach(faults[j])
  assert.ok(invoke(s.d,j,(spells[j][0]+1)%2).error)
  assert.deepEqual(pathTo(s.d,view.player,sites[i]),[])
  for(const k of spells[j]){
   assert.equal(operate(s.d,'0'),undefined)
   assert.ok(invoke(s.d,j,k).message)
  }
 }
 assert.equal(goal(s.d),sites[i]);reach(sites[i])
 assert.equal(view.scene,scene);assert.equal(view.cam,cam)
 assert.ok(!view.pins.some(p=>p.visible&&p.id.startsWith('m')&&(!p.id.startsWith('m'+i+'-')||p.id.endsWith('take'))))
 for(const id of moves){
  if(id==='left'||id==='right')view.sidestep(id==='left'?-1:1)
  else{
   if(typeof id==='number')assert(view.pins.some(p=>p.visible&&p.id==='m'+i+'-'+id),'socket '+i+' '+id)
   assert.ok(!operate(s.d,String(id),view.align(),3)?.error)
  }
  view.tick(i,s.d,1,-1)
 }
 assert.deepEqual(view.pins.filter(p=>p.visible&&p.id.startsWith('m')).map(p=>p.id),['m'+i+'-take'])
 assert(collect(s.d))
}
for(const o of memories)assert.ok(pathTo(s.d,view.player,o).length)
s.k='weave';s.d={...init('weave'),past:s.d.past}
view.startLoom();view.tick(20,s.d,.05,-1)
assert.equal(view.scene,scene)
assert.equal(view.cam,cam)
assert.equal(view.pins.filter(p=>p.visible&&p.id.startsWith('item')).length,4)
console.log('PASS 3D map, field records, pickups, four terrain changes, twelve linked puzzles and loom')
