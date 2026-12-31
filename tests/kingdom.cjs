const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
const url=pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href+'?classic'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:900,height:475},offline:true,isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message.slice(0,240)))
  page.setDefaultTimeout(60000)
  await page.addInitScript(()=>{
   const key='court.watch.2'
   if(!localStorage[key])localStorage[key]=JSON.stringify({k:'water',c:2,done:2,d:{age:1,hold:0,hints:1,turn:[2,3],beds:[true,false,false]},visits:[0,1,2],log:[],ends:[],sec:302,mem:[0]})
  })
  const wait=k=>page.locator('[data-k="'+k+'"]').waitFor({state:'attached'})
  const btn=id=>page.locator('[data-act="'+id+'"]').last()
  const tap=async id=>btn(id).tap()
  const read=()=>page.evaluate(()=>JSON.parse(localStorage['court.watch.2']))
  async function ensureOld(){
   const save=await read()
   assert.equal(save.k,'sanctuary');assert.equal(save.done,2)
   assert.equal(save.d.stage,6);assert.deepEqual(save.d.p.water,[8,0,0]);assert.deepEqual(save.mem,[0])
  }
  await page.goto(url);await wait('sanctuary')
  await tap('settings');await tap('preview');await wait('kingdom')
  await ensureOld();await page.reload();await wait('sanctuary');await ensureOld()
  console.log('PASS reload during side story')
  await tap('settings');await tap('preview');await wait('kingdom')
  await page.locator('[data-pin=visit0]').tap()
  for(let i=0;i<2;i++){
   await btn('visit').waitFor()
   await ensureOld();await tap('visit')
  }
  await tap('ringBell');await wait('fall');await ensureOld()
  await btn('depart').waitFor()
  if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'kingdom-touch.png')})
  await tap('depart');await wait('sanctuary');await ensureOld()
  assert.deepEqual(errors,[])
  console.log('PASS touchscreen walking tour, destruction, return to saved puzzle')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,600));process.exitCode=1})
