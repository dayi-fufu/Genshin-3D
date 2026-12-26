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
const url=pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href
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
const start=async i=>{await click('altar'+i);await click('close')}
const take=async i=>{await wait('prize');await page.waitForTimeout(1530);await shot('prize'+i);await click('take');await wait('hub')}
const fast=process.env.PART
if(fast){
 await page.addInitScript(fast=>{
  const k=['layers','vine','shore','weave'][fast-1], extra=[{turn:[3,0]},{angle:2,growth:0},{picked:[],sent:[],order:[]},{n:0,bound:[],more:false}][fast-1]
  localStorage['court.watch.2']=JSON.stringify({k,c:+fast,d:{age:0,hold:0,hints:0,...extra},mem:[],log:[],ends:[],done:+fast,visits:[],sec:0})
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
await wait('hub');await shot('hub')
await start(0);await shot('city')
if(!process.env.NIGHT){for(let i=0;i<3;i++)await click('hint');await click('skip')}
await wait('city');await click('era0');await click('cross');await page.getByText('登楼',{exact:true}).waitFor();await click('era2');await click('cross');await page.getByText('读取钟楼',{exact:true}).waitFor();await click('cross')
await wait('clock');await click('cell0');await click('undo');await click('cell0');await page.reload();await wait('clock');assert.deepEqual((await read()).d.p,[6,0,5]);await click('reset')
for(let a of [0,0,0,1,1,1,1,1,1,2])await click('cell'+a)
await wait('midnight');await page.waitForTimeout(1700);await drag('needle','dawn',590)
await take(0);await start(1);await shot('cube')
for(let i=0;i<9&&(await read()).k==='cube';i++){
 if((await read()).d.wait){await page.waitForTimeout(1300);break}
 do{await click('hint')}while((await read()).d.hints<3)
 await click('auto')
}
await wait('beam')
for(let [i,n] of [[12,2],[13,1],[9,2],[2,3],[6,3],[7,1]])for(let j=0;j<n;j++)await click('cell'+i)
}
if(!fast||fast<=1){
await wait('layers');await shot('layers');for(let i of [0,0,1,1,1])await pin('bend'+i).click()
await wait('chart');for(let i of [0,0,1,1,1,2,2,2])await pin('tower'+i).click()
await wait('border');await page.waitForTimeout(1700);await drag('frame','push');await take(1)
await start(2);await wait('water');await shot('water')
for(let i of ['canal','canal','sun','sun','sun','canal','canal','canal'])await pin(i).click()
await wait('bloom');for(let i of [0,1,3,4,7,8])await click('cell'+i)
}
if(!fast||fast<=2){
await wait('vine');await pin('turn').click();await pin('turn').click();await shot('vine');await click('walk')
await wait('script');await page.waitForTimeout(1700);await click('rub');for(let i=0;i<3;i++)await click('wipe'+i)
await take(2);await start(3);}
if(!fast||fast<=3){
await wait('shore');await shot('lake')
for(let i=0;i<5;i++)await pin('soul'+i).click()
await click('remember');await wait('sort')
for(let i of [1,4,2,0,3])await pin('soul'+i).click()
await wait('send');await click('close')
for(let i of [3,0,2,4,1])await pin('soul'+i).click()
await wait('farewell');await page.waitForTimeout(1700)
await drag('rest','rest',4240);await take(3);await shot('complete')
await click('altar4');}
await wait('weave');await shot('loom')
for(let i=0;i<4;i++)await drag('item'+i,'slot'+i)
for(let i of [1,0,'arc',2,3,'arc',0,1,2,3]){await page.waitForTimeout(180);await drag(i==='arc'?i:'item'+i,'soil')}
await shot('final');await drag('gold','eye');await wait('old');await click('oldEnd');await wait('end')
await click('last');await wait('weave');await drag('gold','gold',1770);await wait('bless');await wait('spring');await shot('spring');await click('give');await click('give');await wait('letter')
await click('sky');await wait('end');assert.deepEqual((await read()).ends,[0,1]);assert.deepEqual(errors,[])
console.log('PASS offline')
}finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,1200));process.exitCode=1})
