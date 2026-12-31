import * as T from 'three'
import {group,mesh,box,cyl,disc,sphere,star,ring,glow,rod,mat,blade,bake,pi,sin,cos} from '../model.js'
import {edges,light,initial} from './locks.mjs'

const gold=0xe1a552, brass=0x92633a,wood=0x4d2820,navy=0x102135
const on=mat(0x9cfff8,true),sun=mat(0xffdf92,true),off=0x405165
const offset=i=>(i-1.5)*4.55
export function chamber(root,images,candle){
 const room=group(root),fixed=group(room),wheels=[],tiles=[],flowers=[],bells=[],stands=[],lights=[]
 const tx=new T.Texture(images.capital);tx.needsUpdate=true;tx.colorSpace=T.SRGBColorSpace
 mesh(room,new T.PlaneGeometry(70,35),new T.MeshBasicMaterial({map:tx,color:0xffdcc3}),0,3,-34)
 box(fixed,wood,0,-.28,-8,38,.36,24)
 for(let i=-14;i<=14;i++)box(fixed,brass,i*1.2,-.09,-6,.02,.02,24)
 for(let j=-12;j<=12;j++)box(fixed,brass,0,-.09,j*1.2-6,38,.02,.02)
 for(let i=-3;i<=3;i++){
  const x=i*4.55
  cyl(fixed,navy,x,4,-13.4,.23,10,.3,8)
  for(const h of [.3,.5,1.4,1.5,5.5,5.7,6,6.15]){
   cyl(fixed,h===5.7?gold:brass,x,h,-13.4,.37,.14,.38,8)
  }
  if(i<3)for(const r of [2.05,2.22]){
   const arc=ring(fixed,r>2.1?brass:gold,x+2.275,5.45,-13.4,r,.085,48,pi)
   arc.scale.y=1.5
  }
  for(const side of [-1,1]){
   rod(fixed,brass,[x,5.6,-13.4],[x+side,7.8,-13.4],.07)
   rod(fixed,brass,[x,1.35,-13.4],[x+side*.3,.5,-13.4],.07)
  }
  if(Math.abs(i)<=2){
   cyl(fixed,wood,x,.6,-11.4,.34,1.35,.5,8)
   cyl(fixed,gold,x,1.3,-11.4,.42,.1)
   candle(room,x,-11.4,1.08,1.35)
   candle(room,x+.27,-11.28,.64,1.35)
  }
 }
 for(let i=0;i<4;i++){
  const x=offset(i),g=group(room,x,3,-12),base=group(fixed,x,3,-12)
  stands.push(g)
  for(const [h,w,r,m] of [[-2.9,3.5,.24,brass],[-2.55,3,.5,wood],[-2.23,3.25,.12,gold],[-2,3.65,.25,navy],[-1.84,3.81,.08,brass]]){
   box(base,m,0,h,0,w,r,1.4)
  }
  disc(base,navy,0,0,0,1.79,.24,80)
  for(const r of [1.51,1.62,1.78])ring(base,r===1.62?brass:gold,0,0,.15,r,.034)
  for(let k=0;k<48;k++){
   const spoke=group(base);spoke.rotation.z=k*pi/24
   if(k%6===0)star(spoke,gold,0,1.7,.17,.14)
   else box(spoke,brass,0,1.68,.16,.027,.09,.035)
  }
  for(const s of [-1,1]){
   rod(base,gold,[s*1.55,-1.8,0],[s*1.25,-.65,0],.1)
   cyl(base,brass,s*1.61,-1.24,0,.08,1,.155)
   sphere(base,gold,s*1.61,-.75,0,.135)
  }
  star(base,gold,0,1.96,.04,.28)
  lights.push(glow(g,0xffbb55,0,1.96,.14,1.6,.8))
 }
 for(let i=0;i<3;i++){
  const r=1.29-i*.44,g=group(stands[0],0,0,.24)
  ring(g,brass,0,0,0,r,.115);ring(g,gold,0,0,.1,r,.032)
  for(let k=0;k<8;k++)sphere(g,gold,sin(k*pi/4)*r,cos(k*pi/4)*r,.115,.044)
  const marker=star(g,sun,0,r,.15,.24)
  const halo=glow(g,0xffbc3f,0,r,.18,.84,.85)
  wheels.push({g,marker,halo})
 }
 for(let i=0;i<9;i++){
  const x=(i%3-1)*.84,y=(1-Math.floor(i/3))*.84
  const t=group(stands[1],x,y,.28)
  box(t,brass,0,0,0,.8,.8,.17)
  box(t,navy,0,0,.08,.73,.73,.12)
  const arms=[0,1].map(()=>{const a=group(t);box(a,gold,0,.22,.15,.12,.44,.04);return a})
  tiles.push({arms,gem:sphere(t,gold,0,0,.18,.114)})
  const f=group(stands[2],x,y,.28)
  disc(f,brass,0,0,0,.36,.17)
  const petals=[]
  for(let j=0;j<7;j++){
   const leaf=blade(f,gold,0,0,.11,.116,.4,.16)
   leaf.rotation.z=j*2*pi/7;petals.push(leaf)
  }
  flowers.push({petals,gem:sphere(f,off,0,0,.27,.123),halo:glow(f,0xa4ff94,0,0,.38,1,.6)})
 }
 star(stands[1],on,-1.45,.84,.34,.21)
 star(stands[1],sun,1.45,-.84,.34,.21)
 glow(stands[1],0x7bffff,-1.45,.84,.45,1.3)
 rod(stands[3],gold,[-1.43,.85,.26],[1.43,.85,.26],.058)
 for(let i=0;i<4;i++){
  const g=group(stands[3],(i-1.5)*.69,.85,.27)
  rod(g,gold,[0,0,0],[0,-.56,0],.017)
  const bell=group(g,0,-.4,0)
  bell.scale.y=.7+i*.16
  cyl(bell,brass,0,-.51,0,.16,.83,.25)
  cyl(bell,gold,0,-.95,0,.23,.16,.315)
  sphere(bell,gold,0,-.12,0,.166)
  sphere(bell,brass,0,-1.09,0,.104)
  bells.push({gem:star(bell,sun,0,-.51,.236,.155),glow:glow(bell,0xffad41,0,-.51,.31,1.8),g})
 }
 bake(fixed)
 function update(state,active,flash){
  const {locks,solved}=state
  const a=locks[0]||initial(0),b=locks[1]||initial(1),c=locks[2]||initial(2)
  const lit=light(b)
  lights.forEach((l,i)=>{l.visible=state.cycle>1||i*2<=state.stage;l.material.color.set(solved.includes(i)?0x61ffdb:0xffb637)})
  wheels.forEach(({g,marker,halo},i)=>{
   g.rotation.z=-a[i]*pi/4;marker.material=a[i]?sun:on;halo.material.color.set(a[i]?0xffb737:0x6affff)
  })
  tiles.forEach(({arms,gem},i)=>{
   const m=lit.includes(i)?on:mat(0xaf8055)
   gem.material=m
   edges(b,i).forEach((dir,j)=>{
    arms[j].rotation.z=-dir*pi/2;arms[j].children[0].material=m
   })
  })
  flowers.forEach(({petals,gem,halo},i)=>{
   petals.forEach(leaf=>{leaf.material=mat(c[i]?0x82e78b:off);leaf.material.side=T.DoubleSide})
   gem.material=c[i]?sun:mat(0x8e725a);halo.visible=!!c[i]
  })
  bells.forEach(({gem,glow,g},i)=>{
   const lit=flash===i||solved.includes(3)
   gem.material=lit?on:mat(0xf8c067);glow.visible=lit;g.rotation.z=flash===i?.19:0
  })
 }
 // Pick on each mechanism's local face, never on the scenery behind it.
 function pick(ray,id){
  const p=ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),11.55),new T.Vector3())
  if(!p)return -1
  if(id<0)return stands.findIndex(g=>Math.abs(g.position.x-p.x)<1.99&&p.y<5.4)
  const x=p.x-offset(id),y=p.y-3
  if(id===0){
   const r=Math.hypot(x,y)
   return r>1.54?-1:r>1.07?0:r>.63?1:2
  }
  if(id===3)return Math.abs(y)<1.1&&Math.abs(x)<1.38?Math.floor((x+1.38)/.69):-1
  if(Math.max(Math.abs(x),Math.abs(y))>=1.26)return -1
  return Math.round(x/.84)+1+3*(1-Math.round(y/.84))
 }
 return {room,offset,update,pick}
}
