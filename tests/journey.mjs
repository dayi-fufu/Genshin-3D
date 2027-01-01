import {margin} from '../src/duel/scale.mjs'
import assert from 'node:assert/strict'
import * as J from '../src/journey.mjs'
import {operate,spells,gifts} from '../src/chain.mjs'
import {weave} from '../src/flow.js'
import {invoke,goal} from '../src/field.mjs'
import {start,rewind,pass} from '../src/duel/rules.mjs'
import {walkable} from '../src/city-map.js'
import {auto} from './balance.mjs'
import sequence from './sequence.cjs'
const count=+process.argv[2]||6
const records={},metrics={},played={}
const withGods=process.argv.includes('--divine')
const rescues=J.starters.map(()=>[])
function win(s,id){
 const g=s.journey,f=J.encounter(s,id)
 assert(f,id)
 assert(J.challenge(s,id))
 assert(!J.challenge(s,id))
 assert(!J.resolve(s))
 if(id==='guard1'&&g.route==='create'){
  assert(g.fight.hand.some(c=>c.id===12))
  assert(rewind(g));assert(!rewind(g))
 }else if(g.route!=='create')assert(!rewind(g))
 const label=id==='law'?id+'-'+s.done:id
 const row=(records[label]??=J.starters.map(()=>[0,0,0]))[g.starter]
 const m=metrics[label]??={wins:0,games:0,turns:0,moves:0,reactions:0,lead:0}
 auto(g,true,b=>{
  if(b.orders?.some(t=>/^敌方(移动|换位)/.test(t)))m.moves++
  m.reactions+=b.reactions.filter(e=>e.side===1).length
 })
 if(g.fight.divine)played[g.fight.divine]=(played[g.fight.divine]||0)+1
 m.games++;m.wins+=Number(g.phase==='victory');m.turns+=g.fight.turn;m.lead+=margin(g.fight)
 row[0]+=Number(g.phase==='victory');row[1]++;row[2]+=g.fight.turn
 for(let r=0;g.phase==='lost'&&r<60;r++){start(g,true);auto(g)}
 assert.equal(g.phase,'victory',id+' '+g.starter)
 assert(!J.retreat(s))
 const prize=J.resolve(s)
 assert.equal(prize.card.id,f.card)
 assert(g.deck.some(c=>c.id===f.card))
 assert(!J.resolve(s));assert(!J.encounter(s,id))
}
function chapter(s,i){
 const d=s.d
 assert.equal(goal(d).id,'note'+i)
 assert(!J.encounter(s,'guard'+i))
 d.field.notes[i]=true
 assert(!operate(d,'0'))
 assert(!J.encounter(s,'god'+i))
 assert(J.challenge(s,'guard'+i));assert(J.retreat(s))
 assert.equal(d.field.keys[i],false)
 win(s,'guard'+i);assert(d.field.keys[i])
 for(let n=i*3;n<i*3+3;n++){
  assert.equal(d.stage,n)
  assert(!J.takePuzzle(s))
  if(n%3===2){
   assert(!operate(d,'0'))
   for(const key of spells[i])assert(!invoke(d,i,key).error)
  }
  for(const a of sequence[n])if(a!=='left'&&a!=='right')assert(!operate(d,String(a),0,2.3).error)
  assert(d.won);assert(!J.encounter(s,'god'+i))
  const prize=J.takePuzzle(s)
  assert.equal(prize.card.id,J.stationCards[n]);assert(!J.takePuzzle(s))
  if(prize.last){
   assert(d.throne)
   assert.equal(s.done,i)
   win(s,'god'+i)
  }
  assert.deepEqual(d.bag,gifts.slice(0,n+1))
 }
 assert.equal(s.done,i+1)
}
for(const {pose} of Object.values(J.guests))assert(walkable(...pose))
for(let j=0;j<J.starters.length;j++)for(let seed=1;seed<=count;seed++){
 let s=J.campaign(seed*61087)
 if(withGods)s.journey.patron=30+(seed-1+j)%8
 assert(!J.encounter(s,'vendor'))
 assert(J.chooseStarter(s,j));assert(!J.chooseStarter(s,0))
 assert.equal(s.journey.deck.length,10)
 assert(!J.encounter(s,'gate'))
 if(seed===1){
  J.challenge(s,'vendor')
  while(s.journey.phase==='play')pass(s.journey)
  assert.equal(s.journey.phase,'lost')
  assert(!J.resolve(s));assert(J.retreat(s))
 }
 win(s,'girl');assert(!J.encounter(s,'gate'));win(s,'vendor')
 if(seed%2===0)for(const id of ['smith','scholar','mother'])win(s,id)
 assert(s.d.siege);assert(!J.encounter(s,'nail'))
 for(const id of (seed%2?['gate','pack','fire','font']:['font','pack','fire','gate'])){
  win(s,id)
  assert.equal(s.k,'kingdom');assert(!J.travel(s))
 }
 assert(J.challenge(s,'nail'));assert(!J.retreat(s))
 assert.equal(s.k,'fall');assert(!J.depart(s))
 const b=s.journey.fight
 auto(s.journey);assert.equal(s.journey.phase,'ruin')
 assert.equal(b.saved.length,b.turn)
 assert.deepEqual(b.saved,b.convoy.slice(0,b.turn))
 rescues[j].push(b.turn)
 assert(J.resolve(s));assert(!J.resolve(s));assert(!J.depart(s))
 s.d.age=12;assert(J.depart(s));assert.equal(s.k,'sanctuary')
 assert(!J.encounter(s,'law'));assert(!J.chooseRoute(s,'defy'))
 chapter(s,0)
 s=JSON.parse(JSON.stringify(s))
 assert(J.branching(s));assert(J.chooseRoute(s,'defy'))
 assert(!J.chooseRoute(s,'create'))
 assert.equal(J.encounter(s,'law').foe.seals,3)
 win(s,'law')
 assert.equal(s.k,'end');assert.equal(s.ending,1)
 const first=J.revisit(s)
 assert.deepEqual(first.journey.rescue,s.journey.rescue)
 assert(J.branching(first));assert(!first.fork.fork)
 assert(first.journey.archive.some(c=>c.id===22))
 assert(!J.travel(first))
 assert(J.chooseRoute(first,'defy'))
 const current=structuredClone(first.d)
 assert(J.travel(first));assert.equal(first.k,'kingdom')
 assert(!J.encounter(first,'gate'));assert(!J.encounter(first,'law'))
 assert(J.travel(first));assert.deepEqual(first.d,current)
 for(let i=1;i<4;i++)chapter(first,i)
 assert.equal(first.k,'judge');assert.equal(J.encounter(first,'law').foe.seals,0)
 win(first,'law')
 s=J.revisit(first);assert(J.chooseRoute(s,'create'));assert(!J.encounter(s,'law'))
 for(let i=1;i<4;i++)chapter(s,i)
 assert.equal(s.k,'weave')
 for(let i=0;i<4;i++)assert(weave(s.d,'item'+i,'slot'+i))
 for(const id of [1,0,'arc',2,3,'arc',0,1,2,3])assert(weave(s.d,id==='arc'?id:'item'+id,'soil'))
 assert.equal(s.d.n,6);J.conclude(s,0)
 assert.deepEqual(s.ends,[1,0])
 const next=J.nextCycle(s)
 assert.equal(next.journey.archive.length,s.journey.deck.length+s.journey.archive.length)
 assert.equal(next.journey.cycle,2)
 assert(J.chooseStarter(next,1));assert.equal(next.journey.deck[0].lv,1)
}
if(withGods){
 console.log('神明登场次数',played)
 if(count>=8)assert.equal(Object.keys(played).length,8)
}
if(process.argv[2])console.table(rescues.map((turns,i)=>({
  牌组:J.starters[i].name,最少救援:Math.min(...turns),最多救援:Math.max(...turns),
  平均救援:(turns.reduce((a,b)=>a+b,0)/turns.length).toFixed(2),全员脱险:turns.filter(n=>n===12).length
})))
console.log('PASS '+J.starters.length+' decks × '+count+' seeds, 12 trials, both law routes, creation, fork and inheritance')
if(process.argv[2])console.table(Object.fromEntries(Object.entries(records).map(([id,a])=>[id,Object.fromEntries(a.map(([w,n,t],i)=>[J.starters[i].name,Math.round(w*100/n)+'% · '+(t/n).toFixed(1)+' 回合']))])))
if(process.argv[2])for(const [id,m] of Object.entries(metrics)){
 console.log(id,'首胜率 '+(100*m.wins/m.games).toFixed(1)+'%',...[['回合','turns'],['结晶领先','lead'],['敌方调位','moves'],['敌方反应','reactions']].map(([label,k])=>label+' '+(m[k]/m.games).toFixed(2)))
}
