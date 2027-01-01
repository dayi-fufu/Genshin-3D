import {combat,inflict,powerOf,copyField} from './elements.mjs'

// Lists start on turn two. Multiple elements in one
// slot are alternatives, never extra hits. Range is the maximum lane distance.
// {水} tokens inside hints are replaced with element icons by the table UI.
const plans={
 gate:  ['潮锁',1,['水','冰'],'用{水}与{冰}封住主力，分散火力可减少冻结的损失。'],
 pack:  ['雷猎',1,['水','雷'],'猎犬追击空路。注意{雷}附着的随从，下一次{水}击可能引发感电。'],
 fire:  ['爆燃',1,['雷','火'],'用{雷}与{火}引爆邻路。让受伤的随从隔开一格。'],
 font:  ['浸礼',3,['火冰','水雷'],'交替使用两组元素，留意敌方侵蚀和涤罪的全路伤害。'],
 guard0:['风雷',1,['水','雷'],'用{水}{雷}追击，优先处理能在登场时落雷的随从。'],
 guard1:['寒流',3,['水','冰火'],'用{冰}封路，再用{火}融化。留一张低费牌补位。'],
 guard2:['裂境',3,['雷火','水'],'轮转后追击空路。留出星辉，在轮转后重新布防。'],
 guard3:['葬火',3,['冰火','火雷'],'用融化和超载收割残血，避免随从紧挨站位。'],
 god0:  ['凝时',3,['水冰'],'用{水}{冰}控场。主力一旦被冻结，可换到安全的路上等解冻。'],
 god1:  ['错界',3,['火雷'],'先轮转，再从{火}{雷}中择一。错开站位可减少超载的波及。'],
 god2:  ['生灭',3,['水雷'],'用感电绕过前排，并让幸存者恢复。集中清掉残血敌人。'],
 god3:  ['终焰',3,['冰火雷','火水冰'],'借融化击破高生命随从，用超载威胁邻路。留意挽歌。'],
 law:   ['裁律',3,['水火冰雷'],'会预判你的一次调位，再从四元素中择一。每四回合先轮转，留好调位费用。']
}
export function tactics(stage,contract){
 // Several citizens and monsters share a stage but never a tactical kit.
 const id=contract?.id??[null,null,'gate','fire','god0','god1','god2','god3','law'][stage]
 const plan=plans[id]
 if(!plan)return null
 const [name,range,cycle,hint]=plan
 return {name,range,cycle,hint}
}
export const choices=(plan,t)=>t<2?'':plan.cycle[(t-2)%plan.cycle.length]
const sources={火:1,水:28,冰:11,雷:5}
const clone=c=>c&&{...c}
// Simulations only see public information. Use the real rules (including
// player-first lethal, armor, aura consumption and adjacent damage).
function board(b){
 return {turn:b.turn,hp:b.hp,max:b.max,enemy:b.enemy,target:b.target,foeRot:b.foeRot,
  shield:b.shield,enemyShield:b.enemyShield,mercy:b.mercy,festival:b.festival,
  fanfare:b.fanfare,temple:b.temple,moon:b.moon,rippleTurn:b.rippleTurn,...copyField(b)}
}
function strength(row){
 let n=0
 for(const c of row)if(c)n+=powerOf(c)*1.25+c.hp*.55-(c.frozen?2:0)-(c.aura?0.2:0)
 return n
}
function score(b){
 if(b.hp<=0)return 1e4
 combat(b)
 if(b.enemy<=0)return -1e4+b.enemy
 if(b.hp<=0)return 5e3
 return b.enemy-b.hp+strength(b.theirs)-strength(b.ours)-Math.max(0,b.foeRot-2)
}

// The final opponent can anticipate one publicly available player move.
function counterScore(b){
 const current=score(board(b))
 if(current<=-1e4||b.hp<=0)return current
 let worst=current
 for(let a=0;a<4;a++)for(let z=a+1;z<4;z++)if(b.ours[a]||b.ours[z]){
  const sim=board(b)
  shift(sim.ours,a,z)
  worst=Math.min(worst,score(sim))
 }
 return .3*current+.7*worst
}

// Pick a single card and lane using only the public board. An existing
// forecast never changes. Older journals pass one candidate at a time.
export function reserveChoice(b,free,candidates,rotate,deploy,plan=null){
 const next=board(b)
 combat(next)
 if(rotate)next.ours.unshift(next.ours.pop())
 if(next.pans)next.turn++
 let best=-Infinity,choice
 for(const card of candidates)for(const i of free){
  const sim=board(next)
  for(let j=0;j<4;j++){
   const c=i===j?card:b.queue[j]
   if(c&&!sim.theirs[j])deploy(sim,false,j,clone(c))
  }
  if(plan){
   if(!sim.pans)sim.turn++
   respond(sim,plan,[i],true)
  }
  const n=(plan?counterScore(sim):score(sim))-(next.theirs[i]?12:0)
  if(n>best){best=n;choice={lane:i,card}}
 }
 return choice
}
function shift(row,a,z){[row[a],row[z]]=[row[z],row[a]]}
function cast(b,i,tag){inflict(b,1,i,1,{id:sources[tag]})}

// Resolve after the advertised arrivals, before the player acts. Only
// veterans can redeploy, so arrivals stay on the promised lanes. Holding
// position wins ties. No evaluation during the player's preparation.
export function respond(b,plan,arrived,anticipate=false,onCast){
 const tags=choices(plan,b.turn)
 let best=-Infinity,action
 function consider(a,z){
  const sim=board(b)
  if(a!=null)shift(sim.theirs,a,z)
  function rate(position,i,tag){
   const value=(anticipate?counterScore(position):score(position))-(a==null?0:.3)
   if(value>best){best=value;action={a,z,i,tag}}
  }
  rate(board(sim))
  for(const tag of tags)for(let i=0;i<4;i++)if(sim.ours[i]){
   const trial=board(sim)
   cast(trial,i,tag)
   rate(trial,i,tag)
  }
 }
 consider()
 for(let a=0;a<4;a++)for(let z=a+1;z<4&&z-a<=plan.range;z++){
  if(arrived.includes(a)||arrived.includes(z)||(!b.theirs[a]&&!b.theirs[z]))continue
  if(b.theirs[a])consider(a,z)
  else consider(z,a)
 }
 const {a,z,i,tag}=action
 const lines=[]
 if(a!=null){
  const swap=!!b.theirs[z]
  lines.push('敌方'+(swap?'换位':'移动')+' · '+(a+1)+'路 '+(swap?'↔':'→')+' '+(z+1)+'路')
  shift(b.theirs,a,z)
 }
 if(tag){
  lines.push(plan.name+' · '+tag+'击我方 '+(i+1)+'路')
  cast(b,i,tag)
  onCast?.(tag)
 }
 return lines
}
