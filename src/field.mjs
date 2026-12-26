// All locations use the same world coordinates, including the overhead map and saved poses.
import {gifts,stations,valid,spells} from './chain.mjs'
const pi=Math.PI
export const districts=['暮钟街','悬星城','千根庭','无名陵']
export const powers=['时 · 回溯','空 · 折叠','生 · 催长','死 · 送别']
export const locations=[
 [-17,18,pi/2],[-32,8,pi/2],[-26,-18,0],
 [-4,-7,pi/2],[5,-8,-pi/2],[1,-32,0],
 [22,4,0],[33,12,-pi/2],[32,-23,0],
 [22,25,-pi/2],[19,29,pi],[4,43,pi]
]
export const sites=locations.map(([x,z,yaw],i)=>({id:'site'+i,x,z,yaw,label:stations[i][0],i}))
export const records=[
 ['钟匠的工单','南廊的长桌','钟楼西南的旧摆锤下','铜摆砣','桥塌在正午。破晓的石拱还在，敲钟后，只有正午以前的桥能承住行人。'],
 ['测星手稿','织机西侧的书案','北庭东角的蓝色星仪旁','星轴','天桥竖起时，桥面是墙。先以短轴翻平，再绕长轴转向北面的双塔。'],
 ['园丁的手札','古林西口的石桌','花园东北的树根间','休眠的根须','先浇醒根，再给叶片日光，最后让两岸的根须交缠。若先见光，嫩芽就会干死。'],
 ['守陵人的家书','南阶旁的石案','东南墓园的断碑前','渡亡钱','灯里寄着三个人。先送最迟离世的骑士，再送递苹果的孩子，最后是第一个敲钟的人。灯尽，水退。']
]
function places(kind,poses,label){
 return poses.map(([x,z,yaw=0],i)=>({id:kind+i,kind,x,z,yaw,i,label:label(i)}))
}
export const notes=places('note',[[-6,24],[-9,2],[17,13],[10,24]],i=>records[i][0])
export const keys=places('key',[[-33,21],[10,-2],[38,1],[29,34,pi]],i=>records[i][3])
export const faults=places('fault',[[-25,4],[0,-10],[32,-1],[7,23,pi]],i=>['断裂的石桥','倒悬的天梯','枯竭的根脉','沉没的墓道'][i])
export const memories=places('trace',[[-35,-26],[12,-37],[41,-27],[-6,46,pi]],()=> '故国的回声')
export const fieldObjects=[...notes,...keys,...faults,...memories]
export const casts=[['破晓','正午','黄昏'],['翻平','转向'],['日光','交缠','浇水'],['孩子','钟匠','骑士']]
export {spells}
export const outcomes=['钟声倒流。石拱已经复原，可以走上钟楼。','天梯落在了浮城的门前。','根须向高处生长，托起了通往树冠的小径。','最后一盏灯熄灭了。水下的墓道重见天日。']
export const placeHints=[
 '从王城石桌向西，穿过拱门，在钟盘前驻足。','沿西街向北，找到三段浮起的石阶。','过复原的石桥，到钟楼下听三口钟。',
 '在经纬庭北侧，向西寻找三扇光门。','在星仪东侧，穿过三层透镜的视线。','登上北方天梯，在浮城顶端连接远岛。',
 '往古林北面走，找到三只量水壶。','在东面林地的营地里寻找篝火。','沿藤桥上行，找到母树开出的四枝花。',
 '在墓园东侧的碑林辨认五盏灯。','到墓园南边的渡口送别亡者。','走下南方退水后的石阶，进入地宫。'
]
// [west, east, north, south, elevation, district]. No chapter boundary on the main streets.
export const land=[
 [-14,14,1,27,0,4],[-42,-14,0,24,0,0],[-14,15,-14,1,0,1],
 [14,43,1,19,0,2],[15,43,-5,1,0,2],[14,32,19,38,0,3],
 [-38,-15,-34,-12,4,0],[-12,16,-43,-26,6,1],[22,44,-34,-17,4,2],[-9,13,37,53,-4,3]
]
// Bridges start at ground level and end at a different height on each far bank.
export const crossings=[
 [-25,0,-12,4],[0,-14,-26,6],[32,-5,-17,4],[7,27,37,-4]
]
export const shortcuts=[[-15,-12,-29,4,6,0,1],[16,22,-29,6,4,1,2]]
export const opened=(d,i)=>d.field?.paths[i]===spells[i].length
export function prepareField(d){
 if(d.field)return
 const flags=records.map((_,i)=>d.stage>3*i||d.stage===3*i&&(d.won||d.age>0))
 const paths=spells.map((a,i)=>d.stage>=3*i+2?a.length:0)
 d.field={notes:flags.slice(),keys:flags.slice(),paths}
 // Keep existing puzzles playable after migrating from the ring.
 if(flags[Math.floor(d.stage/3)]&&sites[d.stage]){
  const {x,z,yaw}=sites[d.stage]
  d.field.pose={x,z,yaw,pitch:.04}
 }
}
export function goal(d){
 const i=Math.floor(d.stage/3)
 if(!d.field.notes[i])return notes[i]
 if(!d.field.keys[i])return keys[i]
 if(d.stage%3===2&&!opened(d,i))return faults[i]
 return sites[d.stage]
}
export function searching(d){
 const {kind}=goal(d)
 return kind==='key'||kind==='note'
}
export function directions(d){
 const g=goal(d),[name,where,place,key]=records[g.i%4]
 if(g.kind==='note')return '去'+where+'寻找「'+name+'」。'
 if(g.kind==='key')return '去'+place+'寻找「'+key+'」。'
 if(g.kind==='fault')return '带上'+gifts[d.stage-1]+'，在'+g.label+'前施展「'+powers[g.i]+'」。'
 return placeHints[d.stage]+(d.won?'拾取已显现的道具。':'')
}
export function invoke(d,gate,option){
 if(!valid(d)||goal(d)!==faults[gate]||!casts[gate]?.[option])return
 const path=d.field.paths,expected=spells[gate][path[gate]]
 if(expected!==option){
  if(gate===2)path[gate]=0
  return {error:['石桥在正午坍塌。还要再往前回溯。','让桥面朝天，再转向北方。','枝叶枯萎了。再从根部开始。','灯火没有熄灭。先送更晚离世的人。'][gate]}
 }
 path[gate]++
 return {message:opened(d,gate)?outcomes[gate]:[null,'桥面已翻平，还差方向。',['','根须苏醒了。','叶片舒展，根须正在寻找彼岸。'][path[gate]],'水位下降了。还有 '+(3-path[gate])+' 盏灯。'][gate]}
}
export function ground(d,x,z){
 for(const [l,r,t,b,y] of land)if(x>=l&&x<=r&&z>=t&&z<=b)return y
 for(const [i,[cx,a,b,h]] of crossings.entries()){
  const u=(z-a)/(b-a)
  if(opened(d,i)&&Math.abs(x-cx)<=2.36&&u>=0&&u<=1)return h*u
 }
 for(const [a,b,cz,h,k,i,j] of shortcuts){
  if(x>=a&&x<=b&&Math.abs(z-cz)<=1.75&&opened(d,i)&&opened(d,j))return h+(k-h)*(x-a)/(b-a)
 }
 return null
}
export const trunks=[[-11,20,1.12],[15.8,7,1.14],[38,-2.5,1.62],[26,15,1.27],[29,3,1.22],[24,-25,1.8],[38,-30,1.63],[-34,-16,1.18]]
export const pillars=[[-12,13],[-12,6],[12,13],[12,6],[-29,4],[-21,4],[-3.9,-11],[3.9,-11],[3,25],[11,25],[28,-2],[36,-2]]
const solids=[...trunks,...pillars.map(([x,z])=>[x,z,.84]),[0,1.8,3.2],[-33,17.7,1.4],[10,-4,1.12],[28,36.5,.9],[16,16,2.2],[16,34,2.2]]
for(const s of sites){
 for(const x of [-3,-1,1,3])solids.push([s.x-7*Math.sin(s.yaw)+x*Math.cos(s.yaw),s.z-7*Math.cos(s.yaw)-x*Math.sin(s.yaw),1.8])
}
for(const a of [...notes,...keys,...memories])solids.push([a.x,a.z-2*Math.cos(a.yaw),.9])
export function walkable(d,x,z){
 const h=ground(d,x,z)
 return h!==null&&solids.every(([u,v,r])=>(x-u)**2+(z-v)**2>r*r)
}
export function stepPlayer(p,d,x,z){
 const dx=x-p.x,dz=z-p.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.19))
 for(let j=0;j<n;j++){
  const pass=(x,z)=>walkable(d,x,z)&&Math.abs(ground(d,x,z)-ground(d,p.x,p.z))<.22
  if(pass(p.x+dx/n,p.z))p.x+=dx/n
  if(pass(p.x,p.z+dz/n))p.z+=dz/n
 }
 p.y=ground(d,p.x,p.z)+1.98
}
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// A small navigation grid also drives the accessible walking aid. Never cross an unopened path.
export function pathTo(d,start,target){
 if(!walkable(d,target.x,target.z))return []
 // Keep walking routes clear of railings, including where two ledges meet.
 // A player who starts at the edge can still walk back onto the path.
 const clearance=(x,z)=>ground(d,x-.63,z)!==null&&ground(d,x+.63,z)!==null&&ground(d,x,z-.63)!==null&&ground(d,x,z+.63)!==null
 const pass=(a,b)=>{
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(len/.21))
  for(const [x,z,r] of solids){
   const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(len*len||1)))
   if((a.x+dx*t-x)**2+(a.z+dz*t-z)**2<=r*r)return false
  }
  for(let i=1;i<n;i++){
   const x=a.x+dx*i/n,z=a.z+dz*i/n
   if(ground(d,x,z)===null)return false
   if(!clearance(x,z)&&Math.hypot(x-start.x,z-start.z)>.92&&Math.hypot(x-target.x,z-target.z)>.92)return false
  }
  return true
 }
 if(pass(start,target))return [target]
 const id=(x,z)=>(z+50)*100+x+50,queue=[],seen=new Map()
 function add(x,z,parent){
  const k=id(x,z)
  if(seen.has(k)||!clearance(x,z)||!walkable(d,x,z)||!pass(parent,{x,z}))return
  const o={x,z,parent}
  queue.push(o);seen.set(k,o)
 }
 for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)add(Math.round(start.x)+j,Math.round(start.z)+k,start)
 for(let i=0;i<queue.length;i++){
  const u=queue[i],{x,z}=u
  if(distance(u,target)<1.6&&pass(u,target)){
   const route=[target]
   for(let a=u;a!==start;a=a.parent)if(!pass(a.parent,route[0]))route.unshift({x:a.x,z:a.z})
   return route
  }
  add(x+1,z,u);add(x-1,z,u);add(x,z+1,u);add(x,z-1,u)
 }
 return []
}
