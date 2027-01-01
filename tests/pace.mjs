import assert from 'node:assert/strict'
import {groups,profile,setupFor,replay} from '../src/duel/arena.mjs'
import {auto} from './balance.mjs'

// Replay identical seeded openings under both versions of the arena rules.
// Count arrivals, including the opening and any troops that die that same turn.
const count=Number(process.argv[2]??20)
assert(Number.isInteger(count)&&count>0)
const metrics=()=>({games:0,wins:0,turns:0,arrivals:0,peak:0,doubles:0})
function measure(g,m){
 const b=g.fight
 let last=0
 function tally(){
  if(last===b.turn)return
  last=b.turn
  let n=0
  for(const [turn,line] of b.log)if(turn===last&&line.startsWith('敌方登场'))n+=line.split('、').length
  if(b.pans){
   assert(last===1?n===2||n===3:n<=2)
   assert(b.queue.filter(Boolean).length<=2)
   if(last>1&&n===2)m.doubles++
  }
  m.turns++;m.arrivals+=n;m.peak=Math.max(m.peak,n)
 }
 tally()
 auto(g,true,tally)
 m.games++
 if(g.phase==='victory')m.wins++
}
const rows=[]
function report(label,{games,wins,turns,arrivals,peak,doubles}){
 rows.push({label,games,win:(wins/games*100).toFixed(1)+'%',turns:(turns/games).toFixed(2),
  perGame:(arrivals/games).toFixed(2),perTurn:(arrivals/turns).toFixed(2),peak,doubleRate:(100*doubles/(turns-games)).toFixed(1)+'%'})
}
for(const legacy of [true,false]){
 const total=metrics()
 for(const [kind,ids] of groups){
  const m=metrics()
  for(const foe of ids)for(let deck=0;deck<4;deck++)for(let i=1;i<=count;i++){
   const p={...profile(),deck,foe,seed:String(i*67897+deck)}
   const setup=setupFor(p)
   if(legacy)setup.pace=2
   measure(replay(p,{setup,actions:[]}),m)
  }
  report(kind,m)
  for(const key in m)total[key]=key==='peak'?Math.max(total[key],m[key]):total[key]+m[key]
 }
 report(legacy?'旧版合计':'新版合计',total)
}
console.table(rows)
