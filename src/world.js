import {token,shine} from './objects.js'
import {trailing} from './detail.js'
import * as T from 'three'
import {blade,enamel,mat,mesh,group,add,box,sphere,cyl,ring,rod,line,star,diamond,metal,gold,white,blue,dark,stone,bake,motes,lights,glow,shadow,canvasMap,flower,crescent,pi,tau,sin,cos} from './model.js'
import {colors} from './rules.mjs'
export const spots=[[-6,1.6],[-4.4,-3.2],[4.4,-3.2],[6,1.6],[0,-8.6],[-8,-6.1],[8,-6.1],[7,10],[-7,10]]
const rand=(()=>{let i=19452;return ()=>((i=i*16807%2147483647)/2147483647)})()
function pavement(){
 const tx=canvasMap(1024,1024,(c,w,h)=>{
  c.fillStyle='#655d54';c.fillRect(0,0,w,h)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   c.save();c.translate(i*256,j*256)
   const shade=c.createLinearGradient(0,0,256,256)
   shade.addColorStop(0,'#fffaef');shade.addColorStop(1,rand()>.5?'#e3dee0':'#e6e4e7')
   c.fillStyle=shade;c.fillRect(1,1,254,254);c.globalCompositeOperation='multiply';c.drawImage(stone.map.image,rand()*550,rand()*550,660,660,1,1,254,254);c.globalCompositeOperation='source-over'
   c.strokeStyle='#977e5f99';c.lineWidth=1.5;c.strokeRect(9,9,238,238)
   for(let k=0;k<22;k++){c.beginPath();c.moveTo(rand()*250,rand()*250);c.lineTo(rand()*256,rand()*256);c.strokeStyle='#81859409';c.stroke()}
   c.restore()
  }
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   c.save();c.translate(i*256,j*256);c.rotate(pi/4)
   c.fillStyle='#b99564';c.fillRect(-13,-13,26,26)
   c.fillStyle='#faf1d8';c.fillRect(-8,-8,16,16);c.restore()
  }
 });tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(3,3)
 return new T.MeshStandardMaterial({map:tx,bumpMap:tx,bumpScale:.04,color:0xf4f4f9,roughness:.61,envMapIntensity:.39})
}
export function mandala(g,x,y,z,R){
 const s=group(g,x,y,z);s.rotation.x=-pi/2
 for(const k of [.22,.27,.73,.89,.91,1])ring(s,k===.89?blue:metal,0,0,0,R*k,(k===.89?.024:.007)*R,96)
 for(let i=0;i<16;i++){
  const a=i*pi/8,p=group(s);p.rotation.z=a
  diamond(p,i%2?metal:blue,0,R*.8,0,R*.04,R*.13,.02)
  if(i%2)continue
  const q=ring(p,metal,0,R*.42,0,R*.31,.012,56);q.scale.x=.49
 }
 star(s,metal,0,0,0,R*.68,.18,8,.008)
 star(s,blue,0,0,.019,R*.39,.16,4,.007)
 star(s,gold,0,0,.032,R*.21,.19,4,.005)
}
export function column(g,x,y,z,h,r){
 const p=group(g,x,y,z)
 cyl(p,stone,0,h/2,0,r*.78,h,r,16)
 for(let k=0;k<8;k++){
  const f=group(p);f.rotation.y=k*pi/4
  rod(f,white,[0,.5,r],[0,h-.55,r*.78],r*.072)
  diamond(f,metal,0,1.15,r*.94,r*.25,.53,r*.14)
  diamond(f,metal,0,h-1.25,r*.83,r*.21,.66,r*.12)
 }
 for(let [v,m,a,b] of [[0,stone,1.55,.32],[.3,metal,1.44,.095],[.44,white,1.24,.18],[.58,metal,1.09,.1],[.72,stone,1.09,.12],[1.2,metal,1,.06],[h-1,metal,.91,.09],[h-.72,white,1,.32],[h-.52,metal,1.14,.1],[h-.3,white,1.32,.33],[h-.09,metal,1.36,.1],[h,stone,1.52,.18]])cyl(p,m,0,v,0,r*a,b,r*a,12)
}
function gate(g,world){
 const y=5.45,z=-8.6,R=2.45
 for(let i=0;i<7;i++){
  const w=7.8-i*.3
  box(g,white,0,i*.16+.065,-7.2-i*.25,w,.15,5.1-i*.5)
  box(g,metal,0,i*.16+.121,-4.65-i*.5,w,.026,.038)
 }
 const arch=group(g,0,0,z)
 for(let [r,w,m,f] of [[3.19,.44,stone,0],[2.92,.3,blue,.15],[2.7,.24,white,.26],[3.36,.085,metal,.38],[3.09,.06,metal,.41],[2.83,.052,gold,.45],[2.5,.08,metal,.4],[2.43,.025,gold,.4]]){
  ring(arch,m,0,y,f,r,w,80,pi)
  for(let j of [-1,1])cyl(arch,m,j*r,(y+1)/2,f,w,y-1,w,12)
 }
 for(let j of [-1,1]){
  column(arch,j*3.37,.4,-.05,6.05,.49)
  diamond(arch,metal,j*3.37,7.13,-.05,.37,.9,.37)
  diamond(arch,gold,j*3.37,7.18,.23,.14,.52,.14)
 }
 for(let i=0;i<17;i++){
  const q=group(arch,0,y,.46);q.rotation.z=pi*i/16
  diamond(q,gold,2.968,0,0,.15,.082,.055)
 }
 for(let [m,r,d] of [[metal,3.9,.055],[gold,4.12,.027],[metal,4.65,.07]]){
  ring(arch,m,0,y,-.25,r,d,88,pi+.8).rotation.z=-.4
 }
 for(let i=0;i<13;i++){
  let p=group(arch,0,y,-.25);p.rotation.z=(i-1)*pi/10
  star(p,metal,4.13,0,0,i%2?.43:.23,.22)
  diamond(p,gold,4.13,0,.08,.12,.12,.15)
 }
 star(arch,metal,0,9.03,.4,1.28,.26);star(arch,gold,0,9.03,.55,.85,.24)
 diamond(arch,mat(0x3abaf4,true),0,9.03,.65,.2,.41,.18)
 const leaves=[]
 for(let j of [-1,1]){
  const hinge=group(world,j*R,y,z),p=group(hinge)
  const sh=new T.Shape();sh.moveTo(-j*R,1-y);sh.lineTo(0,1-y);sh.lineTo(0,0)
  for(let i=0;i<=40;i++)sh.lineTo(j*R*(cos(i*pi/80)-1),R*sin(i*pi/80))
  sh.closePath()
  mesh(p,new T.ExtrudeGeometry(sh,{depth:.24,bevelSize:.02,bevelThickness:.02,bevelSegments:1}),dark)
  const a=group(p,-j*R,0,.3);a.scale.x=j
  for(let t=0;t<2;t++){
   const center=-.45-t*2.74
   ring(a,metal,1.19,center,.023,.81,.014)
   ring(a,gold,1.19,center,.016,.705,.008)
   for(let k=0;k<20;k++){
    const sub=group(a,1.19,center,.033);sub.rotation.z=k*pi/10
    diamond(sub,k%5?metal:gold,.761,0,0,.041,k%5?.012:.031,.022)
   }
  }
  box(a,metal,.05,-1,0,.072,6.79,.11)
  box(a,metal,2.35,-2.2,0,.055,4.32,.088)
  for(let [start,end,center,r] of [[-.01,pi/2,0,2.35],[0,pi/2,0,2.2],[-pi/2,pi/2,-.4,1.07],[-pi/2,pi/2,-3.22,1.04]]){
   ring(a,metal,center?1.24:0,center,0,r,.037,48,end-start).rotation.z=start
  }
  for(let k of [-1,1]){
   const off=-1.82
   line(a,metal,[[.08,off,0],[1,off+.28*k,0],[2.05,off+.87*k,0],[2.35,off+2.18*k,0]],.061)
   line(a,metal,[[.12,off,0],[.23,off+1.27*k,0],[.76,off+2.03*k,0],[1.68,off+2.6*k,0]],.032)
   star(a,gold,1.22,off+1.54*k,.09,.33,.22)
   star(a,metal,1.22,off+1.54*k,.05,.42,.25)
  }
  for(let i=0;i<64;i++){
   const x=.18+rand()*1.98,t=rand()*5.06-4.21
   diamond(a,gold,x,t,-.012,.011,.022,.025)
  }
  bake(p,true);leaves.push(hinge)
 }
 const lock=group(world,0,3.63,z+.58),jewels=[]
 star(lock,metal,0,0,0,1.18,.36);star(lock,blue,0,0,.15,.94,.37)
 star(lock,gold,0,0,.23,.68,.33);diamond(lock,mat(0x57dbff,true),0,0,.34,.335,.465,.155)
 star(lock,mat(0xffffff,true),0,0,.49,.28,.2)
 ring(lock,metal,0,0,.12,.73,.025)
 glow(lock,0x47dfff,0,0,.56,2.3)
 for(let i=0;i<4;i++){
  const a=pi/4+i*pi/2
  const s=group(lock,sin(a)*.73,cos(a)*.73,.156)
  diamond(s,metal,0,0,0,.13,.2,.12)
  jewels.push(diamond(s,blue,0,0,.062,.088,.143,.115))
 }
 const portal=glow(world,0xfff9bf,0,4,-9.4,12,0)
 return {leaves,lock,jewels,portal}
}
function plinth(g,scene,i){
 const [x,z]=spots[i],p=group(g,x,.02,z)
 shadow(scene,x,.047,z,4.4)
 const m=mat(colors[i],true)
 for(let [y,a,b,h,c] of [[.09,.94,1,.18,white],[.2,.91,.91,.05,metal],[.28,.66,.9,.14,stone],[.68,.614,.65,.68,white],[1,.725,.63,.1,metal],[1.11,.81,.73,.13,stone],[1.205,.83,.84,.06,metal],[1.257,.72,.74,.05,blue],[1.29,.614,.65,.03,m]]){
  cyl(p,c,0,y,0,a,h,b,8).rotation.y=pi/8
 }
 for(let a=0;a<8;a++){
  const f=group(p);f.rotation.y=pi*a/4
  star(f,metal,0,.69,.61,.31,.32).scale.x=.65
  diamond(f,m,0,.69,.69,.052,.123,.02)
 }
 const obj=group(scene,x,2.49,z),art=token(obj,i)
 const charged=ring(scene,m,x,1.54,z,.66,.025);charged.rotation.x=pi/2
 const halo=glow(scene,colors[i],x,1.38,z,2,.6)
 const dust=motes(group(scene,x,1.34,z),76,.75,2.6,.65,colors[i])
 return (t,s)=>{obj.visible=s;obj.position.y=2.47+.082*sin(1.4*t+i);art.rotation.y=i===0?t*.41:.35*sin(t*.61+i)
  charged.visible=s;halo.material.opacity=s?.96:.5;dust(t)}
}
function gardens(scene,g){
 // Reuse one group of leaves and flowers many times via hardware instancing.
 const leaves=[],petals=[],hearts=[]
 const o=new T.Object3D()
 function inst(a,c,x,y,z,w,h,d,rx,ry,rz){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz,'YXZ');o.updateMatrix()
  a.push([o.matrix.clone(),new T.Color(c)])
 }
 function bush(x,y,z,r,count,lavender=false){
  for(let i=0;i<count;i++){
   let t=rand()*tau,v=Math.sqrt(rand()),u=x+cos(t)*v*r,b=z+sin(t)*v*r,k=y+(.07+rand()*.29+.23*(1-v))*r
   const c=[0x43552a,0x7c8c43,0x365638,0x284836,0x536639][i%5]
   inst(leaves,c,u,k,b,r*.092,r*(.22+rand()*.11),r*.027,rand()*1.32,t,rand()*.5)
   if(i%4)continue
   let hue=lavender?[0x827692,0xbaadc7,0xd3c3ce][i%3]:[0x869cbc,0x67759c,0xfff2df,0x879aba,0xccabb2][i%5]
   const l=r*(.04+rand()*.065)
   k+=.19*r
   inst(hearts,0xffbe3b,u,k+.027,b,l*.5,l*.54,l*.5,0,0,0)
   for(let a=0;a<5;a++){
    let angle=1.257*a+t
    inst(petals,hue,u+l*.82*sin(angle),k,b+l*.82*cos(angle),l*.63,l,.38*l,1.2,angle,0)
   }
  }
 }
 for(const s of [-1,1]){
  for(let k=0;k<24;k++)bush(s*(10+rand()*.65),.14,k-10,1.16,60,k%3===0)
  for(let k=0;k<8;k++){
   bush(s*(3.9+k*.9),.08,-8.4+rand(),1.13,80,true)
   bush(s*(2.2+k*.94),.04,12.1,.94,55)
  }
  for(let k=0;k<11;k++){
   const a=3.76+.42*k
   bush(s*a,.025,8.79+rand()*.24,.55+rand()*.24,50)
   shadow(scene,s*a,.042,8.87,1.6)
  }
  for(let k=0;k<6;k++){
   shadow(scene,s*(4.36+k*.52),.05,5,1.69)
   bush(s*(4.36+k*.52),.05,4.66+rand()*.65,.79,58)
   bush(s*(5.55+k*.63),.08,-1.05+rand()*.53,.57,53,true)
  }
  for(const [x,y,z] of [[9.8,7.6,1],[9.8,7.6,-6],[3.5,6.55,-8.65],[9.8,7.6,8]]){
   for(let i=0;i<18;i++){
    const a=rand()*tau,u=s*x+cos(a)*.79,w=z+sin(a)*.74,h=rand()*2.12+.42
    bush(u,y,w,.61,28,true)
    const xs=t=>u+.14*sin(a+t*4),zs=t=>w+.16*cos(t*3+a)
    line(g,0x3d452a,[0,.25,.5,.75,1].map(t=>[xs(t),y-h*t,zs(t)]),.016)
    for(let j=0;j<22;j++){
     const k=j/22,d=.12-.065*k,ang=j*2.41
     if(i%3){
      inst(leaves,[0x4b6d39,0x2c4925,0x819451][j%3],xs(k)+d*sin(ang),y-k*h,zs(k)+d*cos(ang),d*.77,d*1.57,.022,2.08,ang,.4)
     }else{
      for(let kk=0;kk<3;kk++)inst(petals,[0x806894,0xc5a1d5,0xdbd1de][j%3],xs(k)+d*sin(ang+kk),y-k*h,zs(k)+d*cos(ang+kk),d*.36,d*.66,d*.26,2.6,ang+kk,.28)
     }
    }
   }
  }
 }
 for(const [list,geo] of [[leaves,new T.SphereGeometry(1,5,4)],[petals,new T.SphereGeometry(1,6,4)],[hearts,new T.IcosahedronGeometry(.95)]]){
  const v=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),list.length)
  list.forEach(([m,c],k)=>{v.setMatrixAt(k,m);v.setColorAt(k,c)})
  scene.add(v);v.castShadow=true;v.receiveShadow=true
 }
}
function water(scene,g,x,z,w,d){
 for(let j of [-1,1]){
  box(g,stone,x+j*w/2,.05,z,.13,.1,d+.13)
  box(g,metal,x+j*w/2,.108,z,.05,.02,d+.13)
  box(g,stone,x,.05,z+j*d/2,w,.1,.13)
  box(g,metal,x,.108,z+j*d/2,w,.02,.05)
 }
 const m=new T.ShaderMaterial({uniforms:{tick:{value:0}},vertexShader:`
 varying vec3 v;
 void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
 fragmentShader:`varying vec3 v; uniform float tick;
 void main(){
 vec2 p=v.xz*3.;float t=tick*.72;
 float h=sin(p.x+sin(p.y+t))+sin(p.y*2.+t+cos(p.x+t))+cos(p.x*.7-p.y*.75-t);
 float l=pow(1.-min(1.,abs(h)*.69),8.);
 float f=smoothstep(.3,.99,sin(p.y*4.+p.x+h+t)*.6+.4);
 gl_FragColor=vec4(mix(vec3(.064,.26,.31),vec3(.46,.68,.66),.46+.17*h)+vec3(.2,.18,.14)*l+.11*f,1.);
 }`})
 const p=mesh(scene,new T.PlaneGeometry(w,d),m,x,.036,z);p.rotation.x=-pi/2
 return t=>m.uniforms.tick.value=t
}
export function createWorld(sky){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.045,300)
 scene.fog=new T.FogExp2(0xc2c3bc,.013)
 lights(scene)
 const skyTex=sky.clone();skyTex.wrapS=T.MirroredRepeatWrapping;skyTex.repeat.x=4;skyTex.offset.x=-1.5;skyTex.needsUpdate=true
 const canopy=new T.CylinderGeometry(95,95,490,112,80,true)
 // Compress the far upper and lower sky to avoid visible edges at high camera pitch.
 const uv=canopy.attributes.uv
 for(let n=0;n<uv.count;n++){
  const y=uv.getY(n)-.5,k=Math.abs(y)*4
  uv.setY(n,.5+Math.sign(y)*(k<.31?k:.31+.189*(1-Math.exp((.31-k)/.189))))
 }
 const dome=mesh(scene,canopy,new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false}))
 dome.material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float farEdge=smoothstep(.43,.49,abs(vMapUv.y-.5));
   diffuseColor.rgb=mix(diffuseColor.rgb,vMapUv.y>.5?vec3(.044,.103,.162):vec3(.52,.44,.36),farEdge);`)
 }
 dome.material.toneMapped=false
 scene.background=new T.Color(0x3f6172)
 const floor=box(scene,pavement(),0,-.32,1,24,.64,24)
 floor.receiveShadow=true
 const g=group(scene),ambient=group(scene),ticks=[]
 mandala(g,0,.009,2.4,3.23);mandala(g,0,.008,9.65,1.52)
 for(const s of [-1,1]){
  for(const x of [2.16,2.29,8.76]){
   box(g,metal,s*x,.003,4,.046,.014,17.6)
   for(let i=0;i<8;i++)diamond(g,metal,s*x,.011,2*i-3,.13,.009,.29)
  }
  ticks.push(water(scene,g,s*6.24,6.92,5.13,3.3),water(scene,g,s*7.22,-3.94,3.21,4.98))
  for(let i=0;i<4;i++){
   shadow(scene,s*9.8,.074,8-i*7,4.92)
   column(g,s*9.8,0,8-i*7,7.64,.59)
   if(i<3){
    const p=group(g,s*9.8,4.58,4.5-i*7);p.rotation.y=pi/2
    ring(p,stone,0,0,0,3.45,.27,44,pi)
    ring(p,metal,0,0,0,3.21,.055,44,pi)
    box(p,white,0,3.19,0,7,.37,1.09)
    box(p,metal,0,3.5,0,7,.18,1.16)
    trailing(p,-2.16,3.57,-s*.63,2.85,2.37+i*.32,s<0?0:pi)
    trailing(p,2.38,3.57,-s*.63,2.2,1.41+i*.64,s<0?0:pi)
    star(p,metal,0,3.16,s*-.61,.52,.23)
   }
  }
  for(let i=0;i<3;i++){
   const x=s*(13+i*3.1)
   column(ambient,x,-11,-18+i*1.22,15+rand()*5,.72)
   column(ambient,x,-9,16+i*2,15+rand()*6,.71)
  }
  for(let j=0;j<9;j++){
   const x=(11+rand()*13)*s,z=rand()*34-18,y=-2+rand()*11
   const q=group(ambient,x,y,z)
   q.rotation.set(rand()*.52,rand()*pi,rand()*.52)
   const a=.25+rand()*.65
   box(q,stone,0,0,0,a,a,a)
   ring(q,metal,0,0,0,a*.94,.022).rotation.x=1.1
  }
  for(let i=0;i<4;i++){
   const x=s*(1.5+i*2.53)
   box(g,stone,x,.28,12.64,2.4,.56,.55)
   box(g,metal,x,.6,12.64,2.51,.07,.61)
  }
 }
 shadow(scene,0,.021,-4.2,7.3)
 const gateState=gate(g,scene),relics=colors.map((_,i)=>plinth(g,scene,i))
 gardens(scene,g)
 const paths=spots.slice(0,4).map(([x,z],i)=>{
  const m=mat(colors[i],true)
  const road=line(scene,shine,[[0,.1,8],[x*.7,.14,z+2],[x,1.32,z]],.034)
  const beam=line(scene,m,[[x,2.46,z],[.58*x,4.1,(z-8.6)/2],[0,3.12,-8.6]],.026)
  return {road,beam}
 })
 const changes=colors.map(()=>group(scene))
 rod(changes[0],metal,[0,.09,0],[0,.09,2.68],.083)
 changes[0].position.z=2.4
 for(let j=-5;j<=5;j++)box(changes[1],stone,j*1.28,5.6+.036*j*j,-11,1.25,.44,1.88)
 for(let j=0;j<23;j++)flower(changes[2],4.64+.52*sin(j),1+.21*j,-4.84+.63*cos(j),0xffe499).scale.setScalar(.41)
 for(let j=0;j<128;j++)diamond(changes[3],shine,8*sin(j*13),5+sin(j*13)*1.66+cos(j)*.62,-5,.04,.091,.044)
 bake(g,true);bake(ambient)
 const sparks=motes(scene,430,10.1,8,10.4,0xffdeb4)
 function update(t,state,open){
  dome.position.copy(cam.position)
  ticks.forEach(fn=>fn(t));sparks(t)
  relics.forEach((fn,i)=>fn(t,i<state.done))
  paths.forEach(({road,beam},i)=>{road.visible=i===state.done;beam.visible=state.done===4;changes[i].visible=i<state.done})
  changes[0].rotation.y=t*.4
  const {leaves,lock,jewels,portal}=gateState
  lock.visible=open<.3;lock.scale.setScalar(1-Math.min(1,open/.3))
  leaves.forEach((p,i)=>p.rotation.y=(i?-1:1)*open*1.5)
  jewels.forEach((o,i)=>o.material=i<state.done?mat(colors[i],true):blue)
  portal.material.opacity=open
 }
 return {scene,cam,update}
}
