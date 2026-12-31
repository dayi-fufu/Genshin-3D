const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1280,height:800},offline:!process.argv.includes('--live')})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message.slice(0,200));console.log('ERR',errors.at(-1))})
page.on('console',e=>{if(e.type()==='error')console.log('ERRLOG',e.text().slice(0,120)),errors.push(e.text().slice(0,120))})
page.setDefaultTimeout(18000)
const url=process.argv.includes('--live')?'https://dayi-fufu.github.io/Genshin-3D/?classic&ring='+Date.now():pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href+'?classic'
const shot=async n=>{await page.waitForTimeout(390);if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'ring-'+n+'.png')})}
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

const done=Number(process.env.DONE||0)
await page.addInitScript(({done,reduced,story})=>{
 if(!localStorage['court.watch.2'])localStorage['court.watch.2']=JSON.stringify({k:story?'judge':'hub',c:story?4:done,d:{age:0,hold:0,hints:0},done,ends:[],mem:[],visits:[],log:[],sec:0})
 localStorage['court.watch.2.settings']=JSON.stringify({hd:false,reduced})
},{done,story:process.argv.includes('--story'),reduced:process.argv.includes('--reduced')})
await page.goto(url,{timeout:90000})
if(process.argv.includes('--story')){await wait('judge');await click('read');for(let i=1;i<=5;i++)await click('read'+i)}
await require('./walk-ring.cjs')({page,wait,pin,click,read,shot},done*3)
await wait('weave');await shot('loom')
for(let i=0;i<4;i++)await drag('item'+i,'slot'+i)
for(let i of [1,0,'arc',2,3,'arc',0,1,2,3]){await page.waitForTimeout(180);await drag(i==='arc'?i:'item'+i,'soil')}
await shot('final');await drag('gold','eye');await wait('old');await click('oldEnd');await wait('end')
await click('last');await wait('weave');await drag('gold','gold',1770);await wait('bless');await wait('spring');await shot('spring');await click('give');await click('give');await wait('letter')
await click('sky');await wait('end');assert.deepEqual((await read()).ends,[0,1]);assert.deepEqual(errors,[])
console.log('PASS ring')
}finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,1200));process.exitCode=1})
