import assert from 'node:assert/strict'
import * as J from '../src/journey.mjs'
import {auto} from './balance.mjs'
import {start,pass,purge,entry,stats,play,fresh,restoreQueue,forecast} from '../src/duel/rules.mjs'
import {visitResident,people} from '../src/exodus.mjs'
import {survivors,reunion} from '../src/journey-ui.js'

function reload(s){
 const loaded=JSON.parse(JSON.stringify(s))
 J.restore(loaded)
 return loaded
}
{
 const g=start(fresh(18)),b=g.fight,i=b.queue.findIndex(Boolean)
 assert(i>=0)
 b.theirs[i]=stats(entry(2))
 const waiting=structuredClone(b.queue[i])
 pass(g)
 assert.deepEqual(b.queue.filter(Boolean),[waiting])
 assert.equal(b.hand.length,6)
 const copy=JSON.parse(JSON.stringify(g))
 restoreQueue(copy)
 for(const side of [copy,g]){
  side.fight.theirs[i]=null
  pass(side)
  assert.deepEqual(side.fight.theirs[i],{...waiting,arrived:3})
  assert.equal(side.fight.queue.filter(Boolean).length,1)
 }
 assert.deepEqual(copy,g)
 delete copy.fight.queue
 restoreQueue(copy)
 assert.equal(copy.fight.queue.length,4)
}
{
 const g=start(fresh(29)),b=g.fight
 b.hand=[entry(24),entry(23),entry(25)]
 assert(play(g,0,0));assert(play(g,0,1))
 assert.equal(b.rot,3)
 const hp=b.hp,loss=forecast(g).take
 assert(!purge(g))
 pass(g)
 assert.equal(b.hp,hp-loss);assert(loss>=1)
 const before=b.hp
 assert(play(g,0,2));assert.equal(b.rot,1)
 assert.equal(b.hp,Math.min(b.max,before+4))
 assert(purge(g));assert.equal(b.rot,0)
 b.rot=2;assert(!purge(g))
 pass(g);assert(purge(g))
}
{
 const old=J.campaign(9)
 J.chooseStarter(old,1)
 old.journey.cleared=['vendor','girl','gate','god0']
 delete old.journey.played
 old.k='sanctuary';old.done=1
 old.fork=structuredClone(old)
 J.conclude(old,1)
 const branch=J.revisit(reload(old))
 assert.deepEqual(branch.journey.played,['vendor','girl'])
 assert(J.chooseRoute(branch,'create'));assert(J.travel(branch))
 assert.equal(branch.k,'kingdom');assert(!branch.d.siege)
 assert(J.challenge(branch,'smith'))
 assert.deepEqual(branch.journey.played,['vendor','girl','smith'])
 assert(!branch.journey.rescue)
}
const s=J.campaign(1)
assert(J.chooseStarter(s,3))
assert(J.challenge(s,'scholar'))
assert(J.retreat(s))
for(const id of ['vendor','smith','pack','gate','fire','font']){
 assert(!J.encounter(s,'nail'))
 assert(J.challenge(s,id))
 const g=s.journey
 auto(g)
 for(let n=0;g.phase==='lost'&&n<10;n++)auto(start(g,true))
 assert(J.resolve(s))
}
assert(J.challenge(s,'nail'))
{
 const g=reload(s).journey,b=g.fight
 b.hp=8;b.rot=3
 assert(purge(g));assert.equal(b.hp,12);assert.equal(b.rot,1)
 assert(!purge(g));assert.equal(b.hp,12)
}
function run(mode){
 const branch=reload(s),g=branch.journey,b=g.fight
 assert(!J.retreat(branch))
 if(mode==='defend')auto(g)
 else{
  // Keep the player alive to exercise the absolute last round as well.
  if(mode==='ceiling')b.hp=1000
  while(g.phase==='play'&&b.turn<=12)pass(g)
 }
 assert.equal(g.phase,'ruin')
 assert.equal(b.saved.length,b.turn)
 assert.deepEqual(b.saved,b.convoy.slice(0,b.turn))
 assert(!J.depart(branch))
 assert(J.resolve(branch))
 assert(!J.depart(branch))
 branch.d.age=12;assert(J.depart(branch))
 assert.equal(branch.k,'sanctuary')
 const loaded=reload(branch),r=loaded.journey.rescue
 assert.deepEqual(r.saved,b.saved)
 assert.deepEqual(r.played,['scholar','vendor','smith'])
 assert.equal(r.saved[0],'scholar')
 assert(survivors(loaded).includes(people.scholar[4]))
 J.conclude(loaded,1);assert(!J.haven(loaded))
 J.conclude(loaded,0);assert(J.haven(loaded))
 const roster=survivors(loaded)
 for(const id of Object.keys(people)){
  const present=r.saved.includes(id)
  assert.equal(roster.includes('meet-'+id),present)
  assert.equal(visitResident(loaded,id),present)
  if(present&&people[id][4])assert.equal(reunion(loaded,id).includes(people[id][4]),r.played.includes(id))
 }
 assert.deepEqual(reload(loaded).journey.rescue.met.slice().sort(),r.saved.slice().sort())
 return r
}
const early=run('yield'),late=run('defend'),full=run('ceiling')
assert.equal(full.turns,12)
assert(early.turns<late.turns)
assert.deepEqual(early.saved,late.saved.slice(0,early.turns))
console.log('PASS reserve, rot, convoy, ruin, letters, reload, reunion. Same seed:',early.turns,late.turns,'; forced ceiling:',full.turns)
