import * as T from 'three'
import {group,mesh,cyl,ring,rod,diamond,star,line,bake,glow,mat,shadow,pi,cos,sin} from '../model.js'

const gilt=color=>new T.MeshPhongMaterial({color,specular:0xffe5c7,shininess:31})
const gold=gilt(0xe3a250),edge=gilt(0xffd08a),shade=0x98532b,blue=0x214579,pearl=gilt(0xfff8e9)
const light=mat(0xffefbd,true)
export const pivot=3.24,span=1.78,hook=-.29,chain=1.53
const band=(g,r,h,w,m)=>ring(g,m,0,h,0,r,w).rotation.x=pi/2

// Bevel a closed outline in the vertical plane. Use a second, inset casting
// for the porcelain or enamel so the rim catches light from both sides.
function casting(g,color,z,path,depth=.035,bevel=.012){
 const shape=new T.Shape()
 for(const [i,p] of path.entries()){
  if(!i)shape.moveTo(...p)
  else if(p.length===2)shape.lineTo(...p)
  else shape.bezierCurveTo(...p)
 }
 shape.closePath()
 return mesh(g,new T.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2,curveSegments:10}),color,0,0,z)
}
function plinth(g){
 for(const [r,b,y,h,c] of [
  [1.08,1.12,.06,.1,shade],[1.05,1.1,.135,.06,edge],[.88,1.04,.25,.18,blue],
  [.88,.92,.36,.05,gold],[.78,.87,.41,.06,pearl],[.72,.83,.46,.055,edge],
  [.47,.7,.56,.15,blue],[.28,.46,.7,.14,gold],[.22,.31,.87,.22,pearl],
  [.32,.22,1.09,.24,blue],[.35,.32,1.24,.07,gold],[.21,.34,1.36,.18,pearl],
  [.135,.21,1.65,.4,blue],[.15,.135,2.23,.76,blue],[.31,.15,2.76,.3,gold]
 ])cyl(g,c,0,y,0,r,h,b,48)
 for(const [y,r] of [[.08,1.1],[.17,1.03],[.38,.89],[.49,.76],[.66,.46],[.81,.31],[1.29,.34]])band(g,r,y,.021,edge)
 for(let k=0;k<10;k++){
  const rib=group(g);rib.rotation.y=k*pi/5
  line(rib,gold,[[0,.15,1.05],[0,.34,.91],[0,.4,.85]],.019)
  line(rib,edge,[[0,.49,.72],[0,.61,.55],[0,.76,.32],[0,1,.27],[0,1.25,.35],[0,1.58,.19],[0,1.84,.14],[0,2.62,.153],[0,2.82,.23]],.021)
 }
 for(const d of [-1,1]){
  line(g,gold,[[0,.44,.72],[d*.28,.56,.54],[d*.26,.83,.19],[d*.19,1,.24],[d*.33,1.24,.13],[d*.2,1.54,.1],[d*.15,1.86,0],[d*.16,2.52,0],[d*.37,2.84,0]],.036)
  line(g,pearl,[[d*.45,.47,.61],[d*.25,.31,.92],[0,.17,1.065]],.041)
  line(g,edge,[[d*.55,.15,.91],[d*.32,.3,.98],[d*.17,.26,1.02],[0,.11,1.12]],.024)
 }
 for(const [y,r,z] of [[.34,.29,1.065],[1.25,.325,.34],[2.71,.31,.26],[3.84,.24,.02]]){
  star(g,gold,0,y,z,r,.48)
  star(g,pearl,0,y,z+.06,r*.76,.46)
  diamond(g,blue,0,y,z+.116,r*.18,r*.52,.04)
 }
 cyl(g,edge,0,3.29,0,.05,1.15)
 const hub=group(g,0,pivot,.18)
 ring(hub,gold,0,0,0,.51,.031)
 ring(hub,edge,0,0,.14,.343,.046)
 ring(hub,blue,0,0,.153,.286,.038)
 star(hub,gold,0,0,.17,.48,.48,4,.065)
 star(hub,light,0,0,.25,.415,.45)
 star(hub,0x087ba8,0,0,.313,.373,.46)
 diamond(hub,0x22cef4,0,0,.35,.29,.333,.143)
 star(hub,mat(0xeaffff,true),0,0,.492,.146,.16,4,.005)
}
function wing(g,d){
 // Swept outer tip, cobalt inlay and three overlapping feather vanes.
 const cast=(color,z,path,depth,bevel)=>casting(g,color,z,path.map(p=>p.map((x,i)=>i%2?x:d*x)),depth,bevel)
 cast(gold,-.12,[[.07,-.11],[.54,.37,1.65,-.19,2.3,.35],[2.46,.19,2.29,-.18,1.91,-.06],[1.46,.03,.94,-.34,.07,-.11]],.20,.024)
 cast(blue,.087,[[.29,-.11],[.67,.26,1.7,-.22,2.28,.262],[2.33,.11,2.22,-.058,1.94,.005],[1.36,.1,.96,-.29,.29,-.11]])
 for(let k=0;k<3;k++){
  const x=1.28+k*.365,y=-.225+k*.16,z=.13+.058*k
  cast(gold,z,[[.23,0],[.84,-.04,1.06,y-.18,x,y+.11],[x-.05,y-.33,.59,-.35,.23,0]])
  cast(pearl,z+.04,[[.34,-.04],[.84,-.08,1.06,y-.18,x-.08,y-.003],[x-.19,y-.28,.59,-.29,.34,-.04]],.024,.006)
 }
 cast(gold,.267,[[.26,-.07],[.68,.15,1.21,.05,1.73,.25],[1.35,-.27,.87,.23,.26,-.07]])
 cast(pearl,.31,[[.46,.03],[.76,.15,1.24,.076,1.61,.153],[1.25,-.095,.88,.197,.46,.03]],.02,.006)
 cast(gold,.25,[[.24,-.07],[.47,.07,.48,.19,.51,.43],[.74,.2,.55,0,.24,-.07]])
 line(g,edge,[[d*.29,-.04,.34],[d*.59,.08,.35],[d*.9,.13,.35],[d*1.43,.15,.35]],.013)
 rod(g,gold,[d*span,-.04,0],[d*span,hook,0],.038)
 ring(g,edge,d*span,hook,0,.082,.023,24)
}
function dish(g){
 cyl(g,blue,0,-.073,0,.755,.146,.62,48)
 cyl(g,pearl,0,-.222,0,.62,.152,.24,48)
 cyl(g,blue,0,0,0,.732,.045,.72,48)
 band(g,.75,.012,.034,edge);band(g,.693,.024,.015,gold)
 band(g,.52,-.21,.022,gold);band(g,.241,-.302,.018,edge)
 for(let k=0;k<8;k++){
  const rib=group(g);rib.rotation.y=k*pi/4
  for(const d of [-1,1])line(rib,edge,[[0,-.29,.29],[d*.13,-.2,.48],[d*.27,-.04,.679]],.012)
 }
 for(let k=0;k<3;k++){
  const a=k*2*pi/3-pi/2,x=.739*cos(a),z=.739*sin(a)
  ring(g,gold,x,.051,z,.055,.017,16).rotation.y=pi/2-a
  // Adjacent links alternate their planes and share the same suspension point.
  const start=new T.Vector3(x,.08,z),end=new T.Vector3(0,chain,0)
  const up=new T.Vector3(0,1,0),v=end.clone().sub(start)
  const links=group(g,x,.08,z)
  links.quaternion.setFromUnitVectors(up,v.clone().normalize())
  for(let j=0;j<18;j++){
   const link=ring(links,j%2?gold:edge,0,v.length()*(j+.5)/18,0,.033,.012,10)
   link.scale.y=1.8;link.rotation.y=j%2?1.08:-.45
  }
 }
 star(g,gold,0,-.116,.742,.196,.44)
 diamond(g,pearl,0,-.116,.798,.06,.132,.041)
 diamond(g,gold,0,-.357,0,.086,.135,.086)
}
export function forge(scene){
 const stand=group(scene),axis=group(scene,0,pivot,0)
 shadow(scene,0,.01,0,4.6)
 plinth(stand);bake(stand)
 glow(scene,0x47eeff,0,pivot,.69,1.12,.57)
 for(const d of [-1,1])wing(axis,d)
 bake(axis)
 const pan=group(scene)
 dish(pan);bake(pan)
 const twin=pan.clone()
 scene.add(twin)
 return {axis,trays:[pan,twin]}
}
