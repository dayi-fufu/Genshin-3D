export const fullscreen=()=>!!(document.fullscreenElement||document.webkitFullscreenElement)
export const fullLabel=()=>fullscreen()?'退出全屏':'全屏'
export async function toggleScreen(notify){
 try{
  const root=document.documentElement
  if(fullscreen())await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{notify('浏览器未允许全屏，请用浏览器的全屏命令。')}
}
export function screenEvents(refresh){
 for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,refresh)
}
export const screenKey=e=>e.altKey&&e.key==='Enter'&&!e.repeat

// A click on bare ground captures the mouse. Dialogs, puzzles and the card
// table always use a regular pointer, even after a delayed lock request.
export function mouseLook(canvas,allowed,turn,notify){
 let waiting=false,free=false
 const active=()=>document.pointerLockElement===canvas||free
 const refresh=()=>document.body.classList.toggle('looking',active())
 function release(){
  waiting=free=false
  if(document.pointerLockElement===canvas)document.exitPointerLock()
  refresh()
 }
 function fallback(){
  if(!waiting||!allowed())return
  waiting=false;free=true;refresh()
  notify('浏览器未锁定指针。可移动鼠标环视，按 Q 恢复指针。')
 }
 async function toggle(){
  if(active()||waiting){release();return}
  if(!allowed())return
  canvas.focus({preventScroll:true})
  waiting=true
  try{await canvas.requestPointerLock()}catch{fallback()}
 }
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas&&(!waiting||!allowed()))return release()
  waiting=free=false;refresh()
 })
 document.addEventListener('pointerlockerror',fallback)
 document.addEventListener('mousemove',e=>{
  if(!active())return
  if(!allowed()){release();return}
  if(e.movementX||e.movementY)turn(e.movementX,e.movementY)
 })
 window.addEventListener('blur',release)
 return {active,toggle,release}
}
