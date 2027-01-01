import * as T from 'three'
import {group,mesh,cyl,ring,rod,diamond,star,line,bake,glow,mat,shadow,pi,cos,sin} from '../model.js'
import {facets,limit} from './scale.mjs'

const gold=0xf2be65,bronze=0x95521e,black=0x172433,ivory=0xffe199
const flatRing=(g,r,h,w,m)=>{const o=ring(g,m,0,h,0,r,w);o.rotation.x=pi/2;return o}
const stone=new T.OctahedronGeometry(1)
const colors=Object.fromEntries(Object.entries(facets).map(([tag,color])=>[tag,
 new T.MeshPhongMaterial({color,emissive:new T.Color(color).multiplyScalar(.34),flatShading:true,shininess:48,specular:0xffffff})]))

// Both pans hang vertically while their suspension points follow the beam.
// The far garnet pan belongs to the opponent, the near turquoise one to us.
export function balance(desk,canvas){
 const base=group(desk),stand=group(base),axis=group(base,0,2.03,0)
 base.rotation.y=-.34
 const goldLight=mat(0xffdf85,true)
 shadow(base,0,.015,.08,2.8)
 for(const [r,y,h,c] of [[.54,.07,.1,bronze],[.53,.134,.05,gold],[.46,.21,.11,black],[.4,.28,.04,gold],[.29,.33,.09,bronze],[.21,.42,.09,gold],[.11,1.19,1.48,black]]){
  cyl(stand,c,0,y,0,r,h,r+.025,12)
 }
 for(const y of [.52,.62,1.49,1.62,1.82])flatRing(stand,.14,y,.034,gold)
 for(let k=0;k<6;k++){
  const a=k*pi/3
  rod(stand,gold,[.2*cos(a),.4,.2*sin(a)],[.1*cos(a),1.8,.1*sin(a)],.023)
 }
 const crown=group(stand,0,2.03,0)
 crown.rotation.y=.22;crown.rotation.x=-.73
 ring(crown,gold,0,0,.045,.294,.034)
 ring(crown,bronze,0,0,.035,.245,.013)
 star(crown,goldLight,0,0,.105,.262,.33,4,.025)
 diamond(crown,0x55bde3,0,0,.155,.095,.135,.088)
 for(const d of [-1,1]){
  const tip=1.28*d
  line(axis,gold,[[0,0,0],[0,.018,.46*d],[0,-.04,.93*d],[0,.055,tip]],.053)
  line(axis,bronze,[[0,.035,.08*d],[0,.185,.49*d],[0,.078,.91*d],[0,.055,tip]],.032)
  for(const z of [.45,.93,1.28])diamond(axis,gold,0,.053,z*d,.078,.119,.078)
 }
 bake(stand);bake(axis)
 const pans=[0,1].map(side=>{
  const g=group(base),rig=group(g),accent=side?0x4adbc8:0xff755c
  cyl(rig,bronze,0,-.061,0,.61,.13,.38)
  cyl(rig,black,0,.009,0,.595,.028)
  flatRing(rig,.6,.035,.04,gold)
  flatRing(rig,.51,.032,.016,mat(accent,true))
  flatRing(rig,.39,-.128,.024,gold)
  star(rig,bronze,0,.028,0,.365,.35,8,.005).rotation.x=-pi/2
  diamond(rig,accent,0,-.185,0,.075,.115,.075)
  for(let k=0;k<3;k++){
   const a=k*2*pi/3-.56,x=.59*cos(a),z=.59*sin(a)
   rod(rig,gold,[0,1.16,0],[x,.05,z],.013)
   for(let j=0;j<=6;j++)diamond(rig,j%2?bronze:ivory,x*j/6,1.16-j*.185,z*j/6,.023,.033,.023)
  }
  bake(rig)
  const gleam=glow(g,accent,0,.1,0,1.55,.12)
  const label=document.createElement('button')
  label.className='panCount '+(side?'near':'far')
  label.dataset.do='balance'
  label.hidden=true
  canvas.parentElement.insertBefore(label,canvas.parentElement.querySelector('#hud'))
  return {g,side,label,gleam,gems:[],flash:0}
 })
 let tilt=0,goal=0,speed=0,last=0,history
 const point=new T.Vector3()
 function set(piles,instant=false){
  base.visible=!!piles
  if(!piles){history=null;return}
  instant||=!history
  const now=performance.now()
  goal=T.MathUtils.clamp((piles[1].length-piles[0].length)/limit,-1,1)*.398
  if(instant){tilt=goal;speed=0}
  for(const p of pans){
   const row=piles[p.side],old=p.gems.length
   p.label.textContent=(p.side?'我 ':'敌 ')+row.length
   if(old!==row.length&&!instant)p.flash=now
   while(p.gems.length>row.length)p.g.remove(p.gems.pop())
   row.forEach((tag,i)=>{
    const level=Math.floor(i/10),j=i%10,a=j*2.39996+level*1.04,r=.145*Math.sqrt(j)
    const gem=p.gems[i]??=mesh(p.g,stone,colors[tag],r*cos(a),0,r*sin(a))
    gem.material=colors[tag]
    gem.scale.set(.126,.189,.129)
    gem.userData.y=.155+level*.186
    if(instant||i>=old||history?.[p.side]?.[i]!==tag)gem.userData.start=instant?now-900:now+(i-old)*48
   })
  }
  history=piles
 }
 function animate(t,camera,visible,reduced){
  const dt=Math.max(0,Math.min(.04,(t-last)*.001));last=t
  for(const p of pans)p.label.hidden=!visible||!base.visible
  if(!visible||!base.visible)return
  speed+=((goal-tilt)*119-speed*15)*dt
  tilt=reduced?goal:tilt+speed*dt
  axis.rotation.x=tilt
  for(const p of pans){
   const z=(p.side?1:-1)*1.28
   p.g.position.set(0,.92-z*sin(tilt),z*cos(tilt))
   p.g.rotation.x=reduced?0:speed*.03
   p.gleam.material.opacity=.12+(reduced?0:Math.max(0,1-(t-p.flash)/515)*.51)
   p.gems.forEach((o,i)=>{
    const u=reduced?1:Math.min(1,(t-o.userData.start)/340)
    o.visible=u>=0
    const rise=u<.76?1.2*(1-(u/.76)**2):.081*sin((u-.76)/.24*pi)
    o.position.y=o.userData.y+rise
    o.rotation.set(.34*cos(i),i+3*u,.42*sin(i))
   })
   if(p.side)point.set(.66,.045,.04)
   else point.set(0,-.08,.59)
   p.g.localToWorld(point).project(camera)
   p.label.style.left=(50+point.x*50)+'%'
   p.label.style.top=(50-point.y*50)+'%'
  }
 }
 function resize(aspect){
  const half=4.51*Math.max(aspect,1.43)
  base.position.set(-(.5*half+1.61),0,.43)
  base.scale.setScalar(Math.min(1,Math.max(.742,(half-4.1)*.295)))
 }
 return {set,animate,resize,pick(ray){return base.visible&&ray.intersectObject(base,true).length>0},hide(){for(const p of pans)p.label.hidden=true}}
}
