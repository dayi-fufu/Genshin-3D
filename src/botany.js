import * as T from 'three'
import {mesh,group,mat,box,ring,star,rod,cyl,line,diamond,glow,flower,disc,blade,bake,stone,blue,gold,metal,enamel,pi,sin,cos,motes} from './model.js'
import {surface,trailing,filigree,windowBay} from './detail.js'
import {shine} from './objects.js'

function seed(n){return ()=>((n=n*16807%2147483647)/2147483647)}
function branch(g,m,pts,r,tip=.012){
 const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 const n=pts.length*4,geo=new T.TubeGeometry(curve,n,1,8),p=geo.attributes.position
 for(let i=0;i<=n;i++){
  const center=curve.getPointAt(i/n),d=tip+(r-tip)*(1-i/n)**1.21
  for(let k=0;k<=8;k++){
   let j=i*9+k
   const v=new T.Vector3().fromBufferAttribute(p,j).sub(center).multiplyScalar(d*(1+.105*cos(k*2.36+i*.27))).add(center)
   p.setXYZ(j,v.x,v.y,v.z)
  }
 }
 geo.computeVertexNormals()
 return mesh(g,geo,m)
}
// A single draw call per grove, including the small, curled leaves on branch tips.
function foliage(g,n,rnd){
 const geo=new T.PlaneGeometry(1,1,2,4),a=geo.attributes.position
 for(let i=0;i<a.count;i++){
  let x=a.getX(i),y=a.getY(i)
  a.setXYZ(i,x*(1-3.96*y*y),y,.26*y*y+.18*Math.abs(x))
 }
 geo.computeVertexNormals()
 const leaves=new T.InstancedMesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide}),n)
 const o=new T.Object3D()
 g.add(leaves);leaves.count=0;leaves.receiveShadow=true
 return (x,y,z,r,k)=>{
  for(let j=0;j<k;j++){
   const a=rnd()*2*pi,b=rnd()**.48*r,l=(.166+rnd()*.203)*r
   o.position.set(x+b*cos(a),y+(.31-b*b/(r*r)*.38+rnd()*.38)*r,z+b*sin(a))
   o.rotation.set(.27+1.81*rnd(),pi*.5-a,rnd()*.9-.45,'YXZ')
   o.scale.set(l*.47,l,l);o.updateMatrix()
   leaves.setMatrixAt(leaves.count,o.matrix)
   leaves.setColorAt(leaves.count++,new T.Color([0x234a31,0x508837,0x768c37,0x8baf4f,0x315837,0xbac859,0x597c46][j%7]))
  }
 }
}
export function tree(root,x,y,z,size){
 const rng=seed(342),tree=group(root,x,y,z),wood=group(tree),bark=enamel(0x6b5139,.02,.93)
 tree.scale.setScalar(size)
 const plant=foliage(tree,9000,rng)
 branch(wood,bark,[[0,-.43,0],[-.22,1.48,0],[.19,3.02,.12],[-.34,4.37,0],[.54,5.94,.42]],.91,.11)
 for(let i=0;i<13;i++){
  const b=group(wood),a=i*2.39;b.rotation.y=a
  const h=2.34+rng()*1.44,r=2.46+rng()*2.38
  branch(b,bark,[[.13,-.31,0],[.44,1.17,.16],[.58,h-.94,0],[1.52,h+.12,.38],[r*.81,h+.47,-.11],[r,h+1.57,0]],.41)
  branch(b,bark,[[1.43,h,.38],[r*.58,h+1.22,.12],[r*.81,h+2.26,.67]],.142)
  branch(b,bark,[[.41,1.4,0],[.92,.29,-.13],[1.94,.09,.17],[3.06,-.51,.07],[3.24,-1.47-rng()*1.88,.37]],.34)
  for(let j=0;j<4;j++){
   const u=a+rng()*.39-.19,l=j===0?r*.59:r+rng()*.81-.43
   plant(l*cos(u),h+.69+rng()*1.53+(j===0?.74:0),-l*sin(u),1.15+rng()*.96,155)
  }
  trailing(b,r-.34,h+1.39,0,2.9,1.46+rng()*2.38,pi/2,false,.9)
  if(i%3===0){
   const l=h-.34+rng()*.46
   rod(b,metal,[r*.84,h+.86,0],[r*.84,l,0],.013)
   diamond(b,shine,r*.84,l,0,.074,.22,.074)
   glow(tree,0xffb948,r*.84*cos(a),l,-r*.84*sin(a),1.63,.54)
  }
 }
 for(let i=0;i<5;i++)plant(.38*cos(i*4),6.13+sin(i*4)*.58,sin(i*4),1.76,160)
 bake(wood,true)
 return tree
}
export function terrace(g,x,y,z,r){
 const b=group(g,x,y,z),rng=seed(19)
 cyl(b,surface.paving,0,-.313,0,r,.623,r*.94,64)
 for(let i=0;i<26;i++){
  const p=group(b);p.rotation.y=i*2*pi/26
  const w=.35+rng()*.4
  const a=mesh(p,new T.IcosahedronGeometry(1,1),enamel([0x514e41,0x465044,0x536145][i%3],.05),r*.87,-1.68,0)
  a.scale.set(w,1.34+rng()*.326,w);a.rotation.z=.17+rng()*.22
  if(i%2===0)trailing(p,r-.07,.033,0,r*.67,1.16+2*rng(),pi/2,false,.56)
 }
}
export function woods(v){
 const {root,animate,pin}=v,g=group(root),path=group(root),rnd=seed(345)
 const bark=enamel(0x634831,.09),moss=enamel(0x486130,.02)
 terrace(g,0,0,6.6,4.48);terrace(g,0,2.72,-5.66,3.16)
 for(let i=0;i<3;i++)ring(g,i===1?metal:gold,0,.014,6.6,3.84+i*.14,.027).rotation.x=pi/2
 tree(root,0,2.72,-5.81,1.14)
 for(let i=0;i<12;i++){
  const a=i*2.39
  const rootlet=group(g,0,2.72,-5.81);rootlet.rotation.y=a
  branch(rootlet,bark,[[.21,2.48,.14],[.52,1.16,.31],[.88,.27,.13],[1.92,.04,.59]],.181)
  for(let k=0;k<3;k++)blade(rootlet,moss,1.2,.061,.4*k,.095,.61+rnd()*.7,.149).rotation.z=-.62*k
 }
 const bank=foliage(root,4500,rnd)
 for(let i=0;i<38;i++){
  const a=i*2.39,r=i%2?2.8:3.84,x=r*sin(a),z=(i%2?-5.66:6.6)+r*cos(a)
  if(Math.abs(x)>1.28)bank(x,i%2?2.71:0,z,.64+rnd()*.54,110)
 }
 for(let side of [-1,1]){
  for(let i=0;i<3;i++){
   trailing(g,(1.97+i*.69)*side,.31,3.86+i*.76,1.66,.74,side*-.61,false,.39)
   const f=flower(g,side*(1.5+rnd()*.74),.411,3.86+i*.78,0xfff6d3)
   f.scale.setScalar(.12+rnd()*.08);f.rotation.x=-.64
  }
  const l=group(g,side*3.19,0,4.69)
  cyl(l,stone,0,1.031,0,.22,2.16,.26,12)
  windowBay(l,0,1.02,.264,.371,1.38)
  for(const b of [-1,1])cyl(l,metal,b*.211,1.03,.23,.024,1.55,.03,8)
  for(const y of [.22,1.76,2.12])cyl(l,metal,0,y,0,.311,.079,.324,16)
  diamond(l,shine,0,2.36,0,.091,.26,.091)
  glow(root,0xffcd73,side*3.19,2.36,4.69,1.51,.46)
  for(let j=0;j<3;j++){
   const pts=[]
   for(let k=0;k<=22;k++){
    let t=k/22,a=t*pi*5+j*2.094
    pts.push([side*(.95+.121*cos(a)+.063*sin(t*9)),t*2.72+.087*sin(a),3.35-t*6.3])
   }
   line(path,j?moss:bark,pts,.11)
  }
  const rails=[]
  for(let j=0;j<=18;j++){
   const t=j/18,x=side*(1.012+.086*sin(t*9)),y=t*2.72,z=3.35-t*6.3
   rails.push([x,y+.32+.217*cos(6*pi*t),z])
   if(j%3===0){
    trailing(path,x+side*.09,y+.16,z,.98,.92,side*pi/2,false,.22)
   }
   if(j%3===0)branch(path,moss,[[x,y-.08,z],[x+side*.1,y+.27,z-.23],[x,y+.54,z-.52]],.097)
   blade(path,0x719443,x,y+.12,z,.13,.26+.24*rnd(),.128).rotation.z=-side*(.62+rnd())
   if(j%2===0){
    const f=flower(path,x,y+.212,z, j%4?0xffedbd:0xe3f5ff);f.scale.setScalar(.185+rnd()*.13);f.rotation.x=-.72
   }
  }
  line(path,moss,rails,.042)
  line(path,mat(0xc9ffac,true),rails.map(([x,y,z])=>[x,y+.036,z]),.012)
 }
 for(let j=0;j<24;j++){
  const k=j/23,y=k*2.72,z=3.35-k*6.3
  const a=group(path,sin(k*9)*.074,y,z);a.rotation.y=.046*sin(j*21)
  cyl(a,j%3?surface.paving:moss,0,-.011,0,1,.186,.95,10).scale.set(1.04,1,.23)
  for(let i=0;i<3;i++)box(a,moss,(rnd()-.5)*1.9,.087,0,.029+rnd()*.183,.012,.21)
 }
 bake(g,true);bake(path,true)
 const wheel=group(root,2.1,1.38,4.12),stand=group(root,2.1,0,4.12)
 cyl(stand,stone,0,.41,-.16,.18,.97,.328,12)
 for(let y of [.09,.22,.51])cyl(stand,metal,0,y,-.16,.306,.045,.34,12)
 disc(stand,blue,0,1.38,-.158,.83,.134)
 filigree(stand,0,1.38,-.062,.76,24)
 ring(wheel,gold,0,0,0,.78,.061)
 for(let j=0;j<8;j++){
  const a=group(wheel);a.rotation.z=j*pi/4
  diamond(a,metal,0,.37,-.034,.066,.37,.043)
  diamond(a,gold,0,.83,0,.041,.114,.047)
 }
 diamond(wheel,shine,0,.329,.071,.142,.456,.083)
 disc(wheel,gold,0,0,.079,.139,.074)
 bake(wheel);bake(stand,true)
 pin('turn',wheel,'水闸','thing',1)
 const rain=motes(group(root,0,1,-3),380,3.7,6,3.2,0xffe6ad)
 const light=glow(root,0xffdc6e,0,3.91,-5,6.14,.38)
 animate((t,d)=>{
  path.visible=!!d.grown;path.scale.x=Math.max(.001,Math.min(1,d.growth||0))
  wheel.rotation.z=d.angle*pi/2;rain(100-t%80)
  light.material.opacity=d.grown?.42+.09*sin(t):.085
 })
}
