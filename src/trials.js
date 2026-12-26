import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {enamel,pi,tau,sin,cos,mat,group,mesh,box,disc,diamond,star,sphere,cyl,ring,rod,line,metal,gold,blue,dark,bake,motes,lights,glow,flower,crescent} from './model.js'
import {colors,tiles,trace} from './rules.mjs'
const roundRect=(g,m,x,y,z,w,h,d,b=.07)=>mesh(g,new RoundedBoxGeometry(w,h,d,2,b),m,x,y,z)
const bright=mat(0xffffdd,true)
function backdrop(root,i){
 const g=group(root,0,0,-.28),m=mat(colors[i],true)
 ring(g,metal,0,0,0,2.61,.024,96)
 ring(g,m,0,0,0,2.66,.009,96)
 for(let j=0;j<32;j++){
  let p=group(g);p.rotation.z=j*tau/32
  diamond(p,j%4?gold:m,0,2.61,.01,j%4?.028:.08,j%4?.052:.213,.04)
 }
 bake(g)
}
function clock(root,hit){
 backdrop(root,0)
 const base=group(root)
 disc(base,0x3e2541,0,0,-.19,2.495,.2,96)
 ring(base,metal,0,0,0,2.474,.088,96)
 for(let j=0;j<8;j++){
  const d=group(base);d.rotation.z=pi*j/4
  diamond(d,j?gold:bright,0,2.48,.11,.058,j?.126:.24,.07)
 }
 bake(base)
 const target=group(root,0,2.69,.22)
 star(target,gold,0,0,0,.28,.35);diamond(target,bright,0,0,.08,.087,.142,.06)
 glow(target,0xffb624,0,0,.12,.98)
 const wheels=[],jewels=[]
 for(let i=0;i<3;i++){
  const r=2.145-.619*i,z=.035+i*.083
  const wheel=group(root,0,0,z),p=group(wheel)
  const cut=new T.Shape();cut.absarc(0,0,r+.296,0,tau)
  const hole=new T.Path();hole.absarc(0,0,r-.296,0,tau,true);cut.holes.push(hole)
  mesh(p,new T.ExtrudeGeometry(cut,{depth:.1,curveSegments:48,bevelSize:.012,bevelThickness:.023,bevelSegments:1}),enamel([0x675855,0x405668,0x66524b][i]))
  for(let j of [-1,1])ring(p,metal,0,0,.11,r+j*.267,.025,96)
  for(let j=0;j<64;j++){
   const q=group(p);q.rotation.z=tau*j/64
   const l=j%8?.055:.113
   box(q,gold,0,r+.232-l/2,.136,.012,l,.014)
   if(j%8===0&&j!==0)star(q,metal,0,r,.135,.094,.25,4,.016)
   else if(j%4===0)diamond(q,gold,0,r-.091,.134,.025,.047,.02)
  }
  star(p,metal,0,r,.144,.305,.38)
  bake(p)
  const s=star(wheel,bright,0,r,.216,.214,.36)
  const h=glow(wheel,0xffb234,0,r,.34,.96,.83)
  jewels.push([s,h])
  wheels.push(wheel);hit(wheel,i)
 }
 disc(root,metal,0,0,.25,.56,.18)
 disc(root,blue,0,0,.37,.48,.13)
 star(root,gold,0,0,.42,.427,.36,8)
 sphere(root,bright,0,0,.54,.174)
 glow(root,0xffce6a,0,0,.62,1.23)
 return (p,t,hover,dt)=>wheels.forEach((w,i)=>{
  const a=-p[i]*pi/4-w.rotation.z
  w.rotation.z+=Math.atan2(sin(a),cos(a))*Math.min(1,dt*17)
  w.position.z=.035+i*.083+(hover===i?.076:0)
  jewels[i][0].material=p[i]?bright:mat(0x86ffce,true)
  jewels[i][1].scale.setScalar(p[i]?.91:1.28)
 })
}
function space(root,hit){
 const base=group(root)
 roundRect(base,metal,0,0,-.28,4.83,4.83,.24,.18)
 roundRect(base,dark,0,0,-.16,4.72,4.72,.19,.12)
 for(const s of [-1,1]){
  for(const j of [-1,1])star(base,gold,2.34*s,2.34*j,.02,.185)
  star(base,metal,s*2.65,s*.565,.1,.34,.4)
  star(base,s<0?bright:blue,s*2.65,s*.565,.18,.215,.41)
  box(base,metal,s*2.4,s*.565,.165,.36,.09,.07)
 }
 bake(base)
 const end=star(root,bright,2.65,.565,.275,.195),orb=glow(root,0x64ebff,-2.65,-.565,.22,1.14)
 const blocks=[]
 for(let i=0;i<16;i++){
  const kind=tiles[i],b=group(root,(i%4-1.5)*1.13,(1.5-(i>>2))*1.13,0)
  const q=group(b)
  roundRect(q,kind==='X'?dark:metal,0,0,.007,1.077,1.077,.219)
  roundRect(q,kind==='X'?dark:enamel(0x415d78),0,0,.09,1.01,1.01,.118)
  let paths=[],lit=glow(b,0x42dfff,0,0,.258,1.1,.46)
  if(kind==='P'){
   ring(q,metal,0,0,.183,.395,.055)
   ring(q,mat(0xa685ff,true),0,0,.189,.297,.024)
   for(let j=0;j<4;j++){
    let a=group(q);a.rotation.z=j*pi/2
    diamond(a,gold,0,.396,.238,.049,.092,.044)
   }
   star(q,mat(0xce9cff,true),0,0,.175,.225,.27)
  }else if(kind==='X'){
   diamond(q,blue,0,0,.17,.37,.37,.123)
   diamond(q,metal,0,0,.258,.123,.123,.048)
  }else{
   for(let j of [0,kind==='L'?1:2]){
    const a=group(q);a.rotation.z=-j*pi/2
    box(a,metal,0,.266,.145,.187,.541,.06)
    const tube=box(b,blue,sin(j*pi/2)*.279,cos(j*pi/2)*.279,.188,.11,.565,.064)
    tube.rotation.z=-j*pi/2;paths.push(tube)
   }
   disc(q,metal,0,0,.161,.152,.053,16)
   paths.push(disc(b,blue,0,0,.216,.094,.033,16))
   hit(b,i)
  }
  bake(q)
  blocks.push({b,lit,paths})
 }
 return (p,t,hover,dt)=>{
  const ray=trace(p),active=new Set(ray.steps.map(s=>s.i))
  end.visible=ray.done;orb.scale.setScalar(1.06+.16*sin(t*3))
  blocks.forEach(({b,lit,paths},i)=>{
   const a=-p[i]*pi/2-b.rotation.z
   b.rotation.z+=Math.atan2(sin(a),cos(a))*Math.min(1,dt*18)
   b.scale.setScalar(1-.29*Math.abs(sin(2*b.rotation.z)))
   b.position.z+=(Number(hover===i)*.115-b.position.z)*Math.min(1,dt*18)
   lit.visible=active.has(i)
   if(tiles[i]==='P'){b.rotation.z=0;b.scale.setScalar(1)}
   paths.forEach(o=>o.material=mat(active.has(i)?0x90ffff:0x58697d,true))
  })
 }
}
function life(root,hit){
 backdrop(root,2)
 const base=group(root)
 disc(base,new T.MeshPhongMaterial({color:0x124640,opacity:.77,transparent:true,depthWrite:false}),0,0,-.32,2.53,.125,80)
 ring(base,metal,0,0,-.21,2.48,.037)
 const buds=[]
 for(let i=0;i<9;i++){
  const x=i%3-1
  const a=x*1.41,b=(1-Math.floor(i/3))*1.41
  for(let [dx,dy] of [[1,0],[0,1]]){
   if(a+dx*1.41>1.5||b+dy*1.41>1.5)continue
   for(const s of [-1,1]){
    line(base,s>0?metal:0x6bd789,[[a,b,-.073],[a+dx*.71+s*dy*.084,b+dy*.71+s*dx*.084,-.096],[a+dx*1.41,b+dy*1.41,-.073]],.027)
   }
  }
  const o=group(root,a,b)
  disc(o,enamel(0x275755),0,0,-.05,.557,.112)
  ring(o,metal,0,0,.03,.558,.02)
  const c=bake(flower(o,0,0,.06,0x52a795,false)),f=bake(flower(o,0,0,.06,0x95ffc0))
  const h=glow(o,0x65ff9c,0,0,.23,1.55,.65)
  buds.push({f,c,o,h});hit(o,i)
 }
 bake(base)
 return (p,t,hover,dt)=>buds.forEach(({f,c,o,h},i)=>{
  const to=p[i]?1:.001
  const s=f.scale.x+(to-f.scale.x)*Math.min(1,dt*14)
  f.scale.setScalar(s);f.visible=s>.02;c.scale.setScalar(1.001-s);c.visible=s<.98
  f.rotation.z=.27*sin(t*.52+i)+.8*s
  h.visible=!!p[i];o.position.z=hover===i?.145:.026*sin(t*1.3+i)
 })
}
export function genesis(root){
 backdrop(root,1)
 const cradle=group(root),axis=group(root),shell=group(axis),land=group(axis),verdure=group(axis),satellites=group(root)
 for(const s of [-1,1]){
  const rail=group(cradle,2.55*s,0,0)
  cyl(rail,metal,0,0,0,.072,4.22)
  for(let j=0;j<6;j++)diamond(rail,gold,0,j*.72-1.8,0,.13,.23,.14)
  diamond(rail,metal,0,2.29,0,.193,.44,.159)
 }
 for(let k=0;k<=32;k++){
  const x=(k-16)*.148
  rod(cradle,k%4?metal:gold,[x,-2.07,-.78],[x,2.07,-.78],k%4?.0038:.011)
 }
 for(let i=0;i<10;i++)ring(shell,gold,0,0,0,1.87,.009).rotation.y=i*pi/10
 for(let i=-4;i<=4;i++)ring(shell,gold,0,i*.372,0,Math.sqrt(1.87**2-(i*.372)**2),.01).rotation.x=pi/2
 const ocean=sphere(axis,enamel(0x19689c,.27,.28),0,0,0,1.84)
 ocean.geometry=new T.SphereGeometry(1,64,48)
 const relief=new T.SphereGeometry(1,180,108)
 const vertices=relief.attributes.position,bare=[],lush=[]
 const v=new T.Vector3()
 for(let i=0;i<vertices.count;i++){
  v.fromBufferAttribute(vertices,i)
  const {x,y,z}=v
  const wav=(f)=>sin(f*x+2.23*cos(f*z+.45))*cos(f*y-1.78*sin(f*x+1.1))+sin(1.63*f*z+y*f)*.48
  const continents=wav(3.2)+.46*wav(7.1)+.245*wav(14.2)+.114*wav(30)+.088*wav(65)-.16
  const ridge=Math.max(0,1-Math.abs(wav(17.7)*.88))
  const alt=Math.max(-.1,continents)*(.052+.084*ridge*ridge)
  const h=1.84+alt
  vertices.setXYZ(i,x*h,y*h,z*h)
  const snow=alt>.145||Math.abs(y)>.9
  bare.push(...new T.Color(snow?0xfff3df:alt>.08?0x886554:0xe6bd7e).toArray())
  lush.push(...new T.Color(snow?0xf8f0df:alt>.089?0x917961:alt>.042?0x377762:alt>.009?0x74a454:0xe0d28f).toArray())
 }
 relief.computeVertexNormals()
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95})
 relief.setAttribute('color',new T.Float32BufferAttribute(bare,3))
 const living=relief.clone()
 living.setAttribute('color',new T.Float32BufferAttribute(lush,3))
 mesh(land,relief,m);mesh(verdure,living,m)
 const sun=sphere(satellites,bright,2.14,0,0,.137),moon=sphere(satellites,mat(0xd4eaff,true),-2.14,0,0,.09)
 glow(satellites,0xffc336,2.14,0,0,1.24)
 ring(satellites,gold,0,0,0,2.14,.012)
 const seasons=group(root)
 for(let i=0;i<4;i++){
  const r=group(seasons)
  r.rotation.z=pi/2*i
  ring(r,mat([0xacffba,0x56ecff,0xffab51,0xe7dcff][i],true),0,0,0,2.36,.023,36,pi*.47)
  star(r,bright,0,2.36,0,.113)
 }
 const shuttle=box(root,metal,0,0,-.48,5.05,.124,.112)
 for(const q of [cradle,shell,seasons])bake(q)
 return (step,t)=>{
  shuttle.position.y=sin(t*.85)*1.95
  axis.rotation.y=t*.147;axis.rotation.z=.185;axis.rotation.x=.23
  ocean.visible=step>=1;land.visible=step>=1&&step<3;satellites.visible=step>=2;verdure.visible=step>=3
  seasons.visible=step===4;seasons.rotation.z=-t*.12;satellites.rotation.z=t*.35+.77
 }
}
export function createTrial(i,texture){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,60)
 scene.background=texture;lights(scene,true)
 const root=group(scene),objects=[]
 const action=[clock,space,life][i](root,(o,k)=>{o.userData.id=k;objects.push(o)})
 const sparks=motes(group(scene,0,-3.8,0),210,7,7,2,colors[i]||0xffdd99)
 cam.position.z=10
 let x=.0,y=.0
 function resize(w,h){
  cam.aspect=w/h;cam.updateProjectionMatrix()
  const tall=w/h<1.08
  cam.projectionMatrix.elements[8]=tall?0:-.334
  cam.projectionMatrix.elements[9]=tall?.08:0
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  root.scale.setScalar(tall?Math.min(.73,w/h*1.07):Math.min(.96,.7*w/h))
  const ratio=1.7778*h/w
  texture.repeat.set(Math.min(1,1/ratio),Math.min(1,ratio))
  texture.offset.set((1-texture.repeat.x)/2,(1-texture.repeat.y)/2)
 }
 function tilt(dx,dy){x=T.MathUtils.clamp(x+dy*.008,-.6,.6);y=T.MathUtils.clamp(y+dx*.008,-.8,.8)}
 function update(t,state,hover,dt,flash){
  root.rotation.x=x-.064;root.rotation.y=y-.08
  action(state.p,t,hover,dt,flash);sparks(t)
 }
 return {scene,cam,root,objects,update,resize,tilt,center(){x=0;y=0}}
}
