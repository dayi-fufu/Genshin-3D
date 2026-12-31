import * as T from 'three'
import {group,mesh,box,rod,sphere,cyl,diamond,metal,gold,blue,dark,shadow,bake,pi,cos,sin} from './model.js'
import {district} from './city-map.js'

// Sprite positions in the existing, compressed portrait sheet.
const edge=[0,425,841,1347,1774]
export const cast={
 girl:['卖苹果的孩子',4,'我把最大的那个放在边上了。灯匠奶奶忙着修灯，晚饭也没吃。你去泉庭的话，能带给她吗？'],
 vendor:['果商 · 罗莎',0,'沿着青石横街往西走，泉庭的喷泉旁就是灯匠家。她最爱吃酸苹果。'],
 mother:['灯匠 · 妮芙',0,'每年入冬，我都会给窗台留一盏不熄的灯。我的儿子守着王桥，换了哨就能看见它。'],
 scholar:['绘图员 · 希雅',2,'你瞧，地图到了城墙就没了。我留了半张空白，哪天走出去，就接着往下画。'],
 knight:['王桥巡卫 · 洛恩',3,'沿桥直走登上石阶，就是星穹殿。今晚换防后，我要赶回泉庭，答应了母亲一起吃饭。'],
 warden:['王宫侍卫 · 奥汀',3,'陛下出巡了。请到王座前看看星盘。每颗星都对应着城中的一户人家。'],
 miner:['运矿人 · 伊安',1,'东边的矿车今天刚刚到站。你要是去工坊，替我问问那个转不动的齿轮吧。'],
 smith:['铸造师 · 赫尔',1,'调速器缺一枚铜齿。矿车里有备用的，取来装进我身后那台蓝色的调速器就行。'],
 watch:['长街巡卫 · 里德',3,'东西两头的拱廊都通向横街。想逛逛的话，我可以给你指路。'],
 runner:['学徒 · 斐',1,'看见那块蓝色的晶石了吗？它每亮一次，师父就知道炉火够不够热。'],
 walker:['灯市客人 · 晏',2,'你绕着喷泉走一圈，就能看见书屋的拱门。绘图员还在那儿等她的船。'],
 reader:['抄写员 · 露',2,'我在书屋里找到了祖母年轻时的日记。她说这片地下的星空，也曾经下过雨。'],
 cart:['矿石车',-1,'蓝色晶矿的缝隙里，卡着一枚刻有工坊印记的铜齿。'],
 drive:['炉心调速器',-1,'齿轮轻轻磕着铜制的卡槽。这里似乎少了一枚铜齿。'],
 seal:['王座星盘',-1,'十二道星轨环抱着黑日。盘心的指针指向王桥，边缘留着一道手掌大小的凹纹。'],
 book:['未完的海图',-1,'墨迹只到城墙为止。绘图员留了半张空白，纸角写着「出城后，第一眼会看到什么？」']
}
export function conversation(id,d){
 const q=d.errands||{}
 let [name,role,text]=cast[id],action=null
 if(id==='girl'){
  if(!q.apple)action=['apple','接过苹果','苹果收进了行囊。去西边泉庭的灯匠家。']
  else text=q.delivered?'她喜欢吗？明天我还给她留一颗。':'不要跑太快，小心把苹果碰伤啦！'
 }
 if(id==='mother'){
  if(q.delivered)text='天黑了也用不着怕。你看，门前的灯一直亮着呢。'
  else if(q.apple)action=['delivered','把苹果递给她','「谢谢你。回去告诉那孩子，明天来我这儿学做灯。」']
 }
 if(id==='cart'){
  if(!q.cog)action=['cog','拾取铜齿','拿到了铜齿。去北边的熔铸厅修好调速器。']
  else text='一张交货单压在晶矿下，收货人是铸造师赫尔。'
 }
 if(id==='drive'){
  if(q.drive)text='大齿轮咬合得严丝合缝。每过一息，炉心就轻轻跳动一次。'
  else if(q.cog)action=['drive','装上铜齿','齿轮重新加速。工坊的熔炉亮了起来。']
  else text+='　去外面矿车上找找吧。'
 }
 if(id==='smith'&&q.drive)text='听见了吗？这声音，像极了这座城的心跳。'
 if(id==='book'){
  if(!q.map)action=['map','在空白处画一朵花','你在城外的第一寸土地上画下了一朵因提瓦特。']
  else text='那朵花的旁边，多了一行小字。「等我回来，告诉你它真正的颜色。」'
 }
 if(id==='scholar'&&q.map)text='你的花我看到了。我会从这朵花开始，画出城外第一条路。'
 if(id==='seal'){
  if(!q.seal)action=['seal','将手贴上星盘','星盘开始转动。整座王城的灯火，在掌心汇成一片星海。']
  else text='这座城市的星光，原来来自每一扇窗。'
 }
 if(id==='warden'){
  if(q.relief)text='多亏你送去了换防令。等那孩子下了岗，我替他再守一更。'
  else if(q.orders)text='洛恩就在王桥上巡逻。请你把换防令交给他，让他早些回家。'
  else{
   text='王桥的洛恩已经连守了两更。等你出宫，愿意顺路替我把换防令带给他吗？'
   action=['orders','收下换防令','请将换防令交给王桥上巡逻的洛恩。']
  }
 }
 if(id==='watch')action=['atlas','看看巡卫的地图']
 if(id==='knight'&&q.delivered)text='你刚从我家来？那盏灯亮着，我在桥上都看见了。'
 if(id==='knight'&&q.orders){
  if(q.relief)text='我已经交了班。母亲窗前那盏灯，我从桥上就看得见。'
  else action=['relief','递上换防令','「今晚我能赶上晚饭了。谢谢你，殿下。」']
 }
 if(id==='runner'&&q.drive)text='炉火一亮，整条街都暖和了。师父说这回多亏你帮忙。'
 return {name,role,text,action}
}
export function painted(v,g,role,h){
 const plane=new T.PlaneGeometry(h*(edge[role+1]-edge[role])/887,h)
 const uv=plane.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(edge[role]+uv.getX(i)*(edge[role+1]-edge[role]))/1774)
 mesh(g,plane,new T.MeshBasicMaterial({map:v.tex.citizens,side:T.DoubleSide,alphaTest:.38,transparent:true,toneMapped:false}),0,h/2,0)
}
export function figure(o,c,role){
 const guard=role===3,m=guard?blue:role===1?c.wood:c.teal,body=group(o,0,1,0)
 // Hood, cheek guards and visor are separate forms so they remain legible from behind.
 cyl(body,m,0,.112,0,.226,.439,.159,12)
 cyl(body,m,0,-.226,0,.17,.331,.242,12)
 cyl(body,metal,0,-.095,0,.188,.069,.186,12)
 cyl(body,guard?metal:c.trim,0,.324,0,.157,.108,.287,12)
 sphere(body,m,0,.506,-.024,.168,.213,.169)
 sphere(body,guard?dark:0xb87956,0,.496,.063,.131,.152,.105)
 sphere(body,guard?blue:dark,0,.611,.006,.172,.112,.173)
 cyl(body,guard?metal:m,0,.58,0,.166,.043,.186,16)
 for(let s of [-1,1]){
  sphere(body,m,s*.146,.461,.052,.042,.139,.079)
  sphere(body,guard?metal:m,s*.237,.264,0,.099,.112,.139)
  diamond(body,guard?c.lamp:dark,s*.047,.517,.164,.021,.009,.011)
  box(body,metal,s*.091,.13,.172,.016,.314,.014).rotation.z=-s*.366
  if(guard)for(let j=1;j<4;j++)box(body,metal,s*j*.023,.451,.166-j*.004,.007,.082,.01)
 }
 if(guard){
  diamond(body,metal,0,.573,.194,.021,.106,.019)
  sphere(body,c.cloth,0,.714,-.083,.039,.105,.172)
  rod(body,metal,[.35,-.732,.046],[.35,1.045,.046],.018)
  diamond(body,gold,.35,1.116,.046,.055,.16,.032)
 }else{
  sphere(body,dark,0,.465,-.13,.161,.176,.093)
  diamond(body,0xc38a66,0,.485,.17,.018,.029,.021)
  box(body,0x80453e,0,.44,.155,.047,.008,.013)
  if(role===2)sphere(body,dark,0,.555,-.202,.092,.105,.104)
 }
 diamond(body,gold,0,.228,.209,.049,.082,.032)
 const cloak=cyl(body,guard?c.cloth:m,0,-.122,-.18,.181,.904,.294,10)
 cloak.scale.z=.194;cloak.rotation.x=.179
 diamond(body,gold,0,-.1,-.237,.061,.104,.017)
 bake(body)
 const joints=[]
 for(let s of [-1,1]){
  const thigh=group(o,s*.102,.677,0),shin=group(thigh,0,-.305,0),arm=group(o,s*.253,1.26,0)
  cyl(thigh,dark,0,-.142,0,.092,.342,.076,8)
  cyl(shin,c.wood,0,-.151,0,.076,.324,.056,8)
  cyl(shin,metal,0,-.054,0,.08,.038,.083,8)
  box(shin,dark,0,-.31,.041,.147,.122,.235)
  cyl(arm,m,0,-.13,0,.087,.28,.061,8)
  rod(arm,guard?metal:c.linen,[0,-.25,0],[s*.026,-.451,.103],.065)
  sphere(arm,c.wood,s*.025,-.474,.119,.057,.076,.074)
  bake(arm);bake(shin);joints.push([s,arm,thigh,shin])
 }
 return (stride,speed)=>{
  const wave=sin(stride)*speed
  body.position.y=1+.034*Math.abs(wave);body.rotation.y=.064*wave
  for(const [s,arm,thigh,shin] of joints){
   arm.rotation.x=guard&&s>0?-.19:s*.396*wave
   thigh.rotation.x=-s*.527*wave
   shin.rotation.x=.076+Math.max(0,-s*cos(stride))*.712*speed
  }
 }
}
// Routes lie along the same connected streets as the player's walkable space.
const routes=[
 ['watch',[[-1.67,12.19],[-1.67,4.69],[-13.78,4.69],[-13.78,15.63],[1.44,15.63],[1.44,6.91]],1.21],
 ['miner',[[1.71,9.55],[1.71,5.07],[15.28,5.07],[15.28,14.94],[21.64,14.94],[21.64,4.41]],1.04],
 ['knight',[[1.39,-4.76],[1.39,-17.49],[-1.23,-17.49],[-1.23,-4.76]],1.25],
 ['reader',[[-1.1,.64],[-1.1,4.2],[-22.76,4.2],[-22.76,9.1],[-29.48,9.1]],.947],
 ['runner',[[22.88,14.65],[22.88,2.22],[19.61,2.22],[19.61,-3.45]],.98],
 ['walker',[[-21.83,2.64],[-21.83,12.76],[-15.36,12.76],[-15.36,2.64],[-21.83,2.64]],.81],
 ['warden',[[-2.42,-25.31],[-2.42,-34.14],[2.43,-34.14],[2.43,-25.31]],1.09]
]
function pathAt(points,units){
 let seg=[]
 for(let j=0;j<points.length-1;j++){
  const [x,z]=points[j],[a,b]=points[j+1]
  seg.push([x,z,a-x,b-z,Math.hypot(a-x,b-z)])
 }
 const length=seg.reduce((s,a)=>s+a[4],0),period=(length+1.65)*2
 return u=>{
  u=(u+units)%period
  const direction=u<period/2?1:-1
  let t=Math.min(length,direction>0?u:period/2-(u-period/2)-1.65)
  let paused=t>=length||t<=0
  for(const [x,z,dx,dz,l] of seg){
   if(t<=l)return [x+Math.max(t,0)*dx/l,z+Math.max(t,0)*dz/l,Math.atan2(direction*dx,direction*dz),paused]
   t-=l
  }
  return [...points.at(-1),0,true]
 }
}
export function residents(v,c){
 const points=[],ticks=[]
 function point(id,g,kind='talk',y=1.61){
  const node=group(g,0,y,0)
  const entry={id,g,kind,node}
  points.push(entry)
  v.pin('local-'+id,node,cast[id][0],kind,.43)
  v.pins.at(-1).local=entry
  return entry
 }
 for(const [id,x,y,z] of [['cart',18.5,1.81,9.13],['drive',18.5,1.88,-6.43],['book',-33.78,1.29,9.1],['seal',0,4.21,-36.64]]){
  point(id,group(v.root,x,0,z),'inspect',y)
 }
 point('girl',v.girl,'talk',1.44)
 for(const [id,x,z] of [['vendor',-4.91,7.45],['mother',-19.11,-7.54],['smith',20.06,-7.32],['scholar',-31.76,7.17]]){
  const a=group(v.root,x,0,z),role=cast[id][1]
  painted(v,a,role,role===1?1.91:1.8)
  point(id,a);shadow(a,0,.032,0,1.35)
  ticks.push((t,d)=>{
   a.rotation.y=Math.atan2(v.cam.position.x-x,v.cam.position.z-z)
   a.position.y=.019+.008*sin(t*2.3+x)
   a.visible=d.step!==3&&Math.hypot(v.cam.position.x-x,v.cam.position.z-z)>.69
  })
 }
 for(const [id,points,speed] of routes){
  const g=group(v.root),walk=figure(g,c,cast[id][1]),at=pathAt(points,1)
  const who=point(id,g)
  shadow(g,0,.045,0,1.34)
  let clock=0,prev=0
  ticks.push((t,d)=>{
   const dt=Math.max(0,Math.min(t-prev,.25));prev=t
   const alarm=d.step===3
   let [x,z,yaw,pause]=at(clock)
   if(id==='knight'&&d.errands?.relief&&!alarm){
    who.offDuty??=d.homebound?{x:0,z:-4.62,at:t-30}:{x,z,at:t}
    const start=who.offDuty,span=-4.62-start.z
    const distance=(t-start.at)*1.82
    if(distance<span){x=start.x;z=start.z+distance;yaw=0}
    else if(distance<span+9.32){z=-4.62+distance-span;x=start.x;yaw=0}
    else if(distance<span+24.32){z=4.7;x=Math.max(-13.72,start.x-distance+span+9.32);yaw=-pi/2}
    else {x=-13.72;z=4.7;yaw=-pi/2;pause=true;d.homebound=true}
   }
   const far=Math.hypot(v.cam.position.x-x,v.cam.position.z-z)
   const waiting=!alarm&&far<3.42&&v.focus===who&&!(who.offDuty&&!d.homebound)
   if(!waiting)clock+=dt*speed*(alarm?2.5:1)
   const facing=waiting?Math.atan2(v.cam.position.x-x,v.cam.position.z-z):yaw
   const delta=facing-g.rotation.y
   g.rotation.y+=Math.atan2(sin(delta),cos(delta))*Math.min(1,dt*9)
   g.position.set(x,id==='warden'?1.31:0,z)
   g.visible=far>.69&&(!alarm||d.age<4.5)
   walk(clock*5.174,waiting||pause?0:1)
  })
 }
 v.animate((t,d)=>{
  ticks.forEach(fn=>fn(t,d))
  const {x,z}=v.cam.position
  let best=Infinity;v.focus=null
  if(d.trip||d.step===3)return
  const front=new T.Vector3()
  v.cam.getWorldDirection(front)
  for(const target of points){
   const a=target.g.position,dx=a.x-x,dz=a.z-z,r=Math.hypot(dx,dz)
   const dot=(dx*front.x+dz*front.z)/Math.max(.02,r)
   if(!target.g.visible||r>(target.id==='seal'?6:4.5)||dot<Math.max(.64,1/Math.sqrt(1+(.588*v.cam.aspect)**2)))continue
   if(district(x,z)!==district(a.x,a.z)&&Math.abs(z-a.z)>1.15)continue
   let score=r+3*(1-dot)
   if(score<best){best=score;v.focus=target}
  }
 })
}
