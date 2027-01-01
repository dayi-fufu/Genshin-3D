import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {start,fresh,stats,entry} from '../src/duel/rules.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const url=new URL('../四执之庭.html',import.meta.url).href
const errors=[],shots=process.env.SHOTS
if(shots)mkdirSync(shots,{recursive:true})
const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
page.setDefaultTimeout(40000)
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
const act=k=>page.locator('[data-act="'+k+'"]:visible').last().click()
const duel=k=>page.locator('[data-do="'+k+'"]:visible').last().click()
const scene=()=>page.evaluate(()=>JSON.parse(localStorage['court.journey.1']).d.position)
const battle=()=>page.evaluate(()=>JSON.parse(localStorage['court.duel.1']).fight)
const shot=async id=>{if(shots)await page.screenshot({path:shots+'/'+id+'.jpg',quality:92})}
const ready=()=>page.waitForSelector('#load',{state:'detached'})
const press=k=>page.keyboard.press(k)
const wait=ms=>page.waitForTimeout(ms)
const full=on=>page.waitForFunction(on=>!!document.fullscreenElement===on,on)
try{
 const g=start(fresh(772))
 const b=g.fight
 b.hand=[entry(1),entry(6),entry(5),entry(21),entry(24)]
 b.ours=[stats(entry(2)),stats(entry(4)),null,null]
 b.ours[0].aura='水'
 b.theirs=[null,stats(entry(7)),{...stats(entry(3)),aura:'水'},null]
 b.theirs[2].hp=8
 b.mana=5;b.cap=5
 g.reduced=true
 await page.addInitScript(state=>{
  localStorage['court.duel.1']??=JSON.stringify(state)
  localStorage['court.journey.1.settings']??=JSON.stringify({hd:false})
 },g)
 await page.goto(url);await ready()
 await act('full');await full(true)
 await press('Alt+Enter');await full(false)
 await act('begin')
 await page.waitForFunction(()=>JSON.parse(localStorage['court.journey.1']).d.position)
 const before=await scene()
 await page.mouse.click(780,315)
 await page.waitForSelector('body.looking .reticle')
 console.log('Mouse capture',await page.evaluate(()=>!!document.pointerLockElement))
 await page.mouse.move(865,340,{steps:4})
 await page.waitForFunction(yaw=>JSON.parse(localStorage['court.journey.1']).d.position[2]!==yaw,before[2])
 await shot('look')
 await press('q')
 await page.waitForSelector('body.looking',{state:'detached'})
 await press('h')
 await page.keyboard.down('Shift');await page.keyboard.down('w')
 await page.waitForSelector('#ui.running',{state:'attached'})
 await wait(540);await page.keyboard.up('w');await page.keyboard.up('Shift')
 await page.waitForSelector('#ui.running',{state:'detached'})
 await page.waitForFunction(z=>JSON.parse(localStorage['court.journey.1']).d.position[1]<z-.2,before[1])
 await act('settings');await act('set-bob')
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage['court.journey.1.settings']).bob),false)
 await act('close')
 await press('q');await page.waitForSelector('body.looking .reticle')
 await press('m');await page.waitForSelector('#dialog[open]')
 assert(!await page.evaluate(()=>!!document.pointerLockElement))
 console.log('PASS fullscreen, mouse look without dragging, sprint, bob setting, map unlock')
 await page.goto(url+'?duel');await ready()
 await duel('full');await full(true)
 await duel('full');await full(false)
 await page.mouse.move(415,510);await page.mouse.down()
 await page.mouse.move(620,510,{steps:6});await page.mouse.up()
 const moved=await battle()
 assert.equal(moved.mana,4);assert.equal(moved.moves,0)
 assert.equal(moved.ours[1].aura,'水');assert.equal(moved.ours[0].id,4)
 await page.reload();await ready()
 assert.deepEqual(await battle(),moved)
 await press('1');await press('3')
 const after=await battle()
 assert.equal(after.ours[2].id,1)
 assert.equal(after.theirs[2].hp,6)
 assert(!after.theirs[2].aura)
 assert.equal(await page.locator('.reaction').innerText(),'蒸发·2 · ×2')
 await shot('vaporize')
 await duel('rules');assert.match(await page.locator('.panel').innerText(),/超导/)
 await duel('close')
 await press('Space')
 const clash=await battle()
 assert.equal(clash.ours[1].hp,4)
 // A newly placed smith triggers its entry hit but cannot attack this turn.
 assert.equal(clash.theirs[2].aura,undefined)
 assert.equal(clash.ours[2],null)
 assert.equal(clash.theirs[2].hp,6)
 await page.reload();await ready()
 assert.deepEqual(await battle(),clash)
 await page.mouse.click(620,510);await page.mouse.click(1018,510)
 assert.equal((await battle()).ours[3].id,2)
 assert.equal((await battle()).mana,clash.mana-1)
 assert.deepEqual(errors,[])
 console.log('PASS drag swap, move, cost, reaction label, first strike, aura reload')
}finally{await browser.close()}
