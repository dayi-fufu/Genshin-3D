import {divines,divine,heal,hurt,bringGod,prepareGods,expireFields,summon,logEffect} from './divine.mjs'
import {combat,element,ink,inflict,inflictMain,burnRound,clearMarks,copyField} from './elements.mjs'
import {life,lifeEffects} from './life.mjs'
import {powerCards,powerEffects} from './powers.mjs'
import {tactics,reserveChoice,respond} from './tactics.mjs'
import {changes,limit,decided,margin} from './scale.mjs'
import {rivalFor,draft} from './rivals.mjs'
export {combat}
// Numeric ids are stable save keys and map to painted tiles in illustration.js.
export const cards = [
 // name, cost, power, life (0 = spell), ability, colour
 ['逐风旅人',1,2,1,'轻羽','#77dfca'],
 ['铸火匠',2,2,2,'突袭','#ffa560'],
 ['王城卫士',2,1,4,'坚守','#ffc469'],
 ['天星',4,4,5,'贯穿','#86c5ff'],
 ['报春人',3,2,4,'复苏','#b9ec85'],
 ['司雷使',3,3,2,'落雷','#c99afa'],
 ['霜刃',2,4,0,'斩击','#82e8ff'],
 ['掌心星',1,1,1,'引路','#9bf4d4'],
 ['裂隙刃',2,3,1,'追猎','#c3a8ff'],
 ['赤焰面具',4,3,5,'突袭','#ff8660'],
 ['遗迹核心',3,2,5,'坚守','#ffbf65'],
 ['寒渊面具',3,2,3,'霜缚','#83c9ff'],
 ['昨日之砂',2,2,3,'回溯','#ffdc92'],
 ['虚界方匣',2,6,0,'崩解','#ff8b65'],
 ['黄金之种',3,3,5,'繁生','#d3ff83'],
 ['归夜蝶',3,4,3,'引渡','#ff8093'],
 ['风车菊',1,1,2,'花信','#c7f98c'],
 ['百货行囊',2,2,2,'补给','#fcd18e'],
 ['炉心重锤',3,3,3,'锻火','#ff975a'],
 ['蔷薇雷书',3,2,3,'连锁','#dea1ff'],
 ['风印吊坠',2,1,3,'顺风','#88ffcb'],
 ['破浪之刃',2,4,0,'潮汐','#94dbff'],
 ['无主星河',3,3,4,'自由','#ffdf93'],
 ['噬隙幼兽',1,2,2,'蚀牙','#dca5ff'],
 ['嗜雷猎犬',2,3,3,'狂噬','#cc8aff'],
 ['空壳旗令',2,1,4,'净旗','#9de8e9'],
 ['霜落使徒',3,3,3,'噬霜','#96d7ff'],
 ['渊火咏唱',2,5,0,'灼蚀','#ff887d'],
 ['浸礼者',4,3,5,'涤罪','#edaafa'],
 ['空壳破阵',3,3,4,'裂甲','#cf9eff']
].map(([name,cost,atk,hp,skill,color],id)=>({id,name,cost,atk,hp,skill,color}))

cards.push(...divines)
for(const {id,name,tag,cost,atk,hp,skill} of [...life,...powerCards]){
 if(id!==cards.length)throw Error('卡牌编号冲突 '+name)
 cards.push({id,name,cost,atk,hp,skill,color:ink[tag]})
}
export const effects={
 ...lifeEffects,...powerEffects,
 ...Object.fromEntries(divines.map(c=>[c.skill,c.text])),
 轻羽:'只需 1 点星辉。适合突击空路。',
 突袭:'登场时，对正前方的敌军造成 1 点伤害。',
 坚守:'每次受到的伤害若大于 1，减免 1 点。',
 贯穿:'交锋时，超出敌军剩余生命的伤害打向对手。',
 复苏:'登场时，为己方主将恢复 3 点生命。',
 落雷:'登场时，对所有敌军各造成 1 点伤害。',
 斩击:'指定一名敌军，造成 {n} 点伤害。',
 引路:'由旅行者打出时，额外抽 1 张牌。',
 追猎:'攻击空路时，对主将额外造成 1 点伤害。',
 霜缚:'登场时，使正前方的敌军本回合无法攻击。',
 回溯:'登场时，返还 2 点星辉并抽 1 张牌。',
 崩解:'指定一名敌军，造成 {n} 点伤害，再对敌方主将造成 2 点伤害。',
 繁生:'登场时，所有其他友军获得 1 点攻击和 2 点生命。',
 引渡:'登场时，若正前方有敌军，直接消灭它。',
 花信:'登场时，为己方主将恢复 2 点生命。',
 补给:'登场时，抽 1 张牌，返还 1 点星辉。',
 锻火:'登场时，重击正前方的敌军，造成 2 点伤害。',
 连锁:'登场时，对正前方和相邻两路的敌军各造成 2 点伤害。',
 顺风:'登场时，相邻的友军各获得 1 点攻击。',
 潮汐:'对一名敌军造成 {n} 点伤害，再抽 1 张牌。',
 自由:'登场时，解除所有友军的冻结并使其攻击 +1。',
 蚀牙:'登场时，己方侵蚀 +1。',
 狂噬:'登场时，己方侵蚀 +2。',
 净旗:'消耗最多 2 层己方侵蚀，每层为主将恢复 2 点生命。',
 噬霜:'有至少 2 层己方侵蚀时消耗 2 层，攻击 +2 并冻结前方敌军。',
 灼蚀:'对一名敌军造成 {n} 点伤害。己方侵蚀 +2。',
 涤罪:'消耗最多 3 层己方侵蚀，每层对所有敌军造成 1 点伤害。',
 裂甲:'登场时，己方侵蚀 +1，对正前方敌军造成 1 点伤害。',
 木桩:'测试关卡专用。击败全部四路木桩即完成测试。'
}
export function describe(c,scaled=true){
 const text=effects[c.skill].replace('{n}',c.atk)
 if(!scaled&&['借风','瞬行'].includes(c.skill))return '本场没有入场等待，随从登场当回合即可攻击。'
 if(!scaled)return text
 if(c.id===32)return '落后至少 3 颗时，歌者为每个友方随从恢复 1 点生命并移走我方 1 颗结晶。其余情况召唤沙龙成员，对本路敌军造成 1 点水伤。均在交锋后触发 2 次。普世欢腾持续 2 回合，我方主将每次受伤或治疗积攒 1 点狂欢，下次伤害消耗全部层数，每层 +1。'
 if(c.id===35)return text.replace('以 2 点生命存活','移走结晶至只落后 6 颗')
 if(c.id===36)return text.replace('护盾先于生命扣除','护盾先于落晶结算')
 return text.replace(/为己方主将恢复 (\d+) 点生命/,'移走我方至多 $1 颗结晶').replace('每层为主将恢复 2 点生命','每层移走我方至多 2 颗结晶')
}
export const entry=(id,lv=0)=>({id,lv})
export function stats({id,lv=0}){
 const c=cards[id]
 return {...c,lv,atk:c.atk+(c.hp?Math.floor(lv/2):lv),hp:c.hp?c.hp+Math.ceil(lv/2):0}
}

// The ladder lacks city rewards. Soften the reinforcement on the same
// turn as the mandatory rotation, and announce the actual lineup.
const lawCycle=story=>[5,9,story?11:0,8]
export function lawRule(story){
 const names=lawCycle(story).map(id=>cards[id].name).join('、')
 return '第 2 回合起，'+names+'轮流备选。有守军可选黄金之种。每 4 回合轮转你的阵列，主将受 2 点伤害。'+(story?'':'借灯可拦下第 2 回合的司雷使。')
}

// The foe's formation is already visible before the player spends energy.
export const foes=[
 ['布兰琪','蒙德百货','蒙德城','citizens',15,[7,0,2,1,0,7],'开市','每回合最多派出一名随从。','货架上多了一副会自己洗牌的牌。赢了我，它就归你。'],
 ['瓦格纳','铁匠铺','蒙德城','smith',17,[2,0,1,2,10,1],'锻造','偶数回合，新登场的随从生命 +1。每 3 回合改派逐风旅人。','这花纹可不是打上去的。看，铜片背后还藏着一道星轨。'],
 ['水深渊法师','深渊教团','风龙废墟',11,19,[8,11,5,11,1,8],'水幕','偶数回合可选裂隙刃。','你在找那四枚印记？水面之下，倒映着早已沉没的国度。'],
 ['深渊咏者','渊火','层岩巨渊',9,20,[8,1,5,9,11,1],'渊火','第 3 回合起，每个奇数回合灼烧你的主将 2 点。偶数回合可选铸火匠。','牌上记录的是旧世界的名字。只要烧干净，就没有人再记得。'],
 ['伊斯塔露','时之执政','千风神殿','istaroth',22,[11,9,19,11,5,4],'回响','第 2、5、8… 回合可选逐风旅人，第 3、6、9… 回合可选铸火匠。','我把坎瑞亚最后一夜折成了牌。再走一次，你会留下谁？'],
 ['阿斯莫代','空之执政','悬星之门','asmoday',24,[11,9,19,3,5,9],'移界','每轮开始时，你的阵列右移一格。第 2、5、8… 回合可选司雷使，第 4、7、10… 回合可选赤焰面具。','国境可以封闭，记忆却总在缝隙间流动。守好你的每条路。'],
 ['莱茵多特','生之执政','黄金苗圃','rhinedottir',24,[9,4,19,5,8,3],'蔓生','每回合开始时，存活的敌军生命 +1。有守军可选黄金之种，偶数回合可选裂隙刃。','我从一张空白的牌里培育出了春天。你想带它去哪里？'],
 ['若娜瓦','死之执政','无名陵','ronova',25,[11,9,18,3,9,5],'挽歌','每次交锋后，若有你的随从阵亡，你的主将失去 1 点生命。偶数回合可选司雷使。','死去的人不必永远守城。让他们走，也是一种回答。'],
 ['天理','至高法则','天空岛','law',27,[9,11,19,3,11,5],'裁定',lawRule(false),'用九场胜利换回一座城的名字。旅行者，落下最后一张牌吧。']
].map(([name,title,place,face,hp,order,skill,rule,line],id)=>({id,name,title,place,face,hp,order,skill,rule,line}))

export function fresh(seed=Date.now()){
 return {version:1,seed:seed>>>0||1,stage:0,cycle:1,deck:[0,1,2,5,6,7,0,3,4,1].map(id=>entry(id)),
  archive:[],solved:[],locks:{},wins:0,losses:0,phase:'play',fight:null,muted:false,reduced:false}
}
function random(g){
 let x=g.seed
 x^=x<<13;x^=x>>>17;x^=x<<5
 g.seed=x>>>0
 return g.seed/4294967296
}
function shuffle(g,list){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){
  const j=Math.floor(random(g)*(i+1));[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export function note(b,text){
 b.log.unshift([b.turn,text])
 if(b.log.length>40)b.log.pop()
}
function draw(g,n){
 const b=g.fight
 for(let i=0;i<n&&b.hand.length<7;i++){
  if(!b.pile.length)b.pile=shuffle(g,g.deck)
  b.hand.push(b.pile.shift())
 }
}
export const opponent=g=>g.contract?.foe??foes[g.stage]
export function start(g,aid=false){
 const boss=opponent(g)
 const extra=Math.min(4,g.cycle-1)
 const max=15+(aid?4:0),target=boss.hp+extra*2
 g.phase='play'
 g.fight={turn:1,max,hp:max,target,enemy:target,mana:3,cap:3,hand:[],pile:[],ours:Array(4).fill(null),theirs:Array(4).fill(null),moves:1,log:[],wave:0,aid}
 const b=g.fight
 // A curated tutorial hand, then seeded shuffles with a cheap unit guarantee.
 if(!boss.nail&&!g.arena?.classic){
  b.pans=[[],[]];b.hp=b.max=b.enemy=b.target=limit
  if(aid)b.shield=4
  if(boss.seals)b.enemyShield=boss.seals
 }
 if(g.arena?.fullMana)b.mana=b.cap=5
 if(!g.arena&&!g.wins&&!g.losses)b.pile=g.deck.slice()
 else{
  b.pile=shuffle(g,g.deck)
  const j=b.pile.findIndex(c=>cards[c.id].cost<=2&&cards[c.id].hp)
  if(j>=5)[b.pile[0],b.pile[j]]=[b.pile[j],b.pile[0]]
 }
 draw(g,5)
 if(g.contract&&g.route==='create'){
  const sand=g.deck.find(c=>c.id===12)
  if(sand&&!b.hand.some(c=>c.id===12)){
   b.pile.splice(b.pile.findIndex(c=>c.id===12),1)
   b.hand.push(sand)
  }
  b.hourglass=true
 }
 b.rot=0;b.foeRot=0;b.purged=false
 if(boss.nail){
  b.nail=true;b.saved=[];b.convoy=boss.convoy.slice()
 }
 arrive(g)
 return g
}
function deploy(b,ours,i,c,g){
 const mine=ours?b.ours:b.theirs,other=ours?b.theirs:b.ours
 mine[i]=c
 if(b.pans&&!divine(c.id))c.arrived=b.turn
 if(ours)c.maxHp=c.hp
 const strike=(j,n)=>inflict(b,ours?0:1,j,n,c)
 const key=ours?'rot':'foeRot'
 const consume=n=>{const k=Math.min(b[key],n);b[key]-=k;return k}
 const shield=n=>{
  const field=ours?'shield':'enemyShield'
  b[field]=(b[field]||0)+n
 }
 const grow=(o,n)=>{
  if(!o||o===c)return
  o.maxHp=(o.maxHp??o.hp)+n;o.hp+=n
 }
 const has=tag=>mine.some(o=>o&&o!==c&&element(o)===tag)
 const mirror=3-i
 const freeze=j=>{if(other[j])other[j].frozen=true}
 const strikeKills=n=>{
  if(!other[i])return false
  strike(i,n)
  return !other[i]
 }
 if(ours&&divine(c.id))return bringGod(b,c,i,strike)
 switch(c.skill){
  case '蚀牙':b[key]++;break
  case '狂噬':b[key]+=2;break
  case '净旗':{
   const aid=consume(2)*2
   heal(b,aid,ours?1:0)
   break
  }
  case '噬霜':if(b[key]>=2){consume(2);c.atk+=2;if(other[i])other[i].frozen=true}break
  case '涤罪':{const n=consume(3);other.forEach((_,j)=>strike(j,n));break}
  case '裂甲':b[key]++;strike(i,1);break
  case '突袭':strike(i,1);break
  case '复苏':heal(b,3,ours?1:0);break
  case '落雷':other.forEach((_,j)=>strike(j,1));break
  case '霜缚':if(other[i])other[i].frozen=true;break
  case '回溯':if(ours){b.mana+=2;draw(g,1)}break
  case '引路':if(ours)draw(g,1);break
  case '繁生':mine.forEach(o=>{if(o&&o!==c){o.atk++;grow(o,2)}});break
  case '引渡':other[i]=null;break
  case '花信':heal(b,2,ours?1:0);break
  case '补给':draw(g,1);b.mana++;break
  case '锻火':strike(i,2);break
  case '连锁':for(let j=i-1;j<=i+1;j++)strike(j,2);break
  case '顺风':for(const j of [i-1,i+1])if(mine[j])mine[j].atk++;break
  case '自由':for(const o of mine)if(o){delete o.frozen;o.atk++}break
  case '清泉':heal(b,1,ours?1:0);break
  case '萌芽':grow(mine[i-1],1);grow(mine[i+1],1);break
  case '冰甲':if(other[i])other[i].frozen=true;shield(1);break
  case '繁茂':mine.forEach(o=>grow(o,2));break
  case '弧光':strike(i-1,1);strike(i+1,1);break
  case '护岩':shield(2);break
  case '熔爆':strike(i,3);break
  case '潮生':heal(b,2,ours?1:0);if(ours)draw(g,1);break
  case '寒潮':for(let j=i-1;j<=i+1;j++)if(other[j])other[j].frozen=true;break
  case '风卷':
   other.forEach((_,j)=>strike(j,1))
   for(const j of [i-1,i+1])if(mine[j])mine[j].atk++
   break
  case '岩柱':strike(i,2);shield(2);break
  case '共鸣':strike(i,mine.some(o=>o&&o!==c&&element(o)==='雷')?3:1);break
  case '旋流':for(let j=i-1;j<=i+1;j++)strike(j,1);break
  case '水镜':mine.forEach(o=>grow(o,1));if(ours)draw(g,1);break
  case '雷暴':other.forEach((_,j)=>strike(j,1));strike(i,1);break
  case '涌浪':strike(i,2);break
  case '镜霜':strike(i,2);freeze(i);break

  // Death rewards a confirmed defeat, including a kill from a reaction.
  case '锅巴':if(strikeKills(1)&&mine[i-1])mine[i-1].atk++;break
  case '焰硝':if(!other[i])c.atk++;break
  case '夜巡':if(has('火'))strike(i,1);break
  case '星移':if(strikeKills(1)&&ours)b.mana++;break
  case '蝶引':if(strikeKills(2))c.atk+=2;break
  case '狐雷':{
   const before=other.filter(Boolean).length
   for(let j=i-1;j<=i+1;j++)strike(j,1)
   if(ours&&before>other.filter(Boolean).length)draw(g,1)
   break
  }
  case '烬收':if(strikeKills(3))inflictMain(b,ours?0:1,1,'火');break
  case '断罪':if(other[i]?.hp<=3)strike(i,3);break

  case '水环':
   heal(b,1,ours?1:0)
   for(const o of [mine[i-1],mine[i+1]])if(o)o.hp=Math.min(o.maxHp??o.hp,o.hp+1)
   break
  case '飞叶':strike(i,1);break
  case '雨帘':strike(i,1);shield(1);break
  case '月桂':grow(mine[i-1],1);grow(mine[i+1],1);if(ours&&has('水'))draw(g,1);break
  case '丰穰':
   strike(i,1)
   if(has('草'))for(const o of mine)if(o&&o!==c){o.atk++;grow(o,1)}
   break
  case '花箭':strike(i,2);if(has('水')){strike(i-1,1);strike(i+1,1)}break
  case '海月':
   heal(b,2,ours?1:0)
   for(const o of mine)if(o&&o!==c)o.hp=Math.min(o.maxHp??o.hp,o.hp+2)
   break
  case '琢光':strike(i,1+mine.filter(o=>o&&o!==c&&['水','草'].includes(element(o))).length);break

  case '风试':if(other[i])strike(i,1);else if(ours)draw(g,1);break
  case '猫爪':if(other[i])freeze(i);else shield(1);break
  case '霜袭':strike(i,1);freeze(i);break
  // Remove only the arrival delay. A frozen unit still misses its attack.
  case '借风':for(const j of [i-1,i+1])if(mine[j]?.arrived===b.turn)delete mine[j].arrived;break
  case '瞬行':if(!other[i]||other[i].frozen)delete c.arrived;break
  case '霜华':freeze(i);strike(i-1,1);strike(i+1,1);break
  case '晨风':
   for(const o of mine)if(o){delete o.frozen;delete o.weakened}
   if(ours)draw(g,1)
   break
  case '霜灭':strike(i,other[i]?.frozen?4:2);freeze(i);break

  case '筑基':shield(1);break
  case '列阵':if(mine[mirror])mine[mirror].atk++;break
  case '护心':grow(mine[mirror],2);break
  case '璇玑':strike(i,b[ours?'shield':'enemyShield']?2:1);break
  case '对缀':strike(i,2);if(mine[mirror])strike(mirror,2);break
  case '阳华':shield(mine[mirror]?3:1);break
  case '破阵':if(mine[mirror])c.atk+=2;break
  case '晶炮':{
   if(!other[i])break
   const field=ours?'shield':'enemyShield',spent=Math.min(2,b[field]||0)
   if(spent){
    b[field]-=spent
    if(!b[field])delete b[field]
    logEffect(b,'晶炮 · 消耗 '+spent+' 点护盾')
   }
   strike(i,2+spent)
   break
  }
 }
}
// A scheduled unit spends the same deployment as the regular deck.
function special(g,t){
 const b=g.fight,boss=opponent(g),s=g.stage
 if(t===1)return
 if(boss.nail)return t>=9?24:t%2===0?23:undefined
 if(s===1&&t%3===0)return 0
 if(s===3&&!(t%2))return boss.abyss?23:1
 if(s===5&&t%3!==0)return !g.contract||boss.elite?(t%3===2?5:9):8
 if(s===7&&!(t%2))return !g.contract||boss.elite?5:8
 if(g.contract?.id==='font'&&t%4===2)return 11
 if([2,6].includes(s)&&!(t%2))return boss.abyss?23:8
 if(s===4&&t%3!==1)return t%3?0:1
 if(s===8&&(g.contract||!b.aid||t!==2))return lawCycle(g.contract)[(t-2)%4]
}
function recruit(id,g,t){
 const c=stats(entry(id)),level=Math.min(4,g.cycle-1)
 c.hp+=(g.stage===1&&!(t%2)||opponent(g).elite?1:0)+Math.ceil(level/2)
 c.atk+=Math.floor(level/3)
 return c
}
// Only pre-update arena journals can request the old multi-card wave.
function reinforcements(g,t){
 const scheduled=special(g,t)
 if(!g.arena?.legacy)return [scheduled]
 const wave=[null]
 if(t===1||scheduled!=null)wave.push(scheduled)
 if(opponent(g).elite>1&&t>=5&&t%2)wave.push(1)
 return wave
}
function planTable(g,t){
 if(g.contract?.id==='test')return
 const b=g.fight,r=rivalFor(g.stage,g.contract)
 if(b.queue.some(Boolean))return
 const strategy=tactics(g.stage,g.contract)
 const lanes=!g.stage&&t===1?[1,3,2,0]:shuffle(g,[0,1,2,3])
 lanes.sort((a,z)=>Number(!!b.theirs[a])-Number(!!b.theirs[z]))
 for(const ids of draft(b,r,t,()=>random(g))){
  const candidates=ids.map(id=>{
   const c=stats(entry(id))
   if(g.stage===1&&t%2===0)c.hp++
   return c
  })
  const rotate=g.stage===5||g.stage===8&&t%4===0
  const pick=strategy&&t>1?reserveChoice(b,lanes,candidates,rotate,deploy,r.rank===4?strategy:null):
   {lane:lanes[0],card:candidates[0]}
  lanes.splice(lanes.indexOf(pick.lane),1)
  b.queue[pick.lane]=pick.card
 }
}
function plan(g,t){
 if(g.contract?.id==='test')return
 if(g.fight.pans)return planTable(g,t)
 const b=g.fight,boss=opponent(g),s=g.stage,legacy=g.arena?.legacy
 // A blocked reserve keeps its original lane. No backlog builds behind it.
 if(!legacy&&b.queue.some(Boolean))return
 const strategy=tactics(s,g.contract)
 const lanes=(!s&&t===1)?[1,3,2,0]:shuffle(g,[0,1,2,3])
 const free=lanes.filter(i=>!b.queue[i])
 free.sort((a,z)=>Number(!!b.theirs[a])-Number(!!b.theirs[z]))
 for(const bonus of reinforcements(g,t)){
  if(!free.length)break
  const options=new Set()
  if(bonus!=null)options.add(bonus)
  if(bonus==null||strategy&&!legacy)options.add(boss.order[b.wave++%boss.order.length])
  // Golden Seed can protect surviving allies instead of adding a second unit.
  if(!legacy&&(s===6||s===8&&bonus!=null)&&b.theirs.some(Boolean))options.add(14)
  const candidates=Array.from(options,id=>recruit(id,g,t))
  const rotate=s===5||s===8&&t%4===0
  const lookAhead=!legacy&&s===8?strategy:null
  const {lane,card}=strategy&&t>1?reserveChoice(b,free,candidates,rotate,deploy,lookAhead):{lane:free[0],card:candidates[0]}
  free.splice(free.indexOf(lane),1)
  b.queue[lane]=card
 }
}
export function restoreQueue(g){
 const b=g.fight
 if(!b)return
 // Older saves predate team healing and tracked only current hit points.
 for(const c of b.ours)if(c&&c.maxHp==null)c.maxHp=Math.max(c.hp,stats(c).hp)
 if(b.queue)return
 Object.assign(b,{rot:0,foeRot:0,purged:false,queue:Array(4).fill(null)})
 if(g.phase==='play')plan(g,b.turn+1)
}
// Compare a single effect against its targets, after any lane rotation.
// Keep feedback out of saved state and deterministic replay inputs.
export function trackDamage(row){
 const hp=row.map(c=>c?.hp||0)
 return tag=>hp.flatMap((v,i)=>{
  const n=v-(row[i]?.hp||0)
  return n>0?[{i,n,tag,broken:!row[i]}]:[]
 })
}
function arrive(g,hits){
 const {stage:s,fight:b}=g,t=b.turn,boss=opponent(g)
 if(t===1){
  b.queue=Array(4).fill(null)
  plan(g,1)
 }else{
  if(s===5||(s===8&&t%4===0)){b.ours.unshift(b.ours.pop());note(b,'移界 · 我方阵列右移一格')}
  if(s===6)b.theirs.forEach(c=>{if(c)c.hp++})
  if(s===3&&t%2)inflictMain(b,1,2,'火')
  else if(s===8&&t%4===0)hurt(b,1,2,'无')
  if((s===3&&t%2)||(s===8&&t%4===0))note(b,boss.skill+' · 主将受击 2')
  if(boss.abyss&&!(t%3)){b.rot++;note(b,'裂隙蔓延 · 侵蚀 +1')}
  if(finish(g))return
 }
 const names=[],arrived=[]
 b.queue.forEach((c,i)=>{
  if(!c||b.theirs[i])return
  if(decided(b)||(!g.arena?.legacy&&arrived.length>=(b.pans?(t===1?3:2):1)))return
  arrived.push(i)
  const damage=hits&&trackDamage(b.ours)
  b.queue[i]=null;deploy(b,false,i,c,g)
  if(hits)hits.push(...damage(element(c)))
  names.push((i+1)+'路 '+c.name)
 })
 if(names.length)note(b,'敌方登场 · '+names.join('、'))
 if(finish(g))return
 const strategy=tactics(s,g.contract)
 if(strategy&&t>1){
  const damage=trackDamage(b.ours)
  b.orders=respond(b,strategy,arrived,!g.arena?.legacy&&s===8,tag=>hits.push(...damage(tag)))
  for(const line of b.orders)note(b,line)
  if(finish(g))return
 }
 if(!b.nail||t<b.convoy.length)plan(g,t+1)
}
// An independent slot keeps the starter deck, draws and seven-card cap intact.
export const GOD_SLOT=99
export const cardAt=(g,k)=>k===GOD_SLOT
 ?(!g.fight.divine&&divine(g.patron)?entry(g.patron):null):g.fight.hand[k]
export function legal(g,k){
 if(g.phase!=='play')return []
 const b=g.fight,v=cardAt(g,k)
 if(divine(v?.id)&&b.divine)return []
 if(!v||cards[v.id].cost>b.mana)return []
 const spell=!cards[v.id].hp
 return (spell?b.theirs:b.ours).flatMap((c,i)=>!!c===spell?[i]:[])
}
export function play(g,k,i){
 if(!legal(g,k).includes(i))return false
 const b=g.fight,c=stats(cardAt(g,k))
 if(k!==GOD_SLOT)b.hand.splice(k,1)
 b.reactions=[];b.mana-=c.cost
 if(c.hp)deploy(b,true,i,c,g)
 else{
  inflict(b,0,i,c.atk+(summon(b,31)?1:0),c)
  if(c.skill==='崩解')hurt(b,0,2)
  if(c.skill==='潮汐')draw(g,1)
  if(c.skill==='灼蚀')b.rot+=2
  if(c.skill==='余烬'&&!b.theirs[i])draw(g,1)
  if(c.skill==='追电'&&!b.theirs[i])for(const j of [i-1,i+1])inflict(b,0,j,1,c)
  if(c.skill==='润泽')heal(b,1)
  if(c.skill==='抽枝'&&b.ours.some(o=>o&&element(o)==='水'))draw(g,1)
  if(c.skill==='流转'){b.moves++;b.mana++}
  if(c.skill==='凝时')for(let j=i-1;j<=i+1;j++)if(b.theirs[j])b.theirs[j].frozen=true
  if(c.skill==='垒壁')b.shield=(b.shield||0)+1
  if(c.skill==='地鸣')inflict(b,0,3-i,2,c)
 }
 note(b,'我方'+(i+1)+'路 · '+c.name+'（'+c.skill+'）')
 finish(g)
 return true
}
export function rewind(g){
 const b=g.fight
 if(g.phase!=='play'||!b.hourglass)return false
 b.hourglass=false;b.mana=b.cap;b.moves=1;draw(g,1)
 note(b,'伊斯塔露 · 回满星辉，恢复调位并抽一张牌')
 return true
}
export function move(g,a,z){
 const b=g.fight
 if(g.phase!=='play'||!b.moves||(!b.wind&&b.mana<1)||a===z||![a,z].every(i=>Number.isInteger(i)&&i>=0&&i<4)||!b.ours[a])return false
 const other=b.ours[z]
 b.ours[z]=b.ours[a];b.ours[a]=other
 b.moves--;if(!b.wind)b.mana--
 note(b,(other?'换位':'移动')+' · '+(a+1)+'路 '+(other?'↔':'→')+' '+(z+1)+'路 · '+(b.wind?'风域免费':'星辉 −1'))
 return true
}
// Removing an own unit does not return it to hand or trigger a defeat. Field
// effects already created (for example a god's summons) remain in play.
export function retire(g,i){
 if(g.phase!=='play')return false
 const b=g.fight
 if(!Number.isInteger(i)||i<0||i>=4||!b.ours[i])return false
 const c=b.ours[i]
 b.ours[i]=null
 note(b,(i+1)+'路 · '+c.name+' 移出本局')
 finish(g)
 return true
}
export function forecast(g,strikes){
 const sim={...g.fight,...copyField(g.fight)}
 return {...settle(sim,g.stage,strikes),reactions:sim.reactions}
}
export const burn=rot=>Math.max(0,(rot||0)-2)
export const judgment=(b,give)=>Math.max(0,Math.floor(b.turn/2)-Math.floor((b.target-b.enemy+give)/4))
export function purge(g){
 const b=g.fight
 if(g.phase!=='play'||!b.rot||b.purged||b.mana<1)return false
 const layers=Math.min(2,b.rot)
 const healed=b.nail?Math.min(b.max-b.hp,layers*2):0
 b.mana--;b.rot-=layers;b.purged=true;heal(b,healed)
 note(b,'净化 · 侵蚀 −'+layers+(healed?' · 生命 +'+healed:''))
 return true
}
// The preview and live resolution must consume the same summons, shields
// and one-shot effects, including damage outside of direct combat.
function settle(b,stage,strikes){
 const hp=b.hp,enemy=b.enemy,pans=b.pans,result=combat(b,strikes)
 if(decided(b)||(!b.testing&&!b.nail&&b.enemy<=0)){
  logEffect(b,b.pans?'天平倾覆 · '+(b.hp<=0?'我方':'敌方')+'落败':'击破 · 敌方 −'+result.give)
  return result
 }
 if(stage===7&&result.fallen){hurt(b,1,1);logEffect(b,'挽歌 · 主将受击 1')}
 const backlash=burn(b.rot),scorch=b.nail?0:burn(b.foeRot)
 hurt(b,1,backlash);hurt(b,0,scorch)
 if(backlash||scorch)logEffect(b,'侵蚀反噬 · 我方 '+backlash+'　敌方 '+scorch)
 if(b.nail){
  result.blow=judgment(b,0)
  hurt(b,1,result.blow)
 }
 burnRound(b)
 if(b.pans)result.stages.push(b.pans)
 Object.assign(result,changes(b,hp,enemy,pans))
 expireFields(b)
 return result
}
export function pass(g){
 if(g.phase!=='play')return
 const b=g.fight
 b.reactions=[]
 delete b.orders
 const result=settle(b,g.stage)
 if(b.nail){
  const blow=result.blow
  b.saved.push(b.convoy[b.saved.length])
  note(b,'判罚 −'+blow+' · 已护送 '+b.saved.length+' 人')
  b.enemy=b.target
 }
 if(b.pans)note(b,'交锋 · 结晶变化　敌方 '+(result.give>0?'+':'')+result.give+'　我方 '+(result.take>0?'+':'')+result.take)
 else note(b,'交锋 · '+(b.nail?'削减钉势':'敌方 −')+result.give+'　我方 '+(result.take<0?'＋':'−')+Math.abs(result.take))
 if(finish(g))return result
 b.turn++;b.purged=false
 if(b.turn>12&&!b.testing){
  const damage=b.turn-12
  if(b.pans){
   if(margin(b)){
    const side=margin(b)>0?0:1
    hurt(b,side,damage);note(b,'星夜将尽 · '+(side?'我方':'敌方')+'承受 '+damage+' 点无元素伤害')
   }
  }else{hurt(b,1,damage);hurt(b,0,damage);note(b,'星夜将尽 · 双方生命 −'+damage)}
  if(finish(g))return result
 }
 b.cap=g.arena?.fullMana?5:Math.min(5,2+b.turn);b.mana=b.cap;b.moves=1
 prepareGods(b)
 const size=b.hand.length
 draw(g,g.arena?.legacy?2:1)
 if(!g.arena?.legacy)note(b,b.hand.length>size?'抽牌 · '+cards[b.hand.at(-1).id].name:'手牌已满 · 未抽牌')
 const hits=[]
 arrive(g,hits)
 if(hits.length)result.upkeepHits=hits
 return result
}
function finish(g){
 const b=g.fight
 if(b.testing){
  if(b.theirs.some(Boolean))return false
  clearMarks(b);g.wins++;g.phase='victory';return true
 }
 if(b.nail){
  if(b.hp>0&&b.saved.length<b.convoy.length)return false
  // An arriving enemy can cause lethal Electro-Charged before preparation.
  // Only completed volleys sent a cart through the gate.
  b.turn=b.saved.length
  clearMarks(b);g.phase='ruin';return true
 }
 if(b.hp>0&&b.enemy>0)return false
 clearMarks(b)
 if(b.hp<=0){g.phase='lost';g.losses++;return true}
 g.wins++
 if(g.contract){g.phase='victory';return true}
 g.phase='reward'
 const ids=shuffle(g,[8,9,10,11,0,1,2,3,4,5,6,7])
 const id=ids.find(id=>![...g.deck,...g.archive].some(e=>e.id===id))??ids[0]
 const seen=new Set()
 const upgrades=shuffle(g,g.deck.map((_,i)=>i)).filter(i=>{
  const c=g.deck[i],key=c.id+':'+c.lv
  if(c.lv>=4||seen.has(key))return false
  seen.add(key)
  return true
 })
 g.offers=[{id},...upgrades.slice(0,2).map(k=>({k}))]
 while(g.offers.length<3)g.offers.push({id:ids.find(id=>!g.offers.some(o=>o.id===id))})
 return true
}
export function prize(g,index){
 const offer=g.offers[index]
 if(offer.k!=null){
  const c=g.deck[offer.k]
  return entry(c.id,c.lv+1)
 }
 return entry(offer.id,Math.min(4,g.cycle-1))
}
export function claim(g,index){
 if(g.phase!=='reward'||!g.offers[index])return false
 const card=prize(g,index),k=g.offers[index].k
 if(k!=null)g.deck[k]=card
 else g.deck.push(card)
 delete g.offers
 g.phase=g.stage===foes.length-1?'ending':'camp'
 return true
}
export function advance(g){
 if(!['camp','ending'].includes(g.phase))return false
 if(g.phase==='ending'){g.cycle++;g.stage=0}
 else g.stage++
 start(g)
 return true
}
export function swap(g,active,i){
 if(!['camp','ending','lost'].includes(g.phase))return false
 const from=active?g.deck:g.archive,to=active?g.archive:g.deck
 if(!from[i]||active&&(from.length<=10||from.filter((c,j)=>j!==i&&cards[c.id].cost<=2&&cards[c.id].hp).length<2))return false
 to.push(from.splice(i,1)[0]);return true
}
export function discover(g,id){
 if(g.phase!=='play'||g.solved.includes(id)||id<0||id>3||g.stage<id*2&&g.cycle===1)return false
 const c=entry(id+12)
 g.solved.push(id);g.deck.push(c)
 g.fight.hand.push(c)
 note(g.fight,'秘藏入手 · '+cards[c.id].name)
 return true
}
