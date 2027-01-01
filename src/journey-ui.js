import {fullLabel} from './controls.js'
import {people,raids,repelled,residentName} from './exodus.mjs'
import {starters,firstFaction,guests,retainers,encounter,winsInCity,stationCards,rewardName} from './journey.mjs'
import {divines,divine} from './duel/divine.mjs'
import {tactics} from './duel/tactics.mjs'
import {rivalFor} from './duel/rivals.mjs'
import {cards,stats,entry,describe} from './duel/rules.mjs'
import {icon} from './content.js'
import {gods} from './chapters.js'
import {records,goal,directions} from './field.mjs'
import {gifts} from './chain.mjs'
const btn=(a,label,cls='dark')=>'<button type="button" data-act="'+a+'" class="'+cls+'">'+label+'</button>'
const main=(a,t)=>btn(a,t,'light')
const head=(title,text)=>'<div class="orn">'+title+'</div><h2>'+text+'</h2>'
const picture=(id,lv=0)=>'<canvas width="400" height="540" data-portrait="'+id+':'+lv+'" aria-label="'+cards[id].name+'"></canvas>'
const fan=a=>'<div class="fan">'+a.map(id=>picture(id)).join('')+'</div>'
export const welcome=(selected,cycle)=>{
 const pick=starters[selected],powers=selected>=firstFaction
 const group=(active,index,label)=>'<button type="button" aria-pressed="'+active+'" data-act="family-'+(active?selected:index)+'">'+label+'</button>'
 return '<section class="origins">'+
 '<div class="modes">'+btn('full',fullLabel(),'subtle')+btn('arena','纯牌对战','subtle')+btn('solo','独立牌局','subtle')+btn('classic','旧版冒险','subtle')+'</div>'+
 '<div class="orn">四执之庭　·　命运牌旅</div><h2>选择初始牌组</h2><p>带上十张牌，在坎瑞亚的最后一夜，赢回一座城的明天。</p>'+
 '<div class="families">'+group(powers,firstFaction,'四执权能')+group(!powers,0,'经典牌组')+'</div>'+
 '<div class="starterGrid">'+starters.map((d,i)=>(i>=firstFaction)!==powers?'':'<button type="button" '+(i===selected?'autofocus ':'')+'aria-pressed="'+(i===selected)+'" style="--hue:'+d.hue+';--scene:var(--'+d.art+')" data-act="starter-'+i+'"><i>'+icon(d.key||['compass','gate','death','time'][i])+'</i>'+fan(d.fan)+'<h3>'+d.name+'</h3><small>'+d.motto+'</small><p>'+d.text+'</p><span>'+(i===selected?'✦ 已选定':'◇ 选择')+'</span></button>').join('')+'</div>'+
 '<div class="launch">'+btn('preview-deck','查看十张牌','inspectDeck')+main('begin',cycle>1?'第 '+cycle+' 周目　›':'携牌入城　›')+'<span>'+pick.name+'　·　10 张</span></div></section>'
}
export function book(g,mode,selected){
 if(mode==='patrons'){
  const current=divine(g.patron)||divines[0]
  return '<section class="satchel">'+head('每局限一位 · 不占手牌','神明卡牌')+
   '<p>点选首选神明。上桌后，点左侧神位花 5 星辉打出，也可以临场换人。</p>'+
   '<div class="cardList godsList">'+divines.map(c=>btn('patron-'+c.id,picture(c.id,0),c===current?'trade oath':'trade')).join('')+
   '</div><b>'+current.name+' · '+current.skill+'</b><p>'+current.text+'</p>'+main('my-deck','返回牌匣')+'</section>'
 }
 const draft=mode==='preview',reserve=mode==='reserve'
 const list=draft?starters[selected].ids.map(id=>entry(id,Math.min(g.cycle-1,4))):reserve?g.archive:g.deck
 const top=draft?head('初始十张',starters[selected].name):head('第 '+g.cycle+' 周目 · 累计 '+g.wins+' 胜','旅行者的牌匣')
 return '<section class="satchel">'+top+(draft?'':btn('my-deck','出战 '+g.deck.length,reserve?'dark':'light')+btn('reserve','收藏 '+g.archive.length,reserve?'light':'dark')+btn('patrons','神位 · '+(divine(g.patron)?.name||'八神'))+
  '<p>点牌移至'+(reserve?'出战牌组':'收藏')+'。出战至少十张，含两张费用不超过 2 的随从。</p>')+
 '<div class="cardList">'+list.map(({id,lv},i)=>{
  const c=stats({id,lv}),body=picture(id,lv)+'<p>'+describe(c)+'</p>'
  return draft?'<div>'+body+'</div>':btn('store-'+(reserve?'r':'a')+i,body,'trade')
 }).join('')+'</div>'+(list.length?'':'<p>还没有移入收藏的牌。</p>')+
 (draft?main('pick-again','返回选牌'):btn('close','收起牌匣'))+'</section>'
}
export function roster(g,memory=false){
 return '<section class="roster">'+head('坎瑞亚 · 已胜 '+winsInCity(g)+' / 5','城中牌手')+
 '<p>织机把提瓦特的牌手投映在王城居民身上。点名字前往，面对居民按 E 邀战。赢下任意两场，王城的警钟就会敲响。</p>'+
 Object.entries(guests).map(([id,f])=>btn('find-'+id,picture(f.card)+'<b>'+f.name+'</b><span>'+f.place+'</span><small>'+(g.cleared.includes(id)?'已取得':'赢取')+' · '+cards[f.card].name+'　›</small>','who')).join('')+
 '<div class="row">'+btn('my-deck','整理牌组')+(memory?main('travel','返回遗境'):winsInCity(g)>=2?main('fronts','查看灾情'):btn('close','继续探索'))+'</div></section>'
}
export function invitation(s,id,nearby=false){
 const c=encounter(s,id)
 if(!c)return ''
 const f=c.foe,g=s.journey,plan=tactics(c.foe.stage,c)
 if(id==='nail')return '<section class="invite nailOffer">'+head('最后一夜 · 黑日集市','判罚之钉')+
  '<p>「'+f.line+'」</p><p>亲自出牌守住撤离通道。每结束一回合，护送一人离城。你的牌友排在队伍前方。生命耗尽或第十二回合结束，王城都将陷落。</p><p>'+f.rule+'</p><b>队首　'+f.convoy.slice(0,3).map(i=>people[i][0]).join('　·　')+'</b><div class="row">'+btn('my-deck','整理牌组')+main('fight-nail','为他们争取时间')+'</div></section>'
 const prev=g.deck.find(v=>v.id===c.card&&v.lv<4)
 const gain=rewardName(g,c.card)
 return '<section class="invite">'+head(c.kind+' · '+f.place,f.name)+
 '<div class="duelOffer"><div>'+picture(c.card,prev?prev.lv+1:Math.min(4,g.cycle-1))+'</div><div><h3>'+rivalFor(f.stage,c).name+'　·　天平差 8 颗判负</h3><p>'+rivalFor(f.stage,c).hint+'</p>'+(plan?'<p><b>'+plan.name+'</b>　'+plan.hint+'</p>':'')+'<p>「'+f.line+'」</p><b>'+(c.item?'取得「'+c.item+'」<br>':'')+gain+'</b></div></div>'+
 '<div class="row">'+(nearby?btn('chat-'+id,'和居民交谈'):btn('my-deck','整理牌组'))+main('fight-'+id,'发起对局')+'</div></section>'
}
export function loot(g,award,action,label){
 const {id,lv,upgrade}=award.card,c=stats({id,lv})
 return '<section class="loot">'+head(award.item?'取得「'+award.item+'」':award.last?'机关已解 · 执政现身':'战斗胜利', (upgrade?'强化 · ':'获得 · ')+c.name)+
 picture(id,lv)+'<p>'+c.skill+'　·　'+describe(c)+'</p>'+main(action,label)+'</section>'
}
export function fork(){
 return '<section class="fork">'+head('伊斯塔露 · 昨日的尽头','把这一个明天，交给谁？')+
 '<p>「我能借你一刻钟。你可以让一片新天地醒来，也可以回到那道天光落下之前。」</p>'+
 '<div class="forks">'+btn('route-create',picture(12)+'<h3>借时创世</h3><p>每局可回满星辉一次。走完其余三座遗境，汇齐信物，在湖心亲手织出新世界。</p><b>借用时之力　›</b>','path')+
 btn('route-defy',picture(22)+'<h3>逆命伐天</h3><p>立即向天理发起终局，或继续试炼。每多击败一位执政，天理的开局护盾便减少 1 点。</p><b>向天理宣战　›</b>','path')+'</div><small>已取得晨昏针。通关后可带着收藏从此刻重选。</small></section>'
}
export function quest(s){
 const d=s.d,i=s.done,g=goal(d)
 if(d.throne)return '秘牌已入手。在祭坛战胜'+gods[i]+'，取回「'+gifts[d.stage]+'」。'
 if(g.kind==='key')return '前往'+records[i][2]+'，战胜眷属「'+retainers[i].name+'」，夺回'+records[i][3]+'。'
 if(d.won)return '触碰机关上浮现的信物，领取「'+cards[stationCards[d.stage]].name+'」。'
 return directions(d)
}
export function epilogue(s){
 const defy=s.ending===1
 return '<section class="end finalStory '+(defy?'defied':'created')+'">'+head('命运牌旅 · '+(defy?'逆命伐天':'借时创世'),defy?'无主的星空':'未织的明天')+
 '<p>'+(defy?'最后一张牌从天理指间坠下。荧没有接过王座。<br>天钉的残片落入深谷。故国已经沉没，再没有人能降下第二枚。':'借来的那一刻走完了，新世界的风却没有停。<br>从故国带出来的种子，在风车下发了芽。')+'</p>'+
 '<div class="stats">执政 '+s.done+' / 4　·　累计 '+s.journey.wins+' 胜　·　结局 '+s.ends.length+' / 2</div>'+
 (s.journey.rescue?'<div class="row">'+btn('survivors','离城者 · '+s.journey.rescue.saved.length+' 人')+(!defy?main('haven','走进新世界　›'):'')+'</div>':'')+
 '<p class="inherit">回到分岔会保留卡牌与强化，新牌放入收藏。</p><div class="row">'+btn('revisit','回到命运分岔')+main('cycle','带着收藏进入下一周目')+'</div></section>'
}

export function fronts(g){
 const n=repelled(g)
 return '<section class="roster">'+head('坎瑞亚　·　征讨 '+n+' / 4','天灾降临')+
 '<p>黑日炉心越过天理的禁令，撕开了深渊。天上落下判罚之钉，四条撤离路线被魔物截断。选一处前往，靠近裂隙按 E 迎战。</p>'+
 Object.entries(raids).map(([id,r])=>btn('track-'+id,picture(r.card)+'<b>'+r.place+'</b><span>'+r.name+'</span><small>'+(g.cleared.includes(id)?'已肃清':'赢取 · '+cards[r.card].name+'　›')+'</small>','who')).join('')+
 '<div class="row">'+btn('atlas','王城地图')+(n===4?main('track-nail','前往集市 · 迎战判罚之钉'):btn('close','继续征讨'))+'</div></section>'
}
export function survivors(s){
 const g=s.journey,r=g.rescue,home=s.k==='haven'
 return '<section class="register">'+head('最后一夜　·　坚守 '+r.turns+' 回合',home?'晨风镇的邻居':'离城者的来信')+
 '<p>从王城救出的 '+r.saved.length+' 人'+(home?'在草坪四周等你。选择名字走近，面对他们按 E 交谈。':'都已抵达山口。营地的信使在信封上画了一颗小小的金星。')+'</p>'+
 r.saved.map((id,i)=>'<article class="noteCard"><h3>'+String(i+1).padStart(2,'0')+'　'+residentName(g,id)+'</h3><p>'+people[id][2]+'</p>'+
 (home?btn('meet-'+id,(r.met.includes(id)?'再次拜访':'去见面')+'　›'):r.played.includes(id)?'<small>✦　牌友寄语　'+people[id][4]+'</small>':'')+'</article>').join('')+btn('close','收起名册')+'</section>'
}
const memories={
 girl:'我蹲在翻倒的苹果筐后，听见你喊我快跑。你在桥上又挡住了一群狼。',
 vendor:'你把我的算盘塞回车里，说过了桥还得有人管账。我这辈子没算过那么长的一夜。',
 smith:'炉顶砸了下来。多亏你在街口顶住了，我才有时间爬出那堆砖。',
 scholar:'我差点回去抢那一架子书。是你指给我看，车上还有那么多能把故事讲下去的人。',
 mother:'孩子们捂着耳朵挤在车上。我说别怕，桥头还有一个人，答应了会守到我们过去。',
 knight:'最后那段吊桥只剩一根绳。你替我拦住了追兵，我才把绳头扔过了河。',
 miner:'车轮陷进沟里，一双双手来推。等我们爬上坡，你还站在那团火光里。',
 runner:'我趴在车底拧紧最后一颗螺帽时，石头一直在往下掉。幸好你守住了路口。',
 reader:'我写下一个个名字，最后停在你的名字上。我怕你赶不上车了。',
 walker:'长街上只剩火光，路已经看不清。你叫我跟着车辙走，一直走，别回头。',
 watch:'你接过我手里的灯，让我先去前面探路。我在山口等了好久，才看到有人追上来。',
 warden:'宫门落下时，我以为来不及了。你守到了最后，把最后一个位置留给了我。'
}
export function reunion(s,id){
 const g=s.journey,r=g.rescue,i=r.saved.indexOf(id)+1
 return '<section class="letterHome">'+head('晨风镇　·　第 '+i+' 位离城的人',residentName(g,id))+
 '<p>「'+memories[id]+'」</p>'+
 (r.played.includes(id)?'<p>「'+people[id][4]+'」</p>':'')+
 '<p>「'+people[id][3]+'」</p>'+main('close','我们还有明天')+'</section>'
}
export function defense(g){
 const b=g.fight,last=b.saved.at(-1),next=b.convoy[b.saved.length]
 return '<div><small>坎瑞亚　·　最后一夜</small><h2>坚守 '+b.saved.length+' 回合　救下 '+b.saved.length+' 人</h2><p>'+(last?people[last][0]+' 已离城':'每坚守一回合，护送一人离城')+'</p></div>'+
 '<div><small>撤离队列</small><h2>'+(next&&g.phase==='play'?'下一位　'+people[next][0]:'通道关闭')+'</h2><p>'+b.convoy.map((_,i)=>i<b.saved.length?'◆':'◇').join(' ')+'</p></div>'
}
