import {weigh,decided} from './scale.mjs'
// IDs are stable save keys. Clip order follows the supplied eight chapters.
export const divines=[
 ['玛薇卡','火神','火',4,5,'燔天之时','战意','#ff9661','登场获得 3 点战意。每回合准备时 +1，至多 6。攻击正前方随从时消耗全部战意，额外造成等量火伤。'],
 ['影','雷神','雷',4,5,'神变·恶曜开眼','恶曜','#d2a8ff','登场对前方造成 2 点雷伤。雷罚恶曜之眼在场时术法伤害 +1。交锋后对本路敌军造成 1 点雷伤，空路则打主将，共 3 次。'],
 ['芙宁娜','水神','水',3,6,'孤心沙龙','沙龙','#78d8ff','生命 ≥6 时，沙龙成员交锋后对前方造成 1 点水伤。否则众水的歌者为全队与主将各恢复 1 点。共 2 次。普世欢腾持续 2 回合，主将每次受伤或回血积攒 1 点狂欢，下次伤害消耗全部层数，每层 +1。'],
 ['纳西妲','草神','草',3,5,'所闻遍计','蕴种','#b7ea77','登场对前方造成 2 点草伤并施加蕴种印。若命中已有印记的敌人，向全体敌军传印一次。受反应伤害时，印记追加 1 点草伤，限 2 次。摩耶之殿持续 2 回合，我方反应伤害 +1。'],
 ['温迪','风神','风',3,5,'风神之诗','风域','#6aebcc','登场对前方造成 2 点风伤。本回合调位免费，次数 +1。暴风之眼在交锋后对前方造成 2 点风伤，再互换敌方第 1、4 路的随从，共 2 次。'],
 ['安娜丝塔夏','冰神','冰',3,6,'极星圣裁','慈爱','#bdeaff','登场施加慈爱，本局首次受到致命伤害时以 2 点生命存活。苍星圣冕在交锋后对所有敌军各造成 1 点冰伤，共 3 次。'],
 ['钟离','岩神','岩',4,6,'地心·磐礴','岩脊','#f3c373','登场对前方造成 3 点岩伤，主将获得 2 点玉璋护盾。岩脊在交锋后对前方造成 1 点岩伤，共 2 次。护盾先于生命扣除。'],
 ['哥伦比娅','月神','水',3,6,'她的乡愁','涟漪','#c4baff','登场对前方造成 2 点水伤。引力涟漪交锋后对前方造成 1 点水伤，共 2 次。月之领域持续 3 回合，我方感电转为月感电，伤害 +2。每回合首次月感电使涟漪次数 +1。']
].map(([name,title,tag,atk,hp,skill,short,color,text],i)=>({id:i+30,clip:i+1,cost:5,name,title,tag,atk,hp,skill,short,color,text}))
export const divine=id=>divines[id-30]
export const summonNames={31:'雷罚恶曜之眼',32:'沙龙成员',34:'暴风之眼',35:'苍星圣冕',36:'岩脊',37:'引力涟漪'}
export function logEffect(b,text){
 if(!b.log)return
 b.log.unshift([b.turn,text])
 if(b.log.length>40)b.log.pop()
}
export function heal(b,n,side=1){
 if(b.pans){
  if(decided(b)||n<=0||!b.pans[side].length)return 0
  const gain=-weigh(b,side,-n)
  if(side&&gain&&b.festival)b.fanfare=(b.fanfare||0)+1
  return gain
 }
 if(!side){
  const gain=Math.min(n,b.target-b.enemy)
  b.enemy+=gain
  return gain
 }
 const gain=Math.min(n,b.max-b.hp)
 if(gain<=0)return 0
 b.hp+=gain
 if(b.festival)b.fanfare=(b.fanfare||0)+1
 return gain
}
// All sources of damage to a commander, including upkeep and attrition,
// go through this gate. Only a real life change earns Fanfare.
export function hurt(b,side,n,tag){
 if(n<=0||decided(b))return 0
 const key=side?'hp':'enemy',shield=side?'shield':'enemyShield'
 const before=b[key],absorbed=Math.min(b[shield]||0,n)
 if(absorbed){
  b[shield]-=absorbed;n-=absorbed
  logEffect(b,(side?'我方':'敌方')+'护盾抵消 '+absorbed)
  if(!b[shield])delete b[shield]
 }
 if(!n)return 0
 if(b.pans)weigh(b,side,n,tag)
 else b[key]-=n
 if(side&&b.festival)b.fanfare=(b.fanfare||0)+1
 if(side&&b.hp<=0&&b.mercy){
  if(b.pans)weigh(b,1,b.hp-2)
  else b.hp=2
  delete b.mercy;b.mercyUsed=true
  logEffect(b,b.pans?'慈爱 · 移走结晶，保留 2 颗余量':'慈爱 · 抵挡致命伤，以 2 点生命存活')
 }
 return before-b[key]
}
export function bonus(b,side){
 if(side||!b.fanfare)return 0
 const n=b.fanfare
 delete b.fanfare
 logEffect(b,'狂欢 · 伤害 +'+n)
 return n
}
export function summon(b,id){return b.summons?.find(s=>s.id===id&&s.uses>0)}
export function bringGod(b,c,i,strike){
 const id=c.id
 b.divine=id
 function place(uses,singer=false){
  const list=b.summons??=[]
  list.push({id,i,uses,name:singer?'众水的歌者':summonNames[id],singer})
 }
 switch(id){
  case 30:c.fury=3;break
  case 31:strike(i,2);place(3);break
  case 32:place(2,b.hp<6);b.festival=2;break
  case 33:{
   b.temple=2
   const spread=b.theirs[i]?.seed
   if(spread)c.spread=true
   strike(i,2)
   b.theirs.forEach((t,j)=>{if(t&&(spread||i===j))t.seed=2})
   break
  }
  case 34:strike(i,2);b.wind=true;b.moves++;place(2);break
  case 35:if(!b.mercyUsed)b.mercy=true;place(3);break
  case 36:strike(i,3);b.shield=(b.shield||0)+2;place(2);break
  case 37:b.moon=3;place(2);strike(i,2);break
 }
}
export function prepareGods(b){
 for(const c of b.ours)if(c?.id===30)c.fury=Math.min(6,(c.fury||0)+1)
}
export function expireFields(b){
 for(const key of ['festival','temple','moon'])if(b[key]&&!--b[key])delete b[key]
 delete b.wind
}
// A summon guards its original lane even if its summoner moves or falls.
// Its final use can be extended by a lunar reaction on that very hit.
export function afterClash(b,strike,mainHurt){
 const hurtMain=mainHurt||((b,side,n,tag)=>hurt(b,side,n,tag))
 const events=[]
 if(!b.summons?.length)return events
 for(const s of b.summons){
  if(b.hp<=0||(!b.testing&&!b.nail&&b.enemy<=0))break
  const {id,i,name}=s
  const target=(j,n)=>{
   if(!b.theirs[j])return
   const hp=b.theirs[j].hp
   strike(j,n,{id})
   events.push({i:j,id,n:hp-(b.theirs[j]?.hp||0)})
  }
  if(s.singer){
   heal(b,1)
   for(const c of b.ours)if(c)c.hp=Math.min(c.maxHp??c.hp,c.hp+1)
   events.push({i,id,heal:true})
  }else if(id===35)b.theirs.forEach((_,j)=>target(j,1))
  else if(id===31&&!b.theirs[i]){
   const n=1+bonus(b,0);hurtMain(b,0,n,'雷');events.push({i,id,n,direct:true})
  }else target(i,id===34?2:1)
  if(id===34){
   const row=b.theirs,first=row[0]
   row[0]=row[3];row[3]=first
   events.push({i,id,swap:true})
  }
  s.uses--
  logEffect(b,name+' · '+(id===35?'全路':s.singer?'全队治疗':(i+1)+'路')+' · 剩余 '+s.uses+' 次')
 }
 b.summons=b.summons.filter(s=>s.uses>0)
 return events
}
export function statusList(b){
 const list=[]
 const add=(name,text,id=b.divine)=>list.push({name,text,id})
 if(b.shield)add(b.divine===36?'玉璋护盾':'护盾',b.shield+' 点',36)
 if(b.mercy)add('慈爱','可免死',35)
 if(b.fanfare)add('狂欢','下击 +'+b.fanfare,32)
 if(b.wind)add('风域','免费调位',34)
 if(b.festival)add('普世欢腾',b.festival+' 回合',32)
 if(b.temple)add('摩耶之殿',b.temple+' 回合',33)
 if(b.moon)add('月之领域',b.moon+' 回合',37)
 for(const s of b.summons||[])add(s.name,(s.singer?'全队':s.id===35?'全路':(s.i+1)+'路')+' · '+s.uses+' 次',s.id)
 b.ours.forEach((c,i)=>{if(c?.fury)add('战意',(i+1)+'路 · '+c.fury+'/6',30)})
 b.theirs.forEach((c,i)=>{if(c?.seed)add('蕴种印',(i+1)+'路 · '+c.seed+' 次',33)})
 return list
}
