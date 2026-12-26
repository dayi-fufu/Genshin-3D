import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const tau=2*Math.PI, sin=Math.sin,cos=Math.cos,pi=Math.PI
export const materials=new Map()
export const mat=(c,flat=false)=>{
 if(c?.isMaterial)return c
 const k=c+'-'+flat
 if(!materials.has(k))materials.set(k,flat?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:24,specular:0x29263a}))
 return materials.get(k)
}
const standard=c=>new T.MeshStandardMaterial({color:c})
export const metal=standard(0xe3a64a),gold=standard(0xffdeb7),stone=standard(0xe1e5eb),white=standard(0xffffff),blue=standard(0x3e5268),dark=standard(0x22324a)
export function add(g,o,x=0,y=0,z=0){g.add(o);o.position.set(x,y,z);return o}
export const group=(g,...p)=>add(g,new T.Group(),...p)
export const mesh=(g,geo,m,...p)=>add(g,new T.Mesh(geo,mat(m)),...p)
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,10),gem=new T.OctahedronGeometry(1)
function scaled(o,w,h,d){o.scale.set(w,h,d);return o}
export const box=(g,m,x,y,z,w,h,d)=>scaled(mesh(g,cube,m,x,y,z),w,h,d)
export const sphere=(g,m,x,y,z,w,h=w,d=w)=>scaled(mesh(g,ball,m,x,y,z),w,h,d)
export const diamond=(g,m,x,y,z,w,h=w,d=w)=>scaled(mesh(g,gem,m,x,y,z),w,h,d)
export const cyl=(g,m,x,y,z,r,h,bt=r,n=32)=>mesh(g,new T.CylinderGeometry(r,bt,h,n),m,x,y,z)
export const disc=(g,m,x,y,z,r,d,n=48)=>{let o=cyl(g,m,x,y,z,r,d,r,n);o.rotation.x=pi/2;return o}
export const ring=(g,m,x,y,z,r,d,n=64,a=tau)=>mesh(g,new T.TorusGeometry(r,d,7,n,a),m,x,y,z)
export function rod(g,m,a,b,r,n=7){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p)
 const o=cyl(g,m,...p.lerp(q,.5).toArray(),r,v.length(),r,n)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o
}
export function line(g,m,pts,r){
 return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),pts.length*5,r,6),m)
}
export function star(g,m,x,y,z,r,w=.28,n=4,depth=.05){
 const s=new T.Shape()
 for(let i=0;i<n*2;i++){
  const a=pi*i/n,R=r*(i%2?w:1)
  s[i?'lineTo':'moveTo'](sin(a)*R,cos(a)*R)
 }
 s.closePath()
 return mesh(g,new T.ExtrudeGeometry(s,{depth,bevelThickness:r*.035,bevelSize:r*.025,bevelSegments:1}),m,x,y,z)
}
export function canvasMap(w,h,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 draw(canvas.getContext('2d'),w,h)
 const tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx
}
const lightmap=canvasMap(128,128,ctx=>{
 let gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [p,a] of [[0,1],[.1,.8],[.28,.43],[.6,.12],[1,0]])gradient.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
})
export function glow(g,color,x,y,z,size,a=.7){
 const m=new T.SpriteMaterial({map:lightmap,color,depthWrite:false,transparent:true,opacity:a,blending:T.AdditiveBlending})
 const o=add(g,new T.Sprite(m),x,y,z);o.scale.set(size,size,1);return o
}
export function shadow(g,x,y,z,size){
 const m=new T.MeshBasicMaterial({map:lightmap,color:0x212c60,transparent:true,depthWrite:false,opacity:.63})
 const o=mesh(g,new T.PlaneGeometry(size,size),m,x,y,z);o.rotation.x=-pi/2;return o
}
// Batch stationary details in local coordinates. Each material becomes one draw call.
export function bake(g,cast=false){
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert(),batches=new Map()
 g.traverse(o=>{
  if(!o.isMesh)return
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  // Tile natural stone in model space instead of stretching a texture along the shaft.
  if(o.material.map&&!o.material.userData.keepUV){
    const {normal:n,position:p,uv}=geo.attributes
    for(let i=0;i<p.count;i++){
     const x=p.getX(i),y=p.getY(i),z=p.getZ(i),wide=Math.abs(n.getY(i))>.72
     uv.setXY(i,(wide?x:x*.87+z*.62)*.42,(wide?z:y+.23*z)*.42)
    }
  }
  if(!batches.has(o.material))batches.set(o.material,[])
  batches.get(o.material).push(geo)
 })
 g.clear()
 for(const [m,a] of batches){
  let o=mesh(g,mergeGeometries(a),m)
  o.receiveShadow=true;o.castShadow=cast&&!m.transparent
 }
 return g
}
export function lights(scene,night=false){
 scene.environment=environment;scene.environmentIntensity=.33
 scene.add(new T.HemisphereLight(night?0xffefff:0xcedff7,night?0xbecbff:0x8d807e,night?1.23:.89))
 const sun=add(scene,new T.DirectionalLight(0xffe5c0,night?2.42:3.26),13,11,night?8:-7)
 if(!night){
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-18,right:18,top:18,bottom:-18,near:.1,far:55})
  sun.shadow.bias=-.00035;sun.shadow.normalBias=.018;sun.shadow.radius=3
 }
 add(scene,new T.DirectionalLight(0xdbeaff,night?1.27:.63),4,4,9)
 return sun
}
export function motes(g,n,w,h,d,color){
 const pts=new Float32Array(n*3),p=new T.BufferGeometry()
 const seeds=Array.from({length:n},()=>[Math.random()*2-1,Math.random(),Math.random()*2-1])
 const a=new T.BufferAttribute(pts,3);p.setAttribute('position',a)
 const o=add(g,new T.Points(p,new T.PointsMaterial({size:.115,color,map:lightmap,blending:T.AdditiveBlending,transparent:true,depthWrite:false})));o.frustumCulled=false
 return t=>{seeds.forEach(([x,y,z],i)=>a.setXYZ(i,x*w+.18*sin(t*.7+i),((y+t*.035)%1)*h,z*d+.18*cos(i+t)));a.needsUpdate=true}
}
export function flower(g,x,y,z,c,open=true){
 const bud=group(g,x,y,z)
 for(let i=0;i<8;i++){
  const s=group(bud);s.rotation.z=i*pi/4
  const p=group(s,0,0,0);p.rotation.x=open?.22:1.16
  const petal=blade(p,enamel(c,.16),0,0,0,.189,.607,.13)
  petal.rotation.y=.27
  diamond(p,gold,0,.243,.025,.008,.187,.008)
 }
 if(open){sphere(bud,metal,0,0,.11,.19,.19,.11);sphere(bud,gold,0,0,.19,.115)}
 else diamond(bud,0x7ba690,0,0,.41,.14,.14,.28)
 return bud
}
export function crescent(g,size){
 const s=new T.Shape()
 s.absarc(0,0,1,pi*.32,pi*1.68,false)
 const dx=.44,angle=Math.atan2(sin(pi*.32),cos(pi*.32)-dx)
 s.absarc(dx,0,Math.hypot(sin(pi*.32),cos(pi*.32)-dx),-angle,angle,true)
 const o=mesh(g,new T.ExtrudeGeometry(s,{depth:.13,bevelThickness:.04,bevelSize:.045,bevelSegments:2,curveSegments:28}),enamel(0x8972b3,.66,.28))
 o.scale.setScalar(size);o.rotation.z=.55;return o
}

let environment
export function configureMaterials(renderer,sky,limestone,brass){
 const env=sky.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const pm=new T.PMREMGenerator(renderer)
 environment=pm.fromEquirectangular(env).texture;pm.dispose();env.dispose()
 for(const tx of [limestone,brass]){
  tx.wrapT=tx.wrapS=T.RepeatWrapping;tx.anisotropy=6;tx.needsUpdate=true
 }
 for(const m of [stone,white,blue,dark,metal,gold]){
  const isMetal=m===metal||m===gold
  m.map=isMetal?brass:limestone;m.bumpMap=m.map
  m.roughness=isMetal?.31:.76
  m.metalness=isMetal?.57:.04
  m.bumpScale=isMetal?.026:.055
  m.envMapIntensity=isMetal?2.14:.26
  if(isMetal){m.color.set(0xfff1e5).multiplyScalar(m===metal?1.95:3.2);m.emissive.setHex(m===metal?0x221506:0x573213);m.emissiveMap=brass}
  m.needsUpdate=true
 }
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=.98
}
export function enamel(color,metalness=.32,roughness=.47) {
 const k='enamel-'+color+'-'+metalness+'-'+roughness
 if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color,metalness,roughness,map:stone.map,bumpMap:stone.map,bumpScale:.028,envMapIntensity:.8}))
 return materials.get(k)
}
// Curved, ridged leaves with a tapering tip. Shared by the carved blossom and the living garden.
let bladeGeo
export function blade(g,m,x,y,z,w,h,curve){
 if(!bladeGeo){
  const vertices=[],uv=[],triangles=[]
  for(let row=0;row<=12;row++){
   const t=row/12,width=Math.max(.009,Math.pow(sin(t*pi),.77)*(1.1-.47*t))
   for(let k=0;k<=6;k++){
    const u=k/3-1
    vertices.push(width*u,t,.63*t*t+width*(u*u*.36-.27)+Math.abs(u)*.08)
    uv.push(k/6,t)
    if(k&&row){const n=row*7+k;triangles.push(n-8,n-7,n,n-8,n,n-1)}
   }
  }
  bladeGeo=new T.BufferGeometry()
  bladeGeo.setIndex(triangles)
  bladeGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  bladeGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  bladeGeo.computeVertexNormals()
 }
 const surface=mat(m);surface.side=T.DoubleSide
 const o=mesh(g,bladeGeo,surface,x,y,z);o.scale.set(w,h,curve)
 return o
}
