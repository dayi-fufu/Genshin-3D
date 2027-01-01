import {mouseLook,screenEvents,screenKey,toggleScreen,fullLabel} from './controls.js'
import {raids,lastStand,repelled,reunionPose,visitResident} from './exodus.mjs'
import * as Journey from './journey.mjs'
import * as Story from './journey-ui.js'
import {prepareArt,enterTable} from './duel/game.js'
import {drawFaces} from './duel/ui.js'
import {divine} from './duel/divine.mjs'
import {swap} from './duel/rules.mjs'
import {goal,searching,records,casts,spells,powers,invoke,directions,districts,distance,fieldObjects,opened} from './field.mjs'
import {trial as beginTrial,first,gifts,operate,collect,valid,stations,status} from './chain.mjs'
import {height,destinations,district,rememberCity,warp} from './city-map.js'
import {atlas,cityDialog} from './atlas.js'
import {cast,conversation} from './residents.js'
import {royal,stroll,arrive,mission,prompt,sceneLine} from './prologue.js'
import {gamepad} from './pad.js'
import * as T from 'three'
import {createView} from './view.js'
import {configureMaterials} from './model.js'
import {icon,memories,ids as icons} from './content.js'
import {colors,names,tiles} from './rules.mjs'
import {init,fresh,puzzle,suggest,weave,after} from './flow.js'
import {gods,ids,titles,relic,detail,reply,ask,oracle,echoes,names5,visit,board,questions,steps,pattern,stitches,lines,letter} from './chapters.js'
import {waves,span} from './night.js'
import {ding,say,mix,startAudio,stopVoice,voiceMenu} from './sound.js'
const $=s=>document.querySelector(s),canvas=$('#stage'),ui=$('#ui'),dlg=$('#dialog'),tags=$('#tags'),veil=$('#veil'),toast=$('#toast')
const campaignMode=!new URLSearchParams(location.search).has('classic')
let inBattle=false,selected=Journey.firstFaction
const key=campaignMode?'court.journey.1':'court.watch.2',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{}}
let returnStory
let s=read(key)||(campaignMode?Journey.campaign():fresh()),prefs={bob:true,music:46,fx:50,voice:60,scale:100,speed:100,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,flash:true,sub:true,hd:true,...read(key+'.settings')}
const defense=document.createElement('aside')
defense.id='defense';document.body.append(defense)
let renderer,view,tex={},t=0,now=0,saveAt=0,still=0,paused=false,hover=-1,drag,tipEnd=0,history=[],chosen='',lastTime=0,help='',stored=true
let pace=1,swipe
const keys=new Set(),ray=new T.Raycaster()
const b=(a,txt,cls='dark')=>'<button class="'+cls+'" data-act="'+a+'">'+txt+'</button>'
const light=(a,txt)=>b(a,txt,'light')
const circle=(a,txt,i)=>'<button data-act="'+a+'" class="circle" title="'+txt+'" aria-label="'+txt+'">'+icon(i)+'</button>'
const row=(...x)=>'<div class="row">'+x.join('')+'</div>'
const orn=x=>'<div class="orn">'+x+'</div>'
const numeral=['一','二','三','四','五','六','七']
const save=()=>{try{if(!returnStory)localStorage.setItem(key,JSON.stringify(s));localStorage.setItem(key+'.settings',JSON.stringify(prefs))}catch{stored=false}}
function msg(txt,time=2.7){
 toast.textContent=txt;toast.classList.add('on');tipEnd=now+time
}
const clips=window.art.voice
function speech(id){
 const {text,duration}=clips[id]
 if(prefs.sub)msg(text,Math.max(2,duration+.35))
 say(id,prefs)
}
function canLook(){
 return !inBattle&&!dlg.open&&view?.walk&&!view.weaving&&!view.overview&&!s.d.trip&&
  !(s.k==='kingdom'&&s.d.step===3)&&!(s.k==='fall'&&s.d.age<12)&&
  !(s.k==='sanctuary'&&view.near()&&!goal(s.d).kind)
}
function turnView(dx,dy){
 if(!dx&&!dy)return
 view.tilt(dx*prefs.speed*.01,dy*prefs.speed*.01)
 still=0
}
const look=mouseLook(canvas,canLook,turnView,msg)
screenEvents(()=>{
 for(const el of document.querySelectorAll('[data-act=full]')){
  if(!el.querySelector('svg'))el.textContent=fullLabel()
  el.title=fullLabel()+' · Alt + Enter';el.setAttribute('aria-label',el.title)
 }
})
function dialog(html,cinema=false){
 look.release()
 voiceMenu(true,prefs)
 cancel();keys.clear();dlg.classList.toggle('cinema',cinema)
 dlg.innerHTML=html+(mandatory()?'':b('close',icon('close'),'exit'))
 if(s.journey)drawFaces(dlg)
 dlg.querySelector('.exit')?.setAttribute('aria-label','关闭')
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function close(){voiceMenu(false,prefs);dlg.close();dlg.innerHTML='';dlg.classList.remove('cinema');canvas.focus({preventScroll:true})}
function portrait(i,tag,txt,actions,album=false){
 dialog('<section class="sceneTalk '+(album?'album':'')+'" style="--c:'+(colors[i]||'#ffe2a4')+'"><div class="portrait"></div><article><div class="chapter">'+icon(icons[i])+'　'+tag+'</div><h2>'+gods[i]+'</h2><div class="station">'+(names[i]||'坎瑞亚的公主')+(i===2?' · 同人设定':'')+'</div><p>'+txt+'</p><div class="responses">'+actions+'</div></article></section>',true)
 let img=new Image();img.alt=gods[i];img.src=art[ids[i]];$('.portrait').append(img)
}
function gallery(i=4){portrait(i,'人物图鉴',oracle[i]||'带着世界的经纬图和命运的织机，我来为故国寻找明天。','<div class="catalogList">'+gods.map((n,j)=>b('pic'+j,n,'catalog '+(i===j?'selected':''))).join('')+'</div>'+b('close','合上图鉴'),true)}
function journal(){
 if(s.journey){
  const g=s.journey,i=s.done,d=s.d
  const info=s.k==='kingdom'?(s.ring?'可补齐城中牌手的收藏，或从原处继续遗境试炼。':d.siege?'前往四处裂隙征讨深渊魔物，再回集市迎战判罚之钉。':'与两位城中牌手对局，收集他们的专属牌。'):s.k==='sanctuary'?Story.quest(s):s.k==='weave'?'将四件信物牵到落点，亲手织出新世界。':s.k==='judge'?'最后一道封印已经消失。迎战天理。':''
  const testimony=s.k==='sanctuary'&&d.stage>=9?'<h3>湖畔证言</h3>'+echoes.filter((_,j)=>d.stage>9||d.p.heard.includes(j)).map(e=>'<p>'+e+'</p>').join(''):''
  dialog(orn('第 '+g.cycle+' 周目　·　'+Journey.starters[g.starter].name)+'<h2>'+({create:'借时创世',defy:'逆命伐天'}[g.route]||'王城的最后一夜')+'</h2><p>'+info+'</p><p>城中牌手 '+Journey.winsInCity(g)+' / 5　·　执政 '+i+' / 4　·　结局 '+s.ends.length+' / 2</p>'+
   gods.slice(0,4).map((x,j)=>'<div class="noteCard"><h3>'+x+'　·　'+(j<i?gifts[3*j+2]:g.cleared.includes('guard'+j)?'已取得'+records[j][3]:'眷属 · '+Journey.retainers[j].name)+'</h3>'+(s.mem.includes(j)?'<p>'+memories[j].join('　')+'</p>':'')+'</div>').join('')+testimony+row(b('my-deck','整理牌组'),light('close','合上手记')))
  return
 }
 dialog(orn('旅途手记')+'<h2>四执之庭</h2>'+relic.map((r,i)=>'<div class="noteCard"><h3>'+names[i]+'　·　'+(i<s.done?r:'空槽')+'</h3><p>'+titles[i]+(s.visits.includes(i)?'\n'+oracle[i]:'')+(s.log.includes(i)?'\n「'+ask[i]+'」':'')+(i<s.done?'\n'+reply[i]+'\n'+detail[i]:'')+'</p></div>').join('')+'<h3>故国的记忆</h3>'+memories.map(([n,l],i)=>'<p>'+(s.mem.includes(i)?n+'　'+l:titles[i]+'　·　尚未拾起')+'</p>').join('')+(s.k==='sanctuary'&&s.d.stage>=9||s.k==='shore'||s.k==='sort'||s.k==='send'||s.done===4?'<h3>湖畔证言</h3>'+echoes.filter((_,i)=>s.k==='sanctuary'?(s.d.stage>9||s.d.p.heard.includes(i)):s.k!=='shore'||s.d.picked.includes(i)).map(e=>'<p>'+e+'</p>').join(''):'')+'<h3>结局图鉴</h3><p>'+['永恒的坎瑞亚','未织之世'].map((x,i)=>s.ends.includes(i)?x:'未揭晓').join('　·　')+'</p>'+row(b('gallery','角色图鉴'),b('close','合上手记')))
}
function settings(){
 dialog(orn('四执之庭')+'<h2>设置</h2>'+Object.entries({music:'音乐',fx:'音效',voice:'对白',speed:'镜头灵敏度',scale:'文字大小'}).map(([k,n])=>'<label class="list">'+n+'<input type="range" min="'+(k==='scale'?90:k==='speed'?30:0)+'" max="'+(k==='speed'?170:k==='scale'?130:100)+'" value="'+prefs[k]+'" data-opt="'+k+'"></label>').join('')+Object.entries({bob:'行走时轻微晃动',reduced:'减少动态效果',flash:'白屏闪光',sub:'环境字幕',hd:'高清渲染'}).map(([k,n])=>'<div class="list">'+n+b('set-'+k,prefs[k]?'开启':'关闭')+'</div>').join('')+'<p>WASD 行走，Shift 疾跑。单击场景空白处或按 Q 环视，移动鼠标转向，右键或 Q 恢复指针。触屏用摇杆，推到外圈疾跑，右手滑动转向。H 回正，Alt + Enter 全屏，F 观察，J 手记，G 图鉴。键盘牵线可用 Tab 选中起点和终点，分别按回车。长按用空格。<br>对白使用内置录音。'+(stored?'进度自动保存。':'当前浏览器未允许存档。')+'</p>'+row(s.journey?b('classic','旧版冒险'):returnStory?b('backStory','返回原进度'):b('preview','回看王城兴亡')+b('trialPreview','体验四执试炼'))+row(!s.journey?b('story','命运牌旅'):'',b('arena','纯牌对战'),b('duel','独立牌局'),b('full',fullLabel()),returnStory?'':b('restart','重新开始'),light('close','继续')))
}
function go(k,d=init(k)){
 look.release()
 stopVoice();close();cancel();keys.clear();chosen=help='';hover=-1;history=[];still=0
 s.k=k;s.d=d;toast.classList.remove('on');veil.style.opacity=0
 save();view=createView(s,tex);renderer.shadowMap.needsUpdate=true
 render();mix(prefs,s,false)
 if(k==='judge'&&!s.journey)say('B01',prefs)
 if(k==='freeze'||k==='old')say('A07',prefs)
 if(k==='oath')say('A06',prefs)
}
function hub(){
 if(steps[s.k]||s.k==='prize')s.resume={k:s.k,d:s.d,c:s.c}
 s.c=s.done;go('hub')
}
function enter(i){
 if(s.pilgrim&&i<4){
  if(!s.mem.includes(i))s.mem.push(i)
  save()
  portrait(i,'故国的记忆　·　'+memories[i][0],memories[i][1],light('close','收录至手记'))
  return
 }
 if(i===4){s.c=4;go('weave');ding(74,2);return}
 s.c=i
 if(s.resume?.c===i){
  const {k,d}=s.resume;delete s.resume;go(k,d);return
 }
 if(!s.visits.includes(i))s.visits.push(i)
 go(visit[i]);portrait(i,'第'+numeral[i]+'章　·　'+titles[i],oracle[i],light('close','接受试炼'))
}
function advance(){
 let k=s.k,n=after[k],c=s.c
 if(!n)return
 if(questions.includes(n)&&!s.log.includes(c))s.log.push(c)
 go(n)
 if(questions.includes(n)){
  s.d.silence=1.5;mix(prefs,s,false)
 }else if(n==='prize')ding(784,2.2)
 else if(n==='send')dialog(orn('湖心的倒影')+'<h2>最后一夜</h2><p>钟声，落锁的门，半枚苹果。\n侍女把钥匙塞进骑士手里。夜线钻进砖缝，白光穿透了王城。原来挡住天光的东西，也在城里生了根。</p>'+light('close','让他们回家'))
 else if(n==='city')msg('又是同一个黄昏。广场的星盘亮了。')
 else if(n==='layers')msg('两座星门，跨越了两层天空。')
 else if(n==='vine')msg('花开了。水声正顺着藤蔓向上走。')
}
function prize(){
 const i=s.c
 if(s.done===i)s.done++
 delete s.resume;hub()
 msg(['日晷走动了。金线正伸向断桥。','浮岛相接，桥的那头传来水声。','枯藤开花了。渡口还有人在等你。','四道金线在天门相遇。'][i],4)
}
function returnToStory(){
 if(!returnStory)return
 s=returnStory;returnStory=null
 go(s.k,s.d)
}
function finish(ending){
 if(s.journey){Journey.conclude(s,ending);go(s.k,s.d);return}
 s.ending=ending
 if(!s.ends.includes(ending))s.ends.push(ending)
 s.c=4;s.pilgrim=false;go('end')
}
function last(){s.c=4;s.pilgrim=false;go('weave',{...init('weave'),n:6})}
const info=['王座后的黑日徽记落了下来。','窗里的灯一排排熄灭了。','炉心裸露，整座王城在下沉。','最后一台机械守卫停止了转动。']
function lose(i){
 const d=s.d
 d.lost.push(i);d.lines=d.lines.filter(j=>j!==i);d.last=i;d.shock=1;ding(67,1.5);msg(info[i],2)
 if(d.lost.length===4){d.mode='hold';d.age=0;d.hold=0;cancel();render()}
 save()
}
function watch(dt){
 const d=s.d
 function phase(mode){
  d.mode=mode;d.age=0;cancel();render();save();mix(prefs,s,false)
 }
 d.shock=Math.max(0,d.shock-dt*1.4)
 if(d.mode==='warn'){
  if(!d.win&&Math.floor(d.age*1.6)!==d.footstep){d.footstep=Math.floor(d.age*1.6);ding(d.footstep%5===0?1350:86,.17,.052)}
  d.active=waves[d.wave]
  const duration=span(d.wave)+(d.mercy||0)
  d.ratio=Math.max(0,1-d.age/duration)
  if(d.age>(d.beat||0)){ding(270+305*(1-d.ratio),.32,.058);d.beat=d.age+.23+.99*d.ratio}
  if(d.age>duration){
   const win=d.active.every(i=>d.lines.includes(i))
   d.hit=d.active;d.active=[];d.shock=1;d.beat=0;d.success=win
   if(win||d.hit.some(i=>d.lines.includes(i)))d.win=true
   ding(win?622:98,1.35)
   phase('after')
   if(win)speech(d.wave===9?'A04':['A01','A02','A03'][d.wave%3])
   else msg('门檐碎了一角。守卫正在补好它。')
  }
 }else if(d.mode==='after'&&d.age>(d.wave===9&&d.success?3.2:2.35)){
  d.hit=[]
  if(d.wave===9&&d.success){phase('quiet');speech('A05');return}
  if(d.wave===9||!d.win&&d.wave===2)d.mercy=(d.mercy||0)+2
  else {d.wave++;d.mercy=0}
  d.lines=[];d.ratio=1;phase('warn')
 }else if(d.mode==='quiet'&&d.age>4.5){phase('pull');msg('夜线在往城里长。',2)}
 else if(d.mode==='pull'){
  if(d.age>20+(d.auto||0)){d.auto=(d.auto||0)+1.4;lose(d.lines[0])}
 }else if(d.mode==='hold'&&d.hold>=.99){
  d.cut=true;phase('cut')
 }else if(d.mode==='cut'&&d.age>3.34){
  phase('white');veil.style.background=prefs.flash?'#fff':'#090d15';veil.style.opacity=1
 }else if(d.mode==='white'&&d.age>.85){
  go('fall')
 }
}
function objective(){
 const {k,c,d,journey:g}=s
 if(g&&k==='haven')return ['晨风镇　·　新世界','与故人重逢　'+g.rescue.met.length+' / '+g.rescue.saved.length]
 if(g&&k==='fall')return ['坎瑞亚　·　王城陷落','坚守 '+(g.rescue?.turns||0)+' 回合　·　救下 '+(g.rescue?.saved.length||0)+' 人']
 if(g&&k==='kingdom'){
  if(d.siege)return ['坎瑞亚　·　天灾降临',repelled(g)===4?'返回集市，迎战判罚之钉':'征讨深渊魔物　'+repelled(g)+' / 4']
  const n=Journey.winsInCity(g)
  return ['坎瑞亚　·　城中牌手 '+n+' / 5',s.ring?'王城旧梦　·　回访昔日牌手':'挑战两位城中牌手　'+n+' / 2']
 }
 if(g&&k==='judge')return ['逆命伐天　·　终局','击败天理']
 if(g&&k==='weave'&&d.n===6)return ['借时创世　·　最后一针','牵引金线，唤醒新世界']
 if(g&&k==='sanctuary'&&(d.throne||goal(d).kind==='key'))return [districts[c]+'　·　'+names[c],'挑战'+(d.throne?gods[c]:Journey.retainers[c].name)]
 if(k==='sanctuary')return [gods[c]+'　·　'+names[c]+'　　 '+String(d.stage+1).padStart(2,'0')+' / 12',goal(d).label]
 if(royal(k))return mission(k,d)
 if(k==='night')return d.mode==='pull'?['第三更　·　黑日过载','收线']:['hold','cut'].includes(d.mode)?['第四更　·　黑日塔','按住黑日盘，守住最后一座塔']:[d.wave<3?'第一更　·　点灯':'第二更　·　四门俱亮','牵线，护住四门']
 if(k==='judge')return ['序章　·　诸神的审判','展开世界的经纬图']
 if(k==='hub')return ['四执之庭',s.pilgrim?'四坛巡礼':s.done===4?'沿金线前往创世天门':'循金线前往「'+titles[s.done]+'」']
 if(k==='weave')return ['终章　·　'+(d.n<6?'第'+numeral[d.n]+'针　':'')+lines[d.n],stitches[d.n]]
 if(k==='old')return ['王城　·　黄昏','回到喷泉边，听一听那声叫卖']
 if(k==='spring')return ['清晨　·　无名原野','走近那个孩子']
 if(k==='prize')return [gods[c]+'　·　'+names[c]+'的认可',relic[c]]
 return [titles[c]||'未织之世',steps[k]?.[0]||'']
}
const travelTip='WASD 行走　·　Shift 疾跑　·　Q 环视'
function bottom(){
 if(s.k==='haven')return b('survivors','拜访故人')+'<button id="speak" class="light" hidden>交谈 · E</button>'+b('afterword','返回尾声')
 if(s.journey&&s.k==='fall')return s.d.age<12?'':b('survivors','离城名册')+light('depart','五百年后 · 四执遗境')
 if(s.journey&&s.k==='kingdom'){
  const n=Journey.winsInCity(s.journey)
  return '<span class="roam">Shift 疾跑　·　Q 环视</span>'+b('atlas','王城地图 · M')+b('roster','牌手名册',n<2?'light':'dark')+'<button class="light" id="greet" data-act="greet" hidden></button>'+(s.ring?light('travel','返回遗境'):s.d.siege?light('fronts',repelled(s.journey)===4?'迎战天钉':'征讨地图'):'')
 }
 if(s.journey&&s.k==='judge')return light('invite-law','挑战天理')
 if(s.k==='sanctuary')return stationFoot(s.d)
 let {k,d,c}=s
 if(royal(k)){
  const back=returnStory?b('backStory','返回原进度'):s.replay?b('end','结束回看'):''
  if(k==='fall')return d.age<12?back:(returnStory?'':back)+light('depart',returnStory?'返回原进度':'离开王城')
  return back+(d.trip||d.step===3?'':'<span class="roam">Shift 疾跑　·　Q 环视</span>'+b('atlas','王城地图 · M')+'<button class="light" id="greet" data-act="greet" hidden></button>'+b('visit',prompt(d)))
 }
 if(k==='night')return (d.mode==='warn'||d.mode==='after'?'从黑日盘按住拖向白环，在门上松开':d.mode==='pull'?'按住城门，缓慢拉回黑日盘':'')+(s.replay?b('end','结束回看'):'')
 if(k==='hub')return (s.pilgrim?b('end','回到结局')+b('pilgrim','选择神坛'):'')+light('altar'+s.done,s.done===4?'前往天门':'进入'+names[s.done]+'的试炼')
 if(k==='judge')return b('repeatIntro','重听独白')+light('read','展开经纬图')
 if(k==='loop')return travelTip
 if(k==='city')return ['钟响前','灾难时','五百年后'].map((v,i)=>b('era'+i,v,d.era===i?'light':'dark')).join('')+b('cross',['过桥','登楼','读取钟楼'][d.pos])
 if(k==='cube')return ['X','Y','Z'].map((a,i)=>b(a,['俯转 X','横转 Y','侧转 Z'][i]+'　↻')).join('')
 if(k==='vine')return d.grown?light('walk','沿藤桥前进'):travelTip
 if(k==='freeze'||k==='wall'||k==='oath')return '<span class="delay">'+light(k==='freeze'?'unfreeze':k==='wall'?'open':'erase',k==='freeze'?'拔出指针':k==='wall'?'拆开最后一针':'拿起擦笔')+'</span>'
 if(k==='script')return b('write','金笔　·　写完誓言')+b('rub','擦笔　·　抹去预写的字',d.rub?'light':'dark')
 if(k==='shore'&&d.picked.length===5)return light('remember','排回最后一夜')
 if(k==='sort'||k==='send')return b('clues','查看证言')+'<span>'+((k==='sort'?d.order:pattern.slice(0,5-d.sent.length)).map(i=>names5[i]).join(' → ')||'从最早的记忆开始')+'</span>'
 if(k==='weave')return (d.n||d.bound.length?b('prev','回上一针'):'')+'<span>'+(d.n===6?'按住金线，穿过针孔或停留片刻后松手':d.more?(d.n===2?'牵动日轨，迎接清晨':'把落叶送回泥土'):'按住信物，牵引至落点')+'</span>'
 if(k==='prize')return light('take','收下'+relic[c]+'，返回中庭')
 if(k==='old')return '<span class="delay">'+light('oldEnd','再听一次钟声')+'</span>'
 if(k==='spring')return light('give',d.flower?'读信':'为女孩别上因提瓦特')
 if(['midnight','border'].includes(k))return '按住发光的信物，拖向你选择的位置'
 return ''
}
function render(){
 const {k,d,c}=s
 document.body.dataset.k=k;tags.innerHTML=''
 const isNight=k==='night',trial=!!steps[k]
 if(k==='fall'&&d.departed){
  ui.innerHTML='<section class="black">那一夜，坎瑞亚没有等到天亮。<br>也没有人能够真正死去。<strong>五百年后</strong></section>';return
 }
 if(k==='end'){
  if(s.journey){ui.innerHTML=Story.epilogue(s);return}
  ui.innerHTML='<section class="end">'+orn('四执之庭 · 终')+'<h2>'+['永恒的坎瑞亚','未织之世'][s.ending]+'</h2><p>'+(s.ending?'她没有写下最后一行。<br>从此，每个人都握着自己的笔。':'她终于找回了故乡。<br>也永远留在了昨日。')+'</p>'+row(light('last','回到最后一根线'))+row(returnStory?b('backStory','返回原进度'):b('tour','四坛巡礼'),returnStory?'':b('preview','回看王城兴亡')+b('trialPreview','体验四执试炼'),b('replay','重看黑日守夜'),b('book','手记'),b('credits','制作名单'))+'</section>';return
 }
 if(['stars','bless','letter'].includes(k)){
  ui.innerHTML=k==='letter'?'<article class="letter">'+orn('荧　·　致哥哥')+'<p>'+letter+'</p>'+light('sky','将信收好')+'</article>':'<div class="sky">'+Array.from({length:k==='stars'?2:48},(_,j)=>'<i style="left:'+(k==='stars'?54+8*j:j*31%130)+'%;animation-delay:'+j*.055+'s"></i>').join('')+'</div>'
  return
 }
 let [label,task]=objective()
 let nav=circle('full',fullLabel()+' · Alt + Enter','screen')+circle('settings','设置','settings')
 if(!isNight)nav=circle('gallery','角色图鉴 · G','eye')+circle('book','手记 · J','book')+nav
 if(s.journey?.rescue&&k!=='haven'&&k!=='fall')nav=b('survivors','离城信笺','journeyBtn')+nav
 if(s.journey)nav=b('my-deck','牌匣 · '+s.journey.deck.length,'journeyBtn')+nav
 let extra=''
 if(k==='sanctuary'){
  document.body.style.setProperty('--aura',colors[c])
  extra='<aside class="ringBrief"><p>'+(s.journey?Story.quest(s):directions(d))+'</p>'+b('pouch','✧　行囊与线索','charm')+b('survey','俯瞰 · M','charm')+(s.journey?.route==='defy'?b('invite-law','✦ 挑战天理','journeyBtn'):'')+'</aside><aside class="mapHint">金色标示你的位置，青圈标示目标区域。点击地面步行前往。</aside>'+
  '<div class="tools">'+circle('hint','星光指引','hint')+circle('undo','撤回 · Z','undo')+circle('reset','重置本节 · R','reset')+'</div>'
 }
 if(k==='kingdom'&&!d.trip&&d.step<3)extra='<aside class="quarter"><span id="borough"></span><span id="streetTip"></span></aside>'
 if(k in board)extra='<div class="trialShade"></div><div class="left"><h2>'+label+'</h2><p>'+task+'</p><p class="rule">'+steps[k][2]+'</p><div id="cells"></div></div>'
 if(k==='judge')extra='<div class="judge">'+orn('五百年后')+'<h2>未织之世</h2><p>我把世界的经纬图铺在废墟上。<br>五百年了，命运的织机终于等到了它的第一根线。</p></div>'
 if(k==='judge'&&s.journey)extra='<div class="judge">'+orn('四印已破')+'<h2>逆命伐天</h2><p>无人再替天理承受这一击。<br>荧把自己的名字，写在了最后一张牌上。</p></div>'
 if(k==='script')extra='<div class="paper '+(d.rub?'rubbing':'')+'"><h2>生命蓝图</h2><small>健康　·　智慧　·　情感</small>'+['终身忠于王座','只爱我指定的人','只信我写下的话'].map((txt,i)=>b('wipe'+i,d.blank.includes(i)?'　　　　　':txt,'ink')).join('')+'</div>'
 if(k==='prize')extra='<img class="hand"><p class="reward">'+detail[c]+'</p>'
 if(trial&&s.mem.indexOf(c)===-1)extra+=b('memory','✦　故国的记忆','memory')
 if(k==='night'&&['cut','white'].includes(d.mode))nav=''
 ui.innerHTML='<div class="shade"></div>'+extra+'<header><div><small>'+label+'</small><h1>'+task+'</h1></div></header><nav>'+nav+'</nav><div class="foot">'+bottom()+'</div>'+
 (trial?'<div class="tools">'+circle('hub','回中庭','back')+circle('hint','提示','hint')+circle('undo','撤回 · Z','undo')+circle('reset','重置本节 · R','reset')+'</div>':'')+
 (view.walk?'<div class="joystick"><i></i></div><i class="reticle"></i><span class="lookTip">左键互动　·　右键或 Q 恢复指针</span>':'')+'<div id="caption"></div><div id="progress"></div>'
 if(k==='prize')$('.hand').src=art.hand
 if(k in board){
  $('#cells').innerHTML=d.p.map((_,i)=>k==='beam'&&'XP'.includes(tiles[i])?'':b('cell'+i,k==='clock'?['外环','中环','内环'][i]:String(i+1),'cell')).join('')
 }
 for(const p of view.pins){
  const el=document.createElement('button');el.className='pin '+p.cls;el.dataset.pin=p.id
  el.innerHTML='<span>'+p.label+'</span>';el.setAttribute('aria-label',p.label)
  if(p.cls==='label')el.disabled=true
  tags.append(el);p.el=el
 }
 updatePins()
}
function updatePins(){
 let {k,d}=s
 if(!$('#caption'))return
 for(const p of view.pins){
  let {el,id,x,y,rad,visible}=p
  if(!el)continue
  let i=+id.slice(-1)
  const guided=k==='kingdom'&&!p.local&&!id.startsWith('invite-')
  el.hidden=!!(s.journey&&guided)||!visible||(p.local&&p.local!==view.focus)||guided&&(!!d.trip||i!==d.step||d.step===3||!!view.focus&&(d.step>0||view.focus.id==="girl"||view.focus.id==="vendor")||!['market','bridge'].includes(district(view.player.x,view.player.z)))||d.lost?.includes(i)||d.sent?.includes(i)||k==='weave'&&id.startsWith('item')&&d.bound.includes(i)
  if(el.hidden)continue
  if(s.journey&&p.local&&Journey.guests[p.local.id]){
   const label=s.journey.cleared.includes(p.local.id)?p.label:'邀战 · '+Journey.guests[p.local.id].name
   if(el.firstChild.textContent!==label){el.firstChild.textContent=label;el.setAttribute('aria-label',label)}
  }
  if(k==='sanctuary'&&el.firstChild.textContent!==p.label){el.firstChild.textContent=p.label;el.setAttribute('aria-label',p.label)}
  if(id==='soil')el.firstChild.textContent=d.more?(d.n===2?'朝阳':'泥土'):['','疆界','中心','新土','落叶','线轴'][d.n]
  if(id==='arc')el.firstChild.textContent=d.n===2?'日轨':'落叶'
  el.style.cssText='left:'+x+'px;top:'+y+'px;--r:'+rad+'px'
  el.classList.toggle('lit',d.active?.includes(i)||id===chosen||id===help||id==='dial'&&d.mode==='hold')
  el.classList.toggle('marked',d.lines?.includes(i)||d.order?.includes(i)||k==='shore'&&d.picked.includes(i))
 }
 if(k==='kingdom'&&$('#borough')){
  const area=district(view.player.x,view.player.z)
  const name=destinations[area][0]
  const label=$('#borough')
  if(s.journey){
   if(label.textContent!==name){
    label.textContent=name
    $('#streetTip').textContent=d.siege?'选征讨地图前往裂隙　·　面对魔物按 E 迎战':'靠近居民按 E 互动　·　打开牌手名册可直接前往'
   }
  }else if(label.textContent!==name){
   const main=area==='market'||area==='bridge'
   const tasks={west:'寻找泉庭里的灯匠家',east:'去矿车旁看看',palace:'走近王座，触摸星盘',house:'拜访壁炉边的灯匠',forge:'与铸造师交谈，查看调速器',library:'寻找绘图员的海图'}
   const [heading,task]=mission(k,d)
   const q=d.errands||{}
   const finished={house:q.delivered,library:q.map,forge:q.drive,east:q.cog,palace:q.seal}
   $('header h1').textContent=main?task:finished[area]?name:tasks[area]
   $('header small').textContent=main?heading:'坎瑞亚　·　自由探索'
   const go=document.querySelector('.foot [data-act="visit"]')
   go.textContent=main?prompt(d):'返回集市'

   label.textContent=name
   $('#streetTip').textContent={market:'西侧居民区　·　东侧工坊　·　过桥进王宫',bridge:'向北上台阶进入王宫',west:'北面灯匠家　·　西侧书屋',east:'北面熔铸厅　·　广场上的矿车可以查看',house:'灯匠正在壁炉前等你',library:'书桌上有一卷未画完的海图',forge:'前方的蓝色晶石是调速器',palace:'穿过长廊，走近王座星盘'}[area]
  }
  const talk=$('#greet'),target=view.focus
  talk.hidden=!target&&!view.threat
  if(view.threat){talk.textContent='迎战 · E'}
  else if(target){
   const caption=s.journey&&Journey.guests[target.id]&&!s.journey.cleared.includes(target.id)?'邀战 · E':target.kind==='talk'?'交谈 · E':'查看 · E'
   if(talk.textContent!==caption)talk.textContent=caption
  }
 }
 if(k==='haven'){
  const greet=$('#speak');greet.hidden=!view.friend
  greet.dataset.act='speak-'+view.friend
 }
 if(k==='sanctuary')updateField(d)
 const linesByScene={midnight:'伊斯塔露　「'+ask[0]+'」',border:'阿斯莫代　「'+ask[1]+'」',script:'莱茵多特　「'+ask[2]+'」',farewell:'老骑士　「'+ask[3]+'」',freeze:'「苹果，刚摘的苹果！」　孩子又跑过了喷泉。',wall:'「殿下，风怎么停了？」',oath:'「我们永远忠于您，永远。」',old:'「苹果，刚摘的苹果！」',spring:d.flower?'荧　「我也不知道。你想去看看吗？」':'「这里叫什么？山的那边又是什么地方？」',vine:d.crossed?'水从根回到叶，第一朵花落了下来。':''}
 let cap=!d.silence?linesByScene[k]||'':''
 if(royal(k)&&prefs.sub&&(!s.journey||k==='fall'))cap=sceneLine(k,d)
 if(k==='kingdom'&&d.siege&&d.age<12)cap=d.age<4?'钟声响了。坎瑞亚以黑日炉心触犯天理，天灾降临。':d.age<8?'里德　「深渊撕开了四道裂隙！桥上还有人！」':'打开征讨地图，自选路线。守住四处出口，掩护居民撤离。'
 if(k==='haven'&&d.age<6)cap='在风车下，循着名字拜访故人。靠近后按 E 交谈。'
 if(k==='farewell'&&d.wait)cap='荧　「'+clips.B19.text+'」'
 if(k==='shore'&&d.note!=null)cap=echoes[d.note]
 if(k==='sort'&&d.order.length)cap=echoes[d.order.at(-1)]
 if(k==='city')cap=[['桥还完好。','桥塌了。楼梯也断了。','钟楼门开了，桥却早已不在。'],['钟楼门紧闭。','楼梯在钟声中崩断。','通往塔顶的路出现了。'],['门紧闭着。','钟楼在坠落。','门后是一座三层星盘。']][d.pos][d.era]
 if(k==='prize')cap=['「哥哥，等我回来，我们一起回家。」','风穿过门缝，吹起了地图的一角。','白纸上长出了第一朵花。','荧　「对不起……让你们等了这么久。」'][s.c]
 if(k==='night'&&d.mode==='hold'&&d.age<2)cap=info[d.last]||''
 if(k==='script'&&d.wait)cap='空白处，种子正在发芽。'
 if(k==='weave'&&d.n===6&&d.hold>0)cap=d.hold>=1?(s.journey?'松开金线，唤醒新世界。':'此刻松手，金线将随风散去。'):'握紧金线……'
 if($('#caption').textContent!==cap)$('#caption').textContent=cap
 let prog=$('#progress');prog.hidden=!d.hold;prog.style.setProperty('--s',d.hold*360+'deg')
 const delay=$('.delay');if(delay)delay.style.visibility=d.age>=10?'visible':'hidden'
 document.body.classList.toggle('observe',keys.has('f')||still>90)
}
function hint(){
 let {k,d}=s;d.hints=Math.min(3,d.hints+1);save()
 if(d.wait)return
 let target=suggest(k,d);help=d.hints===3?target:''
 const el=document.querySelector('[data-act="'+help.replace(/(\d)r$/,'$1')+'"]')
 el?.classList.add('hinted')
 if(help&&k in board)hover=Number(help.replace(/\D/g,''))
 dialog(orn('星光指引　·　'+numeral[d.hints-1])+'<h2>'+steps[k][0]+'</h2><p>'+(d.hints===3?'下一步　'+(el?.textContent||view.pins.find(p=>p.id===target)?.label||steps[k][2])+(target.endsWith('r')&&k==='clock'?'　逆转':''):steps[k][d.hints])+'</p>'+row(...(d.hints===3?[b('auto','替我拨这一下'),b('skip','跳过本段机关')]:[b('hint','再给一点提示')]),light('close','自己试试')))
}
function story(i){
 if(i===5){s.c=s.done;go('sanctuary',beginTrial(s.done));return}
 stopVoice()
 let j=i?i-1:4
 portrait(j,'序章　·　诸神的审判',i?oracle[j]:'我叫荧。那一夜之后，坎瑞亚的遗民再也无法死去。\n我带来了世界的经纬图和命运的织机。诸神，请借我一次开辟天地的力量。我要给我的子民一个可以回去的故乡。',light('read'+(i+1),i===4?'踏入四执之庭':'聆听神谕')+(i?'':b('repeatPlea','重听')))
 if(!i)say(['B02','B03'],prefs,true)
}
function playMove(a,auto=false){
 const {k,d}=s
 if(d.wait||d.silence)return
 if(k==='script'&&d.blank.includes(+a.slice(-1)))return
 if(k==='script'&&!d.rub&&!auto){msg('先拿起擦笔。');return}
 if(k==='vine'&&a==='walk'){d.autoWalk=true;return}
 if(k==='vine'&&d.grown&&a==='turn')return
 if(k==='city'&&a==='cross'&&!auto&&(d.pos===0&&d.era===0||d.pos===1&&d.era===2)){
  d.to=d.pos===0?-3.1:-8.36;return
 }
 if(d.to)return
 let before=structuredClone(d)
 const result=puzzle(k,d,a)
 if(result==='wrong'){ding(160);msg(k==='city'?'留意桥和钟楼门的变化。':'倒影散开了。再看看他们交接的东西。',1.1);return}
 history.push(before);if(history.length>80)history.shift()
 help='';still=0;ding(k==='send'?460+d.sent.length*72:523,.42)
 if(k==='shore'&&a.startsWith('soul'))d.note=+a.slice(-1)
 if(k==='city'&&a==='cross'&&d.pos<3)view.home()
 if(result){
  d.wait=questions.includes(k)?2.3:k==='send'||k==='vine'?2.5:1.02
  if(k==='farewell'){
   d.liftTime=d.wait=Math.max(d.wait,clips.B19.duration+.4)
   say('B19',prefs)
  }
  if(k==='midnight')msg('钟声终于过去了。',2.2)
  if(k==='script')msg('白纸上，有什么东西在发芽。',2)
  if(k==='border')msg('风穿过门缝，吹向了城外。',2)
  if(k==='clock'){d.wait=clips.B08.duration+.45;msg('「'+clips.B08.text+'」',d.wait);say('B08',prefs)}
 }
 save();render()
}
function stationAction(a,duration=0){
 const d=s.d,n=d.stage
 if(!valid(d))return
 const target=goal(d),i=Math.floor(n/3)
 if(a==='guide'){close();view.follow();return}
 if(a==='focus'){
  if(searching(d)&&!view.near()&&!view.travelling){stationAction('hint');return}
  if(view.travelling)view.stop()
  else if(!view.follow())msg('这里没有通路，按 M 查看地形。')
  return
 }
 if(a==='survey'){view.stop();view.overview=!view.overview;return}
 if(a==='pouch'){
  dialog(orn('世界的经纬图')+'<h2>行囊与线索</h2>'+records.map(([title,where,place,item,clue],j)=>'<div class="noteCard"><h3>'+districts[j]+'　·　'+(d.field.keys[j]?item:'未取得器物')+'</h3><p>'+(d.field.notes[j]?title+'　'+clue+'<br>'+item+'在'+place+'。':'线索在'+where+'。')+'</p></div>').join('')+'<p>已获信物　'+(d.bag.join(' · ')||'暂无')+'</p>'+row(b('god','聆听神谕'),s.journey?b('travel','回到王城旧梦'):'',light('close','继续探索')));return
 }
 const obj=fieldObjects.find(p=>p.id===a)
 if(obj&&obj.kind!=='fault'){
  if(!view.near(obj))return
  const j=obj.i,[name,,place,item,clue]=records[j]
  if(obj.kind==='note'){
   d.field.notes[j]=true
   dialog(orn(districts[j])+'<h2>'+name+'</h2><p>'+clue+'</p><p>「'+item+'」就藏在'+place+'。</p>'+light('close','记入行囊'))
  }else if(obj.kind==='key'){
   if(d.field.keys[j])return
   if(s.journey){
    if(j!==s.done||target!==obj)msg('请先调查当前遗境的线索。')
    else invite('guard'+j)
    return
   }
   d.field.keys[j]=true
   msg('拾取「'+item+'」　·　已放入行囊')
  }else{
   if(!s.mem.includes(j))s.mem.push(j)
   dialog(orn('故国的记忆')+'<h2>'+memories[j][0]+'</h2><p>'+memories[j][1]+'</p>'+light('close','收录至手记'))
  }
  ding(587,1.18);save();render();return
 }
 if(a.startsWith('cast-')){
  if(!view.near()||target.kind!=='fault')return
  const result=invoke(d,i,Number(a.slice(5)))
  if(!result)return
  ding(result.error?104:284,1.34)
  msg(result.error||result.message,3.2)
  if(opened(d,i)){d.hints=0;ding(524,1.76)}
  save();render();return
 }
 if(target.kind&&a==='hint'){
  dialog(orn(districts[i])+'<h2>'+target.label+'</h2><p>'+(s.journey?Story.quest(s):directions(d))+'</p><p>'+(target.kind==='fault'?records[i][4]:'按 M 俯瞰，青色圆圈标出搜索范围。走近发光的物件，点击名称或按 E 调查。')+'</p>'+row(b('guide','带我过去'),light('close','自己寻找')));return
 }
 if(a==='god'){
  portrait(i,titles[i],oracle[i],light('close','继续探索'));return
 }
 if(a==='hint'){
  d.hints=Math.min(3,d.hints+1);save()
  dialog(orn('星光指引　·　'+numeral[d.hints-1])+'<h2>'+stations[n][0]+'</h2><p>'+stations[n][1+d.hints]+'</p>'+row(d.hints<3?b('hint','再给一点提示'):'',light('close','继续探索')));return
 }
 if(a==='undo'||a==='reset'){
  if(d.throne||target.kind||!view.near())return
  if(a==='undo'&&!history.length){msg('本节还没有可撤回的动作。');return}
  stopVoice();toast.classList.remove('on')
  if(a==='reset'){history=[];view.home()}
  d.p=a==='reset'?first(n):history.pop()
  d.won=false;d.hold=0
  save();render();return
 }
 if(target.kind||!view.near())return
 const prefix='m'+n+'-'
 if(!a.startsWith(prefix))return
 const id=a.slice(prefix.length)
 if(n===4&&['left','right'].includes(id)){view.sidestep(id==='left'?-1:1);return}
 if(id==='take'){
  if(s.journey){
   if(d.throne){invite('god'+s.done);return}
   const prize=Journey.takePuzzle(s)
   if(!prize)return
   history=[];keys.clear();toast.classList.remove('on')
   ding(523,1.8);save();render()
   dialog(Story.loot(s.journey,prize,prize.last?'invite-god'+s.done:'close',prize.last?'挑战'+gods[s.done]:'继续探索'))
   return
  }
  if(!collect(d))return
  history=[];keys.clear();toast.classList.remove('on')
  const god=Math.floor(n/3)
  s.done=Math.floor(d.stage/3);s.c=s.done
  if(!s.visits.includes(god))s.visits.push(god)
  if(n%3===2&&!s.log.includes(god))s.log.push(god)
  if(d.stage===12){
   s.k='weave';s.d={...init('weave'),past:d.past};view.startLoom();view.home()
  }
  ding(523,1.8);save();render();mix(prefs,s,false)
  if(n%3===2)portrait(god,'获得认可　·　'+gifts[n],['你让午夜过去了。听，孩子的脚步终于越过了喷泉。','你为远行的人留下了出口。愿风也能把他们送回家。','你让它活了下来，也把选择的权利留给了它。','辛苦了，荧。如今你可以记住他们，也可以让他们离去。'][god]+'\n'+detail[god],light('close',n===11?'展开世界的经纬图':'继续探索'))
  else msg('已取得「'+gifts[n]+'」',1.55)
  return
 }
 const before=structuredClone(d.p)
 const result=operate(d,id,view.align(),duration)
 if(!result)return
 if(result.error){ding(121,.32);msg(result.error);return}
 history.push(before);if(history.length>80)history.shift()
 toast.classList.remove('on')
 ding(result.win?698:n===2?[261,392,523][Number(id)]:324+(Number(id)||0)*62,result.win?2:.87)
 if(result.message)msg(result.message,n===9?5:3)
 if(n===8&&d.p.cut.length===2&&d.p.cut.some(j=>j%2))speech('A06')
 if(result.win&&(n===2||n===11))speech(n===2?'B08':'B19')
 save();render()
}
function updateField(d){
 const g=goal(d),p=view.player,near=view.near(),c=Math.floor(d.stage/3)
 const replace=(sel,text)=>{const el=$(sel);if(el.textContent!==text)el.textContent=text}
 ui.classList.toggle('surveying',!!view.overview)
 replace('[data-act=survey]',view.overview?'返回地面':'俯瞰 · M')
 replace('[data-act=focus]',view.travelling?'停止行走':near?'回正':searching(d)?'搜寻提示':'引路')
 replace('.ringBrief p',near&&!g.kind&&!(s.journey&&d.won)?stations[d.stage][1]:s.journey?Story.quest(s):directions(d))
 const obj=view.focus
 $('#fieldUse').hidden=!obj||near&&!g.kind
 if(obj)replace('#fieldUse',(obj.kind==='key'?(s.journey?'挑战':'拾取'):'调查')+' · E')
 if(look.active()&&!canLook())look.release()
 $('#stationControls').hidden=!near
 $('.ringStatus').hidden=!near
 $('#bearing').hidden=near
 if(!near){
  const delta=p.yaw-Math.atan2(p.x-g.x,p.z-g.z)
  $('#bearing i').hidden=searching(d)
  $('#bearing i').style.transform='rotate('+delta+'rad)'
  const bearing=g.label+'　'+Math.ceil(distance(g,p))+' m'
  const guidance=distance(g,p)<8?'附近有微光　·　靠近调查':'寻找「'+g.label+'」　·　Q 环视'
  replace('#bearing span',view.requirement||(searching(d)?guidance:bearing))
 }
 if(g.kind==='fault'&&near)replace('.ringStatus',powers[c]+'　·　'+d.field.paths[c]+' / '+spells[c].length)
 if($('#alignment'))replace('#alignment',Math.round(100*Math.max(0,1-view.align()/5))+'%')
}
function stationFoot(d){
 const n=d.stage
 const action=(id,label)=>light('m'+n+'-'+id,label)
 let controls=''
 if(!d.won){
  if(n<2)controls=action('tick',n?'敲钟':'回溯')
  if(n===4)controls=b('m4-left','向左')+action('seal','拓印')+b('m4-right','向右')
  if(n===10)controls=action('sail','摇铃渡河')
 }
 const g=goal(d)
 if(g.kind)controls=g.kind==='fault'?casts[g.i].map((name,j)=>light('cast-'+j,name)).join(''):''
 return '<div id="bearing"><i>↑</i> <span></span></div><div class="ringStatus">'+(g.kind?'':d.throne?'挑战'+gods[s.done]:status(d))+(n===4&&!d.won?'<strong id="alignment"></strong>':'')+'</div><div class="row"><div id="stationControls">'+controls+'</div><button class="light" id="fieldUse" data-act="interact" hidden></button>'+b('focus','引路')+'</div>'
}
function mandatory(){
 return !!s.journey&&(s.journey.starter===null||Journey.branching(s))
}
function resumeJourney(){
 const g=s.journey
 if(g.starter===null)dialog(Story.welcome(selected,g.cycle))
 else if(g.contract)enterBattle()
 else if(Journey.branching(s))dialog(Story.fork())
}
function enterBattle(){
 look.release()
 inBattle=true
 close();stopVoice();keys.clear();cancel();save()
 ui.inert=tags.inert=canvas.inert=true
 const progress=()=>{
  const g=s.journey
  defense.innerHTML=Story.defense(g)
  if(g.fight.saved.length)ding(85,1.1,.15)
 }
 if(s.journey.fight.nail){document.body.classList.add('defending');progress()}
 enterTable(s.journey,{save,progress,prefs,exit(won){
  const k=s.k
  inBattle=false
  document.body.classList.remove('defending');defense.innerHTML=''
  ui.inert=tags.inert=canvas.inert=false
  const reward=won?Journey.resolve(s):null
  if(!won)Journey.retreat(s)
  if(reward?.id==='nail')s.d.hits=[1.85,3.12,4.45,5.41,6.59,7.67].filter(a=>a<=s.d.age).length
  if(s.k!==k||s.d.siege&&s.d.age===0)go(s.k,s.d)
  else{
   if(reward){history=[];keys.clear()}
   save();render();mix(prefs,s,paused)
  }
  if(reward?.id==='nail')return
  if(Journey.branching(s)){dialog(Story.fork());return}
  if(reward&&s.k!=='end'){
   ding(698,1.2)
   const label=s.k==='kingdom'?(s.d.siege&&s.d.age===0?'听见警钟':'返回王城'):s.k==='weave'?'展开经纬图':'继续探索'
   dialog(Story.loot(s.journey,reward,'close',label))
  }else if(!won)msg('已离开牌桌，可再次发起挑战。')
 }})
}
// The physical encounter must still be in reach when the player sits down.
function present(id){
 if(!Journey.encounter(s,id))return false
 if(Journey.guests[id])return view.focus?.id===id
 if(id==='nail'||raids[id])return view.threat===id
 return id==='law'||view.near()
}
function invite(id){
 if(present(id))dialog(Story.invitation(s,id,!!Journey.guests[id]))
 else msg('靠近对手，面对目标再发起挑战。')
}
function journeyAct(a){
 const {journey:g,k,d}=s
 if(a.startsWith('starter-')||a.startsWith('family-')){
  selected=Number(a.split('-')[1])
  dialog(Story.welcome(selected,g.cycle))
 }else if(a==='preview-deck')dialog(Story.book(g,'preview',selected))
 else if(a==='pick-again')resumeJourney()
 else if(a==='begin'){
  if(Journey.chooseStarter(s,selected)){
   g.reduced=prefs.reduced;close();save();render();ding(523,.72)
   msg('打开牌手名册找人，或走到居民身边，按 E 邀战。',5)
  }
 }else if(a==='roster'||a.startsWith('visit'))dialog(Story.roster(g,!!s.ring))
 else if(a==='my-deck'||a==='reserve')dialog(Story.book(g,a,selected))
 else if(a==='patrons'||a.startsWith('patron-')){
  const id=Number(a.slice(7))
  if(divine(id)){g.patron=id;save()}
  dialog(Story.book(g,'patrons'))
 }
 else if(a.startsWith('store-')){
  const active=a[6]==='a'
  if(swap(g,active,+a.slice(7))){save();render();dialog(Story.book(g,active?'active':'reserve',selected))}
  else dlg.querySelector('.satchel p').textContent='无法移出。至少保留十张出战牌，其中两张须为低费随从。'
 }else if(k==='kingdom'&&a.startsWith('find-')){
  const [x,z,yaw,pitch]=Journey.guests[a.slice(5)].pose
  close();cancel();Object.assign(view.player,{x,z,yaw,pitch,y:height(x,z)})
  rememberCity(view.player,d);view.focus=null;toast.classList.remove('on')
  save();render()
 }else if(a==='fronts'&&k==='kingdom'&&d.siege)dialog(Story.fronts(g))
 else if(a.startsWith('track-')&&k==='kingdom'&&d.siege){
  const id=a.slice(6),site=id==='nail'?lastStand:raids[id]
  if(!site||id==='nail'&&repelled(g)<4)return true
  const [x,z,yaw,pitch]=site.pose
  close();cancel();Object.assign(view.player,{x,z,yaw,pitch,y:height(x,z)})
  rememberCity(view.player,d);view.focus=null;toast.classList.remove('on')
  save();render()
 }else if(a==='survivors'&&g.rescue)dialog(Story.survivors(s))
 else if(a==='haven'&&Journey.haven(s))go(s.k,s.d)
 else if(a==='afterword'&&k==='haven')go('end')
 else if(k==='haven'&&a.startsWith('meet-')){
  const id=a.slice(5)
  if(!g.rescue.saved.includes(id))return true
  close();cancel();Object.assign(view.player,reunionPose(id))
  d.pose={...view.player};view.friend=null;save();render()
 }else if(k==='haven'&&a.startsWith('speak-')){
  const id=a.slice(6)
  if(view.friend===id&&visitResident(s,id)){
   save();render();dialog(Story.reunion(s,id))
  }
 }else if(k==='fall'&&a==='depart'){
  if(Journey.depart(s)){
   go(s.k,s.d)
   dialog(orn('五百年后　·　四执遗境')+'<h2>护送出城的 '+g.rescue.saved.length+' 人</h2><p>坎瑞亚已经覆灭。钟匠的工单上，压着来自山口的信。要为离城的人寻找新的故乡，第一步是找回丢失的时间。</p>'+row(b('survivors','读他们的来信'),light('close','寻找钟匠的工单')))
  }
 }else if(a==='travel'){
  if(Journey.travel(s))go(s.k,s.d)
 }else if(k==='kingdom'&&(a==='greet'||a.startsWith('local-'))){
  if(a==='greet'&&view.threat){invite(view.threat);return true}
  const id=view.focus?.id
  if(!id||a!=='greet'&&a!=='local-'+id||!Journey.encounter(s,id))return false
  invite(id)
 }else if(a.startsWith('invite-'))invite(a.slice(7))
 else if(a.startsWith('fight-')){
  const id=a.slice(6)
  if(present(id)&&Journey.challenge(s,id)){
   if(k!==s.k)go(s.k,s.d)
   enterBattle()
  }
 }else if(a.startsWith('route-')){
  if(Journey.chooseRoute(s,a.slice(6))){
   close();save();render();ding(534,1.18)
   msg(g.route==='create'?'每场对局可借用一次时之力。':'随时可挑战天理。每攻克一座遗境，天理减少 1 点开局护盾。',5)
  }
 }else if(a==='cycle'||a==='revisit'||a==='confirm'){
  s=a==='cycle'?Journey.nextCycle(s):a==='revisit'?Journey.revisit(s):Journey.campaign()
  selected=0;go(s.k,s.d);resumeJourney()
 }else if(a==='restart'){
  dialog('<h2>重新开始命运牌旅？</h2><p>本模式的牌组、收藏、分岔与结局记录都将清除。独立牌局和旧版冒险的存档会保留。</p>'+row(b('close','取消'),light('confirm','重新开始')))
 }else if(a==='close'&&mandatory()||['preview','trialPreview','ringBell'].includes(a))return true
 else return false
 return true
}
function act(a){
 const {k,d,c}=s
 if(!a||inBattle)return
 if(s.journey&&journeyAct(a))return
 if(a==='close'){close();return}
 if(a==='arena'){save();location.search='?arena';return}
 if(['story','duel','classic','solo'].includes(a)){save();location.search=a==='story'?'':a==='classic'?'?classic':'?duel';return}
 if(a==='settings'){settings();return}
 if(a.startsWith('set-')){let opt=a.slice(4);prefs[opt]=!prefs[opt];save();resize();settings();return}
 if(a==='full'){toggleScreen(msg);return}
 if(a==='restart'){dialog('<h2>重新开始？</h2><p>会清除本版的故事与巡礼记录。</p>'+row(b('close','取消'),light('confirm','重新开始')));return}
 if(a==='confirm'){s=fresh();go(s.k,s.d);return}
 if(a==='trialPreview'&&!returnStory){returnStory=s;s=fresh();go('sanctuary',beginTrial());return}
 if(a==='preview'&&!returnStory){
  returnStory=s;s=fresh();go(s.k,s.d);return
 }
 if(a==='backStory'){returnToStory();return}
 if(k==='kingdom'&&d.step<3&&!d.trip){
  if(a==='atlas'){dialog(atlas(view.player,d));return}
  if(a.startsWith('warp-')){
   const id=a.slice(5)
   if(!destinations[id])return
   close();cancel();warp(view.player,id);rememberCity(view.player,d);view.focus=null
   save();render();ding(530,.35);return
  }
  if(a==='greet'||a.startsWith('local-')||a.startsWith('chat-')){
   const id=a==='greet'?view.focus?.id:a.slice(a.startsWith('chat-')?5:6)
   if(!id||id!==view.focus?.id)return
   dialog(cityDialog(id,d))
   const picture=$('.citizenPortrait')
   if(picture)picture.style.backgroundImage='url("'+art.citizens+'")'
   if(id==='girl')say('A07',prefs,true)
   return
  }
  if(a.startsWith('accept-')){
   let id=a.slice(7)
   if(!cast[id]||id!==view.focus?.id||!dlg.open)return
   const answer=conversation(id,d).action
   if(!answer)return
   if(answer[0]==='atlas'){dialog(atlas(view.player,d));return}
   d.errands??={}
   d.errands[answer[0]]=true
   close();$('#borough').textContent='';save();ding(439,.7);msg(answer[2],4.7);return
  }
  if(a==='visit'&&!['market','bridge'].includes(district(view.player.x,view.player.z))){act('warp-market');return}
  if((a==='visit'||a==='visit2')&&d.step===2){
   dialog(orn('王桥 · 晚钟')+'<h2>结束王城探索？</h2><p>晚钟响过，守军将封闭街道。可以先留下，拜访居民、工坊和王宫。</p>'+row(b('close','继续探索'),light('ringBell','敲响晚钟')));return
  }
 }
 if(k==='kingdom'&&(a==='visit'||a==='visit'+d.step||a==='ringBell'&&d.step===2)){
  if(d.trip||d.step===3)return
  close()
  const p=view.player
  if(district(p.x,p.z)!=='market'||Math.abs(p.x)>2.72){
   warp(p,'market');p.z=d.step===0?14.25:d.step===1?9.53:4.92
  }
  stroll(p,d);cancel();save();render();return
 }
 if(k==='fall'&&a==='depart'&&!d.departed&&d.age>=12){
  if(returnStory){returnToStory();return}
  cancel();d.departed=true;d.age=0;save();render();mix(prefs,s,false);return
 }
 if(a==='book'){journal();return}
 if(a==='gallery'||a.startsWith('pic')){gallery(a==='gallery'?4:+a.slice(-1));return}
 if(k==='sanctuary'){stationAction(a==='interact'?(view.focus?.id||''):a);return}
 if(a==='memory'){
  if(!s.mem.includes(c))s.mem.push(c)
  save();render();dialog(orn('故国的记忆')+'<h2>'+memories[c][0]+'</h2><p>'+memories[c][1]+'</p>'+light('close','收录至手记'));return
 }
 if(a==='repeatIntro'){say('B01',prefs);return}
 if(a==='repeatPlea'){say(['B02','B03'],prefs,true);return}
 if(a==='read'||/^read\d/.test(a)){story(+a.slice(4));return}
 if(a==='hub'){hub();return}
 if(a.startsWith('altar')&&k==='hub'){enter(+a.slice(-1));return}
 if(a==='take'){prize();return}
 if(a==='credits'){dialog('<h2>四执之庭</h2><p>未织之世　·　同人创作\n剧情与关卡原案　委托人提供的第二版方案\n三维场景与程序　Codex / Three.js\n立绘与远景　ImageGen · 据所提供参考图绘制\n音乐　Sound　　图像编码　FFmpeg\n莱茵多特的神职与天钉落城为本作设定。</p>'+b('close','返回'));return}
 if(a==='end'){delete s.resume;s.replay=false;finish(s.ending);return}
 if(a==='last'){last();return}
 if(a==='pilgrim'){dialog(orn('四坛巡礼')+titles.slice(0,4).map((t,i)=>row(b('altar'+i,t+(s.mem.includes(i)?' · 已收录':'')))).join(''));return}
 if(a==='tour'){s.pilgrim=true;s.c=4;go('hub');return}
 if(a==='replay'){s.replay=true;go('night');return}
 if(a==='oldEnd'){finish(0);return}
 if(a==='give'){
  if(!d.flower){d.flower=true;view.home();view.player.z=7.39;render();save();say('B27',prefs)}
  else go('letter');return
 }
 if(a==='sky'){go('stars');return}
 if(a==='prev'){
  if(d.more||d.bound.length){d.more=false;d.bound=[]}else d.n=Math.max(0,d.n-1)
  view.home();chosen='';save();render();mix(prefs,s,false);return
 }
 if(!steps[k])return
 if(a==='hint'){if(!d.wait)hint();return}
 if(a==='clues'){dialog(orn('水面证言')+echoes.map((e,i)=>'<p>'+(i+1)+'　'+e+'</p>').join('')+b('close','回到湖畔'));return}
 if(a==='reset'||a==='undo'){
  if(a==='undo'&&!history.length){msg('还没有可撤回的动作。');return}
  stopVoice();toast.classList.remove('on')
  const h=d.hints
  s.d=a==='undo'?history.pop():init(k);s.d.hints=h
  if(a==='reset')history=[]
  if(view.walk)view.home()
  save();render();return
 }
 if(a==='skip'&&d.hints===3){close();advance();return}
 if(a==='auto'&&d.hints===3){close();d.silence=0;playMove(suggest(k,d),true);return}
 if(d.silence||d.wait||d.to)return
 if(a==='rub'){d.rub=true;render();save();return}
 if(a==='write'){go('oath');return}
 playMove(a)
}
function drop(from,to,duration,moved){
 const {k,d}=s
 chosen='';still=0
 if(k==='night'){
  if(d.mode==='warn'&&from==='dial'&&to.startsWith('door')&&moved){
   const i=+to.at(-1)
   if(!d.lines.includes(i)){d.lines.push(i);d.power++;ding(398+i*80);save()}
  }else if(d.mode==='pull'&&from.startsWith('door')&&to==='dial'&&duration>=1.14&&!d.lost.includes(+from.at(-1)))lose(+from.at(-1))
  else if(d.mode==='pull')msg('从城门拉回盘心，等圆环合拢再松手。',1.5)
  return
 }
 if(k==='sanctuary'&&from==='m11-release'){stationAction(from,duration);return}
 if(k==='farewell'&&from==='rest'&&duration>=3.9){playMove('release');return}
 if(!moved)return
 if(k==='midnight'&&from==='needle'&&duration<.38){msg('按住指针片刻，再把它拨过去。');return}
 if(k==='midnight'&&from==='needle'){
  if(to==='dusk')go('freeze')
  if(to==='dawn')playMove('dawn')
 }
 if(k==='border'&&from==='frame'){
  if(to==='seal')go('wall')
  if(to==='push')playMove('push')
 }
 if(k==='weave'){
  if(d.n===6&&from==='gold'){
   if(to==='eye'&&!s.journey){s.c=0;go('old')}
   else if(duration>=1.45||to==='eye'){go('bless')}
   else msg('金线仍在手中。停留片刻再松开，或牵到针孔。')
   return
  }
  if(weave(d,from,to)){
   ding(350+d.n*65,.99);if(d.n===6){toast.classList.remove('on');ding(58,1.2)}else if(!d.bound.length&&!d.more)msg(['','经纬随风展开。','大地从海中升起。','世界有了第一个明天。','第一朵因提瓦特开了。','叶落归根，四季有序。'][d.n])
   save();view.home();render();mix(prefs,s,false)
  }else msg('看一看图上的形状和落点。',1.5)
 }
}
const pen=document.createElement('canvas');pen.id='pen';document.body.append(pen)
const ctx=pen.getContext('2d')
const hand=new Image();hand.src=art.hand;hand.id='finger';document.body.append(hand)
function cancel(stop=true){
 if(drag)s.d.hold=0
 drag=null;chosen='';ctx.clearRect(0,0,pen.width,pen.height);hand.hidden=true
 if(stop){keys.clear();swipe=null;pace=1}
}
function start(id,x,y,keyboard=false){
 if(!id||drag||s.d.wait||s.d.silence)return
 drag={id,x,y,u:x,v:y,start:now,wall:performance.now(),keyboard};chosen=id
}
function held(){
 if(!drag)return
 const {id,x,y,u,v,start}=drag,{k,d}=s,age=id==='m11-release'?(performance.now()-drag.wall)/1000:now-start
 if(id==='stick'||id==='look'||id==='board')return
 const max=id==='m11-release'?2:id==='rest'?4:id==='gold'?1.5:k==='night'&&d.mode==='pull'?1.2:k==='night'&&d.mode==='hold'?4:0
 if(max)d.hold=Math.min(id==='dial'?.99:1,age/max)
 if(d.hold>=.99&&id==='dial'&&d.mode==='hold')return
 if(id==='m11-release'||id==='rest'||id==='dial'&&d.mode==='hold')return
 ctx.clearRect(0,0,pen.width,pen.height)
 const stroke=(c,w)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((u+x)/2,(v+y)/2+29,u,v);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
 stroke('#140e17',8);stroke('#ffe29f',2.5)
 hand.hidden=false;hand.style.left=u+'px';hand.style.top=v+'px'
}
function pinAt(x,y){
 let hit=view.pins.filter(p=>p.el&&!p.el.hidden&&p.cls!=='label').map(p=>[p.id,Math.hypot(p.x-x,p.y-y),p.rad]).filter(([,l,r])=>l<r+15).sort((a,b)=>a[1]-b[1])
 return hit[0]?.[0]||document.elementFromPoint(x,y)?.closest('[data-pin]')?.dataset.pin||''
}
function boardAt(x,y){
 if(!(s.k in board))return -1
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},view.cam)
 let o=ray.intersectObjects(view.base.objects,true)[0]?.object
 while(o&&o.userData.id===undefined)o=o.parent
 return o?.userData.id??-1
}
function draggable(id){return id==='m11-release'||['night','midnight','border','weave','farewell'].includes(s.k)&&!!id}
window.addEventListener('pointerdown',e=>{
 if(inBattle)return
 startAudio();mix(prefs,s,paused)
 if(look.active()){
  if(e.button===2)look.release()
  else if(e.button===0){
   const id=pinAt(innerWidth/2,innerHeight/2)
   if(id)keyboardPin(id)
   else if(view.threat)invite(view.threat)
   else if(s.k==='kingdom'&&view.focus)act('greet')
   else if(s.k==='haven'&&view.friend)act('speak-'+view.friend)
   else if(s.k==='sanctuary'&&view.focus)act('interact')
  }
  return
 }
 if(e.pointerType==='touch'&&drag?.id==='stick'&&e.target===canvas){
  swipe={id:e.pointerId,x:e.clientX,y:e.clientY};return
 }
 if(!dlg.open&&s.k==='script'&&s.d.rub&&e.target.closest('.ink')){
  const id=e.target.closest('.ink').dataset.act
  playMove(id);return
 }
 if(dlg.open||!view||drag||e.target.closest('[data-act]'))return
 let x=e.clientX,y=e.clientY,id=e.target.closest('[data-pin]')?.dataset.pin
 if(e.target.closest('.joystick'))id='stick'
 if(!id&&e.target===canvas){id=pinAt(x,y)||((s.k in board&&boardAt(x,y)>=0)?'board':'look')}
 if(!id)return
 start(id,x,y)
 if(!drag)return
 drag.pointer=e.pointerId;drag.button=e.button;drag.cell=boardAt(x,y)
 if(id==='board')drag.cell=boardAt(x,y)
})
window.addEventListener('pointermove',e=>{
 if(inBattle)return
 if(!view||dlg.open||look.active())return
 if(swipe?.id===e.pointerId){
  turnView(e.clientX-swipe.x,e.clientY-swipe.y)
  swipe.x=e.clientX;swipe.y=e.clientY;return
 }
 if(s.k==='script'&&s.d.rub&&e.buttons===1){
  const a=document.elementFromPoint(e.clientX,e.clientY)?.closest('.ink')?.dataset.act
  if(a)playMove(a)
  return
 }
 if(!drag){if(s.k in board)hover=boardAt(e.clientX,e.clientY);return}
 if(e.pointerId!==drag.pointer)return
 let x=e.clientX,y=e.clientY
 if(drag.id==='look')turnView(x-drag.u,y-drag.v)
 drag.u=x;drag.v=y
})
window.addEventListener('pointerup',e=>{
 if(inBattle)return
 if(swipe?.id===e.pointerId){swipe=null;return}
 if(!drag||drag.pointer!==e.pointerId)return
 const {id,cell,x,y,start,button}=drag,duration=id==='m11-release'?(performance.now()-drag.wall)/1000:now-start,dist=Math.hypot(x-e.clientX,y-e.clientY)
 const to=pinAt(e.clientX,e.clientY)
 cancel(id!=='look'&&id!=='stick')
 if(id==='look'&&button===0&&e.pointerType==='mouse'&&dist<5&&canLook()){look.toggle();return}
 if(id==='stick'){
  const knob=$('.joystick i');if(knob)knob.style.transform=''
  if(swipe){start('look',swipe.x,swipe.y);if(drag)drag.pointer=swipe.id;swipe=null}
  return
 }
 if(id==='look'&&view.overview&&dist<13){if(!view.mapWalk(x,y))msg('此处暂时无法抵达。');return}
 if(id==='look'||id==='stick')return
 if(id==='board'){
  if(cell>=0)act('cell'+cell+(button===2?'r':''))
 }else if(draggable(id))drop(id,to,duration,dist>12||id==='gold'&&duration>=1.45)
 else if(dist<30&&e.target===canvas)act(id)
})
window.addEventListener('pointercancel',e=>{if(swipe?.id===e.pointerId)swipe=null;else cancel()})
window.addEventListener('blur',()=>{if(!inBattle)cancel()})
window.addEventListener('contextmenu',e=>e.preventDefault())
canvas.ondblclick=()=>{if(!look.active())view.home()}
function keyboardPin(id){
 const p=view.pins.find(x=>x.id===id)
 if(!p||p.el.hidden)return
 if(!draggable(id)){act(id);return}
 if(!drag){
  start(id,p.x,p.y,true)
  if(id==='gold')msg('选中针孔并回车织入，或按住空格后松开。')
 }else{
  let a=drag.id,dur=now-drag.start;cancel();drop(a,id,dur,id!==a||id==='gold')
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-act]')?.dataset.act
 if(a)act(a)
 const p=e.target.closest('[data-pin]')?.dataset.pin
 if(p&&(!draggable(p)||e.detail===0))keyboardPin(p)
})
dlg.oncancel=e=>{e.preventDefault();if(!mandatory())close()}
dlg.oninput=e=>{
 const k=e.target.dataset.opt
 if(k){prefs[k]=+e.target.value;resize();save();mix(prefs,s,false)}
}
window.addEventListener('keydown',e=>{
 if(inBattle)return
 startAudio()
 if(!view||$('#load'))return
 if(screenKey(e)){e.preventDefault();toggleScreen(msg);return}
 mix(prefs,s,paused)
 if(dlg.open)return
 const k=e.key.toLowerCase()
 if(k===' '&&e.target.dataset.pin){e.preventDefault();if(!e.repeat&&!drag)keyboardPin(e.target.dataset.pin);return}
 if(e.repeat)return
 if(k==='q'&&view.walk){look.toggle();return}
 if(k==='escape'&&look.active()){look.release();return}
 if(k==='escape'){if(drag)cancel();else settings();return}
 if(k==='g'&&s.k!=='night')gallery()
 if(k==='j'&&s.k!=='night')journal()
 if(k==='h')view.home()
 if(k==='z')act('undo')
 if(k==='r')act('reset')
 if(k==='m'&&s.k==='sanctuary')act('survey')
 if(k==='m'&&s.k==='kingdom')act('atlas')
 if(k==='e'&&s.k==='haven'&&view.friend)act('speak-'+view.friend)
 if(k==='e'&&s.k==='kingdom'){
  if(view.threat)invite(view.threat)
  else if(view.focus)act('greet')
  else if(district(view.player.x,view.player.z)==='market')act('visit')
  else msg('靠近居民或发光的物件，面对目标按 E 互动。')
 }
 if(k==='e'&&s.k==='fall')act('depart')
 if(k==='e'&&s.k==='sanctuary'){
  if(view.overview){act('survey');return}
  if(view.focus&&!$('#fieldUse').hidden){act('interact');return}
  const p=view.pins.filter(o=>o.visible&&o.cls!=='label').sort((a,b)=>Math.abs(a.x-innerWidth/2)-Math.abs(b.x-innerWidth/2))[0]
  if(p?.id==='m11-release')msg('按住空格两秒再松开。')
  else if(p)keyboardPin(p.id)
  else if(searching(s.d))act('hint')
  else view.home()
 }
 if(k==='e'&&s.k==='hub')enter(s.done)
 if(k==='shift'||k==='f'||'wasd'.includes(k)||k.startsWith('arrow'))keys.add(k)
 if(s.k==='cube'&&'xy'.includes(k))act(k.toUpperCase())
 if(s.k in board&&/^[1-9]$/.test(k)&&+k<=s.d.p.length)act('cell'+(+k-1)+(e.shiftKey?'r':''))
 if(s.k==='night'&&['warn','pull'].includes(s.d.mode)&&/^[1-4]$/.test(k)){
  if(s.d.mode==='warn'&&drag?.id==='dial')keyboardPin('door'+(+k-1))
  else if(s.d.mode==='pull'&&!drag)keyboardPin('door'+(+k-1))
 }
 if(k===' '&&e.target===canvas&&!drag){e.preventDefault();if(s.k==='sanctuary')keyboardPin('m11-release');if(s.k==='night')keyboardPin('dial');if(s.k==='farewell')keyboardPin('rest');if(s.k==='weave'&&s.d.n===6)keyboardPin('gold')}
})
window.addEventListener('keyup',e=>{
 if(inBattle)return
 keys.delete(e.key.toLowerCase())
 if(e.key===' '&&drag?.keyboard){
  const {id,start}=drag,duration=id==='m11-release'?(performance.now()-drag.wall)/1000:now-start
  if(['rest','gold','m11-release'].includes(id)||s.d.mode==='pull'){cancel();drop(id,'dial',duration,true)}
  else if(s.d.mode==='hold')cancel()
 }
})
document.addEventListener('visibilitychange',()=>{
 paused=document.hidden;if(inBattle)return
 if(paused)look.release()
 cancel();mix(prefs,s,paused);lastTime=performance.now();save()
})
window.addEventListener('pagehide',save)
function resize(){
 document.documentElement.style.setProperty('--unit','clamp('+14*prefs.scale/100+'px,'+1.14*prefs.scale/100+'vw,'+20*prefs.scale/100+'px)')
 document.body.classList.toggle('reduce',prefs.reduced)
 renderer.setPixelRatio(Math.min(prefs.hd?1.65:1,devicePixelRatio));renderer.setSize(innerWidth,innerHeight,false)
 pen.width=innerWidth;pen.height=innerHeight;view.resize()
}
function update(dt){
 const {k,d}=s
 d.age+=dt;now+=dt;still+=dt;s.sec+=dt;t+=dt*(prefs.reduced?.33:1)
 if(now>tipEnd)toast.classList.remove('on')
 if(now>saveAt){save();saveAt=now+1}
 if(d.silence){d.silence=Math.max(0,d.silence-dt);if(!d.silence)mix(prefs,s,false)}
 if(d.wait){d.wait-=dt;if(d.wait<=0)advance();return}
 held()
 if(k==='night'){watch(dt);return}
 if(royal(k)){
  if(k==='kingdom'&&d.siege&&!d.rang&&d.age>.5){
   d.rang=true;ding(91,3,.21)
  }
  if(k==='kingdom'&&d.trip){
   if(arrive(view.player,d,dt)){
    rememberCity(view.player,d)
    if(d.step===1)say('A07',prefs)
    if(d.step===2)ding(120,2.34,.23)
    if(d.step===3)ding(328,3.3,.172)
    save();render()
   }
   return
  }
  if(k==='kingdom'&&d.step===3){
   if(d.age>=2.18&&!d.alarm){d.alarm=true;mix(prefs,s,false);save()}
   if(d.alarm&&d.age>(d.nextBell||0)){ding(158,1.56,.21);d.nextBell=d.age+1.12}
   if(d.age>=8.64)go(returnStory?'fall':'night')
   return
  }
  if(k==='fall'){
   if(d.departed){
    if(d.age>=5.2){
     if(s.replay){s.replay=false;finish(s.ending)}
     else{s.c=4;go('judge')}
    }
    return
   }
   if(d.age<12){
    const hits=[1.85,3.12,4.45,5.41,6.59,7.67]
    const n=d.hits||0
    if(d.age>=hits[n]){ding(44+n*3,1.85,.29);d.hits=n+1}
    return
   }
   if(!d.rest){if(!prefs.reduced)view.player.pitch=-.189;d.rest=true;save();render()}
  }
 }
 if(k==='stars')view.cam.position.y+=dt*.42
 if(k==='bless'){
  let j=Math.floor((d.age-2.1)/2.15)
  if(j>=4){
   s.c=2
   const rescued=s.journey?.rescue
   go(rescued&&!rescued.saved.includes('girl')?'letter':'spring')
   return
  }
  if(j>=0&&j!==d.blessed){
   d.blessed=j;let img=new Image();img.src=art[ids[j]];img.className='bow'
   ui.querySelector('.bow')?.remove();ui.append(img);msg(gods[j]+'　·　'+['愿你有明天。','愿远方有路。','愿每一颗种子自由生长。','愿每个人都有安宁的归处。'][j],2)
  }
 }
 if(k==='stars'&&d.age>5.1){finish(s.journey?0:1);return}
 if(k==='loop'&&d.age>=30){
  d.era=1
  if(!d.bell){ding(162,3);d.bell=true;msg('钟响了。')}
  if(d.age>32){advance();return}
 }
 if(k==='prize'&&d.age<1.55){const el=$('[data-act="take"]');if(el)el.disabled=true}
 else if(k==='prize'){const el=$('[data-act="take"]');if(el)el.disabled=false}
 if(k==='old'&&Math.floor(d.age/6)> (d.call||0)){d.call=Math.floor(d.age/6);say('A07',prefs)}
 if(k==='prize'&&s.c===3&&d.age>1.44&&!d.said){d.said=true;msg('若娜瓦　「你终于愿意让他们离去了。记住，永恒也可以是一种诅咒。」',6)}
 if(view.walk){
  const n=a=>keys.has(a)?1:0
  view.tilt((n('arrowright')-n('arrowleft'))*dt*380,0)
  let dx=n('d')-n('a'),dz=n('s')-n('w')+n('arrowdown')-n('arrowup')
  const stick=drag?.id==='stick'
  if(stick){
   const knob=$('.joystick i')
   dx=(drag.u-drag.x)/36;dz=(drag.v-drag.y)/36
   const radius=23/Math.max(1,Math.hypot(dx,dz))
   if(knob)knob.style.transform='translate('+dx*radius+'px,'+dz*radius+'px)'
  }
  if(d.autoWalk){view.player.yaw=0;view.player.pitch=.07;dz=-.66;dx=0}
  const magnitude=Math.hypot(dx,dz)
  const sprint=magnitude>0&&!d.autoWalk&&(keys.has('shift')||stick&&magnitude>1.13)
  pace+=((sprint?1.78:1)-pace)*(1-Math.exp(-dt*14))
  view.running=sprint;view.bob=prefs.bob
  ui.classList.toggle('running',sprint)
  const speed=Math.min(.1,dt)*pace*(k==='sanctuary'?6.1:3.72)/Math.max(1,magnitude)
  if(d.to){
   let p=view.player
   p.yaw=0;p.pitch=.06;p.x*=.87;p.z=Math.max(d.to,p.z-dt*2.67)
   p.y=1.74+Math.max(0,(-p.z-5.7)*.44)
   if(p.z<=d.to){delete d.to;playMove('cross',true)}
  }else{
   const steps=Math.max(1,Math.ceil(magnitude*speed/.18))
   for(let i=0;i<steps;i++)view.move(dx*speed/steps,dz*speed/steps,d)
  }
  if(k==='kingdom')rememberCity(view.player,d)
  if(k==='vine'&&d.grown){
   d.growth=Math.min(1,d.growth+dt*.6)
   if(view.player.z<=-2.38&&!d.crossed){d.crossed=true;d.wait=3;save()}
  }
 }
}
const pollPad=gamepad()
function frame(time){
 const dt=Math.min(.25,(time-lastTime)*.001||.016);lastTime=time
 if(inBattle){
  const battle=s.journey.fight
  if(!paused&&battle?.nail){
   // Reuse the old physical collapse. The player advances time by completing turns.
   const target=Math.min(9.6,1.1+battle.saved.length*.78)
   t+=dt;s.d.age=Math.min(target,s.d.age+(prefs.reduced?1:dt*1.15))
   draw(dt)
  }
  requestAnimationFrame(frame);return
 }
 if(!paused)pollPad(dt)
 if(!paused&&!dlg.open)update(dt)
 draw(dt)
 requestAnimationFrame(frame)
}
function draw(dt){
 view.reduced=prefs.reduced
 view.tick(t,s.d,prefs.reduced?1:dt,hover)
 if(view.walk){
  const state=s.k==='sanctuary'?s.d.stage*10+s.d.field.paths[Math.floor(s.d.stage/3)]+(s.d.won?4:0):s.k==='fall'?Math.min(12,Math.floor(s.d.age)):(s.d.era||0)+(s.d.grown?4:0)+(s.d.growth>=1?8:0)
  if(view.shadowState!==state){renderer.shadowMap.needsUpdate=true;view.shadowState=state}
 }
 renderer.render(view.scene,view.cam)
 updatePins()
}
// Let the browser paint each milestone before the next synchronous WebGL task.
const paint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
async function boot(){
 if(s.journey)$('.loadTitle span').textContent='命运牌旅'
 const screen=$('#load'),track=$('.loadTrack'),label=$('.loadInfo p'),percent=$('.loadInfo span')
 const textures=['capital','citizens','pavers','vault','ivy','dawn','girl','sanctum','fold','grove','moon','horizon','limestone','bronze']
 if(s.journey){
  Journey.restore(s)
  textures.push('cardabyss')
 }
 // One step per texture, plus renderer, materials, scene and first frame.
 let completed=0
 function advanceLoad(next){
  if(screen.classList.contains('failed'))return
  const value=Math.round(100*++completed/(textures.length+4))
  track.setAttribute('aria-valuenow',value)
  track.firstElementChild.style.width=percent.textContent=value+'%'
  if(next)label.textContent=next
 }
 await paint()
 renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap
 advanceLoad('正在加载场景贴图')
 const loader=new T.TextureLoader()
 await Promise.all(textures.map(async k=>{
  const tx=await loader.loadAsync(art[k]);tx.colorSpace=T.SRGBColorSpace;tex[k]=tx
  if(k==='capital'){tx.image.alt='';screen.prepend(tx.image)}
  advanceLoad()
 }))
 label.textContent='正在准备光影与材质'
 await paint()
 if(s.journey){
  await prepareArt(tex)
  document.body.classList.add('story')
  for(const id of ['moon','capital','dawn','sanctum','horizon','fold'])document.body.style.setProperty('--'+id,'url("'+art[id]+'")')
 }
 configureMaterials(renderer,tex.horizon,tex.limestone,tex.bronze)
 advanceLoad('正在构建三维场景')
 await paint()
 if(s.pilgrim&&(steps[s.k]||s.k==='prize')){s.k='hub';s.d=init('hub');s.c=4;delete s.resume}
 if(!s.pilgrim&&(s.k==='hub'||steps[s.k]||s.k==='prize'||s.k==='sanctuary'&&(!valid(s.d)||s.d.stage===12))){
  if(s.k==='prize')s.done=Math.max(s.done,s.c+1)
  delete s.resume
  s.c=s.done;s.k=s.done===4?'weave':'sanctuary'
  s.d=s.done===4?init('weave'):beginTrial(s.done)
 }
 s.d.hold=0
 if(s.k==='night'&&['white','black','cut'].includes(s.d.mode)){s.d.mode='cut';s.d.age=0}
 go(s.k,s.d);resize();window.addEventListener('resize',resize)
 advanceLoad('正在绘制首帧')
 await paint()
 draw(0)
 advanceLoad('加载完成')
 await paint()
 if(!prefs.reduced)await screen.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-in'}).finished
 screen.remove();if(s.journey)resumeJourney()
 lastTime=performance.now();requestAnimationFrame(frame)
}
boot().catch(e=>{
 console.error(String(e).slice(0,180))
 $('#load').classList.add('failed')
 $('#load p').textContent=renderer?'场景加载失败，请重试或检查浏览器是否支持 AVIF。':'无法启动三维场景，请使用支持 WebGL 2 的浏览器。'
 const retry=$('#load button')
 retry.hidden=false;retry.onclick=()=>location.reload()
})
