import {roster,groups,starters,firstFaction,catalog,deckName,deckError,preset} from './arena.mjs'
import {cards,stats,describe} from './rules.mjs'
import {button,icon,avatar,detail} from './ui.js'
import {rivalFor} from './rivals.mjs'
import {tactics} from './tactics.mjs'
import {fullLabel} from '../controls.js'
import {factions} from './powers.mjs'
import {elementIcon} from './element-art.mjs'

const btn=(id,title,cls='',hint='')=>button('a-'+id,title,cls,hint)
const check=(id,label,on)=>btn(id,'<i>'+(on?'✓':'')+'</i>'+label,'tick'+(on?' on':''))
const canvas=({id,lv=0})=>`<canvas width="400" height="540" data-portrait="${id}:${lv}" aria-label="${cards[id].name}"></canvas>`
const forDeck=p=>p.deck<0?p.custom:preset(p.deck)
const label=s=>(s.pace===3?'':'旧版 · ')+deckName(s.deck)+'　·　'+(s.fullMana?'满星辉':'标准')+'　·　种子 '+s.seed
const heading=(small,title)=>`<small class="kicker">✦　${small}　✦</small><h2>${title}</h2>`
const manaText=s=>s.fullMana?'每轮 5 星辉':'星辉 3 → 4 → 5'
function rival(contract){
 if(contract.id==='test'){
  return `<div class="rival"><div><h3>训练木桩 <small>测试关卡</small></h3>
  <p><b>${contract.foe.rule}</b></p><small>默认 1000 生命 × 0 攻击，数值可以在选关页自定义</small></div></div>`
 }
 const {foe:f}=contract,plan=tactics(f.stage,contract),r=rivalFor(f.stage,contract)
 return `<div class="rival">${avatar(f.face)}<div>
 <h3>${f.name} <small>起手 ${r.open.length} 张</small></h3>
 <p><b>${r.name}</b>　${r.hint}</p>
 <small>${plan?'战术 · '+plan.name+'　调位＋元素击':'基础战术 · 按预备栏增援'}</small></div></div>`
}
function testSettings(p){
 const t=p.test
 return `<div class="rival testPanel"><div>
  <h3>训练木桩 <small>测试关卡</small></h3>
  <p>只放一张木桩，不增援、不调位、不施放元素击。击败木桩即完成测试；天平差不会判负。</p>
  <div class="testFields">
   <label>生命 <input data-test="hp" type="text" inputmode="numeric" autocomplete="off" maxlength="6" value="${t.hp}" aria-label="木桩生命"></label>
   <label>攻击 <input data-test="atk" type="text" inputmode="numeric" autocomplete="off" maxlength="5" value="${t.atk}" aria-label="木桩攻击"></label>
   <label>所在路 <input data-test="lane" type="text" inputmode="numeric" autocomplete="off" maxlength="1" value="${t.lane}" aria-label="木桩所在路"></label>
  </div>
  <small>生命 1–999999　·　攻击 0–99999　·　所在路 1–4　·　默认 1000 / 0 / 2 路</small>
 </div>${btn('testdefault','恢复默认','secondary')}</div>`
}
function lobby(p){
 const tier=groups.findIndex(([,ids])=>ids.includes(p.foe)),deck=forDeck(p)
 const testing=p.foe==='test'
 const powers=p.deck>=firstFaction
 const family=(active,index,label)=>btn('family:'+(active?p.deck:index),label,active?'chosen':'')
 const sets=starters.map((d,i)=>(i>=firstFaction)!==powers?'':`<button class="preset" data-do="a-deck:${i}" aria-pressed="${p.deck===i}" style="--hue:${d.hue};--art:var(--${d.art})" title="${d.text}">
 <span class="spread">${d.fan.map(id=>canvas({id})).join('')}</span>
 <strong>${d.name}</strong><small>${d.motto}</small></button>`).join('')
 const tabs=groups.map(([title],i)=>btn('tier:'+i,title,tier===i?'chosen':'')).join('')+btn('test','测试关卡',testing?'chosen':'')
 const names=testing?'<div class="testPiece chosen">'+avatar('citizens')+'<span>训练木桩</span></div>':groups[tier][1].map(id=>{
  const f=roster[id].foe
  return btn('foe:'+id,avatar(f.face)+'<span>'+f.name+'</span>',id===p.foe?'chosen':'')
 }).join('')
 const resume=p.match?btn('resume',icon('cards')+(p.match.setup.pace===3?' 继续对局 · ':' 继续旧版 · ')+roster[p.match.setup.foe].foe.name,'resume'):''
 const extra=p.custom.length?btn('deck:-1','自选 · '+p.custom.length+' 张',p.deck<0?'chosen':''):'<span>全卡池开放</span>'
 return `<header><h1>${icon('star')} 纯牌对战</h1>${resume}<div>
 ${btn('history',icon('log')+' 对战记录')}
 ${button('sound',icon(p.muted?'mute':'audio'),'round',p.muted?'开启声音':'静音')}
 ${button('full',icon('full'),'round',fullLabel())}
 ${button('story','返回主界面')}</div></header>
 <div class="setupGrid"><section class="deckBox">
 <h2>出战牌组<small>${deckName(p.deck)} · ${deck.length} 张</small></h2>
 <div class="tabs familyTabs">${family(powers,firstFaction,'四执权能')}${family(!powers&&p.deck>=0,0,'经典牌组')}</div>
 <div class="presetGrid">${sets}</div>
 <div class="customLine">${extra}${btn('edit:life','元素生命试组','lifeTrial','预览十张元素生命牌，保存后选用')}${btn('edit',icon('cards')+' 自由组牌　›')}</div></section>
 <section class="matchBox"><h2>选择对手<small>${testing?'训练木桩　·　击败它即完成测试':'每轮抽 1 张　·　天平差 8 颗判负'}</small></h2>
 <div class="tabs">${tabs}</div><div class="players">${names}</div>
 ${testing?testSettings(p):rival(roster[p.foe])}
 <div class="testing">
 <label>洗牌种子 <input data-seed type="text" inputmode="numeric" maxlength="10" placeholder="留空随机" value="${p.seed}" autocomplete="off"></label>
 ${check('mana','满星辉开局',p.fullMana)}
 ${check('motion','快速交锋',p.reduced)}
 ${check('video','跳过神明演出',p.skipVideo)}
 </div>
 <div class="fightLine"><small>${manaText(p)}<br>按 G 召请神明</small>
 ${btn('start','开始对战 '+icon('swords'),'primary')}</div>
 </section></div>`
}
function editor(a){
 const {draft,filter,selected}=a
 const error=deckError(draft)
 const count=id=>draft.filter(c=>c.id===id).length
 const show=id=>stats(draft.find(c=>c.id===id)||{id})
 const factionTabs=btn('faction:all','全部派系',!a.faction?'chosen':'')+factions.map(f=>
  btn('faction:'+f.key,[...f.tags].map(elementIcon).join('')+' '+f.name,a.faction===f.key?'chosen':'')).join('')
 const library=catalog(filter,a.faction).map(c=>{
  const n=count(c.id)
  return btn('add:'+c.id,canvas(show(c.id))+'<span>'+(n?'× '+n:'＋')+'</span>',(n?'owned ':'')+(selected===c.id?'focused':''),c.name+' · '+describe(show(c.id)))
 }).join('')
 const rows=draft.map(({id,lv},i)=>`<div class="slot${id===selected?' focused':''}">
 ${btn('focus:'+i,'<b>'+cards[id].cost+'</b> '+cards[id].name)}
 ${btn('down:'+i,'−','','降低强化')}<span>+${lv}</span>${btn('up:'+i,'＋','','提升强化')}
 ${btn('remove:'+i,icon('cross'),'','移除'+cards[id].name)}</div>`).join('')
 const tabs=['全部','1 费','2 费','3 费','4 费','术法'].map((txt,i)=>btn('filter:'+i,txt,filter===i?'chosen':'')).join('')
  +btn('filter:life','元素生命 · '+catalog('life',a.faction).length,'lifeFilter'+(filter==='life'?' chosen':''))
 return `<header><h1>自由组牌</h1><small>10–20 张　·　同名至多 2 张　·　至少 2 张低费随从　·　神明使用独立神位</small>${btn('home','取消')}</header>
 <div class="editGrid"><section class="library">
 <div><div class="tabs factions">${factionTabs}</div><div class="tabs">${tabs}</div></div>
 <div class="catalog">${library}</div>
 <div class="cardRead">${detail(a.draft[a.focusIndex]?.id===selected?stats(a.draft[a.focusIndex]):show(selected))}</div></section>
 <section class="listBox"><h2>自选牌组 · ${draft.length}${btn('clear','清空')}</h2>
 <div class="deckList">${rows||'<p>点击左侧卡牌加入牌组</p>'}</div>
 <small>${error||'用 − / ＋ 调整单张强化，最高 +4'}</small>
 ${btn('store',a.p.custom.length?'更新自选并选用':'保存并选用','primary'+(error?' blocked':''))}</section></div>`
}
function summary(m){
 const r=m.result
 return `<p>${r.turn} 回合　·　${r.crystals?'结晶　我方 '+r.crystals[1]+' / 敌方 '+r.crystals[0]:'剩余生命　我方 '+r.hp+' / 敌方 '+r.enemy}</p>
 <p>${r.god&&cards[r.god]?.title?cards[r.god].title+'　':''}出牌 ${r.played}　调位 ${r.moved}　反应 ${r.reactions[0]} / ${r.reactions[1]}（我 / 敌）　撤销 ${m.undos}</p>`
}
function history(p){
 const wins=p.past.filter(m=>m.result.won).length
 const rows=p.past.map((m,i)=>{
  const f=roster[m.setup.foe].foe
  return `<section>${avatar(f.face)}<div><h3>${m.result.won?'胜':'败'}　${f.name}　<small>${label(m.setup)}</small></h3>
  ${summary(m)}</div>${btn('load:'+i,'套用配置','secondary','带回对手、牌组和种子，自选牌组可先编辑再保存')+btn('watch:'+i,'逐步复盘','secondary')+btn('repeat:'+i,'同局重打','secondary')}</section>`
 }).join('')
 return `<header><h1>对战记录</h1><small>仅保留最近 20 局　·　${wins} 胜 / ${p.past.length-wins} 负</small>${btn('home','返回选牌')}</header>
 <div class="past">${rows||'<p>完成第一场对战后，可以在这里逐步复盘。</p>'}</div>`
}
export function replacePrompt(){
 return '<div class="replacePrompt"><div class="panel" role="alertdialog" aria-modal="true"><h2>替换当前对局？</h2><p>未结束的对局会被覆盖，不计胜负。已完成的记录保留。</p><div class="row">'+btn('cancel','取消','secondary')+btn('yes','确认替换','primary')+'</div></div></div>'
}
export function workshop(a){
 return '<div class="desk">'+(a.page==='editor'?editor(a):a.page==='history'?history(a.p):lobby(a.p))+'</div>'
}
export function reviewBar(a,g){
 const {index,step}=a.review,m=a.p.past[index],n=m.actions.length
 const last=m.actions[step-1]
 const event=last?.[0]==='pass'?(g.fight.log.find(([,msg])=>msg.startsWith('交锋 · '))?.[1]||'结束回合'):g.fight.log[0]?.[1]
 const next=step<n?btn('step:1','下一步 ›','secondary'):''
 const back=step?btn('step:-1','‹ 上一步','secondary'):''
 return `<div class="replayTitle">${btn('history',icon('back')+' 复盘　'+step+' / '+n,'secondary')}</div>
 <div class="replaySteps">${back+next}</div>
 <div class="replayEnd">${g.phase==='play'?btn('fork','从此处接手','primary'):btn('repeat:'+index,'同局重打','primary')}</div>
 <div class="replayEvent">${step?event:'开局'}　·　第 ${g.fight.turn} 回合</div>`
}
export function practicePanel(a,g,kind){
 const p=a.p,m=p.match||p.past[0]
 const restart=btn('repeat','同局重打','secondary')+btn('shuffle','洗牌再战','primary')
 switch(kind){
  case 'options':return heading(label(m.setup),'对局设置')+
   '<div class="stack">'+button('sound',g.muted?'开启声音':'静音','secondary')+
   btn('motion',g.reduced?'恢复交锋动画':'快速交锋','secondary')+btn('video',p.skipVideo?'播放神明演出':'跳过神明演出','secondary')+
   restart+btn('home','暂存并返回选牌','secondary')+'</div>'
  case 'victory':case 'lost':return heading(label(m.setup),g.phase==='victory'?'战胜了'+g.contract.foe.name:'败给了'+g.contract.foe.name)+summary(m)+
   '<div class="row">'+btn('home','返回选牌','secondary')+btn('watch:0','逐步复盘','secondary')+'</div><div class="row">'+restart+'</div>'
  case 'foe':return heading(g.contract.kind,'对手能力')+rival(g.contract)+
   (tactics(g.stage,g.contract)?button('tactics','查看战术','secondary'):button('close','返回牌桌','secondary'))
  case 'deck':return heading(label(m.setup),'本局牌组')+'<p>当前牌堆剩 '+g.fight.pile.length+' 张　·　'+manaText(m.setup)+'</p><div class="collection">'+
   g.deck.map(c=>'<div>'+canvas(c)+'<p>'+describe(stats(c))+'</p></div>').join('')+'</div>'
 }
}
