import {start,stats,fresh,claim,advance,discover,pass,play,legal,foes,move,combat,burn,purge,GOD_SLOT} from '../src/duel/rules.mjs'
import {margin} from '../src/duel/scale.mjs'
import {pathToFileURL} from 'node:url'
// One-ply player: prefer clean trades and lethal damage, with no knowledge of future draws.
function copy(g){
 const b=g.fight
 return {...g,fight:{...b,hand:b.hand.slice(),pile:b.pile.slice(),log:[],reactions:[],summons:b.summons?.map(s=>({...s})),ours:b.ours.map(c=>c&&{...c}),theirs:b.theirs.map(c=>c&&{...c})}}
}
function score(g){
 const b=g.fight
 combat(b)
 b.hp-=burn(b.rot);b.enemy-=burn(b.foeRot)
 if(b.hp<=0)return -10000+b.hp
 if(b.enemy<=0)return 10000+b.hp
 const value=a=>a.reduce((n,c)=>n+(c?c.atk*1.3+c.hp*.6:0),0)
 return value(b.ours)-value(b.theirs)+b.hp*.92-b.enemy*1.1+b.hand.length*.26+b.mana*.42
}
export function best(g,allowMove=true,useSlot=true){
 let s=score(copy(g)),action
 function test(...args){
  const tmp=copy(g)
  if(!(args[0]==='play'?play:move)(tmp,...args.slice(1)))return
  const n=score(tmp)
  if(n>s+.01){s=n;action=args}
 }
 for(let k=0;k<g.fight.hand.length;k++)for(const i of legal(g,k))test('play',k,i)
 if(g.fight.rot>2&&g.fight.mana&&!g.fight.purged&&(!action||g.fight.mana===1))return ['purge']
 if(allowMove&&g.fight.moves&&g.fight.mana)g.fight.ours.forEach((c,i)=>{if(c)for(let j=0;j<4;j++)if(j!==i&&(!g.fight.ours[j]||i<j))test('move',i,j)})
 // A divine uses all five stars. Compare that commitment to the entire
 // ordinary line, not only its very first (often cheap) play. Do not
 // peek at the next draw: stop planning when a draw effect changes hand.
 if(useSlot&&g.patron&&legal(g,GOD_SLOT).length){
  const plan=copy(g)
  let step=action
  while(step){
   const size=plan.fight.hand.length
   const [kind,...args]=step
   if(!(kind==='play'?play:kind==='move'?move:purge)(plan,...args))break
   if(kind==='play'&&plan.fight.hand.length>=size)break
   step=best(plan,allowMove,false)
  }
  s=Math.max(s,score(plan))
  for(const i of legal(g,GOD_SLOT))test('play',GOD_SLOT,i)
 }
 return action
}
export function auto(g,allowMove=true,afterTurn){
 while(g.phase==='play'){
  const a=best(g,allowMove)
  if(a)(a[0]==='purge'?purge:a[0]==='play'?play:move)(g,...a.slice(1))
  else{pass(g);afterTurn?.(g.fight)}
 }
}
function run(count,puzzles,moves){
 const totals=foes.map(()=>({wins:0,turn:0,lead:0}))
 for(let n=0;n<count;n++){
  const g=start(fresh((n+1)*67391))
  for(const f of foes){
   if(puzzles&&!(f.id%2)&&f.id<8)discover(g,f.id/2)
   auto(g,moves)
   const t=totals[f.id]
   t.wins+=Number(g.phase==='reward');t.turn+=g.fight.turn;t.lead+=margin(g.fight)
   // Only the first attempt counts. Retry to sample later battles with actual rewards.
   for(let r=0;g.phase==='lost'&&r<30;r++){start(g,r>3);auto(g,moves)}
   if(g.phase==='lost')throw Error('unbeatable at '+f.name)
   claim(g,n%4===0?0:1);advance(g)
  }
 }
 console.log({puzzles,moves,count})
 console.table(totals.map((t,i)=>[foes[i].name,Math.round(t.wins/count*100)+'%',(t.turn/count).toFixed(1),(t.lead/count).toFixed(1)+' 颗优势']))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const n=Number(process.argv[2])||100
 run(n,false,true);run(n,true,true);run(n,false,false)
}
