import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {fresh,start} from '../src/duel/rules.mjs'
import {hurt} from '../src/duel/divine.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
const shots=process.env.SHOTS,errors=[]
if(shots)mkdirSync(shots,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
 page.setDefaultTimeout(8500)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,260))})
 const url=new URL('../四执之庭.html',import.meta.url).href+'?duel'
 const click=k=>page.locator('[data-do="'+k+'"]').last().click()
 const shot=async name=>{
  await page.mouse.move(2,2);await page.waitForTimeout(650)
  if(shots)await page.screenshot({path:shots+'/'+name+'.jpg',quality:94})
 }
 await page.goto(url)
 await page.waitForSelector('.weighing')
 await shot('open')
 const g=start({...fresh(89),stage:8,wins:8})
 const b=g.fight
 for(const tag of ['火','雷','岩','草','水','风','无','冰','雷','无']){if(b.pans[1].length<5)hurt(b,1,1,tag);hurt(b,0,1,tag)}

 await page.evaluate(s=>{localStorage['court.duel.1']=JSON.stringify(s)},g)
 await page.reload()
 await page.waitForSelector('.weighing')
 await shot('tilt')
 assert.match(await page.locator('.panCount.far').innerText(),/10/)
 assert.match(await page.locator('.panCount.near').innerText(),/5/)
 await click('balance')
 assert.equal(await page.locator('.panDetail i').count(),15)
 await shot('details')
 await click('close')
 await click('foe')
 await shot('tactics')
 await click('close')
 for(const [width,height] of [[1024,768],[844,390],[390,844]]){
  await page.setViewportSize({width,height})
  await shot('size'+width)
 }
 assert.deepEqual(errors,[])
 console.log('PASS rendered pan counts, details and responsive layouts')
}finally{await browser.close()}
