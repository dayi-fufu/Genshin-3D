// Each list is a rotating draw order. Only the current chapter of a deck is
// available. Stronger rivals can compare the next two cards before committing.
export const rivals={
 girl:  [0,'花圃','风车菊卸下结晶，报春人留到后场。先抢空路。',[7,16],[0,7,16],[16,0,2,1],[4,20,0,1]],
 vendor:[0,'行商','用掌心星探路，再让卫士护住追猎者。',[7,0],[7,0,2],[2,1,0,16],[8,2,20,1]],
 smith: [0,'铸炉','卫士挡路，偶数回合新兵生命 +1，重锤敲击对位。',[2,7],[0,1,7],[1,2,20],[18,10,1,3]],
 scholar:[0,'引雷','先用冰缚住一条路，再用雷书打相邻三路。',[7,16],[0,1,2],[11,2,0],[19,11,5,1]],
 mother:[0,'风物','吊坠强化相邻友军，偶数回合新兵生命 +1。',[0,16],[7,16,0],[20,0,1],[20,4,2,8]],
 gate:  [1,'潮锁','水冰交替冻结主力，寒渊面具封路。',[2,7],[0,2,16],[11,1,20,8],[11,5,9,2]],
 pack:  [1,'狼群','幼兽积攒侵蚀，霜落使徒消耗侵蚀追击空路。偶数回合新兵生命 +1。',[23,7],[23,0,2],[24,26,25],[26,24,8,25]],
 fire:  [1,'爆燃','雷火引爆相邻两路，第 3 回合起逢单数回合灼烧主将 2 点。',[1,7],[0,1,7],[1,5,20,2],[9,18,5,1]],
 font:  [1,'浸礼','先由幼兽和猎犬积攒侵蚀，浸礼者再消耗侵蚀横扫全场。',[23,16],[23,2,1],[24,29,25],[28,24,26,29]],
 guard0:[2,'风雷','吊坠强化两翼，水雷追击空路。分开站位应对落雷。',[0,2],[20,0,1],[5,8,11],[19,5,8,20]],
 guard1:[2,'寒流','先冻结再融化，第 3 回合起逢单数回合灼烧主将 2 点。',[1,2],[1,2,0],[11,18,8],[11,9,18,3]],
 guard2:[2,'裂境','每轮右移你的阵列，猎犬和裂隙刃追击暴露的空路。',[23,2],[23,0,1],[8,24,26],[26,8,29,25]],
 guard3:[2,'葬火','用霜缚和锻火收割。交锋有我方随从阵亡，我方主将受 1 点伤害。',[0,1],[2,1,20],[11,18,5],[15,9,18,11]],
 god0:  [3,'凝时','水冰冻结关键随从，连锁压制相邻两路，最后以天星贯穿。',[7,2,0],[2,1,20],[11,5,10,8],[19,11,3,5]],
 god1:  [3,'错界','每轮右移你的阵列，雷火超载配合追猎者绕开前排。',[0,7,1],[20,1,2],[8,5,18,11],[9,8,19,3]],
 god2:  [3,'黄金','每轮存活的敌军生命 +1，黄金之种强化队友。不要留残兵。',[2,16,7],[2,20,1],[4,14,11,5],[14,10,3,22]],
 god3:  [3,'挽歌','融化收割，归夜蝶消灭对位。交锋有我方随从阵亡，我方主将受 1 点伤害。',[16,1,0],[1,2,20],[11,18,5,8],[15,9,19,11]],
 law:   [4,'裁律','预判一次调位，从四元素中择一。每 4 回合右移你的阵列，主将受 2 点伤害。',[2,1,0],[2,20,1],[11,5,18,14],[19,14,15,3,22]]
}
export function rivalFor(stage,contract){
 const id=contract?.id??['vendor','smith','gate','fire','god0','god1','god2','god3','law'][stage]
 if(!rivals[id])return
 const [rank,name,hint,open,early,mid,late]=rivals[id]
 return {id,rank,name,hint:hint+(contract?.foe?.abyss?'每 3 回合我方侵蚀 +1。':''),open,early,mid,late,chance:[6,10,13,17,20][rank]}
}
export const chapter=t=>t<3?'early':t<5?'mid':'late'
export function draft(b,r,t,roll){
 if(t===1)return r.open.map(id=>[id])
 const phase=chapter(t),deck=r[phase]
 if(b.chapter!==phase){b.chapter=phase;b.wave=Math.floor(roll()*deck.length)}
 const space=b.theirs.filter(c=>!c).length
 const double=t>2&&space>=1&&b.doubleTurn!==t-1&&roll()*100<r.chance
 if(double)b.doubleTurn=t
 const first=b.wave++%deck.length
 const hand=[deck[first]]
 if(r.rank>=2||r.rank&&t>=5)hand.push(deck[(first+1)%deck.length])
 if(r.rank===4&&t>=3)hand.push(deck[(first+2)%deck.length])
 if(!double)return [hand]
 // A second card is a light escort. No double boss finishers or backlog.
 return [hand,[r.early[(t+b.wave)%r.early.length]]]
}
