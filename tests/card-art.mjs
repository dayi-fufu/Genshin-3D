import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import {createHash} from 'node:crypto'
import {cards} from '../src/duel/rules.mjs'
import {atlasKeys,illustration,portraitTile,rivalPortrait,sheets} from '../src/duel/illustration.js'

const manifest=JSON.parse(read('art/ffmpeg/cards/manifest.json','utf8'))
const images={},seen=new Set()
for(const key of atlasKeys){
 const name=key.slice(4),file=manifest.files[name]
 assert.deepEqual(file.ids,sheets[name])
 assert(file.original>file.compressed)
 const bytes=read('art/ffmpeg/cards/'+name+'.avif')
 assert.equal(bytes.subarray(4,12).toString(),'ftypavif')
 assert.equal(createHash('sha256').update(bytes).digest('hex'),file.encodedSha)
 images[key]={key,width:Math.sqrt(file.ids.length)*manifest.tile}
 assert.equal(file.boxes.length,file.ids.length)
 for(const [, ,w,h] of file.boxes)assert(w>300&&h>300&&Math.abs(w/h-1)<.14)
}
for(const id of [...cards.map(c=>c.id),'mage']){
 const {key,n,col,row}=portraitTile(id)
 assert.equal(sheets[key.slice(4)][row*n+col],id)
 const ctx={drawImage(image,x,y,w,h,...dest){
  assert.equal(image,images[key])
  assert(x>=0&&y>=0&&x+w<=image.width&&y+h<=image.width)
  assert.equal(w,h)
  assert.deepEqual(dest,[13,13,374,374])
  seen.add([key,x,y].join(','))
 }}
 illustration(ctx,id,images,13)
}
assert.equal(seen.size,cards.length+1)
assert.equal(portraitTile(30).key,'cardgods0')
assert.equal(portraitTile(rivalPortrait(30)).key,'cardabyss')
for(const id of [24,27,28,30])assert.equal(portraitTile(rivalPortrait(id)).key,'cardabyss')
console.log('PASS unique FFmpeg illustrations for '+cards.length+' cards and the water mage')
