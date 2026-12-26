import {neighbourhoods} from './districts.js'
import {residents} from './residents.js'
import * as T from 'three'
import {group,mesh,mat,box,sphere,cyl,ring,rod,disc,star,diamond,line,metal,gold,stone,dark,blue,enamel,bake,glow,shadow,pi,sin,cos,tau} from './model.js'
import {trailing,windowBay,spire,surface,filigree} from './detail.js'
import {mandala} from './world.js'
import {ease} from './prologue.js'
import {disaster} from './ruins.js'

function pennant(g,x,y,z,w,h,m){
 const cloth=new T.PlaneGeometry(w,h,10,12),p=cloth.attributes.position
 for(let i=0;i<p.count;i++){
  const a=p.getX(i)/w,b=.5-p.getY(i)/h
  p.setXYZ(i,a*w,-b*h+Math.abs(a)*b*b*.59*w,.096*b*sin(a*11+b*2)+.21*b*b)
 }
 cloth.computeVertexNormals()
 mesh(g,cloth,m,x,y,z)
 rod(g,gold,[x-w*.63,y,z],[x+w*.63,y,z],.046)
 star(g,gold,x,y-.49*h,z+.14,.42*w,.23,4,.018)
 star(g,blue,x,y-.49*h,z+.18,.21*w,.24,4,.012)
 for(const s of [-1,1])rod(g,metal,[x+s*w*.453,y,z+.016],[x+s*w*.453,y-h+.28*w,z+.214],.017)
}
function lantern(g,x,y,z,m,r=.18){
 const p=group(g,x,y,z)
 cyl(p,m,0,0,0,r,r*2,r,8)
 for(const s of [-1,1])cyl(p,metal,0,s*r*1.23,0,s===1?.22*r:1.28*r,.62*r,s===1?1.28*r:.22*r,8)
 for(let i=0;i<4;i++)rod(p,metal,[r*sin(i*pi/2),r,0+r*cos(i*pi/2)],[r*sin(i*pi/2),-r,r*cos(i*pi/2)],r*.075,4)
 diamond(p,gold,0,-1.73*r,0,.29*r,.5*r,.29*r)
}
// Model each steeple with its pivot at the foundation, so its fall is independent of the nave.
function palace(v,c){
 const {root}=v,main=group(root,0,0,-24),b=group(main)
 box(b,blue,0,-2,0,18,5,9)
 for(let k=0;k<9;k++)box(b,k%2?c.wall:stone,0,k*.14,-.22+5.26-k*.258,8.1-k*.22,.22,.34)
 box(b,c.wall,0,7.62,-.2,8.7,4.36,5.54)
 for(let j=-2;j<=2;j++)windowBay(b,j*1.56,7.65,2.59,1.48,3.92)
 for(let s of [-1,1]){
  box(b,c.wall,s*3.16,2.68,-.2,2.38,5.51,5.54)
  windowBay(b,s*3.12,3.12,2.599,2.14,4.44)
 }
 if(c.fall)windowBay(b,0,3.25,2.592,3.9,4.44)
 for(let i=0;i<4;i++){
  const r=2.02+i*.19,m=i%2?metal:blue
  ring(b,m,0,4.56,2.85,r,.118,48,pi)
  for(let s of [-1,1])cyl(b,m,s*r,2.74,2.85,.136,3.64,.157,10)
 }
 for(let s of [-1,1]){
  rod(b,c.wall,[s*4.62,8.38,0],[0,13.56,0],1.23,6)
  rod(b,gold,[s*4.45,8.49,2.9],[0,13.04,2.9],.106)
  pennant(b,s*3.36,8.83,2.75,1.24,6.35,c.cloth)
  for(let j=0;j<3;j++)rod(b,metal,[s*(3.91-.2*j),9.02,2.71],[0,12.72-.4*j,2.71],.059)
 }
 disc(b,dark,0,8.7,2.81,2.01,.36)
 filigree(b,0,8.7,3.04,1.99,48)
 ring(b,c.lamp,0,8.7,3.07,1.34,.04)
 bake(b,true)
 const emblem=group(main,0,8.7,3.26)
 star(emblem,gold,0,0,0,1.38,.306,8)
 star(emblem,c.flux,0,0,.13,.89,.221)
 bake(emblem)
 c.breaks.push([emblem,1.89,2.05,7.65,1.63,3])
 c.breaks.push([b,3.04,3.63,9.31,.14,-1.1])
 for(let i=-3;i<=3;i++){
  const j=Math.abs(i),x=j?[0,4.68,7.26,10.04][j]*Math.sign(i):0
  const a=group(main,x,0,j===1?1.63:-3),h=[16.67,12.82,9.3,11.2][j],r=j===0?2.3:1.23
  const low=j?-2:9.46
  box(a,c.wall,0,(h+low)/2,0,r*2,h-low,2*r)
  for(let s of [-1,1]){
   cyl(a,blue,r*s,(h+low)/2,r,.19,h-low,.226,8)
   spire(a,r*s,h,r,2.41,.411,blue)
   for(let k=j?0:2;k<3;k++)windowBay(a,r*s*.47,h*(k+.5)/3,r+.03,r*.77,h*.279)
  }
  for(const y of [h*.33,h*.66,h-.53,h])if(y>low)box(a,metal,0,y,0,r*2.35,.196,r*2.35)
  spire(a,0,h+.09,0,4.86+r,r*1.27,dark)
  for(let k=0;k<4;k++)diamond(a,c.lamp,r*.88*sin(k*pi/2),h+.56,r*.88*cos(k*pi/2),.092,.31,.092)
  if(j>=2)ring(a,blue,-Math.sign(i)*1.57,5.46,0,1.65,.28,22,pi)
  bake(a,true)
  c.breaks.push([a,2+j*.47+(i<0?.5:0),2.9+j*.23,j===3?4.72:h*.74,-(Math.sign(i)||1)*(j===3?.53:1.38),i*.568])
 }
}
function highStreet(v,c){
 const {root}=v,road=group(root),city=group(root),lights=group(root)
 box(road,surface.paving,0,-.533,6.71,15.32,1.04,23.8)
 for(let s of [-1,1]){
  for(let r of [1.89,2.04,3.09])box(road,metal,r*s,-.002,6.71,.032,.018,23.8)
  for(let j=0;j<24;j++)diamond(road,metal,1.96*s,.006,j-4.93,.131,.013,.233)
  for(let j=0;j<8;j++){
   let z=15.64-j*3.64,x=s*7.96
   const a=group(city,x,0,z);a.rotation.y=-s*pi/2
   const h=7.62+2.12*sin(j*7+s)+j*.43
   const opening=!c.fall&&(j===3||j===0)
   const bottom=opening?4.24:-4
   box(a,c.wall,0,(h+bottom)/2,-1.21,3.58,h-bottom,3.08)
   cyl(a,dark,0,h+1.53,-1.21,.14,3.22,2.56,4).rotation.y=pi/4
   diamond(a,metal,0,h+3.43,-1.21,.095,.74,.095)
   for(let k=opening?1:0;k<2;k++){
    const y=k===0?2.19:4.42+(h-4.51)/2
    windowBay(a,0,y,.345,2.91,k===0?4.19:h-4.46)
   }
   for(let y of (opening?[4.36,4.67,h]:[.38,4.36,4.67,h]))box(a,y===4.36?blue:metal,0,y,.47,3.69,.149,1.17)
   for(let i of [-1,1]){
    cyl(a,c.trim,i*1.56,2.17,1.02,.134,4.38,.198,10)
    for(let y of [.22,3.21,4.17])cyl(a,metal,i*1.56,y,1.02,.236,.119,.271,10)
   }
   ring(a,c.trim,0,2.79,1.02,1.53,.19,30,pi)
   ring(a,metal,0,2.79,1.09,1.324,.031,30,pi)
   if(j%2===0)trailing(a,.5,4.78,1.18,2.86,1.96,-.1,true)
   if(j%2===1)pennant(a,0,h-.09,1.13,1.44,h-4.39,c.cloth)
   if(j<6&&!opening){
    const post=group(lights,s*5.77,0,z)
    cyl(post,blue,0,1.5,0,.059,3.17,.109,10)
    lantern(post,0,3.31,0,c.lamp,.174)
    glow(root,0xffae4c,s*5.77,3.31,z,1.76,.45)
   }
  }
  // Galleries overlooking the ravine.
  for(let j=0;j<5;j++){
   const a=group(city,s*(10.46+3.92*j),-.2,-13-j*.74)
   box(a,c.wall,0,-6.5,0,1.62,17,2.12)
   ring(a,blue,1.96*s,-1.12,0,1.97,.36,27,pi)
   box(a,blue,0,1.32,0,3.97,.55,2.07)
   box(a,metal,0,1.56,0,4.03,.106,2.16)
   windowBay(a,0,-.48,1.089,1.28,3.83)
   const h=4.5+3.5*sin(j*8+s)
   box(a,c.wall,0,1.56+h*.5,0,1.53,h,1.81)
   windowBay(a,0,1.56+h*.5,.934,1.42,h)
   cyl(a,blue,0,3+h,0,.04,3.21,1.32,6)
   if(!j)spire(a,0,1.56+h,0,5,1.18,blue)
  }
  for(let j=0;j<18;j++){
   const a=group(city,s*(6.8+2.21*j),-7,-31-6*sin(j+s))
   let h=12+6.18*sin(7*j+s)
   box(a,blue,0,0,0,2,h*2,2)
   windowBay(a,0,h*.54,1.03,1.81,h*.8)
   cyl(a,dark,0,h+1.88,0,0,4.27,1.54,5)
  }
 }
 for(let i=-4;i<=4;i++){
  box(city,c.wall,i*2.2,4.06,18.36,2.18,9,1.5)
  windowBay(city,i*2.2,3.98,17.58,1.95,7.86,pi)
 }
 for(let j=0;j<3;j++){
  const z=11.64-j*6.29
  for(const s of [-1,1]){
   const arc=group(lights,0,0,z)
   line(arc,metal,[[s*7.01,7.11,0],[s*5.1,5.7,.21],[s*2.65,5.16,.53],[0,5.07,.61]],.021)
   for(let i=0;i<6;i++){
    const x=(i+.5)*1.129
    const h=5.066+2.03*(x/7)**3.1
    lantern(arc,s*x,h-.189,.61-x*x*.013,c.lamp,i%2?.084:.129)
    if(j>0&&i%2===0)glow(root,0xffb944,s*x,h-.22,z+.8-x*x*.013,1.88,.4)
   }
  }
 }
 for(let z of [-1.94,10.22])mandala(road,0,.009,z,1.55)
 bake(city,true);bake(road,true);bake(lights)
 c.breaks.push([lights,6.44,1.98,7.4,.22,0])
 // Each span has a separate bearing and can fall into the ravine.
 for(let i=0;i<7;i++){
  const a=group(root,0,0,-6.21-i*2)
  box(a,surface.paving,0,-.51,0,5.84,.996,1.996)
  for(let s of [-1,1]){
   box(a,blue,2.786*s,.082,0,.34,.293,2)
   box(a,metal,2.804*s,.71,0,.157,.094,2)
   box(a,metal,1.946*s,-.001,0,.076,.024,2)
   cyl(a,blue,2.78*s,.488,0,.163,.942,.194,8)
   lantern(a,s*2.78,1.12,0,c.lamp,.144)
   for(let k of [-1,1])diamond(a,metal,s*2.8,.43,k*.54,.055,.314,.164)
   if(i%2)box(a,c.wall,2.28*s,-7,0,.892,12.69,1.49)
  }
  bake(a,true)
  c.breaks.push([a,4.41+(6-i)*.38,2.66,18,sin(i*32)*1.53,sin(i+1)*2.3])
 }
}
function bazaar(v,c){
 const {root}=v
 for(let i=0;i<5;i++){
  const s=i===0||i===2||i===4?-1:1
  const x=s*4.86,z=[7.48,8.44,-2.14,-3.33,11.79][i]
  const stall=group(root,x,0,z),g=group(stall)
  g.rotation.y=-s*.87
  const fabric=i%2===0?c.cloth:c.teal
  for(let j=0;j<9;j++){
   const u=(j-4)*.361
   const a=group(g,u,2.45,.19)
   box(a,j%2?c.linen:fabric,0,0,0,.369,.051,2.51).rotation.x=.29
   box(a,j%2?c.linen:fabric,0,-.463,1.181,.362,.249,.042)
   diamond(a,j%2?c.linen:fabric,0,-.574,1.18,.182,.157,.029)
   for(const s of [-1,1])rod(a,metal,[0,-.731,1.211],[s*.18,-.58,1.211],.013,4)
   diamond(a,j%2?metal:gold,0,-.519,1.221,.048,.093,.018)
  }
  for(let b of [-1,1]){
   for(let f of [-1,1])cyl(g,c.wood,b*1.47,f<0?1.4:1.04,f<0?-.94:1.22,.049,f<0?2.86:2.18,.062,8)
   lantern(g,1.365*b,1.77,1.2,c.lamp,.119)
   for(const y of [.24,.68])box(g,metal,b*1.312,y,1.139,.049,.313,.027)
   rod(g,metal,[b*1.53,2.08,1.43],[b*1.53,2.86,-1.01],.043)
  }
  box(g,c.wood,0,.39,.56,2.76,.77,1.08)
  for(let j=0;j<13;j++)box(g,c.wood,(j-6)*.221,.43,1.117,.204,.732,.047)
  for(let y of [.177,.789])box(g,metal,0,y,.576,2.92,.047,1.19)
  for(let j=-1;j<=1;j++){
   box(g,c.trim,.91*j,.84,.562,.856,.124,.95)
   box(g,c.wood,.91*j,.925,1.059,.886,.143,.051)
   diamond(g,metal,.91*j,.402,1.162,.17,.201,.031)
   diamond(g,dark,.91*j,.402,1.186,.091,.122,.028)
   for(let k=0;k<14;k++){
    const u=.91*j+.248*((k%3)-1)+.037*sin(k*17),w=.591+.244*((Math.floor(k/3)%3)-1)+.034*cos(k*8)
    const fruit=mesh(g,new T.IcosahedronGeometry(.12,1),i===0?c.red:[c.red,c.pear,c.teal][j+1],u,1.01+(k>8?.176:0),w)
    fruit.scale.y=.947
    rod(g,c.wood,[u,fruit.position.y+.08,w],[u+.027,fruit.position.y+.153,w],.013,4)
   }
  }
  bake(g,true)
  shadow(root,x,.013,z,4.93)
  c.breaks.push([stall,6.32+.38*i,1.29,.74,s*1.12,-s*.61])
 }
 const child=group(root,-2.98,0,7.42)
 v.girl=child
 mesh(child,new T.PlaneGeometry(.977,1.47),new T.MeshBasicMaterial({map:v.tex.girl,side:T.DoubleSide,alphaTest:.25,transparent:true,toneMapped:false}),0,.739,0)
 const shade=shadow(child,0,.011,0,1.06)
 v.animate((t,d)=>{
  const u=d.step===3?Math.max(0,d.age-2.6):0
  child.visible=!c.fall&&u<5.9&&Math.hypot(v.cam.position.x-child.position.x,v.cam.position.z-child.position.z)>.82
  child.position.set(-2.47+.31*u,.015+.031*sin(t*2+u*12),7.03-2.08*u)
  child.rotation.y=Math.atan2(v.cam.position.x-child.position.x,v.cam.position.z-child.position.z)
  shade.position.y=.013-child.position.y
 })
}
function engine(v,c){
 const {root}=v,frame=group(root,4.84,0,1.13),base=group(frame)
 frame.rotation.y=-.716
 for(const y of [.16,.42,.71])cyl(base,y===.42?metal:blue,0,y,0,1.84-y,.24,1.98-y,12)
 for(const s of [-1,1]){
  cyl(base,c.wall,s*1.37,1.23,0,.17,2.4,.282,10)
  spire(base,s*1.37,2.39,0,.983,.29,blue)
 }
 const hub=group(frame,0,2.08,0)
 for(const [r,z,w,m] of [[1.302,0,.128,metal],[1.218,.112,.028,gold],[.919,.019,.061,metal],[.522,.071,.061,gold]])ring(hub,m,0,0,z,r,w)
 for(let i=0;i<36;i++){
  const a=group(hub);a.rotation.z=i*pi/18
  box(a,metal,0,1.431,0,.124,.203,.188)
  if(!(i%3))diamond(a,gold,0,.723,.074,.104,.312,.094)
 }
 diamond(base,c.flux,0,2.08,.23,.327,.666,.36)
 disc(base,dark,0,2.08,-.315,1.27,.155)
 const fire=glow(frame,0x70ffff,0,2.06,.56,3.6)
 bake(base,true);bake(hub)
 c.breaks.push([frame,6.064,1.64,.272,-1.51,.06])
 const pipes=[]
 for(let j=0;j<12;j++){
  const q=group(root,0,0,3.14-j*1.91)
  for(let b of [-1,1])box(q,c.flux,b*2.236,.004,0,.039,.019,1.87)
  if(j===0)box(q,c.flux,3.01,.019,0,1.53,.022,.045)
  bake(q)
  pipes.push(q)
 }
 v.animate((t,d)=>{
  const on=c.fall?d.age<5.87:d.step>=2
  hub.rotation.z=c.fall?-Math.min(6,d.age)*1.2:-t*(on?1.22:.118)
  fire.material.opacity=on?.74+.085*sin(4*t):.116
  pipes.forEach((p,i)=>p.visible=on&&(c.fall?d.age<5.31-i*.104:d.step>2||d.age>i*.155))
 })
}
export function kingdom(v,fall){
 const dye=(color,roughness=.74)=>enamel(color,.096,roughness)
 const cloth=color=>{const m=dye(color);m.side=T.DoubleSide;return m}
 const c={fall,breaks:[],wall:dye(0x4a4140),trim:dye(0xb49770),wood:dye(0x67422b),linen:dye(0xffdfa4),cloth:cloth(0x922134),teal:cloth(0x155368),red:dye(0xb92110,.31),pear:dye(0xf9bb23),lamp:new T.MeshBasicMaterial({color:0xffdd8b}),flux:new T.MeshBasicMaterial({color:0x91ffff})}
 palace(v,c);highStreet(v,c);bazaar(v,c);engine(v,c)
 if(!fall){
  neighbourhoods(v,c)
  residents(v,c)
  for(const [i,[x,y,z,name]] of [[-3.74,1.29,8.22,'苹果摊'],[4.63,2.06,1.23,'工坊炉心'],[0,2.34,-6.4,'王桥']].entries())v.pin('visit'+i,group(v.root,x,y,z),name,'place',.58)
 }
 disaster(v,c)
}
