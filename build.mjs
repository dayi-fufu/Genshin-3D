import {createHash} from 'node:crypto'
import {voiceAssets} from './voice-assets.mjs'
import {compressedArt} from './compress.mjs'
import {build} from 'esbuild'
import {mkdirSync,existsSync,readFileSync as read,writeFileSync as write} from 'node:fs'
const js=(await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,target:'es2020',legalComments:'inline'})).outputFiles[0].text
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
const template=read('src/index.html','utf8').replace('/*STYLE*/',()=>read('src/game.css','utf8'))
const license='\n<!--\n'+read('node_modules/three/LICENSE','utf8')+'\n-->'
function game(assets){
 return template.replace('/*GAME*/',()=>('window.art='+JSON.stringify(assets)+';'+js.replaceAll('</script','<\\/script')))+license
}
write('四执之庭.html',game(media))

// GitHub Pages serves the project under /Genshin-3D/. Keep all URLs relative.
mkdirSync('docs/assets',{recursive:true})
function publish(file,url){
 const bytes=Buffer.from(url.slice(url.indexOf(',')+1),'base64')
 const version=createHash('sha256').update(bytes).digest('hex').slice(0,12)
 write('docs/assets/'+file,bytes)
 return './assets/'+file+'?v='+version
}
const online={voice:{}}
for(const [key,value] of Object.entries(media)){
 if(key==='voice'){
  for(const [id,clip] of Object.entries(value)){
   online.voice[id]={...clip,url:publish(id+'.mp3',clip.url)}
  }
 }else online[key]=publish(key+(key==='garden'?'.mp3':'.avif'),value)
}
write('docs/.nojekyll','')
write('docs/index.html',game(online).replace('<title>', '<link rel="preload" as="image" crossorigin="anonymous" href="'+online.capital+'">\n<link rel="icon" href="data:,">\n<meta name="description" content="走过坎瑞亚的最后一夜，解开四位执政的试炼，用命运的织机开辟一个新世界。中文 3D 密室解谜同人游戏。">\n<title>'))
