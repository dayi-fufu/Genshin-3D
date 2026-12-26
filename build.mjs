import {createHash} from 'node:crypto'
import {voiceAssets} from './voice-assets.mjs'
import {compressedArt} from './compress.mjs'
import {build} from 'esbuild'
import {existsSync,readFileSync as read,writeFileSync as write} from 'node:fs'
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
const html=read('src/index.html','utf8').replace('/*STYLE*/',()=>read('src/game.css','utf8')).replace('/*GAME*/',()=>('window.art='+JSON.stringify(media)+';'+js.replaceAll('</script','<\\/script')))
write('四执之庭.html',html+'\n<!--\n'+read('node_modules/three/LICENSE','utf8')+'\n-->')
