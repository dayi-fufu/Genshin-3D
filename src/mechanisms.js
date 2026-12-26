import * as T from 'three'
import {group,bake,mesh,box,sphere,cyl,disc,ring,rod,line,diamond,star,metal,stone,gold,dark,blue,mat,glow,flower,blade,pi,sin,cos,tau} from './model.js'
import {filigree,spire} from './detail.js'
import {shine,ice} from './objects.js'
import {names5} from './chapters.js'
import {colors} from './rules.mjs'
import {bells,capacity,ferry,heights,intact,islands,passengers} from './chain.mjs'
const cyan=mat(0x85efff,true),green=mat(0x90ffbd,true)
function wheel(g,r){
 const q=group(g)
 ring(q,metal,0,0,0,r,.058);ring(q,gold,0,0,.02,r*.81,.025)
 for(let j=0;j<24;j++){
  const h=group(q);h.rotation.z=j*pi/12
  box(h,metal,0,r,0,.09,.19,.112)
  if(j%4===0)diamond(h,gold,0,r*.45,0,.067,r*.43,.045)
 }
 disc(q,blue,0,0,0,.24,.15)
 ring(q,gold,0,0,.08,.23,.024)
 return bake(q,true)
}
function tree(q,x,y,z,size){
 const g=group(q,x,y,z);g.scale.setScalar(size)
 cyl(g,0x61391f,0,.36,0,.049,.75,.1,7)
 for(let a=0;a<13;a++){
  const h=group(g,0,.27+a*.028,0)
  h.rotation.y=a*2.4
  blade(h,a%3?0x28614c:0x749c55,0,0,0,.109,.56,.23).rotation.z=.58+a*.043
 }
}
function urn(q,x,y,z,r,m){
 const h=group(q,x,y,z)
 for(const [v,w,H,s,c] of [[0,.92,.12,1,dark],[.083,.95,.048,.98,gold],[.24,.69,.28,.78,blue],[.44,.98,.17,.68,metal],[.53,1,.049,1,gold]]){
  cyl(h,c,0,v*r,0,w*r,r*H,s*r,16)
 }
 cyl(h,m,0,.557*r,0,.89*r,.015,.9*r,24)
 for(let k=0;k<12;k++){
  let a=group(h);a.rotation.y=k*pi/6
  diamond(a,metal,0,.31*r,.73*r,.09*r,.21*r,.044*r)
 }
 return h
}
function bell(g){
 const q=group(g)
 for(const [y,w,a,b,m] of [[.65,.09,.17,.16,gold],[.51,.18,.22,.37,metal],[.14,.58,.37,.51,metal],[-.27,.26,.51,.72,metal],[-.41,.11,.73,.76,gold],[-.49,.04,.74,.75,dark]]){
  cyl(q,m,0,y,0,a,w,b,32)
 }
 for(let j=0;j<12;j++){
  let h=group(q);h.rotation.y=j*pi/6
  diamond(h,gold,0,.05,.48,.084,.26,.032).rotation.x=-.25
 }
 ring(q,metal,0,.87,0,.165,.046)
 sphere(q,gold,0,-.54,0,.15)
 bake(q,true)
}
function island(g,i){
 const q=group(g)
 cyl(q,dark,0,-.41,0,.85,.78,.32,7)
 cyl(q,metal,0,-.03,0,.88,.09,.85,7)
 cyl(q,i===3?cyan:stone,0,.045,0,.83,.095,.86,7)
 for(let j=0;j<5;j++){
  const x=(j-2)*.246,z=.22*cos(3.71*j),h=.62+.73*sin(j*.76)
  if(!i){
   cyl(q,blue,x,h*.48,z,.01,h,.39,6)
   cyl(q,stone,x,h*.77,z,.01,h*.47,.19,6)
  }else if(i===1)tree(q,x,.05,z,h)
  else if(i===2){
   box(q,stone,x,h*.29,z,.255,h*.55,.31)
   spire(q,x,h*.56,z,h*.45,.165,blue)
  }else{
   ring(q,cyan,x,.13,z,.3,.024,16,pi).scale.y=.46
  }
 }
 return bake(q,true)
}
function soul(g,m){
 const q=group(g)
 for(const s of [-1,1]){
  cyl(q,metal,0,.41*s,0,s<0?.37:.12,.22,s<0?.12:.37,6)
  cyl(q,gold,0,.316*s,0,.38,.042,.38,6)
  diamond(q,gold,0,.58*s,0,.091,.19,.091)
 }
 for(let j=0;j<6;j++)rod(q,gold,[.34*sin(j*pi/3),-.32,.34*cos(j*pi/3)],[.34*sin(j*pi/3),.32,.34*cos(j*pi/3)],.016)
 diamond(q,m,0,0,0,.19,.38,.19);bake(q)
}
export function mechanism(g,n,bind){
 const c=Math.floor(n/3),tone=colors[c],light=mat(tone,true),frame=group(g),ticks=[]
 const drift=(o,k,x)=>{o[k]+= (x-o[k])*speed}
 let speed=1
 function node(i,x,y,label,z=.25){
  const q=group(g,x,y,z),anchor=group(g,x,y,z+.14),p=bind(String(i),anchor,label)
  const aura=glow(q,tone,0,0,.16,2.6,.31)
  const mark=(on,name=label,blocked=false)=>{
   aura.material.opacity=on?.79:.17;p.label=name;p.blocked=blocked
  }
  return {q,mark,p,anchor}
 }
 if(n===0||n===2){
  const dial=group(frame,0,.34,-.84)
  filigree(dial,0,0,0,2.09,60)
  for(let i=0;i<12;i++){
   let r=group(dial);r.rotation.z=i*pi/6
   diamond(r,metal,0,1.61,0,.074,.24,.089)
  }
  const hand=group(g,0,.34,-.81)
  diamond(hand,gold,0,.56,0,.084,1.46,.074);star(hand,shine,0,0,.1,.23)
  ticks.push((t,p)=>drift(hand.rotation,'z',n===0?p.era*2.09:(3-p.beat)*.53))
 }
 if(n===0){
  for(let i=0;i<3;i++){
   const {q,mark}=node(i,(i-1)*1.99,i===1?.55:-.13,'锁定')
   const face=wheel(q,i===1?1:.82)
   const gem=star(q,light,0,0,.18,.19)
   ticks.push((t,p)=>{
    const fixed=p.locks.includes(i),whole=fixed||intact[i]===p.era
    drift(q.rotation,'y',whole?0:i===1?1.07:-1.07)
    drift(q.position,'y',(i===1?.55:-.13)+(whole?0:.61*sin(t*1.7+i)+.22))
    face.rotation.z=fixed?0:(i===1?1:-1)*t*.35;gem.visible=whole
    mark(whole,fixed?'已定':whole?'锁定':'残缺',fixed)
   })
  }
 }else if(n===1){
  for(let i=0;i<3;i++){
   const x=(i-1)*1.86,{q,mark,anchor}=node(i,x,0,'锚定')
   const top=(i-1)*.74
   for(let j=0;j<8;j++)box(frame,shine,x-.77+j*.22,top,.99,.13,.031,.038)
   box(q,stone,0,-.21,0,1.76,.39,1.5)
   box(q,metal,0,-.049,.76,1.76,.061,.025)
   for(let j=0;j<7;j++)diamond(q,j%2?gold:blue,(j-3)*.25,-.26,.74,.13,.15,.054)
   cyl(q,dark,0,-1.23,0,.73,1.7,.38,8);bake(q,true)
   ticks.push((t,p)=>{
    const fixed=p.locks.includes(i),h=fixed?i+1:heights[i][p.era]
    drift(q.position,'y',(h-2)*.74)
    anchor.position.y=(h-2)*.74
    mark(h===i+1,fixed?'已定':('第'+h+'阶'),fixed)
   })
  }
 }else if(n===2){
  for(let i=0;i<3;i++){
   let x=(i-1)*2,{q,mark}=node(i,x,.02,bells[i]+'钟')
   bell(q);rod(frame,gold,[x,.91,.25],[x,3,.25],.023)
   ticks.push((t,p)=>{const hit=p.last===i;q.rotation.z=hit?.25*sin(t*4):0;mark(hit,bells[i]+'钟'+(hit?' · 回声':''))})
  }
 }else if(n===3){
  for(let i=0;i<3;i++){
   const {q,mark}=node(i,(i-1)*2.14,0,'转门')
   filigree(q,0,0,0,.96,24)
   disc(q,dark,0,0,-.09,.8,.16)
   diamond(q,cyan,.29,0,.09,.51,.072,.07)
   for(let s of [-1,1])rod(q,cyan,[.44,.26*s,.11],[.7,0,.11],.041)
   bake(q,true)
   const beam=box(g,cyan,i*2.14-3.29,0,.37,2.35,.041,.05)
   const ray=glow(g,tone,0,0,.44,1,.88)
   ticks.push((t,p)=>{
    const on=p.turn.slice(0,i).every(a=>!a)
    let a=-pi/2*p.turn[i]-q.rotation.z
    q.rotation.z+=Math.atan2(sin(a),cos(a))*speed
    ray.visible=beam.visible=on;ray.position.x=beam.position.x+1.11*sin(t*3)
    mark(on,'转门 · '+'→↓←↑'[p.turn[i]])
   })
  }
  const exit=box(g,cyan,3.1,0,.37,2,.041,.05)
  ticks.push((t,p)=>exit.visible=p.turn.every(a=>!a))
 }else if(n===4){
  for(const [i,z] of [-2.6,0,2.55].entries()){
   const q=group(g,0,-.11,z)
   ring(q,light,0,0,0,1.13*(7-z)/7,.025,40,tau/3).rotation.z=i*tau/3
   ring(q,metal,0,0,0,1.27*(7-z)/7,.031,40,tau/3).rotation.z=i*tau/3
   star(q,i===1?shine:cyan,0,0,0,.38,.17)
   glow(q,tone,0,0,0,1.3)
   ticks.push((t,p)=>drift(q.position,'x',(p.seal?1:-1)*1.8*z/7))
  }
  for(let i=-5;i<=5;i++)diamond(frame,metal,.6*i,-1.51,0,.04,.12,.04)
 }else if(n===5){
  for(let i=0;i<4;i++){
   const {q,mark}=node(i,(i-1.5)*1.8,-.27,islands[i])
   island(q,i)
   ticks.push((t,p)=>{
    const slot=p.tiles.indexOf(i),target=(slot-1.5)*1.8
    mark(p.pick===slot,islands[p.tiles[i]])
    drift(q.position,'x',target)
    q.position.y=-.27+Math.min(.85,Math.abs(q.position.x-target))+.05*sin(t+i)+(p.pick===slot?.39:0)
   })
  }
 }else if(n===6||n===7){
  for(let i=0;i<3;i++){
   const x=(i-1)*2.07,{q,mark}=node(i,x,-.07,'补给'),h=n===6?capacity[i]:5
   const rack=group(frame,x,-1.34,0)
   urn(rack,0,0,0,.87,blue)
   const fill=cyl(q,n===6||!i?cyan:i===1?shine:green,0,0,0,.48,1,.48,24)
   for(let k=0;k<=h;k++)ring(rack,k===0||k===h?gold:metal,0,.56+k*1.63/h,.25,.56,.028,30).rotation.x=pi/2
   for(let j of [-1,1])rod(rack,gold,[j*.55,.52,.25],[j*.55,2.24,.25],.031)
   if(n===7){
    if(i===2)tree(rack,0,2.16,.25,.86)
    else diamond(rack,i?shine:cyan,0,2.47,.25,.2,.45,.2)
   }
   ticks.push((t,p)=>{
    const val=n===6?p.water[i]:p.supply[i]
    drift(fill.scale,'y',Math.max(.001,val*1.63/h))
    fill.position.y=-.69+fill.scale.y/2
    mark(p.pick===i,(n===6?['母树','幼苗','量壶'][i]:['取水','添柴','采果'][i])+' '+val+'/'+h)
   })
  }
 }else if(n===8){
  urn(frame,0,-1.8,0,1.47,green)
  for(let i=0;i<4;i++){
   const x=(i-1.5)*1.51,h=.24+.31*sin(i)
   const {q,mark}=node(i,x,h,'剪枝')
   const plant=group(q)
   line(plant,0x396640,[[-x*.86,-1.44-h,0],[-x*.24,-.73,-.21],[0,0,0]],.061)
   for(let j=0;j<5;j++)blade(plant,j%2?0x559e52:0x306243,-x*.16,-.37-j*.097,0,.13,.75,.21).rotation.z=(j%2?1:-1)*(1+j*.14)
   flower(plant,0,0,0,i<2?0xfff7ee:0xffb527).rotation.x=.39
   if(i%2===0){ring(plant,gold,0,0,.39,.47,.047);star(plant,shine,0,0,.47,.25)}
   bake(plant,true)
   ticks.push((t,p)=>{
    const cut=p.cut.includes(i)
    drift(plant.scale,'y',cut?.001:1)
    mark(p.pollen.at(-1)===i,cut?'已剪':(i%2?'':'王印 · ')+(i<2?'白花':'金花'),cut)
   })
  }
 }else if(n===9||n===10){
  for(let i=0;i<(n===9?5:4);i++){
   const x=n===9?(i-2)*1.48:(i-1.5)*1.84
   const {q,mark,anchor}=node(i,x,0,'魂灯')
   soul(q,light)
   urn(frame,x,-1.41,0,.59,dark)
   if(n===10)urn(frame,x,.03,-.93,.54,blue)
   ticks.push((t,p)=>{
    if(n===9){
     const lit=p.lit.includes(i),heard=p.heard.includes(i)
     drift(q.position,'y',lit?.66:-.11+.086*sin(t+i))
     mark(lit||heard&&p.heard.length<5,names5[i]+(lit?' ✦':heard&&p.heard.length<5?' ✓':''),lit)
    }else{
     const on=p.aboard.includes(i)
     drift(q.position,'y',(p.side[i]?1.06:-.4)+(on?.37:0))
     drift(q.position,'z',p.side[i]?-.93:.25)
     anchor.position.y=p.side[i]?1.06:-.4;anchor.position.z=p.side[i]?-.79:.39
     mark(on,passengers[i]+' '+ferry[i]+(on?' ✓':''))
    }
   })
  }
  if(n===10){
   const ship=group(g)
   cyl(ship,metal,0,0,0,.63,.29,.38,8).scale.x=2.33
   ring(ship,gold,0,.51,0,.42,.03);diamond(ship,light,0,.51,0,.11,.24,.11)
   ticks.push((t,p)=>{drift(ship.position,'z',p.boat?-1.1:1.44);drift(ship.position,'y',p.boat?.18:-1.37)})
  }
 }else{
  const knight=group(g)
  soul(knight,light);knight.scale.setScalar(1.6)
  filigree(frame,0,0,-.45,1.85,48)
  for(let i=0;i<3;i++){
   const x=(i-1)*2.44,y=i===1?-.72:.14
   const {q,mark}=node(i,x,y,names5[i],.68)
   for(let j=0;j<19;j++){
    const a=j/18
    ring(q,gold,-x*a,-y*a-.41*sin(a*pi),-.4*a,.102,.023,10).rotation.x=j%2?.97:.19
   }
   star(q,light,0,0,0,.27)
   bake(q)
   ticks.push((t,p)=>{
    const free=[0,2,1].indexOf(i)<p.freed
    q.visible=!free;mark(!free,names5[i],free)
   })
  }
  const release=bind('release',group(g,0,0,.82),'按住誓约')
  const circle=ring(g,light,0,0,.56,1.33,.038,96)
  ticks.push((t,p,hold)=>{
   release.blocked=p.freed<3
   circle.visible=!release.blocked
   circle.scale.setScalar(1-.58*hold)
   knight.rotation.y=t*.22
  })
 }
 bake(frame,true)
 return (t,p,dt,hold)=>{speed=Math.min(1,dt*8);ticks.forEach(f=>f(t,p,hold))}
}

// Miniatures remain in the receiving sockets after pickup.
export function keyModel(prize,n,light){
 const g=group(prize)
 if(n===0){
  ring(g,gold,0,.62,0,.18,.039)
  rod(g,gold,[0,-.72,0],[0,.51,0],.062)
  diamond(g,metal,0,.21,0,.45,.091,.072)
  for(const s of [-1,1]){
   line(g,gold,[[0,-.68,0],[s*.36,-.59,0],[s*.61,-.27,0]],.046)
   diamond(g,light,s*.59,-.27,0,.12,.26,.12).rotation.z=-s*.42
  }
  star(g,light,0,.21,.099,.17)
 }else if(n===1){
  wheel(g,.69)
  diamond(g,light,0,0,.18,.18,.53,.14)
  ring(g,shine,0,0,.06,.62,.014)
 }else if(n===3){
  filigree(g,0,.21,0,.62,24)
  disc(g,blue,0,.21,0,.52,.06)
  star(g,light,0,.21,.061,.38)
  diamond(g,gold,0,-.51,0,.108,.44,.09)
 }else if(n===4){
  for(const s of [-1,1]){
   const q=group(g,s*.22,0,0);q.rotation.z=s*.33
   diamond(q,gold,0,0,0,.24,.83,.24)
   diamond(q,light,0,0,.11,.153,.57,.16)
  }
  ring(g,metal,0,0,0,.68,.027)
 }else if(n===6){
  sphere(g,cyan,0,-.16,0,.49,.48,.49)
  cyl(g,blue,0,.32,0,.178,.45,.23)
  for(const h of [.57,.38])cyl(g,gold,0,h,0,.237,.066)
  for(let j=0;j<6;j++){
   const q=group(g);q.rotation.y=j*pi/3
   ring(q,metal,0,-.16,0,.49,.029)
  }
  ring(g,gold,.34,.22,0,.23,.046)
  cyl(g,metal,0,-.63,0,.28,.13,.35)
 }else if(n===7){
  for(let i=0;i<7;i++){
   const q=group(g,0,-.61,0);q.rotation.y=i*2.4
   blade(q,i%2?green:0x388449,0,0,0,.18,1.06,.41).rotation.z=i*.17
  }
  flower(g,0,.47,0,0xffe1a5).scale.setScalar(.58)
 }else if(n===9){
  bell(g);star(g,light,0,0,.546,.29)
 }else if(n===10){
  g.rotation.z=-.52
  ring(g,gold,0,.49,0,.32,.075)
  star(g,light,0,.49,0,.24)
  rod(g,gold,[0,-.78,0],[0,.17,0],.067)
  for(let j=0;j<2;j++)box(g,metal,.13,-.7+j*.22,0,.31,.1,.13)
 }
 bake(g,true)
}
