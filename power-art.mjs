// One-time atlas import. Gameplay and regular builds use the verified AVIFs.
// node power-art.mjs ../原神全角色全原魔立绘
import {createRequire} from 'node:module'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {powerCards,powerSheets,factionFor} from './src/duel/powers.mjs'

// Source variant, centre x/y, field width in a 200-unit square with
// object-fit:contain. Leave the upper corners free for cost and level.
const frames={
 12:[2,90,55,69],19:[1,108,65,61],36:[2,97,48,84],29:[1,108,67,54],
 33:[1,122,78,48],45:[1,112,61,60],83:[1,100,83,40],58:[1,101,76,64],
 3992:[0,100,105,206],2173:[0,99,91,98],
 6:[1,101,57,62],54:[2,89,61,72],14:[1,106,41,62],64:[2,109,59,105],
 57:[2,95,42,79],56:[2,109,57,80],41:[1,96,65,63],65:[2,112,33,68],
 2174:[0,99,103,132],2734:[0,105,91,124],
 30:[1,104,59,64],27:[1,84,72,95],7:[1,105,51,64],34:[1,97,58,53],
 15:[1,100,95,59],25:[1,97,59,58],2:[1,95,63,57],1:[1,101,77,54],
 2217:[0,100,92,228],2117:[0,107,108,204],
 87:[2,98,79,85],42:[1,87,70,78],22:[1,110,55,78],16:[1,112,70,56],
 81:[2,103,50,69],26:[1,105,74,53],44:[1,95,68,69],78:[2,95,61,80],
 2103:[0,93,83,160],2212:[0,101,112,210]
}
const root=process.argv[2]
if(!root)throw Error('请指定原神全角色全原魔立绘目录')
const files=readdirSync(root,{recursive:true})
const palette={
 火:['#4d142c','#ff5827'],雷:['#2e1459','#af5cea'],草:['#133c39','#9ccd3c'],
 水:['#082b62','#2cacf4'],风:['#063449','#3ddab6'],冰:['#133772','#79ceff'],岩:['#472731','#ffac38']
}
const url=file=>'data:image/'+file.split('.').pop()+';base64,'+readFileSync(file).toString('base64')
function tile(id){
 const {art,tag,name}=powerCards.find(c=>c.id===id)
 const [variant,...frame]=frames[art]
 const file=files.find(f=>variant
  ?f.includes('/'+String(art).padStart(3,'0')+'_'+name+'_')&&f.includes('/0'+variant+'_')
  :f.includes('/'+art+'_')&&f.includes('_主图.'))
 if(!file)throw Error('缺少 '+name+' 的立绘')
 return {frame,src:url(join(root,file)),colors:palette[tag],scene:factionFor(tag).art}
}

async function pack({tiles,scenes}){
 const load=async url=>{const img=new Image();img.src=url;await img.decode();return img}
 for(const key in scenes)scenes[key]=await load(scenes[key])
 const n=Math.sqrt(tiles.length),size=480
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=size*n
 const ctx=sheet.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.fillStyle='white';ctx.fillRect(0,0,sheet.width,sheet.height)
 for(const [j,t] of tiles.entries()){
  const {src,scene,frame:[x,y,w],colors:[shade,glow]}=t
  ctx.save()
  ctx.translate(j%n*size+4,Math.floor(j/n)*size+4)
  const sq=size-8
  ctx.beginPath();ctx.rect(0,0,sq,sq);ctx.clip()
  const bg=scenes[scene],img=await load(src)
  const extent=Math.min(bg.width,bg.height)
  ctx.drawImage(bg,(bg.width-extent)*(.1+.1*j),0,extent,extent,0,0,sq,sq)
  const light=ctx.createRadialGradient(236,180,8,236,204,340)
  light.addColorStop(0,'#fff4d5');light.addColorStop(.44,glow+'c0');light.addColorStop(1,shade+'f3')
  ctx.fillStyle=light;ctx.fillRect(0,0,sq,sq)
  ctx.save();ctx.translate(236,213)
  ctx.strokeStyle='#fff5c6a0'
  for(const r of [155,176,182]){
   ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke()
  }
  for(let k=0;k<48;k++){
   ctx.rotate(Math.PI/24);ctx.fillStyle='#ffebbbb0'
   if(k%6)ctx.fillRect(-1,161,2,k%3?5:11)
   else ctx.fill(new Path2D('M0 144 Q3 168 13 169 Q3 170 0 200 Q-3 170 -13 169 Q-3 168 0 144'))
  }
  ctx.restore()
  const scale=sq*200/(w*Math.max(img.width,img.height))
  ctx.shadowColor=shade;ctx.shadowBlur=20;ctx.shadowOffsetY=8
  ctx.drawImage(img,sq*(.5+(100-x)/w)-img.width*scale/2,sq*(.5+(100-y)/w)-img.height*scale/2,img.width*scale,img.height*scale)
  ctx.restore()
 }
 return sheet.toDataURL().split(',')[1]
}

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true})
 mkdirSync('art/card-originals',{recursive:true})
 for(const [key,ids] of Object.entries(powerSheets)){
  const tiles=ids.map(tile)
  const scenes=Object.fromEntries(tiles.map(t=>[t.scene,url('art/ffmpeg/'+t.scene+'.avif')]))
  const png=await page.evaluate(pack,{tiles,scenes})
  writeFileSync('art/card-originals/'+key+'.png',Buffer.from(png,'base64'))
  console.log(key,ids.length)
 }
}finally{await browser.close()}
