import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {fresh,start,stats,entry} from '../src/duel/rules.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
const shots=process.env.SHOTS,errors=[]
if(shots)mkdirSync(shots,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,hasTouch:true})
 page.setDefaultTimeout(7500)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,260))})
 const url=new URL('../四执之庭.html',import.meta.url).href+'?duel'
 const key=k=>page.keyboard.press(k)
 const shot=async name=>{if(shots)await page.screenshot({path:shots+'/'+name+'.jpg',quality:92})}
 const idle=()=>page.waitForFunction(()=>document.querySelector('.hand')&&!document.querySelector('#hud').inert&&!document.querySelector('#load'))
 const state=()=>page.evaluate(()=>JSON.parse(localStorage['court.duel.1']))
 await page.goto(url);await idle()
 async function load(g){
  await page.evaluate(s=>localStorage.setItem('court.duel.1',JSON.stringify(s)),g)
  await page.reload();await idle()
  await page.waitForTimeout(440)
  await page.evaluate(()=>{
   window.observed=[]
   new MutationObserver(list=>{
    for(const mutation of list)for(const node of mutation.addedNodes)
     if(node.matches?.('.impact,.impactFx'))window.observed.push([node.className,node.textContent])
   }).observe(document.querySelector('#shell'),{childList:true})
  })
 }
 const info=page.locator('#info')
 const observed=()=>page.evaluate(()=>window.observed)
 for(const fast of [false,true]){
  const g=start(fresh(27))
  g.reduced=fast
  await load(g)
  if(!fast){
   await shot('open')
   await page.locator('.weighing').hover()
   assert.match(await info.innerText(),/8 颗/)
   await page.mouse.move(620,300)
   assert.match(await info.innerText(),/掌心星[\s\S]*待命/)
   await shot('board')
   await page.mouse.move(805,136)
   assert.match(await info.innerText(),/王城卫士[\s\S]*预备/)
   await page.locator('.action .primary').hover()
   assert.match(await info.innerText(),/我方先攻/)
   await page.locator('.hand button').first().hover()
   assert.match(await info.innerText(),/逐风旅人/)
   await shot('hover')
   await page.mouse.move(1,2)
   assert.equal(await info.textContent(),'')
  }
  await key('1');await key('4')
  if(!fast){await page.waitForTimeout(170);await shot('land')}
  assert((await observed()).some(([cls])=>cls.includes('landing')))
  await key('Space');await idle()
  assert(!(await observed()).some(([,txt])=>txt.startsWith('−')))
  await page.evaluate(()=>window.observed=[])
  await key('Space')
  if(!fast)await page.waitForTimeout(216)
  await shot(fast?'fast':'clash')
  await idle()
  assert((await observed()).some(([cls])=>cls.includes('direct')&&cls.includes('quick')===fast))
  assert((await observed()).some(([cls])=>cls.includes('shatter')))
  assert((await observed()).some(([,txt])=>txt.startsWith('−')))
 }
 // One arrival and one elemental reply hit the same defender before preparation.
 const g=start({...fresh(47),stage:2})
 g.fight.ours=[{...stats(entry(2)),arrived:1},null,null,null]
 g.fight.theirs=Array(4).fill(null)
 g.fight.queue=[stats(entry(1)),null,null,null]
 await load(g)
 await key('Space');await idle()
 assert.equal((await state()).fight.ours[0].hp,1)
 assert((await observed()).some(([,text])=>text==='−3'))
 await page.locator('.intent').hover()
 assert.match(await info.innerText(),/水击我方 1路/)
 await shot('intent')
 // A long press inspects without picking the hand card or playing it.
 await page.setViewportSize({width:390,height:844})
 await page.waitForTimeout(600)
 const touch=await page.context().newCDPSession(page)
 const rect=await page.locator('.hand button').first().boundingBox()
 const points=[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}]
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points})
 await page.waitForTimeout(500)
 assert.match(await info.innerText(),/逐风旅人/)
 const pos=await info.boundingBox()
 assert(pos.x>=0&&pos.x+pos.width<=390&&pos.y>=0&&pos.y+pos.height<=844)
 await shot('hold')
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await page.waitForTimeout(150)
 assert.equal(await info.textContent(),'')
 assert.equal(await page.locator('.hand .selected').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS landing, first strike, shatter, direct hits, fast mode, enemy replies, hover and long press')
}finally{await browser.close()}
