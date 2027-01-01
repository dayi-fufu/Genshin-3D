import assert from 'node:assert/strict'
import {element,inflict,powerOf,reactions} from '../src/duel/elements.mjs'
import {cards,entry,stats,combat,start,fresh,play,pass,move,forecast,rewind} from '../src/duel/rules.mjs'

const unit=(id=0,hp=9,aura='')=>({...stats(entry(id)),hp,...(aura?{aura}:{})})
const field=()=>({ours:Array(4).fill(null),theirs:Array(4).fill(null),hp:15,enemy:18})
const source={火:1,水:28,冰:6,雷:5}
assert.deepEqual(cards.filter(element).map(c=>c.id),[1,5,6,9,11,18,19,21,24,26,27,28,30,31,32,33,34,35,36,37,
 ...Array.from({length:35},(_,i)=>38+i)])
for(const [pair,name] of reactions.slice(0,6))for(const side of [0,1])for(const first of pair){
 const last=pair.replace(first,''),b=field(),row=side?b.ours:b.theirs
 row[0]=unit(0,9,'冰');row[1]=unit();row[2]=unit()
 const add=tag=>inflict(b,side,1,1,unit(source[tag]))
 add(first);add(first);assert.equal(row[1].aura,first)
 inflict(b,side,1,1,unit(0));assert.equal(row[1].aura,first)
 add(last);assert(!row[1].aura)
 assert.equal(b.reactions.length,1);assert.match(b.reactions[0].text,new RegExp(name))
 assert.equal(row[1].hp,5-({蒸发:2,融化:3}[name]||0))
 assert.equal(row[0].hp,name==='超载'?8:9);assert.equal(row[2].hp,row[0].hp)
 assert.equal(row[0].aura,'冰')
 assert.equal(b.hp,side&&name==='感电'?13:15);assert.equal(b.enemy,!side&&name==='感电'?16:18)
 assert.equal(!!row[1].frozen,name==='冻结')
 if(name==='超导'){
  add('冰');add('雷')
  for(const c of row.slice(0,3))assert.equal(powerOf(c),1)
  combat(b)
  for(const c of row.slice(0,3))assert.equal(powerOf(c),2)
 }
}
{
 const b=field()
 b.theirs[0]=unit(2,8,'火')
 inflict(b,0,0,2,unit(6))
 assert.equal(b.theirs[0].hp,5) // armor reduces the primary and fixed extra independently
 b.theirs[1]=unit(0,1,'水')
 inflict(b,0,1,2,unit(5))
 assert.equal(b.enemy,18) // dead before it could react
}
{
 const g=start(fresh(12)),b=g.fight
 b.theirs=[unit(2,9),unit(0,9),null,null]
 b.mana=7;b.hand=[entry(5),entry(21),entry(6)]
 assert(play(g,0,0));assert.equal(b.theirs[0].aura,'雷')
 assert(play(g,0,0));assert.equal(b.enemy,b.target-2)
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
 const g=start(fresh(15)),b=g.fight
 delete b.pans;b.nail=true;b.saved=[];b.convoy=['girl','smith']
 b.ours=[unit(2,8,'水'),null,null,null];b.theirs.fill(null)
 b.queue=[unit(5),null,null,null];b.hp=2
 pass(g);assert.equal(g.phase,'ruin')
 assert.equal(b.turn,1);assert.deepEqual(b.saved,['girl'])
 assert(!b.ours[0].aura)
}
console.log('PASS 55 elemental cards, six classic reactions both ways, delayed effects, first strike, paid swaps and rescue on upkeep')
