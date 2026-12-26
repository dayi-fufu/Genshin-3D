// Mirror the same hold / drag / release actions for a standard gamepad.
export function gamepad(){
 const dot=document.createElement('i')
 dot.className='padCursor';dot.hidden=true;document.body.append(dot)
 let x=innerWidth/2,y=innerHeight/2,last=false,down=null
 function send(el,type){
  el?.dispatchEvent(new PointerEvent(type,{pointerId:42,clientX:x,clientY:y,bubbles:true,buttons:type==='pointerup'?0:1}))
 }
 return dt=>{
  let gp
  try{gp=navigator.getGamepads?.().find(g=>g?.connected&&g.mapping==='standard')}catch{return}
  if(!gp){if(down)send(down,'pointercancel');down=null;last=false;dot.hidden=true;return}
  const axis=v=>Math.abs(v)<.16?0:v
  const dx=axis(gp.axes[0]),dy=axis(gp.axes[1]),pressed=gp.buttons[0].pressed
  if(!dx&&!dy&&!pressed&&!last)return
  const dialog=document.querySelector('dialog[open]')
  if(dot.parentElement!==(dialog||document.body))(dialog||document.body).append(dot)
  x=Math.min(innerWidth-1,Math.max(1,x+dt*innerWidth*.79*dx))
  y=Math.min(innerHeight-1,Math.max(1,y+dt*innerWidth*.79*dy))
  const r=dialog?.getBoundingClientRect()
  dot.hidden=false;dot.style.left=x-(r?.left||0)+'px';dot.style.top=y-(r?.top||0)+'px'
  const el=document.elementFromPoint(x,y)
  if(pressed&&!last){down=el;send(el,'pointerdown')}
  if(pressed)send(down,'pointermove')
  if(!pressed&&last){
   send(el,'pointerup')
   const a=down?.closest('button')
   if(a&&a===el?.closest('button')&&!a.matches('.drag,.dial,.door,.slot'))a.click()
   down=null
  }
  last=pressed
 }
}
