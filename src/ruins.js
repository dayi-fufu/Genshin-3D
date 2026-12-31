import * as T from 'three'
import {mesh,group,mat,enamel,box,rod,cyl,ring,diamond,line,bake,gold,metal,dark,glow,pi,sin,cos,canvasMap} from './model.js'
import {surface} from './detail.js'
import {ease} from './prologue.js'

function embers(v,c,rng){
 const dust=group(v.root)
 const plumes=[],lights=[]
 const soft=canvasMap(64,64,(ctx,w,h)=>{
  const a=ctx.createRadialGradient(32,32,0,32,32,32)
  for(const [n,k] of [[0,1],[.23,.87],[.56,.26],[1,0]])a.addColorStop(n,'rgba(255,255,255,'+k+')')
  ctx.fillStyle=a;ctx.fillRect(0,0,w,h)
 })
 soft.userData.local=true
 for(const [x,z,start] of [[0,-21,1.91],[-5,-18,2.31],[7,-12,3.41],[-6,-5,4.12],[5,1,6.03],[-4.36,7.41,6.77],[4.32,9.31,7.49],[-6.3,12.51,7.18]]){
  const g=group(dust,x,0,z)
  const haze=glow(g,0xff540d,0,1.28,0,7,.74)
  const spark=glow(g,0xffb32d,0,.37,.48,3,.92)
  lights.push([start,haze,spark])
  for(let j=0;j<13;j++){
   const smoke=j<7
   const m=new T.SpriteMaterial({map:soft,color:smoke?0x271e24:j%2?0xff4509:0xffa218,transparent:true,depthWrite:false,blending:smoke?T.NormalBlending:T.AdditiveBlending})
   const p=new T.Sprite(m)
   g.add(p);plumes.push({p,start,smoke,phase:rng(),x:rng()*2-1,z:rng()*1.4-.7})
  }
 }
 const n=1050,pts=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(n*3),3)
 const seeds=Array.from({length:n},()=>[rng()*18-9,rng()*13,13-rng()*36])
 pts.setAttribute('position',a)
 const ash=new T.Points(pts,new T.PointsMaterial({color:0xff8632,size:.108,transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:soft}))
 ash.frustumCulled=false;dust.add(ash)
 v.animate((t,d)=>{
  const age=c.fall?d.age:d.siege?d.age+1:d.step===3?d.age-1.6:-1
  dust.visible=age>0
  if(!dust.visible)return
  ash.material.opacity=ease(age/4)
  for(let i=0;i<n;i++){
   const [x,y,z]=seeds[i]
   a.setXYZ(i,x+.65*cos(t*1.12+y),((y+t*1.03)%13)-.1,z+.52*sin(t+x))
  }
  a.needsUpdate=true
  for(const [start,h,f] of lights){
   const k=c.fall||d.siege?ease((age-start)*1.6):0
   h.material.opacity=k*(.67+.09*sin(11*t+start));f.material.opacity=k*(.82+.13*cos(16*t+start))
  }
  for(const {p,start,smoke,phase,x,z} of plumes){
   const u=(phase+t*(smoke?.173:.751))%1,b=smoke?u*6:1.95*u,w=(smoke?2.7+u*4:1.15-.68*u)
   p.visible=(c.fall||d.siege)&&age>start
   if(!p.visible)continue
   p.position.set(x+sin(x*9+3*u)*.34+b*.211,b+.186,z)
   p.scale.set(w,smoke?w:1.46*w,1)
   p.material.opacity=sin(u*pi)*ease((age-start)*2)*(smoke?.49:.99)
  }
 })
}
function rubble(v,c,rng){
 const n=484,o=new T.Object3D()
 const chunks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.87}),n)
 chunks.material.userData.local=true;chunks.frustumCulled=false;chunks.receiveShadow=true;v.root.add(chunks)
 const rocks=[]
 for(let j=0;j<n;j++){
  const s=j%2?1:-1,z=rng()*34-21,r=.049+rng()**2*(z<-5?1.17:.42),x=s*(rng()*5+.39)
  rocks.push({x,z,r,at:Math.max(2,2+(z+21)*.16)+rng()*1.35,h:3+rng()*7,s})
  chunks.setColorAt(j,new T.Color([0x40393b,0x776655,0x483e38,0x8a8074][j%4]))
 }
 const cracks=group(v.root)
 for(let i=0;i<11;i++){
  const x=rng()*6-3,z=rng()*16-5,points=[]
  for(let j=0;j<=10;j++)points.push([x+(i%2?1:-1)*j*.305+rng()*.39,.015,z+j*.26+rng()*.28])
  line(cracks,dark,points,.052);line(cracks,mat(0xd34713,true),points.map(([x,y,z])=>[x,y+.056,z]),.011)
 }
 bake(cracks)
 const apple=group(v.root)
 mesh(apple,new T.IcosahedronGeometry(.162,2),c.red)
 rod(apple,c.wood,[0,.12,0],[.026,.244,0],.019)
 diamond(apple,0x81913b,.088,.217,0,.094,.032,.043)
 bake(apple)
 const dust=group(v.root)
 for(const [x,z] of [[-4.1,6.58],[4.96,2.4],[-4,-3.86],[3.66,9.27]]){
  for(let i=0;i<5;i++){
   const o=box(dust,i%2?metal:c.wood,x+rng(),.1+rng()*.2,z+rng()*2,.163,.16,1+rng()*1.9)
   o.rotation.set(.14*rng(),rng()*4,.21*rng())
  }
 }
 bake(dust)
 let settled=false
 v.animate((t,d)=>{
  const a=d.age
  cracks.visible=a>6.5;dust.visible=a>7.48
  const u=ease((a-7.11)/3.83)
  apple.visible=a>7.1;apple.position.set(-3.79+3.49*u,.156+(1-u)**2*(.84+.61*Math.abs(sin(15*a))),7.78+2.36*u)
  apple.rotation.set(u*24,.56,u*-19)
  if(settled)return
  for(let j=0;j<n;j++){
   const {x,z,r,at,h,s}=rocks[j],dt=a-at,u=Math.min(1,Math.max(0,dt/1.61))
   const y=(z<-5.16?-13:r*.59)+h*(1-u*u)
   o.position.set(x+s*(1-u)*4,y,z-3*(1-u))
   o.rotation.set(j+5*u,4*j+2*u,j*.32-3*u)
   o.scale.setScalar(dt<0?.0001:r);o.scale.y*=.74;o.scale.z*=1.39
   o.updateMatrix();chunks.setMatrixAt(j,o.matrix)
  }
  chunks.instanceMatrix.needsUpdate=true;settled=a>11.82
 })
}
export function disaster(v,c){
 let state=50131;const rng=()=>((state=state*16807%2147483647)/2147483647)
 const {scene,root}=v
 const windows=surface.vault.clone()
 for(const m of [windows,c.lamp,c.flux])m.userData.local=true
 root.traverse(o=>{if(o.material===surface.vault)o.material=windows})
 const sun=scene.children.find(o=>o.isDirectionalLight&&o.castShadow)
 const sky=scene.children.find(o=>o.material?.uniforms?.sky)
 const fill=scene.children.find(o=>o.isHemisphereLight)
 const glowSky=glow(root,0xffd392,1,19,-37,36,.56)
 const star=group(root,0,0,-19),shaft=group(star)
 const light=mat(0xfff2bd,true)
 diamond(shaft,light,0,9,0,.72,10,.72)
 for(let i=0;i<6;i++){
  const a=group(shaft);a.rotation.y=pi*i/3
  diamond(a,gold,.74,8.5,0,.261,7.57,.23)
  ring(a,light,0,9,0,1.23,.031,32).scale.y=4.1
 }
 bake(shaft)
 const hit=glow(star,0xffbc50,0,1.66,1,19)
 const quake=glow(root,0xff5727,0,7.74,-17,25)
 const breaks=c.breaks.map(([obj,start,span,down,angle,side])=>{
  const from=obj.position.clone()
  return age=>{
   const f=Math.min(1,Math.max(0,(age-start)/span)),u=f*f
   obj.position.set(from.x+u*side,from.y-u*down,from.z+u*1.53)
   obj.rotation.z=angle*u
   obj.rotation.x=angle*.17*u
  }
 })
 const day=new T.Color(0xaba199),night=new T.Color(0x512d32),amber=new T.Color(0xffdfaf),red=new T.Color(0xff4b20)
 const cityLight=new T.Color(0xffca7d),off=new T.Color(0x261e20)
 const rift=new T.Color(0x84ffff)
 const lamps=root.children.filter(o=>o.isSprite&&o!==glowSky&&o!==quake)
 if(c.fall)rubble(v,c,rng)
 embers(v,c,rng)
 v.animate((t,d)=>{
  const age=c.fall?d.age:-1
  const alarm=c.fall?1:d.siege?ease(d.age/2.6):d.step===3?ease((d.age-2.18)/4):0
  const destruction=d.siege?.24*alarm:ease((age-1.89)/6.05)
  const flash=Math.exp(-(((age-1.93)/.66)**2))
  scene.fog.color.copy(day).lerp(night,alarm);scene.fog.density=.018+.008*alarm+.012*destruction
  scene.environmentIntensity=.38-.31*alarm
  sky.material.uniforms.danger.value=alarm
  sky.material.uniforms.ruin.value=d.siege?.35*alarm:ease((age-2)/2.72)
  sun.position.set(-6,14,6);sun.intensity=3.4-alarm*1.14
  sun.color.copy(amber).lerp(red,alarm)
  fill.intensity=1.12-.71*alarm
  glowSky.material.opacity=.61*(1-alarm)
  windows.emissiveIntensity=1.24*(1-destruction)
  windows.color.setScalar(1-.986*destruction)
  c.lamp.color.copy(cityLight).lerp(off,destruction)
  c.flux.color.copy(rift).lerp(off,ease((age-4.69)/1.35))
  star.visible=alarm>.04
  star.position.y=c.fall?22-22*ease(age/2.18):d.siege?26-18*alarm:26-9*alarm
  star.rotation.y=t*.64
  hit.material.opacity=.83-.69*destruction
  quake.material.opacity=.18*alarm+.92*flash
  if(c.fall){
   breaks.forEach(fn=>fn(age))
   for(let i=0;i<lamps.length;i++)lamps[i].visible=age<5.4+.041*i
   if(age<12&&!v.reduced){
    const look=ease((age-8.34)/2.52)
    v.cam.rotation.x-=.288*look
   }
   if(age<10&&!v.reduced){
    const k=.074*ease((age-1.7)*4)*(1-ease((age-6.08)/3))
    v.cam.position.y+=k*sin(23*age);v.cam.rotation.z+=k*.128*sin(18*age)
   }
  }
 })
}
