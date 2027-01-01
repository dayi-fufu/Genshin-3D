import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {replay,arenaKey} from '../src/duel/arena.mjs'
import {stats} from '../src/duel/rules.mjs'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const root=new URL('../四执之庭.html',import.meta.url).href
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},offline:true})
 page.setDefaultTimeout(30000)
 page.on('pageerror',e=>errors.push(e.message))
 const ready=()=>page.waitForSelector('#load',{state:'detached'})
 const key=k=>page.keyboard.press(k)
 const read=k=>page.evaluate(k=>JSON.parse(localStorage[k]),k)

 // Independent duel: retire a unit even after the move for this turn is spent.
 await page.goto(root+'?duel');await ready()
 let g=await read('court.duel.1')
 const k=g.fight.hand.findIndex(v=>stats(v).hp&&stats(v).cost<=g.fight.mana)
 assert(k>=0)
 const unit=g.fight.hand[k]
 await key(String(k+1));await key('1')
 g=await read('court.duel.1')
 assert.equal(g.fight.ours[0]?.id,unit.id)
 const to=g.fight.ours.findIndex((c,i)=>i>0&&!c)
 assert(to>0)
 await key('Shift+1');await key(String(to+1))
 g=await read('court.duel.1')
 assert.equal(g.fight.ours[to]?.id,unit.id);assert.equal(g.fight.ours[0],null)
 assert.equal(g.fight.moves,0)
 const hand=g.fight.hand,mana=g.fight.mana
 await key('Shift+'+(to+1))
 const retire=page.locator('[data-do="retire"]')
 await retire.waitFor()
 assert.match(await retire.getAttribute('aria-label'),/直接移出本局，不回手牌/)
 await retire.click()
 g=await read('court.duel.1')
 assert.equal(g.fight.ours[to],null)
 assert.deepEqual(g.fight.hand,hand);assert.equal(g.fight.mana,mana);assert.equal(g.fight.moves,0)
 assert.match(g.fight.log[0][1],/移出本局/)
 const saved=structuredClone(g)
 await page.reload();await ready()
 assert.deepEqual(await read('court.duel.1'),saved)

 // Standalone arena: retirement is recorded, replayable and undoable.
 await page.goto(root+'?arena');await ready()
 await page.locator('[data-do="a-start"]').last().click()
 let p=await read(arenaKey)
 assert(p.match&&p.match.actions.length===0)
 let b=replay(p,p.match).fight
 const ak=b.hand.findIndex(v=>stats(v).hp&&stats(v).cost<=b.mana)
 assert(ak>=0)
 const acard=b.hand[ak]
 await key(String(ak+1));await key('1')
 p=await read(arenaKey)
 assert.deepEqual(p.match.actions,[['play',ak,0]])
 b=replay(p,p.match).fight
 assert.equal(b.ours[0]?.id,acard.id)
 const ahand=b.hand,amana=b.mana
 await key('Shift+1')
 await page.locator('[data-do="retire"]').click()
 p=await read(arenaKey)
 assert.deepEqual(p.match.actions.map(a=>a[0]),['play','retire'])
 assert.deepEqual(p.match.actions.at(-1),['retire',0])
 assert.equal(p.match.result,undefined)
 const after=replay(p,p.match).fight
 assert.equal(after.ours[0],null);assert.deepEqual(after.hand,ahand);assert.equal(after.mana,amana)
 await page.locator('[data-do="a-undo"]').click()
 p=await read(arenaKey)
 assert.deepEqual(p.match.actions.map(a=>a[0]),['play'])
 assert.equal(replay(p,p.match).fight.ours[0]?.id,acard.id)
 assert.deepEqual(errors,[])
 console.log('PASS retire own field card in independent duel and arena; no hand return, no refund, undo and reload')
}finally{await browser.close()}
