import assert from 'node:assert/strict'
import {rotate,flower,solveTime,solveFlowers,preset,trace} from '../src/rules.mjs'
for(let k=0;k<512;k++){
 let time=[k%8,k>>3&7,k>>6],flowers=Array.from({length:9},(_,i)=>k>>i&1)
 for(let i=0;i<3;i++)assert.deepEqual(rotate(rotate(time,i,1),i,-1),time)
 assert.deepEqual(solveTime(time).reduce((s,n,i)=>rotate(s,i,n),time),[0,0,0])
 const moves=solveFlowers(flowers)
 assert(moves.reduce(flower,flowers).every(Boolean))
}
let grid=preset[1].slice()
assert(!trace(grid).done)
for(const [i,n] of [[12,2],[13,1],[9,2],[2,3],[6,3],[7,1]]){
 assert(!trace(grid).done)
 grid[i]=(grid[i]+n)%4
}
const solution=trace(grid)
assert(solution.done)
assert.deepEqual(solution.steps.map(p=>p.i),[8,12,13,9,10,1,2,6,7])
for(let j=0;j<5000;j++){
 const r=trace(grid.map(()=>Math.floor(Math.random()*4)))
 assert(r.steps.length<=128)
 if(r.done)assert(r.steps.some(p=>p.i===1))
}
console.log('PASS: 512 clock positions, 512 flower patterns, optical route and 5000 random grids')
