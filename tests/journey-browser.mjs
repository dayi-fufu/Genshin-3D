import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdirSync} from 'node:fs'
import {best} from './balance.mjs'
import sequence from './sequence.cjs'
import {spells} from '../src/chain.mjs'
import {guests,conclude,firstFaction,starters} from '../src/journey.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const chrome=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const root=new URL('../四执之庭.html',import.meta.url).href
const errors=[],shots=process.env.SHOTS
if(shots)mkdirSync(shots,{recursive:true})
const page=await chrome.newPage({viewport:{width:1440,height:900},offline:true,deviceScaleFactor:shots?1:.65})
page.setDefaultTimeout(45000)
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,200),e.stack.slice(0,360))})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
const wait=ms=>page.waitForTimeout(ms)
const control=k=>page.locator('[data-act="'+k+'"]').first()
const pin=k=>page.locator('[data-pin="'+k+'"]')
const click=k=>control(k).click()
const duel=k=>page.locator('[data-do="'+k+'"]').last().click()
const read=()=>page.evaluate(()=>JSON.parse(localStorage['court.journey.1']))
const shot=async n=>{
 if(!shots)return
 await page.mouse.move(2,2);await wait(530)
 await page.screenshot({path:shots+'/'+n+'.jpg',quality:93})
}
const ready=()=>page.waitForSelector('#load',{state:'detached'})
const idle=()=>page.waitForFunction(()=>{
 const root=document.querySelector('#arena')?.shadowRoot
 return root&&(!root.querySelector('#hud').inert||!root.querySelector('#overlay').hidden)
})
let defenseStart
async function shortDefense(state){
 const other=await chrome.newPage({viewport:{width:1280,height:800},offline:true,deviceScaleFactor:.65})
 other.setDefaultTimeout(45000)
 other.on('pageerror',e=>errors.push(e.message))
 try{
  await other.addInitScript(save=>{
   if(sessionStorage.epilogue){
    localStorage['court.journey.1']=sessionStorage.epilogue
    sessionStorage.removeItem('epilogue')
   }else localStorage['court.journey.1']??=JSON.stringify(save)
   localStorage['court.journey.1.settings']=JSON.stringify({reduced:true,hd:false})
  },state)
  await other.goto(root)
  await other.waitForSelector('#load',{state:'detached'})
  const readOther=()=>other.evaluate(()=>JSON.parse(localStorage['court.journey.1']))
  for(let turn=1;turn<=12;turn++){
   await other.waitForFunction(()=>!document.querySelector('#arena').shadowRoot.querySelector('#hud').inert)
   await other.keyboard.press('Space')
   await other.waitForFunction(n=>JSON.parse(localStorage['court.journey.1']).journey.fight.saved.length===n,turn)
   if((await readOther()).journey.phase==='ruin')break
  }
  await other.locator('[data-do="receive"]').click()
  await other.locator('[data-act="depart"]').waitFor({timeout:40000})
  const short=await readOther()
  assert.equal(short.k,'fall')
  await other.locator('[data-act="depart"]').click()
  await other.locator('#dialog [data-act="survivors"]').click()
  assert.equal((await readOther()).k,'sanctuary')
  assert.equal(await other.locator('.register article').count(),short.journey.rescue.turns)
  console.log('PASS short stand, city fell, letters',short.journey.rescue.saved)
  // Separately exercise the creation epilogue with this shorter convoy.
  // The main page plays the actual trials and loom without skipping.
  conclude(short,0)
  await other.evaluate(save=>{sessionStorage.epilogue=JSON.stringify(save)},short)
  const home=other
  await home.reload()
  await home.locator('[data-act="haven"]').click()
  await home.locator('[data-act="survivors"]').click()
  const roster=await home.locator('.register button[data-act^="meet-"]').evaluateAll(nodes=>nodes.map(n=>n.dataset.act.slice(5)))
  assert.deepEqual(roster,short.journey.rescue.saved)
  for(const id of roster){
   await home.locator('[data-act="meet-'+id+'"]').click()
   await home.locator('[data-pin="speak-'+id+'"]').waitFor()
   await home.keyboard.press('e')
   await home.locator('.letterHome [data-act=close]').click()
   await home.locator('[data-act="survivors"]').click()
  }
  await home.reload()
  await home.waitForSelector('#load',{state:'detached'})
  assert.deepEqual(await home.evaluate(()=>JSON.parse(localStorage['court.journey.1']).journey.rescue.met),roster)
  console.log('PASS short convoy reunion and reload',roster)
  return short.journey.rescue
 }finally{await other.close()}
}
async function fight(id){
 await click('fight-'+id);await idle()
 if(id==='girl'){
  await duel('leave');await duel('withdraw')
  assert.equal((await read()).journey.cleared.length,0)
  await pin('local-girl').waitFor()
  await page.keyboard.press('e');await click('fight-girl');await idle()
  const state=(await read()).journey
  await page.reload();await ready();await idle()
  assert.deepEqual((await read()).journey,state)
 }
 const intent=page.locator('[data-do="tactics"]')
 const tactical=!Object.hasOwn(guests,id)&&id!=='nail'
 assert.equal(await intent.count(),Number(tactical))
 if(id==='fire'||id==='law'){
  const before=await read()
  await duel('tactics')
  await page.locator('.panel.tactics').getByText('元素击',{exact:true}).waitFor()
  await shot('journey-tactics-'+id);await duel('close')
  assert.deepEqual((await read()).journey.fight,before.journey.fight)
 }
 if(id==='nail')defenseStart=await read()
 if(id==='guard1'){
  await duel('hourglass');await duel('rewind')
  assert.equal((await read()).journey.fight.hourglass,false)
 }
 if(id==='girl'){
  await duel('forecast');await shot('journey-forecast');await duel('close')
 }
 if(['girl','god0','law','fire','nail'].includes(id))await shot('journey-'+id)
 let steps=0,losses=0,seenMove=false
 for(;;){
  const g=(await read()).journey
  assert.equal(g.contract?.id,id)
  if(g.phase==='victory'||g.phase==='ruin')break
  if(g.phase==='lost'){assert(++losses<24);await duel('assist');await idle();continue}
  assert.equal(g.phase,'play');assert(++steps<500,'stalled')
  if(tactical&&g.fight.orders?.length){
   await intent.hover()
   const summary=await page.locator('#info').innerText()
   for(const line of g.fight.orders)assert(summary.includes(line),line)
   if(!seenMove&&g.fight.orders.length===2){
    await shot('journey-move-'+id);seenMove=true
   }
  }
  const a=best(g)
  if(!a){
   await page.keyboard.press('Space');await idle()
   if(id==='nail'){
    const state=(await read()).journey
    assert.equal(state.fight.saved.length,g.fight.turn)
    if(g.fight.turn===2){
     await page.reload();await ready();await idle()
     assert.deepEqual((await read()).journey,state)
    }
    if([2,5,8].includes(g.fight.turn))await shot('journey-nail'+g.fight.turn)
   }
  }else if(a[0]==='purge')await duel('purge')
  else{
   if(a[0]==='play'){
    await page.keyboard.press(String(a[1]+1))
    await page.keyboard.press(String(a[2]+1))
   }else{
    const r=await page.locator('#arena').boundingBox()
    for(const lane of a.slice(1))await page.mouse.click(720+(lane-1.5)*r.height*.228,r.y+r.height*.59)
   }
   assert.notDeepEqual((await read()).journey.fight.log,g.fight.log,'action '+a)
  }
 }
 if(id==='nail')await shot('journey-rescued')
 await duel('receive')
 const next=await read()
 assert(next.journey.cleared.includes(id))
 console.log('PASS duel',id,steps,'actions',losses,'retries')
 if(!['nail','god0','law'].includes(id))await click('close')
}
async function reach(){
 await control('focus').waitFor()
 if(await control('focus').textContent()==='回正')return
 await click('focus')
 if(await control('guide').isVisible())await click('guide')
 await page.waitForFunction(()=>!document.querySelector('#stationControls').hidden,null,{timeout:50000})
}
async function chapter(i){
 await reach()
 await pin('note'+i).click()
 await click('close')
 await reach()
 await pin('key'+i).waitFor()
 if(!i)await shot('journey-guardian')
 await pin('key'+i).click()
 assert.equal((await read()).d.field.keys[i],false)
 await fight('guard'+i)
 assert.equal((await read()).d.field.keys[i],true)
 for(let n=i*3;n<i*3+3;n++){
  if(n%3===2){
   await reach()
   for(const option of spells[i])await click('cast-'+option)
  }
  await reach()
  const key='m'+n+'-'
  if(n!==4)await pin(key+'0').waitFor()
  if(n===0)await shot('journey-clock')
  for(const id of sequence[n]){
   if(id==='release'){
    const target=pin(key+id)
    await target.hover();await page.mouse.down();await wait(2900);await page.mouse.up()
   }else if(typeof id==='string'){
    await click(key+id)
    if(id==='left'||id==='right')await page.waitForFunction(()=>!document.querySelector('#stationControls').hidden)
   }else await pin(key+id).click()
  }
  await pin(key+'take').click()
  if(n===0)await shot('journey-award')
  if(n%3===2){
   assert.equal((await read()).d.throne,true)
   if(i===0){
    await click('close');await page.reload();await ready()
    await pin(key+'take').click()
   }else await click('invite-god'+i)
   await fight('god'+i)
  }else await click('close')
  if(n===0){
   const before=await read()
   await click('pouch');await click('travel');await click('roster');await page.locator('#dialog [data-act="travel"]').click()
   const after=await read()
   assert.equal(after.k,'sanctuary');assert.deepEqual(after.d.p,before.d.p)
   assert.deepEqual(after.d.bag,before.d.bag)
  }
  console.log('PASS station',n+1)
 }
}
try{
 await page.addInitScript(()=>{localStorage['court.journey.1.settings']=JSON.stringify({reduced:true,hd:false})})
 await page.goto(root);await ready()
 await control('begin').waitFor();await page.keyboard.press('Escape');await shot('journey-start')
 for(let i=firstFaction;i<starters.length;i++){
  await click('starter-'+i);await click('preview-deck')
  assert.deepEqual(await page.locator('.cardList canvas').evaluateAll(els=>els.map(el=>Number(el.dataset.portrait.split(':')[0]))),starters[i].ids)
  await click('pick-again')
 }
 await click('family-0')
 await click('starter-3');await click('preview-deck')
 assert.equal(await page.locator('.cardList canvas').count(),10)
 await click('pick-again');await click('starter-3');await click('begin')
 await shot('journey-city')
 for(const id of Object.keys(guests)){
  await click('roster')
  if(id==='girl')await shot('journey-roster')
  await click('find-'+id);await pin('local-'+id).waitFor()
  await page.keyboard.press('e');await control('fight-'+id).waitFor()
  if(id==='scholar')await shot('journey-invite')
  if(id==='girl'||id==='vendor'){
   await fight(id)
   if(id==='vendor'){await wait(3200);await shot('journey-disaster')}
  }
  else await click('close')
 }
 await click('my-deck');await click('store-a0');await click('reserve')
 assert.equal((await read()).journey.archive.length,1)
 await click('store-r0');await click('close')
 assert((await read()).d.siege)
 const before=(await read()).d.position
 await page.keyboard.down('w');await wait(820);await page.keyboard.up('w')
 await wait(1100);assert.notDeepEqual((await read()).d.position,before)
 for(const id of ['pack','fire','font','gate','nail']){
  await click('fronts')
  if(id==='pack')await shot('journey-fronts')
  await click('track-'+id)
  await pin('invite-'+id).waitFor()
  if(id==='gate')await shot('journey-bridge')
  await pin('invite-'+id).click();await fight(id)
 }
 assert.equal((await read()).k,'fall')
 const rescue=(await read()).journey.rescue
 assert.deepEqual(rescue.saved.slice(0,2),['girl','vendor'])
 console.log('evacuated',rescue.saved)
 await control('depart').waitFor({timeout:40000});await shot('journey-ruins')
 await click('depart')
 await page.locator('#dialog [data-act=survivors]').click();await shot('journey-mail');await click('close')
 await chapter(0)
 await shot('journey-fork')
 const fork=await read()
 await page.reload();await ready()
 assert.deepEqual((await read()).journey,fork.journey)
 await click('route-defy')
 await click('invite-law');await fight('law')
 assert.equal((await read()).ending,1);await shot('journey-freedom')
 await click('revisit');await click('route-create')
 assert.deepEqual((await read()).journey.rescue,rescue)
 assert.equal((await read()).journey.route,'create')
 assert((await read()).journey.archive.some(c=>c.id===22))
 assert.equal(await control('invite-law').count(),0)
 for(let i=1;i<4;i++)await chapter(i)
 assert.equal((await read()).k,'weave')
 await shot('journey-loom')
 const choose=async id=>{await pin(id).waitFor();await pin(id).press('Enter')}
 for(let i=0;i<4;i++){await choose('item'+i);await choose('slot'+i)}
 for(const id of [1,0,'arc',2,3,'arc',0,1,2,3]){await choose(id==='arc'?id:'item'+id);await choose('soil')}
 await choose('gold');await choose('eye')
 await click('give');await click('give');await click('sky')
 await control('cycle').waitFor()
 assert.equal((await read()).ending,0)
 assert.deepEqual((await read()).ends,[1,0])
 await shot('journey-created')
 await click('haven');await shot('journey-haven')
 assert.equal((await read()).k,'haven')
 for(const id of rescue.saved){
  await click('survivors');await click('meet-'+id)
  await pin('speak-'+id).waitFor()
  if(id==='girl')await shot('journey-meet')
  await page.keyboard.press('e')
  await page.locator('.letterHome').waitFor()
  if(id==='girl'){assert.match(await page.locator('.letterHome').innerText(),/风车菊/);await shot('journey-friend')}
  await click('close')
 }
 await page.reload();await ready()
 assert.deepEqual((await read()).journey.rescue.met,rescue.saved)
 await click('afterword');await click('cycle');await click('starter-1');await click('begin')
 const g=(await read()).journey
 assert.equal(g.starter,1);assert.equal(g.cycle,2);assert(g.archive.length>10)
 // Release the first 3D city and card table before loading the alternate
 // rescue in an isolated browser context on memory-constrained machines.
 await page.close()
 const shortRescue=await shortDefense(defenseStart)
 assert(shortRescue.turns<rescue.turns)
 assert.deepEqual(rescue.saved.slice(0,shortRescue.turns),shortRescue.saved)
 assert.deepEqual(errors,[])
 console.log('PASS campaign, all trials, two endings, new cycle')
}catch(e){
 if(!page.isClosed()){
  console.log(await page.locator('body').innerText().then(s=>s.slice(0,560)))
  await shot('journey-error')
 }
 throw e
}finally{await chrome.close()}
