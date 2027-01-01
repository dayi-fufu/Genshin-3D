import {alarm,assault,evacuation} from './exodus.mjs'
import {fresh as world,init} from './flow.js'
import {fresh,entry,foes,cards,start,restoreQueue,lawRule} from './duel/rules.mjs'
import {trial,collect,gifts} from './chain.mjs'
import {districts,goal,records,prepareField} from './field.mjs'
import {gods} from './chapters.js'
import {factions} from './duel/powers.mjs'

export const starters=[
 {name:'长风逐日',motto:'抢攻 · 追猎',text:'用低费随从抢占空路，让裂隙刃直击对手。',ids:[0,8,1,6,7,0,1,8,2,5],art:'horizon',fan:[1,0,8],hue:'#80e8d8'},
 {name:'磐岩守誓',motto:'坚守 · 复苏',text:'用卫士拦下攻势，再让天星打穿敌阵。',ids:[2,1,7,4,3,2,0,4,6,10],art:'sanctum',fan:[4,2,3],hue:'#ffce85'},
 {name:'霜雷织夜',motto:'霜缚 · 落雷',text:'冻结强敌，配合落雷与霜刃清空战线。',ids:[11,5,7,0,6,1,6,2,5,7],art:'moon',fan:[6,5,11],hue:'#ccaaff'},
 {name:'蚀夜行军',motto:'侵蚀 · 转化',text:'幼兽积攒侵蚀，交给使徒爆发或由浸礼者清场。',ids:[23,24,25,26,27,23,25,28,29,7],art:'fold',fan:[24,28,26],hue:'#ee99ff'},
 ...factions
]
export const firstFaction=starters.indexOf(factions[0])
// Poses lie on walkable ground in front of the original city residents.
export const guests={
 girl:{name:'芙萝拉',title:'花店店主',place:'集市 · 苹果摊',pose:[-2.61,8.85,-.077,.16],stage:0,card:16,face:'girl',order:[7,4,0,1,7],line:'让这朵花跟着你吧。等它在别处开花，就有人记得这座城。'},
 vendor:{name:'布兰琪',title:'蒙德百货',place:'集市 · 西摊',pose:[-2.48,8.57,1.14,.105],stage:0,card:17,face:'citizens',order:[7,0,1,2,4],line:'我只收一件东西做赌注。要是你赢了，就把大家的故事带出去。'},
 smith:{name:'瓦格纳',title:'铁匠',place:'熔铸厅',pose:[20.1,-4.33,.014,.083],stage:1,card:18,face:'smith',order:[2,1,0,10,1],line:'刚淬过火。挡住这柄锤，它就归你了。'},
 scholar:{name:'丽莎',title:'图书管理员',place:'书屋',pose:[-29.48,8.9,.925,.08],stage:2,card:19,face:'scholar',order:[7,5,11,0,1],line:'书页之间藏着一道雷光。想借走这本书，就来赢我一次。'},
 mother:{name:'玛乔丽',title:'纪念品商人',place:'泉庭 · 灯匠家',pose:[-19.08,-4.57,0,.08],stage:1,card:20,face:'citizens',order:[0,2,7,3,4],line:'打磨好的风之印能把远行者带回故乡。要试试吗？'}
}
export const retainers=[
 {name:'狂风之核',stage:2,face:11,order:[8,11,5,9,1],card:8,line:'风把钟声吹回了昨天。夺回铜摆砣，才能锁住崩落前的齿轮。'},
 {name:'深渊使徒',stage:3,face:11,order:[11,9,5,1,9],card:11,line:'两端相连，才叫一扇门。取回星轴，校准三道星门。'},
 {name:'兽境猎犬',stage:5,face:9,order:[11,9,19,11,8],card:9,line:'黄金留下的造物守在古树下。带走一束根须，才能让春天醒来。'},
 {name:'深渊咏者',stage:7,face:9,order:[9,11,18,5,9],card:10,line:'只有献上渡亡钱的人，才听得见最后一夜的遗言。'}
]
export const stationCards=[7,3,12,6,5,13,4,2,14,0,1,15]
export const winsInCity=g=>Object.keys(guests).filter(id=>g.cleared.includes(id)).length
export function campaign(seed){
 const s=world()
 s.journey={...fresh(seed),starter:null,deck:[],played:[],cleared:[],route:'',phase:'camp'}
 return s
}
export function restore(s){
 const g=s.journey
 if(!g)return
 g.played??=g.cleared.filter(id=>Object.hasOwn(guests,id))
 if(g.contract&&Object.hasOwn(guests,g.contract.id)&&!g.played.includes(g.contract.id))g.played.push(g.contract.id)
 restoreQueue(g)
 if(winsInCity(g)>=2)alarm(s)
}
export function chooseStarter(s,index){
 const g=s.journey
 if(g.starter!==null||!starters[index])return false
 g.starter=index;g.deck=starters[index].ids.map(id=>entry(id,Math.min(g.cycle-1,4)))
 return true
}
// The same decks, health and reinforcement rules are used at the practice table.
export function opponentData(id,i=0){
 if(Object.hasOwn(guests,id))return guests[id]
 if(id==='guard'+i)return {...retainers[i],title:gods[i]+'的眷属',place:districts[i],hp:[17,20,22,23][i]}
 if(id==='god'+i)return {stage:4+i,card:12+i,place:districts[i],elite:1+i,hp:[23,25,27,29][i]}
 if(id==='law')return {stage:8,card:22,hp:27}
}
export function encounter(s,id){
 const g=s.journey
 if(!g||g.starter===null||g.cleared.includes(id))return
 let kind,item='',i=s.done
 const data=opponentData(id,i)
 if(s.k==='kingdom'&&!Object.hasOwn(guests,id))return assault(s,id)
 if(s.k==='kingdom'&&Object.hasOwn(guests,id)){
  kind='城中牌手'

 }else if(s.k==='sanctuary'&&id==='guard'+i&&i<4&&goal(s.d).id==='key'+i){
  kind='执政眷属';item=records[i][3]
 }else if(s.k==='sanctuary'&&id==='god'+i&&s.d.stage===3*i+2&&s.d.won&&s.d.throne){
  kind='执政试炼';item=gifts[s.d.stage]
 }else if(id==='law'&&g.route==='defy'&&(s.k==='sanctuary'||s.k==='judge')){
  const seals=4-s.done
  kind='天理终局';item='自由之证'
  data.seals=seals
  data.line=seals?'你选择了让这座城自己书写明天。还有 '+seals+' 道执政封印，每道为我提供 1 点开局护盾。':'你连最后的封印都解开了。让我看看，凡人会如何书写明天。'
 }else return
 return {id,kind,foe:duelFoe(id,i,data),item,card:data.card}
}
export function duelFoe(id,i,data=opponentData(id,i)){
 const foe={...foes[data.stage],...data}
 if(id==='law')foe.rule=lawRule(true)
 if(id==='scholar')foe.skill='雷幕'
 if(id==='mother')foe.skill='风佑'
 if(id==='guard'+i)foe.skill=['暴风','激流','裂境','渊火'][i]
 if(foe.elite)foe.rule+='随从生命 +1。'
 if(id==='guard2')foe.rule='每轮开始时，你的阵列右移一格。从第 2 回合起，除 3 的倍数回合外，每轮可选裂隙刃。'
 if(id==='guard3')foe.rule='每次交锋后，若有你的随从阵亡，你的主将失去 1 点生命。偶数回合可选裂隙刃。'
 if(id==='guard1'){
  foe.rule='第 3 回合起，奇数回合对你的主将造成 2 点伤害。偶数回合可选铸火匠。'
 }
 return foe
}
export function challenge(s,id){
 const g=s.journey,duel=encounter(s,id)
 if(!duel||g.contract)return false
 if(Object.hasOwn(guests,id)&&!g.played.includes(id))g.played.push(id)
 if(id==='nail'){
  s.city=s.d;s.k='fall';s.d={...init('fall'),age:1.1}
 }
 g.contract=duel;g.stage=duel.foe.stage;start(g)
 return true
}
function leave(g){
 delete g.contract;g.fight=null;g.phase='camp'
}
export function retreat(s){
 const g=s.journey
 if(!g.contract||g.contract.id==='nail'||g.phase==='victory')return false
 leave(g);return true
}
export function grant(g,id){
 const existing=g.deck.filter(c=>c.id===id&&c.lv<4).sort((a,b)=>b.lv-a.lv)[0]
 if(existing){existing.lv++;return {...existing,upgrade:true}}
 const c=entry(id,Math.min(g.cycle-1,4))
 g.deck.push(c)
 return {...c,upgrade:false}
}
// The old physical pickup is the single point at which a puzzle pays out.
// Keep a chapter's last station active until its ruler has actually lost.
export function takePuzzle(s){
 const {d,journey:g}=s,n=d.stage
 if(s.k!=='sanctuary'||g.contract||!d.won||d.throne||n>=12||!g.cleared.includes('guard'+s.done))return
 const last=n%3===2
 if(last){
  d.throne=true
  if(!g.solved.includes(s.done))g.solved.push(s.done)
 }else if(!collect(d))return
 return {card:grant(g,stationCards[n]),item:last?'':gifts[n],last,n}
}
function chapter(s){
 const i=s.done
 if(!collect(s.d))return false
 delete s.d.throne
 s.log.push(i);s.visits.push(i)
 s.c=++s.done
 if(s.done===4){
  const past=s.d.past
  s.k=s.journey.route==='create'?'weave':'judge'
  s.d={...init(s.k),past}
 }
 return true
}
export function resolve(s){
 const g=s.journey,c=g.contract
 if(c?.id==='nail'){
  if(!evacuation(s))return
  leave(g);return {id:'nail'}
 }
 if(!c||g.phase!=='victory'||!encounter(s,c.id))return
 if(c.id.startsWith('god')&&!chapter(s))return
 if(c.id.startsWith('guard'))s.d.field.keys[s.done]=true

 if(c.id==='law')conclude(s,1)
 const reward={...c,card:grant(g,c.card)}
 g.cleared.push(c.id);leave(g)
 if(winsInCity(g)>=2)alarm(s)
 if(c.id==='god0'){
  // A single non-recursive fork save keeps both routes playable.
  const {fork, ...rest}=s
  s.fork=structuredClone(rest)
 }
 return reward
}
export function depart(s){
 if(s.k!=='fall'||!s.journey.rescue||s.journey.contract||s.d.age<12)return false
 s.k='sanctuary';s.d=trial();prepareField(s.d)
 return true
}
export function haven(s){
 if(s.k!=='end'||s.ending!==0||!s.journey.rescue)return false
 s.k='haven';s.d=init('haven')
 return true
}
// Town visits suspend the exact mechanism, including an unclaimed throne.
export function travel(s){
 const g=s.journey
 if(g.contract||!g.cleared.includes('gate')||branching(s)||s.k==='kingdom'&&!s.ring)return false
 if(s.k==='sanctuary'){
  s.ring=s.d;s.k='kingdom';s.d=s.city||init('kingdom');delete s.city
  delete s.d.siege
 }else if(s.k==='kingdom'&&s.ring){
  s.city=s.d;s.k='sanctuary';s.d=s.ring;delete s.ring
 }else return false
 return true
}
export function branching(s){
 return s.k==='sanctuary'&&s.done===1&&!s.journey.route&&!s.journey.contract
}
export function chooseRoute(s,route){
 if(!branching(s)||!['create','defy'].includes(route))return false
 s.journey.route=route
 return true
}
export function conclude(s,ending){
 s.ending=ending
 if(!s.ends.includes(ending))s.ends.push(ending)
 s.k='end';s.d=init('end');s.c=4
}
export function revisit(s){
 if(s.k!=='end'||!s.fork)return s
 const next={...structuredClone(s.fork),fork:s.fork,ends:s.ends}
 // Carry every card earned on a finished branch without duplicating the fork deck.
 // For each id, match the best copies to the original slots and shelve the surplus.
 const g=next.journey,a=s.journey
 for(const {id} of cards){
  const copies=[...a.deck,...a.archive].filter(c=>c.id===id).sort((x,y)=>y.lv-x.lv)
  const slots=[...g.deck,...g.archive].filter(c=>c.id===id).sort((x,y)=>y.lv-x.lv)
  copies.forEach((c,i)=>{
   if(slots[i])slots[i].lv=c.lv
   else g.archive.push({...c})
  })
 }
 if(a.rescue)g.rescue=structuredClone(a.rescue)
 g.wins=a.wins;g.losses=a.losses;g.muted=a.muted;g.reduced=a.reduced;g.patron=a.patron
 // A fork saved before the siege update has its own pre-migration journey.
 restore(next)
 return next
}
export function nextCycle(s){
 if(s.k!=='end')return s
 const next=campaign(),a=s.journey,g=next.journey
 // The chosen starting deck is always available, previous cards are in reserve.
 g.muted=a.muted;g.reduced=a.reduced;g.patron=a.patron
 g.cycle=a.cycle+1;g.archive=[...a.deck,...a.archive];g.wins=a.wins;g.losses=a.losses
 next.ends=s.ends
 return next
}
export function rewardName(g,id){
 const prev=g.deck.find(c=>c.id===id&&c.lv<4)
 return (prev?'强化':'获得')+'「'+cards[id].name+'」'
}
