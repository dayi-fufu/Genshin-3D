import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync as read,writeFileSync as write,mkdirSync,mkdtempSync,rmSync,renameSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {sheets} from './src/duel/illustration.js'
import {cards} from './src/duel/rules.mjs'

const dir='art/ffmpeg/cards',originals='art/card-originals'
const packaged='node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg'
const ffmpeg=process.env.FFMPEG||'ffmpeg'
const aom=process.env.FFMPEG_AOM||(existsSync(packaged)?packaged:ffmpeg)
const digest=data=>createHash('sha256').update(data).digest('hex')
const run=(exe,...args)=>execFileSync(exe,['-v','error',...args],{maxBuffer:64*1024*1024})
const probe=file=>JSON.parse(run(process.env.FFPROBE||'ffprobe','-show_entries','stream=codec_name,width,height,pix_fmt','-of','json',file)).streams[0]
const tile=400,crf=22

// Measure the strongest long seam near each nominal grid line. The painted
// panels vary slightly in width. Cropping before scaling keeps adjacent art out.
function bounds(rgb,w,h,n,vertical){
 const length=vertical?w:h,cross=vertical?h:w,step=vertical?3:3*w
 const cuts=[0]
 for(let k=1;k<n;k++){
  const center=Math.round(length*k/n),limit=Math.floor(length/n*.17)
  let best=0,cut=center
  for(let x=center-limit;x<=center+limit;x++){
   let score=0
   for(let y=0;y<cross;y++){
    const i=vertical?(y*w+x)*3:(x*w+y)*3
    for(let c=0;c<3;c++)score+=Math.abs(rgb[i+c]-rgb[i+c-step])
   }
   if(score>best){best=score;cut=x}
  }
  cuts.push(cut)
 }
 return [...cuts,length]
}
function encode(name,ids,tmp){
 const src=originals+'/'+name+'.png',target=dir+'/'+name+'.avif'
 const {width:w,height:h}=probe(src),n=Math.sqrt(ids.length)
 if(Math.min(w,h)<n*320||Math.abs(w/h-1)>.08)throw Error('卡面图集尺寸错误 '+name)
 const rgb=run(ffmpeg,'-i',src,'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-')
 const x=bounds(rgb,w,h,n,true),y=bounds(rgb,w,h,n,false)
 const boxes=ids.map((id,i)=>{
  const c=i%n,r=Math.floor(i/n),pad=4
  const w=x[c+1]-x[c]-2*pad,h=y[r+1]-y[r]-2*pad
  // Keep almost the entire brushwork on panels painted a little wider or
  // taller than square, while limiting aspect correction to five percent.
  const dx=Math.max(0,Math.ceil((w-h*1.05)/2))
  const dy=Math.max(0,Math.ceil((h-w*1.05)/2))
  return [x[c]+pad+dx,y[r]+pad+dy,w-2*dx,h-2*dy]
 })
 const labels=prefix=>ids.map((_,i)=>'['+prefix+i+']').join('')
 const layout=ids.map((_,i)=>i%n*tile+'_'+Math.floor(i/n)*tile).join('|')
 const graph=['[0:v]format=gbrp,split='+ids.length+labels('in'),
  ...boxes.map(([left,top,width,height],i)=>'[in'+i+']crop='+[width,height,left,top].join(':')+
   ',scale='+tile+':'+tile+':flags=lanczos,setsar=1[p'+i+']'),
  labels('p')+'xstack=inputs='+ids.length+':layout='+layout+',format=yuv444p[out]'].join(';')
 const frame=tmp+'/frame.ivf',avif=tmp+'/card.avif'
 // Prepare all tiles in RGB using system FFmpeg. Feed the normalized 4:4:4
 // frame to FFmpeg with libaom and remux AV1 into an AVIF still.
 const pixels=run(ffmpeg,'-i',src,'-filter_complex',graph,'-map','[out]','-frames:v','1','-f','rawvideo','-')
 execFileSync(aom,['-v','error','-y','-f','rawvideo','-pix_fmt','yuv444p','-s',n*tile+'x'+n*tile,'-i','-',
  '-frames:v','1','-c:v','libaom-av1','-cpu-used','6','-b:v','0','-crf',String(crf),
  '-threads','6','-row-mt','1','-f','ivf',frame],{input:pixels})
 run(ffmpeg,'-y','-i',frame,'-c','copy',avif)
 const stream=probe(avif),encoded=read(avif),raw=read(src)
 if(stream.codec_name!=='av1'||stream.pix_fmt!=='yuv444p'||stream.width!==n*tile||stream.height!==n*tile||
    encoded.length>=raw.length)throw Error('FFmpeg 编码结果异常 '+name)
 run(ffmpeg,'-xerror','-i',avif,'-frames:v','1','-f','null','-')
 renameSync(avif,target)
 console.log('FFmpeg',name,raw.length,'→',encoded.length,'bytes',x,y)
 return {ids,boxes,original:raw.length,compressed:encoded.length,sha:digest(raw),encodedSha:digest(encoded)}
}
export function cardArt(force=false){
 const index=dir+'/manifest.json'
 const cache=existsSync(index)?JSON.parse(read(index,'utf8')):{}
 const recipe=digest(read(fileURLToPath(import.meta.url)))
 const files={},media={}
 const expected=new Set([...cards.map(c=>c.id),'mage'])
 for(const ids of Object.values(sheets))for(const id of ids)if(!expected.delete(id))throw Error('未知或重复卡面 '+id)
 if(expected.size)throw Error('缺少卡面 '+[...expected])
 mkdirSync(dir,{recursive:true})
 for(const [name,ids] of Object.entries(sheets)){
  const src=originals+'/'+name+'.png',target=dir+'/'+name+'.avif'
  let file=cache.files?.[name]
  const valid=file&&cache.recipe===recipe&&JSON.stringify(file.ids)===JSON.stringify(ids)
    &&existsSync(target)&&digest(read(target))===file.encodedSha
  if(force||!valid||existsSync(src)&&digest(read(src))!==file.sha){
   if(!existsSync(src))throw Error('缺少校验通过的压缩卡面及重绘原稿 '+name)
   const tmp=mkdtempSync(dir+'/.work-')
   try{file=encode(name,ids,tmp)}
   finally{rmSync(tmp,{recursive:true,force:true})}
  }
  files[name]=file
  media['card'+name]='data:image/avif;base64,'+read(target).toString('base64')
 }
 const output=JSON.stringify({recipe,encoder:'FFmpeg / libaom-av1',crf,tile,files},null,2)+'\n'
 if(!existsSync(index)||read(index,'utf8')!==output)write(index,output)
 console.log('Card paintings',cards.length,'+ 1 portrait,',Object.values(files).reduce((sum,f)=>sum+f.compressed,0),'bytes')
 return media
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))cardArt(true)
