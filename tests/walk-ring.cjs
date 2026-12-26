const sequence=require('./sequence.cjs')
const assert=require('node:assert/strict')
module.exports=async function({page,wait,pin,click,read,shot},start=0){
 await wait('sanctuary')
 for(let n=start;n<12;n++){
  const key='m'+n+'-'
  if(n!==4)await pin(key+'0').waitFor({state:'visible',timeout:35000})
  else await page.waitForTimeout(2600)
  console.log('station',n)
  if(n===0){
   await click('hint');await click('hint');await click('hint')
   assert.equal(await page.locator('[data-act=skip]').count(),0);await click('close')
   await pin(key+'2').click();await click('undo')
   await pin(key+'2').click();await page.reload();await wait('sanctuary')
   assert.deepEqual((await read()).d.p.locks,[2]);await click('reset')
  }
  if(n===6){
   await click('survey');await page.waitForTimeout(2200);await shot('overview')
   await click('survey');await pin(key+'0').waitFor()
  }
  await shot(String(n))
  for(const id of sequence[n]){
   if(id==='release'){
    await pin(key+id).waitFor()
    const r=await pin(key+id).boundingBox()
    await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down()
    await page.waitForTimeout(3300);await page.mouse.up()
   }else if(typeof id==='string'){
    await click(key+id)
    if(['left','right'].includes(id))await page.waitForTimeout(610)
   }else await pin(key+id).click()
  }
  await pin(key+'take').waitFor()
  assert.ok((await read()).d.won)
  if(n%3===2)await shot('prize'+n)
  await pin(key+'take').click()
  if(n%3===2)await click('close')
  if(n!==11)assert.equal((await read()).d.bag.length,n+1)
 }
}
