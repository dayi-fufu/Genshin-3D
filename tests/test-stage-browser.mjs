import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {replay,arenaKey,TEST_DEFAULTS} from '../src/duel/arena.mjs'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const root=new URL('../四执之庭.html?arena',import.meta.url).href
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>errors.push(e.message))
 const state=()=>page.evaluate(k=>JSON.parse(localStorage[k]),arenaKey)
 const ready=()=>page.waitForSelector('#load',{state:'detached'})
 const click=k=>page.locator('[data-do="'+k+'"]').last().click()
 await page.goto(root);await ready()
 await click('a-test')
 assert.deepEqual(await page.locator('[data-test]').evaluateAll(es=>es.map(e=>[e.dataset.test,e.value])),
  [['hp','1000'],['atk','0'],['lane','2']])
 await page.locator('[data-test="hp"]').fill('2500')
 await page.locator('[data-test="atk"]').fill('7')
 await page.locator('[data-test="lane"]').fill('1')
 let p=await state()
 assert.equal(p.foe,'test');assert.deepEqual(p.test,{hp:2500,atk:7,lane:1})
 await click('a-start')
 p=await state()
 assert.equal(p.match.setup.foe,'test');assert.deepEqual(p.match.setup.test,{hp:2500,atk:7,lane:1})
 let g=replay(p,p.match),b=g.fight
 assert.equal(b.testing,true)
 assert.equal(b.theirs.filter(Boolean).length,1)
 assert.equal(b.theirs[0].name,'训练木桩');assert.equal(b.theirs[0].hp,2500);assert.equal(b.theirs[0].atk,7)
 assert.deepEqual(b.queue,[null,null,null,null])
 await click('pass');await page.waitForFunction(()=>JSON.parse(localStorage['court.arena.1']).match?.actions.length===1)
 p=await state();g=replay(p,p.match);b=g.fight
 assert.equal(b.turn,2);assert.equal(b.theirs.filter(Boolean).length,1);assert.equal(b.theirs[0].hp,2500)
 await click('a-home');await ready()
 await page.locator('[data-test="hp"]').fill('0')
 await click('a-testdefault')
 assert.deepEqual(await page.locator('[data-test]').evaluateAll(es=>es.map(e=>e.value)),['1000','0','2'])
 assert.deepEqual((await state()).test,TEST_DEFAULTS)
 await click('a-tier:0')
 assert.equal((await state()).foe,'girl')
 await click('a-test')
 assert.equal((await state()).foe,'test')
 assert.deepEqual(errors,[])
 console.log('PASS test-stage defaults, custom hp/atk/lane, start, pass, reset and switching opponents')
}finally{await browser.close()}
