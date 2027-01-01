import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdirSync,readFileSync} from 'node:fs'
import {divines} from '../src/duel/divine.mjs'
import {fresh,start} from '../src/duel/rules.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const web=process.argv.includes('--web')
const dir=new URL('../docs/',import.meta.url)
const root=web?'http://localhost/Genshin-3D/?duel':new URL('../四执之庭.html?duel',import.meta.url).href
const shots=process.env.SHOTS,errors=[]
if(shots)mkdirSync(shots,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:800},offline:true})
 page.setDefaultTimeout(35000)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,220))})
 if(web)await page.route('http://localhost/Genshin-3D/**',route=>{
  const file=new URL(route.request().url()).pathname.slice('/Genshin-3D/'.length)||'index.html'
  assert(file==='index.html'||/^assets\/[a-z0-9]+\.(jpg|webp|avif|mp3|mp4)$/i.test(file))
  return route.fulfill({path:new URL(file,dir).pathname.split('/').map(decodeURIComponent).join('/')})
 })
 const shot=async name=>{if(shots)await page.screenshot({path:shots+'/'+name+'.jpg',quality:92})}
 const state=()=>page.evaluate(()=>JSON.parse(localStorage['court.duel.1']))
 const btn=key=>page.locator('[data-do="'+key+'"]').last()
 const idle=()=>page.waitForFunction(()=>!document.querySelector('#hud').inert)
 const pass=async()=>{await btn('pass').click();await idle()}
 await page.addInitScript(initial=>{
  localStorage['court.duel.1']??=JSON.stringify(initial)
  const original=AudioNode.prototype.connect
  window.transients=0
  AudioNode.prototype.connect=function(dest,...args){
   if(this instanceof AudioBufferSourceNode&&!this.loop)window.transients++
   return original.call(this,dest,...args)
  }
 },start(fresh(42)))
 await page.goto(root)
 await page.waitForSelector('#load',{state:'detached'})
 for(const c of divines){
  if(c.id!==30){
   await btn('options').click();await btn('restart').click();await btn('new').click()
  }
  if(c.id===35)await btn('sound').click()
  await pass();await pass()
  assert.equal((await state()).fight.mana,5)
  await btn('gods').click();await btn('inspect:'+c.id).click()
  assert.match(await page.locator('.pantheon article').innerText(),new RegExp(c.name))
  if([30,32].includes(c.id))await shot('gods-'+c.id)
  await btn('invoke:'+c.id).click()
  await page.keyboard.press('2')
  const video=page.locator('.cutscene video')
  await video.waitFor()
  await page.waitForFunction(()=>document.querySelector('video')?.currentTime>.12)
  const info=await video.evaluate(v=>[v.videoWidth,v.videoHeight,v.duration,v.src.slice(0,70),v.src.length])
  assert.deepEqual(info.slice(0,2),[1920,1080])
  if(web)assert(info[3].includes('divine'+c.clip+'.mp4'))
  else assert.equal(info[4],22+readFileSync(new URL('assets/divine'+c.clip+'.mp4',dir)).toString('base64').length)
  if(c.id===35)assert(await video.evaluate(v=>v.muted))
  if(c.id===32)await shot('god-movie')
  if(c.id===34)await video.waitFor({state:'detached'})
  else if(c.id%2)await page.keyboard.press('Escape')
  else await btn('skip').click()
  await video.waitFor({state:'detached'});await idle()
  const b=(await state()).fight
  assert.equal(b.ours[1].id,c.id);assert.equal(b.mana,0)
  assert.equal(b.divine,c.id)
  if(c.id===32||c.id===36){
   await page.waitForTimeout(740)
   await shot('god-state-'+c.id)
  }
  if(c.id===34){
   await page.keyboard.press('Shift+2');await page.keyboard.press('3')
   assert.equal((await state()).fight.ours[2].id,34)
  }
  await pass()
  console.log('PASS',c.name,info.slice(0,3))
 }
 assert((await page.evaluate(()=>window.transients))>24)
 assert.deepEqual(errors,[])
 const before=await state()
 await page.reload();await page.waitForSelector('#load',{state:'detached'})
 assert.deepEqual(await state(),before);assert.equal(await page.locator('video').count(),0)
 console.log('PASS',web?'Pages':'offline','eight clips, playback controls, SFX, deployed state and reload')
 const act=id=>page.locator('[data-act="'+id+'"]:visible').first().click()
 await page.goto(root.split('?')[0])
 await page.waitForSelector('#load',{state:'detached'})
 await act('begin');await act('my-deck');await act('patrons');await act('patron-36')
 await shot('journey-patrons')
 await act('close');await act('roster');await act('find-girl')
 await page.locator('[data-pin=local-girl]').waitFor()
 await page.keyboard.press('e');await act('fight-girl')
 const journey=()=>page.evaluate(()=>JSON.parse(localStorage['court.journey.1']).journey)
 const free=()=>page.waitForFunction(()=>!document.querySelector('#arena').shadowRoot.querySelector('#hud').inert)
 await btn('gods').waitFor();await free()
 assert.equal((await journey()).patron,36)
 for(let j=0;j<2;j++){await btn('pass').click();await free()}
 await btn('gods').click();await btn('invoke:36').click();await page.keyboard.press('2')
 const movie=page.locator('.cutscene video')
 await movie.waitFor()
 await movie.evaluate(v=>v.dispatchEvent(new Event('error')))
 await movie.waitFor({state:'detached'});await free()
 const restored=await journey()
 assert.equal(restored.fight.divine,36)
 assert.equal(restored.fight.shield,2)
 await page.reload();await btn('gods').waitFor()
 assert.deepEqual(await journey(),restored)
 assert.equal(await page.locator('video').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS city deck selection, arena, video error recovery and saved deployment')
}finally{await browser.close()}
