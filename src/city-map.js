// Walkable space is the union of the streets, doorways and rooms, minus solid furniture.
// Coordinates describe the player's centre and include clearance on each side of a door.
export const destinations={
 market:['黑日集市',0,14.25,0,.099],bridge:['王桥',0,-5.6,0,.185],
 palace:['王宫 · 星穹殿',0,-25.32,0,.156],
 west:['居民区 · 泉庭',-12.83,13.71,.802,.022],
 house:['居民区 · 灯匠家',-18.5,-3.44,0,.03],
 library:['居民区 · 书屋',-27.76,9.1,Math.PI/2,.03],
 east:['机造区 · 矿车场',14.27,13.41,-.683,.04],
 forge:['工坊 · 熔铸厅',18.5,-2.456,0,.107]
}
export const district=(x,z)=>z < -20.92&&Math.abs(x)<8?'palace':x < -25.94?'library':
 Math.abs(x)>10?(x<0?(z<-.96?'house':'west'):(z<-.96?'forge':'east')):
 z< -5.21?'bridge':'market'
export function height(x,z){
 if(Math.abs(x)<8&&z<-18.66)return 1.72+1.26*Math.min(1,(-z-18.66)/2.11)
 if(Math.abs(x)>3.08)return 1.72
 const u=Math.min(1,Math.max(0,(z-11.1)/3.15))
 return 1.72+.76*u*u*(3-2*u)*Math.max(0,1-Math.max(0,Math.abs(x)-1.08)*.5)
}
const lots=[
 [-2.72,2.72,-4.98,16.94],[-2.26,2.26,-18.93,-4.7],[-1.54,1.54,-24,-18.6],
 [-5.53,5.53,-38.15,-24.22],[-2.86,2.86,-26.46,-21.76],
 [-11.7,11.7,3.59,5.89],[-11.7,11.7,14.56,16.78],
 [-27.92,-24.91,7.29,9.62],[-34.87,-26.5,5.05,13.04]
]
const solids=[
 [-32.94,-26.38,4.78,5.92],[-34.9,-26.38,12.29,13.46],[-15.83,-14.54,-7.4,-6.07],
 [-1.73,1.73,-38.5,-35.13],[-34.97,-33.13,7.47,10.71],
 [-23.96,-19.84,-11.89,-8.56],[-17.72,-15.27,-7.87,-5.61],[-24.9,-23.12,-7.44,-3.41],
 [-19.94,-17.12,-12,-10.64],[15.82,21.18,-12.7,-9.52],[12,14.96,-9,-6.3],
 [22.12,25,-7.66,-4.21],[17.56,19.44,-7.44,-5.41]
]
for(const side of [-1,1]){
 const mirror=([x,u,z,v])=>side>0?[x,u,z,v]:[-u,-x,z,v]
 lots.push(...[[11.07,25.34,-.37,16.98],[17.19,19.81,-2,-.18],[12.7,24.28,-12.1,-1.56]].map(mirror))
 for(const z of [-26.2,-30.38,-34.56])solids.push(mirror([3.33,4.67,z-.71,z+.71]))
 solids.push(mirror([16.55,20.45,7.18,11.08]))
}
const contains=(x,z)=>a=>x>=a[0]&&x<=a[1]&&z>=a[2]&&z<=a[3]
export function walkable(x,z){
 return lots.some(contains(x,z))&&!solids.some(contains(x,z))
}
export function moveCity(p,x,z){
 const n=Math.ceil(Math.hypot(x-p.x,z-p.z)/.155)
 const dx=(x-p.x)/n,dz=(z-p.z)/n
 for(let j=0;j<n;j++){
  if(walkable(p.x+dx,p.z))p.x+=dx
  if(walkable(p.x,p.z+dz))p.z+=dz
 }
 p.y=height(p.x,p.z)
}
export function warp(p,id){
 const [,x,z,yaw,pitch]=destinations[id]
 Object.assign(p,{x,z,yaw,pitch,y:height(x,z)})
}
export function recallCity(p,d){
 if(d.trip||d.step>=3||!d.position)return
 const [x,z,yaw,pitch]=d.position
 if([x,z,yaw,pitch].every(Number.isFinite)&&walkable(x,z))Object.assign(p,{x,z,yaw,pitch,y:height(x,z)})
}
export function rememberCity(p,d){
 if(!d.trip&&d.step<3)d.position=[p.x,p.z,p.yaw,p.pitch]
}
