import {starters,firstFaction,guests,retainers,duelFoe} from '../journey.mjs'
import {assaultIds,raidFoe} from '../exodus.mjs'
import {cards,entry,stats,fresh,start,play,move,retire,purge,pass,GOD_SLOT} from './rules.mjs'
import {divine} from './divine.mjs'
import {lifeIds} from './life.mjs'
import {element} from './elements.mjs'
import {factions,factionFor} from './powers.mjs'

export {starters,firstFaction}
export const arenaKey='court.arena.1'
export const TEST_ID='test'
export const TEST_DEFAULTS={hp:1000,atk:0}
// Older test journals kept one dummy in a chosen lane. Accept `lane` so those
// replays still work; new test games fill all four lanes.
export const validTest=t=>!!t&&Number.isInteger(t.hp)&&t.hp>=1&&t.hp<=999999&&Number.isInteger(t.atk)&&t.atk>=0&&t.atk<=99999&&(t.lane===undefined||Number.isInteger(t.lane)&&t.lane>=1&&t.lane<=4)
export const groups=[
 ['居民',Object.keys(guests)],
 ['深渊',assaultIds],
 ['眷属',retainers.map((_,i)=>'guard'+i)],
 ['四执政',retainers.map((_,i)=>'god'+i)],
 ['天理',['law']]
]
export const roster=Object.fromEntries(groups.flatMap(([kind,ids])=>ids.map((id,i)=>{
 const foe=kind==='深渊'?raidFoe(id):duelFoe(id,i)
 return [id,{id,kind,foe}]
})))
const testFoe={name:'训练木桩',title:'测试关卡',place:'四执训练场',face:'citizens',hp:15,order:[],skill:'木桩',rule:'四路各有一张木桩，不会增援、调位或施放元素击。击败全部木桩即可完成测试；天平差不会判负。',line:'把这儿当成你的训练场。想试什么，就尽管来吧。',stage:0}
roster[TEST_ID]={id:TEST_ID,kind:'测试',foe:testFoe}
export const pool=cards.filter(c=>!divine(c.id))
const playable=new Set(pool.map(c=>c.id))
export function catalog(filter,key){
 const faction=factions.find(f=>f.key===key)
 // Show the ten signature cards first, followed by compatible older cards.
 const list=faction?[...faction.ids.map(id=>cards[id]),...pool.filter(c=>
  !faction.ids.includes(c.id)&&factionFor(element(c))===faction)]:pool
 if(filter==='life')return list.filter(c=>lifeIds.has(c.id))
 if(filter===5)return list.filter(c=>!c.hp)
 return filter?list.filter(c=>c.cost===filter):list
}
export const preset=n=>starters[n].ids.map(id=>entry(id))
export const deckName=n=>starters[n]?.name||'自选牌组'
export function deckError(deck){
 if(!Array.isArray(deck)||deck.some(c=>!c||!playable.has(c.id)||!Number.isInteger(c.lv)||c.lv<0||c.lv>4))return '卡牌数据无效'
 if(deck.length<10)return '还差 '+(10-deck.length)+' 张牌'
 if(deck.length>20)return '最多携带 20 张牌'
 if(pool.some(c=>deck.filter(v=>v.id===c.id).length>2))return '同名卡最多 2 张'
 if(deck.filter(c=>cards[c.id].hp&&cards[c.id].cost<=2).length<2)return '至少需要 2 张费用不超过 2 的随从'
 return ''
}
export function profile(){
 return {version:1,foe:'girl',deck:0,custom:[],seed:'',fullMana:false,
  muted:false,reduced:false,skipVideo:false,match:null,past:[],test:{...TEST_DEFAULTS}}
}
export const validSeed=v=>/^[0-9]{1,10}$/.test(v)&&Number(v)>=1&&Number(v)<=4294967295
export const roll=()=>1+Math.floor(Math.random()*4294967295)
export function setupFor(p){
 const s={pace:3,foe:p.foe,deck:p.deck,cards:p.deck===-1?p.custom.map(c=>({...c})):preset(p.deck),
  seed:p.seed?Number(p.seed):roll(),fullMana:p.fullMana}
 if(p.foe===TEST_ID)s.test={...p.test}
 return s
}
const validSetup=s=>s&&typeof s.foe==='string'&&Object.hasOwn(roster,s.foe)&&Number.isInteger(s.deck)&&s.deck>=-1&&s.deck<starters.length
 &&validSeed(s.seed)&&!deckError(s.cards)&&typeof s.fullMana==='boolean'&&(s.foe!==TEST_ID||validTest(s.test))
export function restoreProfile(raw){
 const p=profile()
 if(raw?.version!==1)return p
 if(typeof raw.foe==='string'&&Object.hasOwn(roster,raw.foe))p.foe=raw.foe
 if(!deckError(raw.custom))p.custom=raw.custom
 if(Number.isInteger(raw.deck)&&(starters[raw.deck]||raw.deck===-1&&p.custom.length))p.deck=raw.deck
 if(validSeed(raw.seed))p.seed=String(raw.seed)
 if(raw.test&&validTest(raw.test))p.test={hp:raw.test.hp,atk:raw.test.atk}
 for(const k of ['muted','reduced','skipVideo','fullMana'])p[k]=raw[k]===true
 const valid=m=>validSetup(m?.setup)&&Array.isArray(m.actions)&&m.actions.length<1024&&m.actions.every(a=>
  Array.isArray(a)&&['pass','play','purge','move','retire'].includes(a[0])&&a.slice(1).every(Number.isInteger))
  &&Number.isInteger(m.undos)&&(!m.patron||Number.isInteger(m.patron)&&divine(m.patron))
 const scored=r=>r&&(!r.crystals||Array.isArray(r.crystals)&&r.crystals.length===2&&r.crystals.every(Number.isInteger))&&[r.turn,r.hp,r.enemy,r.played,r.moved,r.reactions?.[0],r.reactions?.[1]].every(Number.isInteger)
 if(Array.isArray(raw.past))p.past=raw.past.filter(m=>valid(m)&&scored(m.result)).slice(0,20)
 if(valid(raw.match))p.match=raw.match
 return p
}
export function preferences(p,g){
 g.reduced=p.reduced;g.muted=p.muted;g.arena.skipVideo=p.skipVideo
 return g
}
function opening(p,s){
 const g=fresh(s.seed)
 // Old journals contain hand indices, so their original draw and arrival
 // rates are part of the save format. All new starts use the current rules.
 g.arena={classic:s.pace!==3,legacy:s.pace==null,fullMana:s.fullMana,seed:s.seed,deck:s.deck,played:0,moved:0,reactions:[0,0]}
 g.deck=s.cards.map(c=>({...c}));g.contract=roster[s.foe];g.stage=g.contract.foe.stage
 const out=preferences(p,start(g))
 if(s.foe===TEST_ID)addTestDummies(out,s.test)
 return out
}
function addTestDummies(g,test){
 const b=g.fight
 b.theirs=Array(4).fill(null);b.queue=Array(4).fill(null)
 const lanes=Number.isInteger(test.lane)?[test.lane-1]:[0,1,2,3]
 for(const i of lanes){
  const c=stats(entry(10))
  c.name='训练木桩';c.cost=0;c.atk=test.atk;c.hp=test.hp;c.maxHp=test.hp;c.skill='木桩';c.arrived=b.turn
  b.theirs[i]=c
 }
 b.testing=true;g.arena.test=true
}
export function begin(p,s=setupFor(p)){
 if(!validSetup(s))throw Error('请检查对战设置')
 if(s.pace!==3)s={...s,pace:3}
 const g=opening(p,s)
 p.match={setup:s,actions:[],undos:0}
 return g
}

// Only successful commands enter the journal. Replaying the prefix restores the
// RNG, hidden pile, enemy decisions and summon timers along with the visible hand.
function apply(g,[kind,x,y,patron]){
 if(g.phase!=='play')return false
 let ok
 if(kind==='play'){
  if(x===GOD_SLOT)g.patron=patron
  ok=play(g,x,y)
  if(ok)g.arena.played++
 }else if(kind==='move'){
  ok=move(g,x,y)
  if(ok)g.arena.moved++
 }else if(kind==='retire')ok=retire(g,x)
 else if(kind==='purge')ok=purge(g)
 else if(kind==='pass')ok=pass(g)
 if(ok&&(kind==='play'||kind==='pass')){
  for(const r of g.fight.reactions||[])g.arena.reactions[r.side]++
 }
 return ok
}
export function replay(p,m,count=m.actions.length){
 const g=opening(p,m.setup)
 for(const a of m.actions.slice(0,count))if(!apply(g,a))throw Error('记录与当前规则不兼容')
 if(!g.fight.divine&&divine(m.patron)&&m===p.match)g.patron=m.patron
 return g
}
export function takeAction(p,g,kind,...args){
 const m=p.match
 if(!m)return false
 const a=[kind,...args]
 if(kind==='play'&&args[0]===GOD_SLOT)a.push(g.patron)
 const result=apply(g,a)
 if(!result)return false
 m.actions.push(a)
 if(g.phase!=='play'){
  const b=g.fight
  m.result={won:g.phase==='victory',turn:b.turn,hp:Math.max(0,b.hp),enemy:Math.max(0,b.enemy),god:b.divine,
   ...(b.pans?{crystals:b.pans.map(p=>p.length)}:{}),played:g.arena.played,moved:g.arena.moved,reactions:g.arena.reactions.slice()}
  p.past.unshift(m);p.past.length=Math.min(p.past.length,20)
  p.match=null
 }
 return result
}
export function undo(p){
 const m=p.match
 if(!m?.actions.length)return null
 const g=replay(p,m,m.actions.length-1)
 m.actions.pop();m.undos++
 return g
}
export function resumeAt(p,m,count){
 const g=replay(p,m,count)
 if(g.phase!=='play')return null
 p.match={setup:m.setup,actions:m.actions.slice(0,count),undos:m.undos+1,patron:g.patron}
 return g
}
