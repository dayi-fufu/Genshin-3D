// One-time import of the supplied elementals. The normal build uses the
// compressed atlases in art/ffmpeg/cards and needs neither the source nor Chrome.
import {createRequire} from 'node:module'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {life} from './src/duel/life.mjs'
import {sheets} from './src/duel/illustration.js'

const dir=process.argv[2]
if(!dir)throw Error('请提供 01_元素生命 原图目录')
const files=readdirSync(dir).filter(f=>f.endsWith('.png'))
const sources=new Map(life.map(c=>[c.id,c.art+'_'+c.name+'_主图.png']))
if(files.length!==sources.size||[...sources.values()].some(f=>!files.includes(f)))throw Error('立绘目录与元素生命卡表不符')

// Ignore reflections when fitting the subject. Keep a little of the water
// beneath it in the painting, fading the reflection before the nameplate.
const waterline={
 2107:376,2137:384,2167:359,2183:355,2214:385,2231:390,2241:363,
 2120:399,2126:419,2127:396,2128:379,2129:393,2130:431,2131:401,
 2140:490,2191:578,2211:428,4041:498,4571:538
}
const palette={
 火:['#260f2d','#ad3732','#ffbb53'],水:['#091844','#155fbb','#54f3ff'],
 雷:['#170d3c','#6d38ac','#ef9fff'],冰:['#0c2542','#3785ba','#cefaff'],
 风:['#08293b','#167d80','#77ffd9'],岩:['#311c27','#9f602f','#ffe294'],
 草:['#112e33','#578530','#ddfa76']
}
async function compose(items){
 const n=Math.sqrt(items.length),tile=480
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=n*tile
 const p=sheet.getContext('2d')
 const turn=Math.PI*2
 for(const [index,item] of items.entries()){
  const {art,name,url,limit,colors:[night,sky,light]}=item
  const img=new Image()
  img.src=url;await img.decode()
  const surface=document.createElement('canvas')
  surface.width=img.width;surface.height=img.height
  const s=surface.getContext('2d')
  s.drawImage(img,0,0)
  const cube=name.startsWith('无相之'),slime=name.endsWith('史莱姆')
  const end=limit||(cube?Math.floor(.78*img.height):img.height)
  const pixels=s.getImageData(0,0,img.width,end).data
  let x0=img.width,y0=end,x1=0,y1=0
  for(let y=0;y<end;y++)for(let x=0;x<img.width;x++){
   if(pixels[(y*img.width+x)*4+3]<42)continue
   x0=Math.min(x0,x);x1=Math.max(x1,x)
   y0=Math.min(y0,y);y1=Math.max(y1,y)
  }
  if(x1<=x0||y1<=y0)throw Error('未找到主体 '+name)
  if(end<img.height){
   const mask=s.createLinearGradient(0,end-3,0,end+img.height*.16)
   mask.addColorStop(0,'#000');mask.addColorStop(.23,'#0004');mask.addColorStop(1,'#0000')
   s.globalCompositeOperation='destination-in';s.fillStyle=mask;s.fillRect(0,0,img.width,img.height)
  }
  p.save()
  p.translate(index%n*tile,Math.floor(index/n)*tile)
  p.beginPath();p.rect(0,0,tile,tile);p.clip()
  // 4px registration borders for the shared FFmpeg sheet cutter.
  p.fillStyle='#fff';p.fillRect(0,0,tile,tile)
  p.translate(4,4);p.scale((tile-8)/400,(tile-8)/400)
  p.beginPath();p.rect(0,0,400,400);p.clip()
  let seed=art
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const fill=(paint)=>{p.fillStyle=paint;p.fillRect(0,0,400,400)}
  const oval=(x,y,w,h,col,line=0,angle=0)=>{
   p.beginPath();p.ellipse(x,y,w,h,angle,0,turn)
   if(line){p.strokeStyle=col;p.lineWidth=line;p.stroke()}
   else{p.fillStyle=col;p.fill()}
  }
  const star=(x,y,r,col)=>{
   p.save();p.translate(x,y);p.scale(r,r*1.3)
   p.fillStyle=col;p.fill(new Path2D('M0 -1Q.08 -.07 .81 0Q.08 .07 0 1Q-.08 .07 -.81 0Q-.08 -.07 0 -1'))
   p.restore()
  }
  const haze=(x,y,r,col)=>{
   const g=p.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');fill(g)
  }
  const skyGradient=p.createLinearGradient(0,0,0,400)
  for(const [a,b] of [[0,night],[.4,sky],[.71,light],[.72,sky],[1,night]])skyGradient.addColorStop(a,b)
  fill(skyGradient)
  haze(203,179,194,light+'bd')
  // Astrolabe dial and fine radial graduations behind the creature.
  p.save();p.translate(200,177)
  for(const r of [129,139,144])oval(0,0,r,r,'#fff0bb80',r===139?1.6:.8)
  for(let i=0;i<64;i++){
   p.rotate(turn/64)
   if(i%8===0)star(0,-139,9,'#fff2b8')
   else{p.fillStyle='#fff3cf94';p.fillRect(-.6,-138,1.2,i%4?3:8)}
  }
  p.restore()
  for(let i=0;i<88;i++)oval(rand()*400,rand()*255,.3+rand(),.3+rand(),'#fffbdeb0')
  for(let i=0;i<3;i++){
   p.beginPath();p.moveTo(-5,319)
   for(let x=-5;x<423;x+=16)p.lineTo(x,234+20*i+rand()*33-45*Math.abs(x-200)/200)
   p.lineTo(410,324);p.closePath();p.fillStyle=[sky+'70',night+'68',night+'b0'][i];p.fill()
  }
  const lake=p.createLinearGradient(0,289,0,380)
  lake.addColorStop(0,sky);lake.addColorStop(1,night)
  p.fillStyle=lake;p.fillRect(0,289,400,111)
  for(let i=0;i<70;i++){
   p.fillStyle=light+(i%5?'3a':'72')
   p.fillRect(rand()*400,289+rand()*72,2+rand()*50,.35+rand()*1.3)
  }
  for(const r of [104,141,155])oval(200,306,r,r*.098,light+'cf',1.25)
  oval(200,304,118,12,night+'77')
  const size=Math.min((cube?289:slime?329:355)/(x1-x0+1),(slime?238:267)/(y1-y0+1))
  const center=slime?300-size*(y1-y0)*.5:cube?179:183
  const x=200-size*(x0+x1)/2,y=center-size*(y0+y1)/2
  p.save()
  p.imageSmoothingQuality='high'
  p.shadowColor=night;p.shadowBlur=17;p.shadowOffsetY=9
  // The mirror's translucent shards need a stronger silhouette over the sky.
  if(art===13733){
   p.filter='saturate(135%) contrast(125%)'
   p.drawImage(surface,x,y,surface.width*size,surface.height*size)
   p.shadowColor='transparent'
  }
  p.drawImage(surface,x,y,surface.width*size,surface.height*size)
  p.restore()
  for(let i=0;i<14;i++){
   const x=i%2?314+rand()*73:15+rand()*70,y=46+rand()*278
   star(x,y,i%3?2+rand()*4:7+rand()*4,i%2?'#fff7d7':light)
  }
  p.restore()
 }
 return sheet.toDataURL().split(',')[1]
}

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true})
 mkdirSync('art/card-originals',{recursive:true})
 for(const [name,ids] of Object.entries(sheets))if(name.startsWith('life')){
  const png=await page.evaluate(compose,ids.map(id=>{
   const c=life.find(v=>v.id===id)
   const url='data:image/png;base64,'+readFileSync(join(dir,sources.get(id))).toString('base64')
   const colors=c.art===13733?['#070d38','#133b76','#5994e0']:palette[c.tag]
   return {...c,colors,limit:waterline[c.art],url}
  }))
  writeFileSync('art/card-originals/'+name+'.png',Buffer.from(png,'base64'))
  console.log(name,ids.length)
 }
}finally{await browser.close()}
