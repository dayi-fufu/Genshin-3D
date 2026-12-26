import * as T from 'three'
import {group,star,box,sphere,ring,rod,disc,cyl,glow,mat,metal,gold,stone,dark,diamond,crescent,pi,sin,cos,bake,enamel} from './model.js'
import {colors} from './rules.mjs'
export const shine=mat(0xffe199,true),ice=mat(0xfdfbff,true)
export function token(g,i,x=0,y=0,z=0,r=1){
 const h=group(g,x,y,z),q=group(h),m=mat(colors[i],true)
 h.scale.setScalar(r)
 if(i===0){
  q.rotation.z=-.43
  diamond(q,gold,0,0,0,.11,1.19,.079)
  diamond(q,m,0,.14,.075,.038,.82,.03)
  ring(q,gold,0,.03,0,.25,.032)
  disc(q,dark,0,.03,.05,.132,.08)
  star(q,m,0,.03,.1,.117)
  star(q,shine,0,.81,.08,.27,.51,8)
  crescent(group(q,0,-.8,.1),.234)
 }else if(i===1){
  for(const a of [-1,1]){
   box(q,stone,.5*a,-.13,0,.2,1.48,.27)
   box(q,metal,.51*a,-.13,.15,.077,1.48,.04)
   for(const b of [-.81,.46])box(q,gold,.5*a,b,0,.31,.13,.38)
   rod(q,stone,[0,.93,0],[.59*a,.42,0],.14,5)
   rod(q,m,[0,.91,.14],[.59*a,.42,.14],.02)
   rod(q,m,[.24*a,-.87,.15],[.03*a,-.3,-.68],.025)
  }
  star(q,m,0,.9,.14,.23)
 }else if(i===2){
  sphere(q,new T.MeshPhysicalMaterial({color:0x7effbd,transparent:true,opacity:.55,roughness:.12}),0,0,0,.5,.75,.5)
  diamond(q,m,0,0,0,.23,.5,.22)
  for(let j=0;j<4;j++){
   let s=group(q);s.rotation.y=j*pi/4
   ring(s,gold,0,0,0,.51,.019).scale.y=1.52
   diamond(s,gold,0,-.45,.4,.13,.28,.049).rotation.x=.65
  }
  star(q,m,0,.79,0,.18)
 }else{
  for(let s of [-1,1]){
   cyl(q,metal,0,s*.49,0,s>0?.24:.49,.23,s>0?.49:.24,6)
   cyl(q,gold,0,s*.396,0,.52,.052,.52,6)
  }
  for(let j=0;j<6;j++)rod(q,gold,[.43*sin(j*pi/3),-.4,.43*cos(j*pi/3)],[.43*sin(j*pi/3),.4,.43*cos(j*pi/3)],.031)
  const glass=new T.MeshStandardMaterial({color:0x9c7dd1,transparent:true,opacity:.25,emissive:0x7b3f89,side:T.DoubleSide,roughness:.19,depthWrite:false})
  cyl(q,glass,0,0,0,.417,.746,.417,6)
  for(let j=0;j<6;j++){
   const f=group(q);f.rotation.y=(j+.5)*pi/3
   for(const b of [-1,1]){
    rod(f,metal,[0,b*.245,.388],[.206,b*.395,.388],.013,5)
    rod(f,metal,[0,b*.245,.388],[-.206,b*.395,.388],.013,5)
    diamond(f,gold,0,b*.266,.391,.024,.057,.018)
    rod(f,gold,[.12,b*.606,.211],[.247,b*.399,.427],.013,5)
   }
   rod(f,gold,[.243,-.402,.421],[.243,-.531,.421],.008,4)
   diamond(f,shine,.243,-.563,.421,.021,.046,.022)
  }
  cyl(q,gold,0,.611,0,.154,.044,.23,6)
  ring(q,gold,0,.72,0,.212,.035)
  star(q,m,0,0,0,.36,.4);star(q,ice,0,0,.061,.2)
  diamond(q,m,0,-.73,0,.085,.22,.08)
 }
 bake(q);glow(h,colors[i],0,0,.05,2.22,.58)
 return h
}
export function person(g,x,y,z,child=false){
 const p=group(g,x,y,z),robe=enamel(child?0x72b8c0:0x41465b)
 sphere(p,0xffdcac,0,1.5,0,.226,.265,.21)
 sphere(p,child?0x885535:0x29313c,0,1.61,-.046,.25,.234,.25)
 for(const s of [-1,1]){
  sphere(p,0x39221b,s*.089,1.5,.191,.021,.035,.024)
  rod(p,robe,[s*.17,1.21,0],[s*.35,.76,.12],.081)
  rod(p,0x302433,[s*.109,.55,0],[s*.13,.04,0],.078)
 }
 cyl(p,robe,0,.88,0,.19,.84,.348,9)
 cyl(p,gold,0,.51,0,.353,.055,.36,9)
 cyl(p,metal,0,1.27,0,.217,.105,.26,8)
 bake(p);if(child)p.scale.setScalar(.83)
 return p
}
