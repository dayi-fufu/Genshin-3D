import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {best} from './balance.mjs'
import {stats} from '../src/duel/rules.mjs'
import {reactions} from '../src/duel/elements.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const chrome=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const root=new URL('../四执之庭.html',import.meta.url).href
const errors=[],shots=process.env.SHOTS
if(shots)mkdirSync(shots,{recursive:true})
try{
 const page=await chrome.newPage({viewport:{width:1440,height:900},offline:true,hasTouch:true})
 page.setDefaultTimeout(9500)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,150))})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 const wait=ms=>page.waitForTimeout(ms)
 const click=k=>page.locator('[data-do="'+k+'"]').last().click()
 const read=()=>page.evaluate(()=>JSON.parse(localStorage['court.duel.1']))
 const shot=async n=>{
  if(!shots)return
  await page.mouse.move(2,2);await wait(n.includes('天理')?1350:480)
  await page.screenshot({path:shots+'/'+n+'.jpg',quality:93})
 }
 const ready=()=>page.waitForSelector('#load',{state:'detached'})
 await page.goto(root+'?duel');await ready()
 await shot('01-蒙德初局')
 // Element marks use the supplied UI icons rather than rendered characters.
 await click('rules')
 const tags=await page.locator('.elements .emblem').evaluateAll(items=>items.map(el=>el.dataset.element))
 assert.deepEqual(tags,reactions.flatMap(([pair])=>[...pair]))
 assert.deepEqual(await page.locator('.panel .emblem').first().evaluate(el=>[el.naturalWidth,el.naturalHeight]),[64,64])
 await click('close')
 await click('options');await click('sound');await click('close')
 await click('room');await wait(1000);await shot('02-四执星室')
 await click('site:3');assert.equal(await page.locator('#shell').getAttribute('data-view'),'-1')
 await click('back');await wait(950);await click('options');await click('motion');await click('close')
 // Drag a real card onto the table, move it and reload from disk before combat.
 const c=await page.locator('[data-do="pick:0"]').boundingBox()
 await page.mouse.move(c.x+c.width/2,c.y+c.height/2);await page.mouse.down()
 await page.mouse.move(415,508,{steps:5});await page.mouse.up();await wait(220)
 assert.equal((await read()).fight.ours[0]?.id,0)
 await page.touchscreen.tap(410,510);await page.touchscreen.tap(812,510)
 const snapshot=await read()
 assert.equal(snapshot.fight.ours[2]?.id,0)
 await page.reload();await ready();assert.deepEqual(await read(),snapshot)
 const solutions=[[0,0,0,1,1,2,2,2,2],[0,1,3,4,5,5,6,6,7,8],[0,2,3,4,7],[2,0,3,1,2]]
 const lane=async(i,ours)=>page.mouse.click(720+(i-1.5)*(ours?205:189),ours?510:255)
 async function solve(n){
  await click('room');await wait(160);await click('site:'+n);await wait(180)
  if(n===3)await page.getByText('已敲响',{exact:false}).first().waitFor()
  if(n===0)await shot('03-晨昏仪')
  for(const i of solutions[n]){
   const [x,y]=n===0?[402+[235,154,72][i],451]:n===3?[402+(i-1.5)*126,455]:[402+(i%3-1)*151,451+(Math.floor(i/3)-1)*151]
   await page.mouse.click(x,y)
  }
  const state=await read()
  assert(state.solved.includes(n),'lock '+n+' '+JSON.stringify(state.locks[n]))
  assert.equal(state.fight.hand.at(-1).id,n+12)
  if(n===0)await shot('04-昨日之砂')
  await click('returnTable');await wait(180)
 }
 let actions=0
 for(let i=0;i<9;i++){
  if(i%2===0&&i<8)await solve(i/2)
  if(i===4)await shot('06-时之执政')
  let retries=0
  for(;;){
   const g=await read()
   if(g.phase==='lost'){
    assert(++retries<18);await click('assist');await wait(150);continue
   }
   if(g.phase==='reward')break
   assert.equal(g.stage,i);assert.equal(g.phase,'play')
   assert(++actions<750,'stalled')
   const a=best(g)
   if(!a){
    if(i===8&&g.fight.turn===2)await shot('07-天理')
    await click('pass')
    await page.waitForFunction(()=>!document.querySelector('#hud').inert||!document.querySelector('#overlay').hidden)
   }else{
    if(a[0]==='play'){
     await click('pick:'+a[1])
     await lane(a[2],stats(g.fight.hand[a[1]]).hp)
    }else{
     await lane(a[1],true);await lane(a[2],true)
    }
    assert.notDeepEqual((await read()).fight.log,g.fight.log,'action '+a)
   }
  }
  console.log('win',i+1,(await read()).fight.turn,'turns',retries,'retries')
  if(i===0){
   await shot('05-战后奖励')
   const saved=await read();await page.reload();await ready()
   assert.deepEqual(await read(),saved)
  }
  await click('claim:'+(i===0?0:1))
  if(i===0){
   await click('deck');await click('swap:0');await click('archive')
   assert.equal((await read()).archive.length,1)
   await click('swap:0');await click('close')
  }
  if(i===8)await shot('08-万家灯火')
  await click('continue')
 }
 const end=await read()
 assert.equal(end.cycle,2);assert.equal(end.stage,0);assert.equal(end.wins,9)
 assert.deepEqual(end.solved,[0,1,2,3])
 assert.equal(end.deck.length,15)
 await page.setViewportSize({width:844,height:390})
 await shot('09-移动横屏')
 await page.setViewportSize({width:390,height:844});await wait(280)
 await page.locator('[data-do="room"]').tap();await wait(200)
 await page.locator('[data-do="back"]').tap()
 await page.setViewportSize({width:1440,height:900})
 await click('options');await click('classic')
 await page.waitForSelector('body[data-k="kingdom"]',{state:'attached',timeout:40000})
 assert.deepEqual(await read(),end)
 await ready()
 await page.locator('[data-act="settings"]').first().click()
 await page.locator('[data-act="duel"]').click()
 await page.waitForSelector('#hud .hand .card')
 await ready()
 assert.deepEqual(await read(),end)
 await click('options');await click('motion');await click('close')
 // Pass with no defenders to exercise animated combat and the retry menu.
 for(let count=0;count<12&&(await read()).phase==='play';count++){
  await click('pass')
  await page.waitForFunction(()=>!document.querySelector('#hud').inert||!document.querySelector('#overlay').hidden)
 }
 assert.equal((await read()).phase,'lost')
 await click('assist')
 const retry=await read()
 assert.equal(retry.fight.shield,4);assert.equal(retry.stage,0)
 assert.deepEqual(retry.deck,end.deck);assert.deepEqual(retry.solved,end.solved)
 assert.deepEqual(errors,[])
 console.log('PASS offline, drag and touch, puzzles, campaign, saves, classic round-trip, loss and retry')
}finally{await chrome.close()}
