import {arenaKey,restoreProfile,groups,starters,preset,catalog,validSeed,validTest,deckError,roll,begin,replay,resumeAt,undo,preferences,TEST_DEFAULTS} from './arena.mjs'
import {lifeTrial} from './life.mjs'

export function openPractice(){
 let raw
 try{raw=JSON.parse(localStorage.getItem(arenaKey))}catch{}
 const p=restoreProfile(raw)
 return {p,page:'setup',review:null,pending:null}
}
const atTable=(a,g)=>{
 a.review=null;a.page=''
 return g
}
function watch(a,index,step){
 const g=replay(a.p,a.p.past[index],step)
 a.page='';a.review={index,step}
 return g
}
// Returns the next board, or a message when an action cannot be taken.
export function practiceAction(a,g,id,param){
 const {p,review}=a,n=Number(param)
 if(id==='cancel'){a.pending=null;return g}
 if(id==='yes'){
  id=a.pending[0];param=a.pending[1]
  a.pending=null
 }else if(p.match&&['start','repeat','shuffle','fork'].includes(id)){
  if(id==='start'&&p.seed&&!validSeed(p.seed))return '洗牌种子应为 1 至 4294967295 的整数'
  a.pending=[id,param]
  return g
 }
 switch(id){
  case 'home':case 'history':
   a.page=id==='home'?'setup':'history';a.review=null
   return p
  case 'load':{
   const s=p.past[n].setup
   if(s.deck===-1){
    a.page='editor';a.filter=0;a.faction='';a.focusIndex=0;a.source=s
    a.draft=s.cards.map(c=>({...c}));a.selected=a.draft[0].id
   }else{
    p.foe=s.foe;p.deck=s.deck;p.fullMana=s.fullMana;p.seed=String(s.seed)
    a.page='setup'
   }
   break
  }
  case 'tier':p.foe=groups[n][1][0];break
  case 'foe':p.foe=param;break
  case 'test':p.foe='test';break
  case 'testdefault':p.test={...TEST_DEFAULTS};break
  case 'family':case 'deck':p.deck=n;break
  case 'mana':p.fullMana=!p.fullMana;break
  case 'motion':p.reduced=!p.reduced;break
  case 'video':p.skipVideo=!p.skipVideo;break
  case 'edit':
   a.page='editor';a.filter=param==='life'?'life':0;a.source=null
   a.faction=param==='life'?'':starters[p.deck]?.key||''
   if(param==='life')a.draft=lifeTrial.map(id=>({id,lv:0}))
   else a.draft=p.deck===-1?p.custom.map(c=>({...c})):preset(p.deck)
   a.selected=a.draft[0].id;a.focusIndex=0
   break
  case 'faction':case 'filter':{
   if(id==='faction')a.faction=param==='all'?'':param
   else a.filter=param==='life'?'life':n
   const choices=catalog(a.filter,a.faction)
   if(!choices.some(c=>c.id===a.selected))a.selected=choices[0]?.id??a.selected
   break
  }
  case 'focus':a.focusIndex=n;a.selected=a.draft[n].id;break
  case 'clear':a.draft=[];break
  case 'add':
   a.selected=n;a.focusIndex=a.draft.length
   if(a.draft.filter(c=>c.id===n).length>=2)return '此牌已带满 2 张'
   if(a.draft.length>=20)return '牌组已满，请先移除一张牌'
   a.draft.push({id:n,lv:0})
   break
  case 'up':case 'down':case 'remove':{
   const c=a.draft[n];a.selected=c.id;a.focusIndex=n
   if(id==='remove')a.draft.splice(n,1)
   else c.lv=Math.min(4,Math.max(0,c.lv+(id==='up'?1:-1)))
   break
  }
  case 'store':
   if(deckError(a.draft))return deckError(a.draft)
   if(a.source){p.foe=a.source.foe;p.seed=String(a.source.seed);p.fullMana=a.source.fullMana}
   p.custom=a.draft;p.deck=-1;a.page='setup'
   break
  case 'start':
   if(p.seed&&!validSeed(p.seed))return '洗牌种子应为 1 至 4294967295 的整数'
   if(p.foe==='test'&&!validTest(p.test))return '木桩生命须为 1–999999，攻击 0–99999，所在路 1–4'
   return atTable(a,begin(p))
  case 'repeat':case 'shuffle':{
   const m=param===undefined?p.match||p.past[0]:p.past[Number(param)]
   const s={...m.setup}
   if(id==='shuffle')s.seed=roll()
   return atTable(a,begin(p,s))
  }
  case 'resume':{
   const restored=replay(p,p.match)
   if(restored.phase!=='play')return '对局已结束，请重新开局'
   return atTable(a,restored)
  }
  case 'undo':return undo(p)||'已经回到开局'
  case 'watch':return watch(a,n,0)
  case 'step':return watch(a,review.index,review.step+n)
  case 'fork':return atTable(a,resumeAt(p,p.past[review.index],review.step))
 }
 return a.page?p:preferences(p,g)
}
