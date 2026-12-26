import {readFileSync, readdirSync, writeFileSync, mkdirSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {spawnSync,execFileSync} from 'node:child_process'

const base='配音台本/配音成品', dest='art/voice'
const expected=['A01','A02','A03','A04','A05','A06','A07','B01','B02','B03','B08','B19','B27']
const hash=b=>createHash('sha256').update(b).digest('hex')
const ffmpeg=process.env.FFMPEG||'ffmpeg'
export function voiceAssets(){
 if(!existsSync(base+'/配音校验.json')){
  const clips=JSON.parse(readFileSync(dest+'/index.json','utf8'))
  return Object.fromEntries(expected.map(id=>{
   const {text,duration,mp3Hash}=clips[id]
   const audio=readFileSync(dest+'/'+id+'.mp3')
   if(hash(audio)!==mp3Hash)throw Error('配音校验失败 '+id)
   return [id,{text,duration,url:'data:audio/mpeg;base64,'+audio.toString('base64')}]
  }))
 }
 const lines=JSON.parse(readFileSync(base+'/配音校验.json','utf8')).clips
 const files=['1','荧'].flatMap(folder=>readdirSync(base+'/'+folder).filter(f=>f.endsWith('.wav')).map(f=>folder+'/'+f))
 const assets={},report={}
 mkdirSync(dest,{recursive:true})
 const index=dest+'/index.json'
 const cache=existsSync(index)?JSON.parse(readFileSync(index,'utf8')):{}
 for(const id of expected){
  const line=lines.find(l=>l.id===id)
  const candidates=files.filter(f=>f.endsWith('/'+line.text+'.wav'))
  if(candidates.length!==1)throw Error('缺失或有重复录音 '+id)
  const file=candidates[0],input=base+'/'+file,output=dest+'/'+id+'.mp3'
  const sha256=hash(readFileSync(input))
  if(sha256!==line.sha256)throw Error('请核对变更后的录音 '+file)
  let entry=cache[id]
  if(!entry||entry.sha256!==sha256||!existsSync(output)||hash(readFileSync(output))!==entry.mp3Hash){
   const measure=spawnSync(ffmpeg,['-nostats','-i',input,'-af','ebur128=peak=true','-f','null','-'],{encoding:'utf8'})
   if(measure.status!==0)throw Error('无法测量 '+input)
   const summary=measure.stderr.split('Summary:').at(-1)
   const loudness=Number(summary.match(/I:\s*([-\d.]+) LUFS/)[1])
   const peak=Number(summary.match(/Peak:\s*([-\d.]+) dBFS/)[1])
   const gain=Math.min(-19-loudness,-1.8-peak).toFixed(1)
   execFileSync(ffmpeg,['-v','error','-y','-i',input,'-map_metadata','-1','-af','volume='+gain+'dB','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','96k',output])
   entry={file,sha256,mp3Hash:hash(readFileSync(output)),gainDB:Number(gain)}
  }
  report[id]={...entry,text:line.text,duration:line.duration_seconds}
  assets[id]={text:line.text,duration:line.duration_seconds,url:'data:audio/mpeg;base64,'+readFileSync(output).toString('base64')}
 }
 writeFileSync(index,JSON.stringify(report,null,2)+'\n')
 console.log('Matched voice clips:',Object.keys(assets).length)
 return assets
}
