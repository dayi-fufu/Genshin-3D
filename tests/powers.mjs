import assert from 'node:assert/strict'
import {factions,factionFor,powerCards} from '../src/duel/powers.mjs'
import {start,fresh,cards,entry,stats,describe,legal,play,forecast,pass,move} from '../src/duel/rules.mjs'
import {catalog,pool,deckError,firstFaction,preset,restoreProfile,profile} from '../src/duel/arena.mjs'
import {element} from '../src/duel/elements.mjs'
import {hurt} from '../src/duel/divine.mjs'

assert.deepEqual(factions.map(f=>[f.name,f.tags]),[
 ['死之权能','火雷'],['生之权能','水草'],['时之权能','风冰'],['空之权能','岩']
])
assert.equal(firstFaction,4)
assert.deepEqual(powerCards.map(c=>c.id),Array.from({length:40},(_,i)=>i+73))
for(const key of ['name','art','skill'])assert.equal(new Set(powerCards.map(c=>c[key])).size,40)
for(const [i,f] of factions.entries()){
 const deck=preset(i+firstFaction)
 assert.equal(deckError(deck),'')
 assert.deepEqual(deck.map(c=>c.id),f.ids)
 assert.equal(deck.length,10)
 assert.equal(deck.filter(c=>!cards[c.id].hp).length,2)
 assert.deepEqual(catalog(0,f.key).slice(0,10).map(c=>c.id),f.ids)
 for(const filter of [0,1,2,3,4,5,'life']){
  const expected=catalog(filter).filter(c=>element(c)&&f.tags.includes(element(c)))
  assert.deepEqual(new Set(catalog(filter,f.key)),new Set(expected))
 }
 for(const c of deck)assert.equal(factionFor(element(c)),f)
 for(const tag of f.tags)assert.equal(deck.filter(c=>element(c)===tag).length,10/f.tags.length)
 const custom=deck.map(({id})=>entry(id,4))
 assert.deepEqual(restoreProfile({...profile(),deck:-1,custom}).custom,custom)
}
assert.equal(pool.filter(c=>factionFor(element(c))).length,87)
assert(!factionFor(element(entry(0))))

const unit=(id,hp=8)=>({...stats(entry(id)),hp,maxHp:hp})
function board(){
 const g=start(fresh(919)),b=g.fight
 b.theirs=Array.from({length:4},()=>unit(0))
 b.queue.fill(null);b.hand=[];b.mana=5
 return g
}
function put(g,id,i=1,lv=0){
 const b=g.fight
 b.hand.unshift(entry(id,lv))
 assert(play(g,0,i),cards[id].name)
 return b
}
function effect(id,hp=8,ally){
 const g=board()
 g.fight.theirs[1]=hp?unit(0,hp):null
 if(ally)g.fight.ours[2]=unit(ally)
 return put(g,id)
}
const lives=b=>b.theirs.map(c=>c?.hp||0)
for(const {id,tag,hp,cost,name} of powerCards){
 const g=board(),b=g.fight
 assert.equal(element({id}),tag)
 assert.equal(cards[id].name,name)
 assert(!describe(stats(entry(id,4))).includes('{n}'))
 assert.equal(legal(g,0).length,0)
 b.hand=[entry(id,4)]
 b.mana=cost-1
 assert.deepEqual(legal(g,0),[])
 b.mana=cost
 b.theirs[3]=null
 assert.deepEqual(legal(g,0),hp?[0,1,2,3]:[0,1,2])
 assert(play(g,0,1))
 if(hp)assert.equal(b.ours[1].id,id)
 else assert.equal(b.theirs[1]?.hp||0,8-stats(entry(id,4)).atk)
 const before=structuredClone(g),preview=forecast(g)
 assert.deepEqual(g,before)
 const outcome=pass(g)
 assert.equal(outcome.give,preview.give)
 assert.equal(outcome.take,preview.take)
}

// Empty lanes are not kills. Killing through a reaction still grants the perk.
{
 const g=board(),b=g.fight
 b.ours[0]=unit(74);b.theirs[1]=unit(0,1)
 put(g,73)
 assert.equal(b.ours[0].atk,2)
}
assert.equal(effect(75,0).ours[1].atk,3)
assert.equal(effect(75).ours[1].atk,2)
assert.equal(effect(74,8,73).theirs[1].hp,7)
assert.equal(effect(74).theirs[1].hp,8)
assert.equal(effect(76,1).mana,4)
assert.equal(effect(76,0).mana,3)
assert.equal(effect(77,0).ours[1].atk,2)
{
 const g=board()
 g.fight.theirs[1]=unit(0,3);g.fight.theirs[1].aura='冰'
 assert.equal(put(g,77).ours[1].atk,4)
}
assert.equal(effect(78,1).hand.length,1)
assert.deepEqual(effect(79,3).pans,[['火'],[]])
assert.deepEqual(effect(79,0).pans,[[],[]])
assert.equal(effect(80,4).theirs[1].hp,4)
assert.equal(effect(80,3).theirs[1],null)
assert.equal(effect(81,3).hand.length,1)
assert.deepEqual(lives(effect(82,3)),[7,0,7,8])

{
 const g=board(),b=g.fight
 hurt(b,1,2,'火')
 b.ours=[unit(84),null,unit(85),unit(86)]
 for(const o of b.ours)if(o)o.hp=5
 put(g,83)
 assert.deepEqual(b.ours.map(o=>o.hp),[6,1,6,5])
 assert.equal(b.pans[1].length,1)
}
assert.equal(effect(84).theirs[1].aura,'草')
assert.equal(effect(85).shield,1)
assert.equal(effect(86,8,83).hand.length,1)
assert.equal(effect(86).hand.length,0)
{
 const g=board(),b=g.fight
 b.theirs[1].aura='草'
 b.ours[0]=unit(84,2)
 put(g,87)
 assert.deepEqual(lives(b),[8,7,8,8])
 assert.deepEqual([b.ours[0].atk,b.ours[0].hp,b.ours[0].maxHp],[2,3,3])
 assert.equal(b.ours[1].atk,2)
}
// A 5-mana mixed deck can detonate a core and earn the spell's on-kill bonus.
{
 const g=board(),b=g.fight
 put(g,84)
 put(g,91)
 assert.deepEqual(b.theirs[1].cores,[2])
 assert.deepEqual(lives(b),[8,4,8,8])
 put(g,82)
 assert.equal(b.mana,0)
 assert.deepEqual(lives(b),[7,0,7,8])
}
assert.deepEqual(lives(effect(88,8,83)),[7,6,7,8])
assert.deepEqual(lives(effect(88)),[8,6,8,8])
{
 const g=board(),b=g.fight
 hurt(b,1,3,'火');b.ours[0]=unit(83,4);b.ours[0].hp=3
 put(g,89)
 assert.equal(b.ours[0].hp,4)
 assert.equal(b.pans[1].length,1)
 b.mana=2;put(g,91)
 assert.equal(b.pans[1].length,0)
}
assert.equal(effect(90,8,84).theirs[1].hp,6)
assert.equal(effect(90,8,73).theirs[1].hp,7)
assert.equal(effect(92,8,39).hand.length,1)

assert.equal(effect(93,0).hand.length,1)
assert.equal(effect(93).theirs[1].hp,7)
assert.equal(effect(94,0).shield,1)
assert(effect(94).theirs[1].frozen)
// Acting early does not thaw a frozen ally or grant a second attack.
{
 const g=board(),b=g.fight
 b.theirs.fill(null)
 put(g,94,0);put(g,95,2);b.ours[2].frozen=true
 put(g,96)
 assert.equal(b.ours[0].arrived,undefined)
 assert(b.ours[2].frozen)
 assert.equal(forecast(g).give,1)
 assert.equal(pass(g).give,1)
}
assert.equal(effect(97,0).ours[1].arrived,undefined)
assert.equal(effect(97).ours[1].arrived,1)
assert.deepEqual(lives(effect(98)),[7,8,7,8])
assert(effect(98).theirs[1].frozen)
{
 const g=board(),b=g.fight
 b.ours[0]={...unit(94),weakened:true,frozen:true}
 put(g,99)
 assert(!b.ours[0].weakened&&!b.ours[0].frozen)
 assert.equal(b.hand.length,1)
}
assert.equal(effect(100).theirs[1].hp,6)
{
 const g=board(),b=g.fight
 put(g,102)
 assert.deepEqual(b.theirs.map(c=>!!c.frozen),[true,true,true,false])
 b.mana=4;put(g,100)
 assert.equal(b.theirs[1].hp,2)
 assert(b.theirs[1].frozen)
}
{
 const g=board(),b=g.fight
 put(g,101)
 assert.deepEqual([b.moves,b.mana],[2,4])
 put(g,97,0)
 assert(move(g,0,1))
 assert.equal(b.moves,1)
}

assert.equal(effect(103).shield,1)
assert.equal(effect(104,8,103).ours[2].atk,2)
assert.equal(effect(105,8,103).ours[2].maxHp,10)
assert.equal(effect(106).theirs[1].hp,7)
assert.deepEqual(lives(effect(107,8,103)),[8,6,6,8])
assert.deepEqual(lives(effect(107)),[8,6,8,8])
assert.equal(effect(108,8,103).shield,3)
assert.equal(effect(108).shield,1)
assert.equal(effect(109,8,103).ours[1].atk,6)
assert.equal(effect(109).ours[1].atk,4)
{
 const g=board(),b=g.fight
 b.shield=3;b.theirs[1].aura='水'
 put(g,110)
 assert.equal(b.shield,2) // spends two, then gains one from Crystallize
 assert.equal(b.theirs[1].hp,4)
 b.theirs[0]=null;b.mana=4;put(g,110,0)
 assert.equal(b.shield,2)
}
assert.equal(effect(111).shield,1)
assert.deepEqual(lives(put(board(),112,3)),[6,8,8,5])
console.log('PASS four factions, 40 card effects, elemental filters and arrival timing')
