const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader'],headless:true})
 try{
 const page=await browser.newPage({viewport:{width:1040,height:650},offline:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message.slice(0,100));console.log(errors.at(-1))})
 page.setDefaultTimeout(18000)
 await page.addInitScript(()=>{
  const [k,c,idx]=location.search.replace(/^\?classic&?/,'').split(','),wave=Number(idx)
  const d={age:k==='night'?(wave===9?2.7:6.7):0,hints:0,hold:0,mode:'warn',wave,lines:[0,1,2,3],lost:[],active:[],hit:[],shock:0,ratio:1,power:0,blank:[],p:[0,0,7]}
  if(k==='sanctuary'){
   d.stage=wave
   d.bag=['凝时锚','回响钟芯','晨昏针','折光镜','双界楔','未闭门','半壶甘霖','越冬芽','留白种','引渡铃','无名钥'].slice(0,wave)
   d.won=false;d.past=[]
   d.p=wave===2?{beat:2,last:2}:wave===8?{cut:[1],pollen:[]}:{freed:3}
  }
  localStorage['court.watch.2']=JSON.stringify({k,c:+c,d,mem:[],log:[],sec:0,done:+c,ends:[],visits:[]})
  window.log=[];window.voices=[]
  const Original=window.Audio
  window.Audio=class extends Original{
   constructor(src){
    super(src)
    if(src===window.art.garden)return
    window.voices.push(this)
    for(const type of ['playing','pause','ended','error'])this.addEventListener(type,()=>window.log.push(this.dataset.line+' '+type))
   }
  }
 })
 const url=pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href+'?classic'
 const go=async(k,c=0,i=0)=>{
  await page.goto(url+'&'+k+','+c+','+i)
  await page.waitForSelector('#load',{state:'detached'})
  await page.keyboard.press('Shift')
 }
 const click=a=>page.locator('[data-act="'+a+'"]').last().click()
 const heard=async(id,event='playing')=>{
  await page.waitForFunction(x=>window.log.includes(x),id+' '+event)
  assert(await page.evaluate(id=>voices.some(a=>a.dataset.line===id&&a.src===art.voice[id].url&&Math.abs(a.duration-art.voice[id].duration)<.15),id))
  console.log(id,event)
 }
 for(const [i,id] of [[0,'A01'],[1,'A02'],[2,'A03'],[9,'A04']]){await go('night',0,i);await heard(id)}
 await heard('A05')
 await go('sanctuary',2,8);await page.locator('[data-pin=m8-3]').click();await heard('A06')
 await go('old');await heard('A07')
 await go('judge',4);await heard('B01')
 await click('settings');await heard('B01','pause');await click('close')
 await page.waitForFunction(()=>window.log.filter(x=>x==='B01 playing').length===2)
 await click('read');await heard('B02');await heard('B02','ended');await heard('B03')
 await click('read1');await heard('B03','pause')
 await go('sanctuary',0,2);await page.locator('[data-pin=m2-0]').click();await heard('B08');await heard('B08','ended')
 await go('sanctuary',3,11);await page.locator('[data-pin=m11-release]').waitFor()
 const r=await page.locator('[data-pin=m11-release]').boundingBox()
 await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.waitForTimeout(4500);await page.mouse.up()
 await heard('B19');await heard('B19','ended')
 await page.locator('[data-pin=m11-take]').waitFor()
 await go('spring',2);await click('give');await heard('B27');await heard('B27','ended')
 assert.deepEqual(errors,[])
 console.log('PASS all offline voice cues')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1})
