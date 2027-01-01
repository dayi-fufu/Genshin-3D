import * as T from 'three'
import {portraitTile,rivalPortrait} from './duel/illustration.js'
import {group,mesh,box,cyl,sphere,ring,diamond,rod,line,metal,gold,blue,dark,shadow,glow,bake,motes,mat,enamel,star,pi,tau,sin,cos} from './model.js'
import {painted,figure,cast} from './residents.js'
import {height} from './city-map.js'
import {raids,lastStand,repelled,people,direction,residentName} from './exodus.mjs'

export function invasion(v,s){
 const {root,animate,pin}=v,g=s.journey
 const sky=group(root),fissures=group(sky)
 const violet=mat(0xcc89ff,true),seam=mat(0xffb17b,true)
 const sparks=motes(group(sky,0,0,-3),1300,32,15,29,0xff9860)
 const portals=[]
 for(const [id,r] of Object.entries({...raids,nail:lastStand})){
  const [x,z]=r.site,y=height(x,z)-1.72
  const base=group(sky,x,y,z),isNail=id==='nail'
  const tone=isNail?0xffbd5a:0xab70ff,ink=isNail?seam:violet
  const seal=group(base,0,.06,0)
  seal.rotation.x=-pi/2
  for(const size of [1.28,1.44,1.91])ring(seal,ink,0,0,0,size,.018)
  const gate=group(base,0,1.96,0),circle=group(gate)
  for(let i=0;i<12;i++){
   const arm=group(circle);arm.rotation.z=tau*i/12
   diamond(arm,i%3===0?gold:ink,0,1.23,0,.056,i%3?.13:.38,.056)
   const seg=group(seal);seg.rotation.z=tau*i/12
   diamond(seg,ink,0,1.61,0,.09,.29,.062)
  }
  for(const r of [1,1.08,1.25])ring(circle,r===1.08?metal:ink,0,0,0,r,.024)
  bake(circle);bake(seal)
  const shade=mesh(gate,new T.CircleGeometry(1,54),new T.MeshBasicMaterial({color:isNail?0x42261a:0x150f2e}),0,0,-.08)
  shade.material.userData.local=true
  glow(gate,tone,0,0,-.12,6,.76)
  if(isNail){
   diamond(gate,gold,0,0,.09,.4,1.51,.21)
   diamond(gate,seam,0,0,.26,.15,1.12,.1)
   for(let i=0;i<3;i++)ring(gate,ink,0,.37,.29,.6+i*.12,.026).rotation.x=1.2
  }else{
   // The same painted portrait appears in the portal and on the table.
   const {key,n,col,row}=portraitTile(rivalPortrait(r.face))
   const disc=new T.CircleGeometry(.935,54),uv=disc.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,(col+.02+.96*uv.getX(i))/n,(n-1-row+.02+.96*uv.getY(i))/n)
   mesh(gate,disc,new T.MeshBasicMaterial({map:v.tex[key]}),0,0,.05)
  }
  pin('invite-'+id,group(base,0,.94,0),isNail?'迎战 · 判罚之钉':r.name,'mechanic',.6)
  portals.push({base,gate,seal,circle,id,control:v.pins.at(-1)})
  // Forked fractures in the sky and glowing cracks radiating across the road.
  for(let j=0;j<6;j++){
   const a=tau*j/6,pts=[]
   for(let n=0;n<8;n++){
    const r=.7+n*.51,dir=a+.117*sin(n*9+j)
    pts.push([x+cos(dir)*r,y+.026,z+sin(dir)*r])
   }
   line(fissures,dark,pts,.048)
   line(fissures,seam,pts.map(([u,v,w])=>[u,v+.043,w]),.012)
  }
 }
 for(let j=0;j<11;j++){
  const x=26*cos(j*2.4),z=-9+22*sin(j*2.4),pts=[]
  for(let i=0;i<8;i++)pts.push([x+i*.7+sin(i*6.83+j)*1.28,1+i*2.4,z+cos(i*2+j)*1.18])
  line(fissures,seam,pts,.042)
  glow(sky,0xff5827,x,3,z,11,.8)
 }
 bake(fissures)
 animate((t,d)=>{
  sky.visible=!!d.siege
  v.threat=null
  if(d.siege)sparks(t)
  for(const {base,gate,seal,circle,id,control} of portals){
   const on=!!d.siege&&!g.cleared.includes(id)&&(id!=='nail'||repelled(g)===4)
   base.visible=on;control.disabled=true
   if(!on)continue
   const p=v.player,dx=p.x-base.position.x,dz=p.z-base.position.z
   const dist=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz)
   gate.position.y=1.92+.095*sin(1.7*t)
   gate.rotation.y=yaw;circle.rotation.z=-.29*t;seal.rotation.z=.18*t
   if(dist<6.8&&cos(yaw-p.yaw)>.75){
    control.disabled=false;v.threat=id
   }
  }
 })
}

// The village is a traversable ring around an open green. Each evacuation id
// has a fixed address so changing the convoy only changes who is present.
export function village(v,s){
 const {root,animate,pin}=v,g=s.journey
 const landscape=group(root),timber=enamel(0x88533c,.08,.85),plaster=enamel(0xffe5af,.03,.79)
 const colors=[0xb65437,0x466d79,0x8c4641,0x336963].map(c=>enamel(c,.15,.66))
 const grass=enamel(0x9fbf69,.05,.95),path=enamel(0xdbc396,.03,.85)
 const bloom=(parent,x,y,z,k)=>{
  const head=group(parent,x,y,z)
  head.rotation.y=Math.atan2(-x,-z)
  head.rotation.x=-.48+.24*sin(k)
  const petals=[0xfff9ea,0xff9467,0xffda71,0xf8c8ea][k%4]
  star(head,petals,0,0,0,.09,.55,6,.012)
  diamond(head,0xfac742,0,0,.021,.036,.036,.023)
  return head
 }
 cyl(landscape,0x61989a,0,-.41,0,70,.16,70,80)
 cyl(landscape,grass,0,-.17,0,16,.34,16.7,72)
 cyl(landscape,path,0,.008,0,7.95,.02,8,80)
 cyl(landscape,grass,0,.022,0,4.77,.018,4.77,80)
 for(const r of [2.94,4.78,7.9])ring(landscape,0xe8d2a6,0,.035,0,r,.067,80).rotation.x=-pi/2
 for(let j=0;j<12;j++){
  const a=tau*j/12,q=group(landscape);q.rotation.y=-a
  for(let k=0;k<8;k++){
   const z=-3.11-k*.206
   box(q,k%2?plaster:path,.04*sin(k),.028,z,1.17+.18*sin(k*21+j),.014,.19)
  }
  for(let k=0;k<9;k++){
   const p=group(q);p.rotation.y=k*tau/108
   box(p,timber,0,.026,-7.64,.023,.008,.39)
  }
  for(const side of [-1,1]){
   const x=side*1.54
   cyl(q,timber,x,.52,-8.16,.065,1.18)
   sphere(q,mat(0xffdd90,true),x,1.19,-8.16,.12,.2,.12)
   cyl(q,metal,x,1.42,-8.16,.032,.12,.19)
  }
  for(let k=0;k<3;k++){
   const z=-11.4-(k%2)*2.24,x=2.66+k*.43,h=j===0||j===11?1.35:2.3+1.08*sin(j*57+k)
   cyl(q,timber,x,h*.49,z,.127,h,.21,7)
   for(let n=0;n<4;n++)sphere(q,[0x477651,0x70934d,0xdca747,0x507946][(j+n)%4],x+.58*cos(n*1.57),h+.61+.52*sin(n),z+.42*sin(n*1.57),.86,.95,.92)
  }
  if(j===0||j===6)continue
  const house=group(q,0,0,-11.64)
  box(house,plaster,0,1.36,0,3.66,2.72,3.2)
  box(house,timber,0,.99,1.61,.9,1.97,.12)
  box(house,colors[j%4],0,.93,1.69,.72,1.85,.06)
  sphere(house,metal,.24,.84,1.75,.06)
  box(house,timber,0,2.12,1.82,1.32,.14,.56)
  box(house,timber,0,3.32,1.63,.1,1.49,.1)
  star(house,metal,0,3.22,1.73,.26,.48,4)
  for(let k=0;k<3;k++)box(house,path,0,.076+k*.09,1.96-.13*k,1.33-.095*k,.12,.35)
  for(const side of [-1,1]){
   box(house,timber,side*1.73,1.4,1.61,.14,2.88,.13)
   box(house,colors[j%4],side*1.07,3.38,0,2.7,.22,3.94).rotation.z=-side*.59
   box(house,timber,side*1.08,3.35,1.93,2.72,.17,.17).rotation.z=-side*.59
   for(let k=1;k<6;k++)box(house,timber,side*.364*k,4.207-.244*k,0,.056,.06,3.98)
   rod(house,timber,[side*.4,2.68,1.66],[side*1.09,3.33,1.66],.074)
   box(house,timber,side*1.09,.94,1.85,.94,.22,.32)
   for(let k=0;k<6;k++){
    const x=side*1.09+.14*k-.36
    diamond(house,0x57834f,x,1.08,1.84,.146,.16,.11)
    bloom(house,x,1.21+.04*sin(k),1.93,k+j).rotation.y=0
   }
   box(house,blue,side*1.09,1.53,1.62,.74,1.12,.11)
   box(house,mat(0xffdb8a,true),side*1.09,1.53,1.69,.57,.94,.07)
   box(house,timber,side*1.09,1.53,1.75,.066,.94,.06)
   box(house,timber,side*1.09,1.53,1.75,.64,.062,.06)
  }
  box(house,timber,0,2.61,1.63,3.9,.16,.16)
  for(let k=0;k<12;k++)box(house,plaster,0,2.75+k*.1,0,3.6-.3*k,.122,3.18)
  box(house,timber,1.4,3.46,-.6,.42,1.72,.52)
 }
 for(let i=0;i<620;i++){
  const a=i*2.4,r=3.2+i%16*.092,side=Math.abs(sin(a*6))
  if(side<.55)continue
  const x=r*cos(a),z=r*sin(a),y=.18+.12*sin(23*i)
  cyl(landscape,0x446d4a,x,y/2,z,.013,y,.013,4)
  diamond(landscape,0x6e993c,x-.045,y*.48,z,.044,.112,.044).rotation.z=.77
  diamond(landscape,0x477542,x+.05,y*.4,z,.044,.135,.044).rotation.z=-.94
  bloom(landscape,x,y+.033,z,i)
 }
 if(g.rescue.saved.includes('girl')){
  const apple=group(landscape,-1.95,0,-8.63)
  cyl(apple,timber,0,.68,0,.054,1.36,.133,8)
  for(let k=0;k<6;k++){
   const x=.43*sin(k),y=1.58+.35*sin(k*19.7),z=.37*cos(k)
   rod(apple,timber,[0,.63,0],[x,y,z],.045)
   sphere(apple,k%2?0x609538:0x7dab4a,x,y,z,.55,.54,.5)
   sphere(apple,0xe54d30,x+.22*sin(k*7),y-.25,z+.39,.089,.102,.089)
  }
 }
 const mill=group(landscape,0,0,-12.8)
 cyl(mill,plaster,0,2.54,0,1,5.08,1.72,12)
 cyl(mill,colors[0],0,5.94,0,.05,2.02,1.52,12)
 box(mill,timber,0,.98,1.59,1,2,.17)
 for(let k=0;k<3;k++)ring(mill,timber,0,2.28+1.34*k,0,1.39-.19*k,.06,12).rotation.x=pi/2
 const rotor=group(root,0,4.28,-10.32)
 for(let j=0;j<4;j++){
  const blade=group(rotor);blade.rotation.z=j*pi/2
  box(blade,timber,0,1.66,0,.1,3.32,.12)
  box(blade,plaster,.33,2.06,0,.62,2.4,.07)
  for(let k=0;k<5;k++)box(blade,timber,.32,.88+.6*k,.055,.71,.05,.047)
 }
 diamond(rotor,metal,0,0,.1,.32)
 bake(rotor,true);bake(landscape,true)
 const dust=motes(group(root,0,0,0),280,11,6,11,0xffe6a1)
 const peopleHere=g.rescue.saved.map(id=>{
  const a=direction(id),actor=group(root,6.78*sin(a),.045,-6.78*cos(a))
  const role=cast[id][1]
  if(id==='girl')mesh(actor,new T.PlaneGeometry(.977,1.47),new T.MeshBasicMaterial({map:v.tex.girl,transparent:true,alphaTest:.24,side:T.DoubleSide}),0,.74,0)
  else if(people[id][4])painted(v,actor,role,1.86)
  else figure(actor,{wood:mat(timber),teal:mat(0x37676b),cloth:mat(0x944636),lamp:gold,linen:mat(plaster),trim:metal},role)
  shadow(actor,0,.008,0,1.4)
  pin('speak-'+id,group(actor,0,2.12,0),residentName(g,id),'talk',.43)
  return {actor,id,control:v.pins.at(-1)}
 })
 animate(t=>{
  rotor.rotation.z=-t*.31;dust(t)
  v.friend=null
  let closest=4.9
  for(const {actor,id,control} of peopleHere){
   const p=v.player,dx=p.x-actor.position.x,dz=p.z-actor.position.z,r=Math.hypot(dx,dz)
   actor.rotation.y=Math.atan2(dx,dz);actor.visible=r>.56
   control.disabled=true
   if(actor.visible&&r<closest&&cos(actor.rotation.y-p.yaw)>.77){v.friend=id;closest=r}
  }
  for(const {control,id} of peopleHere)control.disabled=id!==v.friend
 })
}
