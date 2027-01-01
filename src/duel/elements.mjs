import {divine,bonus,hurt,afterClash,logEffect,summon} from './divine.mjs'
import {changes,decided} from './scale.mjs'
import {life} from './life.mjs'
import {powerCards} from './powers.mjs'

// Battlefield cards carry one aura. Wind and rock consume a matching aura
// but never persist. Main generals can also carry an aura; see inflictMain.
const tags={1:'火',9:'火',18:'火',27:'火',21:'水',28:'水',6:'冰',11:'冰',26:'冰',5:'雷',19:'雷',24:'雷'}
for(const {id,tag} of [...life,...powerCards])tags[id]=tag
export const element=c=>tags[c.id]||divine(c.id)?.tag||''
export const ink={火:'#ff9767',水:'#75d7ff',冰:'#befffb',雷:'#d7a2ff',草:'#b9ed7d',岩:'#ffd582',风:'#76ead0'}
export const powerOf=c=>Math.max(0,c.atk-(c.weakened?1:0))

// Every reaction that can trigger from an existing aura is described here.
// Entries with `mult` are ordered: `a` is the old aura, `b` the new hit.
// `a` and `b` are also used by the rules panel. A string longer than one
// character is displayed as text (for example the Dendro Core).
export const reactions=[
 {key:'vaporize1', name:'蒸发·1', a:'火', b:'水', arrow:true, brief:'×1.5', mult:1.5, rule:'先火后水：本次伤害 ×1.5，向下取整。'},
 {key:'vaporize2', name:'蒸发·2', a:'水', b:'火', arrow:true, brief:'×2', mult:2, rule:'先水后火：本次伤害 ×2。'},
 {key:'melt1', name:'融化·1', a:'火', b:'冰', arrow:true, brief:'×2', mult:2, rule:'先火后冰：本次伤害 ×2。'},
 {key:'melt2', name:'融化·2', a:'冰', b:'火', arrow:true, brief:'×1.5', mult:1.5, rule:'先冰后火：本次伤害 ×1.5，向下取整。'},
 {key:'overload', name:'超载', a:'火', b:'雷', brief:'邻路 −1', rule:'目标左右两路的随从各受 1 点伤害。'},
 {key:'electro', name:'感电', a:'水', b:'雷', brief:'邻路 −1', rule:'目标左右两路的随从各受 1 点伤害。'},
 {key:'frozen', name:'冻结', a:'水', b:'冰', brief:'停攻一次', rule:'目标下一次交锋不能攻击。'},
 {key:'superconduct', name:'超导', a:'冰', b:'雷', brief:'攻击 −1', rule:'目标与左右邻路随从攻击 −1，直到下一次交锋结束；不叠加。'},
 {key:'burning', name:'燃烧', a:'草', b:'火', brief:'燃烧 2 层', rule:'目标获得 2 层燃烧。回合结束时消耗 1 层，受到 1 点火元素伤害；可叠加。'},
 {key:'bloom', name:'绽放', a:'草', b:'水', brief:'草原核 +1', rule:'目标获得 1 个草原核：每个 2 次，最多 3 个；溢出的核立即造成 1 点草元素伤害。'},
 {key:'hyperbloom', name:'超绽放', a:'核', b:'雷', brief:'每个 2 点', rule:'带核目标受雷伤后引爆：消耗每个核 1 次，每个对目标造成 2 点雷元素伤害。'},
 {key:'burgeon', name:'烈绽放', a:'核', b:'火', brief:'每个 2 点', rule:'带核目标受火伤后引爆：消耗每个核 1 次，每个对目标造成 2 点火伤、左右邻路各 1 点火伤。'},
 {key:'catalyze', name:'激化', a:'草', b:'雷', brief:'追加 2', rule:'目标追加 2 点伤害。'},
 {key:'swirl', name:'扩散', a:'风', b:'火 / 水 / 雷 / 冰', brief:'邻路 1', rule:'风命中可扩散的附着：相邻随从各受 1 点同元素伤害；存活且无附着者获得该元素，已有附着者可再触发一次反应。'},
 {key:'crystal', name:'结晶', a:'岩', b:'火 / 水 / 雷 / 冰', brief:'护盾 +1', rule:'发动方主将获得 1 点护盾，可叠加。'},
 {key:'lunar', name:'月感电', a:'水', b:'雷', brief:'主将 4', rule:'月之领域内我方触发感电：改为对敌方主将造成 4 点雷伤；每回合首次使仍存在的引力涟漪次数 +1。'}
]

const byKey=Object.fromEntries(reactions.map(r=>[r.key,r]))
// The key is `existing aura` + `incoming element`; see reactions above.
const pairKey={
 火水:'vaporize1',水火:'vaporize2',火冰:'melt1',冰火:'melt2',
 火雷:'overload',雷火:'overload',水雷:'electro',雷水:'electro',
 水冰:'frozen',冰水:'frozen',冰雷:'superconduct',雷冰:'superconduct',
 草火:'burning',火草:'burning',草水:'bloom',水草:'bloom',草雷:'catalyze',雷草:'catalyze',
 火风:'swirl',水风:'swirl',雷风:'swirl',冰风:'swirl',
 火岩:'crystal',水岩:'crystal',雷岩:'crystal',冰岩:'crystal'
}
const reactionFor=(mark,tag)=>{const key=pairKey[mark+tag];return key?byKey[key]:null}
export const reactionData=key=>byKey[key]

export function damage(c,n){return c?.skill==='坚守'&&n>1?n-1:n}
function hit(row,i,n){
 const unit=row[i]
 if(!unit||!n)return 0
 unit.hp-=damage(unit,n)
 if(unit.hp<=0)row[i]=null
 return Math.max(0,-unit.hp)
}
// Nahida's mark answers damage that came out of a reaction, once per charge.
function seedBurst(row,i){
 const c=row[i]
 if(!c?.seed)return
 if(!--c.seed)delete c.seed
 hit(row,i,1)
}
function reactionHit(row,i,n){
 if(!row[i])return
 const c=row[i]
 hit(row,i,n)
 if(row[i]&&c.seed)seedBurst(row,i)
}
function record(b,side,i,text,tag,step,main=false){
 b.reactions??=[]
 b.reactions.push(main?{side,i:-1,main:true,text,tag,step}:{side,i,text,tag,step})
 const where=main?'主将':(i+1)+'路'
 logEffect(b,(side?'我方':'敌方')+where+' · '+text)
}
function plusFor(b,side){return !side&&b.temple?1:0}

// Damage from a reaction effect skips normal aura checks. Only the spread
// part of Swirl explicitly re-enters inflictTag so it can participate in a
// new reaction; all other secondary damage stays non-reactive.
function addCardCore(row,i,plus){
 const c=row[i]
 if(!c)return false
 const cores=c.cores??(c.cores=[])
 if(cores.length>=3){
  reactionHit(row,i,1+plus)
  return true
 }
 cores.push(2)
 return false
}
function detonateCores(b,side,i,tag,step,plus){
 const row=side?b.ours:b.theirs,c=row[i]
 if(!c?.cores?.length||(tag!=='雷'&&tag!=='火'))return false
 const count=c.cores.length,name=tag==='雷'?'超绽放':'烈绽放'
 for(let k=0;k<count;k++){
  reactionHit(row,i,2+plus)
  if(tag==='火'){
   reactionHit(row,i-1,1+plus)
   reactionHit(row,i+1,1+plus)
  }
 }
 c.cores=c.cores.map(n=>n-1).filter(Boolean)
 if(!c.cores.length)delete c.cores
 record(b,side,i,name+' · 核心 ×'+count,tag,step)
 return true
}

// Resolve reaction effects for a card. Vaporize and Melt are applied to the
// incoming hit in inflictTag; this function only sees the remaining kinds.
function reaction(b,side,i,tag,mark,step,clash){
 const info=reactionFor(mark,tag)
 if(!info)return false
 const row=side?b.ours:b.theirs,c=row[i]
 if(!c)return false
 const plus=plusFor(b,side)

 if(info.key==='swirl'){
  delete c.aura
  record(b,side,i,'扩散 · 传递 '+mark,tag,step)
  for(const j of [i-1,i+1]){
   const t=row[j]
   if(!t)continue
   const beforeSeed=t.seed??0
   inflictTag(b,side,j,1+plus,mark,clash,step)
   if(row[j]&&beforeSeed&&row[j].seed===beforeSeed)seedBurst(row,j)
  }
  return true
 }
 if(info.key==='crystal'){
  delete c.aura
  const key=side?'enemyShield':'shield'
  b[key]=(b[key]||0)+1
  record(b,side,i,'结晶 · 护盾 +1',tag,step)
  return true
 }

 delete c.aura
 let name=info.name,label=''
 switch(info.key){
  case 'overload':
   reactionHit(row,i-1,1+plus);reactionHit(row,i+1,1+plus)
   label='邻路 −'+(1+plus)
   break
  case 'electro':
   if(!side&&b.moon){
    name='月感电'
    const ripple=summon(b,37)
    if(ripple&&b.rippleTurn!==b.turn){ripple.uses++;b.rippleTurn=b.turn}
    const n=4+plus
    hurt(b,side,n,'雷');label='主将 −'+n
   }else{
    reactionHit(row,i-1,1+plus);reactionHit(row,i+1,1+plus)
    label='邻路 −'+(1+plus)
   }
   break
  case 'frozen':c.frozen=true;label='停攻一次';break
  case 'superconduct':
   for(let j=i-1;j<=i+1;j++)if(row[j])row[j].weakened=true
   label='攻击 −1'
   break
  case 'burning':
   c.burning=(c.burning||0)+2
   label='燃烧 +2'
   break
  case 'bloom':{
   const overflow=addCardCore(row,i,plus)
   label=overflow?'核溢出':'草原核 +1'
   break
  }
  case 'catalyze':{
   const extra=2+plus
   reactionHit(row,i,extra)
   label='追加 '+damage(c,extra)
   break
  }
  default:return false
 }
 record(b,side,i,name+' · '+label,tag,step)
 return true
}

// Side is the target row: 1 for the player and 0 for the opponent.
export function inflictTag(b,side,i,n,tag,clash,step=clash?side+1:0){
 const row=side?b.ours:b.theirs
 if(decided(b)||!n||!row[i])return 0
 const target=row[i],state=clash?.get(target)
 const mark=state?state.aura:target.aura
 const info=mark&&mark!==tag?reactionFor(mark,tag):null
 const plus=plusFor(b,side)
 let amount=n+(clash?0:bonus(b,side))
 if(info?.mult)amount=Math.floor(amount*info.mult)+plus
 const overflow=hit(row,i,amount)
 if(info?.mult){
  // The multiplier applies even when the hit is lethal; consuming the aura
  // is part of the same reaction. This is the one exception to "survive first".
  delete target.aura
  if(state)state.reacted=true
  record(b,side,i,info.name+' · '+info.brief,tag,step)
  if(row[i]?.seed)seedBurst(row,i)
  if(row[i])detonateCores(b,side,i,tag,step,plus)
  return overflow
 }
 if(!row[i]||!tag)return overflow
 if(state?.reacted){
  if(tag==='火'||tag==='雷')detonateCores(b,side,i,tag,step,plus)
  return overflow
 }
 if(info&&reaction(b,side,i,tag,mark,step,clash)){
  if(state)state.reacted=true
 }else if(tag!=='风'&&tag!=='岩'){
  target.aura=tag
 }
 // This is independent from the once-per-clash aura reaction. The core's
 // own use count is its limit.
 if(row[i]&&(tag==='火'||tag==='雷'))detonateCores(b,side,i,tag,step,plus)
 return overflow
}
export function inflict(b,side,i,n,source,clash,step=clash?side+1:0){
 return inflictTag(b,side,i,n,element(source),clash,step)
}

// Main generals can carry an aura too. They have no lane neighbours and no
// attack value, so only target-only effects apply to them. Water + Ice on a
// main never freezes it; the later element simply replaces the old aura.
function master(b,side){
 b.masterAura??=['',''];b.masterBurn??=[0,0];b.masterCores??=[[],[]]
 return {aura:b.masterAura[side]||'',burn:b.masterBurn[side]||0,cores:b.masterCores[side]||(b.masterCores[side]=[])}
}
// A shallow clone of a fight may share these arrays. Copy before the first
// write so a forecast or a one-ply look-ahead cannot change the live board.
function ownMasters(b){
 b.masterAura??=['',''];b.masterBurn??=[0,0];b.masterCores??=[[],[]]
 b.masterAura=b.masterAura.slice()
 b.masterBurn=b.masterBurn.slice()
 b.masterCores=b.masterCores.map(row=>row.slice())
}
function mainShield(b,side){
 const key=side?'enemyShield':'shield'
 b[key]=(b[key]||0)+1
}
function detonateMainCores(b,side,tag,step,plus){
 const m=master(b,side)
 if(!m.cores.length||(tag!=='火'&&tag!=='雷'))return false
 const count=m.cores.length,name=tag==='雷'?'超绽放':'烈绽放'
 for(let k=0;k<count;k++)hurt(b,side,2+plus,tag)
 const remain=m.cores.map(n=>n-1).filter(Boolean)
 b.masterCores[side]=remain
 record(b,side,-1,name+' · 核心 ×'+count,tag,step,true)
 return true
}
export function inflictMain(b,side,n,tag,step=0){
 if(decided(b)||!n||!tag||tag==='无')return hurt(b,side,n,tag)
 ownMasters(b)
 const m=master(b,side),plus=plusFor(b,side)
 let info=m.aura&&m.aura!==tag?reactionFor(m.aura,tag):null
 if(info?.key==='frozen')info=null
 let amount=n
 if(info?.mult)amount=Math.floor(amount*info.mult)+plus
 const dealt=hurt(b,side,amount,tag)
 if(decided(b))return dealt
 if(info?.mult){
  b.masterAura[side]=''
  record(b,side,-1,info.name+' · '+info.brief,tag,step,true)
 }else if(info){
  b.masterAura[side]=''
  let name=info.name,label=''
  switch(info.key){
   case 'electro':
    if(!side&&b.moon){
     name='月感电'
     const ripple=summon(b,37)
     if(ripple&&b.rippleTurn!==b.turn){ripple.uses++;b.rippleTurn=b.turn}
     const extra=4+plus
     hurt(b,side,extra,'雷');label='主将 −'+extra
    }else label='无邻路'
    break
   case 'overload':label='无邻路';break
   case 'superconduct':label='无邻路';break
   case 'swirl':label='无邻路';break
   case 'burning':b.masterBurn[side]=(b.masterBurn[side]||0)+2;label='燃烧 +2';break
   case 'bloom':{
    if(m.cores.length>=3){hurt(b,side,1+plus,'草');label='核溢出'}
    else{m.cores.push(2);label='草原核 +1'}
    break
   }
   case 'catalyze':{
    const extra=2+plus
    hurt(b,side,extra);label='追加 '+extra
    break
   }
   case 'crystal':mainShield(b,side);label='护盾 +1';break
   case 'frozen':break
   default:return dealt
  }
  record(b,side,-1,name+' · '+label,tag,step,true)
 }else if(tag!=='风'&&tag!=='岩'){
  b.masterAura[side]=tag
 }
 if(!decided(b)&&(tag==='火'||tag==='雷'))detonateMainCores(b,side,tag,step,plus)
 return dealt
}

// Burning is a delayed fire effect. Delayed and reaction damage does not
// attach an aura or start another aura reaction.
export function burnRound(b){
 ownMasters(b)
 for(const side of [0,1]){
  const row=side?b.ours:b.theirs,plus=plusFor(b,side)
  for(let i=0;i<4;i++){
   const c=row[i]
   if(!c?.burning)continue
   c.burning--
   if(!c.burning)delete c.burning
   reactionHit(row,i,1+plus)
   if(decided(b))return
  }
  if((b.masterBurn?.[side]||0)>0){
   b.masterBurn[side]--
   if(!b.masterBurn[side])delete b.masterBurn[side]
   hurt(b,side,1+plus,'火')
   if(decided(b))return
  }
 }
}

export function clearMarks(b){
 for(const c of [...b.ours,...b.theirs])if(c){
  delete c.aura;delete c.frozen;delete c.weakened;delete c.seed
  delete c.burning;delete c.cores
 }
 if(b.masterAura)b.masterAura=['','']
 if(b.masterBurn)b.masterBurn=[0,0]
 if(b.masterCores)b.masterCores=[[],[]]
}
export function copyField(b){
 const copy=c=>c&&{...c,...(c.cores?{cores:c.cores.slice()}:{})}
 return {...(b.pans?{pans:b.pans}:{}),ours:b.ours.map(copy),theirs:b.theirs.map(copy),summons:b.summons?.map(copy),reactions:[],log:null,
  ...(b.masterAura?{masterAura:b.masterAura.slice()}:{}),...(b.masterBurn?{masterBurn:b.masterBurn.slice()}:{}),...(b.masterCores?{masterCores:b.masterCores.map(x=>x.slice())}:{})}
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
   const dealt=inflictMain(b,side,out,element(c))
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
 if(b.nail||b.enemy>0||b.testing)volley(1)
 if(b.pans)stages.push(b.pans)
 lanes.forEach((lane,i)=>{lane.fell=!b.ours[i]})
 const echoes=afterClash(b,(i,n,c)=>inflict(b,0,i,n,c,null,3),inflictMain)
 if(b.pans)stages.push(b.pans)
 return {...changes(b,hp,enemy,pans),stages,lanes,echoes,fallen:allies-b.ours.filter(Boolean).length}
}
