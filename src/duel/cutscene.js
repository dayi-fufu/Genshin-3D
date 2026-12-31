// Playback never owns game state. A skip, decoder error or interrupted load
// all resolve the same promise, with no second call to the card's ability.
export function cutscene(shell,card,url,muted,volume=78){
 const layer=document.createElement('div')
 layer.className='cutscene'
 layer.setAttribute('role','dialog')
 layer.setAttribute('aria-label',card.name+' · '+card.skill)
 layer.style.setProperty('--accent',card.color)
 layer.innerHTML='<video playsinline preload="auto"></video><aside><small>'+card.title+'　✦　'+card.name+'</small><strong>'+card.skill+'</strong></aside><button type="button" data-do="skip">跳过　»</button><i></i>'
 const video=layer.querySelector('video'),bar=layer.querySelector('i')
 video.muted=muted||!volume;video.volume=Math.min(1,Math.max(0,volume/100))
 return new Promise(resolve=>{
  let watchdog,finished=false
  function close(success=true){
   if(finished)return
   finished=true;clearTimeout(watchdog)
   document.removeEventListener('keydown',shortcut,true)
   document.removeEventListener('visibilitychange',visibility)
   video.onerror=video.onended=video.ontimeupdate=null
   video.pause();video.removeAttribute('src');video.load();layer.remove()
   resolve(success)
  }
  function shortcut(e){
   if(['Escape',' ','Enter'].includes(e.key)){
    e.preventDefault();e.stopImmediatePropagation();close()
   }
  }
  function watchdogReset(){
   clearTimeout(watchdog)
   if(!document.hidden)watchdog=setTimeout(()=>close(false),12000)
  }
  function run(){
   watchdogReset()
   video.play().catch(()=>{
    if(finished||document.hidden)return
    video.muted=true;video.play().catch(()=>close(false))
   })
  }
  function visibility(){
   if(document.hidden){clearTimeout(watchdog);video.pause()}
   else run()
  }
  layer.querySelector('button').onclick=()=>close()
  document.addEventListener('keydown',shortcut,true)
  document.addEventListener('visibilitychange',visibility)
  video.ontimeupdate=()=>{
   if(!video.duration)return
   bar.style.transform='scaleX('+video.currentTime/video.duration+')'
   watchdogReset()
  }
  video.onended=()=>close()
  video.onerror=()=>close(false)
  shell.append(layer)
  video.src=url
  run()
 })
}
