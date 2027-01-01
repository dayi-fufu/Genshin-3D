import assert from 'node:assert/strict'
import {start,stats,fresh,entry,claim,advance,discover,pass,play,legal,foes,move,combat,prize,swap} from '../src/duel/rules.mjs'
import {initial,turn,light} from '../src/duel/locks.mjs'
import {hurt} from '../src/duel/divine.mjs'
import {auto} from './balance.mjs'
const rounds=[
 [0,0,0,1,1,2,2,2,2],
 [0,1,3,4,5,5,6,6,7,8],
 [0,2,3,4,7],
 [2,0,3,1,2]
]
for(let i=0;i<4;i++){
 const a=initial(i)
 rounds[i].forEach((j,k)=>assert.equal(turn(i,a,j),k===rounds[i].length-1,'puzzle '+i+' step '+k))
 if(i===1)assert.equal(light(a).length,9)
}
const unit=(id,lv)=>stats(entry(id,lv))
const g=start(fresh(179))
assert.deepEqual(g,start(fresh(179)))
assert.deepEqual(legal(g,4),[1,3])
assert(!play(g,4,0))
assert(play(g,1,1))
assert.equal(g.fight.theirs[1],null)
assert.equal(g.fight.mana,1)
assert(!play(g,0,1))
assert(move(g,1,0));assert.equal(g.fight.mana,0)
assert(!move(g,0,2))
assert(!play(g,1,2))
pass(g)
assert.equal(g.fight.mana,4)
assert.equal(g.fight.enemy,g.fight.target) // both sides are still forming up
assert.equal(g.fight.hp,g.fight.max)
assert.equal(g.fight.moves,1)
assert(!discover(g,1))
assert(discover(g,0))
assert(!discover(g,0))
const b=g.fight
assert(play(g,b.hand.length-1,2))
assert.equal(b.mana,4)
assert.equal(b.hand.length,6)
const test={ours:[unit(0),unit(3),null,unit(8)],theirs:[unit(0),unit(1),unit(8),null],hp:10,enemy:10}
assert.equal(combat(test).give,6)
assert.equal(test.hp,6)
assert.equal(test.ours[0].hp,1);assert.equal(test.theirs[0],null)
assert.equal(test.ours[1].hp,5)
b.ours=[unit(2),null,null,null];b.theirs=[unit(8,1),null,null,null]
combat(b);assert.equal(b.ours[0].hp,2)
b.hand=[entry(11),entry(14),entry(15),entry(13)];b.ours.fill(null);b.theirs=[unit(3),unit(10),unit(2),null]
b.mana=12
assert(play(g,0,0));assert(b.theirs[0].frozen)
assert(play(g,0,3));assert.equal(b.ours[0].atk,3);assert.equal(b.ours[0].hp,5)
assert(play(g,0,1));assert(!b.theirs[1])
hurt(b,0,6)
assert(play(g,0,2));assert(!b.theirs[2]);assert.equal(g.phase,'reward')
assert(!play(g,0,1));assert(!advance(g));assert(!swap(g,true,2))
const after=prize(g,1),up=g.offers[1].k
assert(claim(g,1));assert(!claim(g,1));assert.deepEqual(g.deck[up],after)
assert(swap(g,true,2));assert(!swap(g,true,2));assert(swap(g,false,0))
assert(advance(g))
hurt(g.fight,0,7);g.fight.ours[0]=unit(0)
g.fight.theirs=[null,unit(0),null,null]
pass(g);assert.equal(g.phase,'reward');assert.equal(g.fight.pans[1].length,0)
start(g,true);assert.equal(g.fight.shield,4)
assert.deepEqual(g.solved,[0])
for(const secrets of [false,true]){
 for(let i=1;i<=20;i++){
  let run=start(fresh(i*12483))
  for(let j=0;j<foes.length;j++){
   if(secrets&&!(j%2)&&j<8)assert(discover(run,j/2))
   auto(run)
   for(let r=0;run.phase==='lost'&&r<25;r++){start(run,true);auto(run)}
   assert.equal(run.phase,'reward')
   // Round-trip the pending choice and confirm a refresh cannot issue extra cards.
   run=JSON.parse(JSON.stringify(run))
   assert.equal(run.offers.length,3)
   assert(claim(run,i%3));assert(!claim(run,1))
   assert.equal(run.phase,j===8?'ending':'camp')
   const deck=structuredClone(run.deck)
   assert(advance(run))
   assert.deepEqual(run.deck,deck)
   assert.equal(run.fight.hp,8)
  }
  assert.equal(run.cycle,2);assert.equal(run.wins,9)
  assert.equal(run.solved.length,secrets?4:0)
 }
}
console.log('PASS: 4 puzzles, lane rules, powers, saving, 40 campaigns and cycle rollover')
