const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader'],headless:true})
try{
const page=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,offline:true})
const errors=[]
page.on('pageerror',e=>{console.log(e.message.slice(0,160));errors.push(e.message.slice(0,80))})
page.setDefaultTimeout(15000)
const wait=k=>page.waitForSelector('body[data-k="'+k+'"]',{state:'attached'})
const tap=a=>page.locator('[data-act="'+a+'"]').last().tap()
const pin=a=>page.locator('[data-pin="'+a+'"]')
const read=()=>page.evaluate(()=>JSON.parse(localStorage['court.watch.2']))
const shot=async n=>{await page.waitForTimeout(520);if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'v4'+n+'.png')})}
await page.addInitScript(()=>{
 const [k,c]=location.search.slice(1).split(',')
 if(!k){localStorage['court.watch.2']=JSON.stringify({k:'night',c:0,d:{age:0,hints:0,hold:0,mode:'warn',wave:0,lines:[],lost:[],power:0,shock:0,ratio:1,hit:[],active:[]},done:0,ends:[],mem:[],visits:[],log:[],sec:0});return}
 const n=+c
 localStorage['court.watch.2']=JSON.stringify({k,c:n,d:{age:0,hints:0,hold:0,blank:[]},done:n,ends:n===4?[1]:[],ending:1,mem:[],visits:[0,1,2,3],log:[],sec:0})
})
const url=pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href
const goto=async(k,c)=>{await page.goto(url+(k==='night'?'':'?'+k+','+c));await wait(k);await page.waitForTimeout(460)}
const session=await page.context().newCDPSession(page)
const drag=async(a,b)=>{
 const center=async k=>{let r=await pin(k).boundingBox();return {x:r.x+r.width/2,y:r.y+r.height/2}}
 const u=await center(a),v=await center(b)
 for(let i=0;i<=7;i++){
  let type=i===0?'touchStart':i===7?'touchEnd':'touchMove',f=i/6
  await session.send('Input.dispatchTouchEvent',{type,touchPoints:i<7?[{x:u.x+(v.x-u.x)*f,y:u.y+(v.y-u.y)*f}]:[]})
  await page.waitForTimeout(81)
 }
}
await goto('night');await drag('dial','door1');assert((await read()).d.lines.includes(1));await shot('mobile')
console.log('touch drag passed')
await goto('midnight',0);await drag('needle','dusk');await wait('freeze');await tap('unfreeze');await wait('midnight')
console.log('time loop passed')
await goto('border',1);await drag('frame','seal');await wait('wall');await tap('open');await wait('border')
console.log('wall passed')
await goto('script',2);await shot('paper');await tap('write');await wait('oath');await tap('erase');await wait('script')
await page.waitForTimeout(1800);await tap('rub');for(let i=0;i<3;i++)await tap('wipe'+i)
await wait('prize');await shot('prize2')
console.log('oath and eraser passed')
await goto('end',4);await tap('tour');await wait('hub')
await pin('altar1').tap();await tap('close');await tap('memory');await tap('close');await tap('hub')
await tap('end');await tap('replay');await wait('night');await tap('end');await wait('end')
assert.deepEqual((await read()).mem,[1]);assert.deepEqual(errors,[])
console.log('PASS tour, memories, replay')
}finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,550));process.exitCode=1})
