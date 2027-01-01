import * as T from 'three'
import {add,group,mesh,ring,glow,canvasMap,pi,cos,sin} from '../model.js'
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

// A dedicated projection keeps the hanging chains vertical even on the
// overhead board. The very same model moves forward for the tally.
export function balance(canvas){
 const shell=canvas.parentElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,.5,-.5,.1,15)
 camera.position.z=8
 scene.add(new T.HemisphereLight(0xfffaff,0xb3c9ef,1.53))
 add(scene,new T.DirectionalLight(0xfff1d2,2.32),-4,7,4)
 add(scene,new T.DirectionalLight(0xa4dfff,1.28),5,3,-4)
 const base=group(scene),{axis,trays}=forge(base)
 base.rotation.x=.215
 const backdrop=canvasMap(512,512,c=>{
  const gradient=c.createRadialGradient(256,211,5,256,216,310)
  gradient.addColorStop(0,'#244772');gradient.addColorStop(.5,'#0d233c');gradient.addColorStop(1,'#030814')
  c.fillStyle=gradient;c.fillRect(0,0,512,512)
 })
 const veil=mesh(scene,new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:backdrop,transparent:true,depthWrite:false}),0,0,-2)
 veil.renderOrder=-2
 const halo=group(base,0,pivot,-.48)
 halo.rotation.z=.31
 const orbit=ring(halo,new T.MeshBasicMaterial({color:0xffdd96,transparent:true}),0,0,0,1.99,.006,120)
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
  return {tray,side,label,gleam,gems:[],flash:-1000}
 })
 const comet=glow(base,0xffffff,0,0,0,1,.9)
 comet.visible=false
 let tilt=0,goal=0,speed=0,last=0,history,focus=0,aspect=1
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
  await tween(335,u=>{focus=smooth(u)})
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
  await tween(295,u=>{focus=1-smooth(u)})
  shell.classList.remove('settling')
 }
 function draw(renderer,t,visible,reduced){
  if(!visible||!history){hide();return}
  const dt=clamp((t-last)*.001,0,.05);last=t
  const w=Math.min(.39,aspect*(aspect<1.5 ? .17 : .195))
  base.scale.setScalar((w+(.958-w)*focus)/5.24)
  base.position.set((.108-.5)*aspect*(1-focus),.06-.039*focus-2.05*base.scale.x,0)
  veil.visible=focus>0;veil.material.opacity=focus*.925
  halo.visible=focus>0;orbit.material.opacity=focus*.63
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
   point.set(0,-.67,0)
   p.tray.localToWorld(point).project(camera)
   p.label.hidden=false
   p.label.style.left=(50+point.x*50)+'%'
   p.label.style.top=(50-point.y*50)+'%'
  }
  renderer.autoClear=false;renderer.clearDepth()
  renderer.render(scene,camera)
  renderer.autoClear=true
 }
 function resize(ratio){
  aspect=ratio;camera.left=-ratio/2;camera.right=ratio/2
  camera.updateProjectionMatrix();veil.scale.x=ratio
 }
 function hide(){caption.hidden=true;for(const p of pans)p.label.hidden=true}
 function pick(u,v){
  return !!history&&Math.abs((u-.108)*aspect)<2.62*base.scale.x&&Math.abs(v-.44)<2.24*base.scale.y
 }
 return {set,settle,draw,resize,pick,hide}
}
