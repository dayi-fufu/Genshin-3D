const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),http=require('node:http')
const base='/Genshin-3D/'
const published=process.argv.includes('--live')
const folder=path.resolve(__dirname,'../docs')
async function main(){
 const host=http.createServer((req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname
  if(!p.startsWith(base)||!(p===base||/^assets\/[a-z0-9]+\.(mp3|avif)$/i.test(p.slice(base.length)))){
   res.writeHead(404).end();return
  }
  const file=path.join(folder,p.slice(base.length)||'index.html')
  if(!fs.existsSync(file)){res.writeHead(404).end();return}
  const mime={'.avif':'image/avif','.mp3':'audio/mpeg','.html':'text/html'}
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
  page.on('pageerror',e=>{console.error(e.message.slice(0,160));errors.push(e.message.slice(0,160))})
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url().slice(0,120)])})
  page.setDefaultTimeout(60000)
  const response=await page.goto(url,{waitUntil:'domcontentloaded'})
  assert.equal(response.status(),200)
  await page.waitForSelector('body[data-k="kingdom"]',{state:'attached'})
  await page.waitForSelector('#load',{state:'detached'})
  const files=await page.evaluate(async()=>{
   const paths=[...Object.values(window.art).filter(x=>typeof x==='string'),...Object.values(art.voice).map(x=>x.url)]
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
  assert.deepEqual(errors,[])
  console.log('PASS WebGL opening and first interaction')
 }finally{
  if(browser)await browser.close()
  if(host.listening)host.close()
 }
}
main().catch(e=>{console.error(e.message.slice(0,540));process.exitCode=1})
