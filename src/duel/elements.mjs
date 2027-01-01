import {divine,bonus,hurt,afterClash,logEffect,summon} from './divine.mjs'
import {changes,decided} from './scale.mjs'
import {life} from './life.mjs'
// Only battlefield units carry an aura. Wind and rock consume a compatible
// aura but never persist. Secondary damage cannot start another reaction.
const tags={1:'火',9:'火',18:'火',27:'火',21:'水',28:'水',6:'冰',11:'冰',26:'冰',5:'雷',19:'雷',24:'雷'}
for(const {id,tag} of life)tags[id]=tag
export const element=c=>tags[c.id]||divine(c.id)?.tag||''
export const ink={火:'#ff9767',水:'#75d7ff',冰:'#befffb',雷:'#d7a2ff',草:'#b9ed7d',岩:'#ffd582',风:'#76ead0'}
export const powerOf=c=>Math.max(0,c.atk-(c.weakened?1:0))
export const reactions=[
 ['火水','蒸发','追加 2','目标追加 2 点伤害'],
 ['火冰','融化','追加 3','目标追加 3 点伤害'],
 ['火雷','超载','邻路 −1','左右相邻随从各受 1 点伤害'],
 ['水雷','感电','主将 −2','目标方主将受 2 点伤害'],
 ['水冰','冻结','停攻一次','目标下次交锋不能攻击'],
 ['冰雷','超导','攻击 −1','目标和相邻随从攻击 −1，持续到下次交锋结束，不叠加'],
 ['草火','燃烧','目标与主将 −1','目标与其主将各受 1 点伤害'],
 ['草水','绽放','三路 −1','目标与左右相邻随从各受 1 点伤害'],
 ['草雷','激化','追加 2','目标追加 2 点伤害']
]
export function damage(c,n){return c?.skill==='坚守'&&n>1?n-1:n}
function hit(row,i,n){
 const unit=row[i]
 if(!unit||!n)return 0
 unit.hp-=damage(unit,n)
 if(unit.hp<=0)row[i]=null
 return Math.max(0,-unit.hp)
}
function reactionHit(row,i,n,spread){
 const c=row[i]
 if(!c)return
 hit(row,i,n)
 if(row[i]&&c.seed){
  if(!--c.seed)delete c.seed
  hit(row,i,1)
 }
 if(row[i]&&spread&&!c.aura)c.aura=spread
}
function reaction(b,side,i,tag,mark,step){
 const row=side?b.ours:b.theirs,c=row[i]
 const special=tag==='风'||tag==='岩'
 let info
 if(special&&'水火雷冰'.includes(mark)){
  info=tag==='风'?['','扩散','邻路 −1']:['','结晶','护盾 +1']
 }else info=reactions.find(([pair])=>pair.includes(mark)&&pair.includes(tag))
 if(!info)return false
 delete c.aura
 let [,name,label]=info
 const plus=(!side&&b.temple)?1:0
 const area=(j,n=1)=>reactionHit(row,j,n+plus,name==='扩散'?mark:'')
 switch(name){
  case '蒸发':case '融化':case '激化':{
   const extra=(name==='融化'?3:2)+plus
   label='追加 '+damage(c,extra)
   reactionHit(row,i,extra)
   break
  }
  case '绽放':case '超载':case '扩散':
   if(name==='绽放')area(i)
   area(i-1);area(i+1)
   if(plus)label=name==='绽放'?'三路 −2':'邻路 −2'
   break
  case '燃烧':
   area(i);hurt(b,side,1+plus,'火')
   if(plus)label='目标与主将 −2'
   break
  case '感电':{
   const lunar=!side&&b.moon
   if(lunar){
    name='月感电'
    const ripple=summon(b,37)
    if(ripple&&b.rippleTurn!==b.turn){ripple.uses++;b.rippleTurn=b.turn}
   }
   const n=(lunar?4:2)+plus
   hurt(b,side,n,'雷');label='主将 −'+n
   break
  }
  case '结晶':{
   const key=side?'enemyShield':'shield'
   b[key]=(b[key]||0)+1
   break
  }
  case '冻结':c.frozen=true;break
  case '超导':for(let j=i-1;j<=i+1;j++)if(row[j])row[j].weakened=true;break
 }
 const text=name+' · '+label
 b.reactions??=[]
 b.reactions.push({side,i,text,tag,step})
 logEffect(b,(side?'我方':'敌方')+(i+1)+'路 · '+mark+' + '+tag+'　'+text)
 return true
}
// Side is the target row, 1 for the player and 0 for the opponent.
export function inflict(b,side,i,n,source,clash,step=clash?side+1:0){
 const row=side?b.ours:b.theirs
 if(decided(b)||!n||!row[i])return 0
 const overflow=hit(row,i,n+(clash?0:bonus(b,side))),target=row[i],tag=element(source)
 if(!target||!tag)return overflow
 const state=clash?.get(target)
 if(state?.reacted)return overflow
 const mark=state?state.aura:target.aura
 if(mark&&mark!==tag&&reaction(b,side,i,tag,mark,step)){
  if(state)state.reacted=true
 }else if(tag!=='风'&&tag!=='岩')target.aura=tag
 return overflow
}
export function clearMarks(b){
 for(const c of [...b.ours,...b.theirs])if(c){
  delete c.aura;delete c.frozen;delete c.weakened;delete c.seed
 }
}
export function copyField(b){
 const copy=c=>c&&{...c}
 return {...(b.pans?{pans:b.pans}:{}),ours:b.ours.map(copy),theirs:b.theirs.map(copy),summons:b.summons?.map(copy),reactions:[],log:null}
}
// Capture existing statuses before resolving player-first volleys.
export function combat(b,strikes){
 const snapshot=new Map()
 for(const card of [...b.ours,...b.theirs])if(card){
  snapshot.set(card,{aura:card.aura,power:card.frozen?0:powerOf(card)})
  delete card.frozen;delete card.weakened
 }
 const hp=b.hp,enemy=b.enemy,pans=b.pans,allies=b.ours.filter(Boolean).length
 const lanes=Array.from({length:4},()=>({x:0,y:0,out:0,lost:0}))
 function volley(side){
  const attackers=side?b.theirs:b.ours,defenders=side?b.ours:b.theirs
  const attacks=attackers.map((c,i)=>{
   if(!c)return
   const target=defenders[i],base=snapshot.get(c).power
   if(!base||b.pans&&c.arrived===b.turn)return
   const fury=target&&c.fury||0
   if(fury)c.fury=0
   const direct=!target&&(c.skill==='追猎'||c.skill==='涌浪')?1:0
   return {c,target,n:base+fury+direct}
  })
  attacks.forEach((attack,i)=>{
   if(!attack||decided(b))return
   const {c,target}=attack
   const n=attack.n+(target&&!defenders[i]?0:bonus(b,side))
   // With one divine slot, Nahida's next normal attack can also meet
   // her existing mark. Spread once without refilling spent charges.
   if(c.id===33&&defenders[i]?.seed&&!c.spread){
    c.spread=true
    defenders.forEach(card=>{if(card&&!card.seed)card.seed=2})
    logEffect(b,'蕴种印 · 传至全部敌军')
   }
   // Only the live preview requests per-card effects. Record splash kills
   // on the strike that caused them, not on the next attack in that lane.
   const before=strikes&&defenders.map(card=>card?.hp||0)
   const excess=target?inflict(b,side,i,n,c,snapshot):0
   const out=!target?n:c.skill==='贯穿'?excess:0
   const dealt=hurt(b,side,out,element(c))
   const lane=lanes[i]
   lane[side?'y':'x']=damage(target,n)
   lane[side?'lost':'out']=dealt
   lane[side?'enemyTag':'allyTag']=element(c)
   lane[side?'enemyDirect':'allyDirect']=!target
   if(strikes){
    const tag=element(c)
    const hits=before.flatMap((v,j)=>{
     const hp=defenders[j]?.hp||0
     return v>hp?[{i:j,n:v-hp,hp,broken:!hp,tag}]:[]
    })
    if(!target)hits.push({i,n:dealt||n,tag,direct:true,blocked:!dealt})
    if(hits.length)strikes.push({side,i,tag,hits})
   }
  })
 }
 volley(0)
 const stages=b.pans?[b.pans]:[]
 lanes.forEach((lane,i)=>{lane.defeated=!b.theirs[i]})
 if(b.nail||b.enemy>0)volley(1)
 if(b.pans)stages.push(b.pans)
 lanes.forEach((lane,i)=>{lane.fell=!b.ours[i]})
 const echoes=afterClash(b,(i,n,c)=>inflict(b,0,i,n,c,null,3))
 if(b.pans)stages.push(b.pans)
 return {...changes(b,hp,enemy,pans),stages,lanes,echoes,fallen:allies-b.ours.filter(Boolean).length}
}
