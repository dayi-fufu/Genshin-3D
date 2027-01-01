import assert from 'node:assert/strict'
import {life,lifeTrial} from '../src/duel/life.mjs'
import {cards,describe,entry,stats,fresh,start,play,pass,forecast} from '../src/duel/rules.mjs'
import {divine,hurt} from '../src/duel/divine.mjs'
import {element} from '../src/duel/elements.mjs'
import {deckError,restoreProfile,profile,begin,takeAction,replay} from '../src/duel/arena.mjs'

assert.equal(life.length,35)
for(const key of ['name','id','art'])assert.equal(new Set(life.map(c=>c[key])).size,35)
const trial=lifeTrial.map(id=>entry(id))
assert.equal(deckError(trial),'')
assert.deepEqual(new Set(trial.map(element)),new Set('火水雷冰风岩草'))
for(const id of [30,37,cards.length,-1])assert(deckError([...trial,entry(id)]))
function table(id){
 const g=start(fresh(57)),b=g.fight
 b.ours.fill(null);b.theirs.fill(null);b.queue.fill(null)
 b.hand=[entry(id)];b.mana=5
 return g
}
for(const {id,tag,name,cost,atk,hp} of life){
 const g=table(id),b=g.fight
 assert.equal(cards[id].name,name)
 assert.equal(element(entry(id)),tag)
 assert(!divine(id))
 assert(describe(cards[id]).length>5)
 const p=profile()
 p.deck=-1;p.custom=[...trial,entry(id,4)]
 assert.equal(deckError(p.custom),'')
 assert.deepEqual(restoreProfile(p).custom,p.custom)
 assert(play(g,0,0))
 assert.equal(b.mana,5-cost+(cards[id].skill==='补给'?1:0),name)
 assert.equal(b.ours[0].hp,hp)
 assert.equal(forecast(g).give,0)
 pass(g)
 const n=atk+(['追猎','涌浪'].includes(cards[id].skill)?1:0)
 assert.equal(forecast(g).give,n)
 pass(g)
 assert.deepEqual(b.pans,[Array(n).fill(tag),[]])
}
// Compare lane effects, including the limits of splash and team bonuses.
function deploy(id,partner=38){
 const g=table(id),b=g.fight
 b.theirs=Array.from({length:4},()=>({...stats(entry(0)),hp:9}))
 b.ours=[stats(entry(partner)),null,stats(entry(0)),stats(entry(0))]
 hurt(b,1,3,'冰')
 assert(play(g,0,1))
 return b
}
const remaining=id=>deploy(id).theirs.map(c=>c.hp)
assert.deepEqual(remaining(54),[8,9,8,9])
assert.deepEqual(remaining(59),[9,6,9,9])
assert.deepEqual(remaining(67),[8,8,8,9])
assert.deepEqual(remaining(69),[8,7,8,8])
assert.deepEqual(remaining(71),[9,7,9,9])
assert.equal(deploy(66).theirs[1].hp,8)
assert.equal(deploy(66,40).theirs[1].hp,6)
assert.deepEqual(deploy(62).theirs.map(c=>!!c.frozen),[true,true,true,false])
assert.equal(deploy(57).shield,2)
assert.equal(deploy(64).shield,2)
assert.equal(deploy(64).theirs[1].hp,7)
assert.equal(deploy(48).shield,1)
assert(deploy(48).theirs[1].frozen)
assert(deploy(72).theirs[1].frozen)
assert.equal(deploy(72).theirs[1].hp,7)
assert.equal(deploy(39).pans[1].length,2)
assert.equal(deploy(60).pans[1].length,1)
assert.equal(deploy(60).hand.length,1)
assert.equal(deploy(68).hand.length,1)
assert.deepEqual(deploy(44).ours.map(c=>c.hp),[2,2,2,1])
assert.deepEqual(deploy(51).ours.map(c=>c.hp),[3,4,3,3])
assert.deepEqual(deploy(68).ours.map(c=>c.hp),[2,5,2,2])
assert.deepEqual(deploy(63).ours.map(c=>c.atk),[2,3,3,2])
assert.deepEqual(remaining(63),[8,8,8,8])
const p=profile()
p.deck=-1;p.seed='31415';p.custom=trial
const g=begin(p),index=g.fight.hand.findIndex(c=>cards[c.id].cost<=2)
assert(takeAction(p,g,'play',index,1))
assert(takeAction(p,g,'pass'))
const saved=restoreProfile(JSON.parse(JSON.stringify(p)))
assert.deepEqual(replay(saved,saved.match),g)
console.log('PASS 35 elementals, seven damage types, deployment abilities, deck validation and replay')
