const tune=new Audio(window.art.garden)
tune.loop=true
let ac,fx,started,humming
export function startAudio(){
 if(started)return
 started=true
 try{
  ac=new AudioContext();fx=ac.createGain();fx.connect(ac.destination)
  humming=ac.createGain();humming.gain.value=0;humming.connect(fx)
  const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
  const a=noise.getChannelData(0)
  let v=0;for(let i=0;i<a.length;i++){v=v*.97+.03*(Math.random()-.5);a[i]=v}
  let channel=ac.createBufferSource();channel.buffer=noise;channel.loop=true;channel.connect(humming);channel.start()
 }catch{}
}
export function mix(p,s,paused){
 syncVoice(p)
 if(!started)return
 let {k,d}=s
 const quiet=paused||d.departed||['letter','stars','bless','end'].includes(k)||k==='night'&&['hold','cut','white','black'].includes(d.mode)||d.silence
 if(fx){fx.gain.value=quiet?0:p.fx/100;humming.gain.value=k==='fall'||d.alarm?.92:k==='kingdom'?.18:k==='night'?.65:s.c===3?.32:0}
 const music=!quiet&&!d.alarm&&k!=='fall'&&p.music&&(k!=='night'||d.win)&&!(s.c===3&&k!=='hub')&&!(k==='weave'&&d.n===6)
 musicLevel=p.music*.006*(k==='weave'?1.35:1)
 balance()
 if(!music)tune.pause()
 else if(tune.paused)tune.play().catch(()=>{})

}
export function ding(f=550,len=.23,gain=.141){
 if(!ac)return
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
 o.frequency.value=f;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g);g.connect(fx);o.start();o.stop(t+len+.01)
}
// Only one spoken line can be active. A menu pauses scene narration;
// dialogue inside the story panel has its own lifetime.
const clips=window.art.voice
let spoken=null, musicLevel=0, menuOpen=false
function balance(){tune.volume=musicLevel*(spoken&&!spoken.audio.paused&&spoken.audio.volume>0?.4:1)}
export function stopVoice(){
 if(!spoken)return
 const {audio}=spoken
 spoken=null
 audio.onended=audio.onerror=audio.onplaying=null
 audio.pause()
 balance()
}
export function voiceMenu(open,p){
 menuOpen=open
 if(spoken?.panel)stopVoice()
 syncVoice(p)
}
function syncVoice(p){
 if(!spoken)return
 const current=spoken,{audio,panel}=current
 audio.volume=p.voice/100
 if(document.hidden||!started||menuOpen&&!panel){
  audio.pause()
 }else if(audio.paused&&!audio.ended){
  audio.play().catch(err=>{
   if(spoken===current&&err.name!=='AbortError'&&err.name!=='NotAllowedError')stopVoice()
  })
 }
 balance()
}
export function say(ids,p,panel=false){
 stopVoice()
 const queue=Array.isArray(ids)?ids:[ids]
 function play(i){
  const id=queue[i]
  if(!id||!clips[id]||!p.voice)return
  const audio=new Audio(clips[id].url)
  audio.dataset.line=id
  spoken={audio,panel}
  audio.onplaying=balance
  audio.onended=()=>{stopVoice();play(i+1)}
  audio.onerror=stopVoice
  syncVoice(p)
 }
 play(0)
}
