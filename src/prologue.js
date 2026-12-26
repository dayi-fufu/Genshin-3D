// The same memory can be walked or followed with one action at each stop.
const stops=[
 {title:'去集市听听叫卖声',verb:'走向苹果摊',pose:[-.87,1.68,10.82,.664,-.087]},
 {title:'为工坊接通炉心',verb:'点亮炉心',pose:[.27,1.77,6.28,-.614,.048]},
 {title:'自由探索，准备好后再敲晚钟',verb:'晚钟 · 结束探索',pose:[0,1.86,-2.08,0,.215]},
]
const start=[0,2.48,14.25,0,.099]
const keys=['x','y','z','yaw','pitch']
export const royal=k=>k==='kingdom'||k==='fall'
export const ease=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
export function streetHeight(z){return 1.72+.76*ease((z-11.1)/3.15)}
export function focusStreet(p,k,d){
 const pose=k==='fall'?start:d.step?stops[d.step-1].pose:start
 keys.forEach((k,i)=>p[k]=pose[i])
}
export function stroll(p,d){
 if(d.step>=3||d.trip)return
 const from=keys.map(k=>p[k]),to=stops[d.step].pose
 from[3]=to[3]+Math.atan2(Math.sin(from[3]-to[3]),Math.cos(from[3]-to[3]))
 d.trip={from,duration:Math.max(1,Math.hypot(p.x-to[0],p.z-to[2])*.33),elapsed:0}
}
export function arrive(p,d,dt){
 const trip=d.trip,to=stops[d.step].pose
 trip.elapsed+=dt
 const w=ease(trip.elapsed/trip.duration)
 keys.forEach((k,i)=>p[k]=trip.from[i]+(to[i]-trip.from[i])*w)
 if(w<1)return false
 delete d.trip
 d.step++;d.age=0
 return true
}
export function mission(k,d){
 if(k==='fall')return ['坎瑞亚　·　最后一夜',d.age<12?'目送王城沉入深渊':'再看一眼故乡']
 if(d.step===3)return ['坎瑞亚　·　警钟','天光越过了王宫']
 return ['坎瑞亚　·　万灯初上',stops[d.step].title]
}
export const prompt=d=>stops[d.step]?.verb
export function sceneLine(k,d){
 const a=d.age
 if(k==='fall')return a<2?'':a<5.2?'王宫门的星徽，先从天上掉了下来。':a<8.6?'桥断了。再也听不到炉心的轰鸣。':a<12?'街上只剩下一颗滚动的苹果。':''
 if(d.trip)return ''
 if(d.step===1&&a<5.6)return '「苹果，刚摘的苹果！」　她把最大的一颗留在摊边。'
 if(d.step===2&&a<6.4)return '工匠　「看，沿着这条街，一直亮到王宫。」'
 if(d.step===3)return a<2.2?'钟匠敲响了晚钟。':a<5.7?'第二声，是警钟。':'守卫　「关门！快去黑日塔！」'
 return ''
}
