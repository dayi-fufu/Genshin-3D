import * as T from 'three'
import {mesh,group,bake,line,blade,flower,box,cyl,ring,rod,diamond,star,metal,stone,gold,dark,blue,mat,glow,lights,motes,pi,tau,sin,cos} from './model.js'
import {column,mandala} from './world.js'
import {trailing,windowBay,spire,surface,filigree} from './detail.js'
import {colors} from './rules.mjs'
import {token,shine} from './objects.js'
import {mechanism,keyModel} from './mechanisms.js'
import {retainers,stationCards} from './journey.mjs'
import {cards} from './duel/rules.mjs'
import {gods} from './chapters.js'
import {first,gifts} from './chain.mjs'
import {land,sites,districts,fieldObjects,goal,searching,walkable,ground,stepPlayer,prepareField,distance,pathTo,opened} from './field.mjs'
import {landscape,changingGround,scenery,prop} from './terrain.js'

const clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const turn=a=>Math.atan2(sin(a),cos(a))
function atmosphere(v){
 const {scene,tex}=v
 const sun=lights(scene)
 Object.assign(sun.shadow.camera,{left:-50,right:50,top:49,bottom:-49,far:169})
 sun.position.set(-34,72,-32)
 sun.shadow.camera.updateProjectionMatrix()
 scene.fog=new T.FogExp2(0xab785d,.018)
 const skies=[tex.sanctum,tex.fold,tex.grove,tex.moon]
 const u={a:{value:skies[0]},b:{value:skies[0]},fade:{value:0},yaw:{value:0},time:{value:0}}
 // Sky and the rippling lake use the same angular coordinates and linear-light crossfade.
 function pano(water){
  return new T.ShaderMaterial({uniforms:u,side:water?T.FrontSide:T.BackSide,depthWrite:water,
   vertexShader:'varying vec3 pos;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`
    varying vec3 pos;
    uniform float fade,yaw,time;
    uniform sampler2D a,b;
    void main(){
     vec3 ray=normalize(pos-cameraPosition);
     #ifdef LAKE
     vec2 w=pos.xz;
     float ripple=sin(w.x*6.+w.y*9.+time*1.6)*sin(w.y*23.+w.x*4.-time*1.7)+.55*sin(w.y*41.+w.x*19.+time);
     ray.y=-ray.y+.022*ripple*smoothstep(.025,.13,-ray.y);
     #endif
     float x=.42-(atan(ray.x,ray.z)+yaw)*.63661977;
     float y=asin(clamp(ray.y,-1.,1.))*.82;
     vec2 uv=vec2(1.-abs(mod(x,2.)-1.),.49+clamp(y,-.49,.49));
     vec3 c=mix(texture2D(a,uv).rgb,texture2D(b,uv).rgb,fade);
     c=mix(c,vec3(.06,.079,.11),smoothstep(.41,.86,abs(y)));
     c=mix(c,mix(texture2D(a,vec2(uv.x,.514)).rgb,texture2D(b,vec2(uv.x,.514)).rgb,fade)*.68+.036,1.-smoothstep(.0,.084,abs(y)));
     #ifdef LAKE
     c=mix(c,vec3(.017,.063,.086)+.009*sin(3.*length(w)+ripple*.37-time),smoothstep(.25,.71,ray.y));
     c=mix(c,c*vec3(.51,.63,.77)+vec3(.009,.021,.03)+pow(max(.0,ripple*.68),10.)*.17,smoothstep(.029,.168,ray.y));
     #endif
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`,defines:water?{LAKE:1}:{}})
 }
 const dome=mesh(scene,new T.SphereGeometry(112,48,32),pano(false))
 dome.renderOrder=-10
 v.water=pano(true)
 mesh(scene,new T.CircleGeometry(160,96),v.water,0,-5.88,0).rotation.x=-pi/2
 const haze=[0xbe8369,0x6495ae,0x8bafa0,0x84729c].map(c=>new T.Color(c))
 const beam=[0xffcc89,0xaceafa,0xffedb4,0xd5beff].map(c=>new T.Color(c))
 return (t,angle,season)=>{
  let i=Math.floor(season),j=Math.min(i+1,3),f=season-i
  u.a.value=skies[i];u.b.value=skies[j];u.fade.value=f;u.yaw.value=angle-.108*sin(angle*4);u.time.value=t
  dome.position.copy(v.cam.position)
  scene.fog.color.copy(haze[i]).lerp(haze[j],f)
  if(v.weaving){scene.fog.density=.031;scene.fog.color.setHex(0x211937)}
  sun.color.copy(beam[i]).lerp(beam[j],f)
 }
}

// Regional ornament on the bell tower, high observatory and tomb.
function borders(g,theme,s){
 const ink=mat(colors[theme],true)
 const x=s*4
 if(theme===0){
  for(let j=0;j<3;j++){
   const radius=[1.82,1.17,.64][j]
   const q=group(g,x+s*[.74,.21,.47][j],[3.5,1.17,5.76][j],-.89)
   q.rotation.y=-s*.46
   filigree(q,0,0,0,radius,36)
   for(let i=0;i<32;i++){
    let z=group(q);z.rotation.z=i*pi/16
    box(z,metal,0,radius,0,.109,.21,.17)
   }
  }
 }else if(theme===1){
  for(let j=0;j<11;j++){
   let u=sin(j*4.73+s),r=.078+.096*(1+sin(j*4.25))
   let a=group(g,x+s*(.54*u+.13),j%2?.65+r:5.78-r*4-.51*u,.71*cos(j*3))
   a.rotation.z=.36*u
   diamond(a,blue,0,0,0,r,r*5,r)
   for(let b of [-1,1])for(let t of [-1,1])rod(a,t>0?metal:ink,[0,b*r*5,0],[r*t,0,0],.012,4)
   diamond(a,ink,0,0,r,.041,.21,.023)
  }
 }else if(theme===2){
  for(let j=0;j<5;j++){
   const a=j*1.26
   line(g,j%2?0x413225:0x493f29,Array.from({length:14},(_,k)=>[x+s*(.36+.49*sin(a+k*.65)),k*.52,.5*cos(a+k*.65)-.34]),.055+.033*j)
  }
  for(let j=0;j<7;j++){
   let y=.48+j*.78
   trailing(g,x+s*.47,y+.9,.63,1.93,1.39,-.4*s)
   for(let k=0;k<6;k++){
    const a=k*2.4+j,b=group(g,x+.31*sin(a),y+.28*sin(a),.94+.19*cos(a))
    b.rotation.set(.43*cos(a),a,.86*cos(a))
    blade(b,[0x345326,0x58733a,0x4e632e][k%3],0,0,0,.109,.53+.22*sin(a),.39)
    if(k===2)flower(b,0,.51,.2,0xffc481).scale.setScalar(.22)
   }
  }
 }else{
  for(let j=0;j<4;j++){
   const px=x+s*(.45-.37*j),y=1.87+j*.44+.89*sin(j*3.81+s)
   for(let k=0;k<29;k++){
    const l=y+k*.145
    if(l>6.8)break
    ring(g,metal,px,l,.13,.092,.018,9).rotation.y=k%2?.23:1.22
   }
   for(const side of [-1,1])cyl(g,metal,px,y-.34+.26*side,.13,side>0?.09:.25,.16,side>0?.25:.09,6)
   diamond(g,ink,px,y-.34,.13,.106,.22,.106)
   for(let b of [-1,1])rod(g,gold,[px+b*.21,y-.09,.13],[px+b*.21,y-.62,.13],.017)
  }
 }
}
function shafts(g,c){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{color:{value:new T.Color(colors[c])}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
   varying vec2 v;uniform vec3 color;
   void main(){
    float u=v.x-.32*(v.y-.5);
    float shade=pow(max(0.,1.-abs(2.*u-1.)),3.);
    float stripes=.48+.21*sin(76.*u)+.12*sin(192.*u+.8)+.06*sin(488.*u);
    gl_FragColor=vec4(color,.29*shade*stripes*smoothstep(0.,.46,v.y));
    #include <colorspace_fragment>
   }`})
 const p=mesh(g,new T.PlaneGeometry(6,8),material,-1.39,3.45,1.02)
 p.rotation.z=.66
}
function arcade(theme){
 const g=group(new T.Group()),tint=mat(colors[theme],true)
 box(g,dark,0,-.48,-.4,10,.86,7)
 for(let i=0;i<3;i++){
  const w=8.6-i*.55
  box(g,i===2?blue:stone,0,.075+i*.145,-.67-i*.15,w,.15,4.6-i*.28)
  box(g,metal,0,.117+i*.145,1.64-i*.29,w,.036,.05)
 }
 cyl(g,blue,0,.32,-.54,3.18,.24,3.28,64)
 mandala(g,0,.45,-.54,3.11)
 for(const s of [-1,1]){
  borders(g,theme,s)
  column(g,4.43*s,.01,-1.74,6.8,.437)
  column(g,5.22*s,0,.66,5.62,.32)
  spire(g,4.43*s,6.83,-1.74,3.17,.58,blue)
  windowBay(g,5.16*s,3.07,-.67,2.39,5.91,-s*1.78)
  for(let j=0;j<3;j++){
   const x=(3.68+j*.49)*s,z=.8+.45*j
   cyl(g,dark,x,.62,z,.26,.73,.39,8)
   cyl(g,metal,x,1.01,z,.3,.08,.33,8)
   diamond(g,tint,x,1.35,z,.102,.37,.102)
   for(let l of [-1,1])rod(g,gold,[x+l*.24,1.07,z],[x,1.84,z],.018)
  }
  for(let j=0;j<4;j++){
   const x=s*(4.67-.46*j),h=.53+(j*7+theme)%4*.45
   rod(g,metal,[x,6.75,-1.48],[x,5.85-h,-1.48],.014)
   diamond(g,gold,x,5.85-h,-1.48,.074,.28,.068)
   diamond(g,tint,x,5.85-h,-1.4,.03,.13,.03)
  }
  trailing(g,s*4.37,6.52,-1.14,3.33,theme===2?4.3:2.44,.09*s,theme===0)
  trailing(g,s*5.11,5.68,1.09,2.39,theme===2?4.6:2.88,0,theme===0)
  trailing(g,s*3.11,.47,1.17,2.1,.85,0,theme===0)
 }
 for(const [r,m,w] of [[4.4,stone,.31],[4.08,metal,.055],[3.91,gold,.026],[4.64,metal,.05]]){
  ring(g,m,0,3.39,-1.75,r,w,64,pi)
 }
 for(let i=0;i<=32;i++){
  const p=group(g,0,3.39,-1.68);p.rotation.z=(i-16)*pi/32
  diamond(p,i%4?metal:gold,0,4,0,.085,i%4?.16:.41,.09)
  if(i%4===0)diamond(p,tint,0,4,.086,.04,.14,.04)
 }
 return bake(g,true)
}
// A floating mask guards the physical quest item until its contract is won.
export function guardian(model,i,animate){
 const mask=group(model,0,2.93,-1.65),rune=mat(colors[i],true)
 // Leave the clock's suspended pendulum visible next to its sentinel.
 if(i===0){mask.position.set(-1.08,2.49,-.9);mask.scale.setScalar(.63)}
 const base=mask.position.y
 const halo=group(mask,0,0,-.16)
 ring(halo,gold,0,0,0,.86,.03)
 for(let n=0;n<4+i;n++){
  const a=group(halo)
  a.rotation.z=n*tau/(4+i)
  diamond(a,rune,0,.84,0,.069,.18,.072)
 }
 diamond(mask,dark,0,0,0,.56,.8,.29)
 diamond(mask,metal,0,-.28,.12,.27,.55,.18)
 diamond(mask,rune,0,.33,.22,.095,.21,.06)
 for(const side of [-1,1]){
  const wing=group(mask)
  wing.scale.x=side
  diamond(wing,gold,.45,.31,.04,.16,.66,.14).rotation.z=-.48
  diamond(wing,rune,.19,0,.27,.15,.036,.044).rotation.z=.39
  for(let n=0;n<3;n++){
   diamond(wing,n===1?gold:metal,.84+.1*n,-.37+.21*n,0,.1,.46+.14*n,.11).rotation.z=-1.14+.18*n
  }
 }
 glow(mask,colors[i],0,0,-.2,3,.5)
 animate(t=>{
  mask.position.y=base+.082*sin(t*2+i)
  halo.rotation.z=t*.33
  mask.rotation.y=.28*sin(t+i)
 })
}
export function sanctuary(v,s,loom){
 const {root,scene,pin,animate,cam}=v,air=atmosphere(v)
 const d=s.k==='weave'?{stage:12,past:s.d.past}:s.d
 prepareField(d)
 landscape(root)
 const change=changingGround(root,v.water)
 const sparks=motes(group(root,0,-2,0),3900,42,14,45,0xffdc90)
 const heart=group(root,0,4,1.5),atlas=group(heart)
 for(let i=0;i<4;i++){
  const r=group(atlas);r.rotation.y=i*pi/4
  filigree(r,0,0,0,2.57+i*.18,36)
 }
 bake(atlas)
 star(heart,shine,0,0,0,1.28,.21,8,.36);glow(heart,0xffc273,0,0,0,6,.7)
 const key=new T.PointLight(0xffbe73,9,8,1.8);scene.add(key)
 const props=fieldObjects.map(o=>{
  const model=prop(root,o)
  pin(o.id,group(model,0,1.8,0),o.label,'mechanic',.48)
  const control=v.pins.at(-1)
  if(s.journey&&o.kind==='key'){
   guardian(model,o.i,animate)
   control.label='挑战 · '+retainers[o.i].name
  }
  control.disabled=true
  return {o,model,control}
 })
 const banks=sites.map(o=>{
  const i=o.i,c=Math.floor(i/3),y=land.find(([l,r,t,b])=>o.x>=l&&o.x<=r&&o.z>=t&&o.z<=b)[4]
  const base=group(root,o.x,y,o.z);base.rotation.y=o.yaw
  const bank=group(base,0,0,-7)
  if([2,5,11].includes(i))bank.add(arcade(c))
  else scenery(bank,i)
  shafts(bank,c)
  const device=group(bank,0,2.29,0),controls=[]
  const bind=(id,anchor,label)=>{
   pin('m'+i+'-'+id,anchor,label,'mechanic',.44)
   const p=v.pins.at(-1);p.disabled=true;controls.push(p)
   return p
  }
  const update=mechanism(device,i,bind)
  const prize=group(bank,0,2.33,1.44)
  if(i%3===2)token(prize,c,0,0,0,.81)
  else keyModel(prize,i,mat(colors[c],true))
  glow(prize,colors[c],0,0,.3,3.1,.61)
  const collect=bind('take',group(bank,0,1.77,1.56),'取走 · '+gifts[i])
  const light=group(bank,0,2.3,1.38)
  const beacon=group(base,0,.07,0)
  ring(beacon,mat(colors[c],true),0,0,0,1.53,.03).rotation.x=pi/2
  glow(beacon,colors[c],0,.32,0,2.5,.5)
  return {o,bank,device,prize,controls,update,collect,light,beacon,initial:first(i)}
 })
 let season=Math.min(3,Math.floor(d.stage/3)),rise=0,route=[],initial=true
 const center=group(root,0,3.6,0),loomTicks=[]
 function startLoom(){
  v.walk=false;v.weaving=true;v.overview=false;season=3;heart.visible=false
  if(!loomTicks.length){
   v.pins.length=0
   loom({...v,root:center,animate:f=>loomTicks.push(f)})
  }
  center.scale.setScalar(Math.min(1,cam.aspect/1.34))
  cam.fov=40;cam.updateProjectionMatrix()
 }
 const map=group(root),labels=[]
 const here=group(map),target=group(map)
 diamond(here,shine,0,2,0,.97,3,.97)
 ring(here,shine,0,.14,0,2.15,.16).rotation.x=pi/2
 glow(here,0xffe293,0,2,0,10)
 ring(target,mat(0x97ffff,true),0,.31,0,2.38,.18).rotation.x=pi/2
 for(const [i,[x,z]] of [[-29,-3],[0,-30],[33,-9],[13,35]].entries()){
  pin('area'+i,group(map,x,7,z),districts[i],'label')
  labels.push(v.pins.at(-1))
 }
 const eye=new T.Vector3(),look=new T.Quaternion()
 function survey(dt,t){
  rise=clamp(rise+(v.overview?1:-1)*dt*1.55,0,1)
  map.visible=rise>.65
  labels.forEach(p=>p.disabled=rise<.98)
  if(!rise){scene.fog.density=.019;return}
  const f=rise*rise*(3-2*rise),p=v.player,g=goal(d)
  const height=Math.max(64,59/Math.min(1,cam.aspect))/Math.tan(cam.fov*pi/360)
  cam.position.lerp(eye.set(0,height,5+height*.18),f)
  cam.quaternion.slerp(look.setFromEuler(new T.Euler(-Math.atan2(1,.18),0,0)),f)
  scene.fog.density=.019-.017*f
  here.position.set(p.x,p.y,p.z);here.rotation.y=t
  const search=searching(d)
  target.scale.setScalar(search?3.6:1)
  target.position.set(g.x+(search?2.4*cos(g.x):0),ground(d,g.x,g.z)+1,g.z+(search?2.7*sin(g.z):0))
 }
 function mapWalk(x,y){
  if(!v.overview||rise<.98)return false
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),cam)
  for(let h=6;h>=-4;h-=.2){
   const dest=ray.ray.at((h-ray.ray.origin.y)/ray.ray.direction.y,new T.Vector3())
   const level=ground(d,dest.x,dest.z)
   if(level===null||Math.abs(level-h)>.12||!walkable(d,dest.x,dest.z))continue
   return follow({x:dest.x,z:dest.z,yaw:v.player.yaw})
  }
  return false
 }
 function home(){
  const p=v.player
  if(initial){
   initial=false
   const saved=d.field.pose
   const fallback={x:-6,z:26.25,yaw:0,pitch:-.035}
   Object.assign(p,saved&&walkable(d,saved.x,saved.z)?saved:fallback)
   p.y=1.98+ground(d,p.x,p.z)
  }else{
   route=[];v.overview=false
   const g=goal(d)
   if(distance(g,p)<3.61)follow(g)
   else{p.yaw=Math.atan2(p.x-g.x,p.z-g.z);p.pitch=0}
  }
 }
 function follow(dest=goal(d)){
  route=pathTo(d,v.player,dest)
  v.travelling=!!route.length
  if(v.travelling)v.overview=false
  return v.travelling
 }
 function move(p,x,z){
  if(v.weaving||rise||v.overview)return
  if(p.x===x&&p.z===z)return
  route=[];v.travelling=false
  stepPlayer(p,d,x,z)
 }
 function before(dt){
  const p=v.player
  if(route.length&&!rise&&!v.overview){
   const goal=route[0],len=distance(p,goal)
   const r=Math.min(1,dt*7.9/Math.max(.001,len))
   const yaw=len>2.3||route.length>1?Math.atan2(p.x-goal.x,p.z-goal.z):goal.yaw
   p.yaw+=turn(yaw-p.yaw)*Math.min(1,dt*7)
   p.pitch=lerp(p.pitch,-.09,Math.min(1,dt*6))
   // Follow the checked segment as a line. Axis sliding at a cliff corner
   // could otherwise discard a waypoint before the character reached it.
   const x=r===1?goal.x:p.x+(goal.x-p.x)*r,z=r===1?goal.z:p.z+(goal.z-p.z)*r
   if(!walkable(d,x,z)){route=[];v.travelling=false;return}
   p.x=x;p.z=z;p.y=ground(d,x,z)+1.98
   if(r===1){
    route.shift()
    if(!route.length){p.yaw=goal.yaw;p.pitch=s.journey&&goal.kind==='key'?.085:goal.kind==='fault'?-.14:goal.kind?-.23:.041}
   }
  }
  v.travelling=!!route.length
  d.field.pose={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch}
 }
 function near(o=goal(d)){
  if(v.weaving||route.length||rise||v.overview)return false
  const p=v.player
  if(o.kind&&o.kind!=='fault'){
   const z=o.z-2*cos(o.yaw)
   return Math.hypot(p.x-o.x,p.z-z)<4.9&&Math.abs(turn(p.yaw-Math.atan2(p.x-o.x,p.z-z)))<1.13
  }
  return distance(p,o)<(o.kind?3.14:2.96)&&Math.abs(turn(p.yaw-o.yaw))<.98
 }
 function align(){
  const o=sites[4],p=v.player,side=1.8*(d.p?.seal?1:-1)
  return Math.hypot(p.x-o.x-side*cos(o.yaw),p.z-o.z+side*sin(o.yaw))
 }
 function sidestep(dir){
  const {x,z,yaw}=sites[4],p=v.player
  const step=clamp(Math.round(((p.x-x)*cos(yaw)-(p.z-z)*sin(yaw))/.6+dir)*.6,-2.4,2.4)
  follow({x:x+step*cos(yaw),z:z-step*sin(yaw),yaw})
 }
 animate((t,state,dt)=>{
  const n=v.weaving?12:d.stage,c=Math.min(3,Math.floor(n/3))
  const p=v.player
  const district=p.z>27?3:p.x>15&&p.z<20?2:p.z<-3&&p.x>=-14&&p.x<=16?1:p.x<-14?0:c
  season=lerp(season,v.weaving?3:district,Math.min(1,dt*2))
  if(!v.weaving)survey(dt,t)
  else map.visible=false
  air(t,pi,season)
  change(d,dt,t)
  sparks(t);atlas.rotation.set(.31*t,.13*t,.2);heart.rotation.y=.1*t
  const goalNow=n<12?goal(d):null
  key.color.set(colors[c])
  if(n<12)banks[n].light.getWorldPosition(key.position)
  else key.position.set(0,4,4)
  v.focus=null
  v.requirement=''
  for(const {o,control,model} of props){
   const i=o.i,used=o.kind==='key'&&d.field.keys[i]||o.kind==='trace'&&s.mem?.includes(i)||o.kind==='fault'&&opened(d,i)
   if(o.kind==='fault'&&!used&&o!==goalNow&&near(o))v.requirement=o.label+'　·　需要「'+gifts[3*i+1]+'」'
   model.visible=!used
   control.disabled=!!used||o.kind==='fault'||!near(o)
   if(!control.disabled&&(!v.focus||distance(o,p)<distance(v.focus,p)))v.focus=o
  }
  for(const [j,b] of banks.entries()){
   const active=goalNow===b.o,won=active&&d.won
   if(!active&&j>=n&&near(b.o)){
    const need=j===n?goalNow.label:gifts[j-1]
    v.requirement=b.o.label+'　·　需要「'+need+'」'
   }
   const close=distance(p,b.o)<34||rise>0
   b.beacon.visible=active
   b.device.visible=close
   if(won&&s.journey)b.collect.label=d.throne?'挑战 · '+gods[c]:'领取 · '+cards[stationCards[j]].name
   b.prize.visible=won
   b.prize.position.y=2.36+.047*sin(t*2);b.prize.rotation.y=.37*sin(t)
   b.device.scale.setScalar(lerp(b.device.scale.x,won?.001:1,Math.min(1,dt*6)))
   const ready=active&&near()
   if(close)b.update(t,j===n?d.p:d.past?.[j]||b.initial,dt,j===n?d.hold:0)
   for(const ctl of b.controls)ctl.disabled=!ready||won!==(ctl===b.collect)||ctl.blocked
  }
  if(v.weaving)loomTicks.forEach(f=>f(t,state,dt))
 })
 Object.assign(v,{loomRoot:center,homeField:home,moveField:move,follow,near,align,before,startLoom,mapWalk,sidestep,
  stop:()=>{route=[];v.travelling=false}})
 if(s.k==='weave')startLoom()
}
