import * as T from 'three'
import {add,group,mesh,box,cyl,ring,sphere,shadow,glow,mat,star,bake,pi,sin,cos,motes} from '../model.js'
import {clashSound,ding} from '../sound.js'
import {ink as elementInk} from './elements.mjs'
import {face,inlay} from './paint.js'
import {balance} from './balance.js'
import {chamber} from './chamber.js'

const gild=0xe1a255,wood=0x4b2515,ink=0x0e151d
export function table(canvas,images,press){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const camera=new T.PerspectiveCamera(31.5,1,.1,100)
 const scene=new T.Scene(),desk=group(scene),ray=new T.Raycaster()
 scene.background=new T.Color(0x100d0e)
 scene.fog=new T.Fog(scene.background,60,100)
 scene.add(new T.HemisphereLight(0xffeed9,0xb68e59,1.7))
 add(scene,new T.DirectionalLight(0xffedd0,2.1),-6,9,4)
 add(scene,new T.DirectionalLight(0x96c4ff,1.3),6,2,5)
 const texture=img=>{
  const tx=new T.Texture(img)
  tx.colorSpace=T.SRGBColorSpace;tx.needsUpdate=true;tx.anisotropy=4;return tx
 }
 function print(gr,img,x,y,z,w,d,alpha=false){
  const m=new T.MeshBasicMaterial({map:texture(img),transparent:alpha,alphaTest:alpha?.05:0})
  const o=mesh(gr,new T.PlaneGeometry(w,d),m,x,y,z);o.rotation.x=-pi/2;return o
 }
 const surface=print(desk,images.table,0,0,-1.1,18.45,13.6)
 box(desk,wood,0,-.34,-1,32,.6,14)
 const scales=balance(desk,canvas)
 const rails=group(desk)
 // A stepped walnut frame surrounds the lowered playing field.
 for(const d of [-1,1]){
  const x=4.055*d
  box(rails,0x281517,x,.052,-1.74,.18,.1,8.82)
  for(const a of [-1,1])box(rails,0xb77b39,x+.073*a,.112,-1.74,.02,.026,8.82)
  for(const z of [-6.11,-3.62,-.52,2.6]){
   const foot=group(rails,x,.13,z)
   cyl(foot,0x7a4528,0,0,0,.136,.098,.155,8)
   cyl(foot,gild,0,.06,0,.12,.033,.13,8)
   cyl(foot,ink,0,.089,0,.084,.03,.09,8)
   star(foot,mat(0xffce73,true),0,.109,0,.068,.34,4,.01).rotation.x=-pi/2
  }
  for(const z of [-6.1,2.63]){
   box(rails,0x462419,d*2,.05,z,4,.1,.17)
   box(rails,0xe1a255,d*2,.108,z,4,.02,.025)
  }
 }
 bake(rails)
 const flames=[]
 const fire=new T.MeshBasicMaterial({color:0xffb133,fog:false})
 const core=new T.MeshBasicMaterial({color:0xfffee0,fog:false})
 function candle(gr,x,z,h,y=0){
  const g=group(gr,x,y,z),fixed=group(g)
  const w=.185+h*.038
  cyl(fixed,wood,0,.07,0,w+.1,.12,w+.15)
  cyl(fixed,gild,0,.145,0,w+.14,.058,w+.1)
  cyl(fixed,0xebbd81,0,h*.5+.16,0,w,h,w+.01)
  cyl(fixed,0xffe5a5,0,h+.16,0,w,.024)
  for(let i=0;i<12;i++){
   const a=i*2.4,d=(1+sin(i*6.67+h*4))*.09+.026
   sphere(fixed,0xffde9e,cos(a)*w,h+.16-d*.72,sin(a)*w,.041,d,.044)
  }
  cyl(fixed,0x481e15,0,h+.216,0,.016,.15)
  bake(fixed)
  const wick=group(g,0,h+.22,0)
  sphere(wick,fire,0,.135,0,.082,.186,.082)
  sphere(wick,core,0,.09,.033,.064,.116,.056)
  const aura=glow(wick,0xff9a28,0,.16,0,2.78,.76)
  glow(wick,0xffdb7c,0,.14,0,.9,1)
  flames.push({wick,aura})
 }
 const sides=group(desk)
 for(const d of [-1,1]){
  const bunch=group(sides,d<0?-6.54:6.24,0,d<0?-5.06:-3.93)
  candle(bunch,0,0,1.25);candle(bunch,.64*d,.12,.79);candle(bunch,-.44*d,.56,.54)
  add(bunch,new T.PointLight(0xffae41,1.25,4),0,1.75,.28)
  glow(bunch,0xff760f,0,.16,0,4.6,.33)
 }
 const drawPile=group(sides,5.87,.015,.95)
 drawPile.rotation.y=-.14
 for(let i=0;i<12;i++){
  box(drawPile,i%2?0x8f5c2d:0xf2c783,0,i*.036,0,1.3,.035,1.8).rotation.y=.016*sin(i)
 }
 print(drawPile,inlay('back'),0,.42,0,1.36,1.84,true)
 const deco=group(desk,0,.055,-.52)
 for(const d of [-1,1]){
  box(deco,gild,2.23*d,0,0,3.93,.014,.018)
  for(let j=0;j<3;j++)box(deco,gild,(4.24+j*.16)*d,0,0,.08-j*.018,.018,.08-j*.018).rotation.y=pi/4
 }
 const seal=group(deco)
 cyl(seal,ink,0,.01,0,.335,.036)
 for(const r of [.27,.34])ring(seal,gild,0,.047,0,r,.014).rotation.x=-pi/2
 star(seal,mat(0xffe4a0,true),0,.062,0,.267,.28,4,.01).rotation.x=-pi/2
 bake(seal)
 glow(seal,0xffb13b,0,.09,0,1.2,.48)
 const slots=[],slotMaps=['base','ok'].map(mode=>texture(inlay(mode)))
 for(let s=0;s<3;s++)for(let i=0;i<4;i++){
  const x=(i-1.5)*2.01,z=[-2.11,1.01,-4.83][s]
  const well=mesh(desk,new T.PlaneGeometry(1.73,2.35),new T.MeshBasicMaterial({map:slotMaps[0],transparent:true}),x,.022,z)
  well.rotation.x=-pi/2
  const card=group(desk,x,.05,z)
  box(card,0x251621,0,.024,0,1.62,.068,2.19)
  box(card,gild,0,.069,0,1.608,.022,2.183)
  const shade=shadow(desk,x+.079,.034,z+.12,3.15)
  shade.material.color.set(0x020206);shade.material.opacity=.94
  const pic=mesh(card,new T.PlaneGeometry(1.675,2.263),new T.MeshBasicMaterial({alphaTest:.35}),0,.084,0)
  pic.rotation.x=-pi/2
  const scale=[.88,.94,.57][s]
  const stretch=[1.19,1.15,1.28][s]
  well.scale.set(scale,scale*stretch,1);card.scale.set(scale,scale,scale*stretch)
  if(s===2){
   well.material.color.set(0x9ebada)
   box(desk,mat(0xf6ce7e,true),x,.036,z+.945,.114,.008,.114).rotation.y=pi/4
  }
  slots.push({well,card,shade,pic,x,z,s,i,scale,stretch})
 }
 const dust=motes(desk,98,8,2.1,5,0xffda84)
 // A single timeline drives the visible card and the settlement close-up.
 // Limit big frame jumps so a slow device cannot skip contact or a landing.
 let vault,view=-2,g,travel,locked=false,advance,attacker,drive=0,lift=0
 function tween(duration,frame){
  return new Promise(resolve=>{
   let elapsed=0,prev=performance.now()
   advance=t=>{
    elapsed+=Math.max(0,Math.min(80,t-prev));prev=t
    frame(Math.min(elapsed/duration,1))
    if(elapsed>=duration){advance=null;resolve()}
   }
  })
 }
 const wake=group(desk)
 for(const d of [-1,1]){
  const light=glow(wake,0xffffff,d*.61,0,0,1,.8)
  light.scale.set(.58,2.9,1)
 }
 const pulse=glow(wake,0xffce73,0,0,0,3.15,.58)
 const look=new T.Vector3(),endEye=new T.Vector3(),endLook=new T.Vector3()
 let ratio=1.77
 function destination(){
  const dist=16*Math.max(1,1.43/ratio)
  if(view===-2){
   endLook.set(0,0,0);endEye.set(0,dist*.762,dist*Math.sqrt(1-.762**2))
  }else if(view===-1){
   const z=18/ratio/.56
   endLook.set(0,2.9,-12);endEye.set(0,4.9,z-12)
  }else{
   const x=vault.offset(view)+Math.min(2.05,1.07*ratio)
   endLook.set(x,3,-12);endEye.set(x-.42,3.56,-12+Math.max(9,12/ratio))
  }
 }
 function snap(){
  camera.position.copy(endEye);look.copy(endLook)
  if(view===-2)scales.frame(camera.position,look,scene.fog)
  camera.lookAt(look);camera.updateMatrixWorld()
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  ratio=w/h;camera.aspect=ratio
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,2400/w))
  renderer.setSize(w,h,false)
  sides.scale.x=Math.max(.8,Math.min(ratio/1.77,1.16))
  surface.scale.x=Math.max(.98,ratio/1.48)
  scales.resize(ratio)
  destination();travel=null;snap()
 }
 new ResizeObserver(resize).observe(canvas);resize()
 function update(state,mode,targets=[],flash=-1){
  scales.set(state.fight.pans,state.reduced||g?.fight!==state.fight)
  g=state
  if(mode!==view){
   if(!vault)vault=chamber(scene,images,candle)
   view=mode;destination()
   travel={start:performance.now(),eye:camera.position.clone(),look:look.clone()}
  }
  if(view!==-2)vault.update(g,view,flash)
  // Track unit identity across lanes. A move keeps its card and statuses,
  // while a newly deployed card enters from its own side of the table.
  const previous=new Map(slots.filter(o=>o.unit).map(o=>[o.unit,o]))
  for(const slot of slots){
   const {well,card,pic,s,i}=slot
   const unit=[g.fight.theirs,g.fight.ours,g.fight.queue][s][i]
   if(unit!==slot.unit){
    const origin=previous.get(unit)
    slot.offset=origin?.s===s?origin.x-slot.x:0
    slot.arrival=performance.now()
    slot.unit=unit
   }
   well.material.map=slotMaps[+targets.includes(s*4+i)]
   card.visible=slot.shade.visible=!!unit
   card.userData.still=!!unit?.frozen
   if(unit){
    const cv=face(unit,true,unit.arrived===g.fight.turn)
    if(pic.material.map?.image!==cv){
     pic.material.map?.dispose();pic.material.map=texture(cv);pic.material.needsUpdate=true
    }
    pic.material.color.set(s===2&&g.fight.theirs[i]?0xc6b8d4:targets.includes(s*4+i)?0xffbca9:0xffffff)
   }
  }
 }
 function locate(e){
  if(!g||locked||travel&&!g.reduced)return -1
  const r=canvas.getBoundingClientRect()
  let u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height
  if(innerHeight>innerWidth)[u,v]=[v,1-u]
  ray.setFromCamera({x:u*2-1,y:1-v*2},camera)
  if(view!==-2)return vault.pick(ray.ray,view)
  const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-.06),new T.Vector3())
  if(!p)return -1
  if(scales.pick(ray.ray))return 13
  if(Math.abs(p.x-5.87*sides.scale.x)<.88&&Math.abs(p.z-.95)<1.16)return 8
  const slot=slots.findIndex(o=>Math.abs(o.x-p.x)<.96&&Math.abs(o.z-p.z)<1.29*o.scale*o.stretch)
  return slot>=8?slot+1:slot
 }
 canvas.addEventListener('click',e=>{const i=locate(e);if(i>=0)press(i);else if(view===-2)press(-1)})
 canvas.addEventListener('pointermove',e=>{canvas.style.cursor=locate(e)>=0?'pointer':'default'})
 let last=-100,paused=false
 renderer.setAnimationLoop(t=>{
  if(!g||paused||document.hidden)return
  if(!travel&&!locked&&t-last<(g.reduced?70:28))return
  last=t
  advance?.(t)
  if(travel){
   const f=g.reduced?1:Math.min(1,Math.max(0,(t-travel.start)/740)),k=f*f*(3-2*f)
   camera.position.lerpVectors(travel.eye,endEye,k);look.lerpVectors(travel.look,endLook,k)
   camera.lookAt(look)
   if(f===1)travel=null
  }else if(locked&&view===-2)snap()
  if(vault)vault.room.visible=!!travel||view!==-2
  desk.visible=!!travel||view===-2
  const time=g.reduced?0:t*.001
  dust(time)
  flames.forEach(({aura,wick},i)=>{
   const wave=sin(time*9+i*12)*.08+cos(time*16+i)*.053
   aura.material.opacity=.69+wave;wick.rotation.z=wave;wick.scale.y=1+wave
  })
  wake.visible=!!attacker&&lift>0
  for(const slot of slots)if(slot.card.visible){
   const {card,shade,x,z,s,arrival,offset,hit=-1000}=slot
   const u=g.reduced?1:Math.min(1,Math.max(0,(t-arrival)/310))
   const slide=offset?0:(1-u)**2
   const arc=offset?sin(pi*u):0
   const moving=slot===attacker,dir=s?1:-1
   const recoil=g.reduced||moving?0:Math.max(0,1-Math.max(0,t-hit)/255)**2
   const rush=moving?drive:0,height=moving?lift:0
   card.position.x=x+offset*(1-u*u*(3-2*u))
   card.position.z=z+dir*(slide*1.12-rush+recoil*.66)
   card.position.y=.045+slide*.62+height+arc*(offset>0?.24:.56)+recoil*.23
   card.rotation.x=dir*(slide*.28+height*.31-rush*.104+recoil*.34)
   card.rotation.z=recoil*sin((t-hit)*.067)*.12+height*.09*dir
   shade.position.z=card.position.z+.12+height*.33
   shade.material.opacity=.94-height*.4
   if(moving){
    wake.position.set(x,.08,card.position.z+dir*.48)
    pulse.material.opacity=height*.85
    for(const light of wake.children)light.material.color.set(attacker.tint)
   }
  }
  scales.animate(t,camera,!travel&&view===-2,g.reduced)
  renderer.render(scene,camera)
 })
 function float(slot,text,cls,color){
  const pt=new T.Vector3(slot.x,.25,slot.z).project(camera)
  const pulse=document.createElement('div')
  pulse.className='impact '+cls
  pulse.style.left=(.5+.5*pt.x)*100+'%'
  pulse.style.top=(.5-.5*pt.y)*100+'%'
  if(color)pulse.style.color=color
  pulse.textContent=text
  canvas.parentElement.append(pulse)
  setTimeout(()=>pulse.remove(),cls==='reaction'?1250:g.reduced?510:720)
 }
 function react(events=[],step=0,lane){
  for(const {side,i,tag,text,step:phase} of events)if(phase===step&&i>=0&&(lane==null||i===lane))
   float(slots[side*4+i],text,'reaction',elementInk[tag])
 }
 function land(i,side,tag){
  burst(slots[side*4+i],elementInk[tag]||'#ffda92',false,false,true)
 }
 function burst(slot,color,broken=false,direct=false,landing=false){
  if(!landing)slot.hit=performance.now()
  const pt=new T.Vector3(slot.x,.25,slot.z).project(camera)
  const fx=document.createElement('div')
  fx.className='impactFx'+(landing?' landing':broken?' shatter':direct?' direct':'')+(g.reduced?' quick':'')
  fx.style.cssText='left:'+(.5+.5*pt.x)*100+'%;top:'+(.5-.5*pt.y)*100+'%;color:'+color
  fx.dataset.slot=slot.s*4+slot.i
  canvas.parentElement.append(fx)
  function piece(cls,a,z,ms){
   const node=document.createElement('i');node.className=cls;fx.append(node)
   const start='translate(-50%,-50%) '+a,end='translate(-50%,-50%) '+z
   if(g.reduced){
    node.style.transform=end
    return
   }
   node.animate([{transform:start,opacity:1},{transform:end,opacity:0}],{duration:ms,delay:landing?115:0,easing:'cubic-bezier(.16,.68,.35,1)',fill:'both'})
  }
  if(landing)piece('seal','scale(.74)','scale(1.2)',420)
  else{
   piece('ring','scale(.19)','scale('+(broken||direct?1.54:1)+')',370)
   for(const d of [28,-46])piece('slash','rotate('+d+'deg) scaleX(.15)','rotate('+d+'deg) scaleX(1)',275)
  }
  const count=broken?18:g.reduced?0:landing?8:11
  for(let k=0;k<count;k++){
   const a='rotate('+(360*k/count+Math.random()*15)+'deg)'
   const fragment=broken&&k%2
   const distance=landing?7+Math.random()*4:6+Math.random()*10
   piece(fragment?'fragment':'spark',a+(landing?' translateY(5cqh)':''),a+' translateY('+distance+'cqh) rotate('+(fragment?145:0)+'deg) scale(.48)',300+Math.random()*230)
  }
  setTimeout(()=>fx.remove(),g.reduced?360:660)
 }
 function punch(force){
  if(g.reduced)return
  const k=Math.min(force,6)
  canvas.animate([{transform:'scale(1.012) translate('+k+'px,-2px)'},{transform:'scale(1.016) translate(-'+k+'px,2px)'},{transform:'scale(1.006) translate(1px,-1px)'},{transform:'none'}],{duration:165})
 }
 function hits(list,side=0,kind='impact'){
  let max=0,tag='',broken=false,direct=false
  for(const h of list){
   const slot=slots[side*4+h.i],color=elementInk[h.tag]||(side?'#ff7962':'#ffd389')
   if(h.broken){
    slot.card.visible=slot.shade.visible=false
    if(!h.n)burst(slot,color,true)
   }
   if(!h.n&&!h.heal&&!h.place)continue
   if(h.n>max){max=h.n;tag=h.tag}
   broken||=h.broken;direct||=h.direct
   burst(slot,color,h.broken,h.direct)
   if(h.hp&&slot.unit&&!g.reduced){
    const cv=face({...slot.unit,hp:h.hp},true,slot.unit.arrived===g.fight.turn)
    slot.pic.material.map.dispose();slot.pic.material.map=texture(cv)
   }
   const pending=h.direct&&g.fight.pans
   if(!h.place)float(slot,h.heal?'+1':h.blocked?'护盾':pending?'直击':'−'+h.n,pending?'pending':side?'red':'',h.heal?'#85ffe3':color)
  }
  if(!max&&kind!=='divine')return
  if(direct&&!g.reduced){
   const bar=canvas.parentElement.querySelector(side?'.hero .avatar':'.enemy .avatar')
   bar?.animate([{filter:'brightness(2.8)',transform:'scale(1.11)'},{transform:'translateX(-.5cqh)'},{transform:'translateX(.4cqh)'},{filter:'none',transform:'none'}],{duration:275})
  }
  punch(kind==='divine'?6:max)
  if(!g.muted)clashSound(direct?'direct':kind,max,tag,broken)
 }
 function strike({side,i,tag,hits:list},events){
  const contact=()=>{
   hits(list,side,events.some(r=>r.step===side+1&&r.i===i)?'reaction':'impact')
   react(events,side+1,i)
  }
  if(g.reduced){contact();return}
  if(!g.muted)clashSound('swing')
  attacker=slots[(1-side)*4+i]
  attacker.tint=elementInk[tag]||'#ffe095'
  const reach=list.some(h=>h.direct)?3.21:2.07
  let hit=false
  return tween(495,u=>{
   // Pull back, accelerate through the lane, stop on contact, then spring home.
   if(u<.22){
    const k=sin(pi*.5*u/.22)
    drive=-.37*k;lift=.48*k
   }else if(u<.48){
    const k=(u-.22)/.26
    drive=-.37+(reach+.37)*k*k;lift=.48+.32*sin(k*pi)-.16*k
   }else{
    const k=Math.max(0,(u-.60)/.4)
    drive=reach*(1-k)**2;lift=.32*(1-k)+.4*sin(k*pi)
    if(!hit){hit=true;contact()}
   }
   if(u===1)attacker=null
  })
 }
 return {
  update,hits,land,react,strike,locate,
  weigh(pans){scales.set(pans,g.reduced)},
  settle(stages){return scales.settle(stages,g.reduced,tween,side=>{if(!g.muted)ding(side?690:870,.21,.091)})},
  pause(value){paused=value;if(paused)scales.hide();else resize()},
  lock(){locked=true},release(){locked=false}
 }
}
