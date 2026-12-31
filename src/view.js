import {invasion,village} from './aftermath.js'
import {sanctuary} from './sanctuary.js'
import {moveCity,district,warp,recallCity} from './city-map.js'
import {kingdom} from './kingdom.js'
import {royal,focusStreet,streetHeight} from './prologue.js'
import * as T from 'three'
import {group,bake,glow,mat,metal,rod,ring,motes,diamond,flower,box,pi,sin,cos,star} from './model.js'
import {token,shine} from './objects.js'
import {prepare,sunlight,filigree} from './detail.js'
import {night} from './night.js'
import {realm} from './realms.js'
import {createTrial,genesis} from './trials.js'
import {createWorld,spots} from './world.js'
import {board,relic,titles} from './chapters.js'
import {colors} from './rules.mjs'
export const walking=['haven','sanctuary','kingdom','fall','hub','city','wall','freeze','loop','old','spring','vine']
let garden,prev
function loom(v){
 const {root,pin,animate}=v
 const globe=group(root),spin=genesis(globe)
 globe.scale.setScalar(1.18)
 const frame=group(globe)
 filigree(frame,0,0,-1.21,2.84,96)
 for(let i=0;i<12;i++){
  const q=group(frame);q.rotation.z=i*pi/6
  diamond(q,metal,0,2.86,-1.19,.067,.224,.041)
  diamond(q,shine,0,2.86,-1.14,.026,.117,.024)
 }
 bake(frame)
 const people=group(globe)
 for(let i=0;i<17;i++){
  let g=group(people);g.rotation.z=i*.37
  box(g,metal,0,1.95,0,.19,.31,.19);diamond(g,shine,0,2.18,0,.095,.24,.14)
 }
 const flower1=flower(root,-.81,-.52,2,0xfff5d9);flower1.scale.setScalar(.67)
 const door=token(root,1,1.24,-.61,1.96,.42)
 const stars=motes(group(root,0,-3,0),460,6,6,1,0xb4a8ff)
 animate((t,d)=>{
  frame.rotation.z=-t*.021
  spin(Math.max(0,d.n-1),t);people.visible=d.n===6;people.rotation.z=t*.074
  door.visible=d.n>1;flower1.visible=d.n>3
  if(d.n>=5)stars(t)
 })
 const scroll=group(root)
 for(let j=-6;j<=6;j++){
  rod(scroll,metal,[j*.5,-2.5,-.72],[j*.5,2.5,-.72],.009)
  if(Math.abs(j)<=5)rod(scroll,metal,[-3,j*.5,-.72],[3,j*.5,-.72],.009)
 }
 for(const x of [-3,3]){
  rod(scroll,metal,[x,-2.72,-.72],[x,2.72,-.72],.082)
  for(const a of [-1,1])diamond(scroll,shine,x,2.75*a,-.72,.129,.28,.129)
 }
 animate((t,d)=>{scroll.visible=d.n===0})
 const seq=[1,0,2,3]
 for(let i=0;i<4;i++){
  const s=i<2?-1:1,b=i%2?-1:1,x=s*4.94,y=b*1.88
  let o=token(root,i,x,y,0,.84),socket=group(root,2.99*s,b*2.51,0)
  ring(socket,mat(colors[i],true),0,0,0,.49,.03)
  pin('item'+i,o,relic[i],'drag',.94)
  pin('slot'+i,socket,['日','门','芽','星'][i],'slot',.49)
  const beam=group(root)
  ring(beam,metal,x,y,0,.32,.093)
  ring(beam,mat(colors[i],true),x,y,0,.23,.026)
  star(beam,mat(colors[i],true),x,y,0,.18)
  for(let l=-1;l<=1;l++)rod(beam,mat(colors[i],true),[x,y+l*.072,0],[s*1.81,b*.91+l*.16,.88],.012)
  animate((t,d)=>{
   const bound=d.bound.includes(i),used=d.n>seq.indexOf(i)+1
   beam.visible=d.n===6||d.n===5&&bound
   socket.visible=d.n===0&&!bound
   o.visible=d.n===0||d.n<5&&!used||d.n===5&&!bound
   o.position.set(bound&&d.n===0?s*2.99:x,bound&&d.n===0?b*2.51:y,.2)
   o.rotation.y=.29*sin(t);o.scale.setScalar(bound&&d.n===0?.45:.8)
  })
 }
 const target=group(root,0,0,2.42)
 pin('soil',target,'落针','slot',.91)
 const sprout=group(root,-1.64,.82,2)
 diamond(sprout,shine,0,0,0,.17,.42,.12)
 pin('arc',sprout,'日轨','drag',.61)
 const thread=group(root,-2.29,0,2.59),hole=group(root,2.29,0,2.59)
 star(thread,shine,0,0,0,.44);glow(thread,0xffad47,0,0,0,1.63)
 rod(thread,shine,[-3,1,-1],[0,0,0],.033)
 ring(hole,shine,0,0,0,.426,.065)
 pin('gold',thread,'金线','drag',.79);pin('eye',hole,'针孔','slot',.71)
 animate((t,d)=>{
  thread.visible=hole.visible=d.n===6;target.visible=d.n>0&&d.n<6
  sprout.visible=d.more;globe.visible=d.n>0||d.bound.length>0
  globe.scale.setScalar(d.n?1.12:d.bound.length*.26)
  if(d.more)target.position.set(d.n===2?1.4:0,d.n===2?1.32:-1,2.3)
  else target.position.set(d.n===4?-1.5:0,d.n===4?.78:0,2.3)
 })
}
export function createView(s,tex){
 prepare(tex)
 const {k,c:ch}=s,walk=walking.includes(k),pins=[],ticks=[]
 if(prev&&prev!==garden){
  const disposed=new Set()
  prev.scene.traverse(o=>{
   if(o.geometry&&!disposed.has(o.geometry)){disposed.add(o.geometry);o.geometry.dispose()}
   if(o.isLight||o.isInstancedMesh)o.dispose?.()
   const m=o.material
   if(m&&!disposed.has(m)&&(o.isSprite||o.isPoints||m.isShaderMaterial||m.transparent||m.isMeshPhysicalMaterial||m.userData.local)){
    disposed.add(m);m.dispose()
    if(m.map?.userData.local)m.map.dispose()
   }
  })
  prev.scene.background?.dispose?.()
 }
 const base=k==='hub'?(garden??=createWorld(tex.horizon)):k in board?createTrial(board[k],tex[['sanctum','fold','grove'][board[k]]].clone()):null
 const scene=base?.scene||new T.Scene(),cam=base?.cam||new T.PerspectiveCamera(40,1,.05,320)
 const root=base?.root||group(scene),pin=(id,o,label,cls='slot',r=.63)=>pins.push({id,o,label,cls,r})
 const animate=f=>ticks.push(f)
 const v={tex,root,scene,cam,pin,animate,ch,pins,walk,base}
 prev=k==='hub'?garden:v
 if(k==='sanctuary'||k==='weave')sanctuary(v,s,loom)
 else if(k==='hub'){
  root.removeFromParent()
  for(const [i,[x,z]] of spots.slice(0,5).entries())if(i===s.done||s.pilgrim&&i<4)pin('altar'+i,group(root,x,1.78,z),i===4?'创世天门':titles[i],'altar',1)
  animate(t=>base.update(t,s,s.done===4?.8:0))
 }else if(!base){
  const bg=royal(k)||k==='night'||k==='old'?'capital':['weave','bless','stars'].includes(k)?'moon':k==='spring'||k==='haven'?'dawn':['sanctum','fold','grove','moon','horizon'][ch]
  if(!walk){scene.background=tex[bg].clone();scene.background.needsUpdate=true}
  sunlight(v,k,tex[bg])
  cam.position.z=13.74
  if(royal(k)){
   kingdom(v,k==='fall')
   if(s.journey&&k==='kingdom'&&!s.ring)invasion(v,s)
  }
  else if(k==='haven')village(v,s)
  else if(k==='night')night(v)
  else realm(v,k)
  const sparks=motes(group(root,0,-5,-.5),k==='night'?125:225,10,10,2,ch===3?0xbddaff:0xffde95)
  animate(t=>sparks(t))
 }
 let yaw=0,pitch=0,stride=0,sway=0
 const player={x:0,z:0,y:2,yaw:0,pitch:0}
 let initialised=false
 function home(){
  if(v.weaving){yaw=pitch=0;return}
  if(v.homeField){v.player=player;v.homeField();return}
  if(k==='haven'){
   Object.assign(player,{x:0,z:1.8,y:1.72,yaw:0,pitch:0},!initialised&&s.d.pose)
   return
  }
  if(k==='kingdom'&&initialised&&!s.d.trip&&s.d.step<3){warp(player,district(player.x,player.z));return}
  yaw=pitch=0
  Object.assign(player,{x:0,z:k==='hub'?11.45:k==='vine'?8.91:k==='spring'?8.3:8.6,y:2,yaw:0,pitch:k==='hub'?.05:k==='vine'?.086:-.04})
  if(royal(k))focusStreet(player,k,s.d)
  if(k==='city'&&s.d.pos){player.z=s.d.pos===1?-3.1:-8.36}
  if(k==='vine'&&s.d.crossed)player.z=-2.52
  base?.center?.()
 }
 home()
 initialised=true
 if(k==='kingdom')recallCity(player,s.d)
 function resize(){
  let w=innerWidth,h=innerHeight,a=w/h
  if(base?.resize){base.resize(w,h);return}
  cam.aspect=a
  if(v.weaving){v.startLoom();return}
  cam.fov=walk?Math.min(96,Math.max(k==='hub'?51:k==='sanctuary'?53:61,2*Math.atan(.79/a)*180/pi)):40
  if(!walk)root.scale.setScalar(Math.min(1,a/(k==='night'?1.46:1.34)))
  cam.updateProjectionMatrix()
  const tx=scene.background
  if(tx?.isTexture){
   const ratio=tx.image.width/tx.image.height/a
   tx.repeat.set(Math.min(1,1/ratio),Math.min(1,ratio));tx.offset.set((1-tx.repeat.x)/2,(1-tx.repeat.y)/2)
  }
 }
 function tilt(x,y){
  if(v.overview)return
  if(royal(k)&&(s.d.trip||s.d.step===3||k==='fall'&&s.d.age<12))return
  if(v.weaving){yaw=T.MathUtils.clamp(yaw+x*.006,-.98,.98);pitch=T.MathUtils.clamp(pitch+y*.005,-.51,.51)}
  else if(walk){player.yaw-=x*.004;player.pitch=T.MathUtils.clamp(player.pitch-y*.003,-.84,.8)}
  else if(base)base.tilt(x,y)
  else if(['cube','chart','layers','weave','water','prize'].includes(k)){yaw=T.MathUtils.clamp(yaw+x*.006,-.98,.98);pitch=T.MathUtils.clamp(pitch+y*.005,-.51,.51)}
 }
 function move(dx,dz,d){
  const p=player,oldX=p.x,oldZ=p.z
  let u=p.x+dx*cos(p.yaw)+dz*sin(p.yaw),z=p.z+dz*cos(p.yaw)-dx*sin(p.yaw)
  const limit=T.MathUtils.clamp
  if(v.moveField)v.moveField(p,u,z,d)
  else if(k==='haven'){
   const scale=Math.max(1,Math.hypot(u,z)/8.02)
   p.x=u/scale;p.z=z/scale
   d.pose={...p}
  }
  else if(k==='kingdom')moveCity(p,u,z)
  else if(k==='fall'){
   p.z=limit(z,-3.93,15.45);p.x=limit(u,-2.78,2.78);p.y=streetHeight(p.z)
  }else if(k==='hub'){
   if(spots.slice(0,4).every(([a,b])=>Math.hypot(u-a,z-b)>1.1)&&!(Math.abs(u)>3.4&&z>5&&z<8.7)){p.x=limit(u,-8,8);p.z=limit(z,-6.34,11.56)}
   p.y=2.42
  }else if(k==='vine'){
   p.z=limit(z,d.grown?-2.76:3.6,9.5);p.x=limit(u,-1,1);p.y=1.76+2.72*limit((3.35-p.z)/6.3,0,1)
  }else{
   const end=k==='city'?(d.pos===2?-8.82:d.pos===1?-5.65:2.18):k==='spring'?6.96:2.1
   p.z=limit(z,end,k==='city'&&d.pos?d.pos===2?-6.3:-2.36:9.36)
   p.x=limit(u,-4.31,4.31)
   if(k==='city')p.x=limit(u,-1.25,1.25)
   if(Math.hypot(p.x+2.25,p.z-3.87)<1.58){p.x=0}
   p.y=(k==='spring'?1.04:1.74)+limit((-p.z-5.7)*.44,0,1.57)
  }
  // Only distance actually walked advances the gait. Camera offsets never
  // enter collision, saved poses, automatic routes or resting puzzle views.
  const traveled=Math.hypot(p.x-oldX,p.z-oldZ)
  if(traveled>0&&!v.reduced&&v.bob!==false&&!v.overview){
   stride+=traveled*(k==='sanctuary'?1.09:1.72)*(v.running?.82:1)
   sway=Math.min(v.running?1.28:1,sway+traveled*3)
  }
 }
 function tick(t,d,dt,hover){
  if(v.weaving){
   cam.position.set(0,3.6,13.74);cam.rotation.set(0,0,0);v.loomRoot.rotation.set(pitch,yaw,0)
  }else if(walk){
   v.before?.(dt)
   if(v.reduced||v.bob===false||v.overview||v.travelling)sway=0
   const p=player,side=.019*sin(stride)*sway
   cam.position.set(p.x+side*cos(p.yaw),p.y+.022*sway*sin(stride*2),p.z-side*sin(p.yaw))
   cam.rotation.set(p.pitch,p.yaw,-.002*sway*sin(stride),'YXZ')
   sway*=Math.exp(-dt*12)
  }else if(base)base.update(t,d,hover,dt)
  else root.rotation.set(pitch+(k==='cube'?.23:0),yaw+(k==='cube'?-.38:0),0)
  ticks.forEach(f=>f(t,d,dt))
  cam.updateMatrixWorld();root.updateMatrixWorld()
  for(const o of pins){
   if(o.disabled){o.visible=false;continue}
   const a=o.o.getWorldPosition(new T.Vector3()).project(cam)
   o.x=(1+a.x)*innerWidth*.5;o.y=(1-a.y)*innerHeight*.5
   o.rad=Math.max(21,o.r*innerHeight*.1*root.scale.x)
   o.visible=o.o.visible&&Math.abs(a.z)<=1&&Math.abs(a.x)<1.08&&Math.abs(a.y)<1.08
  }
 }
 resize()
 return Object.assign(v,{tick,move,player,tilt,home,resize})
}
