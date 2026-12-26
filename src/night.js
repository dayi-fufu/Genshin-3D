import {windowBay,filigree,spire} from './detail.js'
import {group,box,ring,rod,disc,star,diamond,glow,mat,bake,metal,gold,pi,sin,cos,enamel,line,cyl} from './model.js'
import {shine,ice} from './objects.js'
export const gates=['王宫门','民巷门','炉心门','军械门']
export const waves=[[1],[3],[0],[0,2],[1,3],[2,1],[0,2,3],[3,0,1],[1,2,3],[0,1,2,3]]
export const span=i=>[8,8,8,6,6,6,5,5,5,4][i]
const black=mat(0x090612,true),bronze=enamel(0x63442e,.72),wall=enamel(0x271f25),brass=mat(0xffb34f,true)
export function night({root,pin,animate}){
 let city=group(root),disk=group(root,0,-2.24,2),body=group(disk),rim=group(disk)
 for(let [r,z,m] of [[1.47,0,wall],[1.38,.09,bronze],[1.19,.14,black],[.84,.21,bronze],[.74,.29,black]])disc(body,m,0,0,z,r,.18,80)
 for(let r of [1.48,1.33,1.15,.89,.72])ring(body,gold,0,0,.34,r,.022)
 for(let i=0;i<64;i++){
  const n=group(rim);n.rotation.z=i*pi/32
  box(n,i%4?metal:shine,0,1.251,.354,.024,i%4?.074:.16,.025)
  if(i%4===0)diamond(n,gold,0,1.02,.36,.063,.152,.042)
  if(i%8===0)diamond(n,metal,0,1.49,.31,.102,.32,.07)
 }
 filigree(body,0,0,.342,1.125,48)
 for(let j=0;j<16;j++){
  const q=group(body);q.rotation.z=j*pi/8
  const arc=ring(q,bronze,0,.811,.365,.292,.014,32);arc.scale.x=.36
  diamond(q,brass,0,.853,.37,.019,.044,.016)
 }
 star(body,gold,0,0,.41,.67,.48,8)
 disc(body,black,0,0,.52,.426,.075)
 ring(body,shine,0,0,.57,.433,.017)
 star(body,shine,0,0,.59,.177)
 const fire=glow(disk,0xff9526,0,0,.67,2.7,.31)
 bake(rim);bake(body)
 pin('dial',disk,'黑日盘','dial',1.44)
 for(const s of [-1,1]){
  rod(city,bronze,[0,-4.6,2],[s*13,-2.4,1],.44,8)
  rod(city,gold,[0,-4.1,2],[s*13,-1.9,1],.045)
  for(let k=1;k<=10;k++){
   box(city,wall,k*s,-4.9+.13*k,1,.9,1.92,.71)
   const y=-4+.16*k
   box(city,metal,k*s,y,1,.98,.091,.77)
   ring(city,bronze,k*s,y-.41,1.38,.32,.037,16)
   star(city,metal,k*s,y-.41,1.42,.24)
   diamond(city,metal,k*s,y+.03,1,.11,.3,.11)
  }
 }
 const hooks=gates.map((name,i)=>{
  const s=i<2?-1:1,outer=i===0||i===3
  const x=s*(outer?5.72:2.74),y=outer?-.74:.84,z=outer?0:-1.3
  const p=group(root,x,y,z),q=group(p),lit=group(p),peak=group(p),crest=group(p)
  windowBay(q,0,-1.56,.163,1.31,2.41)
  windowBay(q,0,-3.83,.164,1.32,2.05)
  filigree(q,0,0,.524,.716,36)
  for(let b of [-1,1]){
   for(const j of [-1,1])cyl(q,bronze,b*.86+j*.21,-1.98,.46,.053,4.77,.069,8)
   windowBay(q,b*.86,-.94,.498,.39,2.35)
   windowBay(q,b*.86,-3.29,.498,.39,2.26)
   for(const y0 of [-.67,-2.15,-3.57]){
    box(q,bronze,b*.86,y0,.37,.63,.131,.47)
    box(q,metal,b*.86,y0+.08,.38,.64,.032,.51)
    diamond(lit,brass,b*.86,y0,.631,.04,.125,.041)
   }
   rod(peak,bronze,[b*.87,.35,.09],[0,1.18,.09],.157,6)
   rod(peak,gold,[b*.87,.59,.19],[0,1.42,.19],.024,6)
   for(let j=0;j<4;j++)diamond(peak,metal,b*j*.188,1.4-j*.181,.19,.041,.15,.043)
   spire(q,b*.86,.55,0,1.15+((i+1)%3)*.22,.433,wall)
   box(q,wall,b*.86,-1.86,0,.49,5,.91)
   box(q,metal,b*.86,-1.81,.471,.057,5,.06)

   for(let k=0;k<3;k++)box(q,metal,b*.86,.48-k*.131,0,.64,.066,1.01)
   rod(peak,metal,[b*.89,.38,.22],[0,1.19,.22],.09,5)

   for(let j=0;j<5;j++){
    const tower=group(city,x+b*(1.4+j*.443),y-2.9+sin(j*7+i)*.48,-2-j*.64)
    box(tower,wall,0,-.9,0,.57,3,.68)
    cyl(tower,bronze,0,1.05,0,.022,.92,.45,4)
    windowBay(tower,0,-.61,.358,.532,2.36)
    box(tower,bronze,0,.56,0,.72,.14,.78)
    diamond(tower,metal,0,1.48,0,.036,.34,.047)
   }
  }
  box(q,wall,0,-2.3,-.16,1.62,5.9,.61)
  ring(q,bronze,0,0,.43,.68,.079)
  ring(q,metal,0,0,.462,.555,.018)
  disc(q,black,0,0,.376,.64,.05)
  star(crest,shine,0,0,.52,.413,.36,i===0?8:i===1?4:i===2?6:5)
  ring(lit,shine,0,0,.53,.465,.017)
  glow(lit,0xffa54f,0,0,.57,1.8,.51)
  const warn=group(p),beam=group(p),guard=group(p)
  ring(warn,ice,0,0,.62,1,.029)
  for(let k=0;k<4;k++){
   const mark=group(warn);mark.rotation.z=k*pi/2
   diamond(mark,ice,0,1,.63,.057,.138,.048)
  }
  rod(beam,ice,[0,0,.51],[0,12,.51],.067)
  glow(beam,0xfff0ca,0,0,.7,4)
  glow(guard,0xffbc42,0,0,.68,3.5,.88)
  ring(guard,shine,0,0,.65,.74,.044)
  const path=group(root),rot=group(root)
  const pts=[[0,-2.24,2.62],[x*.58,-1.45,2],[x,y,z+.74]]
  line(path,black,pts,.074);line(path,shine,pts.map(([a,b,c])=>[a,b,c+.067]),.024)
  for(let j=0;j<5;j++)line(rot,black,[[x,y,z+.72],[x*.81+sin(j)*.66,y-.68+cos(j),1],[x*.45+sin(j*4),-1.31+j*.28,1.41],[sin(j*2),-2.2,2]],.037)
  bake(q);bake(peak);bake(rot)
  pin('door'+i,p,name,'door',.88)
  return (t,d)=>{
   const lost=d.lost.includes(i),armed=d.lines.includes(i)
   const threat=d.active?.includes(i),hit=d.hit?.includes(i)
   warn.visible=!!threat;warn.scale.setScalar(.61+d.ratio*.819)
   beam.visible=hit||lost&&d.last===i&&d.shock>0
   beam.position.y=hit&&armed?(1-d.shock)*9:0
   lit.visible=!lost;guard.visible=armed&&!lost;path.visible=armed||!!d.cut
   crest.visible=!lost||i===0;crest.position.y=lost?-2:0;crest.rotation.z=i===3&&!lost?t:0
   rot.visible=d.mode==='pull'&&!lost;rot.scale.y=.6+.4*Math.min(1,d.age/6)
   peak.position.y=hit&&!armed||lost?-.89:0;peak.rotation.z=peak.position.y*.64
   p.position.y=y-(lost&&i===2?1.24:0)
  }
 })
 bake(city)
 const nail=group(root,0,11,1.1)
 diamond(nail,ice,0,2.8,0,.411,4.9,.43)
 for(let k=0;k<6;k++){
  const q=group(nail);q.rotation.y=k*pi/3
  diamond(q,gold,.45,1,0,.147,2.65,.076)
 }
 glow(nail,0xffeed3,0,-1.6,0,5)
 animate((t,d)=>{
  hooks.forEach(fn=>fn(t,d));rim.rotation.z=.034*t
  fire.material.opacity=d.mode==='pull'||d.mode==='hold'?0:.23+.057*d.power+.1*sin(t*2)
  nail.visible=!!d.cut;nail.position.y=9-Math.min(1,d.age/2.8)**3*9.5
  city.position.y=-.41*d.lost.length
  root.position.y=d.cut?-Math.min(1,d.age*.67)*1.6+Math.max(0,d.age-2.6)*2:0
  if(d.cut)rim.position.x=d.age>2.76?.36:0
 })
}
