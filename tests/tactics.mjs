import assert from 'node:assert/strict'
import {fresh,start,pass,forecast,stats,entry,restoreQueue} from '../src/duel/rules.mjs'
import {tactics,respond,choices} from '../src/duel/tactics.mjs'

const unit=id=>stats(entry(id))
function table(stage=8){
 const g=start({...fresh(831),wins:3,stage,arena:{classic:true}}) // test pre-scale journals
 const b=g.fight
 b.ours.fill(null);b.theirs.fill(null);b.queue.fill(null);b.turn=2
 return g
}
for(const id of ['vendor','smith','mother','girl','scholar','nail']){
 assert.equal(tactics(2,{id}),null)
}
assert.equal(tactics(1),null)
assert.equal(tactics(1,{id:'pack'}).range,1)
assert.equal(choices(tactics(2),1),'')
assert.equal(choices(tactics(2),2),'水')
assert.equal(choices(tactics(2),3),'冰')
assert.equal(choices(tactics(8),2).length,4)
{
 const g=table()
 assert.deepEqual(start(g).fight.queue.filter(Boolean).map(c=>c.id),[14])
 assert.deepEqual(start(g,true).fight.queue.filter(Boolean).map(c=>c.id),[11])
 g.contract={id:'law',foe:{hp:33,order:[9,11,19]}}
 assert.equal(start(g,true).fight.queue.filter(Boolean).length,1)
}
{
 // A fragile pursuer loses to a first strike, but can take an open lane.
 const b=table(2).fight
 const blade=b.theirs[0]={...unit(8),aura:'冰'}
 b.ours[0]=unit(3)
 const locked=structuredClone(b)
 respond(locked,tactics(2),[0])
 assert.deepEqual(locked.theirs[0],blade)
 const lines=respond(b,tactics(2),[])
 assert.match(lines[0],/移动/)
 assert.equal(b.theirs[1],blade)
 assert.equal(b.theirs[1].aura,'冰')
 assert.equal(b.ours[0].aura,'水')
 assert.equal(b.mana,3);assert.equal(b.moves,1)
}
{
 const b=table().fight
 const blade=b.theirs[0]=unit(8),wall=b.theirs[1]=unit(10)
 b.ours[0]=unit(3);b.ours[1]=unit(7)
 const lines=respond(b,tactics(8),[])
 assert.match(lines[0],/换位/)
 assert.equal(b.theirs[0],wall);assert.equal(b.theirs[1],blade)
 assert.equal(b.ours[1],null)
}
{
 // Same aura, different health. Melt removes the first unit, but freezing
 // the second is the only way to prevent an otherwise lethal opening hit.
 for(const id of [4,3]){
  const b=table().fight
  b.enemy=1;b.ours[2]={...unit(id),aura:'冰'}
  Object.defineProperty(b,'hand',{get(){throw Error('read player hand')}})
  Object.defineProperty(b,'pile',{get(){throw Error('read future draws')}})
  respond(b,tactics(8),[])
  assert.equal(b.reactions.length,1)
  if(id===4){assert.match(b.reactions[0].text,/融化/);assert.equal(b.ours[2],null)}
  else{assert.match(b.reactions[0].text,/冻结/);assert(b.ours[2].frozen)}
 }
}
// Preserve an old multi-slot forecast on load and enter just one card.
// Against the sturdier defender the final opponent anticipates a player move.
for(const [id,reaction] of [[2,'感电'],[10,'超导']]){
 const g=table(),b=g.fight
 b.turn=1;b.ours[1]=unit(id);b.theirs[0]=unit(10)
 b.queue[0]=unit(11);b.queue[2]=unit(5)
 restoreQueue(g)
 const before=structuredClone(g)
 forecast(g);forecast(g)
 assert.deepEqual(g,before)
 const copy=JSON.parse(JSON.stringify(g))
 restoreQueue(copy)
 pass(copy);pass(g)
 assert.deepEqual(copy,g)
 assert.deepEqual(b.queue[0],unit(11))
 assert.equal(b.theirs[2].id,5)
 assert(b.reactions.some(e=>e.side===1&&e.text.includes(reaction)))
 assert.equal(b.mana,4);assert.equal(b.moves,1)
 assert(b.orders.length>0&&b.orders.length<=2)
 assert(b.orders.every(line=>b.log.some(([t,text])=>t===2&&text===line)))
}
{
 const g=table(0),b=g.fight
 b.queue[1]=unit(2);b.queue[3]=unit(0)
 pass(g)
 assert.equal(b.theirs[1].id,2)
 assert(!b.theirs[3])
 assert.deepEqual(b.queue.filter(Boolean),[unit(0)])
 pass(g)
 assert.equal(b.theirs[3].id,0)
 assert.equal(b.queue.filter(Boolean).length,1)
}
{
 const g=table(),b=g.fight
 b.hp=b.enemy=1;b.ours[1]=unit(7);b.theirs[0]=unit(8)
 b.queue[3]=unit(19)
 const expected=forecast(g)
 assert.equal(expected.take,0)
 const clash=pass(g)
 assert.equal(g.phase,'reward');assert.equal(clash.give,expected.give)
 assert.equal(b.hp,1);assert.equal(b.turn,2)
 assert.equal(b.orders,undefined)
}
console.log('PASS enemy tactics, public board, fixed reserves, priority and save replay')
