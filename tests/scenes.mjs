import {build} from 'esbuild'
import {writeFileSync,unlinkSync} from 'node:fs'
import assert from 'node:assert/strict'
const tmp=new URL('./.test-scenes.mjs',import.meta.url)
const result=await build({stdin:{contents:"export * from './src/view.js';export * from './src/flow.js';export * from './src/chapters.js';export {stone} from './src/model.js';export {Texture,Raycaster,Vector3} from 'three'",resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm'})
writeFileSync(tmp,result.outputFiles[0].contents)
const ctx=new Proxy({},{get:()=>()=>ctx})
global.document={createElement:()=>({getContext:()=>ctx})}
global.innerWidth=1280;global.innerHeight=800
const {steps,init,createView,Texture,Raycaster,Vector3,stone}=await import(tmp)
unlinkSync(tmp)
const tx=new Texture({width:1600,height:900});stone.map=tx
for(let k of ['kingdom','fall','night','judge','hub',...Object.keys(steps),'prize','weave','spring','old','end']){
 const d=init(k)
 const v=createView({k,c:k==='weave'?4:0,d,done:1},new Proxy({},{get:()=>tx}))
 if(v.walk)v.move(0,0,d)
 v.tick(1,d,.04,-1)
 for(const p of v.pins)assert(Number.isFinite(p.x+p.y),p.id)
 if(k==='kingdom'){
  assert.equal(v.pins.length,3)
  assert(v.pins[0].visible)
  v.move(0,-50,d);assert.equal(v.player.z,-3.93)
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
