// Index 0 is the opponent's pan, index 1 the player's. A pan is ordered
// oldest to newest. Replace on write so speculative turns can't change it.
export const limit=8
export const facets={'无':'#afb4c1',火:'#ff542f',水:'#298aff',雷:'#b469ff',冰:'#96f4ff',风:'#37e6bf',草:'#99dc34',岩:'#ffba27'}
export const margin=b=>b.pans[0].length-b.pans[1].length
export const decided=b=>!!b.pans&&!b.testing&&Math.abs(margin(b))>=limit
export function weigh(b,side,n,tag='无'){
 const pan=b.pans[side]
 const next=n>0?pan.concat(Array(n).fill(facets[tag]?tag:'无')):pan.slice(0,Math.max(0,pan.length+n))
 b.pans=side?[b.pans[0],next]:[next,b.pans[1]]
 // Existing card thresholds and the evaluator read distance to defeat.
 // The test dummy ignores the scale verdict; keep these values positive so
 // unrelated "lethal" triggers (mercy, etc.) do not fire in test mode.
 if(b.testing){b.hp=Math.max(1,limit+margin(b));b.enemy=Math.max(1,limit-margin(b))}
 else{b.hp=limit+margin(b);b.enemy=limit-margin(b)}
 return next.length-pan.length
}
export function changes(b,hp,enemy,pans){
 return pans?{give:b.pans[0].length-pans[0].length,take:b.pans[1].length-pans[1].length}:
  {take:hp-b.hp,give:enemy-b.enemy}
}
export function lead(n){
 return n===0?'两端平衡':(n>0?'我方领先 ':'我方落后 ')+Math.abs(n)+' 颗'
}

// Consecutive snapshots separate first strike, retaliation, summons and
// attrition. Keep their order even when the final difference is zero.
export function drops(piles,stages){
 const steps=[]
 for(const next of stages){
  for(const side of [0,1]){
   const row=next[side],old=piles[side]
   if(row===old)continue
   let i=0
   while(i<row.length&&row[i]===old[i])i++
   if(i<old.length)steps.push({side,remove:old.length-i})
   for(;i<row.length;i++)steps.push({side,tag:row[i]})
  }
  piles=next
 }
 return steps
}
