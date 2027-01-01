import * as T from 'three'
import {facets} from './scale.mjs'

export const stone=new T.OctahedronGeometry(1,0)

// Work in the crystal's own coordinates. Its eight planes are exactly
// ±x ±y ±z = 1, so we can trace the ray inside without a second scene pass.
const vertexShader=`
 varying vec3 point,face,incident;
 void main(){
  point=position;
  face=normal;
  vec4 world=modelMatrix*vec4(position,1.);
  incident=(world.xyz-cameraPosition)*mat3(modelMatrix);
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
const fragmentShader=`
 uniform mat4 modelMatrix;
 uniform vec3 tint;
 uniform float ior;
 varying vec3 point,face,incident;

 // The table's warm lamps, cool skylight and a dark horizon.
 vec3 lightAt(vec3 ray){
  vec3 d=normalize(mat3(modelMatrix)*ray);
  float strip=abs(d.y+.32*d.x-.38);
  float lamp=max(0.,dot(d,normalize(vec3(-.68,.6,.42))));
  return vec3(.19,.27,.5)*(.2+smoothstep(-.15,.75,d.y))
    +vec3(.86,.57,.26)*(.35+.32*d.x)*(1.-smoothstep(-.8,-.1,d.y))
    +vec3(.84,.96,1.)*3.5*(1.-smoothstep(.014,.12,strip))
    +vec3(1.,.83,.53)*9.*pow(lamp,22.);
 }
 vec3 nextFace(vec3 p,vec3 ray,out float dist){
  dist=4.;
  vec3 n=vec3(0.);
  for(int i=0;i<8;i++){
   vec3 f=vec3(i&1,(i>>1)&1,(i>>2)&1)*2.-1.;
   float v=dot(ray,f);
   if(v<=.0001)continue;
   float t=(1.-dot(p,f))/v;
   if(t<dist){dist=t;n=f;}
  }
  return n*.57735027;
 }
 void main(){
  vec3 I=normalize(incident),N=normalize(face);
  float fresnel=.04+.96*pow(clamp(1.+dot(I,N),0.,1.),5.);
  vec3 ray=refract(I,N,1./ior),p=point,exitRay=ray;
  float path=0.;
  for(int i=0;i<3;i++){
   float t;
   vec3 back=nextFace(p,ray,t);
   path+=t;
   p+=t*ray;
   exitRay=refract(ray,-back,ior);
   if(dot(exitRay,exitRay)>.5)break;
   // Total internal reflection at a grazing exit.
   ray=reflect(ray,back);
   exitRay=ray;
  }
  vec3 filterColor=pow(tint,vec3(.55+.48*path));
  vec3 through=filterColor*(.11+lightAt(exitRay)*1.8)+tint*.08;
  // The exit facet is also visible through the front surface.
  vec3 rim=abs(p);
  float seam=1.-smoothstep(.0,.075,min(rim.x,min(rim.y,rim.z)));
  through+=mix(filterColor,vec3(1.),.27)*(.07+.42*seam);
  vec3 c=mix(through,lightAt(reflect(I,N)),fresnel);
  // Barycentric distance gives a fine polished glint on the twelve edges.
  vec3 b=abs(point);
  float edge=min(b.x,min(b.y,b.z));
  float shine=1.-smoothstep(.0,.025+fwidth(edge)*.55,edge);
  c+=mix(tint,vec3(1.),.72)*shine*(.31+1.1*b.y);
  c+=vec3(.82,.93,1.)*smoothstep(.73,.99,max(b.x,max(b.y,b.z)));
  gl_FragColor=vec4(c,clamp(.54+.16*path+fresnel+.34*shine,0.,1.));
  #include <colorspace_fragment>
 }`

export const colors=Object.fromEntries(Object.entries(facets).map(([tag,color])=>[tag,
 new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,depthWrite:false,
  uniforms:{tint:{value:new T.Color(color)},ior:{value:1.51}}})]))

// Two staggered rows per layer. An n-wide pyramid holds n² stones.
// Fit longer matches by scaling the whole layout equally along all axes.
export function seat(gem,i,count){
 const width=Math.max(3,Math.ceil(Math.sqrt(count))),r=.615/width
 let n=width,k=i
 while(k>=2*n-1){k-=2*n-1;n--}
 // Stack the taller row behind the shorter one so the close-up can
 // still see the first five stones as the sixth and seventh land.
 const front=k>=n,level=width-n
 if(front){k-=n;n--}
 const offset=k%2?-(k+1):k
 const x=(offset+1-n%2)*r
 gem.userData.onTray=level===0
 gem.position.set(x,.023+(level+1)*r,front?1.65*r:-.77*r)
 gem.rotation.set(.08*Math.cos(i),.16*Math.sin(i*2+.68),-x*.22)
 gem.scale.setScalar(r)
}
export function landingPose(gem){
 const {x,y,z}=gem.position,{x:rx,y:ry,z:rz}=gem.rotation
 return {x,y,z,rx,ry,rz,radius:gem.scale.x}
}
export function fall(gem,landing,k){
 const arc=Math.sin(Math.PI*k)
 gem.position.set(landing.x*k,landing.y+1.27*(1-k*k),landing.z*k+.36*(1-k))
 gem.scale.setScalar(landing.radius*(.65+.7*arc+.35*k))
 gem.rotation.set(landing.rx*k,landing.ry+Math.PI*(k-1),.34*arc+landing.rz*k)
}
