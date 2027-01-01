import * as T from 'three'
import {group,mesh,ring,glow,shadow,pi,cos,sin} from '../model.js'
import {facets,limit,lead,drops} from './scale.mjs'
import {elementIcon} from './element-art.mjs'
import {forge,pivot,span,hook,chain} from './balance-model.js'

// A narrow girdle breaks up the highlights between the two pointed ends.
const stone=new T.LatheGeometry([
 new T.Vector2(0,-1),new T.Vector2(.97,-.12),new T.Vector2(1,.05),new T.Vector2(.72,.46),new T.Vector2(0,1)
],6)
const seats=[[0,.18,0],[-.38,.14,0],[.38,.14,0],[-.19,-.23,.048],[.19,-.23,.048],
 [-.19,.17,.29],[.19,.17,.29],[0,-.19,.337],[0,.16,.58]]
function seat(gem,i,count){
 const [x,z,h]=seats[i%9],tier=Math.floor(i/9)
 const squeeze=Math.min(1,1.12/(.8+Math.floor((count-1)/9)*.85))
 gem.scale.set(.18,.225*squeeze,.18)
 gem.position.set(x,(.224+h+tier*.85)*squeeze,z)
 gem.rotation.set(.09*cos(i),i*.73,-x*.64)
}
const colors=Object.fromEntries(Object.entries(facets).map(([tag,color])=>[tag,
 new T.MeshPhongMaterial({color,emissive:new T.Color(color).multiplyScalar(.22),flatShading:true,shininess:16,specular:0xeefaff})]))
const smooth=u=>u*u*(3-2*u)
const clamp=T.MathUtils.clamp

// The scale is a permanent fixture next to the left rail. The table camera
// follows it during settlement, so the cards, chains and candles share depth.
export function balance(desk,canvas){
 const shell=canvas.parentElement,base=group(desk),{axis,trays}=forge(base)
 const bounds=new T.Box3(),aim=new T.Vector3(),eye=new T.Vector3()
 const foot=shadow(base,.06,.017,.34,5.6)
 foot.material.color.set(0x06030e);foot.material.opacity=.98
 const halo=group(base,0,pivot,-.48)
 halo.rotation.z=.31
 const orbit=ring(halo,new T.MeshBasicMaterial({color:0xffdd96,transparent:true,opacity:.64,depthWrite:false}),0,0,0,1.99,.006,120)
 orbit.scale.y=.24
 for(const [x,y] of [[1.6,.28],[-1.96,-.09]])glow(halo,0xffce78,x,y,0,.24,.94)
 function overlay(tag,name){
  const node=document.createElement(tag)
  node.className=name;node.hidden=true
  shell.insertBefore(node,shell.querySelector('#hud'))
  return node
 }
 const caption=overlay('div','balanceCaption')
 const pans=trays.map((tray,side)=>{
  const label=overlay('button','panCount '+(side?'near':'far'))
  label.dataset.do='balance'
  const gleam=glow(tray,0xffffff,0,.18,-.12,1.65,0)
  const shade=shadow(base,0,.012,0,3.2)
  shade.material.color.set(0x08030a)
  return {tray,side,label,gleam,shade,gems:[],flash:-1000}
 })
 const comet=glow(base,0xffffff,0,0,0,1,.9)
 comet.visible=false
 let tilt=0,goal=0,speed=0,last=0,history,focus=0
 const point=new T.Vector3()
 function measure(){
  const diff=pans[0].gems.length-pans[1].gems.length
  goal=clamp(diff/limit,-1,1)*.43
  for(const p of pans){
   p.label.textContent=(p.side?'我 ':'敌 ')+p.gems.length
   p.gems.forEach((gem,i)=>seat(gem,i,p.gems.length))
  }
  return lead(diff)
 }
 function set(piles,instant=false){
  base.visible=!!piles
  if(!piles){history=null;hide();return}
  if(history===piles&&!instant)return
  instant||=!history
  for(const p of pans){
   const row=piles[p.side]
   while(p.gems.length>row.length)p.tray.remove(p.gems.pop())
   row.forEach((tag,i)=>{
    const gem=p.gems[i]??=mesh(p.tray,stone,colors[tag])
    gem.material=colors[tag];gem.visible=true
    if(!instant&&history[p.side][i]!==tag)gem.userData.fall=performance.now()+Math.max(0,i-history[p.side].length)*75
    else delete gem.userData.fall
   })
  }
  history=piles;measure()
  if(instant){tilt=goal;speed=0}
 }
 function flash(p,tag){
  p.flash=performance.now()
  p.gleam.material.color.set(facets[tag])
  p.label.animate([{filter:'brightness(2.3)',scale:1.18},{filter:'none',scale:1}],{duration:290})
 }
 async function settle(stages,reduced,tween,chime){
  if(reduced||!history)return set(stages.at(-1),true)
  const steps=drops(history,stages)
  if(!steps.length)return
  for(const p of pans)for(const gem of p.gems){delete gem.userData.fall;gem.visible=true}
  shell.classList.add('settling')
  caption.textContent=measure()
  await tween(880,u=>{focus=smooth(u)})
  for(const {side,tag,remove} of steps){
   const p=pans[side]
   if(remove){
    for(const gem of p.gems.splice(-remove))p.tray.remove(gem)
    caption.textContent=measure()
    continue
   }
   const gem=mesh(p.tray,stone,colors[tag]),height=1.27
   const j=p.gems.length
   seat(gem,j,j+1)
   const {x,y,z}=gem.position
   let landed=false
   caption.innerHTML='<span style="color:'+facets[tag]+'">'+(tag==='无'?'◇':elementIcon(tag))+(side?'我方':'敌方')+' +1</span><b></b>'
   caption.querySelector('b').textContent=lead(pans[0].gems.length-pans[1].gems.length)
   comet.material.color.set(facets[tag])
   await tween(steps.length>8?345:415,u=>{
    if(u<.73){
     const k=u/.73
     gem.position.set(x*k,y+height*(1-k*k),z*k+.36*(1-k))
     gem.scale.set(.235,.33,.235).multiplyScalar(.55+.65*sin(pi*k)+.18*k)
     gem.rotation.set(.09*cos(j)*k,j*.73+pi*(k-1),.34*sin(pi*k)-x*.64*k)
     comet.position.copy(gem.position).add(p.tray.position)
     comet.position.y+=.14;comet.visible=true
    }else{
     if(!landed){
      landed=true;comet.visible=false
      p.gems.push(gem)
      caption.querySelector('b').textContent=measure()
      flash(p,tag);chime(side)
      speed+=side?-.22:.22
     }
     gem.position.y=y+.094*sin(pi*(u-.73)/.27)
    }
   })
  }
  history=stages.at(-1)
  caption.textContent=measure()
  await tween(390,()=>{})
  await tween(730,u=>{focus=1-smooth(u)})
  shell.classList.remove('settling')
 }
 function animate(t,camera,visible,reduced){
  if(!visible||!history){hide();return}
  const dt=clamp((t-last)*.001,0,.05);last=t
  caption.hidden=focus===0
  caption.style.opacity=focus
  speed+=((goal-tilt)*126-speed*14)*dt
  tilt=reduced?goal:tilt+speed*dt
  axis.rotation.z=tilt
  for(const p of pans){
   const x=(p.side?1:-1)*span
   // The full hook offset rotates with the beam. The chain always hangs down.
   p.tray.position.set(x*cos(tilt)-hook*sin(tilt),pivot+x*sin(tilt)+hook*cos(tilt)-chain,0)
   p.gleam.material.opacity=reduced?0:Math.max(0,1-(t-p.flash)/425)*.79
   // Spell and upkeep damage can arrive outside the locked clash timeline.
   for(const [i,gem] of p.gems.entries())if(gem.userData.fall!=null){
    const u=clamp((t-gem.userData.fall)/310,0,1)
    seat(gem,i,p.gems.length)
    gem.visible=u>0;gem.position.y+=1.1*(1-u*u)
    if(u===1){delete gem.userData.fall;flash(p,history[p.side][i])}
   }
   p.shade.position.x=p.tray.position.x
   p.shade.material.opacity=.66-.19*p.tray.position.y
   point.set(0,-.65,.84-.3*focus)
   p.tray.localToWorld(point).project(camera)
   p.label.hidden=false
   p.label.style.left=(50+point.x*50)+'%'
   p.label.style.top=(50-point.y*50)+'%'
  }
 }
 function resize(ratio){
  // Match the width available outside the rail in the overhead view.
  const half=4.51*Math.max(ratio,1.43)
  const scale=Math.min(.66,(half-4.1)*.137)
  base.scale.setScalar(scale)
  base.position.set(-(.52*half+1.58),.002,.27)
  base.updateWorldMatrix(true,false)
  bounds.min.set(-2.58,0,-.82);bounds.max.set(2.58,4.25,.85)
  bounds.applyMatrix4(base.matrixWorld)
  aim.set(0,1.98,0).applyMatrix4(base.matrixWorld)
  eye.set(0,5.99,9.95).applyMatrix4(base.matrixWorld)
 }
 function frame(position,target,fog){
  if(!focus){fog.near=60;fog.far=100;return}
  // Turn toward the scale first, then lower the eye along a curved path.
  // Reverse the same path before unlocking input on the board.
  target.lerp(aim,focus*(1.88-.88*focus))
  position.lerp(eye,focus)
  position.x+=1.13*sin(pi*focus)
  position.y-=1.13*sin(pi*focus)
  // Keep the nearest cards in view as the far edge recedes into the room.
  fog.near=position.distanceTo(target)+.65+14*(1-focus)**2
  fog.far=fog.near+6.25
 }
 function hide(){caption.hidden=true;for(const p of pans)p.label.hidden=true}
 function pick(ray){return base.visible&&ray.intersectsBox(bounds)}
 return {set,settle,animate,resize,frame,pick,hide}
}
