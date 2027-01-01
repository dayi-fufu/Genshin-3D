import assert from 'node:assert/strict'
import {Mesh,Vector3} from 'three'
import {stone,colors,seat,landingPose,fall} from '../src/duel/crystal.js'
import {entry,stats,fresh,start,pass,play,forecast,GOD_SLOT,combat} from '../src/duel/rules.mjs'
import {facets,margin,decided,drops} from '../src/duel/scale.mjs'
import {heal,hurt} from '../src/duel/divine.mjs'
import {inflict} from '../src/duel/elements.mjs'
import {rivalFor,draft} from '../src/duel/rivals.mjs'
import {roster,profile,begin,replay,preset} from '../src/duel/arena.mjs'

{
 const points=stone.getAttribute('position'),edges=new Set(),vertices=new Set()
 assert.equal(points.count,8*3)
 for(let i=0;i<points.count;i++){
  const a=new Vector3().fromBufferAttribute(points,i)
  const b=new Vector3().fromBufferAttribute(points,i%3===2?i-2:i+1)
  assert(Math.abs(a.distanceToSquared(b)-2)<1e-6)
  vertices.add(a.toArray().join())
  edges.add([a.toArray().join(),b.toArray().join()].sort().join('/'))
 }
 assert.equal(vertices.size,6)
 assert.equal(edges.size,12)
 assert.deepEqual(Object.keys(colors),Object.keys(facets))
 const gem=new Mesh(stone,colors.火)
 for(const count of [1,5,9,10,16,25,40]){
  const spots=new Set()
  for(let i=0;i<count;i++){
   seat(gem,i,count)
   spots.add(gem.position.toArray().join())
   const pose=landingPose(gem)
   assert(pose.y>=pose.radius && Math.hypot(pose.x,pose.z)+pose.radius<.7)
   for(const k of [0,.35,.7,1]){
    fall(gem,pose,k)
    assert(gem.scale.x>0&&gem.scale.x===gem.scale.y&&gem.scale.y===gem.scale.z)
   }
   const end=landingPose(gem)
   for(const key in end)assert(Math.abs(end[key]-pose[key])<1e-6)
  }
  assert.equal(spots.size,count)
 }
}

const unit=id=>stats(entry(id))
function table(){
 const g=start(fresh(89)),b=g.fight
 b.ours.fill(null);b.theirs.fill(null);b.queue.fill(null)
 return g
}
{
 const g=table(),b=g.fight,strikes=[]
 b.ours=[unit(1),unit(2),null,unit(5)]
 b.theirs=[null,unit(3),unit(11),null]
 b.enemyShield=1
 const before=structuredClone(b)
 const preview=forecast(g,strikes)
 assert.deepEqual(before,b)
 assert.deepEqual(strikes.map(({side,i})=>[side,i]),[[0,0],[0,1],[0,3],[1,1],[1,2]])
 const result=pass(g)
 assert.deepEqual(result.stages,preview.stages)
 assert.deepEqual(drops(before.pans,result.stages),[
  {side:0,tag:'火'},...Array(3).fill({side:0,tag:'雷'}),...Array(2).fill({side:1,tag:'冰'})
 ])
}
{
 const g=table(),b=g.fight,strikes=[]
 b.ours=[{...unit(1),frozen:true},unit(1),null,{...unit(2),arrived:b.turn}]
 b.theirs=[null,{...unit(3),aura:'雷'},unit(7),null]
 forecast(g,strikes)
 assert.deepEqual(strikes.map(s=>s.i),[1,1])
 assert.deepEqual(strikes[0].hits.map(h=>[h.i,h.broken]),[[1,false],[2,true]])
}
for(const [id,tag] of [[0,'无'],[1,'火'],[28,'水'],[5,'雷'],[11,'冰'],[34,'风'],[33,'草'],[36,'岩']]){
 const g=table(),b=g.fight
 b.ours[0]=unit(id);b.theirs[2]=unit(id)
 const before=structuredClone(b)
 const preview=forecast(g)
 assert.deepEqual(b,before)
 const result=pass(g)
 assert.deepEqual({...result,reactions:b.reactions},preview)
 assert.equal(result.take,result.give)
 assert.deepEqual(b.pans,[0,1].map(()=>Array(unit(id).atk).fill(tag)))
 assert.equal(margin(b),0)
 assert(!decided(b))
}
{
 const g=table(),b=g.fight
 b.shield=2;b.enemyShield=1
 assert.equal(hurt(b,1,4,'火'),2)
 assert.equal(hurt(b,0,1,'水'),0)
 assert.deepEqual(b.pans,[[],['火','火']])
 hurt(b,1,1,'冰');hurt(b,0,5,'草')
 assert.equal(heal(b,2),2)
 assert.deepEqual(b.pans[1],['火'])
 assert.equal(heal(b,4),1)
 assert.equal(heal(b,1),0)
 assert.equal(heal(b,1,0),1)
 assert.equal(margin(b),4)
}
{
 const g=table(),b=g.fight
 b.hand=[entry(1)]
 assert(play(g,0,0))
 assert.equal(forecast(g).give,0)
 assert.equal(pass(g).give,0)
 assert.equal(forecast(g).give,2)
 hurt(b,1,7);assert.equal(g.phase,'play')
 b.theirs[1]=unit(5)
 const {take,give}=pass(g)
 assert.equal(take,3);assert.equal(give,2)
 assert.equal(margin(b),-8);assert.equal(g.phase,'lost')
}
{
 // An eight-stone advantage is decisive even when neither pan is empty.
 const g=table(),b=g.fight
 hurt(b,1,3);hurt(b,0,7);hurt(b,0,3)
 assert(!decided(b))
 b.ours[0]=unit(7);b.theirs[1]=unit(3);b.rot=8
 assert.equal(forecast(g).take,0)
 pass(g)
 assert.equal(g.phase,'reward')
 assert.equal(margin(b),8)
 assert.deepEqual(b.pans[1],['无','无','无'])
}
{
 const g=table(),b=g.fight
 b.ours[2]={...unit(3),aura:'雷'}
 inflict(b,1,2,1,unit(28))
 assert.deepEqual(b.pans[1],[])
 b.theirs[0]={...unit(9),aura:'草'}
 inflict(b,0,0,1,unit(1))
 assert.deepEqual(b.pans[0],[]);assert.equal(b.theirs[0].burning,2)
 b.moon=3;b.theirs[0].aura='水'
 inflict(b,0,0,1,unit(5))
 assert.deepEqual(b.pans[0],['雷','雷','雷','雷'])
}
{
 const g=table(),b=g.fight
 g.patron=35;b.mana=5
 assert(play(g,GOD_SLOT,0));assert.equal(forecast(g).give,3)
 hurt(b,1,10,'冰')
 assert.equal(margin(b),-6);assert(!b.mercy);assert(!decided(b))
 hurt(b,1,2);assert(decided(b))
}
{
 const g=table(),b=g.fight
 g.patron=31;b.mana=5
 assert(play(g,GOD_SLOT,2));b.ours.fill(null)
 combat(b)
 assert.deepEqual(b.pans[0],['雷'])
}
{
 const g=table(),b=g.fight
 hurt(b,0,7);hurt(b,1,2);hurt(b,0,2)
 b.hand=[entry(16)]
 assert(play(g,0,2))
 assert.equal(g.phase,'reward')
 assert.equal(b.pans[1].length,0)
}
const decks=new Set()
for(const c of Object.values(roster)){
 if(c.id==='test')continue
 const r=rivalFor(c.foe.stage,c),b=table().fight
 decks.add(JSON.stringify([r.open,r.early,r.mid,r.late]))
 assert(r.open.every(id=>unit(id).cost<=2))
 assert.deepEqual(draft(b,r,1,()=>0).flat(),r.open)
 assert.equal(draft(b,r,2,()=>0).length,1)
 const next=draft(b,r,3,()=>0)
 assert.equal(next.length,2)
 assert(next[0].every(id=>r.mid.includes(id)))
 assert(r.early.includes(next[1][0]))
 assert.equal(draft(b,r,4,()=>0).length,1)
 const late=draft(b,r,5,()=>.99)
 assert.equal(late.length,1)
 assert(late[0].every(id=>r.late.includes(id)))
}
assert.equal(decks.size,18)
assert.equal(Object.keys(facets).length,8)
{
 const p=profile()
 const setup={pace:2,foe:'girl',deck:0,cards:preset(0),seed:618,fullMana:false}
 const old=replay(p,{setup,actions:[['play',1,0],['play',2,1],['pass'],['play',0,0],['play',2,2],['pass'],['pass']]})
 assert.equal(old.phase,'victory');assert.equal(old.fight.hp,15)
 assert.equal(old.fight.pans,undefined)
 assert.deepEqual(begin(p,setup).fight.pans,[[],[]])
}
console.log('PASS scale damage colors, first strike, readiness, shields, healing, mercy, staged decks, legacy HP replay')
