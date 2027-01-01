import {element,ink,powerOf} from './elements.mjs'
import {divine} from './divine.mjs'
import {cards} from './rules.mjs'
import {illustration} from './illustration.js'
import {glyphs} from './element-art.mjs'
let art
const portraits=new Map()
const glyphImages={}
export function initArt(images){art=images}
export async function prepareGlyphs(){
 await Promise.all(Object.entries(glyphs).map(async([tag,url])=>{
  if(glyphImages[tag])return
  const img=new Image();img.src=url;await img.decode();glyphImages[tag]=img
 }))
}
function paint(w,h,fn){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 fn(c.getContext('2d'))
 return c
}
function path(p,d,fill,stroke,width=1){
 const shape=new Path2D(d)
 if(fill){p.fillStyle=fill;p.fill(shape)}
 if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke(shape)}
}
function gradient(p,h,...stops){
 const g=p.createLinearGradient(0,0,0,h)
 stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c))
 return g
}
function title(p,x,y,t,size,color,w=380){
 p.save()
 p.textAlign='center';p.textBaseline='middle'
 p.font='bold '+size+'px Georgia,"Songti SC","STSong","Noto Serif CJK SC",serif'
 p.shadowBlur=7;p.shadowColor='#000';p.shadowOffsetY=3
 p.fillStyle=color;p.fillText(t,x,y,w)
 p.restore()
}
function emblem(p,tag,x,y,size){
 const img=glyphImages[tag]
 if(img)p.drawImage(img,x-size/2,y-size/2,size,size)
 else title(p,x,y+1,tag,size*.72,ink[tag],size)
}
function star(p,x,y,r,c,edge){
 p.save();p.translate(x,y);p.scale(r,r)
 path(p,'M0 -1Q.1 -.12 .82 0Q.1 .12 0 1Q-.1 .12 -.82 0Q-.1 -.12 0 -1Z',c,edge,.05)
 p.restore()
}
function frame(p,d,ink,fill,width=4){
 path(p,'M'+(d+26)+' '+d+' H'+(374-d)+' q0 24 26 26 V'+(514-d)+' q-24 0 -26 26 H'+(26+d)+' q0 -24 -26 -26 V'+(26+d)+' q24 0 26 -26Z',fill,ink,width)
}
function trim(p,gold){
 for(const dx of [0,1]){
  p.save();p.translate(dx*400,0);p.scale(1-dx*2,1)
  path(p,'M18 127 L18 41Q38 39 41 18H146L81 25Q35 25 25 80ZM27 50Q50 46 52 26L67 26Q45 30 27 72Z',gold)
  star(p,28,29,14,'#fff3b9')
  path(p,'M21 299L37 348Q42 369 104 381L41 378L20 360Z',gold)
  p.restore()
 }
}
function crystal(p,txt,cost=true){
 p.save();p.translate(55,57)
 const gold=gradient(p,42,'#fff2a6','#99622d','#ffeab0')
 const colors=cost?['#0d314e','#146597','#23b9dc','#bffcff']:['#571b22','#8b2d22','#e35538','#ffe191']
 path(p,'M0 -57L49 -7V10L0 55L-49 11V-7Z','#152030',gold,6)
 path(p,'M0 -45L40 0L0 44L-40 0Z',gradient(p,45,...colors),colors[3],2)
 path(p,'M0 -43L-18 -12L-37 0ZM0 43L-15 15L-37 0ZM0 -43L20 -16L37 0Z',colors[2])
 path(p,'M0 -42L18 -14L38 -1Z',colors[3])
 title(p,0,1,txt,64,'#fffde9')
 p.restore()
}
function sword(p){
 path(p,'M36 497L69 456L85 454L82 472L44 504Z','#ffe7a3','#8d5d2a',2)
 path(p,'M42 502L83 456L79 470Z','#ce863e')
 path(p,'M27 484L57 509L49 510L22 489Z M24 517L18 511L34 494L41 500Z','#fedc8b')
}
function heart(p){
 path(p,'M349 517C340 504 314 493 314 475C314 455 336 450 349 466C362 450 384 455 384 475C384 493 357 506 349 517Z','#dd4e45','#ffae84',2.5)
 path(p,'M320 480Q316 454 340 465Q327 465 320 480Z','#ffdbb2')
}
// Place the divine crest on the outer rim, clear of the painted face.
function divineTrim(p,c,gold){
 const a=p.createLinearGradient(0,228,0,360)
 a.addColorStop(0,'#07111f00');a.addColorStop(1,'#07111fc9')
 p.fillStyle=a;p.fillRect(14,228,372,132)
 p.save()
 p.shadowBlur=9;p.shadowColor=c.color
 for(let i=0;i<5;i++)star(p,148+i*26,33+Math.abs(2-i)*2,i===2?15:10,'#fff1bc',gold)
 p.restore()
}
export function face(c,board=false,resting=false){
 const key=[board,resting,c.id,c.atk,c.hp,c.lv,c.frozen,c.aura,c.weakened,c.fury,c.seed,c.burning,c.cores?.join('.')].join('-')
 if(portraits.has(key))return portraits.get(key)
 const result=paint(400,540,p=>{
  const spec=cards[c.id]
  const gold=gradient(p,540,'#ffdf95','#98612d','#ffeaab','#936938','#ffe29e','#8b5629','#ffd88b')
  p.lineJoin='round'
  p.beginPath();p.roundRect(3,3,394,534,24);p.clip()
  p.fillStyle='#0a151b';p.fillRect(0,0,400,540)
  p.strokeStyle=gold;p.lineWidth=11;p.stroke()
  const god=divine(c.id)
  illustration(p,c.id,art,13)
  if(god)divineTrim(p,god,gold)
  p.fillStyle=gradient(p,400,'#07132355','#06132100','#06132100','#06132100','#06132100','#04111efc')
  p.fillRect(14,14,372,386)
  p.fillStyle=gradient(p,530,'#111723','#122334','#0a1b26','#0b141d')
  p.fillRect(12,382,376,142)
  frame(p,13,gold,0,4);frame(p,19,'#ffdfa594',0,2);trim(p,gold)
  path(p,'M27 394L78 353H322L373 394L322 435H78Z','#101e29',gold,4)
  path(p,'M31 394L79 359H321L369 394L321 428H79Z',0,'#e3bd7966',2)
  const tag=element(c)
  if(tag){
   path(p,'M76 354L117 394L76 434L35 394Z','#091822',ink[tag],5)
   emblem(p,tag,76,394,60)
  }else star(p,62,394,12,c.color)
  star(p,338,394,12,c.color)
  title(p,tag?218:200,396,c.name,50,'#fff3cb',tag?202:241)
  if(god){
   path(p,'M84 308H316L342 330L316 352H84L58 330Z','#0b1322ee',gold,3)
   title(p,200,332,god.title+' · '+god.skill,29,god.color,231)
  }
  if(spec.hp){
   sword(p);heart(p)
   title(p,111,481,powerOf(c),67,c.weakened?'#c5abff':'#ffdf91',67)
   title(p,287,481,c.hp,67,c.hp<spec.hp?'#ff8880':'#fff4db',62)
   title(p,200,483,c.frozen?'冻结':c.weakened?'超导':god?.short||c.skill,39,c.frozen?'#94eeff':c.weakened?'#c5abff':c.color,93)
  }else title(p,200,482,'术法 · '+c.atk+' 伤害',43,c.color,305)
  if(!board)crystal(p,c.cost)
  if(c.lv) {
   path(p,'M300 8V74L345 95L390 74V8Z','#592132',gold,4)
   title(p,345,47,'+'+c.lv,43,'#ffdfa1')
  }
  if(c.frozen){p.fillStyle='#7edcff66';p.fillRect(16,18,368,337);title(p,200,185,'✧',130,'white')}
  if(board&&(c.seed||c.fury||c.burning||c.cores?.length)){
   path(p,'M235 24H382V88H235L214 56Z','#0c1725',gold,3)
   const state=c.seed?['蕴种 '+c.seed,'#c4ff95']:c.fury?['战意 '+c.fury,c.color]:c.burning?['燃烧 '+c.burning,'#ffb56b']:['核 '+c.cores.length,'#b9ed7d']
   title(p,304,57,state[0],36,state[1],142)
  }
  if(resting){
   path(p,'M174 12H218L235 29V74L218 91H174L157 74V29Z','#0b1925f5','#e7bf89',4)
   path(p,'M175 26H217L217 36L201 52L217 68V78H175V68L191 52L175 36Z','#ffdb96')
  }
  if(board&&c.aura){
   path(p,'M12 16H94V91L53 111L12 91Z','#091521',ink[c.aura],5)
   emblem(p,c.aura,53,57,64)
  }
 })
 // Keep a full library page cached when adding a card re-renders the editor.
 if(portraits.size>cards.length+32)portraits.clear()
 portraits.set(key,result)
 return result
}
export function inlay(mode){
 return paint(400,540,p=>{
  const active=mode==='ok',back=mode==='back'
  const ink=active?'#90fff5':back?'#ecc16c':'#c8ad73'
  const soft=active?'#74ccbd':back?'#957035':'#887651'
  p.globalAlpha=back||active?1:.83
  p.beginPath();p.roundRect(5,5,390,530,22)
  p.fillStyle=active?'#125859a0':back?'#0e283a':'#000a1699';p.fill()
  p.lineWidth=4;p.strokeStyle=soft;p.stroke()
  frame(p,15,ink,0,3);frame(p,22,soft,0,1.8)
  for(const dx of [0,400])for(const dy of [0,540]){
   p.save();p.translate(dx,dy);p.scale(dx?-1:1,dy?-1:1)
   path(p,'M20 114L20 44Q43 43 44 20L114 20L65 28Q30 34 28 65Z',ink)
   star(p,46,46,13,ink)
   p.restore()
  }
  p.translate(200,270)
  if(back){
   for(let k=0;k<16;k++){
    p.rotate(Math.PI/8)
    path(p,'M0 -155Q-8 -93 -67 -62Q-14 -52 0 -21Q14 -52 67 -62Q8 -93 0 -155Z',0,soft,2)
    star(p,0,123,10,ink)
   }
   for(const r of [88,95,144,149]){p.beginPath();p.arc(0,0,r,0,7);p.strokeStyle=ink;p.lineWidth=2;p.stroke()}
   path(p,'M0 -221L150 0L0 221L-150 0Z M0 -207L142 0L0 207L-142 0Z',0,ink,3)
  }else p.globalAlpha=active?.95:.47
  const s=back?1.32:1
  p.scale(s,s)
  path(p,'M0 -88L58 0L0 88L-58 0ZM0 -65L44 0L0 65L-44 0Z',back?'#113248':0,ink,2.5)
  star(p,0,0,58,ink)
  star(p,0,0,38,back?'#13485f':'#0d1e27')
  star(p,0,0,22,ink)
  for(const i of [-1,1])star(p,0,108*i,10,ink)
 })
}
