import {createHash} from 'node:crypto'
import {voiceAssets} from './voice-assets.mjs'
import {compressedArt} from './compress.mjs'
import {build} from 'esbuild'
import {mkdirSync,existsSync,readFileSync as read,writeFileSync as write} from 'node:fs'
// The integrated story keeps the city mounted while a table is open.
// Both standalone modes remain available with their existing saves.
const classic=read('src/index.html','utf8').split('<body>')[1].split('<script>')[0]
const entry=`const mode=new URLSearchParams(location.search)
if(mode.has('arena')){
 document.title='四执之庭 · 纯牌对战'
 document.querySelector('#load').textContent='✦　正在准备牌桌　✦'
 require('./src/duel/game.js').solo(true)
}else if(mode.has('duel')){
 document.title='四执之庭 · 星夜牌局'
 require('./src/duel/game.js').solo()
}else{
 document.title=mode.has('classic')?'四执之庭 · 未织之世':'四执之庭 · 命运牌旅'
 window.tableTemplate={body:document.querySelector('#shell').outerHTML,css:document.querySelector('style').textContent}
 document.querySelector('style').textContent=${JSON.stringify(read('src/game.css','utf8')+'\n'+read('src/journey.css','utf8'))}
 document.body.innerHTML=${JSON.stringify(classic)}
 require('./src/main.js')
}`
const js=(await build({stdin:{contents:entry,resolveDir:process.cwd()},bundle:true,write:false,minify:true,target:'es2020',legalComments:'inline',loader:{'.png':'dataurl'}})).outputFiles[0].text
// A checkout contains the verified, compressed media. The production workspace
// may also have the original paintings and recordings for re-encoding.
function packedImages(){
 const media={}
 const {files}=JSON.parse(read('art/ffmpeg/manifest.json','utf8'))
 for(const [key,file] of Object.entries(files)){
  if(!file.use)continue
  const data=read('art/ffmpeg/'+key+'.avif')
  if(createHash('sha256').update(data).digest('hex')!==file.encodedSha)throw Error('图片校验失败 '+key)
  media[key]='data:image/avif;base64,'+data.toString('base64')
 }
 return media
}
const media=existsSync('art/horizon.png')?compressedArt():packedImages()
media.voice=voiceAssets()
media.garden='data:audio/mpeg;base64,'+read('art/garden.mp3').toString('base64')
for(let i=23;i<=30;i++)media['void'+i]='data:image/webp;base64,'+read('src/duel/abyss/void'+i+'.webp').toString('base64')
media.table='data:image/jpeg;base64,'+read('src/duel/table.jpg').toString('base64')
const template=read('src/duel/index.html','utf8').replace('/*STYLE*/',()=>read('src/duel/duel.css','utf8')+'\n'+read('src/duel/arena.css','utf8'))
const license='\n<!--\n'+read('node_modules/three/LICENSE','utf8')+'\n-->'
function game(assets){
 return template.replace('/*GAME*/',()=>('window.art='+JSON.stringify(assets)+';'+js.replaceAll('</script','<\\/script')))+license
}
// Use the same supplied chapters for Pages and the standalone document.
const cuts={},urls={}
for(let n=1;n<=8;n++){
 const poster='patron'+n,file='divine'+n+'.mp4'
 media[poster]='data:image/jpeg;base64,'+read('docs/assets/'+poster+'.jpg').toString('base64')
 const bytes=read('docs/assets/'+file)
 cuts[n]='data:video/mp4;base64,'+bytes.toString('base64')
 urls[n]='./assets/'+file+'?v='+createHash('sha256').update(bytes).digest('hex').slice(0,12)
}
write('四执之庭.html',game({...media,cutins:cuts}))

// GitHub Pages serves the project under /Genshin-3D/. Keep all URLs relative.
mkdirSync('docs/assets',{recursive:true})
function publish(file,url){
 const bytes=Buffer.from(url.slice(url.indexOf(',')+1),'base64')
 const version=createHash('sha256').update(bytes).digest('hex').slice(0,12)
 write('docs/assets/'+file,bytes)
 return './assets/'+file+'?v='+version
}
const online={voice:{},cutins:urls}
for(const [key,value] of Object.entries(media)){
 if(key==='voice'){
  for(const [id,clip] of Object.entries(value)){
   online.voice[id]={...clip,url:publish(id+'.mp3',clip.url)}
  }
 }else online[key]=publish(key+(key==='garden'?'.mp3':value.startsWith('data:image/jpeg')?'.jpg':value.startsWith('data:image/webp')?'.webp':'.avif'),value)
}
write('docs/.nojekyll','')
write('docs/index.html',game(online).replace('<title>', '<link rel="preload" as="image" href="'+online.table+'">\n<title>'))
