import {echoes,names5,relic} from './chapters.js'

export const gifts=['凝时锚','回响钟芯',relic[0],'折光镜','双界楔',relic[1],'半壶甘霖','越冬芽',relic[2],'引渡铃','无名钥',relic[3]]
export const stations=[
 ['坠落之前','倒转时针，在三枚齿轮完好的时刻依次锁定它们。','碎片发光时，轮齿才完好。锁住后，它就脱离了时间。','从黄昏开始，先锁右轮，再回到正午。','锁右轮 → 回溯 → 锁左轮 → 回溯 → 锁中轮。'],
 ['借来的石阶','用凝时锚留住三个年代的石阶，拼出从左至右的上坡。','石阶会随钟声升降。虚线金边是每段的目标高度。','同一座桥，左岸要最低，中间次之，右岸最高。','钟响前定住左段，敲钟一次定住右段，再敲一次定住中段。'],
 ['过了午夜','回响钟芯会重奏上一拍。让两次钟声合成指定的和弦。','先敲一下存下回声。下一拍同时响起两口钟。','相邻两组和弦，重复的钟必须留给下一拍。','依次敲暮钟、夜钟、晓钟、暮钟。'],
 ['折叠天光','以晨昏针为光源。转动三扇星门，使光从左向右穿过。','门尖所指就是出口。每次顺转四分之一圈。','左门带动中门同转，中门带动右门反转。由左向右校准。','从初始位置开始，左、中、右门各转三次。'],
 ['远近同星','透过折光镜移动视点，让三层星片重叠。依次拓下两面星印。','不同深度的星片只有在一个观测点才会重合。可以横移或用下方的脚步。','先向左找第一处，再向右找第二处。金色亮度表示重合程度。','回到正中，向左三步拓印，再向右六步拓印。'],
 ['没有墙的国境','双界楔只连接不相邻的岛。交换两岛，让水从雪峰经林地、王城流入海。','选一座岛，再选一座远岛。中间至少隔一座。','从左数，第三岛可与第一岛互换，第二岛可与第四岛互换。','交换一和三、一和四、二和四，给海留一个出口。'],
 ['第一场雨','未闭门只送来八份雨水。将水均分给母树和幼苗。','点源壶，再点目标壶。水会一直流到壶满或源空。','用五份的壶装满三份的小壶，就能量出两份。','从左数依次倒水　1→2、2→3、3→1、2→3、1→2、2→3、3→1。'],
 ['熬过三夜','半壶甘霖唤醒了营地。每晚选一项补三份，上限五份。水、火、粮都不能归零。','每次补给加三，上限五。随后按预报消耗。','先救今晚会耗尽的一项。严寒要两份火，饥荒要三份粮。','第一晚取水，第二晚添柴，第三晚采果。'],
 ['谁的春天','越冬芽能养活两枝。让它们传粉，留下不受王印束缚的下一代。','花粉须往返于异色花。带王印的枝条会让后代只能效忠王座。','留下无印的一金一白，先收花粉再送往另一枝。','剪去左一和左三，依次点白花、金花、白花。'],
 ['最后的证人','把留白种放入亡者的灯中。听完五人遗言，按那一夜的先后点灯。','每人都记得前一人留下的东西。手记中可以重读遗言。','从警钟开始，顺着城门、苹果与钥匙寻找。','依次点亮钟匠、门卫、孩子、侍女、骑士。'],
 ['渡过忘川','引渡铃仅余十七息。每船一至两人，耗时取较慢者，铃须随船往返。','骑士留下撑船。点选同岸的人，再摇铃。四人都要到对岸。','让最慢的两人同船。快的两人分别在两岸接应。','1 和 2 过去，1 返回，5 和 10 过去，2 返回，1 和 2 过去。'],
 ['最后的誓言','用无名钥解开骑士的记忆。将遗物交还最初的主人，最后松开誓约。','从骑士接过的最后一件物品往回追溯。','谁给了他钥匙？谁递出了苹果？谁敲响了警钟？','侍女、孩子、钟匠。按住誓约两秒，松手。']
]
export const bells=['暮','夜','晓'],islands=['雪峰','林地','王城','海'],capacity=[8,5,3],costs=[[3,1,1],[1,2,1],[0,1,3]],ferry=[1,2,5,10],passengers=['孩子','门卫','侍女','钟匠']
export const order=[1,4,2,0,3],chords=[[0,1],[1,2],[2,0]]
export const heights=[[1,3,2],[3,1,2],[2,3,1]]
export const intact=[1,2,0]
export const first=n=>[
 {era:0,locks:[]},{era:0,locks:[]},{beat:0,last:-1},
 {turn:[1,2,0]},{seal:0},{tiles:[2,3,1,0],pick:-1},
 {water:[8,0,0],pick:-1},{supply:[3,3,4],day:0},{cut:[],pollen:[]},
 {heard:[],lit:[]},{side:[0,0,0,0],boat:0,left:17,aboard:[]},{freed:0}
][n]
export function trial(done=0){
 const stage=Math.max(0,Math.min(4,done))*3
 return {stage,bag:gifts.slice(0,stage),past:[],p:first(stage),age:0,hints:0,hold:0,won:false}
}
export const spells=[[0],[0,1],[2,0,1],[2,0,1]]
function ready(d){
 if(!valid(d)||d.stage===12)return false
 const f=d.field,i=Math.floor(d.stage/3)
 return !f||f.notes[i]&&f.keys[i]&&(d.stage%3!==2||f.paths[i]===spells[i].length)
}
export function valid(d){
 return Number.isInteger(d.stage)&&d.stage>=0&&d.stage<=12&&d.bag?.length===d.stage&&d.bag.every((g,i)=>g===gifts[i])
}
export function collect(d){
 if(!ready(d)||!d.won)return false
 d.past[d.stage]=d.p
 d.bag.push(gifts[d.stage++])
 Object.assign(d,{p:first(d.stage),age:0,hints:0,hold:0,won:false})
 return true
}
export function status(d){
 const {stage:n,p}=d
 if(d.won)return '取走「'+gifts[n]+'」，'+(n===11?'唤醒命运的织机':'继续探索')
 switch(n){
 case 0:return ['黄昏','正午','破晓'][p.era]+'　·　已锁定 '+p.locks.length+' / 3'
 case 1:return ['钟响前','钟响时','五百年后'][p.era]+'　·　已锚定 '+p.locks.length+' / 3'
 case 2:return '回声 '+(bells[p.last]||'无')+'　·　'+chords.map((c,i)=>i<p.beat?'✓':c.map(j=>bells[j]).join('＋')).join('　›　')
 case 3:return '左带中同向　·　中带右反向　·　目标 → → →'
 case 4:return (p.seal?'月印':'日印')+'　·　重合度 '
 case 5:return p.pick<0?'选择要移动的浮岛':'已选 '+islands[p.tiles[p.pick]]+'　·　再选一座远岛'
 case 6:return p.pick<0?'母树 4　·　幼苗 4　·　空壶 0':'从第 '+(p.pick+1)+' 壶倒向……'
 case 7:return ['干旱','严寒','饥荒'][p.day]+'　·　今夜消耗　水 '+costs[p.day][0]+'　火 '+costs[p.day][1]+'　粮 '+costs[p.day][2]
 case 8:return p.cut.length<2?'剪枝 '+p.cut.length+' / 2　·　带印者世代效忠王座':p.pollen.length?'将花粉送到异色花　'+(p.pollen.length-1)+' / 2':'点击一枝花，采下花粉'
 case 9:return p.heard.length<5?'已听 '+p.heard.length+' / 5':p.lit.map(i=>names5[i]).join(' → ')||'按先后点灯　·　手记可重读'
 case 10:return '余 '+p.left+' 息　·　'+(p.boat?'彼岸 → 此岸':'此岸 → 彼岸')+'　·　'+p.aboard.length+' 人上船'
 case 11:return ['交还钥匙','交还苹果','交还警钟','殿下……我们可以休息了吗？'][p.freed]
 }
}
// Only the active physical station may change state. Rejections leave all supplies intact.
export function operate(d,id,alignment=Infinity,duration=0){
 const {stage:n,p}=d
 if(!ready(d)||!p||d.won)return
 const i=Number(id),hit=max=>Number.isInteger(i)&&i>=0&&i<max
 const win=()=>{d.won=true;return {win:true}}
 const ok=message=>({message}),no=error=>({error})
 switch(n){
 case 0:case 1:{
  if(id==='tick'){p.era=(p.era+1)%3;return ok()}
  if(!hit(3)||p.locks.includes(i))return
  if(n===0?intact[i]!==p.era:heights[i][p.era]!==i+1)return no(n?'这段石阶还没有碰到金边。':'轮齿仍在崩落。试着回溯。')
  p.locks.push(i)
  return p.locks.length===3?win():ok()
 }
 case 2:{
  if(!hit(3))return
  if(p.last!==-1){
   if(i===p.last||![i,p.last].every(j=>chords[p.beat].includes(j)))return no('和弦不合。上一拍仍留在钟芯里。')
   p.beat++
  }
  p.last=i;return p.beat===3?win():ok()
 }
 case 3:{
  if(!hit(3))return
  p.turn[i]=(p.turn[i]+1)%4
  if(i<2)p.turn[i+1]=(p.turn[i+1]+(i?3:1))%4
  return p.turn.every(a=>!a)?win():ok()
 }
 case 4:{
  if(id!=='seal')return
  if(!(alignment<.22))return no('星芒还没有重合。试着左右移动。')
  return ++p.seal===2?win():ok('日印已拓下。再看月亮的另一面。')
 }
 case 5:case 6:{
  if(!hit(n===5?4:3))return
  let j=p.pick
  if(j<0||j===i){p.pick=j===i?-1:i;return ok()}
  if(n===5){
   if(Math.abs(j-i)<2)return no('两岛相邻，无法折叠。')
   const t=p.tiles;[t[i],t[j]]=[t[j],t[i]]
  }else{
   const v=p.water,qty=Math.min(v[j],capacity[i]-v[i])
   if(!qty)return no('源壶空了，或接水的壶已满。')
   v[i]+=qty;v[j]-=qty
  }
  p.pick=-1;return (n===5?p.tiles.join('')==='0123':p.water.join('')==='440')?win():ok()
 }
 case 7:{
  if(!hit(3))return
  const next=p.supply.map((a,j)=>Math.min(5,a+(i===j?3:0))-costs[p.day][j])
  if(next.some(a=>a<=0))return no(['水源枯竭','篝火熄灭','粮食耗尽'][next.findIndex(a=>a<=0)]+'。回到入夜之前。')
  p.supply=next;return ++p.day===3?win():ok()
 }
 case 8:{
  if(!hit(4)||p.cut.includes(i))return
  if(p.cut.length<2){
   p.cut.push(i)
   if(p.cut.length===2&&p.cut.some(j=>j%2))return ok('王印依然存在。撤回剪枝，让后代可以自己选择。')
  }else{
   if(p.cut.some(j=>j%2))return no('仍有王印。请撤回或重置。')
   if(p.pollen.at(-1)===i)return no('同一枝花不能自授。')
   p.pollen.push(i)
  }
  return p.pollen.length===3?win():ok()
 }
 case 9:{
  if(!hit(5))return
  if(p.heard.length<5){
   if(!p.heard.includes(i))p.heard.push(i)
   return ok(echoes[i])
  }
  if(i!==order[p.lit.length])return no('这段记忆之前，还有一件事发生。')
  p.lit.push(i);return p.lit.length===5?win():ok()
 }
 case 10:{
  const crew=p.aboard
  if(id==='sail'){
   if(!crew.length)return no('先选同岸的乘客。')
   const cost=Math.max(...crew.map(j=>ferry[j]))
   if(cost>p.left)return no('铃声耗尽。撤回上一渡或重置本节。')
   p.left-=cost;p.boat=1-p.boat
   for(const j of crew)p.side[j]=p.boat
   p.aboard=[]
   return p.side.every(Boolean)?win():ok()
  }
  if(!hit(4))return
  if(p.side[i]!==p.boat)return no('铃在另一岸。')
  if(crew.includes(i))crew.splice(crew.indexOf(i),1)
  else if(crew.length<2)crew.push(i)
  else return no('船上只容得下两人。')
  return ok()
 }
 case 11:{
  if(p.freed===3)return id==='release'?(duration>=2?win():no('按住两秒，等光环合拢再松手。')):undefined
  if(!hit(3))return
  if(i!==[0,2,1][p.freed])return no('遗物没有回应。再读一次手记里的遗言。')
  p.freed++;return ok()
 }
 }
}
