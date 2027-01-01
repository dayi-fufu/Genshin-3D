import assert from 'node:assert/strict'
import {element,inflict,inflictMain,burnRound,powerOf,reactions,damage} from '../src/duel/elements.mjs'
import {cards,entry,stats,combat,start,fresh,play,pass,move,forecast,rewind} from '../src/duel/rules.mjs'

const unit=(id=0,hp=9,aura='')=>({...stats(entry(id)),hp,...(aura?{aura}:{})})
const field=()=>({ours:Array(4).fill(null),theirs:Array(4).fill(null),hp:15,enemy:18,masterAura:['',''],masterBurn:[0,0],masterCores:[[],[]]})
const source={火:1,水:28,冰:6,雷:5,草:33,风:34,岩:36}

assert.equal(cards.filter(element).length,95)
assert.equal(cards.filter(c=>!element(c)).length,18)

// Vaporize and Melt use the order of aura and incoming element. The incoming
// amount is multiplied before armor, and halves round down.
for(const [mark,tag,mult,name] of [
 ['火','水',1.5,'蒸发·1'],['水','火',2,'蒸发·2'],
 ['火','冰',2,'融化·1'],['冰','火',1.5,'融化·2']
]){
 for(const side of [0,1]){
  for(const n of [1,2,3,4]){
   const b=field(),row=side?b.ours:b.theirs
   row[1]=unit(0,20,mark)
   inflict(b,side,1,n,unit(source[tag]))
   assert.equal(row[1].hp,20-Math.floor(n*mult))
   assert.equal(row[1].aura,undefined)
   assert.equal(b.reactions.length,1)
   assert.equal(b.reactions[0].text,name+' · '+(mult===1.5?'×1.5':'×2'))
  }
 }
}
{
 // A lethal amplified hit still triggers the multiplier and consumes the aura.
 const b=field(),t=unit(0,2,'火');b.theirs[0]=t
 inflict(b,0,0,2,unit(28)) // 2 × 1.5 = 3
 assert.equal(b.theirs[0],null);assert.equal(t.aura,undefined)
 assert.match(b.reactions[0].text,/蒸发·1/)
}

// Overload and Electro-Charged hurt adjacent lanes, not the main general.
for(const [mark,tag,name] of [['火','雷','超载'],['雷','火','超载'],['水','雷','感电'],['雷','水','感电']]){
 for(const side of [0,1]){
  const b=field(),row=side?b.ours:b.theirs
  row[0]=unit(0,9,'冰');row[1]=unit(0,9,mark);row[2]=unit(0,9)
  const hp=b.hp,enemy=b.enemy
  inflict(b,side,1,2,unit(source[tag]))
  assert.equal(row[1].hp,7)
  assert.equal(row[0].hp,8);assert.equal(row[2].hp,8)
  assert.equal(row[0].aura,'冰')
  assert.equal(b.hp,hp);assert.equal(b.enemy,enemy)
  assert.match(b.reactions[0].text,new RegExp(name))
 }
}
// Freeze and Superconduct: Freeze stops the next attack; Superconduct marks
// the target and both neighbours and does not stack.
{
 const b=field(),row=b.theirs
 row[0]=unit(0,9,'草');row[1]=unit(0,9,'冰');row[2]=unit(0,9,'火')
 inflict(b,0,1,1,unit(28)) // water into ice -> Freeze
 assert(row[1].frozen);assert.equal(row[1].hp,8)
 assert.equal(row[0].hp,9);assert.equal(row[2].hp,9)
 row[1].frozen=false;row[1].aura='雷';row[0].aura='冰';row[2].aura='冰'
 inflict(b,0,1,1,unit(6)) // ice into electro -> Superconduct
 for(const c of row.slice(0,3))assert.equal(powerOf(c),1)
 row[1].aura='雷';inflict(b,0,1,1,unit(6))
 for(const c of row.slice(0,3))assert.equal(powerOf(c),1)
}

// Burning adds two stacks. End-of-round ticks spend one stack and deal 1 fire;
// the second tick removes the status.
{
 const b=field(),t=unit(0,20,'草');b.theirs[1]=t
 inflict(b,0,1,1,unit(1))
 assert.equal(t.burning,2);assert.equal(t.hp,19)
 assert.equal(t.aura,undefined)
 burnRound(b)
 assert.equal(t.hp,18);assert.equal(t.burning,1)
 burnRound(b)
 assert.equal(t.hp,17);assert.equal(t.burning,undefined)
 burnRound(b);assert.equal(t.hp,17)
}
// Bloom puts a 2-use core on the target, max three. Excess cores explode for
// 1 Dendro. Electro/Fire hits detonate every core once; uses let them fire twice.
{
 const b=field(),t=unit(0,50,'草');b.theirs[1]=t;b.theirs[0]=unit(0,20);b.theirs[2]=unit(0,20)
 inflict(b,0,1,1,unit(28)) // bloom
 assert.deepEqual(t.cores,[2]);assert.equal(t.hp,49);assert.equal(t.aura,undefined)
 inflict(b,0,1,1,unit(5)) // electro hit + hyperbloom
 assert.equal(t.hp,46) // 49-1-2 (one core, one use)
 assert.deepEqual(t.cores,[1])
 assert.match(b.reactions.at(-1).text,/超绽放/)
 inflict(b,0,1,1,unit(5)) // second detonation spends the last use
 assert.equal(t.hp,43);assert.equal(t.cores,undefined)
 inflict(b,0,1,1,unit(5));assert.equal(t.hp,42);assert.equal(t.cores,undefined)
 // Burgeon: 2 fire to target + 1 fire to both neighbours, per core.
 const c=field(),u=unit(0,50,'草');c.theirs[1]=u;c.theirs[0]=unit(0,20);c.theirs[2]=unit(0,20)
 inflict(c,0,1,1,unit(28))
 inflict(c,0,1,1,unit(1))
 assert.equal(u.hp,46);assert.equal(c.theirs[0].hp,19);assert.equal(c.theirs[2].hp,19)
 assert.deepEqual(u.cores,[1]);assert.match(c.reactions.at(-1).text,/烈绽放/)
 // Third stored core, fourth overflows for 1 Dendro.
 const d=field(),v=unit(0,50,'草');d.theirs[1]=v
 for(let i=0;i<3;i++){v.aura='草';inflict(d,0,1,1,unit(28))}
 assert.deepEqual(v.cores,[2,2,2]);assert.equal(v.hp,47)
 v.aura='草';inflict(d,0,1,1,unit(28))
 assert.deepEqual(v.cores,[2,2,2]);assert.equal(v.hp,45)
}

// Swirl deals the carried element to neighbours. A neighbour with a matching
// aura can itself react; one without an aura gains the spread element.
{
 const b=field(),row=b.theirs
 row[0]=unit(0,20,'火');row[1]=unit(0,20,'水');row[2]=unit(0,20)
 inflict(b,0,1,1,unit(34)) // wind on water
 assert.equal(row[1].hp,19);assert.equal(row[1].aura,undefined)
 assert.equal(row[0].hp,19);assert.equal(row[0].aura,undefined)
 assert.match(b.reactions.find(r=>r.text.includes('蒸发')).text,/蒸发·1/)
 assert.match(b.reactions.find(r=>r.text.includes('扩散')).text,/扩散/)
 // row2 starts without aura; it gains 水
 assert.equal(row[2].aura,'水');assert.equal(row[2].hp,19)
}
{
 const b=field(),row=b.theirs
 row[1]=unit(0,20,'水');row[2]=unit(0,20)
 inflict(b,0,1,1,unit(34))
 assert.equal(row[2].aura,'水');assert.equal(row[2].hp,19)
 assert.match(b.reactions[0].text,/扩散/)
}
// Crystallize gives the source's main a stacking shield.
{
 const b=field(),t=unit(0,20,'雷');b.theirs[1]=t
 inflict(b,0,1,1,unit(36))
 assert.equal(b.shield,1);assert.equal(t.aura,undefined)
 b.theirs[2]=unit(0,20,'火');inflict(b,0,2,1,unit(36))
 assert.equal(b.shield,2)
}

// Main generals can carry one aura. They have no lane neighbours: Swirl has
// no targets to spread to, and Water + Ice replaces the aura instead of
// freezing. Burning and Bloom still land on the general.
{
 const b=field()
 inflictMain(b,0,2,'火')
 assert.equal(b.masterAura[0],'火');assert.equal(b.enemy,16)
 inflictMain(b,0,2,'水') // 2 × 1.5 = 3
 assert.equal(b.enemy,13);assert(!b.masterAura[0])
 assert.match(b.reactions.at(-1).text,/蒸发·1/)
 inflictMain(b,0,2,'冰');assert.equal(b.masterAura[0],'冰')
 // Water + Ice on a main does not freeze it; later element replaces the aura.
 b.masterAura[0]='水'; inflictMain(b,0,1,'冰')
 assert.equal(b.masterAura[0],'冰')
 // no neighbour damage for Overload; no core chain
 b.theirs[1]=unit(0,20);b.theirs[0]=unit(0,20)
 b.masterAura[0]='火';inflictMain(b,0,1,'雷')
 assert.equal(b.theirs[1].hp,20);assert.equal(b.theirs[0].hp,20);assert(!b.masterAura[0])
}
{
 const b=field()
 // Now the main holds grass -> fire -> burning + 2.
 b.masterAura[0]='草';inflictMain(b,0,1,'火')
 assert.equal(b.masterBurn[0],2);assert.match(b.reactions.at(-1).text,/燃烧/)
 const beforeBurn=b.enemy;burnRound(b)
 assert.equal(b.enemy,beforeBurn-1);assert.equal(b.masterBurn[0],1)
 // bloom core and its detonation on the main
 b.masterAura[0]='草';inflictMain(b,0,1,'水')
 assert.equal(b.masterCores[0].length,1)
 b.masterAura[0]=undefined;inflictMain(b,0,1,'雷')
 assert.equal(b.masterCores[0].length,1)
 b.masterAura[0]=undefined;inflictMain(b,0,1,'雷')
 assert.equal(b.masterCores[0].length,0)
}

// Existing play, freeze, forecast and movement checks (now using new values).
{
 const g=start(fresh(12)),b=g.fight
 b.theirs=[unit(2,9),unit(0,9),null,null]
 b.mana=7;b.hand=[entry(5),entry(21),entry(6)]
 assert(play(g,0,0));assert.equal(b.theirs[0].aura,'雷')
 // 21 is a water spell: 5 attack? base hit + Electro-Charged now only neighbours.
 const enemyBefore=b.enemy
 assert(play(g,0,0));assert.equal(b.enemy,enemyBefore)
 assert(play(g,0,1));assert.equal(powerOf(b.theirs[0]),0)
 const f=JSON.stringify(g),prediction=forecast(g)
 assert.equal(JSON.stringify(g),f)
 assert.equal(pass(g).take,prediction.take)
}
{
 const b=field()
 b.ours[1]=unit(28);b.theirs[1]=unit(0,12,'冰')
 const first=combat(b)
 assert.equal(first.lanes[1].y,2);assert(b.theirs[1].frozen)
 assert.equal(combat(b).lanes[1].y,0);assert(!b.theirs[1].frozen)
 assert.equal(combat(b).lanes[1].y,2)
}
{
 const b=field()
 b.ours[1]=unit(1);b.theirs[1]=unit(0,8,'雷');b.theirs[2]=unit(0,1)
 const r=combat(b)
 assert.equal(r.lanes[2].y,0);assert(!b.theirs[2])
 assert.equal(b.ours[1].hp,7)
}
{
 const g=start(fresh(123)),b=g.fight
 b.ours=[unit(11,5,'火'),unit(26,3,'水'),unit(),unit()]
 b.ours[1].frozen=true
 const old=b.ours.slice()
 for(const [i,j] of [[0,0],[-1,2],[3,4],[0,1.5]])assert(!move(g,i,j))
 b.mana=0;assert(!move(g,0,1));assert.equal(b.moves,1)
 b.mana=2;assert(move(g,1,0));assert(!move(g,1,0))
 assert.equal(b.mana,1);assert.equal(b.moves,0)
 assert.deepEqual(b.ours,[old[1],old[0],old[2],old[3]])
 assert.equal(JSON.parse(JSON.stringify(b)).ours[0].aura,'水')
 b.hourglass=true;assert(rewind(g));assert(move(g,0,3));assert.equal(b.mana,b.cap-1)
}
{
 const b=field(),attacker=unit(28)
 b.ours[0]=attacker;b.masterAura[0]='火'
 const expected=Math.floor(attacker.atk*1.5)
 const r=combat(b)
 assert.equal(r.give,expected);assert.equal(b.enemy,18-expected)
 assert(!b.masterAura[0]);assert.match(b.reactions[0].text,/蒸发·1/)
}
console.log('PASS 95 elemental cards, ordered Vaporize/Melt, new Electro-Charged, Burning, Dendro Cores, Swirl, Crystallize, main auras and freeze exception')
