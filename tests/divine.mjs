import assert from 'node:assert/strict'
import {GOD_SLOT,entry,stats,start,play,pass,combat,forecast,fresh,legal,move} from '../src/duel/rules.mjs'
import {heal,hurt,divines,statusList,prepareGods,bringGod,afterClash} from '../src/duel/divine.mjs'
import {element,inflict} from '../src/duel/elements.mjs'
const unit=(hp=16,aura,atk=0)=>({...stats(entry(0)),maxHp:hp,hp,atk,...(aura?{aura}:{})})
function table(id){
 const g=start({...fresh(3674),patron:id,arena:{classic:true}}) // saved HP games use the original thresholds
 const b=g.fight
 b.theirs.fill(null);b.queue.fill(null)
 b.target=b.enemy=80;b.turn=3;b.cap=b.mana=5
 return g
}
function checkPreview(g){
 const snapshot=JSON.stringify(g),predict=forecast(g)
 assert.equal(JSON.stringify(g),snapshot)
 const copy=JSON.parse(snapshot)
 const result=pass(g)
 for(const k of ['lanes','give','take','echoes'])assert.deepEqual(result[k],predict[k],k)
 pass(copy)
 assert.deepEqual(JSON.parse(JSON.stringify(g)),JSON.parse(JSON.stringify(copy)))
}
const spell=(b,id,i=1,n=1)=>inflict(b,0,i,n,stats(entry(id)))
const echo=b=>afterClash(b,(i,n,c)=>inflict(b,0,i,n,c,null,3))
for(const god of divines){
 const g=table(god.id),b=g.fight
 const size=b.hand.length
 assert.equal(god.cost,5)
 b.mana=4;assert.equal(play(g,GOD_SLOT,1),false)
 b.mana=5;b.theirs[1]=unit(18,'雷')
 assert(play(g,GOD_SLOT,1))
 assert.equal(b.mana,0);assert.equal(b.hand.length,size)
 assert.equal(element(b.ours[1]),god.tag)
 g.patron=30;b.mana=5
 assert.deepEqual(legal(g,GOD_SLOT),[])
 assert(statusList(b).length)
 checkPreview(g)
}
{
 const g=table(30),b=g.fight
 play(g,GOD_SLOT,1)
 assert.equal(b.ours[1].fury,3)
 assert.equal(combat(b).give,4)
 assert.equal(b.ours[1].fury,3)
 for(let j=0;j<6;j++)prepareGods(b)
 assert.equal(b.ours[1].fury,6)
 b.ours[1].frozen=true;b.theirs[1]=unit(14,'冰')
 combat(b);assert.equal(b.ours[1].fury,6)
 combat(b);assert.equal(b.theirs[1].hp,1);assert.equal(b.ours[1].fury,0)
}
{
 const g=table(31),b=g.fight
 b.theirs[1]=unit();play(g,GOD_SLOT,1)
 assert.equal(b.theirs[1].hp,14);assert.equal(b.theirs[1].aura,'雷')
 b.ours.fill(null);b.hand=[entry(6),entry(6)];b.mana=5;b.theirs[2]=unit()
 play(g,0,2);assert.equal(b.theirs[2].hp,11)
 echo(b);assert.equal(b.theirs[1].hp,13)
 b.theirs[1]=null;echo(b);echo(b);echo(b)
 assert.equal(b.enemy,78);assert.equal(b.summons.length,0)
 play(g,0,2);assert.equal(b.theirs[2].hp,7)
}
{
 const g=table(32),b=g.fight
 b.hp=6;b.theirs[1]=unit();play(g,GOD_SLOT,1)
 assert.equal(b.summons[0].name,'沙龙成员')
 hurt(b,1,2);heal(b,1);assert.equal(b.fanfare,2)
 spell(b,0,3);assert.equal(b.fanfare,2) // no target
 echo(b);assert.equal(b.theirs[1].hp,13);assert(!b.fanfare)
 assert.equal(b.theirs[1].aura,'水')
 checkPreview(g);assert.equal(b.festival,1)
 checkPreview(g);assert(!b.festival)
 hurt(b,1,1);assert(!b.fanfare)
}
{
 const g=table(32),b=g.fight
 b.hp=5;b.ours[0]=unit(4);b.ours[0].hp=2
 play(g,GOD_SLOT,1);assert(b.summons[0].singer)
 echo(b);assert.equal(b.hp,6);assert.equal(b.ours[0].hp,3);assert.equal(b.ours[1].hp,6)
 assert.equal(b.fanfare,1);echo(b);echo(b)
 assert.equal(b.hp,7);assert.equal(b.ours[0].hp,4)
}
{
 const g=table(33),b=g.fight
 b.theirs[1]=unit()
 play(g,GOD_SLOT,1);assert.equal(b.theirs[1].hp,14)
 assert.equal(b.theirs[1].seed,2)
 spell(b,5);assert.equal(b.theirs[1].hp,9) // 1 + catalyze 2 + shrine 1 + seed 1
 assert.equal(b.theirs[1].seed,1)
 spell(b,1);spell(b,6);assert(!b.theirs[1].seed)
 assert.equal(b.theirs[1].hp,2)
 b.theirs[2]=unit();b.theirs[1].seed=1
 combat(b)
 assert.equal(b.theirs[2].seed,2)
 b.theirs[1]=unit();b.theirs[2]=unit();b.theirs[1].seed=1
 bringGod(b,stats(entry(33)),1,()=>{})
 assert.equal(b.theirs[2].seed,2)
}
{
 const g=table(34),b=g.fight
 b.theirs=[unit(),unit(20,'火'),unit(),null]
 play(g,GOD_SLOT,1)
 assert.equal(b.theirs[1].hp,18)
 for(const i of [0,2]){assert.equal(b.theirs[i].hp,15);assert.equal(b.theirs[i].aura,'火')}
 assert(move(g,1,0));assert(move(g,0,2));assert(!move(g,2,3))
 assert.equal(b.mana,0)
 checkPreview(g);assert.equal(b.theirs[0],null);assert.equal(b.theirs[3].hp,14) // the moved Venti swirls the fire again
 assert(!b.wind);assert.equal(b.moves,1)
}
{
 const g=table(35),b=g.fight
 b.theirs=[unit(),unit(),unit(),unit()]
 play(g,GOD_SLOT,1)
 hurt(b,1,15);assert.equal(b.hp,2);assert(!b.mercy)
 echo(b);echo(b);echo(b);echo(b)
 assert(b.theirs.every(t=>t.hp===13&&t.aura==='冰'))
 hurt(b,1,2);assert.equal(b.hp,0)
}
{
 const g=table(36),b=g.fight
 b.theirs[1]=unit(16,'雷');play(g,GOD_SLOT,1)
 assert.equal(b.shield,3);assert.equal(b.theirs[1].hp,13);assert(!b.theirs[1].aura)
 b.rot=4;checkPreview(g)
 assert.equal(b.shield,1);assert.equal(b.hp,15)
 assert.equal(b.theirs[1].hp,8)
 hurt(b,1,3);assert.equal(b.hp,13);assert(!b.shield)
}
{
 const g=table(37),b=g.fight
 b.theirs[1]=unit(25,'雷')
 play(g,GOD_SLOT,1);assert.equal(b.summons[0].uses,3)
 assert.equal(b.enemy,76);assert.match(b.reactions[0].text,/月感电/)
 spell(b,5);spell(b,28);assert.equal(b.summons[0].uses,3);assert.equal(b.enemy,72)
 b.turn++;b.summons[0].uses=1;spell(b,5);echo(b)
 assert.equal(b.summons[0].uses,1)
 assert.equal(b.enemy,68)
}
for(const [id,tag] of [[1,'燃烧'],[28,'绽放'],[5,'激化']]){
 for(const ids of [[33,id],[id,33]]){
  const b=table(33).fight
  b.theirs[1]=unit()
  for(const n of ids)spell(b,n)
  assert(b.reactions[0].text.includes(tag))
  assert(!b.theirs[1].aura)
 }
}
console.log('PASS all eight archons, auras, durations, shield, mercy, forecast, replay and cost')
