const sequence=require('./sequence.cjs')
const assert=require('node:assert/strict')
module.exports=async function({page,wait,pin,click,read,shot},start=0){
 await wait('sanctuary')
 const reach=async()=>{
  const seek=(await page.locator('[data-act=focus]').textContent())==='搜寻提示'
  await click('focus')
  if(seek)await click('guide')
  await page.waitForFunction(()=>!document.querySelector('#stationControls').hidden,null,{timeout:45000})
 }
 await page.waitForSelector('#load',{state:'detached'})
 if(!start){
  await shot('arrival')
  await click('survey');await page.waitForTimeout(1400);await shot('map');await click('survey')
  await page.waitForTimeout(1300)
 }
 for(let n=start;n<12;n++){
  const key='m'+n+'-',i=Math.floor(n/3)
  if(n%3===0){
   await reach()
   await pin('note'+i).click();await click('close')
   await reach()
   await pin('key'+i).click()
  }
  if(n%3===2){
   await reach()
   await shot('before'+i)
   for(const option of [[0],[0,1],[2,0,1],[2,0,1]][i])await click('cast-'+option)
   await page.waitForTimeout(1200);await shot('after'+i)
  }
  await reach()
  if(n!==4)await pin(key+'0').waitFor({state:'visible',timeout:35000})
  else await page.waitForTimeout(600)
  console.log('station',n)
  if(n===0){
   await click('hint');await click('hint');await click('hint')
   assert.equal(await page.locator('[data-act=skip]').count(),0);await click('close')
   await pin(key+'2').click();await click('undo')
   await pin(key+'2').click();await page.reload();await wait('sanctuary');await page.waitForSelector('#load',{state:'detached'})
   assert.deepEqual((await read()).d.p.locks,[2]);await click('reset')
  }
  if(n===6){
   await click('survey');await page.waitForTimeout(2200);await shot('overview')
   await click('survey');await pin(key+'0').waitFor()
  }
  await page.waitForTimeout(650);await shot(String(n))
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
