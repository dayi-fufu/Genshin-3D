const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1280,height:800},offline:true})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message.slice(0,200));console.log('ERR',errors.at(-1))})
page.on('console',e=>{if(e.type()==='error')console.log('ERRLOG',e.text().slice(0,120)),errors.push(e.text().slice(0,120))})
page.setDefaultTimeout(18000)
const url=pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href+'?classic'
const shot=async n=>{await page.waitForTimeout(390);if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'v4'+n+'.png')})}
const wait=async k=>{await page.waitForSelector('body[data-k="'+k+'"]',{timeout:40000,state:'attached'});console.log(k)}
const click=async a=>page.locator('[data-act="'+a+'"]').last().click()
const pin=a=>page.locator('[data-pin="'+a+'"]')
const read=()=>page.evaluate(()=>JSON.parse(localStorage['court.watch.2']))
const drag=async(a,b,d=0)=>{
 const p=await pin(a).boundingBox(),q=await pin(b).boundingBox()
 assert(p&&q,a+' -> '+b)
 await page.mouse.move(p.x+p.width/2,p.y+p.height/2);await page.mouse.down()
 await page.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps:3})
 await page.waitForTimeout(d);await page.mouse.up()
}
const fast=process.env.PART
if(fast){
 await page.addInitScript(fast=>{
  const done=Number(fast)
  if(!localStorage['court.watch.2'])localStorage['court.watch.2']=JSON.stringify({k:'hub',c:done,d:{age:0,hold:0,hints:0},mem:[],log:[],ends:[],done,visits:[],sec:0})
 },fast)
 await page.goto(url)
}
if(!fast){
await page.goto(url)
await wait('kingdom');await shot('kingdom')
for(let j=0;j<3;j++){
 await click('visit')
 if(j===2)await click('ringBell')
 await page.waitForFunction(n=>JSON.parse(localStorage['court.watch.2']).d.step===n,j+1,{timeout:45000})
}
await wait('night');await shot('night')
await drag('dial','door1');await shot('guard')
assert((await read()).d.lines.includes(1))
if(process.env.NIGHT){
 const groups=[[1],[3],[0],[0,2],[1,3],[2,1],[0,2,3],[3,0,1],[1,2,3],[0,1,2,3]]
 for(let j=1;j<10;j++){
  await page.waitForFunction(j=>{let d=JSON.parse(localStorage['court.watch.2']).d;return d.wave===j&&d.mode==='warn'},j)
  for(let i of groups[j])await drag('dial','door'+i)
 }
 await page.waitForFunction(()=>JSON.parse(localStorage['court.watch.2']).d.mode==='pull',null,{timeout:30000})
 await shot('pull')
 for(let i of [1,2,0,3])await drag('door'+i,'dial',1360)
 assert.deepEqual((await read()).d.lost,[1,2,0,3])
 await drag('dial','dial',4390)
}else{
 await page.addInitScript(()=>{let a=JSON.parse(localStorage['court.watch.2']);if(a.k!=='night')return;a.d.mode='hold';a.d.lost=[0,1,2,3];localStorage['court.watch.2']=JSON.stringify(a)})
 await page.reload();await wait('night');await shot('hold');await drag('dial','dial',4500)
}
await wait('fall')
await page.locator('[data-act=depart]').waitFor({timeout:60000})
await shot('fall');await click('depart')
await wait('judge');await click('read');await shot('intro')
for(let i=1;i<=5;i++)await click('read'+i)
}
if(!fast||fast<4)await require('./walk-ring.cjs')({page,wait,pin,click,read,shot},Number(fast||0)*3)
await wait('weave');await shot('loom')
for(let i=0;i<4;i++)await drag('item'+i,'slot'+i)
for(let i of [1,0,'arc',2,3,'arc',0,1,2,3]){await page.waitForTimeout(180);await drag(i==='arc'?i:'item'+i,'soil')}
await shot('final');await drag('gold','eye');await wait('old');await click('oldEnd');await wait('end')
await click('last');await wait('weave');await drag('gold','gold',1770);await wait('bless');await wait('spring');await shot('spring');await click('give');await click('give');await wait('letter')
await click('sky');await wait('end');assert.deepEqual((await read()).ends,[0,1]);assert.deepEqual(errors,[])
console.log('PASS offline')
}finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,1200));process.exitCode=1})
