const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
const url=process.argv.includes('--live')?'https://dayi-fufu.github.io/Genshin-3D/?classic':pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href+'?classic'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:800},offline:url.startsWith('file:')})
  const errors=[]
  page.on('pageerror',err=>{console.log(err.message.slice(0,180));errors.push(err.message.slice(0,180))})
  page.setDefaultTimeout(32000)
  const button=id=>page.locator('[data-act="'+id+'"]').last()
  const click=id=>button(id).click()
  const shot=async name=>{
   await page.waitForTimeout(560)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'town-'+name+'.png')})
   console.log(name,await page.locator('#borough').textContent(),await page.locator('.pin:not([hidden])').allTextContents())
  }
  await page.goto(url)
  await button('atlas').waitFor();await shot('start')
  await page.keyboard.press('m');await shot('atlas')
  for(const id of ['palace','west','house','library','east','forge','bridge','market']){
   await click('warp-'+id);await shot(id)
   if(id!=='market')await click('atlas')
  }
  await click('visit')
  await button('visit').waitFor();await shot('stall')
  const travel=async id=>{await click('atlas');await click('warp-'+id)}
  const talk=async id=>{
   const pin=page.locator('[data-pin="local-'+id+'"]')
   await pin.waitFor({timeout:46000})
   await page.keyboard.press('e')
   await page.locator('#dialog[open] .conversation').waitFor()
   await shot('talk-'+id)
   await click('accept-'+id)
  }
  const approach=async id=>{
   await page.keyboard.down('w')
   try{await page.locator('[data-pin="local-'+id+'"]').waitFor({timeout:13500})}
   finally{await page.keyboard.up('w')}
  }
  await talk('girl')
  await travel('house');await talk('mother')
  await travel('east');await approach('cart');await talk('cart')
  await travel('forge');await talk('drive')
  await travel('library');await approach('book');await talk('book')
  await travel('palace');await approach('seal');await talk('seal')
  await page.reload()
  await button('atlas').waitFor()
  const read=()=>page.evaluate(()=>JSON.parse(localStorage['court.watch.2']).d)
  assert.deepEqual(Object.keys((await read()).errands).sort(),['apple','cog','delivered','drive','map','seal'])
  assert((await read()).position[1]<-29)
  await travel('palace')
  await talk('warden')
  await travel('bridge')
  await talk('knight')
  assert((await read()).errands.relief)
  await click('atlas');await shot('complete');await click('warp-market')
  await click('visit');await button('visit').waitFor()
  await click('visit');await button('ringBell').waitFor()
  await page.locator('#dialog [data-act=close]').first().click()
  assert.equal((await read()).step,2)
  console.log('PASS quests, position after reload and cancel bell')
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,610));process.exitCode=1})
