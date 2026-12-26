import assert from 'node:assert/strict'
import {gifts,trial,operate,collect,valid} from '../src/chain.mjs'
import sequence from './sequence.cjs'
const d=trial()
for(const [stage,actions] of sequence.entries()){
 assert.equal(d.stage,stage)
 assert.equal(collect(d),false)
 assert.ok(valid(d))
 const invalid=structuredClone(d)
 invalid.bag.pop()
 if(stage)for(const id of actions)assert.equal(operate(invalid,String(id),0,3),undefined)
 if(stage===4)assert.ok(operate(d,'seal',1).error)
 if(stage===7)assert.ok(operate(d,'1').error)
 for(const id of actions){
  if(id==='left'||id==='right')continue
  assert.ok(!d.won)
  if(id==='release')assert.ok(operate(d,id,0,.3).error)
  const r=operate(d,String(id),0,2.1)
  assert.ok(r&&!r.error,stage+' '+id+' '+JSON.stringify(r))
 }
 assert.ok(d.won)
 assert.ok(collect(d))
 assert.deepEqual(d.bag,gifts.slice(0,stage+1))
 assert.ok(!collect(d))
}
console.log('PASS twelve linked trials, inventory, blocked actions and final release')
