import {lake} from './lake.js'
import {woods,tree,terrace} from './botany.js'
import {surface,windowBay,trailing,filigree,spire} from './detail.js'
import {mandala} from './world.js'
import {shadow} from './model.js'
import * as T from 'three'
import {mat,mesh,group,box,sphere,cyl,ring,rod,line,star,diamond,metal,gold,white,blue,dark,stone,bake,motes,lights,glow,flower,pi,sin,cos,disc,enamel,blade} from './model.js'
import {token,person,shine,ice} from './objects.js'
import {names5} from './chapters.js'
const aqua=mat(0x77f9ff,true),leaf=mat(0x95ffbe,true),purple=mat(0xe4bcff,true)
function tower(parent,x,y,z,h=4){
 const p=group(parent,x,y,z)
 box(p,dark,0,h/2,0,1.36,h,1.47)
 for(let s of [-1,1]){
  box(p,metal,.65*s,h/2,.72,.056,h,.08)
  if(h>2)for(const y of [h*.48,h*.85])box(p,metal,0,y,0,1.48,.061,1.54)
 }
 for(let j=0,n=Math.max(1,Math.round(h/2.43));j<n;j++){
  const y=h*(j+.5)/n-.12
  windowBay(p,0,y,.743,1.22,h/n-.22)
  if(Math.abs(x)<7.1)for(const b of [-1,1])windowBay(p,b*.692,y,0,1.31,h/n-.22,b*pi*.5)
 }
 for(let i of [0,.124,.44])box(p,i?stone:metal,0,h-i,0,1.58,.124,1.59)
 if(h<2)spire(p,0,h,0,1.91,1.051,blue)
 else cyl(p,blue,0,h+.9,0,.04,1.82,1.11,4).rotation.y=pi/4
 diamond(p,gold,0,h+1.88,0,.133,.49,.13)
 return p
}
function fountain(g){
 const basin=enamel(0x396b69,.24,.18),trim=enamel(0x7d827a,.18)
 for(const [y,r,b,h,m] of [[.068,1.47,1.51,.13,trim],[.166,1.39,1.43,.09,metal],[.252,1.39,1.34,.156,stone],[.33,1.34,1.34,.021,basin],[.45,.35,.47,.26,trim],[.7,.18,.298,.44,metal],[.966,.72,.19,.31,trim],[1.14,.807,.73,.116,stone],[1.204,.79,.79,.023,basin],[1.42,.088,.22,.52,metal]])
  cyl(g,m,0,y,0,r,h,b,64)
 for(const [r,y,w,m] of [[1.39,.36,.074,stone],[1.46,.349,.019,metal],[1.311,.35,.019,gold],[.792,1.21,.047,metal],[.386,.54,.034,gold],[.184,1.63,.033,gold]])
  ring(g,m,0,y,0,r,w).rotation.x=pi/2
 for(let j=0;j<24;j++){
  const a=group(g);a.rotation.y=j*pi/12
  diamond(a,metal,1.397,.246,0,.039,.076,.115)
  rod(a,metal,[.183,.82,0],[.736,1.08,0],.023)
  if(j%2===0)diamond(a,gold,.77,1.14,0,.06,.086,.112)
 }
 diamond(g,gold,0,1.772,0,.147,.25,.147)
}
function fountainWater(root,animate){
 const g=group(root,-2.25,0,3.87),spray=group(g)
 const glass=new T.MeshStandardMaterial({color:0xc7edff,metalness:.29,roughness:.14,transparent:true,opacity:.52,depthWrite:false,envMapIntensity:1.4})
 for(let j=0;j<12;j++){
  let a=group(g);a.rotation.y=j*pi/6
  line(a,glass,[[.06,1.76,0],[.34,1.96,0],[.554,1.79,0],[.68,1.23,0]],.011)
  line(a,glass,[[.774,1.215,0],[.933,1.136,0],[1.055,.862,0],[1.124,.346,0]],.019)
  for(let k=0;k<6;k++){
   const r=1.124+.091*sin(j*22+k),z=.102*cos(j+k*13)
   diamond(spray,ice,r*cos(j*pi/6)-z*sin(j*pi/6),.352+.061*Math.abs(sin(j+k*34)), -r*sin(j*pi/6)-z*cos(j*pi/6),.01,.021,.01)
  }
  ring(a,glass,1.12,.354,0,.131,.006,16).rotation.x=pi/2
 }
 bake(spray);bake(g)
 shadow(root,-2.25,.004,3.87,4.55)
 animate((t,d)=>{g.visible=d.era!==2;spray.position.y=d.freeze?0:.021*sin(t*12)})
}
function city(v){
 const {root,animate,pin}=v
 const g=group(root),houses=group(root),bridge=group(root),stairs=group(root),door=group(root),wreck=group(root)
 for(let s of [-1,1])for(let i=0;i<10;i++){
  tower(houses,s*(5.6+i%2),-2,9-i*2.33,5+(i*7)%4)
  for(let k=0;k<2;k++)tower(houses,s*(8+k*2),-5,8-i*3,7+((i+k)*5)%7)
 }
 for(const [z,size] of [[5.9,8.24],[-4.5,5]])box(g,surface.paving,0,-.37,z,10,.72,size)
 for(let j=0;j<9;j++){
  box(bridge,surface.paving,0,-.29,1.74-j*.451,3,.55,.443)
  for(let s of [-1,1]){
   box(bridge,gold,s*1.4,.02,1.74-j*.451,.06,.045,.45)
   if(j%2===0)cyl(bridge,metal,s*1.45,.29,1.74-j*.451,.073,.8)
  }
 }
 for(let s of [-1,1]){
  box(bridge,metal,s*1.45,.694,-.058,.117,.088,3.82)
  for(let j=0;j<4;j++){
   const p=group(bridge,1.446*s,.353,1.29-j*.902);p.rotation.y=pi/2
   ring(p,metal,0,0,0,.285,.024,24)
   diamond(p,gold,0,0,0,.087,.286,.042)
  }
  for(const u of [1.21,1.285,4.15])box(g,metal,u*s,-.003,5.92,.024,.016,8.26)
  for(let j=0;j<16;j++)diamond(g,metal,s*1.25,.004,1.98+j*.5,.082,.008,.134)
  const pier=group(g,s*1.875,0,-9.43)
  cyl(pier,blue,0,2.21,0,.28,4.4,.41,8)
  windowBay(pier,0,2.84,.381,.557,2.91)
  for(const y of [1.32,1.54,4.32,4.48])cyl(pier,metal,0,y,0,.49,.091,.469,8)
  spire(pier,0,4.47,0,2.24,.49,dark)
 }
 for(let j=0;j<9;j++){
  const z=-6-j*.44
  box(stairs,surface.paving,0,.095*j,z,3.52,j*.19+.28,.45)
  box(stairs,metal,0,.19*j+.11,z+.226,3.54,.032,.036)
  for(let s of [-1,1])box(stairs,blue,1.71*s,.19*j+.164,z,.17,.23,.45)
 }
 mandala(g,0,.003,6.93,1.14)
 mandala(g,0,.003,-4.33,1.36)
 for(let j=0;j<22;j++)box(wreck,dark,sin(j*7)*3,-1.3+cos(j*3.4),sin(j*1.3)*1.91,.86,.94,1.14).rotation.z=j
 box(g,blue,0,-.71,-10.46,4.51,4.46,1.86)
 for(const y of [.32,.52,1.44])box(g,metal,0,y,-10.46,4.64,.069,1.94)
 for(const x of [-1.37,0,1.37])windowBay(g,x,-.7,-9.516,1.31,2.29)
 disc(g,blue,0,2.95,-9.741,.891,.032)
 filigree(g,0,2.95,-9.717,.846,36)
 star(g,shine,0,2.95,-9.704,.34,.27,8)
 tower(g,0,.5,-11,6.54).scale.x=2.9
 box(g,dark,0,2.92,-10,4.52,3.26,.46)
 box(door,blue,0,2.86,-9.7,2.01,2.78,.12)
 windowBay(door,0,2.91,-9.63,2.01,2.78)
 for(const x of [-1,0,1])box(door,metal,x,2.89,-9.587,.068,2.78,.069)
 for(const r of [.995,1.129,1.24])ring(g,metal,0,3.37,-9.555,r,.039,40,pi)
 for(const s of [-1,1])cyl(g,stone,s*1.155,2.47,-9.647,.121,1.873,.161,16)
 for(const y of [1.59,3.36,4.43])box(g,metal,0,y,-9.732,3.56,.093,.092)
 bake(door,true)
 star(door,shine,0,3,-9.48,.461)
 const dial=group(root,0,5.9,-9.18)
 disc(dial,dark,0,0,0,1.48,.12);ring(dial,gold,0,0,.09,1.43,.096)
 for(let k=0;k<12;k++){const a=group(dial);a.rotation.z=k*pi/6;diamond(a,shine,0,1.21,.12,.037,.111,.05)}
 filigree(dial,0,0,.142,1.14,60)
 ring(dial,metal,0,0,.11,.592,.036)
 star(dial,metal,0,0,.123,.88,.185,12)
 disc(dial,dark,0,0,.141,.455,.056)
 bake(dial,true)
 const needle=group(dial)
 diamond(needle,gold,0,.498,.222,.076,.715,.051)
 diamond(needle,gold,.36,0,.232,.521,.078,.051)
 disc(needle,gold,0,0,.262,.123,.071)
 bake(needle)
 const f=group(root,-2.25,0,3.87);fountain(f)
 const kid=child(v,-2,0,5.2),dust=motes(group(root,0,0,2),260,7,7,12,0xffce8b)
 fountainWater(root,animate)
 bake(f,true)
 for(let side of [-1,1]){
  for(let j=0;j<8;j++){
   const a=group(houses,side*4.82,0,8.4-j*2.21)
   box(a,blue,0,-1.18,0,.86,2.412,1.08)
   box(a,metal,0,.032,0,.714,.075,.714)
   cyl(a,stone,0,1.79,0,.18,3.64,.25,12)
   for(let y of [.21,.38,3.25,3.51])cyl(a,metal,0,y,0,.31,.12,.34,12)
   for(let k=0;k<8;k++)cyl(a,stone,.203*cos(k*pi/4),1.8,.203*sin(k*pi/4),.021,2.94,.036,6)
   trailing(a,-side*.46,5.16,-.74,2.88,1.2+1.37*Math.abs(sin(j*23+side)),-side*pi/2,true)
   windowBay(a,side*.5,1.68,-1.1,1.72,3.42,-side*pi/2)
   ring(a,metal,-side*.05,3.59,-1.1,.932,.031,24,pi).rotation.y=pi/2
   const lamp=group(a,-side*.392,2.58,0)
   box(lamp,metal,side*.1,.366,0,.39,.054,.063)
   cyl(lamp,shine,0,0,0,.088,.32,.088,6)
   for(const b of [-1,1])cyl(lamp,metal,0,b*.21,0,b===1?.042:.147,.123,b===1?.147:.042,6)
   diamond(lamp,gold,0,-.28,0,.071,.141,.071)
   const arch=ring(a,stone,0,3.6,-1.1,1.1,.144,26,pi)
   arch.rotation.y=pi/2
   box(a,blue,0,4.99,0,.8,.37,2.24)
   box(a,metal,0,4.78,0,.79,.055,2.25)
   diamond(a,shine,0,3.81,-1.1,.063,.26,.063)
  }
 }
 for(const part of [g,houses,bridge,stairs,wreck])bake(part,true)
 const dawn=glow(root,0xffaf42,0,5,-13,20,.6)
 animate((t,d)=>{
  let era=d.era||0
  stairs.visible=era!==1;bridge.visible=!era;door.visible=era!==2
  kid.visible=!era;wreck.visible=!!era
  houses.position.y=era===1?-2:era===2?-4.3:0
  dawn.material.opacity=era===1?1:era===2?.06:.23
  f.scale.y=era===2?.33:1
  kid.position.x=-2.25+1.91*cos(t*1.36);kid.position.z=3.87+1.91*sin(t*1.36);kid.position.y=.02+.073*Math.abs(sin(7*t))
  needle.rotation.z=d.freeze?1.55:-t*.45
  dust(d.freeze?1:t)
 })
}
function cubes({root,animate,pin},k){
 if(k==='cube'){
  const p=group(root,0,.42,0),g=group(p)
  box(g,blue,0,0,0,3.3,3.3,3.3)
  for(let j=0;j<6;j++){
   const a=group(g)
   if(j<4)a.rotation.y=j*pi/2
   else a.rotation.x=j===4?pi/2:-pi/2
   for(const s of [-1,1]){
    for(const b of [-1,1]){
     box(a,metal,s*1.444,b*1.444,1.71,.23,.23,.15)
     diamond(a,gold,s*1.444,b*1.444,1.802,.063,.105,.06)
    }
    box(a,metal,0,s*1.34,1.686,2.864,.047,.063)
    box(a,metal,s*1.33,0,1.686,.037,2.65,.049)
    if(j<4){
     windowBay(a,s*1.068,0,1.678,.435,2.63)
     cyl(a,metal,s*.823,0,1.7,.043,2.69,.063,10)
    }
   }
   if(j===0)continue
   if(j<4)windowBay(a,0,0,1.681,1.55,2.57)
   else {
    disc(a,dark,0,0,1.67,1.278,.045)
    star(a,metal,0,0,1.71,1.08,.31,8)
    filigree(a,0,0,1.737,1.276,48)
   }
   disc(a,dark,0,0,1.738,.714,.05)
   filigree(a,0,0,1.78,.729,24)
   star(a,metal,0,0,1.791,.525,.226,8)
   diamond(a,aqua,0,0,1.803,.119,.281,.068)
  }
  for(let s of [-1,1])for(let h of [-1,1]){
   box(g,gold,s*1.61,0,h*1.61,.13,3.35,.13)
   box(g,metal,s*1.61,h*1.61,0,.13,.16,3.35)
   box(g,metal,0,h*1.61,s*1.61,3.35,.16,.13)
   tower(g,s*1.2,1.57,h*1.2,.91).scale.setScalar(.55)
  }
  box(g,dark,0,-.53,1.67,1.55,2.1,.05)
  for(let s of [-1,1])box(g,gold,s*.79,-.56,1.7,.098,2.13,.073)
  windowBay(g,0,-.55,1.704,1.411,1.93)
  for(let j=0;j<9;j++){
   const a=group(g,0,.49,1.72);a.rotation.z=pi*j/8
   diamond(a,metal,0,.843,0,.057,.13,.046)
  }
  disc(g,blue,0,.49,1.722,.726,.04)
  filigree(g,0,.49,1.755,.671,24)
  box(g,metal,0,-1.52,2.09,1.73,.14,.96)
  ring(g,aqua,0,.49,1.69,.79,.038,32,pi);star(g,shine,0,.58,1.76,.475)
  tower(g,0,1.61,0,.94).scale.setScalar(.7)
  const ramp=group(root)
  box(ramp,surface.paving,0,-1.16,5.17,1.91,.17,5.21)
  for(let k=0;k<8;k++){
   const z=2.69+.71*k
   for(const s of [-1,1]){
    box(ramp,metal,s*.949,-1.19,z,.14,.24,.74)
    diamond(ramp,gold,s*.646,-1.061,z,.062,.022,.21)
    if(k%3===0){
     cyl(ramp,blue,s*1.014,-.86,z,.071,.499,.135,8)
     diamond(ramp,shine,s*1.014,-.562,z,.072,.19,.071)
    }
   }
  }
  mandala(ramp,0,-1.064,4.94,.547)
  bake(ramp)
  for(let s of [-1,1])box(root,aqua,s*.89,-1.03,5.17,.049,.04,5.21)
  bake(g)
  animate((t,d,dt)=>p.quaternion.slerp(new T.Quaternion(...d.rot),Math.min(1,dt*14)))
 }else if(k==='layers'){
  for(let j=0;j<2;j++){
   const x=j?1.75:-1.75,y=j?1.48:-1.48,z=j?-1:1
   const b=group(root,x,y,z)
   box(b,blue,0,0,-.37,2.09,2.09,.74)
   for(let h=0;h<2;h++){
    const q=group(b);q.rotation.z=h*pi/2
    box(q,gold,.48,0,.02,1.06,.23,.09)
    box(q,shine,.48,0,.1,1.06,.081,.05)
   }
   filigree(b,0,0,.018,.98,36)
   for(const s of [-1,1])for(const b1 of [-1,1])diamond(b,metal,s*.87,b1*.87,.036,.084,.178,.045)
   bake(b)
   pin('bend'+j,b,j?'上层':'下层','thing',1)
   ring(root,purple,x,0,z,.41,.064)
   box(root,metal,x,0,z-.3,1.15,.94,.14)
   const ray=group(root)
   rod(ray,aqua,[x,y,z+.17],[x,0,z+.17],.059)
   const bar=rod(root,aqua,[x,y,z+.17],[j?5:-5,y,z+.17],.045)
   star(root,ice,j?5:-5,y,z,.44)
   animate((t,d)=>{b.rotation.z=d.turn[j]*pi/2;ray.visible=d.turn[0]===1&&(!j||d.turn[1]===3);bar.visible=!j||ray.visible})
  }
  line(root,purple,[[-1.75,0,1],[-.11,0,.14],[1.75,0,-1]],.024)
 }else{
  const corners=[[-3,-1.05],[0,1.8],[3,-1.05]],ends=[]
  corners.forEach(([x,y],i)=>{
   const b=group(root,x,y,0)
   box(b,blue,0,0,-.4,1.94,1.94,.84)
   ring(b,gold,0,0,.09,.87,.043)
   star(b,shine,0,.69,.22,.25)
   filigree(b,0,0,.09,.81,24)
   star(b,metal,0,0,.098,.517,.177,8)
   bake(b)
   pin('tower'+i,b,'星塔 '+(i+1),'thing',1)
   const a=[1,0,3][i]*pi/2
   const u=x-.69*sin(a),v=y+.69*cos(a)
   ends.push([u,v,.32]);ring(root,ice,u,v,.32,.268,.032)
   animate((t,d)=>b.rotation.z=d.turn[i]*pi/2)
  })
  ends.forEach((p,i)=>rod(root,aqua,p,ends[(i+1)%3],.016))
 }
}
function pool(v){
 const {root,animate,pin}=v
 const p=group(root)
 lake(v)
 for(let i=0;i<5;i++){
  const x=(i-2)*2.41,z=1-Math.abs(i-2)*.85
  const o=token(root,3,x,.26,z,1.14),r=group(root,x,-1.31,z+1.1)
  ring(r,purple,0,0,0,.75,.021).rotation.x=pi/2
  for(let j=0;j<=i;j++)box(o,gold,(j-i*.5)*.13,-.27,.48,.049,.17,.04)
  const light=glow(r,0xeaaeff,0,.17,0,2.9)
  const anchor=group(root,x,-.05,z)
  pin('soul'+i,anchor,(i+1)+' · '+names5[i],'soul',1.13)
  const tail=group(root,x,0,z),stream=motes(tail,107,1.26,6,.52,0xffd4fc)
  animate((t,d)=>{
   const departed=d.sent?.includes(i)
   o.position.y=departed?7:.26+.14*sin(t*1.5+i);o.visible=!departed
   r.visible=!departed;light.material.opacity=d.picked.includes(i)?.25:.82
   r.scale.setScalar(1+.2*sin(t*3+i))
   tail.visible=departed;if(departed)stream(t)
  })
 }
 for(let j=0;j<68;j++){
  const x=sin(j*40)*12,z=-4-(j%7)*1.08
  const y=-1.19+.051*cos(j*17)
  cyl(p,bronze(),x,y-.127,z,.131,.14,.114,6)
  diamond(p,shine,x,y+.018,z,.031,.114,.039)
  if(j%4===0)glow(root,0xffbe70,x,y+.052,z,1.28,.65)
 }
 bake(p)
}
function bronze(){return enamel(0x724430)}
export function realm(v,k){
 const {root,animate,pin}=v
 if(k==='spring')meadow(v)
 else if(['city','loop','freeze','old','wall'].includes(k)){
  city(v)
  if(k==='wall'){
   const seal=group(root,0,0,1)
   box(seal,blue,0,3,0,17,8,.36)
   for(let j=-5;j<=5;j++){
    windowBay(seal,j*1.35,2.8,.19,1.18,5.4)
    cyl(seal,metal,j*1.35+.67,3,.27,.053,7,.082,8)
   }
   disc(seal,dark,0,2.34,.29,1.65,.16)
   filigree(seal,0,2.34,.49,1.641,48)
   star(seal,metal,0,2.34,.425,1.13,.32,8)
   diamond(seal,aqua,0,2.34,.49,.168,.51,.113)
   bake(seal,true)
  }
 }else if(k==='vine')woods(v)
 else if(['layers','cube','chart'].includes(k))cubes(v,k)
 else if(['shore','sort','send'].includes(k))pool(v)
 else if(k==='water'){
  const g=group(root)
  const pollen=motes(group(root,0,-2,1),230,4.6,4.5,1.1,0xffee93)
  animate(t=>pollen(t))
  tree(root,0,-3.63,-5.94,1.35).scale.z=.69
  terrace(g,0,-3.32,.1,5.71)
  for(let side of [-1,1]){
   const a=group(g,side*5.38,-3.4,.23)
   cyl(a,stone,0,3.19,0,.29,6.61,.437,16)
   for(let y of [.43,.69,5.98,6.42])cyl(a,metal,0,y,0,.538,.163,.558,16)
   const crown=group(a,0,6.46,0)
   crown.rotation.y=-side*.29
   for(const r of [2.24,2.03])ring(crown,r>2.2?stone:metal,0,0,0,r,r>2.2?.194:.041,36,pi)
   for(const b of [-1,1]){
    cyl(crown,stone,b*2.24,-3.22,0,.161,6.48,.251,12)
    for(const h of [-.03,-.22,-5.87])cyl(crown,metal,b*2.24,h,0,.27,.104,.308,12)
    trailing(crown,b*2.24,.11,.31,1.39,1.63,0,false,.49)
   }
   for(let j=0;j<10;j++)cyl(a,stone,.32*cos(j*pi/5),3.13,.32*sin(j*pi/5),.035,5.51,.068,8)
   windowBay(a,0,3.17,.387,.493,4.41)
   for(const x of [-.31,.31])cyl(a,metal,x,3.17,.316,.023,4.62,.036,8)
   for(const h of [1.02,5.31])box(a,metal,0,h,.306,.85,.061,.32)
   for(let j=0;j<4;j++)trailing(a,side*(j*.41-.46),.38,.84+j*.25,1.71,.78,0,false,.34)
   trailing(a,0,6.73,.41,2.37,3.39)
   for(let j=0;j<8;j++)blade(a,0x406837,j*.114-.42,.12,1,.21,1.7+.84*sin(j*4),.65).rotation.z=cos(j*32)*.71
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*2.58,o=flower(root,x,-1.22,1,0xffefa6),bud=flower(root,x,-1.22,1,0xc7968d,false)
   cyl(g,stone,x,-2.72,1,1.04,1.4,.71)
   cyl(g,0x324938,x,-2.04,1,.98,.08)
   for(let y of [-2,-2.17,-3.31])cyl(g,metal,x,y,1,y===-3.31?.77:1.06,.051)
   rod(g,0x548040,[x,-2,1],[x,-1.22,1],.044)
   for(let j=-1;j<=1;j+=2)blade(g,0x598c49,x,-1.86,1,.14,.64,.13).rotation.z=j*1.2
   for(let k=0;k<18;k++){
    const a=group(g,x,0,1);a.rotation.y=k*pi/9
    rod(a,metal,[.713,-3.3,0],[1.049,-2.13,0],.017,5)
    blade(a,k%2?0x386337:0x738639,.694,-1.991,0,.084,.241+.14*sin(k*4),.1).rotation.z=-1.14
    if(k%3===0)trailing(a,0,-2.09,1.068,1.19,.6+.33*sin(k*3.3+i),0,false,.67)
   }
   for(let r of [.74,.824])cyl(g,stone,x,-3.29+(r-.74)*1.47,1,r,.14)
   star(g,gold,x,-2.76,1.927,.19)
   const halo=glow(root,0xffd763,x,-1.19,1.28,2.31,.31)
   shadow(root,x,-3.302,1,2.59)
   pin('bed'+i,group(root,x,-1.4,1),['水藤','共生花','光萼'][i],'label',.69)
   animate((t,d,dt)=>{o.visible=d.beds[i];bud.visible=!o.visible;halo.visible=o.visible;halo.material.opacity=.19+.05*sin(t*2+i);o.scale.setScalar(o.visible?Math.min(1.41,o.scale.x+dt*2):.19)})
  }
  for(let i=0;i<2;i++){
   const x=i?2.58:-2.58,y=1.66,b=group(root,x,y,1)
   disc(b,blue,0,0,0,.89,.4);ring(b,gold,0,0,.24,.84,.042)
   filigree(b,0,0,.237,.797,36)
   for(let n=0;n<8;n++){
    const a=group(b);a.rotation.z=n*pi/4
    ring(a,metal,0,.331,.223,.25,.012,24).scale.x=.45
   }
   diamond(b,i?shine:aqua,0,.23,.31,.143,.54,.083)
   bake(b)
   pin(i?'sun':'canal',b,i?'天镜':'水渠','thing',.91)
   for(let j=0;j<4;j++){
    const ray=group(root),end=[x+sin(j*pi/2)*2.58,y+cos(j*pi/2)*2.58,1.28]
    rod(ray,i?shine:aqua,[x,y,1.28],end,.041)
    if(!i&&j===1)rod(ray,aqua,end,[0,-1.21,1.28],.041)
    animate((t,d)=>{b.rotation.z=-d.turn[i]*pi/2;ray.visible=d.turn[i]===j})
   }
  }
  bake(g)
 }else if(k==='midnight'){
  const etch=group(root)
  filigree(etch,0,0,.18,2.256,48)
  for(let k=0;k<12;k++){
   const a=group(etch);a.rotation.z=k*pi/6
   ring(a,metal,0,.97,.149,.754,.017,48).scale.x=.331
   diamond(a,gold,0,1.45,.173,.052,.176,.024)
  }
  bake(etch)
  disc(root,dark,0,0,0,2.67,.22)
  for(let r of [1.86,2.31,2.64])ring(root,gold,0,0,.14,r,.036)
  for(let j=0;j<60;j++){let a=group(root);a.rotation.z=j*pi/30;diamond(a,shine,0,2.47,.23,.023,j%5?.056:.166,.026)}
  const hand=token(root,0,-.81,.65,.36,1.26);hand.rotation.z=1.31
  animate((t,d,dt)=>{if(d.wait)hand.position.lerp(new T.Vector3(0,1,.5),Math.min(1,dt*5));if(d.wait)hand.rotation.z+=(-hand.rotation.z+.43)*Math.min(1,dt*5)})
  const sun=glow(root,0xffb949,0,1.1,1,14,0)
  animate((t,d)=>sun.material.opacity=d.wait?Math.max(0,2.3-d.wait)*.6:0)
  pin('needle',hand,'指针','drag',.89);pin('dusk',group(root,-2.45,0,.24),'黄昏');pin('dawn',group(root,0,2.5,.23),'午夜')
 }else if(k==='border'){
  const g=group(root)
  for(let j=1;j<16;j++){
   const a=group(g);a.rotation.z=j*pi/8
   box(a,blue,0,-2.62,0,1.04,.43,.93)
   box(a,gold,0,-2.62,.47,.91,.06,.02)
   if(j%2===0)diamond(a,aqua,0,-2.62,.55,.12,.26,.12)
  }
  bake(g)
  const gate=token(root,1,0,-1.99,.62,1.04)
  animate((t,d)=>{if(d.wait){gate.rotation.y=(2.3-d.wait)*.68;gate.position.y=-2+(2.3-d.wait)*1.5}})
  pin('frame',gate,'门框','drag',.9);pin('push',group(root,0,1.68,0),'推开');pin('seal',group(root,2.73,-1.7,0),'缝合')
 }else if(k==='farewell'){
  lake(v,true)
  const l=token(root,3,0,.04,0,2.1);pin('rest',l,'按住送别','dial',1.62)
  const heaven=group(root),trail=motes(heaven,410,6,6,2,0xecd7ff)
  animate((t,d)=>{l.position.y=d.wait?1.27+4.5*(1-d.wait/(d.liftTime||2.3)):sin(t)*.15+d.hold*1.27;l.rotation.y=t*.39;heaven.visible=!!d.wait;if(d.wait)trail(t*4)})
 }else if(k==='oath'){
  for(let i=-4;i<=4;i++)person(root,i*1.41,-1,cos(i))
 }else if(k==='prize'){
  const o=token(root,v.ch,0,.78,0,1.62)
  animate((t,d)=>{o.rotation.y=sin(t)*.59;o.position.y=.68+Math.max(0,1-d.age*.68)**2*3+.08*sin(t)})
 }
}
function child(v,x,y,z){
 const kid=group(v.root,x,y,z)
 const m=new T.MeshBasicMaterial({map:v.tex.girl,transparent:true,alphaTest:.13,side:T.DoubleSide,toneMapped:false})
 mesh(kid,new T.PlaneGeometry(1,1.5),m,0,.75,0)
 const shade=mesh(kid,new T.CircleGeometry(.28,28),new T.MeshBasicMaterial({color:0x241729,transparent:true,opacity:.27}),0,.012,0)
 shade.rotation.x=-pi/2
 v.animate(()=>{kid.rotation.y=Math.atan2(v.cam.position.x-kid.position.x,v.cam.position.z-kid.position.z)})
 return kid
}
function meadow(v){
 const {root,animate}=v
 const girl=child(v,0,0,5.46),bloom=flower(girl,.194,1.31,.052,0xfff6e2)
 bloom.scale.setScalar(.14)
 const grass=group(root)
 const geom=new T.ConeGeometry(.012,.19,4)
 const blades=new T.InstancedMesh(geom,new T.MeshPhongMaterial({side:T.DoubleSide}),6400)
 const temp=new T.Object3D()
 let rand=1293;const rnd=()=>((rand=rand*16807%2147483647)/2147483647)
 for(let j=0;j<6400;j++){
  const x=rnd()*11-5.5,z=rnd()*8-.34
  const h=.34+Math.min(1,Math.abs(x))*.54
  const y=-.32*((x/16)**2+((z-5)/18)**2)
  temp.position.set(x,y+.086*h,z);temp.rotation.set(rnd()-.57,rnd()*5,rnd()-.51)
  temp.scale.setScalar((rnd()+.75)*h);temp.updateMatrix()
  blades.setMatrixAt(j,temp.matrix)
  blades.setColorAt(j,new T.Color([0x799550,0x6a874a,0xd2c665,0x5e7b38,0x355d41][j%5]))
  if(j<310&&Math.abs(x)>.52){
   const f=flower(grass,x,y+.15,z,[0xfff1c8,0xfffaf6,0xc2e1ff,0xf7b44b][j%4])
   f.rotation.x=-.91+rnd()*.54;f.scale.setScalar(.048+rnd()*.085)
  }
 }
 root.add(blades)
 bake(grass)
 glow(root,0xffce70,-6.9,4,-7,14,.31)
 animate((t,d)=>{bloom.visible=!!d.flower;grass.position.x=sin(t)*.042})
}
