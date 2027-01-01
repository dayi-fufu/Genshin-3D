// The registry uses the old city ids, not the card projections' aliases.
export const people={
 girl:['卖苹果的孩子','芙萝拉','在篷车上把最后一枚苹果切成十二片，收好了每一粒籽。','看见那棵小树了吗？我用在车上留下的苹果籽种的。第一颗果子要给你。','你还记得摊前的风车菊吗？那局我舍不得把花放到第一路。'],
 vendor:['罗莎','布兰琪','卸下铺子的门板，抬着伤员走过了山口。','苹果已经摆好了。这回我们不收摩拉，谁讲一个故事，谁就能带走一袋。','你在我摊前翻开第一张牌时，我还在算今天的账呢。'],
 smith:['赫尔','瓦格纳','在避难处用炉心碎片给失去家门的人打了新钥匙。','新炉子点着了。我先铸了一口钟，只在开市时敲响它。','那次出炉心重锤，我还以为你会把整副牌都收起来。'],
 scholar:['希雅','丽莎','在空白的半张海图上画出一条通向晨光的小路。','这儿就是我当初留白的地方。我在地图上写下了我们两个人的名字。','你在书屋同我对局的那一页，我一直夹在蔷薇雷书里。'],
 mother:['妮芙','玛乔丽','用藏在围巾里的灯芯点亮了避难处的第一扇窗。','这里的夜晚很短。我还是每晚留灯，给记得回家的人。','那晚你坐在壁炉边出牌，火光把风印吊坠照得透亮。'],
 knight:['洛恩','王桥巡卫','在河滩搭起绳桥，留下一块写着王桥的路牌。','我把巡逻的长枪换成了撑船的篙。要去对岸看看吗？'],
 miner:['伊安','运矿人','把矿车改成了运粮车。第一袋麦子送到了营地。','新矿井里有一眼泉水，明天就能把它引到田里。'],
 runner:['斐','工坊学徒','修好车轴后，在篷车边教孩子辨认星星。','你听，风车的轴承转起来了。我自己磨的齿。'],
 reader:['露','抄写员','将每一位同行者的姓名抄在一本空白的日记里。','祖母写过雨落在屋顶的声音。昨晚，我总算听到了。'],
 walker:['晏','灯市客人','把灯市带出来的彩带系在沿途每一处岔口。','循着彩带就能到河岸。等天黑了，我们一起放灯。'],
 watch:['里德','长街巡卫','领着车队在黎明前走出了裂谷。','这次我守的是学堂的路口。街上又能听见孩子们在笑了。'],
 warden:['奥汀','王宫侍卫','带着星盘中最后的户籍，向营地交回了佩剑。','星盘曾经替每个人决定归宿。现在我拿它来教人辨方向。']
}
export const raids={
 gate:{name:'水深渊法师',title:'裂隙先锋',place:'王桥',face:30,card:21,stage:2,hp:18,order:[28,11,5,11,9,28],pose:[0,-5.6,0,0],site:[0,-10.3],skill:'水幕',rule:'偶数回合可选噬隙幼兽。',line:'淹没王桥，截断王城的退路。'},
 pack:{name:'嗜雷·兽境猎犬',title:'群狼',place:'泉庭',face:24,card:24,stage:1,hp:18,order:[24,29,19,28,5,26],pose:[-13.2,12.7,0,0],site:[-13.2,8],skill:'狼群',rule:'偶数回合新兵生命 +1。每 3 回合可选逐风旅人。',line:'泉水里浮着紫色的爪印，避难的居民被困在西街。'},
 fire:{name:'深渊咏者·渊火',title:'焚城者',place:'东街矿场',face:27,card:27,stage:3,hp:19,order:[1,29,19,9,24,28],pose:[13.7,12.9,0,0],site:[13.7,8.2],skill:'渊火',rule:'第 3 回合起奇数回合灼烧 2 点，偶数回合可选幼兽。',line:'让炉火逆流，让王城的心脏燃尽。'},
 font:{name:'深罪浸礼者',title:'终祷者',place:'星穹殿',face:28,card:28,stage:2,hp:22,order:[24,29,28,19,11,26],pose:[0,-25.5,0,0],site:[0,-30.3],skill:'浸礼',rule:'第 2、6、10… 回合可选寒渊面具，第 4、8、12… 回合可选幼兽。留意浸礼者的全路伤害。',line:'王座已空。你愿拿多少记忆换这一城灯火？'}
}
export const assaultIds=Object.keys(raids)
export const repelled=g=>assaultIds.filter(id=>g.cleared.includes(id)).length
export const lastStand={
 name:'判罚之钉',title:'天理的裁决',place:'黑日集市',face:'law',stage:0,hp:1000,order:[23,29,24,26,28,25],nail:true,
 pose:[0,14.25,0,.099],site:[0,8],skill:'天坠',
 rule:'每回合判罚伤害为回合数的一半，向下取整。每直击 4 点抵消本轮 1 点判罚。前 8 回合逢双数派幼兽，第 9 回合起改派猎犬。裂隙每 3 回合施加 1 层侵蚀。车队送来药品，每主动净化一层恢复 2 点生命。',
 line:'即使王城注定陷落，我也能再替他们守住一个回合。'
}
export function convoy(g){
 const played=g.played||g.cleared
 return [...new Set([...played.filter(id=>Object.hasOwn(people,id)),...Object.keys(people)])]
}
export const raidFoe=id=>({...raids[id],abyss:true,rule:raids[id].rule+'每 3 回合使我方侵蚀 +1。'})
export function assault(s,id){
 const g=s.journey
 if(!s.d.siege||s.ring)return
 const nail=id==='nail'
 if(nail&&repelled(g)!==assaultIds.length||!nail&&!Object.hasOwn(raids,id))return
 const foe=nail?{...lastStand,convoy:convoy(g)}:raidFoe(id)
 return {id,kind:nail?'最后一夜':'灾中征讨',foe:{...foe,abyss:true},item:'',card:foe.card}
}
export function alarm(s){
 if(s.k!=='kingdom'||s.ring||s.d.siege)return
 Object.assign(s.d,{siege:true,age:0,position:[0,14.25,0,.099]})
}
export function evacuation(s){
 const g=s.journey,b=g.fight
 if(s.k!=='fall'||g.contract?.id!=='nail'||g.phase!=='ruin'||!b?.saved.length)return false
 g.rescue={saved:b.saved.slice(),played:g.played.slice(),turns:b.saved.length,met:[]}
 g.cleared.push('nail')
 // Keep the last pose after combat, then let the old collapse play to the end.
 s.d.age=Math.max(1.1,Math.min(9.6,1.1+b.saved.length*.78))
 return true
}
export const residentName=(g,id)=>people[id][0]+(g.rescue?.played.includes(id)?' · '+people[id][1]:'')
export const direction=id=>Object.keys(people).indexOf(id)*Math.PI/6
export function reunionPose(id){
 const a=direction(id)
 return {x:Math.sin(a)*4.25,z:-Math.cos(a)*4.25,yaw:-a,pitch:-.19}
}
export function visitResident(s,id){
 const r=s.journey.rescue
 if(s.k!=='haven'||!r?.saved.includes(id))return false
 if(!r.met.includes(id))r.met.push(id)
 return true
}
