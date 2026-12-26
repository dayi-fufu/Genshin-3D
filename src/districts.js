import * as T from 'three'
import {group,mat,box,cyl,sphere,rod,ring,disc,star,diamond,line,metal,gold,stone,blue,dark,bake,glow,shadow,flower,pi,sin,cos} from './model.js'
import {mandala} from './world.js'
import {filigree,windowBay,surface,spire,trailing} from './detail.js'
import {district} from './city-map.js'

const amber=mat(0xffac40,true),ice=mat(0x7effef,true),coal=mat(0xf2581d,true)
function lamp(g,x,y,z,r=.155){
 cyl(g,amber,x,y,z,r,r*2.38,r,8)
 for(const b of [-1,1])cyl(g,metal,x,y+b*r*1.45,z,b>0?.31*r:r*1.29,.59*r,b>0?1.29*r:.31*r,8)
 for(const a of [0,1,2,3])cyl(g,metal,x+r*cos(a*pi/2),y,z+r*sin(a*pi/2),.014,r*2.52,.014,5)
}
function rug(g,c,x,y,z,w,h){
 box(g,c.cloth,x,y,z,w,.027,h)
 for(const b of [-1,1]){
  for(let r of [.09,.19])box(g,metal,x+b*(w/2-r),y+.02,z,.026,.014,h-.16)
  box(g,metal,x,y+.02,z+b*(h/2-.1),w-.1,.019,.059)
 }
}
function shelf(g,c,x,z,angle){
 const a=group(g,x,0,z);a.rotation.y=angle
 box(a,c.wood,0,1.54,0,3.26,3.08,.24)
 for(const b of [-1,1])box(a,c.wood,b*1.6,1.58,.19,.11,3.19,.43)
 for(let j=0;j<6;j++){
  const y=.28+j*.55
  box(a,c.wood,0,y,.25,3.34,.089,.43)
  box(a,metal,0,y,.474,3.33,.018,.017)
  if(j===5)break
  for(let i=0;i<18;i++){
   const x=(i-8.5)*.168,h=.348+.107*sin(i*78+j)
   box(a,[blue,c.cloth,c.teal,c.trim,dark][(i+3*j)%5],x,y+h*.5+.051,.27,.151,h,.321)
   box(a,metal,x,y+.121,.435,.124,.021,.016)
  }
 }
}
function table(g,c,x,z,w,d){
 box(g,c.wood,x,.85,z,w,.123,d)
 for(const s of [-1,1]){
  box(g,metal,x,.857,z+s*d/2,w,.03,.02)
  for(const b of [-1,1])cyl(g,c.wood,x+(w*.5-.128)*b,.41,z+(d*.5-.128)*s,.075,.84,.054,8)
 }
}
function banner(g,c,x,y,z,w,h){
 box(g,c.cloth,x,y,z,w,h,.05)
 for(let b of [-1,1])box(g,metal,x+b*.457*w,y,z+.036,.029,h,.02)
 diamond(g,c.cloth,x,y-h*.5,z,w*.5,.54*w,.03)
 star(g,gold,x,y,z+.049,.4*w,.26,8)
 rod(g,metal,[x-.61*w,y+h*.5,z],[x+.61*w,y+h*.5,z],.039)
}
function gear(g,x,y,z,r,m){
 const a=group(g,x,y,z);a.scale.setScalar(r)
 ring(a,metal,0,0,0,.897,.096,48)
 ring(a,gold,0,0,.08,.808,.022,48)
 disc(a,metal,0,0,0,.248,.32)
 disc(a,m,0,0,.188,.137,.062)
 for(let k=0;k<24;k++){
  const q=group(a);q.rotation.z=k*pi/12
  box(q,metal,0,1,0,.122,.19,.136)
  if(k%4===0)box(q,metal,0,.49,0,.104,.76,.11)
 }
 return a
}
function throneRoom(v,c){
 const g=group(v.root,0,1.26,0)
 box(g,surface.paving,0,-.208,-30.5,12.74,.414,19.14)
 box(g,dark,0,8.85,-30.5,13,.48,19.32)
 for(let i=0;i<3;i++){
  const z=-27.42-i*3.83
  for(const r of [.66,.91])ring(g,metal,0,6.12,z,r,.038).rotation.x=pi*.5
  for(let j=0;j<8;j++){
   const x=.813*cos(j*pi/4),u=.813*sin(j*pi/4)+z
   rod(g,metal,[x,6.12,u],[0,8.6,z],.018)
   diamond(g,amber,x,5.93,u,.047,.193,.051)
  }
  diamond(g,gold,0,6.03,z,.249,.763,.25)
  glow(v.root,0xffbf68,0,7.34,z,2.61,.36)
 }
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const z=-28.21-i*4.18
   ring(g,metal,5.604*s,3.46,z,1.58,.067,26,pi).rotation.y=pi/2
   for(let b of [-1,1])cyl(g,c.trim,5.614*s,1.7,z+b*1.582,.107,3.52,.168,10)
  }
  for(const x of [1.82,2.03,4.74])box(g,metal,s*x,.012,-30.46,.04,.027,15.93)
 }
 box(g,blue,0,4.44,-38.96,12.74,9,.54)
 for(let s of [-1,1]){
  box(g,blue,s*6.37,4.41,-30.39,.47,8.91,18.46)
  box(g,blue,s*4.09,4.41,-21.73,4.34,8.91,.26)
  for(let i=0;i<4;i++){
   const z=-24.31-i*3.98
   windowBay(g,s*6.11,4.4,z,3.55,7.97,-s*pi/2)
   if(i===3)continue
   const p=group(g,4*s,0,-26.2-i*4.18)
   cyl(p,blue,0,3.6,0,.311,7.2,.423,16)
   for(let j=0;j<10;j++)cyl(p,metal,.358*cos(j*pi/5),3.27,.358*sin(j*pi/5),.027,6.48,.034,6)
   for(let y of [.23,.53,4.24,6.41,6.77])cyl(p,metal,0,y,0,.522,.149,.568,12)
   lamp(p,-s*.53,2.11,0,.192)
   banner(p,c,0,4.63,.447,1.13,2.58)
   rod(p,gold,[0,5,0],[-s*1.78,8.56,0],.057)
  }
 }
 for(let i=0;i<3;i++){
  let z=-26.2-i*4.18
  ring(g,blue,0,4.73,z,3.996,.241,48,pi)
  ring(g,metal,0,4.73,z+.183,3.842,.046,48,pi)
  for(let j=-3;j<=3;j++)diamond(g,gold,j*.86,8.54-.12*j*j,z,.093,.311,.082)
 }
 rug(g,c,0,.03,-28.73,3.04,14.83)
 mandala(g,0,.078,-30.01,1.47)
 for(let j=0;j<3;j++)box(g,blue,0,.119+j*.134,-37.41+j*.08,3.21-j*.27,.246,3.61-j*.49)
 // The black sun throne and its moving astrolabe.
 box(g,metal,0,1.69,-37.33,1.71,2.91,.337)
 box(g,c.cloth,0,1.93,-37.14,1.41,2.77,.09)
 box(g,c.cloth,0,.975,-36.65,1.51,.914,1.06)
 star(g,gold,0,2.65,-37.074,.399,.31,8)
 for(let j=-4;j<=4;j++)diamond(g,metal,j*.194,3.443-.105*Math.abs(j),-37.24,.128,.724-.068*Math.abs(j),.161)
 for(let z of [-36,-37.8])box(g,metal,0,.516,z,3.03,.057,.047)
 for(let s of [-1,1]){
  box(g,gold,.87*s,1.04,-36.6,.18,1.26,1.13)
  diamond(g,gold,.87*s,1.83,-36.11,.117,.274,.095)
  banner(g,c,s*3.69,4.76,-38.64,2.18,5.82)
  windowBay(g,s*5.28,4.14,-38.65,.937,7.75)
 }
 const clock=group(v.root,0,5.94,-37.94)
 disc(g,dark,0,4.68,-38.46,2.414,.29)
 filigree(clock,0,0,.12,2.38,60)
 star(clock,gold,0,0,.17,1.883,.231,12)
 star(clock,ice,0,0,.24,.872,.26,4)
 bake(clock);bake(g,true)
 const halo=glow(v.root,0x42dfff,0,5.93,-37.51,6.28,.38)
 v.animate((t,d)=>{clock.rotation.z=t*(d.errands?.seal?.14:.024);halo.material.opacity=d.errands?.seal?.81:.24})
}
function courtBuildings(g,c,side){
 const x=side*18.5
 box(g,surface.paving,x,-.28,8.27,17.09,.54,19.02)
 box(g,blue,x,3.47,17.72,17.44,7.36,.59)
 for(let i=0;i<5;i++){
  const u=x+(i-2)*3.27
  windowBay(g,u,3.51,17.387,3,5.87,pi)
  cyl(g,blue,u,8.98,17.82,.046,3.94,2.22,4).rotation.y=pi/4
  trailing(g,u,6.93,17.22,3.33,2.47,pi,true)
 }
 for(let i=0;i<5;i++){
  const z=1.04+i*3.66
  const b=group(g,side*26.38,0,z);b.rotation.y=-side*pi/2
  const h=5.86+.91*cos(i*4.51)
  const passage=i===2&&side<0
  box(b,c.wall,0,(h+(passage?3.7:0))/2,0,3.68,h-(passage?3.7:0),.47)
  if(!passage)windowBay(b,0,2.86,.258,3.19,4.95)
  for(const s of [-1,1])cyl(b,c.trim,s*1.68,2.27,.44,.141,4.69,.22,10)
  ring(b,metal,0,2.59,.456,1.65,.071,28,pi)
  box(b,c.wood,0,4.45,.38,3.77,.19,1.02)
  trailing(b,.26,4.58,.94,2.98,1.66+sin(i),0,side>0)
  cyl(b,blue,0,h+1.13,0,.147,2.63,2.77,4).rotation.y=pi/4
 }
 // A continuous back to the market block, with two gates leading into the courtyard.
 for(const [z,l] of [[1.07,3.85],[10.18,7.46]]){
  const a=group(g,10.61*side,0,z);a.rotation.y=side*pi/2
  box(a,c.wall,0,3.14,-.46,l,6.42,.58)
  for(let j=0;j<Math.round(l/3.7);j++)windowBay(a,1.85+j*3.7-l/2,3.1,-.142,3.37,5.55)
 }
 for(const z of [4.72,15.64]){
  box(g,surface.paving,9.18*side,-.264,z,4.66,.499,3.47)
  for(const sx of [7.61,10.24]){
   const p=group(g,sx*side,0,z);p.rotation.y=-side*pi/2
   ring(p,blue,0,2.66,0,1.73,.188,26,pi)
   ring(p,metal,0,2.66,.176,1.63,.041,26,pi)
   for(const b of [-1,1]){
    cyl(p,blue,b*1.73,1.36,0,.214,2.71,.231,12)
    lamp(p,b*1.73,2.07,.34)
   }
  }
 }
 // Two flanking buildings with open, full-height doors.
 box(g,surface.paving,x,-.251,-6.76,13.63,.487,12.31)
 box(g,blue,x,3.71,-12.84,13.58,7.57,.5)
 box(g,c.wood,x,7.39,-6.76,13.76,.38,12.31)
 for(let s of [-1,1]){
  box(g,c.wall,x+6.69*s,3.73,-6.74,.42,7.69,12.35)
  box(g,c.wall,x+s*4.77,3.64,-1,6.07,7.61,.47)
  windowBay(g,x+s*4.17,2.91,-.733,3.46,5.26)
  for(let i=0;i<3;i++)windowBay(g,x+s*6.44,3.49,-3.39-3.57*i,2.99,5.86,-s*pi/2)
  cyl(g,c.trim,x+s*1.86,2.22,-.62,.158,4.48,.27,12)
  lamp(g,x+s*1.86,2.33,-.329,.178)
  spire(g,x+s*5.59,7.27,-2.12,3.87,1.52,blue)
  banner(g,c,x+6.61*s,4.44,-.72,1.02,4.31)
 }
 box(g,c.wall,x,6.22,-1,3.8,2.59,.48)
 ring(g,metal,x,3.24,-.63,1.87,.135,32,pi)
 box(g,metal,x,7.19,-.69,15.49,.149,.59)
 if(side<0)trailing(g,x-.46,7.23,-.32,13.5,2.16)
 for(let j=0;j<4;j++){
  const z=-2.32-j*3.19
  box(g,c.wood,x,6.81,z,13.69,.37,.31)
  for(const b of [-1,1])rod(g,metal,[x+b*6.39,4.1,z],[x+b*3.7,6.68,z],.075)
 }
}
function home(g,c){
 const x=-18.5
 for(let i=0;i<28;i++)box(g,c.wood,x,.001,-1.64-i*.39,12.94,.048,.379)
 rug(g,c,-19.74,.045,-6.21,2.96,7.95)
 table(g,c,-16.53,-6.73,1.91,1.51)
 lamp(g,-16.26,1.219,-6.63)
 for(let i=0;i<5;i++)sphere(g,c.red,-17+.14*i,1.016,-6.28+.167*sin(i*2),.092)
 box(g,c.wood,-21.9,.32,-10.42,3.31,.64,2.87)
 box(g,c.linen,-21.9,.729,-10.42,3.26,.24,2.84)
 box(g,c.teal,-21.9,.882,-9.9,3.24,.094,1.82)
 for(const s of [-1,1])sphere(g,c.linen,-21.9+s*.71,.93,-11.44,.68,.183,.379)
 shelf(g,c,-24.61,-5.4,pi/2)
 box(g,stone,x,1.68,-11.87,2.41,3.4,1.41)
 box(g,dark,x,.77,-11.13,1.85,1.53,.123)
 box(g,c.wood,x,1.67,-11.08,2.92,.197,.58)
 for(let i=0;i<3;i++){
  const h=1.98+i*.318
  box(g,c.trim,x,h,-11.11,2.53,.051,.097)
 }
 filigree(g,x,2.56,-11.031,.593,20)
 star(g,metal,x,2.56,-11.01,.337,.24,8)
 for(const b of [-1,1]){
  cyl(g,c.trim,x+b*1.05,.8,-11.119,.104,1.7,.14,8)
  lamp(g,x+b*1.057,2.046,-11.128,.153)
  cyl(g,c.wood,-15.196,.367,-6.61+b*.374,.042,.743,.047,8)
 }
 box(g,c.wood,-15.12,.521,-6.76,.9,.089,.908)
 box(g,c.wood,-14.78,.846,-6.76,.092,.912,.93)
 box(g,c.wood,-21.93,1.01,-11.91,3.69,2.02,.22)
 for(const b of [-1,1])for(const i of [-1,1]){
  const x=-21.92+i*1.655,z=-10.47+b*1.478
  cyl(g,c.wood,x,1.24,z,.059,2.52,.078,8)
  diamond(g,metal,x,2.53,z,.085,.18,.087)
 }
 box(g,c.teal,-21.93,2.43,-10.42,3.527,.136,3.17)
 banner(g,c,-21.91,3.99,-12.46,2.13,2.14)
 for(let s of [-1,1]){
  const p=group(g,-18.49+s*5.62,2.12,-8.62)
  trailing(p,0,1.14,0,3.31,2.039,-s*pi/2,false,.214)
 }
 for(let j=-3;j<=3;j++){
  const h=.415+.151*cos(j*4)
  diamond(g,j%2?amber:coal,x+.164*j,.476,-10.976,.15,h,.074).rotation.z=.231*sin(j*7)
  rod(g,c.wood,[x-.71,.187+j*.029,-10.882],[x+.72,.197-j*.036,-10.991],.055)
 }
 windowBay(g,-15.23,3.18,-12.551,2.996,5.28)
 for(let i=0;i<9;i++){
  const x=-18.5+sin(i*2.42)*3,z=-6.21+cos(i*2.42)*3,h=3.81+.76*sin(i*5)
  rod(g,metal,[x,h,z],[x,7.26,z],.012)
  lamp(g,x,h,z,.231)
 }
 // The adjoining reading room opens onto the other side of the square.
 box(g,surface.paving,-30.87,-.29,9.1,9.97,.563,9.37)
 box(g,c.wood,-30.87,5.52,9.1,9.97,.43,9.37)
 box(g,c.wall,-35.56,2.68,9.1,.398,5.57,9.38)
 for(let s of [-1,1]){
  box(g,c.wall,-30.83,2.65,9.1+4.47*s,9.91,5.41,.41)
  for(let k=0;k<2;k++)shelf(g,c,-32.93+3.76*k,9.1+4.111*s,s>0?pi:0)
  windowBay(g,-35.32,2.53,9.1+s*2.32,3.74,4.96,pi/2)
 }
 table(g,c,-34.05,9.1,1.16,2.59)
 box(g,c.linen,-33.95,.941,9.08,.85,.041,1.27)
 lamp(g,-34.06,1.23,8.21)
 for(let i=0;i<4;i++){
  const p=group(g,-29.051-i*1.47,0,9.1)
  ring(p,metal,0,1.55,0,3.73,.102,40,pi).rotation.y=pi/2
  for(let b of [-1,1])cyl(p,c.trim,0,.782,b*3.73,.098,1.613,.14,10)
  rod(p,metal,[0,5.32,0],[0,4.281,0],.023)
  lamp(p,0,4.171,0,.173)
 }
 for(let i=0;i<5;i++){
  const a=group(g,-33.93,.951,9.1)
  a.rotation.y=i*.616
  ring(a,metal,0,.001,0,.323,.005,29).rotation.x=pi/2
  box(a,c.trim,0,.002,0,.011,.006,.723)
 }
 mandala(g,-30.38,.021,9.12,2.21)
}
function furnace(v,g,c){
 const x=18.5
 for(let j=0;j<3;j++)cyl(g,j===1?metal:blue,x,.24+j*.31,-6.42,.83-.11*j,.32,.89-.092*j,10)
 diamond(g,ice,x,1.415,-6.42,.251,.54,.243)
 for(const s of [-1,1]){
  cyl(g,blue,x+2.13*s,2.04,-11.23,.53,4.3,.726,12)
  for(const h of [.53,2.56,4.16])cyl(g,metal,x+2.13*s,h,-11.23,.781,.15,.75,12)
  line(g,metal,[[x+2.13*s,3.8,-11.23],[x+2.53*s,5.86,-11.23],[x+4.53*s,6.37,-11.23],[x+5.32*s,5.51,-11.23],[x+5.32*s,1,-11.23]],.169)
  for(let j=0;j<4;j++)box(g,metal,x+2.06*s,.017,-2.7-j*2,.054,.037,1.98)
 }
 box(g,dark,x,2.387,-11.92,3.97,5.14,1.12)
 disc(g,coal,x,2.16,-11.281,1.69,.093)
 star(g,amber,x,2.16,-11.199,1.53,.48,8)
 filigree(g,x,2.16,-11.105,1.87,48)
 const wheels=group(v.root)
 for(const [dx,h,r,rate] of [[0,2.16,1.421,1],[-3.5,3.52,1.94,-.74],[3.5,3.52,1.94,-.74],[0,5.13,1.318,-1.08]]){
  const o=gear(wheels,x+dx,h,-10.74,r,amber);bake(o)
  v.animate((t,d)=>o.rotation.z=rate*(d.errands?.drive?t*1.08:t*.17))
 }
 const blaze=glow(v.root,0xff6017,x,2.15,-10.26,7.93)
 v.animate((t,d)=>blaze.material.opacity=(d.errands?.drive?1:.56)+.081*sin(t*6.36))
 table(g,c,23.54,-5.94,1.654,2.96)
 for(let j=0;j<7;j++)cyl(g,metal,23.46+.21*cos(j),1.09+j*.094,-6.91+.25*j,.144,.27,.164,8)
 box(g,blue,13.61,.51,-7.72,1.631,1.04,1.97)
 for(let i=0;i<3;i++)box(g,metal,13.61,1.11+i*.16,-7.72,1.472-i*.29,.148,1.26)
}
function square(v,g,c){
 for(let side of [-1,1]){
  const x=18.5*side
  mandala(g,x,.003,9.13,2.66)
  if(side<0){
   for(const [r,y] of [[1.63,.182],[.8,1.17],[.4,1.93]]){
    cyl(g,c.trim,x,y,9.13,r,.31,r*.79)
    cyl(g,c.teal,x,y+.16,9.13,r*.93,.04)
    ring(g,metal,x,y+.17,9.13,r,.051).rotation.x=pi/2
   }
   cyl(g,stone,x,1.21,9.13,.206,1.93,.329,12)
   for(let k=0;k<12;k++){
    const q=group(g,x,0,9.13);q.rotation.y=k*pi/6
    line(q,ice,[[0,2,0],[.61,2.376,0],[.97,1.97,0],[1.31,.32,0]],.009)
   }
   for(let i=0;i<44;i++){
    const a=i*2.39
    flower(g,x+1.47*cos(a),.36+.05*sin(i),9.13+1.47*sin(a),i%2?0xffffdd:0xfbb5ab).scale.setScalar(.157)
   }
  }else{
   for(const s of [-1,1]){
    box(g,metal,x+s*.851,.026,9.13,.096,.073,14.5)
    for(let j=0;j<2;j++){
     const q=group(g,x+s*1.189,.47,9.13+j*1.31-.655);q.rotation.y=s*pi/2
     disc(q,dark,0,0,0,.382,.196)
     ring(q,metal,0,0,.117,.334,.034,20)
     disc(q,gold,0,0,.128,.088,.088)
    }
   }
   for(let j=0;j<14;j++)box(g,c.wood,x,.026,2.64+j,2.58,.062,.148)
   box(g,c.wood,x,.921,9.13,2.48,.941,1.91)
   for(let y of [.67,1.32])box(g,metal,x,y,9.13,2.603,.078,2.037)
   for(let b of [-1,1])for(let n of [-1,1])box(g,metal,x+1.202*b,1.039,9.13+.93*n,.115,.811,.113)
   for(let i=0;i<6;i++)diamond(g,i%2?ice:c.flux,x+.91*cos(i*4),1.54,9.13+.62*sin(i*4),.238,.41+.31*sin(i),.23)
  }
  for(let n=0;n<4;n++){
   const q=group(g,side*25.82,0,2.07+4.46*n)
   if(n===1&&side<0)continue
   cyl(q,blue,0,.38,0,.427,.76,.329,10)
   cyl(q,metal,0,.736,0,.449,.061,.448,10)
   for(let i=0;i<5;i++){
    const s=group(q,cos(i*3.79)*.33,.763,sin(i*3.79)*.33)
    s.rotation.z=sin(i*33)*.344
    cyl(s,c.teal,0,.256,0,.045,.552,.036,6)
    flower(s,0,.561,0,i%2?0xf1b781:0xfff1db).scale.setScalar(.225)
   }
  }
  for(let k=0;k<4;k++){
   let z=2.841+k*4.04
   line(g,metal,[[x-7.82,5.72,z],[x,4.58,z],[x+7.81,5.73,z]],.014)
   for(let j=-3;j<=3;j++)lamp(g,x+j*1.926,4.362+j*j*.069,z,.129)
  }
 }
}
export function neighbourhoods(v,c){
 const g=group(v.root)
 courtBuildings(g,c,-1);courtBuildings(g,c,1)
 square(v,g,c);home(g,c);furnace(v,g,c)
 bake(g,true);throneRoom(v,c)
 const hearth=glow(v.root,0xff6c1d,-18.5,.66,-10.71,3.8,.86)
 const lantern=glow(v.root,0xffdf85,-18.5,2.747,-.592,5,.07)
 const blossom=flower(v.root,-33.91,1.002,9.11,0xfffbd9)
 blossom.scale.setScalar(.217);blossom.rotation.x=-1.26
 const cog=gear(v.root,18.5,1.325,-6.143,.442,gold);bake(cog)
 v.animate((t,d)=>{
  blossom.visible=!!d.errands?.map
  lantern.material.opacity=d.errands?.delivered?.86:.048
  hearth.material.opacity=.76+.089*sin(5.61*t)
  cog.visible=!!d.errands?.drive;cog.rotation.z=-t
 })
 const light=new T.PointLight(0xffbe71,0,14,1.58)
 v.scene.add(light)
 v.animate(()=>{
  const {x,z}=v.cam.position,id=district(x,z)
  const mood={house:[-18.5,3.14,-7.54,27,0xffbd72],forge:[18.5,3.1,-7.8,42,0xff7138],palace:[0,5.8,-30.67,47,0xffd899],library:[-30,3,9,25,0xffbd72]}[id]
  if(mood){
   light.position.set(...mood.slice(0,3));light.intensity=mood[3];light.color.setHex(mood[4])
  }else light.intensity=0
 })
}
