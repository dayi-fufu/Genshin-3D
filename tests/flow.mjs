import {strict as assert} from 'node:assert'
import {build} from 'esbuild'
import {writeFileSync,unlinkSync} from 'node:fs'
const tmp=new URL('./.flow-test.mjs',import.meta.url)
const file=await build({entryPoints:['src/flow.js'],bundle:true,write:false,platform:'node',format:'esm'})
writeFileSync(tmp,file.outputFiles[0].contents)
const {init,puzzle,suggest,weave,after}=await import(tmp)
unlinkSync(tmp)
for(const k in after){
 let d=init(k)
 for(let n=0;n<50;n++){
  let step=suggest(k,d)
  assert(step,k)
  const res=puzzle(k,d,step)
  assert.notEqual(res,'wrong',k)
  if(res===true)break
  if(n===49)throw Error(k)
 }
}
const d=init('weave')
for(let i=0;i<4;i++)assert(weave(d,'item'+i,'slot'+i))
for(let id of [1,0,'arc',2,3,'arc',0,1,2,3])assert(weave(d,id==='arc'?id:'item'+id,'soil'))
assert.equal(d.n,6)
console.log('PASS: all trial hints and six stitches')
