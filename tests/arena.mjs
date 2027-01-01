import assert from 'node:assert/strict'
import {starters,roster,profile,restoreProfile,preset,pool,deckError,validSeed,validTest,setupFor,begin,takeAction,undo,replay,resumeAt,TEST_DEFAULTS} from '../src/duel/arena.mjs'
import {GOD_SLOT,fresh,start,legal,entry,forecast,play,pass,stats} from '../src/duel/rules.mjs'
import {decided} from '../src/duel/scale.mjs'
import {divines} from '../src/duel/divine.mjs'
import {tactics} from '../src/duel/tactics.mjs'
import {best} from './balance.mjs'
import {practiceAction} from '../src/duel/practice.js'

const clone=p=>restoreProfile(JSON.parse(JSON.stringify(p)))
assert.equal(Object.keys(roster).length,19)
assert.equal(roster.test.id,'test')
assert.equal(pool.length,105)
assert.equal(roster.law.foe.hp,27)
for(const s of ['','-1',0,1.5,'1e3',4294967296])assert(!validSeed(s))
for(const s of ['1',4294967295])assert(validSeed(s))
for(const i of starters.keys())assert.equal(deckError(preset(i)),'')
assert(deckError(preset(0).slice(1)))
assert(deckError([...preset(0),entry(0)]))
assert(deckError([...preset(0),entry(31)]))
assert(deckError([...preset(0),entry(19,5)]))
assert(deckError([3,3,4,5,6,6,10,11,13,15].map(id=>entry(id))))
assert.deepEqual(restoreProfile({version:1,foe:'__proto__',deck:-1,seed:'x',custom:[{}]}),profile())
assert.deepEqual(start(fresh(52)).fight.hand.map(c=>c.id),[0,1,2,5,6])
{
 const p=profile()
 p.foe='test';p.deck=0;p.seed='2468';p.test={...TEST_DEFAULTS}
 assert.deepEqual(p.test,{hp:1000,atk:0})
 assert(validTest(p.test));assert(!validTest({...p.test,hp:0}));assert(!validTest({...p.test,atk:-1}))
 assert(validTest({...p.test,lane:3}));assert(!validTest({...p.test,lane:5}))
 assert.deepEqual(restoreProfile({...profile(),test:{hp:0}}).test,TEST_DEFAULTS)
 assert.deepEqual(restoreProfile({...profile(),test:{hp:1234,atk:5,lane:3}}).test,{hp:1234,atk:5})
 const g=begin(p,setupFor(p)),b=g.fight
 assert(b.testing);assert.deepEqual(b.queue,[null,null,null,null])
 assert.equal(b.theirs.filter(Boolean).length,4)
 assert(b.theirs.every(c=>c&&c.name==='训练木桩'&&c.hp===1000&&c.atk===0&&c.skill==='木桩'))
 assert.equal(new Set(b.theirs).size,4)
 pass(g)
 assert.equal(g.phase,'play');assert.equal(b.theirs.filter(Boolean).length,4);assert(b.theirs.every(c=>c&&c.hp===1000))
 assert.deepEqual(b.queue,[null,null,null,null])
 b.pans[0]=Array(8).fill('无');b.enemy=0
 assert.equal(decided(b),false)
 b.theirs.forEach(c=>{if(c)c.hp=1})
 b.hand=Array.from({length:4},()=>entry(6));b.mana=20;b.cap=5
 for(const lane of [0,1,2]){
  assert(play(g,0,lane));assert.equal(g.phase,'play');assert.equal(b.theirs[lane],null)
 }
 assert(play(g,0,3));assert.equal(g.phase,'victory');assert.equal(b.theirs.some(Boolean),false)
 const legacy=begin(p,{...setupFor(p),test:{hp:77,atk:3,lane:3}})
 assert.equal(legacy.fight.theirs.filter(Boolean).length,1)
 assert.equal(legacy.fight.theirs[2].hp,77);assert.equal(legacy.fight.theirs[2].atk,3)
}
const p=profile()
p.deck=-1;p.custom=preset(3);p.seed='52';p.fullMana=true
const g=begin(p)
assert.equal(g.fight.mana,5)
assert(!takeAction(p,g,'purge'))
assert(!takeAction(p,g,'move',1,0))
assert.equal(p.match.actions.length,0)
const i=g.fight.hand.findIndex(c=>[23,24,27].includes(c.id))
if(i>=0){
 assert(takeAction(p,g,'play',i,legal(g,i)[0]))
 assert(takeAction(p,g,'purge'))
 assert.deepEqual(replay(p,p.match),g)
}
{
 const p=profile();p.foe='girl';p.deck=0;p.seed='618'
 const g=begin(p),b=g.fight
 const k=b.hand.findIndex(v=>stats(v).hp)
 const lane=legal(g,k).find(i=>!b.ours[i])
 assert(k>=0&&lane!==undefined)
 assert(takeAction(p,g,'play',k,lane))
 const card=b.ours[lane],hand=b.hand.length,mana=b.mana,moves=b.moves
 assert.equal(g.arena.moved,0)
 assert(!takeAction(p,g,'retire',(lane+1)%4))
 assert(takeAction(p,g,'retire',lane))
 assert.equal(b.ours[lane],null);assert.equal(b.hand.length,hand)
 assert.equal(b.mana,mana);assert.equal(b.moves,moves);assert.equal(g.arena.moved,0)
 assert.deepEqual(p.match.actions.map(a=>a[0]),['play','retire'])
 assert.deepEqual(replay(p,p.match),g)
 assert.equal(p.match.result,undefined)
 assert.equal(undo(p).fight.ours[lane]?.id,card.id)
 assert.deepEqual(p.match.actions.map(a=>a[0]),['play'])
}
const snapshot=structuredClone(p.match.setup)
p.custom[0].lv=4
assert.deepEqual(p.match.setup,snapshot)
for(const god of divines){
 let g=begin(p)
 g.patron=p.match.patron=god.id
 const first=structuredClone(g)
 assert(takeAction(p,g,'play',GOD_SLOT,1))
 assert.deepEqual(replay(p,p.match),g)
 g=undo(p)
 assert.deepEqual(g,first)
 assert(takeAction(p,g,'play',GOD_SLOT,1))
 if(god.id===34)assert(takeAction(p,g,'move',1,0))
 const b=structuredClone(g)
 assert(takeAction(p,g,'pass'))
 assert.equal(g.fight.cap,5)
 const saved=clone(p)
 assert.deepEqual(replay(saved,saved.match),g)
 assert.deepEqual(undo(p),b)
}
// A saved game from before single draws addresses the fifth card on turn two.
{
 const p=profile(),old={setup:{foe:'girl',deck:0,cards:preset(0),seed:618,fullMana:false},
  actions:[['play',1,0],['play',2,1],['pass'],['play',4,3],['pass'],['pass']],undos:0}
 const end=replay(p,old)
 assert.equal(end.phase,'victory')
 assert.deepEqual([end.fight.turn,end.fight.hp,end.fight.enemy],[3,13,-2])
 const fresh=begin(p,old.setup)
 assert(!fresh.arena.legacy)
 assert.equal(old.setup.pace,undefined)
 assert(takeAction(p,fresh,'play',1,0))
 assert(takeAction(p,fresh,'play',2,1))
 assert(takeAction(p,fresh,'pass'))
 assert.equal(fresh.fight.hand.length,4)
}
let won=0,lost=0,actions=0,purges=0
const a=profile()
for(const [id,c] of Object.entries(roster)){
 if(id==='test')continue
 assert.equal(!!tactics(c.foe.stage,c),c.kind!=='居民')
 for(const deck of starters.keys()){
  Object.assign(a,{foe:id,deck,seed:String(10705+deck)})
  const state=begin(a),opening=structuredClone(state)
  assert.equal(state.fight.cap,3)
  assert.equal(state.fight.hand.length,5)
  assert.equal(state.fight.theirs.filter(Boolean).length,['四执政','天理'].includes(c.kind)?3:2)
  assert.equal(state.fight.queue.filter(Boolean).length,1)
  assert.equal(state.fight.target,8)
  assert.deepEqual(state.fight.pans,[[],[]])
  assert.deepEqual(replay(a,a.match),opening)
  while(state.phase==='play'){
   const action=best(state)||['pass']
   const prev=structuredClone(state)
   forecast(state)
   assert.deepEqual(state,prev)
   assert(takeAction(a,state,...action))
   actions++
   if(action[0]==='purge')purges++
   assert.equal(state.fight.cap,Math.min(5,state.fight.turn+2))
   const b=state.fight
   assert(b.queue.filter(Boolean).length<=2)
   assert.equal(b.hp,8+b.pans[0].length-b.pans[1].length)
   assert.equal(b.hp+b.enemy,16)
   if(action[0]==='pass'&&state.phase==='play'){
    assert.equal(b.hand.length,Math.min(7,prev.fight.hand.length+1))
    assert(b.theirs.filter(Boolean).length<=prev.fight.theirs.filter(Boolean).length+2)
    const arrivals=b.log.filter(([t,s])=>t===b.turn&&s.startsWith('敌方登场'))
    assert(arrivals.length<=1&&arrivals.every(([,s])=>s.split('、').length<=2))
   }
   if(state.phase==='play'){
    assert(a.match.actions.length<120)
    const saved=clone(a)
    assert.deepEqual(replay(saved,saved.match),state)
    assert.deepEqual(undo(saved),prev)
   }
  }
  const m=a.past[0]
  assert.deepEqual(m.result.crystals,state.fight.pans.map(row=>row.length))
  assert(Math.abs(m.result.crystals[0]-m.result.crystals[1])>=8)
  assert.equal(a.match,null)
  assert(!takeAction(a,state,'pass'))
  assert.equal(a.past[0],m)
  assert.deepEqual(replay(a,m),state)
  assert.deepEqual(replay(a,m,0),opening)
  const saved=clone(a)
  const fork=resumeAt(saved,m,m.actions.length-1)
  assert.equal(fork.phase,'play')
  assert(takeAction(saved,fork,...m.actions.at(-1)))
  assert.deepEqual(fork,state)
  if(m.result.won)won++;else lost++
 }
}
assert.equal(a.past.length,20)
assert(won&&lost&&purges)
const ui={p:a,page:'history'}
const same=practiceAction(ui,a,'repeat','1')
assert.deepEqual(same,replay(a,a.past[1],0))
const pending=structuredClone(a.match)
practiceAction(ui,same,'repeat','0')
assert(ui.pending)
practiceAction(ui,same,'cancel')
assert.deepEqual(a.match,pending)
console.log('Arena: 18 opponents × '+starters.length+' presets,',won,'wins,',lost,'losses,',actions,'actions replayed and checked')
