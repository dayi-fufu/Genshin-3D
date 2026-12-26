import * as T from 'three'
import {mesh,group,bake,line,blade,flower,box,cyl,ring,rod,diamond,star,metal,stone,gold,dark,blue,mat,glow,lights,motes,pi,tau,sin,cos} from './model.js'
import {column,mandala} from './world.js'
import {trailing,windowBay,spire,surface,filigree} from './detail.js'
import {colors} from './rules.mjs'
import {token,shine} from './objects.js'
import {mechanism,keyModel} from './mechanisms.js'
import {first,gifts} from './chain.mjs'

const step=pi/6,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp
const turn=a=>Math.atan2(sin(a),cos(a))
function atmosphere(v){
 const {scene,tex}=v
 const sun=lights(scene)
 sun.shadow.camera.far=72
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
 mesh(scene,new T.CircleGeometry(97,96),pano(true),0,-.64,0).rotation.x=-pi/2
 const haze=[0xbe8369,0x6495ae,0x8bafa0,0x84729c].map(c=>new T.Color(c))
 const beam=[0xffcc89,0xaceafa,0xffedb4,0xd5beff].map(c=>new T.Color(c))
 return (t,angle,season)=>{
  let i=Math.floor(season),j=Math.min(i+1,3),f=season-i
  u.a.value=skies[i];u.b.value=skies[j];u.fade.value=f;u.yaw.value=angle-.108*sin(angle*4);u.time.value=t
  dome.position.copy(v.cam.position)
  scene.fog.color.copy(haze[i]).lerp(haze[j],f)
  if(v.weaving){scene.fog.density=.031;scene.fog.color.setHex(0x211937)}
  sun.color.copy(beam[i]).lerp(beam[j],f)
  sun.position.set(-17*sin(angle)+10*cos(angle),15,17*cos(angle)+10*sin(angle))
  sun.target.position.set(-21*sin(angle),0,21*cos(angle))
  sun.position.add(sun.target.position)
  sun.target.updateMatrixWorld()
 }
}

// Repeated bays share geometry, with a different silhouette and light source in each quarter.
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
function walkway(){
 const g=new T.Group()
 for(let j=-3;j<=3;j++){
  const q=group(g);q.rotation.y=j*step/9
  box(q,surface.paving,0,-.235,-19,1.41,.47,7.3)
  for(const z of [-22.39,-21.99,-17.32,-15.68])box(q,metal,0,.012,z,1.39,.025,.042)
 }
 mandala(g,0,.02,-19,2.47)
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   const q=group(g);q.rotation.y=s*(j+1)*.054
   box(q,blue,0,.19,-15.61,.84,.41,.48)
   box(q,metal,0,.4,-15.61,.85,.04,.54)
  }
  column(g,s*3.15,0,-15.62,4.84,.235)
  spire(g,s*3.15,4.84,-15.62,2.7,.35,blue)
 }
 return bake(g,true)
}
function span(){
 const g=new T.Group()
 for(let i=-1;i<=1;i++){
  const q=group(g);q.rotation.y=i*.044
  box(q,blue,0,-.19,-19,1.06,.36,5.9)
  for(const z of [-16.5,-18.92,-21.56])box(q,metal,0,0,z,1.07,.044,.07)
 }
 return bake(g)
}

export function sanctuary(v,s,loom){
 const {scene,root,animate,pin}=v,air=atmosphere(v)
 const banks=[],links=[],floor=walkway(),bridge=span(),arches=colors.map((_,j)=>arcade(j))
 const sparks=motes(group(root,0,-1,0),2400,31,11,31,0xffedb3)
 const heart=group(root,0,4,0),atlas=group(heart)
 for(let i=0;i<4;i++){
  const r=group(atlas);r.rotation.y=i*pi/4
  filigree(r,0,0,0,3.62+i*.18,36)
 }
 bake(atlas)
 const core=group(heart)
 star(core,shine,0,0,0,1.55,.22,8,.39);glow(core,0xffc273,0,0,0,7,.8)
 const skyRing=group(root,0,1.65,0)
 for(let i=0;i<12;i++){
  const a=i*step,c=Math.floor(i/3),q=group(root)
  q.rotation.y=pi-a
  q.add(floor.clone())
  const bank=group(q,0,0,-26);bank.add(arches[c].clone());shafts(bank,c)
  for(let z of [-1,1])glow(bank,colors[c],3.7*z,1.32,.9,2.4,.53)
  const link=group(root);link.rotation.y=pi-a-step/2;link.add(bridge.clone())
  links.push(link)
  const rim=group(skyRing);rim.rotation.y=-a
  diamond(rim,metal,0,0,5,.32,1.61,.32)
  diamond(rim,mat(colors[c],true),0,0,5.31,.1,.63,.1)
  const veil=group(bank,0,2.49,-.75)
  ring(veil,metal,0,0,0,1.52,.062)
  for(let j=0;j<5;j++)diamond(veil,blue,(j-2)*.49,0,0,.29,2.14-.59*Math.abs(j-2),.26)
  star(veil,metal,0,0,.36,.89,.22,8);bake(veil,true)
  const device=group(bank,0,2.29,0)
  const controls=[]
  const bind=(id,o,label)=>{
   pin('m'+i+'-'+id,o,label,'mechanic',.44)
   controls.push(v.pins.at(-1))
   return v.pins.at(-1)
  }
  const update=mechanism(device,i,bind)
  const prize=group(bank,0,2.33,1.44)
  if(i%3===2)token(prize,c,0,0,0,.81)
  else keyModel(prize,i,mat(colors[c],true))
  glow(prize,colors[c],0,0,.3,3.1,.61)
  // Once carried across the bridge the actual prize serves as the next station's keystone.
  const collect=bind('take',group(bank,0,1.77,1.56),'取走 · '+gifts[i])
  const light=group(bank,0,2.23,1.26)
  if(i){
   const socket=group(bank,0,.58,2.28)
   cyl(socket,metal,0,0,0,.41,.14,.55,8)
   cyl(socket,dark,0,.083,0,.38,.036,.41,8)
   ring(socket,mat(colors[c],true),0,.11,0,.316,.016).rotation.x=pi/2
   bake(socket)
   banks[i-1].socket=socket
  }
  banks.push({bank,veil,prize,controls,device,collect,update,initial:first(i),light})
 }
 bake(skyRing)
 const key=new T.PointLight(0xffbe73,11,8,1.8);scene.add(key)
 const center=group(root,0,3.6,0),loomTicks=[]
 const startLoom=()=>{
  v.walk=false;v.weaving=true;season=3;heart.visible=false;skyRing.visible=false;pinsOff()
  if(!loomTicks.length){
   v.pins.length=0
   loom({...v,root:center,animate:f=>loomTicks.push(f)})
  }
  center.scale.setScalar(Math.min(1,v.cam.aspect/1.34))
  v.cam.fov=40;v.cam.updateProjectionMatrix()
 }
 const pinsOff=()=>banks.forEach(b=>b.controls.forEach(o=>o.disabled=true))
 // Survey the same geometry from above. Gold traces the bridges already raised.
 const route=group(root),markers=[]
 route.visible=false
 for(let i=0;i<12;i++){
  const p=group(route);p.rotation.y=-i*step
  const lens=group(p,0,.42,19)
  ring(lens,mat(colors[Math.floor(i/3)],true),0,0,0,1.41,.107).rotation.x=pi/2
  const road=group(p)
  for(let k=0;k<8;k++){
   const r=group(road);r.rotation.y=-step*(k+.5)/8
   box(r,shine,0,.36,19,1.28,.084,.18)
  }
  bake(road)
  markers.push({lens,road})
 }
 const beacon=group(route)
 diamond(beacon,shine,0,0,0,.67,1.95,.67)
 glow(beacon,0xffcc7c,0,0,0,9)
 let flight,angle=0,season=0,last=-1,rise=0
 function survey(dt,n,t){
  rise=clamp(rise+(v.overview?1:-1)*dt*.92,0,1)
  route.visible=rise>.45
  if(!rise){scene.fog.density=.018;return}
  const f=rise*rise*(3-2*rise),cam=v.cam,a=n*step
  const distance=innerWidth<innerHeight?54:46
  cam.position.x=lerp(cam.position.x,distance*sin(a),f)
  cam.position.z=lerp(cam.position.z,-distance*cos(a),f)
  cam.position.y=lerp(cam.position.y,43,Math.sin(pi*f*.5))
  cam.rotation.y+=turn(pi-a-cam.rotation.y)*f
  cam.rotation.x=lerp(cam.rotation.x,-Math.atan2(43,distance)-.08,f)
  scene.fog.density=.018-.011*f
  beacon.position.set(-19*sin(a),3+.43*sin(3*t),19*cos(a))
  markers.forEach(({lens,road},j)=>{lens.visible=j<=n;road.visible=j<n})
 }
 const pose=(a,r=19,x=0)=>({x:-r*sin(a)-x*cos(a),y:2.18,z:r*cos(a)-x*sin(a),yaw:pi-a,pitch:.028})
 function home(){
  if(v.weaving)return
  v.overview=false
  angle=s.d.stage*step;season=Math.min(3,Math.floor(s.d.stage/3))
  flight=null;Object.assign(v.player,pose(angle))
 }
 function local(){
  const a=s.d.stage*step,p=v.player
  return {x:-p.x*cos(a)-p.z*sin(a),r:p.z*cos(a)-p.x*sin(a)}
 }
 function follow(x=0){
  v.overview=false
  const p=v.player,to=s.d.stage*step
  flight={from:{...p},a:angle,to,end:pose(to,19,x),x,t:0,duration:v.reduced?.01:Math.min(4,.36+Math.abs(angle-to)*2.03)}
 }
 function move(p,x,z,d){
  if(flight||v.weaving||rise)return
  const r=clamp(Math.hypot(x,z),16.24,21.31)
  angle=clamp(angle+turn(Math.atan2(-x,z)-angle),-.174,d.stage*step+.174)
  p.x=-r*sin(angle);p.z=r*cos(angle)
 }
 function align(){
  const {x,r}=local(),goal=s.d.p?.seal?1.8:-1.8
  return Math.hypot(x-goal,(r-19)*.34)
 }
 function near(){
  if(v.weaving||flight||rise||v.overview)return false
  const {x,r}=local()
  return Math.abs(x)<3.67&&r>15&&Math.abs(turn(v.player.yaw-pi+s.d.stage*step))<1.33
 }
 function before(dt){
  if(!flight)return
  const h=flight,p=v.player,a=clamp(h.t+=dt/h.duration,0,1),f=a*a*(3-2*a)
  angle=lerp(h.a,h.to,f)
  const pos=pose(angle)
  const end=pose(h.to),start=pose(h.a)
  for(const k of ['x','z'])p[k]=pos[k]+lerp(h.from[k]-start[k],h.end[k]-end[k],f)
  p.yaw=pos.yaw+(1-f)*turn(h.from.yaw-start.yaw)
  p.pitch=lerp(h.from.pitch,h.end.pitch,f)
  if(a>=1){Object.assign(p,h.end);flight=null}
 }
 animate((t,d,dt)=>{
  const n=v.weaving?12:d.stage,c=Math.min(3,Math.floor(n/3))
  season=lerp(season,c,Math.min(1,dt*3))
  if(!v.weaving)survey(dt,n,t)
  air(t,v.weaving?pi:angle,season)
  sparks(t);atlas.rotation.set(.31*t,.13*t,.2);core.rotation.y=t*.28
  const active=near()
  if(last!==n){
   key.color.set(colors[c]);last=n
  }
  if(n<12)banks[n].light.getWorldPosition(key.position)
  else key.position.set(0,4,4)
  for(const [j,b] of banks.entries()){
   const here=n===j,won=here&&d.won,p=here?d.p:d.past?.[j]||b.initial
   const link=links[j],target=j<n?0:-4.35
   link.position.y=link.userData.init?lerp(link.position.y,target,Math.min(1,dt*6)):target
   link.userData.init=true
   b.veil.visible=j>n;b.device.visible=j<=n
   const mounted=j<n&&b.socket
   if(mounted&&b.prize.parent!==b.socket){
    b.socket.add(b.prize)
    b.prize.scale.setScalar(.31)
   }
   b.prize.visible=won||!!mounted
   b.prize.position.set(0,(mounted?.41:2.36)+.047*sin(t*2),mounted?0:1.44)
   b.prize.rotation.y=.37*sin(t)
   b.device.scale.setScalar(lerp(b.device.scale.x,won?.001:1,Math.min(1,dt*6)))
   b.device.position.y=lerp(b.device.position.y,won?.57:2.29,Math.min(1,dt*6))
   const close=Math.abs(turn(angle-j*step))<1.14
   b.bank.visible=close||rise>0||v.weaving||Math.abs(turn(v.player.yaw+angle))<1.32
   if(j<=n&&b.bank.visible)b.update(t,p,dt,here?d.hold:0)
   for(const ctl of b.controls)ctl.disabled=!active||!here||won!==(ctl===b.collect)||ctl.blocked
  }
  if(v.weaving)loomTicks.forEach(f=>f(t,d,dt))
 })
 Object.assign(v,{loomRoot:center,homeRing:home,moveRing:move,follow,near,align,before,startLoom,
  sidestep:dir=>follow(clamp(Math.round(local().x/.6+dir)*.6,-3,3))})
 if(s.k==='weave')startLoom()
}
