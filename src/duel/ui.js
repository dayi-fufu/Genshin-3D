import {lead,margin,facets,limit} from './scale.mjs'
import {rivalFor} from './rivals.mjs'
import {element,reactions} from './elements.mjs'
import {factionFor} from './powers.mjs'
import {divines,divine,statusList} from './divine.mjs'
import {tactics,choices} from './tactics.mjs'
import {elementIcon} from './element-art.mjs'
import {fullLabel} from '../controls.js'
import {people} from '../exodus.mjs'
import {face} from './paint.js'
import {cards,stats,foes,describe,prize,forecast,opponent,burn,cardAt} from './rules.mjs'
import {locks} from './locks.mjs'

const colors=tags=>[...tags].map(tag=>elementIcon(tag)).join(' / ')
const reactionPair=r=>{
 const left=['火','水','冰','雷','草','岩','风'].includes(r.a)?elementIcon(r.a):r.a==='核'?'草原核':r.a
 const right=r.b.replace(/[火水冰雷风岩草]/g,tag=>elementIcon(tag))
 return left+(r.arrow?' → ':' + ')+right
}
const rich=text=>text
 .replace(/\{([火水冰雷草岩风])\}/g,(_,tag)=>elementIcon(tag))
 .replace(/([火水冰雷草岩风]) \+ ([火水冰雷草岩风])/g,(_,a,b)=>elementIcon(a)+' + '+elementIcon(b))
 .replace(/([火水冰雷草岩风])击我方/g,(_,tag)=>elementIcon(tag)+'击我方')
function intent(plan,b){
 if(!plan)return ''
 const tags=choices(plan,b.turn+1)
 return button('tactics',icon('swords')+[...tags].map(elementIcon).join(''),'intent','敌方战术 · '+plan.name)
}

const shapes={
 reserve:'M4 16h16v5H4zM6 12H4V3h16v9h-2m-6-6v8m-3-3 3 3 3-3',
 undo:'M10 5 3 11l7 6v-4c5-.5 9 1 11 6C21 10 16 8 10 9z',
 shield:'M12 2 3 5v6q0 7 9 11 9-4 9-11V5zM12 6v12',
 scales:'M12 4v16M6 21h12M4 7l8-2 8 2M5 7 1 15h8zM19 7l-4 8h8zM1 15q4 5 8 0m6 0q4 5 8 0M10 4l2-3 2 3-2 3z',
 hour:'M5 3h14M5 21h14M7 3v4q0 2 5 5-5 3-5 5v4m10-18v4q0 2-5 5 5 3 5 5v4M7 17h10',
 rot:'M12 2 5 14l7 8 7-8zM12 9l-2 5 2 3 2-3zM3 6l2 4M21 6l-2 4',
 cleanse:'M12 3C10 7 5 11 5 15a7 7 0 0 0 14 0c0-4-5-8-7-12zM12 11v7m-3-3h6',
 halo:'M12 1 15 8 22 12 15 16 12 23 9 16 2 12 9 8zM12 8l2 4-2 4-2-4zM3 4l4 2-2 2zM21 4l-4 2 2 2zM3 20l4-2-2-2zM21 20l-4-2 2-2z',
 full:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
 audio:'M3 10h4l5-5v14l-5-5H3z M15 8q4 4 0 8 M18 5q7 7 0 14',
 mute:'M3 10h4l5-5v14l-5-5H3z M16 9l6 6m0-6-6 6',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14 M6 9l3 1m6 0 3-1M6 13l3 1m6 0 3-1',
 settings:'M10 2h4l.6 2.7 2 .9L19 4l2 3-1.4 2.3.6 1.6 2 .6v3l-2.5.7-.8 1.5.9 2.6-2.9 1.9-2.2-1.7-1.3.4-.7 2.1H10l-.7-2.4-1.8-.8-2.3 1.3-2.1-2.8 1.6-2.4-.6-1.7-2.1-.7V10l2.6-.8.8-1.6-1-2.3 2.8-1.9L9 4.9Z M15.7 12a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 0 1 7.4 0',
 cross:'M5 5l14 14M19 5 5 19',
 arrow:'M5 12h14m-6-7 7 7-7 7M4 9l3 3-3 3',
 back:'M20 12H4m7-7-7 7 7 7',
 eye:'M2 12Q12-3 22 12 12 27 2 12Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 cards:'M9 4h11v16H9z M6 6 2 8l4 12 M14.5 8l3 4-3 4-3-4z',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3z M9 3v15m6-12v15',
 log:'M5 3h14v18H5z M9 8h6m-6 4h6m-6 4h4',
 compass:'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0 M17 6l-3 8-7 4 3-8Z M10 10l4 4',
 star:'M12 1 15 9 23 12 15 15 12 23 9 15 1 12 9 9Z M5 5 12 3 19 5 21 12 19 19 12 21 5 19 3 12Z',
 heart:'M12 21C-8 8 6-1 12 7 18-1 32 8 12 21Z',
 swords:'M3 3l4 1 13 14-2 2L4 7z M3 21l6-6m6-6 5-6 1 1-4 6M14 20l6-6M4 14l6 6'
}
export const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+shapes[id]+'"/></svg>'
export const button=(key,html,cls='',title='')=>'<button type="button" data-do="'+key+'" class="'+cls+'" '+(title?'title="'+title+'" aria-label="'+title+'"':'')+'>'+html+'</button>'
const round=(id,pic,label)=>button(id,icon(pic),'round',label)
const numeral=['一','二','三','四','五','六','七','八','九']
export const faceButton=(c,key,cls='',scaled=true)=>button(key,'<canvas width="400" height="540" data-portrait="'+c.id+':'+c.lv+'"></canvas>','card '+cls,c.name+(element(c)?' · '+element(c)+'元素':'')+' · '+c.cost+' 点星辉 · '+describe(c,scaled))
export function drawFaces(dom){
 for(const cv of dom.querySelectorAll('[data-portrait]')){
  const [id,lv,atk,hp]=cv.dataset.portrait.split(':').map(Number)
  const card=stats({id,lv})
  if(hp!==undefined)Object.assign(card,{atk,hp})
  cv.getContext('2d').drawImage(face(card),0,0)
 }
}
export function avatar(who){
 const name=['smith','scholar'].includes(who)?'citizens':who
 const style=typeof name==='number'?'--pic:var(--mask'+name+');background-size:cover':name==='law'?'':'--pic:var(--'+name+')'
 return '<i class="avatar"><i class="face '+(typeof who==='number'?'':who)+'" style="'+style+'">'+(name==='law'?icon('star'):'')+'</i></i>'
}
function health(b,side){
 const h=side?b.hp:b.enemy,max=side?b.max:b.target
 const badges=[]
 if(b.masterAura?.[side])badges.push('<span title="主将附着">'+elementIcon(b.masterAura[side])+'</span>')
 if(b.masterBurn?.[side])badges.push('<span title="主将燃烧">燃 '+b.masterBurn[side]+'</span>')
 if(b.masterCores?.[side]?.length)badges.push('<span title="主将草原核">核 '+b.masterCores[side].length+'</span>')
 const masterStatus=badges.length?'<span class="masterStatus">'+badges.join('')+'</span>':''
 if(b.pans){
  const shield=side?b.shield:b.enemyShield
  return masterStatus+(shield?'<div class="guard">'+icon('shield')+shield+'</div>':'')
 }
 return masterStatus+'<div class="health"><i style="width:'+Math.max(0,h/max*100)+'%"></i><span>'+icon('heart')+' '+Math.max(0,h)+' <small>/ '+max+'</small></span></div>'
}
export function detail(c,scaled=true){
 const tag=element(c),faction=factionFor(tag)
 const status=[c.aura&&'附着 · '+elementIcon(c.aura),c.frozen&&'冻结',c.weakened&&'超导 −1',c.fury&&'战意 '+c.fury,c.seed&&'蕴种印 '+c.seed,c.burning&&'燃烧 '+c.burning,c.cores?.length&&'草原核 '+c.cores.length+'（余 '+c.cores.join('/')+' 次）'].filter(Boolean)
 return '<div class="detail"><h3>'+(tag?elementIcon(tag)+' · ':'')+c.name+(c.lv?' +'+c.lv:'')+'</h3><strong style="color:'+c.color+'">'+c.skill+'　·　'+(cards[c.id].hp?'随从':'术法')+(faction?'　·　'+faction.name:'')+'</strong><p>'+describe(c,scaled)+'</p>'+(status.length?'<small>'+status.join('　')+'</small>':'')+'</div>'
}
function altar(g){
 const b=g.fight,c=divine(b.divine||g.patron)
 const count=statusList(b).length
 return button('gods',(c?elementIcon(c.tag):icon('halo'))+(count?'<b>'+count+'</b>':''),
  'altar'+(b.divine?' invoked':b.mana>=5?' ready':''),b.divine?c.name+' · 已登场':'神明卡牌 · G')
}
function pantheon(g,tab){
 const b=g.fight,c=divine(tab)||divine(b.divine||g.patron)||divines[0]
 const active=statusList(b)
 const lineup=divines.map(o=>faceButton(stats(o),'inspect:'+o.id,o===c?'chosenGod':'',!!b.pans)).join('')
 const lock=b.divine
 const action=lock?button('close','返回牌桌','secondary'):button('invoke:'+c.id,b.mana>=5?'打出'+c.name+'　◆ 5':'设为首选神明','primary')
 return head('每局限一位　·　独立神位，不占手牌','八神降临')+
  '<div class="pantheon"><div class="godGrid">'+lineup+'</div><article style="--accent:'+c.color+'">'+
  '<small>'+elementIcon(c.tag)+' '+c.title+'　·　5 星辉</small><h3>'+c.name+'</h3><b>'+c.skill+'</b>'+
  '<p>'+describe(c,!!b.pans)+'</p>'+action+
  '<small>'+(lock?'本局已召请'+divine(lock).name:b.mana>=5?(g.arena?.skipVideo?'选择己方空位即可登场':'选择己方空位后播放登场演出'):b.cap===5?'星辉不足，下回合恢复':'第 3 回合起星辉上限为 5')+'</small></article></div>'+
  (active.length?'<div class="statusStrip">'+active.map(s=>'<span>'+s.name+'　<b>'+s.text+'</b></span>').join('')+'</div>':'')
}
export function hud(g,pick,moving=-1){
 const b=g.fight,f=opponent(g),n=b.hand.length,hand=b.hand.map((v,i)=>{
  const c=stats(v),a=(i-(n-1)/2),rot=a*Math.min(4,18/n)
  return '<div class="leaf" style="--angle:'+rot+'deg;--step:'+a+';--drop:'+(rot*rot*.021)+'cqh">'+faceButton(c,'pick:'+i,(i===pick?'selected ':'')+(b.mana<c.cost?'low':''),!!b.pans)+'</div>'
 }).join('')
 const hero=button(b.pans?'balance':'rules',avatar('lumine')+health(b,1),'hero','荧 · 旅行者')
 const foe=button('foe',(b.nail?icon('star'):avatar(f.face))+'<div><h2>'+f.name+'</h2>'+(b.nail?'':health(b,0))+'</div>','enemy'+(b.nail?' verdict':''),'对手 · '+f.name)
 const mana='<div class="mana" tabindex="0" data-inspect="mana" aria-label="星辉">'+Array.from({length:b.cap},(_,k)=>'<i class="'+(k<b.mana?'lit':'')+'"></i>').join('')+'<span><b>'+b.mana+'</b> / '+b.cap+'</span></div>'
 const home=g.arena?round('a-home','back','暂存并返回选牌'):g.contract?b.nail?round('foe','star','坚守王城'):round('leave','back','离席返回场景'):round('road','map','查看挑战路线')
 const room=g.arena?round('a-undo','undo','撤销一步 · Ctrl / ⌘ + Z'):g.contract?
  b.hourglass?round('hourglass','hour','时之助力'):'':button('room',icon('compass')+(g.solved.length<Math.min(4,g.cycle>1?4:1+(g.stage>>1))?'<i class="dot"></i>':''),'round','探索星室')
 const standby=button('forecast',icon('reserve')+'<b>'+b.queue.filter(Boolean).length+'</b>','round standby','敌方预备栏')
 const brand='<div class="brand">'+home+room+standby+'</div>'
 const nav='<nav>'+round('log','log','交锋记录')+round('rules','book','玩法说明')+round('sound',g.muted?'mute':'audio',g.muted?'开启声音':'静音')+round('full','full',fullLabel()+' · Alt + Enter')+round('options','settings','设置')+'</nav>'
 const retire=g.phase==='play'&&moving>=0&&b.ours[moving]?button('retire',icon('cross')+'移出此牌','retire',b.ours[moving].name+' · 直接移出本局，不回手牌'):''
 const action='<div class="action">'+retire+'<div class="turn"><i></i>'+icon('hour')+b.turn+(b.nail?' / '+b.convoy.length:'')+'<i></i></div>'+button('pass','结束回合 '+icon('arrow'),'primary','交锋预估 · 空格')+'</div>'
 const deck=button('deck',icon('cards')+b.pile.length,'draw-pile','牌堆')
 const diff=b.pans?margin(b):0
 const weight=b.pans?button('balance',icon('scales')+'<b>'+Math.abs(diff)+'</b> / '+limit,'weighing '+(diff>0?'ahead':diff<0?'behind':''),g.contract?.id==='test'?'测试关卡 · 天平差不判负':'星衡天平 · '+lead(diff)):''
 const polluted=g.deck.some(c=>c.id>=23&&c.id<=29)||b.rot||b.foeRot||f.abyss
 const rot=polluted?'<aside class="taint">'+button('rot',icon('rot')+'<b>'+b.rot+'</b> · '+b.foeRot,'rot','深渊侵蚀')+(b.rot?button('purge',icon('cleanse'),'clean',b.nail?'净化回血':'净化侵蚀'):'')+'</aside>':''
 return weight+brand+nav+foe+hero+mana+altar(g)+rot+intent(tactics(g.stage,g.contract),b)+deck+action+'<div class="hand" style="--spacing:'+Math.min(15.25,79/n)+'cqh">'+hand+'</div><aside id="info" role="tooltip"></aside>'
}
// Text is resolved only on demand. Hovering never changes card selection.
export function inspect(g,key,label=''){
 const b=g.fight,f=opponent(g)
 const [kind,index]=key.split(':'),i=Number(index)
 const wrap=(title,body='')=>'<div class="detail"><h3>'+title+'</h3>'+(body?'<p>'+body+'</p>':'')+'</div>'
 if(kind==='slot'||kind==='pick'){
  const hand=kind==='pick',queue=!hand&&i>=9,ours=!hand&&i>=4&&i<8
  const c=hand?cardAt(g,i):queue?b.queue[i-9]:ours?b.ours[i-4]:b.theirs[i]
  if(!c)return ''
  const v=hand?stats(c):c
  const lines=[hand?v.cost+' 星辉':queue?'预备 · '+(b.theirs[i-9]?'等待空位':'下轮进场'):ours?'我方':'敌方']
  if(v.hp)lines.push('攻击 '+v.atk,'生命 '+v.hp)
  if(!hand&&v.arrived===b.turn)lines.push('待命 · 下轮起普攻')
  if(ours)lines.push((!b.moves?'本轮已调位':b.wind?'免费调位 ×'+b.moves:'调位或交换需 1 星辉')+'　·　可移出此牌')
  return detail(v,!!b.pans).replace('</div>','<footer>'+lines.join('　')+'</footer></div>')
 }
 switch(kind){
  case 'pass':{
   const {give,take,reactions,blow}=forecast(g)
   const result=b.nail?'本轮直击 '+(b.target-b.enemy+give)+'　判罚 '+blow:
    b.pans?'交锋后预计'+lead(margin(b)+give-take):'敌方受伤 '+give+'　我方受伤 '+take
   const extra=reactions.map(r=>(r.side?'我':'敌')+(r.main?'主将':(r.i+1)+'路')+' '+r.text).join('<br>')
   return wrap('第 '+b.turn+' 回合 · 我方先攻',result+(extra?'<br>'+extra:'')+'<br>'+(b.pans?'沙漏代表待命，下轮起普攻。':'')+'空格结束回合。')
  }
  case 'balance':return wrap('星衡天平 · '+lead(margin(b)),'右盘我方 '+b.pans[1].length+'　左盘敌方 '+b.pans[0].length+'<br>每受 1 点伤害落入 1 颗结晶，多出 8 颗的一方落败。点击查看明细。')
  case 'mana':return wrap('星辉　'+b.mana+' / '+b.cap,'每轮回满。'+(b.moves?(b.wind?'本轮调位免费。':'花 1 点可移动或交换己方随从。'):'本轮已调位。'))
  case 'forecast':return wrap('预备栏 · 下轮进场',b.queue.map((c,k)=>c?(k+1)+' 路　'+c.name+(b.theirs[k]?' · 等待空位':''):'').filter(Boolean).join('<br>')||'暂无援军')
  case 'tactics':{
   const p=tactics(g.stage,g.contract)
   return wrap(p.name+' · 下轮 '+colors(choices(p,b.turn+1)),[...(b.orders||[]),rich(p.hint)].join('<br>'))
  }
  case 'gods':{
   const c=divine(b.divine||g.patron)
   const list=statusList(b).map(x=>x.name+'　'+x.text)
   return wrap(c?c.name+' · '+c.title:'神明卡牌',[(b.divine?'本局已召请':'每局一次 · 5 星辉 · 按 G 选择'),...list].join('<br>'))
  }
  case 'foe':return wrap(f.name+' · '+f.title,b.nail?'每直击 4 点抵消 1 点判罚。每轮护送一人。':b.pans?rivalFor(g.stage,g.contract)?.hint||f.rule:f.rule)
  case 'deck':return wrap('剩余 '+b.pile.length+' 张','每回合抽 '+(g.arena?.legacy?2:1)+' 张，手牌上限 7 张。点击查看牌组。')
  case 'rot':return wrap('深渊侵蚀','我方 '+b.rot+' · 反噬 '+burn(b.rot)+'<br>敌方 '+b.foeRot+' · 反噬 '+(b.nail?0:burn(b.foeRot)))
  case 'purge':return wrap('净化 · 1 星辉',b.purged?'本轮已净化':'清除至多 2 层侵蚀。'+(b.nail?'每层恢复 2 点生命。':''))
  case 'road':return wrap('第'+numeral[g.stage]+'局 · '+f.place,'查看挑战路线')
  case 'hourglass':return wrap('时之助力','回满星辉，恢复调位次数并抽一张牌。')
  default:return label?wrap(label):''
 }
}
export function roomHud(g,id,hint,playing){
 const back=button('back',icon('back')+(id<0?'返回牌桌':'退回星室'),'secondary return')
 if(id<0){
  return back+'<div class="roomTitle"><h1>四执星室</h1><p>查看机关，取得秘牌　·　'+g.solved.length+' / 4</p></div><div class="sites">'+locks.map(([title],i)=>{
   const state=g.solved.includes(i)?'已取回 · '+cards[i+12].name:g.stage<i*2&&g.cycle===1?'第'+numeral[i*2]+'局开启':'调查机关　›'
   return button('site:'+i,'<h3>'+title+'</h3><span>'+state+'</span>','site')
  }).join('')+'</div>'
 }
 const [name,rule,tip]=locks[id]
 return back+'<div class="puzzle"><small>秘牌　/　'+cards[12+id].name+'</small><h2>'+name+'</h2><p>'+rule+'</p>'+
 (id===3?'<p>'+(playing?'正在示范…':'已敲响 '+g.locks[id].length+' / 5')+'　'+button('listen','重听','plain')+'</p>':'')+
 (hint?'<p class="clue">'+tip+'</p>':'')+'<div class="row">'+button('hint',hint?'收起提示':'查看提示','secondary')+button('resetLock','复原','secondary')+'</div></div>'
}
const head=(label,t)=>'<small class="kicker">✦　'+label+'　✦</small><h2>'+t+'</h2>'
const next=g=>g.stage+1
export function panel(g,kind,tab=0){
 const b=g.fight,f=opponent(g),camp=['camp','ending','lost'].includes(g.phase)
 const go=(id,t)=>button(id,t,'primary')
 const item=(id,t)=>button(id,t,'secondary')
 const rival=b?.pans?rivalFor(g.stage,g.contract):null
 const weightRule='交锋结束后，按命中顺序结算主将伤害。主将每受 1 点伤害，己方托盘落入 1 颗同元素结晶。比另一端多 8 颗立即落败。护盾先抵消伤害，治疗移走己方最新的结晶。'
 const orderRule='敌方开局 2–3 张，之后通常进场 1 张，偶尔带 1 张轻援。第 3、5 回合分别换用中段和终盘牌组。'
 const list=ids=>ids.map(id=>cards[id].name).join('、')
 const story=who=>avatar(who.face)+'<h3>'+who.title+' · '+who.name+'</h3><p>「'+who.line+'」</p><p><b>'+(rival?.name||who.skill)+'</b>　'+(rival?.hint||who.rule)+'</p>'+
  (rival?'<article><p><b>起手</b>　'+list(rival.open)+'</p><p><b>前期</b>　'+list(rival.early)+'</p><p><b>第 3 轮起</b>　'+list(rival.mid)+'</p><p><b>第 5 轮起</b>　'+list(rival.late)+'</p><p>第 3 轮起有空位且上轮未安排双牌时，有 '+rival.chance+'% 概率再预备 1 张前期牌。</p></article>':'')
 const plan=tactics(g.stage,g.contract)
 switch(kind){
  case 'balance':return head(lead(margin(b)),'星衡天平')+
   b.pans.map((row,i)=>'<article class="panDetail"><h3>'+(i?'右盘 · 我方':'左盘 · 敌方')+'　'+row.length+' 颗</h3><div>'+row.map(tag=>'<i style="--gem:'+facets[tag]+'" title="'+tag+'"></i>').join('')+'</div></article>').join('')+
   '<div class="legend">'+Object.entries(facets).map(([tag,c])=>'<span style="--gem:'+c+'"><i></i>'+(tag==='无'?'无元素':tag)+'</span>').join('')+'</div><p>'+weightRule+'</p><p>月感电与雷罚视为雷伤，燃烧视为火伤，超绽放和烈绽放按引爆元素着色。没有元素的伤害使用灰晶。只有主将承伤会增加重量。</p>'+go('close','返回牌桌')
  case 'gods':return pantheon(g,tab)
  case 'tactics':{
   const tags=choices(plan,b.turn+1)
   return head(f.name+' · 敌方战术',plan.name)+
    '<p>第 '+(b.turn+1)+' 回合　'+colors(tags)+(tags.length>1?'　择一':'击')+'</p>'+
    (b.orders?.length?'<p>'+b.orders.join('<br>')+'</p>':'')+
    '<article><p><b>增援</b>　先按预备栏进场。被挡住的牌继续等候。</p>'+
    '<p><b>调位</b>　敌方可在'+(plan.range===1?'相邻两路':'任意两路')+'之间移动或交换一次。本轮新兵留在原路。</p>'+
    '<p><b>元素击</b>　敌方可对我方一名随从造成 1 点元素伤害。若命中后随从存活，可触发反应。没有随从时跳过。</p>'+
    '<p>随后由你出牌、调位。结束回合仍由你先攻。</p></article>'+
    '<p><b>应对</b>　'+rich(plan.hint)+'</p>'+go('close','返回牌桌')
  }
  case 'forecast':return head('前排空出时进场','敌方预备栏')+
   (plan?'<p><b>'+plan.name+'</b>　'+colors(choices(plan,b.turn+1))+'　援军就位后，旧部可调位并由对手施放一次元素击。</p>':'')+
   '<p>'+(b.pans?orderRule:'')+'每回合开始，预备牌沿原路进入空位。前排仍有守军时，预备牌留在原位等待。无法直接攻击预备牌。</p><div class="reserveList">'+b.queue.map((c,i)=>'<div><b>第 '+(i+1)+' 路</b>'+(c?'<canvas width="400" height="540" data-portrait="'+[c.id,c.lv||0,c.atk,c.hp].join(':')+'"></canvas><strong>'+c.name+'　'+c.atk+' / '+c.hp+'</strong><p>'+(b.theirs[i]?'等待空位':'下回合进场')+'</p>':'<p>空位</p>')+'</div>').join('')+'</div>'+go('close','返回牌桌')
  case 'rot':if(g.arena)return head('深渊牌组','侵蚀')+'<p>交锋结束时，超过 2 层的每层侵蚀令对应主将受到 1 点无元素伤害。侵蚀会保留。每回合可花 1 点星辉净化 2 层，或用空壳旗令、霜落使徒和浸礼者消耗侵蚀。</p>'+(f.abyss?'<p>本场每 3 回合我方额外获得 1 层侵蚀。</p>':'')+go('close','返回牌桌')
  return head('侵蚀在对局结束后清零','深渊侵蚀')+'<p>深渊随从和术法会积攒侵蚀。交锋后，超过 2 层的部分每层令己方主将失去 1 点生命。反噬后层数保留。判罚之钉无视生命损失。坚守战中，撤离车队会送来药品，每主动净化一层还可恢复 2 点生命。</p><p>每回合可花 1 点星辉净化 2 层。也可以把侵蚀交给空壳旗令回血、霜落使徒强化或浸礼者清场。灾中征讨与坚守战每 3 回合额外侵蚀你 1 层。</p>'+go('close','明白了')
  case 'ruin':return head('坚守 '+b.saved.length+' 回合　·　救下 '+b.saved.length+' 人','最后一班车')+'<p>王桥之后，再没有灯火了。离开王城的车上，仍有人在一个个地念着名字。</p><p class="savedNames">'+b.saved.map(id=>people[id][0]).join('　·　')+'</p>'+go('receive','回望故国')
  case 'foe':return head((g.contract?.kind||'第'+numeral[g.stage]+'局')+' · '+f.place,'对手')+story(f)
  case 'hourglass':return head('时之执政 · 每局一次','借一刻钟')+'<p>回满星辉，恢复本回合的调位次数，再抽一张牌。手牌已满时不抽牌。</p>'+go('rewind','借用时间')
  case 'victory':return head('第 '+b.turn+' 回合 · '+g.contract.kind,'战胜了'+f.name)+avatar(f.face)+'<p>'+(g.contract.item?'取得「'+g.contract.item+'」　·　':'')+'专属牌「'+cards[g.contract.card].name+'」</p>'+go('receive','收下战利品')
  case 'leave':return head(f.name,'暂时离席？')+'<p>本场对局将结束，下次从第一回合重新挑战。已获得的卡牌和道具保留。</p><div class="row">'+item('close','继续对局')+go('withdraw','返回场景')+'</div>'
  case 'rules':return head('星夜牌局','玩法说明')+`<article>
   ${g.contract?.id==='test'?'<p><b>测试关卡：</b>四路各放一张训练木桩；击败全部木桩即完成测试，天平差不会判负，木桩不会增援、调位或施放元素击。</p>':''}
   ${b.pans?'<h3>星衡天平</h3><p>'+weightRule+' 左盘是敌方，右盘是我方。点天平下方可查看明细。</p><p>双方普通随从登场时显示沙漏，表示待命，能立即守路并触发技能，下轮起普攻。神明可立即攻击。万叶能让相邻友军解除待命，魈在空路或面对冻结敌军时也能立即攻击。</p>':''}
   ${g.arena||g.contract?'<h3>四执权能</h3><p>火雷归死，水草归生，风冰归时，岩归空。不同派系可混搭。空之权能以第 1 路和第 4 路、第 2 路和第 3 路为两对镜位。调位后按当前站位结算。</p>':''}
   <h3>四路交锋</h3><p>选手牌，再点下排空位。左上蓝晶是星辉费用，剑是攻击，红心是生命。术法直接点上排敌军。悬停卡牌或图标可查看说明，触屏长按查看。</p>
   <p>${b.pans?orderRule:'敌方预备栏按路线预告下一回合的援军。'}前排被占时原地等待。点击预备栏查看详情。每轮默认可花 1 点星辉调位一次。点己方随从，再点空位移动或点另一名己方随从交换，也可直接拖动。点选己方场上的牌后，可用右下角「移出此牌」将它直接移出本局：不回手牌、不返还星辉、不占调位次数。结束回合时，我方从左到右逐张先攻，存活敌军再从左到右反击。空路直击主将，击败敌方主将立即获胜。</p>
   <p>从深渊魔物开始，敌方在第二回合起可于援军到场后调位一次，再对一名随从施放一次元素击。右侧图标预告下轮元素。悬停查看本轮行动，点击查看应对方法。居民不会调位或主动施放元素击。</p>
   <h3>八神降临</h3><p>点左侧神位或按 G，查看并选择神明。每局限打出一位，需 5 星辉与一个空位。登场演出可按 Esc 或空格跳过。召唤物驻守登场路线，不随神明移动，交锋后按剩余次数结算。点击神位查看完整状态。</p>
   <h3>元素反应</h3><p>牌名旁是伤害元素，场上左上角是附着。元素伤害击中存活随从时，同元素刷新，匹配的异元素反应并清除。无元素伤害不改变附着，侵蚀单独结算。</p>
   <div class="elements">${reactions.map(r=>'<p>'+reactionPair(r)+'　<strong>'+r.name+'</strong>　'+r.rule+'</p>').join('')}</div>
   <p>先有的附着是“先”，本次命中元素是“后”。蒸发、融化按先后取倍率；其余未标先后的反应不分先后。主将也能附着和触发反应，但没有左右邻路与攻击力，依赖二者的效果不生效；水冰不会冻结主将，改为后到元素替换附着。风、岩不附着。</p>
   <p>扩散的相邻伤害可以再触发一次反应；由反应追加的伤害不再连锁。草原核附着在目标上，每个 2 次、最多 3 个；带核目标再受雷或火伤会引爆。燃烧、核爆与反应追加伤害都不会再附着。</p>
   <p>出牌时立即结算。交锋只响应开始时的附着，每个目标至多触发一次附着反应；草原核引爆另行结算。交锋中新产生的冻结与超导在下一次交锋生效。</p>
   <h3>星辉与抽牌</h3><p>每回合恢复全部星辉，${g.arena?.fullMana?'本局上限固定为 5':'上限从 3 增至 5'}。${g.arena?.legacy?'旧版对局每轮抽 2 张。':'起手 5 张，从第 2 回合起每轮抽 1 张。卡牌技能可额外抽牌，星辉足够时可以连续出牌。'}手牌上限 7 张。抽完牌堆自动重洗整套牌。第 13 回合起，${b.pans?'落后的一方每轮受到 1、2、3… 点无元素伤害，平局跳过。':'双方每轮失去 1、2、3… 点生命。'}预估包括交锋、召唤物和反噬，不含下一轮的增援与回合开始效果。</p>
   <h3>${g.arena?'测试对局':'旅途'}</h3><p>${g.arena?'按 Ctrl / ⌘ + Z 撤销一步，包括刚结束的回合。点击左上角暂存，结算后可以逐步复盘或同局重打。':g.contract?'战胜牌手可收取对应的卡牌，战胜眷属还会获得开启机关的道具。离席后可在场景中整理牌组。':'点左侧「探索星室」解谜，秘牌立即加入手牌及永久牌组，可暂时突破手牌上限。战后选新牌或强化。'}点击对手头像可读能力。每次强化使随从交替增加生命和攻击，术法增加伤害，最高 +4。</p>
   <p>数字键选牌，再按 1–4 选路。空格结束回合，Esc 返回。点击或拖放均可出牌。</p></article>`
  case 'road':return head('第 '+g.cycle+' 周目 · 累计获胜 '+g.wins+' 场','挑战路线')+'<div class="route">'+foes.map((o,i)=>'<div class="'+(i===g.stage?'now':'')+'"><b>'+numeral[i]+'　'+o.name+'</b><span>'+o.place+'</span><small>'+(i<g.stage||i===g.stage&&camp?'胜利':i===g.stage?'当前':'◇')+'</small></div>').join('')+'</div>'
  case 'log':return head(f.name,'交锋记录')+'<article>'+b.log.map(([turn,t])=>'<p><b>第 '+turn+' 回合</b>　'+rich(t)+'</p>').join('')+'</article>'
  case 'options':return head('进度自动保存在本机','设置')+'<div class="stack">'+item('sound',g.muted?'开启声音':'关闭声音')+item('full',fullLabel())+item('motion',g.reduced?'开启动画':'减少动态效果')+item('rules','玩法说明')+(g.contract?(b.nail?'':item('leave','离席返回场景')):item('arena','纯牌对战')+item('story','进入命运牌旅')+item('classic','进入旧版 · 未织之世')+item('restart','重置牌局进度'))+'</div>'
  case 'restart':return head('清空本地牌局存档','重新启程？')+'<p>当前战役、收藏、强化和解谜进度都将清空。旧版冒险存档不受影响。</p><div class="row">'+item('options','取消')+go('new','确认重置')+'</div>'
  case 'deck':{
   const row=tab?g.archive:g.deck
   return head('已得秘牌 '+g.solved.length+' / 4','我的牌组')+'<div class="row">'+item('deck','出战 '+g.deck.length)+item('archive','收藏 '+g.archive.length)+'</div><p>'+(camp?'点牌可'+(tab?'加入出战牌组':'放回收藏')+'，至少保留 10 张牌和 2 张低费随从。':'战后可整理牌组。当前牌堆剩 '+b.pile.length+' 张。')+'</p><div class="collection">'+row.map((v,i)=>'<div>'+faceButton(stats(v),'swap:'+i)+'<p>'+describe(stats(v))+'</p></div>').join('')+'</div>'+(row.length?'':'<p>收藏暂时为空。</p>')
  }
  case 'lost':return head('第 '+b.turn+' 回合 · '+f.name,'星火暂熄')+'<p>'+(b.enemy<=0?'双方主将一同倒下。':'')+(rival?.hint||f.rule)+'</p><p>重新洗牌再战，已获秘牌和强化保留。</p><div class="row">'+item('deck','整理牌组')+item('assist','借灯再战 · 护盾 +4')+go('retry','重新挑战')+'</div>'+(g.contract?button('withdraw','离席返回场景','plain'):'')
  case 'reward':return head('战胜 '+f.name+' · 第 '+b.turn+' 回合','择一带走')+'<div class="rewards">'+g.offers.map((o,i)=>{
   const c=stats(prize(g,i))
   return '<div><h3>'+(o.k!=null?'强化 · '+(c.hp&&c.lv%2?'生命':'攻击')+' +1':'获得新牌')+'</h3>'+faceButton(c,'claim:'+i)+'<p>'+describe(c)+'</p></div>'
  }).join('')+'</div>'
  case 'camp':return head('下一局 · '+foes[next(g)].place,'迎接挑战')+story(foes[next(g)])+'<div class="row">'+item('deck','整理牌组')+go('continue','开始对局')+'</div>'
  case 'ending':return head('第 '+g.cycle+' 周目 · 九战告捷','万家灯火')+'<p>天理放开了最后一枚印记。牌背上的星，原来是坎瑞亚一扇扇亮着灯的窗。你把它们带回了人间。</p><p>秘牌 '+g.solved.length+' / 4　·　累计胜场 '+g.wins+'</p><p>下一周目保留收藏、解谜与强化。敌军与新牌将逐周目增强，至第五周目达到上限。</p><div class="row">'+item('deck','整理牌组')+go('continue','进入第 '+(g.cycle+1)+' 周目')+'</div>'
  case 'found':{
   const c=stats({id:12+tab})
   return head('已加入本局手牌与永久牌组','获得秘牌')+faceButton(c,'returnTable')+detail(c)+go('returnTable','带回牌桌')
  }
 }
}
