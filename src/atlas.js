import {destinations,district} from './city-map.js'
import {conversation} from './residents.js'

export function cityDialog(id,d){
 const {name,role,text,action}=conversation(id,d)
 const face=role===4?'<img src="'+window.art.girl+'">':role<0?'':('<div class="citizenPortrait" style="background-position:'+['0%','32.5%','66%','100%'][role]+' center"></div>')
 return '<div class="conversation">'+face+'<div><small>坎瑞亚　/　'+(role<0?'旧物':'街谈')+'</small><h2>'+name+'</h2><p>'+text+'</p><div class="row">'+(action?'<button class="light" data-act="accept-'+id+'">'+action[1]+'</button>':'')+'<button class="dark" data-act="close">'+(role<0?'放下':'告辞')+'</button></div></div></div>'
}
const marks={palace:[50,10],bridge:[50,30],market:[50,72],west:[27,57],east:[73,57],house:[24,34],forge:[76,34],library:[12,75]}
export function atlas(p,d){
 const area=district(p.x,p.z),q=d.errands||{}
 const places=Object.entries(marks).map(([key,[x,y]])=>'<button data-act="warp-'+key+'" class="mapNode '+(area===key?'present':'')+'" style="left:'+x+'%;top:'+y+'%">'+destinations[key][0].split(' · ').at(-1)+'</button>').join('')
 const todo=[
  [q.delivered,q.apple?'将苹果送到灯匠家':'问问集市的孩子'],
  [q.drive,q.cog?'将铜齿装入工坊的调速器':'查看矿车里的晶矿'],
  [q.map,'翻开书屋里的海图'],[q.seal,'触摸王座前的星盘'],
  [q.relief,q.orders?'向王桥巡卫递交换防令':'找王宫侍卫领取换防令']
 ]
 return '<div class="atlas"><small>坎瑞亚　/　'+destinations[area][0]+'</small><h2>王城舆图</h2><div class="mapPaper"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#d6b57a" stroke-width=".55"><path d="M50 9V91 M24 34V87 H76V34 M24 57H76 M24 75H10"/><path opacity=".38" stroke-width="4" d="M50 9V91 M24 34V87 H76V34 M24 57H76 M24 75H10"/></g></svg>'+places+'</div><p>选地点即可前往　·　金色标记是当前位置</p><div class="chores">'+todo.map(([ok,t],i)=>'<span class="'+(ok?'done':'')+'">'+(ok?'✦　'+['送达苹果','修好调速器','添上海图','唤醒星盘','完成换防'][i]:'◇　'+t)+'</span>').join('')+'</div><button class="dark" data-act="close">合上地图</button></div>'
}
