import {arenaKey,takeAction} from './arena.mjs'
import {openPractice,practiceAction} from './practice.js'
import {workshop,reviewBar,practicePanel,replacePrompt} from './arena-ui.js'
import {cutscene} from './cutscene.js'
import {divine} from './divine.mjs'
import {element} from './elements.mjs'
import {toggleScreen,screenEvents,screenKey} from '../controls.js'
import {face,initArt,prepareGlyphs} from './paint.js'
import {fresh,start,play,move,retire,pass,forecast,stats,legal,claim,advance,swap,discover,rewind,purge,restoreQueue,GOD_SLOT,cardAt,trackDamage} from './rules.mjs'
import {initial,melody,turn} from './locks.mjs'
import {hud,roomHud,panel,inspect,drawFaces,detail,button,icon} from './ui.js'
import {illustration,atlasKeys,rivalPortrait} from './illustration.js'
import {table} from './table.js'
import {startAudio,mix,ding,clashSound} from '../sound.js'

let root=document,dom,overlay,shell,messages,bridge,active=false
const $=s=>root.querySelector(s)
const key='court.duel.1',assets=window.art,images={}
let g,scene,view=-2,pick=-1,moving=-1,menu='',tab=0,busy=false,hint=false,playing=false,flash=-1
let screening=false,arena=null
let timer,soundStarted=false,sequence=0,drag,ignore=0
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function toast(txt,ms=2100){
 messages.textContent=txt;messages.classList.add('visible')
 clearTimeout(timer);timer=setTimeout(()=>messages.classList.remove('visible'),ms)
}
function save(){
 if(bridge)return bridge.save()
 try{localStorage.setItem(arena?arenaKey:key,JSON.stringify(arena?arena.p:g))}
 catch{toast('无法写入本机存档，关闭页面后进度将丢失。',4500)}
}
function sync(){
 if(!active)return
 if(soundStarted)mix(bridge?.prefs??{fx:48,music:31},{k:'duel',d:{}},screening||g.muted||document.hidden)
}
function audio(){
 if(!soundStarted){startAudio();soundStarted=true;sync()}
}
const tone=(freq=560,len=.18)=>{if(!g.muted)ding(freq,len,.12)}
const resetPick=()=>{pick=-1;moving=-1}
const canMove=()=>!!g.fight.moves&&(g.fight.wind||g.fight.mana>0)
function targets(){
 if(pick>=0)return legal(g,pick).map(i=>stats(cardAt(g,pick)).hp?4+i:i)
 if(moving>=0&&canMove())return g.fight.ours.flatMap((c,i)=>i===moving?[]:[4+i])
 return []
}
let hovered='',hold,held=false
function hideTip(){
 clearTimeout(hold)
 if(hovered)$('#info')?.replaceChildren()
 hovered=''
}
function showTip(e){
 if(!active||busy||drag?.ghost||menu||view!==-2||g.phase!=='play')return
 const el=e.target.closest('[data-do],[data-inspect]')
 const slot=e.target===$('#stage')?scene.locate(e):-1
 const key=el?.dataset.inspect||el?.dataset.do||(slot===8?'deck':slot===13?'balance':slot>=0?'slot:'+slot:'')
 if(!key)return hideTip()
 const box=$('#info')
 if(hovered!==key){
  hovered=key
  box.innerHTML=inspect(g,key,el?.getAttribute('aria-label'))
 }
 if(!box.firstChild)return
 const r=shell.getBoundingClientRect(),rot=innerHeight>innerWidth
 const rect=el?.getBoundingClientRect()
 const px=e.clientX??rect.left+rect.width/2,py=e.clientY??rect.top+rect.height/2
 const x=rot?py-r.top:px-r.left,y=rot?r.right-px:py-r.top
 const w=shell.clientWidth,h=shell.clientHeight,pad=h*.018,gap=slot<0?2*pad:h*.1
 const left=key.startsWith('pick:')?x-box.offsetWidth/2:x<w/2?x+gap:x-gap-box.offsetWidth
 const top=key.startsWith('pick:')?h*.70-box.offsetHeight:y-box.offsetHeight/2
 box.style.left=Math.max(pad,Math.min(left,w-box.offsetWidth-pad))+'px'
 box.style.top=Math.max(pad,Math.min(top,h-box.offsetHeight-pad))+'px'
 return true
}
function render(){
 hideTip()
 if(arena){
  const {page,review}=arena
  overlay.classList.toggle('workshop',!!page)
  overlay.classList.toggle('review',!!review)
  shell.classList.toggle('replaying',!!review)
  if(page){
   const scroll=['.catalog','.deckList','.past'].map(s=>[s,$(s)?.scrollTop])
   dom.inert=true;dom.replaceChildren();menu='workshop';overlay.hidden=false
   overlay.innerHTML=workshop(arena)
   drawFaces(overlay)
   for(const [s,top] of scroll)if(top&&$(s))$(s).scrollTop=top
   if(arena.pending)overlay.insertAdjacentHTML('beforeend',replacePrompt())
   return
  }
  if(review)menu='review'
 }
 shell.classList.toggle('still',g.reduced)
 shell.dataset.view=view
 shell.dataset.phase=g.phase
 dom.innerHTML=view===-2?hud(g,pick,moving):roomHud(g,view,hint,playing)
 if(view===-2)for(const el of dom.querySelectorAll('[title]'))el.removeAttribute('title')
 drawFaces(dom)
 scene.update(g,view,targets(),flash)
 if(!menu&&g.phase!=='play')menu=g.phase
 overlay.hidden=!menu;dom.inert=!!menu
 if(menu||view!==-2)messages.classList.remove('visible')
 if(arena?.review){
  overlay.innerHTML=reviewBar(arena,g)
 }else if(menu){
  const fixed=menu===g.phase||menu==='found'
  overlay.innerHTML='<div class="panel '+menu+'" role="dialog" aria-modal="true">'+(fixed?'':button('close',icon('cross'),'round close','关闭'))+((arena&&practicePanel(arena,g,menu))||panel(g,menu,tab))+'</div>'
  drawFaces(overlay)
 }else overlay.replaceChildren()
 if(arena?.pending)overlay.insertAdjacentHTML('beforeend',replacePrompt())
}
function setView(n){
 sequence++;playing=false;flash=-1;hint=false
 view=n;menu='';resetPick()
 render()
}
function close(){
 if(arena?.pending)return act('a-cancel')
 if(arena?.review)return act('a-history')
 if(arena?.page)return act('a-home')
 if(menu==='found')return setView(-2)
 if(menu){menu='';render();return}
 if(view!==-2)return setView(view===-1?-2:-1)
 resetPick();render()
}
function choose(k){
 const v=cardAt(g,k)
 if(!v)return
 if(k===pick){resetPick();render();return}
 resetPick();const info=stats(v)
 if(info.cost>g.fight.mana)toast('星辉不足 · 需要 '+info.cost+' 点')
 else if(!legal(g,k).length)toast(info.hp?'我方没有空位':'没有可选的敌军')
 else {pick=k;tone(470)}
 render()
}
const actions={play,move,retire,pass,purge}
const perform=(kind,...args)=>arena?takeAction(arena.p,g,kind,...args):actions[kind](g,...args)
async function putCard(k,i){
 const b=g.fight,c=stats(cardAt(g,k)),god=divine(c.id)
 const damage=trackDamage(b.theirs)
 if(!perform('play',k,i))return
 resetPick();save()
 if(god&&!g.arena?.skipVideo){
  busy=true;screening=true;dom.inert=true;sync()
  messages.classList.remove('visible')
  scene.pause(true)
  let ok=false
  try{
   ok=await cutscene(shell,god,assets.cutins[god.clip],g.muted,bridge?.prefs?.voice)
  }catch(err){
   console.warn('神明演出未能启动',err)
  }finally{
   screening=false;busy=false;scene.pause(false);sync()
  }
  if(!ok)toast('演出加载失败 · 神明已登场')
 }else if(!g.muted)clashSound('place')
 const finished=g.phase!=='play'
 if(!finished)render()
 const hits=damage(element(c))
 if(god)scene.hits([{i,place:true,tag:god.tag}],1,'divine')
 else if(c.hp)scene.land(i,1,element(c))
 if(hits.length)scene.hits(hits,0,b.reactions.length?'reaction':'impact')
 scene.react(b.reactions)
 if(finished){
  busy=true;dom.inert=true;hideTip()
  if(b.pans)scene.weigh(b.pans)
  await sleep(g.reduced?260:670)
  busy=false;render()
 }
}
function press(i){
 if(busy||menu)return
 if(view===-1)return site(i)
 if(view>=0)return puzzle(i)
 if(i<0){resetPick();render();return}
 if(i===8)return act('deck')
 if(i===13)return act('balance')
 if(i>8)return act('forecast')
 const b=g.fight
 if(pick>=0&&targets().includes(i)){
  putCard(pick,i%4);return
 }
 if(moving>=0&&i>=4&&perform('move',moving,i-4)){
  resetPick();tone(420);save();render();return
 }
 const c=i>=4?b.ours[i-4]:b.theirs[i]
 if(c){
  if(moving===i-4&&i>=4)resetPick()
  else{
   resetPick()
   if(i>=4){
    moving=i-4
    if(!b.moves)toast('本轮已调位 · 可移出此牌')
    else if(!b.wind&&!b.mana)toast('星辉不足 · 可移出此牌')
   }
  }
  render()
 }else if(pick>=0)toast('请点亮起的牌位')
 else {resetPick();render()}
}
async function endTurn(){
 if(g.phase!=='play'||busy)return
 busy=true;resetPick();hideTip()
 dom.inert=true
 const queued=g.fight.queue.slice()
 // Play the same isolated simulation used by the tooltip. The live board,
 // journal and save stay untouched until all combatants have returned.
 const strikes=[],{echoes,reactions}=forecast(g,strikes)
 scene.lock()
 for(const strike of strikes)await scene.strike(strike,reactions)
 if(echoes.length){
  const attacks=echoes.filter(e=>!e.heal&&!e.swap).map(e=>({...e,tag:element(e)}))
  if(attacks.length)scene.hits(attacks)
  for(const e of echoes)if(e.heal)scene.hits([e],1)
  scene.react(reactions,3)
  if(!g.reduced)await sleep(320)
 }
 const {stages,upkeepHits=[]}=perform('pass')
 save()
 if(g.fight.nail)bridge.progress()
 if(stages.length)await scene.settle(stages)
 scene.release()
 if(g.phase==='play'){
  busy=false;render()
  g.fight.theirs.forEach((c,i)=>{if(c&&queued[i]===c)scene.land(i,0,element(c))})
 }
 if(upkeepHits.length){
  const hits=[]
  for(const h of upkeepHits){
   const prior=hits.find(x=>x.i===h.i)
   if(prior)Object.assign(prior,h,{n:prior.n+h.n})
   else hits.push(h)
  }
  scene.hits(hits,1,'impact')
 }
 scene.react(g.fight.reactions)
 if(g.phase!=='play'){
  if(g.fight.pans)scene.weigh(g.fight.pans)
  await sleep(g.reduced?260:670)
  busy=false;render()
 }
}
function site(i){
 if(g.contract)return
 if(i<0||i>3)return
 if(g.solved.includes(i))return toast('这件秘牌已在你的收藏中')
 if(i*2>g.stage&&g.cycle===1)return toast('第 '+(i*2+1)+' 局开启')
 g.locks[i]??=initial(i)
 setView(i)
 if(i===3)listen(900)
}
const chime=i=>tone([350,466,622,830][i],.55)
async function listen(delay=220){
 const token=++sequence
 playing=true;flash=-1;render()
 await sleep(delay)
 for(const i of melody){
  if(sequence!==token)return
  flash=i;chime(i);scene.update(g,view,[],flash)
  await sleep(530)
  if(sequence!==token)return
  flash=-1;scene.update(g,view,[],flash)
  await sleep(170)
 }
 if(sequence===token){playing=false;render()}
}
function puzzle(i){
 if(i<0||playing||g.solved.includes(view))return
 const a=g.locks[view]
 if(view===3){
  const token=++sequence
  chime(i);flash=i
  setTimeout(()=>{if(sequence===token){flash=-1;scene.update(g,view,[],flash)}},380)
  if(i!==melody[a.length])toast('钟声不合，已从头开始')
 }else tone(330+i*36)
 if(turn(view,a,i)&&discover(g,view)){
  menu='found';tab=view;tone(890,.9)
 }
 save();render()
}
function practice(id,param){
 const paused=!!arena.page
 let next
 try{next=practiceAction(arena,g,id,param)}
 catch(err){console.warn(err);toast('无法复现这场对局，请重新开局');return}
 const warning=typeof next==='string'
 if(!warning)g=next
 if(paused!==!!arena.page)scene.pause(!!arena.page)
 if(!arena.pending&&!['video','motion','cancel'].includes(id)&&!warning){
  for(const el of shell.querySelectorAll('.impact,.impactFx'))el.remove()
  resetPick();tab=0;menu='';view=-2
  messages.classList.remove('visible')
 }
 save();sync();render()
 if(warning)toast(next)
 if(id==='filter'||id==='faction')$('.catalog').scrollTop=0
 if(id==='add'&&!warning)$('.deckList').scrollTop=$('.deckList').scrollHeight
}
function act(action){
 if(busy)return
 const [id,param]=action.split(':'),i=Number(param)
 if(arena?.pending&&!['a-yes','a-cancel'].includes(id))return
 if(arena&&id.startsWith('a-'))return practice(id.slice(2),param)
 switch(id){
  case 'arena':location.search='?arena';return
  case 'gods':resetPick();menu='gods';tab=0;break
  case 'inspect':if(divine(i))tab=i;break
  case 'invoke':{
   if(g.phase!=='play'||g.fight.divine||!divine(i))return
   g.patron=i
   if(arena)arena.p.match.patron=i
   menu='';save()
   if(g.fight.mana>=5)choose(GOD_SLOT)
   else{render();toast(divine(i).name+'已就位 · 需要 5 星辉')}
   return
  }
  case 'purge':
   if(perform('purge')){resetPick();tone(638);save();toast(g.fight.log[0][1])}
   else toast('净化需要 1 点星辉，每回合限一次')
   break
  case 'withdraw':case 'receive':
   if(!bridge||id==='receive'&&!['victory','ruin'].includes(g.phase)||id==='withdraw'&&g.fight.nail)return
   active=false;scene.pause(true);root.host.hidden=true
   messages.classList.remove('visible')
   bridge.exit(id==='receive');return
  case 'rewind':
   if(rewind(g)){tone(782,.55);resetPick();save();toast('时之助力 · 星辉回满，调位恢复，抽一张牌')}
   menu='';break
  case 'story':location.search='';return
  case 'pick':choose(i);return
  case 'pass':endTurn();return
  case 'retire':{
   const b=g.fight,c=moving>=0?b.ours[moving]:null
   if(!c||!perform('retire',moving))return toast('请先选择一张我方场上的牌')
   resetPick();save();toast(c.name+' 已移出本局 · 不回手牌')
   break
  }
  case 'room':setView(-1);return
  case 'site':site(i);return
  case 'hint':hint=!hint;break
  case 'listen':listen();return
  case 'resetLock':sequence++;playing=false;flash=-1;g.locks[view]=initial(view);save();break
  case 'back':case 'close':close();return
  case 'returnTable':setView(-2);return
  case 'full':toggleScreen(toast);return
  case 'sound':g.muted=!g.muted;if(arena)arena.p.muted=g.muted;sync();save();break
  case 'motion':g.reduced=!g.reduced;save();break
  case 'classic':location.search='?classic';return
  case 'new':g=start(fresh());save();sync();setView(-2);return
  case 'retry':case 'assist':start(g,id==='assist');save();setView(-2);return
  case 'claim':claim(g,i);menu=g.phase;save();tone(780);break
  case 'continue':advance(g);save();setView(-2);return
  case 'archive':menu='deck';tab=1;break
  case 'swap':
   if(!swap(g,!tab,i))return toast(g.phase==='play'?'对局结束后可整理牌组':'至少保留 10 张牌与 2 张低费随从')
   save();break
  default:menu=id;tab=0
 }
 render()
}
function events(){
 if(arena){
  const preview=e=>{
   const portrait=e.target.closest('.catalog button')?.querySelector('[data-portrait]')
   if(!portrait)return
   const [id,lv]=portrait.dataset.portrait.split(':').map(Number)
   $('.cardRead').innerHTML=detail(stats({id,lv}))
  }
  overlay.addEventListener('pointerover',preview)
  overlay.addEventListener('focusin',preview)
 }
 if(arena)overlay.addEventListener('input',e=>{
  if(e.target.matches('[data-seed]')){
   e.target.value=e.target.value.replace(/[^0-9]/g,'')
   arena.p.seed=e.target.value;save();return
  }
  if(!e.target.matches('[data-test]'))return
  e.target.value=e.target.value.replace(/[^0-9]/g,'')
  arena.p.test[e.target.dataset.test]=Number(e.target.value);save()
 })
 document.addEventListener('visibilitychange',sync)
 screenEvents(()=>{if(active&&!busy)render()})
 let origin
 shell.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!drag)showTip(e)
  if(origin&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>10)hideTip()
 })
 shell.addEventListener('pointerleave',hideTip)
 shell.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))showTip(e)})
 shell.addEventListener('focusout',hideTip)
 shell.addEventListener('pointerdown',e=>{
  hideTip();audio()
  if(e.pointerType==='touch'&&!busy&&!menu&&view===-2){
   origin={x:e.clientX,y:e.clientY}
   hold=setTimeout(()=>{if(showTip(e)){held=true;drag=null}},380)
  }
  const b=e.target.closest('.hand button')
  if(busy||menu||view!==-2||e.button!==0)return
  const slot=e.target===$('#stage')?scene.locate(e):-1
  if(!b&&(slot<4||slot>7||!g.fight.ours[slot-4]))return
  drag={x:e.clientX,y:e.clientY,k:b?+b.dataset.do.split(':')[1]:-1,from:slot-4,id:e.pointerId}
 })
 document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>10){
   let image
   if(drag.k<0){
    if(moving!==drag.from){resetPick();press(4+drag.from)}
    if(moving<0||!canMove()){drag=null;return}
    image=face(g.fight.ours[moving],true)
   }else{
    if(pick!==drag.k)choose(drag.k)
    if(pick<0){drag=null;return}
    image=$('.selected canvas')
   }
   const ghost=image.cloneNode()
   ghost.getContext('2d').drawImage(image,0,0)
   ghost.id='ghost';root===document?document.body.append(ghost):root.append(ghost);drag.ghost=ghost
  }
  if(drag.ghost){
   drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'
  }
 })
 function release(e){
  clearTimeout(hold);origin=null
  if(held){held=false;ignore=performance.now()+450;hideTip();return}
  if(!drag||e.pointerId!==drag.id)return
  if(drag.ghost){
   drag.ghost.remove()
   ignore=performance.now()+180
   const i=scene.locate(e)
   if(e.type==='pointerup'&&targets().includes(i))press(i)
   else if(drag.from>=0){resetPick();render()}
  }
  drag=null
 }
 document.addEventListener('pointerup',release)
 document.addEventListener('pointercancel',release)
 shell.addEventListener('click',e=>{
  if(performance.now()<ignore){e.stopPropagation();return}
  const b=e.target.closest('button')
  if(b)act(b.dataset.do)
  else if(e.target===overlay)close()
 },true)
 document.addEventListener('keydown',e=>{
  hideTip()
  if(active&&screenKey(e)){e.preventDefault();toggleScreen(toast);return}
  if(!active||e.repeat||busy||e.altKey)return
  if(e.target.matches?.('[data-seed],[data-test]')&&e.key!=='Escape')return
  if(e.metaKey||e.ctrlKey){
   if(arena&&!menu&&e.key.toLowerCase()==='z'){e.preventDefault();act('a-undo')}
   return
  }
  audio()
  if(e.key==='Escape'){close();return}
  if(menu)return
  if(e.key===' '){e.preventDefault();if(view===-2)endTurn();return}
  if(e.key.toLowerCase()==='g'&&view===-2){act('gods');return}
  if(e.key.toLowerCase()==='e'){if(g.contract)act('foe');else if(view===-2)setView(-1);else close();return}
  const i=Number(e.key)-1
  if(!Number.isInteger(i)||i<0||i>8)return
  if(view===-1&&i<4)site(i)
  else if(view>=0){if(i<[3,9,9,4][view])puzzle(i)}
  else if(pick!==-1||moving!==-1){if(i<4)press((pick>=0&&!stats(cardAt(g,pick)).hp?0:4)+i)}
  else if(e.shiftKey&&i<4)press(4+i)
  else choose(i)
 })
}
export async function prepareArt(tex={}){
 await Promise.all(['horizon','moon','sanctum','fold','girl','table','capital','citizens','lumine','istaroth','asmoday','rhinedottir','ronova',...atlasKeys].map(async key=>{
  if(tex[key]){images[key]=tex[key].image;return}
  const img=new Image();img.src=assets[key];await img.decode()
  images[key]=img
 }))
 await prepareGlyphs()
 initArt(images)
}
function setup(){
 dom=$('#hud');overlay=$('#overlay');shell=$('#shell');messages=$('#messages')
 if(arena)for(const name of ['moon','horizon','fold','sanctum'])shell.style.setProperty('--'+name,'url("'+images[name].src+'")')
 for(const name of ['girl','citizens','lumine','istaroth','asmoday','rhinedottir','ronova'])shell.style.setProperty('--'+name,'url("'+images[name].src+'")')
 for(const n of [9,11,23,24,25,26,27,28,29,30]){
  const cv=document.createElement('canvas')
  cv.width=cv.height=400;illustration(cv.getContext('2d'),rivalPortrait(n),images)
  shell.style.setProperty('--mask'+n,'url("'+cv.toDataURL()+'")')
 }
 scene=table($('#stage'),images,press)
 events()
 requestAnimationFrame(()=>requestAnimationFrame(()=>$('#load').remove()))
}
export function enterTable(state,callbacks){
 bridge=callbacks;g=state;active=true;menu='';tab=0;resetPick()
 if(!scene){
  const host=document.createElement('div')
  host.id='arena';document.body.append(host)
  root=host.attachShadow({mode:'open'})
  const {body,css}=window.tableTemplate
  root.innerHTML='<style>'+css.replace(':root{',':host{').replace('html,body{',':host{')+'</style>'+body
  setup()
 }else{root.host.hidden=false;scene.pause(false)}
 soundStarted=true;sync();render()
}
async function boot(practiceMode){
 active=true
 if(practiceMode){
  arena=openPractice();g=arena.p
  await prepareArt()
  setup();scene.pause(true);render()
  return
 }
 try{g=JSON.parse(localStorage.getItem(key))}catch{}
 if(!g?.fight||g.version!==1)g=start(fresh())
 restoreQueue(g)
 await prepareArt()
 setup();render();save()
}
export const solo=(practiceMode=false)=>boot(practiceMode).catch(err=>{
 console.error(err)
 $('#load').innerHTML='星室加载失败，请确认浏览器已启用硬件加速。<button>重新加载</button>'
 $('#load button').onclick=()=>location.reload()
})
