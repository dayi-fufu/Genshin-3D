const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),http=require('node:http')
const base='/Genshin-3D/'
const published=process.argv.includes('--live')
const folder=path.resolve(__dirname,'../docs')
async function main(){
 const host=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname
  if(!p.startsWith(base)||!(p===base||/^assets\/[a-z0-9]+\.(mp3|avif|jpg|webp|mp4)$/i.test(p.slice(base.length)))){
   res.writeHead(404).end();return
  }
  const file=path.join(folder,p.slice(base.length)||'index.html')
  if(!fs.existsSync(file)){res.writeHead(404).end();return}
  const mime={'.webp':'image/webp','.jpg':'image/jpeg','.avif':'image/avif','.mp3':'audio/mpeg','.mp4':'video/mp4','.html':'text/html'}
  res.setHeader('Content-Type',mime[path.extname(file)])
  res.end(fs.readFileSync(file))
 })
 if(!published)await new Promise(resolve=>host.listen(0,'127.0.0.1',resolve))
 const url=published?'https://dayi-fufu.github.io'+base:'http://127.0.0.1:'+host.address().port+base
 let browser
 try{
  browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  await page.addInitScript(()=>{
   window.loadSamples=[]
   document.addEventListener('DOMContentLoaded',()=>{
    const meter=document.querySelector('#load [role=progressbar]')
    if(!meter)return
    const sample=()=>window.loadSamples.push(Number(meter.getAttribute('aria-valuenow')))
    sample()
    new MutationObserver(sample).observe(meter,{attributeFilter:['aria-valuenow']})
   })
  })
  // Hold one texture on the local server to inspect a genuine partial load.
  let resume
  if(!published){
   const blocked=new Promise(resolve=>{resume=resolve})
   await page.route('**/assets/ivy.avif*',async route=>{await blocked;await route.continue()},{times:1})
  }
  page.on('pageerror',e=>{console.error(e.message.slice(0,160));errors.push(e.message.slice(0,160))})
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(0,120)])})
  page.setDefaultTimeout(60000)
  await page.goto(url+'?duel',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#hud .hand .card')
  await page.waitForSelector('#load',{state:'detached'})
  await page.locator('[data-do="pick:0"]').click()
  await page.mouse.click(366,452)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage['court.duel.1']).fight.ours[0].id),0)
  console.log('PASS new game, first play on Pages')
  const response=await page.goto(url+'?classic',{waitUntil:'domcontentloaded'})
  assert.equal(response.status(),200)
  if(!published){
   await page.waitForFunction(()=>window.loadSamples.at(-1)>65&&document.querySelector('#load img'))
   assert((await page.evaluate(()=>window.loadSamples.at(-1)))<100)
   if(process.env.SHOTS)await page.screenshot({path:path.join(process.env.SHOTS,'loading.png')})
   resume()
  }
  await page.waitForSelector('body[data-k="kingdom"]',{state:'attached'})
  await page.waitForSelector('#load',{state:'detached'})
  const progress=await page.evaluate(()=>window.loadSamples)
  assert.equal(progress[0],0)
  assert(progress.some(x=>x>0&&x<100))
  assert(progress.every((x,i)=>!i||x>=progress[i-1]))
  assert.equal(progress.at(-1),100)
  console.log('PASS loading progress',progress.join(' '))
  const files=await page.evaluate(async()=>{
   const paths=[...Object.values(window.art).filter(x=>typeof x==='string'),...Object.values(art.voice).map(x=>x.url),...Object.values(art.cutins)]
   return await Promise.all(paths.map(async url=>{
    const result=await fetch(url)
    if(!result.ok)throw new Error(url+' '+result.status)
    const data=await result.arrayBuffer()
    const hash=await crypto.subtle.digest('SHA-256',data)
    const version=Array.from(new Uint8Array(hash)).map(n=>n.toString(16).padStart(2,'0')).join('').slice(0,12)
    if(!url.endsWith('?v='+version))throw Error('Unexpected content for '+url)
    return url
   }))
  })
  assert.equal(files.length,fs.readdirSync(path.join(folder,'assets')).length)
  console.log('PASS',url,response.status(),await page.title(),files.length,'assets')
  await page.locator('[data-act=visit]').click()
  await page.waitForFunction(()=>JSON.parse(localStorage['court.watch.2']).d.step===1)
  assert.equal(await page.locator('#load').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS WebGL opening and first interaction')
  if(!published){
   // A failed request must leave a working retry action without resetting the save.
   await page.route('**/assets/bronze.avif*',route=>route.abort(),{times:1})
   await page.reload({waitUntil:'domcontentloaded'})
   await page.locator('#load.failed button').waitFor()
   assert((await page.evaluate(()=>window.loadSamples.at(-1)))<100)
   await page.locator('#load.failed button').click()
   await page.waitForSelector('#load',{state:'detached'})
   assert.equal(await page.evaluate(()=>window.loadSamples.at(-1)),100)
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage['court.watch.2']).d.step),1)
   assert.deepEqual(errors,[])
   console.log('PASS failed texture, retry and restored save')
  }
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.locator('[data-act="begin"]').click()
  await page.locator('[data-act="roster"]').click()
  assert.equal(await page.locator('.who').count(),5)
  assert.deepEqual(errors,[])
  console.log('PASS campaign roster on Pages')
 }finally{
  if(browser)await browser.close()
  if(host.listening)host.close()
 }
}
main().catch(e=>{console.error(e.message.slice(0,540));process.exitCode=1})
