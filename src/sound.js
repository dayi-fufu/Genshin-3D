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

// One sound per volley. Reuse a short noise buffer for the air movement,
// the wood/metal contact and debris, all routed through the FX mixer.
let transient
export function clashSound(kind,force=2,tag='',broken=false){
 if(!ac||!fx||document.hidden)return
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 if(!transient){
  transient=ac.createBuffer(1,Math.ceil(ac.sampleRate*.55),ac.sampleRate)
  const wave=transient.getChannelData(0)
  for(let j=0;j<wave.length;j++)wave[j]=Math.random()*2-1
 }
 const now=ac.currentTime,weight=Math.min(1.35,.6+force*.11)
 function pulse(noise,from,to,volume,length,delay=0,attack=.003){
  const t=now+delay,src=noise?ac.createBufferSource():ac.createOscillator()
  const env=ac.createGain()
  env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(volume,t+attack)
  env.gain.exponentialRampToValueAtTime(.0001,t+length)
  env.connect(fx)
  let filter=src
  if(noise){
   src.buffer=transient;filter=ac.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=.9
   src.connect(filter)
  }
  filter.frequency.setValueAtTime(from,t)
  filter.frequency.exponentialRampToValueAtTime(to,t+length*.8)
  filter.connect(env)
  src.start(t);src.stop(t+length+.005)
 }
 if(kind==='swing'){
  pulse(true,410,4200,.28,.19,0,.108)
  pulse(true,220,1000,.46,.17,0,.088)
  return
 }
 if(kind==='place'){
  pulse(true,3700,420,.43,.088)
  pulse(false,238,76,.2,.12)
  return
 }
 const heavy=kind==='divine'||kind==='direct'
 pulse(false,heavy?155:205,heavy?34:52,.55*weight,heavy?.36:.21)
 pulse(true,1250,125,.78*weight,.26)
 pulse(true,6400,2200,.46,.081)
 if(tag){
  const pitch={火:680,雷:2350,冰:3880,风:1570,岩:350,水:1080,草:860}[tag]
  pulse(true,pitch,pitch*.35,.39,.32,.018)
  pulse(false,pitch,pitch*.74,.064,.17,.007)
 }
 if(broken||heavy)for(let j=0;j<5;j++){
  const pitch=2000+Math.random()*4000
  pulse(true,pitch,pitch*.34,.27,.15,.025+j*.034)
  pulse(false,pitch*.54,pitch*.47,.044,.1,.028+j*.034)
 }
 if(kind==='reaction'||kind==='divine'){
  pulse(true,420,4900,.42,.35,.04,.09)
  pulse(false,122,38,.41,.4,.083)
 }
}
