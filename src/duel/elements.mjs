// Only battlefield units carry an aura. A card's printed element never changes.
const tags={1:'火',9:'火',18:'火',27:'火',21:'水',28:'水',6:'冰',11:'冰',26:'冰',5:'雷',19:'雷',24:'雷'}
export const element=c=>tags[c.id]||''
export const ink={火:'#ff9767',水:'#75d7ff',冰:'#befffb',雷:'#d7a2ff'}
export const powerOf=c=>Math.max(0,c.atk-(c.weakened?1:0))
export const reactions=[
 ['火水','蒸发','追加 2','目标追加 2 点伤害'],
 ['火冰','融化','追加 3','目标追加 3 点伤害'],
 ['火雷','超载','邻路 −1','左右相邻随从各受 1 点伤害'],
 ['水雷','感电','主将 −2','目标方主将受 2 点伤害'],
 ['水冰','冻结','停攻一次','目标下次交锋不能攻击'],
 ['冰雷','超导','攻击 −1','目标和相邻随从攻击 −1，持续到下次交锋结束，不叠加']
]
export function damage(c,n){
 return c?.skill==='坚守'&&n>1?n-1:n
}
function hit(row,i,n){
 const unit=row[i]
 if(!unit||!n)return 0
 unit.hp-=damage(unit,n)
 if(unit.hp<=0)row[i]=null
 return Math.max(0,-unit.hp)
}
// The numbers identify the side being hit, matching the table's slot indices.
// Fixed reaction damage goes straight through hit(), never through inflict().
export function inflict(b,side,i,n,source,clash){
 const row=side?b.ours:b.theirs
 const overflow=hit(row,i,n),target=row[i],tag=element(source)
 if(!n||!target||!tag)return overflow
 const mark=clash?clash.get(target)?.aura:target.aura
 if(clash?.get(target)?.reacted)return overflow
 if(!mark||tag===mark){target.aura=tag;return overflow}
 if(clash)clash.get(target).reacted=true
 delete target.aura
 const [,name,effect]=reactions.find(([pair])=>pair.includes(mark)&&pair.includes(tag))
 let label=effect
 switch(name){
  case '蒸发':case '融化':{
   const extra=name==='蒸发'?2:3
   label='追加 '+damage(target,extra)
   hit(row,i,extra)
   break
  }
  case '超载':hit(row,i-1,1);hit(row,i+1,1);break
  case '感电':b[side?'hp':'enemy']-=2;break
  case '冻结':target.frozen=true;break
  case '超导':for(let j=i-1;j<=i+1;j++)if(row[j])row[j].weakened=true;break
 }
 const text=name+' · '+label
 b.reactions??=[]
 b.reactions.push({side,i,text,tag,step:clash?side+1:0})
 if(b.log){
  b.log.unshift([b.turn,(side?'我方':'敌方')+(i+1)+'路 · '+mark+' + '+tag+'　'+text])
  if(b.log.length>40)b.log.pop()
 }
 return overflow
}
export function clearMarks(b){
 for(const c of [...b.ours,...b.theirs])if(c){
  delete c.aura;delete c.frozen;delete c.weakened
 }
}

// Capture existing statuses at the start. Removing them before resolving the
// volleys lets a new freeze / superconduct survive through the next clash.
export function combat(b){
 const snapshot=new Map()
 for(const card of [...b.ours,...b.theirs])if(card){
  snapshot.set(card,{aura:card.aura,power:card.frozen?0:powerOf(card)})
  delete card.frozen;delete card.weakened
 }
 const hp=b.hp,enemy=b.enemy,allies=b.ours.filter(Boolean).length
 const lanes=Array.from({length:4},()=>({x:0,y:0,out:0,lost:0}))
 function volley(side){
  const attackers=side?b.theirs:b.ours,defenders=side?b.ours:b.theirs
  const key=side?'hp':'enemy'
  // Commit all attacks for this side together, before applying splash damage.
  const attacks=attackers.map((c,i)=>{
   if(!c)return
   const target=defenders[i],base=snapshot.get(c).power
   if(!base)return
   return {c,target,n:base+(!target&&c.skill==='追猎'?1:0)}
  })
  attacks.forEach((attack,i)=>{
   if(!attack)return
   const {c,target,n}=attack
   const excess=target?inflict(b,side,i,n,c,snapshot):0
   const out=!target?n:c.skill==='贯穿'?excess:0
   b[key]-=out
   lanes[i][side?'y':'x']=damage(target,n)
   lanes[i][side?'lost':'out']=out
  })
 }
 volley(0)
 lanes.forEach((lane,i)=>{lane.defeated=!b.theirs[i]})
 if(b.nail||b.enemy>0)volley(1)
 return {take:hp-b.hp,give:enemy-b.enemy,lanes,fallen:allies-b.ours.filter(Boolean).length}
}
