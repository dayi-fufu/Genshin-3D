import * as T from 'three'
import {mesh,group,bake,line,blade,flower,box,cyl,disc,ring,rod,diamond,star,metal,stone,gold,dark,blue,mat,glow,shadow,enamel,pi,sin,cos} from './model.js'
import {column,mandala} from './world.js'
import {tree} from './botany.js'
import {trailing,windowBay,spire,surface,filigree} from './detail.js'
import {colors} from './rules.mjs'
import {shine} from './objects.js'
import {land,trunks,pillars,sites,crossings,shortcuts,ground,opened,notes} from './field.mjs'

function tower(parent,x,y,z,h,r,c){
 const g=group(parent,x,y,z)
 cyl(g,dark,0,h*.44,0,r*.9,h*1.1,r*1.3,8)
 for(let j=0;j<8;j++){
  const b=group(g);b.rotation.y=j*pi/4
  windowBay(b,0,.78*h,r,.56*r,.32*h)
  box(b,stone,.36*r,.58*h,r,.13*r,.88*h,.13*r)
 }
 for(let m of [.1,.57,.96,1])cyl(g,m===1?metal:blue,0,h*m,0,r*1.26,.26,r*1.24,8)
 spire(g,0,h,0,h*.48,r*1.25,c===1?blue:dark)
 for(let v of [-1,1])trailing(g,v*r*.5,h,r*1.1,r*1.28,h*.43,0,c===0)
}

export function landscape(root){
 const city=group(root),paving=group(root),goldLeaf=group(root)
 const cliff=enamel(0x423d40,.03,.92),moss=enamel(0x566449,.04,.94)
 // Continuous streets, cliff terraces, outlying suspended ruins.
 for(const [l,r,t,b,y,c] of land){
  const x=(l+r)/2,z=(t+b)/2,w=r-l,h=b-t
  box(paving,c===3?blue:c===1?stone:surface.paving,x,y-.36,z,w,.72,h)
  box(city,cliff,x,y-3.72,z,w-.12,6.12,h-.12)
  for(const side of [-1,1]){
   const edge=side===1?r:l
   box(paving,metal,edge-side*.29,y+.008,z,.058,.025,h)
   box(paving,metal,x,y+.009,z+side*(h*.5-.29),w,.025,.058)
   for(let j=0;j<h;j+=3){
    const a=z-h/2+j+1.3
    diamond(city,c===2?moss:cliff,edge,y-4,a,1.42,3.78,2.25)
    if(y>0)trailing(city,edge,y-.2,a,4,3+sin(a),side*pi/2,c===0)
   }
   for(let j=0;j<w;j+=4){
    const a=x-w/2+j+1.8
    diamond(city,cliff,a,y-4,z+side*h/2,2.96,3.45,1.36)
    if(y>0)trailing(city,a,y-.2,z+side*h/2,5,3+cos(a),side===1?0:pi,c===0)
   }
  }
 }
 let treeBase
 for(const [x,z,r] of trunks){
  const y=ground({},x,z)
  if(!treeBase)treeBase=tree(root,x,y,z,r*1.02)
  else{
   const q=treeBase.clone()
   q.scale.setScalar(r*1.02);q.position.set(x,y,z);q.rotation.y=x*1.1
   root.add(q)
  }
  shadow(root,x,y+.04,z,6*r)
  for(let j=0;j<11;j++){
   const a=j*2.4
   const q=group(goldLeaf,x+r*cos(a),y,z+r*sin(a))
   q.rotation.y=a
   for(let k=0;k<4;k++)blade(q,k%2?0x395328:0x7c9743,0,0,0,.095,.64,.43).rotation.z=(k-2)*.55
   if(j%3===0)flower(q,0,.31,0,0xffe5bd).scale.setScalar(.27)
  }
 }
 for(const [x,z] of pillars){
  column(city,x,0,z,6.9,.44)
  spire(city,x,7,z,2.93,.69,blue)
  trailing(city,x,6.88,z+.52,2.72,3.12)
  shadow(root,x,.03,z,3.5)
 }
 // Transverse arcade, framing the branching roads out of the central square.
 for(const s of [-1,1]){
  const q=group(city,12*s,3.4,9.5);q.rotation.y=pi/2
  for(const [r,m,w] of [[3.5,stone,.33],[3.15,metal,.057],[3.75,metal,.047]])ring(q,m,0,0,0,r,w,52,pi)
  star(q,shine,0,3.19,0,.55)
  for(const j of [-1,1]){
   tower(city,s*16,-.2,25+j*9,9+j*2,1.6,0)
   tower(city,s*6,0,-45-j*2,15+j*3,2.17,1)
   tower(city,-26+j*9,3,-36+s*1.85,12,1.7,0)
  }
 }
 for(let i=0;i<36;i++){
  const x=55*sin(i*2.4),z=62*cos(i*2.4),h=7+8*cos(i*5.1)
  if(i%3===0)tower(city,x,-4,z,h+9,2.5,i%4)
  else{
   const q=mesh(city,new T.DodecahedronGeometry(1,0),cliff,x,-5,z)
   q.scale.set(3,6+Math.abs(h),3)
   q.rotation.z=sin(i)*.33
   spire(city,x,h*.41,z,6,1.2,stone)
  }
 }
 // The loom is visible long before it can be used.
 mandala(paving,0,.046,13,6.12)
 for(let s of [-1,1]){
  column(city,6.36*s,0,.4,10,.76)
  spire(city,6.36*s,10,.4,4.3,.89,dark)
  windowBay(city,7.92*s,4.2,-.12,2,8.6)
  for(let j=0;j<6;j++){
   let q=group(city,s*(6.25+j*.49),0,.2)
   trailing(q,9.6,0,.85,1.5,1.3+j*.46,0,true)
  }
 }
 ring(city,metal,0,4,0,6.36,.156,64,pi)
 ring(city,gold,0,4,0,5.94,.057,64,pi)
 for(let j=0;j<32;j++){
  const p=group(city,0,4,0);p.rotation.z=pi*(j/31-.5)
  diamond(p,metal,0,6.17,0,.15,j%3?.25:.66,.145)
 }
 // Clockmaker's workshop and massive pendulum.
 const clock=group(city,-33,0,17.7)
 filigree(clock,0,4.87,0,2.65,48)
 rod(clock,metal,[0,5.82,0],[0,1.89,0],.082)
 disc(clock,metal,0,1.97,0,.78,.22)
 star(clock,shine,0,1.97,.17,.46)
 for(const x of [-2.4,2.4])column(clock,x,0,0,5.66,.33)
 for(let j=0;j<6;j++){
  const p=group(city,-41,0,3+j*3.62);p.rotation.y=pi/2
  windowBay(p,0,3,0,3.58,6)
  column(p,-1.78,0,0,6.2,.27)
 }
 // Observatory, outer orbit and broken glass spires.
 for(let k=0;k<4;k++){
  const r=ring(city,metal,10,2,-4,1.7+k*.24,.036)
  r.rotation.set(.44*k,.64*k,.11)
 }
 star(city,mat(colors[1],true),10,2,-4,.83,.22,8)
 for(let k=0;k<18;k++){
  const x=5.7+cos(k*2.39)*3,z=-16-.46*k
  diamond(city,k%4?blue:mat(colors[1],true),k%2?x:-x,3+sin(k)*2,z,.36,.91+Math.abs(sin(k*3)),.36)
 }
 // Windbreak over the camp and a bed of ferns.
 for(let s of [-1,1]){
  rod(city,metal,[38,0,12+s*4.1],[38,4.9,12+s*4.1],.064)
  const tent=box(city,enamel(0x985333),38,4.1,12+s*2.12,6,.16,4.6)
  tent.rotation.x=s*.39
  for(let i=0;i<12;i++)diamond(city,metal,35,3.3,12+s*(.33*i+.2),.083,.17,.083)
 }
 for(let j=0;j<8;j++){
  const x=27+j%4*1.94,z=32+Math.floor(j/4)*3
  box(city,dark,x,.85,z,.83,1.71,.43)
  star(city,metal,x,1.23,z-.23,.24)
  diamond(city,blue,x,1.74,z,.56,.55,.32)
 }
 // Vault over the drowned tomb.
 for(let j=0;j<4;j++){
  const z=38+j*4.5
  for(const x of [-7.93,11.93])column(city,x,-4,z,5.9,.53)
  ring(city,blue,2,1.8,z,9.95,.44,48,pi).scale.y=.58
  ring(city,metal,2,1.8,z,9.48,.066,48,pi).scale.y=.58
 }
 // Broken cliff ledges shelter the roads and keep the outline irregular from above.
 const ridge=new T.DodecahedronGeometry(1,0)
 for(let j=0;j<126;j++){
  const a=j*2.391,b=51+7*cos(j*11.4),x=b*cos(a),z=7+b*sin(a)
  if(land.some(([l,r,t,u])=>x>l-3&&x<r+3&&z>t-3&&z<u+3))continue
  const r=2.35+1.3*sin(17*j)
  const rock=mesh(city,ridge,j%4?cliff:moss,x,-3,z)
  rock.rotation.set(.11*sin(j),j*.42,.28*cos(j))
  rock.scale.set(r,3+r*(1+cos(j*1.28)),r*1.7)
  if(j%3===1)trailing(city,x,1,z+r,r*2.1,4.6,a)
 }
 for(const [x,z,w,h,turn] of [[-28,24,25,0,pi],[-41,11,21,0,pi/2],[42,7,21,0,-pi/2],[1,-42,26,6,0],[32,-33.8,20,4,0],[31.7,28,16,0,-pi/2],[-37.8,-23,19,4,pi/2]]){
  const q=group(city,x,h,z);q.rotation.y=turn
  for(let k=0;k<w;k+=2.5){
   const u=k-w*.5+1.25
   box(q,blue,u,.37,0,2.43,.81,.48)
   box(q,metal,u,.76,0,2.47,.09,.62)
   if(k%5===0)diamond(q,shine,u,.99,0,.072,.26,.072)
   trailing(q,u,.85,.2,3,.93)
  }
 }
 for(const [x,z,angle,span,tone] of [[-9,10,-pi/2,23,0],[0,-2,pi,11,1],[10,10,pi/2,22,2],[9,16,0,10,3]]){
  const road=group(paving,x,.022,z);road.rotation.y=angle
  for(const s of [-1,1]){
   box(road,metal,1.7*s,0,span/2,.051,.025,span)
   box(road,dark,1.8*s,0,span/2,.076,.024,span)
   for(let j=0;j<span;j+=2){
    diamond(road,blue,1.69*s,0,j,.16,.023,.33)
    diamond(road,mat(colors[tone],true),1.69*s,.024,j,.054,.01,.14)
   }
  }
 }
 // Book stacks, lamps and scrolls distinguish a field record from an ordinary pedestal.
 for(let j=0;j<4;j++){
  const {x,z:stand}=notes[j],z=stand-2
  const table=group(city,x,0,z)
  for(const s of [-1,1]){
   cyl(table,metal,.67*s,.46,.32,.063,.91,.094,8)
   cyl(table,gold,.71*s,1.19,-.21,.061,.39,.085,8)
   diamond(table,shine,.71*s,1.49,-.21,.068,.155,.068)
   glow(root,0xffc469,x+.71*s,1.49,z-.21,1.55,.71)
  }
  for(const y of [.14,.72])box(table,metal,0,y,.35,1.61,.059,.037)
  star(table,metal,0,.43,.34,.24)
 }
 for(const o of sites){
  const y=land.find(([l,r,t,b])=>o.x>=l&&o.x<=r&&o.z>=t&&o.z<=b)[4]
  const p=group(paving,o.x,y+.031,o.z)
  p.rotation.y=o.yaw
  for(const r of [1.44,1.61])ring(p,metal,0,0,0,r,.031).rotation.x=pi/2
  star(p,gold,0,0,0,.76,.2,8,.018).rotation.x=-pi/2
 }
 bake(city,true);bake(paving);bake(goldLeaf)
}
export function scenery(g,i){
 const set=group(g),ink=mat(colors[Math.floor(i/3)],true)
 // Devices are set into their surroundings at different scales and heights.
 if(i===0){
  disc(set,dark,0,2.48,-1.28,3.11,.13)
  filigree(set,0,2.48,-1.15,3,60)
  for(const side of [-1,1])windowBay(set,side*4.2,3,-1.31,1.8,6)
 }else if(i===1){
  for(let s of [-1,1])spire(set,3.73*s,0,0,4.42,.65,blue)
 }else if(i===3){
  for(const s of [-1,1]){
   const q=group(set,3.86*s,0,0);q.rotation.z=-s*.37
   box(q,blue,0,2.12,0,.55,4.4,.72)
   diamond(q,ink,0,4.62,0,.36,1.31,.36)
  }
 }else if(i===4){
  for(let k=0;k<5;k++)ring(set,metal,0,2.35,-3,2.9+k*.29,.031)
 }else if(i===6||i===8){
  for(let x of [-3.6,3.6])trailing(set,x,4,0,2.8,4)
  for(let j=0;j<10;j++)line(set,0x4a4623,[[3*cos(j),-.22,.92],[3.8*cos(j),2,-.6],[4*sin(j),5,-.8]],.08)
 }else if(i===9||i===10){
  for(let j=0;j<5;j++){
   box(set,dark,(j-2)*1.6,.59,-.92,1.19,1.5,.51)
   diamond(set,ink,(j-2)*1.6,1.37,-.92,.19,.52,.19)
  }
 }
 bake(set,true)
}
export function prop(root,o){
 const {x,z,yaw,i,kind}=o,ink=mat(colors[i],true)
 const h=land.find(([l,r,t,b])=>x>=l&&x<=r&&z>=t&&z<=b)[4]
 const q=group(root,x,h,z-2*cos(yaw)),b=group(q)
 q.rotation.y=yaw
 if(kind==='note'){
  box(b,dark,0,.5,0,1.6,.91,.66)
  box(b,metal,0,.96,0,1.86,.09,.92)
  for(const s of [-1,1]){
   const page=group(b,.29*s,1.078,.03);page.rotation.z=.19*s
   box(page,stone,0,0,0,.58,.086,.68)
   for(let k=-3;k<=3;k++)box(page,metal,0,.046,k*.075,.32+.11*cos(k),.011,.015)
  }
  star(b,ink,0,1.61,0,.29)
 }else if(kind==='fault'){
  for(const s of [-1,1]){
   cyl(b,blue,2.05*s,1.03,0,.19,2,.39,8)
   diamond(b,ink,2.05*s,2.28,0,.19,.47,.19)
  }
  ring(b,ink,0,.046,2,1.64,.044).rotation.x=-pi/2
 }else{
  cyl(b,dark,0,.4,0,.36,.87,.57,8)
  cyl(b,metal,0,.83,0,.53,.08,.62,8)
  if(kind==='trace')star(b,ink,0,1.54,0,.49,.21,8)
  else{
   ring(b,metal,0,1.53,0,.54,.044)
   if(i===0)cyl(b,gold,0,1.51,0,.18,.53,.33,8)
   if(i===1)diamond(b,ink,0,1.53,0,.15,.77,.16)
   if(i===2)flower(b,0,1.53,0,0x89ffce).rotation.x=.87
   if(i===3){disc(b,metal,0,1.53,0,.34,.09);star(b,ink,0,1.53,.09,.18)}
  }
 }
 bake(b,true);glow(q,colors[i],0,1.58,0,2.18,.58)
 return q
}
// The same endpoints define the grade of the walkable surface and its animated mesh.
export function changingGround(root,river){
 const changes=[]
 function slab(g,w,len,c){
  box(g,c,0,-.16,0,w,.32,len)
  for(const s of [-1,1])box(g,metal,(w/2-.07)*s,.018,0,.11,.055,len)
 }
 for(const [i,[x,a,b,h]] of crossings.entries()){
  const span=b-a,length=Math.hypot(span,h),way=group(root,x,h/2,(a+b)/2)
  way.rotation.x=-Math.atan(h/span)
  if(i===0){
   for(let j=0;j<9;j++){
    const q=group(way,0,0,(j-4)*length/9)
    slab(q,5.2,length/9-.018,surface.paving)
    for(const s of [-1,1]){
     box(q,stone,2.49*s,.27,0,.32,.61,length/9)
     box(q,gold,2.49*s,.59,0,.35,.04,length/9)
     if(j%2===0)diamond(q,shine,2.49*s,.86,0,.091,.31,.091)
    }
    bake(q,true)
    changes.push((d,dt)=>{
     const f=opened(d,i)?1:0
     q.position.y+=(f? -q.position.y:-2.95+sin(j*8)*1.92-q.position.y)*Math.min(1,dt*(4+j))
     q.rotation.z=-q.position.y*.22*cos(j)
    })
   }
  }else if(i===1){
   const p=group(way)
   for(let j=-4;j<=4;j++){
    const q=group(p,0,0,j*length/9)
    slab(q,5.24,length/9-.014,blue)
    for(const s of [-1,1])diamond(q,mat(colors[i],true),s*2,.024,0,.24,.05,.59)
   }
   bake(p,true)
   changes.push((d,dt)=>{
    const f=Math.min(1,dt*6),n=d.field.paths[i]
    p.rotation.z+=((n?0:pi/2)-p.rotation.z)*f
    p.rotation.y+=((n===2?0:pi/2)-p.rotation.y)*f
   })
  }else if(i===2){
   const plant=group(way,0,0,length*.5)
   for(let k=0;k<11;k++){
    const pts=Array.from({length:11},(_,j)=>[(k-5)*.456+sin(j+k)*.18,-.21+.066*cos(k+j),-j*length/10])
    line(plant,enamel(k%2?0x694c29:0x5b7731,.025,.84),pts,.286)
    for(let j=0;j<14;j++){
     const p=group(plant,(k-5)*.45,.048,-length*(j+.22)/14)
     p.rotation.y=j*k
     blade(p,j%2?0x536932:0x809344,0,0,0,.19,.68,.24).rotation.x=1.42
     if(k===0||k===10)flower(p,0,.25,0,j%2?0xffca74:0xffecc0).scale.setScalar(.37)
    }
   }
   bake(plant,true)
   changes.push((d,dt)=>plant.scale.z+=([.045,.34,.6,1][d.field.paths[i]]-plant.scale.z)*Math.min(1,dt*3))
  }else{
   const steps=group(root)
   for(let j=0;j<20;j++){
    const q=group(steps,x,(j+.5)*h/20,a+(j+.5)*span/20)
    slab(q,5.2,span/20,stone)
    for(const s of [-1,1])box(q,blue,2.61*s,.21,0,.31,.6,.5)
   }
   bake(steps,true)
   const water=group(root)
   const walls=group(root)
   for(const s of [-1,1]){
    box(walls,blue,7+3*s,-2.34,32,.58,5.11,10.45)
    box(walls,metal,7+3*s,.242,32,.66,.09,10.45)
    box(walls,dark,2+11*s,-2.34,45,.52,5,16)
    for(let j=0;j<4;j++)windowBay(walls,2+10.78*s,-.48,39+j*4,3.82,6.9,-s*pi/2)
   }
   box(walls,blue,-2.45,-2.13,37,13.3,4.73,.57)
   box(walls,blue,11.51,-2.13,37,3,4.73,.57)
   bake(walls,true)
   for(const [u,z,w,len] of [[7,32,5.6,10],[2,45,22,16]])box(water,river,u,-.077,z,w,.12,len)
   const flames=[]
   for(let j=0;j<3;j++){
    const g=group(water,7+(j-1)*1.36,0,29+3*j)
    diamond(g,mat(colors[i],true),0,.41,0,.17,.42,.17)
    glow(g,colors[i],0,.34,0,1.66,.61)
    for(let k=1;k<4;k++)ring(g,metal,0,0,0,.44*k,.015).rotation.x=pi/2
    flames.push(g)
   }
   changes.push((d,dt,t)=>{
    const n=d.field.paths[i]
    water.position.y+=(-1.5*n-water.position.y)*Math.min(1,dt*3)
    flames.forEach((g,j)=>{g.visible=j>=n;g.scale.setScalar(1+.14*sin(t*1.6+j))})
   })
  }
 }
 for(const [a,b,z,h,k,i,j] of shortcuts){
  const bridge=group(root,(a+b)/2,(h+k)/2,z)
  slab(bridge,4,Math.hypot(b-a,k-h),stone)
  bridge.rotation.order='YXZ'
  bridge.rotation.set(-Math.atan((k-h)/(b-a)),pi/2,0)
  bake(bridge,true)
  changes.push(d=>{bridge.visible=opened(d,i)&&opened(d,j)})
 }
 let fresh=true
 return (d,dt,t)=>{
  changes.forEach(f=>f(d,fresh?1:dt,t))
  fresh=false
 }
}
