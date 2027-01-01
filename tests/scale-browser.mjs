import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {fresh,start,stats,entry} from '../src/duel/rules.mjs'
import {hurt} from '../src/duel/divine.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
const shots=process.env.SHOTS,errors=[]
if(shots)mkdirSync(shots,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
 page.setDefaultTimeout(8500)
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,260))})
 page.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|Shader Error/.test(m.text()))errors.push(m.text())})
 const url=new URL('../四执之庭.html',import.meta.url).href+'?duel'
 const click=k=>page.locator('[data-do="'+k+'"]').last().click()
 const shot=async name=>{
  await page.mouse.move(2,2);await page.waitForTimeout(650)
  if(shots)await page.screenshot({path:shots+'/'+name+'.jpg',quality:94})
 }
 await page.goto(url)
 await page.waitForSelector('.weighing')
 await shot('open')
 // Three player attacks, two replies, one shielded point and a
 // reversal of tilt. No new turn or score is visible during the attacks.
 const round=start(fresh(17)),unit=id=>stats(entry(id))
 Object.assign(round.fight,{ours:[unit(1),unit(2),null,unit(5)],theirs:[null,unit(3),unit(11),null],enemyShield:1})
 round.fight.queue.fill(null)
 await page.evaluate(s=>localStorage.setItem('court.duel.1',JSON.stringify(s)),round)
 await page.reload()
 await page.waitForSelector('#load',{state:'detached'})
 await page.waitForTimeout(360)
 await page.evaluate(()=>{
  const get=s=>document.querySelector(s)
  const log=window.timeline={attacks:[],drops:[],heights:[],centers:[]}
  new MutationObserver(changes=>{
   for(const m of changes)for(const el of m.addedNodes){
    if(!el.matches?.('.impactFx')||el.classList.contains('landing'))continue
    log.attacks.push([Number(el.dataset.slot),performance.now(),JSON.parse(localStorage['court.duel.1']).fight.turn])
   }
  }).observe(get('#shell'),{childList:true})
  const left=get('.panCount.far'),right=get('.panCount.near')
  let last='敌 0我 0'
  function record(){
   const score=left.textContent+right.textContent
   if(score!==last){
    log.drops.push([score,get('.balanceCaption img')?.alt,performance.now()])
    last=score
   }
   log.centers.push((parseFloat(left.style.left)+parseFloat(right.style.left))*.5)
   if(get('.balanceCaption').style.opacity==='1')
    log.heights.push(parseFloat(left.style.top)-parseFloat(right.style.top))
   if(get('#hud').inert)requestAnimationFrame(record)
  }
  get('[data-do=pass]').click()
  requestAnimationFrame(record)
 })
 if(shots){
  await page.waitForSelector('.impactFx[data-slot="1"]',{state:'attached'})
  await page.screenshot({path:shots+'/contact.jpg',quality:95})
  await page.waitForFunction(()=>window.timeline.centers.at(-1)>24)
  await page.screenshot({path:shots+'/turn.jpg',quality:95})
  await page.waitForSelector('.settling .balanceCaption img[alt="雷"]')
  await page.screenshot({path:shots+'/drop.jpg',quality:95})
  await page.waitForSelector('.settling .balanceCaption img[alt="冰"]')
  await page.screenshot({path:shots+'/counter.jpg',quality:95})
 }
 await page.waitForFunction(()=>!document.querySelector('#hud').inert,null,{timeout:22000})
 const {attacks,drops,heights,centers}=await page.evaluate(()=>window.timeline)
 assert.deepEqual(attacks.map(a=>a[0]),[0,1,3,5,6])
 assert(attacks.every(([,t,turn],i)=>turn===1&&(!i||t-attacks[i-1][1]>300)))
 assert.deepEqual(drops.map(a=>a.slice(0,2)),[
  ['敌 1我 0','火'],['敌 2我 0','雷'],['敌 3我 0','雷'],['敌 4我 0','雷'],['敌 4我 1','冰'],['敌 4我 2','冰']
 ])
 assert(drops.every(([,tag,t],i)=>t-(i?drops[i-1][2]:attacks.at(-1)[1])>240))
 // Projected labels travel with the scale. It is level on arrival and
 // the camera must return to the left-rail position before the next play.
 assert(Math.abs(heights[0])<.1)
 const middle=centers.findIndex(x=>Math.abs(50-x)<1)
 assert(centers[0]<16&&middle>0&&Math.abs(centers.at(-1)-centers[0])<1)
 for(const path of [centers.slice(0,middle),centers.slice(middle)])
  assert(new Set(path.filter(x=>x>16&&x<49).map(Math.round)).size>=5)
 const peak=Math.max(...heights)
 assert(peak>10&&heights.at(-1)<peak-3&&heights.at(-1)>4)
 assert(new Set(heights.map(n=>n.toFixed(1))).size>12)
 await page.mouse.move(620,510)
 assert.match(await page.locator('#info').innerText(),/王城卫士/)
 await page.mouse.click(180,446)
 await page.waitForSelector('.panDetail')
 await click('close')
 console.log('PASS camera turn and return, picking, individual attacks and crystal landings, delayed save and gradual tilt')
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
