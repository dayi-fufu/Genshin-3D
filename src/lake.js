import * as T from 'three'
import {mesh,group,rod,ring,diamond,cyl,blade,flower,metal,gold,stone,blue,enamel,pi,sin,cos,bake,glow} from './model.js'
import {trailing} from './detail.js'
import {shine} from './objects.js'

export function lake({root,tex,animate},last=false){
 const lights=Array.from({length:5},(_,i)=>new T.Vector3(last?0:(i-2)*2.41,last?0:1-Math.abs(i-2)*.85,0))
 const m=new T.ShaderMaterial({uniforms:{t:{value:0},sky:{value:tex.moon},lamp:{value:lights}},
 vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform float t;uniform sampler2D sky;uniform vec3 lamp[5];
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 float wave(vec2 p){
  vec2 i=floor(p),s=fract(p);s=s*s*(3.-2.*s);
  return mix(mix(hash(i),hash(i+vec2(1,0)),s.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),s.x),s.y);
 }
 void main(){
  vec2 v=vec2(p.x,-p.y);
  vec2 q=v*vec2(2.6,7.5);
  float h=wave(q*.48+t)+wave(q-t*.74)*.59+wave(q*2.1+t*1.4)*.42-1.;
  float rip=sin(v.y*23.+h*3.+sin(v.x*3.+t)+t);
  float inv=1./max(1.,13.74-v.y);
  vec2 uv=vec2(.5+v.x*inv*.83,.5+inv*1.92)+vec2(h*.042,.069*h+.017*rip);
  vec3 c=texture2D(sky,clamp(uv,.002,.998)).rgb*.54+vec3(.015,.018,.058)*(1.+h*.64);
  c+=vec3(.22,.28,.48)*pow(max(0.,rip),14.)*max(0.,h+.1)*.29;
  for(int i=0;i<5;i++){
   vec3 l=lamp[i];float z=v.y-l.y;
   float x=v.x-l.x*(13.74-v.y)/(13.74-l.y)+h*.41;
   float mask=exp(-abs(z-5.87)*.66-abs(x)*5.)*smoothstep(.0,1.,z);
   c+=l.z*mask*(.36+1.2*pow(.5+.5*rip,4.))*mix(vec3(.57,.29,.9),vec3(1.,.74,.29),smoothstep(.5,.98,h+.4));
   float r=length(v-l.xy-vec2(0.,1.1));
   c+=l.z*vec3(.41,.24,.54)*exp(-2.8*r)*pow(.5+.5*cos(r*31.-t*6.),5.);
  }
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`})
 mesh(root,new T.PlaneGeometry(66,33),m,0,last?-2.14:-1.38,0).rotation.x=-pi/2
 const shore=group(root,0,last?-2.14:-1.38,0)
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const x=s*(7.9+k*1.27),z=-2.72-k*2.4,h=1.69+(k===1?2.12:.52)+.35*sin(k*2+s)
   const p=group(shore,x,0,z);p.rotation.z=.084*s
   cyl(p,blue,0,h*.5,0,.31,h,.44,12)
   for(const y of [.07,.26,h-.19,h])cyl(p,metal,0,y,0,.522,.12,.561,12)
   for(let j=0;j<8;j++)rod(p,stone,[.398*cos(j*pi/4),.29,.398*sin(j*pi/4)],[.305*cos(j*pi/4),h-.231,.305*sin(j*pi/4)],.027,5)
   trailing(p,0,h+.113,.427,1.17,1.43,0,false,.87)
   diamond(p,shine,0,h+.266,0,.059,.216,.059)
   glow(root,0xffbd67,x-.084*s*h,h-.99,z,1.74,.31)
  }
  for(let j=0;j<32;j++){
   const z=5.2+.74*sin(j*3.1)+1.35*cos(j*23),x=s*((13.74-z)*(.382+.181*Math.abs(cos(j*12))))
   const lilypad=cyl(shore,enamel(0x244445,.16),x,.009,z,.093+.124*Math.abs(sin(j)),.016,undefined,14)
   lilypad.scale.x=1.32
   if(j%5===0){
    const a=flower(shore,x,.058,z,j%2?0xc5adff:0xffecbc)
    a.rotation.x=-1.01;a.scale.setScalar(.177+.046*sin(j*2))
   }
   if(j%3===0)for(let b=0;b<4;b++)blade(shore,0x304e58,x+.366*s,-.081,z,.034,.47+.344*sin(b*24+j),.124).rotation.z=cos(j+b)*.52
  }
 }
 for(let i=0;i<39;i++){
  const r=.24+.81*Math.abs(sin(i*7.6))
  const rock=mesh(shore,new T.IcosahedronGeometry(1,0),enamel(0x37334c,.09),i-19,-.162,-15+1.225*cos(i))
  rock.scale.set(1.37,r*.44,.929)
  if(i%4===0)glow(root,0xc3a6f5,i-19,last?-2.02:-1.31,-12,4,.26)
 }
 bake(shore)
 animate((t,d)=>{
  m.uniforms.t.value=t*.64
  for(let i=0;i<5;i++)lights[i].z=last?(i===2?Math.max(0,1-d.hold):0):d.sent?.includes(i)?0:d.picked.includes(i)?.34:1
 })
}
