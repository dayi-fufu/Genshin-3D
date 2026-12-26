// Lossy 4:4:4 colour, independent lossless monochrome transparency. No resampling.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,renameSync,readdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const output='art/ffmpeg', index=output+'/manifest.json'
const packaged='node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
const ffmpeg=process.env.FFMPEG||'ffmpeg'
const aom=process.env.FFMPEG_AOM||(existsSync(packaged)?packaged:ffmpeg)
const textures=['horizon','limestone','bronze','fold','grove','moon','sanctum','capital','dawn','vault','pavers','ivy']
const portraits={girl:'女孩',hand:'掌心',istaroth:'伊斯塔露',asmoday:'阿斯莫代',rhinedottir:'莱茵多特',ronova:'若娜瓦',lumine:'荧'}
const digest=b=>createHash('sha256').update(b).digest('hex')
const run=(exe,...args)=>execFileSync(exe,['-v','error',...args],{encoding:'utf8'}).trim()
const info=input=>JSON.parse(run(process.env.FFPROBE||'ffprobe','-show_entries','stream=codec_name,width,height,pix_fmt','-of','json',input)).streams
function encode(input,target,crf,alpha){
 const tmp=mkdtempSync(output+'/.work-')
 try{
  const ivf=(dest,isMask)=>run(aom,'-y','-i',input,...(isMask?['-vf','alphaextract']:[]),
    '-frames:v','1','-c:v','libaom-av1','-pix_fmt',isMask?'gray':'yuv444p',
    '-cpu-used','6','-crf',isMask?'0':String(crf),'-b:v','0','-row-mt','1','-threads','6','-f','ivf',tmp+'/'+dest)
  ivf('color.ivf',false)
  if(alpha)ivf('alpha.ivf',true)
  const file=tmp+'/result.avif'
  run(ffmpeg,'-y','-i',tmp+'/color.ivf',...(alpha?['-i',tmp+'/alpha.ivf','-map','0:v:0','-map','1:v:0']:[]),'-c','copy',file)
  const [original]=info(input),streams=info(file)
  if(streams.length!==(alpha?2:1)||streams.some(s=>s.width!==original.width||s.height!==original.height||s.codec_name!=='av1')||streams[0].pix_fmt!=='yuv444p')throw Error('AVIF mismatch '+input)
  let alphaHash
  if(alpha){
   alphaHash=run(ffmpeg,'-i',input,'-vf','alphaextract','-f','hash','-')
   if(alphaHash!==run(ffmpeg,'-i',file,'-map','0:v:1','-f','hash','-'))throw Error('Alpha mismatch '+input)
  }
  renameSync(file,target)
  return {width:original.width,height:original.height,alphaHash}
 } finally {rmSync(tmp,{recursive:true,force:true})}
}
export function compressedArt(force=false){
 mkdirSync(output,{recursive:true})
 const cache=existsSync(index)?JSON.parse(readFileSync(index,'utf8')):{}
 const files={},media={},recipe=digest(readFileSync(fileURLToPath(import.meta.url)))
 let raw=0,packed=0
 for(const key of [...textures,...Object.keys(portraits),...readdirSync('art').filter(n=>n.endsWith('.png')&&!textures.includes(n.slice(0,-4))).map(n=>n.slice(0,-4))]){
  const alpha=key==='ivy'||key==='citizens'||!!portraits[key],use=alpha||textures.includes(key)
  const src=portraits[key]?'角色立绘/'+portraits[key]+'.png':'art/'+key+'.png'
  const target=output+'/'+key+'.avif',crf=alpha?20:use?23:28
  const bytes=readFileSync(src),sha=digest(bytes),prev=cache.files?.[key]
  if(!force&&cache.recipe===recipe&&prev?.sha===sha&&existsSync(target)&&digest(readFileSync(target))===prev.encodedSha){
   files[key]=prev
  } else {
   const meta=encode(src,target,crf,alpha),data=readFileSync(target)
   if(data.length>=bytes.length)throw Error('No compression: '+src)
   files[key]={src,target,use,crf,...meta,original:bytes.length,compressed:data.length,sha,encodedSha:digest(data)}
   console.log('FFmpeg',src,'→',target,data.length,alpha?'alpha verified':'')
   writeFileSync(index,JSON.stringify({recipe,files:{...(cache.recipe===recipe?cache.files:{}),...files}},null,2)+'\n')
  }
  if(use){
   raw+=bytes.length;packed+=files[key].compressed
   media[key]='data:image/avif;base64,'+readFileSync(target).toString('base64')
  }
 }
 writeFileSync(index,JSON.stringify({recipe,raw,packed,files},null,2)+'\n')
 console.log('Game images',Object.keys(media).length,raw,'→',packed,'bytes')
 return media
}
if(resolve(process.argv[1])===fileURLToPath(import.meta.url))compressedArt(true)
