import * as T from 'three'
import {group,mesh,box,diamond,cyl,ring,rod,metal,gold,pi,sin,cos,lights} from './model.js'
export const surface={}
export function prepare(tex){
 if(surface.paving)return
 const {pavers,ivy,vault}=tex
 pavers.wrapS=pavers.wrapT=T.RepeatWrapping
 for(const tx of [pavers,vault,ivy]){tx.anisotropy=8;tx.needsUpdate=true}
 surface.paving=new T.MeshStandardMaterial({map:pavers,bumpMap:pavers,bumpScale:.092,color:0xd5cbbd,roughness:.78})
 surface.vault=new T.MeshStandardMaterial({map:vault,bumpMap:vault,bumpScale:.033,emissiveMap:vault,emissive:0xffc390,emissiveIntensity:.53,roughness:.72})
 surface.ivy=new T.MeshLambertMaterial({map:ivy,alphaTest:.44,side:T.DoubleSide})
 surface.autumn=surface.ivy.clone();surface.autumn.color.setRGB(1.62,.68,.28)
 for(const m of [surface.ivy,surface.vault,surface.autumn])m.userData.keepUV=true
}
export function windowBay(g,x,y,z,w,h,yaw=0){
 const a=group(g,x,y,z);a.rotation.y=yaw
 mesh(a,new T.PlaneGeometry(w,h),surface.vault)
 for(const s of [-1,1]){
  box(a,metal,s*w*.5,0,.015,.023,h,.036)
  box(a,metal,0,h*.5*s,.018,w+.072,.041,.084)
 }
 return a
}
// Curve the sprays around the stone, letting the unsupported ends curl outward.
export function trailing(g,x,y,z,w,h,yaw=0,autumn=false,bend=0){
 const geo=new T.PlaneGeometry(w,h,18,5),p=geo.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)/w,v=.5-p.getY(i)/h
  p.setXYZ(i,u*w,p.getY(i)-h*(.5+.056*cos(u*8)),h*(.092*v*v+.054*sin(u*20+z)*v)-u*u*bend)
 }
 geo.computeVertexNormals()
 mesh(g,geo,autumn?surface.autumn:surface.ivy,x,y,z).rotation.y=yaw
}
export function filigree(g,x,y,z,r,count=24){
 const face=group(g,x,y,z);face.scale.setScalar(r)
 ring(face,metal,0,0,0,.985,.016);ring(face,gold,0,0,.003,.826,.009)
 for(let i=0;i<count;i++){
  const a=group(face);a.rotation.z=i*2*pi/count
  diamond(a,i%3?metal:gold,0,.91,.008,.021,i%3?.042:.086,.02)
  if(i%3===0)for(let b of [-1,1])rod(a,metal,[0,.83,.01],[b*.17,.69,.01],.009,4)
 }
}
export function spire(g,x,y,z,h,r,m){
 const p=group(g,x,y,z)
 for(const [k,t,b,d] of [[0,.11,1,.89],[.11,.5,.89,.35],[.61,.39,.35,.01]]){
  cyl(p,m,0,h*(k+t/2),0,r*d,h*t,r*b,8)
  cyl(p,metal,0,h*k,0,r*b*1.07,.038,r*b*1.14,8)
  for(let i=0;i<8;i++){
   const a=i*pi/4
   rod(p,metal,[r*b*sin(a),h*k,r*b*cos(a)],[r*d*sin(a),h*(k+t),r*d*cos(a)],.012,4)
  }
 }
 diamond(p,gold,0,h,0,.037,.144,.037)
}
export function sunlight(v,k,sky){
 const {scene,walk,animate,cam}=v
 if(!walk){lights(scene,true);return}
 const sun=lights(scene),forest=k==='vine'||k==='spring'||k==='haven'
 sun.position.set(-7,13,-5);sun.color.setHex(forest?0xfff0ca:0xffd198)
 sun.intensity=forest?3.5:3.1
 scene.fog=new T.FogExp2(forest?0x96bbaf:0xbf9580,forest?.026:.022)
 scene.background=new T.Color(forest?0x466b62:0x715657)
 // Camera-centred sky. Reflect the panorama at its edges and blend the poles into haze.
 const mat=new T.ShaderMaterial({uniforms:{sky:{value:sky},danger:{value:0},ruin:{value:0}},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float danger,ruin;uniform sampler2D sky;varying vec3 dir;
 void main(){
  vec3 d=normalize(dir);
  float u=.5+atan(d.x,-d.z)*.63661977;
  float v=asin(clamp(d.y,-1.,1.))*.91;
  float a=abs(v),y=sign(v)*(a<.36?a:.36+.139*(1.-exp(-7.2*(a-.36))));
  vec3 c=texture2D(sky,vec2(1.-abs(mod(u,2.)-1.),.5+y)).rgb;
  c=mix(c,v>0.?vec3(.115,.146,.176):vec3(.032,.036,.052),smoothstep(.58,1.19,a));
  c=mix(c,c*vec3(.88,.18,.114)+vec3(.061,.007,.006),danger);float bank=ruin*(1.-smoothstep(.15,.66,abs(v)));
  vec3 smoke=mix(vec3(.19,.049,.017),vec3(.041,.021,.036),smoothstep(-.09,.45,v));
  c=mix(c,smoke,bank*.995);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
 const dome=mesh(scene,new T.SphereGeometry(105,64,36),mat)
 dome.renderOrder=-10
 animate(()=>dome.position.copy(cam.position))
}
