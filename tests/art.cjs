const {chromium}=require(process.env.PLAYWRIGHT_CORE||'playwright-core')
const {pathToFileURL}=require('node:url'),path=require('node:path')
const url=pathToFileURL(path.resolve(__dirname,'../四执之庭.html')).href+'?classic'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await b.newPage({viewport:{width:1440,height:900},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message.slice(0,255)))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,260))})
  await page.addInitScript(()=>{
   const [k,c,variant]=location.search.replace(/^\?classic&?/,'').split(',')
   const n=+c
   const d={age:0,hold:0,hints:0,mode:'warn',wave:0,lines:[1],lost:[],power:1,ratio:1,hit:[],active:[1],shock:0,
    pos:0,era:variant==='ruin'?1:0,rot:variant==='open'?[0,0,0,1]:[.5,.5,.5,.5],turn:[2,2,0],beds:[true,false,true],
    angle:variant==='bare'?2:0,grown:variant!=='bare',growth:variant==='bare'?0:1,picked:[],sent:[],order:[],n:6,more:false,bound:[]}
   if(k==='kingdom'){d.step=Number(variant||0);d.age=d.step===3?5:0}
   if(k==='fall'){d.age=Number(variant||0)}
   localStorage['court.watch.2']=JSON.stringify({k,c:n,d,done:n,mem:[],ends:[],visits:[0,1,2,3],log:[],sec:0})
  })
  const scenes=process.argv.slice(2)
  for(const key of scenes.length?scenes:['kingdom,0','fall,0,13','night,0','hub,0,time','hub,1,space','hub,2,life','hub,3,death','weave,4','spring,2']){
   await page.goto(url+'&'+key)
   await page.waitForSelector('#load',{state:'detached',timeout:42000})
   await page.waitForTimeout(780)
   const [name,,suffix='']=key.split(',')
   await page.screenshot({path:path.join(process.env.SHOTS||'.','detail'+name+suffix+'.png')})
   console.log(key,await page.getAttribute('body','data-k'))
   if(errors.length)throw Error(errors.join('\n').slice(0,600))
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,640));process.exitCode=1})
